window.RR = window.RR || {}; RR.queixas = RR.queixas || {}; RR.exames = RR.exames || {}; RR.documentos = RR.documentos || {};

/* Cefaleia no adulto. Conteúdo clínico, sem tela.
   Todas as doses estão "a conferir". "não confirmado" = não achei na fonte que consegui abrir.
   "Regra do app" = escolha nossa, sem diretriz. O campo fonte traz um id de fontes. */
(function () {
  'use strict';
  var ID = 'cefaleia';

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
  function abaixo(ctx, k, corte) { var v = sv(ctx, k); return v !== null && v < corte; }
  function acima(ctx, k, corte) { var v = sv(ctx, k); return v !== null && v > corte; }
  function idade(ctx) { return numero(parte(ctx, 'pac').idade); }
  function anos(ctx, n) { var i = idade(ctx); return i !== null && i >= n; }
  function homem(ctx) { return parte(ctx, 'pac').sexo === 'M'; }
  function mulher(ctx) { return parte(ctx, 'pac').sexo === 'F'; }
  function gestante(ctx) { return parte(ctx, 'pac').gestante === true && !homem(ctx); }
  function amamenta(ctx) { return parte(ctx, 'pac').amamentando === true && !homem(ctx); }
  function puerpera(ctx) { return (tem(ctx, 'puerperio') || sim(ctx, 'parto_6sem')) && !homem(ctx); }
  function peso(ctx) { var p = numero(parte(ctx, 'pac').peso); return p !== null && p > 0 && p <= 300 ? p : null; }
  function fixa(t) { return function () { return t; }; }
  function br(n, casas) { var f = Math.pow(10, casas); return String(Math.round(n * f) / f).replace('.', ','); }

  // ---------- Reavaliação: o risco usa o pior momento ----------
  function medidas(ctx) { return ctx && Array.isArray(ctx.medidas) ? ctx.medidas.filter(Boolean) : []; }
  function momentos(ctx) {
    var agora = parte(ctx, 'r'), fixas = {};
    // Resposta que esclarece o que já existia vale também para a medida anterior.
    if (agora.glasgow_habitual) { fixas.glasgow_habitual = agora.glasgow_habitual; }
    return [ctx || {}].concat(medidas(ctx).map(function (m) {
      return Object.assign({}, ctx, { sv: m.sv || {}, e: m.e || {}, r: Object.assign({}, m.r || agora, fixas), c: m.c || parte(ctx, 'c') });
    }));
  }
  function emAlgumMomento(ctx, fn) { return momentos(ctx).some(function (c) { return !!fn(c); }); }

  // ---------- Blocos do raciocínio ----------
  function trovoada(ctx) { return op(ctx, 'inicio', 'trovoada'); }
  function febreQ(ctx) { return sim(ctx, 'febre') || acima(ctx, 'tax', 37.7); }
  function forte(ctx) { return op(ctx, 'intensidade', 'forte'); }
  function lento(ctx) { return op(ctx, 'inicio', 'dias') || op(ctx, 'inicio', 'semanas'); }
  function trauma(ctx) { return sim(ctx, 'trauma'); }
  // Dor que ele já conhece e que veio igual.
  function habitual(ctx) { return sim(ctx, 'episodio_previo') && nao(ctx, 'padrao_mudou') && !trovoada(ctx); }
  function enxConhecida(ctx) { return habitual(ctx) && tem(ctx, 'enxaqueca_previa'); }
  function imuno(ctx) { return algumDe(ctx, ['imunossupressao', 'hiv', 'corticoide_cronico']); }
  function consciencia(ctx) { return alterado(ctx, 'consciencia') || ((abaixo(ctx, 'glasgow', 15) || sim(ctx, 'confusao')) && !sim(ctx, 'glasgow_habitual')); }
  function deficit(ctx) { return sim(ctx, 'fraqueza_fala') || alterado(ctx, 'forca_face_fala') || alterado(ctx, 'campo_visual') || alterado(ctx, 'marcha_equilibrio'); }
  function olhoTorto(ctx) { return sim(ctx, 'visao_dupla') || alterado(ctx, 'movimento_olhos'); }
  function hipotenso(ctx) { return abaixo(ctx, 'pas', 90); }
  function malPerfundido(ctx) { return hipotenso(ctx) || alterado(ctx, 'perfusao'); }
  function paAlta(ctx) { return acima(ctx, 'pas', 179) || acima(ctx, 'pad', 119); }
  function dengue(ctx) { return febreQ(ctx) && sim(ctx, 'dor_retro_orbital_mialgia'); }

  // ---------- Infecção ----------
  // Pontos roxos com febre: meningococo, a menos que ele esteja bem e com quadro de dengue.
  function purpura(ctx) { return alterado(ctx, 'petequias') && febreQ(ctx) && (!dengue(ctx) || alterado(ctx, 'estado_geral') || malPerfundido(ctx) || alterado(ctx, 'rigidez_nuca') || consciencia(ctx)); }
  function meningite(ctx) {
    if (febreQ(ctx)) { return alterado(ctx, 'rigidez_nuca') || consciencia(ctx) || sim(ctx, 'convulsao') || deficit(ctx) || purpura(ctx); }
    // Sem febre: idoso, imunossuprimido e quem tomou antitérmico podem não ter.
    return !trovoada(ctx) && !trauma(ctx) && consciencia(ctx) && (alterado(ctx, 'rigidez_nuca') || alterado(ctx, 'petequias'));
  }
  function listeria(ctx) { return anos(ctx, 51) || imuno(ctx) || gestante(ctx); }
  function sinusite(ctx) { return sim(ctx, 'secrecao_nasal') && (op(ctx, 'local', 'testa_face') || alterado(ctx, 'seios_face')) && !meningite(ctx); }
  function sinusiteBact(ctx) { return sinusite(ctx) && sim(ctx, 'sinusite_10dias'); }
  function virose(ctx) { return febreQ(ctx) && !meningite(ctx) && !sinusite(ctx) && !trauma(ctx); }
  // Sinais de alarme da dengue que mudam o destino hoje.
  function dengueAlarme(ctx) {
    var L = [];
    if (!dengue(ctx)) { return L; }
    if (sim(ctx, 'sangramento')) { L.push('sangramento'); }
    if (sim(ctx, 'vomito_persistente')) { L.push('vômito que não para'); }
    if (sim(ctx, 'dor_abdominal')) { L.push('dor forte na barriga'); }
    if (malPerfundido(ctx)) { L.push('pressão baixa ou perfusão lenta'); }
    if (sim(ctx, 'sincope')) { L.push('desmaio'); }
    if (sim(ctx, 'tontura_levantar')) { L.push('tontura ou desmaio ao levantar'); }
    return L;
  }
  // Sem alarme, mas precisa de hemograma antes de ir.
  function dengueB(ctx) {
    return dengue(ctx) && !dengueAlarme(ctx).length && (alterado(ctx, 'prova_laco') || alterado(ctx, 'petequias') || gestante(ctx) || anos(ctx, 65) ||
      algumDe(ctx, ['has', 'diabetes', 'drc', 'asma', 'cardiopatia', 'ulcera_previa', 'imunossupressao', 'hiv', 'cancer_ativo', 'corticoide_cronico']));
  }
  function hemogramaVisto(ctx) { return lab(ctx, 'plaquetas') !== null && lab(ctx, 'hematocrito') !== null; }

  // ---------- Trauma: regra canadense, mais o que fica fora dela ----------
  function tcItens(ctx) {
    var L = [];
    function i(cond, t) { if (cond) { L.push(t); } }
    if (!trauma(ctx)) { return L; }
    // Fora da regra: imagem direta.
    i(tem(ctx, 'anticoagulante'), 'usa anticoagulante');
    i(tem(ctx, 'antiagregante'), 'usa antiagregante');
    i(sim(ctx, 'convulsao'), 'convulsão');
    i(deficit(ctx), 'déficit neurológico');
    i(alterado(ctx, 'pupilas'), 'pupila alterada');
    i(op(ctx, 'inicio', 'semanas'), 'dor que segue semanas depois da batida');
    // Alto risco da regra.
    i(consciencia(ctx), 'Glasgow abaixo de 15 ou confusão');
    i(alterado(ctx, 'couro_cabeludo'), 'sinal de fratura do crânio');
    i(sim(ctx, 'trauma_vomitos'), 'dois vômitos ou mais');
    i(anos(ctx, 65), '65 anos ou mais');
    // Médio risco: a regra só vale para quem apagou ou perdeu a memória.
    if (sim(ctx, 'trauma_perda_consciencia')) {
      i(sim(ctx, 'trauma_amnesia'), 'esqueceu 30 minutos ou mais antes da batida');
      i(sim(ctx, 'trauma_perigoso'), 'mecanismo perigoso');
    }
    return L;
  }
  function traumaGrave(ctx) { return tcItens(ctx).length > 0; }

  // ---------- Hemorragia subaracnóidea ----------
  // Ottawa: alerta, sem déficit, sem trauma, dor que chega ao pico em até 1 hora, sem dor igual repetida antes.
  function ottawaCabe(ctx) { return !trauma(ctx) && !habitual(ctx) && !consciencia(ctx) && !deficit(ctx) && !febreQ(ctx) && (trovoada(ctx) || sim(ctx, 'pico_1h')); }
  function ottawa(ctx) {
    var L = [];
    if (!ottawaCabe(ctx)) { return L; }
    if (trovoada(ctx)) { L.push('dor em trovoada'); }
    if (anos(ctx, 40)) { L.push('40 anos ou mais'); }
    if (sim(ctx, 'dor_pescoco')) { L.push('dor no pescoço'); }
    if (sim(ctx, 'sincope')) { L.push('desmaio no início'); }
    if (sim(ctx, 'esforco_sexo')) { L.push('começou no esforço'); }
    if (alterado(ctx, 'rigidez_nuca')) { L.push('pescoço que não dobra'); }
    return L;
  }
  function hsa(ctx) {
    if (trauma(ctx)) { return sim(ctx, 'dor_antes_trauma'); }
    if (trovoada(ctx) || ottawa(ctx).length) { return true; }
    if (febreQ(ctx)) { return false; }
    // Nuca rígida vale mesmo na dor "igual às outras".
    if (alterado(ctx, 'rigidez_nuca') && !meningite(ctx)) { return true; }
    return !habitual(ctx) && sim(ctx, 'sincope') && forte(ctx);
  }

  // ---------- Outras causas graves ----------
  function abuso(ctx) { return op(ctx, 'analgesico_dias', '10_ou_mais') && sim(ctx, 'episodio_previo') && !febreQ(ctx) && !trauma(ctx); }
  function riscoTvc(ctx) { return (!homem(ctx) && (tem(ctx, 'estrogenio') || sim(ctx, 'usa_estrogenio') || puerpera(ctx) || gestante(ctx))) || tem(ctx, 'tev_previo'); }
  function tvc(ctx) {
    return riscoTvc(ctx) && lento(ctx) && !habitual(ctx) && !trauma(ctx) && !meningite(ctx) &&
      (sim(ctx, 'piora_deitado') || sim(ctx, 'acorda_noite') || sim(ctx, 'convulsao') || olhoTorto(ctx) || deficit(ctx) || sim(ctx, 'visao_perda') || consciencia(ctx));
  }
  function sinaisHic(ctx) {
    return [sim(ctx, 'piora_deitado'), sim(ctx, 'acorda_noite') && !abuso(ctx), sim(ctx, 'vomito'), alterado(ctx, 'us_nervo_optico')].filter(Boolean).length;
  }
  function hic(ctx) {
    if (trauma(ctx) || febreQ(ctx) || trovoada(ctx) || habitual(ctx) && !deficit(ctx) && !olhoTorto(ctx) && !abuso(ctx)) { return false; }
    var lenta = op(ctx, 'inicio', 'semanas'), risco = algumDe(ctx, ['cancer_ativo', 'hiv', 'imunossupressao']), n = sinaisHic(ctx);
    if (olhoTorto(ctx) || alterado(ctx, 'us_nervo_optico') && lento(ctx)) { return true; }
    if (lenta && (deficit(ctx) || sim(ctx, 'convulsao') || consciencia(ctx) || sim(ctx, 'visao_perda') && !anos(ctx, 50))) { return true; }
    if (lento(ctx) && n >= 2) { return true; }
    return lento(ctx) && n >= 1 && (risco || (lenta && anos(ctx, 50) && !abuso(ctx)));
  }
  function preEcl(ctx) {
    var ig = numero(parte(ctx, 'pac').igSemanas);
    return ((gestante(ctx) && (ig === null || ig >= 20)) || puerpera(ctx)) && (acima(ctx, 'pas', 139) || acima(ctx, 'pad', 89));
  }
  function preEclPressao(ctx) { return preEcl(ctx) && (acima(ctx, 'pas', 159) || acima(ctx, 'pad', 109)); }
  function iminente(ctx) { return preEcl(ctx) && (preEclPressao(ctx) || sim(ctx, 'convulsao') || sim(ctx, 'visao_perda') || sim(ctx, 'dor_abdominal') || consciencia(ctx) || nao(ctx, 'dor_controlada')); }
  function avc(ctx) { return deficit(ctx) && !trauma(ctx) && !meningite(ctx) && (op(ctx, 'janela_avc', 'ate_4h30') || (!op(ctx, 'inicio', 'semanas') && !tvc(ctx))); }
  function hipertensiva(ctx) { return paAlta(ctx) && !preEcl(ctx) && !trauma(ctx) && !deficit(ctx) && !meningite(ctx) && (consciencia(ctx) || sim(ctx, 'convulsao') || sim(ctx, 'visao_perda')); }
  function disseccao(ctx) { return sim(ctx, 'dor_pescoco') && !febreQ(ctx) && (alterado(ctx, 'pupilas') || deficit(ctx)); }
  function salvasConhecida(ctx) { return habitual(ctx) && sim(ctx, 'lacrimeja') && sim(ctx, 'crise_curta') && !sim(ctx, 'visao_perda') && !alterado(ctx, 'olho_exame'); }
  function glaucoma(ctx) {
    if (trauma(ctx) || salvasConhecida(ctx)) { return false; }
    return (sim(ctx, 'olho_vermelho') && (sim(ctx, 'visao_perda') || alterado(ctx, 'pupilas'))) || (alterado(ctx, 'olho_exame') && (sim(ctx, 'olho_vermelho') || op(ctx, 'local', 'olho') || sim(ctx, 'visao_perda')));
  }
  function arterite(ctx) {
    return anos(ctx, 50) && !habitual(ctx) && !trauma(ctx) && !glaucoma(ctx) && (sim(ctx, 'mandibula_couro') || alterado(ctx, 'arteria_temporal') || (sim(ctx, 'visao_perda') && !deficit(ctx) && !consciencia(ctx) && !meningite(ctx)));
  }
  function co(ctx) { return sim(ctx, 'fumaca_gas'); }
  function graveFechado(ctx) {
    return meningite(ctx) || traumaGrave(ctx) || preEcl(ctx) || hsa(ctx) || avc(ctx) || hipertensiva(ctx) || tvc(ctx) || disseccao(ctx) || hic(ctx) || arterite(ctx) || glaucoma(ctx) || co(ctx);
  }

  // ---------- Dores primárias e benignas ----------
  function salvas(ctx) { return !graveFechado(ctx) && !febreQ(ctx) && !trauma(ctx) && (op(ctx, 'local', 'um_lado') || op(ctx, 'local', 'olho')) && sim(ctx, 'lacrimeja') && sim(ctx, 'crise_curta'); }
  // Critérios da classificação internacional, sem perguntar da piora com esforço. Dor conhecida aceita um item a menos.
  function itensEnx(ctx) { return [op(ctx, 'local', 'um_lado') || op(ctx, 'local', 'olho'), op(ctx, 'tipo', 'pulsatil'), forte(ctx) || op(ctx, 'intensidade', 'moderada')].filter(Boolean).length; }
  function enxaqueca(ctx) {
    if (febreQ(ctx) || trauma(ctx) || graveFechado(ctx) || salvas(ctx) || sinusite(ctx) || abuso(ctx)) { return false; }
    if (enxConhecida(ctx)) { return !(op(ctx, 'tipo', 'aperto') && nao(ctx, 'luz_som')); }
    if (!sim(ctx, 'episodio_previo') && anos(ctx, 50)) { return false; }   // primeira enxaqueca depois dos 50 não se fecha aqui
    return (sim(ctx, 'luz_som') || sim(ctx, 'vomito')) && (itensEnx(ctx) >= 2 || (habitual(ctx) && itensEnx(ctx) >= 1));
  }
  function neuralgia(ctx) { return op(ctx, 'tipo', 'pontada_choque') && !graveFechado(ctx) && !febreQ(ctx) && !trauma(ctx) && !salvas(ctx) && !enxaqueca(ctx); }
  function tensional(ctx) {
    if (febreQ(ctx) || trauma(ctx) || graveFechado(ctx) || enxaqueca(ctx) || sinusite(ctx) || abuso(ctx) || salvas(ctx) || neuralgia(ctx)) { return false; }
    return nao(ctx, 'luz_som') && !sim(ctx, 'vomito') && !sim(ctx, 'convulsao') &&
      [op(ctx, 'local', 'dois_lados') || op(ctx, 'local', 'nuca') || op(ctx, 'local', 'testa_face'), op(ctx, 'tipo', 'aperto'), op(ctx, 'intensidade', 'leve') || op(ctx, 'intensidade', 'moderada')].filter(Boolean).length >= 2;
  }
  function tratou(ctx) { return (ctx.feitos || []).length > 0 || medidas(ctx).length > 0 || (examinado(ctx, 'consciencia') && examinado(ctx, 'forca_face_fala')); }

  // Bandeiras do SNNOOP10 presentes. Febre e trauma têm caminho próprio.
  function snnoop(ctx) {
    var L = [];
    function i(cond, t) { if (cond) { L.push(t); } }
    i(febreQ(ctx), 'febre');
    i(tem(ctx, 'cancer_ativo'), 'câncer');
    i(deficit(ctx) || consciencia(ctx) || sim(ctx, 'convulsao'), 'déficit, confusão ou convulsão');
    i(trovoada(ctx), 'começo em trovoada');
    i(anos(ctx, 65) && nao(ctx, 'episodio_previo'), 'dor nova depois dos 65');
    i(sim(ctx, 'padrao_mudou'), 'mudou o padrão');
    i(sim(ctx, 'piora_deitado'), 'piora com a posição');
    i(sim(ctx, 'esforco_sexo'), 'começou no esforço');
    i(op(ctx, 'inicio', 'semanas') && nao(ctx, 'episodio_previo'), 'dor nova que segue há semanas');
    i(gestante(ctx) || puerpera(ctx), 'gestação ou pós-parto');
    i(sim(ctx, 'lacrimeja') || sim(ctx, 'olho_vermelho'), 'olho dolorido, vermelho ou lacrimejando');
    i(trauma(ctx), 'depois de trauma');
    i(imuno(ctx), 'defesa baixa');
    i(op(ctx, 'analgesico_dias', '10_ou_mais'), 'analgésico em excesso');
    return L;
  }
  // Uma bandeira isolada: pede imagem combinada, não ambulância.
  function pedeImagem(ctx) {
    if (graveFechado(ctx) || febreQ(ctx) || trauma(ctx) || habitual(ctx)) { return false; }
    if (abuso(ctx) && !algumDe(ctx, ['cancer_ativo', 'hiv', 'imunossupressao']) && !(anos(ctx, 50) && sim(ctx, 'padrao_mudou'))) { return false; }
    return (op(ctx, 'inicio', 'semanas') && (sim(ctx, 'piora_deitado') || sim(ctx, 'acorda_noite'))) || sim(ctx, 'padrao_mudou') || sim(ctx, 'esforco_sexo') || (anos(ctx, 65) && nao(ctx, 'episodio_previo') && !sinusite(ctx)) ||
      (algumDe(ctx, ['cancer_ativo', 'hiv', 'imunossupressao', 'corticoide_cronico', 'anticoagulante']) && !sinusite(ctx)) || (op(ctx, 'inicio', 'semanas') && nao(ctx, 'episodio_previo') && anos(ctx, 50));
  }

  // Com câncer, defesa baixa ou anticoagulante, data marcada não basta: precisa do resultado (regra do app).
  function imagemResolvida(ctx) { return op(ctx, 'imagem_combinada', 'feita_normal') || (op(ctx, 'imagem_combinada', 'marcada') && !algumDe(ctx, ['cancer_ativo', 'hiv', 'imunossupressao', 'corticoide_cronico', 'anticoagulante'])); }

  // ---------- Hipóteses ----------
  function hip(id, nome, cid, gravidade, resumo, mecanismo, aFavor, contra, enganos) {
    return { id: id, nome: nome, cid: cid, gravidade: gravidade, resumo: resumo, mecanismo: mecanismo, aFavor: aFavor, contra: contra, enganos: enganos };
  }
  var HIPOTESES = [
    hip('hsa', 'Hemorragia subaracnóidea', 'I60.9', 'grave', 'Uma artéria rompeu e o sangue se espalhou em volta do cérebro. A dor chega ao máximo em segundos.',
      'O aneurisma rompe e o sangue sai com a pressão da artéria. A meninge tem nervo e dói de uma vez. Horas depois, o sangue irrita a nuca, que endurece.',
      ['Pico em menos de 1 minuto', 'Desmaio ou esforço no começo', 'Dor ou rigidez no pescoço', 'Aneurisma na família'], ['Dor que cresce em horas, igual às de sempre'], 'Enxaqueca. Melhorar com analgésico não afasta: a dor do sangue também cede.'),
    hip('avc', 'AVC, isquêmico ou hemorrágico', 'I64 (isquêmico: I63.9; hemorrágico: I61.9)', 'grave', 'Fraqueza, fala ou visão que mudou de repente. O relógio já corre.',
      'O cérebro em si não dói. Dói quando o sangue estica a meninge, quando incha ou quando a artéria sofre. A parte que perdeu sangue para de funcionar na hora.',
      ['Déficit de começo súbito', 'Pressão alta', 'Desequilíbrio novo'], ['Sintoma que caminha aos poucos e some, como na aura'], 'Hipoglicemia, enxaqueca com aura e fraqueza depois de convulsão.'),
    hip('meningite', 'Meningite ou encefalite', 'G03.9 (bacteriana: G00.9; encefalite: G04.9)', 'grave', 'Febre com dor e mais um sinal: nuca, confusão, convulsão ou manchas. O antibiótico não espera exame.',
      'A bactéria inflama a meninge. Dobrar o pescoço estica essa membrana, e o músculo trava para proteger. Na encefalite, o próprio cérebro inflama: aparece confusão antes da rigidez.',
      ['Febre', 'Confusão', 'Nuca rígida', 'Pontos roxos na pele'], ['Alerta, nuca livre e outro foco claro'], 'Virose e dengue. No idoso e no imunossuprimido, a nuca pode estar livre.'),
    hip('hipertensao_intracraniana', 'Hipertensão intracraniana (tumor, abscesso, hidrocefalia)', 'G93.2 (tumor: D43.2; abscesso: G06.0)', 'grave', 'Dor que cresce em semanas, pior deitado ou de manhã, com vômito ou visão dupla.',
      'O crânio é fechado. Se algo cresce lá dentro, a pressão sobe. Deitado, o sangue volta menos da cabeça e a pressão sobe mais: por isso a manhã é pior.',
      ['Piora progressiva em semanas', 'Pior deitado', 'Vômito', 'Visão dupla', 'Câncer ou HIV'], ['Anos da mesma dor, com exame normal'], 'Abuso de analgésico, que também dói de manhã. O exame neurológico separa.'),
    hip('trombose_venosa', 'Trombose venosa cerebral', 'I67.6', 'grave', 'Coágulo na veia que drena o cérebro. Mulher jovem, com pílula, gestante ou no pós-parto.',
      'O sangue chega e não sai. A pressão sobe aos poucos, e a dor cresce em dias. Pode terminar em convulsão ou sangramento.',
      ['Dor nova que cresce em dias', 'Hormônio, gestação, parto ou trombose prévia', 'Piora ao deitar', 'Convulsão'], ['Dor igual à de sempre'], 'Enxaqueca. Tomografia sem contraste pode vir normal.'),
    hip('disseccao_cervical', 'Dissecção de artéria do pescoço', 'I67.0 (com AVC: I63)', 'grave', 'A parede da carótida ou da vertebral rasgou. Dor no pescoço de um lado, com pupila ou equilíbrio alterado.',
      'O sangue entra na parede da artéria e estreita o canal. O nervo do olho passa colado na carótida: a pálpebra cai e a pupila encolhe do mesmo lado. O coágulo dali pode subir ao cérebro.',
      ['Dor nova no pescoço, de um lado', 'Torção ou manipulação recente', 'Pálpebra caída', 'Desequilíbrio'], ['Dor dos dois lados, com músculo tenso'], 'Torcicolo e cefaleia em salvas.'),
    hip('arterite_temporal', 'Arterite de células gigantes (temporal)', 'M31.6', 'grave', 'Dor nova depois dos 50, couro cabeludo dolorido, mandíbula que cansa. O risco é ficar cego.',
      'A artéria inflama e a parede engrossa. O músculo da mastigação fica sem sangue e dói ao comer. Se fecha a artéria do olho, a visão some e não volta.',
      ['50 anos ou mais', 'Mandíbula que cansa ao mastigar', 'Artéria temporal grossa ou dolorida', 'Perda de visão'], ['Menos de 50 anos', 'Dor igual há décadas'], 'Tensional, glaucoma e problema dentário.'),
    hip('glaucoma_agudo', 'Glaucoma agudo', 'H40.2', 'grave', 'Olho vermelho, visão turva e dor na testa, com vômito. Parece enxaqueca até olhar o olho.',
      'O líquido do olho não escoa e a pressão dispara. O olho fica duro, a pupila trava no meio e o nervo óptico sofre em horas.',
      ['Olho vermelho', 'Visão turva, com halos', 'Pupila média que não reage', 'Vômito'], ['Olho branco e visão normal'], 'Enxaqueca, salvas e até abdome agudo, pelo vômito.'),
    hip('intoxicacao_co', 'Intoxicação por monóxido de carbono', 'T58', 'grave', 'Fumaça, aquecedor ou braseiro em lugar fechado. A saturação engana.',
      'O monóxido ocupa o lugar do oxigênio na hemoglobina. O cérebro é o primeiro a sentir falta. O oxímetro não separa os dois.',
      ['Exposição a gás ou fumaça', 'Outros da casa com o mesmo', 'Melhora ao sair do lugar'], ['Sem exposição'], 'Virose: a família toda com dor de cabeça no frio.'),
    hip('emergencia_hipertensiva', 'Encefalopatia hipertensiva', 'I67.4', 'grave', 'Pressão muito alta com confusão, convulsão ou perda de visão. Pressão alta só com dor não é isso.',
      'O vaso do cérebro aperta para se proteger da pressão. Quando não aguenta, abre e vaza, e o cérebro incha.',
      ['PAS de 180 ou PAD de 120 com confusão', 'Convulsão', 'Visão que escurece'], ['Alerta, com exame neurológico normal'], 'Dor que sobe a pressão. Trate a dor e meça de novo.'),
    hip('pre_eclampsia', 'Pré-eclâmpsia ou eclâmpsia', 'O14.9 (grave: O14.1; eclâmpsia: O15.9)', 'grave', 'Gestante a partir de 20 semanas ou no pós-parto, com pressão de 140 x 90 ou mais e dor de cabeça.',
      'A placenta doente solta substâncias que ferem o vaso no corpo todo. No cérebro, ele vaza e irrita: primeiro dói, depois convulsiona.',
      ['PA de 140 x 90 ou mais', 'Visão embaçada', 'Dor em cima, na barriga'], ['PA normal, medida duas vezes'], 'Enxaqueca na gestação e trombose venosa cerebral.'),
    hip('trauma_craniano', 'Trauma craniano', 'S09.9 (concussão: S06.0)', 'moderada', 'Bateu a cabeça. A regra diz quem precisa de tomografia e quem vai para casa acompanhado.',
      'A batida estica os neurônios e dói. Se um vaso rompeu, o sangue ocupa espaço devagar: ele pode estar bem agora e piorar em horas.',
      ['Batida recente', 'Perda de memória', 'Vômito repetido', 'Anticoagulante'], ['Nenhum trauma'], 'Hematoma subdural do idoso: batida leve, esquecida, semanas antes.'),
    hip('enxaqueca', 'Enxaqueca', 'G43.9 (com aura: G43.1; estado enxaquecoso: G43.2)', 'moderada', 'Dor forte, de um lado, que lateja, com náusea e incômodo com luz. Trata e vai para casa.',
      'O nervo trigêmeo libera substâncias que dilatam e inflamam os vasos da meninge. Cada batida do coração dói, e o cérebro fica sensível a luz e som. O estômago para: comprimido absorve mal.',
      ['Crises iguais antes', 'Incômodo com luz e som', 'Náusea', 'Quer ficar quieto no escuro'], ['Primeira crise depois dos 50', 'Começo em segundos', 'Febre'], 'Hemorragia, glaucoma e trombose venosa.'),
    hip('salvas', 'Cefaleia em salvas', 'G44.0', 'moderada', 'Dor muito forte em volta de um olho, que lacrimeja. Crises curtas. Ele anda, não para quieto.',
      'O trigêmeo e o nervo que comanda lágrima e nariz disparam juntos, do mesmo lado. O relógio do cérebro participa: vem na mesma hora do dia.',
      ['Olho lacrimejando do lado da dor', 'Crise de menos de 3 horas', 'Agitação', 'Homem fumante'], ['Dor de dia inteiro', 'Dor dos dois lados'], 'Glaucoma e dissecção de carótida. Na primeira crise, precisa de imagem.'),
    hip('virose_dengue', 'Virose com cefaleia ou suspeita de dengue', 'B34.9 (dengue: A90)', 'moderada', 'Febre com dor e corpo moído, nuca livre e consciência normal. Procure os sinais de alarme da dengue.',
      'A resposta ao vírus baixa o limiar da dor no corpo todo. Na dengue, o vaso vaza quando a febre cai: por isso o alarme aparece na melhora.',
      ['Febre com dor no corpo', 'Dor atrás dos olhos', 'Nuca livre'], ['Confusão', 'Nuca rígida'], 'Meningite no começo. Por isso o retorno é bem explicado.'),
    hip('tensional', 'Cefaleia tensional', 'G44.2', 'leve', 'Aperto dos dois lados, leve a moderado, sem náusea. Casa com analgésico.',
      'O músculo da nuca e do couro cabeludo fica tenso, e o cérebro passa a sentir mais esse sinal. Não há inflamação do vaso: por isso não lateja nem dá náusea.',
      ['Aperto em faixa', 'Dos dois lados', 'Ele consegue trabalhar', 'Músculo dolorido na nuca'], ['Vômito', 'Dor nova depois dos 50'], 'Arterite no idoso e abuso de analgésico.'),
    hip('sinusite', 'Rinossinusite aguda', 'J01.9', 'leve', 'Nariz entupido com secreção e peso na face. Quase sempre é vírus.',
      'A mucosa incha e fecha a saída do seio. A secreção presa faz pressão, que piora ao abaixar a cabeça.',
      ['Secreção no nariz', 'Dor na face', 'Resfriado antes'], ['Sem nenhum sintoma no nariz'], 'Enxaqueca, que também entope o nariz e dói na testa.'),
    hip('abuso_analgesico', 'Cefaleia por uso excessivo de analgésico', 'G44.4', 'leve', 'Dor quase diária em quem toma remédio 10 dias ou mais por mês. O remédio virou a causa.',
      'O cérebro se adapta ao analgésico e baixa o freio da dor. Quando o efeito passa, a dor volta, e ele toma de novo.',
      ['Remédio em muitos dias do mês', 'Dor quase todo dia', 'Enxaqueca ou tensional antes'], ['Exame alterado', 'Dor nova sem uso de remédio'], 'Tumor, que também dói de manhã.'),
    hip('neuralgia', 'Neuralgia do trigêmeo ou occipital', 'G50.0 (occipital: M54.8)', 'leve', 'Choque de segundos na face ou na nuca, que volta ao tocar.',
      'O nervo perdeu parte da capa e dispara sozinho, como fio desencapado. Um toque leve já serve de gatilho.',
      ['Choque de segundos', 'Disparo ao tocar, mastigar ou escovar'], ['Dor contínua', 'Face dormente'], 'Dor de dente e herpes zóster antes das bolhas.'),
    hip('inespecifica', 'Cefaleia de baixo risco, sem causa definida', 'R51', 'leve', 'Nenhuma bandeira de alarme, exame normal e dor que cedeu. Casa, com retorno explicado.',
      'Nem toda dor mostra o nome no primeiro dia. O trabalho aqui foi afastar o que mata ou cega.',
      ['Exame neurológico normal', 'Sem bandeira de alarme', 'Dor controlada'], ['Qualquer sinal de alarme'], 'Enxaqueca na primeira crise e arterite no começo.')
  ];

  // ---------- Contexto ----------
  function ctxItem(id, grupo, rotulo, porque, efeitos) { return { id: id, grupo: grupo, rotulo: rotulo, porque: porque, efeitos: efeitos || {} }; }
  var CONTEXTO = [
    ctxItem('enxaqueca_previa', 'comorbidade', 'Enxaqueca', 'Se a dor é igual às outras, o caminho encurta. Se é diferente, o passado não protege.', { enxaqueca: 2, abuso_analgesico: 1 }),
    ctxItem('has', 'comorbidade', 'Hipertensão', 'Risco de AVC. Mas pressão alta sem sintoma neurológico quase nunca é a causa da dor.', { avc: 1 }),
    ctxItem('diabetes', 'comorbidade', 'Diabetes', 'Infecta mais, e a glicemia baixa imita AVC. Corticoide vai subir a glicemia.', { avc: 1 }),
    ctxItem('cancer_ativo', 'comorbidade', 'Câncer', 'Dor nova pode ser metástase. Também ativa a coagulação.', { hipertensao_intracraniana: 2 }),
    ctxItem('imunossupressao', 'comorbidade', 'Imunossupressão', 'Infecção no cérebro com pouca febre e nuca livre.', { meningite: 1, hipertensao_intracraniana: 1 }),
    ctxItem('hiv', 'comorbidade', 'HIV', 'Com defesa baixa, sobem criptococo e toxoplasma. A dor cresce em semanas.', { meningite: 1, hipertensao_intracraniana: 1 }),
    ctxItem('anticoagulante', 'remedio', 'Anticoagulante', 'Uma batida leve pode sangrar por dias. No trauma, imagem para todos.', { trauma_craniano: 1, avc: 1 }),
    ctxItem('antiagregante', 'remedio', 'AAS ou clopidogrel', 'A plaqueta não tampa bem. No trauma, a regra canadense não foi feita para ele: melhor a imagem.', { trauma_craniano: 1 }),
    ctxItem('estrogenio', 'remedio', 'Anticoncepcional ou reposição', 'O estrogênio aumenta fatores de coagulação. Enxaqueca com aura mais pílula soma risco de AVC.', { trombose_venosa: 2 }),
    ctxItem('puerperio', 'evento', 'Parto nas últimas 6 semanas', 'Pré-eclâmpsia pode começar depois do parto. O sangue ainda coagula mais. E a raqui pode dar dor ao sentar.', { trombose_venosa: 2, pre_eclampsia: 1 }),
    ctxItem('tev_previo', 'evento', 'Trombose ou embolia prévia', 'Quem já fez coágulo faz outro, também na veia do cérebro.', { trombose_venosa: 2 }),
    ctxItem('aneurisma_familia', 'evento', 'Aneurisma cerebral na família', 'A parede fraca da artéria pode ser herdada.', { hsa: 2 }),
    ctxItem('avc_previo', 'evento', 'AVC prévio', 'Pode ter outro. E não pode usar triptano, que aperta a artéria.', { avc: 1 }),
    ctxItem('epilepsia', 'comorbidade', 'Epilepsia', 'Dor depois da crise é comum. Metoclopramida pode facilitar convulsão.', {}),
    ctxItem('cardiopatia', 'comorbidade', 'Infarto, stent ou outra doença do coração', 'Sem triptano e sem anti-inflamatório.', { avc: 1 }),
    ctxItem('drc', 'comorbidade', 'Doença renal crônica', 'Sem anti-inflamatório. O magnésio se acumula.', {}),
    ctxItem('ulcera_previa', 'comorbidade', 'Úlcera ou sangramento digestivo', 'Sem anti-inflamatório: ele tira a proteção do estômago.', {}),
    ctxItem('asma', 'comorbidade', 'Asma', 'Em parte dos asmáticos, o anti-inflamatório fecha o brônquio.', {}),
    ctxItem('tabagismo', 'comorbidade', 'Tabagismo', 'Enfraquece a parede da artéria: soma para aneurisma, AVC e salvas.', { hsa: 1, salvas: 1 }),
    ctxItem('cocaina', 'evento', 'Usou cocaína ou estimulante', 'A pressão sobe de repente e a artéria aperta. Pode sangrar ou infartar o cérebro.', { hsa: 1, avc: 1 }),
    ctxItem('alergia_conhecida', 'evento', 'Alergia a remédio', 'Confira o nome antes de cada dose.', {}),
    ctxItem('alergia_aas', 'evento', 'Alergia a AAS, dipirona ou anti-inflamatório', 'Fica o paracetamol, na dose certa.', {}),
    ctxItem('corticoide_cronico', 'remedio', 'Corticoide há semanas', 'Esconde a febre e a rigidez. Não pode parar de repente.', { meningite: 1 }),
    ctxItem('glaucoma', 'comorbidade', 'Glaucoma', 'Olhe o olho antes de chamar de enxaqueca.', { glaucoma_agudo: 1 })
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
  // Quando a história já tem dono, as perguntas de tipo de dor não ajudam.
  function semDono(ctx) { return !trauma(ctx) && !febreQ(ctx) && !trovoada(ctx) && !abuso(ctx); }
  var PERGUNTAS = [
    escolha('inicio', 'Em quanto tempo a dor chegou ao máximo?', true, 'O tempo conta a causa. Artéria que rompe dói em segundos. Enxaqueca cresce em horas. Infecção e coágulo na veia, em dias. Tumor, em semanas.', [
      ['trovoada', 'Menos de 1 minuto', 'Hemorragia até prova em contrário, mesmo que já tenha melhorado.', { hsa: 3, enxaqueca: -2, tensional: -3, sinusite: -3, inespecifica: -3 }, 'Cefaleia de início súbito, com pico em menos de 1 minuto.'],
      ['horas', 'Minutos a horas', 'É o ritmo da enxaqueca e da tensional.', { enxaqueca: 1, tensional: 1 }, 'Cefaleia de instalação em horas.'],
      ['dias', 'Em dias', 'Sobem infecção e, em quem tem risco, trombose venosa.', { virose_dengue: 1, sinusite: 1, trombose_venosa: 1 }, 'Cefaleia com evolução de dias.'],
      ['semanas', 'Em semanas ou mais', 'Vai progredindo ou é igual todo dia? Progressiva pede imagem.', { hipertensao_intracraniana: 2, abuso_analgesico: 1, arterite_temporal: 1, tensional: 1 }, 'Cefaleia com evolução de semanas.']]),
    pergunta('febre', 'Teve febre?', true, 'Febre com dor de cabeça obriga a olhar a nuca, a pele e a consciência. Quem tomou antitérmico pode chegar sem ela.',
      ['O caminho muda: meningite primeiro, depois dengue e virose.', { meningite: 2, virose_dengue: 3, enxaqueca: -2, tensional: -2, hsa: -1 }, 'Refere febre.'], ['Infecção desce, menos no idoso e em quem usa corticoide.', { meningite: -1, virose_dengue: -3 }, 'Nega febre.']),
    pergunta('trauma', 'Bateu a cabeça nas últimas semanas?', true, 'O sangue pode juntar devagar por baixo do osso. No idoso, uma batida leve esquecida aparece semanas depois.',
      ['Vamos à regra que decide a tomografia.', { trauma_craniano: 3, tensional: -1, inespecifica: -2 }, 'Trauma craniano recente.'], ['Causa de trauma sai da lista.', { trauma_craniano: -3 }, 'Nega trauma craniano recente.'],
      function (ctx) { return !febreQ(ctx) || algumDe(ctx, ['anticoagulante', 'antiagregante']) || anos(ctx, 65); }),
    pergunta('trauma_perda_consciencia', 'Apagou ou perdeu a memória na batida?', true, 'Mostra que o cérebro sacudiu. É a porta de entrada da regra canadense.',
      ['A regra se aplica. Faltam memória e mecanismo.', { trauma_craniano: 1 }, 'Perda de consciência ou amnésia após o trauma.'], ['Trauma mínimo. Ainda valem vômito, idade e anticoagulante.', {}, 'Nega perda de consciência ou amnésia após o trauma.'], trauma, false),
    pergunta('dor_antes_trauma', 'A dor começou antes da batida?', true, 'Se a dor veio primeiro, o sangramento pode ter causado a queda.',
      ['Hemorragia até a tomografia.', { hsa: 3 }, 'Cefaleia iniciada antes do trauma.'], ['A dor veio da batida.', {}, 'Cefaleia iniciada após o trauma.'],
      function (ctx) { return trauma(ctx) && (trovoada(ctx) || sim(ctx, 'trauma_perda_consciencia')); }, false),
    pergunta('trauma_vomitos', 'Vomitou 2 vezes ou mais depois da batida?', true, 'Vômito repetido fala de pressão subindo dentro do crânio.',
      ['Tomografia na referência.', { trauma_craniano: 2 }, 'Dois ou mais vômitos após o trauma.'], ['Um item a menos.', {}, 'Nega vômitos repetidos após o trauma.'], trauma, false),
    pergunta('trauma_amnesia', 'Esqueceu mais de 30 minutos antes da batida?', true, 'Pergunte o que fazia antes. Quanto mais tempo apagado para trás, maior a pancada.',
      ['Tomografia na referência.', { trauma_craniano: 2 }, 'Amnésia de mais de 30 minutos anterior ao trauma.'], ['Um item a menos.', {}, 'Sem amnésia prolongada anterior ao trauma.'], function (ctx) { return trauma(ctx) && sim(ctx, 'trauma_perda_consciencia'); }, false),
    pergunta('trauma_perigoso', 'Foi atropelamento, ejeção ou queda alta?', true, 'Queda alta, na regra, é mais de 1 metro ou 5 degraus. Energia grande machuca mesmo quem parece bem.',
      ['Tomografia na referência. Examine também o pescoço.', { trauma_craniano: 2 }, 'Mecanismo de trauma perigoso.'], ['Um item a menos.', {}, 'Sem mecanismo de trauma perigoso.'], function (ctx) { return trauma(ctx) && sim(ctx, 'trauma_perda_consciencia'); }, false),
    pergunta('fraqueza_fala', 'Perdeu força ou ficou com a fala enrolada?', true, 'A enxaqueca pode formigar aos poucos. Fraqueza ou fala que muda de repente é falta de sangue ou sangramento, até a imagem.',
      ['Hora em que estava bem, glicemia e transferência. Sem AAS antes da imagem.', { avc: 3, hipertensao_intracraniana: 1, enxaqueca: -2, tensional: -3, inespecifica: -3 }, 'Déficit motor ou alteração da fala.'], ['Confirme no exame.', { avc: -1 }, 'Nega déficit motor e alteração da fala.']),
    escolha('janela_avc', 'Há quanto tempo ele estava bem?', true, 'Conta a última hora em que alguém o viu normal, não a hora em que acharam. Disso depende o trombolítico.', [
      ['ate_4h30', 'Até 4 horas e meia', 'Cada minuto conta. Ligue agora, antes de completar o resto.', {}, 'Última vez visto bem há até 4 horas e 30 minutos.'],
      ['mais', 'Mais que isso', 'Ainda pode caber retirada do coágulo no hospital. Transfira do mesmo jeito.', {}, 'Última vez visto bem há mais de 4 horas e 30 minutos.'],
      ['nao_sei', 'Não se sabe', 'Acordou assim ou estava sozinho: conta a última vez em que o viram bem.', {}, 'Horário da última vez visto bem não definido.']], function (ctx) { return deficit(ctx) && !trauma(ctx); }, false),
    pergunta('visao_perda', 'A visão sumiu ou escureceu?', true, 'Pontos brilhantes que crescem são aura: responda não. Visão que apaga é artéria do olho, glaucoma, pressão alta no crânio ou AVC. Depois dos 50, vale mesmo se já voltou.',
      ['Não vai para casa. Olhe olho, pupila e artéria temporal.', { arterite_temporal: 2, glaucoma_agudo: 2, avc: 1, hipertensao_intracraniana: 1, tensional: -3, inespecifica: -3 }, 'Refere perda visual.'], ['Bom sinal.', { glaucoma_agudo: -1 }, 'Nega perda visual.'],
      function (ctx) { return !febreQ(ctx) || anos(ctx, 50) || sim(ctx, 'olho_vermelho') || op(ctx, 'local', 'olho'); }),
    pergunta('confusao', 'Está confuso ou diferente do habitual?', true, 'Pergunte a quem convive com ele. Confusão é o cérebro sofrendo. No idoso com meningite, pode ser o único sinal além da febre.',
      ['Com febre, antibiótico agora. Sem febre, imagem.', { meningite: 2, emergencia_hipertensiva: 1, avc: 1, enxaqueca: -2, tensional: -3, virose_dengue: -2, inespecifica: -3 }, 'Acompanhante refere confusão mental.'], ['Bom sinal. Confirme no exame.', { meningite: -1 }, 'Sem confusão mental, segundo acompanhante ou paciente.'],
      function (ctx) { return febreQ(ctx) || trauma(ctx) || trovoada(ctx) || anos(ctx, 60) || imuno(ctx) || tem(ctx, 'cancer_ativo') || abaixo(ctx, 'glasgow', 15) || co(ctx) || sim(ctx, 'convulsao') || alterado(ctx, 'consciencia') || preEcl(ctx); }),
    pergunta('glasgow_habitual', 'Essa confusão é a de sempre?', true, 'O que assusta é a mudança, e a família sabe dizer.',
      ['Então não conta como gravidade.', {}, 'Nível de consciência habitual, segundo acompanhante.'], ['É novo. Cérebro sofrendo até afastar.', { inespecifica: -3 }, 'Alteração da consciência em relação ao habitual.'],
      function (ctx) { return emAlgumMomento(ctx, function (m) { return abaixo(m, 'glasgow', 15) || (sim(m, 'confusao') && anos(m, 65)); }); }),
    pergunta('convulsao', 'Teve convulsão?', true, 'A convulsão nasce no córtex irritado: por sangue, pus, coágulo na veia ou pressão.',
      ['Não vai para casa. Glicemia e imagem.', { meningite: 1, trombose_venosa: 2, hipertensao_intracraniana: 2, pre_eclampsia: 1, tensional: -9, enxaqueca: -6, inespecifica: -3 }, 'Refere crise convulsiva.'], ['Bom sinal.', {}, 'Nega crise convulsiva.'],
      function (ctx) {
        return (semDono(ctx) && !habitual(ctx) && !sinusite(ctx)) || febreQ(ctx) || trovoada(ctx) || trauma(ctx) || paAlta(ctx) || gestante(ctx) || puerpera(ctx) || algumDe(ctx, ['epilepsia', 'cancer_ativo', 'hiv', 'cocaina']) || sim(ctx, 'confusao') || alterado(ctx, 'consciencia') || deficit(ctx) ||
          (lento(ctx) && !abuso(ctx) && (sim(ctx, 'piora_deitado') || sim(ctx, 'acorda_noite') || (riscoTvc(ctx) && (forte(ctx) || sim(ctx, 'vomito')))));
      }),
    // Respostas que liberam ou trocam remédio no grave
    pergunta('alergia_betalactamico', 'Já teve reação grave a penicilina ou cefalosporina?', true, 'Inchaço, falta de ar ou choque depois do antibiótico. Mancha leve ou enjoo não contam.',
      ['Sem ceftriaxona. Troca por outro esquema.', {}, 'Reação grave prévia a betalactâmico.'], ['Ceftriaxona liberada.', {}, 'Nega reação grave a betalactâmico.'], function (ctx) { return meningite(ctx) || sinusiteBact(ctx); }, false),
    escolha('puncao', 'Você consegue fazer punção lombar aí?', true, 'O líquido mostra a bactéria ou o sangue. Mas o antibiótico vem antes, e nunca espera por ela.', [
      ['tenho', 'Consigo', 'Só sem déficit, sem sinal de pressão alta no crânio, sem convulsão e sem anticoagulante. Antibiótico antes, se demorar.', {}, 'Punção lombar disponível na unidade.'],
      ['nao_tenho', 'Não consigo', 'Trate e transfira. Ela será feita lá.', {}, 'Punção lombar não disponível na unidade.']], function (ctx) { return meningite(ctx) && !sim(ctx, 'convulsao') && !deficit(ctx) && !tem(ctx, 'anticoagulante'); }, false),
    pergunta('episodio_previo', 'Há mais de 6 meses você tem dores iguais a esta?', true, 'Dor que se repete há anos, sempre igual, quase nunca é grave. Dor nova é a que precisa de explicação.',
      ['Falta saber se esta veio diferente.', { enxaqueca: 2, tensional: 1, salvas: 1, hsa: -2, hipertensao_intracraniana: -1, arterite_temporal: -1 }, 'Refere episódios prévios semelhantes.'], ['Dor nova: as bandeiras de alarme pesam mais.', { enxaqueca: -1, abuso_analgesico: -1 }, 'Nega episódios prévios semelhantes.'],
      function (ctx) { return !febreQ(ctx) && !trauma(ctx) && !trovoada(ctx); }),
    pergunta('padrao_mudou', 'Desta vez está diferente das outras?', true, 'Mais forte, em outro lugar ou com sintoma novo. Quem tem enxaqueca também pode ter hemorragia.',
      ['O passado deixa de proteger. Trate como dor nova.', { hipertensao_intracraniana: 1, hsa: 1, enxaqueca: -1 }, 'Refere mudança do padrão habitual da cefaleia.'], ['A favor da dor de sempre.', { enxaqueca: 1, tensional: 1, hsa: -2, hipertensao_intracraniana: -1 }, 'Padrão semelhante ao habitual.'], function (ctx) { return sim(ctx, 'episodio_previo') && !trauma(ctx) && !febreQ(ctx); }, false),
    pergunta('parto_6sem', 'Teve parto nas últimas 6 semanas?', true, 'Pré-eclâmpsia e trombose podem começar depois do parto.',
      ['PA de 140 x 90 já conta.', { trombose_venosa: 2, pre_eclampsia: 1 }, 'Parto nas últimas 6 semanas.'], ['Um risco a menos.', {}, 'Nega parto recente.'],
      function (ctx) { return mulher(ctx) && !gestante(ctx) && !anos(ctx, 50) && !tem(ctx, 'puerperio') && !trauma(ctx) && !febreQ(ctx) && (!habitual(ctx) || acima(ctx, 'pas', 139) || acima(ctx, 'pad', 89)); }),
    pergunta('usa_estrogenio', 'Usa anticoncepcional ou hormônio com estrogênio?', true, 'O estrogênio favorece coágulo na veia do cérebro.',
      ['Trombose venosa sobe.', { trombose_venosa: 2 }, 'Uso de estrogênio.'], ['Um risco a menos.', {}, 'Nega uso de estrogênio.'],
      function (ctx) { return mulher(ctx) && !gestante(ctx) && lento(ctx) && !habitual(ctx) && !tem(ctx, 'estrogenio') && !febreQ(ctx) && !trauma(ctx); }),
    escolha('analgesico_dias', 'Quantos dias por mês toma remédio para dor?', true, 'Conte dias, não comprimidos. O remédio em excesso mantém a dor.', [
      ['menos_10', 'Menos de 10', 'Abuso de analgésico fica pouco provável.', { abuso_analgesico: -3 }, 'Uso de analgésico em menos de 10 dias por mês.'],
      ['10_ou_mais', '10 ou mais', 'O remédio pode ser a causa. O exame neurológico precisa estar normal.', { abuso_analgesico: 3 }, 'Uso de analgésico em 10 ou mais dias por mês.']],
      function (ctx) { return !febreQ(ctx) && !trauma(ctx) && (op(ctx, 'inicio', 'semanas') || (sim(ctx, 'episodio_previo') && (op(ctx, 'inicio', 'dias') || sim(ctx, 'padrao_mudou')))); }),
    pergunta('fumaca_gas', 'Ficou em lugar fechado com fumaça ou gás?', true, 'Aquecedor no banheiro, braseiro, gerador ou motor ligado. O gás não tem cheiro, e o oxímetro não avisa. Pergunte se mais alguém da casa está igual.',
      ['Oxigênio a 100% agora, mesmo com saturação normal.', { intoxicacao_co: 3, inespecifica: -3, tensional: -1 }, 'Exposição a fumaça ou gás em ambiente fechado.'], ['Intoxicação fica improvável.', { intoxicacao_co: -3 }, 'Nega exposição a fumaça ou gás.'],
      function (ctx) { return semDono(ctx) && !habitual(ctx) && !deficit(ctx) && respondida(ctx, 'episodio_previo') && !(sim(ctx, 'episodio_previo') && !respondida(ctx, 'padrao_mudou')) && !sinusite(ctx); }),
    // Febre sem sinal meníngeo
    pergunta('antibiotico_recente', 'Tomou antibiótico nos últimos dias?', true, 'Meia dose esconde a meningite: a febre e a nuca enganam.',
      ['Meningite parcialmente tratada é possível.', { meningite: 1 }, 'Uso recente de antimicrobiano.'], ['Um disfarce a menos.', {}, 'Nega uso recente de antimicrobiano.'],
      function (ctx) { return febreQ(ctx) && !meningite(ctx) && !trauma(ctx); }),
    pergunta('dor_retro_orbital_mialgia', 'Está com o corpo todo dolorido?', true, 'O vírus da dengue faz doer músculo e atrás dos olhos. Onde há dengue, febre com corpo moído já é suspeita.',
      ['Prova do laço e sinais de alarme. Sem anti-inflamatório.', { virose_dengue: 2 }, 'Refere mialgia difusa.'], ['Dengue desce. Procure outro foco da febre.', {}, 'Nega mialgia.'], function (ctx) { return febreQ(ctx) && !meningite(ctx); }),
    pergunta('tontura_levantar', 'Fica tonto ou desmaia ao levantar?', true, 'Na dengue, é o plasma saindo do vaso antes de a pressão deitada cair.',
      ['Sinal de alarme.', { virose_dengue: 1 }, 'Tontura ou síncope ao levantar.'], ['Um alarme a menos.', {}, 'Nega tontura ao levantar.'], dengue),
    pergunta('sangramento', 'Teve sangramento de gengiva, nariz ou outro?', true, 'Na dengue, o vaso vaza e a plaqueta cai. Sangramento de mucosa é sinal de alarme.',
      ['Não vai para casa hoje.', { virose_dengue: 1 }, 'Refere sangramento de mucosa.'], ['Um alarme a menos.', {}, 'Nega sangramentos.'], dengue),
    pergunta('dor_abdominal', 'Tem dor forte na barriga?', true, 'Na dengue, é plasma que vazou. Na gestante com pressão alta, é o fígado inchado.',
      ['Sinal de alarme. Fica e transfere.', { pre_eclampsia: 1 }, 'Refere dor abdominal intensa.'], ['Um alarme a menos.', {}, 'Nega dor abdominal intensa.'], function (ctx) { return dengue(ctx) || preEcl(ctx); }),
    // Como é a dor
    escolha('local', 'Onde dói mais?', true, 'O lugar aponta a estrutura: olho, seio da face, músculo da nuca ou o nervo de um lado.', [
      ['um_lado', 'De um lado', 'Enxaqueca é o mais comum. Se há dor no pescoço junto, pense na artéria.', { enxaqueca: 2, salvas: 1, disseccao_cervical: 1, arterite_temporal: 1, tensional: -1 }, 'Dor unilateral.'],
      ['dois_lados', 'Dos dois lados', 'Combina com tensional. A enxaqueca também pode ser assim.', { tensional: 2, salvas: -3 }, 'Dor bilateral.'],
      ['testa_face', 'Testa ou face', 'Olhe o nariz. Sem secreção, sinusite é pouco provável.', { sinusite: 1, tensional: 1, neuralgia: 1 }, 'Dor frontal e em face.'],
      ['nuca', 'Nuca', 'Músculo tenso é o comum. Dobre o pescoço no exame.', { tensional: 1, hsa: 1, disseccao_cervical: 1, neuralgia: 1 }, 'Dor em região occipital e cervical.'],
      ['olho', 'Em volta do olho', 'Olhe o olho antes de dar nome.', { salvas: 2, glaucoma_agudo: 2, enxaqueca: 1 }, 'Dor periorbitária.']],
      function (ctx) { return !trauma(ctx) && !trovoada(ctx) && !abuso(ctx) && !enxConhecida(ctx) && !(febreQ(ctx) && sim(ctx, 'dor_retro_orbital_mialgia')); }),
    pergunta('secrecao_nasal', 'O nariz está entupido e com secreção?', true, 'Sem nariz doente não há sinusite. Dor na testa sem secreção costuma ser enxaqueca ou tensional.',
      ['Sinusite sobe.', { sinusite: 3 }, 'Obstrução nasal com secreção.'], ['Sinusite quase sai.', { sinusite: -3 }, 'Nega obstrução nasal e secreção.'], function (ctx) { return !meningite(ctx) && !trauma(ctx) && (op(ctx, 'local', 'testa_face') || (febreQ(ctx) && nao(ctx, 'dor_retro_orbital_mialgia'))); }),
    pergunta('sinusite_10dias', 'Passou de 10 dias ou piorou depois de melhorar?', true, 'O vírus melhora em uma semana. Quando volta a piorar, a bactéria cresceu na secreção presa.',
      ['Antibiótico passa a fazer sentido.', { sinusite: 1 }, 'Sintomas nasais por mais de 10 dias ou piora após melhora inicial.'], ['É vírus: lavagem nasal e analgésico.', {}, 'Sintomas nasais há menos de 10 dias, sem piora após melhora inicial.'], sinusite, false),
    escolha('intensidade', 'No pior momento, quanto a dor atrapalhou?', true, 'O número engana. O que vale é o que ele deixou de fazer.', [
      ['leve', 'Pouco, trabalha', 'Comprimido resolve.', { tensional: 2, enxaqueca: -1, hsa: -1, salvas: -2 }, 'Dor de leve intensidade.'],
      ['moderada', 'Atrapalha, mas faz', 'Cabe tensional ou enxaqueca.', { tensional: 1, enxaqueca: 1 }, 'Dor de moderada intensidade.'],
      ['forte', 'Não consegue fazer nada', 'Se é nova, falta saber em quanto tempo chegou ao máximo.', { enxaqueca: 2, salvas: 1, hsa: 1, tensional: -2 }, 'Dor de forte intensidade, incapacitante.']], function (ctx) { return !trauma(ctx) && !trovoada(ctx) && !abuso(ctx) && !meningite(ctx); }),
    pergunta('pico_1h', 'Chegou ao máximo em menos de 1 hora?', true, 'A regra de Ottawa vale para dor que chega ao pico nesse prazo. Nem toda hemorragia é em um segundo.',
      ['Entra a regra de Ottawa. Um item positivo pede tomografia.', { hsa: 2 }, 'Pico da dor em menos de 1 hora.'], ['Hemorragia desce.', { hsa: -2 }, 'Dor com pico após mais de 1 hora.'], function (ctx) { return semDono(ctx) && op(ctx, 'inicio', 'horas') && forte(ctx) && !habitual(ctx) && respondida(ctx, 'episodio_previo'); }),
    pergunta('pior_da_vida', 'É a pior dor da vida?', false, 'Pesa pouco sozinha: muita gente responde sim. Junto de começo rápido, pesa muito.',
      ['Reveja o tempo até o pico.', { hsa: 2 }, 'Refere a pior cefaleia da vida.'], ['Hemorragia desce um pouco. Não afasta.', { hsa: -1 }, 'Não é a pior cefaleia da vida.'], function (ctx) { return trovoada(ctx) || (forte(ctx) && semDono(ctx) && !habitual(ctx)); }),
    pergunta('sincope', 'Desmaiou quando a dor começou?', true, 'O sangue sai com tanta força que a pressão do crânio iguala a da artéria, e o cérebro apaga.',
      ['Hemorragia até a tomografia.', { hsa: 3, inespecifica: -3, enxaqueca: -1 }, 'Síncope no início da cefaleia.'], ['Um item de Ottawa a menos.', {}, 'Nega síncope.'], function (ctx) { return !trauma(ctx) && (trovoada(ctx) || sim(ctx, 'pico_1h') || dengue(ctx) && malPerfundido(ctx)); }),
    pergunta('esforco_sexo', 'Começou no esforço, na tosse ou no sexo?', true, 'O esforço sobe a pressão na artéria e dentro do crânio. É quando o aneurisma rompe.',
      ['Primeira vez: imagem.', { hsa: 2 }, 'Início durante esforço.'], ['Um item de Ottawa a menos.', {}, 'Sem relação com esforço.'], function (ctx) { return !trauma(ctx) && (trovoada(ctx) || sim(ctx, 'pico_1h') || (forte(ctx) && semDono(ctx) && !habitual(ctx))); }),
    pergunta('dor_pescoco', 'Tem dor nova no pescoço?', true, 'Pode ser músculo, sangue irritando a meninge ou a artéria do pescoço rasgada.',
      ['Examine nuca, pupila, pálpebra e marcha.', { disseccao_cervical: 2, hsa: 1 }, 'Refere cervicalgia associada.'], ['Dissecção desce.', { disseccao_cervical: -2 }, 'Nega cervicalgia.'],
      function (ctx) { return !febreQ(ctx) && !habitual(ctx) && (trovoada(ctx) || sim(ctx, 'pico_1h') || op(ctx, 'local', 'nuca') || deficit(ctx) || alterado(ctx, 'pupilas') || op(ctx, 'local', 'um_lado')); }),
    pergunta('torcao_pescoco', 'Torceu ou manipulou o pescoço há poucas semanas?', true, 'Um movimento brusco estica a artéria contra a vértebra, e a parede rasga.',
      ['Com dor nova de um lado, a artéria precisa ser vista.', { disseccao_cervical: 2 }, 'Torção ou manipulação cervical recente.'], ['Dissecção desce, mas pode ser espontânea.', {}, 'Nega torção ou manipulação cervical recente.'], function (ctx) { return sim(ctx, 'dor_pescoco') && !trovoada(ctx); }, false),
    pergunta('luz_som', 'A luz ou o barulho incomoda?', true, 'Na enxaqueca, o cérebro amplifica todo estímulo. Meningite e hemorragia também fazem isso, com outros sinais.',
      ['Enxaqueca sobe.', { enxaqueca: 3, tensional: -2 }, 'Refere fotofobia ou fonofobia.'], ['Enxaqueca desce, tensional sobe.', { enxaqueca: -2, tensional: 2 }, 'Nega fotofobia e fonofobia.'], function (ctx) { return semDono(ctx) && !sinusite(ctx) && !deficit(ctx); }),
    pergunta('vomito', 'Vomitou?', true, 'O estômago para na enxaqueca, e o comprimido não é absorvido. Vômito também aparece quando a pressão do crânio sobe.',
      ['Trate pela veia. Se a dor é nova e progressiva, pense em pressão alta no crânio.', { enxaqueca: 1, hipertensao_intracraniana: 1, glaucoma_agudo: 1, tensional: -2 }, 'Refere vômitos.'], ['Dá para usar comprimido.', {}, 'Nega vômitos.'],
      function (ctx) { return !trauma(ctx) && !sinusite(ctx) && !(nao(ctx, 'luz_som') && !forte(ctx) && op(ctx, 'inicio', 'horas')) && !(tensional(ctx) && op(ctx, 'inicio', 'dias') && !riscoTvc(ctx)); }),
    pergunta('vomito_persistente', 'Vomita tudo o que toma?', true, 'Quem não segura líquido não se trata em casa. Na dengue, é sinal de alarme.',
      ['Hidratação na veia e observação.', { inespecifica: -2 }, 'Vômitos persistentes, sem tolerância oral.'], ['Aceita via oral.', {}, 'Tolera via oral.'], function (ctx) { return sim(ctx, 'vomito') && dengue(ctx); }),
    escolha('tipo', 'Como é a dor?', true, 'Lateja quando o vaso inflamado bate. Aperta quando é músculo. Dá choque quando é nervo.', [
      ['pulsatil', 'Lateja', 'Enxaqueca sobe.', { enxaqueca: 2, tensional: -1 }, 'Dor pulsátil.'],
      ['aperto', 'Aperta', 'Tensional sobe.', { tensional: 2, neuralgia: -2 }, 'Dor em aperto.'],
      ['pontada_choque', 'Choque de segundos', 'Nervo. Procure o ponto que dispara.', { neuralgia: 3, tensional: -1 }, 'Dor em choque, com duração de segundos.']], function (ctx) { return semDono(ctx) && !sinusite(ctx) && !deficit(ctx) && !enxaqueca(ctx) && !tensional(ctx); }),
    pergunta('aura', 'Viu luzes ou sentiu formigar antes da dor?', false, 'Uma onda lenta de atividade passa pelo cérebro. O sintoma caminha em minutos e some.',
      ['Enxaqueca com aura. Se usa pílula com estrogênio, converse sobre a troca.', { enxaqueca: 2 }, 'Aura precedendo a cefaleia.'], ['A maioria não tem aura.', {}, 'Nega aura.'], function (ctx) { return enxaqueca(ctx) || sim(ctx, 'luz_som'); }),
    pergunta('lacrimeja', 'O olho lacrimeja do lado da dor?', true, 'Lágrima, nariz e pálpebra do mesmo lado são o nervo automático disparando junto do trigêmeo.',
      ['Salvas sobe. Pergunte quanto dura.', { salvas: 3 }, 'Lacrimejamento ipsilateral à dor.'], ['Salvas desce.', { salvas: -3 }, 'Nega lacrimejamento.'], function (ctx) { return semDono(ctx) && (op(ctx, 'local', 'olho') || (op(ctx, 'local', 'um_lado') && forte(ctx) && nao(ctx, 'luz_som'))); }),
    pergunta('crise_curta', 'Cada crise dura menos de 3 horas?', true, 'A crise de salvas vai de 15 minutos a 3 horas e passa sozinha. A enxaqueca dura de 4 horas a 3 dias.',
      ['Combina com salvas.', { salvas: 2, enxaqueca: -1 }, 'Crises com duração inferior a 3 horas.'], ['Salvas desce. Olhe o olho de novo.', { salvas: -2, enxaqueca: 1 }, 'Crise com duração superior a 3 horas.'], function (ctx) { return sim(ctx, 'lacrimeja'); }, false),
    pergunta('olho_vermelho', 'O olho está vermelho?', true, 'Olho vermelho com visão turva e dor na testa é pressão alta dentro do olho até alguém medir.',
      ['Olhe a pupila e compare a dureza dos dois olhos.', { glaucoma_agudo: 3, salvas: 1 }, 'Olho vermelho.'], ['Glaucoma agudo quase sai.', { glaucoma_agudo: -3 }, 'Nega olho vermelho.'],
      function (ctx) { return !trauma(ctx) && !meningite(ctx) && (op(ctx, 'local', 'olho') || sim(ctx, 'visao_perda') || sim(ctx, 'lacrimeja') || (anos(ctx, 50) && sim(ctx, 'vomito')) || (tem(ctx, 'glaucoma') && !febreQ(ctx))); }),
    pergunta('piora_deitado', 'Piora deitado ou logo ao acordar?', true, 'Deitado, o sangue sai com mais dificuldade da cabeça e a pressão sobe. Quem dói só em pé tem o contrário: falta líquido.',
      ['Pressão alta no crânio ou coágulo na veia sobem.', { hipertensao_intracraniana: 3, trombose_venosa: 2, tensional: -1 }, 'Piora da dor em decúbito ou ao despertar.'], ['Pressão alta no crânio desce.', { hipertensao_intracraniana: -1 }, 'Sem piora em decúbito ou ao despertar.'],
      function (ctx) { return semDonoLento(ctx) && (op(ctx, 'inicio', 'semanas') || sim(ctx, 'padrao_mudou') || riscoTvc(ctx) || algumDe(ctx, ['cancer_ativo', 'hiv', 'imunossupressao']) || (op(ctx, 'inicio', 'dias') && (forte(ctx) || sim(ctx, 'vomito')))); }),
    pergunta('acorda_noite', 'A dor acorda você de madrugada?', true, 'De noite a pressão do crânio sobe um pouco. A crise de salvas também acorda, com hora marcada.',
      ['Peça imagem se é dor nova.', { hipertensao_intracraniana: 2, trombose_venosa: 1, salvas: 1 }, 'Dor que desperta do sono.'], ['Bom sinal.', {}, 'Não desperta do sono pela dor.'],
      function (ctx) { return semDonoLento(ctx) && (op(ctx, 'inicio', 'semanas') || riscoTvc(ctx) || algumDe(ctx, ['cancer_ativo', 'hiv', 'imunossupressao'])); }),
    pergunta('visao_dupla', 'Está vendo dobrado?', true, 'O nervo que vira o olho para fora é o mais comprido. Quando a pressão sobe, ele é o primeiro a falhar.',
      ['Imagem na referência.', { hipertensao_intracraniana: 3, trombose_venosa: 1, inespecifica: -3, tensional: -3 }, 'Refere diplopia.'], ['Bom sinal.', {}, 'Nega diplopia.'],
      function (ctx) { return !trauma(ctx) && !habitual(ctx) && !abuso(ctx) && (alterado(ctx, 'pupilas') || (lento(ctx) && (sim(ctx, 'piora_deitado') || sim(ctx, 'acorda_noite') || (sim(ctx, 'vomito') && !febreQ(ctx))))); }),
    pergunta('mandibula_couro', 'A mandíbula cansa ao mastigar?', true, 'Pergunte também se dói pentear o cabelo. O músculo e a pele ficam sem sangue quando a artéria inflama.',
      ['Arterite até afastar. Corticoide hoje.', { arterite_temporal: 3, tensional: -2, inespecifica: -3 }, 'Claudicação de mandíbula ou dor em couro cabeludo.'], ['Arterite desce, mas palpe a artéria.', { arterite_temporal: -1 }, 'Nega claudicação de mandíbula.'], function (ctx) { return anos(ctx, 50) && !trauma(ctx) && !habitual(ctx) && !trovoada(ctx) && !meningite(ctx); }),
    escolha('imagem_combinada', 'E a imagem do crânio?', true, 'Sem data marcada, a dor nova se perde.', [
      ['feita_normal', 'Feita, normal', 'Libera este ponto.', {}, 'Imagem de crânio realizada, sem alterações.'],
      ['marcada', 'Tem data marcada', 'Anote a data no papel.', {}, 'Imagem de crânio agendada com a referência.'],
      ['nao_feito', 'Ainda não', 'Fale com a referência antes da alta.', {}, 'Imagem de crânio ainda não combinada.']], function (ctx) { return (pedeImagem(ctx) || (salvas(ctx) && !habitual(ctx))) && (respondida(ctx, 'imagem_combinada') || (examinado(ctx, 'consciencia') && examinado(ctx, 'forca_face_fala') && examinado(ctx, 'rigidez_nuca'))); }, false),
    pergunta('triptano_nao_pode', 'Usa IMAO, ou tem doença grave do fígado, má circulação nas pernas ou enxaqueca que paralisa?', true, 'Qualquer um deles veta o triptano: ele aperta artéria e se acumula.',
      ['Sem triptano.', {}, 'Contraindicação a triptano referida.'], ['Uma trava a menos.', {}, 'Nega IMAO, hepatopatia grave, doença arterial periférica e enxaqueca hemiplégica.'], function (ctx) { return salvas(ctx) || (enxaqueca(ctx) && nao(ctx, 'dor_controlada')); }, false),
    pergunta('ergot_triptano_24h', 'Tomou triptano ou ergotamina em 24 horas?', true, 'Sumatriptana, naratriptana ou remédio com ergotamina. Os dois apertam a artéria, e juntos podem fechá-la.',
      ['Sem triptano agora.', {}, 'Uso de triptano ou ergotamina nas últimas 24 horas.'], ['Uma barreira a menos.', {}, 'Nega uso de triptano ou ergotamina nas últimas 24 horas.'], function (ctx) { return salvas(ctx) || (enxaqueca(ctx) && nao(ctx, 'dor_controlada')); }, false),
    pergunta('dor_controlada', 'A dor melhorou com o remédio daqui?', true, 'Melhorar libera a alta de quem não tem bandeira. Não afasta hemorragia: essa dor também cede.',
      ['Repita o exame neurológico e meça a pressão de novo.', {}, 'Melhora da dor após analgesia na unidade.'], ['Suba um degrau no remédio e reveja o diagnóstico.', { inespecifica: -2 }, 'Sem melhora da dor após analgesia na unidade.'],
      // Só depois de tratar: passo marcado, medida nova ou exame neurológico já feito.
      function (ctx) { return tratou(ctx) && (!graveFechado(ctx) || preEcl(ctx)); }, false)
  ];
  function semDonoLento(ctx) { return !trauma(ctx) && !trovoada(ctx) && !febreQ(ctx) && !sinusite(ctx) && !habitual(ctx) || (abuso(ctx) && op(ctx, 'inicio', 'semanas')); }
  (function () {
    var SEMPRE = ['febre', 'trauma', 'fraqueza_fala', 'janela_avc', 'confusao', 'glasgow_habitual', 'convulsao', 'alergia_betalactamico', 'visao_perda', 'olho_vermelho'];
    PERGUNTAS.forEach(function (x) { if (SEMPRE.indexOf(x.id) >= 0) { x.sempre = true; } });
    // Olho vermelho logo depois da visão: separa glaucoma de arterite antes do corticoide.
    var de = -1, para = -1, i, x;
    for (i = 0; i < PERGUNTAS.length; i++) { if (PERGUNTAS[i].id === 'olho_vermelho') { de = i; } if (PERGUNTAS[i].id === 'visao_perda') { para = i; } }
    x = PERGUNTAS.splice(de, 1)[0];
    PERGUNTAS.splice(para + 1, 0, x);
  }());

  // ---------- Exame ----------
  function manobra(id, sistema, nome, como, essencial, porque, n, a, se) {
    var m = { id: id, sistema: sistema, manobra: nome, como: como, essencial: essencial, porque: porque, normal: { soap: n[0], efeitos: n[1] || {} }, alterado: { texto: a[0], soap: a[1], efeitos: a[2] || {} } };
    if (se) { m.se = se; }
    return m;
  }
  var US = 'Ultrassom à beira do leito';
  var EXAME = [
    manobra('estado_geral', 'Geral', 'Estado geral', 'Olhe da porta: abatido, prostrado, pele fria?', true, 'Quem tem infecção grave parece doente antes de os números mudarem.',
      ['Bom estado geral.', {}], ['Se for só pela dor, trate e olhe de novo.', 'Estado geral comprometido.', { meningite: 1, inespecifica: -2 }]),
    manobra('consciencia', 'Neurológico', 'Alerta (alterado = sonolento ou confuso, e isso é novo)', 'Nome, dia, lugar e os meses de trás para a frente.', true, 'Sonolência em quem tem dor de cabeça é o cérebro sofrendo, não cansaço.',
      ['Alerta e orientado.', {}], ['Glicemia agora. Imagem ou antibiótico, conforme a febre.', 'Alteração nova do estado de alerta.', { meningite: 2, avc: 1, emergencia_hipertensiva: 1, enxaqueca: -3, tensional: -3, virose_dengue: -3, inespecifica: -3 }]),
    manobra('rigidez_nuca', 'Neurológico', 'Rigidez de nuca (alterado = o queixo não chega ao peito)', 'Deitado e relaxado, dobre o pescoço devagar. Artrose trava para todos os lados; meninge trava só para a frente.', true, 'Dobrar o pescoço estica a meninge. Nuca livre não afasta meningite, e na hemorragia a rigidez leva horas.',
      ['Sem rigidez de nuca.', { meningite: -1 }], ['Com febre: meningite. Sem febre: sangue.', 'Rigidez de nuca.', { meningite: 3, hsa: 3, tensional: -3, enxaqueca: -3, virose_dengue: -3, inespecifica: -3 }]),
    manobra('forca_face_fala', 'Neurológico', 'Força, face e fala', 'Sorria. Braços esticados por 10 segundos, olhos fechados. Repita uma frase. Alterado: um lado cai, a boca entorta ou a fala enrola.', true, 'São três testes de um minuto que pegam a maior parte dos AVC.',
      ['Força simétrica, sem paralisia facial ou alteração da fala.', { avc: -2 }], ['Hora em que estava bem, glicemia e transferência já.', 'Déficit motor, facial ou de fala ao exame.', { avc: 3, enxaqueca: -3, tensional: -3, inespecifica: -3 }]),
    manobra('pupilas', 'Neurológico', 'Pupilas e pálpebras (alterado = diferentes, sem reação ou pálpebra caída)', 'Luz em cada olho. Compare o tamanho no claro e no escuro. Pupila torta antiga não conta.', true, 'Pupila grande que não reage é nervo comprimido por aneurisma ou pressão. Pequena com pálpebra caída é artéria do pescoço. Média e fixa com olho vermelho é glaucoma.',
      ['Pupilas isocóricas e fotorreagentes, sem ptose.', { glaucoma_agudo: -1, disseccao_cervical: -1 }], ['Não vai para casa. O olho vermelho separa glaucoma do resto.', 'Alteração pupilar ou ptose.', { hsa: 1, disseccao_cervical: 2, glaucoma_agudo: 2, hipertensao_intracraniana: 1, tensional: -3, enxaqueca: -2, inespecifica: -3 }]),
    manobra('marcha_equilibrio', 'Neurológico', 'Marcha e equilíbrio', 'Peça para andar, virar e dar passos em linha. Dedo no nariz dos dois lados. Alterado: cai, abre a base ou erra o alvo.', true, 'O cerebelo não dá fraqueza. Se você não puser em pé, perde o AVC de trás.',
      ['Marcha normal, sem ataxia.', {}], ['Lesão de cerebelo ou artéria vertebral até a imagem. Se foi só tontura do remédio, repita.', 'Marcha atáxica ou incoordenação.', { avc: 2, disseccao_cervical: 1, hipertensao_intracraniana: 1, tensional: -3, inespecifica: -3 }]),
    manobra('movimento_olhos', 'Neurológico', 'Movimento dos olhos (alterado = um olho não acompanha)', 'Siga o dedo desenhando um H. Pergunte se vê dobrado em alguma posição.', true, 'A pressão alta no crânio trava o olho que deveria virar para fora.',
      ['Motilidade ocular preservada.', { hipertensao_intracraniana: -1 }], ['Imagem na referência.', 'Limitação da motilidade ocular.', { hipertensao_intracraniana: 3, trombose_venosa: 1, inespecifica: -3, tensional: -3 }],
      function (ctx) { return op(ctx, 'inicio', 'semanas') || olhoSintoma(ctx) || trovoada(ctx) || riscoTvc(ctx) || imuno(ctx) || tem(ctx, 'cancer_ativo') || sinusite(ctx); }),
    manobra('campo_visual', 'Neurológico', 'Campo visual (alterado = não vê seus dedos de um lado)', 'De frente, a um braço de distância. Mexa os dedos em cada canto. Ele olha para o seu nariz.', true, 'Quem perdeu meio campo não percebe: diz que esbarra nas coisas.',
      ['Campos visuais preservados à confrontação.', {}], ['Lesão atrás dos olhos: AVC ou massa.', 'Defeito de campo visual à confrontação.', { avc: 2, hipertensao_intracraniana: 2, inespecifica: -3 }], function (ctx) { return anos(ctx, 60) || op(ctx, 'inicio', 'semanas') || olhoSintoma(ctx) || deficit(ctx) || paAlta(ctx); }),
    manobra('petequias', 'Pele', 'Pontos roxos na pele (alterado = não somem ao apertar)', 'Tire a roupa. Olhe tronco, pernas, punho e dobra. Aperte com um copo.', true, 'A bactéria no sangue fura o vaso da pele. A mancha pode ser pequena e única no começo.',
      ['Sem petéquias ou púrpura.', { meningite: -1 }], ['Com mau estado geral, antibiótico agora. Em quem está bem, hemograma: pode ser dengue.', 'Lesões purpúricas que não desaparecem à vitropressão.', { meningite: 3, virose_dengue: 1 }], function (ctx) { return febreQ(ctx) || consciencia(ctx); }),
    manobra('prova_laco', 'Pele', 'Prova do laço (alterado = 20 pontos ou mais no quadrado)', 'Manguito entre a máxima e a mínima por 5 minutos. Conte no quadrado de 2,5 cm no antebraço. Técnica do Ministério da Saúde, não aberta nesta rodada.', true, 'O aperto mostra se o vaso está frágil. Positiva pede hemograma; negativa não afasta dengue.',
      ['Prova do laço negativa.', {}], ['Suspeita de dengue reforçada: hemograma hoje.', 'Prova do laço positiva.', { virose_dengue: 2 }], function (ctx) { return dengue(ctx) && !alterado(ctx, 'petequias'); }),
    manobra('arteria_temporal', 'Cabeça', 'Artéria temporal (alterado = dura, dolorida ou sem pulso)', 'Palpe à frente da orelha e suba pela têmpora. Compare os dois lados.', true, 'A parede inflamada engrossa. O pulso some quando ela fecha.',
      ['Artérias temporais com pulso presente, sem dor.', { arterite_temporal: -2 }], ['Corticoide hoje, sem esperar biópsia.', 'Artéria temporal espessada ou dolorosa.', { arterite_temporal: 3, tensional: -2, inespecifica: -3 }], function (ctx) { return anos(ctx, 50) && !trauma(ctx) && !habitual(ctx); }),
    manobra('olho_exame', 'Olhos', 'Olho (alterado = duro e vermelho, ou córnea opaca)', 'Pálpebra fechada: aperte de leve com os dois indicadores e compare os lados. Olhe pupila e brilho da córnea.', true, 'O olho com pressão alta fica duro como bolinha de gude. Você não tem tonômetro, mas tem o outro olho para comparar.',
      ['Olhos sem hiperemia, com tensão digital simétrica.', { glaucoma_agudo: -3 }], ['Glaucoma até medir. Oftalmologia hoje.', 'Olho com hiperemia e aumento da tensão à palpação digital.', { glaucoma_agudo: 3, salvas: -1, inespecifica: -3 }], function (ctx) { return op(ctx, 'local', 'olho') || sim(ctx, 'olho_vermelho') || sim(ctx, 'visao_perda') || sinusite(ctx); }),
    manobra('seios_face', 'Face', 'Seios da face (alterado = dor ao bater de leve)', 'Bata com o dedo na testa e na maçã do rosto. Peça para abaixar a cabeça. Olhe secreção atrás da úvula.', false, 'Ajuda pouco sozinho. Vale junto da secreção.',
      ['Sem dor à percussão dos seios da face.', { sinusite: -1 }], ['Combina com sinusite, se há secreção.', 'Dor à percussão dos seios da face.', { sinusite: 2 }], function (ctx) { return op(ctx, 'local', 'testa_face') || sim(ctx, 'secrecao_nasal'); }),
    manobra('musculatura_cervical', 'Pescoço', 'Músculos da nuca e do trapézio (alterado = tensos e doloridos)', 'Aperte da base do crânio aos ombros. A dor que ele reconhece conta.', false, 'O músculo contraído mantém o sinal da dor.',
      ['Musculatura cervical sem contratura.', {}], ['A favor de tensional. Não afasta o resto.', 'Contratura da musculatura cervical.', { tensional: 2 }], function (ctx) { return !febreQ(ctx) && (op(ctx, 'local', 'nuca') || op(ctx, 'local', 'dois_lados')); }),
    manobra('couro_cabeludo', 'Cabeça', 'Crânio (alterado = afundamento ou sinal de fratura)', 'Palpe tudo com luva. Roxo atrás da orelha ou em volta dos dois olhos, sangue ou água no ouvido ou nariz. Galo simples é normal aqui.', true, 'A base do crânio não se palpa. Ela avisa pelo roxo e pelo líquido que escorre.',
      ['Sem afundamento craniano ou sinais de fratura de base.', { trauma_craniano: -1 }], ['Tomografia na referência. Não passe nada pelo nariz.', 'Sinais de fratura de crânio.', { trauma_craniano: 3 }], trauma),
    manobra('reflexo_patelar', 'Neurológico', 'Reflexo do joelho (alterado = não responde)', 'Perna solta. Bata abaixo da patela, dos dois lados.', true, 'O magnésio apaga o reflexo antes de parar a respiração. É o seu alarme.',
      ['Reflexo patelar presente.', {}], ['Não aplicar magnésio.', 'Reflexo patelar abolido.', {}], preEcl),
    manobra('perfusao', 'Circulatório', 'Enchimento capilar', 'Aperte a polpa do dedo por 10 segundos e solte. Acima de 3 segundos é alterado.', true, 'O corpo tira sangue da pele antes de a pressão cair.',
      ['Enchimento capilar de até 3 segundos.', {}], ['Infecção ou dengue com má perfusão: capítulo de hipotensão.', 'Enchimento capilar acima de 3 segundos.', { meningite: 1, inespecifica: -3 }], function (ctx) { return febreQ(ctx) || abaixo(ctx, 'pas', 100) || acima(ctx, 'fc', 110); }),
    manobra('us_nervo_optico', US, 'Nervo óptico (alterado = bainha de 5,6 mm ou mais)', 'Linear sobre a pálpebra fechada, com muito gel e sem apertar. Meça a largura 3 mm atrás do globo, nos dois olhos. Não faça se há trauma no olho. Corte trazido do app antigo, não confirmado.', false, 'O nervo é revestido pela mesma meninge do cérebro. Se a pressão sobe, a capa estufa. Substitui em parte o fundo de olho.',
      ['Bainha do nervo óptico sem alargamento ao ultrassom.', { hipertensao_intracraniana: -1 }], ['Sugere pressão alta no crânio: imagem. Normal não libera ninguém.', 'Bainha do nervo óptico alargada ao ultrassom.', { hipertensao_intracraniana: 3, trombose_venosa: 2, inespecifica: -3 }])
  ];
  function olhoSintoma(ctx) { return sim(ctx, 'visao_dupla') || sim(ctx, 'visao_perda'); }

  // ---------- Sinais vitais e regras ----------
  function sinais(ctx) {
    var L = [];
    function s(id, nivel, texto, porque, efeitos) { L.push({ id: id, nivel: nivel, texto: texto, porque: porque, efeitos: efeitos || {} }); }
    var pas = sv(ctx, 'pas'), pad = sv(ctx, 'pad'), fc = sv(ctx, 'fc'), tax = sv(ctx, 'tax'), spo2 = sv(ctx, 'spo2'), hgt = sv(ctx, 'hgt'), gl = sv(ctx, 'glasgow'), pa = (pas === null ? '?' : pas) + ' x ' + (pad === null ? '?' : pad) + ' mmHg';
    if (preEcl(ctx)) { s('pre_eclampsia', 'grave', 'PA ' + pa + ' na gestação ou no pós-parto, com cefaleia.', 'Aqui o corte é 140 x 90. Não atribua à dor.', { pre_eclampsia: 3, inespecifica: -3, tensional: -3 }); }
    else if (hipertensiva(ctx)) { s('pa_emergencia', 'grave', 'PA ' + pa + ' com sinal do cérebro.', 'Pressão alta com confusão, convulsão ou perda de visão é emergência.', { emergencia_hipertensiva: 3 }); }
    else if (paAlta(ctx)) { s('pa_alta', 'atencao', 'PA ' + pa + '.', 'A dor sobe a pressão. Com exame neurológico normal, trate a dor e meça de novo. Baixar rápido faz mais mal que bem.', {}); }
    if (hipotenso(ctx)) { s('hipotensao', 'grave', 'PAS ' + pas + ' mmHg.', 'Dor de cabeça sobe a pressão. Baixa é infecção grave, desidratação ou dengue. Capítulo de hipotensão.', { meningite: 1, inespecifica: -3 }); }
    if (fc !== null && fc < 50 && acima(ctx, 'pas', 159)) { s('cushing', 'grave', 'PAS ' + pas + ' com FC ' + fc + '.', 'Pressão alta com pulso lento pode ser o cérebro espremido pedindo sangue. Se usa betabloqueador, o pulso conta menos.', { hipertensao_intracraniana: 2, hsa: 1 }); }
    else if (fc !== null && fc < 50) { s('fc_baixa', 'atencao', 'FC ' + fc + ' bpm.', 'Remédio, atleta ou bloqueio. Com sonolência, pense no crânio.', {}); }
    if (fc !== null && fc > 110) { s('fc_alta', 'atencao', 'FC ' + fc + ' bpm.', 'Dor e febre aceleram. Trate e meça de novo.', {}); }
    if (tax !== null && tax >= 37.8) { s('febre_medida', 'atencao', 'Tax ' + br(tax, 1) + ' °C.', 'Dobre o pescoço, olhe a pele e converse com ele. Sinusite também dá febre.', { meningite: 2, virose_dengue: 2, enxaqueca: -2, tensional: -2 }); }
    if (tax !== null && tax < 37.8 && (anos(ctx, 65) || imuno(ctx))) { s('febre_mascarada', 'info', 'Sem febre agora, mas ela pode faltar neste paciente.', 'Idade, corticoide e antitérmico escondem a febre.', {}); }
    if (gl !== null && gl < 15 && !sim(ctx, 'glasgow_habitual')) { s('glasgow', 'grave', 'Glasgow ' + gl + '.', 'Dor primária não rebaixa. Glicemia agora.', { inespecifica: -3, tensional: -3, enxaqueca: -2 }); }
    if (spo2 !== null && spo2 >= 94 && co(ctx)) { s('spo2_falsa', 'grave', 'SpO2 ' + spo2 + '% depois de fumaça ou gás: não vale.', 'O oxímetro confunde monóxido com oxigênio.', {}); }
    else if (spo2 !== null && spo2 < 94) { s('spo2_baixa', 'atencao', 'SpO2 ' + spo2 + '%.', 'Falta de oxigênio dá dor de cabeça. Abra o capítulo de dispneia.', { inespecifica: -3 }); }
    if (hgt !== null && hgt < 70) { s('hgt_baixo', 'grave', 'Glicemia ' + hgt + ' mg/dL.', 'Corrija antes de seguir. Imita AVC e confusão.', {}); }
    if (hgt === null && (deficit(ctx) || consciencia(ctx) || tem(ctx, 'diabetes'))) { s('hgt_falta', 'atencao', 'Falta a glicemia.', 'Uma gota de sangue separa hipoglicemia de AVC.', {}); }
    if (respondida(ctx, 'inicio') && !trauma(ctx)) {
      var b = snnoop(ctx);
      s('formal_snnoop', 'info', b.length ? 'SNNOOP10: ' + b.join('; ') + '.' : 'SNNOOP10: nenhuma bandeira até aqui.', b.length ? 'Cada bandeira é um motivo para procurar uma causa por trás da dor. Uma só nem sempre é ambulância.' : 'Sem bandeira e com exame normal, a dor é quase sempre primária.', {});
    }
    if (ottawaCabe(ctx)) {
      var o = ottawa(ctx);
      s('formal_ottawa_info', 'info', o.length ? 'Regra de Ottawa positiva: ' + o.join('; ') + '.' : 'Regra de Ottawa: nenhum item até aqui.', 'Vale para quem está alerta, com dor que chega ao pico em até 1 hora. Um item já pede tomografia. Seis negativos afastam hemorragia.', {});
    }
    if (trauma(ctx)) {
      var t = tcItens(ctx);
      s('formal_tc_info', 'info', t.length ? 'Tomografia indicada: ' + t.join('; ') + '.' : 'Regra canadense: nenhum item até aqui.', 'A regra vale para Glasgow de 13 a 15, com desmaio, amnésia ou desorientação. Anticoagulante, convulsão e déficit ficam fora dela: imagem direta.', {});
    }
    return L;
  }

  // ---------- Critérios ----------
  function criterio(id, hipotese, titulo, quando, explicacao, fonte) {
    return { id: id, hipotese: hipotese, titulo: titulo, quando: quando, explicacao: typeof explicacao === 'function' ? explicacao : fixa(explicacao), fonte: fonte };
  }
  // Na ordem: o primeiro grave da lista lidera.
  var CRITERIOS = [
    criterio('meningite_app', 'meningite', 'Cefaleia com febre e mais um sinal: nuca, confusão, convulsão, déficit ou púrpura (regra do app)', meningite,
      function (ctx) { return (alterado(ctx, 'rigidez_nuca') ? 'Nuca rígida.' : 'A nuca livre não afasta: quase todos têm ao menos dois entre febre, dor, rigidez e confusão, não os quatro.') + ' Corticoide e antibiótico agora, sem esperar tomografia nem punção.' + (deficit(ctx) ? ' Com déficit, pense também em encefalite e abscesso.' : ''); }, 'einstein_mening'),
    criterio('pre_eclampsia_app', 'pre_eclampsia', 'Gestante de 20 semanas ou mais, ou pós-parto, com PA de 140 x 90 ou mais e cefaleia', preEcl,
      function (ctx) { return (sim(ctx, 'convulsao') ? 'Convulsionou: eclâmpsia.' : 'Pré-eclâmpsia até prova em contrário.') + (iminente(ctx) ? ' Há sinal de gravidade: sulfato de magnésio.' : ' A dor de cabeça que não cede com paracetamol é sinal de gravidade.') + ' Ausência de proteína na urina não afasta.'; }, 'hcuftm_gest'),
    criterio('formal_ottawa', 'hsa', 'Regra de Ottawa positiva', function (ctx) { return hsa(ctx) && ottawa(ctx).length > 0; },
      function (ctx) { return 'Item presente: ' + ottawa(ctx).join('; ') + '. Tomografia na referência, o quanto antes: até 6 horas do começo ela pega quase todas. Ter melhorado com analgésico não muda isso.'; }, 'aha_hsa'),
    criterio('hsa_app', 'hsa', 'Trovoada, nuca rígida sem febre ou desmaio com dor forte (regra do app)', function (ctx) { return hsa(ctx) && !ottawa(ctx).length; },
      'Sangue na meninge até a tomografia. A regra de Ottawa não se aplica, mas o quadro basta.', 'aha_hsa'),
    criterio('avc_app', 'avc', 'Cefaleia com déficit neurológico agudo', avc,
      function (ctx) { return 'Isquêmico ou hemorrágico: só a tomografia separa. ' + (op(ctx, 'janela_avc', 'ate_4h30') ? 'Está dentro do tempo de trombólise: ligue agora.' : 'Descubra a última hora em que estava bem.') + (abaixo(ctx, 'hgt', 70) ? ' Glicemia baixa: corrija e examine de novo.' : ''); }, 'raciocinio'),
    criterio('trombose_app', 'trombose_venosa', 'Dor nova que cresce em dias, com risco de trombose e sinal de pressão no crânio (regra do app)', tvc,
      'Coágulo na veia do cérebro. Precisa de tomografia ou ressonância com estudo das veias. A tomografia simples pode vir normal: diga a suspeita ao pedir a vaga.', 'raciocinio'),
    criterio('disseccao_app', 'disseccao_cervical', 'Dor nova no pescoço com pupila, pálpebra ou exame neurológico alterado (regra do app)', disseccao,
      'A artéria do pescoço pode ter rasgado. O AVC costuma vir em dias: o tratamento é para evitar isso. Angiotomografia de crânio e pescoço.', 'raciocinio'),
    criterio('hipertensiva_app', 'emergencia_hipertensiva', 'PAS de 180 ou PAD de 120 ou mais, com confusão, convulsão ou perda de visão', hipertensiva,
      'O cérebro está inchando pela pressão. Baixar aos poucos, com monitor. Hemorragia e trombose venosa fazem igual: precisa de imagem.', 'raciocinio'),
    criterio('arterite_app', 'arterite_temporal', '50 anos ou mais, com mandíbula, artéria temporal ou visão alterada (regra do app)', arterite,
      function (ctx) { return sim(ctx, 'visao_perda') ? 'A visão já sofreu. O outro olho pode ir em dias: corticoide em dose alta agora e oftalmologia hoje.' : 'Corticoide hoje, sem esperar biópsia: ela continua positiva por semanas.'; }, 'bsr2020'),
    criterio('glaucoma_app', 'glaucoma_agudo', 'Olho vermelho com visão turva, pupila alterada ou olho duro (regra do app)', glaucoma,
      'Pressão alta dentro do olho até alguém medir. O nervo óptico sofre em horas.', 'raciocinio'),
    criterio('co_app', 'intoxicacao_co', 'Exposição a fumaça ou gás em lugar fechado', co,
      'Saturação normal não afasta. Oxigênio a 100% até dosar carboxi-hemoglobina na referência.', 'raciocinio'),
    criterio('hic_app', 'hipertensao_intracraniana', 'Dor progressiva com sinal de pressão no crânio (regra do app)', hic,
      function (ctx) { return 'Algo ocupa espaço ou bloqueia o líquido. Precisa de imagem com contraste.' + (algumDe(ctx, ['hiv', 'imunossupressao']) ? ' Com defesa baixa: toxoplasma, criptococo e abscesso.' : '') + ' Sem punção lombar antes da imagem.'; }, 'snnoop'),
    criterio('formal_tc_canadense', 'trauma_craniano', 'Trauma com indicação de tomografia', traumaGrave,
      function (ctx) { return 'Motivo: ' + tcItens(ctx).join('; ') + '. Tomografia na referência.'; }, 'canadense'),
    criterio('trauma_leve_app', 'trauma_craniano', 'Trauma craniano sem indicação de tomografia até aqui', function (ctx) { return trauma(ctx) && !traumaGrave(ctx); },
      'Nenhum item da regra. Com exame normal e alguém para olhar por 24 horas, vai para casa.', 'canadense'),
    criterio('salvas_app', 'salvas', 'Dor de um lado com lacrimejamento, em crises de menos de 3 horas', salvas,
      function (ctx) { return 'Combina com salvas.' + (habitual(ctx) ? '' : ' Primeira crise: precisa de imagem, porque dissecção e tumor de hipófise imitam.'); }, 'raciocinio'),
    criterio('enxaqueca_app', 'enxaqueca', 'Critérios de enxaqueca, sem bandeira de alarme', enxaqueca,
      function (ctx) { return (enxConhecida(ctx) ? 'A dor de sempre, em quem já tem o diagnóstico.' : 'Náusea ou incômodo com luz, e a dor tem o jeito da enxaqueca.') + (op(ctx, 'inicio', 'dias') ? ' Mais de 72 horas é estado enxaquecoso: some dexametasona.' : '') + ' Tomografia não ajuda se o exame é normal.'; }, 'consenso_enx'),
    criterio('virose_app', 'virose_dengue', 'Cefaleia com febre, nuca livre e consciência normal', virose,
      function (ctx) { var a = dengueAlarme(ctx); return a.length ? 'Suspeita de dengue com sinal de alarme: ' + a.join('; ') + '. Hidratação e internação.' : dengue(ctx) ? 'Suspeita de dengue, sem alarme até aqui. Sem anti-inflamatório.' + (dengueB(ctx) ? ' Hemograma hoje, antes de decidir a alta.' : '') : 'Provável virose. A meningite pode estar no começo: explique o retorno.'; }, 'ms_dengue'),
    criterio('abuso_app', 'abuso_analgesico', 'Analgésico em 10 dias ou mais por mês, com dor frequente', function (ctx) { return abuso(ctx) && !graveFechado(ctx); },
      'O remédio mantém a dor. O tratamento é parar, com um plano e retorno marcado.', 'snnoop'),
    criterio('sinusite_app', 'sinusite', 'Secreção no nariz com dor na face', function (ctx) { return sinusite(ctx) && !graveFechado(ctx); },
      function (ctx) { return sinusiteBact(ctx) ? 'Passou de 10 dias ou piorou de novo: provável bactéria.' : 'É vírus até aqui. Antibiótico não encurta.'; }, 'raciocinio'),
    criterio('neuralgia_app', 'neuralgia', 'Choque de segundos na face ou na nuca', neuralgia,
      'Dor de nervo. Se a face está dormente ou ele tem menos de 40 anos, precisa de ressonância.', 'raciocinio'),
    criterio('tensional_app', 'tensional', 'Critérios de cefaleia tensional, sem bandeira de alarme', tensional,
      function (ctx) { return 'Sem náusea, sem incômodo com luz e sem alarme.' + (paAlta(ctx) ? ' A pressão alta é efeito da dor até prova em contrário: trate e meça de novo.' : '') + (anos(ctx, 50) && !habitual(ctx) ? ' Dor nova depois dos 50: peça VHS e PCR.' : ''); }, 'raciocinio'),
    criterio('inespecifica_app', 'inespecifica', 'Tudo respondido e examinado, sem sinal de alarme (regra do app)',
      function (ctx) {
        return !faltaParaAlta(ctx, 'inespecifica').length && !barreirasAlta(ctx, 'inespecifica').length && !REDFLAGS.some(function (f) { return f.quando(ctx); }) &&
          !CRITERIOS.some(function (k) { return k.id !== 'inespecifica_app' && k.quando(ctx); });
      }, 'O que mata ou cega ficou longe. O nome da dor aparece na consulta.', 'raciocinio')
  ];

  // ---------- Red flags ----------
  // duvida: true = ponto em aberto; some quando é respondido e segura a alta, sem mandar transferir.
  function flag(id, quando, texto, acao, fonte, duvida) { return { id: id, quando: quando, texto: texto, acao: acao, fonte: fonte, duvida: !!duvida }; }
  function semCausa(ctx) { return !graveFechado(ctx); }
  var REDFLAGS = [
    flag('rf_meningite', meningite, 'Meningite ou encefalite.', 'Dexametasona e ceftriaxona agora, sem esperar exame. Máscara, notificação e transferência.', 'einstein_mening'),
    flag('rf_sepse', function (ctx) { return febreQ(ctx) && malPerfundido(ctx); }, 'Febre com má perfusão.', 'Antibiótico na primeira hora, volume e capítulo de hipotensão. Pense também em dengue grave.', 'raciocinio'),
    flag('rf_perfusao', function (ctx) { return malPerfundido(ctx) && !febreQ(ctx); }, 'Pressão baixa ou enchimento lento.', 'Dor de cabeça não baixa a pressão. Monitor, acesso e capítulo de hipotensão.', 'raciocinio'),
    flag('rf_hsa', hsa, 'Suspeita de hemorragia subaracnóidea.', 'Repouso, analgesia sem anti-inflamatório, sem AAS, e tomografia na referência agora.', 'aha_hsa'),
    flag('rf_avc', avc, 'Déficit neurológico agudo.', 'Glicemia, hora da última vez bem e transferência já. Sem AAS antes da imagem.', 'raciocinio'),
    flag('rf_pre_eclampsia', preEcl, 'Pré-eclâmpsia provável.', 'Obstetrícia agora. Magnésio se há sinal de gravidade; anti-hipertensivo se 160 x 110 ou mais.', 'hcuftm_gest'),
    flag('rf_hipertensiva', hipertensiva, 'Pressão muito alta com sofrimento do cérebro.', 'Monitor, acesso e transferência. Baixar aos poucos, sem remédio sublingual.', 'raciocinio'),
    flag('rf_tvc', tvc, 'Suspeita de trombose venosa cerebral.', 'Transferir para imagem das veias. Anticoagulação é decidida lá.', 'raciocinio'),
    flag('rf_disseccao', disseccao, 'Suspeita de dissecção de artéria do pescoço.', 'Não mexer no pescoço. Angiotomografia na referência.', 'raciocinio'),
    flag('rf_arterite', arterite, 'Suspeita de arterite temporal.', 'Corticoide agora. Perda de visão: dose alta e oftalmologia hoje.', 'bsr2020'),
    flag('rf_glaucoma', glaucoma, 'Suspeita de glaucoma agudo.', 'Oftalmologia hoje. Olho em repouso, sem dilatar a pupila.', 'raciocinio'),
    flag('rf_co', co, 'Exposição a monóxido de carbono.', 'Oxigênio a 100% com reservatório. Avise de outras vítimas no local.', 'raciocinio'),
    flag('rf_hic', hic, 'Sinal de pressão alta no crânio.', 'Cabeceira a 30 graus, sem punção e transferência para imagem.', 'snnoop'),
    flag('rf_trauma', traumaGrave, 'Trauma com indicação de tomografia.', 'Transferir. Glasgow e pupilas de hora em hora até sair.', 'canadense'),
    flag('rf_consciencia', function (ctx) { return consciencia(ctx) && semCausa(ctx); }, 'Consciência alterada com dor de cabeça.', 'Glicemia, monitor e tomografia na referência.', 'snnoop'),
    flag('rf_convulsao', function (ctx) { return sim(ctx, 'convulsao') && semCausa(ctx); }, 'Convulsão com dor de cabeça.', 'Glicemia e imagem. Em epiléptico com a crise de sempre, a decisão é sua.', 'snnoop'),
    flag('rf_pupila', function (ctx) { return alterado(ctx, 'pupilas') && semCausa(ctx) && !salvasConhecida(ctx); }, 'Pupila ou pálpebra alterada.', 'Aneurisma, dissecção ou pressão no crânio até a angiotomografia.', 'raciocinio'),
    flag('rf_visao', function (ctx) { return sim(ctx, 'visao_perda') && semCausa(ctx); }, 'Perda de visão sem causa definida.', 'Oftalmologia ou neurologia hoje.', 'raciocinio'),
    flag('rf_dengue', function (ctx) { return dengueAlarme(ctx).length > 0; }, 'Suspeita de dengue com sinal de alarme.', 'Hidratação na veia pelo protocolo do Ministério, hemograma e internação. Sem anti-inflamatório nem AAS.', 'ms_dengue'),
    flag('rf_sinusite', function (ctx) { return sinusite(ctx) && (alterado(ctx, 'olho_exame') || olhoTorto(ctx) || sim(ctx, 'olho_vermelho')); }, 'Sinusite com o olho envolvido.', 'A infecção pode ter passado para a órbita. Antibiótico na veia e imagem hoje.', 'raciocinio'),
    // Pontos em aberto
    flag('rf_hipoglicemia', function (ctx) { return abaixo(ctx, 'hgt', 70); }, 'Glicemia baixa.', 'Corrigir e examinar de novo antes de concluir.', 'raciocinio', true),
    flag('rf_imagem', function (ctx) { return pedeImagem(ctx) && !imagemResolvida(ctx); }, 'Dor nova com uma bandeira de alarme.', 'Não é ambulância se o exame é normal. Combine tomografia com a referência antes da alta.', 'snnoop', true),
    flag('rf_meningite_aberta', function (ctx) {
      if (!febreQ(ctx) || meningite(ctx) || trauma(ctx)) { return false; }
      if (imuno(ctx)) { return true; }
      var reviu = medidas(ctx).length > 0 && sim(ctx, 'dor_controlada') && normal(ctx, 'rigidez_nuca') && normal(ctx, 'consciencia');
      return !reviu && (sim(ctx, 'antibiotico_recente') || (!dengue(ctx) && (forte(ctx) || anos(ctx, 65))));
    }, 'Febre com dor forte, idade, defesa baixa ou antibiótico recente: meningite ainda possível.', 'Observe algumas horas e repita nuca, pele e consciência. Na dúvida, transfira para punção.', 'raciocinio', true),
    flag('rf_petequias', function (ctx) { return alterado(ctx, 'petequias') && !meningite(ctx); }, 'Pontos roxos na pele.', 'Hemograma e plaquetas hoje. Se piorar o estado geral, trate como meningococo.', 'raciocinio', true),
    flag('rf_tvc_aberta', function (ctx) { return riscoTvc(ctx) && semCausa(ctx) && !habitual(ctx) && lento(ctx) && !febreQ(ctx) && !sinusite(ctx) && (forte(ctx) || sim(ctx, 'vomito')); }, 'Dor nova e forte há dias em quem tem risco de trombose.', 'Trombose venosa ainda não afastada. Discuta a imagem com a referência.', 'raciocinio', true),
    flag('rf_disseccao_aberta', function (ctx) { return semCausa(ctx) && sim(ctx, 'dor_pescoco') && sim(ctx, 'torcao_pescoco') && !habitual(ctx) && (op(ctx, 'local', 'um_lado') || forte(ctx)); }, 'Dor nova de um lado depois de torcer o pescoço.', 'Dissecção ainda não afastada. Discuta a angiotomografia com a referência.', 'raciocinio', true),
    flag('rf_salvas_nova', function (ctx) { return salvas(ctx) && !habitual(ctx) && !imagemResolvida(ctx); }, 'Primeira crise com jeito de salvas.', 'Precisa de imagem: dissecção e lesão perto da hipófise imitam.', 'snnoop', true),
    flag('rf_gestante', function (ctx) { return (gestante(ctx) || puerpera(ctx)) && semCausa(ctx) && !habitual(ctx) && !febreQ(ctx) && !sinusite(ctx) && !trauma(ctx) &&
      !(gestante(ctx) && !puerpera(ctx) && medidas(ctx).length > 0 && sv(ctx, 'pas') !== null && sv(ctx, 'pad') !== null && sim(ctx, 'dor_controlada') && ![ctx].concat(medidas(ctx)).some(function (m) { return acima(m, 'pas', 139) || acima(m, 'pad', 89); })); }, 'Dor nova na gestação ou no pós-parto.', 'Meça a pressão duas vezes, com 15 minutos de intervalo, e fale com a obstetrícia. Pior sentada depois da raqui: cefaleia pós-punção.', 'snnoop', true),
    flag('rf_gest_trauma', function (ctx) { return gestante(ctx) && trauma(ctx) && !traumaGrave(ctx); }, 'Gestante com trauma.', 'Fale com a obstetrícia: a barriga também precisa ser avaliada.', 'raciocinio', true)
  ];

  // ---------- Remédios da unidade ----------
  function passo(ordem, id, texto, curta, dose, porque, fonte, se) {
    var p = { ordem: ordem, id: id, texto: texto, dose: dose ? (typeof dose === 'function' ? dose : fixa(dose)) : fixa(null), porque: porque, fonte: fonte, conferir: true };
    if (curta) { p.doseCurta = typeof curta === 'function' ? curta : fixa(curta); }
    if (se) { p.se = se; }
    return p;
  }
  function alergia(ctx) { return tem(ctx, 'alergia_conhecida') ? ' Alergia marcada: conferir o nome antes.' : ''; }
  function vomita(ctx) { return sim(ctx, 'vomito') || sim(ctx, 'vomito_persistente'); }
  function podeOral(ctx) { return !vomita(ctx) && !consciencia(ctx) && !avc(ctx); }

  function podeDipirona(ctx) { return !gestante(ctx) && !amamenta(ctx) && !abaixo(ctx, 'pas', 100) && !malPerfundido(ctx) && !tem(ctx, 'alergia_aas'); }
  function analgesia(ordem) {
    return [
      passo(ordem, 'dipirona', 'Dipirona para a dor.', 'Dipirona 1 g', function (ctx) {
        return (vomita(ctx) ? 'Dipirona 1 g (2 mL de 500 mg/mL) EV lenta, no máximo 1 mL por minuto.' : 'Dipirona 1 g por boca, ou 1 g EV lenta (no máximo 1 mL por minuto).') + ' Até 4 vezes ao dia. O consenso brasileiro aceita 1 a 2 g por dose na enxaqueca.' + alergia(ctx);
      }, 'Corta o sinal da dor sem agredir estômago nem rim, e não atrapalha a plaqueta de forma importante. Se correr rápido, baixa a pressão.', 'consenso_enx', podeDipirona),
      passo(ordem, 'paracetamol', 'Paracetamol, no lugar da dipirona.', 'Paracetamol 1 g por boca', function (ctx) {
        return 'Paracetamol 750 mg a 1 g por boca; máximo de 4 g por dia. Doença do fígado ou muito álcool: usar menos (limite não confirmado).' + (podeOral(ctx) ? '' : ' Ele não está em condição de engolir: esperar ou combinar outra via com a referência.') + alergia(ctx);
      }, 'É a escolha na gestação, na amamentação, na pressão baixa e na alergia a anti-inflamatório.', 'consenso_enx', function (ctx) { return !podeDipirona(ctx); })
    ];
  }
  function semAine(ctx) {
    var L = [];
    [['drc', 'doença renal'], ['ulcera_previa', 'úlcera'], ['anticoagulante', 'anticoagulante'], ['antiagregante', 'AAS ou clopidogrel'], ['cardiopatia', 'doença do coração'], ['avc_previo', 'AVC prévio'], ['asma', 'asma'], ['alergia_aas', 'alergia a anti-inflamatório'], ['corticoide_cronico', 'corticoide']]
      .forEach(function (x) { if (tem(ctx, x[0])) { L.push(x[1]); } });
    if (gestante(ctx)) { L.push('gestação'); }
    if (anos(ctx, 65)) { L.push('65 anos ou mais'); }
    if (sv(ctx, 'pas') === null) { L.push('falta medir a pressão'); }
    if (!anos(ctx, 0)) { L.push('falta a idade'); }
    if (febreQ(ctx)) { L.push('febre: dengue não afastada'); }
    if (paAlta(ctx)) { L.push('pressão muito alta'); }
    if (malPerfundido(ctx)) { L.push('má perfusão'); }
    if (pedeImagem(ctx) || sim(ctx, 'convulsao') || (sim(ctx, 'dor_pescoco') && sim(ctx, 'torcao_pescoco')) || (riscoTvc(ctx) && lento(ctx) && !habitual(ctx) && (forte(ctx) || sim(ctx, 'vomito')))) { L.push('imagem ainda não feita'); }
    return L;
  }
  function aine(ordem) {
    return [
      passo(ordem, 'cetoprofeno', 'Anti-inflamatório na veia.', 'Cetoprofeno 100 mg EV em 20 min', function (ctx) { return 'Cetoprofeno 100 mg em 100 mL de SF 0,9%, EV em cerca de 20 min.' + (mulher(ctx) && !anos(ctx, 50) ? ' Atraso menstrual: teste de gravidez antes.' : '') + (amamenta(ctx) ? ' Amamentando: o consenso cita ibuprofeno como compatível; prefira esse, por boca.' : '') + alergia(ctx); },
        'O trigêmeo inflama o vaso da meninge. O anti-inflamatório corta na origem.', 'bula_cetoprofeno', function (ctx) { return !semAine(ctx).length; }),
      passo(ordem, 'sem_aine', 'Sem anti-inflamatório neste paciente.', 'Sem anti-inflamatório neste caso', function (ctx) { return 'Motivo: ' + semAine(ctx).join(', ') + '.'; }, 'Ele fecha a artéria do rim, tira a proteção do estômago e atrapalha a plaqueta.', 'bula_cetoprofeno', function (ctx) { return semAine(ctx).length > 0; })
    ];
  }
  function metoclopramida(ordem, sempre) {
    return passo(ordem, 'metoclopramida', 'Metoclopramida na veia, devagar.', 'Metoclopramida 10 mg EV lenta', function (ctx) {
      return 'Metoclopramida 10 mg EV, lenta, diluída (tempo de infusão não confirmado; correr rápido dá agitação).' + (anos(ctx, 65) ? ' Idoso: mais risco de sonolência e tremor. Parkinson: não usar.' : ' Parkinson: não usar.') + alergia(ctx);
    }, 'Bloqueia a dopamina: tira a náusea, solta o estômago e trata a própria dor da enxaqueca, mesmo sem vômito.', 'consenso_enx', function (ctx) { return !tem(ctx, 'epilepsia') && !sim(ctx, 'convulsao') && !consciencia(ctx) && (sempre || vomita(ctx)); });
  }
  function dexaEnx(ordem) {
    return passo(ordem, 'dexametasona_enx', 'Crise longa ou que não cedeu: dexametasona em dose única.', 'Dexametasona 10 mg EV, dose única', function (ctx) {
      return 'Dexametasona 10 mg EV, uma vez (valor do app antigo, que cita a ABRAMEDE 2025; não confirmado nesta rodada).' + (tem(ctx, 'diabetes') ? ' Diabético: a glicemia vai subir; medir em casa.' : '') + alergia(ctx);
    }, 'Não tira a dor de agora. Diminui a chance de ela voltar nos próximos 3 dias.', 'app_antigo', function (ctx) { return enxaqueca(ctx) && !gestante(ctx) && !febreQ(ctx) && (op(ctx, 'inicio', 'dias') || nao(ctx, 'dor_controlada')); });
  }
  function impedeTriptano(ctx) {
    var L = [];
    if (tem(ctx, 'cardiopatia')) { L.push('doença do coração'); }
    if (tem(ctx, 'avc_previo')) { L.push('AVC prévio'); }
    if (sim(ctx, 'ergot_triptano_24h')) { L.push('triptano ou ergotamina em 24 horas'); }
    if (sim(ctx, 'fraqueza_fala')) { L.push('fraqueza ou fala alterada'); }
    if (acima(ctx, 'pas', 139) || acima(ctx, 'pad', 89)) { L.push('pressão alta agora'); }
    if (gestante(ctx)) { L.push('gestação: decidir com a obstetrícia'); }
    if (anos(ctx, 65)) { L.push('65 anos ou mais (regra do app)'); }
    if (tem(ctx, 'cocaina')) { L.push('cocaína ou estimulante'); }
    if (puerpera(ctx)) { L.push('pós-parto'); }
    if (salvas(ctx) && !habitual(ctx)) { L.push('primeira crise: imagem antes'); }
    if (pedeImagem(ctx)) { L.push('imagem ainda não feita'); }
    if (sim(ctx, 'triptano_nao_pode')) { L.push('IMAO, doença grave do fígado, da circulação ou enxaqueca com fraqueza'); }
    return L;
  }
  function faltaTriptano(ctx) {
    var L = [];
    if (!respondida(ctx, 'triptano_nao_pode')) { L.push('IMAO, fígado, circulação das pernas e enxaqueca com fraqueza'); }
    if (!respondida(ctx, 'ergot_triptano_24h')) { L.push('triptano ou ergotamina em 24 horas'); }
    if (sv(ctx, 'pas') === null || sv(ctx, 'pad') === null) { L.push('medir a pressão'); }
    return L;
  }
  function triptano(ordem) {
    function vale(ctx) { return salvas(ctx) || (enxaqueca(ctx) && nao(ctx, 'dor_controlada')); }
    return [
      passo(ordem, 'sumatriptana', 'Sumatriptana, se houver.', function (ctx) { return salvas(ctx) || vomita(ctx) ? 'Sumatriptana 6 mg SC' : 'Sumatriptana 50 mg por boca ou 6 mg SC'; }, function (ctx) {
        return (salvas(ctx) ? 'Sumatriptana 6 mg SC. O comprimido demora mais que a crise.' : 'Sumatriptana 6 mg SC, ou 50 mg por boca se não vomita. Repetir só se a dor voltar, após 2 horas. Máximo por dia: 200 mg por boca, ou 2 injeções (12 mg).') + (algumDe(ctx, ['has', 'tabagismo', 'diabetes']) ? ' Tem risco de doença coronária: pergunte de dor no peito ao esforço antes.' : '') + alergia(ctx);
      }, 'Fecha o vaso dilatado da meninge e cala o trigêmeo. Fecha também a coronária: por isso as travas.', 'consenso_enx', function (ctx) { return vale(ctx) && !impedeTriptano(ctx).length && !faltaTriptano(ctx).length; }),
      passo(ordem, 'triptano_falta', 'Triptano: ver o que falta ou impede.', function (ctx) { return impedeTriptano(ctx).length ? 'Sem triptano neste caso' : 'Antes do triptano: ver o que falta'; }, function (ctx) {
        var a = impedeTriptano(ctx), b = faltaTriptano(ctx);
        return (a.length ? 'NÃO APLICAR: ' + a.join('; ') + '. ' : '') + (b.length ? 'Falta: ' + b.join('; ') + '.' : '');
      }, 'Ele aperta artéria no corpo todo.', 'consenso_enx', function (ctx) { return vale(ctx) && (impedeTriptano(ctx).length > 0 || faltaTriptano(ctx).length > 0); })
    ];
  }

  // Meningite: esquema do protocolo do Einstein (2023), igual ao do capítulo de hipotensão.
  function semBeta(ctx) { return sim(ctx, 'alergia_betalactamico'); }
  function antibiotico(ordem) {
    return [
      passo(ordem, 'dexametasona', 'Dexametasona junto ou logo antes do antibiótico.', 'Dexametasona 10 mg EV', function (ctx) { return 'Dexametasona 10 mg EV agora; depois a cada 6 h, por 2 a 4 dias, decidido no hospital. Se não tiver em mãos, não segure o antibiótico.' + alergia(ctx); },
        'O antibiótico rompe a bactéria e os pedaços inflamam ainda mais a meninge. O corticoide segura essa onda e protege a audição.', 'einstein_mening', meningite),
      passo(ordem, 'ceftriaxona', 'Ceftriaxona agora. Hemocultura antes, só se não atrasar.', function (ctx) { return respondida(ctx, 'alergia_betalactamico') ? 'Ceftriaxona 2 g EV' : 'Alergia grave? Se não, ceftriaxona 2 g EV'; }, function (ctx) {
        return 'Ceftriaxona 2 g EV, em pelo menos 30 min; repetir a cada 12 h. Nunca na mesma linha com Ringer ou cálcio.' + (respondida(ctx, 'alergia_betalactamico') ? '' : ' Pergunte por reação grave a penicilina ou cefalosporina.') + ' Vancomicina junto: conforme o protocolo do hospital que recebe.' + alergia(ctx);
      }, 'Atravessa a meninge inflamada e pega meningococo e pneumococo. Nenhum exame muda essa primeira dose.', 'ms_mening', function (ctx) { return meningite(ctx) && !semBeta(ctx); }),
      passo(ordem, 'ampicilina', 'Somar ampicilina: idade, defesa baixa ou gestação.', 'Ampicilina 2 g EV', function (ctx) { return 'Ampicilina 2 g EV a cada 4 h. Corte de idade acima de 50 anos: o mesmo do capítulo de hipotensão.' + (tem(ctx, 'drc') ? ' Doença renal: a primeira dose é cheia; o intervalo se ajusta no hospital.' : '') + alergia(ctx); },
        'A Listeria não responde à ceftriaxona e escolhe quem tem defesa baixa.', 'einstein_mening', function (ctx) { return meningite(ctx) && !semBeta(ctx) && listeria(ctx); }),
      passo(ordem, 'meropenem', 'Reação grave a betalactâmico: decidir já com a referência.', 'Alergia grave: combinar meropenem', 'O protocolo do Einstein cita meropenem 2 g EV a cada 8 h. É da mesma família: usar com material de anafilaxia ao lado e decisão conjunta. Idade acima de 50, defesa baixa ou gestação: Listeria pede também sulfametoxazol-trimetoprima, 20 mg/kg por dia de trimetoprima, dividido a cada 6 h; na gestante, decidir com a obstetrícia.', 'Ficar sem antibiótico também mata. A reação cruzada com meropenem é rara.', 'einstein_mening', function (ctx) { return meningite(ctx) && semBeta(ctx); }),
      passo(ordem + 1, 'aciclovir', 'Convulsão, déficit ou confusão que domina: pensar em herpes.', function (ctx) { var p = peso(ctx); return p === null ? 'Aciclovir 10 mg/kg EV em 1 h' : 'Aciclovir ' + br(p * 10, 0) + ' mg EV em 1 h'; }, function (ctx) {
        var p = peso(ctx);
        return (p === null ? 'Aciclovir 10 mg/kg EV a cada 8 h. Informe o peso.' : 'Aciclovir ' + br(p * 10, 0) + ' mg (10 mg/kg) EV a cada 8 h, em pelo menos ' + br(p * 2, 0) + ' mL de SF 0,9% (até 5 mg/mL).') + ' Correr em 1 hora ou mais, nunca em bolus. Obeso: usar o peso ideal. Hidratar.' + (tem(ctx, 'drc') || anos(ctx, 65) ? ' Rim: a primeira dose não muda; clearance de 25 a 50, a cada 12 h; de 10 a 25, a cada 24 h.' : '') + alergia(ctx);
      }, 'O herpes destrói o lobo temporal em dias. O remédio funciona se for cedo.', 'bula_aciclovir_ev', function (ctx) { return meningite(ctx) && (sim(ctx, 'convulsao') || deficit(ctx) || consciencia(ctx)); })
    ];
  }

  // Pré-eclâmpsia: protocolo do HC-UFTM.
  function faltaSulfato(ctx) {
    var contra = [], falta = [];
    if (alterado(ctx, 'reflexo_patelar')) { contra.push('reflexo do joelho abolido'); }
    if (abaixo(ctx, 'fr', 12)) { contra.push('FR abaixo de 12'); }
    if (sim(ctx, 'convulsao')) { return { contra: contra, falta: falta }; }   // convulsionou: o ataque não espera (regra do app, médico decide)
    if (sv(ctx, 'fr') === null) { falta.push('medir a FR'); }
    if (!examinado(ctx, 'reflexo_patelar')) { falta.push('reflexo do joelho'); }
    return { contra: contra, falta: falta };
  }
  function podeSulfato(ctx) { var f = faltaSulfato(ctx); return !f.contra.length && !f.falta.length; }
  function sulfato(ordem) {
    return [
      passo(ordem, 'sulfato', 'Sulfato de magnésio: há sinal de gravidade.', 'Magnésio 4 g EV em 20 min', function (ctx) { return 'Sulfato de magnésio 4 g EV: 8 mL da ampola a 50% em 100 mL de SF 0,9%, a 300 mL/h (cerca de 20 min). Depois, com bomba: 1 g/h (10 mL da ampola a 50% em 490 mL de SF, a 100 mL/h). Sem bomba, para transportar: somar 10 g IM, 5 g (10 mL a 50%) em cada nádega; depois 5 g IM a cada 4 h. Conferir a concentração no rótulo. Convulsionou de novo: mais 2 g EV.' + (tem(ctx, 'drc') ? ' Doença renal: o ataque é o mesmo; creatinina de 1,2 ou mais, manutenção pela metade.' : '') + (sv(ctx, 'fr') === null || !examinado(ctx, 'reflexo_patelar') ? ' Ver FR e reflexo do joelho ao mesmo tempo.' : ''); },
        'Acalma o neurônio irritado e abre o vaso do cérebro. É o que evita a convulsão.', 'hcuftm_gest', function (ctx) { return iminente(ctx) && podeSulfato(ctx); }),
      passo(ordem, 'sulfato_falta', 'Magnésio: ver o que falta ou impede.', 'Antes do magnésio: ver o que falta', function (ctx) { var f = faltaSulfato(ctx); return (f.contra.length ? 'NÃO APLICAR: ' + f.contra.join('; ') + '. ' : '') + (f.falta.length ? 'Falta: ' + f.falta.join('; ') + '.' : ''); },
        'Em excesso, ele apaga o reflexo e depois a respiração.', 'hcuftm_gest', function (ctx) { return iminente(ctx) && !podeSulfato(ctx); }),
      passo(ordem + 1, 'sulfato_vigiar', 'Com o magnésio correndo: reflexo, respiração e urina.', 'Vigiar reflexo, FR e urina', 'Parar se o reflexo sumir, a FR cair abaixo de 12 ou a urina ficar abaixo de 25 mL/h. Antídoto ao lado: gluconato de cálcio 1 g EV em 3 a 4 min (10 mL da ampola a 10%).', 'O cálcio disputa o lugar com o magnésio e devolve a respiração.', 'hcuftm_gest', function (ctx) { return iminente(ctx) && podeSulfato(ctx); }),
      passo(ordem + 1, 'sem_sulfato', 'PA abaixo de 160 x 110 e sem outro sinal: paracetamol e reavaliar a dor.', 'Paracetamol e reavaliar', 'Se a dor não ceder, a visão embaçar ou doer em cima na barriga: magnésio.', 'Dor que não passa com analgésico é o cérebro avisando.', 'hcuftm_gest', function (ctx) { return preEcl(ctx) && !iminente(ctx); })
    ];
  }
  function paGestante(ordem) {
    return [
      passo(ordem, 'nifedipino', 'PA de 160 x 110 ou mais: nifedipino por boca.', 'Nifedipino 10 mg por boca', 'Nifedipino 10 mg, comprimido de ação rápida, engolido. Nunca sublingual. Medir em 20 min; se continuar alta, 20 mg. Alvo: PAS de 140 a 150 e PAD de 90 a 100, sem queda brusca.', 'Nessa pressão o vaso do cérebro rompe. Mas a placenta vive dessa pressão: baixe aos poucos.', 'hcuftm_gest', function (ctx) { return preEclPressao(ctx) && podeOral(ctx) && !tem(ctx, 'cardiopatia'); }),
      passo(ordem, 'hidralazina', 'Não engole, ou não cedeu: hidralazina na veia.', function (ctx) { return tem(ctx, 'cardiopatia') ? 'Não usar sem falar com a referência' : 'Hidralazina 5 mg EV lenta'; }, function (ctx) { return tem(ctx, 'cardiopatia') ? 'Doença do coração: não usar sem falar com a referência.' : 'Hidralazina 5 mg EV: ampola de 20 mg (1 mL) mais 19 mL de água destilada = 1 mg/mL; fazer 5 mL. Medir em 20 min; repetir 5 a 10 mg. Máximo de 30 mg.'; }, 'Abre a artéria direto. Demora uns minutos: não empilhe doses.', 'hcuftm_gest', function (ctx) { return preEclPressao(ctx) && (!podeOral(ctx) || tem(ctx, 'cardiopatia') || (ctx.feitos || []).some(function (f) { return f && (f.id === 'nifedipino' || f.passo === 'nifedipino'); })); })
    ];
  }

  // Arterite: diretriz britânica de 2020.
  function corticoideArterite(ordem) {
    function olhoVisto(ctx) { return nao(ctx, 'olho_vermelho') || normal(ctx, 'olho_exame') || !sim(ctx, 'visao_perda'); }
    function cuidado(ctx) { return (tem(ctx, 'diabetes') ? ' Diabético: glicemia a cada 6 h.' : '') + (imuno(ctx) || febreQ(ctx) ? ' Febre ou defesa baixa: afastar infecção com a referência.' : '') + alergia(ctx); }
    return [
      passo(ordem, 'metilprednisolona', 'Visão afetada: corticoide em dose alta na veia agora.', 'Metilprednisolona 500 mg a 1 g EV', function (ctx) { return 'Metilprednisolona 500 mg a 1 g EV por dia, por até 3 dias. Não tem: prednisona 60 a 100 mg por boca, já. Diluir e correr em 1 h ou mais (tempo não confirmado).' + cuidado(ctx); },
        'O que já apagou pouco volta. O alvo é salvar o outro olho.', 'bsr2020', function (ctx) { return arterite(ctx) && sim(ctx, 'visao_perda') && olhoVisto(ctx); }),
      passo(ordem, 'prednisona', 'Visão boa: prednisona por boca hoje.', function (ctx) { return sim(ctx, 'mandibula_couro') ? 'Prednisona 60 mg por boca' : 'Prednisona 40 a 60 mg por boca'; }, function (ctx) { return 'Prednisona 40 a 60 mg por boca, 1 vez ao dia.' + (sim(ctx, 'mandibula_couro') ? ' Mandíbula que cansa: 60 mg.' : '') + ' Não parar até a avaliação.' + cuidado(ctx); },
        'Desincha a parede da artéria em horas a dias.', 'bsr2020', function (ctx) { return arterite(ctx) && nao(ctx, 'visao_perda'); }),
      passo(ordem, 'arterite_visao', 'Falta perguntar da visão: ela decide a dose do corticoide.', 'A visão sumiu ou escureceu?', null, 'Perda de visão pede corticoide na veia agora.', 'raciocinio', function (ctx) { return arterite(ctx) && !respondida(ctx, 'visao_perda'); }),
      passo(ordem, 'arterite_olho', 'Perda de visão: olhe o olho antes do corticoide.', 'Olho vermelho? Olho duro?', 'Falta responder se o olho está vermelho.', 'Se for glaucoma, o tratamento é outro e o corticoide pode piorar.', 'raciocinio', function (ctx) { return arterite(ctx) && sim(ctx, 'visao_perda') && !olhoVisto(ctx); })
    ];
  }

  function glicemia(ordem) { return passo(ordem, 'hgt', 'Glicemia capilar.', 'Glicemia agora', 'Abaixo de 70 mg/dL: corrigir e examinar de novo.', 'Açúcar baixo imita AVC e confusão, e se resolve em minutos.', 'raciocinio', function (ctx) { return sv(ctx, 'hgt') === null; }); }
  function monitor(ordem) { return passo(ordem, 'monitor', 'Monitor, acesso venoso e cabeceira a 30 graus.', 'Monitor, acesso, cabeceira 30°', 'Glasgow e pupilas de hora em hora, ou antes se mudar (intervalo: regra do app).', 'Cabeceira alta ajuda o sangue a sair da cabeça. Pescoço reto, sem apertar as veias.', 'raciocinio'); }
  function transferir(ordem, texto, curta) { return passo(ordem, 'transferencia', texto, curta || 'Acionar a transferência agora', null, 'Aqui você ganha tempo. Quem resolve é o hospital com tomografia.', 'raciocinio'); }
  function evitar(texto, porque, fonte) { return { texto: texto, porque: porque, fonte: fonte }; }
  function observar(tempo, porque, fonte) { return { tempo: typeof tempo === 'function' ? tempo : fixa(tempo), porque: porque, fonte: fonte }; }
  function rever(texto, porque) { return passo(1, 'rever', texto, null, null, porque, 'raciocinio'); }
  function hospital(destinoTexto, passos, reverPasso, evita, transfere) {
    return { destino: 'transferencia', destinoTexto: destinoTexto, passos: passos, seNaoResponder: [].concat(reverPasso), evitar: evita, criteriosAlta: ['Sem alta com esta suspeita'],
      observacao: observar('Até a transferência, com monitor. Glasgow, pupilas e PA a cada 15 a 30 min (intervalo: regra do app).', 'O cérebro piora antes dos vitais. Um ponto a menos no Glasgow é notícia.', 'raciocinio'), transferirSe: transfere };
  }
  var OPIOIDE = evitar('Tramadol, morfina ou outro opioide.', 'Alivia pouco, dá náusea e ensina o cérebro a doer mais. O consenso brasileiro manda evitar.', 'consenso_enx');
  var SEM_AAS = evitar('AAS, clopidogrel ou enoxaparina antes da imagem.', 'Se for sangue, você tira o tampão.', 'raciocinio');
  var LIMITE = 'Limite: menos de 10 dias por mês com remédio para dor, somando todos. Anotar num diário.';

  var CONDUTAS = {
    hsa: hospital('Transferir agora para tomografia. Se passar de 6 horas e vier normal, ainda falta punção lombar ou angiotomografia.', [].concat(
      monitor(1), glicemia(1),
      passo(2, 'nuca_sem_febre', 'Nuca rígida sem febre: meningite continua possível se tomou antitérmico.', 'Meningite ainda possível', null, 'O antitérmico esconde a febre. Combinar o antibiótico já, sem esperar a tomografia.', 'raciocinio', function (ctx) { return alterado(ctx, 'rigidez_nuca') && !trovoada(ctx); }),
      passo(1, 'repouso', 'Repouso absoluto, quarto calmo, sem esforço.', 'Repouso e silêncio', 'Tosse e vômito também são esforço: trate os dois.', 'O tampão é frágil. Um pico de pressão pode abrir de novo.', 'raciocinio'),
      analgesia(2), metoclopramida(2),
      passo(3, 'pa_hsa', 'Pressão: evitar pico e evitar queda.', 'PA: manter PAS até 160', 'PAS de 160 mmHg ou menos, sem queda brusca (AHA/ASA 2023, lida por resumo). Primeiro a dor. Remédio na veia e dose: não confirmados; combinar com a referência.', 'Alta demais rompe de novo. Baixa demais deixa o cérebro sem sangue.', 'aha_hsa', function (ctx) { return acima(ctx, 'pas', 160); }),
      transferir(4, 'Dizer "suspeita de hemorragia subaracnóidea", a hora do começo e o Glasgow.', 'Tomografia na referência, já')),
      rever('Rebaixou ou dilatou a pupila: sangrou de novo ou fez hidrocefalia. Via aérea e transferência imediata.', 'O sangue entope a saída do líquido do cérebro.'),
      [SEM_AAS, evitar('Anti-inflamatório.', 'Atrapalha a plaqueta.', 'raciocinio'), evitar('Ácido tranexâmico.', 'Não diminui o novo sangramento nem melhora o resultado.', 'aha_hsa'), evitar('Dar alta porque melhorou.', 'A dor do primeiro sangramento cede. O segundo costuma ser pior.', 'raciocinio')], ['Toda suspeita']),

    avc: hospital('Transferir já para hospital com tomografia e trombólise. Ligue antes de completar o exame.', [].concat(
      passo(0, 'hipoglicemia', 'Glicemia baixa: corrigir e examinar de novo. Pode não ser AVC.', 'Glicose 50% EV agora', 'Glicose 50%, 50 a 100 mL EV em bolus, em veia calibrosa. Repetir a glicemia (15 min: não confirmado) e refazer força, face e fala.', 'O cérebro sem açúcar para de um lado só e imita o AVC. Se o déficit some, muda tudo.', 'msdHipo', function (ctx) { return abaixo(ctx, 'hgt', 70); }),
      glicemia(1), monitor(1),
      passo(1, 'hora', 'Anotar a última hora em que estava bem e o telefone de quem viu.', 'Hora da última vez bem', 'Janela habitual do trombolítico na veia: até 4 horas e 30 minutos (número não aberto nesta rodada; conferir). Fora dela, ainda pode caber retirar o coágulo.', 'Sem essa hora, a equipe não pode tratar.', 'raciocinio'),
      passo(2, 'pa_avc', 'Pressão alta: não baixe por conta própria.', 'PA: combinar antes de baixar', 'Cortes de pressão: não confirmados nesta rodada. Combinar por telefone.', 'Em volta da área morta há cérebro vivo que depende dessa pressão. Se for sangramento, a conduta é outra: só a imagem diz.', 'raciocinio', function (ctx) { return acima(ctx, 'pas', 159) || acima(ctx, 'pad', 99); }),
      passo(2, 'jejum', 'Nada por boca até testar a deglutição. Oxigênio só se a saturação estiver baixa.', 'Jejum até testar deglutição', null, 'A garganta também pode ter perdido a força. O que ele engole vai para o pulmão.', 'raciocinio'),
      passo(2, 'anticoag_avc', 'Usa anticoagulante: anotar qual, a dose e a hora da última.', 'Nome e hora do anticoagulante', null, 'Se for sangramento, há antídoto para alguns. Se for isquemia, muda o trombolítico.', 'raciocinio', function (ctx) { return tem(ctx, 'anticoagulante'); }),
      transferir(3, 'Dizer "AVC agudo", hora, glicemia, PA e remédios.', 'AVC: transferir agora')),
      rever('Vômito, sonolência e pressão subindo: sangramento crescendo. Via aérea.', 'O volume de sangue empurra o tronco cerebral.'),
      [SEM_AAS, evitar('Captopril ou nifedipino sublingual.', 'A pressão cai sem controle e o AVC cresce.', 'raciocinio'), evitar('Soro glicosado sem hipoglicemia.', 'Açúcar alto aumenta a lesão.', 'raciocinio')], ['Todo déficit agudo, mesmo que já tenha melhorado']),

    meningite: hospital('Transferir com antibiótico já feito. A punção lombar fica para lá, se você não tem.', [].concat(
      antibiotico(1), monitor(2), glicemia(2),
      passo(2, 'mascara', 'Máscara cirúrgica no paciente e na equipe. Quarto separado.', 'Isolamento por gotículas', 'Manter até 24 horas depois do início do antibiótico.', 'O meningococo vive na garganta e passa pela tosse. O antibiótico limpa em cerca de um dia.', 'sp_mening'),
      passo(3, 'puncao', 'Punção lombar, se você faz e não há contraindicação. Sem atrasar o antibiótico.', 'Punção, se não atrasar', 'Não fazer com déficit, sonolência que piora, convulsão, defesa baixa, anticoagulante ou infecção no local: imagem antes.', 'O antibiótico não apaga o líquido em poucas horas. A bactéria ainda pode ser identificada.', 'ms_mening', function (ctx) { return op(ctx, 'puncao', 'tenho') && !consciencia(ctx) && !imuno(ctx); }),
      analgesia(3),
      passo(4, 'notificar', 'Notificar na suspeita e listar quem mora ou dormiu junto.', 'Notificar em até 24 horas', 'Contatos próximos do meningococo, conforme a vigilância: rifampicina 600 mg por boca a cada 12 h por 2 dias, de preferência em 24 h; adulto não gestante, opção de ciprofloxacino 500 mg em dose única; gestante, ceftriaxona 250 mg IM em dose única.', 'A família recebeu a bactéria antes de ele adoecer. A prevenção funciona melhor nos primeiros dois dias.', 'sp_mening'),
      transferir(5, 'Dizer "meningite provável", hora do antibiótico e Glasgow.')),
      rever('Pressão caindo ou mancha que cresce: choque. Volume e capítulo de hipotensão.', 'O meningococo abre os vasos do corpo todo.'),
      [evitar('Esperar tomografia, punção ou vaga para o antibiótico.', 'Nenhum resultado muda a primeira dose.', 'ms_mening'), evitar('Afastar porque a nuca está livre.', 'No idoso e na defesa baixa a rigidez falta.', 'einstein_mening')], ['Toda suspeita']),

    hipertensao_intracraniana: hospital('Transferir para tomografia com contraste e neurocirurgia.', [].concat(
      monitor(1), glicemia(1), analgesia(2), metoclopramida(2),
      passo(3, 'dexa_edema', 'Dexametasona: combinar com a neurocirurgia.', 'Dexametasona: combinar antes', 'Dose para edema de tumor: não confirmada nesta rodada. Não usar por conta própria se há febre, HIV ou suspeita de linfoma.', 'Desincha em volta do tumor, mas esconde linfoma e piora infecção.', 'raciocinio'),
      transferir(4, 'Dizer há quanto tempo dói, o que achou no exame e se tem câncer ou HIV.')),
      rever('Rebaixou, pupila dilatou ou o pulso caiu com a pressão subindo: o cérebro está herniando. Intubar e transferir já.', 'Osmoterapia: dose não confirmada nesta rodada; combinar por telefone.'),
      [evitar('Punção lombar antes da imagem.', 'Tirar líquido por baixo puxa o cérebro para baixo.', 'einstein_mening'), evitar('Sedar.', 'Você perde o Glasgow, que é o seu melhor monitor. E o gás carbônico sobe.', 'raciocinio')], ['Toda suspeita com sinal no exame']),

    trombose_venosa: hospital('Transferir para tomografia ou ressonância com estudo das veias.', [].concat(
      monitor(1), glicemia(1), analgesia(2),
      passo(2, 'hidratar_tvc', 'Manter hidratado.', 'Hidratar', 'Volume conforme sede, urina e perfusão.', 'Sangue grosso coagula mais.', 'raciocinio'),
      passo(3, 'anticoag_tvc', 'Enoxaparina: combinar com a neurologia depois da imagem.', 'Anticoagular só após a imagem', 'Costuma ser usada mesmo quando há pequeno sangramento por trombose, mas quem decide é a equipe com a imagem.', 'O sangramento aqui é por veia entupida. Abrir a veia trata os dois. Sem imagem, você não sabe se é isso.', 'raciocinio'),
      passo(3, 'parar_estrogenio', 'Suspender anticoncepcional ou reposição com estrogênio.', 'Suspender o estrogênio', 'Combinar outro método com a ginecologia.', 'Tira o empurrão da coagulação.', 'raciocinio', function (ctx) { return sim(ctx, 'usa_estrogenio') || tem(ctx, 'estrogenio'); }),
      transferir(4, 'Dizer "suspeita de trombose venosa cerebral": o exame precisa ser pedido com contraste venoso.', function (ctx) { return tvc(ctx) ? 'Acionar a transferência agora' : 'Ligar para a referência e combinar o exame'; })),
      rever('Convulsionou: benzodiazepínico conforme o protocolo local e via aérea.', 'O córtex congesto dispara.'),
      [evitar('Aceitar tomografia simples normal.', 'Ela perde parte dos casos.', 'raciocinio'), evitar('Chamar de enxaqueca uma dor nova que cresce há dias.', 'Enxaqueca sobe em horas e passa.', 'raciocinio')], ['Toda suspeita']),

    disseccao_cervical: hospital('Transferir para angiotomografia de crânio e pescoço.', [].concat(
      monitor(1), glicemia(1), analgesia(2),
      passo(2, 'pescoco', 'Pescoço em repouso. Sem manipulação, sem tração.', 'Não mexer no pescoço', null, 'O rasgo pode aumentar.', 'raciocinio'),
      passo(3, 'antitromb_dis', 'AAS ou anticoagulante: só depois da imagem.', 'Antitrombótico: após a imagem', null, 'Previne o AVC, mas se a artéria rompeu para dentro do crânio, faz sangrar.', 'raciocinio'),
      transferir(4, 'Dizer "suspeita de dissecção cervical" e o lado da pálpebra caída.')),
      rever('Surgiu déficit: é AVC. Anote a hora e avise.', 'O coágulo saiu da parede rasgada.'),
      [evitar('Quiropraxia, massagem ou relaxante e alta.', 'Parece torcicolo até a artéria fechar.', 'raciocinio')], ['Toda suspeita']),

    arterite_temporal: hospital('Primeira dose aqui. Perda de visão ou visão dupla: oftalmologia hoje. Sem perda: especialista em até 3 dias úteis; se não conseguir, transferir.', [].concat(
      corticoideArterite(1),
      passo(2, 'sangue_arterite', 'Colher VHS, PCR e hemograma antes ou logo depois da dose. Não esperar o resultado.', 'VHS, PCR e hemograma', null, 'A inflamação aparece no sangue. O corticoide apaga isso em dias.', 'bsr2020'),
      analgesia(3), glicemia(3),
      transferir(4, 'Pedir avaliação para biópsia ou ultrassom da artéria temporal.', 'Combinar avaliação no mesmo dia')),
      rever('Não melhorou em poucos dias de corticoide: reveja o diagnóstico.', 'A arterite costuma responder rápido.'),
      [evitar('Esperar biópsia para tratar.', 'Ela continua positiva por semanas depois do corticoide.', 'bsr2020'), evitar('AAS de rotina.', 'Não há prova de benefício na arterite.', 'bsr2020')], ['Perda de visão ou visão dupla', 'Sem especialista em 3 dias úteis']),

    glaucoma_agudo: hospital('Transferir hoje para oftalmologia de urgência.', [].concat(
      analgesia(1), metoclopramida(1),
      passo(1, 'posicao_olho', 'Deitado de costas, ambiente claro. Sem tampar o olho.', 'De costas, luz acesa', null, 'Deitado, o cristalino cai para trás e abre o ângulo. No escuro a pupila dilata e fecha a saída.', 'raciocinio'),
      passo(2, 'colirio', 'Colírio e comprimido para baixar a pressão do olho, com a oftalmologia no telefone.', 'Colírio e acetazolamida, se houver', function (ctx) {
        var L = [];
        L.push(tem(ctx, 'asma') || tem(ctx, 'cardiopatia') || sv(ctx, 'fc') === null || abaixo(ctx, 'fc', 60) ? 'Timolol: não usar (asma, coração, pulso lento ou pulso não medido)' : 'Timolol 0,5%: 1 gota no olho, 2 vezes, com 30 min de intervalo');
        L.push(tem(ctx, 'drc') || tem(ctx, 'alergia_conhecida') ? 'Acetazolamida: não usar com doença renal; com alergia, confirmar se é a sulfa' : 'Acetazolamida 500 mg por boca, depois 250 mg a cada 6 h');
        L.push('Pilocarpina 2 a 4%: 1 gota, 2 vezes, com 15 min de intervalo; costuma falhar com o olho muito duro');
        return L.join('. ') + '.';
      },
        'Uns diminuem a produção do líquido, outro abre a saída.', 'msd_glaucoma'),
      transferir(3, 'Dizer "glaucoma agudo", o olho e a hora em que começou.', 'Oftalmologia hoje')),
      rever('A dor cedeu mas a visão segue turva: continua urgente.', 'A pressão pode estar alta sem dor.'),
      [evitar('Escopolamina, atropina, ipratrópio e colírio que dilata.', 'Abrem a pupila e fecham de vez o ângulo.', 'raciocinio'), evitar('Tratar como enxaqueca e liberar.', 'O nervo óptico morre em horas.', 'raciocinio')], ['Toda suspeita']),

    intoxicacao_co: hospital('Transferir para dosar carboxi-hemoglobina e discutir câmara hiperbárica.', [].concat(
      passo(1, 'o2_100', 'Oxigênio a 100% agora: máscara com reservatório, com o saco cheio.', 'Oxigênio 10 a 15 L/min, reservatório', 'Máscara com reservatório, 10 a 15 L/min, sem interromper até a dosagem (fluxo e duração: não confirmados; iguais ao capítulo de dispneia).', 'O oxigênio disputa o lugar com o monóxido e o expulsa. Sem ele, o gás leva horas para sair.', 'raciocinio'),
      passo(1, 'ecg_co', 'ECG. Gestante: avisar a obstetrícia.', 'ECG', null, 'O coração sofre junto. E o gás gruda ainda mais no sangue do bebê.', 'raciocinio'),
      passo(2, 'outros', 'Quem mais estava lá? Avisar os bombeiros.', 'Procurar outras vítimas', null, 'O gás não tem cheiro. O resto da família pode estar dormindo.', 'raciocinio'),
      analgesia(2), transferir(3, 'Desmaio, confusão, gestação ou dor no peito: dizer ao pedir a vaga.')),
      rever('Não melhora em 1 hora de oxigênio: procure outra causa também.', 'Trauma, hipoglicemia e cianeto de incêndio.'),
      [evitar('Confiar no oxímetro.', 'Ele conta monóxido como oxigênio.', 'raciocinio'), evitar('Alta porque melhorou ao sair do local.', 'Sintoma neurológico pode aparecer dias depois.', 'raciocinio')], ['Toda exposição com sintoma']),

    emergencia_hipertensiva: hospital('Transferir para leito com monitor, droga em bomba e tomografia.', [].concat(
      monitor(1), glicemia(1),
      passo(2, 'pa_devagar', 'Baixar aos poucos, com droga na veia em bomba.', 'PA: baixar aos poucos, em bomba', 'Droga, dose e meta: não confirmadas nesta rodada. Combinar por telefone. Sem bomba: transferir sem baixar às cegas.', 'O vaso do cérebro se adaptou à pressão alta. Se ela cai de uma vez, falta sangue.', 'raciocinio'),
      analgesia(2), metoclopramida(2),
      transferir(3, 'Dizer PA, Glasgow, visão e se convulsionou.')),
      rever('Surgiu déficit de um lado: agora é AVC. Pare de baixar a pressão e anote a hora.', 'A conduta muda.'),
      [evitar('Nifedipino ou captopril sublingual.', 'A queda é imprevisível e pode infartar o cérebro.', 'raciocinio'), evitar('Atribuir a confusão à dor.', 'Dor não confunde.', 'raciocinio')], ['Todo caso']),

    pre_eclampsia: hospital('Transferir para maternidade de referência, com médico na ambulância se há sinal de gravidade.', [].concat(
      passo(1, 'repetir_pa', 'Repetir a PA sentada, em 15 minutos. Deitar de lado depois.', 'Repetir PA em 15 min', 'Grave: 160 x 110 ou mais que se mantém por 15 min. Não espere os 15 minutos se há convulsão ou visão embaçada.', 'Uma medida pode ser dor ou susto. Duas não.', 'hcuftm_gest'),
      sulfato(1), paGestante(2), analgesia(2),
      passo(3, 'exames_pe', 'Plaquetas, TGO, TGP, creatinina e urina, se não atrasar.', 'Plaquetas, TGO/TGP, creatinina', null, 'Plaqueta baixa com enzima alta é HELLP.', 'hcuftm_gest'),
      transferir(4, 'Falar com a obstetrícia: semanas, PA, magnésio feito e hora.', 'Maternidade agora')),
      rever('Convulsionou: de lado, oxigênio, magnésio. Benzodiazepínico não é o primeiro.', 'O tratamento da eclâmpsia é o magnésio. O definitivo é o parto.'),
      [evitar('Furosemida ou restrição de sal.', 'Ela tem pouco volume dentro do vaso, apesar do inchaço.', 'raciocinio'), evitar('Anti-inflamatório.', 'Agrava o rim e a pressão.', 'raciocinio'), evitar('Captopril na gestação.', 'Lesa o rim do bebê.', 'hcuftm_gest')], ['Toda suspeita']),

    trauma_craniano: { destino: 'observacao', destinoTexto: 'A regra decide: tomografia na referência, ou casa com acompanhante.',
      passos: [].concat(
        passo(1, 'coluna', 'Dor no pescoço ou trauma forte: colar e alinhamento.', 'Proteger a coluna', null, 'A mesma força que sacode a cabeça quebra o pescoço.', 'raciocinio', function (ctx) { return sim(ctx, 'trauma_perigoso') || traumaGrave(ctx); }),
        passo(1, 'anticoag_trauma', 'Usa anticoagulante: anotar nome e hora. Reversão com a referência.', 'Anticoagulante: nome e hora', 'Suspender a próxima dose até a tomografia.', 'O hematoma cresce enquanto o remédio age.', 'raciocinio', function (ctx) { return tem(ctx, 'anticoagulante'); }),
        analgesia(2),
        passo(2, 'glasgow_seriado', 'Repetir Glasgow, pupilas e força.', 'Glasgow de hora em hora', 'De hora em hora até transferir ou liberar (intervalo: regra do app). Glasgow abaixo de 15 duas horas depois do trauma é critério de tomografia.', 'O hematoma que cresce mostra primeiro sono, depois pupila.', 'canadense'),
        passo(3, 'transferencia', 'Tomografia na referência.', 'Tomografia na referência', null, 'Radiografia de crânio normal não afasta sangue.', 'canadense', traumaGrave),
        passo(3, 'casa', 'Sem item da regra: casa, com alguém por 24 horas e orientação escrita.', 'Casa com acompanhante', 'Voltar se: vômito repetido, sono difícil de acordar, dor que cresce, fraqueza, convulsão. Pode dormir. Repouso relativo por 1 a 2 dias; volta ao esporte só sem sintoma.', 'O risco cai muito depois do primeiro dia, mas não zera: por isso o papel escrito.', 'raciocinio', function (ctx) { return !traumaGrave(ctx); })),
      seNaoResponder: [rever('Dor que cresce ou vômito novo: agora tem indicação de tomografia.', 'A regra vale para aquele momento, não para o dia inteiro.')],
      evitar: [evitar('Anti-inflamatório no primeiro dia.', 'Atrapalha a plaqueta quando ainda não se sabe se sangrou.', 'raciocinio'), evitar('Radiografia de crânio para liberar.', 'Mostra osso, não sangue.', 'raciocinio')],
      criteriosAlta: ['Glasgow 15 e exame normal', 'Nenhum item da regra canadense', 'Sem anticoagulante nem antiagregante', 'Alguém por 24 horas', 'Consegue voltar'],
      observacao: observar('Pelo menos 2 horas depois do trauma, para ver o Glasgow de 2 horas. Tempo maior: decisão sua.', 'É o prazo que a regra usa.', 'canadense'),
      transferirSe: ['Qualquer item da regra', 'Anticoagulante', 'Convulsão', 'Piora em qualquer momento'] },

    enxaqueca: { destino: 'alta', destinoTexto: 'Alta com a dor controlada, receita para a próxima crise e limite de dias de remédio.',
      passos: [].concat(
        passo(1, 'escuro', 'Lugar escuro e quieto. Soro só se vomitou ou está seco.', 'Escuro e silêncio', null, 'O cérebro está hipersensível: cada estímulo a menos ajuda.', 'raciocinio'),
        analgesia(1), aine(1), metoclopramida(1, true), triptano(2), dexaEnx(2),
        passo(3, 'reavaliar', 'Em 1 hora: dor, exame neurológico e pressão.', 'Reavaliar em 1 hora', null, 'Melhorou e o exame é normal: casa. Não melhorou: suba um degrau e reveja.', 'raciocinio'),
        passo(4, 'casa', 'Ensinar: tomar no começo da dor, e não todo dia.', 'Tratar cedo, com limite de dias', LIMITE + ' Quatro crises ou mais por mês: UBS para remédio preventivo (número de crises não confirmado).', 'Depois que o nervo central acorda, o comprimido pega menos. E o excesso cria a dor diária.', 'consenso_enx'),
        passo(4, 'aura_pilula', 'Usa estrogênio e tem aura: conversar sobre trocar o método.', 'Aura com pílula: rever o método', null, 'A soma dos dois aumenta o risco de AVC.', 'raciocinio', function (ctx) { return tem(ctx, 'estrogenio') && sim(ctx, 'aura'); })),
      seNaoResponder: [rever('Não cedeu com dois remédios diferentes: reveja começo, febre, nuca, olho e pescoço. Se tudo é normal, observe e fale com a referência.', 'Enxaqueca que não responde pode não ser enxaqueca.')],
      evitar: [OPIOIDE, evitar('Ergotamina e triptano no mesmo dia.', 'Os dois fecham artéria.', 'consenso_enx'), evitar('Tomografia de rotina.', 'Com exame normal e dor igual, só dá radiação e achado sem importância.', 'raciocinio')],
      criteriosAlta: ['Dor controlada', 'Exame neurológico normal, repetido', 'Aceita líquido', 'PA medida', 'Sabe o limite de dias de remédio'],
      observacao: observar('Até a dor ceder. Em geral 1 a 2 horas (regra do app).', 'A melhora confirma que o exame normal é mesmo normal.', 'raciocinio'), transferirSe: ['Exame neurológico alterado', 'Dor diferente das outras que não cede', 'Febre'] },

    salvas: { destino: 'observacao', destinoTexto: 'Tratar a crise. Casa se já tem o diagnóstico; imagem combinada se é a primeira.',
      passos: [].concat(
        passo(1, 'o2_salvas', 'Oxigênio com máscara de reservatório, sentado.', 'Oxigênio 15 L/min por 10 a 20 min', 'Máscara com reservatório, 15 L/min, por 10 a 20 min (valor do app antigo, que cita a ABRAMEDE 2025; não confirmado nesta rodada). DPOC: vigiar a sonolência.', 'O oxigênio aperta o vaso dilatado e freia o nervo. Alivia em minutos e não tem contraindicação importante.', 'app_antigo'),
        triptano(1),
        passo(2, 'casa', 'Sem álcool durante o período de crises. Neurologia para o remédio preventivo.', 'Neurologia; sem álcool', 'As crises vêm em salvas de semanas: ele vai precisar de prevenção já.', 'O álcool dispara crise em minutos nessa fase.', 'raciocinio')),
      seNaoResponder: [rever('Não cedeu com oxigênio: olhe de novo o olho e a pupila.', 'Glaucoma e dissecção de carótida dão dor igual.')],
      evitar: [OPIOIDE, evitar('Analgésico por boca como tratamento.', 'A crise acaba antes de ele agir.', 'raciocinio')],
      criteriosAlta: ['Diagnóstico conhecido', 'Crise passou', 'Olho e pupila normais', 'Consulta com neurologia marcada'],
      observacao: observar('Até o fim da crise.', 'Ela dura até 3 horas.', 'raciocinio'), transferirSe: ['Pálpebra caída que não volta', 'Olho duro ou visão turva', 'Exame neurológico alterado'] },

    virose_dengue: { destino: 'alta', destinoTexto: 'Alta com hidratação, analgésico e retorno explicado, se não há sinal de alarme.',
      passos: [].concat(
        analgesia(1),
        passo(1, 'hidratar_dengue', 'Líquido por boca desde já.', 'Hidratação oral na espera', function (ctx) {
          var p = peso(ctx);
          if (algumDe(ctx, ['cardiopatia', 'drc'])) { return 'Coração ou rim: volume individual, combinado com a referência.'; }
          return p === null ? 'Dengue: 60 mL/kg por dia, um terço em soro de reidratação. Informe o peso.' : 'Dengue: ' + br(p * 0.06, 1) + ' L por dia (60 mL/kg), sendo ' + br(p * 0.02, 1) + ' L de soro de reidratação e o resto em outros líquidos. Mais volume no começo.';
        }, 'O vaso perde água para fora. Repor por boca cedo evita a veia depois.', 'ms_dengue', function (ctx) { return !dengueAlarme(ctx).length && !sim(ctx, 'vomito_persistente'); }),
        passo(1, 'alarme_dengue', 'Sinal de alarme: soro na veia agora, hemograma e internação.', 'Dengue com alarme: soro EV', function (ctx) {
          var p = peso(ctx);
          return (p === null ? 'SF 0,9% 10 mL/kg na 1ª hora e mais 10 mL/kg na 2ª. Informe o peso.' : 'SF 0,9% ' + br(p * 10, 0) + ' mL na 1ª hora e mais ' + br(p * 10, 0) + ' mL na 2ª (10 mL/kg/h).') + ' Hematócrito em até 2 horas. Melhorou: 25 mL/kg em 6 h, depois 25 mL/kg em 8 h. Choque: 20 mL/kg em até 20 min.' + (algumDe(ctx, ['cardiopatia', 'drc']) || anos(ctx, 65) ? ' Coração, rim ou idade: volume menor, com ausculta a cada etapa; decidir com a referência.' : '');
        }, 'O plasma está saindo do vaso. É isso que mata, não a febre.', 'ms_dengue', function (ctx) { return dengueAlarme(ctx).length > 0; }),
        passo(2, 'hemograma_dengue', 'Hemograma com plaquetas hoje, antes da alta.', 'Hemograma hoje', 'Hematócrito que sobe é plasma vazando. Plaqueta que cai é aviso.', 'Quem tem doença de base, gestação, idade ou pele que sangra piora mais.', 'ms_dengue', dengueB),
        passo(2, 'notificar_dengue', 'Suspeita de dengue: notificar. Não esperar o exame.', 'Notificar suspeita', null, 'A vigilância precisa saber onde está o mosquito.', 'ms_dengue', dengue),
        metoclopramida(2),
        passo(3, 'reexame', 'Repetir nuca, pele e consciência antes de sair.', 'Nuca e pele antes da alta', null, 'A meningite do começo parece virose. Duas olhadas separam melhor que uma.', 'raciocinio'),
        passo(4, 'casa', 'Explicar o retorno por escrito.', 'Retorno explicado', 'Voltar se: confusão, vômito que não para, dor forte na barriga, sangramento, mancha roxa, pescoço duro, tontura ao levantar. Atenção ao dia em que a febre baixa. Dengue: volta no dia em que a febre baixar ou no 5º dia; com fator de risco, todo dia.', 'Na dengue, a fase perigosa começa quando a febre vai embora.', 'ms_dengue', function (ctx) { return !dengueAlarme(ctx).length; })),
      seNaoResponder: [rever('Dor forte que não cede com a febre baixa: pense em meningite de novo.', 'A dor da virose melhora quando a febre cai.')],
      evitar: [evitar('Anti-inflamatório e AAS.', 'Se for dengue, a plaqueta já está baixa.', 'ms_dengue'), evitar('Antibiótico "para garantir".', 'Meia dose esconde a meningite e atrapalha a cultura.', 'raciocinio')],
      criteriosAlta: ['Alerta, nuca livre, sem mancha roxa', 'Nenhum sinal de alarme da dengue', 'Bebe líquido', 'Dor e febre cederam', 'Alguém em casa para observar'],
      observacao: observar('Quem precisa de hemograma: até o resultado.', 'É ele que mostra o vazamento.', 'ms_dengue'), transferirSe: ['Qualquer sinal de alarme', 'Rigidez de nuca ou confusão', 'Pressão baixa'] },

    tensional: { destino: 'alta', destinoTexto: 'Alta com analgésico simples e limite de dias.',
      passos: [].concat(
        analgesia(1), aine(2),
        passo(2, 'medir_pa', 'Pressão alta: trate a dor, espere 30 a 60 minutos e meça de novo.', 'Tratar a dor e medir de novo', 'Tempo: regra do app. Se usa remédio e falhou, retome o dele. Remédio rápido para baixar não é preciso.', 'A dor solta adrenalina e aperta o vaso. Passou a dor, a pressão cai sozinha.', 'raciocinio', function (ctx) { return acima(ctx, 'pas', 159) || acima(ctx, 'pad', 99); }),
        passo(2, 'vhs', 'Dor nova depois dos 50: VHS e PCR.', 'VHS e PCR', 'Se não há na unidade, pedir para esta semana, com retorno se a mandíbula cansar ou a visão falhar.', 'Arterite no começo pode parecer tensional.', 'bsr2020', function (ctx) { return anos(ctx, 50) && !habitual(ctx); }),
        passo(3, 'casa', 'Sono, água, pausa na tela, alongar o pescoço. Calor na nuca.', 'Cuidar do gatilho', LIMITE, 'O músculo que descansa para de mandar sinal.', 'raciocinio')),
      seNaoResponder: [rever('Não cedeu com analgésico: reveja luz, vômito, artéria temporal e olho.', 'Pode ser enxaqueca dos dois lados.')],
      evitar: [OPIOIDE, evitar('Captopril porque a pressão subiu com a dor.', 'Trata o número, não a causa, e pode derrubar demais.', 'raciocinio'), evitar('Relaxante muscular por muitos dias.', 'Dá sono e não previne a próxima.', 'raciocinio')],
      criteriosAlta: ['Dor controlada', 'Exame neurológico normal', 'PA medida de novo, se veio alta', 'Sem bandeira de alarme'],
      observacao: observar('O tempo do remédio agir.', 'Serve para repetir exame e pressão.', 'raciocinio'), transferirSe: ['Exame alterado', 'Confusão, convulsão ou perda de visão com pressão alta'] },

    sinusite: { destino: 'alta', destinoTexto: 'Alta com lavagem nasal e analgésico. Antibiótico só com critério.',
      passos: [].concat(
        analgesia(1), aine(1),
        passo(2, 'lavagem', 'Lavagem nasal com soro, várias vezes ao dia.', 'Lavagem nasal com SF 0,9%', 'Volume e número de vezes: não confirmados nesta rodada.', 'Tira a secreção que tampa a saída do seio. É o que mais ajuda.', 'raciocinio'),
        passo(2, 'sem_antibiotico', 'Menos de 10 dias, sem piora depois de melhorar: sem antibiótico.', 'Sem antibiótico neste caso', null, 'É vírus. O antibiótico só dá diarreia e resistência.', 'raciocinio', function (ctx) { return sinusite(ctx) && nao(ctx, 'sinusite_10dias'); }),
        passo(2, 'antibiotico_sinusite', 'Passou de 10 dias ou piorou de novo: antibiótico por boca.', function (ctx) { return semBeta(ctx) ? 'Alergia grave: combinar o antibiótico' : 'Amoxicilina 500 mg, 8 em 8 h, 7 dias'; }, function (ctx) { return semBeta(ctx) ? 'Reação grave a penicilina: sem amoxicilina e sem cefalosporina. Esquema não confirmado: combinar.' : 'Amoxicilina 500 mg por boca a cada 8 h, por 7 a 10 dias. Usou antibiótico há menos de 30 dias ou falhou: amoxicilina com clavulanato 875/125 mg a cada 12 h, pelo mesmo tempo.' + (tem(ctx, 'drc') ? ' Doença renal: ver o clearance antes.' : '') + (tem(ctx, 'alergia_conhecida') ? ' Alergia marcada: confirmar o nome antes.' : ''); }, 'A secreção parada virou meio de cultura para o pneumococo.', 'einstein_sinus', sinusiteBact),
        passo(3, 'casa', 'Ensinar o retorno.', 'Retorno explicado', 'Voltar se: olho inchado ou vermelho, visão dupla, confusão, inchaço na testa, febre alta que não cede.', 'O seio é vizinho do olho e do cérebro. É raro, mas a infecção atravessa.', 'raciocinio')),
      seNaoResponder: [rever('Dor forte na testa sem melhora: enxaqueca, ou infecção que passou para dentro.', 'A enxaqueca também entope o nariz.')],
      evitar: [evitar('Radiografia dos seios.', 'Não separa vírus de bactéria.', 'raciocinio'), evitar('Descongestionante em gota por mais de poucos dias.', 'O nariz passa a entupir por causa dele. E sobe a pressão.', 'raciocinio')],
      criteriosAlta: ['Olhos normais e sem visão dupla', 'Alerta, nuca livre', 'Dor controlada'], observacao: observar('Sem tempo mínimo.', 'O risco está nos dias seguintes.', 'raciocinio'), transferirSe: ['Olho inchado, vermelho ou que não se move', 'Confusão ou nuca rígida', 'Inchaço na testa'] },

    abuso_analgesico: { destino: 'alta', destinoTexto: 'Alta com plano de retirada do analgésico e consulta marcada.',
      passos: [].concat(
        passo(1, 'explicar', 'Explicar: o remédio que alivia hoje traz a dor de amanhã.', 'Explicar a causa', 'Anotar qual remédio e quantos dias por mês.', 'Quem entende o ciclo consegue parar. Só entender já ajuda boa parte.', 'snnoop'),
        metoclopramida(1, true),
        passo(2, 'parar_analgesico', 'Parar o remédio em excesso. Analgésico simples pode parar de uma vez.', 'Parar o analgésico em excesso', 'Opioide, codeína, tramadol, barbitúrico ou calmante todo dia: não parar de uma vez; retirar com acompanhamento.', 'O cérebro recupera o freio da dor em semanas. A dor piora nos primeiros dias e depois cede: avise.', 'raciocinio'),
        dexaEnx(2),
        passo(3, 'casa', 'Consulta em 1 a 2 semanas para remédio preventivo.', 'Consulta marcada', LIMITE + ' Prazo da consulta: regra do app.', 'Sem prevenção, ele volta ao comprimido.', 'raciocinio')),
      seNaoResponder: [rever('Dor que cresce apesar de parar, ou exame alterado: imagem.', 'Tumor também dói de manhã.')],
      evitar: [OPIOIDE, evitar('Mandar para casa com mais analgésico.', 'É o que mantém a dor.', 'raciocinio')],
      criteriosAlta: ['Exame neurológico normal', 'Entendeu o plano', 'Consulta marcada'], observacao: observar('Sem tempo mínimo, com exame normal.', 'O tratamento é em casa, com plano.', 'raciocinio'), transferirSe: ['Exame alterado', 'Vômito com piora ao deitar'] },

    neuralgia: { destino: 'alta', destinoTexto: 'Alta com encaminhamento para neurologia.',
      passos: [].concat(
        passo(1, 'sensibilidade', 'Testar a sensibilidade da face dos dois lados, e olhar pele e dentes.', 'Testar sensibilidade da face', 'Bolha na testa, na pálpebra ou no nariz: herpes zóster perto do olho; oftalmologia.', 'Face dormente quer dizer nervo comprimido, não só irritado.', 'raciocinio'),
        passo(2, 'carbamazepina', 'Remédio próprio de nervo: carbamazepina.', 'Carbamazepina: dose a confirmar', 'Dose: não confirmada nesta rodada. Interage com anticoncepcional e anticoagulante. Pode dar reação grave de pele.', 'Freia o disparo do nervo. Analgésico comum quase não pega.', 'raciocinio'),
        analgesia(3),
        passo(3, 'casa', 'Neurologia em poucas semanas. Ressonância se tem menos de 40 anos, dois lados ou face dormente.', 'Neurologia', 'Idade de corte: não confirmada nesta rodada.', 'No jovem, pode ser esclerose múltipla.', 'raciocinio')),
      seNaoResponder: [rever('Dor contínua no lugar do choque: dente, seio da face ou zóster.', 'Neuralgia dispara e para.')],
      evitar: [OPIOIDE, evitar('Arrancar dente sem certeza.', 'A dor do trigêmeo imita dente.', 'raciocinio')],
      criteriosAlta: ['Sensibilidade da face normal', 'Exame neurológico normal', 'Consulta marcada'], observacao: observar('Sem tempo mínimo.', 'Não há risco imediato.', 'raciocinio'), transferirSe: ['Face dormente com outro nervo alterado', 'Não consegue comer nem beber'] },

    inespecifica: { destino: 'alta', destinoTexto: 'Alta com analgésico, retorno explicado e consulta em até 1 semana (prazo: regra do app).',
      passos: [].concat(
        analgesia(1), aine(2),
        passo(2, 'medir_pa', 'Pressão alta: trate a dor e meça de novo.', 'Tratar a dor e medir de novo', null, 'A dor sobe a pressão.', 'raciocinio', function (ctx) { return acima(ctx, 'pas', 159) || acima(ctx, 'pad', 99); }),
        passo(3, 'explicar', 'Dizer: "não achei nada grave hoje, e ainda não sei o nome da sua dor".', 'Explicar a dúvida', null, 'Nome errado encerra a busca do próximo colega.', 'raciocinio'),
        passo(3, 'casa', 'Diário da dor e consulta na UBS.', 'Diário e consulta', LIMITE + ' Voltar se: dor que chega ao máximo em segundos, febre, confusão, fraqueza, visão ruim ou vômito que não para.', 'O padrão aparece na segunda e na terceira crise.', 'raciocinio')),
      seNaoResponder: [rever('Não cedeu: recomece pelo tempo de início, pela nuca, pelo olho e pela artéria temporal.', 'São os que mais escapam na primeira olhada.')],
      evitar: [OPIOIDE, evitar('Escrever "enxaqueca" sem critério.', 'O rótulo protege pouco e atrasa muito.', 'raciocinio')],
      criteriosAlta: ['Exame neurológico normal', 'Nenhuma bandeira de alarme', 'Dor controlada', 'Vitais medidos', 'Sabe quando voltar'], observacao: observar('Até a dor ceder.', 'Serve para repetir o exame.', 'raciocinio'), transferirSe: ['Qualquer sinal de alarme novo'] }
  };

  // Alerta e raciocínio não são ação: sem botão "Feito".
  var SEM_ACAO = ['rever', 'sem_aine', 'triptano_falta', 'sulfato_falta', 'sem_sulfato', 'arterite_olho', 'arterite_visao', 'sem_antibiotico', 'anticoag_tvc', 'antitromb_dis', 'pa_avc', 'dexa_edema', 'colirio', 'pa_devagar', 'carbamazepina'];
  Object.keys(CONDUTAS).forEach(function (h) {
    CONDUTAS[h].passos.concat(CONDUTAS[h].seNaoResponder).forEach(function (p) { if (SEM_ACAO.indexOf(p.id) >= 0) { p.acao = false; } });
  });

  // Dias de atestado: regra do app, o médico decide. Zero = quem define é o hospital que recebe.
  function at(dias, porque) { return { dias: dias, porque: porque }; }
  var ATESTADO = {
    enxaqueca: at(1, 'Dia da crise. Se passou de 72 horas, pode precisar de mais um. Regra do app.'),
    tensional: at(1, 'Dia do atendimento. Regra do app.'),
    salvas: at(1, 'Dia do atendimento. Regra do app.'),
    sinusite: at(2, 'Fase de mais dor e febre. Regra do app.'),
    virose_dengue: at(3, 'Cobre a febre e a volta para reavaliar. Dengue confirmada costuma precisar de mais. Regra do app.'),
    abuso_analgesico: at(1, 'Dia do atendimento. A retirada pode piorar a dor por alguns dias. Regra do app.'),
    neuralgia: at(1, 'Dia do atendimento. Regra do app.'),
    trauma_craniano: at(2, 'Repouso relativo de 1 a 2 dias quando não há indicação de tomografia. Regra do app.'),
    inespecifica: at(1, 'Dia do atendimento. Regra do app.')
  };
  HIPOTESES.forEach(function (h) { if (!ATESTADO[h.id]) { ATESTADO[h.id] = at(0, 'Vai para o hospital: o tempo de afastamento é definido lá.'); } });

  function fonte(texto, ano, url) { return { texto: texto, ano: ano, url: url }; }
  var NC = 'não confirmado';
  var FONTES = {
    msdHipo: fonte('Manual MSD, versão profissional: hipoglicemia (glicose 50%, 50 a 100 mL EV)', 'não confirmado', 'https://www.msdmanuals.com/pt/profissional/endocrinologia/diabetes-melito-e-hipoglicemia/hipoglicemia'),
    raciocinio: fonte('Raciocínio clínico do app, sem fonte aberta nesta rodada. A conferir', NC, ''),
    consenso_enx: fonte('Academia Brasileira de Neurologia e Sociedade Brasileira de Cefaleia. Tratamento das crises de enxaqueca: consenso brasileiro (dipirona, paracetamol, sumatriptana, metoclopramida, contraindicações, opioide)', 2016, 'https://www.e-lactancia.org/media/papers/CefaleaBF-ArqNeurops2016.pdf'),
    snnoop: fonte('Do e colaboradores. Lista SNNOOP10 de sinais de alarme na cefaleia, Neurology', 2019, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6340385'),
    aha_hsa: fonte('AHA/ASA. Diretriz de hemorragia subaracnóidea por aneurisma, lida pelo resumo da AAFP de 2024 (regra de Ottawa, tomografia em 6 horas, PAS até 160, tranexâmico)', 2023, 'https://www.aafp.org/afp/2024/0800/practice-guidelines-aneurysmal-subarachnoid-hemorrhage'),
    canadense: fonte('Stiell e colaboradores. Regra canadense de tomografia de crânio, Lancet. Itens conforme o app antigo; original não aberto nesta rodada', 2001, ''),
    einstein_mening: fonte('Hospital Israelita Albert Einstein. Protocolo de meningite bacteriana (dexametasona, ceftriaxona, ampicilina, meropenem)', 2023, 'https://medicalsuite.einstein.br/pratica-medica/Pathways/meningite.pdf'),
    ms_mening: fonte('Ministério da Saúde. Guia de Vigilância em Saúde, 5ª edição, meningites (ceftriaxona 2 g a cada 12 h; não atrasar por exame)', 2021, 'https://web.arapiraca.al.gov.br/wp-content/uploads/2022/11/DoenaMeningoccicaeoutrasMeningitesGuiadeVigilnciaemSade_5ed_21nov21_isbn598147.pdf'),
    sp_mening: fonte('Prefeitura de São Paulo. Fluxograma de meningites bacterianas, versão 6 (isolamento, notificação, contatos)', 2026, 'https://prefeitura.sp.gov.br/documents/d/saude/versao-6_06_03_2026_fluxograma-meningites-bacterianas_revisado-pdf'),
    bsr2020: fonte('British Society for Rheumatology. Diretriz de arterite de células gigantes', 2020, 'https://academic.oup.com/rheumatology/article-pdf/59/3/e1/32529051/kez672.pdf'),
    hcuftm_gest: fonte('HC-UFTM/EBSERH. Manejo das síndromes hipertensivas na gestação, versão 2 (sulfato, nifedipino, hidralazina, alvo de pressão)', 2025, 'https://www.gov.br/hubrasil/pt-br/hospitais-universitarios/regiao-sudeste/hc-uftm/documentos/protocolos-assistenciais/PRT.HCUFTMUMUL.003ManejodasSindromesHipertensivasnaGestacaoversao2.pdf'),
    ms_dengue: fonte('Ministério da Saúde. Fluxograma do manejo clínico da dengue (lido por extrato; ano não informado na página)', NC, 'https://www.gov.br/saude/pt-br/composicao/svsa/coes/arboviroses/publicacoes/fluxograma-do-manejo-clinico-da-dengue.pdf'),
    bula_aciclovir_ev: fonte('Bula do aciclovir injetável, Blau (10 mg/kg, diluição e ajuste renal)', 2021, 'https://blau.com/media/leaflet/6d4d7697-48e4-4db7-89c1-70ec3759211e-4e98dc1a-227c-4c7a-89f9-1b879acdda22/2_Bula_pVq7S08.pdf'),
    einstein_sinus: fonte('Hospital Israelita Albert Einstein. Rinossinusites em adultos', 2025, 'https://medicalsuite.einstein.br/pratica-medica/Pathways/Rinossinusites-em-Adultos.pdf'),
    msd_glaucoma: fonte('Manual MSD, versão profissional: glaucoma de ângulo fechado', 2025, 'https://www.msdmanuals.com/en-nz/professional/eye-disorders/glaucoma/angle-closure-glaucoma'),
    bula_cetoprofeno: fonte('Profenid IV, bula reproduzida em drconsulta.com (consultada no capítulo de dor abdominal)', NC, 'https://drconsulta.com/conteudo/profenid-iv-bula/'),
    app_antigo: fonte('Valor trazido do app antigo (bloco de cefaleia, 21/12/2026), que cita o Tratado de Medicina de Emergência da ABRAMEDE 2025, cap. 3. Livro não conferido nesta rodada', NC, '')
  };

  // ---------- Destino: fonte única ----------
  var LEVES = ['tensional', 'sinusite', 'abuso_analgesico', 'neuralgia', 'inespecifica'];
  // Achado que faz parte do próprio quadro e não barra a alta.
  var ESPERADO = {
    tensional: ['musculatura_cervical', 'dor_pescoco'], sinusite: ['seios_face'], salvas: ['acorda_noite', 'olho_vermelho'], enxaqueca: ['musculatura_cervical', 'dor_pescoco', 'acorda_noite', 'pior_da_vida', 'estado_geral'],
    virose_dengue: ['prova_laco', 'petequias', 'estado_geral'], abuso_analgesico: ['musculatura_cervical', 'acorda_noite', 'piora_deitado'], neuralgia: ['dor_pescoco'], trauma_craniano: ['musculatura_cervical'], inespecifica: ['musculatura_cervical', 'dor_pescoco']
  };
  var ALARMES = ['fraqueza_fala', 'visao_perda', 'visao_dupla', 'confusao', 'convulsao', 'sincope', 'esforco_sexo', 'pior_da_vida', 'piora_deitado', 'acorda_noite', 'mandibula_couro', 'olho_vermelho', 'fumaca_gas', 'sangramento', 'dor_abdominal', 'vomito_persistente'];
  function visivel(x, ctx) { try { return !x.se || !!x.se(ctx); } catch (e) { return false; } }
  function nomePergunta(id) { var p = PERGUNTAS.filter(function (x) { return x.id === id; })[0]; return p ? p.texto : id; }
  function faltaParaAlta(ctx, id) {
    var f = [];
    if (idade(ctx) === null) { f.push('Idade'); }
    if (!homem(ctx) && !mulher(ctx)) { f.push('Sexo'); }
    ['pas', 'pad', 'fc', 'fr', 'spo2', 'tax'].forEach(function (k) { if (sv(ctx, k) === null) { f.push(k); } });
    if (sv(ctx, 'hgt') === null && (tem(ctx, 'diabetes') || consciencia(ctx) || deficit(ctx))) { f.push('hgt'); }
    PERGUNTAS.forEach(function (p) { if (p.essencial && visivel(p, ctx) && !respondida(ctx, p.id)) { f.push(p.id); } });
    EXAME.forEach(function (x) { if (x.essencial && x.sistema !== US && visivel(x, ctx) && !examinado(ctx, x.id)) { f.push(x.id); } });
    if (id === 'virose_dengue' && dengueB(ctx) && !hemogramaVisto(ctx)) { f.push('Hemograma com hematócrito e plaquetas'); }
    return f;
  }
  // Cortes de vitais: regra do app. FC, FR e PA usam a medida atual; exame e alarme, o pior momento.
  function barreirasAlta(ctx, id) {
    var L = [], ok = ESPERADO[id] || [], infec = id === 'virose_dengue' || id === 'sinusite';
    function barra(cond, t) { if (cond) { L.push(t); } }
    barra(acima(ctx, 'fc', 110), 'FC acima de 110 bpm: tratar dor ou febre e medir de novo.');
    barra(abaixo(ctx, 'fc', 50), 'FC abaixo de 50 bpm.');
    barra(acima(ctx, 'fr', 24), 'FR acima de 24 irpm.');
    barra(abaixo(ctx, 'fr', 10), 'FR abaixo de 10 irpm.');
    barra(abaixo(ctx, 'spo2', 94), 'SpO2 abaixo de 94%.');
    barra(emAlgumMomento(ctx, hipotenso), 'Teve PAS abaixo de 90 mmHg.');
    // Pressão muito alta sem lesão: a trava é tratar a dor e medir de novo, não o número final.
    barra(paAlta(ctx) && !(medidas(ctx).length > 0 && sim(ctx, 'dor_controlada')), 'PA de 180 x 120 ou mais: tratar a dor e registrar uma nova medida.');
    barra(emAlgumMomento(ctx, consciencia), 'Alteração da consciência.');
    barra(emAlgumMomento(ctx, function (m) { return acima(m, 'tax', infec ? 39.9 : 37.7); }), infec ? 'Febre de 40 °C ou mais.' : 'Febre que este diagnóstico não explica.');
    barra(!infec && sim(ctx, 'febre'), 'Febre relatada, sem explicação.');
    barra(abaixo(ctx, 'hgt', 70), 'Glicemia abaixo de 70 mg/dL.');
    barra(acima(ctx, 'hgt', 249), 'Glicemia de 250 mg/dL ou mais: tratar antes da alta.');
    barra(nao(ctx, 'dor_controlada'), 'A dor ainda não cedeu.');
    EXAME.forEach(function (x) {
      if (ok.indexOf(x.id) >= 0) { return; }
      barra(emAlgumMomento(ctx, function (m) { return alterado(m, x.id); }), 'Exame alterado: ' + x.alterado.soap);
    });
    ALARMES.forEach(function (k) {
      if (ok.indexOf(k) >= 0) { return; }
      barra(emAlgumMomento(ctx, function (m) { return sim(m, k); }), 'Resposta que ainda precisa de explicação: ' + nomePergunta(k));
    });
    barra(gestante(ctx) && ['inespecifica', 'neuralgia', 'trauma_craniano', 'virose_dengue'].indexOf(id) >= 0, 'Gestante: discutir com a obstetrícia antes da alta.');
    barra(lab(ctx, 'plaquetas') !== null && lab(ctx, 'plaquetas') < 100000, 'Plaquetas abaixo de 100.000 (regra do app).');
    barra(lab(ctx, 'hematocrito') !== null && lab(ctx, 'hematocrito') > (homem(ctx) ? 50 : 44) && dengue(ctx), 'Hematócrito alto na suspeita de dengue (corte: regra do app).');
    barra(lab(ctx, 'vhs') !== null && lab(ctx, 'vhs') >= 50 && anos(ctx, 50) && !habitual(ctx), 'VHS de 50 ou mais com dor nova depois dos 50: rever arterite (corte: regra do app).');
    barra(lab(ctx, 'sodio') !== null && lab(ctx, 'sodio') < 125, 'Sódio abaixo de 125 mEq/L (regra do app).');
    return L;
  }
  function gravidade(id) { var h = HIPOTESES.filter(function (x) { return x.id === id; })[0]; return h ? h.gravidade : null; }
  function calcularDestino(ctx, id) {
    var c = id && Object.prototype.hasOwnProperty.call(CONDUTAS, id) ? CONDUTAS[id] : null;
    var faltam = faltaParaAlta(ctx, id), motivos = [], transfere = false, aberto = false;
    REDFLAGS.forEach(function (f) {
      if (f.duvida ? f.quando(ctx) : emAlgumMomento(ctx, f.quando)) { motivos.push(f.texto); if (f.duvida) { aberto = true; } else { transfere = true; } }
    });
    var fechados = CRITERIOS.filter(function (k) { return gravidade(k.hipotese) === 'grave' && emAlgumMomento(ctx, k.quando); });
    function saida(d, texto) { return { destino: d, texto: texto, motivos: motivos, faltam: faltam }; }

    if (!c) {
      if (transfere || fechados.length) { return saida('transferencia', 'Transferir: há sinal de alarme, mesmo sem hipótese fechada. Acionar já.'); }
      if (aberto) { return saida('observacao', 'Observar até responder o que ficou em aberto.'); }
      return saida('a_definir', respondida(ctx, 'inicio') ? 'Ainda não há hipótese principal.' : 'Falta saber em quanto tempo a dor chegou ao máximo.');
    }
    if (gravidade(id) === 'grave') {
      var fechou = CRITERIOS.some(function (k) { return k.hipotese === id && emAlgumMomento(ctx, k.quando); });
      if (fechou || transfere) { return saida('transferencia', c.destinoTexto); }
      if (sv(ctx, 'pas') === null) { return saida('a_definir', 'Falta medir a pressão.'); }
      return saida('observacao', 'A hipótese é possível, mas o quadro ainda não fecha. Complete o que falta e combine a imagem com a referência.');
    }
    if (transfere || fechados.length) {
      fechados.forEach(function (k) { if (motivos.indexOf(k.titulo + '.') < 0) { motivos.push(k.titulo + '.'); } });
      if (id === 'trauma_craniano' && emAlgumMomento(ctx, traumaGrave)) { return saida('transferencia', 'Transferir para tomografia de crânio.'); }
      if (id === 'virose_dengue' && dengueAlarme(ctx).length) { return saida('transferencia', 'Transferir: suspeita de dengue com sinal de alarme. Soro na veia enquanto espera.'); }
      return saida('transferencia', LEVES.indexOf(id) >= 0 ? 'Há sinal de alarme que este diagnóstico não explica. Rever a hipótese e acionar a transferência.' : 'Transferir: há sinal de gravidade. Tratar e acionar a vaga ao mesmo tempo.');
    }
    motivos = motivos.concat(barreirasAlta(ctx, id));
    if (aberto || motivos.length) { return saida('observacao', 'Observar: ainda não pode ir por causa disto: ' + (motivos.length ? motivos[0] : 'ponto em aberto, ver abaixo.')); }
    if (faltam.length) { return saida('a_definir', 'A alta depende dos dados que faltam.'); }
    return saida('alta', id === 'trauma_craniano' ? 'Alta com acompanhante por 24 horas e orientação escrita.' : id === 'salvas' ? 'Alta depois da crise, com neurologia marcada.' : c.destinoTexto + (paAlta(ctx) ? ' A pressão segue alta sem lesão: UBS em poucos dias para ajustar o remédio.' : ''));
  }

  // ---------- Montagem ----------
  // Hipótese só entra na lista se o caso permite. Critério fechado e red flag continuam valendo por conta própria.
  function soSe(fn) { return function (ctx) { return !trauma(ctx) && !!fn(ctx); }; }
  var CABE = {
    hsa: function (ctx) { return hsa(ctx) || (!trauma(ctx) && !habitual(ctx) && !nao(ctx, 'pico_1h') && (forte(ctx) || !respondida(ctx, 'intensidade')) && !op(ctx, 'inicio', 'semanas')); },
    avc: function (ctx) { return deficit(ctx) || !(nao(ctx, 'fraqueza_fala') && normal(ctx, 'forca_face_fala')); },
    meningite: function (ctx) { return meningite(ctx) || febreQ(ctx) || imuno(ctx) || consciencia(ctx) || alterado(ctx, 'rigidez_nuca'); },
    hipertensao_intracraniana: soSe(function (ctx) { return hic(ctx) || lento(ctx) || olhoTorto(ctx); }),
    trombose_venosa: soSe(function (ctx) { return tvc(ctx) || (riscoTvc(ctx) && !habitual(ctx)) || (sim(ctx, 'convulsao') && lento(ctx)); }),
    disseccao_cervical: function (ctx) { return sim(ctx, 'dor_pescoco') || alterado(ctx, 'pupilas'); },
    arterite_temporal: soSe(function (ctx) { return anos(ctx, 50) && !habitual(ctx); }),
    glaucoma_agudo: soSe(function (ctx) { return glaucoma(ctx) || (!nao(ctx, 'olho_vermelho') && (op(ctx, 'local', 'olho') || sim(ctx, 'visao_perda') || sim(ctx, 'olho_vermelho'))); }),
    intoxicacao_co: co,
    emergencia_hipertensiva: function (ctx) { return paAlta(ctx) && !preEcl(ctx) && !(normal(ctx, 'consciencia') && nao(ctx, 'visao_perda') && !sim(ctx, 'convulsao')); },
    pre_eclampsia: preEcl,
    trauma_craniano: trauma,
    enxaqueca: soSe(function (ctx) { return !febreQ(ctx) && !abuso(ctx); }),
    salvas: soSe(function (ctx) { return sim(ctx, 'lacrimeja') || op(ctx, 'local', 'olho'); }),
    virose_dengue: febreQ,
    tensional: soSe(function (ctx) { return !febreQ(ctx) && !abuso(ctx); }),
    sinusite: function (ctx) { return !nao(ctx, 'secrecao_nasal') && (sim(ctx, 'secrecao_nasal') || op(ctx, 'local', 'testa_face')); },
    abuso_analgesico: abuso,
    neuralgia: soSe(function (ctx) { return op(ctx, 'tipo', 'pontada_choque'); })
  };
  HIPOTESES.forEach(function (h) { if (CABE[h.id]) { h.cabe = CABE[h.id]; } if (h.id === 'pre_eclampsia') { h.sexo = 'F'; } });

  RR.queixas[ID] = {
    id: ID,
    sistema: 'Neurológico',
    nome: 'Cefaleia',
    visao: 'A pergunta é uma só: a dor é a doença, ou é o aviso de outra? Quase sempre é a doença: enxaqueca e tensional, que se tratam e vão para casa. O aviso aparece em poucos sinais: começo em segundos, febre, fraqueza, confusão, visão que some, dor nova depois dos 50, gestação, câncer ou defesa baixa, e trauma. Exame neurológico normal e dor de sempre dispensam tomografia. Pressão alta sozinha não explica dor de cabeça: trate a dor e meça de novo.',
    perguntasMax: 12,
    tempos: [],                          // a pergunta "inicio" faz esse papel
    refazer: ['dor_controlada', 'vomito_persistente'],
    refazerExame: ['consciencia', 'pupilas', 'forca_face_fala', 'rigidez_nuca', 'reflexo_patelar'],
    semHipotese: 'inespecifica',
    // O que trava a conclusão, na ordem: sem exame neurológico não há conclusão benigna. No grave que já tem tratamento definido, nada trava.
    antesDeConcluir: function (ctx) {
      if (graveFechado(ctx)) { return []; }
      var L = ['consciencia', 'forca_face_fala', 'pupilas', 'rigidez_nuca', 'marcha_equilibrio'].filter(function (id) { return !examinado(ctx, id); });
      // Depois do exame: é aqui, falando com a referência, que se responde sobre a imagem.
      if (!L.length && (pedeImagem(ctx) || (salvas(ctx) && !habitual(ctx))) && !imagemResolvida(ctx) && !op(ctx, 'imagem_combinada', 'marcada')) { L.push('imagem_combinada'); }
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
    sintomasAtuais: ['intensidade', 'confusao', 'vomito_persistente', 'dor_controlada'],
    snnoop: snnoop,
    ottawa: ottawa,
    tcItens: tcItens,
    dengue: dengue,
    dengueAlarme: dengueAlarme,
    dengueB: dengueB,
    sinusiteBact: sinusiteBact,
    semAine: semAine,
    impedeTriptano: impedeTriptano,
    pedeImagem: pedeImagem,
    atestado: ATESTADO,
    fontes: FONTES
  };
})();
