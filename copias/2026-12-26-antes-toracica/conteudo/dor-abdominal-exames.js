window.RR = window.RR || {}; RR.queixas = RR.queixas || {}; RR.exames = RR.exames || {}; RR.documentos = RR.documentos || {};

// Dor abdominal (adulto): exames a pedir e interpretação.
// Tudo "a conferir" até o médico aprovar. Referência do laudo local sempre vence a daqui.
// "Escolha operacional" = regra só para mostrar ou esconder o exame na tela; não é corte de diretriz.
(function () {
  'use strict';

  // ---------- Fontes ----------
  var F = {
    // Abertas para este capítulo em 26/12/2026.
    aafpDor: 'AAFP, Acute Abdominal Pain in Adults, 2023 (https://www.aafp.org/pubs/afp/issues/2023/0600/acute-abdominal-pain-adults.html)',
    wsesApend: 'WSES, diretriz de Jerusalém de apendicite aguda, 2020, lida em parte (https://pmc.ncbi.nlm.nih.gov/articles/PMC7386163)',
    apendNormal: 'Apendicite com marcadores normais, coorte holandesa SNAPSHOT, 2021 (https://www.ncbi.nlm.nih.gov/pmc/articles/PMC8195794/)',
    aafpPanc: 'AAFP, Acute Pancreatitis, 2022 (https://www.aafp.org/pubs/afp/issues/2022/0700/acute-pancreatitis.html)',
    lipase: 'Ratnam e Basnayake, amilase e lipase, Aust Prescr, 2015 (https://pmc.ncbi.nlm.nih.gov/articles/PMC4653980)',
    pancBiliar: 'Marcadores na pancreatite biliar, revisão e estudo (https://pmc.ncbi.nlm.nih.gov/articles/PMC3168389/)',
    wsesIsq: 'WSES, isquemia mesentérica aguda, 2022, lida em parte (https://pmc.ncbi.nlm.nih.gov/articles/PMC9580452/)',
    bologna: 'WSES, diretriz de Bolonha de obstrução por aderência, 2017, publicada em 2018, lida em parte (https://pmc.ncbi.nlm.nih.gov/articles/PMC6006983)',
    pneumoUs: 'Ultrassom e radiografia no pneumoperitônio, 188 pacientes, 2002, pelo resumo (https://pubmed.ncbi.nlm.nih.gov/11872063/)',
    msdPerf: 'Manual MSD, Perfuração aguda do trato gastrointestinal (https://www.msdmanuals.com/pt/profissional/distúrbios-gastrointestinais/abdome-agudo-e-gastroenterologia-cirúrgica/perfuração-aguda-do-trato-gastrointestinal)',
    tg18: 'Tokyo Guidelines 2018, colangite, pelo MDCalc; original não aberto (https://www.mdcalc.com/tokyo-guidelines-acute-cholangitis-2018)',
    msdColec: 'Manual MSD, Acute Cholecystitis (https://www.msdmanuals.com/professional/hepatic-and-biliary-disorders/gallbladder-and-bile-duct-disorders/acute-cholecystitis)',
    msdFigado: 'Manual MSD, Exames laboratoriais para fígado e vesícula biliar (https://www.msdmanuals.com/pt/profissional/dist%C3%BArbios-hep%C3%A1ticos-e-biliares/exames-para-doen%C3%A7as-hep%C3%A1ticas-e-biliares/exames-laboratoriais-para-f%C3%ADgado-e-da-ves%C3%ADcula-biliar)',
    eau: 'EAU, diretriz de urolitíase, 2026, lida em parte (https://uroweb.org/guidelines/urolithiasis/chapter/guidelines)',
    semHematuria: 'Hematúria e hidronefrose em cálculo, 393 atendimentos (https://pmc.ncbi.nlm.nih.gov/articles/PMC5468086)',
    aua: 'AAFP, resumo da diretriz AUA de micro-hematúria, 2021 (https://www.aafp.org/pubs/afp/issues/2021/1200/p655.html)',
    torcaoOv: 'ACOG, Committee Opinion 783, torção anexial em adolescentes, 2019, pelo resumo (https://pubmed.ncbi.nlm.nih.gov/31348225/)',
    cad: 'Consenso internacional de crises hiperglicêmicas em adultos, 2024, lido em parte (https://pmc.ncbi.nlm.nih.gov/articles/PMC11343900)',
    dispepsia: 'AAFP, Functional Dyspepsia, 2020 (https://www.aafp.org/pubs/afp/issues/2020/0115/p84.html)',
    diarreia: 'AAFP, Acute Diarrhea in Adults, 2022 (https://www.aafp.org/pubs/afp/issues/2022/0700/acute-diarrhea.html)',
    itu: 'AAFP, Acute Uncomplicated UTIs in Adults, 2024 (https://aafp.org/pubs/afp/issues/2024/0200/acute-uncomplicated-utis-adults.html)',
    constipa: 'AAFP, Chronic Constipation in Adults, 2022 (https://www.aafp.org/pubs/afp/issues/2022/0900/chronic-constipation-adults.html)',
    bastoes: 'Bastões acima de 10% com leucócitos normais, 13.785 adultos, pelo resumo (https://hsrc.himmelfarb.gwu.edu/gwhpubs/7802)',
    strongy: 'CDC, Clinical Overview of Strongyloides (https://www.cdc.gov/strongyloides/hcp/clinical-overview/index.html)',
    ectopica: 'ACEP, política clínica de gestação inicial, pelo ACEP Now (https://acepnow.com/article/critical-issues-initial-evaluation-management-patients-presenting-emergency-department-early-pregnancy/2)',
    sbcDor: 'SBC, Diretriz Brasileira de Dor Torácica na Emergência, 2025 (https://abccardiol.org/wp-content/uploads/2025/09/2025-0620_Diretriz_Dor_Toracica_2025_port.x66747.pdf)',
    mcc: 'Medical Council of Canada, valores de referência, página sem ano (https://mcc.ca/?p=10228)',
    bioq: 'Arruda e Assis, HU Revista, 2022 (https://docs.bvsalud.org/biblioref/2022/08/1381715/37592-manuscrito-diagramado-162743-1-10-20220811.pdf)',
    nbme: 'NBME, Laboratory Reference Values, 2024 (https://nbme.org/sites/default/files/2024-12/Laboratory_Reference_Values.pdf)',
    critico: 'HC-UFTM, POP Exames com Resultados Críticos, versão 4, 2026, adaptado do PNCQ 2019 (https://www.gov.br/hubrasil/pt-br/hospitais-universitarios/regiao-sudeste/hc-uftm/documentos/procedimentos-e-rotinas-operacionais-padrao/pops/POP.HCUFTMUACAP.005ComunicacaodeExamescomResultadosCriticosversao4.pdf)',

    // Já verificadas nos capítulos de choque e de reação alérgica.
    hcgNeg: 'Sheele et al., ectópica rota com teste de urina negativo, Case Rep Emerg Med, 2016 (https://pmc.ncbi.nlm.nih.gov/articles/PMC5030406)',
    aaa: 'Ultrassom à beira do leito no aneurisma de aorta abdominal, metanálise, J Clin Ultrasound, 2024 (https://pmc.ncbi.nlm.nih.gov/articles/PMC11821468)',
    transfusao: 'HC-UFMG, PR 307, Transfusão em situações de emergência, 2022 (https://www.gov.br/hubrasil/pt-br/hospitais-universitarios/regiao-sudeste/hc-ufmg/saude/protocolos-assistenciais-hc-ufmg-ebserh/PR_307_Transfusao_hemocomponentes_situacoes_emergencia_V01.pdf)',
    trauma: 'Diretriz europeia de sangramento no trauma, 6ª edição, Crit Care, 2023 (https://pmc.ncbi.nlm.nih.gov/articles/PMC9977110/)',
    ureiaHda: 'Relação BUN/creatinina na hemorragia digestiva, Arch Acad Emerg Med, 2019 (https://pmc.ncbi.nlm.nih.gov/articles/PMC6637801/)',
    adrenal: 'Society for Endocrinology, crise adrenal em adultos, 2016 (https://pmc.ncbi.nlm.nih.gov/articles/PMC5314805)',
    figado: 'Hepatite hipóxica em UTI, 2016 (https://pmc.ncbi.nlm.nih.gov/articles/PMC4938842)',
    piuria: 'Advani et al., Clin Infect Dis, 2024 (https://pmc.ncbi.nlm.nih.gov/articles/PMC11426257)',
    rim: 'Definição e diagnóstico de lesão renal aguda, J Clin Med, 2018 (https://pmc.ncbi.nlm.nih.gov/articles/PMC6211018)',
    pcdtSca: 'Ministério da Saúde, PCDT Síndromes Coronarianas Agudas (https://www.gov.br/saude/pt-br/assuntos/pcdt/arquivos/2020/pcdt_sindromescoronarianasagudas.pdf)',
    sbd: 'Sociedade Brasileira de Diabetes, Orientações sobre hipoglicemia, 2023 (https://diabetes.org.br/wp-content/uploads/2023/09/Orientacoes_Hipoglicemia_SBD.pdf)',
    hemograma: 'Sá et al., Pesquisa Nacional de Saúde, Rev Bras Epidemiol, 2023 (https://www.scielo.br/j/rbepid/a/NXxrByzkKRdYHjs8dB3Zd5p/?lang=en)',
    eosPns: 'Rosenfeld et al., Pesquisa Nacional de Saúde, Rev Bras Epidemiol, 2019 (https://scielosp.org/pdf/rbepid/2019.v22suppl2/E190003.SUPL.2/pt)',
    eosCort: 'Eosinopenia por corticoide, Blood, 2020 (https://pubmed.ncbi.nlm.nih.gov/32659786/)',
    creatinina: 'Sá et al., Pesquisa Nacional de Saúde, REME, 2022 (https://periodicos.ufmg.br/index.php/reme/article/view/40192)',
    potassio: 'AAFP, Potassium Disorders, 2015 (https://www.aafp.org/pubs/afp/issues/2015/0915/p487.pdf)',
    leuco: 'AAFP, Evaluation of Patients with Leukocytosis, 2015 (https://www.aafp.org/pubs/afp/issues/2015/1201/p1004.html)',
    hemolise: 'Interferência da hemólise, EJIFCC, 2020 (https://pmc.ncbi.nlm.nih.gov/articles/PMC7109502)',
    gestacao: 'Manual MSD, Physiology of Pregnancy (https://www.msdmanuals.com/professional/gynecology-and-obstetrics/approach-to-the-pregnant-woman-and-prenatal-care/physiology-of-pregnancy)',
    pseudoNa: 'Pseudohyponatremia, J Clin Med, 2023 (https://pmc.ncbi.nlm.nih.gov/articles/PMC10299669)',
    pseudoPlaq: 'Pseudothrombocytopenia, J Clin Med, 2021 (https://pmc.ncbi.nlm.nih.gov/articles/PMC7915523)',
    pcr: 'StatPearls, C-Reactive Protein (https://www.ncbi.nlm.nih.gov/books/NBK441843/)'
  };
  // Trecho sem fonte aberta: dito como tal.
  var RAC = 'Parte deste texto é raciocínio clínico, não confirmado em fonte aberta';
  function fontes() { return Array.prototype.slice.call(arguments).join(' | '); }

  // ---------- Leitura segura do atendimento ----------
  // Campo vazio nunca vira "não" nem "normal".
  function parte(ctx, nome) { return (ctx && ctx[nome]) || {}; }
  function num(v) { return typeof v === 'number' && isFinite(v) ? v : null; }
  function tem(ctx, id) { return parte(ctx, 'c')[id] === true; }
  function nao(ctx, id) { return parte(ctx, 'r')[id] === 'nao'; }
  function normal(ctx, id) { return parte(ctx, 'e')[id] === 'normal'; }
  function sv(ctx, id) { return num(parte(ctx, 'sv')[id]); }
  function idade(ctx) { return num(parte(ctx, 'pac').idade); }
  function sexo(ctx) { return parte(ctx, 'pac').sexo || null; }
  function gestante(ctx) { return parte(ctx, 'pac').gestante === true; }
  function anos(ctx, n) { var i = idade(ctx); return i !== null && i >= n; }
  function dorEm(ctx, ids) {
    var l = ctx && Array.isArray(ctx.local) ? ctx.local : [];
    return ids.some(function (id) { return l.indexOf(id) >= 0; });
  }

  // Avaliação atual e as anteriores: quem melhorou não deixa de ter tido o sinal.
  function momentos(ctx) {
    var antes = ctx && Array.isArray(ctx.medidas) ? ctx.medidas : [];
    return [ctx || {}].concat(antes.filter(function (m) { return !!m; }));
  }
  function emAlgum(ctx, teste) { return momentos(ctx).some(teste); }
  function resposta(ctx, id, valor) {
    return emAlgum(ctx, function (m) { return parte(m, 'r')[id] === valor; });
  }
  function simEm(ctx, ids) { return ids.some(function (id) { return resposta(ctx, id, 'sim'); }); }
  function alteradoEm(ctx, ids) {
    return emAlgum(ctx, function (m) {
      return ids.some(function (id) { return parte(m, 'e')[id] === 'alterado'; });
    });
  }
  function vitalEm(ctx, id, teste) {
    return emAlgum(ctx, function (m) { var v = sv(m, id); return v !== null && teste(v); });
  }

  // ---------- Suspeitas: só decidem o que aparece na tela (escolha operacional) ----------
  // Mesmo critério de pressão do capítulo de choque: PAS < 90 ou PAM < 65.
  function hipotenso(ctx) {
    return emAlgum(ctx, function (m) {
      var s = sv(m, 'pas'), d = sv(m, 'pad');
      return s !== null && (s < 90 || (d !== null && (s + 2 * d) / 3 < 65));
    });
  }
  function grave(ctx) {
    return hipotenso(ctx) || alteradoEm(ctx, ['estado_geral', 'perfusao']) || simEm(ctx, ['sincope']) ||
      vitalEm(ctx, 'glasgow', function (g) { return g < 15; }) || vitalEm(ctx, 'fc', function (f) { return f > 120; });
  }
  function febre(ctx) { return simEm(ctx, ['febre']) || vitalEm(ctx, 'tax', function (t) { return t >= 38 || t < 36; }); }
  function peritonite(ctx) { return alteradoEm(ctx, ['defesa', 'blumberg']); }
  function subita(ctx) { return resposta(ctx, 'inicio', 'subito'); }
  function apendice(ctx) {
    return dorEm(ctx, ['fid']) || simEm(ctx, ['migrou']) || alteradoEm(ctx, ['rovsing', 'psoas', 'obturador', 'us_apendice']);
  }
  function biliar(ctx) {
    return dorEm(ctx, ['hcd']) || simEm(ctx, ['ictericia', 'gordura']) || alteradoEm(ctx, ['murphy', 'us_vesicula']) ||
      (tem(ctx, 'litiase_biliar') && dorEm(ctx, ['epigastrio', 'difusa']));
  }
  function pancreas(ctx) {
    return simEm(ctx, ['irradia_dorso']) || (dorEm(ctx, ['epigastrio', 'hce', 'periumbilical', 'difusa']) &&
      (simEm(ctx, ['ictericia']) || tem(ctx, 'alcool') || tem(ctx, 'litiase_biliar') ||
        (simEm(ctx, ['vomito']) && !simEm(ctx, ['diarreia']))));
  }
  function rimUrina(ctx) {
    return dorEm(ctx, ['flanco_d', 'flanco_e']) || simEm(ctx, ['disuria', 'hematuria']) ||
      alteradoEm(ctx, ['giordano', 'us_rim']) || tem(ctx, 'litiase_renal');
  }
  function obstrucao(ctx) {
    return simEm(ctx, ['parou_fezes_gases']) || alteradoEm(ctx, ['hernias']) ||
      (simEm(ctx, ['vomito']) && !simEm(ctx, ['diarreia']) && (tem(ctx, 'cirurgia_abdominal') || tem(ctx, 'hernia')));
  }
  function perfuracao(ctx) {
    return peritonite(ctx) || (subita(ctx) && (dorEm(ctx, ['epigastrio', 'difusa']) || tem(ctx, 'ulcera_previa') ||
      tem(ctx, 'aine_cronico') || tem(ctx, 'corticoide_cronico')));
  }
  function isquemia(ctx) {
    return (tem(ctx, 'fibrilacao_atrial') && (subita(ctx) || simEm(ctx, ['vomito', 'diarreia', 'sangramento_digestivo']) ||
      dorEm(ctx, ['epigastrio', 'periumbilical', 'difusa']))) || (subita(ctx) && (anos(ctx, 60) || tem(ctx, 'cardiopatia')));
  }
  // 50 anos: mesma regra do app usada no capítulo de choque.
  function aneurisma(ctx) {
    return alteradoEm(ctx, ['massa_pulsatil', 'us_aorta']) || (anos(ctx, 50) &&
      (simEm(ctx, ['irradia_dorso', 'sincope']) || dorEm(ctx, ['flanco_d', 'flanco_e']) || subita(ctx) || grave(ctx)));
  }
  function pelve(ctx) {
    return sexo(ctx) !== 'M' && (simEm(ctx, ['atraso_menstrual', 'corrimento', 'sangramento_vaginal']) || alteradoEm(ctx, ['us_utero']) ||
      (sexo(ctx) === 'F' && (tem(ctx, 'diu') || dorEm(ctx, ['hipogastrio', 'fid', 'fie']))));
  }
  function testiculo(ctx) { return simEm(ctx, ['dor_testicular']) || alteradoEm(ctx, ['testiculos']); }
  // Até 55 anos: escolha operacional.
  function podeGestar(ctx) {
    var i = idade(ctx);
    if (sexo(ctx) === 'M' || gestante(ctx)) { return false; }
    if (simEm(ctx, ['atraso_menstrual'])) { return true; }
    return sexo(ctx) === 'F' && (i === null || i <= 55);
  }
  function dorAlta(ctx) { return dorEm(ctx, ['epigastrio', 'hce', 'hcd']); }
  function riscoCoracao(ctx) { return anos(ctx, 40) || tem(ctx, 'diabetes') || tem(ctx, 'cardiopatia'); }
  function ecgAgora(ctx) {
    return simEm(ctx, ['dor_toracica', 'sincope']) || grave(ctx) || vitalEm(ctx, 'fc', function (f) { return f < 50; }) ||
      alteradoEm(ctx, ['ausculta_cardiaca']) || isquemia(ctx) ||
      (dorEm(ctx, ['epigastrio']) && (riscoCoracao(ctx) || idade(ctx) === null));
  }

  function alarme(ctx) {
    return grave(ctx) || febre(ctx) || peritonite(ctx) || subita(ctx) || testiculo(ctx) || obstrucao(ctx) || gestante(ctx) ||
      resposta(ctx, 'tipo', 'rasgando') || isquemia(ctx) ||
      simEm(ctx, ['migrou', 'ictericia', 'irradia_dorso', 'atraso_menstrual', 'sangramento_vaginal', 'sangramento_digestivo', 'dor_toracica']) ||
      alteradoEm(ctx, ['rovsing', 'psoas', 'obturador', 'murphy', 'giordano', 'massa_pulsatil', 'toque_retal', 'mucosas',
        'us_vesicula', 'us_rim', 'us_apendice', 'us_aorta', 'us_liquido_livre', 'us_utero']);
  }
  // Só chama de simples com "não" e "normal" explícitos. 65 anos e imunossupressão: o abdome engana, ficam fora.
  function semAlarme(ctx) {
    var t = sv(ctx, 'tax'), i = idade(ctx);
    return !alarme(ctx) && normal(ctx, 'defesa') && (nao(ctx, 'febre') || (t !== null && t < 37.8)) &&
      i !== null && i < 65 && !tem(ctx, 'imunossupressao') && !tem(ctx, 'corticoide_cronico');
  }
  function dispepsiaSimples(ctx) {
    return semAlarme(ctx) && dorEm(ctx, ['epigastrio']) && !dorEm(ctx, ['fid', 'hcd']) && nao(ctx, 'sangramento_digestivo') &&
      !simEm(ctx, ['vomito', 'diarreia', 'gordura']) && !tem(ctx, 'alcool') && !tem(ctx, 'litiase_biliar') &&
      (resposta(ctx, 'tipo', 'queimacao') || simEm(ctx, ['episodio_previo']));
  }
  function gastroSimples(ctx) {
    return semAlarme(ctx) && simEm(ctx, ['diarreia']) && nao(ctx, 'sangramento_digestivo') && !dorEm(ctx, ['fid']) &&
      !tem(ctx, 'drc') && !tem(ctx, 'diabetes');
  }
  function constipacaoSimples(ctx) {
    return semAlarme(ctx) && simEm(ctx, ['melhora_evacuar']) && nao(ctx, 'parou_fezes_gases') && nao(ctx, 'vomito') &&
      !simEm(ctx, ['diarreia', 'sangramento_digestivo']) && !dorEm(ctx, ['fid']);
  }
  function cistiteSimples(ctx) {
    return semAlarme(ctx) && sexo(ctx) === 'F' && simEm(ctx, ['disuria']) && nao(ctx, 'corrimento') && normal(ctx, 'giordano') &&
      !dorEm(ctx, ['flanco_d', 'flanco_e', 'fid']) && !tem(ctx, 'diabetes') && !tem(ctx, 'drc') && !tem(ctx, 'litiase_renal') &&
      !simEm(ctx, ['vomito']);
  }
  function simples(ctx) {
    return dispepsiaSimples(ctx) || gastroSimples(ctx) || constipacaoSimples(ctx) || cistiteSimples(ctx);
  }
  function sangue(ctx) {
    return !simples(ctx) && (alarme(ctx) || apendice(ctx) || pancreas(ctx) || dorEm(ctx, ['hcd', 'fie']) || alteradoEm(ctx, ['palpacao']));
  }
  function rxAbdome(ctx) { return !gestante(ctx) && (perfuracao(ctx) || obstrucao(ctx)); }

  // Sexo não informado: usa o trecho comum às duas faixas.
  function porSexo(homem, mulher) {
    return function (ctx) {
      var s = sexo(ctx);
      if (s === 'M') { return { min: homem[0], max: homem[1] }; }
      if (s === 'F') { return { min: mulher[0], max: mulher[1] }; }
      return { min: Math.max(homem[0], mulher[0]), max: Math.min(homem[1], mulher[1]) };
    };
  }
  function fixa(min, max) { return function () { return { min: min, max: max }; }; }

  var pedir = [
    // ---------- À beira do leito ----------
    {
      id: 'beta_hcg', nome: 'Beta-hCG (urina ou sangue)', prioridade: 'pedir',
      se: podeGestar,
      motivo: 'A ectópica cresce na tuba, que estica, dói e pode romper antes de a mulher saber que está grávida. O teste também define se podemos usar radiografia e quais remédios evitar.',
      muda: 'Positivo com dor: ectópica até localizar a gestação no útero, então precisa de ultrassom pélvico. Com líquido livre, desmaio ou hipotensão: tipagem, acesso e transferência imediata para cirurgia.',
      seNormal: 'Quase sempre afasta gestação, mas há relato de ectópica rota com teste de urina negativo. Continua podendo ser torção de ovário, cisto roto, doença inflamatória pélvica ou apendicite.',
      quando: 'Na chegada, em toda mulher antes da menopausa com dor abdominal, mesmo usando contraceptivo. Fazer antes da radiografia. O valor do hCG não dispensa o ultrassom.',
      semRecurso: 'Data da última menstruação e ultrassom convexo procurando líquido na pelve e entre fígado e rim. Sem teste e com atraso, desmaio ou líquido livre: transferir como ectópica.',
      fonte: fontes(F.aafpDor, F.ectopica, F.hcgNeg, RAC)
    },
    {
      id: 'ecg', nome: 'ECG de 12 derivações', prioridade: 'pedir',
      se: ecgAgora,
      motivo: 'A parede inferior do coração encosta no diafragma, e a dor do infarto pode ser sentida na boca do estômago. No diabético e no idoso, pode vir só com náusea, suor ou fraqueza.',
      muda: 'Supra de ST: conduzir como infarto e transferir para reperfusão. Supra inferior: fazer V3R e V4R antes de qualquer nitrato. Fibrilação atrial com dor forte e abdome quase inocente: pensar em êmbolo na artéria mesentérica.',
      seNormal: 'Um ECG só não afasta infarto: segundo a SBC, detecta menos da metade. Se a dor continuar, repetir.',
      quando: 'Em até 10 minutos da chegada. Com dor persistente, repetir a cada 10 a 20 minutos.',
      semRecurso: 'O monitor mostra o ritmo, mas não avalia ST com segurança. Dor epigástrica com suor, dispneia ou risco cardíaco e sem ECG: transferir.',
      fonte: fontes(F.sbcDor, F.wsesIsq, RAC, 'Corte de 40 anos: escolha operacional')
    },
    {
      id: 'ecg_jovem', nome: 'ECG no adulto jovem com dor epigástrica', prioridade: 'considerar',
      se: function (ctx) { return !ecgAgora(ctx) && dorEm(ctx, ['epigastrio']); },
      motivo: 'A SBC inclui no protocolo de dor torácica qualquer dor entre o umbigo e a mandíbula, sem limite de idade. Abaixo de 40 anos e sem risco o infarto é raro, mas o exame é rápido e barato.',
      muda: 'Alteração isquêmica muda o caso de estômago para coração.',
      seNormal: 'Em jovem sem risco e com história de queimação, tranquiliza. Se a dor persistir ou surgir suor ou dispneia, repetir.',
      quando: 'Se houver cocaína, tabagismo forte, história familiar precoce, suor, dispneia ou dor que não combina com estômago.',
      semRecurso: 'Sem risco nem sintoma associado, seguir com história e exame físico.',
      fonte: fontes(F.sbcDor, RAC)
    },
    {
      id: 'glicemia_capilar', nome: 'Glicemia capilar', prioridade: 'pedir',
      se: function (ctx) { return sv(ctx, 'hgt') === null && (tem(ctx, 'diabetes') || grave(ctx) || (simEm(ctx, ['vomito']) && !gastroSimples(ctx))); },
      motivo: 'A cetoacidose dá dor abdominal e vômito em mais da metade dos casos e imita abdome cirúrgico. Um furo no dedo evita operar o doente errado.',
      muda: 'A partir de 200 mg/dL com vômito, desidratação ou respiração funda: procurar cetona na urina e tratar como cetoacidose. Abaixo de 70 mg/dL: corrigir.',
      seNormal: 'Não afasta cetoacidose em quem usa inibidor de SGLT2 (dapagliflozina, empagliflozina): cerca de 10% dos casos vêm com glicose abaixo de 200. Nesse paciente, pedir cetona.',
      quando: 'Junto com os sinais vitais. Repetir durante o tratamento.',
      semRecurso: 'Fita de urina com glicose e cetona, hálito e respiração funda com pulmão limpo. Se a dor não passar com hidratação e correção, procurar outra causa.',
      fonte: fontes(F.cad, F.sbd, RAC)
    },
    {
      id: 'aorta_abdominal', nome: 'Ultrassom de aorta abdominal à beira do leito', prioridade: 'pedir',
      se: aneurisma,
      motivo: 'O aneurisma que rompe sangra atrás do peritônio e dói no flanco ou nas costas, igual a uma cólica renal. O convexo mede a aorta em poucos minutos.',
      muda: 'Aorta acima de 3 cm com dor, desmaio ou hipotensão: aneurisma roto até prova em contrário. Acionar cirurgia vascular e transferir sem esperar tomografia.',
      seNormal: 'Aorta vista inteira e de calibre normal torna aneurisma muito improvável (sensibilidade de cerca de 98% com operador treinado). Se o gás escondeu um trecho, o exame é inconclusivo.',
      quando: 'Antes de chamar de cólica renal um primeiro episódio a partir dos 50 anos.',
      semRecurso: 'Palpar acima do umbigo e comparar os pulsos femorais; palpação normal não afasta. Idoso com dor súbita e hipotensão: transferir pela suspeita.',
      fonte: fontes(F.aaa, RAC)
    },
    {
      id: 'us_abdome', nome: 'Ultrassom de abdome dirigido (vesícula, rins, apêndice, pelve, líquido livre)', prioridade: 'pedir',
      se: function (ctx) { return !simples(ctx) && (biliar(ctx) || rimUrina(ctx) || apendice(ctx) || pelve(ctx) || grave(ctx) || gestante(ctx)); },
      motivo: 'Vá com uma pergunta por vez: cálculo e parede grossa na vesícula, rim dilatado, apêndice que não comprime, líquido onde não deveria haver. É a melhor imagem inicial em dor no hipocôndrio direito e na pelve feminina.',
      muda: 'Cálculo com Murphy no ultrassom, parede espessa ou líquido em volta: colecistite, transferir. Rim dilatado com febre: via urinária obstruída e infectada, transferir com urgência. Líquido livre com teste de gravidez positivo: ectópica rota.',
      seNormal: 'Apêndice não visto não é apêndice normal. O ultrassom acha menos da metade dos cálculos de ureter e pode não ver cálculo no colédoco. Fluxo presente no Doppler não afasta torção de ovário.',
      quando: 'Depois da analgesia, que não deve esperar imagem. Repetir em horas se a dor mudar.',
      semRecurso: 'Murphy clínico, percussão lombar e reexame em 12 a 24 horas (regra do app). Dor que localiza, defesa ou febre: transferir sem imagem.',
      fonte: fontes(F.aafpDor, F.msdColec, F.eau, F.wsesApend, F.torcaoOv, F.aafpPanc, RAC)
    },

    // ---------- Sangue ----------
    {
      id: 'hemograma', nome: 'Hemograma com plaquetas', prioridade: 'pedir',
      se: sangue,
      motivo: 'Mostra se há inflamação e se há sangue faltando. Ele soma pontos na suspeita, não decide sozinho.',
      muda: 'Leucócitos altos ou bastões aumentados com dor localizada: reforça apendicite, colecistite ou diverticulite e antecipa a transferência. Hemoglobina baixa: procurar sangramento digestivo, ectópica ou aneurisma.',
      seNormal: 'Não afasta apendicite, isquemia inicial nem sangramento recente. Leucócitos e PCR normais juntos diminuem a chance de apendicite, mas o exame físico repetido vale mais.',
      quando: 'Na chegada, se houver dor localizada, defesa, febre ou sinal de alarme. Repetir em 6 a 12 horas só se a dúvida continuar (intervalo: escolha operacional).',
      semRecurso: 'Repetir o exame do abdome, de preferência pelo mesmo médico. Dor que migra e localiza vale como critério para transferir.',
      fonte: fontes(F.aafpDor, F.apendNormal, F.wsesApend, F.trauma, RAC)
    },
    {
      id: 'pcr', nome: 'PCR', prioridade: 'considerar',
      se: sangue,
      motivo: 'O fígado leva horas para produzir PCR depois que a inflamação começa. Por isso ela ajuda mais na dor de um dia do que na dor de três horas.',
      muda: 'Alta com dor localizada reforça causa inflamatória. Na obstrução, acima de 75 mg/L com leucócitos acima de 10.000 levanta suspeita de peritonite, com precisão limitada.',
      seNormal: 'Nas primeiras horas não afasta nada. Com mais de um dia de dor, leucócitos normais e abdome tranquilo, apoia observar e reexaminar.',
      quando: 'Junto com o hemograma. Repetir só se for observar o paciente e o resultado puder mudar o destino.',
      semRecurso: 'Não faz falta: tempo de dor, temperatura e reexame respondem.',
      fonte: fontes(F.aafpDor, F.bologna, F.apendNormal, F.pcr, RAC)
    },
    {
      id: 'lipase', nome: 'Lipase (ou amilase, se for a única disponível)', prioridade: 'pedir',
      se: function (ctx) { return !simples(ctx) && pancreas(ctx); },
      motivo: 'O pâncreas inflamado solta as duas enzimas no sangue. A lipase vale mais: fica alta por 8 a 14 dias, enquanto a amilase cai em cerca de um dia, e falha menos no alcoólatra e no triglicerídeo alto.',
      muda: 'Acima de 3 vezes o limite do laudo com dor típica já fecha pancreatite, sem tomografia. Transferir, hidratar e procurar cálculo no ultrassom. O número não mede gravidade.',
      seNormal: 'Torna pancreatite improvável, mas não impossível. Amilase normal afasta menos, sobretudo com mais de 24 horas de dor. Voltar a pensar em úlcera, vesícula, coração e aorta.',
      quando: 'Uma vez, na chegada. Não repetir para acompanhar. Não pedir as duas: se há lipase, a amilase não acrescenta.',
      semRecurso: 'Dor epigástrica forte e contínua que vai para as costas, com vômito, em quem tem cálculo ou bebe: tratar como pancreatite e transferir.',
      fonte: fontes(F.aafpPanc, F.lipase, F.aafpDor, RAC)
    },
    {
      id: 'bilirrubinas', nome: 'Bilirrubina total e frações', prioridade: 'pedir',
      se: function (ctx) { return !simples(ctx) && (biliar(ctx) || pancreas(ctx)); },
      motivo: 'A direta já passou pelo fígado e só sobra no sangue se a bile não consegue descer. Ela diz se o cálculo está quieto na vesícula ou entupindo o canal.',
      muda: 'A partir de 2 mg/dL com febre: colangite, que precisa de antibiótico e drenagem. Transferir para serviço com endoscopia ou cirurgia.',
      seNormal: 'Não afasta colecistite: na vesícula inflamada a bile principal continua descendo. Também não afasta obstrução das primeiras horas.',
      quando: 'Dor em hipocôndrio direito, icterícia, urina escura ou pancreatite. Repetir se a icterícia aparecer.',
      semRecurso: 'Esclera na luz natural, urina cor de chá, fezes claras e fita de urina com bilirrubina. Icterícia com febre: transferir sem exame.',
      fonte: fontes(F.tg18, F.msdColec, F.msdFigado, RAC)
    },
    {
      id: 'figado', nome: 'TGO, TGP, fosfatase alcalina e GGT', prioridade: 'pedir',
      se: function (ctx) { return !simples(ctx) && (biliar(ctx) || pancreas(ctx)); },
      motivo: 'TGO e TGP mostram célula do fígado sofrendo; fosfatase alcalina e GGT mostram bile parada. Um cálculo passando pelo canal pode disparar as duas primeiras antes das outras.',
      muda: 'Qualquer uma acima de 1,5 vez o limite, com febre e icterícia, apoia colangite. TGP alta na pancreatite aponta cálculo como causa. TGO e TGP na casa dos milhares: hepatite, falta de sangue no fígado ou cálculo migrando.',
      seNormal: 'Combina com cólica biliar ou colecistite sem complicação. Não afasta cálculo na vesícula.',
      quando: 'Junto com a bilirrubina. A fosfatase alcalina leva 1 a 2 dias para subir após a obstrução.',
      semRecurso: 'Ultrassom medindo o colédoco, mais cor da pele, da urina e das fezes.',
      fonte: fontes(F.tg18, F.msdFigado, F.msdColec, F.pancBiliar, RAC)
    },
    {
      id: 'creatinina', nome: 'Creatinina e ureia', prioridade: 'pedir',
      se: function (ctx) { return !simples(ctx) && (sangue(ctx) || rimUrina(ctx) || alteradoEm(ctx, ['mucosas']) || tem(ctx, 'drc')); },
      motivo: 'Vômito, febre e líquido parado na alça tiram água do vaso, e o rim sente. O resultado também decide se o AINE é seguro para a dor.',
      muda: 'Alta: trocar AINE por outro analgésico, hidratar e ajustar antibiótico. Cólica renal com creatinina subindo ou rim único: transferir. Na suspeita de isquemia mesentérica ou aneurisma, creatinina alta não deve atrasar a angiotomografia.',
      seNormal: 'Não afasta obstrução de um rim só: o outro compensa.',
      quando: 'Na chegada. Repetir se a diurese cair ou o vômito continuar.',
      semRecurso: 'Diurese, mucosas e ultrassom de rim. Na dúvida, evitar AINE em idoso, doente renal ou desidratado.',
      fonte: fontes(F.eau, F.bologna, F.wsesIsq, F.rim, RAC)
    },
    {
      id: 'eletrolitos', nome: 'Sódio e potássio', prioridade: 'pedir',
      se: function (ctx) { return !simples(ctx) && (obstrucao(ctx) || grave(ctx) || alteradoEm(ctx, ['mucosas']) || tem(ctx, 'drc') || (tem(ctx, 'diabetes') && simEm(ctx, ['vomito'])) || tem(ctx, 'corticoide_cronico')); },
      motivo: 'O potássio move o músculo do intestino: baixo, a alça para e imita obstrução. Vômito e obstrução gastam potássio.',
      muda: 'Potássio baixo: repor com controle antes de cirurgia ou insulina. Na cetoacidose, abaixo de 3,5 a insulina espera. Sódio baixo com potássio alto em quem usa corticoide: crise adrenal, que também dói na barriga.',
      seNormal: 'Na cetoacidose o potássio costuma vir normal ou alto, embora falte no corpo. Vai cair com insulina.',
      quando: 'Vômito repetido, obstrução, desidratação, diabetes descompensado ou doença renal.',
      semRecurso: 'ECG para sinais de potássio alto ou baixo. Hidratar conforme perfusão e transferir se houver obstrução.',
      fonte: fontes(F.bologna, F.cad, F.adrenal, F.potassio, RAC)
    },
    {
      id: 'tipagem', nome: 'Tipagem sanguínea e prova cruzada', prioridade: 'pedir',
      se: function (ctx) {
        return simEm(ctx, ['sangramento_digestivo']) || hipotenso(ctx) || alteradoEm(ctx, ['us_liquido_livre', 'massa_pulsatil', 'us_aorta']) ||
          ((gestante(ctx) || podeGestar(ctx)) && simEm(ctx, ['atraso_menstrual', 'sangramento_vaginal', 'sincope']));
      },
      motivo: 'Ectópica rota, aneurisma e úlcera que sangra podem precisar de sangue logo. Colher antes ganha tempo no destino.',
      muda: 'Permite usar sangue do próprio tipo. Na gestante, o Rh negativo muda a conduta.',
      seNormal: 'Não se aplica: é preparo, não diagnóstico.',
      quando: 'No primeiro acesso. Risco iminente de morte não espera prova cruzada.',
      semRecurso: 'Avisar o hospital de destino que pode precisar de sangue e transferir cedo.',
      fonte: fontes(F.transfusao, RAC)
    },
    {
      id: 'troponina', nome: 'Troponina seriada', prioridade: 'considerar',
      se: function (ctx) { return simEm(ctx, ['dor_toracica']) || alteradoEm(ctx, ['ausculta_cardiaca']) || (dorEm(ctx, ['epigastrio']) && riscoCoracao(ctx) && !dispepsiaSimples(ctx)); },
      motivo: 'Entra quando a dor epigástrica pode ser do coração e o ECG não resolveu.',
      muda: 'Acima do percentil 99 do kit com quadro compatível: conduzir como infarto e transferir.',
      seNormal: 'Uma dosagem precoce normal não afasta infarto.',
      quando: 'Convencional: na chegada e entre 3 e 6 horas (SBC 2025); o PCDT do Ministério usa 9 a 12 horas do início dos sintomas. Com supra de ST, não esperar.',
      semRecurso: 'ECG seriado. Dor sem explicação abdominal em paciente de risco: transferir.',
      fonte: fontes(F.sbcDor, F.pcdtSca, RAC)
    },

    // ---------- Urina ----------
    {
      id: 'urina', nome: 'Urina tipo 1 (EAS); urocultura se pielonefrite, homem, gestante ou infecção de repetição', prioridade: 'pedir',
      se: function (ctx) { return !simples(ctx) && (rimUrina(ctx) || pelve(ctx) || gestante(ctx) || (febre(ctx) && !biliar(ctx)) || (tem(ctx, 'diabetes') && simEm(ctx, ['vomito']))); },
      motivo: 'O cálculo arranha o ureter e solta hemácias; a infecção traz leucócitos. No diabético com vômito, a cetona na fita levanta cetoacidose.',
      muda: 'Leucócitos com febre e dor lombar: pielonefrite. Sangue com cólica em flanco: apoia cálculo. Cálculo com febre: via obstruída e infectada, transferir para drenagem.',
      seNormal: 'Não afasta cálculo: 16 a 18% dos casos vêm sem hemácias. Rim obstruído pode segurar a urina infectada.',
      quando: 'Dor em flanco, sintoma urinário ou febre sem foco. Colher jato médio e registrar se está menstruada.',
      semRecurso: 'Fita de urina, percussão lombar e ultrassom do rim. Cuidado: apêndice inflamado encostado no ureter também pode alterar a urina.',
      fonte: fontes(F.aafpDor, F.semHematuria, F.eau, F.itu, F.cad, RAC)
    },

    // ---------- Imagem ----------
    {
      id: 'rx_abdome_agudo', nome: 'Radiografia de abdome agudo: tórax em pé, abdome em pé e abdome deitado', prioridade: 'pedir',
      se: rxAbdome,
      motivo: 'Em pé, o ar que escapou da víscera sobe e aparece sob o diafragma; por isso o tórax em pé é a incidência que mais importa. Na alça obstruída, o gás sobe, o líquido desce e forma níveis.',
      muda: 'Ar sob o diafragma: perfuração, jejum, antibiótico e cirurgia. Níveis com alça dilatada e sem gás no cólon: obstrução, jejum, sonda gástrica e transferência.',
      seNormal: 'Não afasta. O ar livre aparece em 50 a 75% das perfurações (78% em um estudo, contra 92% do ultrassom), e a sensibilidade para obstrução é de cerca de 70%. Na isquemia só altera quando a alça já morreu.',
      quando: 'Depois da analgesia e do acesso. Ficar em pé alguns minutos antes da foto ajuda o ar a subir. Não levar paciente instável. Mulher fértil: beta-hCG antes.',
      semRecurso: 'Não fica em pé: decúbito lateral esquerdo com raios horizontais, procurando ar ao lado do fígado. Sem radiografia: abdome em tábua ou parada de fezes e gases com vômito já indicam transferir.',
      fonte: fontes(F.msdPerf, F.bologna, F.wsesIsq, F.pneumoUs, F.aafpDor, RAC)
    },
    {
      id: 'rx_torax', nome: 'Radiografia de tórax', prioridade: 'considerar',
      // Na suspeita de perfuração ou obstrução, o tórax já está no item anterior.
      se: function (ctx) {
        return !rxAbdome(ctx) && (alteradoEm(ctx, ['ausculta_pulmonar']) || simEm(ctx, ['dor_toracica']) ||
          vitalEm(ctx, 'spo2', function (s) { return s < 94; }) || (febre(ctx) && dorAlta(ctx)));
      },
      motivo: 'A pneumonia de base irrita o diafragma, e o cérebro lê a dor como se fosse do andar de cima do abdome. Vale quando há tosse, febre ou ausculta alterada.',
      muda: 'Consolidação na base: tratar pneumonia. Ar sob o diafragma: perfuração.',
      seNormal: 'Não afasta pneumonia muito inicial, infarto nem perfuração.',
      quando: 'Dor alta com febre, dispneia ou saturação baixa. Gestante: só se mudar a conduta, com proteção.',
      semRecurso: 'Ausculta das bases e ultrassom de pulmão com o convexo.',
      fonte: fontes(F.msdPerf, RAC)
    },
    {
      id: 'tomografia', nome: 'Tomografia de abdome, só na referência', prioridade: 'considerar',
      se: function (ctx) {
        return !simples(ctx) && (peritonite(ctx) || obstrucao(ctx) || isquemia(ctx) || aneurisma(ctx) || apendice(ctx) ||
          (dorEm(ctx, ['fie']) && (febre(ctx) || anos(ctx, 50))) || (grave(ctx) && !gestante(ctx)));
      },
      motivo: 'É o exame que mais resolve dor em fossa ilíaca, diverticulite, obstrução e dor do idoso. Aqui ela não é um pedido, é um motivo de transferência.',
      muda: 'Define operar, drenar ou observar. Na suspeita de isquemia mesentérica tem de ser angiotomografia, sem contraste oral, e cada 6 horas de atraso podem dobrar a mortalidade.',
      seNormal: 'Tranquiliza muito, mas dor que piora pede reavaliação. Sem contraste venoso, não afasta isquemia.',
      quando: 'Antes de pedir, pergunte se o resultado muda o destino. Instável com causa clara vai para cirurgia, não para o tomógrafo. Gestante: ultrassom e, se disponível, ressonância.',
      semRecurso: 'Transferir pela suspeita, com defesa, dor desproporcional ao exame, parada de fezes e gases ou idoso com dor sem explicação. Dor leve, sem alarme e abaixo de 65 anos: reexaminar em 12 a 24 horas (regra do app).',
      fonte: fontes(F.aafpDor, F.wsesIsq, F.bologna, F.wsesApend, RAC)
    },

    // ---------- Não pedir ----------
    // A tela destaca nome e motivo destes itens: o essencial fica no motivo.
    {
      id: 'np_dispepsia', nome: 'Hemograma, amilase, radiografia e ultrassom na dispepsia sem alarme', prioridade: 'nao_pedir',
      se: dispepsiaSimples,
      motivo: 'Queimação no estômago, com abdome mole e sem alarme, vem da mucosa irritada, que nenhum desses exames mostra. Trate e oriente; a exceção é o ECG, quando indicado.',
      muda: 'Nada. O tratamento e a alta são os mesmos.',
      seNormal: 'Não acrescenta segurança. O que protege é orientar retorno: vômito com sangue, fezes pretas, dor forte ou contínua.',
      quando: 'Investigar se houver perda de peso, disfagia, anemia, massa ou sangramento. A partir dos 60 anos com sintoma há 1 mês ou mais: endoscopia ambulatorial. Abaixo disso: pesquisar H. pylori no posto (antígeno fecal ou teste respiratório).',
      semRecurso: 'Não faz falta. Perguntar de AINE, corticoide, ferro, metformina e bisfosfonato, que irritam o estômago.',
      fonte: fontes(F.dispepsia, 'Dispensa de exames de sangue e imagem no plantão: raciocínio clínico, não confirmada na fonte aberta')
    },
    {
      id: 'np_gastroenterite', nome: 'Hemograma, eletrólitos, exame de fezes e radiografia na gastroenterite sem alarme', prioridade: 'nao_pedir',
      se: gastroSimples,
      motivo: 'Diarreia aguda sem sangue, sem febre e com hidratação boa costuma ser viral e passa sozinha. O exame de fezes demora mais que a doença, e o hemograma não separa vírus de bactéria.',
      muda: 'Nada. A conduta é hidratar pela boca e orientar.',
      seNormal: 'Não protege contra desidratação; o que protege é beber, urinar e saber quando voltar.',
      quando: 'Creatinina e eletrólitos se houver desidratação. Exame de fezes se houver sangue, febre, dor intensa, 7 dias ou mais, imunossupressão ou surto. Dor que se fixa à direita: rever apendicite.',
      semRecurso: 'Mucosas, pulso, enchimento capilar e diurese respondem.',
      fonte: fontes(F.diarreia, RAC)
    },
    {
      id: 'np_constipacao', nome: 'Radiografia de abdome e exames de sangue na constipação sem alarme', prioridade: 'nao_pedir',
      se: constipacaoSimples,
      motivo: 'Ver fezes na radiografia é comum até em quem evacua bem, e isso pode fazer a gente parar de pensar. Eliminar gases, não vomitar e ter abdome mole já afastam a urgência na prática.',
      muda: 'Nada. Tratar e orientar.',
      seNormal: 'Não acrescenta. Radiografia com fezes não prova que a dor é da constipação.',
      quando: 'Radiografia se parar de eliminar gases, vomitar ou distender. Colonoscopia ambulatorial se houver sangue, perda de peso, anemia, mudança recente do hábito ou câncer de cólon na família.',
      semRecurso: 'Toque retal: mostra fecaloma, sangue e massa.',
      fonte: fontes(F.constipa, 'Ela fala em imagem em geral, não cita a radiografia', RAC)
    },
    {
      id: 'np_cistite', nome: 'Urina, urocultura, sangue e ultrassom na cistite simples', prioridade: 'nao_pedir',
      se: cistiteSimples,
      motivo: 'Ardência, urgência e frequência em mulher sem corrimento já bastam para o diagnóstico. O exame só atrasa o alívio.',
      muda: 'Nada. O tratamento começa pela clínica.',
      seNormal: 'Fita normal com sintoma típico não deveria tirar o tratamento.',
      quando: 'Urocultura se for recorrente, falhar o tratamento, houver bactéria resistente antes, quadro atípico, 65 anos ou mais, gestante ou homem. Febre ou dor lombar: já não é cistite simples.',
      semRecurso: 'Não faz falta. Checar febre, percussão lombar e corrimento.',
      fonte: fontes(F.itu, 'Gestante: raciocínio clínico')
    },
    {
      id: 'np_isquemia', nome: 'Esperar lactato ou D-dímero na suspeita de isquemia mesentérica', prioridade: 'nao_pedir',
      se: isquemia,
      motivo: 'A isquemia começa na mucosa e demora a chegar ao peritônio: dói muito e o abdome parece inocente. Nenhum exame de sangue confirma ou afasta com segurança, então transfira pela suspeita.',
      muda: 'Nada: a angiotomografia é indicada com ou sem eles.',
      seNormal: 'Lactato normal não afasta isquemia inicial.',
      quando: 'Se o destino tiver, colher lá sem atrasar a imagem.',
      semRecurso: 'Dor desproporcional ao exame, fibrilação atrial ou doença vascular e início súbito bastam para transferir.',
      fonte: fontes(F.wsesIsq, RAC)
    },
    {
      id: 'np_testiculo', nome: 'Exame que atrase a transferência na suspeita de torção testicular', prioridade: 'nao_pedir',
      se: testiculo,
      motivo: 'O testículo nasce perto do rim e leva seus nervos junto, por isso a torção dói na barriga. O cordão torcido corta o sangue, e cada hora conta.',
      muda: 'Nada: a suspeita clínica já leva à exploração cirúrgica.',
      seNormal: 'Urina e hemograma normais não afastam torção.',
      quando: 'Ultrassom com Doppler só se não atrasar a saída.',
      semRecurso: 'Testículo alto, horizontal, muito doloroso e sem reflexo cremastérico: transferir já.',
      fonte: RAC
    }
  ];

  // Com valor normal a tela mostra só as frases de "falseia" que contêm "normal" ou "escond":
  // ali fica o alerta do normal que engana.
  var interpretar = [
    {
      id: 'leucocitos', nome: 'Leucócitos', unidade: '/mm³', passo: 100,
      faixa: porSexo([2800, 9700], [2600, 9900]),
      alto: 'Há inflamação ou estresse. Com dor localizada e defesa, pensar em apendicite, colecistite ou diverticulite. Com dor forte e abdome quase inocente em idoso ou na fibrilação atrial, pensar em isquemia mesentérica: mais de 90% têm leucócitos altos. Vômito, dor e corticoide também elevam.',
      baixo: 'Pode ser vírus, como dengue, que também dói na barriga. Com peritonite ou febre alta é sinal ruim: a medula não acompanha o consumo.',
      falseia: 'Normal não afasta apendicite: em 1.303 adultos com o diagnóstico confirmado, 1,8% tinham leucócitos e PCR normais ao mesmo tempo. Idoso e imunossuprimido podem ter abdome grave com valor normal. Gestação e corticoide elevam sem infecção. O limite inferior desta pesquisa brasileira é mais baixo que o de muitos laudos.',
      critico: { abaixo: 1300, acima: 57000, fonte: F.critico },
      fonte: fontes(F.hemograma, F.aafpDor, F.apendNormal, F.wsesIsq, F.leuco, RAC)
    },
    {
      id: 'bastoes', nome: 'Bastões', unidade: '%', passo: 1,
      faixa: fixa(null, 5),
      alto: 'Neutrófilo jovem saindo da medula antes da hora: o corpo gasta mais do que produz. Acima de 10% com dor abdominal, procurar infecção bacteriana ou peritonite, mesmo com leucócitos totais normais.',
      baixo: 'Não se aplica.',
      falseia: 'Normal não afasta apendicite nem isquemia inicial. A contagem depende de quem lê a lâmina, e alguns laboratórios não separam bastões.',
      critico: { abaixo: null, acima: null, fonte: 'não confirmado' },
      fonte: fontes(F.nbme, F.bastoes, RAC)
    },
    {
      id: 'eosinofilos', nome: 'Eosinófilos absolutos', unidade: '/mm³', passo: 10,
      faixa: porSexo([0, 660], [0, 550]),
      alto: 'Na dor abdominal arrastada, pensar em verminose. O estrongiloides causa dor epigástrica que parece dispepsia. Isso importa antes de dar corticoide, que pode espalhar o verme. Atopia e remédios também elevam.',
      baixo: 'Estresse agudo ou corticoide. Não preocupa por si só.',
      falseia: 'Normal não afasta verminose: na forma grave do estrongiloides o eosinófilo costuma sumir. O corticoide esconde a eosinofilia em poucas horas.',
      critico: { abaixo: null, acima: null, fonte: 'não confirmado' },
      fonte: fontes(F.eosPns, F.strongy, F.eosCort, RAC)
    },
    {
      id: 'hemoglobina', nome: 'Hemoglobina', unidade: 'g/dL', passo: 0.1,
      faixa: porSexo([13.2, 16.7], [12.0, 15.1]),
      alto: 'Sangue concentrado: vômito, diarreia ou líquido preso na alça e no peritônio, como na obstrução e na pancreatite. Hidratar conforme a perfusão.',
      baixo: 'Com dor aguda, procurar sangramento: ectópica rota, aneurisma, úlcera. Fazer toque retal e olhar líquido livre. Anemia antiga com dispepsia ou mudança do hábito intestinal pede investigação de úlcera ou câncer.',
      falseia: 'Normal não afasta sangramento agudo: hemácias e plasma saem juntos, e a queda aparece horas depois. Desidratação esconde anemia. Gestação e soro diluem.',
      critico: { abaixo: 6.3, acima: 20.2, fonte: fontes(F.critico, 'É valor para avisar o médico, não gatilho de transfusão') },
      fonte: fontes(F.hemograma, F.trauma, F.gestacao, RAC)
    },
    {
      id: 'plaquetas', nome: 'Plaquetas', unidade: '/mm³', passo: 1000,
      faixa: porSexo([143000, 315000], [145000, 337000]),
      alto: 'Reação a inflamação ou falta de ferro. Não muda a conduta da dor.',
      baixo: 'Com febre e dor abdominal, pensar em dengue: dor intensa e contínua é sinal de alarme. Também sepse ou cirrose com baço que retém plaquetas. Evitar AINE e avisar o cirurgião.',
      falseia: 'O anticoagulante do tubo (EDTA) pode agrupar plaquetas e dar valor falsamente baixo: ver a lâmina ou repetir em citrato.',
      critico: { abaixo: 25000, acima: 984000, fonte: F.critico },
      fonte: fontes(F.hemograma, F.pseudoPlaq, RAC)
    },
    {
      id: 'pcr', nome: 'PCR (proteína C reativa)', unidade: 'mg/L', passo: 1,
      faixa: fixa(0, 10),
      alto: 'Há inflamação, sem dizer onde. Com dor localizada, reforça apendicite, colecistite ou diverticulite. Na obstrução, acima de 75 com leucócitos acima de 10.000 levanta suspeita de peritonite.',
      baixo: 'Valor baixo é o esperado em quem não tem inflamação.',
      falseia: 'Normal nas primeiras horas não afasta apendicite nem isquemia: o fígado ainda não teve tempo de produzir. Conferir a unidade: 1 mg/dL é igual a 10 mg/L. Obesidade, tabagismo e gestação elevam.',
      critico: { abaixo: null, acima: null, fonte: 'não confirmado' },
      fonte: fontes(F.mcc, F.pcr, F.bologna, F.aafpDor, RAC)
    },
    {
      id: 'lipase', nome: 'Lipase', unidade: 'U/L', passo: 1,
      faixa: fixa(13, 60),
      alto: 'Acima de 3 vezes o limite do seu laudo, com dor epigástrica típica, é pancreatite. Alta menor que isso é inespecífica: colecistite, isquemia intestinal, rim doente. O valor não mede gravidade: olhar perfusão, diurese e respiração.',
      baixo: 'Sem significado no plantão.',
      falseia: 'Normal torna pancreatite improvável, mas não impossível. A faixa muda muito com o kit (outra referência usa 73 a 393): usar a do laudo antes de multiplicar por 3.',
      critico: { abaixo: null, acima: 700, fonte: fontes(F.critico, 'É valor para avisar o médico; o corte diagnóstico é 3 vezes o limite do laudo') },
      fonte: fontes(F.bioq, F.mcc, F.aafpPanc, F.lipase, F.aafpDor, RAC)
    },
    {
      id: 'amilase', nome: 'Amilase', unidade: 'U/L', passo: 1,
      faixa: fixa(null, 125),
      alto: 'Acima de 3 vezes o limite com dor típica aponta pancreatite. Pouco alta engana: a isquemia mesentérica eleva em cerca de metade dos casos e pode ser confundida com pancreatite. Rim doente, obstrução, perfuração e glândula salivar também elevam.',
      baixo: 'Sem significado no plantão.',
      falseia: 'Normal não afasta pancreatite depois de 24 horas de dor, porque a amilase cai rápido. Com triglicerídeo muito alto pode vir normal em até metade dos casos. No alcoólatra pode subir menos. Se houver lipase, ela decide.',
      critico: { abaixo: null, acima: 200, fonte: fontes(F.critico, 'É valor para avisar o médico, abaixo do corte diagnóstico de 3 vezes o limite') },
      fonte: fontes(F.bioq, F.nbme, F.lipase, F.aafpPanc, F.wsesIsq, RAC)
    },
    {
      id: 'bilirrubina_total', nome: 'Bilirrubina total', unidade: 'mg/dL', passo: 0.1,
      faixa: fixa(0, 1.0),
      alto: 'Ver qual fração subiu. Direta: bile parada ou fígado doente. A partir de 2 com febre, pensar em colangite e transferir para drenagem. Na colecistite pode chegar a cerca de 4 só pela inflamação, sem cálculo no canal. Indireta: hemólise ou síndrome de Gilbert em jejum.',
      baixo: 'Sem significado no plantão.',
      falseia: 'Normal não afasta colecistite nem cálculo que acabou de descer para o canal. Hemólise e luz sobre o tubo alteram a medida. Cirrótico já tem valor alto: comparar.',
      critico: { abaixo: null, acima: 15, fonte: F.critico },
      fonte: fontes(F.bioq, F.nbme, F.tg18, F.msdColec, RAC)
    },
    {
      id: 'bilirrubina_direta', nome: 'Bilirrubina direta', unidade: 'mg/dL', passo: 0.1,
      faixa: fixa(0, 0.3),
      alto: 'O fígado processou a bile, mas ela não chegou ao intestino: cálculo no canal, tumor de pâncreas ou hepatite. Mais de metade da total sendo direta aponta para esse lado. Com dor, medir o colédoco no ultrassom; sem dor e com perda de peso, pensar em tumor.',
      baixo: 'Sem significado no plantão.',
      falseia: 'Normal no começo da dor não afasta cálculo no canal: repetir se surgir urina escura. Outro laboratório brasileiro usa até 0,2.',
      critico: { abaixo: null, acima: null, fonte: 'não confirmado para a fração direta' },
      fonte: fontes(F.nbme, F.bioq, F.msdFigado, RAC)
    },
    {
      id: 'tgo', nome: 'TGO (AST)', unidade: 'U/L', passo: 1,
      faixa: porSexo([0, 38], [0, 32]),
      alto: 'Subida rápida com dor em hipocôndrio direito pode ser cálculo passando pelo canal. Na casa dos milhares: hepatite, paracetamol em excesso ou fígado sem sangue. Isolada, sem TGP, pensar em músculo ou coração: rever o ECG.',
      baixo: 'Sem significado no plantão.',
      falseia: 'Normal não afasta cólica biliar nem colecistite. Hemólise, convulsão e injeção intramuscular elevam.',
      critico: { abaixo: null, acima: 1000, fonte: F.critico },
      fonte: fontes(F.bioq, F.msdFigado, F.msdColec, F.figado, F.hemolise, RAC)
    },
    {
      id: 'tgp', nome: 'TGP (ALT)', unidade: 'U/L', passo: 1,
      faixa: porSexo([0, 41], [0, 31]),
      alto: 'Na pancreatite, acima de 150 aponta cálculo como causa (valor preditivo de 95% em estudo citado). Com dor em hipocôndrio direito, cálculo migrando ou hepatite. Pouco alta e antiga costuma ser gordura no fígado.',
      baixo: 'Sem significado no plantão.',
      falseia: 'Normal não afasta cálculo como causa da pancreatite. Doença hepática prévia: comparar com exame antigo.',
      critico: { abaixo: null, acima: 1000, fonte: F.critico },
      fonte: fontes(F.bioq, F.pancBiliar, F.msdFigado, F.msdColec, RAC)
    },
    {
      id: 'fosfatase_alcalina', nome: 'Fosfatase alcalina', unidade: 'U/L', passo: 1,
      // Sem faixa fixa: as fontes divergem demais (65 a 300, 50 a 136 e 25 a 100 U/L). Nulo = "compare com o laudo".
      faixa: fixa(null, null),
      alto: 'Com GGT também alta, é bile parada: cálculo ou tumor no canal. Acima de 1,5 vez o limite do laudo, com febre e icterícia, apoia colangite. Com GGT normal, a origem costuma ser osso ou placenta.',
      baixo: 'Sem significado no plantão.',
      falseia: 'Normal no primeiro dia não afasta obstrução: leva 1 a 2 dias para subir. Refeição gordurosa e gestação elevam.',
      critico: { abaixo: null, acima: null, fonte: 'não confirmado' },
      fonte: fontes('Faixas divergentes, conforme o método', F.bioq, F.mcc, F.nbme, F.msdFigado, F.tg18, RAC)
    },
    {
      id: 'ggt', nome: 'GGT (gama-GT)', unidade: 'U/L', passo: 1,
      faixa: porSexo([11, 50], [7, 32]),
      alto: 'Junto com fosfatase alcalina alta, confirma que a origem é a via biliar. Sozinha diz pouco: álcool, anticonvulsivante, varfarina e gordura no fígado elevam.',
      baixo: 'Sem significado no plantão.',
      falseia: 'Normal não afasta colecistite. Não sobe com doença do osso nem com a gestação, e por isso ajuda a ler a fosfatase. Outra referência usa até 85 no homem e 55 na mulher.',
      critico: { abaixo: null, acima: null, fonte: 'não confirmado' },
      fonte: fontes(F.bioq, F.mcc, F.msdFigado, RAC)
    },
    {
      id: 'creatinina', nome: 'Creatinina', unidade: 'mg/dL', passo: 0.01,
      faixa: porSexo([0.69, 1.25], [0.53, 1.05]),
      alto: 'Falta de volume por vômito, obstrução ou pancreatite; ou urina que não sai, por cálculo em rim único ou bexiga cheia. Suspender AINE, IECA ou BRA e olhar rim e bexiga no ultrassom. Não deve atrasar angiotomografia na suspeita de isquemia.',
      baixo: 'Pouca massa muscular ou gestação. Não é problema.',
      falseia: 'Normal não afasta obstrução de um rim: o outro compensa. Também demora horas para subir. Idoso magro pode ter rim ruim com creatinina normal. Na gestação o esperado é cerca de 0,5 a 0,7.',
      critico: { abaixo: null, acima: 7.2, fonte: F.critico },
      fonte: fontes(F.creatinina, F.rim, F.wsesIsq, F.gestacao, RAC)
    },
    {
      id: 'ureia', nome: 'Ureia', unidade: 'mg/dL', passo: 1,
      faixa: fixa(10, 50),
      alto: 'Com creatinina normal: falta de água ou sangue digerido no estômago e duodeno. Em dor epigástrica com AINE, perguntar de fezes pretas e fazer toque retal. Com as duas altas: rim sofrendo.',
      baixo: 'Pouca proteína, gestação ou doença hepática avançada.',
      falseia: 'Normal não afasta hemorragia digestiva. Corticoide e dieta rica em proteína elevam. Conferir se o laudo traz ureia ou BUN: ureia é cerca de 2,14 vezes o BUN.',
      critico: { abaixo: null, acima: 214, fonte: F.critico },
      fonte: fontes(F.bioq, F.ureiaHda, F.gestacao, RAC)
    },
    {
      id: 'sodio', nome: 'Sódio', unidade: 'mEq/L', passo: 1,
      faixa: fixa(136, 146),
      alto: 'Falta de água: idoso que não bebe, diarreia ou urina em excesso por glicose alta. Corrigir devagar.',
      baixo: 'Vômito, diarreia ou diurético. Com potássio alto, dor abdominal e hipotensão em quem usa ou parou corticoide: crise adrenal, que imita abdome agudo.',
      falseia: 'Normal não afasta crise adrenal. Glicose alta dilui o sódio. Triglicerídeo muito alto, que também causa pancreatite, pode dar valor falsamente baixo em alguns aparelhos. Outro laboratório brasileiro usa 134 a 149.',
      critico: { abaixo: 121, acima: 159, fonte: F.critico },
      fonte: fontes(F.nbme, F.bioq, F.adrenal, F.pseudoNa, RAC)
    },
    {
      id: 'potassio', nome: 'Potássio', unidade: 'mEq/L', passo: 0.1,
      faixa: fixa(3.5, 5.0),
      alto: 'Fazer ECG. Rim falhando, cetoacidose, crise adrenal ou alça morta soltando potássio. IECA, BRA e espironolactona somam.',
      baixo: 'Vômito, diarreia ou obstrução. O intestino perde força e distende, o que imita ou piora a obstrução. Repor com controle. Na cetoacidose, abaixo de 3,5 a insulina espera.',
      falseia: 'Na cetoacidose, valor normal esconde falta de potássio no corpo e cai com insulina. Hemólise, garrote demorado e mão fechada com força elevam. Outro laboratório brasileiro usa 3,6 a 5,5.',
      critico: { abaixo: 2.8, acima: 6.1, fonte: fontes(F.critico, 'A AAFP 2015 indica tratamento urgente abaixo de 2,5 ou acima de 6,5, ou antes disso com sintoma, ECG alterado ou cardiopatia') },
      fonte: fontes(F.nbme, F.potassio, F.bologna, F.cad, F.hemolise, F.bioq, RAC)
    },
    {
      id: 'glicemia', nome: 'Glicemia (sem jejum)', unidade: 'mg/dL', passo: 1,
      faixa: fixa(70, 140),
      alto: 'A partir de 200 com vômito, sede e respiração funda: cetoacidose, que dói sem ter doença cirúrgica. Procurar cetona e o que a desencadeou, inclusive apendicite ou pancreatite. Pouco alta pode ser só estresse.',
      baixo: 'Tratar já abaixo de 70. Vômito com insulina ou sulfonilureia, álcool em jejum, sepse ou crise adrenal.',
      falseia: 'Normal ou pouco alta não afasta cetoacidose em quem usa inibidor de SGLT2: pedir cetona. Em jejum, a referência é 70 a 100. Mão suja de açúcar eleva a capilar.',
      critico: { abaixo: 49, acima: 476, fonte: fontes(F.critico, 'Não esperar o valor crítico para tratar: abaixo de 70 já se corrige e abaixo de 54 é ação imediata (SBD 2023)') },
      fonte: fontes(F.nbme, F.sbd, F.cad, RAC)
    },
    {
      id: 'urina_hemacias', nome: 'Urina: hemácias por campo', unidade: '/campo', passo: 1,
      // 3 ou mais por campo define micro-hematúria (AUA).
      faixa: fixa(0, 2),
      alto: 'Com dor em cólica no flanco, apoia cálculo. Sozinha não prova: infecção, menstruação e apêndice encostado no ureter também dão. A partir dos 50 anos, ver a aorta antes de fechar cólica renal. Hematúria sem dor pede investigação ambulatorial, mesmo com anticoagulante.',
      baixo: 'Não se aplica.',
      falseia: 'Normal não afasta cálculo: em 393 atendimentos com cálculo, 18% não tinham hemácias, e a falta foi mais comum com o rim dilatado. Fita positiva sem hemácias no microscópio pode ser mioglobina ou hemoglobina. Menstruação contamina. Se o laudo vier por mL, usar a referência do laudo.',
      critico: { abaixo: null, acima: null, fonte: 'não confirmado' },
      fonte: fontes(F.aua, F.semHematuria, F.aafpDor, RAC)
    },
    {
      id: 'urina_piocitos', nome: 'Urina: piócitos por campo', unidade: '/campo', passo: 1,
      // 5 ou mais por campo: corte de piúria já usado no capítulo de choque.
      faixa: fixa(0, 4),
      alto: 'Inflamação perto da via urinária. Com ardência é cistite; com febre e dor lombar, pielonefrite; com cálculo e febre, urgência. Apendicite e doença inflamatória pélvica também podem dar piócitos: não parar de pensar se a dor é em fossa ilíaca.',
      baixo: 'Não se aplica.',
      falseia: 'Normal torna infecção urinária improvável, mas rim obstruído pode esconder. Corrimento contamina a amostra. Se o laudo vier por mL, usar a referência do laudo.',
      critico: { abaixo: null, acima: null, fonte: 'não confirmado' },
      fonte: fontes(F.piuria, RAC)
    }
  ];

  RR.exames['dor-abdominal'] = { pedir: pedir, interpretar: interpretar };
})();
