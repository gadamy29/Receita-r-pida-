window.RR = window.RR || {}; RR.queixas = RR.queixas || {}; RR.exames = RR.exames || {}; RR.documentos = RR.documentos || {};

/* Diarreia e vômito no adulto. Conteúdo clínico, sem tela.
   Todas as doses estão "a conferir". "não confirmado" = não achei na fonte que consegui abrir.
   "Regra do app" = escolha nossa, sem diretriz. O campo fonte traz um id de fontes.
   Coração do capítulo: vômito sem diarreia não é gastroenterite até prova em contrário. */
(function () {
  'use strict';
  var ID = 'diarreia';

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
  function peso(ctx) { var p = numero(parte(ctx, 'pac').peso); return p !== null && p > 0 && p <= 300 ? p : null; }
  function ig(ctx) { return numero(parte(ctx, 'pac').igSemanas); }
  function gestante(ctx) { return (parte(ctx, 'pac').gestante === true || op(ctx, 'teste_gravidez', 'positivo')) && !homem(ctx); }
  function amamenta(ctx) { return parte(ctx, 'pac').amamentando === true && !homem(ctx); }
  function fertil(ctx) { return mulher(ctx) && !(parte(ctx, 'pac').gestante === true) && anos(ctx, 12) && !anos(ctx, 56); }
  // Gravidez que ainda não foi afastada.
  function prenhe(ctx) { return gestante(ctx) || (fertil(ctx) && !op(ctx, 'teste_gravidez', 'negativo') && (sim(ctx, 'atraso_menstrual') || soVomito(ctx))); }
  function fixa(t) { return function () { return t; }; }
  function br(n, casas) { var f = Math.pow(10, casas); return String(Math.round(n * f) / f).replace('.', ','); }

  // ---------- Reavaliação: o risco usa o pior momento ----------
  function medidas(ctx) { return ctx && Array.isArray(ctx.medidas) ? ctx.medidas.filter(Boolean) : []; }
  function momentos(ctx) {
    var agora = parte(ctx, 'r'), fixas = {};
    // Resposta que esclarece o passado vale também para a medida anterior.
    ['glasgow_habitual', 'teste_gravidez', 'cetona', 'raia_vomito', 'sangue_muito', 'tontura_curta'].forEach(function (k) { if (agora[k]) { fixas[k] = agora[k]; } });
    return [ctx || {}].concat(medidas(ctx).map(function (m) {
      return Object.assign({}, ctx, { sv: m.sv || {}, e: m.e || {}, r: Object.assign({}, m.r || agora, fixas), c: m.c || parte(ctx, 'c') });
    }));
  }
  function emAlgumMomento(ctx, fn) { return momentos(ctx).some(function (c) { return !!fn(c); }); }
  function minutos(h) { var p = /^(\d{1,2}):(\d{2})/.exec(String(h || '')); return p ? Number(p[1]) * 60 + Number(p[2]) : null; }

  // ---------- O que ele tem ----------
  function diarreia(ctx) { return op(ctx, 'principal', 'so_diarreia') || op(ctx, 'principal', 'os_dois'); }
  function vomito(ctx) { return op(ctx, 'principal', 'so_vomito') || op(ctx, 'principal', 'os_dois'); }
  function soVomito(ctx) { return op(ctx, 'principal', 'so_vomito'); }
  function muitas(ctx) { return op(ctx, 'evacuacoes', 'de_6_a_10') || op(ctx, 'evacuacoes', 'mais_10'); }
  function longa(ctx) { return op(ctx, 'inicio', '14_dias_ou_mais'); }
  function febreQ(ctx) { return sim(ctx, 'febre') || acima(ctx, 'tax', 37.7); }
  function febreAlta(ctx) { return acima(ctx, 'tax', 38.4) || (sim(ctx, 'febre') && sim(ctx, 'calafrio_forte')); }
  function comDor(ctx) { return sim(ctx, 'dor_abdominal') || febreQ(ctx) || sim(ctx, 'cefaleia_forte'); }

  // ---------- Gravidade ----------
  function pam(ctx) { var s = sv(ctx, 'pas'), d = sv(ctx, 'pad'); return s === null || d === null ? null : (s + 2 * d) / 3; }
  function pressaoBaixa(ctx) { var m = pam(ctx); return abaixo(ctx, 'pas', 90) || (m !== null && m < 65); }
  // PAM baixa sozinha, em jovem com perfusão e consciência normais: medir de novo antes de chamar de choque (regra do app).
  function paIsolada(ctx) {
    return pressaoBaixa(ctx) && !abaixo(ctx, 'pas', 90) && normal(ctx, 'perfusao') && normal(ctx, 'consciencia') && !consciencia(ctx) && !anos(ctx, 60) && !tem(ctx, 'has') && !gestante(ctx) && sv(ctx, 'fc') !== null && !acima(ctx, 'fc', 100);
  }
  function hipotenso(ctx) { return pressaoBaixa(ctx) && !paIsolada(ctx); }
  function malPerfundido(ctx) { return hipotenso(ctx) || alterado(ctx, 'perfusao'); }
  function consciencia(ctx) { return (alterado(ctx, 'consciencia') || abaixo(ctx, 'glasgow', 15) || sim(ctx, 'confusao')) && !sim(ctx, 'glasgow_habitual'); }
  function imuno(ctx) { return algumDe(ctx, ['imunossupressao', 'hiv', 'corticoide_cronico', 'cancer_ativo', 'quimio_recente']); }
  // Coração, rim ou idade: soro em etapa pequena, com ausculta.
  function cuidado(ctx) { return algumDe(ctx, ['cardiopatia', 'drc', 'dialise']) || anos(ctx, 65); }
  function rimDoente(ctx) { return algumDe(ctx, ['drc', 'dialise']) || labAcima(ctx, 'creatinina', 1.5); }
  function figado(ctx) { return tem(ctx, 'hepatopatia') || sim(ctx, 'figado_doente'); }

  // ---------- Desidratação: planos do Ministério da Saúde ----------
  // Dois ou mais sinais: plano B. Má perfusão, ou sonolência com sinal de seco: plano C. No idoso a prega da pele engana e não conta.
  function sinaisSeco(ctx) {
    var L = [];
    function i(cond, t) { if (cond) { L.push(t); } }
    i(alterado(ctx, 'mucosas_hidratacao'), 'boca seca');
    i(alterado(ctx, 'turgor') && !anos(ctx, 65), 'prega que demora a voltar');
    i(sim(ctx, 'urina_pouca'), 'urina pouca');
    i(sim(ctx, 'tontura_levantar'), 'tontura ao levantar');
    i(alterado(ctx, 'estado_geral'), 'abatido');
    i(acima(ctx, 'fc', 110) || (acima(ctx, 'fc', 100) && !febreQ(ctx)), 'pulso rápido');
    return L;
  }
  function plano(ctx) {
    var n = sinaisSeco(ctx).length;
    if (malPerfundido(ctx) || (consciencia(ctx) && n > 0)) { return 'C'; }
    if (n >= 2) { return 'B'; }
    return examinado(ctx, 'mucosas_hidratacao') && examinado(ctx, 'perfusao') ? 'A' : null;
  }
  function naoSegura(ctx) { return nao(ctx, 'bebe_bem') || (sim(ctx, 'vomita_tudo') && !sim(ctx, 'bebe_bem')); }

  // ---------- Coração ----------
  function riscoCoracao(ctx) { return anos(ctx, 40) || algumDe(ctx, ['diabetes', 'insulina', 'cardiopatia']); }
  function infarto(ctx) { return op(ctx, 'ecg_resultado', 'isquemia') || op(ctx, 'ecg_repetido', 'isquemia'); }
  function pedeEcg(ctx) {
    return sim(ctx, 'dor_peito_suor') || (soVomito(ctx) && riscoCoracao(ctx)) || (vomito(ctx) && (tem(ctx, 'digital') || abaixo(ctx, 'fc', 50))) || (vomito(ctx) && malPerfundido(ctx) && riscoCoracao(ctx)) ||
      labAbaixo(ctx, 'potassio', 3) || labAcima(ctx, 'potassio', 5.5);
  }
  function ecgLido(ctx) { return respondida(ctx, 'ecg_resultado') && !op(ctx, 'ecg_resultado', 'nao_feito'); }
  function pedeEcg2(ctx) { return sim(ctx, 'dor_peito_suor') && op(ctx, 'ecg_resultado', 'normal'); }
  function tropoNormal(ctx) { var l = parte(ctx, 'lab'); return l.troponina === 'normal' || l.troponina_teste === 'negativo'; }

  // ---------- Diabetes ----------
  function diabetico(ctx) { return algumDe(ctx, ['diabetes', 'insulina', 'isglt2', 'metformina']); }
  function funda(ctx) { return alterado(ctx, 'halito_respiracao'); }
  function acido(ctx) { return labAbaixo(ctx, 'ph', 7.3) || labAbaixo(ctx, 'bicarbonato', 18); }
  // Com isglt2 a glicemia pode vir quase normal: o vômito já pede a cetona.
  function pedeCetona(ctx) {
    return acima(ctx, 'hgt', 249) || funda(ctx) || (diabetico(ctx) && (acima(ctx, 'hgt', 199) || acima(ctx, 'fr', 22))) || ((tem(ctx, 'isglt2') || tem(ctx, 'insulina')) && vomito(ctx)) || (tem(ctx, 'isglt2') && naoSegura(ctx));
  }
  function cetonaPos(ctx) { var v = lab(ctx, 'cetona_sangue'); return op(ctx, 'cetona', 'positiva') || (v !== null && v >= 3); }
  function cetoacidose(ctx) {
    var pista = diabetico(ctx) || acima(ctx, 'hgt', 199);
    if (cetonaPos(ctx) && pista) { return true; }
    if (acido(ctx) && pista && !op(ctx, 'cetona', 'negativa')) { return true; }
    if (op(ctx, 'cetona', 'negativa')) { return false; }
    if (pista && funda(ctx)) { return true; }
    return acima(ctx, 'hgt', 249) && (acima(ctx, 'fr', 22) || alterado(ctx, 'mucosas_hidratacao') || consciencia(ctx) || sim(ctx, 'vomita_tudo') || malPerfundido(ctx));
  }

  // ---------- Barriga ----------
  function peritonio(ctx) { return alterado(ctx, 'defesa'); }
  function vascular(ctx) { return anos(ctx, 60) || tem(ctx, 'fibrilacao_atrial') || (tem(ctx, 'cardiopatia') && anos(ctx, 50)); }
  function isquemia(ctx) { return vascular(ctx) && (sim(ctx, 'desproporcional') || (sim(ctx, 'dor_forte_continua') && (sim(ctx, 'sangue_fezes') || tem(ctx, 'fibrilacao_atrial')))); }
  function obstrucao(ctx) {
    return alterado(ctx, 'hernia') || (sim(ctx, 'parou_gases') && !diarreia(ctx) && vomito(ctx)) || (alterado(ctx, 'distensao') && !diarreia(ctx) && (sim(ctx, 'vomito_verde') || sim(ctx, 'parou_gases'))) || (sim(ctx, 'parou_gases') && alterado(ctx, 'distensao'));
  }
  function abdome(ctx) { return peritonio(ctx) || isquemia(ctx) || (alterado(ctx, 'abdome_dor') && (sim(ctx, 'dor_forte_continua') || sim(ctx, 'dor_num_ponto'))) || (alterado(ctx, 'ictericia') && febreQ(ctx)); }
  function abdomeAberto(ctx) { return !abdome(ctx) && !obstrucao(ctx) && (sim(ctx, 'dor_forte_continua') || sim(ctx, 'dor_num_ponto') || alterado(ctx, 'abdome_dor') || alterado(ctx, 'distensao') || (soVomito(ctx) && sim(ctx, 'vomito_verde'))); }

  // ---------- Sangue ----------
  function riscoSangrar(ctx) { return algumDe(ctx, ['anticoagulante', 'antiagregante', 'hepatopatia', 'ulcera_previa', 'anti_inflamatorio']) || anos(ctx, 60) || sim(ctx, 'figado_doente'); }
  // Raia depois de muito vômito, em jovem estável sem risco: arranhão do esôfago, observar.
  function soRaia(ctx) { return sim(ctx, 'vomito_sangue') && sim(ctx, 'raia_vomito') && !riscoSangrar(ctx) && !sim(ctx, 'fezes_pretas') && !malPerfundido(ctx); }
  function hemorragia(ctx) {
    return (sim(ctx, 'vomito_sangue') && !soRaia(ctx)) || (sim(ctx, 'fezes_pretas') && !normal(ctx, 'toque_retal')) || alterado(ctx, 'toque_retal') || sim(ctx, 'sangue_muito');
  }

  // ---------- Cabeça e ouvido ----------
  function botulismo(ctx) { return sim(ctx, 'visao_alterada') && !sim(ctx, 'alcool') && (sim(ctx, 'comida_suspeita') || sim(ctx, 'fraqueza_fala') || alterado(ctx, 'forca_face_fala')); }
  function meningite(ctx) { return alterado(ctx, 'rigidez_nuca') || (febreQ(ctx) && sim(ctx, 'cefaleia_forte') && consciencia(ctx)); }
  function central(ctx) { return alterado(ctx, 'nistagmo') || alterado(ctx, 'marcha_equilibrio') || alterado(ctx, 'impulso_cabeca'); }
  function deficit(ctx) { return alterado(ctx, 'forca_face_fala') || (sim(ctx, 'fraqueza_fala') && !normal(ctx, 'forca_face_fala')); }
  function neurologico(ctx) {
    return meningite(ctx) || botulismo(ctx) || deficit(ctx) || (sim(ctx, 'tontura_gira') && central(ctx)) || (sim(ctx, 'trauma_cabeca') && vomito(ctx)) || (sim(ctx, 'cefaleia_forte') && soVomito(ctx) && (consciencia(ctx) || acima(ctx, 'pas', 179))) ||
      (soVomito(ctx) && consciencia(ctx) && !malPerfundido(ctx) && !cetoacidose(ctx) && !intoxicacao(ctx) && !abaixo(ctx, 'hgt', 70));
  }

  // ---------- Venenos e remédios ----------
  function colinergica(ctx) { return alterado(ctx, 'pupilas_saliva'); }
  function digitalica(ctx) { return tem(ctx, 'digital') && vomito(ctx) && (abaixo(ctx, 'fc', 60) || op(ctx, 'ecg_resultado', 'outro') || sim(ctx, 'visao_alterada')); }
  function litica(ctx) { return tem(ctx, 'litio') && (consciencia(ctx) || alterado(ctx, 'marcha_equilibrio') || sim(ctx, 'fraqueza_fala')); }
  function metanol(ctx) { return sim(ctx, 'alcool') && (sim(ctx, 'visao_alterada') || (funda(ctx) && !diabetico(ctx))); }
  function intoxicacao(ctx) { return sim(ctx, 'veneno') || colinergica(ctx) || digitalica(ctx) || litica(ctx) || metanol(ctx) || (tem(ctx, 'metformina') && acido(ctx) && op(ctx, 'cetona', 'negativa')); }

  // ---------- Adrenal, sais ----------
  function adrenal(ctx) { return (sim(ctx, 'parou_corticoide') && (vomito(ctx) || malPerfundido(ctx) || abaixo(ctx, 'hgt', 70) || labAbaixo(ctx, 'sodio', 130))) || (tem(ctx, 'corticoide_cronico') && (malPerfundido(ctx) || naoSegura(ctx) || abaixo(ctx, 'hgt', 70))); }
  function eletrolitico(ctx) {
    return labAbaixo(ctx, 'potassio', 3) || labAcima(ctx, 'potassio', 5.9) || labAbaixo(ctx, 'sodio', 125) || labAcima(ctx, 'sodio', 155) || (op(ctx, 'ecg_resultado', 'outro') && !digitalica(ctx) && (sim(ctx, 'fraqueza_caibra') || muitas(ctx) || rimDoente(ctx)));
  }

  // ---------- Infecção ----------
  function infeccao(ctx) { return febreQ(ctx) || sim(ctx, 'calafrio_forte') || abaixo(ctx, 'tax', 36); }
  function disfuncoes(ctx) {
    var L = [];
    function i(cond, t) { if (cond) { L.push(t); } }
    i(hipotenso(ctx), 'pressão baixa');
    i(alterado(ctx, 'perfusao'), 'enchimento capilar lento');
    i(consciencia(ctx), 'consciência alterada');
    i(abaixo(ctx, 'spo2', tem(ctx, 'dpoc') ? 88 : 90), 'saturação baixa');
    i(labAcima(ctx, 'creatinina', 2) && !algumDe(ctx, ['drc', 'dialise']), 'creatinina acima de 2,0');
    i(labAbaixo(ctx, 'plaquetas', 100000), 'plaquetas abaixo de 100.000');
    i(labAcima(ctx, 'lactato', 2) && !labAcima(ctx, 'lactato', 20), 'lactato acima de 2');
    return L;
  }
  function neutropenia(ctx) { return tem(ctx, 'quimio_recente') && infeccao(ctx); }
  function sepse(ctx) { return neutropenia(ctx) || (disfuncoes(ctx).length > 0 && infeccao(ctx)) || (imuno(ctx) && malPerfundido(ctx)); }
  function crise(ctx) { return tem(ctx, 'doenca_inflamatoria_intestinal') && diarreia(ctx) && (sim(ctx, 'sangue_fezes') || muitas(ctx) || febreQ(ctx) || alterado(ctx, 'distensao')); }
  function colera(ctx) { return diarreia(ctx) && sim(ctx, 'agua_de_arroz') && (op(ctx, 'evacuacoes', 'mais_10') || plano(ctx) === 'C' || sim(ctx, 'viagem_enchente')); }
  function hipovolemia(ctx) { return (diarreia(ctx) || vomito(ctx)) && plano(ctx) === 'C' && !hemorragia(ctx) && !infarto(ctx); }
  function clostri(ctx) {
    return diarreia(ctx) && !longa(ctx) && (sim(ctx, 'antibiotico_3_meses') || sim(ctx, 'internacao_recente')) && (muitas(ctx) || febreQ(ctx) || sim(ctx, 'sangue_fezes') || sim(ctx, 'internacao_recente') || labAcima(ctx, 'leucocitos', 14999));
  }
  function clostriGrave(ctx) { return clostri(ctx) && (malPerfundido(ctx) || alterado(ctx, 'distensao') || labAcima(ctx, 'leucocitos', 14999) || (labAcima(ctx, 'creatinina', 1.5) && !algumDe(ctx, ['drc', 'dialise']))); }
  function clostriFulminante(ctx) { return clostri(ctx) && (malPerfundido(ctx) || alterado(ctx, 'distensao')); }
  function inflamatoria(ctx) { return diarreia(ctx) && !longa(ctx) && !clostri(ctx) && (sim(ctx, 'sangue_fezes') || febreAlta(ctx)); }
  // Sangue sem febre: pode ser a Escherichia coli da toxina. Antibiótico solta mais toxina.
  function toxinaShiga(ctx) { return diarreia(ctx) && sim(ctx, 'sangue_fezes') && !febreQ(ctx); }
  function indicaAtb(ctx) {
    if (!diarreia(ctx) || clostri(ctx) || longa(ctx)) { return false; }
    if (colera(ctx)) { return true; }
    if (toxinaShiga(ctx) && !imuno(ctx)) { return false; }
    return (sim(ctx, 'sangue_fezes') && febreQ(ctx)) || (imuno(ctx) && (sim(ctx, 'sangue_fezes') || febreQ(ctx))) || (sim(ctx, 'viagem_enchente') && febreAlta(ctx));
  }
  function gravidezVomito(ctx) { return gestante(ctx) && soVomito(ctx) && !(ig(ctx) !== null && ig(ctx) >= 20); }
  function hiperemese(ctx) { return gravidezVomito(ctx); }
  function hiperGrave(ctx) { return gravidezVomito(ctx) && (naoSegura(ctx) || sim(ctx, 'perda_peso') || op(ctx, 'cetona', 'positiva') || plano(ctx) === 'B' || plano(ctx) === 'C'); }
  function ectopica(ctx) { return prenhe(ctx) && !(ig(ctx) !== null && ig(ctx) >= 20) && (sim(ctx, 'dor_forte_continua') || peritonio(ctx) || (sim(ctx, 'dor_num_ponto') && alterado(ctx, 'abdome_dor'))); }
  function gestacaoTardia(ctx) { return gestante(ctx) && ig(ctx) !== null && ig(ctx) >= 20; }
  function preEclampsia(ctx) { return gestacaoTardia(ctx) && (acima(ctx, 'pas', 139) || acima(ctx, 'pad', 89) || sim(ctx, 'cefaleia_forte') || (vomito(ctx) && sim(ctx, 'dor_forte_continua'))); }

  // ---------- Benignas ----------
  function graveFechado(ctx) {
    return hemorragia(ctx) || infarto(ctx) || intoxicacao(ctx) || neurologico(ctx) || cetoacidose(ctx) || adrenal(ctx) || abdome(ctx) || obstrucao(ctx) || sepse(ctx) || crise(ctx) || colera(ctx) || hipovolemia(ctx) || eletrolitico(ctx) || ectopica(ctx) || preEclampsia(ctx);
  }
  function vertigem(ctx) { return sim(ctx, 'tontura_gira') && soVomito(ctx) && normal(ctx, 'nistagmo') && normal(ctx, 'marcha_equilibrio') && normal(ctx, 'forca_face_fala') && !sim(ctx, 'cefaleia_forte') && !graveFechado(ctx); }
  function toxina(ctx) { return vomito(ctx) && sim(ctx, 'comida_suspeita') && !febreQ(ctx) && !sim(ctx, 'sangue_fezes') && (op(ctx, 'inicio', 'ate_6h') || sim(ctx, 'outros_doentes')) && !longa(ctx) && !clostri(ctx) && !graveFechado(ctx); }
  function gastro(ctx) { return diarreia(ctx) && respondida(ctx, 'inicio') && !longa(ctx) && !inflamatoria(ctx) && !clostri(ctx) && !toxina(ctx) && !graveFechado(ctx); }

  // ---------- Hipóteses ----------
  function hip(id, nome, cid, gravidade, resumo, mecanismo, aFavor, contra, enganos) {
    return { id: id, nome: nome, cid: cid, gravidade: gravidade, resumo: resumo, mecanismo: mecanismo, aFavor: aFavor, contra: contra, enganos: enganos };
  }
  var HIPOTESES = [
    hip('gastroenterite', 'Gastroenterite aguda', 'A09', 'leve', 'Diarreia aquosa, com vômito, de poucos dias. Casa com soro por boca.',
      'O vírus derruba as pontas da mucosa que absorvem água, e o intestino passa a secretar. Mas a porta que puxa sal junto com açúcar continua aberta: por isso o soro por boca funciona.',
      ['Diarreia aquosa', 'Cólica que passa ao evacuar', 'Alguém doente em casa'], ['Vômito sem diarreia', 'Dor que não passa', 'Sangue nas fezes'], 'Apendicite, isquemia no idoso e cetoacidose. É o rótulo que mais esconde doença.'),
    hip('intoxicacao_alimentar', 'Intoxicação alimentar por toxina', 'A05.9', 'leve', 'Vômito poucas horas depois de comer, com outros iguais. Passa em cerca de um dia.',
      'A bactéria deixou a toxina pronta na comida. Ela não precisa crescer em ninguém: chega ao estômago e já dispara o vômito. Por isso é rápido, sem febre, e antibiótico não serve.',
      ['Horas depois da comida', 'Vários doentes', 'Sem febre'], ['Febre', 'Visão dupla ou fraqueza: pense em botulismo'], 'Infarto, gravidez e agrotóxico, que também começam de repente.'),
    hip('vomito_sem_causa', 'Vômito sem causa definida', 'R11', 'leve', 'Vômito sem diarreia, com tudo o que é grave já olhado. Casa com retorno em 24 horas.',
      'O centro do vômito recebe fio de todo lado: coração, ouvido, cérebro, útero, intestino e sangue. Se nenhum deles falou hoje, o tempo pode mostrar.',
      ['ECG, glicemia e gravidez já vistos', 'Barriga mole', 'Exame normal'], ['Qualquer sinal de alarme', 'Vômito que não para'], 'O primeiro dia da gastroenterite, da apendicite, da hepatite e da obstrução.'),
    hip('diarreia_inflamatoria', 'Diarreia inflamatória ou disenteria', 'A09 (Shigella: A03.9; Campylobacter: A04.5; Salmonella: A02.0; ameba: A06.0)', 'moderada', 'Sangue nas fezes ou febre alta. Antibiótico só quando os dois se juntam, ou se a defesa é baixa.',
      'A bactéria entra na parede do cólon e a fere: sai sangue e muco, em pouca quantidade e com vontade que não passa. Uma delas, a Escherichia coli da toxina, sangra sem febre, e o antibiótico faz ela soltar mais veneno.',
      ['Sangue ou muco', 'Febre alta', 'Vontade de evacuar que não passa'], ['Diarreia só aquosa e volumosa'], 'Crise de colite, isquemia do cólon e hemorroida com diarreia.'),
    hip('colera_grave', 'Cólera ou diarreia com perda maciça', 'A00.9', 'grave', 'Fezes como água de arroz, sem parar. Pode perder litros em horas. O soro salva.',
      'A toxina abre a torneira de cloro da mucosa e a água vai atrás. O intestino está inteiro: não há sangue nem febre, só água com sal indo embora.',
      ['Água de arroz', 'Mais de 10 evacuações', 'Câimbras', 'Viagem'], ['Sangue ou febre'], 'Outras diarreias secretoras e o agrotóxico, que também dá diarreia com câimbra.'),
    hip('clostridioides', 'Colite por Clostridioides difficile', 'A04.7', 'moderada', 'Diarreia depois de antibiótico ou internação. Parar o antibiótico já é tratamento.',
      'O antibiótico matou a flora que ocupava o espaço. Sobra o Clostridioides, que cresce e solta toxina na parede do cólon.',
      ['Antibiótico em 3 meses', 'Internação recente', 'Leucócitos altos'], ['Só fezes moles, poucas, durante o antibiótico'], 'Diarreia simples do antibiótico e colite isquêmica. Barriga que incha com menos diarreia é piora.'),
    hip('diarreia_persistente', 'Diarreia persistente ou crônica', 'K52.9 (parasita: B82.9; Giardia: A07.1)', 'moderada', 'Duas semanas ou mais. Vírus já teria passado: investigar, sem antibiótico às cegas.',
      'Alguma coisa mantém o intestino doente: parasita, defesa baixa, inflamação própria, tireoide acelerada, remédio ou falta de enzima.',
      ['14 dias ou mais', 'Perda de peso', 'Água não tratada'], ['Começou há poucos dias'], 'Câncer de cólon e fezes presas que vazam em volta, no idoso.'),
    hip('doenca_inflamatoria', 'Crise grave de colite', 'K51.9 (Crohn: K50.9)', 'grave', 'Já tem doença inflamatória do intestino e piorou, com sangue ou muitas evacuações. Hospital.',
      'A defesa ataca a parede do cólon. Inflamada demais, ela perde força, dilata e pode furar. O corticoide que ele usa esconde a barriga dura.',
      ['6 ou mais evacuações com sangue', 'Pulso acima de 90', 'Febre'], ['Diarreia leve, sem sangue'], 'Infecção por cima da doença, sobretudo Clostridioides.'),
    hip('hipovolemia', 'Desidratação grave', 'E86 (choque: R57.1)', 'grave', 'Perdeu tanto líquido que a pele já não recebe sangue. Soro na veia agora.',
      'A água sai do vaso para o intestino. O corpo fecha pele e rim para proteger cérebro e coração. Quando a pressão cai, a reserva acabou.',
      ['Enchimento lento', 'Sonolência', 'Urina parada', 'Muitas evacuações'], ['Bebe, urina e está corado'], 'Sepse, crise adrenal, hemorragia e infarto. Betabloqueador esconde o pulso rápido.'),
    hip('sepse_abdominal', 'Sepse de foco abdominal ou intestinal', 'A41.9', 'grave', 'Infecção que já machuca um órgão. Antibiótico na primeira hora.',
      'A bactéria passa da parede do intestino para o sangue. O vaso abre e vaza. Diarreia e vômito também podem ser consequência da sepse, e não a causa.',
      ['Febre com pressão baixa', 'Confusão', 'Defesa baixa ou quimioterapia'], ['Melhora toda com pouco soro'], 'Desidratação com febre, dengue grave e leptospirose.'),
    hip('cetoacidose', 'Cetoacidose diabética', 'E10.1 (tipo 2: E11.1)', 'grave', 'Vômito em quem tem diabetes. Com gliflozina, a glicemia pode vir quase normal.',
      'Sem insulina, o corpo queima gordura e fabrica ácido. O ácido paralisa o estômago e faz respirar fundo. A gliflozina joga o açúcar na urina: some da ponta do dedo, mas o ácido continua.',
      ['Diabetes', 'Respiração funda', 'Cetona positiva', 'Vômito sem diarreia'], ['Cetona negativa'], 'Gastroenterite no diabético, abdome cirúrgico e ansiedade. A infecção pode ser o gatilho.'),
    hip('obstrucao_intestinal', 'Obstrução intestinal', 'K56.6 (hérnia: K46.0)', 'grave', 'Vomita, inchou e parou de soltar gases.',
      'O intestino empurra contra um ponto fechado. O que ele secreta volta: primeiro comida, depois bile, por fim conteúdo escuro.',
      ['Parou gases', 'Vômito verde', 'Cirurgia prévia', 'Hérnia presa'], ['Diarreia volumosa e gases'], 'Constipação e gastroenterite. No começo ainda evacua o que estava abaixo.'),
    hip('abdome_cirurgico', 'Abdome cirúrgico: apêndice, vesícula, pâncreas ou isquemia', 'R10.0', 'grave', 'Dor forte que não passa, ponto fixo ou barriga dura. Abra dor abdominal.',
      'Órgão que entope ou perde sangue vomita por reflexo. O apêndice encostado no reto ainda solta fezes moles, e engana.',
      ['Dor antes do vômito', 'Ponto fixo', 'Defesa', 'Idoso com dor maior que o exame'], ['Cólica que some ao evacuar, barriga mole'], 'Gastroenterite. Idade avançada e corticoide apagam a defesa.'),
    hip('hemorragia_digestiva', 'Hemorragia digestiva', 'K92.2', 'grave', 'Vômito com sangue, fezes pretas ou muito sangue vivo. Dois acessos.',
      'O sangue irrita o estômago e volta, ou desce e vira piche. No intestino ele acelera tudo: por isso parece diarreia.',
      ['Fezes pretas e pegajosas', 'Anticoagulante ou anti-inflamatório', 'Cirrose'], ['Ferro ou bismuto com toque limpo'], 'Raia de sangue depois de muito vomitar. A hemoglobina das primeiras horas pode vir normal.'),
    hip('infarto_vomito', 'Infarto com vômito', 'I21.9 (inferior: I21.1)', 'grave', 'Vômito e suor, às vezes sem dor. O ECG custa 5 minutos.',
      'A parede de baixo do coração encosta no diafragma e é cheia de nervo vago. Quando falta sangue ali, ele responde com náusea, suor e pulso lento.',
      ['40 anos ou mais', 'Diabetes', 'Suor frio', 'Vômito sem diarreia'], ['Dois ECG iguais e normais'], 'Gastrite e intoxicação. Mulher, idoso e diabético podem não ter dor.'),
    hip('neurologico', 'Causa neurológica: pressão no crânio, AVC de cerebelo ou meningite', 'R11 (AVC: I64; meningite: G03.9; botulismo: A05.1)', 'grave', 'Vômito com dor de cabeça forte, confusão, visão ou marcha alterada.',
      'O centro do vômito fica ao lado do cerebelo. Sangue, inchaço ou pus ali apertam esse ponto antes de a força mudar.',
      ['Dor de cabeça nova', 'Não consegue ficar em pé', 'Nuca rígida', 'Visão dupla'], ['Diarreia e exame neurológico normal'], 'Labirintite, enxaqueca e ressaca. AVC de cerebelo pode ter força normal.'),
    hip('vertigem_periferica', 'Vertigem periférica', 'H81.3 (posicional: H81.1; neurite: H81.2)', 'leve', 'Tudo gira, vomita, mas anda e o exame neurológico está normal. Casa.',
      'O ouvido manda ao cérebro um movimento que não existe. O cérebro responde como no enjoo de barco.',
      ['Gira com a cabeça', 'Dura menos de 1 minuto', 'Consegue ficar em pé'], ['Não anda', 'Dor de cabeça', 'Olho que bate para cima ou muda de lado'], 'AVC de cerebelo, sobretudo se gira sem parar.'),
    hip('hiperemese', 'Vômitos da gravidez ou hiperêmese', 'O21.0 (com distúrbio metabólico: O21.1)', 'moderada', 'Gravidez, às vezes ainda não sabida. Bebe: casa. Não segura nada: hospital.',
      'O hormônio da placenta estimula o centro do vômito, com pico perto da 9ª semana (conhecimento geral, a conferir). Sem comer, ela queima gordura e gasta a tiamina.',
      ['Atraso menstrual', 'Teste positivo', 'Menos de 20 semanas'], ['Começou depois de 20 semanas', 'Dor ou febre'], 'Ectópica, mola, infecção urinária e pré-eclâmpsia.'),
    hip('intoxicacao', 'Intoxicação: remédio, álcool ou agrotóxico', 'T65.9 (agrotóxico organofosforado: T60.0; remédio: T50.9; álcool: T51.9)', 'grave', 'Vomita, saliva e tem pupila pequena: agrotóxico. Ou remédio que acumulou com a desidratação.',
      'O organofosforado trava a enzima que desliga o nervo: tudo o que secreta, secreta sem parar, até o brônquio. Digital e lítio sobem quando o rim seca.',
      ['Saliva, lágrima e pupila pequena', 'Lavoura', 'Digital ou lítio', 'Tentativa de suicídio'], ['Vários em casa com a mesma comida'], 'Gastroenterite, sobretudo no trabalhador rural.'),
    hip('insuf_adrenal', 'Crise adrenal', 'E27.2 (por remédio: E27.3)', 'grave', 'Parou o corticoide, ou está vomitando o comprimido. Hidrocortisona agora.',
      'Quem toma corticoide há semanas tem a própria glândula dormindo. Sem o comprimido, falta cortisol: a pressão cai, o açúcar cai e o estômago vomita.',
      ['Corticoide parado ou vomitado', 'Pressão baixa', 'Glicemia baixa', 'Sódio baixo'], ['Nunca usou corticoide'], 'Gastroenterite com desidratação. O soro sozinho não resolve.'),
    hip('disturbio_eletrolitico', 'Distúrbio de potássio ou sódio', 'E87.8 (potássio baixo: E87.6; alto: E87.5; sódio baixo: E87.1)', 'grave', 'Fraqueza, câimbra ou ECG estranho depois de perder líquido.',
      'As fezes levam potássio. O vômito leva ácido, e o rim gasta potássio para compensar. Sem ele, músculo e coração falham.',
      ['Fraqueza ou câimbra', 'Diurético', 'Muitas evacuações', 'Doença renal'], ['Exames normais'], 'AVC, botulismo e ansiedade.')
  ];

  // ---------- Contexto ----------
  function ctxItem(id, grupo, rotulo, porque, efeitos) { return { id: id, grupo: grupo, rotulo: rotulo, porque: porque, efeitos: efeitos || {} }; }
  var CONTEXTO = [
    ctxItem('has', 'comorbidade', 'Hipertensão', 'Pressão "normal" pode já ser queda para ele. E os remédios da pressão pesam mais em quem está seco.', {}),
    ctxItem('diabetes', 'comorbidade', 'Diabetes', 'Vômito pede glicemia, cetona e ECG. O nervo doente apaga a dor do infarto.', { cetoacidose: 1, infarto_vomito: 1 }),
    ctxItem('drc', 'comorbidade', 'Doença renal crônica', 'Soro em etapa pequena. Creatinina e potássio cedo.', { disturbio_eletrolitico: 1 }),
    ctxItem('dialise', 'comorbidade', 'Diálise', 'Vômito pode ser ureia ou potássio alto. Sem potássio na veia.', { disturbio_eletrolitico: 1 }),
    ctxItem('cardiopatia', 'comorbidade', 'Doença do coração', 'Vômito pode ser o infarto. Soro com ausculta.', { infarto_vomito: 1 }),
    ctxItem('fibrilacao_atrial', 'comorbidade', 'Fibrilação atrial', 'O coágulo do átrio pode parar na artéria do intestino.', { abdome_cirurgico: 1 }),
    ctxItem('dpoc', 'comorbidade', 'DPOC', 'O alvo de saturação dele é de 88 a 92%.', {}),
    ctxItem('hepatopatia', 'comorbidade', 'Cirrose ou outra doença do fígado', 'Varizes sangram. Líquido da barriga infecta sem dor.', { hemorragia_digestiva: 1, sepse_abdominal: 1 }),
    ctxItem('cancer_ativo', 'comorbidade', 'Câncer', 'Vômito pode ser cálcio alto, obstrução ou metástase no cérebro.', {}),
    ctxItem('quimio_recente', 'evento', 'Quimioterapia nas últimas 6 semanas', 'Com febre, é neutropenia até afastar. O intestino sem defesa deixa a bactéria passar.', { sepse_abdominal: 1 }),
    ctxItem('imunossupressao', 'comorbidade', 'Transplante ou imunossupressor', 'Pouca febre e pouco sinal. Muda a decisão do antibiótico.', { sepse_abdominal: 1 }),
    ctxItem('hiv', 'comorbidade', 'HIV', 'Com defesa baixa, o parasita não passa sozinho.', { diarreia_persistente: 1 }),
    ctxItem('corticoide_cronico', 'remedio', 'Corticoide há semanas', 'Não pode faltar um dia. Se vomita o comprimido, falta cortisol.', { insuf_adrenal: 2 }),
    ctxItem('doenca_inflamatoria_intestinal', 'comorbidade', 'Crohn ou retocolite', 'Diarreia com sangue é crise ou infecção por cima.', { doenca_inflamatoria: 3 }),
    ctxItem('cirurgia_abdominal', 'evento', 'Cirurgia no abdome', 'A cicatriz de dentro prende a alça, mesmo anos depois.', { obstrucao_intestinal: 2 }),
    ctxItem('ulcera_previa', 'evento', 'Úlcera ou sangramento digestivo', 'Pode sangrar de novo.', { hemorragia_digestiva: 2 }),
    ctxItem('anticoagulante', 'remedio', 'Anticoagulante', 'Sangra mais. Diarreia também mexe com a varfarina.', { hemorragia_digestiva: 1 }),
    ctxItem('antiagregante', 'remedio', 'AAS ou clopidogrel', 'Fere o estômago e prolonga o sangramento.', { hemorragia_digestiva: 1 }),
    ctxItem('betabloqueador', 'remedio', 'Betabloqueador', 'Segura o pulso. FC de 80 pode ser desidratação grave.', {}),
    ctxItem('ieca_bra', 'remedio', 'Enalapril, losartana e parecidos', 'Tira do rim o jeito de se proteger quando falta água.', {}),
    ctxItem('diuretico', 'remedio', 'Diurético', 'Soma perda de água, sódio e potássio.', { disturbio_eletrolitico: 1 }),
    ctxItem('metformina', 'remedio', 'Metformina', 'Dá diarreia. E acumula se o rim para.', {}),
    ctxItem('isglt2', 'remedio', 'Dapagliflozina ou empagliflozina', 'Cetoacidose com glicemia quase normal. Vomitou: peça cetona.', { cetoacidose: 2 }),
    ctxItem('insulina', 'remedio', 'Insulina', 'Não pode parar a de base, mesmo sem comer.', { cetoacidose: 1 }),
    ctxItem('digital', 'remedio', 'Digoxina', 'Acumula no rim seco. Vômito pode ser o primeiro sinal.', { intoxicacao: 2 }),
    ctxItem('litio', 'remedio', 'Lítio', 'Sobe quando falta água e sal. Diarreia, tremor e confusão.', { intoxicacao: 2 }),
    ctxItem('anti_inflamatorio', 'remedio', 'Anti-inflamatório', 'Fere o estômago e fecha a artéria do rim seco.', { hemorragia_digestiva: 1 }),
    ctxItem('qt_longo', 'evento', 'QT longo ou remédio que alonga o QT', 'Ondansetrona, azitromicina e ciprofloxacino somam risco.', {}),
    ctxItem('doenca_neuro', 'comorbidade', 'Epilepsia ou Parkinson', 'Sem metoclopramida. Vomitou o anticonvulsivante: pode convulsionar.', {}),
    ctxItem('glaucoma_prostata', 'comorbidade', 'Glaucoma ou próstata que prende a urina', 'Escopolamina e dimenidrinato pioram os dois.', {}),
    ctxItem('alergia_conhecida', 'evento', 'Alergia a remédio', 'Confira o nome antes de cada dose.', {}),
    ctxItem('alergia_dipirona', 'evento', 'Alergia a dipirona', 'Fica o paracetamol.', {}),
    ctxItem('alergia_aas', 'evento', 'Alergia a AAS ou anti-inflamatório', 'A dipirona pode cruzar. Fica o paracetamol.', {}),
    ctxItem('puerperio', 'evento', 'Parto ou aborto nas últimas 6 semanas', 'Com febre, olhe o útero: capítulo de febre.', { sepse_abdominal: 1 }),
    ctxItem('cateter', 'evento', 'Cateter venoso ou sonda', 'Calafrio com vômito pode ser bactéria do cateter.', { sepse_abdominal: 1 })
  ];

  // ---------- Perguntas ----------
  function resp(r) { return { texto: r[0], efeitos: r[1] || {}, soap: r[2] }; }
  // A resposta dada não some porque outra mudou o caminho.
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
  function tratou(ctx) { return (ctx.feitos || []).length > 0 || medidas(ctx).length > 0; }
  // Perguntas só aparecem quando a resposta pode mudar algo. Diarreia aquosa curta segue o roteiro curto.
  function vaiCeftriaxona(ctx) { return sepse(ctx) || abdome(ctx) || obstrucao(ctx) || meningite(ctx) || (hemorragia(ctx) && figado(ctx)) || (indicaAtb(ctx) && !podeCipro(ctx) && !podeAzitro(ctx)); }
  var PERGUNTAS = [
    escolha('principal', 'O que ele tem?', true, 'Diarreia aponta para o intestino. Vômito sozinho pode vir do coração, da cabeça, do útero, do açúcar ou de um remédio.', [
      ['so_diarreia', 'Só diarreia', 'Quase sempre intestino. Veja sangue, febre e hidratação.', { gastroenterite: 3, vomito_sem_causa: -9, infarto_vomito: -2, obstrucao_intestinal: -2 }, 'Refere diarreia, sem vômitos.'],
      ['so_vomito', 'Só vômito', 'Não chame de gastroenterite ainda. Coração, cabeça, barriga, gravidez, glicemia e remédio primeiro.', { gastroenterite: -9, diarreia_inflamatoria: -9, clostridioides: -9, diarreia_persistente: -9 }, 'Refere vômitos, sem diarreia.'],
      ['os_dois', 'Os dois', 'O conjunto favorece gastroenterite. Falta ver se segura líquido.', { gastroenterite: 3, vomito_sem_causa: -9 }, 'Refere diarreia e vômitos.']]),
    escolha('inicio', 'Há quanto tempo começou?', true, 'Toxina age em horas. Vírus passa em poucos dias. O que dura duas semanas tem outra causa.', [
      ['ate_6h', 'Até 6 horas', 'Cedo. Toxina, veneno e infarto começam assim. O resto pode ainda não ter aparecido.', { intoxicacao_alimentar: 1 }, 'Início há até 6 horas.'],
      ['ate_3_dias', 'Até 3 dias', 'É o tempo do vírus.', { gastroenterite: 1 }, 'Início há até 3 dias.'],
      ['de_4_a_13_dias', '4 a 13 dias', 'Já devia estar melhorando. Pense em bactéria, antibiótico recente e parasita.', { clostridioides: 1, intoxicacao_alimentar: -3 }, 'Início há 4 a 13 dias.'],
      ['14_dias_ou_mais', '14 dias ou mais', 'Vírus não dura isso. Investigar.', { diarreia_persistente: 4, gastroenterite: -9, intoxicacao_alimentar: -9, diarreia_inflamatoria: -3 }, 'Início há 14 dias ou mais.']]),
    escolha('evacuacoes', 'Quantas evacuações em 24 horas?', true, 'Cada uma leva água, sódio e potássio. O número estima a perda melhor que a aparência.', [
      ['ate_5', 'Até 5', 'Perda pequena: a boca dá conta.', {}, 'Até 5 evacuações líquidas em 24 horas.'],
      ['de_6_a_10', '6 a 10', 'Reponha a cada uma. Veja urina e tontura.', { hipovolemia: 1 }, '6 a 10 evacuações líquidas em 24 horas.'],
      ['mais_10', 'Mais de 10', 'Pode secar em horas, mesmo bebendo.', { hipovolemia: 2, colera_grave: 1 }, 'Mais de 10 evacuações líquidas em 24 horas.']], diarreia),
    pergunta('sangue_fezes', 'Tem sangue vivo nas fezes?', true, 'Mostra que a parede do cólon foi ferida. Muda antibiótico e loperamida.',
      ['Com febre, pede antibiótico. Sem febre, pode ser a bactéria da toxina: não dar.', { diarreia_inflamatoria: 3, gastroenterite: -3, doenca_inflamatoria: 1 }, 'Refere sangue vivo nas fezes.'], ['A favor de vírus.', { diarreia_inflamatoria: -1 }, 'Nega sangue vivo nas fezes.'], diarreia),
    pergunta('sangue_muito', 'É muito sangue, mais que raias?', true, 'Raia vem da mucosa irritada. Volume vem de vaso aberto.',
      ['Hemorragia até afastar: dois acessos e hemoglobina.', { hemorragia_digestiva: 4 }, 'Sangramento retal em volume.'], ['Cabe na disenteria.', {}, 'Sangue em pequena quantidade, tipo raias.'], function (ctx) { return sim(ctx, 'sangue_fezes'); }),
    pergunta('fezes_pretas', 'As fezes estão pretas como piche?', true, 'Sangue digerido fica preto, pegajoso e com cheiro forte. Ferro e bismuto também escurecem.',
      ['Faça o toque. Se confirma, é hemorragia.', { hemorragia_digestiva: 3, gastroenterite: -2 }, 'Refere fezes enegrecidas.'], ['Sangramento alto desce.', { hemorragia_digestiva: -1 }, 'Nega fezes enegrecidas.'],
      function (ctx) { return riscoSangrar(ctx) || sim(ctx, 'vomito_sangue') || sim(ctx, 'tontura_levantar') || malPerfundido(ctx) || infarto(ctx); }),
    pergunta('vomito_sangue', 'Vomitou sangue ou borra de café?', true, 'Borra é sangue que o ácido do estômago escureceu.',
      ['Foi desde o primeiro vômito ou só depois de muito esforço?', { hemorragia_digestiva: 3 }, 'Refere hematêmese.'], ['Hemorragia alta desce.', { hemorragia_digestiva: -1 }, 'Nega hematêmese.'], function (ctx) { return soVomito(ctx) || (vomito(ctx) && riscoSangrar(ctx)) || infarto(ctx); }),
    pergunta('raia_vomito', 'Foram só raias, depois de vomitar várias vezes?', true, 'O esforço arranha a saída do esôfago. Costuma parar sozinho.',
      ['Em jovem estável, observe. Com risco, conduza como hemorragia.', { hemorragia_digestiva: -2 }, 'Raias de sangue após vômitos repetidos.'], ['Hemorragia digestiva: dois acessos.', { hemorragia_digestiva: 2 }, 'Hematêmese sem vômitos repetidos antes.'], function (ctx) { return sim(ctx, 'vomito_sangue'); }),
    pergunta('vomita_tudo', 'Vomita tudo o que bebe?', true, 'Decide entre a boca e a veia.',
      ['Antiemético, esperar e tentar goles. Falhou: veia.', { hipovolemia: 1 }, 'Vômitos sem tolerância a líquidos.'], ['Dá para tratar por boca.', {}, 'Tolera parte dos líquidos ingeridos.'], vomito),
    pergunta('vomito_verde', 'O vômito é verde-escuro ou com cheiro de fezes?', true, 'Bile escura que volta sugere caminho fechado abaixo do duodeno. Amarelo-claro de estômago vazio é comum.',
      ['Olhe distensão, hérnia e cicatriz.', { obstrucao_intestinal: 2, abdome_cirurgico: 1 }, 'Refere vômitos biliosos escuros.'], ['Obstrução desce um pouco.', { obstrucao_intestinal: -1 }, 'Nega vômitos biliosos escuros.'], function (ctx) { return soVomito(ctx) || (vomito(ctx) && algumDe(ctx, ['cirurgia_abdominal'])); }),
    pergunta('parou_gases', 'Parou de soltar gases?', true, 'O gás passa onde as fezes não passam. Se nem ele sai, o caminho fechou.',
      ['Obstrução. Nada por boca nem laxante.', { obstrucao_intestinal: 4 }, 'Refere parada de eliminação de gases.'], ['Obstrução completa desce.', { obstrucao_intestinal: -2 }, 'Mantém eliminação de gases.'], function (ctx) { return soVomito(ctx) || alterado(ctx, 'distensao') || tem(ctx, 'cirurgia_abdominal'); }),
    pergunta('febre', 'Teve febre?', true, 'Toxina e veneno não dão febre. Bactéria que entra na parede, sim.',
      ['Com sangue, pede antibiótico. Sem diarreia, abra o capítulo de febre.', { diarreia_inflamatoria: 1, sepse_abdominal: 1, intoxicacao_alimentar: -3, vertigem_periferica: -3 }, 'Refere febre.'], ['A favor de vírus leve ou toxina.', { sepse_abdominal: -1 }, 'Nega febre.']),
    pergunta('calafrio_forte', 'Teve calafrio de bater o queixo?', true, 'Sugere bactéria no sangue.', ['Veja perfusão e respiração com cuidado.', { sepse_abdominal: 2, diarreia_inflamatoria: 1 }, 'Refere calafrios com tremor.'], ['Pesa pouco.', {}, 'Nega calafrios com tremor.'], function (ctx) { return febreQ(ctx) || tem(ctx, 'cateter') || malPerfundido(ctx); }),
    pergunta('dor_abdominal', 'Tem dor na barriga?', true, 'Cólica faz parte da diarreia. Falta saber se ela vai embora.', ['Passa depois de evacuar?', {}, 'Refere dor abdominal.'], ['Cirúrgico desce, mas palpe assim mesmo.', { abdome_cirurgico: -2 }, 'Nega dor abdominal.']),
    pergunta('dor_forte_continua', 'A dor é forte e não dá trégua?', true, 'A onda do intestino vem e passa. Dor sem pausa é inflamação ou falta de sangue.',
      ['Palpe com calma. Depois dos 60, pense em isquemia.', { abdome_cirurgico: 3, gastroenterite: -3, vomito_sem_causa: -3 }, 'Dor abdominal intensa e contínua.'], ['Combina com cólica do intestino.', { abdome_cirurgico: -2 }, 'Nega dor abdominal intensa e contínua.'], function (ctx) { return sim(ctx, 'dor_abdominal'); }),
    pergunta('dor_num_ponto', 'Dói mais num ponto só?', true, 'Quando a inflamação encosta no peritônio, a dor ganha endereço.',
      ['Abra dor abdominal pelo ponto.', { abdome_cirurgico: 2, gastroenterite: -1 }, 'Dor abdominal localizada.'], ['A favor do intestino.', {}, 'Dor abdominal sem ponto fixo.'], function (ctx) { return sim(ctx, 'dor_abdominal') && (soVomito(ctx) || sim(ctx, 'dor_forte_continua') || anos(ctx, 60) || febreQ(ctx) || prenhe(ctx)); }),
    pergunta('desproporcional', 'A dor é muito maior do que o exame mostra?', true, 'O intestino sem sangue dói antes de inflamar. Barriga mole aqui não acalma.',
      ['Isquemia até afastar: angiotomografia.', { abdome_cirurgico: 4, gastroenterite: -5 }, 'Dor desproporcional aos achados do exame abdominal.'], ['Isquemia desce.', {}, 'Dor proporcional aos achados do exame.'], function (ctx) { return vascular(ctx) && sim(ctx, 'dor_abdominal') && normal(ctx, 'defesa'); }),
    pergunta('tontura_levantar', 'Fica tonto ao levantar?', true, 'Falta volume antes de a pressão deitada cair.', ['Um sinal de desidratação. Meça a pressão em pé.', { hipovolemia: 1 }, 'Tontura ao levantar.'], ['Bom sinal.', {}, 'Nega tontura ao levantar.']),
    pergunta('urina_pouca', 'Está urinando bem menos?', true, 'O rim fecha a torneira quando falta água.', ['Um sinal de desidratação. Creatinina se há doença de base.', { hipovolemia: 1 }, 'Refere redução do volume urinário.'], ['O rim ainda recebe sangue.', { hipovolemia: -1 }, 'Nega redução do volume urinário.']),
    // Coração
    pergunta('dor_peito_suor', 'Tem aperto no peito ou suor frio?', true, 'O coração encosta no diafragma e divide nervos com o estômago.',
      ['ECG agora, antes do antiemético.', { infarto_vomito: 3, gastroenterite: -1, vomito_sem_causa: -3 }, 'Refere aperto no peito ou sudorese fria.'], ['Infarto desce, não some: no idoso, na mulher e no diabético pode faltar.', { infarto_vomito: -1 }, 'Nega dor torácica e sudorese fria.'], function (ctx) { return riscoCoracao(ctx) || (soVomito(ctx) && (idade(ctx) === null || anos(ctx, 30))); }),
    escolha('ecg_resultado', 'O que o ECG mostrou?', true, 'Cinco minutos evitam mandar um infarto para casa com antiemético. Também mostra potássio e digital.', [
      ['normal', 'Sem alteração aguda', 'Infarto desce. Se há dor no peito, repita.', { infarto_vomito: -2 }, 'ECG sem alterações agudas.'],
      ['isquemia', 'Supra, infra ou T nova', 'É o coração. Reperfusão e capítulo de dor torácica.', { infarto_vomito: 6, vomito_sem_causa: -9 }, 'ECG com alteração isquêmica aguda.'],
      ['outro', 'Ritmo, QT ou onda T estranhos', 'Potássio, digital ou remédio. Sem ondansetrona até esclarecer.', { disturbio_eletrolitico: 2, intoxicacao: 1 }, 'ECG com alteração de ritmo, intervalo QT ou onda T.'],
      ['nao_feito', 'Ainda não fiz', 'Faça agora.', {}, 'ECG pendente.']], pedeEcg),
    escolha('ecg_repetido', 'E o segundo ECG?', true, 'A artéria abre e fecha. Um traçado é uma foto.', [
      ['normal', 'Continua igual', 'Falta a troponina, se houver.', { infarto_vomito: -1 }, 'ECG repetido sem alterações agudas.'],
      ['isquemia', 'Mudou', 'É infarto. Conduza agora.', { infarto_vomito: 6 }, 'ECG repetido com alteração isquêmica aguda.'],
      ['nao_feito', 'Ainda não fiz', 'Repita em 10 a 20 minutos, ou se a dor voltar.', {}, 'Repetição do ECG pendente.']], pedeEcg2),
    pergunta('dor_rasga', 'A dor rasga ou vai para as costas?', true, 'Na aorta rasgada, o AAS piora o sangramento.', ['Sem AAS. Pulso e pressão nos dois braços.', {}, 'Dor com caráter de rasgo ou irradiação para o dorso.'], ['Um impedimento a menos para o AAS.', {}, 'Nega dor em rasgo e irradiação para o dorso.'], infarto),
    // Cabeça e ouvido
    pergunta('cefaleia_forte', 'Está com dor de cabeça forte?', true, 'Pressão dentro do crânio aperta o centro do vômito.', ['Nuca, fala, marcha e pressão. Abra cefaleia.', { neurologico: 2, vomito_sem_causa: -2 }, 'Refere cefaleia intensa.'], ['Causa no crânio desce.', { neurologico: -1 }, 'Nega cefaleia intensa.'], soVomito),
    pergunta('trauma_cabeca', 'Bateu a cabeça nos últimos dias?', true, 'No idoso e em quem usa anticoagulante, o sangue junta devagar.', ['Tomografia. Capítulo de cefaleia.', { neurologico: 4 }, 'Trauma craniano recente.'], ['Um risco a menos.', {}, 'Nega trauma craniano recente.'], function (ctx) { return soVomito(ctx) && (anos(ctx, 65) || tem(ctx, 'anticoagulante') || sim(ctx, 'cefaleia_forte') || sim(ctx, 'alcool') || consciencia(ctx)); }),
    pergunta('tontura_gira', 'Tudo gira em volta?', true, 'Rodar é ouvido ou cerebelo. Escurecer a vista ao levantar é falta de volume.', ['Olhe os olhos e faça andar.', { vertigem_periferica: 4, neurologico: 1 }, 'Refere vertigem rotatória.'], ['Labirinto desce.', { vertigem_periferica: -3 }, 'Nega vertigem rotatória.'], soVomito),
    pergunta('tontura_curta', 'Parado, a tontura some em menos de 1 minuto?', true, 'O cristal solto do ouvido só gira quando a cabeça mexe. Girar sem parar pode ser nervo ou AVC.', ['A favor do cristal: manobra de posição.', { vertigem_periferica: 2, neurologico: -1 }, 'Vertigem breve, desencadeada por movimento.'], ['Faça o impulso da cabeça.', { neurologico: 1 }, 'Vertigem contínua em repouso.'], function (ctx) { return sim(ctx, 'tontura_gira'); }),
    pergunta('fraqueza_fala', 'Tem fraqueza ou fala enrolada?', true, 'AVC e botulismo podem começar com vômito.', ['Anote a hora em que estava bem. Exame de força, face e fala.', { neurologico: 4 }, 'Refere fraqueza ou alteração da fala.'], ['Confirme no exame.', {}, 'Nega fraqueza e alteração da fala.'], function (ctx) { return sim(ctx, 'tontura_gira') || sim(ctx, 'cefaleia_forte') || sim(ctx, 'visao_alterada') || (soVomito(ctx) && anos(ctx, 60)) || tem(ctx, 'litio'); }),
    pergunta('visao_alterada', 'A visão ficou dupla ou embaçada?', true, 'A toxina do botulismo começa pelos nervos do olho. O metanol também turva a vista.', ['Conserva ou enlatado: botulismo. Bebida suspeita: metanol. Os dois são de hospital.', { neurologico: 2, intoxicacao: 1 }, 'Refere alteração visual.'], ['Botulismo e metanol descem.', {}, 'Nega alteração visual.'], function (ctx) { return sim(ctx, 'comida_suspeita') || sim(ctx, 'alcool') || sim(ctx, 'tontura_gira') || tem(ctx, 'digital'); }),
    // Consciência
    pergunta('confusao', 'Está confuso ou sonolento, diferente do habitual?', true, 'Pergunte a quem convive. No idoso, pode ser o único sinal.', ['Glicemia agora.', { neurologico: 1, sepse_abdominal: 1, gastroenterite: -3, vomito_sem_causa: -3 }, 'Acompanhante refere confusão ou sonolência.'], ['Bom sinal.', {}, 'Sem confusão ou sonolência, segundo paciente ou acompanhante.'], function (ctx) { return anos(ctx, 65) || algumDe(ctx, ['litio', 'hepatopatia']) || abaixo(ctx, 'glasgow', 15); }),
    pergunta('glasgow_habitual', 'Essa confusão é a de sempre?', true, 'O que assusta é a mudança.', ['Então não conta como gravidade.', {}, 'Nível de consciência habitual, segundo acompanhante.'], ['É novo: conta.', {}, 'Alteração da consciência em relação ao habitual.'], function (ctx) { return emAlgumMomento(ctx, function (m) { return abaixo(m, 'glasgow', 15) || sim(m, 'confusao') || alterado(m, 'consciencia'); }); }),
    // Gravidez
    pergunta('atraso_menstrual', 'A menstruação está atrasada?', true, 'Muita gravidez é descoberta por um vômito. Muda o remédio também.', ['Teste agora.', { hiperemese: 2 }, 'Refere atraso menstrual.'], ['Desce, mas com vômito sozinho o teste continua valendo.', { hiperemese: -1 }, 'Nega atraso menstrual.'], function (ctx) { return fertil(ctx) && !tem(ctx, 'puerperio'); }),
    escolha('teste_gravidez', 'O que deu o teste de gravidez?', true, 'É um exame barato que muda hipótese, remédio e destino.', [
      ['negativo', 'Negativo', 'Remédios liberados por este lado.', { hiperemese: -9 }, 'Teste de gravidez negativo.'],
      ['positivo', 'Positivo', 'Com dor, é ectópica até ver o útero. Sem dor, vômito da gravidez.', { hiperemese: 4 }, 'Teste de gravidez positivo.'],
      ['nao_feito', 'Ainda não fiz', 'Peça agora.', {}, 'Teste de gravidez pendente.']], function (ctx) { return fertil(ctx) && (soVomito(ctx) || sim(ctx, 'atraso_menstrual') || indicaAtb(ctx) || ectopica(ctx)); }),
    // Remédio, veneno, corticoide
    pergunta('veneno', 'Teve contato com agrotóxico ou tomou remédio demais?', true, 'Pergunte a sós, sem julgar. Lavoura conta mesmo sem ter engolido nada: a pele absorve.', ['Nome do produto, hora e quantidade. Ligue para o centro toxicológico.', { intoxicacao: 5, gastroenterite: -5, vomito_sem_causa: -9 }, 'Refere contato com agrotóxico ou ingestão excessiva de medicamento.'], ['Desce. Se saliva ou tem pupila pequena, insista.', { intoxicacao: -1 }, 'Nega contato com agrotóxico e ingestão excessiva de medicamentos.'], function (ctx) { return soVomito(ctx) || colinergica(ctx) || consciencia(ctx) || abaixo(ctx, 'fc', 60); }),
    pergunta('alcool', 'Bebeu muito álcool nas últimas 48 horas?', true, 'Pode ser só o álcool. Mas ele também dá hipoglicemia, pancreatite e acidose.', ['Glicemia. Tiamina antes da glicose. Visão turva: metanol.', { intoxicacao: 1, abdome_cirurgico: 1 }, 'Consumo excessivo de álcool nas últimas 48 horas.'], ['Uma causa a menos.', {}, 'Nega consumo excessivo de álcool nas últimas 48 horas.'], function (ctx) { return soVomito(ctx) || (funda(ctx) && !diabetico(ctx)); }),
    pergunta('remedio_novo', 'Começou ou aumentou algum remédio?', true, 'Metformina, antibiótico, opioide, anti-inflamatório e as injeções para emagrecer dão vômito e diarreia.', ['Veja se dá para parar ou reduzir.', {}, 'Início ou aumento recente de medicamento.'], ['Remédio desce.', {}, 'Nega início ou aumento recente de medicamento.'], function (ctx) { return soVomito(ctx) || longa(ctx); }),
    pergunta('parou_corticoide', 'Usava corticoide há semanas e parou, ou está vomitando ele?', true, 'A glândula dele dorme. Falta o hormônio que segura pressão e açúcar.', ['Hidrocortisona agora se vomita ou a pressão caiu.', { insuf_adrenal: 5 }, 'Interrupção recente ou perda por vômito do corticoide de uso prolongado.'], ['Crise adrenal desce.', { insuf_adrenal: -1 }, 'Sem interrupção de corticoide de uso prolongado.'], function (ctx) { return tem(ctx, 'corticoide_cronico') || malPerfundido(ctx) || abaixo(ctx, 'hgt', 70) || labAbaixo(ctx, 'sodio', 130) || (soVomito(ctx) && (longa(ctx) || op(ctx, 'inicio', 'de_4_a_13_dias'))); }),
    escolha('cetona', 'A cetona deu o quê?', true, 'A glicemia diz que falta insulina. A cetona diz que o ácido já está sendo feito.', [
      ['positiva', 'Positiva', 'Com diabetes, cetoacidose até a gasometria dizer o contrário. Na gravidez, é jejum.', { cetoacidose: 5, hiperemese: 1 }, 'Cetona positiva.'],
      ['negativa', 'Negativa', 'Cetoacidose desce. Fita de urina no começo pode enganar.', { cetoacidose: -5 }, 'Cetona negativa.'],
      ['nao_feito', 'Não tenho o exame', 'Decida pela respiração, pela boca seca e pelo vômito. Na gliflozina, colha gasometria hoje, aqui ou na referência.', {}, 'Cetona não disponível.']], function (ctx) { return pedeCetona(ctx) || gravidezVomito(ctx); }),
    // Origem da diarreia
    pergunta('antibiotico_3_meses', 'Tomou antibiótico nos últimos 3 meses?', true, 'Ele varre a flora e abre espaço para o Clostridioides.', ['Se ainda toma, veja se dá para parar.', { clostridioides: 3 }, 'Uso de antimicrobiano nos últimos 3 meses.'], ['Clostridioides desce.', { clostridioides: -2 }, 'Nega uso de antimicrobiano nos últimos 3 meses.'], diarreia),
    pergunta('internacao_recente', 'Esteve internado nos últimos 3 meses?', true, 'O esporo mora no hospital e resiste ao álcool gel.', ['Clostridioides sobe. Luva e água com sabão.', { clostridioides: 2 }, 'Internação nos últimos 3 meses.'], ['Um risco a menos.', {}, 'Nega internação nos últimos 3 meses.'], function (ctx) { return diarreia(ctx) && (sim(ctx, 'antibiotico_3_meses') || anos(ctx, 65)); }),
    pergunta('viagem_enchente', 'Teve viagem, enchente ou água sem tratamento?', true, 'Muda a lista: bactéria, cólera, parasita, hepatite A e leptospirose.', ['Com febre alta, pode pedir antibiótico. Olhe o olho amarelo.', { diarreia_inflamatoria: 1, diarreia_persistente: 1, colera_grave: 1 }, 'Viagem, enchente ou consumo de água não tratada.'], ['A favor de vírus comum.', { colera_grave: -1 }, 'Nega viagem, enchente e consumo de água não tratada.'], function (ctx) { return diarreia(ctx) && (febreQ(ctx) || op(ctx, 'evacuacoes', 'mais_10') || longa(ctx) || alterado(ctx, 'ictericia')); }),
    pergunta('agua_de_arroz', 'Parece água de arroz, sem cheiro de fezes?', true, 'Aí já não sai fezes, sai o líquido do corpo.', ['Cólera até afastar: volume, antibiótico e notificação hoje.', { colera_grave: 5 }, 'Fezes com aspecto de água de arroz.'], ['Cólera desce.', { colera_grave: -3 }, 'Nega fezes com aspecto de água de arroz.'], function (ctx) { return diarreia(ctx) && (op(ctx, 'evacuacoes', 'mais_10') || sim(ctx, 'viagem_enchente') || malPerfundido(ctx)); }),
    pergunta('comida_suspeita', 'Começou poucas horas depois de uma comida suspeita?', true, 'Maionese, arroz guardado e creme trazem a toxina pronta.', ['Pergunte se outros passaram mal. Conserva caseira: olhe a visão.', { intoxicacao_alimentar: 3 }, 'Início horas após refeição suspeita.'], ['Toxina desce.', { intoxicacao_alimentar: -3 }, 'Nega refeição suspeita.'], function (ctx) { return soVomito(ctx) || (vomito(ctx) && op(ctx, 'inicio', 'ate_6h')); }),
    pergunta('outros_doentes', 'Mais alguém está igual?', false, 'Dois ou mais com a mesma refeição já é surto.', ['Notifique se comeram a mesma coisa.', { gastroenterite: 1, intoxicacao_alimentar: 2 }, 'Outras pessoas com quadro semelhante.'], ['Não afasta.', {}, 'Nega outras pessoas com quadro semelhante.']),
    pergunta('fraqueza_caibra', 'Tem câimbra ou fraqueza nas pernas?', true, 'O músculo depende de potássio e magnésio.', ['Potássio e ECG.', { disturbio_eletrolitico: 2, colera_grave: 1 }, 'Refere câimbras ou fraqueza em membros inferiores.'], ['Potássio muito baixo fica menos provável.', {}, 'Nega câimbras e fraqueza em membros inferiores.'], function (ctx) { return algumDe(ctx, ['diuretico', 'digital', 'drc', 'dialise']) || op(ctx, 'evacuacoes', 'mais_10') || longa(ctx); }),
    pergunta('perda_peso', 'Perdeu peso sem querer?', true, 'Mostra que ele não absorve, ou que algo consome.', ['Investigar com pressa.', { diarreia_persistente: 1, hiperemese: 1 }, 'Refere perda de peso não intencional.'], ['Menos urgente.', {}, 'Nega perda de peso.'], function (ctx) { return longa(ctx) || gravidezVomito(ctx); }),
    pergunta('suor_noite', 'Acorda com a roupa molhada de suor?', false, 'Pesa para tuberculose, linfoma e HIV.', ['Teste de HIV e investigação.', { diarreia_persistente: 1 }, 'Refere sudorese noturna.'], ['Pesa contra.', {}, 'Nega sudorese noturna.'], longa),
    // Liberam remédio
    pergunta('alergia_betalactamico', 'Já teve reação grave a penicilina ou cefalosporina?', true, 'Inchaço, falta de ar ou choque. Enjoo não conta.', ['O esquema muda.', {}, 'Reação grave prévia a betalactâmico.'], ['Ceftriaxona liberada.', {}, 'Nega reação grave a betalactâmico.'], function (ctx) { return vaiCeftriaxona(ctx); }),
    pergunta('alergia_analgesico', 'Tem alergia a dipirona, AAS ou anti-inflamatório?', true, 'Sem essa resposta, o app não libera dipirona nem AAS.', ['Sem dipirona e sem AAS. Fica o paracetamol.', {}, 'Alergia a dipirona, AAS ou anti-inflamatório.'], ['Liberados por este lado.', {}, 'Nega alergia a dipirona, AAS e anti-inflamatórios.'], function (ctx) { return !algumDe(ctx, ['alergia_dipirona', 'alergia_aas']) && (comDor(ctx) || infarto(ctx)); }),
    pergunta('figado_doente', 'Tem doença do fígado ou bebe todo dia?', true, 'Muda a dose do paracetamol. E, no sangramento, aponta para varizes.', ['Paracetamol menor. Sangrou: pense em varizes.', { hemorragia_digestiva: 1 }, 'Hepatopatia ou uso abusivo de álcool.'], ['Dose habitual.', {}, 'Nega hepatopatia e uso abusivo de álcool.'], function (ctx) { return !tem(ctx, 'hepatopatia') && (hemorragia(ctx) || (comDor(ctx) && (alergicoDipirona(ctx) || impedeDipirona(ctx)))); }),
    // Para a alta
    pergunta('bebe_bem', 'Bebeu um copo aqui e segurou?', true, 'Ofereça e espere uns 15 minutos (prazo: regra do app). É o teste que manda para casa.', ['Pode tratar por boca.', {}, 'Aceita líquidos por via oral.'], ['Fica até conseguir.', { hipovolemia: 1 }, 'Não tolera líquidos por via oral.']),
    pergunta('apoio_casa', 'Tem alguém em casa e consegue voltar?', true, 'A piora aparece em casa. Alguém precisa perceber.', ['Explique o retorno para os dois.', {}, 'Tem acompanhante no domicílio e consegue retornar.'], ['Combine um plano antes de liberar.', {}, 'Sem acompanhante no domicílio ou com dificuldade de retorno.']),
    pergunta('trabalha_alimentos', 'Trabalha com comida, criança ou doente?', false, 'O vírus sai nas fezes por dias, mesmo depois de melhorar.', ['Atestado mais longo.', {}, 'Trabalha com alimentos, crianças ou doentes.'], ['Atestado comum.', {}, 'Não trabalha com alimentos, crianças ou doentes.']),
    pergunta('melhorou_tratamento', 'Melhorou com o que você fez?', true, 'Gastroenterite melhora com líquido. O que não melhora tem outro nome.', ['Meça de novo e decida.', {}, 'Melhora clínica após tratamento na unidade.'], ['Reveja: coração, barriga, açúcar, cabeça e adrenal.', { gastroenterite: -2, vomito_sem_causa: -2 }, 'Sem melhora clínica após tratamento na unidade.'], tratou, false)
  ];
  PERGUNTAS.forEach(function (x) {
    if (['principal', 'inicio', 'febre', 'glasgow_habitual', 'fezes_pretas', 'vomito_sangue', 'dor_forte_continua', 'dor_peito_suor', 'ecg_resultado', 'dor_rasga', 'veneno', 'cetona', 'parou_corticoide', 'sangue_fezes', 'teste_gravidez', 'alergia_betalactamico', 'alergia_analgesico', 'figado_doente'].indexOf(x.id) >= 0) { x.sempre = true; }
  });

  // ---------- Exame ----------
  function manobra(id, sistema, nome, como, essencial, porque, n, a, se) {
    var m = { id: id, sistema: sistema, manobra: nome, como: como, essencial: essencial, porque: porque, normal: { soap: n[0], efeitos: n[1] || {} }, alterado: { texto: a[0], soap: a[1], efeitos: a[2] || {} } };
    if (se) { m.se = function (ctx) { return examinado(ctx, id) || !!se(ctx); }; }
    return m;
  }
  var US = 'Ultrassom à beira do leito';
  function gira(ctx) { return sim(ctx, 'tontura_gira'); }
  var EXAME = [
    manobra('estado_geral', 'Geral', 'Estado geral (alterado = prostrado, abatido demais)', 'Olhe da porta. Repita depois do líquido.', true, 'Quem segue abatido depois de hidratado preocupa.',
      ['Bom estado geral.', {}], ['Conta como sinal de desidratação. Se não melhora com soro, é outra coisa.', 'Estado geral comprometido.', { hipovolemia: 1, sepse_abdominal: 1 }]),
    manobra('consciencia', 'Neurológico', 'Alerta (alterado = sonolento ou confuso, e isso é novo)', 'Nome, dia, lugar.', true, 'O cérebro sente cedo a falta de sangue, de açúcar ou de sódio.',
      ['Alerta e orientado.', {}], ['Glicemia agora. Desidratado e sonolento: plano C.', 'Alteração nova do estado de alerta.', { hipovolemia: 2, neurologico: 1, gastroenterite: -3, vomito_sem_causa: -3 }]),
    manobra('mucosas_hidratacao', 'Geral', 'Hidratação (alterado = boca seca, olho fundo)', 'Passe o dedo com luva na gengiva. Respirar pela boca também seca a língua.', true, 'Com outro sinal, já é plano B.',
      ['Mucosas úmidas.', { hipovolemia: -1 }], ['Procure o segundo sinal: urina, tontura, pulso.', 'Mucosas secas.', { hipovolemia: 1, cetoacidose: 1 }]),
    manobra('turgor', 'Pele', 'Prega da pele (alterado = demora a voltar)', 'Pince a pele do abdome ou abaixo da clavícula.', false, 'No idoso a pele já é frouxa: não conta.',
      ['Turgor preservado.', {}], ['Conta como sinal, antes dos 65.', 'Turgor diminuído.', { hipovolemia: 1 }], function (ctx) { return !anos(ctx, 65); }),
    manobra('perfusao', 'Circulatório', 'Enchimento capilar (alterado = mais de 3 segundos ou mão fria)', 'Aperte a polpa do dedo por 10 segundos e solte. Mão na altura do coração.', true, 'A pele perde sangue antes de a pressão cair. Betabloqueador não esconde.',
      ['Extremidades aquecidas, enchimento capilar de até 3 segundos.', { hipovolemia: -2 }], ['Plano C: veia agora.', 'Extremidades frias ou enchimento capilar acima de 3 segundos.', { hipovolemia: 4, gastroenterite: -3, vomito_sem_causa: -3 }]),
    manobra('abdome_dor', 'Digestivo', 'Palpação (alterado = dor forte num ponto)', 'Joelhos dobrados. Comece longe da dor. Desconforto espalhado conta como normal.', true, 'O ponto diz qual órgão.',
      ['Abdome sem dor localizada à palpação.', { abdome_cirurgico: -2 }], ['Abra dor abdominal.', 'Dor localizada à palpação abdominal.', { abdome_cirurgico: 3, gastroenterite: -3, vomito_sem_causa: -3 }]),
    manobra('defesa', 'Digestivo', 'Defesa (alterado = barriga dura, sem controle)', 'Mão inteira apoiada, conversando com ele.', true, 'O peritônio irritado trava o músculo sozinho.',
      ['Sem defesa abdominal.', {}], ['Cirurgia. Jejum e antibiótico.', 'Defesa abdominal involuntária.', { abdome_cirurgico: 6, gastroenterite: -9, vomito_sem_causa: -9 }]),
    manobra('distensao', 'Digestivo', 'Distensão (alterado = barriga inchada e tensa)', 'Olhe de lado. Pergunte se a roupa apertou.', true, 'Gás e líquido presos. Na colite, é o cólon que parou.',
      ['Abdome sem distensão.', { obstrucao_intestinal: -1 }], ['Com vômito, obstrução. Com diarreia e antibiótico, colite que piorou.', 'Abdome distendido.', { obstrucao_intestinal: 2, gastroenterite: -2 }], function (ctx) { return soVomito(ctx) || sim(ctx, 'dor_forte_continua') || clostri(ctx) || tem(ctx, 'doenca_inflamatoria_intestinal') || tem(ctx, 'cirurgia_abdominal') || anos(ctx, 65); }),
    manobra('ruidos', 'Digestivo', 'Ruídos da barriga', 'Ouça antes de palpar.', false, 'Diarreia aumenta. Silêncio com dor preocupa. Não decide sozinho.', ['Ruídos hidroaéreos presentes.', {}], ['Some com distensão e defesa.', 'Ruídos hidroaéreos ausentes ou metálicos.', { obstrucao_intestinal: 1 }]),
    manobra('hernia', 'Digestivo', 'Virilhas e umbigo (alterado = caroço que não reduz e dói)', 'Tire a roupa e olhe. A hérnia da idosa é pequena.', true, 'É a obstrução que se acha com a mão.',
      ['Sem hérnia encarcerada.', {}], ['Cirurgia de urgência.', 'Hérnia irredutível e dolorosa.', { obstrucao_intestinal: 6, vomito_sem_causa: -9 }], function (ctx) { return soVomito(ctx) || alterado(ctx, 'distensao') || sim(ctx, 'parou_gases'); }),
    manobra('cicatriz_abdome', 'Digestivo', 'Cicatriz na barriga (alterado = há cicatriz)', 'Procure também a pequena, de vídeo.', false, 'Aderência é a causa mais comum de obstrução.', ['Sem cicatrizes abdominais.', {}], ['Obstrução sobe se vomita sem diarreia.', 'Cicatriz cirúrgica abdominal.', { obstrucao_intestinal: 1 }], soVomito),
    manobra('halito_respiracao', 'Respiratório', 'Respiração funda (alterado = funda e rápida, ou hálito de fruta)', 'Conte um minuto. Olhe se ele respira fundo sem ter o pulmão doente.', true, 'O pulmão joga ácido fora. É sinal de cetoacidose, rim, metformina ou veneno.',
      ['Padrão respiratório habitual, sem hálito cetônico.', { cetoacidose: -1 }], ['Glicemia e cetona agora.', 'Respiração profunda, com ou sem hálito cetônico.', { cetoacidose: 3, gastroenterite: -3, vomito_sem_causa: -5 }], function (ctx) { return soVomito(ctx) || diabetico(ctx) || acima(ctx, 'hgt', 199) || acima(ctx, 'fr', 22) || sim(ctx, 'alcool'); }),
    manobra('pupilas_saliva', 'Neurológico', 'Pupila e saliva (alterado = pupila pequena com saliva, lágrima ou pulmão cheio)', 'Luz ambiente. Veja se baba, sua e lacrimeja. Cheiro de alho ou de veneno na roupa.', true, 'O nervo não desliga: tudo o que é glândula transborda.',
      ['Pupilas de tamanho habitual, sem sialorreia ou lacrimejamento.', { intoxicacao: -1 }], ['Agrotóxico. Luva, tirar a roupa, atropina.', 'Miose com hipersecreção.', { intoxicacao: 7, gastroenterite: -9, vomito_sem_causa: -9 }], function (ctx) { return soVomito(ctx) || sim(ctx, 'veneno') || consciencia(ctx) || abaixo(ctx, 'fc', 60) || op(ctx, 'evacuacoes', 'mais_10'); }),
    manobra('ictericia', 'Pele', 'Olho amarelo', 'Luz do dia, pálpebra puxada.', true, 'Hepatite começa com vômito e falta de fome.', ['Escleras anictéricas.', {}], ['Hepatite, via biliar ou leptospirose. Exames hoje.', 'Icterícia.', { abdome_cirurgico: 1, gastroenterite: -2, vomito_sem_causa: -5 }], function (ctx) { return soVomito(ctx) || sim(ctx, 'viagem_enchente') || tem(ctx, 'hepatopatia'); }),
    manobra('giordano', 'Urinário', 'Giordano (alterado = dor viva ao bater no flanco)', 'Mão espalmada, soco leve. Compare os lados.', true, 'Rim inflamado vomita.', ['Giordano negativo.', {}], ['Rim: capítulo de febre ou de dor abdominal.', 'Giordano positivo.', { vomito_sem_causa: -5 }], function (ctx) { return soVomito(ctx) && (febreQ(ctx) || sim(ctx, 'dor_abdominal')); }),
    manobra('rigidez_nuca', 'Neurológico', 'Rigidez de nuca (alterado = o queixo não chega ao peito)', 'Deitado e relaxado, dobre devagar.', true, 'Vômito sem diarreia com febre pode ser meninge.', ['Sem rigidez de nuca.', { neurologico: -1 }], ['Meningite ou sangue. Antibiótico se há febre.', 'Rigidez de nuca.', { neurologico: 7, gastroenterite: -9, vomito_sem_causa: -9 }], function (ctx) { return soVomito(ctx) && (febreQ(ctx) || sim(ctx, 'cefaleia_forte') || consciencia(ctx)); }),
    manobra('nistagmo', 'Neurológico', 'Olhos (alterado = batem para cima ou para baixo, ou mudam de lado)', 'Siga o dedo para os dois lados. Bater sempre para o mesmo lado, na horizontal, conta como normal aqui.', true, 'O ouvido bate sempre para um lado. O cerebelo muda.', ['Sem nistagmo vertical ou de direção variável.', { vertigem_periferica: 1 }], ['Causa central: transferir.', 'Nistagmo vertical ou de direção variável.', { neurologico: 6, vertigem_periferica: -9 }], gira),
    manobra('marcha_equilibrio', 'Neurológico', 'Em pé (alterado = não fica em pé ou não senta sem apoio)', 'Fique ao lado. Andar torto, mas sozinho, conta como normal.', true, 'Quem tem labirintite anda mal, mas anda. Quem tem AVC de cerebelo cai.', ['Mantém-se em pé e deambula sem apoio.', { vertigem_periferica: 1 }], ['AVC de cerebelo até a imagem.', 'Incapaz de manter-se em pé sem apoio.', { neurologico: 6, vertigem_periferica: -9 }], function (ctx) { return gira(ctx) || sim(ctx, 'cefaleia_forte') || tem(ctx, 'litio'); }),
    manobra('impulso_cabeca', 'Neurológico', 'Impulso da cabeça (alterado = o olho fica no alvo, sem salto, e a vertigem é contínua)', 'Ele olha seu nariz. Vire a cabeça dele rápido, uns 10 graus. Olho que salta de volta é ouvido, e aqui conta como normal. Pescoço doente: não faça.', true, 'Se o ouvido está bom e tudo gira sem parar, o problema é central.', ['Impulso da cabeça com sacada corretiva, padrão periférico.', { vertigem_periferica: 2 }], ['Padrão central: transferir.', 'Impulso da cabeça sem sacada corretiva, em vertigem contínua.', { neurologico: 6, vertigem_periferica: -9 }], function (ctx) { return gira(ctx) && nao(ctx, 'tontura_curta'); }),
    manobra('forca_face_fala', 'Neurológico', 'Força, face e fala (alterado = qualquer uma)', 'Sorrir, levantar os braços, repetir uma frase, dedo no nariz.', true, 'Dois minutos que separam ouvido de AVC.', ['Força, mímica facial, fala e coordenação sem alterações.', { neurologico: -1 }], ['AVC ou botulismo. Hora do início e transferência.', 'Déficit de força, face, fala ou coordenação.', { neurologico: 7, vertigem_periferica: -9 }], function (ctx) { return gira(ctx) || sim(ctx, 'cefaleia_forte') || sim(ctx, 'fraqueza_fala') || sim(ctx, 'visao_alterada') || (soVomito(ctx) && consciencia(ctx)); }),
    manobra('ausculta_pulmonar', 'Respiratório', 'Pulmão (alterado = estertor, chiado ou secreção)', 'As duas bases, antes e depois de cada etapa de soro.', true, 'Mostra quem não aguenta mais volume, e quem tem brônquio cheio pelo veneno.', ['Murmúrio vesicular presente, sem ruídos adventícios.', {}], ['Pare o soro e reveja.', 'Ruídos adventícios à ausculta pulmonar.', {}], function (ctx) { return cuidado(ctx) || plano(ctx) === 'C' || colinergica(ctx) || abaixo(ctx, 'spo2', 94); }),
    manobra('toque_retal', 'Digestivo', 'Toque retal (alterado = sangue ou fezes pretas na luva)', 'Explique antes. No idoso, veja também se há fezes duras: a diarreia pode ser o que vaza em volta.', true, 'A cor na luva decide se é hemorragia.', ['Toque retal sem sangue ou melena.', { hemorragia_digestiva: -3 }], ['Hemorragia: dois acessos.', 'Sangue ou melena ao toque retal.', { hemorragia_digestiva: 4 }], function (ctx) { return sim(ctx, 'fezes_pretas') && !tem(ctx, 'quimio_recente'); }),
    manobra('us_alcas', US, 'Alças (alterado = dilatadas, com líquido que vai e volta)', 'Convexo nos quatro quadrantes. Alça acima de 2,5 cm sugere obstrução (corte de conhecimento geral, a conferir).', false, 'Mostra o intestino parado antes da radiografia.', ['Alças sem dilatação ao ultrassom.', { obstrucao_intestinal: -1 }], ['Obstrução.', 'Alças dilatadas ao ultrassom.', { obstrucao_intestinal: 3 }], function (ctx) { return soVomito(ctx) || alterado(ctx, 'distensao'); }),
    manobra('us_veia_cava', US, 'Veia cava (alterado = fina, fecha ao inspirar)', 'Convexo abaixo do xifoide, no fígado.', false, 'Veia que colaba combina com falta de volume. Cheia: cuidado com o soro.', ['Veia cava inferior sem colapso inspiratório acentuado.', {}], ['A favor de repor volume.', 'Veia cava inferior de fino calibre, com colapso inspiratório.', { hipovolemia: 1 }], function (ctx) { return plano(ctx) === 'C' || plano(ctx) === 'B'; })
  ];

  // ---------- Sinais vitais ----------
  function sinais(ctx) {
    var L = [];
    function s(id, nivel, texto, porque, efeitos) { L.push({ id: id, nivel: nivel, texto: texto, porque: porque, efeitos: efeitos || {} }); }
    var pas = sv(ctx, 'pas'), pad = sv(ctx, 'pad'), fc = sv(ctx, 'fc'), fr = sv(ctx, 'fr'), tax = sv(ctx, 'tax'), spo2 = sv(ctx, 'spo2'), hgt = sv(ctx, 'hgt'), gl = sv(ctx, 'glasgow'), beta = tem(ctx, 'betabloqueador');
    if (hipotenso(ctx)) { s('hipotensao', 'grave', 'PA ' + (pas === null ? '?' : pas) + ' x ' + (pad === null ? '?' : pad) + ' mmHg.', 'Falta volume, até prova em contrário. Mas pergunte de sangue, coração, febre e corticoide.', { hipovolemia: 3, gastroenterite: -3, vomito_sem_causa: -3 }); }
    else if (pas !== null && pas < 110 && (tem(ctx, 'has') || anos(ctx, 65))) { s('pa_relativa', 'atencao', 'PAS ' + pas + ' mmHg em quem costuma ter mais.', 'Compare com a pressão habitual. Pode ser queda.', {}); }
    if (fc !== null && fc > 110) { s('fc_alta', 'atencao', 'FC ' + fc + ' bpm.', 'Sede, febre ou dor. Hidrate e meça de novo. Se não cai, é outra coisa.', { hipovolemia: 1 }); }
    if (fc !== null && fc < 50 && vomito(ctx)) { s('fc_baixa', 'atencao', 'FC ' + fc + ' bpm com vômito.', 'Vômito puxa o vago, mas infarto inferior, digital, potássio alto e agrotóxico também. ECG.', { infarto_vomito: 1, intoxicacao: 1 }); }
    if (beta) { s('beta', plano(ctx) === 'C' ? 'atencao' : 'info', 'Usa betabloqueador: o pulso não avisa.', 'O remédio trava a taquicardia. Guie-se pela pele, pela urina e pela consciência.', {}); }
    if (fr !== null && fr > 22) { s('fr_alta', 'atencao', 'FR ' + fr + ' irpm.', 'Diarreia e vômito não aceleram a respiração sozinhos. Pense em ácido no sangue, sepse ou pulmão.', { cetoacidose: diabetico(ctx) ? 2 : 0, sepse_abdominal: 1 }); }
    if (tax !== null && tax >= 38.5) { s('febre_alta', 'atencao', 'Tax ' + br(tax, 1) + ' °C.', 'Bactéria invasiva sobe. Com dor no corpo, dengue também começa com vômito.', { diarreia_inflamatoria: diarreia(ctx) ? 2 : 0 }); }
    if (tax !== null && tax < 36) { s('hipotermia', 'atencao', 'Tax ' + br(tax, 1) + ' °C.', 'Meça de novo. Pode ser sepse ou choque.', { sepse_abdominal: 1 }); }
    if (spo2 !== null && spo2 < (tem(ctx, 'dpoc') ? 88 : 94)) { s('spo2_baixa', spo2 < 90 ? 'grave' : 'atencao', 'SpO2 ' + spo2 + '%.', 'O intestino não baixa a saturação. Aspirou, tem sepse, coração ou veneno.', {}); }
    if (gl !== null && gl < 15 && !sim(ctx, 'glasgow_habitual')) { s('glasgow', 'grave', 'Glasgow ' + gl + '.', 'Glicemia agora.', { neurologico: 1, gastroenterite: -3 }); }
    if (hgt !== null && hgt < 70) { s('hgt_baixo', 'grave', 'Glicemia ' + hgt + ' mg/dL.', 'Corrija já. Insulina sem comer, álcool, fígado ou crise adrenal.', { insuf_adrenal: 1 }); }
    if (hgt !== null && hgt >= 250) { s('hgt_alto', 'grave', 'Glicemia ' + hgt + ' mg/dL.', 'Com vômito, boca seca ou respiração funda, é cetoacidose até a cetona dizer que não.', { cetoacidose: 3 }); }
    else if (hgt !== null && tem(ctx, 'isglt2') && vomito(ctx)) { s('hgt_engana', 'atencao', 'Glicemia ' + hgt + ' mg/dL não afasta cetoacidose nele.', 'A gliflozina joga o açúcar na urina. Peça a cetona.', {}); }
    if (hgt === null && (soVomito(ctx) || diabetico(ctx) || consciencia(ctx) || funda(ctx))) { s('hgt_falta', 'atencao', 'Falta a glicemia.', 'Uma gota separa gastrite de cetoacidose.', {}); }
    var pl = plano(ctx), sinaisL = sinaisSeco(ctx);
    if (pl && principalRespondido(ctx)) {
      s('formal_plano', pl === 'C' ? 'grave' : pl === 'B' ? 'atencao' : 'info', 'Hidratação: plano ' + pl + (sinaisL.length ? ' (' + sinaisL.join('; ') + ')' : '') + '.', 'Ministério da Saúde: dois sinais ou mais, plano B, por boca e aqui. Sonolência, pulso fraco ou má perfusão, plano C, na veia. O pulso rápido e a urina entraram por regra do app.', {});
    }
    return L;
  }
  function principalRespondido(ctx) { return respondida(ctx, 'principal'); }

  // ---------- Critérios: o primeiro grave da lista lidera ----------
  function criterio(id, hipotese, titulo, quando, explicacao, fonte) {
    return { id: id, hipotese: hipotese, titulo: titulo, quando: quando, explicacao: typeof explicacao === 'function' ? explicacao : fixa(explicacao), fonte: fonte };
  }
  var CRITERIOS = [
    criterio('infarto_app', 'infarto_vomito', 'Vômito ou mal-estar com isquemia no ECG (regra do app)', infarto, 'O estômago reclama, mas o traçado mostra o coração. Reperfusão e capítulo de dor torácica agora.', 'sbc_dor'),
    criterio('hemorragia_app', 'hemorragia_digestiva', 'Vômito com sangue, fezes pretas ou sangue em volume (regra do app)', hemorragia, 'É sangue até prova em contrário. A hemoglobina de agora pode vir normal: o sangue que ficou ainda não diluiu.', 'curitiba_hda'),
    criterio('intoxicacao_app', 'intoxicacao', 'Contato com veneno, síndrome colinérgica ou remédio que acumulou (regra do app)', intoxicacao,
      function (ctx) { return colinergica(ctx) ? 'Pupila pequena com secreção: organofosforado ou carbamato. Atropina guiada pelo pulmão.' : metanol(ctx) ? 'Álcool com visão turva ou respiração funda: metanol até afastar.' : digitalica(ctx) ? 'Digital com vômito e pulso lento, visão ou ECG alterado. ECG e potássio.' : litica(ctx) ? 'Lítio com sinal no cérebro. Precisa de dosagem e talvez de diálise.' : 'Produto, hora e quantidade mudam tudo. Ligue para o centro toxicológico.'; }, 'msd_organo'),
    criterio('neuro_app', 'neurologico', 'Vômito com sinal neurológico (regra do app)', neurologico,
      function (ctx) { return meningite(ctx) ? 'Nuca rígida, ou febre com cefaleia e confusão: antibiótico já, se há febre.' : botulismo(ctx) ? 'Visão e força alteradas com o paciente acordado: botulismo até afastar. O perigo é parar de respirar.' : sim(ctx, 'trauma_cabeca') ? 'Trauma de crânio com vômito pede tomografia.' : 'A origem está na cabeça até a imagem dizer que não. Anote a hora em que estava bem.'; }, 'raciocinio'),
    criterio('cad_app', 'cetoacidose', 'Diabetes ou glicemia alta com cetona, ácido ou respiração funda (regra do app)', cetoacidose,
      function (ctx) { return (abaixo(ctx, 'hgt', 250) ? 'Glicemia pouco alta não afasta: acontece com gliflozina, jejum e gravidez. ' : '') + 'Trate como cetoacidose e transfira. Procure o gatilho: infecção, infarto, falta de insulina.'; }, 'sbd_cad'),
    criterio('adrenal_app', 'insuf_adrenal', 'Corticoide parado ou vomitado, com vômito, pressão, glicose ou sódio baixos (regra do app)', adrenal, 'A hidrocortisona não espera exame. Não prejudica quem não tem a doença.', 'endo2020'),
    criterio('ectopica_app', 'abdome_cirurgico', 'Gravidez possível com dor abdominal forte (regra do app)', ectopica, 'Ectópica até o ultrassom mostrar o útero ocupado. Dois acessos e ginecologia.', 'ufmg_ectopica'),
    criterio('abdome_app', 'abdome_cirurgico', 'Defesa, dor forte com ponto fixo, icterícia com febre ou dor em quem tem risco vascular (regra do app)', abdome,
      function (ctx) { return (isquemia(ctx) ? 'Idade ou coração com dor forte: isquemia do intestino. A diarreia aqui faz parte dela. Angiotomografia.' : peritonio(ctx) ? 'Barriga dura é peritônio irritado. Cirurgia.' : alterado(ctx, 'ictericia') ? 'Olho amarelo com febre: via biliar infectada até afastar.' : 'A dor tem endereço.') + ' Abra dor abdominal.'; }, 'wses_isq'),
    criterio('obstrucao_app', 'obstrucao_intestinal', 'Vômito com parada de gases, distensão ou hérnia presa (regra do app)', obstrucao, 'O caminho fechou. Sonda, soro e cirurgião. Sem laxante.', 'bologna'),
    criterio('sepse_app', 'sepse_abdominal', 'Infecção com disfunção de órgão, ou febre depois de quimioterapia', sepse,
      function (ctx) { var d = disfuncoes(ctx); return (d.length ? 'Disfunção: ' + d.join('; ') + '. ' : 'Quimioterapia com febre: neutropenia até o hemograma. ') + 'Antibiótico em até 1 hora e volume.'; }, 'hcuftm2026'),
    criterio('crise_app', 'doenca_inflamatoria', 'Doença inflamatória do intestino com sangue, febre ou muitas evacuações (regra do app)', crise,
      'A diretriz americana chama de grave: 6 ou mais evacuações com sangue e um sinal no corpo todo, como pulso acima de 90, temperatura acima de 37,8 ou hemoglobina abaixo de 10,5. Mesmo antes disso, falta afastar infecção.', 'aga_colite'),
    criterio('colera_app', 'colera_grave', 'Diarreia tipo água de arroz com perda grande ou exposição', colera, 'Suspeita basta. O que mata é a água perdida, e o soro resolve. Notifique hoje.', 'ms_colera'),
    criterio('hipovolemia_app', 'hipovolemia', 'Diarreia ou vômito com sinal de desidratação grave: plano C', hipovolemia,
      function (ctx) { return 'Sinais: ' + (malPerfundido(ctx) ? 'má perfusão' : 'consciência alterada') + (sinaisSeco(ctx).length ? '; ' + sinaisSeco(ctx).join('; ') : '') + '. Veia agora. Se o soro não resolver, reveja sepse, coração, sangue e adrenal.'; }, 'ms_diarreia'),
    criterio('eletrolitico_app', 'disturbio_eletrolitico', 'Potássio ou sódio muito alterado, ou ECG sugestivo (cortes: regra do app)', eletrolitico, 'O coração sente o potássio; o cérebro sente o sódio. Corrigir devagar, com exame repetido.', 'msd_k'),
    // Moderadas
    criterio('clostri_app', 'clostridioides', 'Diarreia com antibiótico ou internação recente (regra do app)', clostri,
      function (ctx) { return clostriGrave(ctx) ? 'Há sinal de gravidade: leucócitos de 15.000, creatinina acima de 1,5, distensão ou má perfusão. Hospital.' : 'Suspeita sem gravidade. Pare o antibiótico que puder e colha a toxina, se houver onde.'; }, 'idsa_cdi'),
    criterio('inflamatoria_app', 'diarreia_inflamatoria', 'Diarreia com sangue ou febre alta', inflamatoria,
      function (ctx) { return indicaAtb(ctx) ? 'Há motivo para antibiótico: ' + (sim(ctx, 'sangue_fezes') && febreQ(ctx) ? 'sangue com febre.' : imuno(ctx) ? 'defesa baixa.' : 'exposição com febre alta.') : toxinaShiga(ctx) ? 'Sangue sem febre: pode ser a bactéria da toxina. Sem antibiótico. Reveja em 48 horas.' : 'Febre alta com diarreia, sem sangue: hidrate e observe. Antibiótico não é rotina.'; }, 'idsa2017'),
    criterio('hiperemese_app', 'hiperemese', 'Gravidez com menos de 20 semanas e vômito sem diarreia', hiperemese,
      function (ctx) { return (hiperGrave(ctx) ? 'Há sinal de hiperêmese: não segura líquido, perdeu peso, tem cetona ou está seca. ' : 'Vômito da gravidez, sem sinal de gravidade até aqui. ') + 'Falta saber se a gestação está no útero e se é única.' + (ig(ctx) === null ? ' Informe a idade gestacional.' : ''); }, 'ufmg_nvg'),
    criterio('persistente_app', 'diarreia_persistente', 'Diarreia há 14 dias ou mais', function (ctx) { return diarreia(ctx) && longa(ctx); }, 'Passou do tempo do vírus. Parasita, HIV, colite, tireoide, remédio e tumor. Investigar com data.', 'idsa2017'),
    // Leves
    criterio('toxina_app', 'intoxicacao_alimentar', 'Vômito horas depois de comida suspeita, sem febre (regra do app)', toxina, 'Toxina pronta. Costuma acabar em um dia. Dois ou mais com a mesma refeição: notificar.', 'raciocinio'),
    criterio('vertigem_app', 'vertigem_periferica', 'Vertigem com olhos, marcha e força sem sinal central (regra do app)', vertigem, function (ctx) { return sim(ctx, 'tontura_curta') ? 'Gira só com o movimento e passa logo: cristal solto. A manobra trata.' : 'Gira sem parar, com padrão de ouvido. Reexamine a marcha antes da alta.'; }, 'raciocinio'),
    criterio('gastro_app', 'gastroenterite', 'Diarreia de menos de 14 dias, sem sangue nem sinal de alarme', gastro, function (ctx) { return 'O intestino está aberto e irritado. Líquido resolve; antibiótico não.' + (anos(ctx, 65) ? ' Nesta idade, reexamine a barriga antes de aceitar.' : ''); }, 'ms_diarreia'),
    criterio('vomito_app', 'vomito_sem_causa', 'Vômito sem diarreia, com tudo respondido e examinado (regra do app)',
      function (ctx) { return soVomito(ctx) && !graveFechado(ctx) && !hiperemese(ctx) && !vertigem(ctx) && !toxina(ctx) && !essenciais(ctx).length; },
      'Nada grave hoje, e a causa ainda não apareceu. Diga isso e marque retorno em 24 horas (prazo: regra do app).', 'raciocinio')
  ];
  function visivel(x, ctx) { try { return !x.se || !!x.se(ctx); } catch (e) { return false; } }
  function essenciais(ctx) {
    var f = [];
    PERGUNTAS.forEach(function (p) { if (p.essencial && visivel(p, ctx) && (!respondida(ctx, p.id) || (['ecg_resultado', 'ecg_repetido', 'teste_gravidez'].indexOf(p.id) >= 0 && op(ctx, p.id, 'nao_feito')))) { f.push(p.id); } });
    EXAME.forEach(function (x) { if (x.essencial && x.sistema !== US && visivel(x, ctx) && !examinado(ctx, x.id)) { f.push(x.id); } });
    return f;
  }

  // ---------- Red flags ----------
  // duvida: true = ponto em aberto; segura a alta, sem mandar transferir.
  function flag(id, quando, texto, acao, fonte, duvida) { return { id: id, quando: quando, texto: texto, acao: acao, fonte: fonte, duvida: !!duvida }; }
  function reexaminado(ctx) { return medidas(ctx).length > 0 && normal(ctx, 'abdome_dor') && normal(ctx, 'defesa') && sim(ctx, 'melhorou_tratamento') && !sim(ctx, 'dor_forte_continua') && !alterado(ctx, 'distensao'); }
  function perdaGrande(ctx) { return muitas(ctx) || plano(ctx) === 'B' || naoSegura(ctx); }
  var REDFLAGS = [
    flag('rf_perfusao', malPerfundido, 'Má perfusão.', 'Dois acessos e volume já. Glicemia. Se o soro não resolve: sepse, coração, sangue ou adrenal, no capítulo de hipotensão.', 'ms_diarreia'),
    flag('rf_sepse', sepse, 'Infecção com sinal de sepse, ou febre depois de quimioterapia.', 'Antibiótico em até 1 hora, volume e transferência.', 'hcuftm2026'),
    flag('rf_infarto', infarto, 'ECG com isquemia.', 'Monitor, AAS se liberado e reperfusão. Capítulo de dor torácica.', 'sbc_dor'),
    flag('rf_hemorragia', hemorragia, 'Hemorragia digestiva.', 'Dois acessos, jejum, omeprazol e hospital com endoscopia.', 'curitiba_hda'),
    flag('rf_intoxicacao', intoxicacao, 'Intoxicação.', 'Ligue 0800 722 6001 (Disque-Intoxicação) ou, em Santa Catarina, 0800 643 5252. Colinérgico: atropina antes de tudo.', 'ciatox'),
    flag('rf_botulismo', botulismo, 'Visão e força alteradas depois de alimento suspeito: botulismo.', 'Vigilância agora: ela libera o soro. Hospital com ventilador.', 'sp_botulismo'),
    flag('rf_neuro', function (ctx) { return neurologico(ctx) && !botulismo(ctx); }, 'Vômito com sinal neurológico.', 'Glicemia, hora em que estava bem e transferência para imagem. Capítulo de cefaleia.', 'raciocinio'),
    flag('rf_cad', cetoacidose, 'Cetoacidose.', 'SF 0,9% já, potássio antes da insulina e transferência.', 'sbd_cad'),
    flag('rf_adrenal', adrenal, 'Falta de corticoide.', 'Hidrocortisona 100 mg EV ou IM agora, com soro.', 'endo2020'),
    flag('rf_ectopica', ectopica, 'Gravidez possível com dor forte.', 'Ectópica até ver o útero ocupado. Dois acessos e ginecologia.', 'ufmg_ectopica'),
    flag('rf_abdome', function (ctx) { return abdome(ctx) && !ectopica(ctx); }, 'Barriga cirúrgica.', 'Jejum, analgesia, antibiótico e cirurgião. Capítulo de dor abdominal.', 'wses_isq'),
    flag('rf_obstrucao', obstrucao, 'Intestino obstruído ou hérnia presa.', 'Jejum, sonda aberta, soro e cirurgia.', 'bologna'),
    flag('rf_crise', crise, 'Crise de colite.', 'Hospital com gastroenterologista e cirurgia. Sem loperamida e sem opioide.', 'aga_colite'),
    flag('rf_colera', colera, 'Suspeita de cólera.', 'Volume, antibiótico em dose única e notificação em até 24 horas.', 'ms_colera'),
    flag('rf_eletrolito', eletrolitico, 'Potássio ou sódio perigoso.', 'Monitor, ECG e correção com exame repetido.', 'msd_k'),
    flag('rf_clostri', clostriGrave, 'Clostridioides com gravidade.', 'Vancomicina por boca, metronidazol na veia se houver distensão, e hospital com cirurgia.', 'idsa_cdi'),
    flag('rf_shu', function (ctx) { return toxinaShiga(ctx) && ((labAcima(ctx, 'creatinina', 1.5) && !algumDe(ctx, ['drc', 'dialise'])) || labAbaixo(ctx, 'plaquetas', 150000)); }, 'Sangue nas fezes com plaqueta baixa ou creatinina alta.', 'Síndrome hemolítico-urêmica até afastar. Sem antibiótico. Hospital com diálise.', 'idsa2017'),
    flag('rf_pre_eclampsia', preEclampsia, 'Gestante de 20 semanas ou mais com pressão alta, dor forte ou cefaleia.', 'Pré-eclâmpsia ou HELLP: obstetrícia agora.', 'raciocinio'),
    flag('rf_hiperemese', function (ctx) { return hiperGrave(ctx) && (op(ctx, 'cetona', 'positiva') || sim(ctx, 'perda_peso')); }, 'Hiperêmese com cetona ou perda de peso.', 'Tiamina, soro, antiemético na veia e maternidade.', 'ufmg_nvg'),
    // Pontos em aberto
    flag('rf_ecg', function (ctx) { return pedeEcg(ctx) && !ecgLido(ctx); }, 'Infarto ainda não afastado: falta ler o ECG.', 'ECG agora. Vem antes do antiemético.', 'sbc_dor', true),
    flag('rf_peito', function (ctx) { return sim(ctx, 'dor_peito_suor') && riscoCoracao(ctx) && ecgLido(ctx) && !infarto(ctx) && !(op(ctx, 'ecg_repetido', 'normal') && tropoNormal(ctx)); }, 'Aperto no peito ou suor frio, com ECG sem isquemia.', 'Repita o ECG e colha troponina. Capítulo de dor torácica.', 'sbc_dor', true),
    flag('rf_cetona', function (ctx) { return pedeCetona(ctx) && !cetoacidose(ctx) && !op(ctx, 'cetona', 'negativa'); }, 'Cetoacidose ainda não afastada.', 'Cetona ou gasometria hoje, mesmo com glicemia pouco alta. Suspenda a gliflozina. Não pare a insulina de base.', 'sbd_cad', true),
    flag('rf_barriga', function (ctx) { return abdomeAberto(ctx) && !reexaminado(ctx); }, 'A barriga ainda não está clara.', 'Trate a dor, abra uma nova medida e palpe de novo em 1 a 2 horas (prazo: regra do app). Abra dor abdominal.', 'raciocinio', true),
    flag('rf_raia', function (ctx) { return soRaia(ctx) && !hemorragia(ctx) && !(labAcima(ctx, 'hemoglobina', 12) || (medidas(ctx).length > 0 && sim(ctx, 'melhorou_tratamento'))); }, 'Raias de sangue depois de vomitar.', 'Observe algumas horas, com nova medida de pulso e pressão. Hemoglobina, se houver.', 'raciocinio', true),
    flag('rf_pretas', function (ctx) { return sim(ctx, 'fezes_pretas') && normal(ctx, 'toque_retal') && !hemorragia(ctx) && lab(ctx, 'hemoglobina') === null; }, 'Fezes escuras com toque limpo.', 'Pergunte de ferro e bismuto. Hemoglobina hoje.', 'raciocinio', true),
    flag('rf_febre_vomito', function (ctx) { return soVomito(ctx) && febreQ(ctx) && !graveFechado(ctx) && !(lab(ctx, 'leucocitos') !== null && sim(ctx, 'melhorou_tratamento')); }, 'Vômito com febre e sem diarreia.', 'Não é gastroenterite: dengue, rim, vesícula, meninge ou pulmão. Abra o capítulo de febre.', 'raciocinio', true),
    flag('rf_vertigem', function (ctx) { return sim(ctx, 'tontura_gira') && !neurologico(ctx) && nao(ctx, 'tontura_curta') && !normal(ctx, 'impulso_cabeca') && (anos(ctx, 50) || algumDe(ctx, ['has', 'diabetes', 'cardiopatia', 'fibrilacao_atrial'])); }, 'Vertigem contínua com risco vascular.', 'Faça o impulso da cabeça. Sem ele, discuta imagem: AVC de cerebelo pode ter força normal.', 'raciocinio', true),
    flag('rf_cefaleia', function (ctx) { return sim(ctx, 'cefaleia_forte') && !neurologico(ctx); }, 'Dor de cabeça forte com vômito.', 'Abra o capítulo de cefaleia antes da alta.', 'raciocinio', true),
    flag('rf_hiper_aberta', function (ctx) { return hiperGrave(ctx) && !(op(ctx, 'cetona', 'positiva') || sim(ctx, 'perda_peso')); }, 'Gestante que não segura líquido ou está seca.', 'Soro com tiamina, antiemético e cetona. Não melhorou em horas: maternidade.', 'ufmg_nvg', true),
    flag('rf_gestante', function (ctx) { return gestacaoTardia(ctx) && soVomito(ctx) && !preEclampsia(ctx); }, 'Vômito novo depois de 20 semanas.', 'Não é enjoo da gravidez até afastar pré-eclâmpsia, fígado, rim e apendicite. Fale com a obstetrícia.', 'ufmg_nvg', true),
    flag('rf_ictericia', function (ctx) { return alterado(ctx, 'ictericia') && !abdome(ctx); }, 'Olho amarelo.', 'Bilirrubina, TGO, TGP e coagulação hoje. Hepatite A: notificar. INR alto ou sonolência: hospital.', 'raciocinio', true),
    flag('rf_imuno', function (ctx) { return imuno(ctx) && diarreia(ctx) && !sepse(ctx) && (febreQ(ctx) || sim(ctx, 'sangue_fezes') || plano(ctx) === 'B' || tem(ctx, 'quimio_recente')) && (lab(ctx, 'leucocitos') === null || lab(ctx, 'creatinina') === null); }, 'Defesa baixa com diarreia.', 'Hemograma e creatinina antes de decidir. Combine com quem acompanha.', 'idsa2017', true),
    flag('rf_rim', function (ctx) { return perdaGrande(ctx) && (algumDe(ctx, ['drc', 'dialise', 'litio', 'digital']) || (tem(ctx, 'ieca_bra') && tem(ctx, 'diuretico'))) && (lab(ctx, 'creatinina') === null || lab(ctx, 'potassio') === null); }, 'Perda grande em quem tem rim ou remédio de risco.', 'Creatinina e potássio hoje. Lítio ou digital: dosagem na referência.', 'nhs_pausa', true),
    flag('rf_adrenal_aberta', function (ctx) { return tem(ctx, 'corticoide_cronico') && !adrenal(ctx); }, 'Usa corticoide e está doente.', 'Garanta que tomou e segurou o comprimido de hoje. Não pode parar. Combine o aumento com quem acompanha (dose não confirmada).', 'endo2020', true),
    flag('rf_pa_isolada', function (ctx) { return paIsolada(ctx) && !(sv(ctx, 'pasHabitual') !== null && sv(ctx, 'pasHabitual') <= 105); }, 'Pressão baixa isolada, com boa perfusão.', 'Hidrate, meça de novo em 10 minutos e pergunte a pressão habitual.', 'raciocinio', true),
    flag('rf_hipoglicemia', function (ctx) { return abaixo(ctx, 'hgt', 70); }, 'Glicemia baixa.', 'Corrigir e examinar de novo.', 'raciocinio', true)
  ];
  REDFLAGS.forEach(function (f) { if (['rf_peito', 'rf_cetona', 'rf_raia'].indexOf(f.id) >= 0) { f.guarda = true; } });
  // Quem usa corticoide, tomou e segurou o comprimido: a pergunta já responde.
  REDFLAGS.forEach(function (f) { if (f.id === 'rf_adrenal_aberta') { var q = f.quando; f.quando = function (ctx) { return q(ctx) && !(nao(ctx, 'parou_corticoide') && sim(ctx, 'bebe_bem')); }; } });

  // ---------- Remédios: o que libera ----------
  function passo(ordem, id, texto, curtaT, dose, porque, fonte, se) {
    var p = { ordem: ordem, id: id, texto: texto, dose: dose ? (typeof dose === 'function' ? dose : fixa(dose)) : fixa(null), porque: porque, fonte: fonte, conferir: true };
    if (curtaT) { p.doseCurta = typeof curtaT === 'function' ? curtaT : fixa(curtaT); }
    if (se) { p.se = se; }
    return p;
  }
  function fez(ctx, ids) { return (ctx.feitos || []).some(function (f) { return f && ids.indexOf(String(f.id || '').replace(/^dado_/, '')) >= 0; }); }
  function alergia(ctx) { return tem(ctx, 'alergia_conhecida') ? ' Alergia marcada: conferir o nome antes.' : ''; }
  function semBeta(ctx) { return sim(ctx, 'alergia_betalactamico'); }
  function perguntaBeta(ctx) { return respondida(ctx, 'alergia_betalactamico') ? '' : ' Pergunte antes por reação grave a penicilina ou cefalosporina.'; }
  var SEM_PESO = ' Informe o peso.';
  function semPeso(ctx) { return peso(ctx) === null ? SEM_PESO : ''; }
  function kg(ctx, porKg) { var p = peso(ctx); return p === null ? porKg + ' mL/kg' : br(p * porKg, 0) + ' mL (' + porKg + ' mL/kg)'; }
  function semBoca(ctx) { return naoSegura(ctx) || consciencia(ctx) || peritonio(ctx) || obstrucao(ctx) || hemorragia(ctx) || abdome(ctx) || preEclampsia(ctx); }
  // Quem está grave recebe o antiemético e o analgésico na veia, mesmo engolindo.
  function pelaVeia(ctx) { return naoSegura(ctx) || semBoca(ctx) || cetoacidose(ctx) || sepse(ctx) || adrenal(ctx) || intoxicacao(ctx) || crise(ctx) || plano(ctx) === 'C'; }

  function alergicoDipirona(ctx) { return algumDe(ctx, ['alergia_dipirona', 'alergia_aas']) || sim(ctx, 'alergia_analgesico'); }
  function impedeDipirona(ctx) { return alergicoDipirona(ctx) || prenhe(ctx) || amamenta(ctx) || malPerfundido(ctx) || abaixo(ctx, 'pas', 100) || tem(ctx, 'quimio_recente'); }
  function podeDipirona(ctx) { return nao(ctx, 'alergia_analgesico') && sv(ctx, 'pas') !== null && !impedeDipirona(ctx); }
  function podeParacetamol(ctx) { return (figado(ctx) || nao(ctx, 'figado_doente')) && !alterado(ctx, 'ictericia'); }
  function qtRuim(ctx) { return tem(ctx, 'qt_longo') || op(ctx, 'ecg_resultado', 'outro') || labAbaixo(ctx, 'potassio', 3.5) || infarto(ctx); }
  function gravidezInicial(ctx) { return prenhe(ctx) && !(ig(ctx) !== null && ig(ctx) > 10); }
  function podeOndansetrona(ctx) { return !qtRuim(ctx) && !gravidezInicial(ctx) && !(pedeEcg(ctx) && !ecgLido(ctx)) && !(tem(ctx, 'cardiopatia') && !ecgLido(ctx)); }
  function podeMetoclopramida(ctx) { return !tem(ctx, 'doenca_neuro') && !obstrucao(ctx) && !hemorragia(ctx) && !peritonio(ctx) && !consciencia(ctx); }
  function podeDimenidrinato(ctx) { return !tem(ctx, 'glaucoma_prostata') && !consciencia(ctx) && !colinergica(ctx); }
  function podeEscopolamina(ctx) {
    return !anos(ctx, 65) && !prenhe(ctx) && !acima(ctx, 'fc', 100) && !peritonio(ctx) && !obstrucao(ctx) && !alterado(ctx, 'distensao') && !algumDe(ctx, ['glaucoma_prostata', 'cardiopatia', 'fibrilacao_atrial']) && !inflamatoria(ctx) && !clostri(ctx) && !crise(ctx);
  }
  // Divergência: o cartaz do Ministério não usa antidiarreico; a IDSA 2017 aceita no adulto com diarreia aquosa sem febre.
  function podeLoperamida(ctx) {
    return diarreia(ctx) && !longa(ctx) && nao(ctx, 'sangue_fezes') && nao(ctx, 'febre') && !febreQ(ctx) && nao(ctx, 'antibiotico_3_meses') && !sim(ctx, 'internacao_recente') && !imuno(ctx) && !figado(ctx) && !prenhe(ctx) && !amamenta(ctx) && !qtRuim(ctx) && !anos(ctx, 65) &&
      !tem(ctx, 'doenca_inflamatoria_intestinal') && !sim(ctx, 'dor_forte_continua') && !alterado(ctx, 'distensao') && !sim(ctx, 'agua_de_arroz') && plano(ctx) === 'A';
  }
  function podeCipro(ctx) { return !prenhe(ctx) && !(fertil(ctx) && !op(ctx, 'teste_gravidez', 'negativo')) && !amamenta(ctx) && !algumDe(ctx, ['doenca_neuro']) && !qtRuim(ctx); }
  function podeAzitro(ctx) { return !qtRuim(ctx); }
  function podeAas(ctx) { return infarto(ctx) && nao(ctx, 'dor_rasga') && nao(ctx, 'alergia_analgesico') && !alergicoDipirona(ctx) && nao(ctx, 'fezes_pretas') && nao(ctx, 'vomito_sangue') && !hemorragia(ctx); }

  // ---------- Passos comuns ----------
  // Remédio que piora quem está perdendo líquido. A lista também serve ao papel do paciente.
  function pausas(ctx) {
    var L = [];
    function i(id, t) { if (tem(ctx, id)) { L.push(t); } }
    i('isglt2', 'Dapagliflozina ou empagliflozina: pausar já. Volta quando comer e beber normal.');
    i('metformina', 'Metformina: pausar se está desidratado. Volta quando passar, com o rim normal.');
    i('diuretico', tem(ctx, 'cardiopatia') ? 'Diurético: pesar com cuidado. No coração doente, parar pode encharcar.' : 'Diurético: pausar enquanto perde líquido, se está seco.');
    i('ieca_bra', tem(ctx, 'cardiopatia') ? 'Enalapril, losartana e parecidos: pausar só se a pressão está baixa ou ele está seco. Voltar logo: o coração precisa deles.' : 'Enalapril, losartana e parecidos: pausar se está seco ou com pressão baixa.');
    i('anti_inflamatorio', 'Anti-inflamatório: parar.');
    i('litio', 'Lítio: falar hoje com quem prescreve. Dosar antes de seguir. Não decidir sozinho em casa.');
    i('digital', 'Digoxina: creatinina, potássio e ECG antes da próxima dose.');
    i('insulina', 'Insulina de base: não parar. Medir a glicemia mais vezes e rever a rápida se não come.');
    i('corticoide_cronico', 'Corticoide: não parar. Vomitou o comprimido: voltar.');
    i('anticoagulante', 'Anticoagulante: não parar sozinho. Varfarina: INR em poucos dias.');
    return L;
  }
  function pausar(ordem) {
    return passo(ordem, 'pausar', 'Rever os remédios de uso contínuo enquanto perde líquido.', 'Remédios: o que pausar', function (ctx) { return pausas(ctx).join(' ') + ' Quadro leve, que bebe bem, não precisa parar tudo.'; },
      'O rim seco não elimina o remédio, e alguns tiram dele a última defesa.', 'nhs_pausa', function (ctx) { return pausas(ctx).length > 0; });
  }
  function hidratar(ordem) {
    return [
      passo(ordem, 'plano_a', 'Bebe e está bem: soro por boca depois de cada evacuação ou vômito.', 'Soro de reidratação após cada perda', function (ctx) { return 'Um copo depois de cada perda, em goles (tamanho: regra do app; o Ministério diz pequenos volumes e mais vezes). Comida de costume. Sem refrigerante, e chá ou suco sem açúcar.' + (algumDe(ctx, ['cardiopatia', 'drc', 'dialise']) ? ' Coração ou rim doente: volume combinado, sem passar da sede.' : ''); },
        'A porta que puxa sal com açúcar continua aberta mesmo no intestino doente.', 'ms_diarreia', function (ctx) { return plano(ctx) !== 'B' && plano(ctx) !== 'C' && !semBoca(ctx); }),
      passo(ordem, 'plano_b', 'Desidratado, mas bebe: reidratar por boca, aqui.', function (ctx) { var p = peso(ctx); return cuidado(ctx) ? 'Soro por boca, aos poucos' : p === null ? 'Soro por boca: 75 mL/kg em 4 a 6 h' : 'Soro por boca: ' + br(p * 0.075, 1) + ' L em 4 a 6 h'; }, function (ctx) {
        var p = peso(ctx);
        return (p === null ? '50 a 100 mL/kg em 4 a 6 horas, conforme a sede.' + SEM_PESO : br(p * 0.05, 1) + ' a ' + br(p * 0.1, 1) + ' L em 4 a 6 horas (50 a 100 mL/kg), conforme a sede.') + (cuidado(ctx) ? ' Idoso, coração ou rim doente: comece pela metade do menor volume, com ausculta (regra do app).' : '') + ' Reexamine a cada hora. Sumiram os sinais: plano A.';
      }, 'Por boca funciona tão bem quanto a veia em quem consegue beber.', 'ms_diarreia', function (ctx) { return plano(ctx) === 'B' && !semBoca(ctx); }),
      passo(ordem, 'soro_ev', 'Não pode contar com a boca agora: soro na veia em etapas.', function (ctx) { return cuidado(ctx) ? 'SF ou Ringer 250 mL e auscultar' : 'SF ou Ringer 500 mL e reavaliar'; }, function (ctx) { return (cuidado(ctx) ? 'SF 0,9% ou Ringer 250 mL em 30 min, com ausculta antes da próxima.' : 'SF 0,9% ou Ringer 500 mL em 30 min, e repetir conforme a urina e o pulso.') + ' Tamanho e tempo: regra do app.' + (semBoca(ctx) ? '' : ' Parou de vomitar: goles.'); },
        'Ganha tempo até o antiemético agir.', 'raciocinio', function (ctx) { return (naoSegura(ctx) || semBoca(ctx)) && plano(ctx) !== 'C' && !hemorragia(ctx) && !infarto(ctx); }),
      passo(ordem, 'plano_c', 'Plano C: soro rápido na veia agora.', function (ctx) { return 'SF ou Ringer ' + kg(ctx, 30) + ' em 30 min'; }, function (ctx) { return 'SF 0,9% ou Ringer ' + kg(ctx, 30) + ' em 30 minutos, por dois acessos. Depois ' + kg(ctx, 70) + ' em 2 horas e 30 minutos. Reavalie sempre: perfusão, ausculta, urina. Continua mal: correr mais rápido e rever a causa. Consegue beber: comece o soro por boca.' + semPeso(ctx); },
        'O vaso esvaziou. Devolver rápido evita que o rim morra.', 'ms_diarreia', planoCheio),
      passo(ordem, 'plano_c2', 'Segunda fase do plano C.', function (ctx) { return 'SF ou Ringer ' + kg(ctx, 70) + ' em 2 h 30'; }, function (ctx) { return 'SF 0,9% ou Ringer ' + kg(ctx, 70) + ' em 2 horas e 30 minutos. Pare antes se surgir estertor ou se já bebe e urina.' + semPeso(ctx); },
        'Repõe o que falta fora do vaso.', 'ms_diarreia', function (ctx) { return fez(ctx, ['plano_c']) && !cuidado(ctx) && !naoEAgua(ctx) && !fez(ctx, ['plano_c2']); }),
      volume(ordem)
    ];
  }
  function naoEAgua(ctx) { return sepse(ctx) || hemorragia(ctx) || infarto(ctx) || cetoacidose(ctx); }
  function planoCheio(ctx) { return plano(ctx) === 'C' && diarreia(ctx) && !cuidado(ctx) && !naoEAgua(ctx) && !fez(ctx, ['plano_c']); }
  function volume(ordem) {
    return passo(ordem, 'volume', 'Má perfusão: cristaloide em etapas, reavaliando a cada uma.', function (ctx) { return cuidado(ctx) ? '250 mL e ausculta' : '500 mL e reavaliar'; }, function (ctx) {
      var p = peso(ctx);
      return (cuidado(ctx) ? 'SF 0,9% ou Ringer 250 mL em 15 a 30 min, com ausculta e saturação antes da próxima.' : 'SF 0,9% ou Ringer 500 mL em 15 a 30 min, e repetir (etapa: regra do app).') + (sepse(ctx) && !cuidado(ctx) ? (p === null ? ' Sepse: pelo menos 30 mL/kg em 3 horas.' + SEM_PESO : ' Sepse: cerca de ' + br(p * 30, 0) + ' mL em 3 horas (30 mL/kg).') : '') + ' PAM abaixo de 65 apesar disso: noradrenalina, no capítulo de hipotensão e choque.';
    }, 'O coração e o rim doentes não aguentam o plano C cheio. Quem manda parar é a ausculta.', 'ssc2026', function (ctx) { return plano(ctx) === 'C' && !planoCheio(ctx) && !(fez(ctx, ['plano_c']) && !fez(ctx, ['plano_c2']) && !cuidado(ctx) && !naoEAgua(ctx)) && !infarto(ctx) && !hemorragia(ctx) && !cetoacidose(ctx); });
  }
  function antiemetico(ordem) {
    return [
      passo(ordem, 'ondansetrona', 'Vômito: ondansetrona.', function (ctx) { return pelaVeia(ctx) ? 'Ondansetrona 4 mg EV lenta' : 'Ondansetrona 8 mg por boca'; }, function (ctx) {
        return (pelaVeia(ctx) ? (anos(ctx, 65) ? 'Ondansetrona 4 mg EV, diluída, em 15 min.' : 'Ondansetrona 4 mg EV em 30 segundos ou mais.') + ' A bula traz essa dose para vômito de pós-operatório.' : 'Ondansetrona 8 mg por boca, no comprimido que dissolve; é a dose do Ministério para adulto que vomita na reidratação. Espere uns 15 minutos e ofereça goles (espera: regra do app).') + ' Pode prender o intestino e alongar o QT.' + (figado(ctx) ? ' Fígado muito doente: no máximo 8 mg por dia (limite a conferir na bula).' : '') + alergia(ctx);
      }, 'Cala o sinal que sai do intestino para o cérebro. Com o estômago quieto, a boca dá conta.', 'ms_diarreia', function (ctx) { return vomito(ctx) && podeOndansetrona(ctx); }),
      passo(ordem, 'metoclopramida', 'Vômito: metoclopramida na veia, devagar.', 'Metoclopramida 10 mg EV lenta', function (ctx) { return 'Metoclopramida 10 mg EV em pelo menos 3 minutos, até de 8 em 8 h.' + (rimDoente(ctx) ? ' Rim doente: metade da dose; se grave, um quarto.' : '') + (figado(ctx) ? ' Fígado muito doente: metade.' : '') + (amamenta(ctx) ? ' Amamentando: a bula não recomenda.' : '') + (anos(ctx, 65) ? ' Idoso: mais sonolência e tremor.' : '') + ' Correr rápido dá agitação.' + alergia(ctx); },
        'Esvazia o estômago e age no centro do vômito. Não usar em Parkinson, epilepsia, obstrução ou sangramento.', 'bula_metoclo', function (ctx) { return vomito(ctx) && !podeOndansetrona(ctx) && podeMetoclopramida(ctx); }),
      passo(ordem, 'dimenidrinato', 'Vômito ou vertigem: dimenidrinato.', 'Dimenidrinato 30 mg EV lento', function (ctx) { return 'Dimenidrinato 30 mg com piridoxina, 1 ampola EV diluída em 10 mL de SF, em pelo menos 2 minutos; pode repetir a cada 4 a 6 h.' + (gestante(ctx) ? ' Na gestação, o HC-UFMG usa 50 mg por boca ou EV a cada 6 h.' : '') + ' A ampola tem glicose: no diabético, conte com isso.' + (anos(ctx, 65) ? ' Idoso: sono, queda e confusão.' : '') + alergia(ctx); },
        'Acalma o labirinto. Dá sono: não dirigir.', 'bula_dramin', function (ctx) { return vomito(ctx) && podeDimenidrinato(ctx) && (sim(ctx, 'tontura_gira') || (!podeOndansetrona(ctx) && !podeMetoclopramida(ctx))); }),
      passo(ordem, 'antiemetico_falta', 'Antiemético: os três têm impedimento agora.', 'Antiemético: ver o que impede', function (ctx) { return (pedeEcg(ctx) && !ecgLido(ctx) ? 'Falta o ECG: ele pode liberar a ondansetrona. ' : '') + (labAbaixo(ctx, 'potassio', 3.5) ? 'Corrija o potássio. ' : '') + 'Jejum curto, soro e decisão com a referência.'; }, 'Cada um tem uma trava: coração, cérebro ou próstata.', 'raciocinio', function (ctx) { return vomito(ctx) && !podeOndansetrona(ctx) && !podeMetoclopramida(ctx) && !podeDimenidrinato(ctx); })
    ];
  }
  function dor(ordem) {
    return [
      passo(ordem, 'dipirona', 'Dor ou febre: dipirona.', 'Dipirona 500 mg a 1 g', function (ctx) { return (pelaVeia(ctx) ? 'Dipirona 1 g EV lenta, no máximo 1 mL por minuto.' : 'Dipirona 500 mg a 1 g por boca a cada 6 h.') + ' G6PD, porfiria ou metotrexato: não usar.' + alergia(ctx); }, 'Alivia sem ferir estômago nem rim. Correr rápido derruba a pressão.', 'ms_chik', function (ctx) { return comDor(ctx) && podeDipirona(ctx); }),
      passo(ordem, 'paracetamol', 'Dor ou febre: paracetamol.', function (ctx) { return figado(ctx) ? 'Paracetamol 500 mg, dose reduzida' : 'Paracetamol 500 a 750 mg por boca'; }, function (ctx) { return (figado(ctx) ? 'Paracetamol 500 mg por boca a cada 8 h (limite para fígado doente: não confirmado).' : 'Paracetamol 500 a 750 mg por boca a cada 6 h; máximo de 4 g por dia, somando antigripais.') + (naoSegura(ctx) ? ' Só quando parar de vomitar.' : '') + alergia(ctx); }, 'É a escolha na gravidez, na pressão baixa e na alergia à dipirona.', 'ms_dengue', function (ctx) { return comDor(ctx) && !podeDipirona(ctx) && podeParacetamol(ctx); }),
      passo(ordem, 'analgesico_falta', 'Analgésico: falta responder.', 'Analgésico: ver o que falta', function (ctx) {
        var L = [];
        if (!alergicoDipirona(ctx) && !nao(ctx, 'alergia_analgesico')) { L.push('alergia a dipirona, AAS ou anti-inflamatório'); }
        if (!figado(ctx) && !nao(ctx, 'figado_doente') && (alergicoDipirona(ctx) || impedeDipirona(ctx))) { L.push('doença do fígado ou álcool'); }
        if (sv(ctx, 'pas') === null) { L.push('medir a pressão'); }
        return L.length ? 'Falta: ' + L.join('; ') + '.' : 'Dipirona e paracetamol têm impedimento. Decidir com a referência.';
      }, 'Cada um tem uma trava.', 'raciocinio', function (ctx) { return comDor(ctx) && !podeDipirona(ctx) && !podeParacetamol(ctx); }),
      passo(ordem, 'escopolamina', 'Cólica que incomoda: escopolamina.', 'Escopolamina 20 mg EV lenta', function (ctx) { return 'Butilbrometo de escopolamina 20 mg EV lenta. Pode repetir; máximo de 100 mg por dia.' + alergia(ctx); }, 'Relaxa a alça. Não usar com sangue, febre alta, barriga inchada, glaucoma ou próstata.', 'bula_escopolamina', function (ctx) { return sim(ctx, 'dor_abdominal') && nao(ctx, 'dor_forte_continua') && podeEscopolamina(ctx); })
    ];
  }
  var CEF = ' Correr em pelo menos 30 min; nunca na mesma linha com Ringer ou cálcio.';
  // Mesmo esquema de sepse abdominal do capítulo de choque (HC-UFTM 2026).
  function doseAbdominal(ctx) {
    if (semBeta(ctx) && (prenhe(ctx) || amamenta(ctx))) { var p = peso(ctx); return 'Alergia grave e gravidez possível ou amamentação: clindamicina 900 mg EV mais gentamicina ' + (p === null ? '1,5 mg/kg' : br(p * 1.5, 0) + ' mg (1,5 mg/kg)') + ' EV. É o esquema obstétrico do HUAB 2025; uso no intestino a confirmar com a referência. Rim doente: só a primeira dose.' + semPeso(ctx); }
    if (semBeta(ctx)) { return 'Alergia grave a betalactâmico: ciprofloxacino 400 mg EV em 60 min mais metronidazol 500 mg EV em 20 min.' + (tem(ctx, 'qt_longo') || tem(ctx, 'doenca_neuro') ? ' QT longo ou epilepsia: discutir com a referência antes do ciprofloxacino.' : '') + alergia(ctx); }
    if (neutropenia(ctx)) { return 'Quimioterapia com febre: cefepime 2 g EV (Einstein 2023) mais metronidazol 500 mg EV, em linhas separadas. Sem cefepime: ceftriaxona 2 g EV como ponte.' + perguntaBeta(ctx) + alergia(ctx); }
    return 'Ceftriaxona 2 g EV mais metronidazol 500 mg EV em 20 min. Primeira dose cheia, sem esperar creatinina.' + CEF + perguntaBeta(ctx) + alergia(ctx);
  }
  function antibioticoEv(ordem, se) {
    return passo(ordem, 'antibiotico_ev', 'Antibiótico na veia, na primeira hora.', function (ctx) { return semBeta(ctx) ? 'Alergia grave: outro esquema EV' : neutropenia(ctx) ? 'Cefepime 2 g mais metronidazol EV' : 'Ceftriaxona 2 g mais metronidazol 500 mg EV'; }, doseAbdominal, 'O intestino mistura bactéria com e sem ar. Um só não cobre.', 'hcuftm2026', se);
  }
  function antibioticoBoca(ordem) {
    return [
      passo(ordem, 'ciprofloxacino', 'Sangue com febre, ou defesa baixa: ciprofloxacino.', function (ctx) { return rimDoente(ctx) ? 'Ciprofloxacino: ajustar pelo rim' : 'Ciprofloxacino 500 mg, 12 em 12 h, 3 dias'; }, function (ctx) { return (rimDoente(ctx) ? 'Doença renal, pela bula: clearance de 31 a 60, até 1 g por dia; 30 ou menos, até 500 mg por dia. Por 3 dias.' : 'Ciprofloxacino 500 mg por boca a cada 12 h, por 3 dias.') + ' Aneurisma de aorta ou tizanidina: não usar.' + (tem(ctx, 'anticoagulante') ? ' Varfarina: o INR sobe.' : '') + (diabetico(ctx) ? ' Diabético: pode baixar a glicemia.' : '') + (anos(ctx, 65) || tem(ctx, 'corticoide_cronico') ? ' Idoso ou corticoide: risco no tendão; prefira a azitromicina.' : '') + alergia(ctx); },
        'Pega a Shigella, que é quem mais causa disenteria. Campylobacter muitas vezes resiste.', 'ms_diarreia', function (ctx) { return indicaAtb(ctx) && !colera(ctx) && podeCipro(ctx) && !naoSegura(ctx); }),
      passo(ordem, 'azitromicina', 'Ciprofloxacino não pode: azitromicina.', 'Azitromicina 500 mg ao dia, 3 dias', function (ctx) { return 'Azitromicina 500 mg por boca, 1 vez ao dia, por 3 dias; ou 1 g em dose única. QT longo: não usar.' + alergia(ctx); }, 'Serve na gravidez e cobre Campylobacter. Também é opção da IDSA.', 'milmed2017', function (ctx) { return indicaAtb(ctx) && !colera(ctx) && !podeCipro(ctx) && podeAzitro(ctx) && !naoSegura(ctx); }),
      passo(ordem, 'ceftriaxona_disenteria', 'Vomita, ou os dois por boca não podem: ceftriaxona.', function (ctx) { return semBeta(ctx) ? 'Alergia grave: outro esquema' : 'Ceftriaxona 2 g, 1 vez ao dia'; }, function (ctx) { return semBeta(ctx) ? (podeCipro(ctx) ? 'Alergia grave: ciprofloxacino 400 mg EV em 60 min, até conseguir a boca (dose da sepse abdominal; uso aqui a confirmar).' : podeAzitro(ctx) ? 'Alergia grave: azitromicina 500 mg EV em 60 min ou mais, até conseguir a boca (uso aqui a confirmar).' : 'Alergia grave e QT alterado: corrigir o potássio, repetir o ECG e decidir com a referência hoje.') : 'Ceftriaxona 2 g EV, 1 vez ao dia, por 3 a 5 dias. O Ministério escreve 50 a 100 mg/kg IM ao dia, sem teto; 2 g é a dose usada nos outros capítulos (teto a confirmar).' + CEF + perguntaBeta(ctx) + alergia(ctx); }, 'Não depende do estômago nem mexe no QT.', 'ms_diarreia', function (ctx) { return indicaAtb(ctx) && !colera(ctx) && (naoSegura(ctx) || (!podeCipro(ctx) && !podeAzitro(ctx))); }),
      passo(ordem, 'sem_antibiotico', 'Sem antibiótico neste caso.', 'Sem antibiótico', function (ctx) { return toxinaShiga(ctx) ? 'Sangue sem febre: pode ser a Escherichia coli da toxina. Reveja em 48 horas, com hemograma e creatinina. Se febre aparecer, muda.' : 'Febre alta sem sangue: hidrate e reveja em 48 horas.'; }, 'Matar essa bactéria solta a toxina toda de uma vez, e ela fecha os vasos do rim.', 'idsa2017', function (ctx) { return inflamatoria(ctx) && !indicaAtb(ctx) && !sepse(ctx) && !abdome(ctx); })
    ];
  }
  function loperamida(ordem) {
    return passo(ordem, 'loperamida', 'Se precisa mesmo segurar a diarreia por um dia: loperamida. É opcional.', 'Loperamida: opcional, 4 mg e depois 2 mg', function (ctx) { return 'Loperamida 4 mg por boca e depois 2 mg após cada evacuação líquida; máximo de 16 mg por dia, por até 48 horas. Parar se vier febre, sangue ou barriga inchada. As fontes divergem: o cartaz do Ministério não usa antidiarreico; a IDSA 2017 aceita no adulto sem febre nem sangue. Decisão sua.' + alergia(ctx); },
      'Freia o intestino e dá tempo de absorver. Com bactéria invasiva, segura a toxina lá dentro.', 'bula_lope', podeLoperamida);
  }
  function monitor(ordem) { return passo(ordem, 'monitor', 'Monitor, dois acessos, glicemia e urina medida.', 'Monitor, dois acessos, glicemia', 'Perfusão, consciência e FR a cada 15 a 30 min no começo (intervalo: regra do app).', 'A piora aparece na pele e na respiração antes da pressão.', 'raciocinio'); }
  function transferir(ordem, texto, c) { return passo(ordem, 'transferencia', texto, c || 'Acionar a transferência agora', null, 'Aqui você ganha tempo. Quem resolve é o hospital com o recurso.', 'raciocinio'); }
  function capitulo(ordem, texto, c) { return passo(ordem, 'capitulo', texto, c, null, 'Lá está a conduta completa.', 'raciocinio'); }
  function preEcl(ordem) { return passo(ordem, 'pre_eclampsia', 'Pré-eclâmpsia ou HELLP: abrir o capítulo de cefaleia, na parte da gestante.', 'Pré-eclâmpsia: capítulo de cefaleia', 'Lá estão o remédio da pressão e o sulfato de magnésio. Ligue já para a maternidade.', 'Dor no alto da barriga com vômito, na gestante, é o fígado inchando.', 'raciocinio', preEclampsia); }
  function ecg(ordem) { return passo(ordem, 'ecg', 'ECG agora, antes do antiemético.', 'ECG', null, 'Mostra infarto, potássio, digital e QT num papel só.', 'sbc_dor', function (ctx) { return pedeEcg(ctx) && !ecgLido(ctx); }); }
  function gravidez(ordem) { return passo(ordem, 'teste_gravidez', 'Teste de gravidez antes dos remédios.', 'Teste de gravidez', null, 'Muda hipótese, remédio e destino.', 'ufmg_nvg', function (ctx) { return fertil(ctx) && !op(ctx, 'teste_gravidez', 'negativo') && !op(ctx, 'teste_gravidez', 'positivo') && (soVomito(ctx) || sim(ctx, 'atraso_menstrual') || indicaAtb(ctx)); }); }
  function surto(ordem) { return passo(ordem, 'notificar_surto', 'Dois ou mais doentes com a mesma comida ou água: notificar surto.', 'Notificar surto', 'Avise a vigilância do município hoje. Guarde o alimento na geladeira.', 'A sobra da comida é a prova.', 'ms_notifica', function (ctx) { return sim(ctx, 'outros_doentes'); }); }
  function higiene(ordem) { return passo(ordem, 'higiene', 'Lavar as mãos com água e sabão. Não cozinhar para os outros.', 'Mãos com sabão', function (ctx) { return sim(ctx, 'trabalha_alimentos') ? 'Trabalha com comida, criança ou doente: afastar até 48 horas sem diarreia nem vômito (prazo: não confirmado).' : null; }, 'O vírus resiste ao álcool gel e sai nas fezes por dias.', 'raciocinio'); }
  var VOLTAR = 'Voltar já se: não consegue beber, vomita tudo, sangue nas fezes ou no vômito, dor forte que não passa, barriga inchada, sonolência, tontura ao levantar, urina muito pouca, febre alta, falta de ar ou aperto no peito.';
  function casa(ordem, texto) { return passo(ordem, 'casa', 'Explicar o retorno, por escrito.', 'Retorno explicado', texto, 'Quem está em casa vê a piora primeiro.', 'ms_diarreia'); }
  function rever(texto, porque) { return passo(1, 'rever', texto, null, null, porque, 'raciocinio'); }
  function evitar(texto, porque, fonte) { return { texto: texto, porque: porque, fonte: fonte }; }
  function observar(tempo, porque, fonte) { return { tempo: typeof tempo === 'function' ? tempo : fixa(tempo), porque: porque, fonte: fonte }; }
  function hospital(destinoTexto, passos, reverPasso, evita, transfere) {
    return { destino: 'transferencia', destinoTexto: destinoTexto, passos: passos, seNaoResponder: [].concat(reverPasso), evitar: evita, criteriosAlta: ['Sem alta com esta suspeita'],
      observacao: observar('Até a transferência, com monitor.', 'O quadro muda em horas.', 'raciocinio'), transferirSe: transfere };
  }
  var SEM_LOPE = evitar('Loperamida e escopolamina.', 'Param o cólon doente, que segura a toxina e dilata.', 'idsa2017');
  var SEM_AINE = evitar('Anti-inflamatório.', 'Fecha a artéria do rim justo quando falta água, e fere o estômago.', 'nhs_pausa');
  var SEM_ATB = evitar('Antibiótico para garantir.', 'Não encurta vírus nem toxina, e abre a porta ao Clostridioides.', 'idsa2017');
  var ALTA = ['Vitais completos e normais', 'Bebeu aqui e segurou', 'Urinou', 'Barriga mole, sem defesa', 'Alguém em casa e retorno explicado'];

  // Cuidados que valem em qualquer hipótese grave: sepse junto pede antibiótico.
  function sepseJunto(ctx) { return sepse(ctx) && !meningite(ctx); }
  function meninges(ctx) { return meningite(ctx) && (febreQ(ctx) || consciencia(ctx)); }
  function insulinaLivre(ctx) { return cetoacidose(ctx) && sv(ctx, 'hgt') !== null && !abaixo(ctx, 'hgt', 70) && lab(ctx, 'potassio') !== null && lab(ctx, 'potassio') > 3.3 && parte(ctx, 'recurso').bomba === 'sim'; }

  var CONDUTAS = {
    gastroenterite: { destino: 'alta', destinoTexto: 'Casa com soro por boca, comida de costume e retorno explicado.',
      passos: [].concat(preEcl(1), hidratar(1), ecg(1), antiemetico(1), dor(2), antibioticoEv(1, sepseJunto), pausar(2),
        passo(3, 'atb_em_uso', 'Está tomando antibiótico: ver se dá para parar.', 'Rever o antibiótico em uso', 'Quem receitou decide se dá para parar ou trocar. Piorou, teve febre ou passou de 5 evacuações: pense em Clostridioides.', 'Muitas vezes a diarreia é dele.', 'idsa_cdi', function (ctx) { return sim(ctx, 'antibiotico_3_meses'); }),
        loperamida(4), surto(4), higiene(4), casa(5, VOLTAR + ' Não melhorou em 2 dias: voltar.')),
      seNaoResponder: [rever('Não melhorou com líquido: refaça a barriga, a glicemia, o ECG e a pergunta do corticoide.', 'Gastroenterite melhora com soro. O resto não.')],
      evitar: [SEM_ATB, SEM_AINE, evitar('Refrigerante, suco adoçado e jejum.', 'Açúcar demais puxa água para o intestino. Comer ajuda a mucosa a voltar.', 'ms_diarreia')],
      criteriosAlta: ALTA, observacao: observar(function (ctx) { return plano(ctx) === 'B' ? 'Até sumirem os sinais de desidratação: 4 a 6 horas de soro por boca.' : 'Até beber e segurar.'; }, 'O risco é a água, não o vírus.', 'ms_diarreia'),
      transferirSe: ['Desidratação que não melhora', 'Dor que ficou fixa', 'Confusão', 'Sangue em volume'] },

    intoxicacao_alimentar: { destino: 'alta', destinoTexto: 'Casa quando segurar líquido. Notificar se há outros doentes.',
      passos: [].concat(hidratar(1), ecg(1), gravidez(1), antiemetico(1), dor(2), pausar(2),
        passo(2, 'olhar_botulismo', 'Conserva, enlatado ou embutido caseiro: olhar visão, pálpebra e voz.', 'Conserva caseira? Ver os olhos', 'Visão dupla, pálpebra caída ou voz fraca: hospital, mesmo que o vômito tenha passado.', 'A toxina do botulismo primeiro vomita e só depois paralisa.', 'sp_botulismo'),
        surto(3), higiene(4), casa(5, VOLTAR + ' E também: visão dupla, fala enrolada ou dificuldade para engolir.')),
      seNaoResponder: [rever('Passou de 24 horas vomitando: não é só toxina. Recomece pelo vômito sem causa.', 'A toxina se gasta em um dia.')],
      evitar: [SEM_ATB, SEM_AINE], criteriosAlta: ALTA.concat(['Visão e força normais']), observacao: observar('Até segurar líquido.', 'Dura horas.', 'raciocinio'),
      transferirSe: ['Alteração da visão, da fala ou da força', 'Desidratação que não melhora', 'Suspeita de agrotóxico no alimento'] },

    vomito_sem_causa: { destino: 'alta', destinoTexto: 'Casa só com ECG (se indicado), glicemia e gravidez vistos. Retorno em 24 horas (prazo: regra do app).',
      passos: [].concat(preEcl(1), ecg(1), gravidez(1), hidratar(1), antiemetico(1), dor(2), antibioticoEv(1, sepseJunto), pausar(2),
        passo(2, 'remedio_suspeito', 'Remédio novo: parar ou reduzir o que der.', 'Rever o remédio novo', 'Injeção para emagrecer, metformina, antibiótico, opioide e anti-inflamatório são os mais comuns. Combine com quem receitou.', 'É a causa que se conserta sem outro remédio.', 'raciocinio', function (ctx) { return sim(ctx, 'remedio_novo'); }),
        passo(2, 'tiamina_alcool', 'Álcool com glicemia baixa ou desnutrição: tiamina antes da glicose.', 'Tiamina 100 mg EV antes da glicose', function (ctx) { return 'Tiamina 100 mg EV antes da glicose (dose da fonte obstétrica; no álcool, dose a confirmar). Glicemia muito baixa: não atrase a glicose por ela.' + alergia(ctx); }, 'O açúcar gasta a última tiamina do cérebro.', 'msd_hiper', function (ctx) { return sim(ctx, 'alcool'); }),
        passo(3, 'explicar', 'Dizer: "não achei nada grave, e ainda não sei a causa".', 'Explicar a dúvida', 'Não escreva gastroenterite se não há diarreia.', 'O nome errado encerra a busca do próximo médico.', 'raciocinio'),
        casa(4, VOLTAR + ' Volte em 24 horas se ainda vomita, ou se aparecer diarreia com sangue, dor de cabeça forte ou olho amarelo.')),
      seNaoResponder: [rever('Segue vomitando: repita ECG e glicemia, palpe hérnia, ultrassom de alças e capítulo de cefaleia.', 'Uma das causas ainda não falou.')],
      evitar: [evitar('Chamar de virose sem diarreia.', 'Infarto, cetoacidose e AVC de cerebelo já foram para casa com esse nome.', 'raciocinio'), SEM_ATB, SEM_AINE], criteriosAlta: ALTA.concat(['Glicemia vista', 'ECG lido, se indicado', 'Teste de gravidez negativo, se em idade fértil']),
      observacao: observar('Até parar de vomitar e a barriga continuar mole num segundo exame.', 'O segundo exame acha o que o primeiro não viu.', 'raciocinio'), transferirSe: ['Vômito que não para', 'Dor forte', 'Confusão', 'ECG alterado'] },

    diarreia_inflamatoria: { destino: 'alta', destinoTexto: 'Bem disposto: casa, com antibiótico só se indicado, e retorno em 48 horas.',
      passos: [].concat(hidratar(1), gravidez(1), antibioticoEv(1, sepseJunto), antibioticoBoca(1), antiemetico(2), dor(2), pausar(2),
        passo(3, 'exames_sangue', 'Hemograma e creatinina. Coprocultura e toxina na referência, se grave ou se vai tratar.', 'Hemograma e creatinina', 'Sangue sem febre: repetir em 48 horas. Plaqueta que cai com creatinina que sobe é síndrome hemolítico-urêmica.', 'O rim avisa dias depois da diarreia.', 'idsa2017', function (ctx) { return sim(ctx, 'sangue_fezes') || imuno(ctx); }),
        passo(3, 'ameba', 'Sangue que não melhora em 48 horas: pensar em ameba.', 'Pensar em ameba', 'Parasitológico com trofozoíto ou antígeno. Metronidazol por 7 a 10 dias e depois um remédio de ação no intestino; doses não confirmadas nesta rodada.', 'A ameba fere o cólon devagar, com pouca febre. Corticoide dado por engano faz perfurar.', 'msd_ameba', function (ctx) { return sim(ctx, 'sangue_fezes') && !op(ctx, 'inicio', 'ate_6h') && !op(ctx, 'inicio', 'ate_3_dias'); }),
        surto(4), higiene(4), casa(5, VOLTAR + ' Retorno em 48 horas, mesmo melhor. Voltar antes se ficar pálido, inchado ou urinar pouco.')),
      seNaoResponder: [rever('Sangue depois de 48 horas de tratamento: Ministério manda ceftriaxona ou internação se está mal. Pense também em ameba, colite e isquemia.', 'Nem todo sangue é bactéria.')],
      evitar: [SEM_LOPE, evitar('Antibiótico no sangue sem febre.', 'Pode ser a Escherichia coli da toxina: aumenta o risco para o rim.', 'idsa2017'), SEM_AINE],
      criteriosAlta: ALTA.concat(['Sem defesa baixa', 'Retorno em 48 horas garantido']), observacao: observar('Até hidratar e reavaliar a febre.', 'Separa disenteria de sepse.', 'ms_diarreia'),
      transferirSe: ['Sepse ou plano C', 'Barriga inchada', 'Plaqueta baixa ou creatinina alta', 'Idoso com dor forte'] },

    colera_grave: hospital('Soro já. Transferir se não corrige rápido ou não há como repor a perda aqui.', [].concat(hidratar(1), monitor(1),
      passo(1, 'doxi_colera', 'Antibiótico em dose única: doxiciclina.', 'Doxiciclina 300 mg, dose única', function (ctx) { return 'Doxiciclina 300 mg por boca, dose única, com água e sentado, quando parar de vomitar.' + (prenhe(ctx) ? ' O Guia do Ministério inclui a gestante; a azitromicina é a alternativa. Decida com a obstetrícia.' : '') + alergia(ctx); }, 'Encurta a diarreia e a perda. Vem depois do soro.', 'ms_colera', function (ctx) { return colera(ctx) && !prenhe(ctx); }),
      passo(1, 'azitro_colera', 'Gravidez possível, ou doxiciclina não há: azitromicina.', 'Azitromicina 1 g, dose única', function (ctx) { return podeAzitro(ctx) ? 'Azitromicina 1 g por boca, dose única.' + alergia(ctx) : 'QT ou potássio alterado: corrija e repita o ECG antes. O Guia do Ministério aceita doxiciclina 300 mg em dose única também na gestante; decidir com a referência.'; }, 'Mesma ideia, sem depender da idade nem da gravidez.', 'ms_colera', function (ctx) { return colera(ctx) && prenhe(ctx); }),
      antibioticoEv(1, sepseJunto), antiemetico(2), pausar(2),
      passo(2, 'balanco', 'Medir o que sai e devolver o mesmo volume.', 'Repor o volume que sai', 'Balde graduado embaixo da maca furada, ou contar evacuações. Potássio e glicemia a cada poucas horas (intervalo: regra do app).', 'Sem isso, você sempre estará atrás da perda.', 'raciocinio'),
      passo(3, 'notificar', 'Notificar já na suspeita.', 'Notificação imediata, em até 24 horas', 'Colher fezes antes do antibiótico, se não atrasar. Ambiente limpo com cloro.', 'Um caso pode ser o primeiro de muitos.', 'ms_colera'), transferir(4, 'Dizer "suspeita de cólera", peso, volume dado e volume perdido.')),
      rever('Pressão não volta com o plano C: perda maior que a reposição, potássio baixo ou sepse.', 'Conte de novo o que saiu.'),
      [evitar('Loperamida.', 'O líquido continua saindo para dentro do intestino, só que você não vê.', 'ms_diarreia'), evitar('Esperar cultura para tratar ou notificar.', 'A perda é de horas.', 'ms_colera')], ['Plano C que não corrige', 'Gestante, idoso, coração ou rim doente']),

    clostridioides: { destino: 'observacao', destinoTexto: 'Sem gravidade: casa com o antibiótico anterior parado, vancomicina por boca e retorno em 48 horas (prazo: regra do app). Com gravidade: hospital.',
      passos: [].concat(
        passo(1, 'parar_antibiotico', 'Parar o antibiótico que causou, se puder.', 'Parar o antibiótico anterior', 'Fale com quem receitou se a infecção ainda precisa de tratamento.', 'Sem ele, a flora volta a ocupar o espaço.', 'raciocinio'),
        hidratar(1), antibioticoEv(1, sepseJunto),
        passo(1, 'vancomicina_oral', 'Vancomicina por boca.', function (ctx) { return clostriFulminante(ctx) ? 'Vancomicina 500 mg por boca, 6 em 6 h' : 'Vancomicina 125 mg por boca, 6 em 6 h, 10 dias'; }, function (ctx) { return (clostriFulminante(ctx) ? 'Fulminante: vancomicina 500 mg por boca ou sonda a cada 6 h; com intestino parado, somar por via retal no hospital.' : 'Vancomicina 125 mg por boca a cada 6 h, por 10 dias.') + ' O frasco injetável pode ser dado por boca (preparo a conferir com a farmácia). Na veia não funciona: não chega ao cólon. A primeira escolha da diretriz é fidaxomicina 200 mg de 12 em 12 h, difícil de achar aqui. Alergia grave a vancomicina: metronidazol.' + alergia(ctx); }, 'Fica dentro do intestino, onde a bactéria está.', 'idsa_cdi'),
        passo(1, 'metronidazol_cdi', 'Sem vancomicina, e sem gravidade: metronidazol por boca.', 'Metronidazol 500 mg, 8 em 8 h, 10 a 14 dias', function (ctx) { return 'Metronidazol 500 mg por boca a cada 8 h, por 10 a 14 dias, só se não há as outras. Sem álcool.' + (tem(ctx, 'anticoagulante') ? ' Varfarina: o INR sobe.' : '') + (prenhe(ctx) ? ' Gravidez possível: combinar com a obstetrícia.' : '') + (tem(ctx, 'litio') ? ' Lítio: pode subir.' : '') + alergia(ctx); }, 'Falha mais, mas é o que costuma haver.', 'idsa_cdi', function (ctx) { return !clostriGrave(ctx); }),
        passo(1, 'metronidazol_ev', 'Fulminante: somar metronidazol na veia.', 'Metronidazol 500 mg EV, 8 em 8 h', 'Metronidazol 500 mg EV a cada 8 h, junto da vancomicina.', 'Chega ao cólon pelo sangue quando o intestino parou.', 'idsa_cdi', clostriFulminante),
        antiemetico(2), dor(2), pausar(2),
        passo(2, 'exames_cdi', 'Hemograma e creatinina. Toxina nas fezes, na referência.', 'Leucócitos e creatinina', 'Leucócitos de 15.000 ou creatinina acima de 1,5: não é leve.', 'São eles que dizem a gravidade.', 'idsa_cdi'),
        passo(3, 'isolar', 'Luva, avental, banheiro separado e mãos com sabão.', 'Isolamento de contato', 'Limpar com cloro. Álcool gel não mata o esporo.', 'O esporo fica semanas na maçaneta.', 'raciocinio'),
        transferir(3, 'Dizer "suspeita de Clostridioides", antibiótico usado, leucócitos e creatinina.', function (ctx) { return clostriGrave(ctx) ? 'Acionar a transferência agora' : 'Transferir se inchar ou piorar'; }),
        casa(4, VOLTAR + ' Retorno em 48 horas. Diarreia que para de repente com barriga inchada: voltar na hora.')),
      seNaoResponder: [rever('Sem melhora em 48 a 72 horas, ou barriga inchada: hospital com cirurgia.', 'O cólon pode dilatar e furar.')],
      evitar: [SEM_LOPE, evitar('Vancomicina na veia para isto.', 'Não passa do sangue para o cólon.', 'raciocinio'), SEM_AINE], criteriosAlta: ALTA.concat(['Leucócitos abaixo de 15.000 e creatinina normal', 'Remédio na mão']),
      observacao: observar('Até ver leucócitos e creatinina.', 'A aparência engana.', 'idsa_cdi'), transferirSe: ['Leucócitos de 15.000 ou mais', 'Creatinina acima de 1,5', 'Distensão', 'Má perfusão'] },

    diarreia_persistente: { destino: 'alta', destinoTexto: 'Estável: casa, com exames pedidos e data de retorno. Sem antibiótico às cegas.',
      passos: [].concat(hidratar(1), antiemetico(2), dor(2), antibioticoEv(1, sepseJunto), pausar(2),
        passo(2, 'exames_persistente', 'Parasitológico em 3 amostras, com pesquisa de Giardia. HIV, hemograma, TSH, glicemia, potássio e creatinina.', 'Parasitológico, HIV, TSH, hemograma', 'Calprotectina fecal, sorologia para doença celíaca e colonoscopia na referência.', 'Cada um acha uma família: parasita, defesa, tireoide, perda e colite.', 'raciocinio'),
        passo(2, 'rever_remedio', 'Rever remédio, leite, adoçante e fezes presas no idoso.', 'Rever remédio e leite', 'Metformina, omeprazol, antidepressivo, olmesartana, colchicina e laxante.', 'Metade das respostas está na sacola de remédios (estimativa sem fonte).', 'raciocinio'),
        passo(3, 'pressa', 'Sangue, emagrecimento, anemia, acordar para evacuar ou mais de 50 anos: colonoscopia com pressa.', 'Sinais de alarme: colonoscopia', null, 'Intestino irritável não acorda ninguém nem emagrece.', 'raciocinio'),
        casa(4, VOLTAR + ' Retorno com os exames, com data marcada.')),
      seNaoResponder: [rever('Emagrecendo e fraco, ou potássio baixo: internar para investigar.', 'Ele já não absorve o bastante.')],
      evitar: [evitar('Metronidazol ou albendazol às cegas.', 'A IDSA manda evitar tratar sem causa depois de 14 dias. Se o parasitológico não for possível, a decisão é sua.', 'idsa2017'), SEM_LOPE], criteriosAlta: ALTA.concat(['Exames pedidos e retorno com data']),
      observacao: observar('Até corrigir água e potássio.', 'O resto é ambulatorial.', 'raciocinio'), transferirSe: ['Emagrecimento com fraqueza', 'Sangue com muitas evacuações', 'Potássio baixo', 'Defesa baixa com febre'] },

    doenca_inflamatoria: hospital('Transferir para hospital com gastroenterologia e cirurgia.', [].concat(monitor(1), hidratar(1), antibioticoEv(1, sepseJunto),
      passo(1, 'corticoide_crise', 'Corticoide na veia, combinado com a gastroenterologia.', 'Corticoide EV: combinar agora', function (ctx) { return 'Metilprednisolona 40 a 60 mg por dia EV (AGA 2020; a diretriz fala em dose equivalente). Só depois de falar com a referência e pensar em infecção.' + (tem(ctx, 'corticoide_cronico') ? ' Já usa corticoide: não pode ficar sem nenhum dia.' : '') + ' Barriga dura: cirurgia antes.' + alergia(ctx); }, 'Desliga a inflamação. Mas esconde perfuração e alimenta infecção.', 'aga_colite'),
      passo(2, 'exames_crise', 'Hemograma, potássio, creatinina e toxina de Clostridioides. Radiografia do abdome.', 'Hemograma, potássio, radiografia', 'Cólon transverso acima de 6 cm é megacólon (corte de conhecimento geral, a conferir).', 'Dilatado, ele pode furar hoje.', 'raciocinio'),
      antiemetico(2), dor(2), transferir(3, 'Dizer número de evacuações, pulso, hemoglobina e remédio que usa.')),
      rever('Dor que cresce ou distensão: megacólon ou perfuração.', 'A diarreia diminui porque o cólon parou.'), [SEM_LOPE, evitar('Opioide e anti-inflamatório.', 'Um para o cólon; o outro piora a doença.', 'raciocinio')], ['Toda crise com sangue, febre ou muitas evacuações']),

    hipovolemia: { destino: 'transferencia', destinoTexto: 'Soro rápido agora e vaga acionada. Corrigiu e a causa é simples: observar pelo menos 6 horas aqui.',
      passos: [].concat(hidratar(1), monitor(1),
        passo(1, 'potassio_ecg', 'ECG e, se houver, potássio, sódio e creatinina.', 'ECG, potássio, creatinina', null, 'Infarto, digital e potássio alterado também derrubam a pressão.', 'raciocinio'),
        antibioticoEv(1, sepseJunto), antiemetico(2), pausar(2),
        passo(2, 'nao_melhora', 'Pressão não subiu depois do volume: pensar em outra causa.', 'Não subiu? Outra causa', 'Sepse: antibiótico. Corticoide: hidrocortisona 100 mg EV ou IM (Society for Endocrinology, 2020). Coração: ECG e ausculta. Sangue: toque retal.', 'Desidratação responde ao soro. É assim que se separa.', 'endo2020'),
        transferir(3, 'Dizer peso, volume dado, urina e resposta.', 'Acionar a vaga; cancelar se corrigir')),
      seNaoResponder: [rever('PAM abaixo de 65 apesar do volume: noradrenalina, no capítulo de hipotensão e choque.', 'Aí o problema não é só água.')],
      evitar: [evitar('Esperar exame para começar o soro.', 'A pele fria já decidiu.', 'ms_diarreia'), SEM_AINE], criteriosAlta: ALTA.concat(['Perfusão normal há pelo menos 6 horas']),
      observacao: observar('Pelo menos 6 horas depois de corrigir.', 'A diarreia continua, e ele pode secar de novo.', 'ms_diarreia'), transferirSe: ['Não corrige com o plano C', 'Creatinina ou potássio alterados', 'Idoso, coração ou rim doente'] },

    sepse_abdominal: hospital('Transferir com antibiótico já feito e volume correndo.', [].concat(
      passo(1, 'hemocultura', 'Hemocultura antes do antibiótico, só se não atrasar.', 'Hemocultura, se não atrasar', null, 'Depois da primeira dose, a bactéria some do frasco.', 'hcuftm2026'),
      antibioticoEv(1), volume(1), monitor(1), antiemetico(2), dor(2), pausar(3),
      passo(2, 'foco', 'Achar onde está o pus: apêndice, vesícula, pelve, cateter.', 'Procurar o foco', 'Dengue grave e leptospirose também vomitam com pressão baixa: capítulo de febre.', 'Antibiótico não esvazia abscesso.', 'ssc2026'), transferir(3, 'Dizer "sepse", hora do antibiótico e volume dado.')),
      rever('PAM abaixo de 65 depois do volume: noradrenalina. Usa corticoide: hidrocortisona. Capítulo de hipotensão e choque.', 'O vaso aberto não segura só com água.'), [evitar('Chamar de virose porque tem diarreia.', 'A sepse também solta o intestino.', 'raciocinio')], ['Toda suspeita']),

    cetoacidose: hospital('Transferir para leito com insulina em bomba e laboratório seriado.', [].concat(
      passo(1, 'volume_cad', 'SF 0,9%. É o primeiro remédio.', function (ctx) { return cuidado(ctx) ? 'SF 0,9% 250 mL e auscultar' : 'SF 0,9% na primeira hora'; }, function (ctx) {
        var p = peso(ctx);
        return cuidado(ctx) ? 'Idoso, coração ou rim doente: etapas de 250 mL, com ausculta antes de cada uma.' : (p === null ? '15 a 20 mL/kg na primeira hora.' + SEM_PESO : br(Math.min(15 * p, 1500), 0) + ' a ' + br(Math.min(20 * p, 1500), 0) + ' mL na primeira hora (15 a 20 mL/kg; teto do app: 1.500 mL).');
      }, 'Só a água já baixa a glicemia e devolve sangue ao rim.', 'sbd_cad'),
      passo(1, 'potassio_cad', 'Potássio antes da insulina. ECG se o resultado demora.', 'Potássio antes da insulina', 'Potássio de 3,3 ou menos: repor e adiar a insulina. Abaixo de 5,2 e urinando: cloreto de potássio 10 a 30 mEq por litro de soro, por hora, para manter entre 4 e 5. Nunca em bolus. Doente renal: só com a referência.', 'A insulina empurra o potássio para dentro da célula. Se já está baixo, o coração para.', 'sbd_cad'),
      passo(2, 'insulina', 'Insulina regular em bomba. O potássio já foi visto.', 'Insulina 0,1 U/kg/h, com bomba', function (ctx) { var p = peso(ctx); return (p === null ? '0,1 U/kg/h EV, sem bolus.' + SEM_PESO : br(Math.min(0.1 * p, 15), 1) + ' U/h EV, sem bolus (0,1 U/kg/h; teto do app: 15 U/h).') + (abaixo(ctx, 'hgt', 250) ? ' Glicemia já abaixo de 250: soro com glicose a 5% desde o começo, senão ela despenca.' : ' Glicemia entre 200 e 250: passar para SG 5% e baixar para 0,02 a 0,05 U/kg/h.'); }, 'Desliga a fábrica de ácido. O açúcar normal não quer dizer que o ácido acabou.', 'sbd_cad', insulinaLivre),
      passo(2, 'insulina_falta', 'Insulina ainda não.', 'Insulina: ver o que falta', function (ctx) { var k = lab(ctx, 'potassio'); return sv(ctx, 'hgt') === null ? 'Falta a glicemia.' : k === null ? 'Falta o potássio. Sem ele, hidratar e transferir.' : k <= 3.3 ? 'Potássio de ' + br(k, 1) + ': repor antes.' : 'Precisa de bomba confirmada. Sem ela: hidratar e transferir.'; }, 'Insulina com potássio baixo pode parar o coração.', 'sbd_cad', function (ctx) { return !insulinaLivre(ctx); }),
      passo(1, 'parar_isglt2', 'Suspender a gliflozina.', 'Suspender a gliflozina', null, 'Ela mantém o ácido enquanto está no corpo.', 'nhs_pausa', function (ctx) { return tem(ctx, 'isglt2'); }),
      ecg(1), monitor(1), antibioticoEv(1, sepseJunto), antiemetico(2), dor(2),
      passo(3, 'gatilho', 'Procurar o gatilho: infecção, infarto, falta de insulina, pancreatite. Palpar de novo depois do soro.', 'Procurar o gatilho', null, 'A dor da acidose melhora com ela. A que fica é doença da barriga.', 'sbd_cad'), transferir(4, 'Dizer glicemia, cetona, potássio e volume dado.')),
      rever('Não melhora: sepse, infarto ou metformina com rim parado.', 'Outro ácido pode estar junto.'), [evitar('Descartar porque a glicemia é 180.', 'Com gliflozina, é o quadro típico.', 'sbd_cad'), evitar('Insulina antes do potássio.', 'Pode causar arritmia fatal.', 'sbd_cad')], ['Toda suspeita']),

    obstrucao_intestinal: hospital('Transferir para cirurgia geral.', [].concat(
      passo(1, 'sonda', 'Jejum e sonda nasogástrica aberta, se vomita ou está inchado.', 'Jejum e sonda aberta', null, 'Tira o que está represado e evita aspirar.', 'bologna'),
      hidratar(1), antibioticoEv(2, function (ctx) { return febreQ(ctx) || peritonio(ctx) || sepse(ctx); }), antiemetico(2), dor(2),
      passo(2, 'hernia_reduzir', 'Hérnia presa: não force se a pele está vermelha, se há febre ou defesa.', 'Hérnia: não forçar', null, 'Alça morta devolvida causa peritonite.', 'raciocinio', function (ctx) { return alterado(ctx, 'hernia'); }), pausar(3),
      capitulo(3, 'Conduta completa no capítulo de dor abdominal.', 'Abrir dor abdominal'), transferir(4, 'Dizer cirurgia prévia, hérnia e hora do último gás.')),
      rever('Dor que virou contínua, febre ou defesa: alça sem sangue. Avise que é emergência.', 'A cólica some quando a alça morre.'), [evitar('Laxante, metoclopramida e escopolamina.', 'Dois empurram contra a parede; a outra para o que ainda anda.', 'bologna')], ['Toda suspeita']),

    abdome_cirurgico: hospital('Transferir para cirurgia e imagem. Conduta completa no capítulo de dor abdominal.', [].concat(
      capitulo(1, 'Abrir dor abdominal para fechar o órgão.', 'Abrir dor abdominal'), gravidez(1),
      passo(1, 'ginecologia', 'Gravidez possível com dor: ginecologia agora, dois acessos.', 'Ginecologia já: ectópica?', 'Hemoglobina e tipagem, se houver, sem atrasar a saída.', 'Jovem sangra muito antes de a pressão cair.', 'ufmg_ectopica', ectopica),
      passo(1, 'angio', 'Idoso, coração doente ou fibrilação atrial: angiotomografia.', 'Isquemia: angiotomografia já', 'Dizer "suspeita de isquemia mesentérica" ao pedir a vaga. Heparina: combinar com o hospital.', 'Cada hora leva intestino.', 'wses_isq', isquemia),
      passo(1, 'jejum', 'Jejum, acesso e glicemia.', 'Jejum, acesso, glicemia', null, 'Pode ir para a sala hoje.', 'raciocinio'), antibioticoEv(1, function (ctx) { return !ectopica(ctx) || peritonio(ctx) && !prenhe(ctx) || sepse(ctx); }), hidratar(1), dor(1), antiemetico(2), ecg(1), pausar(3),
      transferir(3, 'Dizer o ponto da dor, se há defesa e a hora do antibiótico.')),
      rever('A dor passou de repente e depois se espalhou: perfurou.', 'A pressão cai quando o órgão rompe.'), [evitar('Deixar com dor para não mascarar.', 'O ponto continua no mesmo lugar.', 'raciocinio'), SEM_LOPE], ['Todo caso']),

    hemorragia_digestiva: hospital('Transferir para hospital com endoscopia e sangue.', [].concat(monitor(1),
      passo(1, 'volume_sangue', 'Má perfusão: soro em etapas pequenas, até chegar sangue.', 'SF 0,9% 250 mL e reavaliar', 'SF 0,9% 250 mL por vez (etapa: regra do app), até acordado e com pulso no punho. Sangue cedo.', 'Soro demais dilui o que ainda coagula. Na varize, sobe a pressão que sangra.', 'raciocinio', malPerfundido),
      passo(1, 'omeprazol', 'Omeprazol na veia.', 'Omeprazol 80 mg EV', function (ctx) { return 'Omeprazol 80 mg EV em bolus, depois 40 mg EV a cada 12 h.' + alergia(ctx); }, 'Sem ácido, o coágulo da úlcera se segura.', 'curitiba_hda', function (ctx) { return sim(ctx, 'vomito_sangue') || sim(ctx, 'fezes_pretas') || alterado(ctx, 'toque_retal'); }),
      passo(1, 'ceftriaxona_varizes', 'Fígado doente: antibiótico já.', function (ctx) { return semBeta(ctx) ? 'Alergia grave: ciprofloxacino' : 'Ceftriaxona 1 g EV'; }, function (ctx) { return semBeta(ctx) ? 'Alergia grave a betalactâmico: ciprofloxacino 400 mg EV em 60 min (uso aqui a confirmar com a referência).' : 'Ceftriaxona 1 g EV, 1 vez ao dia (Baveno VII, 2022). O protocolo de Curitiba (2022) usa 2 g: as fontes divergem.' + CEF + perguntaBeta(ctx) + alergia(ctx); }, 'O sangue no intestino alimenta bactéria, e o cirrótico morre de infecção.', 'baveno7', figado),
      passo(1, 'varizes', 'Varizes: droga que fecha os vasos do intestino, se houver.', 'Terlipressina: ver com a referência', 'Dose não confirmada nas fontes abertas. Não usar com doença coronária sem combinar.', 'Baixa a pressão dentro da varize.', 'baveno7', figado),
      passo(2, 'reverter', 'Anticoagulante e AAS: suspender a próxima dose e avisar o hospital.', 'Suspender a próxima dose', 'Nome, dose e hora da última tomada. Stent recente: decidir com a cardiologia. Reversão no hospital.', 'A hora da última dose decide o antídoto.', 'raciocinio', function (ctx) { return algumDe(ctx, ['anticoagulante', 'antiagregante', 'anti_inflamatorio']); }),
      passo(2, 'exames_sangue_hda', 'Hemoglobina, tipagem, creatinina, ureia e INR. Jejum.', 'Hemoglobina, tipagem, INR', 'Hemoglobina normal agora não tranquiliza: repetir.', 'O sangue leva horas para diluir.', 'raciocinio'), ecg(2), antiemetico(2), dor(2), transferir(3, 'Dizer pulso, pressão, hemoglobina, cirrose e anticoagulante.')),
      rever('Continua sangrando ou desmaiou: capítulo de hipotensão e choque, hemorrágico.', 'Precisa de sangue, não de soro.'), [evitar('Anti-inflamatório.', 'Abre a úlcera e trava a plaqueta.', 'raciocinio'), evitar('Ácido tranexâmico.', 'No estudo HALT-IT não reduziu morte e aumentou trombose (conforme o capítulo de choque).', 'haltit')], ['Toda hemorragia']),

    infarto_vomito: hospital('Transferir para hemodinâmica.', [].concat(monitor(1), capitulo(1, 'Abrir dor torácica: reperfusão e doses estão lá.', 'Abrir dor torácica'),
      passo(1, 'aas', 'AAS mastigado.', 'AAS 2 a 3 comprimidos de 100 mg, mastigar', function (ctx) { return 'AAS 160 a 325 mg: 2 a 3 comprimidos de 100 mg, mastigados, uma vez.' + (tem(ctx, 'ulcera_previa') ? ' Úlcera prévia: confirmar que não está ativa.' : '') + ' Se vomitou o comprimido, avise a hemodinâmica.' + alergia(ctx); }, 'Impede que o coágulo cresça.', 'sbc2015', podeAas),
      passo(1, 'aas_falta', 'Antes do AAS: ver o que falta.', 'Antes do AAS: ver o que falta', function (ctx) {
        var L = [];
        if (alergicoDipirona(ctx)) { return 'Alergia: sem AAS. Combinar clopidogrel com a referência agora.'; }
        if (sim(ctx, 'dor_rasga')) { return 'Dor que rasga: sem AAS até afastar a aorta.'; }
        if (hemorragia(ctx)) { return 'Está sangrando: decidir com a referência.'; }
        [['dor_rasga', 'dor que rasga'], ['alergia_analgesico', 'alergia'], ['fezes_pretas', 'fezes pretas'], ['vomito_sangue', 'vômito com sangue']].forEach(function (x) { if (!respondida(ctx, x[0])) { L.push(x[1]); } });
        return L.length ? 'Falta perguntar: ' + L.join('; ') + '.' : 'Há impedimento: decidir com a referência.';
      }, 'Na aorta rasgada e no sangramento, ele agrava.', 'sbc2015', function (ctx) { return !podeAas(ctx); }),
      passo(1, 'v3r', 'ECG com V3R e V4R.', 'V3R e V4R', 'Ventrículo direito acometido: sem nitrato, sem morfina.', 'Vômito com pressão baixa é cara de infarto inferior com o lado direito junto.', 'sbc_dor'),
      antiemetico(2), transferir(2, 'Reperfusão: ligar agora, com a hora do primeiro sintoma e a foto do ECG.', 'Reperfusão: ligar agora')),
      rever('Pressão baixa ou pulso lento: capítulo de hipotensão e choque.', 'O nó do ritmo usa a mesma artéria.'), [evitar('Omeprazol e observação "para ver se passa".', 'Cada hora leva músculo.', 'sbc_dor'), evitar('Nitrato e morfina antes de V3R e V4R.', 'A pressão pode despencar.', 'sbc2015'), SEM_AINE], ['Todo infarto']),

    neurologico: hospital('Transferir para imagem e neurologia.', [].concat(
      passo(1, 'glicemia_hora', 'Glicemia e hora em que foi visto bem.', 'Glicemia e hora do início', null, 'A hora decide o tratamento do AVC.', 'raciocinio'), monitor(1),
      passo(1, 'dexametasona', 'Meningite: dexametasona junto ou logo antes do antibiótico.', 'Dexametasona 10 mg EV', function (ctx) { return 'Dexametasona 10 mg EV. Sem ela em mãos, não segure o antibiótico.' + alergia(ctx); }, 'A bactéria que se rompe inflama mais a meninge.', 'einstein_mening', meninges),
      passo(1, 'ceftriaxona_mening', 'Meningite: ceftriaxona agora.', function (ctx) { return semBeta(ctx) ? 'Alergia grave: cloranfenicol ou meropenem' : 'Ceftriaxona 2 g EV'; }, function (ctx) { var p = peso(ctx); return semBeta(ctx) ? 'Alergia grave: cloranfenicol ' + (p === null ? '25 mg/kg' : br(p * 25, 0) + ' mg (25 mg/kg)') + ' EV a cada 6 h (Reino Unido, 2016), ou meropenem 2 g EV a cada 8 h, com material de anafilaxia ao lado.' + semPeso(ctx) : 'Ceftriaxona 2 g EV, a cada 12 h.' + (anos(ctx, 51) || imuno(ctx) || gestante(ctx) ? ' Somar ampicilina 2 g EV a cada 4 h, pela Listeria.' : '') + CEF + perguntaBeta(ctx) + alergia(ctx); }, 'Não espera punção nem tomografia.', 'ms_mening', meninges),
      passo(1, 'botulismo', 'Botulismo: chamar a vigilância agora. Ela libera o soro.', 'Vigilância já: soro antibotulínico', 'Soro: 1 frasco EV, dose única, diluído 1 para 10 em SF, em 1 hora, no hospital. Melhor nas primeiras 48 horas, até 7 dias. Colher sangue antes. Notificação em até 24 horas.', 'O soro prende a toxina que ainda circula. A que já entrou no nervo fica semanas.', 'sp_botulismo', botulismo),
      passo(1, 'respirar', 'Botulismo: contar em voz alta e ver a tosse a cada hora.', 'Vigiar a respiração', 'Não consegue contar até 20 num fôlego, ou não engole a saliva: via aérea (corte de conhecimento geral, a conferir).', 'Ele fica acordado e calmo enquanto o diafragma para.', 'raciocinio', botulismo),
      passo(1, 'aspirar', 'Cabeceira a 30 graus, de lado se vomita, jejum.', 'Cabeceira alta e jejum', null, 'Vômito com sonolência vai para o pulmão.', 'raciocinio'),
      capitulo(2, 'Conduta completa no capítulo de cefaleia.', 'Abrir cefaleia'), volume(2), antiemetico(2), dor(2), transferir(3, 'Dizer Glasgow, hora em que estava bem, anticoagulante e o achado.')),
      rever('Ficou sonolento: o cerebelo inchou e aperta o tronco. Via aérea e neurocirurgia.', 'O espaço ali é pequeno e fecha rápido.'), [evitar('AAS antes da imagem.', 'Pode ser sangue.', 'raciocinio'), evitar('Tratar como labirintite quem não fica em pé.', 'É o engano clássico do AVC de cerebelo.', 'raciocinio')], ['Toda suspeita']),

    vertigem_periferica: { destino: 'alta', destinoTexto: 'Casa quando andar sem apoio e segurar líquido.',
      passos: [].concat(antiemetico(1), ecg(1), gravidez(1), hidratar(2),
        passo(1, 'epley', 'Gira só ao mexer: manobra de Epley para o lado que gira.', 'Manobra de Epley', 'Dix-Hallpike acha o lado. Cabeça pendente a 45 graus, vire para o outro lado, role o corpo e sente. Cerca de 30 segundos em cada posição. Coluna do pescoço doente: não fazer.', 'Leva o cristal de volta para onde ele não atrapalha.', 'raciocinio', function (ctx) { return sim(ctx, 'tontura_curta'); }),
        passo(2, 'andar', 'Fazer andar antes de liberar.', 'Fazer andar', null, 'Quem não anda não vai para casa.', 'raciocinio'),
        passo(2, 'remedio_curto', 'Remédio de labirinto só nos primeiros dias.', 'Remédio por poucos dias', null, 'Depois disso, atrasa o cérebro a se acostumar.', 'raciocinio'), pausar(3),
        casa(3, 'Voltar já se: não conseguir andar, dor de cabeça forte, visão dupla, fala enrolada, fraqueza, perda súbita da audição ou vômito que não para. Não dirigir com tontura nem depois do remédio.')),
      seNaoResponder: [rever('Não anda depois do remédio: AVC de cerebelo até a imagem.', 'O ouvido melhora em horas; o cerebelo não.')],
      evitar: [evitar('Tomografia para afastar AVC de cerebelo e liberar.', 'Ela perde muito AVC ali. O exame dos olhos vale mais.', 'raciocinio')], criteriosAlta: ALTA.concat(['Anda sem apoio', 'Força, fala e olhos sem sinal central']),
      observacao: observar('Até andar.', 'É o teste mais simples do cerebelo.', 'raciocinio'), transferirSe: ['Não fica em pé', 'Sinal central nos olhos', 'Déficit', 'Dor de cabeça nova'] },

    hiperemese: { destino: 'alta', destinoTexto: 'Bebe e está hidratada: casa, com pré-natal e ultrassom. Não segura nada, cetona ou perda de peso: maternidade.',
      passos: [].concat(
        passo(1, 'tiamina', 'Tiamina antes de qualquer glicose.', 'Tiamina 100 mg EV', function (ctx) { return 'Tiamina 100 mg EV antes da glicose, 1 vez ao dia por 3 dias.' + alergia(ctx); }, 'Ela gastou a reserva. Glicose sem tiamina pode lesar o cérebro.', 'msd_hiper', hiperGrave),
        passo(1, 'soro_gestante', 'Ringer na veia, sem glicose no começo.', function (ctx) { return cuidado(ctx) ? 'Ringer 250 mL e auscultar' : 'Ringer 1 L, até 2 L em 3 horas'; }, function (ctx) { return cuidado(ctx) ? 'Ringer lactato 250 mL por vez, com ausculta.' : 'Ringer lactato 1 L, repetindo até 2 L em 3 horas (Manual MSD). Depois, conforme urina, cetona e potássio.'; }, 'Repõe água e sal e quebra o ciclo do vômito.', 'msd_hiper', function (ctx) { return hiperGrave(ctx) && !malPerfundido(ctx); }), volume(1),
        antiemetico(1),
        passo(2, 'exames_gestante', 'Cetona, potássio, sódio, creatinina, TGO, urina. TSH na referência.', 'Cetona, potássio, urina', null, 'Infecção urinária e potássio baixo mantêm o vômito.', 'ufmg_nvg'),
        passo(2, 'us_obstetrico', 'Ultrassom obstétrico: útero ocupado, um ou dois, sem mola.', 'Ultrassom obstétrico', 'Sem ultrassom ainda: pedir em poucos dias, ou hoje se há dor ou sangramento.', 'Mola e gêmeos fazem mais hormônio. E ectópica também vomita.', 'ufmg_nvg'), pausar(3), dor(2),
        transferir(3, 'Dizer semanas, cetona, peso perdido e o que já recebeu.', function (ctx) { return hiperGrave(ctx) ? 'Maternidade, se não melhora' : 'Transferir se não segurar líquido'; }),
        casa(4, VOLTAR + ' E também: sangramento vaginal ou dor embaixo. Comer pouco e várias vezes, seco antes de levantar. Procurar o pré-natal nesta semana.')),
      seNaoResponder: [rever('Confusão, olho que não acompanha ou marcha ruim: falta de tiamina no cérebro. Tiamina já e hospital.', 'A lesão fica permanente em dias.')],
      evitar: [evitar('Glicose antes da tiamina.', 'Gasta o que restou.', 'msd_hiper'), evitar('Ondansetrona até 10 semanas, como primeira escolha.', 'O HC-UFMG reserva para depois disso ou para quem não respondeu.', 'ufmg_nvg'), SEM_AINE], criteriosAlta: ALTA.concat(['Sem cetona ou perda de peso', 'Sem dor nem sangramento', 'Pré-natal e ultrassom encaminhados']),
      observacao: observar('Até beber e urinar.', 'Muitas melhoram com um soro e um antiemético.', 'ufmg_nvg'), transferirSe: ['Não segura líquido depois do soro', 'Cetona positiva', 'Perda de peso', 'Potássio baixo', 'Dor ou sangramento'] },

    intoxicacao: hospital('Transferir com o centro toxicológico na linha.', [].concat(
      passo(1, 'ciatox', 'Ligar já para o centro toxicológico.', 'Ligar: 0800 722 6001', 'Disque-Intoxicação 0800 722 6001 (notícia de 2006: confirmar). CIATox de Santa Catarina: 0800 643 5252 (alerta estadual, 2025). Tenha nome do produto, hora, quantidade e peso.', 'Eles dizem o antídoto daquele produto.', 'ciatox'),
      passo(1, 'proteger', 'Agrotóxico: luva e avental. Tirar toda a roupa e lavar pele e cabelo.', 'Tirar a roupa e lavar', 'Água e sabão. Roupa em saco fechado. Local ventilado.', 'O veneno continua entrando pela pele, e passa para você.', 'msd_organo', function (ctx) { return colinergica(ctx) || sim(ctx, 'veneno'); }),
      passo(1, 'atropina', 'Saliva, brônquio cheio e pupila pequena: atropina agora.', 'Atropina 2 a 3 mg EV, dobrar a cada 3 a 5 min', function (ctx) { return 'Atropina 2 a 3 mg EV e dobrar a dose a cada 3 a 5 minutos, até o pulmão secar. 2 mg são 8 ampolas de 0,25 mg/mL ou 4 de 0,5 mg/mL: junte todas as da unidade. Pupila e pulso não são o alvo.' + alergia(ctx); }, 'Ele se afoga na própria secreção. A atropina fecha a torneira.', 'msd_organo', colinergica),
      passo(1, 'pralidoxima', 'Organofosforado: pralidoxima, se o centro indicar.', 'Pralidoxima: com o centro', 'Pralidoxima 1 a 2 g EV, 15 a 30 minutos depois da atropina (Manual MSD, 2025). Disponibilidade e indicação: centro toxicológico.', 'A atropina seca, mas não devolve a força.', 'msd_organo', colinergica),
      passo(1, 'carvao', 'Engoliu há menos de 1 hora e está acordado: carvão, se o centro indicar.', 'Carvão: perguntar ao centro', 'Dose não confirmada nesta rodada. Não com sonolência, cáustico, querosene ou álcool. Evitar lavagem de rotina.', 'Segura o veneno no intestino. Aspirado, destrói o pulmão.', 'msd_organo', function (ctx) { return sim(ctx, 'veneno'); }),
      passo(1, 'metanol', 'Bebida suspeita com visão turva: metanol.', 'Metanol: centro toxicológico já', 'Gasometria, antídoto e diálise na referência. O alerta de Santa Catarina manda não lavar o estômago nem dar carvão. Guarde a garrafa.', 'O corpo transforma o metanol em ácido que queima o nervo do olho.', 'ciatox', metanol),
      passo(1, 'digital_litio', 'Digoxina ou lítio: não dar a próxima dose. ECG, potássio e creatinina.', 'Suspender e dosar', 'Digoxina: sem cálcio na veia até falar com o centro (cautela clássica, fonte não confirmada). Lítio: SF 0,9% e discutir diálise.', 'O rim parado segura os dois.', 'nhs_pausa', function (ctx) { return digitalica(ctx) || litica(ctx); }),
      ecg(1), monitor(1), volume(1),
      passo(2, 'paracetamol_dose', 'Tentativa: perguntar sempre de paracetamol.', 'Tomou paracetamol?', 'Pode não ter sintoma no primeiro dia. Antídoto: acetilcisteína, dose com o centro toxicológico.', 'O fígado só avisa quando já é tarde.', 'raciocinio', function (ctx) { return sim(ctx, 'veneno'); }),
      passo(2, 'nao_so', 'Tentativa de suicídio: não deixar sozinho. Notificar em até 24 horas.', 'Não deixar sozinho', 'Escutar sem julgar. Avaliação psiquiátrica depois de estável.', 'O risco continua depois do vômito.', 'ms_notifica', function (ctx) { return sim(ctx, 'veneno'); }),
      antiemetico(3), transferir(3, 'Dizer produto, hora, dose de atropina e orientação do centro.')),
      rever('Pulmão molhou de novo: mais atropina. Fraqueza no pescoço em 1 a 4 dias: vai precisar de ventilador (prazo de conhecimento geral).', 'O veneno volta da gordura para o sangue.'), [evitar('Provocar vômito.', 'Aspira.', 'raciocinio'), evitar('Metoclopramida e succinilcolina no organofosforado.', 'Podem prolongar o bloqueio.', 'raciocinio')], ['Toda intoxicação com sintoma']),

    insuf_adrenal: hospital('Hidrocortisona e soro aqui. Transferir para ajustar e achar o gatilho.', [].concat(
      passo(1, 'hidrocortisona', 'Hidrocortisona agora, sem esperar exame.', 'Hidrocortisona 100 mg EV ou IM agora', function (ctx) { return 'Hidrocortisona 100 mg EV ou IM. Depois, 200 mg em 24 h em infusão, ou 50 mg EV ou IM a cada 6 h.' + alergia(ctx); }, 'Devolve ao vaso a capacidade de apertar. Uma dose não prejudica quem não tem a doença.', 'endo2020'),
      hidratar(1), monitor(1), antibioticoEv(1, sepseJunto), antiemetico(2), ecg(1), dor(2),
      passo(2, 'gatilho_adrenal', 'Procurar o gatilho: infecção, a própria gastroenterite, cirurgia ou remédio parado.', 'Procurar o gatilho', 'Glicemia de novo em 1 hora. Sódio e potássio.', 'Sem tratar o gatilho, ele volta.', 'endo2020'), transferir(3, 'Dizer corticoide, dose que usava e última tomada.')),
      rever('Não melhorou com hidrocortisona e volume: sepse até afastar.', 'As duas andam juntas.'), [evitar('Parar a hidrocortisona quando a pressão sobe.', 'O quadro volta em horas.', 'endo2020')], ['Toda suspeita']),

    disturbio_eletrolitico: hospital('Transferir para corrigir com monitor e exame repetido.', [].concat(monitor(1), ecg(1),
      passo(1, 'potassio_baixo', 'Potássio baixo: repor na veia, devagar, com monitor.', 'KCl EV: no máximo 10 mEq por hora', 'Cloreto de potássio diluído até 40 mEq por litro, no máximo 10 mEq por hora em veia periférica. Nunca em bolus. Soro sem glicose. Só se urina. Corrigir magnésio junto. Repetir o exame.', 'O músculo do coração perde o freio elétrico.', 'msd_k', function (ctx) { return labAbaixo(ctx, 'potassio', 3) && !algumDe(ctx, ['drc', 'dialise']); }),
      passo(1, 'potassio_renal', 'Potássio baixo em doente renal: combinar antes de repor.', 'Rim doente: combinar o potássio', null, 'O que entra não sai. Pode virar potássio alto em horas.', 'raciocinio', function (ctx) { return labAbaixo(ctx, 'potassio', 3) && algumDe(ctx, ['drc', 'dialise']); }),
      passo(1, 'potassio_alto', 'Potássio alto: ECG e protocolo local agora. Avisar a diálise.', 'Potássio alto: protocolo e diálise', 'Doses de gluconato de cálcio, insulina com glicose e salbutamol: não confirmadas nesta rodada; seguir o protocolo do hospital. Parar enalapril, losartana, espironolactona e potássio.', 'A onda T alta avisa antes de o coração parar.', 'raciocinio', function (ctx) { return labAcima(ctx, 'potassio', 5.5); }),
      passo(1, 'sodio_baixo', 'Sódio abaixo de 125: corrigir devagar.', 'Sódio: até 8 mEq/L em 24 horas', 'Subir no máximo 8 mEq/L em 24 horas. Convulsão ou coma: NaCl 3% 100 mL EV em 15 minutos, podendo repetir uma vez. Sódio de novo a cada 3 a 4 horas.', 'O cérebro se acostumou com a água. Tirar rápido lesa o tronco.', 'msd_na', function (ctx) { return labAbaixo(ctx, 'sodio', 125); }),
      passo(1, 'sodio_alto', 'Sódio alto: falta água. Repor devagar.', 'Sódio alto: água, devagar', 'Primeiro corrija a perfusão com SF. Depois água por boca ou sonda. Ritmo: não confirmado nesta rodada.', 'Baixar rápido incha o cérebro.', 'raciocinio', function (ctx) { return labAcima(ctx, 'sodio', 155); }),
      hidratar(2), antiemetico(2), pausar(2), antibioticoEv(1, sepseJunto), transferir(3, 'Dizer potássio, sódio, ECG e o que já repôs.')),
      rever('Potássio que não sobe: falta magnésio.', 'Sem magnésio, o rim joga o potássio fora.'), [evitar('Potássio em bolus.', 'Para o coração.', 'msd_k'), evitar('Ondansetrona, azitromicina e ciprofloxacino com potássio baixo.', 'Somam no QT.', 'raciocinio')], ['Todo distúrbio com ECG alterado ou sintoma'])
  };

  // Alerta e raciocínio não são ação: sem botão "Feito".
  var SEM_ACAO = ['rever', 'analgesico_falta', 'antiemetico_falta', 'aas_falta', 'insulina_falta', 'sem_antibiotico', 'capitulo', 'nao_melhora', 'ameba', 'pressa', 'hernia_reduzir', 'potassio_renal'];
  function menor(a, b) { return function (ctx) { return cuidado(ctx) ? b : a; }; }
  function porPeso(k) { return function (ctx) { var p = peso(ctx); return p === null ? null : Math.round(p * k); }; }
  var ML = { plano_c: porPeso(30), plano_c2: porPeso(70), volume: menor(500, 250), soro_ev: menor(500, 250), volume_sangue: fixa(250), soro_gestante: menor(1000, 250),
    volume_cad: function (ctx) { var p = peso(ctx); return cuidado(ctx) ? 250 : p === null ? null : Math.round(Math.min(15 * p, 1500)); } };
  Object.keys(CONDUTAS).forEach(function (h) {
    var c = CONDUTAS[h];
    c.passos.concat(c.seNaoResponder).forEach(function (p) {
      if (Object.prototype.hasOwnProperty.call(ML, p.id)) { p.volume = true; p.mlDose = ML[p.id]; }
      if (SEM_ACAO.indexOf(p.id) >= 0) { p.acao = false; }
    });
    // "Vá para casa" nunca aparece com conduta de transferência.
    c.passos.forEach(function (p) { if (p.id === 'casa') { p.se = function (ctx) { return calcularDestino(ctx, h).destino !== 'transferencia'; }; } });
  });

  // Dias de atestado: regra do app, o médico decide.
  function at(dias, porque) { return { dias: dias, porque: porque }; }
  var ATESTADO = {
    gastroenterite: at(2, 'Tempo de hidratar e de não transmitir. Quem lida com comida, criança ou doente precisa de mais: até 48 horas sem sintoma (não confirmado). Regra do app.'),
    intoxicacao_alimentar: at(1, 'Costuma passar em um dia. Regra do app.'),
    vomito_sem_causa: at(1, 'Até o retorno em 24 horas. Regra do app.'),
    diarreia_inflamatoria: at(3, 'Cobre o antibiótico e o retorno de 48 horas. Regra do app.'),
    clostridioides: at(5, 'Transmite enquanto tem diarreia. Regra do app.'),
    diarreia_persistente: at(1, 'Dia do atendimento. Regra do app.'),
    hipovolemia: at(3, 'Recuperação depois do soro. Regra do app.'),
    vertigem_periferica: at(2, 'Fase em que não dá para dirigir nem subir em altura. Regra do app.'),
    hiperemese: at(3, 'Até o pré-natal. Regra do app.')
  };
  HIPOTESES.forEach(function (h) { if (!ATESTADO[h.id]) { ATESTADO[h.id] = at(0, 'Vai para o hospital: o tempo de afastamento é definido lá.'); } });

  function fonte(texto, ano, url) { return { texto: texto, ano: ano, url: url }; }
  var NC = 'não confirmado';
  var FONTES = {
    raciocinio: fonte('Raciocínio clínico do app, sem fonte aberta nesta rodada. A conferir', NC, ''),
    ms_diarreia: fonte('Ministério da Saúde. Manejo do paciente com diarreia (planos A, B e C; ondansetrona 8 mg; disenteria), na cópia do CRM-PR, sem ano no texto. Lido por extrato', NC, 'https://crmpr.org.br/uploadAddress/Manejo-paciente-virose[6506].pdf'),
    ms_colera: fonte('Ministério da Saúde. Guia de Vigilância em Saúde, 5ª edição, capítulo cólera (suspeita, doxiciclina 300 mg ou azitromicina 1 g, notificação em 24 horas). Lido por extrato', 2021, 'https://web.arapiraca.al.gov.br/wp-content/uploads/2022/11/CleraGuiadeVigilnciaemSade_5ed_21nov21_isbn5328340.pdf'),
    idsa2017: fonte('IDSA. Diretriz de diarreia infecciosa (quando tratar, toxina Shiga, loperamida, 14 dias). Lida em parte', 2017, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5850553'),
    idsa_cdi: fonte('IDSA e SHEA. Clostridioides difficile, atualização de 2021, pelo resumo da AAFP de 2022 (doses e gravidade)', 2021, 'https://www.aafp.org/pubs/afp/issues/2022/0600/p678.html'),
    milmed2017: fonte('Consenso militar americano de diarreia aguda e disenteria, Military Medicine 182 (azitromicina 1 g ou 500 mg por 3 dias). Lido por extrato', 2017, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5650106'),
    aga_colite: fonte('AGA. Colite ulcerativa moderada a grave (definição de grave, metilprednisolona 40 a 60 mg por dia). Lida em parte', 2020, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7175923'),
    msd_ameba: fonte('Manual MSD, versão profissional. Amebíase (duração; sem dose em mg)', 2024, 'https://www.msdmanuals.com/pt/profissional/doença-infecciosa/protozoários-e-microsporídios-intestinais/amebíase'),
    msd_organo: fonte('Manual MSD, versão profissional. Organofosforados e carbamatos (atropina, pralidoxima, descontaminação)', 2025, 'https://www.msdmanuals.com/pt/profissional/lesões-intoxicação/intoxicação/intoxicação-por-organofosfarados-e-carbamatos'),
    ciatox: fonte('Santa Catarina, DIVE. Alerta 0008/2025 (CIATox-SC 0800 643 5252; metanol). Disque-Intoxicação 0800 722 6001: notícia do CFM de 16/03/2006, confirmar', 2025, 'https://lacen.saude.sc.gov.br/arquivos/NA_0008_2025-DIVE_SUV.pdf'),
    sp_botulismo: fonte('Prefeitura e Estado de São Paulo. Informe técnico de botulismo (suspeita, soro, notificação)', 2026, 'https://prefeitura.sp.gov.br/documents/d/saude/informe-tecnico_botulismo_2026_final_20-05-2026-pdf'),
    ufmg_nvg: fonte('HC-UFMG/EBSERH. Protocolo 324: náuseas e vômitos da gestação', 2022, 'https://www.gov.br/hubrasil/pt-br/hospitais-universitarios/regiao-sudeste/hc-ufmg/saude/protocolos-assistenciais-hc-ufmg-ebserh/PR_324_Nauseas_vomitos_gestacao_V01.pdf'),
    msd_hiper: fonte('Manual MSD, versão profissional. Hiperêmese gravídica (tiamina antes da glicose, Ringer)', 2025, 'https://www.msdmanuals.com/pt/profissional/ginecologia-e-obstetrícia/complicações-pré-natais/hiperêmese-gravídica'),
    nhs_pausa: fonte('NHS, Specialist Pharmacy Service. Remédios durante doença aguda (o que pausar e quando voltar)', 2026, 'https://sps.nhs.uk/articles/managing-medicines-during-acute-illness/'),
    msd_k: fonte('Manual MSD, versão profissional. Hipopotassemia (velocidade e concentração). Cortes de transferência: regra do app', 2025, 'https://www.msdmanuals.com/pt/profissional/nefrologia/distúrbios-eletrolíticos/hipopotassemia'),
    msd_na: fonte('Manual MSD, versão profissional. Hiponatremia (NaCl 3% e limite de correção)', 2025, 'https://www.msdmanuals.com/pt/profissional/nefrologia/distúrbios-eletrolíticos/hiponatremia'),
    curitiba_hda: fonte('Secretaria da Saúde de Curitiba. Hemorragia digestiva, versão 1 (omeprazol, ceftriaxona)', 2022, 'https://saude.curitiba.pr.gov.br/images/HEMORRAGIA%20DIGESTIVA.pdf'),
    baveno7: fonte('Baveno VII. Hipertensão portal (ceftriaxona 1 g; consultado no capítulo de choque)', 2022, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11090185/'),
    haltit: fonte('HALT-IT. Ácido tranexâmico na hemorragia digestiva (conforme o capítulo de choque)', 2020, ''),
    sbd_cad: fonte('Sociedade Brasileira de Diabetes. Cetoacidose diabética (conforme os capítulos de dor abdominal e dispneia)', 2023, 'https://diretriz.diabetes.org.br/diagnostico-e-tratamento-da-cetoacidose-diabetica/?pdf=10353'),
    endo2020: fonte('Society for Endocrinology. Insuficiência adrenal, prevenção e emergência (consultada no capítulo de choque)', 2020, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7385786'),
    sbc_dor: fonte('Sociedade Brasileira de Cardiologia. Diretriz de Dor Torácica na Emergência (consultada no capítulo de dor torácica)', 2025, 'https://abccardiol.org/wp-content/uploads/2025/09/2025-0620_Diretriz_Dor_Toracica_2025_port.x66747.pdf'),
    sbc2015: fonte('Sociedade Brasileira de Cardiologia. V Diretriz de infarto com supra de ST (AAS; conforme o capítulo de dor torácica)', 2015, 'https://www.scielo.br/j/abc/a/VPF5J5cmYSyFFfM8Xfd7dkf/?lang=pt'),
    wses_isq: fonte('WSES. Isquemia mesentérica aguda (conforme o capítulo de dor abdominal)', 2022, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9580452/'),
    bologna: fonte('WSES. Diretriz de Bolonha: obstrução por aderência (conforme o capítulo de dor abdominal)', 2018, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6006983'),
    ufmg_ectopica: fonte('HC-UFMG/EBSERH. Protocolo 319: gestação ectópica (conforme o capítulo de dor abdominal)', 2022, 'https://www.gov.br/hubrasil/pt-br/hospitais-universitarios/regiao-sudeste/hc-ufmg/saude/protocolos-assistenciais-hc-ufmg-ebserh/PR_319_Gestacao_ectopica_V01.pdf'),
    hcuftm2026: fonte('HC-UFTM/EBSERH. Sepse no adulto, versão 4 (ceftriaxona com metronidazol; consultado no capítulo de choque). Cefepime: Einstein 2023. Clindamicina com gentamicina: HUAB 2025, consultados no capítulo de febre', 2026, 'https://www.gov.br/hubrasil/pt-br/hospitais-universitarios/regiao-sudeste/hc-uftm/documentos/protocolos-assistenciais/prt-hc-uftm-uvs-004-manejo-clinico-gerenciado-da-sepse-e-do-choque-septico-no-paciente-adulto-versao-4.pdf'),
    ssc2026: fonte('Surviving Sepsis Campaign (30 mL/kg, PAM; consultada no capítulo de febre)', 2026, 'https://www.sccm.org/clinical-resources/guidelines/guidelines/surviving-sepsis-campaign-international-guidelines-for-management-of-sepsis-and-septic-shock-2026'),
    einstein_mening: fonte('Hospital Israelita Albert Einstein. Meningite bacteriana (dexametasona, ampicilina, meropenem; consultado no capítulo de cefaleia)', 2023, 'https://medicalsuite.einstein.br/pratica-medica/Pathways/meningite.pdf'),
    ms_mening: fonte('Ministério da Saúde. Guia de Vigilância em Saúde, 5ª edição, meningites (consultado no capítulo de cefaleia)', 2021, 'https://web.arapiraca.al.gov.br/wp-content/uploads/2022/11/DoenaMeningoccicaeoutrasMeningitesGuiadeVigilnciaemSade_5ed_21nov21_isbn598147.pdf'),
    ms_dengue: fonte('Ministério da Saúde. Dengue, manejo clínico, 6ª edição (dose do paracetamol; consultado no capítulo de febre)', 2024, 'https://portaldeboaspraticas.iff.fiocruz.br/wp-content/uploads/2024/02/dengue-manejo-clinico.pdf'),
    ms_chik: fonte('Ministério da Saúde. Chikungunya, manejo clínico (dose da dipirona; consultado no capítulo de febre)', 2017, 'https://www.saude.mg.gov.br/wp-content/uploads/2025/01/chikungunya_manejo_clinico.pdf'),
    ms_notifica: fonte('Ministério da Saúde. Portaria GM/MS 12.508, lista nacional de notificação (consultada no capítulo de febre). Prazo de surto e de tentativa de suicídio: conferir', 2026, 'https://prefeitura.pbh.gov.br/sites/default/files/estrutura-de-governo/saude/2026/23-11-26_smsa_portaria-gm_ms-12.508.pdf'),
    bula_ondansetrona: fonte('Cloridrato de ondansetrona, Fresenius Kabi, bula do profissional (dose EV; conforme o capítulo de dor abdominal)', 2021, 'https://fresenius-kabi.com/br/documents/2.Bula_Profissional_de_sa%C3%BAde_cl.ondansetrona.pdf'),
    bula_metoclo: fonte('Bula da metoclopramida injetável, Teuto (conforme o capítulo de febre)', 2019, 'https://www.bulas.med.br/bula/cloridrato-de-metoclopramida-solucao-injetavel-10-mg-2-ml'),
    bula_dramin: fonte('Dramin B6 DL, bula reproduzida em drconsulta.com', 2019, 'https://drconsulta.com/conteudo/dramin-b6-dl-bula/'),
    bula_escopolamina: fonte('Buscopan injetável, bula reproduzida em drconsulta.com (conforme o capítulo de dor abdominal)', NC, 'https://drconsulta.com/conteudo/buscopan-injetavel-bula/'),
    bula_lope: fonte('Bula da loperamida 2 mg, Laboratório Globo', 2019, 'https://www.bulas.med.br/bula/cloridrato-de-loperamida-comprimido-2-mg')
  };

  // ---------- Destino: fonte única ----------
  // Achado que faz parte do quadro e não barra a alta.
  var LIVRES = ['cicatriz_abdome', 'ruidos', 'us_veia_cava'];
  // Achado que melhora com líquido e antiemético: vale o de agora.
  var MUTAVEIS = ['estado_geral', 'mucosas_hidratacao', 'turgor', 'perfusao', 'consciencia', 'abdome_dor', 'distensao', 'halito_respiracao'];
  var ALARMES = ['dor_forte_continua', 'vomita_tudo', 'fraqueza_fala', 'visao_alterada', 'tontura_levantar', 'urina_pouca'];
  function gravidade(id) { var h = HIPOTESES.filter(function (x) { return x.id === id; })[0]; return h ? h.gravidade : null; }
  function nomePergunta(id) { var p = PERGUNTAS.filter(function (x) { return x.id === id; })[0]; return p ? p.texto : id; }
  function tevePlanoC(ctx) { return emAlgumMomento(ctx, function (m) { return plano(m) === 'C'; }); }
  function recuperado(ctx) { return tevePlanoC(ctx) && plano(ctx) !== 'C' && sv(ctx, 'pas') !== null && normal(ctx, 'perfusao') && normal(ctx, 'consciencia'); }
  // Pelo menos 6 horas de observação depois da última medida ruim (Ministério da Saúde).
  function seisHoras(ctx) {
    var fim = minutos(ctx && ctx.hora), ruins = medidas(ctx).filter(function (m) { return plano(Object.assign({}, ctx, { sv: m.sv || {}, e: m.e || {}, r: m.r || {}, c: m.c || parte(ctx, 'c') })) === 'C'; }), ini = ruins.length ? minutos(ruins[ruins.length - 1].hora) : null;
    return fim !== null && ini !== null && (fim - ini + 1440) % 1440 >= 360;
  }
  function faltaParaAlta(ctx, id) {
    var f = [];
    if (idade(ctx) === null) { f.push('Idade'); }
    if (!homem(ctx) && !mulher(ctx)) { f.push('Sexo'); }
    ['pas', 'pad', 'fc', 'fr', 'spo2', 'tax'].forEach(function (k) { if (sv(ctx, k) === null) { f.push(k); } });
    if (sv(ctx, 'hgt') === null && (soVomito(ctx) || diabetico(ctx) || consciencia(ctx) || funda(ctx) || tem(ctx, 'corticoide_cronico'))) { f.push('hgt'); }
    f = f.concat(essenciais(ctx));
    if (id === 'clostridioides' && (lab(ctx, 'leucocitos') === null || lab(ctx, 'creatinina') === null)) { f.push('Leucócitos e creatinina'); }
    return f;
  }
  // Cortes de vitais: regra do app. Vitais usam a medida atual; exame que não muda usa o pior momento.
  function barreirasAlta(ctx, id) {
    var L = [], alvo = tem(ctx, 'dpoc') ? 88 : 94;
    function barra(cond, t) { if (cond) { L.push(t); } }
    barra(plano(ctx) === 'B', 'Ainda desidratado: ' + sinaisSeco(ctx).join('; ') + '. Reidratar aqui e reexaminar.');
    barra(tevePlanoC(ctx) && !seisHoras(ctx), 'Teve desidratação grave: observar pelo menos 6 horas e abrir nova medida.');
    barra(acima(ctx, 'fc', 110), 'FC acima de 110 bpm: hidratar e medir de novo.');
    barra(acima(ctx, 'fc', 100) && !acima(ctx, 'tax', 37.7), 'FC acima de 100 sem febre: falta líquido ou explicação.');
    barra(abaixo(ctx, 'fc', 50), 'FC abaixo de 50 bpm.');
    barra(acima(ctx, 'fr', 22), 'FR acima de 22 irpm: diarreia e vômito não explicam.');
    barra(abaixo(ctx, 'spo2', alvo), 'SpO2 abaixo de ' + alvo + '%.');
    barra(!hipotenso(ctx) && abaixo(ctx, 'pas', 100) && (tem(ctx, 'has') || anos(ctx, 65)), 'PAS abaixo de 100 em quem costuma ter mais.');
    barra(acima(ctx, 'pas', 179), 'PAS de 180 mmHg ou mais com vômito: rever cabeça e coração.');
    barra(acima(ctx, 'tax', 39.4), 'Temperatura de 39,5 °C ou mais agora.');
    barra(abaixo(ctx, 'tax', 35.5), 'Temperatura baixa: medir de novo.');
    barra(abaixo(ctx, 'hgt', 70), 'Glicemia abaixo de 70 mg/dL.');
    barra(acima(ctx, 'hgt', 249), 'Glicemia de 250 mg/dL ou mais: tratar antes da alta.');
    barra(nao(ctx, 'bebe_bem'), 'Ainda não segura líquido.');
    barra(nao(ctx, 'apoio_casa'), 'Sem ninguém em casa ou sem como voltar: combinar um plano.');
    barra(nao(ctx, 'melhorou_tratamento'), 'Ainda não melhorou com o tratamento.');
    EXAME.forEach(function (x) {
      if (LIVRES.indexOf(x.id) >= 0) { return; }
      barra(MUTAVEIS.indexOf(x.id) >= 0 ? alterado(ctx, x.id) : emAlgumMomento(ctx, function (m) { return alterado(m, x.id); }), 'Exame alterado: ' + x.alterado.soap);
    });
    ALARMES.forEach(function (k) { barra(sim(ctx, k) && !(k === 'vomita_tudo' && sim(ctx, 'bebe_bem')), 'Resposta que ainda precisa de explicação: ' + nomePergunta(k)); });
    barra(op(ctx, 'ecg_resultado', 'outro'), 'ECG alterado: potássio e causa antes da alta.');
    barra(toxinaShiga(ctx) && (anos(ctx, 65) || op(ctx, 'evacuacoes', 'mais_10')) && (lab(ctx, 'creatinina') === null || lab(ctx, 'plaquetas') === null), 'Sangue sem febre em idoso, ou com muitas evacuações: creatinina e plaquetas hoje.');
    barra(longa(ctx) && sim(ctx, 'sangue_fezes') && muitas(ctx), 'Diarreia longa com sangue e muitas evacuações: pode ser colite grave.');
    barra(longa(ctx) && sim(ctx, 'perda_peso') && muitas(ctx), 'Diarreia longa com perda de peso e muitas evacuações: colher potássio e discutir internação.');
    barra(indicaAtb(ctx) && naoSegura(ctx), 'Precisa de antibiótico e não segura por boca.');
    barra(labAcima(ctx, 'creatinina', 1.5) && !algumDe(ctx, ['drc', 'dialise']), 'Creatinina alta: hidratar e repetir.');
    barra(labAbaixo(ctx, 'potassio', 3.5), 'Potássio baixo: repor antes da alta.');
    barra(labAcima(ctx, 'potassio', 5.5), 'Potássio alto.');
    barra(labAbaixo(ctx, 'sodio', 130) || labAcima(ctx, 'sodio', 150), 'Sódio alterado.');
    barra(labAcima(ctx, 'leucocitos', 20000) || labAbaixo(ctx, 'leucocitos', 1500), 'Leucócitos muito alterados.');
    barra(labAbaixo(ctx, 'plaquetas', 100000), 'Plaquetas abaixo de 100.000.');
    barra(labAbaixo(ctx, 'hemoglobina', 10), 'Hemoglobina abaixo de 10 g/dL.');
    barra(labAcima(ctx, 'lactato', 2), 'Lactato acima de 2.');
    barra(acido(ctx), 'Sangue ácido: falta a causa.');
    return L;
  }
  function textoAlta(ctx, id, padrao) {
    if (id === 'gastroenterite') { return anos(ctx, 65) || imuno(ctx) ? 'Alta com soro por boca e retorno em 24 horas, mesmo melhor (prazo: regra do app).' : 'Alta com soro por boca e retorno se não melhorar em 2 dias.'; }
    if (id === 'diarreia_inflamatoria') { return indicaAtb(ctx) ? 'Alta com antibiótico por boca, soro e retorno em 48 horas.' : 'Alta com soro por boca, sem antibiótico, e retorno em 48 horas.'; }
    if (id === 'vomito_sem_causa') { return 'Alta com antiemético e retorno em 24 horas se ainda vomita. Causa ainda não definida.'; }
    if (id === 'clostridioides') { return 'Alta com o antibiótico anterior parado, tratamento na mão e retorno em 48 horas.'; }
    if (id === 'hipovolemia') { return 'Alta possível: corrigiu, bebe, urina e foi observado por 6 horas. Soro por boca e retorno em 24 horas (prazo: regra do app).'; }
    if (id === 'hiperemese') { return 'Alta com antiemético, pré-natal nesta semana e ultrassom.'; }
    return padrao;
  }
  function calcularDestino(ctx, id) {
    var c = id && Object.prototype.hasOwnProperty.call(CONDUTAS, id) ? CONDUTAS[id] : null, faltam = faltaParaAlta(ctx, id), motivos = [], transfere = false, aberto = false, voltou = recuperado(ctx);
    REDFLAGS.forEach(function (f) {
      // Desidratação grave já corrigida segura em observação; não transfere para sempre.
      if (f.id === 'rf_perfusao' && voltou && !f.quando(ctx)) { return; }
      if (f.duvida ? f.quando(ctx) : emAlgumMomento(ctx, f.quando)) { motivos.push(f.texto); if (f.duvida) { aberto = true; } else { transfere = true; } }
    });
    var fechados = CRITERIOS.filter(function (k) { return gravidade(k.hipotese) === 'grave' && !(k.id === 'hipovolemia_app' && voltou) && emAlgumMomento(ctx, k.quando); });
    // casa: desidratação grave corrigida é hipótese grave que pode ir, com tratamento feito.
    function saida(d, texto) { return { destino: d, texto: texto, motivos: motivos, faltam: faltam, casa: d === 'alta' && id === 'hipovolemia' }; }

    if (!c) {
      if (transfere || fechados.length) { return saida('transferencia', 'Transferir: há sinal de alarme, mesmo sem hipótese fechada. Acionar já.'); }
      if (aberto) { return saida('observacao', 'Observar até responder o que ficou em aberto.'); }
      return saida('a_definir', respondida(ctx, 'principal') ? 'Ainda não há hipótese principal.' : 'Falta saber se é diarreia, vômito ou os dois.');
    }
    if (transfere || fechados.length) {
      fechados.forEach(function (k) { if (k.hipotese !== id && motivos.indexOf(k.titulo + '.') < 0) { motivos.push(k.titulo + '.'); } });
      if (id === 'hipovolemia') { return saida('transferencia', c.destinoTexto); }
      if (gravidade(id) === 'grave') { return saida('transferencia', c.destinoTexto); }
      if (id === 'clostridioides' && emAlgumMomento(ctx, clostriGrave)) { return saida('transferencia', 'Transferir: Clostridioides com sinal de gravidade. Tratamento iniciado aqui.'); }
      if (id === 'hiperemese') { return saida('transferencia', 'Transferir para a maternidade, com tiamina e soro já feitos.'); }
      return saida('transferencia', gravidade(id) === 'leve' ? 'Há sinal de alarme que este diagnóstico não explica. Rever a hipótese e acionar a transferência.' : 'Transferir: há sinal de gravidade. Tratar e acionar a vaga ao mesmo tempo.');
    }
    if (gravidade(id) === 'grave' && !(id === 'hipovolemia' && voltou)) {
      if (sv(ctx, 'pas') === null) { return saida('a_definir', 'Falta medir a pressão.'); }
      return saida('observacao', 'A hipótese é possível, mas o quadro ainda não fecha. Complete o que falta e discuta com a referência.');
    }
    motivos = motivos.concat(barreirasAlta(ctx, id));
    if (aberto || motivos.length) { return saida('observacao', 'Observar: ainda não pode ir por causa disto: ' + motivos[0]); }
    if (faltam.length) { return saida('a_definir', 'A alta depende dos dados que faltam.'); }
    return saida('alta', textoAlta(ctx, id, c.destinoTexto));
  }

  // ---------- Montagem ----------
  // Hipótese só entra na lista se o caso permite. Critério fechado e red flag continuam valendo por conta própria.
  var CABE = {
    gastroenterite: function (ctx) { return !soVomito(ctx) && !longa(ctx); },
    intoxicacao_alimentar: function (ctx) { return vomito(ctx) && !longa(ctx) && !nao(ctx, 'comida_suspeita') && !febreQ(ctx); },
    vomito_sem_causa: soVomito,
    diarreia_inflamatoria: function (ctx) { return diarreia(ctx) && !longa(ctx); },
    colera_grave: function (ctx) { return diarreia(ctx) && !nao(ctx, 'agua_de_arroz') && !sim(ctx, 'sangue_fezes'); },
    clostridioides: function (ctx) { return diarreia(ctx) && (sim(ctx, 'antibiotico_3_meses') || sim(ctx, 'internacao_recente')); },
    diarreia_persistente: function (ctx) { return diarreia(ctx) && longa(ctx); },
    doenca_inflamatoria: function (ctx) { return diarreia(ctx) && tem(ctx, 'doenca_inflamatoria_intestinal'); },
    cetoacidose: function (ctx) { return cetoacidose(ctx) || (!op(ctx, 'cetona', 'negativa') && (diabetico(ctx) || acima(ctx, 'hgt', 199) || funda(ctx))); },
    obstrucao_intestinal: function (ctx) { return obstrucao(ctx) || (vomito(ctx) && !nao(ctx, 'parou_gases')); },
    infarto_vomito: function (ctx) { return infarto(ctx) || (!op(ctx, 'ecg_repetido', 'normal') && (riscoCoracao(ctx) || sim(ctx, 'dor_peito_suor'))); },
    vertigem_periferica: function (ctx) { return sim(ctx, 'tontura_gira') && !neurologico(ctx); },
    hiperemese: function (ctx) { return !homem(ctx) && vomito(ctx) && !op(ctx, 'teste_gravidez', 'negativo') && (gestante(ctx) || sim(ctx, 'atraso_menstrual')) && !gestacaoTardia(ctx); },
    insuf_adrenal: function (ctx) { return tem(ctx, 'corticoide_cronico') || sim(ctx, 'parou_corticoide'); },
    intoxicacao: function (ctx) { return intoxicacao(ctx) || sim(ctx, 'alcool') || algumDe(ctx, ['digital', 'litio']) || !nao(ctx, 'veneno'); },
    neurologico: function (ctx) { return neurologico(ctx) || vomito(ctx); }
  };
  HIPOTESES.forEach(function (h) { if (CABE[h.id]) { h.cabe = CABE[h.id]; } if (h.id === 'hiperemese') { h.sexo = 'F'; } });

  RR.queixas[ID] = {
    id: ID,
    sistema: 'Digestivo',
    nome: 'Diarreia e vômito',
    visao: 'Diarreia com vômito, barriga mole, bebendo e urinando: quase sempre vírus, e vai para casa. O cuidado está em duas perguntas. Quanto líquido ele perdeu? E tem mesmo diarreia? Vômito sozinho pode ser infarto, cetoacidose, obstrução, gravidez, AVC de cerebelo ou veneno, e recebe o nome de gastroenterite por engano. No idoso, dor forte com barriga mole é isquemia do intestino até afastar.',
    perguntasMax: 12,
    tempos: [],                          // a pergunta "inicio" faz esse papel
    refazer: ['melhorou_tratamento', 'bebe_bem', 'vomita_tudo', 'tontura_levantar', 'urina_pouca', 'dor_forte_continua'],
    refazerExame: ['estado_geral', 'consciencia', 'mucosas_hidratacao', 'turgor', 'perfusao', 'abdome_dor', 'defesa', 'distensao', 'ausculta_pulmonar', 'halito_respiracao'],
    semHipotese: 'gastroenterite',
    // Sem estes, não há conclusão benigna. No grave já definido, nada trava.
    antesDeConcluir: function (ctx) {
      if (graveFechado(ctx)) { return []; }
      var L = [];
      if (pedeEcg(ctx) && !ecgLido(ctx)) { L.push('ecg_resultado'); }
      else if (pedeEcg2(ctx) && !op(ctx, 'ecg_repetido', 'normal')) { L.push('ecg_repetido'); }
      if (fertil(ctx) && (soVomito(ctx) || sim(ctx, 'atraso_menstrual')) && !op(ctx, 'teste_gravidez', 'negativo') && !op(ctx, 'teste_gravidez', 'positivo')) { L.push('teste_gravidez'); }
      if (pedeCetona(ctx) && !respondida(ctx, 'cetona')) { L.push('cetona'); }
      return L.concat(['consciencia', 'perfusao', 'mucosas_hidratacao', 'abdome_dor', 'defesa'].filter(function (id) { return !examinado(ctx, id); }));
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
    sintomasAtuais: ['vomita_tudo', 'bebe_bem', 'dor_forte_continua', 'tontura_levantar', 'urina_pouca', 'confusao', 'melhorou_tratamento'],
    // Regras que exames e documentos podem usar, para não escrever duas vezes
    plano: plano,
    sinaisSeco: sinaisSeco,
    pausas: pausas,
    diarreia: diarreia,
    vomito: vomito,
    soVomito: soVomito,
    indicaAtb: indicaAtb,
    toxinaShiga: toxinaShiga,
    clostriGrave: clostriGrave,
    pedeEcg: pedeEcg,
    pedeCetona: pedeCetona,
    cetoacidose: cetoacidose,
    hiperGrave: hiperGrave,
    botulismo: botulismo,
    disfuncoes: disfuncoes,
    prenhe: prenhe,
    podeOndansetrona: podeOndansetrona,
    podeMetoclopramida: podeMetoclopramida,
    podeDimenidrinato: podeDimenidrinato,
    podeDipirona: podeDipirona,
    podeParacetamol: podeParacetamol,
    podeEscopolamina: podeEscopolamina,
    podeLoperamida: podeLoperamida,
    podeCipro: podeCipro,
    podeAzitro: podeAzitro,
    atestado: ATESTADO,
    fontes: FONTES
  };
}());
