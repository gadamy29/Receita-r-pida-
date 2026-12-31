window.RR = window.RR || {}; RR.queixas = RR.queixas || {}; RR.exames = RR.exames || {}; RR.documentos = RR.documentos || {};

/* Dor abdominal no adulto. Conteúdo clínico, sem tela.
   Todas as doses estão "a conferir". "não confirmado" = não achei na fonte que consegui abrir.
   "Regra do app" = escolha nossa, sem diretriz. O campo fonte traz um id de fontes. */
(function () {
  'use strict';
  var ID = 'dor-abdominal';

  // ---------- Leitura segura do ctx: ausente nunca vira "não" nem "normal" ----------
  function parte(ctx, k) { return (ctx && ctx[k]) || {}; }
  function sim(ctx, id) { return parte(ctx, 'r')[id] === 'sim'; }
  function nao(ctx, id) { return parte(ctx, 'r')[id] === 'nao'; }
  function op(ctx, id, v) { return parte(ctx, 'r')[id] === v; }
  function tem(ctx, id) { return parte(ctx, 'c')[id] === true; }
  function alterado(ctx, id) { return parte(ctx, 'e')[id] === 'alterado'; }
  function normal(ctx, id) { return parte(ctx, 'e')[id] === 'normal'; }
  function numero(v) { return typeof v === 'number' && isFinite(v) ? v : null; }
  function sv(ctx, k) { return numero(parte(ctx, 'sv')[k]); }
  function abaixo(ctx, k, corte) { var v = sv(ctx, k); return v !== null && v < corte; }
  function acima(ctx, k, corte) { var v = sv(ctx, k); return v !== null && v > corte; }
  function idade(ctx) { return numero(parte(ctx, 'pac').idade); }
  function anos(ctx, n) { var i = idade(ctx); return i !== null && i >= n; }
  function idoso(ctx) { return anos(ctx, 65); }
  function homem(ctx) { return parte(ctx, 'pac').sexo === 'M'; }
  function mulher(ctx) { return parte(ctx, 'pac').sexo === 'F'; }
  function gestante(ctx) { return parte(ctx, 'pac').gestante === true && !homem(ctx); }
  function peso(ctx) { var p = numero(parte(ctx, 'pac').peso); return p !== null && p > 0 && p <= 300 ? p : null; }
  function idadeFertil(ctx) { var i = idade(ctx); return mulher(ctx) && (i === null || (i >= 12 && i <= 55)); }
  function fertil(ctx) { return idadeFertil(ctx) && !gestante(ctx); }
  function locais(ctx) { return ctx && Array.isArray(ctx.local) ? ctx.local : []; }
  function em(ctx, ids) { var l = locais(ctx); return ids.some(function (x) { return l.indexOf(x) >= 0; }); }
  function baixo(ctx) { return em(ctx, ['hipogastrio', 'fid', 'fie', 'difusa']); }
  function flanco(ctx) { return em(ctx, ['flanco_d', 'flanco_e']); }
  function fixa(t) { return function () { return t; }; }
  function br(n, casas) { var f = Math.pow(10, casas); return String(Math.round(n * f) / f).replace('.', ','); }

  // ---------- Reavaliação: o risco usa o pior momento ----------
  function medidas(ctx) { return ctx && Array.isArray(ctx.medidas) ? ctx.medidas.filter(Boolean) : []; }
  function momentos(ctx) {
    var agora = parte(ctx, 'r'), fixas = {};
    // Resultado que esclarece o passado (teste de gravidez, Glasgow habitual) vale também para a medida anterior.
    ['teste_gravidez', 'glasgow_habitual'].forEach(function (k) { if (agora[k]) { fixas[k] = agora[k]; } });
    return [ctx || {}].concat(medidas(ctx).map(function (m) {
      return Object.assign({}, ctx, { sv: m.sv || {}, e: m.e || {}, r: Object.assign({}, m.r || agora, fixas), c: m.c || parte(ctx, 'c'), local: Array.isArray(m.local) ? m.local : locais(ctx) });
    }));
  }
  function emAlgumMomento(ctx, fn) { return momentos(ctx).some(function (c) { return !!fn(c); }); }
  function minutos(h) { var p = /^(\d{1,2}):(\d{2})/.exec(String(h || '')); return p ? Number(p[1]) * 60 + Number(p[2]) : null; }
  // Regra do app, o médico define: novo exame com palpação e defesa refeitas, 2 h ou mais depois do anterior.
  function reavaliado(ctx) {
    var fim = minutos(ctx && ctx.hora);
    if (fim === null || !normal(ctx, 'palpacao') || !normal(ctx, 'defesa')) { return false; }
    return medidas(ctx).some(function (m) {
      var ini = minutos(m.hora), e = m.e || {};
      return ini !== null && !!e.palpacao && !!e.defesa && (fim - ini + 1440) % 1440 >= 120;
    });
  }
  function feito(ctx, id) { return !!ctx && Array.isArray(ctx.feitos) && ctx.feitos.some(function (f) { return !!f && f.id === id; }); }

  // ---------- Peças do raciocínio ----------
  function lab(ctx, k) { return numero(parte(ctx, 'lab')[k]); }
  function ig(ctx) { return numero(parte(ctx, 'pac').igSemanas); }
  function amamenta(ctx) { return parte(ctx, 'pac').amamentando === true && !homem(ctx); }
  function gestacaoTardia(ctx) { return gestante(ctx) && (ig(ctx) === null || ig(ctx) >= 20); }
  function preEclampsia(ctx) { return gestacaoTardia(ctx) && (acima(ctx, 'pas', 139) || acima(ctx, 'pad', 89) || em(ctx, ['epigastrio', 'hcd'])); }
  function descolamento(ctx) { return gestacaoTardia(ctx) && (sim(ctx, 'contracao') || sim(ctx, 'sangramento_vaginal')); }
  function consciencia(ctx) { return abaixo(ctx, 'glasgow', 15) && !sim(ctx, 'glasgow_habitual'); }
  function febreQ(ctx) { return sim(ctx, 'febre') || acima(ctx, 'tax', 37.7); }
  function hipotenso(ctx) { return abaixo(ctx, 'pas', 90); }
  function malPerfundido(ctx) { return hipotenso(ctx) || alterado(ctx, 'perfusao') || consciencia(ctx); }
  function peritonio(ctx) { return alterado(ctx, 'defesa') || alterado(ctx, 'blumberg'); }
  function mascarado(ctx) { return tem(ctx, 'corticoide_cronico') || tem(ctx, 'imunossupressao'); }
  function riscoCoracao(ctx) { return anos(ctx, 40) || tem(ctx, 'diabetes') || tem(ctx, 'cardiopatia'); }
  function pedeEcg(ctx) { return (em(ctx, ['epigastrio']) && riscoCoracao(ctx)) || sim(ctx, 'dor_toracica'); }
  function hcg(ctx) {
    var l = parte(ctx, 'lab').beta_hcg;
    return op(ctx, 'teste_gravidez', 'positivo') || l === 'positivo' ? 'positivo' : op(ctx, 'teste_gravidez', 'negativo') || l === 'negativo' ? 'negativo' : null;
  }
  // Gravidez com lugar ainda desconhecido. Só o ultrassom com gestação dentro do útero, ou 20 semanas ou mais, tira a dúvida.
  function gravidezSemLugar(ctx) {
    var s = ig(ctx);
    return !homem(ctx) && (gestante(ctx) || hcg(ctx) === 'positivo') && !normal(ctx, 'us_utero') && !(gestante(ctx) && s !== null && s >= 20);
  }
  function semTeste(ctx) { return fertil(ctx) && hcg(ctx) === null; }
  function atrasoAberto(ctx) { return sim(ctx, 'atraso_menstrual') && hcg(ctx) === null && !gestante(ctx); }
  function sinalEctopica(ctx) {
    return sim(ctx, 'sincope') || sim(ctx, 'sangramento_vaginal') || sim(ctx, 'dor_ombro') || malPerfundido(ctx) || peritonio(ctx) || alterado(ctx, 'us_liquido_livre') || alterado(ctx, 'us_utero');
  }
  // Sem teste negativo, desmaio, líquido livre ou choque bastam, mesmo sem resposta sobre atraso.
  // Teste positivo com dor e sem útero ocupado no ultrassom já basta: a UPA não consegue afastar.
  function ectopica(ctx) {
    return (hcg(ctx) === 'positivo' && gravidezSemLugar(ctx)) || ((gravidezSemLugar(ctx) || atrasoAberto(ctx)) && sinalEctopica(ctx)) ||
      (semTeste(ctx) && (sim(ctx, 'sincope') || alterado(ctx, 'us_liquido_livre') || hipotenso(ctx) || alterado(ctx, 'perfusao')));
  }
  function ectopicaAberta(ctx) {
    return (gravidezSemLugar(ctx) || atrasoAberto(ctx) || (semTeste(ctx) && (sim(ctx, 'sangramento_vaginal') || (tem(ctx, 'diu') && baixo(ctx))))) && !ectopica(ctx);
  }
  function testiculo(ctx) { return homem(ctx) && (sim(ctx, 'dor_testicular') || alterado(ctx, 'testiculos')); }
  function aneurisma(ctx) {
    if (alterado(ctx, 'massa_pulsatil') || alterado(ctx, 'us_aorta')) { return true; }
    return anos(ctx, 60) && !normal(ctx, 'us_aorta') && (sim(ctx, 'sincope') || hipotenso(ctx)) &&
      (sim(ctx, 'irradia_dorso') || flanco(ctx) || op(ctx, 'inicio', 'subito'));
  }
  // Flanco ou dorso depois dos 60: a aorta precisa ser vista, mesmo com pedra prévia.
  function aortaAberta(ctx) { return anos(ctx, 60) && !normal(ctx, 'us_aorta') && !aneurisma(ctx) && (flanco(ctx) || sim(ctx, 'irradia_dorso')); }
  function infarto(ctx) { return op(ctx, 'ecg_resultado', 'isquemia') || op(ctx, 'ecg_repetido', 'isquemia'); }
  // Troponina só conta se marcada como normal: o limite depende do kit.
  function pedeEcg2(ctx) { return pedeEcg(ctx) && op(ctx, 'ecg_resultado', 'normal') && parte(ctx, 'lab').troponina !== 'normal'; }
  function isquemia(ctx) { return sim(ctx, 'desproporcional') && (anos(ctx, 50) || tem(ctx, 'fibrilacao_atrial') || tem(ctx, 'cardiopatia')); }
  function perfuracao(ctx) {
    return alterado(ctx, 'defesa') && (op(ctx, 'inicio', 'subito') || em(ctx, ['difusa']) || (em(ctx, ['epigastrio']) && (tem(ctx, 'ulcera_previa') || tem(ctx, 'aine_cronico'))));
  }
  function herniaPresa(ctx) { return alterado(ctx, 'hernias'); }
  function obstrucao(ctx) { return sim(ctx, 'parou_fezes_gases') && (sim(ctx, 'vomito') || alterado(ctx, 'inspecao')); }
  function colangite(ctx) { return sim(ctx, 'ictericia') && febreQ(ctx); }
  // PCR acima da referência do app (10 mg/L) e leucócitos acima de 10.000 valem no lugar da febre.
  function inflamado(ctx) { return febreQ(ctx) || (lab(ctx, 'leucocitos') !== null && lab(ctx, 'leucocitos') > 10000) || (lab(ctx, 'pcr') !== null && lab(ctx, 'pcr') > 10); }
  function colecistite(ctx) {
    var local = alterado(ctx, 'murphy') || alterado(ctx, 'us_vesicula') || (em(ctx, ['hcd']) && alterado(ctx, 'palpacao'));
    return !colangite(ctx) && ((local && inflamado(ctx)) || (alterado(ctx, 'murphy') && alterado(ctx, 'us_vesicula')));
  }
  // 3 vezes o limite usado no capítulo de exames: lipase 60 e amilase 125 U/L. Conferir o limite do laudo.
  function enzimaAlta(ctx) { var l = lab(ctx, 'lipase'), a = lab(ctx, 'amilase'); return (l !== null && l > 180) || (a !== null && a > 375); }
  function pancreatite(ctx) { return enzimaAlta(ctx) || (em(ctx, ['epigastrio', 'hce', 'difusa']) && op(ctx, 'tipo', 'continua') && sim(ctx, 'irradia_dorso') && sim(ctx, 'vomito')); }
  function pedeEnzima(ctx) {
    return em(ctx, ['epigastrio']) && op(ctx, 'tipo', 'continua') && sim(ctx, 'vomito') && (tem(ctx, 'alcool') || tem(ctx, 'litiase_biliar')) && lab(ctx, 'lipase') === null && lab(ctx, 'amilase') === null;
  }
  function rimSemSaida(ctx) { return flanco(ctx) && (nao(ctx, 'urinando') || (tem(ctx, 'rim_unico') && (op(ctx, 'tipo', 'colica') || alterado(ctx, 'us_rim')))); }
  function corticoideSubito(ctx) { return tem(ctx, 'corticoide_cronico') && op(ctx, 'inicio', 'subito'); }
  function rimInfectado(ctx) {
    return febreQ(ctx) && flanco(ctx) && (op(ctx, 'tipo', 'colica') || tem(ctx, 'litiase_renal') || alterado(ctx, 'us_rim'));
  }
  function pielonefrite(ctx) { return febreQ(ctx) && (alterado(ctx, 'giordano') || (sim(ctx, 'disuria') && flanco(ctx))); }
  function cetoacidose(ctx) {
    if (op(ctx, 'cetona', 'negativa')) { return false; }
    return (op(ctx, 'cetona', 'positiva') && pedeCetona(ctx)) || (hiperglicemia(ctx) && (sim(ctx, 'vomito') || acima(ctx, 'fr', 22) || alterado(ctx, 'mucosas') || consciencia(ctx)));
  }
  function hiperglicemia(ctx) { return acima(ctx, 'hgt', 249); }
  // Com gliflozina a glicemia pode vir pouco alta: o vômito já pede a cetona.
  function pedeCetona(ctx) { return hiperglicemia(ctx) || (tem(ctx, 'gliflozina') && (sim(ctx, 'vomito') || acima(ctx, 'fr', 22))); }
  // Alvarado sem laboratório vai até 7 dos 10 pontos. Leucócitos somam 2, se informados.
  function alvarado(ctx) {
    var n = 0, falta = [], leuco = numero(parte(ctx, 'lab').leucocitos), t = sv(ctx, 'tax');
    [['migrou', 'migração'], ['perda_apetite', 'falta de apetite'], ['vomito', 'náusea ou vômito']].forEach(function (x) {
      if (sim(ctx, x[0])) { n += 1; } else if (!nao(ctx, x[0])) { falta.push(x[1]); }
    });
    if (alterado(ctx, 'palpacao')) { n += 2; } else if (!normal(ctx, 'palpacao')) { falta.push('dor à palpação da fossa ilíaca direita'); }
    if (alterado(ctx, 'blumberg')) { n += 1; } else if (!normal(ctx, 'blumberg')) { falta.push('descompressão'); }
    if ((t !== null && t >= 37.3) || (t === null && sim(ctx, 'febre'))) { n += 1; } else if (t === null) { falta.push('temperatura'); }
    if (leuco === null) { falta.push('leucócitos'); } else if (leuco >= 10000) { n += 2; }
    return { pontos: n, falta: falta, semLab: leuco === null };
  }
  function dorFid(ctx) { return em(ctx, ['fid']) || sim(ctx, 'migrou'); }
  function direita(ctx) { return dorFid(ctx) || em(ctx, ['flanco_d']); }
  function apendicite(ctx) {
    return (dorFid(ctx) && (alvarado(ctx).pontos >= 5 || (em(ctx, ['fid']) && peritonio(ctx)) || alterado(ctx, 'us_apendice'))) ||
      (direita(ctx) && alterado(ctx, 'psoas') && (febreQ(ctx) || sim(ctx, 'vomito')));
  }
  function apendiceDuvida(ctx) { return dorFid(ctx) && !apendicite(ctx) && alvarado(ctx).pontos >= 4; }
  function torcaoOvario(ctx) {
    return mulher(ctx) && baixo(ctx) && op(ctx, 'inicio', 'subito') && !gravidezSemLugar(ctx) && !atrasoAberto(ctx) && (sim(ctx, 'vomito') || alterado(ctx, 'us_utero')) && !sim(ctx, 'diarreia');
  }
  function dip(ctx) { return mulher(ctx) && baixo(ctx) && sim(ctx, 'corrimento') && (febreQ(ctx) || alterado(ctx, 'palpacao')); }
  function diverticulite(ctx) { return em(ctx, ['fie']) && anos(ctx, 40) && alterado(ctx, 'palpacao') && febreQ(ctx); }
  function sangraDigestivo(ctx) { return sim(ctx, 'sangramento_digestivo'); }
  function sepse(ctx) { return febreQ(ctx) && (malPerfundido(ctx) || abaixo(ctx, 'pas', 100)); }
  function semCausaGrave(ctx) { return peritonio(ctx) && !perfuracao(ctx) && !apendicite(ctx) && !ectopica(ctx) && !diverticulite(ctx); }

  // ---------- Hipóteses ----------
  function hip(id, nome, cid, gravidade, resumo, mecanismo, aFavor, contra, enganos) {
    return { id: id, nome: nome, cid: cid, gravidade: gravidade, resumo: resumo, mecanismo: mecanismo, aFavor: aFavor, contra: contra, enganos: enganos };
  }
  var HIPOTESES = [
    hip('apendicite', 'Apendicite aguda', 'K35.8 (a confirmar)', 'grave', 'A causa cirúrgica mais lembrada no jovem. Começa vaga no meio e se fixa embaixo, à direita.',
      'O apêndice entope e incha. No começo quem avisa é o nervo da víscera, que entra na medula junto com o do umbigo: dor vaga no meio. Quando a inflamação encosta no peritônio, o nervo da parede assume, e a dor ganha endereço.',
      ['Dor que migrou para a fossa ilíaca direita', 'Falta de apetite', 'Náusea depois da dor', 'Dor à descompressão'], ['Diarreia volumosa desde o começo', 'Dor em cólica que vai e volta há dias', 'Fome preservada'],
      'Gastroenterite, cálculo no ureter, ectópica e torção de ovário. No apêndice atrás do ceco, a barriga dói pouco e o psoas dói mais.'),
    hip('colica_biliar', 'Cólica biliar', 'K80.2', 'moderada', 'Pedra que entope por um tempo a saída da vesícula e se solta. Passada a dor, pode ir para casa.',
      'A gordura chega ao duodeno e manda a vesícula contrair. Se há uma pedra na porta, ela aperta contra uma saída fechada. Quando a pedra recua, a dor some.',
      ['Dor depois de comida gordurosa', 'Hipocôndrio direito ou epigástrio', 'Crises parecidas antes', 'Murphy ausente'], ['Febre', 'Icterícia', 'Dor que não cede há muitas horas'],
      'Dispepsia, infarto inferior e começo de colecistite. Apesar do nome, a dor costuma ser contínua durante a crise.'),
    hip('colecistite', 'Colecistite aguda', 'K81.0 (com cálculo: K80.0)', 'grave', 'A pedra não soltou e a vesícula inflamou.',
      'Com a saída fechada por horas, a parede incha, perde sangue e pode infectar. O fundo inflamado encosta no peritônio, e por isso a inspiração trava quando você aperta ali.',
      ['Murphy presente', 'Febre', 'Dor contínua à direita por horas'], ['Dor já resolvida', 'Abdome indolor'], 'Cólica biliar, hepatite, pneumonia de base direita e úlcera. No idoso e no diabético, febre e dor podem faltar.'),
    hip('colangite', 'Colangite aguda', 'K83.0', 'grave', 'Bile infectada e sob pressão. Precisa de drenagem.',
      'A pedra parou no canal principal. A bile represada infecta, e a pressão empurra a bactéria para o sangue. Antibiótico sozinho não alcança bem uma bile que não anda.',
      ['Febre com calafrio', 'Olhos amarelos ou urina escura', 'Dor à direita'], ['Sem icterícia e sem febre'], 'Hepatite, leptospirose e colecistite. No idoso pode aparecer só como confusão ou pressão baixa.'),
    hip('pancreatite', 'Pancreatite aguda', 'K85.9 (biliar: K85.1; álcool: K85.2)', 'grave', 'Dor alta, contínua, que atravessa para as costas, com vômito.',
      'As enzimas que deveriam agir no intestino acordam dentro do pâncreas e o inflamam. Ele fica atrás do peritônio, encostado na coluna: por isso a dor vai para as costas e alivia ao sentar para a frente.',
      ['Dor em faixa ou para o dorso', 'Vômito que não alivia', 'Álcool ou pedra na vesícula'], ['Dor que melhora com antiácido', 'Dor de minutos'], 'Úlcera perfurada, infarto inferior, isquemia e aneurisma.'),
    hip('dispepsia', 'Dispepsia ou gastrite', 'K30 (gastrite: K29.7)', 'leve', 'Queimação na boca do estômago, sem alarme. Vai para casa com tratamento.',
      'O ácido encosta numa mucosa irritada, ou o estômago está sensível e esvazia mal. Comer pode aliviar ou piorar, então a relação com a comida ajuda pouco.',
      ['Queimação no epigástrio', 'Episódios parecidos', 'Uso de anti-inflamatório'], ['Dor súbita', 'Suor, falta de ar ou dor no peito', 'Fezes pretas', 'Vômito repetido'], 'Infarto inferior: o coração repousa sobre o diafragma e pode doer na boca do estômago.'),
    hip('perfuracao', 'Perfuração de víscera oca', 'K63.1 (úlcera gástrica: K25.5; duodenal: K26.5)', 'grave', 'Dor súbita e máxima, barriga dura. É cirurgia.',
      'O conteúdo do estômago ou do intestino cai no peritônio e queima tudo de uma vez. A parede endurece sozinha para não deixar nada se mexer, e o paciente fica quieto.',
      ['Início súbito', 'Defesa ou abdome em tábua', 'Úlcera ou anti-inflamatório'], ['Paciente se contorce', 'Abdome mole em exames repetidos'], 'Pancreatite e infarto. Corticoide e idade avançada apagam a rigidez.'),
    hip('obstrucao', 'Obstrução intestinal', 'K56.6 (aderência: K56.5)', 'grave', 'Cólica, vômito, barriga inchada e parada de gases.',
      'O intestino empurra contra um ponto fechado: cada onda é uma cólica. Acima do bloqueio juntam líquido e gás. Se a alça torce ou estrangula, perde sangue, e a cólica vira dor contínua.',
      ['Parou de eliminar gases', 'Vômito', 'Distensão', 'Cirurgia abdominal prévia'], ['Diarreia volumosa', 'Continua soltando gases (não exclui no começo)'], 'Constipação e gastroenterite. No começo ainda pode evacuar o que estava abaixo do bloqueio.'),
    hip('hernia_encarcerada', 'Hérnia encarcerada', 'K46.0 (inguinal: K40.3)', 'grave', 'Caroço na virilha ou no umbigo que não volta e dói.',
      'A alça passou por um buraco estreito e ficou presa. Primeiro para a drenagem do sangue, depois a chegada: o intestino sofre em horas.',
      ['Caroço duro e doloroso que não reduz', 'Vômito ou parada de gases'], ['Hérnia mole, que entra com facilidade'], 'Linfonodo e abscesso. Hérnia femoral em mulher idosa é pequena e passa despercebida se não se olhar a virilha.'),
    hip('diverticulite', 'Diverticulite aguda', 'K57.3 (a confirmar; com perfuração ou abscesso: K57.2)', 'moderada', 'É a dor fixa embaixo, à esquerda, com febre, em geral depois dos 40.',
      'Pequenas bolsas do sigmoide inflamam ou furam em ponto mínimo. A gordura em volta tampa, e a dor fica localizada à esquerda.',
      ['Dor na fossa ilíaca esquerda', 'Febre', 'Dor fixa há dias'], ['Dor em cólica que alivia ao evacuar', 'Idade jovem'], 'Câncer de sigmoide, cálculo e, na mulher, causa ginecológica.'),
    hip('gastroenterite', 'Gastroenterite aguda', 'A09', 'leve', 'Diarreia com vômito e cólica difusa. Resolve com líquido.',
      'O intestino irritado secreta água e se contrai mais. A cólica vem com a evacuação e passa depois dela, sem ponto fixo.',
      ['Diarreia', 'Cólica difusa que alivia ao evacuar', 'Outras pessoas doentes'], ['Dor fixa', 'Vômito sem diarreia', 'Idade avançada'], 'É o rótulo que mais esconde apendicite, isquemia e obstrução. Sem diarreia, desconfie dele.'),
    hip('constipacao', 'Constipação intestinal', 'K59.0', 'leve', 'Fezes presas, com cólica que alivia ao evacuar.',
      'As fezes ressecadas esticam o cólon, que contrai para empurrar. Os gases ainda passam: é a diferença principal para a obstrução.',
      ['Alivia ao evacuar', 'Continua soltando gases', 'Hábito antigo'], ['Vômito', 'Parou de soltar gases', 'Perda de peso'], 'Obstrução e câncer de cólon. No idoso, é diagnóstico para depois do exame.'),
    hip('isquemia_mesenterica', 'Isquemia mesentérica aguda', 'K55.0', 'grave', 'Dor enorme com barriga mole, em idoso ou em quem tem fibrilação atrial.',
      'A artéria do intestino fechou. A víscera sem sangue dói muito, mas o peritônio ainda não inflamou: por isso a mão não encontra nada. Quando a barriga endurece, o intestino já morreu.',
      ['Dor muito maior que o exame', 'Fibrilação atrial ou doença vascular', 'Início súbito'], ['Jovem sem fator de risco', 'Dor leve'], 'Gastroenterite e cólica renal. Vômito e diarreia aparecem cedo e enganam.'),
    hip('aneurisma', 'Aneurisma de aorta abdominal roto ou em expansão', 'I71.3 (sem ruptura: I71.4)', 'grave', 'Parece cólica renal, em quem passou dos 60.',
      'A aorta dilatada vaza para trás do peritônio. O sangue descola os tecidos do flanco e irrita o ureter, com a mesma dor da pedra. O tampão segura por um tempo.',
      ['Mais de 60 anos', 'Dor no flanco ou nas costas', 'Síncope', 'Massa que pulsa'], ['Jovem', 'Aorta normal ao ultrassom'], 'Cólica renal é o engano clássico. Primeira cólica depois dos 60 pede olhar a aorta.'),
    hip('colica_renal', 'Cólica renal (cálculo ureteral)', 'N23 (cálculo do ureter: N20.1)', 'moderada', 'Dor forte no flanco, que desce para a virilha, em paciente que não acha posição.',
      'A pedra trava no ureter, a urina represa e estica a cápsula do rim. O ureter contrai contra a pedra. Rim e testículo dividem nervos, e por isso a dor desce.',
      ['Dor no flanco em ondas', 'Inquieto', 'Sangue na urina', 'Cálculo prévio'], ['Febre', 'Paciente imóvel', 'Primeira crise depois dos 60'], 'Aneurisma, apendicite, ectópica e torção de testículo. Urina sem sangue não exclui.'),
    hip('pielonefrite', 'Pielonefrite aguda, inclusive com obstrução', 'N10 (com obstrução: N13.6)', 'moderada', 'Febre com dor no flanco. Se há pedra fechando, é urgência.',
      'A bactéria sobe pelo ureter e inflama o rim, que incha dentro da cápsula. Se uma pedra fecha a saída, vira abscesso sob pressão, e o antibiótico não chega.',
      ['Febre', 'Giordano presente', 'Ardor ao urinar'], ['Sem febre', 'Dor só acima do púbis'], 'Apendicite atrás do ceco, pneumonia de base e colecistite.'),
    hip('cistite', 'Cistite aguda', 'N30.0', 'leve', 'Ardor e vontade de urinar toda hora, sem febre. Vai para casa com antibiótico curto.',
      'A bexiga inflamada avisa que está cheia mesmo com pouca urina, e arde ao contrair no fim do jato.',
      ['Ardor ao urinar', 'Urgência', 'Dor acima do púbis', 'Sem febre'], ['Febre ou dor no flanco', 'Corrimento'], 'Vaginite, uretrite e DIP. No homem, pense em próstata.'),
    hip('ectopica', 'Gravidez ectópica', 'O00.9', 'grave', 'Mulher em idade fértil com dor embaixo: afastar antes de qualquer outra conclusão.',
      'O embrião se fixou na trompa, que não estica como o útero. Ela cresce, dói e rompe. O sangue cai no abdome, e a jovem mantém a pressão até quase o fim.',
      ['Atraso menstrual ou teste positivo', 'Sangramento vaginal', 'Síncope', 'Dor no ombro'], ['Teste de gravidez negativo', 'Gestação já vista dentro do útero'], 'Cistite, apendicite e ameaça de aborto. O sangramento pode ser tomado por menstruação.'),
    hip('pre_eclampsia', 'Pré-eclâmpsia ou síndrome HELLP', 'O14.9 (HELLP: O14.2)', 'grave', 'Gestante de 20 semanas ou mais com pressão alta, ou com dor em cima. É caso de obstetrícia.',
      'A placenta mal irrigada solta substâncias que inflamam os vasos do corpo todo. O fígado incha dentro da cápsula, e a dor aparece na boca do estômago ou à direita.',
      ['PA de 140x90 mmHg ou mais', 'Dor em epigástrio ou à direita, em cima', 'Dor de cabeça ou vista embaçada'], ['Menos de 20 semanas'], 'Gastrite, cólica biliar e hepatite. Pressão normal não afasta HELLP.'),
    hip('anexial', 'Torção de ovário ou cisto roto', 'N83.5 (cisto: N83.2)', 'grave', 'Dor pélvica súbita, de um lado, com vômito.',
      'O ovário com cisto gira sobre o próprio pedículo e fecha a veia, depois a artéria. No cisto roto, o líquido ou o sangue irrita o peritônio de repente.',
      ['Início súbito', 'Dor de um lado', 'Náusea ou vômito', 'Cisto conhecido'], ['Diarreia', 'Dor que cresceu em dias'], 'Apendicite e cálculo. Doppler normal não exclui torção.'),
    hip('dip', 'Doença inflamatória pélvica', 'N73.9 (a confirmar)', 'moderada', 'Dor pélvica com corrimento ou febre, em mulher com vida sexual ativa.',
      'A infecção sobe do colo para o útero e as trompas. Por isso dói dos dois lados e ao mover o colo. O tratamento precoce protege a fertilidade.',
      ['Corrimento', 'Dor nos dois lados', 'Febre', 'Dor ao mobilizar o colo'], ['Teste de gravidez positivo muda a conduta', 'Dor súbita de um lado'], 'Apendicite, ectópica e torção. A dor pode ser discreta.'),
    hip('torcao_testicular', 'Torção de testículo', 'N44', 'grave', 'Homem, em geral jovem, com dor embaixo e vergonha de contar onde dói.',
      'O testículo gira no cordão e perde o sangue. Os nervos dele nascem na altura do abdome, então a barriga dói junto e às vezes primeiro.',
      ['Dor súbita no testículo', 'Testículo alto ou horizontal', 'Vômito', 'Jovem'], ['Início em dias, com febre e ardor ao urinar'], 'Orquiepididimite, cólica renal e apendicite. Se não perguntar, ele não conta.'),
    hip('iam_inferior', 'Infarto de parede inferior', 'I21.1', 'grave', 'Boca do estômago que dói, com náusea e suor, e o problema é o coração.',
      'A parede inferior do coração repousa sobre o diafragma. Os nervos dos dois entram na medula em alturas vizinhas, e o cérebro lê "estômago".',
      ['40 anos ou mais, ou diabético', 'Suor, náusea, falta de ar', 'Dor no peito', 'ECG alterado'], ['Dor à palpação bem localizada (não exclui)', 'Queimação antiga e igual'], 'Dispepsia e cólica biliar. Melhora com antiácido não exclui infarto.'),
    hip('cetoacidose', 'Cetoacidose diabética', 'E10.1 (tipo 2: E11.1)', 'grave', 'Vômito e dor difusa com glicemia alta. A barriga melhora quando a acidose melhora.',
      'Sem insulina, o corpo queima gordura e produz ácido. O ácido, a desidratação e o potássio alterado paralisam o estômago e doem no abdome inteiro.',
      ['Diabetes', 'Glicemia alta', 'Vômito', 'Respiração funda e rápida', 'Boca seca'], ['Glicemia normal (exceto com gliflozina)', 'Dor fixa com defesa'], 'Abdome cirúrgico e gastroenterite. A infecção abdominal também pode ser o gatilho.'),
    hip('inespecifica', 'Dor abdominal sem causa definida e sem sinal de alarme', 'R10.4', 'leve', 'Nada de alarme agora. Casa, com novo exame em 12 a 24 horas.',
      'Muita dor abdominal passa sem que se ache a causa. Mas a apendicite também começa assim: o tempo é o exame que falta.',
      ['Exame normal', 'Vitais normais', 'Todas as perguntas de alarme negadas'], ['Qualquer sinal de alarme', 'Dor que aumenta'], 'Começo de apendicite, de colecistite e de obstrução.')
  ];
  var SEXO = { ectopica: 'F', pre_eclampsia: 'F', anexial: 'F', dip: 'F', torcao_testicular: 'M' };
  HIPOTESES.forEach(function (h) { if (SEXO[h.id]) { h.sexo = SEXO[h.id]; } });

  // ---------- Mapa ----------
  function regiao(id, rotulo, ensina, efeitos, soap) { return { id: id, rotulo: rotulo, ensina: ensina, efeitos: efeitos, soap: soap }; }
  var MAPA = {
    pergunta: 'Onde dói mais agora?',
    porque: 'Víscera tem poucos nervos e dói vago, no meio. Quando a inflamação encosta no peritônio da parede, a dor ganha endereço fixo. Por isso o lugar de agora vale mais que o do começo.',
    regioes: [
      regiao('epigastrio', 'Boca do estômago', 'Aqui ficam estômago, duodeno e pâncreas, com o coração logo acima do diafragma: a dor dele também desce para cá.', { dispepsia: 2, pancreatite: 1, colica_biliar: 1, iam_inferior: 1, perfuracao: 1 }, 'Dor em epigástrio.'),
      regiao('hcd', 'Direita, em cima', 'Aqui ficam vesícula e fígado. A base do pulmão direito encosta no mesmo diafragma e pode imitar.', { colica_biliar: 2, colecistite: 2, colangite: 1 }, 'Dor em hipocôndrio direito.'),
      regiao('hce', 'Esquerda, em cima', 'Aqui ficam baço, cauda do pâncreas e parte do estômago. A base do pulmão esquerdo também dói aqui.', { pancreatite: 1, dispepsia: 1 }, 'Dor em hipocôndrio esquerdo.'),
      regiao('periumbilical', 'Em volta do umbigo', 'O intestino delgado e o começo da apendicite avisam no meio, porque seus nervos chegam à medula junto com os do umbigo.', { apendicite: 1, gastroenterite: 1, obstrucao: 1, isquemia_mesenterica: 1 }, 'Dor periumbilical.'),
      regiao('flanco_d', 'Flanco direito', 'Rim e ureter ficam atrás do peritônio, e a dor sai no lado e nas costas. O sangue da aorta também desce por ali.', { colica_renal: 2, pielonefrite: 1, aneurisma: 1 }, 'Dor em flanco direito.'),
      regiao('flanco_e', 'Flanco esquerdo', 'É o rim esquerdo e o ureter. A aorta fica ao lado: depois dos 60, pense nela.', { colica_renal: 2, pielonefrite: 1, aneurisma: 1 }, 'Dor em flanco esquerdo.'),
      regiao('fid', 'Direita, embaixo', 'Aqui moram o apêndice, o ureter direito e, na mulher, a trompa e o ovário.', { apendicite: 2, anexial: 1, ectopica: 1 }, 'Dor em fossa ilíaca direita.'),
      regiao('fie', 'Esquerda, embaixo', 'Aqui está o sigmoide, que inflama com a idade. Na mulher, também a trompa e o ovário.', { diverticulite: 2, anexial: 1, ectopica: 1, constipacao: 1 }, 'Dor em fossa ilíaca esquerda.'),
      regiao('hipogastrio', 'Embaixo, no meio', 'Bexiga e útero ficam aqui. No homem, a dor do testículo também pode subir para cá.', { cistite: 2, dip: 1, ectopica: 1 }, 'Dor em hipogástrio.'),
      regiao('difusa', 'Barriga toda', 'Pode ser o intestino todo se contraindo, que é benigno, ou o peritônio todo irritado, que é cirurgia. A mão na barriga separa os dois.', { gastroenterite: 1, obstrucao: 1, perfuracao: 1, isquemia_mesenterica: 1, cetoacidose: 1 }, 'Dor abdominal difusa.')
    ]
  };

  // ---------- Contexto ----------
  function ctxItem(id, grupo, rotulo, porque, efeitos) { return { id: id, grupo: grupo, rotulo: rotulo, porque: porque, efeitos: efeitos || {} }; }
  var CONTEXTO = [
    ctxItem('has', 'comorbidade', 'Hipertensão', 'Desgasta a parede da aorta ao longo dos anos. E pressão "normal" num hipertenso com dor pode já ser queda.', {}),
    ctxItem('diabetes', 'comorbidade', 'Diabetes', 'A neuropatia apaga a dor do infarto e da vesícula. E a própria cetoacidose dói na barriga: meça a glicemia.', { cetoacidose: 1, iam_inferior: 1 }),
    ctxItem('cardiopatia', 'comorbidade', 'Cardiopatia', 'O coração pode ser a causa da dor, ou mandar coágulo para a artéria do intestino.', { iam_inferior: 1, isquemia_mesenterica: 1 }),
    ctxItem('drc', 'comorbidade', 'Doença renal crônica', 'Muda o remédio: anti-inflamatório fecha a artéria que alimenta o rim. Nitrofurantoína não alcança a urina.', {}),
    ctxItem('imunossupressao', 'comorbidade', 'Imunossupressão', 'A rigidez da barriga depende da inflamação. Sem defesa, a doença avança com exame quase normal.', {}),
    ctxItem('fibrilacao_atrial', 'comorbidade', 'Fibrilação atrial', 'O átrio que não contrai forma coágulo. Ele pode parar na artéria do intestino.', { isquemia_mesenterica: 2 }),
    ctxItem('hernia', 'comorbidade', 'Hérnia conhecida', 'Toda dor com vômito em quem tem hérnia começa por olhar a hérnia.', { hernia_encarcerada: 1, obstrucao: 1 }),
    ctxItem('litiase_biliar', 'evento', 'Pedra na vesícula', 'A mesma pedra causa cólica, inflama a vesícula, entope o canal ou inflama o pâncreas.', { colica_biliar: 2, colecistite: 1, pancreatite: 1, colangite: 1 }),
    ctxItem('litiase_renal', 'evento', 'Cálculo renal prévio', 'Quem já teve pedra costuma ter outra, e reconhece a dor.', { colica_renal: 2 }),
    ctxItem('ulcera_previa', 'evento', 'Úlcera prévia', 'A cicatriz é ponto fraco: pode sangrar ou perfurar.', { dispepsia: 1, perfuracao: 1 }),
    ctxItem('cirurgia_abdominal', 'evento', 'Cirurgia no abdome', 'A cicatriz interna forma cordões que prendem a alça, mesmo anos depois.', { obstrucao: 2 }),
    ctxItem('anticoagulante', 'remedio', 'Anticoagulante', 'Pode sangrar dentro do músculo da parede ou atrás do peritônio, sem nada visível. E proíbe anti-inflamatório.', {}),
    ctxItem('aine_cronico', 'remedio', 'Anti-inflamatório frequente', 'Tira a camada que protege o estômago: gastrite, úlcera, sangramento e perfuração.', { dispepsia: 1, perfuracao: 1 }),
    ctxItem('corticoide_cronico', 'remedio', 'Corticoide crônico', 'Apaga a inflamação que faz a barriga endurecer. Perfuração pode chegar com abdome mole.', { perfuracao: 1 }),
    ctxItem('betabloqueador', 'remedio', 'Betabloqueador', 'Segura o pulso. FC normal não afasta sangramento nem infecção grave.', {}),
    ctxItem('gliflozina', 'remedio', 'Gliflozina', 'Dapagliflozina e empagliflozina jogam o açúcar na urina. A cetoacidose pode vir com glicemia pouco alta: com vômito, peça cetona.', { cetoacidose: 1 }),
    ctxItem('ieca_bra', 'remedio', 'IECA ou BRA', 'Enalapril, losartana. Com anti-inflamatório junto, o rim perde os dois jeitos de manter a pressão de filtração.', {}),
    ctxItem('diuretico', 'remedio', 'Diurético', 'Quem já está mais seco depende da prostaglandina para o rim filtrar. O anti-inflamatório a retira.', {}),
    ctxItem('isrs', 'remedio', 'Antidepressivo ISRS', 'Fluoxetina, sertralina. Tira serotonina da plaqueta: com anti-inflamatório, o estômago sangra mais.', {}),
    ctxItem('litio_metotrexato', 'remedio', 'Lítio ou metotrexato', 'O anti-inflamatório reduz a saída dos dois pelo rim, e eles se acumulam.', {}),
    ctxItem('asma', 'comorbidade', 'Asma ou alergia a AAS', 'Em parte dos asmáticos, o anti-inflamatório fecha o brônquio. Vale também para dipirona, se já houve reação.', {}),
    ctxItem('rim_unico', 'evento', 'Rim único', 'Pedra no único rim é rim nenhum: não há outro para compensar.', {}),
    ctxItem('alcool', 'evento', 'Uso pesado de álcool', 'É uma das duas grandes causas de pancreatite. A outra é a pedra na vesícula.', { pancreatite: 2, dispepsia: 1 }),
    ctxItem('diu', 'evento', 'Usa DIU', 'O DIU evita bem a gravidez. Mas, se ela acontece, a chance de estar fora do útero é maior.', { ectopica: 1, dip: 1 }),
    ctxItem('alergia_conhecida', 'evento', 'Alergia a remédio', 'Confira o nome antes de dipirona, anti-inflamatório ou antibiótico.', {})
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
  function riscoVascular(ctx) { return anos(ctx, 60) || tem(ctx, 'fibrilacao_atrial') || (tem(ctx, 'cardiopatia') && anos(ctx, 50)); }
  // Dor baixa em qualquer homem; flanco, umbigo ou barriga toda se tem menos de 40 anos ou idade não informada.
  function olharTesticulo(ctx) { return homem(ctx) && (em(ctx, ['hipogastrio', 'fid', 'fie']) || (!anos(ctx, 40) && (flanco(ctx) || em(ctx, ['periumbilical', 'difusa'])))); }
  var PERGUNTAS = [
    escolha('inicio', 'Como a dor começou?', true, 'A velocidade conta o que houve. O que rompe, torce ou entope dói no máximo já no começo. O que inflama cresce em horas.', [
      ['subito', 'De repente, já forte', 'Então algo rompeu, torceu ou entupiu: sobem perfuração, torção, aneurisma, isquemia e pedra. Depois dos 60, a aorta vem primeiro.', { perfuracao: 2, anexial: 2, torcao_testicular: 1, aneurisma: 2, isquemia_mesenterica: 2, colica_renal: 1, ectopica: 1, inespecifica: -2, constipacao: -2, dispepsia: -1 }, 'Dor de início súbito.'],
      ['horas', 'Foi crescendo em horas', 'É o ritmo da inflamação que avança: apêndice, vesícula, pâncreas.', { apendicite: 2, colecistite: 1, pancreatite: 1, obstrucao: 1 }, 'Dor de início progressivo, em horas.'],
      ['dias', 'Já faz dias', 'Fica menos provável algo que rompeu. Sobem diverticulite, infecção pélvica, estômago e intestino preso.', { diverticulite: 1, dip: 1, dispepsia: 1, constipacao: 1, perfuracao: -1, anexial: -1 }, 'Dor há dias.']]),
    escolha('tipo', 'Como é essa dor?', true, 'Víscera oca contrai contra um bloqueio: a dor vem em ondas e o paciente se contorce. Peritônio inflamado dói sem parar, e o paciente fica quieto.', [
      ['colica', 'Cólica, em ondas', 'Então é um tubo tentando vencer algo: ureter, intestino ou útero.', { obstrucao: 1, gastroenterite: 1, constipacao: 1 }, 'Dor em cólica.'],
      ['continua', 'Contínua, não alivia', 'Dor que não dá trégua aponta para inflamação ou falta de sangue. Vale palpar com calma.', { apendicite: 1, colecistite: 1, pancreatite: 1, isquemia_mesenterica: 1, diverticulite: 1 }, 'Dor contínua.'],
      ['queimacao', 'Queimação', 'Sobe o estômago. Mas o infarto inferior também pode queimar: com risco, o ECG vem antes do antiácido.', { dispepsia: 3, iam_inferior: 1 }, 'Dor em queimação.'],
      ['rasgando', 'Rasgando', 'Penso na aorta. Compare os pulsos e olhe a aorta antes de seguir.', { aneurisma: 3, inespecifica: -3 }, 'Dor com sensação de rasgo.']]),
    pergunta('vomito', 'Teve vômito?', true, 'Pergunte também quem veio primeiro. Dor antes do vômito sugere cirurgia; vômito antes da dor, infecção do intestino.',
      ['Então conta para apêndice, obstrução, pâncreas, pedra e torção. Vômito sem diarreia não é gastroenterite até prova em contrário.', { apendicite: 1, obstrucao: 1, pancreatite: 1, gastroenterite: 1, anexial: 1, colica_renal: 1, cetoacidose: 1 }, 'Refere vômitos.'],
      ['Obstrução alta e pancreatite descem.', { obstrucao: -1, pancreatite: -1 }, 'Nega vômitos.']),
    pergunta('febre', 'Teve febre ou calafrio?', true, 'Febre transforma pedra em infecção sob pressão: na vesícula, no canal da bile e no rim. Idoso e quem usa corticoide podem não ter.',
      ['Então há infecção em algum lugar. Com dor no flanco, pense em rim obstruído e infectado; com olho amarelo, em colangite.', { colecistite: 1, colangite: 1, pielonefrite: 2, diverticulite: 1, dip: 1, apendicite: 1, colica_renal: -2, colica_biliar: -2, cistite: -2, inespecifica: -2 }, 'Refere febre.'],
      ['Infecção instalada desce, menos no idoso e no imunossuprimido.', { pielonefrite: -2, colangite: -2 }, 'Nega febre.']),
    pergunta('diarreia', 'Tem diarreia?', true, 'Diarreia volumosa mostra que o intestino está aberto e secretando. Fezes moles em pouca quantidade podem ser só o reto irritado por um apêndice vizinho.',
      ['Sobe gastroenterite, se a dor não for fixa. Em idoso com dor forte, lembre da isquemia: ela também solta o intestino no começo.', { gastroenterite: 3, obstrucao: -1, constipacao: -2, apendicite: -1 }, 'Refere diarreia.'],
      ['Gastroenterite cai muito. Se há vômito, procure outra causa.', { gastroenterite: -3 }, 'Nega diarreia.'], function (ctx) { return sim(ctx, 'vomito') || baixo(ctx) || em(ctx, ['periumbilical']); }),
    pergunta('migrou', 'A dor mudou para baixo, à direita?', true, 'O apêndice entupido avisa primeiro no meio. Quando a inflamação toca o peritônio, a dor se muda para cima dele.',
      ['Então a apendicite sobe bastante. Palpe a fossa ilíaca direita e faça a descompressão.', { apendicite: 3, gastroenterite: -1, inespecifica: -2 }, 'Migração da dor para a fossa ilíaca direita.'],
      ['Apendicite desce um pouco, sem sair: muitos não contam essa migração.', { apendicite: -1 }, 'Nega migração da dor.'], function (ctx) { return em(ctx, ['fid', 'flanco_d', 'periumbilical', 'difusa']); }),
    pergunta('parou_fezes_gases', 'Parou de soltar gases e de evacuar?', true, 'O gás passa por onde as fezes não passam. Se nem gás sai, o caminho pode estar fechado.',
      ['Então obstrução sobe. Olhe cicatriz, virilhas e distensão. Nada de laxante.', { obstrucao: 3, hernia_encarcerada: 1, constipacao: -2, gastroenterite: -2 }, 'Refere parada de eliminação de fezes e gases.'],
      ['O caminho está aberto: obstrução completa desce.', { obstrucao: -2 }, 'Mantém eliminação de gases.'],
      function (ctx) { return (sim(ctx, 'vomito') && nao(ctx, 'diarreia')) || (em(ctx, ['difusa', 'periumbilical', 'fie', 'hipogastrio']) && !sim(ctx, 'diarreia')) || sim(ctx, 'melhora_evacuar') || tem(ctx, 'cirurgia_abdominal') || tem(ctx, 'hernia'); }),
    pergunta('irradia_dorso', 'A dor vai para as costas?', true, 'Pâncreas, aorta e rim ficam atrás do peritônio, encostados na coluna. Dor que atravessa aponta para eles.',
      ['Em cima, sobe pancreatite. No flanco, pedra. Depois dos 60, a aorta entra na frente de todos.', { pancreatite: 2, aneurisma: 2, colica_renal: 1, colica_biliar: 1 }, 'Irradiação para o dorso.'],
      ['Pancreatite e aneurisma descem, sem sair.', { pancreatite: -1, aneurisma: -1 }, 'Sem irradiação para o dorso.'],
      function (ctx) { return em(ctx, ['epigastrio', 'hce']) || (anos(ctx, 50) && (flanco(ctx) || em(ctx, ['periumbilical', 'difusa']))); }),
    pergunta('ictericia', 'Está com olho amarelo ou urina escura?', true, 'A bile que não desce para o intestino volta para o sangue e sai pela urina. A urina escurece antes de o olho amarelar.',
      ['O canal principal da bile pode estar entupido. Com febre, é colangite, e precisa de drenagem.', { colangite: 3, pancreatite: 1, colica_biliar: -2, inespecifica: -3 }, 'Refere icterícia ou colúria.'],
      ['Canal principal livre é o mais provável.', { colangite: -2 }, 'Nega icterícia e colúria.'], function (ctx) { return em(ctx, ['hcd', 'epigastrio']); }),
    pergunta('dor_toracica', 'Tem dor no peito, suor frio ou falta de ar?', true, 'O coração repousa sobre o diafragma e divide nervos com o estômago. A mesma dor pode ser lida como "estômago".',
      ['Então o coração vem primeiro: ECG agora, antes do antiácido.', { iam_inferior: 3, dispepsia: -2 }, 'Sintomas associados sugestivos de origem cardíaca.'],
      ['Infarto desce, mas não sai: diabético, idoso e mulher podem ter só a dor de estômago.', {}, 'Nega dor torácica, sudorese e dispneia.'], function (ctx) { return em(ctx, ['epigastrio', 'hcd', 'hce', 'difusa']) && riscoCoracao(ctx); }),
    escolha('ecg_resultado', 'O que o ECG mostrou?', true, 'O infarto inferior aparece em DII, DIII e aVF. Um traçado de minutos evita mandar um infarto para casa com omeprazol.', [
      ['normal', 'Sem isquemia', 'Infarto desce. Se a dor persistir ou voltar, repita: o primeiro traçado pode vir normal.', { iam_inferior: -2 }, 'ECG sem sinais de isquemia aguda.'],
      ['isquemia', 'Supra ou isquemia', 'Então a dor é do coração até prova em contrário. Faça V3R e V4R e pense em reperfusão.', { iam_inferior: 3, dispepsia: -3 }, 'ECG com sinais de isquemia aguda.'],
      ['nao_feito', 'Ainda não fiz', 'Faça agora. Neste paciente, o ECG vem antes de chamar de gastrite.', {}, 'ECG pendente.']], pedeEcg),
    escolha('ecg_repetido', 'E o segundo ECG?', true, 'A artéria pode abrir e fechar. Um traçado normal é uma foto; o segundo mostra se a imagem mudou.', [
      ['normal', 'Continua normal', 'Bom. Dois traçados iguais, com dor controlada, deixam o coração mais longe.', { iam_inferior: -1 }, 'ECG repetido sem sinais de isquemia aguda.'],
      ['isquemia', 'Mudou: isquemia', 'Então é o coração. Conduza como infarto agora.', { iam_inferior: 3, dispepsia: -3 }, 'ECG repetido com sinais de isquemia aguda.'],
      ['nao_feito', 'Ainda não fiz', 'Repita antes da alta, ou na hora se a dor voltar.', {}, 'Repetição do ECG pendente.']], pedeEcg2),
    pergunta('raia_sangue', 'Só raias de sangue vivo na diarreia?', true, 'O intestino irritado e o ânus machucado soltam raias. É diferente de sangue em volume ou de fezes pretas.',
      ['Em pessoa jovem e estável, cabe na gastroenterite, com retorno marcado. Depois dos 60 ou com anticoagulante, observe.', {}, 'Refere raias de sangue vivo nas fezes.'], ['Certo. Falta saber de fezes pretas ou sangue em volume.', {}, 'Nega raias de sangue nas fezes.'], function (ctx) { return sim(ctx, 'diarreia'); }),
    pergunta('sangramento_digestivo', 'Teve fezes pretas ou sangue em volume?', true, 'Sangue digerido fica preto e pegajoso. Pode ser úlcera em cima, câncer embaixo ou intestino sem irrigação.',
      ['Dispepsia simples sai da conversa. Toque retal, pulso e pressão em pé.', { isquemia_mesenterica: 1, dispepsia: -2, inespecifica: -3 }, 'Refere sangramento digestivo.'],
      ['Úlcera sangrando desce.', {}, 'Nega sangramento digestivo.'],
      function (ctx) { return em(ctx, ['epigastrio', 'hce']) || sim(ctx, 'diarreia') || tem(ctx, 'aine_cronico') || tem(ctx, 'anticoagulante') || tem(ctx, 'ulcera_previa') || (anos(ctx, 60) && sim(ctx, 'melhora_evacuar')); }),
    pergunta('perda_peso', 'Emagreceu sem querer?', true, 'Tumor de cólon estreita o caminho aos poucos: prende o intestino e gasta o corpo.',
      ['Então não é só intestino preso. Investigar antes de soltar com laxante.', { constipacao: -2, inespecifica: -2 }, 'Refere perda de peso não intencional.'], ['Pesa a favor de causa simples.', {}, 'Nega perda de peso.'], function (ctx) { return anos(ctx, 60) && sim(ctx, 'melhora_evacuar') && !sim(ctx, 'diarreia'); }),
    pergunta('glasgow_habitual', 'Essa confusão é a de sempre?', true, 'Quem tem demência já parte de um Glasgow menor. O que assusta é a mudança, e a família sabe dizer.',
      ['Então não conta como sinal de gravidade. Compare com o habitual a cada reavaliação.', {}, 'Nível de consciência habitual, segundo acompanhante.'], ['Consciência nova alterada é gravidade: sangue, infecção ou glicose. Trate já.', { inespecifica: -3 }, 'Alteração da consciência em relação ao habitual.'], function (ctx) { return abaixo(ctx, 'glasgow', 15); }),
    escolha('cetona', 'A cetona deu o quê?', true, 'A glicemia alta diz que falta insulina. A cetona diz que o corpo já queima gordura e produz ácido.', [
      ['positiva', 'Positiva', 'Então é cetoacidose até a gasometria dizer o contrário. Hidrate e transfira.', { cetoacidose: 3 }, 'Cetona positiva.'],
      ['negativa', 'Negativa', 'Cetoacidose desce. A glicemia ainda precisa de tratamento. Fita de urina no começo pode enganar.', { cetoacidose: -3 }, 'Cetona negativa.'],
      ['nao_feito', 'Não tenho o exame', 'Então decida pelo conjunto: vômito, boca seca e respiração rápida valem como suspeita.', {}, 'Cetona não disponível.']], pedeCetona),
    pergunta('sincope', 'Desmaiou ou quase desmaiou?', true, 'Dor com desmaio é sangue faltando no cérebro: aorta ou trompa sangrando para dentro, onde ninguém vê.',
      ['Trate como sangramento interno até afastar. Dois acessos agora.', { aneurisma: 2, ectopica: 2, inespecifica: -3 }, 'Refere síncope ou pré-síncope.'],
      ['Sangramento grande desce.', {}, 'Nega síncope.'],
      function (ctx) { return anos(ctx, 60) || sim(ctx, 'atraso_menstrual') || hcg(ctx) === 'positivo' || gestante(ctx) || op(ctx, 'inicio', 'subito'); }),
    pergunta('desproporcional', 'A dor é muito maior do que o exame mostra?', true, 'Intestino sem sangue dói muito antes de inflamar o peritônio. Barriga mole com paciente desesperado é um achado, não um alívio.',
      ['Então isquemia do intestino vai para o topo. O tempo aqui é intestino vivo: transferir para angiotomografia.', { isquemia_mesenterica: 3, inespecifica: -3, gastroenterite: -3 }, 'Dor desproporcional aos achados do exame abdominal.'],
      ['Isquemia desce.', { isquemia_mesenterica: -2 }, 'Dor proporcional aos achados do exame.'], function (ctx) { return riscoVascular(ctx) && normal(ctx, 'palpacao') && !alterado(ctx, 'defesa'); }),
    pergunta('urinando', 'Está urinando?', true, 'Se um rim entope, o outro segue produzindo urina. Se nada sai, os dois pararam, ou só havia um.',
      ['O outro rim trabalha. Dá tempo de tratar a dor.', {}, 'Diurese presente.'], ['Então não é cólica para casa: precisa desobstruir. Veja se a bexiga está cheia antes.', { inespecifica: -3 }, 'Refere ausência de diurese.'], function (ctx) { return flanco(ctx); }),
    pergunta('disuria', 'Arde ou dói para urinar?', true, 'A bexiga inflamada dói ao contrair. Mas pedra perto da bexiga e apêndice encostado nela também ardem.',
      ['Sobe infecção urinária. Sem febre e sem dor no flanco, é cistite. Com uma delas, o rim entrou.', { cistite: 3, pielonefrite: 2, colica_renal: 1 }, 'Refere disúria.'],
      ['Cistite desce bastante.', { cistite: -3 }, 'Nega disúria.'], function (ctx) { return flanco(ctx) || em(ctx, ['hipogastrio']) || (em(ctx, ['fid', 'fie']) && mulher(ctx)); }),
    pergunta('atraso_menstrual', 'A menstruação está atrasada?', true, 'A trompa não estica como o útero. Uma gravidez ali cresce, dói e rompe.',
      ['Ectópica vai para o topo até o teste dizer que não. Faça o beta-hCG agora.', { ectopica: 3 }, 'Refere atraso menstrual.'],
      ['Diminui, mas sangramento de ectópica pode parecer menstruação. O teste continua valendo.', { ectopica: -1 }, 'Nega atraso menstrual.'], fertil),
    escolha('teste_gravidez', 'O que deu o teste de gravidez?', true, 'É o exame que mais muda a conduta na mulher em idade fértil: muda a hipótese, o remédio e o destino.', [
      ['negativo', 'Negativo', 'Ectópica fica muito pouco provável. Se a suspeita for forte, repita no sangue.', { ectopica: -3 }, 'Teste de gravidez negativo.'],
      ['positivo', 'Positivo', 'Agora a pergunta é uma só: onde está a gravidez? Só o ultrassom com embrião no útero acalma.', { ectopica: 3, inespecifica: -3 }, 'Teste de gravidez positivo.'],
      ['nao_feito', 'Ainda não fiz', 'Peça agora. Enquanto isso, sem anti-inflamatório.', {}, 'Teste de gravidez pendente.']], fertil),
    pergunta('sangramento_vaginal', 'Tem sangramento vaginal fora do normal?', true, 'Na gravidez fora do útero, o hormônio não sustenta o revestimento, que descama aos poucos.',
      ['Com atraso ou teste positivo, é ectópica até o ultrassom mostrar o útero ocupado.', { ectopica: 2, dip: 1 }, 'Refere sangramento vaginal anormal.'],
      ['Ectópica não sai só por isso.', {}, 'Nega sangramento vaginal anormal.'], function (ctx) { return gestante(ctx) || (idadeFertil(ctx) && (baixo(ctx) || sim(ctx, 'atraso_menstrual') || hcg(ctx) === 'positivo')); }),
    pergunta('contracao', 'A barriga endurece ou tem contração?', true, 'Contração vai e volta. Barriga que fica dura sem relaxar pode ser a placenta descolando, às vezes sem sangue à vista.',
      ['Obstetrícia agora: trabalho de parto ou descolamento de placenta.', { inespecifica: -3 }, 'Refere contrações ou endurecimento uterino.'], ['Descolamento desce, sem sair.', {}, 'Nega contrações.'], gestacaoTardia),
    pergunta('corrimento', 'Tem corrimento diferente?', true, 'A infecção que sobe para as trompas costuma começar no colo do útero.',
      ['Sobe doença inflamatória pélvica. O toque com dor ao mover o colo reforça.', { dip: 3, cistite: -1 }, 'Refere corrimento vaginal anormal.'],
      ['Infecção pélvica desce, sem sair.', { dip: -1 }, 'Nega corrimento vaginal anormal.'], function (ctx) { return idadeFertil(ctx) && em(ctx, ['hipogastrio', 'fid', 'fie']); }),
    pergunta('dor_testicular', 'Dói ou inchou o testículo?', true, 'Os nervos do testículo nascem na altura do abdome. Muitos sentem na barriga e têm vergonha de dizer.',
      ['Então o abdome espera: torção é corrida contra o relógio. Examine agora.', { torcao_testicular: 3, colica_renal: 1, inespecifica: -3 }, 'Refere dor ou aumento testicular.'],
      ['Torção desce. Mesmo assim, olhe.', { torcao_testicular: -2 }, 'Nega dor ou aumento testicular.'], olharTesticulo),
    // Opcionais: refinam, não travam a alta
    pergunta('perda_apetite', 'Perdeu a fome?', false, 'O peritônio irritado desliga o estômago. Quem está com fome raramente tem apendicite avançada.',
      ['Soma um ponto no Alvarado.', { apendicite: 1 }, 'Refere hiporexia.'], ['Apendicite desce um pouco.', { apendicite: -1 }, 'Apetite preservado.'], function (ctx) { return dorFid(ctx) || em(ctx, ['periumbilical']); }),
    pergunta('gordura', 'Começou depois de comida gordurosa?', false, 'A gordura no duodeno libera o hormônio que contrai a vesícula. Se há pedra na saída, dói.',
      ['Sobe cólica biliar.', { colica_biliar: 2, colecistite: 1 }, 'Dor após alimentação gordurosa.'], ['Não afasta a vesícula.', {}, 'Sem relação com alimento gorduroso.'], function (ctx) { return em(ctx, ['hcd', 'epigastrio']); }),
    pergunta('hematuria', 'Viu sangue na urina?', false, 'A pedra arranha o ureter enquanto desce.',
      ['Sobe cólica renal. Depois dos 60, isso não afasta a aorta.', { colica_renal: 2, cistite: 1 }, 'Refere hematúria.'], ['Não afasta pedra: quando ela fecha o ureter por completo, a urina pode vir limpa.', {}, 'Nega hematúria.'], function (ctx) { return flanco(ctx) || sim(ctx, 'disuria'); }),
    pergunta('episodio_previo', 'Já teve dor igual a essa?', false, 'Dor que repete e passa costuma vir de pedra, estômago ou intestino. O paciente reconhece a própria dor.',
      ['Pergunte o que foi da outra vez e o que está diferente hoje.', { colica_renal: 1, colica_biliar: 1, dispepsia: 1, constipacao: 1 }, 'Episódios prévios semelhantes.'], ['Dor nova merece mais cuidado, sobretudo depois dos 60.', {}, 'Primeiro episódio.']),
    pergunta('melhora_evacuar', 'Alivia depois de evacuar?', false, 'Se a dor vem do cólon esticado, esvaziar alivia. Apêndice e vesícula não mudam com isso.',
      ['Sobem constipação e gastroenterite.', { constipacao: 3, gastroenterite: 1, apendicite: -1 }, 'Alívio após evacuação.'], ['Constipação desce.', { constipacao: -1 }, 'Sem alívio após evacuação.'], function (ctx) { return !flanco(ctx); }),
    pergunta('dor_ombro', 'A dor aparece também no ombro?', false, 'O nervo frênico vem do pescoço, da mesma raiz que sente o ombro. Sangue, ar ou vesícula inflamada irritam o diafragma, e o ombro reclama.',
      ['Algo toca o diafragma: vesícula, ar livre ou sangue. Na mulher em idade fértil, pense em ectópica rota.', { colecistite: 1, perfuracao: 1, ectopica: 1, colica_biliar: 1 }, 'Irradiação para o ombro.'], ['Não afasta nenhuma delas.', {}, 'Sem irradiação para o ombro.'],
      function (ctx) { return em(ctx, ['hcd', 'hce', 'epigastrio', 'difusa']) || atrasoAberto(ctx) || hcg(ctx) === 'positivo'; }),
    pergunta('dor_controlada', 'A dor passou com o remédio?', false, 'Cólica simples cede e não volta logo. Dor que resiste avisa que a pedra não saiu ou que o diagnóstico é outro.',
      ['Bom sinal. Reexamine a barriga antes de liberar.', {}, 'Dor controlada após analgesia.'], ['Então não é hora de ir para casa. Reveja o diagnóstico e a analgesia.', { inespecifica: -2 }, 'Dor persistente após analgesia.'])
  ];

  // ---------- Exame ----------
  function manobra(id, sistema, nome, como, essencial, porque, n, a, se) {
    var m = { id: id, sistema: sistema, manobra: nome, como: como, essencial: essencial, porque: porque, normal: { soap: n[0], efeitos: n[1] || {} }, alterado: { texto: a[0], soap: a[1], efeitos: a[2] || {} } };
    if (se) { m.se = se; }
    return m;
  }
  var US = 'Ultrassom à beira do leito';
  var EXAME = [
    manobra('estado_geral', 'Geral', 'Estado geral e posição', 'Olhe da porta. Quieto e com medo de se mexer: peritônio. Andando sem achar posição: cólica.', true, 'A posição que ele escolhe já é meio diagnóstico.',
      ['Bom estado geral.', {}], ['Trate como grave enquanto investiga.', 'Estado geral comprometido.', { inespecifica: -3 }]),
    manobra('perfusao', 'Circulatório', 'Enchimento capilar', 'Aperte a polpa do dedo por 10 segundos e solte. Acima de 3 segundos é alterado.', true, 'Sangramento e sepse abdominal roubam sangue da pele antes de derrubar a pressão.',
      ['Enchimento capilar de até 3 segundos.', {}], ['Má perfusão: dois acessos e abra o capítulo de hipotensão.', 'Enchimento capilar acima de 3 segundos.', { inespecifica: -3 }],
      function (ctx) { return anos(ctx, 60) || acima(ctx, 'fc', 100) || abaixo(ctx, 'pas', 100) || sim(ctx, 'sincope') || febreQ(ctx) || sim(ctx, 'vomito') || tem(ctx, 'betabloqueador'); }),
    manobra('mucosas', 'Geral', 'Mucosas', 'Olhe a língua e a saliva.', true, 'Mostra se o líquido perdido faz falta.',
      ['Mucosas úmidas.', {}], ['Hidrate e reexamine antes da alta. No diabético, pense em cetoacidose.', 'Mucosas secas.', { cetoacidose: 1 }], function (ctx) { return sim(ctx, 'vomito') || sim(ctx, 'diarreia') || acima(ctx, 'hgt', 200); }),
    manobra('inspecao', 'Abdome', 'Inspeção (alterado = distendido)', 'Barriga descoberta, do mamilo à virilha. Procure distensão, cicatriz e manchas.', true, 'Cicatriz é aderência possível. Distensão é gás ou líquido preso.',
      ['Abdome sem distensão.', {}], ['Sobe obstrução. Olhe as virilhas.', 'Abdome distendido.', { obstrucao: 2, inespecifica: -2 }]),
    manobra('ausculta_abdome', 'Abdome', 'Ruídos do abdome', 'Ausculte antes de palpar.', false, 'Ajuda pouco sozinha. Ruído metálico em ondas combina com obstrução; silêncio, com peritonite.',
      ['Ruídos hidroaéreos presentes.', {}], ['Some com a distensão e a defesa. Não decide sozinha.', 'Ruídos hidroaéreos alterados.', { obstrucao: 1 }]),
    manobra('palpacao', 'Abdome', 'Palpação (alterado = dor forte em ponto fixo, ou massa)', 'Joelhos dobrados. Comece longe da dor e olhe o rosto, não a mão. Desconforto leve e espalhado, ou leve acima do púbis na cistite, conta como normal.', true, 'Dor que obedece a um ponto é do peritônio em cima do órgão doente.',
      ['Abdome flácido, sem dor localizada à palpação.', { apendicite: -1, diverticulite: -2 }], ['O ponto aponta o órgão. Repita depois da analgesia: o remédio não apaga esse sinal.', 'Dor localizada à palpação profunda.', { apendicite: 1, colecistite: 1, diverticulite: 1, inespecifica: -3 }]),
    manobra('defesa', 'Abdome', 'Defesa (alterado = barriga dura, sem controle)', 'Mão inteira apoiada, conversando com ele. Se a barriga continua dura quando ele respira e se distrai, é involuntária.', true, 'O músculo da parede divide nervos com o peritônio. Peritônio inflamado contrai o músculo sozinho.',
      ['Sem defesa abdominal.', { perfuracao: -2 }], ['Peritonite até prova em contrário: jejum, antibiótico e cirurgião. Corticoide e idade avançada podem esconder este sinal.', 'Defesa abdominal involuntária.', { perfuracao: 3, apendicite: 1, inespecifica: -3, dispepsia: -3, gastroenterite: -3 }]),
    manobra('blumberg', 'Abdome', 'Descompressão dolorosa', 'Prefira percutir de leve ou pedir que tussa: dói menos e informa igual. Dor aguda no ponto é alterado.', true, 'O balanço puxa o peritônio inflamado.',
      ['Descompressão indolor.', { apendicite: -1 }], ['Peritônio irritado. À direita e embaixo, soma no Alvarado.', 'Descompressão brusca dolorosa.', { apendicite: 2, perfuracao: 1, inespecifica: -3 }], function (ctx) { return em(ctx, ['fid', 'fie', 'hipogastrio', 'periumbilical', 'difusa']); }),
    manobra('murphy', 'Abdome', 'Murphy', 'Dedos abaixo da costela direita. Peça para puxar o ar. Se a respiração trava pela dor, é positivo.', true, 'Ao inspirar, o diafragma empurra a vesícula contra os seus dedos.',
      ['Murphy negativo.', { colecistite: -2 }], ['Vesícula inflamada. Com febre, já é suspeita de colecistite pelo critério de Tokyo.', 'Murphy positivo.', { colecistite: 3, colica_biliar: -2, dispepsia: -2 }], function (ctx) { return em(ctx, ['hcd', 'epigastrio']); }),
    manobra('rovsing', 'Abdome', 'Rovsing', 'Aperte embaixo à esquerda. Dor embaixo à direita é positivo.', false, 'Mexer no cólon à esquerda desloca o ceco e o peritônio inflamado à direita.',
      ['Rovsing negativo.', {}], ['Sobe apendicite.', 'Rovsing positivo.', { apendicite: 2, inespecifica: -2 }], dorFid),
    manobra('psoas', 'Abdome', 'Psoas', 'Deitado sobre o lado esquerdo, estenda a coxa direita para trás.', false, 'O apêndice atrás do ceco encosta no psoas. Esticar o músculo revela a dor que a palpação não achou.',
      ['Sinal do psoas negativo.', {}], ['Apêndice atrás do ceco, ou abscesso do psoas.', 'Sinal do psoas positivo.', { apendicite: 2, inespecifica: -2 }], direita),
    manobra('obturador', 'Abdome', 'Obturador', 'Quadril e joelho direitos a 90 graus, rode o pé para fora.', false, 'O apêndice que desce para a pelve toca esse músculo.',
      ['Sinal do obturador negativo.', {}], ['Apêndice pélvico possível. Nesse caso, também pode haver ardor ao urinar.', 'Sinal do obturador positivo.', { apendicite: 2, inespecifica: -2 }], dorFid),
    manobra('giordano', 'Abdome', 'Giordano', 'Punho-percussão leve na loja renal, dos dois lados.', true, 'O balanço estica a cápsula do rim inchado.',
      ['Giordano negativo.', { pielonefrite: -1 }], ['O rim está inchado: por infecção, se há febre; por pedra, se não há.', 'Giordano positivo.', { pielonefrite: 2, colica_renal: 1, cistite: -3, inespecifica: -2 }], function (ctx) { return flanco(ctx) || sim(ctx, 'disuria') || (febreQ(ctx) && !sim(ctx, 'diarreia')); }),
    manobra('massa_pulsatil', 'Abdome', 'Massa que pulsa', 'Uma mão de cada lado acima do umbigo. Se elas se afastam a cada batimento, é alterado. Não achar não exclui.', true, 'A aorta dilatada empurra para os lados.',
      ['Sem massa pulsátil abdominal.', {}], ['Aneurisma até prova em contrário. Dois acessos e cirurgia vascular.', 'Massa pulsátil abdominal.', { aneurisma: 3, inespecifica: -3 }], function (ctx) { return anos(ctx, 50); }),
    manobra('hernias', 'Abdome', 'Virilhas e umbigo (alterado = caroço que não reduz)', 'Olhe em pé, se puder, e palpe virilhas, umbigo e cicatrizes. Hérnia que entra fácil conta como normal.', true, 'É a causa de obstrução que se vê sem exame, desde que se tire a roupa.',
      ['Sem hérnia encarcerada.', {}], ['Alça presa. Pele vermelha, febre ou muita dor: não empurre de volta.', 'Hérnia irredutível e dolorosa.', { hernia_encarcerada: 3, inespecifica: -3 }],
      function (ctx) { return tem(ctx, 'hernia') || sim(ctx, 'vomito') || sim(ctx, 'parou_fezes_gases') || alterado(ctx, 'inspecao') || em(ctx, ['hipogastrio', 'fid', 'fie']); }),
    manobra('testiculos', 'Genital', 'Testículos', 'Explique por que vai olhar. Compare altura, posição, inchaço e dor.', true, 'A torção puxa o testículo para cima e o deita.',
      ['Testículos tópicos, sem dor ou aumento.', { torcao_testicular: -3 }], ['Torção até prova em contrário. Urologista já, sem esperar ultrassom.', 'Alteração dolorosa em testículo.', { torcao_testicular: 3, inespecifica: -3 }], function (ctx) { return olharTesticulo(ctx) || (homem(ctx) && sim(ctx, 'dor_testicular')); }),
    manobra('toque_retal', 'Abdome', 'Toque retal', 'Veja a cor na luva e se há fezes endurecidas.', false, 'Só quando muda a conduta: sangue, obstrução ou fezes impactadas.',
      ['Toque retal sem sangue ou massa.', {}], ['Sangue ou massa pedem investigação antes da alta.', 'Alteração ao toque retal.', { dispepsia: -1, inespecifica: -2 }], function (ctx) { return sim(ctx, 'sangramento_digestivo') || sim(ctx, 'parou_fezes_gases') || (sim(ctx, 'melhora_evacuar') && nao(ctx, 'diarreia')); }),
    manobra('ausculta_pulmonar', 'Respiratório', 'Bases do pulmão', 'Ausculte as duas bases por trás.', true, 'Pneumonia de base irrita o diafragma e dói na barriga.',
      ['Murmúrio vesicular presente nas bases, sem ruídos adventícios.', {}], ['A dor pode vir do pulmão. Radiografia de tórax.', 'Ausculta alterada em base pulmonar.', { inespecifica: -2 }], function (ctx) { return em(ctx, ['hcd', 'hce', 'epigastrio']) && (febreQ(ctx) || abaixo(ctx, 'spo2', 95)); }),
    manobra('ausculta_cardiaca', 'Cardiovascular', 'Ausculta cardíaca e ritmo', 'Compare com o pulso.', false, 'Ritmo irregular lembra fibrilação atrial, e com ela o coágulo que vai para o intestino.',
      ['Ritmo regular, sem sopros.', {}], ['Faça ECG. Com dor forte e barriga mole, pense em isquemia.', 'Ausculta cardíaca alterada.', { isquemia_mesenterica: 1, iam_inferior: 1 }], function (ctx) { return anos(ctx, 60) || pedeEcg(ctx) || tem(ctx, 'fibrilacao_atrial'); }),
    manobra('us_vesicula', US, 'Vesícula (alterado = inflamada)', 'Convexo sob a costela direita. Alterado: parede espessa, líquido em volta ou dor ao apertar o transdutor sobre ela. Pedra solta, sozinha, conta como normal.', false, 'A pedra explica a cólica; a parede espessa mostra que inflamou.',
      ['Vesícula sem sinais inflamatórios ao ultrassom.', { colecistite: -2 }], ['Com febre ou Murphy, é colecistite.', 'Vesícula com sinais inflamatórios ao ultrassom.', { colecistite: 3 }], function (ctx) { return em(ctx, ['hcd', 'epigastrio']); }),
    manobra('us_rim', US, 'Rins (alterado = dilatados)', 'Convexo no flanco, comparando os dois lados.', false, 'Urina represada abre o centro escuro do rim.',
      ['Sem dilatação das vias urinárias ao ultrassom.', {}], ['Há obstrução. Sem febre, cólica renal; com febre, urgência.', 'Dilatação das vias urinárias ao ultrassom.', { colica_renal: 2, pielonefrite: 1 }], function (ctx) { return flanco(ctx) || sim(ctx, 'disuria') || alterado(ctx, 'giordano'); }),
    manobra('us_apendice', US, 'Apêndice', 'Linear sobre o ponto de maior dor, apertando devagar. Alterado: tubo cego que não comprime e dói.', false, 'Intestino normal se achata; o apêndice inflamado não.',
      ['Apêndice visto e compressível ao ultrassom.', { apendicite: -2 }], ['Apendicite muito provável.', 'Apêndice não compressível e doloroso ao ultrassom.', { apendicite: 3 }], dorFid),
    manobra('us_aorta', US, 'Aorta (alterado = acima de 3 cm)', 'Convexo transversal do xifoide ao umbigo. Meça de fora a fora.', false, 'Separa cólica renal de aneurisma em um minuto.',
      ['Aorta abdominal de calibre normal ao ultrassom.', { aneurisma: -3 }], ['Com dor, é aneurisma sintomático. Transferir.', 'Aorta abdominal acima de 3 cm ao ultrassom.', { aneurisma: 3 }], function (ctx) { return anos(ctx, 50); }),
    manobra('us_liquido_livre', US, 'Líquido livre', 'Entre fígado e rim, entre baço e rim, e atrás da bexiga cheia.', false, 'O sangue desce para o ponto mais baixo e aparece preto.',
      ['Sem líquido livre abdominal ao ultrassom.', {}], ['Com teste positivo ou atraso, é ectópica rota.', 'Líquido livre abdominal ao ultrassom.', { ectopica: 2, perfuracao: 1, inespecifica: -3 }]),
    manobra('us_utero', US, 'Útero e anexos', 'Convexo acima do púbis, bexiga cheia. Normal na grávida: embrião ou vesícula vitelínica dentro do útero; vale laudo recente. Alterado: útero vazio com teste positivo, ou massa ao lado.', false, 'Na grávida com dor, a pergunta é onde está a gravidez.',
      ['Ultrassom pélvico sem achado de gestação fora do útero ou massa anexial.', { ectopica: -2 }], ['Teste positivo com útero vazio: ectópica até prova em contrário.', 'Ultrassom pélvico alterado.', { ectopica: 2, anexial: 2 }], function (ctx) { return idadeFertil(ctx) && (baixo(ctx) || gestante(ctx) || hcg(ctx) === 'positivo'); })
  ];

  // ---------- Sinais vitais ----------
  function sinais(ctx) {
    var L = [];
    function s(id, nivel, texto, porque, efeitos) { L.push({ id: id, nivel: nivel, texto: texto, porque: porque, efeitos: efeitos || {} }); }
    var pas = sv(ctx, 'pas'), fc = sv(ctx, 'fc'), fr = sv(ctx, 'fr'), tax = sv(ctx, 'tax'), hgt = sv(ctx, 'hgt'), spo2 = sv(ctx, 'spo2');
    if (hipotenso(ctx)) { s('hipotensao', 'grave', 'PAS ' + pas + ' mmHg com dor abdominal.', 'Sangramento interno, sepse ou desidratação grave. Dois acessos e abra também o capítulo de hipotensão.', { ectopica: 1, aneurisma: 1, inespecifica: -3 }); }
    else if (pas !== null && pas < 110 && (idoso(ctx) || tem(ctx, 'has'))) { s('pas_relativa', 'atencao', 'PAS ' + pas + ' mmHg em idoso ou hipertenso.', 'Dor sobe a pressão. Se ela está baixa para o padrão dele, pergunte a pressão habitual e olhe a perfusão.', {}); }
    if (fc !== null && fc > 110) { s('fc_alta', 'atencao', 'FC ' + fc + ' bpm.', 'Pode ser só dor. Trate a dor e meça de novo: se não baixar, é volume, sangue ou infecção.', {}); }
    if (tem(ctx, 'betabloqueador') && fc !== null && fc <= 100) { s('fc_mascarada', 'atencao', 'FC ' + fc + ' bpm em uso de betabloqueador: não tranquiliza.', 'O remédio segura o pulso mesmo com sangramento ou infecção. Guie-se pela pele, pela pressão e pela consciência.', {}); }
    if (fr !== null && fr > 22) { s('fr_alta', 'atencao', 'FR ' + fr + ' irpm.', 'Dor, pneumonia de base ou acidose. Respiração funda em diabético é cetoacidose até a glicemia dizer o contrário.', { cetoacidose: 1 }); }
    if (spo2 !== null && spo2 < 94) { s('spo2_baixa', 'atencao', 'SpO2 ' + spo2 + '%.', 'Barriga não explica isso sozinha. Ausculte as bases.', {}); }
    if (tax !== null && tax >= 38) { s('febre', 'atencao', 'Tax ' + br(tax, 1) + ' °C.', 'Procure onde a infecção está presa: vesícula, canal da bile, rim, apêndice ou trompa.', { colica_renal: -1, colica_biliar: -1 }); }
    if (op(ctx, 'tipo', 'colica') && (flanco(ctx) || em(ctx, ['fid', 'fie', 'hipogastrio']))) { s('colica_ureter', 'info', 'Cólica no caminho do ureter.', 'Dor em ondas entre o flanco e a virilha segue o trajeto da pedra.', { colica_renal: 2 }); }
    if (semTeste(ctx) && baixo(ctx)) { s('sem_teste', 'info', 'Mulher em idade fértil, dor embaixo, sem teste de gravidez.', 'Ectópica fica na lista até o teste sair.', { ectopica: 3, anexial: 1 }); }
    if (preEclampsia(ctx)) { s('gestante_alta', 'grave', 'Gestante com pressão alta ou dor em cima.', 'Pré-eclâmpsia e HELLP doem no fígado. Pressão normal não afasta.', { pre_eclampsia: 3 }); }
    if (hiperglicemia(ctx)) { s('hgt_alto', 'grave', 'Glicemia ' + hgt + ' mg/dL.', 'Com vômito, boca seca ou respiração rápida, é cetoacidose até afastar. Ela dói na barriga e também pode ser disparada por infecção abdominal.', { cetoacidose: 3 }); }
    if (hgt !== null && hgt < 70) { s('hgt_baixo', 'grave', 'Glicemia ' + hgt + ' mg/dL.', 'Corrija antes de seguir.', {}); }
    if (hgt === null && tem(ctx, 'diabetes')) { s('hgt_falta', 'atencao', 'Diabético sem glicemia medida.', 'Cetoacidose imita abdome cirúrgico. É uma gota de sangue. Quem usa gliflozina pode ter cetoacidose com glicemia pouco alta.', {}); }
    if (idoso(ctx)) { s('idoso', 'atencao', '65 anos ou mais: a barriga engana.', 'Com menos músculo e menos inflamação, a doença grave cabe num exame quase normal. Pense em aorta, isquemia e infarto antes de gastroenterite.', { inespecifica: -1, gastroenterite: -1 }); }
    if (mascarado(ctx)) { s('mascarado', 'atencao', 'Corticoide ou imunossupressão: defesa ausente não afasta peritonite.', 'A barriga endurece porque inflama. Sem inflamação, falta o aviso. Reexamine em horas.', {}); }
    if (sim(ctx, 'diarreia') && sim(ctx, 'vomito') && !idoso(ctx) && !peritonio(ctx)) { s('gastro', 'info', 'Vômito com diarreia, sem defesa.', 'O conjunto combina com gastroenterite.', { gastroenterite: 1 }); }
    s('analgesia', 'info', 'Pode tratar a dor já.', 'Analgesia não atrapalha o diagnóstico: com o paciente relaxado, o exame da barriga fica melhor.', {});
    return L;
  }

  // ---------- Critérios ----------
  function criterio(id, hipotese, titulo, quando, explicacao, fonte) {
    return { id: id, hipotese: hipotese, titulo: titulo, quando: quando, explicacao: typeof explicacao === 'function' ? explicacao : fixa(explicacao), fonte: fonte };
  }
  // Quadro simples só fecha com "não" explícito para febre e sem irritação do peritônio.
  function calmo(ctx) { return nao(ctx, 'febre') && !acima(ctx, 'tax', 37.7) && !peritonio(ctx) && !malPerfundido(ctx); }
  function gastroSimples(ctx) { return sim(ctx, 'diarreia') && !peritonio(ctx) && !malPerfundido(ctx) && !sim(ctx, 'migrou') && !sim(ctx, 'parou_fezes_gases') && !alterado(ctx, 'palpacao'); }
  // Na ordem: o primeiro grave da lista lidera. Só tempo de vida ou de órgão vem na frente.
  var CRITERIOS = [
    criterio('ectopica_app', 'ectopica', 'Teste positivo com dor e sem gestação vista no útero, ou gravidez possível com sinal de sangramento (regra do app)', ectopica,
      'Teste positivo ou menstruação atrasada, com desmaio, sangramento, dor no ombro, defesa ou líquido livre. A trompa pode estar sangrando. O teste não atrasa a transferência.', 'ufmg_ectopica'),
    criterio('aneurisma_app', 'aneurisma', 'Aorta suspeita com dor (regra do app)', aneurisma,
      'Massa que pulsa, aorta acima de 3 cm, ou 60 anos ou mais com dor no flanco ou nas costas e queda de pressão ou desmaio. É aneurisma até prova em contrário, mesmo que pareça pedra.', 'nice156'),
    criterio('pre_eclampsia_app', 'pre_eclampsia', 'Gestante de 20 semanas ou mais, ou sem idade gestacional, com PA de 140x90 ou mais, ou dor em cima (regra do app)', preEclampsia,
      function (ctx) { return 'Pode ser pré-eclâmpsia ou HELLP: o fígado dói e a plaqueta cai. Pressão normal não afasta. Obstetrícia agora.' + (ig(ctx) === null ? ' Informe a idade gestacional: abaixo de 20 semanas, a hipótese muda.' : ''); }, 'obstetricia'),
    criterio('infarto_app', 'iam_inferior', 'Dor epigástrica com isquemia no ECG (regra do app)', infarto,
      'A dor está na barriga, mas o traçado mostra o coração. Agora é infarto: derivações direitas, reperfusão e transferência.', 'sbc_dor'),
    criterio('torcao_testicular_app', 'torcao_testicular', 'Dor ou alteração no testículo (regra do app)', testiculo,
      'Cada hora sem sangue custa testículo. O diagnóstico é clínico, e o ultrassom não pode atrasar o urologista.', 'eau_escroto'),
    criterio('perfuracao_app', 'perfuracao', 'Defesa com início súbito, dor difusa ou risco de úlcera (regra do app)', perfuracao,
      'A parede endureceu para proteger um peritônio irritado de repente. Jejum, antibiótico e cirurgião. Radiografia sem ar livre não afasta.', 'msd_perf'),
    criterio('isquemia_app', 'isquemia_mesenterica', 'Dor desproporcional ao exame em quem tem risco vascular (regra do app)', isquemia,
      'Dor intensa com barriga mole, em idoso, cardiopata ou fibrilação atrial. A diretriz manda assumir isquemia até afastar, e pedir a angiotomografia sem demora.', 'wses_isq'),
    criterio('cetoacidose_app', 'cetoacidose', 'Cetona positiva, ou glicemia de 250 ou mais com vômito, desidratação ou respiração rápida (regra do app)', cetoacidose,
      'A confirmação é com acidose e cetona. Sem gasometria, o conjunto já basta para tratar como cetoacidose e transferir. Se a dor não melhorar com a hidratação, procure o foco na barriga.', 'sbd_cad'),
    criterio('colangite_app', 'colangite', 'Febre com icterícia (suspeita pelo critério de Tokyo 2018)', colangite,
      'Inflamação mais bile represada: é suspeita de colangite. O laboratório e a imagem confirmam, mas o antibiótico e o pedido de vaga com drenagem vêm antes.', 'tg18'),
    criterio('hernia_app', 'hernia_encarcerada', 'Hérnia que não reduz e dói (regra do app)', herniaPresa,
      'Há alça presa num anel estreito. O tempo decide entre reduzir e ressecar intestino.', 'wses_hernia'),
    criterio('obstrucao_app', 'obstrucao', 'Sem gases e fezes, com vômito ou distensão (regra do app)', obstrucao,
      'O caminho fechou. Procure cicatriz e hérnia. Dor que vira contínua, febre ou defesa falam de alça sofrendo.', 'bologna'),
    criterio('apendicite_app', 'apendicite', 'Alvarado parcial de 5 ou mais, ou dor na fossa ilíaca direita com irritação peritoneal (regra do app)', apendicite,
      function (ctx) {
        var a = alvarado(ctx);
        return 'Alvarado' + (a.semLab ? ' parcial, sem leucócitos: ' + a.pontos + ' de 7 pontos possíveis' : ': ' + a.pontos + ' pontos') + '. ' + (a.falta.length ? 'Falta: ' + a.falta.join(', ') + '. ' : '') +
          'A WSES usa esse escore melhor para afastar (abaixo de 5) do que para confirmar. Não espere o laboratório para falar com o cirurgião.';
      }, 'wses_apend'),
    criterio('colecistite_app', 'colecistite', 'Sinal na vesícula com febre (suspeita pelo critério de Tokyo 2018)', colecistite,
      'Um sinal local mais um sinal de inflamação: é suspeita de colecistite. O ultrassom confirma.', 'tg18'),
    criterio('pancreatite_app', 'pancreatite', 'Lipase ou amilase acima de 3 vezes o limite, ou dor alta e contínua, que vai para as costas, com vômito (regra do app)', pancreatite,
      'O trio sugere pancreatite. O diagnóstico pede dois de três: dor típica, lipase ou amilase acima de 3 vezes o limite, e imagem. Faça ECG se houver risco: o infarto imita.', 'aafp_panc'),
    criterio('anexial_app', 'anexial', 'Dor pélvica súbita com vômito ou anexo alterado, sem gravidez em aberto (regra do app)', torcaoOvario,
      'Ovário que torceu perde sangue como o testículo. O diagnóstico é de suspeita, e o Doppler normal não afasta.', 'acog_torcao'),
    criterio('peritonite_app', 'perfuracao', 'Irritação peritoneal sem causa reconhecida (regra do app)', semCausaGrave,
      'A causa ainda não apareceu, mas a barriga já diz que é cirúrgica. O nome vem no hospital.', 'msd_perf'),
    criterio('pielonefrite_app', 'pielonefrite', 'Febre com dor renal (regra do app)', function (ctx) { return pielonefrite(ctx) || rimInfectado(ctx); },
      function (ctx) { return rimInfectado(ctx) ? 'Febre com cólica ou rim dilatado: pode haver pedra fechando um rim infectado. O antibiótico não alcança urina parada; é preciso desobstruir.' : 'A infecção chegou ao rim. Antibiótico na veia, urocultura antes se não atrasar, e reavaliação.'; }, 'eau_lit'),
    criterio('diverticulite_app', 'diverticulite', 'Dor fixa embaixo à esquerda com febre, 40 anos ou mais (regra do app)', diverticulite,
      'Sem tomografia não dá para saber se há abscesso ou perfuração tampada. Por isso o caminho é o hospital, mesmo que muitos casos sejam leves.', 'wses_div'),
    criterio('dip_app', 'dip', 'Dor pélvica com corrimento e febre ou dor localizada (regra do app)', dip,
      'O Ministério da Saúde pede três critérios maiores e um menor, incluindo dor ao mover o colo e nos anexos. Faça o toque. Com teste de gravidez negativo, trate cedo: esperar custa fertilidade.', 'pcdt_dip'),
    criterio('colica_renal_app', 'colica_renal', 'Cólica no flanco, sem febre (regra do app)', function (ctx) { return flanco(ctx) && op(ctx, 'tipo', 'colica') && calmo(ctx); },
      function (ctx) { return 'Dor em ondas no flanco, sem febre: pedra no ureter é o mais provável. Trate a dor primeiro.' + (anos(ctx, 60) ? ' Depois dos 60, só chame de pedra com a aorta vista.' : ''); }, 'eau_lit'),
    criterio('colica_biliar_app', 'colica_biliar', 'Dor de vesícula, sem febre, sem icterícia e com Murphy negativo (regra do app)',
      function (ctx) { return em(ctx, ['hcd', 'epigastrio']) && (sim(ctx, 'gordura') || (tem(ctx, 'litiase_biliar') && !op(ctx, 'tipo', 'queimacao'))) && nao(ctx, 'ictericia') && normal(ctx, 'murphy') && calmo(ctx); },
      'A pedra entupiu e deve soltar. Se a dor passa e a barriga fica livre, a cirurgia é programada, não de urgência.', 'tg18'),
    criterio('gastro_app', 'gastroenterite', 'Diarreia com barriga livre (regra do app)', gastroSimples,
      function (ctx) { return 'Diarreia, sem ponto fixo de dor e sem defesa: o intestino está aberto e irritado. Líquido por boca resolve quase sempre.' + (anos(ctx, 60) ? ' Nesta idade, reexamine antes de aceitar.' : ''); }, 'aafp_diarreia'),
    criterio('cistite_app', 'cistite', 'Ardor ao urinar, sem febre e sem dor no flanco (regra do app)',
      function (ctx) { return sim(ctx, 'disuria') && !flanco(ctx) && !em(ctx, ['fid', 'difusa']) && calmo(ctx) && !alterado(ctx, 'giordano') && !sim(ctx, 'corrimento'); },
      function (ctx) { return homem(ctx) ? 'Em homem, não é cistite simples: colha urocultura e pense na próstata.' : 'Infecção que ficou na bexiga. Na mulher sem corrimento, a história já sustenta o tratamento.'; }, 'itu_br'),
    criterio('dispepsia_app', 'dispepsia', 'Queimação epigástrica sem sinal de alarme (regra do app)',
      function (ctx) { return em(ctx, ['epigastrio']) && op(ctx, 'tipo', 'queimacao') && calmo(ctx) && !sim(ctx, 'sangramento_digestivo') && !sim(ctx, 'dor_toracica') && !sim(ctx, 'ictericia') && !op(ctx, 'inicio', 'subito'); },
      function (ctx) { return 'Quadro de estômago.' + (pedeEcg(ctx) && !op(ctx, 'ecg_resultado', 'normal') ? ' Antes de fechar, faça o ECG: há risco de infarto.' : ' Tratar o ácido e rever anti-inflamatório.'); }, 'msd_disp'),
    criterio('constipacao_app', 'constipacao', 'Cólica que alivia ao evacuar, com gases presentes (regra do app)',
      function (ctx) { return sim(ctx, 'melhora_evacuar') && nao(ctx, 'diarreia') && nao(ctx, 'vomito') && nao(ctx, 'parou_fezes_gases') && calmo(ctx) && !alterado(ctx, 'inspecao'); },
      'O cólon está cheio, mas aberto. Se os gases pararem ou vier vômito, o nome muda para obstrução.', 'aga'),
    criterio('inespecifica_app', 'inespecifica', 'Tudo respondido e examinado, sem sinal de alarme (regra do app)',
      function (ctx) {
        return !faltaParaAlta(ctx, 'inespecifica').length && !barreirasAlta(ctx, 'inespecifica').length && !sim(ctx, 'disuria') &&
          !CRITERIOS.some(function (k) { return k.id !== 'inespecifica_app' && k.quando(ctx); });
      }, 'Nada de grave hoje, e a causa ainda não apareceu. Diga isso ao paciente com clareza e marque o novo exame em 12 a 24 horas.', 'aafp_dor')
  ];

  // ---------- Red flags ----------
  // duvida: true = pergunta em aberto; some quando é respondida e segura a alta, sem mandar transferir.
  function flag(id, quando, texto, acao, fonte, duvida) { return { id: id, quando: quando, texto: texto, acao: acao, fonte: fonte, duvida: !!duvida }; }
  var REDFLAGS = [
    flag('rf_perfusao', malPerfundido, 'Dor abdominal com pressão baixa, enchimento lento ou consciência alterada.', 'Dois acessos, volume em etapas e abra o capítulo de hipotensão. Pense em sangue, sepse e cetoacidose.', 'choque_app'),
    flag('rf_ectopica', ectopica, 'Gravidez fora do útero ainda possível.', 'Ectópica até o ultrassom mostrar a gestação dentro do útero. Dois acessos e ginecologia agora. Desmaio, sangue ou líquido livre: já pode estar rota.', 'ufmg_ectopica'),
    flag('rf_ectopica_aberta', ectopicaAberta, 'Gravidez ectópica ainda não afastada.', 'Faça o teste. Se positivo, só o ultrassom com gestação dentro do útero libera. Sem anti-inflamatório até lá.', 'ufmg_ectopica', true),
    flag('rf_aneurisma', aneurisma, 'Suspeita de aneurisma de aorta sintomático.', 'Dois acessos, volume só para manter a consciência, vascular e transferência. Não espere tomografia.', 'nice156'),
    flag('rf_aorta_aberta', aortaAberta, '60 anos ou mais com dor no flanco ou nas costas: a aorta ainda não foi vista.', 'Ponha o convexo acima do umbigo antes de chamar de pedra. Sem ultrassom, discuta a imagem com a referência.', 'nice156', true),
    flag('rf_pre_eclampsia', preEclampsia, 'Gestante com pressão alta, ou dor em epigástrio ou à direita, em cima.', 'Pré-eclâmpsia ou HELLP até prova em contrário. Transferir para obstetrícia. Pressão normal não afasta.', 'obstetricia'),
    flag('rf_descolamento', descolamento, 'Gestante com contração, barriga dura ou sangramento.', 'Descolamento de placenta ou parto: obstetrícia já, dois acessos, deitada do lado esquerdo.', 'obstetricia'),
    flag('rf_corticoide', corticoideSubito, 'Dor súbita em quem usa corticoide.', 'A barriga pode seguir mole numa perfuração. Transferir para imagem, mesmo com exame normal.', 'aafp_dor'),
    flag('rf_anuria', rimSemSaida, 'Cólica com rim único ou sem urinar.', 'Não há outro rim para compensar. Transferir para desobstruir.', 'eau_lit'),
    flag('rf_gliflozina', function (ctx) { return pedeCetona(ctx) && !hiperglicemia(ctx) && !cetoacidose(ctx) && !op(ctx, 'cetona', 'negativa'); }, 'Usa gliflozina e vomita: cetoacidose não afastada.', 'Pedir cetona, mesmo com glicemia pouco alta. Suspender a gliflozina.', 'sbd_cad', true),
    flag('rf_infarto', infarto, 'ECG com isquemia em dor epigástrica.', 'Conduza como infarto: V3R e V4R, AAS se não houver sangramento nem suspeita de aorta, reperfusão.', 'sbc_dor'),
    flag('rf_ecg', function (ctx) { return pedeEcg(ctx) && !op(ctx, 'ecg_resultado', 'normal') && !infarto(ctx); }, 'Infarto ainda não afastado: falta ler o ECG.', 'ECG agora. Vem antes de antiácido, exame de sangue ou ultrassom.', 'sbc_dor', true),
    flag('rf_peritonite', peritonio, 'Irritação do peritônio.', 'Jejum, analgesia, antibiótico e cirurgião. Não espere laboratório.', 'msd_perf'),
    flag('rf_isquemia', isquemia, 'Dor muito maior que o exame, em quem tem risco vascular.', 'Suspeita de isquemia do intestino: transferir já para angiotomografia. Barriga mole aqui não acalma.', 'wses_isq'),
    flag('rf_testiculo', testiculo, 'Dor testicular.', 'Torção até prova em contrário. Urologia já; jejum. Ultrassom não atrasa.', 'eau_escroto'),
    flag('rf_rim', rimInfectado, 'Cólica renal com febre: possível rim obstruído e infectado.', 'Antibiótico agora e transferência para desobstruir. Não é cólica para tratar e liberar.', 'eau_lit'),
    flag('rf_colangite', colangite, 'Febre com icterícia.', 'Antibiótico já e vaga em hospital que drene a via biliar.', 'tg18'),
    flag('rf_ictericia', function (ctx) { return sim(ctx, 'ictericia') && !colangite(ctx); }, 'Icterícia ou urina escura, sem febre.', 'Pedir bilirrubinas e ultrassom antes da alta. Se vier febre, vira colangite.', 'tg18', true),
    flag('rf_obstrucao', function (ctx) { return obstrucao(ctx) || herniaPresa(ctx); }, 'Intestino parado ou hérnia presa.', 'Jejum, sonda aberta se vomita ou está distendido, hidratação e cirurgião. Sem laxante.', 'bologna'),
    flag('rf_cad', cetoacidose, 'Glicemia alta com vômito, desidratação ou respiração rápida.', 'Trate como cetoacidose: SF 0,9% já, potássio antes da insulina, transferência.', 'sbd_cad'),
    flag('rf_sangue', sangraDigestivo, 'Sangramento digestivo.', 'Toque retal, pressão em pé, hemoglobina. Com instabilidade, capítulo de hipotensão.', 'aafp_dor', true),
    flag('rf_sepse', sepse, 'Febre com pressão baixa ou má perfusão.', 'Sepse de foco abdominal: antibiótico na primeira hora e volume em etapas.', 'hcuftm2026')
  ];

  // ---------- Remédios da unidade ----------
  function passo(ordem, id, texto, curta, dose, porque, fonte, se) {
    var p = { ordem: ordem, id: id, texto: texto, dose: dose ? (typeof dose === 'function' ? dose : fixa(dose)) : fixa(null), porque: porque, fonte: fonte, conferir: true };
    if (curta) { p.doseCurta = typeof curta === 'function' ? curta : fixa(curta); }
    if (se) { p.se = se; }
    return p;
  }
  function prenhe(ctx) { return gestante(ctx) || hcg(ctx) === 'positivo' || atrasoAberto(ctx); }
  function alergia(ctx) { return tem(ctx, 'alergia_conhecida') ? ' Alergia marcada: conferir o nome antes.' : ''; }
  // Mesma lista da receita para casa. No capítulo de documentos, betabloqueador também evita o uso prolongado.
  function podeAine(ctx) {
    return !prenhe(ctx) && !semTeste(ctx) && !amamenta(ctx) && !idoso(ctx) && !malPerfundido(ctx) && !sim(ctx, 'sangramento_digestivo') && !infarto(ctx) && !aneurisma(ctx) && !rimSemSaida(ctx) &&
      !CONTRA_AINE.some(function (x) { return tem(ctx, x[0]); });
  }
  var CONTRA_AINE = [['drc', 'doença renal'], ['rim_unico', 'rim único'], ['ulcera_previa', 'úlcera prévia'], ['anticoagulante', 'anticoagulante'], ['corticoide_cronico', 'corticoide'], ['aine_cronico', 'já usa anti-inflamatório'], ['cardiopatia', 'cardiopatia'],
    ['ieca_bra', 'IECA ou BRA'], ['diuretico', 'diurético'], ['litio_metotrexato', 'lítio ou metotrexato'], ['isrs', 'antidepressivo ISRS'], ['asma', 'asma ou alergia a AAS']];
  function porqueSemAine(ctx) {
    var L = [];
    if (prenhe(ctx)) { L.push('gravidez possível'); }
    if (idoso(ctx)) { L.push('65 anos ou mais'); }
    if (malPerfundido(ctx)) { L.push('má perfusão'); }
    if (sim(ctx, 'sangramento_digestivo')) { L.push('sangramento'); }
    if (!prenhe(ctx) && semTeste(ctx)) { L.push('falta teste de gravidez negativo'); }
    if (amamenta(ctx)) { L.push('amamentação'); }
    if (rimSemSaida(ctx)) { L.push('rim único ou sem urinar'); }
    CONTRA_AINE.forEach(function (x) { if (tem(ctx, x[0])) { L.push(x[1]); } });
    return 'Motivo: ' + (L.join(', ') || 'quadro grave em curso') + '.';
  }
  function podeDipirona(ctx) { return !prenhe(ctx) && !amamenta(ctx) && !malPerfundido(ctx) && !abaixo(ctx, 'pas', 100); }
  // Não em choque, obstrução ou íleo, nem no infarto inferior.
  function podeMorfina(ctx) { return !malPerfundido(ctx) && !abaixo(ctx, 'pas', 100) && !sim(ctx, 'parou_fezes_gases') && !alterado(ctx, 'inspecao') && !infarto(ctx); }
  function podeEscopolamina(ctx) { return !idoso(ctx) && !prenhe(ctx) && !acima(ctx, 'fc', 100) && !sim(ctx, 'parou_fezes_gases') && !alterado(ctx, 'inspecao') && !peritonio(ctx) && !tem(ctx, 'fibrilacao_atrial') && !tem(ctx, 'cardiopatia'); }
  function dipirona(ordem) {
    return [
      passo(ordem, 'dipirona', 'Dipirona EV. A dor tratada não esconde a doença: a barriga relaxa e o exame melhora.', 'Dipirona 1 g EV lenta',
        function (ctx) { return 'Dipirona 1 g (2 mL de 500 mg/mL) EV, no máximo 1 mL por minuto. Até 4 vezes ao dia; máximo de 5 g por dia.' + alergia(ctx); },
        'Corta o sinal da dor sem agredir estômago nem rim. Pode baixar a pressão se correr rápido. Não usar em gestante, em quem amamenta (até 48 h depois da dose), hipotenso, porfiria, falta de G6PD, doença da medula óssea ou reação prévia.', 'bula_dipirona', podeDipirona),
      passo(ordem, 'analgesia_sem_dipirona', 'Dipirona não é boa opção aqui (gravidez possível, amamentação ou pressão baixa). Trate com paracetamol.', 'Paracetamol no lugar da dipirona',
        function (ctx) { return 'Paracetamol até 1 g por dose; máximo de 4 g por dia.' + (tem(ctx, 'alcool') ? ' Uso pesado de álcool: reduzir a dose e o total (limite não confirmado).' : '') + alergia(ctx); }, 'Deixar com dor não ajuda o diagnóstico. Só muda o remédio.', 'revisao_doses', function (ctx) { return !podeDipirona(ctx); }),
      passo(ordem, 'opioide', 'Dor forte que não cedeu: morfina em frações, com PA, FR e saturação vigiadas.', 'Morfina EV titulada, em frações',
        function (ctx) { return 'Morfina 2 a 10 mg para 70 kg, EV lenta, diluída e titulada: comece pela menor fração e reavalie antes de repetir.' + (idoso(ctx) || tem(ctx, 'drc') ? ' Idoso ou renal: menos e mais espaçado.' : '') + alergia(ctx); },
        'Fecha a passagem da dor na medula. Também freia a respiração e o intestino: por isso não entra em choque, obstrução ou íleo.', 'bula_dimorf', function (ctx) { return nao(ctx, 'dor_controlada') && podeMorfina(ctx); })
    ];
  }
  function aine(ordem, porque) {
    return [
      passo(ordem, 'aine', 'Anti-inflamatório EV, se não houver contraindicação.', 'Cetoprofeno 100 mg EV em 20 min',
        function (ctx) { return 'Cetoprofeno 100 mg em 100 mL de SF 0,9%, EV em cerca de 20 min. Máximo de 300 mg por dia; na cólica renal, até 48 horas.' + alergia(ctx); },
        porque, 'bula_cetoprofeno', podeAine),
      passo(ordem, 'sem_aine', 'Sem anti-inflamatório neste paciente. Use os outros analgésicos.', 'Sem anti-inflamatório neste caso', porqueSemAine,
        'Ele fecha a artéria que alimenta o rim, tira a proteção do estômago e, na gravidez, traz risco ao feto.', 'bula_cetoprofeno', function (ctx) { return !podeAine(ctx); })
    ];
  }
  function escopolamina(ordem) {
    return passo(ordem, 'escopolamina', 'Escopolamina, se a cólica continuar.', 'Escopolamina 20 mg EV lenta', function (ctx) { return 'Butilbrometo de escopolamina 20 mg EV lenta. Pode repetir; máximo de 100 mg por dia.' + alergia(ctx); },
      'Relaxa o músculo da víscera. É ajuda, não o remédio principal. Não usar em taquicardia, obstrução, íleo, glaucoma não tratado, próstata que prende a urina ou miastenia.', 'bula_escopolamina', podeEscopolamina);
  }
  function antiemetico(ordem) {
    return passo(ordem, 'ondansetrona', 'Antiemético, se vomita.', 'Ondansetrona 4 mg EV lenta',
      function (ctx) { return (idoso(ctx) ? 'Ondansetrona 4 mg diluída, EV em 15 min (65 anos ou mais).' : 'Ondansetrona 4 mg EV em 30 segundos ou mais.') + ' A bula traz 4 mg para vômito pós-operatório; o uso aqui é extensão. QT longo, potássio ou magnésio baixos: ECG e correção antes.' + alergia(ctx); },
      'Bloqueia o sinal do vômito no intestino e no cérebro. Prolonga o QT e prende um pouco o intestino.', 'bula_ondansetrona', function (ctx) { return sim(ctx, 'vomito') && !gravidezInicial(ctx) && !infarto(ctx) && !tem(ctx, 'cardiopatia'); });
  }
  // Só o primeiro trimestre (menos de 14 semanas ou idade gestacional desconhecida) restringe a ondansetrona.
  function gravidezInicial(ctx) { return prenhe(ctx) && !(gestante(ctx) && ig(ctx) !== null && ig(ctx) >= 14); }
  function podeAas(ctx) { return nao(ctx, 'sangramento_digestivo') && !aneurisma(ctx) && !op(ctx, 'tipo', 'rasgando') && !tem(ctx, 'asma') && !tem(ctx, 'alergia_conhecida') && !tem(ctx, 'ulcera_previa'); }
  function suporte(ordem) {
    return passo(ordem, 'suporte', 'Jejum, acesso venoso e hidratação conforme a perfusão. Glicemia capilar.', 'Jejum, acesso venoso, glicemia', null, 'Pode ir para cirurgia. E quem vomita já chega seco.', 'aafp_dor');
  }
  function doseAntibiotico(ctx) {
    var base = 'Ceftriaxona 2 g EV em 30 min, 1 vez ao dia + metronidazol 500 mg EV (100 mL em 20 min), a cada 8 h. Ceftriaxona nunca na mesma linha do Ringer.';
    return tem(ctx, 'alergia_conhecida') ? 'Confirmar qual é a alergia. Se for grave a penicilina ou cefalosporina: ' + cipro(ctx) + ' + metronidazol 500 mg EV (100 mL em 20 min), a cada 8 h. Se for a outro remédio: ' + base : base;
  }
  function cipro(ctx) {
    if (prenhe(ctx) || amamenta(ctx)) { return 'não usar ciprofloxacino (gravidez possível ou amamentação); combinar o esquema com a referência'; }
    return 'ciprofloxacino 400 mg EV em 60 min ou mais (não com tizanidina; cuidado com QT longo e varfarina; ajustar pelo clearance)';
  }
  function antibiotico(ordem, se) {
    return passo(ordem, 'antibiotico', 'Primeira dose de antibiótico antes de sair, se o quadro está firme ou a vaga demora.', 'Ceftriaxona + metronidazol EV',
      doseAntibiotico, 'Cobre as bactérias do intestino e da bile. Dose do protocolo de sepse abdominal; fora da sepse, combinar com o cirurgião.', 'hcuftm2026', se);
  }
  function transferir(ordem, texto, curta) { return passo(ordem, 'transferencia', texto, curta || 'Acionar a transferência agora', null, 'Aqui você ganha tempo. Quem resolve é quem opera ou drena.', 'aafp_dor'); }
  function evitar(texto, porque, fonte) { return { texto: texto, porque: porque, fonte: fonte }; }
  function observar(tempo, porque, fonte) { return { tempo: fixa(tempo), porque: porque, fonte: fonte }; }
  function rever(texto, porque) { return passo(1, 'rever', texto, null, null, porque, 'aafp_dor'); }
  var ATE_SAIR = 'Até a transferência, com PA, FC, dor e novo exame da barriga a cada 30 a 60 min (intervalo: regra do app).';
  var LAXANTE = evitar('Laxante ou procinético.', 'Empurrar contra um ponto fechado ou inflamado pode romper a alça.', 'bologna');
  var ESPERAR_DOR = evitar('Deixar com dor "para não mascarar".', 'Analgesia não atrapalha o diagnóstico e deixa o exame mais confiável.', 'aafp_dor');
  // Conduta de quem transfere
  function cirurgica(destinoTexto, passos, reverPasso, evita, transfere) {
    return { destino: 'transferencia', destinoTexto: destinoTexto, passos: passos, seNaoResponder: [reverPasso], evitar: evita.concat([ESPERAR_DOR]), criteriosAlta: ['Sem alta com esta suspeita'],
      observacao: observar(ATE_SAIR, 'A piora costuma aparecer primeiro no pulso e na barriga.', 'aafp_dor'), transferirSe: transfere };
  }
  var ALTA = ['Dor controlada e barriga livre no novo exame', 'Vitais normais', 'Aceita líquido por boca', 'Nenhum sinal de alarme em aberto', 'Sabe quando voltar e consegue voltar'];

  var CONDUTAS = {
    apendicite: cirurgica('Transferir para cirurgia geral. O laboratório e a imagem podem ser feitos lá.', [].concat(
      suporte(1), dipirona(2), antiemetico(3), antibiotico(4),
      passo(5, 'hcg', 'Mulher em idade fértil: teste de gravidez, sem atrasar.', 'Teste de gravidez', null, 'Ectópica e apêndice doem no mesmo lugar.', 'ufmg_ectopica', fertil),
      transferir(6, 'Falar com o cirurgião, informando hora do início, Alvarado parcial e o que já foi feito.', 'Falar com a cirurgia e transferir')),
      rever('Dor que some de repente e depois se espalha: pode ter perfurado.', 'A pressão dentro do apêndice cai quando ele rompe, e a dor alivia por pouco tempo.'),
      [evitar('Mandar para casa com antibiótico oral.', 'Tratar sem operar é decisão do cirurgião, com imagem e seguimento.', 'wses_apend')], ['Suspeita firme', 'Defesa', 'Dúvida que não se resolve em poucas horas de observação']),

    colecistite: cirurgica('Transferir para cirurgia geral e ultrassom.', [].concat(
      suporte(1), dipirona(2), aine(3, 'A vesícula inflamada produz prostaglandina, que dói e incha. O anti-inflamatório corta na origem.'), antiemetico(4), antibiotico(4), transferir(5, 'Falar com a cirurgia geral.')),
      rever('Piora com icterícia ou calafrio: pense em colangite. Barriga dura: perfuração.', 'A pedra pode descer para o canal, e a parede pode ceder.'),
      [evitar('Tratar como gastrite por causa da dor na boca do estômago.', 'O ponto da dor é vizinho. O Murphy separa.', 'tg18')], ['Toda suspeita', 'Idoso ou diabético, mesmo com exame discreto']),

    colangite: cirurgica('Transferir com urgência para hospital que drene a via biliar.', [].concat(
      antibiotico(1), suporte(2), dipirona(3), antiemetico(4), transferir(5, 'Pedir vaga dizendo "colangite, precisa de drenagem biliar".', 'Vaga com drenagem biliar')),
      rever('Pressão baixa ou confusão: é sepse. Abra o capítulo de hipotensão.', 'A bile sob pressão joga bactéria no sangue. Sem drenar, volta.'),
      [evitar('Esperar o antibiótico resolver para pedir a vaga.', 'O remédio chega mal à bile parada.', 'tg18')], ['Toda suspeita']),

    pancreatite: cirurgica('Transferir para confirmar, hidratar e vigiar. Leve no começo pode agravar em horas.', [].concat(
      passo(1, 'acesso', 'Acesso venoso, glicemia e jejum só enquanto vomita.', 'Acesso venoso e glicemia', null, 'Comer cedo, quando tolera, protege o intestino. Jejum longo não trata o pâncreas.', 'ccjm_panc'),
      passo(1, 'volume_panc', 'Hidratação moderada com Ringer lactato.', 'Ringer lactato, volume moderado', function (ctx) {
        var p = peso(ctx), cuidado = tem(ctx, 'cardiopatia') || tem(ctx, 'drc') ? ' Cardiopata ou renal: ficou fora do estudo; etapas de 250 mL com ausculta.' : '';
        return (p === null ? 'Se parece desidratado: 10 mL/kg. Depois, 1,5 mL/kg/h. Informe o peso para calcular.' : 'Se parece desidratado: ' + br(Math.min(10 * p, 1000), 0) + ' mL. Depois, ' + br(Math.min(1.5 * p, 150), 0) + ' mL/h (10 mL/kg e 1,5 mL/kg/h; teto do app para 100 kg).') + cuidado;
      }, 'O pâncreas inflamado precisa de sangue chegando. Mas no estudo WATERFALL o volume agressivo só acrescentou congestão.', 'ccjm_panc'),
      dipirona(2), antiemetico(3),
      passo(4, 'ecg', 'ECG, se tem risco cardíaco.', 'ECG de 12 derivações', null, 'Infarto inferior dá a mesma dor com vômito.', 'sbc_dor', riscoCoracao), transferir(5, 'Pedir vaga com laboratório seriado e leito de vigilância.')),
      rever('Queda da saturação, pouca urina ou confusão: pancreatite grave.', 'A inflamação transbordou para pulmão, rim e cérebro.'),
      [evitar('Antibiótico de rotina.', 'No começo a inflamação é química, não infecção.', 'aafp_panc')], ['Toda suspeita']),

    dispepsia: { destino: 'alta', destinoTexto: 'Alta com omeprazol por 4 semanas e retorno na UBS.',
      passos: [].concat(
        passo(1, 'ecg', 'ECG antes de tudo.', 'ECG antes do antiácido', null, 'Neste paciente, infarto precisa sair da lista primeiro. Melhora com antiácido não afasta.', 'sbc_dor', function (ctx) { return pedeEcg(ctx) && !op(ctx, 'ecg_resultado', 'normal'); }),
        passo(2, 'ibp', 'Omeprazol por boca.', 'Omeprazol 20 mg por boca', 'Omeprazol 20 mg em jejum, 1 vez ao dia, por 4 semanas. Usa clopidogrel: preferir outro da classe (não confirmado nesta rodada).', 'Desliga a bomba que produz ácido. O efeito cheio leva alguns dias: explique isso.', 'msd_disp'),
        passo(2, 'segundo_ecg', 'Repetir o ECG antes da alta.', 'Repetir o ECG', null, 'Neste paciente, um traçado normal não libera. O segundo mostra se algo mudou.', 'sbc_dor', function (ctx) { return pedeEcg2(ctx) && !op(ctx, 'ecg_repetido', 'normal'); }),
        passo(3, 'antiacido', 'Antiácido, se a queimação incomoda até o omeprazol fazer efeito.', 'Antiácido 10 mL, se queimar', 'Antiácido 10 mL entre as refeições e ao deitar, por até 14 dias. Longe de outros remédios.', 'Neutraliza o ácido que já está lá; o omeprazol só impede o próximo.', 'revisao_doses', function (ctx) { return !tem(ctx, 'drc') && !prenhe(ctx); }),
        passo(3, 'rever_aine', 'Suspender anti-inflamatório, se der, e pesquisar H. pylori na UBS.', 'Rever AINE; H. pylori na UBS', null, 'São as duas causas que mais se consertam. O esquema para H. pylori fica para depois do teste.', 'msd_disp'),
        passo(4, 'endoscopia', 'Sintoma novo aos 60 anos ou mais: pedir endoscopia.', 'Pedir endoscopia', null, 'Com a idade sobe a chance de câncer. A referência brasileira de 40 anos: não confirmada.', 'acg_disp', function (ctx) { return anos(ctx, 60); })),
      seNaoResponder: [rever('Não melhorou: repita o ECG e pense em vesícula e pâncreas.', 'São os vizinhos que mais imitam estômago.')],
      evitar: [evitar('Anti-inflamatório para esta dor.', 'Piora a mucosa que já está doendo.', 'msd_disp'), evitar('Dar alta porque melhorou com antiácido.', 'Infarto também oscila. Quem libera é o ECG com o conjunto.', 'sbc_dor')],
      criteriosAlta: ALTA.concat(['ECG sem isquemia, se 40 anos ou mais, diabético ou cardiopata', 'Sem fezes pretas, vômito repetido, perda de peso ou dificuldade para engolir']),
      observacao: observar('Sem tempo mínimo, se nada está em aberto.', 'O risco está no que não foi perguntado.', 'aafp_dor'), transferirSe: ['ECG alterado', 'Sangramento digestivo com repercussão', 'Defesa'] },

    perfuracao: cirurgica('Transferir como emergência cirúrgica.', [].concat(
      suporte(1), antibiotico(2), dipirona(3), antiemetico(4),
      passo(4, 'sonda', 'Sonda nasogástrica aberta, se vomita ou está distendido.', 'Sonda nasogástrica aberta', null, 'Tira líquido e ar que continuariam vazando.', 'msd_perf', function (ctx) { return sim(ctx, 'vomito') || alterado(ctx, 'inspecao'); }),
      transferir(5, 'Cirurgia de emergência. Radiografia em pé só se não atrasar.', 'Cirurgia de emergência: transferir')),
      rever('Hipotensão: capítulo de choque. Sem ar livre na radiografia: continua sendo suspeita.', 'Perfuração pequena ou tampada pode não mostrar ar.'),
      [evitar('Anti-inflamatório.', 'É causa frequente da própria úlcera que furou.', 'msd_perf')], ['Toda suspeita']),

    obstrucao: cirurgica('Transferir para cirurgia geral. Parte das aderências resolve sem operar, mas com cirurgião por perto.', [].concat(
      suporte(1), passo(2, 'sonda', 'Sonda nasogástrica aberta, se vomita ou está distendido.', 'Sonda nasogástrica aberta', null, 'Esvazia o que está represado, alivia a dor e evita aspirar o vômito.', 'bologna'),
      dipirona(3), antiemetico(4), passo(4, 'virilhas', 'Procurar hérnia nas virilhas, no umbigo e nas cicatrizes.', 'Procurar hérnia', null, 'É a causa que se acha com a mão.', 'wses_hernia'),
      antibiotico(5, function (ctx) { return febreQ(ctx) || peritonio(ctx); }), transferir(6, 'Falar com a cirurgia geral.')),
      rever('Dor que ficou contínua, febre ou defesa: alça sofrendo. Avise que virou emergência.', 'A alça torcida perde sangue, e a cólica vira dor sem pausa.'),
      [LAXANTE, evitar('Escopolamina.', 'Para um intestino que já está preso. A bula contraindica na obstrução.', 'bula_escopolamina')], ['Toda suspeita']),

    hernia_encarcerada: cirurgica('Transferir para cirurgia de urgência.', [].concat(
      suporte(1), dipirona(2), antiemetico(3),
      passo(4, 'reducao', 'Tentar reduzir só se começou há pouco, a pele está normal e não há febre nem defesa. Deitado, com analgesia, pressão suave e contínua.', 'Reduzir só se a pele está normal', null, 'Alça viável volta e ganha tempo. Alça morta devolvida ao abdome causa peritonite. Limite de horas: não confirmado.', 'wses_hernia', function (ctx) { return !febreQ(ctx) && !peritonio(ctx); }),
      antibiotico(4, function (ctx) { return febreQ(ctx) || peritonio(ctx); }), transferir(5, 'Cirurgia de urgência, mesmo se reduziu.')),
      rever('Não reduziu na primeira tentativa: pare e transfira.', 'Insistir machuca a alça e atrasa.'),
      [evitar('Forçar a redução com pele vermelha, febre ou dor intensa.', 'Sinal de alça sem sangue.', 'wses_hernia'), LAXANTE], ['Toda hérnia encarcerada', 'Hérnia reduzida que continua doendo']),

    diverticulite: cirurgica('Transferir para tomografia e avaliação. Se for leve lá, volta para casa.', [].concat(
      suporte(1), dipirona(2), antiemetico(3), antibiotico(4, function (ctx) { return peritonio(ctx) || sepse(ctx) || mascarado(ctx) || idoso(ctx); }), transferir(5, 'Pedir tomografia e cirurgia geral.')),
      rever('Defesa ou dor em toda a barriga: perfurou.', 'A gordura deixou de tampar.'),
      [evitar('Anti-inflamatório.', 'Regra do app: evitar enquanto não se afasta perfuração.', 'wses_div')], ['Suspeita com febre', 'Defesa', 'Imunossuprimido']),

    gastroenterite: { destino: 'alta', destinoTexto: 'Alta com soro oral, comida de costume e sinais de retorno.',
      passos: [].concat(
        passo(1, 'soro_oral', 'Soro de reidratação oral, em goles pequenos.', 'Soro oral em goles pequenos', null, 'O intestino doente ainda absorve sal quando vem com açúcar. Veia só para quem não consegue beber.', 'planoA'),
        antiemetico(2), dipirona(3), escopolamina(4), passo(5, 'reexame', 'Palpar de novo antes de liberar.', 'Palpar de novo antes da alta', null, 'Apendicite no começo pode ser chamada de gastroenterite. A dor que se fixou muda tudo.', 'aafp_dor')),
      seNaoResponder: [rever('Vomita tudo ou está seco: hidratação venosa e observação.', 'Aí o intestino não dá conta sozinho.')],
      evitar: [evitar('Antibiótico de rotina.', 'A maioria é viral e passa. Fica para sangue nas fezes com febre alta ou para o imunossuprimido.', 'aafp_diarreia'), evitar('Fechar o diagnóstico sem diarreia.', 'Vômito e dor sem diarreia pedem outra explicação.', 'aafp_dor')],
      criteriosAlta: ALTA.concat(['Mucosas úmidas']), observacao: observar('Até beber sem vomitar e a barriga continuar livre. Tempo mínimo: não confirmado.', 'O risco é a desidratação e o diagnóstico errado.', 'planoA'),
      transferirSe: ['Desidratação que não melhora', 'Dor que se fixou', 'Idoso com dor forte'] },

    constipacao: { destino: 'alta', destinoTexto: 'Alta com laxante osmótico, água e fibra, e retorno na UBS.',
      passos: [
        passo(1, 'afastar', 'Confirmar que passa gás e que não há distensão, vômito nem hérnia.', 'Passa gás? Sem distensão nem hérnia?', null, 'Laxante em intestino fechado é perigoso.', 'bologna'),
        passo(2, 'macrogol', 'Laxante osmótico para casa.', 'Macrogol por boca', 'Macrogol 1 envelope ao dia; pode passar a 2 vezes ao dia se não evacuar em 2 dias.', 'Segura água dentro das fezes, que amolecem. Leva 1 a 2 dias.', 'aga'),
        passo(3, 'causa', 'Rever remédios que prendem: opioide, ferro, antidepressivo tricíclico, verapamil.', 'Rever remédios que prendem', null, 'Muitas vezes a causa está na receita anterior.', 'aga')],
      seNaoResponder: [rever('Continua com dor: refaça as perguntas de obstrução e olhe a barriga de novo.', 'Constipação não explica dor forte.')],
      evitar: [evitar('Radiografia só para confirmar fezes.', 'Todo mundo tem fezes na radiografia. Ela serve para suspeita de obstrução.', 'aafp_dor')],
      criteriosAlta: ALTA.concat(['Continua eliminando gases']), observacao: observar('Sem tempo mínimo, se nada está em aberto.', 'O engano que importa é a obstrução.', 'bologna'),
      transferirSe: ['Parou de eliminar gases', 'Vômito ou distensão', 'Defesa'] },

    isquemia_mesenterica: cirurgica('Transferir como emergência: angiotomografia e cirurgia vascular.', [].concat(
      suporte(1), dipirona(2), antibiotico(3), passo(3, 'ecg', 'ECG.', 'ECG: fibrilação atrial?', null, 'Mostra de onde veio o coágulo e afasta infarto.', 'wses_isq'),
      passo(4, 'anticoagular', 'Combinar com o hospital a heparina antes da saída.', 'Heparina: combinar com o hospital', 'A WSES recomenda heparina não fracionada EV, se não houver contraindicação. Aqui só há subcutânea: dose e momento, decidir com o vascular.', 'Impede que o coágulo cresça. Mas ele pode ir direto para cirurgia.', 'wses_isq'),
      transferir(5, 'Pedir angiotomografia e vascular. Não esperar creatinina nem lactato.', 'Angiotomografia: transferir já')),
      rever('Barriga endureceu: o intestino já sofre. Avise o destino.', 'O peritônio só inflama quando a parede morre.'),
      [evitar('Tranquilizar-se com barriga mole.', 'É a apresentação típica das primeiras horas.', 'wses_isq'), evitar('Vasopressor sem necessidade.', 'Fecha ainda mais os vasos do intestino.', 'wses_isq')], ['Toda suspeita']),

    aneurisma: cirurgica('Transferir como emergência para cirurgia vascular.', [].concat(
      passo(1, 'acesso', 'Dois acessos calibrosos, monitor e jejum.', 'Dois acessos calibrosos, monitor', null, 'O tampão pode soltar a qualquer hora.', 'nice156'),
      passo(2, 'volume', 'Volume só para manter o paciente acordado e a pele perfundida.', 'Pouco volume: manter consciente', '250 mL por vez, reavaliando (tamanho da etapa: regra do app).', 'Subir demais a pressão empurra o coágulo que está segurando.', 'nice156', hipotenso),
      dipirona(3), transferir(4, 'Vascular ao telefone agora. Sem esperar tomografia.', 'Vascular já; transferir')),
      rever('Caiu a pressão: rompeu para dentro. Capítulo de choque, hemorrágico.', 'O retroperitônio parou de conter.'),
      [evitar('Anti-inflamatório ou anticoagulante.', 'Atrapalham a coagulação de quem pode estar sangrando.', 'nice156'), evitar('Tratar como cólica renal e observar.', 'É o engano clássico depois dos 60.', 'nice156')], ['Toda suspeita']),

    colica_renal: { destino: 'alta', destinoTexto: 'Alta com a dor controlada, sem febre, com analgésico e imagem ambulatorial.',
      passos: [].concat(
        aine(1, 'A pedra faz o rim produzir prostaglandina, que aumenta a urina e a pressão contra o bloqueio. O anti-inflamatório corta isso: por isso é a primeira escolha e vence o opioide.'),
        dipirona(2), antiemetico(3), escopolamina(4),
        passo(4, 'temperatura', 'Medir a temperatura e fazer urina. Creatinina, se houver.', 'Temperatura e urina', null, 'Febre muda tudo: rim obstruído e infectado é urgência.', 'eau_lit'),
        passo(5, 'tansulosina', 'Tansulosina só com cálculo de 5 a 10 mm no ureter distal, visto em imagem.', 'Tansulosina: só com imagem', 'Dose na receita para casa. Engolir inteira. Pode baixar a pressão ao levantar. Uso fora da bula.', 'Relaxa o final do ureter. Em pedra menor, ela sai sozinha.', 'eau_lit')),
      seNaoResponder: [rever('Dor que não cede: reveja aorta, testículo, apêndice e gravidez. Depois, urologia.', 'Pedra que resiste à analgesia pode precisar de desobstrução.')],
      evitar: [evitar('Hidratar em excesso para "empurrar a pedra".', 'Mais urina contra o bloqueio só aumenta a dor. Hidrate se está seco. (raciocínio; fonte não confirmada)', 'eau_lit'), evitar('Chamar de pedra a primeira cólica depois dos 60 sem ver a aorta.', 'Aneurisma roto dói igual.', 'nice156')],
      criteriosAlta: ALTA.concat(['Sem febre', 'Urinando', 'Não tem rim único nem doença renal', 'Aorta vista, se 60 anos ou mais']),
      observacao: observar('Até a dor ceder e se manter controlada. Tempo mínimo: não confirmado.', 'A cólica vem em ondas e pode voltar logo.', 'eau_lit'), transferirSe: ['Febre', 'Rim único ou parou de urinar', 'Dor que não cede', 'Gestante'] },

    pielonefrite: { destino: 'transferencia', destinoTexto: 'Transferir: precisa de antibiótico venoso, imagem ou desobstrução.',
      passos: [].concat(
        passo(1, 'antibiotico_rim', 'Primeira dose de antibiótico EV. Urocultura antes, se não atrasar.', 'Ceftriaxona 2 g EV', function (ctx) { return 'Ceftriaxona 2 g EV em 30 min (dose do protocolo de sepse; no quadro leve, dose menor não confirmada).' + (tem(ctx, 'alergia_conhecida') ? ' Alergia grave a betalactâmico: ' + cipro(ctx) + '.' : ''); }, 'O rim precisa de remédio que chegue ao tecido. Nitrofurantoína e fosfomicina ficam só na bexiga.', 'hcuftm2026'),
        passo(2, 'acesso', 'Acesso venoso, hidratação conforme a perfusão e creatinina.', 'Acesso venoso e hidratação', null, 'Febre e vômito secam, e o rim inflamado sente.', 'hcuftm2026'),
        dipirona(3), antiemetico(4),
        passo(4, 'imagem', 'Cólica, cálculo prévio ou rim dilatado: transferir para desobstruir.', 'Rim obstruído: desobstruir', null, 'Urina parada e infectada é abscesso. Precisa de cateter ou nefrostomia.', 'eau_lit', rimInfectado)),
      seNaoResponder: [rever('Febre que persiste: procurar obstrução ou abscesso.', 'Antibiótico certo que falha costuma ter algo a drenar.')],
      evitar: [evitar('Nitrofurantoína ou fosfomicina.', 'Não alcançam nível no rim.', 'itu_br'), evitar('Liberar cólica com febre depois que a dor passou.', 'O rim continua fechado.', 'eau_lit')],
      criteriosAlta: ['Sem vômito', 'Vitais normais', 'Sem sinal de obstrução', 'Não gestante, sem doença renal nem imunossupressão', 'Recebeu a primeira dose EV e tolera remédio por boca', 'Esquema por boca definido pelo médico (dose não confirmada)', 'Retorno marcado em 48 h (regra do app)'],
      observacao: observar('Depois da primeira dose EV, até baixar a febre e aceitar remédio por boca. Tempo mínimo: não confirmado.', 'O risco é a obstrução que ainda não apareceu.', 'eau_lit'),
      transferirSe: ['Possível obstrução', 'Gestante', 'Vômito', 'Hipotensão', 'Doença renal ou imunossupressão'] },

    cistite: { destino: 'alta', destinoTexto: 'Alta com antibiótico curto por boca.',
      passos: [
        passo(1, 'confirmar', 'Confirmar: sem febre, Giordano negativo e sem corrimento.', 'Sem febre, Giordano negativo', null, 'Com um deles, não é só bexiga.', 'itu_br'),
        passo(2, 'nitrofurantoina', 'Nitrofurantoína por boca.', 'Nitrofurantoína 100 mg 6/6 h, 5 dias', 'Nitrofurantoína 100 mg a cada 6 h, por 5 dias, com alimento. Conferir a função renal no idoso.', 'Concentra na urina e poupa a flora do intestino.', 'itu_br', function (ctx) { return !homem(ctx) && !prenhe(ctx) && !tem(ctx, 'drc'); }),
        passo(2, 'fosfomicina', 'Fosfomicina em dose única: alternativa, e preferida na gestante.', 'Fosfomicina 3 g, dose única', 'Fosfomicina 3 g por boca, dose única, à noite, com a bexiga vazia.', 'Fica dias na urina. Uma tomada só ajuda quem esquece.', 'itu_br', function (ctx) { return !homem(ctx); }),
        passo(2, 'homem', 'Homem: urocultura antes, pensar em próstata e definir outro esquema.', 'Homem: urocultura; ver próstata', 'Esquema: não confirmado nesta rodada.', 'A próstata pode guardar a bactéria, e o remédio da cistite não chega lá.', 'itu_br', homem),
        passo(3, 'urocultura', 'Urocultura na gestante, no diabético, no renal e em quem repete.', 'Urocultura', null, 'Nesses, o germe pode ser outro e a falha custa mais.', 'itu_br', function (ctx) { return prenhe(ctx) || tem(ctx, 'diabetes') || tem(ctx, 'drc') || tem(ctx, 'imunossupressao'); })],
      seNaoResponder: [rever('Sem melhora em 2 a 3 dias: urocultura e rever vaginite, DIP e pedra.', 'Ardor nem sempre é bactéria.')],
      evitar: [evitar('Quinolona como primeira escolha.', 'Guarde para quando for preciso: tendão, resistência e intestino pagam a conta.', 'itu_br')],
      criteriosAlta: ['Sem febre', 'Sem dor no flanco', 'Aceita remédio por boca'], observacao: observar('Não precisa.', 'Quadro localizado na bexiga.', 'itu_br'), transferirSe: ['Febre com dor no flanco', 'Vômito', 'Retenção de urina'] },

    ectopica: cirurgica('Transferir como emergência para ginecologia com centro cirúrgico.', [].concat(
      passo(1, 'acesso', 'Dois acessos calibrosos, jejum e monitor.', 'Dois acessos calibrosos, jejum', null, 'Jovem sangra muito antes de a pressão cair.', 'ufmg_ectopica'),
      passo(2, 'hcg', 'Beta-hCG, se ainda não foi feito, sem atrasar a saída.', 'Beta-hCG sem atrasar', null, 'Confirma, mas não decide a hora de sair.', 'ufmg_ectopica', function (ctx) { return hcg(ctx) === null; }),
      transferir(3, 'Ginecologia agora: "possível ectópica".', 'Ginecologia já; transferir'), dipirona(4)),
      rever('Hipotensão: capítulo de choque, hemorrágico. Volume em etapas e sangue.', 'A trompa não para de sangrar sozinha.'),
      [evitar('Anti-inflamatório.', 'Atrapalha a plaqueta e não combina com gravidez.', 'bula_cetoprofeno'), evitar('Metotrexato aqui.', 'Contraindicado se há ruptura; a escolha é do ginecologista.', 'ufmg_ectopica')], ['Toda suspeita com sinal de sangramento', 'Teste positivo com útero vazio']),

    pre_eclampsia: cirurgica('Transferir como emergência para obstetrícia.', [].concat(
      passo(1, 'obstetricia', 'Obstetrícia agora: "gestante com possível pré-eclâmpsia ou HELLP".', 'Obstetrícia já; transferir', null, 'O tratamento definitivo é o parto, na hora que o obstetra definir.', 'obstetricia'),
      passo(2, 'suporte', 'Deitada do lado esquerdo, acesso, PA repetida em 15 min, glicemia.', 'Lado esquerdo, acesso, repetir a PA', null, 'O útero pesa sobre a veia cava. De lado, o sangue volta melhor.', 'obstetricia'),
      passo(3, 'sulfato_pa', 'Sulfato de magnésio e anti-hipertensivo: combinar com a obstetrícia antes de sair.', 'Sulfato e PA: combinar', 'Esquema e corte de pressão: não confirmados nesta rodada; seguir o protocolo da obstetrícia.', 'O sulfato previne a convulsão. O anti-hipertensivo protege o cérebro.', 'obstetricia'),
      passo(4, 'exames', 'Hemograma com plaquetas, TGO, TGP e urina, se não atrasar.', 'Plaquetas, TGO/TGP e urina', null, 'Plaqueta baixa com enzima alta é HELLP.', 'obstetricia'), dipirona(5)),
      rever('Convulsão: é eclâmpsia. Proteja a via aérea e siga o protocolo da obstetrícia.', 'O vaso do cérebro perdeu o controle.'),
      [evitar('Anti-inflamatório.', 'Agrava o rim e a pressão, e traz risco ao feto.', 'bula_cetoprofeno'), evitar('Chamar de gastrite na gestante.', 'O fígado inchado dói no mesmo lugar.', 'obstetricia')], ['Toda suspeita', 'Contração, barriga dura ou sangramento']),

    anexial: cirurgica('Transferir para ginecologia: o ovário torcido tem horas.', [].concat(
      suporte(1), passo(2, 'hcg', 'Teste de gravidez.', 'Teste de gravidez', null, 'A dor é a mesma da ectópica.', 'ufmg_ectopica', function (ctx) { return fertil(ctx) && hcg(ctx) === null; }),
      dipirona(2), aine(3, 'O ovário distendido libera prostaglandina. O anti-inflamatório ajuda, se a gravidez foi afastada.'), antiemetico(4), transferir(5, 'Ginecologia com ultrassom e cirurgia.')),
      rever('Pressão baixa ou líquido livre: cisto que sangra. Capítulo de choque.', 'A maioria dos cistos rotos para sozinha, mas alguns não.'),
      [evitar('Afastar torção porque o Doppler veio normal.', 'O ovário tem duas fontes de sangue, e a torção pode ir e voltar.', 'acog_torcao')], ['Toda suspeita de torção', 'Líquido livre']),

    dip: { destino: 'transferencia', destinoTexto: 'Transferir para antibiótico venoso, ultrassom e ginecologia.',
      passos: [].concat(
        passo(1, 'hcg', 'Teste de gravidez.', 'Teste de gravidez', null, 'Gravidez muda o remédio e o lugar do tratamento.', 'pcdt_dip', function (ctx) { return fertil(ctx) && hcg(ctx) === null; }),
        passo(2, 'ceftriaxona_im', 'Quadro leve: ceftriaxona IM aqui, mais doxiciclina e metronidazol por boca.', 'Ceftriaxona 500 mg IM',
          'Ceftriaxona 500 mg IM, dose única + doxiciclina 100 mg por boca 2 vezes ao dia por 14 dias + metronidazol 500 mg (2 comprimidos de 250 mg) por boca 2 vezes ao dia por 14 dias. Sem álcool com metronidazol. Alergia a cefalosporina: não usar.',
          'Cobre gonococo, clamídia e as bactérias sem oxigênio, que andam juntas.', 'pcdt_dip', function (ctx) { return !prenhe(ctx); }),
        dipirona(3), antiemetico(4),
        passo(4, 'parceria', 'Tratar a parceria dos últimos 2 meses e oferecer testes de IST.', 'Tratar a parceria; testes de IST', 'Parceria: ceftriaxona 500 mg IM + azitromicina 1 g por boca, dose única.', 'Sem isso, ela se reinfecta.', 'pcdt_dip')),
      seNaoResponder: [rever('Sem melhora em 72 horas: internar, rever o diagnóstico e procurar abscesso.', 'É o prazo do protocolo do Ministério da Saúde.')],
      evitar: [evitar('Doxiciclina na gestante.', 'Contraindicada.', 'pcdt_dip'), evitar('Tirar o DIU de rotina.', 'Nos casos leves não é obrigatório. Se tirar, só depois de duas doses do esquema.', 'pcdt_dip')],
      criteriosAlta: ['Teste de gravidez negativo', 'Sem vômito nem irritação peritoneal', 'Apendicite e torção afastadas', 'Consegue voltar em até 72 h'],
      observacao: observar('Até a primeira dose e o controle da dor. Reavaliação em até 72 h.', 'A melhora deve vir em 3 dias.', 'pcdt_dip'), transferirSe: ['Gestante', 'Abscesso possível', 'Vômito', 'Febre com queda do estado geral', 'Dúvida com apendicite ou ectópica'] },

    torcao_testicular: cirurgica('Transferir como emergência urológica. O relógio é o do testículo.', [].concat(
      transferir(1, 'Urologia agora. Informar a hora em que a dor começou.', 'Urologia já: hora do início da dor'),
      passo(2, 'jejum', 'Jejum e acesso.', 'Jejum e acesso venoso', null, 'Vai direto para a cirurgia.', 'eau_escroto'), dipirona(3),
      passo(4, 'distorcao', 'Transferência demorada: discutir com o urologista a distorção manual.', 'Distorção manual: com o urologista', 'Técnica e prazo: não confirmados nesta rodada.', 'Pode devolver sangue por um tempo, mas não substitui a cirurgia.', 'eau_escroto')),
      rever('A dor passou sozinha: pode ter destorcido ou ter morrido o testículo. A urologia continua.', 'Alívio não é cura aqui.'),
      [evitar('Esperar ultrassom ou exame de urina.', 'O diagnóstico é clínico, e cada hora conta.', 'eau_escroto'), evitar('Tratar jovem com dor súbita como infecção.', 'A orquiepididimite costuma crescer em dias.', 'eau_escroto')], ['Toda suspeita']),

    iam_inferior: cirurgica('Transferir para hemodinâmica.', [].concat(
      passo(1, 'derivacoes', 'Monitor, acesso, V3R e V4R.', 'Monitor, acesso, V3R e V4R', null, 'A mesma artéria irriga o ventrículo direito. Se ele infartou, nitrato derruba a pressão.', 'sbc_dor'),
      passo(2, 'aas', 'AAS mastigado. Confirme antes: sem alergia, hemofilia, úlcera ativa ou doença grave do fígado.', 'AAS 160 a 325 mg mastigado', 'AAS 160 a 325 mg mastigado.', 'Impede que o coágulo da coronária cresça.', 'sbc2015', podeAas),
      passo(2, 'aas_falta', 'Antes do AAS: afastar alergia, sangramento digestivo, úlcera ativa, hemofilia, doença grave do fígado e dor que rasga.', 'Antes do AAS: alergia? sangra? rasga?', null, 'Na úlcera que sangra e na dissecção, ele agrava. No alérgico, fecha o brônquio.', 'sbc2015', function (ctx) { return !podeAas(ctx); }),
      transferir(3, 'Combinar a reperfusão com o hospital agora.', 'Reperfusão: ligar agora')),
      rever('Pressão baixa ou pulso lento: capítulo de hipotensão, cardiogênico.', 'O nó que comanda o ritmo depende da mesma artéria.'),
      [evitar('Morfina no infarto inferior.', 'Abre as veias e reduz o sangue que chega ao ventrículo direito.', 'sbc2015'), evitar('Nitrato com PAS abaixo de 90, ventrículo direito acometido ou sildenafila nas últimas 24 h.', 'A pressão despenca: o coração direito depende do sangue que volta pelas veias.', 'sbc2015'), evitar('Anti-inflamatório.', 'Aumenta o risco cardíaco.', 'eau_lit')], ['Todo infarto']),

    cetoacidose: cirurgica('Transferir para leito com insulina em bomba e laboratório seriado.', [].concat(
      passo(1, 'volume_cad', 'Hidratação com SF 0,9%. É o primeiro remédio.', 'SF 0,9% na primeira hora', function (ctx) {
        var p = peso(ctx);
        return (p === null ? '15 a 20 mL/kg na primeira hora. Informe o peso para calcular.' : br(Math.min(15 * p, 1500), 0) + ' a ' + br(Math.min(20 * p, 1500), 0) + ' mL na primeira hora (15 a 20 mL/kg; teto do app: 1.500 mL).') + (tem(ctx, 'cardiopatia') || tem(ctx, 'drc') || idoso(ctx) ? ' Idoso, cardiopata ou renal: etapas de 250 mL com ausculta.' : '');
      }, 'Só a água já baixa a glicemia e devolve sangue ao rim.', 'sbd_cad'),
      passo(2, 'potassio', 'Potássio antes da insulina. ECG se o resultado demora.', 'Potássio antes da insulina', 'Potássio de 3,3 mEq/L ou menos: repor e adiar a insulina. Abaixo de 5,2 e urinando: cloreto de potássio 10 a 30 mEq por litro de soro, por hora, para manter entre 4 e 5. Nunca em bolus.', 'A insulina empurra o potássio para dentro da célula. Se já está baixo, o coração para.', 'sbd_cad'),
      passo(3, 'insulina', 'Insulina regular em bomba, só com o potássio na mão.', 'Insulina 0,1 U/kg/h, com bomba', function (ctx) { var p = peso(ctx); return (p === null ? '0,1 U/kg/h EV, sem bolus. Informe o peso.' : br(Math.min(0.1 * p, 15), 1) + ' U/h EV, sem bolus (0,1 U/kg/h; teto do app: 15 U/h).') + ' Glicemia entre 200 e 250: passar para SG 5% e baixar a insulina para 0,02 a 0,05 U/kg/h. Sem potássio ou sem bomba: hidratar e transferir.'; }, 'Desliga a produção de ácido.', 'sbd_cad'),
      passo(4, 'reexame', 'Reexaminar a barriga depois da hidratação.', 'Reexaminar a barriga', null, 'A dor da acidose melhora junto com ela. Se ficou, há uma doença abdominal por trás.', 'sbd_cad'), transferir(5, 'Pedir leito com vigilância.')),
      rever('Dor que não melhora com a hidratação: procure apendicite, colecistite e pancreatite.', 'Elas também disparam a cetoacidose.'),
      [evitar('Insulina antes de saber o potássio.', 'Pode causar arritmia fatal.', 'sbd_cad'), evitar('Operar ou liberar antes de tratar a acidose.', 'O exame da barriga só vale depois.', 'sbd_cad')], ['Toda suspeita']),

    colica_biliar: { destino: 'alta', destinoTexto: 'Alta com a dor controlada, ultrassom e cirurgia programada pela UBS.',
      passos: [].concat(
        aine(1, 'A vesícula contraída produz prostaglandina. O anti-inflamatório alivia e é o mais estudado nesta dor.'), dipirona(2), escopolamina(3), antiemetico(3),
        passo(4, 'reexame', 'Depois da dor, repetir o Murphy e a temperatura.', 'Repetir Murphy e temperatura', null, 'É o que separa a pedra que soltou da vesícula que inflamou.', 'tg18')),
      seNaoResponder: [rever('Dor que passa de algumas horas: já é colecistite até prova em contrário.', 'A pedra não soltou.')],
      evitar: [evitar('Antibiótico.', 'Ainda não há infecção.', 'tg18'), evitar('Fechar cólica biliar sem ECG em quem tem risco.', 'Infarto inferior também vem depois da refeição.', 'sbc_dor')],
      criteriosAlta: ALTA.concat(['Murphy negativo', 'Sem febre e sem icterícia']), observacao: observar('Até a dor passar e a barriga ficar livre no novo exame. Tempo mínimo: não confirmado.', 'Dor que volta em seguida sugere pedra ainda presa.', 'tg18'),
      transferirSe: ['Febre', 'Icterícia', 'Murphy positivo', 'Dor que não cede'] },

    inespecifica: { destino: 'alta', destinoTexto: 'Alta com novo exame da barriga em 12 a 24 horas, mesmo se melhorar.',
      passos: [].concat(
        dipirona(1), passo(2, 'reexame', 'Reexaminar a barriga depois da analgesia.', 'Reexaminar após a analgesia', null, 'Relaxado, ele mostra melhor onde dói. O remédio não apaga a defesa verdadeira.', 'aafp_dor'),
        passo(3, 'explicar', 'Dizer com clareza: "não achei gravidade, e ainda não sei a causa".', 'Explicar a dúvida e o retorno', null, 'Quem entende o motivo volta. Quem recebe um nome errado espera em casa.', 'aafp_dor'),
        passo(4, 'retorno', 'Marcar o retorno em 12 a 24 horas, de preferência aqui.', 'Retorno em 12 a 24 h', null, 'A apendicite do começo mostra o endereço nesse intervalo. Prazo: regra do app.', 'aafp_dor')),
      seNaoResponder: [rever('A dor aumentou ou se fixou: recomece pelo mapa.', 'O diagnóstico amadureceu.')],
      evitar: [evitar('Escrever "gastrite" ou "virose" sem base.', 'O rótulo encerra a busca do próximo médico.', 'aafp_dor'), evitar('Antibiótico "por garantia".', 'Atrasa e disfarça a apendicite.', 'aafp_dor')],
      criteriosAlta: ALTA.concat(['Tudo o que é essencial foi perguntado e examinado']), observacao: observar('Se mora longe ou está sozinho, observar aqui e reexaminar em poucas horas.', 'O novo exame é o tratamento.', 'aafp_dor'),
      transferirSe: ['Dor que piora ou se fixa', 'Defesa', 'Febre', 'Hipotensão'] }
  };
  // Alerta e raciocínio não são ação: sem botão "Feito".
  var SEM_ACAO = ['sem_aine', 'rever', 'aas_falta', 'afastar', 'confirmar', 'homem', 'imagem'];
  Object.keys(CONDUTAS).forEach(function (h) {
    CONDUTAS[h].passos.concat(CONDUTAS[h].seNaoResponder).forEach(function (p) { if (SEM_ACAO.indexOf(p.id) >= 0) { p.acao = false; } });
  });

  // Dias de atestado: regra do app, o médico decide. Zero = quem define é o hospital que recebe.
  function at(dias, porque) { return { dias: dias, porque: porque }; }
  var ATESTADO = {
    dispepsia: at(1, 'Dia do atendimento. Regra do app.'),
    gastroenterite: at(2, 'Tempo de hidratar e de não transmitir; quem lida com comida pode precisar de mais. Regra do app.'),
    constipacao: at(1, 'Dia do atendimento. Regra do app.'),
    cistite: at(1, 'O ardor costuma ceder em 1 a 2 dias de antibiótico. Regra do app.'),
    colica_biliar: at(1, 'A crise passa em horas. Regra do app.'),
    colica_renal: at(2, 'A cólica pode voltar nos primeiros dias. Regra do app.'),
    inespecifica: at(1, 'Cobre até o novo exame em 12 a 24 h. Regra do app.'),
    pielonefrite: at(5, 'Febre e prostração duram dias; ajustar na reavaliação. Regra do app.'),
    dip: at(3, 'Cobre até a reavaliação de 72 h. Regra do app.')
  };
  HIPOTESES.forEach(function (h) { if (!ATESTADO[h.id]) { ATESTADO[h.id] = at(0, 'Vai para o hospital: o tempo de afastamento é definido lá.'); } });

  function fonte(texto, ano, url) { return { texto: texto, ano: ano, url: url }; }
  var NC = 'não confirmado';
  var FONTES = {
    aafp_dor: fonte('AAFP. Acute Abdominal Pain in Adults (aberta pelo capítulo de exames)', 2023, 'https://www.aafp.org/pubs/afp/issues/2023/0600/acute-abdominal-pain-adults.html'),
    aafp_panc: fonte('AAFP. Acute Pancreatitis (aberta pelo capítulo de exames)', 2022, 'https://www.aafp.org/pubs/afp/issues/2022/0700/acute-pancreatitis.html'),
    aafp_diarreia: fonte('AAFP. Acute Diarrhea in Adults (aberta pelo capítulo de exames)', 2022, 'https://www.aafp.org/pubs/afp/issues/2022/0700/acute-diarrhea.html'),
    wses_apend: fonte('WSES. Diretriz de Jerusalém de apendicite aguda, lida em parte. Itens do Alvarado: PMC5602313', 2020, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7386163'),
    tg18: fonte('Critérios de Tokyo 2018 para colecistite e colangite, lidos em revisão que os reproduz (PMC10380792); original não aberto', 2018, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10380792/'),
    ccjm_panc: fonte('Cleveland Clinic Journal of Medicine 91(8):466. Hidratação na pancreatite, com o estudo WATERFALL (2022)', 2024, 'https://www.ccjm.org/content/91/8/466'),
    eau_lit: fonte('EAU. Diretriz de urolitíase, lida em parte (analgesia, tansulosina, rim obstruído com infecção)', 2026, 'https://uroweb.org/guidelines/urolithiasis/chapter/guidelines'),
    eau_escroto: fonte('EAU. Escroto agudo (página localizada, não lida nesta rodada: conteúdo a conferir)', NC, 'https://uroweb.org/guidelines/paediatric-urology/chapter/acute-scrotum'),
    itu_br: fonte('SBI, FEBRASGO, SBU e SBPC/ML. Infecção urinária na mulher (aberta pelo capítulo de documentos)', 2020, 'https://scielo.br/j/bjid/a/8b9yNJmrRfD6f3JF5hBrFjs/?lang=en'),
    pcdt_dip: fonte('Protocolo Brasileiro para Infecções Sexualmente Transmissíveis 2020: doença inflamatória pélvica. Epidemiol Serv Saude 30(esp 1)', 2021, 'https://scielosp.org/pdf/ress/2021.v30nspe1/e2020602/pt'),
    ufmg_ectopica: fonte('HC-UFMG/EBSERH. Protocolo 319: gestação ectópica (aberto no capítulo de choque)', 2022, 'https://www.gov.br/hubrasil/pt-br/hospitais-universitarios/regiao-sudeste/hc-ufmg/saude/protocolos-assistenciais-hc-ufmg-ebserh/PR_319_Gestacao_ectopica_V01.pdf'),
    acog_torcao: fonte('ACOG. Committee Opinion 783: torção anexial em adolescentes, pelo resumo', 2019, 'https://pubmed.ncbi.nlm.nih.gov/31348225/'),
    nice156: fonte('NICE NG156. Aneurisma de aorta abdominal (aberta no capítulo de choque). Ano: a confirmar', 'a confirmar', 'https://www.nice.org.uk/guidance/ng156/resources/abdominal-aortic-aneurysm-diagnosis-and-management-pdf-66141843642565'),
    wses_isq: fonte('WSES. Isquemia mesentérica aguda, diretriz atualizada (lida em parte pelo capítulo de exames)', 2022, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9580452/'),
    bologna: fonte('WSES. Diretriz de Bolonha: obstrução por aderência (lida em parte pelo capítulo de exames)', 2018, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6006983'),
    wses_hernia: fonte('Hérnia encarcerada: diretriz da WSES não aberta. Texto baseado em raciocínio clínico, a conferir', NC, ''),
    wses_div: fonte('WSES. Diverticulite aguda do cólon (localizada, não lida nesta rodada: conteúdo a conferir)', 2020, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7206757/'),
    msd_perf: fonte('Manual MSD. Perfuração aguda do trato gastrointestinal (aberto pelo capítulo de exames)', NC, 'https://www.msdmanuals.com/pt/profissional/distúrbios-gastrointestinais/abdome-agudo-e-gastroenterologia-cirúrgica/perfuração-aguda-do-trato-gastrointestinal'),
    msd_disp: fonte('Manual MSD. Dispepsia (aberto pelo capítulo de documentos)', 2026, 'https://www.msdmanuals.com/pt/profissional/gastroenterologia/sintomas-dos-dist%C3%BArbios-gastrointestinais/dispepsia'),
    acg_disp: fonte('ACG e CAG. Management of Dyspepsia (localizada, não lida: corte de 60 anos a conferir)', 2017, 'https://pubmed.ncbi.nlm.nih.gov/28631728/'),
    aga: fonte('AGA e ACG. Constipação crônica (aberta pelo capítulo de documentos)', 2023, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10542656/'),
    planoA: fonte('Manejo da diarreia, Plano A, cartaz da Secretaria de Saúde de Goiás (aberto pelo capítulo de documentos)', NC, 'https://goias.gov.br/saude/wp-content/uploads/sites/34/2013/08/cartaz-do-manejo-de-paciente-com-diarreia-aguda-fb3.pdf'),
    sbd_cad: fonte('Sociedade Brasileira de Diabetes. Diagnóstico e tratamento da cetoacidose diabética', 2023, 'https://diretriz.diabetes.org.br/diagnostico-e-tratamento-da-cetoacidose-diabetica/?pdf=10353'),
    sbc_dor: fonte('Sociedade Brasileira de Cardiologia. Diretriz de Dor Torácica na Emergência (aberta pelo capítulo de exames)', 2025, 'https://abccardiol.org/wp-content/uploads/2025/09/2025-0620_Diretriz_Dor_Toracica_2025_port.x66747.pdf'),
    sbc2015: fonte('Sociedade Brasileira de Cardiologia. V Diretriz de infarto com supra de ST (dose do AAS, conforme o capítulo de choque)', 2015, 'https://www.scielo.br/j/abc/a/VPF5J5cmYSyFFfM8Xfd7dkf/?lang=pt'),
    hcuftm2026: fonte('HC-UFTM/EBSERH. Sepse no adulto, versão 4 (doses de antibiótico por foco, conforme o capítulo de choque)', 2026, 'https://www.gov.br/hubrasil/pt-br/hospitais-universitarios/regiao-sudeste/hc-uftm/documentos/protocolos-assistenciais/prt-hc-uftm-uvs-004-manejo-clinico-gerenciado-da-sepse-e-do-choque-septico-no-paciente-adulto-versao-4.pdf'),
    obstetricia: fonte('Pré-eclâmpsia e HELLP: regra da revisão de risco do app (R1); diretriz obstétrica a conferir', NC, ''),
    revisao_doses: fonte('Revisão de doses do app, 26/12/2026, a conferir na bula', 2026, ''),
    bula_dimorf: fonte('Bula Dimorf (morfina), conforme a revisão de doses do app, 26/12/2026', NC, ''),
    choque_app: fonte('Capítulo de hipotensão ou má perfusão deste app', 2026, ''),
    bula_dipirona: fonte('Novalgina injetável, bula reproduzida em bulas.med.br', NC, 'https://www.bulas.med.br/bula/novalgina-solucao-injetavel'),
    bula_cetoprofeno: fonte('Profenid IV, bula reproduzida em drconsulta.com', NC, 'https://drconsulta.com/conteudo/profenid-iv-bula/'),
    bula_escopolamina: fonte('Buscopan injetável, bula reproduzida em drconsulta.com', NC, 'https://drconsulta.com/conteudo/buscopan-injetavel-bula/'),
    bula_ondansetrona: fonte('Cloridrato de ondansetrona, Fresenius Kabi, bula do profissional (padrão Anvisa de 08/04/2021)', 2021, 'https://fresenius-kabi.com/br/documents/2.Bula_Profissional_de_sa%C3%BAde_cl.ondansetrona.pdf')
  };

  // ---------- Destino: fonte única ----------
  var LEVES = ['dispepsia', 'gastroenterite', 'constipacao', 'cistite', 'colica_biliar', 'colica_renal', 'inespecifica'];
  // Achado que faz parte do próprio quadro e não barra a alta.
  var ESPERADO = {
    colica_renal: ['irradia_dorso', 'hematuria', 'disuria', 'giordano', 'us_rim'],
    colica_biliar: ['irradia_dorso', 'dor_ombro'],
    cistite: ['disuria', 'hematuria', 'palpacao'],   // dor suprapúbica leve é esperada; defesa continua barrando
    gastroenterite: ['febre'],
    pielonefrite: ['febre', 'disuria', 'hematuria', 'giordano', 'irradia_dorso']
  };
  // Teto de febre para a alta: regra do app.
  var TETO_FEBRE = { gastroenterite: 39, pielonefrite: 40 };
  // Cistite: via rápida, só com estas quatro manobras.
  var EXAME_CISTITE = ['estado_geral', 'palpacao', 'defesa', 'giordano'];
  var ALARMES = ['contracao', 'perda_peso','migrou', 'parou_fezes_gases', 'febre', 'ictericia', 'irradia_dorso', 'sangramento_digestivo', 'sincope', 'desproporcional', 'dor_toracica', 'dor_testicular', 'sangramento_vaginal', 'corrimento', 'hematuria', 'disuria', 'dor_ombro'];
  function visivel(x, ctx) { try { return !x.se || !!x.se(ctx); } catch (e) { return false; } }
  function nomePergunta(id) { var p = PERGUNTAS.filter(function (x) { return x.id === id; })[0]; return p ? p.texto : id; }
  function semTesteMasBaixoRisco(ctx, id) { return nao(ctx, 'atraso_menstrual') && !tem(ctx, 'diu') && !sim(ctx, 'sangramento_vaginal') && ['cistite', 'gastroenterite', 'dispepsia'].indexOf(id) >= 0; }
  function faltaParaAlta(ctx, id) {
    var f = [];
    if (idade(ctx) === null) { f.push('Idade'); }
    if (!homem(ctx) && !mulher(ctx)) { f.push('Sexo'); }
    if (!locais(ctx).length) { f.push('Local da dor'); }
    ['pas', 'fc', 'fr', 'spo2', 'tax'].forEach(function (k) { if (sv(ctx, k) === null) { f.push(k); } });
    if (sv(ctx, 'hgt') === null && (tem(ctx, 'diabetes') || tem(ctx, 'gliflozina') || sim(ctx, 'vomito'))) { f.push('hgt'); }
    PERGUNTAS.forEach(function (p) {
      if (p.essencial && visivel(p, ctx) && !parte(ctx, 'r')[p.id] && !(p.id === 'teste_gravidez' && (hcg(ctx) || semTesteMasBaixoRisco(ctx, id)))) { f.push(p.id); }
    });
    EXAME.forEach(function (x) {
      if (id === 'cistite' && EXAME_CISTITE.indexOf(x.id) < 0) { return; }
      if (x.essencial && x.sistema !== US && visivel(x, ctx) && !normal(ctx, x.id) && !alterado(ctx, x.id)) { f.push(x.id); }
    });
    if (id === 'constipacao' && anos(ctx, 60) && !normal(ctx, 'toque_retal') && !alterado(ctx, 'toque_retal')) { f.push('toque_retal'); }
    if (pedeEnzima(ctx)) { f.push('Lipase ou amilase'); }
    if (op(ctx, 'ecg_repetido', 'nao_feito') && pedeEcg2(ctx)) { f.push('Repetir o ECG'); }
    if (pedeEcg(ctx) && op(ctx, 'ecg_resultado', 'nao_feito')) { f.push('Resultado do ECG'); }
    if (fertil(ctx) && op(ctx, 'teste_gravidez', 'nao_feito') && hcg(ctx) === null && !semTesteMasBaixoRisco(ctx, id)) { f.push('Resultado do teste de gravidez'); }
    if (id !== 'cistite' && !sim(ctx, 'dor_controlada') && !nao(ctx, 'dor_controlada')) { f.push('dor_controlada'); }
    return f;
  }
  // Cortes de vitais: regra do app. FC, FR e PA usam a medida atual, porque a dor as altera; febre e exame usam o pior momento.
  function barreirasAlta(ctx, id) {
    var L = [], ok = ESPERADO[id] || [], tFebre = TETO_FEBRE[id] || 38;
    function barra(cond, t) { if (cond) { L.push(t); } }
    barra(acima(ctx, 'fc', 110), 'FC acima de 110 bpm.');
    barra(abaixo(ctx, 'fc', 50), 'FC abaixo de 50 bpm.');
    barra(acima(ctx, 'fr', 22), 'FR acima de 22 irpm.');
    barra(abaixo(ctx, 'spo2', 94), 'SpO2 abaixo de 94%.');
    barra(acima(ctx, 'pas', 179), 'PAS de 180 mmHg ou mais: medir de novo com a dor tratada.');
    barra(emAlgumMomento(ctx, function (m) { return abaixo(m, 'pas', 90); }), 'Teve PAS abaixo de 90 mmHg.');
    barra(emAlgumMomento(ctx, consciencia), 'Alteração da consciência.');
    barra(emAlgumMomento(ctx, function (m) { return acima(m, 'tax', tFebre - 0.1); }), 'Tax de ' + tFebre + ' °C ou mais.');
    barra(abaixo(ctx, 'hgt', 70), 'Glicemia abaixo de 70 mg/dL.');
    barra(hiperglicemia(ctx), 'Glicemia de 250 mg/dL ou mais.');
    barra(sim(ctx, 'raia_sangue') && !(id === 'gastroenterite' && idade(ctx) !== null && !anos(ctx, 60) && !tem(ctx, 'anticoagulante')), 'Raias de sangue nas fezes: esclarecer antes da alta.');
    EXAME.forEach(function (x) {
      if (ok.indexOf(x.id) >= 0) { return; }
      var ruim = x.id === 'mucosas' ? alterado(ctx, 'mucosas') : emAlgumMomento(ctx, function (m) { return alterado(m, x.id); });
      barra(ruim, 'Exame alterado: ' + x.alterado.soap);
    });
    ALARMES.forEach(function (k) {
      if (ok.indexOf(k) < 0) { barra(emAlgumMomento(ctx, function (m) { return sim(m, k); }), 'Resposta que ainda precisa de explicação: ' + nomePergunta(k)); }
    });
    barra(sim(ctx, 'atraso_menstrual') && hcg(ctx) !== 'negativo', 'Atraso menstrual sem teste negativo.');
    barra(op(ctx, 'tipo', 'rasgando'), 'Dor que rasga.');
    barra(op(ctx, 'inicio', 'subito') && id !== 'cistite' && !(['colica_renal', 'colica_biliar', 'gastroenterite'].indexOf(id) >= 0 && !anos(ctx, 60)), 'Início súbito ainda sem explicação.');
    barra((gestante(ctx) || hcg(ctx) === 'positivo') && id !== 'cistite' && id !== 'gastroenterite', 'Gestante com dor abdominal: avaliação obstétrica antes da alta.');
    barra(nao(ctx, 'urinando'), 'Sem urinar.');
    barra(id === 'colica_renal' && tem(ctx, 'drc'), 'Doença renal com obstrução possível: conferir a creatinina e a urina antes da alta.');
    barra(nao(ctx, 'dor_controlada'), 'Dor ainda não controlada.');
    barra(apendiceDuvida(ctx), 'Alvarado parcial de ' + alvarado(ctx).pontos + ': com os leucócitos pode mudar de faixa.');
    // Regra do app: nestes pacientes o exame inicial engana. Uma reavaliação com 2 h ou mais de intervalo libera.
    barra((idoso(ctx) || mascarado(ctx)) && id !== 'cistite' && !reavaliado(ctx), (idoso(ctx) ? '65 anos ou mais' : 'Corticoide ou imunossupressão') + ': refazer palpação e defesa, 2 h ou mais depois do primeiro exame, e registrar (prazo: regra do app).');
    return L;
  }
  function calcularDestino(ctx, id) {
    var c = id && Object.prototype.hasOwnProperty.call(CONDUTAS, id) ? CONDUTAS[id] : null, leve = LEVES.indexOf(id) >= 0;
    var faltam = faltaParaAlta(ctx, id), motivos = [], transfere = false, aberto = false;
    REDFLAGS.forEach(function (f) {
      // Pressão e pele já corrigidas, com causa definida: segura em observação, não transfere para sempre.
      if (f.id === 'rf_perfusao' && c && !f.quando(ctx) && sv(ctx, 'pas') !== null && emAlgumMomento(ctx, f.quando)) { motivos.push('Teve má perfusão, já corrigida: observar.'); aberto = true; return; }
      // Dúvida (ex.: teste de gravidez pendente) some quando é respondida; sinal grave não some.
      if (f.duvida ? f.quando(ctx) : emAlgumMomento(ctx, f.quando)) { motivos.push(f.texto); if (f.duvida) { aberto = true; } else { transfere = true; } }
    });
    var fechados = CRITERIOS.filter(function (k) { return gravidade(k.hipotese) === 'grave' && emAlgumMomento(ctx, k.quando); });
    function saida(d, texto) { return { destino: d, texto: texto, motivos: motivos, faltam: faltam }; }

    if (!c) {
      if (transfere || fechados.length) { return saida('transferencia', 'Transferir: há sinal de alarme, mesmo sem hipótese fechada. Tratar a dor e acionar já.'); }
      if (aberto) { return saida('observacao', 'Observar até responder o que ficou em aberto.'); }
      return saida('a_definir', sv(ctx, 'pas') === null ? 'Falta medir a pressão.' : 'Ainda não há hipótese principal.');
    }
    if (!leve) {
      if (id === 'pielonefrite') {
        [[rimInfectado, 'Possível rim obstruído e infectado.'], [sepse, 'Febre com sinal de má perfusão.'], [gestante, 'Gestante.'], [homem, 'Homem: investigar obstrução e próstata.'], [idoso, '65 anos ou mais.'], [mascarado, 'Corticoide ou imunossupressão.'],
          [function (m) { return tem(m, 'drc'); }, 'Doença renal.']].forEach(function (x) { if (emAlgumMomento(ctx, x[0])) { motivos.push(x[1]); if (x[0] !== homem && x[0] !== idoso) { transfere = true; } } });
        if (transfere || fechados.length) { return saida('transferencia', c.destinoTexto); }
        if (nao(ctx, 'vomito') && feito(ctx, 'antibiotico_rim')) {
          motivos = motivos.concat(barreirasAlta(ctx, id));
          if (!aberto && !motivos.length) {
            return faltam.length ? saida('a_definir', 'A alta depende dos dados que faltam.') : saida('alta', 'Alta possível: já recebeu a primeira dose EV, tolera remédio por boca e não há sinal de obstrução. Retorno marcado em 48 h.');
          }
        }
        return saida('observacao', 'Primeira dose EV aqui e observação. Transferir se vomita o remédio, se a dor não cede ou se surgir sinal de obstrução.');
      }
      if (id === 'dip') {
        [[gestante, 'Gestante.'], [peritonio, 'Irritação peritoneal.'], [function (m) { return sim(m, 'vomito'); }, 'Vômitos: não garante o remédio por boca.'], [function (m) { return alterado(m, 'us_utero'); }, 'Possível abscesso.']]
          .forEach(function (x) { if (emAlgumMomento(ctx, x[0])) { motivos.push(x[1]); transfere = true; } });
        return transfere ? saida('transferencia', c.destinoTexto) : saida('observacao', 'Primeira dose aqui, com teste de gravidez negativo. Quadro leve pode seguir por boca, com reavaliação em até 72 horas; a decisão é do médico.');
      }
      var fechou = CRITERIOS.some(function (k) { return k.hipotese === id && emAlgumMomento(ctx, k.quando); });
      if (fechou || transfere) { return saida('transferencia', c.destinoTexto); }
      if (sv(ctx, 'pas') === null) { return saida('a_definir', 'Falta medir a pressão.'); }
      return saida('observacao', 'A hipótese é possível, mas o quadro ainda não fecha. Completar o que falta, tratar a dor e reexaminar em poucas horas. Transferir se firmar ou piorar.');
    }
    if (transfere || fechados.length) {
      fechados.forEach(function (k) { motivos.push('Critério presente: ' + k.titulo + '.'); });
      return saida('transferencia', 'Há sinal de alarme que este diagnóstico não explica. Rever a hipótese e acionar a transferência.');
    }
    motivos = motivos.concat(barreirasAlta(ctx, id));
    if (aberto || motivos.length) { return saida('observacao', 'Observar: há um dado que impede a alta agora. Tratar a dor, resolver esse ponto e reexaminar.'); }
    if (faltam.length) { return saida('a_definir', 'A alta depende dos dados que faltam.'); }
    return saida('alta', c.destinoTexto);
  }
  function gravidade(id) { var h = HIPOTESES.filter(function (x) { return x.id === id; })[0]; return h ? h.gravidade : null; }

  // ---------- Montagem ----------
  // Hipótese só entra na lista se o caso permite. Critério fechado e red flag continuam valendo por conta própria.
  var CABE = {
    isquemia_mesenterica: function (ctx) { return riscoVascular(ctx) || sim(ctx, 'desproporcional'); },
    obstrucao: function (ctx) { return !(nao(ctx, 'parou_fezes_gases') && normal(ctx, 'inspecao') && !tem(ctx, 'cirurgia_abdominal') && !tem(ctx, 'hernia')); },
    hernia_encarcerada: function (ctx) { return !(normal(ctx, 'hernias') && !tem(ctx, 'hernia')); },
    pre_eclampsia: function (ctx) { return gestante(ctx); },
    cetoacidose: function (ctx) { return hiperglicemia(ctx) || tem(ctx, 'diabetes') || tem(ctx, 'gliflozina') || op(ctx, 'cetona', 'positiva'); },
    colecistite: function (ctx) { return em(ctx, ['hcd', 'epigastrio', 'difusa', 'flanco_d']) || alterado(ctx, 'murphy') || alterado(ctx, 'us_vesicula'); },
    ectopica: function (ctx) { return !homem(ctx) && idadeFertil(ctx) && hcg(ctx) !== 'negativo' && !(gestante(ctx) && ig(ctx) !== null && ig(ctx) >= 20); }
  };
  var SEXO = { ectopica: 'F', anexial: 'F', dip: 'F', pre_eclampsia: 'F', torcao_testicular: 'M' };
  HIPOTESES.forEach(function (h) { if (CABE[h.id]) { h.cabe = CABE[h.id]; } if (SEXO[h.id]) { h.sexo = SEXO[h.id]; } });
  // Insulina e potássio só depois da glicemia medida.
  CONDUTAS.cetoacidose.passos.forEach(function (p) {
    if (/insulina/i.test(p.texto) && !p.se) { p.se = function (ctx) { return hiperglicemia(ctx) || op(ctx, 'cetona', 'positiva'); }; }
  });
  // Mulher fértil com dor embaixo e sem teste: o teste vem antes de qualquer remédio.
  Object.keys(CONDUTAS).forEach(function (id) {
    if (id === 'ectopica' || id === 'pre_eclampsia') { return; }
    CONDUTAS[id].passos.unshift(passo(0, 'teste_gravidez', 'Teste de gravidez antes do anti-inflamatório.', 'Teste de gravidez agora', null, 'Ectópica começa parecendo cólica ou infecção. O teste muda o remédio e o destino.', 'ufmg_ectopica', function (ctx) { return semTeste(ctx) && baixo(ctx); }));
  });

  RR.queixas[ID] = {
    id: ID,
    sistema: 'Gastrointestinal',
    nome: 'Dor abdominal',
    visao: 'Primeiro o que não espera: aneurisma, ectópica, perfuração, isquemia do intestino, infarto inferior, torção de testículo ou ovário, cetoacidose e rim obstruído com febre. Depois o que é cirúrgico e dá tempo de organizar: apendicite, colecistite, obstrução, hérnia. O mais comum vai para casa: estômago, gastroenterite, intestino preso, cistite, cólica que passou e dor sem causa definida, com novo exame em 12 a 24 horas.',
    perguntasMax: 12,
    tempos: [],                          // a pergunta "inicio" faz esse papel
    mapa: MAPA,
    refazer: ['dor_controlada'],
    semHipotese: 'inespecifica',
    // O que trava a conclusão, na ordem. A tela mostra o botão ali mesmo.
    antesDeConcluir: function (ctx) {
      var L = [];
      if (pedeEcg(ctx) && !op(ctx, 'ecg_resultado', 'normal') && !op(ctx, 'ecg_resultado', 'isquemia')) { L.push('ecg_resultado'); }
      else if (pedeEcg2(ctx) && !op(ctx, 'ecg_repetido', 'normal') && !op(ctx, 'ecg_repetido', 'isquemia')) { L.push('ecg_repetido'); }
      if (semTeste(ctx) && baixo(ctx) && !ectopica(ctx)) { L.push('teste_gravidez'); }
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
    sintomasAtuais: ['vomito', 'diarreia', 'dor_toracica', 'desproporcional', 'dor_controlada', 'parou_fezes_gases', 'urinando', 'contracao'],
    alvarado: alvarado,
    atestado: ATESTADO,
    fontes: FONTES
  };
})();
