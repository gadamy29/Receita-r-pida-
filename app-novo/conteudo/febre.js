window.RR = window.RR || {}; RR.queixas = RR.queixas || {}; RR.exames = RR.exames || {}; RR.documentos = RR.documentos || {};

/* Febre e dengue no adulto. Conteúdo clínico, sem tela.
   Todas as doses estão "a conferir". "não confirmado" = não achei na fonte que consegui abrir.
   "Regra do app" = escolha nossa, sem diretriz. O campo fonte traz um id de fontes.
   Aqui a febre já é a queixa: vale a febre relatada, mesmo com Tax normal agora. */
(function () {
  'use strict';
  var ID = 'febre';

  // ---------- Leitura segura do ctx: ausente nunca vira "não" nem "normal" ----------
  function parte(ctx, k) { return (ctx && ctx[k]) || {}; }
  function sim(ctx, id) { return parte(ctx, 'r')[id] === 'sim'; }
  function nao(ctx, id) { return parte(ctx, 'r')[id] === 'nao'; }
  function op(ctx, id, v) { return parte(ctx, 'r')[id] === v; }
  function respondida(ctx, id) { return !!parte(ctx, 'r')[id]; }
  function tem(ctx, id) { return parte(ctx, 'c')[id] === true; }
  function algumDe(ctx, ids) { return ids.some(function (k) { return tem(ctx, k); }); }
  function alterado(ctx, id) { return parte(ctx, 'e')[id] === 'alterado'; }
  function normal(ctx, id) { return parte(ctx, 'e')[id] === 'normal'; }
  function examinado(ctx, id) { return normal(ctx, id) || alterado(ctx, id); }
  function numero(v) { return typeof v === 'number' && isFinite(v) ? v : null; }
  function sv(ctx, k) { return numero(parte(ctx, 'sv')[k]); }
  function lab(ctx, k) {
    var v = parte(ctx, 'lab')[k], n;
    if (typeof v === 'number') { return numero(v); }
    if (typeof v !== 'string' || !v.trim()) { return null; }
    n = Number(v.replace(',', '.'));
    return isFinite(n) ? n : null;
  }
  function labAcima(ctx, k, corte) { var v = lab(ctx, k); return v !== null && v > corte; }
  function labAbaixo(ctx, k, corte) { var v = lab(ctx, k); return v !== null && v < corte; }
  function abaixo(ctx, k, corte) { var v = sv(ctx, k); return v !== null && v < corte; }
  function acima(ctx, k, corte) { var v = sv(ctx, k); return v !== null && v > corte; }
  function idade(ctx) { return numero(parte(ctx, 'pac').idade); }
  function anos(ctx, n) { var i = idade(ctx); return i !== null && i >= n; }
  function homem(ctx) { return parte(ctx, 'pac').sexo === 'M'; }
  function mulher(ctx) { return parte(ctx, 'pac').sexo === 'F'; }
  function gestante(ctx) { return (parte(ctx, 'pac').gestante === true || op(ctx, 'teste_gravidez', 'positivo')) && !homem(ctx); }
  // Teste de gravidez só quando muda o remédio (ciprofloxacino, doxiciclina, antimalárico).
  function precisaTesteGravidez(ctx) { return mulher(ctx) && parte(ctx, 'pac').gestante !== true && !tem(ctx, 'puerperio') && anos(ctx, 12) && !anos(ctx, 51) && (rim(ctx) || maculosa(ctx) || lepto(ctx) || malaria(ctx)); }
  function fez(ctx, ids) { return (ctx.feitos || []).some(function (f) { return f && ids.indexOf(String(f.id || '').replace(/^dado_/, '')) >= 0; }); }
  function amamenta(ctx) { return parte(ctx, 'pac').amamentando === true && !homem(ctx); }
  function puerpera(ctx) { return (tem(ctx, 'puerperio') || sim(ctx, 'parto_6sem')) && !homem(ctx); }
  function peso(ctx) { var p = numero(parte(ctx, 'pac').peso); return p !== null && p > 0 && p <= 300 ? p : null; }
  function fixa(t) { return function () { return t; }; }
  function br(n, casas) { var f = Math.pow(10, casas); return String(Math.round(n * f) / f).replace('.', ','); }

  // ---------- Reavaliação: o risco usa o pior momento ----------
  function medidas(ctx) { return ctx && Array.isArray(ctx.medidas) ? ctx.medidas.filter(Boolean) : []; }
  function momentos(ctx) {
    var agora = parte(ctx, 'r'), fixas = {};
    // Resposta que vale para o caso todo: exame que saiu depois, vacina lembrada depois.
    ['glasgow_habitual', 'teste_malaria', 'tomou_vacina_amarela'].forEach(function (k) { if (agora[k]) { fixas[k] = agora[k]; } });
    return [ctx || {}].concat(medidas(ctx).map(function (m) {
      return Object.assign({}, ctx, { sv: m.sv || {}, e: m.e || {}, r: Object.assign({}, m.r || agora, fixas), c: m.c || parte(ctx, 'c') });
    }));
  }
  function emAlgumMomento(ctx, fn) { return momentos(ctx).some(function (c) { return !!fn(c); }); }

  // ---------- Gravidade ----------
  function pam(ctx) { var s = sv(ctx, 'pas'), d = sv(ctx, 'pad'); return s === null || d === null ? null : (s + 2 * d) / 3; }
  function pressaoBaixa(ctx) { var m = pam(ctx); return abaixo(ctx, 'pas', 90) || (m !== null && m < 65); }
  // PAM baixa sozinha, em jovem com perfusão e consciência examinadas e normais: medir de novo antes de chamar de choque (regra do app).
  function paIsolada(ctx) {
    return pressaoBaixa(ctx) && !abaixo(ctx, 'pas', 90) && normal(ctx, 'perfusao') && normal(ctx, 'consciencia') && !consciencia(ctx) && !anos(ctx, 60) && !tem(ctx, 'has') && !gestante(ctx) && !puerpera(ctx) &&
      sv(ctx, 'fc') !== null && !acima(ctx, 'fc', 100) && !convergente(ctx);
  }
  function hipotenso(ctx) { return pressaoBaixa(ctx) && !paIsolada(ctx); }
  function malPerfundido(ctx) { return hipotenso(ctx) || alterado(ctx, 'perfusao'); }
  function convergente(ctx) { var s = sv(ctx, 'pas'), d = sv(ctx, 'pad'); return s !== null && d !== null && s - d <= 20; }
  function consciencia(ctx) { return (alterado(ctx, 'consciencia') || abaixo(ctx, 'glasgow', 15) || sim(ctx, 'confusao')) && !sim(ctx, 'glasgow_habitual'); }
  function imuno(ctx) { return algumDe(ctx, ['imunossupressao', 'hiv', 'corticoide_cronico', 'esplenectomia', 'cancer_ativo', 'quimio_recente', 'doenca_hematologica']) || sim(ctx, 'fez_quimio'); }
  function quimio(ctx) { return tem(ctx, 'quimio_recente') || sim(ctx, 'fez_quimio'); }
  function respiraMedido(ctx) { return alterado(ctx, 'esforco_resp') || abaixo(ctx, 'spo2', 94) || acima(ctx, 'fr', 24) || alterado(ctx, 'us_liquido') && sim(ctx, 'falta_ar'); }
  function hivControlado(ctx) { return sim(ctx, 'hiv_controlado'); }
  function defesaBaixa(ctx) { return algumDe(ctx, ['imunossupressao', 'esplenectomia', 'cancer_ativo', 'quimio_recente', 'doenca_hematologica', 'corticoide_cronico']) || sim(ctx, 'fez_quimio') || (tem(ctx, 'hiv') && !hivControlado(ctx)); }
  function respira(ctx) { return sim(ctx, 'falta_ar') || alterado(ctx, 'esforco_resp') || abaixo(ctx, 'spo2', 94) || acima(ctx, 'fr', 24); }
  function curta(ctx) { return op(ctx, 'inicio', 'ate_2_dias') || op(ctx, 'inicio', 'de_3_a_7_dias'); }
  function prolongada(ctx) { return op(ctx, 'inicio', 'mais_21_dias'); }
  function amarelo(ctx) { return sim(ctx, 'ictericia_urina') || alterado(ctx, 'ictericia') || labAcima(ctx, 'bilirrubina_total', 2); }
  function perna(ctx) { return sim(ctx, 'panturrilha') || alterado(ctx, 'panturrilha_exame'); }
  function mancha(ctx) { return sim(ctx, 'exantema') || alterado(ctx, 'exantema_exame') || alterado(ctx, 'exantema_palmas'); }
  function moido(ctx) { return sim(ctx, 'corpo_dolorido') || sim(ctx, 'dor_articular'); }
  function cabeca(ctx) { return sim(ctx, 'cefaleia') || sim(ctx, 'dor_retro_orbital'); }
  function resfriado(ctx) { return sim(ctx, 'tosse') && sim(ctx, 'coriza'); }

  // ---------- Focos ----------
  function pneumonia(ctx) { return alterado(ctx, 'ausculta_pulmonar'); }
  function abscesso(ctx) { return sim(ctx, 'trismo_babando'); }
  function faringo(ctx) { return abscesso(ctx) || (sim(ctx, 'dor_garganta') && alterado(ctx, 'orofaringe')); }
  function rim(ctx) { return alterado(ctx, 'giordano') || sim(ctx, 'disuria'); }
  function pele(ctx) { return alterado(ctx, 'pele_membros') || sim(ctx, 'pele_vermelha') && !normal(ctx, 'pele_membros') || necrotizante(ctx); }
  function necrotizante(ctx) { return alterado(ctx, 'pele_necrose') || (sim(ctx, 'dor_despropor') && (sim(ctx, 'pele_vermelha') || alterado(ctx, 'pele_membros'))); }
  function pelve(ctx) { return mulher(ctx) && !puerpera(ctx) && sim(ctx, 'corrimento_loquios') && (sim(ctx, 'dor_abdominal') || alterado(ctx, 'abdome')); }
  function barriga(ctx) { return (alterado(ctx, 'abdome') && !puerperal(ctx)) || pelve(ctx) || (amarelo(ctx) && sim(ctx, 'dor_abdominal') && !exposto(ctx)); }
  function puerperal(ctx) { return puerpera(ctx) && (alterado(ctx, 'utero_loquios') || sim(ctx, 'corrimento_loquios')); }
  function artriteSeptica(ctx) { return sim(ctx, 'uma_junta') && !normal(ctx, 'articulacoes'); }
  function exposto(ctx) { return sim(ctx, 'enchente_rato') || sim(ctx, 'carrapato_mata') || sim(ctx, 'viagem_malaria'); }
  function focoClaro(ctx) { return pneumonia(ctx) || focoSemPulmao(ctx); }
  // Leptospirose, maculosa e hantavirose pegam o pulmão: ausculta alterada não as afasta.
  function focoSemPulmao(ctx) { return faringo(ctx) || rim(ctx) || pele(ctx) || barriga(ctx) || puerperal(ctx) || artriteSeptica(ctx); }

  // ---------- Gripe e covid ----------
  function gripal(ctx) {
    if (tem(ctx, 'cateter') && sim(ctx, 'calafrio_forte')) { return false; }   // calafrio com cateter: o cateter vem primeiro
    return curta(ctx) && !pneumonia(ctx) && !faringo(ctx) && ((sim(ctx, 'tosse') && (sim(ctx, 'coriza') || sim(ctx, 'dor_garganta') || sim(ctx, 'contato_doente') || moido(ctx) || sim(ctx, 'cefaleia'))) ||
      (sim(ctx, 'dor_garganta') && (moido(ctx) || sim(ctx, 'cefaleia')) && !mancha(ctx)));
  }
  function srag(ctx) { return gripal(ctx) && (sim(ctx, 'falta_ar') || alterado(ctx, 'esforco_resp') || abaixo(ctx, 'spo2', tem(ctx, 'dpoc') ? 88 : 95) || acima(ctx, 'fr', 29)); }
  function riscoGripe(ctx) {
    var L = [['asma', 'asma'], ['dpoc', 'DPOC'], ['cardiopatia', 'doença do coração'], ['diabetes', 'diabetes'], ['drc', 'doença renal'], ['dialise', 'diálise'], ['hepatopatia', 'doença do fígado'], ['imunossupressao', 'imunossupressão'], ['hiv', 'HIV'], ['corticoide_cronico', 'corticoide'], ['cancer_ativo', 'câncer'], ['doenca_hematologica', 'doença do sangue'], ['obesidade', 'obesidade'], ['doenca_neuro', 'doença neurológica']]
      .filter(function (x) { return tem(ctx, x[0]); }).map(function (x) { return x[1]; });
    if (gestante(ctx)) { L.unshift('gestação'); }
    if (puerpera(ctx)) { L.unshift('puerpério'); }
    if (anos(ctx, 60)) { L.push('60 anos ou mais'); }
    return L;
  }

  // ---------- Dengue: Ministério da Saúde, 2024 ----------
  function dengueItens(ctx) {
    var L = [];
    function i(cond, t) { if (cond) { L.push(t); } }
    i(sim(ctx, 'vomito') || sim(ctx, 'vomito_persistente'), 'náusea ou vômito');
    i(mancha(ctx), 'exantema');
    i(moido(ctx), 'dor no corpo ou nas juntas');
    i(cabeca(ctx), 'cefaleia ou dor atrás dos olhos');
    i(alterado(ctx, 'petequias'), 'petéquias');
    i(alterado(ctx, 'prova_laco'), 'prova do laço positiva');
    i(labAbaixo(ctx, 'leucocitos', 4000), 'leucócitos baixos');
    return L;
  }
  function dengueSuspeita(ctx) { return curta(ctx) && dengueItens(ctx).length >= 2; }
  // Quem assoa sangue no resfriado não tem sangramento de dengue por isso.
  function sinalPele(ctx) { return mancha(ctx) || alterado(ctx, 'petequias') || alterado(ctx, 'prova_laco') || (sim(ctx, 'sangramento') && !sim(ctx, 'coriza')) || sim(ctx, 'sangramento_grave'); }
  // Sinal que tosse não explica: plasma saindo do vaso.
  function vazamento(ctx) { return hematocritoAlto(ctx) || alterado(ctx, 'us_liquido') || (!sim(ctx, 'coriza') && (convergente(ctx) || sim(ctx, 'vomito_persistente') || sim(ctx, 'dor_abdominal') || alterado(ctx, 'figado') || op(ctx, 'febre_passou', 'baixou_pior'))); }
  function dengue(ctx) { return dengueSuspeita(ctx) && !focoClaro(ctx) && (!gripal(ctx) || sinalPele(ctx) || vazamento(ctx)); }
  // Acima da faixa do Ministério (mulher 42 mais ou menos 6; homem 46 mais ou menos 7): sinal de alarme. No limite: hidratar e repetir em 2 horas.
  function hematocritoAlto(ctx) { return labAcima(ctx, 'hematocrito', homem(ctx) ? 53 : 48); }
  function hematocritoLimite(ctx) { return labAcima(ctx, 'hematocrito', homem(ctx) ? 50 : 44) && !hematocritoAlto(ctx); }
  function dengueAlarme(ctx) {
    var L = [];
    function i(cond, t) { if (cond) { L.push(t); } }
    if (!dengue(ctx)) { return L; }
    i(sim(ctx, 'dor_abdominal'), 'dor abdominal intensa e contínua');
    i(sim(ctx, 'vomito_persistente'), 'vômitos persistentes');
    i(alterado(ctx, 'us_liquido'), 'líquido na barriga ou na pleura');
    i(sim(ctx, 'tontura_levantar'), 'tontura ou desmaio ao levantar');
    i(alterado(ctx, 'figado'), 'fígado a mais de 2 cm do rebordo');
    i(sim(ctx, 'sangramento'), 'sangramento de mucosa');
    i(consciencia(ctx), 'sonolência ou confusão');
    i(hematocritoAlto(ctx), 'hematócrito alto');
    return L;
  }
  function dengueGrave(ctx) {
    var L = [];
    function i(cond, t) { if (cond) { L.push(t); } }
    if (!dengue(ctx)) { return L; }
    i(pressaoBaixa(ctx), 'pressão baixa');
    i(alterado(ctx, 'perfusao'), 'enchimento capilar lento');
    i(convergente(ctx), 'máxima e mínima próximas');
    i(sim(ctx, 'sangramento_grave'), 'sangramento volumoso');
    i(respiraMedido(ctx), 'dificuldade para respirar');
    i(labAcima(ctx, 'tgo', 999) || labAcima(ctx, 'tgp', 999), 'TGO ou TGP de 1.000 ou mais');
    i(labAcima(ctx, 'creatinina', 2) && !algumDe(ctx, ['drc', 'dialise']), 'creatinina acima de 2,0');
    i(labAcima(ctx, 'lactato', 2) && !labAcima(ctx, 'lactato', 20), 'lactato acima de 2');
    return L;
  }
  // Grupo D com choque ou sangramento grande pede expansão. Órgão lesado sem choque: soro como no grupo C.
  function dengueChoque(ctx) { return dengueGrave(ctx).length > 0 && (pressaoBaixa(ctx) || alterado(ctx, 'perfusao') || convergente(ctx) || sim(ctx, 'sangramento_grave')); }
  function condicaoB(ctx) {
    var L = [['has', 'hipertensão'], ['diabetes', 'diabetes'], ['dpoc', 'DPOC'], ['asma', 'asma'], ['cardiopatia', 'doença do coração'], ['doenca_hematologica', 'doença do sangue'], ['drc', 'doença renal'], ['dialise', 'diálise'], ['ulcera_previa', 'úlcera'], ['hepatopatia', 'doença do fígado'], ['imunossupressao', 'imunossupressão'], ['hiv', 'HIV'], ['corticoide_cronico', 'corticoide'], ['cancer_ativo', 'câncer'], ['anticoagulante', 'anticoagulante'], ['antiagregante', 'AAS ou clopidogrel'], ['obesidade', 'obesidade']]
      .filter(function (x) { return tem(ctx, x[0]); }).map(function (x) { return x[1]; });
    if (gestante(ctx)) { L.unshift('gestação'); }
    if (puerpera(ctx)) { L.unshift('puerpério'); }
    if (anos(ctx, 65)) { L.push('65 anos ou mais'); }
    if (sim(ctx, 'figado_doente')) { L.push('fígado ou álcool'); }
    if (alterado(ctx, 'petequias') || alterado(ctx, 'prova_laco')) { L.push('sangramento de pele'); }
    if (nao(ctx, 'apoio_casa')) { L.push('sem ninguém em casa'); }
    if (labAbaixo(ctx, 'plaquetas', 100000)) { L.push('plaquetas abaixo de 100.000'); }
    if (hematocritoLimite(ctx)) { L.push('hematócrito no limite'); }
    return L;
  }
  function grupoDengue(ctx) {
    if (!dengueSuspeita(ctx)) { return null; }
    if (dengueGrave(ctx).length) { return 'D'; }
    if (dengueAlarme(ctx).length) { return 'C'; }
    return condicaoB(ctx).length ? 'B' : 'A';
  }
  function hemogramaVisto(ctx) { return lab(ctx, 'plaquetas') !== null && lab(ctx, 'hematocrito') !== null; }
  function chik(ctx) {
    return curta(ctx) && sim(ctx, 'dor_articular') && alterado(ctx, 'articulacoes') && !artriteSeptica(ctx) && !focoClaro(ctx) && !dengueAlarme(ctx).length && !dengueGrave(ctx).length;
  }

  // ---------- Exposição ----------
  function lepto(ctx) {
    if (prolongada(ctx)) { return false; }
    if (sim(ctx, 'enchente_rato')) { return amarelo(ctx) || perna(ctx) || ((moido(ctx) || cabeca(ctx)) && !resfriado(ctx) && !focoSemPulmao(ctx)); }
    // Sem exposição lembrada: olho amarelo com panturrilha, rim ou sangramento ainda é leptospirose até afastar.
    if (sim(ctx, 'panturrilha') && alterado(ctx, 'panturrilha_exame') && moido(ctx) && !resfriado(ctx) && !focoClaro(ctx) && !nao(ctx, 'enchente_rato')) { return true; }
    return amarelo(ctx) && (perna(ctx) || sim(ctx, 'urina_pouca') || sim(ctx, 'sangramento'));
  }
  function leptoAlerta(ctx) {
    var L = [];
    function i(cond, t) { if (cond) { L.push(t); } }
    if (!lepto(ctx)) { return L; }
    i(respira(ctx) || pneumonia(ctx) || (sim(ctx, 'tosse') && !sim(ctx, 'coriza')), 'tosse, falta de ar, respiração rápida ou ausculta alterada');
    i(sim(ctx, 'urina_pouca') || labAcima(ctx, 'creatinina', 1.5), 'urina pouca ou creatinina alta');
    i(sim(ctx, 'sangramento') || sim(ctx, 'sangramento_grave') || alterado(ctx, 'petequias'), 'sangramento');
    i(malPerfundido(ctx), 'pressão baixa');
    i(consciencia(ctx), 'consciência alterada');
    i(sim(ctx, 'vomito_persistente'), 'vômitos frequentes');
    i(amarelo(ctx), 'icterícia');
    i(labAbaixo(ctx, 'plaquetas', 100000), 'plaquetas abaixo de 100.000 (corte: regra do app)');
    return L;
  }
  function maculosa(ctx) {
    if (prolongada(ctx)) { return false; }
    if (sim(ctx, 'carrapato_mata')) {
      if (alterado(ctx, 'exantema_palmas') || alterado(ctx, 'petequias') || mancha(ctx)) { return true; }
      if (resfriado(ctx) || focoSemPulmao(ctx)) { return false; }
      // Só andou no mato: dor de cabeça e no corpo. Viu o carrapato, ou ainda não respondeu: basta um dos dois.
      return nao(ctx, 'viu_carrapato') ? moido(ctx) && cabeca(ctx) : moido(ctx) || cabeca(ctx);
    }
    // Não lembrar do carrapato não afasta: mancha em palma ou punho basta.
    return alterado(ctx, 'exantema_palmas') && (moido(ctx) || cabeca(ctx));
  }
  function maculosaGrave(ctx) {
    return maculosa(ctx) && (consciencia(ctx) || malPerfundido(ctx) || respira(ctx) || sim(ctx, 'vomito_persistente') || sim(ctx, 'urina_pouca') || sim(ctx, 'sangramento') || sim(ctx, 'sangramento_grave') || alterado(ctx, 'petequias') || amarelo(ctx) || labAcima(ctx, 'creatinina', 1.5) || labAbaixo(ctx, 'plaquetas', 100000));
  }
  function vacinado(ctx) { return tem(ctx, 'vacina_amarela') || sim(ctx, 'tomou_vacina_amarela'); }
  function riscoAmarela(ctx) { return curta(ctx) && (sim(ctx, 'carrapato_mata') || sim(ctx, 'viagem_malaria')); }
  function amarela(ctx) { return riscoAmarela(ctx) && (amarelo(ctx) || (sim(ctx, 'sangramento') && !vacinado(ctx)) || ((labAcima(ctx, 'tgo', 499) || labAcima(ctx, 'tgp', 499)) && !vacinado(ctx))); }
  function malaria(ctx) { return sim(ctx, 'viagem_malaria') && !op(ctx, 'teste_malaria', 'negativo'); }
  function malariaGrave(ctx) { return malaria(ctx) && (consciencia(ctx) || malPerfundido(ctx) || respira(ctx) || amarelo(ctx) || sim(ctx, 'dor_abdominal') || sim(ctx, 'vomito_persistente') || sim(ctx, 'urina_pouca') || sim(ctx, 'sangramento') || abaixo(ctx, 'hgt', 70)); }
  // Exposição rural sozinha é comum aqui: só fecha com sinal de pulmão ou de sangue.
  function riscoHanta(ctx) { return sim(ctx, 'galpao_rato_silvestre') && !prolongada(ctx) && (moido(ctx) || cabeca(ctx) || respira(ctx)) && !resfriado(ctx); }
  function hanta(ctx) { return riscoHanta(ctx) && (respira(ctx) || alterado(ctx, 'ausculta_pulmonar')); }

  // ---------- Meningite, defesa baixa, coração ----------
  // Ponto roxo em quem está bem e parece dengue não é meningococo. Com choque, nuca ou sonolência, é até afastar.
  function purpura(ctx) { return alterado(ctx, 'petequias') && (malPerfundido(ctx) || alterado(ctx, 'rigidez_nuca') || consciencia(ctx) || (alterado(ctx, 'estado_geral') && !dengueSuspeita(ctx) && !maculosa(ctx))); }
  function meningite(ctx) { return alterado(ctx, 'rigidez_nuca') || purpura(ctx) || (consciencia(ctx) && (cabeca(ctx) || (!focoClaro(ctx) && !malPerfundido(ctx) && !respira(ctx)))); }
  function neutropenia(ctx) { var n = lab(ctx, 'neutrofilos'); return (quimio(ctx) && !(n !== null && n >= 1000)) || (n !== null && n < 500 && n > 100); }   // até 100 sem quimioterapia pode ser porcentagem: só barra a alta
  function predisposto(ctx) { return algumDe(ctx, ['protese_valvar', 'droga_injetavel']) || tem(ctx, 'cateter'); }
  function endocardite(ctx) {
    var sopro = alterado(ctx, 'ausculta_cardiaca');
    if (sopro && (predisposto(ctx) || alterado(ctx, 'petequias') || op(ctx, 'inicio', 'de_8_a_20_dias') || prolongada(ctx))) { return true; }
    return algumDe(ctx, ['protese_valvar', 'droga_injetavel']) && !focoClaro(ctx) && !gripal(ctx) && !dengue(ctx);
  }
  function cateterFebre(ctx) { return tem(ctx, 'cateter') && !focoClaro(ctx) && !dengue(ctx) && (!gripal(ctx) || sim(ctx, 'calafrio_forte')); }

  // ---------- Sepse: disfunção de órgão (critérios do ILAS citados pelo HC-UFTM, 2026) ----------
  function disfuncoes(ctx) {
    var L = [];
    function i(cond, t) { if (cond) { L.push(t); } }
    i(hipotenso(ctx), 'pressão baixa');
    i(alterado(ctx, 'perfusao'), 'enchimento capilar lento');
    i(consciencia(ctx), 'consciência alterada');
    i(abaixo(ctx, 'spo2', tem(ctx, 'dpoc') ? 88 : 90) && !gripal(ctx), 'saturação baixa');
    i(labAcima(ctx, 'creatinina', 2) && !algumDe(ctx, ['drc', 'dialise']), 'creatinina acima de 2,0');
    i(labAcima(ctx, 'bilirrubina_total', 2) && !tem(ctx, 'hepatopatia'), 'bilirrubina acima de 2,0');
    i(labAbaixo(ctx, 'plaquetas', 100000) && !dengueSuspeita(ctx) && !tem(ctx, 'doenca_hematologica'), 'plaquetas abaixo de 100.000');
    i(labAcima(ctx, 'lactato', 2) && !labAcima(ctx, 'lactato', 20), 'lactato acima de 2');   // acima de 20 deve ser mg/dL: só barra a alta
    return L;
  }
  function sepse(ctx) { return (disfuncoes(ctx).length > 0 && !dengue(ctx)) || tem(ctx, 'esplenectomia'); }

  // Quem não faz febre nem pulso rápido: dois sinais discretos já seguram (regra do app).
  function sepseDiscreta(ctx) {
    var L = [];
    if (!(anos(ctx, 65) || tem(ctx, 'betabloqueador')) || sepse(ctx) || dengue(ctx)) { return L; }
    if (acima(ctx, 'fr', 20)) { L.push('FR acima de 20'); }
    if (abaixo(ctx, 'pas', 110) && !(sv(ctx, 'pasHabitual') !== null && sv(ctx, 'pasHabitual') <= 115)) { L.push('PAS abaixo de 110'); }
    if (abaixo(ctx, 'tax', 36)) { L.push('temperatura abaixo de 36'); }
    if (sim(ctx, 'urina_pouca')) { L.push('urina pouca'); }
    if (alterado(ctx, 'estado_geral')) { L.push('abatido'); }
    if (labAcima(ctx, 'leucocitos', 12000)) { L.push('leucócitos acima de 12.000'); }
    return L;
  }

  // ---------- Benignas ----------
  function graveFechado(ctx) {
    return meningite(ctx) || neutropenia(ctx) || amarela(ctx) || maculosa(ctx) || lepto(ctx) || hanta(ctx) || malaria(ctx) || puerperal(ctx) || barriga(ctx) || endocardite(ctx) || sepse(ctx);
  }
  function virose(ctx) {
    return curta(ctx) && !graveFechado(ctx) && !focoClaro(ctx) && !gripal(ctx) && !dengue(ctx) && !chik(ctx) &&
      (sim(ctx, 'coriza') || sim(ctx, 'tosse') || sim(ctx, 'dor_garganta') || sim(ctx, 'diarreia') || sim(ctx, 'contato_doente') || mancha(ctx) || moido(ctx) || sim(ctx, 'vomito'));
  }

  // ---------- Escores ----------
  function news2(ctx) {
    var fr = sv(ctx, 'fr'), s = sv(ctx, 'spo2'), p = sv(ctx, 'pas'), fc = sv(ctx, 'fc'), t = sv(ctx, 'tax'), n = 0;
    if (fr === null || s === null || p === null || fc === null || t === null || !(examinado(ctx, 'consciencia') || sv(ctx, 'glasgow') !== null)) { return null; }
    n += fr <= 8 ? 3 : fr <= 11 ? 1 : fr <= 20 ? 0 : fr <= 24 ? 2 : 3;
    n += s <= 91 ? 3 : s <= 93 ? 2 : s <= 95 ? 1 : 0;
    n += p <= 90 ? 3 : p <= 100 ? 2 : p <= 110 ? 1 : p < 220 ? 0 : 3;
    n += fc <= 40 ? 3 : fc <= 50 ? 1 : fc <= 90 ? 0 : fc <= 110 ? 1 : fc <= 130 ? 2 : 3;
    n += consciencia(ctx) ? 3 : 0;
    n += t <= 35 ? 3 : t <= 36 ? 1 : t <= 38 ? 0 : t <= 39 ? 1 : 2;
    return n;
  }
  function sirs(ctx) {
    return [acima(ctx, 'tax', 37.8) || abaixo(ctx, 'tax', 36), acima(ctx, 'fc', 90), acima(ctx, 'fr', 20), labAcima(ctx, 'leucocitos', 12000) || labAbaixo(ctx, 'leucocitos', 4000)].filter(Boolean).length;
  }
  function qsofa(ctx) { return [consciencia(ctx), acima(ctx, 'fr', 21), sv(ctx, 'pas') !== null && sv(ctx, 'pas') <= 100].filter(Boolean).length; }
  function crbSemIdade(ctx) { return [consciencia(ctx), acima(ctx, 'fr', 29), abaixo(ctx, 'pas', 90) || (sv(ctx, 'pad') !== null && sv(ctx, 'pad') <= 60)].filter(Boolean).length; }
  function crb65(ctx) { return crbSemIdade(ctx) + (anos(ctx, 65) ? 1 : 0); }
  function mcisaac(ctx) {
    if (idade(ctx) === null || !respondida(ctx, 'tosse') || !examinado(ctx, 'orofaringe') || !examinado(ctx, 'linfonodos')) { return null; }
    // A febre é a queixa: conta mesmo se o antitérmico já baixou.
    return 1 + (nao(ctx, 'tosse') ? 1 : 0) + (alterado(ctx, 'orofaringe') ? 1 : 0) + (alterado(ctx, 'linfonodos') ? 1 : 0) - (anos(ctx, 45) ? 1 : 0);
  }
  function gargantaTrata(ctx) { var m = mcisaac(ctx); return faringo(ctx) && !abscesso(ctx) && m !== null && m >= 4; }
  function gargantaDuvida(ctx) { var m = mcisaac(ctx); return faringo(ctx) && !abscesso(ctx) && m !== null && (m === 2 || m === 3); }

  // ---------- Hipóteses ----------
  function hip(id, nome, cid, gravidade, resumo, mecanismo, aFavor, contra, enganos) {
    return { id: id, nome: nome, cid: cid, gravidade: gravidade, resumo: resumo, mecanismo: mecanismo, aFavor: aFavor, contra: contra, enganos: enganos };
  }
  var HIPOTESES = [
    hip('sepse', 'Sepse, com ou sem choque', 'A41.9 (choque séptico: R57.2)', 'grave', 'Infecção que já machuca um órgão: pressão, cérebro, pulmão, rim ou sangue.',
      'A resposta à infecção sai do controle. O vaso abre e vaza, o sangue não chega direito e o órgão falha. Por isso o que define é a falha do órgão, não o tamanho da febre.',
      ['Pressão baixa ou enchimento lento', 'Confusão nova', 'Falta de oxigênio', 'Creatinina ou lactato alto'], ['Alerta, corado, bebendo, com vitais normais depois do antitérmico'], 'Dengue grave, desidratação e febre alta sozinha. Betabloqueador esconde o pulso rápido.'),
    hip('meningite', 'Meningite ou doença meningocócica', 'G03.9 (bacteriana: G00.9; meningococo: A39)', 'grave', 'Febre com nuca rígida, confusão ou mancha roxa em quem está mal. O antibiótico não espera exame.',
      'A bactéria inflama a membrana do cérebro. Dobrar o pescoço estica essa membrana, e o músculo trava. O meningococo ainda fura os vasos da pele: aparecem os pontos roxos.',
      ['Nuca rígida', 'Confusão com dor de cabeça', 'Pontos roxos com mau estado'], ['Alerta, nuca livre e outro foco claro'], 'Dengue e virose no começo. No idoso e na defesa baixa, a nuca pode estar livre.'),
    hip('dengue', 'Dengue, suspeita', 'A90 (grave: A91)', 'moderada', 'Febre de até 7 dias com dor no corpo, cabeça, náusea ou mancha. O perigo começa quando a febre passa.',
      'O vírus solta a parede dos vasos. Entre o 3º e o 7º dia, o plasma escapa para fora: o sangue engrossa, a pressão cai. A plaqueta baixa é companheira, não é o que mata.',
      ['Dor no corpo e atrás dos olhos', 'Mancha na pele', 'Prova do laço positiva', 'Leucócitos baixos'], ['Nariz escorrendo com tosse', 'Febre há mais de 7 dias', 'Pus em algum lugar'], 'Leptospirose, febre maculosa, gripe e sepse.'),
    hip('chikungunya', 'Chikungunya, suspeita', 'A92.0', 'moderada', 'Febre alta com juntas que incham e travam. Conduz como dengue até afastar.',
      'O vírus gosta do tecido em volta da junta, que incha. Por isso ele não consegue fechar a mão nem pisar de manhã.',
      ['Dor forte em mãos, punhos e tornozelos', 'Junta inchada dos dois lados', 'Mancha na pele'], ['Uma junta só, quente e inchada: é pus até afastar'], 'Dengue, artrite reumatoide no começo e artrite séptica.'),
    hip('influenza_covid', 'Síndrome gripal: influenza ou covid', 'J11.1 (covid: U07.1; SRAG: U04.9)', 'moderada', 'Febre com tosse ou garganta e corpo dolorido. Falta de ar muda tudo.',
      'O vírus fere a mucosa do nariz até o brônquio. Se desce ao alvéolo, a troca de oxigênio falha, e a saturação cai antes de ele se queixar.',
      ['Tosse', 'Coriza', 'Contato doente', 'Começo rápido'], ['Pele com pontos roxos', 'Ausculta com foco'], 'Dengue, pneumonia e hantavirose, que também começam com corpo moído.'),
    hip('virose_inespecifica', 'Virose inespecífica', 'B34.9', 'leve', 'Febre curta, exame normal e nenhum sinal de alarme. Casa, com retorno explicado.',
      'A febre é o termostato que o corpo subiu para atrapalhar o vírus. Passa sozinha em poucos dias.',
      ['Coriza, garganta ou diarreia leve', 'Alguém doente em casa', 'Bom estado'], ['Mais de 7 dias', 'Qualquer sinal de alarme'], 'O primeiro dia de quase tudo: dengue, meningite, pielonefrite.'),
    hip('leptospirose', 'Leptospirose, suspeita', 'A27.9 (com icterícia e hemorragia: A27.0)', 'grave', 'Febre e dor na panturrilha depois de enchente, esgoto ou rato. Olho amarelo é sinal de gravidade.',
      'A bactéria da urina do rato entra pela pele molhada ou ferida. Machuca o músculo, o rim e o vaso do pulmão. O olho fica amarelo mais por bile parada do que por fígado destruído.',
      ['Enchente, lama, esgoto ou rato em 30 dias', 'Dor na panturrilha', 'Olho vermelho ou amarelo', 'Urina pouca'], ['Nariz escorrendo com tosse', 'Nenhum contato com água ou rato'], 'Dengue, hepatite, colangite e febre amarela.'),
    hip('febre_maculosa', 'Febre maculosa, suspeita', 'A77.0', 'grave', 'Febre, dor de cabeça e no corpo depois de carrapato ou mata. Doxiciclina hoje, sem esperar mancha nem exame.',
      'A bactéria do carrapato mora na parede do vaso e a inflama no corpo todo. O vaso vaza e sangra. A mancha aparece tarde ou não aparece.',
      ['Carrapato, mata ou pasto em 15 dias', 'Mancha em punho, tornozelo, palma e planta', 'Cefaleia forte'], ['Coriza e tosse', 'Mais de 3 semanas'], 'Dengue e meningococo. Antibiótico da família da penicilina não funciona.'),
    hip('febre_amarela', 'Febre amarela, suspeita', 'A95.9 (silvestre: A95.0)', 'grave', 'Mata nos últimos 15 dias, sem vacina, com olho amarelo ou sangramento.',
      'O vírus destrói a célula do fígado. Sem fígado, falta fator de coagulação e o rim para. Pode haver uma melhora enganosa de um dia antes da piora.',
      ['Sem vacina', 'Mata ou macaco morto', 'Icterícia', 'TGO muito alta'], ['Vacinado há mais de 10 dias (prazo não confirmado)'], 'Leptospirose, hepatite, malária e dengue grave.'),
    hip('malaria', 'Malária, suspeita', 'B54 (P. falciparum: B50)', 'grave', 'Febre depois de viagem à Amazônia ou à África. O teste é hoje, não amanhã.',
      'O parasita rompe os glóbulos vermelhos em ondas: daí o calafrio e a febre que vai e volta. O falciparum entope vasos pequenos do cérebro e do rim.',
      ['Viagem para área de transmissão', 'Calafrio que sacode', 'Anemia ou baço grande'], ['Nenhuma viagem', 'Testes repetidos negativos'], 'Dengue, gripe e hepatite. Febre todo dia não afasta.'),
    hip('hantavirose', 'Hantavirose, suspeita', 'B33.4', 'grave', 'Limpou galpão ou paiol com rato do mato, teve febre e agora falta ar. Pouco soro e hospital com terapia intensiva.',
      'O vírus do pó com urina de rato silvestre abre o vaso do pulmão. O alvéolo enche de plasma em horas. Soro demais acelera o afogamento.',
      ['Galpão, paiol ou lenha até 60 dias antes', 'Corpo moído e depois falta de ar', 'Plaqueta baixa com hematócrito alto'], ['Coriza e saturação normal'], 'Gripe, pneumonia, dengue e leptospirose.'),
    hip('neutropenia_febril', 'Neutropenia febril', 'D70', 'grave', 'Febre depois de quimioterapia. Antibiótico na primeira hora, mesmo que ele esteja bem.',
      'Sem neutrófilo não há pus, nem catarro, nem vermelhidão. A febre pode ser o único aviso, e a bactéria do intestino passa direto para o sangue.',
      ['Quimioterapia recente', 'Doença do sangue', 'Neutrófilos abaixo de 500'], ['Neutrófilos de 1.000 ou mais hoje'], 'Virose. Ele parece bem até não estar.'),
    hip('endocardite', 'Endocardite', 'I33.0', 'grave', 'Febre com prótese, droga na veia ou sopro novo. Colher hemocultura antes do antibiótico, se ele estiver estável.',
      'A bactéria do sangue gruda na válvula e cresce em cachos. Pedaços se soltam e entopem vasos do cérebro, da pele e do pulmão.',
      ['Prótese valvar ou droga injetável', 'Sopro novo', 'Febre de semanas', 'Pontos roxos'], ['Outro foco claro que melhora'], 'Virose que não passa, reumatismo e AVC com febre.'),
    hip('pneumonia', 'Pneumonia', 'J18.9', 'moderada', 'Febre com estertor num ponto do pulmão. Pressão, respiração e consciência dizem se vai para casa.',
      'O alvéolo enche de pus e para de trocar ar. O som estala ali. A respiração acelera para compensar.',
      ['Estertor localizado', 'Tosse com catarro', 'Dor ao respirar fundo'], ['Ausculta limpa e saturação normal'], 'Gripe, tuberculose, embolia e insuficiência cardíaca. O idoso pode não tossir.'),
    hip('pielonefrite', 'Pielonefrite ou infecção urinária com febre', 'N10 (com obstrução: N13.6)', 'moderada', 'Febre com ardor para urinar ou dor no flanco. Cistite sozinha não dá febre.',
      'A bactéria sobe da bexiga e o rim incha dentro da cápsula: bater ali dói. Se uma pedra fecha a saída, vira abscesso sob pressão.',
      ['Giordano presente', 'Ardor ao urinar', 'Calafrio'], ['Urina limpa', 'Outro foco claro'], 'Lombalgia, apendicite e pneumonia de base. No homem, prostatite.'),
    hip('erisipela_celulite', 'Erisipela ou celulite', 'A46 (celulite: L03.9; fasciíte: M72.6)', 'moderada', 'Pele vermelha, quente e dolorida. Dor maior do que a aparência é urgência de cirurgia.',
      'A bactéria entra por uma fissura, quase sempre entre os dedos do pé. Se desce até a fáscia, corta o sangue da pele: primeiro dói demais, depois morre e para de doer.',
      ['Borda vermelha que avança', 'Porta de entrada no pé', 'Íngua na virilha'], ['Duas pernas iguais, sem febre: é inchaço crônico'], 'Trombose, gota e picada. Fasciíte no começo parece celulite.'),
    hip('faringoamigdalite', 'Faringoamigdalite', 'J03.9 (abscesso: J36)', 'leve', 'Garganta com pus e sem tosse. Boca que não abre é abscesso.',
      'A amígdala inflama por vírus ou estreptococo. Se o pus passa para trás dela, irrita o músculo da mastigação e a boca trava.',
      ['Placa de pus', 'Íngua dolorida na frente do pescoço', 'Sem tosse'], ['Tosse, coriza ou afta: é vírus'], 'Mononucleose, HIV recente, dengue e difteria.'),
    hip('foco_abdominal', 'Foco abdominal: vesícula, via biliar, apêndice ou pelve', 'R10.0 (colecistite: K81.0; colangite: K83.0; apendicite: K35.8; DIP: N73.0)', 'grave', 'Febre com dor num ponto da barriga. Abra o capítulo de dor abdominal.',
      'Órgão oco que entope incha, infecta e irrita a membrana que o cobre. Aí a dor ganha endereço.',
      ['Dor localizada ou defesa', 'Olho amarelo com dor à direita', 'Corrimento com dor pélvica'], ['Barriga mole e sem ponto de dor'], 'Dengue com dor abdominal, pielonefrite e pneumonia de base.'),
    hip('infeccao_puerperal', 'Infecção puerperal ou pós-aborto', 'O85 (outras: O86.8; pós-aborto: O08.0)', 'grave', 'Febre nas semanas depois do parto ou aborto, com útero dolorido ou secreção com cheiro. É sepse até afastar.',
      'O útero depois do parto é uma ferida aberta, com sangue parado e resto de placenta. A bactéria da vagina sobe e entra direto na circulação.',
      ['Útero dolorido e amolecido', 'Lóquios com mau cheiro', 'Cesárea ou resto de placenta'], ['Mama vermelha com útero normal: pense em mastite'], 'Mastite, infecção urinária e trombose da pelve.'),
    hip('sem_foco', 'Febre sem foco, de baixo risco', 'R50.9', 'leve', 'Nada grave hoje e nenhum foco. Sem antibiótico para garantir. Retorno marcado.',
      'Muito foco só aparece no segundo ou terceiro dia. O exame de hoje vale para hoje.',
      ['Vitais normais', 'Exame completo e normal', 'Bebe bem e tem quem olhe'], ['Defesa baixa', 'Qualquer sinal de alarme'], 'O começo de dengue, de pielonefrite e de endocardite.')
  ];

  // ---------- Contexto ----------
  function ctxItem(id, grupo, rotulo, porque, efeitos) { return { id: id, grupo: grupo, rotulo: rotulo, porque: porque, efeitos: efeitos || {} }; }
  var CONTEXTO = [
    ctxItem('has', 'comorbidade', 'Hipertensão', 'Na dengue, já conta como grupo B. PA "normal" pode ser queda para ele.', {}),
    ctxItem('diabetes', 'comorbidade', 'Diabetes', 'Infecta mais e com menos dor. Olhe os pés e meça a glicemia.', { erisipela_celulite: 1, pielonefrite: 1 }),
    ctxItem('drc', 'comorbidade', 'Doença renal crônica', 'Muda dose de quase tudo e o volume de soro.', {}),
    ctxItem('dialise', 'comorbidade', 'Diálise', 'Cateter ou fístula é porta de entrada. Soro com muita cautela.', { sepse: 1, endocardite: 1 }),
    ctxItem('cardiopatia', 'comorbidade', 'Infarto, insuficiência cardíaca ou válvula doente', 'Soro em etapa pequena, com ausculta entre elas.', { endocardite: 1 }),
    ctxItem('dpoc', 'comorbidade', 'DPOC', 'Alvo de saturação de 88 a 92%. Gripe pesa mais.', { pneumonia: 1 }),
    ctxItem('asma', 'comorbidade', 'Asma', 'Conta como risco na gripe e na dengue.', {}),
    ctxItem('hepatopatia', 'comorbidade', 'Cirrose ou outra doença do fígado', 'Muda paracetamol e doxiciclina. Com barriga d\'água, o líquido pode estar infectado.', { sepse: 1 }),
    ctxItem('obesidade', 'comorbidade', 'Obesidade', 'Conta como risco na gripe e na dengue.', {}),
    ctxItem('doenca_neuro', 'comorbidade', 'AVC, epilepsia ou doença neurológica', 'Conta como risco na gripe. Epilepsia e Parkinson: sem metoclopramida.', {}),
    ctxItem('cancer_ativo', 'comorbidade', 'Câncer', 'Pergunte da quimioterapia. O próprio tumor também dá febre.', {}),
    ctxItem('quimio_recente', 'evento', 'Quimioterapia nas últimas 6 semanas', 'Os neutrófilos caem dias depois da dose. Febre aqui é emergência. Prazo: regra do app.', { neutropenia_febril: 5 }),
    ctxItem('imunossupressao', 'comorbidade', 'Transplante ou imunossupressor', 'Infecção com pouca febre e pouco sinal.', { sepse: 1 }),
    ctxItem('hiv', 'comorbidade', 'HIV', 'Com defesa baixa, entram tuberculose, pneumocistose e criptococo.', {}),
    ctxItem('corticoide_cronico', 'remedio', 'Corticoide há semanas', 'Esconde a febre. Não pode parar de repente: na infecção, falta cortisol e a pressão cai.', { sepse: 1 }),
    ctxItem('esplenectomia', 'evento', 'Sem baço', 'O baço filtra o pneumococo. Sem ele, febre pode virar choque em horas. Antibiótico já.', { sepse: 4 }),
    ctxItem('protese_valvar', 'evento', 'Prótese valvar ou endocardite prévia', 'A bactéria gruda no material. Hemocultura antes do antibiótico.', { endocardite: 3 }),
    ctxItem('droga_injetavel', 'evento', 'Usa droga na veia', 'Leva bactéria direto para a válvula direita e para o pulmão.', { endocardite: 3 }),
    ctxItem('cateter', 'evento', 'Cateter venoso, port ou sonda vesical', 'Material estranho cria ninho de bactéria.', { sepse: 1, endocardite: 1, pielonefrite: 1 }),
    ctxItem('puerperio', 'evento', 'Parto ou aborto nas últimas 6 semanas', 'O útero é ferida aberta. Olhe também mamas, corte e pernas.', { infeccao_puerperal: 3 }),
    ctxItem('anticoagulante', 'remedio', 'Anticoagulante', 'Na dengue, a plaqueta decide se continua.', {}),
    ctxItem('antiagregante', 'remedio', 'AAS ou clopidogrel', 'Na dengue, a plaqueta decide se continua. Stent recente: não parar sozinho.', {}),
    ctxItem('betabloqueador', 'remedio', 'Betabloqueador', 'Segura o pulso. FC de 85 pode ser choque. Olhe enchimento capilar e respiração.', {}),
    ctxItem('ulcera_previa', 'comorbidade', 'Úlcera ou sangramento digestivo', 'Na dengue, conta como grupo B.', {}),
    ctxItem('doenca_hematologica', 'comorbidade', 'Leucemia, falciforme ou outra doença do sangue', 'Defesa baixa ou baço que não funciona. Sem dipirona se a medula é doente.', { neutropenia_febril: 2, sepse: 1 }),
    ctxItem('alergia_conhecida', 'evento', 'Alergia a remédio', 'Confira o nome antes de cada dose.', {}),
    ctxItem('alergia_dipirona', 'evento', 'Alergia a dipirona', 'Fica o paracetamol, na dose certa.', {}),
    ctxItem('alergia_aas', 'evento', 'Alergia a AAS ou anti-inflamatório', 'A dipirona pode cruzar. Fica o paracetamol.', {}),
    ctxItem('vacina_amarela', 'evento', 'Vacinado contra febre amarela', 'Protege muito. Febre amarela fica improvável.', { febre_amarela: -3 })
  ];

  // ---------- Perguntas ----------
  function resp(r) { return { texto: r[0], efeitos: r[1] || {}, soap: r[2] }; }
  // A resposta dada nunca some porque outra resposta mudou o caminho: "fica" mantém a pergunta visível.
  function comResposta(id, se, fica) { return fica === false ? se : function (ctx) { return respondida(ctx, id) || !!se(ctx); }; }
  function pergunta(id, texto, essencial, porque, s, n, se, fica) {
    var p = { id: id, texto: texto, essencial: essencial, porque: porque, sim: resp(s), nao: resp(n) };
    if (se) { p.se = comResposta(id, se, fica); }
    return p;
  }
  function escolha(id, texto, essencial, porque, opcoes, se, fica) {
    var p = { id: id, texto: texto, essencial: essencial, porque: porque, opcoes: opcoes.map(function (o) { return { id: o[0], rotulo: o[1], texto: o[2], efeitos: o[3] || {}, soap: o[4] }; }) };
    if (se) { p.se = comResposta(id, se, fica); }
    return p;
  }
  function semResfriado(ctx) { return !resfriado(ctx); }
  // Resfriado com vitais medidos e bons, sem exposição nem mancha: menos perguntas. Dado ausente não conta como bom.
  function gripeLimpa(ctx) {
    return resfriado(ctx) && curta(ctx) && !mancha(ctx) && !exposto(ctx) && !sim(ctx, 'falta_ar') && !sim(ctx, 'confusao') && !alterado(ctx, 'petequias') && !gestante(ctx) && !puerpera(ctx) &&
      sv(ctx, 'fr') !== null && !acima(ctx, 'fr', 22) && sv(ctx, 'spo2') !== null && !abaixo(ctx, 'spo2', 95) && sv(ctx, 'pas') !== null && !pressaoBaixa(ctx) && !convergente(ctx);
  }
  // Corpo e cabeça doloridos, poucos dias, sem exposição: roteiro da dengue. O que o exame já mostra não é perguntado de novo.
  function caraDengue(ctx) { return curta(ctx) && moido(ctx) && cabeca(ctx) && !exposto(ctx) && !anos(ctx, 65) && !tem(ctx, 'diabetes') && !imuno(ctx) && !sim(ctx, 'disuria') && !focoClaro(ctx); }
  function semGripeLimpa(ctx) { return !gripeLimpa(ctx); }
  function usaBeta(ctx) { return sepse(ctx) || meningite(ctx) || neutropenia(ctx) || endocardite(ctx) || cateterFebre(ctx) || pneumonia(ctx) || rim(ctx) || pele(ctx) || barriga(ctx) || puerperal(ctx) || lepto(ctx) || artriteSeptica(ctx) || abscesso(ctx) || gargantaTrata(ctx) || gargantaDuvida(ctx) || maculosaGrave(ctx) || amarela(ctx) || hanta(ctx) || dengueGrave(ctx).length > 0; }
  function tratou(ctx) { return (ctx.feitos || []).length > 0 || medidas(ctx).length > 0; }
  var PERGUNTAS = [
    escolha('inicio', 'Há quantos dias começou a febre?', true, 'O dia da doença muda a lista. Virose e dengue acabam em uma semana. Febre que passa disso pede outra explicação.', [
      ['ate_2_dias', 'Até 2 dias', 'Cedo: o foco pode ainda não ter aparecido. O retorno conta muito.', { virose_inespecifica: 1, influenza_covid: 1 }, 'Febre há até 2 dias.'],
      ['de_3_a_7_dias', '3 a 7 dias', 'É a janela em que a dengue piora. Procure os sinais de alarme.', { dengue: 1 }, 'Febre há 3 a 7 dias.'],
      ['de_8_a_20_dias', '8 a 20 dias', 'Dengue e gripe já deveriam ter passado. Pense em foco escondido.', { dengue: -3, influenza_covid: -2, virose_inespecifica: -3, endocardite: 1, malaria: 1 }, 'Febre há 8 a 20 dias.'],
      ['mais_21_dias', '21 dias ou mais', 'Muda a pergunta: tuberculose, endocardite, HIV, linfoma e reumatismo.', { dengue: -9, influenza_covid: -3, virose_inespecifica: -9, chikungunya: -3, leptospirose: -3, febre_maculosa: -3, endocardite: 2 }, 'Febre há 21 dias ou mais.']]),
    pergunta('confusao', 'Está confuso ou sonolento, diferente do habitual?', true, 'Pergunte a quem convive com ele. O cérebro sente cedo a falta de sangue. No idoso, pode ser o único sinal de infecção.',
      ['Antibiótico na primeira hora. Falta achar de onde vem.', { sepse: 2, meningite: 2, virose_inespecifica: -3, sem_foco: -3 }, 'Acompanhante refere confusão ou sonolência.'], ['Bom sinal. Confirme no exame.', { meningite: -1 }, 'Sem confusão ou sonolência, segundo paciente ou acompanhante.']),
    pergunta('glasgow_habitual', 'Essa confusão é a de sempre?', true, 'O que assusta é a mudança, e a família sabe dizer.',
      ['Então não conta como gravidade.', {}, 'Nível de consciência habitual, segundo acompanhante.'], ['É novo: conta.', {}, 'Alteração da consciência em relação ao habitual.'],
      function (ctx) { return emAlgumMomento(ctx, function (m) { return abaixo(m, 'glasgow', 15) || sim(m, 'confusao') || alterado(m, 'consciencia'); }); }),
    pergunta('falta_ar', 'Está com falta de ar?', true, 'A febre acelera um pouco a respiração. Falta de ar é outra coisa: alvéolo com pus, com água ou com vírus.',
      ['Saturação e ausculta agora.', { pneumonia: 1, hantavirose: 1, virose_inespecifica: -3, sem_foco: -3 }, 'Refere dispneia.'], ['Bom sinal.', { hantavirose: -2 }, 'Nega dispneia.']),
    pergunta('sat_habitual', 'Essa saturação é a de sempre dele?', true, 'No DPOC, 88 a 92% pode ser o normal da casa. Queda em relação ao habitual é piora.',
      ['Mantém o alvo de 88 a 92%.', {}, 'Saturação referida como habitual.'], ['É queda: trate e abra o capítulo de dispneia.', { pneumonia: 1, sem_foco: -2 }, 'Saturação abaixo da habitual.'], function (ctx) { return tem(ctx, 'dpoc') && abaixo(ctx, 'spo2', 94); }),
    pergunta('fez_quimio', 'Fez quimioterapia nas últimas 6 semanas?', true, 'O neutrófilo cai dias depois da dose. Sem ele, a febre é o único aviso.',
      ['Antibiótico na primeira hora, antes do hemograma.', { neutropenia_febril: 5 }, 'Quimioterapia nas últimas 6 semanas.'], ['Neutropenia por quimioterapia fica improvável.', { neutropenia_febril: -2 }, 'Nega quimioterapia nas últimas 6 semanas.'], function (ctx) { return algumDe(ctx, ['cancer_ativo', 'doenca_hematologica']) && !tem(ctx, 'quimio_recente'); }),
    pergunta('parto_6sem', 'Teve parto ou aborto nas últimas 6 semanas?', true, 'O útero recente é uma ferida aberta. Aborto muitas vezes não é contado sem perguntar: pergunte a sós.',
      ['Palpe o útero e veja o sangramento. Pense em sepse cedo.', { infeccao_puerperal: 3 }, 'Parto ou aborto nas últimas 6 semanas.'], ['Um risco a menos.', { infeccao_puerperal: -3 }, 'Nega parto ou aborto nas últimas 6 semanas.'],
      function (ctx) { return mulher(ctx) && !gestante(ctx) && !anos(ctx, 50) && !tem(ctx, 'puerperio'); }),
    pergunta('corpo_dolorido', 'Está com o corpo todo dolorido?', true, 'A resposta ao vírus faz o músculo doer. É a queixa que junta gripe, dengue e leptospirose. A exposição separa.',
      ['Falta saber de carrapato, enchente e sinais de alarme.', { dengue: 2, influenza_covid: 1, leptospirose: 1, febre_maculosa: 1, hantavirose: 1 }, 'Refere mialgia.'], ['Dengue e leptospirose descem. Procure um foco.', { dengue: -1, leptospirose: -1 }, 'Nega mialgia.']),
    pergunta('cefaleia', 'Está com dor de cabeça?', true, 'Quase toda febre dá dor de cabeça. O que importa é o que vem junto: nuca, mancha ou confusão.',
      ['Dobre o pescoço no exame, sempre.', { dengue: 1, influenza_covid: 1, febre_maculosa: 1, meningite: 1 }, 'Refere cefaleia.'], ['Meningite desce, mas não some no idoso.', { meningite: -1 }, 'Nega cefaleia.']),
    pergunta('dor_retro_orbital', 'Dói atrás dos olhos?', false, 'O músculo que move o olho também inflama na dengue.', ['Dengue sobe um pouco.', { dengue: 1 }, 'Refere dor retro-orbital.'], ['Não afasta.', {}, 'Nega dor retro-orbital.'], function (ctx) { return sim(ctx, 'cefaleia') && curta(ctx); }),
    pergunta('tosse', 'Está com tosse?', true, 'Mostra que a via aérea está envolvida. Dengue quase não tosse.',
      ['Ausculte com cuidado e veja a saturação.', { influenza_covid: 2, pneumonia: 1, dengue: -1, virose_inespecifica: 1 }, 'Refere tosse.'], ['Gripe desce. No idoso, a pneumonia pode não tossir.', { influenza_covid: -2 }, 'Nega tosse.']),
    pergunta('coriza', 'O nariz está escorrendo?', true, 'Nariz e tosse juntos são vírus respiratório. Dengue, leptospirose e maculosa não dão coriza.',
      ['Vírus respiratório é o mais provável.', { influenza_covid: 2, virose_inespecifica: 2, dengue: -2, leptospirose: -1, febre_maculosa: -1 }, 'Refere coriza.'], ['Sem o nariz, olhe melhor pele e exposição.', {}, 'Nega coriza.']),
    pergunta('dor_garganta', 'Está com dor de garganta?', true, 'Leva a olhar a boca. Pus sem tosse fala a favor de estreptococo.',
      ['Olhe a amígdala e palpe o pescoço.', { faringoamigdalite: 2, influenza_covid: 1 }, 'Refere odinofagia.'], ['Garganta sai da lista.', { faringoamigdalite: -3 }, 'Nega odinofagia.']),
    pergunta('trismo_babando', 'A boca não abre direito ou a saliva escorre?', true, 'O pus atrás da amígdala trava o músculo da mastigação. Baba quem não consegue engolir.',
      ['Abscesso ou via aérea em risco. Não deite e não force o abaixador.', { faringoamigdalite: 3 }, 'Trismo ou sialorreia.'], ['Abscesso fica improvável.', {}, 'Nega trismo e sialorreia.'], function (ctx) { return sim(ctx, 'dor_garganta'); }),
    pergunta('contato_doente', 'Alguém em casa ou no trabalho está igual?', false, 'Vírus respiratório e intestinal passa de um para outro. Leptospirose na mesma casa também acontece: mesma enchente.',
      ['Virose sobe.', { influenza_covid: 1, virose_inespecifica: 2 }, 'Contato com pessoa com quadro semelhante.'], ['Não afasta.', {}, 'Nega contato com pessoa doente.'], function (ctx) { return sim(ctx, 'tosse') || sim(ctx, 'diarreia') || sim(ctx, 'coriza'); }),
    pergunta('vomito', 'Está vomitando?', true, 'Tira líquido e impede o comprimido. Também abre a conta da dengue.', ['Vomita tudo ou segura algum líquido?', { dengue: 1, virose_inespecifica: 1 }, 'Refere vômitos.'], ['Dá para tratar por boca.', {}, 'Nega vômitos.']),
    pergunta('vomito_persistente', 'Vomita tudo o que toma?', true, 'Na dengue e na leptospirose é sinal de alarme. E quem não segura líquido não se trata em casa.',
      ['Fica. Soro na veia.', { sem_foco: -2 }, 'Vômitos persistentes, sem tolerância oral.'], ['Aceita via oral.', {}, 'Tolera via oral, apesar dos vômitos.'], function (ctx) { return sim(ctx, 'vomito'); }),
    pergunta('diarreia', 'Está com diarreia?', false, 'Costuma ser vírus. Mas sepse, dengue e malária também soltam o intestino.', ['Virose sobe. Veja a hidratação.', { virose_inespecifica: 2 }, 'Refere diarreia.'], ['Intestino fora.', {}, 'Nega diarreia.'], semResfriado),
    pergunta('dor_abdominal', 'Tem dor forte e contínua na barriga?', true, 'Na dengue, é plasma que vazou e fígado que inchou. Com dor num ponto só, é foco cirúrgico. Dor leve de vômito não conta.',
      ['Palpe. Ponto certo leva ao capítulo de dor abdominal. Sem ponto, é alarme da dengue.', { foco_abdominal: 2, virose_inespecifica: -1, sem_foco: -2 }, 'Refere dor abdominal intensa e contínua.'], ['Foco abdominal desce.', { foco_abdominal: -2 }, 'Nega dor abdominal intensa.'], function (ctx) { return semGripeLimpa(ctx) || sim(ctx, 'vomito'); }),
    pergunta('disuria', 'Arde para urinar?', true, 'Cistite não dá febre. Ardor com febre quer dizer que subiu para o rim ou pegou a próstata.',
      ['Bata no flanco. Peça urina.', { pielonefrite: 3, virose_inespecifica: -2 }, 'Refere disúria.'], ['Não afasta no idoso.', { pielonefrite: -1 }, 'Nega disúria.'], semResfriado),
    pergunta('dor_lombar', 'Dói de um lado das costas, abaixo da costela?', false, 'O rim fica ali. Na dengue a dor é nas costas todas.', ['Pielonefrite sobe.', { pielonefrite: 1 }, 'Refere dor em flanco.'], ['Rim desce.', {}, 'Nega dor em flanco.'], function (ctx) { return sim(ctx, 'disuria') || (semResfriado(ctx) && nao(ctx, 'corpo_dolorido')); }),
    pergunta('pele_vermelha', 'Tem uma área de pele vermelha, quente e dolorida?', true, 'Peça para tirar meia e sapato. Muita erisipela é achada assim, não contada.',
      ['Examine e marque a borda com caneta.', { erisipela_celulite: 3, virose_inespecifica: -2 }, 'Refere área de pele com calor, rubor e dor.'], ['Confirme olhando as pernas.', { erisipela_celulite: -2 }, 'Nega área de pele com calor, rubor e dor.'], function (ctx) { return semResfriado(ctx) && !caraDengue(ctx); }),
    pergunta('dor_funda', 'Tem dor muito forte num lugar só: perna, braço, nádega ou períneo?', true, 'A infecção funda dói antes de a pele mudar. Peça para tirar a roupa e olhe também o períneo.',
      ['Aperte, olhe e repita o exame em 1 a 2 horas (prazo: opinião).', { erisipela_celulite: 1, sem_foco: -3, virose_inespecifica: -2 }, 'Refere dor intensa e localizada em membro, nádega ou períneo.'], ['Um risco a menos.', {}, 'Nega dor intensa localizada em membro, nádega ou períneo.'], function (ctx) { return !sim(ctx, 'tosse') && !sim(ctx, 'coriza') && !sim(ctx, 'pele_vermelha') && !caraDengue(ctx); }),
    pergunta('dor_despropor', 'A dor na pele é muito maior do que parece ao olhar?', true, 'Quando a infecção corre pela fáscia, o nervo sofre antes de a pele mudar.',
      ['Necrotizante até o cirurgião ver. Antibiótico e transferência já.', { erisipela_celulite: 2 }, 'Dor desproporcional ao aspecto da lesão.'], ['A favor de erisipela simples.', {}, 'Dor proporcional ao aspecto da lesão.'], function (ctx) { return sim(ctx, 'pele_vermelha') || alterado(ctx, 'pele_membros'); }),
    pergunta('exantema', 'Apareceram manchas pelo corpo?', true, 'Muda a lista: dengue, chikungunya, maculosa, sarampo, sífilis e remédio. Veja se somem ao apertar.',
      ['Olhe palma, planta e punho.', { dengue: 2, chikungunya: 1, febre_maculosa: 1 }, 'Refere exantema.'], ['Não afasta: na maculosa, a mancha demora.', {}, 'Nega exantema.']),
    pergunta('dor_articular', 'As juntas doem a ponto de travar?', true, 'O corpo dói em todo vírus. Junta que trava e incha é chikungunya, reumatismo ou pus.',
      ['Examine as juntas. É uma só ou várias?', { chikungunya: 3 }, 'Refere artralgia incapacitante.'], ['Chikungunya desce.', { chikungunya: -3 }, 'Nega artralgia incapacitante.'], function (ctx) { return ((sim(ctx, 'corpo_dolorido') || !curta(ctx)) && semGripeLimpa(ctx)) || sim(ctx, 'exantema') || alterado(ctx, 'articulacoes'); }),
    pergunta('uma_junta', 'É uma junta só, quente e inchada?', true, 'Pus dentro da junta destrói a cartilagem em dias. Vírus pega várias.',
      ['Artrite séptica até puncionar. Transferir.', { chikungunya: -3, sem_foco: -3 }, 'Monoartrite aguda com calor e edema.'], ['A favor de vírus.', { chikungunya: 1 }, 'Sem monoartrite quente e edemaciada.'], function (ctx) { return sim(ctx, 'dor_articular') || alterado(ctx, 'articulacoes'); }),
    // Exposição
    pergunta('enchente_rato', 'Teve contato com enchente, lama, lavoura molhada, esgoto ou rato em 30 dias?', true, 'A bactéria da urina do rato entra pela pele molhada. Pergunte de limpeza de caixa d\'água, bueiro e horta.',
      ['Leptospirose entra. Aperte a panturrilha e olhe o olho.', { leptospirose: 3 }, 'Contato com água de enchente, lama, esgoto ou roedor nos últimos 30 dias.'], ['Leptospirose desce, não some.', { leptospirose: -2 }, 'Nega contato com enchente, lama, esgoto ou roedor.'],
      function (ctx) { return moido(ctx) || cabeca(ctx) || amarelo(ctx) || perna(ctx) || alterado(ctx, 'petequias') || sepse(ctx) || sim(ctx, 'vomito'); }),
    pergunta('carrapato_mata', 'Andou em mata, pasto ou beira de rio, ou achou carrapato, em 15 dias?', true, 'Muita gente não vê o carrapato pequeno. Pesca, trilha, cavalo e capivara contam.',
      ['Doxiciclina hoje se há dor de cabeça, no corpo ou mancha. Falta saber da vacina de febre amarela.', { febre_maculosa: 3, febre_amarela: 1 }, 'Contato com carrapato, mata ou pasto nos últimos 15 dias.'], ['Maculosa e febre amarela descem.', { febre_maculosa: -3, febre_amarela: -2 }, 'Nega contato com carrapato, mata ou pasto.'],
      function (ctx) { return moido(ctx) || cabeca(ctx) || mancha(ctx) || amarelo(ctx) || alterado(ctx, 'petequias') || sepse(ctx); }),
    pergunta('viu_carrapato', 'Achou carrapato no corpo?', true, 'Carrapato grudado pesa muito mais do que ter andado no mato.',
      ['Um sintoma já basta para tratar.', { febre_maculosa: 2 }, 'Refere carrapato aderido ao corpo.'], ['Não afasta. Com dor de cabeça e no corpo, trate.', {}, 'Não encontrou carrapato no corpo.'], function (ctx) { return sim(ctx, 'carrapato_mata'); }),
    pergunta('viagem_malaria', 'Esteve na Amazônia ou na África nos últimos meses?', true, 'Fora de lá, quase ninguém pensa em malária, e por isso ela mata mais aqui. O Ministério fala em 8 a 30 dias antes; recaída pode vir meses depois.',
      ['Teste de malária hoje, em qualquer horário.', { malaria: 5, febre_amarela: 1 }, 'Viagem a área de transmissão de malária.'], ['Malária sai.', { malaria: -5 }, 'Nega viagem a área de transmissão de malária.']),
    escolha('teste_malaria', 'E o teste de malária?', true, 'Gota espessa ou teste rápido. Um negativo não encerra: repita se a febre continuar.', [
      ['positivo', 'Positivo', 'Tratar conforme a espécie, com a vigilância.', { malaria: 3 }, 'Teste de malária positivo.'],
      ['negativo', 'Negativo', 'Malária desce. Repita em 24 a 48 horas se a febre seguir.', { malaria: -6 }, 'Teste de malária negativo.'],
      ['nao_feito', 'Não há aqui', 'A vigilância diz onde colher hoje. Transfira ou encaminhe para isso.', {}, 'Teste de malária não disponível na unidade.']], function (ctx) { return sim(ctx, 'viagem_malaria'); }),
    pergunta('galpao_rato_silvestre', 'Mexeu em galpão, paiol, casa fechada ou mato com rato em 60 dias?', true, 'O pó com urina seca de rato do mato sobe ao varrer, e ele respira. É doença do campo do Sul.',
      ['Saturação e hemograma. Pouco soro se faltar ar.', { hantavirose: 2 }, 'Exposição a galpão, paiol, local fechado ou mato com roedores nos últimos 60 dias.'], ['Hantavirose desce.', { hantavirose: -3 }, 'Nega exposição a galpão, paiol, local fechado ou mato com roedores.'],
      function (ctx) { return semResfriado(ctx) && (moido(ctx) || cabeca(ctx) || sim(ctx, 'falta_ar') || sim(ctx, 'tosse') || alterado(ctx, 'ausculta_pulmonar')) || srag(ctx); }),
    pergunta('tomou_vacina_amarela', 'Já tomou a vacina de febre amarela?', true, 'Uma dose protege quase todos. Sem vacina e com mata, o fígado precisa ser visto.',
      ['Febre amarela fica improvável.', { febre_amarela: -3 }, 'Vacinado contra febre amarela.'], ['Peça TGO, creatinina e coagulação.', { febre_amarela: 2 }, 'Não vacinado contra febre amarela.'], function (ctx) { return !tem(ctx, 'vacina_amarela') && (sim(ctx, 'carrapato_mata') || sim(ctx, 'viagem_malaria')); }),
    pergunta('panturrilha', 'A panturrilha dói ao apertar ou andar?', true, 'A leptospira inflama o músculo, e a panturrilha é o que mais dói. Uma perna só e inchada é outra coisa: trombose.',
      ['Leptospirose sobe.', { leptospirose: 2 }, 'Refere dor em panturrilhas.'], ['Não afasta.', {}, 'Nega dor em panturrilhas.'], function (ctx) { return sim(ctx, 'enchente_rato') || amarelo(ctx) || (moido(ctx) && !sim(ctx, 'coriza')); }),
    pergunta('ictericia_urina', 'A urina está escura ou o olho amarelo?', true, 'Bile que não sai ou sangue que se rompe. Com febre, nunca é virose simples.',
      ['Leptospirose, via biliar, hepatite, malária ou febre amarela.', { leptospirose: 2, febre_amarela: 2, malaria: 1, foco_abdominal: 1, virose_inespecifica: -3, sem_foco: -3 }, 'Refere icterícia ou colúria.'], ['Bom sinal.', { febre_amarela: -1 }, 'Nega icterícia e colúria.'], function (ctx) { return exposto(ctx) || sim(ctx, 'dor_abdominal') || alterado(ctx, 'ictericia') || alterado(ctx, 'figado') || !curta(ctx) && respondida(ctx, 'inicio') || (moido(ctx) && semResfriado(ctx) && !caraDengue(ctx)); }),
    // Sinais de alarme
    escolha('febre_passou', 'A febre já baixou sem remédio?', true, 'Na dengue, o vaso vaza quando a febre vai embora. Melhorar da febre e piorar do resto é o alerta.', [
      ['segue', 'Não, segue com febre', 'A fase crítica ainda pode vir.', {}, 'Mantém febre.'],
      ['baixou_melhor', 'Baixou e está melhor', 'Bom caminho. As próximas 24 a 48 horas ainda contam.', { sepse: -1 }, 'Defervescência com melhora clínica.'],
      ['baixou_pior', 'Baixou e está pior', 'Fase crítica da dengue. Perfusão, hematócrito e observação.', { dengue: 3, virose_inespecifica: -3, sem_foco: -3 }, 'Defervescência com piora clínica.']], function (ctx) { return op(ctx, 'inicio', 'de_3_a_7_dias') && semResfriado(ctx); }),
    pergunta('sangramento', 'Teve sangramento de gengiva, nariz ou outro?', true, 'Vaso frágil com plaqueta baixa. Mucosa que sangra é sinal de alarme. Menstruação maior que o normal conta.',
      ['Não vai para casa hoje.', { dengue: 1, leptospirose: 1, febre_amarela: 1, virose_inespecifica: -3, sem_foco: -3 }, 'Refere sangramento de mucosa.'], ['Um alarme a menos.', {}, 'Nega sangramentos.'], function (ctx) { return (dengueSuspeita(ctx) && semGripeLimpa(ctx)) || exposto(ctx) || amarelo(ctx) || alterado(ctx, 'petequias') || mancha(ctx); }),
    pergunta('sangramento_grave', 'Foi muito sangue, vômito com sangue ou fezes pretas?', true, 'Aí a perda é de volume, não só de plaqueta.',
      ['Dengue grave ou outra doença hemorrágica. Dois acessos e transferência.', { dengue: 2 }, 'Sangramento volumoso, hematêmese ou melena.'], ['Fica como sinal de alarme.', {}, 'Nega sangramento volumoso, hematêmese e melena.'], function (ctx) { return sim(ctx, 'sangramento'); }),
    pergunta('tontura_levantar', 'Fica tonto ou desmaia ao levantar?', true, 'Falta volume dentro do vaso antes de a pressão deitada cair.',
      ['Meça a pressão deitado e em pé.', { dengue: 1, sem_foco: -2 }, 'Tontura ou lipotimia ao levantar.'], ['Um alarme a menos.', {}, 'Nega tontura ao levantar.'], function (ctx) { return (dengueSuspeita(ctx) && semGripeLimpa(ctx)) || sim(ctx, 'vomito') || sim(ctx, 'diarreia'); }),
    pergunta('urina_pouca', 'Está urinando bem menos que o normal?', true, 'O rim fecha a torneira quando falta sangue. Na leptospirose, ele mesmo está doente.',
      ['Creatinina. Meça a urina.', { leptospirose: 1, sepse: 1, sem_foco: -2 }, 'Refere redução do volume urinário.'], ['Rim recebendo sangue.', {}, 'Nega redução do volume urinário.'], function (ctx) { return (dengueSuspeita(ctx) && semGripeLimpa(ctx)) || exposto(ctx) || amarelo(ctx) || sim(ctx, 'vomito') || sim(ctx, 'diarreia') || anos(ctx, 65) || focoClaro(ctx); }),
    pergunta('calafrio_forte', 'Teve calafrio de bater o queixo?', false, 'Calafrio que sacode sugere bactéria no sangue ou malária.', ['Procure foco bacteriano com mais cuidado.', { sepse: 1, pielonefrite: 1, malaria: 1, pneumonia: 1 }, 'Refere calafrios com tremor.'], ['Pesa pouco.', {}, 'Nega calafrios com tremor.'], function (ctx) { return semResfriado(ctx) || tem(ctx, 'cateter'); }),
    pergunta('corrimento_loquios', 'Tem corrimento ou sangramento com mau cheiro?', true, 'Mostra infecção que sobe pelo colo do útero.',
      ['Infecção do útero ou da pelve.', { infeccao_puerperal: 3, foco_abdominal: 1 }, 'Refere secreção vaginal com odor fétido.'], ['Pelve desce.', { infeccao_puerperal: -1 }, 'Nega secreção vaginal com odor fétido.'], function (ctx) { return mulher(ctx) && (puerpera(ctx) || (sim(ctx, 'dor_abdominal') && !anos(ctx, 55))); }),
    pergunta('antibiotico_recente', 'Tomou antibiótico nos últimos dias?', true, 'Meia dose esconde a meningite e a endocardite. E muda a escolha do próximo.',
      ['O exame engana. Observe mais.', {}, 'Uso recente de antimicrobiano.'], ['Um disfarce a menos.', {}, 'Nega uso recente de antimicrobiano.'], function (ctx) { return semGripeLimpa(ctx) || op(ctx, 'inicio', 'de_3_a_7_dias'); }),
    pergunta('pedra_rim', 'Já teve pedra no rim, tem rim único ou a urina está presa?', true, 'Pus atrás de uma obstrução não sai com antibiótico. Precisa abrir.',
      ['Ultrassom do rim hoje, antes de decidir.', { pielonefrite: 1 }, 'Antecedente de litíase, rim único ou retenção urinária.'], ['Obstrução fica improvável.', {}, 'Nega litíase, rim único e retenção urinária.'], rim),
    escolha('us_rim_visto', 'O que mostrou o ultrassom do rim?', true, 'Procure o centro escuro e aberto do rim. É o rim dilatado.', [
      ['normal', 'Sem dilatação', 'Pode tratar como pielonefrite simples.', {}, 'Ultrassom à beira do leito sem dilatação pielocalicial.'],
      ['dilatado', 'Rim dilatado', 'Urologia hoje. Antibiótico na veia antes de sair.', { pielonefrite: 2 }, 'Ultrassom à beira do leito com dilatação pielocalicial.'],
      ['nao_feito', 'Ainda não fiz', 'Faça agora, ou peça na referência.', {}, 'Ultrassom de rins pendente.']], function (ctx) { return rim(ctx) && sim(ctx, 'pedra_rim'); }),
    pergunta('ascite', 'Tem água na barriga (ascite)?', true, 'Na cirrose, o líquido infecta sem dor. A febre pode ser o único sinal.',
      ['Peritonite até puncionar. Hospital.', { foco_abdominal: 2, sem_foco: -3, virose_inespecifica: -3 }, 'Hepatopatia com ascite.'], ['Hemograma, creatinina e bilirrubina antes da alta.', {}, 'Nega ascite.'], function (ctx) { return tem(ctx, 'hepatopatia'); }),
    pergunta('hiv_controlado', 'Trata o HIV, com CD4 acima de 200?', true, 'Com tratamento e defesa boa, ele adoece como os outros. Sem isso, entram criptococo, tuberculose e pneumocistose.',
      ['Conduza como em quem não tem HIV.', {}, 'HIV em tratamento, com CD4 referido acima de 200.'], ['Defesa baixa até prova em contrário.', { meningite: 1 }, 'HIV sem tratamento regular ou com CD4 baixo ou desconhecido.'], function (ctx) { return tem(ctx, 'hiv'); }),
    pergunta('queixa_obstetrica', 'Perdeu líquido, sangrou, tem contração ou o bebê mexe menos?', true, 'Febre pode ser infecção dentro do útero.',
      ['Maternidade agora.', { sem_foco: -3 }, 'Refere perda vaginal, contrações ou redução de movimentos fetais.'], ['Bom sinal.', {}, 'Nega perda de líquido, sangramento vaginal, contrações e redução de movimentos fetais.'], function (ctx) { return gestante(ctx); }),
    pergunta('hemocultura_colhida', 'Já colheu hemocultura e combinou quem vê o resultado?', true, 'Material estranho no corpo pode infectar junto com a gripe. A bactéria aparece na cultura, não no exame.',
      ['Anote quem vai ver.', {}, 'Hemoculturas colhidas, com resultado a ser verificado.'], ['Colha aqui ou encaminhe para colher hoje.', {}, 'Hemoculturas ainda não colhidas.'], function (ctx) { return algumDe(ctx, ['protese_valvar', 'droga_injetavel', 'cateter']) && !endocardite(ctx) && !cateterFebre(ctx); }),
    // Liberam remédio
    escolha('teste_gravidez', 'O que deu o teste de gravidez?', true, 'Ciprofloxacino e doxiciclina mudam se ela está grávida.', [
      ['negativo', 'Negativo', 'Remédio liberado por este lado.', {}, 'Teste de gravidez negativo.'],
      ['positivo', 'Positivo', 'Muda o antibiótico e o destino. Avise a obstetrícia.', {}, 'Teste de gravidez positivo.'],
      ['nao_feito', 'Ainda não fiz', 'Peça agora. Na maculosa, não atrase o tratamento por isso.', {}, 'Teste de gravidez pendente.']], precisaTesteGravidez),
    pergunta('alergia_betalactamico', 'Já teve reação grave a penicilina ou cefalosporina?', true, 'Inchaço, falta de ar ou choque depois do antibiótico. Enjoo não conta.',
      ['O esquema muda.', {}, 'Reação grave prévia a betalactâmico.'], ['Penicilinas e ceftriaxona liberadas.', {}, 'Nega reação grave a betalactâmico.'], usaBeta),
    pergunta('alergia_analgesico', 'Tem alergia a dipirona, AAS ou anti-inflamatório?', true, 'Sem essa resposta, o app não libera a dipirona.',
      ['Sem dipirona. Fica o paracetamol.', {}, 'Alergia a dipirona, AAS ou anti-inflamatório.'], ['Dipirona liberada.', {}, 'Nega alergia a dipirona, AAS e anti-inflamatórios.'], function (ctx) { return !algumDe(ctx, ['alergia_dipirona', 'alergia_aas']); }),
    pergunta('figado_doente', 'Tem doença do fígado ou bebe muito?', true, 'O fígado limpa o paracetamol. Doente, ele se machuca com a dose comum.',
      ['Paracetamol em dose menor. Na dengue, conta como risco.', {}, 'Hepatopatia ou uso abusivo de álcool.'], ['Paracetamol liberado na dose habitual.', {}, 'Nega hepatopatia e uso abusivo de álcool.'], function (ctx) { return !tem(ctx, 'hepatopatia') && (semGripeLimpa(ctx) || !nao(ctx, 'alergia_analgesico')); }),
    // Para decidir a alta
    escolha('hemograma_hoje', 'Tem hemograma hoje?', true, 'O hematócrito mostra o plasma que vazou. A plaqueta avisa.', [
      ['tenho', 'Tenho', 'Digite hematócrito, plaquetas e leucócitos.', {}, 'Hemograma disponível na unidade.'],
      ['demora', 'Demora', 'Colha já e hidrate por boca enquanto espera.', {}, 'Hemograma colhido, com resultado demorado.'],
      ['nao_tenho', 'Não tenho', 'Grupo A pode ir sem ele. Os outros precisam colher hoje em outro lugar.', {}, 'Hemograma não disponível na unidade.']], function (ctx) { return dengue(ctx) || chik(ctx) || exposto(ctx) || sim(ctx, 'galpao_rato_silvestre') || imuno(ctx) || (respondida(ctx, 'inicio') && !curta(ctx)); }),
    pergunta('bebe_bem', 'Consegue beber líquido agora?', true, 'Ofereça um copo e veja. É o teste que decide se o tratamento pode ser em casa.',
      ['Pode tratar por boca.', {}, 'Aceita líquidos por via oral.'], ['Fica até conseguir.', { sem_foco: -1 }, 'Não aceita líquidos por via oral.']),
    pergunta('apoio_casa', 'Tem alguém em casa e consegue voltar?', true, 'O plano de retorno depende de quem perceba a piora. Sozinho, na dengue, já é grupo B.',
      ['Explique o retorno para os dois.', {}, 'Tem acompanhante no domicílio e consegue retornar.'], ['Não mande para casa sem um plano.', {}, 'Sem acompanhante no domicílio ou com dificuldade de retorno.']),
    pergunta('falou_obstetricia', 'Já conversou com a obstetrícia?', true, 'Na gestação e no pós-parto, a infecção anda mais rápido e o remédio muda.',
      ['Anote o nome e a orientação.', {}, 'Caso discutido com a obstetrícia.'], ['Ligue antes da alta.', {}, 'Caso ainda não discutido com a obstetrícia.'], function (ctx) { return gestante(ctx) || puerpera(ctx); }),
    pergunta('perda_peso', 'Perdeu peso sem querer?', true, 'Febre longa com perda de peso: tuberculose, linfoma, HIV e endocardite sobem.',
      ['Investigar com pressa. Se está abatido, internado.', { endocardite: 1 }, 'Refere perda ponderal não intencional.'], ['Menos urgente.', {}, 'Nega perda ponderal.'], function (ctx) { return respondida(ctx, 'inicio') && !curta(ctx); }),
    pergunta('suor_noite', 'Acorda com a roupa molhada de suor?', true, 'Suor que obriga a trocar de roupa pesa para tuberculose e linfoma.',
      ['Máscara e escarro se tosse. Palpe gânglios.', {}, 'Refere sudorese noturna profusa.'], ['Pesa contra, não afasta.', {}, 'Nega sudorese noturna.'], function (ctx) { return respondida(ctx, 'inicio') && !curta(ctx); }),
    pergunta('investigacao_marcada', 'A investigação já tem data marcada?', true, 'Febre longa sem data de retorno se perde.',
      ['Anote no papel.', {}, 'Investigação ambulatorial agendada.'], ['Combine antes da alta.', {}, 'Investigação ainda não agendada.'], function (ctx) { return respondida(ctx, 'inicio') && !curta(ctx) && !focoClaro(ctx) && !graveFechado(ctx); }),
    pergunta('melhorou_tratamento', 'Melhorou com o que você fez?', true, 'Pulso e respiração caem junto com a febre. Se a febre cedeu e o pulso não, falta volume ou há infecção maior.',
      ['Meça de novo e decida.', {}, 'Melhora clínica após tratamento na unidade.'], ['Reveja a hipótese e repita perfusão.', { sem_foco: -2, virose_inespecifica: -2 }, 'Sem melhora clínica após tratamento na unidade.'], tratou, false)
  ];
  (function () {
    var SEMPRE = ['inicio', 'confusao', 'falta_ar', 'glasgow_habitual', 'fez_quimio', 'parto_6sem', 'alergia_betalactamico', 'alergia_analgesico', 'figado_doente', 'enchente_rato', 'carrapato_mata', 'viagem_malaria', 'galpao_rato_silvestre', 'sangramento_grave', 'dor_despropor', 'trismo_babando'];
    PERGUNTAS.forEach(function (x) { if (SEMPRE.indexOf(x.id) >= 0) { x.sempre = true; } });
  }());

  // Mesmo com choque na tela: sem estas, dengue grave vira sepse e recebe outro soro.
  PERGUNTAS.forEach(function (p) { if (['inicio', 'corpo_dolorido', 'cefaleia', 'exantema', 'vomito'].indexOf(p.id) >= 0) { p.sempre = true; } });

  // ---------- Exame ----------
  function manobra(id, sistema, nome, como, essencial, porque, n, a, se) {
    var m = { id: id, sistema: sistema, manobra: nome, como: como, essencial: essencial, porque: porque, normal: { soap: n[0], efeitos: n[1] || {} }, alterado: { texto: a[0], soap: a[1], efeitos: a[2] || {} } };
    // Exame já feito não some da tela.
    if (se) { m.se = function (ctx) { return examinado(ctx, id) || !!se(ctx); }; }
    return m;
  }
  var US = 'Ultrassom à beira do leito';
  function semCara(ctx) { return !gripal(ctx) && !faringo(ctx); }
  var EXAME = [
    manobra('estado_geral', 'Geral', 'Estado geral (alterado = prostrado, abatido demais)', 'Olhe da porta, e de novo depois do antitérmico.', true, 'Febre abate. Quem segue abatido depois que ela cede preocupa.',
      ['Bom estado geral.', { sepse: -1 }], ['Repita depois do antitérmico. Se continuar, procure sepse.', 'Estado geral comprometido.', { sepse: 1, sem_foco: -2, virose_inespecifica: -1 }]),
    manobra('consciencia', 'Neurológico', 'Alerta (alterado = sonolento ou confuso, e isso é novo)', 'Nome, dia, lugar e os meses de trás para a frente.', true, 'O cérebro é o primeiro a reclamar da falta de sangue.',
      ['Alerta e orientado.', { meningite: -1 }], ['Glicemia e antibiótico na primeira hora.', 'Alteração nova do estado de alerta.', { sepse: 2, meningite: 2, sem_foco: -3, virose_inespecifica: -3 }]),
    manobra('perfusao', 'Circulatório', 'Enchimento capilar (alterado = mais de 3 segundos ou mão fria)', 'Mão na altura do coração. Aperte a polpa do dedo por 10 segundos e solte. Sinta o pé e o joelho.', true, 'O corpo tira sangue da pele para guardar pressão. Aqui o choque aparece antes do manguito, e o betabloqueador não esconde.',
      ['Extremidades aquecidas, enchimento capilar de até 3 segundos.', { sepse: -1 }], ['Choque até afastar, mesmo com pressão normal. No calafrio a mão esfria: repita depois.', 'Extremidades frias ou enchimento capilar acima de 3 segundos.', { sepse: 3, sem_foco: -3, virose_inespecifica: -3 }]),
    manobra('rigidez_nuca', 'Neurológico', 'Rigidez de nuca (alterado = o queixo não chega ao peito)', 'Deitado e relaxado, dobre devagar. Artrose trava para todos os lados; meninge trava só para a frente.', true, 'Dobrar o pescoço estica a meninge. Nuca livre não afasta no idoso.',
      ['Sem rigidez de nuca.', { meningite: -1 }], ['Meningite. Antibiótico agora.', 'Rigidez de nuca.', { meningite: 5, sem_foco: -3, virose_inespecifica: -3 }]),
    manobra('petequias', 'Pele', 'Pontos roxos (alterado = não somem ao apertar)', 'Tire a roupa. Olhe pernas, punhos, dobras, céu da boca e olhos. Aperte com um copo.', true, 'Sangue que saiu do vaso não some ao apertar. Em quem está mal, é meningococo ou maculosa. Em quem está bem, dengue.',
      ['Sem petéquias ou púrpura.', { meningite: -1 }], ['Com mau estado, antibiótico agora. Bem disposto, hemograma hoje.', 'Lesões purpúricas que não desaparecem à vitropressão.', { dengue: 2, meningite: 2, febre_maculosa: 1, virose_inespecifica: -2, sem_foco: -3 }]),
    manobra('mucosas_hidratacao', 'Geral', 'Hidratação (alterado = boca seca, olho fundo)', 'Olhe língua, saliva e olhos.', true, 'Febre evapora água. Seco, o pulso sobe sem ser sepse.',
      ['Mucosas úmidas.', {}], ['Hidrate e meça o pulso de novo.', 'Mucosas secas.', {}]),
    manobra('esforco_resp', 'Respiratório', 'Esforço para respirar (alterado = usa pescoço, costela ou barriga)', 'Conte um minuto inteiro, sem avisar.', true, 'A respiração é o vital mais mal medido e o que mais cedo muda.',
      ['Respiração sem esforço, sem uso de musculatura acessória.', {}], ['Oxigênio se a saturação está baixa e ausculta já.', 'Esforço respiratório aumentado.', { pneumonia: 1, hantavirose: 1, sem_foco: -3, virose_inespecifica: -3 }]),
    manobra('ausculta_pulmonar', 'Respiratório', 'Pulmão (alterado = estertor, sopro ou som abolido num ponto)', 'Costas, bases e axilas. Peça para tossir e ouça de novo. Chiado difuso não conta aqui.', true, 'Estertor que fica depois da tosse é alvéolo cheio. No idoso, pode ser o único sinal.',
      ['Murmúrio vesicular presente, sem ruídos adventícios localizados.', { pneumonia: -2 }], ['Pneumonia. Com galpão ou maculosa na história, pense em plasma no alvéolo.', 'Ruídos adventícios localizados à ausculta pulmonar.', { pneumonia: 4, influenza_covid: -1, virose_inespecifica: -3, sem_foco: -3 }]),
    manobra('ausculta_cardiaca', 'Circulatório', 'Coração (alterado = sopro que não se sabia)', 'Quatro focos. Sopro leve de febre some quando ela passa: ouça de novo.', true, 'Válvula infectada vaza. Febre acelera o sangue e cria sopro inocente.',
      ['Sem sopros à ausculta.', { endocardite: -1 }], ['Repita sem febre. Se fica, ou se há prótese, droga ou petéquia: endocardite.', 'Sopro cardíaco sem registro prévio.', { endocardite: 3 }], function (ctx) { return (semCara(ctx) && !caraDengue(ctx)) || predisposto(ctx); }),
    manobra('orofaringe', 'Cabeça', 'Garganta (alterado = placa de pus ou amígdala empurrada para o meio)', 'Luz boa. Vermelhidão sozinha é vírus e conta como normal aqui.', true, 'Úvula torta quer dizer pus atrás da amígdala.',
      ['Orofaringe sem exsudato ou assimetria.', { faringoamigdalite: -2 }], ['Conte o escore. Úvula desviada: abscesso.', 'Exsudato em amígdalas ou assimetria de orofaringe.', { faringoamigdalite: 3 }], function (ctx) { return sim(ctx, 'dor_garganta') || (!focoClaro(ctx) && !caraDengue(ctx)); }),
    manobra('linfonodos', 'Pescoço', 'Ínguas (alterado = aumentadas ou doloridas)', 'Pescoço na frente e atrás, axila e virilha. Atrás e por todo lado sugere mononucleose, HIV ou linfoma.', true, 'O gânglio cresce perto da infecção. No corpo todo, a doença é geral.',
      ['Sem linfonodomegalias.', {}], ['Conta no escore da garganta. Generalizada: HIV, sífilis e mononucleose.', 'Linfonodomegalia palpável.', { faringoamigdalite: 1 }], function (ctx) { return sim(ctx, 'dor_garganta') || (respondida(ctx, 'inicio') && !curta(ctx)); }),
    manobra('abdome', 'Digestivo', 'Barriga (alterado = dor num ponto, defesa ou Murphy)', 'Quatro cantos, por último onde dói. Aperte embaixo da costela direita e peça para inspirar.', true, 'Dor com endereço é órgão inflamado. Dor difusa com barriga mole combina com dengue e vírus.',
      ['Flácido, sem dor localizada ou defesa.', { foco_abdominal: -2 }], ['Abra o capítulo de dor abdominal.', 'Dor localizada ou defesa à palpação abdominal.', { foco_abdominal: 4, virose_inespecifica: -3, sem_foco: -3 }], function (ctx) { return sim(ctx, 'dor_abdominal') || sim(ctx, 'vomito') || amarelo(ctx) || dengueSuspeita(ctx) || (semCara(ctx) && !pneumonia(ctx)); }),
    manobra('figado', 'Digestivo', 'Fígado (alterado = mais de 2 cm abaixo da costela)', 'Suba a mão da crista ilíaca até a costela, na inspiração. O ultrassom ajuda.', true, 'Na dengue, fígado grande é sinal de alarme.',
      ['Fígado não palpável abaixo de 2 cm do rebordo costal.', {}], ['Dengue: grupo C. Com olho amarelo: TGO, TGP e coagulação.', 'Hepatomegalia maior que 2 cm do rebordo costal.', { dengue: 1, malaria: 1, sem_foco: -3 }], function (ctx) { return dengueSuspeita(ctx) || amarelo(ctx) || exposto(ctx); }),
    manobra('ictericia', 'Pele', 'Olho amarelo (alterado = esclera amarela)', 'Luz do dia, pálpebra puxada para baixo. Olho vermelho sem secreção também fala de leptospirose.', true, 'A esclera mostra bilirrubina antes da pele.',
      ['Escleras anictéricas.', { leptospirose: -1, febre_amarela: -1 }], ['Não é virose simples. Transferir.', 'Icterícia.', { leptospirose: 2, febre_amarela: 2, foco_abdominal: 1, malaria: 1, sem_foco: -3, virose_inespecifica: -3 }], semCara),
    manobra('giordano', 'Urinário', 'Giordano (alterado = dor viva ao bater no flanco)', 'Mão espalmada no flanco, soco leve com a outra. Compare os lados.', true, 'O rim inchado dói quando treme dentro da cápsula.',
      ['Giordano negativo.', { pielonefrite: -1 }], ['Pielonefrite. Pergunte de pedra no rim.', 'Giordano positivo.', { pielonefrite: 4, virose_inespecifica: -3, sem_foco: -3 }], function (ctx) { return sim(ctx, 'disuria') || sim(ctx, 'dor_lombar') || (semCara(ctx) && !pneumonia(ctx) && !caraDengue(ctx)); }),
    manobra('pele_membros', 'Pele', 'Pernas, pés e dobras (alterado = área vermelha e quente)', 'Tire meia e sapato. Olhe entre os dedos, a virilha, a nádega e a região sacra do acamado.', true, 'Erisipela e abscesso escondidos são a febre sem foco que tinha foco.',
      ['Membros sem hiperemia, calor ou edema assimétrico.', { erisipela_celulite: -2 }], ['Marque a borda com caneta. Procure bolha, roxo e estalido.', 'Área de hiperemia, calor e dor em pele.', { erisipela_celulite: 4, virose_inespecifica: -3, sem_foco: -3 }], function (ctx) { return semCara(ctx) || sim(ctx, 'pele_vermelha'); }),
    manobra('pele_necrose', 'Pele', 'Bolha, roxo, estalido ou área dormente (alterado = qualquer um)', 'Aperte em volta da borda. Estalido é gás. Teste a sensibilidade com uma gaze.', true, 'A pele morre porque o vaso da fáscia entupiu. A dormência vem depois da dor.',
      ['Sem bolhas, cianose, crepitação ou anestesia da área.', {}], ['Infecção necrotizante. Cirurgia é o tratamento.', 'Bolhas, cianose, crepitação ou anestesia em área de infecção cutânea.', { erisipela_celulite: 3, sepse: 1 }], function (ctx) { return sim(ctx, 'pele_vermelha') || alterado(ctx, 'pele_membros'); }),
    manobra('exantema_exame', 'Pele', 'Manchas no corpo (alterado = há manchas que somem ao apertar)', 'Tronco, braços e coxas. Pergunte por onde começou.', true, 'Vaso dilatado some ao apertar; vaso rompido, não.',
      ['Sem exantema.', {}], ['Dengue, chikungunya, sarampo, sífilis, HIV recente ou remédio.', 'Exantema maculopapular.', { dengue: 1, chikungunya: 1, febre_maculosa: 1 }], function (ctx) { return semCara(ctx) || sim(ctx, 'exantema'); }),
    manobra('exantema_palmas', 'Pele', 'Mancha em palma, planta, punho ou tornozelo (alterado = presente)', 'Vire as mãos e olhe a sola dos pés.', true, 'A maculosa começa nas pontas. Sífilis também aparece ali.',
      ['Sem lesões em palmas, plantas, punhos ou tornozelos.', {}], ['Com carrapato ou mata: doxiciclina agora. Sem exposição, teste de sífilis.', 'Exantema em palmas, plantas, punhos ou tornozelos.', { febre_maculosa: 4 }], function (ctx) { return mancha(ctx) || alterado(ctx, 'petequias') || sim(ctx, 'carrapato_mata'); }),
    manobra('prova_laco', 'Pele', 'Prova do laço (alterado = 20 pontos ou mais no quadrado)', 'Manguito na média entre máxima e mínima, por 5 minutos. Conte no quadrado de 2,5 cm. Técnica do Ministério da Saúde, a conferir.', true, 'O aperto testa a parede do vaso. Positiva muda o grupo. Negativa não afasta dengue.',
      ['Prova do laço negativa.', {}], ['Pelo menos grupo B: hemograma hoje.', 'Prova do laço positiva.', { dengue: 3 }], function (ctx) { return dengueSuspeita(ctx) && !focoClaro(ctx) && !alterado(ctx, 'petequias') && !sim(ctx, 'sangramento'); }),
    manobra('panturrilha_exame', 'Membros', 'Panturrilhas (alterado = dor viva ao apertar)', 'Aperte as duas. Uma só, inchada: pense em trombose.', true, 'Músculo inflamado dói mais que o cansado da virose.',
      ['Panturrilhas sem dor à compressão.', {}], ['Com enchente ou olho amarelo: leptospirose.', 'Dor à compressão de panturrilhas.', { leptospirose: 3 }], function (ctx) { return sim(ctx, 'enchente_rato') || amarelo(ctx); }),
    manobra('articulacoes', 'Membros', 'Juntas (alterado = inchadas ou quentes)', 'Aperte punhos, dedos, joelhos e tornozelos. Peça para fechar a mão.', true, 'Dor sem inchaço é do corpo todo. Inchaço é da junta.',
      ['Articulações sem edema ou calor.', { chikungunya: -2 }], ['Várias: chikungunya. Uma só: pus.', 'Edema ou calor articular.', { chikungunya: 3 }], function (ctx) { return sim(ctx, 'dor_articular'); }),
    manobra('utero_loquios', 'Ginecológico', 'Útero e lóquios (alterado = útero dolorido e mole, ou cheiro ruim)', 'Palpe abaixo do umbigo. Veja o absorvente. Olhe o corte, as mamas e as panturrilhas.', true, 'O útero infectado não contrai: fica grande, mole e dói.',
      ['Útero contraído, indolor, lóquios sem odor.', { infeccao_puerperal: -2 }], ['Sepse puerperal até afastar. Antibiótico na primeira hora.', 'Útero doloroso ou lóquios com odor fétido.', { infeccao_puerperal: 4, sem_foco: -3 }], puerpera),
    manobra('us_liquido', US, 'Líquido na barriga ou na pleura (alterado = presente)', 'Convexo. Entre fígado e rim, em volta do baço, atrás da bexiga e nas duas bases do pulmão.', false, 'Na dengue, o plasma aparece ali antes de a barriga crescer. Muda o grupo.',
      ['Sem líquido livre abdominal ou derrame pleural ao ultrassom.', {}], ['Dengue: grupo C. Sem dengue: procure o foco.', 'Líquido livre abdominal ou derrame pleural ao ultrassom.', { dengue: 1 }], function (ctx) { return dengueSuspeita(ctx); })
  ];

  // ---------- Sinais vitais e escores ----------
  function sinais(ctx) {
    var L = [];
    function s(id, nivel, texto, porque, efeitos) { L.push({ id: id, nivel: nivel, texto: texto, porque: porque, efeitos: efeitos || {} }); }
    var pas = sv(ctx, 'pas'), pad = sv(ctx, 'pad'), fc = sv(ctx, 'fc'), fr = sv(ctx, 'fr'), tax = sv(ctx, 'tax'), spo2 = sv(ctx, 'spo2'), hgt = sv(ctx, 'hgt'), gl = sv(ctx, 'glasgow'), beta = tem(ctx, 'betabloqueador');
    if (hipotenso(ctx)) { s('hipotensao', 'grave', 'PA ' + (pas === null ? '?' : pas) + ' x ' + (pad === null ? '?' : pad) + ' mmHg.', 'Febre com pressão baixa é choque até afastar. Capítulo de hipotensão e choque.', { sepse: 3, sem_foco: -3, virose_inespecifica: -3 }); }
    else if (convergente(ctx)) { s('convergente', 'grave', 'PA ' + pas + ' x ' + pad + ': máxima e mínima próximas.', 'O vaso apertou para segurar o pouco sangue que resta. Na dengue, é choque. Corte de 20 mmHg: conhecimento geral, a conferir.', { dengue: 1, sepse: 1 }); }
    else if (pas !== null && pas < 110 && (tem(ctx, 'has') || anos(ctx, 65))) { s('pa_relativa', 'atencao', 'PAS ' + pas + ' mmHg em quem costuma ter mais.', 'Compare com a pressão habitual dele. Pode ser queda.', {}); }
    if (fc !== null && fc > 110) { s('fc_alta', 'atencao', 'FC ' + fc + ' bpm.', 'Febre e sede aceleram. Baixe a febre, hidrate e meça de novo. Se não cair, é outra coisa.', { sepse: 1 }); }
    if (beta && malPerfundido(ctx)) { s('beta_mascara', 'atencao', 'Betabloqueador: o pulso não avisa.', 'O remédio trava a taquicardia. Guie-se por perfusão, respiração e consciência.', {}); }
    else if (beta) { s('beta_info', 'info', 'Usa betabloqueador: pulso normal não tranquiliza.', 'Ele trava a resposta do coração à febre e ao choque.', {}); }
    if (tax !== null && tax >= 39 && fc !== null && fc < 90 && !beta) { s('fc_relativa', 'info', 'Febre alta com FC ' + fc + '.', 'Pulso lento para tanta febre: febre amarela, tifoide, legionela ou remédio que segura o coração.', {}); }
    if (fr !== null && fr > 24) { s('fr_alta', 'atencao', 'FR ' + fr + ' irpm.', 'Pulmão, acidose ou sepse. Repita depois do antitérmico, contando um minuto.', { sepse: 1, pneumonia: 1, virose_inespecifica: -2 }); }
    if (tax !== null && tax >= 40) { s('febre_40', 'atencao', 'Tax ' + br(tax, 1) + ' °C.', 'O número não diz se é grave, mas pede observação. Trabalhou no calor e está confuso: é golpe de calor, resfrie.', {}); }
    if (tax !== null && tax < 36) { s('hipotermia', 'grave', 'Tax ' + br(tax, 1) + ' °C.', 'Quem teve febre e agora está frio pode estar em sepse. Meça de novo.', { sepse: 2, sem_foco: -3 }); }
    if (tax !== null && tax < 37.8 && (anos(ctx, 65) || imuno(ctx))) { s('febre_mascarada', 'info', 'Sem febre agora, o que não tranquiliza neste paciente.', 'Idade, corticoide, defesa baixa e antitérmico escondem a febre.', {}); }
    if (spo2 !== null && spo2 < 94) { s('spo2_baixa', spo2 < 90 ? 'grave' : 'atencao', 'SpO2 ' + spo2 + '%.', 'Febre não baixa a saturação. O pulmão está envolvido.', { pneumonia: 1, hantavirose: 1, virose_inespecifica: -3, sem_foco: -3 }); }
    if (gl !== null && gl < 15 && !sim(ctx, 'glasgow_habitual')) { s('glasgow', 'grave', 'Glasgow ' + gl + '.', 'Sepse ou meningite até afastar. Glicemia agora.', { sepse: 2, meningite: 2, sem_foco: -3 }); }
    if (hgt !== null && hgt < 70) { s('hgt_baixo', 'grave', 'Glicemia ' + hgt + ' mg/dL.', 'Corrija já. Sepse, malária e fígado doente gastam o açúcar.', {}); }
    if (hgt !== null && hgt >= 250) { s('hgt_alto', 'atencao', 'Glicemia ' + hgt + ' mg/dL.', 'Infecção descompensa o diabetes. Respiração funda: pense em cetoacidose.', {}); }
    if (hgt === null && (consciencia(ctx) || tem(ctx, 'diabetes'))) { s('hgt_falta', 'atencao', 'Falta a glicemia.', 'Uma gota separa hipoglicemia de sepse.', {}); }
    var n = news2(ctx);
    if (n !== null) { s('formal_news2', 'info', 'NEWS2: ' + n + ', sem contar oxigênio' + (tem(ctx, 'dpoc') ? ' nem a escala própria do DPOC' : '') + '.', 'Junta os vitais num número. A Surviving Sepsis 2026 prefere NEWS2, MEWS ou SIRS ao qSOFA para triagem. Febre alta sozinha já soma: repita depois do antitérmico. Não faz diagnóstico.', {}); }
    if (sirs(ctx) >= 2) { s('formal_sirs', 'info', 'SIRS: ' + sirs(ctx) + ' de 4.', 'Diz que o corpo reage, não que há sepse. Uma gripe com 39 °C também faz isso.', {}); }
    if (qsofa(ctx) >= 2) { s('formal_qsofa', 'atencao', 'qSOFA: ' + qsofa(ctx) + ' de 3.', 'Positivo, preocupa. Negativo, não libera ninguém: ele perde muita sepse no começo.', { sepse: 1 }); }
    var g = grupoDengue(ctx);
    if (g && dengue(ctx)) {
      var pq = g === 'D' ? dengueGrave(ctx) : g === 'C' ? dengueAlarme(ctx) : g === 'B' ? condicaoB(ctx) : [];
      s('formal_dengue', g === 'D' ? 'grave' : g === 'C' ? 'atencao' : 'info', 'Dengue suspeita, grupo ' + g + (pq.length ? ': ' + pq.join('; ') : ', com o que foi respondido') + '.', 'Critério do Ministério: febre de 2 a 7 dias com dois itens. Aqui: ' + dengueItens(ctx).join('; ') + '.', {});
    }
    if (pneumonia(ctx)) { s('formal_crb65', 'info', 'CRB-65: ' + crb65(ctx) + ' de 4' + (sv(ctx, 'fr') === null || pas === null || pad === null ? ', faltando vitais' : '') + '.', 'Confusão, FR de 30, PA baixa e 65 anos. Zero vai para casa se satura bem. PAD de 60 pesa pouco no jovem magro.', {}); }
    if (sim(ctx, 'dor_garganta') && mcisaac(ctx) !== null) { s('formal_mcisaac', 'info', 'McIsaac: ' + mcisaac(ctx) + '.', 'Febre, sem tosse, pus e íngua; tira 1 depois dos 45. O guia da Anvisa trata com 4 e considera com 2 ou 3. O do Einstein só trata com teste positivo.', {}); }
    return L;
  }

  // ---------- Critérios: o primeiro grave da lista lidera ----------
  function criterio(id, hipotese, titulo, quando, explicacao, fonte) {
    return { id: id, hipotese: hipotese, titulo: titulo, quando: quando, explicacao: typeof explicacao === 'function' ? explicacao : fixa(explicacao), fonte: fonte };
  }
  var CRITERIOS = [
    criterio('meningite_app', 'meningite', 'Febre com nuca rígida, confusão ou mancha roxa em quem está mal (regra do app)', meningite,
      function (ctx) { return 'Antibiótico agora, sem esperar punção nem tomografia.' + (purpura(ctx) ? ' Mancha roxa com má perfusão: meningococo até afastar.' : '') + (sim(ctx, 'carrapato_mata') ? ' Teve carrapato ou mata: some doxiciclina, a ceftriaxona não cobre maculosa.' : ''); }, 'einstein_mening'),
    criterio('neutropenia_app', 'neutropenia_febril', 'Febre com quimioterapia recente, doença que baixa neutrófilo ou neutrófilos abaixo de 500', neutropenia,
      'Antibiótico até 1 hora depois da chegada, antes do hemograma. Se vier com 1.000 neutrófilos ou mais, reveja.', 'einstein_neutro'),
    criterio('puerperal_app', 'infeccao_puerperal', 'Febre no pós-parto ou pós-aborto com útero dolorido ou secreção fétida (regra do app)', puerperal,
      'O útero é o foco. Antibiótico na primeira hora e maternidade de referência: pode haver resto para retirar.', 'huab_obst'),
    criterio('amarela_app', 'febre_amarela', 'Mata ou área de risco com icterícia, sangramento ou TGO de 500 ou mais', amarela,
      function (ctx) { return (amarelo(ctx) ? 'Icterícia já é forma grave pelo manual.' : 'Há sinal de fígado ou coagulação.') + ' Leptospirose, malária e maculosa imitam: trate junto o que tem tratamento.'; }, 'ms_amarela'),
    criterio('maculosa_app', 'febre_maculosa', 'Febre com dor de cabeça, no corpo ou mancha, depois de carrapato ou mata', maculosa,
      function (ctx) { return 'Suspeita basta: doxiciclina hoje, sem esperar mancha nem exame.' + (maculosaGrave(ctx) ? ' Há sinal de gravidade: doxiciclina na veia e internação.' : ''); }, 'ms_maculosa'),
    criterio('malaria_app', 'malaria', 'Febre depois de viagem a área de malária', malaria,
      function (ctx) { return (op(ctx, 'teste_malaria', 'positivo') ? 'Teste positivo.' : 'Falta o teste, e ele é para hoje.') + (malariaGrave(ctx) ? ' Há sinal de malária grave: artesunato na veia e internação.' : ''); }, 'ms_malaria'),
    criterio('lepto_app', 'leptospirose', 'Febre com dor no corpo, panturrilha ou icterícia, e exposição a enchente ou rato', lepto,
      function (ctx) { var a = leptoAlerta(ctx); return a.length ? 'Sinal de alerta: ' + a.join('; ') + '. Antibiótico na veia e hospital de referência.' : 'Sem sinal de alerta até aqui: antibiótico por boca e retorno em 24 a 72 horas.' + (dengueSuspeita(ctx) ? ' Dengue também é possível: hidrate e não use anti-inflamatório.' : ''); }, 'ms_lepto'),
    criterio('hanta_app', 'hantavirose', 'Exposição a roedor silvestre com sinal no pulmão ou no hemograma (regra do app)', hanta,
      'O pulmão pode encher em horas. Pouco soro, oxigênio e hospital com terapia intensiva agora.', 'ms_hanta'),
    criterio('abdome_app', 'foco_abdominal', 'Febre com dor abdominal localizada, icterícia com dor ou infecção da pelve (regra do app)', barriga,
      function (ctx) { return (amarelo(ctx) ? 'Olho amarelo com febre e dor: colangite, que precisa de drenagem.' : pelve(ctx) ? 'Dor com corrimento: infecção da pelve. Teste de gravidez.' : 'Há um ponto de dor.') + ' Abra o capítulo de dor abdominal para fechar o órgão.'; }, 'raciocinio'),
    criterio('endocardite_app', 'endocardite', 'Febre com sopro novo e risco, ou com prótese ou droga injetável sem outro foco (regra do app)', endocardite,
      'Os critérios de Duke 2023 precisam de hemocultura e ecocardiograma. Aqui o trabalho é não apagar a prova: colher antes do antibiótico, se ele estiver estável.', 'msd_duke'),
    criterio('sepse_app', 'sepse', 'Infecção com sinal de disfunção de órgão', sepse,
      function (ctx) { var d = disfuncoes(ctx); return (d.length ? 'Disfunção: ' + d.join('; ') + '.' : 'Sem baço: a febre pode virar choque em horas.') + (malPerfundido(ctx) ? ' Tratar como choque: antibiótico em até 1 hora e volume.' : ' Sepse provável: antibiótico em até 1 hora.'); }, 'hcuftm2026'),
    // Moderadas: o específico antes do geral
    criterio('necrotizante_app', 'erisipela_celulite', 'Infecção de pele com sinal de necrose (regra do app)', necrotizante,
      'Dor fora de proporção, bolha, roxo, estalido ou dormência. O antibiótico não chega onde não há sangue: precisa de cirurgia.', 'anvisa_aps'),
    criterio('dengue_alarme_app', 'dengue', 'Suspeita de dengue com sinal de alarme ou choque', function (ctx) { return (dengueGrave(ctx).length || dengueAlarme(ctx).length) && dengue(ctx); },
      function (ctx) { return (grupoDengue(ctx) !== 'D' && emAlgumMomento(ctx, function (m) { return dengueGrave(m).length > 0; }) ? 'Foi grupo D; agora em fase de manutenção. ' : '') + 'Grupo ' + grupoDengue(ctx) + ': ' + dengueGrave(ctx).concat(dengueAlarme(ctx)).join('; ') + '. Soro na veia agora, pelo peso.'; }, 'ms_dengue'),
    criterio('pneumonia_app', 'pneumonia', 'Febre com alteração localizada no pulmão', pneumonia,
      function (ctx) { return 'CRB-65 de ' + crb65(ctx) + '.' + (abaixo(ctx, 'spo2', 92) ? ' Saturação abaixo de 92%: internar.' : '') + ' Tuberculose, se tosse há 3 semanas ou mais.'; }, 'sbpt2018'),
    criterio('pielo_app', 'pielonefrite', 'Febre com ardor para urinar ou Giordano positivo (regra do app)', rim,
      function (ctx) { return (homem(ctx) ? 'O rim ou a próstata entrou. Pense em obstrução.' : 'A infecção chegou ao rim.') + ' Pedra com febre é urgência de urologia.'; }, 'anvisa_aps'),
    criterio('pele_app', 'erisipela_celulite', 'Área de pele vermelha, quente e dolorida com febre', function (ctx) { return pele(ctx) && !necrotizante(ctx); },
      'Sem sinal de necrose até aqui. Marque a borda e reveja em 24 a 48 horas (prazo: regra do app).', 'anvisa_aps'),
    criterio('chik_app', 'chikungunya', 'Febre com juntas inchadas dos dois lados', chik,
      'Combina com chikungunya. Dengue não está afastada: hidrate igual e não use anti-inflamatório.', 'ms_chik'),
    criterio('dengue_app', 'dengue', 'Febre de até 7 dias com dois ou mais itens do Ministério da Saúde', dengue,
      function (ctx) { var b = condicaoB(ctx); return b.length ? 'Grupo B: ' + b.join('; ') + '. Hemograma hoje, antes de decidir a alta.' : 'Grupo A até aqui: casa, com líquido e retorno marcado.'; }, 'ms_dengue'),
    criterio('gripal_app', 'influenza_covid', 'Febre com tosse ou garganta e sintoma no corpo', gripal,
      function (ctx) { return srag(ctx) ? 'Com falta de ar ou saturação baixa: síndrome respiratória aguda grave. Interna.' : riscoGripe(ctx).length ? 'Tem condição de risco (' + riscoGripe(ctx).join(', ') + '): oseltamivir sem esperar teste.' : 'Sem condição de risco: sintomático e retorno.'; }, 'ms_influenza'),
    criterio('garganta_app', 'faringoamigdalite', 'Dor de garganta com pus, ou boca que não abre', faringo,
      function (ctx) { var m = mcisaac(ctx); return abscesso(ctx) ? 'Boca travada ou baba: abscesso. Precisa de drenagem.' : m === null ? 'Falta dado para o escore: idade, tosse e íngua.' : gargantaTrata(ctx) ? 'Escore ' + m + ': antibiótico.' : gargantaDuvida(ctx) ? 'Escore ' + m + ': a decisão é sua. Teste rápido ajuda, se houver.' : 'Escore ' + m + ': é vírus.'; }, 'anvisa_aps'),
    criterio('virose_app', 'virose_inespecifica', 'Febre de até 7 dias com sintoma de vírus, sem foco nem alarme', function (ctx) { return virose(ctx) && !artriteSeptica(ctx); },
      'Nada sugere bactéria hoje. Explique o que faria voltar.', 'raciocinio'),
    criterio('sem_foco_app', 'sem_foco', 'Tudo respondido e examinado, sem foco e sem alarme (regra do app)',
      function (ctx) {
        return !focoClaro(ctx) && !faltaParaAlta(ctx, 'sem_foco').length && !REDFLAGS.some(function (f) { return !f.duvida && f.quando(ctx); }) &&
          !CRITERIOS.some(function (k) { return k.id !== 'sem_foco_app' && k.quando(ctx); });
      }, function (ctx) { return prolongada(ctx) ? 'Febre de 21 dias ou mais: precisa de investigação com data, não de antibiótico.' : 'O foco pode aparecer amanhã. Reexame em 24 a 48 horas (prazo: regra do app).'; }, 'raciocinio')
  ];

  // ---------- Red flags ----------
  // duvida: true = ponto em aberto; segura a alta, sem mandar transferir. guarda = não some quando os vitais melhoram.
  function flag(id, quando, texto, acao, fonte, duvida) { return { id: id, quando: quando, texto: texto, acao: acao, fonte: fonte, duvida: !!duvida }; }
  var REDFLAGS = [
    flag('rf_choque', function (ctx) { return malPerfundido(ctx) && !dengue(ctx) && !hanta(ctx); }, 'Febre com má perfusão.', 'Dois acessos, volume, antibiótico em até 1 hora. Pressão que não sobe: capítulo de hipotensão e choque.', 'ssc2026'),
    flag('rf_dengue_orgao', function (ctx) { return dengueGrave(ctx).length > 0 && !dengueChoque(ctx); }, 'Dengue grave: órgão afetado, sem choque agora.', 'Soro em etapas de 10 mL/kg, com ausculta. Antibiótico junto, porque pode ser sepse. Terapia intensiva.', 'ms_dengue'),
    flag('rf_dengue_choque', dengueChoque, 'Dengue grave, com choque ou sangramento grande.', 'Enquanto houver choque: soro fisiológico 20 mL/kg em até 20 minutos e reavaliar. Melhorou: seguir como grupo C. Transferir para terapia intensiva.', 'ms_dengue'),
    flag('rf_dengue_plaquetas', function (ctx) { return dengue(ctx) && labAbaixo(ctx, 'plaquetas', 20000); }, 'Dengue com plaquetas abaixo de 20.000.', 'Internar, mesmo sem sangramento (regra do app: o manual não traz este corte). Sem injeção no músculo. Plaqueta não se transfunde só pelo número.', 'raciocinio'),
    flag('rf_dengue_antitrombotico', function (ctx) { return dengue(ctx) && algumDe(ctx, ['antiagregante', 'anticoagulante']) && labAbaixo(ctx, 'plaquetas', 50000); }, 'Dengue com plaquetas abaixo de 50.000 em quem usa antitrombótico.', 'Internar. Manter, trocar ou suspender: ver o passo do antitrombótico.', 'ms_dengue'),
    flag('rf_pielo_gestante', function (ctx) { return gestante(ctx) && rim(ctx); }, 'Gestante com infecção urinária e febre.', 'Antibiótico na veia e internação em maternidade.', 'anvisa_aps'),
    flag('rf_dengue_alarme', function (ctx) { return dengueAlarme(ctx).length > 0 && !dengueGrave(ctx).length; }, 'Dengue com sinal de alarme.', 'Soro fisiológico 10 mL/kg na primeira hora, hematócrito e internação.', 'ms_dengue'),
    flag('rf_meningite', meningite, 'Meningite ou doença meningocócica.', 'Dexametasona e ceftriaxona agora. Máscara, notificação e transferência.', 'einstein_mening'),
    flag('rf_sepse', function (ctx) { return sepse(ctx) && !malPerfundido(ctx); }, 'Infecção com disfunção de órgão, ou paciente sem baço.', 'Antibiótico em até 1 hora. Hemocultura antes, só se não atrasar.', 'ssc2026'),
    flag('rf_neutropenia', neutropenia, 'Febre com neutropenia possível.', 'Antibiótico na primeira hora, mesmo que ele esteja bem.', 'einstein_neutro'),
    flag('rf_puerperal', puerperal, 'Infecção do útero no pós-parto ou pós-aborto.', 'Antibiótico na veia e maternidade de referência.', 'huab_obst'),
    flag('rf_maculosa_grave', maculosaGrave, 'Febre maculosa com sinal de gravidade.', 'Doxiciclina já, na veia se houver; por boca se for o que há e ele engole. Transferir.', 'ms_maculosa'),
    flag('rf_lepto_alerta', function (ctx) { return leptoAlerta(ctx).length > 0; }, 'Leptospirose com sinal de alerta.', 'Ceftriaxona na veia e hospital com diálise. Soro em etapas, com ausculta.', 'ms_lepto'),
    flag('rf_amarela', amarela, 'Suspeita de febre amarela com fígado ou sangue envolvido.', 'Hospital com terapia intensiva. Sem paracetamol, AAS ou anti-inflamatório.', 'ms_amarela'),
    flag('rf_malaria', malaria, 'Malária possível.', 'Teste hoje. Sinal de gravidade: artesunato, combinado com a vigilância.', 'ms_malaria'),
    flag('rf_hanta', hanta, 'Hantavirose possível, com pulmão ou sangue alterado.', 'Oxigênio, pouco soro e terapia intensiva.', 'ms_hanta'),
    flag('rf_necrotizante', necrotizante, 'Infecção necrotizante da pele.', 'Antibiótico agora e cirurgia. Não espere imagem.', 'anvisa_aps'),
    flag('rf_abscesso', abscesso, 'Abscesso na garganta ou via aérea em risco.', 'Sentado, sem forçar o abaixador. Otorrino e transferência.', 'raciocinio'),
    flag('rf_abdome', barriga, 'Foco abdominal.', 'Capítulo de dor abdominal. Jejum, antibiótico e cirurgia.', 'raciocinio'),
    flag('rf_endocardite', endocardite, 'Endocardite possível.', 'Três hemoculturas de lugares diferentes, se estável, e hospital com ecocardiograma.', 'msd_duke'),
    flag('rf_cateter', cateterFebre, 'Febre com cateter ou sonda, sem outro foco.', 'O cateter é o foco até afastar. Hemocultura, antibiótico e hospital.', 'raciocinio'),
    flag('rf_junta', artriteSeptica, 'Uma junta só, quente e inchada.', 'Pus até puncionar. Punção antes do antibiótico, se ele estiver estável, e ortopedia hoje.', 'raciocinio'),
    flag('rf_srag', srag, 'Síndrome respiratória aguda grave.', 'Máscara, oxigênio se baixa a saturação, oseltamivir e internação. Abra o capítulo de dispneia.', 'ms_influenza'),
    flag('rf_pneumonia', function (ctx) { return pneumonia(ctx) && (crbSemIdade(ctx) >= 2 || abaixo(ctx, 'spo2', 92) || defesaBaixa(ctx)); }, 'Pneumonia com sinal de gravidade ou defesa baixa.', 'Antibiótico na veia antes de sair e internação.', 'sbpt2018'),
    flag('rf_amarelo', function (ctx) { return amarelo(ctx) && !lepto(ctx) && !amarela(ctx) && !barriga(ctx); }, 'Febre com icterícia.', 'Leptospirose, via biliar, hepatite, hemólise ou malária. Exames hoje, na referência.', 'raciocinio'),
    flag('rf_sangramento', function (ctx) { return (sim(ctx, 'sangramento') || sim(ctx, 'sangramento_grave')) && !dengueSuspeita(ctx) && !lepto(ctx) && !maculosa(ctx) && !amarela(ctx); }, 'Febre com sangramento.', 'Hemograma e coagulação hoje. Leucemia aguda também começa assim.', 'raciocinio'),
    flag('rf_calor', function (ctx) { return acima(ctx, 'tax', 40) && consciencia(ctx); }, 'Temperatura acima de 40 °C com confusão.', 'Resfrie agora com água e vento, enquanto procura a causa. Golpe de calor e reação a remédio também fazem isso.', 'raciocinio'),
    flag('rf_ascite', function (ctx) { return tem(ctx, 'hepatopatia') && sim(ctx, 'ascite'); }, 'Cirrose com ascite e febre.', 'Peritonite até puncionar o líquido. Hospital hoje, mesmo sem dor.', 'raciocinio'),
    flag('rf_rim_dilatado', function (ctx) { return rim(ctx) && op(ctx, 'us_rim_visto', 'dilatado'); }, 'Rim dilatado com febre.', 'Antibiótico na veia e urologia hoje, para abrir.', 'raciocinio'),
    flag('rf_utero', function (ctx) { return gestante(ctx) && sim(ctx, 'queixa_obstetrica'); }, 'Gestante com febre e queixa obstétrica.', 'Maternidade agora: infecção dentro do útero até afastar.', 'raciocinio'),
    // Pontos em aberto
    flag('rf_sepse_discreta', function (ctx) { return sepseDiscreta(ctx).length >= 2; }, 'Idoso ou betabloqueador, com sinais discretos.', 'O pulso e a febre podem não subir nele. Veja perfusão e urina, peça creatinina e meça de novo em 1 hora.', 'raciocinio', true),
    flag('rf_pa_isolada', function (ctx) { return paIsolada(ctx) && !(sv(ctx, 'pasHabitual') !== null && sv(ctx, 'pasHabitual') <= 105); }, 'Pressão baixa isolada, com boa perfusão.', 'Meça de novo em 5 a 10 minutos e pergunte a pressão habitual. Se cair ou surgir outro sinal, conduza como choque.', 'raciocinio', true),
    flag('rf_rim_aberto', function (ctx) { return rim(ctx) && sim(ctx, 'pedra_rim') && !op(ctx, 'us_rim_visto', 'normal') && !op(ctx, 'us_rim_visto', 'dilatado'); }, 'Infecção urinária com risco de obstrução.', 'Ultrassom do rim hoje, antes da alta.', 'raciocinio', true),
    flag('rf_dor_funda', function (ctx) { return sim(ctx, 'dor_funda') && !necrotizante(ctx); }, 'Dor forte num lugar só, com febre.', 'Infecção funda pode começar com pele normal. Examine de novo em 1 a 2 horas e discuta com a cirurgia.', 'raciocinio', true),
    flag('rf_cirrose', function (ctx) { return tem(ctx, 'hepatopatia') && !sim(ctx, 'ascite') && (lab(ctx, 'leucocitos') === null || lab(ctx, 'creatinina') === null || lab(ctx, 'bilirrubina_total') === null); }, 'Doença do fígado com febre.', 'Hemograma, creatinina e bilirrubina antes de decidir.', 'raciocinio', true),
    flag('rf_hipoglicemia', function (ctx) { return abaixo(ctx, 'hgt', 70); }, 'Glicemia baixa.', 'Corrigir e examinar de novo.', 'raciocinio', true),
    flag('rf_petequias', function (ctx) { return alterado(ctx, 'petequias') && !meningite(ctx) && !hemogramaVisto(ctx); }, 'Pontos roxos na pele, em quem está bem.', 'Hemograma com plaquetas hoje. Piorou o estado geral: trate como meningococo.', 'raciocinio', true),
    flag('rf_meningite_aberta', function (ctx) {
      if (meningite(ctx) || !sim(ctx, 'cefaleia')) { return false; }
      if (tem(ctx, 'hiv') && !hivControlado(ctx)) { return true; }
      if (gripal(ctx) || focoClaro(ctx)) { return false; }
      if (medidas(ctx).length && sim(ctx, 'melhorou_tratamento') && normal(ctx, 'rigidez_nuca') && normal(ctx, 'consciencia')) { return false; }
      return anos(ctx, 65) || imuno(ctx) || sim(ctx, 'antibiotico_recente');
    }, 'Dor de cabeça com febre, em quem pode esconder meningite.', 'Observe, repita nuca, pele e consciência depois do antitérmico. Na dúvida, punção.', 'raciocinio', true),
    flag('rf_imuno', function (ctx) { return imuno(ctx) && !neutropenia(ctx) && !sepse(ctx) && !(tem(ctx, 'hiv') && hivControlado(ctx) && !defesaBaixa(ctx)) && (lab(ctx, 'leucocitos') === null || lab(ctx, 'creatinina') === null || (tem(ctx, 'doenca_hematologica') && lab(ctx, 'neutrofilos') === null)); }, 'Defesa baixa com febre.', 'Hemograma (na doença do sangue, com neutrófilos) e creatinina antes de decidir. Combine com quem acompanha.', 'raciocinio', true),
    flag('rf_idoso', function (ctx) { return anos(ctx, 65) && !imuno(ctx) && !focoClaro(ctx) && !gripal(ctx) && !dengue(ctx) && !sepse(ctx) && (lab(ctx, 'leucocitos') === null || lab(ctx, 'urina_piocitos') === null); }, 'Febre sem foco depois dos 65.', 'Hemograma e urina antes da alta. Radiografia de tórax, se houver.', 'raciocinio', true),
    flag('rf_hanta_aberta', function (ctx) { return riscoHanta(ctx) && !hanta(ctx) && !focoClaro(ctx) && !(hemogramaVisto(ctx) && sv(ctx, 'spo2') !== null && !(labAbaixo(ctx, 'plaquetas', 150000) && !dengue(ctx))); }, 'Exposição a rato silvestre, ainda sem sinal de pulmão.', 'Saturação e hemograma antes da alta. Plaqueta baixa: repetir os dois em horas e avisar a vigilância. Voltar na hora se faltar ar.', 'ms_hanta', true),
    flag('rf_amarela_aberta', function (ctx) { return riscoAmarela(ctx) && (sim(ctx, 'viagem_malaria') || sim(ctx, 'vomito') || (moido(ctx) && cabeca(ctx))) && !amarela(ctx) && !vacinado(ctx) && !gripal(ctx) && !focoClaro(ctx) && (lab(ctx, 'tgo') === null || lab(ctx, 'creatinina') === null); }, 'Mata ou viagem, sem vacina de febre amarela confirmada.', 'TGO, creatinina e coagulação hoje. TGO de 500 ou creatinina de 1,3: internar.', 'ms_amarela', true),
    flag('rf_sopro', function (ctx) { return alterado(ctx, 'ausculta_cardiaca') && !endocardite(ctx); }, 'Sopro que não se conhecia.', 'Ouça de novo sem febre. Se fica: hemocultura e ecocardiograma antes de antibiótico.', 'raciocinio', true),
    flag('rf_protese', function (ctx) { return algumDe(ctx, ['protese_valvar', 'droga_injetavel', 'cateter']) && !endocardite(ctx) && !cateterFebre(ctx) && !sim(ctx, 'hemocultura_colhida'); }, 'Prótese, cateter ou droga injetável, mesmo com outra causa provável.', 'Hemoculturas antes de qualquer antibiótico e retorno em 48 horas (prazo: regra do app).', 'raciocinio', true),
    flag('rf_obstetrica', function (ctx) { return (gestante(ctx) || puerpera(ctx)) && !puerperal(ctx) && !(gestante(ctx) && gripal(ctx) && !srag(ctx) && nao(ctx, 'queixa_obstetrica')) && !sim(ctx, 'falou_obstetricia'); }, 'Gestante ou puérpera com febre.', 'Fale com a obstetrícia antes da alta. Olhe útero, mamas, corte, urina e panturrilha.', 'huab_obst', true),
    flag('rf_prolongada', function (ctx) { return respondida(ctx, 'inicio') && !curta(ctx) && !focoClaro(ctx) && !graveFechado(ctx) && !sim(ctx, 'investigacao_marcada'); }, 'Febre há mais de uma semana, sem explicação.', 'Hemograma, urina, radiografia, HIV, sífilis e hemocultura, com data de retorno. Sem antibiótico às cegas.', 'raciocinio', true),
    flag('rf_news2', function (ctx) { var n = news2(ctx); return n !== null && n >= 5 && !sepse(ctx) && !dengueGrave(ctx).length && !meningite(ctx); }, 'NEWS2 de 5 ou mais agora.', 'Trate febre e sede, meça de novo em cerca de 1 hora. Se não cair, conduza como sepse possível: antibiótico em até 3 horas (Surviving Sepsis 2026).', 'news2', true)
  ];
  REDFLAGS.forEach(function (f) { if (['rf_petequias', 'rf_meningite_aberta', 'rf_hanta_aberta', 'rf_amarela_aberta'].indexOf(f.id) >= 0) { f.guarda = true; } });

  // ---------- Remédios e passos ----------
  function passo(ordem, id, texto, curtaT, dose, porque, fonte, se) {
    var p = { ordem: ordem, id: id, texto: texto, dose: dose ? (typeof dose === 'function' ? dose : fixa(dose)) : fixa(null), porque: porque, fonte: fonte, conferir: true };
    if (curtaT) { p.doseCurta = typeof curtaT === 'function' ? curtaT : fixa(curtaT); }
    if (se) { p.se = se; }
    return p;
  }
  function alergia(ctx) { return tem(ctx, 'alergia_conhecida') ? ' Alergia marcada: conferir o nome antes.' : ''; }
  function semBeta(ctx) { return sim(ctx, 'alergia_betalactamico'); }
  function perguntaBeta(ctx) { return respondida(ctx, 'alergia_betalactamico') ? '' : ' Pergunte antes por reação grave a penicilina ou cefalosporina.'; }
  function semOral(ctx) { return sim(ctx, 'vomito_persistente') || nao(ctx, 'bebe_bem') || consciencia(ctx) || abscesso(ctx); }
  function rimDoente(ctx) { return algumDe(ctx, ['drc', 'dialise']) || labAcima(ctx, 'creatinina', 1.5); }
  function figado(ctx) { return tem(ctx, 'hepatopatia') || sim(ctx, 'figado_doente'); }
  function alergicoDipirona(ctx) { return algumDe(ctx, ['alergia_dipirona', 'alergia_aas']) || sim(ctx, 'alergia_analgesico'); }
  function alergiaRespondida(ctx) { return alergicoDipirona(ctx) || nao(ctx, 'alergia_analgesico'); }
  function figadoRespondido(ctx) { return figado(ctx) || nao(ctx, 'figado_doente'); }
  function impedeDipirona(ctx) { return alergicoDipirona(ctx) || gestante(ctx) || amamenta(ctx) || malPerfundido(ctx) || abaixo(ctx, 'pas', 100) || tem(ctx, 'doenca_hematologica') || quimio(ctx) || neutropenia(ctx); }
  function podeDipirona(ctx) { return nao(ctx, 'alergia_analgesico') && sv(ctx, 'pas') !== null && !impedeDipirona(ctx); }
  function podeParacetamol(ctx) { return figadoRespondido(ctx) && !(amarela(ctx) && amarelo(ctx)) && !labAcima(ctx, 'tgo', 999); }

  // Antitérmico para conforto. Dose por boca: Ministério da Saúde.
  function antitermico(ordem) {
    return [
      passo(ordem, 'metoclopramida', 'Vômito: metoclopramida na veia, devagar.', 'Metoclopramida 10 mg EV lenta', function (ctx) {
        return 'Metoclopramida 10 mg EV em pelo menos 3 minutos, até de 8 em 8 h; correr rápido dá agitação.' + (rimDoente(ctx) ? ' Rim doente: metade da dose; se grave, um quarto.' : '') + (figado(ctx) ? ' Fígado muito doente: metade da dose.' : '') + (amamenta(ctx) ? ' Amamentando: a bula não recomenda.' : '') + ' Parkinson ou epilepsia: não usar.' + (tem(ctx, 'doenca_neuro') ? ' Ele tem doença neurológica: confira qual.' : '') + (anos(ctx, 65) ? ' Idoso: mais risco de sonolência e tremor.' : '') + alergia(ctx);
      }, 'Sem vômito ele se hidrata pela boca, e pode ir para casa.', 'bula_metoclo', function (ctx) { return sim(ctx, 'vomito') && !consciencia(ctx) && !sim(ctx, 'sangramento_grave') && !barriga(ctx); }),
      passo(ordem, 'soro_vomito', 'Não segura líquido: soro na veia e tentar a boca de novo.', 'SF 0,9% em etapas', function (ctx) {
        return (algumDe(ctx, ['cardiopatia', 'drc', 'dialise']) ? 'SF 0,9% 250 mL' : 'SF 0,9% 500 mL') + ' e reavaliar pulso, mucosa e ausculta (volume: regra do app). Depois, goles a cada poucos minutos.';
      }, 'Repõe o que saiu até o estômago aceitar.', 'raciocinio', function (ctx) { return semOral(ctx) && !dengue(ctx) && !malPerfundido(ctx); }),
      passo(ordem, 'dipirona', 'Febre ou dor: dipirona.', 'Dipirona 500 mg a 1 g', function (ctx) { return (semOral(ctx) ? 'Dipirona 1 g EV lenta, no máximo 1 mL por minuto.' : 'Dipirona 500 mg a 1 g por boca a cada 6 h. EV: 1 g lenta, no máximo 1 mL por minuto.') + ' O manual da dengue usa 500 mg; o da chikungunya, 1 g.' + ' G6PD, porfiria ou metotrexato: não usar.' + alergia(ctx); },
        'Baixa o termostato e a dor. Alivia, e deixa ver se o pulso alto era só da febre. Correr rápido derruba a pressão.', 'ms_chik', podeDipirona),
      passo(ordem, 'paracetamol', 'Febre ou dor: paracetamol.', function (ctx) { return figado(ctx) ? 'Paracetamol 500 mg, dose reduzida' : 'Paracetamol 500 a 750 mg por boca'; }, function (ctx) {
        return (figado(ctx) ? 'Paracetamol 500 mg por boca a cada 8 h (limite para fígado doente: não confirmado). Hepatite ou icterícia: não usar.' : 'Paracetamol 500 a 750 mg por boca a cada 6 h; máximo de ' + (riscoAmarela(ctx) && !vacinado(ctx) ? '3 g por dia, por causa do risco de febre amarela.' : '4 g por dia, somando gotas e antigripais.')) + (semOral(ctx) ? ' Não está engolindo bem: esperar.' : '') + alergia(ctx);
      }, 'Não mexe com plaqueta nem estômago. É a escolha na gestação, na pressão baixa e na alergia à dipirona.', 'ms_dengue', function (ctx) { return podeParacetamol(ctx) && !podeDipirona(ctx); }),
      passo(ordem, 'analgesico_falta', 'Antitérmico: falta responder.', 'Antitérmico: ver o que falta', function (ctx) {
        var L = [];
        if (!alergiaRespondida(ctx)) { L.push('alergia a dipirona, AAS ou anti-inflamatório'); }
        if (!figadoRespondido(ctx)) { L.push('doença do fígado ou álcool'); }
        if (sv(ctx, 'pas') === null) { L.push('medir a pressão'); }
        return L.length ? 'Falta: ' + L.join('; ') + '.' : 'Dipirona e paracetamol têm impedimento neste caso. Compressa morna e decisão com a referência.';
      }, 'São os dois remédios mais usados. Cada um tem uma trava.', 'raciocinio', function (ctx) { return !podeDipirona(ctx) && !podeParacetamol(ctx); })
    ];
  }

  function hemocultura(ordem) { return passo(ordem, 'hemocultura', 'Hemocultura antes do antibiótico, só se não atrasar.', 'Hemocultura, se não atrasar', 'Dois lugares diferentes. Sem frasco na unidade: não espere, faça o antibiótico.', 'É a chance de saber o nome da bactéria. Depois da primeira dose, ela some.', 'hcuftm2026'); }
  function volume(ordem) {
    return passo(ordem, 'volume', 'Má perfusão: cristaloide em etapas, reavaliando a cada uma.', function (ctx) { return algumDe(ctx, ['cardiopatia', 'drc', 'dialise']) ? '250 mL e ausculta' : '500 mL e reavaliar'; }, function (ctx) {
      var p = peso(ctx), cuidado = algumDe(ctx, ['cardiopatia', 'drc', 'dialise']);
      return (cuidado ? 'Coração ou rim doente: 250 mL em 15 a 30 min, com ausculta e saturação depois de cada etapa. ' : 'SF 0,9% ou Ringer, 500 mL em 15 a 30 min, e reavaliar (tamanho da etapa: regra do app). ') +
        (cuidado ? 'Total: decidir a cada etapa, com a referência.' : p === null ? 'Total sugerido: pelo menos 30 mL/kg nas primeiras 3 horas. Informe o peso.' : 'Total sugerido: cerca de ' + br(p * 30, 0) + ' mL nas primeiras 3 horas (30 mL/kg; obeso: peso ajustado).') + ' Parar se surgir estertor ou a saturação cair. PAM abaixo de 65 apesar disso: noradrenalina, no capítulo de hipotensão e choque.';
    }, 'O vaso abriu e vazou. Encher devolve pressão, mas o excesso vai para o pulmão. O enchimento capilar diz quando parar.', 'ssc2026', malPerfundido);
  }
  // Antibiótico pelo foco: mesmos esquemas do capítulo de choque (HC-UFTM 2026).
  var CEF = ' Correr em pelo menos 30 min; nunca na mesma linha com Ringer ou cálcio.';
  function doseSepse(ctx) {
    if (semBeta(ctx) && gestante(ctx)) { return 'Alergia grave na gestante: sem ceftriaxona e sem ciprofloxacino. Ligar já para a referência.'; }
    if (semBeta(ctx)) { return 'Alergia grave: sem ceftriaxona. Pulmão: levofloxacino 750 mg EV (SBPT 2018, uso EV a conferir). Urinário: ciprofloxacino 400 mg EV. Abdominal: ciprofloxacino 400 mg EV mais metronidazol 500 mg EV. Outros focos: esquema não confirmado, decidir já com a referência.'; }
    var L = [];
    if (pneumonia(ctx)) { L.push('Pulmão: ceftriaxona 2 g EV mais azitromicina 500 mg por boca ou claritromicina 500 mg EV em 60 min (QT longo: não usar)'); }
    if (rim(ctx)) { L.push('Urina: ceftriaxona 2 g EV'); }
    if (barriga(ctx) || puerperal(ctx)) { L.push('Barriga ou pelve: ceftriaxona 2 g EV mais metronidazol 500 mg EV'); }
    if (pele(ctx)) { L.push(necrotizante(ctx) ? 'Pele com necrose: ceftriaxona 2 g EV mais clindamicina 600 mg EV (ponte; períneo ou diabético: somar metronidazol 500 mg EV; vancomicina, se houver)' : 'Pele: oxacilina 2 g EV'); }
    if (!L.length) { L.push('Sem foco: ceftriaxona 2 g EV (escolha do app para unidade pequena, a confirmar). O HC-UFTM usa cefepime 2 g mais metronidazol 500 mg EV'); }
    return L.join('. ') + '. A primeira dose é cheia, sem esperar creatinina.' + CEF + perguntaBeta(ctx) + alergia(ctx);
  }
  function antibioticoSepse(ordem) { return passo(ordem, 'antibiotico', 'Antibiótico na veia, pelo foco, em até 1 hora.', function (ctx) { return semBeta(ctx) ? 'Antibiótico já, sem betalactâmico' : 'Antibiótico pelo foco, em até 1 hora'; }, doseSepse,
    'No choque ou na sepse provável, até 1 hora. Se a sepse é só possível e não há choque, dá para investigar rápido e decidir em até 3 horas.', 'hcuftm2026'); }

  function ceftriaxonaUma(ordem, id, texto, dose, porque, fonte, se) {
    return passo(ordem, id, texto, function (ctx) { return semBeta(ctx) ? 'Alergia grave: outro esquema' : respondida(ctx, 'alergia_betalactamico') ? dose.split(',')[0] : 'Alergia grave? Se não, ' + dose.charAt(0).toLowerCase() + dose.split(',')[0].slice(1); },
      function (ctx) { return semBeta(ctx) ? 'Reação grave a betalactâmico: não usar. Combinar o esquema com a referência.' : dose + CEF + perguntaBeta(ctx) + alergia(ctx); }, porque, fonte, se);
  }

  // Doxiciclina: maculosa e leptospirose.
  function doxiciclina(ordem) {
    return [
      passo(ordem, 'doxiciclina', 'Doxiciclina agora, sem esperar exame.', 'Doxiciclina 100 mg de 12 em 12 h', function (ctx) {
        return 'Doxiciclina 100 mg a cada 12 h, ' + (maculosaGrave(ctx) || semOral(ctx) ? 'EV (diluição: ver a bula). Sem a injetável e ele engole: por boca já, e transferir.' : 'por boca, com água e sentado.') + ' Por 7 dias, ou até 3 dias depois de a febre passar.' + (figado(ctx) ? ' Fígado doente: combinar, mas não atrasar.' : '') + alergia(ctx);
      }, 'Entra na célula onde a bactéria mora. Penicilina e ceftriaxona não entram. Nos primeiros 5 dias, muda o final.', 'sp_maculosa', function (ctx) { return !gestante(ctx) && (maculosa(ctx) || (amarela(ctx) && sim(ctx, 'carrapato_mata')) || (meningite(ctx) && sim(ctx, 'carrapato_mata'))); }),
      passo(ordem, 'doxi_gestante', 'Gestante: doxiciclina é a primeira opção também aqui. Ligue para a obstetrícia ao mesmo tempo.', 'Doxiciclina 100 mg de 12 em 12 h', 'Doxiciclina 100 mg a cada 12 h (CDC; as notas do Ministério de 2025 e 2026 mandam tratar todo suspeito e não falam da gestante). Explique risco e benefício e registre. Alternativa citada: cloranfenicol 500 mg por boca a cada 6 h; grave, 1 g EV a cada 6 h, com mais mortes nos estudos do CDC. A decisão é sua.', 'A doença pode matar a mãe em dias. Poucos dias de doxiciclina pesam menos que esperar.', 'cdc_maculosa', function (ctx) { return gestante(ctx) && maculosa(ctx); })
    ];
  }

  // ---------- Pneumonia: onde tratar ----------
  function pneumoniaInterna(ctx) { return defesaBaixa(ctx) || crbSemIdade(ctx) >= 2 || abaixo(ctx, 'spo2', 92) || semOral(ctx) || malPerfundido(ctx); }
  function pneumoniaDupla(ctx) {
    var L = [['diabetes', 'diabetes'], ['dpoc', 'DPOC'], ['cardiopatia', 'doença do coração'], ['drc', 'doença renal'], ['hepatopatia', 'doença do fígado']].filter(function (x) { return tem(ctx, x[0]); }).map(function (x) { return x[1]; });
    if (sim(ctx, 'antibiotico_recente')) { L.push('antibiótico recente'); }
    return L;
  }
  function pneumoniaCasa(ctx) { return !pneumoniaInterna(ctx) && ['spo2', 'fr', 'pas', 'pad'].every(function (k) { return sv(ctx, k) !== null; }); }

  // ---------- Dengue: volume pelo peso ----------
  function ml(ctx, porKg) { var p = peso(ctx); return p === null ? porKg + ' mL/kg' : br(p * porKg, 0) + ' mL (' + porKg + ' mL/kg)'; }
  function semPeso(ctx) { return peso(ctx) === null ? ' Informe o peso.' : ''; }
  function coracaoRim(ctx) { return algumDe(ctx, ['cardiopatia', 'drc', 'dialise']); }
  function doseCuidado(ctx) {
    return (tem(ctx, 'cardiopatia') ? 'Coração doente, pelo cansaço habitual. Classe I (não cansa): volume habitual da dengue. Classe II (cansa em esforço comum): SF 0,9% ' + ml(ctx, 15) + ' em 30 min. Classe III (cansa com pouco): ' + ml(ctx, 10) + ' em 30 min. Até 3 vezes. Classe IV (cansa parado): só em terapia intensiva.' : 'Rim doente: o manual não traz volume próprio. Etapas de 250 mL (regra do app), combinando com a referência.') +
      ' Ausculta e saturação antes de cada etapa. Estertor: parar.' + semPeso(ctx);
  }
  function cuidadoVolume(ctx) { return (tem(ctx, 'obesidade') ? ' Obesidade: o peso real pode dar soro demais; confira o peso de cálculo e ausculte a cada etapa.' : '') + (anos(ctx, 65) ? ' Idoso: ausculte antes de cada etapa.' : ''); }
  var DENGUE_PASSOS = [
    passo(1, 'dengue_d', 'Dengue grave: expansão rápida agora.', function (ctx) { return coracaoRim(ctx) ? 'SF 0,9%: volume reduzido, com ausculta' : 'SF 0,9% ' + ml(ctx, 20) + ' em até 20 min'; }, function (ctx) {
      if (coracaoRim(ctx)) { return doseCuidado(ctx) + ' Está em choque: ligar já para a terapia intensiva e pensar em vasopressor cedo.'; }
      return 'SF 0,9% ' + ml(ctx, 20) + ' em até 20 minutos, por dois acessos. Reavaliar a cada 15 a 30 min. Repetir até 3 vezes. Hematócrito 2 horas depois. Melhorou: seguir como grupo C.' + ((ctx.feitos || []).filter(function (f) { return f && String(f.id).replace(/^dado_/, '') === 'dengue_d'; }).length >= 3 ? ' ATENÇÃO: já foram 3 etapas. Não repita às cegas: ausculte, repita o hematócrito, pense em sangramento e ligue para a terapia intensiva sobre vasopressor.' : '') + cuidadoVolume(ctx) + semPeso(ctx);
    }, 'O plasma saiu do vaso. Só devolvendo volume a pressão volta.', 'ms_dengue', dengueChoque),
    ceftriaxonaUma(1, 'dengue_atb', 'Não dá para separar de sepse: antibiótico junto.', 'Ceftriaxona 2 g EV, dose única até reavaliar no hospital.', 'Dengue grave e sepse têm a mesma cara nas primeiras horas. Uma dose não atrapalha.', 'hcuftm2026', function (ctx) { return emAlgumMomento(ctx, function (m) { return dengueGrave(m).length > 0; }); }),
    passo(1, 'dengue_c', 'Sinal de alarme: soro na veia agora.', function (ctx) { return coracaoRim(ctx) ? 'SF 0,9%: volume reduzido, com ausculta' : 'SF 0,9% ' + ml(ctx, 10) + ' na 1ª hora'; }, function (ctx) {
      if (coracaoRim(ctx)) { return doseCuidado(ctx); }
      return 'SF 0,9% ' + ml(ctx, 10) + ' na 1ª hora e o mesmo na 2ª. Hematócrito em 2 horas. Não melhorou: repetir a fase, até 3 vezes. Melhorou: ' + ml(ctx, 25) + ' em 6 h, depois ' + ml(ctx, 25) + ' em 8 h.' + cuidadoVolume(ctx) + semPeso(ctx);
    }, 'Repor antes do choque é o que evita o choque.', 'ms_dengue', function (ctx) { return dengueAlarme(ctx).length + dengueGrave(ctx).length > 0 && !dengueChoque(ctx); }),
    passo(2, 'reavaliar_dengue', 'Medir a cada etapa: pressão, enchimento capilar, urina e ausculta.', 'Reavaliar a cada etapa', 'Urina desejável de 1 mL/kg por hora. Hematócrito que cai com ele melhor: reduzir o soro. Que cai com ele pior: está sangrando.', 'Volume demais, na fase em que o plasma volta, afoga o pulmão.', 'ms_dengue', function (ctx) { return dengueGrave(ctx).length + dengueAlarme(ctx).length > 0; }),
    passo(1, 'hidratar_dengue', 'Líquido por boca desde já, ainda na espera.', function (ctx) { var p = peso(ctx); return coracaoRim(ctx) ? 'Líquido por boca: volume individual' : p === null ? 'Líquido: 60 mL/kg por dia' : 'Líquido: ' + br(p * 0.06, 1) + ' L por dia'; }, function (ctx) {
      var p = peso(ctx);
      if (coracaoRim(ctx)) { return 'Coração ou rim doente: volume individual, combinado com a referência.'; }
      return (p === null ? '60 mL/kg por dia, um terço em soro de reidratação. Informe o peso.' : br(p * 0.06, 1) + ' L por dia (60 mL/kg): ' + br(p * 0.02, 1) + ' L de soro de reidratação e o resto em água, suco e chá.') + ' Manter durante a febre e por 24 a 48 horas depois que ela passar.';
    }, 'O vaso perde água para fora. Repor cedo por boca evita a veia depois.', 'ms_dengue', function (ctx) { return !dengueGrave(ctx).length && !dengueAlarme(ctx).length && !sim(ctx, 'vomito_persistente'); }),
    passo(1, 'hematocrito_limite', 'Hematócrito no limite: hidratar e repetir em 2 horas.', 'Repetir hematócrito em 2 horas', 'Compare com exame antigo, se houver: subida conta mesmo dentro do normal. Subiu: grupo C, soro na veia e internação. Caiu ou ficou igual, e ele está bem: segue como grupo B.', 'O que mostra vazamento é a subida, não um número solto.', 'ms_dengue', function (ctx) { return dengue(ctx) && hematocritoLimite(ctx) && !dengueAlarme(ctx).length && !dengueGrave(ctx).length; }),
    passo(2, 'hemograma_dengue', 'Grupo B: hemograma hoje, antes da alta.', 'Hemograma hoje', function (ctx) { return (op(ctx, 'hemograma_hoje', 'nao_tenho') ? 'Não há aqui: colher hoje na referência. ' : '') + 'Hematócrito alto: conduzir como grupo C. Referência do Ministério: mulher 42 (mais ou menos 6), homem 46 (mais ou menos 7).'; }, 'O hematócrito que sobe é sangue mais grosso: o plasma saiu.', 'ms_dengue', function (ctx) { return grupoDengue(ctx) === 'B' && !hemogramaVisto(ctx); }),
    passo(2, 'hipertenso_dengue', 'Hipertenso: rever os remédios da pressão.', 'Rever remédios da pressão', function (ctx) { return dengueGrave(ctx).length || dengueAlarme(ctx).length ? 'Suspender diurético e vasodilatador durante a expansão. Betabloqueador e clonidina: pesar, porque parar de repente dá rebote.' : 'Meça a pressão a cada retorno. Queda de 40% da pressão habitual pode já ser hipotensão.'; }, 'PA normal num hipertenso pode ser choque.', 'ms_dengue', function (ctx) { return tem(ctx, 'has'); }),
    passo(3, 'antitrombotico_dengue', 'Usa AAS, clopidogrel ou anticoagulante: a plaqueta decide.', 'Antitrombótico: ver plaquetas', function (ctx) {
      var L = [];
      if (tem(ctx, 'antiagregante')) { L.push('AAS ou dupla: 50.000 ou mais, manter e contar plaquetas (na dupla, todo dia); de 30.000 a 50.000, manter internado; abaixo de 30.000, suspender e internar. Quem tem stent recente: decidir com a cardiologia'); }
      if (tem(ctx, 'anticoagulante')) { L.push('Varfarina: acima de 50.000, manter com TAP; de 30.000 a 50.000, internar e trocar por heparina quando o INR estiver abaixo de 2; abaixo de 30.000, suspender. Anticoagulante direto: abaixo de 50.000, internar e trocar'); }
      return L.join('. ') + '.' + (lab(ctx, 'plaquetas') === null ? ' Falta a plaqueta.' : ' Hoje: ' + lab(ctx, 'plaquetas') + '.');
    }, 'Parar o AAS num stent novo pode matar mais que a dengue.', 'ms_dengue', function (ctx) { return algumDe(ctx, ['antiagregante', 'anticoagulante']); })
  ];

  // Oseltamivir: Ministério da Saúde, 2023, igual ao capítulo de dispneia.
  function indicaOseltamivir(ctx) { return srag(ctx) || (gripal(ctx) && riscoGripe(ctx).length > 0); }
  function oseltamivir(ordem) {
    return [
      passo(ordem, 'oseltamivir', 'Oseltamivir hoje, sem esperar teste.', function (ctx) { return tem(ctx, 'dialise') ? 'Oseltamivir: dose da diálise' : rimDoente(ctx) ? 'Oseltamivir: dose pelo clearance' : 'Oseltamivir 75 mg, 12 em 12 h, 5 dias'; }, function (ctx) {
        if (tem(ctx, 'dialise')) { return 'Hemodiálise: oseltamivir 30 mg depois de cada sessão, por 5 dias. Diálise peritoneal: 30 mg em dose única, após a troca.' + alergia(ctx); }
        if (rimDoente(ctx)) { return 'Doença renal, pelo clearance: acima de 60 mL/min, 75 mg a cada 12 h; de 30 a 60, 30 mg a cada 12 h; de 10 a 30, 30 mg uma vez ao dia. Por 5 dias.' + alergia(ctx); }
        return 'Oseltamivir 75 mg por boca a cada 12 h, por 5 dias.' + (anos(ctx, 65) ? ' Conferir a creatinina: com clearance de 60 mL/min ou menos, a dose muda.' : '') + (gestante(ctx) ? ' Pode na gestação.' : '') + alergia(ctx);
      }, 'O vírus se multiplica mais nos primeiros dois dias. Em quem tem risco ou está grave, vale mesmo depois das 48 horas. Teste de covid positivo: rever a indicação.', 'ms_influenza', indicaOseltamivir),
      passo(ordem, 'sem_oseltamivir', 'Sem condição de risco: tratar o sintoma.', 'Sem oseltamivir de rotina', null, 'Em jovem saudável, encurta pouco a doença.', 'ms_influenza', function (ctx) { return gripal(ctx) && !indicaOseltamivir(ctx); })
    ];
  }

  function monitor(ordem) { return passo(ordem, 'monitor', 'Monitor, dois acessos, glicemia e urina medida.', 'Monitor, dois acessos, glicemia', 'Perfusão, consciência e FR a cada 15 a 30 min no começo (intervalo: regra do app).', 'A piora aparece na respiração e na pele antes da pressão.', 'raciocinio'); }
  function transferir(ordem, texto, c) { return passo(ordem, 'transferencia', texto, c || 'Acionar a transferência agora', null, 'Aqui você ganha tempo. Quem resolve é o hospital com o recurso.', 'raciocinio'); }
  function notificar(ordem, prazo, extra) { return passo(ordem, 'notificar', 'Notificar já na suspeita.', prazo, extra || null, 'A vigilância precisa saber onde está o mosquito, o rato ou o carrapato. E ajuda você: indica onde colher e onde há remédio.', 'ms_notifica'); }
  var IMEDIATA = 'Notificação imediata, em até 24 horas';
  function casa(ordem, texto) { return passo(ordem, 'casa', 'Explicar o retorno, por escrito.', 'Retorno explicado', texto, 'O exame de hoje vale para hoje. Quem está em casa vê a piora primeiro.', 'raciocinio'); }
  function rever(texto, porque) { return passo(1, 'rever', texto, null, null, porque, 'raciocinio'); }
  function evitar(texto, porque, fonte) { return { texto: texto, porque: porque, fonte: fonte }; }
  function observar(tempo, porque, fonte) { return { tempo: typeof tempo === 'function' ? tempo : fixa(tempo), porque: porque, fonte: fonte }; }
  function hospital(destinoTexto, passos, reverPasso, evita, transfere) {
    return { destino: 'transferencia', destinoTexto: destinoTexto, passos: passos, seNaoResponder: [].concat(reverPasso), evitar: evita, criteriosAlta: ['Sem alta com esta suspeita'],
      observacao: observar('Até a transferência, com monitor.', 'O quadro muda em horas.', 'raciocinio'), transferirSe: transfere };
  }
  var SEM_AINE = evitar('Anti-inflamatório e AAS para a febre.', 'Dengue ainda não está afastada: a plaqueta pode cair, e o rim já recebe menos sangue.', 'ms_dengue');
  // Cateter ou junta com febre: tem foco, mesmo sem hipótese própria. O antibiótico entra e o "sem antibiótico" sai.
  function comFoco(ctx) { return cateterFebre(ctx) || artriteSeptica(ctx) || (tem(ctx, 'hepatopatia') && sim(ctx, 'ascite')); }
  function uteroGestante(ctx) { return gestante(ctx) && sim(ctx, 'queixa_obstetrica'); }
  function semFocoMesmo(ctx) { return !comFoco(ctx) && !uteroGestante(ctx) && !sim(ctx, 'dor_funda') && sepseDiscreta(ctx).length < 2; }
  function focoFechado(L) { return L.map(function (p) { var antes = p.se; p.se = function (ctx) { return comFoco(ctx) && (!antes || antes(ctx)); }; return p; }); }
  var SEM_ATB = evitar('Antibiótico para garantir.', 'Não encurta vírus, esconde meningite e apaga a hemocultura da endocardite.', 'raciocinio');
  SEM_ATB.se = semFocoMesmo;
  var VOLTAR = 'Voltar já se: sonolência ou confusão, falta de ar, mancha roxa, dor forte na barriga, vômito que não para, sangramento, tontura ao levantar ou urina muito pouca.';

  var CONDUTAS = {
    sepse: hospital('Transferir com antibiótico já feito e volume correndo, se precisar.', [].concat(
      monitor(1), hemocultura(1), antibioticoSepse(1), volume(1), antitermico(3),
      passo(2, 'foco', 'Procurar o foco: pulmão, urina, barriga, pele, cateter, nuca. Nas costas do acamado também.', 'Procurar o foco', 'Pus fechado, pedra com febre e cateter infectado precisam sair.', 'O antibiótico não entra em abscesso.', 'ssc2026'),
      passo(2, 'corticoide_sepse', 'Usa corticoide há semanas e a pressão caiu: hidrocortisona.', 'Hidrocortisona: ver capítulo de choque', 'Dose e preparo no capítulo de hipotensão e choque, em crise adrenal.', 'A glândula dele dorme. Na infecção, falta cortisol e o vaso não responde.', 'raciocinio', function (ctx) { return tem(ctx, 'corticoide_cronico') && malPerfundido(ctx); }),
      transferir(4, 'Dizer "sepse", o foco, a hora do antibiótico e o volume já feito.')),
      rever('PAM abaixo de 65 depois do volume (65 anos ou mais: a meta com o remédio pode ser de 60 a 65): noradrenalina em veia periférica. Capítulo de hipotensão e choque.', 'O vaso aberto precisa ser fechado por fora.'),
      [evitar('Esperar lactato, exame ou vaga para o antibiótico.', 'O diagnóstico é da beira do leito.', 'ssc2026'), evitar('Liberar por qSOFA baixo.', 'Ele perde muita sepse no começo.', 'ssc2026')], ['Toda sepse']),

    meningite: hospital('Transferir com antibiótico já feito.', [].concat(
      passo(1, 'dexametasona', 'Dexametasona junto ou logo antes do antibiótico.', 'Dexametasona 10 mg EV', function (ctx) { return 'Dexametasona 10 mg EV agora; depois a cada 6 h, decidido no hospital. Sem ela em mãos, não segure o antibiótico.' + alergia(ctx); }, 'O antibiótico rompe a bactéria, e os pedaços inflamam mais a meninge. O corticoide segura essa onda.', 'einstein_mening'),
      ceftriaxonaUma(1, 'ceftriaxona', 'Ceftriaxona agora.', 'Ceftriaxona 2 g EV, a cada 12 h.', 'Atravessa a meninge e pega meningococo e pneumococo. Nenhum exame muda essa dose.', 'ms_mening'),
      passo(1, 'meropenem', 'Alergia grave a betalactâmico: cloranfenicol ou meropenem, já.', 'Alergia grave: cloranfenicol ou meropenem', function (ctx) { var p = peso(ctx); return 'Cloranfenicol ' + (p === null ? '25 mg/kg' : br(p * 25, 0) + ' mg (25 mg/kg)') + ' EV a cada 6 h (Reino Unido 2016). Ou meropenem 2 g EV a cada 8 h (Einstein 2023): é da mesma família, com material de anafilaxia ao lado.' + (gestante(ctx) ? ' Gestante: decidir junto com a obstetrícia.' : '') + ' Com 60 anos ou mais, falta cobrir Listeria: sulfametoxazol-trimetoprim, dose com a referência.' + semPeso(ctx); }, 'Ficar sem antibiótico também mata.', 'uk_mening', semBeta),
      passo(1, 'ampicilina', 'Mais de 50 anos, defesa baixa, cirrose ou gestação: somar ampicilina.', 'Ampicilina 2 g EV', function (ctx) { return 'Ampicilina 2 g EV a cada 4 h.' + perguntaBeta(ctx) + alergia(ctx); }, 'A Listeria não responde à ceftriaxona.', 'einstein_mening', function (ctx) { return !semBeta(ctx) && (anos(ctx, 51) || imuno(ctx) || gestante(ctx) || tem(ctx, 'hepatopatia')); }),
      doxiciclina(1), monitor(2), volume(2),
      passo(2, 'mascara', 'Máscara no paciente e na equipe. Quarto separado.', 'Isolamento por gotículas', 'Até 24 horas depois do início do antibiótico.', 'O meningococo vive na garganta e passa pela tosse.', 'sp_mening'),
      antitermico(3), notificar(4, IMEDIATA, 'Liste quem mora ou dormiu junto: a vigilância define a profilaxia. Doses no capítulo de cefaleia.'),
      transferir(5, 'Dizer "meningite provável", a hora do antibiótico e o Glasgow.')),
      rever('Convulsão ou confusão que domina: pensar em herpes. Aciclovir no capítulo de cefaleia.', 'O herpes destrói o cérebro em dias e tem tratamento.'),
      [evitar('Esperar punção, tomografia ou vaga.', 'Nenhum resultado muda a primeira dose.', 'ms_mening'), evitar('Afastar porque a nuca está livre.', 'No idoso, a rigidez pode faltar.', 'einstein_mening')], ['Toda suspeita']),

    dengue: { destino: 'alta', destinoTexto: 'Grupo A: casa. Grupo B: casa com hemograma bom e retorno diário. C e D: hospital.',
      passos: [].concat(DENGUE_PASSOS, antitermico(2),
        notificar(3, 'Notificar a suspeita', 'Caso: ficha semanal. Óbito suspeito: em até 24 horas.'),
        transferir(4, 'Dizer o grupo, o peso, o volume já feito e o hematócrito.')),
      seNaoResponder: [rever('Não melhorou depois de três etapas: sangramento escondido, coração cansado ou não é só dengue.', 'Hematócrito que cai com ele pior é sangue perdido.')],
      evitar: [SEM_AINE, evitar('Corticoide e injeção no músculo.', 'Corticoide não ajuda. Injeção pode fazer hematoma.', 'ms_dengue'), evitar('Transfundir plaqueta só pelo número.', 'Ela é consumida em horas. O que mata é o plasma que vaza.', 'raciocinio')],
      criteriosAlta: ['Nenhum sinal de alarme', 'Bebe líquido', 'Vitais completos e normais', 'Grupo B: hemograma visto, com hematócrito normal', 'Alguém em casa e retorno marcado', 'Internado: 48 h estável, 24 h sem febre, hematócrito normal por 24 h e plaquetas subindo (Ministério da Saúde)'],
      observacao: observar(function (ctx) { var g = grupoDengue(ctx); return g === 'C' || g === 'D' ? 'Internação de pelo menos 48 horas.' : g === 'B' && !hemogramaVisto(ctx) ? 'Grupo B: até o resultado do hemograma.' : hematocritoLimite(ctx) ? 'Até repetir o hematócrito, em 2 horas.' : 'Até resolver o que impede a alta.'; }, 'É o hematócrito que mostra o vazamento.', 'ms_dengue'),
      transferirSe: ['Qualquer sinal de alarme', 'Pressão baixa ou perfusão lenta', 'Hematócrito alto', 'Não consegue beber'] },

    chikungunya: { destino: 'alta', destinoTexto: 'Casa com analgésico em horário fixo, líquido e retorno. Risco ou sinal de gravidade: observação.',
      passos: [].concat(antitermico(1),
        passo(1, 'horario_fixo', 'Analgésico em horário fixo, não "se doer".', 'Analgésico em horário fixo', 'Dor moderada: o manual alterna dipirona e paracetamol a cada 3 horas, se os dois são permitidos.', 'Dor que espera a próxima dose volta mais forte.', 'ms_chik'),
        passo(1, 'hidratar_chik', 'Hidratar como dengue até afastar.', 'Líquido por boca, como na dengue', function (ctx) { var p = peso(ctx); return coracaoRim(ctx) ? 'Coração ou rim doente: volume individual.' : p === null ? '60 mL/kg por dia (regra da dengue). Informe o peso.' : br(p * 0.06, 1) + ' L por dia (60 mL/kg, regra da dengue).'; }, 'Nos primeiros dias as duas se confundem, e a dengue é a que mata.', 'ms_dengue'),
        passo(2, 'gelo', 'Gelo na junta, repouso e movimento leve.', 'Gelo e movimento leve', 'Compressa fria por 20 minutos, a cada 4 horas.', 'O frio desincha. Parar de mexer endurece a junta.', 'raciocinio'),
        notificar(3, 'Notificar a suspeita', 'Área sem transmissão ou óbito suspeito: em até 24 horas. Área com transmissão: ficha semanal.'),
        casa(4, VOLTAR + ' Reavaliar no dia em que a febre baixar. Dor nas juntas depois de 14 dias: voltar, o tratamento muda.')),
      seNaoResponder: [rever('Dor que não cede com os dois: o manual prevê opioide. Combine com a referência.', 'Aqui o anti-inflamatório e o corticoide ficam proibidos na fase aguda.')],
      evitar: [evitar('Anti-inflamatório, AAS e corticoide na fase aguda.', 'Risco de sangramento e de rim, com dengue não afastada.', 'ms_chik')],
      criteriosAlta: ['Sem sinal de gravidade', 'Dor controlada', 'Bebe líquido', 'Com condição de risco: hemograma e creatinina vistos'],
      observacao: observar('Com 65 anos ou mais, gestação ou doença de base: até os exames.', 'São os que complicam: coração, rim e cérebro.', 'ms_chik'),
      transferirSe: ['Falta de ar, dor no peito ou arritmia', 'Confusão ou fraqueza', 'Urina pouca', 'Sangramento', 'Vômito que não para'] },

    influenza_covid: { destino: 'alta', destinoTexto: 'Casa com sintomático. Oseltamivir se há risco. Falta de ar: hospital.',
      passos: [].concat(passo(1, 'mascara', 'Máscara no paciente.', 'Máscara', null, 'Protege a sala de espera.', 'raciocinio'), oseltamivir(1), volume(1), antitermico(1),
        passo(2, 'teste_gripe', 'Teste rápido de covid e influenza, se houver.', 'Teste rápido, se houver', 'Covid em quem tem risco: antiviral próprio na rede pública, critérios e dose não abertos nesta rodada. Combinar hoje.', 'Os dois antivirais funcionam melhor nos primeiros dias.', 'raciocinio'),
        passo(2, 'notificar', 'SRAG: notificar. Covid confirmada também.', 'SRAG: em até 24 horas', null, 'Mostra que vírus está internando gente.', 'ms_notifica', srag),
        transferir(3, 'SRAG: dizer saturação em ar ambiente e fluxo de oxigênio.', function (ctx) { return srag(ctx) ? 'Acionar a transferência agora' : 'Transferir só se faltar ar'; }),
        casa(4, VOLTAR + ' Febre que volta depois de melhorar também: pode ser pneumonia. Afastar-se dos outros enquanto tem febre.')),
      seNaoResponder: [rever('Piorou depois do 5º dia: pneumonia por bactéria, ou covid no alvéolo. Radiografia e saturação andando.', 'O vírus abre a porta para o pneumococo.')],
      evitar: [SEM_ATB, SEM_AINE, evitar('Corticoide em gripe sem falta de oxigênio.', 'Atrasa a defesa e não ajuda.', 'raciocinio')],
      criteriosAlta: ['SpO2 de 95% ou mais, ou a habitual no DPOC', 'FR até 24', 'Bebe líquido', 'Pulmão sem foco'],
      observacao: observar('Até a febre ceder e o pulso cair.', 'Separa febre de falta de ar.', 'raciocinio'), transferirSe: ['SpO2 abaixo de 95%', 'Falta de ar', 'Confusão', 'Pressão baixa'] },

    virose_inespecifica: { destino: 'alta', destinoTexto: 'Casa com antitérmico, líquido e retorno explicado.',
      passos: [].concat(antitermico(1), passo(1, 'liquido', 'Líquido à vontade, em goles.', 'Líquido em goles', 'Diarreia ou vômito: soro de reidratação.', 'A febre evapora água. Seco, ele se sente pior que a doença.', 'raciocinio'),
        casa(2, VOLTAR + ' Febre que passa de 3 dias, ou que baixou e ele piorou: voltar para hemograma e novo exame (prazo: regra do app).')),
      seNaoResponder: [rever('O pulso não caiu com a febre: reveja perfusão, urina, pele e nuca.', 'É assim que se pega a sepse do primeiro dia.')],
      evitar: [SEM_ATB, SEM_AINE], criteriosAlta: ['Vitais completos e normais', 'Sem sinal de alarme', 'Bebe líquido', 'Alguém em casa'],
      observacao: observar('Até reavaliar depois do antitérmico, se estava abatido.', 'Muda a impressão em 1 hora.', 'raciocinio'), transferirSe: ['Qualquer sinal de alarme novo'] },

    leptospirose: { destino: 'alta', destinoTexto: 'Sem sinal de alerta: antibiótico por boca e retorno em 24 a 72 horas. Com alerta: hospital com diálise.',
      passos: [].concat(
        ceftriaxonaUma(1, 'ceftriaxona', 'Sinal de alerta: antibiótico na veia agora.', 'Ceftriaxona 2 g EV, uma vez ao dia (o Ministério cita 1 a 2 g; 2 g se há dúvida no diagnóstico), por pelo menos 7 dias.', 'Mata a bactéria e cobre a sepse que imita.', 'ms_lepto', function (ctx) { return leptoAlerta(ctx).length > 0; }),
        passo(1, 'azitro_lepto', 'Alergia grave a betalactâmico: azitromicina na veia.', 'Azitromicina 500 mg EV', 'Azitromicina 500 mg EV, uma vez ao dia. QT longo: não usar sem ver o ECG.', 'É a alternativa do Ministério.', 'ms_lepto', function (ctx) { return leptoAlerta(ctx).length > 0 && semBeta(ctx); }),
        passo(1, 'volume_lepto', 'Seco ou com pressão baixa: soro em etapas.', function (ctx) { return (coracaoRim(ctx) ? 'SF 0,9% 250 mL' : 'SF 0,9% 500 mL') + ' e auscultar'; }, function (ctx) { return (coracaoRim(ctx) ? 'Coração ou rim doente: etapas de 250 mL (regra do app)' : 'SF 0,9% 500 mL') + ', repetir até 3 vezes, com ausculta e saturação entre elas. Escarro com sangue, falta de ar ou urina parada: muito cuidado.'; }, 'O rim precisa de água, mas o vaso do pulmão está rasgado. É um caminho estreito.', 'ms_lepto', function (ctx) { return leptoAlerta(ctx).length > 0 && (malPerfundido(ctx) || alterado(ctx, 'mucosas_hidratacao')); }),
        passo(1, 'doxi_lepto', 'Sem sinal de alerta: doxiciclina por boca.', 'Doxiciclina 100 mg, 12 em 12 h', function (ctx) { return 'Doxiciclina 100 mg por boca a cada 12 h, por 5 a 7 dias.' + alergia(ctx); }, 'Cobre também a febre maculosa, que se confunde.', 'ms_lepto', function (ctx) { return !leptoAlerta(ctx).length && !gestante(ctx) && !amamenta(ctx) && !figado(ctx) && !rimDoente(ctx); }),
        passo(1, 'amoxi_lepto', 'Sem sinal de alerta, e doxiciclina não pode: amoxicilina.', function (ctx) { return semBeta(ctx) ? 'Alergia grave: combinar' : 'Amoxicilina 500 mg, 8 em 8 h'; }, function (ctx) { return semBeta(ctx) ? 'Sem doxiciclina e sem penicilina: combinar com a referência.' : 'Amoxicilina 500 mg por boca a cada 8 h, por 5 a 7 dias.' + (rimDoente(ctx) ? ' Doença renal: ajustar pelo clearance.' : '') + perguntaBeta(ctx) + alergia(ctx); }, 'Gestante, fígado ou rim doente não usam doxiciclina, segundo o Ministério.', 'ms_lepto', function (ctx) { return !leptoAlerta(ctx).length && (gestante(ctx) || amamenta(ctx) || figado(ctx) || rimDoente(ctx)); }),
        antitermico(2),
        passo(2, 'exames_lepto', 'Hemograma, creatinina, potássio, bilirrubina e CK. Radiografia se tosse.', 'Creatinina, potássio, hemograma', 'O potássio pode estar baixo mesmo com o rim parado.', 'O rim piora antes de o paciente notar.', 'ms_lepto'),
        notificar(3, 'Notificar a suspeita', 'Lista nacional: semanal. Avise a vigilância logo se há outros da mesma enchente.'),
        transferir(4, 'Dizer "leptospirose com sinal de alerta", creatinina, urina e saturação.', function (ctx) { return leptoAlerta(ctx).length ? 'Hospital com diálise e UTI' : 'Transferir só com sinal de alerta'; }),
        casa(5, VOLTAR + ' E também: olho amarelo, tosse nova ou escarro com sangue. Retorno marcado em 24 a 72 horas.')),
      seNaoResponder: [rever('Escarro com sangue ou saturação caindo: hemorragia no pulmão. Oxigênio, via aérea e pare o soro.', 'Mata em horas e às vezes vem sem icterícia.')],
      evitar: [SEM_AINE, evitar('Esperar sorologia.', 'Só fica positiva depois da primeira semana.', 'raciocinio'), evitar('Quimioprofilaxia para todos depois da enchente.', 'O Ministério não indica.', 'ms_lepto')],
      criteriosAlta: ['Nenhum sinal de alerta', 'Urina bem', 'Bebe líquido e tem o antibiótico na mão', 'Retorno em 24 a 72 horas'],
      observacao: observar('Até ver creatinina e hemograma, se houver.', 'Separa quem vai para casa.', 'ms_lepto'), transferirSe: ['Qualquer sinal de alerta', 'Creatinina alta', 'Icterícia'] },

    febre_maculosa: { destino: 'observacao', destinoTexto: 'Doxiciclina agora. Grave: hospital. Sem gravidade: casa só com exames bons, remédio na mão e retorno em 24 horas (prazo: regra do app).',
      passos: [].concat(doxiciclina(1),
        ceftriaxonaUma(1, 'ceftriaxona_junto', 'Mancha roxa ou mau estado: ceftriaxona junto.', 'Ceftriaxona 2 g EV, até afastar meningococo e sepse.', 'As duas doenças têm a mesma mancha, e cada uma tem o seu remédio.', 'hcuftm2026', maculosaGrave),
        volume(1), antitermico(2),
        passo(2, 'exames_maculosa', 'Hemograma, sódio, creatinina, TGO e TGP. Guardar soro para a vigilância.', 'Plaquetas, creatinina, TGO', null, 'Plaqueta que cai e enzima que sobe mostram o vaso doente.', 'ms_maculosa'),
        notificar(3, IMEDIATA, 'Pergunte à vigilância onde há doxiciclina injetável.'),
        transferir(4, 'Dizer "febre maculosa", a hora da doxiciclina e se tem mancha.', function (ctx) { return maculosaGrave(ctx) ? 'Acionar a transferência agora' : 'Avisar a referência da suspeita'; }),
        casa(5, VOLTAR + ' Retorno em 24 horas, mesmo melhor. Não parar o remédio.')),
      seNaoResponder: [rever('Febre que não cedeu em 72 horas de doxiciclina: reveja o diagnóstico.', 'Iniciada cedo, a febre costuma cair em 24 a 72 horas.')],
      evitar: [evitar('Esperar a mancha ou a sorologia.', 'A mancha pode nunca aparecer, e a sorologia fica pronta depois do tempo de tratar.', 'ms_maculosa'), evitar('Tratar só com ceftriaxona ou amoxicilina.', 'Não alcançam a bactéria dentro da célula.', 'raciocinio'), SEM_AINE],
      criteriosAlta: ['Sem sinal de gravidade', 'Primeira dose feita e o resto na mão', 'Plaquetas e creatinina vistas e boas', 'Retorno em 24 horas garantido'],
      observacao: observar('Até ver hemograma e creatinina.', 'O começo engana.', 'ms_maculosa'), transferirSe: ['Vômito que não para', 'Confusão', 'Pressão baixa', 'Falta de ar', 'Sangramento, petéquia ou icterícia', 'Urina pouca'] },

    febre_amarela: hospital('Transferir para hospital com terapia intensiva, diálise e banco de sangue.', [].concat(
      monitor(1), volume(1), antitermico(1), doxiciclina(1),
      passo(1, 'hidratar_fa', 'Manter bem hidratado, sem encharcar.', 'Hidratar: 20 mL/kg/h se seco', 'Seco: cristaloide 20 mL/kg por hora, reavaliar depois da primeira. Bebe bem: 60 mL/kg por dia por boca. Coração ou rim doente: volume menor, combinado.', 'O rim é o segundo órgão a falhar.', 'ms_amarela', function (ctx) { return !malPerfundido(ctx); }),
      ceftriaxonaUma(2, 'ceftriaxona_fa', 'Leptospirose não afastada: ceftriaxona.', 'Ceftriaxona 2 g EV, até sair o diagnóstico.', 'Febre com icterícia no Sul é leptospirose muito mais vezes. Ela tem remédio; a febre amarela, não.', 'ms_lepto'),
      passo(2, 'exames_fa', 'TGO, TGP, bilirrubina, creatinina, INR, plaquetas e glicemia.', 'TGO, creatinina, INR, glicemia', 'Grave pelo manual: TGO ou TGP de 2.000, creatinina de 2, INR de 1,5 ou plaquetas abaixo de 50.000.', 'TGO maior que TGP é a marca. O açúcar cai porque o fígado parou.', 'ms_amarela'),
      notificar(3, IMEDIATA, 'Perguntar de macaco morto na região.'), transferir(4, 'Dizer "suspeita de febre amarela", vacina, TGO e INR.')),
      rever('Melhorou de repente no 3º ou 4º dia: não libere.', 'A trégua de um dia antes da fase tóxica é clássica.'),
      [evitar('Paracetamol na forma grave.', 'O fígado não limpa.', 'ms_amarela'), SEM_AINE], ['Icterícia', 'TGO de 500 com creatinina de 1,3', 'Vômito, dor abdominal ou sangramento']),

    malaria: hospital('Teste hoje e tratamento no mesmo dia, na referência que a vigilância indicar.', [].concat(
      passo(1, 'teste_hoje', 'Gota espessa ou teste rápido hoje, a qualquer hora.', 'Teste de malária hoje', 'Não esperar o pico da febre para colher.', 'O falciparum pode dobrar de gravidade em um dia.', 'ms_malaria', function (ctx) { return !op(ctx, 'teste_malaria', 'positivo'); }),
      passo(1, 'artesunato', 'Sinal de gravidade: artesunato na veia.', function (ctx) { var p = peso(ctx); return p === null ? 'Artesunato 2,4 mg/kg EV' : 'Artesunato ' + br(p * 2.4, 0) + ' mg EV'; }, function (ctx) { var p = peso(ctx); return (p === null ? 'Artesunato 2,4 mg/kg por dose EV. Informe o peso.' : 'Artesunato ' + br(p * 2.4, 0) + ' mg por dose EV (2,4 mg/kg).') + ' Horas 0, 12 e 24; depois 1 vez ao dia se ainda não engole, até 7 dias (CDC). Completar com esquema por boca. Vigiar anemia por 4 semanas. Quem libera é a vigilância: confirmar com ela o guia brasileiro.' + alergia(ctx); }, 'Mata o parasita em todas as fases, em horas.', 'ms_malaria', malariaGrave),
      monitor(1), volume(1), antitermico(2),
      passo(2, 'glicemia_malaria', 'Glicemia de novo a cada 4 a 6 horas.', 'Repetir a glicemia', 'Intervalo: regra do app.', 'O parasita come o açúcar.', 'raciocinio'),
      notificar(3, IMEDIATA, 'Aqui é área sem transmissão: telefonar.'), transferir(4, 'Dizer de onde veio, há quantos dias voltou e se há sinal de gravidade.')),
      rever('Teste negativo com febre que segue: repetir, e lembrar de dengue, tifoide e leptospirose.', 'No começo há poucos parasitas no sangue.'),
      [evitar('Mandar voltar amanhã para o exame.', 'Fora da Amazônia, o atraso é o que mais mata.', 'ms_malaria'), evitar('Tratar por boca sem saber a espécie.', 'O remédio muda, e a primaquina pode romper glóbulos em quem não tem a enzima G6PD.', 'raciocinio')], ['Toda suspeita sem teste negativo']),

    hantavirose: hospital('Transferir agora para hospital com terapia intensiva.', [].concat(
      monitor(1),
      passo(1, 'pouco_soro', 'Pouco soro. Só o que a perfusão pedir, em etapa pequena.', '250 mL só se mal perfundido', 'Má perfusão: 250 mL, auscultar e parar cedo (tamanho da etapa: regra do app). Pressão que não sobe: noradrenalina, no capítulo de choque. Pulmão limpo, prova do laço positiva e hematócrito alto falam de dengue: aí vale o volume da dengue.', 'O vaso do pulmão está aberto. Cada litro a mais vai para o alvéolo.', 'ms_hanta'),
      ceftriaxonaUma(1, 'ceftriaxona_hanta', 'Pneumonia e leptospirose não afastadas: ceftriaxona.', 'Ceftriaxona 2 g EV, até sair o diagnóstico.', 'Não há remédio para o vírus. Para as que imitam, há.', 'hcuftm2026'),
      antitermico(2),
      passo(2, 'mascara_hanta', 'Máscara N95 na equipe e quarto separado, se houver.', 'Precaução respiratória', 'Tipo de precaução: não confirmado nesta rodada; seguir a vigilância.', 'No Brasil, quase não passa entre pessoas. O cuidado é pela dúvida.', 'raciocinio'),
      notificar(3, IMEDIATA, 'Dizer o local do galpão.'), transferir(4, 'Dizer "suspeita de hantavirose", saturação, hematócrito e plaquetas. Médico na ambulância.')),
      rever('Saturação caindo: intubar cedo, com pressão alta no fim da expiração. Capítulo de dispneia.', 'O edema anda em horas.'),
      [evitar('Soro generoso "porque está hipotenso".', 'Aqui o coração também está fraco. Vasopressor cedo é melhor.', 'ms_hanta')], ['Toda suspeita com pulmão ou sangue alterado']),

    neutropenia_febril: hospital('Transferir para hospital com oncologia ou hematologia, com antibiótico já feito.', [].concat(
      hemocultura(1),
      ceftriaxonaUma(1, 'cefepime', 'Cefepime na primeira hora, antes do hemograma.', 'Cefepime 2 g EV, a cada 8 h. Primeira dose cheia; as próximas, pelo clearance. Não misturar com metronidazol, vancomicina ou gentamicina.', 'Cobre a Pseudomonas, que vem do intestino dele e mata em horas.', 'einstein_neutro', function (ctx) { return !semBeta(ctx); }),
      passo(1, 'neutro_alergia', 'Alergia grave a betalactâmico: ciprofloxacino mais clindamicina.', function (ctx) { return gestante(ctx) ? 'Alergia grave: ligar já para a referência' : 'Ciprofloxacino mais clindamicina EV'; }, function (ctx) { return gestante(ctx) ? 'Ciprofloxacino é contraindicado na gestação: decidir já com a referência.' : 'Ciprofloxacino 400 mg EV mais clindamicina 600 mg EV (associação da IDSA; dose para este uso: não confirmada). Aztreonam com vancomicina é a outra opção, no hospital.' + alergia(ctx); }, 'Sem neutrófilo, esperar o antibiótico ideal custa mais que começar com o possível.', 'idsa_neutro', semBeta),
      passo(1, 'sem_cefepime', 'Não há cefepime: ceftriaxona agora e avisar a referência.', 'Sem cefepime: ceftriaxona 2 g EV', 'Ceftriaxona 2 g EV. Não cobre Pseudomonas: é ponte, não tratamento (regra do app). Piperacilina-tazobactam 4,5 g EV serve, se houver.', 'Antibiótico incompleto agora é melhor que o certo daqui a 4 horas.', 'raciocinio', function (ctx) { return !semBeta(ctx); }),
      monitor(1), volume(1), antitermico(2),
      passo(2, 'exames_neutro', 'Hemograma com neutrófilos, creatinina e plaquetas.', 'Hemograma com neutrófilos', 'O índice MASCC (21 ou mais é baixo risco) serve ao hospital, não para liberar da UPA.', 'O protocolo interna todos, mesmo os de baixo risco.', 'einstein_neutro'),
      transferir(3, 'Dizer o tumor, a data da última quimioterapia e a hora do antibiótico.')),
      rever('Pressão caiu: choque. Avise que precisa de antibiótico mais largo.', 'O protocolo troca para meropenem com vancomicina.'),
      [evitar('Toque retal, supositório e injeção no músculo.', 'A mucosa e a pele são a última barreira.', 'raciocinio'), evitar('Esperar o hemograma.', 'A hora conta mais que o número.', 'einstein_neutro')], ['Toda suspeita']),

    endocardite: hospital('Transferir para hospital com ecocardiograma e cirurgia cardíaca acessível.', [].concat(
      passo(1, 'hemocultura3', 'Três hemoculturas, de lugares diferentes, antes do antibiótico.', 'Três hemoculturas antes', 'Estável: colher, ou transferir para colher lá. Sem frasco aqui, não faça antibiótico em quem está bem.', 'O nome da bactéria decide 4 a 6 semanas de tratamento. Uma dose errada apaga essa prova.', 'msd_duke'),
      passo(1, 'antibiotico_endo', 'Sepse, ou coração falhando: antibiótico não espera.', 'Se há sepse: antibiótico já', function (ctx) { return semBeta(ctx) ? 'Alergia grave: combinar já com a referência.' : 'Oxacilina 2 g EV mais ceftriaxona 2 g EV (escolha do app, a confirmar). Prótese: precisa de vancomicina, dose com a referência.' + CEF + perguntaBeta(ctx) + alergia(ctx); }, 'Aí a prova importa menos que a vida.', 'raciocinio', function (ctx) { return disfuncoes(ctx).length > 0; }),
      monitor(2), volume(2), antitermico(2),
      passo(2, 'ecg', 'ECG: procurar bloqueio novo.', 'ECG', null, 'Pus na raiz da válvula corta o fio elétrico do coração.', 'raciocinio'),
      transferir(3, 'Dizer "suspeita de endocardite", tipo de prótese e quantas hemoculturas colheu.')),
      rever('Falta de ar súbita ou déficit de um lado: válvula rompeu ou êmbolo no cérebro.', 'Muda para cirurgia de urgência.'),
      [evitar('Antibiótico por boca "para ver se passa".', 'Baixa a febre por uns dias e esconde a doença.', 'raciocinio'), evitar('Anticoagular por causa do êmbolo.', 'O êmbolo é bactéria. Pode sangrar.', 'raciocinio')], ['Toda suspeita']),

    pneumonia: { destino: 'alta', destinoTexto: 'Casa com antibiótico se CRB-65 baixo e boa saturação. Retorno em 48 a 72 horas (prazo: regra do app).',
      passos: [].concat(
        passo(1, 'amoxiclav', 'Antibiótico por boca: amoxicilina com clavulanato.', 'Amoxicilina-clavulanato 875/125 mg', function (ctx) { return rimDoente(ctx) ? 'Doença renal: calcular o clearance antes. Dose ajustada não confirmada.' : 'Amoxicilina com clavulanato 875/125 mg por boca a cada 8 h, por 5 dias (dose da SBPT 2018; a bula costuma trazer 12 em 12 h: conferir). Jovem sem doença: o guia da Anvisa aceita amoxicilina 500 mg a cada 8 h, por 5 a 7 dias.' + perguntaBeta(ctx) + alergia(ctx); }, 'Cobre o pneumococo, o mais comum e o mais perigoso.', 'sbpt2018', function (ctx) { return !semBeta(ctx) && pneumoniaCasa(ctx); }),
        passo(1, 'azitromicina', 'Azitromicina: junto do amoxicilina-clavulanato se há doença de base ou antibiótico recente; sozinha na alergia grave.', function (ctx) { return semBeta(ctx) ? 'Azitromicina 500 mg por boca' : 'Somar azitromicina 500 mg'; }, function (ctx) { return 'Azitromicina 500 mg por boca, 1 vez ao dia, por 5 dias. QT longo: não usar sem ver o ECG.' + (semBeta(ctx) ? ' Falha mais contra o pneumococo: retorno em 48 horas. Outra opção da SBPT na alergia: levofloxacino 500 a 750 mg por dia, por 5 a 7 dias; não na gestação, e atenção à tuberculose, que ele esconde.' : ' Motivo: ' + pneumoniaDupla(ctx).join(', ') + '.') + alergia(ctx); }, 'Com doença de base, bactéria atípica e resistência pesam mais.', 'sbpt2018', function (ctx) { return pneumoniaCasa(ctx) && (semBeta(ctx) || pneumoniaDupla(ctx).length > 0); }),
        ceftriaxonaUma(1, 'internar_atb', 'Vai para o hospital: primeira dose na veia antes de sair.', 'Ceftriaxona 1 g EV, a cada 12 h, mais azitromicina 500 mg por boca, 1 vez ao dia (QT longo: não usar).', 'Quem demora a receber antibiótico piora no caminho.', 'sbpt2018', pneumoniaInterna),
        passo(1, 'vitais_pneumonia', 'Faltam vitais: eles decidem entre comprimido e veia.', 'Medir PA, FR e saturação', null, 'Sem FR e saturação não há como dizer que é leve.', 'sbpt2018', function (ctx) { return !pneumoniaInterna(ctx) && !pneumoniaCasa(ctx); }),
        volume(1), antitermico(2),
        passo(2, 'rx', 'Radiografia, se houver. Sem ela, o exame basta para tratar.', 'Radiografia, se houver', 'Tosse de 3 semanas, suor à noite ou emagrecimento: máscara e escarro para tuberculose.', 'Mostra derrame e cavidade, que mudam a conduta.', 'raciocinio'),
        transferir(3, 'Dizer CRB-65, saturação em ar ambiente e antibiótico feito.', function (ctx) { return pneumoniaInterna(ctx) ? 'Acionar a transferência' : 'Transferir só se piorar'; }),
        casa(4, VOLTAR + ' Retorno em 48 a 72 horas.')),
      seNaoResponder: [rever('Sem melhora em 72 horas: derrame, tuberculose, embolia ou outra bactéria.', 'Líquido infectado não melhora com comprimido.')],
      evitar: [evitar('Levofloxacino como primeira escolha.', 'Esconde a tuberculose por semanas.', 'raciocinio')],
      criteriosAlta: ['CRB-65 de 0, ou 1 só pela idade', 'SpO2 de 94% ou mais', 'Come e bebe', 'Retorno garantido'],
      observacao: observar('CRB-65 de 1: reavaliar depois de tratar.', 'Um ponto pode ser só febre ou idade.', 'sbpt2018'), transferirSe: ['CRB-65 de 2 ou mais', 'SpO2 abaixo de 92%', 'Derrame'] },

    pielonefrite: { destino: 'alta', destinoTexto: 'Primeira dose na veia e casa com antibiótico, se bebe bem e não há obstrução nem gestação.',
      passos: [].concat(
        ceftriaxonaUma(1, 'ceftriaxona_uma', 'Primeira dose aqui.', 'Ceftriaxona 2 g EV, dose única hoje (o guia cita 2 g ao dia ou 1 g de 12 em 12 h; pode ser IM).', 'Garante o rim nas primeiras 24 horas, se a bactéria resiste ao comprimido.', 'anvisa_aps'),
        passo(1, 'ciprofloxacino', 'Depois, ciprofloxacino por boca.', function (ctx) { return rimDoente(ctx) ? 'Ciprofloxacino: ajustar pelo rim' : 'Ciprofloxacino 500 mg, 12 em 12 h, 7 dias'; }, function (ctx) { return (rimDoente(ctx) ? 'Doença renal, pela bula: clearance de 31 a 60, até 1 g por dia; 30 ou menos, até 500 mg por dia.' : 'Ciprofloxacino 500 mg por boca a cada 12 h, por 7 dias (a IDSA 2025 aceita 5 a 7 dias se melhora).') + ' Não usar com aneurisma de aorta, QT longo ou tizanidina.' + (tem(ctx, 'doenca_neuro') ? ' AVC prévio ou epilepsia: risco de convulsão, muita cautela.' : '') + (tem(ctx, 'anticoagulante') ? ' Varfarina: o INR sobe, controlar.' : '') + (anos(ctx, 65) || tem(ctx, 'corticoide_cronico') ? ' Idoso ou corticoide: risco de rotura de tendão.' : '') + (tem(ctx, 'diabetes') ? ' Diabético: pode baixar a glicemia.' : '') + alergia(ctx); }, 'Chega bem no rim e na próstata.', 'anvisa_aps', function (ctx) { return !gestante(ctx) && !amamenta(ctx) && !op(ctx, 'us_rim_visto', 'dilatado'); }),
        volume(1), antitermico(1),
        passo(2, 'urina', 'Urina e urocultura antes do antibiótico. Mulher: teste de gravidez.', 'Urina, cultura e gravidez', null, 'Se falhar em 3 dias, a cultura diz por quê.', 'raciocinio'),
        passo(2, 'us_rim', 'Pedra, rim único ou dor em cólica: ultrassom do rim hoje.', 'Rim dilatado? Ultrassom', 'Rim dilatado com febre: urologia agora.', 'Pus sob pressão não melhora sem abrir.', 'raciocinio'),
        transferir(3, 'Gestante, obstrução, sepse ou vômito: internar.', 'Transferir se obstrução, gestação ou vômito'), casa(4, VOLTAR + ' Retorno em 48 a 72 horas, ou antes se a febre não ceder.')),
      seNaoResponder: [rever('Febre depois de 72 horas de antibiótico: abscesso, obstrução ou resistência.', 'Precisa de imagem.')],
      evitar: [evitar('Nitrofurantoína, fosfomicina ou norfloxacino.', 'Tratam a bexiga, não chegam bem ao rim.', 'raciocinio')],
      criteriosAlta: ['Bebe e não vomita', 'Não é gestante', 'Sem suspeita de obstrução', 'Primeira dose feita', 'Retorno em 48 a 72 horas'],
      observacao: observar('Até a febre e o pulso cederem depois da primeira dose.', 'Mostra quem não é para casa.', 'raciocinio'), transferirSe: ['Gestante', 'Rim dilatado ou pedra', 'Vômito que não para', 'Sepse'] },

    erisipela_celulite: { destino: 'alta', destinoTexto: 'Erisipela leve: casa com antibiótico e perna para cima. Sinal de necrose: cirurgia já.',
      passos: [].concat(
        ceftriaxonaUma(1, 'necrotizante_atb', 'Necrotizante: antibiótico agora e cirurgia.', 'Ceftriaxona 2 g EV, mais clindamicina 600 mg EV. É ponte: períneo ou diabético, somar metronidazol 500 mg EV; vancomicina, se houver. No hospital, o esquema é mais largo.', 'A clindamicina desliga a toxina do estreptococo. Mas quem cura é o bisturi.', 'hcuftm2026', necrotizante),
        passo(1, 'cefalexina', 'Cefalexina por boca.', 'Cefalexina 1 g, 6 em 6 h, 5 a 7 dias', function (ctx) { return 'Cefalexina 1 g por boca a cada 6 h, por 5 a 7 dias. Opção do mesmo guia: amoxicilina com clavulanato 500/125 mg a cada 8 h.' + (rimDoente(ctx) ? ' Doença renal: ajustar pelo clearance (dose não confirmada).' : '') + perguntaBeta(ctx) + alergia(ctx); }, 'Cobre estreptococo e o estafilococo comum.', 'anvisa_aps', function (ctx) { return !necrotizante(ctx) && !semBeta(ctx); }),
        passo(1, 'alergia_pele', 'Alergia grave a betalactâmico: clindamicina por boca.', 'Clindamicina 300 mg, 6 em 6 h', 'Clindamicina 300 a 450 mg por boca a cada 6 h, por 5 dias; mais dias se não melhorou. Diarreia forte: parar e voltar.', 'A cefalexina pode cruzar com a penicilina.', 'idsa_pele', function (ctx) { return !necrotizante(ctx) && semBeta(ctx); }),
        volume(1),
        passo(2, 'marcar', 'Marcar a borda com caneta, com data e hora.', 'Marcar a borda', 'Pode crescer um pouco no primeiro dia.', 'Você e o próximo colega saberão se avançou.', 'raciocinio'),
        passo(2, 'perna', 'Perna elevada. Tratar a frieira.', 'Perna para cima e tratar a frieira', null, 'Tira o inchaço que alimenta a bactéria e fecha a porta.', 'raciocinio'),
        antitermico(2), transferir(3, 'Necrose, sepse, face perto do olho ou falha do comprimido.', function (ctx) { return necrotizante(ctx) ? 'Cirurgia: transferir agora' : 'Transferir se passar da borda ou piorar'; }),
        casa(4, VOLTAR + ' Voltar em 24 a 48 horas para olhar a borda. Antes, se aparecer bolha, roxo ou dor que cresce.')),
      seNaoResponder: [rever('Passou da borda em 48 horas: abscesso, trombose ou necrose. Ultrassom ajuda.', 'Pus precisa de corte.')],
      evitar: [SEM_AINE, evitar('Esperar tomografia na suspeita de necrose.', 'Cada hora leva mais tecido.', 'raciocinio')],
      criteriosAlta: ['Sem bolha, roxo, estalido ou dor desproporcional', 'Vitais normais', 'Bebe e engole o comprimido', 'Retorno em 24 a 48 horas'],
      observacao: observar('Diabético, muito abatido ou lesão extensa: primeira dose e reavaliar.', 'Dá tempo de ver a borda.', 'raciocinio'), transferirSe: ['Sinal de necrose', 'Sepse', 'Avança apesar do antibiótico'] },

    faringoamigdalite: { destino: 'alta', destinoTexto: 'Casa com analgésico. Antibiótico pelo escore. Abscesso: otorrino hoje.',
      passos: [].concat(antitermico(1),
        passo(1, 'amoxicilina', 'Antibiótico: amoxicilina, ou uma injeção de benzatina.', 'Amoxicilina 500 mg, 8 em 8 h, 10 dias', function (ctx) { return (gargantaDuvida(ctx) ? 'Escore de 2 ou 3: o guia da Anvisa manda considerar; o do Einstein pede teste positivo. Decisão sua. ' : '') + 'Amoxicilina 500 mg por boca a cada 8 h, por 10 dias. Ou penicilina benzatina 1.200.000 UI IM, dose única (não aplicar se dengue é possível). Muita íngua e baço grande: pode ser mononucleose, e a amoxicilina mancha a pele.' + perguntaBeta(ctx) + alergia(ctx); }, 'Evita abscesso e febre reumática. Benzatina resolve quem não vai tomar 10 dias.', 'anvisa_aps', function (ctx) { return !semBeta(ctx) && (gargantaTrata(ctx) || gargantaDuvida(ctx)); }),
        passo(1, 'azitro_garganta', 'Alergia grave à penicilina: azitromicina.', 'Azitromicina 500 mg, 5 dias', 'Azitromicina 500 mg por boca, 1 vez ao dia, por 5 dias (o guia estava com leitura ambígua neste ponto: conferir). QT longo: não usar.', 'Outra família, sem cruzamento.', 'anvisa_aps', function (ctx) { return semBeta(ctx) && (gargantaTrata(ctx) || gargantaDuvida(ctx)); }),
        passo(1, 'sem_antibiotico', 'Escore baixo: sem antibiótico.', 'Sem antibiótico neste caso', null, 'É vírus em mais de 9 de cada 10.', 'einstein_garganta', function (ctx) { var m = mcisaac(ctx); return m !== null && m <= 1 && !abscesso(ctx); }),
        ceftriaxonaUma(1, 'abscesso_atb', 'Abscesso: antibiótico na veia e drenagem.', 'Ceftriaxona 2 g EV, mais metronidazol 500 mg EV (escolha do app, a confirmar).', 'O pus mistura bactéria da boca. Drenar alivia na hora.', 'raciocinio', abscesso),
        transferir(2, 'Abscesso: sentado, com oxigênio perto e alguém que saiba da via aérea.', function (ctx) { return abscesso(ctx) ? 'Otorrino agora' : 'Transferir se a boca travar'; }),
        casa(3, VOLTAR + ' E também: boca que não abre, voz abafada ou não engolir a saliva.')),
      seNaoResponder: [rever('Sem melhora em 3 dias: mononucleose, HIV recente, abscesso ou difteria se placa cinza que sangra.', 'Nenhuma delas melhora com amoxicilina.')],
      evitar: [SEM_AINE], criteriosAlta: ['Engole líquido', 'Boca abre bem', 'Pescoço sem inchaço duro'],
      observacao: observar('Até conseguir beber.', 'Analgésico resolve a maioria.', 'raciocinio'), transferirSe: ['Trismo', 'Baba ou estridor', 'Pescoço inchado'] },

    foco_abdominal: hospital('Transferir para cirurgia e imagem. Conduta completa no capítulo de dor abdominal.', [].concat(
      passo(1, 'capitulo', 'Abrir o capítulo de dor abdominal para fechar o órgão.', 'Abrir dor abdominal', 'Mulher em idade fértil: teste de gravidez antes de tudo.', 'O ponto da dor decide o exame e o cirurgião.', 'raciocinio'),
      monitor(1), hemocultura(1),
      passo(1, 'antibiotico_abd', 'Antibiótico para intestino e via biliar.', function (ctx) { return semBeta(ctx) ? 'Ciprofloxacino mais metronidazol EV' : 'Ceftriaxona 2 g mais metronidazol 500 mg EV'; }, function (ctx) { return semBeta(ctx) ? 'Ciprofloxacino 400 mg EV mais metronidazol 500 mg EV. Gestante: combinar.' : 'Ceftriaxona 2 g EV mais metronidazol 500 mg EV.' + CEF + ' Infecção da pelve: somar doxiciclina 100 mg de 12 em 12 h, se não está grávida (esquema a conferir).' + perguntaBeta(ctx) + alergia(ctx); }, 'O intestino mistura bactérias com e sem ar. Um só não cobre.', 'hcuftm2026'),
      volume(1), antitermico(2), passo(2, 'jejum', 'Jejum até o cirurgião ver.', 'Jejum', null, 'Pode ir para a sala hoje.', 'raciocinio'), transferir(3, 'Dizer o ponto da dor, se há defesa e a hora do antibiótico.')),
      rever('Olho amarelo, febre e confusão: via biliar sob pressão. Drenagem de urgência.', 'Antibiótico não atravessa bile parada.'),
      [evitar('Segurar analgésico para não mascarar.', 'A dor localizada continua no mesmo ponto.', 'raciocinio')], ['Todo caso']),

    infeccao_puerperal: hospital('Transferir para maternidade de referência com antibiótico já feito.', [].concat(
      monitor(1), hemocultura(1),
      passo(1, 'clinda_genta', 'Clindamicina mais gentamicina na veia.', 'Clindamicina 900 mg mais gentamicina EV', function (ctx) { var p = peso(ctx); return 'Clindamicina 900 mg EV a cada 8 h mais gentamicina ' + (p === null ? '1,5 mg/kg' : br(p * 1.5, 0) + ' mg (1,5 mg/kg)') + ' EV a cada 8 h.' + semPeso(ctx) + (rimDoente(ctx) || lab(ctx, 'creatinina') === null ? ' Gentamicina machuca o rim: a primeira dose pode; as outras, só com creatinina. ' + (!rimDoente(ctx) ? '' : semBeta(ctx) ? 'Rim já doente e alergia grave a betalactâmico: decidir já com a referência.' : nao(ctx, 'alergia_betalactamico') ? 'Rim já doente: trocar por ceftriaxona 2 g mais metronidazol 500 mg EV.' : 'Rim já doente: pergunte da alergia a betalactâmico antes de trocar o esquema.') : '') + alergia(ctx); }, 'A infecção do útero mistura bactérias do intestino e da vagina, com e sem ar. Serve para quem tem alergia à penicilina.', 'huab_obst'),
      volume(1), antitermico(2),
      passo(2, 'restos', 'Sangra muito ou útero grande: pode haver resto. Ultrassom.', 'Procurar resto no útero', 'Esvaziar o útero é da obstetrícia, depois da primeira dose.', 'Tecido morto alimenta a bactéria.', 'raciocinio'),
      passo(2, 'mama_perna', 'Olhar mamas, corte, urina e panturrilhas.', 'Mamas, corte, urina, pernas', 'Mama vermelha com útero normal é mastite: segue amamentando e trata por boca; combinar o antibiótico.', 'São as outras febres do pós-parto.', 'raciocinio'),
      transferir(3, 'Dizer dias de parto ou aborto, via, sangramento e hora do antibiótico.')),
      rever('Febre em 48 a 72 horas de antibiótico certo: resto, abscesso ou trombose da veia do ovário.', 'Precisa de imagem.'),
      [evitar('Julgar ou perguntar do aborto na frente dos outros.', 'O medo atrasa a história, e o atraso mata.', 'raciocinio')], ['Toda suspeita']),

    sem_foco: { destino: 'alta', destinoTexto: 'Casa, sem antibiótico, com retorno marcado em 24 a 48 horas (prazo: regra do app).',
      passos: [].concat(focoFechado([monitor(1), hemocultura(1), antibioticoSepse(1), transferir(4, 'Dizer qual é o foco, a hora do antibiótico e se houve punção ou hemocultura antes.')]), antitermico(1),
        passo(1, 'atb_utero', 'Útero infectado possível: antibiótico combinado com a maternidade, por telefone, agora.', 'Ligar para a maternidade agora', 'Esquema não confirmado nesta rodada. Diga semanas, perda de líquido, temperatura e alergia.', 'A cura é o parto na hora certa, com o antibiótico junto.', 'raciocinio', uteroGestante),
        passo(1, 'suspeita_discreta', 'Sepse ainda possível: creatinina, hemograma, urina e nova medida em 1 hora.', 'Medir de novo em 1 hora', 'Piorou, ou apareceu disfunção: antibiótico na veia e transferência.', 'O betabloqueador e a idade escondem o pulso e a febre.', 'raciocinio', function (ctx) { return sepseDiscreta(ctx).length >= 2; }),
        passo(1, 'puncao_junta', 'Junta: puncionar antes do antibiótico, se ele está estável.', 'Puncionar a junta antes', 'Se não há quem puncione, não segure o antibiótico por horas: combine com a ortopedia.', 'O líquido diz se é pus, cristal ou sangue.', 'raciocinio', artriteSeptica), passo(1, 'liquido', 'Líquido em goles e repouso.', 'Líquido e repouso', null, 'Mantém o volume enquanto a causa aparece.', 'raciocinio'),
        passo(2, 'sem_antibiotico', 'Sem antibiótico para garantir.', 'Sem antibiótico', 'Se o NEWS2 é baixo e o exame é normal, a hora a mais não custa. Se piora, a hemocultura estará limpa.', 'Tratar o que não se sabe esconde o que se procura.', 'raciocinio', semFocoMesmo),
        passo(2, 'exames_dia3', 'Febre de 3 dias ou mais: hemograma e urina.', 'Hemograma e urina', 'Prazo: regra do app.', 'São baratos e acham dengue, leucemia e infecção urinária.', 'raciocinio', function (ctx) { return respondida(ctx, 'inicio') && !op(ctx, 'inicio', 'ate_2_dias'); }),
        passo(2, 'investigar', 'Febre longa: investigação com data.', 'Investigação com data', 'Hemograma, VHS, PCR, creatinina, TGO, urina, HIV, sífilis, hepatites, três hemoculturas, radiografia de tórax e escarro se tosse. Reveja os remédios em uso. Internar se perde peso, está abatido ou tem defesa baixa.', 'Aos 21 dias, as causas são tuberculose, endocardite, HIV, linfoma, reumatismo e remédio.', 'raciocinio', function (ctx) { return respondida(ctx, 'inicio') && !curta(ctx); }),
        passo(3, 'explicar', 'Dizer: "não achei a causa hoje, e por isso quero ver você de novo".', 'Explicar a dúvida', null, 'Ele volta se souber que isso faz parte do plano.', 'raciocinio'),
        casa(3, VOLTAR + ' Anotar a temperatura duas vezes por dia.')),
      seNaoResponder: [rever('Piorou ou o pulso não caiu: recomece por nuca, pele, urina, pulmão, sopro e exposição.', 'O foco que aparece no segundo exame é o que faltava no primeiro.')],
      evitar: [SEM_ATB, SEM_AINE], criteriosAlta: ['Vitais completos, normais depois do antitérmico', 'Exame completo sem foco', 'Bebe líquido', 'Alguém em casa', 'Retorno marcado'],
      observacao: observar(function (ctx) { return sepseDiscreta(ctx).length >= 2 ? 'Até a nova medida em 1 hora, com perfusão, urina e creatinina vistas. Pulso e febre enganam nele.' : 'Até a febre baixar uma vez e o pulso acompanhar.'; }, 'É o teste mais barato para sepse.', 'raciocinio'), transferirSe: ['Qualquer disfunção', 'Defesa baixa sem explicação', 'Petéquia ou sopro novo'] }
  };

  // Alerta e raciocínio não são ação: sem botão "Feito".
  var SEM_ACAO = ['rever', 'analgesico_falta', 'corticoide_sepse', 'sem_oseltamivir', 'sem_antibiotico', 'hipertenso_dengue', 'antitrombotico_dengue'];
  // Etapas de soro que a tela soma a cada "Feito".
  function menor(a, b) { return function (ctx) { return algumDe(ctx, ['cardiopatia', 'drc', 'dialise']) ? b : a; }; }
  function porPeso(k) { return function (ctx) { var p = peso(ctx); return tem(ctx, 'cardiopatia') || p === null ? null : coracaoRim(ctx) ? 250 : Math.round(p * k); }; }
  var ML = { volume: menor(500, 250), volume_lepto: menor(500, 250), soro_vomito: menor(500, 250), pouco_soro: menor(250, 250), dengue_d: porPeso(20), dengue_c: porPeso(10) };
  Object.keys(CONDUTAS).forEach(function (h) {
    var c = CONDUTAS[h];
    c.passos.concat(c.seNaoResponder).forEach(function (p) { if (Object.prototype.hasOwnProperty.call(ML, p.id)) { p.volume = true; p.mlDose = ML[p.id]; } });
    c.passos.concat(c.seNaoResponder).forEach(function (p) { if (SEM_ACAO.indexOf(p.id) >= 0) { p.acao = false; } });
    // Alta explicada só para quem pode ir; transferência só para quem precisa.
    if (c.destino !== 'transferencia') { c.passos.forEach(function (p) { if (p.id === 'casa' && !p.se) { p.se = function (ctx) { return calcularDestino(ctx, h).destino !== 'transferencia'; }; } }); }
    if (h === 'dengue') { c.passos.forEach(function (p) { if (p.id === 'transferencia') { p.se = function (ctx) { return calcularDestino(ctx, h).destino === 'transferencia'; }; } }); }
  });
  CONDUTAS.dengue.passos.push(passo(5, 'casa', 'Explicar os sinais de alarme e entregar por escrito.', 'Retorno explicado', function (ctx) {
    return VOLTAR + (grupoDengue(ctx) === 'B' ? ' Retorno todo dia, com hemograma, até 48 horas sem febre.' : ' Retorno no dia em que a febre baixar, ou no 5º dia da doença.') + ' Melhorar da febre não é estar curado.';
  }, 'A fase perigosa começa quando a febre vai embora.', 'ms_dengue', function (ctx) { return !dengueGrave(ctx).length && !dengueAlarme(ctx).length && !labAbaixo(ctx, 'plaquetas', 20000); }));

  // Dias de atestado: regra do app, o médico decide. Zero = quem define é o hospital que recebe.
  function at(dias, porque) { return { dias: dias, porque: porque }; }
  var ATESTADO = {
    dengue: at(5, 'Cobre a febre e a fase crítica até o retorno. Regra do app.'),
    chikungunya: at(7, 'A dor nas juntas costuma impedir o trabalho na primeira semana. Regra do app.'),
    influenza_covid: at(5, 'Período de febre e maior transmissão. Regra do app.'),
    virose_inespecifica: at(2, 'Fase de febre. Regra do app.'),
    leptospirose: at(5, 'Cobre o tratamento e o retorno. Regra do app.'),
    febre_maculosa: at(7, 'Tempo do tratamento. Regra do app.'),
    pneumonia: at(5, 'Cobre o antibiótico e o retorno. Regra do app.'),
    pielonefrite: at(5, 'Febre e dor duram dias. Regra do app.'),
    erisipela_celulite: at(7, 'Precisa de perna elevada. Regra do app.'),
    faringoamigdalite: at(2, 'Fase de dor e transmissão. Regra do app.'),
    sem_foco: at(2, 'Até o retorno marcado. Regra do app.')
  };
  HIPOTESES.forEach(function (h) { if (!ATESTADO[h.id]) { ATESTADO[h.id] = at(0, 'Vai para o hospital: o tempo de afastamento é definido lá.'); } });

  function fonte(texto, ano, url) { return { texto: texto, ano: ano, url: url }; }
  var NC = 'não confirmado';
  var FONTES = {
    raciocinio: fonte('Raciocínio clínico do app, sem fonte aberta nesta rodada. A conferir', NC, ''),
    consenso_enx: fonte('Academia Brasileira de Neurologia e Sociedade Brasileira de Cefaleia. Tratamento das crises de enxaqueca: consenso brasileiro (dipirona, paracetamol, sumatriptana, metoclopramida, contraindicações, opioide)', 2016, 'https://www.e-lactancia.org/media/papers/CefaleaBF-ArqNeurops2016.pdf'),
    idsa_neutro: fonte('IDSA. Neutropenia febril (alergia imediata: ciprofloxacino com clindamicina, ou aztreonam com vancomicina). Lida por extrato', 2011, 'https://academic.oup.com/cid/article/52/4/e56/382256'),
    uk_mening: fonte('Reino Unido. Meningite bacteriana no adulto (cloranfenicol na anafilaxia a betalactâmico). Lida por extrato', 2016, 'https://eprints.soton.ac.uk/417195/1/1_s2.0_S0163445316000244_main.pdf'),
    cdc_maculosa: fonte('CDC. Febre maculosa: doxiciclina também na gestante, explicando risco e benefício. Lida por extrato', 'não confirmado', 'https://www.cdc.gov/rocky-mountain-spotted-fever/hcp/clinical-care/'),
    cdc_malaria: fonte('CDC. Malária grave: artesunato, horários e continuidade. Lida por extrato', 'não confirmado', 'https://www.cdc.gov/malaria/hcp/clinical-guidance/treatment-of-severe-malaria-1.html'),
    idsa_pele: fonte('IDSA. Infecções de pele e partes moles (clindamicina por boca, necrotizante). Lida por extrato', 2014, 'https://academic.oup.com/cid/article/59/2/e10/2895845'),
    bula_metoclo: fonte('Bula da metoclopramida injetável, Teuto. Lida por extrato', 2019, 'https://www.bulas.med.br/bula/cloridrato-de-metoclopramida-solucao-injetavel-10-mg-2-ml'),
    ms_dengue: fonte('Ministério da Saúde. Dengue: diagnóstico e manejo clínico, adulto e criança, 6ª edição; e fluxograma atualizado em 11/10/2024, na versão da Secretaria de Saúde de Santa Catarina (grupos, alarme, volumes, plaquetas e antitrombóticos). Lidos por extrato', 2024, 'https://portaldeboaspraticas.iff.fiocruz.br/wp-content/uploads/2024/02/dengue-manejo-clinico.pdf'),
    ms_chik: fonte('Ministério da Saúde. Chikungunya: manejo clínico, 1ª edição (gravidade, dipirona, paracetamol, anti-inflamatório e corticoide proibidos na fase aguda)', 2017, 'https://www.saude.mg.gov.br/wp-content/uploads/2025/01/chikungunya_manejo_clinico.pdf'),
    ms_lepto: fonte('Ministério da Saúde. Leptospirose: diagnóstico e manejo clínico (2014) e nota técnica 16 (2024): sinais de alerta, antibiótico, soro e retorno', 2024, 'https://www.gov.br/saude/pt-br/assuntos/noticias/2024/marco/saude-reforca-recomendacoes-de-conduta-clinica-para-a-leptospirose/nota16_2024.pdf'),
    ms_maculosa: fonte('Ministério da Saúde. Notas técnicas 88 (2025) e 49 (2026) sobre febre maculosa: suspeita, doxiciclina imediata, via, gravidade. Não trazem a dose do adulto no texto', 2026, 'https://www.gov.br/saude/pt-br/centrais-de-conteudo/publicacoes/notas-tecnicas/2026/nota-tecnica-no-49-2026.pdf'),
    sp_maculosa: fonte('Secretaria da Saúde de São Paulo. Nota técnica CAF 11: tratamento da febre maculosa (doxiciclina 100 mg de 12 em 12 h; cloranfenicol)', 2023, 'https://www.cosemssp.org.br/wp-content/uploads/2023/06/NOTA-TECNICA-TRATAMENTO-FEBRE-MACULOSA.pdf'),
    ms_amarela: fonte('Ministério da Saúde. Manual de manejo clínico da febre amarela (formas leve, moderada e grave; soro; paracetamol)', 2020, 'https://saude.sp.gov.br/resources/cve-centro-de-vigilancia-epidemiologica/areas-de-vigilancia/doencas-de-transmissao-por-vetores-e-zoonoses/doc/famarela/2025/2020_manual-de-manejo-clinico-da-febre-amarela.pdf'),
    ms_malaria: fonte('Ministério da Saúde. Guia de tratamento da malária no Brasil, 3ª edição (gravidade, artesunato, notificação). Lido em parte', 2026, 'https://www.gov.br/saude/pt-br/centrais-de-conteudo/publicacoes/svsa/malaria/tratamento/guia-de-tratamento-da-malaria-no-brasil-3a-edicao'),
    ms_hanta: fonte('Ministério da Saúde. Guia de Vigilância em Saúde, capítulo hantavirose (suspeita, exposição em 60 dias, soro com cuidado). Ano da edição não informado no trecho', NC, 'https://web.arapiraca.al.gov.br/wp-content/uploads/2025/03/HantaviroseInformaesGuiadeVigilnciaemSadeMinistriodaSade.pdf'),
    ms_influenza: fonte('Ministério da Saúde. Guia de manejo e tratamento de influenza (consultado no capítulo de dispneia)', 2023, 'https://goias.gov.br/saude/wp-content/uploads/sites/34/2012/06/guia_tratamento-influenza-2023-d45.pdf'),
    ms_notifica: fonte('Ministério da Saúde. Portaria GM/MS 12.508, lista nacional de notificação compulsória. Prazos deduzidos da tabela extraída: conferir', 2026, 'https://prefeitura.pbh.gov.br/sites/default/files/estrutura-de-governo/saude/2026/23-11-26_smsa_portaria-gm_ms-12.508.pdf'),
    ms_mening: fonte('Ministério da Saúde. Guia de Vigilância em Saúde, 5ª edição, meningites (consultado no capítulo de cefaleia)', 2021, 'https://web.arapiraca.al.gov.br/wp-content/uploads/2022/11/DoenaMeningoccicaeoutrasMeningitesGuiadeVigilnciaemSade_5ed_21nov21_isbn598147.pdf'),
    sp_mening: fonte('Prefeitura de São Paulo. Fluxograma de meningites bacterianas, versão 6 (consultado no capítulo de cefaleia)', 2026, 'https://prefeitura.sp.gov.br/documents/d/saude/versao-6_06_03_2026_fluxograma-meningites-bacterianas_revisado-pdf'),
    einstein_mening: fonte('Hospital Israelita Albert Einstein. Protocolo de meningite bacteriana (consultado no capítulo de cefaleia)', 2023, 'https://medicalsuite.einstein.br/pratica-medica/Pathways/meningite.pdf'),
    einstein_neutro: fonte('Hospital Israelita Albert Einstein. Neutropenia febril, versão 2 (definição, 1 hora, cefepime, MASCC)', 2023, 'https://medicalsuite.einstein.br/pratica-medica/Pathways/neutropenia-febril.pdf'),
    einstein_garganta: fonte('Hospital Israelita Albert Einstein. Faringoamigdalite em adultos, versão 3 (escore e teste antes do antibiótico)', 2022, 'https://medicalsuite.einstein.br/pratica-medica/Pathways/Faringoamigdalite-em-adultos.pdf'),
    anvisa_aps: fonte('Anvisa e HC-FMUSP. Antimicrobianos na prática clínica: guia para a atenção primária, 1ª edição (garganta, pele, rim, pulmão). Duração da pielonefrite: IDSA 2025, pelo resumo da AAFP', 2024, 'https://www.gov.br/anvisa/pt-br/assuntos/servicosdesaude/AntimicrobianosnaPrticaClnica_GuiaparaAPS.pdf'),
    sbpt2018: fonte('Sociedade Brasileira de Pneumologia e Tisiologia. Pneumonia adquirida na comunidade (consultada nos capítulos de dor torácica e dispneia)', 2018, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6467584'),
    ssc2026: fonte('Surviving Sepsis Campaign. Diretriz internacional de sepse e choque séptico (triagem, antibiótico em 1 e em 3 horas, 30 mL/kg, PAM, enchimento capilar)', 2026, 'https://www.sccm.org/clinical-resources/guidelines/guidelines/surviving-sepsis-campaign-international-guidelines-for-management-of-sepsis-and-septic-shock-2026'),
    hcuftm2026: fonte('HC-UFTM/EBSERH. Sepse e choque séptico no adulto, versão 4 (critérios de disfunção do ILAS e antimicrobianos; consultado no capítulo de choque)', 2026, 'https://www.gov.br/hubrasil/pt-br/hospitais-universitarios/regiao-sudeste/hc-uftm/documentos/protocolos-assistenciais/prt-hc-uftm-uvs-004-manejo-clinico-gerenciado-da-sepse-e-do-choque-septico-no-paciente-adulto-versao-4.pdf'),
    huab_obst: fonte('HUAB-UFRN/EBSERH. Protocolo de sepse em pacientes obstétricas, versão 2 (endometrite, aborto séptico, volume)', 2025, 'https://www.gov.br/hubrasil/pt-br/hospitais-universitarios/regiao-nordeste/huab-ufrn/documentos-institucionais/arquivos-documentos-institucionais-geral/prt-dmed-013-protocolo-de-sepse-em-pacientes-obstetricas.pdf'),
    msd_duke: fonte('Manual MSD, versão profissional: critérios de Duke de 2023 para endocardite', 2023, 'https://www.msdmanuals.com/professional/multimedia/table/clinical-criteria-for-infective-endocarditis-according-to-the-2023-duke-international-society-for-cardiovascular-infectious-disease'),
    news2: fonte('Royal College of Physicians. NEWS2. Tabela de pontos escrita de memória, sem abrir a fonte nesta rodada: conferir', NC, '')
  };

  // ---------- Destino: fonte única ----------
  // Graves que podem ir para casa quando não há sinal de alerta (Ministério da Saúde).
  var CASA_POSSIVEL = ['leptospirose', 'febre_maculosa'];
  var ESPERADO = {
    dengue: ['petequias', 'prova_laco', 'exantema_exame', 'linfonodos', 'articulacoes'], chikungunya: ['articulacoes', 'exantema_exame', 'petequias', 'prova_laco', 'linfonodos'],
    influenza_covid: ['orofaringe', 'linfonodos'], virose_inespecifica: ['exantema_exame', 'linfonodos'], leptospirose: ['panturrilha_exame', 'exantema_exame'], febre_maculosa: ['exantema_exame', 'exantema_palmas', 'linfonodos'],
    pneumonia: ['ausculta_pulmonar', 'falta_ar'], pielonefrite: ['giordano'], erisipela_celulite: ['pele_membros', 'linfonodos'], faringoamigdalite: ['orofaringe', 'linfonodos'], sem_foco: ['linfonodos']
  };
  var ALARMES = ['falta_ar', 'sangramento', 'sangramento_grave', 'tontura_levantar', 'urina_pouca', 'vomito_persistente', 'dor_abdominal', 'ictericia_urina', 'uma_junta', 'dor_despropor', 'trismo_babando'];
  // Achado que melhora com antitérmico e líquido: vale o de agora.
  var MUTAVEIS = ['estado_geral', 'mucosas_hidratacao', 'ausculta_cardiaca', 'esforco_resp'];
  function visivel(x, ctx) { try { return !x.se || !!x.se(ctx); } catch (e) { return false; } }
  function nomePergunta(id) { var p = PERGUNTAS.filter(function (x) { return x.id === id; })[0]; return p ? p.texto : id; }
  function faltaParaAlta(ctx, id) {
    var f = [];
    if (op(ctx, 'teste_gravidez', 'nao_feito') && precisaTesteGravidez(ctx)) { f.push('Teste de gravidez'); }
    if (id === 'pielonefrite' && !semBeta(ctx) && !fez(ctx, ['ceftriaxona_uma'])) { f.push('Primeira dose da ceftriaxona'); }
    if (id === 'febre_maculosa' && !gestante(ctx) && !fez(ctx, ['doxiciclina'])) { f.push('Primeira dose da doxiciclina'); }
    if (id === 'pielonefrite' && (homem(ctx) || anos(ctx, 65)) && lab(ctx, 'creatinina') === null) { f.push('Creatinina'); }
    if (idade(ctx) === null) { f.push('Idade'); }
    if (!homem(ctx) && !mulher(ctx)) { f.push('Sexo'); }
    ['pas', 'pad', 'fc', 'fr', 'spo2', 'tax'].forEach(function (k) { if (sv(ctx, k) === null) { f.push(k); } });
    if (sv(ctx, 'hgt') === null && (tem(ctx, 'diabetes') || consciencia(ctx))) { f.push('hgt'); }
    PERGUNTAS.forEach(function (p) { if (p.essencial && visivel(p, ctx) && !respondida(ctx, p.id)) { f.push(p.id); } });
    EXAME.forEach(function (x) { if (x.essencial && x.sistema !== US && visivel(x, ctx) && !examinado(ctx, x.id)) { f.push(x.id); } });
    if ((id === 'dengue' || id === 'chikungunya') && condicaoB(ctx).length && !hemogramaVisto(ctx)) { f.push('Hemograma com hematócrito e plaquetas'); }
    if (op(ctx, 'hemograma_hoje', 'tenho') && !hemogramaVisto(ctx) && f.indexOf('Hemograma com hematócrito e plaquetas') < 0) { f.push('Hematócrito e plaquetas: digitar o resultado'); }
    if (tem(ctx, 'dpoc') && abaixo(ctx, 'spo2', 94) && !respondida(ctx, 'sat_habitual')) { f.push('sat_habitual'); }
    if (id === 'chikungunya' && condicaoB(ctx).length && lab(ctx, 'creatinina') === null) { f.push('Creatinina'); }
    if (id === 'febre_maculosa' && (lab(ctx, 'plaquetas') === null || lab(ctx, 'creatinina') === null)) { f.push('Plaquetas e creatinina'); }
    if (id === 'leptospirose' && op(ctx, 'hemograma_hoje', 'tenho') && (lab(ctx, 'plaquetas') === null || lab(ctx, 'creatinina') === null)) { f.push('Plaquetas e creatinina'); }
    return f;
  }
  // Cortes de vitais: regra do app. Vitais usam a medida atual; exame, o pior momento.
  function barreirasAlta(ctx, id) {
    var L = [], ok = ESPERADO[id] || [], alvo = tem(ctx, 'dpoc') && !nao(ctx, 'sat_habitual') ? 88 : id === 'influenza_covid' ? 95 : 94;
    function barra(cond, t) { if (cond) { L.push(t); } }
    barra(acima(ctx, 'fc', 110), 'FC acima de 110 bpm: baixar a febre, hidratar e medir de novo.');
    barra(abaixo(ctx, 'fc', 50), 'FC abaixo de 50 bpm.');
    barra(acima(ctx, 'fr', 24), 'FR acima de 24 irpm.');
    barra(abaixo(ctx, 'fr', 10), 'FR abaixo de 10 irpm.');
    barra(tem(ctx, 'dpoc') && abaixo(ctx, 'spo2', 94) && nao(ctx, 'sat_habitual'), 'Saturação abaixo da habitual no DPOC.');
    barra(abaixo(ctx, 'spo2', alvo), 'SpO2 abaixo de ' + alvo + '%.');
    barra(emAlgumMomento(ctx, hipotenso), 'Teve pressão baixa.');
    barra(!hipotenso(ctx) && abaixo(ctx, 'pas', 100) && (tem(ctx, 'has') || anos(ctx, 65)), 'PAS abaixo de 100 em quem costuma ter mais.');
    barra(emAlgumMomento(ctx, consciencia), 'Teve alteração da consciência.');
    barra(acima(ctx, 'tax', 39.9), 'Temperatura de 40 °C ou mais agora.');
    barra(abaixo(ctx, 'tax', 35.5), 'Temperatura baixa: medir de novo.');
    barra(abaixo(ctx, 'hgt', 70), 'Glicemia abaixo de 70 mg/dL.');
    barra(acima(ctx, 'hgt', 249), 'Glicemia de 250 mg/dL ou mais: tratar antes da alta.');
    barra(nao(ctx, 'bebe_bem'), 'Não consegue beber líquido.');
    barra(nao(ctx, 'apoio_casa'), 'Sem ninguém em casa ou sem como voltar: combinar um plano.');
    barra(op(ctx, 'febre_passou', 'baixou_pior'), 'A febre baixou e ele piorou: observar, com hematócrito.');
    barra(nao(ctx, 'melhorou_tratamento'), 'Ainda não melhorou com o tratamento.');
    EXAME.forEach(function (x) {
      if (ok.indexOf(x.id) >= 0) { return; }
      barra(MUTAVEIS.indexOf(x.id) >= 0 ? alterado(ctx, x.id) : emAlgumMomento(ctx, function (m) { return alterado(m, x.id); }), 'Exame alterado: ' + x.alterado.soap);
    });
    ALARMES.forEach(function (k) { barra(ok.indexOf(k) < 0 && sim(ctx, k), 'Resposta que ainda precisa de explicação: ' + nomePergunta(k)); });
    barra(id === 'pneumonia' && crbSemIdade(ctx) === 1, 'CRB-65 com 1 ponto além da idade: reavaliar depois de tratar.');
    barra(id === 'pielonefrite' && gestante(ctx), 'Gestante com pielonefrite: internar.');
    barra(id === 'leptospirose' && semBeta(ctx) && (gestante(ctx) || amamenta(ctx) || figado(ctx) || rimDoente(ctx)), 'Sem antibiótico por boca definido.');
    barra(id === 'febre_maculosa' && gestante(ctx), 'Gestante com suspeita de maculosa: decidir o tratamento com a referência.');
    barra(labAbaixo(ctx, 'plaquetas', dengue(ctx) ? 50000 : 100000), 'Plaquetas abaixo de ' + (dengue(ctx) ? '50.000' : '100.000') + ' (regra do app).');
    barra((hematocritoAlto(ctx) || hematocritoLimite(ctx)) && dengueSuspeita(ctx), 'Hematócrito no limite ou alto na suspeita de dengue: hidratar e repetir em 2 horas.');
    barra(convergente(ctx), 'Máxima e mínima próximas: medir de novo e ver a perfusão.');
    barra(acima(ctx, 'fc', 100) && abaixo(ctx, 'tax', 37.8), 'FC acima de 100 sem febre: falta explicar.');
    barra(id === 'leptospirose' && (labAbaixo(ctx, 'leucocitos', 4000) || labAcima(ctx, 'leucocitos', 10000)), 'Leucócitos alterados na suspeita de leptospirose: reavaliar antes da alta.');
    barra(labAcima(ctx, 'creatinina', riscoAmarela(ctx) && !vacinado(ctx) ? 1.29 : 1.5) && !algumDe(ctx, ['drc', 'dialise']), 'Creatinina alta.');
    barra(labAcima(ctx, 'bilirrubina_total', 2), 'Bilirrubina acima de 2 mg/dL.');
    barra(labAcima(ctx, 'tgo', 499) || labAcima(ctx, 'tgp', 499), 'TGO ou TGP de 500 ou mais.');
    barra(labAcima(ctx, 'leucocitos', 20000) || labAbaixo(ctx, 'leucocitos', 1500), 'Leucócitos muito alterados (regra do app).');
    barra(labAbaixo(ctx, 'neutrofilos', 1000), 'Neutrófilos abaixo de 1.000.');
    barra(labAcima(ctx, 'lactato', 2), 'Lactato acima de 2.');
    barra(labAbaixo(ctx, 'sodio', 130), 'Sódio abaixo de 130 mEq/L (regra do app).');
    return L;
  }
  function gravidade(id) { var h = HIPOTESES.filter(function (x) { return x.id === id; })[0]; return h ? h.gravidade : null; }
  function textoAlta(ctx, id, padrao) {
    if (id === 'dengue') { return grupoDengue(ctx) === 'B' ? 'Alta com hemograma visto, líquido por boca e retorno todo dia.' : 'Alta com líquido por boca e retorno no dia em que a febre baixar.'; }
    if (id === 'leptospirose') { return 'Alta com antibiótico por boca e retorno em 24 a 72 horas.'; }
    if (id === 'febre_maculosa') { return 'Alta com doxiciclina na mão e retorno em 24 horas.'; }
    if (id === 'influenza_covid') { return indicaOseltamivir(ctx) ? 'Alta com oseltamivir, sintomático e retorno explicado.' : 'Alta com sintomático e retorno explicado.'; }
    if (id === 'pneumonia') { return 'Alta com antibiótico por boca e retorno em 48 a 72 horas.'; }
    if (id === 'faringoamigdalite') { return gargantaTrata(ctx) ? 'Alta com antibiótico e analgésico.' : gargantaDuvida(ctx) ? 'Alta com analgésico. Antibiótico a seu critério.' : 'Alta com analgésico, sem antibiótico.'; }
    if (id === 'erisipela_celulite') { return 'Alta com antibiótico, perna elevada e retorno em 24 a 48 horas.'; }
    if (id === 'chikungunya') { return 'Alta com analgésico em horário fixo, líquido e retorno.'; }
    return padrao;
  }
  function calcularDestino(ctx, id) {
    var c = id && Object.prototype.hasOwnProperty.call(CONDUTAS, id) ? CONDUTAS[id] : null;
    var faltam = faltaParaAlta(ctx, id), motivos = [], transfere = false, aberto = false, leveCasa = CASA_POSSIVEL.indexOf(id) >= 0;
    REDFLAGS.forEach(function (f) {
      if (f.duvida ? f.quando(ctx) : emAlgumMomento(ctx, f.quando)) { motivos.push(f.texto); if (f.duvida) { aberto = true; } else { transfere = true; } }
    });
    var fechados = CRITERIOS.filter(function (k) { return gravidade(k.hipotese) === 'grave' && emAlgumMomento(ctx, k.quando); });
    var urgentes = fechados.filter(function (k) { return CASA_POSSIVEL.indexOf(k.hipotese) < 0; });
    // casa: leptospirose leve e maculosa sem gravidade são hipóteses graves que podem ir, com tratamento feito.
    function saida(d, texto) { return { destino: d, texto: texto, motivos: motivos, faltam: faltam, casa: d === 'alta' && leveCasa }; }

    if (!c) {
      if (transfere || urgentes.length) { return saida('transferencia', 'Transferir: há sinal de alarme, mesmo sem hipótese fechada. Acionar já.'); }
      if (aberto) { return saida('observacao', 'Observar até responder o que ficou em aberto.'); }
      return saida('a_definir', respondida(ctx, 'inicio') ? 'Ainda não há hipótese principal.' : 'Falta saber há quantos dias começou a febre.');
    }
    if (transfere || urgentes.length) {
      urgentes.forEach(function (k) { if (k.hipotese !== id && motivos.indexOf(k.titulo + '.') < 0) { motivos.push(k.titulo + '.'); } });
      if (id === 'dengue' && emAlgumMomento(ctx, function (m) { return dengueGrave(m).length > 0; })) { return saida('transferencia', 'Transferir para terapia intensiva: dengue grave. Soro correndo desde já.'); }
      if (id === 'dengue' && emAlgumMomento(ctx, function (m) { return dengueAlarme(m).length > 0; })) { return saida('transferencia', 'Internar: dengue com sinal de alarme. Soro na veia enquanto espera. Pelo menos 48 horas.'); }
      if (id === 'leptospirose') { return saida('transferencia', 'Transferir para hospital com diálise: há sinal de alerta.'); }
      if (id === 'febre_maculosa') { return saida('transferencia', 'Transferir com a primeira dose de doxiciclina já feita.'); }
      if (id === 'erisipela_celulite' && necrotizante(ctx)) { return saida('transferencia', 'Transferir agora para cirurgia, com antibiótico já feito.'); }
      if (gravidade(id) === 'grave') { return saida('transferencia', c.destinoTexto); }
      return saida('transferencia', gravidade(id) === 'leve' && !(id === 'faringoamigdalite' && abscesso(ctx)) ? 'Há sinal de alarme que este diagnóstico não explica. Rever a hipótese e acionar a transferência.' : 'Transferir: há sinal de gravidade. Tratar e acionar a vaga ao mesmo tempo.');
    }
    if (gravidade(id) === 'grave' && !leveCasa) {
      if (sv(ctx, 'pas') === null) { return saida('a_definir', 'Falta medir a pressão.'); }
      return saida('observacao', 'A hipótese é possível, mas o quadro ainda não fecha. Complete o que falta e discuta com a referência.');
    }
    fechados.forEach(function (k) { if (k.hipotese !== id && !leveCasa) { motivos.push('Rever: ' + k.titulo + '.'); } });
    motivos = motivos.concat(barreirasAlta(ctx, id));
    if (aberto || motivos.length) { return saida('observacao', 'Observar: ainda não pode ir por causa disto: ' + motivos[0]); }
    if (faltam.length) { return saida('a_definir', (id === 'febre_maculosa' ? 'Faça a doxiciclina já. ' : '') + 'A alta depende dos dados que faltam.' + (id === 'dengue' && op(ctx, 'hemograma_hoje', 'nao_tenho') && condicaoB(ctx).length ? ' Grupo B sem hemograma aqui: colher hoje na referência.' : '')); }
    return saida('alta', textoAlta(ctx, id, c.destinoTexto));
  }

  // ---------- Montagem ----------
  // Hipótese só entra na lista se o caso permite. Critério fechado e red flag continuam valendo por conta própria.
  var CABE = {
    dengue: function (ctx) { return !respondida(ctx, 'inicio') || (curta(ctx) && !focoClaro(ctx)); },
    chikungunya: function (ctx) { return sim(ctx, 'dor_articular') && !artriteSeptica(ctx); },
    influenza_covid: function (ctx) { return sim(ctx, 'tosse') || sim(ctx, 'dor_garganta') || sim(ctx, 'coriza'); },
    virose_inespecifica: function (ctx) { return !respondida(ctx, 'inicio') || curta(ctx); },
    leptospirose: function (ctx) { return lepto(ctx) || sim(ctx, 'enchente_rato') || amarelo(ctx); },
    febre_maculosa: function (ctx) { return maculosa(ctx) || sim(ctx, 'carrapato_mata') || alterado(ctx, 'exantema_palmas'); },
    febre_amarela: function (ctx) { return amarela(ctx) || (riscoAmarela(ctx) && !vacinado(ctx)); },
    malaria: function (ctx) { return sim(ctx, 'viagem_malaria'); },
    hantavirose: function (ctx) { return riscoHanta(ctx); },
    neutropenia_febril: neutropenia,
    endocardite: function (ctx) { return endocardite(ctx) || predisposto(ctx) || alterado(ctx, 'ausculta_cardiaca') || (respondida(ctx, 'inicio') && !curta(ctx)); },
    pneumonia: function (ctx) { return !normal(ctx, 'ausculta_pulmonar') && (pneumonia(ctx) || sim(ctx, 'tosse') || sim(ctx, 'falta_ar') || respira(ctx)); },
    pielonefrite: function (ctx) { return rim(ctx) || sim(ctx, 'dor_lombar'); },
    erisipela_celulite: pele,
    faringoamigdalite: function (ctx) { return sim(ctx, 'dor_garganta') && (faringo(ctx) || !normal(ctx, 'orofaringe')); },
    foco_abdominal: function (ctx) { return barriga(ctx) || (sim(ctx, 'dor_abdominal') && !normal(ctx, 'abdome')); },
    infeccao_puerperal: puerpera
  };
  HIPOTESES.forEach(function (h) { if (CABE[h.id]) { h.cabe = CABE[h.id]; } if (h.id === 'infeccao_puerperal') { h.sexo = 'F'; } });

  RR.queixas[ID] = {
    id: ID,
    sistema: 'Infeccioso',
    nome: 'Febre e dengue',
    visao: 'Quase toda febre é vírus e vai para casa. Três perguntas acham o resto. Está grave: perfusão, consciência, respiração e pressão? Tem um foco: pulmão, urina, garganta, pele, barriga? Esteve onde: enchente, mata, galpão, viagem? O número da temperatura diz pouco. O dia da doença diz muito: na dengue, o perigo começa quando a febre passa. Quem usa betabloqueador não acelera, e o idoso pode não ter febre.',
    perguntasMax: 12,
    tempos: [],                          // a pergunta "inicio" faz esse papel
    refazer: ['melhorou_tratamento', 'bebe_bem', 'vomito_persistente', 'tontura_levantar', 'urina_pouca'],
    refazerExame: ['estado_geral', 'consciencia', 'perfusao', 'esforco_resp', 'mucosas_hidratacao'],
    semHipotese: 'sem_foco',
    // Sem estes, não há conclusão benigna. No grave que já tem tratamento definido, nada trava.
    antesDeConcluir: function (ctx) {
      var leve = (lepto(ctx) && !leptoAlerta(ctx).length) || (maculosa(ctx) && !maculosaGrave(ctx));
      if ((graveFechado(ctx) && !leve) || dengueGrave(ctx).length || dengueAlarme(ctx).length || necrotizante(ctx) || abscesso(ctx) || srag(ctx)) { return []; }
      var L = ['consciencia', 'perfusao', 'rigidez_nuca', 'petequias', 'ausculta_pulmonar'].filter(function (id) { return !examinado(ctx, id); });
      if (!L.length && dengue(ctx) && condicaoB(ctx).length && !respondida(ctx, 'hemograma_hoje')) { L.push('hemograma_hoje'); }
      return L;
    },
    comum: true,   // queixa do dia a dia: aparece primeiro na entrada
    hipoteses: HIPOTESES,
    contexto: CONTEXTO,
    perguntas: PERGUNTAS,
    exame: EXAME,
    sinais: sinais,
    criterios: CRITERIOS,
    redflags: REDFLAGS,
    condutas: CONDUTAS,
    destino: calcularDestino,
    sintomasAtuais: ['confusao', 'falta_ar', 'vomito_persistente', 'tontura_levantar', 'urina_pouca', 'bebe_bem', 'melhorou_tratamento'],
    // Regras que exames e documentos podem usar, para não escrever duas vezes
    dengue: dengue,
    dengueSuspeita: dengueSuspeita,
    dengueItens: dengueItens,
    dengueAlarme: dengueAlarme,
    dengueGrave: dengueGrave,
    dengueChoque: dengueChoque,
    hematocritoLimite: hematocritoLimite,
    hematocritoAlto: hematocritoAlto,
    sepseDiscreta: sepseDiscreta,
    condicaoB: condicaoB,
    grupoDengue: grupoDengue,
    hemogramaVisto: hemogramaVisto,
    gripal: gripal,
    srag: srag,
    riscoGripe: riscoGripe,
    indicaOseltamivir: indicaOseltamivir,
    disfuncoes: disfuncoes,
    leptoAlerta: leptoAlerta,
    maculosaGrave: maculosaGrave,
    malariaGrave: malariaGrave,
    necrotizante: necrotizante,
    abscesso: abscesso,
    crb65: crb65,
    pneumoniaCasa: pneumoniaCasa,
    pneumoniaDupla: pneumoniaDupla,
    pneumoniaInterna: pneumoniaInterna,
    mcisaac: mcisaac,
    gargantaTrata: gargantaTrata,
    gargantaDuvida: gargantaDuvida,
    news2: news2,
    podeDipirona: podeDipirona,
    podeParacetamol: podeParacetamol,
    riscoAmarela: riscoAmarela,
    vacinado: vacinado,
    atestado: ATESTADO,
    fontes: FONTES
  };
}());
