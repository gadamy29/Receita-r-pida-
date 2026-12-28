window.RR = window.RR || {}; RR.queixas = RR.queixas || {}; RR.exames = RR.exames || {}; RR.documentos = RR.documentos || {};

/*
  Documentos da queixa "febre" (adulto). Só a config; o texto é montado por documentos-motor.js.

  - Regras, nome, CID, frases, destino, fontes e dias de atestado vêm de febre.js. O plano e a receita usam a trava do passo da tela: liberado(ctx, hip, id).
  - Nenhum achado de exame é presumido: o que não foi examinado sai como "Não examinado".
  - Data, hora, lugar e volume que a tela não registra saem em branco (___).
  - Receita "a conferir", com dose de febre.js. Quando febre.js não traz a duração do antitérmico, o número de dias é regra do app.
  - O volume de líquido por dia, calculado pelo peso, sai nas orientações, que são impressas na mesma folha da receita.
  - Antimicrobiano em 2 vias: RDC Anvisa 471/2021, arts. 6º e 7º, conforme dor-toracica-documentos.js.
    https://www.normasbrasil.com.br/norma/resolucao-471-2021_409766.html
*/
(function () {
  'use strict';

  if (!RR.documentosMotor) return;

  var ID = 'febre', VAZIO = '___';
  var CASA = ['dengue', 'chikungunya', 'influenza_covid', 'virose_inespecifica', 'leptospirose', 'febre_maculosa', 'pneumonia', 'pielonefrite', 'erisipela_celulite', 'faringoamigdalite', 'sem_foco'];
  function em(v, l) { return l.indexOf(v) >= 0; }
  function emCasa(hip) { return em(hip, CASA); }

  // ---------- leitura do ctx ----------
  function parte(ctx, k) { return (ctx && ctx[k]) || {}; }
  function num(x) {
    if (x === null || x === undefined || x === '') return null;
    var n = Number(String(x).replace(',', '.'));
    return isFinite(n) ? n : null;
  }
  function br(x) { return String(x).replace('.', ','); }
  function v0(x) { return x === null ? VAZIO : br(x); }
  function umaCasa(n) { return br(Math.round(n * 10) / 10); }
  function tem(ctx, id) { return parte(ctx, 'c')[id] === true; }
  function algum(ctx, ids) { return ids.some(function (id) { return tem(ctx, id); }); }
  function op(ctx, id) { return parte(ctx, 'r')[id] || ''; }
  function ex(ctx, id) { return parte(ctx, 'e')[id] || ''; }
  function medidas(ctx) { return ((ctx && ctx.medidas) || []).filter(Boolean); }
  // Avaliações em ordem: as anteriores e, por último, a atual
  function momentos(ctx) {
    var fixas = {};
    if (op(ctx, 'glasgow_habitual')) fixas.glasgow_habitual = op(ctx, 'glasgow_habitual');
    return medidas(ctx).map(function (m) {
      return Object.assign({}, ctx, { sv: m.sv || {}, e: m.e || {}, r: Object.assign({}, m.r || parte(ctx, 'r'), fixas), c: m.c || parte(ctx, 'c'), hora: m.hora });
    }).concat([ctx || {}]);
  }
  function sim(ctx, id) { return momentos(ctx).some(function (m) { return op(m, id) === 'sim'; }); }
  function pior(ctx, id) { return momentos(ctx).some(function (m) { return ex(m, id) === 'alterado'; }); }
  function sv(ctx, k) { return num(parte(ctx, 'sv')[k]); }
  function lab(ctx, k) { return num(parte(ctx, 'lab')[k]); }
  function idade(ctx) { return num(parte(ctx, 'pac').idade); }
  function idoso(ctx) { var i = idade(ctx); return i !== null && i >= 65; }
  function peso(ctx) { var p = num(parte(ctx, 'pac').peso); return p !== null && p > 0 && p <= 300 ? p : null; }
  function homem(ctx) { return parte(ctx, 'pac').sexo === 'M'; }
  function gestante(ctx) { return (parte(ctx, 'pac').gestante === true || parte(ctx, 'r').teste_gravidez === 'positivo') && !homem(ctx); }
  function amamenta(ctx) { return parte(ctx, 'pac').amamentando === true && !homem(ctx); }
  function puerpera(ctx) { return (tem(ctx, 'puerperio') || op(ctx, 'parto_6sem') === 'sim') && !homem(ctx); }
  function semBeta(ctx) { return op(ctx, 'alergia_betalactamico') === 'sim'; }
  function curta(ctx) { return em(op(ctx, 'inicio'), ['ate_2_dias', 'de_3_a_7_dias']); }
  function longa(ctx) { return em(op(ctx, 'inicio'), ['de_8_a_20_dias', 'mais_21_dias']); }
  function rimDoente(ctx) { var c = lab(ctx, 'creatinina'); return algum(ctx, ['drc', 'dialise']) || (c !== null && c > 1.5); }
  function figado(ctx) { return tem(ctx, 'hepatopatia') || op(ctx, 'figado_doente') === 'sim'; }
  function coracaoRim(ctx) { return algum(ctx, ['cardiopatia', 'drc', 'dialise']); }
  function afinaSangue(ctx) { return algum(ctx, ['antiagregante', 'anticoagulante']); }
  // Cockcroft-Gault, para o ajuste do oseltamivir. Não vale na gestação.
  function clearance(ctx) {
    var c = lab(ctx, 'creatinina'), i = idade(ctx), p = peso(ctx), s = parte(ctx, 'pac').sexo;
    if (c === null || c <= 0 || i === null || p === null || !s || gestante(ctx)) return null;
    return Math.round((140 - i) * p / (72 * c) * (s === 'F' ? 0.85 : 1));
  }
  function juntar(l) { l = l.filter(Boolean); return l.length ? l.join(' ') : null; }
  function semPonto(s) { return String(s || '').replace(/[.\s]+$/, ''); }
  function ponto(s) { return semPonto(s) + '.'; }

  // ---------- leitura da queixa ----------
  function queixa() { return RR.queixas[ID] || {}; }
  function achar(campo, id) {
    var l = queixa()[campo];
    return (Array.isArray(l) ? l : []).filter(function (x) { return x && x.id === id; })[0] || null;
  }
  function calcular(nome, ctx) {
    try { return typeof queixa()[nome] === 'function' ? queixa()[nome](ctx) : null; } catch (e) { return null; }
  }
  function emAlgum(nome, ctx) {
    return momentos(ctx).some(function (m) { var v = calcular(nome, m); return Array.isArray(v) ? v.length > 0 : !!v; });
  }
  function alerta(ctx, id) {
    var f = achar('redflags', id);
    try { return !!(f && f.quando(ctx)); } catch (e) { return false; }
  }
  function alertaEm(ctx, id) { return momentos(ctx).some(function (m) { return alerta(m, id); }); }
  function passos(hip) { var c = (queixa().condutas || {})[hip]; return (c && c.passos || []).filter(Boolean); }
  function passo(hip, id) { return passos(hip).filter(function (x) { return x.id === id; })[0] || null; }
  // Mesmo passo que a tela mostra: a trava do capítulo decide
  function liberado(ctx, hip, id) {
    var p = passo(hip, id);
    try { return !!p && (!p.se || !!p.se(ctx)); } catch (e) { return false; }
  }
  function textoDe(ctx, hip, id, campo) {
    var p = passo(hip, id), x = p && p[campo];
    try { return String((typeof x === 'function' ? x(ctx) : x) || ''); } catch (e) { return ''; }
  }
  function fezId(ctx, id) { return ((ctx && ctx.feitos) || []).some(function (f) { return f && String(f.id || '').replace(/^dado_/, '') === id; }); }
  function algumFeito(ctx, ids) { return ids.some(function (id) { return fezId(ctx, id); }); }
  // Notificação vale para a doença em que foi marcada
  function notificou(ctx, hip) {
    return ((ctx && ctx.feitos) || []).some(function (f) { return f && String(f.id || '').replace(/^dado_/, '') === 'notificar' && (!f.hipotese || f.hipotese === hip); });
  }

  // Item da tela é explicativo; no documento sai o termo médico
  var TERMO = {
    'pressão baixa': 'hipotensão', 'enchimento capilar lento': 'enchimento capilar lentificado', 'máxima e mínima próximas': 'pressão convergente', 'dificuldade para respirar': 'desconforto respiratório',
    'dor no corpo ou nas juntas': 'mialgia ou artralgia', 'cefaleia ou dor atrás dos olhos': 'cefaleia ou dor retro-orbital', 'leucócitos baixos': 'leucopenia', 'líquido na barriga ou na pleura': 'líquido livre abdominal ou derrame pleural',
    'tontura ou desmaio ao levantar': 'lipotimia postural', 'fígado a mais de 2 cm do rebordo': 'hepatomegalia maior que 2 cm', 'hematócrito alto': 'hematócrito elevado', 'hipertensão': 'hipertensão arterial',
    'doença do coração': 'cardiopatia', 'doença do sangue': 'doença hematológica', 'doença renal': 'doença renal crônica', 'úlcera': 'doença ulcerosa péptica', 'doença do fígado': 'hepatopatia', 'corticoide': 'uso crônico de corticoide',
    'anticoagulante': 'uso de anticoagulante', 'AAS ou clopidogrel': 'uso de antiagregante', 'fígado ou álcool': 'hepatopatia ou uso abusivo de álcool', 'sangramento de pele': 'petéquias ou prova do laço positiva', 'sem ninguém em casa': 'sem acompanhante no domicílio',
    'tosse, falta de ar ou respiração rápida': 'sintoma respiratório', 'urina pouca ou creatinina alta': 'oligúria ou creatinina elevada', 'consciência alterada': 'alteração da consciência', 'vômitos frequentes': 'vômitos persistentes',
    'plaquetas abaixo de 100.000 (corte: regra do app)': 'plaquetas abaixo de 100.000', 'saturação baixa': 'hipoxemia'
  };
  // Itens da regra em qualquer avaliação, sem repetir
  function itensDe(nome, ctx) {
    var l = [];
    momentos(ctx).forEach(function (m) {
      (calcular(nome, m) || []).forEach(function (t) { t = TERMO[t] || t; if (l.indexOf(t) < 0) l.push(t); });
    });
    return l;
  }
  // Pior grupo da dengue entre as avaliações
  function grupo(ctx) {
    var o = 'ABCD', p = -1;
    momentos(ctx).forEach(function (m) { var g = calcular('grupoDengue', m); if (g && o.indexOf(g) > p) p = o.indexOf(g); });
    return p < 0 ? '' : o.charAt(p);
  }
  function alarmesPesquisados(ctx) {
    return ['dor_abdominal', 'tontura_levantar', 'sangramento'].every(function (id) { return op(ctx, id) === 'nao'; }) && (op(ctx, 'vomito') === 'nao' || op(ctx, 'vomito_persistente') === 'nao') &&
      ['figado', 'consciencia', 'perfusao'].every(function (id) { return ex(ctx, id) === 'normal'; }) && sv(ctx, 'pas') !== null;
  }

  // ---------- motivos para evitar cada remédio ----------
  function alergia(ctx) { return tem(ctx, 'alergia_conhecida') ? 'Alergia conhecida: conferir a substância antes de marcar.' : ''; }
  function evitaDipirona(ctx) {
    var p = sv(ctx, 'pas'), l = [];
    if (algum(ctx, ['alergia_dipirona', 'alergia_aas']) || op(ctx, 'alergia_analgesico') === 'sim') l.push('Alergia a dipirona, AAS ou anti-inflamatório: usar paracetamol.');
    else if (!op(ctx, 'alergia_analgesico')) l.push('Falta perguntar de alergia a dipirona, AAS ou anti-inflamatório.');
    if (gestante(ctx)) l.push('Gestante: não usar.');
    if (amamenta(ctx)) l.push('Amamentando: não usar.');
    if (p === null) l.push('Falta medir a pressão.');
    else if (p < 100) l.push('Pressão baixa: a dipirona pode baixar mais.');
    if (algum(ctx, ['doenca_hematologica', 'quimio_recente']) || op(ctx, 'fez_quimio') === 'sim') l.push('Doença do sangue ou quimioterapia: não usar.');
    if (!l.length && !calcular('podeDipirona', ctx)) l.push('Dipirona não liberada pelos dados até aqui.');
    return juntar(l.concat([alergia(ctx)]));
  }
  function evitaParacetamol(reduzida) {
    return function (ctx) {
      var l = [];
      if (!figado(ctx) && !op(ctx, 'figado_doente')) l.push('Falta perguntar de doença do fígado ou álcool.');
      else if (!calcular('podeParacetamol', ctx)) l.push('Fígado muito alterado: não usar.');
      if (reduzida && !figado(ctx)) l.push('Só para quem tem doença do fígado ou bebe muito.');
      if (!reduzida && figado(ctx)) l.push('Doença do fígado ou álcool: usar a dose reduzida, de 500 mg.');
      if (reduzida && (pior(ctx, 'ictericia') || sim(ctx, 'ictericia_urina'))) l.push('Icterícia: não usar.');
      if (!evitaDipirona(ctx)) l.push('A dipirona é a primeira opção: usar só um dos dois.');
      return juntar(l.concat([alergia(ctx)]));
    };
  }
  // Betalactâmico: alergia, rim e gestação
  function motivosBeta(ctx) {
    return [
      semBeta(ctx) ? 'Reação grave a penicilina ou cefalosporina: não usar.' : op(ctx, 'alergia_betalactamico') === 'nao' ? '' : 'Falta perguntar de reação grave a penicilina ou cefalosporina.',
      rimDoente(ctx) ? 'Doença renal ou creatinina alta: calcular o clearance e definir a dose antes.' : '',
      alergia(ctx)
    ];
  }
  // passoId: passo da tela que libera o remédio; motivo: o que dizer se ele não está liberado
  function evitaBeta(hip, passoId, motivo) {
    return function (ctx) { return juntar([!liberado(ctx, hip, passoId) && !semBeta(ctx) ? motivo : ''].concat(motivosBeta(ctx))); };
  }
  function evitaAzitro(indicada, dupla) {
    return function (ctx) {
      return juntar([
        !semBeta(ctx) && !(dupla && dupla(ctx)) ? 'Só na reação grave a penicilina. Usar um antimicrobiano só.' : indicada(ctx),
        tem(ctx, 'cardiopatia') ? 'Doença do coração: medir o QT no ECG antes.' : '',
        tem(ctx, 'anticoagulante') ? 'Anticoagulante: com varfarina, o INR pode subir.' : '',
        gestante(ctx) ? 'Gestante: combinar com a obstetrícia antes.' : '', alergia(ctx)
      ]);
    };
  }
  function evitaDoxi(hip) {
    var id = hip === 'leptospirose' ? 'doxi_lepto' : 'doxiciclina';
    return function (ctx) {
      return juntar([
        gestante(ctx) ? 'Gestante: não prescrever sem decisão com a obstetrícia e a referência.' : '',
        !gestante(ctx) && !liberado(ctx, hip, id) ? (hip === 'leptospirose' ? 'Doxiciclina não liberada: sinal de alerta, amamentação, fígado ou rim doente. Ver a amoxicilina.' : 'Sem critério de febre maculosa pelos dados até aqui.') : '',
        tem(ctx, 'alergia_conhecida') ? (hip === 'febre_maculosa' ? 'Alergia conhecida: se não é a doxiciclina, marcar já, sem atrasar.' : alergia(ctx)) : ''
      ]);
    };
  }
  function evitaCipro(ctx) {
    return juntar([
      gestante(ctx) ? 'Gestante com pielonefrite interna: não usar.' : '', amamenta(ctx) ? 'Amamentando: não usar sem decisão médica.' : '',
      rimDoente(ctx) ? 'Doença renal ou creatinina alta: calcular o clearance e definir a dose antes.' : '',
      tem(ctx, 'cardiopatia') ? 'Doença do coração: medir o QT no ECG e perguntar de aneurisma de aorta antes.' : '',
      idoso(ctx) || tem(ctx, 'corticoide_cronico') ? '65 anos ou mais, ou corticoide: risco de rotura de tendão. Pesar e marcar.' : '',
      tem(ctx, 'anticoagulante') ? 'Anticoagulante: com varfarina, o INR pode subir.' : '', alergia(ctx)
    ]);
  }
  function semIndicacaoOsel(ctx) { return calcular('indicaOseltamivir', ctx) ? '' : 'Sem indicação pelos dados até aqui: é para síndrome gripal com condição de risco ou gravidade.'; }
  function evitaSro(ctx) { return coracaoRim(ctx) ? 'Coração ou rim doente: definir a quantidade por dia antes de marcar.' : null; }

  // ---------- fontes: as mesmas de febre.js ----------
  function fontes() {
    return Array.prototype.map.call(arguments, function (id) {
      var f = (queixa().fontes || {})[id];
      return f ? f.texto + ', ' + f.ano + (f.url ? ': ' + f.url : '') : 'Conforme febre.js (' + id + ')';
    }).join(' | ');
  }
  var DIAS_APP = 'Número de dias do antitérmico: regra do app';

  // ---------- receita ----------
  var ATE_FIM = ' Tome até o fim, mesmo que melhore antes.', VIAS = 'Receita em 2 vias, com idade e sexo.';
  function item(id, nome, apresentacao, quantidade, posologia, marcado, evitarSe, plano, fonte, extra) {
    return Object.assign({ id: id, nome: nome, apresentacao: apresentacao, quantidade: quantidade, posologia: posologia, conferir: true, marcado: marcado, evitarSe: evitarSe, plano: plano, fonte: fonte }, extra || {});
  }
  function atb(id, nome, apresentacao, quantidade, posologia, marcado, evitarSe, plano, fonte, nota, atencao) {
    return item(id, nome, apresentacao, quantidade, posologia + (/dose única|uma vez só/i.test(posologia) ? '' : ATE_FIM), marcado, evitarSe, plano, fonte, { antimicrobiano: true, vias: 2, nota: (nota ? nota + ' ' : '') + VIAS, atencao: atencao || '' });
  }
  function antitermicos(dias) {
    var ate = 'só se tiver dor ou febre, por até ' + dias + ' dias.';
    return [
      item('dipirona', 'Dipirona monoidratada', '500 mg, comprimido', 4 * dias + ' comprimidos', 'Tomar 1 comprimido a cada 6 horas, ' + ate + ' Não tomar mais de 4 comprimidos por dia.', true, evitaDipirona, 'dipirona',
        fontes('ms_dengue', 'ms_chik') + ' | ' + DIAS_APP, { nota: 'O manual da dengue usa 500 mg; o da chikungunya, 1 g.', atencao: 'Perguntar sobre deficiência de G6PD, porfiria e doença da medula óssea: contraindicam.' })
    ].concat(paracetamois(dias, ate));
  }
  function paracetamois(dias, ate) {
    return [
      item('paracetamol', 'Paracetamol', '750 mg, comprimido', 4 * dias + ' comprimidos', 'Tomar 1 comprimido a cada 6 horas, ' + ate + ' Não tomar mais de 4 comprimidos por dia nem junto com antigripal ou outro remédio que tenha paracetamol.', true, evitaParacetamol(false), 'paracetamol',
        fontes('ms_dengue') + ' | ' + DIAS_APP, { nota: 'São 3 g por dia, dentro do limite diário.', atencao: 'Varfarina: controlar o INR.' }),
      item('paracetamol_figado', 'Paracetamol', '500 mg, comprimido', 3 * dias + ' comprimidos', 'Tomar 1 comprimido a cada 8 horas, ' + ate + ' Não tomar mais de 3 comprimidos por dia nem junto com antigripal ou outro remédio que tenha paracetamol. Não beber álcool.', true, evitaParacetamol(true), 'paracetamol em dose reduzida',
        fontes('ms_dengue') + ' | Limite de 2 g por dia no fígado doente: não confirmado | ' + DIAS_APP, { nota: 'Dose reduzida, para doença do fígado ou álcool.' })
    ];
  }
  function sro(quantidade, tomar, evitar) {
    return item('sro', 'Sais para reidratação oral', 'envelope de 27,9 g, pó para solução oral', quantidade, 'Dissolver 1 envelope em 1 litro de água filtrada ou fervida, já fria. ' + tomar + ' Depois de 24 horas, jogar fora o que sobrar e preparar outro.', true, evitar, 'sais para reidratação oral',
      fontes('ms_dengue') + ' | Preparo conforme dor-abdominal-documentos.js', { atencao: 'O volume de água muda com a marca: conferir no envelope. O de 27,9 g é para 1 litro.' });
  }
  function sroDengue() {
    return Object.assign(sro('10 envelopes', 'Beber aos poucos, ao longo do dia, na quantidade escrita nas orientações abaixo.', evitaSro), { nota: 'O volume pelo peso sai nas orientações: deixar essa opção marcada. Quantidade para 5 dias, até 2 por dia: regra do app.' });
  }
  function oseltamivir() {
    var HOJE = ' Comece hoje. Tomar com comida diminui o enjoo.', F = fontes('ms_influenza');
    function renal(id, min, max, tomar, qtd, faixa, plano) {
      return item(id, 'Oseltamivir', '30 mg, cápsula', qtd, tomar + HOJE, true, function (ctx) {
        var c = clearance(ctx), falta = semIndicacaoOsel(ctx);
        if (falta) return falta;
        if (tem(ctx, 'dialise') || c === null || c > max || c < min) return 'Só para clearance de ' + faixa + ' mL/min, sem diálise.' + (c === null ? ' Falta peso, idade, sexo ou creatinina para calcular.' : '');
        return juntar([alergia(ctx)]);
      }, plano, F, { nota: 'Dose para doença renal. Substitui a de 75 mg.' });
    }
    return [
      item('oseltamivir', 'Oseltamivir', '75 mg, cápsula', '10 cápsulas', 'Tomar 1 cápsula de 12 em 12 horas, por 5 dias.' + HOJE, true, function (ctx) {
        var c = clearance(ctx), falta = semIndicacaoOsel(ctx);
        if (falta) return falta;
        return juntar([
          tem(ctx, 'dialise') ? 'Diálise: não usar esta dose. Hemodiálise, 30 mg depois de cada sessão, por 5 dias. Diálise peritoneal, 30 mg em dose única, após a troca.' :
            c !== null && c <= 60 ? 'Clearance calculado de ' + c + ' mL/min: não usar esta dose. ' + (c > 30 ? 'Usar 30 mg de 12 em 12 horas.' : c >= 10 ? 'Usar 30 mg uma vez ao dia.' : 'Definir com a referência.') :
              c === null && rimDoente(ctx) ? 'Doença renal sem clearance calculado: informar creatinina, peso, idade e sexo.' : '',
          alergia(ctx)
        ]);
      }, 'oseltamivir por 5 dias', F, { nota: 'Só com condição de risco ou gravidade, sem esperar teste. Rende mais nas primeiras 48 horas; no grupo de risco, vale mesmo depois.', atencao: '65 anos ou mais: conferir a creatinina. Covid positiva: rever a indicação.' }),
      renal('oseltamivir_30_12h', 31, 60, 'Tomar 1 cápsula de 12 em 12 horas, por 5 dias.', '10 cápsulas', '30 a 60', 'oseltamivir em dose renal por 5 dias'),
      renal('oseltamivir_30_24h', 10, 30, 'Tomar 1 cápsula uma vez ao dia, por 5 dias.', '5 cápsulas', '10 a 30', 'oseltamivir em dose renal por 5 dias')
    ];
  }
  function doxi(hip) {
    var macu = hip === 'febre_maculosa';
    return atb('doxiciclina', 'Doxiciclina', '100 mg, comprimido', '14 comprimidos', 'Tomar 1 comprimido a cada 12 horas, por 7 dias, com um copo cheio de água, sentado ou em pé.' + (macu ? ' Não parar sem reavaliação: o remédio vai até 3 dias depois de a febre passar.' : ''), true, evitaDoxi(hip),
      'doxiciclina 100 mg de 12 em 12 horas por 7 dias', macu ? fontes('sp_maculosa', 'ms_maculosa') : fontes('ms_lepto'),
      macu ? 'A primeira dose é aqui, antes da alta.' : 'O Ministério aceita de 5 a 7 dias.', 'Mulher em idade fértil: confirmar que não está grávida. ' + (macu ? 'Amamentando ou fígado doente: combinar, sem atrasar a primeira dose. ' : ''));
  }
  function azitro(indicada, fonte, atencao, dupla) {
    return atb('azitromicina', 'Azitromicina', '500 mg, comprimido', '5 comprimidos', 'Tomar 1 comprimido 1 vez ao dia, por 5 dias.', true, evitaAzitro(indicada, dupla), 'azitromicina 500 mg por dia por 5 dias', fonte, dupla ? 'Na alergia grave a penicilina, ou junto do amoxicilina-clavulanato em quem tem doença de base ou tomou antibiótico há pouco.' : 'Só na alergia grave a penicilina.', 'QT longo ou remédio que prolonga o QT: não usar sem ver o ECG.' + (atencao ? ' ' + atencao : ''));
  }

  var receita = {
    dengue: antitermicos(5).concat([sroDengue()]),
    chikungunya: [
      item('dipirona', 'Dipirona monoidratada', '1 g, comprimido', '20 comprimidos', 'Tomar 1 comprimido a cada 6 horas, em horário fixo, mesmo que a dor esteja fraca, por 5 dias. Não tomar mais de 4 comprimidos por dia.', true, evitaDipirona, 'dipirona em horário fixo', fontes('ms_chik') + ' | ' + DIAS_APP,
        { nota: 'Dor moderada: o manual alterna com paracetamol a cada 3 horas, se os dois são permitidos.', atencao: 'Perguntar sobre deficiência de G6PD, porfiria e doença da medula óssea: contraindicam.' })
    ].concat(paracetamois(5, 'em horário fixo, por 5 dias.'), [sroDengue()]),
    influenza_covid: oseltamivir().concat(antitermicos(3)),
    virose_inespecifica: antitermicos(3).concat([
      sro('5 envelopes', 'Beber aos poucos, a quantidade que aceitar, depois de cada evacuação líquida ou vômito.', function (ctx) { return juntar([sim(ctx, 'diarreia') || sim(ctx, 'vomito') ? '' : 'Só se houver diarreia ou vômito.', evitaSro(ctx)]); })
    ]),
    leptospirose: [
      doxi('leptospirose'),
      atb('amoxicilina', 'Amoxicilina', '500 mg, cápsula', '21 cápsulas', 'Tomar 1 cápsula a cada 8 horas, por 7 dias.', true, evitaBeta('leptospirose', 'amoxi_lepto', 'Só quando a doxiciclina não pode ser usada, sem sinal de alerta. Usar um antimicrobiano só.'),
        'amoxicilina 500 mg de 8 em 8 horas por 7 dias', fontes('ms_lepto'), 'Para gestante, amamentação e fígado ou rim doente. O Ministério aceita de 5 a 7 dias.')
    ].concat(antitermicos(3)),
    febre_maculosa: [doxi('febre_maculosa')].concat(antitermicos(3)),
    pneumonia: [
      atb('amoxiclav', 'Amoxicilina + clavulanato de potássio', '875 mg + 125 mg, comprimido', '15 comprimidos', 'Tomar 1 comprimido a cada 8 horas, no início da refeição ou com um lanche, por 5 dias.', true,
        evitaBeta('pneumonia', 'amoxiclav', 'Tratamento por boca ainda não liberado: ver CRB-65, vitais e saturação.'), 'amoxicilina com clavulanato 875/125 mg de 8 em 8 horas por 5 dias', fontes('sbpt2018'), '', 'A SBPT usa de 8 em 8 horas; a bula costuma trazer de 12 em 12. Não usar se já teve icterícia com este remédio.'),
      atb('amoxicilina', 'Amoxicilina', '500 mg, cápsula', '21 cápsulas', 'Tomar 1 cápsula a cada 8 horas, por 7 dias.', false, evitaBeta('pneumonia', 'amoxiclav', 'Tratamento por boca ainda não liberado: ver CRB-65, vitais e saturação.'),
        'amoxicilina 500 mg de 8 em 8 horas por 7 dias', fontes('anvisa_aps'), 'Opção no jovem sem doença, pelo guia da Anvisa (5 a 7 dias). Se marcar, desmarcar a outra.'),
      azitro(function (ctx) { return liberado(ctx, 'pneumonia', 'azitromicina') ? '' : 'Tratamento por boca ainda não liberado: ver CRB-65, vitais e saturação.'; }, fontes('sbpt2018'), 'Sozinha, falha mais contra o pneumococo: retorno em 48 horas.', function (ctx) { return (calcular('pneumoniaDupla', ctx) || []).length > 0; })
    ].concat(antitermicos(3)),
    pielonefrite: [
      atb('ciprofloxacino', 'Ciprofloxacino', '500 mg, comprimido', '14 comprimidos', 'Tomar 1 comprimido a cada 12 horas, por 7 dias. Não tomar junto com leite, iogurte ou antiácido. Pare e volte se tiver dor no tendão.', true, evitaCipro,
        'ciprofloxacino 500 mg de 12 em 12 horas por 7 dias', fontes('anvisa_aps'), 'Depois da primeira dose na veia e da urocultura.', 'Mulher em idade fértil: teste de gravidez antes. Não usar com aneurisma de aorta, QT longo ou tizanidina. Diabetes: pode baixar a glicemia. Homem: a próstata pode pedir mais dias, ver a cultura no retorno.')
    ].concat(antitermicos(3)),
    erisipela_celulite: [
      atb('cefalexina', 'Cefalexina', '500 mg, cápsula', '56 cápsulas', 'Tomar 2 cápsulas (1 g) a cada 6 horas, por 7 dias.', true, evitaBeta('erisipela_celulite', 'cefalexina', 'Sinal de necrose: o tratamento é no hospital.'),
        'cefalexina 1 g de 6 em 6 horas por 7 dias', fontes('anvisa_aps'), 'O guia aceita de 5 a 7 dias.'),
      atb('amoxiclav_pele', 'Amoxicilina + clavulanato de potássio', '500 mg + 125 mg, comprimido', '21 comprimidos', 'Tomar 1 comprimido a cada 8 horas, no início da refeição, por 7 dias.', false, evitaBeta('erisipela_celulite', 'cefalexina', 'Sinal de necrose: o tratamento é no hospital.'),
        'amoxicilina com clavulanato 500/125 mg de 8 em 8 horas por 7 dias', fontes('anvisa_aps'), 'Segunda opção do mesmo guia. Se marcar, desmarcar a cefalexina.', 'Duração igual à da cefalexina: conferir.'),
      atb('clindamicina', 'Clindamicina', '300 mg, cápsula', '20 cápsulas', 'Tomar 1 cápsula a cada 6 horas, com um copo cheio de água, por 5 dias. Diarreia forte: parar e voltar.', true, function (ctx) { return juntar([liberado(ctx, 'erisipela_celulite', 'alergia_pele') ? '' : 'Só na reação grave a penicilina ou cefalosporina. Usar um antimicrobiano só.', alergia(ctx)]); },
        'clindamicina 300 mg de 6 em 6 horas por 5 dias', fontes('idsa_pele'), 'A IDSA usa de 300 a 450 mg. Prolongar se não melhorou em 5 dias.', '')
    ].concat(antitermicos(3)),
    faringoamigdalite: [
      atb('amoxicilina', 'Amoxicilina', '500 mg, cápsula', '30 cápsulas', 'Tomar 1 cápsula a cada 8 horas, por 10 dias.', true, function (ctx) {
        return juntar([calcular('gargantaTrata', ctx) ? '' : calcular('gargantaDuvida', ctx) ? 'Escore de 2 ou 3: a decisão é sua. Marcar se optar por tratar.' : 'Sem critério para antibiótico pelo escore até aqui.'].concat(motivosBeta(ctx)));
      }, 'amoxicilina 500 mg de 8 em 8 horas por 10 dias', fontes('anvisa_aps'), '', 'Íngua por todo lado e baço grande: pode ser mononucleose, e a amoxicilina mancha a pele.'),
      atb('benzatina', 'Benzilpenicilina benzatina', '1.200.000 UI, pó para suspensão injetável', '1 frasco-ampola', 'Aplicar 1.200.000 UI no músculo, em dose única, na unidade de saúde.', false, function (ctx) {
        return juntar([
          calcular('gargantaTrata', ctx) || calcular('gargantaDuvida', ctx) ? '' : 'Sem critério para antibiótico pelo escore até aqui.',
          calcular('dengueSuspeita', ctx) ? 'Dengue possível: não aplicar injeção no músculo.' : '', tem(ctx, 'anticoagulante') ? 'Anticoagulante: injeção no músculo pode fazer hematoma.' : '',
          semBeta(ctx) ? 'Reação grave a penicilina: não usar.' : op(ctx, 'alergia_betalactamico') === 'nao' ? '' : 'Falta perguntar de reação grave a penicilina.', alergia(ctx)
        ]);
      }, 'benzilpenicilina benzatina 1.200.000 UI IM em dose única', fontes('anvisa_aps'), 'Para quem não vai tomar 10 dias. Se marcar, desmarcar a amoxicilina.'),
      azitro(function (ctx) { return calcular('gargantaTrata', ctx) ? '' : calcular('gargantaDuvida', ctx) ? 'Escore de 2 ou 3: a decisão é sua.' : 'Sem critério para antibiótico pelo escore até aqui.'; }, fontes('anvisa_aps'), 'O guia estava com leitura ambígua na duração: conferir.')
    ].concat(antitermicos(3)),
    sem_foco: antitermicos(3)
  };
  function naReceita(ctx, hip, id) {
    var x;
    if (Array.isArray(ctx && ctx.receitaMarcada)) return ctx.receitaMarcada.indexOf(id) >= 0;
    x = (receita[hip] || []).filter(function (i) { return i.id === id; })[0];
    return !!x && x.marcado === true && !(x.evitarSe && x.evitarSe(ctx));
  }
  function marcados(ctx, hip, soAtb) { return (receita[hip] || []).filter(function (i) { return (soAtb === undefined || !!i.antimicrobiano === soAtb) && naReceita(ctx, hip, i.id); }); }
  function osel(ctx, hip) { return ['oseltamivir', 'oseltamivir_30_12h', 'oseltamivir_30_24h'].some(function (id) { return naReceita(ctx, hip, id); }); }
  function paraCasa(ctx, hip) {
    var l = marcados(ctx, hip, false).map(function (i) { return i.plano; });
    return l.length ? 'Para casa: ' + l.join(', ') + ', conforme receita' : 'Antitérmico para casa a definir antes da saída';
  }
  function atbCasa(ctx, hip) {
    var l = marcados(ctx, hip, true).map(function (i) { return i.plano; });
    return l.length ? l.join(' e ').replace(/^./, function (c) { return c.toUpperCase(); }) + ', conforme receita' : 'Antimicrobiano oral a definir antes da saída, conforme alergia, função renal e gestação';
  }

  // ---------- hipóteses (reserva) e diferenciais ----------
  // Nome e CID vêm da queixa; aqui só os diferenciais, para quando a pontuação não trouxer nenhum
  var DD = {
    sepse: 'dengue grave, desidratação, crise adrenal', meningite: 'dengue, febre maculosa, encefalite', dengue: 'leptospirose, febre maculosa, influenza', chikungunya: 'dengue, artrite reumatoide, artrite séptica',
    influenza_covid: 'dengue, pneumonia, hantavirose', virose_inespecifica: 'dengue em fase inicial, influenza, pielonefrite', leptospirose: 'dengue, hepatite aguda, colangite, febre amarela', febre_maculosa: 'dengue, doença meningocócica, leptospirose',
    febre_amarela: 'leptospirose, malária, hepatite aguda', malaria: 'dengue, febre tifoide, leptospirose', hantavirose: 'pneumonia, influenza, leptospirose', neutropenia_febril: 'sepse, infecção de cateter, infecção viral',
    endocardite: 'tuberculose, doença reumatológica, infecção de cateter', pneumonia: 'influenza, tuberculose, embolia pulmonar', pielonefrite: 'apendicite, cólica renal, lombalgia', erisipela_celulite: 'trombose venosa profunda, gota, fasciíte necrotizante',
    faringoamigdalite: 'mononucleose, infecção aguda pelo HIV, abscesso periamigdaliano', foco_abdominal: 'dengue com dor abdominal, pielonefrite, pneumonia de base', infeccao_puerperal: 'mastite, pielonefrite, trombose da veia ovariana', sem_foco: 'dengue em fase inicial, pielonefrite, endocardite'
  };
  var hipoteses = {};
  Object.keys(DD).forEach(function (id) { hipoteses[id] = { dd: DD[id] }; });
  function junta(ctx) { return alertaEm(ctx, 'rf_junta'); }
  function doCateter(ctx) { return alertaEm(ctx, 'rf_cateter'); }
  // Doença que só o exame confirma sai como suspeita. CID: os da queixa.
  function ajustar(ctx, hip) {
    var g, l;
    if (hip === 'sem_foco') { hipoteses.sem_foco.dd = op(ctx, 'inicio') === 'mais_21_dias' || op(ctx, 'inicio') === 'de_8_a_20_dias' ? 'tuberculose, endocardite, infecção pelo HIV, linfoma, doença reumatológica' : DD.sem_foco; }
    function n(nome, cid, opcoes) { return cid ? { nome: nome, cid: cid, cidOpcoes: opcoes || '' } : { nome: nome }; }
    switch (hip) {
      case 'sepse':
        l = itensDe('disfuncoes', ctx);
        if (em('hipotensão', l) || em('enchimento capilar lentificado', l)) return n('Suspeita de choque séptico', 'R57.2', 'R57.2; A41.9 (sepse sem choque)');
        return l.length ? n('Suspeita de sepse', 'A41.9') : n('Febre em paciente esplenectomizado, com risco de sepse', 'A41.9', 'A41.9; R50.9 se a sepse não se confirmar');
      case 'meningite': return pior(ctx, 'petequias') ? n('Suspeita de doença meningocócica', 'A39', 'A39, escolher o subitem; G03.9 (meningite); G00.9 (bacteriana)') : n('Suspeita de meningite', 'G03.9', 'G03.9; G00.9 (bacteriana)');
      case 'dengue':
        g = grupo(ctx);
        return n('Suspeita de dengue' + (g ? ', grupo ' + g : '') + (g === 'D' ? ', com sinal de gravidade' : g === 'C' ? ', com sinal de alarme' : ''), g === 'D' ? 'A91' : 'A90', g === 'D' ? 'A91; A90' : '');
      case 'chikungunya': return n('Suspeita de chikungunya', 'A92.0');
      case 'influenza_covid': return emAlgum('srag', ctx) ? n('Síndrome respiratória aguda grave', 'U04.9', 'U04.9; U07.1 se covid confirmada') : n('Síndrome gripal', 'J11.1', 'J11.1; U07.1 se covid confirmada');
      case 'virose_inespecifica': return n('Síndrome febril aguda, provável causa viral', 'B34.9');
      case 'leptospirose':
        l = pior(ctx, 'ictericia') || sim(ctx, 'ictericia_urina');
        return n('Suspeita de leptospirose' + (emAlgum('leptoAlerta', ctx) ? ', com sinal de alerta' : ''), l && (sim(ctx, 'sangramento') || sim(ctx, 'sangramento_grave')) ? 'A27.0' : 'A27.9');
      case 'febre_maculosa': return n('Suspeita de febre maculosa' + (emAlgum('maculosaGrave', ctx) ? ', com sinal de gravidade' : ''), 'A77.0');
      case 'febre_amarela': return n('Suspeita de febre amarela', 'A95.9', 'A95.9; A95.0 (silvestre)');
      case 'malaria': return op(ctx, 'teste_malaria') === 'positivo' ? n('Malária, com teste positivo, espécie ' + VAZIO, 'B54', 'B54; B50 (P. falciparum)') : n('Suspeita de malária' + (emAlgum('malariaGrave', ctx) ? ', com sinal de gravidade' : ''), 'B54');
      case 'hantavirose': return n('Suspeita de hantavirose', 'B33.4');
      case 'neutropenia_febril': return n(lab(ctx, 'neutrofilos') !== null && lab(ctx, 'neutrofilos') < 500 ? 'Neutropenia febril' : 'Suspeita de neutropenia febril', 'D70');
      case 'endocardite': return n('Suspeita de endocardite infecciosa', 'I33.0');
      case 'pneumonia': return n('Pneumonia adquirida na comunidade', 'J18.9');
      case 'pielonefrite': return n(homem(ctx) ? 'Infecção urinária febril em homem, pielonefrite ou prostatite' : 'Pielonefrite aguda', 'N10', 'N10; N13.6 (com obstrução)');
      case 'erisipela_celulite': return emAlgum('necrotizante', ctx) ? n('Suspeita de infecção necrotizante de partes moles', 'M72.6') : n('Erisipela ou celulite', 'A46', 'A46 (erisipela); L03.9 (celulite)');
      case 'faringoamigdalite': return emAlgum('abscesso', ctx) ? n('Suspeita de abscesso periamigdaliano', 'J36') : n('Faringoamigdalite aguda' + (calcular('gargantaTrata', ctx) ? ', provável causa bacteriana' : ''), 'J03.9');
      case 'foco_abdominal': return n('Febre com suspeita de foco abdominal');
      case 'infeccao_puerperal': return n('Suspeita de infecção puerperal ou pós-aborto', 'O85', 'O85; O86.8 (outras); O08.0 (pós-aborto)');
      case 'sem_foco':
        if (junta(ctx)) return n('Suspeita de artrite séptica', 'R50.9', 'R50.9 até confirmar; escolher o CID da artrite');
        if (doCateter(ctx)) return n('Febre em paciente com cateter, suspeita de infecção relacionada', 'R50.9', 'R50.9 até confirmar; escolher o CID da infecção de cateter');
        return n(op(ctx, 'inicio') === 'mais_21_dias' ? 'Febre de 21 dias ou mais, a esclarecer' : longa(ctx) ? 'Febre há mais de uma semana, a esclarecer' : pendencias(ctx, hip).length ? 'Febre a esclarecer, investigação incompleta' : 'Febre sem foco definido, de baixo risco', 'R50.9');
      default: return {};
    }
  }
  function nomeHip(ctx, hip) {
    var q = achar('hipoteses', hip), n = semPonto(ajustar(ctx, hip).nome || (q && q.nome) || '');
    return /^[A-Z]{2}/.test(n) ? n : n.charAt(0).toLowerCase() + n.slice(1);
  }

  // ---------- o que ainda falta ----------
  function pendencias(ctx, hip) {
    var l = [];
    function por(cond, t) { if (cond && l.indexOf(t) < 0) l.push(t); }
    por(alerta(ctx, 'rf_hipoglicemia'), 'correção da glicemia e novo exame');
    por(!calcular('hemogramaVisto', ctx) && (alerta(ctx, 'rf_petequias') || (em(hip, ['dengue', 'chikungunya']) && grupo(ctx) && grupo(ctx) !== 'A')), 'hemograma com hematócrito e plaquetas');
    por(alerta(ctx, 'rf_meningite_aberta'), 'novo exame de nuca, pele e consciência após antitérmico');
    por(alerta(ctx, 'rf_imuno'), 'hemograma e creatinina, por imunossupressão');
    por(alerta(ctx, 'rf_idoso'), 'hemograma e urina, por idade');
    por(alerta(ctx, 'rf_hanta_aberta'), 'SpO2 e hemograma, por exposição a roedor silvestre');
    por(alerta(ctx, 'rf_amarela_aberta'), 'TGO, creatinina e coagulograma, por risco de febre amarela sem vacina confirmada');
    por(alerta(ctx, 'rf_sopro'), 'nova ausculta cardíaca sem febre');
    por(alerta(ctx, 'rf_protese'), 'hemoculturas antes de antimicrobiano');
    por(alerta(ctx, 'rf_obstetrica'), 'contato com a obstetrícia');
    por(alerta(ctx, 'rf_prolongada'), 'data da investigação ambulatorial');
    por(alerta(ctx, 'rf_sepse_discreta'), 'creatinina, hemograma, urina e nova medida em 1 hora, por sepse ainda possível');
    por(alerta(ctx, 'rf_pa_isolada'), 'nova medida da PA em 5 a 10 minutos e PA habitual');
    por(alerta(ctx, 'rf_rim_aberto'), 'ultrassom de rins, por risco de obstrução');
    por(alerta(ctx, 'rf_dor_funda'), 'novo exame da área dolorosa em 1 a 2 horas e avaliação da cirurgia');
    por(alerta(ctx, 'rf_cirrose'), 'hemograma, creatinina e bilirrubina, por hepatopatia');
    por(alerta(ctx, 'rf_news2'), 'nova medida dos sinais vitais em cerca de 1 hora');
    por(hip === 'febre_maculosa' && (lab(ctx, 'plaquetas') === null || lab(ctx, 'creatinina') === null), 'plaquetas e creatinina');
    return l;
  }
  // Na transferência: passo que a tela indica e ninguém marcou como feito
  var ESSENCIAL = {
    antibiotico: 'antimicrobiano EV', ceftriaxona: 'ceftriaxona EV', azitro_lepto: 'azitromicina EV', ampicilina: 'ampicilina EV', dexametasona: 'dexametasona EV', cefepime: 'cefepime EV ou substituto', doxiciclina: 'doxiciclina', ceftriaxona_junto: 'ceftriaxona EV',
    ceftriaxona_fa: 'ceftriaxona EV', ceftriaxona_hanta: 'ceftriaxona EV', dengue_atb: 'ceftriaxona EV', internar_atb: 'antimicrobiano EV', ceftriaxona_uma: 'ceftriaxona EV', necrotizante_atb: 'antimicrobiano EV', abscesso_atb: 'antimicrobiano EV',
    antibiotico_abd: 'antimicrobiano EV', antibiotico_endo: 'antimicrobiano EV', clinda_genta: 'antimicrobiano EV', artesunato: 'artesunato EV', oseltamivir: 'oseltamivir', dengue_d: 'expansão volêmica', dengue_c: 'hidratação EV', volume: 'cristaloide EV', volume_lepto: 'cristaloide EV',
    hemocultura: 'hemocultura', hemocultura3: 'três hemoculturas', teste_hoje: 'teste de malária', puncao_junta: 'punção articular'
  };
  var BETA = /^(ceftriaxona|ceftriaxona_\w+|dengue_atb|internar_atb|necrotizante_atb|abscesso_atb|antibiotico_endo|cefepime)$/;
  function faltaTransferir(ctx, hip) {
    var l = [];
    function por(t) { if (l.indexOf(t) < 0) l.push(t); }
    passos(hip).forEach(function (p) {
      if (!ESSENCIAL[p.id] || fezId(ctx, p.id) || !liberado(ctx, hip, p.id) || (p.id === 'cefepime' && fezId(ctx, 'sem_cefepime'))) return;
      if (semBeta(ctx) && BETA.test(p.id)) { if (!fezId(ctx, 'azitro_lepto')) por('antimicrobiano a combinar, por reação grave a betalactâmico'); return; }
      por(ESSENCIAL[p.id]);
    });
    if (hip === 'febre_maculosa' && gestante(ctx)) por('decisão do antimicrobiano com a obstetrícia e a vigilância');
    if (peso(ctx) === null && em(hip, ['dengue', 'sepse', 'malaria', 'infeccao_puerperal'])) por('peso');
    if (hip === 'dengue' && lab(ctx, 'hematocrito') === null) por('hematócrito');
    if (NOTIFICA[hip] && !notificou(ctx, hip) && (hip !== 'influenza_covid' || emAlgum('srag', ctx))) por('notificação');
    return l;
  }
  // Prazos conforme os passos "notificar" de febre.js
  var NOTIFICA = {
    dengue: 'ficha semanal', chikungunya: 'ficha semanal; até 24 horas em área sem transmissão', leptospirose: 'ficha semanal', febre_maculosa: 'imediata, em até 24 horas', febre_amarela: 'imediata, em até 24 horas',
    malaria: 'imediata, em até 24 horas', hantavirose: 'imediata, em até 24 horas', meningite: 'imediata, em até 24 horas', influenza_covid: 'até 24 horas na síndrome respiratória aguda grave'
  };

  // ---------- nomes das perguntas, para "Não informado" ----------
  var frases = {};
  [['inicio', 'tempo de febre'], ['confusao', 'confusão ou sonolência'], ['glasgow_habitual', 'nível de consciência habitual'], ['falta_ar', 'dispneia'], ['fez_quimio', 'quimioterapia recente'], ['parto_6sem', 'parto ou aborto recente'], ['corpo_dolorido', 'mialgia'], ['cefaleia', 'cefaleia'],
    ['dor_retro_orbital', 'dor retro-orbital'], ['tosse', 'tosse'], ['coriza', 'coriza'], ['dor_garganta', 'odinofagia'], ['trismo_babando', 'trismo ou sialorreia'], ['contato_doente', 'contato com pessoa doente'], ['vomito', 'vômitos'], ['vomito_persistente', 'tolerância oral'],
    ['diarreia', 'diarreia'], ['dor_abdominal', 'dor abdominal'], ['disuria', 'disúria'], ['dor_lombar', 'dor em flanco'], ['pele_vermelha', 'lesão de pele com calor e rubor'], ['dor_despropor', 'intensidade da dor na lesão'], ['exantema', 'exantema'], ['dor_articular', 'artralgia'],
    ['uma_junta', 'número de articulações acometidas'], ['enchente_rato', 'contato com enchente ou roedor'], ['carrapato_mata', 'contato com carrapato ou mata'], ['viagem_malaria', 'viagem a área de malária'], ['teste_malaria', 'teste de malária'], ['galpao_rato_silvestre', 'exposição a galpão ou local fechado'],
    ['tomou_vacina_amarela', 'vacina de febre amarela'], ['panturrilha', 'dor em panturrilhas'], ['ictericia_urina', 'icterícia ou colúria'], ['febre_passou', 'evolução da febre'], ['sangramento', 'sangramento'], ['sangramento_grave', 'sangramento volumoso'], ['tontura_levantar', 'tontura ao levantar'],
    ['urina_pouca', 'volume urinário'], ['calafrio_forte', 'calafrios'], ['corrimento_loquios', 'secreção vaginal'], ['antibiotico_recente', 'antimicrobiano recente'], ['alergia_betalactamico', 'reação grave a betalactâmico'], ['alergia_analgesico', 'alergia a dipirona, AAS ou anti-inflamatório'],
    ['figado_doente', 'hepatopatia ou uso de álcool'], ['hemograma_hoje', 'disponibilidade de hemograma'], ['bebe_bem', 'aceitação de líquidos'], ['apoio_casa', 'acompanhante no domicílio'], ['falou_obstetricia', 'contato com a obstetrícia'], ['investigacao_marcada', 'investigação agendada'], ['melhorou_tratamento', 'resposta ao tratamento'], ['dor_funda', 'dor intensa localizada em membro, nádega ou períneo'], ['viu_carrapato', 'carrapato aderido'], ['pedra_rim', 'litíase, rim único ou retenção urinária'], ['us_rim_visto', 'ultrassom de rins'], ['ascite', 'ascite'], ['hiv_controlado', 'tratamento e CD4'], ['queixa_obstetrica', 'queixa obstétrica'], ['hemocultura_colhida', 'coleta de hemocultura'], ['teste_gravidez', 'teste de gravidez'], ['sat_habitual', 'saturação habitual'], ['perda_peso', 'perda ponderal'], ['suor_noite', 'sudorese noturna']
  ].forEach(function (x) { frases[x[0]] = { rotulo: x[1] }; });

  // ---------- medidas feitas ----------
  // Dose escrita logo depois do nome; "mg/kg" não é dose dada
  function doseDe(t, nome) {
    var m = t.match(new RegExp(nome + ' (\\d[\\d,]*) ?(mg|g)\\b(?!\\s*/)', 'i'));
    return m ? m[1] + ' ' + m[2] : VAZIO;
  }
  function remedio(nome, via) { return function (t) { return nome + ' ' + via + ', dose ' + doseDe(t, nome); }; }
  function fixo(s) { return function () { return s; }; }
  // Só entram os nomes que aparecem com dose no passo marcado
  function esquema(nomes) {
    return function (t) {
      var l = nomes.filter(function (n) { return new RegExp(n + ' \\d', 'i').test(t); });
      return l.length ? l.map(function (n) { return n + ' EV, dose ' + doseDe(t, n); }).join(', e ') : 'antimicrobiano EV, nome e dose ' + VAZIO;
    };
  }
  function pelaSepse(t) {
    // Com alergia, ou sem foco, o passo lista mais de uma opção: o médico escreve a que usou
    if (/Alergia grave|O HC-UFTM usa/i.test(t)) return 'antimicrobiano EV, nome e dose ' + VAZIO;
    return esquema(['ceftriaxona', 'metronidazol', 'clindamicina', 'oxacilina'])(t) + (/azitromicina/i.test(t) ? ', e macrolídeo, nome, via e dose ' + VAZIO : '');
  }
  function cristaloide(t, f, ml) { return 'cristaloide EV ' + (ml === null || ml === undefined ? VAZIO : ml) + ' mL'; }
  var cef = ['antibiotico', remedio('ceftriaxona', 'EV')], EXAMES = ['exames', fixo('exames de sangue coletados')];
  // Passos deste capítulo que o motor leria errado ou sem o nome do remédio. "renomear" troca o id por dado_<id>.
  var MEDIDAS = {
    monitor: ['acesso', fixo('monitorização e acesso venoso, local e calibre ' + VAZIO)],
    hemocultura: ['cultura', fixo('hemocultura coletada, número de amostras ' + VAZIO)],
    hemocultura3: ['cultura', fixo('hemocultura coletada, três amostras')],
    antibiotico: ['antibiotico', pelaSepse],
    ceftriaxona: cef, dengue_atb: cef, ceftriaxona_junto: cef, ceftriaxona_fa: cef, ceftriaxona_hanta: cef, sem_cefepime: cef,
    ceftriaxona_uma: ['antibiotico', function (t) { return 'ceftriaxona, dose ' + doseDe(t, 'ceftriaxona') + ', via ' + VAZIO; }],
    internar_atb: ['antibiotico', function (t) { return 'ceftriaxona EV, dose ' + doseDe(t, 'ceftriaxona') + ', e azitromicina VO, dose ' + doseDe(t, 'azitromicina'); }],
    necrotizante_atb: ['antibiotico', esquema(['ceftriaxona', 'clindamicina'])],
    abscesso_atb: ['antibiotico', esquema(['ceftriaxona', 'metronidazol'])],
    antibiotico_abd: ['antibiotico', esquema(['ceftriaxona', 'ciprofloxacino', 'metronidazol'])],
    antibiotico_endo: ['antibiotico', esquema(['oxacilina', 'ceftriaxona'])],
    clinda_genta: ['antibiotico', function (t) { return 'clindamicina EV, dose ' + doseDe(t, 'clindamicina') + ', e gentamicina EV, dose ' + doseDe(t, 'gentamicina'); }],
    cefepime: ['antibiotico', remedio('cefepime', 'EV')],
    ampicilina: ['antibiotico', remedio('ampicilina', 'EV')],
    azitro_lepto: ['antibiotico', remedio('azitromicina', 'EV')],
    doxiciclina: ['antibiotico', function (t) { return 'doxiciclina ' + (/12 h, por boca/i.test(t) ? 'VO' : 'via ' + VAZIO) + ', dose ' + doseDe(t, 'doxiciclina'); }],
    doxi_lepto: ['antibiotico', remedio('doxiciclina', 'VO')],
    amoxi_lepto: ['antibiotico', remedio('amoxicilina', 'VO')],
    amoxiclav: ['antibiotico', fixo('primeira dose de amoxicilina com clavulanato 875/125 mg VO')],
    azitromicina: ['antibiotico', remedio('azitromicina', 'VO')],
    azitro_garganta: ['antibiotico', remedio('azitromicina', 'VO')],
    ciprofloxacino: ['antibiotico', remedio('ciprofloxacino', 'VO')],
    cefalexina: ['antibiotico', remedio('cefalexina', 'VO')],
    alergia_pele: ['antibiotico', remedio('clindamicina', 'VO')],
    neutro_alergia: ['antibiotico', fixo('ciprofloxacino EV e clindamicina EV')],
    doxi_gestante: ['antibiotico', remedio('doxiciclina', 'VO')],
    amoxicilina: ['antibiotico', fixo('antimicrobiano para faringoamigdalite, nome, via e dose ' + VAZIO)],
    oseltamivir: ['antiviral', remedio('oseltamivir', 'VO')],
    artesunato: ['antimalarico', remedio('artesunato', 'EV')],
    dexametasona: ['corticoide', remedio('dexametasona', 'EV')],
    dipirona: ['antitermico', function (t) { return /por boca/i.test(t) ? 'dipirona, via e dose ' + VAZIO : 'dipirona EV, dose ' + doseDe(t, 'dipirona'); }],
    paracetamol: ['antitermico', remedio('paracetamol', 'VO')],
    volume: ['volume', cristaloide], volume_lepto: ['volume', cristaloide], dengue_d: ['volume', cristaloide], dengue_c: ['volume', cristaloide],
    pouco_soro: ['outro', fixo('cristaloide EV restrito, volume infundido ' + VAZIO + ' mL')],
    hidratar_fa: ['outro', fixo('hidratação, via e volume ' + VAZIO)],
    hidratar_dengue: ['via_oral', fixo('hidratação oral, volume aceito ' + VAZIO + ' mL')],
    hidratar_chik: ['via_oral', fixo('hidratação oral, volume aceito ' + VAZIO + ' mL')],
    liquido: ['via_oral', fixo('hidratação oral, volume aceito ' + VAZIO + ' mL')],
    reavaliar_dengue: ['reavaliacao', fixo('PA, perfusão, diurese e ausculta reavaliadas')],
    hemograma_dengue: ['exames', fixo('hemograma coletado')],
    foco: ['outro', fixo('foco infeccioso pesquisado')],
    mascara: ['outro', fixo('máscara no paciente')],
    mascara_hanta: ['outro', fixo('precaução respiratória')],
    notificar: ['notificacao', fixo('notificação da suspeita')],
    horario_fixo: ['outro', fixo('analgesia em horário fixo orientada')],
    gelo: ['outro', fixo('compressa fria e repouso articular orientados')],
    teste_gripe: ['exames', fixo('teste rápido de covid e influenza, resultado ' + VAZIO)],
    teste_hoje: ['exames', fixo('teste de malária coletado, resultado ' + VAZIO)],
    glicemia_malaria: ['glicemia', fixo('glicemia capilar repetida')],
    exames_lepto: EXAMES, exames_maculosa: EXAMES, exames_fa: EXAMES, exames_neutro: EXAMES,
    exames_dia3: ['exames', fixo('hemograma e urina coletados')],
    ecg: ['ecg', fixo('ECG realizado, resultado ' + VAZIO)],
    vitais_pneumonia: ['outro', fixo('sinais vitais completados')],
    rx: ['exames', fixo('radiografia de tórax, resultado ' + VAZIO)],
    urina: ['exames', fixo('urina e urocultura coletadas')],
    us_rim: ['exames', fixo('ultrassom de rins, resultado ' + VAZIO)],
    marcar: ['outro', fixo('borda da lesão demarcada')],
    perna: ['outro', fixo('membro elevado')],
    jejum: ['jejum', fixo('jejum')],
    restos: ['outro', fixo('retenção de restos ovulares ou placentários pesquisada, resultado ' + VAZIO)],
    mama_perna: ['outro', fixo('mamas, ferida operatória e panturrilhas examinadas, achado ' + VAZIO)],
    puncao_junta: ['cultura', fixo('punção articular, aspecto do líquido ' + VAZIO)],
    investigar: ['outro', fixo('investigação ambulatorial combinada')],
    explicar: ['outro', fixo('incerteza diagnóstica explicada ao paciente')],
    casa: ['outro', fixo('orientações de retorno por escrito')]
  };
  // O padrão casa com o começo do id trocado, antes de qualquer padrão do motor
  var feitos = Object.keys(MEDIDAS).map(function (id) { return [MEDIDAS[id][0], new RegExp('^dado ' + id.replace(/_/g, ' ') + '$'), MEDIDAS[id][1]]; });
  function renomear(l) {
    return (Array.isArray(l) ? l : []).map(function (f) {
      var daqui = f && typeof f === 'object' && (!f.queixa || f.queixa === ID) && Object.prototype.hasOwnProperty.call(MEDIDAS, f.id);
      return daqui ? Object.assign({}, f, { id: 'dado_' + f.id }) : f;
    });
  }

  // ---------- dados próprios de cada hipótese ----------
  var EXPOSICAO = [['enchente_rato', 'enchente, lama, esgoto ou roedor'], ['carrapato_mata', 'carrapato, mata ou pasto'], ['viagem_malaria', 'área de transmissão de malária'], ['galpao_rato_silvestre', 'galpão ou local fechado com roedores']];
  function exposicoes(ctx) { return EXPOSICAO.filter(function (x) { return sim(ctx, x[0]); }).map(function (x) { return x[1]; }); }
  function linhaExposicao(ctx) {
    var s = exposicoes(ctx), n = EXPOSICAO.filter(function (x) { return op(ctx, x[0]) === 'nao' && !sim(ctx, x[0]); }).map(function (x) { return x[1]; });
    if (!s.length && !n.length) return 'Exposições de risco: não informado';
    return 'Exposições de risco: ' + [s.length ? s.join('; ') + ', local ' + VAZIO + ', data ' + VAZIO : '', n.length ? 'nega ' + n.join('; ') : ''].filter(Boolean).join('. Exposições negadas: ').replace('Exposições negadas: nega ', 'Exposições negadas: ');
  }
  // Devolve [frase, motivo da pendência ou null]
  function dados(ctx, hip) {
    var l = [], x, g, m;
    function por(t, motivo) { if (t) l.push([ponto(t), /___|não informado/.test(t) ? motivo || 'Preencher' : null]); }
    if (!em(hip, ['pielonefrite', 'erisipela_celulite', 'faringoamigdalite', 'infeccao_puerperal', 'foco_abdominal'])) {
      por('Primeiro dia de febre: ' + VAZIO + '; dia da doença: ' + VAZIO, 'Escrever a data: define a fase da doença e o exame');
      por(linhaExposicao(ctx), 'Completar as exposições');
    }
    if (calcular('riscoAmarela', ctx)) por('Vacina de febre amarela: ' + (calcular('vacinado', ctx) ? 'referida, data ' + VAZIO : op(ctx, 'tomou_vacina_amarela') === 'nao' ? 'não recebida' : 'não informado'));
    // Classe da dengue também quando ela é a dúvida ao lado de outra hipótese
    g = grupo(ctx);
    if (g && (hip === 'dengue' || (emAlgum('dengue', ctx) && em(hip, ['chikungunya', 'leptospirose', 'febre_maculosa', 'hantavirose', 'febre_amarela'])))) {
      x = g === 'D' ? itensDe('dengueGrave', ctx) : g === 'C' ? itensDe('dengueAlarme', ctx) : g === 'B' ? itensDe('condicaoB', ctx) : [];
      por((hip === 'dengue' ? 'Classificação da dengue' : 'Dengue não afastada, classificação') + ': grupo ' + g + (x.length ? ', por ' + x.join(', ') : ', com os dados registrados'));
    }
    switch (hip) {
      case 'dengue':
        x = itensDe('dengueItens', ctx);
        if (x.length) por('Critérios de suspeita: febre, ' + x.join(', '));
        x = itensDe('dengueAlarme', ctx);
        por('Sinais de alarme: ' + (x.length ? x.join(', ') : alarmesPesquisados(ctx) ? 'ausentes entre os pesquisados' : 'pesquisa incompleta'));
        x = lab(ctx, 'hematocrito');
        por('Hematócrito: ' + v0(x) + '%; plaquetas: ' + v0(lab(ctx, 'plaquetas')) + '/mm³', g === 'A' ? 'Opcional no grupo A: preencher ou apagar' : 'Preencher com o hemograma de hoje');
        if (afinaSangue(ctx)) por('Antitrombótico em uso: nome ' + VAZIO + ', indicação ' + VAZIO + ', última dose às ' + VAZIO, 'Decide junto com as plaquetas');
        break;
      case 'leptospirose':
        x = itensDe('leptoAlerta', ctx);
        por('Sinais de alerta: ' + (x.length ? x.join(', ') : 'nenhum entre os dados registrados'));
        break;
      case 'febre_maculosa':
        por('Início da doxiciclina: ' + (fezId(ctx, 'doxiciclina') ? 'dose já registrada nesta unidade' : 'sem registro no app'));
        if (gestante(ctx)) por('Gestante: antimicrobiano a decidir com a obstetrícia e a vigilância');
        break;
      case 'malaria':
        por('Local da viagem: ' + VAZIO + '; data do retorno: ' + VAZIO + '; malária prévia: ' + VAZIO);
        if (!op(ctx, 'teste_malaria')) por('Teste de malária: não informado');
        break;
      case 'febre_amarela': por('INR: ' + v0(lab(ctx, 'inr')) + '; TGO: ' + v0(lab(ctx, 'tgo')) + ' U/L; creatinina: ' + v0(lab(ctx, 'creatinina')) + ' mg/dL', 'Definem a gravidade'); break;
      case 'hantavirose': por('Hematócrito: ' + v0(lab(ctx, 'hematocrito')) + '%; plaquetas: ' + v0(lab(ctx, 'plaquetas')) + '/mm³', 'Preencher com o hemograma de hoje'); break;
      case 'influenza_covid':
        x = calcular('riscoGripe', ctx) || [];
        por('Condição de risco para complicação: ' + (x.length ? x.map(function (t) { return TERMO[t] || t; }).join(', ') : 'nenhuma entre os dados registrados'));
        break;
      case 'sepse':
        x = itensDe('disfuncoes', ctx);
        if (x.length) por('Disfunção orgânica: ' + x.join(', '));
        break;
      case 'meningite': por('Contatos próximos: ' + VAZIO, 'Listar quem mora ou dormiu junto'); break;
      case 'neutropenia_febril': por('Tumor ou doença de base: ' + VAZIO + '; última quimioterapia em ' + VAZIO + '; neutrófilos: ' + v0(lab(ctx, 'neutrofilos')) + '/mm³; serviço de origem: ' + VAZIO); break;
      case 'endocardite': por('Válvula ou prótese: ' + VAZIO + '; hemoculturas coletadas: ' + (fezId(ctx, 'hemocultura3') ? 'três amostras' : VAZIO)); break;
      case 'infeccao_puerperal': por('Data do parto ou aborto: ' + VAZIO + '; via: ' + VAZIO + '; sangramento: ' + VAZIO); break;
      case 'erisipela_celulite': por('Local da lesão: ' + VAZIO + '; extensão: ' + VAZIO + '; porta de entrada: ' + VAZIO, 'Descrever a lesão'); break;
      case 'pneumonia':
        m = calcular('crb65', ctx);
        por('CRB-65: ' + (['fr', 'pas', 'pad'].some(function (k) { return sv(ctx, k) === null; }) || idade(ctx) === null || m === null ? VAZIO : m + ' de 4'), 'Faltam idade ou sinais vitais');
        break;
      case 'faringoamigdalite': m = calcular('mcisaac', ctx); por('Escore de McIsaac: ' + (m === null ? VAZIO : m), 'Faltam idade, tosse ou exame'); break;
      case 'pielonefrite': if (!homem(ctx) && !gestante(ctx) && idade(ctx) !== null && idade(ctx) <= 50) { if (!op(ctx, 'teste_gravidez')) por('Teste de gravidez: ' + VAZIO, 'Fazer antes do ciprofloxacino'); } if (!op(ctx, 'pedra_rim')) por('Litíase ou rim único: ' + VAZIO, 'Perguntar: muda o destino'); break;
      case 'sem_foco': if (longa(ctx)) por('Data da investigação ambulatorial: ' + VAZIO); break;
    }
    if (NOTIFICA[hip] && (hip !== 'influenza_covid' || emAlgum('srag', ctx))) por('Notificação: ' + (notificou(ctx, hip) ? 'realizada' : 'pendente') + ' (' + NOTIFICA[hip] + ')');
    return l;
  }

  // ---------- plano ----------
  // Passo feito vira continuidade; liberado na tela vira conduta; o resto não entra
  function se(ctx, hip, id, indicado, feito) { return fezId(ctx, id) ? feito || '' : liberado(ctx, hip, id) ? indicado : ''; }
  // Lista de frases prontas e de [id, indicado, feito]
  function pl(ctx, hip, l) { return l.map(function (x) { return Array.isArray(x) ? se(ctx, hip, x[0], x[1], x[2]) : x; }); }
  // Antimicrobiano EV com betalactâmico
  function beta(ctx, hip, id, nome) {
    if (fezId(ctx, id)) return 'Primeira dose já feita (' + nome + '); definir a continuidade';
    if (!liberado(ctx, hip, id)) return '';
    return semBeta(ctx) ? 'Antimicrobiano a combinar agora com a referência, por reação grave a betalactâmico' : nome + ' agora, sem esperar exame';
  }
  function antitermico(ctx, hip) {
    if (algumFeito(ctx, ['dipirona', 'paracetamol'])) return 'Antitérmico já administrado; repetir temperatura, FC e FR';
    if (liberado(ctx, hip, 'dipirona')) return 'Dipirona para febre ou dor';
    if (liberado(ctx, hip, 'paracetamol')) return 'Paracetamol para febre ou dor' + (figado(ctx) ? ', em dose reduzida' : '');
    return liberado(ctx, hip, 'analgesico_falta') ? 'Antitérmico pendente. ' + semPonto(textoDe(ctx, hip, 'analgesico_falta', 'dose')) : '';
  }
  function volume(ctx, hip) { return se(ctx, hip, 'volume', 'Cristaloide EV em etapas, com perfusão e ausculta a cada uma', 'Reavaliar perfusão, diurese e ausculta após o cristaloide'); }
  function monitor(ctx, hip) { return se(ctx, hip, 'monitor', 'Monitorização, dois acessos venosos, glicemia e controle de diurese', 'Manter monitorização e controle de diurese'); }
  function notificar(ctx, hip) { return NOTIFICA[hip] && liberado(ctx, hip, 'notificar') && !notificou(ctx, hip) ? 'Notificar a suspeita (' + NOTIFICA[hip] + ')' : ''; }
  function antitrombotico(ctx) {
    var p = lab(ctx, 'plaquetas');
    return afinaSangue(ctx) ? 'Antitrombótico em uso: manter ou suspender é decisão médica, conforme plaquetas (' + (p === null ? VAZIO : br(p) + '/mm³') + ') e indicação; decisão de hoje: ' + VAZIO : '';
  }
  function fezAtb(ctx) { return ['ceftriaxona_uma', 'antibiotico', 'cefepime', 'sem_cefepime', 'neutro_alergia', 'clinda_genta', 'internar_atb', 'necrotizante_atb', 'dengue_atb', 'ceftriaxona'].some(function (id) { return fezId(ctx, id); }); }
  function HEMO(ctx) { return fezAtb(ctx) ? 'Hemocultura, se ainda não colhida; informar a hora do antimicrobiano' : 'Hemocultura antes do antimicrobiano, se não atrasar'; }
  var SEM_AINE = 'Sem AAS e sem anti-inflamatório para febre ou dor', SEM_ATB = 'Sem antimicrobiano: nenhum foco bacteriano nos dados até aqui';
  var REVER = 'Rever a hipótese: há sinal de alarme que este diagnóstico não explica';
  function liquidoPlano(ctx) {
    var p = peso(ctx);
    if (coracaoRim(ctx)) return 'Hidratação oral em volume individual, por cardiopatia ou doença renal: ' + VAZIO + ' L por dia';
    return 'Hidratação oral de ' + (p === null ? VAZIO : umaCasa(p * 0.06)) + ' L por dia (60 mL/kg), ' + (p === null ? 'um terço' : umaCasa(p * 0.02) + ' L') + ' em soro de reidratação oral';
  }

  function planoCasa(ctx, hip, u) {
    var d = u.destino(ctx, hip), alta = d === 'alta', transf = d === 'transferencia', g = grupo(ctx), rem = alta ? paraCasa(ctx, hip) : antitermico(ctx, hip), l;
    switch (hip) {
      case 'dengue':
        if (alta) return [rem, liquidoPlano(ctx), SEM_AINE, 'Sem antimicrobiano', antitrombotico(ctx), g === 'B' ? 'Reavaliação diária com hemograma, até 48 horas sem febre' : 'Reavaliação no dia em que a febre baixar, ou no 5º dia da doença', notificar(ctx, hip)];
        l = pl(ctx, hip, [['dengue_d', 'Expansão agora: ' + textoDe(ctx, hip, 'dengue_d', 'doseCurta') + '; repetir até 3 vezes, conforme a resposta', calcular('dengueChoque', ctx) ? 'Reavaliar a cada 15 a 30 minutos e repetir a expansão se necessário, até 3 vezes' : 'Expansão concluída, com melhora da perfusão'],
          ['dengue_c', 'Hidratação EV agora: ' + textoDe(ctx, hip, 'dengue_c', 'doseCurta'), 'Manter a hidratação EV conforme o protocolo do Ministério da Saúde']]);
        return l.concat([liberado(ctx, hip, 'reavaliar_dengue') ? 'Hematócrito em 2 horas; PA, perfusão, diurese e ausculta a cada etapa' : '', beta(ctx, hip, 'dengue_atb', 'Ceftriaxona EV'), liberado(ctx, hip, 'hidratar_dengue') ? liquidoPlano(ctx) : '', rem, SEM_AINE, antitrombotico(ctx), notificar(ctx, hip)]);
      case 'chikungunya':
        return [transf ? REVER : '', rem, liquidoPlano(ctx), 'Compressa fria nas articulações e movimento leve', 'Sem anti-inflamatório, AAS ou corticoide na fase aguda', antitrombotico(ctx), alta ? 'Reavaliação no dia em que a febre baixar; nova consulta se a artralgia passar de 14 dias' : '', notificar(ctx, hip)];
      case 'influenza_covid':
        return [alta ? (osel(ctx, hip) ? '' : liberado(ctx, hip, 'oseltamivir') ? 'Oseltamivir indicado: definir a dose antes da saída' : 'Sem oseltamivir de rotina: nenhuma condição de risco registrada') : se(ctx, hip, 'oseltamivir', 'Oseltamivir hoje, por 5 dias, com dose conforme função renal', 'Oseltamivir já iniciado; completar 5 dias'),
          rem, alta ? '' : volume(ctx, hip), 'Máscara e afastamento de outras pessoas enquanto houver febre', 'Sem antimicrobiano', SEM_AINE, transf ? 'Oxigênio se saturação baixa' : '', emAlgum('srag', ctx) ? notificar(ctx, hip) : ''];
      case 'virose_inespecifica':
        return [transf ? REVER : '', rem, 'Hidratação oral', transf ? '' : SEM_ATB, SEM_AINE, alta ? 'Reavaliação com hemograma se a febre passar de 3 dias' : 'Repetir sinais vitais e exame após antitérmico'];
      case 'leptospirose':
        if (alta) return [atbCasa(ctx, hip), rem, 'Hidratação oral', SEM_AINE, 'Reavaliação em 24 a 72 horas', notificar(ctx, hip)];
        return [beta(ctx, hip, 'ceftriaxona', 'Ceftriaxona EV')].concat(pl(ctx, hip, [['azitro_lepto', 'Azitromicina EV, após avaliar o QT', 'Azitromicina EV já iniciada'], ['volume_lepto', 'SF 0,9% em etapas de 500 mL, com ausculta e saturação entre elas', 'Reavaliar ausculta, saturação e diurese antes de nova etapa'],
          ['doxi_lepto', 'Doxiciclina VO, se a alta for liberada', 'Doxiciclina já iniciada'], ['amoxi_lepto', semBeta(ctx) ? 'Antimicrobiano oral a combinar com a referência' : 'Amoxicilina VO, se a alta for liberada', 'Amoxicilina já iniciada'],
          ['exames_lepto', 'Hemograma, creatinina, potássio, bilirrubina e CK']]), [rem, SEM_AINE, 'Controle de diurese', notificar(ctx, hip)]);
      case 'febre_maculosa':
        if (alta) return [atbCasa(ctx, hip), rem, SEM_AINE, 'Reavaliação em 24 horas, mesmo com melhora', notificar(ctx, hip)];
        return [gestante(ctx) ? 'Gestante: decidir o antimicrobiano agora com a obstetrícia e a vigilância, sem deixar sem tratamento' : se(ctx, hip, 'doxiciclina', 'Doxiciclina agora, sem esperar exame', 'Doxiciclina já iniciada; manter de 12 em 12 horas'), beta(ctx, hip, 'ceftriaxona_junto', 'Ceftriaxona EV'), volume(ctx, hip), rem,
          se(ctx, hip, 'exames_maculosa', 'Hemograma, sódio, creatinina, TGO e TGP; guardar soro para a vigilância'), SEM_AINE, notificar(ctx, hip)];
      case 'pneumonia':
        if (alta) return [atbCasa(ctx, hip), rem, 'Radiografia de tórax, se disponível', 'Reavaliação em 48 a 72 horas; sem melhora, pesquisar derrame pleural'];
        return [semBeta(ctx) && !fezId(ctx, 'internar_atb') ? beta(ctx, hip, 'internar_atb', '') : se(ctx, hip, 'internar_atb', 'Ceftriaxona EV associada a azitromicina, com primeira dose antes da saída', 'Ceftriaxona e azitromicina já iniciadas; manter os horários'),
          liberado(ctx, hip, 'vitais_pneumonia') ? 'Medir FR, PA e SpO2 para definir a via do antimicrobiano' : liberado(ctx, hip, 'amoxiclav') || liberado(ctx, hip, 'azitromicina') ? 'Antimicrobiano oral por 5 dias, se a alta for liberada' : '', volume(ctx, hip), rem, 'Radiografia de tórax, se disponível'];
      case 'pielonefrite':
        if (alta) return [se(ctx, hip, 'ceftriaxona_uma', semBeta(ctx) ? 'Primeira dose EV a combinar, por reação grave a betalactâmico' : 'Primeira dose de ceftriaxona antes da saída', 'Ceftriaxona em dose única já administrada'), atbCasa(ctx, hip), rem, fezAtb(ctx) ? 'Ver a urocultura no retorno' : 'Urocultura antes do antimicrobiano; ver o resultado no retorno', 'Reavaliação em 48 a 72 horas'];
        return [beta(ctx, hip, 'ceftriaxona_uma', 'Ceftriaxona'), se(ctx, hip, 'urina', fezAtb(ctx) ? 'Urina e urocultura, se ainda não colhidas; informar que o antimicrobiano já começou' : 'Urina e urocultura antes do antimicrobiano'), volume(ctx, hip), rem, op(ctx, 'us_rim_visto') === 'dilatado' ? 'Avaliação da urologia para desobstrução' : op(ctx, 'us_rim_visto') === 'normal' ? '' : se(ctx, hip, 'us_rim', 'Ultrassom de rins se houver cólica, litíase ou rim único'), gestante(ctx) ? 'Internação por gestação' : ''];
      case 'erisipela_celulite':
        if (alta) return [atbCasa(ctx, hip), rem, 'Membro elevado e tratamento da porta de entrada', 'Borda da lesão demarcada, com data e hora', 'Reavaliação em 24 a 48 horas'];
        return [beta(ctx, hip, 'necrotizante_atb', 'Ceftriaxona e clindamicina EV'), emAlgum('necrotizante', ctx) ? 'Avaliação cirúrgica imediata, sem esperar imagem' : liberado(ctx, hip, 'alergia_pele') ? se(ctx, hip, 'alergia_pele', 'Clindamicina VO, por reação grave a betalactâmico, se a alta for liberada', 'Clindamicina já iniciada') : se(ctx, hip, 'cefalexina', 'Cefalexina VO, se a alta for liberada', 'Cefalexina já iniciada'),
          se(ctx, hip, 'marcar', 'Demarcar a borda da lesão, com data e hora'), volume(ctx, hip), rem];
      case 'faringoamigdalite':
        if (emAlgum('abscesso', ctx)) return [beta(ctx, hip, 'abscesso_atb', 'Ceftriaxona e metronidazol EV'), 'Avaliação da otorrinolaringologia para drenagem', 'Manter sentado, sem forçar o abaixador de língua, com vigilância da via aérea', rem];
        return [transf ? REVER : '', liberado(ctx, hip, 'sem_antibiotico') ? 'Sem antimicrobiano: escore baixo, provável causa viral' : calcular('mcisaac', ctx) === null ? 'Completar o escore para decidir o antimicrobiano' :
          !alta ? 'Antimicrobiano conforme o escore, se a alta for liberada' : marcados(ctx, hip, true).length || calcular('gargantaTrata', ctx) ? atbCasa(ctx, hip) : 'Sem antimicrobiano por ora, por escore intermediário', rem, 'Hidratação oral'];
      default:   // sem_foco
        l = [];
        if (junta(ctx) || doCateter(ctx)) {
          return [junta(ctx) ? se(ctx, hip, 'puncao_junta', 'Punção articular antes do antimicrobiano, se estável', 'Líquido articular já coletado') : '', se(ctx, hip, 'hemocultura', HEMO(ctx)), se(ctx, hip, 'antibiotico', semBeta(ctx) ? 'Antimicrobiano EV a combinar com a referência, por reação grave a betalactâmico' : 'Antimicrobiano EV conforme o foco', 'Antimicrobiano já iniciado; manter os horários'), junta(ctx) ? 'Avaliação da ortopedia hoje' : '', monitor(ctx, hip), rem];
        }
        return [transf ? REVER : '', rem, transf ? '' : SEM_ATB, SEM_AINE, 'Hidratação oral', se(ctx, hip, 'exames_dia3', 'Hemograma e urina', 'Conferir hemograma e urina'), longa(ctx) ? 'Investigação ambulatorial com data: hemograma, provas inflamatórias, HIV, sífilis, hemoculturas e radiografia de tórax' : '', alta ? 'Reexame em 24 a 48 horas' : 'Repetir sinais vitais e exame após antitérmico'];
    }
  }
  function planoGrave(ctx, hip) {
    var rem = antitermico(ctx, hip), vol = volume(ctx, hip), mon = monitor(ctx, hip), hemo = se(ctx, hip, 'hemocultura', HEMO(ctx)), doxiJunto;
    doxiJunto = se(ctx, hip, 'doxiciclina', 'Doxiciclina associada, por possível febre maculosa', 'Doxiciclina já iniciada; manter de 12 em 12 horas');
    switch (hip) {
      case 'sepse': return [mon, hemo, se(ctx, hip, 'antibiotico', 'Antimicrobiano EV pelo foco em até 1 hora' + (semBeta(ctx) ? ', sem betalactâmico' : ''), 'Antimicrobiano já iniciado; manter os horários'), vol, vol ? 'PAM abaixo de 65 mmHg após volume: vasopressor' : '', se(ctx, hip, 'foco', 'Pesquisar foco: pulmão, urina, abdome, pele, cateter e sistema nervoso'),
        liberado(ctx, hip, 'corticoide_sepse') ? 'Hidrocortisona EV por possível insuficiência adrenal, com dose do capítulo de choque' : '', rem];
      case 'meningite':
        return [se(ctx, hip, 'dexametasona', 'Dexametasona EV agora, junto do antimicrobiano', 'Dexametasona já administrada; continuidade definida no hospital'), beta(ctx, hip, 'ceftriaxona', 'Ceftriaxona EV'), se(ctx, hip, 'ampicilina', 'Ampicilina EV associada, para cobertura de Listeria', 'Ampicilina já iniciada; manter os horários'), doxiJunto, mon, vol,
          se(ctx, hip, 'mascara', 'Isolamento por gotículas até 24 horas de antimicrobiano', 'Manter isolamento por gotículas'), 'Punção lombar na referência, sem atrasar o antimicrobiano', rem, notificar(ctx, hip)];
      case 'febre_amarela':
        return [mon, vol, se(ctx, hip, 'hidratar_fa', 'Hidratação conforme perfusão e diurese, sem sobrecarga'), beta(ctx, hip, 'ceftriaxona_fa', 'Ceftriaxona EV, por leptospirose não afastada'), doxiJunto, se(ctx, hip, 'exames_fa', 'TGO, TGP, bilirrubina, creatinina, INR, plaquetas e glicemia'), rem, 'Sem AAS e sem anti-inflamatório', notificar(ctx, hip)];
      case 'malaria':
        return [se(ctx, hip, 'teste_hoje', 'Gota espessa ou teste rápido hoje', 'Conferir o teste de malária'), se(ctx, hip, 'artesunato', 'Artesunato EV, liberado com a vigilância, por sinal de gravidade', 'Artesunato já iniciado; horários definidos com a referência'), 'Antimalárico oral só após definição da espécie', mon, vol, 'Glicemia capilar a cada 4 a 6 horas', rem, notificar(ctx, hip)];
      case 'hantavirose':
        return [mon, 'Oxigênio se saturação baixa', 'Volume EV restrito: 250 mL só se houver má perfusão, com ausculta em seguida', beta(ctx, hip, 'ceftriaxona_hanta', 'Ceftriaxona EV'), 'Precaução respiratória conforme a vigilância', rem, notificar(ctx, hip)];
      case 'neutropenia_febril':
        return [hemo, fezId(ctx, 'sem_cefepime') ? 'Ceftriaxona já administrada, na falta de cefepime; avisar o destino que não cobre Pseudomonas' : beta(ctx, hip, 'cefepime', 'Cefepime EV') + (!fezId(ctx, 'cefepime') && !semBeta(ctx) ? '; na falta, ceftriaxona EV e aviso à referência' : ''), mon, vol, se(ctx, hip, 'exames_neutro', 'Hemograma com neutrófilos, plaquetas e creatinina'), 'Sem toque retal e sem injeção intramuscular', rem];
      case 'endocardite':
        return [se(ctx, hip, 'hemocultura3', 'Três hemoculturas de sítios diferentes antes do antimicrobiano', 'Hemoculturas já coletadas; enviar com o paciente'), liberado(ctx, hip, 'antibiotico_endo') ? beta(ctx, hip, 'antibiotico_endo', 'Oxacilina e ceftriaxona EV') : 'Sem antimicrobiano antes das hemoculturas, por estabilidade clínica', mon, vol, se(ctx, hip, 'ecg', 'ECG, para pesquisa de bloqueio novo'), 'Ecocardiograma na referência', rem];
      case 'foco_abdominal':
        return [hemo, se(ctx, hip, 'antibiotico_abd', (semBeta(ctx) ? 'Ciprofloxacino e metronidazol EV' : 'Ceftriaxona e metronidazol EV') + ' agora', 'Antimicrobiano já iniciado; manter os horários'), vol, mon, se(ctx, hip, 'jejum', 'Jejum até avaliação cirúrgica', 'Manter jejum'), 'Imagem de abdome e avaliação cirúrgica na referência', rem];
      case 'infeccao_puerperal':
        return [hemo, se(ctx, hip, 'clinda_genta', 'Clindamicina e gentamicina EV em até 1 hora' + (rimDoente(ctx) ? '; por doença renal, rever a gentamicina' : ''), 'Clindamicina e gentamicina já iniciadas; próxima gentamicina só com creatinina'), vol, mon, 'Ultrassom para pesquisa de restos na referência', rem];
      default: return ['Completar as perguntas essenciais e o exame para definir a hipótese', 'Repetir sinais vitais e perfusão'];
    }
  }
  function plano(ctx, hip, u) {
    var p = pendencias(ctx, hip), l = (emCasa(hip) ? planoCasa(ctx, hip, u) : planoGrave(ctx, hip)).filter(Boolean);
    l = l.filter(function (t, i) { return l.indexOf(t) === i; });
    if (p.length) l.unshift('Completar: ' + p.join('; '));
    return l;
  }

  // ---------- encaminhamento e Central ----------
  function d(para, leito, rec) { return { para: para, leito: leito, rec: rec }; }
  var CLI = 'enfermaria clínica adulto', MON = 'leito monitorizado adulto, avaliar UTI', UTI = 'UTI adulto';
  var DESTINO = {
    sepse: d('Clínica médica, em hospital com terapia intensiva', UTI, 'antimicrobiano EV, monitorização, terapia intensiva e controle do foco'),
    meningite: d('Infectologia ou clínica médica', 'leito monitorizado adulto, com isolamento por gotículas', 'punção lombar, antimicrobiano EV, monitorização e isolamento'),
    dengue: d('Clínica médica', CLI, 'hidratação venosa, hematócrito seriado e observação por pelo menos 48 horas'),
    chikungunya: d('Clínica médica', CLI, 'laboratório, analgesia e observação clínica'),
    influenza_covid: d('Clínica médica', 'leito monitorizado adulto, com isolamento respiratório', 'oxigenoterapia, monitorização e suporte ventilatório, se necessário'),
    leptospirose: d('Clínica médica, em hospital com diálise e terapia intensiva', MON, 'antimicrobiano EV, função renal seriada, diálise e terapia intensiva'),
    febre_maculosa: d('Infectologia ou clínica médica, em hospital com terapia intensiva', MON, 'doxiciclina EV, laboratório seriado e terapia intensiva'),
    febre_amarela: d('Hospital com terapia intensiva, diálise e banco de sangue', UTI, 'terapia intensiva, coagulograma seriado, diálise e hemocomponentes'),
    malaria: d('Infectologia, na referência indicada pela vigilância', CLI, 'teste de malária, antimalárico conforme a espécie e monitorização'),
    hantavirose: d('Hospital com terapia intensiva', UTI, 'terapia intensiva, ventilação mecânica e vasopressor'),
    neutropenia_febril: d('Oncologia ou hematologia', 'leito clínico adulto, em quarto privativo', 'antimicrobiano EV de amplo espectro, hemoculturas e oncologia ou hematologia'),
    endocardite: d('Cardiologia, em hospital com ecocardiograma', MON, 'hemoculturas, ecocardiograma e avaliação da cirurgia cardíaca'),
    pneumonia: d('Clínica médica', CLI, 'antimicrobiano EV, oxigenoterapia e radiografia de tórax'),
    pielonefrite: d('Clínica médica, com urologia', CLI, 'antimicrobiano EV, imagem de vias urinárias e urologia, se houver obstrução'),
    erisipela_celulite: d('Clínica médica', CLI, 'antimicrobiano EV e avaliação da cirurgia'),
    faringoamigdalite: d('Otorrinolaringologia', 'leito com vigilância de via aérea', 'drenagem de abscesso, antimicrobiano EV e vigilância de via aérea'),
    foco_abdominal: d('Cirurgia geral', 'enfermaria cirúrgica adulto', 'imagem de abdome, avaliação cirúrgica e antimicrobiano EV'),
    infeccao_puerperal: d('Obstetrícia, em maternidade de referência', 'leito obstétrico, avaliar UTI', 'obstetrícia, antimicrobiano EV, ultrassom e esvaziamento uterino, se necessário')
  };
  var PADRAO = d('Clínica médica', CLI, 'investigação de febre com sinal de alarme, laboratório, imagem e monitorização');
  function destinoDe(ctx, hip) {
    var x = Object.assign({}, DESTINO[hip] || PADRAO);
    if (hip === 'sem_foco' && junta(ctx)) x = d('Ortopedia', 'enfermaria de ortopedia adulto', 'punção e lavagem articular, com antimicrobiano EV');
    if (hip === 'dengue' && grupo(ctx) === 'D') x = d('Hospital com terapia intensiva', UTI, 'terapia intensiva, expansão volêmica, hematócrito seriado e hemocomponentes');
    if (hip === 'erisipela_celulite' && emAlgum('necrotizante', ctx)) x = d('Cirurgia geral de emergência', MON, 'desbridamento cirúrgico, antimicrobiano EV e terapia intensiva');
    if (hip === 'malaria' && emAlgum('malariaGrave', ctx)) x.leito = MON;
    if (hip !== 'infeccao_puerperal' && !/UTI/.test(x.leito) && alertaEm(ctx, 'rf_choque')) x.leito = hip === 'meningite' ? 'UTI adulto, com isolamento por gotículas' : MON;
    if ((gestante(ctx) || puerpera(ctx)) && hip !== 'infeccao_puerperal') x.para += ', com obstetrícia';
    return x;
  }
  function encaminhar(ctx, hip, destino, u) {
    var ubs = 'Unidade Básica de Saúde', x = destinoDe(ctx, hip), queda = u.houveHipotensao(ctx) ? ', com hipotensão registrada' : '', nome = hip ? nomeHip(ctx, hip) : '', proprio;
    if (destino === 'a_definir' || (destino === 'observacao' && emCasa(hip))) {
      return { para: '', motivo: 'febre' + queda + (nome ? '; hipótese atual: ' + nome : '; causa ainda não definida') + (destino === 'observacao' ? '; em observação nesta unidade' : '; avaliação ainda incompleta') };
    }
    if (destino !== 'alta') {
      proprio = hip && hip !== 'virose_inespecifica' && (hip !== 'sem_foco' || junta(ctx) || doCateter(ctx));
      return { para: x.para, motivo: (proprio ? nome : 'febre com sinal de alarme' + (nome ? ', hipótese inicial: ' + nome : '')) + queda + '; necessita de ' + x.rec + (destino !== 'transferencia' ? '' : fezAtb(ctx) || ['dengue_c', 'dengue_d', 'volume', 'volume_lepto', 'doxiciclina'].some(function (i) { return fezId(ctx, i); }) ? ', em continuidade ao tratamento iniciado nesta unidade' : ', não disponível nesta unidade') };
    }
    switch (hip) {
      case 'dengue': return { para: ubs, urgencia: grupo(ctx) === 'B' ? 'prioritária, reavaliação diária' : 'prioritária, no dia em que a febre baixar ou no 5º dia da doença', motivo: nome + '; reavaliar sinais de alarme, hidratação e hemograma' + (afinaSangue(ctx) ? '; em uso de antitrombótico, acompanhar plaquetas' : '') };
      case 'chikungunya': return { para: ubs, urgencia: 'prioritária, no dia em que a febre baixar', motivo: nome + '; reavaliar sinais de alarme e artralgia; dengue não afastada' };
      case 'leptospirose': return { para: ubs, urgencia: 'prioritária, em 24 a 72 horas', motivo: nome + '; reavaliar sinais de alerta, diurese, creatinina e plaquetas' };
      case 'febre_maculosa': return { para: ubs, urgencia: 'prioritária, em 24 horas', motivo: nome + '; reavaliar gravidade e adesão à doxiciclina; coletar a segunda amostra de sorologia' };
      case 'pneumonia': return { para: ubs, urgencia: 'prioritária, em 48 a 72 horas', motivo: nome + '; reavaliar a resposta ao tratamento' };
      case 'pielonefrite': return { para: ubs, urgencia: 'prioritária, em 48 a 72 horas', motivo: nome + '; reavaliar a resposta e conferir a urocultura' };
      case 'erisipela_celulite': return { para: ubs, urgencia: 'prioritária, em 24 a 48 horas', motivo: nome + '; reavaliar a borda da lesão e a porta de entrada' };
      case 'sem_foco': return longa(ctx) ? { para: ubs, urgencia: 'prioritária, com data marcada: ' + VAZIO, motivo: nome + '; investigar tuberculose, HIV, sífilis, endocardite, neoplasia e doença reumatológica' } : { para: ubs, urgencia: 'prioritária, em 24 a 48 horas', motivo: nome + '; repetir o exame e procurar foco' };
      default: return { para: ubs, urgencia: 'eletiva', motivo: (nome || 'febre') + '; reavaliar se os sintomas persistirem' };
    }
  }
  function central(ctx, hip, destino) {
    if (destino === 'alta' || destino === 'a_definir' || (destino === 'observacao' && emCasa(hip))) return {};
    var x = destinoDe(ctx, hip);
    return { vaga: destino === 'transferencia' ? 'emergência' : 'urgência', leito: x.leito, recurso: x.rec, internamento: '' };
  }

  // ---------- pedido de exames ----------
  // [pergunta, exame, termo]: vale a resposta "sim" ou o achado alterado
  var SINTOMA = [['corpo_dolorido', '', 'mialgia'], ['cefaleia', '', 'cefaleia'], ['exantema', 'exantema_exame', 'exantema'], ['', 'petequias', 'petéquias'], ['dor_articular', 'articulacoes', 'artralgia'], ['tosse', '', 'tosse'], ['falta_ar', 'esforco_resp', 'dispneia'], ['', 'ausculta_pulmonar', 'alteração localizada na ausculta pulmonar'],
    ['dor_garganta', '', 'odinofagia'], ['disuria', '', 'disúria'], ['', 'giordano', 'Giordano positivo'], ['dor_abdominal', 'abdome', 'dor abdominal'], ['vomito', '', 'vômitos'], ['diarreia', '', 'diarreia'], ['sangramento', '', 'sangramento'], ['ictericia_urina', 'ictericia', 'icterícia'], ['panturrilha', 'panturrilha_exame', 'dor em panturrilhas'],
    ['', 'rigidez_nuca', 'rigidez de nuca'], ['confusao', 'consciencia', 'alteração da consciência'], ['', 'perfusao', 'má perfusão'], ['', 'ausculta_cardiaca', 'sopro cardíaco'], ['pele_vermelha', 'pele_membros', 'lesão de pele com sinais flogísticos'], ['', 'linfonodos', 'linfonodomegalia']];
  function indicacao(ctx, hip) {
    var t = { ate_2_dias: ' há até 2 dias', de_3_a_7_dias: ' há 3 a 7 dias', de_8_a_20_dias: ' há 8 a 20 dias', mais_21_dias: ' há 21 dias ou mais' }[op(ctx, 'inicio')] || '', l = ['febre' + t + (curta(ctx) ? ', primeiro dia em ' + VAZIO : '')], x, risco;
    x = SINTOMA.filter(function (s) { return (s[0] && sim(ctx, s[0])) || (s[1] && pior(ctx, s[1])); }).map(function (s) { return s[2]; });
    if (x.length) l.push(x.join(', '));
    x = exposicoes(ctx);
    if (x.length) l.push('exposição a ' + x.join('; '));
    risco = [['cancer_ativo', 'câncer'], ['quimio_recente', 'quimioterapia recente'], ['hiv', 'HIV'], ['imunossupressao', 'imunossupressão'], ['corticoide_cronico', 'uso crônico de corticoide'], ['esplenectomia', 'esplenectomia'], ['protese_valvar', 'prótese valvar ou endocardite prévia'], ['cateter', 'cateter'], ['anticoagulante', 'uso de anticoagulante'], ['puerperio', 'parto ou aborto recente']]
      .filter(function (y) { return tem(ctx, y[0]); }).map(function (y) { return y[1]; });
    if (risco.length) l.push('antecedente de ' + risco.join(', '));
    if (op(ctx, 'antibiotico_recente') === 'sim') l.push('uso recente de antimicrobiano');
    if (hip && (hip !== 'sem_foco' || longa(ctx) || junta(ctx) || doCateter(ctx))) l.push('hipótese: ' + nomeHip(ctx, hip));
    return l.join('; ');
  }

  // ---------- orientações, em linguagem de paciente ----------
  var ALARME = 'Volte na hora ou ligue 192 se tiver: muito sono ou confusão, falta de ar, mancha roxa na pele, dor forte na barriga, vômito que não para, sangramento, tontura ao levantar ou urina muito pouca.';
  var NADA_AINE = 'Para febre ou dor, não tome ibuprofeno, diclofenaco, nimesulida, cetoprofeno, outro anti-inflamatório nem comprimido de AAS. Eles aumentam o risco de sangramento se for dengue.';
  var AGUA = 'Beba líquido aos poucos, ao longo de todo o dia.', AGUA_MEDICO = 'Beba líquidos na quantidade que o médico definir, por causa da sua doença do coração ou dos rins: ' + VAZIO + ' por dia.';
  // Trocados em ajustarOrientacoes pelo volume do peso e pelo retorno do grupo. Se a troca falhar, o texto ainda serve.
  var LIQUIDO = 'Beba ' + VAZIO + ' litros de líquido por dia: um terço de soro de reidratação e o resto em água, suco e chá.', RETORNO = 'Volte no dia em que a febre baixar, ou antes, na data combinada com o médico: ' + VAZIO + '.';
  var orientacoes = {
    geral: ['Ainda não há receita para casa. Aguarde a reavaliação do médico.', 'Avise a equipe na hora se piorar, se ficar com muito sono, com falta de ar ou se vomitar.'],
    transferencia: ['Você vai para um hospital com mais recursos. Não há receita para casa.', 'Avise na hora se sentir falta de ar, tontura, muito sono, dor forte ou se sangrar.', 'Não tome remédio por conta própria. Pergunte ao médico antes de comer ou beber.', 'Leve a lista dos remédios que usa, com o horário da última tomada.'],
    dengue: [
      'Pode ser dengue. Não há remédio que mate o vírus: o que trata é o líquido.', LIQUIDO, NADA_AINE, 'A fase mais perigosa começa quando a febre vai embora. Melhorar da febre não é estar curado.', RETORNO,
      'Use repelente, para o mosquito não levar o vírus para outras pessoas da casa.', ALARME
    ],
    chikungunya: [
      'Pode ser chikungunya. O vírus inflama as juntas, e a dor pode durar semanas.', 'Tome o remédio da dor nos horários certos, sem esperar a dor ficar forte.', LIQUIDO, NADA_AINE, 'Ponha compressa fria nas juntas, com um pano entre o gelo e a pele. Descanse, mas movimente as juntas de leve.',
      'No começo, ela se parece com a dengue. Volte no dia em que a febre baixar para reavaliação.', 'Se a dor nas juntas passar de 14 dias, volte: o tratamento muda.', ALARME
    ],
    influenza_covid: [
      'É uma infecção por vírus, como gripe ou covid. Antibiótico não ajuda.', AGUA, NADA_AINE, 'Use máscara e fique longe de outras pessoas enquanto tiver febre, principalmente de idosos, grávidas e bebês.',
      'Volte se a febre passar e depois voltar: pode ser pneumonia.', ALARME
    ],
    virose_inespecifica: [
      'Seu exame hoje combina com uma virose, que passa sozinha em poucos dias. Antibiótico não ajuda.', AGUA, NADA_AINE,
      'Volte para novo exame se a febre passar de 3 dias, ou se ela baixar e você piorar.', ALARME
    ],
    leptospirose: [
      'Pode ser leptospirose, doença que vem da urina do rato, na água ou na lama.', AGUA, NADA_AINE, 'Volte em 24 a 72 horas, mesmo se estiver melhor. Data: ' + VAZIO + '.',
      'Volte na hora também se o olho ficar amarelo, se começar tosse ou se sair sangue no catarro.', 'Avise a unidade de saúde se outra pessoa que teve contato com a mesma água ficar com febre.', ALARME
    ],
    febre_maculosa: [
      'Pode ser febre maculosa, doença passada pelo carrapato. O remédio precisa começar hoje, mesmo sem mancha na pele.', AGUA, NADA_AINE, 'Volte em 24 horas, mesmo se estiver melhor. Data e hora: ' + VAZIO + '.',
      'Se achar carrapato no corpo, não esprema nem queime. Tire com uma pinça e avise a unidade de saúde.', 'Volte na hora também se vomitar o remédio ou se aparecer mancha na pele.', ALARME
    ],
    pneumonia: [
      'É uma infecção no pulmão. O antibiótico precisa ser tomado nos horários certos.', AGUA, 'Volte em 48 a 72 horas para reavaliação. Data: ' + VAZIO + '.',
      'Volte antes se a febre não ceder, se a falta de ar aparecer ou se doer mais para respirar.', ALARME
    ],
    pielonefrite: [
      'A infecção da urina chegou ao rim ou perto dele. Por isso deu febre.', AGUA, 'Volte em 48 a 72 horas para reavaliação e para ver o resultado da urina. Data: ' + VAZIO + '.',
      'Volte antes se a febre não ceder, se vomitar o remédio, se tiver cólica forte nas costas ou se parar de urinar.', ALARME
    ],
    erisipela_celulite: [
      'É uma infecção da pele. A bactéria costuma entrar por uma rachadura ou frieira.', 'Deixe a perna para cima sempre que puder. Seque bem entre os dedos e trate a frieira.', 'Não apague a marca de caneta na pele. Volte em 24 a 48 horas para o médico ver se a mancha passou dela. Data: ' + VAZIO + '.',
      'Volte na hora se aparecer bolha, pele roxa ou preta, área dormente, ou se a dor crescer muito.', ALARME
    ],
    faringoamigdalite: [
      'É uma infecção da garganta.', AGUA, NADA_AINE, 'Prefira alimentos frios e macios enquanto doer.', 'Volte se não melhorar em 3 dias.',
      'Volte na hora se a boca não abrir direito, se a voz ficar abafada, se não conseguir engolir a saliva ou se o pescoço inchar.', ALARME
    ],
    sem_foco: [
      'Hoje não encontramos a causa da febre, nem sinal de gravidade. Por isso queremos ver você de novo.', 'Você não recebeu antibiótico de propósito: ele poderia esconder a causa.', AGUA, NADA_AINE, 'Meça a temperatura duas vezes por dia e anote.',
      'Volte em 24 a 48 horas para novo exame, mesmo se estiver melhor. Data: ' + VAZIO + '.', ALARME
    ]
  };
  function liquidoCasa(ctx) {
    var p = peso(ctx);
    if (coracaoRim(ctx)) return AGUA_MEDICO;
    return (p === null ? 'Beba ' + VAZIO + ' litros de líquido por dia: um terço de soro de reidratação e o resto em água, suco e chá.' :
      'Beba cerca de ' + umaCasa(p * 0.06) + ' litros de líquido por dia: ' + umaCasa(p * 0.02) + ' L de soro de reidratação e o resto em água, suco e chá.') + ' Tome aos poucos, o dia todo. Continue até 24 a 48 horas depois que a febre passar.';
  }
  function retornoDengue(ctx) {
    return grupo(ctx) === 'B' ? 'Volte todo dia para o médico examinar e repetir o hemograma, até completar 48 horas sem febre. Primeiro retorno: ' + VAZIO + '. Leve o resultado de hoje.' :
      'Volte no dia em que a febre baixar, mesmo se estiver se sentindo bem. Se ela não baixar, volte no 5º dia da doença: ' + VAZIO + '.';
  }
  // Um texto por remédio que foi para a receita
  var CUIDADO = {
    doxiciclina: ['Doxiciclina: tome com um copo cheio de água, sentado ou em pé, para não ferir a garganta. Evite sol e use protetor: a pele queima com facilidade.', 'Não tome a doxiciclina junto com leite, antiácido, ferro ou cálcio. Eles atrapalham a absorção.'],
    ciprofloxacino: ['Ciprofloxacino: não tome junto com leite, iogurte ou antiácido, e evite sol. Pare e volte se doer o tendão, se o coração disparar ou se ficar confuso.'],
    amoxiclav: ['Pode soltar o intestino. Tomar com comida ajuda.'], amoxiclav_pele: ['Pode soltar o intestino. Tomar com comida ajuda.']
  };
  // Feito na unidade: [itens da receita, nome, horas até a próxima dose]
  var PRIMEIRA_DOSE = {
    dipirona: [['dipirona'], 'dipirona', 6], paracetamol: [['paracetamol', 'paracetamol_figado'], 'paracetamol', 6], doxiciclina: [['doxiciclina'], 'doxiciclina', 12], doxi_lepto: [['doxiciclina'], 'doxiciclina', 12], amoxi_lepto: [['amoxicilina'], 'amoxicilina', 8],
    amoxiclav: [['amoxiclav'], 'amoxicilina com clavulanato', 8], azitromicina: [['azitromicina'], 'azitromicina', 24], azitro_garganta: [['azitromicina'], 'azitromicina', 24], ciprofloxacino: [['ciprofloxacino'], 'ciprofloxacino', 12], cefalexina: [['cefalexina'], 'cefalexina', 6],
    oseltamivir: [['oseltamivir', 'oseltamivir_30_12h'], 'oseltamivir', 12]
  };
  function ajustarOrientacoes(ctx, hip, u, l) {
    var atbs = marcados(ctx, hip, true), avisos = [];
    function antesDoFim(t) { l.splice(Math.max(l.length - 1, 0), 0, t); }
    l = l.map(function (t) { return t === LIQUIDO ? liquidoCasa(ctx) : t === RETORNO ? retornoDengue(ctx) : t === AGUA && coracaoRim(ctx) ? AGUA_MEDICO : t; });
    if (hip === 'sem_foco') {
      if (longa(ctx)) l = l.map(function (t) { return /^Volte em 24 a 48 horas/.test(t) ? 'Sua febre já dura mais de uma semana e precisa de investigação. Exames e consulta marcados para: ' + VAZIO + '. Não falte.' : t; });
      if (junta(ctx) || doCateter(ctx) || pendencias(ctx, hip).length || u.destino(ctx, hip) !== 'alta') l[0] = 'A causa da sua febre ainda não está definida e faltam dados para concluir.';
      if (junta(ctx) || doCateter(ctx)) l = l.filter(function (t) { return !/^Você não recebeu antibiótico/.test(t); });
    }
    if (hip === 'faringoamigdalite') l[0] = atbs.length ? 'É uma infecção da garganta, provavelmente por bactéria. Por isso o antibiótico.' : calcular('gargantaTrata', ctx) || calcular('gargantaDuvida', ctx) ? 'É uma infecção da garganta, por vírus ou bactéria.' : 'É uma infecção da garganta, quase sempre por vírus. Antibiótico não ajuda.';
    if (hip === 'influenza_covid' && osel(ctx, hip)) antesDoFim('Comece o oseltamivir hoje e tome por 5 dias, mesmo se melhorar antes. Ele funciona melhor nos primeiros dias da doença.');
    // Virose, gripe e leptospirose no começo: a dengue ainda pode aparecer
    if (hip !== 'dengue' && hip !== 'chikungunya' && calcular('dengueSuspeita', ctx)) antesDoFim('A dengue ainda não foi afastada. Volte também no dia em que a febre baixar.');
    if (em(hip, ['dengue', 'chikungunya', 'influenza_covid', 'virose_inespecifica', 'leptospirose', 'sem_foco']) && afinaSangue(ctx)) {
      antesDoFim((tem(ctx, 'antiagregante') ? 'O AAS ou outro remédio que você já toma todo dia para o coração ou a circulação é diferente: não pare por conta própria.' : 'Você usa remédio que afina o sangue.') + ' Não pare e não mude a dose por conta própria: quem decide é o médico, pelo número de plaquetas. Combinado hoje: ' + VAZIO + '.');
    }
    if (atbs.length) {
      atbs.forEach(function (i) { (CUIDADO[i.id] || []).forEach(antesDoFim); });
      if (atbs.some(function (i) { return i.id !== 'benzatina'; })) antesDoFim(hip === 'febre_maculosa' ? 'Não pare o antibiótico sem o médico reavaliar, mesmo que melhore antes.' : 'Tome o antibiótico nos horários certos e até o fim, mesmo que melhore antes.');
      antesDoFim('Pare o antibiótico e volte na hora se aparecer coceira pelo corpo, inchaço no rosto ou falta de ar.');
    }
    if (gestante(ctx) || puerpera(ctx)) antesDoFim(gestante(ctx) ? 'Você está grávida: volte na hora se tiver dor na barriga, sangramento, perda de líquido ou se o bebê mexer menos.' : 'Você teve parto ou aborto há pouco tempo: volte na hora se tiver secreção com mau cheiro, sangramento maior ou dor no pé da barriga.');
    if (tem(ctx, 'diabetes')) antesDoFim('A infecção pode descontrolar o diabetes. Meça a glicemia em casa e volte se ficar muito alta ou muito baixa.');
    ((ctx && ctx.feitos) || []).forEach(function (f) {
      var id = String((f && f.id) || '').replace(/^dado_/, ''), x = PRIMEIRA_DOSE[id], t = '';
      if (id === 'ceftriaxona_uma' && atbs.length) t = 'Você recebeu a primeira dose de antibiótico na unidade às ' + (f.hora || VAZIO) + '. Comece o comprimido às ' + VAZIO + '.';
      else if (x && x[0].some(function (r) { return naReceita(ctx, hip, r); })) t = 'Você recebeu ' + x[1] + ' na unidade às ' + (f.hora || VAZIO) + '. Tome a próxima dose só depois de ' + (naReceita(ctx, hip, 'paracetamol_figado') && id === 'paracetamol' ? 8 : x[2]) + ' horas.';
      if (t && avisos.indexOf(t) < 0) avisos.push(t);
    });
    return avisos.concat(l);
  }

  // ---------- preparo dos textos ----------
  function soapDe(id, v) {
    var p = achar('perguntas', id), o;
    if (!p) return '';
    o = p.opcoes ? p.opcoes.filter(function (y) { return y && y.id === v; })[0] : p[v];
    return semPonto(o && o.soap);
  }
  function antesDe(t, marca, extra) {
    var i = t.indexOf(marca);
    return i < 0 ? t + extra : t.slice(0, i) + extra + t.slice(i);
  }
  // Sinal de alarme em termo médico, com o achado deste paciente quando a regra traz itens
  var ALARMES = {
    rf_choque: ['Febre com má perfusão', 'disfuncoes'], rf_dengue_choque: ['Dengue com sinal de gravidade', 'dengueGrave'], rf_dengue_alarme: ['Dengue com sinal de alarme', 'dengueAlarme'], rf_meningite: ['Suspeita de meningite ou doença meningocócica'],
    rf_sepse: ['Infecção com disfunção orgânica ou asplenia', 'disfuncoes'], rf_neutropenia: ['Febre com possível neutropenia'], rf_puerperal: ['Suspeita de infecção uterina no puerpério ou pós-aborto'], rf_maculosa_grave: ['Suspeita de febre maculosa com sinal de gravidade'],
    rf_lepto_alerta: ['Suspeita de leptospirose com sinal de alerta', 'leptoAlerta'], rf_amarela: ['Suspeita de febre amarela com acometimento hepático ou sangramento'], rf_malaria: ['Possível malária'], rf_hanta: ['Possível hantavirose com alteração pulmonar ou hematológica'],
    rf_necrotizante: ['Suspeita de infecção necrotizante de partes moles'], rf_abscesso: ['Suspeita de abscesso cervical, com risco de via aérea'], rf_abdome: ['Suspeita de foco abdominal'], rf_endocardite: ['Possível endocardite'], rf_cateter: ['Febre em paciente com cateter, sem outro foco'],
    rf_junta: ['Monoartrite aguda febril'], rf_dengue_orgao: ['Dengue grave com disfunção orgânica, sem choque', 'dengueGrave'], rf_dengue_antitrombotico: ['Dengue com plaquetas abaixo de 50.000/mm³ em uso de antitrombótico'], rf_dengue_plaquetas: ['Dengue com plaquetas abaixo de 20.000/mm³'], rf_ascite: ['Febre em hepatopata com ascite'], rf_rim_dilatado: ['Pielonefrite com dilatação pielocalicial'], rf_utero: ['Febre na gestação com queixa obstétrica'], rf_pielo_gestante: ['Pielonefrite na gestação'], rf_srag: ['Síndrome respiratória aguda grave'], rf_pneumonia: ['Pneumonia com sinal de gravidade'], rf_amarelo: ['Febre com icterícia'], rf_sangramento: ['Febre com sangramento'], rf_calor: ['Temperatura acima de 40 °C com alteração da consciência']
  };
  function alarme(ctx, x) {
    var y = Object.assign({}, typeof x === 'string' ? { id: x } : x), k = ALARMES[y.id], a;
    if (k) { a = k[1] ? itensDe(k[1], ctx).join(', ') : ''; y.texto = k[0] + (a ? ': ' + a : ''); }
    return y;
  }
  // Ponto em aberto não é sinal de alarme: sai na linha do que falta
  function emAberto(id) { var f = achar('redflags', id); return !!(f && f.duvida); }
  // Recurso da unidade não é história do paciente
  var NAO_HISTORIA = ['hemograma_hoje', 'falou_obstetricia', 'investigacao_marcada'];

  function preparar(f, tipo) {
    return function (ctx, conclusao, opcoes) {
      ctx = ctx || {};
      var c = Object.assign({}, conclusao), hip = c.principal || null, r = Object.assign({}, parte(ctx, 'r')), tirar, novo, res, meus, falta, transf = false, x;
      if (tem(ctx, 'alergia_dipirona')) r.alergia_dipirona_marcada = 'sim';   // só para a linha de alergias
      if (tem(ctx, 'alergia_aas')) r.alergia_aas_marcada = 'sim';
      tirar = NAO_HISTORIA.map(function (id) { return r[id] ? soapDe(id, r[id]) : ''; }).filter(Boolean);
      novo = Object.assign({}, ctx, { r: r, feitos: renomear(ctx.feitos) });
      meus = dados(novo, hip);
      try { transf = queixa().destino(novo, hip).destino === 'transferencia'; } catch (e) { transf = false; }
      x = transf ? faltaTransferir(novo, hip) : [];
      falta = pendencias(novo, hip).filter(function (t) { return x.indexOf(t) < 0; });
      falta = [falta.length ? 'Investigação em aberto. Falta: ' + falta.join('; ') + '.' : '', x.length ? 'Falta fazer ou registrar antes da saída: ' + x.join('; ') + '.' : ''].filter(Boolean).join(' ');

      // Diferencial precisa caber no caso; "baixo risco" não é diferencial
      c.ranking = (Array.isArray(c.ranking) ? c.ranking : []).filter(function (y) {
        var q = y && achar('hipoteses', y.id);
        if (!q || y.id === 'sem_foco' || (q.sexo === 'F' && homem(novo))) return false;
        try { return typeof q.cabe !== 'function' || !!q.cabe(novo); } catch (e) { return true; }
      });
      c.redflags = (Array.isArray(c.redflags) ? c.redflags : []).filter(function (y) { return !emAberto(typeof y === 'string' ? y : y && y.id); }).map(function (y) { return alarme(novo, y); });

      function limpo(t) {
        tirar.forEach(function (s) { t = t.replace(s + '. ', ''); });
        return t.replace(/ \(não a porcentagem\)/g, '').replace(/ \(em mmol\/L\)/g, '');
      }
      res = f(novo, c, opcoes);
      if (typeof res === 'string') {
        meus = meus.map(function (y) { return y[0]; }).concat(falta ? [falta] : []);
        return meus.length ? antesDe(limpo(res), '\n\nExame físico: ', '\n\nDados do caso: ' + meus.join(' ')) : limpo(res);
      }
      res = { texto: limpo(res.texto), pendentes: (res.pendentes || []).map(function (p) { return Object.assign({}, p, { trecho: limpo(p.trecho) }); }) };
      meus.forEach(function (y) {
        res.texto = antesDe(res.texto, tipo === 'clm' ? '\nExames complementares disponíveis: ' : '\n\nA: ', ' ' + y[0]);
        if (y[1]) res.pendentes.push({ trecho: y[0], motivo: y[1] });
      });
      if (falta) {
        res.texto = antesDe(res.texto, tipo === 'clm' ? '\nPlano terapêutico: ' : '\n\nP: ', ' ' + falta);
        res.pendentes.push({ trecho: falta, motivo: transf ? 'Fazer, registrar ou combinar com o destino' : 'Completar antes da alta' });
      }
      // A manobra da tela junta achados ("frias ou enchimento lento"): o médico diz qual viu
      (queixa().exame || []).forEach(function (m) {
        var s = semPonto(m && m.alterado && m.alterado.soap);
        if (s && ex(novo, m.id) === 'alterado' && / ou /.test(s) && res.texto.indexOf(s) >= 0) res.pendentes.push({ trecho: s, motivo: 'Dizer qual dos achados está presente' });
      });
      return res;
    };
  }

  // Não pede de novo o que já tem resultado, e troca o nome explicativo da tela pelo nome do exame
  var NOME_PEDIDO = {
    beta_hcg: 'Beta-hCG', hemograma: 'Hemograma com plaquetas', hemograma_dengue_a: 'Hemograma com plaquetas', hemograma_retorno: 'Hemograma com plaquetas, controle diário da dengue', dengue_ns1: 'NS1 ou RT-PCR para dengue, até o 5º dia de sintomas', dengue_igm: 'IgM para dengue, a partir do 6º dia de sintomas',
    chik_especifico: 'RT-PCR para chikungunya até o 8º dia, IgM a partir do 5º dia', gota_espessa: 'Gota espessa ou teste rápido para malária', gota_repetir: 'Gota espessa, nova amostra se a febre persistir', g6pd: 'Atividade de G6PD', lepto_especifico: 'Sorologia para leptospirose, com segunda amostra',
    maculosa_especifico: 'Febre maculosa: RIFI em duas amostras, com 14 a 21 dias de intervalo, e PCR', amarela_especifico: 'Febre amarela: RT-PCR até o 10º dia, IgM a partir do 7º dia', hanta_especifico: 'IgM para hantavírus, com RT-PCR até o 7º dia', lactato: 'Lactato',
    hemocultura: 'Hemocultura, 2 amostras de sítios diferentes', hemocultura_3: 'Hemocultura, 3 amostras de sítios diferentes, sem antimicrobiano', eco: 'Ecocardiograma', urocultura: 'Urocultura com antibiograma', puncao_articular: 'Líquido sinovial: citologia, cristais, Gram e cultura', puncao_lombar: 'Líquor: citologia, glicose, proteína, Gram e cultura',
    us_rim: 'Ultrassonografia de rins e vias urinárias', us_abdome: 'Ultrassonografia de abdome', escarro_tb: 'Pesquisa de tuberculose no escarro', ck: 'CK', hiv_sifilis: 'Testes para HIV e sífilis'
  };
  function pedidoSemRepetir(f) {
    return function (ctx, ids, conclusao) {
      var ref = (RR.exames[ID] || {}).pedir || [];
      function vale(id) {
        var x = ref.filter(function (y) { return y.id === id; })[0];
        try { return !/^np_/.test(id) && (!x || !x.se || !!x.se(ctx)); } catch (e) { return true; }
      }
      return f(ctx, (Array.isArray(ids) ? ids : []).filter(vale).map(function (id) { return NOME_PEDIDO[id] || id; }), conclusao);
    };
  }

  function briga(r, v, e, a, motivo) {
    return { r: [r], e: [e], quando: function (ctx, u) { return u.resposta(ctx, r) === v && u.achado(ctx, e) === a; }, motivo: motivo };
  }

  var doc = RR.documentos[ID] = RR.documentosMotor.criar(ID, {
    hipoteses: hipoteses,
    semHipotese: 'Febre a esclarecer',
    consulta: function () { return 'febre'; },
    frases: frases,
    sintomas: { confusao: 'confusão ou sonolência', falta_ar: 'dispneia', vomito_persistente: 'vômitos persistentes', tontura_levantar: 'tontura ao levantar', urina_pouca: 'redução do volume urinário' },
    tipico: {},
    ajustarHipotese: function (ctx, hip) { return ajustar(ctx, hip); },
    alergias: {
      alergia_dipirona_marcada: { sim: 'dipirona' }, alergia_aas_marcada: { sim: 'AAS ou anti-inflamatório, substância ' + VAZIO },
      alergia_analgesico: { sim: 'dipirona, AAS ou anti-inflamatório, substância ' + VAZIO, nao: 'nega alergia a dipirona, AAS e anti-inflamatórios' },
      alergia_betalactamico: { sim: 'betalactâmico, com reação grave', nao: 'nega reação grave a betalactâmico' }
    },
    // Frase vazia: a alergia sai só na linha de alergias, não entre os eventos prévios
    episodio: { alergia_dipirona: ' ', alergia_aas: ' ', puerperio: 'Parto ou aborto nas últimas 6 semanas', quimio_recente: 'Quimioterapia nas últimas 6 semanas' },
    conflitos: [
      briga('confusao', 'nao', 'consciencia', 'alterado', 'negou confusão, mas o exame mostra alteração'),
      briga('confusao', 'sim', 'consciencia', 'normal', 'refere confusão, mas está alerta no exame: descrever se foi transitória'),
      briga('exantema', 'nao', 'exantema_exame', 'alterado', 'negou manchas, mas o exame mostra exantema'),
      briga('exantema', 'sim', 'exantema_exame', 'normal', 'refere manchas, mas o exame está normal: descrever se foi transitório'),
      briga('pele_vermelha', 'sim', 'pele_membros', 'normal', 'refere lesão de pele, mas o exame está normal'),
      briga('pele_vermelha', 'nao', 'pele_membros', 'alterado', 'negou lesão de pele, mas o exame mostra'),
      briga('ictericia_urina', 'nao', 'ictericia', 'alterado', 'negou icterícia, mas o exame mostra'),
      briga('falta_ar', 'nao', 'esforco_resp', 'alterado', 'negou falta de ar, mas há esforço respiratório'),
      { e: ['consciencia'], quando: function (ctx, u) { var g = sv(ctx, 'glasgow'); return u.achado(ctx, 'consciencia') === 'normal' && g !== null && g < 15; }, motivo: 'alerta no exame, com Glasgow abaixo de 15' }
    ],
    sistemas: {
      'Estado geral': ['estado_geral', 'mucosas_hidratacao'],
      'Neurológico': ['consciencia', 'rigidez_nuca'],
      ACV: ['ausculta_cardiaca', 'perfusao'],
      AR: ['ausculta_pulmonar', 'esforco_resp'],
      Abdome: ['abdome', 'figado', 'giordano'],
      Oroscopia: ['orofaringe'],
      'Cadeias cervicais': ['linfonodos'],
      Pele: ['ictericia', 'petequias', 'exantema_exame', 'exantema_palmas', 'prova_laco', 'pele_membros', 'pele_necrose'],
      MMII: ['panturrilha_exame', 'articulacoes'],
      'Ginecológico': ['utero_loquios']
    },
    exameIndependente: true,
    // Só afirma o que foi examinado
    exameTipico: function () { return null; },
    exameGravidade: ['estado_geral', 'consciencia', 'perfusao', 'rigidez_nuca', 'petequias', 'ausculta_pulmonar', 'esforco_resp'],
    rotulos: {
      estado_geral: 'estado geral', consciencia: 'nível de consciência', perfusao: 'perfusão periférica', rigidez_nuca: 'rigidez de nuca', petequias: 'pesquisa de petéquias', mucosas_hidratacao: 'hidratação', esforco_resp: 'esforço respiratório', ausculta_pulmonar: 'ausculta pulmonar', ausculta_cardiaca: 'ausculta cardíaca',
      orofaringe: 'oroscopia', linfonodos: 'linfonodos', abdome: 'abdome', figado: 'palpação do fígado', ictericia: 'escleras', giordano: 'Giordano', pele_membros: 'pele dos membros', pele_necrose: 'sinais de necrose na lesão', exantema_exame: 'pesquisa de exantema', exantema_palmas: 'palmas e plantas', prova_laco: 'prova do laço',
      panturrilha_exame: 'panturrilhas', articulacoes: 'articulações', utero_loquios: 'útero e lóquios', us_liquido: 'ultrassom para líquido livre', otoscopia: 'otoscopia', Idade: 'idade', Sexo: 'sexo', Creatinina: 'creatinina'
    },
    plano: plano,
    vigiar: 'PA, FC, FR, SpO2, perfusão, consciência e diurese',
    retorno: function (ctx, hip) {
      var comum = 'alteração da consciência, dispneia, petéquias, dor abdominal intensa, vômitos persistentes, sangramento, lipotimia ou oligúria';
      switch (hip) {
        case 'dengue': return (grupo(ctx) === 'B' ? 'Retorno diário com hemograma até 48 horas sem febre' : 'Retorno no dia em que a febre baixar ou no 5º dia da doença') + '; imediato se houver ' + comum;
        case 'chikungunya': return 'Retorno no dia em que a febre baixar; imediato se houver ' + comum;
        case 'leptospirose': return 'Retorno em 24 a 72 horas; imediato se houver icterícia, tosse, hemoptise, ' + comum;
        case 'febre_maculosa': return 'Retorno em 24 horas; imediato se houver exantema, ' + comum;
        case 'pneumonia': case 'pielonefrite': return 'Retorno em 48 a 72 horas; imediato se a febre não ceder ou se houver ' + comum;
        case 'erisipela_celulite': return 'Retorno em 24 a 48 horas; imediato se houver bolha, cianose, dor desproporcional, ' + comum;
        case 'faringoamigdalite': return 'Retorno se não melhorar em 3 dias; imediato se houver trismo, sialorreia, voz abafada, ' + comum;
        case 'influenza_covid': return 'Retorno se a febre voltar após melhora; imediato se houver ' + comum;
        case 'virose_inespecifica': return 'Retorno se a febre passar de 3 dias ou se houver piora após a defervescência; imediato se houver ' + comum;
        case 'sem_foco': return (longa(ctx) ? 'Retorno na data da investigação' : 'Retorno em 24 a 48 horas') + '; imediato se houver ' + comum;
        default: return 'Retorno imediato se houver ' + comum;
      }
    },
    feitos: feitos,
    receita: receita,
    semReceita: function (ctx, hip, u) {
      var destino;
      if (!hip) return 'Sem receita para casa: a hipótese ainda não foi definida.';
      destino = u.destino(ctx, hip);
      if (destino === 'transferencia') return 'Sem receita para casa: o destino é transferência.';
      if (!emCasa(hip)) return 'Sem receita para casa: esta hipótese precisa de avaliação no hospital.';
      if (hip === 'febre_maculosa' && gestante(ctx)) return 'Gestante: a doxiciclina não sai sem decisão com a obstetrícia e a vigilância. Ligar agora.';
      return destino === 'alta' ? '' : 'Sem receita para casa por enquanto: só se a alta for liberada.' + (hip === 'febre_maculosa' ? ' A primeira dose de doxiciclina é aqui e agora.' : '');
    },
    orientacoes: orientacoes,
    ajustarOrientacoes: ajustarOrientacoes,
    encaminhar: encaminhar,
    indicacao: indicacao,
    central: central
  });
  doc.soap = preparar(doc.soap, 'soap');
  doc.clm = preparar(doc.clm, 'clm');
  doc.encaminhamento = preparar(doc.encaminhamento, 'encaminhamento');
  doc.pedidoExames = pedidoSemRepetir(doc.pedidoExames);
})();
