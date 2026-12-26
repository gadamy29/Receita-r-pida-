window.RR = window.RR || {}; RR.queixas = RR.queixas || {}; RR.exames = RR.exames || {}; RR.documentos = RR.documentos || {};

/* Hipotensão ou má perfusão no adulto. Conteúdo clínico, sem tela.
   Todas as doses estão "a conferir". "não confirmado" = não achei na fonte que consegui abrir.
   "Regra do app" = escolha nossa, sem diretriz. O campo fonte traz um id de fontes. */
(function () {
  'use strict';

  // ---------- Leitura segura do ctx: ausente nunca vira "não" nem "normal" ----------
  function sim(ctx, id) { return !!(ctx && ctx.r && ctx.r[id] === 'sim'); }
  function nao(ctx, id) { return !!(ctx && ctx.r && ctx.r[id] === 'nao'); }
  function tem(ctx, id) { return !!(ctx && ctx.c && ctx.c[id] === true); }
  function alterado(ctx, id) { return !!(ctx && ctx.e && ctx.e[id] === 'alterado'); }
  function normal(ctx, id) { return !!(ctx && ctx.e && ctx.e[id] === 'normal'); }
  function numero(v) { return typeof v === 'number' && isFinite(v) ? v : null; }
  function sv(ctx, campo) { return numero(ctx && ctx.sv ? ctx.sv[campo] : null); }
  function abaixo(ctx, campo, corte) { var v = sv(ctx, campo); return v !== null && v < corte; }
  function acima(ctx, campo, corte) { var v = sv(ctx, campo); return v !== null && v > corte; }
  function idade(ctx) { return numero(ctx && ctx.pac ? ctx.pac.idade : null); }
  function idoso(ctx) { var i = idade(ctx); return i !== null && i >= 65; }
  function peso(ctx) {
    var v = numero(ctx && ctx.pac ? ctx.pac.peso : null);
    return v !== null && v > 0 && v <= 300 ? v : null;
  }
  function gestante(ctx) { return !!(ctx && ctx.pac && ctx.pac.gestante === true); }
  function utero(ctx) {
    var ig = numero(ctx && ctx.pac ? ctx.pac.igSemanas : null);
    return gestante(ctx) && !(ig !== null && ig < 20);
  }
  function fertil(ctx) {
    var i = idade(ctx);
    return !!(ctx && ctx.pac && ctx.pac.sexo === 'F') && !gestante(ctx) && (i === null || (i >= 12 && i <= 55));
  }
  function respondida(ctx, id) { return sim(ctx, id) || nao(ctx, id); }
  function bomba(ctx) { return ctx && ctx.recurso ? ctx.recurso.bomba : null; }
  function br(n, casas) {
    var f = Math.pow(10, casas);
    return String(Math.round(n * f) / f).replace('.', ',');
  }
  function fixa(texto) { return function () { return texto; }; }

  // ---------- Pressão e perfusão ----------
  function pam(ctx) {
    var s = sv(ctx, 'pas'), d = sv(ctx, 'pad');
    return s !== null && d !== null ? (s + 2 * d) / 3 : null;
  }
  function pressaoPulso(ctx) {
    var s = sv(ctx, 'pas'), d = sv(ctx, 'pad');
    return s !== null && d !== null ? s - d : null;
  }
  function indiceChoque(ctx) {
    var f = sv(ctx, 'fc'), s = sv(ctx, 'pas');
    return f !== null && s !== null && s > 0 ? f / s : null;
  }
  // ESICM 2014: PAS < 90, PAM < 65 ou queda de 40 mmHg ou mais em relação ao habitual.
  function hipotenso(ctx) {
    var s = sv(ctx, 'pas'), h = sv(ctx, 'pasHabitual'), m = pam(ctx);
    return (s !== null && s < 90) || (m !== null && m < 65) || (s !== null && h !== null && h - s >= 40);
  }
  function idosoLimitrofe(ctx) { return idoso(ctx) && abaixo(ctx, 'pas', 110); }
  function cerebro(ctx) { return alterado(ctx, 'neurologico') || abaixo(ctx, 'glasgow', 15); }
  function pele(ctx) { return alterado(ctx, 'perfusao') || alterado(ctx, 'livedo') || alterado(ctx, 'extremidades'); }
  // As três janelas da perfusão: pele, rim e cérebro.
  function janelas(ctx) { return (pele(ctx) ? 1 : 0) + (sim(ctx, 'diurese_baixa') ? 1 : 0) + (cerebro(ctx) ? 1 : 0); }
  // PAS a menos de 20 mmHg da habitual informada: o limite de 110 do idoso não se aplica (regra do app).
  function pertoDoHabitual(ctx) {
    var s = sv(ctx, 'pas'), h = sv(ctx, 'pasHabitual');
    return s !== null && h !== null && h - s < 20;
  }
  // Regra do app: hipotensão (ou idoso com PAS < 110) com 1 janela alterada; ou, com pressão normal, 2 janelas, ou enchimento lento com livedo.
  function choque(ctx) {
    var n = janelas(ctx);
    return (hipotenso(ctx) && n >= 1) || (idosoLimitrofe(ctx) && !pertoDoHabitual(ctx) && n >= 1) || n >= 2 || (alterado(ctx, 'perfusao') && alterado(ctx, 'livedo'));
  }
  // Pressão baixa habitual: só com tudo respondido e examinado. Limite de 80 mmHg: regra do app.
  var NEGADAS_HABITUAL = ['sintoma_agora', 'febre_infeccao', 'suspeita_infeccao','sangramento_visivel', 'melena_hematemese', 'trauma_recente', 'dor_toracica', 'dispneia', 'sincope', 'exposicao_alergeno', 'diurese_baixa'];
  function habitual(ctx) {
    var s = sv(ctx, 'pas'), f = sv(ctx, 'fc');
    return sim(ctx, 'pa_habitual_baixa') && s !== null && s >= 80 && f !== null && f >= 50 && f <= 100 && !acima(ctx, 'tax', 37.9) &&
      NEGADAS_HABITUAL.every(function (id) { return nao(ctx, id); }) && !sim(ctx, 'excesso_remedio') &&
      normal(ctx, 'perfusao') && normal(ctx, 'neurologico') && janelas(ctx) === 0;
  }
  function hipotensaoReal(ctx) { return hipotenso(ctx) && !habitual(ctx); }
  function instavel(ctx) { return hipotensaoReal(ctx) || choque(ctx); }

  // ---------- Perfis de mecanismo ----------
  function jugularCheia(ctx) { return alterado(ctx, 'jugulares'); }
  function congesto(ctx) { return jugularCheia(ctx) || alterado(ctx, 'ausculta_pulmonar') || alterado(ctx, 'us_pulmao'); }
  function pulmaoCongesto(ctx) { return alterado(ctx, 'ausculta_pulmonar') || alterado(ctx, 'us_pulmao'); }
  // No infarto de ventrículo direito a jugular cheia é esperada: quem freia o volume é o pulmão.
  function freioVolume(ctx) { return vdInfarto(ctx) ? pulmaoCongesto(ctx) : congesto(ctx); }
  // Febre "não" não descarta infecção: foco referido ou Tax medida também contam.
  function infeccao(ctx) {
    return acima(ctx, 'tax', 37.9) || ['febre_infeccao', 'suspeita_infeccao', 'foco_pulmao', 'foco_urina', 'foco_pele', 'foco_meninge'].some(function (id) { return sim(ctx, id); });
  }
  function abreFocos(ctx) {
    return infeccao(ctx) || abaixo(ctx, 'tax', 36) ||
      ((idoso(ctx) || tem(ctx, 'imunossupressao') || tem(ctx, 'hepatopatia')) && (cerebro(ctx) || hipotensaoReal(ctx)));
  }
  function medula(ctx) { return sim(ctx, 'trauma_recente') && sim(ctx, 'deficit_motor'); }
  // Dissecção: a pergunta só abre com dor; dor torácica e nas costas negadas também contam como dado explícito.
  function semDisseccao(ctx) { return nao(ctx, 'dor_rasga') || (nao(ctx, 'dor_toracica') && !sim(ctx, 'dor_costas') && !sim(ctx, 'dor_rasga')); }
  function semSangria(ctx) {
    return ['sangramento_visivel', 'melena_hematemese', 'trauma_recente'].every(function (id) { return nao(ctx, id); }) && !fonteSangramento(ctx);
  }
  function semTamponamento(ctx) {
    return !alterado(ctx, 'us_derrame') && (normal(ctx, 'us_derrame') || (normal(ctx, 'bulhas_abafadas') && normal(ctx, 'pulso_paradoxal')));
  }
  // Antitrombótico só com "não" explícito para sangramento e dissecção.
  function antiagregar(ctx) { return semSangria(ctx) && semDisseccao(ctx) && !sim(ctx, 'dengue_suspeita'); }
  function anticoagularIam(ctx) { return antiagregar(ctx) && !tem(ctx, 'anticoagulante'); }
  function anticoagularTep(ctx) { return anticoagularIam(ctx) && semTamponamento(ctx); }
  function pendenciasAnticoagular(ctx, tep) {
    var contra = [], falta = [];
    if (fonteSangramento(ctx)) { contra.push('sangramento ou trauma'); }
    if (sim(ctx, 'dor_rasga')) { contra.push('suspeita de dissecção de aorta'); }
    if (sim(ctx, 'dengue_suspeita')) { contra.push('suspeita de dengue'); }
    if (tep && tampona(ctx)) { contra.push('suspeita de tamponamento'); }
    ['sangramento_visivel', 'melena_hematemese', 'trauma_recente'].forEach(function (id) { if (!respondida(ctx, id)) { falta.push(nomePergunta(id)); } });
    if (!sim(ctx, 'dor_rasga') && !semDisseccao(ctx)) { falta.push(sim(ctx, 'dor_toracica') || sim(ctx, 'dor_costas') ? nomePergunta('dor_rasga') : nomePergunta('dor_toracica')); }
    if (tep && !semTamponamento(ctx) && !tampona(ctx)) { falta.push('Ultrassom sem derrame pericárdico; ou bulhas normais e ausência de pulso paradoxal'); }
    return (contra.length ? 'NÃO APLICAR: ' + contra.join('; ') + '. Discutir com o hospital. ' : '') + (falta.length ? 'Falta: ' + falta.join(' ') : '');
  }
  function vdInfarto(ctx) { return sim(ctx, 'v4r') || (sim(ctx, 'supra_inferior') && !nao(ctx, 'v4r')); }
  function remedioCardiaco(ctx) { return tem(ctx, 'betabloqueador') || tem(ctx, 'bloqueador_calcio'); }
  function ectopica(ctx) {
    var gravida = sim(ctx, 'atraso_menstrual') || (gestante(ctx) && !utero(ctx));
    return gravida && (alterado(ctx, 'us_abdome_fast') ||
      (sim(ctx, 'dor_abdominal') && (instavel(ctx) || sim(ctx, 'sincope') || acima(ctx, 'fc', 100))));
  }
  function ectopicaNaoAfastada(ctx) {
    var semResposta = fertil(ctx) ? !respondida(ctx, 'atraso_menstrual') : gestante(ctx) && numero(ctx.pac.igSemanas) === null;
    var exame = ctx && ctx.lab ? ctx.lab.beta_hcg : null;
    return semResposta && exame !== 'negativo' && !ectopica(ctx) &&
      (sim(ctx, 'dor_abdominal') || sim(ctx, 'sincope') || hipotensaoReal(ctx));
  }
  // Dor súbita acima de 60 anos, mesmo com pressão normal: olhar a aorta.
  function aortaAtencao(ctx) {
    var i = idade(ctx);
    return i !== null && i > 60 && (sim(ctx, 'dor_costas') || sim(ctx, 'dor_abdominal')) &&
      (sim(ctx, 'dor_rasga') || (!!ctx && ctx.tempo === 'minutos')) && !normal(ctx, 'us_aorta') && !aneurisma(ctx);
  }
  function disseccaoGrave(ctx) {
    return sim(ctx, 'dor_rasga') && (instavel(ctx) || cerebro(ctx) || sim(ctx, 'sincope') || alterado(ctx, 'ausculta_cardiaca'));
  }
  function aneurisma(ctx) {
    var i = idade(ctx);
    if (alterado(ctx, 'pulsacao_abdominal') || alterado(ctx, 'us_aorta')) {
      return sim(ctx, 'dor_abdominal') || sim(ctx, 'dor_costas') || sim(ctx, 'sincope') || instavel(ctx);
    }
    return i !== null && i > 60 && sim(ctx, 'dor_costas') && (instavel(ctx) || sim(ctx, 'sincope'));
  }
  function neurogenicoLimpo(ctx) {
    return sim(ctx, 'trauma_recente') && sim(ctx, 'deficit_motor') && hipotenso(ctx) && !acima(ctx, 'fc', 80) &&
      normal(ctx, 'extremidades') && normal(ctx, 'us_abdome_fast') && nao(ctx, 'sangramento_visivel');
  }
  function fonteSangramento(ctx) {
    return sim(ctx, 'sangramento_visivel') || sim(ctx, 'melena_hematemese') || sim(ctx, 'trauma_recente') ||
      alterado(ctx, 'toque_retal') || alterado(ctx, 'us_abdome_fast') || ectopica(ctx) || aneurisma(ctx);
  }
  function hemorragia(ctx) {
    var ic = indiceChoque(ctx);
    if (neurogenicoLimpo(ctx)) { return false; }
    return ectopica(ctx) || aneurisma(ctx) ||
      (fonteSangramento(ctx) && (instavel(ctx) || idosoLimitrofe(ctx) || (ic !== null && ic >= 1)));
  }
  function pneumo(ctx) {
    return arNaPleura(ctx) && instavel(ctx) &&
      (jugularCheia(ctx) || sim(ctx, 'dispneia') || sim(ctx, 'trauma_recente'));
  }
  // Exige timpanismo ou deslizamento ausente: murmúrio abolido sozinho também é hemotórax, derrame ou intubação seletiva.
  function arNaPleura(ctx) {
    return !nao(ctx, 'timpanismo') && ((alterado(ctx, 'murmurio_unilateral') && sim(ctx, 'timpanismo')) || alterado(ctx, 'us_deslizamento'));
  }
  // Lado mudo com repercussão e ainda sem percussão nem deslizamento avaliados.
  function percutir(ctx) {
    return alterado(ctx, 'murmurio_unilateral') && !arNaPleura(ctx) && !nao(ctx, 'timpanismo') && !normal(ctx, 'percussao') &&
      (instavel(ctx) || jugularCheia(ctx) || abaixo(ctx, 'spo2', 94));
  }
  function causaConhecida(ctx) {
    return [percutir, pneumo, tampona, anafilaxia, hemorragia, disseccaoGrave, taquiInstavel, bradiInstavel, tepProvavel, cardio, dengueChoque, dengueAlarme, sepse, crise, toxico, neurogenicoLimpo, perdaVolume]
      .some(function (f) { return f(ctx); });
  }
  // Choque, ou hipotensão com sintoma, FC acima de 100 ou PAS abaixo de 80, sem mecanismo reconhecido (regra do app).
  function choqueSemCausa(ctx) {
    if (causaConhecida(ctx)) { return false; }
    if (choque(ctx)) { return true; }
    return hipotensaoReal(ctx) && (abaixo(ctx, 'pas', 80) || (!sim(ctx, 'excesso_remedio') && !sim(ctx, 'prodromo_vagal') && (sim(ctx, 'sintoma_agora') || acima(ctx, 'fc', 100))));
  }
  function infeccaoSimples(ctx) { return infeccao(ctx) && !sepse(ctx) && !instavel(ctx) && !sim(ctx, 'dengue_suspeita'); }
  function outroFoco(ctx) { return ['foco_pulmao', 'foco_urina', 'foco_pele', 'foco_meninge'].some(function (id) { return sim(ctx, id); }); }
  function tampona(ctx) {
    return instavel(ctx) && (alterado(ctx, 'us_derrame') ||
      (jugularCheia(ctx) && (alterado(ctx, 'bulhas_abafadas') || alterado(ctx, 'pulso_paradoxal'))));
  }
  function riscoTev(ctx) {
    return tem(ctx, 'tev_previo') || tem(ctx, 'cirurgia_recente') || tem(ctx, 'cancer_ativo') || sim(ctx, 'imobilizacao') || gestante(ctx);
  }
  function tepProvavel(ctx) {
    var sintoma = sim(ctx, 'dispneia') || sim(ctx, 'dor_toracica') || sim(ctx, 'sincope');
    var veia = alterado(ctx, 'us_vv_mmii') || alterado(ctx, 'mmii');
    // Febre não exclui: com sinal de trombose ou ventrículo direito dilatado, continua valendo.
    return instavel(ctx) && sintoma && !sim(ctx, 'supra_st') &&
      (veia || alterado(ctx, 'us_vd') || (riscoTev(ctx) && !infeccao(ctx) && jugularCheia(ctx) && normal(ctx, 'ausculta_pulmonar')));
  }
  function cardio(ctx) {
    return instavel(ctx) && (sim(ctx, 'supra_st') || alterado(ctx, 'us_coracao') ||
      (jugularCheia(ctx) && (alterado(ctx, 'ausculta_pulmonar') || tem(ctx, 'cardiopatia'))));
  }
  // Cardioversão só com o ECG lido: sem resposta sobre a onda P, o app pede o ECG.
  function taquiInstavel(ctx) {
    var f = sv(ctx, 'fc');
    return f !== null && f >= 150 && nao(ctx, 'onda_p') &&
      (instavel(ctx) || cerebro(ctx) || sim(ctx, 'dor_toracica') || alterado(ctx, 'ausculta_pulmonar'));
  }
  function intoxCardiaca(ctx) { return sim(ctx, 'excesso_remedio') && sim(ctx, 'excesso_cardiaco'); }
  // Síncope com FC baixa é instável; a exceção é o desmaio vagal típico, já recuperado.
  function bradiInstavel(ctx) {
    return abaixo(ctx, 'fc', 50) && !intoxCardiaca(ctx) && !neurogenicoLimpo(ctx) &&
      (instavel(ctx) || cerebro(ctx) || sim(ctx, 'dor_toracica') || alterado(ctx, 'ausculta_pulmonar') ||
        (sim(ctx, 'sincope') && !sim(ctx, 'prodromo_vagal')));
  }
  function dengueChoque(ctx) {
    var pp = pressaoPulso(ctx);
    return sim(ctx, 'dengue_suspeita') && (instavel(ctx) || (pp !== null && pp < 20));
  }
  function dengueAlarme(ctx) { return sim(ctx, 'dengue_suspeita') && sim(ctx, 'dengue_alarme') && !dengueChoque(ctx); }
  function perdaVolume(ctx) {
    return (sim(ctx, 'vomito_diarreia') || tem(ctx, 'queimadura_extensa')) && instavel(ctx) && !jugularCheia(ctx);
  }
  function sepse(ctx) {
    // Tax baixa só conta como infecção se não houver sangramento nem remédio a mais que explique.
    var fria = abaixo(ctx, 'tax', 36) && !fonteSangramento(ctx) && !sim(ctx, 'excesso_remedio');
    return (infeccao(ctx) || fria) && (hipotensaoReal(ctx) || cerebro(ctx) || sim(ctx, 'diurese_baixa') || alterado(ctx, 'perfusao') ||
      (abaixo(ctx, 'spo2', 93) && sim(ctx, 'dispneia')) || choque(ctx));
  }
  function crise(ctx) {
    return (tem(ctx, 'corticoide_cronico') || tem(ctx, 'insuficiencia_adrenal')) && instavel(ctx) &&
      (sim(ctx, 'parou_corticoide') || sim(ctx, 'vomito_diarreia') || infeccao(ctx) || tem(ctx, 'cirurgia_recente') || sim(ctx, 'trauma_recente'));
  }
  // Excesso de remédio sem repercussão não entra aqui: fica na pontuação, sem faixa de gravidade.
  function toxico(ctx) {
    return sim(ctx, 'excesso_remedio') && !infeccao(ctx) &&
      (choque(ctx) || cerebro(ctx) || (intoxCardiaca(ctx) && (abaixo(ctx, 'fc', 50) || (hipotenso(ctx) && abaixo(ctx, 'fc', 60)))));
  }
  function anafilaxia(ctx) {
    return sim(ctx, 'exposicao_alergeno') && (hipotensaoReal(ctx) || alterado(ctx, 'sibilos'));
  }
  // Trauma com consciência alterada e pergunta sem resposta: tratar como TCE.
  function tce(ctx) {
    return sim(ctx, 'trauma_recente') && (sim(ctx, 'trauma_cranio') || abaixo(ctx, 'glasgow', 9) || (cerebro(ctx) && !nao(ctx, 'trauma_cranio')));
  }

  // ---------- Reavaliação: risco pelo pior momento, conduta pelo momento atual ----------
  function medidas(ctx) { return ctx && Array.isArray(ctx.medidas) ? ctx.medidas.filter(Boolean) : []; }
  function momentos(ctx) {
    return [ctx].concat(medidas(ctx).map(function (m) {
      var antes = Object.assign({}, m.sv || {});
      if (numero(antes.pasHabitual) === null) { antes.pasHabitual = sv(ctx, 'pasHabitual'); }
      return Object.assign({}, ctx, { sv: antes, e: m.e || {}, r: m.r || (ctx && ctx.r) || {}, c: m.c || (ctx && ctx.c) || {} });
    }));
  }
  function algum(ctx, fn) { return momentos(ctx).some(function (c) { return !!fn(c); }); }
  function feitos(ctx) { return ctx && Array.isArray(ctx.feitos) ? ctx.feitos : []; }
  function feito(ctx, prefixo) {
    return feitos(ctx).some(function (f) { return !!f && String(f.id || '').indexOf(prefixo) === 0; });
  }
  function vasoativo(ctx) { return feito(ctx, 'noradrenalina') || feito(ctx, 'dobutamina') || feito(ctx, 'adrenalina_ev'); }
  // Melhorou: houve instabilidade antes, e agora pressão, pele e consciência estão normais.
  function resolvido(ctx) {
    return medidas(ctx).length > 0 && algum(ctx, instavel) && sv(ctx, 'pas') !== null && !instavel(ctx) &&
      normal(ctx, 'perfusao') && normal(ctx, 'neurologico') && !abaixo(ctx, 'glasgow', 15);
  }
  function agora(ctx) { return !resolvido(ctx); }

  // ---------- Doses ----------
  var SEM_PESO = ' Informe o peso para calcular.';
  function poucoVolume(ctx) { return tem(ctx, 'cardiopatia') || tem(ctx, 'drc') || vdInfarto(ctx) || freioVolume(ctx); }
  function aliquota(ctx) { return poucoVolume(ctx) ? 250 : 500; }
  // mL de uma etapa, para o botão "feito". null = não há volume a fazer de rotina.
  function mlVolume(ctx) { return freioVolume(ctx) ? null : aliquota(ctx); }
  // Sepse com crepitação e jugular examinada sem turgência: pode ser pneumonia, não falência da bomba.
  function crepitaSemJugular(ctx) { return pulmaoCongesto(ctx) && normal(ctx, 'jugulares'); }
  function mlVolumeSepse(ctx) { return crepitaSemJugular(ctx) ? 250 : mlVolume(ctx); }
  function curtaVolumeSepse(ctx) { return crepitaSemJugular(ctx) ? '250 mL, reavaliar; vasopressor cedo' : curtaVolume(ctx); }
  function comVolume(p, ml) { p.volume = true; p.mlDose = ml; return p; }
  function doseVolume(ctx) {
    if (freioVolume(ctx)) {
      return 'Há sinal de congestão: não fazer volume de rotina. Se a dúvida persistir, 250 mL uma única vez, com ausculta e jugular antes e depois.';
    }
    return aliquota(ctx) + ' mL de Ringer lactato ou SF 0,9% em 15 a 30 min. Depois de cada etapa: PA, enchimento capilar, ausculta e jugular. Só repetir se melhorou e o pulmão continua limpo.' +
      (poucoVolume(ctx) ? ' Etapa menor por cardiopatia ou doença renal (regra do app).' : '');
  }
  function curtaVolume(ctx) { return freioVolume(ctx) ? 'Congesto: sem volume de rotina' : aliquota(ctx) + ' mL em 15 a 30 min e reavaliar'; }
  function doseVolumeSepse(ctx) {
    var p = peso(ctx);
    if (crepitaSemJugular(ctx)) {
      return '250 mL de cristaloide em 15 a 30 min e reavaliar ausculta, SpO2, PA e enchimento capilar. Se a crepitação aumentar ou a pressão não subir, parar o volume e começar a noradrenalina (regra do app).';
    }
    if (freioVolume(ctx)) { return doseVolume(ctx); }
    var t = p === null ? 'Total de referência: 30 mL/kg nas primeiras 3 h.' + SEM_PESO
      : 'Total de referência: ' + br(Math.min(30 * p, 3000), 0) + ' mL nas primeiras 3 h (30 mL/kg; teto do app: 3.000 mL. Com IMC acima de 30, usar peso ajustado ou ideal).';
    return t + ' Fazer em etapas: ' + doseVolume(ctx);
  }
  // Sangramento digestivo sem trauma: a pressão permissiva vem de estudos de trauma e não se aplica
  function digestivaPura(ctx) { return sim(ctx, 'melena_hematemese') && !sim(ctx, 'sangramento_visivel') && !sim(ctx, 'trauma_recente'); }
  function doseVolumeHemorragia(ctx) {
    if (digestivaPura(ctx) && !tce(ctx)) { return '250 a 500 mL por vez, reavaliando enchimento capilar, consciência e PAM (cerca de 65: regra do app, a conferir). A pressão permissiva de 80 a 90 é do trauma e não vale aqui. Evitar encher demais na cirrose. Sangue cedo.'; }
    if (tce(ctx)) { return '250 mL de SF 0,9% por vez (tamanho da etapa: regra do app), até PAM de 80 mmHg ou mais. Não usar Ringer lactato no TCE grave.'; }
    if (medula(ctx)) { return '250 mL por vez (tamanho da etapa: regra do app), até PAM de 75 a 80 mmHg ou mais. Sem pressão permissiva: a medula lesada depende da pressão.'; }
    return '250 mL por vez (tamanho da etapa: regra do app), só até PAS de 80 a 90 mmHg. Se usar SF 0,9%, no máximo 1 a 1,5 L.' +
      (idoso(ctx) || tem(ctx, 'has') ? ' Idoso ou hipertenso tolera mal esse alvo: individualize pela consciência e pela perfusão. Número: não confirmado.' : '');
  }
  function doseVolumeDengue(ctx) {
    var p = peso(ctx);
    return (p === null ? 'SF 0,9% 20 mL/kg em até 20 min.' + SEM_PESO
      : 'SF 0,9% ' + br(Math.min(20 * p, 2000), 0) + ' mL em até 20 min (20 mL/kg; teto do app: 2.000 mL).') +
      ' Reavaliar e repetir até 3 vezes se preciso. Com melhora: 10 mL/kg na segunda hora, com hematócrito em até 2 h, e seguir o fluxograma do Ministério da Saúde. Em cardiopata, renal crônico ou idoso, ajustar caso a caso.';
  }
  function mlDengue(ctx) { var p = peso(ctx); return p === null ? null : Math.min(20 * p, 2000); }
  function mlDengueC(ctx) { var p = peso(ctx); return p === null ? null : Math.min(10 * p, 1000); }
  function doseDengueC(ctx) {
    var ml = mlDengueC(ctx);
    return (ml === null ? 'SF 0,9% 10 mL/kg na primeira hora.' + SEM_PESO : 'SF 0,9% ' + br(ml, 0) + ' mL na primeira hora (10 mL/kg; teto do app: 1.000 mL).') +
      ' Começar sem esperar exame. Reavaliar em 1 h; hematócrito em 2 h. Em cardiopata, renal ou idoso, ajustar caso a caso.';
  }
  function doseQueimado(ctx) {
    var p = peso(ctx);
    return (p === null ? 'Ringer lactato 2 a 4 mL x peso (kg) x % de superfície queimada, em 24 h.' + SEM_PESO
      : 'Ringer lactato: para cada 1% de superfície queimada, ' + br(2 * p, 0) + ' a ' + br(4 * p, 0) + ' mL em 24 h.') +
      ' Metade nas primeiras 8 h, contadas da queimadura. Idoso, cardiopata ou renal: 2 a 3 mL. Ajustar para diurese de 0,5 a 1 mL/kg/h.';
  }
  // 4 mg em 250 mL = 16 mcg/mL. mL/h = mcg/kg/min x peso x 60 / 16.
  function doseNoraBomba(ctx) {
    var p = peso(ctx);
    var base = 'RÓTULO: NORADRENALINA 16 mcg/mL, SÓ COM BOMBA. 1 ampola de 4 mL (4 mg de noradrenalina base, 8 mg de hemitartarato) + 246 mL de SG 5%. A bula só indica SG 5%; o NHS e o HC-UFTM também aceitam SF 0,9%. IMAO ou tricíclico em uso aumentam o efeito: subir devagar. ';
    if (p === null) { return base + 'Sem peso: começar com 13 mL/h (cerca de 3,5 mcg/min) e não passar de 28 mL/h, que é o limite para 50 kg.' + SEM_PESO; }
    var q = Math.min(p, 120), max = Math.min(0.15 * q, 15) * 3.75;
    return base + 'Para ' + br(p, 1) + ' kg: começar com ' + br(0.05 * q * 3.75, 1) + ' mL/h (0,05 mcg/kg/min) e subir a cada 5 a 10 min. Limite na veia periférica: ' + br(max, 1) +
      ' mL/h (0,15 mcg/kg/min, sem passar de 15 mcg/min).' + (p > 120 ? ' Conta feita com 120 kg.' : '');
  }
  // 4 mg em 1.000 mL = 4 mcg/mL. Equipo comum de 20 gotas/mL: gotas/min = mcg/min x 5.
  function doseNoraGotas(ctx) {
    var p = peso(ctx);
    var base = 'RÓTULO: NORADRENALINA 4 mcg/mL, GOTEJAMENTO. 1 ampola de 4 mL (4 mg de noradrenalina base) em 1.000 mL de SG 5%. Só em equipo comum, de 20 gotas/mL: a conta não serve para microgotas. IMAO ou tricíclico em uso aumentam o efeito: subir devagar. ';
    if (p === null) { return base + 'Sem peso: começar com cerca de 18 gotas/min (3,5 mcg/min) e não passar de 38 gotas/min, que é o limite para 50 kg.' + SEM_PESO; }
    var q = Math.min(p, 120), mcg = 0.05 * q;
    var fim = ' Não passar de ' + br(Math.min(0.75 * q, 75), 0) + ' gotas/min (0,15 mcg/kg/min, máximo 15 mcg/min). Divergência: a bula começa com 40 a 60 gotas/min.';
    return base + 'Para ' + br(p, 1) + ' kg: começar com cerca de ' + br(mcg * 5, 0) + ' gotas/min, ou ' + br(mcg * 15, 0) + ' mL/h (0,05 mcg/kg/min).' + fim;
  }
  // 250 mg em 250 mL = 1.000 mcg/mL. mL/h = mcg/kg/min x peso x 0,06.
  function doseDobuta(ctx) {
    var p = peso(ctx);
    var base = 'RÓTULO: DOBUTAMINA 1 mg/mL, SÓ COM BOMBA. 1 ampola de 20 mL (250 mg) + 230 mL de SF 0,9% ou SG 5%. Não misturar com hidrocortisona, bicarbonato ou heparina. Não usar na miocardiopatia hipertrófica obstrutiva. Betabloqueador reduz o efeito. ';
    if (p === null) { return base + 'Começar com 2,5 mcg/kg/min; máximo habitual 20 mcg/kg/min.' + SEM_PESO; }
    var q = Math.min(p, 120);
    return base + 'Para ' + br(p, 1) + ' kg: começar com ' + br(2.5 * q * 0.06, 1) + ' mL/h (2,5 mcg/kg/min). Máximo habitual: ' + br(20 * q * 0.06, 1) + ' mL/h (20 mcg/kg/min).' +
      (p > 120 ? ' Conta feita com 120 kg (regra do app).' : '');
  }
  function doseEnoxa(ctx) {
    var p = peso(ctx);
    var rim = ' Com clearance abaixo de 30 mL/min: a mesma dose, 1 vez ao dia.';
    if (p === null) { return 'Enoxaparina 1 mg/kg SC a cada 12 h.' + rim + SEM_PESO; }
    if (p > 150) { return 'Enoxaparina 1 mg/kg SC a cada 12 h. Acima de 150 kg o app não calcula: conferir com o hospital de referência.' + rim; }
    return 'Enoxaparina ' + br(p, 0) + ' mg SC a cada 12 h (1 mg/kg).' + rim + (tem(ctx, 'drc') ? ' Há doença renal marcada: confirme o clearance antes da segunda dose.' : '');
  }
  // Enoxaparina no infarto com supra: tetos nas 2 primeiras doses SC (100 mg abaixo de 75 anos; 75 mg com 75 ou mais).
  function doseEnoxaIam(ctx) {
    var p = peso(ctx), i = idade(ctx);
    var rim = ' Com clearance abaixo de 30 mL/min: 1 mg/kg SC a cada 24 h, em qualquer idade.';
    if (i === null) { return 'Informe a idade: abaixo de 75 anos há bolus EV; com 75 ou mais, não.' + rim; }
    if (i >= 75) {
      return 'Sem bolus EV. ' + (p === null ? '0,75 mg/kg SC a cada 12 h, máximo 75 mg nas 2 primeiras doses.' + SEM_PESO : br(Math.min(0.75 * p, 75), 0) + ' mg SC a cada 12 h (0,75 mg/kg, máximo 75 mg nas 2 primeiras doses).') + rim;
    }
    return '30 mg EV em bolus e, em seguida, ' + (p === null ? '1 mg/kg SC a cada 12 h, máximo 100 mg nas 2 primeiras doses.' + SEM_PESO : br(Math.min(p, 100), 0) + ' mg SC a cada 12 h (1 mg/kg, máximo 100 mg nas 2 primeiras doses).') + rim;
  }
  function listeria(ctx) {
    var i = idade(ctx);
    return (i !== null && i > 50) || tem(ctx, 'imunossupressao') || tem(ctx, 'hepatopatia') || gestante(ctx);
  }
  var CUIDADO_CEF = ' Ceftriaxona: correr em pelo menos 30 min; nunca na mesma linha com Ringer ou gluconato de cálcio (outro acesso, ou lavar antes).';
  function doseAntibiotico(ctx) {
    if (sim(ctx, 'alergia_betalactamico')) {
      return 'Alergia grave a betalactâmico: não usar ceftriaxona. Urinário: ciprofloxacino 400 mg EV. Abdominal: ciprofloxacino 400 mg EV + metronidazol 500 mg EV. Meníngeo: o protocolo do Einstein cita meropenem 2 g EV a cada 8 h; decidir com o hospital de referência. Pulmonar, pele ou sem foco: esquema não confirmado; decidir já com a referência.';
    }
    var L = [], cef = 'ceftriaxona 2 g EV';
    if (sim(ctx, 'foco_meninge')) {
      L.push('Meníngeo: dexametasona 10 mg EV antes ou junto da primeira dose, depois a cada 6 h; ' + cef + ', repetir a cada 12 h; ampicilina 2 g EV a cada 4 h' +
        (listeria(ctx) ? ' (indicada neste paciente)' : ' só se tiver mais de 50 anos, imunossupressão, gestação ou cirrose') + '; vancomicina conforme o protocolo do hospital');
    }
    if (sim(ctx, 'foco_pulmao')) { L.push('Pulmonar: ' + cef + ' + claritromicina 500 mg em 250 mL, em 60 min ou mais, nunca em bolus (250 mg se clearance abaixo de 30; não usar com sinvastatina, QT longo ou potássio baixo; cuidado com verapamil, diltiazem e anlodipino)'); }
    if (sim(ctx, 'foco_urina')) { L.push('Urinário: ' + cef); }
    if (sim(ctx, 'dor_abdominal')) { L.push('Abdominal: ' + cef + ' + metronidazol 500 mg EV'); }
    if (sim(ctx, 'foco_pele')) { L.push('Pele: oxacilina 2 g EV; com necrose, trocar por ' + cef + ' + clindamicina 600 mg EV'); }
    if (!L.length) {
      return 'Sem foco definido: ' + cef + ' (escolha do app para unidade pequena, a confirmar). O protocolo do HC-UFTM 2026 usa cefepime 2 g EV + metronidazol 500 mg EV.' + CUIDADO_CEF;
    }
    return L.join('. ') + '. Se há mais de um foco, a ceftriaxona é feita uma vez só. A primeira dose não espera a creatinina.' + CUIDADO_CEF;
  }
  function curtaAntibiotico(ctx) { return sim(ctx, 'alergia_betalactamico') ? 'Antibiótico já, sem betalactâmico' : 'Antibiótico pelo foco, na 1ª hora'; }

  function passo(ordem, id, texto, curta, dose, porque, fonte, se) {
    var p = { ordem: ordem, id: id, texto: texto, dose: dose || function () { return null; }, porque: porque, fonte: fonte, conferir: true };
    if (curta) { p.doseCurta = typeof curta === 'function' ? curta : fixa(curta); }
    if (se) { p.se = se; }
    return p;
  }
  // Os três passos da noradrenalina: só aparece a versão que combina com a resposta sobre a bomba.
  function noradrenalina(ordem, porque, se) {
    var vale = function (ctx) { return agora(ctx) && (!se || se(ctx)); };
    var cuidado = ' Veia calibrosa no antebraço, acima do punho; segundo acesso pronto; olhar a pele de hora em hora; PA no outro braço a cada 5 a 10 min até estabilizar.';
    return [
      passo(ordem, 'informar_bomba', 'Informe se há bomba de infusão para ver o preparo da noradrenalina.', 'Noradrenalina: informe se há bomba', null, 'As duas soluções têm concentração 4 vezes diferente. O app mostra só uma, para não haver troca.', 'hcuftm2026', function (ctx) { return vale(ctx) && bomba(ctx) !== 'sim' && bomba(ctx) !== 'nao'; }),
      passo(ordem, 'noradrenalina_bomba', 'Noradrenalina em veia periférica, com bomba. Não espere o acesso central.' + cuidado, 'Noradrenalina 16 mcg/mL, com bomba', doseNoraBomba, porque, 'ggc_nora', function (ctx) { return vale(ctx) && bomba(ctx) === 'sim'; }),
      passo(ordem, 'noradrenalina_gotejamento', 'Sem bomba: noradrenalina bem diluída, por gotejamento, só como ponte até a transferência, com alguém contando as gotas.' + cuidado, 'Noradrenalina 4 mcg/mL, em gotas', doseNoraGotas, porque + ' Sem bomba, o gotejo muda com a posição do braço. A solução mais diluída torna menor o erro de cada gota, mas leva mais volume.', 'bula_nora', function (ctx) { return vale(ctx) && bomba(ctx) === 'nao'; })
    ];
  }
  // Adrenalina na bradicardia: mesmos preparos do capítulo de reação alérgica, um só conforme a bomba.
  function adrenalinaBradi(ordem, se) {
    var porque = 'A adrenalina estimula o coração pelo receptor beta, sem depender do vago. O efeito passa em minutos: não deixe a infusão acabar.';
    return [
      passo(ordem, 'informar_bomba_adrenalina', 'Informe se há bomba de infusão para ver o preparo da adrenalina.', 'Adrenalina: informe se há bomba', null, 'As duas soluções têm concentração 10 vezes diferente. O app mostra só uma.', 'aclsBradi', function (ctx) { return se(ctx) && bomba(ctx) !== 'sim' && bomba(ctx) !== 'nao'; }),
      passo(ordem, 'adrenalina_ev_bomba', 'Atropina sem efeito: adrenalina em infusão, com bomba, até o marca-passo ou a transferência.', 'Adrenalina 10 mcg/mL, com bomba',
        fixa('RÓTULO: ADRENALINA 10 mcg/mL, SÓ COM BOMBA. 1 ampola de 1 mg em 100 mL de SF 0,9%. 2 a 10 mcg/min = 12 a 60 mL/h. Começar com 12 mL/h e titular. Alternativa, também só com bomba: dopamina 5 a 20 mcg/kg/min (preparo não confirmado).'), porque, 'aclsBradi', function (ctx) { return se(ctx) && bomba(ctx) === 'sim'; }),
      passo(ordem, 'adrenalina_ev_gotejamento', 'Atropina sem efeito e sem bomba: adrenalina bem diluída, em gotas, só como ponte, com alguém contando.', 'Adrenalina 1 mcg/mL, em gotas',
        fixa('RÓTULO: ADRENALINA 1 mcg/mL, GOTEJAMENTO. 1 ampola de 1 mg em 1.000 mL de SF 0,9%. Equipo comum, de 20 gotas/mL. 2 a 4 mcg/min = 40 a 80 gotas/min. Não passar disso: acima, precisa de bomba. Dopamina não deve ser feita sem bomba.'), porque + ' O volume é alto: ausculte o pulmão.', 'aclsBradi', function (ctx) { return se(ctx) && bomba(ctx) === 'nao'; })
    ];
  }
  // AAS e reperfusão valem na conduta cardiogênica e na de arritmia.
  function infarto(ordem) {
    return [
      passo(ordem, 'aas', 'Supra de ST: AAS mastigado e discussão imediata da reperfusão com o hospital de referência.', 'AAS 160 a 325 mg mastigado; reperfusão',
        fixa('AAS 160 a 325 mg mastigado. Se for receber fibrinolítico: clopidogrel 300 mg até 75 anos; acima de 75, 75 mg, sem ataque.'),
        'No choque, a angioplastia é melhor que o fibrinolítico, qualquer que seja o tempo. Sem hemodinâmica em tempo hábil, o fibrinolítico é decidido com o hospital, depois de rever as contraindicações.', 'sbc2015', function (ctx) { return sim(ctx, 'supra_st') && antiagregar(ctx); }),
      passo(ordem + 2, 'enoxaparina_iam', 'Enoxaparina no infarto com supra: combinar com o hospital que vai receber.', 'Enoxaparina: combinar com o hospital', doseEnoxaIam,
        'Acompanha o fibrinolítico e evita que a artéria feche de novo. No idoso o bolus aumenta o sangramento cerebral, por isso sai.', 'enoxaIam', function (ctx) { return sim(ctx, 'supra_st') && anticoagularIam(ctx); }),
      passo(ordem, 'antitrombotico_falta', 'Supra de ST: antes de AAS, enoxaparina ou fibrinolítico, afastar sangramento e dissecção.', 'Antes do AAS: sangramento? dissecção?',
        function (ctx) { return pendenciasAnticoagular(ctx, false); }, 'A dissecção pode fechar a coronária e imitar um infarto. Nela, o antitrombótico agrava o sangramento.', 'aciDisseccao', function (ctx) { return sim(ctx, 'supra_st') && !antiagregar(ctx); }),
      passo(ordem + 2, 'anticoagulante_em_uso_iam', 'Já usa anticoagulante: perguntar nome e hora da última dose e não somar enoxaparina sem falar com a referência.', 'Já anticoagulado: nome e hora da dose', null, 'Dois anticoagulantes somados multiplicam o sangramento.', 'bula_enoxa', function (ctx) { return sim(ctx, 'supra_st') && tem(ctx, 'anticoagulante'); })
    ];
  }
  function volumeVD(ordem) {
    return comVolume(passo(ordem, 'volume_vd', 'Infarto de ventrículo direito com pulmão limpo: volume em etapas de 250 mL.', '250 mL por vez; parar se crepitar', fixa('250 mL de SF 0,9% em 15 min, reavaliando. Parar se surgirem crepitações ou linhas B, ou se a pressão não subir. A jugular cheia, sozinha, não impede.'),
      'O ventrículo direito infartado é um tubo mole: só empurra sangue para o pulmão se estiver bem cheio. Mas o excesso o dilata e espreme o esquerdo.', 'rvmi2022', function (ctx) { return agora(ctx) && vdInfarto(ctx) && !pulmaoCongesto(ctx); }), 250);
  }
  function atropina(ordem) {
    return passo(ordem, 'atropina', 'Bradicardia instável: atropina.', 'Atropina 1 mg EV, a cada 3 a 5 min', fixa('Atropina 1 mg EV em bolus, repetindo a cada 3 a 5 min, até 3 mg no total. 1 mg = 2 ampolas de 0,5 mg/mL ou 4 ampolas de 0,25 mg/mL: confira o rótulo. A bula brasileira traz 0,5 mg por dose, com o mesmo teto de 3 mg.'),
      'Ela bloqueia o freio vagal do nó sinusal, comum no infarto inferior. Se o bloqueio está abaixo do nó, ela não funciona: passe logo para o marca-passo.', 'aclsBradi', function (ctx) { return agora(ctx) && bradiInstavel(ctx); });
  }
  function extravasou(ordem) {
    return passo(ordem, 'extravasamento', 'Dor, palidez ou inchaço no acesso da noradrenalina: parar ali, passar para o segundo acesso, aspirar 3 a 5 mL pela cânula, retirar, aquecer e elevar o membro.', null,
      fixa('Se houver fentolamina: 5 mg em 5 mL de SF 0,9%, em injeções de 0,5 a 1 mL em 5 pontos ao redor. Disponibilidade local: não confirmada.'),
      'A noradrenalina fora da veia fecha os vasos da pele e pode causar necrose. Calor abre o vaso; gelo piora.', 'extravasamento', vasoativo);
  }
  function melhorou(texto) {
    return passo(1, 'melhorou', 'Melhorou: não repetir volume nem iniciar vasopressor. Completar o tratamento da causa que ainda não foi feito. ' + texto, 'Melhorou: sem mais volume; tratar a causa', null, 'Pressão, pele e consciência voltaram. O volume já cumpriu o papel; a causa ainda precisa de tratamento.', 'esicm2025', resolvido);
  }
  function transferir(ordem, texto, curta) {
    return passo(ordem, 'transferencia', texto, curta || 'Acionar a transferência já', null, 'O que você faz agora sustenta a circulação. Quem resolve a causa é o hospital, e o tempo até lá conta.', 'esicm2025');
  }
  var DEITAR = 'Deitar, monitorizar, 2 acessos calibrosos e oxigênio se SpO2 abaixo de 90%';
  var DEITAR_CURTA = 'Deitar, monitor, 2 acessos, oxigênio';

  // ---------- Destino: fonte única ----------
  var GRAVES_SIM = ['febre_infeccao', 'suspeita_infeccao', 'dor_costas', 'dor_rasga','sangramento_visivel', 'melena_hematemese', 'trauma_recente', 'dor_toracica', 'dispneia', 'dor_abdominal', 'exposicao_alergeno', 'excesso_remedio', 'atraso_menstrual', 'diurese_baixa', 'sintoma_agora'];
  function faltaParaAlta(ctx) {
    var f = ['pas', 'pad', 'fc', 'fr', 'spo2', 'tax'].filter(function (k) { return sv(ctx, k) === null; });
    var p = ['sintoma_agora', 'febre_infeccao', 'suspeita_infeccao', 'sangramento_visivel', 'melena_hematemese', 'trauma_recente', 'dor_toracica', 'dispneia', 'dor_abdominal', 'sincope', 'exposicao_alergeno', 'diurese_baixa'];
    if (fertil(ctx)) { p.push('atraso_menstrual'); }
    if (temAntiHipertensivo(ctx)) { p.push('excesso_remedio'); }
    p.forEach(function (k) { if (!sim(ctx, k) && !nao(ctx, k)) { f.push(k); } });
    ['estado_geral', 'perfusao', 'neurologico', 'pa_em_pe'].forEach(function (k) { if (k === 'pa_em_pe' && (choque(ctx) || hipotenso(ctx)) && !sim(ctx, 'pa_habitual_baixa')) { return; } if (!normal(ctx, k) && !alterado(ctx, k)) { f.push(k); } });
    if (sim(ctx, 'sincope') && sv(ctx, 'hgt') === null) { f.push('hgt'); }
    if (sim(ctx, 'sincope') && !respondida(ctx, 'ecg_normal')) { f.push('ecg_normal'); }
    if ((tem(ctx, 'has') || idoso(ctx)) && abaixo(ctx, 'pas', 110) && sv(ctx, 'pasHabitual') === null) { f.push('pasHabitual'); }
    return f;
  }
  // Dado presente e alterado também barra a alta. Cortes: regra do app, o médico define.
  function bloqueiosAlta(ctx) {
    var L = [];
    // Qualquer exame alterado barra. Exceções: PA em pé (vale a medida atual) e boca seca na perda leve, que se trata com soro oral.
    EXAME.forEach(function (x) {
      if (x.id === 'pa_em_pe' || (x.id === 'mucosas' && sim(ctx, 'vomito_diarreia') && !algum(ctx, instavel))) { return; }
      if (algum(ctx, function (m) { return alterado(m, x.id); })) { L.push('Exame alterado: ' + x.alterado.soap); }
    });
    [['Glicemia abaixo de 70 mg/dL', function (m) { return abaixo(m, 'hgt', 70); }], ['Glicemia acima de 300 mg/dL', function (m) { return acima(m, 'hgt', 300); }],
      ['PAS de 180 mmHg ou mais', function (m) { return acima(m, 'pas', 179); }], ['PAD de 110 mmHg ou mais', function (m) { return acima(m, 'pad', 109); }]].forEach(function (x) {
      if (algum(ctx, x[1])) { L.push(x[0] + '.'); }
    });
    [['FC abaixo de 50 bpm', function (m) { return abaixo(m, 'fc', 50); }], ['FC acima de 110 bpm', function (m) { return acima(m, 'fc', 110); }],
      ['FR acima de 22 irpm', function (m) { return acima(m, 'fr', 22); }], ['SpO2 abaixo de 94%', function (m) { return abaixo(m, 'spo2', 94); }],
      ['Tax abaixo de 36 °C', function (m) { return abaixo(m, 'tax', 36); }], ['Tax de 38 °C ou mais', function (m) { return acima(m, 'tax', 37.9); }],
      ['Glasgow abaixo de 15', function (m) { return abaixo(m, 'glasgow', 15); }]].forEach(function (x) {
      if (algum(ctx, x[1])) { L.push(x[0] + '.'); }
    });
    return L;
  }
  // Cólica da gastroenterite, com abdome normal e menos de 50 anos, não barra a alta.
  function colicaSimples(ctx) {
    var i = idade(ctx);
    return sim(ctx, 'vomito_diarreia') && normal(ctx, 'abdome') && i !== null && i < 50 && !algum(ctx, function (m) { return alterado(m, 'abdome'); });
  }
  // infeccaoOk: na infecção sem disfunção, a febre e o foco são o próprio diagnóstico e não barram.
  function barreirasAlta(ctx, infeccaoOk) {
    var L = bloqueiosAlta(ctx).filter(function (t) { return !(infeccaoOk && t.indexOf('Tax de 38') === 0); });
    GRAVES_SIM.forEach(function (k) {
      if (infeccaoOk && (k === 'febre_infeccao' || k === 'suspeita_infeccao')) { return; }
      if (k === 'dor_abdominal' && colicaSimples(ctx)) { return; }
      if (algum(ctx, function (m) { return sim(m, k); })) { L.push('Resposta positiva que precisa de explicação: ' + nomePergunta(k)); }
    });
    if (sim(ctx, 'sincope') && !sim(ctx, 'prodromo_vagal')) { L.push('Síncope sem gatilho vagal claro.'); }
    if (nao(ctx, 'ecg_normal')) { L.push('ECG alterado.'); }
    if (alterado(ctx, 'pa_em_pe')) { L.push('A pressão ainda cai em pé.'); }
    return L;
  }
  function temAntiHipertensivo(ctx) { return remedioCardiaco(ctx) || tem(ctx, 'anti_hipertensivo') || tem(ctx, 'diuretico'); }
  function calcularDestino(ctx, idHip) {
    var q = RR.queixas['choque'];
    var c = idHip && Object.prototype.hasOwnProperty.call(q.condutas, idHip) ? q.condutas[idHip] : null;
    var faltam = faltaParaAlta(ctx), motivos = [];
    var houveChoque = algum(ctx, choque), houvePA = algum(ctx, hipotensaoReal), volume = feito(ctx, 'volume');
    q.redflags.forEach(function (f) {
      if (f.quando(ctx)) { motivos.push(f.texto); } else if (algum(ctx, f.quando)) { motivos.push(f.texto + ' (em avaliação anterior)'); }
    });
    function saida(d, texto) { return { destino: d, texto: texto, motivos: motivos, faltam: faltam }; }

    if (vasoativo(ctx)) {
      motivos.push('Recebeu droga vasoativa.');
      return saida('transferencia', 'Transferir com droga vasoativa: leito com monitorização contínua, mesmo que a pressão tenha normalizado.');
    }
    if (!c) {
      if (houveChoque) { return saida('transferencia', 'Transferir: há sinais de choque, mesmo sem mecanismo definido. Estabilizar e acionar já.'); }
      if (houvePA) { return saida('observacao', 'Observar: houve hipotensão ainda sem explicação. Não dar alta antes de definir a causa.'); }
      if (sim(ctx, 'excesso_remedio')) { return saida('observacao', 'Observar: tomou remédio a mais. O tempo depende do remédio e da hora da última dose.'); }
      if (!motivos.length && !faltam.length && !volume && !barreirasAlta(ctx).length) { return saida('alta', 'Alta possível: sem hipotensão, sem má perfusão e sem sinal de alarme. Orientar conforme a queixa que trouxe o paciente.'); }
      return saida('a_definir', sv(ctx, 'pas') === null ? 'Destino a definir: falta medir a pressão.' : 'Destino a definir: ainda não há hipótese principal.');
    }
    if (idHip === 'hipotensao_sem_choque') {
      if (houveChoque) { return saida('transferencia', 'Há sinais de choque: reveja a hipótese e acione a transferência.'); }
      motivos = motivos.concat(barreirasAlta(ctx));
      if (volume) { motivos.push('Recebeu volume: confirmar que a melhora se mantém.'); }
      if (houvePA || motivos.length) { return saida('observacao', 'Observar: há um dado que impede a alta agora. Tempo mínimo: não confirmado; reavaliar até esclarecer.'); }
      if (faltam.length) { return saida('a_definir', 'Destino a definir: a alta depende dos dados que faltam.'); }
      return saida('alta', c.destinoTexto);
    }
    if (idHip === 'infeccao_sem_sepse') {
      if (algum(ctx, sepse) || houveChoque) { return saida('transferencia', 'Há disfunção de órgão ou má perfusão: conduzir como sepse e transferir.'); }
      motivos = motivos.concat(barreirasAlta(ctx, true));
      if (idoso(ctx) || tem(ctx, 'imunossupressao') || tem(ctx, 'hepatopatia') || gestante(ctx)) { motivos.push('Maior risco de piora: idade, imunossupressão, hepatopatia ou gestação.'); }
      if (sim(ctx, 'foco_meninge')) { motivos.push('Suspeita de meningite.'); }
      if (!outroFoco(ctx)) { motivos.push('Foco ainda não definido.'); }
      if (volume) { motivos.push('Recebeu volume: confirmar que a melhora se mantém.'); }
      if (houvePA || motivos.length) { return saida('observacao', c.destinoTexto); }
      if (faltam.length) { return saida('a_definir', 'Destino a definir: a alta depende dos dados que faltam.'); }
      return saida('alta', 'Alta com tratamento do foco, sinais de alarme por escrito e retorno: sem disfunção de órgão.');
    }
    if (idHip === 'pneumotorax_hipertensivo' && !algum(ctx, pneumo) && algum(ctx, percutir)) {
      return houveChoque || houvePA ? saida('transferencia', 'Percutir agora e acionar a transferência: falta saber se é ar ou líquido, mas há instabilidade.')
        : saida('observacao', 'Percutir agora: o resultado define a conduta. Sem alta com um lado do tórax sem murmúrio.');
    }
    if (idHip === 'choque_a_esclarecer' && !houveChoque && !algum(ctx, function (m) { return abaixo(m, 'pas', 80); })) {
      return saida('observacao', 'Tratar e reavaliar agora. Transferir se a pressão não ceder com a primeira etapa ou se surgir sinal de má perfusão.');
    }
    if (idHip === 'anafilatico') { return saida('observacao', c.destinoTexto); }
    if (idHip === 'disseccao' && algum(ctx, function (m) { return sim(m, 'dor_rasga'); })) { return saida('transferencia', c.destinoTexto); }
    if (idHip === 'hipovolemico' || idHip === 'medicamentoso') {
      if (idHip === 'medicamentoso' && algum(ctx, toxico)) { return saida('transferencia', 'Transferir: intoxicação com repercussão. A piora pode vir horas depois, sobretudo com remédio de liberação lenta.'); }
      if (idHip === 'hipovolemico' && (algum(ctx, dengueChoque) || (tem(ctx, 'queimadura_extensa') && houvePA))) { return saida('transferencia', 'Transferir: o plasma continua vazando por horas, mesmo depois de a pressão subir.'); }
      if (idHip === 'hipovolemico' && algum(ctx, dengueAlarme)) { return saida('observacao', 'Internar por pelo menos 48 h: dengue com sinal de alarme (Ministério da Saúde). Transferir se a unidade não interna ou se surgir sinal de choque.'); }
      if (houveChoque && !resolvido(ctx)) {
        if (!volume) { return saida('observacao', 'Tratar e reavaliar agora: ainda não recebeu volume. Transferir se o choque não reverter com as primeiras etapas.'); }
        return saida('transferencia', 'Transferir: o choque não reverteu com o tratamento inicial.');
      }
      if (sv(ctx, 'pas') === null) { return saida('a_definir', 'Destino a definir: falta medir a pressão.'); }
      if (houveChoque || houvePA) { return saida('observacao', c.destinoTexto); }
      motivos = motivos.concat(barreirasAlta(ctx));
      if (volume) { motivos.push('Recebeu volume: confirmar que a melhora se mantém.'); }
      if (motivos.length) { return saida('observacao', c.destinoTexto); }
      if (faltam.length) { return saida('a_definir', 'Destino a definir: a alta depende dos dados que faltam.'); }
      return saida('alta', idHip === 'hipovolemico' ? 'Alta com hidratação por via oral e sinais de alarme: não houve hipotensão nem sinal de choque.' : 'Alta com a medicação revista e retorno marcado: não houve hipotensão nem sinal de choque.');
    }
    var fechou = q.criterios.some(function (x) { return x.hipotese === idHip && algum(ctx, x.quando); });
    if (!fechou && !houveChoque && !houvePA) {
      if (sv(ctx, 'pas') === null) { return saida('a_definir', 'Destino a definir: falta medir a pressão.'); }
      return saida('observacao', 'Observar e investigar: a hipótese é possível, mas não há choque nem hipotensão medidos. Transferir se surgir instabilidade ou se o exame confirmar.');
    }
    return saida(c.destino, c.destinoTexto);
  }
  function nomePergunta(id) {
    var p = PERGUNTAS.filter(function (x) { return x.id === id; })[0];
    return p ? p.texto : id;
  }

  // ---------- Hipóteses ----------
  var HIPOTESES = [
    { id: 'septico', nome: 'Sepse ou choque séptico', cid: 'A41.9 (choque: R57.2, a confirmar)', gravidade: 'grave',
      resumo: 'Infecção que já compromete outro órgão. Pode chegar sem febre, só prostrado.',
      mecanismo: 'A resposta à infecção relaxa os vasos e os deixa porosos. O cano ficou largo e furado: a pressão cai mesmo com o coração batendo forte. No início a pele é quente; depois, com pouco volume dentro do vaso, esfria.',
      aFavor: ['Foco de infecção', 'Pele quente com diastólica baixa, no início', 'Confusão, taquipneia ou pouca urina'],
      contra: ['Jugular cheia com pulmão congesto', 'Início em minutos', 'Só pressão baixa, sem infecção e bem perfundido'],
      enganos: 'Crise adrenal, dengue grave, anafilaxia e embolia pulmonar. Idoso, imunossuprimido e quem tomou antitérmico podem não ter febre.' },
    { id: 'hemorragico', nome: 'Choque hemorrágico', cid: 'R57.1 (somar o CID da causa)', gravidade: 'grave',
      resumo: 'Sangue saiu do vaso, à vista ou escondido em tórax, abdome, pelve, coxa ou intestino.',
      mecanismo: 'Com menos sangue voltando, o coração enche pouco e ejeta pouco. O corpo fecha os vasos da pele e acelera o coração: a mão esfria e a pressão se mantém até a reserva acabar. Por isso a queda da pressão é tardia.',
      aFavor: ['Trauma, melena ou sangramento visível', 'Pele fria, jugular vazia e pressão de pulso estreita', 'Mulher em idade fértil com dor abdominal e atraso', 'Mais de 60 anos com dor abdominal ou nas costas e síncope'],
      contra: ['Jugular cheia', 'Pele quente e pulso amplo'],
      enganos: 'Betabloqueador esconde a taquicardia. A hemoglobina inicial pode vir normal: quem perde sangue perde plasma junto.' },
    { id: 'hipovolemico', nome: 'Hipovolemia sem sangramento (desidratação, dengue, queimadura)', cid: 'E86 (choque: R57.1)', gravidade: 'grave',
      resumo: 'Falta água dentro do vaso: vômito, diarreia, diurético, queimadura ou vazamento de plasma na dengue.',
      mecanismo: 'É o mesmo coração vazio da hemorragia, mas quem saiu foi água e sal, ou plasma. Responde rápido ao volume quando a perda parou.',
      aFavor: ['Vômito ou diarreia importantes', 'Mucosa seca, jugular vazia e pouca urina', 'Melhora clara com 500 mL'],
      contra: ['Jugular cheia ou crepitações', 'Sem melhora depois das primeiras etapas de volume'],
      enganos: 'Vômito também é sintoma de infarto inferior, sepse, crise adrenal e cetoacidose. Meça a glicemia.' },
    { id: 'cardiogenico', nome: 'Choque cardiogênico', cid: 'R57.0', gravidade: 'grave',
      resumo: 'A bomba falhou: infarto, descompensação de insuficiência cardíaca, valva ou miocardite.',
      mecanismo: 'O coração não empurra o sangue. À frente falta fluxo (pele fria, confusão); atrás o sangue se acumula (jugular cheia, pulmão molhado). Mais volume estica uma bomba que já não dá conta. Exceção parcial: no infarto do ventrículo direito, o pulmão fica limpo e o lado esquerdo recebe pouco sangue.',
      aFavor: ['Dor torácica ou supra de ST', 'Pele fria com jugular cheia', 'Crepitações', 'Cardiopatia conhecida'],
      contra: ['Pele quente', 'Jugular vazia e pulmão limpo'],
      enganos: 'Embolia e tamponamento também têm jugular cheia, mas com pulmão limpo. Pneumonia crepita, em geral de um lado.' },
    { id: 'disseccao', nome: 'Dissecção de aorta', cid: 'I71.0', gravidade: 'grave',
      resumo: 'A parede da aorta se rasga por dentro. Imita infarto, embolia e AVC, mas o antitrombótico aqui agrava.',
      mecanismo: 'O sangue entra pelo rasgo e abre um falso caminho dentro da parede. Conforme avança, fecha ramos: coronária, carótida, braço ou rim. Se vaza, o paciente sangra para o tórax ou para o pericárdio, e a pressão cai.',
      aFavor: ['Dor súbita e máxima no início, que rasga', 'Dor que migra ou vai para as costas', 'Pulso ou pressão diferente entre os braços', 'Déficit neurológico ou sopro diastólico novo'],
      contra: ['Dor que cresce aos poucos ou piora só ao esforço', 'Pulsos simétricos (não exclui)'],
      enganos: 'Infarto com supra: a dissecção pode fechar a coronária. Hipotensão nela é sangramento ou tamponamento.' },
    { id: 'arritmia', nome: 'Arritmia com instabilidade', cid: 'I49.9 (especificar pelo ECG)', gravidade: 'grave',
      resumo: 'O ritmo é a causa da má perfusão, para mais ou para menos.',
      mecanismo: 'Muito rápido, o coração não tem tempo de encher. Muito lento, enche, mas bate poucas vezes. Nos dois casos sai pouco sangue por minuto. Antes de tratar o ritmo, pergunte se ele é causa ou resposta a febre, sangramento ou dor.',
      aFavor: ['FC de 150 ou mais sem onda P', 'FC abaixo de 50 com hipotensão', 'Início súbito'],
      contra: ['Taquicardia sinusal com febre ou perda de volume', 'FC baixa habitual, sem sintoma'],
      enganos: 'Taquicardia sinusal da sepse ou da hemorragia. Hipercalemia e intoxicação por betabloqueador, na bradicardia.' },
    { id: 'tep', nome: 'Embolia pulmonar com instabilidade', cid: 'I26.9 (com cor pulmonale agudo: I26.0)', gravidade: 'grave',
      resumo: 'Um coágulo bloqueia a saída do ventrículo direito.',
      mecanismo: 'O ventrículo direito tem parede fina e não vence a obstrução: dilata, empurra o septo e deixa o esquerdo vazio. Daí a jugular cheia com pulmão limpo. Volume em excesso dilata ainda mais o direito.',
      aFavor: ['Dispneia ou síncope súbita', 'Pulmão limpo com SpO2 baixa', 'Perna assimétrica, cirurgia, câncer ou trombose prévia'],
      contra: ['Febre com foco pulmonar', 'Crepitações difusas', 'Supra de ST localizado'],
      enganos: 'Infarto do ventrículo direito, tamponamento e sepse pulmonar.' },
    { id: 'tamponamento', nome: 'Tamponamento cardíaco', cid: 'I31.9 (a confirmar)', gravidade: 'grave',
      resumo: 'Líquido no pericárdio impede o coração de encher.',
      mecanismo: 'O saco do pericárdio estica pouco. Se enche depressa, aperta primeiro as câmaras direitas, de parede fina. O sangue para na jugular e o coração bate sem ter o que ejetar. Na inspiração, o lado direito recebe mais sangue e, sem espaço, rouba o do esquerdo: é o pulso paradoxal.',
      aFavor: ['Jugular cheia com pulmão limpo', 'Bulhas abafadas ou pulso paradoxal', 'Câncer, diálise, trauma penetrante ou pós-operatório cardíaco'],
      contra: ['Jugular vazia (mas hipovolemia pode esvaziá-la)', 'Ultrassom sem derrame'],
      enganos: 'Embolia, infarto do ventrículo direito e pneumotórax hipertensivo.' },
    { id: 'pneumotorax_hipertensivo', nome: 'Pneumotórax hipertensivo', cid: 'J93.0 (traumático: S27.0)', gravidade: 'grave',
      resumo: 'Ar preso na pleura desloca o mediastino. O diagnóstico é no exame, não na radiografia.',
      mecanismo: 'O ar entra e não sai. A pressão colaba o pulmão e dobra as veias cavas, que são moles: o sangue não volta ao coração. Por isso basta tirar o ar para a pressão subir.',
      aFavor: ['Murmúrio abolido de um lado, com timpanismo', 'Trauma, ventilação com pressão positiva ou punção recente', 'Dispneia intensa'],
      contra: ['Murmúrio presente dos dois lados', 'Deslizamento pleural presente nos dois lados'],
      enganos: 'Intubação seletiva, hemotórax (maciço à percussão) e crise de asma.' },
    { id: 'anafilatico', nome: 'Choque anafilático', cid: 'T78.2', gravidade: 'grave',
      resumo: 'Hipotensão em minutos após alimento, remédio ou picada. Pode não ter lesão de pele.',
      mecanismo: 'Os mediadores dos mastócitos abrem e furam os vasos de uma vez. O plasma sai em minutos.',
      aFavor: ['Exposição a alérgeno pouco antes', 'Placas, inchaço ou sibilos'],
      contra: ['Evolução em dias', 'Febre e foco de infecção'],
      enganos: 'Síncope vasovagal após injeção e choque séptico quente.' },
    { id: 'neurogenico', nome: 'Choque neurogênico', cid: 'R57.8 (a confirmar; somar o CID da lesão medular)', gravidade: 'grave',
      resumo: 'Lesão medular alta desliga o comando que fecha os vasos.',
      mecanismo: 'O simpático sai da medula torácica. Cortado o cabo no nível de T6 ou acima, o vaso abre e o vago age sozinho: pressão baixa, pulso lento e pele quente. É o oposto da hemorragia.',
      aFavor: ['Trauma com perda de força ou de sensibilidade', 'FC baixa ou normal com hipotensão', 'Pele quente e seca abaixo da lesão'],
      contra: ['Pele fria', 'Taquicardia', 'Líquido livre no abdome'],
      enganos: 'No trauma, a hemorragia vem primeiro: as duas podem coexistir, e a lesão medular esconde a dor abdominal.' },
    { id: 'adrenal', nome: 'Crise adrenal', cid: 'E27.2', gravidade: 'grave',
      resumo: 'Falta cortisol na hora do estresse: hipotensão que não responde bem a volume nem a vasopressor.',
      mecanismo: 'O cortisol mantém o vaso sensível à adrenalina e à noradrenalina. Quem usa corticoide há semanas tem a suprarrenal adormecida; se para de repente ou adoece, ela não acorda a tempo.',
      aFavor: ['Corticoide crônico interrompido', 'Vômitos, infecção ou cirurgia em quem usa corticoide', 'Glicemia ou sódio baixos'],
      contra: ['Nunca usou corticoide e não tem doença adrenal conhecida'],
      enganos: 'Sepse e gastroenterite. As duas também são gatilhos da crise.' },
    { id: 'medicamentoso', nome: 'Hipotensão por medicamento', cid: 'I95.2 (intoxicação: T46 ou T42, conforme o remédio)', gravidade: 'grave',
      resumo: 'Vai do anti-hipertensivo a mais, que só precisa de observação, à intoxicação por betabloqueador ou bloqueador de cálcio, que mata.',
      mecanismo: 'O anti-hipertensivo abre o vaso ou tira volume. O betabloqueador e o bloqueador de cálcio também freiam o próprio coração: pressão baixa com pulso lento. O sedativo tira o tônus do vaso e a respiração.',
      aFavor: ['Dose repetida, remédio novo ou troca recente', 'Bradicardia em quem usa betabloqueador', 'Sonolência após sedativo'],
      contra: ['Febre, sangramento ou dor que expliquem melhor'],
      enganos: 'O mesmo remédio de sempre passa a sobrar quando o rim piora ou o paciente desidrata: procure a causa.' },
    { id: 'choque_a_esclarecer', nome: 'Choque de causa a esclarecer', cid: 'R57.9', gravidade: 'grave',
      resumo: 'O paciente está mal perfundido e ainda não há pista do mecanismo. Tratar e investigar ao mesmo tempo.',
      mecanismo: 'Todo choque é falta de fluxo por um de quatro caminhos: falta volume, falta bomba, vaso aberto ou obstrução. Mão, jugular, pulmão e ECG apontam o caminho em poucos minutos.',
      aFavor: ['Hipotensão com má perfusão', 'Perguntas essenciais ainda sem resposta'],
      contra: ['Mecanismo já reconhecido'],
      enganos: 'Chamar de sepse por falta de outra ideia. Sem infecção referida nem temperatura alterada, procure sangramento, arritmia, embolia e remédio.' },
    { id: 'infeccao_sem_sepse', nome: 'Infecção sem sinal de sepse', cid: 'A49.9 (a confirmar; trocar pelo CID do foco)', gravidade: 'moderada',
      resumo: 'Há infecção, mas pressão, consciência, urina e perfusão estão preservadas.',
      mecanismo: 'A resposta inflamatória está contida no foco. Vira sepse quando transborda e prejudica outro órgão: por isso a reavaliação importa mais que um exame isolado.',
      aFavor: ['Febre ou foco de infecção', 'Enchimento capilar, consciência, urina e pressão normais'],
      contra: ['Qualquer disfunção de órgão'],
      enganos: 'Sepse no começo, sobretudo em idoso e imunossuprimido. Dengue e embolia também dão febre.' },
    { id: 'hipotensao_sem_choque', nome: 'Pressão baixa sem choque (habitual, postural leve ou vasovagal resolvido)', cid: 'I95.9 (postural: I95.1; síncope: R55)', gravidade: 'leve',
      resumo: 'O número é baixo, mas o sangue chega aonde precisa. Pode ir para casa.',
      mecanismo: 'Choque é falta de fluxo para o tecido, não um número. Pele quente, urina presente e cabeça lúcida mostram que o fluxo basta.',
      aFavor: ['Pressão sempre baixa', 'Sem sintoma agora', 'Enchimento capilar e consciência normais', 'Mal-estar só ao levantar ou após dor, medo ou calor'],
      contra: ['Qualquer sinal de má perfusão', 'Hipertenso que chega com pressão "normal"', 'Dor torácica, dispneia, febre ou sangramento'],
      enganos: 'Hemorragia no início, em jovem: a pressão se mantém enquanto o vaso consegue fechar.' }
  ];

  // ---------- Contexto ----------
  function ctxItem(id, grupo, rotulo, porque, efeitos) { return { id: id, grupo: grupo, rotulo: rotulo, porque: porque, efeitos: efeitos || {} }; }
  var CONTEXTO = [
    ctxItem('cardiopatia', 'comorbidade', 'Cardiopatia', 'A bomba tem pouca reserva. Volume em etapas de 250 mL, com ausculta entre elas.', { cardiogenico: 2, arritmia: 1 }),
    ctxItem('has', 'comorbidade', 'Hipertensão', 'Os vasos do cérebro e do rim se acostumaram com pressão alta. PAS de 110 pode ser hipotensão para quem vive com 160. Informe a pressão habitual.', { disseccao: 1 }),
    ctxItem('diabetes', 'comorbidade', 'Diabetes', 'Neuropatia pode apagar a dor do infarto e a taquicardia. Cetoacidose desidrata: meça a glicemia.', { septico: 1, cardiogenico: 1, hipovolemico: 1 }),
    ctxItem('drc', 'comorbidade', 'Doença renal crônica', 'O rim não elimina o excesso de volume nem os remédios. Pense em hipercalemia na bradicardia e em tamponamento no dialítico.', { arritmia: 1, tamponamento: 1, medicamentoso: 1 }),
    ctxItem('hepatopatia', 'comorbidade', 'Cirrose ou hepatopatia', 'O cirrótico já vive com pressão mais baixa. Sangra de varizes e infecta a ascite com facilidade.', { hemorragico: 2, septico: 1 }),
    ctxItem('imunossupressao', 'comorbidade', 'Imunossupressão', 'Sem defesa, a infecção avança com pouca febre e pouco sinal local.', { septico: 2 }),
    ctxItem('insuficiencia_adrenal', 'comorbidade', 'Insuficiência adrenal conhecida', 'Não produz cortisol. Vômito, infecção ou trauma bastam para a crise.', { adrenal: 3 }),
    ctxItem('cancer_ativo', 'comorbidade', 'Câncer ativo', 'Aumenta a coagulação, invade o pericárdio e reduz a defesa.', { tep: 2, tamponamento: 1, septico: 1 }),
    ctxItem('corticoide_cronico', 'remedio', 'Corticoide: usa ou usou nos últimos meses', 'Conta a partir de 4 semanas de prednisona 5 mg/dia ou equivalente. A suprarrenal adormece com o remédio e não responde ao estresse. Corticoide inalado em dose alta também conta.', { adrenal: 2, septico: 1 }),
    ctxItem('betabloqueador', 'remedio', 'Betabloqueador', 'Segura o pulso. FC de 80 em choque hemorrágico não tranquiliza, e o índice de choque perde valor.', { medicamentoso: 1 }),
    ctxItem('bloqueador_calcio', 'remedio', 'Bloqueador de cálcio', 'Verapamil e diltiazem freiam o coração; anlodipino abre o vaso. Os dois escondem ou causam hipotensão.', { medicamentoso: 1 }),
    ctxItem('anti_hipertensivo', 'remedio', 'Outro anti-hipertensivo', 'Impede o vaso de fechar quando falta volume. Quem vomita e continua tomando descompensa rápido.', { medicamentoso: 1 }),
    ctxItem('diuretico', 'remedio', 'Diurético', 'Tira água e potássio. A urina abundante de quem tomou diurético não prova boa perfusão.', { hipovolemico: 1, medicamentoso: 1 }),
    ctxItem('anticoagulante', 'remedio', 'Anticoagulante', 'Sangramento pequeno não para. Pode sangrar para dentro do músculo ou do retroperitônio, sem nada visível.', { hemorragico: 2, tep: -1 }),
    ctxItem('antiagregante_aine', 'remedio', 'Antiagregante ou AINE', 'Reduz a proteção do estômago e a função da plaqueta: úlcera que sangra.', { hemorragico: 1 }),
    ctxItem('cirurgia_recente', 'evento', 'Cirurgia recente', 'Abre três caminhos: sangramento, infecção e trombose.', { tep: 2, hemorragico: 1, septico: 1 }),
    ctxItem('tev_previo', 'evento', 'Trombose ou embolia prévia', 'Quem já formou coágulo tem mais chance de formar outro.', { tep: 2 }),
    ctxItem('queimadura_extensa', 'evento', 'Queimadura extensa', 'O plasma vaza pela área queimada e pelo corpo todo nas primeiras horas.', { hipovolemico: 3 }),
    ctxItem('alergia_conhecida', 'evento', 'Alergia conhecida', 'Se houve contato com o alérgeno, a hipotensão sozinha já basta para tratar como anafilaxia.', { anafilatico: 1 }),
    ctxItem('transporte_longe', 'evento', 'Transferência demorada', 'Não muda o diagnóstico. Antecipa o pedido de vaga, o antibiótico e o vasopressor.')
  ];

  // ---------- Perguntas ----------
  function pergunta(id, texto, essencial, porque, s, n, se) {
    var p = { id: id, texto: texto, essencial: essencial, porque: porque,
      sim: { texto: s[0], efeitos: s[1], soap: s[2] }, nao: { texto: n[0], efeitos: n[1], soap: n[2] } };
    if (se) { p.se = se; }
    return p;
  }
  // Com choque já evidente, algumas perguntas não mudam a conduta: só ficam se já foram respondidas.
  function enxuta(id) { return function (ctx) { return respondida(ctx, id) || !choque(ctx); }; }
  function maisDe50(ctx) { var i = idade(ctx); return i === null || i >= 50; }
  function comTrauma(ctx) { return sim(ctx, 'trauma_recente'); }
  var PERGUNTAS = [
    pergunta('sintoma_agora', 'Está com mal-estar ou tontura agora, deitado?', true,
      'Deitado, o cérebro fica na altura do coração e recebe sangue com facilidade. Sintoma mesmo assim sugere fluxo insuficiente.',
      ['A pressão baixa está tendo consequência. Veja enchimento capilar e consciência já.', { hipotensao_sem_choque: -3, septico: 1, hemorragico: 1 }, 'Sintomático em decúbito.'],
      ['Pesa a favor de pressão baixa sem choque, se a perfusão estiver normal.', {}, 'Sem mal-estar em decúbito.'], enxuta('sintoma_agora')),
    pergunta('exposicao_alergeno', 'Piorou em minutos após remédio, alimento ou picada?', true,
      'Só a alergia esvazia o vaso em minutos sem sangrar. É a causa com tratamento mais rápido: adrenalina IM.',
      ['Hipotensão agora é anafilaxia: adrenalina IM e abra o capítulo de reação alérgica.', { anafilatico: 3, hipotensao_sem_choque: -1 }, 'Piora em minutos após exposição a possível alérgeno.'],
      ['Anafilaxia pouco provável.', { anafilatico: -3 }, 'Nega exposição a alérgeno antes do quadro.']),
    pergunta('febre_infeccao', 'Teve febre ou calafrio?', true,
      'A infecção é a causa mais comum de vaso aberto. Febre pode faltar no idoso, no imunossuprimido e em quem tomou antitérmico.',
      ['Com hipotensão, confusão, pouca urina ou enchimento lento, é sepse. Procure o foco. Embolia também pode dar febre.', { infeccao_sem_sepse: 3, septico: 1, hipotensao_sem_choque: -2, cardiogenico: -1 }, 'Refere febre.'],
      ['Não descarta sepse. A próxima pergunta procura o foco.', { septico: -1 }, 'Nega febre.']),
    pergunta('suspeita_infeccao', 'Tem foco ou sintoma de infecção?', true,
      'O foco pode aparecer sem febre: tosse, dor ao urinar, ferida, dor abdominal. No idoso, às vezes só a confusão.',
      ['Vale como infecção mesmo sem febre. Defina o foco: ele escolhe o antibiótico.', { infeccao_sem_sepse: 3, septico: 1, hipotensao_sem_choque: -2 }, 'Sintomas sugestivos de infecção.'],
      ['Sem febre e sem foco, sepse desce. Em idoso, imunossuprimido ou cirrótico, continue procurando.', { septico: -1 }, 'Nega sintomas de foco infeccioso.']),
    pergunta('sangramento_visivel', 'Tem sangramento visível?', true,
      'O sangue que se vê é o mais fácil de parar. Pressão direta vem antes do soro.',
      ['Comprima já. Se for menstruação intensa, pergunte também por gravidez.', { hemorragico: 3, hipotensao_sem_choque: -2 }, 'Sangramento visível.'],
      ['Falta procurar o escondido: intestino, abdome, tórax, pelve e coxa.', {}, 'Nega sangramento visível.']),
    pergunta('melena_hematemese', 'Teve fezes pretas ou vômito com sangue?', true,
      'O sangue digerido no intestino fica preto. O paciente pode perder muito volume sem perceber.',
      ['Sobe hemorragia digestiva. Faça toque retal. Ferro oral também escurece as fezes.', { hemorragico: 3, hipotensao_sem_choque: -2 }, 'Refere sangramento digestivo.'],
      ['Desce hemorragia digestiva alta, sem excluir.', { hemorragico: -1 }, 'Nega melena e hematêmese.']),
    pergunta('trauma_recente', 'Sofreu trauma nos últimos dias?', true,
      'No trauma, hipotensão é hemorragia até prova em contrário. O baço pode romper dias depois.',
      ['Procure sangue em tórax, abdome, pelve e coxas. Depois pneumotórax, tamponamento e medula.', { hemorragico: 2, pneumotorax_hipertensivo: 1, tamponamento: 1, neurogenico: 1 }, 'Trauma recente.'],
      ['Saem lesão medular e pneumotórax traumático.', { neurogenico: -3, pneumotorax_hipertensivo: -1 }, 'Nega trauma recente.']),
    pergunta('trauma_3h', 'O trauma foi há menos de 3 horas?', true,
      'O tranexâmico protege o coágulo novo. Depois de 3 horas ele aumentou a morte por sangramento no CRASH-2.',
      ['Se há sangramento importante, ainda dá tempo do tranexâmico.', {}, 'Trauma há menos de 3 horas.'],
      ['Não fazer tranexâmico.', {}, 'Trauma há mais de 3 horas.'], comTrauma),
    pergunta('trauma_cranio', 'Bateu a cabeça e ficou confuso ou desmaiou?', true,
      'O cérebro machucado perde a capacidade de regular o próprio fluxo e depende direto da pressão.',
      ['Não aceitar pressão baixa: alvo de PAM de 80 mmHg ou mais.', {}, 'Trauma craniano com alteração da consciência.'],
      ['Se houver sangramento sem controle, cabe PAS de 80 a 90 mmHg.', {}, 'Sem alteração da consciência após trauma craniano.'], comTrauma),
    pergunta('deficit_motor', 'Perdeu força nos braços ou nas pernas depois do trauma?', true,
      'Lesão da medula cervical ou torácica alta desliga o simpático e a pressão cai com pulso lento.',
      ['Pensar em choque neurogênico, depois de afastar sangramento. Manter a coluna alinhada.', { neurogenico: 3 }, 'Déficit motor após o trauma.'],
      ['Choque neurogênico improvável.', { neurogenico: -3 }, 'Sem déficit motor após o trauma.'], comTrauma),
    pergunta('vomito_diarreia', 'Teve vômitos ou diarreia importantes?', true,
      'A perda de água e sal esvazia o vaso. Mas vômito também acompanha infarto inferior e crise adrenal.',
      ['Sobe hipovolemia. Meça a glicemia e olhe o ECG se for idoso ou diabético.', { hipovolemico: 3, adrenal: 1, hemorragico: -1 }, 'Perdas gastrointestinais importantes.'],
      ['Desce desidratação.', { hipovolemico: -2 }, 'Nega vômitos e diarreia importantes.']),
    pergunta('dor_toracica', 'Tem dor no peito?', true,
      'Infarto, embolia, dissecção e pneumotórax derrubam a pressão por caminhos diferentes e pedem ECG em minutos.',
      ['ECG agora. Dor que rasga e vai para as costas: pensar em dissecção antes de anticoagular.', { cardiogenico: 2, tep: 1, arritmia: 1, pneumotorax_hipertensivo: 1, tamponamento: 1, hipotensao_sem_choque: -2 }, 'Refere dor torácica.'],
      ['Desce infarto, menos em idoso, mulher e diabético, que podem não sentir dor.', { cardiogenico: -1 }, 'Nega dor torácica.']),
    pergunta('dor_rasga', 'A dor foi súbita, que rasga, ou vai para as costas?', true,
      'Na dissecção a parede da aorta se rasga de uma vez: a dor já começa no máximo e anda junto com o rasgo. No infarto ela costuma crescer em minutos.',
      ['Pensar em dissecção. Compare pulso e pressão nos dois braços. Sem AAS, sem heparina e sem fibrinolítico até afastar.', { disseccao: 3, hemorragico: 1, cardiogenico: -1 }, 'Dor súbita com característica de dissecção de aorta.'],
      ['Dissecção menos provável.', { disseccao: -3 }, 'Dor sem característica de dissecção de aorta.'],
      function (ctx) { return sim(ctx, 'dor_toracica') || sim(ctx, 'dor_costas') || (sim(ctx, 'dor_abdominal') && idade(ctx) !== null && maisDe50(ctx)); }),
    pergunta('supra_st', 'O ECG mostra supra de ST?', true,
      'O supra indica artéria coronária fechada. O músculo parou de contrair, e abrir a artéria é o tratamento do choque.',
      ['Choque cardiogênico por infarto até prova em contrário. Transferir para hemodinâmica.', { cardiogenico: 3, tep: -1, septico: -1 }, 'ECG com supradesnivelamento de ST.'],
      ['Não exclui infarto. Olhar também ritmo, sobrecarga direita e onda T apiculada.', { cardiogenico: -1 }, 'ECG sem supradesnivelamento de ST.'],
      // Idoso e diabético podem infartar sem dor.
      function (ctx) {
        var i = idade(ctx);
        return sim(ctx, 'dor_toracica') || alterado(ctx, 'us_coracao') || (tem(ctx, 'cardiopatia') && instavel(ctx)) ||
          (((i !== null && i >= 50) || tem(ctx, 'diabetes')) && (instavel(ctx) || sim(ctx, 'sincope')));
      }),
    pergunta('supra_inferior', 'O supra está em DII, DIII e aVF?', true,
      'A coronária direita irriga a parede inferior e, muitas vezes, o ventrículo direito e o nó que comanda o ritmo.',
      ['Fazer V4R. Até lá, sem nitrato e sem morfina.', { cardiogenico: 1 }, 'Supradesnivelamento em parede inferior.'],
      ['Ventrículo direito pouco provável.', {}, 'Supradesnivelamento fora da parede inferior.'], function (ctx) { return sim(ctx, 'supra_st'); }),
    pergunta('v4r', 'As derivações direitas (V4R) têm supra?', true,
      'Vale 1 mm ou mais em V4R isolado, ou 0,5 mm ou mais em duas derivações direitas. V4R olha direto para o ventrículo direito. Coloque o eletrodo de V4 no mesmo ponto, do lado direito.',
      ['Infarto de ventrículo direito: nitrato proibido, volume em etapas de 250 mL se o pulmão estiver limpo.', { cardiogenico: 1 }, 'Supradesnivelamento em V4R.'],
      ['Ventrículo direito menos provável; seguir o cuidado com nitrato enquanto houver hipotensão.', {}, 'Sem supradesnivelamento em V4R.'], function (ctx) { return sim(ctx, 'supra_inferior'); }),
    pergunta('onda_p', 'O ECG mostra onda P antes de cada QRS?', true,
      'Onda P antes de cada QRS é ritmo sinusal: o coração acelera em resposta a algo. Choque elétrico não ajuda.',
      ['Taquicardia sinusal: trate a causa, não o ritmo.', { arritmia: -3 }, 'Taquicardia sinusal ao ECG.'],
      ['Taquiarritmia. Com instabilidade, cardioversão sincronizada.', { arritmia: 3 }, 'Taquicardia sem onda P visível ao ECG.'],
      function (ctx) { var f = sv(ctx, 'fc'); return f !== null && f >= 150; }),
    pergunta('dispneia', 'Está com falta de ar?', true,
      'Pode ser pulmão molhado, coágulo, ar na pleura ou só o corpo compensando o ácido do choque.',
      ['Ausculte: crepitação dos dois lados aponta para a bomba; pulmão limpo, para embolia ou tamponamento; silêncio de um lado, para pneumotórax.', { cardiogenico: 1, tep: 2, pneumotorax_hipertensivo: 2, tamponamento: 1, hipotensao_sem_choque: -2 }, 'Refere dispneia.'],
      ['Descem pneumotórax e embolia.', { tep: -1, pneumotorax_hipertensivo: -3 }, 'Nega dispneia.']),
    pergunta('timpanismo', 'O som é timpânico, como tambor?', true,
      'Ar ressoa; líquido abafa. É o que separa o pneumotórax do hemotórax e do derrame.',
      ['Ar na pleura. Com hipotensão: pneumotórax hipertensivo, descomprimir agora.', { pneumotorax_hipertensivo: 3 }, 'Timpanismo à percussão do hemitórax com murmúrio abolido.'],
      ['Som maciço: hemotórax após trauma, ou derrame. Não puncionar com agulha às cegas.', { pneumotorax_hipertensivo: -3, hemorragico: 1 }, 'Macicez à percussão do hemitórax com murmúrio abolido.'],
      function (ctx) { return alterado(ctx, 'percussao'); }),
    pergunta('imobilizacao', 'Ficou acamado ou imobilizado nas últimas 4 semanas?', false,
      'Panturrilha parada é bomba parada: o sangue estagna na veia e coagula. O prazo de 4 semanas é aproximado.',
      ['Sobe embolia. Compare as pernas.', { tep: 2 }, 'Imobilização recente.'],
      ['Um fator de risco a menos.', {}, 'Nega imobilização recente.'],
      function (ctx) { return sim(ctx, 'dispneia') || sim(ctx, 'dor_toracica') || sim(ctx, 'sincope'); }),
    pergunta('dor_abdominal', 'Tem dor abdominal?', true,
      'Sangue livre, víscera perfurada e aneurisma doem no abdome antes de derrubar a pressão.',
      ['Palpe à procura de defesa e de massa que pulsa. Mulher em idade fértil: teste de gravidez.', { hemorragico: 1, septico: 1, hipotensao_sem_choque: -1 }, 'Refere dor abdominal.'],
      ['Desce causa abdominal. Lesão medular e idade avançada podem esconder a dor.', {}, 'Nega dor abdominal.']),
    pergunta('dor_costas', 'Tem dor nas costas ou no flanco?', true,
      'A aorta fica atrás do peritônio. Quando rompe, o sangue descola os tecidos das costas; parece cólica renal.',
      ['Pensar em aneurisma roto. Ultrassom de aorta se houver; transferir sem esperar tomografia.', { hemorragico: 2, disseccao: 1 }, 'Refere dor dorsal.'],
      ['Desce aneurisma, sem excluir.', {}, 'Nega dor dorsal.'],
      function (ctx) { return maisDe50(ctx) && (sim(ctx, 'dor_abdominal') || sim(ctx, 'sincope') || hipotensaoReal(ctx)); }),
    pergunta('atraso_menstrual', 'A menstruação está atrasada?', true,
      'A trompa não estica como o útero. Quando rompe, sangra para o abdome e a jovem mantém a pressão até quase o fim.',
      ['Com dor, síncope ou hipotensão: gravidez ectópica rota até prova em contrário. Teste de gravidez não atrasa a transferência.', { hemorragico: 2 }, 'Atraso menstrual.'],
      ['Reduz a chance, mas sangramento irregular pode ser confundido com menstruação. Faça o teste se houver dor.', {}, 'Nega atraso menstrual.'], fertil),
    pergunta('sincope', 'Desmaiou?', true,
      'O cérebro apaga em segundos sem fluxo. Hemorragia, arritmia e embolia podem começar assim.',
      ['ECG e glicemia. A próxima pergunta separa o reflexo vagal.', { arritmia: 1, tep: 1, hemorragico: 1 }, 'Refere síncope.'],
      ['Sem peso contra choque.', {}, 'Nega síncope.']),
    pergunta('prodromo_vagal', 'O desmaio veio após dor, medo ou calor, com melhora rápida ao deitar?', false,
      'No reflexo vagal o volume continua dentro do vaso: deitar devolve o sangue ao coração e resolve em minutos.',
      ['Sobe causa benigna, se a pressão normalizou e o ECG é normal.', { hipotensao_sem_choque: 3, arritmia: -1, tep: -1 }, 'Síncope com gatilho e recuperação rápida em decúbito.'],
      ['Procure arritmia, sangramento e embolia.', { hipotensao_sem_choque: -2, arritmia: 1 }, 'Síncope sem gatilho vagal evidente.'], function (ctx) { return sim(ctx, 'sincope'); }),
    pergunta('ecg_normal', 'O ECG está normal?', true,
      'Nenhum dado da história separa com segurança o desmaio vagal da arritmia que já passou. O ECG mostra bloqueio, QT longo, isquemia e sobrecarga.',
      ['Apoia causa benigna, se o gatilho foi vagal.', { hipotensao_sem_choque: 1, arritmia: -1 }, 'ECG normal.'],
      ['Sem alta: síncope com ECG alterado precisa de monitor e investigação.', { hipotensao_sem_choque: -3, arritmia: 2 }, 'ECG alterado.'], function (ctx) { return sim(ctx, 'sincope'); }),
    pergunta('diurese_baixa', 'Urinou pouco ou nada nas últimas 6 horas?', true,
      'O rim é o primeiro a perder fluxo. Pouca urina avisa antes da pressão. O prazo de 6 horas é prático; o corte formal é abaixo de 0,5 mL/kg/h.',
      ['Uma das três janelas do choque está alterada. Diurético e retenção urinária confundem.', { hipotensao_sem_choque: -3, septico: 1, hipovolemico: 1 }, 'Diurese reduzida.'],
      ['Rim ainda recebe fluxo.', {},'Diurese preservada.']),
    pergunta('parou_corticoide', 'Parou ou esqueceu o corticoide nos últimos dias?', true,
      'Sem o comprimido e com a suprarrenal adormecida, falta o hormônio que mantém o vaso firme.',
      ['Com hipotensão, hidrocortisona agora. Não esperar exame.', { adrenal: 3 }, 'Interrupção recente do corticoide.'],
      ['Ainda pode ser crise adrenal se há infecção ou vômito: o corpo pede mais do que a dose habitual.', {}, 'Uso regular do corticoide.'],
      function (ctx) { return tem(ctx, 'corticoide_cronico') || tem(ctx, 'insuficiencia_adrenal'); }),
    pergunta('excesso_remedio', 'Tomou remédio a mais?', true,
      'Remédio de pressão, para o coração ou para dormir pode explicar tudo. Pergunte com calma se foi intencional.',
      ['Nome, dose e hora. Bem perfundido: observar. Pulso lento ou sonolento: intoxicação.', { medicamentoso: 3, septico: -1 }, 'Ingestão de medicação em excesso.'],
      ['Desce causa medicamentosa. Rim pior ou desidratação ainda podem acumular o remédio de sempre.', { medicamentoso: -2 }, 'Nega ingestão de medicação em excesso.'],
      function (ctx) { return respondida(ctx, 'excesso_remedio') || temAntiHipertensivo(ctx) || abaixo(ctx, 'fc', 60) || cerebro(ctx) || instavel(ctx); }),
    pergunta('excesso_cardiaco', 'Foi betabloqueador ou bloqueador de cálcio?', true,
      'Esses dois freiam o próprio coração, e o remédio pode ser de outra pessoa da casa. Atenolol, propranolol, metoprolol e carvedilol; verapamil, diltiazem e anlodipino.',
      ['Pulso, pressão e consciência normais: observar com monitor. Pulso lento, hipotensão mantida ou sonolência: intoxicação grave.', { medicamentoso: 1 }, 'Excesso de betabloqueador ou de bloqueador de cálcio.'],
      ['Descubra qual foi e a hora da última dose.', {}, 'Excesso de medicação de outra classe.'], function (ctx) { return sim(ctx, 'excesso_remedio'); }),
    pergunta('remedio_novo', 'Trocou ou começou algum remédio?', false,
      'Dose nova ou combinação nova baixa a pressão mesmo tomada certo. Não é intoxicação: é ajuste.',
      ['Reveja a dose com o paciente.', { medicamentoso: 2 }, 'Mudança recente de medicação.'],
      ['Procure outra causa.', {}, 'Sem mudança recente de medicação.'], temAntiHipertensivo),
    pergunta('foco_pulmao', 'Tem tosse com secreção?', true, 'O pulmão é foco frequente de sepse, e define o antibiótico.',
      ['Foco pulmonar provável.', { septico: 1 }, 'Tosse produtiva.'], ['Procure outro foco.', {}, 'Nega tosse produtiva.'], abreFocos),
    pergunta('foco_urina', 'Tem dor ao urinar ou dor no flanco?', true, 'Infecção alta do trato urinário entra no sangue com facilidade. Se há cálculo obstruindo, precisa desobstruir.',
      ['Foco urinário provável.', { septico: 1 }, 'Sintomas urinários.'], ['No idoso o foco urinário pode não doer.', {}, 'Nega sintomas urinários.'], abreFocos),
    pergunta('foco_pele', 'Tem ferida ou área vermelha e quente na pele?', true, 'Olhe pés, região sacral, virilha e períneo. Dor desproporcional ou necrose pede cirurgia.',
      ['Foco de pele provável.', { septico: 1 }, 'Lesão infecciosa de pele.'], ['Confirme despindo o paciente.', {}, 'Nega lesão infecciosa de pele.'], abreFocos),
    pergunta('foco_meninge', 'Tem dor de cabeça forte com rigidez de nuca?', true, 'A meninge inflamada dói ao ser esticada. O antibiótico precisa de dose maior e não espera a punção.',
      ['Meningite possível: ceftriaxona já e precaução por gotículas.', { septico: 2 }, 'Cefaleia intensa com rigidez de nuca.'], ['Meningite menos provável.', {}, 'Sem cefaleia intensa com rigidez de nuca.'], abreFocos),
    pergunta('dengue_suspeita', 'Há suspeita de dengue?', true,
      'Na dengue o plasma vaza quando a febre está baixando. A pressão de pulso estreita antes de a pressão cair.',
      ['Volume em esquema próprio do Ministério da Saúde. Sem AAS e sem AINE.', { hipovolemico: 3, septico: -1, infeccao_sem_sepse: -3 }, 'Suspeita clínica de dengue.'],
      ['Segue como infecção bacteriana até definir.', {}, 'Sem suspeita clínica de dengue.'], infeccao),
    pergunta('dengue_alarme', 'Tem algum sinal de alarme da dengue?', true,
      'Dor abdominal intensa e contínua, vômito persistente, sangramento de mucosa, letargia, lipotimia, fígado aumentado, líquido em pleura ou abdome, hematócrito subindo. Todos avisam que o plasma começou a vazar.',
      ['Grupo C: internar por pelo menos 48 h e começar volume já.', { hipovolemico: 2 }, 'Sinal de alarme para dengue presente.'],
      ['Sem sinal de alarme agora. Reavalie quando a febre baixar.', {}, 'Sem sinais de alarme para dengue.'], function (ctx) { return sim(ctx, 'dengue_suspeita'); }),
    pergunta('alergia_betalactamico', 'Já teve reação grave a penicilina ou cefalosporina?', true,
      'Uma anafilaxia agora somaria um segundo choque ao primeiro.',
      ['Não usar ceftriaxona. O app muda o esquema.', {}, 'Reação grave prévia a betalactâmico.'], ['Ceftriaxona liberada.', {}, 'Nega reação grave a betalactâmico.'], abreFocos),
    pergunta('pa_habitual_baixa', 'A pressão dele é sempre baixa?', true,
      'Jovem magro, atleta e cirrótico podem viver com 90 de sistólica e bom fluxo. Anote a pressão habitual.',
      ['Sem sintoma e bem perfundido, não é choque.', { hipotensao_sem_choque: 3 }, 'Pressão habitualmente baixa.'],
      ['A queda é nova e precisa de explicação.', { hipotensao_sem_choque: -2 }, 'Pressão habitual não é baixa.'], enxuta('pa_habitual_baixa'))
  ];

  // ---------- Exame ----------
  function manobra(id, sistema, nome, como, essencial, porque, n, a, se) {
    var m = { id: id, sistema: sistema, manobra: nome, como: como, essencial: essencial, porque: porque,
      normal: { soap: n[0], efeitos: n[1] || {} }, alterado: { texto: a[0], soap: a[1], efeitos: a[2] || {} } };
    if (se) { m.se = se; }
    return m;
  }
  var US = 'Ultrassom à beira do leito';
  function suspeitaObstrucao(ctx) { return jugularCheia(ctx) || comTrauma(ctx) || tem(ctx, 'cancer_ativo') || tem(ctx, 'drc') ||
    (instavel(ctx) && (sim(ctx, 'dispneia') || sim(ctx, 'dor_toracica') || sim(ctx, 'sincope'))); }
  var EXAME = [
    manobra('estado_geral', 'Geral', 'Estado geral', 'Olhe da porta: cor, respiração, agitação e se conversa.', true, 'Prostração é sinal de fluxo baixo antes de qualquer número.',
      ['Bom estado geral, conversando.', {}], ['Trate como grave enquanto investiga.', 'Estado geral comprometido.', { hipotensao_sem_choque: -3, septico: 1 }]),
    manobra('perfusao', 'Circulatório', 'Enchimento capilar', 'Pressione a polpa do indicador até ficar branca, por 10 segundos, e solte. Conte até a cor voltar. Acima de 3 segundos é alterado. Mão gelada pelo frio engana: aqueça ou teste no esterno.', true,
      'É o substituto do lactato. O corpo tira sangue da pele para proteger cérebro e coração. No ANDROMEDA-SHOCK-2, guiar o tratamento por ele encurtou o suporte, sem reduzir a mortalidade.',
      ['Enchimento capilar de até 3 segundos.', {}], ['Má perfusão, mesmo com pressão normal. Repita a cada 30 min: é o alvo do tratamento.', 'Enchimento capilar acima de 3 segundos.', { hipotensao_sem_choque: -3, hemorragico: 1, cardiogenico: 1, septico: 1, hipovolemico: 1 }]),
    manobra('extremidades', 'Circulatório', 'Temperatura das mãos e dos joelhos (alterado = fria)', 'Use o dorso da mão. Suba do pé ao joelho e sinta onde esquenta.', true,
      'Este toque separa os mecanismos. Fria: o débito caiu e o vaso fechou (falta volume, falta bomba ou há obstrução). Quente: o vaso abriu (sepse, anafilaxia, medula).',
      ['Extremidades aquecidas.', { septico: 1, neurogenico: 2, anafilatico: 1, cardiogenico: -1, hemorragico: -1 }], ['Choque frio. Agora a jugular decide: vazia é volume; cheia é bomba ou obstrução.', 'Extremidades frias.', { hemorragico: 1, hipovolemico: 1, cardiogenico: 2, tamponamento: 1, tep: 1, neurogenico: -3, hipotensao_sem_choque: -2 }]),
    manobra('livedo', 'Circulatório', 'Livedo nos joelhos', 'Descubra os joelhos e procure manchas arroxeadas em rede. Em pele negra, compare com a temperatura.', false,
      'São áreas de pele em que o fluxo parou. Quanto mais sobe pela coxa, pior.',
      ['Sem livedo.', {}], ['Má perfusão avançada.', 'Livedo em joelhos.', { hipotensao_sem_choque: -3, septico: 1, cardiogenico: 1 }]),
    manobra('jugulares', 'Circulatório', 'Jugulares (alterado = cheias)', 'Cabeceira a 45 graus, cabeça levemente virada, luz de lado. Cheia: visível bem acima da clavícula.', true,
      'A jugular é um tubo ligado ao átrio direito. Vazia, falta sangue chegando. Cheia, o sangue chega e não passa: bomba fraca, coágulo, pericárdio cheio ou ar na pleura. Hipovolemia junto pode esvaziar uma jugular que deveria estar cheia.',
      ['Jugulares sem turgência a 45 graus.', { hemorragico: 1, hipovolemico: 1, cardiogenico: -1, tamponamento: -2, tep: -1 }], ['Freio no volume. Ausculte: pulmão molhado é bomba; pulmão limpo é embolia, tamponamento ou ventrículo direito.', 'Turgência jugular a 45 graus.', { cardiogenico: 2, tep: 2, tamponamento: 3, pneumotorax_hipertensivo: 2, hemorragico: -3, hipovolemico: -3, septico: -1 }]),
    manobra('ausculta_pulmonar', 'Respiratório', 'Crepitações nos dois pulmões', 'Ausculte as bases por trás antes e depois de cada etapa de volume.', true,
      'Se o ventrículo esquerdo não escoa, a pressão volta para o pulmão e o líquido entra no alvéolo. É o aviso de que o volume passou do ponto.',
      ['Sem crepitações bilaterais.', { cardiogenico: -1 }], ['Pare o volume. Aponta para falência da bomba. Crepitação só de um lado sugere pneumonia.', 'Crepitações pulmonares bilaterais.', { cardiogenico: 3, tep: -2, tamponamento: -1, hipovolemico: -2 }]),
    manobra('murmurio_unilateral', 'Respiratório', 'Murmúrio abolido de um lado', 'Compare os dois lados na axila. Se um lado estiver mudo, percuta.', true,
      'O ar na pleura afasta o pulmão da parede, e o som some.',
      ['Murmúrio vesicular simétrico.', { pneumotorax_hipertensivo: -3 }], ['Percuta agora: ar e sangue têm tratamentos diferentes.', 'Murmúrio vesicular abolido unilateralmente.', { pneumotorax_hipertensivo: 1 }],
      function (ctx) { return sim(ctx, 'dispneia') || sim(ctx, 'dor_toracica') || comTrauma(ctx); }),
    manobra('percussao', 'Respiratório', 'Percussão do lado sem murmúrio (alterado = som diferente do outro lado)', 'Dedo médio apoiado no espaço intercostal, bata com o outro. Compare com o lado bom. Se for diferente, o app pergunta se é timpânico.', true,
      'O som diz o que ocupou a pleura: ar ressoa como tambor, líquido abafa.',
      ['Som claro pulmonar à percussão.', { pneumotorax_hipertensivo: -2 }], ['Responda se o som é de tambor: isso decide a punção.', 'Percussão torácica assimétrica.', {}],
      function (ctx) { return alterado(ctx, 'murmurio_unilateral'); }),
    manobra('sibilos', 'Respiratório', 'Sibilos', 'Peça expiração longa.', true, 'O mesmo mediador que abre o vaso fecha o brônquio.',
      ['Sem sibilos.', {}], ['Após exposição, é anafilaxia: adrenalina IM.', 'Sibilos à ausculta.', { anafilatico: 3 }], function (ctx) { return sim(ctx, 'exposicao_alergeno'); }),
    manobra('ausculta_cardiaca', 'Cardiovascular', 'Ausculta cardíaca e ritmo', 'Compare com o pulso. Procure sopro novo.', false, 'Sopro novo após infarto pode ser músculo papilar ou septo rompido. Ritmo irregular sugere fibrilação atrial.',
      ['Ritmo regular, sem sopros.', {}], ['Faça ECG. Sopro novo com choque pede cirurgia cardíaca.', 'Ausculta cardíaca alterada.', { cardiogenico: 1, arritmia: 1 }]),
    manobra('bulhas_abafadas', 'Cardiovascular', 'Bulhas abafadas', 'Ausculte em silêncio e compare com o que espera do porte do paciente.', false, 'O líquido em volta do coração abafa o som. Obesidade e enfisema também.',
      ['Bulhas normofonéticas.', { tamponamento: -1 }], ['Com jugular cheia e hipotensão, tamponamento.', 'Bulhas hipofonéticas.', { tamponamento: 2 }], suspeitaObstrucao),
    manobra('pulso_paradoxal', 'Cardiovascular', 'Pulso paradoxal', 'Desinsufle devagar. Anote quando o som aparece só na expiração e quando aparece em todo o ciclo. Diferença de 10 mmHg ou mais é alterado. Asma grave também causa.', false,
      'Na inspiração o lado direito enche e, sem espaço no pericárdio, espreme o esquerdo.',
      ['Sem pulso paradoxal.', { tamponamento: -1 }], ['Sobe tamponamento.', 'Pulso paradoxal presente.', { tamponamento: 3 }], suspeitaObstrucao),
    manobra('abdome', 'Abdome', 'Defesa ou irritação peritoneal', 'Palpe com a mão inteira, do ponto menos doloroso para o mais doloroso.', true, 'Sangue e pus irritam o peritônio, e a parede endurece sozinha.',
      ['Abdome flácido, sem irritação peritoneal.', {}], ['Abdome cirúrgico: sangramento ou perfuração.', 'Sinais de irritação peritoneal.', { hemorragico: 2, septico: 1, hipotensao_sem_choque: -3 }]),
    manobra('pulsacao_abdominal', 'Abdome', 'Massa que pulsa acima do umbigo', 'Com as duas mãos, uma de cada lado da linha média, veja se elas se afastam a cada batimento. Palpar não rompe o aneurisma. Abdome normal não exclui.', true,
      'A aorta dilatada empurra para os lados; em pessoa magra, a normal só levanta os dedos.',
      ['Sem massa pulsátil abdominal.', {}], ['Aneurisma roto até prova em contrário, se há dor ou hipotensão.', 'Massa pulsátil abdominal.', { hemorragico: 3 }],
      function (ctx) { return maisDe50(ctx) && (sim(ctx, 'dor_abdominal') || sim(ctx, 'dor_costas') || sim(ctx, 'sincope') || hipotensaoReal(ctx)); }),
    manobra('toque_retal', 'Abdome', 'Toque retal', 'Veja a cor das fezes na luva.', false, 'O sangue pode estar no intestino antes de sair.',
      ['Toque retal sem sangue.', { hemorragico: -1 }], ['Hemorragia digestiva confirmada.', 'Sangue ao toque retal.', { hemorragico: 3 }],
      function (ctx) { return sim(ctx, 'melena_hematemese') || tem(ctx, 'anticoagulante') || tem(ctx, 'antiagregante_aine') || tem(ctx, 'hepatopatia') || instavel(ctx); }),
    manobra('pele', 'Pele', 'Pele: placas, púrpura e feridas', 'Dispa o paciente. Púrpura não some à pressão.', false, 'Placa é alergia; púrpura com febre é meningococcemia; ferida é foco.',
      ['Pele sem lesões relevantes.', {}], ['Placas: anafilaxia. Púrpura com febre: antibiótico já.', 'Lesões cutâneas relevantes.', { anafilatico: 1, septico: 1 }]),
    manobra('mucosas', 'Mucosas', 'Mucosas', 'Veja língua, saliva e conjuntiva.', false, 'Boca seca sugere falta de água. Quem respira pela boca também seca.',
      ['Mucosas úmidas.', { hipovolemico: -1 }], ['Sobe desidratação.', 'Mucosas secas.', { hipovolemico: 2 }]),
    manobra('neurologico', 'Neurológico', 'Consciência e orientação', 'Pergunte nome, lugar e data. Compare com o habitual: a família sabe.', true, 'Confusão ou sonolência nova é o cérebro recebendo pouco sangue. Glicemia baixa imita.',
      ['Lúcido e orientado.', {}], ['Janela do choque alterada. Meça a glicemia agora.', 'Alteração da consciência.', { hipotensao_sem_choque: -3, septico: 1 }]),
    manobra('mmii', 'Membros inferiores', 'Assimetria de panturrilhas', 'Meça as duas pernas no mesmo ponto. Edema igual nos dois lados fala de coração, não de trombose.', true, 'O coágulo do pulmão costuma vir da veia da perna.',
      ['Panturrilhas simétricas.', {}], ['Com dispneia ou síncope, sobe embolia.', 'Assimetria de panturrilhas.', { tep: 3 }], function (ctx) { return sim(ctx, 'dispneia') || sim(ctx, 'dor_toracica') || sim(ctx, 'sincope') || riscoTev(ctx); }),
    manobra('elevacao_pernas', 'Circulatório', 'Elevação das pernas (alterado = a pressão sobe)', 'Partindo de semissentado, baixe o tronco e eleve as pernas a 45 graus. Meça a PA em 1 minuto. Sem medir o débito, o teste perde força: PA que não muda não exclui resposta. Não fazer em trauma de pelve ou de crânio.', false,
      'As pernas devolvem cerca de 300 mL ao coração. É um teste de volume que se desfaz ao baixar as pernas.',
      ['Sem aumento da pressão com a elevação passiva das pernas.', {}], ['O coração aceita mais volume: faça a próxima etapa.', 'Aumento da pressão com a elevação passiva das pernas.', { hipovolemico: 1, hemorragico: 1, cardiogenico: -1 }],
      function (ctx) { return instavel(ctx) && !comTrauma(ctx) && !congesto(ctx); }),
    manobra('pa_em_pe', 'Circulatório', 'Pressão em pé (alterado = cai)', 'Só com pressão estável deitado. Meça deitado e, em pé, com 1 e 3 minutos. Cai se a sistólica desce 20 mmHg ou mais, a diastólica 10 ou mais, ou a sistólica fica abaixo de 90. Em quem já vive abaixo de 90, só valem a queda de 20/10 ou o sintoma.', true,
      'Em pé, o sangue desce para as pernas e o vaso precisa fechar. Se falta volume ou o nervo falha, a pressão cai.',
      ['Sem queda da pressão em ortostase.', {}], ['Procure perda de volume, remédio ou sangramento oculto antes da alta.', 'Queda da pressão em ortostase.', { hipovolemico: 1, medicamentoso: 1 }],
      function (ctx) { return sv(ctx, 'pas') !== null && !instavel(ctx) && !comTrauma(ctx); }),
    manobra('us_coracao', US, 'Coração: contração do ventrículo esquerdo (alterado = fraca)', 'Convexo abaixo do xifoide, quase deitado na pele, apontando para o ombro esquerdo, com o fígado como janela. Veja se as paredes se aproximam a cada batimento. A imagem é pior que a do setorial.', false,
      'Coração que mal se mexe não aceita volume. Coração pequeno e vigoroso pede volume.',
      ['Contratilidade do ventrículo esquerdo preservada à avaliação visual.', { cardiogenico: -2 }], ['Falta bomba: vasopressor e inotrópico antes de volume.', 'Contratilidade do ventrículo esquerdo reduzida à avaliação visual.', { cardiogenico: 3 }]),
    manobra('us_derrame', US, 'Coração: derrame pericárdico', 'Mesma janela. Procure faixa preta em volta do coração. Câmara direita que afunda na diástole indica tamponamento.', false, 'Pouco líquido que entrou depressa já aperta.',
      ['Sem derrame pericárdico à janela subxifoide.', { tamponamento: -3 }], ['Com hipotensão, é tamponamento.', 'Derrame pericárdico à janela subxifoide.', { tamponamento: 3 }]),
    manobra('us_vd', US, 'Coração: ventrículo direito maior que o esquerdo', 'Mesma janela, comparando as duas câmaras. O normal é o direito medir cerca de 60% do esquerdo.', false, 'O direito dilata quando empurra contra um coágulo. DPOC e infarto direito também dilatam.',
      ['Ventrículo direito menor que o esquerdo.', { tep: -1 }], ['Sobe embolia. Pouco volume.', 'Ventrículo direito maior que o esquerdo.', { tep: 3 }]),
    manobra('us_veia_cava', US, 'Veia cava inferior (alterado = larga e parada)', 'Convexo longitudinal abaixo do xifoide. Meça a 2 cm do átrio e peça para fungar. Alterado: acima de 2,1 cm e colapso menor que 50%.', false, 'É a jugular vista por dentro. Larga e parada: sangue represado.',
      ['Veia cava inferior sem sinais de represamento.', { tamponamento: -1 }], ['Freio no volume.', 'Veia cava inferior dilatada, com colapso reduzido.', { cardiogenico: 1, tep: 1, tamponamento: 2, hipovolemico: -2, hemorragico: -2 }]),
    manobra('us_pulmao', US, 'Pulmão: linhas B difusas', 'Convexo ou linear entre as costelas, na frente e do lado. Linhas B são raios brancos da pleura até o fundo da tela, várias por espaço, nos dois lados.', false, 'É a água no interstício. Aparece antes da crepitação e avisa a hora de parar o volume.',
      ['Sem linhas B difusas.', { cardiogenico: -1 }], ['Pulmão molhado: pare o volume.', 'Linhas B difusas bilaterais.', { cardiogenico: 2 }]),
    manobra('us_deslizamento', US, 'Pleura: deslizamento ausente', 'Linear no 2º espaço, linha do mamilo, no sentido do corpo. A linha branca da pleura deve brilhar e correr com a respiração. Compare os lados.', false, 'Com ar entre as pleuras, uma não escorrega na outra. Intubação seletiva e aderência também param o movimento.',
      ['Deslizamento pleural presente bilateralmente.', { pneumotorax_hipertensivo: -3 }], ['Com hipotensão, descomprima.', 'Deslizamento pleural ausente em um hemitórax.', { pneumotorax_hipertensivo: 3 }]),
    manobra('us_abdome_fast', US, 'Abdome: líquido livre (FAST)', 'Convexo entre fígado e rim, entre baço e rim, e na pelve com bexiga cheia. Líquido livre é faixa preta com ponta. Negativo cedo não exclui; não vê retroperitônio.', false, 'O sangue desce para o ponto mais baixo. Na cirrose pode ser ascite.',
      ['Sem líquido livre abdominal.', { hemorragico: -1 }], ['No trauma ou na mulher com atraso menstrual, é sangue: cirurgia.', 'Líquido livre abdominal.', { hemorragico: 3 }]),
    manobra('us_aorta', US, 'Aorta abdominal acima de 3 cm', 'Convexo transversal, do xifoide ao umbigo, à frente da coluna. Meça de parede externa a parede externa.', false, 'O aneurisma rompe mais quando é grande. O sangue atrás do peritônio não aparece no FAST.',
      ['Aorta abdominal de até 3 cm.', {}], ['Com dor ou hipotensão: aneurisma roto. Transferir sem esperar tomografia.', 'Aorta abdominal acima de 3 cm.', { hemorragico: 3 }]),
    manobra('us_vv_mmii', US, 'Veias da perna: não comprimem', 'Linear na virilha e atrás do joelho. Aperte até a artéria começar a deformar: a veia normal fecha por completo.', false, 'Veia com coágulo não fecha. Trombose com choque e dispneia torna a embolia muito provável.',
      ['Veias femoral e poplítea compressíveis.', { tep: -1 }], ['Trate como embolia.', 'Veia profunda não compressível em membro inferior.', { tep: 3 }])
  ];

  // ---------- Sinais vitais ----------
  function sinais(ctx) {
    var L = [];
    var pas = sv(ctx, 'pas'), pad = sv(ctx, 'pad'), fc = sv(ctx, 'fc'), fr = sv(ctx, 'fr');
    var spo2 = sv(ctx, 'spo2'), tax = sv(ctx, 'tax'), gl = sv(ctx, 'glasgow'), hgt = sv(ctx, 'hgt');
    var m = pam(ctx), pp = pressaoPulso(ctx), ic = indiceChoque(ctx), hab = sv(ctx, 'pasHabitual');
    var bb = remedioCardiaco(ctx);

    if (pas === null) {
      L.push({ id: 'pas_ausente', nivel: 'atencao', texto: 'Pressão não medida.', porque: 'Sem ela não há como separar pressão baixa sem choque de choque instalado. Meça nos dois braços se suspeitar de dissecção.', efeitos: {} });
    } else if (hipotenso(ctx)) {
      L.push({ id: 'hipotensao', nivel: 'grave',
        texto: 'PAS ' + pas + (m !== null ? ', PAM calculada ' + br(m, 0) : '') + ' mmHg: hipotensão.',
        porque: 'Vale como hipotensão PAS abaixo de 90, PAM abaixo de 65 ou queda de 40 mmHg ou mais em relação à habitual (ESICM 2014). A PAM é o que empurra o sangue pelo órgão: PAM = (PAS + 2 x PAD) / 3.' +
          (hab !== null ? ' Habitual informada: ' + hab + ' mmHg.' : ' Pressão habitual não informada.'),
        efeitos: { hipotensao_sem_choque: -1 } });
    } else if (idosoLimitrofe(ctx)) {
      L.push({ id: 'idoso_110', nivel: 'atencao', texto: 'PAS ' + pas + ' mmHg com 65 anos ou mais: pode já ser hipotensão para este paciente.',
        porque: 'Quem vive com 160 e chega com 110 já perdeu um terço da pressão. O corte de 110 vem da triagem de trauma (Guia Nacional 2021); aqui serve de alerta, não de diagnóstico. Compare com a habitual e olhe a perfusão.', efeitos: { hipotensao_sem_choque: -1 } });
    } else if (hab !== null && hab - pas >= 30) {
      L.push({ id: 'queda_relativa', nivel: 'atencao', texto: 'PAS ' + pas + ' mmHg contra ' + hab + ' mmHg de habitual.', porque: 'A queda ainda não chega aos 40 mmHg do critério, mas a tendência importa. Repita em 15 min e veja a perfusão. O corte de 30 é lembrete do app.', efeitos: {} });
    }
    if (pad !== null && pad < 50 && !hipotenso(ctx)) {
      L.push({ id: 'pad_baixa', nivel: 'atencao', texto: 'Diastólica ' + pad + ' mmHg com sistólica preservada.', porque: 'A diastólica depende do tônus do vaso. Baixa com pulso amplo é vaso aberto: sepse, anafilaxia ou lesão medular, antes de a sistólica cair.', efeitos: { septico: 1, anafilatico: 1, neurogenico: 1 } });
    }
    if (pp !== null && pp < 25 && pas !== null) {
      L.push({ id: 'pp_estreita', nivel: 'atencao', texto: 'Pressão de pulso de ' + pp + ' mmHg (' + pas + '/' + pad + ').', porque: 'Pulso estreito é vaso fechado com pouco volume ejetado: hemorragia, desidratação, tamponamento. Na dengue, abaixo de 20 mmHg já é choque (Ministério da Saúde).', efeitos: { hemorragico: 1, hipovolemico: 1, tamponamento: 1, septico: -1 } });
    }
    if (ic !== null && ic >= 1 && !bb) {
      L.push({ id: 'indice_choque', nivel: 'grave', texto: 'Índice de choque ' + br(ic, 2) + ' (FC ' + fc + ' dividido por PAS ' + pas + ').',
        porque: 'Normal fica entre 0,5 e 0,7. Acima de 1 associa-se a mortalidade e a transfusão maciça. É alerta, não diagnóstico: nunca exclui doença grave sozinho.', efeitos: { hemorragico: 2, septico: 1, hipotensao_sem_choque: -2 } });
    } else if (ic !== null && ic >= 1 && bb) {
      L.push({ id: 'indice_choque_bb', nivel: 'grave', texto: 'Índice de choque ' + br(ic, 2) + ', já em uso de medicação que freia o coração.', porque: 'Se mesmo com o remédio o índice passou de 1, a perda provavelmente é grande.', efeitos: { hemorragico: 2 } });
    }
    if (fc !== null && fc >= 150) {
      L.push({ id: 'fc_150', nivel: 'grave', texto: 'FC ' + fc + ' bpm.', porque: 'Acima de 150 o coração perde o tempo de encher. Veja no ECG se há onda P: com ela, trate a causa; sem ela, com instabilidade, cardioverta.', efeitos: { arritmia: 2 } });
    } else if (fc !== null && fc < 50) {
      L.push({ id: 'fc_baixa', nivel: 'grave', texto: 'FC ' + fc + ' bpm.', porque: bb ? 'Esperado com betabloqueador ou bloqueador de cálcio; pode ser intoxicação. Pense também em hipercalemia e em infarto inferior.' : 'Bradicardia com hipotensão: infarto inferior, hipercalemia, intoxicação ou lesão medular alta.', efeitos: { arritmia: 2, medicamentoso: 1, neurogenico: 1 } });
    } else if (fc !== null && fc <= 100 && instavel(ctx)) {
      L.push({ id: 'fc_mascarada', nivel: 'grave', texto: 'FC ' + fc + ' bpm com pressão baixa: a frequência não descarta choque.',
        porque: bb ? 'O betabloqueador ou o bloqueador de cálcio ocupam o receptor e seguram o pulso. Guie-se pela perfusão, pela consciência e pela diurese; o índice de choque perde valor.' : 'Idoso, marca-passo, lesão medular e reflexo vagal também mantêm a FC baixa no choque.', efeitos: {} });
    }
    if (fr !== null && fr >= 22) {
      L.push({ id: 'fr_alta', nivel: 'atencao', texto: 'FR ' + fr + ' irpm.', porque: 'Respirar rápido é o jeito de compensar o ácido que se forma onde falta oxigênio. É o sinal mais precoce do qSOFA e costuma vir antes da queda da pressão.', efeitos: { septico: 1, tep: 1, hipotensao_sem_choque: -2 } });
    }
    if (!sepse(ctx) && !choque(ctx) && (acima(ctx, 'fr', 21) ? 1 : 0) + (abaixo(ctx, 'pas', 101) && !habitual(ctx) ? 1 : 0) + (cerebro(ctx) ? 1 : 0) >= 2) {
      L.push({ id: 'triagem_qsofa', nivel: 'atencao', texto: 'qSOFA de 2 ou mais (FR 22 ou mais, PAS 100 ou menos, consciência alterada).', porque: 'É alerta de triagem, não diagnóstico. A Surviving Sepsis Campaign 2026 prefere NEWS2, MEWS ou SIRS para rastrear, porque o qSOFA perde casos. Procure o foco e reavalie de perto.', efeitos: { septico: 1 } });
    }
    if (arNaPleura(ctx) && !pneumo(ctx)) {
      L.push({ id: 'pneumotorax_estavel', nivel: 'atencao', texto: 'Sinal de ar na pleura, ainda sem hipotensão.', porque: 'Com pressão mantida dá tempo de confirmar por radiografia ou ultrassom. Deixe a agulha e o dreno à mão: se a pressão cair, vira pneumotórax hipertensivo.', efeitos: { pneumotorax_hipertensivo: 2 } });
    }
    if (spo2 !== null && spo2 < 90) {
      L.push({ id: 'spo2_baixa', nivel: 'grave', texto: 'SpO2 ' + spo2 + '%.', porque: 'Oxigênio agora. Com pulmão limpo, pense em embolia; com crepitações, em pulmão congesto; de um lado só, em pneumotórax. Atenção: extremidade fria e mal perfundida falseia a leitura para baixo.', efeitos: { tep: 1, cardiogenico: 1 } });
    }
    if (tax !== null && tax >= 38) {
      L.push({ id: 'febre', nivel: 'atencao', texto: 'Tax ' + br(tax, 1) + ' °C.', porque: 'Com hipotensão, infecção é a primeira hipótese. Procure o foco e não atrase o antibiótico.', efeitos: { infeccao_sem_sepse: 2, septico: 1 } });
    } else if (tax !== null && tax < 36) {
      L.push({ id: 'hipotermia', nivel: 'grave', texto: 'Tax ' + br(tax, 1) + ' °C.', porque: 'Temperatura baixa na sepse é sinal de gravidade, não de alívio. No sangramento, o frio piora a coagulação: aqueça o paciente e o soro.', efeitos: { septico: 2, hemorragico: 1 } });
    }
    if (gl !== null && gl < 15) {
      L.push({ id: 'glasgow', nivel: 'grave', texto: 'Glasgow ' + gl + '.', porque: 'Pode ser pouco fluxo cerebral, pouca glicose, sedativo ou trauma. Meça a glicemia antes de concluir qualquer coisa.', efeitos: { septico: 1, hipotensao_sem_choque: -3 } });
    }
    if (hgt !== null && hgt < 70) {
      L.push({ id: 'hgt_baixo', nivel: 'grave', texto: 'Glicemia ' + hgt + ' mg/dL.', porque: 'Corrija antes de seguir. Hipoglicemia imita choque e acompanha crise adrenal, sepse e intoxicação por betabloqueador. Corte de 70 mg/dL: Sociedade Brasileira de Diabetes, 2023.', efeitos: { adrenal: 1 } });
    }
    // Itens que dizem qual queixa lidera quando não há gravidade.
    var excesso = sim(ctx, 'excesso_remedio') && !toxico(ctx), perda = sim(ctx, 'vomito_diarreia') && !instavel(ctx);
    if (sim(ctx, 'dengue_suspeita')) {
      L.push({ id: 'dengue_lidera', nivel: 'info', texto: 'Dengue: o risco é o vazamento de plasma.', porque: 'Acompanhe pressão de pulso, hematócrito e sinais de alarme, sobretudo quando a febre baixar.', efeitos: { hipovolemico: 3 } });
    } else if (perda) {
      L.push({ id: 'perda_leve', nivel: 'info', texto: 'Vômito ou diarreia, sem hipotensão nem má perfusão.', porque: 'A perda está compensada: soro por via oral costuma bastar.', efeitos: { hipovolemico: 3 } });
    }
    if (excesso) {
      L.push({ id: 'remedio_sem_repercussao', nivel: 'atencao', texto: 'Remédio a mais, sem repercussão até agora.', porque: 'O efeito pode chegar ao pico horas depois. Suspender, monitorar e fazer ECG.', efeitos: { medicamentoso: 3 } });
    }
    if (!excesso && !perda && !choque(ctx) && !infeccao(ctx) && (algum(ctx, hipotenso) || alterado(ctx, 'pa_em_pe') || sim(ctx, 'sincope') || sim(ctx, 'pa_habitual_baixa'))) {
      L.push({ id: 'pa_baixa_sem_choque', nivel: 'info', texto: 'Queixa de pressão baixa ou desmaio, sem sinal de má perfusão até agora.', porque: 'Falta de fluxo aparece na pele, na urina e na consciência. Complete essas três antes de concluir.', efeitos: { hipotensao_sem_choque: 3 } });
    }
    if (instavel(ctx) && !vasoativo(ctx) && !feito(ctx, 'volume') && pas !== null) {
      L.push({ id: 'tempo', nivel: 'atencao', texto: 'Comece a tratar enquanto investiga.', porque: 'Deitar, dois acessos, oxigênio se a saturação está baixa e monitor. O raciocínio corre junto, não antes.', efeitos: {} });
    }
    return L;
  }

  // ---------- Critérios ----------
  function criterio(id, hipotese, titulo, quando, explicacao, fonte) {
    return { id: id, hipotese: hipotese, titulo: titulo, quando: quando, explicacao: typeof explicacao === 'function' ? explicacao : fixa(explicacao), fonte: fonte };
  }
  var CRITERIOS = [
    criterio('pneumotorax_app', 'pneumotorax_hipertensivo', 'Instabilidade com sinal de ar na pleura: timpanismo ou deslizamento ausente (regra do app)', pneumo,
      'Ar preso de um lado empurra o mediastino e dobra as veias cavas: o sangue não volta ao coração. Descomprima agora, sem esperar radiografia. É a causa de choque que se resolve em segundos.', 'atls_msd'),
    criterio('percutir_app', 'pneumotorax_hipertensivo', 'Lado do tórax sem murmúrio e com repercussão: percutir agora (regra do app)', percutir,
      'Um lado está mudo e há hipotensão, jugular cheia ou SpO2 baixa. Falta saber se é ar ou líquido: percuta com a agulha na mão. Só som timpânico, ou deslizamento pleural ausente no ultrassom, autoriza a agulha.', 'atls_msd'),
    criterio('tamponamento_app','tamponamento', 'Instabilidade com derrame pericárdico, ou jugular cheia com bulhas abafadas ou pulso paradoxal (regra do app)', tampona,
      'O líquido no pericárdio impede o coração de encher. O sangue para na jugular e o pulmão fica seco. Volume ajuda pouco e por pouco tempo: quem resolve é a drenagem.', 'tamponamento'),
    criterio('formal_wao_anafilaxia', 'anafilatico', 'Critério da WAO: alérgeno provável com hipotensão ou broncoespasmo', anafilaxia,
      'Exposição recente com hipotensão ou sibilos fecha o critério, mesmo sem lesão de pele. Adrenalina IM agora, antes de qualquer exame. Abra o capítulo de reação alérgica para a sequência completa.', 'wao2020'),
    criterio('hemorragia_app', 'hemorragico', 'Sinal de choque com fonte de sangramento (regra do app)', hemorragia,
      function (ctx) {
        var t = 'Há perda de sangue e sinal de baixa perfusão. ';
        if (ectopica(ctx)) { t += 'Mulher em idade fértil com atraso menstrual e dor: gravidez ectópica rota até prova em contrário, e o tratamento é cirúrgico. '; }
        if (aneurisma(ctx)) { t += 'Dor ou síncope com suspeita de aneurisma roto. Não espere tomografia para acionar o vascular. '; }
        if (remedioCardiaco(ctx)) { t += 'Em uso de betabloqueador ou bloqueador de cálcio, a taquicardia pode não aparecer: guie-se pela perfusão. '; }
        return t + 'Pare o sangramento, reponha com parcimônia e leve para quem opera ou endoscopa.';
      }, 'etrauma2023'),
    criterio('disseccao_app', 'disseccao', 'Dor súbita, que rasga, com sinal de gravidade (regra do app)', disseccaoGrave,
      'Dor de dissecção com instabilidade, síncope, confusão ou ausculta cardíaca alterada. Não dar AAS, heparina nem fibrinolítico, mesmo com supra de ST. Compare os dois braços e transfira para cirurgia cardiovascular.', 'aciDisseccao'),
    criterio('formal_acls_taqui', 'arritmia', 'Taquiarritmia com instabilidade (ACLS 2025)', taquiInstavel,
      function (ctx) {
        return 'FC de 150 ou mais, sem onda P no ECG, com hipotensão, confusão, dor torácica ou congestão: a cardioversão sincronizada vem antes do remédio.' +
          (sepse(ctx) ? ' Há também sepse: a arritmia pode ser consequência dela. Antibiótico e volume correm juntos; sem isso, o ritmo volta.' : '') +
          (fonteSangramento(ctx) || sim(ctx, 'vomito_diarreia') ? ' Há perda de volume: reponha junto.' : '');
      }, 'acls2025'),
    criterio('formal_acls_bradi', 'arritmia', 'Bradicardia com instabilidade (ACLS 2025)', bradiInstavel,
      function (ctx) {
        return 'FC abaixo de 50 com instabilidade: atropina primeiro e, se não resolver, marca-passo transcutâneo ou adrenalina em infusão. ' +
          (vdInfarto(ctx) ? 'A causa provável é o infarto inferior com ventrículo direito: 250 mL por vez se o pulmão estiver limpo, sem nitrato, e reperfusão. O antitrombótico vem depois de afastar sangramento e dissecção.' :
            sim(ctx, 'supra_st') ? 'A causa provável é o infarto: a reperfusão corre junto.' : 'Procure a causa no ECG e nos remédios: infarto inferior, hipercalemia, betabloqueador.');
      }, 'aclsBradi'),
    criterio('tep_app', 'tep', 'Suspeita de embolia pulmonar com instabilidade (regra do app)', tepProvavel,
      'Instabilidade com dispneia, dor torácica ou síncope, somada a sinal de trombose, ventrículo direito dilatado ou jugular cheia com pulmão limpo. É suspeita: antes de anticoagular, afaste sangramento, dissecção e tamponamento. Sem tomografia, o ultrassom com ventrículo direito dilatado ou veia que não comprime já sustenta a decisão.', 'esc2019tep'),
    criterio('cardiogenico_app', 'cardiogenico', 'Má perfusão com sinal de falência da bomba (regra do app)', cardio,
      function (ctx) {
        var t = 'Há sinal de falência da bomba: supra de ST, coração fraco ao ultrassom ou jugular cheia. ';
        t += vdInfarto(ctx) && !pulmaoCongesto(ctx) ? 'Suspeita de infarto de ventrículo direito com pulmão limpo: nada de nitrato nem morfina, e volume em etapas de 250 mL. ' : 'Volume em excesso piora. ';
        return t + (sim(ctx, 'supra_st') ? 'O tratamento que muda o desfecho é abrir a artéria: transferência para hemodinâmica.' : 'Faça ECG e transfira.');
      }, 'sbc2015'),
    criterio('dengue_app', 'hipovolemico', 'Dengue com choque ou sinal de alarme (Ministério da Saúde)', function (ctx) { return dengueChoque(ctx) || dengueAlarme(ctx); },
      function (ctx) {
        return (dengueChoque(ctx) ? 'Dengue com pressão de pulso estreita, hipotensão ou má perfusão: o plasma está vazando. Volume pelo esquema do grupo D, com reavaliação a cada etapa. ' :
          'Dengue com sinal de alarme: grupo C. Volume já e internação por pelo menos 48 h. ') + 'Sem AINE e sem AAS.' +
          (sepse(ctx) ? ' Infecção bacteriana grave pode ser igual no começo: na dúvida, faça também o antibiótico.' : '');
      }, 'ms_dengue'),
    criterio('sepse_app', 'septico', 'Infecção com disfunção de órgão (critérios do ILAS, aplicados sem lactato)', sepse,
      function (ctx) {
        var t = 'Infecção com pelo menos uma disfunção: hipotensão, confusão, pouca urina ou piora respiratória. ';
        if (!hipotensaoReal(ctx)) { t += 'A pressão ainda está de pé, mas isso não adia o antibiótico. '; }
        return t + 'Antibiótico na primeira hora e volume em etapas. Sem lactato, o enchimento capilar e a diurese são o termômetro.';
      }, 'ssc2026'),
    criterio('adrenal_app', 'adrenal', 'Hipotensão em quem usa corticoide, com gatilho (regra do app)', crise,
      'Corticoide crônico interrompido, ou infecção, vômito ou cirurgia em quem usa corticoide. Sem cortisol, o vaso não responde à noradrenalina. A hidrocortisona é o tratamento e não espera exame: ela não faz mal a quem não tem a doença.', 'endo2020'),
    criterio('toxico_app', 'medicamentoso', 'Intoxicação por medicamento com repercussão (regra do app)', toxico,
      function (ctx) {
        if (intoxCardiaca(ctx)) { return 'Excesso de betabloqueador ou bloqueador de cálcio: além de abrir o vaso, eles freiam o coração. Há repercussão: transferir. Cálcio se foi bloqueador de cálcio, glucagon se foi betabloqueador, vasopressor para os dois; a atropina ajuda pouco. Ligue para o CIATox da região.'; }
        return 'Excesso de medicamento com má perfusão ou alteração da consciência. Suspenda tudo, dê volume em etapas e procure a dose e o horário com a família. Remédio de liberação lenta piora horas depois.';
      }, 'aha2023tox'),
    criterio('neurogenico_app', 'neurogenico', 'Hipotensão com pulso lento após trauma, com déficit motor (regra do app)', neurogenicoLimpo,
      'Pele quente e pulso lento num paciente traumatizado apontam para lesão medular alta. Mesmo assim, procure sangramento antes: as duas coisas andam juntas, e a medula lesada esconde a dor abdominal. O alvo de PAM aqui é mais alto, para perfundir a medula.', 'sci2024'),
    criterio('hipovolemia_app', 'hipovolemico', 'Perda de líquido com sinal de choque (regra do app)', perdaVolume,
      function (ctx) {
        if (tem(ctx, 'queimadura_extensa')) { return 'Queimadura extensa: a perda é de plasma e continua por horas. Reposição calculada pela área queimada, ajustada pela diurese.'; }
        return 'Perda de água e sal com hipotensão ou má perfusão. ' + (normal(ctx, 'jugulares') ? '' : 'Examine a jugular: ela ainda não foi avaliada. ') + 'É o choque que mais responde ao volume: faça em etapas e reavalie o pulmão a cada uma.';
      }, 'esicm2014'),
    // Último dos graves: qualquer mecanismo reconhecido vem antes.
    criterio('choque_sem_causa_app', 'choque_a_esclarecer', 'Choque ainda sem causa reconhecida (regra do app)', choqueSemCausa,
      function (ctx) {
        return 'Há hipotensão ou má perfusão, e nada do que foi respondido aponta o mecanismo. Comece o suporte, faça o ECG e responda às perguntas essenciais. Não chame de sepse sem infecção.' + (acima(ctx, 'fc', 149) ? ' Com FC de 150 ou mais, o ECG vem antes de tudo.' : '');
      }, 'esicm2025'),
    criterio('infeccao_app', 'infeccao_sem_sepse', 'Infecção sem disfunção de órgão até agora (regra do app)', infeccaoSimples,
      'Há febre ou foco, sem hipotensão, confusão, queda da urina ou enchimento lento. Trate o foco e reavalie: o que falta examinar ainda pode mudar isso.', 'ssc2026'),
    criterio('dengue_simples_app', 'hipovolemico', 'Dengue suspeita, sem sinal de alarme respondido e sem choque (regra do app)',
      function (ctx) { return sim(ctx, 'dengue_suspeita') && !dengueChoque(ctx) && !dengueAlarme(ctx) && !choque(ctx) && !hipotensaoReal(ctx) && !sepse(ctx); },
      'O risco da dengue é o plasma sair do vaso, em geral quando a febre baixa. Por isso o tratamento é hidratar e reavaliar, e a pergunta que decide é a dos sinais de alarme.', 'ms_dengue'),
    criterio('hipotensao_app', 'hipotensao_sem_choque', 'Pressão baixa, bem perfundido e ainda sem explicação (regra do app)',
      function (ctx) { return hipotensaoReal(ctx) && !habitual(ctx) && !choque(ctx) && !sim(ctx, 'excesso_remedio') && !choqueSemCausa(ctx) && !causaConhecida(ctx); },
      'A pressão está baixa, mas nada mostra falta de fluxo. Observe e repita a medida: pode ser o começo de algo. Não dar alta antes de explicar o número.', 'esicm2014'),
    criterio('sem_choque_app','hipotensao_sem_choque', 'Pressão baixa sem sinal de má perfusão (regra do app)',
      function (ctx) { return habitual(ctx) && !choque(ctx); },
      'Pressão habitualmente baixa, sem sintoma agora, com enchimento capilar, consciência e diurese normais e sem nenhuma resposta positiva de alarme. Choque é falta de fluxo, não um número. Pode ir para casa com orientação, depois de medir a pressão em pé.', 'esicm2014')
  ];

  // Causa ainda aberta: a tela não recolhe nenhuma pergunta essencial
  CRITERIOS.forEach(function (k) { if (k.id === 'choque_sem_causa_app') { k.provisorio = true; } });
  // ---------- Red flags ----------
  function flag(id, quando, texto, acao, fonte) { return { id: id, quando: quando, texto: texto, acao: acao, fonte: fonte }; }
  var REDFLAGS = [
    flag('rf_choque', choque, 'Sinal de má perfusão: enchimento capilar lento, livedo, confusão ou pouca urina.', 'Trate agora e procure o mecanismo pelo toque e pela jugular. Pressão normal não afasta choque.', 'esicm2025'),
    flag('rf_hipotensao', hipotensaoReal, 'Hipotensão: PAS abaixo de 90, PAM abaixo de 65 ou queda de 40 mmHg da habitual.', 'Deitar, dois acessos, monitor. Volume ou vasopressor conforme o mecanismo. Não deixar levantar.', 'esicm2014'),
    flag('rf_percutir', percutir, 'Murmúrio abolido de um lado com repercussão: falta saber se é ar ou líquido.', 'Percuta agora, ou veja o deslizamento pleural. Timpânico: descomprimir. Maciço: hemotórax ou derrame.', 'atls_msd'),
    flag('rf_pneumotorax', pneumo, 'Sinal de ar na pleura (timpanismo ou deslizamento ausente) com instabilidade.', 'Descompressão imediata com agulha no 4º ou 5º espaço, linha axilar média, seguida de dreno. Não esperar radiografia.', 'atls_msd'),
    flag('rf_tamponamento', tampona, 'Suspeita de tamponamento: derrame pericárdico, ou jugular cheia com bulhas abafadas ou pulso paradoxal.', 'Volume pequeno como ponte e transferência para drenagem. Evitar ventilação com pressão positiva enquanto não drenar.', 'tamponamento'),
    flag('rf_congestao', function (ctx) { return instavel(ctx) && freioVolume(ctx) && !crepitaSemJugular(ctx); }, 'Sinal de congestão: o volume pode piorar.', 'Pare o volume de rotina. Se insistir, 250 mL de cada vez, com ausculta antes e depois. Pense em bomba, embolia ou tamponamento.', 'esicm2025'),
    flag('rf_vd', function (ctx) { return vdInfarto(ctx) && instavel(ctx); }, 'Infarto inferior com ventrículo direito: nitrato e morfina derrubam a pressão.', 'Sem nitrato, sem morfina, sem diurético. A jugular cheia aqui é esperada: quem decide é o pulmão. Limpo: 250 mL por etapa. Com crepitações ou linhas B: sem volume. Bradicardia aqui é mal tolerada: atropina.', 'rvmi2022'),
    flag('rf_ectopica', ectopica, 'Mulher em idade fértil com atraso menstrual, dor e instabilidade.', 'Gravidez ectópica rota até prova em contrário. Acione a cirurgia e transfira; o teste de gravidez não pode atrasar nada.', 'ufmg_ectopica'),
    flag('rf_ectopica_nao_afastada', ectopicaNaoAfastada, 'Gravidez ectópica não afastada: dor abdominal, síncope ou hipotensão em mulher que pode estar grávida.', 'Pergunte pelo atraso menstrual e faça o teste de gravidez. Em gestante, informe a idade gestacional. Com instabilidade, não espere o teste.', 'ufmg_ectopica'),
    flag('rf_aorta', aortaAtencao, 'Mais de 60 anos com dor abdominal ou dorsal súbita: olhar a aorta, mesmo com pressão normal.', 'Ultrassom de aorta agora. Sem ultrassom ou com aorta acima de 3 cm, falar com o cirurgião vascular.', 'nice156'),
    flag('rf_disseccao', function (ctx) { return sim(ctx, 'dor_rasga'); }, 'Dor súbita, que rasga: dissecção de aorta não afastada.', 'Compare pulso e pressão nos dois braços. Sem AAS, anticoagulante ou fibrinolítico até afastar. Transferir para tomografia.', 'aciDisseccao'),
    flag('rf_aneurisma', aneurisma, 'Suspeita de aneurisma roto: massa pulsátil ou aorta acima de 3 cm com sintoma, ou mais de 60 anos com dor dorsal e instabilidade.', 'Aneurisma roto até prova em contrário. Chame o cirurgião vascular e transfira; mantenha a pressão no limite mais baixo que conserve a consciência.', 'nice156'),
    flag('rf_dengue_choque', dengueChoque, 'Dengue com sinal de choque.', 'SF 0,9% 20 mL/kg em até 20 min, já, e reavaliar. Leito monitorizado e transferência. Sem AINE e sem AAS.', 'ms_dengue'),
    flag('rf_sepse_antibiotico', function (ctx) { return sepse(ctx) && (!sim(ctx, 'dengue_suspeita') || outroFoco(ctx)); },'Infecção com disfunção de órgão: cada hora sem antibiótico piora o desfecho.', 'Primeira dose na primeira hora, pelo foco, sem esperar exame nem vaga. Colha hemocultura se não atrasar.', 'ssc2026'),
    flag('rf_dengue_alarme', dengueAlarme, 'Dengue com sinal de alarme.', 'Internar por pelo menos 48 h. SF 0,9% 10 mL/kg na primeira hora, sem esperar exame. Sem AINE e sem AAS.', 'ms_dengue'),
    flag('rf_purpura', function (ctx) { return infeccao(ctx) && alterado(ctx, 'pele') && instavel(ctx); }, 'Infecção com lesão de pele e instabilidade: ver se é púrpura (meningococcemia).', 'Aperte a lesão: se não some, é púrpura. Antibiótico agora, sem esperar punção lombar nem exame. Precaução por gotículas e notificação à vigilância: prazos não confirmados nesta rodada.', 'ssc2026'),
    flag('rf_adrenal', crise, 'Hipotensão em quem usa corticoide crônico.', 'Hidrocortisona 100 mg EV ou IM agora, junto com o volume. Não espere cortisol: o atraso mata e a dose não prejudica quem não tem a doença.', 'endo2020'),
    flag('rf_intox', function (ctx) { return intoxCardiaca(ctx) && toxico(ctx); }, 'Intoxicação por betabloqueador ou bloqueador de cálcio, com repercussão.', 'Transferir. Cálcio se foi bloqueador de cálcio; glucagon se foi betabloqueador; vasopressor. Ligar para o CIATox.', 'aha2023tox'),
    flag('rf_ecg_taqui', function (ctx) { var f = sv(ctx, 'fc'); return f !== null && f >= 150 && !respondida(ctx, 'onda_p'); }, 'FC de 150 ou mais sem ECG lido.', 'Faça o ECG: há onda P antes de cada QRS? Sem essa resposta, não cardioverter.', 'acls2025'),
    flag('rf_bb_mascara', function (ctx) { var f = sv(ctx, 'fc'); return remedioCardiaco(ctx) && instavel(ctx) && f !== null && f <= 100; }, 'Choque com pulso normal em quem usa betabloqueador ou bloqueador de cálcio.', 'Não se tranquilize com a FC e não use o índice de choque. Guie-se por enchimento capilar, consciência e diurese.', 'shockindex2019'),
    flag('rf_tce', function (ctx) { return tce(ctx) && hipotensaoReal(ctx); }, 'Trauma de crânio com hipotensão: aqui não cabe pressão permissiva.', 'Alvo de PAM de 80 mmHg ou mais. Use SF 0,9%, não Ringer lactato. Uma única queda de pressão piora o desfecho.', 'etrauma2023'),
    flag('rf_medula', function (ctx) { return medula(ctx) && hipotensaoReal(ctx); }, 'Déficit motor após trauma com hipotensão: sem pressão permissiva.', 'Alvo de PAM de 75 a 80 mmHg ou mais, com a coluna imobilizada. Procurar sangramento junto.', 'sci2024'),
    flag('rf_txa_tce', function (ctx) { var g = sv(ctx, 'glasgow'); return tce(ctx) && !hemorragia(ctx) && sim(ctx, 'trauma_3h') && g !== null && g >= 9; }, 'TCE isolado há menos de 3 horas, com Glasgow de 9 a 15: o tranexâmico é uma opção.', 'Decisão do médico: 1 g EV em 10 min, depois 1 g em 8 h. No CRASH-3, só o TCE leve a moderado teve menos morte.', 'crash3'),
    flag('rf_txa', function (ctx) { return hemorragia(ctx) && sim(ctx, 'trauma_recente') && sim(ctx, 'trauma_3h'); }, 'Trauma com sangramento há menos de 3 horas: janela do tranexâmico.', 'Ácido tranexâmico 1 g EV em 10 min, seguido de 1 g em 8 h. Depois de 3 horas, não fazer: no CRASH-2 aumentou a morte por sangramento.', 'crash2'),
    flag('rf_gestante', function (ctx) { return utero(ctx) && instavel(ctx); }, 'Gestante a partir de 20 semanas, ou sem idade gestacional informada, com instabilidade.', 'Deite sobre o lado esquerdo ou desloque o útero para a esquerda com a mão: ele comprime a veia cava e reduz o retorno. Peça avaliação obstétrica.', 'esc2019tep'),
    flag('rf_vasoativo', vasoativo, 'Em uso de droga vasoativa.', 'Não dar alta. Transferir para leito monitorizado, mesmo que a pressão tenha normalizado, e olhar o acesso de hora em hora.', 'ccjm2024'),
    flag('rf_glicemia', function (ctx) { return abaixo(ctx, 'hgt', 70); }, 'Hipoglicemia.', 'Corrija agora: glicose 50%, 50 a 100 mL EV em bolus, em veia calibrosa, e repita a glicemia (intervalo de 15 min: não confirmado). Ela imita e acompanha choque, crise adrenal e intoxicação.', 'msdHipo')
  ];

  // Frase para o "A" do SOAP: só com o que está presente neste paciente.
  function junta(L) { return L.length > 1 ? L.slice(0, -1).join(', ') + ' e ' + L[L.length - 1] : L[0] || ''; }
  function pa(ctx) {
    var s = sv(ctx, 'pas'), d = sv(ctx, 'pad');
    return s === null ? '' : d === null ? 'PAS ' + s + ' mmHg' : 'PA ' + s + 'x' + d + ' mmHg';
  }
  function vital(ctx, campo, nome, un) { var v = sv(ctx, campo); return v === null ? '' : nome + ' ' + br(v, 1) + un; }
  function lista(ctx, pares) { return pares.filter(function (x) { return x[0]; }).map(function (x) { return x[1]; }).filter(Boolean); }
  function maPerfusao(ctx) {
    return lista(ctx, [[alterado(ctx, 'perfusao'), 'enchimento capilar acima de 3 segundos'], [alterado(ctx, 'livedo'), 'livedo em joelhos'], [alterado(ctx, 'extremidades'), 'extremidades frias'],
      [alterado(ctx, 'neurologico'), 'alteração da consciência'], [abaixo(ctx, 'glasgow', 15), vital(ctx, 'glasgow', 'Glasgow', '')], [sim(ctx, 'diurese_baixa'), 'diurese reduzida']]);
  }
  function instabilidade(ctx) { return (hipotenso(ctx) ? [pa(ctx)] : []).concat(maPerfusao(ctx)); }
  // titulo + achados presentes; sem achado, só o título.
  function frase(titulo, achados) {
    return function (ctx) { var L = achados(ctx).filter(Boolean); return titulo + (L.length ? ': ' + junta(L) : '') + '.'; };
  }
  var SOAP_RF = {
    rf_choque: frase('Sinais de má perfusão', instabilidade),
    rf_hipotensao: frase('Hipotensão', function (ctx) { var h = sv(ctx, 'pasHabitual'); return [pa(ctx), h !== null ? 'PAS habitual ' + h + ' mmHg' : '']; }),
    rf_percutir: frase('Murmúrio vesicular abolido unilateralmente, com percussão pendente', function (ctx) { return lista(ctx, [[hipotenso(ctx), pa(ctx)], [jugularCheia(ctx), 'turgência jugular'], [abaixo(ctx, 'spo2', 94), vital(ctx, 'spo2', 'SpO2', '%')]]); }),
    rf_pneumotorax: frase('Suspeita de pneumotórax hipertensivo', function (ctx) { return lista(ctx, [[alterado(ctx, 'murmurio_unilateral'), 'murmúrio abolido unilateralmente'], [sim(ctx, 'timpanismo'), 'timpanismo'], [alterado(ctx, 'us_deslizamento'), 'deslizamento pleural ausente'], [jugularCheia(ctx), 'turgência jugular'], [hipotenso(ctx), pa(ctx)]]); }),
    rf_tamponamento: frase('Suspeita de tamponamento cardíaco', function (ctx) { return lista(ctx, [[alterado(ctx, 'us_derrame'), 'derrame pericárdico ao ultrassom'], [jugularCheia(ctx), 'turgência jugular'], [alterado(ctx, 'bulhas_abafadas'), 'bulhas hipofonéticas'], [alterado(ctx, 'pulso_paradoxal'), 'pulso paradoxal'], [hipotenso(ctx), pa(ctx)]]); }),
    rf_congestao: frase('Sinais de congestão, com restrição de volume', function (ctx) { return lista(ctx, [[jugularCheia(ctx), 'turgência jugular'], [alterado(ctx, 'ausculta_pulmonar'), 'crepitações bilaterais'], [alterado(ctx, 'us_pulmao'), 'linhas B difusas']]); }),
    rf_vd: frase('Infarto de parede inferior com instabilidade', function (ctx) { return lista(ctx, [[sim(ctx, 'v4r'), 'supradesnivelamento em V4R'], [sim(ctx, 'supra_inferior') && !respondida(ctx, 'v4r'), 'V4R pendente'], [hipotenso(ctx), pa(ctx)], [abaixo(ctx, 'fc', 50), vital(ctx, 'fc', 'FC', ' bpm')]]); }),
    rf_ectopica: frase('Suspeita de gravidez ectópica rota', function (ctx) { return lista(ctx, [[sim(ctx, 'atraso_menstrual'), 'atraso menstrual'], [gestante(ctx), 'gestação'], [sim(ctx, 'dor_abdominal'), 'dor abdominal'], [sim(ctx, 'sincope'), 'síncope'], [alterado(ctx, 'us_abdome_fast'), 'líquido livre abdominal'], [hipotenso(ctx), pa(ctx)]]); }),
    rf_ectopica_nao_afastada: frase('Gravidez ectópica não afastada', function (ctx) { return lista(ctx, [[sim(ctx, 'dor_abdominal'), 'dor abdominal'], [sim(ctx, 'sincope'), 'síncope'], [hipotenso(ctx), pa(ctx)]]); }),
    rf_aorta: frase('Dor súbita acima de 60 anos, com aorta a avaliar', function (ctx) { return lista(ctx, [[sim(ctx, 'dor_abdominal'), 'dor abdominal'], [sim(ctx, 'dor_costas'), 'dor dorsal']]); }),
    rf_disseccao: frase('Dissecção de aorta não afastada', function (ctx) { return ['dor súbita com característica de dissecção'].concat(hipotenso(ctx) ? [pa(ctx)] : []); }),
    rf_aneurisma: frase('Suspeita de aneurisma de aorta abdominal roto', function (ctx) { return lista(ctx, [[alterado(ctx, 'pulsacao_abdominal'), 'massa pulsátil abdominal'], [alterado(ctx, 'us_aorta'), 'aorta acima de 3 cm'], [sim(ctx, 'dor_abdominal'), 'dor abdominal'], [sim(ctx, 'dor_costas'), 'dor dorsal'], [sim(ctx, 'sincope'), 'síncope'], [hipotenso(ctx), pa(ctx)]]); }),
    rf_dengue_choque: frase('Suspeita de dengue com sinais de choque', function (ctx) { var pp = pressaoPulso(ctx); return instabilidade(ctx).concat(pp !== null && pp < 20 ? ['pressão de pulso de ' + pp + ' mmHg'] : []); }),
    rf_sepse_antibiotico: frase('Infecção com disfunção orgânica', function (ctx) { return instabilidade(ctx).concat(lista(ctx, [[abaixo(ctx, 'spo2', 93), vital(ctx, 'spo2', 'SpO2', '%')], [acima(ctx, 'tax', 37.9) || abaixo(ctx, 'tax', 36), vital(ctx, 'tax', 'Tax', ' °C')]])); }),
    rf_dengue_alarme: fixa('Suspeita de dengue com sinal de alarme.'),
    rf_purpura: frase('Infecção com lesão de pele e instabilidade', instabilidade),
    rf_adrenal: frase('Suspeita de crise adrenal', function (ctx) { return lista(ctx, [[tem(ctx, 'insuficiencia_adrenal'), 'insuficiência adrenal conhecida'], [tem(ctx, 'corticoide_cronico'), 'uso crônico de corticoide'], [sim(ctx, 'parou_corticoide'), 'interrupção recente do corticoide'], [sim(ctx, 'vomito_diarreia'), 'perdas gastrointestinais'], [infeccao(ctx), 'quadro infeccioso'], [hipotenso(ctx), pa(ctx)]]); }),
    rf_intox: frase('Intoxicação por medicação cardiovascular, com repercussão', function (ctx) { return instabilidade(ctx).concat(abaixo(ctx, 'fc', 60) ? [vital(ctx, 'fc', 'FC', ' bpm')] : []); }),
    rf_ecg_taqui: frase('Taquicardia com ECG pendente', function (ctx) { return [vital(ctx, 'fc', 'FC', ' bpm')]; }),
    rf_bb_mascara: frase('Instabilidade sem taquicardia, em uso de medicação que reduz a FC', function (ctx) { return [vital(ctx, 'fc', 'FC', ' bpm')].concat(instabilidade(ctx)); }),
    rf_tce: frase('Trauma craniano com hipotensão', instabilidade),
    rf_medula: frase('Déficit motor após trauma, com hipotensão', function (ctx) { return [pa(ctx)]; }),
    rf_txa_tce: frase('Trauma craniano isolado há menos de 3 horas', function (ctx) { return [vital(ctx, 'glasgow', 'Glasgow', '')]; }),
    rf_txa: frase('Trauma com sangramento há menos de 3 horas', instabilidade),
    rf_gestante: frase('Gestante com instabilidade', instabilidade),
    rf_vasoativo: fixa('Em uso de droga vasoativa.'),
    rf_glicemia: frase('Hipoglicemia', function (ctx) { return [vital(ctx, 'hgt', 'glicemia', ' mg/dL')]; })
  };
  REDFLAGS.forEach(function (f) { if (SOAP_RF[f.id]) { f.soap = SOAP_RF[f.id]; } });

  // ---------- Condutas ----------
  var ALTA_PADRAO = ['Sem alta enquanto houver sinal de má perfusão', 'Mecanismo esclarecido e tratado', 'Pressão estável, sem droga vasoativa, por pelo menos 2 h (prazo do app, não confirmado)', 'Tem acompanhante e consegue voltar rápido'];
  function observar(tempo, porque, fonte) { return { tempo: typeof tempo === 'function' ? tempo : fixa(tempo), porque: porque, fonte: fonte }; }
  var REAVALIAR = 'Reavaliar PA, FC, FR, SpO2, enchimento capilar, consciência e diurese a cada 15 min enquanto instável, depois a cada hora (intervalo: sugestão do app, não confirmado).';

  var CONDUTAS = {
    septico: {
      destino: 'transferencia',
      destinoTexto: 'Antibiótico e volume aqui; transferência para leito com monitorização. Sem choque e com boa resposta, a internação local pode bastar, se houver estrutura.',
      passos: [
        melhorou('Mantenha o antibiótico no horário e siga vigiando a perfusão e a diurese.'),
        passo(1, 'antibiotico', 'Antibiótico na primeira hora, pelo foco. Colher hemocultura só se não atrasar.', curtaAntibiotico, doseAntibiotico, 'Cada hora sem antibiótico deixa a bactéria se multiplicar. A primeira dose é cheia, sem ajuste para o rim. A escolha depende do foco; sem foco, cobre-se o mais provável. Fontes das ressalvas: bulas da ceftriaxona e do Klaricid; meningite, protocolo do Einstein.', 'hcuftm2026'),
        comVolume(passo(2, 'volume', 'Volume em etapas, reavaliando a cada uma.', curtaVolumeSepse, doseVolumeSepse, 'O vaso dilatado e poroso deixou de segurar o líquido. Os 30 mL/kg são referência, não obrigação: quem decide é a resposta, e o pulmão diz quando parar. No CLOVERS, dar menos volume e começar vasopressor cedo teve a mesma mortalidade.', 'ssc2026', agora), mlVolumeSepse),
        passo(3, 'oxigenio', DEITAR + '. Fonte de infecção que pode ser drenada precisa de cirurgia.', DEITAR_CURTA, null, 'Enquanto o antibiótico age, o suporte sustenta a circulação. Abscesso, empiema e pielonefrite obstruída não se resolvem com remédio.', 'ssc2026', agora)
      ].concat(noradrenalina(4, 'Se a PAM continua abaixo de 65 mmHg depois do volume, o vaso precisa ser fechado por fora. A noradrenalina faz isso sem acelerar muito o coração. Alvo: PAM de 65 mmHg, ou 60 a 65 se tiver 65 anos ou mais.',
        function (ctx) { return hipotensaoReal(ctx) || alterado(ctx, 'perfusao'); }))
        .concat([
          passo(5, 'reavaliar', 'Reavaliar enchimento capilar a cada 30 min até normalizar. Sem lactato, ele é o alvo.', null, null, 'O intervalo de 30 min vem do protocolo do ANDROMEDA-SHOCK (2019). Diurese e consciência completam a leitura.', 'andromeda1', agora),
          extravasou(6),
          transferir(7, 'Acionar a transferência: leito com monitorização contínua. Avise o foco e o antibiótico já feito.')
        ]),
      seNaoResponder: [
        passo(1, 'rever', 'Sem resposta: reveja o foco (há algo para drenar?), a dose e o diagnóstico.', null, null, 'Choque séptico que não melhora costuma ter foco não controlado ou outra causa junto: tamponamento, embolia, crise adrenal.', 'ssc2026'),
        passo(2, 'hidrocortisona', 'Hidrocortisona se o choque persiste com vasopressor em dose alta.', null, fixa('Hidrocortisona 50 mg EV a cada 6 h (total de 200 mg/dia). O protocolo do HC-UFTM 2026 inicia quando a noradrenalina passa de 0,25 mcg/kg/min por pelo menos 4 h.'), 'Na inflamação intensa o cortisol próprio não basta, e o vaso deixa de responder à noradrenalina. É benefício modesto e condicional.', 'hcuftm2026'),
        passo(3, 'dobutamina', 'Dobutamina se o coração está fraco ao ultrassom, com pressão já corrigida.', null, doseDobuta, 'Fecha o quadro de coração deprimido pela sepse. Nunca substitui o vasopressor: sozinha, derruba a pressão.', 'ssc2026', function (ctx) { return bomba(ctx) === 'sim'; }),
        passo(3, 'dobutamina_sem_bomba', 'Sem bomba, não faça dobutamina: transfira.', null, null, 'A margem entre melhorar o débito e causar arritmia e hipotensão é estreita demais para gotejamento.', 'ssc2026', function (ctx) { return bomba(ctx) === 'nao'; })
      ],
      evitar: [
        { texto: 'Esperar exame, radiografia ou vaga para a primeira dose do antibiótico.', porque: 'Nenhum resultado muda a primeira dose, e o atraso muda o desfecho.', fonte: 'ssc2026' },
        { texto: 'Correr os 30 mL/kg de uma vez em cardiopata, renal crônico ou pulmão congesto.', porque: 'O excesso de volume encharca o pulmão e piora a mortalidade. Faça em etapas, com ausculta entre elas.', fonte: 'ssc2026' },
        { texto: 'Adiar a noradrenalina por não ter acesso central.', porque: 'A veia periférica serve para começar, em dose baixa e por tempo curto, com o acesso vigiado.', fonte: 'ssc2026' },
        { texto: 'Tratar como sepse quem só tomou anti-hipertensivo a mais e está bem perfundido.', porque: 'Antibiótico sem infecção não ajuda e atrasa o diagnóstico certo.', fonte: 'ssc2026' }
      ],
      criteriosAlta: ['Sem alta da unidade enquanto houver disfunção de órgão'],
      observacao: observar(function (ctx) { return 'Até a transferência. ' + REAVALIAR + (vasoativo(ctx) ? ' Em uso de vasopressor: alguém ao lado o tempo todo.' : ''); }, 'A piora costuma vir nas primeiras horas, inclusive depois de uma boa resposta inicial.', 'ssc2026'),
      transferirSe: ['Precisou de vasopressor', 'Má perfusão depois do volume', 'Consciência alterada', 'Foco que precisa de cirurgia ou drenagem', 'Unidade sem condição de monitorizar']
    },

    hemorragico: {
      destino: 'transferencia',
      destinoTexto: 'Transferência de urgência para quem opera, endoscopa ou transfunde. Aqui: parar o sangramento, repor com parcimônia e aquecer.',
      passos: [
        melhorou('Mantenha a compressão e o alvo de pressão combinados. O sangramento pode voltar.'),
        passo(1, 'comprimir', 'Parar o sangramento: compressão direta, torniquete no membro, cinta pélvica, tampão nasal.', 'Comprimir, torniquete ou cinta pélvica', null, 'Nenhum soro compensa um sangramento que continua. O torniquete é indicado no sangramento de membro com risco de vida, até a cirurgia.', 'etrauma2023', function (ctx) { return !digestivaPura(ctx); }),
        passo(2, 'acesso', DEITAR + '. Aquecer o paciente e o soro: alvo de 36 a 37 °C. Pedir tipagem e reserva de sangue já.', 'Acesso, aquecer, pedir sangue', null, 'Frio, acidez e perda de fatores formam o círculo que impede o coágulo. Aquecer é tratamento, não conforto.', 'etrauma2023', agora),
        comVolume(passo(3, 'volume', 'Volume contido, em etapas, pelo alvo, não pelo número de bolsas.', function (ctx) { return digestivaPura(ctx) && !tce(ctx) ? '250 a 500 mL por vez; alvo é perfusão' : tce(ctx) ? 'TCE: PAM de 80 ou mais; 250 mL por vez' : medula(ctx) ? 'Medula: PAM 75 a 80 ou mais; 250 mL' : 'Alvo PAS 80 a 90; 250 mL por vez'; }, doseVolumeHemorragia,
          'Encher demais sobe a pressão, desmancha o coágulo que estava se formando e dilui os fatores. Por isso o alvo é o mais baixo que mantenha a consciência, até o sangramento parar. Trauma de crânio e medula são exceção: ali, pressão baixa lesa o que já está lesado. No idoso e no hipertenso, a pressão permissiva pode ser contraindicada.', 'etrauma2023', agora), 250),
        passo(4, 'txa', 'Ácido tranexâmico no trauma, se faz menos de 3 horas.', '1 g EV em 10 min, depois 1 g em 8 h', fixa('1 g EV em 10 min, seguido de 1 g em 8 h.'),
          'Ele impede que o coágulo recém-formado seja desmanchado. Funciona no trauma. Não serve na hemorragia digestiva: no HALT-IT não reduziu morte e aumentou trombose e convulsão. Depois de 3 horas do trauma, o CRASH-2 mostrou aumento da morte por sangramento.', 'crash2',
          function (ctx) { return sim(ctx, 'trauma_recente') && sim(ctx, 'trauma_3h'); }),
        passo(4, 'txa_tempo', 'Trauma sem hora informada: perguntar se faz menos de 3 horas antes de pensar em tranexâmico.', 'O trauma foi há menos de 3 horas?', null, 'Antes de 3 horas protege; depois, no CRASH-2, aumentou a morte por sangramento.', 'crash2', function (ctx) { return sim(ctx, 'trauma_recente') && !respondida(ctx, 'trauma_3h'); }),
        passo(5, 'reverter', 'Em uso de anticoagulante: reverter com o que houver e avisar o hospital.', null, fixa('Varfarina: complexo protrombínico 25 a 50 UI/kg conforme o INR, com vitamina K 5 a 10 mg EV. Dabigatrana: idarucizumabe 5 g EV. Rivaroxabana ou apixabana: andexanet ou complexo protrombínico 25 a 50 UI/kg. Disponibilidade em unidade pequena: em geral não há.'),
          'Enquanto o remédio age, o coágulo não se forma em lugar nenhum.', 'etrauma2023', function (ctx) { return tem(ctx, 'anticoagulante'); }),
        passo(6, 'ectopica','Mulher em idade fértil com atraso menstrual: acionar a cirurgia e transferir. Teste de gravidez e ultrassom não podem atrasar.', 'Acionar a cirurgia e transferir já', null, 'A trompa rota sangra sem parar sozinha. O tratamento é cirúrgico, e metotrexato está contraindicado.', 'ufmg_ectopica', function (ctx) { return algum(ctx, ectopica); }),
        passo(7, 'digestiva', 'Hemorragia digestiva: dois acessos, jejum, omeprazol e, se houver cirrose, ceftriaxona e droga vasoativa esplâncnica.', 'Jejum, omeprazol; cirrose: ceftriaxona', fixa('Ceftriaxona 1 g EV ao dia na cirrose (Baveno VII). Alvo de hemoglobina: 7 g/dL, ou 7 a 8 na cirrose; o instável pode precisar de mais. Omeprazol e terlipressina: dose não confirmada nas fontes abertas.'),
          'No cirrótico, o antibiótico reduz mortalidade, e a droga esplâncnica reduz a pressão da varize. Tranexâmico não entra aqui.', 'baveno7', function (ctx) { return sim(ctx, 'melena_hematemese') || alterado(ctx, 'toque_retal'); }),
        transferir(8, 'Acionar a transferência agora, com aviso de hemorragia ativa, e seguir comprimindo durante o transporte.')
      ],
      seNaoResponder: [
        passo(1, 'fonte', 'Sem resposta: a fonte continua aberta. Reveja tórax, abdome, pelve, retroperitônio e coxas.', null, null, 'Soro não substitui hemostasia. Em choque mantido, o transporte não pode esperar exame.', 'etrauma2023'),
        passo(2, 'sangue', 'Transfundir se houver hemocomponente.', null, fixa('Hemácias para hemoglobina de 7 a 9 g/dL; plasma fresco junto, pelo menos 1 para cada 2 de hemácias; cálcio na transfusão maciça (cálcio iônico normal: 1,1 a 1,3 mmol/L).'), 'Soro repõe volume, não leva oxigênio nem coagula. Volume demais sem hemácias piora o sangramento.', 'etrauma2023')
      ].concat(noradrenalina(3, 'Só depois de volume suficiente e com a hemostasia em andamento: vasopressor em paciente seco fecha o vaso de um tecido que já está sem sangue. Serve de ponte até a cirurgia.',
        function (ctx) { return feito(ctx, 'volume'); })),
      evitar: [
        { texto: 'Encher de cristaloide até a pressão ficar "normal" antes de controlar o sangramento.', porque: 'Dilui os fatores, esfria e empurra para fora o coágulo que estava segurando.', fonte: 'etrauma2023' },
        { texto: 'Tranexâmico na hemorragia digestiva ou depois de 3 horas do trauma.', porque: 'No HALT-IT não reduziu morte e aumentou trombose e convulsão; no CRASH-2, depois de 3 horas aumentou a morte por sangramento.', fonte: 'haltit' },
        { texto: 'Aceitar hemoglobina normal como prova de que não há sangramento.', porque: 'No início perde-se sangue inteiro: a concentração só cai depois da diluição.', fonte: 'etrauma2023' },
        { texto: 'Pressão permissiva em trauma de crânio, em lesão medular ou, sem pensar duas vezes, no idoso hipertenso.', porque: 'O cérebro e a medula lesados dependem da pressão para receber sangue.', fonte: 'etrauma2023' }
      ],
      criteriosAlta: ['Sem alta da unidade com hemorragia ativa ou suspeita'],
      observacao: observar('Só até a transferência, sem interromper a compressão. ' + REAVALIAR, 'O ressangramento é silencioso: a pressão volta a cair antes de qualquer outro sinal.', 'etrauma2023'),
      transferirSe: ['Toda hemorragia com sinal de choque', 'Suspeita de gravidez ectópica rota', 'Suspeita de aneurisma roto', 'Hemorragia digestiva com instabilidade', 'Uso de anticoagulante sem antídoto disponível']
    },

    hipovolemico: {
      destino: 'observacao',
      destinoTexto: 'Tratar e reavaliar. Alta possível se a causa parou e a melhora se sustenta; transferir se o choque persistir.',
      passos: [
        melhorou('Passe para líquido por via oral, em pequenos goles, e observe a diurese.'),
        comVolume(passo(1, 'volume_dengue', 'Dengue com choque (grupo D): expansão rápida, em qualquer unidade, inclusive durante o transporte.', 'Dengue: 20 mL/kg em até 20 min', doseVolumeDengue,
          'O plasma vazou e o vaso está vazio. O volume repõe até o vazamento parar; passado do ponto, vai para o pulmão.', 'ms_dengue', function (ctx) { return agora(ctx) && dengueChoque(ctx); }), mlDengue),
        comVolume(passo(1, 'volume_dengue_c', 'Dengue com sinal de alarme (grupo C): volume na primeira hora e internação.', 'Dengue: 10 mL/kg na primeira hora', doseDengueC,
          'O vazamento já começou, mas a pressão ainda se mantém. Repor agora evita o choque.', 'ms_dengue', dengueAlarme), mlDengueC),
        passo(1, 'volume_queimado', 'Queimadura extensa: volume calculado pela área queimada.', 'Volume pela área queimada (Parkland)', doseQueimado,
          'A perda é de plasma, pela pele e para os tecidos. A conta é ponto de partida: quem ajusta é a diurese.', 'queimadura', function (ctx) { return tem(ctx, 'queimadura_extensa'); }),
        comVolume(passo(1, 'volume', 'Volume em etapas, reavaliando pulmão e jugular a cada uma.', curtaVolume, doseVolume,
          'Aqui o volume é o tratamento, não só o suporte: o vaso está vazio e o coração funciona. Quem para a etapa é o pulmão e a jugular.', 'esicm2014',
          function (ctx) { return instavel(ctx) && !dengueChoque(ctx) && !dengueAlarme(ctx) && !tem(ctx, 'queimadura_extensa'); }), mlVolume),
        passo(1, 'via_oral', 'Sem hipotensão nem má perfusão: hidratar por via oral, em pequenos goles, e reavaliar.', 'Hidratação por via oral e reavaliar', null,
          'O intestino absorve água e sal mesmo durante a diarreia. Volume EV só acrescenta punção e tempo de espera em quem consegue beber.', 'esicm2014', function (ctx) { return !algum(ctx, instavel) && !dengueChoque(ctx) && !dengueAlarme(ctx) && !tem(ctx, 'queimadura_extensa'); }),
        passo(2, 'causa', 'Parar a perda: antiemético, tratar a diarreia e suspender diurético e anti-hipertensivo por ora.', 'Parar a perda e suspender diurético', null, 'Enquanto a perda continua, cada etapa de volume apenas empata o jogo.', 'esicm2014'),
        passo(3, 'exames', 'Glicemia capilar e, se houver, sódio, potássio e creatinina. No vômito do idoso ou do diabético, fazer ECG.', 'Glicemia; ECG se vômito no idoso', null, 'Cetoacidose, hiponatremia e infarto inferior se escondem atrás de vômito e desidratação.', 'esicm2014'),
        passo(4, 'dengue', 'Na dengue: sem AAS e sem anti-inflamatório; hematócrito seriado e internação mínima de 48 h se houve choque ou sinal de alarme.', 'Dengue: sem AINE e sem AAS', null, 'Eles pioram o sangramento e o estômago. O plasma volta ao vaso depois, e é aí que o excesso de soro encharca o pulmão.', 'ms_dengue', function (ctx) { return sim(ctx, 'dengue_suspeita'); })
      ],
      seNaoResponder: [
        passo(1, 'rever', 'Não melhorou com as primeiras etapas: provavelmente não é só desidratação.', null, null, 'Procure sangramento escondido, sepse, crise adrenal e coração fraco. Reveja a jugular e o ultrassom.', 'esicm2025')
      ].concat(noradrenalina(2, 'Se a pressão não sobe com volume adequado, há outro mecanismo junto. O vasopressor ganha tempo até a transferência.', function () { return true; })),
      evitar: [
        { texto: 'Insistir em volume com jugular cheia ou crepitações.', porque: 'A partir daí o líquido vai para o pulmão, não para o vaso.', fonte: 'esicm2025' },
        { texto: 'Dar alta no mesmo dia depois de choque por dengue.', porque: 'O vazamento dura dias e piora quando a febre cai.', fonte: 'ms_dengue' }
      ],
      criteriosAlta: ALTA_PADRAO.concat(['Aceita líquido por via oral sem vomitar', 'Diurese retomada', 'Causa da perda controlada']),
      observacao: observar(function (ctx) {
        if (algum(ctx, dengueChoque) || algum(ctx, dengueAlarme)) { return 'Dengue com choque ou sinal de alarme: internação, mínimo de 48 h (Ministério da Saúde). Alta só com melhora clínica, 48 h estável, 24 h sem febre, hematócrito normal e estável por 24 h e plaquetas subindo.'; }
        if (!algum(ctx, instavel)) { return 'Sem hipotensão nem má perfusão: até beber sem vomitar. Tempo mínimo: não confirmado.'; }
        return 'Pelo menos 2 h depois da última etapa de volume, com PA, diurese e perfusão normais (prazo do app, não confirmado). ' + REAVALIAR;
      }, 'A desidratação volta se a causa continua; na dengue, o plasma segue vazando.', 'ms_dengue'),
      transferirSe: ['Choque que não reverte com as primeiras etapas', 'Dengue com choque ou sangramento grave', 'Queimadura extensa', 'Não consegue manter hidratação por via oral e a unidade não interna']
    },

    cardiogenico: {
      destino: 'transferencia',
      destinoTexto: 'Transferência para hemodinâmica ou UTI. Aqui: sustentar a pressão sem afogar o pulmão.',
      passos: [
        melhorou('Mantenha o oxigênio e a monitorização. A artéria continua precisando ser aberta.'),
        passo(1, 'ecg', 'ECG em até 10 min, com V4R se o supra for inferior. Monitor, oxigênio se SpO2 abaixo de 90% e acesso.', 'ECG em 10 min; V4R se supra inferior', null, 'O supra define o tratamento que salva: abrir a artéria. V4R muda tudo o que vem depois, porque o ventrículo direito depende de volume.', 'sbc2015'),
        passo(5, 'nitrato_nao', 'Com hipotensão: nada de nitrato, morfina ou diurético agora.', 'Sem nitrato, morfina ou diurético', null, 'Os três reduzem o sangue que chega ao coração. Num coração que já ejeta pouco, isso derruba a pressão de vez. No infarto do ventrículo direito, a queda é abrupta.', 'rvmi2022'),
        atropina(2),
        volumeVD(2),
        passo(2, 'sem_volume', 'Sinal de congestão: não dar volume. Oxigênio e, se houver, ventilação não invasiva.', 'Congesto: sem volume; considerar VNI', null, 'O líquido já está no pulmão. A pressão positiva empurra a água de volta e reduz o trabalho; use pressão baixa.', 'sbcic2021', function (ctx) { return agora(ctx) && freioVolume(ctx); })
      ].concat(noradrenalina(4, 'É o vasopressor de primeira escolha no choque cardiogênico. Alvo inicial de PAM de 65 mmHg: abaixo disso a própria coronária deixa de ser perfundida.',
        function (ctx) { return hipotensaoReal(ctx); }))
        .concat([
          passo(5, 'dobutamina', 'Dobutamina se a perfusão continua ruim com a pressão já corrigida.', null, doseDobuta, 'Ela aumenta a força de contração. Sozinha abre o vaso e derruba a pressão: vem depois da noradrenalina, nunca antes. Pode causar arritmia.', 'sbcic2021', function (ctx) { return agora(ctx) && bomba(ctx) === 'sim'; }),
          passo(5, 'dobutamina_sem_bomba', 'Sem bomba, não faça dobutamina: priorize a transferência.', null, null, 'A margem entre ajudar e causar arritmia é estreita demais para gotejamento.', 'sbcic2021', function (ctx) { return agora(ctx) && bomba(ctx) === 'nao'; }),
          extravasou(7),
          transferir(8, 'Acionar a transferência para hemodinâmica, avisando que há choque: a prioridade é máxima.')
        ], infarto(3)),
      seNaoResponder: [
        passo(1, 'rever', 'Sem resposta: reveja mecânica e ritmo. Sopro novo, tamponamento, embolia ou arritmia?', null, null, 'Ruptura de septo ou de músculo papilar, tamponamento e embolia se parecem com choque cardiogênico e têm tratamento próprio.', 'sbcic2021'),
        passo(2, 'vni', 'Suporte ventilatório se o esforço é grande, com cuidado na indução.', null, null, 'A intubação com sedação derruba a pressão de quem depende do tônus próprio. Corrija a pressão antes, se der.', 'sbcic2021')
      ],
      evitar: [
        { texto: 'Nitrato, morfina ou diurético com hipotensão, sobretudo no infarto de ventrículo direito.', porque: 'Reduzem o retorno de sangue ao coração, que é justamente o que mantém a pressão.', fonte: 'rvmi2022' },
        { texto: 'Volume generoso no choque cardiogênico de ventrículo esquerdo.', porque: 'A bomba já está cheia: o líquido vai para o pulmão.', fonte: 'esicm2025' },
        { texto: 'Dobutamina antes de corrigir a pressão.', porque: 'Ela abre o vaso e pode derrubar a pressão ainda mais.', fonte: 'sbcic2021' },
        { texto: 'Betabloqueador endovenoso no choque.', porque: 'A diretriz brasileira manda suspender o betabloqueador no choque cardiogênico.', fonte: 'sbcic2021' }
      ],
      criteriosAlta: ['Sem alta da unidade em choque cardiogênico'],
      observacao: observar('Só até a transferência, com monitor contínuo. ' + REAVALIAR, 'Arritmia e parada são frequentes nas primeiras horas: desfibrilador ao lado.', 'sbcic2021'),
      transferirSe: ['Todo choque cardiogênico', 'Supra de ST', 'Sopro novo com instabilidade', 'Necessidade de droga vasoativa']
    },

    arritmia: {
      destino: 'transferencia',
      destinoTexto: 'Reverter aqui o que der e transferir. O ritmo controlado não dispensa a investigação da causa.',
      passos: [
        melhorou('Ritmo e pressão recuperados: mantenha o monitor e procure a causa.'),
        passo(1, 'causa', 'Antes de tratar o ritmo: é causa ou resposta? Febre, dor, sangramento e desidratação aceleram o coração.', 'O ritmo é causa ou resposta?', null, 'Cardioverter uma taquicardia sinusal não resolve nada e tira do paciente a compensação que o mantém vivo. Onda P antes de cada QRS indica ritmo sinusal.', 'acls2025', function (ctx) { return !abaixo(ctx, 'fc', 60); }),
        passo(1, 'ecg', 'ECG de 12 derivações com V4R: infarto inferior, bloqueio ou onda T apiculada? Sem nitrato até ver.', 'ECG com V4R; sem nitrato até ver', null, 'A coronária direita irriga o nó sinusal, o nó atrioventricular e o ventrículo direito: um só entupimento dá pulso lento e pressão baixa. Potássio alto e remédio são as outras causas.', 'aclsBradi', function (ctx) { return abaixo(ctx, 'fc', 60); }),
        volumeVD(3),
        passo(3, 'antibiotico', 'Há sepse junto: antibiótico pelo foco agora. A arritmia pode ser consequência dela.', curtaAntibiotico, doseAntibiotico, 'A infecção irrita o átrio e baixa a pressão. Sem tratá-la, o ritmo volta.', 'hcuftm2026', sepse),
        passo(2, 'cardioversao', 'Taquiarritmia instável: cardioversão sincronizada, com sedação se der tempo.', 'Cardioversão sincronizada, sincronismo ligado', fixa('Energia inicial, bifásico: fibrilação ou flutter atrial 200 J; taquicardia de QRS estreito 100 J; taquicardia ventricular monomórfica 100 J. Polimórfica: choque não sincronizado, na carga máxima. Subir a energia no choque seguinte se falhar.'),
          'O choque no tempo certo do ciclo reorganiza o ritmo. Dado no momento errado, pode provocar fibrilação ventricular: confirme o sincronismo ligado.', 'aclsCardio', function (ctx) { return agora(ctx) && taquiInstavel(ctx); }),
        atropina(2),
        passo(5, 'marcapasso', 'Atropina não resolveu: marca-passo transcutâneo, se houver, com analgesia. Confirmar a captura pelo pulso, não pela tela.', 'Marca-passo transcutâneo, se houver', null,
          'O marca-passo substitui o comando elétrico.', 'aclsBradi', function (ctx) { return agora(ctx) && bradiInstavel(ctx); })
      ].concat(adrenalinaBradi(5, function (ctx) { return agora(ctx) && bradiInstavel(ctx); }), infarto(4), [
        transferir(8, 'Acionar a transferência com monitor e desfibrilador, levando o ECG do momento da arritmia.')
      ]),
      seNaoResponder: [
        passo(1, 'causas', 'Sem resposta: procure causa reversível. Potássio, infarto, intoxicação, hipóxia.', null, fixa('Na suspeita de hipercalemia, com onda T apiculada ou QRS largo: gluconato de cálcio 10%, 30 mL EV lento em 10 min, com ECG contínuo. Repetir se o ECG continuar alterado 5 a 10 min depois. Outro acesso, longe da ceftriaxona.'),
          'O cálcio estabiliza a membrana do coração por 30 a 60 min; não baixa o potássio. Infarto e intoxicação também mantêm a arritmia enquanto não forem tratados.', 'mhra2023'),
        passo(2, 'amiodarona', 'Pressão já recuperada e taquicardia ventricular que recorre: discutir antiarrítmico com o hospital.', null, fixa('Amiodarona 150 mg EV em 10 min, diluída só em SG 5%, repetindo se recorrer; depois 1 mg/min por 6 h. Não usar em hipotensão grave (cardioverter), bradicardia ou bloqueio; na gestante, só em exceção. Adenosina 6 mg em bolus rápido, com flush, depois 12 mg: só em ritmo regular e monomórfico, nunca na asma nem em QRS largo instável.'),
          'O antiarrítmico vem depois do choque elétrico, não no lugar dele: a amiodarona também baixa a pressão.', 'bula_amio', function (ctx) { return !instavel(ctx) && !abaixo(ctx, 'fc', 60); })
      ],
      evitar: [
        { texto: 'Cardioverter taquicardia sinusal.', porque: 'Ela é a resposta a febre, dor, hemorragia ou desidratação. Trate a causa.', fonte: 'acls2025' },
        { texto: 'Adenosina em taquicardia irregular ou polimórfica.', porque: 'Pode acelerar a resposta ventricular e degenerar o ritmo.', fonte: 'acls2025' },
        { texto: 'Esperar o antiarrítmico fazer efeito em paciente instável.', porque: 'A energia age em segundos; o remédio, em minutos que o paciente não tem.', fonte: 'acls2025' }
      ],
      criteriosAlta: ['Sem alta com arritmia instável ou causa não esclarecida'],
      observacao: observar('Monitor contínuo até a transferência. ' + REAVALIAR, 'A arritmia costuma recorrer, sobretudo se a causa continua.', 'acls2025'),
      transferirSe: ['Arritmia com instabilidade, mesmo revertida', 'Precisou de marca-passo ou de infusão', 'Bloqueio avançado', 'Suspeita de infarto ou de hipercalemia']
    },

    tep: {
      destino: 'transferencia',
      destinoTexto: 'Transferência urgente. Aqui: anticoagular se não houver sangramento, sustentar a pressão e não encharcar o ventrículo direito.',
      passos: [
        melhorou('O coágulo continua lá: a anticoagulação segue indicada, se não houver contraindicação.'),
        passo(1, 'oxigenio', 'Oxigênio se SpO2 abaixo de 90%, monitor, acesso e ECG.', 'Oxigênio, monitor, ECG', null, 'A hipoxemia aperta ainda mais o vaso pulmonar e piora o trabalho do ventrículo direito.', 'esc2019tep'),
        passo(2, 'ver_jugular', 'Antes de qualquer volume, examinar a jugular ou a veia cava.', 'Ver a jugular antes de dar volume', null, 'Jugular cheia: o ventrículo direito já está distendido e volume piora.', 'esc2019tep', function (ctx) { return agora(ctx) && !normal(ctx, 'jugulares') && !jugularCheia(ctx); }),
        comVolume(passo(2, 'volume', 'Volume com muita parcimônia: no máximo 500 mL, só com jugular sem turgência.', 'Até 500 mL no total: 250 mL e reavaliar', fixa('250 mL de SF 0,9% ou Ringer lactato e reavaliar; no máximo 500 mL no total, em 15 a 30 min. Metade por vez é escolha do app.'),
          'O ventrículo direito já está dilatado. Mais volume o estica, empurra o septo e deixa o esquerdo com menos espaço ainda: a pressão cai em vez de subir.', 'esc2019tep', function (ctx) { return agora(ctx) && normal(ctx, 'jugulares') && !pulmaoCongesto(ctx); }), 250)
      ].concat(noradrenalina(3, 'Sustenta a pressão e perfunde a própria parede do ventrículo direito, que é fina e sofre primeiro. Faixa da diretriz: 0,2 a 1,0 mcg/kg/min, acima do limite da veia periférica.',
        function (ctx) { return hipotensaoReal(ctx); }))
        .concat([
          passo(3, 'anticoagular_falta', 'Antes de anticoagular: afastar sangramento, dissecção e tamponamento.', 'Antes de anticoagular: ver o que falta', function (ctx) { return pendenciasAnticoagular(ctx, true); },
            'As três situações também dão dor, dispneia e hipotensão, e em todas a heparina agrava.', 'esc2019tep', function (ctx) { return !tem(ctx, 'anticoagulante') && !anticoagularTep(ctx); }),
          passo(3, 'anticoagulante_em_uso', 'Já usa anticoagulante: anotar nome e hora da última dose antes de aplicar qualquer outro, e discutir com a referência.', 'Já anticoagulado: nome e hora da dose', null,
            'Somar heparina a um anticoagulante ainda ativo multiplica o sangramento. E embolia em quem toma direito levanta outra hipótese.', 'bula_enoxa', function (ctx) { return tem(ctx, 'anticoagulante'); }),
          passo(3, 'anticoagular', 'Anticoagular já: sangramento, dissecção e tamponamento foram afastados.', 'Enoxaparina SC, dose de tratamento', doseEnoxa,
            'A heparina não desfaz o coágulo: impede que ele cresça enquanto o corpo o dissolve. A diretriz prefere heparina não fracionada no instável, porque pode ser desligada antes da trombólise; na unidade só há a subcutânea, e é melhor anticoagular do que não anticoagular. Registre a escolha e avise o hospital.', 'esc2019tep',
            anticoagularTep),
          passo(5, 'trombolise', 'Hipotensão que persiste: discutir trombólise com o hospital de referência antes de transferir.', 'Discutir trombólise com a referência', fixa('Alteplase 100 mg EV em 2 h; na instabilidade extrema, 0,6 mg/kg em 15 min, máximo 50 mg (não aprovado formalmente). Estreptoquinase 1,5 milhão de UI em 2 h. Contraindicações absolutas: AVC hemorrágico ou de causa desconhecida em qualquer época; AVC isquêmico há menos de 6 meses; tumor do sistema nervoso central; trauma grave, cirurgia ou trauma de crânio nas últimas 3 semanas; diátese hemorrágica; sangramento ativo.'),
            'Na embolia de alto risco, dissolver o coágulo é o tratamento. O risco de sangramento é alto: decisão compartilhada, nunca solitária.', 'esc2019tep', function (ctx) { return agora(ctx) && hipotensaoReal(ctx) && anticoagularTep(ctx) && !tem(ctx, 'cirurgia_recente'); }),
          transferir(6, 'Acionar a transferência urgente e avisar a suspeita, para que haja tomografia e trombólise prontas na chegada.')
        ]),
      seNaoResponder: [
        passo(1, 'rever', 'Sem resposta: reveja tamponamento, infarto de ventrículo direito e pneumotórax, que se parecem muito.', null, null, 'Todos cursam com jugular cheia e pulmão limpo, e têm tratamentos opostos.', 'esicm2025'),
        passo(2, 'parada', 'Se houver parada com suspeita forte: considerar trombólise e manter a reanimação por 60 a 90 min depois dela.', null, null, 'O coágulo leva tempo para se dissolver, e há sobrevida descrita com reanimação prolongada.', 'esc2019tep')
      ],
      evitar: [
        { texto: 'Volume generoso para "subir a pressão".', porque: 'Estica o ventrículo direito e reduz o débito. Mais de 500 mL costuma piorar.', fonte: 'esc2019tep' },
        { texto: 'Anticoagular sem antes pensar em dissecção de aorta ou sangramento ativo.', porque: 'As duas situações também causam dor torácica com hipotensão, e a heparina é desastrosa nelas.', fonte: 'esc2019tep' },
        { texto: 'Esperar o D-dímero ou a tomografia para tratar o instável.', porque: 'O D-dímero serve para afastar em paciente de baixa probabilidade, não para confirmar. Na unidade ele não existe.', fonte: 'esc2019tep' }
      ],
      criteriosAlta: ['Sem alta da unidade com suspeita de embolia e instabilidade'],
      observacao: observar('Até a transferência, com monitor e desfibrilador ao lado. ' + REAVALIAR, 'A parada por embolia costuma ser súbita, logo depois de uma piora da dispneia.', 'esc2019tep'),
      transferirSe: ['Toda suspeita com instabilidade', 'Necessidade de vasopressor', 'Candidato a trombólise', 'Sem condição de confirmar o diagnóstico']
    },

    tamponamento: {
      destino: 'transferencia',
      destinoTexto: 'Transferência imediata para drenagem. Aqui: ganhar tempo sem piorar o enchimento do coração.',
      passos: [
        melhorou('Só a drenagem resolve. Mantenha o transporte em andamento.'),
        comVolume(passo(1, 'volume', 'Volume pequeno como ponte, se a pressão está baixa.', '200 mL em 10 min, e reavaliar', fixa('100 a 200 mL de cristaloide em 10 min, reavaliando. O botão registra 200 mL. Volume maior não reverte o quadro e pode piorar.'),
          'Encher um pouco mais a veia ajuda o coração comprimido a receber algo. É empréstimo de minutos, não tratamento.', 'obstrutivo', agora), 200),
        passo(2, 'sentado', 'Manter o paciente sentado, calmo e sem esforço; oxigênio se a saturação está baixa.', 'Sentado, calmo, oxigênio se preciso', null, 'Esforço e agitação aumentam a demanda de um coração que já ejeta pouco.', 'tamponamento', agora),
        passo(3, 'vni_nao', 'Evitar ventilação com pressão positiva e PEEP alta enquanto não drenar.', 'Evitar pressão positiva antes de drenar', null, 'A pressão positiva aperta ainda mais as veias dentro do tórax: o pouco sangue que voltava deixa de voltar. Há parada descrita logo após a intubação.', 'obstrutivo', agora),
        passo(4, 'transferencia', 'Acionar a transferência agora, avisando que a suspeita é de tamponamento. Guarde o ultrassom.', 'Transferência imediata para drenagem', null, 'A pericardiocentese guiada por ultrassom é o tratamento. Na dissecção de aorta e na ruptura pós-infarto, o caminho é a cirurgia, e a punção não pode atrasá-la.', 'tamponamento')
      ],
      seNaoResponder: [
        passo(1, 'puncao', 'Parada iminente e transporte impossível: pericardiocentese guiada por ultrassom, pelo caminho mais próximo do maior acúmulo.', null, fixa('Via subxifoide ou apical, com ultrassom. Cateter tipo pigtail ou, na falta, cateter venoso central 7F. Não retirar mais de 1 L de uma vez.'),
          'Tirar pouco líquido já alivia muito a pressão. Procedimento de exceção para quem não tem como esperar.', 'tamponamento', function (ctx) { return alterado(ctx, 'us_derrame'); }),
        passo(1, 'confirmar_derrame', 'Antes de pensar em punção: ver o derrame no ultrassom, pela janela subxifoide.', null, null, 'Jugular cheia com bulhas abafadas também ocorre em embolia, enfisema e infarto direito. Agulha sem derrame visto perfura o coração.', 'tamponamento', function (ctx) { return !alterado(ctx, 'us_derrame'); })
      ],
      evitar: [
        { texto: 'Diurético ou vasodilatador.', porque: 'Reduzem o pouco enchimento que resta e podem causar parada.', fonte: 'tamponamento' },
        { texto: 'Intubar antes de drenar, se houver qualquer alternativa.', porque: 'A pressão positiva pode interromper de vez o retorno de sangue.', fonte: 'obstrutivo' }
      ],
      criteriosAlta: ['Sem alta da unidade com suspeita de tamponamento'],
      observacao: observar('Só até a transferência, com alguém ao lado e desfibrilador pronto. ' + REAVALIAR, 'A deterioração é súbita: o coração para de encher de uma vez.', 'tamponamento'),
      transferirSe: ['Toda suspeita de tamponamento']
    },

    pneumotorax_hipertensivo: {
      destino: 'transferencia',
      destinoTexto: 'Descomprimir agora, drenar em seguida e transferir com o dreno funcionando.',
      passos: [
        melhorou('Se já descomprimiu, o dreno ainda precisa ser colocado e o paciente, transferido.'),
        passo(1, 'confirmar_ar', 'Percutir agora, com a agulha na mão. Puncionar só se for timpânico, ou se o ultrassom mostrar deslizamento pleural ausente.', 'Percutir agora, com a agulha na mão', null, 'Murmúrio abolido também é hemotórax, derrame e intubação seletiva. A percussão leva segundos e evita uma punção errada.', 'atls_msd', function (ctx) { return !algum(ctx, arNaPleura); }),
        passo(1, 'descomprimir', 'Descompressão imediata com agulha, no lado sem murmúrio.', 'Agulha no 4º ou 5º espaço, axilar média', fixa('Cateter sobre agulha calibroso, 14 ou 16 G, no 4º ou 5º espaço intercostal, na linha axilar média, por cima da borda superior da costela de baixo. Alternativa: toracostomia digital.'),
          'A borda inferior de cada costela carrega vaso e nervo: passar rente à costela de baixo evita os dois. No adulto, a parede é mais fina na axila que na frente, e a agulha alcança a pleura com mais frequência.', 'atls_msd', pneumo),
        passo(2, 'dreno', 'Dreno de tórax em seguida, no 5º espaço, linha axilar média ou anterior.', 'Dreno em selo de água logo depois', null, 'A agulha apenas converte o pneumotórax hipertensivo em simples, e pode entupir ou sair. Quem mantém o pulmão aberto é o dreno.', 'atls_msd', function (ctx) { return algum(ctx, pneumo); }),
        passo(3, 'suporte', DEITAR + '. Radiografia só depois, para conferir.', DEITAR_CURTA, null, 'O diagnóstico é clínico. Esperar a radiografia de um paciente hipotenso é o erro clássico.', 'atls_msd', agora),
        transferir(4, 'Transferir com o dreno em selo de água, acompanhado e com o nível vigiado.')
      ],
      seNaoResponder: [
        passo(1, 'rever', 'Não melhorou: a agulha pode não ter alcançado a pleura, ou o diagnóstico é outro.', null, null, 'Em paciente obeso ou musculoso, o cateter pode ser curto. Reveja hemotórax maciço, tamponamento e intubação seletiva.', 'atls_msd')
      ],
      evitar: [
        { texto: 'Pedir radiografia antes de descomprimir o paciente instável.', porque: 'Cada minuto de mediastino deslocado é um minuto sem retorno venoso.', fonte: 'atls_msd' },
        { texto: 'Ventilar com pressão positiva sem descomprimir.', porque: 'Cada insuflação empurra mais ar para dentro da pleura.', fonte: 'atls_msd' }
      ],
      criteriosAlta: ['Sem alta da unidade com pneumotórax drenado'],
      observacao: observar('Até a transferência, conferindo o dreno e a ausculta. ' + REAVALIAR, 'O pneumotórax pode voltar a tensionar se o dreno obstruir ou sair.', 'atls_msd'),
      transferirSe: ['Todo pneumotórax hipertensivo', 'Todo paciente com dreno de tórax']
    },

    anafilatico: {
      destino: 'observacao',
      destinoTexto: 'Adrenalina IM agora e observação. Abra o capítulo de reação alérgica para a conduta completa.',
      passos: [
        melhorou('Observe pelo tempo do capítulo de reação alérgica: a reação pode voltar.'),
        passo(1, 'adrenalina_im', 'Adrenalina intramuscular na face anterolateral da coxa, sem esperar nada.', '0,5 mg IM = 0,5 mL, sem diluir', fixa('0,5 mg IM da ampola de 1 mg/mL, sem diluir, na coxa. Repetir em 5 min se não melhorar.'),
          'Ela fecha o vaso, fortalece o coração, abre o brônquio e freia o mastócito. É o único remédio que reverte o quadro, e a coxa absorve rápido. Nem betabloqueador nem cardiopatia a contraindicam aqui.', 'wao2020', agora),
        passo(2, 'deitar', 'Deitar com as pernas elevadas e não deixar levantar. Gestante: lado esquerdo.', 'Deitar, pernas elevadas; não levantar', null, 'Com o vaso aberto, ficar de pé esvazia o coração em segundos. Há mortes descritas ao sentar de repente.', 'wao2020', agora),
        comVolume(passo(3, 'volume', 'Dois acessos e volume rápido se há hipotensão.', curtaVolume, doseVolume, 'A adrenalina fecha o vaso, mas não devolve o plasma que vazou.', 'wao2020', agora), mlVolume),
        passo(4, 'capitulo', 'Abrir o capítulo de reação alérgica: lá estão a sequência completa, a observação e os documentos.', 'Abrir o capítulo de reação alérgica', null, 'Aquele capítulo acompanha reação bifásica, tempo de observação e receita de alta.', 'wao2020', agora)
      ],
      seNaoResponder: [
        passo(1, 'refrataria', 'Sem resposta a 2 doses IM: transferência e adrenalina em infusão, conforme o capítulo de reação alérgica.', null, null, 'Reação refratária precisa de monitorização contínua.', 'wao2020')
      ],
      evitar: [
        { texto: 'Trocar a adrenalina por anti-histamínico ou corticoide.', porque: 'Nenhum dos dois reverte choque ou obstrução de via aérea.', fonte: 'wao2020' }
      ],
      criteriosAlta: ['Ver o capítulo de reação alérgica'],
      observacao: observar('Ver o capítulo de reação alérgica: a base é de pelo menos 6 h, e 12 h se houve choque.', 'A reação pode voltar horas depois da melhora.', 'wao2020'),
      transferirSe: ['Sem resposta a 2 doses de adrenalina IM', 'Via aérea em risco', 'Necessidade de infusão']
    },

    neurogenico: {
      destino: 'transferencia',
      destinoTexto: 'Transferência para neurocirurgia ou trauma. Aqui: coluna imobilizada, sangramento afastado e pressão sustentada.',
      passos: [
        melhorou('Mantenha o alinhamento da coluna e o alvo de pressão até a chegada.'),
        passo(1, 'sangramento', 'Antes de tudo: afastar sangramento. FAST, tórax, pelve e coxas.', 'Primeiro afastar hemorragia', null, 'Hemorragia e lesão medular coexistem, e a medula lesada apaga a dor abdominal. Tratar como neurogênico um paciente que sangra é perder a chance de operar.', 'etrauma2023', agora),
        passo(2, 'coluna', 'Imobilizar e alinhar a coluna; mover em bloco.', 'Imobilizar e mover em bloco', null, 'Cada movimento pode ampliar a lesão da medula.', 'sci2024'),
        comVolume(passo(3, 'volume', 'Volume em etapas, sem exagero.', curtaVolume, doseVolume, 'O vaso está aberto, não vazio. Volume ajuda no começo, mas sozinho não resolve e pode encharcar.', 'sci2024', agora), mlVolume)
      ].concat(noradrenalina(4, 'Substitui o comando simpático que a lesão interrompeu. Na lesão medular aguda, a orientação é manter a PAM em pelo menos 75 a 80 mmHg, sem elevar acima de 90 a 95, por 3 a 7 dias: a medula precisa de pressão para ser perfundida.',
        function (ctx) { return hipotensaoReal(ctx); }))
        .concat([
          passo(5, 'atropina', 'Bradicardia sintomática: atropina.', null, fixa('Atropina 1 mg EV, repetindo a cada 3 a 5 min, até 3 mg (ACLS 2025).'), 'Sem o simpático, o vago manda sozinho e segura o coração.', 'aclsBradi', function (ctx) { return agora(ctx) && abaixo(ctx, 'fc', 50); }),
          extravasou(6),
          transferir(7, 'Transferir para serviço com neurocirurgia, mantendo o alvo de pressão durante o transporte.')
        ]),
      seNaoResponder: [
        passo(1, 'rever', 'Sem resposta: procure sangramento de novo, agora no retroperitônio e nas coxas.', null, null, 'O FAST não vê retroperitônio, e a fratura de fêmur ou de pelve esconde litros.', 'etrauma2023')
      ],
      evitar: [
        { texto: 'Assumir choque neurogênico sem afastar hemorragia.', porque: 'É o erro que mata no trauma: o paciente sangra enquanto se trata o vaso aberto.', fonte: 'etrauma2023' },
        { texto: 'Aceitar pressão baixa "porque é neurogênico".', porque: 'A medula lesada depende da pressão. O alvo aqui é mais alto que o habitual.', fonte: 'sci2024' }
      ],
      criteriosAlta: ['Sem alta da unidade com lesão medular suspeita'],
      observacao: observar('Até a transferência, com coluna imobilizada. ' + REAVALIAR, 'A bradicardia pode piorar nos primeiros dias, inclusive com assistolia em manobras como aspiração.', 'sci2024'),
      transferirSe: ['Toda suspeita de lesão medular', 'Necessidade de vasopressor']
    },

    adrenal: {
      destino: 'transferencia',
      destinoTexto: 'Hidrocortisona e volume aqui; transferência para ajuste e investigação. Com melhora rápida e causa clara, a internação local pode bastar.',
      passos: [
        melhorou('Mantenha a hidrocortisona no horário: suspender agora faz o quadro voltar.'),
        passo(1, 'hidrocortisona', 'Hidrocortisona agora, sem esperar exame. Colher cortisol antes só se não atrasar.', 'Hidrocortisona 100 mg EV ou IM agora', fixa('Hidrocortisona 100 mg EV ou IM. Depois, 200 mg em 24 h em infusão contínua, ou 50 mg EV ou IM a cada 6 h.'),
          'O cortisol é quem deixa o vaso responder à noradrenalina. Sem ele, a pressão não sobe com nada. Não há dano em dar a quem não tem a doença, e há dano enorme em atrasar.', 'endo2020'),
        comVolume(passo(2, 'volume', 'Volume rápido com SF 0,9%.', curtaVolume, function (ctx) {
          return freioVolume(ctx) ? doseVolume(ctx) : aliquota(ctx) + ' mL de SF 0,9% em 15 min, depois repor o déficit: 3 a 4 L em 24 h, começando com 1 L na primeira hora. Em cardiopata e renal, etapas de 250 mL e mais devagar (regra do app).';
        }, 'Falta também aldosterona: o rim perde sal e água junto. O soro fisiológico repõe os dois.', 'endo2020', agora), mlVolume),
        passo(3, 'glicemia', 'Glicemia capilar e correção se estiver baixa. Eletrólitos se houver.', 'Glicemia agora; corrigir se baixa', fixa('Glicemia abaixo de 70 mg/dL: glicose 50%, 50 a 100 mL EV em bolus, em veia calibrosa.'), 'Sem cortisol, o fígado produz menos glicose. Hipoglicemia, sódio baixo e potássio alto são a assinatura da crise.', 'msdHipo'),
        passo(4, 'gatilho', 'Tratar o gatilho: infecção, vômito, trauma ou cirurgia.', 'Tratar o gatilho da crise', null, 'O corpo precisava de mais cortisol por causa dele. Enquanto o gatilho durar, a dose maior continua.', 'endo2020'),
        passo(5, 'antibiotico', 'Gatilho infeccioso: antibiótico pelo foco agora.', curtaAntibiotico, doseAntibiotico, 'Infecção é o gatilho que mais mata na crise: trate as duas juntas.', 'hcuftm2026', infeccao)
      ],
      seNaoResponder: [
        passo(1, 'rever', 'Sem resposta: reveja sepse junto, que é o gatilho mais comum, e considere vasopressor.', null, null, 'Crise adrenal e sepse andam juntas, e cada uma mascara a outra.', 'endo2020')
      ].concat(noradrenalina(2, 'Ponte enquanto a hidrocortisona faz efeito, o que leva algumas horas.', function () { return true; })),
      evitar: [
        { texto: 'Esperar o cortisol para dar a hidrocortisona.', porque: 'O resultado demora e não muda a primeira dose. O atraso mata.', fonte: 'endo2020' },
        { texto: 'Suspender a hidrocortisona assim que a pressão melhorar.', porque: 'O quadro recidiva. A redução é gradual e combinada com o endocrinologista.', fonte: 'endo2020' }
      ],
      criteriosAlta: ALTA_PADRAO.concat(['Gatilho tratado', 'Recebeu plano escrito de dose em dia de doença e sabe quando triplicar']),
      observacao: observar('Pelo menos até completar a reposição inicial e a pressão se manter sem volume adicional. Prazo exato: não confirmado. ' + REAVALIAR, 'Enquanto o gatilho persiste, a crise pode voltar.', 'endo2020'),
      transferirSe: ['Choque que não responde à hidrocortisona e ao volume', 'Sódio ou glicose muito alterados', 'Gatilho que precisa de internação']
    },

    medicamentoso: {
      destino: 'observacao',
      destinoTexto: 'Observar e reavaliar. Remédio a mais em paciente bem perfundido: observação e, passado o efeito, casa. Transferir se houver pulso lento, má perfusão, consciência alterada ou hipotensão que não cede.',
      passos: [
        melhorou('Mantenha o remédio suspenso e observe até o efeito passar.'),
        passo(1, 'suspender', 'Suspender o remédio suspeito e anotar nome, dose e horário.', 'Suspender o remédio e anotar a dose', null, 'Enquanto ele circula, nada do que você fizer se sustenta. A meia-vida dá o tempo de observação.', 'aha2023tox'),
        comVolume(passo(2, 'volume', 'Hipotensão: volume em etapas, se não houver congestão.', curtaVolume, doseVolume, 'Com o vaso aberto pelo remédio, encher um pouco mais compensa até o efeito passar.', 'esicm2025', function (ctx) { return agora(ctx) && instavel(ctx); }), mlVolume),
        passo(2, 'monitorar', 'Sem repercussão: monitor, PA e FC repetidas e glicemia. Sem antídoto.', 'Monitor, PA e FC repetidas, glicemia', null, 'O pico do efeito pode vir horas depois, sobretudo com anlodipino e liberação lenta. Antídoto só com pulso lento, má perfusão ou consciência alterada.', 'aha2023tox', function (ctx) { return !algum(ctx, toxico) && !instavel(ctx); }),
        passo(3, 'ecg', 'ECG agora e repetir se surgir sintoma ou pulso lento.', 'ECG agora', null, 'Bloqueio, QRS largo e QT longo aparecem no traçado antes de o paciente sentir.', 'aha2023tox'),
        passo(3, 'calcio', 'Se foi bloqueador de cálcio: cálcio EV. Não é para betabloqueador.', 'Cálcio EV, só se bloqueador de cálcio', fixa('Gluconato de cálcio 6.000 mg EV (60 mL a 100 mg/mL) ou cloreto de cálcio 2.000 mg EV (20 mL a 100 mg/mL, de preferência em veia central), com ECG contínuo. Outro acesso, longe da ceftriaxona.'),
          'Com mais cálcio fora da célula, mais passa pelos canais que sobraram abertos.', 'aha2023tox', function (ctx) { return agora(ctx) && intoxCardiaca(ctx) && toxico(ctx); }),
        passo(4, 'glucagon', 'Se foi betabloqueador, com pulso lento ou hipotensão: glucagon, se houver.', 'Glucagon 2 a 10 mg EV, se houver', fixa('Glucagon 2 a 10 mg EV, seguido de 1 a 15 mg/h. Causa vômito: proteja a via aérea. Disponibilidade em unidade pequena: em geral não há.'),
          'Ele estimula o coração por um receptor próprio, que o betabloqueador não ocupa.', 'aha2023tox', function (ctx) { return agora(ctx) && intoxCardiaca(ctx) && toxico(ctx); }),
        passo(6, 'insulina', 'Insulina em dose alta: só com bomba, peso, glicemia de perto e orientação do CIATox.', null, function (ctx) {
          var p = peso(ctx);
          return p === null ? 'Informe o peso. Sem ele, não iniciar.' : 'Insulina regular ' + br(Math.min(p, 100), 0) + ' U EV em bolus (1 U/kg; teto do app: 100 U), depois 1 U/kg/h, até 10 U/kg/h. Glicose e potássio junto: dose não confirmada; definir com o CIATox antes de começar.';
        }, 'O coração envenenado passa a depender de glicose, e a insulina a põe para dentro. O risco é hipoglicemia e queda do potássio.', 'aha2023tox', function (ctx) { return agora(ctx) && intoxCardiaca(ctx) && toxico(ctx) && bomba(ctx) === 'sim'; }),
        passo(6, 'insulina_sem_bomba', 'Insulina em dose alta não deve ser feita sem bomba. Ligar para o CIATox e transferir.', null, null, 'Sem controle da velocidade, a hipoglicemia mata antes da intoxicação.', 'aha2023tox', function (ctx) { return agora(ctx) && intoxCardiaca(ctx) && toxico(ctx) && bomba(ctx) !== 'sim'; })
      ].concat(noradrenalina(5, 'Vasopressor para sustentar a pressão enquanto o remédio é eliminado.', function (ctx) { return hipotensaoReal(ctx) && feito(ctx, 'volume'); }))
        .concat([
          passo(6, 'naloxona', 'Sonolência com respiração lenta após opioide: naloxona.', null, fixa('Naloxona 0,2 a 2 mg EV, IO ou IM, repetindo a cada 2 a 3 min conforme a resposta respiratória.'), 'Ela desocupa o receptor do opioide. Titule pela respiração, não pela consciência: acordar demais traz abstinência e agitação.', 'aha2023tox', function (ctx) { return agora(ctx) && cerebro(ctx) && abaixo(ctx, 'fr', 12); }),
          passo(7, 'atropina_tox', 'Bradicardia sintomática: atropina, sabendo que ajuda pouco aqui.', null, fixa('Atropina 1 mg EV, repetindo a cada 3 a 5 min, até 3 mg.'), 'O bloqueio é no receptor do coração, não no vago: a resposta costuma ser fraca. Não atrase o cálcio e a insulina por causa dela.', 'aha2023tox', function (ctx) { return agora(ctx) && intoxCardiaca(ctx) && abaixo(ctx, 'fc', 50); })
        ]),
      seNaoResponder: [
        passo(1, 'rever', 'Sem resposta: reveja se o remédio é mesmo a causa, e procure infecção, sangramento e crise adrenal.', null, null, 'Hipotensão atribuída ao remédio pode ser a primeira manifestação de outra doença.', 'esicm2025')
      ],
      evitar: [
        { texto: 'Dar alta logo após a melhora se o remédio é de liberação lenta.', porque: 'A absorção continua por horas, e a piora chega em casa.', fonte: 'aha2023tox' },
        { texto: 'Tratar como sepse quem só tomou anti-hipertensivo a mais e está bem perfundido.', porque: 'Alarme desnecessário, antibiótico desnecessário e um diagnóstico a menos.', fonte: 'ssc2026' },
        { texto: 'Flumazenil para reverter benzodiazepínico em quem convulsiona ou usa cronicamente.', porque: 'Pode provocar convulsão e arritmia. Não tem papel na parada.', fonte: 'aha2023tox' }
      ],
      criteriosAlta: ALTA_PADRAO.concat(['Pressão estável sem volume adicional', 'Foi explicado qual remédio suspender e quando reavaliar a dose', 'Não é remédio de liberação lenta', 'Ingestão não intencional; se houve intenção, avaliação de saúde mental antes da alta']),
      observacao: observar(function (ctx) {
        if (algum(ctx, toxico)) { return 'Intoxicação com repercussão: monitor contínuo até a transferência, sem prazo de alta aqui.'; }
        if (intoxCardiaca(ctx)) { return 'Betabloqueador ou bloqueador de cálcio, sem repercussão: observar com monitor. O tempo depende do remédio: mais longo com anlodipino, sotalol e liberação lenta. Horas exatas: não confirmado; definir com o CIATox. ' + REAVALIAR; }
        return 'Pelo menos 4 a 6 h depois da última dose do remédio, com pressão estável e paciente em pé sem sintoma (prazo do app, não confirmado). Liberação lenta: mais tempo. ' + REAVALIAR;
      }, 'O efeito do remédio pode durar mais que a melhora inicial.', 'aha2023tox'),
      transferirSe: ['Intoxicação por betabloqueador ou bloqueador de cálcio com repercussão', 'Precisou de vasopressor', 'Consciência alterada', 'Ingestão intencional de dose grande', 'Remédio de liberação lenta com sintoma']
    },

    choque_a_esclarecer: {
      destino: 'transferencia',
      destinoTexto: 'Transferir: há choque sem mecanismo definido. O suporte e a investigação seguem enquanto a vaga é pedida.',
      passos: [
        melhorou('A causa ainda não apareceu: siga procurando antes de relaxar a vigilância.'),
        passo(1, 'suporte', DEITAR + '. Glicemia capilar já.', 'Monitor, 2 acessos, oxigênio, glicemia', null, 'O suporte é igual para todos os mecanismos e não atrapalha a investigação. A glicemia baixa imita tudo.', 'esicm2025'),
        passo(2, 'ecg', 'ECG já, sobretudo com FC de 150 ou mais ou abaixo de 50.', 'ECG já: ritmo, supra, V4R', null, 'Em um minuto ele mostra arritmia, infarto e sobrecarga direita, três causas em que volume às cegas pode piorar.', 'acls2025'),
        comVolume(passo(3, 'volume', 'Uma etapa de volume, com ausculta e jugular antes e depois.', curtaVolume, doseVolume, 'A resposta também é diagnóstico: melhorou, faltava volume; piorou a ausculta ou encheu a jugular, o problema é bomba ou obstrução.', 'esicm2014', agora), mlVolume),
        passo(4, 'completar', 'Completar as perguntas essenciais, a mão, a jugular e o ultrassom.', 'Mão, jugular, perguntas, ultrassom', null, 'Mão fria com jugular vazia: volume ou sangue. Mão fria com jugular cheia: bomba ou obstrução. Mão quente: vaso aberto.', 'esicm2025')
      ].concat(noradrenalina(5, 'Se a pressão continua baixa depois da primeira etapa, ou se há congestão, o vasopressor ganha tempo. Alvo inicial: PAM de 65 mmHg.',
        function (ctx) { return hipotensaoReal(ctx) && (feito(ctx, 'volume') || freioVolume(ctx)); }))
        .concat([
          extravasou(6),
          transferir(7, 'Acionar a transferência agora, dizendo "choque de causa a esclarecer" e o que já foi afastado.')
        ]),
      seNaoResponder: [
        passo(1, 'rever', 'Sem resposta: repasse o que mata em minutos. Pneumotórax, tamponamento, hemorragia oculta, embolia, infarto, anafilaxia, crise adrenal.', null, null, 'Choque que não responde ao suporte quase sempre tem uma causa que pede procedimento, cirurgia ou antídoto.', 'esicm2025')
      ],
      evitar: [
        { texto: 'Rotular de sepse sem febre, foco ou temperatura alterada.', porque: 'O rótulo encerra a busca e esconde sangramento, embolia e infarto.', fonte: 'ssc2026' },
        { texto: 'Repetir volume sem reavaliar.', porque: 'Se o problema for bomba ou obstrução, cada etapa piora.', fonte: 'esicm2025' }
      ],
      criteriosAlta: ['Sem alta da unidade enquanto a causa não for definida'],
      observacao: observar('Até a transferência ou até a causa ficar clara. ' + REAVALIAR, 'O mecanismo costuma aparecer na reavaliação.', 'esicm2025'),
      transferirSe: ['Choque confirmado', 'Pressão que não sobe com a primeira etapa', 'Precisou de vasopressor']
    },

    infeccao_sem_sepse: {
      destino: 'observacao',
      destinoTexto: 'Observar, definir o foco e reavaliar. Alta se o foco estiver claro, sem disfunção de órgão e com retorno garantido.',
      passos: [
        passo(1, 'foco', 'Definir o foco pela história e pelo exame.', 'Definir o foco da infecção', null, 'O foco escolhe o remédio, a via e o lugar do tratamento. Virose não precisa de antibiótico.', 'ssc2026'),
        passo(2, 'reavaliar', 'Repetir PA, FC, FR, SpO2, consciência e enchimento capilar antes de decidir.', 'Repetir vitais e perfusão', null, 'Sepse é um filme, não uma foto: o que separa as duas é a evolução.', 'ssc2026'),
        passo(3, 'tratar_foco', 'Tratar conforme o foco. O capítulo de cada foco ainda será feito: por ora, siga o protocolo da unidade.', 'Tratar o foco; capítulo ainda será feito', null, 'Este capítulo é de hipotensão: não traz esquema para infecção leve.', 'ssc2026'),
        passo(4, 'hidratar', 'Antitérmico, se incomodar, e líquido por via oral. Sem volume de 30 mL/kg.', 'Líquido por via oral; sem 30 mL/kg', null, 'Aquele volume é para quem tem má perfusão. Aqui o vaso está cheio e o excesso só atrapalha.', 'ssc2026')
      ],
      seNaoResponder: [
        passo(1, 'virou_sepse', 'Surgiu hipotensão, confusão, pouca urina, enchimento lento ou piora respiratória: é sepse. Antibiótico na primeira hora.', null, null, 'A disfunção de um órgão mostra que a infecção saiu do foco.', 'ssc2026')
      ],
      evitar: [
        { texto: 'Tratar como sepse só por febre e taquicardia.', porque: 'A febre sozinha acelera o coração. Sem disfunção, volume e internação automáticos trazem mais risco que benefício.', fonte: 'ssc2026' }
      ],
      criteriosAlta: ['Foco definido e tratável em casa', 'Pressão, consciência, urina, SpO2 e enchimento capilar normais', 'Aceita líquido e remédio por via oral', 'Menos de 65 anos, sem imunossupressão, cirrose ou gestação; fora disso, decisão individual', 'Sabe voltar se houver confusão, falta de ar, desmaio, pouca urina, manchas na pele ou febre que persiste', 'Retorno marcado (prazo: não confirmado)'],
      observacao: observar('Até definir o foco e repetir os sinais vitais. Tempo mínimo: não confirmado.', 'A piora costuma aparecer na segunda medida.', 'ssc2026'),
      transferirSe: ['Surgiu disfunção de órgão', 'Foco que precisa de cirurgia ou drenagem', 'Suspeita de meningite']
    },

    disseccao: {
      destino: 'transferencia',
      destinoTexto: 'Transferência urgente para hospital com tomografia e cirurgia cardiovascular. Sem antitrombótico até afastar.',
      passos: [
        melhorou('A aorta continua rasgada: a transferência segue urgente.'),
        passo(1, 'sem_antitrombotico', 'Não dar AAS, clopidogrel, heparina nem fibrinolítico, mesmo com supra de ST.', 'Sem AAS, heparina ou fibrinolítico', null, 'O rasgo pode fechar a coronária e desenhar um supra. Impedir a coagulação nessa hora aumenta o sangramento para o pericárdio e para o tórax.', 'aciDisseccao'),
        passo(2, 'dois_bracos', 'Medir pulso e pressão nos dois braços; usar o braço com a pressão maior. Monitor, 2 acessos, ECG, tipagem.', 'PA nos dois braços; usar a maior', null, 'Se o rasgo fecha a artéria de um braço, ali a pressão engana para baixo. Diferença entre os braços apoia o diagnóstico; ausência dela não exclui.', 'aciDisseccao'),
        passo(3, 'procurar_tamponamento', 'Hipotensão: procurar derrame pericárdico no ultrassom e sangue no tórax. Volume em etapa pequena, só para manter a consciência.', 'Hipotenso: ver derrame; volume pequeno', fixa('250 mL de cristaloide e reavaliar (tamanho da etapa: regra do app).'), 'Na dissecção, pressão baixa é ruptura ou tamponamento. Subir demais a pressão aumenta o vazamento.', 'msdDisseccao', function (ctx) { return agora(ctx) && hipotensaoReal(ctx); }),
        passo(3, 'pressao_alta', 'Sem hipotensão: combinar com o hospital o controle de dor, frequência e pressão antes do transporte.', 'Combinar alvo de PA e FC com o hospital', fixa('Alvos citados: PAS de 100 a 120 mmHg e FC de 60 a 80 bpm, com betabloqueador antes do vasodilatador. Doses: não confirmadas.'), 'Cada batimento forte empurra o rasgo adiante. Dor e pulso acelerado aumentam essa força.', 'aciDisseccao', function (ctx) { return sv(ctx, 'pas') !== null && !hipotensaoReal(ctx); }),
        passo(4, 'analgesia', 'Analgesia desde já.', 'Analgesia desde já', null, 'A dor acelera o coração e sobe a pressão. Remédio e dose: não confirmados nas fontes abertas; com hipotensão, cuidado com opioide.', 'goodacre2024'),
        transferir(5, 'Acionar a transferência dizendo "suspeita de dissecção de aorta": o destino precisa ter tomografia e cirurgia cardiovascular.')
      ],
      seNaoResponder: [
        passo(1, 'rever', 'Piora súbita: pensar em tamponamento, ruptura ou infarto pela própria dissecção.', null, null, 'São as formas de morrer da dissecção, e todas pedem cirurgia, não remédio.', 'msdDisseccao')
      ],
      evitar: [
        { texto: 'Tratar como infarto ou embolia antes de responder como a dor começou.', porque: 'O tratamento dos dois é o que agrava a dissecção.', fonte: 'aciDisseccao' },
        { texto: 'Descartar por radiografia de tórax ou pulsos normais.', porque: 'Os dois podem ser normais. Quem afasta é a tomografia.', fonte: 'msdDisseccao' }
      ],
      criteriosAlta: ['Sem alta da unidade enquanto houver suspeita'],
      observacao: observar('Só até a transferência, com monitor contínuo. ' + REAVALIAR, 'O rasgo pode avançar a qualquer momento.', 'msdDisseccao'),
      transferirSe: ['Toda suspeita de dissecção']
    },

    hipotensao_sem_choque: {
      destino: 'alta',
      destinoTexto: 'Alta com orientação, quando a pressão é a de sempre, não há sintoma e a perfusão está normal.',
      passos: [
        passo(1, 'confirmar', 'Confirmar que não é choque: enchimento capilar, consciência, diurese e estado geral normais.', 'Confirmar perfusão, consciência e diurese', null, 'Choque é falta de fluxo, não um número baixo. Com as três janelas limpas, o fluxo basta.', 'esicm2014'),
        passo(2, 'em_pe', 'Medir a pressão deitado e em pé, com 1 e 3 minutos.', 'Medir a pressão deitado e em pé', null, 'Queda de 20 mmHg na sistólica, 10 na diastólica, ou sistólica abaixo de 90 em até 3 min define hipotensão ortostática: ela tem causa, em geral remédio ou perda de volume.', 'esc2018'),
        passo(3, 'remedio', 'Rever os remédios de pressão e diuréticos com o paciente.', 'Rever remédios de pressão e diurético', null, 'Muita pressão baixa em idoso é dose que ficou grande demais depois que ele emagreceu, desidratou ou piorou do rim.', 'esicm2014'),
        passo(4, 'orientar', 'Orientar sinais de alarme por escrito e retorno.', 'Orientar sinais de alarme por escrito', null, 'A alta segura depende de o paciente saber o que não pode esperar: desmaio, confusão, dor no peito, falta de ar, sangramento, febre ou urina que some.', 'esicm2014')
      ],
      seNaoResponder: [
        passo(1, 'reavaliar', 'Surgiu sintoma ou sinal de má perfusão: reabra o raciocínio desde o começo.', null, null, 'Hemorragia no início e sepse no idoso começam exatamente assim.', 'esicm2014')
      ],
      evitar: [
        { texto: 'Internar ou pedir bateria de exames só pelo número da pressão.', porque: 'Sem sintoma e com perfusão normal, o rendimento é baixo e o paciente ocupa um leito de quem precisa.', fonte: 'esicm2014' },
        { texto: 'Dar soro de rotina para "subir a pressão".', porque: 'Não há volume faltando. Trate se houver causa.', fonte: 'esicm2025' },
        { texto: 'Aplicar esta hipótese a hipertenso que chegou com pressão "normal".', porque: 'Para quem vive com 160, uma sistólica de 115 pode ser hipotensão.', fonte: 'esicm2014' }
      ],
      criteriosAlta: ['Sem sintoma deitado e em pé', 'Enchimento capilar, consciência e diurese normais', 'Pressão compatível com a habitual', 'Sem febre, sangramento, dor torácica ou dispneia', 'Remédios revistos', 'Sabe quando voltar e tem como voltar'],
      observacao: observar(function (ctx) {
        return feito(ctx, 'volume') ? 'Recebeu volume: observar pelo menos 2 h e remedir a pressão em pé antes da alta (prazo do app, não confirmado).' : 'Sem tempo mínimo, se nada mudou durante a avaliação. Meça a pressão em pé antes de liberar.';
      }, 'O que garante a alta é a perfusão normal mantida, não o número.', 'esicm2014'),
      transferirSe: ['Surgiu qualquer sinal de má perfusão', 'Síncope sem explicação, com ECG alterado ou em esforço']
    }
  };

  // Alerta e raciocínio não são ação: sem botão "Feito" e fora do "Realizado" do SOAP.
  var SEM_ACAO = ['melhorou', 'informar_bomba', 'informar_bomba_adrenalina', 'causa', 'nitrato_nao', 'vni_nao', 'sem_antitrombotico', 'sem_volume', 'txa_tempo', 'antitrombotico_falta',
    'anticoagular_falta', 'anticoagulante_em_uso', 'anticoagulante_em_uso_iam', 'dobutamina_sem_bomba', 'insulina_sem_bomba', 'rever', 'fonte', 'dengue', 'capitulo', 'refrataria', 'ver_jugular',
    'confirmar_ar', 'confirmar_derrame', 'confirmar', 'parada', 'completar', 'virou_sepse', 'foco', 'tratar_foco'];
  Object.keys(CONDUTAS).forEach(function (h) {
    CONDUTAS[h].passos.concat(CONDUTAS[h].seNaoResponder).forEach(function (p) {
      if (SEM_ACAO.indexOf(p.id) >= 0) { p.acao = false; }
      if (p.id === 'adrenalina_im') { p.adrenalina = true; }
    });
  });

  // ---------- Montagem ----------
  RR.queixas['choque'] = {
    id: 'choque',
    sistema: 'Paciente grave',
    nome: 'Hipotensão ou má perfusão',
    visao: 'Grave e com tratamento de minutos: pneumotórax hipertensivo, tamponamento, anafilaxia, hemorragia (inclusive gravidez ectópica e aneurisma roto), arritmia instável, embolia pulmonar, infarto com choque, sepse, crise adrenal e intoxicação por betabloqueador ou bloqueador de cálcio. Comum: desidratação, dengue e anti-hipertensivo a mais. Também vai para casa: pressão sempre baixa, queda leve ao levantar e desmaio vasovagal já resolvido. Três perguntas, nesta ordem: está em choque ou só com a pressão baixa? Falta volume, falta bomba, o vaso está aberto ou há obstrução? O que não pode esperar?',

    tempos: [
      { id: 'minutos', rotulo: 'Minutos', porque: 'Só algumas coisas esvaziam o vaso ou travam o coração em minutos: alergia, ar na pleura, coágulo grande, arritmia, sangramento rápido e infarto.', efeitos: { anafilatico: 2, pneumotorax_hipertensivo: 2, tep: 2, arritmia: 2, hemorragico: 1, cardiogenico: 1, septico: -1, hipovolemico: -1 } },
      { id: 'horas', rotulo: 'Horas', porque: 'Tempo da infecção que avança, do sangramento mais lento, do remédio absorvido e do pericárdio que se enche.', efeitos: { septico: 2, hemorragico: 1, medicamentoso: 1, tamponamento: 1, adrenal: 1 } },
      { id: 'dias', rotulo: 'Dias', porque: 'Perda de água por vômito e diarreia, dengue, remédio acumulado e crise adrenal se instalam devagar. Pressão baixa de sempre também aparece aqui.', efeitos: { hipovolemico: 2, medicamentoso: 1, adrenal: 1, hipotensao_sem_choque: 1, pneumotorax_hipertensivo: -2, anafilatico: -3 } }
    ],

    hipoteses: HIPOTESES,
    contexto: CONTEXTO,
    perguntas: PERGUNTAS,
    exame: EXAME,
    sinais: sinais,
    criterios: CRITERIOS,
    redflags: REDFLAGS,
    condutas: CONDUTAS,
    destino: calcularDestino,
    // Sintomas que podem mudar com o tratamento; as demais perguntas são história.
    sintomasAtuais: ['sintoma_agora', 'dor_toracica', 'dispneia', 'dor_abdominal', 'dor_costas', 'vomito_diarreia', 'sangramento_visivel', 'diurese_baixa'],

    fontes: {
      aciDisseccao: { texto: 'Agency for Clinical Innovation (NSW, Austrália). Aortic dissection: afastar dissecção antes de antiagregante ou fibrinolítico; alvos de FC e PA', ano: 'não confirmado', url: 'https://aci.health.nsw.gov.au/networks/eci/clinical/tools/aortic-dissection' },
      msdDisseccao: { texto: 'Manual MSD, versão profissional: dissecção da aorta', ano: 'não confirmado', url: 'https://www.msdmanuals.com/pt-br/profissional/doen%C3%A7as-cardiovasculares/doen%C3%A7as-da-aorta-e-seus-ramos/dissec%C3%A7%C3%A3o-da-aorta' },
      goodacre2024: { texto: 'Goodacre S et al. Acute aortic syndrome. BMJ 386:e080870 (analgesia e PAS de 100 a 120 mmHg)', ano: 2024, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11422790' },
      enoxaIam: { texto: 'McMaster Textbook of Internal Medicine (Empendium), tabela de fibrinólise no infarto com supra: tetos de 100 mg e 75 mg nas 2 primeiras doses de enoxaparina', ano: 'não confirmado', url: 'https://empendium.com/mcmtextbook/table/B31.2.5-8.' },
      msdHipo: { texto: 'Manual MSD, versão profissional: hipoglicemia (glicose 50%, 50 a 100 mL EV)', ano: 'não confirmado', url: 'https://www.msdmanuals.com/pt/profissional/endocrinologia/diabetes-melito-e-hipoglicemia/hipoglicemia' },
      mhra2023: { texto: 'MHRA. Calcium gluconate: risk of underdosing in severe hyperkalaemia (30 mL a 10% em 10 min)', ano: 2023, url: 'https://www.gov.uk/drug-safety-update/calcium-chloride-calcium-gluconate-potential-risk-of-underdosing-with-calcium-gluconate-in-severe-hyperkalaemia' },
      einsteinMeningite: { texto: 'Hospital Israelita Albert Einstein. Pathway de meningite no adulto (ano de 2023 conforme a revisão de doses)', ano: 2023, url: 'https://medicalsuite.einstein.br/pratica-medica/Pathways/meningite.pdf' },
      bula_amio: { texto: 'Cloridrato de amiodarona 50 mg/mL injetável, Hipolabor, bula aprovada pela Anvisa em 06/06/2023; dose do ACLS 2025', ano: 2023, url: 'https://bula.gratis/pdfs/bula_1697124751753.pdf' },
      bula_klaricid: { texto: 'Klaricid IV (claritromicina), Abbott, bula do profissional', ano: 'não confirmado', url: 'https://dam.abbott.com/pt-br/documents/pdfs/nossas-bulas/k/BU-15-KLARICID-IV-Bula-Profissional-final.pdf' },
      bula_ceftriaxona: { texto: 'Ceftriaxona sódica, Eurofarma, bula do profissional (reprodução de 2019)', ano: 2019, url: 'https://drconsulta.com/conteudo/ceftriaxona-sodica-eurofarma-bula/' },
      ssc2026: { texto: 'Surviving Sepsis Campaign: International Guidelines for Management of Sepsis and Septic Shock 2026 (SCCM/ESICM; página de recomendações da SCCM)', ano: 2026, url: 'https://www.sccm.org/clinical-resources/guidelines/guidelines/surviving-sepsis-campaign-international-guidelines-for-management-of-sepsis-and-septic-shock-2026' },
      hcuftm2026: { texto: 'HC-UFTM/EBSERH. Manejo clínico gerenciado da sepse e do choque séptico no paciente adulto, versão 4 (critérios ILAS de disfunção; doses de antimicrobianos, noradrenalina e hidrocortisona)', ano: 2026, url: 'https://www.gov.br/hubrasil/pt-br/hospitais-universitarios/regiao-sudeste/hc-uftm/documentos/protocolos-assistenciais/prt-hc-uftm-uvs-004-manejo-clinico-gerenciado-da-sepse-e-do-choque-septico-no-paciente-adulto-versao-4.pdf' },
      hugd2025: { texto: 'HU-UFGD/EBSERH. Manejo da sepse em adultos, versão 2', ano: 2025, url: 'https://www.gov.br/hubrasil/pt-br/hospitais-universitarios/regiao-centro-oeste/hu-ufgd/acesso-a-informacao/pops-protocolos-e-processos/gad/prt-uvs-002-manejo-da-sepse-em-adultos-v-2.pdf' },
      esicm2025: { texto: 'ESICM guidelines on circulatory shock and hemodynamic monitoring', ano: 2025, url: 'https://pure.eur.nl/ws/files/215348682/ESICM_guidelines_on_circulatory_shock_and_hemodynamic_monitoring_2025.pdf' },
      esicm2014: { texto: 'Cecconi M et al. Consensus on circulatory shock and hemodynamic monitoring. Task force of the ESICM. Intensive Care Med 40:1795', ano: 2014, url: 'https://link.springer.com/article/10.1007/s00134-014-3525-z' },
      amib2026: { texto: 'AMIB Guidelines on circulatory shock: evaluation, monitoring, and hemodynamic assessment. Crit Care Sci 38:e20260005 (lido em resumo do Portal Afya; texto original não aberto)', ano: 2026, url: 'https://portal.afya.com.br/terapia-intensiva/amib-publica-diretrizes-para-avaliar-o-choque-circulatorio' },
      andromeda1: { texto: 'Hernández G et al. ANDROMEDA-SHOCK: effect of a resuscitation strategy targeting peripheral perfusion. JAMA 321:654', ano: 2019, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6439620' },
      andromeda2: { texto: 'ANDROMEDA-SHOCK-2: personalized hemodynamic resuscitation targeting capillary refill time in early septic shock. JAMA 334(22):1988 (resumo do Critical Care Reviews)', ano: 2025, url: 'https://criticalcarereviews.com/foundational-trials/andromeda-shock-2' },
      clovers: { texto: 'National Heart, Lung, and Blood Institute PETAL Network. Early restrictive or liberal fluid management for sepsis-induced hypotension (CLOVERS). N Engl J Med 388:499', ano: 2023, url: 'https://escholarship.org/content/qt60p4k9t9/qt60p4k9t9.pdf' },
      acls2025: { texto: 'American Heart Association. 2025 Guidelines, Part 9: Adult Advanced Life Support', ano: 2025, url: 'https://cpr.heart.org/en/resuscitation-science/cpr-and-ecc-guidelines/adult-advanced-life-support' },
      aclsBradi: { texto: 'AHA. Algoritmo ACLS de bradicardia no adulto (2025)', ano: 2025, url: 'https://cpr.heart.org/-/media/CPR-Files/CPR-Guidelines-Files/2025-Algorithms/Algorithm-ACLS-Bradycardia-250514.pdf' },
      aclsCardio: { texto: 'AHA. Algoritmo ACLS de cardioversão elétrica (2025), versão descritiva', ano: 2025, url: 'https://cpr.heart.org/-/media/CPR-Files/CPR-Guidelines-Files/2025-Accessible/Algorithm-ACLS-Electrical-Cardioversion-LngDscrp-250725-Ed.pdf' },
      aha2023tox: { texto: 'Lavonas EJ et al. 2023 AHA focused update on the management of patients with cardiac arrest or life-threatening toxicity due to poisoning. Circulation', ano: 2023, url: 'https://emcrit.org/wp-content/uploads/2023/11/lavonas-et-al-2023-2023-american-heart-association-focused-update-on-the-management-of-patients-with-cardiac-arrest-or.pdf' },
      esc2019tep: { texto: 'ESC/ERS. 2019 Guidelines for the diagnosis and management of acute pulmonary embolism', ano: 2019, url: 'https://core.ac.uk/download/401690785.pdf' },
      sbc2015: { texto: 'Sociedade Brasileira de Cardiologia. V Diretriz sobre tratamento do infarto agudo do miocárdio com supradesnível do segmento ST. Arq Bras Cardiol 105(2 supl 1)', ano: 2015, url: 'https://www.scielo.br/j/abc/a/VPF5J5cmYSyFFfM8Xfd7dkf/?lang=pt' },
      sbcic2021: { texto: 'Sociedade Brasileira de Cardiologia. Diretriz Brasileira de Insuficiência Cardíaca Crônica e Aguda', ano: 2021, url: 'https://www.scielo.br/j/abc/a/XkVKFb4838qXrXSYbmCYM3K/?lang=pt' },
      rvmi2022: { texto: 'Nägele MP, Flammer AJ. Heart failure after right ventricular myocardial infarction. Curr Heart Fail Rep', ano: 2022, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9653315' },
      etrauma2023: { texto: 'Rossaint R et al. The European guideline on management of major bleeding and coagulopathy following trauma, sixth edition. Crit Care 27:80', ano: 2023, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9977110/' },
      crash2: { texto: 'CRASH-2 collaborators. The importance of early treatment with tranexamic acid in bleeding trauma patients (análise exploratória por tempo). Lancet 377:1096', ano: 2011, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5282847' },
      crash3: { texto: 'CRASH-3 trial collaborators. Effects of tranexamic acid on death, disability and vascular events in patients with acute traumatic brain injury. Lancet 394:1713', ano: 2019, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6853170' },
      haltit: { texto: 'HALT-IT trial collaborators. Effects of a high-dose 24-h infusion of tranexamic acid on death and thromboembolic events in patients with acute gastrointestinal bleeding. Lancet 395:1927', ano: 2020, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7306161' },
      atls_msd: { texto: 'Manual MSD, versão profissional: pneumotórax hipertensivo (local da descompressão, calibre da agulha e dreno). ATLS 10ª edição não aberta nesta rodada', ano: 2026, url: 'https://www.msdmanuals.com/professional/injuries-poisoning/thoracic-trauma/tension-pneumothorax' },
      tamponamento: { texto: 'Ristić AD et al. Triage strategy for urgent management of cardiac tamponade: a position statement of the ESC Working Group on Myocardial and Pericardial Diseases (ano da publicação: a confirmar)', ano: 'a confirmar', url: 'https://scispace.com/pdf/triage-strategy-for-urgent-management-of-cardiac-tamponade-a-3xr6uw8fvy.pdf' },
      obstrutivo: { texto: 'Revisão sobre choque obstrutivo (PMC11266805): volume, ventilação com pressão positiva e sinais ecocardiográficos de tamponamento. Ano: não confirmado', ano: 'não confirmado', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11266805/' },
      wao2020: { texto: 'World Allergy Organization. Anaphylaxis guidance 2020 (Cardona V et al.)', ano: 2020, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7607509/' },
      endo2020: { texto: 'Society for Endocrinology. Guidance for the prevention and emergency management of adult patients with adrenal insufficiency (Clin Med 2020) e cartão de manejo da crise adrenal (ano do cartão não confirmado)', ano: 2020, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7385786' },
      sci2024: { texto: 'Diretriz sobre manejo hemodinâmico na lesão medular aguda: PAM de pelo menos 75 a 80 mmHg, sem elevar acima de 90 a 95, por 3 a 7 dias (PMC10964888). Ano: a confirmar', ano: 'a confirmar', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10964888' },
      ms_dengue: { texto: 'Ministério da Saúde. Fluxograma do manejo clínico da dengue (grupos C e D; volumes e critérios de choque)', ano: 'não confirmado', url: 'https://www.gov.br/saude/pt-br/composicao/svsa/coes/arboviroses/publicacoes/fluxograma-do-manejo-clinico-da-dengue.pdf' },
      queimadura: { texto: 'Fórmula de Parkland conforme Portal Afya (2026), que cita a Cartilha para tratamento de emergência das queimaduras, Ministério da Saúde, 2012 (cartilha não aberta nesta rodada)', ano: 2012, url: 'https://portal.afya.com.br/pediatria/avaliacao-e-manejo-inicial-de-queimaduras' },
      ufmg_ectopica: { texto: 'HC-UFMG/EBSERH. Protocolo 319: gestação ectópica (conduta cirúrgica na rotura; metotrexato contraindicado)', ano: 2022, url: 'https://www.gov.br/hubrasil/pt-br/hospitais-universitarios/regiao-sudeste/hc-ufmg/saude/protocolos-assistenciais-hc-ufmg-ebserh/PR_319_Gestacao_ectopica_V01.pdf' },
      nice156: { texto: 'NICE NG156. Abdominal aortic aneurysm: diagnosis and management (ultrassom à beira do leito, transferência e hipotensão permissiva). Ano: a confirmar', ano: 'a confirmar', url: 'https://www.nice.org.uk/guidance/ng156/resources/abdominal-aortic-aneurysm-diagnosis-and-management-pdf-66141843642565' },
      baveno7: { texto: 'Baveno VII consensus workshop: personalized care in portal hypertension (sangramento varicoso: ceftriaxona, alvo de hemoglobina, tranexâmico não recomendado)', ano: 2022, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11090185/' },
      acg2021: { texto: 'ACG Clinical Guideline: Upper Gastrointestinal and Ulcer Bleeding (transfusão restritiva, endoscopia em 24 h)', ano: 2021, url: 'https://docs.bvsalud.org/biblioref/2021/07/1281327/acg_clinical_guideline__upper_gastrointestinal_and14.pdf' },
      esc2018: { texto: 'ESC. Practical instructions for the 2018 guidelines on syncope (definição de hipotensão ortostática)', ano: 2018, url: 'https://flore.unifi.it/bitstream/2158/1146557/1/Practical%20instructions%20ESC%20guidelines%20on%20syncope.pdf' },
      ggc_nora: { texto: 'NHS Greater Glasgow and Clyde. Peripheral noradrenaline guideline (calibre, concentração de 16 mcg/mL, limite de 0,15 mcg/kg/min, 24 h, extravasamento). Ano: não confirmado', ano: 'não confirmado', url: 'https://www.rightdecisions.scot.nhs.uk/media/la2l5cfn/peripheral-noradrenaline-guideline.pdf' },
      ccjm2024: { texto: 'Cleveland Clinic Journal of Medicine 91(5):287. Peripheral administration of vasopressors (concentração, limite de 15 mcg/min, duração, vigilância do acesso)', ano: 2024, url: 'https://www.ccjm.org/content/91/5/287' },
      extravasamento: { texto: 'Revisão sobre manejo de extravasamento de vasopressores (PMC5977944): compressa morna, fentolamina 5 mg em 5 mL, nitroglicerina tópica. Ano: não confirmado', ano: 'não confirmado', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5977944' },
      bula_nora: { texto: 'Hemitartarato de norepinefrina 2 mg/mL, Hypofarma, bula do profissional (4 mg de base por ampola de 4 mL; diluição em SG 5%; veia calibrosa; fentolamina no extravasamento)', ano: 2021, url: 'https://www.bula.gratis/pdfs/bula_1697813236247.pdf' },
      bula_dobuta: { texto: 'Cloridrato de dobutamina, bula do profissional (ampola de 250 mg/20 mL; 2,5 a 20 mcg/kg/min; incompatível com bicarbonato; corrigir hipovolemia antes). Reprodução de 2019 da bula do Dobutrex', ano: 2019, url: 'https://drconsulta.com/conteudo/cloridrato-de-dobutamina-bula/' },
      bula_atropina: { texto: 'Atropi (sulfato de atropina 0,25 e 0,50 mg/mL), Blau, bula do profissional aprovada pela Anvisa em 17/03/2026', ano: 2026, url: 'https://blau.com/media/leaflet/6b53f393-c181-4f0c-853b-61b25b2dfeae-a0724369-7542-4a0d-b25a-6714046be2d5/Atropi_plPaHO0.pdf' },
      bula_enoxa: { texto: 'Versa (enoxaparina sódica), Eurofarma, bula do profissional aprovada pela Anvisa em 10/08/2026 (1 mg/kg a cada 12 h; ajuste para clearance abaixo de 30 mL/min)', ano: 2026, url: 'https://eurofarma.com.br/produtos/bulas/healthcare/pt/bula-versa.pdf' },
      rush2012: { texto: 'Perera P et al. The RUSH exam: rapid ultrasound in shock (janelas, veia cava, derrame pericárdico, aorta, deslizamento pleural, FAST, veias de membros inferiores)', ano: 2012, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3485910/' },
      shockindex2019: { texto: 'Koch E et al. Shock index in the emergency department: utility and limitations. Open Access Emerg Med 11:179', ano: 2019, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6698590' },
      triagem2021: { texto: 'National Guideline for the Field Triage of Injured Patients (PAS abaixo de 110 com 65 anos ou mais; FC maior que PAS)', ano: 2021, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9323557' },
      news2: { texto: 'Royal College of Physicians. NEWS2: limiares e gatilhos (5 a 6 resposta urgente; 7 ou mais, emergência; "pense em sepse" com 5 ou mais e infecção)', ano: 'não confirmado', url: 'https://www.rcp.ac.uk/media/2acdezkd/news2-chart-2_news-thresholds-and-triggers_0.pdf' },
      sbd2023: { texto: 'Sociedade Brasileira de Diabetes. Orientações sobre hipoglicemia para profissionais de saúde', ano: 2023, url: 'https://diabetes.org.br/wp-content/uploads/2023/09/Orientacoes_Hipoglicemia_SBD.pdf' },
      msd_choque: { texto: 'Manual MSD, versão profissional: choque (achados por tipo, jugulares, bolus de 250 a 500 mL com pressão direita alta)', ano: 2026, url: 'https://www.msdmanuals.com/professional/critical-care-medicine/shock-and-fluid-resuscitation/shock' }
    }
  };
})();
