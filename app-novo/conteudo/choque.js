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
    return !!(ctx && ctx.pac && ctx.pac.sexo === 'F') && !gestante(ctx) && (i === null || i <= 55);
  }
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
  // Regra do app: hipotensão com 1 janela alterada; ou, com pressão normal, 2 janelas, ou enchimento lento com livedo.
  function choque(ctx) {
    var n = janelas(ctx);
    return (hipotenso(ctx) && n >= 1) || n >= 2 || (alterado(ctx, 'perfusao') && alterado(ctx, 'livedo'));
  }
  // Pressão baixa habitual: só com tudo respondido e examinado. Limite de 80 mmHg: regra do app.
  var NEGADAS_HABITUAL = ['sintoma_agora', 'febre_infeccao', 'sangramento_visivel', 'melena_hematemese', 'trauma_recente', 'dor_toracica', 'dispneia', 'sincope', 'exposicao_alergeno', 'diurese_baixa'];
  function habitual(ctx) {
    var s = sv(ctx, 'pas'), f = sv(ctx, 'fc');
    return sim(ctx, 'pa_habitual_baixa') && s !== null && s >= 80 && f !== null && f <= 100 &&
      NEGADAS_HABITUAL.every(function (id) { return nao(ctx, id); }) && !sim(ctx, 'excesso_remedio') &&
      normal(ctx, 'perfusao') && normal(ctx, 'neurologico') && janelas(ctx) === 0;
  }
  function hipotensaoReal(ctx) { return hipotenso(ctx) && !habitual(ctx); }
  function instavel(ctx) { return hipotensaoReal(ctx) || choque(ctx); }

  // ---------- Perfis de mecanismo ----------
  function jugularCheia(ctx) { return alterado(ctx, 'jugulares'); }
  function congesto(ctx) { return jugularCheia(ctx) || alterado(ctx, 'ausculta_pulmonar') || alterado(ctx, 'us_pulmao'); }
  function vdInfarto(ctx) { return sim(ctx, 'v4r') || (sim(ctx, 'supra_inferior') && !nao(ctx, 'v4r')); }
  function remedioCardiaco(ctx) { return tem(ctx, 'betabloqueador') || tem(ctx, 'bloqueador_calcio'); }
  function ectopica(ctx) {
    var gravida = sim(ctx, 'atraso_menstrual') || (gestante(ctx) && !utero(ctx)) ||
      (gestante(ctx) && numero(ctx.pac.igSemanas) === null);
    return gravida && (alterado(ctx, 'us_abdome_fast') ||
      (sim(ctx, 'dor_abdominal') && (instavel(ctx) || sim(ctx, 'sincope') || acima(ctx, 'fc', 100))));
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
    return (alterado(ctx, 'murmurio_unilateral') || alterado(ctx, 'us_deslizamento')) && instavel(ctx) &&
      (jugularCheia(ctx) || sim(ctx, 'dispneia') || sim(ctx, 'trauma_recente'));
  }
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
    return instavel(ctx) && sintoma && !sim(ctx, 'febre_infeccao') && !sim(ctx, 'supra_st') &&
      (veia || alterado(ctx, 'us_vd') || (riscoTev(ctx) && jugularCheia(ctx) && normal(ctx, 'ausculta_pulmonar')));
  }
  function cardio(ctx) {
    return instavel(ctx) && (sim(ctx, 'supra_st') || alterado(ctx, 'us_coracao') ||
      (jugularCheia(ctx) && (alterado(ctx, 'ausculta_pulmonar') || tem(ctx, 'cardiopatia'))));
  }
  function outraCausaTaqui(ctx) {
    return sim(ctx, 'febre_infeccao') || fonteSangramento(ctx) || sim(ctx, 'vomito_diarreia') || sim(ctx, 'exposicao_alergeno');
  }
  // FC alta em quem tem febre ou perda de volume é, em geral, resposta e não causa.
  function taquiInstavel(ctx) {
    var f = sv(ctx, 'fc');
    return f !== null && f >= 150 && !sim(ctx, 'onda_p') && (nao(ctx, 'onda_p') || !outraCausaTaqui(ctx)) &&
      (instavel(ctx) || cerebro(ctx) || sim(ctx, 'dor_toracica') || alterado(ctx, 'ausculta_pulmonar'));
  }
  function intoxCardiaca(ctx) { return remedioCardiaco(ctx) && sim(ctx, 'excesso_remedio'); }
  function bradiInstavel(ctx) {
    return abaixo(ctx, 'fc', 50) && !intoxCardiaca(ctx) && !neurogenicoLimpo(ctx) &&
      (instavel(ctx) || cerebro(ctx) || sim(ctx, 'dor_toracica') || alterado(ctx, 'ausculta_pulmonar'));
  }
  function dengueChoque(ctx) {
    var pp = pressaoPulso(ctx);
    return sim(ctx, 'dengue_suspeita') && (instavel(ctx) || (pp !== null && pp < 20));
  }
  function perdaVolume(ctx) {
    return (sim(ctx, 'vomito_diarreia') || tem(ctx, 'queimadura_extensa')) && instavel(ctx) && !jugularCheia(ctx);
  }
  function sepse(ctx) {
    return sim(ctx, 'febre_infeccao') && (hipotensaoReal(ctx) || cerebro(ctx) || sim(ctx, 'diurese_baixa') ||
      (abaixo(ctx, 'spo2', 93) && sim(ctx, 'dispneia')) || choque(ctx));
  }
  function crise(ctx) {
    return (tem(ctx, 'corticoide_cronico') || tem(ctx, 'insuficiencia_adrenal')) && instavel(ctx) &&
      (sim(ctx, 'parou_corticoide') || sim(ctx, 'vomito_diarreia') || sim(ctx, 'febre_infeccao') || tem(ctx, 'cirurgia_recente') || sim(ctx, 'trauma_recente'));
  }
  // Excesso de remédio sem repercussão não entra aqui: fica na pontuação, sem faixa de gravidade.
  function toxico(ctx) {
    return sim(ctx, 'excesso_remedio') && !sim(ctx, 'febre_infeccao') &&
      (choque(ctx) || cerebro(ctx) || (intoxCardiaca(ctx) && (hipotenso(ctx) || abaixo(ctx, 'fc', 50))));
  }
  function anafilaxia(ctx) {
    return sim(ctx, 'exposicao_alergeno') && (hipotensaoReal(ctx) || alterado(ctx, 'sibilos'));
  }
  function tce(ctx) { return sim(ctx, 'trauma_cranio') || (sim(ctx, 'trauma_recente') && abaixo(ctx, 'glasgow', 9)); }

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
  function poucoVolume(ctx) { return tem(ctx, 'cardiopatia') || tem(ctx, 'drc') || congesto(ctx); }
  function aliquota(ctx) { return poucoVolume(ctx) ? 250 : 500; }
  function doseVolume(ctx) {
    if (congesto(ctx)) {
      return 'Há sinal de congestão: não fazer volume de rotina. Se a dúvida persistir, 250 mL uma única vez, com ausculta e jugular antes e depois.';
    }
    return aliquota(ctx) + ' mL de Ringer lactato ou SF 0,9% em 15 a 30 min. Depois de cada etapa: PA, enchimento capilar, ausculta e jugular. Só repetir se melhorou e o pulmão continua limpo.' +
      (poucoVolume(ctx) ? ' Etapa menor por cardiopatia ou doença renal (regra do app).' : '');
  }
  function curtaVolume(ctx) { return congesto(ctx) ? 'Congesto: sem volume de rotina' : aliquota(ctx) + ' mL em 15 a 30 min e reavaliar'; }
  function doseVolumeSepse(ctx) {
    var p = peso(ctx);
    var t = p === null ? 'Total de referência: 30 mL/kg nas primeiras 3 h.' + SEM_PESO
      : 'Total de referência: ' + br(Math.min(30 * p, 3000), 0) + ' mL nas primeiras 3 h (30 mL/kg; teto do app: 3.000 mL. Com IMC acima de 30, usar peso ajustado ou ideal).';
    return t + ' Fazer em etapas: ' + doseVolume(ctx);
  }
  function doseVolumeHemorragia(ctx) {
    if (tce(ctx)) { return '250 mL de SF 0,9% por vez (tamanho da etapa: regra do app), até PAM de 80 mmHg ou mais. Não usar Ringer lactato no TCE grave.'; }
    return '250 mL por vez (tamanho da etapa: regra do app), só até PAS de 80 a 90 mmHg. Se usar SF 0,9%, no máximo 1 a 1,5 L.' +
      (idoso(ctx) || tem(ctx, 'has') ? ' Idoso ou hipertenso tolera mal esse alvo: individualize pela consciência e pela perfusão. Número: não confirmado.' : '');
  }
  function doseVolumeDengue(ctx) {
    var p = peso(ctx);
    return (p === null ? 'SF 0,9% 20 mL/kg em até 20 min.' + SEM_PESO
      : 'SF 0,9% ' + br(Math.min(20 * p, 2000), 0) + ' mL em até 20 min (20 mL/kg; teto do app: 2.000 mL).') +
      ' Reavaliar e repetir até 3 vezes se preciso. Em cardiopata, renal crônico ou idoso, ajustar caso a caso.';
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
    var base = 'RÓTULO: NORADRENALINA 16 mcg/mL, SÓ COM BOMBA. 1 ampola de 4 mL (4 mg de noradrenalina base, 8 mg de hemitartarato) + 246 mL de SG 5% ou SF 0,9%. ';
    if (p === null) { return base + 'Sem peso: começar com 13 mL/h (cerca de 3,5 mcg/min).' + SEM_PESO; }
    var q = Math.min(p, 120), max = Math.min(0.15 * q, 15) * 3.75;
    return base + 'Para ' + br(p, 1) + ' kg: começar com ' + br(0.05 * q * 3.75, 1) + ' mL/h (0,05 mcg/kg/min) e subir a cada 5 a 10 min. Limite na veia periférica: ' + br(max, 1) +
      ' mL/h (0,15 mcg/kg/min, sem passar de 15 mcg/min).' + (p > 120 ? ' Conta feita com 120 kg.' : '');
  }
  // 4 mg em 1.000 mL = 4 mcg/mL. Equipo comum de 20 gotas/mL: gotas/min = mcg/min x 5.
  function doseNoraGotas(ctx) {
    var p = peso(ctx);
    var base = 'RÓTULO: NORADRENALINA 4 mcg/mL, GOTEJAMENTO. 1 ampola de 4 mL (4 mg de noradrenalina base) em 1.000 mL de SG 5%. Só em equipo comum, de 20 gotas/mL: a conta não serve para microgotas. ';
    var fim = ' A bula começa mais alto, com 2 a 3 mL/min (40 a 60 gotas/min), e mantém com 0,5 a 1 mL/min (10 a 20 gotas/min). Não passar de 75 gotas/min (15 mcg/min).';
    if (p === null) { return base + 'Sem peso: começar com cerca de 18 gotas/min (3,5 mcg/min).' + fim + SEM_PESO; }
    var q = Math.min(p, 120), mcg = 0.05 * q;
    return base + 'Para ' + br(p, 1) + ' kg: começar com cerca de ' + br(mcg * 5, 0) + ' gotas/min, ou ' + br(mcg * 15, 0) + ' mL/h (0,05 mcg/kg/min).' + fim;
  }
  // 250 mg em 250 mL = 1.000 mcg/mL. mL/h = mcg/kg/min x peso x 0,06.
  function doseDobuta(ctx) {
    var p = peso(ctx);
    var base = 'RÓTULO: DOBUTAMINA 1 mg/mL, SÓ COM BOMBA. 1 ampola de 20 mL (250 mg) + 230 mL de SF 0,9% ou SG 5%. ';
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
  function doseAntibiotico(ctx) {
    if (sim(ctx, 'alergia_betalactamico')) {
      return 'Alergia grave a betalactâmico: não usar ceftriaxona. Urinário: ciprofloxacino 400 mg EV. Abdominal: ciprofloxacino 400 mg EV + metronidazol 500 mg EV. Pulmonar, meníngeo, pele ou sem foco: esquema não confirmado; decidir já com o hospital de referência.';
    }
    var L = [], cef = 'ceftriaxona 2 g EV';
    if (sim(ctx, 'foco_meninge')) { L.push('Meníngeo: ' + cef + ', repetir a cada 12 h'); }
    if (sim(ctx, 'foco_pulmao')) { L.push('Pulmonar: ' + cef + ' + claritromicina 500 mg EV'); }
    if (sim(ctx, 'foco_urina')) { L.push('Urinário: ' + cef); }
    if (sim(ctx, 'dor_abdominal')) { L.push('Abdominal: ' + cef + ' + metronidazol 500 mg EV'); }
    if (sim(ctx, 'foco_pele')) { L.push('Pele: oxacilina 2 g EV; com necrose, trocar por ' + cef + ' + clindamicina 600 mg EV'); }
    if (!L.length) {
      return 'Sem foco definido: ' + cef + ' (escolha do app para unidade pequena, a confirmar). O protocolo do HC-UFTM 2026 usa cefepime 2 g EV + metronidazol 500 mg EV.';
    }
    return L.join('. ') + '. Se há mais de um foco, a ceftriaxona é feita uma vez só. Ressalva: a primeira dose não espera a creatinina.';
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
  function extravasou(ordem) {
    return passo(ordem, 'extravasamento', 'Dor, palidez ou inchaço no acesso da noradrenalina: parar ali, passar para o segundo acesso, aspirar 3 a 5 mL pela cânula, retirar, aquecer e elevar o membro.', null,
      fixa('Se houver fentolamina: 5 mg em 5 mL de SF 0,9%, em injeções de 0,5 a 1 mL em 5 pontos ao redor. Disponibilidade local: não confirmada.'),
      'A noradrenalina fora da veia fecha os vasos da pele e pode causar necrose. Calor abre o vaso; gelo piora.', 'extravasamento', vasoativo);
  }
  function melhorou(texto) {
    return passo(1, 'melhorou', 'Melhorou: não repetir volume nem droga. ' + texto, 'Melhorou: não repetir; seguir vigiando', null, 'Pressão, pele e consciência voltaram. O que já foi corrigido não precisa de nova dose; a causa ainda precisa de tratamento.', 'esicm2025', resolvido);
  }
  function transferir(ordem, texto, curta) {
    return passo(ordem, 'transferencia', texto, curta || 'Acionar a transferência já', null, 'O que você faz agora sustenta a circulação. Quem resolve a causa é o hospital, e o tempo até lá conta.', 'esicm2025');
  }
  var DEITAR = 'Deitar, monitorizar, 2 acessos calibrosos e oxigênio se SpO2 abaixo de 90%';
  var DEITAR_CURTA = 'Deitar, monitor, 2 acessos, oxigênio';

  // ---------- Destino: fonte única ----------
  var GRAVES_SIM = ['febre_infeccao', 'sangramento_visivel', 'melena_hematemese', 'trauma_recente', 'dor_toracica', 'dispneia', 'dor_abdominal', 'exposicao_alergeno', 'excesso_remedio', 'atraso_menstrual', 'diurese_baixa', 'sintoma_agora'];
  function faltaParaAlta(ctx) {
    var f = ['pas', 'pad', 'fc', 'fr', 'spo2', 'tax'].filter(function (k) { return sv(ctx, k) === null; });
    var p = ['sintoma_agora', 'febre_infeccao', 'sangramento_visivel', 'melena_hematemese', 'trauma_recente', 'dor_toracica', 'dispneia', 'dor_abdominal', 'sincope', 'exposicao_alergeno', 'diurese_baixa'];
    if (fertil(ctx)) { p.push('atraso_menstrual'); }
    if (temAntiHipertensivo(ctx)) { p.push('excesso_remedio'); }
    p.forEach(function (k) { if (!sim(ctx, k) && !nao(ctx, k)) { f.push(k); } });
    ['estado_geral', 'perfusao', 'neurologico', 'pa_em_pe'].forEach(function (k) { if (!normal(ctx, k) && !alterado(ctx, k)) { f.push(k); } });
    if (sim(ctx, 'sincope') && sv(ctx, 'hgt') === null) { f.push('hgt'); }
    return f;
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
      return saida('a_definir', sv(ctx, 'pas') === null ? 'Destino a definir: falta medir a pressão.' : 'Destino a definir: ainda não há hipótese principal.');
    }
    if (idHip === 'hipotensao_sem_choque') {
      if (houveChoque) { return saida('transferencia', 'Há sinais de choque: reveja a hipótese e acione a transferência.'); }
      GRAVES_SIM.forEach(function (k) {
        if (algum(ctx, function (m) { return sim(m, k); })) { motivos.push('Resposta positiva que precisa de explicação: ' + nomePergunta(k)); }
      });
      if (sim(ctx, 'sincope') && !sim(ctx, 'prodromo_vagal')) { motivos.push('Síncope sem gatilho vagal claro.'); }
      if (alterado(ctx, 'pa_em_pe')) { motivos.push('A pressão ainda cai em pé.'); }
      if (alterado(ctx, 'estado_geral')) { motivos.push('Estado geral comprometido.'); }
      if (volume) { motivos.push('Recebeu volume: confirmar que a melhora se mantém.'); }
      if (houvePA || motivos.length) { return saida('observacao', 'Observar: há um dado que impede a alta agora. Tempo mínimo: não confirmado; reavaliar até esclarecer.'); }
      if (faltam.length) { return saida('a_definir', 'Destino a definir: a alta depende dos dados que faltam.'); }
      return saida('alta', c.destinoTexto);
    }
    if (idHip === 'anafilatico') { return saida('observacao', c.destinoTexto); }
    if (idHip === 'hipovolemico' || idHip === 'medicamentoso') {
      if (idHip === 'medicamentoso' && algum(ctx, toxico)) { return saida('transferencia', 'Transferir: intoxicação com repercussão. A piora pode vir horas depois, sobretudo com remédio de liberação lenta.'); }
      if (idHip === 'hipovolemico' && (algum(ctx, dengueChoque) || (tem(ctx, 'queimadura_extensa') && houvePA))) { return saida('transferencia', 'Transferir: o plasma continua vazando por horas, mesmo depois de a pressão subir.'); }
      if (houveChoque && !resolvido(ctx)) { return saida('transferencia', 'Transferir: o choque não reverteu com o tratamento inicial.'); }
      if (sv(ctx, 'pas') === null) { return saida('a_definir', 'Destino a definir: falta medir a pressão.'); }
      return saida('observacao', c.destinoTexto);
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
    ctxItem('has', 'comorbidade', 'Hipertensão', 'Os vasos do cérebro e do rim se acostumaram com pressão alta. PAS de 110 pode ser hipotensão para quem vive com 160. Informe a pressão habitual.'),
    ctxItem('diabetes', 'comorbidade', 'Diabetes', 'Neuropatia pode apagar a dor do infarto e a taquicardia. Cetoacidose desidrata: meça a glicemia.', { septico: 1, cardiogenico: 1, hipovolemico: 1 }),
    ctxItem('drc', 'comorbidade', 'Doença renal crônica', 'O rim não elimina o excesso de volume nem os remédios. Pense em hipercalemia na bradicardia e em tamponamento no dialítico.', { arritmia: 1, tamponamento: 1, medicamentoso: 1 }),
    ctxItem('hepatopatia', 'comorbidade', 'Cirrose ou hepatopatia', 'O cirrótico já vive com pressão mais baixa. Sangra de varizes e infecta a ascite com facilidade.', { hemorragico: 2, septico: 1 }),
    ctxItem('imunossupressao', 'comorbidade', 'Imunossupressão', 'Sem defesa, a infecção avança com pouca febre e pouco sinal local.', { septico: 2 }),
    ctxItem('insuficiencia_adrenal', 'comorbidade', 'Insuficiência adrenal conhecida', 'Não produz cortisol. Vômito, infecção ou trauma bastam para a crise.', { adrenal: 3 }),
    ctxItem('cancer_ativo', 'comorbidade', 'Câncer ativo', 'Aumenta a coagulação, invade o pericárdio e reduz a defesa.', { tep: 2, tamponamento: 1, septico: 1 }),
    ctxItem('corticoide_cronico', 'remedio', 'Corticoide há 4 semanas ou mais (prednisona 5 mg/dia ou mais)', 'A suprarrenal adormece com o remédio e não responde ao estresse. Corticoide inalado em dose alta também conta.', { adrenal: 2, septico: 1 }),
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
  function comFebre(ctx) { return sim(ctx, 'febre_infeccao'); }
  function comTrauma(ctx) { return sim(ctx, 'trauma_recente'); }
  var PERGUNTAS = [
    pergunta('sintoma_agora', 'Está com mal-estar ou tontura agora, deitado?', true,
      'Deitado, o cérebro fica na altura do coração e recebe sangue com facilidade. Sintoma mesmo assim sugere fluxo insuficiente.',
      ['A pressão baixa está tendo consequência. Veja enchimento capilar e consciência já.', { hipotensao_sem_choque: -3, septico: 1, hemorragico: 1 }, 'Sintomático em decúbito.'],
      ['Pesa a favor de pressão baixa sem choque, se a perfusão estiver normal.', { hipotensao_sem_choque: 2 }, 'Sem mal-estar em decúbito.']),
    pergunta('exposicao_alergeno', 'Piorou em minutos após remédio, alimento ou picada?', true,
      'Só a alergia esvazia o vaso em minutos sem sangrar. É a causa com tratamento mais rápido: adrenalina IM.',
      ['Hipotensão agora é anafilaxia: adrenalina IM e abra o capítulo de reação alérgica.', { anafilatico: 3, hipotensao_sem_choque: -1 }, 'Piora em minutos após exposição a possível alérgeno.'],
      ['Anafilaxia pouco provável.', { anafilatico: -3 }, 'Nega exposição a alérgeno antes do quadro.']),
    pergunta('febre_infeccao', 'Tem febre ou sinal de infecção?', true,
      'A infecção é a causa mais comum de vaso aberto. Febre pode faltar no idoso, no imunossuprimido e em quem tomou antitérmico.',
      ['Com hipotensão, confusão ou pouca urina, é sepse. Procure o foco nas próximas perguntas.', { septico: 3, hipotensao_sem_choque: -2, cardiogenico: -1, tep: -1 }, 'Refere quadro infeccioso.'],
      ['Desce sepse, mas não exclui no idoso.', { septico: -2 }, 'Nega febre e sintomas infecciosos.']),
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
    pergunta('supra_st', 'O ECG mostra supra de ST?', true,
      'O supra indica artéria coronária fechada. O músculo parou de contrair, e abrir a artéria é o tratamento do choque.',
      ['Choque cardiogênico por infarto até prova em contrário. Transferir para hemodinâmica.', { cardiogenico: 3, tep: -1, septico: -1 }, 'ECG com supradesnivelamento de ST.'],
      ['Não exclui infarto. Olhar também ritmo, sobrecarga direita e onda T apiculada.', { cardiogenico: -1 }, 'ECG sem supradesnivelamento de ST.'],
      function (ctx) { return sim(ctx, 'dor_toracica') || alterado(ctx, 'us_coracao') || (tem(ctx, 'cardiopatia') && instavel(ctx)); }),
    pergunta('supra_inferior', 'O supra está em DII, DIII e aVF?', true,
      'A coronária direita irriga a parede inferior e, muitas vezes, o ventrículo direito e o nó que comanda o ritmo.',
      ['Fazer V4R. Até lá, sem nitrato e sem morfina.', { cardiogenico: 1 }, 'Supradesnivelamento em parede inferior.'],
      ['Ventrículo direito pouco provável.', {}, 'Supradesnivelamento fora da parede inferior.'], function (ctx) { return sim(ctx, 'supra_st'); }),
    pergunta('v4r', 'V4R tem supra de 1 mm ou mais?', true,
      'V4R olha direto para o ventrículo direito. Coloque o eletrodo de V4 no mesmo ponto, do lado direito.',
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
    pergunta('imobilizacao', 'Ficou acamado ou imobilizado nas últimas 4 semanas?', false,
      'Panturrilha parada é bomba parada: o sangue estagna na veia e coagula. O prazo de 4 semanas é aproximado.',
      ['Sobe embolia. Compare as pernas.', { tep: 2 }, 'Imobilização recente.'],
      ['Um fator de risco a menos.', {}, 'Nega imobilização recente.'],
      function (ctx) { return sim(ctx, 'dispneia') || sim(ctx, 'dor_toracica') || sim(ctx, 'sincope'); }),
    pergunta('dor_abdominal', 'Tem dor abdominal?', true,
      'Sangue livre, víscera perfurada e aneurisma doem no abdome antes de derrubar a pressão.',
      ['Palpe à procura de defesa e de massa que pulsa. Mulher em idade fértil: teste de gravidez.', { hemorragico: 1, septico: 1, hipotensao_sem_choque: -1 }, 'Refere dor abdominal.'],
      ['Desce causa abdominal. Lesão medular e idade avançada podem esconder a dor.', {}, 'Nega dor abdominal.']),
    pergunta('dor_costas', 'A dor começou de repente nas costas ou no flanco?', true,
      'A aorta fica atrás do peritônio. Quando rompe, o sangue descola os tecidos das costas; parece cólica renal.',
      ['Pensar em aneurisma roto. Ultrassom de aorta se houver; transferir sem esperar tomografia.', { hemorragico: 2 }, 'Dor súbita em região dorsal.'],
      ['Desce aneurisma, sem excluir.', {}, 'Sem dor súbita em região dorsal.'],
      function (ctx) { var i = idade(ctx); return (i === null || i >= 50) && (sim(ctx, 'dor_abdominal') || sim(ctx, 'sincope')); }),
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
    pergunta('diurese_baixa', 'Urinou pouco ou nada nas últimas 6 horas?', true,
      'O rim é o primeiro a perder fluxo. Pouca urina avisa antes da pressão. O prazo de 6 horas é prático; o corte formal é abaixo de 0,5 mL/kg/h.',
      ['Uma das três janelas do choque está alterada. Diurético e retenção urinária confundem.', { hipotensao_sem_choque: -3, septico: 1, hipovolemico: 1 }, 'Diurese reduzida.'],
      ['Rim ainda recebe fluxo.', { hipotensao_sem_choque: 1 }, 'Diurese preservada.']),
    pergunta('parou_corticoide', 'Parou ou esqueceu o corticoide nos últimos dias?', true,
      'Sem o comprimido e com a suprarrenal adormecida, falta o hormônio que mantém o vaso firme.',
      ['Com hipotensão, hidrocortisona agora. Não esperar exame.', { adrenal: 3 }, 'Interrupção recente do corticoide.'],
      ['Ainda pode ser crise adrenal se há infecção ou vômito: o corpo pede mais do que a dose habitual.', {}, 'Uso regular do corticoide.'],
      function (ctx) { return tem(ctx, 'corticoide_cronico') || tem(ctx, 'insuficiencia_adrenal'); }),
    pergunta('excesso_remedio', 'Tomou remédio a mais, trocou ou começou algum?', true,
      'Remédio de pressão, para o coração ou para dormir pode explicar tudo. Pergunte com calma se foi intencional.',
      ['Nome, dose e hora. Bem perfundido: observar. Pulso lento ou sonolento: intoxicação.', { medicamentoso: 3, septico: -1 }, 'Excesso ou mudança recente de medicação.'],
      ['Desce causa medicamentosa. Rim pior ou desidratação ainda podem acumular o remédio de sempre.', { medicamentoso: -2 }, 'Nega excesso ou mudança de medicação.'],
      function (ctx) { return temAntiHipertensivo(ctx) || abaixo(ctx, 'fc', 60) || cerebro(ctx); }),
    pergunta('foco_pulmao', 'Tem tosse com secreção?', true, 'O pulmão é foco frequente de sepse, e define o antibiótico.',
      ['Foco pulmonar provável.', { septico: 1 }, 'Tosse produtiva.'], ['Procure outro foco.', {}, 'Nega tosse produtiva.'], comFebre),
    pergunta('foco_urina', 'Tem dor ao urinar ou dor no flanco?', true, 'Infecção alta do trato urinário entra no sangue com facilidade. Se há cálculo obstruindo, precisa desobstruir.',
      ['Foco urinário provável.', { septico: 1 }, 'Sintomas urinários.'], ['No idoso o foco urinário pode não doer.', {}, 'Nega sintomas urinários.'], comFebre),
    pergunta('foco_pele', 'Tem ferida ou área vermelha e quente na pele?', true, 'Olhe pés, região sacral, virilha e períneo. Dor desproporcional ou necrose pede cirurgia.',
      ['Foco de pele provável.', { septico: 1 }, 'Lesão infecciosa de pele.'], ['Confirme despindo o paciente.', {}, 'Nega lesão infecciosa de pele.'], comFebre),
    pergunta('foco_meninge', 'Tem dor de cabeça forte com rigidez de nuca?', true, 'A meninge inflamada dói ao ser esticada. O antibiótico precisa de dose maior e não espera a punção.',
      ['Meningite possível: ceftriaxona já e precaução por gotículas.', { septico: 2 }, 'Cefaleia intensa com rigidez de nuca.'], ['Meningite menos provável.', {}, 'Sem cefaleia intensa com rigidez de nuca.'], comFebre),
    pergunta('dengue_suspeita', 'Há suspeita de dengue?', true,
      'Na dengue o plasma vaza quando a febre está baixando. A pressão de pulso estreita antes de a pressão cair.',
      ['Volume em esquema próprio do Ministério da Saúde. Sem AAS e sem AINE.', { hipovolemico: 3, septico: -1 }, 'Suspeita clínica de dengue.'],
      ['Segue como infecção bacteriana até definir.', {}, 'Sem suspeita clínica de dengue.'], comFebre),
    pergunta('alergia_betalactamico', 'Já teve reação grave a penicilina ou cefalosporina?', true,
      'Uma anafilaxia agora somaria um segundo choque ao primeiro.',
      ['Não usar ceftriaxona. O app muda o esquema.', {}, 'Reação grave prévia a betalactâmico.'], ['Ceftriaxona liberada.', {}, 'Nega reação grave a betalactâmico.'], comFebre),
    pergunta('pa_habitual_baixa', 'A pressão dele é sempre baixa?', true,
      'Jovem magro, atleta e cirrótico podem viver com 90 de sistólica e bom fluxo. Anote a pressão habitual.',
      ['Sem sintoma e bem perfundido, não é choque.', { hipotensao_sem_choque: 3 }, 'Pressão habitualmente baixa.'],
      ['A queda é nova e precisa de explicação.', { hipotensao_sem_choque: -2 }, 'Pressão habitual não é baixa.'])
  ];

  // ---------- Exame ----------
  function manobra(id, sistema, nome, como, essencial, porque, n, a, se) {
    var m = { id: id, sistema: sistema, manobra: nome, como: como, essencial: essencial, porque: porque,
      normal: { soap: n[0], efeitos: n[1] || {} }, alterado: { texto: a[0], soap: a[1], efeitos: a[2] || {} } };
    if (se) { m.se = se; }
    return m;
  }
  var US = 'Ultrassom à beira do leito';
  function suspeitaObstrucao(ctx) { return jugularCheia(ctx) || comTrauma(ctx) || tem(ctx, 'cancer_ativo') || tem(ctx, 'drc'); }
  var EXAME = [
    manobra('estado_geral', 'Geral', 'Estado geral', 'Olhe da porta: cor, respiração, agitação e se conversa.', true, 'Prostração é sinal de fluxo baixo antes de qualquer número.',
      ['Bom estado geral, conversando.', { hipotensao_sem_choque: 2 }], ['Trate como grave enquanto investiga.', 'Estado geral comprometido.', { hipotensao_sem_choque: -3, septico: 1 }]),
    manobra('perfusao', 'Circulatório', 'Enchimento capilar', 'Pressione a polpa do indicador até ficar branca, por 10 segundos, e solte. Conte até a cor voltar. Acima de 3 segundos é alterado. Mão gelada pelo frio engana: aqueça ou teste no esterno.', true,
      'É o substituto do lactato. O corpo tira sangue da pele para proteger cérebro e coração. No ANDROMEDA-SHOCK-2, guiar o tratamento por ele encurtou o suporte, sem reduzir a mortalidade.',
      ['Enchimento capilar de até 3 segundos.', { hipotensao_sem_choque: 2 }], ['Má perfusão, mesmo com pressão normal. Repita a cada 30 min: é o alvo do tratamento.', 'Enchimento capilar acima de 3 segundos.', { hipotensao_sem_choque: -3, hemorragico: 1, cardiogenico: 1, septico: 1, hipovolemico: 1 }]),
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
    manobra('murmurio_unilateral', 'Respiratório', 'Murmúrio abolido de um lado', 'Compare os dois lados na axila e percuta. Timpânico é ar; maciço é sangue ou líquido.', true,
      'O ar na pleura afasta o pulmão da parede, e o som some.',
      ['Murmúrio vesicular simétrico.', { pneumotorax_hipertensivo: -3 }], ['Com hipotensão e timpanismo, descomprima agora, sem radiografia. Maciço após trauma: hemotórax.', 'Murmúrio vesicular abolido unilateralmente.', { pneumotorax_hipertensivo: 3 }],
      function (ctx) { return sim(ctx, 'dispneia') || sim(ctx, 'dor_toracica') || comTrauma(ctx); }),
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
      function (ctx) { var i = idade(ctx); return (i === null || i >= 50) && (sim(ctx, 'dor_abdominal') || sim(ctx, 'dor_costas') || sim(ctx, 'sincope')); }),
    manobra('toque_retal', 'Abdome', 'Toque retal', 'Veja a cor das fezes na luva.', false, 'O sangue pode estar no intestino antes de sair.',
      ['Toque retal sem sangue.', { hemorragico: -1 }], ['Hemorragia digestiva confirmada.', 'Sangue ao toque retal.', { hemorragico: 3 }],
      function (ctx) { return sim(ctx, 'melena_hematemese') || tem(ctx, 'anticoagulante') || tem(ctx, 'antiagregante_aine') || tem(ctx, 'hepatopatia') || instavel(ctx); }),
    manobra('pele', 'Pele', 'Pele: placas, púrpura e feridas', 'Dispa o paciente. Púrpura não some à pressão.', false, 'Placa é alergia; púrpura com febre é meningococcemia; ferida é foco.',
      ['Pele sem lesões relevantes.', {}], ['Placas: anafilaxia. Púrpura com febre: antibiótico já.', 'Lesões cutâneas relevantes.', { anafilatico: 1, septico: 1 }]),
    manobra('mucosas', 'Mucosas', 'Mucosas', 'Veja língua, saliva e conjuntiva.', false, 'Boca seca sugere falta de água. Quem respira pela boca também seca.',
      ['Mucosas úmidas.', { hipovolemico: -1 }], ['Sobe desidratação.', 'Mucosas secas.', { hipovolemico: 2 }]),
    manobra('neurologico', 'Neurológico', 'Consciência e orientação', 'Pergunte nome, lugar e data. Compare com o habitual: a família sabe.', true, 'Confusão ou sonolência nova é o cérebro recebendo pouco sangue. Glicemia baixa imita.',
      ['Lúcido e orientado.', { hipotensao_sem_choque: 2 }], ['Janela do choque alterada. Meça a glicemia agora.', 'Alteração da consciência.', { hipotensao_sem_choque: -3, septico: 1 }]),
    manobra('mmii', 'Membros inferiores', 'Assimetria de panturrilhas', 'Meça as duas pernas no mesmo ponto. Edema igual nos dois lados fala de coração, não de trombose.', true, 'O coágulo do pulmão costuma vir da veia da perna.',
      ['Panturrilhas simétricas.', {}], ['Com dispneia ou síncope, sobe embolia.', 'Assimetria de panturrilhas.', { tep: 3 }], function (ctx) { return sim(ctx, 'dispneia') || sim(ctx, 'dor_toracica') || sim(ctx, 'sincope') || riscoTev(ctx); }),
    manobra('elevacao_pernas', 'Circulatório', 'Elevação das pernas (alterado = a pressão sobe)', 'Partindo de semissentado, baixe o tronco e eleve as pernas a 45 graus. Meça a PA em 1 minuto. Sem medir o débito, o teste perde força: PA que não muda não exclui resposta. Não fazer em trauma de pelve ou de crânio.', false,
      'As pernas devolvem cerca de 300 mL ao coração. É um teste de volume que se desfaz ao baixar as pernas.',
      ['Sem aumento da pressão com a elevação passiva das pernas.', {}], ['O coração aceita mais volume: faça a próxima etapa.', 'Aumento da pressão com a elevação passiva das pernas.', { hipovolemico: 1, hemorragico: 1, cardiogenico: -1 }],
      function (ctx) { return instavel(ctx) && !comTrauma(ctx) && !congesto(ctx); }),
    manobra('pa_em_pe', 'Circulatório', 'Pressão em pé (alterado = cai)', 'Só com pressão estável deitado. Meça deitado e, em pé, com 1 e 3 minutos. Cai se a sistólica desce 20 mmHg ou mais, a diastólica 10 ou mais, ou a sistólica fica abaixo de 90.', true,
      'Em pé, o sangue desce para as pernas e o vaso precisa fechar. Se falta volume ou o nervo falha, a pressão cai.',
      ['Sem queda da pressão em ortostase.', { hipotensao_sem_choque: 1 }], ['Procure perda de volume, remédio ou sangramento oculto antes da alta.', 'Queda da pressão em ortostase.', { hipovolemico: 1, medicamentoso: 1 }],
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
    if (spo2 !== null && spo2 < 90) {
      L.push({ id: 'spo2_baixa', nivel: 'grave', texto: 'SpO2 ' + spo2 + '%.', porque: 'Oxigênio agora. Com pulmão limpo, pense em embolia; com crepitações, em pulmão congesto; de um lado só, em pneumotórax. Atenção: extremidade fria e mal perfundida falseia a leitura para baixo.', efeitos: { tep: 1, cardiogenico: 1 } });
    }
    if (tax !== null && tax >= 38) {
      L.push({ id: 'febre', nivel: 'atencao', texto: 'Tax ' + br(tax, 1) + ' °C.', porque: 'Com hipotensão, infecção é a primeira hipótese. Procure o foco e não atrase o antibiótico.', efeitos: { septico: 2 } });
    } else if (tax !== null && tax < 36) {
      L.push({ id: 'hipotermia', nivel: 'grave', texto: 'Tax ' + br(tax, 1) + ' °C.', porque: 'Temperatura baixa na sepse é sinal de gravidade, não de alívio. No sangramento, o frio piora a coagulação: aqueça o paciente e o soro.', efeitos: { septico: 2, hemorragico: 1 } });
    }
    if (gl !== null && gl < 15) {
      L.push({ id: 'glasgow', nivel: 'grave', texto: 'Glasgow ' + gl + '.', porque: 'Pode ser pouco fluxo cerebral, pouca glicose, sedativo ou trauma. Meça a glicemia antes de concluir qualquer coisa.', efeitos: { septico: 1, hipotensao_sem_choque: -3 } });
    }
    if (hgt !== null && hgt < 70) {
      L.push({ id: 'hgt_baixo', nivel: 'grave', texto: 'Glicemia ' + hgt + ' mg/dL.', porque: 'Corrija antes de seguir. Hipoglicemia imita choque e acompanha crise adrenal, sepse e intoxicação por betabloqueador. Corte de 70 mg/dL: Sociedade Brasileira de Diabetes, 2023.', efeitos: { adrenal: 1 } });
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
    criterio('pneumotorax_app', 'pneumotorax_hipertensivo', 'Hipotensão com murmúrio abolido de um lado (regra do app)', pneumo,
      'Ar preso de um lado empurra o mediastino e dobra as veias cavas: o sangue não volta ao coração. Descomprima agora, sem esperar radiografia. É a causa de choque que se resolve em segundos.', 'atls_msd'),
    criterio('tamponamento_app', 'tamponamento', 'Hipotensão com jugular cheia e pulmão limpo (regra do app)', tampona,
      'O líquido no pericárdio impede o coração de encher. O sangue para na jugular e o pulmão fica seco. Volume ajuda pouco e por pouco tempo: quem resolve é a drenagem.', 'tamponamento'),
    criterio('formal_wao_anafilaxia', 'anafilatico', 'Critério da WAO: alérgeno provável com hipotensão ou broncoespasmo', anafilaxia,
      'Exposição recente com hipotensão ou sibilos fecha o critério, mesmo sem lesão de pele. Adrenalina IM agora, antes de qualquer exame. Abra o capítulo de reação alérgica para a sequência completa.', 'wao2020'),
    criterio('hemorragia_app', 'hemorragico', 'Sinal de choque com fonte de sangramento (regra do app)', hemorragia,
      function (ctx) {
        var t = 'Há perda de sangue e sinal de baixa perfusão. ';
        if (ectopica(ctx)) { t += 'Mulher em idade fértil com atraso menstrual e dor: gravidez ectópica rota até prova em contrário, e o tratamento é cirúrgico. '; }
        if (aneurisma(ctx)) { t += 'Dor abdominal ou nas costas com massa que pulsa ou aorta larga: aneurisma roto. Não espere tomografia para acionar o vascular. '; }
        if (remedioCardiaco(ctx)) { t += 'Em uso de betabloqueador ou bloqueador de cálcio, a taquicardia pode não aparecer: guie-se pela perfusão. '; }
        return t + 'Pare o sangramento, repõe o que saiu e leve para quem opera ou endoscopa.';
      }, 'etrauma2023'),
    criterio('formal_acls_taqui', 'arritmia', 'Taquiarritmia com instabilidade (ACLS 2025)', taquiInstavel,
      'FC de 150 ou mais, sem onda P, com hipotensão, confusão, dor torácica ou congestão: a cardioversão sincronizada vem antes do remédio. Confirme antes que a taquicardia não é resposta a febre, dor, sangramento ou desidratação.', 'acls2025'),
    criterio('formal_acls_bradi', 'arritmia', 'Bradicardia com instabilidade (ACLS 2025)', bradiInstavel,
      'FC abaixo de 50 com má perfusão: atropina primeiro e, se não resolver, marca-passo transcutâneo ou adrenalina em infusão. Procure a causa no ECG e nos remédios: infarto inferior, hipercalemia, betabloqueador.', 'aclsBradi'),
    criterio('formal_tep_alto_risco', 'tep', 'Embolia pulmonar de alto risco (ESC 2019)', tepProvavel,
      'Hipotensão que persiste, com jugular cheia e pulmão limpo, em quem tem risco de trombose. O ventrículo direito está travado. Sem tomografia, o ultrassom com ventrículo direito dilatado ou veia que não comprime já sustenta a decisão.', 'esc2019tep'),
    criterio('cardiogenico_app', 'cardiogenico', 'Má perfusão com sinal de falência da bomba (regra do app)', cardio,
      function (ctx) {
        var t = 'Pele fria com jugular cheia, crepitações ou coração parado ao ultrassom: a bomba não dá conta. Volume aqui piora. ';
        if (vdInfarto(ctx)) { t += 'Com infarto de ventrículo direito, a regra se inverte em parte: nada de nitrato nem morfina, e volume em etapas de 250 mL enquanto o pulmão estiver limpo. '; }
        return t + 'O tratamento que muda o desfecho é abrir a artéria: transferência para hemodinâmica.';
      }, 'sbc2015'),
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
        if (intoxCardiaca(ctx)) { return 'Excesso de betabloqueador ou bloqueador de cálcio: além de abrir o vaso, eles freiam o coração. Cálcio, insulina em dose alta com glicose e glucagon são as armas; a atropina ajuda pouco. Transferir sempre.'; }
        return 'Excesso de medicamento com má perfusão ou alteração da consciência. Suspenda tudo, dê volume em etapas e procure a dose e o horário com a família. Remédio de liberação lenta piora horas depois.';
      }, 'aha2023tox'),
    criterio('neurogenico_app', 'neurogenico', 'Hipotensão com pulso lento após trauma, com déficit motor (regra do app)', neurogenicoLimpo,
      'Pele quente e pulso lento num paciente traumatizado apontam para lesão medular alta. Mesmo assim, procure sangramento antes: as duas coisas andam juntas, e a medula lesada esconde a dor abdominal. O alvo de PAM aqui é mais alto, para perfundir a medula.', 'sci2024'),
    criterio('hipovolemia_app', 'hipovolemico', 'Perda de líquido com sinal de choque (regra do app)', function (ctx) { return perdaVolume(ctx) || dengueChoque(ctx); },
      function (ctx) {
        if (dengueChoque(ctx)) { return 'Dengue com pressão de pulso estreita ou hipotensão: o plasma está vazando. O volume segue o esquema do Ministério da Saúde, com reavaliação a cada etapa, e nada de AINE nem AAS.'; }
        if (tem(ctx, 'queimadura_extensa')) { return 'Queimadura extensa: a perda é de plasma e continua por horas. Reposição calculada pela área queimada, ajustada pela diurese.'; }
        return 'Perda de água e sal com má perfusão e jugular vazia. É o choque que mais responde ao volume: faça em etapas e reavalie o pulmão a cada uma.';
      }, 'ms_dengue'),
    criterio('sem_choque_app', 'hipotensao_sem_choque', 'Pressão baixa sem sinal de má perfusão (regra do app)',
      function (ctx) { return habitual(ctx) && !choque(ctx); },
      'Pressão habitualmente baixa, sem sintoma agora, com enchimento capilar, consciência e diurese normais e sem nenhuma resposta positiva de alarme. Choque é falta de fluxo, não um número. Pode ir para casa com orientação, depois de medir a pressão em pé.', 'esicm2014'),
    criterio('triagem_qsofa', 'septico', 'Triagem: qSOFA e NEWS2 não fazem diagnóstico',
      function (ctx) {
        var n = (acima(ctx, 'fr', 21) ? 1 : 0) + (abaixo(ctx, 'pas', 101) ? 1 : 0) + (cerebro(ctx) ? 1 : 0);
        return n >= 2 && !sepse(ctx) && !choque(ctx);
      },
      'Dois ou mais pontos do qSOFA (FR 22 ou mais, PAS 100 ou menos, consciência alterada). Isso é um alerta de triagem, não diagnóstico: a Surviving Sepsis Campaign 2026 recomenda NEWS2, MEWS ou SIRS em vez do qSOFA para rastrear, porque o qSOFA perde casos. Procure o foco e reavalie de perto.', 'ssc2026')
  ];

  // ---------- Red flags ----------
  function flag(id, quando, texto, acao, fonte) { return { id: id, quando: quando, texto: texto, acao: acao, fonte: fonte }; }
  var REDFLAGS = [
    flag('rf_choque', choque, 'Sinal de má perfusão: enchimento capilar lento, livedo, confusão ou pouca urina.', 'Trate agora e procure o mecanismo pelo toque e pela jugular. Pressão normal não afasta choque.', 'esicm2025'),
    flag('rf_hipotensao', hipotensaoReal, 'Hipotensão: PAS abaixo de 90, PAM abaixo de 65 ou queda de 40 mmHg da habitual.', 'Deitar, dois acessos, monitor. Volume ou vasopressor conforme o mecanismo. Não deixar levantar.', 'esicm2014'),
    flag('rf_pneumotorax', pneumo, 'Murmúrio abolido de um lado com instabilidade.', 'Descompressão imediata com agulha no 4º ou 5º espaço, linha axilar média, seguida de dreno. Não esperar radiografia.', 'atls_msd'),
    flag('rf_tamponamento', tampona, 'Jugular cheia com pulmão limpo e bulhas abafadas ou pulso paradoxal.', 'Volume pequeno como ponte e transferência para drenagem. Evitar ventilação com pressão positiva enquanto não drenar.', 'tamponamento'),
    flag('rf_congestao', function (ctx) { return instavel(ctx) && congesto(ctx); }, 'Jugular cheia ou crepitações: o volume pode piorar.', 'Pare o volume de rotina. Se insistir, 250 mL de cada vez, com ausculta antes e depois. Pense em bomba, embolia ou tamponamento.', 'esicm2025'),
    flag('rf_vd', function (ctx) { return vdInfarto(ctx) && instavel(ctx); }, 'Infarto inferior com ventrículo direito: nitrato e morfina derrubam a pressão.', 'Sem nitrato, sem morfina, sem diurético. Volume em etapas de 250 mL com pulmão limpo. Bradicardia aqui é mal tolerada: atropina.', 'rvmi2022'),
    flag('rf_ectopica', ectopica, 'Mulher em idade fértil com atraso menstrual, dor e instabilidade.', 'Gravidez ectópica rota até prova em contrário. Acione a cirurgia e transfira; o teste de gravidez não pode atrasar nada.', 'ufmg_ectopica'),
    flag('rf_aneurisma', aneurisma, 'Dor abdominal ou nas costas com massa pulsátil ou aorta acima de 3 cm.', 'Aneurisma roto. Chame o cirurgião vascular e transfira; mantenha a pressão no limite mais baixo que conserve a consciência.', 'nice156'),
    flag('rf_sepse_antibiotico', sepse, 'Infecção com disfunção de órgão: cada hora sem antibiótico piora o desfecho.', 'Primeira dose na primeira hora, pelo foco, sem esperar exame nem vaga. Colha hemocultura se não atrasar.', 'ssc2026'),
    flag('rf_purpura', function (ctx) { return sim(ctx, 'febre_infeccao') && alterado(ctx, 'pele') && instavel(ctx); }, 'Febre com lesão de pele que não some à pressão, com instabilidade: pode ser meningococcemia.', 'Antibiótico agora, sem esperar punção lombar nem exame. Precaução por gotículas e notificação à vigilância: prazos não confirmados nesta rodada.', 'ssc2026'),
    flag('rf_adrenal', crise, 'Hipotensão em quem usa corticoide crônico.', 'Hidrocortisona 100 mg EV ou IM agora, junto com o volume. Não espere cortisol: o atraso mata e a dose não prejudica quem não tem a doença.', 'endo2020'),
    flag('rf_intox', intoxCardiaca, 'Excesso de betabloqueador ou bloqueador de cálcio.', 'Cálcio, insulina em dose alta com glicose e glucagon. Transferir sempre: a piora costuma vir depois, sobretudo com liberação lenta.', 'aha2023tox'),
    flag('rf_bb_mascara', function (ctx) { var f = sv(ctx, 'fc'); return remedioCardiaco(ctx) && instavel(ctx) && f !== null && f <= 100; }, 'Choque com pulso normal em quem usa betabloqueador ou bloqueador de cálcio.', 'Não se tranquilize com a FC e não use o índice de choque. Guie-se por enchimento capilar, consciência e diurese.', 'shockindex2019'),
    flag('rf_tce', function (ctx) { return tce(ctx) && hipotensaoReal(ctx); }, 'Trauma de crânio com hipotensão: aqui não cabe pressão permissiva.', 'Alvo de PAM de 80 mmHg ou mais. Use SF 0,9%, não Ringer lactato. Uma única queda de pressão piora o desfecho.', 'etrauma2023'),
    flag('rf_txa', function (ctx) { return hemorragia(ctx) && sim(ctx, 'trauma_recente') && !nao(ctx, 'trauma_3h'); }, 'Trauma com sangramento há menos de 3 horas: janela do tranexâmico.', 'Ácido tranexâmico 1 g EV em 10 min, seguido de 1 g em 8 h. Depois de 3 horas, não fazer: no CRASH-2 aumentou a morte por sangramento.', 'crash2'),
    flag('rf_gestante', function (ctx) { return utero(ctx) && instavel(ctx); }, 'Gestante a partir de 20 semanas, ou sem idade gestacional informada, com instabilidade.', 'Deite sobre o lado esquerdo ou desloque o útero para a esquerda com a mão: ele comprime a veia cava e reduz o retorno. Peça avaliação obstétrica.', 'esc2019tep'),
    flag('rf_vasoativo', vasoativo, 'Em uso de droga vasoativa.', 'Não dar alta. Transferir para leito monitorizado, mesmo que a pressão tenha normalizado, e olhar o acesso de hora em hora.', 'ccjm2024'),
    flag('rf_glicemia', function (ctx) { return abaixo(ctx, 'hgt', 70); }, 'Hipoglicemia.', 'Corrija antes de concluir qualquer coisa: ela imita e acompanha choque, crise adrenal e intoxicação.', 'sbd2023')
  ];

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
        passo(1, 'antibiotico', 'Antibiótico na primeira hora, pelo foco. Colher hemocultura só se não atrasar.', curtaAntibiotico, doseAntibiotico, 'Cada hora sem antibiótico deixa a bactéria se multiplicar. A primeira dose é cheia, sem ajuste para o rim. A escolha depende do foco; sem foco, cobre-se o mais provável.', 'hcuftm2026', agora),
        passo(2, 'volume', 'Volume em etapas, reavaliando a cada uma.', curtaVolume, doseVolumeSepse, 'O vaso dilatado e poroso deixou de segurar o líquido. Os 30 mL/kg são referência, não obrigação: quem decide é a resposta, e o pulmão diz quando parar. No CLOVERS, dar menos volume e começar vasopressor cedo teve a mesma mortalidade.', 'ssc2026', agora),
        passo(3, 'oxigenio', DEITAR + '. Fonte de infecção que pode ser drenada precisa de cirurgia.', DEITAR_CURTA, null, 'Enquanto o antibiótico age, o suporte sustenta a circulação. Abscesso, empiema e pielonefrite obstruída não se resolvem com remédio.', 'ssc2026', agora)
      ].concat(noradrenalina(4, 'Se a PAM continua abaixo de 65 mmHg depois do volume, o vaso precisa ser fechado por fora. A noradrenalina faz isso sem acelerar muito o coração. Alvo: PAM de 65 mmHg, ou 60 a 65 se tiver 65 anos ou mais.',
        function (ctx) { return hipotensaoReal(ctx) || alterado(ctx, 'perfusao'); }))
        .concat([
          passo(5, 'reavaliar', 'Reavaliar enchimento capilar a cada 30 min até normalizar. Sem lactato, ele é o alvo.', null, null, 'No ANDROMEDA-SHOCK-2, guiar pelo enchimento capilar encurtou o tempo de suporte. Diurese e consciência completam a leitura.', 'andromeda2', agora),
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
        passo(1, 'comprimir', 'Parar o sangramento: compressão direta, torniquete no membro, cinta pélvica, tampão nasal.', 'Comprimir, torniquete ou cinta pélvica', null, 'Nenhum soro compensa um sangramento que continua. O torniquete é indicado no sangramento de membro com risco de vida, até a cirurgia.', 'etrauma2023', agora),
        passo(2, 'acesso', DEITAR + '. Aquecer o paciente e o soro: alvo de 36 a 37 °C. Pedir tipagem e reserva de sangue já.', 'Acesso, aquecer, pedir sangue', null, 'Frio, acidez e perda de fatores formam o círculo que impede o coágulo. Aquecer é tratamento, não conforto.', 'etrauma2023', agora),
        passo(3, 'volume', 'Volume contido, pelo alvo de pressão, não pelo número de bolsas.', function (ctx) { return tce(ctx) ? 'TCE: PAM de 80 ou mais; 250 mL por vez' : 'Alvo PAS 80 a 90; 250 mL por vez'; }, doseVolumeHemorragia,
          'Encher demais sobe a pressão, desmancha o coágulo que estava se formando e dilui os fatores. Por isso o alvo é o mais baixo que mantenha a consciência, até o sangramento parar. Trauma de crânio e medula são exceção: ali, pressão baixa lesa o que já está lesado. No idoso e no hipertenso, a pressão permissiva pode ser contraindicada.', 'etrauma2023', agora),
        passo(4, 'txa', 'Ácido tranexâmico no trauma, se faz menos de 3 horas.', '1 g EV em 10 min, depois 1 g em 8 h', fixa('1 g EV em 10 min, seguido de 1 g em 8 h.'),
          'Ele impede que o coágulo recém-formado seja desmanchado. Funciona no trauma e vale também na hemorragia pós-parto. Não serve na hemorragia digestiva: no HALT-IT não reduziu morte e aumentou trombose e convulsão. Depois de 3 horas do trauma, o CRASH-2 mostrou aumento da morte por sangramento.', 'crash2',
          function (ctx) { return agora(ctx) && sim(ctx, 'trauma_recente') && !nao(ctx, 'trauma_3h'); }),
        passo(5, 'reverter', 'Em uso de anticoagulante: reverter com o que houver e avisar o hospital.', null, fixa('Varfarina: complexo protrombínico 25 a 50 UI/kg conforme o INR, com vitamina K 5 a 10 mg EV. Dabigatrana: idarucizumabe 5 g EV. Rivaroxabana ou apixabana: andexanet ou complexo protrombínico 25 a 50 UI/kg. Disponibilidade em unidade pequena: em geral não há.'),
          'Enquanto o remédio age, o coágulo não se forma em lugar nenhum.', 'etrauma2023', function (ctx) { return agora(ctx) && tem(ctx, 'anticoagulante'); }),
        passo(6, 'ectopica', 'Mulher em idade fértil com atraso menstrual: acionar a cirurgia e transferir. Teste de gravidez e ultrassom não podem atrasar.', null, null, 'A trompa rota sangra sem parar sozinha. O tratamento é cirúrgico, e metotrexato está contraindicado.', 'ufmg_ectopica', function (ctx) { return agora(ctx) && ectopica(ctx); }),
        passo(7, 'digestiva', 'Hemorragia digestiva: dois acessos, jejum, omeprazol e, se houver cirrose, ceftriaxona e droga vasoativa esplâncnica.', null, fixa('Ceftriaxona 1 g EV ao dia na cirrose (Baveno VII). Alvo de hemoglobina: 7 g/dL, ou 7 a 8 na cirrose; o instável pode precisar de mais. Omeprazol e terlipressina: dose não confirmada nas fontes abertas.'),
          'No cirrótico, o antibiótico reduz mortalidade, e a droga esplâncnica reduz a pressão da varize. Tranexâmico não entra aqui.', 'baveno7', function (ctx) { return agora(ctx) && (sim(ctx, 'melena_hematemese') || alterado(ctx, 'toque_retal')); }),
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
        passo(1, 'volume', 'Volume em etapas, reavaliando pulmão e jugular a cada uma.', function (ctx) { return dengueChoque(ctx) ? 'Dengue: 20 mL/kg em até 20 min' : curtaVolume(ctx); },
          function (ctx) { return dengueChoque(ctx) ? doseVolumeDengue(ctx) : tem(ctx, 'queimadura_extensa') ? doseQueimado(ctx) : doseVolume(ctx); },
          'Aqui o volume é o tratamento, não só o suporte: o vaso está vazio e o coração funciona. Quem para a etapa é o pulmão e a jugular.', 'ms_dengue', agora),
        passo(2, 'causa', 'Parar a perda: antiemético, tratar a diarreia e suspender diurético e anti-hipertensivo por ora.', 'Parar a perda e suspender diurético', null, 'Enquanto a perda continua, cada etapa de volume apenas empata o jogo.', 'esicm2014', agora),
        passo(3, 'exames', 'Glicemia capilar e, se houver, sódio, potássio e creatinina. No vômito do idoso ou do diabético, fazer ECG.', 'Glicemia; ECG se vômito no idoso', null, 'Cetoacidose, hiponatremia e infarto inferior se escondem atrás de vômito e desidratação.', 'esicm2014', agora),
        passo(4, 'dengue', 'Na dengue: sem AAS e sem anti-inflamatório; hematócrito seriado e observação mínima de 48 h se houve choque.', 'Dengue: sem AINE e sem AAS', null, 'Eles pioram o sangramento e o estômago. O plasma volta ao vaso depois, e é aí que o excesso de soro encharca o pulmão.', 'ms_dengue', function (ctx) { return agora(ctx) && sim(ctx, 'dengue_suspeita'); })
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
        if (dengueChoque(ctx)) { return 'Dengue com choque: leito monitorizado, mínimo de 48 h (Ministério da Saúde). Alta só com 48 h estável, 24 h sem febre e hematócrito estável.'; }
        return 'Pelo menos 2 h depois da última etapa de volume, com PA, diurese e perfusão normais (prazo do app, não confirmado). ' + REAVALIAR;
      }, 'A desidratação volta se a causa continua; na dengue, o plasma segue vazando.', 'ms_dengue'),
      transferirSe: ['Choque que não reverte com as primeiras etapas', 'Dengue com choque ou sangramento grave', 'Queimadura extensa', 'Não consegue manter hidratação por via oral e a unidade não interna']
    },

    cardiogenico: {
      destino: 'transferencia',
      destinoTexto: 'Transferência para hemodinâmica ou UTI. Aqui: sustentar a pressão sem afogar o pulmão.',
      passos: [
        melhorou('Mantenha o oxigênio e a monitorização. A artéria continua precisando ser aberta.'),
        passo(1, 'ecg', 'ECG em até 10 min, com V4R se o supra for inferior. Monitor, oxigênio se SpO2 abaixo de 90% e acesso.', 'ECG em 10 min; V4R se supra inferior', null, 'O supra define o tratamento que salva: abrir a artéria. V4R muda tudo o que vem depois, porque o ventrículo direito depende de volume.', 'sbc2015', agora),
        passo(2, 'nitrato_nao', 'Com hipotensão: nada de nitrato, morfina ou diurético agora.', 'Sem nitrato, morfina ou diurético', null, 'Os três reduzem o sangue que chega ao coração. Num coração que já ejeta pouco, isso derruba a pressão de vez. No infarto do ventrículo direito, a queda é abrupta.', 'rvmi2022', agora),
        passo(3, 'volume_vd', 'Infarto de ventrículo direito com pulmão limpo: volume em etapas de 250 mL.', '250 mL por vez; parar se crepitar', fixa('250 mL de SF 0,9% em 15 min, reavaliando. Parar se surgirem crepitações, jugular mais cheia ou se a pressão não subir.'),
          'O ventrículo direito infartado é um tubo mole: só empurra sangue para o pulmão se estiver bem cheio. Mas o excesso o dilata e espreme o esquerdo.', 'rvmi2022', function (ctx) { return agora(ctx) && vdInfarto(ctx) && !congesto(ctx); }),
        passo(3, 'sem_volume', 'Pulmão congesto: não dar volume. Oxigênio e, se houver, ventilação não invasiva.', 'Congesto: sem volume; considerar VNI', null, 'O líquido já está no pulmão. A pressão positiva empurra a água de volta e reduz o trabalho; use pressão baixa.', 'sbcic2021', function (ctx) { return agora(ctx) && congesto(ctx); })
      ].concat(noradrenalina(4, 'É o vasopressor de primeira escolha no choque cardiogênico. Alvo inicial de PAM de 65 mmHg: abaixo disso a própria coronária deixa de ser perfundida.',
        function (ctx) { return hipotensaoReal(ctx); }))
        .concat([
          passo(5, 'dobutamina', 'Dobutamina se a perfusão continua ruim com a pressão já corrigida.', null, doseDobuta, 'Ela aumenta a força de contração. Sozinha abre o vaso e derruba a pressão: vem depois da noradrenalina, nunca antes. Pode causar arritmia.', 'sbcic2021', function (ctx) { return agora(ctx) && bomba(ctx) === 'sim'; }),
          passo(5, 'dobutamina_sem_bomba', 'Sem bomba, não faça dobutamina: priorize a transferência.', null, null, 'A margem entre ajudar e causar arritmia é estreita demais para gotejamento.', 'sbcic2021', function (ctx) { return agora(ctx) && bomba(ctx) === 'nao'; }),
          passo(6, 'aas', 'Com supra de ST: AAS mastigado e discussão imediata da reperfusão com o hospital de referência.', null, fixa('AAS 160 a 325 mg mastigado. Clopidogrel 300 mg em quem tem menos de 75 anos e vai receber fibrinolítico (na V Diretriz da SBC, 2015). Enoxaparina 30 mg EV e 1 mg/kg SC a cada 12 h com menos de 75 anos; com 75 ou mais, sem bolus, 0,75 mg/kg SC a cada 12 h.'),
            'No choque, a angioplastia é melhor que o fibrinolítico, qualquer que seja o tempo. Se não houver hemodinâmica em tempo hábil, o fibrinolítico é a alternativa, e a decisão é combinada com o hospital.', 'sbc2015', function (ctx) { return agora(ctx) && sim(ctx, 'supra_st'); }),
          extravasou(7),
          transferir(8, 'Acionar a transferência para hemodinâmica, avisando que há choque: a prioridade é máxima.')
        ]),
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
        passo(1, 'causa', 'Antes de tratar o ritmo: é causa ou resposta? Febre, dor, sangramento e desidratação aceleram o coração.', 'O ritmo é causa ou resposta?', null, 'Cardioverter uma taquicardia sinusal não resolve nada e tira do paciente a compensação que o mantém vivo. Onda P antes de cada QRS indica ritmo sinusal.', 'acls2025', agora),
        passo(2, 'cardioversao', 'Taquiarritmia instável: cardioversão sincronizada, com sedação se der tempo.', 'Cardioversão sincronizada, sincronismo ligado', fixa('Energia inicial, bifásico: fibrilação ou flutter atrial 200 J; taquicardia de QRS estreito 100 J; taquicardia ventricular monomórfica 100 J. Polimórfica: choque não sincronizado, na carga máxima. Subir a energia no choque seguinte se falhar.'),
          'O choque no tempo certo do ciclo reorganiza o ritmo. Dado no momento errado, pode provocar fibrilação ventricular: confirme o sincronismo ligado.', 'aclsCardio', function (ctx) { return agora(ctx) && taquiInstavel(ctx); }),
        passo(3, 'atropina', 'Bradicardia instável: atropina.', 'Atropina 1 mg EV, a cada 3 a 5 min', fixa('Atropina 1 mg EV em bolus, repetindo a cada 3 a 5 min, até 3 mg no total. A bula brasileira traz 0,5 mg por dose, com o mesmo teto de 3 mg.'),
          'Ela bloqueia o freio vagal do nó sinusal. Se o bloqueio está abaixo do nó, ela não funciona: passe logo para o marca-passo.', 'aclsBradi', function (ctx) { return agora(ctx) && bradiInstavel(ctx); }),
        passo(4, 'marcapasso', 'Atropina não resolveu: marca-passo transcutâneo ou adrenalina em infusão.', 'Marca-passo transcutâneo ou adrenalina', fixa('Marca-passo transcutâneo com sedação e analgesia; confirmar captura pelo pulso, não pela tela. Adrenalina 2 a 10 mcg/min, ou dopamina 5 a 20 mcg/kg/min, titulando (ACLS 2025).'),
          'O marca-passo substitui o comando elétrico. A adrenalina estimula o coração por outro receptor, sem depender do vago.', 'aclsBradi', function (ctx) { return agora(ctx) && bradiInstavel(ctx); })
      ],
      seNaoResponder: [
        passo(1, 'causas', 'Sem resposta: procure causa reversível. Potássio, infarto, intoxicação, hipóxia.', null, fixa('Na suspeita de hipercalemia, com onda T apiculada ou QRS largo: gluconato de cálcio para proteger o coração. Dose do ACLS para intoxicação por bloqueador de cálcio: 6.000 mg (60 mL a 100 mg/mL). Dose na hipercalemia: não confirmada nas fontes abertas.'),
          'Hipercalemia, infarto e intoxicação mantêm a arritmia enquanto não forem tratados.', 'aha2023tox'),
        passo(2, 'amiodarona', 'Taquicardia estável que volta a instabilizar: discutir antiarrítmico com o hospital.', null, fixa('Amiodarona 150 mg EV em 10 min, repetindo se a taquicardia ventricular recorrer, seguida de 1 mg/min por 6 h (ACLS 2025). Adenosina 6 mg em bolus rápido, com flush, e 12 mg na segunda dose, só se for regular e monomórfica.'),
          'O antiarrítmico vem depois do choque, não no lugar dele.', 'acls2025')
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
        melhorou('Mantenha a anticoagulação e o oxigênio. O coágulo continua lá.'),
        passo(1, 'oxigenio', 'Oxigênio se SpO2 abaixo de 90%, monitor, acesso e ECG.', 'Oxigênio, monitor, ECG', null, 'A hipoxemia aperta ainda mais o vaso pulmonar e piora o trabalho do ventrículo direito.', 'esc2019tep', agora),
        passo(2, 'volume', 'Volume com muita parcimônia: no máximo 500 mL, só se a jugular estiver vazia.', 'No máximo 500 mL, e só com jugular vazia', fixa('Até 500 mL de SF 0,9% ou Ringer lactato em 15 a 30 min, considerado quando a pressão venosa central está normal ou baixa.'),
          'O ventrículo direito já está dilatado. Mais volume o estica, empurra o septo e deixa o esquerdo com menos espaço ainda: a pressão cai em vez de subir.', 'esc2019tep', function (ctx) { return agora(ctx) && !jugularCheia(ctx); })
      ].concat(noradrenalina(3, 'Sustenta a pressão e perfunde a própria parede do ventrículo direito, que é fina e sofre primeiro. Faixa da diretriz: 0,2 a 1,0 mcg/kg/min, acima do limite da veia periférica.',
        function (ctx) { return hipotensaoReal(ctx); }))
        .concat([
          passo(4, 'anticoagular', 'Anticoagular já, se não houver sangramento ativo.', 'Enoxaparina SC, dose de tratamento', doseEnoxa,
            'A heparina não desfaz o coágulo: impede que ele cresça enquanto o corpo o dissolve. A diretriz prefere heparina não fracionada no instável, porque pode ser desligada antes da trombólise; na unidade só há a subcutânea, e é melhor anticoagular do que não anticoagular. Registre a escolha e avise o hospital.', 'esc2019tep',
            function (ctx) { return agora(ctx) && !fonteSangramento(ctx); }),
          passo(5, 'trombolise', 'Hipotensão que persiste: discutir trombólise com o hospital de referência antes de transferir.', null, fixa('Alteplase 100 mg EV em 2 h; na instabilidade extrema, 0,6 mg/kg em 15 min, máximo 50 mg (não aprovado formalmente). Estreptoquinase 1,5 milhão de UI em 2 h. Disponibilidade em unidade pequena: em geral não há.'),
            'Na embolia de alto risco, dissolver o coágulo é o tratamento. O risco de sangramento é alto: decisão compartilhada, nunca solitária.', 'esc2019tep', function (ctx) { return agora(ctx) && hipotensaoReal(ctx); }),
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
        passo(1, 'volume', 'Volume pequeno como ponte, se a pressão está muito baixa.', '250 mL como ponte, e reavaliar', fixa('250 mL de cristaloide em 10 a 15 min, reavaliando. Volume maior não reverte o quadro e pode piorar.'),
          'Encher um pouco mais a veia ajuda o coração comprimido a receber algo. É empréstimo de minutos, não tratamento.', 'obstrutivo', agora),
        passo(2, 'sentado', 'Manter o paciente sentado, calmo e sem esforço; oxigênio se a saturação está baixa.', 'Sentado, calmo, oxigênio se preciso', null, 'Esforço e agitação aumentam a demanda de um coração que já ejeta pouco.', 'tamponamento', agora),
        passo(3, 'vni_nao', 'Evitar ventilação com pressão positiva e PEEP alta enquanto não drenar.', 'Evitar pressão positiva antes de drenar', null, 'A pressão positiva aperta ainda mais as veias dentro do tórax: o pouco sangue que voltava deixa de voltar. Há parada descrita logo após a intubação.', 'obstrutivo', agora),
        passo(4, 'transferencia', 'Acionar a transferência agora, avisando que a suspeita é de tamponamento. Guarde o ultrassom.', 'Transferência imediata para drenagem', null, 'A pericardiocentese guiada por ultrassom é o tratamento. Na dissecção de aorta e na ruptura pós-infarto, o caminho é a cirurgia, e a punção não pode atrasá-la.', 'tamponamento', agora)
      ],
      seNaoResponder: [
        passo(1, 'puncao', 'Parada iminente e transporte impossível: pericardiocentese guiada por ultrassom, pelo caminho mais próximo do maior acúmulo.', null, fixa('Via subxifoide ou apical, com ultrassom. Cateter tipo pigtail ou, na falta, cateter venoso central 7F. Não retirar mais de 1 L de uma vez.'),
          'Tirar pouco líquido já alivia muito a pressão. Procedimento de exceção para quem não tem como esperar.', 'tamponamento')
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
        melhorou('A descompressão funcionou. O dreno precisa ser colocado e o paciente, transferido.'),
        passo(1, 'descomprimir', 'Descompressão imediata com agulha, no lado sem murmúrio.', 'Agulha no 4º ou 5º espaço, axilar média', fixa('Cateter sobre agulha calibroso, 14 ou 16 G, no 4º ou 5º espaço intercostal, na linha axilar média, por cima da borda superior da costela de baixo. Alternativa: toracostomia digital.'),
          'A borda inferior de cada costela carrega vaso e nervo: passar rente à costela de baixo evita os dois. No adulto, a parede é mais fina na axila que na frente, e a agulha alcança a pleura com mais frequência.', 'atls_msd', agora),
        passo(2, 'dreno', 'Dreno de tórax em seguida, no 5º espaço, linha axilar média ou anterior.', 'Dreno em selo de água logo depois', null, 'A agulha apenas converte o pneumotórax hipertensivo em simples, e pode entupir ou sair. Quem mantém o pulmão aberto é o dreno.', 'atls_msd', agora),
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
        passo(3, 'volume', 'Dois acessos e volume rápido se há hipotensão.', curtaVolume, doseVolume, 'A adrenalina fecha o vaso, mas não devolve o plasma que vazou.', 'wao2020', agora),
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
        passo(2, 'coluna', 'Imobilizar e alinhar a coluna; mover em bloco.', 'Imobilizar e mover em bloco', null, 'Cada movimento pode ampliar a lesão da medula.', 'sci2024', agora),
        passo(3, 'volume', 'Volume em etapas, sem exagero.', curtaVolume, doseVolume, 'O vaso está aberto, não vazio. Volume ajuda no começo, mas sozinho não resolve e pode encharcar.', 'sci2024', agora)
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
          'O cortisol é quem deixa o vaso responder à noradrenalina. Sem ele, a pressão não sobe com nada. Não há dano em dar a quem não tem a doença, e há dano enorme em atrasar.', 'endo2020', agora),
        passo(2, 'volume', 'Volume rápido com SF 0,9%.', '500 mL de SF 0,9% em 15 min', fixa('500 mL de SF 0,9% em 15 min, depois repor o déficit: 3 a 4 L em 24 h, começando com 1 L na primeira hora. Em cardiopata e renal, mais devagar.'),
          'Falta também aldosterona: o rim perde sal e água junto. O soro fisiológico repõe os dois.', 'endo2020', agora),
        passo(3, 'glicemia', 'Glicemia capilar e correção se estiver baixa. Eletrólitos se houver.', 'Glicemia agora; corrigir se baixa', null, 'Sem cortisol, o fígado produz menos glicose. Hipoglicemia, sódio baixo e potássio alto são a assinatura da crise.', 'endo2020', agora),
        passo(4, 'gatilho', 'Tratar o gatilho: infecção, vômito, trauma ou cirurgia.', 'Tratar o gatilho da crise', null, 'O corpo precisava de mais cortisol por causa dele. Enquanto o gatilho durar, a dose maior continua.', 'endo2020', agora)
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
      destinoTexto: 'Observar e reavaliar. Anti-hipertensivo a mais em paciente bem perfundido vai para casa; intoxicação por betabloqueador ou bloqueador de cálcio é transferência.',
      passos: [
        melhorou('Mantenha o remédio suspenso e observe até o efeito passar.'),
        passo(1, 'suspender', 'Suspender o remédio suspeito e anotar nome, dose e horário.', 'Suspender o remédio e anotar a dose', null, 'Enquanto ele circula, nada do que você fizer se sustenta. A meia-vida dá o tempo de observação.', 'aha2023tox', agora),
        passo(2, 'volume', 'Volume em etapas, se não houver congestão.', curtaVolume, doseVolume, 'Com o vaso aberto pelo remédio, encher um pouco mais compensa até o efeito passar.', 'esicm2025', agora),
        passo(3, 'calcio', 'Intoxicação por betabloqueador ou bloqueador de cálcio: cálcio e insulina em dose alta com glicose.', 'Cálcio e insulina em dose alta com glicose', fixa('Cloreto de cálcio 2.000 mg EV (20 mL a 100 mg/mL) ou gluconato de cálcio 6.000 mg EV (60 mL a 100 mg/mL), em veia segura. Insulina regular 1 U/kg EV em bolus, seguida de 1 a 10 U/kg/h, com glicose e controle de glicemia e potássio.'),
          'O cálcio empurra a entrada do canal bloqueado. A insulina em dose alta faz o coração voltar a usar glicose, que é o combustível que ele prefere quando está envenenado. Vigie a glicemia e o potássio.', 'aha2023tox', function (ctx) { return agora(ctx) && intoxCardiaca(ctx); }),
        passo(4, 'glucagon', 'Glucagon, se houver, na bradicardia ou hipotensão por betabloqueador.', 'Glucagon 2 a 10 mg EV, se houver', fixa('Glucagon 2 a 10 mg EV, seguido de 1 a 15 mg/h. Causa vômito: proteja a via aérea. Disponibilidade em unidade pequena: em geral não há.'),
          'Ele estimula o coração por um receptor próprio, que o betabloqueador não ocupa.', 'aha2023tox', function (ctx) { return agora(ctx) && intoxCardiaca(ctx); })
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
        if (intoxCardiaca(ctx)) { return 'Intoxicação por betabloqueador ou bloqueador de cálcio: monitor contínuo até a transferência, sem prazo de alta aqui.'; }
        return 'Pelo menos 4 a 6 h depois da última dose do remédio, com pressão estável e paciente em pé sem sintoma (prazo do app, não confirmado). Liberação lenta: mais tempo. ' + REAVALIAR;
      }, 'O efeito do remédio pode durar mais que a melhora inicial.', 'aha2023tox'),
      transferirSe: ['Intoxicação por betabloqueador ou bloqueador de cálcio com repercussão', 'Precisou de vasopressor', 'Consciência alterada', 'Ingestão intencional de dose grande', 'Remédio de liberação lenta com sintoma']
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

    fontes: {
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
