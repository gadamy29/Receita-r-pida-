window.RR = window.RR || {}; RR.queixas = RR.queixas || {}; RR.exames = RR.exames || {}; RR.documentos = RR.documentos || {};

/* Dispneia no adulto. Conteúdo clínico, sem tela.
   Todas as doses estão "a conferir". "não confirmado" = não achei na fonte que consegui abrir.
   "Regra do app" = escolha nossa, sem diretriz. O campo fonte traz um id de fontes. */
(function () {
  'use strict';
  var ID = 'dispneia';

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
  function numero(v) { return typeof v === 'number' && isFinite(v) ? v : null; }
  function sv(ctx, k) { return numero(parte(ctx, 'sv')[k]); }
  function lab(ctx, k) {
    var v = parte(ctx, 'lab')[k], n;
    if (typeof v === 'number') { return numero(v); }
    if (typeof v !== 'string' || !v.trim()) { return null; }
    n = Number(v.replace(',', '.'));
    return isFinite(n) ? n : null;
  }
  function abaixo(ctx, k, corte) { var v = sv(ctx, k); return v !== null && v < corte; }
  function acima(ctx, k, corte) { var v = sv(ctx, k); return v !== null && v > corte; }
  function idade(ctx) { return numero(parte(ctx, 'pac').idade); }
  function anos(ctx, n) { var i = idade(ctx); return i !== null && i >= n; }
  function homem(ctx) { return parte(ctx, 'pac').sexo === 'M'; }
  function mulher(ctx) { return parte(ctx, 'pac').sexo === 'F'; }
  function gestante(ctx) { return parte(ctx, 'pac').gestante === true && !homem(ctx); }
  function amamenta(ctx) { return parte(ctx, 'pac').amamentando === true && !homem(ctx); }
  function peso(ctx) { var p = numero(parte(ctx, 'pac').peso); return p !== null && p > 0 && p <= 300 ? p : null; }
  function alergicoAas(ctx) { return tem(ctx, 'alergia_aas') || sim(ctx, 'tem_alergia_aas'); }
  function fixa(t) { return function () { return t; }; }
  function br(n, casas) { var f = Math.pow(10, casas); return String(Math.round(n * f) / f).replace('.', ','); }

  // ---------- Reavaliação: o risco usa o pior momento ----------
  function medidas(ctx) { return ctx && Array.isArray(ctx.medidas) ? ctx.medidas.filter(Boolean) : []; }
  function momentos(ctx) {
    var agora = parte(ctx, 'r'), fixas = {};
    // Resposta que esclarece o que já existia vale também para a medida anterior.
    ['glasgow_habitual', 'spo2_habitual'].forEach(function (k) { if (agora[k]) { fixas[k] = agora[k]; } });
    return [ctx || {}].concat(medidas(ctx).map(function (m) {
      return Object.assign({}, ctx, { sv: m.sv || {}, e: m.e || {}, r: Object.assign({}, m.r || agora, fixas), c: m.c || parte(ctx, 'c') });
    }));
  }
  function emAlgumMomento(ctx, fn) { return momentos(ctx).some(function (c) { return !!fn(c); }); }

  // ---------- Perfusão e respiração ----------
  function consciencia(ctx) { return (abaixo(ctx, 'glasgow', 15) || alterado(ctx, 'neurologico')) && !sim(ctx, 'glasgow_habitual'); }
  function hipotenso(ctx) { return abaixo(ctx, 'pas', 90); }
  function malPerfundido(ctx) { return hipotenso(ctx) || alterado(ctx, 'perfusao') || consciencia(ctx); }
  function febreQ(ctx) { return sim(ctx, 'febre') || acima(ctx, 'tax', 37.7); }
  // Quem pode reter gás carbônico: alvo de saturação de 88 a 92%.
  function alvoBaixo(ctx) { return algumDe(ctx, ['dpoc', 'oxigenio_casa']); }
  function spo2Grave(ctx) { return alvoBaixo(ctx) ? abaixo(ctx, 'spo2', 88) && !sim(ctx, 'spo2_habitual') : abaixo(ctx, 'spo2', 90); }
  // Sinal de que ele pode parar de respirar.
  function ameaca(ctx) { return op(ctx, 'fala', 'nao_fala') || alterado(ctx, 'torax_silencioso') || alterado(ctx, 'cianose') || consciencia(ctx); }
  function esforcoGrave(ctx) { return ameaca(ctx) || op(ctx, 'fala', 'palavras') || spo2Grave(ctx) || acima(ctx, 'fr', 30); }

  // ---------- ECG e troponina ----------
  function ecgLido(ctx) { return respondida(ctx, 'ecg_resultado') && !op(ctx, 'ecg_resultado', 'nao_feito'); }
  function ecgCalmo(ctx) { return op(ctx, 'ecg_resultado', 'normal') && !op(ctx, 'ecg_repetido', 'mudou'); }
  function isquemia(ctx) { return op(ctx, 'ecg_resultado', 'isquemia') || op(ctx, 'ecg_repetido', 'mudou') || op(ctx, 'troponina', 'positiva'); }
  function arritmia(ctx) { return op(ctx, 'ecg_resultado', 'arritmia'); }
  function riscoCor(ctx) { return algumDe(ctx, ['diabetes', 'cardiopatia', 'insuf_cardiaca', 'drc', 'avc_previo']) || anos(ctx, 60); }
  // Quadro com explicação própria em quem tem pouco risco: não pede ECG.
  function claro(ctx) {
    if (riscoCor(ctx) || sim(ctx, 'dor_toracica') || sim(ctx, 'sincope') || sim(ctx, 'palpitacao')) { return false; }
    return (febreQ(ctx) && sim(ctx, 'tosse_secrecao')) || (tem(ctx, 'asma') && sim(ctx, 'chiado'));
  }
  function pedeEcg(ctx) {
    if (respondida(ctx, 'ecg_resultado') && !op(ctx, 'ecg_resultado', 'nao_feito')) { return true; }   // resultado nunca some da tela
    return !claro(ctx) && (anos(ctx, 40) || riscoCor(ctx) || sim(ctx, 'dor_toracica') || sim(ctx, 'sincope') || sim(ctx, 'palpitacao') || acima(ctx, 'fc', 120) || abaixo(ctx, 'fc', 50) || (tem(ctx, 'has') && anos(ctx, 30)) || (op(ctx, 'inicio', 'subito') && riscoTep(ctx)) || congesto(ctx));
  }

  // ---------- Coração congesto ----------
  function sinaisCong(ctx) {
    return [sim(ctx, 'piora_deitado'), sim(ctx, 'acorda_noite'), alterado(ctx, 'jugulares'), alterado(ctx, 'edema_mmii') || sim(ctx, 'inchaco_pernas'), tem(ctx, 'insuf_cardiaca'),
      alterado(ctx, 'ausculta_cardiaca'), alterado(ctx, 'us_coracao'), anos(ctx, 50) && acima(ctx, 'pas', 159)].filter(Boolean).length;
  }
  function congForte(ctx) { return alterado(ctx, 'jugulares') || alterado(ctx, 'edema_mmii') || tem(ctx, 'insuf_cardiaca') || alterado(ctx, 'ausculta_cardiaca') || alterado(ctx, 'us_coracao') || alterado(ctx, 'us_linhas_b'); }
  function focal(ctx) { return alterado(ctx, 'ausculta_crepitacao') && normal(ctx, 'crepitacao_bilateral'); }
  function perfilCor(ctx) { return anos(ctx, 40) || gestante(ctx) || algumDe(ctx, ['insuf_cardiaca', 'cardiopatia', 'drc', 'dialise', 'has', 'puerperio']); }
  function congesto(ctx) {
    var n = sinaisCong(ctx), sib = alterado(ctx, 'ausculta_sibilos');
    if (op(ctx, 'rx_torax', 'congestao')) { return true; }
    if (infectado(ctx) && !alterado(ctx, 'jugulares')) { return false; }
    if ((alterado(ctx, 'ausculta_crepitacao') || alterado(ctx, 'us_linhas_b')) && n >= 1 && (perfilCor(ctx) || n >= 3)) { return true; }
    // Nem todo chiado é asma: brônquio inchado de água também chia (regra do app).
    if (sib && (anos(ctx, 50) || algumDe(ctx, ['insuf_cardiaca', 'cardiopatia', 'dialise']))) {
      if (tem(ctx, 'dpoc')) { return n >= 3 && congForte(ctx); }
      if (tem(ctx, 'asma')) { return n >= 2 && congForte(ctx); }
      return n >= 1;
    }
    return !sib && alterado(ctx, 'jugulares') && alterado(ctx, 'edema_mmii') && !alterado(ctx, 'murmurio_unilateral');
  }
  function edema(ctx) { return congesto(ctx) && (esforcoGrave(ctx) || acima(ctx, 'fr', 25) || alterado(ctx, 'musculatura_acessoria')); }
  function icLeve(ctx) { return congesto(ctx) && !edema(ctx); }

  // ---------- Pulmão ----------
  // Consolidação, ou crepitação de um lado com quadro infeccioso.
  function infectado(ctx) {
    var tosse = sim(ctx, 'tosse_secrecao'), pus = sim(ctx, 'secrecao_purulenta');
    if (op(ctx, 'rx_torax', 'consolidacao')) { return febreQ(ctx) || tosse || pus || consciencia(ctx); }
    if (focal(ctx)) { return tosse && (febreQ(ctx) || pus || (anos(ctx, 65) && sinaisCong(ctx) === 0)); }
    return alterado(ctx, 'crepitacao_bilateral') && febreQ(ctx) && pus;
  }
  function pneumonia(ctx) { return infectado(ctx) && !congesto(ctx); }
  function gripal(ctx) { return (febreQ(ctx) && (sim(ctx, 'tosse_secrecao') || sim(ctx, 'contato_gripe'))) || (sim(ctx, 'tosse_secrecao') && sim(ctx, 'contato_gripe') && !op(ctx, 'inicio', 'subito')); }
  function virose(ctx) { return gripal(ctx) && !infectado(ctx) && !congesto(ctx) && !derrame(ctx) && !pneumotorax(ctx) && normal(ctx, 'murmurio_unilateral') && (normal(ctx, 'ausculta_crepitacao') || alterado(ctx, 'crepitacao_bilateral')); }
  // Síndrome respiratória aguda grave: gripe com SpO2 de até 94%, esforço, ou pressão baixa (Ministério da Saúde 2023).
  function srag(ctx) { return virose(ctx) && !bronco(ctx) && (abaixo(ctx, 'spo2', alvoBaixo(ctx) ? 88 : 95) || esforcoGrave(ctx) || alterado(ctx, 'musculatura_acessoria') || hipotenso(ctx)); }
  function riscoGripe(ctx) {
    var L = [['asma', 'asma'], ['dpoc', 'DPOC'], ['insuf_cardiaca', 'insuficiência cardíaca'], ['cardiopatia', 'doença do coração'], ['diabetes', 'diabetes'], ['drc', 'doença renal'], ['dialise', 'diálise'], ['imunossupressao', 'imunossupressão'], ['cancer_ativo', 'câncer'], ['avc_previo', 'doença neurológica'], ['puerperio', 'puerpério']]
      .filter(function (x) { return tem(ctx, x[0]); }).map(function (x) { return x[1]; });
    if (gestante(ctx)) { L.unshift('gestação'); }
    if (anos(ctx, 60)) { L.push('60 anos ou mais'); }
    return L;
  }
  function pneumotorax(ctx) {
    return op(ctx, 'rx_torax', 'pneumotorax') || (alterado(ctx, 'murmurio_unilateral') && alterado(ctx, 'percussao')) || (alterado(ctx, 'us_deslizamento') && (alterado(ctx, 'murmurio_unilateral') || op(ctx, 'inicio', 'subito')));
  }
  function hipertensivo(ctx) {
    return (pneumotorax(ctx) && (malPerfundido(ctx) || (abaixo(ctx, 'spo2', 90) && (!tem(ctx, 'dpoc') || alterado(ctx, 'jugulares') || acima(ctx, 'fr', 30))))) ||
      (alterado(ctx, 'jugulares') && alterado(ctx, 'murmurio_unilateral') && !alterado(ctx, 'macicez') && !op(ctx, 'rx_torax', 'derrame') && op(ctx, 'inicio', 'subito'));
  }
  function derrame(ctx) { return !pneumotorax(ctx) && (op(ctx, 'rx_torax', 'derrame') || alterado(ctx, 'us_derrame') || (alterado(ctx, 'murmurio_unilateral') && alterado(ctx, 'macicez'))); }
  function alergico(ctx) { return sim(ctx, 'alergia_agora'); }
  function obstrucao(ctx) { return sim(ctx, 'estridor') || alterado(ctx, 'via_aerea') || sim(ctx, 'engasgo') || alergico(ctx); }
  function bronco(ctx) {
    if (congesto(ctx) || obstrucao(ctx) || pneumotorax(ctx) || infectado(ctx)) { return false; }
    if (alterado(ctx, 'ausculta_sibilos')) { return true; }
    // Grave e com diagnóstico conhecido: o tratamento não espera a ausculta.
    if (!normal(ctx, 'ausculta_sibilos') && algumDe(ctx, ['asma', 'dpoc']) && sim(ctx, 'chiado') && (op(ctx, 'fala', 'palavras') || op(ctx, 'fala', 'nao_fala') || spo2Grave(ctx))) { return true; }
    if (alterado(ctx, 'torax_silencioso')) { return algumDe(ctx, ['asma', 'dpoc']) || sim(ctx, 'chiado'); }
    // Chiado que já passou com a bombinha, em quem é asmático ou tem DPOC.
    return algumDe(ctx, ['asma', 'dpoc']) && sim(ctx, 'chiado') && sim(ctx, 'resposta_bombinha') && !op(ctx, 'inicio', 'subito');
  }
  function perfilDpoc(ctx) { return tem(ctx, 'dpoc') || (tem(ctx, 'tabagismo') && anos(ctx, 40) && !tem(ctx, 'asma')); }
  function asma(ctx) { return bronco(ctx) && !perfilDpoc(ctx) && (tem(ctx, 'asma') || (idade(ctx) !== null && !anos(ctx, 50))); }
  function dpoc(ctx) { return bronco(ctx) && perfilDpoc(ctx); }
  function chiadoNovo(ctx) { return bronco(ctx) && !perfilDpoc(ctx) && !tem(ctx, 'asma') && anos(ctx, 50); }
  // Cortes do MSF 2023: frase incompleta, FR acima de 30, FC acima de 120, SpO2 abaixo de 90%.
  function broncoGrave(ctx) { return bronco(ctx) && (esforcoGrave(ctx) || (!perfilDpoc(ctx) && acima(ctx, 'fc', 120)) || hipotenso(ctx)); }
  function broncoAmeaca(ctx) { return bronco(ctx) && (ameaca(ctx) || hipotenso(ctx)); }
  function trata(ctx) { return emAlgumMomento(ctx, function (m) { return bronco(m) || congesto(m) || (infectado(m) && alterado(m, 'ausculta_sibilos')); }); }
  function semResposta(ctx) { return trata(ctx) && nao(ctx, 'melhorou_tratamento'); }

  // CRB-65: CURB-65 sem ureia. Um ponto só pela idade, dos 65 aos 74, não muda a conduta (regra do app).
  function crb65(ctx) {
    var n = 0, fr = sv(ctx, 'fr'), pad = sv(ctx, 'pad');
    if (consciencia(ctx)) { n += 1; }
    if (fr !== null && fr >= 30) { n += 1; }
    if (hipotenso(ctx) || (pad !== null && pad <= 60)) { n += 1; }
    if (anos(ctx, 65)) { n += 1; }
    return n;
  }
  function crbPesa(ctx) { return crb65(ctx) - (anos(ctx, 65) && !anos(ctx, 75) ? 1 : 0); }
  function podeAtbCasa(ctx) { return crbPesa(ctx) === 0 && ['spo2', 'fr', 'pas', 'pad'].every(function (k) { return sv(ctx, k) !== null; }) && !abaixo(ctx, 'spo2', 92); }

  // ---------- Pulmão limpo ----------
  function pulmaoLimpo(ctx) { return normal(ctx, 'ausculta_sibilos') && normal(ctx, 'ausculta_crepitacao') && normal(ctx, 'murmurio_unilateral') && !alterado(ctx, 'torax_silencioso'); }
  function hiperglicemia(ctx) { return acima(ctx, 'hgt', 249); }
  function pedeCetona(ctx) { return hiperglicemia(ctx) || (algumDe(ctx, ['gliflozina', 'diabetes']) && (alterado(ctx, 'respiracao_funda') || (tem(ctx, 'gliflozina') && acima(ctx, 'fr', 22)))); }
  function cetoacidose(ctx) {
    if (op(ctx, 'cetona', 'negativa')) { return false; }
    return (op(ctx, 'cetona', 'positiva') && pedeCetona(ctx)) || (hiperglicemia(ctx) && (alterado(ctx, 'respiracao_funda') || consciencia(ctx) || (pulmaoLimpo(ctx) && acima(ctx, 'fr', 22))));
  }
  function acidose(ctx) {
    if (cetoacidose(ctx)) { return true; }
    return pulmaoLimpo(ctx) && alterado(ctx, 'respiracao_funda') && (algumDe(ctx, ['drc', 'dialise', 'diabetes', 'gliflozina']) || febreQ(ctx) || malPerfundido(ctx));
  }
  function anemia(ctx) { return alterado(ctx, 'mucosas_palidas') && (sim(ctx, 'sangramento') || pulmaoLimpo(ctx)); }
  function co(ctx) { return sim(ctx, 'fumaca_gas'); }

  // ---------- Embolia ----------
  function riscoTep(ctx) { return algumDe(ctx, ['tev_previo', 'imobilizacao_cirurgia', 'cancer_ativo', 'puerperio']) || gestante(ctx) || sim(ctx, 'operou_recente') || alterado(ctx, 'mmii') || alterado(ctx, 'us_vv_mmii') || sim(ctx, 'hemoptise'); }
  function ansiosoCalmo(ctx) {
    return sim(ctx, 'gatilho_ansiedade') && !riscoTep(ctx) && normal(ctx, 'mmii') && !sim(ctx, 'dor_respirar') && !sim(ctx, 'sincope') && sv(ctx, 'spo2') !== null && !abaixo(ctx, 'spo2', 95) && sv(ctx, 'fc') !== null && !acima(ctx, 'fc', 110) && !malPerfundido(ctx);
  }
  function outraCausa(ctx) {
    // Quem melhorou da crise ou da congestão não passa a ser embolia só porque o pulmão limpou.
    if (sim(ctx, 'melhorou_tratamento') && trata(ctx)) { return true; }
    return obstrucao(ctx) || pneumotorax(ctx) || congesto(ctx) || infectado(ctx) || derrame(ctx) || (virose(ctx) && !(riscoTep(ctx) && op(ctx, 'inicio', 'subito'))) || bronco(ctx) || acidose(ctx) || co(ctx) || arritmia(ctx) || (isquemia(ctx) && !riscoTep(ctx)) || (anemia(ctx) && !abaixo(ctx, 'spo2', 95)) || ansiosoCalmo(ctx);
  }
  // "Nenhuma outra causa" é julgamento: aqui, pulmão limpo + risco + nenhuma outra causa (regra do app).
  function wells(ctx) {
    var n = 0, itens = [];
    function soma(cond, p, t) { if (cond) { n += p; itens.push(t); } }
    soma(alterado(ctx, 'mmii') || alterado(ctx, 'us_vv_mmii'), 3, 'sinal de trombose na perna');
    soma(pulmaoLimpo(ctx) && !outraCausa(ctx) && (riscoTep(ctx) || (tem(ctx, 'estrogenio') && (op(ctx, 'inicio', 'subito') || abaixo(ctx, 'spo2', 95))) || (acima(ctx, 'fc', 100) && abaixo(ctx, 'spo2', 95))), 3, 'nenhuma outra causa explica melhor');
    soma(tem(ctx, 'tev_previo'), 1.5, 'trombose prévia');
    soma(acima(ctx, 'fc', 100), 1.5, 'FC acima de 100');
    soma(tem(ctx, 'imobilizacao_cirurgia') || sim(ctx, 'operou_recente'), 1.5, 'imobilização ou cirurgia');
    soma(sim(ctx, 'hemoptise'), 1, 'hemoptise');
    soma(tem(ctx, 'cancer_ativo'), 1, 'câncer ativo');
    return { pontos: n, itens: itens };
  }
  function perc(ctx) {
    var i = idade(ctx), fc = sv(ctx, 'fc'), s = sv(ctx, 'spo2');
    return !gestante(ctx) && wells(ctx).pontos < 2 && i !== null && i < 50 && fc !== null && fc < 100 && s !== null && s >= 95 && normal(ctx, 'mmii') && !sim(ctx, 'hemoptise') &&
      !algumDe(ctx, ['betabloqueador', 'puerperio', 'imobilizacao_cirurgia', 'tev_previo', 'estrogenio']);
  }
  function tepApp(ctx) { return pulmaoLimpo(ctx) && !outraCausa(ctx) && riscoTep(ctx) && op(ctx, 'inicio', 'subito') && (abaixo(ctx, 'spo2', 95) || acima(ctx, 'fc', 100) || sim(ctx, 'sincope')); }
  function tep(ctx) {
    if (pneumotorax(ctx) || obstrucao(ctx) || sim(ctx, 'dor_rasga') || co(ctx) || edema(ctx)) { return false; }
    return wells(ctx).pontos > 4 || alterado(ctx, 'us_vv_mmii') || tepApp(ctx);
  }
  // Com estrogênio e pulso de 100 ou mais, ansiedade não basta: observar até o pulso baixar (regra do app).
  function tepAberto(ctx) {
    if (tep(ctx) || !pulmaoLimpo(ctx)) { return false; }
    // Com PERC positivo e início súbito, a ansiedade não encerra a dúvida (regra do app).
    if (tem(ctx, 'estrogenio') && ansiosoCalmo(ctx) && (acima(ctx, 'fc', 99) || tem(ctx, 'betabloqueador') || op(ctx, 'inicio', 'subito'))) { return true; }
    return !outraCausa(ctx) && (wells(ctx).pontos >= 2 || (op(ctx, 'inicio', 'subito') && !perc(ctx)) || (tem(ctx, 'estrogenio') && acima(ctx, 'fc', 99)));
  }

  // ---------- Quem precisa de troponina e segundo ECG: falta de ar sem explicação em quem pode infartar sem dor ----------
  function pedeTropo(ctx) {
    if (respondida(ctx, 'troponina') && op(ctx, 'troponina', 'positiva')) { return true; }
    if (obstrucao(ctx) || pneumotorax(ctx) || infectado(ctx) || virose(ctx) || derrame(ctx) || bronco(ctx) || tep(ctx) || acidose(ctx) || co(ctx) || arritmia(ctx)) { return false; }
    // Insuficiência cardíaca conhecida, congesta e sem dor: o ECG basta para começar (regra do app).
    if ((congesto(ctx) || (alterado(ctx, 'edema_mmii') && sim(ctx, 'inchaco_pernas'))) && tem(ctx, 'insuf_cardiaca') && !sim(ctx, 'dor_toracica')) { return false; }
    return ecgLido(ctx) && (riscoCor(ctx) || (anos(ctx, 45) && algumDe(ctx, ['has', 'tabagismo'])) || (sim(ctx, 'dor_toracica') && anos(ctx, 40)) || congesto(ctx));
  }
  function vaiAntitrombotico(ctx) { return isquemia(ctx) || tep(ctx); }
  function graveFechado(ctx) { return obstrucao(ctx) || pneumotorax(ctx) || edema(ctx) || tep(ctx) || isquemia(ctx) || arritmia(ctx) || acidose(ctx) || co(ctx); }

  // ---------- Hipóteses ----------
  function hip(id, nome, cid, gravidade, resumo, mecanismo, aFavor, contra, enganos) {
    return { id: id, nome: nome, cid: cid, gravidade: gravidade, resumo: resumo, mecanismo: mecanismo, aFavor: aFavor, contra: contra, enganos: enganos };
  }
  var HIPOTESES = [
    hip('obstrucao_alta', 'Obstrução da via aérea (corpo estranho ou edema)', 'T17.9 (edema de laringe: J38.4)', 'grave', 'O ar não passa pela garganta ou pela traqueia. O barulho é na entrada, não no pulmão.',
      'O fluxo é pior quanto mais estreito o tubo, e um pequeno inchaço já fecha muito. Na inspiração, o trecho mole do pescoço é sugado para dentro: por isso o estridor aparece ao puxar o ar.',
      ['Barulho agudo ao puxar o ar', 'Engasgo antes', 'Voz abafada, baba', 'Placas ou inchaço no rosto'], ['Barulho só ao soltar o ar', 'Início em dias'], 'Asma. O chiado da asma é difuso e ao expirar; o de um corpo estranho no brônquio fica de um lado só.'),
    hip('pneumotorax', 'Pneumotórax', 'J93.9 (hipertensivo: J93.0)', 'grave', 'Ar fora do pulmão. Jovem alto e magro, ou doente pulmonar.',
      'Uma bolha rompe e o ar entra na pleura. O pulmão, que é elástico, murcha. Se o ar entra e não sai, a pressão dobra as veias do tórax e o coração para de encher.',
      ['Começo súbito', 'Dor de um lado', 'Murmúrio abolido e som de tambor'], ['Murmúrio igual dos dois lados', 'Pleura que desliza ao ultrassom'], 'Crise de asma ou DPOC que não melhora com a bombinha.'),
    hip('edema_pulmao', 'Edema agudo de pulmão', 'J81 (insuficiência cardíaca: I50.1)', 'grave', 'Água no alvéolo, por pressão alta atrás do coração. Melhora em minutos se tratado certo.',
      'O coração esquerdo não esvazia e a pressão volta para o pulmão. O líquido sai do capilar para o alvéolo. No hipertensivo, o problema é a artéria fechada na frente: sobra resistência, nem sempre sobra água.',
      ['Não consegue deitar', 'Crepitação dos dois lados', 'Pressão muito alta', 'Coração doente'], ['Febre com crepitação de um lado', 'Pulmão limpo'], 'Asma no idoso: a parede do brônquio também incha e chia.'),
    hip('tep', 'Embolia pulmonar', 'I26.9', 'grave', 'Coágulo que saiu da perna e parou no pulmão.',
      'O ar chega ao pulmão, mas o sangue não: falta oxigênio com ausculta limpa. O ventrículo direito empurra contra um cano fechado e se dilata.',
      ['Falta de ar súbita com pulmão limpo', 'Parto, cirurgia, imobilização, câncer ou trombose prévia', 'Perna inchada', 'FC acima de 100'], ['Febre com secreção', 'Saturação e pulso normais em jovem sem risco'], 'Ansiedade, pneumonia e infarto. Betabloqueador esconde a taquicardia.'),
    hip('sca_equivalente', 'Infarto que se apresenta com falta de ar', 'I21.9 (angina instável: I20.0)', 'grave', 'O coração sofre e o aviso não é dor. Comum em diabético, idoso e mulher.',
      'Sem sangue, o músculo endurece e não relaxa. A pressão sobe atrás dele e o pulmão sente. No diabético, o nervo que levaria a dor está doente.',
      ['Diabetes, idade ou doença coronária', 'Náusea, suor ou cansaço junto', 'ECG com isquemia', 'Pulmão limpo ou com pouca crepitação'], ['Dois ECG iguais e troponina negativa', 'Febre com tosse em jovem'], 'Embolia, que também inverte a onda T nas derivações da frente. Ansiedade e fraqueza do idoso.'),
    hip('arritmia', 'Arritmia', 'I49.9 (fibrilação atrial: I48)', 'grave', 'O coração corre ou bate devagar demais para bombear.',
      'Muito rápido, não dá tempo de encher. Muito lento, falta batimento. Nos dois casos sai pouco sangue e a pressão volta para o pulmão.',
      ['Palpitação de começo súbito', 'ECG com ritmo novo', 'Desmaio'], ['Taquicardia sinusal por febre, dor ou salbutamol'], 'Ansiedade. E o contrário: hipoxemia, embolia e infarto causam arritmia.'),
    hip('acidose', 'Acidose (cetoacidose, renal ou sepse)', 'E87.2 (cetoacidose: E10.1 ou E11.1)', 'grave', 'O pulmão está bom. Ele respira fundo para jogar ácido fora.',
      'O gás carbônico é um ácido que sai pelo ar. Quando sobra ácido no sangue, o cérebro manda respirar fundo e rápido para compensar. É esforço de compensação, não de falta de ar.',
      ['Respiração funda e regular, com pulmão limpo', 'Glicemia de 250 ou mais', 'Doença renal ou diálise perdida', 'Febre com má perfusão'], ['Chiado ou crepitação', 'Glicemia e rim normais'], 'Ansiedade. Antes de chamar de nervoso quem respira fundo, meça a glicemia.'),
    hip('intoxicacao_co', 'Intoxicação por monóxido de carbono', 'T58', 'grave', 'Fumaça, gás de aquecedor ou braseiro em lugar fechado. A saturação engana.',
      'O monóxido gruda na hemoglobina muito mais que o oxigênio e ocupa o lugar dele. O oxímetro não distingue os dois e mostra número normal.',
      ['Exposição a fumaça ou gás', 'Dor de cabeça, tontura', 'Outras pessoas da casa com o mesmo'], ['Sem exposição'], 'Virose e enxaqueca: a família toda com dor de cabeça no frio.'),
    hip('ic_descompensada', 'Insuficiência cardíaca descompensada', 'I50.0', 'moderada', 'Água acumulada em dias, sem edema agudo.',
      'O coração fraco faz o rim guardar sal e água. Em pé, a água fica na perna; deitado, ela volta para o peito, e ele acorda sem ar.',
      ['Piora ao deitar', 'Pernas inchadas', 'Jugular cheia', 'Parou o remédio'], ['Chiado em asmático jovem', 'Febre com catarro'], 'DPOC, pneumonia, anemia e doença renal, que também incham ou cansam.'),
    hip('pneumonia', 'Pneumonia', 'J18.9', 'moderada', 'Febre, tosse e um lado que crepita.',
      'O alvéolo se enche de secreção. O sangue passa por ali e não pega oxigênio. Quando chega à pleura, cada respiração dói.',
      ['Febre com tosse', 'Crepitação de um lado', 'Catarro purulento'], ['Crepitação dos dois lados com pernas inchadas', 'Ausculta limpa'], 'Embolia com infarto pulmonar e congestão. No idoso, a febre pode faltar.'),
    hip('dpoc_exacerbada', 'DPOC exacerbada', 'J44.1', 'moderada', 'O pulmão que já era doente piorou, quase sempre por infecção.',
      'O brônquio perdeu sustentação e fecha ao expirar. O ar fica preso, o diafragma achata e o músculo cansa. Parte dos doentes retém gás carbônico, e oxigênio demais piora isso.',
      ['Diagnóstico prévio ou muito cigarro', 'Mais tosse e catarro', 'Chiado difuso'], ['Um lado mudo', 'Pernas inchadas e jugular cheia'], 'Insuficiência cardíaca, embolia, pneumotórax e pneumonia: todas pioram o DPOC.'),
    hip('crise_asma', 'Crise de asma', 'J45.9 (estado de mal asmático: J46)', 'moderada', 'O brônquio fechou. Quase sempre abre com inalação e corticoide.',
      'O músculo do brônquio aperta, a parede incha e o muco entope. O ar entra e não sai. Se quase não há fluxo, o chiado some: silêncio é piora.',
      ['Asma conhecida', 'Chiado difuso ao expirar', 'Melhora com a bombinha'], ['Primeiro chiado depois dos 50', 'Estridor', 'Pernas inchadas'], 'Edema de pulmão no idoso, corpo estranho e anafilaxia.'),
    hip('derrame_pleural', 'Derrame pleural', 'J90', 'moderada', 'Líquido em volta do pulmão. Falta saber de onde veio.',
      'O líquido ocupa o espaço e comprime o pulmão. Também empurra o diafragma, que perde força. Pode vir de infecção, câncer, coração ou embolia.',
      ['Base muda e com som surdo', 'Piora em semanas', 'Câncer ou pneumonia recente'], ['Som de tambor', 'Murmúrio igual dos dois lados'], 'Consolidação e diafragma alto. O ultrassom separa.'),
    hip('anemia', 'Anemia', 'D64.9 (por perda aguda: D62)', 'moderada', 'O pulmão pega oxigênio, mas falta quem carregue.',
      'A hemoglobina leva o oxigênio. Com pouca, o coração compensa batendo mais. A saturação fica normal, porque a pouca hemoglobina que existe está cheia.',
      ['Mucosa pálida', 'Sangramento ou fezes pretas', 'Cansaço de semanas', 'Saturação normal'], ['Mucosa corada', 'Saturação baixa'], 'Insuficiência cardíaca e ansiedade. A anemia também descompensa o coração doente.'),
    hip('virose_respiratoria', 'Gripe, covid ou outra virose respiratória', 'J11.1 (influenza confirmada: J10.1; covid: U07.1)', 'leve', 'Febre e tosse, com pulmão e saturação normais. Casa, com retorno explicado.',
      'O vírus inflama nariz, garganta e brônquio. A falta de ar aqui é febre, nariz entupido e cansaço. Se a saturação cai, o alvéolo entrou, e muda tudo.',
      ['Febre com tosse', 'Dor no corpo', 'Contato doente'], ['SpO2 de 94% ou menos', 'Crepitação de um lado'], 'Pneumonia no começo e embolia. Por isso a saturação decide.'),
    hip('ansiedade', 'Crise de ansiedade ou pânico', 'F41.0 (não especificada: F41.9)', 'leve', 'Falta de ar real, com pulmão e coração saudáveis. Só fecha depois de afastar o resto.',
      'A adrenalina acelera a respiração. Respirar demais tira gás carbônico: a mão formiga, a cabeça roda e dá a sensação de que o ar não completa.',
      ['Gatilho ou crises iguais', 'Formigamento nas mãos e na boca', 'Saturação e pulmão normais'], ['Saturação baixa', 'Primeira crise depois dos 40', 'Pós-parto ou pós-operatório'], 'Embolia, acidose, anemia e arritmia. As quatro têm pulmão limpo.'),
    hip('inespecifica', 'Dispneia de baixo risco, sem causa definida', 'R06.0', 'leve', 'O que é grave ficou longe. Casa, com retorno e consulta marcada.',
      'Falta de ar é uma sensação, e nem toda aparece no exame de um dia. O trabalho aqui foi afastar o que mata.',
      ['SpO2 de 94% ou mais', 'Exame normal', 'Embolia e coração afastados'], ['Qualquer sinal de alarme', 'Piora ao esforço que progride'], 'Embolia pequena, anemia e insuficiência cardíaca no começo.')
  ];

  // ---------- Contexto ----------
  function ctxItem(id, grupo, rotulo, porque, efeitos) { return { id: id, grupo: grupo, rotulo: rotulo, porque: porque, efeitos: efeitos || {} }; }
  var CONTEXTO = [
    ctxItem('asma', 'comorbidade', 'Asma', 'O brônquio já é sensível. Mas asmático também tem embolia e pneumotórax.', { crise_asma: 2 }),
    ctxItem('uti_por_asma', 'evento', 'Já foi intubado ou à UTI por asma', 'É o que mais avisa risco de morrer de asma. Observe por mais tempo e trate mais cedo.', { crise_asma: 1 }),
    ctxItem('dpoc', 'comorbidade', 'DPOC', 'Muda o alvo de oxigênio: 88 a 92%.', { dpoc_exacerbada: 2, pneumotorax: 1 }),
    ctxItem('oxigenio_casa', 'comorbidade', 'Usa oxigênio em casa', 'A saturação de base já é baixa. Pergunte qual é a dele.', { dpoc_exacerbada: 1 }),
    ctxItem('insuf_cardiaca', 'comorbidade', 'Insuficiência cardíaca', 'Sal, remédio esquecido, infecção ou arritmia bastam para descompensar.', { ic_descompensada: 2, edema_pulmao: 2 }),
    ctxItem('cardiopatia', 'comorbidade', 'Infarto, stent ou outra doença do coração', 'Músculo com cicatriz falha mais fácil, e quem já teve placa tem outras.', { sca_equivalente: 1, edema_pulmao: 1, ic_descompensada: 1 }),
    ctxItem('has', 'comorbidade', 'Hipertensão', 'Engrossa o coração, que passa a relaxar mal. Um pico de pressão pode encher o pulmão.', { edema_pulmao: 1 }),
    ctxItem('diabetes', 'comorbidade', 'Diabetes', 'Apaga a dor do infarto e pode dar cetoacidose. Glicemia e ECG para todos.', { sca_equivalente: 1, acidose: 1 }),
    ctxItem('drc', 'comorbidade', 'Doença renal crônica', 'Acumula água e ácido, dá anemia e muda a dose de vários remédios.', { ic_descompensada: 1, acidose: 1, anemia: 1 }),
    ctxItem('dialise', 'comorbidade', 'Faz diálise', 'Perdeu sessão? Pode ser água, ácido ou potássio alto. O ECG mostra o potássio.', { edema_pulmao: 1, acidose: 1 }),
    ctxItem('tabagismo', 'comorbidade', 'Tabagismo', 'Muito cigarro com chiado depois dos 40 é DPOC até prova em contrário, mesmo sem diagnóstico.', { dpoc_exacerbada: 1 }),
    ctxItem('tev_previo', 'evento', 'Trombose ou embolia prévia', 'Quem já fez coágulo faz outro com mais facilidade.', { tep: 2 }),
    ctxItem('cancer_ativo', 'comorbidade', 'Câncer ativo', 'Ativa a coagulação e pode encher a pleura de líquido.', { tep: 1, derrame_pleural: 1 }),
    ctxItem('imobilizacao_cirurgia', 'evento', 'Acamado ou operado em 4 semanas', 'A panturrilha parada não bombeia. O sangue estaciona na veia e coagula.', { tep: 2 }),
    ctxItem('puerperio', 'evento', 'Parto nas últimas 6 semanas', 'O sangue coagula mais. E existe insuficiência cardíaca do pós-parto. Falta de ar aqui não é cansaço até prova em contrário.', { tep: 2, ic_descompensada: 1 }),
    ctxItem('imunossupressao', 'comorbidade', 'Imunossupressão', 'Infecta com pouca febre e piora rápido.', { pneumonia: 1 }),
    ctxItem('avc_previo', 'evento', 'AVC prévio', 'Engole mal e aspira. Também indica placa em outras artérias.', { pneumonia: 1 }),
    ctxItem('vacina_gripe', 'evento', 'Vacinado contra gripe neste ano', 'Diminui a gravidade, mas não exclui gripe nem dispensa oseltamivir em quem tem risco.', {}),
    ctxItem('estrogenio', 'remedio', 'Anticoncepcional ou reposição', 'O estrogênio faz o fígado produzir mais fator de coagulação.', { tep: 1 }),
    ctxItem('anticoagulante', 'remedio', 'Anticoagulante', 'Embolia fica menos provável se toma direito. Anemia por sangramento, mais.', { anemia: 1 }),
    ctxItem('betabloqueador', 'remedio', 'Betabloqueador', 'Segura o pulso: FC normal não afasta embolia nem choque. Também atrapalha o salbutamol.', {}),
    ctxItem('gliflozina', 'remedio', 'Gliflozina', 'Dapagliflozina e empagliflozina podem dar cetoacidose com glicemia pouco alta: peça cetona.', { acidose: 1 }),
    ctxItem('furosemida_uso', 'remedio', 'Usa furosemida em casa', 'O rim já se acostumou. A dose na veia parte da dose que ele toma.', { ic_descompensada: 1 }),
    ctxItem('corticoide_cronico', 'remedio', 'Corticoide há semanas', 'Esconde febre, e a suprarrenal não responde ao estresse. Não pode parar de repente.', { pneumonia: 1 }),
    ctxItem('glaucoma', 'comorbidade', 'Glaucoma', 'O ipratrópio que escapa da máscara pode subir a pressão do olho. Use bocal ou máscara bem vedada.', {}),
    ctxItem('prostata', 'comorbidade', 'Próstata aumentada', 'Ipratrópio pode prender a urina. Pergunte se urinou.', {}),
    ctxItem('sildenafila', 'remedio', 'Remédio para ereção (últimas 48 h)', 'Com nitrato, os dois abrem os vasos pelo mesmo caminho e a pressão despenca.', {}),
    ctxItem('alergia_aas', 'evento', 'Alergia a AAS ou anti-inflamatório', 'Em parte dos asmáticos, o anti-inflamatório fecha o brônquio.', {}),
    ctxItem('alergia_conhecida', 'evento', 'Alergia a outro remédio', 'Confira o nome antes de cada dose.', {})
  ];

  // ---------- Perguntas ----------
  function resp(r) { return { texto: r[0], efeitos: r[1] || {}, soap: r[2] }; }
  function pergunta(id, texto, essencial, porque, s, n, se) {
    var p = { id: id, texto: texto, essencial: essencial, porque: porque, sim: resp(s), nao: resp(n) };
    if (se) { p.se = se; }
    return p;
  }
  function escolha(id, texto, essencial, porque, opcoes, se) {
    var p = { id: id, texto: texto, essencial: essencial, porque: porque, opcoes: opcoes.map(function (o) { return { id: o[0], rotulo: o[1], texto: o[2], efeitos: o[3] || {}, soap: o[4] }; }) };
    if (se) { p.se = se; }
    return p;
  }
  function coracaoPossivel(ctx) { return anos(ctx, 45) || gestante(ctx) || algumDe(ctx, ['insuf_cardiaca', 'cardiopatia', 'has', 'diabetes', 'drc', 'dialise', 'puerperio']) || sim(ctx, 'inchaco_pernas') || op(ctx, 'inicio', 'semanas') || acima(ctx, 'pas', 159); }
  function broncoConhecido(ctx) { return algumDe(ctx, ['asma', 'dpoc']) || sim(ctx, 'chiado'); }
  function gripeClara(ctx) { return febreQ(ctx) && sim(ctx, 'tosse_secrecao'); }
  var PERGUNTAS = [
    escolha('fala', 'Como ele fala com você?', true, 'Falar gasta ar. Quem precisa parar no meio da frase já usa toda a reserva para respirar. É o sinal de gravidade mais rápido que existe.', [
      ['frases', 'Frases inteiras', 'Há reserva. Dá tempo de perguntar com calma.', {}, 'Fala frases completas.'],
      ['palavras', 'Só palavras soltas', 'É grave. Sente, monitore, dê oxigênio se a saturação pedir e trate enquanto pergunta.', { inespecifica: -3, ansiedade: -1, virose_respiratoria: -1 }, 'Fala entrecortada, por palavras.'],
      ['nao_fala', 'Não consegue falar', 'Risco de parar agora. Garganta livre? Se está, ventile e chame a transferência.', { inespecifica: -3, ansiedade: -3, virose_respiratoria: -3 }, 'Incapaz de falar pela dispneia.']]),
    pergunta('estridor', 'Faz barulho agudo ao puxar o ar?', true, 'Barulho ao puxar o ar vem da garganta ou da traqueia. Ao soltar o ar, vem do brônquio. Escute sem o estetoscópio.',
      ['A via aérea está estreita. Não deite, não examine a garganta à força e chame ajuda.', { obstrucao_alta: 3, crise_asma: -2, inespecifica: -3 }, 'Estridor inspiratório.'], ['Obstrução alta desce.', { obstrucao_alta: -2 }, 'Sem estridor.']),
    pergunta('alergia_agora', 'Surgiu placa ou inchaço no rosto junto?', true, 'Pele e pulmão ao mesmo tempo é anafilaxia: o mesmo mediador abre os vasos e fecha o brônquio.',
      ['Adrenalina no músculo da coxa agora e abra o capítulo de reação alérgica. Bombinha sozinha não trata.', { obstrucao_alta: 3, inespecifica: -3 }, 'Urticária ou edema de face concomitante.'], ['Anafilaxia fica menos provável.', {}, 'Nega placas e edema de face.'],
      function (ctx) { return !op(ctx, 'inicio', 'dias') && !op(ctx, 'inicio', 'semanas'); }),
    escolha('inicio', 'Quando a falta de ar começou?', true, 'O tempo conta a causa. O que entope ou rompe é em segundos. O brônquio fecha em horas. Infecção leva dias. Líquido e anemia, semanas.', [
      ['subito', 'De repente, em minutos', 'Sobem embolia, pneumotórax, corpo estranho, arritmia e edema agudo.', { tep: 2, pneumotorax: 2, obstrucao_alta: 1, edema_pulmao: 1, arritmia: 1, pneumonia: -1 }, 'Dispneia de início súbito.'],
      ['horas', 'Em horas', 'É o ritmo da asma, do DPOC e do edema agudo.', { crise_asma: 1, dpoc_exacerbada: 1, edema_pulmao: 1, acidose: 1 }, 'Dispneia com início há horas.'],
      ['dias', 'Em dias', 'Sobem infecção e coração que vai enchendo.', { pneumonia: 1, virose_respiratoria: 1, ic_descompensada: 1, dpoc_exacerbada: 1, pneumotorax: -1 }, 'Dispneia progressiva há dias.'],
      ['semanas', 'Em semanas', 'Sobem insuficiência cardíaca, anemia e derrame. Tuberculose e câncer também cabem.', { ic_descompensada: 2, anemia: 2, derrame_pleural: 2, crise_asma: -1, pneumotorax: -2, virose_respiratoria: -2 }, 'Dispneia progressiva há semanas.']]),
    pergunta('engasgo', 'Engasgou antes de faltar o ar?', true, 'O objeto pode parar na garganta ou descer para um brônquio, quase sempre o direito, que é mais reto. Idoso e quem teve AVC engasgam sem contar.',
      ['Se não tosse nem fala: manobras de desengasgo já. Se fala: não provoque, deixe tossir e transfira.', { obstrucao_alta: 3, inespecifica: -3 }, 'Engasgo precedendo a dispneia.'], ['Corpo estranho desce.', { obstrucao_alta: -1 }, 'Nega engasgo.'],
      function (ctx) { return op(ctx, 'inicio', 'subito') || sim(ctx, 'estridor') || op(ctx, 'fala', 'nao_fala') || alterado(ctx, 'via_aerea') || alterado(ctx, 'sibilo_unilateral') || (op(ctx, 'inicio', 'horas') && (tem(ctx, 'avc_previo') || anos(ctx, 75))); }),
    pergunta('chiado', 'O peito está chiando?', true, 'Chiado é ar passando por brônquio estreito. Ele pode estar apertado, inchado de água ou tapado.',
      ['Sobem asma e DPOC. Depois dos 50, sem história de asma, pense primeiro no coração.', { crise_asma: 2, dpoc_exacerbada: 2 }, 'Refere sibilância.'], ['Asma e DPOC descem, se o tórax não estiver silencioso.', { crise_asma: -1, dpoc_exacerbada: -1 }, 'Nega sibilância.']),
    pergunta('resposta_bombinha', 'A bombinha de casa aliviou?', true, 'Se o brônquio abre com o remédio, o músculo era o problema. Se não abre, ou a crise é forte, ou não é o brônquio.',
      ['A favor de asma ou DPOC, e de crise que responde.', { crise_asma: 1, dpoc_exacerbada: 1 }, 'Alívio com broncodilatador domiciliar.'], ['Pode ser crise forte, técnica errada, ou outra doença. Compare os dois pulmões.', {}, 'Sem alívio com broncodilatador domiciliar, ou não utilizado.'], function (ctx) { return algumDe(ctx, ['asma', 'dpoc']); }),
    pergunta('dor_toracica', 'Tem dor no peito?', true, 'A dor diz qual estrutura sofre. Aperto é coração; pontada ao respirar é pleura.',
      ['ECG agora. Se for aperto, abra também o capítulo de dor torácica.', { sca_equivalente: 2, tep: 1, pneumotorax: 1 }, 'Refere dor torácica.'], ['Não afasta infarto no diabético nem no idoso.', {}, 'Nega dor torácica.']),
    pergunta('dor_rasga', 'A dor rasga ou vai para as costas?', true, 'A aorta que rasga pode dar falta de ar. Anticoagulante nela é desastre.',
      ['Sem AAS e sem enoxaparina. Abra o capítulo de dor torácica e compare os dois braços.', { inespecifica: -3 }, 'Dor com irradiação para o dorso ou sensação de rasgo.'], ['Uma barreira a menos para o tratamento.', {}, 'Dor sem característica de dissecção.'], function (ctx) { return sim(ctx, 'dor_toracica') && (op(ctx, 'inicio', 'subito') || vaiAntitrombotico(ctx)); }),
    pergunta('dor_respirar', 'Dói ao respirar fundo?', true, 'A pleura tem nervo; o pulmão, não. Se dói ao respirar, a doença encostou na superfície.',
      ['Sobem embolia, pneumotórax e pneumonia.', { tep: 1, pneumotorax: 1, pneumonia: 1, ansiedade: -1 }, 'Dor ventilatório-dependente.'], ['Causa de pleura desce um pouco.', {}, 'Nega dor ao respirar.'], function (ctx) { return !op(ctx, 'fala', 'nao_fala'); }),
    pergunta('tosse_secrecao', 'Está com tosse?', true, 'A tosse nasce no brônquio irritado: por vírus, catarro, ácido ou água.',
      ['Sobem infecção, asma e DPOC. A tosse seca que só vem deitado é do coração.', { pneumonia: 1, virose_respiratoria: 1, dpoc_exacerbada: 1 }, 'Refere tosse.'], ['Infecção desce, menos no idoso.', { pneumonia: -1, virose_respiratoria: -2, dpoc_exacerbada: -1 }, 'Nega tosse.']),
    pergunta('secrecao_purulenta', 'O catarro ficou amarelo ou verde?', true, 'A cor vem das células de defesa. No DPOC, a mudança de cor é o que mais apoia antibiótico. Na bronquite comum, não.',
      ['Sobe infecção por bactéria, sobretudo no DPOC.', { pneumonia: 2, dpoc_exacerbada: 1 }, 'Expectoração purulenta.'], ['Antibiótico fica menos necessário.', {}, 'Sem expectoração purulenta.'], function (ctx) { return sim(ctx, 'tosse_secrecao'); }),
    pergunta('febre', 'Teve febre?', true, 'Febre é defesa contra infecção. Pode faltar no idoso, no imunossuprimido e em quem usa corticoide.',
      ['Sobem pneumonia e virose. Febre com respiração funda e pele fria: sepse.', { pneumonia: 2, virose_respiratoria: 2, ansiedade: -2, edema_pulmao: -1 }, 'Refere febre.'], ['Infecção desce, menos no idoso.', { pneumonia: -1, virose_respiratoria: -1 }, 'Nega febre.']),
    pergunta('contato_gripe', 'Alguém perto está gripado?', true, 'O vírus passa por gotícula e toque. Em época de gripe, contato mais febre mais tosse já basta para tratar quem tem risco, sem teste.',
      ['Sobe virose.', { virose_respiratoria: 2 }, 'Contato com pessoa com sintomas gripais.'], ['Não afasta: muita gente transmite antes de saber.', {}, 'Nega contato com sintomático respiratório.'], function (ctx) { return febreQ(ctx) || (sim(ctx, 'tosse_secrecao') && !broncoConhecido(ctx)); }),
    pergunta('piora_deitado', 'Piora quando deita?', true, 'Deitado, o sangue das pernas volta para o peito. Coração fraco não dá conta e o pulmão encharca.',
      ['Sobe coração. Também acontece com barriga grande, DPOC e asma à noite.', { edema_pulmao: 2, ic_descompensada: 3 }, 'Refere ortopneia.'], ['Congestão desce.', { edema_pulmao: -1, ic_descompensada: -1 }, 'Nega ortopneia.'], coracaoPossivel),
    pergunta('acorda_noite', 'Acorda à noite sem ar?', true, 'Horas deitado reabsorvem o inchaço das pernas. O volume sobe e o pulmão enche de madrugada.',
      ['Sobe insuficiência cardíaca. Na asma, também é comum, com chiado.', { ic_descompensada: 2, edema_pulmao: 1, crise_asma: 1 }, 'Refere dispneia paroxística noturna.'], ['Certo.', {}, 'Nega dispneia paroxística noturna.'], function (ctx) { return coracaoPossivel(ctx) && !op(ctx, 'inicio', 'subito'); }),
    pergunta('inchaco_pernas', 'As duas pernas estão inchando?', true, 'Duas pernas é água sobrando: coração, rim ou fígado. Uma perna só é trombose até prova em contrário.',
      ['Sobe insuficiência cardíaca. Aperte a canela no exame.', { ic_descompensada: 2, edema_pulmao: 1 }, 'Refere edema bilateral de membros inferiores.'], ['Certo. No exame, compare as duas panturrilhas.', {}, 'Nega edema bilateral de membros inferiores.'], function (ctx) { return anos(ctx, 45) || gestante(ctx) || algumDe(ctx, ['insuf_cardiaca', 'cardiopatia', 'has', 'diabetes', 'drc', 'dialise', 'puerperio']) || op(ctx, 'inicio', 'semanas'); }),
    pergunta('parou_remedio', 'Parou algum remédio de uso contínuo?', true, 'É a causa mais fácil de corrigir: diurético, anti-hipertensivo ou bombinha que acabou.',
      ['Achou o gatilho. A alta precisa resolver isso.', { ic_descompensada: 1, edema_pulmao: 1, crise_asma: 1 }, 'Suspensão recente de medicação de uso contínuo.'], ['Procure outro gatilho: sal, infecção, arritmia, isquemia.', {}, 'Nega suspensão recente de medicação de uso contínuo.'], function (ctx) { return algumDe(ctx, ['insuf_cardiaca', 'cardiopatia', 'has', 'asma', 'dpoc']); }),
    pergunta('hemoptise', 'Escarrou sangue?', true, 'Pode ser o pulmão que perdeu circulação na embolia, uma pneumonia, tuberculose ou câncer.',
      ['Soma no Wells e tira o PERC de jogo. Raio X e investigação.', { tep: 2, pneumonia: 1, inespecifica: -3, ansiedade: -3 }, 'Refere hemoptise.'], ['Certo.', {}, 'Nega hemoptise.'], function (ctx) { return sim(ctx, 'dor_respirar') || (op(ctx, 'inicio', 'subito') && !broncoConhecido(ctx)) || (sim(ctx, 'tosse_secrecao') && (!broncoConhecido(ctx) || anos(ctx, 40))); }),
    pergunta('sincope', 'Desmaiou ou quase desmaiou?', true, 'O cérebro ficou sem sangue por instantes: embolia grande, arritmia, infarto ou sangramento.',
      ['Não vai para casa hoje.', { tep: 2, arritmia: 2, sca_equivalente: 1, inespecifica: -3, ansiedade: -1 }, 'Refere síncope ou pré-síncope.'], ['Descem as causas que derrubam a circulação.', {}, 'Nega síncope.'], function (ctx) { return !gripeClara(ctx) || op(ctx, 'inicio', 'subito'); }),
    pergunta('palpitacao', 'Sentiu o coração disparar?', false, 'Começo e fim de repente, como um interruptor, falam de arritmia. Subida gradual é febre, medo, anemia ou salbutamol.',
      ['Faça o ECG enquanto ele sente.', { arritmia: 2, ansiedade: 1, anemia: 1 }, 'Refere palpitações.'], ['Arritmia desce.', { arritmia: -1 }, 'Nega palpitações.']),
    pergunta('sangramento', 'Teve sangramento recente?', true, 'Pergunte também de fezes pretas e menstruação volumosa. Menos hemoglobina, menos oxigênio entregue, com saturação normal.',
      ['Sobe anemia. Olhe a conjuntiva. E AAS ou enoxaparina não entram sem falar com a referência.', { anemia: 3 }, 'Refere sangramento recente.'], ['Anemia aguda desce. E é uma barreira a menos para anticoagulante.', { anemia: -1 }, 'Nega sangramento recente.'], function (ctx) { return (!gripeClara(ctx) && !(broncoConhecido(ctx) && !anos(ctx, 50))) || vaiAntitrombotico(ctx) || alterado(ctx, 'mucosas_palidas'); }),
    pergunta('fumaca_gas', 'Respirou fumaça ou gás em lugar fechado?', true, 'Incêndio, braseiro, aquecedor no banheiro, motor ligado na garagem. O oxímetro lê o monóxido como se fosse oxigênio.',
      ['Oxigênio a 100% agora, mesmo com saturação normal. Pergunte de quem mais estava lá.', { intoxicacao_co: 3, inespecifica: -3 }, 'Exposição a fumaça ou gás em ambiente fechado.'], ['Intoxicação fica improvável.', { intoxicacao_co: -3 }, 'Nega exposição a fumaça ou gás.'], function (ctx) { return !gripeClara(ctx) && !(broncoConhecido(ctx) && op(ctx, 'inicio', 'dias')); }),
    pergunta('fraqueza', 'Está com fraqueza nova nos braços ou pernas?', true, 'O pulmão pode estar bom e o músculo que o move, não. A saturação cai só no fim.',
      ['Peça para contar até 20 em um fôlego. Pode parar de respirar com saturação normal.', { inespecifica: -3, ansiedade: -3 }, 'Fraqueza muscular recente.'], ['Causa neuromuscular desce.', {}, 'Nega fraqueza muscular.'], function (ctx) { return !gripeClara(ctx) && !broncoConhecido(ctx); }),
    pergunta('gatilho_ansiedade', 'Começou em crise de medo ou nervoso?', true, 'Pergunte de formigamento nas mãos e na boca: é o gás carbônico baixo de quem respira demais. Mas o medo também acompanha a embolia.',
      ['Sobe ansiedade, se saturação, pulso, pulmão e pernas estiverem normais.', { ansiedade: 3 }, 'Início em contexto de crise de ansiedade.'], ['Ansiedade desce. Não use esse nome por falta de outro.', { ansiedade: -3 }, 'Sem relação com crise de ansiedade.'], function (ctx) { return !anos(ctx, 50) && !febreQ(ctx) && !sim(ctx, 'chiado') && !op(ctx, 'fala', 'nao_fala') && !op(ctx, 'inicio', 'semanas'); }),
    pergunta('spo2_habitual', 'Essa saturação é a de sempre dele?', true, 'Quem vive com 86 a 88% se adaptou. Corrigir para 98% não ajuda e pode fazer reter gás carbônico. O que assusta é cair em relação à base.',
      ['Então não é queda nova. Alvo de 88 a 92%, com pouco oxigênio.', {}, 'Saturação semelhante à basal, segundo o paciente.'], ['É queda nova: oxigênio titulado e procure a causa.', { inespecifica: -3 }, 'Saturação abaixo da basal.'], function (ctx) { return alvoBaixo(ctx) && emAlgumMomento(ctx, function (m) { return abaixo(m, 'spo2', 92); }); }),
    pergunta('glasgow_habitual', 'Essa confusão é a de sempre?', true, 'O que assusta é a mudança, e a família sabe dizer.',
      ['Então não conta como gravidade.', {}, 'Nível de consciência habitual, segundo acompanhante.'], ['Cérebro sem oxigênio ou com gás carbônico demais. É sinal de parada próxima.', { inespecifica: -3 }, 'Alteração da consciência em relação ao habitual.'], function (ctx) { return emAlgumMomento(ctx, function (m) { return abaixo(m, 'glasgow', 15); }); }),
    escolha('ecg_resultado', 'O que o ECG mostrou?', true, 'Falta de ar pode ser o único sinal de infarto. E o traçado mostra arritmia, potássio alto e sobrecarga do lado direito.', [
      ['normal', 'Sem alteração nova', 'Bom sinal, mas é uma foto. Em quem tem risco, repita e dose troponina.', { sca_equivalente: -2, arritmia: -2 }, 'ECG sem alterações agudas.'],
      ['isquemia', 'Sinal de isquemia', 'Infarto sem dor até afastar. Falta saber se é supra. T invertida de V1 a V4 com pulmão limpo também é embolia.', { sca_equivalente: 3, inespecifica: -3, ansiedade: -3 }, 'ECG com alteração isquêmica.'],
      ['arritmia', 'Arritmia rápida ou lenta demais', 'O ritmo pode ser a causa. Pressão baixa ou congestão com ritmo rápido: o tratamento é elétrico.', { arritmia: 3, inespecifica: -3 }, 'ECG com arritmia.'],
      ['nao_feito', 'Ainda não fiz', 'Faça agora. São 5 minutos.', {}, 'ECG pendente.']], pedeEcg),
    pergunta('ecg_supra', 'Há supra de ST?', true, 'Supra é artéria fechada. O tratamento é abrir, e o relógio já corre.',
      ['Abra o capítulo de dor torácica agora: reperfusão, V3R e V4R.', { sca_equivalente: 2 }, 'ECG com supradesnivelamento de ST.'], ['Isquemia sem supra. Repita o ECG e dose troponina.', {}, 'ECG sem supradesnivelamento de ST.'], function (ctx) { return op(ctx, 'ecg_resultado', 'isquemia') || op(ctx, 'ecg_repetido', 'mudou'); }),
    escolha('ecg_repetido', 'E o segundo ECG?', true, 'A artéria pode abrir e fechar. O segundo traçado, 10 a 20 minutos depois, mostra se mudou.', [
      ['normal', 'Continua igual', 'Bom. Junto com a troponina, afasta bastante.', { sca_equivalente: -1 }, 'ECG repetido sem mudança.'],
      ['mudou', 'Mudou', 'Mudança é isquemia acontecendo.', { sca_equivalente: 3, inespecifica: -3 }, 'ECG repetido com alteração dinâmica.'],
      ['nao_feito', 'Ainda não fiz', 'Faça antes de decidir a alta.', {}, 'Repetição do ECG pendente.']], function (ctx) { return op(ctx, 'ecg_repetido', 'mudou') || (op(ctx, 'ecg_resultado', 'normal') && pedeTropo(ctx)); }),
    escolha('troponina', 'O que deu a troponina?', true, 'Diabético e idoso infartam sem dor. Uma dose vale pouco se a falta de ar começou há poucas horas: repita em 3 horas.', [
      ['negativa', 'Negativa', 'Bom. Se começou há menos de 6 horas, falta a segunda.', { sca_equivalente: -2 }, 'Troponina negativa.'],
      ['positiva', 'Positiva', 'O músculo sofreu. Infarto, embolia, insuficiência cardíaca ou rim: o contexto decide.', { sca_equivalente: 3, tep: 1, inespecifica: -3, ansiedade: -3 }, 'Troponina positiva.'],
      ['nao_tenho', 'Não tenho o exame', 'Então combine a dosagem na referência. ECG normal sozinho não libera.', {}, 'Troponina não disponível na unidade.']], pedeTropo),
    pergunta('troponina_repetida', 'A segunda troponina também foi negativa?', true, 'O músculo leva horas para soltar troponina. A segunda é colhida 3 horas depois.',
      ['Infarto fica bem menos provável.', { sca_equivalente: -1 }, 'Segunda troponina negativa.'], ['Positiva ou não feita: sem alta.', {}, 'Segunda troponina positiva ou pendente.'], function (ctx) { return op(ctx, 'troponina', 'negativa') && pedeTropo(ctx) && (op(ctx, 'inicio', 'subito') || op(ctx, 'inicio', 'horas')); }),
    escolha('rx_torax', 'O que mostrou a radiografia do tórax?', true, 'Separa o que a ausculta mistura: água, pus, ar e líquido. Normal com saturação baixa aponta para embolia.', [
      ['normal', 'Normal', 'Pneumonia instalada, pneumotórax grande e derrame descem. Embolia, não.', { pneumonia: -2, pneumotorax: -2, derrame_pleural: -2, tep: 1 }, 'Radiografia de tórax sem alterações.'],
      ['consolidacao', 'Consolidação', 'Com febre ou tosse, é pneumonia.', { pneumonia: 3 }, 'Radiografia de tórax com consolidação.'],
      ['congestao', 'Congestão', 'O coração não está esvaziando o pulmão.', { ic_descompensada: 3, edema_pulmao: 2 }, 'Radiografia de tórax com sinais de congestão pulmonar.'],
      ['derrame', 'Derrame', 'Falta saber a origem. Febre junto: pode ser pus.', { derrame_pleural: 3 }, 'Radiografia de tórax com derrame pleural.'],
      ['pneumotorax', 'Pneumotórax', 'Está explicado. Agora: pressão, saturação e dreno.', { pneumotorax: 3 }, 'Radiografia de tórax com pneumotórax.'],
      ['nao_tenho', 'Não tenho o exame', 'Então a ausculta e o ultrassom fazem esse papel.', {}, 'Radiografia não disponível.']], function (ctx) {
        if (respondida(ctx, 'rx_torax') && !op(ctx, 'rx_torax', 'nao_tenho') && !op(ctx, 'rx_torax', 'normal')) { return true; }
        return !hipertensivo(ctx) && (alterado(ctx, 'murmurio_unilateral') || alterado(ctx, 'ausculta_crepitacao') || sim(ctx, 'hemoptise') || srag(ctx) || chiadoNovo(ctx) || congesto(ctx) || broncoGrave(ctx) || (gripeClara(ctx) && (tem(ctx, 'dpoc') || tem(ctx, 'imunossupressao'))) || (pulmaoLimpo(ctx) && !gripeClara(ctx) && !broncoConhecido(ctx) && (anos(ctx, 50) || sim(ctx, 'dor_respirar'))));
      }),
    escolha('cetona', 'A cetona deu o quê?', true, 'A glicemia diz que falta insulina. A cetona diz que o corpo já produz ácido.', [
      ['positiva', 'Positiva', 'Cetoacidose até a gasometria dizer o contrário. Hidrate e transfira.', { acidose: 3, inespecifica: -3 }, 'Cetona positiva.'],
      ['negativa', 'Negativa', 'Cetoacidose desce. Fita de urina no começo pode enganar.', { acidose: -2 }, 'Cetona negativa.'],
      ['nao_tenho', 'Não tenho', 'Então respiração funda com glicemia alta já basta para tratar e transferir.', {}, 'Cetona não disponível.']], pedeCetona),
    // Respostas que liberam remédio
    pergunta('tem_alergia_aas', 'Tem alergia a AAS ou aspirina?', true, 'No asmático sensível, uma aspirina fecha o brônquio no meio do infarto.',
      ['Sem AAS. Combine o clopidogrel com a referência.', {}, 'Alergia a AAS.'], ['Uma barreira a menos para o AAS.', {}, 'Nega alergia a AAS.'], function (ctx) { return isquemia(ctx) && !tem(ctx, 'alergia_aas'); }),
    pergunta('operou_recente', 'Operou ou teve trauma grande em 3 semanas?', true, 'A ferida ainda pode sangrar com anticoagulante. E a cirurgia é justamente o que causa a embolia.',
      ['A decisão da dose é junto com o cirurgião e a referência, já.', {}, 'Cirurgia ou trauma de grande porte nas últimas 3 semanas.'], ['Uma barreira a menos.', {}, 'Nega cirurgia ou trauma recente.'], function (ctx) { return tep(ctx) || respondida(ctx, 'operou_recente'); }),
    pergunta('usou_sildenafila', 'Usou remédio para ereção em 48 horas?', true, 'Sildenafila e nitrato abrem os vasos pelo mesmo caminho. Juntos, a pressão cai de forma perigosa.',
      ['Sem nitrato.', {}, 'Uso de inibidor de PDE5 nas últimas 48 horas.'], ['Nitrato possível, se a pressão deixar.', {}, 'Nega uso de inibidor de PDE5 nas últimas 48 horas.'], function (ctx) { return edema(ctx) && !tem(ctx, 'sildenafila'); }),
    pergunta('estenose_aortica', 'Tem estenose aórtica conhecida?', true, 'Com a valva quase fechada, o coração depende de estar cheio. O nitrato esvazia e a pressão despenca.',
      ['Sem nitrato. Decida com a referência.', {}, 'Estenose aórtica conhecida.'], ['Uma barreira a menos. Escute o foco aórtico mesmo assim.', {}, 'Nega estenose aórtica conhecida.'], edema),
    escolha('vni', 'Tem ventilação não invasiva aí?', true, 'A máscara com pressão empurra a água de volta, abre o alvéolo e descansa o músculo. No edema agudo e no DPOC com gás carbônico alto, evita tubo.', [
      ['tenho', 'Tenho', 'Use cedo, com ele acordado e você ao lado. Não espere cansar.', {}, 'Ventilação não invasiva disponível.'],
      ['nao_tenho', 'Não tenho', 'Então oxigênio, remédio rápido e transferência cedo.', {}, 'Ventilação não invasiva não disponível.']], function (ctx) { return edema(ctx) || (dpoc(ctx) && broncoGrave(ctx)); }),
    // Depois de tratar
    pergunta('melhorou_tratamento', 'Melhorou depois do tratamento aqui?', true, 'A resposta na primeira hora diz mais que a gravidade da chegada.',
      ['Meça tudo de novo. A alta depende do que ele mantém, não do pico.', {}, 'Melhora da dispneia após tratamento na unidade.'], ['Sem melhora na primeira hora é internação. Reveja também o diagnóstico: pneumotórax, embolia, coração.', { inespecifica: -2 }, 'Sem melhora após tratamento na unidade.'],
      // Só depois de tratar: algum passo marcado, medida nova ou exame já feito.
      function (ctx) { return trata(ctx) && ((ctx.feitos || []).length > 0 || (ctx.medidas || []).length > 0 || ((normal(ctx, 'estado_geral') || alterado(ctx, 'estado_geral')) && (normal(ctx, 'ausculta_crepitacao') || alterado(ctx, 'ausculta_crepitacao')))); }),
    pergunta('spo2_ar', 'Mediu a saturação de novo, sem oxigênio?', true, 'Número medido com oxigênio não vale para casa. Tire a máscara e espere alguns minutos.',
      ['Anote o valor novo nos sinais vitais.', {}, 'Saturação reavaliada em ar ambiente.'], ['Meça antes de decidir a alta.', {}, 'Saturação em ar ambiente pendente.'], function (ctx) { return trata(ctx) || pneumonia(ctx); }),
    escolha('tempo_sem', 'Há quanto tempo está bem, sem nova inalação?', true, 'O salbutamol passa em poucas horas. Quem está bem logo depois dele pode fechar de novo no caminho de casa.', [
      ['menos_1h', 'Menos de 1 hora', 'Cedo demais para a alta.', {}, 'Melhora há menos de 1 hora da última inalação.'],
      ['de_1_a_4h', 'De 1 a 4 horas', 'Basta na crise leve ou moderada.', {}, 'Melhora mantida por 1 a 4 horas após a última inalação.'],
      ['mais_4h', '4 horas ou mais', 'Vale também para quem chegou grave.', {}, 'Melhora mantida por 4 horas ou mais após a última inalação.']], function (ctx) { return emAlgumMomento(ctx, bronco) && sim(ctx, 'melhorou_tratamento'); })
  ];
  // Ordem: gravidade e garganta; depois tempo e chiado; o que libera remédio vem antes do resto.
  (function () {
    function tira(id) { for (var i = 0; i < PERGUNTAS.length; i++) { if (PERGUNTAS[i].id === id) { return PERGUNTAS.splice(i, 1)[0]; } } return null; }
    function pos(id) { for (var i = 0; i < PERGUNTAS.length; i++) { if (PERGUNTAS[i].id === id) { return i; } } return PERGUNTAS.length; }
    ['ecg_supra', 'ecg_resultado'].forEach(function (id) { var x = tira(id); PERGUNTAS.splice(pos('dor_toracica') + 1, 0, x); });
    ['vni', 'estenose_aortica', 'usou_sildenafila', 'operou_recente', 'tem_alergia_aas', 'sangramento'].forEach(function (id) { var x = tira(id); PERGUNTAS.splice(pos('ecg_supra') + 1, 0, x); });
    var b = tira('inicio'); PERGUNTAS.splice(pos('alergia_agora'), 0, b);
    // Tosse e febre vêm cedo: se é virose clara, várias perguntas nem aparecem.
    ['tosse_secrecao', 'febre'].forEach(function (id) { var x = tira(id); PERGUNTAS.splice(pos('dor_toracica'), 0, x); });
    var SEMPRE = ['fala', 'estridor', 'alergia_agora', 'glasgow_habitual', 'spo2_habitual', 'ecg_resultado', 'ecg_supra', 'dor_rasga', 'vni', 'estenose_aortica', 'usou_sildenafila', 'operou_recente', 'tem_alergia_aas', 'melhorou_tratamento'];
    PERGUNTAS.forEach(function (x) { if (SEMPRE.indexOf(x.id) >= 0) { x.sempre = true; } });
    PERGUNTAS.forEach(function (x) { if (x.id === 'sangramento') { x.sempre = true; } });
    // No grave, as perguntas que não mudam o tratamento esperam a ausculta.
    var ESPERA = ['parou_remedio', 'contato_gripe', 'hemoptise', 'acorda_noite', 'inchaco_pernas', 'dor_respirar', 'sincope', 'secrecao_purulenta', 'palpitacao', 'gatilho_ansiedade', 'fraqueza'];
    PERGUNTAS.forEach(function (x) {
      if (ESPERA.indexOf(x.id) < 0) { return; }
      var s = x.se;
      x.se = function (ctx) {
        if (esforcoGrave(ctx) && !respondida(ctx, x.id) && !normal(ctx, 'ausculta_crepitacao') && !alterado(ctx, 'ausculta_crepitacao')) { return false; }
        return !s || !!s(ctx);
      };
    });
  }());

  // ---------- Exame ----------
  function manobra(id, sistema, nome, como, essencial, porque, n, a, se) {
    var m = { id: id, sistema: sistema, manobra: nome, como: como, essencial: essencial, porque: porque, normal: { soap: n[0], efeitos: n[1] || {} }, alterado: { texto: a[0], soap: a[1], efeitos: a[2] || {} } };
    if (se) { m.se = se; }
    return m;
  }
  function olharPerna(ctx) { return !gripeClara(ctx) || riscoTep(ctx) || op(ctx, 'inicio', 'subito') || sim(ctx, 'dor_respirar'); }
  var US = 'Ultrassom à beira do leito';
  var EXAME = [
    manobra('estado_geral', 'Geral', 'Estado geral', 'Olhe da porta: senta curvado para a frente, sua, está exausto?', true, 'Quem apoia os braços para respirar está usando toda a musculatura que tem.',
      ['Bom estado geral.', {}], ['Trate enquanto examina.', 'Estado geral comprometido.', { inespecifica: -3, ansiedade: -1 }]),
    manobra('musculatura_acessoria', 'Respiratório', 'Uso de musculatura acessória', 'Olhe o pescoço e entre as costelas a cada inspiração. A pele afunda?', true, 'O diafragma não deu conta e o pescoço entrou para ajudar. Esse músculo cansa em horas.',
      ['Sem uso de musculatura acessória.', {}], ['Esforço grande. Se ele parar de fazer força sem melhorar, está cansando.', 'Uso de musculatura acessória.', { inespecifica: -3, virose_respiratoria: -1, ansiedade: -2 }]),
    manobra('cianose', 'Respiratório', 'Lábio e língua (alterado = arroxeados)', 'Olhe a língua, com boa luz. Dedo roxo no frio não conta.', true, 'Aparece quando há muita hemoglobina sem oxigênio. No anêmico, pode nunca aparecer.',
      ['Sem cianose central.', {}], ['Hipoxemia grave. Oxigênio agora.', 'Cianose central.', { inespecifica: -3, ansiedade: -3 }], function (ctx) { return abaixo(ctx, 'spo2', 92) || sv(ctx, 'spo2') === null || !op(ctx, 'fala', 'frases'); }),
    manobra('via_aerea', 'Via aérea', 'Boca, língua e voz (alterado = inchaço, voz abafada ou baba)', 'Peça para falar e engolir. Só olhe: não use abaixador se há estridor.', true, 'Mexer numa garganta quase fechada pode fechá-la de vez.',
      ['Via aérea pérvia, voz normal, sem edema de língua ou úvula.', { obstrucao_alta: -1 }], ['Via aérea em risco. Quem intuba tem de estar aqui antes de piorar.', 'Sinais de obstrução de via aérea superior.', { obstrucao_alta: 3, inespecifica: -3 }],
      function (ctx) { return sim(ctx, 'estridor') || sim(ctx, 'engasgo') || alergico(ctx) || op(ctx, 'fala', 'nao_fala'); }),
    manobra('ausculta_sibilos', 'Respiratório', 'Ausculta: sibilos', 'Peça para soltar o ar com força, de boca aberta. Ouça os dois lados. Um lado só: pense em objeto no brônquio.', true, 'O brônquio estreito vibra e assobia. Ele fecha mais ao expirar, por isso o som vem aí.',
      ['Sem sibilos.', { crise_asma: -2, dpoc_exacerbada: -1 }], ['Brônquio estreito. Jovem: asma. Fumante: DPOC. Idoso sem história: coração.', 'Sibilos à ausculta.', { crise_asma: 3, dpoc_exacerbada: 3, ansiedade: -3, inespecifica: -3 }]),
    manobra('sibilo_unilateral', 'Respiratório', 'O sibilo é de um lado só? (alterado = sim)', 'Compare os dois lados. Marque normal se é difuso.', true, 'Asma fecha o pulmão todo. Um lado só é objeto ou tumor no brônquio.',
      ['Sibilos difusos, bilaterais.', {}], ['Pergunte de engasgo nos últimos dias. Precisa de radiografia e broncoscopia.', 'Sibilos restritos a um hemitórax.', { obstrucao_alta: 3, crise_asma: -2, dpoc_exacerbada: -2 }], function (ctx) { return alterado(ctx, 'ausculta_sibilos'); }),
    manobra('torax_silencioso', 'Respiratório', 'Tórax silencioso (alterado = quase não se ouve ar)', 'Ouça as bases dos dois lados. Muito esforço e pouco som é alterado.', true, 'Para chiar é preciso haver fluxo. Se não passa ar, não há som. É pré-parada, não melhora.',
      ['Entrada de ar audível bilateralmente.', {}], ['Crise com risco de vida: inalação contínua, magnésio e preparo para intubar.', 'Murmúrio vesicular muito reduzido difusamente.', { crise_asma: 2, dpoc_exacerbada: 2, inespecifica: -3, ansiedade: -3, virose_respiratoria: -3 }],
      function (ctx) { return broncoConhecido(ctx) || !op(ctx, 'fala', 'frases') || alterado(ctx, 'musculatura_acessoria') || alterado(ctx, 'ausculta_sibilos'); }),
    manobra('ausculta_crepitacao', 'Respiratório', 'Ausculta: crepitação', 'Bases, por trás, inspiração funda. Peça para tossir e ouça de novo: o que some era só secreção.', true, 'É o alvéolo colado abrindo. Cola por água, pus ou falta de uso.',
      ['Sem crepitações.', { pneumonia: -1, edema_pulmao: -2, ic_descompensada: -1 }], ['Um lado só fala de infecção. Dois lados, de água.', 'Crepitações à ausculta pulmonar.', { pneumonia: 2, edema_pulmao: 2, ic_descompensada: 1, inespecifica: -3, ansiedade: -3 }]),
    manobra('crepitacao_bilateral', 'Respiratório', 'A crepitação é dos dois lados? (alterado = sim)', 'Marque normal se fica em um lado só.', true, 'A água segue a gravidade e enche as duas bases. A bactéria escolhe um lugar.',
      ['Crepitações restritas a um hemitórax.', { pneumonia: 1, edema_pulmao: -1 }], ['Com ortopneia ou perna inchada, é congestão. Com febre e saturação baixa, vírus que atingiu o pulmão.', 'Crepitações em ambos os hemitórax.', { edema_pulmao: 2, ic_descompensada: 2 }], function (ctx) { return alterado(ctx, 'ausculta_crepitacao'); }),
    manobra('murmurio_unilateral', 'Respiratório', 'Um lado sem murmúrio', 'Compare ápice com ápice e base com base. Um lado mudo ou muito mais baixo é alterado.', true, 'O som não chega à parede: há ar, líquido ou um brônquio tapado no caminho.',
      ['Murmúrio vesicular simétrico.', { pneumotorax: -2, derrame_pleural: -2 }], ['Percuta agora: tambor é ar; surdo é líquido.', 'Murmúrio vesicular abolido em um hemitórax.', { pneumotorax: 2, derrame_pleural: 2, inespecifica: -3, ansiedade: -3 }]),
    manobra('percussao', 'Respiratório', 'Percussão (alterado = som de tambor)', 'Dedo apoiado entre as costelas, batida seca, um lado contra o outro.', true, 'Ar ressoa, líquido abafa. Isso evita punção no lugar errado.',
      ['Sem hipertimpanismo à percussão.', { pneumotorax: -1 }], ['Com murmúrio abolido, é pneumotórax.', 'Hipertimpanismo em um hemitórax.', { pneumotorax: 3, inespecifica: -3 }], function (ctx) { return alterado(ctx, 'murmurio_unilateral'); }),
    manobra('macicez', 'Respiratório', 'Som surdo na base (alterado = surdo)', 'Percuta as costas de cima para baixo, com ele sentado. O nível onde o som morre é o do líquido.', true, 'O líquido desce e abafa a base. No pneumotórax acontece o contrário.',
      ['Sem macicez à percussão das bases.', { derrame_pleural: -2 }], ['Derrame. Confirme com o convexo antes de qualquer agulha.', 'Macicez em base pulmonar.', { derrame_pleural: 3, pneumotorax: -3, inespecifica: -3 }], function (ctx) { return alterado(ctx, 'murmurio_unilateral') && !alterado(ctx, 'percussao'); }),
    manobra('perfusao', 'Circulatório', 'Enchimento capilar', 'Aperte a polpa do dedo por 10 segundos e solte. Acima de 3 segundos é alterado.', true, 'O corpo tira sangue da pele antes de a pressão cair.',
      ['Enchimento capilar de até 3 segundos.', {}], ['Má perfusão: abra o capítulo de hipotensão.', 'Enchimento capilar acima de 3 segundos.', { inespecifica: -3, ansiedade: -3 }], function (ctx) { return acima(ctx, 'fc', 110) || abaixo(ctx, 'pas', 100) || tem(ctx, 'betabloqueador') || sim(ctx, 'sincope') || esforcoGrave(ctx); }),
    manobra('jugulares', 'Circulatório', 'Jugulares', 'Cabeceira a 45 graus. Cheias até o ângulo da mandíbula é alterado.', true, 'Mostram a pressão do lado direito do coração, sem aparelho.',
      ['Sem turgência jugular.', { ic_descompensada: -1 }], ['Com crepitação: coração. Com pulmão limpo: embolia ou tamponamento. Com um lado mudo: pneumotórax hipertensivo.', 'Turgência jugular a 45 graus.', { ic_descompensada: 2, edema_pulmao: 1, tep: 1, pneumotorax: 1, inespecifica: -3 }],
      function (ctx) { return coracaoPossivel(ctx) || op(ctx, 'inicio', 'subito') || abaixo(ctx, 'pas', 100) || alterado(ctx, 'murmurio_unilateral'); }),
    manobra('ausculta_cardiaca', 'Cardiovascular', 'Ausculta do coração (alterado = sopro novo, galope ou bulha abafada)', 'Ouça os quatro focos. Sopro que já tinha não conta. Foco aórtico com atenção: estenose muda o remédio.', true, 'Galope é sangue batendo num ventrículo já cheio. Sopro novo é válvula sofrendo.',
      ['Bulhas rítmicas, normofonéticas, sem sopros.', {}], ['Sobe coração. Sopro forte no foco aórtico: não use nitrato até esclarecer.', 'Ausculta cardíaca alterada.', { ic_descompensada: 2, edema_pulmao: 1, inespecifica: -2 }], function (ctx) { return coracaoPossivel(ctx) || sim(ctx, 'dor_toracica') || sim(ctx, 'sincope') || (!gripeClara(ctx) && !broncoConhecido(ctx)); }),
    manobra('edema_mmii', 'Membros', 'Edema nas duas pernas (alterado = afunda ao apertar)', 'Aperte a canela por 5 segundos, dos dois lados. No acamado, aperte o sacro.', true, 'A água sobra e desce. No acamado, ela se junta nas costas.',
      ['Sem edema bilateral com cacifo.', { ic_descompensada: -1 }], ['Com jugular cheia, é coração.', 'Edema bilateral de membros inferiores, com cacifo.', { ic_descompensada: 2, edema_pulmao: 1 }], coracaoPossivel),
    manobra('mmii', 'Membros', 'Panturrilhas (alterado = uma mais inchada e dolorida)', 'Compare as duas, na mesma altura, e aperte o trajeto da veia.', true, 'É de onde sai o coágulo do pulmão.',
      ['Panturrilhas simétricas, sem dor ou empastamento.', { tep: -1 }], ['Vale 3 pontos no Wells.', 'Edema assimétrico e dor em panturrilha.', { tep: 3, inespecifica: -3, ansiedade: -3 }], olharPerna),
    manobra('mucosas_palidas', 'Geral', 'Mucosas (alterado = pálidas)', 'Baixe a pálpebra inferior. Compare com a sua.', true, 'Falta de ar com saturação normal e conjuntiva branca é falta de hemoglobina.',
      ['Mucosas coradas.', { anemia: -2 }], ['Pergunte de sangramento e peça hemoglobina.', 'Mucosas hipocoradas.', { anemia: 3, inespecifica: -3, ansiedade: -2 }]),
    manobra('respiracao_funda', 'Respiratório', 'Respiração funda e rápida (alterado = parece suspirar sem parar)', 'Olhe por 30 segundos sem ele perceber. Funda, regular e sem esforço no pescoço.', true, 'É a respiração de quem joga ácido fora. Quem tem o pulmão ruim respira curto; quem tem ácido, fundo.',
      ['Padrão respiratório sem hiperpneia.', { acidose: -1 }], ['Meça a glicemia agora. Diabético, renal ou séptico até prova em contrário.', 'Hiperpneia, com respiração profunda e regular.', { acidose: 3, ansiedade: 1, inespecifica: -2 }],
      function (ctx) { return algumDe(ctx, ['diabetes', 'gliflozina', 'drc', 'dialise']) || acima(ctx, 'fr', 22) || acima(ctx, 'hgt', 200); }),
    manobra('neurologico', 'Neurológico', 'Alerta (alterado = sonolento ou confuso, e isso é novo)', 'Peça o nome, o dia e onde está. Confusão antiga não conta: pergunte à família.', true, 'Sonolência em quem respira mal é gás carbônico alto ou falta de oxigênio.',
      ['Alerta e orientado.', {}], ['Não é cansaço. Prepare a ventilação.', 'Alteração nova do estado de alerta.', { inespecifica: -3, ansiedade: -3 }], function (ctx) { return abaixo(ctx, 'glasgow', 15) || esforcoGrave(ctx) || alvoBaixo(ctx); }),
    manobra('enfisema_subcutaneo', 'Tórax', 'Ar sob a pele', 'Palpe o pescoço e acima das clavículas. Estala como papel de bala.', true, 'O ar que escapou do pulmão sobe por ali.',
      ['Sem enfisema subcutâneo.', {}], ['Pneumotórax ou via aérea rota. Cuidado com pressão positiva.', 'Enfisema subcutâneo cervical.', { pneumotorax: 2, inespecifica: -3 }], function (ctx) { return alterado(ctx, 'murmurio_unilateral'); }),
    manobra('pulsos_pa_bracos', 'Circulatório', 'Pulso e pressão nos dois braços', 'Um logo depois do outro. Alterado: diferença maior que 20 mmHg, ou pulso ausente de um lado.', true, 'O rasgo da aorta pode fechar a artéria de um braço. Um minuto evita anticoagular uma dissecção.',
      ['Pulsos simétricos e pressão semelhante nos dois membros superiores.', {}], ['Dissecção até prova em contrário. Sem AAS e sem enoxaparina.', 'Assimetria de pressão arterial entre os membros superiores.', { inespecifica: -3 }], function (ctx) { return sim(ctx, 'dor_toracica') && (vaiAntitrombotico(ctx) || sim(ctx, 'dor_rasga')); }),
    manobra('us_linhas_b', US, 'Linhas B (alterado = 3 ou mais por espaço, dos dois lados)', 'Convexo entre as costelas, na frente e do lado. Raios brancos que descem até o fundo da tela. O corte de 3 não foi confirmado nesta rodada.', false, 'Água no septo do pulmão reflete o som. Aparece antes da crepitação e separa asma de edema em 2 minutos.',
      ['Sem linhas B patológicas ao ultrassom.', { edema_pulmao: -3, ic_descompensada: -1 }], ['Dos dois lados: congestão, ou vírus se há febre. De um lado: pneumonia.', 'Linhas B múltiplas bilaterais ao ultrassom.', { edema_pulmao: 3, ic_descompensada: 2, crise_asma: -2, inespecifica: -3 }]),
    manobra('us_derrame', US, 'Líquido na pleura (alterado = faixa preta acima do diafragma)', 'Convexo na linha axilar, na altura do xifoide. Ache o fígado ou o baço e suba.', false, 'O líquido é preto e o pulmão boia dentro. O aparelho acha derrame pequeno, que a percussão perde.',
      ['Sem derrame pleural ao ultrassom.', { derrame_pleural: -3 }], ['Dos dois lados, com perna inchada, é coração. De um lado só, precisa de causa.', 'Derrame pleural ao ultrassom.', { derrame_pleural: 3, pneumotorax: -2, inespecifica: -3 }]),
    manobra('us_deslizamento', US, 'Pleura (alterado = não desliza)', 'Linear na frente do tórax, entre duas costelas. A linha branca deve deslizar com a respiração. Compare os lados.', false, 'Ar entre as pleuras apaga o deslizamento.',
      ['Deslizamento pleural presente ao ultrassom.', { pneumotorax: -3 }], ['Com murmúrio abolido ou começo súbito, é pneumotórax. Bolha de enfisema e pleura colada também param de deslizar.', 'Deslizamento pleural ausente ao ultrassom.', { pneumotorax: 3, inespecifica: -3 }]),
    manobra('us_vv_mmii', US, 'Veias da perna (alterado = não fecha)', 'Linear na virilha e atrás do joelho. Aperte: a veia deve sumir.', false, 'Coágulo não deixa a veia fechar. Achar um já sustenta o tratamento da embolia.',
      ['Veias femoral e poplítea compressíveis ao ultrassom.', { tep: -1 }], ['Com falta de ar, trate como embolia.', 'Veia não compressível em membro inferior ao ultrassom.', { tep: 3, inespecifica: -3 }], olharPerna),
    manobra('us_liquido_coracao', US, 'Líquido em volta do coração (alterado = faixa escura em volta)', 'Mesma janela, abaixo do xifoide. Procure faixa preta entre o fígado e o coração.', false, 'Líquido aperta o coração e muda o remédio: anticoagulante pode piorar.',
      ['Sem derrame pericárdico à janela subxifoide.', {}], ['Falta de ar com pressão baixa e líquido em volta: tamponamento. Transferir.', 'Imagem sugestiva de derrame pericárdico.', { inespecifica: -3 }]),
    manobra('us_coracao', US, 'Coração (alterado = contrai mal)', 'Convexo abaixo do xifoide, apontando para o ombro esquerdo. As paredes se aproximam a cada batida?', false, 'Sem setorial, só dá a impressão geral. Já ajuda: contrai bem ou contrai mal.',
      ['Contratilidade aparentemente preservada e sem derrame pericárdico ao ultrassom.', { edema_pulmao: -1 }], ['Contrai mal: coração. Líquido em volta com pressão baixa: tamponamento, abra o capítulo de hipotensão.', 'Coração com alteração ao ultrassom à beira do leito.', { ic_descompensada: 2, edema_pulmao: 2, inespecifica: -3 }])
  ];

  // ---------- Sinais vitais e escores ----------
  function gravidadeAsma(ctx) { return broncoAmeaca(ctx) ? 'com risco de vida' : broncoGrave(ctx) ? 'grave' : 'leve ou moderada'; }
  function sinais(ctx) {
    var L = [];
    function s(id, nivel, texto, porque, efeitos) { L.push({ id: id, nivel: nivel, texto: texto, porque: porque, efeitos: efeitos || {} }); }
    var pas = sv(ctx, 'pas'), fc = sv(ctx, 'fc'), fr = sv(ctx, 'fr'), tax = sv(ctx, 'tax'), spo2 = sv(ctx, 'spo2'), hgt = sv(ctx, 'hgt');
    if (hipotenso(ctx)) { s('hipotensao', 'grave', 'PAS ' + pas + ' mmHg com falta de ar.', 'Embolia grande, infarto, sepse, pneumotórax hipertensivo ou sangramento. Abra também o capítulo de hipotensão.', { tep: 1, inespecifica: -3, ansiedade: -3 }); }
    if (pas !== null && pas >= 160) { s('pas_alta', 'atencao', 'PAS ' + pas + ' mmHg.', 'O esforço sobe a pressão. Mas com crepitação ou sem conseguir deitar, a própria pressão pode estar enchendo o pulmão.', { edema_pulmao: 1 }); }
    if (fc !== null && fc > 150) { s('fc_muito_alta', 'grave', 'FC ' + fc + ' bpm.', 'Acima do que o esforço costuma fazer num adulto. Olhe o ritmo no ECG.', { arritmia: 2 }); }
    else if (fc !== null && fc > 100) { s('fc_alta', 'atencao', 'FC ' + fc + ' bpm.', 'Conta para embolia. Febre, esforço, anemia e salbutamol também aceleram.', { tep: 1 }); }
    if (fc !== null && fc < 50) { s('fc_baixa', 'atencao', 'FC ' + fc + ' bpm.', 'Coração lento também dá falta de ar. Em quem sofre para respirar, pulso baixo pode ser pré-parada.', { arritmia: 2 }); }
    if (tem(ctx, 'betabloqueador') && fc !== null && fc <= 100) { s('fc_mascarada', 'atencao', 'FC ' + fc + ' bpm em uso de betabloqueador: não tranquiliza.', 'O remédio segura o pulso na embolia, na asma grave e no choque.', {}); }
    if (spo2 !== null && alvoBaixo(ctx) && spo2 < 92) { s('spo2_dpoc', spo2Grave(ctx) ? 'grave' : 'atencao', 'SpO2 ' + spo2 + '% em quem tem DPOC ou usa oxigênio em casa.', 'O alvo é 88 a 92%. Compare com a saturação de sempre antes de se assustar ou de corrigir demais.', { ansiedade: -2, inespecifica: -2 }); }
    else if (spo2 !== null && spo2 < 95 && !alvoBaixo(ctx)) { s('spo2_baixa', spo2 < 90 ? 'grave' : 'atencao', 'SpO2 ' + spo2 + '%.', 'Ansiedade e anemia não baixam a saturação. Pulmão limpo com saturação baixa é embolia até afastar.', { tep: 1, pneumonia: 1, edema_pulmao: 1, ansiedade: -3, anemia: -1, inespecifica: -3 }); }
    if (spo2 !== null && spo2 >= 95 && co(ctx)) { s('spo2_falsa', 'grave', 'SpO2 ' + spo2 + '% depois de fumaça ou gás: não vale.', 'O oxímetro confunde monóxido com oxigênio.', {}); }
    if (fr !== null && fr > 30) { s('fr_muito_alta', 'grave', 'FR ' + fr + ' irpm.', 'Ninguém mantém esse ritmo por muito tempo. Se cair sem ele melhorar, está cansando.', { inespecifica: -3 }); }
    else if (fr !== null && fr > 22) { s('fr_alta', 'atencao', 'FR ' + fr + ' irpm.', 'Pulmão, coração, ácido no sangue ou medo. Olhe se a respiração é curta ou funda.', {}); }
    if (fr !== null && fr < 10) { s('fr_baixa', 'grave', 'FR ' + fr + ' irpm com queixa de falta de ar.', 'É exaustão ou sedação. Ventile com bolsa-máscara e chame ajuda.', { inespecifica: -3 }); }
    if (tax !== null && tax >= 37.8) { s('febre_medida', 'atencao', 'Tax ' + br(tax, 1) + ' °C.', 'Procure pulmão. Cada grau também acelera pulso e respiração: meça de novo depois do antitérmico.', { pneumonia: 1, virose_respiratoria: 1 }); }
    if (hgt !== null && hgt >= 250) { s('hgt_alto', 'grave', 'Glicemia ' + hgt + ' mg/dL.', 'Com respiração funda e pulmão limpo, é cetoacidose até afastar.', { acidose: 2 }); }
    if (hgt !== null && hgt < 70) { s('hgt_baixo', 'grave', 'Glicemia ' + hgt + ' mg/dL.', 'Corrija antes de seguir. Imita ansiedade.', {}); }
    if (hgt === null && algumDe(ctx, ['diabetes', 'gliflozina'])) { s('hgt_falta', 'atencao', 'Diabético sem glicemia medida.', 'É uma gota de sangue e muda o caminho. Com gliflozina, peça também cetona.', {}); }
    if (tem(ctx, 'diabetes') || anos(ctx, 65)) { s('atipico', 'atencao', 'Diabetes ou 65 anos: falta de ar pode ser o infarto.', 'Sem dor, o ECG é quem avisa. Febre e chiado também podem faltar.', { sca_equivalente: 1 }); }
    if ((gestante(ctx) || tem(ctx, 'puerperio')) && (acima(ctx, 'pas', 139) || acima(ctx, 'pad', 89))) { s('pre_eclampsia', 'grave', 'Pressão alta na gestação ou no pós-parto.', 'Falta de ar com pressão alta aqui pode ser pré-eclâmpsia com água no pulmão. Fale com a obstetrícia.', { edema_pulmao: 2, inespecifica: -3 }); }
    if (bronco(ctx) && !perfilDpoc(ctx)) { s('formal_asma', 'info', 'Gravidade da crise: ' + gravidadeAsma(ctx) + ' (cortes do MSF 2023).', 'Grave: não completa frases, FR acima de 30, FC acima de 120 ou SpO2 abaixo de 90%. Risco de vida: tórax silencioso, cianose, sonolência, exaustão ou pressão baixa.', {}); }
    if (infectado(ctx)) { s('formal_crb65', 'info', 'CRB-65: ' + crb65(ctx) + (['fr', 'pas', 'pad'].some(function (k) { return sv(ctx, k) === null; }) ? ' até aqui. Falta medir FR ou pressão.' : '.'), 'Confusão, FR de 30 ou mais, PAS abaixo de 90 ou PAD de 60 ou menos, e 65 anos. Zero trata em casa, se a saturação deixar.', {}); }
    if (pulmaoLimpo(ctx) || alterado(ctx, 'mmii') || tep(ctx)) {
      var w = wells(ctx);
      s('formal_wells_info', 'info', 'Wells para embolia: ' + br(w.pontos, 1) + (w.pontos > 4 ? ', embolia provável.' : ', embolia pouco provável.'),
        (w.itens.length ? 'Pontuou: ' + w.itens.join(', ') + '. ' : 'Nenhum item pontuou. ') + 'Até 4 pontos, o D-dímero decidiria. Sem ele, só o PERC todo negativo afasta sem exame.', {});
      if (perc(ctx)) { s('formal_perc_info', 'info', 'PERC negativo: embolia afastada sem exame.', 'Menos de 50 anos, FC abaixo de 100, saturação de 95% ou mais, pernas iguais, sem hemoptise, hormônio, cirurgia recente nem trombose prévia. Confirme com ele os itens não marcados.', { tep: -3 }); }
    }
    if (virose(ctx)) { s('formal_srag', 'info', srag(ctx) ? 'Critério de síndrome respiratória aguda grave.' : 'Síndrome gripal, sem critério de gravidade até aqui.', 'O Ministério da Saúde (2023) usa SpO2 de 94% ou menos, desconforto respiratório, FR alta, pressão baixa ou piora da doença de base.', {}); }
    return L;
  }

  // ---------- Critérios ----------
  function criterio(id, hipotese, titulo, quando, explicacao, fonte) {
    return { id: id, hipotese: hipotese, titulo: titulo, quando: quando, explicacao: typeof explicacao === 'function' ? explicacao : fixa(explicacao), fonte: fonte };
  }
  // Na ordem: o primeiro grave da lista lidera.
  var CRITERIOS = [
    criterio('alergia_app', 'obstrucao_alta', 'Falta de ar com placas ou inchaço no rosto: anafilaxia', alergico,
      'Pele e respiração juntas fecham anafilaxia. Adrenalina IM na coxa agora. Siga no capítulo de reação alérgica.', 'wao2020'),
    criterio('obstrucao_app', 'obstrucao_alta', 'Estridor, engasgo ou via aérea alterada (regra do app)', function (ctx) { return obstrucao(ctx) && !alergico(ctx); },
      function (ctx) { return sim(ctx, 'engasgo') && !sim(ctx, 'estridor') && !alterado(ctx, 'via_aerea') ? 'Engasgou e ficou sem ar: o objeto pode ter descido para um brônquio, mesmo que agora esteja melhor. Precisa de broncoscopia.' : 'O estreitamento é na garganta ou na traqueia. Pode fechar de repente: não deite, não mexa e chame quem intuba.'; }, 'raciocinio'),
    criterio('hipertensivo_app', 'pneumotorax', 'Pneumotórax com repercussão (regra do app)', hipertensivo,
      'Um lado sem ar com pressão baixa, saturação abaixo de 90% ou jugular cheia. O ar está apertando o coração. Descomprima antes da radiografia.', 'msd_pneu'),
    criterio('edema_app', 'edema_pulmao', 'Congestão com desconforto respiratório (regra do app)', edema,
      function (ctx) { return 'Sinais de coração congesto com esforço, saturação baixa ou FR acima de 25.' + (alterado(ctx, 'ausculta_sibilos') ? ' O chiado aqui é brônquio inchado de água: trate o coração.' : '') + (acima(ctx, 'pas', 159) ? ' Pressão muito alta: baixar a pressão alivia mais que o diurético.' : '') + ' Procure o gatilho: isquemia, arritmia, remédio parado, infecção.'; }, 'sbc_ic2018'),
    criterio('formal_wells', 'tep', 'Wells acima de 4: embolia provável', function (ctx) { return tep(ctx) && wells(ctx).pontos > 4; },
      function (ctx) { return 'Wells de ' + br(wells(ctx).pontos, 1) + ' (' + wells(ctx).itens.join(', ') + '). Precisa de angiotomografia. O tratamento começa antes dela, se não houver sangramento.'; }, 'sbc_dor'),
    criterio('tep_app', 'tep', 'Falta de ar súbita, pulmão limpo e risco de trombose, ou veia que não fecha (regra do app)', function (ctx) { return tep(ctx) && wells(ctx).pontos <= 4; },
      'O escore ficou baixo, mas o conjunto pesa: começo súbito, ausculta limpa, fator de risco e vital alterado. O Wells foi feito sem incluir gestação e pós-parto.', 'esc2019tep'),
    criterio('sca_app', 'sca_equivalente', 'Falta de ar com ECG isquêmico ou troponina positiva (regra do app)', isquemia,
      function (ctx) { return (sim(ctx, 'ecg_supra') ? 'Supra de ST: abra o capítulo de dor torácica agora, para reperfusão.' : 'O coração está sofrendo, mesmo sem dor.') + (riscoTep(ctx) && pulmaoLimpo(ctx) ? ' Com pulmão limpo e risco de trombose, a embolia também faz isso: as duas ficam na mesa.' : ''); }, 'esc2023'),
    criterio('acidose_app', 'acidose', 'Respiração funda com pulmão limpo, ou glicemia de 250 ou mais com sinal de acidose (regra do app)', acidose,
      function (ctx) { return cetoacidose(ctx) ? 'Cetoacidose até afastar. Hidrate já e transfira.' : algumDe(ctx, ['drc', 'dialise']) ? 'Doente renal respirando fundo: ácido e, talvez, potássio alto. ECG agora.' : 'O pulmão está bom, e ele compensa um ácido: sepse, cetoacidose com glicemia pouco alta ou intoxicação.'; }, 'sbd_cad'),
    criterio('co_app', 'intoxicacao_co', 'Exposição a fumaça ou gás em lugar fechado', co,
      'Saturação normal não afasta. Oxigênio a 100% por máscara com reservatório até a dosagem de carboxi-hemoglobina na referência.', 'raciocinio'),
    criterio('arritmia_app', 'arritmia', 'Falta de ar com arritmia no ECG (regra do app)', arritmia,
      function (ctx) { return malPerfundido(ctx) ? 'Ritmo rápido com má perfusão: o tratamento é cardioversão elétrica sincronizada. Lento demais: capítulo de hipotensão.' : 'Pressão mantida dá tempo de olhar o QRS e procurar a causa.'; }, 'choque_app'),
    criterio('pneumotorax_app', 'pneumotorax', 'Ar na pleura, com pressão mantida (regra do app)', function (ctx) { return pneumotorax(ctx) && !hipertensivo(ctx); },
      'Murmúrio abolido com som de tambor, pleura que não desliza ou radiografia. Dá tempo de confirmar. Deixe a agulha por perto.', 'bts'),
    criterio('ic_app', 'ic_descompensada', 'Congestão sem edema agudo (regra do app)', icLeve,
      'Há água sobrando, mas ele respira sem grande esforço. Diurético, gatilho e reavaliação.', 'sbc_ic2018'),
    criterio('pneumonia_app', 'pneumonia', 'Quadro infeccioso com achado no pulmão (regra do app)', pneumonia,
      function (ctx) { return 'Pneumonia. CRB-65 de ' + crb65(ctx) + '. Zero, com saturação de 92% ou mais, pode tratar em casa.' + (tem(ctx, 'dpoc') ? ' O DPOC pesa a favor de observar.' : ''); }, 'sbpt2018'),
    criterio('dpoc_app', 'dpoc_exacerbada', 'DPOC, ou fumante com mais de 40 anos, com chiado (regra do app)', dpoc,
      function (ctx) { return 'Exacerbação.' + (tem(ctx, 'dpoc') ? '' : ' Ainda sem diagnóstico: precisa de espirometria depois.') + ' Alvo de saturação: 88 a 92%. Antes de fechar, afaste pneumotórax, coração, pneumonia e embolia.'; }, 'caep_dpoc'),
    criterio('asma_app', 'crise_asma', 'Chiado difuso em asmático, ou em adulto com menos de 50 anos (regra do app)', asma,
      function (ctx) { return 'Crise ' + gravidadeAsma(ctx) + '.' + (tem(ctx, 'uti_por_asma') ? ' Já foi à UTI por asma: observe por 4 horas ou mais.' : '') + ' Trate agora e reavalie em 1 hora.'; }, 'msf_asma'),
    criterio('derrame_app', 'derrame_pleural', 'Líquido na pleura', derrame,
      'Base muda com som surdo, ultrassom ou radiografia. Um lado só precisa de punção para saber a causa. Com febre, pode ser pus.', 'raciocinio'),
    criterio('anemia_app', 'anemia', 'Mucosa pálida com sangramento ou pulmão limpo (regra do app)', anemia,
      'Falta quem carregue o oxigênio. Precisa de hemoglobina hoje e de achar por onde perde.', 'raciocinio'),
    criterio('virose_app', 'virose_respiratoria', 'Síndrome gripal com pulmão sem foco', function (ctx) { return virose(ctx) && !bronco(ctx); },
      function (ctx) { return srag(ctx) ? 'Gripe ou covid com sinal de gravidade: síndrome respiratória aguda grave. Interna, com oseltamivir.' : 'Febre com tosse e pulmão sem foco.' + (riscoGripe(ctx).length ? ' Tem condição de risco (' + riscoGripe(ctx).join(', ') + '): oseltamivir sem esperar teste.' : ' Sem condição de risco: sintomático e retorno explicado.'); }, 'ms_influenza'),
    criterio('ansiedade_app', 'ansiedade', 'Crise de ansiedade com pulmão, saturação e pernas normais (regra do app)', function (ctx) {
      return ansiosoCalmo(ctx) && pulmaoLimpo(ctx) && !outraFora(ctx) && !febreQ(ctx) && !alterado(ctx, 'mucosas_palidas') && (!alterado(ctx, 'respiracao_funda') || fundaExplicada(ctx)) && !tepAberto(ctx);
    }, 'O resto foi afastado, e a história fecha. Diga que a falta de ar é real e explique o que o corpo fez.', 'raciocinio'),
    criterio('inespecifica_app', 'inespecifica', 'Tudo respondido e examinado, sem sinal de alarme (regra do app)',
      function (ctx) {
        return !faltaParaAlta(ctx, 'inespecifica').length && !barreirasAlta(ctx, 'inespecifica').length && !REDFLAGS.some(function (f) { return f.quando(ctx); }) &&
          !CRITERIOS.some(function (k) { return k.id !== 'inespecifica_app' && k.quando(ctx); });
      }, 'O que mata ficou longe, e a causa não apareceu. Diga isso com clareza e marque a consulta.', 'raciocinio')
  ];
  function outraFora(ctx) { return obstrucao(ctx) || pneumotorax(ctx) || co(ctx) || arritmia(ctx) || isquemia(ctx) || esforcoGrave(ctx); }

  // ---------- Red flags ----------
  // duvida: true = pergunta em aberto; some quando é respondida e segura a alta, sem mandar transferir.
  function flag(id, quando, texto, acao, fonte, duvida) { return { id: id, quando: quando, texto: texto, acao: acao, fonte: fonte, duvida: !!duvida }; }
  function sepse(ctx) { return (febreQ(ctx) || infectado(ctx)) && malPerfundido(ctx); }
  var REDFLAGS = [
    flag('rf_obstrucao', function (ctx) { return obstrucao(ctx) && !alergico(ctx); }, 'Via aérea alta em risco.', 'Sentado, oxigênio, sem mexer na garganta. Material de intubação e de cricotireoidostomia ao lado. Transferir.', 'raciocinio'),
    flag('rf_anafilaxia', alergico, 'Anafilaxia provável.', 'Adrenalina IM na coxa agora. Abra o capítulo de reação alérgica.', 'wao2020'),
    flag('rf_hipertensivo', hipertensivo, 'Pneumotórax hipertensivo.', 'Agulha calibrosa agora, no 4º ou 5º espaço, linha axilar média, e dreno em seguida. Não espere radiografia.', 'msd_pneu'),
    flag('rf_silencioso', broncoAmeaca, 'Crise com risco de vida: tórax silencioso, sonolência, cianose ou pressão baixa.', 'Salbutamol com ipratrópio sem parar, corticoide, magnésio e preparo para intubar. Compare os dois pulmões: pode ser pneumotórax.', 'msf_asma'),
    flag('rf_insuf', function (ctx) { return esforcoGrave(ctx) && !bronco(ctx) && !(ansiosoCalmo(ctx) && !ameaca(ctx) && !spo2Grave(ctx) && !acima(ctx, 'fr', 30)); }, 'Insuficiência respiratória.', 'Sentado, monitor, oxigênio só se a saturação pedir. Trate enquanto pergunta.', 'raciocinio'),
    flag('rf_sepse', sepse, 'Infecção com má perfusão ou confusão: sepse.', 'Antibiótico na primeira hora e capítulo de hipotensão.', 'hcuftm2026'),
    flag('rf_perfusao', function (ctx) { return malPerfundido(ctx) && !sepse(ctx); }, 'Falta de ar com pressão baixa, enchimento lento ou consciência alterada.', 'Monitor, dois acessos e capítulo de hipotensão. Pense em embolia, coração, pneumotórax e sangramento.', 'choque_app'),
    flag('rf_edema', edema, 'Edema agudo de pulmão.', 'Sentado com as pernas para baixo, pressão positiva se houver, nitrato se a pressão deixar, furosemida e ECG.', 'sbc_ic2018'),
    flag('rf_supra', function (ctx) { return sim(ctx, 'ecg_supra'); }, 'Supra de ST.', 'Abra o capítulo de dor torácica: reperfusão agora.', 'esc2023'),
    flag('rf_sca', function (ctx) { return isquemia(ctx) && !sim(ctx, 'ecg_supra'); }, 'Isquemia no coração, mesmo sem dor.', 'Monitor, AAS se liberado, ECG seriado e vaga com cardiologia.', 'esc2023'),
    flag('rf_tep', tep, 'Suspeita forte de embolia pulmonar.', 'Oxigênio se precisar, enoxaparina se não houver contraindicação e transferência para angiotomografia.', 'esc2019tep'),
    flag('rf_aorta', function (ctx) { return sim(ctx, 'dor_rasga') || alterado(ctx, 'pulsos_pa_bracos'); }, 'Suspeita de dissecção de aorta.', 'Sem AAS e sem enoxaparina. Abra o capítulo de dor torácica.', 'sbc_dor'),
    flag('rf_acidose', acidose, 'Respiração de acidose.', 'Glicemia, ECG e acesso. Cetoacidose, rim ou sepse: transferir.', 'sbd_cad'),
    flag('rf_co', co, 'Exposição a monóxido de carbono.', 'Oxigênio a 100% com reservatório. Não confie na saturação. Avise de outras vítimas no local.', 'raciocinio'),
    flag('rf_arritmia', arritmia, 'Arritmia com falta de ar.', 'Monitor e desfibrilador ao lado. Instável: cardioversão sincronizada.', 'choque_app'),
    flag('rf_srag', srag, 'Síndrome respiratória aguda grave por vírus.', 'Máscara no paciente, oxigênio, oseltamivir agora e internação. Notificar.', 'ms_influenza'),
    flag('rf_sem_resposta', semResposta, 'Não melhorou com o tratamento.', 'É internação. Reveja pneumotórax, embolia, coração e corpo estranho.', 'msd_asma'),
    flag('rf_pre_eclampsia', function (ctx) { return (gestante(ctx) || tem(ctx, 'puerperio')) && (acima(ctx, 'pas', 139) || acima(ctx, 'pad', 89)); }, 'Pressão alta com falta de ar na gestação ou no pós-parto.', 'Pense em pré-eclâmpsia com edema de pulmão. Fale com a obstetrícia agora.', 'raciocinio', true),
    flag('rf_pre_eclampsia_grave', function (ctx) { return (gestante(ctx) || tem(ctx, 'puerperio')) && (acima(ctx, 'pas', 159) || acima(ctx, 'pad', 109)); }, 'Pressão de 160 x 110 ou mais com falta de ar na gestação ou no pós-parto.', 'Transferir para maternidade de referência. Combinar magnésio e anti-hipertensivo.', 'raciocinio'),
    flag('rf_bronco_grave', function (ctx) { return broncoGrave(ctx) && !broncoAmeaca(ctx); }, 'Crise grave.', 'Salbutamol com ipratrópio a cada 20 minutos, corticoide já, e avise a referência. Reavalie em 1 hora.', 'msf_asma', true),
    flag('rf_chiado_novo', chiadoNovo, 'Primeiro chiado depois dos 50 anos.', 'Não feche asma. ECG, linhas B no ultrassom ou radiografia: pode ser coração.', 'raciocinio', true),
    flag('rf_ecg', function (ctx) { return pedeEcg(ctx) && !ecgLido(ctx) && !graveFechado(ctx); }, 'Falta o ECG.', 'Faça agora. Falta de ar pode ser o único sinal de infarto.', 'sbc_dor', true),
    flag('rf_sem_tropo', function (ctx) { return pedeTropo(ctx) && op(ctx, 'troponina', 'nao_tenho') && !graveFechado(ctx); }, 'Suspeita do coração, sem troponina na unidade.', 'Repita o ECG e combine a dosagem na referência. ECG normal sozinho não libera.', 'sbc_dor', true),
    flag('rf_tep_aberto', function (ctx) { return tepAberto(ctx) && !graveFechado(ctx); }, 'Embolia pulmonar ainda não afastada.', 'Sem D-dímero e sem PERC negativo, falta exame. Comprima as veias da perna e combine a investigação na referência.', 'sbc_dor', true),
    flag('rf_neuromuscular', function (ctx) { return sim(ctx, 'fraqueza'); }, 'Falta de ar com fraqueza muscular.', 'Monitor, material de via aérea e transferência para UTI. Sem magnésio e sem sedar antes de estar pronto para ventilar.', 'raciocinio'),
    flag('rf_sincope', function (ctx) { return sim(ctx, 'sincope'); }, 'Falta de ar com desmaio.', 'Monitor e observação. Reveja embolia, arritmia, infarto e sangramento.', 'raciocinio', true),
    flag('rf_hemoptise', function (ctx) { return sim(ctx, 'hemoptise') && !tep(ctx); }, 'Escarro com sangue.', 'Radiografia. Embolia, pneumonia, tuberculose e câncer. Tosse há 3 semanas ou mais: máscara e pesquisa de tuberculose.', 'raciocinio', true)
  ];

  // Crise grave conta mesmo depois que melhora: a tela guarda a primeira medida.
  REDFLAGS.forEach(function (f) { if (f.id === 'rf_bronco_grave') { f.guarda = true; } });

  // ---------- Remédios da unidade ----------
  function passo(ordem, id, texto, curta, dose, porque, fonte, se) {
    var p = { ordem: ordem, id: id, texto: texto, dose: dose ? (typeof dose === 'function' ? dose : fixa(dose)) : fixa(null), porque: porque, fonte: fonte, conferir: true };
    if (curta) { p.doseCurta = typeof curta === 'function' ? curta : fixa(curta); }
    if (se) { p.se = se; }
    return p;
  }
  function alergia(ctx) { return tem(ctx, 'alergia_conhecida') ? ' Alergia marcada: conferir o nome antes.' : ''; }
  var SEM_PESO = ' Informe o peso para calcular.';

  // Fumante com chiado, mesmo sem diagnóstico: alvo baixo no oxigênio; o corte da alta não muda.
  function alvoO2(ctx) { return alvoBaixo(ctx) || dpoc(ctx); }
  function oxigenio(ordem) {
    return [
      passo(ordem, 'oxigenio', 'Oxigênio só se a saturação pedir, no alvo certo.', function (ctx) { return alvoO2(ctx) ? 'Oxigênio: alvo de 88 a 92%' : congesto(ctx) || isquemia(ctx) ? 'Oxigênio: manter SpO2 acima de 90%' : 'Oxigênio: alvo de 94 a 98%'; }, function (ctx) {
        if (alvoO2(ctx)) { return 'Cateter nasal 1 a 2 L/min, subindo aos poucos. Alvo de 88 a 92%. Se passar de 92%, baixe. Sonolência: gás carbônico alto, ventile.'; }
        if (congesto(ctx) || isquemia(ctx)) { return 'Começar se a SpO2 estiver abaixo de 90%, por cateter ou máscara, 3 a 5 L/min. Manter acima de 90%. Se não basta: reservatório ou pressão positiva.'; }
        return 'Alvo de 94 a 98% (MSF 2023, na asma grave; para outras causas, faixa não confirmada). A GINA usa 93 a 95% na asma. Cateter até 5 L/min; se não basta, máscara com reservatório.';
      }, 'Falta de oxigênio mata; excesso também atrapalha. No DPOC, o excesso manda sangue para áreas mal ventiladas e o gás carbônico sobe.', 'sbc_ic2018', function (ctx) { return sv(ctx, 'spo2') !== null && (alvoO2(ctx) ? abaixo(ctx, 'spo2', 88) : (congesto(ctx) || isquemia(ctx)) ? abaixo(ctx, 'spo2', 90) : abaixo(ctx, 'spo2', 94)); }),
      passo(ordem, 'medir_spo2', 'Medir a saturação antes de decidir oxigênio.', 'Medir a SpO2', null, 'Sem o número, não dá para acertar o alvo.', 'raciocinio', function (ctx) { return sv(ctx, 'spo2') === null; })
    ];
  }
  function ipraCuidado(ctx) { return (tem(ctx, 'glaucoma') ? ' Glaucoma: usar bocal ou máscara bem vedada, longe do olho.' : '') + (tem(ctx, 'prostata') ? ' Próstata aumentada: vigiar se urina.' : ''); }
  function salbutamol(ordem) {
    return passo(ordem, 'salbutamol', 'Salbutamol com espaçador, ou por nebulização se ele não consegue puxar.', 'Salbutamol 4 a 10 jatos com espaçador', function (ctx) {
      return 'Salbutamol 100 mcg/jato: 4 a 10 jatos com espaçador, um de cada vez, a cada 20 min, 3 vezes. Ou nebulização de 2,5 a 5 mg a cada 20 min, 3 vezes (na solução de 5 mg/mL: 2,5 mg = 0,5 mL; 5 mg = 1 mL, completado com SF 0,9%). Crise grave: 5 mg.' +
        (perfilDpoc(ctx) ? ' No DPOC, o número de jatos não está confirmado na fonte: foi levado da asma.' : '') + (alvoBaixo(ctx) ? ' Nebulizar com ar comprimido, ou com oxigênio por pouco tempo.' : '') + (tem(ctx, 'betabloqueador') ? ' Usa betabloqueador: pode responder menos.' : '') + (isquemia(ctx) || arritmia(ctx) ? ' Coração em sofrimento: com monitor.' : '') + alergia(ctx);
    }, 'Relaxa o músculo do brônquio em minutos. Com espaçador, chega ao pulmão tanto quanto a nebulização.', 'msd_asma');
  }
  function ipratropio(ordem, se) {
    return passo(ordem, 'ipratropio', 'Ipratrópio na mesma nebulização, na primeira hora.', 'Ipratrópio 0,5 mg junto do salbutamol', function (ctx) { return 'Ipratrópio 0,5 mg por nebulização a cada 20 min, 3 vezes, junto do salbutamol. Sem nebulizador: 4 a 8 jatos de 20 mcg a cada 20 min. Frasco de 0,25 mg/mL: 0,5 mg = 2 mL.' + ipraCuidado(ctx) + alergia(ctx); },
      'O nervo vago também aperta o brônquio. O ipratrópio corta esse sinal, e os dois juntos abrem mais.', 'msf_asma', se);
  }
  function podeOral(ctx) { return !op(ctx, 'fala', 'nao_fala') && !consciencia(ctx) && !alterado(ctx, 'torax_silencioso'); }
  function corticoide(ordem) {
    return [
      passo(ordem, 'prednisona', 'Corticoide por boca já na primeira hora.', 'Prednisona 40 mg por boca', function (ctx) {
        return (perfilDpoc(ctx) ? 'Prednisona 40 mg por boca, 1 vez ao dia, por 5 dias.' : 'Prednisona ou prednisolona 40 a 50 mg por boca, 1 vez ao dia, pela manhã, por 5 a 7 dias.') + (tem(ctx, 'diabetes') ? ' Diabético: a glicemia vai subir; medir em casa.' : '') + alergia(ctx);
      }, 'Desincha a parede do brônquio. Leva horas para agir: por isso não se espera. Curso curto não precisa de redução gradual.', 'gina2025', podeOral),
      passo(ordem, 'hidrocortisona', 'Não consegue engolir: hidrocortisona na veia.', 'Hidrocortisona 100 mg EV', function (ctx) { var p = peso(ctx); return 'Hidrocortisona ' + (p === null ? '4 mg/kg, máximo de 100 mg, EV a cada 6 h por 24 h.' + SEM_PESO : br(Math.min(4 * p, 100), 0) + ' mg EV a cada 6 h por 24 h (4 mg/kg, máximo de 100 mg).') + alergia(ctx); },
        'Mesmo efeito da via oral. Não age mais rápido.', 'msf_asma', function (ctx) { return !podeOral(ctx); })
    ];
  }
  function podeMagnesio(ctx) { return sv(ctx, 'pas') !== null && sv(ctx, 'pas') >= 100 && !algumDe(ctx, ['drc', 'dialise']) && !sim(ctx, 'fraqueza'); }
  function magnesio(ordem) {
    var vale = function (ctx) { return broncoGrave(ctx) || semResposta(ctx); };
    return [
      passo(ordem, 'magnesio', 'Sulfato de magnésio na veia, se a crise é grave e não cedeu.', 'Magnésio 2 g EV em 20 min', 'Sulfato de magnésio 2 g EV em 20 min, dose única, diluído em SF 0,9%, medindo a pressão. 2 g = 4 mL da ampola a 50% ou 20 mL da ampola a 10%: conferir a concentração no rótulo.',
        'Atrapalha a entrada de cálcio no músculo do brônquio, e ele relaxa. Também abre vaso: por isso a pressão.', 'gina2025', function (ctx) { return vale(ctx) && podeMagnesio(ctx); }),
      passo(ordem, 'magnesio_falta', 'Magnésio: ver o que impede.', 'Magnésio: ver o que falta', function (ctx) { return (sv(ctx, 'pas') === null ? 'Falta medir a pressão. ' : abaixo(ctx, 'pas', 100) ? 'Pressão baixa: não aplicar. ' : '') + (algumDe(ctx, ['drc', 'dialise']) ? 'Doença renal: o magnésio se acumula e pode parar a respiração. Decidir com a referência. ' : '') + (sim(ctx, 'fraqueza') ? 'Fraqueza muscular: não aplicar.' : ''); },
        'Pressão e rim decidem se ele é seguro. Corte de 100 mmHg: regra do app.', 'raciocinio', function (ctx) { return vale(ctx) && !podeMagnesio(ctx); })
    ];
  }

  // Edema agudo. SBC 2018: vasodilatador no fluxo de PAS acima de 110.
  function semNitrato(ctx) {
    var L = [];
    if (abaixo(ctx, 'pas', 111)) { L.push('PAS de 110 mmHg ou menos'); }
    if (tem(ctx, 'sildenafila') || sim(ctx, 'usou_sildenafila')) { L.push('remédio para ereção em 48 h'); }
    if (sim(ctx, 'estenose_aortica')) { L.push('estenose aórtica'); }
    if (sim(ctx, 'ecg_supra')) { L.push('supra de ST: ver V3R e V4R no capítulo de dor torácica antes'); }
    if (malPerfundido(ctx)) { L.push('má perfusão'); }
    if (abaixo(ctx, 'fc', 50)) { L.push('FC abaixo de 50'); }
    return L;
  }
  function faltaNitrato(ctx) {
    var L = [];
    if (sv(ctx, 'pas') === null) { L.push('medir a pressão'); }
    if (sv(ctx, 'fc') === null) { L.push('medir o pulso'); }
    if (!tem(ctx, 'sildenafila') && !respondida(ctx, 'usou_sildenafila')) { L.push('remédio para ereção'); }
    if (!respondida(ctx, 'estenose_aortica')) { L.push('estenose aórtica'); }
    if (op(ctx, 'ecg_resultado', 'isquemia') && !respondida(ctx, 'ecg_supra')) { L.push('se há supra de ST'); }
    return L;
  }
  function podeNitrato(ctx) { return edema(ctx) && !semNitrato(ctx).length && !faltaNitrato(ctx).length; }
  function nitrato(ordem) {
    return [
      passo(ordem, 'nitrato', 'Nitrato sublingual agora. Se a pressão está muito alta, é ele que alivia.', 'Isossorbida 5 mg sublingual', function (ctx) { return 'Dinitrato de isossorbida 5 mg sublingual. Repetir uma vez em 10 min, medindo a pressão antes.' + (alterado(ctx, 'ausculta_cardiaca') ? ' Ausculta alterada: se há sopro forte no foco aórtico, não usar.' : '') + alergia(ctx); },
        'Abre as veias e segura o sangue longe do pulmão. Em dose maior, abre a artéria e o coração esvazia. Age em minutos, antes do diurético.', 'msf_ic', podeNitrato),
      passo(ordem, 'nitroglicerina', 'Com bomba e pressão ainda alta: nitroglicerina na veia.', 'Nitroglicerina 10 a 20 mcg/min, com bomba', 'Nitroglicerina 10 a 20 mcg/min EV em bomba. Subir 10 a 20 mcg/min a cada 15 min, até 200 mcg/min. Parar se a PAS chegar a 110 mmHg (regra do app).',
        'Mesmo efeito, com controle fino: se a pressão cai, desliga e passa em minutos.', 'sbc_ic2018', function (ctx) { return podeNitrato(ctx) && parte(ctx, 'recurso').bomba !== 'nao'; }),
      passo(ordem, 'nitrato_falta', 'Nitrato: ver o que falta ou impede.', function (ctx) { return semNitrato(ctx).length ? 'Sem nitrato neste caso' : 'Antes do nitrato: ver o que falta'; }, function (ctx) { var a = semNitrato(ctx), b = faltaNitrato(ctx); return (a.length ? 'NÃO APLICAR: ' + a.join('; ') + '. ' : '') + (b.length ? 'Falta: ' + b.join('; ') + '.' : ''); },
        'Ele derruba a pressão de quem depende do sangue que volta.', 'sbc_ic2018', function (ctx) { return edema(ctx) && !podeNitrato(ctx); })
    ];
  }
  function furosemida(ordem) {
    return [
      passo(ordem, 'furosemida', 'Furosemida na veia.', function (ctx) { return tem(ctx, 'furosemida_uso') ? 'Furosemida EV: dose de casa, ou até o dobro' : 'Furosemida 20 a 40 mg EV'; }, function (ctx) {
        return (tem(ctx, 'furosemida_uso') ? 'Já usa em casa: EV na mesma dose diária que toma, ou até o dobro. ' : 'Furosemida 20 a 40 mg EV em bolus (2 a 4 mL da ampola de 10 mg/mL). O MSF usa 40 a 80 mg no edema agudo. ') + 'Medir a urina em 1 a 2 h (prazo: regra do app).' + (algumDe(ctx, ['drc', 'dialise']) ? ' Doença renal: responde menos. Dialítico que quase não urina precisa de diálise.' : '') + (acima(ctx, 'pas', 159) ? ' Pressão muito alta: o nitrato vem antes.' : '') + alergia(ctx);
      }, 'Tira água pelo rim, mas leva tempo. No pico de pressão, o problema é mais resistência que excesso de água.', 'sbc_ic2018', function (ctx) { return congesto(ctx) && sv(ctx, 'pas') !== null && !hipotenso(ctx); }),
      passo(ordem, 'furosemida_falta', 'Antes da furosemida: pressão.', 'Furosemida: ver a pressão', function (ctx) { return hipotenso(ctx) ? 'NÃO APLICAR: PAS abaixo de 90 mmHg. Capítulo de hipotensão, choque cardiogênico.' : 'Falta medir a pressão.'; }, 'Com a bomba falhando, tirar volume derruba o que resta.', 'sbc_ic2018', function (ctx) { return congesto(ctx) && (sv(ctx, 'pas') === null || hipotenso(ctx)); })
    ];
  }
  function vni(ordem) {
    return passo(ordem, 'vni', 'Pressão positiva agora, com ele acordado e você ao lado.', 'VNI agora', 'Indicação da SBC: FR acima de 25 e SpO2 abaixo de 90%, com congestão. Pressões iniciais: não confirmadas nesta rodada; usar o protocolo local. Não usar com sonolência que não protege a via aérea, vômito, pressão baixa ou pneumotórax. Reavaliar em 1 hora.',
      'Empurra a água de volta para o capilar e mantém o alvéolo aberto. No DPOC, faz a força que o músculo cansado não faz.', 'sbc_ic2018', function (ctx) { return op(ctx, 'vni', 'tenho') && !pneumotorax(ctx) && !hipotenso(ctx) && !consciencia(ctx); });
  }

  // Antitrombóticos
  function aortaDuvida(ctx) { return sim(ctx, 'dor_rasga') || alterado(ctx, 'pulsos_pa_bracos'); }
  function faltaDor(ctx) { return !respondida(ctx, 'dor_toracica') || (sim(ctx, 'dor_toracica') && (!nao(ctx, 'dor_rasga') || !normal(ctx, 'pulsos_pa_bracos'))); }
  function podeAas(ctx) { return isquemia(ctx) && !aortaDuvida(ctx) && !faltaDor(ctx) && nao(ctx, 'sangramento') && nao(ctx, 'tem_alergia_aas') && !alergicoAas(ctx); }
  function podeEnoxa(ctx) { return tep(ctx) && !aortaDuvida(ctx) && !faltaDor(ctx) && nao(ctx, 'sangramento') && nao(ctx, 'operou_recente') && !tem(ctx, 'anticoagulante') && !alterado(ctx, 'us_liquido_coracao') && !alterado(ctx, 'neurologico'); }
  function faltaAnti(ctx, soAas) {
    var contra = [], falta = [];
    if (aortaDuvida(ctx)) { contra.push('suspeita de dissecção'); }
    if (sim(ctx, 'sangramento')) { contra.push('sangramento recente: decidir com a referência'); }
    if (soAas && alergicoAas(ctx)) { contra.push('alergia a AAS: combinar clopidogrel com a referência'); }
    if (!soAas && tem(ctx, 'anticoagulante')) { contra.push('já usa anticoagulante: anotar nome e hora da última dose'); }
    if (!soAas && alterado(ctx, 'us_liquido_coracao')) { contra.push('líquido em volta do coração'); }
    if (!soAas && alterado(ctx, 'neurologico')) { contra.push('alteração neurológica: afastar sangramento no cérebro'); }
    if (!soAas && sim(ctx, 'operou_recente')) { falta.push('decidir já com o cirurgião e a referência'); }
    if (!respondida(ctx, 'sangramento')) { falta.push('sangramento recente'); }
    if (!respondida(ctx, 'dor_toracica')) { falta.push('dor no peito'); }
    if (sim(ctx, 'dor_toracica') && !respondida(ctx, 'dor_rasga')) { falta.push('se a dor rasga ou vai para as costas'); }
    if (sim(ctx, 'dor_toracica') && !normal(ctx, 'pulsos_pa_bracos') && !alterado(ctx, 'pulsos_pa_bracos')) { falta.push('pulso e pressão nos dois braços'); }
    if (soAas && !alergicoAas(ctx) && !nao(ctx, 'tem_alergia_aas')) { falta.push('alergia a AAS'); }
    if (!soAas && !respondida(ctx, 'operou_recente')) { falta.push('cirurgia ou trauma em 3 semanas'); }
    return (contra.length ? 'NÃO APLICAR: ' + contra.join('; ') + '. ' : '') + (falta.length ? 'Falta: ' + falta.join('; ') + '.' : '');
  }
  function aas(ordem) {
    return [
      passo(ordem, 'aas', 'AAS mastigado.', 'AAS 2 a 3 comprimidos de 100 mg, mastigar', function (ctx) { return 'AAS 160 a 325 mg: 2 a 3 comprimidos de 100 mg, mastigados, uma vez.' + (tem(ctx, 'asma') ? ' Asmático: confirmar que já tomou AAS ou anti-inflamatório sem crise.' : '') + alergia(ctx); }, 'A plaqueta gruda na placa rompida e chama outras. O AAS desliga esse chamado.', 'sbc2015', podeAas),
      passo(ordem, 'aas_falta', 'Antes do AAS: ver o que falta.', 'Antes do AAS: ver o que falta', function (ctx) { return faltaAnti(ctx, true); }, 'Na dissecção e no sangramento ele agrava.', 'sbc_dor', function (ctx) { return isquemia(ctx) && !podeAas(ctx); })
    ];
  }
  function doseEnoxa(ctx) {
    var p = peso(ctx), rim = ' Clearance abaixo de 30 mL/min: 1 mg/kg a cada 24 h.';
    if (algumDe(ctx, ['drc', 'dialise'])) { return 'Doença renal: calcular o clearance antes. Abaixo de 30 mL/min, 1 mg/kg SC a cada 24 h; de 30 para cima, 1 mg/kg a cada 12 h. Diálise: decidir com a referência.'; }
    if (p === null) { return 'Enoxaparina 1 mg/kg SC a cada 12 h.' + SEM_PESO + rim; }
    if (p > 150) { return 'Enoxaparina 1 mg/kg SC a cada 12 h. Acima de 150 kg o app não calcula: conferir com a referência.' + rim; }
    return 'Enoxaparina ' + br(p, 0) + ' mg SC a cada 12 h (1 mg/kg).' + rim + (gestante(ctx) ? ' Gestante: avisar a obstetrícia da hora da dose.' : '');
  }
  function enoxa(ordem) {
    return [
      passo(ordem, 'enoxaparina', 'Enoxaparina em dose de tratamento.', 'Enoxaparina SC, dose de tratamento', doseEnoxa, 'Impede o coágulo de crescer. Avise a hora da dose: muda o que farão na chegada.', 'bula_enoxa', podeEnoxa),
      passo(ordem, 'enoxaparina_falta', 'Antes da enoxaparina: afastar sangramento e dissecção.', 'Antes da enoxaparina: ver o que falta', function (ctx) { return faltaAnti(ctx, false); }, 'O anticoagulante agrava os dois. São poucos cliques.', 'sbc_dor', function (ctx) { return tep(ctx) && !podeEnoxa(ctx); })
    ];
  }

  // Oseltamivir: Ministério da Saúde, 2023.
  // Quadro gripal com saturação baixa ou esforço trata mesmo com pneumonia ou chiado junto.
  function gripeGrave(ctx) { return gripal(ctx) && (abaixo(ctx, 'spo2', alvoBaixo(ctx) ? 88 : 95) || esforcoGrave(ctx) || hipotenso(ctx)); }
  function indicaOseltamivir(ctx) { return (gripal(ctx) || srag(ctx)) && (srag(ctx) || gripeGrave(ctx) || riscoGripe(ctx).length > 0); }
  function doseOseltamivir(ctx) {
    if (tem(ctx, 'dialise')) { return 'Hemodiálise: oseltamivir 30 mg depois de cada sessão, por 5 dias. Diálise peritoneal: 30 mg em dose única, após a troca.' + alergia(ctx); }
    if (tem(ctx, 'drc')) { return 'Doença renal: calcular o clearance. Acima de 60 mL/min, 75 mg a cada 12 h; de 30 a 60, 30 mg a cada 12 h; de 10 a 30, 30 mg uma vez ao dia. Por 5 dias.' + alergia(ctx); }
    return 'Oseltamivir 75 mg (1 cápsula) por boca a cada 12 h, por 5 dias.' + (anos(ctx, 65) ? ' Conferir a creatinina: com clearance de 60 mL/min ou menos, a dose muda.' : '') + (gestante(ctx) ? ' Pode na gestação, em qualquer idade gestacional.' : '') + alergia(ctx);
  }
  function oseltamivir(ordem) {
    return passo(ordem, 'oseltamivir', 'Oseltamivir hoje, sem esperar teste.', function (ctx) { return tem(ctx, 'dialise') ? 'Oseltamivir: dose da diálise' : tem(ctx, 'drc') ? 'Oseltamivir: dose pelo clearance' : 'Oseltamivir 75 mg, 12 em 12 h, 5 dias'; }, doseOseltamivir, 'O vírus se multiplica mais nos primeiros dois dias: quanto antes, melhor. Em quem tem risco ou está grave, ainda vale depois das 48 horas. Vacina não dispensa.', 'ms_influenza', indicaOseltamivir);
  }
  function antitermico(ordem) {
    return [
      passo(ordem, 'dipirona', 'Febre ou dor: dipirona.', 'Dipirona 1 g', function (ctx) { return 'Dipirona 500 mg a 1 g por boca, até 4 vezes ao dia. EV: 1 g lenta, no máximo 1 mL por minuto.' + alergia(ctx); }, 'Cada grau a menos baixa pulso e respiração, e deixa o exame mais claro.', 'bula_dipirona', function (ctx) { return febreQ(ctx) && !gestante(ctx) && !amamenta(ctx) && !abaixo(ctx, 'pas', 100) && !alergicoAas(ctx); }),
      passo(ordem, 'paracetamol', 'Febre: paracetamol neste caso.', 'Paracetamol 750 mg por boca', 'Paracetamol 750 mg por boca a cada 6 h; máximo de 4 comprimidos por dia.', 'É a escolha na gestação e em quem tem pressão baixa ou alergia a anti-inflamatório.', 'bula_paracetamol', function (ctx) { return febreQ(ctx) && podeOral(ctx) && (gestante(ctx) || amamenta(ctx) || abaixo(ctx, 'pas', 100) || malPerfundido(ctx) || alergicoAas(ctx)); })
    ];
  }
  function transferir(ordem, texto, curta) { return passo(ordem, 'transferencia', texto, curta || 'Acionar a transferência agora', null, 'Aqui você ganha tempo. Quem resolve é o hospital com o recurso.', 'raciocinio'); }
  function monitor(ordem) { return passo(ordem, 'monitor', 'Sentado, monitor, acesso venoso e bolsa-máscara ao lado.', 'Sentado, monitor, acesso', null, 'Sentado, o diafragma desce e a água fica nas bases. Quem respira mal piora se deitar.', 'raciocinio'); }
  function evitar(texto, porque, fonte) { return { texto: texto, porque: porque, fonte: fonte }; }
  function observar(tempo, porque, fonte) { return { tempo: typeof tempo === 'function' ? tempo : fixa(tempo), porque: porque, fonte: fonte }; }
  function rever(texto, porque) { return passo(1, 'rever', texto, null, null, porque, 'raciocinio'); }
  function hospital(destinoTexto, passos, reverPasso, evita, transfere) {
    return { destino: 'transferencia', destinoTexto: destinoTexto, passos: passos, seNaoResponder: [].concat(reverPasso), evitar: evita, criteriosAlta: ['Sem alta com esta suspeita'],
      observacao: observar('Até a transferência, com monitor. FR, saturação, PA, FC e fala a cada 15 min (intervalo: regra do app).', 'A piora respiratória avisa pela fala e pela FR antes da saturação.', 'raciocinio'), transferirSe: transfere };
  }
  var SEDAR = evitar('Sedar quem está agitado e sem ar.', 'A agitação é falta de oxigênio. O sedativo tira a força que ainda o mantém.', 'msd_asma');
  var ESPACADOR = 'Agitar, encaixar, soltar o ar, um jato, puxar devagar pela boca e segurar por uns 10 segundos (tempo não confirmado). Um jato por vez. Peça para ele repetir na sua frente.';

  var CONDUTAS = {
    obstrucao_alta: hospital('Transferir para lugar com via aérea avançada e broncoscopia. Acompanhe na ambulância.', [].concat(
      passo(1, 'adrenalina', 'Placas ou inchaço no rosto: adrenalina no músculo da coxa, agora.', function (ctx) { var p = peso(ctx); return 'Adrenalina ' + (p !== null && p < 50 ? br(p / 100, 2) : '0,5') + ' mg IM na coxa'; }, function (ctx) { var p = peso(ctx); return 'Adrenalina 1 mg/mL, sem diluir: ' + (p !== null && p < 50 ? br(p / 100, 2) + ' mg = ' + br(p / 100, 2) + ' mL' : '0,5 mg = 0,5 mL') + ' IM na lateral da coxa (0,01 mg/kg, máximo de 0,5 mg). Repetir em 5 a 15 min se não melhorar. Seguir no capítulo de reação alérgica.'; }, 'Fecha o vaso que incha a garganta e abre o brônquio, ao mesmo tempo.', 'wao2020', alergico),
      passo(1, 'desengasgo', 'Engasgou, não tosse e não fala: 5 batidas nas costas e 5 compressões no abdome, alternando.', 'Manobras de desengasgo', 'Desmaiou: iniciar RCP e olhar a boca a cada ciclo. Gestante no fim da gravidez ou obeso: compressão no tórax. Protocolo por treinamento de suporte básico; fonte não aberta nesta rodada.', 'A pressão súbita no tórax empurra o objeto para fora.', 'raciocinio', function (ctx) { return sim(ctx, 'engasgo') && op(ctx, 'fala', 'nao_fala'); }),
      passo(1, 'tossir', 'Ainda tosse e fala: deixe tossir, sentado. Não bata nas costas.', 'Deixar tossir, sentado', null, 'A tosse dele é mais forte que a sua manobra. Bater pode encaixar o objeto de vez.', 'raciocinio', function (ctx) { return sim(ctx, 'engasgo') && !op(ctx, 'fala', 'nao_fala'); }),
      passo(1, 'garganta', 'Sentado como ele preferir. Não deitar, não usar abaixador, não sedar.', 'Sentado, sem mexer na garganta', null, 'Deitado, o tecido inchado cai para trás e fecha o que sobrou.', 'raciocinio', function (ctx) { return sim(ctx, 'estridor') || alterado(ctx, 'via_aerea'); }),
      oxigenio(2),
      passo(3, 'via_aerea', 'Separar tubo fino, laringoscópio, bolsa-máscara e material de cricotireoidostomia.', 'Preparar via aérea e cricotireoidostomia', null, 'Se fechar, são minutos. O material tem de estar aberto antes.', 'raciocinio'),
      transferir(4, 'Avisar "via aérea em risco". Engasgo que melhorou também vai: o objeto pode estar no brônquio.')),
      rever('Não passa ar e não intuba: cricotireoidostomia.', 'A membrana cricotireóidea fica abaixo da obstrução alta.'),
      [evitar('Tratar estridor como asma.', 'A bombinha não alcança a garganta, e o tempo passa.', 'raciocinio'), evitar('Colocar o dedo às cegas na boca.', 'Empurra o objeto para baixo.', 'raciocinio')], ['Todo estridor', 'Todo engasgo com sintoma que ficou']),

    pneumotorax: hospital('Transferir: precisa de imagem, decisão sobre dreno e observação.', [].concat(
      passo(1, 'descomprimir', 'Descomprimir agora com agulha, no lado mudo.', 'Agulha no 4º ou 5º espaço, axilar média', 'Cateter 14 ou 16 G no 4º ou 5º espaço intercostal, linha axilar média, por cima da costela de baixo.', 'Tira a pressão que dobra as veias do tórax. Vaso e nervo correm embaixo de cada costela: por isso, por cima.', 'msd_pneu', hipertensivo),
      passo(2, 'dreno', 'Dreno de tórax logo depois da agulha.', 'Dreno em selo de água em seguida', null, 'A agulha entope ou sai. O dreno mantém o pulmão aberto.', 'msd_pneu', function (ctx) { return emAlgumMomento(ctx, hipertensivo); }),
      monitor(1), oxigenio(2),
      passo(3, 'imagem', 'Confirmar com radiografia ou ultrassom, se está estável.', 'Radiografia ou ultrassom', null, 'Estável dá tempo de confirmar e evita dreno em bolha de enfisema.', 'bts', function (ctx) { return !hipertensivo(ctx) && !op(ctx, 'rx_torax', 'pneumotorax'); }),
      passo(4, 'conservador', 'Jovem sem doença pulmonar, com pouco sintoma: discutir conduta sem dreno com a referência.', 'Pouco sintoma: discutir sem dreno', 'Pesam a favor do dreno: hipoxemia, doença pulmonar, dois lados, sangue junto, mais de 50 anos com muito cigarro.', 'O ar é reabsorvido aos poucos. Hoje o sintoma pesa mais que o tamanho.', 'bts', function (ctx) { return !hipertensivo(ctx) && !anos(ctx, 50) && !algumDe(ctx, ['dpoc', 'asma']) && !abaixo(ctx, 'spo2', 95) && op(ctx, 'fala', 'frases'); }),
      transferir(5, 'Transferir. Se foi drenado, com o selo de água abaixo do tórax e sem pinçar.')),
      rever('Não melhorou com a agulha: ela pode não ter alcançado a pleura.', 'Parede grossa. Vá para o dreno ou repita.'),
      [evitar('Ventilar com pressão positiva sem drenar.', 'Cada insuflação empurra mais ar para a pleura.', 'msd_pneu'), evitar('Esperar radiografia no instável.', 'O diagnóstico é no exame.', 'msd_pneu')], ['Todo pneumotórax']),

    edema_pulmao: hospital('Transferir depois de aliviar, com monitor. Muitos melhoram antes de a ambulância chegar.', [].concat(
      passo(1, 'sentar', 'Sentado, pernas para fora da maca. Monitor e acesso.', 'Sentado, pernas pendentes', null, 'O sangue fica nas pernas e sai do peito. É o tratamento mais rápido e não custa nada.', 'raciocinio'),
      oxigenio(1), vni(2), nitrato(2), furosemida(3),
      passo(4, 'gatilho', 'ECG e gatilho: infarto, arritmia, remédio parado, sal, infecção, rim.', 'ECG e procurar o gatilho', 'Dialítico: pense em sessão perdida e potássio alto.', 'Se a causa continua, a água volta.', 'sbc_ic2018'),
      aas(4), transferir(5, 'Avisar resposta à primeira hora, urina e ECG.')),
      [rever('Cansou, ficou sonolento ou a saturação não sobe: intubar antes de parar.', 'Pressão baixa junto: choque cardiogênico, capítulo de hipotensão.')],
      [evitar('Morfina de rotina.', 'Náusea, pressão baixa e depressão respiratória, sem ganho provado.', 'sbc_ic2018'), evitar('Soro.', 'O problema já é água no lugar errado.', 'sbc_ic2018'), evitar('Betabloqueador ou verapamil na veia agora.', 'Tiram força de um coração que está falhando.', 'raciocinio'), evitar('Repetir salbutamol porque chia.', 'O brônquio está inchado de água, não apertado. O coração só corre mais.', 'raciocinio')], ['Todo edema agudo de pulmão']),

    tep: hospital('Transferir para angiotomografia. O tratamento começa aqui, se não houver contraindicação.', [].concat(
      monitor(1), oxigenio(1), enoxa(2),
      passo(3, 'pressao_baixa', 'Pressão baixa: é embolia de alto risco. Abra o capítulo de hipotensão e discuta trombólise.', 'Alto risco: discutir trombólise', 'Antes: sangramento, AVC, cirurgia, parto, trauma e tumor cerebral. Com um deles, a decisão é da referência. Sem nenhum, o esquema da diretriz é alteplase 100 mg EV em 2 h.', 'O ventrículo direito não vence o entupimento. Dissolver é o tratamento, e volume em excesso piora.', 'esc2019tep', hipotenso),
      passo(4, 'gestante_tep', 'Gestante ou puérpera: avisar a obstetrícia junto.', 'Avisar a obstetrícia', 'Enoxaparina não atravessa a placenta. Não usar varfarina na gestação sem o obstetra.', 'O exame e a duração do tratamento mudam.', 'raciocinio', function (ctx) { return gestante(ctx) || tem(ctx, 'puerperio'); }),
      transferir(5, 'Pedir angiotomografia e leito com monitor.')),
      rever('Não melhora: reveja pneumotórax, tamponamento e infarto de ventrículo direito.', 'Os três também enchem a jugular com pulmão limpo.'),
      [evitar('Volume generoso.', 'Estica o ventrículo direito, que já está no limite.', 'esc2019tep'), evitar('Esperar o exame para tratar suspeita forte.', 'O próximo coágulo pode ser o maior. Sem contraindicação, trate antes.', 'sbc_dor')], ['Toda suspeita forte', 'Suspeita sem como fazer D-dímero']),

    sca_equivalente: hospital('Transferir para hospital com cardiologia. Abra também o capítulo de dor torácica.', [].concat(
      monitor(1), oxigenio(1), aas(2),
      passo(2, 'supra', 'Supra de ST: capítulo de dor torácica agora. Lá estão reperfusão, V3R e V4R e enoxaparina.', 'Supra: abrir dor torácica', null, 'O tempo até abrir a artéria decide quanto músculo sobra.', 'esc2023', function (ctx) { return sim(ctx, 'ecg_supra'); }),
      furosemida(3),
      passo(3, 'ecg_seriado', 'Repetir o ECG a cada 10 a 20 minutos. Troponina agora e em 3 horas.', 'ECG seriado e troponina', 'Sem troponina na unidade: combinar a dosagem na referência.', 'Sem dor para avisar, quem mostra a mudança é o traçado.', 'sbc_dor'),
      passo(4, 'anticoag_combinar', 'Enoxaparina e segundo antiagregante: seguir o capítulo de dor torácica ou combinar com a cardiologia.', 'Enoxaparina: ver dor torácica', null, 'A equipe que faz o cateterismo escolhe.', 'esc2023'),
      transferir(5, 'Dizer "infarto com apresentação atípica" ao pedir a vaga.')),
      rever('Pressão baixa ou congestão que não cede: infarto grande. Cateterismo imediato.', 'O músculo parado não esvazia o pulmão.'),
      [evitar('Dar alta porque não tem dor.', 'No diabético, o nervo está doente e a dor não chega.', 'sbc_dor'), evitar('Anti-inflamatório.', 'Aumenta o risco cardíaco e retém água.', 'raciocinio')], ['Todo caso confirmado ou muito suspeito']),

    arritmia: hospital('Transferir depois de estabilizar o ritmo.', [].concat(
      monitor(1), oxigenio(1),
      passo(1, 'instavel', 'Rápida com pressão baixa, confusão ou congestão: cardioversão sincronizada. Energia e sedação no capítulo de hipotensão.', 'Instável: cardioversão sincronizada', null, 'O remédio demora e baixa a pressão. O choque resolve em segundos.', 'choque_app', function (ctx) { return !abaixo(ctx, 'fc', 60) && (malPerfundido(ctx) || congesto(ctx)); }),
      passo(1, 'lenta', 'Lenta com má perfusão: capítulo de hipotensão. Pense em potássio alto, sobretudo no doente renal.', 'Bradicardia: capítulo de hipotensão', null, 'O potássio alto apaga a condução. O ECG mostra antes do laboratório.', 'choque_app', function (ctx) { return abaixo(ctx, 'fc', 50); }),
      passo(2, 'qrs', 'Olhar o QRS: estreito ou largo, regular ou irregular.', 'QRS estreito ou largo?', 'Largo: ventricular até prova em contrário. Estreito e regular: manobra vagal primeiro. Irregular: fibrilação atrial provável. Doses de antiarrítmico: não confirmadas nesta rodada.', 'O desenho diz de onde vem o ritmo, e isso escolhe o remédio.', 'choque_app'),
      furosemida(3),
      passo(4, 'causa', 'Procurar a causa: infarto, embolia, infecção, tireoide, potássio.', 'Procurar a causa', null, 'O ritmo costuma ser o efeito.', 'raciocinio'), transferir(5, 'Pedir vaga com monitor.')),
      rever('Volta a disparar: o gatilho continua lá.', 'Hipoxemia, embolia e potássio são os esquecidos.'),
      [evitar('Verapamil ou adenosina em QRS largo irregular.', 'Podem acelerar um caminho anormal até a parada.', 'choque_app'), evitar('Verapamil, diltiazem ou betabloqueador na veia com pulmão congesto.', 'Tiram força do coração que já falha.', 'raciocinio')], ['Arritmia com falta de ar, mesmo revertida']),

    acidose: hospital('Transferir para leito com laboratório seriado. Rim: serviço com diálise.', [].concat(
      monitor(1),
      passo(1, 'hgt', 'Glicemia agora. ECG para ver o potássio. Cetona, se houver.', 'Glicemia, ECG e cetona', 'Onda T alta e pontuda ou QRS largo: potássio alto, até prova em contrário.', 'São as três respostas que você consegue em 10 minutos.', 'sbd_cad'),
      passo(2, 'volume_cad', 'Hidratação com SF 0,9%. Na cetoacidose, é o primeiro remédio.', 'SF 0,9% na primeira hora', function (ctx) {
        var p = peso(ctx);
        return (p === null ? '15 a 20 mL/kg na primeira hora.' + SEM_PESO : br(Math.min(15 * p, 1500), 0) + ' a ' + br(Math.min(20 * p, 1500), 0) + ' mL na primeira hora (15 a 20 mL/kg; teto do app: 1.500 mL).') + (algumDe(ctx, ['insuf_cardiaca', 'cardiopatia', 'drc']) || anos(ctx, 65) ? ' Idoso, cardiopata ou renal: etapas de 250 mL com ausculta.' : '');
      }, 'Só a água já baixa a glicemia e devolve sangue ao rim.', 'sbd_cad', function (ctx) { return cetoacidose(ctx) && !tem(ctx, 'dialise') && !congesto(ctx); }),
      passo(3, 'potassio', 'Potássio antes da insulina. ECG se o resultado demora.', 'Potássio antes da insulina', 'Potássio de 3,3 mEq/L ou menos: repor e adiar a insulina. Abaixo de 5,2 e urinando: cloreto de potássio 10 a 30 mEq por litro de soro, por hora, para manter entre 4 e 5. Nunca em bolus.', 'A insulina empurra o potássio para dentro da célula. Se já está baixo, o coração para.', 'sbd_cad', cetoacidose),
      passo(4, 'insulina', 'Insulina regular em bomba. O potássio já foi visto.', 'Insulina 0,1 U/kg/h, com bomba', function (ctx) { var p = peso(ctx); return (p === null ? '0,1 U/kg/h EV, sem bolus. Informe o peso.' : br(Math.min(0.1 * p, 15), 1) + ' U/h EV, sem bolus (0,1 U/kg/h; teto do app: 15 U/h).') + ' Glicemia entre 200 e 250: passar para SG 5% e baixar a insulina para 0,02 a 0,05 U/kg/h.'; }, 'Desliga a produção de ácido.', 'sbd_cad', function (ctx) { return cetoacidose(ctx) && lab(ctx, 'potassio') !== null && lab(ctx, 'potassio') > 3.3 && parte(ctx, 'recurso').bomba !== 'nao'; }),
      passo(4, 'insulina_falta', 'Insulina: só com o potássio na mão e bomba.', 'Insulina: ver potássio e bomba', function (ctx) { var k = lab(ctx, 'potassio'); return k === null ? 'Falta o potássio. Sem ele, hidratar e transferir.' : k <= 3.3 ? 'Potássio de ' + br(k, 1) + ': repor antes.' : 'Sem bomba: hidratar e transferir.'; }, 'Insulina com potássio baixo pode parar o coração.', 'sbd_cad', function (ctx) { return cetoacidose(ctx) && !(lab(ctx, 'potassio') !== null && lab(ctx, 'potassio') > 3.3 && parte(ctx, 'recurso').bomba !== 'nao'); }),
      passo(2, 'renal', 'Doente renal: serviço com diálise, com ECG na mão.', 'Rim: diálise', 'Tratamento do potássio alto: não confirmado nesta rodada; seguir o capítulo de hipotensão ou o protocolo local.', 'O rim é quem elimina o ácido e o potássio. Sem ele, só a máquina.', 'raciocinio', function (ctx) { return algumDe(ctx, ['drc', 'dialise']); }),
      passo(2, 'sepse', 'Febre ou má perfusão: trate como sepse, no capítulo de hipotensão.', 'Sepse: capítulo de hipotensão', null, 'A respiração funda aparece antes de a pressão cair.', 'hcuftm2026', function (ctx) { return febreQ(ctx) || malPerfundido(ctx); }),
      transferir(5, 'Avisar a causa provável do ácido.')),
      rever('Glicemia e rim normais: AAS em excesso, metanol, metformina e sepse.', 'Ácido de fora também faz respirar fundo.'),
      [evitar('Chamar de ansiedade sem glicemia.', 'As duas respiram rápido. Uma mata em horas.', 'raciocinio'), evitar('Insulina antes de saber o potássio.', 'Pode causar arritmia fatal.', 'sbd_cad'), evitar('Sedar ou intubar sem necessidade.', 'Ele perde a respiração que compensa o ácido.', 'raciocinio')], ['Toda suspeita']),

    intoxicacao_co: hospital('Transferir para dosar carboxi-hemoglobina e discutir câmara hiperbárica.', [].concat(
      passo(1, 'o2_100', 'Oxigênio a 100% agora: máscara com reservatório, com o saco cheio.', 'Oxigênio 10 a 15 L/min, reservatório', 'Máscara com reservatório, 10 a 15 L/min, sem interromper até a dosagem. Vale também para quem tem DPOC (fluxo e duração: não confirmados nesta rodada).', 'O oxigênio disputa o lugar com o monóxido e o expulsa. Sem ele, o gás leva horas para sair.', 'raciocinio'),
      passo(2, 'incendio', 'Incêndio: olhe fuligem na boca, voz rouca e queimadura no rosto.', 'Incêndio: ver a via aérea', 'Voz mudando: intubar cedo. Confusão ou pressão baixa: pense também em cianeto.', 'O calor incha a garganta em horas.', 'raciocinio'),
      passo(2, 'ecg_co', 'ECG para todos. Gestante: avisar a obstetrícia.', 'ECG; gestante: obstetrícia', null, 'O coração sofre primeiro. E o monóxido gruda ainda mais no sangue do bebê.', 'raciocinio'),
      passo(3, 'outros', 'Quem mais estava lá? Avisar os bombeiros.', 'Procurar outras vítimas', null, 'O gás não tem cheiro. O resto da família pode estar dormindo.', 'raciocinio'), transferir(4, 'Confusão, desmaio, gestação ou dor no peito: dizer ao pedir a vaga.')),
      rever('Não melhora: cianeto, queimadura de via aérea e trauma.', 'Fumaça tem mais de um veneno.'),
      [evitar('Confiar no oxímetro.', 'Ele conta monóxido como oxigênio.', 'raciocinio'), evitar('Alta porque melhorou ao sair do local.', 'Sintoma neurológico pode aparecer dias depois.', 'raciocinio')], ['Toda exposição com sintoma']),

    ic_descompensada: { destino: 'observacao', destinoTexto: 'Furosemida, medir a urina e reavaliar. Casa só se for leve, conhecida e com gatilho resolvido.',
      passos: [].concat(oxigenio(1), furosemida(1),
        passo(2, 'gatilho', 'Procurar o gatilho: remédio parado, sal, infecção, arritmia, isquemia, anti-inflamatório.', 'Procurar o gatilho', null, 'Quase sempre há um. Sem corrigi-lo, ele volta em dias.', 'sbc_ic2018'),
        passo(3, 'peso_urina', 'Pesar e medir a urina. Repetir ausculta, FR e saturação sem oxigênio.', 'Peso, urina e nova ausculta', null, 'É assim que se sabe se funcionou.', 'sbc_ic2018'),
        passo(4, 'manter', 'Manter os remédios de casa. Voltar o que foi parado, se a pressão deixar.', 'Retomar o que parou', 'Doses: as que ele já usava. Início de remédio novo: com a cardiologia.', 'Parar o que protege o coração é o que o traz de volta.', 'sbc_ic2018')),
      seNaoResponder: [rever('Urinou pouco ou continua sem ar: internar.', 'Rim que não responde e congestão que fica pedem dose maior e exame de sangue.')],
      evitar: [evitar('Anti-inflamatório.', 'Segura sal e água e fecha a artéria do rim.', 'raciocinio'), evitar('Alta de insuficiência cardíaca descoberta hoje sem conversar com a referência.', 'Falta saber a causa, e a primeira pode ser um infarto.', 'raciocinio')],
      criteriosAlta: ['Insuficiência cardíaca já conhecida', 'PAS acima de 110, FC abaixo de 130 e FR abaixo de 32 (SBC 2018); o app usa cortes mais baixos', 'SpO2 acima de 90% sem oxigênio (SBC); o app pede 92% ou mais', 'Creatinina abaixo de 2,0 e ureia abaixo de 92, quando houver exame (SBC)', 'Melhorou, urinou e o gatilho foi resolvido', 'Consulta em poucos dias'],
      observacao: observar('Até urinar bem e respirar sem esforço deitado. Tempo mínimo: não confirmado.', 'A melhora da primeira hora pode não durar.', 'sbc_ic2018'),
      transferirSe: ['Sem melhora com furosemida', 'Primeira descompensação', 'ECG alterado', 'PAS abaixo de 90', 'Creatinina de 2,0 ou mais'] },

    pneumonia: { destino: 'alta', destinoTexto: 'Alta com antibiótico por boca e retorno em 48 a 72 horas (prazo: regra do app).',
      passos: [].concat(oxigenio(1),
        passo(1, 'saturacao', 'Saturação em ar ambiente. Abaixo de 92%: internar.', 'SpO2 em ar ambiente', null, 'É o número que mais separa quem fica de quem vai.', 'sbpt2018'),
        passo(2, 'amoxiclav', 'Antibiótico por boca: amoxicilina com clavulanato.', 'Amoxicilina-clavulanato 875/125 mg', function (ctx) { if (algumDe(ctx, ['drc', 'dialise'])) { return 'Doença renal: calcular o clearance antes. Dose ajustada: não confirmada nesta rodada.'; } return 'Amoxicilina com clavulanato 875/125 mg por boca a cada 8 h, por 5 dias, com alimento (dose da SBPT; a bula brasileira costuma trazer 12 em 12 h: conferir).' + (algumDe(ctx, ['drc', 'dialise']) ? ' Doença renal: ajustar pelo clearance.' : ''); }, 'Cobre o pneumococo, que é o germe mais comum e o mais perigoso.', 'sbpt2018', function (ctx) { return !tem(ctx, 'alergia_conhecida') && podeAtbCasa(ctx); }),
        passo(2, 'azitromicina', 'Alergia: confirmar o nome. Se for à penicilina, azitromicina.', 'Azitromicina 500 mg por boca', 'Azitromicina 500 mg por boca, 1 vez ao dia, por 5 dias. QT longo ou remédio que alarga o QT: não usar sem ver o ECG.', 'Cobre os germes atípicos. Contra o pneumococo falha mais no Brasil: reavaliar cedo.', 'sbpt2018', function (ctx) { return tem(ctx, 'alergia_conhecida') && podeAtbCasa(ctx); }),
        passo(2, 'internar_atb', 'Vai para o hospital: primeira dose EV antes de sair.', 'Ceftriaxona EV antes de sair', function (ctx) { return tem(ctx, 'alergia_conhecida') ? 'Alergia marcada: confirmar o nome e combinar com a referência.' : 'Ceftriaxona 1 g EV a cada 12 h, junto de macrolídeo (azitromicina 500 mg por boca, 1 vez ao dia; não usar com QT longo).'; }, 'Quem demora a receber antibiótico piora no caminho.', 'sbpt2018', function (ctx) { return crbPesa(ctx) > 0 || abaixo(ctx, 'spo2', 92) || srag(ctx); }),
        oseltamivir(3),
        passo(3, 'broncodilatador', 'Chia junto: salbutamol com espaçador.', 'Salbutamol com espaçador', 'Salbutamol 100 mcg/jato: 4 a 10 jatos com espaçador, a cada 20 min, até 3 vezes.', 'A infecção também fecha o brônquio de quem tem asma ou DPOC.', 'msd_asma', function (ctx) { return alterado(ctx, 'ausculta_sibilos'); }),
        antitermico(4)),
      seNaoResponder: [rever('Sem melhora em 48 a 72 horas: radiografia, derrame na pleura e tuberculose.', 'Líquido infectado não melhora só com comprimido.')],
      evitar: [evitar('Quinolona como primeira escolha.', 'Fica para quem tem mais risco: tendão, aorta e resistência.', 'sbpt2018'), evitar('Fechar pneumonia em quem tem pulmão limpo e saturação baixa.', 'Pense em embolia.', 'sbc_dor')],
      criteriosAlta: ['CRB-65 igual a zero', 'SpO2 de 92% ou mais em ar ambiente', 'Toma remédio por boca', 'Sem doença descompensada', 'Tem quem ajude e consegue voltar'], observacao: observar('Se CRB-65 de 1 ou mais: decidir internação no mesmo dia.', 'Idade e pressão pesam mais que a radiografia.', 'sbpt2018'),
      transferirSe: ['SpO2 abaixo de 92%', 'Pressão baixa ou confusão', 'CRB-65 de 3 ou mais', 'Derrame na pleura', 'Não consegue tomar remédio'] },

    dpoc_exacerbada: { destino: 'observacao', destinoTexto: 'Tratar e reavaliar em 1 hora. Casa se foi leve, respondeu e tem apoio.',
      passos: [].concat(oxigenio(1), salbutamol(1), ipratropio(1), corticoide(2), vni(2),
        passo(3, 'antibiotico_dpoc', 'Catarro que mudou de cor: antibiótico por boca.', 'Amoxicilina-clavulanato 875/125 mg', function (ctx) { return tem(ctx, 'alergia_conhecida') ? 'Alergia marcada: confirmar o nome. Se for à penicilina, azitromicina 500 mg por dia, por 5 dias, com ECG visto antes.' : 'Amoxicilina com clavulanato 875/125 mg por boca a cada 12 h, por 5 dias.' + (algumDe(ctx, ['drc', 'dialise']) ? ' Doença renal: ajustar pelo clearance.' : ''); },
          'Muita crise é causada por vírus e não precisa.Catarro purulento com mais falta de ar, ou necessidade de ventilação, é quem ganha.', 'caep_dpoc', function (ctx) { return sim(ctx, 'secrecao_purulenta') || (op(ctx, 'vni', 'tenho') && dpoc(ctx) && broncoGrave(ctx)); }),
        oseltamivir(3),
        passo(3, 'sem_antibiotico', 'Catarro claro: sem antibiótico.', 'Sem antibiótico neste caso', null, 'A crise provavelmente é viral. Explique que o corticoide e a bombinha são o tratamento.', 'msd_dpoc', function (ctx) { return nao(ctx, 'secrecao_purulenta') || nao(ctx, 'tosse_secrecao'); }),
        magnesioDpoc(4),
        passo(5, 'casa', 'Para casa: bombinha com espaçador, corticoide até o quinto dia, remédio de manutenção de volta e parar de fumar.', 'Técnica, manutenção e cigarro', ESPACADOR, 'A maioria volta porque usa errado ou parou o remédio.', 'msd_dpoc')),
      seNaoResponder: [rever('Não respondeu: ouça os dois lados de novo. Pneumotórax, embolia, coração.', 'No DPOC, uma bolha rota parece só mais uma crise.'), passo(1, 'sonolencia', 'Ficou sonolento: gás carbônico alto. Baixe o oxigênio para o alvo, sem tirar, e ventile.', 'Sonolento: ventilar', null, 'Tirar o oxigênio de uma vez faz a saturação despencar.', 'raciocinio')],
      evitar: [evitar('Oxigênio alto "para garantir".', 'Acima de 92% ele pode reter gás carbônico e dormir.', 'caep_dpoc'), SEDAR],
      criteriosAlta: ['Crise leve desde a chegada', 'De volta à saturação de sempre, 88% ou mais, sem aumentar o oxigênio', 'Bem 1 hora ou mais depois da última inalação (regra do app, levada da asma)', 'Sabe usar a bombinha e tem os remédios', 'Tem quem ajude em casa'],
      observacao: observar('Reavaliar em 1 hora. Quem chegou grave: 4 horas ou mais e, em geral, internação.', 'O brônquio pode fechar de novo quando a inalação passa.', 'msf_asma'),
      transferirSe: ['Não melhora em 1 hora', 'Sonolência ou confusão', 'Precisa de VNI', 'Arritmia nova', 'Idoso frágil ou sozinho em casa'] },

    crise_asma: { destino: 'observacao', destinoTexto: 'Tratar e reavaliar em 1 hora. Casa se melhorar e se sustentar.',
      passos: [].concat(salbutamol(1), oxigenio(1), ipratropio(1, broncoGrave), corticoide(2), magnesio(3),
        passo(3, 'intubar', 'Risco de vida: preparar para intubar, quem tem mais experiência, e chamar a transferência já.', 'Preparar via aérea', 'Drogas e ajuste do ventilador: capítulo próprio, não confirmados aqui. Regra: frequência baixa e tempo longo para soltar o ar.', 'O ar entra e não sai. Ventilar rápido demais estoura o pulmão ou derruba a pressão.', 'raciocinio', broncoAmeaca),
        passo(4, 'reavaliar', 'Em 1 hora: fala, FR, FC, saturação e ausculta dos dois lados.', 'Reavaliar em 1 hora', 'Bom: frases inteiras, sem esforço, saturação de 94% ou mais sem oxigênio. Parcial: seguir com 4 a 10 jatos a cada 1 a 4 h.', 'É a resposta, e não a chegada, que decide a alta.', 'gina2025'),
        oseltamivir(4),
        passo(5, 'controle', 'Ninguém com asma vai para casa só com salbutamol: corticoide inalatório na receita.', 'Corticoide inalatório na alta', 'Primeira escolha da GINA: budesonida com formoterol em um inalador só, para alívio e controle. Na falta, corticoide inalatório todo dia. Doses: não confirmadas nesta rodada; conferir na bula.', 'O salbutamol abre o tubo, mas a parede segue inflamada. É isso que traz a próxima crise.', 'gina2025'),
        passo(5, 'casa', 'Treinar o espaçador e escrever o plano.', 'Treinar espaçador e plano', 'Salbutamol 2 a 4 jatos a cada 4 a 6 h por 24 a 48 h, depois só se precisar. ' + ESPACADOR, 'Com técnica ruim, o remédio fica na boca e não chega ao brônquio.', 'msf_asma')),
      seNaoResponder: [rever('Não melhorou em 1 hora: internar. Ouça os dois lados: pneumotórax. Pense em corpo estranho e anafilaxia.', 'Asma que não responde pode não ser asma.')],
      evitar: [SEDAR, evitar('Antibiótico porque o catarro está amarelo.', 'Quase toda crise é viral. Reserve para febre com foco no pulmão.', 'msd_asma'), evitar('Anti-inflamatório ou AAS se a crise veio depois deles.', 'Em quem é sensível, fecham o brônquio.', 'gina2025'), evitar('Magnésio por nebulização.', 'A GINA 2025 deixou de recomendar.', 'gina2025')],
      criteriosAlta: ['Frases inteiras, sem esforço', 'SpO2 de 94% ou mais em ar ambiente, medida depois do tratamento', 'Bem 1 hora depois da última inalação; 4 horas se chegou grave ou mora longe', 'Tem corticoide inalatório e sabe usar', 'Retorno em 2 a 7 dias'],
      observacao: observar(function (ctx) { return emAlgumMomento(ctx, broncoGrave) || tem(ctx, 'uti_por_asma') ? 'Pelo menos 4 horas depois de melhorar.' : 'Pelo menos 1 hora depois de melhorar.'; }, 'O salbutamol passa em poucas horas; a melhora precisa se sustentar sem ele.', 'msf_asma'),
      transferirSe: ['Tórax silencioso, sonolência ou cianose', 'Sem melhora após 1 hora', 'SpO2 abaixo de 90% apesar do oxigênio', 'Não voltou ao normal em 4 horas'] },

    derrame_pleural: { destino: 'observacao', destinoTexto: 'Observar e combinar punção para saber a causa.',
      passos: [].concat(oxigenio(1),
        passo(1, 'us', 'Confirmar com o convexo: lado, tamanho e se há traves dentro.', 'Ultrassom do derrame', null, 'Traves e líquido turvo falam de infecção. E evita agulha no fígado.', 'raciocinio', function (ctx) { return !alterado(ctx, 'us_derrame'); }),
        passo(2, 'puncao', 'Punção de alívio ou diagnóstico: por quem tem prática, guiada por ultrassom.', 'Punção guiada: combinar', 'Volume máximo de retirada: não confirmado nesta rodada. Usa anticoagulante: avisar antes.', 'Sem analisar o líquido, a causa fica no palpite.', 'raciocinio'),
        passo(2, 'febre', 'Com febre: pode ser pus. Antibiótico EV e transferência.', 'Febre: antibiótico EV e dreno?', function (ctx) { return tem(ctx, 'alergia_conhecida') ? 'Alergia marcada: confirmar o nome e combinar com a referência.' : 'Ceftriaxona 1 g EV a cada 12 h (dose da pneumonia, SBPT 2018); cobertura para empiema: combinar com a referência.'; }, 'Pus fechado não melhora só com antibiótico: precisa sair.', 'sbpt2018', febreQ),
        antitermico(3)),
      seNaoResponder: [rever('Piora depois da punção: pneumotórax.', 'A agulha pode ter tocado o pulmão.')],
      evitar: [evitar('Furosemida para derrame de um lado só.', 'Se não é coração, só desidrata.', 'raciocinio')],
      criteriosAlta: ['Derrame pequeno e causa conhecida', 'SpO2 de 94% ou mais', 'Sem febre', 'Investigação marcada'], observacao: observar('Até confirmar o tamanho e combinar a punção.', 'O que decide é a causa.', 'raciocinio'),
      transferirSe: ['Febre', 'SpO2 abaixo de 94%', 'Derrame grande', 'Suspeita de câncer ou tuberculose sem investigação'] },

    anemia: { destino: 'observacao', destinoTexto: 'Hemoglobina hoje e achar o sangramento.',
      passos: [].concat(
        passo(1, 'acesso', 'Está sangrando ou com pulso alto: dois acessos calibrosos, tipagem e transferência.', 'Dois acessos e tipagem', null, 'Pressão normal não tranquiliza: o corpo segura até perder muito.', 'choque_app', function (ctx) { return sim(ctx, 'sangramento') || acima(ctx, 'fc', 100) || malPerfundido(ctx); }),
        passo(2, 'hemograma', 'Hemograma. Teste de gravidez se houver chance.', 'Hemograma', 'Corte para transfundir: não confirmado nesta rodada. Decidir pela hemoglobina, pelo sintoma e pelo coração.', 'O número diz a pressa, e o tamanho da hemácia aponta a causa.', 'raciocinio'),
        passo(2, 'fonte', 'Procurar por onde perde: fezes pretas, menstruação, anti-inflamatório, anticoagulante.', 'Procurar o sangramento', 'Toque retal, se a história não explica.', 'Anemia não é diagnóstico final: ela sempre vem de algum lugar.', 'raciocinio'),
        oxigenio(3)),
      seNaoResponder: [rever('Saturação baixa junto: não é só anemia.', 'A anemia não derruba o oxímetro. Procure pulmão e coração.')],
      evitar: [evitar('Liberar com "sulfato ferroso" sem hemoglobina.', 'Quem já tem falta de ar pode estar no limite.', 'raciocinio'), evitar('Soro em grande volume.', 'Dilui o pouco que resta e pesa no coração.', 'raciocinio')],
      criteriosAlta: ['Hemoglobina vista e sem indicação de transfusão', 'Sem sangramento ativo', 'Vitais normais', 'Investigação marcada'], observacao: observar('Até ter a hemoglobina.', 'Sem o número, não dá para saber a pressa.', 'raciocinio'),
      transferirSe: ['Sangramento', 'FC acima de 100', 'Doença do coração', '65 anos ou mais com falta de ar em repouso', 'Sem hemograma na unidade'] },

    virose_respiratoria: { destino: 'alta', destinoTexto: 'Alta com sintomático e sinais de retorno. Oseltamivir se há risco.',
      passos: [].concat(oxigenio(1), oseltamivir(1),
        passo(1, 'sem_oseltamivir', 'Sem condição de risco: tratar o sintoma. Oseltamivir não é obrigatório.', 'Sem oseltamivir de rotina', 'Nas primeiras 48 horas, dá para considerar por decisão sua (texto do Ministério sobre esse grupo não lido nesta rodada).', 'Em jovem saudável, encurta pouco a doença.', 'ms_influenza', function (ctx) { return virose(ctx) && !indicaOseltamivir(ctx); }),
        antitermico(2),
        passo(3, 'covid', 'Teste de covid, se houver. Idoso ou imunossuprimido com teste positivo: perguntar à rede sobre antiviral próprio.', 'Teste de covid, se houver', 'Nirmatrelvir com ritonavir: indicação, dose e interações não confirmadas nesta rodada. Interage com muitos remédios.', 'Gripe e covid não se separam no exame. O teste muda antiviral e isolamento.', 'raciocinio'),
        passo(4, 'orientar', 'Líquido, repouso, máscara e ventilar a casa.', 'Orientar retorno e isolamento', 'Voltar se: falta de ar, febre por mais de 3 dias, febre que volta depois de 48 horas sem ela, confusão, urina pouca.', 'Febre que volta é bactéria entrando depois do vírus.', 'ms_influenza')),
      seNaoResponder: [rever('Saturação de 94% ou menos: não é mais virose simples. Internar.', 'O alvéolo entrou. Radiografia, oseltamivir e oxigênio.')],
      evitar: [evitar('Antibiótico "para prevenir".', 'Não age em vírus e escolhe bactéria resistente.', 'raciocinio'), evitar('Corticoide em gripe sem chiado nem oxigênio baixo.', 'Não encurta, e o vírus pode demorar mais a sair (raciocínio; fonte não confirmada).', 'raciocinio')],
      criteriosAlta: ['SpO2 de 95% ou mais', 'FR normal e frases inteiras', 'Bebe líquido', 'Sem confusão nem pressão baixa', 'Gestante: FR até 20 e FC até 100 (Ministério da Saúde)', 'Consegue voltar'], observacao: observar('Sem tempo mínimo, se está bem.', 'O risco está nos dias seguintes: por isso o retorno explicado.', 'ms_influenza'),
      transferirSe: ['SpO2 de 94% ou menos', 'Desconforto respiratório', 'Pressão baixa ou confusão', 'Piora da doença de base'] },

    ansiedade: { destino: 'alta', destinoTexto: 'Alta depois de acalmar, com acompanhamento na UBS.',
      passos: [
        passo(1, 'respirar', 'Lugar calmo e respiração lenta, com a expiração mais longa.', 'Respiração lenta, lugar calmo', null, 'O gás carbônico volta ao normal, e o formigamento e o aperto cedem.', 'raciocinio'),
        passo(2, 'repetir', 'Medir de novo pulso, respiração e saturação.', 'Repetir FC, FR e SpO2', null, 'Ansiedade melhora em minutos. Se o pulso não baixa, procure outra causa.', 'raciocinio'),
        passo(3, 'explicar', 'Dizer: "a falta de ar é real, e o pulmão está bom". Perguntar se está segura em casa e se pensa em se machucar.', 'Acolher; perguntar sobre risco', null, 'Crise pode ser a primeira porta de um sofrimento maior. Perguntar não induz.', 'raciocinio')],
      seNaoResponder: [rever('Não acalma: reveja embolia, acidose, anemia e arritmia.', 'As quatro têm pulmão limpo e dão medo de morrer.')],
      evitar: [evitar('Respirar em saco de papel.', 'Se for embolia ou asma, falta oxigênio.', 'raciocinio'), evitar('Benzodiazepínico para casa como solução.', 'Alivia hoje e prende depois. O tratamento é na UBS.', 'raciocinio')],
      criteriosAlta: ['Pulso, FR e saturação normais depois de acalmar', 'Pulmão limpo e pernas iguais', 'Sem ideia de se machucar', 'Sabe quando voltar'], observacao: observar('Até acalmar e os vitais voltarem ao normal.', 'O que é ansiedade passa; o que não passa é outra coisa.', 'raciocinio'), transferirSe: ['Saturação baixa', 'ECG alterado', 'Risco de suicídio: avaliação psiquiátrica'] },

    inespecifica: { destino: 'alta', destinoTexto: 'Alta com retorno explicado e consulta em até 1 semana (prazo: regra do app).',
      passos: [
        passo(1, 'caminhar', 'Caminhar 1 minuto no corredor com o oxímetro.', 'Testar SpO2 ao caminhar', 'Queda de 4 pontos ou mais, ou pulso que dispara: não é alta (corte não confirmado).', 'O pulmão que dá conta parado pode não dar no esforço.', 'raciocinio'),
        passo(2, 'explicar', 'Dizer com clareza: "não achei nada grave hoje, e ainda não sei a causa".', 'Explicar a dúvida e o retorno', null, 'Nome errado encerra a busca do próximo colega.', 'raciocinio'),
        passo(3, 'consulta', 'Encaminhar para UBS com cópia dos exames. Hemograma, espirometria ou ecocardiograma conforme a história.', 'Consulta marcada', null, 'Anemia, asma leve e coração no começo aparecem na segunda olhada.', 'raciocinio')],
      seNaoResponder: [rever('Piorou ou voltou: recomece pelo ECG, pelas pernas e pela saturação ao caminhar.', 'Embolia pequena avisa antes da grande.')],
      evitar: [evitar('Escrever "ansiedade" sem base.', 'O rótulo atrasa o diagnóstico na próxima visita.', 'raciocinio')],
      criteriosAlta: ['SpO2 de 94% ou mais, também ao caminhar', 'ECG sem alteração nova, quando indicado', 'Embolia afastada pelo PERC ou por baixo risco', 'Vitais normais', 'Sabe quando voltar'], observacao: observar('O tempo dos exames que faltam.', 'O que é grave se mostra na repetição.', 'raciocinio'), transferirSe: ['Saturação que cai', 'Dor no peito', 'Desmaio'] }
  };
  // No DPOC, o magnésio tem menos apoio: só aparece como conversa quando não respondeu.
  function magnesioDpoc(ordem) { return passo(ordem, 'magnesio_dpoc', 'Não cedeu: magnésio no DPOC tem pouca evidência. Decidir com a referência.', 'Magnésio: decidir com a referência', 'Dose para DPOC: não confirmada.', 'O brônquio do DPOC está mais frouxo que apertado, e relaxá-lo rende menos.', 'raciocinio', semResposta); }

  // Alerta e raciocínio não são ação: sem botão "Feito".
  var SEM_ACAO = ['rever', 'aas_falta', 'enoxaparina_falta', 'nitrato_falta', 'furosemida_falta', 'magnesio_falta', 'insulina_falta', 'sem_antibiotico', 'sem_oseltamivir', 'conservador', 'magnesio_dpoc', 'anticoag_combinar'];
  Object.keys(CONDUTAS).forEach(function (h) {
    CONDUTAS[h].passos.concat(CONDUTAS[h].seNaoResponder).forEach(function (p) { if (SEM_ACAO.indexOf(p.id) >= 0) { p.acao = false; } });
    // Garganta e pneumotórax hipertensivo vêm antes do traçado.
    if (h !== 'obstrucao_alta') {
      CONDUTAS[h].passos.unshift(passo(0, 'ecg', 'ECG de 12 derivações.', 'ECG agora', null, 'Falta de ar pode ser o único sinal de infarto, e o traçado mostra arritmia e potássio alto.', 'sbc_dor', function (ctx) { return pedeEcg(ctx) && !ecgLido(ctx) && !hipertensivo(ctx); }));
    }
  });

  // Dias de atestado: regra do app, o médico decide. Zero = quem define é o hospital que recebe.
  function at(dias, porque) { return { dias: dias, porque: porque }; }
  var ATESTADO = {
    crise_asma: at(2, 'O brônquio segue sensível por dias. Quem trabalha com poeira ou produto químico pode precisar de mais. Regra do app.'),
    dpoc_exacerbada: at(5, 'Cobre o corticoide e a recuperação do fôlego. Regra do app.'),
    ic_descompensada: at(3, 'Até a consulta de reavaliação. Regra do app.'),
    pneumonia: at(5, 'Cobre o antibiótico e a prostração. Regra do app.'),
    virose_respiratoria: at(5, 'Cobre a febre e o período em que mais transmite. Voltar só depois de 24 horas sem febre e sem antitérmico. Número de dias: regra do app.'),
    ansiedade: at(1, 'Dia do atendimento. Regra do app.'),
    inespecifica: at(1, 'Dia do atendimento. Regra do app.')
  };
  HIPOTESES.forEach(function (h) { if (!ATESTADO[h.id]) { ATESTADO[h.id] = at(0, 'Vai para o hospital: o tempo de afastamento é definido lá.'); } });

  function fonte(texto, ano, url) { return { texto: texto, ano: ano, url: url }; }
  var NC = 'não confirmado';
  var FONTES = {
    raciocinio: fonte('Raciocínio clínico do app, sem fonte aberta nesta rodada. A conferir', NC, ''),
    gina2025: fonte('Global Initiative for Asthma. GINA 2025, lida em parte: duração do corticoide, magnésio 2 g em 20 min, retorno em 2 a 7 dias. Quadros de tratamento da crise não lidos agora; doses conforme o capítulo de reação alérgica', 2025, 'https://ginasthma.org/wp-content/uploads/2025/11/GINA-2025-Update-25_11_08-WMS.pdf'),
    msd_asma: fonte('Manual MSD, versão profissional. Tratamento da crise de asma (salbutamol, ipratrópio, sedativos, 4 horas)', 2026, 'https://www.msdmanuals.com/professional/pulmonary-disorders/asthma-and-related-disorders/treatment-of-acute-asthma-exacerbations'),
    msf_asma: fonte('Médicos Sem Fronteiras. Clinical guidelines: acute asthma (gravidade, doses, tempo de observação)', 2023, 'https://medicalguidelines.msf.org/en/viewport/CG/english/asthma-attack-acute-asthma-16689575.html'),
    caep_dpoc: fonte('Canadian Association of Emergency Physicians. Prescrição padrão para DPOC exacerbada, versão 10.25 (prednisona, antibiótico, alvo de 88 a 92%). GOLD: original não aberto', 2025, 'https://caep.ca/wp-content/uploads/2025/10/AECOPD-Order-Set-V.10.25.1.pdf'),
    msd_dpoc: fonte('Manual MSD, versão profissional. Tratamento da DPOC exacerbada (quando usar antibiótico, quando internar)', 2026, 'https://www.merckmanuals.com/professional/pulmonary-disorders/chronic-obstructive-pulmonary-disease-and-related-disorders/treatment-of-acute-copd-exacerbation'),
    sbc_ic2018: fonte('Sociedade Brasileira de Cardiologia. Diretriz de insuficiência cardíaca crônica e aguda, lida em parte (furosemida, nitroglicerina, oxigênio, ventilação, baixo risco)', 2018, 'https://abccardiol.org/wp-content/uploads/articles_xml/0066-782X-abc-111-03-0436/0066-782X-abc-111-03-0436.x66747.pdf'),
    msf_ic: fonte('Médicos Sem Fronteiras. Clinical guidelines: acute heart failure (isossorbida sublingual, furosemida)', 2021, 'https://medicalguidelines.msf.org/en/viewport/CG/english/acute-heart-failure-acute-pulmonary-oedema-35654125.html'),
    ms_influenza: fonte('Ministério da Saúde. Guia de manejo e tratamento de influenza (definições, risco, oseltamivir e ajuste renal)', 2023, 'https://goias.gov.br/saude/wp-content/uploads/sites/34/2012/06/guia_tratamento-influenza-2023-d45.pdf'),
    sbpt2018: fonte('Sociedade Brasileira de Pneumologia e Tisiologia. Pneumonia adquirida na comunidade (conforme o capítulo de dor torácica)', 2018, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6467584'),
    sbc_dor: fonte('Sociedade Brasileira de Cardiologia. Diretriz de Dor Torácica na Unidade de Emergência (conforme o capítulo de dor torácica: ECG, troponina, Wells, PERC)', 2025, 'https://abccardiol.org/wp-content/uploads/2025/09/2025-0620_Diretriz_Dor_Toracica_2025_port.x66747.pdf'),
    sbc2015: fonte('Sociedade Brasileira de Cardiologia. V Diretriz de infarto com supra de ST (conforme o capítulo de dor torácica: AAS)', 2015, 'https://www.scielo.br/j/abc/a/VPF5J5cmYSyFFfM8Xfd7dkf/?lang=pt'),
    esc2023: fonte('ESC. Guidelines for the management of acute coronary syndromes (conforme o capítulo de dor torácica)', 2023, 'https://documentserver.uhasselt.be/bitstream/1942/42709/1/zuad107.pdf'),
    esc2019tep: fonte('ESC/ERS. Diagnóstico e tratamento da embolia pulmonar aguda (aberta no capítulo de choque)', 2019, 'https://core.ac.uk/download/401690785.pdf'),
    bula_enoxa: fonte('Versa (enoxaparina), Eurofarma, bula do profissional (aberta no capítulo de choque)', 2026, 'https://eurofarma.com.br/produtos/bulas/healthcare/pt/bula-versa.pdf'),
    msd_pneu: fonte('Manual MSD. Pneumotórax hipertensivo (aberta no capítulo de choque)', 2026, 'https://www.msdmanuals.com/professional/injuries-poisoning/thoracic-trauma/tension-pneumothorax'),
    bts: fonte('Revisão que resume a diretriz da British Thoracic Society de 2023 para pneumotórax espontâneo; original não aberto', 2024, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11320271'),
    sbd_cad: fonte('Sociedade Brasileira de Diabetes. Cetoacidose diabética (conforme o capítulo de dor abdominal)', 2023, 'https://diretriz.diabetes.org.br/diagnostico-e-tratamento-da-cetoacidose-diabetica/?pdf=10353'),
    wao2020: fonte('World Allergy Organization. Anaphylaxis guidance (conforme o capítulo de reação alérgica)', 2020, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7607509/'),
    hcuftm2026: fonte('HC-UFTM/EBSERH. Sepse no adulto, versão 4 (conforme o capítulo de choque)', 2026, 'https://www.gov.br/hubrasil/pt-br/hospitais-universitarios/regiao-sudeste/hc-uftm/documentos/protocolos-assistenciais/prt-hc-uftm-uvs-004-manejo-clinico-gerenciado-da-sepse-e-do-choque-septico-no-paciente-adulto-versao-4.pdf'),
    bula_dipirona: fonte('Novalgina, bula reproduzida em bulas.med.br (injetável; dose por boca a conferir)', NC, 'https://www.bulas.med.br/bula/novalgina-solucao-injetavel'),
    bula_paracetamol: fonte('Bula paracetamol 750 mg (consultada no capítulo de dor abdominal)', 2026, 'https://bula.com.br/original/paracetamol-comprimido-750-mg'),
    choque_app: fonte('Capítulo de hipotensão ou má perfusão deste app', 2026, '')
  };

  // ---------- Destino: fonte única ----------
  var LEVES = ['virose_respiratoria', 'ansiedade', 'inespecifica'];
  // Achado que faz parte do próprio quadro e não barra a alta.
  var ESPERADO = {
    crise_asma: ['ausculta_sibilos', 'musculatura_acessoria', 'estado_geral', 'piora_deitado', 'acorda_noite'],
    dpoc_exacerbada: ['ausculta_sibilos', 'musculatura_acessoria', 'estado_geral', 'piora_deitado', 'acorda_noite'],
    pneumonia: ['ausculta_crepitacao', 'crepitacao_bilateral', 'ausculta_sibilos', 'dor_respirar'],
    ic_descompensada: ['ausculta_crepitacao', 'crepitacao_bilateral', 'ausculta_sibilos', 'jugulares', 'edema_mmii', 'ausculta_cardiaca', 'us_linhas_b', 'us_coracao', 'piora_deitado', 'acorda_noite', 'inchaco_pernas'],
    virose_respiratoria: [], ansiedade: [], inespecifica: []
  };
  var ALARMES = ['fraqueza', 'sincope', 'hemoptise', 'dor_toracica', 'dor_rasga', 'dor_respirar', 'palpitacao', 'engasgo', 'estridor', 'alergia_agora', 'fumaca_gas', 'sangramento', 'piora_deitado', 'acorda_noite', 'inchaco_pernas'];
  function visivel(x, ctx) { try { return !x.se || !!x.se(ctx); } catch (e) { return false; } }
  function nomePergunta(id) { var p = PERGUNTAS.filter(function (x) { return x.id === id; })[0]; return p ? p.texto : id; }
  // Respira fundo, mas a glicemia é normal e não há rim, gliflozina ou febre: cabe na ansiedade.
  function fundaExplicada(ctx) { return sv(ctx, 'hgt') !== null && !acima(ctx, 'hgt', 199) && !algumDe(ctx, ['drc', 'dialise', 'gliflozina', 'diabetes']) && !febreQ(ctx); }
  function faltaParaAlta(ctx, id) {
    var f = [];
    if (idade(ctx) === null) { f.push('Idade'); }
    if (!homem(ctx) && !mulher(ctx)) { f.push('Sexo'); }
    ['pas', 'pad', 'fc', 'fr', 'spo2', 'tax'].forEach(function (k) { if (sv(ctx, k) === null) { f.push(k); } });
    if (sv(ctx, 'hgt') === null && (algumDe(ctx, ['diabetes', 'gliflozina']) || alterado(ctx, 'respiracao_funda'))) { f.push('hgt'); }
    PERGUNTAS.forEach(function (p) { if (p.essencial && visivel(p, ctx) && !respondida(ctx, p.id)) { f.push(p.id); } });
    EXAME.forEach(function (x) { if (x.essencial && x.sistema !== US && visivel(x, ctx) && !normal(ctx, x.id) && !alterado(ctx, x.id)) { f.push(x.id); } });
    if (pedeEcg(ctx) && op(ctx, 'ecg_resultado', 'nao_feito')) { f.push('ecg_resultado'); }
    if (op(ctx, 'ecg_repetido', 'nao_feito')) { f.push('ecg_repetido'); }
    if (nao(ctx, 'spo2_ar')) { f.push('spo2_ar'); }
    return f;
  }
  // Cortes de vitais: regra do app, exceto SpO2 de 92% na pneumonia (SBPT 2018), 94% na asma e SpO2 da gripe (Ministério da Saúde 2023).
  // FC, FR e PA usam a medida atual; exame e alarme, o pior momento.
  function corteSpo2(ctx, id) { return alvoBaixo(ctx) ? 88 : id === 'pneumonia' || id === 'ic_descompensada' ? 92 : id === 'virose_respiratoria' ? 95 : 94; }
  function barreirasAlta(ctx, id) {
    // Perna inchada dos dois lados é comum na gestação, se a pressão está normal.
    var L = [], ok = (ESPERADO[id] || []).concat(gestante(ctx) && sv(ctx, 'pas') !== null && !acima(ctx, 'pas', 139) ? ['inchaco_pernas', 'edema_mmii'] : []), limpo = perc(ctx), br1 = id === 'crise_asma' || id === 'dpoc_exacerbada', infec = id === 'pneumonia' || id === 'virose_respiratoria', corte = corteSpo2(ctx, id);
    var gripeGest = gestante(ctx) && id === 'virose_respiratoria', fcMax = gripeGest ? 100 : br1 ? 120 : 110, frMax = gripeGest ? 20 : br1 || infec ? 24 : 22;
    function barra(cond, t) { if (cond) { L.push(t); } }
    barra(acima(ctx, 'fc', fcMax), 'FC acima de ' + fcMax + ' bpm' + (infec ? ': baixar a febre e medir de novo.' : '.'));
    barra(abaixo(ctx, 'fc', 50), 'FC abaixo de 50 bpm.');
    barra(acima(ctx, 'fr', frMax), 'FR acima de ' + frMax + ' irpm.');
    barra(abaixo(ctx, 'fr', 10), 'FR abaixo de 10 irpm.');
    barra(abaixo(ctx, 'spo2', corte), 'SpO2 abaixo de ' + corte + '%.');
    barra(acima(ctx, 'pas', 179), 'PAS de 180 mmHg ou mais: medir de novo depois do alívio.');
    barra(emAlgumMomento(ctx, hipotenso), 'Teve PAS abaixo de 90 mmHg.');
    barra(emAlgumMomento(ctx, consciencia), 'Alteração da consciência.');
    barra(emAlgumMomento(ctx, function (m) { return acima(m, 'tax', infec ? 39.9 : 37.9); }), 'Febre de ' + (infec ? 40 : 38) + ' °C ou mais.');
    barra(abaixo(ctx, 'hgt', 70), 'Glicemia abaixo de 70 mg/dL.');
    barra(acima(ctx, 'hgt', 249), 'Glicemia de 250 mg/dL ou mais: ver cetona e tratar antes da alta.');
    barra(!op(ctx, 'fala', 'frases') && respondida(ctx, 'fala'), 'Ainda não completa frases: se melhorou, atualize a resposta.');
    if (br1) {
      barra(alterado(ctx, 'musculatura_acessoria'), 'Ainda usa musculatura acessória.');
      barra(alterado(ctx, 'estado_geral'), 'Estado geral ainda comprometido.');
    }
    EXAME.forEach(function (x) {
      if (ok.indexOf(x.id) >= 0 || (x.id === 'respiracao_funda' && id === 'ansiedade' && fundaExplicada(ctx))) { return; }
      barra(emAlgumMomento(ctx, function (m) { return alterado(m, x.id); }), 'Exame alterado: ' + x.alterado.soap);
    });
    ALARMES.forEach(function (k) {
      if (ok.indexOf(k) >= 0) { return; }
      // Dor ao respirar deixa de barrar quando o PERC afasta embolia e não há suspeita de pneumotórax.
      if (k === 'dor_respirar' && limpo && !op(ctx, 'inicio', 'subito')) { return; }
      if (k === 'dor_respirar' && !riscoTep(ctx) && !tem(ctx, 'estrogenio') && !op(ctx, 'inicio', 'subito') && (op(ctx, 'rx_torax', 'normal') || normal(ctx, 'us_deslizamento'))) { return; }
      if (k === 'dor_toracica' && id === 'pneumonia' && sim(ctx, 'dor_respirar') && ecgCalmo(ctx) && !riscoCor(ctx)) { return; }
      // Jovem com ECG normal: aperto e palpitação cabem na ansiedade e na asma.
      if ((k === 'dor_toracica' || k === 'palpitacao') && ecgCalmo(ctx) && !anos(ctx, 40) && !riscoCor(ctx)) { return; }
      barra(emAlgumMomento(ctx, function (m) { return sim(m, k); }), 'Resposta que ainda precisa de explicação: ' + nomePergunta(k));
    });
    barra(op(ctx, 'inicio', 'subito') && sim(ctx, 'dor_respirar') && !op(ctx, 'rx_torax', 'normal') && !normal(ctx, 'us_deslizamento'), 'Pneumotórax não afastado: radiografia, ou deslizamento da pleura com o linear.');
    barra(op(ctx, 'rx_torax', 'consolidacao') && id !== 'pneumonia', 'Consolidação na radiografia.');
    barra(op(ctx, 'rx_torax', 'congestao') && id !== 'ic_descompensada', 'Congestão na radiografia.');
    barra(op(ctx, 'rx_torax', 'derrame'), 'Derrame na radiografia.');
    barra(gestante(ctx) && ['ansiedade', 'inespecifica', 'dpoc_exacerbada', 'ic_descompensada', 'pneumonia'].indexOf(id) >= 0, 'Gestante: discutir com a obstetrícia e rever embolia antes da alta.');
    barra(tem(ctx, 'puerperio') && (id === 'ansiedade' || id === 'inespecifica'), 'Pós-parto: rever embolia e coração antes da alta.');
    barra(id === 'ansiedade' && acima(ctx, 'fc', 99), 'FC de 100 ou mais: acalmar e medir de novo.');
    barra(tem(ctx, 'puerperio') && id === 'crise_asma' && !tem(ctx, 'asma'), 'Primeiro chiado no pós-parto: rever embolia e coração.');
    barra(nao(ctx, 'troponina_repetida'), 'Segunda troponina positiva ou pendente.');
    barra(tem(ctx, 'gliflozina') && pedeCetona(ctx) && !op(ctx, 'cetona', 'negativa'), 'Gliflozina com respiração rápida: cetoacidose não afastada.');
    barra(lab(ctx, 'hemoglobina') !== null && lab(ctx, 'hemoglobina') < 8, 'Hemoglobina abaixo de 8 g/dL (regra do app).');
    barra(lab(ctx, 'troponina_teste') === 1, 'Troponina positiva.');
    barra(lab(ctx, 'cetona_sangue') !== null && lab(ctx, 'cetona_sangue') >= 1.5, 'Cetona alta (regra do app).');
    barra(lab(ctx, 'potassio') !== null && lab(ctx, 'potassio') >= 6, 'Potássio alto (regra do app).');
    barra(lab(ctx, 'ph') !== null && lab(ctx, 'ph') < 7.35, 'pH baixo.');
    return L;
  }
  function gravidade(id) { var h = HIPOTESES.filter(function (x) { return x.id === id; })[0]; return h ? h.gravidade : null; }
  function calcularDestino(ctx, id) {
    var c = id && Object.prototype.hasOwnProperty.call(CONDUTAS, id) ? CONDUTAS[id] : null;
    var faltam = faltaParaAlta(ctx, id), motivos = [], transfere = false, aberto = false;
    REDFLAGS.forEach(function (f) {
      // Pressão e pele já corrigidas, com causa definida: segura em observação.
      if (f.id === 'rf_perfusao' && c && !f.quando(ctx) && sv(ctx, 'pas') !== null && emAlgumMomento(ctx, f.quando)) { motivos.push('Teve má perfusão, já corrigida: observar.'); aberto = true; return; }
      if (f.duvida ? f.quando(ctx) : emAlgumMomento(ctx, f.quando)) { motivos.push(f.texto); if (f.duvida) { aberto = true; } else { transfere = true; } }
    });
    var fechados = CRITERIOS.filter(function (k) { return gravidade(k.hipotese) === 'grave' && emAlgumMomento(ctx, k.quando); });
    function saida(d, texto) { return { destino: d, texto: texto, motivos: motivos, faltam: faltam }; }
    function risco(cond, t) { if (cond) { motivos.push(t); } }

    if (!c) {
      if (transfere || fechados.length) { return saida('transferencia', 'Transferir: há sinal de alarme, mesmo sem hipótese fechada. Acionar já.'); }
      if (aberto) { return saida('observacao', 'Observar até responder o que ficou em aberto.'); }
      return saida('a_definir', sv(ctx, 'spo2') === null ? 'Falta medir a saturação.' : 'Ainda não há hipótese principal.');
    }
    if (gravidade(id) === 'grave') {
      var fechou = CRITERIOS.some(function (k) { return k.hipotese === id && emAlgumMomento(ctx, k.quando); });
      if (fechou || transfere) { return saida('transferencia', c.destinoTexto); }
      if (sv(ctx, 'pas') === null || sv(ctx, 'spo2') === null) { return saida('a_definir', 'Falta medir a pressão ou a saturação.'); }
      return saida('observacao', 'A hipótese é possível, mas o quadro ainda não fecha. Complete o que falta e transfira se firmar ou piorar.');
    }
    if (transfere || fechados.length) {
      fechados.forEach(function (k) { if (motivos.indexOf(k.titulo + '.') < 0) { motivos.push(k.titulo + '.'); } });
      return saida('transferencia', LEVES.indexOf(id) >= 0 && id !== 'virose_respiratoria' ? 'Há sinal de alarme que este diagnóstico não explica. Rever a hipótese e acionar a transferência.' : 'Transferir: há sinal de gravidade. Tratar e acionar a vaga ao mesmo tempo.');
    }

    if (id === 'crise_asma' || id === 'dpoc_exacerbada') {
      var foiGrave = emAlgumMomento(ctx, broncoGrave), longo = foiGrave || tem(ctx, 'uti_por_asma') || gestante(ctx);
      if (!sim(ctx, 'melhorou_tratamento')) { risco(true, 'Tratar e reavaliar em 1 hora.'); return saida('observacao', c.destinoTexto); }
      risco(!sim(ctx, 'spo2_ar'), 'Falta a saturação depois do tratamento, sem oxigênio.');
      risco(longo ? !op(ctx, 'tempo_sem', 'mais_4h') : !(op(ctx, 'tempo_sem', 'de_1_a_4h') || op(ctx, 'tempo_sem', 'mais_4h')), longo ? 'Chegou grave ou tem risco maior: observar 4 horas ou mais depois da melhora.' : 'Observar 1 hora ou mais depois da última inalação.');
      if (id === 'dpoc_exacerbada') {
        risco(foiGrave, 'DPOC que chegou com sinal grave: em geral, interna.');
        risco(tem(ctx, 'oxigenio_casa'), 'Usa oxigênio em casa: pouca reserva. O app não libera; a alta é decisão sua.');
        risco(algumDe(ctx, ['insuf_cardiaca', 'imunossupressao']), 'Outra doença que pode descompensar junto.');
      }
    } else if (id === 'pneumonia') {
      if (emAlgumMomento(ctx, function (m) { return abaixo(m, 'spo2', alvoBaixo(m) ? 88 : 92); })) { motivos.push('SpO2 abaixo do corte.'); transfere = true; }
      if (emAlgumMomento(ctx, function (m) { return crb65(m) >= 3; })) { motivos.push('CRB-65 de 3 ou mais.'); transfere = true; }
      if (transfere) { return saida('transferencia', 'Transferir: pneumonia que precisa de internação. Primeira dose de antibiótico antes de sair.'); }
      risco(emAlgumMomento(ctx, function (m) { return crbPesa(m) >= 1; }), 'CRB-65 de 1 ou mais.');
      risco(algumDe(ctx, ['imunossupressao', 'drc', 'dialise', 'insuf_cardiaca', 'dpoc', 'cancer_ativo']), 'Doença que pode descompensar.');
      risco(alterado(ctx, 'ausculta_sibilos') && !sim(ctx, 'melhorou_tratamento'), 'Chiado junto: tratar e reavaliar.');
    } else if (id === 'ic_descompensada') {
      if (!sim(ctx, 'melhorou_tratamento')) { risco(true, 'Tratar, medir a urina e reavaliar.'); return saida('observacao', c.destinoTexto); }
      risco(!sim(ctx, 'spo2_ar'), 'Falta a saturação depois do tratamento, sem oxigênio.');
      risco(!tem(ctx, 'insuf_cardiaca'), 'Primeira descompensação: definir a causa com a referência.');
      risco(!ecgCalmo(ctx), 'ECG não feito ou alterado.');
      risco(abaixo(ctx, 'pas', 111), 'PAS de 110 mmHg ou menos (SBC 2018).');
      risco(algumDe(ctx, ['drc', 'dialise', 'puerperio']), 'Rim doente ou pós-parto: não é alta direta.');
    } else if (id === 'derrame_pleural') {
      if (febreQ(ctx) || emAlgumMomento(ctx, function (m) { return abaixo(m, 'spo2', alvoBaixo(m) ? 88 : 94); })) { motivos.push('Febre ou saturação baixa com derrame.'); return saida('transferencia', 'Transferir para punção: pode precisar de dreno.'); }
      return saida('observacao', c.destinoTexto);
    } else if (id === 'anemia') {
      risco(sim(ctx, 'sangramento'), 'Sangramento.');
      risco(acima(ctx, 'fc', 100), 'FC acima de 100.');
      risco(algumDe(ctx, ['cardiopatia', 'insuf_cardiaca', 'anticoagulante']) || anos(ctx, 65) || gestante(ctx), 'Pouca reserva: coração, idade, gestação ou anticoagulante.');
      return motivos.length ? saida('transferencia', 'Transferir para hemograma, tipagem e investigação do sangramento.') : saida('observacao', c.destinoTexto);
    }

    motivos = motivos.concat(barreirasAlta(ctx, id));
    if (aberto || motivos.length) { return saida('observacao', 'Observar: ainda não pode ir por causa disto: ' + (motivos.length ? motivos[0] : 'ponto em aberto, ver abaixo.')); }
    if (faltam.length) { return saida('a_definir', 'A alta depende dos dados que faltam.'); }
    return saida('alta', id === 'crise_asma' ? 'Alta com corticoide inalatório, espaçador treinado e retorno em 2 a 7 dias.' : id === 'dpoc_exacerbada' ? 'Alta com corticoide até o quinto dia, bombinha treinada e retorno em poucos dias.' : id === 'ic_descompensada' ? 'Alta com o gatilho resolvido, remédios de volta e consulta em poucos dias.' : c.destinoTexto);
  }

  // ---------- Montagem ----------
  // Hipótese só entra na lista se o caso permite. Critério fechado e red flag continuam valendo por conta própria.
  var CABE = {
    obstrucao_alta: function (ctx) { return obstrucao(ctx) || op(ctx, 'fala', 'nao_fala'); },
    pneumotorax: function (ctx) { return pneumotorax(ctx) || !(normal(ctx, 'murmurio_unilateral') || normal(ctx, 'us_deslizamento')) || (op(ctx, 'inicio', 'subito') && sim(ctx, 'dor_respirar') && !normal(ctx, 'us_deslizamento')); },
    edema_pulmao: function (ctx) { return congesto(ctx) || sinaisCong(ctx) > 0 || alterado(ctx, 'us_linhas_b'); },
    ic_descompensada: function (ctx) { return congesto(ctx) || sinaisCong(ctx) > 0 || alterado(ctx, 'us_linhas_b'); },
    tep: function (ctx) { return !perc(ctx) && !gripeClara(ctx) || riscoTep(ctx); },
    sca_equivalente: function (ctx) { return isquemia(ctx) || riscoCor(ctx) || anos(ctx, 40) || sim(ctx, 'dor_toracica'); },
    arritmia: function (ctx) { return arritmia(ctx) || sim(ctx, 'palpitacao') || acima(ctx, 'fc', 150) || abaixo(ctx, 'fc', 50); },
    acidose: function (ctx) { return acidose(ctx) || hiperglicemia(ctx) || alterado(ctx, 'respiracao_funda') && !fundaExplicada(ctx) || op(ctx, 'cetona', 'positiva') || (algumDe(ctx, ['diabetes', 'gliflozina', 'drc', 'dialise']) && !normal(ctx, 'respiracao_funda')); },
    intoxicacao_co: co,
    pneumonia: function (ctx) { return febreQ(ctx) || sim(ctx, 'tosse_secrecao') || alterado(ctx, 'ausculta_crepitacao') || op(ctx, 'rx_torax', 'consolidacao'); },
    dpoc_exacerbada: function (ctx) { return perfilDpoc(ctx); },
    crise_asma: function (ctx) { return tem(ctx, 'asma') || sim(ctx, 'chiado') || alterado(ctx, 'ausculta_sibilos'); },
    derrame_pleural: function (ctx) { return derrame(ctx) || alterado(ctx, 'murmurio_unilateral'); },
    anemia: function (ctx) { return !normal(ctx, 'mucosas_palidas'); },
    virose_respiratoria: function (ctx) { return febreQ(ctx) || sim(ctx, 'tosse_secrecao') || sim(ctx, 'contato_gripe'); },
    ansiedade: function (ctx) { return sim(ctx, 'gatilho_ansiedade'); }
  };
  HIPOTESES.forEach(function (h) { if (CABE[h.id]) { h.cabe = CABE[h.id]; } });

  RR.queixas[ID] = {
    id: ID,
    sistema: 'Respiratório',
    nome: 'Dispneia',
    visao: 'Primeiro veja se ele aguenta: fala, esforço, saturação e consciência. Se não aguenta, trate enquanto pergunta. Depois a ausculta divide o caminho. Chiado: asma, DPOC, ou coração no idoso. Crepitação: água ou infecção. Um lado mudo: ar ou líquido. Pulmão limpo: embolia, infarto, acidose, anemia e, por último, ansiedade. O mais comum vai para casa: crise de asma que respondeu, virose, pneumonia de baixo risco e ansiedade.',
    perguntasMax: 12,
    tempos: [],                          // a pergunta "inicio" faz esse papel
    refazer: ['fala', 'melhorou_tratamento', 'spo2_ar', 'tempo_sem'],
    refazerExame: ['musculatura_acessoria', 'cianose', 'ausculta_sibilos', 'ausculta_crepitacao', 'crepitacao_bilateral', 'torax_silencioso', 'sibilo_unilateral'],
    semHipotese: 'inespecifica',
    // O que trava a conclusão, na ordem. No grave que já tem tratamento definido, nada trava.
    antesDeConcluir: function (ctx) {
      if (hipertensivo(ctx) || obstrucao(ctx) || broncoAmeaca(ctx)) { return []; }
      if (pedeEcg(ctx) && !ecgLido(ctx) && !edema(ctx) && !broncoGrave(ctx)) { return ['ecg_resultado']; }
      if (graveFechado(ctx)) { return []; }
      var L = [];
      if (pedeTropo(ctx) && op(ctx, 'ecg_resultado', 'normal') && !op(ctx, 'ecg_repetido', 'normal') && !op(ctx, 'ecg_repetido', 'mudou')) { L.push('ecg_repetido'); }
      if (pedeTropo(ctx) && !respondida(ctx, 'troponina')) { L.push('troponina'); }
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
    sintomasAtuais: ['fala', 'chiado', 'dor_toracica', 'palpitacao', 'melhorou_tratamento'],
    wells: wells,
    perc: perc,
    crb65: crb65,
    gravidadeAsma: gravidadeAsma,
    srag: srag,
    atestado: ATESTADO,
    fontes: FONTES
  };
})();
