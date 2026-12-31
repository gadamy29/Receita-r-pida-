window.RR = window.RR || {}; RR.queixas = RR.queixas || {}; RR.exames = RR.exames || {}; RR.documentos = RR.documentos || {};

/*
  Documentos da queixa "dispneia" (adulto). Só a config; o texto é montado por documentos-motor.js.

  - Nome, CID, frases, destino, escores e dias de atestado vêm de dispneia.js, lidos na hora. O que está aqui é reserva.
  - O plano usa a trava do próprio passo da tela: liberado(ctx, hip, id).
  - ECG, troponina, radiografia e cetona respondidos na conversa saem nos exames, não na história.
  - SpO2 "em ar ambiente" só aparece com o valor registrado. Fluxo de oxigênio, lado e horários que a tela não registra saem em branco (___).
  - Receita para casa: asma, DPOC, pneumonia e virose. Ansiedade, insuficiência cardíaca e dispneia sem causa saem só com orientações.
  - Toda receita está "a conferir". As doses são as de dispneia.js, as já usadas em dor-toracica-documentos.js ou as do app antigo.
    Corticoide inalatório: dose só do app antigo, sem bula aberta. Sai desmarcado e "não confirmado".
    evitarSe devolve texto quando o item não deve sair marcado.
  - Antimicrobiano em 2 vias, com nome, idade e sexo: RDC Anvisa 471/2021, arts. 6º e 7º, conforme dor-toracica-documentos.js.
    https://www.normasbrasil.com.br/norma/resolucao-471-2021_409766.html
*/
(function () {
  'use strict';

  if (!RR.documentosMotor) return;

  var ID = 'dispneia', VAZIO = '___';
  var CASA = ['crise_asma', 'dpoc_exacerbada', 'ic_descompensada', 'pneumonia', 'virose_respiratoria', 'ansiedade', 'inespecifica'];
  var LEVES = ['virose_respiratoria', 'ansiedade', 'inespecifica'];
  var COM_RECEITA = ['crise_asma', 'dpoc_exacerbada', 'pneumonia', 'virose_respiratoria'];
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
  function tem(ctx, id) { return parte(ctx, 'c')[id] === true; }
  function algum(ctx, ids) { return ids.some(function (id) { return tem(ctx, id); }); }
  function op(ctx, id) { return parte(ctx, 'r')[id] || ''; }
  function medidas(ctx) { return ((ctx && ctx.medidas) || []).filter(Boolean); }
  // Avaliações em ordem: as anteriores e, por último, a atual
  function momentos(ctx) {
    return medidas(ctx).map(function (m) {
      return Object.assign({}, ctx, { sv: m.sv || {}, e: m.e || {}, r: m.r || parte(ctx, 'r'), c: m.c || parte(ctx, 'c') });
    }).concat([ctx || {}]);
  }
  // Resposta "sim" agora ou em avaliação anterior
  function sim(ctx, id) { return momentos(ctx).some(function (m) { return op(m, id) === 'sim'; }); }
  function sv(ctx, k) { return num(parte(ctx, 'sv')[k]); }
  function idade(ctx) { return num(parte(ctx, 'pac').idade); }
  function homem(ctx) { return parte(ctx, 'pac').sexo === 'M'; }
  function gestante(ctx) { return parte(ctx, 'pac').gestante === true && !homem(ctx); }
  function amamenta(ctx) { return parte(ctx, 'pac').amamentando === true && !homem(ctx); }
  function rim(ctx) { return algum(ctx, ['drc', 'dialise']); }
  function alergiaAas(ctx) { return tem(ctx, 'alergia_aas') || sim(ctx, 'tem_alergia_aas'); }
  function juntar(l) { l = l.filter(Boolean); return l.length ? l.join(' ') : null; }
  function semPonto(s) { return String(s || '').replace(/[.\s]+$/, ''); }
  function ponto(s) { return semPonto(s) + '.'; }
  function maiuscula(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : ''; }

  // ---------- leitura da queixa ----------
  function queixa() { return RR.queixas[ID] || {}; }
  function achar(campo, id) {
    var l = queixa()[campo];
    return (Array.isArray(l) ? l : []).filter(function (x) { return x && x.id === id; })[0] || null;
  }
  function aplica(ctx, campo, id) {
    var p = achar(campo, id);
    if (!p) return false;
    try { return typeof p.se !== 'function' || !!p.se(ctx); } catch (e) { return false; }
  }
  function alerta(ctx, id) {
    var f = achar('redflags', id);
    try { return !!(f && f.quando(ctx)); } catch (e) { return false; }
  }
  function alertaEm(ctx, id) { return momentos(ctx).some(function (m) { return alerta(m, id); }); }
  function calcular(nome, ctx) {
    try { return typeof queixa()[nome] === 'function' ? queixa()[nome](ctx) : null; } catch (e) { return null; }
  }
  function temSinal(ctx, id) { return (calcular('sinais', ctx) || []).some(function (s) { return s && s.id === id; }); }
  function passo(hip, id) {
    var c = (queixa().condutas || {})[hip];
    return (c && (c.passos || []).filter(function (x) { return x && x.id === id; })[0]) || null;
  }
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

  function ecgLido(ctx) { return em(op(ctx, 'ecg_resultado'), ['normal', 'isquemia', 'arritmia']); }
  function rxLido(ctx) { return em(op(ctx, 'rx_torax'), ['normal', 'consolidacao', 'congestao', 'derrame', 'pneumotorax']); }
  function gravidade(ctx) {
    var l = momentos(ctx).map(function (m) { return calcular('gravidadeAsma', m); });
    return em('com risco de vida', l) ? 'com risco de vida' : em('grave', l) ? 'grave' : 'leve a moderada';
  }

  // Cockcroft-Gault, só com todos os dados. Sem eles, nada é presumido.
  function clearance(ctx) {
    var i = idade(ctx), p = num(parte(ctx, 'pac').peso), cr = num(parte(ctx, 'lab').creatinina), s = parte(ctx, 'pac').sexo;
    if (i === null || p === null || p <= 0 || cr === null || cr <= 0 || (s !== 'M' && s !== 'F') || gestante(ctx)) return null;
    return Math.round((140 - i) * p / (72 * cr) * (s === 'F' ? 0.85 : 1));
  }

  // ---------- o que ainda falta ----------
  function pendencias(ctx, hip) {
    var l = [];
    if (liberado(ctx, hip, 'ecg') || alerta(ctx, 'rf_ecg')) l.push('ECG de 12 derivações');
    if (ecgLido(ctx) && op(ctx, 'ecg_repetido') !== 'mudou' && op(ctx, 'ecg_repetido') !== 'normal' && aplica(ctx, 'perguntas', 'ecg_repetido')) l.push('ECG repetido');
    if (aplica(ctx, 'perguntas', 'troponina') && !em(op(ctx, 'troponina'), ['negativa', 'positiva'])) {
      l.push(num(parte(ctx, 'lab').troponina) !== null || num(parte(ctx, 'lab').troponina_teste) !== null || parte(ctx, 'lab')['Troponina qualitativa'] ? 'interpretar a troponina já registrada' :
        op(ctx, 'troponina') === 'nao_tenho' ? 'troponina, não disponível nesta unidade' : 'troponina');
    }
    if (alerta(ctx, 'rf_tep_aberto')) l.push('investigação de embolia pulmonar (compressão das veias das pernas, D-dímero ou angiotomografia na referência)');
    if (alerta(ctx, 'rf_chiado_novo')) l.push('avaliação cardíaca, por primeiro chiado depois dos 50 anos');
    if (op(ctx, 'spo2_ar') === 'nao') l.push('SpO2 em ar ambiente');
    return l;
  }

  // ---------- motivos para evitar cada remédio ----------
  function alergia(ctx) { return tem(ctx, 'alergia_conhecida') ? 'Alergia conhecida: conferir a substância antes de marcar.' : ''; }
  function evitaDipirona(ctx) {
    var p = sv(ctx, 'pas');
    return juntar([
      gestante(ctx) ? 'Gestante: a bula contraindica na gravidez.' : '',
      amamenta(ctx) ? 'Amamentando: a bula pede para não amamentar durante o uso e por 48 horas depois.' : '',
      p !== null && p < 100 ? 'Pressão baixa: a dipirona pode baixar mais.' : '',
      tem(ctx, 'asma') || alergiaAas(ctx) ? 'Asma ou alergia a AAS: confirmar que nunca teve reação a analgésico antes de marcar.' : '',
      alergia(ctx)
    ]);
  }
  function evitaCorticoide(ctx) {
    return juntar([
      tem(ctx, 'corticoide_cronico') ? 'Já usa corticoide: somar com a dose que ele toma e definir. Não suspender de repente.' : '',
      gestante(ctx) ? 'Gestante: a crise sem controle também é risco. Confirmar o benefício e marcar.' : '',
      amamenta(ctx) ? 'Amamentando: passa para o leite. Confirmar o benefício e marcar.' : '',
      alergia(ctx)
    ]);
  }
  function textoRim(ctx) {
    var c = clearance(ctx);
    return rim(ctx) || (c !== null && c < 30) ? 'Doença renal: ajustar pelo clearance' + (c !== null ? ' (calculado: ' + c + ' mL/min)' : ', que falta calcular') + '. Esquema de ajuste não confirmado: definir a dose antes de marcar.' : '';
  }
  function evitaAmoxiclav(hip) {
    return function (ctx) {
      var indicado = liberado(ctx, hip, hip === 'pneumonia' ? 'amoxiclav' : 'antibiotico_dpoc');
      return juntar([
        tem(ctx, 'alergia_conhecida') ? 'Alergia conhecida: se for a penicilina ou cefalosporina, não usar.' : '',
        !indicado && hip === 'dpoc_exacerbada' ? 'Sem catarro purulento registrado: antibiótico não indicado pelos dados até aqui.' : '',
        !indicado && hip === 'pneumonia' && !tem(ctx, 'alergia_conhecida') ? 'Tratamento por boca ainda não liberado: ver CRB-65, vitais e saturação.' : '',
        textoRim(ctx),
        gestante(ctx) ? 'Gestante: combinar com a obstetrícia antes.' : ''
      ]);
    };
  }
  function evitaAzitro(ctx) {
    return juntar([
      tem(ctx, 'alergia_conhecida') ? 'Marcar só depois de confirmar que a alergia é a penicilina, e não a macrolídeo.' : 'Usar só um antimicrobiano. Alternativa para quem tem alergia a penicilina.',
      algum(ctx, ['cardiopatia', 'insuf_cardiaca']) || op(ctx, 'ecg_resultado') === 'arritmia' ? 'Doença do coração: medir o QT no ECG antes.' : '',
      tem(ctx, 'anticoagulante') ? 'Anticoagulante: com varfarina, o INR pode subir.' : '',
      gestante(ctx) ? 'Gestante: combinar com a obstetrícia antes.' : ''
    ]);
  }
  function semIndicacaoOsel(ctx, hip) { return liberado(ctx, hip, 'oseltamivir') ? '' : 'Sem indicação pelos dados até aqui: é para síndrome gripal com condição de risco ou sinal de gravidade.'; }

  // ---------- fontes ----------
  var F = {
    dipirona: 'Bula dipirona monoidratada (consulta em 2026): https://www.drogaraia.com.br/bulas/dipirona-monoidratada',
    paracetamol: 'Bula paracetamol 750 mg (consulta em 2026): https://bula.com.br/original/paracetamol-comprimido-750-mg',
    prednisona: 'Bula prednisona profissional, Eurofarma (arquivo de 2016): https://cdn.eurofarma.com.br/wp-content/uploads/2016/09/Bula_Prednisona_Profissional.pdf',
    gina: 'GINA 2025, conforme dispneia.js: https://ginasthma.org/wp-content/uploads/2025/11/GINA-2025-Update-25_11_08-WMS.pdf',
    msf: 'Médicos Sem Fronteiras, crise de asma, 2023: https://medicalguidelines.msf.org/en/viewport/CG/english/asthma-attack-acute-asthma-16689575.html',
    caep: 'CAEP, prescrição padrão para DPOC exacerbada, 2025: https://caep.ca/wp-content/uploads/2025/10/AECOPD-Order-Set-V.10.25.1.pdf',
    sbpt: 'SBPT, pneumonia adquirida na comunidade, 2018: https://pmc.ncbi.nlm.nih.gov/articles/PMC6467584',
    ms: 'Ministério da Saúde, guia de manejo de influenza, 2023: https://goias.gov.br/saude/wp-content/uploads/sites/34/2012/06/guia_tratamento-influenza-2023-d45.pdf',
    antigo: 'Posologia do app antigo, 01-medicamentos.js',
    antigo4: 'Posologia do app antigo, 04-medicamentos-ampliacoes.js. Bula não confirmada'
  };
  function fontes() { return Array.prototype.map.call(arguments, function (k) { return F[k]; }).join(' | '); }

  // ---------- receita ----------
  function dipirona(dias) {
    return {
      id: 'dipirona', nome: 'Dipirona monoidratada', apresentacao: '1 g, comprimido', quantidade: 4 * dias + ' comprimidos',
      posologia: 'Tomar 1 comprimido a cada 6 horas, só se tiver dor ou febre, por até ' + dias + ' dias. Não tomar mais de 4 comprimidos por dia.',
      conferir: true, marcado: true, evitarSe: evitaDipirona,
      atencao: 'Perguntar sobre alergia a dipirona, deficiência de G6PD, porfiria e doença da medula óssea: contraindicam.', fonte: fontes('dipirona', 'antigo')
    };
  }
  function paracetamol(dias) {
    return {
      id: 'paracetamol', nome: 'Paracetamol', apresentacao: '750 mg, comprimido', quantidade: 4 * dias + ' comprimidos',
      posologia: 'Tomar 1 comprimido a cada 6 horas, só se tiver dor ou febre, por até ' + dias + ' dias. Não tomar mais de 4 comprimidos por dia nem junto com outro remédio que tenha paracetamol.',
      conferir: true, marcado: true,
      evitarSe: function (ctx) { return juntar([alergia(ctx), !evitaDipirona(ctx) ? 'A dipirona já está marcada: usar só um dos dois.' : '']); },
      atencao: 'Uso de álcool, doença do fígado ou varfarina: a bula pede avaliação médica.', fonte: fontes('paracetamol', 'antigo')
    };
  }
  function salbutamol(dpoc) {
    return {
      id: 'salbutamol', nome: 'Salbutamol', apresentacao: '100 mcg por jato, spray para inalar pela boca', quantidade: '1 frasco',
      posologia: 'Inalar 2 a 4 jatos com espaçador, um jato de cada vez, a cada 4 a 6 horas, por 24 a 48 horas. Depois disso, usar só se tiver falta de ar ou chiado. Se precisar antes de 4 horas, volte ao pronto atendimento.',
      conferir: true, marcado: true, evitarSe: function (ctx) { return juntar([alergia(ctx)]); },
      nota: dpoc ? 'No DPOC, o número de jatos foi levado da asma: não confirmado na fonte.' : 'Alivia, mas não trata a inflamação. Não deixar sair só com ele.',
      atencao: 'Pode dar tremor e palpitação. Arritmia ou doença coronária: orientar a voltar se o coração disparar. Betabloqueador pode reduzir o efeito.', fonte: fontes('msf', 'antigo')
    };
  }
  function espacador() {
    return {
      id: 'espacador', nome: 'Espaçador para inalador', apresentacao: 'adulto, com bocal', quantidade: '1 unidade',
      posologia: 'Agitar o spray e encaixar no espaçador. Soltar o ar. Apertar 1 jato, puxar o ar devagar pela boca e segurar por cerca de 10 segundos, se conseguir. Repetir para cada jato.',
      conferir: true, marcado: true, nota: 'Desmarcar se já tem em casa. Pedir para repetir a técnica na sua frente.', atencao: 'Tempo de 10 segundos: não confirmado em fonte aberta.', fonte: 'Técnica conforme dispneia.js'
    };
  }
  function prednisona(dpoc) {
    return {
      id: 'prednisona', nome: 'Prednisona', apresentacao: '20 mg, comprimido', quantidade: '10 comprimidos',
      posologia: 'Tomar 2 comprimidos (40 mg) de uma vez, pela manhã, depois do café, até completar 5 dias. Se já tomou a dose de hoje na unidade, comece amanhã e conte hoje como o primeiro dia.',
      conferir: true, marcado: true, evitarSe: evitaCorticoide,
      nota: dpoc ? '' : 'A GINA usa 40 a 50 mg por dia, por 5 a 7 dias.',
      atencao: 'Diabetes: a glicemia sobe, medir em casa. Pressão alta, úlcera ou infecção em atividade: pesar o risco. Varfarina: controlar o INR.', fonte: dpoc ? fontes('caep', 'prednisona', 'antigo') : fontes('gina', 'prednisona', 'antigo')
    };
  }
  var AVISO_CI = 'Dose não confirmada em bula nesta rodada: conferir antes de marcar.';
  function evitaInalatorio(ctx) {
    return juntar([AVISO_CI, gestante(ctx) ? 'Gestante: não deixar a asma sem controle; confirmar a escolha.' : '', amamenta(ctx) ? 'Amamentando: conferir na bula.' : '', alergia(ctx)]);
  }
  function controle() {
    return [
      {
        id: 'budform', nome: 'Budesonida + formoterol', apresentacao: '200 mcg + 6 mcg, cápsula com pó para inalar', quantidade: '60 cápsulas, com inalador',
        posologia: 'Inalar 1 cápsula de 12 em 12 horas, todos os dias, e 1 cápsula a mais se tiver falta de ar. Não passar de 12 inalações por dia. A cápsula vai no inalador: não engolir. Enxaguar a boca depois.',
        conferir: true, marcado: false, evitarSe: evitaInalatorio,
        nota: 'Não confirmado. Primeira escolha da GINA: o mesmo inalador controla e alivia. Escolher só um remédio de controle.',
        atencao: 'Se ele usar este para o alívio, combinar quando o salbutamol ainda entra.', fonte: fontes('gina', 'antigo4')
      },
      {
        id: 'beclometasona', nome: 'Beclometasona', apresentacao: '250 mcg por jato, spray para inalar pela boca', quantidade: '1 frasco',
        posologia: 'Inalar 1 jato com espaçador de 12 em 12 horas, todos os dias, mesmo sem sintomas. Enxaguar a boca depois. Não serve para a hora da crise.',
        conferir: true, marcado: false, evitarSe: evitaInalatorio,
        nota: 'Não confirmado. Alternativa, na falta de budesonida com formoterol. Escolher só um remédio de controle.', fonte: fontes('gina', 'antigo4')
      }
    ];
  }
  function oseltamivir(hip, comRenal) {
    var L = [{
      id: 'oseltamivir', nome: 'Oseltamivir', apresentacao: '75 mg, cápsula', quantidade: '10 cápsulas',
      posologia: 'Tomar 1 cápsula de 12 em 12 horas, por 5 dias. Comece hoje. Tomar com comida diminui o enjoo.',
      conferir: true, marcado: true,
      evitarSe: function (ctx) {
        var c = clearance(ctx), falta = semIndicacaoOsel(ctx, hip);
        if (falta) return falta;
        return juntar([
          tem(ctx, 'dialise') ? 'Diálise: não usar esta dose. Hemodiálise, 30 mg depois de cada sessão, por 5 dias. Diálise peritoneal, 30 mg em dose única, após a troca.' :
            c !== null && c <= 60 ? 'Clearance calculado de ' + c + ' mL/min: não usar esta dose. ' + (c > 30 ? 'Usar 30 mg de 12 em 12 horas.' : c >= 10 ? 'Usar 30 mg uma vez ao dia.' : 'Definir com a referência.') :
              tem(ctx, 'drc') && c === null ? 'Doença renal sem clearance calculado: de 30 a 60 mL/min, 30 mg de 12 em 12 horas; de 10 a 30, 30 mg uma vez ao dia; acima de 60, esta dose.' : '',
          alergia(ctx)
        ]);
      },
      nota: 'Só para quem tem condição de risco ou gravidade. Não espera teste.', atencao: '65 anos ou mais: conferir a creatinina. Com clearance de 60 mL/min ou menos, a dose muda.', fonte: fontes('ms', 'antigo')
    }];
    function renal(id, min, max, tomar, qtd, faixa) {
      return {
        id: id, nome: 'Oseltamivir', apresentacao: '30 mg, cápsula', quantidade: qtd, posologia: tomar, conferir: true, marcado: true,
        evitarSe: function (ctx) {
          var c = clearance(ctx), falta = semIndicacaoOsel(ctx, hip);
          if (falta) return falta;
          if (tem(ctx, 'dialise') || c === null || c > max || c < min) return 'Só para clearance de ' + faixa + ' mL/min, sem diálise.' + (c === null ? ' Falta peso, idade, sexo ou creatinina para calcular.' : '');
          return juntar([alergia(ctx)]);
        },
        nota: 'Dose para doença renal. Substitui a de 75 mg.', fonte: fontes('ms')
      };
    }
    if (comRenal) {
      L.push(renal('oseltamivir_30_12h', 31, 60, 'Tomar 1 cápsula de 12 em 12 horas, por 5 dias. Comece hoje.', '10 cápsulas', '30 a 60'));
      L.push(renal('oseltamivir_30_24h', 10, 30, 'Tomar 1 cápsula uma vez ao dia, por 5 dias. Comece hoje.', '5 cápsulas', '10 a 30'));
    }
    return L;
  }
  function amoxiclav(hip) {
    var pneumonia = hip === 'pneumonia';
    return {
      id: 'amoxiclav', nome: 'Amoxicilina + clavulanato de potássio', apresentacao: '875 mg + 125 mg, comprimido', quantidade: pneumonia ? '15 comprimidos' : '10 comprimidos',
      posologia: 'Tomar 1 comprimido a cada ' + (pneumonia ? 8 : 12) + ' horas, no início da refeição ou com um lanche, por 5 dias. Tome até o fim, mesmo que melhore antes.',
      conferir: true, marcado: true, antimicrobiano: true, vias: 2, evitarSe: evitaAmoxiclav(hip),
      nota: 'Receita em 2 vias, com idade e sexo.',
      atencao: (pneumonia ? 'As fontes divergem: a SBPT usa de 8 em 8 horas; a bula e o app antigo, de 12 em 12. ' : '') + 'Não usar se já teve icterícia com este remédio. Amamentando: conferir na bula.', fonte: fontes(pneumonia ? 'sbpt' : 'caep', 'antigo')
    };
  }
  function azitromicina() {
    return {
      id: 'azitromicina', nome: 'Azitromicina', apresentacao: '500 mg, comprimido', quantidade: '5 comprimidos',
      posologia: 'Tomar 1 comprimido 1 vez ao dia, por 5 dias. Tome até o fim, mesmo que melhore antes.',
      conferir: true, marcado: false, antimicrobiano: true, vias: 2, evitarSe: evitaAzitro,
      nota: 'Alternativa na alergia a penicilina. Receita em 2 vias, com idade e sexo.',
      atencao: 'Perguntar sobre QT longo e remédio que prolonga o QT. Amamentando: conferir na bula.', fonte: fontes('sbpt', 'antigo')
    };
  }
  var receita = {
    crise_asma: [salbutamol(false), espacador(), prednisona(false)].concat(controle(), oseltamivir('crise_asma', false)),
    dpoc_exacerbada: [salbutamol(true), espacador(), prednisona(true), amoxiclav('dpoc_exacerbada'), azitromicina()].concat(oseltamivir('dpoc_exacerbada', false)),
    pneumonia: [amoxiclav('pneumonia'), azitromicina(), dipirona(3), paracetamol(3)].concat(oseltamivir('pneumonia', true)),
    virose_respiratoria: [dipirona(3), paracetamol(3)].concat(oseltamivir('virose_respiratoria', true))
  };
  // Marcado na tela; sem essa lista, vale a marcação de partida
  function naReceita(ctx, hip, id) {
    var x;
    if (Array.isArray(ctx && ctx.receitaMarcada)) return ctx.receitaMarcada.indexOf(id) >= 0;
    x = (receita[hip] || []).filter(function (i) { return i.id === id; })[0];
    return !!x && x.marcado === true && !(x.evitarSe && x.evitarSe(ctx));
  }
  function oselNaReceita(ctx, hip) { return ['oseltamivir', 'oseltamivir_30_12h', 'oseltamivir_30_24h'].some(function (id) { return naReceita(ctx, hip, id); }); }

  // ---------- hipóteses (reserva) e diferenciais ----------
  function h(nome, cid, dd) { return { nome: nome, cid: cid, dd: dd }; }
  var hipoteses = {
    obstrucao_alta: h('Obstrução da via aérea', 'T17.9', 'anafilaxia, epiglotite, crise de asma'),
    pneumotorax: h('Pneumotórax', 'J93.9', 'embolia pulmonar, bolha de enfisema, crise de asma'),
    edema_pulmao: h('Edema agudo de pulmão', 'J81', 'pneumonia, DPOC exacerbada, síndrome coronariana aguda'),
    tep: h('Embolia pulmonar', 'I26.9', 'pneumonia, pneumotórax, síndrome coronariana aguda'),
    sca_equivalente: h('Infarto que se apresenta com falta de ar', 'I21.9', 'embolia pulmonar, insuficiência cardíaca descompensada, dissecção de aorta'),
    arritmia: h('Arritmia', 'I49.9', 'embolia pulmonar, síndrome coronariana aguda, distúrbio do potássio'),
    acidose: h('Acidose', 'E87.2', 'sepse, embolia pulmonar, intoxicação'),
    intoxicacao_co: h('Intoxicação por monóxido de carbono', 'T58', 'queimadura de via aérea, intoxicação por cianeto'),
    ic_descompensada: h('Insuficiência cardíaca descompensada', 'I50.0', 'DPOC exacerbada, pneumonia, doença renal com sobrecarga de volume'),
    pneumonia: h('Pneumonia', 'J18.9', 'embolia com infarto pulmonar, insuficiência cardíaca, tuberculose'),
    dpoc_exacerbada: h('DPOC exacerbada', 'J44.1', 'insuficiência cardíaca, pneumonia, pneumotórax, embolia pulmonar'),
    crise_asma: h('Crise de asma', 'J45.9', 'pneumotórax, corpo estranho, insuficiência cardíaca'),
    derrame_pleural: h('Derrame pleural', 'J90', 'pneumonia, insuficiência cardíaca, neoplasia, tuberculose'),
    anemia: h('Anemia', 'D64.9', 'insuficiência cardíaca, embolia pulmonar'),
    virose_respiratoria: h('Síndrome gripal', 'J11.1', 'covid, pneumonia, crise de asma'),
    ansiedade: h('Crise de ansiedade', 'F41.0', 'embolia pulmonar, arritmia, anemia, acidose'),
    inespecifica: h('Dispneia de baixo risco, sem causa definida', 'R06.0', 'anemia, asma leve, insuficiência cardíaca inicial')
  };
  // Doença que só a referência confirma sai como suspeita
  function ajustar(ctx, hip) {
    var supra = op(ctx, 'ecg_supra');
    switch (hip) {
      case 'obstrucao_alta':
        if (sim(ctx, 'alergia_agora')) return { nome: 'Suspeita de anafilaxia, com comprometimento respiratório', cid: 'T78.2', cidOpcoes: 'T78.2, conferir com o capítulo de reação alérgica' };
        if (sim(ctx, 'engasgo')) return { nome: 'Suspeita de corpo estranho em via aérea', cid: 'T17.9', cidOpcoes: '' };
        return { nome: 'Obstrução da via aérea superior, causa a definir', cid: 'J38.4', cidOpcoes: 'J38.4 (edema de laringe); T17.9 (corpo estranho)' };
      case 'pneumotorax': return alertaEm(ctx, 'rf_hipertensivo') ? { nome: 'Pneumotórax hipertensivo', cid: 'J93.0', cidOpcoes: '' } : { cid: 'J93.9', cidOpcoes: '' };
      case 'tep': return { nome: 'Suspeita de embolia pulmonar' };
      case 'sca_equivalente':
        if (supra === 'sim') return { nome: 'Infarto com supra de ST, com dispneia como apresentação', cid: 'I21.9', cidOpcoes: '' };
        if (op(ctx, 'troponina') === 'positiva' && supra === 'nao') return { nome: 'Provável infarto sem supra de ST, com dispneia como apresentação', cid: 'I21.4', cidOpcoes: 'I21.4, conferir: troponina também sobe na embolia e na doença renal' };
        return { nome: 'Suspeita de síndrome coronariana aguda, com dispneia como apresentação' };
      case 'arritmia': return { nome: 'Arritmia com dispneia, tipo a definir' };
      case 'acidose':
        if (liberado(ctx, hip, 'potassio')) return { nome: 'Suspeita de cetoacidose diabética', cid: 'E11.1', cidOpcoes: 'E11.1 (tipo 2); E10.1 (tipo 1)' };
        return { nome: rim(ctx) ? 'Suspeita de acidose metabólica por doença renal' : 'Suspeita de acidose metabólica, causa a definir', cid: 'E87.2', cidOpcoes: '' };
      case 'intoxicacao_co': return { nome: 'Suspeita de intoxicação por monóxido de carbono' };
      case 'dpoc_exacerbada': return tem(ctx, 'dpoc') ? {} : { nome: 'Suspeita de DPOC exacerbada, sem espirometria prévia registrada' };
      case 'crise_asma': return gravidade(ctx) === 'com risco de vida' ? { nome: 'Crise de asma com risco de vida', cid: 'J46', cidOpcoes: '' } : { nome: 'Crise de asma ' + gravidade(ctx), cid: 'J45.9', cidOpcoes: gravidade(ctx) === 'grave' ? 'J45.9; J46 (estado de mal asmático)' : '' };
      case 'anemia': return num(parte(ctx, 'lab').hemoglobina) === null ? { nome: 'Suspeita de anemia sintomática, sem hemoglobina registrada' } : {};
      case 'virose_respiratoria': return calcular('srag', ctx) || alertaEm(ctx, 'rf_srag') ? { nome: 'Síndrome respiratória aguda grave, provável causa viral' } : { nome: 'Síndrome gripal' };
      case 'inespecifica': return pendencias(ctx, hip).length ? { nome: 'Dispneia a esclarecer, investigação incompleta' } : {};
      default: return {};
    }
  }
  function nomeHip(ctx, hip) {
    var q = achar('hipoteses', hip), n = semPonto(ajustar(ctx, hip).nome || (q && q.nome) || (hipoteses[hip] || {}).nome || '');
    return /^[A-Z]{2}/.test(n) ? n : n.charAt(0).toLowerCase() + n.slice(1);
  }

  // ---------- nomes das perguntas, para "Não informado" ----------
  var frases = {};
  [['fala', 'fala durante a dispneia'], ['estridor', 'estridor'], ['inicio', 'tempo de início'], ['alergia_agora', 'placas ou edema de face'], ['engasgo', 'engasgo'], ['chiado', 'sibilância'], ['resposta_bombinha', 'resposta ao broncodilatador de casa'],
    ['tosse_secrecao', 'tosse'], ['secrecao_purulenta', 'aspecto do escarro'], ['febre', 'febre'], ['contato_gripe', 'contato com pessoa gripada'], ['dor_toracica', 'dor torácica'], ['dor_rasga', 'dor com irradiação para o dorso'],
    ['dor_respirar', 'dor ao respirar'], ['piora_deitado', 'ortopneia'], ['acorda_noite', 'dispneia paroxística noturna'], ['inchaco_pernas', 'edema das pernas'], ['parou_remedio', 'suspensão de remédio de uso contínuo'], ['hemoptise', 'hemoptise'],
    ['sincope', 'síncope'], ['palpitacao', 'palpitações'], ['sangramento', 'sangramento recente'], ['fumaca_gas', 'exposição a fumaça ou gás'], ['gatilho_ansiedade', 'relação com ansiedade'], ['spo2_habitual', 'saturação habitual'],
    ['glasgow_habitual', 'nível de consciência habitual'], ['ecg_resultado', 'resultado do ECG'], ['ecg_supra', 'presença de supra de ST'], ['ecg_repetido', 'ECG repetido'], ['troponina', 'troponina'], ['rx_torax', 'radiografia de tórax'], ['cetona', 'cetona'],
    ['tem_alergia_aas', 'alergia a AAS'], ['operou_recente', 'cirurgia ou trauma em 3 semanas'], ['usou_sildenafila', 'uso de inibidor de PDE5 em 48 horas'], ['estenose_aortica', 'estenose aórtica'], ['vni', 'ventilação não invasiva na unidade'],
    ['melhorou_tratamento', 'resposta ao tratamento'], ['spo2_ar', 'saturação em ar ambiente'], ['tempo_sem', 'tempo desde a última inalação']
  ].forEach(function (x) { frases[x[0]] = { rotulo: x[1] }; });

  // ---------- exame ----------
  function normalBase(id) { return ((RR.documentos.base || {}).exameNormal || {})[id] || ''; }
  // Item da queixa que não se aplica ao caso fica fora do motor: estes ids trazem o normal do sistema, destacado
  var BASICO = { neuro_basico: 'neurologico', cardio_basico: 'ausculta_cardiaca', perfusao_basico: 'perfusao', mmii_basico: 'mmii' };
  // Achado essencial nunca é presumido. O entorno só entra em quadro de casa, sem choque nem rebaixamento.
  function exameTipico(ctx, hip, id, u) {
    var s = u.sinais(ctx), real = BASICO[id];
    if (!emCasa(hip) || u.destino(ctx, hip) === 'transferencia' || s.hipotenso || s.rebaixado || (s.febril && !em(hip, ['virose_respiratoria', 'pneumonia']))) return null;
    if (real) {
      if (!achar('exame', real) || aplica(ctx, 'exame', real) || u.achadoPior(ctx, real)) return null;
      if (real === 'mmii' && (aplica(ctx, 'exame', 'edema_mmii') || u.achadoPior(ctx, 'edema_mmii') || sim(ctx, 'inchaco_pernas'))) return null;
      return normalBase(real) || null;
    }
    if (id === 'mucosas') return hip === 'virose_respiratoria' ? 'Mucosas íntegras, orofaringe sem exsudato' : undefined;
    if (id === 'abdome') return gestante(ctx) || em(hip, ['ic_descompensada']) ? null : undefined;
    return em(id, ['otoscopia', 'cadeias_cervicais', 'pele']) ? undefined : null;
  }

  // ---------- medidas feitas ----------
  function doseDe(t, nome) {
    var m = t.match(new RegExp(nome + ' (\\d[\\d,]*) ?(mg|g)\\b', 'i'));
    return m ? m[1] + ' ' + m[2] : VAZIO;
  }
  function remedio(nome, via) { return function (t) { return nome + ' ' + via + ', dose ' + doseDe(t, nome); }; }
  function fixo(s) { return function () { return s; }; }
  function ceftriaxona(comMacrolideo) {
    return function (t) {
      return /ceftriaxona \d/i.test(t) ? 'ceftriaxona EV, dose ' + doseDe(t, 'ceftriaxona') + (comMacrolideo ? '; macrolídeo associado, nome e dose ' + VAZIO : '') : 'antimicrobiano EV, nome e dose ' + VAZIO;
    };
  }
  // Passos deste capítulo que o motor leria errado ou sem o nome do remédio. "preparar" troca o id por dado_<id>.
  var MEDIDAS = {
    medir_spo2: ['outro', fixo('saturação medida')],
    salbutamol: ['broncodilatador', fixo('salbutamol inalatório, dose e número de aplicações ' + VAZIO)],
    broncodilatador: ['broncodilatador', fixo('salbutamol inalatório, dose e número de aplicações ' + VAZIO)],
    ipratropio: ['broncodilatador', fixo('ipratrópio inalatório, dose e número de aplicações ' + VAZIO)],
    prednisona: ['corticoide', remedio('prednisona', 'VO')],
    magnesio: ['magnesio', remedio('sulfato de magnésio', 'EV')],
    nitrato: ['nitrato', fixo('dinitrato de isossorbida 5 mg sublingual, número de doses ' + VAZIO)],
    nitroglicerina: ['nitrato', fixo('nitroglicerina EV em bomba, vazão ' + VAZIO + ' mL/h')],
    furosemida: ['diuretico', fixo('furosemida EV, dose ' + VAZIO + ' mg')],
    vni: ['vni', fixo('ventilação não invasiva iniciada, pressões ' + VAZIO)],
    enoxaparina: ['heparina', function (t) { var m = t.match(/(\d[\d,]*) mg SC/i); return 'enoxaparina ' + (m ? m[1] + ' mg' : 'dose ' + VAZIO) + ' SC'; }],
    dipirona: ['antitermico', fixo('dipirona, via e dose ' + VAZIO)],
    paracetamol: ['antitermico', remedio('paracetamol', 'VO')],
    oseltamivir: ['antiviral', remedio('oseltamivir', 'VO')],
    monitor: ['acesso', fixo('posição sentada, monitorização e acesso venoso, local e calibre ' + VAZIO)],
    sentar: ['acesso', fixo('posição sentada com pernas pendentes, monitorização e acesso venoso, local e calibre ' + VAZIO)],
    acesso: ['acesso', fixo('dois acessos venosos, local e calibre ' + VAZIO + '; amostra para tipagem ' + VAZIO)],
    desengasgo: ['outro', fixo('manobras de desengasgo')],
    tossir: ['outro', fixo('mantido sentado, com estímulo à tosse')],
    garganta: ['posicao', fixo('mantido sentado, sem manipulação da garganta')],
    via_aerea: ['viaaerea', fixo('material de via aérea avançada preparado')],
    intubar: ['viaaerea', fixo('material de via aérea avançada preparado')],
    imagem: ['outro', fixo('imagem de tórax realizada')],
    gatilho: ['outro', fixo('fator desencadeante pesquisado')],
    pressao_baixa: ['combinado', fixo('trombólise para embolia discutida com a referência')],
    gestante_tep: ['combinado', fixo('obstetrícia avisada')],
    supra: ['combinado', fixo('conduta de reperfusão iniciada pelo capítulo de dor torácica')],
    ecg_seriado: ['ecg', fixo('ECG seriado')],
    ecg_co: ['ecg', fixo('ECG realizado')],
    instavel: ['cardioversao', fixo('cardioversão elétrica sincronizada, energia ' + VAZIO + ' J')],
    lenta: ['outro', fixo('bradicardia conduzida pelo capítulo de hipotensão, medida ' + VAZIO)],
    qrs: ['outro', fixo('QRS avaliado no ECG, largura ' + VAZIO)],
    causa: ['outro', fixo('causa da arritmia pesquisada')],
    hgt: ['glicemia', fixo('glicemia capilar medida')],
    volume_cad: ['volume', function (t, f, ml) { return 'SF 0,9% EV ' + (ml === null || ml === undefined ? VAZIO : ml) + ' mL'; }],
    potassio: ['outro', fixo('potássio avaliado antes da insulina, reposição ' + VAZIO)],
    insulina: ['insulina', fixo('insulina regular EV em bomba, vazão ' + VAZIO + ' U/h')],
    renal: ['combinado', fixo('serviço com diálise contatado')],
    sepse: ['outro', fixo('conduta de sepse iniciada pelo capítulo de hipotensão')],
    o2_100: ['oxigenio', fixo('oxigênio por máscara com reservatório, fluxo ' + VAZIO + ' L/min')],
    incendio: ['viaaerea', fixo('via aérea examinada após exposição a fumaça')],
    outros: ['outro', fixo('outras possíveis vítimas pesquisadas')],
    peso_urina: ['diurese', fixo('controle de peso e diurese, volume ' + VAZIO + ' mL')],
    manter: ['outro', fixo('medicações de uso contínuo revistas')],
    saturacao: ['outro', fixo('saturação medida em ar ambiente, valor ' + VAZIO + '%')],
    amoxiclav: ['antibiotico', fixo('primeira dose de amoxicilina com clavulanato 875/125 mg VO')],
    antibiotico_dpoc: ['antibiotico', function (t) { return /amoxicilina com clavulanato 875/i.test(t) ? 'primeira dose de amoxicilina com clavulanato 875/125 mg VO' : 'antimicrobiano VO, nome e dose ' + VAZIO; }],
    azitromicina: ['antibiotico', remedio('azitromicina', 'VO')],
    internar_atb: ['antibiotico', ceftriaxona(true)],
    febre: ['antibiotico', ceftriaxona(false)],
    casa: ['outro', fixo('técnica do espaçador treinada')],
    controle: ['outro', fixo('corticoide inalatório orientado')],
    sonolencia: ['outro', fixo('oxigênio titulado e suporte ventilatório, tipo ' + VAZIO)],
    reavaliar: ['reavaliacao', fixo('reavaliação respiratória')],
    us: ['outro', fixo('ultrassom do derrame realizado')],
    puncao: ['outro', fixo('toracocentese, lado ' + VAZIO + ', volume retirado ' + VAZIO + ' mL')],
    hemograma: ['exames', fixo('hemograma coletado')],
    fonte: ['outro', fixo('fonte de sangramento pesquisada')],
    covid: ['exames', fixo('teste de covid coletado')],
    orientar: ['outro', fixo('retorno e isolamento orientados')],
    respirar: ['outro', fixo('respiração lenta orientada, em ambiente calmo')],
    repetir: ['outro', fixo('sinais vitais repetidos')],
    explicar: ['outro', fixo('orientações dadas ao paciente')],
    caminhar: ['outro', fixo('teste de caminhada com oxímetro, menor SpO2 ' + VAZIO + '%')],
    consulta: ['outro', fixo('encaminhamento para consulta')]
  };
  // O padrão casa com o começo do id trocado, antes de qualquer padrão do motor
  var feitos = Object.keys(MEDIDAS).map(function (id) { return [MEDIDAS[id][0], new RegExp('^dado ' + id.replace(/_/g, ' ') + '$'), MEDIDAS[id][1]]; });
  function renomear(l) {
    return (Array.isArray(l) ? l : []).map(function (f) {
      var daqui = f && typeof f === 'object' && (!f.queixa || f.queixa === ID) && Object.prototype.hasOwnProperty.call(MEDIDAS, f.id);
      return daqui ? Object.assign({}, f, { id: 'dado_' + f.id }) : f;
    });
  }
  function lidos(ctx, cat) {
    return RR.documentosMotor.lerFeitos(ctx, ID, null, feitos).filter(function (x) { return x.cat === cat; }).map(function (x) { return x.texto; });
  }

  // ---------- dados próprios: respiração e escores ----------
  var TRATA = ['oxigenio', 'o2_100', 'salbutamol', 'broncodilatador', 'ipratropio', 'prednisona', 'hidrocortisona', 'magnesio', 'nitrato', 'nitroglicerina', 'furosemida', 'vni', 'descomprimir', 'dreno'];
  // Valor em ar ambiente: o do campo próprio ou o da medida que o médico confirmou sem oxigênio
  function arAmbiente(ctx) {
    var v = num(parte(ctx, 'lab').spo2_ar_ambiente);
    return v !== null ? v : op(ctx, 'spo2_ar') === 'sim' ? sv(ctx, 'spo2') : null;
  }
  function linhaSpo2(ctx) {
    var l = momentos(ctx).map(function (m) { return sv(m, 'spo2'); }).filter(function (x) { return x !== null; });
    var tratou = algumFeito(ctx, TRATA) || em(op(ctx, 'melhorou_tratamento'), ['sim', 'nao']);
    if (l.length > 1) return 'SpO2 inicial: ' + br(l[0]) + '%; ' + (tratou ? 'após tratamento' : 'última medida') + ': ' + br(l[l.length - 1]) + '%';
    if (!l.length) return 'SpO2 inicial: ' + VAZIO + '%; após tratamento: ' + VAZIO + '%';
    // Com uma medida só, o app não sabe se ela é de antes ou de depois
    return tratou ? 'SpO2 registrada: ' + br(l[0]) + '%; inicial: ' + VAZIO + '%; após tratamento: ' + VAZIO + '%' : 'SpO2 inicial: ' + br(l[0]) + '%';
  }
  // Devolve [frase, motivo da pendência ou null]
  function dados(ctx, hip, destino) {
    var l = [], x, falta, y, grave = destino !== 'alta' && !(em(hip, LEVES) && destino !== 'transferencia'), pulmao = em(hip, ['crise_asma', 'dpoc_exacerbada', 'ic_descompensada', 'pneumonia']);
    function por(t, motivo) { l.push([ponto(t), /___/.test(t) ? motivo || 'Preencher' : null]); }
    if (grave || (pulmao && medidas(ctx).length)) por(linhaSpo2(ctx), 'Preencher a saturação de antes e de depois do tratamento');
    x = arAmbiente(ctx);
    if (x !== null) por('SpO2 em ar ambiente: ' + br(x) + '%');
    else if (pulmao && destino !== 'transferencia') por('SpO2 em ar ambiente: ' + VAZIO + '%', 'Medir sem oxigênio antes da alta');
    if (grave && !(op(ctx, 'spo2_ar') === 'sim' && x !== null && x >= 94) && (x === null || algumFeito(ctx, ['oxigenio', 'o2_100']))) por('Oxigênio em uso: ' + VAZIO + ' L/min, dispositivo ' + VAZIO, 'Preencher; apagar se está sem oxigênio');
    if (fezId(ctx, 'vni')) por('VNI: iniciada nesta unidade; tolerância ' + VAZIO, 'Descrever a tolerância');
    else if (grave && op(ctx, 'vni') === 'nao_tenho') por('VNI: não disponível nesta unidade');
    else if (grave && op(ctx, 'vni') === 'tenho') por('VNI: disponível nesta unidade, sem início registrado');
    if (em(hip, ['crise_asma', 'dpoc_exacerbada']) || algumFeito(ctx, ['salbutamol', 'broncodilatador'])) {
      y = op(ctx, 'melhorou_tratamento');
      if (algumFeito(ctx, ['salbutamol', 'broncodilatador', 'ipratropio'])) por('Resposta ao broncodilatador: ' + (y === 'sim' ? 'com melhora' : y === 'nao' ? 'sem melhora' : VAZIO), 'Reavaliar e descrever');
      else por('Broncodilatador nesta unidade: sem registro no app');
    }
    if (hip === 'crise_asma') por('Gravidade da crise, na pior avaliação: ' + gravidade(ctx));
    if (hip === 'pneumonia') {
      falta = [['idade', idade(ctx)], ['consciência', sv(ctx, 'glasgow') !== null || parte(ctx, 'e').neurologico ? 1 : null], ['FR', sv(ctx, 'fr')], ['PAS', sv(ctx, 'pas')], ['PAD', sv(ctx, 'pad')]].filter(function (z) { return z[1] === null; }).map(function (z) { return z[0]; });
      x = calcular('crb65', ctx);
      if (x !== null) por(falta.length ? 'CRB-65 parcial: ' + x + ', sem ' + falta.join(', ') : 'CRB-65: ' + x);
    }
    if (hip === 'tep' || (em(hip, ['sca_equivalente', 'acidose', 'anemia', 'ansiedade', 'inespecifica']) && temSinal(ctx, 'formal_wells_info'))) {
      x = calcular('wells', ctx);
      if (x) por('Wells para embolia pulmonar: ' + br(x.pontos) + (x.pontos > 4 ? ', embolia provável' : ', embolia pouco provável') + (x.itens && x.itens.length ? ' (' + x.itens.join(', ') + ')' : ''));
      if (hip !== 'tep' && calcular('perc', ctx) === true) por('PERC sem item positivo entre os dados registrados');
    }
    if (hip === 'tep') { x = lidos(ctx, 'heparina'); por('Anticoagulante nesta unidade: ' + (x.length ? x.join('; ') : 'sem registro no app'), 'Conferir dose e hora'); }
    if (em(hip, ['edema_pulmao', 'ic_descompensada']) && fezId(ctx, 'furosemida')) por('Diurese após furosemida: ' + VAZIO + ' mL', 'Medir e preencher');
    if (hip === 'sca_equivalente') por('Início dos sintomas às ' + VAZIO + '; ECG alterado às ' + VAZIO, 'Preencher os horários');
    if (em(hip, ['pneumotorax', 'derrame_pleural'])) por('Lado acometido: ' + VAZIO, 'Escrever o lado');
    if (hip === 'intoxicacao_co') por('Fonte da exposição: ' + VAZIO + '; horário: ' + VAZIO + '; início do oxigênio a 100% às ' + VAZIO, 'Preencher');
    if (hip === 'intoxicacao_co') por('SpO2 sem valor para excluir intoxicação por monóxido de carbono');
    if (hip === 'arritmia') por('Ritmo no ECG: QRS ' + VAZIO + ', intervalo RR ' + VAZIO, 'Descrever o traçado');
    return l;
  }

  // ---------- plano ----------
  // Passo feito vira continuidade; liberado na tela vira conduta; o resto não entra
  function se(ctx, hip, id, indicado, feito) { return fezId(ctx, id) ? feito || '' : liberado(ctx, hip, id) ? indicado : ''; }
  // Lê o passo "_falta" da tela: o que impede e o que falta
  function trava(ctx, hip, id, nome) {
    var t, a, b;
    if (!liberado(ctx, hip, id)) return '';
    t = textoDe(ctx, hip, id, 'dose');
    a = t.match(/NÃO APLICAR: ([^.]+)/); b = t.match(/Falta:? ([^.]+)/);
    if (!a && !b) return t ? nome + ': ' + semPonto(t) : '';
    return nome + ': ' + [a ? 'não aplicar agora (' + a[1] + ')' : '', b ? 'pendente (' + b[1] + ')' : ''].filter(Boolean).join('; ');
  }
  function o2(ctx, hip) {
    var alvo = textoDe(ctx, hip, 'oxigenio', 'doseCurta').replace(/^Oxigênio: /, '');
    if (sv(ctx, 'spo2') === null) return 'Medir a saturação para decidir o oxigênio';
    if (fezId(ctx, 'oxigenio')) return 'Titular o oxigênio em uso' + (alvo ? ': ' + alvo : '');
    return liberado(ctx, hip, 'oxigenio') ? 'Oxigênio' + (alvo ? ': ' + alvo : '') : '';
  }
  function osel(ctx, hip) { return se(ctx, hip, 'oseltamivir', 'Oseltamivir por 5 dias, com dose conforme função renal', 'Oseltamivir já iniciado; completar 5 dias'); }
  function corticoide(ctx, hip) {
    return algumFeito(ctx, ['prednisona', 'hidrocortisona']) ? 'Corticoide já administrado; manter a dose diária' : liberado(ctx, hip, 'prednisona') ? 'Prednisona VO na primeira hora' : liberado(ctx, hip, 'hidrocortisona') ? 'Hidrocortisona EV, por não conseguir usar a via oral' : '';
  }
  function antitermico(ctx, hip) {
    return algumFeito(ctx, ['dipirona', 'paracetamol']) ? 'Antitérmico já administrado; repetir temperatura e frequências' : liberado(ctx, hip, 'dipirona') ? 'Dipirona se febre ou dor' : liberado(ctx, hip, 'paracetamol') ? 'Paracetamol se febre' : '';
  }
  function antitermicoCasa(ctx, hip) {
    return naReceita(ctx, hip, 'dipirona') ? 'Dipirona se febre ou dor, conforme receita' : naReceita(ctx, hip, 'paracetamol') ? 'Paracetamol se febre ou dor, conforme receita' : '';
  }
  function atbCasa(ctx, hip) {
    return naReceita(ctx, hip, 'amoxiclav') ? 'Amoxicilina com clavulanato por 5 dias, conforme receita' : naReceita(ctx, hip, 'azitromicina') ? 'Azitromicina por 5 dias, conforme receita' : 'Antimicrobiano oral a definir antes da saída, conforme alergia e função renal';
  }
  function broncos(ctx, hip) {
    return [se(ctx, hip, 'salbutamol', 'Salbutamol inalatório a cada 20 min na primeira hora', 'Repetir salbutamol conforme a resposta'),
      se(ctx, hip, 'ipratropio', 'Ipratrópio associado na primeira hora')];
  }
  function inalatorio(ctx, hip) {
    return naReceita(ctx, hip, 'budform') ? 'Budesonida com formoterol inalatória, conforme receita' : naReceita(ctx, hip, 'beclometasona') ? 'Beclometasona inalatória diária, conforme receita' : 'Corticoide inalatório de controle, nome e dose ' + VAZIO + ', a definir antes da saída';
  }

  // Melhorou e já satura bem sem oxigênio: o plano é observar, não repetir a primeira hora.
  function melhorou(ctx) { return op(ctx, 'melhorou_tratamento') === 'sim'; }
  function planoMelhora(ctx, hip) {
    return ['Melhora após o tratamento; observar o tempo mínimo após a última inalação', 'Salbutamol só se o chiado voltar', corticoide(ctx, hip), 'Reavaliar fala, FR, FC, ausculta e SpO2 em ar ambiente antes de decidir a alta', inalatorio(ctx, hip)];
  }
  function planoCasa(ctx, hip, u) {
    var alta = u.destino(ctx, hip) === 'alta', transf = u.destino(ctx, hip) === 'transferencia', cuidado = transf ? 'Monitorização e acesso venoso' : '';
    switch (hip) {
      case 'crise_asma':
        if (alta) {
          return [naReceita(ctx, hip, 'prednisona') ? 'Prednisona 40 mg por dia até completar 5 dias, conforme receita' : 'Corticoide oral a definir antes da saída', naReceita(ctx, hip, 'salbutamol') ? 'Salbutamol com espaçador por 24 a 48 h, depois só se necessário' : 'Broncodilatador de alívio a definir antes da saída',
            inalatorio(ctx, hip), oselNaReceita(ctx, hip) ? osel(ctx, hip) || 'Oseltamivir por 5 dias, conforme receita' : '', 'Treinar a técnica do espaçador e entregar plano por escrito', 'Consulta em 2 a 7 dias'];
        }
        if (melhorou(ctx) && !transf) return planoMelhora(ctx, hip);
        return [o2(ctx, hip)].concat(broncos(ctx, hip), [corticoide(ctx, hip), se(ctx, hip, 'magnesio', 'Sulfato de magnésio EV em dose única, com PA vigiada', 'Magnésio já administrado; dose única'), trava(ctx, hip, 'magnesio_falta', 'Magnésio'),
          se(ctx, hip, 'intubar', 'Preparar via aérea avançada', 'Material de via aérea ao lado'), osel(ctx, hip), op(ctx, 'melhorou_tratamento') === 'nao' ? 'Sem melhora: rever pneumotórax, corpo estranho e anafilaxia' : 'Reavaliar fala, FR, FC, SpO2 e ausculta em 1 hora', 'Não sedar', cuidado]);
      case 'dpoc_exacerbada':
        if (alta) {
          return [naReceita(ctx, hip, 'prednisona') ? 'Prednisona 40 mg por dia até completar 5 dias, conforme receita' : 'Corticoide oral a definir antes da saída', naReceita(ctx, hip, 'salbutamol') ? 'Salbutamol com espaçador, conforme receita' : 'Broncodilatador de alívio a definir antes da saída',
            liberado(ctx, hip, 'antibiotico_dpoc') ? atbCasa(ctx, hip) : 'Sem antimicrobiano: não há escarro purulento', oselNaReceita(ctx, hip) ? 'Oseltamivir por 5 dias, conforme receita' : '', 'Retomar a medicação inalatória de manutenção', 'Treinar a técnica do espaçador', tem(ctx, 'tabagismo') ? 'Orientar cessação do tabagismo' : '', tem(ctx, 'dpoc') ? '' : 'Espirometria após a recuperação'];
        }
        if (melhorou(ctx) && !transf) return planoMelhora(ctx, hip).concat(liberado(ctx, hip, 'antibiotico_dpoc') ? ['Antimicrobiano por 5 dias; conferir alergia e função renal'] : []);
        return [o2(ctx, hip)].concat(broncos(ctx, hip), [corticoide(ctx, hip), se(ctx, hip, 'vni', 'Ventilação não invasiva, com reavaliação em 1 hora', 'Manter a ventilação não invasiva e reavaliar em 1 hora'),
          algumFeito(ctx, ['antibiotico_dpoc']) ? 'Antimicrobiano já iniciado; completar 5 dias' : liberado(ctx, hip, 'antibiotico_dpoc') ? 'Antimicrobiano por 5 dias; conferir alergia e função renal' : liberado(ctx, hip, 'sem_antibiotico') ? 'Sem antimicrobiano no momento: não há escarro purulento' : '',
          osel(ctx, hip), op(ctx, 'melhorou_tratamento') === 'nao' ? 'Sem melhora: rever pneumotórax, embolia e insuficiência cardíaca' : 'Reavaliar em 1 hora', 'Sonolência: reduzir o oxigênio para o alvo e ventilar', cuidado]);
      case 'ic_descompensada':
        return [o2(ctx, hip), alta ? '' : se(ctx, hip, 'furosemida', 'Furosemida EV', 'Furosemida já administrada; medir a diurese'), alta ? '' : trava(ctx, hip, 'furosemida_falta', 'Furosemida'), op(ctx, 'parou_remedio') === 'sim' ? 'Retomar a medicação suspensa, se a pressão permitir' : 'Manter a medicação de uso contínuo',
          'Corrigir o fator desencadeante', 'Sem anti-inflamatório', alta ? 'Consulta em poucos dias' : 'Repetir peso, ausculta, FR e SpO2 sem oxigênio', cuidado];
      case 'pneumonia':
        if (alta) return [atbCasa(ctx, hip), oselNaReceita(ctx, hip) ? 'Oseltamivir por 5 dias, conforme receita' : '', antitermicoCasa(ctx, hip), 'Reavaliação em 48 a 72 h; sem melhora, radiografia e pesquisa de derrame pleural'];
        return [o2(ctx, hip), algumFeito(ctx, ['amoxiclav', 'azitromicina', 'internar_atb']) ? 'Antimicrobiano já iniciado; manter os horários' : liberado(ctx, hip, 'internar_atb') ? (tem(ctx, 'alergia_conhecida') ? 'Antimicrobiano EV a combinar com a referência, por alergia conhecida' : 'Ceftriaxona EV associada a macrolídeo, com primeira dose antes da saída') :
          liberado(ctx, hip, 'amoxiclav') || liberado(ctx, hip, 'azitromicina') ? 'Antimicrobiano oral por 5 dias, se a alta for liberada' : transf ? 'Antimicrobiano a definir com a referência, com primeira dose antes da saída' : 'Medir FR, PA e SpO2 para definir a via do antimicrobiano',
          osel(ctx, hip), se(ctx, hip, 'broncodilatador', 'Salbutamol com espaçador, por sibilos associados', 'Repetir salbutamol conforme a resposta'), antitermico(ctx, hip), transf ? '' : 'Decidir a internação hoje pelo CRB-65, pela saturação e pelas comorbidades', cuidado];
      case 'virose_respiratoria':
        if (transf) return [o2(ctx, hip), 'Máscara no paciente e isolamento respiratório', osel(ctx, hip), antitermico(ctx, hip), 'Radiografia de tórax, se não atrasar a saída', 'Notificar síndrome respiratória aguda grave', cuidado];
        return [alta ? (oselNaReceita(ctx, hip) ? 'Oseltamivir por 5 dias, conforme receita' : liberado(ctx, hip, 'oseltamivir') ? 'Oseltamivir indicado: definir dose antes da saída' : '') : osel(ctx, hip), liberado(ctx, hip, 'sem_oseltamivir') ? 'Sem oseltamivir de rotina: nenhuma condição de risco registrada' : '',
          alta ? antitermicoCasa(ctx, hip) : antitermico(ctx, hip), algum(ctx, ['insuf_cardiaca', 'drc', 'dialise']) ? 'Repouso; líquidos na quantidade definida pela doença de base' : 'Hidratação oral e repouso', 'Máscara e ambiente ventilado', 'Sem antimicrobiano'];
      case 'ansiedade':
        return ['Ambiente calmo e respiração lenta', alta ? '' : 'Repetir FC, FR e SpO2 depois de acalmar', 'Perguntar sobre segurança em casa e ideia de se machucar', 'Acompanhamento na UBS', transf ? 'Rever a hipótese: há sinal de alarme que este diagnóstico não explica' : '', cuidado];
      default:
        return [alta ? 'Explicar que a causa ainda não está definida' : 'Rever a hipótese e completar a investigação', alta ? '' : 'Testar SpO2 na caminhada, se estável', 'Consulta em até 1 semana, com cópia dos exames', cuidado];
    }
  }
  function planoGrave(ctx, hip) {
    var monitor = algumFeito(ctx, ['monitor', 'sentar']) ? 'Manter sentado e monitorizado' : 'Manter sentado, com monitor e acesso venoso';
    var ox = o2(ctx, hip), furo = se(ctx, hip, 'furosemida', 'Furosemida EV', 'Furosemida já administrada; medir a diurese'), semFuro = trava(ctx, hip, 'furosemida_falta', 'Furosemida');
    var anticoag = tem(ctx, 'anticoagulante') ? 'Em uso de anticoagulante: informar nome e hora da última dose' : '';
    var aas = se(ctx, hip, 'aas', 'AAS mastigado, dose de ataque', 'AAS já administrado; informar o horário'), semAas = fezId(ctx, 'aas') ? '' : trava(ctx, hip, 'aas_falta', 'AAS');
    switch (hip) {
      case 'obstrucao_alta':
        return [se(ctx, hip, 'adrenalina', 'Adrenalina IM na coxa agora', 'Adrenalina já administrada; repetir em 5 a 15 min se não melhorar'), se(ctx, hip, 'desengasgo', 'Manobras de desengasgo agora'), se(ctx, hip, 'tossir', 'Deixar tossir, sem manobra'),
          'Manter sentado, sem manipular a garganta', ox, 'Material de intubação e cricotireoidostomia ao lado', 'Não sedar'];
      case 'pneumotorax':
        return [se(ctx, hip, 'descomprimir', 'Descompressão com agulha agora, sem esperar radiografia', 'Descompressão realizada; confirmar a resposta'), fezId(ctx, 'dreno') ? 'Manter o selo de água abaixo do tórax, sem pinçar o dreno' : liberado(ctx, hip, 'dreno') ? 'Drenagem de tórax em seguida' : 'Indicação de dreno conforme sintomas, saturação e doença pulmonar',
          se(ctx, hip, 'imagem', 'Confirmar com radiografia ou ultrassom'), ox, 'Sem pressão positiva antes de drenar', monitor];
      case 'edema_pulmao':
        return [fezId(ctx, 'sentar') ? 'Manter sentado com pernas pendentes, monitorizado' : 'Sentado com pernas pendentes, monitor e acesso venoso', ox, se(ctx, hip, 'vni', 'Ventilação não invasiva agora', 'Manter a ventilação não invasiva e reavaliar em 1 hora'),
          algumFeito(ctx, ['nitrato', 'nitroglicerina']) ? 'Nitrato já iniciado; medir a PA antes de cada nova dose' : liberado(ctx, hip, 'nitrato') ? 'Nitrato, com PA vigiada' : '', trava(ctx, hip, 'nitrato_falta', 'Nitrato'), furo, semFuro, aas, semAas,
          ecgLido(ctx) ? 'Pesquisar o fator desencadeante' : 'ECG e pesquisa do fator desencadeante', 'Sem volume e sem morfina de rotina'];
      case 'tep':
        return [ox, se(ctx, hip, 'enoxaparina', 'Enoxaparina SC em dose de tratamento', 'Anticoagulação já iniciada; informar dose e horário'), fezId(ctx, 'enoxaparina') ? '' : trava(ctx, hip, 'enoxaparina_falta', 'Enoxaparina'), 'Angiotomografia de tórax no destino',
          liberado(ctx, hip, 'pressao_baixa') ? 'Hipotensão: embolia de alto risco, discutir trombólise com a referência agora' : 'Se houver hipotensão, discutir trombólise com a referência', se(ctx, hip, 'gestante_tep', 'Avisar a obstetrícia'), 'Evitar volume em excesso', monitor];
      case 'sca_equivalente':
        return [op(ctx, 'ecg_supra') === 'sim' ? 'Reperfusão agora, pelo capítulo de dor torácica' : 'ECG a cada 10 a 20 min; troponina agora e em 3 h, aqui ou na referência', aas, semAas, ox, furo, semFuro, 'Enoxaparina e segundo antiagregante a combinar com a cardiologia', anticoag, 'Sem anti-inflamatório', monitor];
      case 'arritmia':
        return [se(ctx, hip, 'instavel', 'Cardioversão elétrica sincronizada, por instabilidade', 'Repetir o ECG após a cardioversão'), se(ctx, hip, 'lenta', 'Bradicardia: seguir o capítulo de hipotensão e pesquisar potássio alto'), 'Conduta conforme largura e regularidade do QRS', ox, furo, semFuro, 'Pesquisar isquemia, embolia, infecção e distúrbio do potássio', anticoag, monitor];
      case 'acidose':
        return [algumFeito(ctx, ['hgt']) || sv(ctx, 'hgt') !== null ? '' : 'Glicemia capilar agora', se(ctx, hip, 'volume_cad', 'Hidratação com SF 0,9% na primeira hora', 'Manter a hidratação e reexaminar o pulmão'), se(ctx, hip, 'potassio', 'Potássio antes da insulina', 'Repetir o potássio durante o tratamento'),
          se(ctx, hip, 'insulina', 'Insulina regular EV em bomba', 'Insulina em curso; glicemia de hora em hora'), fezId(ctx, 'insulina') ? '' : liberado(ctx, hip, 'insulina_falta') ? 'Insulina ainda não: ' + semPonto(textoDe(ctx, hip, 'insulina_falta', 'dose')) : '',
          se(ctx, hip, 'renal', 'Serviço com diálise', 'Aguardar vaga em serviço com diálise'), se(ctx, hip, 'sepse', 'Tratar como sepse pelo capítulo de hipotensão'), 'Não sedar', monitor];
      case 'intoxicacao_co':
        return [fezId(ctx, 'o2_100') ? 'Manter oxigênio a 100% por máscara com reservatório, sem interromper' : 'Oxigênio a 100% por máscara com reservatório agora', 'Dosar carboxi-hemoglobina e discutir câmara hiperbárica na referência', ecgLido(ctx) ? '' : 'ECG', gestante(ctx) ? 'Avisar a obstetrícia' : '', 'Procurar outras vítimas'];
      case 'derrame_pleural':
        return [ox, se(ctx, hip, 'us', 'Confirmar com ultrassom'), 'Punção guiada a combinar, para definir a causa', fezId(ctx, 'febre') ? 'Antimicrobiano já iniciado; manter os horários' : liberado(ctx, hip, 'febre') ? (tem(ctx, 'alergia_conhecida') ? 'Antimicrobiano EV a combinar com a referência, por alergia conhecida' : 'Ceftriaxona EV antes da saída; cobertura para empiema a combinar') : '', antitermico(ctx, hip), anticoag];
      case 'anemia':
        return [se(ctx, hip, 'acesso', 'Dois acessos venosos calibrosos e tipagem', 'Manter os acessos venosos'), num(parte(ctx, 'lab').hemoglobina) === null ? 'Hemograma hoje' : 'Decidir transfusão pela hemoglobina, pelos sintomas e pelo coração', 'Pesquisar a fonte de sangramento', ox, anticoag];
      default:
        return [hip ? 'Rever a hipótese' : 'Completar as perguntas essenciais e o exame para definir a hipótese', monitor, sv(ctx, 'spo2') === null ? 'Medir a saturação' : ''];
    }
  }
  function plano(ctx, hip, u) {
    var p = pendencias(ctx, hip), l = emCasa(hip) ? planoCasa(ctx, hip, u) : planoGrave(ctx, hip);
    if (p.length) l.unshift((em(p[0], ['ECG de 12 derivações']) ? 'Fazer agora: ' : 'Completar: ') + p.join('; '));
    return l;
  }

  // ---------- encaminhamento e Central ----------
  function d(para, leito, rec) { return { para: para, leito: leito, rec: rec }; }
  var UTI = 'UTI adulto', CLI = 'enfermaria clínica adulto', MON = 'leito monitorizado adulto, avaliar UTI';
  var DESTINO = {
    obstrucao_alta: d('Emergência com via aérea avançada, otorrinolaringologia e broncoscopia', UTI, 'via aérea avançada, broncoscopia e terapia intensiva'),
    pneumotorax: d('Cirurgia torácica ou cirurgia geral de emergência', 'enfermaria cirúrgica adulto', 'imagem de tórax, drenagem torácica e observação'),
    edema_pulmao: d('Cardiologia ou terapia intensiva', MON, 'suporte ventilatório, monitorização e avaliação cardiológica'),
    tep: d('Clínica médica ou terapia intensiva', MON, 'angiotomografia de tórax, anticoagulação e monitorização'),
    sca_equivalente: d('Cardiologia de emergência', 'unidade coronariana ou leito monitorizado adulto', 'cardiologia, troponina seriada e cateterismo'),
    arritmia: d('Cardiologia de emergência', 'leito monitorizado adulto', 'cardiologia, monitorização e investigação da arritmia'),
    acidose: d('Clínica médica ou terapia intensiva', MON, 'laboratório seriado, gasometria e monitorização'),
    intoxicacao_co: d('Emergência de referência, com avaliação toxicológica', MON, 'dosagem de carboxi-hemoglobina, oxigênio a 100% e avaliação para câmara hiperbárica'),
    ic_descompensada: d('Cardiologia ou clínica médica', CLI, 'diurético venoso, laboratório, ecocardiograma e avaliação cardiológica'),
    pneumonia: d('Clínica médica', CLI, 'antimicrobiano venoso, imagem de tórax, laboratório e oxigênio'),
    dpoc_exacerbada: d('Clínica médica ou pneumologia', CLI, 'broncodilatador seriado, oxigênio controlado, gasometria e suporte ventilatório'),
    crise_asma: d('Clínica médica ou pneumologia', CLI, 'broncodilatador seriado, gasometria, monitorização e suporte ventilatório'),
    derrame_pleural: d('Clínica médica ou cirurgia torácica', CLI, 'toracocentese, análise do líquido e imagem de tórax'),
    anemia: d('Clínica médica', CLI, 'hemograma, tipagem, hemocomponente e investigação do sangramento'),
    virose_respiratoria: d('Clínica médica', 'enfermaria clínica adulto, com isolamento respiratório', 'oxigênio, imagem de tórax, laboratório e isolamento respiratório')
  };
  var PADRAO = d('Clínica médica', MON, 'laboratório, imagem de tórax e monitorização');
  function destinoDe(ctx, hip) {
    var x = Object.assign({}, DESTINO[hip] || PADRAO), critico = ['rf_silencioso', 'rf_insuf', 'rf_sepse', 'rf_perfusao', 'rf_hipertensivo'].some(function (id) { return alertaEm(ctx, id); });
    if (critico && x.leito !== UTI) x.leito = hip === 'virose_respiratoria' ? 'UTI adulto, com isolamento respiratório' : hip === 'pneumotorax' || alertaEm(ctx, 'rf_silencioso') ? UTI : MON;
    if (hip === 'acidose' && rim(ctx)) { x.para = 'Nefrologia ou terapia intensiva, em serviço com diálise'; x.rec = 'diálise, laboratório seriado e monitorização'; }
    if (hip === 'sca_equivalente' && op(ctx, 'ecg_supra') === 'sim') x.rec = 'reperfusão coronariana, hemodinâmica e terapia intensiva';
    if (hip === 'edema_pulmao' && gestante(ctx)) x.para += ', com obstetrícia';
    return x;
  }
  function encaminhar(ctx, hip, destino, u) {
    var ubs = 'Unidade Básica de Saúde', x = destinoDe(ctx, hip), hipotensao = u.houveHipotensao(ctx) ? ', com hipotensão registrada' : '', nome = hip ? nomeHip(ctx, hip) : '';
    if (destino === 'a_definir' || (destino === 'observacao' && emCasa(hip))) {
      return { para: '', motivo: 'dispneia' + hipotensao + (nome ? '; hipótese atual: ' + nome : '; causa ainda não definida') + (destino === 'observacao' ? '; em observação nesta unidade' : '; avaliação ainda incompleta') };
    }
    if (destino !== 'alta') {
      return { para: x.para, motivo: (hip && !em(hip, ['ansiedade', 'inespecifica']) ? nome : 'dispneia com sinal de alarme' + (nome ? ', hipótese inicial: ' + nome : '')) + hipotensao + '; necessita de ' + x.rec + (destino === 'transferencia' ? ', não disponível nesta unidade' : '') };
    }
    switch (hip) {
      case 'crise_asma': return { para: ubs + (tem(ctx, 'uti_por_asma') || em(gravidade(ctx), ['grave', 'com risco de vida']) ? ' e pneumologia' : ''), urgencia: 'prioritária, em 2 a 7 dias', motivo: 'crise de asma tratada nesta unidade; reavaliar resposta, técnica inalatória, tratamento de controle e plano de ação' };
      case 'dpoc_exacerbada': return { para: ubs + ' ou pneumologia', urgencia: 'prioritária, em poucos dias', motivo: nome + ', tratada nesta unidade; reavaliar saturação, medicação de manutenção, tabagismo' + (tem(ctx, 'dpoc') ? '' : ' e solicitar espirometria') };
      case 'ic_descompensada': return { para: 'Cardiologia ambulatorial', urgencia: 'prioritária, em poucos dias', motivo: 'insuficiência cardíaca descompensada, com melhora nesta unidade; rever peso, diurético, função renal e fator desencadeante' };
      case 'pneumonia': return { para: ubs, urgencia: 'prioritária, em 48 a 72 h', motivo: 'pneumonia em tratamento por boca; reavaliar a resposta e a saturação' };
      case 'virose_respiratoria': return { para: ubs, urgencia: 'eletiva', motivo: 'síndrome gripal; reavaliar se os sintomas persistirem' };
      case 'ansiedade': return { para: ubs + ', com cuidado em saúde mental', urgencia: 'prioritária', motivo: 'crise de ansiedade com dispneia; acompanhamento e tratamento' };
      default: return { para: ubs, urgencia: 'prioritária, em até 1 semana', motivo: 'dispneia sem causa definida; reavaliar e considerar hemograma, espirometria e ecocardiograma conforme a história' };
    }
  }
  function central(ctx, hip, destino) {
    if (destino === 'alta' || destino === 'a_definir' || (destino === 'observacao' && emCasa(hip))) return {};
    var x = destinoDe(ctx, hip);
    return { vaga: destino === 'transferencia' ? 'emergência' : 'urgência', leito: x.leito, recurso: x.rec, internamento: '' };
  }
  function indicacao(ctx, hip, ids, u) {
    var inicio = { subito: 'de início súbito', horas: 'há horas', dias: 'há dias', semanas: 'há semanas' }[op(ctx, 'inicio')], l = ['dispneia' + (inicio ? ' ' + inicio : '')];
    var ecgs = { isquemia: 'ECG com alteração isquêmica', arritmia: 'ECG com arritmia', normal: 'primeiro ECG sem alterações agudas' }, s = sv(ctx, 'spo2');
    if (s !== null) l.push('SpO2 ' + br(s) + '%');
    if (ecgs[op(ctx, 'ecg_resultado')]) l.push(ecgs[op(ctx, 'ecg_resultado')]);
    if (u.houveHipotensao(ctx)) l.push('hipotensão');
    [['febre', 'febre'], ['tosse_secrecao', 'tosse'], ['dor_toracica', 'dor torácica'], ['dor_respirar', 'dor ao respirar'], ['piora_deitado', 'ortopneia'], ['hemoptise', 'hemoptise'], ['sincope', 'síncope'], ['sangramento', 'sangramento recente'], ['fumaca_gas', 'exposição a fumaça ou gás']]
      .forEach(function (x) { if (sim(ctx, x[0])) l.push(x[1]); });
    [['ausculta_sibilos', 'sibilos'], ['ausculta_crepitacao', 'crepitações'], ['murmurio_unilateral', 'murmúrio abolido em um hemitórax'], ['mmii', 'edema assimétrico de membro inferior'], ['mucosas_palidas', 'mucosas hipocoradas'], ['respiracao_funda', 'hiperpneia']]
      .forEach(function (x) { if (u.achadoPior(ctx, x[0]) === 'alterado') l.push(x[1]); });
    if (hip && hip !== 'inespecifica') l.push('hipótese: ' + nomeHip(ctx, hip));
    return l.join('; ');
  }

  // ---------- orientações ----------
  var ALARME = 'Ligue 192 na hora se não conseguir completar uma frase, se os lábios ficarem roxos, se tiver dor no peito, desmaio, confusão ou muito sono.';
  var AGUA = 'Descanse e beba água ao longo do dia.';
  var TECNICA = 'Espaçador: agite o spray, encaixe, solte o ar, aperte 1 jato, puxe devagar pela boca e segure o ar. Um jato de cada vez.';
  var CIGARRO = 'Não fume e fique longe de fumaça. A unidade de saúde ajuda a parar.';
  var orientacoes = {
    geral: ['Ainda não há receita para casa. Aguarde a reavaliação do médico.', 'Fique sentado e avise a equipe na hora se a falta de ar aumentar.'],
    transferencia: ['Você vai para um hospital com mais recursos. Não há receita para casa.', 'Fique sentado, na posição em que respira melhor, e avise na hora se piorar.', 'Não tire o oxigênio por conta própria.', 'Não coma nem beba até ser avaliado, a não ser que o médico libere.', 'Leve a lista dos remédios que usa, com a dose e o horário da última tomada.'],
    crise_asma: [
      'Na asma, o brônquio aperta e incha. O salbutamol abre por algumas horas; o corticoide trata o inchaço.', TECNICA,
      'Use o remédio de controle todos os dias, mesmo sem sintomas. Só o de alívio não protege de nova crise.', 'Evite fumaça, poeira e o que costuma dar crise.',
      'Marque consulta em 2 a 7 dias.', 'Volte se precisar do salbutamol antes de 4 horas, se ele não aliviar ou se acordar à noite sem ar.', ALARME
    ],
    dpoc_exacerbada: [
      'O pulmão piorou por uma inflamação, quase sempre causada por infecção. O corticoide é por poucos dias: não prolongue sozinho.', TECNICA, 'Volte a usar os remédios inalados de todo dia.', CIGARRO,
      'Se usa oxigênio em casa, não aumente o fluxo por conta própria: em excesso, pode dar sonolência.', 'Marque consulta nos próximos dias.', 'Volte se a falta de ar aumentar, se o catarro ficar mais amarelo ou verde, ou se tiver febre.', ALARME
    ],
    ic_descompensada: [
      'Seu corpo juntou líquido. O remédio ajuda a eliminar pela urina.', 'Tome os remédios de uso contínuo todos os dias. Não pare por conta própria.', 'Diminua o sal e não tome anti-inflamatório.',
      'Pergunte ao médico quanto líquido pode beber por dia.', 'Marque a consulta com o cardiologista nos próximos dias.', 'Volte se inchar mais, urinar pouco, precisar de mais travesseiros para dormir ou acordar sem ar.', ALARME
    ],
    pneumonia: [
      'Tome o antibiótico até o fim, mesmo que melhore antes.', 'Volte para reavaliação em 2 a 3 dias, mesmo se estiver melhor.', AGUA, 'Volte na hora se tiver mais falta de ar, sangue no escarro, se vomitar o remédio ou se a febre não ceder em 3 dias.', ALARME
    ],
    virose_respiratoria: [
      'É uma infecção por vírus. Antibiótico não ajuda.', AGUA, 'Use máscara perto de outras pessoas, lave as mãos e deixe a casa ventilada.', 'Volte ao trabalho só depois de 24 horas sem febre e sem antitérmico.',
      'Volte se tiver falta de ar, febre por mais de 3 dias, febre que volta depois de ter passado, pouca urina ou se não conseguir beber líquido.', ALARME
    ],
    ansiedade: [
      'A falta de ar que você sentiu é real. Na crise, respirar rápido demais causa formigamento, tontura e aperto.', 'Quando começar, sente-se e respire devagar, soltando o ar mais lentamente do que puxa. Não respire em saco.',
      'Marque consulta na unidade de saúde: ansiedade tem tratamento.', 'Se pensar em se machucar, procure atendimento na hora ou ligue 188 (CVV), a qualquer hora.', 'Volte se a falta de ar vier sem nervosismo, no esforço, ou se uma perna inchar.', ALARME
    ],
    inespecifica: [
      'Hoje não encontramos sinal de gravidade, mas a causa da falta de ar ainda não está definida.', 'Marque consulta em até 1 semana e leve os exames de hoje.', 'Evite esforço forte até a consulta.', 'Volte se a falta de ar aumentar, aparecer com menos esforço, ou se uma perna inchar.', ALARME
    ]
  };
  // Feito na unidade: [itens da receita, nome, horas até a próxima dose]
  var PRIMEIRA_DOSE = {
    dipirona: [['dipirona'], 'dipirona', 6], paracetamol: [['paracetamol'], 'paracetamol', 6], amoxiclav: [['amoxiclav'], 'amoxicilina com clavulanato', 8], antibiotico_dpoc: [['amoxiclav'], 'amoxicilina com clavulanato', 12],
    azitromicina: [['azitromicina'], 'azitromicina', 24], oseltamivir: [['oseltamivir', 'oseltamivir_30_12h'], 'oseltamivir', 12], prednisona: [['prednisona'], 'corticoide', 0]
  };
  function ajustarOrientacoes(ctx, hip, u, l) {
    if (hip === 'inespecifica' && (u.destino(ctx, hip) !== 'alta' || pendencias(ctx, hip).length)) l[0] = 'A causa da sua falta de ar ainda não está definida e faltam dados para concluir.';
    if (algum(ctx, ['insuf_cardiaca', 'drc', 'dialise'])) l = l.map(function (t) { return t === AGUA ? 'Descanse. Beba líquidos na quantidade que o médico definir, por causa da sua doença do coração ou dos rins.' : t; });
    if (hip === 'crise_asma' && !naReceita(ctx, hip, 'budform') && !naReceita(ctx, hip, 'beclometasona')) l.unshift('Antes de sair, confirme com o médico qual é o seu remédio inalado de controle, com corticoide.');
    if (tem(ctx, 'diabetes') && naReceita(ctx, hip, 'prednisona')) l.splice(l.length - 1, 0, 'O corticoide aumenta o açúcar no sangue. Meça a glicemia em casa e volte se ficar muito alta.');
    if (tem(ctx, 'tabagismo') && l.indexOf(CIGARRO) < 0) l.splice(l.length - 1, 0, CIGARRO);
    ((ctx && ctx.feitos) || []).forEach(function (f) {
      var x = f && PRIMEIRA_DOSE[String(f.id || '').replace(/^dado_/, '')];
      if (!x || !x[0].some(function (id) { return naReceita(ctx, hip, id); })) return;
      l.unshift('Você recebeu ' + x[1] + ' na unidade às ' + (f.hora || VAZIO) + '. ' + (x[2] ? 'Tome a próxima dose só ' + x[2] + ' horas depois.' : 'Tome a próxima dose só amanhã de manhã.'));
    });
    return l;
  }

  // ---------- exames da conversa ----------
  var RESPONDIDOS = [
    ['ecg_resultado', 'ECG', { normal: 'sem alterações agudas', isquemia: 'com alteração isquêmica', arritmia: 'com arritmia' }],
    ['ecg_repetido', 'ECG repetido', { normal: 'sem mudança em relação ao primeiro', mudou: 'com alteração dinâmica' }],
    ['troponina', 'Troponina', { negativa: 'negativa', positiva: 'positiva' }],
    ['rx_torax', 'Radiografia de tórax', { normal: 'sem alterações', consolidacao: 'com consolidação', congestao: 'com sinais de congestão pulmonar', derrame: 'com derrame pleural', pneumotorax: 'com pneumotórax' }],
    ['cetona', 'Cetona', { positiva: 'positiva', negativa: 'negativa' }]
  ];
  // O nome da tela é explicativo; no texto sai o nome do exame, com a unidade
  var NOME_LAB = {
    rx_indice_cardiotoracico: ['Índice cardiotorácico', '%'], rx_sinais_congestao: ['Sinais radiológicos de congestão', ' de 4'], rx_consolidacao: ['Lobos com consolidação na radiografia', ''], rx_derrame: ['Altura do derrame na radiografia', ' cm'],
    rx_pneumotorax: ['Distância entre pleura e parede na radiografia', ' cm'], us_linhas_b_areas: ['Áreas com linhas B ao ultrassom, no lado menos acometido', ''], ph: ['pH', ''], paco2: ['PaCO2', ' mmHg'], bicarbonato: ['Bicarbonato', ' mEq/L'],
    pao2: ['PaO2 em ar ambiente', ' mmHg'], cetona_sangue: ['Cetona no sangue', ' mmol/L'], bnp: ['BNP', ' pg/mL'], nt_probnp: ['NT-proBNP', ' pg/mL'], d_dimero: ['D-dímero', ' ng/mL FEU']
  };
  function soapDe(id, v) {
    var p = achar('perguntas', id), o;
    if (!p) return '';
    o = p.opcoes ? p.opcoes.filter(function (y) { return y && y.id === v; })[0] : p[v];
    return semPonto(o && o.soap);
  }
  // Resposta que ficou de um traçado já corrigido não entra no texto
  function limparAntigas(r) {
    var x = Object.assign({}, r);
    if (x.ecg_resultado !== 'isquemia' && x.ecg_repetido !== 'mudou') delete x.ecg_supra;
    if (x.dor_toracica !== 'sim') delete x.dor_rasga;
    if (x.tosse_secrecao !== 'sim') delete x.secrecao_purulenta;
    return x;
  }
  function antesDe(t, marca, extra) {
    var i = t.indexOf(marca);
    return i < 0 ? t + extra : t.slice(0, i) + extra + t.slice(i);
  }

  // Sinal de alarme com o achado deste paciente, no lugar do texto genérico da tela
  function achadosDoAlarme(m) {
    var e = parte(m, 'e'), l = [], pas = sv(m, 'pas'), g = sv(m, 'glasgow');
    if (e.torax_silencioso === 'alterado') l.push('tórax silencioso');
    if (e.cianose === 'alterado') l.push('cianose central');
    if (op(m, 'fala') === 'nao_fala') l.push('incapaz de falar');
    if (pas !== null && pas < 90) l.push('PAS ' + br(pas) + ' mmHg');
    if (e.perfusao === 'alterado') l.push('enchimento capilar lento');
    if (op(m, 'glasgow_habitual') !== 'sim' && (e.neurologico === 'alterado' || (g !== null && g < 15))) l.push('alteração da consciência');
    return l.join(', ');
  }
  var ALARMES = { rf_silencioso: 'Crise com risco de vida', rf_perfusao: 'Má perfusão', rf_sepse: 'Suspeita de sepse' };
  var ALARMES_FIXOS = { rf_acidose: 'Suspeita de acidose metabólica', rf_co: 'Exposição a fumaça ou gás em ambiente fechado' };
  function alarme(ctx, x) {
    var id = typeof x === 'string' ? x : x && x.id, y = Object.assign({}, typeof x === 'string' ? { id: x } : x), q = achar('redflags', id), m, a;
    if (id === 'rf_pre_eclampsia') y.texto = 'Pressão arterial elevada ' + (gestante(ctx) ? 'na gestação' : 'no puerpério');
    else if (ALARMES_FIXOS[id]) y.texto = ALARMES_FIXOS[id];
    if (ALARMES[id] && q) {
      m = alerta(ctx, id) ? ctx : momentos(ctx).filter(function (z) { return alerta(z, id); })[0] || ctx;
      a = achadosDoAlarme(m);
      y.texto = ALARMES[id] + (a ? ': ' + a : '');
    }
    return y;
  }
  // Pergunta em aberto não é sinal de alarme: sai na linha do que falta
  var EM_ABERTO = ['rf_ecg', 'rf_sem_tropo', 'rf_tep_aberto', 'rf_chiado_novo'];

  function preparar(f, tipo) {
    return function (ctx, conclusao, opcoes) {
      ctx = ctx || {};
      var c = Object.assign({}, conclusao), hip = c.principal || null, r = limparAntigas(parte(ctx, 'r')), lab = Object.assign({}, parte(ctx, 'lab')), tirar = [], novo, res, meus, falta, alvo, destino = 'a_definir';
      if (tem(ctx, 'alergia_aas')) r.alergia_aas_marcada = 'sim';   // só para a linha de alergias
      RESPONDIDOS.forEach(function (x) {
        var v = r[x[0]];
        if (!x[2][v]) return;
        lab[x[1]] = x[2][v];
        tirar.push(soapDe(x[0], v));
      });
      if (r.ecg_supra) {
        alvo = r.ecg_repetido === 'mudou' ? 'ECG repetido' : 'ECG';
        if (lab[alvo]) { lab[alvo] += r.ecg_supra === 'sim' ? ', com supradesnivelamento de ST' : ', sem supradesnivelamento de ST'; tirar.push(soapDe('ecg_supra', r.ecg_supra)); }
      }
      // Recurso da unidade não é história: a VNI sai nos dados do caso
      if (r.vni) tirar.push(soapDe('vni', r.vni));
      if (num(lab.troponina_teste) !== null) {
        lab['Troponina qualitativa'] = num(lab.troponina_teste) > 0 ? 'positiva' : 'negativa';
        delete lab.troponina_teste;
      }
      Object.keys(NOME_LAB).forEach(function (id) {
        var v = num(lab[id]);
        if (v !== null) lab[NOME_LAB[id][0]] = br(v) + NOME_LAB[id][1];
        delete lab[id];
      });
      delete lab.rx_inspiracao;   // qualidade do filme, não é resultado
      // Os dados próprios usam os valores originais; o texto do motor usa os nomes já trocados
      novo = Object.assign({}, ctx, { r: r, feitos: renomear(ctx.feitos) });
      try { destino = (queixa().destino(novo, hip) || {}).destino || 'a_definir'; } catch (e) { destino = 'a_definir'; }
      meus = dados(novo, hip, destino);
      falta = pendencias(novo, hip);
      falta = falta.length ? 'Investigação em aberto. Falta: ' + falta.join('; ') + '.' : '';
      delete lab.spo2_ar_ambiente;   // já saiu nos dados do caso
      novo.lab = lab;

      // Diferencial precisa caber no caso; "baixo risco" não é diferencial
      c.ranking = (Array.isArray(c.ranking) ? c.ranking : []).filter(function (x) {
        var q = x && achar('hipoteses', x.id);
        if (!q || x.id === 'inespecifica') return false;
        try { return typeof q.cabe !== 'function' || !!q.cabe(novo); } catch (e) { return true; }
      });
      c.redflags = (Array.isArray(c.redflags) ? c.redflags : []).filter(function (x) { return !em(typeof x === 'string' ? x : x && x.id, EM_ABERTO); }).map(function (x) { return alarme(novo, x); });

      function limpo(t) {
        tirar.forEach(function (s) { if (s) t = t.replace(s + '. ', ''); });
        return t;
      }
      res = f(novo, c, opcoes);
      if (typeof res === 'string') {
        meus = meus.map(function (x) { return x[0]; }).concat(falta ? [falta] : []);
        return meus.length ? antesDe(limpo(res), '\n\nExame físico: ', '\n\nDados do caso: ' + meus.join(' ')) : limpo(res);
      }
      res = { texto: limpo(res.texto), pendentes: (res.pendentes || []).map(function (p) { return Object.assign({}, p, { trecho: limpo(p.trecho) }); }) };
      meus.forEach(function (x) {
        res.texto = antesDe(res.texto, tipo === 'clm' ? '\nExames complementares disponíveis: ' : '\n\nA: ', ' ' + x[0]);
        if (x[1]) res.pendentes.push({ trecho: x[0], motivo: x[1] });
      });
      if (falta) {
        res.texto = antesDe(res.texto, tipo === 'clm' ? '\nPlano terapêutico: ' : '\n\nP: ', ' ' + falta);
        res.pendentes.push({ trecho: falta, motivo: 'Completar ou combinar com a referência' });
      }
      return res;
    };
  }

  // Não pede de novo o que já tem resultado, e troca o nome explicativo da tela pelo nome do exame
  var NOME_PEDIDO = {
    us_pulmao: 'Ultrassom de tórax', us_coracao: 'Ultrassom cardíaco à beira do leito', us_veias: 'Ultrassom com compressão das veias dos membros inferiores', cetona: 'Cetona no sangue ou na urina', rx_torax_fora: 'Radiografia de tórax',
    gasometria: 'Gasometria arterial', peptideo_natriuretico: 'BNP ou NT-proBNP', d_dimero_ausente: 'D-dímero', carboxihemoglobina: 'Carboxi-hemoglobina', trm_tb: 'Escarro para tuberculose, teste rápido molecular'
  };
  function pedidoSemRepetir(f) {
    return function (ctx, ids, conclusao) {
      var lab = parte(ctx, 'lab'), e = parte(ctx, 'e');
      function valor(k) { return num(lab[k]) !== null; }
      var feito = {
        // Com o primeiro ECG lido, o pedido só sai se a tela pede o segundo
        ecg: ecgLido(ctx) && !(aplica(ctx, 'perguntas', 'ecg_repetido') && !em(op(ctx, 'ecg_repetido'), ['normal', 'mudou'])),
        troponina: em(op(ctx, 'troponina'), ['negativa', 'positiva']) || valor('troponina') || valor('troponina_teste'), rx_torax: rxLido(ctx), rx_torax_fora: rxLido(ctx), cetona: em(op(ctx, 'cetona'), ['positiva', 'negativa']) || valor('cetona_sangue'),
        glicemia_capilar: sv(ctx, 'hgt') !== null, hemograma: valor('hemoglobina') && valor('leucocitos') && valor('plaquetas'), creatinina: valor('creatinina'), potassio: valor('potassio'), gasometria: valor('ph') && valor('paco2'),
        peptideo_natriuretico: valor('bnp') || valor('nt_probnp'), d_dimero_ausente: valor('d_dimero'), us_pulmao: !!e.us_linhas_b && !!e.us_derrame && !!e.us_deslizamento, us_coracao: !!e.us_coracao, us_veias: !!e.us_vv_mmii
      };
      var l = (Array.isArray(ids) ? ids : []).filter(function (id) { return feito[id] !== true && !/^np_/.test(id); }).map(function (id) { return id === 'ecg' && ecgLido(ctx) ? 'ECG de 12 derivações, repetido' : NOME_PEDIDO[id] || id; });
      return f(ctx, l, conclusao);
    };
  }

  // ---------- típico: só pergunta que não é essencial ----------
  var CALMO = { palpitacao: 'nao' };
  function briga(r, v, e, a, motivo) {
    return { r: [r], e: [e], quando: function (ctx, u) { return u.resposta(ctx, r) === v && u.achado(ctx, e) === a; }, motivo: motivo };
  }

  var doc = RR.documentos[ID] = RR.documentosMotor.criar(ID, {
    hipoteses: hipoteses,
    semHipotese: 'Dispneia a esclarecer',
    consulta: function () { return 'dispneia'; },
    frases: frases,
    sintomas: { chiado: 'sibilância', dor_toracica: 'dor torácica', palpitacao: 'palpitações', estridor: 'estridor', sincope: 'síncope' },
    tipico: { crise_asma: CALMO, dpoc_exacerbada: CALMO, ic_descompensada: CALMO, pneumonia: CALMO, virose_respiratoria: CALMO, inespecifica: CALMO, arritmia: { palpitacao: 'sim' } },
    contradizTipico: function (ctx, hip, id, valor) {
      return id === 'palpitacao' && valor === 'nao' && (op(ctx, 'ecg_resultado') === 'arritmia' || sv(ctx, 'fc') === null || sv(ctx, 'fc') > 100);
    },
    ajustarHipotese: function (ctx, hip) { return ajustar(ctx, hip); },
    alergias: { alergia_aas_marcada: { sim: 'AAS ou anti-inflamatório' } },
    conflitos: [
      { r: ['febre'], quando: function (ctx, u) { return u.resposta(ctx, 'febre') === 'nao' && u.houveFebre(ctx); }, motivo: 'negou febre, mas a temperatura medida está elevada' },
      briga('inchaco_pernas', 'nao', 'edema_mmii', 'alterado', 'negou inchaço nas pernas, mas o exame mostra edema'),
      briga('inchaco_pernas', 'sim', 'edema_mmii', 'normal', 'refere inchaço nas pernas, mas o exame não mostra edema'),
      { r: ['usou_sildenafila'], quando: function (ctx, u) { return u.resposta(ctx, 'usou_sildenafila') === 'nao' && tem(ctx, 'sildenafila'); }, motivo: 'negou remédio para ereção, mas ele está marcado' },
      { r: ['tem_alergia_aas'], quando: function (ctx, u) { return u.resposta(ctx, 'tem_alergia_aas') === 'nao' && tem(ctx, 'alergia_aas'); }, motivo: 'negou alergia a AAS, mas ela está marcada' },
      { e: ['percussao', 'macicez'], quando: function (ctx, u) { return u.achado(ctx, 'percussao') === 'alterado' && u.achado(ctx, 'macicez') === 'alterado'; }, motivo: 'hipertimpanismo e macicez marcados juntos' },
      { e: ['torax_silencioso'], quando: function (ctx, u) { return u.achado(ctx, 'torax_silencioso') === 'normal' && u.achado(ctx, 'murmurio_unilateral') === 'alterado'; }, motivo: 'entrada de ar bilateral com murmúrio abolido de um lado' }
    ],
    sistemas: {
      'Estado geral': ['estado_geral', 'mucosas_palidas'],
      'Neurológico': ['neurologico', 'neuro_basico'],
      ACV: ['ausculta_cardiaca', 'cardio_basico', 'perfusao', 'perfusao_basico', 'jugulares', 'pulsos_pa_bracos'],
      AR: ['musculatura_acessoria', 'cianose', 'respiracao_funda', 'torax_silencioso', 'murmurio_unilateral', 'ausculta_sibilos', 'ausculta_crepitacao', 'crepitacao_bilateral', 'percussao', 'macicez', 'enfisema_subcutaneo'],
      Abdome: ['abdome'],
      Oroscopia: ['via_aerea', 'mucosas'],
      Pele: ['pele'],
      MMII: ['edema_mmii', 'mmii', 'mmii_basico']
    },
    exameExtra: ['mucosas', 'abdome', 'pele', 'neuro_basico', 'cardio_basico', 'perfusao_basico', 'mmii_basico'],
    exameIndependente: true,
    exameTipico: exameTipico,
    exameGravidade: ['estado_geral', 'musculatura_acessoria', 'perfusao', 'neurologico', 'ausculta_sibilos', 'ausculta_crepitacao', 'murmurio_unilateral'],
    rotulos: {
      estado_geral: 'estado geral', musculatura_acessoria: 'uso de musculatura acessória', cianose: 'cianose', via_aerea: 'via aérea superior', ausculta_sibilos: 'pesquisa de sibilos', torax_silencioso: 'entrada de ar', ausculta_crepitacao: 'pesquisa de crepitações',
      crepitacao_bilateral: 'distribuição das crepitações', murmurio_unilateral: 'comparação do murmúrio entre os lados', percussao: 'hipertimpanismo à percussão', macicez: 'macicez nas bases', perfusao: 'enchimento capilar', jugulares: 'jugulares', ausculta_cardiaca: 'ausculta cardíaca',
      edema_mmii: 'edema bilateral das pernas', mmii: 'panturrilhas', mucosas_palidas: 'coloração das mucosas', respiracao_funda: 'padrão respiratório', neurologico: 'estado de alerta', enfisema_subcutaneo: 'pesquisa de enfisema subcutâneo', pulsos_pa_bracos: 'pulso e pressão nos dois braços',
      abdome: 'abdome', mucosas: 'oroscopia', otoscopia: 'otoscopia', cadeias_cervicais: 'cadeias cervicais', pele: 'pele', us_linhas_b: 'linhas B ao ultrassom', us_derrame: 'derrame pleural ao ultrassom', us_deslizamento: 'deslizamento pleural ao ultrassom',
      us_vv_mmii: 'ultrassom das veias das pernas', us_coracao: 'ultrassom do coração', Idade: 'idade', Sexo: 'sexo'
    },
    plano: plano,
    vigiar: 'fala, FR, SpO2, FC, PA e consciência',
    retorno: function (ctx, hip) {
      var comum = 'piora da dispneia, dor torácica, síncope, cianose ou confusão';
      switch (hip) {
        case 'crise_asma': return 'Retorno imediato se precisar de salbutamol antes de 4 h, se não houver alívio ou se houver ' + comum;
        case 'dpoc_exacerbada': return 'Consulta em poucos dias; retorno imediato se houver sonolência, febre, ' + comum;
        case 'ic_descompensada': return 'Retorno imediato se houver aumento do edema, pouca urina, ortopneia, ' + comum;
        case 'pneumonia': return 'Retorno em 48 a 72 h, ou imediato se houver hemoptise, vômitos, febre persistente, ' + comum;
        case 'virose_respiratoria': return 'Retorno se houver febre por mais de 3 dias, febre que volta após 48 h sem ela ou pouca urina; imediato se houver ' + comum;
        case 'inespecifica': return 'Consulta em até 1 semana; retorno imediato se houver dispneia aos menores esforços, edema em uma perna, ' + comum;
        default: return 'Retorno imediato se houver ' + comum;
      }
    },
    feitos: feitos,
    episodio: { vacina_gripe: 'Vacinação contra influenza neste ano referida' },
    // O resumo de choque só entra se houve hipotensão, volume ou vasopressor
    resumo: function () { return false; },
    receita: receita,
    semReceita: function (ctx, hip, u) {
      var destino;
      if (!hip) return 'Sem receita para casa: a hipótese ainda não foi definida.';
      destino = u.destino(ctx, hip);
      if (destino === 'transferencia') return 'Sem receita para casa: o destino é transferência.';
      if (hip === 'ansiedade') return 'Sem remédio para casa: o cuidado é orientação e acompanhamento na UBS.';
      if (hip === 'ic_descompensada') return 'Sem receita pronta: manter e retomar os remédios que ele já usa, nas doses dele. Remédio novo, com a cardiologia.';
      if (em(hip, COM_RECEITA)) return destino === 'alta' ? '' : 'Sem receita para casa por enquanto: só se a alta for liberada.';
      return emCasa(hip) ? '' : 'Sem receita para casa: esta hipótese precisa de avaliação no hospital.';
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
