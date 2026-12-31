window.RR = window.RR || {}; RR.queixas = RR.queixas || {}; RR.exames = RR.exames || {}; RR.documentos = RR.documentos || {};

/* Reação alérgica aguda no adulto. Conteúdo clínico, sem tela.
   Todas as doses estão "a conferir". "não confirmado" = não achei na fonte que consegui abrir.
   O campo fonte sempre traz um id de RR.queixas['reacao-alergica'].fontes. */
(function () {
  'use strict';

  // ---------- Leitura segura do ctx: ausente nunca vira "não" nem "normal" ----------
  function sim(ctx, id) { return !!(ctx && ctx.r && ctx.r[id] === 'sim'); }
  function nao(ctx, id) { return !!(ctx && ctx.r && ctx.r[id] === 'nao'); }
  function tem(ctx, id) { return !!(ctx && ctx.c && ctx.c[id] === true); }
  function alterado(ctx, id) { return !!(ctx && ctx.e && ctx.e[id] === 'alterado'); }
  function sv(ctx, campo) {
    var v = ctx && ctx.sv ? ctx.sv[campo] : null;
    return typeof v === 'number' && isFinite(v) ? v : null;
  }
  function abaixo(ctx, campo, corte) { var v = sv(ctx, campo); return v !== null && v < corte; }
  function acima(ctx, campo, corte) { var v = sv(ctx, campo); return v !== null && v > corte; }
  function peso(ctx) {
    var v = ctx && ctx.pac ? ctx.pac.peso : null;
    return typeof v === 'number' && isFinite(v) && v > 0 && v <= 300 ? v : null;
  }
  function br(n, casas) {
    var f = Math.pow(10, casas);
    return String(Math.round(n * f) / f).replace('.', ',');
  }
  function gestante(ctx) { return !!(ctx && ctx.pac && ctx.pac.gestante === true); }
  function igMenor20(ctx) {
    var ig = ctx && ctx.pac ? ctx.pac.igSemanas : null;
    return typeof ig === 'number' && isFinite(ig) && ig < 20;
  }

  // ---------- Peças do raciocínio ----------
  var GATILHOS = ['gatilho_alimento', 'gatilho_medicamento', 'gatilho_picada'];
  function normal(ctx, id) { return !!(ctx && ctx.e && ctx.e[id] === 'normal'); }
  // Queda acima de 30% da pressão habitual também é hipotensão (WAO 2020).
  function quedaPA(ctx) {
    var pas = sv(ctx, 'pas'), hab = sv(ctx, 'pasHabitual');
    return pas !== null && hab !== null && hab > 0 && pas < 0.7 * hab;
  }
  function hipotenso(ctx) { return abaixo(ctx, 'pas', 90) || quedaPA(ctx); }
  function laringe(ctx) { return sim(ctx, 'voz_garganta') || alterado(ctx, 'via_aerea'); }
  function viaAereaEmRisco(ctx) { return laringe(ctx) || sim(ctx, 'edema_lingua'); }
  // SpO2 de 90 a 93 sozinha, com dispneia negada e ausculta normal: pode ser o basal do paciente.
  function spo2Isolada(ctx) {
    var s = sv(ctx, 'spo2');
    return s !== null && s >= 90 && s < 94 && nao(ctx, 'dispneia') && normal(ctx, 'ausculta_pulmonar');
  }
  function respiratorio(ctx) {
    return sim(ctx, 'dispneia') || alterado(ctx, 'ausculta_pulmonar') || laringe(ctx) ||
      (abaixo(ctx, 'spo2', 94) && !spo2Isolada(ctx));
  }
  function circulatorio(ctx) { return hipotenso(ctx) || sim(ctx, 'sincope') || alterado(ctx, 'perfusao'); }
  function exposto(ctx) { return GATILHOS.some(function (g) { return sim(ctx, g); }); }
  // Sem resposta sobre o tempo, a exposição continua contando.
  function temGatilho(ctx) {
    return sim(ctx, 'aine_minutos') || (exposto(ctx) && !nao(ctx, 'gatilho_tempo'));
  }
  function aineAfastado(ctx) { return !tem(ctx, 'aine_recente') || nao(ctx, 'aine_minutos'); }
  function gatilhosNegados(ctx) {
    return GATILHOS.every(function (g) { return nao(ctx, g); }) && aineAfastado(ctx);
  }
  function gatilhoAfastado(ctx) {
    return GATILHOS.every(function (g) { return sim(ctx, g) || nao(ctx, g); }) && aineAfastado(ctx) &&
      (!exposto(ctx) || nao(ctx, 'gatilho_tempo'));
  }
  // Depois de picada, placa ou coceira só no local não conta como reação sistêmica.
  function soNoLocalDaPicada(ctx) { return sim(ctx, 'gatilho_picada') && nao(ctx, 'placas_longe'); }
  function peleOuMucosa(ctx) {
    return ((sim(ctx, 'placas_pele') || sim(ctx, 'prurido')) && !soNoLocalDaPicada(ctx)) ||
      sim(ctx, 'inchaco_face') || alterado(ctx, 'pele');
  }
  // Só desvia para bradicinina com tudo respondido e medido. Faltou um dado: segue como possível anafilaxia.
  function perfilBradicinina(ctx) {
    return sim(ctx, 'inchaco_face') && nao(ctx, 'placas_pele') && nao(ctx, 'prurido') &&
      !alterado(ctx, 'pele') && gatilhosNegados(ctx) &&
      sv(ctx, 'pas') !== null && !hipotenso(ctx) && nao(ctx, 'sincope') && !alterado(ctx, 'perfusao') &&
      normal(ctx, 'ausculta_pulmonar') &&
      (nao(ctx, 'vomito_colica') || tem(ctx, 'angioedema_previo')) &&
      (tem(ctx, 'ieca_bra') || tem(ctx, 'angioedema_previo'));
  }
  function perfilFarmacodermia(ctx) {
    return !!ctx && ctx.tempo === 'dias' && sim(ctx, 'febre_bolhas_mucosa');
  }
  function criterio1(ctx) {
    if (perfilBradicinina(ctx)) { return false; }
    // Púrpura febril sem prurido e sem gatilho: a mancha é sangue fora do vaso, não urticária.
    if (purpuraGrave(ctx) && nao(ctx, 'prurido') && gatilhoAfastado(ctx)) { return false; }
    var sinalMaior = hipotenso(ctx) || alterado(ctx, 'ausculta_pulmonar') || laringe(ctx);
    // A suspeita de farmacodermia só dispensa o critério se não houver sinal maior com gatilho recente possível.
    if (perfilFarmacodermia(ctx) && !(sinalMaior && !gatilhoAfastado(ctx))) { return false; }
    var abdominal = sim(ctx, 'vomito_colica') && !(ctx && ctx.tempo === 'dias');
    return peleOuMucosa(ctx) && (respiratorio(ctx) || circulatorio(ctx) || abdominal);
  }
  function criterio2(ctx) {
    return temGatilho(ctx) && (hipotenso(ctx) || alterado(ctx, 'ausculta_pulmonar') || laringe(ctx));
  }
  // Reflexo vagal após injeção ou procedimento: só com TODOS os dados presentes. Comorbidade não marcada precisa ser confirmada.
  function perfilVagal(ctx) {
    var negadas = ['placas_pele', 'prurido', 'inchaco_face', 'dispneia', 'voz_garganta', 'vomito_colica', 'gatilho_picada', 'gatilho_alimento'];
    return sim(ctx, 'gatilho_medicamento') && sim(ctx, 'injecao_procedimento') && sim(ctx, 'sincope') && sim(ctx, 'prodromo_vagal') &&
      fcVagal(ctx) && !tem(ctx, 'betabloqueador') &&
      negadas.every(function (id) { return nao(ctx, id); }) && !sim(ctx, 'aperto_garganta') &&
      normal(ctx, 'pele') && normal(ctx, 'ausculta_pulmonar') && !alterado(ctx, 'via_aerea') && aineAfastado(ctx) &&
      !tem(ctx, 'mastocitose') && !tem(ctx, 'anafilaxia_previa') && !usouAdrenalina(ctx);
  }
  // A FC baixa vale na medida em que houve hipotensão; sem hipotensão medida, vale em qualquer uma.
  function fcVagal(ctx) {
    var todas = momentos(ctx), baixas = todas.filter(hipotenso);
    function lenta(c) { return abaixo(c, 'fc', 60); }
    return baixas.length ? baixas.every(lenta) : todas.some(lenta);
  }
  // Febre e medicamento novo, com lesão de pele ou quadro de mais de 24 h: pensar em DRESS.
  function perfilDress(ctx) {
    var tax = sv(ctx, 'tax');
    return tax !== null && tax >= 38 && sim(ctx, 'medicamento_semanas') &&
      (sim(ctx, 'placas_pele') || alterado(ctx, 'pele') || sim(ctx, 'febre_bolhas_mucosa') || (!!ctx && ctx.tempo === 'dias'));
  }
  // DRESS sem sinal de descolamento ou ferida em mucosa: os passos de pele solta não aparecem.
  function soDress(ctx) {
    return emAlgumMomento(ctx, perfilDress) && !emAlgumMomento(ctx, function (c) {
      return alterado(c, 'nikolsky') || alterado(c, 'mucosas') || sim(c, 'febre_bolhas_mucosa');
    });
  }
  function comPeleSolta(ctx) { return !soDress(ctx); }
  function mauEstado(ctx) {
    var tax = sv(ctx, 'tax');
    return (tax !== null && tax >= 38) || alterado(ctx, 'estado_geral') || abaixo(ctx, 'glasgow', 15) || hipotenso(ctx);
  }
  function purpuraGrave(ctx) { return alterado(ctx, 'vitropressao') && mauEstado(ctx); }
  function purpuraPior(ctx) {
    return emAlgumMomento(ctx, function (c) { return alterado(c, 'vitropressao'); }) && emAlgumMomento(ctx, mauEstado);
  }
  // Com gatilho recente ou prurido e critério WAO, a adrenalina vem primeiro e as duas suspeitas aparecem.
  function purpuraComAnafilaxia(ctx) {
    return (temGatilho(ctx) || sim(ctx, 'prurido')) && (criterio1(ctx) || criterio2(ctx));
  }
  function aftaIsolada(ctx) {
    var tax = sv(ctx, 'tax');
    return sim(ctx, 'febre_bolhas_mucosa') && nao(ctx, 'medicamento_semanas') && tax !== null && tax < 38 &&
      normal(ctx, 'nikolsky') && normal(ctx, 'estado_geral') && !alterado(ctx, 'vitropressao');
  }

  // ---------- Adrenalina já feita: resposta do paciente e passos marcados como feitos ----------
  function feitos(ctx) { return ctx && Array.isArray(ctx.feitos) ? ctx.feitos : []; }
  function passoFeito(ctx, id) { return feitos(ctx).some(function (f) { return !!f && f.id === id; }); }
  function infusaoFeita(ctx) {
    return feitos(ctx).some(function (f) { return !!f && String(f.id || '').indexOf('adrenalina_ev') === 0; });
  }
  function dosesAdrenalina(ctx) {
    var n = feitos(ctx).filter(function (f) { return !!f && f.adrenalina === true; }).length;
    if (sim(ctx, 'ja_usou_adrenalina')) { n += sim(ctx, 'duas_doses') ? 2 : 1; }
    return n;
  }
  function usouAdrenalina(ctx) { return dosesAdrenalina(ctx) > 0 || infusaoFeita(ctx); }

  // ---------- Reavaliação: o risco usa o pior momento; a resposta ao tratamento usa o momento atual ----------
  function medidas(ctx) { return ctx && Array.isArray(ctx.medidas) ? ctx.medidas.filter(Boolean) : []; }
  // A avaliação atual e as anteriores, cada uma com os vitais, o exame e as respostas da sua hora.
  function momentos(ctx) {
    return [ctx].concat(medidas(ctx).map(function (m) {
      var antes = Object.assign({}, m.sv || {});
      if (typeof antes.pasHabitual !== 'number') { antes.pasHabitual = sv(ctx, 'pasHabitual'); }
      return Object.assign({}, ctx, { sv: antes, e: m.e || {}, r: m.r || (ctx && ctx.r) || {} });
    }));
  }
  function emAlgumMomento(ctx, fn) {
    return momentos(ctx).some(function (c) { return !!fn(c); });
  }
  function houve(ctx, pergunta) { return emAlgumMomento(ctx, function (c) { return sim(c, pergunta); }); }
  function viaAereaPior(ctx) { return emAlgumMomento(ctx, viaAereaEmRisco); }
  // Síncope é da história; hipotensão e má perfusão são de cada avaliação.
  function choquePior(ctx) {
    return (houve(ctx, 'sincope') && !emAlgumMomento(ctx, perfilVagal)) ||
      emAlgumMomento(ctx, function (c) { return (hipotenso(c) || alterado(c, 'perfusao')) && !perfilVagal(c); });
  }
  // Queixa respondida "sim" só conta como resolvida se houve reavaliação e o exame correspondente está normal agora.
  function queixaPersiste(ctx, pergunta, exame) {
    return sim(ctx, pergunta) && !(medidas(ctx).length > 0 && normal(ctx, exame));
  }
  function sinalAtual(ctx) {
    return hipotenso(ctx) || alterado(ctx, 'perfusao') || alterado(ctx, 'ausculta_pulmonar') || alterado(ctx, 'via_aerea') ||
      (abaixo(ctx, 'spo2', 94) && !spo2Isolada(ctx)) || acima(ctx, 'fr', 30) ||
      queixaPersiste(ctx, 'dispneia', 'ausculta_pulmonar') || queixaPersiste(ctx, 'voz_garganta', 'via_aerea') ||
      queixaPersiste(ctx, 'edema_lingua', 'via_aerea');
  }
  function refrataria(ctx) {
    return infusaoFeita(ctx) || passoFeito(ctx, 'adrenalina_im_refrataria') ||
      (dosesAdrenalina(ctx) > 2 && sinalAtual(ctx)) || hipotensaoAposDuas(ctx);
  }
  // Decisão do app, a confirmar pelo médico: hipotensão atual depois de 2 doses já é refratária.
  function hipotensaoAposDuas(ctx) { return dosesAdrenalina(ctx) >= 2 && hipotenso(ctx); }
  // "Sem sintomas agora" exige dado medido e respondido; faltou um, não vale.
  function semSintomasAgora(ctx) {
    function respondida(id) { return sim(ctx, id) || nao(ctx, id); }
    return !sinalAtual(ctx) && sv(ctx, 'pas') !== null && sv(ctx, 'spo2') !== null &&
      normal(ctx, 'ausculta_pulmonar') && normal(ctx, 'via_aerea') && normal(ctx, 'perfusao') && respondida('dispneia') && respondida('voz_garganta') &&
      (nao(ctx, 'vomito_colica') || (sim(ctx, 'vomito_colica') && medidas(ctx).length > 0)) && !abaixo(ctx, 'glasgow', 15);
  }
  // Situação do passo 1 em quem já chegou com adrenalina feita.
  function chegouComAdrenalina(ctx) { return sim(ctx, 'ja_usou_adrenalina') && !passoFeito(ctx, 'adrenalina_im'); }
  function naoRepetir(ctx) { return chegouComAdrenalina(ctx) && semSintomasAgora(ctx); }
  function avaliarAntes(ctx) { return chegouComAdrenalina(ctx) && !semSintomasAgora(ctx) && !sinalAtual(ctx) && !sim(ctx, 'vomito_colica') && !abaixo(ctx, 'glasgow', 15); }
  // Reflexo vagal que já passou: pressão normal agora e nenhum sinal novo.
  function vagalResolvido(ctx) {
    return emAlgumMomento(ctx, perfilVagal) && sv(ctx, 'pas') !== null && !sinalAtual(ctx) &&
      !peleOuMucosa(ctx) && !sim(ctx, 'vomito_colica') && !usouAdrenalina(ctx);
  }
  // Fechou critério antes, melhorou por completo e ninguém fez adrenalina.
  function melhorouSemAdrenalina(ctx) {
    return !usouAdrenalina(ctx) && !emAlgumMomento(ctx, perfilVagal) && medidas(ctx).length > 0 && semSintomasAgora(ctx) &&
      emAlgumMomento(ctx, function (c) { return criterio1(c) || criterio2(c); });
  }
  function aplicarAdrenalina(ctx) {
    return !perfilVagal(ctx) && !vagalResolvido(ctx) && !passoFeito(ctx, 'adrenalina_im_vagal') &&
      !naoRepetir(ctx) && !avaliarAntes(ctx) && !melhorouSemAdrenalina(ctx);
  }
  // Negou lesão longe da picada, mas o exame encontrou.
  function peleContraditoria(ctx) { return soNoLocalDaPicada(ctx) && alterado(ctx, 'pele'); }
  function picadaDeRisco(ctx) { return houve(ctx, 'picada_boca') || houve(ctx, 'muitas_picadas'); }
  var TEMPO_PICADA = 'Pelo menos 6 h (Guia de Vigilância em Saúde, Ministério da Saúde: mínimo para todo acidente por himenóptero sem manifestação evidente na chegada). Repetir o exame de língua, voz e deglutição se a picada foi na boca; acompanhar diurese e cor da urina se foram muitas.';
  function ladoEsquerdo(ctx) { return gestante(ctx) && !igMenor20(ctx); }
  // Picada com reação só no local, com os sintomas de outros sistemas NEGADOS.
  function picadaSoLocal(ctx) {
    return soNoLocalDaPicada(ctx) && !alterado(ctx, 'pele') &&
      ['dispneia', 'voz_garganta', 'sincope', 'vomito_colica', 'inchaco_face'].every(function (id) { return nao(ctx, id); }) &&
      !respiratorio(ctx) && !circulatorio(ctx);
  }
  function avisoTempo(ctx) {
    if (!ctx || !ctx.tempo) { return ' Falta informar em quanto tempo começou: o critério pede início em minutos a algumas horas.'; }
    if (ctx.tempo === 'dias') { return ' O quadro começou há dias: confirme se a piora de agora foi súbita, porque o critério pede início agudo.'; }
    return '';
  }

  // ---------- Doses ----------
  function doseAdrenalinaIM(ctx) {
    var p = peso(ctx);
    if (p === null) {
      return '0,5 mg IM = 0,5 mL da ampola de 1 mg/mL, sem diluir (dose fixa de adulto). Peso não informado ou fora da faixa: abaixo de 50 kg, a conta é 0,01 mg/kg.';
    }
    var mg = Math.min(p * 0.01, 0.5);
    var t = br(mg, 2) + ' mg IM = ' + br(mg, 2) + ' mL da ampola de 1 mg/mL, sem diluir (0,01 mg/kg, teto 0,5 mg).';
    if (p < 50) { t += ' O RCUK 2021 usa 0,5 mg para todo adulto.'; }
    return t;
  }
  function doseCurtaIM(ctx) {
    var p = peso(ctx);
    var t = br(p === null ? 0.5 : Math.min(p * 0.01, 0.5), 2);
    return t + ' mg IM = ' + t + ' mL, sem diluir';
  }
  function bomba(ctx) { return ctx && ctx.recurso ? ctx.recurso.bomba : null; }
  function doseInfusaoSemBomba(ctx) {
    var p = peso(ctx);
    var base = 'RÓTULO: ADRENALINA 1 mcg/mL, GOTEJAMENTO. 1 mg (1 ampola de 1 mL) em 1.000 mL de SF 0,9%. Só em equipo comum, de 20 gotas/mL: esta conta não serve para microgotas. ';
    if (p === null) {
      return base + 'Começar com cerca de 2 gotas/s (360 mL/h, equivale a 5 mL/kg/h em cerca de 70 kg). Informe o peso para calcular.';
    }
    var mlh = 5 * p;
    return base + 'Para ' + br(p, 1) + ' kg: ' + br(mlh, 0) + ' mL/h, cerca de ' + br(mlh / 3, 0) + ' gotas/min (5 mL/kg/h, perto de 0,1 mcg/kg/min). Referência: 2 gotas/s = 360 mL/h, equivale a 5 mL/kg/h em cerca de 70 kg.';
  }
  function doseInfusaoComBomba(ctx) {
    var p = peso(ctx);
    var base = 'RÓTULO: ADRENALINA 10 mcg/mL, SÓ COM BOMBA. 1 mg (1 ampola de 1 mL) em 100 mL de SF 0,9%. ';
    if (p === null) { return base + 'Começar com 0,5 mL/kg/h (perto de 0,1 mcg/kg/min) e titular pela resposta. Informe o peso para calcular.'; }
    return base + 'Para ' + br(p, 1) + ' kg: começar com ' + br(0.5 * p, 1) + ' mL/h (0,5 mL/kg/h, perto de 0,1 mcg/kg/min) e titular pela resposta. No quadro grave, o RCUK começa com ' + br(p, 1) + ' mL/h (1 mL/kg/h).';
  }
  function doseHidrocortisonaAsma(ctx) {
    var p = peso(ctx);
    if (p === null) { return 'Hidrocortisona 4 mg/kg EV, máximo 100 mg, a cada 6 h por 24 h.'; }
    return 'Hidrocortisona ' + br(Math.min(4 * p, 100), 0) + ' mg EV a cada 6 h por 24 h (4 mg/kg, máximo 100 mg).';
  }
  function doseC1(ctx) {
    var p = peso(ctx);
    return 'Inibidor de C1 derivado do plasma: 20 UI/kg EV' + (p === null ? ' (informe o peso).' : ' = ' + br(20 * p, 0) + ' UI.');
  }
  function doseVolumePele(ctx) {
    var p = peso(ctx);
    var fim = ' Não correr em bolus com base nesta conta: ajustar pela diurese. Período de infusão: não confirmado.';
    return (p === null
      ? '2 mL x peso (kg) x % de superfície corporal descolada.'
      : '2 mL x ' + br(p, 1) + ' kg = ' + br(2 * p, 0) + ' mL para cada 1% de superfície corporal descolada.') + fim;
  }
  function fixa(texto) { return function () { return texto; }; }
  function semDose() { return null; }

  function passo(ordem, texto, dose, porque, fonte) {
    return { ordem: ordem, texto: texto, dose: dose || semDose, porque: porque, fonte: fonte, conferir: true };
  }
  function com(p, extra) {
    Object.keys(extra).forEach(function (k) { p[k] = extra[k]; });
    return p;
  }
  // Passo que é uma dose de adrenalina IM: conta como dose quando marcado como feito.
  function adrenalinaIM(id, p, se) {
    var extra = { id: id, adrenalina: true, doseCurta: doseCurtaIM };
    if (se) { extra.se = se; }
    return com(p, extra);
  }

  // ---------- Tempo de observação na anafilaxia: soma todos os riscos e fica com o maior tempo ----------
  var REAVALIAR = ' Reavaliar a cada 15 min na primeira hora, depois de hora em hora, e em pé antes da alta (intervalo: sugestão do app, não confirmado).';
  function tempoAnafilaxia(ctx) {
    var longo = [], n = dosesAdrenalina(ctx), t;
    if (vagalResolvido(ctx)) {
      return 'Observação curta: até ficar em pé sem sintomas e com PA normal. Tempo mínimo: não confirmado. Se surgir qualquer sinal novo, vale o tempo da anafilaxia.';
    }
    var choque = choquePior(ctx);
    if (choque) { longo.push('sinal circulatório (hipotensão, síncope ou má perfusão)'); }
    if (viaAereaPior(ctx)) { longo.push('via aérea acometida'); }
    if (emAlgumMomento(ctx, function (c) { return abaixo(c, 'spo2', 90); })) { longo.push('SpO2 abaixo de 90%'); }
    if (tem(ctx, 'asma') && emAlgumMomento(ctx, function (c) {
      return respiratorio(c) && (acima(c, 'fr', 30) || acima(c, 'fc', 120) || abaixo(c, 'spo2', 90));
    })) { longo.push('asma com sinal de gravidade'); }
    if (n > 2 || infusaoFeita(ctx)) { longo.push('mais de 2 doses de adrenalina ou infusão'); }
    if (tem(ctx, 'absorcao_prolongada')) { longo.push('medicamento de liberação lenta'); }
    if (tem(ctx, 'bifasica_previa')) { longo.push('reação bifásica prévia (escolha do app; RCUK e NICE pedem 6 h)'); }
    if (tem(ctx, 'acesso_dificil')) { longo.push('noite, sem companhia ou longe de socorro'); }

    if (longo.length) {
      t = 'Pelo menos 12 h' + (choque ? ' (12 a 24 h no choque, EAACI 2021)' : '') + ', contadas da resolução dos sintomas. Motivo: ' + longo.join('; ') + '.';
    } else {
      t = 'Pelo menos 6 h, contadas da resolução dos sintomas.';
      if (n === 2) { t += ' Motivo: precisou de 2 doses de adrenalina.'; }
      t += ' É a base escolhida pelo app: a alta em 2 h do RCUK 2021 e do NICE 2026 exige autoinjetor em mãos.';
      if (emAlgumMomento(ctx, respiratorio)) { t += ' Com sintoma respiratório, a EAACI pede 6 a 8 h.'; }
      if (sim(ctx, 'duas_doses')) { t += ' Se foram 3 doses ou mais, passe para 12 h.'; }
      t += ' Passe para 12 h se for noite, se estiver só ou se morar longe de socorro.';
    }
    var falta = [];
    if (sv(ctx, 'pas') === null) { falta.push('PA'); }
    if (sv(ctx, 'spo2') === null) { falta.push('SpO2'); }
    if (sv(ctx, 'fr') === null) { falta.push('FR'); }
    if (falta.length) { t += ' Falta medir ' + falta.join(', ') + ': o risco pode estar subestimado.'; }
    return t + REAVALIAR;
  }
  // Nas outras hipóteses, quem recebeu adrenalina cumpre o tempo da anafilaxia.
  function tempoComAdrenalina(fn) {
    return function (ctx) {
      if (usouAdrenalina(ctx)) { return 'Recebeu adrenalina: vale o tempo da anafilaxia. ' + tempoAnafilaxia(ctx); }
      return picadaDeRisco(ctx) ? TEMPO_PICADA : fn(ctx);
    };
  }

  // ---------- Destino: fonte única para a tela, o SOAP e os documentos ----------
  function faltaParaAlta(ctx) {
    var f = ['pas', 'fc', 'fr', 'spo2'].filter(function (k) { return sv(ctx, k) === null; });
    ['dispneia', 'voz_garganta', 'sincope'].forEach(function (k) { if (!sim(ctx, k) && !nao(ctx, k)) { f.push(k); } });
    ['pele', 'ausculta_pulmonar', 'via_aerea'].forEach(function (k) { if (!normal(ctx, k) && !alterado(ctx, k)) { f.push(k); } });
    if (peleContraditoria(ctx)) { f.push('pele'); }
    return f;
  }
  function calcularDestino(ctx, idHip) {
    var q = RR.queixas['reacao-alergica'];
    var c = idHip && Object.prototype.hasOwnProperty.call(q.condutas, idHip) ? q.condutas[idHip] : null;
    var faltam = faltaParaAlta(ctx), motivos = [], d, texto;
    // Pior momento: red flag de avaliação anterior também conta.
    q.redflags.forEach(function (f) {
      if (f.quando(ctx)) { motivos.push(f.texto); } else if (emAlgumMomento(ctx, f.quando)) { motivos.push(f.texto + ' (em avaliação anterior)'); }
    });

    if (purpuraPior(ctx)) {
      return { destino: 'transferencia', texto: 'Transferência de emergência: púrpura com febre ou mau estado geral. Antibiótico antes de sair, sem esperar exame e sem atrasar o transporte.', motivos: motivos, faltam: faltam };
    }
    if (refrataria(ctx)) {
      motivos.push(hipotensaoAposDuas(ctx)
        ? 'Hipotensão mantida depois de 2 doses de adrenalina IM (critério de transferência do app, a confirmar pelo médico).'
        : 'Reação refratária: precisou de adrenalina além de 2 doses IM.');
      return { destino: 'transferencia', texto: 'Transferir: reação refratária à adrenalina IM.', motivos: motivos, faltam: faltam };
    }
    if (!c && usouAdrenalina(ctx)) {
      return { destino: 'observacao', texto: 'Observar: recebeu adrenalina, vale o tempo da anafilaxia. ' + tempoAnafilaxia(ctx), motivos: motivos, faltam: faltam };
    }
    if (!c) {
      return { destino: 'a_definir', texto: 'Destino a definir: ainda não há hipótese principal.', motivos: motivos, faltam: faltam };
    }
    d = c.destino;
    texto = c.destinoTexto;

    if (idHip === 'angioedema_bradicinina' && (viaAereaPior(ctx) || houve(ctx, 'dispneia'))) {
      d = 'transferencia';
      texto = 'Transferir: via aérea em risco e tratamento específico em geral indisponível. Proteja a via aérea antes do transporte.';
    }
    if (idHip === 'farmacodermia_grave' && aftaIsolada(ctx) && !emAlgumMomento(ctx, function (c) { return mauEstado(c) || alterado(c, 'nikolsky'); })) {
      return { destino: 'a_definir', texto: 'Reavaliar antes de transferir: lesão de mucosa sem febre e sem medicamento novo. Se for afta pequena e única, reveja a hipótese.', motivos: motivos, faltam: faltam };
    }

    if (idHip === 'farmacodermia_grave' && soDress(ctx)) {
      texto = 'Transferir para avaliação hospitalar: suspeita de DRESS. Suspender o remédio suspeito e colher os exames já; se a transferência demorar, manter em observação até ela acontecer.';
    }
    if ((idHip === 'anafilaxia' || idHip === 'vasovagal') && vagalResolvido(ctx)) {
      return { destino: 'observacao', texto: 'Reflexo vagal revertido. ' + tempoAnafilaxia(ctx) + ' Alta depois, com PA normal em pé, ECG e glicemia sem alteração.', motivos: motivos, faltam: faltam };
    }

    if (d === 'alta') {
      if (emAlgumMomento(ctx, function (c) { return criterio1(c) || criterio2(c); })) { motivos.push('Fechou critério de anafilaxia.'); }
      if (houve(ctx, 'dispneia') || emAlgumMomento(ctx, function (c) { return alterado(c, 'ausculta_pulmonar'); })) { motivos.push('Houve sintoma ou sinal respiratório.'); }
      if (houve(ctx, 'sincope') && idHip !== 'vasovagal') { motivos.push('Houve síncope ou pré-síncope.'); }
      if (emAlgumMomento(ctx, function (c) { return alterado(c, 'perfusao'); })) { motivos.push('Houve perfusão alterada.'); }
      if (houve(ctx, 'vomito_colica')) { motivos.push('Houve sintoma abdominal importante.'); }
      if (emAlgumMomento(ctx, function (c) { return acima(c, 'fc', 120); })) { motivos.push('FC chegou a passar de 120 bpm.'); }
      if (emAlgumMomento(ctx, function (c) { return acima(c, 'fr', 30); })) { motivos.push('FR chegou a passar de 30 irpm.'); }
      if (motivos.length) {
        d = 'observacao';
        texto = 'Observar: há achado que impede a alta agora.';
        if (!usouAdrenalina(ctx)) { texto += ' ' + (picadaDeRisco(ctx) ? TEMPO_PICADA : 'Tempo mínimo: não confirmado. Reavaliar até esclarecer o achado.'); }
      } else if (faltam.length) {
        d = 'a_definir';
        texto = peleContraditoria(ctx)
          ? 'Destino a definir: conferir a pele. A lesão longe da picada foi negada na pergunta e marcada no exame.'
          : 'Destino a definir: a alta depende dos dados que faltam.';
      }
      if (spo2Isolada(ctx)) { motivos.push('SpO2 entre 90 e 93%: comparar com o basal antes da alta.'); }
    }
    if (usouAdrenalina(ctx) && d === 'observacao') { texto += ' ' + tempoAnafilaxia(ctx); }
    return { destino: d, texto: texto, motivos: motivos, faltam: faltam };
  }

  RR.queixas['reacao-alergica'] = {
    id: 'reacao-alergica',
    sistema: 'Imunoalérgico',
    nome: 'Reação alérgica aguda (placas, prurido, edema ou mal-estar súbito)',
    visao: 'Grave: anafilaxia, edema de laringe por bradicinina e farmacodermia com bolhas. Comum: urticária aguda, angioedema alérgico leve e reação local a picada; a maioria vai para casa. Parecem alergia, mas não são: crise de asma isolada e síncope vasovagal. A primeira pergunta é se a reação ficou só na pele ou se já atingiu respiração, circulação ou intestino.',

    tempos: [
      {
        id: 'minutos', rotulo: 'Até 2 horas',
        porque: 'Na alergia imediata, os mastócitos já estão carregados de histamina e a liberam em minutos. Quanto mais rápido o início depois da exposição, mais provável esse mecanismo.',
        efeitos: { anafilaxia: 2, urticaria_aguda: 1, angioedema_histaminergico: 1, vasovagal: 1, farmacodermia_grave: -3 }
      },
      {
        id: 'horas', rotulo: 'De 2 a 24 horas',
        porque: 'A bradicinina se acumula aos poucos, por isso esse edema cresce ao longo de horas. A reação local à picada também aumenta nesse período.',
        efeitos: { angioedema_bradicinina: 1, reacao_local_picada: 1, urticaria_aguda: 1, farmacodermia_grave: -1 }
      },
      {
        id: 'dias', rotulo: 'Mais de 24 horas',
        porque: 'Reação que evolui em dias depende de linfócitos T, não de histamina. É o tempo da farmacodermia e também da urticária que vai e volta.',
        efeitos: { farmacodermia_grave: 2, urticaria_aguda: 1, reacao_local_picada: 1, anafilaxia: -2, vasovagal: -2 }
      }
    ],

    hipoteses: [
      {
        id: 'anafilaxia', nome: 'Anafilaxia', cid: 'T78.2', gravidade: 'grave',
        resumo: 'Reação alérgica que saiu da pele e atingiu respiração, circulação ou trato gastrointestinal. Pode não ter lesão de pele.',
        mecanismo: 'Mastócitos e basófilos liberam mediadores no corpo todo. Os vasos dilatam e vazam, o brônquio fecha e a mucosa incha. O volume sai do vaso em minutos, e o coração fica sem o que bombear.',
        aFavor: ['Início em minutos após alimento, medicamento ou picada', 'Pele e mais um sistema acometido', 'Hipotensão, broncoespasmo ou alteração da voz após alérgeno provável, mesmo sem placas'],
        contra: ['Sintomas só na pele, com respiração e pressão normais', 'Evolução lenta, em dias', 'Desmaio com palidez e recuperação rápida ao deitar'],
        enganos: 'Síncope vasovagal, crise de asma, crise de pânico e angioedema por bradicinina. Anti-histamínico tomado em casa pode apagar as placas e esconder o quadro.'
      },
      {
        id: 'urticaria_aguda', nome: 'Urticária aguda', cid: 'L50.9', gravidade: 'leve',
        resumo: 'Placas que coçam, mudam de lugar e somem sem marca. Só pele: trata e vai para casa.',
        mecanismo: 'A histamina age na derme superficial: o vaso dilata (vermelho), vaza (placa elevada) e estimula o nervo (coceira). Como o líquido é reabsorvido, cada placa some em até 24 h. Infecção viral, medicamento e alimento são gatilhos, mas muitas vezes não se acha causa.',
        aFavor: ['Placas com prurido', 'Cada lesão some em menos de 24 h', 'Sinais vitais, voz e ausculta normais'],
        contra: ['Dispneia, síncope, voz alterada ou vômitos repetidos', 'Lesão fixa por mais de 24 h, dolorosa ou que deixa mancha', 'Bolhas ou ferida em mucosa'],
        enganos: 'Vasculite urticariforme (lesão dói e fica) e início de farmacodermia.'
      },
      {
        id: 'angioedema_histaminergico', nome: 'Angioedema alérgico (histaminérgico)', cid: 'T78.3', gravidade: 'moderada',
        resumo: 'Inchaço de lábio, pálpebra ou face, em geral com placas ou prurido, que responde ao tratamento da alergia.',
        mecanismo: 'É a mesma histamina da urticária, agindo mais fundo, na derme profunda e no subcutâneo. Onde o tecido é frouxo, como lábio e pálpebra, o líquido se acumula mais.',
        aFavor: ['Início rápido após exposição', 'Placas ou prurido junto', 'Melhora com o tratamento da alergia'],
        contra: ['Uso de IECA, sem placas e sem prurido', 'Crises repetidas desde jovem ou na família'],
        enganos: 'Angioedema por bradicinina, celulite de face e abscesso dentário.'
      },
      {
        id: 'angioedema_bradicinina', nome: 'Angioedema por bradicinina (IECA/BRA ou hereditário)', cid: 'T78.3 (hereditário: D84.1)', gravidade: 'grave',
        resumo: 'Inchaço sem placa e sem coceira, que cresce em horas. O risco é fechar a via aérea.',
        mecanismo: 'A ECA também degrada a bradicinina. Com o IECA, ela sobra, abre os vasos e o líquido vaza. No angioedema hereditário, falta o inibidor de C1 e a bradicinina é produzida em excesso. Como a histamina não participa, adrenalina, anti-histamínico e corticoide têm pouco ou nenhum efeito.',
        aFavor: ['Uso de IECA, mesmo há meses ou anos', 'Sem placas e sem prurido', 'Crises anteriores parecidas ou história familiar', 'Sem melhora com o tratamento da alergia'],
        contra: ['Placas ou prurido', 'Início em minutos após alérgeno', 'Hipotensão ou broncoespasmo'],
        enganos: 'Angioedema alérgico. No hereditário, a crise abdominal pode parecer abdome agudo.'
      },
      {
        id: 'farmacodermia_grave', nome: 'Farmacodermia grave (Stevens-Johnson/NET, DRESS)', cid: 'L51.1 (NET: L51.2)', gravidade: 'grave',
        resumo: 'Pele dolorida, bolhas ou feridas em mucosas, dias a semanas depois de iniciar um medicamento.',
        mecanismo: 'Linfócitos T passam a destruir os queratinócitos. A epiderme morre e se solta, como em uma queimadura: perde líquido, calor e a barreira contra infecção.',
        aFavor: ['Medicamento novo, principalmente entre 5 e 28 dias antes', 'Ferida na boca, nos olhos ou nos genitais', 'Pele que dói mais do que coça', 'Nikolsky positivo'],
        contra: ['Placas que coçam e mudam de lugar', 'Início em minutos', 'Mucosas íntegras'],
        enganos: 'Virose com exantema, herpes labial, pênfigo e queimadura.'
      },
      {
        id: 'purpura_febril', nome: 'Púrpura febril: suspeita de doença meningocócica ou sepse', cid: 'A39.2 (a confirmar)', gravidade: 'grave',
        resumo: 'Manchas que não somem à pressão, com febre ou mau estado geral. Não é alergia até prova em contrário.',
        mecanismo: 'A bactéria no sangue lesa a parede dos vasos pequenos e consome os fatores de coagulação. O sangue sai do vaso e forma a púrpura. Os vasos dilatam e vazam, e a pressão cai.',
        aFavor: ['Lesão que não desaparece à vitropressão', 'Febre ou queda do estado geral', 'Evolução em horas', 'Sem prurido e sem gatilho'],
        contra: ['Placas que coçam, somem à pressão e mudam de lugar', 'Estado geral preservado e sem febre'],
        enganos: 'Urticária e anafilaxia, no início. Também vasculite, dengue e plaquetopenia. Antitérmico pode esconder a febre.'
      },
      {
        id: 'reacao_local_picada', nome: 'Reação local a picada de inseto', cid: 'T63.4', gravidade: 'leve',
        resumo: 'Vermelhidão e inchaço em torno da picada, mesmo grandes, sem sintoma em outro lugar do corpo.',
        mecanismo: 'O veneno e a resposta alérgica inflamam o tecido em volta. O inchaço cresce por 24 a 48 h e pode passar de 10 cm sem que haja infecção.',
        aFavor: ['Lesão contínua com o local da picada', 'Piora em 1 a 2 dias, melhora em 3 a 10 dias', 'Sinais vitais normais'],
        contra: ['Placas longe da picada', 'Dispneia, síncope ou vômitos', 'Picada dentro da boca ou na garganta: o edema local pode fechar a via aérea'],
        enganos: 'Celulite. Calor e vermelhidão logo nas primeiras horas são inflamação da picada, não bactéria.'
      },
      {
        id: 'crise_asma', nome: 'Crise de asma', cid: 'J45.9 (estado de mal: J46)', gravidade: 'moderada',
        resumo: 'Sibilos e dispneia, sem pele, sem edema e sem queda de pressão.',
        mecanismo: 'O brônquio inflamado se contrai e acumula muco. O ar entra, mas sai com dificuldade; daí o sibilo na expiração. O problema fica no pulmão.',
        aFavor: ['Asma conhecida', 'Sintomas progressivos ou após infecção viral', 'Sem placas, sem edema e pressão normal'],
        contra: ['Início em minutos após alérgeno', 'Placas, edema ou hipotensão'],
        enganos: 'Anafilaxia em asmático: o sibilo pode ser o único sinal. Se veio logo após um alérgeno provável, trate como anafilaxia.'
      },
      {
        id: 'vasovagal', nome: 'Síncope vasovagal', cid: 'R55', gravidade: 'leve',
        resumo: 'Desmaio com palidez, náusea e sudorese após dor, medo, calor ou injeção, com recuperação rápida ao deitar.',
        mecanismo: 'Um reflexo aumenta o tônus vagal e relaxa os vasos: o coração desacelera e a pressão cai. Deitado, o sangue volta ao coração e a pessoa melhora em pouco tempo.',
        aFavor: ['Gatilho de dor, medo ou calor', 'Palidez e sudorese antes', 'Bradicardia', 'Lucidez logo ao acordar'],
        contra: ['Placas, edema ou sibilos', 'Hipotensão que persiste deitado', 'Síncope em esforço ou com cardiopatia'],
        enganos: 'Anafilaxia depois de injeção ou picada, que também pode cursar com bradicardia. Hipoglicemia e arritmia.'
      }
    ],

    contexto: [
      { id: 'asma', grupo: 'comorbidade', rotulo: 'Asma', porque: 'O brônquio já é inflamado e fecha com menos estímulo. Asma mal controlada aumenta o risco de anafilaxia grave e pede observação mais longa.', efeitos: { crise_asma: 2, anafilaxia: 1 } },
      { id: 'cardiopatia', grupo: 'comorbidade', rotulo: 'Cardiopatia', porque: 'O coração doente tolera mal a hipotensão. A adrenalina IM continua indicada na anafilaxia: monitorize, mas não atrase. Na síncope, cardiopatia obriga a pensar em arritmia.', efeitos: { vasovagal: -2 } },
      { id: 'mastocitose', grupo: 'comorbidade', rotulo: 'Mastocitose', porque: 'Há mastócitos demais, prontos para liberar mediadores. A reação pode começar direto com hipotensão, sem placas.', efeitos: { anafilaxia: 2 } },
      { id: 'atopia', grupo: 'comorbidade', rotulo: 'Atopia (rinite, dermatite atópica)', porque: 'Quem produz IgE com facilidade se sensibiliza mais. Ajuda pouco: atopia sozinha não define gravidade.', efeitos: { anafilaxia: 1, urticaria_aguda: 1 } },
      { id: 'betabloqueador', grupo: 'remedio', rotulo: 'Betabloqueador', porque: 'A adrenalina age no coração e no brônquio pelos receptores beta, que estão ocupados. A resposta pode ser fraca, e a taquicardia do choque pode não aparecer. O glucagon é a alternativa porque estimula o coração por outro receptor.', efeitos: {} },
      { id: 'ieca_bra', grupo: 'remedio', rotulo: 'IECA ou BRA', porque: 'O IECA impede a degradação da bradicinina e pode causar angioedema mesmo depois de meses ou anos de uso. Com BRA o risco existe, mas é menor.', efeitos: { angioedema_bradicinina: 2 } },
      { id: 'aine_recente', grupo: 'remedio', rotulo: 'AINE ou AAS nas últimas 24 horas', porque: 'O AINE desvia a produção de prostaglandinas para leucotrienos, que ativam mastócitos e fecham o brônquio. Pode causar urticária, angioedema ou broncoespasmo sem depender de IgE.', efeitos: { urticaria_aguda: 1, angioedema_histaminergico: 1, crise_asma: 1, anafilaxia: 1 } },
      { id: 'anticoagulante', grupo: 'remedio', rotulo: 'Anticoagulante', porque: 'Não contraindica a adrenalina IM no choque. Comprima o local depois. Pesa se for preciso acesso cirúrgico à via aérea e na queda após síncope.', efeitos: {} },
      { id: 'anafilaxia_previa', grupo: 'evento', rotulo: 'Anafilaxia prévia', porque: 'Quem já reagiu tem memória imunológica para o alérgeno e pode repetir a reação em minutos.', efeitos: { anafilaxia: 2 } },
      { id: 'bifasica_previa', grupo: 'evento', rotulo: 'Reação bifásica prévia', porque: 'Os sintomas voltaram horas depois de melhorar. O RCUK 2021 e o NICE 2026 pedem pelo menos 6 h de observação; o app adota 12 h por segurança.', efeitos: { anafilaxia: 1 } },
      { id: 'absorcao_prolongada', grupo: 'remedio', rotulo: 'Gatilho de liberação lenta (comprimido de liberação prolongada)', porque: 'O alérgeno continua sendo absorvido por horas e pode reativar a reação. Pede observação de pelo menos 12 h.', efeitos: {} },
      { id: 'acesso_dificil', grupo: 'evento', rotulo: 'Noite, sem companhia ou longe de socorro', porque: 'Não muda o diagnóstico. Se os sintomas voltarem, a ajuda demora; por isso a observação sobe para 12 h.', efeitos: {} },
      { id: 'alergia_conhecida', grupo: 'evento', rotulo: 'Alergia conhecida', porque: 'Se houve contato com esse alérgeno, hipotensão, broncoespasmo ou edema de laringe já bastam para o critério, mesmo sem placas.', efeitos: { anafilaxia: 1, urticaria_aguda: 1 } },
      { id: 'angioedema_previo', grupo: 'evento', rotulo: 'Angioedema hereditário confirmado ou crises repetidas sem placas', porque: 'Inchaços repetidos, sem placas, sugerem falta do inibidor de C1. Um inchaço anterior com placas não conta aqui. Sozinho, este dado não afasta anafilaxia.', efeitos: { angioedema_bradicinina: 2 } }
    ],

    destino: calcularDestino,

    sinais: function (ctx) {
      var L = [];
      var pas = sv(ctx, 'pas'), fc = sv(ctx, 'fc'), fr = sv(ctx, 'fr'), sat = sv(ctx, 'spo2');
      var tax = sv(ctx, 'tax'), gl = sv(ctx, 'glasgow'), hgt = sv(ctx, 'hgt');
      var bb = tem(ctx, 'betabloqueador');

      if (hipotenso(ctx)) {
        L.push({ id: 'pas_baixa', nivel: 'grave', texto: 'PAS ' + pas + ' mmHg: hipotensão pelo critério da WAO 2020 (' + (pas < 90 ? 'abaixo de 90' : 'queda acima de 30% da habitual, de ' + sv(ctx, 'pasHabitual')) + ').', porque: 'Na anafilaxia o vaso dilata e o plasma vaza. Depois de alérgeno provável, a hipotensão sozinha já fecha o critério.', efeitos: { anafilaxia: 3, vasovagal: 1, urticaria_aguda: -3, reacao_local_picada: -2, crise_asma: -1 } });
        if (fc !== null && fc <= 100) {
          L.push({
            id: 'choque_fc_normal', nivel: 'grave',
            texto: 'FC ' + fc + ' com hipotensão: a frequência não descarta choque.',
            porque: bb ? 'O betabloqueador ocupa os receptores beta e segura a taquicardia. Guie-se pela pressão, pela perfusão e pela consciência.' : 'Anafilaxia também pode cursar com bradicardia. Se melhora rápido ao deitar, com palidez e sem placas, pese síncope vasovagal.',
            efeitos: bb ? {} : { vasovagal: 1 }
          });
        }
      } else if (pas !== null && pas < 110 && sv(ctx, 'pasHabitual') === null) {
        L.push({ id: 'pas_limitrofe', nivel: 'atencao', texto: 'PAS ' + pas + ' mmHg: compare com a pressão habitual.', porque: 'Queda acima de 30% do basal também é hipotensão (WAO 2020). Quem vive com 160 e está com 105 já caiu isso. O corte de 110 aqui é só um lembrete, não vem de diretriz.', efeitos: {} });
      } else if (pas === null && (temGatilho(ctx) || peleOuMucosa(ctx) || sim(ctx, 'sincope'))) {
        L.push({ id: 'pas_ausente', nivel: 'atencao', texto: 'Pressão não medida.', porque: 'Sem ela não dá para separar reação só de pele de anafilaxia com choque.', efeitos: {} });
      }

      if (fc !== null && fc > 120) {
        L.push({ id: 'fc_alta', nivel: 'atencao', texto: 'FC ' + fc + ' bpm.', porque: 'Pode ser compensação da perda de volume, esforço respiratório, ansiedade ou efeito da adrenalina ou do salbutamol já usados.', efeitos: { anafilaxia: 1, vasovagal: -2 } });
      } else if (fc !== null && fc < 60) {
        L.push({ id: 'fc_baixa', nivel: 'info', texto: 'FC ' + fc + ' bpm.', porque: bb ? 'Esperado com betabloqueador. Não use a frequência para afastar choque.' : 'Combina com reflexo vagal, mas não afasta anafilaxia se a pressão continua baixa.', efeitos: bb ? {} : { vasovagal: 2 } });
      } else if (fc !== null && bb && !hipotenso(ctx)) {
        L.push({ id: 'fc_mascarada', nivel: 'info', texto: 'FC ' + fc + ' em uso de betabloqueador.', porque: 'A taquicardia pode estar escondida. Confira perfusão e pressão antes de se tranquilizar.', efeitos: {} });
      }

      if (sat !== null && sat < 90) {
        L.push({ id: 'spo2_grave', nivel: 'grave', texto: 'SpO2 ' + sat + '%: hipoxemia grave.', porque: 'O ar não chega ao alvéolo, por broncoespasmo ou por edema da via aérea alta.', efeitos: { anafilaxia: 2, crise_asma: 2, urticaria_aguda: -3, vasovagal: -2 } });
      } else if (spo2Isolada(ctx)) {
        L.push({ id: 'spo2_basal', nivel: 'atencao', texto: 'SpO2 ' + sat + '%, sem dispneia e com ausculta normal: comparar com o basal.', porque: 'Em DPOC ou tabagismo, pode ser o valor de sempre. Sozinha, não fecha critério de anafilaxia. Repita com o dedo aquecido e sem esmalte.', efeitos: {} });
      } else if (sat !== null && sat < 94) {
        L.push({ id: 'spo2_baixa', nivel: 'atencao', texto: 'SpO2 ' + sat + '%.', porque: 'Sugere envolvimento do pulmão. Compare com o basal se houver DPOC. Esmalte e extremidade fria falseiam para baixo.', efeitos: { anafilaxia: 1, crise_asma: 1, urticaria_aguda: -1 } });
      } else if (sat !== null && laringe(ctx)) {
        L.push({ id: 'spo2_falsa_calma', nivel: 'atencao', texto: 'SpO2 ' + sat + '% não garante a via aérea.', porque: 'No edema de laringe a saturação só cai quando a passagem está quase fechada. Voz, deglutição e estridor avisam antes.', efeitos: {} });
      }

      if (fr !== null && fr > 30) {
        L.push({ id: 'fr_alta', nivel: 'grave', texto: 'FR ' + fr + ' irpm.', porque: 'Acima de 30 é sinal de crise grave na asma (GINA 2025). Também aparece quando o choque reduz a entrega de oxigênio.', efeitos: { anafilaxia: 1, crise_asma: 2 } });
      }
      if (tax !== null && tax >= 38) {
        L.push({ id: 'febre', nivel: 'atencao', texto: 'Tax ' + br(tax, 1) + ' °C.', porque: 'Alergia imediata não costuma dar febre. Pense em infecção como gatilho da urticária. Com lesão de mucosa ou medicamento novo, pense em farmacodermia, e faça a vitropressão nas lesões. Antitérmico pode esconder.', efeitos: { farmacodermia_grave: 1, anafilaxia: -1 } });
      }
      if (gl !== null && gl < 15) {
        L.push({ id: 'glasgow', nivel: 'grave', texto: 'Glasgow ' + gl + '.', porque: 'Pode ser baixo fluxo cerebral ou hipoxemia. Anti-histamínico sedativo e hipoglicemia confundem.', efeitos: { anafilaxia: 1 } });
      }
      if (hgt !== null && hgt < 70) {
        L.push({ id: 'hgt_baixo', nivel: 'atencao', texto: 'Glicemia ' + hgt + ' mg/dL.', porque: 'Hipoglicemia causa sudorese, palidez e síncope e imita reação alérgica. Corrija antes de concluir. Corte de 70 mg/dL: Sociedade Brasileira de Diabetes, 2023.', efeitos: { vasovagal: -1 } });
      }
      if (peleContraditoria(ctx)) {
        L.push({ id: 'pele_contraditoria', nivel: 'atencao', texto: 'Pele: a pergunta diz que não há lesão longe da picada, mas o exame marca que há.', porque: 'Lesão longe da picada significa reação sistêmica e muda a conduta. Confira a pele e corrija um dos dois.', efeitos: {} });
      }
      return L;
    },

    // 11 ou 12 perguntas no caso simples; as demais só aparecem conforme as respostas. As de gravidade vêm primeiro.
    perguntas: [
      {
        id: 'dispneia', texto: 'Está com falta de ar?', essencial: true,
        porque: 'Se os mediadores chegaram ao pulmão, o brônquio fecha e a mucosa incha. A reação deixou de ser só da pele.',
        sim: { texto: 'Sobe anafilaxia; asma entra se não houver pele nem gatilho. Ausculte e veja a voz agora.', efeitos: { anafilaxia: 2, crise_asma: 2, urticaria_aguda: -3, reacao_local_picada: -2 }, soap: 'Refere dispneia.' },
        nao: { texto: 'Asma fica improvável. Anafilaxia ainda é possível por hipotensão ou sintoma abdominal.', efeitos: { crise_asma: -3, anafilaxia: -1, urticaria_aguda: 1 }, soap: 'Nega dispneia.' }
      },
      {
        id: 'voz_garganta', texto: 'Tem sinal de laringe (voz mudou, estridor ou dor ao engolir)?', essencial: true,
        porque: 'A laringe é a parte mais estreita da via aérea do adulto. Pouco edema nas pregas vocais já muda a voz, antes de cair a saturação.',
        sim: { texto: 'Via aérea em risco, por histamina ou por bradicinina. Placas, prurido e uso de IECA separam as duas.', efeitos: { anafilaxia: 2, angioedema_bradicinina: 2, angioedema_histaminergico: 1, urticaria_aguda: -3 }, soap: 'Sintoma laríngeo presente (alteração da voz, estridor ou dor ao engolir).' },
        nao: { texto: 'Edema de laringe menos provável agora. Se houver só sensação de aperto na garganta, examine a via aérea mesmo assim.', efeitos: { urticaria_aguda: 1 }, soap: 'Sem alteração da voz, estridor ou dor ao engolir.' }
      },
      {
        id: 'aperto_garganta', texto: 'Tem sensação de aperto na garganta?', essencial: false,
        se: function (ctx) { return nao(ctx, 'voz_garganta') && (sim(ctx, 'dispneia') || sim(ctx, 'inchaco_face') || sim(ctx, 'sincope') || sim(ctx, 'vomito_colica')); },
        porque: 'A sensação pode ser edema começando ou ansiedade. Quem separa as duas é o exame: voz, deglutição, língua e estridor.',
        sim: { texto: 'Examine a via aérea agora. A sensação sozinha não fecha critério.', efeitos: { anafilaxia: 1 }, soap: 'Refere sensação de aperto na garganta.' },
        nao: { texto: 'Mantenha a reavaliação da voz se houver inchaço.', efeitos: {}, soap: 'Nega sensação de aperto na garganta.' }
      },
      {
        id: 'sincope', texto: 'Desmaiou ou quase desmaiou?', essencial: true,
        porque: 'O cérebro apaga quando a pressão cai. Na anafilaxia ela cai porque o plasma vaza; no reflexo vagal, porque o coração desacelera e o vaso relaxa.',
        sim: { texto: 'Anafilaxia ou vasovagal. A próxima pergunta é como foi o desmaio; meça a pressão deitado.', efeitos: { anafilaxia: 2, vasovagal: 2, urticaria_aguda: -2, reacao_local_picada: -2 }, soap: 'Refere síncope ou pré-síncope.' },
        nao: { texto: 'Vasovagal sai da lista. A pressão medida continua necessária.', efeitos: { vasovagal: -3 }, soap: 'Nega síncope e pré-síncope.' }
      },
      {
        id: 'prodromo_vagal', texto: 'O desmaio veio logo após dor, medo ou calor, com recuperação rápida ao deitar?', essencial: false,
        se: function (ctx) { return sim(ctx, 'sincope'); },
        porque: 'Deitar devolve sangue ao coração e desfaz o reflexo vagal. Na anafilaxia o volume saiu do vaso, então deitar ajuda, mas não resolve.',
        sim: { texto: 'Sobe vasovagal, se a pressão já normalizou e não há placas nem sibilos.', efeitos: { vasovagal: 3, anafilaxia: -1 }, soap: 'Síncope após dor, medo ou calor, com recuperação rápida em decúbito.' },
        nao: { texto: 'Desce vasovagal. Com exposição a alérgeno, trate como anafilaxia; sem ela, faça ECG e procure outra causa.', efeitos: { vasovagal: -2, anafilaxia: 1 }, soap: 'Síncope sem gatilho vagal evidente ou sem recuperação rápida em decúbito.' }
      },
      {
        id: 'injecao_procedimento', texto: 'O desmaio veio logo após injeção, punção ou outro procedimento?', essencial: false,
        se: function (ctx) { return sim(ctx, 'prodromo_vagal') && sim(ctx, 'gatilho_medicamento'); },
        porque: 'A agulha pode causar reflexo vagal, e o medicamento injetado pode causar anafilaxia. As duas começam em minutos.',
        sim: { texto: 'Vasovagal ganha força se pele, pulmão e voz estiverem normais e a FC estiver baixa. Remeça a PA deitado em 1 a 2 min.', efeitos: { vasovagal: 1 }, soap: 'Síncope logo após injeção, punção ou procedimento.' },
        nao: { texto: 'Sem agulha ou procedimento, a exposição ao medicamento pesa mais para anafilaxia.', efeitos: { anafilaxia: 1 }, soap: 'Síncope sem relação com injeção, punção ou procedimento.' }
      },
      {
        id: 'vomito_colica', texto: 'Tem cólica abdominal forte ou vômitos repetidos?', essencial: true,
        porque: 'O intestino é rico em mastócitos: a histamina contrai a musculatura e incha a parede. No angioedema hereditário, o edema da alça também dói.',
        sim: { texto: 'Com pele acometida, já fecha critério de anafilaxia. Sem placas e com crises repetidas, pense em angioedema hereditário.', efeitos: { anafilaxia: 2, angioedema_bradicinina: 1, urticaria_aguda: -2 }, soap: 'Refere cólica abdominal intensa ou vômitos repetidos.' },
        nao: { texto: 'Um sistema a menos envolvido.', efeitos: { urticaria_aguda: 1 }, soap: 'Nega cólica abdominal intensa e vômitos repetidos.' }
      },
      {
        id: 'placas_pele', texto: 'Tem placas vermelhas e elevadas na pele?', essencial: true,
        porque: 'A placa é plasma que vazou na derme por ação da histamina. A bradicinina não faz placa.',
        sim: { texto: 'O mecanismo é histaminérgico. Falta saber se passou da pele.', efeitos: { urticaria_aguda: 3, anafilaxia: 1, angioedema_histaminergico: 1, angioedema_bradicinina: -3, vasovagal: -2, crise_asma: -1 }, soap: 'Refere placas eritematosas e elevadas na pele.' },
        nao: { texto: 'Urticária sai. Anafilaxia continua possível: pode não haver lesão de pele. Com inchaço isolado, sobe bradicinina.', efeitos: { urticaria_aguda: -3, angioedema_bradicinina: 1, crise_asma: 1, vasovagal: 1 }, soap: 'Nega placas na pele.' }
      },
      {
        id: 'prurido', texto: 'Está com coceira?', essencial: true,
        porque: 'A histamina estimula as fibras nervosas da coceira. A bradicinina incha sem coçar.',
        sim: { texto: 'Favorece histamina. Coceira em palma, planta ou couro cabeludo pode vir antes das placas.', efeitos: { urticaria_aguda: 2, anafilaxia: 1, angioedema_histaminergico: 2, reacao_local_picada: 1, angioedema_bradicinina: -3, vasovagal: -1 }, soap: 'Refere prurido.' },
        nao: { texto: 'Inchaço sem coceira aponta para bradicinina; pele que dói sem coçar, para farmacodermia ou vasculite.', efeitos: { urticaria_aguda: -2, angioedema_histaminergico: -2, angioedema_bradicinina: 2, farmacodermia_grave: 1 }, soap: 'Nega prurido.' }
      },
      {
        id: 'placas_fixas', texto: 'Alguma placa está no mesmo lugar há mais de 24 horas?', essencial: false,
        se: function (ctx) { return sim(ctx, 'placas_pele') && !!ctx && ctx.tempo === 'dias'; },
        porque: 'Na urticária o líquido é reabsorvido e a placa some em até 24 h, mesmo que surjam outras. Se ela fica, há inflamação do vaso ou lesão da epiderme.',
        sim: { texto: 'Não é urticária comum. Faça a vitropressão e examine as mucosas.', efeitos: { urticaria_aguda: -2, farmacodermia_grave: 1 }, soap: 'Lesão cutânea fixa por mais de 24 horas.' },
        nao: { texto: 'Lesões que migram confirmam urticária.', efeitos: { urticaria_aguda: 2, farmacodermia_grave: -1 }, soap: 'Lesões migratórias, com duração individual menor que 24 horas.' }
      },
      {
        id: 'inchaco_face', texto: 'Tem inchaço na face, nos lábios ou na língua?', essencial: true,
        porque: 'Nessas áreas o tecido é frouxo e acumula líquido com facilidade. Língua inchada pode ocupar a orofaringe.',
        sim: { texto: 'É angioedema. Placas, prurido e IECA dizem qual mecanismo e, portanto, qual tratamento funciona.', efeitos: { angioedema_histaminergico: 3, angioedema_bradicinina: 3, anafilaxia: 1, vasovagal: -2, crise_asma: -2 }, soap: 'Refere edema de face, lábios ou língua.' },
        nao: { texto: 'Angioedema pouco provável.', efeitos: { angioedema_histaminergico: -3, angioedema_bradicinina: -2 }, soap: 'Nega edema de face, lábios e língua.' }
      },
      {
        id: 'edema_lingua', texto: 'O inchaço é na língua ou dentro da boca?', essencial: true,
        se: function (ctx) { return sim(ctx, 'inchaco_face'); },
        porque: 'Lábio e pálpebra incham para fora. Língua e assoalho da boca incham para dentro e ocupam o espaço por onde o ar passa.',
        sim: { texto: 'Via aérea em risco, qualquer que seja o mecanismo. Examine agora e prepare o material.', efeitos: { anafilaxia: 1, angioedema_bradicinina: 1, urticaria_aguda: -2 }, soap: 'Edema de língua ou de cavidade oral.' },
        nao: { texto: 'Risco menor. Repita o exame da língua e da voz durante a observação.', efeitos: {}, soap: 'Sem edema de língua ou de cavidade oral.' }
      },
      {
        id: 'gatilho_medicamento', texto: 'Usou nas horas anteriores algum medicamento que não é de uso contínuo?', essencial: true,
        porque: 'Antibiótico, AINE e contraste são gatilhos frequentes no adulto. Medicamento de uso contínuo fica fora daqui porque o IECA age por outro caminho.',
        sim: { texto: 'Alérgeno provável: com hipotensão, broncoespasmo ou edema de laringe, o critério fecha mesmo sem placas. Anote o nome e suspenda.', efeitos: { anafilaxia: 1, urticaria_aguda: 1, angioedema_histaminergico: 1, angioedema_bradicinina: -1 }, soap: 'Uso de medicamento não habitual nas horas anteriores ao quadro.' },
        nao: { texto: 'Desce reação a medicamento. Siga para alimento e picada.', efeitos: {}, soap: 'Nega uso de medicamento não habitual nas horas anteriores.' }
      },
      {
        id: 'gatilho_alimento', texto: 'Comeu algum alimento suspeito nas horas anteriores?', essencial: true,
        porque: 'O alérgeno alimentar precisa ser digerido e absorvido, então o quadro costuma surgir em minutos a poucas horas. Camarão, peixe, amendoim, castanhas, leite e ovo são exemplos.',
        sim: { texto: 'Alérgeno provável: aplique o critério sem exigir placas. Como a absorção continua, observe por mais tempo.', efeitos: { anafilaxia: 1, urticaria_aguda: 1, angioedema_histaminergico: 1, angioedema_bradicinina: -1 }, soap: 'Ingestão de alimento suspeito nas horas anteriores ao quadro.' },
        nao: { texto: 'Desce alergia alimentar.', efeitos: {}, soap: 'Nega ingestão de alimento suspeito.' }
      },
      {
        id: 'gatilho_picada', texto: 'Foi picado por inseto pouco antes?', essencial: true,
        porque: 'O veneno entra direto no tecido e chega rápido à circulação. Abelha, vespa e formiga podem causar desde reação local até choque sem placas.',
        sim: { texto: 'Se tudo está em volta da picada, é reação local. Se há sintoma longe dela, pense em anafilaxia.', efeitos: { reacao_local_picada: 3, anafilaxia: 1, angioedema_bradicinina: -1 }, soap: 'Picada de inseto antes do início do quadro.' },
        nao: { texto: 'Reação a picada sai da lista.', efeitos: { reacao_local_picada: -3 }, soap: 'Nega picada de inseto.' }
      },
      {
        id: 'placas_longe', texto: 'As placas ou a coceira aparecem longe do local da picada?', essencial: true,
        se: function (ctx) { return sim(ctx, 'gatilho_picada') && (sim(ctx, 'placas_pele') || sim(ctx, 'prurido')); },
        porque: 'Em volta da picada, a causa é o veneno no local. Longe dela, os mediadores já circulam pelo sangue.',
        sim: { texto: 'É reação sistêmica na pele. Com outro sistema envolvido, fecha critério de anafilaxia.', efeitos: { anafilaxia: 1, urticaria_aguda: 1, reacao_local_picada: -3 }, soap: 'Placas ou prurido à distância do local da picada.' },
        nao: { texto: 'Reação local: não conta como pele no critério de anafilaxia.', efeitos: { reacao_local_picada: 3, urticaria_aguda: -3, anafilaxia: -1 }, soap: 'Lesão e prurido restritos ao local da picada.' }
      },
      {
        id: 'picada_boca', texto: 'A picada foi na boca ou na garganta?', essencial: true,
        se: function (ctx) { return sim(ctx, 'gatilho_picada'); },
        porque: 'Ali, até uma reação só local pode ocupar a passagem do ar.',
        sim: { texto: 'Não liberar de imediato. Examine a via aérea e repita durante a observação.', efeitos: { anafilaxia: 1 }, soap: 'Picada em cavidade oral ou orofaringe.' },
        nao: { texto: 'O edema local não ameaça a via aérea.', efeitos: {}, soap: 'Picada fora da cavidade oral e da orofaringe.' }
      },
      {
        id: 'muitas_picadas', texto: 'Foram muitas picadas?', essencial: true,
        se: function (ctx) { return sim(ctx, 'gatilho_picada'); },
        porque: 'Muito veneno lesa músculo, hemácia e rim, mesmo em quem não tem alergia. O dano pode aparecer horas depois.',
        sim: { texto: 'Pense em envenenamento, além de alergia. Observe a diurese e a cor da urina e peça os exames.', efeitos: { anafilaxia: 1 }, soap: 'Múltiplas picadas de inseto.' },
        nao: { texto: 'Efeito tóxico do veneno pouco provável.', efeitos: {}, soap: 'Picada única ou em pequeno número.' }
      },
      {
        id: 'gatilho_tempo', texto: 'Começou em minutos a poucas horas depois da exposição?', essencial: true,
        se: exposto,
        porque: 'O mastócito já tem a histamina pronta e reage rápido. Sem essa relação de tempo, a exposição pode ser coincidência.',
        sim: { texto: 'Alérgeno provável: vale o critério que dispensa lesão de pele.', efeitos: { anafilaxia: 1 }, soap: 'Início em minutos a poucas horas após a exposição.' },
        nao: { texto: 'A exposição perde peso como gatilho. Procure outra causa.', efeitos: { anafilaxia: -1 }, soap: 'Sem relação temporal próxima com a exposição.' }
      },
      {
        id: 'aine_minutos', texto: 'Piorou em minutos a 2 horas depois do anti-inflamatório?', essencial: true,
        se: function (ctx) { return tem(ctx, 'aine_recente'); },
        porque: 'Ao bloquear a COX-1, o AINE aumenta os leucotrienos. Em quem é sensível, eles fecham o brônquio e incham a pele em pouco tempo.',
        sim: { texto: 'Conta como gatilho: com broncoespasmo, trate como anafilaxia e não só como asma. Suspenda AINE e AAS.', efeitos: { anafilaxia: 2, crise_asma: 1, angioedema_bradicinina: -1 }, soap: 'Piora em minutos a 2 horas após uso de anti-inflamatório.' },
        nao: { texto: 'AINE pouco provável como gatilho desta crise.', efeitos: {}, soap: 'Sem relação temporal próxima com o anti-inflamatório.' }
      },
      {
        id: 'febre_bolhas_mucosa', texto: 'Tem bolha ou ferida na boca, nos olhos ou nos genitais?', essencial: true,
        // Farmacodermia não surge em até 2 h: nesse caso só pergunta se houver febre ou mucosa alterada.
        se: function (ctx) { var t = sv(ctx, 'tax'); return !ctx || ctx.tempo !== 'minutos' || (t !== null && t >= 38) || alterado(ctx, 'mucosas'); },
        porque: 'Mucosa se renova rápido e sofre cedo quando o linfócito ataca o epitélio. A histamina incha a mucosa, mas não abre ferida.',
        sim: { texto: 'Pense em farmacodermia grave. Pergunte por medicamento novo e faça o sinal de Nikolsky.', efeitos: { farmacodermia_grave: 3, urticaria_aguda: -3, angioedema_histaminergico: -1 }, soap: 'Refere bolha ou lesão erosiva em mucosa.' },
        nao: { texto: 'Farmacodermia grave fica pouco provável.', efeitos: { farmacodermia_grave: -3 }, soap: 'Nega bolhas e lesões em mucosas.' }
      },
      {
        id: 'medicamento_semanas', texto: 'Começou algum medicamento novo nos últimos 2 meses?', essencial: true,
        se: function (ctx) {
          var t = sv(ctx, 'tax');
          return sim(ctx, 'febre_bolhas_mucosa') || alterado(ctx, 'mucosas') || alterado(ctx, 'nikolsky') || sim(ctx, 'placas_fixas') || (t !== null && t >= 38);
        },
        porque: 'O linfócito T leva dias para reconhecer o medicamento e se multiplicar. No Stevens-Johnson, o mais provável é de 5 a 28 dias após o início; no DRESS, de 2 a 8 semanas.',
        sim: { texto: 'Suspenda o suspeito já: a retirada precoce reduz o risco de morte. Com febre e exantema, pense em DRESS mesmo sem ferida em mucosa.', efeitos: { farmacodermia_grave: 3 }, soap: 'Início de medicamento novo nos últimos 2 meses.' },
        nao: { texto: 'Desce farmacodermia, mas não descarta. Considere herpes, outras infecções e pênfigo.', efeitos: { farmacodermia_grave: -1 }, soap: 'Nega início de medicamento novo nos últimos 2 meses.' }
      },
      {
        id: 'ja_usou_adrenalina', texto: 'Recebeu adrenalina antes desta avaliação?', essencial: true,
        porque: 'O efeito dura pouco e pode sumir antes da reação. O exame normal de agora pode ser efeito do remédio.',
        sim: { texto: 'Mantenha em observação mesmo sem sintomas e conte o tempo desde a resolução deles.', efeitos: { anafilaxia: 2 }, soap: 'Recebeu adrenalina antes desta avaliação.' },
        nao: { texto: 'O exame de agora mostra a evolução natural. Se fechar critério, a adrenalina IM é a primeira medida.', efeitos: {}, soap: 'Sem uso de adrenalina antes desta avaliação.' }
      },
      {
        id: 'duas_doses', texto: 'Precisou de mais de uma dose de adrenalina?', essencial: true,
        se: function (ctx) { return sim(ctx, 'ja_usou_adrenalina'); },
        porque: 'Quem precisou repetir teve liberação maior ou mais longa de mediadores, e os sintomas têm mais chance de voltar.',
        sim: { texto: 'Observe pelo menos 6 h; pelo menos 12 h se foram mais de duas. Sem resposta a duas doses, trate como refratária.', efeitos: { anafilaxia: 1 }, soap: 'Necessidade de mais de uma dose de adrenalina.' },
        nao: { texto: 'Boa resposta a uma dose: risco menor de reação bifásica.', efeitos: {}, soap: 'Recebeu dose única de adrenalina.' }
      }
    ],

    exame: [
      {
        id: 'estado_geral', sistema: 'Geral', manobra: 'Estado geral e posição',
        como: 'Observe antes de tocar: posição escolhida, fala, cor e agitação. Não faça o paciente levantar ou andar para avaliar.',
        essencial: true, porque: 'Quem não consegue deitar tem problema na via aérea ou no pulmão. Ficar de pé no choque esvazia o coração e pode levar à parada.',
        normal: { soap: 'Bom estado geral, conversando sem esforço, sem palidez ou agitação.', efeitos: { urticaria_aguda: 1, anafilaxia: -1 } },
        alterado: { texto: 'Agitação ou sonolência podem ser hipoxemia ou baixo fluxo. Trate antes de completar a história.', soap: 'Estado geral comprometido.', efeitos: { anafilaxia: 2, urticaria_aguda: -2 } }
      },
      {
        id: 'via_aerea', sistema: 'Via aérea', manobra: 'Voz, deglutição e língua',
        como: 'Peça uma frase longa e ouça a voz. Peça para engolir a saliva. Veja língua, úvula e assoalho da boca. Ouça o pescoço à procura de estridor. Não force o abaixador.',
        essencial: true, porque: 'Rouquidão, saliva acumulada e estridor mostram edema em alturas diferentes e surgem antes da queda da saturação.',
        normal: { soap: 'Voz preservada, deglute saliva, sem edema de língua ou úvula, sem estridor.', efeitos: { urticaria_aguda: 1, angioedema_bradicinina: -1 } },
        alterado: { texto: 'Via aérea em risco. Prepare a intubação e a via cirúrgica enquanto ainda há tempo.', soap: 'Via aérea com sinal de obstrução alta (alteração da voz, da deglutição, edema de língua ou úvula, ou estridor).', efeitos: { anafilaxia: 2, angioedema_bradicinina: 2, urticaria_aguda: -3 } }
      },
      {
        id: 'ausculta_pulmonar', sistema: 'Respiratório', manobra: 'Ausculta pulmonar',
        como: 'Ausculte na frente e atrás, pedindo expiração prolongada. Compare os lados.',
        essencial: true, porque: 'O sibilo é ar passando por brônquio estreito. Se quase não há som, pode não haver ar passando.',
        normal: { soap: 'Murmúrio vesicular presente bilateralmente, sem ruídos adventícios.', efeitos: { crise_asma: -3, anafilaxia: -1 } },
        alterado: { texto: 'Broncoespasmo. Após alérgeno provável, é anafilaxia mesmo sem placas; a adrenalina vem antes do salbutamol. Se o achado for redução do murmúrio vesicular, edite a frase do SOAP.', soap: 'Sibilos à ausculta.', efeitos: { crise_asma: 3, anafilaxia: 2, urticaria_aguda: -3, vasovagal: -2 } }
      },
      {
        id: 'perfusao', sistema: 'Circulatório', manobra: 'Enchimento capilar e temperatura das extremidades',
        como: 'Com a mão na altura do coração, pressione a polpa do dedo por 5 segundos e solte. Compare com o esterno se a mão estiver fria. Demora acima de cerca de 2 segundos sugere má perfusão (corte não confirmado nas fontes abertas).',
        essencial: true, porque: 'O corpo desvia sangue da pele antes de a pressão cair. É útil com betabloqueador. Atenção: na fase inicial, com vaso dilatado, a mão pode estar quente e o enchimento rápido.',
        normal: { soap: 'Extremidades aquecidas, enchimento capilar normal, pulsos cheios.', efeitos: { urticaria_aguda: 1 } },
        alterado: { texto: 'Sugere choque, mesmo com FC normal. Deite o paciente e meça a pressão de novo.', soap: 'Má perfusão periférica, com enchimento capilar lentificado.', efeitos: { anafilaxia: 3, urticaria_aguda: -3, reacao_local_picada: -2 } }
      },
      {
        id: 'pele', sistema: 'Pele', manobra: 'Inspeção de toda a pele: urticária ou rubor disseminado (longe da picada, se houve)',
        como: 'Descubra tronco, dobras e couro cabeludo. Marque como alterado só se houver lesão LONGE da picada. A reação em volta dela vai no item "Pele no local da picada", que aparece quando a picada é marcada.',
        essencial: true, porque: 'As placas podem estar escondidas pela roupa. Achar uma delas longe do local de contato mostra que a reação foi para a circulação.',
        normal: { soap: 'Pele sem urticária ou rubor disseminado.', efeitos: { urticaria_aguda: -3 } },
        alterado: { texto: 'Reação histaminérgica sistêmica na pele. Agora defina se há outro sistema envolvido. Se for só rubor, sem placas, edite a frase do SOAP.', soap: 'Placas urticariformes disseminadas.', efeitos: { urticaria_aguda: 3, anafilaxia: 1, angioedema_bradicinina: -3, reacao_local_picada: -2, vasovagal: -2 } }
      },
      {
        id: 'pele_local', sistema: 'Pele', manobra: 'Pele no local da picada',
        se: function (ctx) { return sim(ctx, 'gatilho_picada'); },
        como: 'Contorne a borda do eritema com caneta e anote a hora. Procure ferrão, pus e flutuação. Confira pulso e sensibilidade depois da lesão.',
        essencial: false, porque: 'A marca mostra se a lesão cresce. Crescer nas primeiras 48 h é esperado na inflamação; pus, febre ou piora tardia sugerem infecção.',
        normal: { soap: 'Local da picada sem eritema ou edema relevantes.', efeitos: {} },
        alterado: { texto: 'Reação local. Só ela não conta como pele no critério de anafilaxia.', soap: 'Eritema e edema no local da picada.', efeitos: { reacao_local_picada: 2 } }
      },
      {
        id: 'vitropressao', sistema: 'Pele', manobra: 'Vitropressão (diascopia)',
        se: function (ctx) { return sim(ctx, 'placas_fixas') || ((sim(ctx, 'placas_pele') || alterado(ctx, 'pele')) && mauEstado(ctx)); },
        como: 'Pressione a lesão com um copo ou lâmina transparente e veja se ela some. Procure também pontos vermelhos na conjuntiva: em pele negra a púrpura é mais difícil de ver.',
        essencial: true, porque: 'Na urticária o sangue está dentro do vaso e some com a pressão. Se saiu do vaso, a mancha fica: é púrpura.',
        normal: { soap: 'Lesões desaparecem à vitropressão.', efeitos: { urticaria_aguda: 1, purpura_febril: -3 } },
        alterado: { texto: 'Púrpura: pense em vasculite. Com febre e queda do estado geral, pense em infecção grave, como meningococcemia.', soap: 'Lesões que não desaparecem à vitropressão.', efeitos: { purpura_febril: 3, urticaria_aguda: -3 } }
      },
      {
        id: 'nikolsky', sistema: 'Pele', manobra: 'Sinal de Nikolsky',
        se: function (ctx) { return sim(ctx, 'febre_bolhas_mucosa') || alterado(ctx, 'mucosas'); },
        como: 'Com o dedo enluvado, faça pressão lateral leve na pele avermelhada. É positivo se a epiderme desliza ou se solta. Teste um ponto só.',
        essencial: true, porque: 'Se o queratinócito morreu, a epiderme perde a aderência e se solta com pouca força. Também é positivo no pênfigo.',
        normal: { soap: 'Sinal de Nikolsky ausente.', efeitos: { farmacodermia_grave: -1 } },
        alterado: { texto: 'Há descolamento da epiderme. Estime a área e organize a transferência.', soap: 'Sinal de Nikolsky presente.', efeitos: { farmacodermia_grave: 3, urticaria_aguda: -3 } }
      },
      {
        id: 'mucosas', sistema: 'Mucosas', manobra: 'Boca, conjuntiva e genitais',
        como: 'Procure erosão, bolha, crosta no lábio e olho vermelho com secreção. Examine genitais se houver queixa ou lesão em outra mucosa. Edema sem ferida é registrado na via aérea.',
        essencial: true, porque: 'Ferida em mucosa separa a lesão do epitélio (farmacodermia) do simples vazamento de líquido (alergia).',
        normal: { soap: 'Mucosas íntegras, sem erosões ou bolhas.', efeitos: { farmacodermia_grave: -3 } },
        alterado: { texto: 'Suspeite de Stevens-Johnson. O olho precisa de avaliação cedo, pelo risco de sequela.', soap: 'Erosões ou bolhas em mucosa.', efeitos: { farmacodermia_grave: 3, urticaria_aguda: -3 } }
      },
      {
        id: 'ausculta_cardiaca', sistema: 'Cardiovascular', manobra: 'Ausculta cardíaca e ritmo',
        como: 'Ausculte os quatro focos e compare o ritmo com o pulso.',
        essencial: false, porque: 'Sopro ou ritmo irregular mudam a leitura da síncope. A alergia também pode causar isquemia coronariana, por vasoespasmo.',
        normal: { soap: 'Ritmo cardíaco regular em dois tempos, bulhas normofonéticas, sem sopros.', efeitos: {} },
        alterado: { texto: 'Faça ECG. A síncope pode ser cardíaca.', soap: 'Ausculta cardíaca alterada.', efeitos: { vasovagal: -2 } }
      },
      {
        id: 'abdome', sistema: 'Abdome', manobra: 'Palpação e descompressão',
        se: function (ctx) { return sim(ctx, 'vomito_colica') || tem(ctx, 'angioedema_previo'); },
        como: 'Palpe do ponto menos doloroso para o mais doloroso. Pesquise defesa involuntária.',
        essencial: false, porque: 'Na anafilaxia há cólica com abdome mole. No angioedema hereditário a alça incha e dói muito, em geral sem irritar o peritônio.',
        normal: { soap: 'Abdome flácido, sem sinais de irritação peritoneal.', efeitos: {} },
        alterado: { texto: 'Defesa ou descompressão dolorosa: procure abdome agudo, não atribua à alergia.', soap: 'Abdome doloroso, com sinal de irritação peritoneal.', efeitos: { anafilaxia: -1 } }
      },
      {
        id: 'neurologico', sistema: 'Neurológico', manobra: 'Consciência e déficit focal',
        se: function (ctx) { return sim(ctx, 'sincope') || abaixo(ctx, 'glasgow', 15); },
        como: 'Avalie orientação, fala, face e força nos quatro membros. Procure mordida de língua e trauma da queda.',
        essencial: false, porque: 'No vasovagal a lucidez volta logo. Confusão prolongada aponta para baixo fluxo mantido, crise convulsiva ou hipoglicemia.',
        normal: { soap: 'Consciência preservada, sem déficit neurológico focal.', efeitos: { vasovagal: 1 } },
        alterado: { texto: 'Não é vasovagal simples. Confira glicemia, pressão e saturação.', soap: 'Alteração da consciência ou déficit neurológico focal.', efeitos: { vasovagal: -3, anafilaxia: 1 } }
      }
    ],

    // A ordem vale: entre hipóteses graves, o app mostra primeiro o critério que vem antes nesta lista.
    criterios: [
      {
        id: 'purpura_febril', hipotese: 'purpura_febril', titulo: 'Púrpura com febre ou mau estado geral',
        quando: function (ctx) { return purpuraGrave(ctx) && !purpuraComAnafilaxia(ctx); },
        explicacao: function (ctx) {
          return 'A lesão não some à vitropressão, e há febre ou mau estado geral. O sangue saiu do vaso: a histamina não faz isso. Antibiótico e transferência agora, sem esperar exame.' +
            (hipotenso(ctx) ? ' A pressão baixa aqui aponta para choque séptico.' : '');
        },
        fonte: 'nice240'
      },
      {
        id: 'wao_1', hipotese: 'anafilaxia', titulo: 'Critério 1 da WAO 2020: pele ou mucosa e mais um sistema',
        quando: criterio1,
        explicacao: function (ctx) {
          var a = [];
          if (respiratorio(ctx)) { a.push('respiratório'); }
          if (circulatorio(ctx)) { a.push('circulatório'); }
          if (sim(ctx, 'vomito_colica')) { a.push('gastrointestinal'); }
          var t = 'Há acometimento de pele ou mucosa e também ' + (a.length ? a.join(', ') : 'de outro sistema') + '. A reação deixou de ser local: adrenalina IM agora.';
          if (tem(ctx, 'ieca_bra') && sim(ctx, 'inchaco_face')) { t += ' Usa IECA/BRA: se não melhorar com adrenalina, pense em bradicinina.'; }
          if (perfilFarmacodermia(ctx)) { t += ' Há também suspeita de farmacodermia: as duas condutas correm juntas.'; }
          return t + avisoTempo(ctx);
        },
        fonte: 'wao2020'
      },
      {
        id: 'wao_2', hipotese: 'anafilaxia', titulo: 'Critério 2 da WAO 2020: alérgeno provável, mesmo sem lesão de pele',
        quando: criterio2,
        explicacao: function (ctx) {
          if (perfilVagal(ctx)) {
            return 'O critério formal está fechado pela hipotensão após medicamento, mas tudo aponta para reflexo vagal: agulha ou procedimento, pródromo, FC baixa, pele e pulmão normais. Deite, eleve as pernas e remeça a PA em 1 a 2 min, com a adrenalina na mão. PAS ainda abaixo de 90 ou qualquer sinal novo: adrenalina IM. Confirme que não há mastocitose nem anafilaxia prévia.';
          }
          var a = [];
          if (hipotenso(ctx)) { a.push('hipotensão'); }
          if (alterado(ctx, 'ausculta_pulmonar')) { a.push('broncoespasmo'); }
          if (laringe(ctx)) { a.push('acometimento da laringe'); }
          return 'Exposição a alérgeno conhecido ou muito provável, com ' + (a.length ? a.join(', ') : 'um sinal maior') + '. Um só desses sinais basta; não espere aparecer placa. Confirme se a exposição é mesmo suspeita para este paciente.' + avisoTempo(ctx);
        },
        fonte: 'wao2020'
      },
      {
        id: 'bradicinina_via_aerea', hipotese: 'angioedema_bradicinina', titulo: 'Perfil de bradicinina com via aérea em risco (regra do app, não é critério formal)',
        quando: function (ctx) { return perfilBradicinina(ctx) && !criterio2(ctx) && (respiratorio(ctx) || viaAereaEmRisco(ctx)); },
        explicacao: function () {
          return 'Inchaço sem placas, sem prurido e sem alérgeno, com pressão e ausculta normais, em quem usa IECA/BRA ou tem crises repetidas sem placas. Por definição formal também caberia em anafilaxia. Se houver dúvida, faça uma dose de adrenalina IM, mas não espere por ela para proteger a via aérea.';
        },
        fonte: 'bernstein2017'
      },
      {
        id: 'purpura_febril_junto', hipotese: 'purpura_febril', titulo: 'Púrpura com febre ou mau estado geral, junto com critério de anafilaxia',
        quando: function (ctx) { return purpuraGrave(ctx) && purpuraComAnafilaxia(ctx); },
        explicacao: function () {
          return 'Há gatilho ou prurido com critério de anafilaxia, e também púrpura com sinal de infecção grave. Trate os dois: adrenalina IM primeiro, porque age em minutos, e antibiótico logo depois, antes da transferência.';
        },
        fonte: 'nice240'
      },
      {
        id: 'dress', hipotese: 'farmacodermia_grave', titulo: 'Febre e medicamento novo: suspeita de DRESS (regra do app, não é critério formal)',
        quando: perfilDress,
        explicacao: function () {
          return 'Febre com lesão de pele ou quadro de mais de 24 h, em quem começou remédio novo nos últimos 2 meses. Suspenda o remédio suspeito, colha os exames e encaminhe. O DRESS costuma surgir de 2 a 8 semanas após o início: se o remédio começou há poucos dias, ele fica menos provável e infecção ganha força.';
        },
        fonte: 'dress2023'
      },
      {
        id: 'adrenalina_previa', hipotese: 'anafilaxia', titulo: 'Já recebeu adrenalina',
        quando: function (ctx) { return sim(ctx, 'ja_usou_adrenalina'); },
        explicacao: function () {
          return 'Tratada como anafilaxia até prova em contrário (regra do app, não é critério formal): a adrenalina pode ter apagado os sinais. Se quem aplicou não tinha critério, você pode escolher outra hipótese; a observação continua valendo.';
        },
        fonte: 'nice258'
      },
      {
        id: 'picada_local', hipotese: 'reacao_local_picada', titulo: 'Reação só no local da picada (regra do app, não é critério formal)',
        quando: picadaSoLocal,
        explicacao: function () {
          return 'Placas e prurido ficam em volta da picada, e os sintomas de outros sistemas foram negados. É inflamação local, não urticária.';
        },
        fonte: 'picada2016'
      }
    ],

    redflags: [
      { id: 'rf_adrenalina', quando: usouAdrenalina, texto: 'Recebeu adrenalina: não dar alta antes de cumprir a observação.', acao: 'Mesmo sem sintomas, observe pelo tempo da anafilaxia: o remédio pode estar segurando o quadro.', fonte: 'nice258' },
      { id: 'rf_purpura', quando: purpuraGrave, texto: 'Púrpura com febre ou mau estado geral: suspeita de meningococcemia ou sepse.', acao: 'Transferência de emergência. Antibiótico agora, sem esperar exame nem atrasar o transporte: ceftriaxona 2 g EV (Guia do Ministério da Saúde, a conferir), se não houver alergia grave a cefalosporina ou penicilina. Precaução por gotículas e notificação.', fonte: 'msMeningo' },
      { id: 'rf_dress', quando: perfilDress, texto: 'Febre, exantema e medicamento novo: pensar em DRESS.', acao: 'Suspenda o suspeito. Peça hemograma com diferencial, função hepática e renal, e encaminhe para avaliação hospitalar: fígado e rim podem ser atingidos. A eosinofilia pode demorar 1 a 2 semanas.', fonte: 'dress2023' },
      { id: 'rf_possivel_anafilaxia', quando: function (ctx) { return temGatilho(ctx) && (sim(ctx, 'sincope') || alterado(ctx, 'perfusao')) && !hipotenso(ctx) && !criterio1(ctx) && !criterio2(ctx) && !(perfilVagal(ctx) && sv(ctx, 'pas') !== null) && !vagalResolvido(ctx); }, texto: 'Possível anafilaxia: síncope ou má perfusão após exposição.', acao: 'Não fecha critério formal, mas a pressão pode já ter subido ou não ter sido medida. Deite, meça a PA e, na dúvida, adrenalina IM.', fonte: 'rcuk2021' },
      { id: 'rf_picada_boca', quando: function (ctx) { return sim(ctx, 'picada_boca'); }, texto: 'Picada na boca ou na garganta.', acao: 'Observe com exame repetido de língua, voz e deglutição. O edema local pode crescer por horas.', fonte: 'picada2016' },
      { id: 'rf_muitas_picadas', quando: function (ctx) { return sim(ctx, 'muitas_picadas'); }, texto: 'Muitas picadas: risco do próprio veneno.', acao: 'Hidrate, acompanhe diurese e cor da urina e avalie rim, músculo e hemólise nos exames. Observe por pelo menos 6 h. No adulto, o efeito tóxico costuma vir com mais de 100 picadas.', fonte: 'msHimenopteros' },
      { id: 'rf_via_aerea', quando: viaAereaEmRisco,texto: 'Sinal de obstrução alta: voz, deglutição, língua ou estridor.', acao: 'Fique ao lado do paciente, separe o material de via aérea difícil e a via cirúrgica e acione a transferência cedo.', fonte: 'aeh2022' },
      { id: 'rf_hipotensao_gestante', quando: function (ctx) { return hipotenso(ctx) && ladoEsquerdo(ctx); }, texto: 'Hipotensão na gestação: PAS abaixo de 90 mmHg ou queda acima de 30% da habitual.', acao: 'Deite sobre o lado esquerdo, para o útero não comprimir a veia cava, e não deixe levantar. Se houver suspeita de alergia, adrenalina IM e volume.', fonte: 'rcuk2021' },
      { id: 'rf_hipotensao', quando: function (ctx) { return hipotenso(ctx) && !ladoEsquerdo(ctx); }, texto: 'Hipotensão: PAS abaixo de 90 mmHg ou queda acima de 30% da habitual.', acao: 'Deite com as pernas elevadas e não deixe levantar. Se houver suspeita de alergia, adrenalina IM e volume.', fonte: 'wao2020' },
      { id: 'rf_choque_mascarado', quando: function (ctx) { var fc = sv(ctx, 'fc'); return tem(ctx, 'betabloqueador') && circulatorio(ctx) && fc !== null && fc <= 100; }, texto: 'Sinal de choque com FC normal em uso de betabloqueador.', acao: 'Não se tranquilize com a FC. Meça a PA deitado e veja a perfusão. Se houver critério ou suspeita de anafilaxia, adrenalina IM.', fonte: 'rcuk2021' },
      { id: 'rf_hipoxemia', quando: function (ctx) { return abaixo(ctx, 'spo2', 90); }, texto: 'SpO2 abaixo de 90%.', acao: 'Oxigênio agora e trate a causa: broncoespasmo ou edema de via aérea.', fonte: 'gina2025' },
      { id: 'rf_consciencia', quando: function (ctx) { return abaixo(ctx, 'glasgow', 15); }, texto: 'Consciência alterada.', acao: 'Meça glicemia, pressão e saturação. Se estiver inconsciente, posição lateral e cuidado com a via aérea.', fonte: 'wao2020' },
      { id: 'rf_pele_solta', quando: function (ctx) { return alterado(ctx, 'nikolsky') || (sim(ctx, 'febre_bolhas_mucosa') && alterado(ctx, 'mucosas') && !aftaIsolada(ctx)); }, texto: 'Descolamento de pele ou erosão de mucosa.', acao: 'Suspenda o medicamento suspeito e organize a transferência.', fonte: 'bad2016' },
      { id: 'rf_gestante', quando: function (ctx) { return gestante(ctx) && !igMenor20(ctx) && (criterio1(ctx) || criterio2(ctx)); }, texto: 'Anafilaxia na gestação, com 20 semanas ou mais ou idade gestacional não informada.', acao: 'Adrenalina IM continua sendo a primeira medida. Posicione para o lado esquerdo, para o útero não comprimir a veia cava. Peça avaliação obstétrica; a transferência segue os critérios gerais.', fonte: 'rcuk2021' }
    ],

    condutas: {
      anafilaxia: {
        destino: 'observacao',
        destinoTexto: 'Tratar agora e observar. Transferir se for refratária, se houver via aérea em risco ou se faltar monitorização.',
        passos: [
          com(passo(1, 'Quadro com todos os sinais de reflexo vagal: deitar, elevar as pernas (gestante a partir de 20 semanas ou sem idade gestacional informada: lado esquerdo) e remedir a PA em 1 a 2 min, com a adrenalina na mão.', null, 'No reflexo vagal, deitar devolve sangue ao coração e a pressão sobe rápido. Se não subir, o volume saiu do vaso: é anafilaxia até prova em contrário. O intervalo de 1 a 2 min é sugestão do app; o RCUK fala em melhora rápida.', 'rcuk2021'),
            { id: 'vagal_deitar', se: function (ctx) { return perfilVagal(ctx) && !vagalResolvido(ctx); },doseCurta: fixa('Deitar e remedir a PA em 1 a 2 min, adrenalina na mão') }),
          adrenalinaIM('adrenalina_im_vagal', passo(1, 'PAS ainda abaixo de 90 mmHg ou qualquer sinal novo: adrenalina IM na coxa.', doseAdrenalinaIM, 'A essa altura, esperar traz mais risco do que a dose.', 'rcuk2021'), function (ctx) { return (perfilVagal(ctx) && !vagalResolvido(ctx)) || passoFeito(ctx, 'adrenalina_im_vagal'); }),
          com(passo(1, 'Reflexo vagal já revertido: sem adrenalina. Refazer pele, voz e ausculta, observar por pouco tempo e medir a PA em pé antes da alta. Qualquer sinal novo: adrenalina IM.', null, 'A pressão voltou só com o decúbito: o volume estava dentro do vaso. Ficar em pé testa se o reflexo se repete.', 'esc2018'),
            { id: 'vagal_resolvido', se: vagalResolvido, doseCurta: fixa('Reflexo vagal revertido: sem adrenalina; medir a PA em pé antes da alta') }),
          com(passo(1, 'Sem sinais agora: adrenalina IM pronta; aplicar se voltar qualquer sinal.', null, 'Já houve critério de anafilaxia, então a observação continua. Sem sinal em via aérea, respiração ou circulação, a dose não tem o que reverter agora.', 'rcuk2021'),
            { id: 'sem_sinais_agora', se: melhorouSemAdrenalina, doseCurta: fixa('Sem sinais agora: adrenalina IM pronta; aplicar se voltar qualquer sinal') }),
          adrenalinaIM('adrenalina_im', passo(1, 'Adrenalina IM na face anterolateral da coxa (vasto lateral), por cima da roupa se preciso.', doseAdrenalinaIM, 'Ela age nos três problemas: contrai o vaso (alfa-1), fortalece o coração (beta-1), abre o brônquio e freia o mastócito (beta-2). Na coxa o músculo é bem irrigado e a absorção é rápida. Não há motivo para esperar exame.', 'wao2020'), aplicarAdrenalina),
          com(passo(1, 'Sem sintomas agora: não repetir. Observar; adrenalina IM pronta se voltar.', null, 'A dose já feita resolveu o quadro por enquanto. Outra dose sem sinal só acrescenta taquicardia e tremor. O risco agora é o efeito acabar antes da reação.', 'nice258'),
            { id: 'nao_repetir_adrenalina', se: naoRepetir, doseCurta: fixa('Sem sintomas agora: não repetir; adrenalina IM pronta se voltar') }),
          com(passo(1, 'Já recebeu adrenalina: complete agora PA, SpO2, perfusão, voz e ausculta. Com sinal em via aérea, respiração ou circulação, adrenalina IM.', null, 'Sem esses dados não dá para saber se a dose resolveu ou se a reação continua.', 'rcuk2021'),
            { id: 'avaliar_apos_adrenalina', se: avaliarAntes, doseCurta: fixa('Já recebeu adrenalina: meça PA e SpO2 e veja perfusão, voz e ausculta agora') }),
          com(passo(2, 'Deitar com as pernas elevadas. Se a falta de ar for o principal, semissentado. Gestante a partir de cerca de 20 semanas, ou sem idade gestacional informada: lado esquerdo. Não deixar levantar nem andar.', null, 'Com o vaso dilatado, ficar de pé esvazia o coração em segundos. Há mortes descritas ao sentar ou levantar de repente.', 'rcuk2021'), { doseCurta: function (ctx) {
            var g = ctx && ctx.pac && ctx.pac.gestante && !(ctx.pac.igSemanas && ctx.pac.igSemanas < 20);
            return g ? 'Deitar do lado esquerdo. Falta de ar: semissentada' : 'Deitar, pernas elevadas. Falta de ar: semissentado';
          } }),
          com(passo(3, 'Afastar o gatilho: parar a infusão ou retirar o ferrão. Não provocar vômito.', null, 'Menos alérgeno entrando, menos mediador liberado. Não atrase a adrenalina por isso.', 'rcuk2021'), { doseCurta: fixa('Parar a infusão ou retirar o ferrão') }),
          com(passo(4, 'Oxigênio por máscara se houver dispneia, hipoxemia ou choque.', fixa('Máscara com reservatório, no maior fluxo disponível. Depois de estabilizar, SpO2 de 94 a 98% (88 a 92% se houver risco de reter CO2).'), 'Com brônquio fechado e pouco fluxo, chega menos oxigênio ao tecido.', 'rcuk2021'), { doseCurta: fixa('Máscara com reservatório, maior fluxo') }),
          passo(5, 'Dois acessos calibrosos. Cristaloide rápido se houver hipotensão ou resposta ruim à primeira dose.', fixa('500 a 1.000 mL em bolus, reavaliando pressão e pulmão (RCUK 2021). EAACI 2021: 500 mL por vez. WAO 2020: 20 mL/kg.'), 'A adrenalina contrai o vaso, mas não devolve o plasma que vazou. Em cardiopata, prefira 500 mL e reavalie.', 'rcuk2021'),
          adrenalinaIM('adrenalina_im_repetir', passo(6, 'Repetir a adrenalina IM em 5 minutos se persistir problema de via aérea, respiração ou circulação. Trocar de coxa.', doseAdrenalinaIM, 'O efeito é curto. A WAO aceita intervalo de 5 a 15 min; a bula brasileira traz 15 a 20 min. No choque, siga 5 min.', 'rcuk2021')),
          passo(7, 'Salbutamol se restar broncoespasmo depois da adrenalina.', fixa('5 mg por nebulização = 1 mL da solução de 5 mg/mL, completado com SF 0,9%. Sem nebulizador: 8 a 12 jatos de 100 mcg com espaçador.'), 'Abre o brônquio, mas não trata edema de laringe nem choque. É complemento.', 'ascia2023'),
          passo(8, 'Anti-histamínico oral não sedativo, só depois de estabilizar, se ainda houver placas ou prurido.', fixa('Loratadina 10 mg VO, 1 vez ao dia.'), 'Bloqueia um só mediador, a histamina, e só alivia a pele. Não levanta pressão nem abre a via aérea.', 'loratadina'),
          passo(9, 'Reavaliar PA, FC, SpO2, voz e ausculta a cada 15 min na primeira hora, depois de hora em hora, e em pé antes da alta.', null, 'A adrenalina perde efeito em pouco tempo, e a piora aparece primeiro nesses sinais. Intervalo: sugestão do app, não confirmado.', 'rcuk2021')
        ],
        seNaoResponder: [
          adrenalinaIM('adrenalina_im_refrataria', passo(1, 'Refratária: sintoma respiratório ou circulatório persiste após 2 doses IM adequadas. Peça ajuda e transferência já e mantenha a adrenalina IM a cada 5 min enquanto houver risco de vida. Sem bomba, esta é a primeira opção.', doseAdrenalinaIM, 'Refaça a checagem: dose certa, no músculo, paciente deitado, volume correndo e diagnóstico correto.', 'rcuk2021')),
          com(passo(2, 'Informe se há bomba de infusão para ver o preparo da adrenalina EV.', null, 'As duas soluções têm concentração 10 vezes diferente. O app mostra só uma, para não haver troca.', 'rcuk2021'),
            { id: 'informar_bomba', se: function (ctx) { return bomba(ctx) !== 'sim' && bomba(ctx) !== 'nao'; } }),
          com(passo(2, 'Adrenalina EV em infusão com bomba: acesso exclusivo, no braço oposto ao manguito, com monitor contínuo.', doseInfusaoComBomba, 'A infusão mantém nível estável e pode ser ajustada. Reduza à metade quando melhorar (sugestão do app). Pare se houver arritmia ou hipertensão grave.', 'rcuk2021'),
            { id: 'adrenalina_ev_bomba', se: function (ctx) { return bomba(ctx) === 'sim'; } }),
          com(passo(2, 'Segunda opção, sem bomba: adrenalina EV por gotejamento, só como ponte até a transferência. Acesso exclusivo, no braço oposto ao manguito, com monitor e alguém ao lado olhando o gotejo.', doseInfusaoSemBomba, 'A solução mais diluída torna menor o erro de cada gota, mas o gotejo muda com a posição do braço. Reduza à metade quando melhorar (sugestão do app). Pare se houver arritmia ou hipertensão grave. O volume é alto: cuidado no cardiopata.', 'ascia2023'),
            { id: 'adrenalina_ev_gotejamento', se: function (ctx) { return bomba(ctx) === 'nao'; } }),
          passo(4,'Mais volume se continuar hipotenso.', fixa('Repetir bolus de cristaloide e reavaliar. ASCIA 2023: até 50 mL/kg nos primeiros 30 min.'), 'O vazamento para o tecido pode ser grande e continuar durante o tratamento.', 'ascia2023'),
          passo(5, 'Glucagon EV se usa betabloqueador e não respondeu à adrenalina e ao volume.', fixa('1 mg EV; pode repetir ou seguir com 1 a 2 mg/h.'), 'Aumenta a força do coração por um receptor próprio, sem depender do beta. A evidência é limitada. Pode causar vômito: proteja a via aérea. Meça glicemia e potássio, porque altera os dois. Confira o estoque antes de precisar. Nota: a ASCIA 2023 usa 1 a 2 mg; o Manual MSD 2026, 1 a 5 mg em 5 min e depois 5 a 15 mcg/min.', 'rcuk2021'),
          passo(6, 'Adrenalina inalatória para edema de laringe, só depois da IM.', fixa('5 mL da solução de 1 mg/mL (5 ampolas), sem diluir, por nebulização.'), 'Contrai os vasos da mucosa inchada, mas quase não age no resto do corpo. Não substitui a IM.', 'rcuk2021'),
          passo(7, 'Corticoide só na refratária ou se houver asma associada, depois da adrenalina.', fixa('Hidrocortisona 200 mg EV.'), 'Ele muda a produção de proteínas dentro da célula, o que leva horas. Não reverte a reação de agora.', 'rcuk2021')
        ],
        evitar: [
          { texto: 'Trocar ou atrasar a adrenalina por anti-histamínico ou corticoide.', porque: 'Nenhum dos dois reverte choque ou obstrução. As placas melhoram e o quadro parece resolvido, enquanto a pressão cai.', fonte: 'rcuk2021' },
          { texto: 'Dar corticoide de rotina para prevenir reação bifásica.', porque: 'A revisão de 2020 não encontrou benefício do corticoide nem do anti-histamínico para isso.', fonte: 'ccjm2022' },
          { texto: 'Adrenalina EV em bolus fora da parada, sem experiência.', porque: 'O pico no sangue pode causar arritmia e isquemia. A ampola de 1 mg/mL nunca vai pura na veia.', fonte: 'wao2020' },
          { texto: 'Negar adrenalina IM por usar betabloqueador ou por ter cardiopatia.', porque: 'Na anafilaxia com risco de vida não há contraindicação à adrenalina: o choque não tratado oferece risco maior (diretriz de 2016). A contraindicação com betabloqueador não seletivo vem da bula brasileira (Efrinalin, 2025).', fonte: 'picada2016' }
        ],
        criteriosAlta: [
          'Sem sintomas respiratórios, circulatórios e abdominais',
          'Sinais vitais normais para o paciente, inclusive depois de levantar',
          'Cumpriu o tempo de observação para o risco',
          'Gatilho provável identificado e explicado, ou encaminhamento para investigar',
          'Tem acompanhante e consegue voltar rápido ao serviço',
          'Recebeu orientação por escrito e encaminhamento ao alergista (avaliar adrenalina autoinjetável; disponibilidade no Brasil não confirmada)'
        ],
        observacao: {
          tempo: tempoAnafilaxia,
          porque: 'Na reação bifásica os sintomas voltam depois da melhora, sem novo contato; cerca de metade ocorre nas primeiras 6 a 12 h. As fontes divergem: 1 h pode bastar no baixo risco (EUA 2020), 4 h após a última dose (ASCIA 2023), 2, 6 ou 12 h conforme o risco (RCUK 2021 e NICE NG258, 2026), 6 a 8 h ou 12 a 24 h (EAACI 2021). A alta em 2 h exige autoinjetor em mãos (dois, no NICE); por isso o app parte de 6 h e usa sempre o maior tempo entre os riscos presentes.',
          fonte: 'nice258'
        },
        transferirSe: ['Sem resposta a 2 doses de adrenalina IM, inclusive PAS ainda baixa (critério do app, a confirmar pelo médico)', 'Precisa de adrenalina em infusão', 'Estridor, edema de língua ou via aérea avançada', 'Dor torácica, arritmia ou ECG alterado', 'Gestante com instabilidade, ou com 20 semanas ou mais sem avaliação obstétrica no local', 'Unidade sem condição de observar pelo tempo indicado']
      },

      urticaria_aguda: {
        destino: 'alta',
        destinoTexto: 'Alta com anti-histamínico e orientação, se a reação ficou só na pele.',
        passos: [
          passo(1, 'Confirmar que é só pele: pressão, saturação, voz, ausculta e abdome normais.', null, 'É o que permite a alta. A histamina ficou na derme e não atingiu brônquio nem circulação. O incômodo é grande, mas o risco é baixo.', 'ryan2022'),
          passo(2, 'Anti-histamínico de segunda geração.', fixa('Loratadina 10 mg VO, 1 vez ao dia. Duração do tratamento: não confirmada nas fontes abertas.'), 'Ocupa o receptor H1 e impede placas novas. Entra pouco no cérebro, então dá menos sono. A maioria dos episódios termina em 2 a 3 dias.', 'loratadina'),
          passo(3, 'Suspender o gatilho provável, inclusive AINE.', null, 'O AINE pode ativar mastócitos mesmo sem ser a causa principal.', 'ryan2022')
        ],
        seNaoResponder: [
          passo(1, 'Aumentar a dose do anti-histamínico de segunda geração.', fixa('Até 4 vezes a dose padrão (revisão de 2022). Uso fora da bula: a da loratadina limita a 1 comprimido em 24 h. Decisão do médico.'), 'Mais receptores H1 ocupados, com pouco aumento de sono.', 'ryan2022'),
          passo(2, 'Corticoide oral curto só se estiver muito sintomático.', fixa('Prednisona até 1 mg/kg/dia, por 3 a 5 dias. Teto em mg: não confirmado.'), 'Reduz a inflamação em horas, mas raramente é necessário. Pese diabetes, hipertensão e infecção.', 'ryan2022')
        ],
        evitar: [
          { texto: 'Adrenalina para urticária isolada.', porque: 'O efeito passa logo e não há via aérea nem choque para tratar. Fica para quem fecha critério.', fonte: 'wao2020' },
          { texto: 'Anti-histamínico de primeira geração como rotina.', porque: 'Entra no cérebro: dá sono, prejudica a direção e atrapalha a avaliação da consciência.', fonte: 'ryan2022' },
          { texto: 'Pedir exames de rotina.', porque: 'No quadro agudo típico eles não acham a causa nem mudam o tratamento.', fonte: 'ryan2022' }
        ],
        criteriosAlta: ['Sinais vitais normais', 'Sem dispneia, alteração da voz, síncope ou sintoma abdominal forte', 'Sem edema de língua', 'Sem bolha, púrpura ou lesão de mucosa', 'Entendeu quando voltar'],
        observacao: {
          tempo: tempoComAdrenalina(function (ctx) {
            if (ctx && ctx.tempo === 'minutos') { return 'Começou há menos de 2 h: reavalie antes da alta, porque o quadro ainda pode evoluir. Tempo exato: não confirmado.'; }
            return 'Sem tempo mínimo se o quadro está estável e só na pele.';
          }),
          porque: 'O que define a segurança é a reação não ter avançado para outro sistema.',
          fonte: 'ryan2022'
        },
        transferirSe: ['Passou a fechar critério de anafilaxia e não respondeu ao tratamento', 'Suspeita de vasculite com acometimento sistêmico']
      },

      angioedema_histaminergico: {
        destino: 'observacao',
        destinoTexto: 'Observação curta. Alta se ficou em lábio ou pálpebra e está melhorando.',
        passos: [
          passo(1, 'Examinar língua, úvula, voz e deglutição. Repetir durante a observação.', null, 'O risco está em onde incha. Lábio incomoda; língua e laringe obstruem.', 'bernstein2017'),
          adrenalinaIM('adrenalina_im_angioedema', passo(2, 'Há sinal em língua, laringe, respiração ou circulação: tratar como anafilaxia, com adrenalina IM.', doseAdrenalinaIM, 'A adrenalina contrai o vaso e reduz o edema em minutos. O anti-histamínico não tem essa velocidade.', 'wao2020'),
            function (ctx) { return viaAereaEmRisco(ctx) || respiratorio(ctx) || circulatorio(ctx); }),
          passo(3, 'Se for só lábio, pálpebra ou face: anti-histamínico de segunda geração.', fixa('Loratadina 10 mg VO, 1 vez ao dia.'), 'Impede que mais histamina atue. O líquido que já vazou leva até 72 h para ser reabsorvido.', 'loratadina'),
          passo(4, 'Suspender o gatilho. Se usa IECA/BRA, suspender também até esclarecer.', null, 'Não dá para separar com certeza os dois mecanismos no pronto atendimento.', 'bernstein2017')
        ],
        seNaoResponder: [
          passo(1, 'Rever o mecanismo: se não melhora e não há placas nem prurido, conduzir como bradicinina.', null, 'A falta de resposta é uma pista: a histamina não era o mediador.', 'bernstein2017'),
          passo(2, 'Corticoide oral curto se o edema for extenso.', fixa('Prednisona até 1 mg/kg/dia, por 3 a 5 dias (dado extrapolado da urticária). Teto em mg: não confirmado.'), 'Ajuda a conter a fase tardia. Não serve para via aérea em risco.', 'ryan2022')
        ],
        evitar: [
          { texto: 'Dar alta com edema de língua, voz alterada ou edema em progressão.', porque: 'A obstrução pode se completar em casa.', fonte: 'bernstein2017' }
        ],
        criteriosAlta: ['Edema parado ou regredindo', 'Sem acometimento de língua, palato ou laringe', 'Sinais vitais normais', 'Consegue engolir', 'Entendeu quando voltar'],
        observacao: { tempo: tempoComAdrenalina(function (ctx) { return (viaAereaPior(ctx) ? 'Via aérea envolvida: observe como anafilaxia, por pelo menos 12 h contadas da resolução dos sintomas, ou transfira.' : '2 a 6 h, ou mais se o edema ainda estiver crescendo.') + REAVALIAR; }), porque: 'É o tempo para ver se o edema para ou avança para a língua e a laringe.', fonte: 'bernstein2017' },
        transferirSe: ['Edema de língua, palato ou laringe que não regride', 'Necessidade de via aérea avançada']
      },

      angioedema_bradicinina: {
        destino: 'observacao',
        destinoTexto: 'Observar se for só lábio ou face. Transferir se atingir língua, palato, voz ou deglutição.',
        passos: [
          passo(1, 'Via aérea primeiro: sentado, monitorizado, com o material de intubação e de cricotireoidostomia ao lado. Se progredir, intubar cedo, de preferência acordado e com o mais experiente.', null, 'Nenhum remédio disponível na UPA desincha a laringe com segurança. Máscara laríngea não resolve, porque o edema fica abaixo dela.', 'bernstein2017'),
          adrenalinaIM('adrenalina_im_duvida', passo(2, 'Na dúvida com anafilaxia, uma dose de adrenalina IM, sem atrasar a via aérea.', doseAdrenalinaIM, 'Perder uma anafilaxia custa mais do que uma dose IM sem efeito. A bradicinina em geral não responde (RCUK 2021): se não melhorar, não insista e cuide da via aérea.', 'bernstein2017'),
            function (ctx) { return viaAereaEmRisco(ctx) || sim(ctx, 'dispneia'); }),
          passo(3, 'Suspender IECA ou BRA até reavaliação e registrar no prontuário.', null, 'Sem o IECA, a enzima volta a degradar a bradicinina. Ainda assim pode recorrer semanas depois.', 'bernstein2017'),
          passo(4, 'Se houver icatibanto.', fixa('30 mg SC no abdome; pode repetir a cada 6 h, máximo 3 doses em 24 h (angioedema hereditário).'), 'Bloqueia o receptor B2 da bradicinina. Funciona no hereditário; no causado por IECA os estudos divergem.', 'aeh2022')
        ],
        seNaoResponder: [
          passo(1, 'Inibidor de C1, se for hereditário e estiver disponível.', doseC1, 'Repõe a proteína que falta e interrompe a produção de bradicinina.', 'aeh2022'),
          passo(2, 'Plasma fresco congelado, se não houver outra opção.', fixa('Hereditário: 2 a 4 unidades EV no adulto (diretriz de 2022); a UFMG 2020 usa 2 bolsas (400 mL). Por IECA: não há dose de diretriz; em uma série pequena, 4 pacientes receberam 2 unidades junto com ácido tranexâmico (Hasara 2021).'), 'Contém inibidor de C1 e ECA. Também contém substrato para bradicinina e pode piorar o edema: use com a via aérea preparada. Há risco de sobrecarga de volume no cardiopata e no renal crônico.', 'aeh2022'),
          passo(3, 'Ácido tranexâmico: opção de baixa evidência, só no edema por IECA. Decisão do médico. Não usar com trombose ativa e não atrasar a via aérea.', fixa('1.000 mg EV em 10 min (série de 16 pacientes, sem controle).'), 'Reduz a plasmina, que estimula a produção de bradicinina. A diretriz brasileira diz que não atua na crise do hereditário.', 'hasara2021')
        ],
        evitar: [
          { texto: 'Repetir adrenalina, anti-histamínico e corticoide esperando melhora.', porque: 'A histamina não participa. O tempo perdido é o tempo da via aérea.', fonte: 'aeh2022' },
          { texto: 'Trocar IECA por BRA depois de crise com risco de vida.', porque: 'O BRA também pode causar angioedema. Após crise leve, pode ser considerado com acompanhamento.', fonte: 'bernstein2017' }
        ],
        criteriosAlta: ['Edema regredindo, restrito a lábio ou face', 'Voz e deglutição normais', 'IECA/BRA suspenso e plano para a pressão', 'Sabe que pode voltar a inchar mesmo sem o remédio', 'Encaminhamento se houver crises repetidas ou história familiar'],
        observacao: { tempo: tempoComAdrenalina(function (ctx) { return (viaAereaPior(ctx) ? 'Pelo menos 12 h depois da resolução completa da via aérea (UFMG 2020), em local com capacidade de intubar.' : '2 a 6 h, ou mais enquanto o edema crescer.') + REAVALIAR; }), porque: 'Este edema cresce por horas. O causado por IECA dura em geral 24 a 72 h; o hereditário sem tratamento, 48 a 72 h, às vezes até 5 dias. Melhora inicial não garante estabilidade.', fonte: 'bernstein2017' },
        transferirSe: ['Edema de língua, palato ou laringe', 'Alteração da voz ou da deglutição', 'Edema em progressão durante a observação', 'Crise abdominal intensa ou com hipotensão']
      },

      purpura_febril: {
        destino: 'transferencia',
        destinoTexto: 'Transferência de emergência, com antibiótico já feito.',
        passos: [
          com(passo(1, 'Antibiótico agora, sem esperar exame e sem atrasar a transferência. Antes, perguntar por alergia grave a cefalosporina ou penicilina.', fixa('Ceftriaxona 2 g EV; no hospital segue a cada 12 h, por 7 dias.'), 'A bactéria se multiplica no sangue em horas, e cada atraso aumenta a lesão dos vasos. Se for possível colher hemocultura na mesma punção, colha antes.', 'msMeningo'),
            { id: 'antibiotico_purpura', doseCurta: fixa('Ceftriaxona 2 g EV, se não houver alergia grave') }),
          passo(2, 'Acionar a transferência de emergência e avisar o hospital da suspeita.', null, 'O quadro pode passar de poucas manchas a choque em horas. Precisa de UTI e de avaliação de um médico sênior na chegada.', 'nice240'),
          passo(3, 'Se houver choque: acesso calibroso, cristaloide em bolus e reavaliação. Oxigênio se SpO2 baixa.', fixa('Volume por bolus: não confirmado nas fontes abertas.'), 'A inflamação deixa o vaso dilatado e com vazamento. O volume repõe o que saiu; o pulmão mostra quando está passando do ponto.', 'msMeningo'),
          passo(4, 'Precaução por gotículas: máscara no paciente e na equipe.', fixa('Manter até 24 h depois de iniciar o antibiótico adequado.'), 'A bactéria vive na garganta e passa pela tosse e pela fala. O antibiótico a elimina dali em cerca de um dia.', 'spMeningite'),
          passo(5, 'Notificar a vigilância epidemiológica na suspeita e listar os contatos próximos.', fixa('Prazo: até 24 h.'), 'Os contatos podem precisar de antibiótico preventivo, que funciona melhor nas primeiras 48 h.', 'msMeningo')
        ],
        seNaoResponder: [
          passo(1, 'Alergia grave a cefalosporina ou penicilina: não fazer ceftriaxona aqui. Transferir já e discutir o substituto com o hospital.', fixa('Cloranfenicol é a alternativa citada. Dose: não confirmada.'), 'Uma anafilaxia nesse momento somaria um segundo choque ao primeiro.', 'nice240')
        ],
        evitar: [
          { texto: 'Esperar exame, punção lombar ou vaga para iniciar o antibiótico.', porque: 'O resultado não muda a primeira dose, e o atraso muda o desfecho.', fonte: 'nice240' },
          { texto: 'Tratar como urticária, com anti-histamínico e alta.', porque: 'O anti-histamínico não age em sangue fora do vaso, e o paciente piora em casa.', fonte: 'nice240' },
          { texto: 'Corticoide de rotina.', porque: 'Não é recomendado na doença meningocócica. No choque que não responde a vasopressor, a decisão é do hospital.', fonte: 'nice240' }
        ],
        criteriosAlta: ['Sem alta da UPA enquanto houver a suspeita'],
        observacao: { tempo: fixa('Só até a transferência, com PA, FC, SpO2 e consciência a cada 15 min (intervalo: sugestão do app, não confirmado).'), porque: 'A piora pode ser rápida, mesmo depois da primeira dose.', fonte: 'nice240' },
        transferirSe: ['Toda púrpura com febre ou mau estado geral']
      },

      farmacodermia_grave: {
        destino: 'transferencia',
        destinoTexto: 'Transferir. Com mais de 10% de descolamento, UTI ou centro de queimados sem demora.',
        passos: [
          passo(1, 'Suspender todo medicamento suspeito e listar os iniciados nas últimas 8 semanas, com datas.', null, 'Enquanto o medicamento circula, o linfócito continua ativado. A retirada precoce reduz o risco de morte. A janela de 8 semanas é uma margem prática, não confirmada na fonte aberta.', 'bad2016'),
          com(passo(2, 'Estimar a área descolada (a palma com os dedos do paciente vale cerca de 1%).', null, 'Só conta pele solta ou que se solta. Vermelhidão não entra. O número define o destino. Regra da palma: não confirmada na fonte aberta.', 'bad2016'), { se: comPeleSolta }),
          com(passo(3, 'Cobrir as áreas sem pele com curativo não aderente, aquecer e manipular o mínimo.', null, 'A pele que resta ainda protege. Atrito e fita adesiva arrancam mais.', 'bad2016'), { se: comPeleSolta }),
          passo(4, 'Analgesia conforme a dor.', null, 'As terminações nervosas ficam expostas, como na queimadura. Evite medicamento da mesma classe do suspeito.', 'bad2016'),
          com(passo(5, 'Repor volume conforme área descolada, diurese e perfusão.', doseVolumePele, 'Sem epiderme, a água evapora e o plasma vaza. A perda é menor que na queimadura, e o excesso causa edema.', 'bad2016'), { se: comPeleSolta }),
          com(passo(6, 'Examinar os olhos já e pedir oftalmologista, de preferência em 24 h.', null, 'A inflamação da conjuntiva cicatriza com aderências e pode levar à perda visual.', 'bad2016'), { se: comPeleSolta }),
          com(passo(2, 'Suspeita de DRESS: hemograma com diferencial, transaminases, bilirrubinas, creatinina e urina, e encaminhar para avaliação hospitalar.', null, 'No DRESS o ataque atinge também órgãos internos, sobretudo fígado e rim. A pele pode parecer só um exantema, e exames normais no início não afastam.', 'dress2023'),
            { id: 'dress_exames', se: function (ctx) { return emAlgumMomento(ctx, perfilDress); } })
        ],
        seNaoResponder: [],
        evitar: [
          { texto: 'Anti-histamínico como plano principal.', porque: 'Pode aliviar a coceira, mas quem causa a lesão é o linfócito T. O tratamento que muda o curso é tirar o remédio.', fonte: 'dress2023' },
          { texto: 'Antibiótico profilático.', porque: 'Seleciona bactéria resistente na pele e acrescenta mais um medicamento suspeito. Use só com sinal de infecção.', fonte: 'bad2016' },
          { texto: 'Iniciar corticoide por conta própria.', porque: 'Não há benefício comprovado sobre o suporte. A decisão é do serviço especializado.', fonte: 'bad2016' }
        ],
        criteriosAlta: ['Sem alta da UPA quando há descolamento, erosão de mucosa ou suspeita mantida'],
        observacao: { tempo: function (ctx) {
          if (usouAdrenalina(ctx)) { return 'Até a transferência e, como recebeu adrenalina, nunca menos que o tempo da anafilaxia. ' + tempoAnafilaxia(ctx); }
          return soDress(ctx) ? 'Suspeita de DRESS: manter em observação até a avaliação hospitalar, sem prazo de alta na UPA.' : 'Só até a transferência.';
        }, porque: 'A lesão pode avançar por dias. No DRESS, fígado e rim podem piorar depois da pele.', fonte: 'bad2016' },
        transferirSe: ['Suspeita de Stevens-Johnson ou NET (afta pequena isolada, sem febre e sem medicamento novo: reavaliar antes)', 'Suspeita de DRESS','Mais de 10% de superfície descolada: UTI ou centro de queimados', 'Lesão ocular']
      },

      reacao_local_picada: {
        destino: 'alta',
        destinoTexto: 'Alta com sintomáticos, mesmo se a lesão for grande.',
        passos: [
          passo(1, 'Confirmar que não há sintoma longe da picada. Retirar o ferrão se ainda estiver lá.', null, 'Enquanto tudo está em volta da picada, a resposta é local. Picada na boca ou na garganta é exceção e precisa de observação.', 'picada2016'),
          passo(2, 'Compressa fria e membro elevado.', null, 'O frio contrai o vaso e reduz dor e inchaço.', 'picada2016'),
          passo(3, 'Anti-histamínico se houver prurido.', fixa('Loratadina 10 mg VO, 1 vez ao dia.'), 'Alivia a coceira. Tem pouco efeito no tamanho do edema.', 'loratadina')
        ],
        seNaoResponder: [
          passo(1, 'Corticoide oral curto na reação extensa e muito sintomática.', fixa('Dose para esta indicação: não confirmada.'), 'Uso comum, mas sem estudo controlado que comprove.', 'picada2016')
        ],
        evitar: [
          { texto: 'Antibiótico só porque está grande, quente ou com estria.', porque: 'Os mediadores do mastócito causam isso nas primeiras 48 h. Reserve para febre, calafrios, pus ou piora tardia.', fonte: 'picada2016' }
        ],
        criteriosAlta: ['Sinais vitais normais', 'Sem sintoma à distância', 'Picada fora da boca e da garganta', 'Pulso e sensibilidade normais no membro inchado', 'Sabe que pode crescer por 48 h'],
        observacao: { tempo: tempoComAdrenalina(function (ctx) {
          return ctx && ctx.tempo === 'minutos' ? 'Picada há menos de 2 h: reavalie antes da alta. Tempo exato: não confirmado.' : 'Sem tempo mínimo se não há sintoma à distância.';
        }), porque: 'A reação sistêmica costuma surgir logo após a picada. O risco em picada futura fica em torno de 7%.', fonte: 'picada2016' },
        transferirSe: ['Edema em boca ou garganta com risco de via aérea', 'Suspeita de síndrome compartimental', 'Muitas picadas de abelha ou vespa: o risco é do veneno (rim, músculo, hemólise), não da alergia']
      },

      crise_asma: {
        destino: 'observacao',
        destinoTexto: 'Tratar e reavaliar em 1 hora. Alta se melhorar e se sustentar.',
        passos: [
          passo(1, 'Afastar anafilaxia: placas, edema, hipotensão ou início logo após alérgeno ou anti-inflamatório. Se houver, siga a conduta de anafilaxia, com adrenalina IM.', null,'O sibilo é igual nas duas. O que muda é o resto do corpo. Na asma sem anafilaxia, a adrenalina não é rotina.', 'gina2025'),
          passo(2, 'Salbutamol inalatório.', fixa('4 a 10 jatos (100 mcg/jato) com espaçador a cada 20 min, por 3 doses. Na crise grave: 5 mg por nebulização a cada 20 min na primeira hora (MSF 2023).'), 'Relaxa o músculo do brônquio pelo receptor beta-2. Com betabloqueador não seletivo, a resposta pode ser menor.', 'gina2025'),
          passo(3, 'Ipratrópio junto, na crise moderada a grave.', fixa('0,5 mg por nebulização a cada 20 min na primeira hora, na mesma nebulização.'), 'Bloqueia o estímulo vagal, que também fecha o brônquio. A combinação reduz internação.', 'msf2023'),
          passo(4, 'Corticoide na primeira hora.', fixa('Prednisolona 40 a 50 mg VO ao dia, por 5 a 7 dias.'), 'Trata a inflamação que mantém o brônquio fechado. Leva horas; por isso, comece cedo.', 'gina2025'),
          passo(5, 'Oxigênio titulado.', fixa('Alvo de SpO2 de 93 a 95%.'), 'Corrige a hipoxemia sem excesso, que pode reter CO2.', 'gina2025')
        ],
        seNaoResponder: [
          passo(1, 'Sulfato de magnésio EV se não melhorar com o tratamento inicial.', fixa('2 g EV em 20 min, em dose única, medindo a pressão. 2 g = 4 mL da ampola a 50% ou 20 mL da ampola a 10%, diluídos em SF 0,9%. Confira a concentração no rótulo.'), 'Compete com o cálcio e relaxa o músculo do brônquio. Pode baixar a pressão.', 'gina2025'),
          passo(2, 'Hidrocortisona EV se não puder tomar por via oral.', doseHidrocortisonaAsma, 'Mesmo efeito do corticoide oral. A via venosa não age mais rápido.', 'msf2023')
        ],
        evitar: [
          { texto: 'Sedar o paciente agitado.', porque: 'A agitação pode ser hipoxemia. O sedativo reduz a respiração que ainda o mantém.', fonte: 'gina2025' },
          { texto: 'AINE ou AAS se a crise veio depois deles ou se a tolerância é desconhecida.', porque: 'Em quem é sensível, aumentam os leucotrienos e fecham o brônquio.', fonte: 'gina2025' }
        ],
        criteriosAlta: ['Melhora mantida, sem precisar de novas doses de salbutamol', 'SpO2 acima de 94% em ar ambiente', 'Pico de fluxo acima de 60 a 80% do melhor, se disponível', 'Sabe usar o inalador e tem os remédios em casa'],
        observacao: { tempo: tempoComAdrenalina(fixa('Reavaliar em 1 h. Se não voltar ao basal em 4 h de tratamento, considerar internação.')), porque: 'O salbutamol passa em poucas horas; a melhora precisa se sustentar sem ele.', fonte: 'msd2026' },
        transferirSe: ['Sonolência, confusão ou tórax silencioso', 'Sem melhora após 1 h de tratamento completo', 'SpO2 abaixo de 90% apesar do oxigênio']
      },

      vasovagal: {
        destino: 'alta',
        destinoTexto: 'Alta depois de recuperar, com ECG e glicemia sem alteração.',
        passos: [
          passo(1, 'Deitar com as pernas elevadas (gestante a partir de 20 semanas ou sem idade gestacional informada: lado esquerdo) e medir a pressão de novo.', null, 'O sangue volta ao coração e o reflexo se desfaz. Se a pressão não sobe, reveja anafilaxia.', 'esc2018'),
          passo(2, 'Glicemia capilar e ECG.', null, 'São as duas imitações que não dá para excluir só pela história: hipoglicemia e arritmia.', 'esc2018'),
          passo(3, 'Procurar placas, edema e sibilos antes de fechar.', null, 'Desmaio após injeção ou picada pode ser vagal ou anafilaxia. A pele, o pulmão e a pressão deitado separam as duas.', 'wao2020')
        ],
        seNaoResponder: [
          adrenalinaIM('adrenalina_im_vasovagal', passo(1, 'Hipotensão que persiste deitado após alérgeno provável: tratar como anafilaxia, com adrenalina IM.', doseAdrenalinaIM, 'O reflexo vagal passa em minutos. Se não passou, o volume pode ter saído do vaso.', 'wao2020'))
        ],
        evitar: [
          { texto: 'Levantar rápido depois do episódio.', porque: 'O reflexo pode se repetir e causar nova queda.', fonte: 'esc2018' }
        ],
        criteriosAlta: ['Lucidez e pressão habitual, também em pé', 'Sem placas, edema ou sibilos', 'ECG e glicemia sem alteração', 'Sem cardiopatia, dor torácica ou síncope em esforço', 'Sem trauma relevante na queda'],
        observacao: { tempo: tempoComAdrenalina(fixa('Até recuperar e ficar em pé sem sintomas. Tempo mínimo: não confirmado.')), porque: 'A recuperação rápida e completa faz parte do diagnóstico.', fonte: 'esc2018' },
        transferirSe: ['ECG alterado', 'Síncope em esforço ou com cardiopatia', 'Déficit neurológico']
      }
    },

    fontes: {
      wao2020: { texto: 'World Allergy Organization. Anaphylaxis guidance 2020 (Cardona V et al.)', ano: 2020, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7607509/' },
      waoPoster: { texto: 'World Allergy Organization. Anaphylaxis Guidelines Poster (ano da versão não confirmado; critérios de 2020)', ano: 2020, url: 'https://www.worldallergy.org/media/PDFs/Anaphylaxis_Guidelines_Poster.pdf' },
      rcuk2021: { texto: 'Resuscitation Council UK. Emergency treatment of anaphylaxis: guidelines for healthcare providers', ano: 2021, url: 'https://resus.org.uk/media/337/download' },
      nice258: { texto: 'NICE NG258, capítulo Period of observation (recomendações 1.1.7 a 1.1.10, adaptadas do RCUK 2021)', ano: 2026, url: 'https://www.nice.org.uk/guidance/ng258/chapter/Period-of-observation' },
      nice240: { texto: 'NICE NG240. Meningitis (bacterial) and meningococcal disease: recognition, diagnosis and management', ano: 2024, url: 'https://www.nice.org.uk/guidance/ng240/resources/meningitis-bacterial-and-meningococcal-disease-recognition-diagnosis-and-management-pdf-66143949881029' },
      msMeningo: { texto: 'Ministério da Saúde. Guia de Vigilância em Saúde, capítulo Doença Meningocócica, p. 97-112 (cópia da Prefeitura de Arapiraca; edição de 2021 deduzida do nome do arquivo, a confirmar)', ano: 2021, url: 'https://web.arapiraca.al.gov.br/wp-content/uploads/2022/11/DoenaMeningoccicaeoutrasMeningitesGuiadeVigilnciaemSade_5ed_21nov21_isbn598147.pdf' },
      msHimenopteros: { texto: 'Ministério da Saúde. Guia de Vigilância em Saúde, capítulo Acidente por himenópteros, p. 1148-1155 (cópia da Prefeitura de Arapiraca)', ano: 'não confirmado', url: 'https://web.arapiraca.al.gov.br/wp-content/uploads/2025/03/AcidenteporhimenpterosInformaesGuiadeVigilnciaemSadeMinistriodaSade-1.pdf' },
      spMeningite: { texto: 'Prefeitura de São Paulo. Fluxograma de meningites bacterianas, versão 6', ano: 2026, url: 'https://prefeitura.sp.gov.br/documents/d/saude/versao-6_06_03_2026_fluxograma-meningites-bacterianas_revisado-pdf' },
      dress2023: { texto: 'Alotaibi M. Drug-induced reaction with eosinophilia and systemic symptoms: a review. Cureus', ano: 2023, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10066790' },
      sbd2023: { texto: 'Sociedade Brasileira de Diabetes. Orientações sobre hipoglicemia para profissionais de saúde', ano: 2023, url: 'https://diabetes.org.br/wp-content/uploads/2023/09/Orientacoes_Hipoglicemia_SBD.pdf' },
      eaaci2021: { texto: 'EAACI guidelines: Anaphylaxis (2021 update)', ano: 2021, url: 'https://iris.univpm.it/bitstream/11566/297530/5/all.15032.pdf' },
      ascia2023: { texto: 'ASCIA (Austrália). Acute Management of Anaphylaxis Guidelines', ano: 2023, url: 'https://allergy.org.au/hp/papers/acute-management-of-anaphylaxis-guidelines' },
      ccjm2022: { texto: 'Cleveland Clinic Journal of Medicine. Anaphylaxis: highlights from the practice parameter update (revisão do parâmetro AAAAI/ACAAI de 2020)', ano: 2022, url: 'https://www.ccjm.org/content/89/2/106' },
      picada2016: { texto: 'Stinging insect hypersensitivity: a practice parameter update 2016', ano: 2016, url: 'https://corporate.thermofisher.com/diagnostic-education/dam/clinical/documents/Practice-Parameter-Stinging-Insect.pdf' },
      ryan2022: { texto: 'Ryan D et al. The suggested management pathway for urticaria in primary care. Clin Transl Allergy', ano: 2022, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9533216' },
      bernstein2017: { texto: 'Bernstein JA et al. Angioedema in the emergency department. Int J Emerg Med 10:15', ano: 2017, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5389952' },
      aeh2022: { texto: 'Diretrizes brasileiras de angioedema hereditário 2022 – Parte 2: terapêutica. Arq Asma Alerg Imunol 6(2):170-96', ano: 2022, url: 'https://repositorio.ufmg.br/bitstream/1843/62519/2/v6n2a04.pdf' },
      ufmg2020: { texto: 'HC-UFMG. Protocolo 232: manejo da crise do angioedema hereditário', ano: 2020, url: 'https://www.gov.br/hubrasil/pt-br/hospitais-universitarios/regiao-sudeste/hc-ufmg/saude/protocolos-assistenciais-hc-ufmg-ebserh/PR_232_Manejo_crise_angioedema_hereditario_V01.pdf' },
      hasara2021: { texto: 'Hasara S et al. Tranexamic acid for the emergency treatment of ACE inhibitor-induced angioedema. Cureus (série de casos)', ano: 2021, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8525683' },
      bad2016: { texto: 'UK guidelines for the management of Stevens-Johnson syndrome/toxic epidermal necrolysis in adults. Br J Dermatol 174:1194', ano: 2016, url: 'https://academic.oup.com/bjd/article/174/6/1194/6617016' },
      gina2025: { texto: 'Global Initiative for Asthma. GINA 2025 (relatório e guia resumido)', ano: 2025, url: 'https://ginasthma.org/wp-content/uploads/2025/11/GINA-2025-Update-25_11_08-WMS.pdf' },
      msf2023: { texto: 'Médicos Sem Fronteiras. Clinical guidelines: acute asthma', ano: 2023, url: 'https://medicalguidelines.msf.org/en/viewport/CG/english/asthma-attack-acute-asthma-16689575.html' },
      msd2026: { texto: 'Manual MSD, versão profissional: tratamento da exacerbação aguda da asma', ano: 2026, url: 'https://www.msdmanuals.com/professional/pulmonary-disorders/asthma-and-related-disorders/treatment-of-acute-asthma-exacerbations' },
      msdAnafilaxia2026: { texto: 'Manual MSD, versão profissional: anafilaxia (dose alternativa de glucagon)', ano: 2026, url: 'https://www.msdmanuals.com/professional/immunology-allergic-disorders/allergic,-autoimmune,-and-other-hypersensitivity-disorders/anaphylaxis' },
      esc2018: { texto: 'ESC. Practical instructions for the 2018 guidelines on syncope. Eur Heart J 39:e43-e80', ano: 2018, url: 'https://flore.unifi.it/bitstream/2158/1146557/1/Practical%20instructions%20ESC%20guidelines%20on%20syncope.pdf' },
      loratadina: { texto: 'Loratadina comprimido 10 mg, bula do profissional (cópia em bulas.med.br)', ano: 'não confirmado', url: 'https://www.bulas.med.br/bula/loratadina-comprimido-10-mg-profissional' },
      adrenalinaBula: { texto: 'Efrinalin (epinefrina 1 mg/mL), Blau, bula do profissional aprovada pela Anvisa em 27/08/2025', ano: 2025, url: 'https://blau.com/media/leaflet/cd27324c-322a-48bd-a903-466a876b13d8-61d502f7-fc82-4111-b52e-2fc1805ccbbe/Efrina_OJuCEeF.pdf' }
    }
  };
})();
