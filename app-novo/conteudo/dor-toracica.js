window.RR = window.RR || {}; RR.queixas = RR.queixas || {}; RR.exames = RR.exames || {}; RR.documentos = RR.documentos || {};

/* Dor torácica no adulto. Conteúdo clínico, sem tela.
   Todas as doses estão "a conferir". "não confirmado" = não achei na fonte que consegui abrir.
   "Regra do app" = escolha nossa, sem diretriz. O campo fonte traz um id de fontes. */
(function () {
  'use strict';
  var ID = 'dor-toracica';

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
  function abaixo(ctx, k, corte) { var v = sv(ctx, k); return v !== null && v < corte; }
  function acima(ctx, k, corte) { var v = sv(ctx, k); return v !== null && v > corte; }
  function idade(ctx) { return numero(parte(ctx, 'pac').idade); }
  function anos(ctx, n) { var i = idade(ctx); return i !== null && i >= n; }
  function homem(ctx) { return parte(ctx, 'pac').sexo === 'M'; }
  function mulher(ctx) { return parte(ctx, 'pac').sexo === 'F'; }
  function alergicoAas(ctx) { return tem(ctx, 'alergia_aas') || sim(ctx, 'tem_alergia_aas'); }
  function gestante(ctx) { return parte(ctx, 'pac').gestante === true && !homem(ctx); }
  function amamenta(ctx) { return parte(ctx, 'pac').amamentando === true && !homem(ctx); }
  function peso(ctx) { var p = numero(parte(ctx, 'pac').peso); return p !== null && p > 0 && p <= 300 ? p : null; }
  function fixa(t) { return function () { return t; }; }
  function br(n, casas) { var f = Math.pow(10, casas); return String(Math.round(n * f) / f).replace('.', ','); }

  // ---------- Reavaliação: o risco usa o pior momento ----------
  function medidas(ctx) { return ctx && Array.isArray(ctx.medidas) ? ctx.medidas.filter(Boolean) : []; }
  function momentos(ctx) {
    var agora = parte(ctx, 'r'), fixas = {};
    // Resposta que esclarece o traçado antigo vale também para a medida anterior.
    ['supra_difuso', 'sgarbossa', 'piora_posicao', 'piora_respirar', 'glasgow_habitual'].forEach(function (k) { if (agora[k]) { fixas[k] = agora[k]; } });
    return [ctx || {}].concat(medidas(ctx).map(function (m) {
      return Object.assign({}, ctx, { sv: m.sv || {}, e: m.e || {}, r: Object.assign({}, m.r || agora, fixas), c: m.c || parte(ctx, 'c') });
    }));
  }
  function emAlgumMomento(ctx, fn) { return momentos(ctx).some(function (c) { return !!fn(c); }); }
  function minutos(h) { var p = /^(\d{1,2}):(\d{2})/.exec(String(h || '')); return p ? Number(p[1]) * 60 + Number(p[2]) : null; }
  // Minutos entre a primeira avaliação registrada e a atual. Sem hora, zero.
  function tempoAqui(ctx) {
    var fim = minutos(ctx && ctx.hora), maior = 0;
    if (fim === null) { return 0; }
    medidas(ctx).forEach(function (m) { var ini = minutos(m.hora); if (ini !== null) { maior = Math.max(maior, (fim - ini + 1440) % 1440); } });
    return maior;
  }

  // ---------- Perfusão e vitais ----------
  function consciencia(ctx) { return abaixo(ctx, 'glasgow', 15) && !sim(ctx, 'glasgow_habitual'); }
  function hipotenso(ctx) { return abaixo(ctx, 'pas', 90); }
  function malPerfundido(ctx) { return hipotenso(ctx) || alterado(ctx, 'perfusao') || consciencia(ctx); }

  // ---------- Coração ----------
  function supraBruto(ctx) { return op(ctx, 'ecg_resultado', 'supra') || (op(ctx, 'ecg_repetido', 'mudou') && sim(ctx, 'ecg_mudou_supra')); }
  function ecgCalmo(ctx) { return op(ctx, 'ecg_resultado', 'normal') || op(ctx, 'ecg_resultado', 'alterado_antigo'); }
  function ecgLido(ctx) { return respondida(ctx, 'ecg_resultado') && !op(ctx, 'ecg_resultado', 'nao_feito'); }
  function bre(ctx) { return op(ctx, 'ecg_resultado', 'bre_novo'); }
  function tropoPos(ctx) { return op(ctx, 'troponina_1', 'positiva') || op(ctx, 'troponina_2', 'positiva'); }
  function semTropo(ctx) { return op(ctx, 'troponina_1', 'nao_tenho') || op(ctx, 'troponina_2', 'nao_tenho'); }
  function pericardite(ctx) {
    var dor = sim(ctx, 'piora_posicao') || sim(ctx, 'piora_respirar'), difuso = supraBruto(ctx) && sim(ctx, 'supra_difuso');
    if (disseccao(ctx) || !dor || (supraBruto(ctx) && !difuso)) { return false; }
    return difuso || alterado(ctx, 'atrito') || alterado(ctx, 'us_coracao');
  }
  function iamSupra(ctx) { return (supraBruto(ctx) && !pericardite(ctx)) || (bre(ctx) && sim(ctx, 'sgarbossa')) || op(ctx, 'v7_v9', 'supra'); }
  function inferior(ctx) { return iamSupra(ctx) && sim(ctx, 'parede_inferior'); }
  function vd(ctx) { return inferior(ctx) && op(ctx, 'v3r_v4r', 'supra'); }
  // Enquanto não se sabe se o ventrículo direito entrou, vale como se tivesse entrado.
  function vdAberto(ctx) { return iamSupra(ctx) && supraBruto(ctx) && !nao(ctx, 'parede_inferior') && !op(ctx, 'v3r_v4r', 'normal'); }
  function fatores(ctx) { return ['has', 'diabetes', 'dislipidemia', 'tabagismo', 'historia_familiar', 'obesidade'].filter(function (k) { return tem(ctx, k); }).length; }
  // História do HEART: 0 pouco, 1 moderada, 2 muito suspeita. A soma dos sinais é regra do app.
  function historia(ctx) {
    var aperto = op(ctx, 'tipo', 'aperto'), braco = op(ctx, 'irradia', 'braco_mandibula'), suor = sim(ctx, 'sudorese'), esf = sim(ctx, 'esforco');
    var tipicos = [aperto, braco, suor, esf].filter(Boolean).length;
    var contra = op(ctx, 'tipo', 'pontada') || sim(ctx, 'piora_respirar') || sim(ctx, 'piora_palpar') || sim(ctx, 'piora_posicao');
    var ansioso = sim(ctx, 'ansiedade_gatilho') && !anos(ctx, 40) && fatores(ctx) < 2 && !tem(ctx, 'cardiopatia') && !tem(ctx, 'cocaina');
    if (aperto && suor && !braco && !esf && ansioso) { return 1; }
    if (tipicos >= 2) { return 2; }
    if (!tipicos && (contra || (op(ctx, 'tipo', 'queimacao') && nao(ctx, 'esforco') && nao(ctx, 'sudorese') && nao(ctx, 'dispneia')))) { return 0; }
    return 1;
  }
  function heart(ctx) {
    var falta = [], n = 0, i = idade(ctx), h = historia(ctx), f = fatores(ctx);
    if (!respondida(ctx, 'tipo') || !respondida(ctx, 'esforco') || !respondida(ctx, 'sudorese')) { falta.push('história'); }
    n += h;
    if (i === null) { falta.push('idade'); } else { n += i >= 65 ? 2 : i >= 45 ? 1 : 0; }
    if (!ecgLido(ctx)) { falta.push('ECG'); } else { n += op(ctx, 'ecg_resultado', 'infra_t') || op(ctx, 'ecg_repetido', 'mudou') ? 2 : op(ctx, 'ecg_resultado', 'normal') ? 0 : 1; }
    n += tem(ctx, 'cardiopatia') || tem(ctx, 'avc_previo') || f >= 3 ? 2 : f ? 1 : 0;
    if (tropoPos(ctx)) { n += 2; } else if (!op(ctx, 'troponina_1', 'negativa')) { falta.push('troponina'); }
    return { pontos: n, falta: falta, completo: !falta.length, historia: h };
  }
  function anginaEstavel(ctx) {
    return sim(ctx, 'esforco') && (op(ctx, 'duracao', 'minutos') || op(ctx, 'duracao', 'segundos')) && sim(ctx, 'episodio_previo') && nao(ctx, 'mudou_padrao') && nao(ctx, 'dor_agora') && ecgCalmo(ctx) && !op(ctx, 'ecg_repetido', 'mudou') && !tropoPos(ctx);
  }
  function sca(ctx) {
    if (iamSupra(ctx) || pericardite(ctx) || anginaEstavel(ctx)) { return false; }
    return op(ctx, 'ecg_resultado', 'infra_t') || tropoPos(ctx) || op(ctx, 'ecg_repetido', 'mudou') || bre(ctx) || (historia(ctx) === 2 && !padraoAberto(ctx) && (tem(ctx, 'cardiopatia') || sim(ctx, 'mudou_padrao')));
  }
  // Dor de esforço que já passou: antes de chamar de instável, falta perguntar se é antiga e se mudou.
  function padraoAberto(ctx) { return sim(ctx, 'esforco') && nao(ctx, 'dor_agora') && !nao(ctx, 'episodio_previo') && !respondida(ctx, 'mudou_padrao'); }
  // Quadro que já tem explicação própria, visível no exame.
  function explicado(ctx) { return (zoster(ctx) && historia(ctx) < 2) || (pneumonia(ctx) && historia(ctx) < 2) || anginaEstavel(ctx); }
  // Quem precisa de troponina seriada. Diabético, idoso, renal e quem já tem doença coronária entram mesmo com dor atípica.
  function pedeTropo(ctx) {
    if (tropoPos(ctx)) { return true; }   // resultado positivo nunca some da tela
    if (explicado(ctx)) { return false; }
    var h = historia(ctx);
    return h === 2 || tem(ctx, 'cocaina') || anos(ctx, 65) || algumDe(ctx, ['diabetes', 'cardiopatia', 'drc', 'avc_previo']) || (h === 1 && respondida(ctx, 'tipo') && (anos(ctx, 40) || fatores(ctx) >= 2 || (fatores(ctx) >= 1 && anos(ctx, 30)))) ||
      (anos(ctx, 45) && !parietal(ctx) && (fatores(ctx) >= 2 || sim(ctx, 'vomito'))) || pericardite(ctx) || (sim(ctx, 'piora_posicao') && !parietal(ctx));
  }
  function pedeEcg2(ctx) { return ecgCalmo(ctx) && (op(ctx, 'ecg_repetido', 'mudou') || !explicado(ctx)) && (op(ctx, 'ecg_repetido', 'mudou') || pedeTropo(ctx) || (anos(ctx, 40) && !parietal(ctx))); }
  function heartAberto(ctx) { return ecgLido(ctx) && !explicado(ctx) && !sca(ctx) && !iamSupra(ctx) && heart(ctx).pontos >= 4; }

  // ---------- Aorta ----------
  // ADD-RS: 1 ponto por grupo presente.
  function addrs(ctx) {
    var dor = op(ctx, 'inicio', 'subito') || op(ctx, 'tipo', 'rasgando');
    var exame = alterado(ctx, 'pulsos_pa_bracos') || sim(ctx, 'deficit_neuro') || alterado(ctx, 'neurologico') || alterado(ctx, 'sopro_aortico');
    var choque = hipotenso(ctx);
    return { pontos: (tem(ctx, 'aorta_conhecida') ? 1 : 0) + (dor ? 1 : 0) + (exame || choque ? 1 : 0), soChoque: choque && !exame, dor: dor };
  }
  function disseccao(ctx) {
    var a = addrs(ctx), rasga = op(ctx, 'tipo', 'rasgando'), subito = op(ctx, 'inicio', 'subito'), dorso = op(ctx, 'irradia', 'dorso');
    if (alterado(ctx, 'us_aorta')) { return true; }
    // Hipotensão com dor súbita também é infarto, embolia ou pneumotórax: sozinha não fecha dissecção (regra do app).
    if (a.pontos >= 2 && !(a.soChoque && !rasga && !dorso && !tem(ctx, 'aorta_conhecida'))) { return true; }
    // Vômito forte antes da dor com ar sob a pele é esôfago (regra do app); a aorta segue nos diferenciais.
    if (sim(ctx, 'vomito_antes') && alterado(ctx, 'enfisema_subcutaneo') && !dorso) { return false; }
    return (rasga && (subito || dorso)) || (subito && dorso && (tem(ctx, 'has') || anos(ctx, 60)) && !supraBruto(ctx));
  }
  function aortaAberta(ctx) { return !disseccao(ctx) && (addrs(ctx).dor || tem(ctx, 'aorta_conhecida') || op(ctx, 'irradia', 'dorso')) && !normal(ctx, 'pulsos_pa_bracos'); }

  // ---------- Pulmão ----------
  function pneumotorax(ctx) {
    return op(ctx, 'rx_torax', 'pneumotorax') || (alterado(ctx, 'murmurio_unilateral') && alterado(ctx, 'percussao')) || (alterado(ctx, 'us_pulmao') && (alterado(ctx, 'murmurio_unilateral') || sim(ctx, 'dispneia') || sim(ctx, 'piora_respirar')));
  }
  function hipertensivo(ctx) { return pneumotorax(ctx) && (malPerfundido(ctx) || (abaixo(ctx, 'spo2', 90) && (!tem(ctx, 'dpoc_asma') || alterado(ctx, 'jugulares') || acima(ctx, 'fr', 30))) || (alterado(ctx, 'jugulares') && sim(ctx, 'dispneia'))); }
  function pneumonia(ctx) { return !op(ctx, 'rx_torax', 'mediastino') && sim(ctx, 'febre_tosse') && (alterado(ctx, 'ausculta_pulmonar') || op(ctx, 'rx_torax', 'consolidacao')); }
  // CRB-65: CURB-65 sem ureia.
  // Um ponto só pela idade, dos 65 aos 74, não muda a conduta (regra do app).
  function crbPesa(ctx) { return crb65(ctx) - (anos(ctx, 65) && !anos(ctx, 75) ? 1 : 0); }
  function crb65(ctx) {
    var n = 0, fr = sv(ctx, 'fr'), pad = sv(ctx, 'pad');
    if (consciencia(ctx)) { n += 1; }
    if (fr !== null && fr >= 30) { n += 1; }
    if (hipotenso(ctx) || (pad !== null && pad <= 60)) { n += 1; }
    if (anos(ctx, 65)) { n += 1; }
    return n;
  }
  function rotura(ctx) { return (sim(ctx, 'vomito_antes') && (op(ctx, 'inicio', 'subito') || alterado(ctx, 'enfisema_subcutaneo') || sim(ctx, 'febre_tosse') || op(ctx, 'rx_torax', 'mediastino'))) || (alterado(ctx, 'enfisema_subcutaneo') && !pneumotorax(ctx)); }
  function sintomaTep(ctx) { return sim(ctx, 'dispneia') || sim(ctx, 'piora_respirar') || sim(ctx, 'sincope') || sim(ctx, 'hemoptise'); }
  function riscoTep(ctx) { return algumDe(ctx, ['tev_previo', 'imobilizacao_cirurgia', 'cirurgia_recente', 'cancer_ativo', 'puerperio']) || alterado(ctx, 'mmii') || alterado(ctx, 'us_vv_mmii') || sim(ctx, 'hemoptise'); }
  function parietal(ctx) { return sim(ctx, 'piora_palpar') && alterado(ctx, 'parede_toracica') && !op(ctx, 'tipo', 'aperto') && !op(ctx, 'tipo', 'rasgando'); }
  function zoster(ctx) { return alterado(ctx, 'pele_torax'); }
  function taqui(ctx) { return op(ctx, 'ecg_resultado', 'taquiarritmia'); }
  function outraCausa(ctx) {
    if (iamSupra(ctx) || pericardite(ctx) || pneumonia(ctx) || pneumotorax(ctx) || zoster(ctx) || disseccao(ctx) || taqui(ctx) || rotura(ctx) || anginaEstavel(ctx)) { return true; }
    if (op(ctx, 'ecg_resultado', 'infra_t') && historia(ctx) === 2) { return true; }
    return !riscoTep(ctx) && sv(ctx, 'spo2') !== null && sv(ctx, 'spo2') >= 95 && sv(ctx, 'fc') !== null && sv(ctx, 'fc') <= 110 && !malPerfundido(ctx) && (parietal(ctx) || (sim(ctx, 'ansiedade_gatilho') && normal(ctx, 'mmii') && nao(ctx, 'piora_respirar')));
  }
  // Wells. "Embolia é o mais provável" (3 pontos) é julgamento: aqui, sintoma + risco + nenhuma outra causa (regra do app).
  function wells(ctx) {
    var n = 0, itens = [];
    function soma(cond, p, t) { if (cond) { n += p; itens.push(t); } }
    soma(alterado(ctx, 'mmii') || alterado(ctx, 'us_vv_mmii'), 3, 'sinal de trombose na perna');
    soma(sintomaTep(ctx) && !outraCausa(ctx) && (riscoTep(ctx) || tem(ctx, 'estrogenio') || (acima(ctx, 'fc', 100) && abaixo(ctx, 'spo2', 95))), 3, 'nenhuma outra causa explica melhor');
    soma(tem(ctx, 'tev_previo'), 1.5, 'trombose prévia');
    soma(acima(ctx, 'fc', 100), 1.5, 'FC acima de 100');
    soma(tem(ctx, 'imobilizacao_cirurgia') || tem(ctx, 'cirurgia_recente'), 1.5, 'imobilização ou cirurgia');
    soma(sim(ctx, 'hemoptise'), 1, 'hemoptise');
    soma(tem(ctx, 'cancer_ativo'), 1, 'câncer ativo');
    return { pontos: n, itens: itens };
  }
  function perc(ctx) {
    var i = idade(ctx), fc = sv(ctx, 'fc'), s = sv(ctx, 'spo2');
    return !tem(ctx, 'betabloqueador') && !tem(ctx, 'puerperio') && !gestante(ctx) && wells(ctx).pontos < 2 && i !== null && i < 50 && fc !== null && fc < 100 && s !== null && s >= 95 && normal(ctx, 'mmii') && nao(ctx, 'hemoptise') &&
      !algumDe(ctx, ['cirurgia_recente', 'imobilizacao_cirurgia', 'tev_previo', 'estrogenio']);
  }
  function tep(ctx) {
    if (!sintomaTep(ctx) || disseccao(ctx) || pneumotorax(ctx) || iamSupra(ctx)) { return false; }
    return wells(ctx).pontos > 4 || alterado(ctx, 'us_vv_mmii') || alterado(ctx, 'us_vd');
  }
  // Com estrogênio e pulso de 100 ou mais, ansiedade e dor de parede não bastam: observar até o pulso baixar (regra do app).
  function tepAberto(ctx) {
    if (!sintomaTep(ctx) || tep(ctx)) { return false; }
    if (tem(ctx, 'estrogenio') && acima(ctx, 'fc', 99) && (parietal(ctx) || sim(ctx, 'ansiedade_gatilho'))) { return true; }
    return !outraCausa(ctx) && wells(ctx).pontos >= 2;
  }

  function graveFechado(ctx) { return disseccao(ctx) || iamSupra(ctx) || pneumotorax(ctx) || tep(ctx) || rotura(ctx) || sca(ctx) || taqui(ctx); }
  function coronaria(ctx) { return iamSupra(ctx) || sca(ctx); }
  // Suspeita que vai receber AAS: critério fechado, ou dúvida do coração com troponina positiva ou indisponível.
  function vaiAas(ctx) { return coronaria(ctx) || supraBruto(ctx) || (pedeTropo(ctx) && !pericardite(ctx) && (op(ctx, 'troponina_1', 'nao_tenho') || tropoPos(ctx))); }

  // ---------- Hipóteses ----------
  function hip(id, nome, cid, gravidade, resumo, mecanismo, aFavor, contra, enganos) {
    return { id: id, nome: nome, cid: cid, gravidade: gravidade, resumo: resumo, mecanismo: mecanismo, aFavor: aFavor, contra: contra, enganos: enganos };
  }
  var HIPOTESES = [
    hip('iam_supra', 'Infarto com supra de ST', 'I21.9 (anterior: I21.0; inferior: I21.1)', 'grave', 'Artéria do coração fechada. O tempo até abrir decide quanto músculo sobra.',
      'Uma placa se rompe, a plaqueta gruda e o coágulo fecha o vaso. O músculo sem sangue muda a corrente elétrica, e o ST sobe nas derivações que olham para aquela parede.',
      ['Supra em duas derivações vizinhas', 'Aperto com suor', 'Dor no braço ou na mandíbula'], ['Supra difuso com dor que alivia ao sentar', 'Traçado igual ao antigo'], 'Pericardite, repolarização precoce e dissecção que fecha a coronária.'),
    hip('sca_sem_supra', 'Infarto sem supra ou angina instável', 'I21.4 (angina instável: I20.0)', 'grave', 'A artéria está quase fechada, ou abre e fecha. O primeiro ECG pode vir normal.',
      'O coágulo não fecha o vaso inteiro. Sofre a camada interna do músculo, a mais longe da artéria. Se alguma célula morre, a troponina sobe; se não, é angina instável.',
      ['Aperto em repouso ou crescente', 'Infra de ST ou T invertida', 'Troponina positiva', 'Diabetes, idade, doença coronária'], ['Dor só ao apertar o peito, em jovem sem risco', 'Dois ECG e duas troponinas normais'], 'Refluxo e ansiedade. No diabético, no idoso e na mulher pode vir só como falta de ar, náusea ou cansaço.'),
    hip('disseccao', 'Dissecção de aorta', 'I71.0', 'grave', 'A parede da aorta rasga por dentro. É a que não perdoa anticoagulante.',
      'O sangue entra por um rasgo e separa as camadas da aorta. A dor nasce máxima, porque o rasgo é instantâneo. No caminho ele pode fechar a artéria do braço, do cérebro ou da coronária.',
      ['Início súbito, já no máximo', 'Dor que rasga ou vai para as costas', 'Pulso ou pressão diferente entre os braços', 'Hipertensão'], ['Dor que cresceu em horas', 'Dor à palpação'], 'Infarto: ela pode fechar a coronária e desenhar um supra. Cerca de um terço dos pacientes não tem dor torácica.'),
    hip('tep', 'Embolia pulmonar', 'I26.9', 'grave', 'Coágulo que saiu da perna e parou no pulmão.',
      'O ar chega ao pulmão, mas o sangue não: falta oxigênio com ausculta limpa. O ventrículo direito empurra contra um cano fechado e se dilata.',
      ['Falta de ar súbita com pulmão limpo', 'Cirurgia, imobilização, câncer ou trombose prévia', 'Perna inchada', 'FC acima de 100'], ['Febre com secreção', 'Saturação e pulso normais em jovem sem risco'], 'Pneumonia, ansiedade e infarto. Betabloqueador esconde a taquicardia.'),
    hip('pneumotorax', 'Pneumotórax', 'J93.9 (hipertensivo: J93.0)', 'grave', 'Ar fora do pulmão. Jovem alto e magro, ou doente pulmonar.',
      'Uma bolha rompe e o ar entra na pleura. O pulmão, que é elástico, murcha. Se o ar entra e não sai, a pressão dobra as veias do tórax e o coração para de encher.',
      ['Dor súbita de um lado', 'Falta de ar', 'Murmúrio abolido e som de tambor'], ['Murmúrio igual dos dois lados', 'Pleura que desliza ao ultrassom'], 'Dor muscular no jovem e crise de asma ou DPOC.'),
    hip('rotura_esofago', 'Rotura do esôfago', 'K22.3', 'grave', 'Vômito forte e, logo depois, dor no peito.',
      'O vômito contra a garganta fechada estoura o esôfago embaixo. Saliva e ácido caem no mediastino e infectam. O ar que escapa sobe pela pele do pescoço.',
      ['Vômito forte antes da dor', 'Estalo de ar sob a pele', 'Febre em poucas horas'], ['Sem vômito e sem procedimento no esôfago'], 'Infarto, úlcera perfurada e pancreatite. A ordem conta: aqui o vômito vem antes.'),
    hip('taquiarritmia', 'Taquiarritmia com dor', 'R00.0 (a confirmar; fibrilação atrial: I48)', 'grave', 'O coração corre tanto que não dá tempo de se irrigar.',
      'A coronária enche quando o coração relaxa. Com pulso muito alto, o relaxamento encurta: o músculo pede mais e recebe menos.',
      ['Palpitação que começou de repente', 'ECG com ritmo que não é sinusal'], ['Taquicardia sinusal por dor, febre ou medo'], 'Ansiedade. O contrário também: a arritmia pode ser o efeito do infarto.'),
    hip('pericardite', 'Pericardite ou miocardite', 'I30.9 (miocardite: I40.9)', 'moderada', 'Dor que piora deitado e alivia sentado para a frente.',
      'A capa do coração inflama, em geral depois de uma virose. Deitado, o coração encosta nela; sentado para a frente, ele se afasta. Se a troponina sobe, o músculo inflamou junto.',
      ['Alivia ao sentar para a frente', 'Piora ao respirar fundo', 'Atrito', 'Supra difuso com PR rebaixado'], ['Supra em uma parede só, com espelho', 'Aperto com esforço'], 'Infarto, embolia e dor muscular.'),
    hip('pneumonia', 'Pneumonia', 'J18.9', 'moderada', 'Febre, tosse e dor de um lado ao respirar.',
      'O pulmão não dói. Quando a infecção chega à pleura, que tem nervo, cada respiração esfrega e dói naquele ponto.',
      ['Febre com tosse', 'Crepitação localizada', 'Dor ao respirar'], ['Sem febre e sem tosse', 'Ausculta limpa'], 'Embolia com infarto pulmonar também dá febre baixa e dor pleural. No idoso, a febre pode faltar.'),
    hip('angina_estavel', 'Angina estável', 'I20.8', 'moderada', 'Aperto no esforço, sempre igual, que passa em minutos de repouso.',
      'A placa estreita o vaso, mas está firme. Parado, o sangue basta; no esforço, não. Se o limite não mudou, a placa provavelmente também não.',
      ['Mesmo esforço, mesma dor', 'Passa em minutos de repouso', 'Sem mudança há meses'], ['Dor em repouso', 'Vem com menos esforço que antes', 'Mais de 20 minutos'], 'Angina instável. A pergunta que separa: "mudou?".'),
    hip('refluxo_espasmo', 'Refluxo ou espasmo do esôfago', 'K21.9 (espasmo: K22.4)', 'leve', 'Queimação que sobe, sem relação com esforço.',
      'O esôfago e o coração dividem nervos: o cérebro nem sempre sabe de qual veio a dor. O ácido irrita a mucosa, e o músculo pode se contrair em espasmo.',
      ['Queimação que sobe', 'Piora ao deitar depois de comer', 'Episódios iguais antes'], ['Aparece no esforço', 'Suor ou falta de ar'], 'Infarto. Melhora com antiácido ou com nitrato não separa os dois.'),
    hip('musculoesqueletica', 'Dor da parede do tórax (costocondrite ou muscular)', 'M94.0 (muscular: M79.1)', 'leve', 'Dor que você reproduz com o dedo. Vai para casa.',
      'A cartilagem que prende a costela ao osso inflama, ou o músculo foi forçado. O dedo aperta a própria estrutura doente, e a dor é a mesma.',
      ['Ponto exato, a mesma dor ao apertar', 'Piora ao mexer o braço ou o tronco', 'Esforço ou tosse recente'], ['Aperto com suor', 'Dor que a palpação não reproduz'], 'Infarto: parte dos infartados também tem dor ao apertar. Por isso o ECG vem antes.'),
    hip('herpes_zoster', 'Herpes-zóster', 'B02.9', 'leve', 'Queimação em faixa, de um lado só, com bolhinhas.',
      'O vírus da catapora dormia no gânglio do nervo e acordou. Ele corre por um nervo só, e por isso a faixa não passa do meio do corpo. A dor pode vir dias antes da pele.',
      ['Vesículas em faixa, de um lado', 'Queimação ou choque ao toque leve', '50 anos ou mais'], ['Pele normal (não exclui nos primeiros dias)', 'Dor nos dois lados'], 'Dor muscular, cólica renal e infarto, enquanto a pele não mostra nada.'),
    hip('ansiedade', 'Crise de ansiedade ou pânico', 'F41.0 (não especificada: F41.9)', 'leve', 'Dor real, com o coração saudável. Só fecha depois de afastar o resto.',
      'A descarga de adrenalina acelera o pulso e a respiração. Respirar demais tira gás carbônico: a mão formiga e o peito aperta. O músculo do tórax trabalha dobrado e dói.',
      ['Gatilho ou crises iguais', 'Formigamento nas mãos e na boca', 'Medo de morrer, em jovem sem risco'], ['Saturação baixa', 'Primeira crise depois dos 40', 'Dor no esforço'], 'Embolia, arritmia e infarto também dão medo e falta de ar.'),
    hip('inespecifica', 'Dor torácica de baixo risco, sem causa definida', 'R07.4', 'leve', 'O que é grave ficou longe. Casa, com retorno e consulta marcada.',
      'Muita dor no peito passa sem nome. O trabalho aqui foi afastar o que mata, e isso se diz ao paciente com clareza.',
      ['ECG normal', 'HEART de até 3 pontos', 'Exame e vitais normais'], ['Qualquer sinal de alarme', 'Dor que voltou'], 'Angina de começo recente e embolia pequena.')
  ];

  // ---------- Contexto ----------
  function ctxItem(id, grupo, rotulo, porque, efeitos) { return { id: id, grupo: grupo, rotulo: rotulo, porque: porque, efeitos: efeitos || {} }; }
  var CONTEXTO = [
    ctxItem('has', 'comorbidade', 'Hipertensão', 'Machuca a parede da coronária e da aorta ao longo dos anos. Conta para infarto e para dissecção.', { disseccao: 1 }),
    ctxItem('diabetes', 'comorbidade', 'Diabetes', 'A neuropatia apaga a dor do infarto. Falta de ar, náusea ou cansaço podem ser o único aviso.', { sca_sem_supra: 1 }),
    ctxItem('dislipidemia', 'comorbidade', 'Colesterol alto', 'É a matéria-prima da placa.', {}),
    ctxItem('tabagismo', 'comorbidade', 'Tabagismo', 'Irrita o vaso e deixa a plaqueta mais grudenta. No jovem magro, também favorece a bolha que rompe.', {}),
    ctxItem('obesidade', 'comorbidade', 'Obesidade', 'Conta como fator de risco no HEART. Também aumenta o refluxo.', {}),
    ctxItem('cardiopatia', 'comorbidade', 'Infarto, stent ou ponte de safena', 'Quem já teve placa tem outras. Pergunte se a dor é igual à do infarto.', { sca_sem_supra: 2, angina_estavel: 1 }),
    ctxItem('historia_familiar', 'evento', 'Infarto cedo na família', 'Pai ou irmão antes dos 55, mãe ou irmã antes dos 65 (cortes habituais, não confirmados nesta rodada).', {}),
    ctxItem('insuf_cardiaca', 'comorbidade', 'Insuficiência cardíaca', 'Volume e anti-inflamatório descompensam. O estiramento do coração já solta troponina.', {}),
    ctxItem('drc', 'comorbidade', 'Doença renal crônica', 'A troponina pode ser alta o tempo todo: vale a mudança entre duas. E a enoxaparina se acumula.', {}),
    ctxItem('imunossupressao', 'comorbidade', 'Imunossupressão', 'O zóster se espalha e a pneumonia avança com pouca febre.', { herpes_zoster: 1 }),
    ctxItem('dpoc_asma', 'comorbidade', 'DPOC ou asma', 'Pulmão com bolhas rompe mais e aguenta menos. E betabloqueador pode fechar o brônquio.', { pneumotorax: 1 }),
    ctxItem('avc_previo', 'evento', 'AVC prévio', 'Mostra que há placa em outras artérias. E pode proibir o trombolítico.', {}),
    ctxItem('aorta_conhecida', 'evento', 'Aneurisma, Marfan ou doença da aorta', 'Vale também doença da valva aórtica, cirurgia recente na aorta ou dissecção na família. A parede já é fraca.', { disseccao: 2 }),
    ctxItem('tev_previo', 'evento', 'Trombose ou embolia prévia', 'Quem já fez coágulo faz outro com mais facilidade.', { tep: 2 }),
    ctxItem('cancer_ativo', 'comorbidade', 'Câncer ativo', 'O tumor libera substâncias que ativam a coagulação.', { tep: 1 }),
    ctxItem('puerperio', 'evento', 'Parto nas últimas 6 semanas', 'O sangue fica mais grosso depois do parto, e a embolia é mais comum nesse período.', { tep: 2 }),
    ctxItem('imobilizacao_cirurgia', 'evento', 'Acamado ou operado em 4 semanas', 'A panturrilha parada não bombeia. O sangue estaciona na veia e coagula.', { tep: 2 }),
    ctxItem('cirurgia_recente', 'evento', 'Cirurgia ou trauma grande em 3 semanas', 'Conta para embolia e, ao mesmo tempo, sangra com trombolítico e anticoagulante.', { tep: 1 }),
    ctxItem('estrogenio', 'remedio', 'Anticoncepcional ou reposição', 'O estrogênio faz o fígado produzir mais fator de coagulação.', { tep: 1 }),
    ctxItem('anticoagulante', 'remedio', 'Anticoagulante', 'Embolia fica menos provável se toma direito. Somar enoxaparina ou trombolítico multiplica o sangramento.', {}),
    ctxItem('antiagregante', 'remedio', 'AAS ou clopidogrel', 'Já tem indicação cardíaca, provavelmente. Dor apesar dele pesa mais.', {}),
    ctxItem('betabloqueador', 'remedio', 'Betabloqueador', 'Segura o pulso: FC normal não afasta embolia nem choque.', {}),
    ctxItem('sildenafila', 'remedio', 'Remédio para ereção (últimas 48 h)', 'Sildenafila, tadalafila. Com nitrato, os dois abrem os vasos pelo mesmo caminho e a pressão despenca.', {}),
    ctxItem('cocaina', 'evento', 'Usou cocaína ou crack', 'Fecha a coronária, acelera o coração e sobe a pressão. Dá infarto em jovem, sem placa.', { sca_sem_supra: 2, disseccao: 1 }),
    ctxItem('sangramento_ativo', 'evento', 'Sangramento agora', 'Muda tudo: AAS, enoxaparina e trombolítico esperam.', {}),
    ctxItem('ulcera_previa', 'evento', 'Úlcera prévia', 'Pode voltar a sangrar com AAS. Se está ativa, pesa contra o trombolítico.', { refluxo_espasmo: 1 }),
    ctxItem('alergia_aas', 'evento', 'Alergia a AAS ou anti-inflamatório', 'Pode fechar o brônquio ou inchar a via aérea.', {}),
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
  function pensaLise(ctx) { return iamSupra(ctx) && !disseccao(ctx) && op(ctx, 'trombolitico', 'tenho') && op(ctx, 'tempo_icp', 'mais_120') && sim(ctx, 'ate_12h'); }
  function contraLise(id, texto, porque, soapSim, soapNao, se) {
    return pergunta(id, texto, true, porque, ['Então o trombolítico não entra. O caminho é a angioplastia, mesmo longe.', {}, soapSim], ['Certo. Uma barreira a menos.', {}, soapNao], se || pensaLise);
  }
  var TROPO = [
    ['negativa', 'Negativa', 'Bom começo. Ela demora horas para subir: a segunda é que dá segurança.', { sca_sem_supra: -1 }, 'negativa'],
    ['positiva', 'Positiva', 'Houve lesão do músculo. Com este quadro, é infarto até prova em contrário; embolia, miocardite e rim doente também sobem.', { sca_sem_supra: 3, inespecifica: -3, refluxo_espasmo: -3, musculoesqueletica: -3, ansiedade: -3 }, 'positiva'],
    ['nao_tenho', 'Não tenho o exame', 'Então o ECG repetido e a história carregam o peso. Se há suspeita do coração, ela precisa ser dosada em outro lugar.', {}, 'não disponível na unidade']
  ];
  function tropo(id, texto, porque, nome, se) {
    return escolha(id, texto, true, porque, TROPO.map(function (o) { return [o[0], o[1], id === 'troponina_2' && o[0] === 'negativa' ? 'Duas negativas, com tempo entre elas: infarto fica muito pouco provável.' : o[2], id === 'troponina_2' && o[0] === 'negativa' ? { sca_sem_supra: -2 } : o[3], nome + ' ' + o[4] + '.']; }), se);
  }
  var PERGUNTAS = [
    escolha('ecg_resultado', 'O que o ECG mostrou?', true, 'É o exame dos primeiros 10 minutos. Ele separa quem precisa abrir a artéria agora de quem pode conversar com calma.', [
      ['normal', 'Normal', 'Bom sinal, mas é uma foto. Se a dor continua ou voltar, repita em 10 a 20 minutos.', { iam_supra: -2 }, 'ECG sem alterações agudas.'],
      ['supra', 'Supra de ST', 'Então o relógio começou. Falta saber a parede, afastar dissecção e decidir como abrir a artéria.', { iam_supra: 3, inespecifica: -3 }, 'ECG com supradesnivelamento de ST.'],
      ['infra_t', 'Infra, T invertida ou bifásica', 'O músculo está sofrendo. T bifásica ou bem invertida em V2 e V3, mesmo sem dor, é Wellens: artéria quase fechada. T invertida só em V1 ou DIII costuma ser normal.', { sca_sem_supra: 3, inespecifica: -3 }, 'ECG com alteração isquêmica de ST-T, sem supra.'],
      ['bre_novo', 'Bloqueio de ramo esquerdo', 'O bloqueio esconde o supra. Se é novo ou não há traçado antigo, procure os sinais de Sgarbossa.', { sca_sem_supra: 2, iam_supra: 1, inespecifica: -3 }, 'ECG com bloqueio de ramo esquerdo novo ou presumidamente novo.'],
      ['taquiarritmia', 'Taquiarritmia (não sinusal)', 'O ritmo pode ser a causa da dor. Se há pressão baixa ou confusão, o tratamento é elétrico.', { taquiarritmia: 3, inespecifica: -3 }, 'ECG com taquiarritmia.'],
      ['alterado_antigo', 'Alterado, igual ao antigo', 'Comparar foi a melhor coisa a fazer. Conta como sem mudança aguda, mas repita o traçado.', {}, 'ECG alterado, sem mudança em relação ao anterior.'],
      ['nao_feito', 'Ainda não fiz', 'Faça agora, antes da conversa longa. O alvo é 10 minutos da chegada.', {}, 'ECG pendente.']]),
    pergunta('supra_difuso', 'O supra está em quase todas as derivações?', true, 'O infarto respeita o território de uma artéria e faz espelho do outro lado. A pericardite inflama a capa inteira: supra difuso, com PR rebaixado e sem espelho.',
      ['Sobe pericardite, se a dor muda com a posição ou com a respiração. Na dúvida, trate como infarto e mande o traçado para a referência.', { pericardite: 3, iam_supra: -1 }, 'Supradesnivelamento difuso, sem imagem em espelho.'],
      ['Supra em uma parede só: é infarto até prova em contrário.', { iam_supra: 2, pericardite: -2 }, 'Supradesnivelamento localizado em um território.'], supraBruto),
    pergunta('sgarbossa', 'Há sinal de Sgarbossa?', true, 'No bloqueio, o ST aponta para o lado contrário do QRS. Quando aponta para o mesmo lado (1 mm ou mais), infra de 1 mm ou mais em V1 a V3, ou supra contrário de 5 mm ou mais, há infarto por baixo.',
      ['Conduza como infarto com supra.', { iam_supra: 3 }, 'Critério de Sgarbossa presente.'], ['Não afasta infarto. Conduza como suspeita sem supra, com troponina e ECG seriado.', { sca_sem_supra: 1 }, 'Sem critério de Sgarbossa.'], bre),
    pergunta('parede_inferior', 'O supra é em DII, DIII e aVF?', true, 'Essa parede costuma ser irrigada pela coronária direita, que também alimenta o ventrículo direito.',
      ['Então faça V3R e V4R agora. Até lá, sem nitrato e sem morfina.', {}, 'Supradesnivelamento em parede inferior.'], ['O ventrículo direito fica menos provável.', {}, 'Sem supradesnivelamento em parede inferior.'], function (ctx) { return supraBruto(ctx) && !pericardite(ctx); }),
    escolha('v3r_v4r', 'E em V3R e V4R?', true, 'O ventrículo direito infartado vira um tubo mole: só empurra sangue se estiver cheio. Nitrato e morfina esvaziam as veias.', [
      ['supra', 'Tem supra', 'O ventrículo direito entrou. Nada de nitrato nem morfina. Se a pressão cair com pulmão limpo, volume em etapas.', {}, 'Supradesnivelamento em V3R e V4R.'],
      ['normal', 'Normal', 'Ventrículo direito poupado, por enquanto.', {}, 'V3R e V4R sem supradesnivelamento.'],
      ['nao_feito', 'Ainda não fiz', 'São dois eletrodos trocados de lado. Até ver, trate como se tivesse.', {}, 'Derivações direitas pendentes.']], function (ctx) { return supraBruto(ctx) && !pericardite(ctx) && sim(ctx, 'parede_inferior'); }),
    escolha('v7_v9', 'E em V7, V8 e V9?', true, 'Infra de V1 a V3 pode ser o espelho de um infarto na parede de trás. Só os eletrodos nas costas mostram o supra.', [
      ['supra', 'Tem supra', 'É infarto com supra, da parede posterior. Agora o relógio é o da reperfusão.', { iam_supra: 3 }, 'Supradesnivelamento em V7 a V9.'],
      ['normal', 'Normal', 'Segue como síndrome coronariana sem supra.', {}, 'V7 a V9 sem supradesnivelamento.'],
      ['nao_feito', 'Ainda não fiz', 'São três eletrodos, abaixo da escápula esquerda. Faça agora.', {}, 'Derivações posteriores pendentes.']], function (ctx) { return op(ctx, 'ecg_resultado', 'infra_t'); }),
    escolha('inicio', 'Como a dor começou?', true, 'O que rompe dói no máximo desde o primeiro segundo: aorta, pulmão, esôfago. O coágulo da coronária fecha em minutos. O que inflama leva dias.', [
      ['subito', 'De repente, já no máximo', 'Sobem dissecção, pneumotórax e embolia. Meça a pressão nos dois braços antes de qualquer AAS.', { disseccao: 2, pneumotorax: 2, tep: 1, rotura_esofago: 1, refluxo_espasmo: -1, inespecifica: -1 }, 'Dor de início súbito, com intensidade máxima desde o começo.'],
      ['minutos_horas', 'Cresceu em minutos ou horas', 'É o ritmo mais comum da coronária, e também do refluxo e da ansiedade.', { iam_supra: 1, sca_sem_supra: 1 }, 'Dor de início progressivo, em minutos a horas.'],
      ['dias', 'Já faz dias', 'Descem dissecção e pneumotórax. Sobem parede, pulmão e pericárdio. Dor que vai e volta há dias ainda pode ser angina.', { musculoesqueletica: 1, pneumonia: 1, pericardite: 1, herpes_zoster: 1, disseccao: -1 }, 'Dor há dias.']]),
    escolha('tipo', 'Como é essa dor?', true, 'Víscera tem poucos nervos e dói vago, como peso. Pleura e parede têm muitos e doem em ponta, no lugar exato.', [
      ['aperto', 'Aperto ou peso', 'É como o coração costuma reclamar. O punho fechado no peito diz o mesmo.', { iam_supra: 1, sca_sem_supra: 2, angina_estavel: 1 }, 'Dor em aperto.'],
      ['pontada', 'Pontada', 'Aponta para pleura, pericárdio ou parede. Diminui a chance de infarto, sem zerar.', { musculoesqueletica: 1, pneumotorax: 1, pneumonia: 1, pericardite: 1, sca_sem_supra: -1 }, 'Dor em pontada.'],
      ['rasgando', 'Rasgando', 'Penso na aorta. Sem AAS e sem anticoagulante até afastar.', { disseccao: 3, inespecifica: -3, musculoesqueletica: -2 }, 'Dor com sensação de rasgo.'],
      ['queimacao', 'Queimação', 'Sobe refluxo, e zóster se for na pele. O infarto também pode queimar: o ECG vem antes do antiácido.', { refluxo_espasmo: 3, herpes_zoster: 1 }, 'Dor em queimação.']]),
    escolha('irradia', 'A dor vai para onde?', true, 'Coração, braço e mandíbula chegam à medula em alturas vizinhas, e o cérebro confunde. A aorta desce encostada na coluna.', [
      ['braco_mandibula', 'Braço, ombro ou mandíbula', 'Sobe coronária.', { iam_supra: 1, sca_sem_supra: 2, angina_estavel: 1 }, 'Irradiação para membro superior e mandíbula.'],
      ['dorso', 'Costas', 'Com começo súbito, é aorta até medir os dois braços. Pericárdio e parede também doem atrás.', { disseccao: 2 }, 'Irradiação para o dorso.'],
      ['nao', 'Não vai', 'Não afasta nada sozinho.', { musculoesqueletica: 1 }, 'Sem irradiação.']]),
    pergunta('dor_agora', 'Está com dor agora?', true, 'Dor presente é artéria possivelmente fechada neste momento. Dor que passou muda a pressa, não a investigação.',
      ['Então repita o ECG a cada 10 a 20 minutos enquanto doer.', {}, 'Com dor no momento da avaliação.'], ['Pergunte quanto durou e o que fez passar. Se voltar, ECG na hora.', {}, 'Sem dor no momento da avaliação.']),
    pergunta('esforco', 'Vem ao andar e passa ao parar?', true, 'No esforço, o coração pede mais sangue. Se a artéria está estreita, ele não chega.',
      ['Sobe coronária. A próxima dúvida é se o limite mudou.', { sca_sem_supra: 1, angina_estavel: 2, refluxo_espasmo: -2, musculoesqueletica: -1 }, 'Dor desencadeada por esforço.'], ['Angina estável desce. Infarto não: ele costuma vir em repouso.', { angina_estavel: -3 }, 'Sem relação com esforço.']),
    escolha('duracao', 'Quanto dura cada dor?', true, 'A placa estreita dói por minutos e passa no repouso. O coágulo dói sem parar. Poucos segundos quase nunca é coração.', [
      ['segundos', 'Segundos', 'Pontada de segundos fala mais de parede e nervo.', { sca_sem_supra: -2, musculoesqueletica: 1 }, 'Dor com duração de segundos.'],
      ['minutos', 'Minutos, até 20', 'É o tempo da angina. Falta saber se mudou o padrão.', { angina_estavel: 1 }, 'Dor com duração de minutos.'],
      ['mais_20min', 'Mais de 20 minutos', 'Passou do tempo da angina. Sobe infarto.', { sca_sem_supra: 1, angina_estavel: -3 }, 'Dor com duração superior a 20 minutos.'],
      ['horas_dias', 'Horas ou dias sem parar', 'Dor contínua de muitas horas com ECG e troponina normais afasta bastante o coração.', { musculoesqueletica: 1, angina_estavel: -3 }, 'Dor contínua há horas ou dias.']], function (ctx) { return sim(ctx, 'esforco') || nao(ctx, 'dor_agora'); }),
    pergunta('episodio_previo', 'Já teve dor igual a essa?', true, 'Dor conhecida, sempre igual, fala de algo estável. Dor nova no esforço é angina que está começando.',
      ['Pergunte o que foi da outra vez.', { angina_estavel: 1, refluxo_espasmo: 1 }, 'Episódios prévios semelhantes.'], ['Se vem no esforço, trate como angina recente, que é instável.', { angina_estavel: -3 }, 'Primeiro episódio.'], function (ctx) { return sim(ctx, 'esforco') || op(ctx, 'tipo', 'queimacao') || tem(ctx, 'cardiopatia'); }),
    pergunta('mudou_padrao', 'Essa dor começou ou piorou nos últimos 2 meses?', true, 'Angina nova, ou que passou a vir com menos esforço ou parado, é placa que mudou.',
      ['Angina que cresce é instável, mesmo com ECG normal. Vai para o hospital.', { sca_sem_supra: 3, angina_estavel: -3 }, 'Angina de início recente ou em progressão.'], ['Mesmo padrão há mais de 2 meses: a favor de placa firme.', { angina_estavel: 2 }, 'Padrão da dor inalterado.'], function (ctx) { return sim(ctx, 'episodio_previo') && (sim(ctx, 'esforco') || tem(ctx, 'cardiopatia')); }),
    pergunta('sudorese', 'Suou frio?', true, 'Coração em sofrimento descarrega adrenalina, e a pele fica fria e molhada.',
      ['Pesa a favor do infarto. Dor com suor frio não é gastrite até prova em contrário.', { iam_supra: 1, sca_sem_supra: 2, musculoesqueletica: -1, refluxo_espasmo: -1 }, 'Refere sudorese fria.'], ['Desce um pouco, sem afastar.', {}, 'Nega sudorese.']),
    pergunta('dispneia', 'Está com falta de ar?', true, 'Pode ser ar que não chega, sangue que não passa pelo pulmão ou coração que não esvazia. No diabético, pode ser o próprio infarto.',
      ['Saturação e ausculta decidem o caminho. Falta de ar com pulmão limpo: pense em embolia.', { tep: 2, pneumotorax: 1, pneumonia: 1, sca_sem_supra: 1, ansiedade: 1 }, 'Refere dispneia.'], ['Embolia e pneumotórax descem.', { tep: -1, pneumotorax: -1 }, 'Nega dispneia.']),
    pergunta('piora_respirar', 'Piora ao respirar fundo?', true, 'A pleura e o pericárdio têm nervos e se esfregam a cada respiração. O músculo do coração não sente isso.',
      ['Sobem embolia, pneumotórax, pneumonia, pericardite e parede.', { tep: 1, pneumotorax: 1, pneumonia: 1, pericardite: 1, musculoesqueletica: 1, sca_sem_supra: -1 }, 'Dor ventilatório-dependente.'], ['Causa de pleura desce.', { pneumonia: -1, pericardite: -1 }, 'Dor sem relação com a respiração.']),
    pergunta('piora_posicao', 'Alivia ao sentar para a frente?', true, 'Deitado, o coração encosta no pericárdio inflamado. Inclinado para a frente, ele se afasta.',
      ['Sobe pericardite. Ausculte com ele inclinado: o atrito aparece assim.', { pericardite: 3, sca_sem_supra: -1 }, 'Alívio em posição sentada com o tronco inclinado para a frente.'], ['Pericardite desce.', { pericardite: -2 }, 'Sem alívio com a inclinação do tronco.'], function (ctx) { return sim(ctx, 'piora_respirar') || supraBruto(ctx); }),
    pergunta('piora_palpar', 'Dói igual quando aperta o lugar?', true, 'Se o dedo acorda a mesma dor, ele está em cima da estrutura doente. Mas dor na parede e infarto podem coexistir.',
      ['Sobe parede do tórax. Ajuda, mas não dispensa o ECG.', { musculoesqueletica: 3, sca_sem_supra: -1 }, 'Dor reproduzida à palpação.'], ['Causa muscular desce.', { musculoesqueletica: -2 }, 'Dor não reproduzida à palpação.']),
    pergunta('sincope', 'Desmaiou ou quase desmaiou?', true, 'O cérebro ficou sem sangue por instantes: aorta que rasgou, pulmão entupido ou ritmo que falhou.',
      ['Não vai para casa hoje. Sobem dissecção, embolia e arritmia.', { disseccao: 1, tep: 2, taquiarritmia: 1, inespecifica: -3, ansiedade: -1 }, 'Refere síncope ou pré-síncope.'], ['Descem as causas que derrubam a circulação.', {}, 'Nega síncope.']),
    pergunta('febre_tosse', 'Tem febre com tosse?', true, 'A infecção que chega à pleura faz doer ao respirar.',
      ['Sobe pneumonia. Ausculte com atenção e meça a saturação.', { pneumonia: 3, sca_sem_supra: -1 }, 'Refere febre e tosse.'], ['Pneumonia desce, menos no idoso.', { pneumonia: -2 }, 'Nega febre com tosse.']),
    pergunta('deficit_neuro', 'Teve fraqueza ou dormência de um lado?', true, 'O rasgo da aorta pode fechar a artéria do cérebro ou da medula. Dor no peito com déficit é aorta até afastar.',
      ['Dissecção sobe muito. Não trate como AVC comum nem como infarto comum.', { disseccao: 3, inespecifica: -3 }, 'Refere déficit neurológico associado à dor.'], ['Certo. Falta comparar os pulsos.', {}, 'Nega déficit neurológico.'], function (ctx) { return addrs(ctx).dor || op(ctx, 'irradia', 'dorso') || sim(ctx, 'sincope') || tem(ctx, 'aorta_conhecida') || coronaria(ctx) || tep(ctx); }),
    pergunta('vomito', 'Teve vômito?', true, 'Vômito acompanha o infarto da parede de baixo, que irrita o nervo vago. E o vômito muito forte pode romper o esôfago.',
      ['Agora a ordem importa: o que veio primeiro?', { iam_supra: 1, sca_sem_supra: 1 }, 'Refere vômitos.'], ['Rotura do esôfago fica muito improvável.', { rotura_esofago: -3 }, 'Nega vômitos.'], function (ctx) { return anos(ctx, 40) || tem(ctx, 'diabetes') || op(ctx, 'inicio', 'subito') || op(ctx, 'tipo', 'queimacao'); }),
    pergunta('vomito_antes', 'O vômito forte veio antes da dor?', true, 'No infarto, a dor vem antes. Quando o vômito rompe o esôfago, a dor vem logo depois dele.',
      ['Procure ar sob a pele do pescoço. Jejum absoluto até afastar.', { rotura_esofago: 3, inespecifica: -2 }, 'Vômito vigoroso precedendo a dor.'], ['Rotura do esôfago desce.', { rotura_esofago: -3 }, 'Dor precedeu os vômitos.'], function (ctx) { return sim(ctx, 'vomito'); }),
    pergunta('hemoptise', 'Escarrou sangue?', true, 'O pedaço de pulmão que perdeu sangue morre e sangra para dentro do brônquio.',
      ['Soma no Wells e tira o PERC de jogo.', { tep: 2, inespecifica: -3 }, 'Refere hemoptise.'], ['Certo.', {}, 'Nega hemoptise.'], function (ctx) { return sim(ctx, 'dispneia') || sim(ctx, 'piora_respirar'); }),
    pergunta('ansiedade_gatilho', 'Começou em crise de medo ou nervoso?', true, 'Pergunte de formigamento nas mãos e na boca: é o gás carbônico baixo de quem respira demais. Mas o medo também acompanha a embolia e o infarto.',
      ['Sobe ansiedade, se saturação, pulso, ECG e pernas estiverem normais.', { ansiedade: 3 }, 'Início em contexto de crise de ansiedade.'], ['Ansiedade desce. Não use esse nome por falta de outro.', { ansiedade: -3 }, 'Sem relação com crise de ansiedade.'],
      function (ctx) { return !anos(ctx, 50) && !supraBruto(ctx) && nao(ctx, 'piora_palpar') && (sim(ctx, 'dispneia') || sim(ctx, 'sudorese')); }),
    escolha('ecg_repetido', 'E o segundo ECG?', true, 'A artéria pode abrir e fechar. O segundo traçado, 10 a 20 minutos depois, mostra se a imagem mudou.', [
      ['normal', 'Continua igual', 'Bom. Dois traçados iguais afastam bastante, junto com a troponina.', { iam_supra: -2, sca_sem_supra: -1 }, 'ECG repetido sem mudança.'],
      ['mudou', 'Mudou', 'Mudança é isquemia acontecendo. Diga se apareceu supra.', { sca_sem_supra: 3, iam_supra: 1, inespecifica: -3 }, 'ECG repetido com alteração dinâmica.'],
      ['nao_feito', 'Ainda não fiz', 'Faça antes da alta, ou já, se ainda dói.', {}, 'Repetição do ECG pendente.']], pedeEcg2),
    pergunta('ecg_mudou_supra', 'A mudança foi um supra?', true, 'Supra novo é artéria que fechou agora. O tratamento muda de "investigar" para "abrir".',
      ['Conduza como infarto com supra.', { iam_supra: 3 }, 'Surgimento de supradesnivelamento no ECG seriado.'], ['Então é síndrome coronariana sem supra, de alto risco.', { sca_sem_supra: 2 }, 'Alteração dinâmica sem supradesnivelamento.'], function (ctx) { return pedeEcg2(ctx) && op(ctx, 'ecg_repetido', 'mudou'); }),
    tropo('troponina_1', 'O que deu a primeira troponina?', 'A troponina mora dentro da célula do coração e só aparece no sangue quando a célula morre.', 'Primeira troponina', pedeTropo),
    tropo('troponina_2', 'E a troponina com mais de 6 horas de dor?', 'Ela leva horas para subir. No kit comum, repita a cada 3 horas até passar de 6 a 12 horas do começo da dor. Se a primeira já foi colhida depois disso, repita aqui o resultado dela.', 'Segunda troponina', function (ctx) { return pedeTropo(ctx) && op(ctx, 'troponina_1', 'negativa'); }),
    escolha('rx_torax', 'O que mostrou a radiografia do tórax?', true, 'Vê ar na pleura, consolidação e mediastino largo. Normal não afasta dissecção nem embolia.', [
      ['normal', 'Normal', 'Pneumotórax grande e pneumonia instalada descem.', { pneumotorax: -2, pneumonia: -1 }, 'Radiografia de tórax sem alterações.'],
      ['pneumotorax', 'Pneumotórax', 'Está explicado. Agora: pressão, saturação e se precisa drenar.', { pneumotorax: 3 }, 'Radiografia de tórax com pneumotórax.'],
      ['consolidacao', 'Consolidação', 'Com febre e tosse, é pneumonia.', { pneumonia: 3 }, 'Radiografia de tórax com consolidação.'],
      ['mediastino', 'Mediastino largo ou com ar', 'Largo lembra aorta. Com ar, lembra esôfago.', { disseccao: 2, rotura_esofago: 2, inespecifica: -3 }, 'Radiografia de tórax com alteração do mediastino.'],
      ['nao_tenho', 'Não tenho o exame', 'Então a ausculta, a percussão e o ultrassom fazem esse papel.', {}, 'Radiografia não disponível.']],
      function (ctx) { return !iamSupra(ctx) && (sim(ctx, 'febre_tosse') || alterado(ctx, 'murmurio_unilateral') || alterado(ctx, 'ausculta_pulmonar') || (op(ctx, 'inicio', 'subito') && (sim(ctx, 'dispneia') || sim(ctx, 'piora_respirar'))) || sim(ctx, 'vomito_antes')); }),
    pergunta('glasgow_habitual', 'Essa confusão é a de sempre?', true, 'O que assusta é a mudança, e a família sabe dizer.',
      ['Então não conta como gravidade.', {}, 'Nível de consciência habitual, segundo acompanhante.'], ['Consciência nova alterada é cérebro sem sangue ou sem oxigênio.', { inespecifica: -3 }, 'Alteração da consciência em relação ao habitual.'], function (ctx) { return abaixo(ctx, 'glasgow', 15); }),
    // Só quando há infarto ou embolia: respostas que liberam remédio
    pergunta('sangra_agora', 'Tem algum sangramento agora?', true, 'AAS, enoxaparina e trombolítico impedem o tampão. Fezes pretas também contam.',
      ['Então nenhum dos três entra sem falar com a referência.', {}, 'Refere sangramento ativo.'], ['Uma barreira a menos.', {}, 'Nega sangramento ativo.'], function (ctx) { return vaiAas(ctx) || tep(ctx); }),
    pergunta('tem_alergia_aas', 'Tem alergia a AAS ou aspirina?', true, 'Uns segundos aqui evitam broncoespasmo ou anafilaxia no meio do infarto.',
      ['Sem AAS. Combine o clopidogrel com a referência.', {}, 'Alergia a AAS.'], ['AAS liberado, se não há dúvida de aorta nem sangramento.', {}, 'Nega alergia a AAS.'], function (ctx) { return vaiAas(ctx) && !tem(ctx, 'alergia_aas'); }),
    pergunta('usou_sildenafila', 'Usou remédio para ereção em 48 horas?', true, 'Sildenafila e nitrato abrem os vasos pelo mesmo caminho. Juntos, a pressão cai de forma perigosa.',
      ['Sem nitrato.', {}, 'Uso de inibidor de PDE5 nas últimas 48 horas.'], ['Nitrato possível, se a pressão deixar.', {}, 'Nega uso de inibidor de PDE5 nas últimas 48 horas.'], function (ctx) { return coronaria(ctx) && !tem(ctx, 'sildenafila') && !disseccao(ctx) && !vdAberto(ctx); }),
    pergunta('ate_12h', 'A dor começou há menos de 12 horas?', true, 'Nas primeiras horas ainda há músculo para salvar, e o coágulo é mais mole. Depois, o trombolítico rende pouco e sangra igual.',
      ['Dentro da janela. Cada minuto conta.', {}, 'Início da dor há menos de 12 horas.'], ['Fora da janela do trombolítico. Discuta angioplastia, sobretudo se ainda dói.', {}, 'Início da dor há 12 horas ou mais.'], function (ctx) { return iamSupra(ctx) && !disseccao(ctx); }),
    escolha('tempo_icp', 'Em quanto tempo chega à angioplastia?', true, 'A angioplastia abre melhor, mas só ganha se for rápida. Conte do diagnóstico até o fio passar na artéria, não até a ambulância sair.', [
      ['ate_120', 'Até 120 minutos', 'Então o melhor é a angioplastia. Ligue agora e tire o paciente da maca para a ambulância.', {}, 'Angioplastia estimada em até 120 minutos.'],
      ['mais_120', 'Mais de 120 minutos', 'Então o trombolítico vence, se não houver contraindicação. O alvo é aplicar em 10 minutos.', {}, 'Angioplastia estimada em mais de 120 minutos.']], function (ctx) { return iamSupra(ctx) && !disseccao(ctx); }),
    escolha('trombolitico', 'Há trombolítico na unidade?', true, 'Tenecteplase ou alteplase. Saber já evita perder tempo na farmácia.', [
      ['tenho', 'Tenho', 'Então passe rápido pela lista de contraindicações, uma por clique.', {}, 'Trombolítico disponível na unidade.'],
      ['nao_tenho', 'Não tenho', 'Transfira para o lugar mais perto que reperfunda, seja por cateter ou por trombolítico.', {}, 'Trombolítico não disponível na unidade.']], function (ctx) { return iamSupra(ctx) && !disseccao(ctx) && op(ctx, 'tempo_icp', 'mais_120'); }),
    contraLise('ci_hemorragia', 'Já teve sangramento no cérebro?', 'O vaso que já sangrou pode reabrir. Aqui não há prazo que libere. AVC de causa desconhecida também conta.', 'Antecedente de hemorragia intracraniana.', 'Nega hemorragia intracraniana prévia.'),
    contraLise('ci_avc6m', 'Teve AVC nos últimos 6 meses?', 'A área que infartou fica frágil e pode sangrar.', 'AVC nos últimos 6 meses.', 'Nega AVC nos últimos 6 meses.'),
    contraLise('ci_snc', 'Tem tumor ou aneurisma no cérebro?', 'Vaso anormal sangra com mais facilidade. Cirurgia no cérebro há menos de 2 meses também conta.', 'Lesão estrutural do sistema nervoso central.', 'Nega lesão estrutural do sistema nervoso central.'),
    contraLise('ci_trauma', 'Operou ou bateu a cabeça no último mês?', 'O trombolítico desfaz também os tampões que fecham a ferida.', 'Cirurgia ou trauma craniano no último mês.', 'Nega cirurgia e trauma craniano no último mês.'),
    contraLise('ci_digestivo', 'Sangrou do estômago ou intestino em 30 dias?', 'A lesão pode ainda estar aberta. Úlcera ativa também conta.', 'Sangramento digestivo nos últimos 30 dias.', 'Nega sangramento digestivo nos últimos 30 dias.'),
    contraLise('ci_coagulopatia', 'Tem doença que faz sangrar?', 'Hemofilia, plaqueta baixa e fígado muito doente deixam o sangue sem freio.', 'Distúrbio de coagulação conhecido.', 'Nega distúrbio de coagulação.'),
    contraLise('ci_rcp', 'Precisou de reanimação prolongada?', 'Massagem por mais de 2 minutos, nas últimas 2 semanas, machuca costela e fígado (bula).', 'Reanimação prolongada recente.', 'Nega reanimação recente.'),
    contraLise('ci_puncao', 'Fez punção ou biópsia nas últimas 24 horas?', 'Fígado, rim e coluna não dão para comprimir por fora.', 'Punção em sítio não compressível nas últimas 24 horas.', 'Nega punção recente em sítio não compressível.'),
    pergunta('lesao_72h', 'As bolhas surgiram há menos de 3 dias?', true, 'O antiviral só freia vírus que ainda se multiplica. Depois de 72 horas, rende menos.',
      ['Antiviral agora.', {}, 'Lesões cutâneas há menos de 72 horas.'], ['O ganho é menor. Vale se ainda surgem bolhas novas.', {}, 'Lesões cutâneas há mais de 72 horas.'], zoster),
    // Opcionais: refinam, não travam a alta
    pergunta('palpitacao', 'Sentiu o coração disparar?', false, 'Começo e fim de repente, como um interruptor, falam de arritmia. Subida gradual fala de emoção, febre ou dor.',
      ['Compare com o ECG feito durante o sintoma.', { taquiarritmia: 2, ansiedade: 1 }, 'Refere palpitações.'], ['Arritmia desce.', { taquiarritmia: -1 }, 'Nega palpitações.']),
    pergunta('dor_panturrilha', 'Dói ou inchou uma perna só?', false, 'O coágulo quase sempre nasce na veia da perna.',
      ['Embolia sobe. Comprima a veia com o linear.', { tep: 3, inespecifica: -2 }, 'Refere dor ou edema unilateral de membro inferior.'], ['Não afasta embolia.', {}, 'Nega dor ou edema em membro inferior.'], sintomaTep),
    pergunta('dor_controlada', 'A dor passou ou ficou leve?', false, 'Dor que resiste ao tratamento é artéria ainda fechada, ou diagnóstico errado.',
      ['Bom. Repita os vitais antes de liberar.', {}, 'Dor controlada após tratamento.'], ['Então não é hora de ir para casa. Novo ECG e reveja a hipótese.', { inespecifica: -2 }, 'Dor persistente após tratamento.'])
  ];
  // No supra, o que decide a reperfusão vem logo depois do ECG; sildenafila só depois das contraindicações.
  (function () {
    function tira(id) { for (var i = 0; i < PERGUNTAS.length; i++) { if (PERGUNTAS[i].id === id) { return PERGUNTAS.splice(i, 1)[0]; } } }
    function pos(id) { for (var i = 0; i < PERGUNTAS.length; i++) { if (PERGUNTAS[i].id === id) { return i; } } return PERGUNTAS.length; }
    // Primeiro o que libera o AAS, depois a reperfusão, depois a parede.
    ['v3r_v4r', 'parede_inferior', 'trombolitico', 'tempo_icp', 'ate_12h', 'deficit_neuro', 'tem_alergia_aas', 'sangra_agora', 'irradia', 'tipo', 'inicio'].forEach(function (id) { var x = tira(id); PERGUNTAS.splice(pos('v7_v9') + 1, 0, x); });
    PERGUNTAS.forEach(function (x) { if (['parede_inferior', 'v3r_v4r', 'sangra_agora', 'tem_alergia_aas'].indexOf(x.id) >= 0) { x.sempre = true; } });
    var s = tira('usou_sildenafila'); PERGUNTAS.splice(pos('ci_puncao') + 1, 0, s);
  }());


  // ---------- Exame ----------
  function manobra(id, sistema, nome, como, essencial, porque, n, a, se) {
    var m = { id: id, sistema: sistema, manobra: nome, como: como, essencial: essencial, porque: porque, normal: { soap: n[0], efeitos: n[1] || {} }, alterado: { texto: a[0], soap: a[1], efeitos: a[2] || {} } };
    if (se) { m.se = se; }
    return m;
  }
  function pleural(ctx) { return sim(ctx, 'dispneia') || sim(ctx, 'piora_respirar') || op(ctx, 'inicio', 'subito'); }
  function olharAorta(ctx) { return addrs(ctx).dor || op(ctx, 'irradia', 'dorso') || tem(ctx, 'aorta_conhecida') || sim(ctx, 'deficit_neuro') || sim(ctx, 'sincope') || coronaria(ctx) || tep(ctx); }
  var US = 'Ultrassom à beira do leito';
  var EXAME = [
    manobra('estado_geral', 'Geral', 'Estado geral', 'Olhe da porta: pálido, suado, com medo de se mexer?', true, 'Pele fria e molhada é o corpo desviando sangue para o que importa.',
      ['Bom estado geral, corado, sem sudorese.', {}], ['Trate como grave enquanto investiga.', 'Estado geral comprometido.', { inespecifica: -3, musculoesqueletica: -2 }]),
    manobra('perfusao', 'Circulatório', 'Enchimento capilar', 'Aperte a polpa do dedo por 10 segundos e solte. Acima de 3 segundos é alterado.', true, 'O coração que falha rouba sangue da pele antes de a pressão cair.',
      ['Enchimento capilar de até 3 segundos.', {}], ['Má perfusão: abra o capítulo de hipotensão.', 'Enchimento capilar acima de 3 segundos.', { inespecifica: -3 }],
      function (ctx) { return acima(ctx, 'fc', 100) || abaixo(ctx, 'pas', 100) || sim(ctx, 'sincope') || tem(ctx, 'betabloqueador') || graveFechado(ctx); }),
    manobra('pulsos_pa_bracos', 'Circulatório', 'Pulso e pressão nos dois braços', 'Meça a pressão nos dois braços, um logo depois do outro. Alterado: diferença maior que 20 mmHg, ou pulso ausente de um lado.', true, 'O rasgo da aorta pode fechar a saída da artéria de um braço. Um minuto aqui evita dar AAS numa dissecção.',
      ['Pulsos simétricos e pressão semelhante nos dois membros superiores.', { disseccao: -1 }], ['Dissecção até prova em contrário. Sem AAS, enoxaparina ou trombolítico.', 'Assimetria de pressão arterial entre os membros superiores.', { disseccao: 3, inespecifica: -3 }], olharAorta),
    manobra('jugulares', 'Circulatório', 'Jugulares', 'Cabeceira a 45 graus. Cheias até o ângulo da mandíbula é alterado.', true, 'Mostram a pressão do lado direito do coração.',
      ['Sem turgência jugular.', {}], ['Com pulmão limpo: ventrículo direito, embolia ou tamponamento. Com um lado mudo: pneumotórax hipertensivo.', 'Turgência jugular a 45 graus.', { tep: 1, pneumotorax: 1, inespecifica: -3 }],
      function (ctx) { return sim(ctx, 'dispneia') || abaixo(ctx, 'pas', 100) || iamSupra(ctx) || sim(ctx, 'sincope'); }),
    manobra('ausculta_cardiaca', 'Cardiovascular', 'Ausculta do coração (alterado = sopro ou bulha abafada)', 'Ouça os quatro focos. Compare com o sopro que ele já tinha, se souber.', true, 'Sopro novo com dor é válvula ou septo sofrendo. Bulha abafada é líquido em volta.',
      ['Bulhas rítmicas, normofonéticas, sem sopros.', {}], ['Sopro novo com dor pede ecocardiograma. Muda o destino.', 'Ausculta cardíaca alterada.', { inespecifica: -2 }]),
    manobra('sopro_aortico', 'Cardiovascular', 'Sopro que desce depois da segunda bulha', 'Sentado, inclinado para a frente, ar solto. Borda esquerda do esterno.', false, 'O rasgo que chega à valva aórtica a deixa vazar. Soma ponto no escore de dissecção.',
      ['Sem sopro diastólico em foco aórtico.', {}], ['Com dor aguda, é aorta até prova em contrário.', 'Sopro diastólico em foco aórtico.', { disseccao: 3, inespecifica: -3 }], olharAorta),
    manobra('atrito', 'Cardiovascular', 'Atrito do pericárdio', 'Mesma posição, diafragma apertado. Som de couro raspando.', true, 'As duas folhas inflamadas se esfregam. Vai e volta: não ouvir não exclui.',
      ['Sem atrito pericárdico.', {}], ['Fecha com a dor que muda de posição: pericardite.', 'Atrito pericárdico audível.', { pericardite: 3, inespecifica: -3 }], function (ctx) { return sim(ctx, 'piora_posicao') || (supraBruto(ctx) && sim(ctx, 'supra_difuso')); }),
    manobra('ausculta_pulmonar', 'Respiratório', 'Ausculta do pulmão (alterado = crepitação ou sibilo)', 'Ouça as bases por trás, dos dois lados.', true, 'Crepitação de um lado é infecção. Dos dois lados, com infarto, é água no pulmão.',
      ['Murmúrio vesicular presente, sem ruídos adventícios.', { pneumonia: -1 }], ['Com febre, pneumonia. Com dor coronariana, coração que não esvazia.', 'Ruídos adventícios à ausculta pulmonar.', { pneumonia: 2, inespecifica: -2 }]),
    manobra('murmurio_unilateral', 'Respiratório', 'Um lado sem murmúrio', 'Compare ápice com ápice e base com base. Um lado mudo ou muito mais baixo é alterado.', true, 'O pulmão murchou e o som não chega à parede.',
      ['Murmúrio vesicular simétrico.', { pneumotorax: -2 }], ['Percuta agora: som de tambor é ar; som surdo é líquido.', 'Murmúrio vesicular abolido em um hemitórax.', { pneumotorax: 3, inespecifica: -3 }], pleural),
    manobra('percussao', 'Respiratório', 'Percussão (alterado = som de tambor)', 'Dedo apoiado no espaço entre as costelas, batida seca, um lado contra o outro.', true, 'Ar ressoa, líquido abafa. Isso evita punção no lugar errado.',
      ['Som claro pulmonar à percussão.', { pneumotorax: -1 }], ['Com murmúrio abolido, é pneumotórax.', 'Hipertimpanismo em um hemitórax.', { pneumotorax: 3, inespecifica: -3 }], function (ctx) { return alterado(ctx, 'murmurio_unilateral'); }),
    manobra('parede_toracica', 'Tórax', 'Palpar a parede (alterado = a mesma dor)', 'Um dedo, nas junções da costela com o esterno e no ponto que ele mostra. Pergunte: "é essa a dor?".', true, 'Só vale se for a mesma dor. Todo mundo sente algo se apertar forte.',
      ['Sem dor à palpação da parede torácica.', { musculoesqueletica: -2 }], ['Sobe parede. Não dispensa ECG.', 'Dor reproduzida à palpação da parede torácica.', { musculoesqueletica: 3 }]),
    manobra('pele_torax', 'Pele', 'Pele do tórax e das costas (alterado = bolhas em faixa)', 'Tire a camisa e siga a costela até as costas.', true, 'Zóster se vê em segundos, desde que se olhe.',
      ['Pele do tórax sem lesões.', {}], ['Vesículas em faixa, de um lado: zóster. Está explicado.', 'Vesículas agrupadas em faixa unilateral no tórax.', { herpes_zoster: 3 }]),
    manobra('mmii', 'Membros', 'Pernas (alterado = uma mais inchada e dolorida)', 'Compare as panturrilhas e aperte o trajeto da veia.', true, 'É de onde sai o coágulo do pulmão.',
      ['Membros inferiores simétricos, sem edema ou empastamento.', { tep: -1 }], ['Vale 3 pontos no Wells.', 'Edema assimétrico e dor em panturrilha.', { tep: 3, inespecifica: -3 }], function (ctx) { return sintomaTep(ctx) || sim(ctx, 'dor_panturrilha') || algumDe(ctx, ['tev_previo', 'imobilizacao_cirurgia', 'cancer_ativo']); }),
    manobra('enfisema_subcutaneo', 'Tórax', 'Ar sob a pele', 'Palpe o pescoço e acima das clavículas. Estala como papel de bala.', true, 'O ar do esôfago ou do pulmão roto sobe por ali.',
      ['Sem enfisema subcutâneo.', {}], ['Rotura do esôfago, se houve vômito; pneumotórax, se um lado está mudo.', 'Enfisema subcutâneo cervical.', { rotura_esofago: 3, pneumotorax: 1, inespecifica: -3 }], function (ctx) { return sim(ctx, 'vomito_antes') || alterado(ctx, 'murmurio_unilateral'); }),
    manobra('neurologico', 'Neurológico', 'Força e fala', 'Braços e pernas estendidos, sorriso e uma frase.', true, 'Procura o cérebro sem sangue da dissecção.',
      ['Sem déficit neurológico focal.', {}], ['Com dor no peito, é dissecção até afastar.', 'Déficit neurológico focal.', { disseccao: 3, inespecifica: -3 }], function (ctx) { return addrs(ctx).dor || sim(ctx, 'deficit_neuro') || (iamSupra(ctx) && op(ctx, 'irradia', 'dorso')); }),
    manobra('abdome', 'Abdome', 'Abdome (alterado = dor forte ou defesa)', 'Palpe a boca do estômago e abaixo da costela direita.', false, 'Vesícula, úlcera e pâncreas também doem no peito.',
      ['Abdome flácido, indolor.', {}], ['Abra também o capítulo de dor abdominal.', 'Dor abdominal à palpação.', { inespecifica: -2 }], function (ctx) { return sim(ctx, 'vomito') || op(ctx, 'tipo', 'queimacao'); }),
    manobra('us_pulmao', US, 'Pleura (alterado = não desliza)', 'Linear na frente do tórax, entre duas costelas. A linha branca deve deslizar com a respiração. Compare os lados.', false, 'Ar entre as pleuras apaga o deslizamento. Procurar aqui é mais rápido que a radiografia.',
      ['Deslizamento pleural presente ao ultrassom.', { pneumotorax: -3 }], ['Com murmúrio abolido ou dor súbita, é pneumotórax. Bolha de enfisema e pleura colada também param de deslizar.', 'Deslizamento pleural ausente ao ultrassom.', { pneumotorax: 3, inespecifica: -3 }]),
    manobra('us_coracao', US, 'Líquido em volta do coração', 'Convexo abaixo do xifoide, apontando para o ombro esquerdo. Faixa preta em volta é alterado.', false, 'Mostra derrame da pericardite ou da dissecção que sangrou para o pericárdio.',
      ['Sem derrame pericárdico ao ultrassom.', {}], ['Com pressão baixa, é tamponamento. Com dor que rasga, é dissecção.', 'Derrame pericárdico ao ultrassom.', { pericardite: 2, disseccao: 1, inespecifica: -3 }]),
    manobra('us_vd', US, 'Ventrículo direito maior que o esquerdo', 'Mesma janela. O direito fica mais perto do transdutor e deve ser menor.', false, 'Empurrar contra um pulmão entupido dilata o lado direito.',
      ['Ventrículo direito sem dilatação evidente ao ultrassom.', {}], ['Com falta de ar aguda, é embolia até afastar. DPOC antigo também dilata.', 'Ventrículo direito dilatado ao ultrassom.', { tep: 3, inespecifica: -3 }], sintomaTep),
    manobra('us_vv_mmii', US, 'Veias da perna (alterado = não fecha)', 'Linear na virilha e atrás do joelho. Aperte: a veia deve sumir.', false, 'Coágulo não deixa a veia fechar. Achar um já sustenta o tratamento da embolia.',
      ['Veias femoral e poplítea compressíveis ao ultrassom.', { tep: -1 }], ['Com sintoma no peito, trate como embolia.', 'Veia não compressível em membro inferior ao ultrassom.', { tep: 3, inespecifica: -3 }], function (ctx) { return sintomaTep(ctx) || sim(ctx, 'dor_panturrilha') || alterado(ctx, 'mmii'); }),
    manobra('us_aorta', US, 'Aorta (alterado = dilatada ou com lâmina dentro)', 'Convexo do xifoide ao umbigo, e atrás do coração. Procure uma linha que balança dentro do vaso.', false, 'Ver a lâmina confirma. Não ver não afasta: o tórax quase todo fica escondido.',
      ['Aorta abdominal sem dilatação ou lâmina visível ao ultrassom.', {}], ['Dissecção ou aneurisma. Transferir para cirurgia cardiovascular.', 'Aorta com alteração ao ultrassom.', { disseccao: 3, inespecifica: -3 }], olharAorta)
  ];

  // ---------- Sinais vitais e escores ----------
  function textoHeart(ctx) {
    var h = heart(ctx);
    if (h.falta.length) { return 'HEART incompleto: ' + h.pontos + ' pontos até aqui. Falta: ' + h.falta.join(', ') + '.'; }
    return 'HEART: ' + h.pontos + ' pontos, risco ' + (h.pontos <= 3 ? 'baixo' : h.pontos <= 6 ? 'intermediário' : 'alto') + '.';
  }
  function sinais(ctx) {
    var L = [];
    function s(id, nivel, texto, porque, efeitos) { L.push({ id: id, nivel: nivel, texto: texto, porque: porque, efeitos: efeitos || {} }); }
    var pas = sv(ctx, 'pas'), fc = sv(ctx, 'fc'), fr = sv(ctx, 'fr'), tax = sv(ctx, 'tax'), spo2 = sv(ctx, 'spo2'), hgt = sv(ctx, 'hgt');
    if (hipotenso(ctx)) { s('hipotensao', 'grave', 'PAS ' + pas + ' mmHg com dor no peito.', 'O coração não bombeia, algo o impede de encher, ou há sangramento da aorta. Abra também o capítulo de hipotensão.', { tep: 1, disseccao: 1, inespecifica: -3 }); }
    if (pas !== null && pas >= 180) { s('pas_alta', 'atencao', 'PAS ' + pas + ' mmHg.', 'Dor e medo sobem a pressão. Com dor súbita ou nas costas, pense na aorta. Trate a dor e meça de novo, nos dois braços.', { disseccao: 1 }); }
    if (fc !== null && fc > 150) { s('fc_muito_alta', 'grave', 'FC ' + fc + ' bpm.', 'Acima do que dor e medo costumam fazer num adulto. Olhe o ritmo no ECG.', { taquiarritmia: 2 }); }
    else if (fc !== null && fc > 100) { s('fc_alta', 'atencao', 'FC ' + fc + ' bpm.', 'Conta para embolia. Dor, febre e ansiedade também aceleram: trate e meça de novo.', { tep: 1 }); }
    if (fc !== null && fc < 50) { s('fc_baixa', 'atencao', 'FC ' + fc + ' bpm.', 'No infarto da parede de baixo, a mesma artéria alimenta o nó que comanda o ritmo.', {}); }
    if (tem(ctx, 'betabloqueador') && fc !== null && fc <= 100) { s('fc_mascarada', 'atencao', 'FC ' + fc + ' bpm em uso de betabloqueador: não tranquiliza.', 'O remédio segura o pulso na embolia e no choque. O Wells e o PERC perdem esse ponto.', {}); }
    if (spo2 !== null && spo2 < 95) { s('spo2_baixa', spo2 < 90 ? 'grave' : 'atencao', 'SpO2 ' + spo2 + '%.', 'Parede, refluxo e ansiedade não baixam a saturação. Pulmão limpo com saturação baixa é embolia até afastar.', { tep: 1, pneumonia: 1, pneumotorax: 1, ansiedade: -3, musculoesqueletica: -2, refluxo_espasmo: -2, inespecifica: -2 }); }
    if (fr !== null && fr > 22) { s('fr_alta', 'atencao', 'FR ' + fr + ' irpm.', 'Pulmão, coração ou medo. Olhe a saturação antes de escolher.', {}); }
    if (tax !== null && tax >= 38) { s('febre', 'atencao', 'Tax ' + br(tax, 1) + ' °C.', 'Procure pulmão e pericárdio. Depois de vômito forte, lembre do esôfago.', { pneumonia: 1, pericardite: 1 }); }
    if (hgt !== null && hgt < 70) { s('hgt_baixo', 'grave', 'Glicemia ' + hgt + ' mg/dL.', 'Corrija antes de seguir. Hipoglicemia dá suor frio e palpitação.', {}); }
    if (hgt === null && tem(ctx, 'diabetes')) { s('hgt_falta', 'atencao', 'Diabético sem glicemia medida.', 'Hipoglicemia imita infarto e ansiedade. É uma gota de sangue.', {}); }
    if (tem(ctx, 'diabetes') || anos(ctx, 65)) { s('atipico', 'atencao', 'Diabetes ou 65 anos: o infarto pode vir sem dor típica.', 'Falta de ar, náusea, suor ou cansaço valem como dor. Por isso o app pede ECG repetido e troponina mesmo com quadro fraco.', { sca_sem_supra: 1 }); }
    if (tem(ctx, 'cocaina')) { s('cocaina_info', 'atencao', 'Cocaína: a coronária pode fechar sem placa.', 'Observe por 6 a 12 horas, com ECG e troponina repetidos. Evite betabloqueador: sobra o efeito que fecha o vaso.', {}); }
    if (respondida(ctx, 'tipo') && idade(ctx) !== null && ecgLido(ctx)) { s('formal_heart', 'info', textoHeart(ctx), 'Soma história, ECG, idade, fatores de risco e troponina, de 0 a 2 cada. Até 3 é baixo risco, de 4 a 6 intermediário, 7 ou mais alto. Sem troponina, ele só serve para barrar a alta, nunca para liberar.', {}); }
    if (sintomaTep(ctx)) {
      var w = wells(ctx);
      s('formal_wells_info', 'info', 'Wells para embolia: ' + br(w.pontos, 1) + (w.pontos > 4 ? ', embolia provável.' : ', embolia pouco provável.'),
        (w.itens.length ? 'Pontuou: ' + w.itens.join(', ') + '. ' : 'Nenhum item pontuou. ') + 'Até 4 pontos, o D-dímero decidiria. Sem ele, só o PERC todo negativo afasta sem exame.', {});
      if (perc(ctx)) { s('formal_perc_info', 'info', 'PERC negativo: embolia afastada sem exame.', 'Menos de 50 anos, FC abaixo de 100, saturação de 95% ou mais, pernas iguais, sem hemoptise, hormônio, cirurgia recente nem trombose prévia. Confirme com ele os itens não marcados.', { tep: -3 }); }
    }
    if (addrs(ctx).pontos) { s('formal_addrs_info', 'info', 'ADD-RS para dissecção: ' + addrs(ctx).pontos + ' de 3.', 'Um ponto por grupo: aorta doente conhecida, dor típica, exame alterado. Com 2 ou 3, angiotomografia direto. Com 1, o D-dímero decidiria: sem ele, vale o conjunto e a imagem se a dúvida for real.', {}); }
    return L;
  }

  // ---------- Critérios ----------
  function criterio(id, hipotese, titulo, quando, explicacao, fonte) {
    return { id: id, hipotese: hipotese, titulo: titulo, quando: quando, explicacao: typeof explicacao === 'function' ? explicacao : fixa(explicacao), fonte: fonte };
  }
  function calmo(ctx) { return nao(ctx, 'febre_tosse') && nao(ctx, 'sincope') && !acima(ctx, 'tax', 37.7) && !malPerfundido(ctx) && !graveFechado(ctx); }
  // Na ordem: o primeiro grave da lista lidera.
  var CRITERIOS = [
    criterio('hipertensivo_app', 'pneumotorax', 'Pneumotórax com repercussão (regra do app)', hipertensivo,
      'Ar na pleura com pressão baixa, saturação abaixo de 90% ou jugular cheia. O ar está apertando o coração. Descomprima antes da radiografia.', 'msd_pneu'),
    criterio('formal_addrs', 'disseccao', 'ADD-RS de 2 ou 3 pontos', function (ctx) { return disseccao(ctx) && addrs(ctx).pontos >= 2; },
      function (ctx) { return 'ADD-RS de ' + addrs(ctx).pontos + ': alto risco, angiotomografia direto. Sem AAS, enoxaparina e trombolítico, mesmo se o ECG mostrar supra.'; }, 'sbc_dor'),
    criterio('disseccao_app', 'disseccao', 'Dor de aorta, mesmo com escore baixo (regra do app)', function (ctx) { return disseccao(ctx) && addrs(ctx).pontos < 2; },
      'Dor que rasga com começo súbito ou nas costas, dor súbita nas costas em hipertenso ou depois dos 60, ou aorta alterada ao ultrassom. O escore dá só 1 ponto à dor, e aqui não há D-dímero para completar.', 'sbc_dor'),
    criterio('iam_supra_app', 'iam_supra', 'Supra de ST, ou bloqueio de ramo esquerdo com Sgarbossa', iamSupra,
      function (ctx) { return 'Artéria fechada até prova em contrário. A troponina não decide: não espere por ela. Confira os cortes no traçado: 1 mm em duas derivações vizinhas; em V2 e V3, 2 mm no homem de 40 anos ou mais, 2,5 mm no mais novo e 1,5 mm na mulher.' + (vdAberto(ctx) ? ' Falta ver o ventrículo direito.' : ''); }, 'sbc_dor'),
    criterio('taqui_app', 'taquiarritmia', 'Dor no peito com taquiarritmia no ECG (regra do app)', taqui,
      function (ctx) { return malPerfundido(ctx) ? 'Ritmo rápido com má perfusão: o tratamento é cardioversão elétrica sincronizada.' : 'Pressão mantida dá tempo de olhar o QRS. Largo é ventricular até prova em contrário.'; }, 'choque_app'),
    criterio('formal_wells', 'tep', 'Wells acima de 4: embolia provável', function (ctx) { return tep(ctx) && wells(ctx).pontos > 4; },
      function (ctx) { return 'Wells de ' + br(wells(ctx).pontos, 1) + ' (' + wells(ctx).itens.join(', ') + '). Precisa de angiotomografia. O tratamento começa antes dela, se não houver sangramento.'; }, 'sbc_dor'),
    criterio('tep_app', 'tep', 'Sintoma de embolia com veia que não fecha ou ventrículo direito dilatado (regra do app)', function (ctx) { return tep(ctx) && wells(ctx).pontos <= 4; },
      'Sem tomografia, o ultrassom mostra o coágulo na perna ou o efeito dele no coração. Já sustenta tratar e transferir.', 'esc2019tep'),
    criterio('rotura_app', 'rotura_esofago', 'Dor depois de vômito forte, com sinal de rotura (regra do app)', rotura,
      'O esôfago pode ter rompido. Cada hora com saliva no mediastino piora a infecção. Jejum absoluto, antibiótico e cirurgia.', 'msd_eso'),
    criterio('sca_app', 'sca_sem_supra', 'ECG isquêmico, troponina positiva ou angina que mudou (regra do app)', sca,
      function (ctx) {
        return (tropoPos(ctx) ? 'Troponina positiva com dor no peito é infarto até afastar. Embolia, miocardite e rim doente também elevam.' : op(ctx, 'ecg_resultado', 'infra_t') || op(ctx, 'ecg_repetido', 'mudou') ? 'O traçado mostra o músculo sofrendo. Repita com V7 a V9 e a cada 10 a 20 minutos enquanto doer.' : 'História típica em quem já tem placa, ou limite que diminuiu. ECG normal não afasta angina instável.') + ' ' + textoHeart(ctx);
      }, 'esc2023'),
    criterio('formal_heart', 'sca_sem_supra', 'HEART de 7 pontos ou mais', function (ctx) { return !sca(ctx) && heartAberto(ctx) && heart(ctx).pontos >= 7; },
      'Alto risco de evento em 6 semanas. Vai para o hospital mesmo sem dor.', 'sbc_dor'),
    criterio('pneumotorax_app', 'pneumotorax', 'Ar na pleura, com pressão mantida (regra do app)', function (ctx) { return pneumotorax(ctx) && !hipertensivo(ctx); },
      'Murmúrio abolido com som de tambor, pleura que não desliza ou radiografia. Dá tempo de confirmar. Deixe a agulha por perto.', 'bts'),
    criterio('pericardite_app', 'pericardite', 'Dor de pericárdio com supra difuso, atrito ou derrame', pericardite,
      function (ctx) { return 'Dor típica mais um achado: pericardite possível, e provável se houver dois.' + (supraBruto(ctx) ? ' Há supra: mande o traçado para a referência antes de descartar infarto.' : '') + ' Peça troponina: se subir, o músculo inflamou junto.'; }, 'peri2025'),
    criterio('pneumonia_app', 'pneumonia', 'Febre com tosse e achado no pulmão (regra do app)', pneumonia,
      function (ctx) { return 'Pneumonia. CRB-65 de ' + crb65(ctx) + ' (confusão, FR de 30 ou mais, pressão baixa, 65 anos). Zero, com saturação de 92% ou mais, pode tratar em casa.'; }, 'sbpt2018'),
    criterio('angina_app', 'angina_estavel', 'Dor no esforço, igual há tempo, que passou (regra do app)', anginaEstavel,
      'A placa está firme. Não precisa internar, mas precisa de cardiologista e de saber quando voltar.', 'sbc_dor'),
    criterio('zoster_app', 'herpes_zoster', 'Vesículas em faixa, de um lado só', zoster,
      'O diagnóstico está na pele. Um ECG normal basta para fechar, se não há sinal de alarme.', 'msd_zoster'),
    criterio('parede_app', 'musculoesqueletica', 'A mesma dor ao apertar, sem sinal de alarme (regra do app)', function (ctx) { return parietal(ctx) && calmo(ctx) && ecgCalmo(ctx) && !zoster(ctx); },
      function (ctx) { return 'O dedo reproduziu a dor.' + (pedeTropo(ctx) ? ' Mas o risco dele pede troponina e novo ECG antes da alta: dor na parede não afasta infarto.' : ' Em pessoa de baixo risco com ECG normal, basta.'); }, 'sbc_dor'),
    criterio('ansiedade_app', 'ansiedade', 'Crise de ansiedade com exame e ECG normais (regra do app)', function (ctx) {
      return sim(ctx, 'ansiedade_gatilho') && calmo(ctx) && ecgCalmo(ctx) && nao(ctx, 'esforco') && nao(ctx, 'piora_respirar') && sv(ctx, 'spo2') !== null && sv(ctx, 'spo2') >= 95 && !acima(ctx, 'fc', 110) && !alterado(ctx, 'mmii');
    }, 'O resto foi afastado, e a história fecha. Diga que a dor é real e explique o que o corpo fez.', 'sbc_dor'),
    criterio('refluxo_app', 'refluxo_espasmo', 'Queimação sem esforço, suor ou falta de ar (regra do app)', function (ctx) {
      return op(ctx, 'tipo', 'queimacao') && nao(ctx, 'esforco') && nao(ctx, 'sudorese') && nao(ctx, 'dispneia') && calmo(ctx) && ecgCalmo(ctx) && !parietal(ctx) && !zoster(ctx);
    }, function (ctx) { return 'Quadro de esôfago.' + (pedeEcg2(ctx) && !op(ctx, 'ecg_repetido', 'normal') ? ' Antes de fechar, repita o ECG: há risco de infarto.' : ' Trate o ácido e explique quando voltar.'); }, 'msd_disp'),
    criterio('inespecifica_app', 'inespecifica', 'Tudo respondido e examinado, sem sinal de alarme (regra do app)',
      function (ctx) {
        return !faltaParaAlta(ctx, 'inespecifica').length && !barreirasAlta(ctx, 'inespecifica').length && !REDFLAGS.some(function (f) { return f.quando(ctx); }) &&
          !CRITERIOS.some(function (k) { return k.id !== 'inespecifica_app' && k.quando(ctx); });
      }, 'O que mata ficou longe, e a causa não apareceu. Diga isso com clareza e marque a consulta.', 'sbc_dor')
  ];

  // ---------- Red flags ----------
  // duvida: true = pergunta em aberto; some quando é respondida e segura a alta, sem mandar transferir.
  function flag(id, quando, texto, acao, fonte, duvida) { return { id: id, quando: quando, texto: texto, acao: acao, fonte: fonte, duvida: !!duvida }; }
  var REDFLAGS = [
    flag('rf_hipertensivo', hipertensivo, 'Pneumotórax hipertensivo.', 'Agulha calibrosa agora, no 4º ou 5º espaço, linha axilar média, e dreno em seguida. Não espere radiografia.', 'msd_pneu'),
    flag('rf_perfusao', malPerfundido, 'Dor no peito com pressão baixa, enchimento lento ou consciência alterada.', 'Monitor, dois acessos e capítulo de hipotensão. Pense em bomba, aorta, embolia e pneumotórax.', 'choque_app'),
    flag('rf_disseccao', disseccao, 'Suspeita de dissecção de aorta.', 'Sem AAS, clopidogrel, enoxaparina e trombolítico. Trate a dor e a pressão. Transferir para angiotomografia e cirurgia.', 'sbc_dor'),
    flag('rf_supra', function (ctx) { return iamSupra(ctx) && !disseccao(ctx); },'Infarto com supra de ST.', 'Reperfundir: angioplastia em até 120 minutos ou trombolítico em até 10. Não espere troponina.', 'esc2023'),
    flag('rf_vd', vd, 'Ventrículo direito acometido.', 'Sem nitrato, sem morfina, sem diurético. Pressão baixa com pulmão limpo: 250 mL por vez.', 'rvmi'),
    flag('rf_tep', tep, 'Suspeita forte de embolia pulmonar.', 'Oxigênio se precisar, enoxaparina se não houver contraindicação e transferência para angiotomografia.', 'esc2019tep'),
    flag('rf_rotura', rotura, 'Possível rotura do esôfago.', 'Nada por boca, antibiótico EV e transferência para cirurgia.', 'msd_eso'),
    flag('rf_taqui', taqui, 'Taquiarritmia com dor no peito.', 'Monitor e desfibrilador ao lado. Instável: cardioversão sincronizada.', 'choque_app'),
    flag('rf_sca', function (ctx) { return sca(ctx) && !disseccao(ctx); },'Síndrome coronariana sem supra.', 'Monitor, AAS se não houver contraindicação, ECG seriado e vaga com cardiologia.', 'esc2023'),
    flag('rf_ecg', function (ctx) { return !ecgLido(ctx) && !graveFechado(ctx); }, 'Falta o ECG.', 'Faça agora: 12 derivações em até 10 minutos da chegada.', 'sbc_dor', true),
    flag('rf_vd_aberto', function (ctx) { return vdAberto(ctx) && !vd(ctx) && sim(ctx, 'parede_inferior'); }, 'Infarto inferior sem V3R e V4R.', 'Faça as derivações direitas. Até lá, sem nitrato e sem morfina.', 'sbc2015', true),
    flag('rf_aorta_aberta', function (ctx) { return aortaAberta(ctx) && !pneumotorax(ctx); }, 'Aorta ainda não avaliada.', 'Meça pulso e pressão nos dois braços antes de qualquer AAS ou anticoagulante.', 'sbc_dor', true),
    flag('rf_tep_aberto', tepAberto, 'Embolia pulmonar ainda não afastada.', 'Sem D-dímero e sem PERC negativo, falta exame. Comprima as veias da perna e combine D-dímero ou angiotomografia na referência.', 'sbc_dor', true),
    flag('rf_heart', heartAberto, 'HEART de 4 pontos ou mais.', 'Risco intermediário ou alto: não é alta direta. ECG e troponina seriados, e avaliação cardiológica.', 'sbc_dor', true),
    flag('rf_sem_tropo', function (ctx) { return pedeTropo(ctx) && semTropo(ctx) && !graveFechado(ctx); }, 'Suspeita do coração, sem troponina na unidade.', 'ECG a cada 10 a 20 minutos se doer, e combinar a dosagem na referência. ECG normal sozinho não libera.', 'sbc_dor', true),
    flag('rf_mediastino', function (ctx) { return op(ctx, 'rx_torax', 'mediastino') && !disseccao(ctx) && !rotura(ctx); }, 'Mediastino alterado na radiografia.', 'Largo: aorta. Com ar: esôfago. Compare os dois braços, palpe o pescoço e peça tomografia na referência.', 'sbc_dor', true),
    flag('rf_sincope', function (ctx) { return sim(ctx, 'sincope'); }, 'Dor no peito com desmaio.', 'Monitor e observação. Reveja aorta, embolia e arritmia.', 'sbc_dor', true)
  ];

  // ---------- Remédios da unidade ----------
  function passo(ordem, id, texto, curta, dose, porque, fonte, se) {
    var p = { ordem: ordem, id: id, texto: texto, dose: dose ? (typeof dose === 'function' ? dose : fixa(dose)) : fixa(null), porque: porque, fonte: fonte, conferir: true };
    if (curta) { p.doseCurta = typeof curta === 'function' ? curta : fixa(curta); }
    if (se) { p.se = se; }
    return p;
  }
  function alergia(ctx) { return tem(ctx, 'alergia_conhecida') ? ' Alergia marcada: conferir o nome antes.' : ''; }
  var SEM_PESO = ' Informe o peso para calcular.';
  // AAS: aorta afastada pela conversa, ou pelos dois braços se a dor levantou a suspeita, e sem sangramento.
  // Dúvida de aorta, esôfago ou derrame: pulso igual nos dois braços não afasta (regra do app).
  function aortaDuvida(ctx) { return op(ctx, 'tipo', 'rasgando') || (op(ctx, 'inicio', 'subito') && op(ctx, 'irradia', 'dorso')) || op(ctx, 'rx_torax', 'mediastino'); }
  function sangraDuvida(ctx) { return aortaDuvida(ctx) || rotura(ctx) || alterado(ctx, 'us_coracao'); }
  function podeAas(ctx) {
    return !sangraDuvida(ctx) && respondida(ctx, 'inicio') && respondida(ctx, 'tipo') && respondida(ctx, 'irradia') && !disseccao(ctx) && !aortaAberta(ctx) && nao(ctx, 'sangra_agora') && !tem(ctx, 'sangramento_ativo') && nao(ctx, 'tem_alergia_aas') && !alergicoAas(ctx);
  }
  // Enoxaparina e trombolítico: exigem também os dois braços medidos e nenhum déficit neurológico.
  function podeAntitrombotico(ctx) {
    return !sangraDuvida(ctx) && respondida(ctx, 'inicio') && respondida(ctx, 'tipo') && respondida(ctx, 'irradia') && !disseccao(ctx) && normal(ctx, 'pulsos_pa_bracos') && nao(ctx, 'deficit_neuro') && !alterado(ctx, 'neurologico') &&
      nao(ctx, 'sangra_agora') && !tem(ctx, 'sangramento_ativo');
  }
  function podeEnoxa(ctx) { return podeAntitrombotico(ctx) && !tem(ctx, 'anticoagulante') && !tem(ctx, 'cirurgia_recente') && !alterado(ctx, 'us_coracao'); }
  function faltaAntitrombotico(ctx, soAas) {
    var contra = [], falta = [];
    if (disseccao(ctx)) { contra.push('suspeita de dissecção'); }
    else if (sangraDuvida(ctx)) { contra.push('dúvida de aorta, esôfago ou derrame: decidir com a referência'); }
    if (sim(ctx, 'sangra_agora') || tem(ctx, 'sangramento_ativo')) { contra.push('sangramento'); }
    if (soAas && alergicoAas(ctx)) { contra.push('alergia a AAS: combinar clopidogrel com a referência'); }
    if (!soAas) {
      if (tem(ctx, 'anticoagulante')) { contra.push('já usa anticoagulante: anotar nome e hora da última dose'); }
      if (tem(ctx, 'cirurgia_recente')) { (tep(ctx) ? falta : contra).push(tep(ctx) ? 'decidir já com o cirurgião e a referência (operado há pouco)' : 'cirurgia ou trauma recente'); }
      if (alterado(ctx, 'us_coracao')) { contra.push('derrame no pericárdio'); }
      if (sim(ctx, 'deficit_neuro') || alterado(ctx, 'neurologico')) { contra.push('déficit neurológico'); }
      if (!respondida(ctx, 'deficit_neuro')) { falta.push('perguntar déficit neurológico'); }
    }
    [['inicio', 'como a dor começou'], ['tipo', 'tipo da dor'], ['irradia', 'para onde vai'], ['sangra_agora', 'sangramento agora']].forEach(function (x) { if (!respondida(ctx, x[0])) { falta.push(x[1]); } });
    if (!normal(ctx, 'pulsos_pa_bracos') && !alterado(ctx, 'pulsos_pa_bracos') && (!soAas || aortaAberta(ctx))) { falta.push('pulso e pressão nos dois braços'); }
    if (soAas && !alergicoAas(ctx) && !nao(ctx, 'tem_alergia_aas')) { falta.push('alergia a AAS'); }
    return (contra.length ? 'NÃO APLICAR: ' + contra.join('; ') + '. ' : '') + (falta.length ? 'Falta: ' + falta.join('; ') + '.' : '');
  }
  function podeNitrato(ctx) {
    var pas = sv(ctx, 'pas'), fc = sv(ctx, 'fc');
    return coronaria(ctx) && sim(ctx, 'dor_agora') && !disseccao(ctx) && !aortaAberta(ctx) && pas !== null && pas >= 100 && fc !== null && fc >= 50 && fc <= 110 && !vdAberto(ctx) && !tem(ctx, 'sildenafila') && nao(ctx, 'usou_sildenafila') && !malPerfundido(ctx) && !alterado(ctx, 'ausculta_cardiaca');
  }
  function podeMorfina(ctx) {
    var pas = sv(ctx, 'pas'), s = sv(ctx, 'spo2');
    return sim(ctx, 'dor_agora') && pas !== null && pas >= 100 && s !== null && s >= 90 && !malPerfundido(ctx) && !vdAberto(ctx) && !inferior(ctx);
  }
  var CONTRA_AINE = [['drc', 'doença renal'], ['ulcera_previa', 'úlcera prévia'], ['anticoagulante', 'anticoagulante'], ['antiagregante', 'AAS ou clopidogrel'], ['cardiopatia', 'doença coronária'], ['insuf_cardiaca', 'insuficiência cardíaca'], ['alergia_aas', 'alergia'], ['sangramento_ativo', 'sangramento'], ['avc_previo', 'AVC prévio'], ['has', 'hipertensão']];
  function porqueSemAine(ctx) {
    var L = CONTRA_AINE.filter(function (x) { return tem(ctx, x[0]); }).map(function (x) { return x[1]; });
    if (alergicoAas(ctx) && L.indexOf('alergia') < 0) { L.push('alergia a AAS'); }
    if (sim(ctx, 'sangra_agora')) { L.push('sangramento'); }
    if (tem(ctx, 'dpoc_asma')) { L.push('asma ou DPOC'); }
    if (gestante(ctx)) { L.push('gestação'); }
    if (amamenta(ctx)) { L.push('amamentação'); }
    if (anos(ctx, 65)) { L.push('65 anos ou mais'); }
    if (coronaria(ctx)) { L.push('suspeita de infarto'); }
    if (malPerfundido(ctx)) { L.push('má perfusão'); }
    return L;
  }
  function podeAine(ctx) { return !porqueSemAine(ctx).length; }
  function podeDipirona(ctx) { return !gestante(ctx) && !amamenta(ctx) && !malPerfundido(ctx) && !abaixo(ctx, 'pas', 100); }

  // Tenecteplase: faixas da bula. Metade da dose com 75 anos ou mais (ESC 2023, estudo STREAM). Teto de 50 mg.
  function mgTnk(ctx) {
    var p = peso(ctx), i = idade(ctx);
    if (p === null || i === null) { return null; }
    return (p < 60 ? 30 : p < 70 ? 35 : p < 80 ? 40 : p < 90 ? 45 : 50) / (i >= 75 ? 2 : 1);
  }
  function doseTnk(ctx) {
    var mg = mgTnk(ctx);
    if (mg === null) { return 'Informe ' + (idade(ctx) === null ? 'a idade' : 'o peso') + ' para calcular. Dose única conforme o peso; metade com 75 anos ou mais; máximo de 50 mg.'; }
    return 'Tenecteplase ' + br(mg, 1) + ' mg = ' + br(mg / 5, 1) + ' mL da solução de 5 mg/mL, EV em bolus de 5 a 10 segundos, dose única.' + (anos(ctx, 75) ? ' Já é a metade da dose, pela idade.' : '') + ' Reconstituir só com o diluente da caixa. Usar acesso só com SF 0,9% e lavar depois.' + alergia(ctx);
  }
  function doseAlteplase(ctx) {
    var p = peso(ctx);
    if (p === null) { return '15 mg EV em bolus; depois 0,75 mg/kg em 30 min (máximo 50 mg); depois 0,5 mg/kg em 60 min (máximo 35 mg). Total de até 100 mg.' + SEM_PESO; }
    return 'Alteplase 15 mg EV em bolus; depois ' + br(Math.min(0.75 * p, 50), 0) + ' mg em 30 min; depois ' + br(Math.min(0.5 * p, 35), 0) + ' mg em 60 min (0,75 e 0,5 mg/kg; total de até 100 mg).';
  }
  var RIM = ' Clearance abaixo de 30 mL/min: 1 mg/kg a cada 24 h.';
  function doseEnoxa(ctx) {
    var p = peso(ctx), rim = RIM;
    if (tem(ctx, 'drc')) { return 'Doença renal: calcular o clearance antes. Abaixo de 30 mL/min, 1 mg/kg SC a cada 24 h; de 30 para cima, 1 mg/kg a cada 12 h.'; }
    if (p === null) { return 'Enoxaparina 1 mg/kg SC a cada 12 h.' + SEM_PESO + rim; }
    if (p > 150) { return 'Enoxaparina 1 mg/kg SC a cada 12 h. Acima de 150 kg o app não calcula: conferir com a referência.' + rim; }
    return 'Enoxaparina ' + br(p, 0) + ' mg SC a cada 12 h (1 mg/kg).' + rim;
  }
  function doseEnoxaLise(ctx) {
    var p = peso(ctx), i = idade(ctx);
    if (i === null) { return 'Informe a idade: com 75 anos ou mais, não há bolus e a dose é menor.'; }
    if (i >= 75) { return 'Sem bolus EV. Enoxaparina ' + (p === null ? '0,75 mg/kg SC a cada 12 h, máximo de 75 mg nas 2 primeiras doses.' + SEM_PESO : br(Math.min(0.75 * p, 75), 0) + ' mg SC a cada 12 h (0,75 mg/kg; máximo de 75 mg nas 2 primeiras).') + RIM; }
    return 'Enoxaparina 30 mg EV em bolus; em seguida ' + (p === null ? '1 mg/kg SC a cada 12 h, máximo de 100 mg nas 2 primeiras doses.' + SEM_PESO : br(Math.min(p, 100), 0) + ' mg SC a cada 12 h (1 mg/kg; máximo de 100 mg nas 2 primeiras).') + RIM;
  }
  var CI = [['ci_hemorragia', 'sangramento no cérebro'], ['ci_avc6m', 'AVC em 6 meses'], ['ci_snc', 'tumor ou aneurisma no cérebro'], ['ci_trauma', 'cirurgia ou trauma de crânio em 1 mês'], ['ci_digestivo', 'sangramento digestivo em 30 dias'], ['ci_coagulopatia', 'distúrbio de coagulação'], ['ci_puncao', 'punção em 24 h'], ['ci_rcp', 'reanimação prolongada em 2 semanas']];
  function pressaoAlta(ctx) { return acima(ctx, 'pas', 180) || acima(ctx, 'pad', 110); }
  function contraLiseLista(ctx) {
    var L = CI.filter(function (x) { return sim(ctx, x[0]); }).map(function (x) { return x[1]; });
    if (tem(ctx, 'anticoagulante')) { L.push('anticoagulante em uso'); }
    if (tem(ctx, 'cirurgia_recente')) { L.push('cirurgia ou trauma recente'); }
    if (gestante(ctx)) { L.push('gestação'); }
    if (tem(ctx, 'puerperio')) { L.push('parto recente'); }
    if (pressaoAlta(ctx)) { L.push('pressão acima de 180 x 110: baixar antes (corte não confirmado nas fontes abertas)'); }
    return L;
  }
  function podeLise(ctx) { return pensaLise(ctx) && podeAntitrombotico(ctx) && sv(ctx, 'pas') !== null && sv(ctx, 'pad') !== null && !contraLiseLista(ctx).length && CI.every(function (x) { return nao(ctx, x[0]); }); }
  function faltaLise(ctx) {
    var c = contraLiseLista(ctx), f = CI.filter(function (x) { return !respondida(ctx, x[0]); }).map(function (x) { return x[1]; }), a = faltaAntitrombotico(ctx, false);
    return (c.length ? 'Contraindicação: ' + c.join('; ') + '. Decidir com a referência. ' : '') + (f.length ? 'Falta perguntar: ' + f.join('; ') + '. ' : '') + a + (sv(ctx, 'pas') === null || sv(ctx, 'pad') === null ? ' Medir a pressão, máxima e mínima.' : '');
  }

  function suporte(ordem) { return passo(ordem, 'suporte', 'Monitor, desfibrilador ao lado e acesso venoso. Oxigênio só se a saturação estiver abaixo de 90%.', 'Monitor, acesso, desfibrilador ao lado', null, 'A morte precoce do infarto é por arritmia, e o choque resolve. Oxigênio em quem satura bem não ajuda. As fontes divergem: a SBC de 2015 usava 94%; a ESC de 2023, 90%.', 'esc2023'); }
  function aas(ordem) {
    return [
      passo(ordem, 'aas', 'AAS mastigado. Mastigar faz agir mais rápido.', 'AAS 2 a 3 comprimidos de 100 mg, mastigar', function (ctx) { return 'AAS 160 a 325 mg: 2 a 3 comprimidos de 100 mg, mastigados, uma vez.' + (tem(ctx, 'ulcera_previa') ? ' Úlcera prévia: confirmar que não está ativa.' : '') + (tem(ctx, 'antiagregante') ? ' Já usa antiagregante: a dose de ataque continua valendo se for só AAS diário.' : '') + alergia(ctx); },
        'A plaqueta gruda na placa rompida e chama outras. O AAS desliga esse chamado.', 'sbc2015', podeAas),
      passo(ordem, 'aas_falta', 'Antes do AAS: afastar dissecção, sangramento e alergia.', 'Antes do AAS: ver o que falta', function (ctx) { return faltaAntitrombotico(ctx, true); }, 'Na dissecção e no sangramento ele agrava. São poucos cliques.', 'sbc_dor', function (ctx) { return !podeAas(ctx); })
    ];
  }
  function nitrato(ordem) {
    return passo(ordem, 'nitrato', 'Nitrato sublingual, se ainda dói.', 'Isossorbida 5 mg sublingual', 'Dinitrato de isossorbida 5 mg sublingual. Pode repetir a cada 5 min, até 3 doses, medindo a pressão antes de cada uma.',
      'Abre as veias e tira carga do coração. Não usar com PAS abaixo de 90, ventrículo direito acometido, remédio para ereção nas últimas 24 a 48 h ou estenose aórtica grave. O app só libera a partir de 100 (regra do app).', 'sbc2015', podeNitrato);
  }
  function morfina(ordem) {
    return passo(ordem, 'morfina', 'Dor forte que não cedeu: morfina em frações, com PA, FR e saturação vigiadas.', 'Morfina 2 a 4 mg EV lenta', function (ctx) { return 'Morfina 2 a 4 mg EV lenta, diluída. Reavaliar e repetir a cada 5 a 15 min, se precisar.' + (anos(ctx, 65) || tem(ctx, 'drc') ? ' Idoso ou renal: começar pela menor e espaçar.' : '') + alergia(ctx); },
      'Tira a dor e a descarga de adrenalina. Não entra no infarto inferior, com ventrículo direito acometido ou com pressão baixa: ela também abre as veias.', 'sbc2015', podeMorfina);
  }
  function enoxa(ordem) {
    return [
      passo(ordem, 'enoxaparina', 'Enoxaparina em dose de tratamento.', 'Enoxaparina SC, dose de tratamento', doseEnoxa, 'Impede o coágulo de crescer. Avise a hora da dose: muda o que farão na chegada.', 'bula_enoxa', function (ctx) { return podeEnoxa(ctx) && (coronaria(ctx) || tep(ctx)); }),
      passo(ordem, 'enoxaparina_falta', 'Antes da enoxaparina: afastar dissecção e sangramento.', 'Antes da enoxaparina: ver o que falta', function (ctx) { return faltaAntitrombotico(ctx, false); }, 'Dissecção e sangramento também dão dor no peito, e o anticoagulante agrava os dois.', 'sbc_dor', function (ctx) { return !podeEnoxa(ctx) && (coronaria(ctx) || tep(ctx)); })
    ];
  }
  function analgesia(ordem) {
    return [
      passo(ordem, 'dipirona', 'Dipirona para a dor.', 'Dipirona 1 g EV lenta', function (ctx) { return 'Dipirona 1 g (2 mL de 500 mg/mL) EV, no máximo 1 mL por minuto. Até 4 vezes ao dia; máximo de 5 g por dia.' + alergia(ctx); },
        'Corta a dor sem agredir estômago nem rim. Rápida demais, baixa a pressão.', 'bula_dipirona', function (ctx) { return podeDipirona(ctx) && !nao(ctx, 'dor_agora'); }),
      passo(ordem, 'paracetamol', 'Sem dipirona neste caso: paracetamol.', 'Paracetamol 750 mg por boca', 'Paracetamol 750 mg por boca a cada 6 h; máximo de 4 comprimidos por dia.', 'Alivia sem mexer na pressão nem na coagulação.', 'bula_paracetamol', function (ctx) { return !podeDipirona(ctx) && !nao(ctx, 'dor_agora'); })
    ];
  }
  function anti(ordem, porque) {
    return [
      passo(ordem, 'aine', 'Anti-inflamatório por boca, por pouco tempo.', 'Ibuprofeno 600 mg por boca', function (ctx) { return 'Ibuprofeno 600 mg por boca a cada 8 h, por até 3 dias, com alimento.' + (mulher(ctx) ? ' Se houver chance de gravidez, teste antes.' : '') + alergia(ctx); }, porque, 'bula_ibuprofeno', podeAine),
      passo(ordem, 'sem_aine', 'Sem anti-inflamatório neste paciente.', 'Sem anti-inflamatório neste caso', function (ctx) { return 'Motivo: ' + porqueSemAine(ctx).join(', ') + '. Usar dipirona ou paracetamol.'; }, 'Ele retém sal, fecha a artéria do rim, agride o estômago e aumenta o risco cardíaco.', 'bula_ibuprofeno', function (ctx) { return !podeAine(ctx); })
    ];
  }
  function volumeVd(ordem) {
    return passo(ordem, 'volume_vd', 'Pressão baixa com ventrículo direito acometido e pulmão limpo: volume em etapas.', 'SF 0,9% 250 mL e reavaliar', '250 mL de SF 0,9% por vez, com ausculta entre uma e outra. Parar se surgir crepitação.', 'O ventrículo direito só empurra sangue se estiver cheio. Mas o excesso o estica e atrapalha o esquerdo.', 'rvmi', function (ctx) { return vd(ctx) && hipotenso(ctx) && normal(ctx, 'ausculta_pulmonar') && !tem(ctx, 'insuf_cardiaca'); });
  }
  function cocaina(ordem) {
    return passo(ordem, 'cocaina', 'Cocaína: benzodiazepínico EV junto do tratamento.', 'Benzodiazepínico EV (dose não confirmada)', 'Droga e dose: não confirmadas nesta rodada; usar o protocolo local. Vigiar respiração e saturação. Soma com a morfina.', 'A descarga vem do cérebro. Acalmar baixa pulso, pressão e aperto da coronária.', 'aha_cocaina', function (ctx) { return tem(ctx, 'cocaina') && sv(ctx, 'spo2') !== null && !abaixo(ctx, 'spo2', 94) && sv(ctx, 'glasgow') === 15; });
  }
  function transferir(ordem, texto, curta, fonteId) { return passo(ordem, 'transferencia', texto, curta || 'Acionar a transferência agora', null, 'Aqui você ganha tempo. Quem resolve é o hospital com o recurso.', fonteId || 'sbc_dor'); }
  function evitar(texto, porque, fonte) { return { texto: texto, porque: porque, fonte: fonte }; }
  function observar(tempo, porque, fonte) { return { tempo: typeof tempo === 'function' ? tempo : fixa(tempo), porque: porque, fonte: fonte }; }
  function rever(texto, porque) { return passo(1, 'rever', texto, null, null, porque, 'sbc_dor'); }
  var ATE_SAIR = 'Até a transferência, com monitor. PA, FC, saturação e dor a cada 15 a 30 min (intervalo: regra do app).';
  function hospital(destinoTexto, passos, reverPasso, evita, transfere) {
    return { destino: 'transferencia', destinoTexto: destinoTexto, passos: passos, seNaoResponder: [].concat(reverPasso), evitar: evita, criteriosAlta: ['Sem alta com esta suspeita'],
      observacao: observar(ATE_SAIR, 'A piora costuma ser súbita, e o monitor avisa antes.', 'sbc_dor'), transferirSe: transfere };
  }
  function segundoEcg(ordem) { return passo(ordem, 'segundo_ecg', 'Repetir o ECG antes da alta.', 'Repetir o ECG', null, 'Um traçado é uma foto. O segundo mostra se algo mudou.', 'sbc_dor', function (ctx) { return pedeEcg2(ctx) && !op(ctx, 'ecg_repetido', 'normal'); }); }
  function troponina(ordem) {
    return passo(ordem, 'troponina', 'Troponina agora e de novo em 3 horas.', 'Troponina agora e em 3 h', 'Kit comum: repetir a cada 3 h até passar de 6 a 12 h do início da dor. Sem o exame: combinar a dosagem na referência.', 'Uma só, colhida cedo, pode vir negativa num infarto que está começando.', 'sbc_dor', function (ctx) { return pedeTropo(ctx) && !op(ctx, 'troponina_2', 'negativa') && !tropoPos(ctx); });
  }
  var NAO_CORACAO = evitar('Dar alta porque melhorou com antiácido, nitrato ou analgésico.', 'Coração, esôfago e parede podem melhorar com qualquer um deles. Quem libera é o conjunto.', 'sbc_dor');
  var ALTA = ['ECG sem isquemia, repetido quando há risco', 'Troponina seriada negativa, quando indicada', 'HEART de até 3 pontos', 'Vitais normais e dor controlada', 'Sabe quando voltar e consegue voltar'];

  var CONDUTAS = {
    iam_supra: hospital('Transferir para reperfusão. Avise o hospital antes de sair.', [].concat(
      suporte(1), aas(2),
      passo(2, 'clopidogrel', 'Clopidogrel junto do AAS.', function (ctx) { return idade(ctx) === null ? 'Clopidogrel: informe a idade' : anos(ctx, 75) ? (op(ctx, 'tempo_icp', 'ate_120') ? 'Clopidogrel: combinar a dose' : 'Clopidogrel 75 mg por boca') : 'Clopidogrel 300 mg por boca'; },
        function (ctx) { return (idade(ctx) === null ? 'Informe a idade: 300 mg antes dos 75 anos; 75 mg a partir dos 75, sem ataque.' : anos(ctx, 75) ? (op(ctx, 'tempo_icp', 'ate_120') ? 'Com 75 anos ou mais: a dose de ataque para angioplastia é definida pela hemodinâmica.' : 'Clopidogrel 75 mg (1 comprimido), sem ataque.') : 'Clopidogrel 300 mg (4 comprimidos de 75 mg), dose de ataque.') + (op(ctx, 'tempo_icp', 'ate_120') ? ' Vai para angioplastia: combinar antes com a hemodinâmica, que pode preferir outra droga.' : '') + alergia(ctx); },
        'O AAS fecha uma porta da plaqueta; ele fecha outra. No idoso, o ataque sangra mais do que ajuda.', 'sbc2015', podeAas),
      passo(3, 'icp', 'Angioplastia em até 120 minutos: sair agora, com médico e desfibrilador. Mande a foto do ECG.', 'Sair já para a angioplastia', null, 'O tempo conta do diagnóstico até o fio passar. Não atrase por exame de sangue nem radiografia.', 'esc2023', function (ctx) { return op(ctx, 'tempo_icp', 'ate_120'); }),
      passo(3, 'trombolise', 'Trombolítico agora: tenecteplase. Alvo de 10 minutos depois da decisão.', function (ctx) { var mg = mgTnk(ctx); return mg === null ? 'Tenecteplase: informe peso e idade' : 'Tenecteplase ' + br(mg, 1) + ' mg EV em bolus'; }, doseTnk,
        'Dissolve o coágulo que fecha a artéria. O risco é sangrar no cérebro: por isso a lista antes e meia dose a partir dos 75 anos. No choque, a angioplastia é melhor: ligue antes.', 'bula_tnk', podeLise),
      passo(3, 'trombolise_alteplase', 'Se a unidade só tem alteplase, use esta no lugar da tenecteplase. Nunca as duas.', 'Só alteplase? Ver esquema', doseAlteplase, 'Mesmo efeito, mas age por pouco tempo e precisa de infusão.', 'sp_iam', podeLise),
      passo(3, 'trombolise_falta', 'Antes do trombolítico: fechar a lista.', function (ctx) { return contraLiseLista(ctx).length ? 'Trombolítico contraindicado: angioplastia' : 'Trombolítico: ver o que falta'; }, faltaLise, 'Cada item é um lugar por onde ele pode sangrar.', 'sp_iam', function (ctx) { return pensaLise(ctx) && !podeLise(ctx); }),
      passo(3, 'sem_trombolitico', 'Sem trombolítico ou fora da janela: transferir para o serviço mais perto que reperfunda.', 'Transferir para reperfusão já', null, 'Pode valer mais um hospital próximo com trombolítico que uma hemodinâmica distante.', 'esc2023', function (ctx) { return !disseccao(ctx) && (op(ctx, 'trombolitico', 'nao_tenho') || nao(ctx, 'ate_12h')); }),
      passo(4, 'enoxaparina_lise', 'Enoxaparina junto do trombolítico.', 'Enoxaparina junto do trombolítico', doseEnoxaLise, 'O coágulo dissolvido solta trombina e quer se refazer. A enoxaparina impede.', 'sbc2015', function (ctx) { return podeLise(ctx) && podeEnoxa(ctx); }),
      passo(4, 'enoxaparina_combinar', 'Sem trombolítico: combinar a enoxaparina com quem vai receber.', 'Enoxaparina: combinar com o hospital', null, 'Na angioplastia, a equipe escolhe o anticoagulante. Duas heparinas somadas sangram.', 'esc2023', function (ctx) { return !podeLise(ctx) && podeEnoxa(ctx) && !pensaLise(ctx); }),
      nitrato(5), morfina(5), volumeVd(5), cocaina(5),
      passo(6, 'ecg_pos', 'Depois do trombolítico: ECG em 60 a 90 minutos.', 'ECG 60 a 90 min depois', 'Supra que caiu menos de 50%, dor que segue ou instabilidade: angioplastia de resgate imediata. Se abriu: cateterismo entre 2 e 24 h.', 'O ST conta se a artéria abriu.', 'esc2023', podeLise),
      transferir(6, 'Transferir para hospital com hemodinâmica, mesmo que a dor passe.', 'Transferir para a hemodinâmica', 'esc2023')),
      [rever('Pressão baixa: capítulo de hipotensão, choque cardiogênico.', 'A bomba falhou, ou o ventrículo direito está vazio.'), passo(1, 'sangrou', 'Dor de cabeça forte, vômito ou confusão depois do trombolítico: pare tudo e pense em sangramento no cérebro.', null, null, 'É a complicação que mata. Precisa de tomografia já.', 'bula_tnk')],
      [evitar('Esperar troponina, radiografia ou melhora da dor.', 'O supra já decide. Músculo morre enquanto se espera.', 'esc2023'), evitar('Nitrato ou morfina com supra inferior sem ver V3R e V4R.', 'O ventrículo direito depende do sangue que volta pelas veias.', 'sbc2015'), evitar('Betabloqueador EV aqui.', 'Com congestão, pressão baixa ou cocaína, piora. Por boca, começa nas primeiras 24 horas, no hospital; dose não confirmada.', 'sbc2015'), evitar('Anti-inflamatório.', 'Aumenta o risco cardíaco e o sangramento.', 'bula_ibuprofeno')], ['Todo infarto com supra']),

    sca_sem_supra: hospital('Transferir para hospital com cardiologia e troponina seriada.', [].concat(
      suporte(1), aas(2), enoxa(3), nitrato(4), morfina(4), cocaina(4), troponina(4),
      passo(5, 'ecg_seriado', 'Repetir o ECG a cada 10 a 20 minutos enquanto doer. Incluir V7 a V9.', 'ECG seriado, com V7 a V9', 'Se aparecer supra, corrija a resposta do ECG: a conduta muda.', 'Infra de V1 a V3 pode ser o espelho de um supra nas costas do coração.', 'sbc_dor'),
      passo(5, 'clopidogrel_combinar', 'Segundo antiagregante: combinar com o hospital.', 'Clopidogrel: combinar com o hospital', 'Se o cateterismo for demorar mais de 24 h, a diretriz aceita considerar. O protocolo de São Paulo usa 300 a 600 mg.', 'Quem opera logo prefere a plaqueta livre. Quem espera, protegida.', 'esc2023', podeAas),
      transferir(6, 'Avisar "muito alto risco" se: dor que não cede, choque, arritmia grave, falta de ar por congestão ou ST que vai e volta.', 'Vaga com cardiologia', 'esc2023')),
      rever('Dor que não cede: trate como artéria fechada. Novo ECG e cateterismo imediato.', 'O infarto pode estar numa parede que as 12 derivações não mostram.'),
      [evitar('Trombolítico sem supra.', 'O coágulo aqui é de plaqueta: ele não dissolve bem, e o sangramento fica.', 'esc2023'), evitar('Betabloqueador com cocaína, congestão ou pressão baixa.', 'Na cocaína, sobra o efeito que fecha a coronária.', 'aha_cocaina'), NAO_CORACAO], ['Todo caso confirmado ou muito suspeito']),

    disseccao: hospital('Transferir como emergência: angiotomografia e cirurgia cardiovascular.', [].concat(
      passo(1, 'sem_antitrombotico', 'Não dar AAS, clopidogrel, enoxaparina nem trombolítico, mesmo com supra.', 'Sem AAS, enoxaparina ou trombolítico', null, 'O rasgo sangra para o pericárdio e para o tórax. O supra pode ser a coronária fechada pela própria dissecção.', 'sbc_dor'),
      passo(1, 'acesso', 'Dois acessos, monitor, jejum. Medir a pressão no braço em que ela é maior.', 'Dois acessos; usar o braço de maior PA', null, 'No braço com a artéria fechada, a pressão engana para baixo.', 'aci'),
      passo(2, 'morfina_aorta', 'Tratar a dor já: morfina em frações.', 'Morfina EV titulada, em frações', function (ctx) { return 'Morfina 2 a 10 mg para 70 kg, EV lenta, diluída e titulada: comece pela menor fração e reavalie antes de repetir.' + alergia(ctx); }, 'Dor é adrenalina, e adrenalina é pulso e pressão rasgando mais.', 'bula_dimorf', podeMorfina),
      passo(3, 'fc_pa', 'Baixar pulso primeiro, depois pressão. Combinar a droga com a referência.', 'Betabloqueador antes do vasodilatador', 'Alvos: PAS de 100 a 120 mmHg e FC de 60 a 80 bpm, enquanto a perfusão for boa. Metoprolol, pela bula (arritmia): 5 mg EV a 1 a 2 mg por minuto; repetir a cada 5 min, total de 10 a 15 mg. Para dissecção, esquema não confirmado: combinar com a referência.', 'Cada batida forte empurra o rasgo. Vasodilatador sozinho acelera o coração e piora.', 'aci', function (ctx) { return sv(ctx, 'pas') !== null && sv(ctx, 'pas') > 120 && !tem(ctx, 'dpoc_asma') && !tem(ctx, 'insuf_cardiaca') && !tem(ctx, 'cocaina') && acima(ctx, 'fc', 60) && !alterado(ctx, 'us_coracao') && !malPerfundido(ctx); }),
      passo(3, 'fc_pa_restrito', 'Betabloqueador com restrição neste paciente: decidir com a referência.', 'Controle de FC: decidir com a referência', 'Asma, DPOC, insuficiência cardíaca ou cocaína. A alternativa citada é verapamil ou diltiazem, exceto na insuficiência cardíaca. Doses não confirmadas.', 'O alvo é o mesmo; muda o caminho.', 'msd_aorta', function (ctx) { return sv(ctx, 'pas') !== null && sv(ctx, 'pas') > 120 && algumDe(ctx, ['dpoc_asma', 'insuf_cardiaca', 'cocaina']); }),
      transferir(4, 'Avisar "suspeita de dissecção" para que a tomografia esteja pronta.', 'Angiotomografia: transferir já')),
      rever('Pressão caiu: rompeu ou sangrou para o pericárdio. Ultrassom e capítulo de hipotensão.', 'O sangue em volta do coração não deixa encher.'),
      [evitar('Vasodilatador antes do betabloqueador.', 'A pressão cai, o pulso dispara e o rasgo avança.', 'msd_aorta'), evitar('Afastar por radiografia normal ou pulsos iguais.', 'Nenhum dos dois é sensível o bastante.', 'acep')], ['Toda suspeita']),

    tep: hospital('Transferir para angiotomografia. O tratamento começa aqui, se não houver contraindicação.', [].concat(
      suporte(1), enoxa(2),
      passo(3, 'pos_op', 'Operado há pouco: ouvir o cirurgião antes ou junto da primeira dose.', 'Pós-operatório: falar com o cirurgião', null, 'A ferida recente pode sangrar. Mas embolia sem tratamento também mata: a decisão é conjunta e rápida.', 'esc2019tep', function (ctx) { return tem(ctx, 'imobilizacao_cirurgia') || tem(ctx, 'cirurgia_recente'); }),
      passo(4, 'pressao_baixa', 'Pressão baixa: é embolia de alto risco. Abra o capítulo de hipotensão e discuta trombólise.', 'Alto risco: discutir trombólise', 'Antes: sangramento, AVC, cirurgia, trauma e tumor cerebral. Com um deles, a decisão é da referência. Sem nenhum, o esquema da diretriz é alteplase 100 mg EV em 2 h.', 'O ventrículo direito não vence o entupimento. Dissolver é o tratamento, e volume em excesso piora.', 'esc2019tep', hipotenso),
      analgesia(4), transferir(5, 'Pedir angiotomografia e leito com monitor.')),
      rever('Não melhora: reveja pneumotórax, tamponamento e infarto de ventrículo direito.', 'Os três também enchem a jugular com pulmão limpo.'),
      [evitar('Volume generoso.', 'Estica o ventrículo direito, que já está no limite.', 'esc2019tep'), evitar('Esperar o exame para tratar suspeita forte.', 'O próximo coágulo pode ser o maior. Sem contraindicação, trate antes.', 'sbc_dor')], ['Toda suspeita forte', 'Suspeita sem como fazer D-dímero']),

    pneumotorax: hospital('Transferir: precisa de imagem, decisão sobre dreno e observação.', [].concat(
      passo(1, 'descomprimir', 'Descomprimir agora com agulha, no lado mudo.', 'Agulha no 4º ou 5º espaço, axilar média', 'Cateter 14 ou 16 G no 4º ou 5º espaço intercostal, linha axilar média, por cima da costela de baixo.', 'Tira a pressão que dobra as veias do tórax. Vaso e nervo correm embaixo de cada costela: por isso, por cima.', 'msd_pneu', hipertensivo),
      passo(2, 'dreno', 'Dreno de tórax logo depois da agulha.', 'Dreno em selo de água em seguida', null, 'A agulha entope ou sai. O dreno mantém o pulmão aberto.', 'msd_pneu', function (ctx) { return emAlgumMomento(ctx, hipertensivo); }),
      passo(1, 'suporte_pneu', 'Oxigênio se saturar abaixo de 90%, acesso e monitor.', 'Monitor, acesso, oxigênio se preciso', null, 'Pode piorar de repente. O material de punção fica ao lado.', 'bts'),
      analgesia(2),
      passo(3, 'imagem', 'Confirmar com radiografia ou ultrassom, se está estável.', 'Radiografia ou ultrassom', null, 'Estável dá tempo de confirmar e evita dreno em bolha de enfisema.', 'bts', function (ctx) { return !hipertensivo(ctx) && !op(ctx, 'rx_torax', 'pneumotorax'); }),
      passo(4, 'conservador', 'Jovem sem doença pulmonar, com pouco sintoma: discutir conduta sem dreno com a referência.', 'Pouco sintoma: discutir sem dreno', 'Pesam a favor do dreno: hipoxemia, doença pulmonar, dois lados, sangue junto, mais de 50 anos com muito cigarro.', 'O ar é reabsorvido aos poucos. Hoje o sintoma pesa mais que o tamanho.', 'bts', function (ctx) { return !hipertensivo(ctx) && !anos(ctx, 50) && !tem(ctx, 'dpoc_asma') && !abaixo(ctx, 'spo2', 95); }),
      transferir(5, 'Transferir. Se foi drenado, com o selo de água abaixo do tórax e sem pinçar.')),
      rever('Não melhorou com a agulha: ela pode não ter alcançado a pleura.', 'Parede grossa. Vá para o dreno ou repita.'),
      [evitar('Ventilar com pressão positiva sem drenar.', 'Cada insuflação empurra mais ar para a pleura.', 'msd_pneu'), evitar('Esperar radiografia no instável.', 'O diagnóstico é no exame.', 'msd_pneu')], ['Todo pneumotórax']),

    rotura_esofago: hospital('Transferir como emergência para cirurgia.', [].concat(
      passo(1, 'jejum', 'Nada por boca, nem remédio. Dois acessos e monitor.', 'Jejum absoluto, dois acessos', null, 'Tudo o que ele engole cai no mediastino.', 'msd_eso'),
      passo(2, 'antibiotico', 'Antibiótico EV, combinado com a cirurgia, sem demora.', 'Ceftriaxona + metronidazol EV', function (ctx) { return tem(ctx, 'alergia_conhecida') ? 'Alergia marcada: confirmar o nome e combinar o esquema com a referência.' : 'Ceftriaxona 2 g EV em 30 min + metronidazol 500 mg EV em 20 min. É extensão do esquema abdominal do protocolo de sepse; para mediastino, não confirmado.'; }, 'Bactérias da boca chegaram a um lugar que não tem defesa.', 'hcuftm2026'),
      analgesia(3).filter(function (x) { return x.id !== 'paracetamol'; }), transferir(4, 'Cirurgia torácica ou geral, com tomografia.')),
      rever('Febre, pulso alto ou pressão baixa: sepse. Capítulo de hipotensão.', 'A infecção do mediastino corre em horas.'),
      [evitar('Endoscopia ou sonda às cegas.', 'Podem aumentar o furo.', 'msd_eso'), evitar('Antiácido e alta como "gastrite de vômito".', 'A dor depois do vômito forte é o aviso.', 'msd_eso')], ['Toda suspeita']),

    taquiarritmia: hospital('Transferir depois de estabilizar o ritmo.', [].concat(
      suporte(1),
      passo(1, 'instavel', 'Pressão baixa, confusão ou congestão: cardioversão sincronizada. Energia e sedação no capítulo de hipotensão.', 'Instável: cardioversão sincronizada', null, 'O remédio demora e baixa a pressão. O choque resolve em segundos.', 'choque_app', malPerfundido),
      passo(2, 'qrs', 'Olhar o QRS: estreito ou largo, regular ou irregular.', 'QRS estreito ou largo?', 'Largo: ventricular até prova em contrário. Estreito e regular: manobra vagal primeiro. Irregular: fibrilação atrial provável. Doses de antiarrítmico: não confirmadas nesta rodada.', 'O desenho diz de onde vem o ritmo, e isso escolhe o remédio.', 'choque_app'),
      passo(3, 'ecg_depois', 'ECG depois de reverter.', 'Novo ECG após reverter', 'Se surgir supra ou infra que não some, corrija a resposta do ECG.', 'O infarto pode ter causado a arritmia, ou estar escondido por ela.', 'sbc_dor'),
      transferir(4, 'Pedir vaga com monitor.')),
      rever('Volta a disparar: procure infarto, potássio baixo, tireoide e embolia.', 'O gatilho continua lá.'),
      [evitar('Verapamil ou adenosina em QRS largo irregular.', 'Podem acelerar um caminho anormal até a parada.', 'choque_app')], ['Dor com arritmia, mesmo revertida', 'Desmaio']),

    pericardite: { destino: 'observacao', destinoTexto: 'Observar, colher troponina e discutir o ECG. Transferir se houver sinal de risco.',
      passos: [].concat(
        passo(1, 'ecg_ref', 'Mandar o ECG para a referência antes de fechar.', 'Segunda opinião do ECG', null, 'Supra difuso engana. Trombolítico em pericardite sangra; infarto chamado de pericardite morre.', 'peri2025', supraBruto),
        passo(1, 'tropo_peri', 'Troponina, se houver.', 'Troponina', null, 'Positiva: o músculo inflamou. Miocardite interna.', 'peri2025'),
        anti(2, 'É o tratamento da pericardite: apaga a inflamação que dói. Duração na pericardite, de 1 a 2 semanas com redução gradual; dose de pericardite não confirmada, aqui vai a dose analgésica.'),
        passo(3, 'colchicina', 'Colchicina junto, por pelo menos 3 meses. Definir com a cardiologia.', 'Colchicina: definir com a cardiologia', 'Dose não confirmada nesta rodada. Reduzir no idoso; cuidado com rim e com claritromicina.', 'Diminui a chance de a pericardite voltar.', 'peri2025'),
        passo(4, 'us', 'Olhar se há líquido em volta do coração.', 'Ultrassom: líquido em volta?', null, 'Derrame grande muda o destino.', 'peri2025', function (ctx) { return !normal(ctx, 'us_coracao') && !alterado(ctx, 'us_coracao'); })),
      seNaoResponder: [rever('Pressão baixa com jugular cheia: tamponamento. Capítulo de hipotensão.', 'O líquido aperta o coração por fora.')],
      evitar: [evitar('Anticoagulante e trombolítico.', 'A capa inflamada sangra para dentro.', 'peri2025'), evitar('Corticoide como primeira escolha.', 'Tende a fazer a doença voltar (raciocínio; não lido nas fontes abertas).', 'peri2025')],
      criteriosAlta: ['Troponina negativa e sem derrame', 'Sem febre alta', 'Infarto afastado por quem viu o ECG', 'Dor controlada', 'Cardiologista marcado', 'Sem exercício até ser liberado, por 1 mês ou mais'],
      observacao: observar('Até troponina, ECG repetido e controle da dor. Tempo mínimo: não confirmado.', 'É o tempo de separar pericardite de infarto e de miocardite.', 'peri2025'), transferirSe: ['Troponina positiva', 'Derrame ou tamponamento', 'Febre alta', 'Usa anticoagulante ou é imunossuprimido (regra do app)', 'Não melhora com anti-inflamatório'] },

    pneumonia: { destino: 'alta', destinoTexto: 'Alta com antibiótico por boca e retorno em 48 a 72 horas (prazo: regra do app).',
      passos: [].concat(
        passo(1, 'saturacao', 'Saturação em ar ambiente. Abaixo de 92%: internar.', 'SpO2 em ar ambiente', null, 'É o número que mais separa quem fica de quem vai.', 'sbpt2018'),
        passo(2, 'amoxiclav', 'Antibiótico por boca: amoxicilina com clavulanato.', 'Amoxicilina-clavulanato 875/125 mg', function (ctx) { return 'Amoxicilina com clavulanato 875/125 mg por boca a cada 8 h, por 5 dias, com alimento (dose da SBPT; a bula brasileira costuma trazer 12 em 12 h: conferir).' + (tem(ctx, 'drc') ? ' Doença renal: ajustar pelo clearance.' : ''); }, 'Cobre o pneumococo, que é o germe mais comum e o mais perigoso.', 'sbpt2018', function (ctx) { return !tem(ctx, 'alergia_conhecida') && crbPesa(ctx) === 0 && ['spo2', 'fr', 'pas', 'pad'].every(function (k) { return sv(ctx, k) !== null; }) && !abaixo(ctx, 'spo2', 92); }),
        passo(2, 'azitromicina', 'Alergia: confirmar o nome. Se for à penicilina, azitromicina.', 'Azitromicina 500 mg por boca', 'Azitromicina 500 mg por boca, 1 vez ao dia, por 5 dias. QT longo ou remédio que alarga o QT: não usar sem ver o ECG.', 'Cobre os germes atípicos. Contra o pneumococo falha mais no Brasil: reavaliar cedo.', 'sbpt2018', function (ctx) { return tem(ctx, 'alergia_conhecida') && crbPesa(ctx) === 0 && ['spo2', 'fr', 'pas', 'pad'].every(function (k) { return sv(ctx, k) !== null; }) && !abaixo(ctx, 'spo2', 92); }),
        passo(2, 'internar_atb', 'Vai para o hospital: primeira dose EV antes de sair.', 'Ceftriaxona EV antes de sair', function (ctx) { return tem(ctx, 'alergia_conhecida') ? 'Alergia marcada: confirmar o nome e combinar com a referência.' : 'Ceftriaxona 1 g EV a cada 12 h, junto de macrolídeo (azitromicina 500 mg ao dia).'; }, 'Quem demora a receber antibiótico piora no caminho.', 'sbpt2018', function (ctx) { return crbPesa(ctx) > 0 || abaixo(ctx, 'spo2', 92); }),
        analgesia(3)),
      seNaoResponder: [rever('Sem melhora em 48 a 72 horas: radiografia, derrame na pleura e tuberculose.', 'Líquido infectado não melhora só com comprimido.')],
      evitar: [evitar('Quinolona como primeira escolha.', 'Fica para quem tem mais risco: tendão, aorta e resistência.', 'sbpt2018'), evitar('Fechar pneumonia em quem tem pulmão limpo e saturação baixa.', 'Pense em embolia.', 'sbc_dor')],
      criteriosAlta: ['CRB-65 igual a zero', 'SpO2 de 92% ou mais em ar ambiente', 'Toma remédio por boca', 'Sem doença descompensada', 'Tem quem ajude e consegue voltar'], observacao: observar('Se CRB-65 de 1 ou mais: decidir internação no mesmo dia.', 'Idade e pressão pesam mais que a radiografia.', 'sbpt2018'),
      transferirSe: ['SpO2 abaixo de 92%', 'Pressão baixa ou confusão', 'CRB-65 de 3 ou mais', 'Derrame na pleura', 'Não consegue tomar remédio'] },

    angina_estavel: { destino: 'alta', destinoTexto: 'Alta com cardiologista marcado e orientação de quando voltar.',
      passos: [
        passo(1, 'ecg', 'ECG em repouso.', 'ECG em repouso', null, 'Sem dor, costuma ser normal. Serve para achar mudança.', 'sbc_dor', function (ctx) { return !ecgLido(ctx); }),
        passo(2, 'aas_casa', 'AAS em dose baixa, se ainda não usa.', 'AAS 100 mg por dia', function (ctx) { return 'AAS 100 mg por boca, 1 vez ao dia (dose de manutenção da SBC no infarto).' + (tem(ctx, 'ulcera_previa') ? ' Úlcera prévia: avaliar protetor.' : ''); }, 'Reduz a chance de a placa virar coágulo.', 'sbc2015', function (ctx) { return !algumDe(ctx, ['alergia_aas', 'sangramento_ativo', 'anticoagulante', 'antiagregante']); }),
        passo(3, 'encaminhar', 'Encaminhar para cardiologia. Betabloqueador e estatina: iniciar lá ou na UBS.', 'Cardiologia; tratar fatores de risco', 'Doses: não confirmadas nesta rodada.', 'Um baixa o consumo do coração; o outro firma a placa.', 'sbc_dor'),
        passo(4, 'explicar', 'Explicar: dor em repouso, mais fácil ou com mais de 20 minutos é ambulância.', 'Explicar quando voltar', null, 'É a mudança que avisa o infarto.', 'sbc_dor')],
      seNaoResponder: [rever('Doeu aqui, parado: já não é estável.', 'A placa mudou. Siga como síndrome coronariana.')],
      evitar: [evitar('Exercício para "testar" na unidade.', 'O teste é com monitor e cardiologista.', 'sbc_dor')],
      criteriosAlta: ['Sem dor agora', 'Padrão igual há meses', 'ECG sem mudança', 'Consulta marcada'], observacao: observar('Sem tempo mínimo, se está sem dor e o ECG não mudou.', 'O risco está na mudança do padrão.', 'sbc_dor'), transferirSe: ['Dor em repouso', 'Padrão que mudou', 'ECG alterado'] },

    refluxo_espasmo: { destino: 'alta', destinoTexto: 'Alta com omeprazol e retorno na UBS.',
      passos: [].concat(segundoEcg(1), troponina(1),
        passo(2, 'ibp', 'Omeprazol por boca.', 'Omeprazol 20 mg em jejum', 'Omeprazol 20 mg em jejum, 1 vez ao dia, por 4 semanas. Usa clopidogrel: preferir outro da classe (não confirmado nesta rodada).', 'Desliga a bomba de ácido. Leva alguns dias para o efeito cheio: explique.', 'msd_disp'),
        passo(3, 'habitos', 'Não deitar logo depois de comer; cabeceira mais alta; rever anti-inflamatório.', 'Não deitar após comer; ver AINE', null, 'A gravidade segura o ácido no estômago.', 'msd_disp')),
      seNaoResponder: [rever('Voltou a doer: novo ECG antes de novo antiácido.', 'O esôfago é o disfarce favorito do coração.')],
      evitar: [NAO_CORACAO, evitar('Anti-inflamatório.', 'Agride a mucosa que já dói.', 'msd_disp')],
      criteriosAlta: ALTA.concat(['Sem dificuldade para engolir, perda de peso ou fezes pretas']), observacao: observar('O tempo do segundo ECG e da troponina, quando indicados.', 'O risco está em ser coração.', 'sbc_dor'), transferirSe: ['ECG que mudou', 'Troponina positiva', 'Dor que não cede'] },

    musculoesqueletica: { destino: 'alta', destinoTexto: 'Alta com analgésico, calor local e retorno se mudar.',
      passos: [].concat(segundoEcg(1), troponina(1), anti(2, 'A cartilagem inflamada responde bem, e poucos dias bastam.'), analgesia(3),
        passo(4, 'explicar', 'Explicar: é a junção da costela, não o coração. Pode durar semanas e doer ao se mexer.', 'Explicar e tranquilizar', null, 'Quem entende não volta com medo, e volta se mudar.', 'sbc_dor')),
      seNaoResponder: [rever('Dor que não obedece ao dedo, ou falta de ar: refaça as perguntas.', 'Embolia e pneumotórax pequeno também doem em ponto.')],
      evitar: [evitar('Usar a palpação para dispensar o ECG.', 'Parte dos infartados também tem dor ao apertar.', 'sbc_dor'), evitar('Injeção de corticoide ou relaxante de rotina.', 'Não mudam o curso, e trazem efeito colateral (raciocínio; fonte não confirmada).', 'sbc_dor')],
      criteriosAlta: ALTA, observacao: observar('Sem tempo mínimo em quem tem baixo risco e ECG normal.', 'O ECG e o exame já respondem.', 'sbc_dor'), transferirSe: ['ECG alterado', 'Troponina positiva', 'Saturação baixa'] },

    herpes_zoster: { destino: 'alta', destinoTexto: 'Alta com antiviral, analgésico e retorno na UBS.',
      passos: [].concat(
        passo(1, 'aciclovir', 'Antiviral por boca, quanto antes.', 'Aciclovir 800 mg, 5 vezes ao dia, 7 dias', function (ctx) { if (tem(ctx, 'drc')) { return 'Doença renal: calcular o clearance antes. De 10 a 25 mL/min, 800 mg a cada 8 h; abaixo de 10, 800 mg a cada 12 h; acima de 25, 800 mg 5 vezes ao dia. Por 7 dias (bula).' + alergia(ctx); } return 'Aciclovir 800 mg por boca, 5 vezes ao dia (a cada 4 h, pulando a madrugada), por 7 dias. Beber bastante água.' + (anos(ctx, 65) ? ' Conferir a creatinina: com clearance de 25 mL/min ou menos, a dose muda.' : '') + (gestante(ctx) ? ' Gestante: decidir com o obstetra; as fontes divergem.' : '') + alergia(ctx); },
          'Freia o vírus enquanto ele se multiplica. O maior ganho é até 72 horas, a partir dos 50 anos ou com dor forte.', 'aps_zoster', function (ctx) { return !tem(ctx, 'imunossupressao') && (!nao(ctx, 'lesao_72h') || anos(ctx, 50)); }),
        passo(1, 'zoster_tardio', 'Mais de 72 horas, menos de 50 anos: o antiviral rende pouco. Decida pela dor e por bolhas novas.', 'Antiviral opcional neste caso', null, 'O vírus já parou de se multiplicar. O que sobra é o nervo inflamado.', 'msd_zoster', function (ctx) { return nao(ctx, 'lesao_72h') && !anos(ctx, 50) && !tem(ctx, 'imunossupressao'); }),
        passo(1, 'zoster_imuno', 'Imunossuprimido: discutir antiviral EV com a referência.', 'Imunossuprimido: antiviral EV?', 'Aciclovir EV: dose não confirmada (a fonte omite a unidade).', 'Sem defesa, o vírus sai do nervo e se espalha.', 'msd_zoster', function (ctx) { return tem(ctx, 'imunossupressao'); }),
        analgesia(2),
        passo(3, 'contagio', 'Cobrir as lesões e evitar grávida, bebê e imunossuprimido até secar.', 'Cobrir até secar', null, 'Quem nunca teve catapora pode pegá-la pelo líquido das bolhas.', 'msd_zoster')),
      seNaoResponder: [rever('Dor que continua depois da pele fechar: neuralgia. UBS para tratamento próprio.', 'O nervo ficou sensível. Analgésico comum resolve pouco.')],
      evitar: [evitar('Antibiótico ou pomada antiviral de rotina.', 'Não alcançam o vírus dentro do nervo (raciocínio; fonte não confirmada).', 'msd_zoster')],
      criteriosAlta: ['Lesão em uma faixa só', 'Sem imunossupressão', 'ECG normal', 'Dor controlada'], observacao: observar('Não precisa.', 'O diagnóstico está na pele.', 'msd_zoster'), transferirSe: ['Lesões em mais de uma região', 'Imunossuprimido', 'Confusão ou febre alta'] },

    ansiedade: { destino: 'alta', destinoTexto: 'Alta depois de acalmar, com acompanhamento na UBS.',
      passos: [].concat(segundoEcg(1), troponina(1), cocaina(1),
        passo(2, 'respirar', 'Lugar calmo e respiração lenta, com a expiração mais longa.', 'Respiração lenta, lugar calmo', null, 'O gás carbônico volta ao normal, e o formigamento e o aperto cedem.', 'sbc_dor'),
        passo(3, 'repetir', 'Medir de novo pulso, respiração e saturação.', 'Repetir FC, FR e SpO2', null, 'Ansiedade melhora em minutos. Se o pulso não baixa, procure outra causa.', 'sbc_dor'),
        passo(4, 'explicar', 'Dizer: "a dor é real, o coração está bem". Perguntar se está segura em casa e se pensa em se machucar.', 'Acolher; perguntar sobre risco', null, 'Crise pode ser a primeira porta de um sofrimento maior. Perguntar não induz.', 'sbc_dor')),
      seNaoResponder: [rever('Não acalma: reveja embolia, arritmia e droga.', 'Todas dão medo de morrer.')],
      evitar: [evitar('Respirar em saco de papel.', 'Se for embolia ou asma, falta oxigênio (raciocínio; fonte não confirmada).', 'sbc_dor'), evitar('Benzodiazepínico para casa como solução.', 'Alivia hoje e prende depois. O tratamento é na UBS (raciocínio; fonte não confirmada).', 'sbc_dor')],
      criteriosAlta: ALTA.concat(['Pulso e saturação normais depois de acalmar', 'Sem ideia de se machucar']), observacao: observar('Até acalmar e os vitais voltarem ao normal.', 'O que é ansiedade passa; o que não passa é outra coisa.', 'sbc_dor'), transferirSe: ['Saturação baixa', 'ECG alterado', 'Risco de suicídio: avaliação psiquiátrica'] },

    inespecifica: { destino: 'alta', destinoTexto: 'Alta com retorno explicado e consulta em até 1 semana (prazo: regra do app).',
      passos: [].concat(segundoEcg(1), troponina(1), cocaina(1), analgesia(2),
        passo(3, 'explicar', 'Dizer com clareza: "não achei nada grave hoje, e ainda não sei a causa".', 'Explicar a dúvida e o retorno', null, 'Nome errado encerra a busca do próximo colega.', 'sbc_dor'),
        passo(4, 'consulta', 'Encaminhar para UBS ou cardiologia, com cópia do ECG.', 'Consulta marcada, com o ECG', null, 'O traçado de hoje é a comparação de amanhã.', 'sbc_dor')),
      seNaoResponder: [rever('A dor voltou: ECG na hora e recomece.', 'Artéria que abre e fecha só aparece durante a dor.')],
      evitar: [evitar('Escrever "ansiedade" ou "gastrite" sem base.', 'O rótulo atrasa o diagnóstico na próxima visita.', 'sbc_dor'), NAO_CORACAO],
      criteriosAlta: ALTA, observacao: observar(function (ctx) { return tem(ctx, 'cocaina') ? 'De 6 a 12 horas, com ECG e troponina repetidos, por causa da cocaína.' : 'O tempo do segundo ECG e da troponina, quando indicados.'; }, 'Infarto que começa pode demorar a aparecer.', 'sbc_dor'),
      transferirSe: ['HEART de 4 ou mais', 'ECG que mudou', 'Dor que volta em repouso'] }
  };
  // Alerta e raciocínio não são ação: sem botão "Feito".
  var SEM_ACAO = ['rever', 'aas_falta', 'enoxaparina_falta', 'trombolise_falta', 'sem_aine', 'sem_antitrombotico', 'zoster_tardio', 'conservador', 'sangrou', 'fc_pa_restrito'];
  Object.keys(CONDUTAS).forEach(function (h) {
    CONDUTAS[h].passos.concat(CONDUTAS[h].seNaoResponder).forEach(function (p) { if (SEM_ACAO.indexOf(p.id) >= 0) { p.acao = false; } });
    // Todo paciente começa pelo ECG. No pneumotórax hipertensivo, a agulha vem antes.
    if (h !== 'angina_estavel') {
      CONDUTAS[h].passos.unshift(passo(0, 'ecg', 'ECG de 12 derivações antes de tudo.', 'ECG agora, em até 10 minutos', null, 'Nenhuma causa se fecha em dor no peito sem ele.', 'sbc_dor', function (ctx) { return !ecgLido(ctx) && !hipertensivo(ctx); }));
    }
  });

  // Dias de atestado: regra do app, o médico decide. Zero = quem define é o hospital que recebe.
  function at(dias, porque) { return { dias: dias, porque: porque }; }
  var ATESTADO = {
    pneumonia: at(5, 'Cobre o antibiótico e a prostração. Regra do app.'),
    pericardite: at(7, 'Repouso é parte do tratamento; o cardiologista ajusta. Regra do app.'),
    angina_estavel: at(1, 'Dia do atendimento. Trabalho pesado: decidir com o cardiologista. Regra do app.'),
    refluxo_espasmo: at(1, 'Dia do atendimento. Regra do app.'),
    musculoesqueletica: at(2, 'Quem carrega peso pode precisar de mais. Regra do app.'),
    herpes_zoster: at(7, 'Até secar as bolhas, sobretudo se lida com gestante, bebê ou doente. Regra do app.'),
    ansiedade: at(1, 'Dia do atendimento. Regra do app.'),
    inespecifica: at(1, 'Dia do atendimento. Regra do app.')
  };
  HIPOTESES.forEach(function (h) { if (!ATESTADO[h.id]) { ATESTADO[h.id] = at(0, 'Vai para o hospital: o tempo de afastamento é definido lá.'); } });

  function fonte(texto, ano, url) { return { texto: texto, ano: ano, url: url }; }
  var NC = 'não confirmado';
  var FONTES = {
    sbc_dor: fonte('Sociedade Brasileira de Cardiologia. Diretriz de Dor Torácica na Unidade de Emergência, lida em parte (ECG, HEART, ADD-RS, Wells, PERC, troponina)', 2025, 'https://abccardiol.org/wp-content/uploads/2025/09/2025-0620_Diretriz_Dor_Toracica_2025_port.x66747.pdf'),
    sbc2015: fonte('Sociedade Brasileira de Cardiologia. V Diretriz de infarto com supra de ST, lida em parte (AAS, nitrato, morfina, clopidogrel, enoxaparina); quadros em imagem não lidos', 2015, 'https://www.scielo.br/j/abc/a/VPF5J5cmYSyFFfM8Xfd7dkf/?lang=pt'),
    esc2023: fonte('ESC. Guidelines for the management of acute coronary syndromes, lida em parte (reperfusão, resgate, oxigênio, alto risco)', 2023, 'https://documentserver.uhasselt.be/bitstream/1942/42709/1/zuad107.pdf'),
    sp_iam: fonte('Secretaria Municipal da Saúde de São Paulo. Fluxo do infarto (SPRINT), versão 2.3: doses de trombolítico e contraindicações', 2024, 'https://prefeitura.sp.gov.br/documents/d/saude/banner_sao_paulo_sprint_2024_v2-3-finalizado-11-07-2024-1-pdf'),
    bula_tnk: fonte('Metalyse (tenecteplase), bula reproduzida em drconsulta.com. Meia dose com 75 anos ou mais: estudo STREAM, citado na bula e na ESC 2023', NC, 'https://drconsulta.com/conteudo/metalyse-bula/'),
    bula_enoxa: fonte('Versa (enoxaparina), Eurofarma, bula do profissional (aberta no capítulo de choque)', 2026, 'https://eurofarma.com.br/produtos/bulas/healthcare/pt/bula-versa.pdf'),
    esc2019tep: fonte('ESC/ERS. Diagnóstico e tratamento da embolia pulmonar aguda (aberta no capítulo de choque)', 2019, 'https://core.ac.uk/download/401690785.pdf'),
    acep: fonte('ACEP. Dissecção aguda de aorta torácica, resumo na American Family Physician', 2026, 'https://www.aafp.org/afp/2026/1100/practice-guidelines-thoracic-aortic-dissection'),
    aci: fonte('Agency for Clinical Innovation (Austrália). Dissecção de aorta: alvos de FC e PA (aberta no capítulo de choque)', NC, 'https://aci.health.nsw.gov.au/networks/eci/clinical/tools/aortic-dissection'),
    msd_aorta: fonte('Manual MSD. Dissecção da aorta (alvos e ordem dos remédios; sem doses)', NC, 'https://www.msdmanuals.com/pt/profissional/cardiologia/doenças-da-aorta-e-seus-ramos/dissecção-da-aorta'),
    rvmi: fonte('Nägele MP, Flammer AJ. Infarto de ventrículo direito. Curr Heart Fail Rep (aberta no capítulo de choque)', 2022, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9653315'),
    msd_pneu: fonte('Manual MSD. Pneumotórax hipertensivo (aberta no capítulo de choque)', 2026, 'https://www.msdmanuals.com/professional/injuries-poisoning/thoracic-trauma/tension-pneumothorax'),
    bts: fonte('Revisão que resume a diretriz da British Thoracic Society de 2023 para pneumotórax espontâneo; original não aberto', 2024, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11320271'),
    msd_eso: fonte('Rotura do esôfago: fonte não aberta nesta rodada. Texto baseado em raciocínio clínico, a conferir', NC, ''),
    peri2025: fonte('ESC e ACC 2025 para pericardite e miocardite, lidas em artigos que as comparam (sem doses); originais não abertos', 2026, 'https://arts.units.it/retrieve/cbb2eb82-64bd-47bb-b59e-a21f87a1cbb2/1-s2.0-S1050173826000083-main.pdf'),
    sbpt2018: fonte('Sociedade Brasileira de Pneumologia e Tisiologia. Pneumonia adquirida na comunidade', 2018, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6467584'),
    aha_cocaina: fonte('American Heart Association 2008, dor torácica por cocaína, lida em resumo da Universidade de Boston; original não aberto', 2008, 'https://www.bu.edu/aodhealth/?p=697'),
    aps_zoster: fonte('Segunda Opinião Formativa, BVS Atenção Primária: herpes-zóster (dose do aciclovir)', NC, 'https://aps-repo.bvs.br/aps/qual-o-tratamento-e-que-exames-solicitar-para-pacientes-de-herpes-zoster-2/'),
    msd_zoster: fonte('Manual MSD. Herpes-zóster (indicação, prazo e risco; sem doses)', NC, 'https://www.msdmanuals.com/pt/profissional/doenças-infecciosas/herpes-vírus/herpes-zóster'),
    msd_disp: fonte('Manual MSD. Dispepsia (dose do omeprazol, conforme o capítulo de dor abdominal)', 2026, 'https://www.msdmanuals.com/pt/profissional/gastroenterologia/sintomas-dos-dist%C3%BArbios-gastrointestinais/dispepsia'),
    hcuftm2026: fonte('HC-UFTM/EBSERH. Sepse no adulto, versão 4 (doses conforme o capítulo de choque)', 2026, 'https://www.gov.br/hubrasil/pt-br/hospitais-universitarios/regiao-sudeste/hc-uftm/documentos/protocolos-assistenciais/prt-hc-uftm-uvs-004-manejo-clinico-gerenciado-da-sepse-e-do-choque-septico-no-paciente-adulto-versao-4.pdf'),
    bula_dimorf: fonte('Bula Dimorf (morfina), conforme a revisão de doses do app, 26/12/2026', NC, ''),
    bula_dipirona: fonte('Novalgina injetável, bula reproduzida em bulas.med.br', NC, 'https://www.bulas.med.br/bula/novalgina-solucao-injetavel'),
    bula_paracetamol: fonte('Bula paracetamol 750 mg (consultada no capítulo de dor abdominal)', 2026, 'https://bula.com.br/original/paracetamol-comprimido-750-mg'),
    bula_ibuprofeno: fonte('Bula ibuprofeno 600 mg (consultada no capítulo de dor abdominal)', 2026, 'https://bula.com.br/original/ibuprofeno-comprimido-600-mg'),
    choque_app: fonte('Capítulo de hipotensão ou má perfusão deste app', 2026, '')
  };

  // ---------- Destino: fonte única ----------
  var LEVES = ['angina_estavel', 'refluxo_espasmo', 'musculoesqueletica', 'herpes_zoster', 'ansiedade', 'inespecifica'];
  // Achado que faz parte do próprio quadro e não barra a alta.
  var ESPERADO = {
    angina_estavel: ['esforco', 'dispneia'],
    musculoesqueletica: ['piora_respirar', 'parede_toracica'],
    herpes_zoster: ['piora_respirar', 'pele_torax', 'parede_toracica'],
    ansiedade: ['dispneia'],
    inespecifica: ['parede_toracica'],
    pneumonia: ['febre_tosse', 'dispneia', 'piora_respirar', 'ausculta_pulmonar', 'parede_toracica']
  };
  var ALARMES = ['sincope', 'deficit_neuro', 'vomito_antes', 'febre_tosse', 'hemoptise', 'dor_panturrilha', 'esforco', 'dispneia', 'piora_respirar', 'mudou_padrao'];
  function visivel(x, ctx) { try { return !x.se || !!x.se(ctx); } catch (e) { return false; } }
  function nomePergunta(id) { var p = PERGUNTAS.filter(function (x) { return x.id === id; })[0]; return p ? p.texto : id; }
  function faltaParaAlta(ctx, id) {
    var f = [];
    if (idade(ctx) === null) { f.push('Idade'); }
    if (!homem(ctx) && !mulher(ctx)) { f.push('Sexo'); }
    ['pas', 'fc', 'fr', 'spo2', 'tax'].forEach(function (k) { if (sv(ctx, k) === null) { f.push(k); } });
    if (sv(ctx, 'hgt') === null && tem(ctx, 'diabetes')) { f.push('hgt'); }
    PERGUNTAS.forEach(function (p) { if (p.essencial && visivel(p, ctx) && !respondida(ctx, p.id)) { f.push(p.id); } });
    EXAME.forEach(function (x) { if (x.essencial && x.sistema !== US && visivel(x, ctx) && !normal(ctx, x.id) && !alterado(ctx, x.id)) { f.push(x.id); } });
    if (op(ctx, 'ecg_resultado', 'nao_feito')) { f.push('ecg_resultado'); }
    if (pedeEcg2(ctx) && op(ctx, 'ecg_repetido', 'nao_feito')) { f.push('ecg_repetido'); }
    if (!nao(ctx, 'dor_agora') && !respondida(ctx, 'dor_controlada')) { f.push('dor_controlada'); }
    return f;
  }
  // Cortes de vitais: regra do app, exceto SpO2 de 92% na pneumonia (SBPT 2018). FC, FR e PA usam a medida atual; exame e alarme, o pior momento.
  function barreirasAlta(ctx, id) {
    var L = [], ok = ESPERADO[id] || [], pn = id === 'pneumonia', limpo = perc(ctx);
    function barra(cond, t) { if (cond) { L.push(t); } }
    barra(acima(ctx, 'fc', 110), 'FC acima de 110 bpm.');
    barra(abaixo(ctx, 'fc', 50), 'FC abaixo de 50 bpm.');
    barra(acima(ctx, 'fr', pn ? 24 : 22), 'FR acima de ' + (pn ? 24 : 22) + ' irpm.');
    barra(abaixo(ctx, 'spo2', pn ? 92 : 94), 'SpO2 abaixo de ' + (pn ? 92 : 94) + '%.');
    barra(acima(ctx, 'pas', 179), 'PAS de 180 mmHg ou mais: tratar a dor, medir de novo nos dois braços.');
    barra(emAlgumMomento(ctx, hipotenso), 'Teve PAS abaixo de 90 mmHg.');
    barra(emAlgumMomento(ctx, consciencia), 'Alteração da consciência.');
    barra(emAlgumMomento(ctx, function (m) { return acima(m, 'tax', pn ? 39.9 : 37.9); }), 'Febre de ' + (pn ? 40 : 38) + ' °C ou mais.');
    barra(abaixo(ctx, 'hgt', 70), 'Glicemia abaixo de 70 mg/dL.');
    EXAME.forEach(function (x) {
      if (ok.indexOf(x.id) >= 0) { return; }
      barra(emAlgumMomento(ctx, function (m) { return alterado(m, x.id); }), 'Exame alterado: ' + x.alterado.soap);
    });
    ALARMES.forEach(function (k) {
      // Falta de ar e dor ao respirar deixam de barrar quando o PERC afasta embolia.
      if (ok.indexOf(k) >= 0 || (limpo && (k === 'dispneia' || k === 'piora_respirar'))) { return; }
      barra(emAlgumMomento(ctx, function (m) { return sim(m, k); }), 'Resposta que ainda precisa de explicação: ' + nomePergunta(k));
    });
    barra(op(ctx, 'tipo', 'rasgando'), 'Dor que rasga.');
    barra(op(ctx, 'inicio', 'subito') && (anos(ctx, 50) || tem(ctx, 'has') || tem(ctx, 'aorta_conhecida') || acima(ctx, 'pas', 159) || (op(ctx, 'irradia', 'dorso') && !parietal(ctx))) && !zoster(ctx), 'Início súbito em quem tem risco para a aorta: discutir imagem.');
    barra(op(ctx, 'rx_torax', 'mediastino'), 'Mediastino alterado na radiografia.');
    barra(op(ctx, 'rx_torax', 'consolidacao') && !pn, 'Consolidação na radiografia.');
    barra(tem(ctx, 'cocaina') && tempoAqui(ctx) < 360, 'Cocaína: observar por 6 horas ou mais, com nova avaliação registrada.');
    barra(id === 'herpes_zoster' && tem(ctx, 'imunossupressao'), 'Zóster em imunossuprimido: definir antiviral com a referência.');
    barra(id === 'ansiedade' && sim(ctx, 'dispneia') && acima(ctx, 'fc', 99), 'FC de 100 ou mais com falta de ar: acalmar e medir de novo.');
    barra(op(ctx, 'inicio', 'subito') && (sim(ctx, 'dispneia') || sim(ctx, 'piora_respirar')) && op(ctx, 'rx_torax', 'nao_tenho') && !normal(ctx, 'us_pulmao'), 'Pneumotórax não afastado: ver o deslizamento da pleura com o linear.');
    barra(gestante(ctx) && (sintomaTep(ctx) || (id !== 'musculoesqueletica' && id !== 'refluxo_espasmo' && id !== 'herpes_zoster')), 'Gestante: rever embolia e pré-eclâmpsia antes da alta.');
    barra(nao(ctx, 'dor_controlada') && !nao(ctx, 'dor_agora'), 'Dor ainda não controlada.');
    return L;
  }
  function gravidade(id) { var h = HIPOTESES.filter(function (x) { return x.id === id; })[0]; return h ? h.gravidade : null; }
  function calcularDestino(ctx, id) {
    var c = id && Object.prototype.hasOwnProperty.call(CONDUTAS, id) ? CONDUTAS[id] : null, leve = LEVES.indexOf(id) >= 0;
    var faltam = faltaParaAlta(ctx, id), motivos = [], transfere = false, aberto = false;
    REDFLAGS.forEach(function (f) {
      // Pressão e pele já corrigidas, com causa definida: segura em observação.
      if (f.id === 'rf_perfusao' && c && !f.quando(ctx) && sv(ctx, 'pas') !== null && emAlgumMomento(ctx, f.quando)) { motivos.push('Teve má perfusão, já corrigida: observar.'); aberto = true; return; }
      if (f.duvida ? f.quando(ctx) : emAlgumMomento(ctx, f.quando)) { motivos.push(f.texto); if (f.duvida) { aberto = true; } else { transfere = true; } }
    });
    var fechados = CRITERIOS.filter(function (k) { return gravidade(k.hipotese) === 'grave' && emAlgumMomento(ctx, k.quando); });
    function saida(d, texto) { return { destino: d, texto: texto, motivos: motivos, faltam: faltam }; }

    if (!c) {
      if (transfere || fechados.length) { return saida('transferencia', 'Transferir: há sinal de alarme, mesmo sem hipótese fechada. Acionar já.'); }
      if (aberto) { return saida('observacao', 'Observar até responder o que ficou em aberto.'); }
      return saida('a_definir', sv(ctx, 'pas') === null ? 'Falta medir a pressão.' : 'Ainda não há hipótese principal.');
    }
    if (id === 'pericardite' || id === 'pneumonia') {
      var risco = id === 'pericardite' ? [
        [tropoPos, 'Troponina positiva: miocardite possível.'], [function (m) { return alterado(m, 'us_coracao'); }, 'Derrame pericárdico.'], [function (m) { return acima(m, 'tax', 37.9); }, 'Febre de 38 °C ou mais.'],
        [function (m) { return tem(m, 'imunossupressao') || tem(m, 'anticoagulante'); }, 'Imunossupressão ou anticoagulante.'], [function (m) { return alterado(m, 'jugulares'); }, 'Jugular cheia.']
      ] : [[function (m) { return abaixo(m, 'spo2', 92); }, 'SpO2 abaixo de 92%.'], [function (m) { return crb65(m) >= 3; }, 'CRB-65 de 3 ou mais.']];
      risco.forEach(function (x) { if (emAlgumMomento(ctx, x[0])) { motivos.push(x[1]); transfere = true; } });
      if (transfere || fechados.length) { return saida('transferencia', id === 'pericardite' ? 'Transferir: pericardite com sinal de risco.' : 'Transferir: pneumonia que precisa de internação. Primeira dose de antibiótico antes de sair.'); }
      if (id === 'pericardite') { return saida('observacao', 'Observar com troponina, ECG repetido e controle da dor. Se tudo ficar bem, a alta com cardiologia marcada é decisão do médico.'); }
      if (emAlgumMomento(ctx, function (m) { return crbPesa(m) >= 1; })) { motivos.push('CRB-65 de 1 ou mais.'); }
      if (algumDe(ctx, ['imunossupressao', 'drc', 'insuf_cardiaca', 'dpoc_asma', 'cancer_ativo'])) { motivos.push('Doença que pode descompensar.'); }
      motivos = motivos.concat(barreirasAlta(ctx, id));
      if (aberto || motivos.length) { return saida('observacao', 'Observar e decidir a internação hoje: há um dado que impede a alta direta.'); }
      return faltam.length ? saida('a_definir', 'A alta depende dos dados que faltam.') : saida('alta', c.destinoTexto);
    }
    if (!leve) {
      var fechou = CRITERIOS.some(function (k) { return k.hipotese === id && emAlgumMomento(ctx, k.quando); });
      if (fechou || transfere) { return saida('transferencia', c.destinoTexto); }
      if (sv(ctx, 'pas') === null) { return saida('a_definir', 'Falta medir a pressão.'); }
      return saida('observacao', 'A hipótese é possível, mas o quadro ainda não fecha. Complete o que falta, repita o ECG e transfira se firmar ou piorar.');
    }
    if (transfere || fechados.length) {
      fechados.forEach(function (k) { motivos.push('Critério presente: ' + k.titulo + '.'); });
      return saida('transferencia', 'Há sinal de alarme que este diagnóstico não explica. Rever a hipótese e acionar a transferência.');
    }
    motivos = motivos.concat(barreirasAlta(ctx, id));
    if (aberto || motivos.length) {
      return saida('observacao', pedeTropo(ctx) && semTropo(ctx) ? 'Observar com ECG seriado e combinar troponina na referência. Sem ela, esta suspeita não se fecha aqui.' : 'Observar: há um dado que impede a alta agora. Resolver esse ponto e reexaminar.');
    }
    if (faltam.length) { return saida('a_definir', 'A alta depende dos dados que faltam.'); }
    return saida('alta', c.destinoTexto);
  }

  // ---------- Montagem ----------
  // Hipótese só entra na lista se o caso permite. Critério fechado e red flag continuam valendo por conta própria.
  var CABE = {
    iam_supra: function (ctx) { return !ecgLido(ctx) || supraBruto(ctx) || bre(ctx); },
    disseccao: function (ctx) { return disseccao(ctx) || addrs(ctx).pontos > 0 || op(ctx, 'irradia', 'dorso') || op(ctx, 'rx_torax', 'mediastino'); },
    tep: function (ctx) { return (sintomaTep(ctx) || alterado(ctx, 'mmii') || sim(ctx, 'dor_panturrilha')) && !perc(ctx); },
    pneumotorax: function (ctx) { return pneumotorax(ctx) || (pleural(ctx) && !(normal(ctx, 'murmurio_unilateral') && normal(ctx, 'us_pulmao'))); },
    rotura_esofago: function (ctx) { return sim(ctx, 'vomito_antes') || alterado(ctx, 'enfisema_subcutaneo'); },
    taquiarritmia: function (ctx) { return taqui(ctx) || sim(ctx, 'palpitacao') || acima(ctx, 'fc', 150); },
    pericardite: function (ctx) { return sim(ctx, 'piora_posicao') || sim(ctx, 'piora_respirar') || alterado(ctx, 'atrito') || alterado(ctx, 'us_coracao') || sim(ctx, 'supra_difuso'); },
    pneumonia: function (ctx) { return sim(ctx, 'febre_tosse') || alterado(ctx, 'ausculta_pulmonar') || op(ctx, 'rx_torax', 'consolidacao'); },
    angina_estavel: function (ctx) { return sim(ctx, 'esforco') && !sim(ctx, 'mudou_padrao'); },
    herpes_zoster: function (ctx) { return !normal(ctx, 'pele_torax') || op(ctx, 'tipo', 'queimacao'); },
    ansiedade: function (ctx) { return sim(ctx, 'ansiedade_gatilho'); }
  };
  HIPOTESES.forEach(function (h) { if (CABE[h.id]) { h.cabe = CABE[h.id]; } });

  RR.queixas[ID] = {
    id: ID,
    sistema: 'Cardiovascular',
    nome: 'Dor torácica',
    visao: 'Primeiro o ECG, em 10 minutos. Depois o que não espera: infarto, dissecção de aorta, embolia, pneumotórax hipertensivo e rotura do esôfago. Em seguida o que dá tempo de organizar: pericardite, pneumonia e angina estável. O mais comum vai para casa: dor da parede, refluxo, ansiedade, zóster e dor de baixo risco sem causa definida.',
    perguntasMax: 12,
    tempos: [],                          // a pergunta "inicio" faz esse papel
    refazer: ['dor_agora', 'dor_controlada'],
    semHipotese: 'inespecifica',
    // O que trava a conclusão, na ordem. A tela mostra o botão ali mesmo.
    antesDeConcluir: function (ctx) {
      if (hipertensivo(ctx)) { return []; }
      if (!ecgLido(ctx)) { return ['ecg_resultado']; }
      if (iamSupra(ctx) && sim(ctx, 'parede_inferior') && !op(ctx, 'v3r_v4r', 'supra') && !op(ctx, 'v3r_v4r', 'normal')) { return ['v3r_v4r']; }
      if (graveFechado(ctx)) { return []; }
      var L = [];
      if (pedeEcg2(ctx) && !op(ctx, 'ecg_repetido', 'normal') && !op(ctx, 'ecg_repetido', 'mudou')) { L.push('ecg_repetido'); }
      if (pedeTropo(ctx) && !respondida(ctx, 'troponina_1')) { L.push('troponina_1'); }
      else if (pedeTropo(ctx) && op(ctx, 'troponina_1', 'negativa') && !respondida(ctx, 'troponina_2')) { L.push('troponina_2'); }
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
    sintomasAtuais: ['dor_agora', 'dispneia', 'sudorese', 'palpitacao', 'dor_controlada'],
    heart: heart,
    wells: wells,
    perc: perc,
    addrs: addrs,
    atestado: ATESTADO,
    fontes: FONTES
  };
})();
