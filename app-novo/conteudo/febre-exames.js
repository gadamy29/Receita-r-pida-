window.RR = window.RR || {}; RR.queixas = RR.queixas || {}; RR.exames = RR.exames || {}; RR.documentos = RR.documentos || {};

// Febre e dengue (adulto): exames a pedir e interpretação.
// Tudo "a conferir" até o médico aprovar. Referência do laudo local sempre vence a daqui.
// As suspeitas vêm do febre.js, para a tela e o exame dizerem a mesma coisa.
// Nenhum exame deste arquivo atrasa antibiótico, doxiciclina, soro ou transferência.
(function () {
  'use strict';
  var ID = 'febre';

  // ---------- Fontes ----------
  var F = {
    // Consultadas para este capítulo em 27/12/2026, por extrato.
    dengue: 'Ministério da Saúde, Dengue: diagnóstico e manejo clínico, 6ª edição, 2024 (https://portaldeboaspraticas.iff.fiocruz.br/wp-content/uploads/2024/02/dengue-manejo-clinico.pdf)',
    chik: 'Ministério da Saúde, Chikungunya: manejo clínico, 2017 (https://www.saude.mg.gov.br/wp-content/uploads/2025/01/chikungunya_manejo_clinico.pdf)',
    lepto: 'Ministério da Saúde, nota técnica 16, leptospirose, 2024 (https://www.gov.br/saude/pt-br/assuntos/noticias/2024/marco/saude-reforca-recomendacoes-de-conduta-clinica-para-a-leptospirose/nota16_2024.pdf)',
    maculosa: 'Ministério da Saúde, Guia de Vigilância em Saúde, 5ª edição, 2021, febre maculosa (https://web.arapiraca.al.gov.br/wp-content/uploads/2022/11/FebreMaculosaGuiadeVigilnciaemSade_5ed_21nov21_isbn5668683.pdf)',
    maculosa26: 'Ministério da Saúde, nota técnica 49, febre maculosa, 2026 (https://www.gov.br/saude/pt-br/centrais-de-conteudo/publicacoes/notas-tecnicas/2026/nota-tecnica-no-49-2026.pdf)',
    amarela: 'Ministério da Saúde, Manual de manejo clínico da febre amarela, 2020 (https://saude.sp.gov.br/resources/cve-centro-de-vigilancia-epidemiologica/areas-de-vigilancia/doencas-de-transmissao-por-vetores-e-zoonoses/doc/famarela/2025/2020_manual-de-manejo-clinico-da-febre-amarela.pdf)',
    malaria: 'Ministério da Saúde, Guia de tratamento da malária, 3ª edição, 2026 (https://www.gov.br/saude/pt-br/centrais-de-conteudo/publicacoes/svsa/malaria/tratamento/guia-de-tratamento-da-malaria-no-brasil-3a-edicao)',
    hanta: 'Ministério da Saúde, Guia de Vigilância em Saúde, hantavirose, ano não informado no trecho (https://web.arapiraca.al.gov.br/wp-content/uploads/2025/03/HantaviroseInformaesGuiadeVigilnciaemSadeMinistriodaSade.pdf)',
    neutro: 'Hospital Israelita Albert Einstein, Neutropenia febril, 2023 (https://medicalsuite.einstein.br/pratica-medica/Pathways/neutropenia-febril.pdf)',
    garganta: 'Hospital Israelita Albert Einstein, Faringoamigdalite em adultos, 2022 (https://medicalsuite.einstein.br/pratica-medica/Pathways/Faringoamigdalite-em-adultos.pdf)',
    ssc: 'Surviving Sepsis Campaign, 2026 (https://www.sccm.org/clinical-resources/guidelines/guidelines/surviving-sepsis-campaign-international-guidelines-for-management-of-sepsis-and-septic-shock-2026)',
    sbpt: 'SBPT, Pneumonia adquirida na comunidade, 2018 (https://pmc.ncbi.nlm.nih.gov/articles/PMC6467584)',
    longa: 'AAFP, Fever of Unknown Origin in Adults, 2022 (https://www.aafp.org/pubs/afp/issues/2022/0200/p137.html)',
    piuria: 'Advani et al., Clin Infect Dis, 2024 (https://pmc.ncbi.nlm.nih.gov/articles/PMC11426257)',
    gestacao: 'Manual MSD, Physiology of Pregnancy (https://www.msdmanuals.com/professional/gynecology-and-obstetrics/approach-to-the-pregnant-woman-and-prenatal-care/physiology-of-pregnancy)',
    critico: 'HC-UFTM, POP Exames com Resultados Críticos, versão 4, 2026, adaptado do PNCQ 2019 (https://www.gov.br/hubrasil/pt-br/hospitais-universitarios/regiao-sudeste/hc-uftm/documentos/procedimentos-e-rotinas-operacionais-padrao/pops/POP.HCUFTMUACAP.005ComunicacaodeExamescomResultadosCriticosversao4.pdf)',
    nbme: 'NBME, Laboratory Reference Values, 2024 (https://nbme.org/sites/default/files/2024-12/Laboratory_Reference_Values.pdf)',
    // Já usadas no febre.js ou verificadas nos capítulos anteriores.
    duke: 'Manual MSD, critérios de Duke de 2023 para endocardite (https://www.msdmanuals.com/professional/multimedia/table/clinical-criteria-for-infective-endocarditis-according-to-the-2023-duke-international-society-for-cardiovascular-infectious-disease)',
    sepseHc: 'HC-UFTM, Sepse no adulto, versão 4, 2026 (https://www.gov.br/hubrasil/pt-br/hospitais-universitarios/regiao-sudeste/hc-uftm/documentos/protocolos-assistenciais/prt-hc-uftm-uvs-004-manejo-clinico-gerenciado-da-sepse-e-do-choque-septico-no-paciente-adulto-versao-4.pdf)',
    hemograma: 'Sá et al., Pesquisa Nacional de Saúde, Rev Bras Epidemiol, 2023 (https://www.scielo.br/j/rbepid/a/NXxrByzkKRdYHjs8dB3Zd5p/?lang=en)',
    creatinina: 'Sá et al., Pesquisa Nacional de Saúde, REME, 2022 (https://periodicos.ufmg.br/index.php/reme/article/view/40192)',
    bioq: 'Arruda e Assis, HU Revista, 2022 (https://docs.bvsalud.org/biblioref/2022/08/1381715/37592-manuscrito-diagramado-162743-1-10-20220811.pdf)',
    hemolise: 'Interferência da hemólise, EJIFCC, 2020 (https://pmc.ncbi.nlm.nih.gov/articles/PMC7109502)',
    pseudoNa: 'Pseudohyponatremia, J Clin Med, 2023 (https://pmc.ncbi.nlm.nih.gov/articles/PMC10299669)',
    pseudoPlaq: 'Pseudothrombocytopenia, J Clin Med, 2021 (https://pmc.ncbi.nlm.nih.gov/articles/PMC7915523)'
  };
  var RAC = 'Parte deste texto é raciocínio clínico, não confirmado em fonte aberta';
  function fontes() { return Array.prototype.slice.call(arguments).join(' | '); }

  // ---------- Leitura segura: campo vazio nunca vira "não" nem "normal" ----------
  function parte(ctx, nome) { return (ctx && ctx[nome]) || {}; }
  function num(v) { return typeof v === 'number' && isFinite(v) ? v : null; }
  function tem(ctx, id) { return parte(ctx, 'c')[id] === true; }
  function temUm(ctx, ids) { return ids.some(function (id) { return tem(ctx, id); }); }
  function r(ctx, id) { return parte(ctx, 'r')[id]; }
  function sim(ctx, id) { return r(ctx, id) === 'sim'; }
  function sv(ctx, id) { return num(parte(ctx, 'sv')[id]); }
  function lab(ctx, id) { return num(parte(ctx, 'lab')[id]); }
  function semLab(ctx, ids) { return ids.some(function (id) { return lab(ctx, id) === null; }); }
  function idade(ctx) { return num(parte(ctx, 'pac').idade); }
  function sexo(ctx) { return parte(ctx, 'pac').sexo || null; }
  function gestante(ctx) { return (parte(ctx, 'pac').gestante === true || parte(ctx, 'r').teste_gravidez === 'positivo') && sexo(ctx) !== 'M'; }
  function normal(ctx, id) { return parte(ctx, 'e')[id] === 'normal'; }
  function alterado(ctx, id) { return parte(ctx, 'e')[id] === 'alterado'; }
  function feito(ctx, id) { return ((ctx && ctx.feitos) || []).some(function (f) { return !!f && f.id === id; }); }

  // ---------- Suspeitas do febre.js ----------
  function queixa() { return RR.queixas[ID] || {}; }
  function vale(x, ctx) { try { return !!x.quando(ctx); } catch (e) { return false; } }
  // Quem melhorou não deixa de ter tido o sinal.
  function momentos(ctx) {
    var antes = ctx && Array.isArray(ctx.medidas) ? ctx.medidas : [], fixas = {};
    if (r(ctx, 'glasgow_habitual')) { fixas.glasgow_habitual = r(ctx, 'glasgow_habitual'); }
    return [ctx || {}].concat(antes.filter(function (m) { return !!m; }).map(function (m) {
      return Object.assign({}, ctx, { sv: m.sv || {}, e: m.e || {}, r: Object.assign({}, m.r || parte(ctx, 'r'), fixas), c: m.c || parte(ctx, 'c') });
    }));
  }
  // Critério fechado agora; "quadro" conta também as avaliações anteriores.
  function agora(ctx, h) { return (queixa().criterios || []).some(function (k) { return k.hipotese === h && vale(k, ctx); }); }
  // O teste de malária de hoje vale para trás: negativo tira a suspeita.
  function malaria(ctx) { return sim(ctx, 'viagem_malaria') && r(ctx, 'teste_malaria') !== 'negativo'; }
  function quadro(ctx, h) {
    if (h === 'malaria') { return malaria(ctx); }
    return momentos(ctx).some(function (m) { return agora(m, h); });
  }
  function quadroUm(ctx, lista) { return lista.some(function (h) { return quadro(ctx, h); }); }
  function flag(ctx, id) {
    return (queixa().redflags || []).some(function (f) {
      if (f.id !== id || (id === 'rf_malaria' && !malaria(ctx))) { return false; }
      return f.duvida ? vale(f, ctx) : momentos(ctx).some(function (m) { return vale(f, m); });
    });
  }
  function algumaFlag(ctx) { return (queixa().redflags || []).some(function (f) { return flag(ctx, f.id); }); }
  function valor(nome, ctx) {
    var fn = queixa()[nome];
    if (typeof fn !== 'function') { return null; }
    try { return fn(ctx); } catch (e) { return null; }
  }
  function chama(nome, ctx) { var v = valor(nome, ctx); return Array.isArray(v) ? v.length > 0 : !!v; }
  function emAlgum(nome, ctx) { return momentos(ctx).some(function (m) { return chama(nome, m); }); }

  function dengue(ctx) { return chama('dengue', ctx) || quadro(ctx, 'dengue'); }
  function dengueForte(ctx) { return emAlgum('dengueAlarme', ctx) || emAlgum('dengueGrave', ctx); }
  function dengueB(ctx) { return dengue(ctx) && !dengueForte(ctx) && chama('condicaoB', ctx); }
  function dengueA(ctx) { return dengue(ctx) && !dengueForte(ctx) && valor('grupoDengue', ctx) === 'A'; }
  function chikRisco(ctx) { return quadro(ctx, 'chikungunya') && chama('condicaoB', ctx); }
  function amarelaAberta(ctx) { return quadro(ctx, 'febre_amarela') || (chama('riscoAmarela', ctx) && !chama('vacinado', ctx) && !chama('gripal', ctx) && !quadroUm(ctx, ['pneumonia', 'pielonefrite', 'erisipela_celulite', 'faringoamigdalite'])); }
  function hantaAberta(ctx) { return quadro(ctx, 'hantavirose') || flag(ctx, 'rf_hanta_aberta'); }
  function pneumoniaHospital(ctx) { return quadro(ctx, 'pneumonia') && emAlgum('pneumoniaInterna', ctx); }

  var GRAVES = ['sepse', 'meningite', 'neutropenia_febril', 'infeccao_puerperal', 'febre_amarela', 'febre_maculosa', 'malaria', 'leptospirose', 'hantavirose', 'foco_abdominal', 'endocardite'];
  function grave(ctx) {
    return quadroUm(ctx, GRAVES) || dengueForte(ctx) || emAlgum('necrotizante', ctx) || chama('abscesso', ctx) || emAlgum('srag', ctx);
  }
  function respondeuInicio(ctx) { return !!r(ctx, 'inicio'); }
  function curta(ctx) { return r(ctx, 'inicio') === 'ate_2_dias' || r(ctx, 'inicio') === 'de_3_a_7_dias'; }
  // Febre que passou de uma semana, sem foco e sem quadro grave fechado.
  function longa(ctx) {
    return respondeuInicio(ctx) && !curta(ctx) && !grave(ctx) && !quadroUm(ctx, ['pneumonia', 'pielonefrite', 'erisipela_celulite', 'faringoamigdalite']);
  }
  function semFocoTresDias(ctx) { return agora(ctx, 'sem_foco') && r(ctx, 'inicio') === 'de_3_a_7_dias'; }
  function respira(ctx) { var s = sv(ctx, 'spo2'); return sim(ctx, 'falta_ar') || alterado(ctx, 'esforco_resp') || (s !== null && s < 94); }
  function imuno(ctx) { return temUm(ctx, ['imunossupressao', 'hiv', 'corticoide_cronico', 'esplenectomia', 'cancer_ativo', 'quimio_recente', 'doenca_hematologica']); }
  function podeGestar(ctx) {
    var i = idade(ctx);
    return sexo(ctx) === 'F' && !gestante(ctx) && !tem(ctx, 'puerperio') && !sim(ctx, 'parto_6sem') && i !== null && i >= 12 && i <= 50;
  }

  // Benigno claro: vitais medidos, exame básico normal, nenhum alarme, defesa normal.
  var BASICO = ['consciencia', 'perfusao', 'rigidez_nuca', 'petequias', 'ausculta_pulmonar'];
  function benigno(ctx) {
    return ['pas', 'pad', 'fc', 'fr', 'spo2', 'tax'].every(function (k) { return sv(ctx, k) !== null; }) &&
      BASICO.every(function (id) { return normal(ctx, id); }) && !imuno(ctx) && !grave(ctx) && !algumaFlag(ctx);
  }

  // O motivo é o da doença daquele paciente: vale a primeira linha que combinar.
  function motivo(linhas, padrao) {
    return function (ctx) {
      var i, k;
      for (i = 0; i < linhas.length; i += 1) {
        k = linhas[i][0];
        if (typeof k === 'function' ? k(ctx) : quadro(ctx, k)) { return linhas[i][1]; }
      }
      return padrao;
    };
  }

  function faixaSexo(ctx, homem, mulher) {
    var s = sexo(ctx);
    if (s === 'M') { return { min: homem[0], max: homem[1] }; }
    if (s === 'F') { return { min: mulher[0], max: mulher[1] }; }
    return { min: Math.max(homem[0], mulher[0]), max: Math.min(homem[1], mulher[1]) };
  }
  function porSexo(homem, mulher) { return function (ctx) { return faixaSexo(ctx, homem, mulher); }; }
  function fixa(min, max) { return function () { return { min: min, max: max }; }; }
  var NC_CRITICO = { abaixo: null, acima: null, fonte: 'não confirmado' };

  var pedir = [];
  var interpretar = [];

  // ---------- Beira do leito ----------
  pedir.push(
    {
      id: 'glicemia_capilar', nome: 'Glicemia capilar', prioridade: 'pedir',
      se: function (ctx) { return sv(ctx, 'hgt') === null && (tem(ctx, 'diabetes') || sim(ctx, 'confusao') || alterado(ctx, 'consciencia') || quadroUm(ctx, ['sepse', 'meningite', 'malaria', 'febre_amarela', 'leptospirose'])); },
      motivo: motivo([
        ['malaria', 'O parasita gasta o açúcar, e a glicemia baixa já é sinal de malária grave.'],
        ['febre_amarela', 'O fígado doente para de soltar açúcar.']
      ], 'Hipoglicemia deixa a pessoa confusa e parece sepse. Infecção também descompensa o diabetes.'),
      muda: 'Abaixo de 70 mg/dL: corrigir já e examinar de novo. Muito alta com respiração funda: pensar em cetoacidose.',
      seNormal: 'Vale para agora. Confusão com glicemia normal continua sendo sepse ou meningite.',
      quando: 'Junto com os vitais. Na malária e no fígado doente, repetir a cada 4 a 6 horas (intervalo: regra do app).',
      semRecurso: 'Sem fita e confuso, em quem usa insulina ou sulfonilureia: tratar como hipoglicemia.',
      fonte: fontes(F.malaria, RAC)
    },
    {
      id: 'beta_hcg', nome: 'Teste de gravidez (urina ou sangue)', prioridade: 'pedir',
      se: function (ctx) { return podeGestar(ctx) && ['negativo', 'positivo'].indexOf(parte(ctx, 'r').teste_gravidez) < 0 && (dengue(ctx) || quadroUm(ctx, ['febre_maculosa', 'leptospirose', 'malaria', 'febre_amarela', 'pielonefrite', 'foco_abdominal', 'sepse']) || chama('indicaOseltamivir', ctx)); },
      motivo: motivo([
        ['foco_abdominal', 'Dor na barriga com febre pode ser pelve, e ectópica também entra na lista.'],
        ['febre_maculosa', 'O resultado muda a conversa sobre a doxiciclina, mas não autoriza ficar sem tratar.'],
        ['leptospirose', 'Grávida não usa doxiciclina na leptospirose: passa para amoxicilina.'],
        ['malaria', 'Grávida não pode usar primaquina nem tafenoquina.'],
        ['pielonefrite', 'Grávida com pielonefrite interna, e o ciprofloxacino sai.'],
        [dengue, 'Gestação põe a dengue no grupo B, no mínimo.']
      ], 'Gestação muda o remédio e aumenta o risco da infecção.'),
      muda: 'Positivo: marcar gestante na tela, rever antibiótico e falar com a obstetrícia.',
      seNormal: 'Não afasta gestação de poucos dias.',
      quando: 'Antes do comprimido e da radiografia. Não atrasa antibiótico no grave.',
      semRecurso: 'Perguntar a última menstruação. Com atraso, tratar como gestante até o teste.',
      fonte: fontes(F.dengue, F.lepto, F.malaria, RAC)
    },

    // ---------- Sangue: hemograma ----------
    {
      id: 'hemograma', nome: 'Hemograma completo com plaquetas', paraCasa: true, prioridade: 'pedir',
      se: function (ctx) {
        return semLab(ctx, ['hematocrito', 'plaquetas', 'leucocitos']) &&
          (dengueForte(ctx) || dengueB(ctx) || chikRisco(ctx) || amarelaAberta(ctx) || hantaAberta(ctx) || pneumoniaHospital(ctx) || longa(ctx) || semFocoTresDias(ctx) ||
            quadroUm(ctx, ['sepse', 'meningite', 'neutropenia_febril', 'febre_maculosa', 'malaria', 'leptospirose', 'foco_abdominal', 'endocardite', 'infeccao_puerperal']) ||
            ['rf_petequias', 'rf_sangramento', 'rf_imuno', 'rf_idoso', 'rf_amarelo', 'rf_necrotizante', 'rf_cateter'].some(function (f) { return flag(ctx, f); }));
      },
      motivo: motivo([
        ['neutropenia_febril', 'Conta os neutrófilos, que são quem segura a bactéria. O antibiótico vai antes do resultado.'],
        [hantaAberta, 'Hematócrito alto com plaqueta baixa, em quem limpou galpão, aponta hantavirose antes de faltar o ar.'],
        ['malaria', 'O parasita rompe hemácias e derruba plaquetas. Hemoglobina de 7 g/dL ou menos já é forma grave.'],
        ['febre_amarela', 'Plaqueta abaixo de 50.000 classifica como forma grave.'],
        ['febre_maculosa', 'O vaso inflamado gasta plaqueta. Queda dela reforça a suspeita e barra a alta.'],
        ['leptospirose', 'Plaqueta baixa e leucócito alto ou baixo são aviso de gravidade.'],
        [dengueForte, 'Hematócrito alto é plasma que saiu do vaso. Ele guia o soro.'],
        [dengueB, 'No grupo B é obrigatório: hematócrito alto muda para grupo C.'],
        ['meningite', 'Serve de base e mostra a plaqueta antes da punção. Não decide a primeira dose.'],
        ['sepse', 'Plaqueta abaixo de 100.000 é órgão falhando. Leucócito diz pouco sozinho.'],
        ['chikungunya', 'Ajuda a separar da dengue: na chikungunya a plaqueta raramente cai abaixo de 100.000.'],
        [function (ctx) { return flag(ctx, 'rf_petequias') || flag(ctx, 'rf_sangramento'); }, 'Ponto roxo ou sangramento pede plaqueta hoje. Leucemia aguda também começa assim.'],
        [amarelaAberta, 'Mata sem vacina: plaqueta e leucócito baixos pedem olhar o fígado.'],
        [longa, 'Na febre longa, procura anemia, leucemia e linfoma, e serve de base para comparar.']
      ], 'Procura sinal de bactéria, de dengue ou de doença do sangue em quem não mostra o foco.'),
      muda: 'Dengue com hematócrito alto: grupo C, soro e internação. Neutrófilos abaixo de 500: neutropenia. Plaquetas abaixo de 100.000: não vai para casa (regra do app).',
      seNormal: 'No começo, quase todas estas doenças têm hemograma normal. Não afasta sepse, maculosa nem meningite.',
      quando: 'Agora. Grupo A da dengue: opcional. Grupo B: hoje, antes da alta, e reavaliação todo dia. Grupos C e D: agora e depois o hematócrito de 2 em 2 horas.',
      semRecurso: 'Grupo B: colher hoje na referência. Enquanto isso, pressão deitado e em pé, enchimento capilar e urina. Quadro grave: tratar e transferir sem ele.',
      fonte: fontes(F.dengue, F.neutro, F.malaria, F.amarela, F.hanta, F.maculosa, F.chik, F.lepto, F.longa, RAC)
    },
    {
      id: 'hematocrito_seriado', nome: 'Hematócrito de 2 em 2 horas durante a hidratação', prioridade: 'pedir',
      se: dengueForte,
      motivo: 'O hematócrito mostra se o soro ficou no vaso ou vazou. Um valor só não responde isso.',
      muda: 'Caiu e ele melhorou: reduzir o soro. Subiu ou não caiu: repetir a etapa. Caiu e ele piorou: procurar sangramento.',
      seNormal: 'Um normal não encerra. A alta pede hematócrito normal e estável por 24 horas, plaquetas subindo, 48 horas estável e 24 horas sem febre.',
      quando: 'Depois de cada etapa de soro, a cada 2 horas. Anotar hora e volume ao lado do valor.',
      semRecurso: 'Guiar por pressão, diferença entre máxima e mínima, enchimento capilar, urina e ausculta. Transferir já.',
      fonte: fontes(F.dengue, RAC)
    },
    {
      id: 'hemograma_retorno', nome: 'Hemograma de controle no retorno diário da dengue', paraCasa: true, prioridade: 'pedir',
      se: function (ctx) { return dengueB(ctx) && chama('hemogramaVisto', ctx); },
      motivo: 'O grupo B é reavaliado todo dia, porque o plasma vaza quando a febre cai. O valor de hoje é a base de comparação.',
      muda: 'Hematócrito subindo ou sinal de alarme: passa para grupo C.',
      seNormal: 'Mantém o plano. Repetir amanhã, até 48 horas sem febre.',
      quando: 'Amanhã e nos dias seguintes. Levar o resultado de hoje no papel.',
      semRecurso: 'Reavaliação clínica diária, com prova do laço, pressão e perfusão, e coleta na referência.',
      fonte: fontes(F.dengue, RAC)
    },
    {
      id: 'hemograma_dengue_a', nome: 'Hemograma na dengue grupo A', prioridade: 'considerar',
      se: function (ctx) { return dengueA(ctx) && !chama('hemogramaVisto', ctx); },
      motivo: 'No grupo A é opcional, a seu critério. Dá uma base para comparar no retorno.',
      muda: 'Hematócrito alto: não vai para casa. Normal: casa com líquido e retorno.',
      seNormal: 'Não afasta dengue nem garante os próximos dias.',
      quando: 'Se sai no mesmo turno. Senão, no dia em que a febre baixar.',
      semRecurso: 'Pode ir sem ele, com líquido por peso, alarmes por escrito e data de volta.',
      fonte: fontes(F.dengue, RAC)
    }
  );

  // ---------- Exames que dão o nome da doença ----------
  pedir.push(
    {
      id: 'dengue_ns1', nome: 'NS1 ou RT-PCR da dengue (até o 5º dia de sintomas)', prioridade: 'considerar',
      se: function (ctx) { return dengue(ctx) && curta(ctx); },
      motivo: 'Nos primeiros 5 dias há vírus no sangue, e o NS1 é um pedaço dele.',
      muda: 'Pouco hoje: grupo, líquido e notificação saem da clínica. Pesa mais no grave, na gestante e na dúvida com leptospirose ou maculosa.',
      seNormal: 'Negativo não afasta. Manter a conduta de dengue e colher IgM a partir do 6º dia.',
      quando: 'Dias 1 a 5, contando do primeiro sintoma. Não segurar o paciente pelo resultado.',
      semRecurso: 'Tratar e notificar pela clínica.',
      fonte: fontes(F.dengue, RAC, 'Sensibilidade do teste rápido: não confirmado')
    },
    {
      id: 'dengue_igm', nome: 'Sorologia IgM da dengue (a partir do 6º dia de sintomas)', prioridade: 'considerar',
      se: function (ctx) { return dengue(ctx) && r(ctx, 'inicio') === 'de_3_a_7_dias'; },
      motivo: 'Do 6º dia em diante o vírus some e o anticorpo aparece.',
      muda: 'Confirma o caso para a vigilância. Não muda o soro de hoje.',
      seNormal: 'Colhida antes do 6º dia, não vale nada.',
      quando: 'Se está no 6º ou 7º dia, hoje. Se não, no retorno.',
      semRecurso: 'A vigilância diz onde colher. Notificar do mesmo jeito.',
      fonte: fontes(F.dengue, RAC)
    },
    {
      id: 'chik_especifico', nome: 'RT-PCR (até o 8º dia) ou IgM (a partir do 5º dia) de chikungunya', prioridade: 'considerar',
      se: function (ctx) { return quadro(ctx, 'chikungunya'); },
      motivo: 'Confirma a causa da dor nas juntas, que pode durar meses.',
      muda: 'Nada hoje. Ajuda na dor que persiste, quando o tratamento muda.',
      seNormal: 'Teste rápido positivo ainda pede confirmação por ELISA. Negativo cedo não afasta.',
      quando: 'Colher conforme o dia. O IgM pode aparecer desde o 2º dia, mas é melhor a partir do 5º.',
      semRecurso: 'Tratar e notificar pela clínica.',
      fonte: F.chik
    },
    {
      id: 'gota_espessa', nome: 'Gota espessa ou teste rápido de malária, hoje', prioridade: 'pedir',
      se: function (ctx) { return malaria(ctx) && r(ctx, 'teste_malaria') !== 'positivo'; },
      motivo: 'Procura o parasita na gota de sangue do dedo. É o exame que decide o tratamento, e atraso aqui mata.',
      muda: 'Positivo: a espécie define o remédio, com a vigilância. Falciparum ou sinal de gravidade: hospital.',
      seNormal: 'Um negativo não encerra. Com suspeita forte e febre que segue, repetir a cada 24 horas. Doxiciclina ou clindamicina em uso baixam o parasita: repetir a cada 48 horas.',
      quando: 'Agora, a qualquer hora. Não esperar o pico da febre. O teste rápido sai em cerca de 15 minutos.',
      semRecurso: 'Ligar para a vigilância: ela diz onde colher hoje. Com sinal de gravidade, transferir sem esperar.',
      fonte: fontes(F.malaria, RAC)
    },
    {
      id: 'gota_repetir', nome: 'Repetir a gota espessa se a febre continuar', paraCasa: true, prioridade: 'pedir',
      se: function (ctx) { return sim(ctx, 'viagem_malaria') && r(ctx, 'teste_malaria') === 'negativo'; },
      motivo: 'No começo há poucos parasitas, e o primeiro teste pode falhar.',
      muda: 'Positivo: tratar no mesmo dia. Negativos repetidos: procurar dengue, tifoide e leptospirose.',
      seNormal: 'Repetir em 24 a 48 horas enquanto houver febre e a exposição for forte.',
      quando: 'Em 24 horas, se ainda tiver febre.',
      semRecurso: 'Deixar o lugar da coleta combinado com a vigilância antes da alta.',
      fonte: fontes(F.malaria, RAC)
    },
    {
      id: 'g6pd', nome: 'Teste de G6PD, na referência', prioridade: 'considerar',
      se: function (ctx) { return r(ctx, 'teste_malaria') === 'positivo' && !gestante(ctx); },
      motivo: 'Sem essa enzima, a primaquina e a tafenoquina rompem as hemácias.',
      muda: 'Atividade baixa: a primaquina passa a ser semanal, com supervisão. O guia pede o teste antes de tratar o vivax.',
      seNormal: 'Libera o esquema comum, escolhido pela referência.',
      quando: 'Antes do remédio contra a recaída. Não atrasa o tratamento da crise.',
      semRecurso: 'A referência de malária faz. Avisar que não foi colhido.',
      fonte: F.malaria
    },
    {
      id: 'lepto_especifico', nome: 'Sorologia para leptospirose, com segunda amostra depois', paraCasa: true, prioridade: 'pedir',
      se: function (ctx) { return quadro(ctx, 'leptospirose'); },
      motivo: 'Dá o nome para a vigilância. O anticorpo começa por volta do 7º dia, então não serve para decidir hoje.',
      muda: 'Nada no antibiótico de hoje, que é pela suspeita.',
      seNormal: 'Negativa na primeira semana não afasta: colher de novo.',
      quando: 'Primeira amostra no atendimento, enviada ao LACEN. Repetir se vier negativa ou duvidosa (intervalo: seguir a vigilância).',
      semRecurso: 'Tratar, notificar e mandar soro pela vigilância.',
      fonte: F.lepto
    },
    {
      id: 'maculosa_especifico', nome: 'Soro para febre maculosa: RIFI em duas amostras e PCR', paraCasa: true, prioridade: 'pedir',
      se: function (ctx) { return quadro(ctx, 'febre_maculosa'); },
      motivo: 'Confirma o caso para a vigilância. A doxiciclina começa antes, só pela suspeita.',
      muda: 'Nada hoje. Subida de 4 vezes no título entre as duas amostras confirma.',
      seNormal: 'A primeira amostra quase sempre é negativa. Não parar a doxiciclina por isso.',
      quando: 'Primeira amostra hoje, segunda 14 a 21 dias depois. PCR nos primeiros 5 dias, de preferência antes do antibiótico, sem atrasá-lo.',
      semRecurso: 'Colher um tubo sem anticoagulante e guardar para a vigilância. Tratar já.',
      fonte: fontes(F.maculosa, F.maculosa26, RAC)
    },
    {
      id: 'amarela_especifico', nome: 'RT-PCR (até o 10º dia) ou IgM (a partir do 7º dia) de febre amarela', prioridade: 'pedir',
      se: function (ctx) { return quadro(ctx, 'febre_amarela'); },
      motivo: 'Confirma o vírus e dispara o bloqueio com vacina na região.',
      muda: 'A internação já está decidida pelo fígado e pelo quadro.',
      seNormal: 'Negativo não libera: leptospirose, malária e hepatite dão a mesma cara, e as duas primeiras têm remédio.',
      quando: 'Soro do 1º ao 10º dia para PCR. IgM do 7º ao 30º dia. Vacina recente pode dar IgM positivo (não confirmado nesta rodada).',
      semRecurso: 'Notificar por telefone: a vigilância orienta o tubo e o transporte.',
      fonte: fontes(F.amarela, RAC)
    },
    {
      id: 'hanta_especifico', nome: 'IgM para hantavírus, mais RT-PCR até o 7º dia', prioridade: 'pedir',
      se: function (ctx) { return quadro(ctx, 'hantavirose'); },
      motivo: 'O anticorpo já está presente em cerca de 95% desde o começo dos sintomas: aqui a sorologia precoce serve.',
      muda: 'Não muda o suporte, que é o tratamento. Confirma e permite parar o antibiótico.',
      seNormal: 'Negativo com quadro típico: colher de novo nos primeiros dias de internação.',
      quando: 'No primeiro atendimento, sem atrasar a transferência.',
      semRecurso: 'Mandar o tubo com o paciente e avisar a vigilância.',
      fonte: F.hanta
    },
    {
      id: 'teste_gripe', nome: 'Teste rápido de covid e influenza', prioridade: 'considerar',
      se: function (ctx) { return chama('gripal', ctx) && (chama('indicaOseltamivir', ctx) || emAlgum('srag', ctx)); },
      motivo: 'Separa influenza de covid, que têm antivirais diferentes.',
      muda: 'Covid positiva: rever o oseltamivir e ver o antiviral próprio. Influenza positiva: manter o oseltamivir.',
      seNormal: 'Teste rápido negativo não afasta nenhuma das duas. Não suspender o oseltamivir por ele.',
      quando: 'Na chegada. A primeira dose de oseltamivir não espera. Na síndrome respiratória grave, a vigilância pede RT-PCR.',
      semRecurso: 'Tratar pela clínica e pelo risco.',
      fonte: RAC
    },
    {
      id: 'teste_estrepto', nome: 'Teste rápido de estreptococo na garganta', prioridade: 'considerar',
      se: function (ctx) { return (chama('gargantaDuvida', ctx) || chama('gargantaTrata', ctx)) && !chama('abscesso', ctx); },
      motivo: 'Com escore de 2, 3 ou 4, a chance de estreptococo é de só 15%, 30% e 50%. O teste evita antibiótico à toa.',
      muda: 'Positivo: antibiótico. Negativo: analgésico e retorno.',
      seNormal: 'Escore 4 com teste negativo: reveja mononucleose e HIV recente.',
      quando: 'Antes do antibiótico, com cotonete nas amígdalas.',
      semRecurso: 'Decidir pelo escore: o guia da Anvisa, citado no capítulo, trata com 4 e considera com 2 ou 3.',
      fonte: fontes(F.garganta, RAC)
    }
  );

  // ---------- Órgãos ----------
  pedir.push(
    {
      id: 'lactato', nome: 'Lactato, se houver', prioridade: 'pedir',
      se: function (ctx) { return lab(ctx, 'lactato') === null && (quadroUm(ctx, ['sepse', 'meningite', 'infeccao_puerperal', 'hantavirose', 'neutropenia_febril']) || malaria(ctx) && chama('malariaGrave', ctx) || flag(ctx, 'rf_choque')); },
      motivo: 'Sobe quando o tecido recebe pouco sangue, às vezes antes de a pressão cair.',
      muda: 'Acima de 2 mmol/L: conta como órgão sofrendo e manda reavaliar o volume. Alto na chegada: repetir para ver se cai.',
      seNormal: 'Não afasta sepse. Mão fria e enchimento lento continuam valendo.',
      quando: 'Na chegada, junto com o acesso. O antibiótico não espera.',
      semRecurso: 'Enchimento capilar na polpa do dedo (até 3 segundos), a cada 30 minutos (intervalo: regra do app), e urina medida: abaixo de 0,5 mL/kg por hora preocupa (corte usual, não confirmado nesta rodada).',
      fonte: fontes(F.ssc, F.sepseHc, RAC)
    },
    {
      id: 'creatinina', nome: 'Creatinina e ureia', prioridade: 'pedir',
      se: function (ctx) {
        return lab(ctx, 'creatinina') === null &&
          (quadroUm(ctx, ['sepse', 'meningite', 'leptospirose', 'febre_maculosa', 'malaria', 'neutropenia_febril', 'infeccao_puerperal', 'hantavirose', 'foco_abdominal', 'endocardite']) || amarelaAberta(ctx) || dengueForte(ctx) || chikRisco(ctx) || pneumoniaHospital(ctx) ||
            flag(ctx, 'rf_imuno') || flag(ctx, 'rf_amarelo') || flag(ctx, 'rf_sepse_discreta') || flag(ctx, 'rf_cirrose') || (quadroUm(ctx, ['pielonefrite']) && (sexo(ctx) === 'M' || parte(ctx, 'pac').idade >= 65)) || (temUm(ctx, ['drc']) && (dengue(ctx) || quadroUm(ctx, ['pielonefrite', 'pneumonia', 'erisipela_celulite']) || chama('indicaOseltamivir', ctx))));
      },
      motivo: motivo([
        ['leptospirose', 'A leptospira inflama o rim, e ele pode falhar ainda urinando.'],
        ['febre_amarela', 'O rim é o segundo órgão a falhar na febre amarela: 1,3 mg/dL já tira da forma leve.'],
        ['malaria', 'O parasita entope vasos do rim. Creatinina alta é malária grave.'],
        ['febre_maculosa', 'O vaso doente machuca o rim. Falta este resultado para pensar em casa.'],
        [amarelaAberta, 'Mata sem vacina: 1,3 mg/dL ou mais já tira a febre amarela da forma leve.'],
        ['infeccao_puerperal', 'Decide se a gentamicina pode continuar.'],
        ['meningite', 'Define o intervalo dos antimicrobianos no hospital.'],
        ['chikungunya', 'Quem tem doença de base complica no rim, e o remédio da dor depende dele.']
      ], 'Mostra se o rim sofre e acerta a dose dos remédios.'),
      muda: 'Acima de 2,0 sem doença renal: disfunção, conduzir como sepse. Leptospirose com 4 mg/dL ou mais, ou ureia de 150 ou mais: diálise. Febre amarela com 2 ou mais: forma grave.',
      seNormal: 'Demora horas para subir. Urina pouca com creatinina normal já preocupa.',
      quando: 'Na chegada. Leptospirose: no retorno de 24 a 72 horas também. Febre amarela leve: todo dia; moderada: a cada 12 horas.',
      semRecurso: 'Medir a urina. Leptospirose, maculosa ou mata sem vacina: colher hoje na referência.',
      fonte: fontes(F.lepto, F.amarela, F.malaria, F.sepseHc, RAC)
    },
    {
      id: 'eletrolitos', nome: 'Sódio e potássio', prioridade: 'pedir',
      se: function (ctx) { return lab(ctx, 'sodio') === null && (quadroUm(ctx, ['sepse', 'meningite', 'leptospirose', 'febre_maculosa', 'febre_amarela', 'neutropenia_febril']) || dengueForte(ctx) || sim(ctx, 'vomito_persistente')); },
      motivo: motivo([
        ['leptospirose', 'A leptospirose perde potássio pelo rim: ele pode estar baixo mesmo com a creatinina alta.'],
        ['febre_maculosa', 'O vaso que vaza derruba o sódio, e isso acompanha a gravidade.'],
        ['meningite', 'A meningite baixa o sódio, e o cérebro já inflamado incha mais.']
      ], 'Vômito, vazamento de plasma e soro mudam os sais.'),
      muda: 'Potássio baixo na leptospirose: repor com monitor, combinado com a referência. Sódio abaixo de 130: não vai para casa (regra do app).',
      seNormal: 'Vale para agora. Repetir depois de muito soro.',
      quando: 'Na chegada, com a creatinina.',
      semRecurso: 'ECG ajuda no potássio: T achatada fala de baixo, T pontuda de alto. ECG normal não afasta.',
      fonte: fontes(F.lepto, RAC, 'Sódio na maculosa: não confirmado nas notas abertas')
    },
    {
      id: 'tgo_tgp', nome: 'TGO e TGP', prioridade: 'pedir',
      se: function (ctx) { return semLab(ctx, ['tgo', 'tgp']) && (amarelaAberta(ctx) || quadroUm(ctx, ['leptospirose', 'febre_maculosa', 'malaria']) || dengueForte(ctx) || flag(ctx, 'rf_amarelo') || (quadro(ctx, 'foco_abdominal') && sim(ctx, 'ictericia_urina'))); },
      motivo: motivo([
        ['febre_amarela', 'O vírus da febre amarela destrói o fígado. TGO e TGP dizem se é leve, moderada ou grave.'],
        ['leptospirose', 'Olho muito amarelo com enzima pouco alta fala de leptospirose. Enzima nos milhares fala de hepatite ou febre amarela.'],
        ['febre_maculosa', 'Costumam subir, porque a bactéria inflama o vaso do fígado.'],
        ['malaria', 'Mostram se o fígado já sofre.'],
        [amarelaAberta, 'Mata sem vacina: é a TGO que mostra a febre amarela antes de o olho amarelar.'],
        [dengueForte, 'O protocolo pede nos grupos C e D, junto com a albumina.']
      ], 'Separa hepatite de bile parada em quem está amarelo.'),
      muda: 'Febre amarela: abaixo de 500 é leve; de 500 a 2.000, moderada, internar; 2.000 ou mais, grave, terapia intensiva. Muito altas: sem paracetamol.',
      seNormal: 'Cedo, não afasta febre amarela: repetir em até 24 horas.',
      quando: 'Hoje. Febre amarela leve: todo dia, até 48 horas depois de a febre passar. Moderada: a cada 12 horas.',
      semRecurso: 'Mata, sem vacina e febre: colher hoje na referência. Com icterícia, transferir sem esperar.',
      fonte: fontes(F.amarela, F.dengue, F.maculosa, RAC)
    },
    {
      id: 'albumina', nome: 'Albumina', prioridade: 'considerar',
      se: dengueForte,
      motivo: 'A albumina sai do vaso junto com o plasma. O protocolo pede nos grupos C e D.',
      muda: 'Baixa: confirma o vazamento. O soro já está correndo.',
      seNormal: 'Não afasta vazamento no começo.',
      quando: 'Com a primeira coleta, se o laboratório faz.',
      semRecurso: 'O ultrassom com líquido na pleura ou na barriga mostra a mesma coisa.',
      fonte: fontes(F.dengue, RAC)
    },
    {
      id: 'bilirrubina', nome: 'Bilirrubina total e frações', prioridade: 'pedir',
      se: function (ctx) { return lab(ctx, 'bilirrubina_total') === null && (quadroUm(ctx, ['leptospirose', 'febre_amarela', 'sepse']) || flag(ctx, 'rf_amarelo') || sim(ctx, 'ictericia_urina') || alterado(ctx, 'ictericia') || (malaria(ctx) && chama('malariaGrave', ctx))); },
      motivo: motivo([
        ['leptospirose', 'Na leptospirose sobe a direta: a bile para dentro do fígado.'],
        ['malaria', 'Na malária sobe a indireta: é hemácia rompida.'],
        ['foco_abdominal', 'Direta alta com febre e dor à direita é via biliar entupida.']
      ], 'Mostra quanto o fígado ou a via biliar está envolvido, e a fração aponta a causa.'),
      muda: 'Acima de 2 mg/dL com febre: não é virose, não vai para casa. Direta alta com dor: drenagem.',
      seNormal: 'Tira icterícia. Não afasta leptospirose sem icterícia, que é a mais comum.',
      quando: 'Hoje, com TGO e TGP.',
      semRecurso: 'Esclera à luz do dia e cor da urina. Amarelo com febre: transferir.',
      fonte: fontes(F.lepto, F.sepseHc, RAC)
    },
    {
      id: 'coagulograma', nome: 'Coagulograma com INR', prioridade: 'pedir',
      se: function (ctx) { return amarelaAberta(ctx) || flag(ctx, 'rf_sangramento') || sim(ctx, 'sangramento_grave') || (quadro(ctx, 'leptospirose') && emAlgum('leptoAlerta', ctx)) || quadro(ctx, 'sepse') || (dengue(ctx) && tem(ctx, 'anticoagulante')); },
      motivo: motivo([
        [amarelaAberta, 'O fígado fabrica os fatores que param o sangue. INR de 1,5 ou mais já é febre amarela grave.'],
        [function (ctx) { return dengue(ctx) && tem(ctx, 'anticoagulante'); }, 'Dengue com anticoagulante: o INR e a plaqueta decidem se continua.']
      ], 'Mostra se o sangue ainda coagula em quem está grave ou sangrando.'),
      muda: 'Febre amarela com INR de 1,5 ou mais: terapia intensiva. Alargado com sangramento: avisar o destino e evitar injeção no músculo.',
      seNormal: 'Não afasta efeito de rivaroxabana, apixabana, edoxabana ou dabigatrana.',
      quando: 'Na primeira coleta. Repetir junto com TGO e TGP.',
      semRecurso: 'Olhar gengiva, punção e urina. Com sangramento, transferir.',
      fonte: fontes(F.amarela, F.dengue, RAC)
    },
    {
      id: 'ck', nome: 'CK (CPK)', prioridade: 'considerar',
      se: function (ctx) { return quadro(ctx, 'leptospirose'); },
      motivo: 'A leptospira inflama o músculo da panturrilha, e a CK sobe. Na hepatite, ela fica normal.',
      muda: 'Alta: reforça leptospirose e pede vigiar o rim.',
      seNormal: 'Não afasta. O antibiótico continua.',
      quando: 'Com a primeira coleta. Injeção no músculo e esforço também elevam.',
      semRecurso: 'Apertar as duas panturrilhas vale como pista.',
      fonte: fontes(F.lepto, F.maculosa, RAC)
    },
    {
      id: 'ecg', nome: 'ECG de 12 derivações', prioridade: 'pedir',
      se: function (ctx) { return quadro(ctx, 'endocardite') || (quadro(ctx, 'leptospirose') && emAlgum('leptoAlerta', ctx)) || quadro(ctx, 'febre_amarela'); },
      motivo: motivo([
        ['endocardite', 'Pus na raiz da válvula corta o fio elétrico: o PR alarga.'],
        ['leptospirose', 'Arritmia é sinal de alerta na leptospirose, e o potássio pode estar fora.']
      ], 'O manual pede em toda febre amarela internada: o coração também inflama.'),
      muda: 'Bloqueio novo com sopro: abscesso na válvula, cirurgia cardíaca. QT longo: sem azitromicina e sem ciprofloxacino. Arritmia: monitor e transferência.',
      seNormal: 'Não afasta endocardite.',
      quando: 'Na chegada. Repetir todo dia na suspeita de endocardite, enquanto espera a vaga.',
      semRecurso: 'Monitor e pulso. Bradicardia com sopro: avisar o destino.',
      fonte: fontes(F.lepto, F.amarela, RAC)
    }
  );

  // ---------- Culturas, urina e punções ----------
  pedir.push(
    {
      id: 'hemocultura', nome: 'Hemocultura, 2 amostras de lugares diferentes, antes do antibiótico', prioridade: 'pedir',
      se: function (ctx) { return !feito(ctx, 'hemocultura') && !quadro(ctx, 'endocardite') && (quadroUm(ctx, ['sepse', 'meningite', 'neutropenia_febril', 'infeccao_puerperal', 'foco_abdominal']) || flag(ctx, 'rf_cateter') || flag(ctx, 'rf_junta') || flag(ctx, 'rf_pneumonia') || emAlgum('necrotizante', ctx)); },
      motivo: motivo([
        ['neutropenia_febril', 'Sem neutrófilo, a bactéria pode estar no sangue sem dar outro sinal. Com cateter, colher dele e da veia.'],
        [function (ctx) { return flag(ctx, 'rf_cateter'); }, 'O cateter é o suspeito: colher dele e da veia, na mesma hora, mostra se a bactéria mora ali.'],
        ['meningite', 'O meningococo e o pneumococo passam pelo sangue. Pode ser a única chance de dar nome a eles.']
      ], 'É a chance de saber o nome da bactéria. Depois da primeira dose, ela some.'),
      muda: 'Não muda hoje. Em 1 a 3 dias (prazo não confirmado), acerta o antibiótico no hospital.',
      seNormal: 'Negativa não afasta sepse.',
      quando: 'Na mesma picada do acesso. Se for atrasar o antibiótico, não colher: ele vai em até 1 hora.',
      semRecurso: 'Sem frasco: antibiótico agora e a hora da dose escrita no encaminhamento.',
      fonte: fontes(F.ssc, F.neutro, RAC)
    },
    {
      id: 'hemocultura_3', nome: 'Hemocultura, 3 amostras de lugares diferentes, sem antibiótico', paraCasa: true, prioridade: 'pedir',
      se: function (ctx) { return !feito(ctx, 'hemocultura3') && (quadro(ctx, 'endocardite') || flag(ctx, 'rf_sopro') || flag(ctx, 'rf_protese') || longa(ctx)); },
      motivo: motivo([
        [longa, 'Febre de mais de uma semana sem foco pode ser endocardite, e ela só aparece se ninguém deu antibiótico antes.']
      ], 'A bactéria da válvula cai no sangue o tempo todo. Três amostras separam doença de contaminação da pele.'),
      muda: 'Positiva em mais de uma: endocardite até o ecocardiograma. Define semanas de tratamento.',
      seNormal: 'Negativa com antibiótico recente não vale. Contar isso no pedido.',
      quando: 'Antes de qualquer antibiótico. Se há sepse, colher rápido e tratar.',
      semRecurso: 'Estável: transferir ou encaminhar para colher lá, sem antibiótico. Grave: tratar já.',
      fonte: fontes(F.duke, F.longa, RAC)
    },
    {
      id: 'eco', nome: 'Ecocardiograma, na referência', prioridade: 'pedir',
      se: function (ctx) { return quadro(ctx, 'endocardite') || flag(ctx, 'rf_sopro'); },
      motivo: 'Mostra a vegetação e a válvula que vaza.',
      muda: 'Vegetação, abscesso ou válvula rompida: antibiótico longo e avaliação de cirurgia.',
      seNormal: 'O exame pelo tórax perde vegetação pequena e prótese: pode ser preciso o transesofágico.',
      quando: 'Em dias, no hospital. Hoje, se há falta de ar ou bloqueio no ECG.',
      semRecurso: 'Transferir pela clínica. O ultrassom daqui não afasta.',
      fonte: fontes(F.duke, RAC)
    },
    {
      id: 'urina', nome: 'Urina tipo 1', paraCasa: true, prioridade: 'pedir',
      se: function (ctx) { return lab(ctx, 'urina_piocitos') === null && (quadroUm(ctx, ['pielonefrite', 'sepse', 'neutropenia_febril', 'infeccao_puerperal', 'foco_abdominal']) || flag(ctx, 'rf_idoso') || flag(ctx, 'rf_cateter') || semFocoTresDias(ctx) || longa(ctx) || (gestante(ctx) && !chama('gripal', ctx))); },
      motivo: motivo([
        ['pielonefrite', 'Pus na urina apoia o rim como foco.'],
        [longa, 'Sangue e proteína na urina, com febre longa, apontam endocardite ou doença do rim.'],
        [gestante, 'Na gestação, o ureter comprimido deixa a bactéria subir com pouco sintoma.'],
        [function (ctx) { return flag(ctx, 'rf_idoso'); }, 'No idoso, o foco urinário pode não arder.']
      ], 'O foco urinário é comum e fácil de tratar.'),
      muda: 'Com sintoma ou Giordano: trata o rim. Sem sintoma, pus na urina não encerra a busca.',
      seNormal: 'Menos de 5 piócitos por campo torna infecção improvável, menos em mulher idosa, neutropenia ou rim obstruído.',
      quando: 'Jato médio, depois de limpar. Antes do antibiótico.',
      semRecurso: 'Fita: nitrito e leucócito. Com ardor e Giordano, tratar pela clínica.',
      fonte: fontes(F.piuria, RAC)
    },
    {
      id: 'urocultura', nome: 'Urocultura, antes do antibiótico', prioridade: 'pedir',
      se: function (ctx) { var p = lab(ctx, 'urina_piocitos'); return quadro(ctx, 'pielonefrite') || quadro(ctx, 'neutropenia_febril') || (quadro(ctx, 'sepse') && (p === null || p >= 5)) || (gestante(ctx) && p !== null && p >= 5); },
      motivo: 'Mostra a bactéria e o que ainda funciona contra ela. A resistência ao ciprofloxacino é comum.',
      muda: 'Resistente ao que foi dado: trocar no retorno.',
      seNormal: 'Negativa depois de antibiótico não afasta.',
      quando: 'Antes da primeira dose. Ver o resultado no retorno de 48 a 72 horas.',
      semRecurso: 'Tratar e encurtar o retorno: 48 horas.',
      fonte: fontes(F.neutro, RAC)
    },
    {
      id: 'puncao_articular', nome: 'Punção da junta: células, Gram e cultura', prioridade: 'pedir',
      se: function (ctx) { return flag(ctx, 'rf_junta'); },
      motivo: 'Só o líquido separa pus de gota.',
      muda: 'Purulento: lavagem da junta e antibiótico na veia.',
      seNormal: 'Gram negativo não afasta artrite séptica.',
      quando: 'Hoje, antes do antibiótico, se ele está estável.',
      semRecurso: 'Ortopedia hoje. Ácido úrico no sangue não resolve a dúvida.',
      fonte: RAC
    },
    {
      id: 'puncao_lombar', nome: 'Punção lombar, na referência', prioridade: 'considerar',
      se: function (ctx) { return quadro(ctx, 'meningite') || flag(ctx, 'rf_meningite_aberta'); },
      motivo: 'O líquor diz se é bactéria, vírus ou fungo. Não decide a primeira dose.',
      muda: 'Define o antibiótico final. Como ler o resultado: capítulo de cefaleia.',
      seNormal: 'Muito cedo pode vir normal.',
      quando: 'Depois do antibiótico, se houver demora. Púrpura, choque, plaqueta muito baixa ou anticoagulante: adiar.',
      semRecurso: 'Dexametasona, ceftriaxona e transferência.',
      fonte: RAC
    }
  );

  // ---------- Imagem ----------
  pedir.push(
    {
      id: 'rx_torax', nome: 'Radiografia de tórax', paraCasa: true, prioridade: 'pedir',
      se: function (ctx) { return quadroUm(ctx, ['pneumonia', 'hantavirose', 'neutropenia_febril']) || emAlgum('srag', ctx) || flag(ctx, 'rf_idoso') || longa(ctx) || (quadro(ctx, 'sepse') && !quadroUm(ctx, ['pielonefrite', 'foco_abdominal', 'infeccao_puerperal'])) || (respira(ctx) && respondeuInicio(ctx)) || (quadro(ctx, 'leptospirose') && sim(ctx, 'tosse')); },
      motivo: motivo([
        ['hantavirose', 'Na hantavirose, o plasma enche os dois pulmões em horas, com coração de tamanho normal.'],
        ['leptospirose', 'Mancha nos dois pulmões na leptospirose é sangue no alvéolo, mesmo sem escarro vermelho.'],
        ['neutropenia_febril', 'Sem neutrófilo, a pneumonia quase não dá ruído.'],
        ['pneumonia', 'Confirma a pneumonia e mostra derrame ou cavidade, que mudam a conduta.'],
        [dengueForte, 'Procura derrame na pleura, que põe a dengue no grupo C.'],
        [longa, 'Na febre longa, procura tuberculose e gânglio no meio do tórax.'],
        [function (ctx) { return emAlgum('srag', ctx); }, 'Separa vírus no alvéolo de bactéria por cima da gripe.']
      ], 'Procura o foco no pulmão, que no idoso e no grave pode não aparecer na ausculta.'),
      muda: 'Derrame grande: puncionar. Cavidade: máscara e escarro. Infiltrado dos dois lados com galpão ou enchente: terapia intensiva e pouco soro.',
      seNormal: 'Não afasta pneumonia no começo, na desidratação nem na neutropenia. Na hantavirose, pode ser normal antes de faltar o ar.',
      quando: 'Hoje. Repetir se a saturação cair. Pneumonia que melhora não precisa repetir logo.',
      semRecurso: 'Pneumonia com ausculta típica: tratar sem ela. O ultrassom ajuda a ver derrame e linhas B. Saturação baixa: transferir.',
      fonte: fontes(F.sbpt, F.hanta, F.lepto, F.dengue, F.neutro, RAC)
    },
    {
      id: 'us_abdome', nome: 'Ultrassom de abdome', prioridade: 'pedir',
      se: function (ctx) { return quadroUm(ctx, ['foco_abdominal', 'infeccao_puerperal']) || flag(ctx, 'rf_amarelo'); },
      motivo: motivo([
        ['infeccao_puerperal', 'Procura resto de placenta e coleção no útero.'],
        [function (ctx) { return sim(ctx, 'ictericia_urina') || alterado(ctx, 'ictericia'); }, 'Olho amarelo com febre: via biliar dilatada é colangite. Sem dilatação, sobe leptospirose ou hepatite.']
      ], 'Procura vesícula inflamada, apêndice, abscesso ou líquido.'),
      muda: 'Via biliar dilatada: drenagem. Resto no útero: esvaziar. Coleção: cirurgia.',
      seNormal: 'Não afasta apendicite nem colangite no começo.',
      quando: 'Hoje, depois do antibiótico.',
      semRecurso: 'Convexo à beira do leito: vesícula com parede grossa, líquido livre, útero com conteúdo. Transferir pela clínica.',
      fonte: RAC
    },
    {
      id: 'us_rim', nome: 'Ultrassom dos rins', prioridade: 'considerar',
      se: function (ctx) { return quadro(ctx, 'pielonefrite'); },
      motivo: 'Pus com saída fechada não melhora com antibiótico.',
      muda: 'Rim dilatado: urologia hoje.',
      seNormal: 'Pedra no ureter pode não aparecer. Se a febre passar de 72 horas de antibiótico, tomografia.',
      quando: 'Hoje, se há pedra prévia, cólica, rim único, homem, gestante ou sepse. Mulher jovem que melhora: não precisa.',
      semRecurso: 'Convexo no flanco, comparando os lados. Suspeita forte: transferir.',
      fonte: RAC
    }
  );

  // ---------- Febre longa e pele que pede sorologia ----------
  pedir.push(
    {
      id: 'hiv_sifilis', nome: 'Teste rápido de HIV e sífilis', paraCasa: true, prioridade: 'pedir',
      se: function (ctx) { return (longa(ctx) || (alterado(ctx, 'exantema_palmas') && !quadro(ctx, 'febre_maculosa')) || (alterado(ctx, 'exantema_exame') && alterado(ctx, 'linfonodos'))) && !(tem(ctx, 'hiv') && !alterado(ctx, 'exantema_palmas')); },
      motivo: motivo([
        [function (ctx) { return alterado(ctx, 'exantema_palmas'); }, 'Mancha em palma e planta é sífilis até testar. HIV recente dá febre, íngua e mancha.']
      ], 'As duas doenças dão febre longa com pouco sinal e têm tratamento.'),
      muda: 'Sífilis positiva: penicilina e notificação. HIV positivo: febre longa vira busca de tuberculose, criptococo e pneumocistose.',
      seNormal: 'HIV recente pode ter teste rápido negativo: repetir em 30 dias (prazo não confirmado nesta rodada), ou carga viral se a suspeita é forte.',
      quando: 'Hoje. Conversar a sós e pedir consentimento.',
      semRecurso: 'A unidade básica faz no mesmo dia. Sair com data marcada.',
      fonte: fontes(F.longa, RAC)
    },
    {
      id: 'vhs_pcr', nome: 'VHS e PCR', paraCasa: true, prioridade: 'pedir',
      se: longa,
      motivo: 'Na febre longa, mostram se há inflamação de verdade e quanto insistir na busca.',
      muda: 'Altas: seguir investigando até achar. Normais, com exame normal: medir a temperatura em casa e reavaliar.',
      seNormal: 'Não afastam sozinhas linfoma nem remédio.',
      quando: 'Com a primeira coleta. Não repetir todo dia.',
      semRecurso: 'Não faz falta hoje.',
      fonte: fontes(F.longa, RAC)
    },
    {
      id: 'enzimas_hepatites', nome: 'TGO, TGP, creatinina e sorologias de hepatite', paraCasa: true, prioridade: 'pedir',
      se: longa,
      motivo: 'Hepatite pode dar febre por semanas antes de o olho amarelar.',
      muda: 'Enzima alta: hepatite, mononucleose, remédio ou tuberculose no fígado.',
      seNormal: 'Tira o fígado como foco principal.',
      quando: 'Nesta semana. Antes, se houver icterícia.',
      semRecurso: 'Teste rápido de hepatite B e C na unidade básica.',
      fonte: fontes(F.longa, RAC)
    },
    {
      id: 'escarro_tb', nome: 'Escarro para tuberculose', paraCasa: true, prioridade: 'pedir',
      se: function (ctx) { return sim(ctx, 'tosse') && r(ctx, 'inicio') === 'mais_21_dias'; },
      motivo: 'Tosse de 3 semanas com febre é tuberculose até testar.',
      muda: 'Positivo: tratamento, máscara e exame de quem mora junto.',
      seNormal: 'Um negativo não afasta: repetir com escarro bom.',
      quando: 'Hoje e na manhã seguinte. Máscara desde a sala de espera.',
      semRecurso: 'Pote na mão e unidade básica amanhã. Sem quinolona até lá: ela esconde a tuberculose.',
      fonte: RAC
    }
  );

  // ---------- Não pedir ----------
  // A tela destaca nome e motivo: o essencial fica no motivo.
  function np(id, nome, se, mot, quando, fonte) {
    return { id: id, nome: nome, prioridade: 'nao_pedir', se: se, motivo: mot, muda: 'Nada hoje.', seNormal: 'Resultado normal não acrescenta segurança.', quando: quando, semRecurso: 'Não faz falta.', fonte: fonte };
  }
  function dengueCedo(ctx) { return dengue(ctx) && r(ctx, 'inicio') === 'ate_2_dias'; }
  pedir.push(
    np('np_gripe', 'Hemograma, PCR, hemocultura e radiografia na gripe simples',
      function (ctx) { return agora(ctx, 'influenza_covid') && !emAlgum('srag', ctx) && benigno(ctx); },
      'Pulmão limpo e saturação boa. Nenhum desses separa vírus de bactéria melhor que o seu exame. PCR sobe na gripe e leva a antibiótico à toa. Se pode estar grávida, teste: gestação vira risco e pede oseltamivir.',
      'Falta de ar, saturação caindo ou febre que volta depois de melhorar: aí radiografia.', RAC),
    np('np_virose', 'Hemograma, PCR, hemocultura e sorologias na virose curta',
      function (ctx) { return agora(ctx, 'virose_inespecifica') && benigno(ctx); },
      'Vitais, pele, nuca e perfusão normais já respondem. Hemograma do primeiro dia vem normal até na sepse e na dengue, e dá falsa segurança. O que protege é o retorno.',
      'Febre que passa de 3 dias, mancha, corpo moído ou sinal de alarme: hemograma e novo exame.', RAC),
    np('np_garganta', 'Hemograma, PCR, ASLO e teste de estreptococo na garganta de escore baixo',
      function (ctx) { var m = valor('mcisaac', ctx); return agora(ctx, 'faringoamigdalite') && !chama('abscesso', ctx) && num(m) !== null && m <= 1 && benigno(ctx); },
      'Com 0 ou 1 ponto, a chance de estreptococo é menor que 10%: nem o teste é preciso. ASLO mostra infecção passada, não a de hoje.',
      'Sem melhora em 3 dias, íngua por todo lado ou muito cansaço: hemograma, pensando em mononucleose.', fontes(F.garganta, RAC, 'ASLO: não consta no protocolo aberto')),
    np('np_garganta_sangue', 'Hemograma, PCR e ASLO para decidir antibiótico na garganta',
      function (ctx) { var m = valor('mcisaac', ctx); return agora(ctx, 'faringoamigdalite') && !chama('abscesso', ctx) && num(m) !== null && m >= 2 && benigno(ctx); },
      'Quem decide é o escore e o teste na amígdala. Leucócito alto acontece também no vírus, e ASLO mostra infecção passada.',
      'Suspeita de mononucleose: hemograma e função do fígado.', fontes(F.garganta, RAC, 'ASLO: não consta no protocolo aberto')),
    np('np_sem_foco', 'Hemocultura, PCR e pacote de sorologias na febre curta sem foco',
      function (ctx) { return agora(ctx, 'sem_foco') && curta(ctx); },
      function (ctx) {
        return 'Está bem e com exame normal: a hemocultura quase só acha contaminação da pele, e sorologia na primeira semana vem negativa mesmo na doença.' +
          (r(ctx, 'inicio') === 'ate_2_dias' ? ' Hemograma e urina ficam para o 3º dia, se a febre seguir.' : ' Hemograma e urina bastam hoje.');
      },
      'Calafrio de bater o queixo, prótese, droga na veia, cateter ou piora: hemocultura.', RAC),
    np('np_dengue_igm_cedo', 'Sorologia da dengue antes do 6º dia', dengueCedo,
      'O corpo ainda não fez anticorpo. Negativa agora não afasta e pode enganar. Nesta fase, serve NS1 ou RT-PCR.',
      'Do 6º dia em diante.', F.dengue),
    np('np_dengue_a', 'Coagulograma, TGO, TGP e ultrassom na dengue grupo A',
      function (ctx) { return dengueA(ctx) && benigno(ctx); },
      'Sem alarme, não mudam a conduta: líquido, retorno e olho no dia em que a febre baixar. Plaqueta baixa sozinha também não interna nem pede transfusão.',
      'Sinal de alarme: hemograma, albumina, TGO, TGP e imagem, já no hospital.', fontes(F.dengue, RAC, 'Plaqueta abaixo de 100.000 segura a alta neste app (regra do app)')),
    np('np_sorologia_espera', 'Esperar sorologia para tratar leptospirose ou maculosa',
      function (ctx) { return quadroUm(ctx, ['leptospirose', 'febre_maculosa']); },
      'A sorologia fica positiva depois que a hora de tratar já passou. Colher para a vigilância, sim. Esperar o resultado, não.',
      'O antibiótico começa hoje, pela suspeita.', fontes(F.lepto, F.maculosa, F.maculosa26)),
    np('np_malaria_sorologia', 'Sorologia de malária', malaria,
      'Não separa infecção de agora de uma antiga. O que vale é ver o parasita: gota espessa ou teste rápido.',
      'Nunca para decidir tratamento.', F.malaria),
    np('np_marcador_sepse', 'PCR ou procalcitonina para decidir o antibiótico na sepse',
      function (ctx) { return quadro(ctx, 'sepse'); },
      'A decisão é clínica. A diretriz de 2026 sugere não usar procalcitonina para começar o antibiótico, e a PCR sobe em qualquer inflamação.',
      'A procalcitonina pode ajudar o hospital a parar o antibiótico, não a começar.', fontes(F.ssc, F.sbpt, RAC)),
    np('np_pneumonia', 'Hemocultura, cultura de escarro, PCR e tomografia na pneumonia leve',
      function (ctx) { return agora(ctx, 'pneumonia') && chama('pneumoniaCasa', ctx) && !grave(ctx) && !imuno(ctx) && !algumaFlag(ctx); },
      'Na pneumonia tratada em casa, a SBPT diz que procurar o germe não é necessário. Radiografia, se houver, basta.',
      'Sem melhora em 72 horas, internação ou defesa baixa. Tosse de 3 semanas: escarro para tuberculose.', fontes(F.sbpt, RAC)),
    np('np_pele', 'Hemocultura, cultura da pele, hemograma e ultrassom na erisipela simples',
      function (ctx) { return agora(ctx, 'erisipela_celulite') && !emAlgum('necrotizante', ctx) && benigno(ctx); },
      'O diagnóstico é do olho, e a cultura da pele acha a flora normal. Marcar a borda com caneta informa mais.',
      'Pus para drenar: cultura. Perna inchada além da mancha: ultrassom das veias. Dor desproporcional: cirurgia, sem esperar exame.', RAC)
  );

  // ---------- Interpretação do que o médico digita ----------
  // Com valor normal, a tela mostra só as frases de "falseia" que contêm "normal" ou "escond".
  interpretar.push(
    {
      id: 'hematocrito', nome: 'Hematócrito', unidade: '%', passo: 0.1,
      // Na suspeita de dengue, o limite de cima é o do febre.js: 50 no homem, 44 na mulher (regra do app).
      faixa: function (ctx) { return chama('dengueSuspeita', ctx) ? faixaSexo(ctx, [40.4, 50], [36.8, 44]) : faixaSexo(ctx, [40.4, 52.4], [36.8, 47.7]); },
      alto: 'Na dengue, pode ser plasma que saiu do vaso. Até 53 no homem e 48 na mulher: hidratar por boca e repetir em 2 horas. Acima disso, ou subindo: grupo C, soro na veia. Com galpão e plaqueta baixa: hantavirose, e aí pouco soro. Fora disso: desidratação, tabagismo ou doença do pulmão.',
      baixo: 'Anemia ou sangramento. Na dengue, se cai e ele piora, está sangrando. Na malária, hemácia rompida. Na febre longa: endocardite, linfoma ou tuberculose. Na gestante, parte é diluição.',
      falseia: 'Normal pode esconder vazamento em quem era anêmico ou está grávida: comparar com exame antigo e com o próximo. Média do Ministério: 42 na mulher e 46 no homem, com variação de 6 a 7. Soro dilui. Garrote demorado concentra.',
      critico: { abaixo: 19, acima: 61, fonte: F.critico },
      fonte: fontes(F.hemograma, F.dengue, F.hanta, F.gestacao, RAC, 'Na dengue, acima de 50 e 44 é limite para repetir em 2 horas; acima de 53 e 48 (topo da faixa do Ministério) é sinal de alarme. Uso dos cortes: regra do app. O manual não dá percentual de hemoconcentração no trecho lido; o de hantavirose usa acima de 45')
    },
    {
      id: 'plaquetas', nome: 'Plaquetas', unidade: '/mm³', passo: 1000,
      faixa: porSexo([143000, 315000], [145000, 337000]),
      alto: 'Inflamação, infecção que melhora ou falta de ferro. Na febre longa, pensar em tuberculose e abscesso.',
      baixo: 'Dengue é a mais comum, e quem guia o soro é o hematócrito. Abaixo de 100.000 o app segura a alta e, fora da dengue, conta como sepse. Com enchente, carrapato, viagem ou galpão: leptospirose, maculosa, malária ou hantavirose. Abaixo de 50.000 na febre amarela: grave. Gestante com pressão alta: HELLP.',
      falseia: 'Normal nos primeiros dias não afasta dengue nem maculosa. O anticoagulante do tubo (EDTA) junta plaquetas e dá valor falso baixo: ver a lâmina ou repetir em citrato. Quimioterapia e heparina derrubam.',
      critico: { abaixo: 25000, acima: 984000, fonte: F.critico },
      fonte: fontes(F.hemograma, F.dengue, F.amarela, F.hanta, F.maculosa, F.pseudoPlaq, RAC, 'Corte de 100.000 para alta: regra do app')
    },
    {
      id: 'leucocitos', nome: 'Leucócitos', unidade: '/mm³', passo: 100,
      // Limite de baixo de 4.000: o mesmo que o febre.js usa na dengue e a nota da leptospirose.
      faixa: function (ctx) { return gestante(ctx) ? { min: 4000, max: 12000 } : faixaSexo(ctx, [4000, 9700], [4000, 9900]); },
      alto: 'Bactéria é a primeira ideia, se há foco. Fala contra dengue simples. Com enchente e acima de 10.000: aviso na leptospirose. Com galpão: hantavirose. Corticoide, dor e vômito também elevam. Muito alto com anemia e plaqueta baixa: leucemia.',
      baixo: 'Combina com dengue e outros vírus, e conta como item da suspeita. Com quimioterapia: digite os neutrófilos e trate já. Com mau estado geral: sepse que esgotou a medula. Também na maculosa, na malária, na tifoide e no HIV.',
      falseia: 'Normal não afasta sepse, meningite nem pneumonia, sobretudo no idoso e na defesa baixa. Na gestação, de 9.000 a 12.000 é esperado; no parto e nos primeiros dias depois dele, pode passar de 20.000 sem infecção. Pessoas saudáveis podem ter de 2.800 a 4.000, pela pesquisa brasileira.',
      critico: { abaixo: 1300, acima: 57000, fonte: F.critico },
      fonte: fontes(F.hemograma, F.lepto, F.hanta, F.gestacao, RAC, 'Limite de 4.000 na dengue: o manual cita leucopenia sem número')
    },
    {
      id: 'neutrofilos', nome: 'Neutrófilos, valor absoluto (não a porcentagem)', unidade: '/mm³', passo: 100,
      faixa: fixa(1500, null),
      alto: 'Não se aplica.',
      baixo: 'Abaixo de 500 com febre: neutropenia febril, antibiótico em 1 hora, mesmo que ele esteja bem. De 500 a 1.000 com quimioterapia recente: tratar igual, porque ainda vai cair. De 1.000 a 1.500: vírus, remédio ou característica da pessoa; repetir.',
      falseia: 'Se o laudo traz só porcentagem, multiplicar pelo total: 60% de 5.000 são 3.000. Somar segmentados e bastões. Normal hoje, poucos dias depois da quimioterapia, pode esconder a queda que vem. Dipirona e outros remédios podem derrubar.',
      critico: { abaixo: 500, acima: null, fonte: fontes('Definição de neutropenia febril', F.neutro) },
      fonte: fontes(F.neutro, RAC, 'Limite de 1.500: corte usual, não confirmado nesta rodada')
    },
    {
      id: 'creatinina', nome: 'Creatinina', unidade: 'mg/dL', passo: 0.01,
      faixa: function (ctx) { return gestante(ctx) ? { min: null, max: 0.7 } : faixaSexo(ctx, [0.69, 1.25], [0.53, 1.05]); },
      alto: 'Rim com pouco sangue ou rim doente. Acima de 2,0 sem doença renal: disfunção, conduzir como sepse. Com enchente: leptospirose, e 4 ou mais indica diálise. Com mata e sem vacina: 1,3 é forma moderada e 2 é grave. Ajustar a dose dos remédios e não usar anti-inflamatório.',
      baixo: 'Pouca massa muscular ou gestação. Não é problema.',
      falseia: 'Normal no idoso magro pode esconder rim ruim. Demora horas para subir. Na gestante o esperado é de 0,5 a 0,7: valor normal de adulto já pode ser alto.',
      critico: { abaixo: null, acima: 7.2, fonte: F.critico },
      fonte: fontes(F.creatinina, F.gestacao, F.lepto, F.amarela, F.sepseHc, RAC)
    },
    {
      id: 'bilirrubina_total', nome: 'Bilirrubina total', unidade: 'mg/dL', passo: 0.1,
      faixa: fixa(0, 1.0),
      alto: 'Com febre, nunca é virose simples. Direta alta: leptospirose, via biliar entupida, hepatite ou sepse. Indireta alta: malária ou outra hemólise. Acima de 2, o app segura a alta. Mata sem vacina: febre amarela grave.',
      baixo: 'Sem significado no plantão.',
      falseia: 'Normal não afasta leptospirose: a maioria não fica amarela. Jejum e febre elevam a indireta na síndrome de Gilbert. Cirrótico já tem valor alto: comparar. Hemólise e luz no tubo alteram.',
      critico: { abaixo: null, acima: 15, fonte: F.critico },
      fonte: fontes(F.nbme, F.bioq, F.lepto, F.amarela, F.sepseHc, RAC)
    },
    {
      id: 'tgo', nome: 'TGO (AST)', unidade: 'U/L', passo: 1,
      faixa: porSexo([0, 38], [0, 32]),
      alto: 'Um pouco alta: dengue, chikungunya, leptospirose, maculosa ou mononucleose. A partir de 500 com mata e sem vacina: febre amarela moderada, internar. 2.000 ou mais: grave. Maior que a TGP: febre amarela, álcool ou músculo. Muito alta: sem paracetamol.',
      baixo: 'Sem significado no plantão.',
      falseia: 'Normal nos primeiros dias não afasta febre amarela: repetir em até 24 horas. Hemólise do tubo, injeção no músculo e convulsão elevam. Na gestação o normal é o mesmo: alta com pressão alta é HELLP.',
      critico: { abaixo: null, acima: 1000, fonte: F.critico },
      fonte: fontes(F.bioq, F.amarela, F.maculosa, F.chik, F.hemolise, F.gestacao, RAC)
    },
    {
      id: 'tgp', nome: 'TGP (ALT)', unidade: 'U/L', passo: 1,
      faixa: porSexo([0, 41], [0, 31]),
      alto: 'Mais própria do fígado. Nos milhares: hepatite, febre amarela ou paracetamol em excesso. Pouco alta com olho muito amarelo: leptospirose ou via biliar. Na febre amarela, os cortes de 500 e 2.000 valem também para ela.',
      baixo: 'Sem significado no plantão.',
      falseia: 'Normal cedo não afasta febre amarela nem hepatite que começa. Gordura no fígado e remédios de uso diário já elevam um pouco: comparar com exame antigo.',
      critico: { abaixo: null, acima: 1000, fonte: F.critico },
      fonte: fontes(F.bioq, F.amarela, RAC)
    },
    {
      id: 'sodio', nome: 'Sódio', unidade: 'mEq/L', passo: 1,
      faixa: fixa(136, 146),
      alto: 'Falta água: idoso que não bebe, febre alta ou diabetes descompensado. Corrigir devagar.',
      baixo: 'Pneumonia, meningite, maculosa, vômito e diurético são as causas da febre no plantão. Abaixo de 130 o app segura a alta. Com confusão ou convulsão: emergência. Pressão baixa e corticoide parado: crise adrenal.',
      falseia: 'Glicose alta dilui o sódio. Triglicerídeo muito alto dá valor falso em alguns aparelhos. Soro e diurético mudam em horas. Normal não afasta nenhuma das infecções.',
      critico: { abaixo: 121, acima: 159, fonte: F.critico },
      fonte: fontes(F.nbme, F.pseudoNa, RAC, 'Corte de 130: regra do app')
    },
    {
      id: 'lactato', nome: 'Lactato (em mmol/L)', unidade: 'mmol/L', passo: 0.1,
      faixa: fixa(null, 2),
      alto: 'Tecido com pouco sangue: conta como disfunção na sepse. Tratar, reavaliar perfusão e repetir para ver se cai. Também sobe com convulsão, salbutamol, adrenalina, fígado doente e metformina. Na malária, é sinal de gravidade.',
      baixo: 'Sem significado no plantão.',
      falseia: 'Conferir a unidade: se o laudo vem em mg/dL, dividir por 9 antes de digitar (18 mg/dL são 2 mmol/L). Normal não afasta sepse nem choque da dengue. Garrote longo e tubo parado elevam.',
      critico: { abaixo: null, acima: 3.9, fonte: fontes(F.critico, 'A lista traz 35,5 mg/dL, convertido aqui para cerca de 3,9 mmol/L') },
      fonte: fontes(F.sepseHc, F.ssc, F.malaria, RAC)
    },
    {
      id: 'urina_piocitos', nome: 'Urina: piócitos por campo', unidade: '/campo', passo: 1,
      faixa: fixa(0, 4),
      alto: 'Inflamação na urina. Com ardor, Giordano ou calafrio: rim ou próstata. Sem sintoma urinário, não encerra a busca: só cerca de um terço dos positivos tinha infecção. Gestante: pedir urocultura.',
      baixo: 'Não se aplica.',
      falseia: 'Normal torna infecção urinária improvável, mas neutropenia e rim obstruído podem esconder, e na mulher idosa afasta menos. Corrimento contamina. Se o laudo vem por mL, não digitar aqui: usar a referência dele.',
      critico: NC_CRITICO,
      fonte: fontes(F.piuria, RAC)
    }
  );

  RR.exames[ID] = { pedir: pedir, interpretar: interpretar };
})();
