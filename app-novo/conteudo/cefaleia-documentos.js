window.RR = window.RR || {}; RR.queixas = RR.queixas || {}; RR.exames = RR.exames || {}; RR.documentos = RR.documentos || {};

/*
  Documentos da queixa "cefaleia" (adulto). Só a config; o texto é montado por documentos-motor.js.

  - Nome, CID, frases, destino e dias de atestado vêm de cefaleia.js. O plano usa a trava do passo da tela: liberado(ctx, hip, id).
  - Exame neurológico nunca é presumido. O resto do corpo entra como típico, destacado, só em quadro de casa.
  - Horário, lado e olho que a tela não registra saem em branco (___).
  - Receita "a conferir", sem opioide, com doses de cefaleia.js, dos outros capítulos ou do app antigo. Antibiótico da sinusite: só do
    app antigo, desmarcado e "não confirmado". evitarSe devolve texto quando o item não deve sair marcado.
  - Antimicrobiano em 2 vias: RDC Anvisa 471/2021, arts. 6º e 7º, conforme dor-toracica-documentos.js.
    https://www.normasbrasil.com.br/norma/resolucao-471-2021_409766.html
*/
(function () {
  'use strict';

  if (!RR.documentosMotor) return;

  var ID = 'cefaleia', VAZIO = '___';
  var CASA = ['trauma_craniano', 'enxaqueca', 'salvas', 'virose_dengue', 'tensional', 'sinusite', 'abuso_analgesico', 'neuralgia', 'inespecifica'];
  var COM_RECEITA = ['trauma_craniano', 'enxaqueca', 'virose_dengue', 'tensional', 'sinusite', 'abuso_analgesico', 'inespecifica'];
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
  function tem(ctx, id) { return parte(ctx, 'c')[id] === true; }
  function algum(ctx, ids) { return ids.some(function (id) { return tem(ctx, id); }); }
  function op(ctx, id) { return parte(ctx, 'r')[id] || ''; }
  function ex(ctx, id) { return parte(ctx, 'e')[id] || ''; }
  function medidas(ctx) { return ((ctx && ctx.medidas) || []).filter(Boolean); }
  // Avaliações em ordem: as anteriores e, por último, a atual
  function momentos(ctx) {
    var fixas = {};
    // Igual ao conteúdo: confusão antiga, esclarecida agora, vale também para a medida anterior
    if (op(ctx, 'glasgow_habitual')) fixas.glasgow_habitual = op(ctx, 'glasgow_habitual');
    return medidas(ctx).map(function (m) {
      return Object.assign({}, ctx, { sv: m.sv || {}, e: m.e || {}, r: Object.assign({}, m.r || parte(ctx, 'r'), fixas), c: m.c || parte(ctx, 'c'), hora: m.hora });
    }).concat([ctx || {}]);
  }
  // Resposta "sim" agora ou em avaliação anterior
  function sim(ctx, id) { return momentos(ctx).some(function (m) { return op(m, id) === 'sim'; }); }
  function pior(ctx, id) { return momentos(ctx).some(function (m) { return ex(m, id) === 'alterado'; }); }
  function sv(ctx, k) { return num(parte(ctx, 'sv')[k]); }
  function lab(ctx, k) { return num(parte(ctx, 'lab')[k]); }
  function idade(ctx) { return num(parte(ctx, 'pac').idade); }
  function idoso(ctx) { var i = idade(ctx); return i !== null && i >= 65; }
  function homem(ctx) { return parte(ctx, 'pac').sexo === 'M'; }
  function gestante(ctx) { return parte(ctx, 'pac').gestante === true && !homem(ctx); }
  function amamenta(ctx) { return parte(ctx, 'pac').amamentando === true && !homem(ctx); }
  function puerpera(ctx) { return (tem(ctx, 'puerperio') || op(ctx, 'parto_6sem') === 'sim') && !homem(ctx); }
  function habitual(ctx) { return op(ctx, 'episodio_previo') === 'sim' && op(ctx, 'padrao_mudou') === 'nao' && op(ctx, 'inicio') !== 'trovoada'; }
  function juntar(l) { l = l.filter(Boolean); return l.length ? l.join(' ') : null; }
  function semPonto(s) { return String(s || '').replace(/[.\s]+$/, ''); }
  function ponto(s) { return semPonto(s) + '.'; }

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

  // Item da tela é explicativo; no documento sai o termo médico
  var TERMO = {
    'dor em trovoada': 'início em trovoada', 'dor no pescoço': 'cervicalgia', 'desmaio no início': 'síncope no início', 'começou no esforço': 'início durante esforço', 'pescoço que não dobra': 'limitação da flexão do pescoço',
    'usa anticoagulante': 'uso de anticoagulante', 'usa antiagregante': 'uso de antiagregante', 'pupila alterada': 'alteração pupilar', 'dor que segue semanas depois da batida': 'cefaleia persistente semanas após o trauma',
    'Glasgow abaixo de 15 ou confusão': 'alteração da consciência', 'dois vômitos ou mais': 'dois ou mais vômitos', 'esqueceu 30 minutos ou mais antes da batida': 'amnésia anterior ao trauma, de 30 minutos ou mais',
    'vômito que não para': 'vômitos persistentes', 'dor forte na barriga': 'dor abdominal intensa', 'pressão baixa ou perfusão lenta': 'má perfusão', 'desmaio': 'síncope'
  };
  // Itens da regra em qualquer avaliação, sem repetir
  function itensDe(nome, ctx) {
    var l = [];
    momentos(ctx).forEach(function (m) {
      (calcular(nome, m) || []).forEach(function (t) { t = TERMO[t] || t; if (l.indexOf(t) < 0) l.push(t); });
    });
    return l;
  }
  function dengue(ctx) { return momentos(ctx).some(function (m) { return !!calcular('dengue', m); }); }
  function precisaTc(ctx) { return itensDe('tcItens', ctx).length > 0; }

  // ---------- achados deste paciente, em um momento ----------
  function noRelato(id, t) { return function (m) { return op(m, id) === 'sim' ? t : ''; }; }
  // O exame vale mais que o relato, que é o segundo par
  function noExame(id, t, r, tr) { return function (m) { return ex(m, id) === 'alterado' ? t : r && op(m, r) === 'sim' ? tr : ''; }; }
  var ACHADOS = {
    trovoada: function (m) { return op(m, 'inicio') === 'trovoada' ? 'pico da dor em menos de 1 minuto' : ''; },
    febre: function (m) { var t = sv(m, 'tax'); return t !== null && t >= 37.8 ? 'temperatura ' + br(t) + ' °C' : op(m, 'febre') === 'sim' ? 'febre referida' : ''; },
    nuca: noExame('rigidez_nuca', 'rigidez de nuca'),
    consciencia: function (m) {
      var g = sv(m, 'glasgow');
      if (op(m, 'glasgow_habitual') === 'sim' && ex(m, 'consciencia') !== 'alterado') return '';
      return g !== null && g < 15 ? 'Glasgow ' + g : ex(m, 'consciencia') === 'alterado' || op(m, 'confusao') === 'sim' ? 'alteração da consciência' : '';
    },
    convulsao: noRelato('convulsao', 'convulsão'),
    forca: noExame('forca_face_fala', 'déficit motor, facial ou de fala ao exame', 'fraqueza_fala', 'déficit motor ou de fala referido'),
    campo: noExame('campo_visual', 'defeito de campo visual'),
    marcha: noExame('marcha_equilibrio', 'ataxia'),
    pupila: noExame('pupilas', 'alteração pupilar ou ptose'),
    olhos: noExame('movimento_olhos', 'limitação da motilidade ocular', 'visao_dupla', 'diplopia'),
    visao: noRelato('visao_perda', 'perda visual'),
    purpura: noExame('petequias', 'lesões purpúricas'),
    sincope: noRelato('sincope', 'síncope'),
    perfusao: noExame('perfusao', 'enchimento capilar lento'),
    pas: function (m) { var p = sv(m, 'pas'); return p !== null && p < 90 ? 'PAS ' + br(p) + ' mmHg' : ''; },
    pa: function (m) { return sv(m, 'pas') !== null || sv(m, 'pad') !== null ? 'PA ' + v0(sv(m, 'pas')) + ' x ' + v0(sv(m, 'pad')) + ' mmHg' : ''; },
    abdome: noRelato('dor_abdominal', 'dor abdominal intensa'),
    deitado: noRelato('piora_deitado', 'piora em decúbito'),
    mandibula: noRelato('mandibula_couro', 'claudicação de mandíbula ou dor em couro cabeludo'),
    temporal: noExame('arteria_temporal', 'artéria temporal alterada'),
    olhoVermelho: noExame('olho_exame', 'olho com hiperemia e tensão aumentada', 'olho_vermelho', 'olho vermelho')
  };
  function achados(m, ids) { return ids.map(function (id) { return ACHADOS[id](m); }).filter(Boolean).join(', '); }
  // Um achado por item, da pior avaliação em que ele existiu
  function achadosEm(ctx, ids) {
    return ids.map(function (id) { return momentos(ctx).map(function (m) { return ACHADOS[id](m); }).filter(Boolean)[0] || ''; }).filter(Boolean).join(', ');
  }
  var DEFICIT = ['forca', 'campo', 'marcha'];

  // ---------- o que ainda falta ----------
  function hemogramaVisto(ctx) { return lab(ctx, 'plaquetas') !== null && lab(ctx, 'hematocrito') !== null; }
  function paAlta(ctx) { return sv(ctx, 'pas') >= 180 || sv(ctx, 'pad') >= 120; }
  function pendencias(ctx, hip) {
    var l = [];
    function por(cond, t) { if (cond && l.indexOf(t) < 0) l.push(t); }
    por(alerta(ctx, 'rf_hipoglicemia'), 'correção da glicemia e novo exame neurológico');
    por(alerta(ctx, 'rf_imagem') || alerta(ctx, 'rf_salvas_nova'), 'imagem de crânio a combinar com a referência');
    por(alerta(ctx, 'rf_tvc_aberta'), 'imagem das veias cerebrais a discutir com a referência');
    por(alerta(ctx, 'rf_disseccao_aberta'), 'angiotomografia de crânio e pescoço a discutir com a referência');
    por(alerta(ctx, 'rf_meningite_aberta'), 'novo exame de nuca, pele e consciência após observação, com punção lombar na referência se a dúvida continuar');
    por(!hemogramaVisto(ctx) && (alerta(ctx, 'rf_petequias') || (hip === 'virose_dengue' && !!calcular('dengueB', ctx))), 'hemograma com hematócrito e plaquetas');
    por(alerta(ctx, 'rf_gestante'), 'segunda medida da pressão em 15 minutos e contato com a obstetrícia');
    por(alerta(ctx, 'rf_gest_trauma'), 'avaliação da obstetrícia');
    por(emCasa(hip) && paAlta(ctx) && !medidas(ctx).length, 'nova medida da pressão após controle da dor');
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
      tem(ctx, 'alergia_aas') ? 'Alergia a AAS, dipirona ou anti-inflamatório: usar paracetamol.' : '',
      tem(ctx, 'asma') ? 'Asma: confirmar que nunca teve reação a analgésico antes de marcar.' : '',
      alergia(ctx)
    ]);
  }
  // Mesma lista da tela (semAine), que já inclui rim, úlcera, asma, anticoagulante, gestação, idade e febre
  function evitaAine(ctx) {
    var l = calcular('semAine', ctx);
    if (!Array.isArray(l)) return 'Não foi possível checar as contraindicações: conferir antes de marcar.';
    return juntar([l.length ? 'Evitar anti-inflamatório: ' + l.join(', ') + '.' : '', alergia(ctx)]);
  }
  function evitaMeto(ctx) {
    return juntar([
      tem(ctx, 'epilepsia') || sim(ctx, 'convulsao') ? 'Epilepsia ou convulsão: pode facilitar nova crise.' : '',
      idoso(ctx) ? '65 anos ou mais: mais risco de sonolência e tremor.' : '',
      tem(ctx, 'drc') ? 'Doença renal: ajuste de dose não confirmado.' : '',
      gestante(ctx) ? 'Gestante: confirmar com a obstetrícia antes.' : '',
      amamenta(ctx) ? 'Amamentando: conferir na bula antes.' : '',
      alergia(ctx)
    ]);
  }
  function evitaTriptano(ctx) {
    var pas = sv(ctx, 'pas'), pad = sv(ctx, 'pad'), veta = calcular('impedeTriptano', ctx);
    return juntar([
      Array.isArray(veta) && veta.length ? 'Não usar: ' + veta.join('; ') + '.' : '',
      tem(ctx, 'cardiopatia') ? 'Doença do coração: não usar.' : '',
      tem(ctx, 'avc_previo') ? 'AVC prévio: não usar.' : '',
      op(ctx, 'fraqueza_fala') === 'sim' ? 'Fraqueza ou fala alterada: não usar.' : '',
      pas === null || pad === null ? 'Falta medir a pressão.' : pas >= 140 || pad >= 90 ? 'Pressão alta agora: não usar sem controle.' : '',
      op(ctx, 'ergot_triptano_24h') === 'sim' ? 'Usou triptano ou ergotamina em 24 horas: não repetir hoje.' : op(ctx, 'ergot_triptano_24h') === 'nao' ? '' : 'Falta perguntar de triptano ou ergotamina em 24 horas.',
      gestante(ctx) ? 'Gestante: decidir com a obstetrícia.' : '',
      amamenta(ctx) ? 'Amamentando: conferir na bula antes.' : '',
      idoso(ctx) ? '65 anos ou mais: não usar (regra do app).' : '',
      algum(ctx, ['has', 'tabagismo', 'diabetes']) ? 'Tem risco de doença coronária: perguntar de dor no peito ao esforço antes.' : '',
      alergia(ctx)
    ]);
  }
  function evitaAmoxiclav(ctx) {
    return juntar([
      'Só se usou antibiótico há menos de 30 dias ou se a amoxicilina falhou.',
      liberado(ctx, 'sinusite', 'antibiotico_sinusite') ? '' : 'Sem critério de sinusite bacteriana pelos dados até aqui.',
      tem(ctx, 'alergia_conhecida') ? 'Alergia conhecida: se for a penicilina ou cefalosporina, não usar.' : '',
      tem(ctx, 'drc') ? 'Doença renal: calcular o clearance e definir a dose antes.' : '',
      gestante(ctx) ? 'Gestante: combinar com a obstetrícia antes.' : ''
    ]);
  }

  // ---------- fontes ----------
  var F = {
    dipirona: 'Bula dipirona monoidratada (consulta em 2026): https://www.drogaraia.com.br/bulas/dipirona-monoidratada',
    paracetamol: 'Bula paracetamol 750 mg (consulta em 2026): https://bula.com.br/original/paracetamol-comprimido-750-mg',
    ibuprofeno: 'Bula ibuprofeno 600 mg (consulta em 2026): https://bula.com.br/original/ibuprofeno-comprimido-600-mg',
    consenso: 'Consenso brasileiro de tratamento das crises de enxaqueca, 2016, conforme cefaleia.js: https://www.e-lactancia.org/media/papers/CefaleaBF-ArqNeurops2016.pdf',
    antigo: 'Posologia do app antigo, 01-medicamentos.js',
    antigoNc: 'Posologia do app antigo, 01-medicamentos.js. Bula não confirmada',
    antigo4: 'Posologia do app antigo, 04-medicamentos-ampliacoes.js. Bula não confirmada'
  };
  function fontes() { return Array.prototype.map.call(arguments, function (k) { return F[k]; }).join(' | '); }

  // ---------- receita ----------
  var MENOS10 = ' Somando todos os remédios para dor, use em menos de 10 dias por mês.';
  function dipirona(quando, dias) {
    return {
      id: 'dipirona', nome: 'Dipirona monoidratada', apresentacao: '1 g, comprimido', quantidade: 4 * dias + ' comprimidos',
      posologia: 'Tomar 1 comprimido ' + quando + '. Se precisar, repetir a cada 6 horas, por até ' + dias + ' dias. Não tomar mais de 4 comprimidos por dia.' + (dias > 2 ? MENOS10 : ''),
      conferir: true, marcado: true, evitarSe: evitaDipirona,
      atencao: 'Perguntar sobre alergia a dipirona, deficiência de G6PD, porfiria e doença da medula óssea: contraindicam.', fonte: fontes('dipirona', 'antigo')
    };
  }
  function paracetamol(quando, dias) {
    return {
      id: 'paracetamol', nome: 'Paracetamol', apresentacao: '750 mg, comprimido', quantidade: 4 * dias + ' comprimidos',
      posologia: 'Tomar 1 comprimido ' + quando + '. Se precisar, repetir a cada 6 horas, por até ' + dias + ' dias. Não tomar mais de 4 comprimidos por dia nem junto com outro remédio que tenha paracetamol.' + (dias > 2 ? MENOS10 : ''),
      conferir: true, marcado: true,
      evitarSe: function (ctx) { return juntar([alergia(ctx), !evitaDipirona(ctx) ? 'A dipirona já está marcada: usar só um dos dois.' : '']); },
      atencao: 'Uso de álcool, doença do fígado ou varfarina: a bula pede avaliação médica.', fonte: fontes('paracetamol', 'antigo')
    };
  }
  function ibuprofeno(marcado) {
    return {
      id: 'ibuprofeno', nome: 'Ibuprofeno', apresentacao: '600 mg, comprimido', quantidade: '9 comprimidos',
      posologia: 'Tomar 1 comprimido a cada 8 horas, depois de comer, só enquanto tiver dor, por até 3 dias. Não tomar junto com outro anti-inflamatório.' + MENOS10,
      conferir: true, marcado: marcado, evitarSe: evitaAine,
      nota: marcado ? 'Soma com o analgésico: um corta a dor, o outro a inflamação.' : 'Opcional, se o analgésico sozinho não bastar.',
      atencao: 'Perguntar sobre gravidez, asma ou alergia com AAS, IECA, BRA, diurético, lítio, metotrexato e antidepressivo (ISRS). Não usar com desidratação ou suspeita de dengue.',
      fonte: fontes('ibuprofeno', 'antigo')
    };
  }
  function metoclopramida(soSeVomitou, nota) {
    return {
      id: 'metoclopramida', nome: 'Metoclopramida', apresentacao: '10 mg, comprimido', quantidade: '9 comprimidos',
      posologia: 'Tomar 1 comprimido a cada 8 horas, só se tiver náusea ou vômito, por até 3 dias. Pode dar sono: não dirija depois de tomar.',
      conferir: true, marcado: soSeVomitou,
      evitarSe: function (ctx) { return juntar([evitaMeto(ctx), soSeVomitou && !sim(ctx, 'vomito') ? 'Sem vômito registrado: marcar se ele tem náusea na crise.' : '']); },
      nota: nota, atencao: 'Parkinson: não usar. Inquietação ou movimento estranho do rosto e do pescoço: parar e voltar. Limite de 3 dias: regra do app.', fonte: fontes('antigoNc', 'consenso')
    };
  }
  var NA_CRISE = 'no começo da dor', SE_DOR = 'se tiver dor', SE_FEBRE = 'se tiver dor ou febre';
  var receita = {
    enxaqueca: [
      dipirona(NA_CRISE, 3), paracetamol(NA_CRISE, 3), ibuprofeno(true),
      metoclopramida(true, 'Tira a náusea e ajuda o estômago a absorver o comprimido.'),
      {
        id: 'sumatriptana', nome: 'Sumatriptana', apresentacao: '50 mg, comprimido', quantidade: '6 comprimidos',
        posologia: 'Tomar 1 comprimido no começo da crise, se o analgésico não resolver. Se a dor voltar, pode repetir depois de 2 horas. Não passar de 4 comprimidos em 24 horas. Não tomar no mesmo dia que remédio com ergotamina.',
        conferir: true, marcado: false, evitarSe: evitaTriptano,
        nota: 'Opcional, para quem já tem o diagnóstico e não melhora com o analgésico.', atencao: 'Perguntar de dor no peito, enxaqueca com fraqueza de um lado e antidepressivo (IMAO). Aperto no peito depois de tomar: parar e voltar.', fonte: fontes('consenso', 'antigo4')
      }
    ],
    tensional: [dipirona(SE_DOR, 3), paracetamol(SE_DOR, 3), ibuprofeno(false)],
    sinusite: [
      {
        id: 'soro_nasal', nome: 'Cloreto de sódio 0,9%', apresentacao: 'solução nasal em spray', quantidade: '1 frasco',
        posologia: 'Aplicar 2 a 3 jatos em cada narina, 4 a 6 vezes ao dia, e assoar de leve depois.',
        conferir: true, marcado: true,
        nota: 'Número de jatos e de vezes: não confirmado em fonte aberta.', atencao: 'Descongestionante em gota não entra: vicia o nariz e sobe a pressão.', fonte: fontes('antigoNc')
      },
      dipirona(SE_FEBRE, 3), paracetamol(SE_FEBRE, 3), ibuprofeno(false),
      {
        id: 'amoxicilina', nome: 'Amoxicilina', apresentacao: '500 mg, cápsula', quantidade: '21 cápsulas',
        posologia: 'Tomar 1 cápsula a cada 8 horas, por 7 dias. Tome até o fim, mesmo que melhore antes.',
        conferir: true, marcado: true, antimicrobiano: true, vias: 2,
        evitarSe: function (ctx) { return juntar([
          op(ctx, 'sinusite_10dias') === 'sim' ? '' : 'Sem critério de sinusite bacteriana pelos dados até aqui.',
          op(ctx, 'alergia_betalactamico') === 'nao' ? '' : op(ctx, 'alergia_betalactamico') === 'sim' ? 'Reação grave a penicilina: não usar.' : 'Falta perguntar de alergia a penicilina.',
          tem(ctx, 'alergia_conhecida') ? 'Alergia conhecida: confirmar o nome antes.' : '',
          tem(ctx, 'drc') ? 'Doença renal: calcular o clearance antes.' : '']); },
        nota: 'Só com mais de 10 dias de sintoma ou piora depois de melhorar. Receita em 2 vias, com idade e sexo.',
        atencao: 'Usou antibiótico há menos de 30 dias ou falhou: trocar pela associação com clavulanato.', fonte: 'Einstein, Rinossinusites em adultos, 2025: https://medicalsuite.einstein.br/pratica-medica/Pathways/Rinossinusites-em-Adultos.pdf'
      },
      {
        id: 'amoxiclav', nome: 'Amoxicilina + clavulanato de potássio', apresentacao: '875 mg + 125 mg, comprimido', quantidade: '14 comprimidos',
        posologia: 'Tomar 1 comprimido a cada 12 horas, no início da refeição, por 7 dias. Tome até o fim, mesmo que melhore antes.',
        conferir: true, marcado: false, antimicrobiano: true, vias: 2, evitarSe: evitaAmoxiclav,
        nota: 'Segunda opção. Só com mais de 10 dias de sintoma ou piora depois de melhorar. Receita em 2 vias, com idade e sexo.',
        atencao: 'Não usar se já teve icterícia com este remédio. Amamentando: conferir na bula.', fonte: fontes('antigoNc')
      }
    ],
    virose_dengue: [dipirona(SE_FEBRE, 3), paracetamol(SE_FEBRE, 3)],
    abuso_analgesico: [metoclopramida(false, 'Opcional, para a náusea dos primeiros dias sem o analgésico. Nenhum analgésico novo: é ele que mantém a dor.')],
    trauma_craniano: [dipirona(SE_DOR, 2), paracetamol(SE_DOR, 2)],
    inespecifica: [dipirona(SE_DOR, 3), paracetamol(SE_DOR, 3), ibuprofeno(false)]
  };
  // Marcado na tela; sem essa lista, vale a marcação de partida
  function naReceita(ctx, hip, id) {
    var x;
    if (Array.isArray(ctx && ctx.receitaMarcada)) return ctx.receitaMarcada.indexOf(id) >= 0;
    x = (receita[hip] || []).filter(function (i) { return i.id === id; })[0];
    return !!x && x.marcado === true && !(x.evitarSe && x.evitarSe(ctx));
  }
  // Soro nasal e antibiótico têm frase própria no plano; nos outros, o id é o nome do remédio
  function paraCasa(ctx, hip) {
    var l = (receita[hip] || []).map(function (i) { return i.id; }).filter(function (id) { return !em(id, ['soro_nasal', 'amoxiclav', 'amoxicilina']) && naReceita(ctx, hip, id); });
    return l.length ? 'Para casa: ' + l.join(', ') + ', conforme receita' : 'Analgésico para casa a definir antes da saída';
  }

  // ---------- hipóteses (reserva) e diferenciais ----------
  // Nome e CID vêm da queixa; aqui só os diferenciais, para quando a pontuação não trouxer nenhum
  var DD = {
    hsa: 'trombose venosa cerebral, dissecção cervical, meningite', avc: 'hipoglicemia, enxaqueca com aura, déficit após convulsão', meningite: 'dengue, abscesso cerebral, hemorragia subaracnóidea',
    hipertensao_intracraniana: 'trombose venosa cerebral, hematoma subdural', trombose_venosa: 'enxaqueca, tumor, pré-eclâmpsia', disseccao_cervical: 'cervicalgia muscular, cefaleia em salvas, AVC de outra causa',
    arterite_temporal: 'glaucoma agudo, cefaleia tensional, neuralgia do trigêmeo', glaucoma_agudo: 'uveíte, cefaleia em salvas, enxaqueca', intoxicacao_co: 'síndrome gripal, enxaqueca', emergencia_hipertensiva: 'AVC hemorrágico, trombose venosa cerebral, encefalite',
    pre_eclampsia: 'enxaqueca, trombose venosa cerebral, hipertensão crônica', trauma_craniano: 'hematoma subdural, hematoma extradural, lesão cervical', enxaqueca: 'cefaleia tensional, hemorragia subaracnóidea', salvas: 'glaucoma agudo, dissecção de carótida, neuralgia do trigêmeo',
    virose_dengue: 'influenza, covid-19, meningite', tensional: 'enxaqueca, uso excessivo de analgésico', sinusite: 'enxaqueca, cefaleia tensional, dor dentária', abuso_analgesico: 'enxaqueca crônica, hipertensão intracraniana', neuralgia: 'herpes-zóster, dor dentária, cefaleia em salvas', inespecifica: 'enxaqueca, cefaleia tensional'
  };
  var hipoteses = {};
  Object.keys(DD).forEach(function (id) { hipoteses[id] = { dd: DD[id] }; });
  // Doença que só a referência confirma sai como suspeita
  function ajustar(ctx, hip) {
    var local = op(ctx, 'local');
    function n(nome, cid, opcoes) { return cid ? { nome: nome, cid: cid, cidOpcoes: opcoes || '' } : { nome: nome }; }
    switch (hip) {
      case 'hsa': return n('Suspeita de hemorragia subaracnóidea');
      case 'avc': return n('Suspeita de AVC agudo, tipo a definir por imagem', 'I64', alerta(ctx, 'rf_hipoglicemia') ? 'I64; E16.2 (hipoglicemia) se o déficit sumir com a glicose' : '');
      case 'meningite':
        return n((achadosEm(ctx, ['convulsao'].concat(DEFICIT)) ? 'Suspeita de meningoencefalite' : 'Suspeita de meningite') + (pior(ctx, 'petequias') ? ', com lesões purpúricas' : ''), 'G03.9', 'G03.9; G00.9 (bacteriana); G04.9 (encefalite)');
      case 'hipertensao_intracraniana': return n('Suspeita de hipertensão intracraniana, causa a definir', 'G93.2');
      case 'trombose_venosa': return n('Suspeita de trombose venosa cerebral', 'I67.6', gestante(ctx) ? 'I67.6; O22.5 (na gravidez)' : puerpera(ctx) ? 'I67.6; O87.3 (no puerpério)' : '');
      case 'disseccao_cervical': return n('Suspeita de dissecção arterial cervical', 'I67.0');
      case 'arterite_temporal': return n('Suspeita de arterite temporal' + (sim(ctx, 'visao_perda') ? ', com perda visual' : ''));
      case 'glaucoma_agudo': return n('Suspeita de glaucoma agudo');
      case 'intoxicacao_co': return n('Suspeita de intoxicação por monóxido de carbono');
      case 'emergencia_hipertensiva': return n('Suspeita de encefalopatia hipertensiva');
      case 'pre_eclampsia':
        if (sim(ctx, 'convulsao')) return n('Suspeita de eclâmpsia', 'O15.9', 'O15.0 (na gravidez); O15.2 (no puerpério); O15.9');
        return iminente(ctx) ? n('Suspeita de pré-eclâmpsia com sinal de gravidade', 'O14.1') : n('Suspeita de pré-eclâmpsia', 'O14.9');
      case 'trauma_craniano':
        if (precisaTc(ctx)) return n('Trauma craniano com indicação de tomografia', 'S09.9');
        return n('Trauma craniano leve' + (faltaRegra(ctx).length ? '' : ', sem indicação de tomografia pela regra canadense'), sim(ctx, 'trauma_perda_consciencia') ? 'S06.0' : 'S09.9');
      case 'enxaqueca': return op(ctx, 'aura') === 'sim' ? n('Enxaqueca com aura', 'G43.1') : n('Enxaqueca', 'G43.9', op(ctx, 'inicio') === 'dias' ? 'G43.9; G43.2 se a crise passou de 72 horas' : '');
      case 'salvas': return n(habitual(ctx) ? 'Cefaleia em salvas' : 'Provável cefaleia em salvas, primeira crise');
      case 'virose_dengue':
        if (dengue(ctx)) return n('Suspeita de dengue' + (itensDe('dengueAlarme', ctx).length ? ', com sinal de alarme' : alarmesPesquisados(ctx) ? ', sem sinal de alarme' : ''), 'A90');
        return n('Síndrome febril com cefaleia, provável causa viral', 'B34.9');
      case 'sinusite': return n('Rinossinusite aguda' + (calcular('sinusiteBact', ctx) ? ', provável causa bacteriana' : op(ctx, 'sinusite_10dias') === 'nao' ? ', provável causa viral' : ''));
      case 'neuralgia': return local === 'nuca' ? n('Suspeita de neuralgia occipital', 'M54.8') : local === 'testa_face' ? n('Suspeita de neuralgia do trigêmeo', 'G50.0') : {};
      case 'inespecifica': return pendencias(ctx, hip).length ? n('Cefaleia a esclarecer, investigação incompleta') : {};
      default: return {};
    }
  }
  function nomeHip(ctx, hip) {
    var q = achar('hipoteses', hip), n = semPonto(ajustar(ctx, hip).nome || (q && q.nome) || (hipoteses[hip] || {}).nome || '');
    return /^[A-Z]{2}/.test(n) ? n : n.charAt(0).toLowerCase() + n.slice(1);
  }
  // O capítulo libera o magnésio só quando há sinal de gravidade
  function iminente(ctx) { return liberado(ctx, 'pre_eclampsia', 'sulfato') || liberado(ctx, 'pre_eclampsia', 'sulfato_falta') || fezId(ctx, 'sulfato'); }
  function alarmesPesquisados(ctx) {
    return op(ctx, 'sangramento') === 'nao' && op(ctx, 'dor_abdominal') === 'nao' && (op(ctx, 'vomito') === 'nao' || op(ctx, 'vomito_persistente') === 'nao') && ex(ctx, 'perfusao') === 'normal' && sv(ctx, 'pas') !== null;
  }
  // Dado da regra canadense ainda sem resposta
  function faltaRegra(ctx) {
    var l = [];
    if (idade(ctx) === null) l.push('idade');
    if (sv(ctx, 'glasgow') === null) l.push('Glasgow');
    if (!ex(ctx, 'couro_cabeludo')) l.push('exame do crânio');
    if (!op(ctx, 'trauma_vomitos')) l.push('vômitos');
    if (!op(ctx, 'trauma_perda_consciencia')) l.push('perda de consciência');
    if (op(ctx, 'trauma_perda_consciencia') === 'sim') {
      if (!op(ctx, 'trauma_amnesia')) l.push('amnésia');
      if (!op(ctx, 'trauma_perigoso')) l.push('mecanismo');
    }
    return l;
  }

  // ---------- nomes das perguntas, para "Não informado" ----------
  var frases = {};
  [['inicio', 'tempo até o pico da dor'], ['febre', 'febre'], ['trauma', 'trauma craniano recente'], ['trauma_perda_consciencia', 'perda de consciência no trauma'], ['trauma_vomitos', 'vômitos após o trauma'], ['trauma_amnesia', 'amnésia anterior ao trauma'],
    ['trauma_perigoso', 'mecanismo do trauma'], ['fraqueza_fala', 'déficit motor ou de fala'], ['janela_avc', 'última vez visto bem'], ['visao_perda', 'perda visual'], ['confusao', 'confusão mental'], ['glasgow_habitual', 'nível de consciência habitual'],
    ['convulsao', 'convulsão'], ['alergia_betalactamico', 'reação grave a betalactâmico'], ['puncao', 'punção lombar na unidade'], ['episodio_previo', 'episódios prévios semelhantes'], ['padrao_mudou', 'mudança do padrão da dor'],
    ['analgesico_dias', 'dias de analgésico por mês'], ['fumaca_gas', 'exposição a fumaça ou gás'], ['dor_retro_orbital_mialgia', 'mialgia'], ['sangramento', 'sangramento'], ['dor_abdominal', 'dor abdominal'], ['local', 'localização da dor'],
    ['secrecao_nasal', 'secreção nasal'], ['sinusite_10dias', 'duração dos sintomas nasais'], ['intensidade', 'intensidade da dor'], ['pico_1h', 'pico em menos de 1 hora'], ['pior_da_vida', 'pior cefaleia da vida'], ['sincope', 'síncope'],
    ['esforco_sexo', 'início durante esforço'], ['dor_pescoco', 'cervicalgia'], ['torcao_pescoco', 'torção ou manipulação cervical'], ['luz_som', 'fotofobia e fonofobia'], ['vomito', 'vômitos'], ['vomito_persistente', 'tolerância oral'],
    ['tipo', 'tipo da dor'], ['aura', 'aura'], ['lacrimeja', 'lacrimejamento'], ['crise_curta', 'duração das crises'], ['olho_vermelho', 'olho vermelho'], ['piora_deitado', 'piora em decúbito'], ['acorda_noite', 'dor que desperta do sono'],
    ['visao_dupla', 'diplopia'], ['mandibula_couro', 'claudicação de mandíbula'], ['ergot_triptano_24h', 'triptano ou ergotamina em 24 horas'], ['dor_controlada', 'resposta à analgesia']
  ].forEach(function (x) { frases[x[0]] = { rotulo: x[1] }; });

  // ---------- exame ----------
  function normalBase(id) { return ((RR.documentos.base || {}).exameNormal || {})[id] || ''; }
  // Neurológico e os itens da queixa nunca são presumidos. O resto do corpo só entra em quadro de casa, estável.
  function exameTipico(ctx, hip, id, u) {
    var s = u.sinais(ctx), infec = em(hip, ['virose_dengue', 'sinusite']), trauma = op(ctx, 'trauma') === 'sim';
    if (!emCasa(hip) || u.destino(ctx, hip) === 'transferencia' || s.hipotenso || s.rebaixado || (s.febril && !infec)) return null;
    switch (id) {
      case 'perfusao_basico': return aplica(ctx, 'exame', 'perfusao') || u.achadoPior(ctx, 'perfusao') ? null : normalBase('perfusao') || null;
      case 'mucosas': return sim(ctx, 'sangramento') ? null : infec ? 'Mucosas íntegras, orofaringe sem exsudato' : undefined;
      case 'abdome': return gestante(ctx) || sim(ctx, 'dor_abdominal') ? null : undefined;
      case 'pele': return trauma || pior(ctx, 'petequias') || pior(ctx, 'prova_laco') || (aplica(ctx, 'exame', 'petequias') && ex(ctx, 'petequias') !== 'normal') ? null : undefined;
      case 'otoscopia': return trauma ? null : undefined;   // sangue no ouvido é sinal de fratura de base
      case 'ausculta_pulmonar': return s.respiratorio ? null : undefined;
      case 'mmii': return gestante(ctx) || algum(ctx, ['puerperio', 'tev_previo']) ? null : undefined;
      case 'ausculta_cardiaca': case 'cadeias_cervicais': return undefined;
      default: return null;
    }
  }

  // ---------- medidas feitas ----------
  function doseDe(t, nome) {
    var m = t.match(new RegExp(nome + ' (\\d[\\d,]*) ?(mg|g)\\b', 'i'));
    return m ? m[1] + ' ' + m[2] : VAZIO;
  }
  function remedio(nome, via) { return function (t) { return nome + ' ' + via + ', dose ' + doseDe(t, nome); }; }
  function fixo(s) { return function () { return s; }; }
  // Passos deste capítulo que o motor leria errado ou sem o nome do remédio. "renomear" troca o id por dado_<id>.
  var MEDIDAS = {
    hgt: ['glicemia', fixo('glicemia capilar medida')],
    hipoglicemia: ['glicose', fixo('glicose 50% EV, volume ' + VAZIO + ' mL')],
    monitor: ['acesso', fixo('monitorização, cabeceira a 30 graus e acesso venoso, local e calibre ' + VAZIO)],
    dipirona: ['analgesia', function (t) { return 'dipirona ' + (/por boca, ou/i.test(t) ? 'via ' + VAZIO : 'EV') + ', dose ' + doseDe(t, 'dipirona'); }],
    paracetamol: ['analgesia', fixo('paracetamol VO, dose ' + VAZIO)],
    cetoprofeno: ['analgesia', remedio('cetoprofeno', 'EV')],
    metoclopramida: ['antiemetico', remedio('metoclopramida', 'EV')],
    sumatriptana: ['analgesia', fixo('sumatriptana, via e dose ' + VAZIO)],
    dexametasona_enx: ['corticoide', remedio('dexametasona', 'EV')],
    pa_hsa: ['outro', fixo('controle da pressão discutido com a referência')],
    hora: ['outro', fixo('última vez visto bem e contato da testemunha registrados')],
    jejum: ['jejum', fixo('jejum até teste de deglutição')],
    anticoag_avc: ['outro', fixo('anticoagulante em uso conferido, nome e hora da última dose ' + VAZIO)],
    anticoag_trauma: ['outro', fixo('anticoagulante em uso conferido, nome e hora da última dose ' + VAZIO)],
    dexametasona: ['corticoide', remedio('dexametasona', 'EV')],
    ceftriaxona: ['antibiotico', remedio('ceftriaxona', 'EV')],
    ampicilina: ['antibiotico', remedio('ampicilina', 'EV')],
    meropenem: ['combinado', fixo('antimicrobiano discutido com a referência, por reação grave a betalactâmico')],
    mascara: ['outro', fixo('máscara e isolamento por gotículas')],
    puncao: ['puncao', fixo('punção lombar, aspecto do líquor ' + VAZIO)],
    notificar: ['notificacao', fixo('notificação da suspeita de meningite')],
    notificar_dengue: ['notificacao', fixo('notificação da suspeita de dengue')],
    hidratar_tvc: ['outro', fixo('hidratação, via e volume ' + VAZIO)],
    parar_estrogenio: ['outro', fixo('estrogênio suspenso')],
    pescoco: ['outro', fixo('pescoço mantido em repouso')],
    metilprednisolona: ['corticoide', fixo('metilprednisolona EV, dose ' + VAZIO)],
    prednisona: ['corticoide', fixo('prednisona VO, dose ' + VAZIO)],
    sangue_arterite: ['exames', fixo('VHS, PCR e hemograma coletados')],
    posicao_olho: ['posicao', fixo('decúbito dorsal em ambiente claro')],
    o2_100: ['oxigenio', fixo('oxigênio por máscara com reservatório, fluxo ' + VAZIO + ' L/min')],
    o2_salvas: ['oxigenio', fixo('oxigênio por máscara com reservatório, fluxo ' + VAZIO + ' L/min, por ' + VAZIO + ' min')],
    ecg_co: ['ecg', fixo('ECG realizado')],
    outros: ['outro', fixo('outras possíveis vítimas pesquisadas')],
    repetir_pa: ['outro', fixo('PA repetida após 15 minutos')],
    sulfato: ['magnesio', fixo('sulfato de magnésio EV, ataque de 4 g; dose IM associada ' + VAZIO)],
    sulfato_vigiar: ['outro', fixo('reflexo patelar, FR e diurese vigiados, diurese ' + VAZIO + ' mL/h')],
    nifedipino: ['antihipertensivo', remedio('nifedipino', 'VO')],
    hidralazina: ['antihipertensivo', remedio('hidralazina', 'EV')],
    exames_pe: ['exames', fixo('plaquetas, TGO, TGP, creatinina e urina coletados')],
    coluna: ['coluna', fixo('restrição de movimento da coluna')],
    glasgow_seriado: ['reavaliacao', fixo('Glasgow, pupilas e força reavaliados')],
    reavaliar: ['reavaliacao', fixo('dor, exame neurológico e pressão reavaliados')],
    aura_pilula: ['outro', fixo('troca do método com estrogênio discutida')],
    hidratar_dengue: ['via_oral', fixo('hidratação oral, volume aceito ' + VAZIO + ' mL')],
    alarme_dengue: ['volume', function (t, f, ml) { return 'cristaloide EV ' + (ml === null || ml === undefined ? VAZIO : ml) + ' mL'; }],
    hemograma_dengue: ['exames', fixo('hemograma coletado')],
    reexame: ['reavaliacao', fixo('nuca, pele e consciência reexaminadas')],
    medir_pa: ['reavaliacao', fixo('PA repetida após analgesia')],
    vhs: ['exames', fixo('VHS e PCR solicitados')],
    lavagem: ['outro', fixo('lavagem nasal orientada')],
    explicar: ['outro', fixo('orientações dadas ao paciente')],
    parar_analgesico: ['outro', fixo('retirada do analgésico em excesso orientada')],
    sensibilidade: ['outro', fixo('sensibilidade da face testada, resultado ' + VAZIO)],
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
  function lidos(ctx, cat) {
    return RR.documentosMotor.lerFeitos(ctx, ID, null, feitos).filter(function (x) { return x.cat === cat; }).map(function (x) { return x.texto; });
  }
  function registro(ctx, cat) { var l = lidos(ctx, cat); return l.length ? l.join('; ') : 'sem registro no app'; }

  // ---------- dados próprios de cada hipótese ----------
  function linhaPa(ctx) {
    var l = momentos(ctx).filter(function (m) { return sv(m, 'pas') !== null; });
    function pa(m) { return br(sv(m, 'pas')) + ' x ' + v0(sv(m, 'pad')) + ' mmHg, às ' + (m.hora || VAZIO); }
    return !l.length ? 'PA: ' + VAZIO : l.length === 1 ? 'PA: ' + pa(l[0]) + '; segunda medida: ' + VAZIO : 'PA inicial: ' + pa(l[0]) + '; última: ' + pa(l[l.length - 1]);
  }
  function linhaAnticoag(ctx) {
    return tem(ctx, 'anticoagulante') ? 'Anticoagulante em uso: nome ' + VAZIO + ', última dose às ' + VAZIO : 'Anticoagulante: uso não registrado';
  }
  // Devolve [frase, motivo da pendência ou null]
  function dados(ctx, hip) {
    var l = [], x, y, f;
    function por(t, motivo) { if (t) l.push([ponto(t), /___/.test(t) ? motivo || 'Preencher' : null]); }
    switch (hip) {
      case 'avc':
        por('Última vez visto bem: ' + VAZIO + ', informado por ' + VAZIO, 'Escrever data e hora: decide a trombólise');
        por('Glicemia capilar: ' + v0(sv(ctx, 'hgt')) + ' mg/dL', 'Medir a glicemia');
        x = achadosEm(ctx, DEFICIT);
        por('Déficit: ' + (x || VAZIO) + '; lado ' + VAZIO, 'Descrever o déficit e o lado');
        por(linhaAnticoag(ctx));
        break;
      case 'hsa':
        x = itensDe('ottawa', ctx);
        por('Hora do pico da dor: ' + VAZIO + (op(ctx, 'inicio') === 'trovoada' ? '; pico em menos de 1 minuto' : ''), 'Escrever a hora: decide se basta a tomografia');
        por(x.length ? 'Itens de Ottawa presentes: ' + x.join(', ') : temSinal(ctx, 'formal_ottawa_info') ? 'Itens de Ottawa: nenhum entre os dados registrados' : !op(ctx, 'inicio') ? 'Itens de Ottawa: pesquisa incompleta' : 'Regra de Ottawa não aplicável a este caso');
        por('Glasgow: ' + v0(sv(ctx, 'glasgow')), 'Medir o Glasgow');
        if (tem(ctx, 'aneurisma_familia')) por('Aneurisma cerebral na família');
        por(linhaAnticoag(ctx));
        break;
      case 'meningite':
        por('Antimicrobiano: ' + registro(ctx, 'antibiotico'));
        por('Corticoide: ' + registro(ctx, 'corticoide'));
        por('Punção lombar: ' + (fezId(ctx, 'puncao') ? 'realizada nesta unidade' : op(ctx, 'puncao') === 'nao_tenho' ? 'não disponível nesta unidade' : 'não realizada'));
        por('Notificação: ' + (fezId(ctx, 'notificar') ? 'realizada' : 'pendente') + '; contatos próximos: ' + VAZIO, 'Listar quem mora ou dormiu junto');
        break;
      case 'trauma_craniano':
        x = itensDe('tcItens', ctx); f = faltaRegra(ctx);
        por('Hora do trauma: ' + VAZIO + '; mecanismo: ' + VAZIO);
        por('Glasgow: ' + v0(sv(ctx, 'glasgow')) + '; Glasgow 2 horas após o trauma: ' + VAZIO, 'Repetir e preencher');
        por(x.length ? 'Critérios para tomografia: ' + x.join(', ') : f.length ? 'Regra canadense incompleta, sem ' + f.join(', ') : 'Regra canadense sem item positivo');
        por(linhaAnticoag(ctx));
        break;
      case 'pre_eclampsia':
        x = num(parte(ctx, 'pac').igSemanas);
        por(gestante(ctx) ? 'Idade gestacional: ' + v0(x) + ' semanas' : 'Pós-parto: ' + VAZIO + ' dias');
        por(linhaPa(ctx), 'Repetir após 15 minutos e preencher as horas');
        y = achadosEm(ctx, ['convulsao', 'visao', 'abdome', 'consciencia']);
        por('Sintomas de gravidade: ' + (y || 'nenhum entre os dados registrados') + (op(ctx, 'dor_controlada') === 'nao' ? '; cefaleia sem melhora após analgesia' : ''));
        por('Sulfato de magnésio: ' + registro(ctx, 'magnesio'));
        if (fezId(ctx, 'sulfato')) por('Reflexo patelar após magnésio: ' + VAZIO + '; diurese: ' + VAZIO + ' mL/h', 'Vigiar e preencher');
        por('Anti-hipertensivo: ' + registro(ctx, 'antihipertensivo'));
        break;
      case 'arterite_temporal':
        x = op(ctx, 'visao_perda');
        por('Visão: ' + (sim(ctx, 'visao_perda') ? 'perda visual referida, olho ' + VAZIO + ', início às ' + VAZIO : x === 'nao' ? 'sem perda visual referida' : VAZIO), 'Descrever olho, hora e acuidade');
        por('Corticoide: ' + registro(ctx, 'corticoide'));
        if (lab(ctx, 'vhs') === null && lab(ctx, 'pcr') === null) por('VHS e PCR: ' + (fezId(ctx, 'sangue_arterite') ? 'coletadas, resultado ' + VAZIO : 'sem registro no app'), 'Anotar o resultado');
        break;
      case 'glaucoma_agudo': por('Olho acometido: ' + VAZIO + '; início às ' + VAZIO); break;
      case 'disseccao_cervical': por('Lado da dor e da alteração neurológica: ' + VAZIO + '; início às ' + VAZIO); break;
      case 'hipertensao_intracraniana': por('Início dos sintomas: ' + VAZIO); break;
      case 'intoxicacao_co':
        por('Fonte da exposição: ' + VAZIO + '; horário: ' + VAZIO + '; início do oxigênio a 100% às ' + VAZIO);
        por('SpO2 sem valor para excluir intoxicação por monóxido de carbono');
        break;
      case 'emergencia_hipertensiva':
        por(linhaPa(ctx), 'Medir de novo e preencher as horas');
        por('Sofrimento neurológico: ' + (achadosEm(ctx, ['consciencia', 'convulsao', 'visao']) || VAZIO), 'Descrever');
        break;
      case 'trombose_venosa':
        x = [tem(ctx, 'estrogenio') ? 'uso de estrogênio' : '', gestante(ctx) ? 'gestação' : '', puerpera(ctx) ? 'puerpério' : '', tem(ctx, 'tev_previo') ? 'trombose prévia' : ''].filter(Boolean);
        por('Início dos sintomas: ' + VAZIO, 'Escrever a data');
        por('Fator de risco para trombose: ' + (x.join(', ') || 'nenhum registrado'));
        break;
      case 'virose_dengue':
        por('Primeiro dia de febre: ' + VAZIO, 'Escrever a data: define o exame e a fase da dengue');
        if (dengue(ctx)) {
          x = itensDe('dengueAlarme', ctx);
          por('Sinais de alarme da dengue: ' + (x.length ? x.join(', ') : alarmesPesquisados(ctx) ? 'ausentes entre os pesquisados' : 'pesquisa incompleta'));
          por('Notificação de dengue: ' + (fezId(ctx, 'notificar_dengue') ? 'realizada' : 'pendente'));
        }
        break;
    }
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
  function analgesia(ctx, hip) {
    if (algumFeito(ctx, ['dipirona', 'paracetamol', 'cetoprofeno'])) return 'Analgesia já administrada; reavaliar a dor';
    if (liberado(ctx, hip, 'dipirona')) return 'Dipirona para a dor';
    if (!liberado(ctx, hip, 'paracetamol')) return '';
    return /não está em condição de engolir/.test(textoDe(ctx, hip, 'paracetamol', 'dose')) ? 'Paracetamol VO só quando puder engolir; outra via a combinar com a referência' : 'Paracetamol para a dor';
  }
  function aine(ctx, hip) {
    var m = semPonto(textoDe(ctx, hip, 'sem_aine', 'dose')).replace(/^Motivo: /, '');
    return se(ctx, hip, 'cetoprofeno', 'Cetoprofeno EV') || (liberado(ctx, hip, 'sem_aine') ? 'Sem anti-inflamatório' + (m ? ' (' + m + ')' : '') : '');
  }
  function antiemetico(ctx, hip) { return se(ctx, hip, 'metoclopramida', 'Metoclopramida EV lenta'); }
  function triptano(ctx, hip) { return [se(ctx, hip, 'sumatriptana', 'Sumatriptana, se disponível'), fezId(ctx, 'sumatriptana') ? '' : trava(ctx, hip, 'triptano_falta', 'Triptano')]; }
  function repetirPa(ctx, hip) { return se(ctx, hip, 'medir_pa', 'Repetir a PA após controle da dor, sem anti-hipertensivo de ação rápida'); }
  var LIMITE = 'Limitar remédio para dor a menos de 10 dias por mês, somando todos';
  var REVER = 'Rever a hipótese: há sinal de alarme que este diagnóstico não explica';

  function planoCasa(ctx, hip, u) {
    var d = u.destino(ctx, hip), alta = d === 'alta', transf = d === 'transferencia', monitor = transf ? 'Monitorização e acesso venoso' : '', poucaAgua = algum(ctx, ['cardiopatia', 'drc']), vhs;
    switch (hip) {
      case 'enxaqueca':
        if (alta) {
          return [paraCasa(ctx, hip), 'Tratar no começo da próxima crise', LIMITE, liberado(ctx, hip, 'aura_pilula') ? 'Rever o método com estrogênio, por enxaqueca com aura' : '', 'Consulta na UBS para avaliar tratamento preventivo se as crises forem frequentes'];
        }
        return [transf ? REVER : '', 'Ambiente escuro e silencioso', analgesia(ctx, hip), aine(ctx, hip), antiemetico(ctx, hip)].concat(triptano(ctx, hip), [
          se(ctx, hip, 'dexametasona_enx', 'Dexametasona EV em dose única', 'Dexametasona já administrada; dose única'), 'Sem opioide', 'Reavaliar dor, exame neurológico e PA em 1 hora', monitor]);
      case 'salvas':
        if (alta) return ['Neurologia para tratamento preventivo', 'Sem álcool durante o período de crises'];
        return [transf ? REVER : '', se(ctx, hip, 'o2_salvas', 'Oxigênio por máscara com reservatório, sentado', 'Oxigênio já usado; avaliar a resposta')].concat(triptano(ctx, hip), ['Reexaminar pupilas, pálpebras e olhos após a crise', 'Encaminhar à neurologia', monitor]);
      case 'virose_dengue':
        if (alta) {
          return [paraCasa(ctx, hip), poucaAgua ? 'Hidratação oral na quantidade definida pela doença de base' : 'Hidratação oral', 'Sem anti-inflamatório e sem AAS', 'Sem antimicrobiano', se(ctx, hip, 'notificar_dengue', 'Notificar suspeita de dengue'),
            dengue(ctx) ? (calcular('dengueB', ctx) === true ? 'Reavaliação todo dia, até 48 horas depois que a febre passar' : 'Reavaliação no dia em que a febre baixar; se não baixar, no 5º dia') : 'Reavaliação se a dor persistir quando a febre baixar'];
        }
        return [alertaEm(ctx, 'rf_sepse') ? 'Febre com má perfusão: volume e antimicrobiano pelo capítulo de hipotensão, com dengue grave no diferencial' : '',
          fezId(ctx, 'alarme_dengue') ? 'Manter hidratação EV e reavaliar perfusão e diurese' : liberado(ctx, hip, 'alarme_dengue') ? 'Hidratação EV agora, pelo protocolo do Ministério da Saúde' : liberado(ctx, hip, 'hidratar_dengue') ? 'Hidratação oral na unidade' : '',
          analgesia(ctx, hip), antiemetico(ctx, hip), hemogramaVisto(ctx) || pendencias(ctx, hip).indexOf('hemograma com hematócrito e plaquetas') >= 0 ? '' : liberado(ctx, hip, 'alarme_dengue') ? 'Hemograma com hematócrito e plaquetas' : '',
          'Sem anti-inflamatório e sem AAS', se(ctx, hip, 'notificar_dengue', 'Notificar suspeita de dengue'), 'Repetir exame de nuca, pele e consciência', monitor];
      case 'sinusite':
        if (alertaEm(ctx, 'rf_sinusite')) return ['Antimicrobiano EV a combinar com a referência, por possível extensão para a órbita', 'Tomografia com contraste na referência, hoje', analgesia(ctx, hip), monitor];
        return [transf ? REVER : '', alta ? paraCasa(ctx, hip) : analgesia(ctx, hip), alta ? '' : aine(ctx, hip), 'Lavagem nasal com SF 0,9%',
          liberado(ctx, hip, 'sem_antibiotico') ? 'Sem antimicrobiano: provável causa viral' : liberado(ctx, hip, 'antibiotico_sinusite') ? (naReceita(ctx, hip, 'amoxicilina') ? 'Amoxicilina por 7 dias, conforme receita' : naReceita(ctx, hip, 'amoxiclav') ? 'Amoxicilina com clavulanato por 7 dias, conforme receita' : 'Antimicrobiano oral indicado: definir nome, dose e duração antes da saída') : 'Definir a duração dos sintomas nasais para decidir o antimicrobiano',
          'Sem radiografia de seios da face', monitor];
      case 'abuso_analgesico':
        return [transf ? REVER : '', 'Suspender o analgésico usado em excesso: nome ' + VAZIO, 'Opioide, barbitúrico ou calmante de uso diário: retirada gradual, com acompanhamento', alta ? (naReceita(ctx, hip, 'metoclopramida') ? 'Metoclopramida se náusea, conforme receita' : '') : antiemetico(ctx, hip),
          'Sem prescrição de novo analgésico', LIMITE + ' depois da retirada', 'Consulta em 1 a 2 semanas para tratamento preventivo', monitor];
      case 'neuralgia':
        return [transf ? REVER : '', se(ctx, hip, 'sensibilidade', 'Testar a sensibilidade da face dos dois lados'), alta ? '' : analgesia(ctx, hip), 'Carbamazepina a definir com a neurologia: dose não confirmada no app', 'Neurologia em poucas semanas', monitor];
      case 'trauma_craniano':
        if (precisaTc(ctx)) {
          return [se(ctx, hip, 'coluna', 'Colar cervical e alinhamento da coluna', 'Manter a proteção da coluna'), tem(ctx, 'anticoagulante') ? 'Suspender a próxima dose do anticoagulante; reversão a combinar com a referência' : '', analgesia(ctx, hip),
            'Glasgow, pupilas e força de hora em hora', 'Tomografia de crânio na referência', 'Sem anti-inflamatório e sem AAS', monitor];
        }
        if (alta) return [paraCasa(ctx, hip), 'Acompanhante por 24 horas, com folha de vigilância', 'Repouso relativo por 1 a 2 dias', 'Sem anti-inflamatório e sem AAS no primeiro dia'];
        return [transf ? REVER : '', se(ctx, hip, 'coluna', 'Colar cervical e alinhamento da coluna', 'Manter a proteção da coluna'), analgesia(ctx, hip), 'Observar até completar pelo menos 2 horas do trauma', 'Repetir Glasgow, pupilas e força', 'Sem anti-inflamatório', monitor];
      default:   // tensional e sem causa definida
        vhs = liberado(ctx, hip, 'vhs') && lab(ctx, 'vhs') === null ? 'VHS e PCR nesta semana, por dor nova depois dos 50 anos' : '';
        if (alta) return [paraCasa(ctx, hip), LIMITE, hip === 'tensional' ? 'Sono regular, hidratação e alongamento cervical' : 'Diário da dor e consulta em até 1 semana, por causa ainda não definida', vhs, paAlta(ctx) ? 'UBS em poucos dias para rever a pressão' : ''];
        return [transf ? REVER : '', analgesia(ctx, hip), aine(ctx, hip), repetirPa(ctx, hip), vhs, 'Sem opioide', 'Repetir exame neurológico após analgesia', monitor];
    }
  }
  function planoGrave(ctx, hip) {
    var monitor = fezId(ctx, 'monitor') ? 'Manter monitorização e cabeceira a 30 graus' : 'Monitorização, acesso venoso e cabeceira a 30 graus';
    var g = sv(ctx, 'hgt'), glic = g !== null && g < 70 ? (fezId(ctx, 'hipoglicemia') ? 'Repetir glicemia e exame neurológico após a glicose' : 'Glicose 50% EV agora e novo exame neurológico') : g !== null || fezId(ctx, 'hgt') ? '' : 'Glicemia capilar agora';
    var dor = analgesia(ctx, hip), nausea = antiemetico(ctx, hip), anticoag = tem(ctx, 'anticoagulante') ? 'Em uso de anticoagulante: informar nome e hora da última dose' : '';
    switch (hip) {
      case 'hsa':
        return [monitor, glic, 'Repouso absoluto em ambiente calmo', dor, nausea, se(ctx, hip, 'pa_hsa', 'PAS de até 160 mmHg, sem queda brusca; medicamento a combinar com a referência'), 'Tomografia de crânio sem contraste na referência, hoje',
          'Se normal após 6 horas do início, punção lombar ou angiotomografia', 'Sem AAS, sem anticoagulante e sem anti-inflamatório', anticoag];
      case 'avc':
        return [glic, monitor, 'Registrar a última vez visto bem e o contato de quem viu', 'Tomografia na referência, com avaliação para trombólise e trombectomia', 'Jejum até testar a deglutição', se(ctx, hip, 'pa_avc', 'Não reduzir a pressão antes de combinar com a referência'),
          'Sem AAS e sem anticoagulante antes da imagem', anticoag];
      case 'meningite':
        if (!liberado(ctx, hip, 'dexametasona') && !algumFeito(ctx, ['dexametasona', 'ceftriaxona', 'ampicilina'])) return ['Critérios de meningite ainda não preenchidos: repetir exame de nuca, pele e consciência', monitor, glic, dor, 'Punção lombar na referência se a dúvida continuar'];
        return [se(ctx, hip, 'dexametasona', 'Dexametasona EV agora, junto do antimicrobiano', 'Dexametasona já iniciada; continuidade definida no hospital'), se(ctx, hip, 'ceftriaxona', 'Ceftriaxona EV agora, sem esperar exame', 'Ceftriaxona já iniciada; manter a cada 12 horas'),
          se(ctx, hip, 'ampicilina', 'Ampicilina EV associada, para cobertura de Listeria', 'Ampicilina já iniciada; manter os horários'), liberado(ctx, hip, 'meropenem') ? 'Reação grave a betalactâmico: definir o antimicrobiano com a referência agora' : '',
          liberado(ctx, hip, 'aciclovir') ? 'Aciclovir EV, por possível encefalite herpética' : '', fezId(ctx, 'ceftriaxona') ? '' : 'Hemocultura antes, se não atrasar', 'Máscara e isolamento por gotículas até 24 horas de antimicrobiano',
          fezId(ctx, 'puncao') ? '' : liberado(ctx, hip, 'puncao') ? 'Punção lombar nesta unidade, sem atrasar o antimicrobiano' : 'Punção lombar na referência', monitor, glic, dor, se(ctx, hip, 'notificar', 'Notificar em até 24 horas e listar contatos próximos')];
      case 'hipertensao_intracraniana':
        return [monitor, glic, dor, nausea, 'Tomografia de crânio com contraste na referência', 'Dexametasona só após combinar com a neurocirurgia', 'Sem punção lombar antes da imagem', 'Sem sedação', anticoag];
      case 'trombose_venosa':
        return [monitor, glic, dor, se(ctx, hip, 'hidratar_tvc', 'Manter hidratação'), se(ctx, hip, 'parar_estrogenio', 'Suspender o estrogênio'), 'Venografia por tomografia ou ressonância na referência', 'Anticoagulação só após a imagem, decidida pela referência', anticoag];
      case 'disseccao_cervical':
        return [monitor, glic, dor, 'Pescoço em repouso, sem manipulação', 'Angiotomografia de crânio e pescoço na referência', 'Antitrombótico só após a imagem', anticoag];
      case 'arterite_temporal':
        return [algumFeito(ctx, ['metilprednisolona', 'prednisona']) ? 'Corticoide já iniciado; não suspender até a avaliação' : liberado(ctx, hip, 'metilprednisolona') ? 'Metilprednisolona EV em dose alta agora, sem esperar biópsia' : liberado(ctx, hip, 'prednisona') ? 'Prednisona VO hoje, sem esperar biópsia' : liberado(ctx, hip, 'arterite_olho') ? 'Examinar o olho antes do corticoide, para afastar glaucoma' : '',
          fezId(ctx, 'sangue_arterite') || lab(ctx, 'vhs') !== null ? '' : 'VHS, PCR e hemograma, sem atrasar o corticoide', sim(ctx, 'visao_perda') ? 'Oftalmologia hoje' : 'Avaliação do especialista em até 3 dias úteis; sem acesso, transferir', 'Biópsia ou ultrassom da artéria temporal na referência', dor, glic, tem(ctx, 'diabetes') ? 'Controle de glicemia durante o corticoide' : ''];
      case 'glaucoma_agudo':
        return ['Oftalmologia hoje', dor, nausea, 'Decúbito dorsal em ambiente claro, sem tampar o olho', 'Medicação para reduzir a pressão ocular a combinar com a oftalmologia' + (tem(ctx, 'asma') ? '; sem timolol, por asma' : ''), 'Sem escopolamina, atropina, ipratrópio ou colírio que dilata a pupila'];
      case 'intoxicacao_co':
        return [fezId(ctx, 'o2_100') ? 'Manter oxigênio a 100% por máscara com reservatório, sem interromper' : 'Oxigênio a 100% por máscara com reservatório agora', se(ctx, hip, 'ecg_co', 'ECG'), dor, 'Dosar carboxi-hemoglobina e discutir câmara hiperbárica na referência', gestante(ctx) ? 'Avisar a obstetrícia' : '', se(ctx, hip, 'outros', 'Procurar outras vítimas')];
      case 'emergencia_hipertensiva':
        return [monitor, glic, 'Redução gradual da pressão, EV em bomba; medicamento e meta a combinar com a referência', 'Sem anti-hipertensivo sublingual', dor, nausea, 'Tomografia de crânio na referência', anticoag];
      case 'pre_eclampsia':
        return [se(ctx, hip, 'repetir_pa', 'Repetir a PA em 15 minutos'), se(ctx, hip, 'sulfato', 'Sulfato de magnésio EV agora, por sinal de gravidade', 'Sulfato de magnésio já iniciado; vigiar reflexo patelar, FR e diurese'), fezId(ctx, 'sulfato') ? '' : trava(ctx, hip, 'sulfato_falta', 'Sulfato de magnésio'),
          liberado(ctx, hip, 'sem_sulfato') ? 'Sem sinal de gravidade até aqui: magnésio se a dor não ceder, se houver alteração visual ou dor epigástrica' : '',
          algumFeito(ctx, ['nifedipino', 'hidralazina']) ? 'Anti-hipertensivo já administrado; medir a PA em 20 minutos' : liberado(ctx, hip, 'nifedipino') ? 'Nifedipino VO, engolido, com nova PA em 20 minutos' : liberado(ctx, hip, 'hidralazina') ? (tem(ctx, 'cardiopatia') ? 'Hidralazina só após falar com a referência, por doença do coração' : 'Hidralazina EV lenta, com nova PA em 20 minutos') : '',
          dor, se(ctx, hip, 'exames_pe', 'Plaquetas, TGO, TGP, creatinina e proteinúria, se não atrasar'), 'Obstetrícia de referência agora', gestante(ctx) ? 'Decúbito lateral' : '', 'Sem anti-inflamatório' + (gestante(ctx) ? ' e sem captopril' : '')];
      default:
        return [hip ? REVER : 'Completar as perguntas essenciais e o exame neurológico para definir a hipótese', monitor, glic];
    }
  }
  function plano(ctx, hip, u) {
    var p = pendencias(ctx, hip), l = emCasa(hip) ? planoCasa(ctx, hip, u) : planoGrave(ctx, hip);
    if (p.length) l.unshift('Completar: ' + p.join('; '));
    return l;
  }

  // ---------- encaminhamento e Central ----------
  function d(para, leito, rec) { return { para: para, leito: leito, rec: rec }; }
  var CLI = 'enfermaria clínica adulto', MON = 'leito monitorizado adulto, avaliar UTI', NEURO = 'enfermaria de neurologia adulto';
  var DESTINO = {
    hsa: d('Neurocirurgia de emergência, em hospital com tomografia', MON, 'tomografia de crânio, angiotomografia e neurocirurgia'),
    avc: d('Neurologia de emergência, em hospital com trombólise', 'unidade de AVC ou leito monitorizado adulto', 'tomografia de crânio, avaliação para trombólise e trombectomia, e neurologia'),
    meningite: d('Infectologia ou clínica médica', 'leito monitorizado adulto, com isolamento por gotículas', 'punção lombar, antimicrobiano venoso, tomografia de crânio e monitorização'),
    hipertensao_intracraniana: d('Neurocirurgia', MON, 'tomografia de crânio com contraste e neurocirurgia'),
    trombose_venosa: d('Neurologia', MON, 'venografia por tomografia ou ressonância, neurologia e anticoagulação'),
    disseccao_cervical: d('Neurologia ou cirurgia vascular', MON, 'angiotomografia de crânio e pescoço e neurologia'),
    arterite_temporal: d('Reumatologia ou clínica médica, com oftalmologia', CLI, 'avaliação oftalmológica, corticoide e biópsia ou ultrassom da artéria temporal'),
    glaucoma_agudo: d('Oftalmologia de urgência', 'avaliação oftalmológica de urgência', 'medida da pressão intraocular e tratamento oftalmológico'),
    intoxicacao_co: d('Emergência de referência, com avaliação toxicológica', MON, 'dosagem de carboxi-hemoglobina, oxigênio a 100% e avaliação para câmara hiperbárica'),
    emergencia_hipertensiva: d('Clínica médica ou terapia intensiva', MON, 'anti-hipertensivo venoso em bomba, tomografia de crânio e monitorização'),
    pre_eclampsia: d('Obstetrícia, em maternidade de alto risco', 'leito obstétrico de alto risco', 'obstetrícia, sulfato de magnésio, laboratório e avaliação fetal'),
    trauma_craniano: d('Neurocirurgia ou cirurgia geral de emergência, em hospital com tomografia', 'leito de observação com monitorização neurológica', 'tomografia de crânio e avaliação da neurocirurgia'),
    virose_dengue: d('Clínica médica', CLI, 'hidratação venosa, hematócrito seriado e observação clínica'),
    sinusite: d('Otorrinolaringologia e oftalmologia', CLI, 'tomografia com contraste, antimicrobiano venoso e avaliação cirúrgica')
  };
  var PADRAO = d('Neurologia de emergência, em hospital com tomografia', NEURO, 'tomografia de crânio e avaliação neurológica');
  function destinoDe(ctx, hip) {
    var x = Object.assign({}, DESTINO[hip] || PADRAO), g = momentos(ctx).some(function (m) { var v = sv(m, 'glasgow'); return v !== null && v < 13 && op(m, 'glasgow_habitual') !== 'sim'; });
    if (g || alertaEm(ctx, 'rf_sepse') || alertaEm(ctx, 'rf_perfusao')) x.leito = hip === 'meningite' ? 'UTI adulto, com isolamento por gotículas' : hip === 'pre_eclampsia' ? 'leito obstétrico de alto risco, avaliar UTI' : MON;
    if (hip === 'pre_eclampsia' && !gestante(ctx)) x.rec = 'obstetrícia, sulfato de magnésio, laboratório e monitorização';
    if (gestante(ctx) && hip !== 'pre_eclampsia') x.para += ', com obstetrícia';
    return x;
  }
  function encaminhar(ctx, hip, destino, u) {
    var ubs = 'Unidade Básica de Saúde', x = destinoDe(ctx, hip), hipotensao = u.houveHipotensao(ctx) ? ', com hipotensão registrada' : '', nome = hip ? nomeHip(ctx, hip) : '', proprio;
    if (destino === 'a_definir' || (destino === 'observacao' && emCasa(hip))) {
      return { para: '', motivo: 'cefaleia' + hipotensao + (nome ? '; hipótese atual: ' + nome : '; causa ainda não definida') + (destino === 'observacao' ? '; em observação nesta unidade' : '; avaliação ainda incompleta') };
    }
    if (destino !== 'alta') {
      proprio = hip && (!emCasa(hip) || (hip === 'trauma_craniano' && precisaTc(ctx)) || (hip === 'virose_dengue' && itensDe('dengueAlarme', ctx).length) || (hip === 'sinusite' && alertaEm(ctx, 'rf_sinusite')));
      if (!proprio) x.para = PADRAO.para;
      return { para: x.para, motivo: (proprio ? nome : 'cefaleia com sinal de alarme' + (nome ? ', hipótese inicial: ' + nome : '')) + hipotensao + '; necessita de ' + (proprio ? x.rec : PADRAO.rec) + (destino === 'transferencia' ? ', não disponível nesta unidade' : '') };
    }
    switch (hip) {
      case 'enxaqueca': return { para: ubs, urgencia: 'eletiva', motivo: 'enxaqueca; avaliar tratamento preventivo e uso de analgésico' +(tem(ctx, 'estrogenio') && op(ctx, 'aura') === 'sim' ? '; rever método com estrogênio, por aura' : '') };
      case 'salvas': return { para: 'Neurologia', urgencia: 'prioritária, em poucos dias', motivo: 'cefaleia em salvas; iniciar tratamento preventivo' };
      case 'virose_dengue': return { para: ubs, urgencia: dengue(ctx) ? (calcular('dengueB', ctx) === true ? 'prioritária, reavaliação diária' : 'prioritária, no dia em que a febre baixar ou no 5º dia') : 'eletiva', motivo: nome + (dengue(ctx) ? '; reavaliar sinais de alarme, hidratação e hemograma' : '; reavaliar se os sintomas persistirem') };
      case 'tensional': return { para: ubs, urgencia: liberado(ctx, hip, 'vhs') ? 'prioritária, nesta semana' : 'eletiva', motivo: 'cefaleia tensional; acompanhar uso de analgésico' + (liberado(ctx, hip, 'vhs') ? '; dor nova depois dos 50 anos, solicitar VHS e PCR' : '') + (paAlta(ctx) ? '; rever a pressão' : '') };
      case 'sinusite': return { para: ubs, urgencia: 'eletiva', motivo: 'rinossinusite aguda em tratamento; reavaliar a resposta' };
      case 'abuso_analgesico': return { para: ubs + ' ou neurologia', urgencia: 'prioritária, em 1 a 2 semanas', motivo: 'cefaleia por uso excessivo de analgésico; acompanhar a retirada e iniciar tratamento preventivo' };
      case 'neuralgia': return { para: 'Neurologia', urgencia: 'prioritária, em poucas semanas', motivo: nome + '; definir tratamento e necessidade de ressonância' };
      case 'trauma_craniano': return { para: ubs, urgencia: 'eletiva', motivo: nome + '; reavaliar se os sintomas persistirem' };
      default: return { para: ubs, urgencia: 'prioritária, em até 1 semana', motivo: 'cefaleia sem causa definida, com exame neurológico normal; reavaliar com diário da dor' + (paAlta(ctx) ? ' e rever a pressão' : '') };
    }
  }
  function central(ctx, hip, destino) {
    if (destino === 'alta' || destino === 'a_definir' || (destino === 'observacao' && emCasa(hip))) return {};
    var x = destinoDe(ctx, hip);
    return { vaga: destino === 'transferencia' ? 'emergência' : 'urgência', leito: x.leito, recurso: x.rec, internamento: '' };
  }
  function indicacao(ctx, hip) {
    var inicio = { trovoada: 'com pico em menos de 1 minuto, início às ' + VAZIO, horas: 'há horas', dias: 'há dias', semanas: 'há semanas' }[op(ctx, 'inicio')], l = ['cefaleia' + (inicio ? ' ' + inicio : '')], risco;
    var x = achadosEm(ctx, ['febre', 'nuca', 'consciencia', 'convulsao', 'forca', 'campo', 'marcha', 'pupila', 'olhos', 'visao', 'purpura', 'sincope', 'mandibula', 'temporal', 'deitado']);
    if (sim(ctx, 'trauma')) l.push('após trauma craniano');
    if (x) l.push(x);
    if (tem(ctx, 'anticoagulante')) l.push('em uso de anticoagulante');
    risco = [['cancer_ativo', 'câncer'], ['hiv', 'HIV'], ['imunossupressao', 'imunossupressão'], ['estrogenio', 'uso de estrogênio'], ['puerperio', 'puerpério'], ['tev_previo', 'trombose prévia']].filter(function (y) { return tem(ctx, y[0]); }).map(function (y) { return y[1]; });
    if (risco.length) l.push('antecedente de ' + risco.join(', '));
    if (hip === 'pre_eclampsia' || hip === 'emergencia_hipertensiva') l.push(ACHADOS.pa(ctx));
    if (hip && hip !== 'inespecifica') l.push('hipótese: ' + nomeHip(ctx, hip));
    return l.filter(Boolean).join('; ');
  }

  // ---------- orientações ----------
  var ALARME = 'Volte na hora ou ligue 192 se tiver: dor que chega ao máximo em segundos, fraqueza, boca torta, fala enrolada, confusão, desmaio, convulsão, perda de visão, ou febre com pescoço duro.';
  var DIAS = 'Use remédio para dor em menos de 10 dias por mês, somando todos. Acima disso, o próprio remédio passa a causar dor. Anote os dias em um caderno.';
  var AGUA = 'Beba líquido aos poucos, ao longo de todo o dia.';
  var orientacoes = {
    geral: ['Ainda não há receita para casa. Aguarde a reavaliação do médico.', 'Avise a equipe na hora se a dor piorar, se ficar com sono fora do comum, se vomitar ou se perceber fraqueza.'],
    transferencia: ['Você vai para um hospital com mais recursos. Não há receita para casa.', 'Avise na hora se a dor mudar, se sentir fraqueza, visão ruim ou muito sono.', 'Não tome remédio por conta própria. Não coma nem beba até o médico liberar.', 'Leve a lista dos remédios que usa, com o horário da última tomada.'],
    enxaqueca: [
      'Na enxaqueca, um nervo da cabeça inflama os vasos em volta do cérebro. Por isso a dor lateja e a luz incomoda.', 'Tome o remédio logo no começo da dor. Depois que ela fica forte, o comprimido funciona menos.', 'Fique em lugar escuro e quieto até passar.', DIAS,
      'Marque consulta na unidade de saúde se as crises se repetem no mês: existe remédio para prevenir.', 'Volte se a dor vier diferente das outras, se não passar com o remédio ou se vomitar tudo.', ALARME
    ],
    tensional: [
      'É uma dor ligada à tensão dos músculos da cabeça e do pescoço.', DIAS, 'Durma bem, faça pausas na tela e alongue o pescoço. Se a dor se repete no mês, marque consulta.',
      'Volte se a dor aumentar a cada dia, acordar você à noite, ou se a mandíbula cansar ao mastigar.', ALARME
    ],
    salvas: [
      'Esta dor vem em crises curtas, durante algumas semanas. O tratamento principal é prevenir.', 'Marque a consulta com o neurologista nos próximos dias.', 'Não beba álcool nesse período: ele dispara a crise.',
      'Volte se a crise passar de 3 horas, se a pálpebra continuar caída, ou se o olho ficar vermelho com a visão turva.', ALARME
    ],
    virose_dengue: [
      'A dor vem da febre e da reação do corpo ao vírus. Antibiótico não ajuda.', AGUA, 'Não tome AAS, ibuprofeno, diclofenaco, nimesulida nem outro anti-inflamatório.',
      'Volte se a dor de cabeça continuar forte quando a febre baixar, se vomitar tudo, se não conseguir beber ou se aparecer mancha roxa na pele.', ALARME
    ],
    sinusite: [
      'O nariz inchado prende a secreção, e a pressão dói no rosto. Quase sempre é vírus e melhora em cerca de uma semana.', 'Lave o nariz com o soro várias vezes ao dia. É o que mais ajuda.', AGUA, 'Não use gota que desentope o nariz por vários dias: ele passa a entupir por causa dela.',
      'Marque retorno se passar de 10 dias ou se piorar depois de ter melhorado.', 'Volte na hora se o olho ou a testa incharem, se enxergar dobrado, ou se a febre alta não ceder.', ALARME
    ],
    abuso_analgesico: [
      'O remédio que alivia hoje está trazendo a dor de amanhã. O tratamento é parar com ele.', 'Nos primeiros dias a dor pode piorar. Depois ela cede, em algumas semanas.', 'Se você usa tramadol, codeína, calmante ou remédio com barbitúrico todo dia, não pare de uma vez: siga o plano do médico.',
      'Não troque por outro analgésico. Depois desse período, use em menos de 10 dias por mês.', 'Marque consulta em 1 a 2 semanas para começar o remédio que previne a dor.', 'Volte se a dor aumentar a cada dia, piorar ao deitar ou vier com vômito.', ALARME
    ],
    neuralgia: [
      'É um nervo irritado, que dispara choques curtos. O analgésico comum ajuda pouco.', 'Marque a consulta com o neurologista nas próximas semanas.', 'Não arranque dente sem ter certeza de que a dor vem dele.',
      'Volte se o rosto ficar dormente, se aparecerem bolhas na pele, principalmente perto do olho, ou se não conseguir comer nem beber.', ALARME
    ],
    trauma_craniano: [
      'FOLHA PARA O ACOMPANHANTE. Nome de quem vai ficar as 24 horas: ' + VAZIO + '. Telefone: ' + VAZIO + '.', 'Hora da batida: ' + VAZIO + '. Hora da saída: ' + VAZIO + '.', 'O paciente não pode ficar sozinho nas primeiras 24 horas.',
      'Ele pode dormir. Confira se acorda e responde normalmente nos horários combinados com o médico: ' + VAZIO + '.', 'Volte na hora ou ligue 192 se ele: vomitar mais de uma vez, ficar difícil de acordar, falar coisas sem sentido, tiver dor que só aumenta, fraqueza, convulsão, visão dupla, ou sangue ou água saindo do nariz ou do ouvido.',
      'Não tome AAS nem anti-inflamatório no primeiro dia. Não beba álcool e não dirija nas primeiras 24 horas.', 'Descanse por 1 a 2 dias. Volte ao esporte só quando estiver sem nenhum sintoma.', 'Se a dor continuar ou voltar nas próximas semanas, procure atendimento: o sangramento pode ser lento.'
    ],
    inespecifica: [
      'Hoje não encontramos sinal de gravidade, mas a sua dor ainda não tem nome.', 'Marque consulta em até 1 semana. Anote dia, hora, quanto durou e o que tomou.', DIAS, 'Volte se a dor não passar com o remédio, se aumentar a cada dia ou se vomitar tudo.', ALARME
    ]
  };
  // Feito na unidade: [item da receita, nome, horas até a próxima dose]
  var PRIMEIRA_DOSE = { dipirona: ['dipirona', 'dipirona', 6], paracetamol: ['paracetamol', 'paracetamol', 6], metoclopramida: ['metoclopramida', 'metoclopramida', 8] };
  function ajustarOrientacoes(ctx, hip, u, l) {
    function antesDoFim(t) { l.splice(Math.max(l.length - 1, 0), 0, t); }
    if (hip === 'inespecifica' && (u.destino(ctx, hip) !== 'alta' || pendencias(ctx, hip).length)) l[0] = 'A causa da sua dor ainda não está definida e faltam dados para concluir.';
    if (algum(ctx, ['cardiopatia', 'drc'])) l = l.map(function (t) { return t === AGUA ? 'Beba líquidos na quantidade que o médico definir, por causa da sua doença do coração ou dos rins.' : t; });
    if (hip === 'virose_dengue' && dengue(ctx)) {
      l[0] = 'Pode ser dengue. O vírus não tem remédio próprio: o que trata é o líquido.';
      antesDoFim((calcular('dengueB', ctx) === true ? 'Volte todo dia para reavaliação, até 48 horas depois que a febre passar.' : 'Volte no dia em que a febre baixar. Se ela não baixar, volte no 5º dia.') + ' É nessa fase que a dengue pode piorar, mesmo parecendo melhora.');
      antesDoFim('Volte na hora se tiver dor forte na barriga, vômito que não para, sangramento, tontura ao levantar, muito sono ou pouca urina.');
    }
    if (hip === 'enxaqueca' && tem(ctx, 'estrogenio') && op(ctx, 'aura') === 'sim') antesDoFim('Você tem enxaqueca com aura e usa hormônio com estrogênio. Os dois juntos aumentam o risco de AVC: converse sobre trocar o método. Não fique sem proteção até a consulta.');
    if (hip === 'sinusite' && op(ctx, 'sinusite_10dias') === 'sim') {
      l = l.map(function (x) {
        if (/Quase sempre é vírus/.test(x)) { return 'O nariz inchado prende a secreção, e a pressão dói no rosto. Depois de 10 dias, costuma haver bactéria: por isso o antibiótico.'; }
        return /Marque retorno se passar de 10 dias/.test(x) ? 'Volte se não melhorar em 3 dias de antibiótico.' : x;
      });
    }
    if (op(ctx, 'imagem_combinada') === 'marcada') antesDoFim('Sua tomografia da cabeça está marcada para ' + VAZIO + ', em ' + VAZIO + '. Não falte, mesmo sem dor.');
    if (hip === 'tensional' && liberado(ctx, hip, 'vhs') && lab(ctx, 'vhs') === null) antesDoFim('Faça os exames de sangue pedidos nesta semana.');
    if (hip === 'sinusite' && naReceita(ctx, hip, 'amoxiclav')) antesDoFim('Tome o antibiótico até o fim, mesmo que melhore antes.');
    if (emCasa(hip) && paAlta(ctx)) antesDoFim('Sua pressão estava alta. Meça de novo na unidade de saúde nos próximos dias e não pare os remédios da pressão.');
    if (gestante(ctx) || puerpera(ctx)) antesDoFim('Volte na hora se a pressão for de 140 x 90 ou mais, se a visão embaçar ou se doer em cima, na barriga.');
    if (tem(ctx, 'diabetes') && algumFeito(ctx, ['dexametasona_enx'])) antesDoFim('Você recebeu corticoide, que aumenta o açúcar no sangue. Meça a glicemia em casa e volte se ficar muito alta.');
    ((ctx && ctx.feitos) || []).forEach(function (f) {
      var id = String((f && f.id) || '').replace(/^dado_/, ''), x = PRIMEIRA_DOSE[id];
      if (id === 'cetoprofeno' && naReceita(ctx, hip, 'ibuprofeno')) l.unshift('Você recebeu anti-inflamatório na unidade às ' + (f.hora || VAZIO) + '. Tome o primeiro comprimido de ibuprofeno só às ' + VAZIO + '.');
      if (x && naReceita(ctx, hip, x[0])) l.unshift('Você recebeu ' + x[1] + ' na unidade às ' + (f.hora || VAZIO) + '. Se precisar de novo, espere ' + x[2] + ' horas.');
    });
    return l;
  }

  // ---------- resultados: o nome da tela é explicativo ----------
  // plaquetas, hematocrito, vhs e sodio ficam com o id original: o destino do capítulo lê esses valores
  var NOME_LAB = {
    lcr_pressao: ['Pressão de abertura do líquor', ' cmH2O'], lcr_celulas: ['Leucócitos no líquor', '/mm³'], lcr_acucar: ['Glicose no líquor', ' mg/dL'], lcr_proteina: ['Proteína no líquor', ' mg/dL'], lcr_hemacias: ['Hemácias no último tubo do líquor', '/mm³'],
    proteinuria_relacao: ['Relação proteína/creatinina urinária', ' mg/mg'], lcr_xantocromia: ['Xantocromia', 'ausente', 'presente'], cripto_antigeno: ['Pesquisa de criptococo', 'negativa', 'positiva']
  };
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

  // Sinal de alarme com o achado deste paciente, no lugar do texto genérico da tela
  var ALARMES = {
    rf_meningite: ['Suspeita de meningite ou encefalite', ['febre', 'nuca', 'consciencia', 'convulsao', 'forca', 'campo', 'marcha', 'purpura']],
    rf_sepse: ['Febre com má perfusão', ['febre', 'pas', 'perfusao']],
    rf_perfusao: ['Má perfusão', ['pas', 'perfusao']],
    rf_hsa: ['Suspeita de hemorragia subaracnóidea', ['trovoada', 'sincope', 'nuca']],
    rf_avc: ['Déficit neurológico agudo', DEFICIT],
    rf_hipertensiva: ['Pressão muito elevada com sintoma neurológico', ['pa', 'consciencia', 'convulsao', 'visao']],
    rf_tvc: ['Suspeita de trombose venosa cerebral', ['deitado', 'convulsao', 'olhos', 'forca', 'campo', 'marcha', 'visao', 'consciencia']],
    rf_disseccao: ['Suspeita de dissecção arterial cervical', ['pupila', 'forca', 'campo', 'marcha']],
    rf_arterite: ['Suspeita de arterite temporal', ['mandibula', 'temporal', 'visao']],
    rf_glaucoma: ['Suspeita de glaucoma agudo', ['olhoVermelho', 'visao', 'pupila']],
    rf_hic: ['Sinais de hipertensão intracraniana', ['deitado', 'olhos', 'forca', 'campo', 'marcha', 'convulsao', 'visao', 'consciencia']],
    rf_consciencia: ['Alteração da consciência associada à cefaleia', []],
    rf_convulsao: ['Convulsão associada à cefaleia', []],
    rf_sinusite: ['Rinossinusite com alteração ocular', ['olhoVermelho', 'olhos']]
  };
  function alarme(ctx, x) {
    var id = typeof x === 'string' ? x : x && x.id, y = Object.assign({}, typeof x === 'string' ? { id: x } : x), k = ALARMES[id], m, a;
    if (id === 'rf_pre_eclampsia') y.texto = 'Pressão arterial elevada ' + (gestante(ctx) ? 'na gestação' : 'no puerpério') + ', com cefaleia';
    if (id === 'rf_trauma') { a = itensDe('tcItens', ctx).join(', '); y.texto = 'Trauma com indicação de tomografia' + (a ? ': ' + a : ''); }
    if (id === 'rf_dengue') { a = itensDe('dengueAlarme', ctx).join(', '); y.texto = 'Suspeita de dengue com sinal de alarme' + (a ? ': ' + a : ''); }
    if (k) {
      m = alerta(ctx, id) ? ctx : momentos(ctx).filter(function (z) { return alerta(z, id); })[0] || ctx;
      a = achados(m, k[1]);
      y.texto = k[0] + (a ? ': ' + a : '');
    }
    return y;
  }
  // Ponto em aberto não é sinal de alarme: sai na linha do que falta
  function emAberto(id) { var f = achar('redflags', id); return !!(f && f.duvida); }

  function preparar(f, tipo) {
    return function (ctx, conclusao, opcoes) {
      ctx = ctx || {};
      var c = Object.assign({}, conclusao), hip = c.principal || null, r = Object.assign({}, parte(ctx, 'r')), l = Object.assign({}, parte(ctx, 'lab')), tirar = '', novo, res, meus, falta;
      if (tem(ctx, 'alergia_aas')) r.alergia_aas_marcada = 'sim';   // só para a linha de alergias
      // Recurso da unidade não é história: a punção sai nos dados do caso
      if (r.puncao) tirar = soapDe('puncao', r.puncao);
      Object.keys(NOME_LAB).forEach(function (id) {
        var v = num(l[id]), k = NOME_LAB[id];
        if (v !== null) l[k[0]] = k.length > 2 ? k[v > 0 ? 2 : 1] : br(v) + k[1];
        delete l[id];
      });
      novo = Object.assign({}, ctx, { r: r, lab: l, feitos: renomear(ctx.feitos) });
      meus = dados(novo, hip);
      falta = pendencias(novo, hip);
      falta = falta.length ? 'Investigação em aberto. Falta: ' + falta.join('; ') + '.' : '';

      // Diferencial precisa caber no caso; "baixo risco" não é diferencial
      c.ranking = (Array.isArray(c.ranking) ? c.ranking : []).filter(function (x) {
        var q = x && achar('hipoteses', x.id);
        if (!q || x.id === 'inespecifica' || (q.sexo === 'F' && homem(novo))) return false;
        try { return typeof q.cabe !== 'function' || !!q.cabe(novo); } catch (e) { return true; }
      });
      c.redflags = (Array.isArray(c.redflags) ? c.redflags : []).filter(function (x) { return !emAberto(typeof x === 'string' ? x : x && x.id); }).map(function (x) { return alarme(novo, x); });

      function limpo(t) { return tirar ? t.replace(tirar + '. ', '') : t; }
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
  var LCR = 'Líquor com pressão de abertura, citologia, glicose, proteína, Gram e cultura';
  var NOME_PEDIDO = {
    tc_cranio: 'Tomografia de crânio sem contraste', tc_contraste: 'Tomografia de crânio sem e com contraste', tc_combinada: 'Tomografia de crânio', angio_tc: 'Angiotomografia de crânio e pescoço', angio_tc_depois: 'Angiotomografia de crânio e pescoço',
    venografia: 'Venografia cerebral por tomografia ou ressonância', puncao_meningite: LCR, puncao_duvida: LCR, puncao_hsa: 'Líquor com hemácias no último tubo e pesquisa de xantocromia', puncao_defesa_baixa: LCR + ', com antígeno de criptococo',
    hemograma: 'Hemograma com plaquetas', hemograma_dengue_a: 'Hemograma com plaquetas', dengue_especifico: 'Dengue: NS1 até o 5º dia de sintomas, IgM a partir do 6º', hemocultura: 'Hemocultura, 2 amostras', coagulograma: 'Coagulograma com INR',
    proteina_urina: 'Relação proteína/creatinina urinária', carboxihemoglobina: 'Carboxi-hemoglobina'
  };
  function pedidoSemRepetir(f) {
    return function (ctx, ids, conclusao) {
      // O "se" de cefaleia-exames.js esconde o que já tem resultado; aqui vale para o exame que ficou marcado antes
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
    semHipotese: 'Cefaleia a esclarecer',
    consulta: function (ctx) { return 'cefaleia' + (op(ctx, 'trauma') === 'sim' ? ' após trauma craniano' : ''); },
    frases: frases,
    sintomas: { confusao: 'confusão mental', vomito_persistente: 'vômitos persistentes' },
    // Só pergunta que não é essencial pode vir pronta
    tipico: {},
    contradizTipico: function (ctx, hip, id) { return id === 'aura' && tem(ctx, 'estrogenio'); },   // com estrogênio, a aura muda a conduta: perguntar
    ajustarHipotese: function (ctx, hip) { return ajustar(ctx, hip); },
    alergias: { alergia_aas_marcada: { sim: 'AAS, dipirona ou anti-inflamatório, substância ' + VAZIO }, alergia_betalactamico: { sim: 'betalactâmico, com reação grave', nao: 'nega reação grave a betalactâmico' } },
    // Frase vazia: a alergia sai só na linha de alergias, não entre os eventos prévios
    episodio: { alergia_aas: ' ', puerperio: 'Parto nas últimas 6 semanas', cocaina: 'Refere uso de cocaína ou estimulante' },
    conflitos: [
      { r: ['febre'], quando: function (ctx, u) { return u.resposta(ctx, 'febre') === 'nao' && u.houveFebre(ctx); }, motivo: 'negou febre, mas a temperatura medida está elevada' },
      briga('fraqueza_fala', 'nao', 'forca_face_fala', 'alterado', 'negou déficit, mas o exame está alterado'),
      briga('fraqueza_fala', 'sim', 'forca_face_fala', 'normal', 'refere déficit, mas o exame está normal: descrever se foi transitório'),
      briga('confusao', 'nao', 'consciencia', 'alterado', 'negou confusão, mas o exame mostra alteração'),
      briga('confusao', 'sim', 'consciencia', 'normal', 'refere confusão, mas está alerta no exame: descrever se foi transitória'),
      briga('olho_vermelho', 'sim', 'olho_exame', 'normal', 'refere olho vermelho, mas o exame não mostra hiperemia'),
      briga('olho_vermelho', 'nao', 'olho_exame', 'alterado', 'negou olho vermelho, mas o exame mostra hiperemia'),
      { e: ['consciencia'], quando: function (ctx, u) { var g = sv(ctx, 'glasgow'); return u.achado(ctx, 'consciencia') === 'normal' && g !== null && g < 15; }, motivo: 'alerta no exame, com Glasgow abaixo de 15' }
    ],
    sistemas: {
      'Estado geral': ['estado_geral'],
      'Neurológico': ['consciencia', 'forca_face_fala', 'pupilas', 'movimento_olhos', 'campo_visual', 'marcha_equilibrio', 'rigidez_nuca', 'reflexo_patelar'],
      ACV: ['ausculta_cardiaca', 'perfusao', 'perfusao_basico'],
      AR: ['ausculta_pulmonar'],
      Abdome: ['abdome'],
      Oroscopia: ['mucosas'],
      Pele: ['petequias', 'prova_laco', 'pele'],
      MMII: ['mmii'],
      'Crânio, face e olhos': ['couro_cabeludo', 'arteria_temporal', 'olho_exame', 'seios_face'],
      'Região cervical': ['musculatura_cervical']
    },
    exameExtra: ['ausculta_cardiaca', 'ausculta_pulmonar', 'abdome', 'mucosas', 'pele', 'mmii', 'perfusao_basico'],
    exameIndependente: true,
    exameTipico: exameTipico,
    exameGravidade: ['estado_geral', 'consciencia', 'forca_face_fala', 'pupilas', 'rigidez_nuca', 'marcha_equilibrio'],
    rotulos: {
      consciencia: 'nível de consciência', rigidez_nuca: 'rigidez de nuca', pupilas: 'pupilas e pálpebras', movimento_olhos: 'motilidade ocular', campo_visual: 'campo visual',
      petequias: 'pesquisa de petéquias', prova_laco: 'prova do laço', arteria_temporal: 'artérias temporais', olho_exame: 'exame dos olhos', seios_face: 'seios da face', musculatura_cervical: 'musculatura cervical', couro_cabeludo: 'exame do crânio', reflexo_patelar: 'reflexo patelar',
      us_nervo_optico: 'bainha do nervo óptico ao ultrassom', ausculta_cardiaca: 'ausculta cardíaca', mucosas: 'oroscopia', pele: 'restante da pele', mmii: 'membros inferiores', Idade: 'idade', Sexo: 'sexo'
    },
    plano: plano,
    vigiar: 'Glasgow, pupilas, força, PA e dor',
    retorno: function (ctx, hip) {
      var comum = 'dor súbita e intensa, déficit neurológico, confusão, convulsão, perda visual ou febre com rigidez de nuca';
      switch (hip) {
        case 'enxaqueca': return 'Retorno se a dor não ceder com a receita ou mudar de padrão; imediato se houver ' + comum;
        case 'virose_dengue': return (dengue(ctx) ? (calcular('dengueB', ctx) === true ? 'Retorno diário até 48 horas após o fim da febre' : 'Retorno no dia da queda da febre ou no 5º dia') + '; imediato se houver dor abdominal intensa, vômitos persistentes, sangramento, tontura ao levantar, ' : 'Retorno imediato se houver vômitos persistentes, petéquias, ') + comum;
        case 'sinusite': return (op(ctx, 'sinusite_10dias') === 'sim' ? 'Retorno se não melhorar em 3 dias de antimicrobiano (prazo: regra do app); imediato' : 'Retorno se passar de 10 dias ou piorar após melhora; imediato') + ' se houver edema periorbitário, diplopia, edema frontal, ' + comum;
        case 'trauma_craniano': return 'Retorno imediato nas primeiras 24 horas ou depois, se houver vômitos repetidos, sonolência, cefaleia progressiva, déficit neurológico, convulsão ou saída de líquido pelo nariz ou ouvido';
        case 'inespecifica': return 'Consulta em até 1 semana; retorno imediato se houver ' + comum;
        default: return 'Retorno imediato se houver ' + comum;
      }
    },
    feitos: feitos,
    // O resumo de choque só entra se houve hipotensão, volume ou vasopressor
    resumo: function () { return false; },
    receita: receita,
    semReceita: function (ctx, hip, u) {
      var destino;
      if (!hip) return 'Sem receita para casa: a hipótese ainda não foi definida.';
      destino = u.destino(ctx, hip);
      if (destino === 'transferencia') return 'Sem receita para casa: o destino é transferência.';
      if (hip === 'salvas') return 'Sem remédio para casa: comprimido não age a tempo na crise. O preventivo é com a neurologia.';
      if (hip === 'neuralgia') return 'Sem receita pronta: a dose da carbamazepina não está confirmada no app. Definir com a neurologia.';
      if (em(hip, COM_RECEITA)) return destino === 'alta' ? '' : 'Sem receita para casa por enquanto: só se a alta for liberada.';
      return 'Sem receita para casa: esta hipótese precisa de avaliação no hospital.';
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
