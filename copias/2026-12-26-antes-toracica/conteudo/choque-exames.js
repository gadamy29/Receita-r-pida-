window.RR = window.RR || {}; RR.queixas = RR.queixas || {}; RR.exames = RR.exames || {}; RR.documentos = RR.documentos || {};

// Hipotensão ou má perfusão (adulto): exames a pedir e interpretação.
// Tudo "a conferir" até o médico aprovar. Referência do laudo local sempre vence a daqui.
// Nenhum exame deste arquivo atrasa a reanimação.
// "Escolha operacional" = regra só para mostrar ou esconder o exame na tela; não é corte de diretriz.
(function () {
  'use strict';

  // ---------- Fontes ----------
  // Abertas para este capítulo em 26/12/2026.
  var F = {
    ssc2026: 'Surviving Sepsis Campaign, adultos, 2026 (https://www.sccm.org/clinical-resources/guidelines/guidelines/surviving-sepsis-campaign-international-guidelines-for-management-of-sepsis-and-septic-shock-2026)',
    andromeda: 'ANDROMEDA-SHOCK, JAMA, 2019 (https://pmc.ncbi.nlm.nih.gov/articles/PMC6439620)',
    andromeda2: 'ANDROMEDA-SHOCK-2, JAMA, 2025, pelo resumo do The Bottom Line; original não aberto (https://www.thebottomline.org.uk/blog/ebm/andromeda-shock2-personalized-hemodynamic-resuscitation/)',
    trauma: 'Diretriz europeia de sangramento no trauma, 6ª edição, Crit Care, 2023 (https://pmc.ncbi.nlm.nih.gov/articles/PMC9977110/)',
    fluidos: 'The Blood Project, Fluid Shifts After Hemorrhage, 2025 (https://www.thebloodproject.com/fluid-shifts-after-hemorrhage/)',
    ureiaHda: 'Relação BUN/creatinina na hemorragia digestiva, Arch Acad Emerg Med, 2019 (https://pmc.ncbi.nlm.nih.gov/articles/PMC6637801/)',
    adrenal: 'Society for Endocrinology, crise adrenal em adultos, 2016 (https://pmc.ncbi.nlm.nih.gov/articles/PMC5314805)',
    addison: 'Manual MSD, Doença de Addison (https://www.msdmanuals.com/professional/endocrine-and-metabolic-disorders/adrenal-disorders/addison-disease?ruleredirectid=746)',
    sbcDor: 'SBC, Diretriz Brasileira de Dor Torácica na Emergência, 2025 (https://abccardiol.org/wp-content/uploads/2025/09/2025-0620_Diretriz_Dor_Toracica_2025_port.x66747.pdf)',
    escTep: 'Konstantinides e Meyer, resumo da diretriz ESC 2019 de TEP, Intern Emerg Med, 2020 (https://pmc.ncbi.nlm.nih.gov/articles/PMC7467952)',
    vd: 'Manual MSD, Complicações das síndromes coronarianas agudas (https://www.msdmanuals.com/pt/profissional/doenças-cardiovasculares/doença-coronariana/complicações-das-síndromes-coronarianas-agudas)',
    vdNormal: 'Portal Afya, V3R e V4R no infarto de VD, 2018 (https://portal.afya.com.br/cardiologia/ausencia-de-supra-de-st-em-v3r-e-v4r-descarta-iam-de-vd)',
    leucoNormal: 'Seigel et al., J Emerg Med, 2012, pelo resumo do NEJM Journal Watch (https://clinician.nejm.org/normal-white-blood-cell-count-does-not-rule-bacteremia-EM201205110000001)',
    bastoes: 'Bastões com leucócitos normais, Am J Med, 2012 (https://pubmed.ncbi.nlm.nih.gov/22939096/)',
    ectopica: 'ACEP, política clínica de gestação inicial, pelo ACEP Now (https://acepnow.com/article/critical-issues-initial-evaluation-management-patients-presenting-emergency-department-early-pregnancy/2)',
    hcgNeg: 'Sheele et al., ectópica rota com teste de urina negativo, Case Rep Emerg Med, 2016 (https://pmc.ncbi.nlm.nih.gov/articles/PMC5030406)',
    figado: 'Hepatite hipóxica em UTI, 2016 (https://pmc.ncbi.nlm.nih.gov/articles/PMC4938842)',
    brash: 'Sattar et al., síndrome BRASH, Cureus, 2020 (https://pmc.ncbi.nlm.nih.gov/articles/PMC7075507)',
    dengue: 'Ministério da Saúde, Dengue: diagnóstico e manejo clínico, 2024 (https://portaldeboaspraticas.iff.fiocruz.br/wp-content/uploads/2024/02/dengue-manejo-clinico.pdf)',
    transfusao: 'HC-UFMG, PR 307, Transfusão em situações de emergência, 2022 (https://www.gov.br/hubrasil/pt-br/hospitais-universitarios/regiao-sudeste/hc-ufmg/saude/protocolos-assistenciais-hc-ufmg-ebserh/PR_307_Transfusao_hemocomponentes_situacoes_emergencia_V01.pdf)',
    tampona: 'StatPearls, Cardiac Tamponade, 2023 (https://www.ncbi.nlm.nih.gov/books/NBK431090/)',
    rim: 'Definição e diagnóstico de lesão renal aguda, J Clin Med, 2018 (https://pmc.ncbi.nlm.nih.gov/articles/PMC6211018)',
    pneumo: 'WikEM, Tension pneumothorax, fonte secundária (https://wikem.org/wiki/Tension_pneumothorax)',
    pneumoUs: 'Cochrane, ultrassom e radiografia em decúbito no pneumotórax do trauma, 2020 (https://pubmed.ncbi.nlm.nih.gov/32702777/)',
    piuria: 'Advani et al., Clin Infect Dis, 2024 (https://pmc.ncbi.nlm.nih.gov/articles/PMC11426257)',
    tropoSepse: 'Troponina na sepse, revisão, 2013 (https://pmc.ncbi.nlm.nih.gov/articles/PMC3649176/)',
    capilar: 'Glicemia à beira do leito no choque, 2022 (https://pmc.ncbi.nlm.nih.gov/articles/PMC9758800/)',
    tap: 'HC-UFTM, POP de TAP, versão 2, 2026 (https://www.gov.br/hubrasil/pt-br/hospitais-universitarios/regiao-sudeste/hc-uftm/documentos/procedimentos-e-rotinas-operacionais-padrao/pops/POP.HCUFTMUACAP.011DeterminacaodoTempodeAtivacaodaProtrombinaversao2.pdf)',

    v4r: 'AAFP, Right Ventricular Infarction, 1999 (https://www.aafp.org/pubs/afp/issues/1999/1015/p1727.html)',
    sincope: 'AAFP, resumo da diretriz ACC/AHA/HRS 2017 de síncope, 2018 (https://www.aafp.org/afp/2018/0401/p478)',
    aaa: 'Ultrassom à beira do leito no aneurisma de aorta abdominal, metanálise, J Clin Ultrasound, 2024 (https://pmc.ncbi.nlm.nih.gov/articles/PMC11821468)',
    intox: 'EMCrit IBCC, intoxicação por bloqueador de cálcio e betabloqueador, fonte secundária (https://emcrit.org/ibcc/ccb)',

    // Já verificadas no capítulo de reação alérgica.
    pcdtSca: 'Ministério da Saúde, PCDT Síndromes Coronarianas Agudas (https://www.gov.br/saude/pt-br/assuntos/pcdt/arquivos/2020/pcdt_sindromescoronarianasagudas.pdf)',
    sbd: 'Sociedade Brasileira de Diabetes, Orientações sobre hipoglicemia, 2023 (https://diabetes.org.br/wp-content/uploads/2023/09/Orientacoes_Hipoglicemia_SBD.pdf)',
    hemograma: 'Sá et al., Pesquisa Nacional de Saúde, Rev Bras Epidemiol, 2023 (https://www.scielo.br/j/rbepid/a/NXxrByzkKRdYHjs8dB3Zd5p/?lang=en)',
    creatinina: 'Sá et al., Pesquisa Nacional de Saúde, REME, 2022 (https://periodicos.ufmg.br/index.php/reme/article/view/40192)',
    bioq: 'Arruda e Assis, HU Revista, 2022 (https://docs.bvsalud.org/biblioref/2022/08/1381715/37592-manuscrito-diagramado-162743-1-10-20220811.pdf)',
    nbme: 'NBME, Laboratory Reference Values, 2024 (https://nbme.org/sites/default/files/2024-12/Laboratory_Reference_Values.pdf)',
    mcc: 'Medical Council of Canada, valores de referência, página sem ano (https://mcc.ca/?p=10228)',
    critico: 'HC-UFTM, POP Exames com Resultados Críticos, versão 4, 2026, adaptado do PNCQ 2019 (https://www.gov.br/hubrasil/pt-br/hospitais-universitarios/regiao-sudeste/hc-uftm/documentos/procedimentos-e-rotinas-operacionais-padrao/pops/POP.HCUFTMUACAP.005ComunicacaodeExamescomResultadosCriticosversao4.pdf)',
    potassio: 'AAFP, Potassium Disorders, 2015 (https://www.aafp.org/pubs/afp/issues/2015/0915/p487.pdf)',
    leuco: 'AAFP, Evaluation of Patients with Leukocytosis, 2015 (https://www.aafp.org/pubs/afp/issues/2015/1201/p1004.html)',
    hemolise: 'Interferência da hemólise, EJIFCC, 2020 (https://pmc.ncbi.nlm.nih.gov/articles/PMC7109502)',
    gestacao: 'Manual MSD, Physiology of Pregnancy (https://www.msdmanuals.com/professional/gynecology-and-obstetrics/approach-to-the-pregnant-woman-and-prenatal-care/physiology-of-pregnancy)',
    pseudoNa: 'Pseudohyponatremia, J Clin Med, 2023 (https://pmc.ncbi.nlm.nih.gov/articles/PMC10299669)',
    pseudoPlaq: 'Pseudothrombocytopenia, J Clin Med, 2021 (https://pmc.ncbi.nlm.nih.gov/articles/PMC7915523)',
    pcr: 'StatPearls, C-Reactive Protein (https://www.ncbi.nlm.nih.gov/books/NBK441843/)',
    rabdo: 'Manual MSD, Rabdomiólise (https://www.msdmanuals.com/pt/profissional/distúrbios-geniturinários/lesão-renal-aguda/rabdomiólise)'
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

  // Avaliação atual e as anteriores: quem melhorou não deixa de ter tido o sinal.
  function momentos(ctx) {
    var antes = ctx && Array.isArray(ctx.medidas) ? ctx.medidas : [];
    return [ctx || {}].concat(antes.filter(function (m) { return !!m; }));
  }
  function emAlgum(ctx, teste) { return momentos(ctx).some(teste); }
  function simEm(ctx, ids) {
    return emAlgum(ctx, function (m) {
      return ids.some(function (id) { return parte(m, 'r')[id] === 'sim'; });
    });
  }
  function alteradoEm(ctx, ids) {
    return emAlgum(ctx, function (m) {
      return ids.some(function (id) { return parte(m, 'e')[id] === 'alterado'; });
    });
  }
  function vitalEm(ctx, id, teste) {
    return emAlgum(ctx, function (m) { var v = sv(m, id); return v !== null && teste(v); });
  }

  // Cortes abaixo: escolha operacional, só para mostrar o exame.
  function quedaDaHabitual(ctx) {
    var h = sv(ctx, 'pasHabitual');
    return h !== null && h > 0 && vitalEm(ctx, 'pas', function (p) { return h - p >= 40 || p < 0.7 * h; });
  }
  // Mesmo critério de choque.js: PAS < 90 ou PAM < 65 (a queda da habitual entra em maPerfusao).
  function hipotenso(ctx) {
    return emAlgum(ctx, function (m) {
      var s = sv(m, 'pas'), d = sv(m, 'pad');
      return s !== null && (s < 90 || (d !== null && (s + 2 * d) / 3 < 65));
    });
  }
  function maPerfusao(ctx) {
    return alteradoEm(ctx, ['estado_geral', 'perfusao', 'extremidades', 'livedo', 'neurologico']) ||
      simEm(ctx, ['sincope', 'sintoma_agora', 'diurese_baixa']) ||
      vitalEm(ctx, 'glasgow', function (g) { return g < 15; }) || quedaDaHabitual(ctx);
  }
  var SINTOMAS = ['suspeita_infeccao', 'dor_rasga', 'dor_costas', 'dengue_suspeita', 'dengue_alarme', 'excesso_cardiaco', 'febre_infeccao','sangramento_visivel', 'melena_hematemese', 'trauma_recente', 'vomito_diarreia',
    'dor_toracica', 'dispneia', 'dor_abdominal', 'exposicao_alergeno', 'parou_corticoide', 'excesso_remedio', 'atraso_menstrual'];
  // PA habitualmente baixa, sem sintoma e bem perfundido: exige resposta explícita.
  function habitualBem(ctx) {
    return parte(ctx, 'r').pa_habitual_baixa === 'sim' && nao(ctx, 'sintoma_agora') && normal(ctx, 'perfusao') &&
      !maPerfusao(ctx) && !simEm(ctx, SINTOMAS) &&
      !alteradoEm(ctx, ['abdome', 'toque_retal', 'pulsacao_abdominal', 'us_aorta', 'us_abdome_fast', 'us_derrame', 'us_vd', 'jugulares']) && !febre(ctx) && !spo2Baixa(ctx) && !ritmo(ctx);
  }
  function investigar(ctx) {
    return !habitualBem(ctx) && (maPerfusao(ctx) || hipotenso(ctx));
  }
  function dissecao(ctx) { return simEm(ctx, ['dor_rasga']); }
  // 50 anos: regra do app (relatório de revisão, R6).
  function aneurisma(ctx) {
    var i = idade(ctx);
    return simEm(ctx, ['dor_costas']) || alteradoEm(ctx, ['pulsacao_abdominal', 'us_aorta']) ||
      (i !== null && i >= 50 && (simEm(ctx, ['dor_abdominal', 'sincope']) || investigar(ctx)));
  }
  function dengue(ctx) { return simEm(ctx, ['dengue_suspeita', 'dengue_alarme']); }
  function intoxicado(ctx) { return simEm(ctx, ['excesso_remedio', 'excesso_cardiaco']); }
  function intoxCardiaca(ctx) {
    return simEm(ctx, ['excesso_cardiaco']) ||
      (simEm(ctx, ['excesso_remedio']) && !nao(ctx, 'excesso_cardiaco') && (tem(ctx, 'betabloqueador') || tem(ctx, 'bloqueador_calcio')));
  }
  function febre(ctx) { return vitalEm(ctx, 'tax', function (t) { return t >= 38 || t < 36; }); }
  function infeccao(ctx) { return simEm(ctx, ['febre_infeccao', 'suspeita_infeccao']) || febre(ctx); }
  function spo2Baixa(ctx) { return vitalEm(ctx, 'spo2', function (s) { return s < 94; }); }
  function ritmo(ctx) { return vitalEm(ctx, 'fc', function (f) { return f < 50 || f > 150; }); }
  function sangra(ctx) {
    return simEm(ctx, ['sangramento_visivel', 'melena_hematemese', 'trauma_recente']) ||
      alteradoEm(ctx, ['toque_retal', 'us_abdome_fast']);
  }
  function coracao(ctx) {
    return simEm(ctx, ['dor_toracica']) || alteradoEm(ctx, ['ausculta_cardiaca', 'jugulares', 'us_coracao', 'us_vd', 'us_derrame']) ||
      ritmo(ctx) || (tem(ctx, 'cardiopatia') && investigar(ctx));
  }
  function pulmao(ctx) {
    return simEm(ctx, ['dispneia']) || alteradoEm(ctx, ['ausculta_pulmonar', 'us_pulmao']) || spo2Baixa(ctx);
  }
  function suspeitaTep(ctx) {
    return simEm(ctx, ['dispneia', 'dor_toracica', 'sincope']) || alteradoEm(ctx, ['mmii', 'us_vv_mmii', 'us_vd']) ||
      tem(ctx, 'tev_previo') || tem(ctx, 'cancer_ativo') || tem(ctx, 'cirurgia_recente');
  }
  function adrenal(ctx) { return tem(ctx, 'corticoide_cronico') || simEm(ctx, ['parou_corticoide']); }
  function abdome(ctx) { return simEm(ctx, ['dor_abdominal']) || alteradoEm(ctx, ['abdome', 'us_abdome_fast']); }
  // Até 55 anos: escolha operacional.
  function podeGestar(ctx) {
    var i = idade(ctx);
    if (sexo(ctx) === 'M' || parte(ctx, 'pac').gestante === true) { return false; }
    if (simEm(ctx, ['atraso_menstrual'])) { return true; }
    return sexo(ctx) === 'F' && (i === null || i <= 55);
  }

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
      id: 'glicemia_capilar', nome: 'Glicemia capilar', prioridade: 'pedir',
      se: function (ctx) { return sv(ctx, 'hgt') === null && !habitualBem(ctx); },
      motivo: 'Suor frio, confusão e prostração são iguais na hipoglicemia e no choque. É a causa mais rápida de achar e corrigir. Pode vir junto com sepse, doença do fígado ou crise adrenal.',
      muda: 'Abaixo de 70 mg/dL já se trata; abaixo de 54 mg/dL a ação é imediata. Muito alta, com vômito e respiração funda, sugere cetoacidose: a glicose puxa água para a urina e falta volume.',
      seNormal: 'Afasta hipoglicemia naquele momento. A causa da hipotensão continua em aberto.',
      quando: 'Já, junto com os sinais vitais. Repetir 15 minutos depois de corrigir e se o nível de consciência mudar.',
      semRecurso: 'Rebaixado e sem glicosímetro: tratar como possível hipoglicemia, sobretudo com insulina ou sulfonilureia, e não dar nada pela boca.',
      fonte: fontes(F.sbd, RAC)
    },
    {
      id: 'ecg', nome: 'ECG de 12 derivações', prioridade: 'pedir',
      // Sempre na síncope e na intoxicação, mesmo com pressão normal ou paciente já bem (regra do app).
      se: function (ctx) { return simEm(ctx, ['sincope']) || intoxicado(ctx) || !habitualBem(ctx); },
      motivo: 'Fazer sempre no desmaio e no excesso de remédio, mesmo com o paciente já bem. Mostra se falta bomba: infarto, bloqueio ou taquiarritmia. Também dá pistas de potássio alto (T apiculada, QRS largo), de tamponamento (baixa voltagem) e de excesso de betabloqueador ou bloqueador de cálcio (bradicardia).',
      muda: 'Supra de ST: reperfusão e transferência. Arritmia que explica a hipotensão: tratar o ritmo, não dar mais volume. Bradicardia em quem usa betabloqueador ou bloqueador de cálcio: ver potássio e função renal, porque os três se somam (BRASH).',
      seNormal: 'Não afasta infarto, TEP nem tamponamento. A taquicardia sinusal é resposta ao choque: procurar a causa, não frear o coração. Potássio alto pode vir com ECG sem as alterações clássicas.',
      quando: 'Em até 10 minutos, com a reanimação já em curso. Dor que persiste: repetir a cada 10 a 20 minutos. Repetir também se o ritmo ou o quadro mudar. Na síncope, antes da alta. Na intoxicação, repetir durante a observação, porque QRS, QT e bloqueio podem surgir depois; intervalo conforme o CIATox.',
      semRecurso: 'Usar o monitor ou o desfibrilador para o ritmo; ele não avalia ST com segurança. Dor torácica ou arritmia com hipotensão e sem ECG: transferir.',
      fonte: fontes(F.sbcDor, F.sincope, F.intox, F.potassio, F.tampona, F.brash, RAC)
    },
    {
      id: 'ecg_direitas_posteriores', nome: 'ECG com V3R, V4R e V7 a V9', prioridade: 'considerar',
      se: function (ctx) { return simEm(ctx, ['dor_toracica', 'supra_st', 'supra_inferior']) || alteradoEm(ctx, ['jugulares', 'us_coracao', 'us_vd']); },
      motivo: 'O ECG comum enxerga mal o ventrículo direito e a parede posterior. V3R e V4R: supra em parede inferior (D2, D3, aVF), ou jugular cheia com pulmão limpo. V7 a V9: infra de ST de V1 a V3.',
      muda: 'Supra de 1 mm ou mais em V4R isolado, ou de 0,5 mm ou mais em 2 derivações direitas vizinhas (V3R e V4R), sugere infarto de ventrículo direito. Ele depende do volume que chega: evitar nitrato e diurético e dar volume com cautela. Supra de 0,5 mm ou mais em V7 a V9 confirma infarto posterior: é reperfusão, mesmo sem supra no ECG comum.',
      seNormal: 'Não afasta infarto de ventrículo direito: o supra nas direitas pode ser passageiro.',
      quando: 'Logo depois do ECG comum, antes de qualquer nitrato. Repetir junto com o ECG seriado.',
      semRecurso: 'É o mesmo aparelho, só mudam os eletrodos. V3R e V4R são o espelho de V3 e V4 à direita. V7 a V9 seguem a altura de V6 para as costas. Anotar no papel a posição usada.',
      fonte: fontes(F.sbcDor, F.v4r, F.vd, F.vdNormal, RAC)
    },
    {
      id: 'glicemia_potassio_intox', nome: 'Glicemia capilar e potássio seriados (excesso de betabloqueador ou bloqueador de cálcio)', prioridade: 'pedir',
      se: intoxCardiaca,
      motivo: 'Os dois remédios deixam o coração lento e fraco, mas a glicose ajuda a separar. O bloqueador de cálcio impede o pâncreas de soltar insulina, e a glicose costuma subir. O betabloqueador pode baixar a glicose e esconde o tremor e a taquicardia. O potássio alto soma com o remédio e piora a bradicardia.',
      muda: 'Glicose alta com bradicardia e hipotensão favorece bloqueador de cálcio. Glicose baixa: corrigir já. Potássio alto com alteração no ECG: tratar. Se for usada insulina em dose alta, glicose e potássio caem e precisam de controle próximo.',
      seNormal: 'Não afasta intoxicação. Comprimido de liberação prolongada pode agir horas depois: manter monitor.',
      quando: 'Na chegada e durante toda a observação. Com insulina em dose alta, a fonte aberta usa glicose a cada 15 a 30 minutos até estabilizar e potássio de hora em hora no início. Sem insulina, intervalo conforme o CIATox.',
      semRecurso: 'Glicosímetro e ECG repetidos dão conta do começo. Sem potássio na unidade, não iniciar insulina em dose alta por conta própria: discutir com o CIATox e transferir.',
      fonte: fontes(F.intox, F.brash, F.sbd, RAC)
    },

    // ---------- Sangue ----------
    {
      id: 'hemograma', nome: 'Hemograma com plaquetas', prioridade: 'pedir',
      // Na suspeita de dengue, o item seguinte já inclui o hemograma.
      se: function (ctx) { return (investigar(ctx) || sangra(ctx)) && !dengue(ctx); },
      motivo: 'Dá o ponto de partida para comparar. No sangramento agudo a hemoglobina pode vir normal: saem hemácias e plasma juntos, e a concentração do que sobra não muda. Ela só cai quando a água dos tecidos, ou o soro, dilui o sangue.',
      muda: 'Hemoglobina caindo entre duas coletas: procurar e controlar o sangramento. Hematócrito subindo com febre: plasma vazando, pensar em dengue grave. Plaqueta baixa: risco de sangrar, sepse ou dengue.',
      seNormal: 'Não afasta hemorragia nem sepse. Em um estudo com 289 pacientes com bactéria no sangue, só 48% tinham leucócitos altos e 17% não tinham nem febre nem leucocitose na chegada.',
      quando: 'Junto com o acesso venoso. Repetir se houver suspeita de sangramento; o intervalo exato não foi confirmado, e o que manda é a evolução. Na dengue com choque, hematócrito a cada 2 horas.',
      semRecurso: 'Decidir por história, pulso, enchimento capilar, consciência e diurese. Sangramento com má perfusão não espera hemoglobina para controlar a fonte e transferir.',
      fonte: fontes(F.trauma, F.fluidos, F.leucoNormal, F.dengue)
    },
    {
      id: 'hemograma_dengue', nome: 'Hemograma seriado (hematócrito e plaquetas), TGO, TGP e albumina', prioridade: 'pedir',
      se: dengue,
      motivo: 'Na dengue grave o vaso vaza plasma e as hemácias ficam: o hematócrito sobe antes de a pressão cair. A plaqueta cai junto e ajuda a acompanhar, mas quem mostra o vazamento é o hematócrito. Albumina baixa também indica plasma fora do vaso.',
      muda: 'Hematócrito subindo: repor volume pelas etapas do Ministério da Saúde. Hematócrito caindo com choque que persiste: procurar sangramento. Caindo com melhora e sem sangrar: rever excesso de soro. Plaqueta baixa: suspender AINE e AAS e evitar injeção intramuscular.',
      seNormal: 'Não afasta dengue grave: o vazamento costuma vir quando a febre baixa. Sinal de alarme vale mais que hemograma normal.',
      quando: 'Na chegada. Com sinal de alarme, hematócrito 2 horas após a etapa de volume; com choque, a cada 2 horas. Albumina, TGO e TGP são para sinal de alarme ou choque. Alta só com os cinco critérios do Ministério, entre eles hematócrito estável por 24 horas e plaquetas subindo.',
      semRecurso: 'Com sinal de alarme e sem hemograma no local: iniciar o volume e transferir. Vigiar pressão de pulso menor que 20 mmHg, extremidades, enchimento capilar e diurese. Ultrassom: líquido no abdome ou na pleura. Prova do laço negativa no choque não afasta.',
      fonte: fontes(F.dengue, RAC)
    },
    {
      id: 'tipagem', nome: 'Tipagem sanguínea e prova cruzada', prioridade: 'pedir',
      se: function (ctx) { return sangra(ctx) || (investigar(ctx) && (simEm(ctx, ['atraso_menstrual', 'dor_costas']) || alteradoEm(ctx, ['pulsacao_abdominal', 'us_aorta']))); },
      motivo: 'No choque hemorrágico falta quem carregue oxigênio, e o soro não faz isso. Colher cedo adianta o sangue compatível.',
      muda: 'Permite trocar o sangue de emergência pelo do próprio tipo. Também informa o Rh, que importa na gestante.',
      seNormal: 'Não se aplica: é preparo, não diagnóstico.',
      quando: 'No primeiro acesso, antes de transfundir se for possível. Os testes levam cerca de 1 hora. Com risco iminente de morte, a transfusão não espera.',
      semRecurso: 'Sem banco de sangue: controlar a fonte, avisar o hospital de destino que pode precisar de sangue e transferir cedo. Se houver sangue sem prova cruzada, o protocolo do HC-UFMG usa O negativo na mulher com menos de 50 anos.',
      fonte: fontes(F.transfusao, RAC)
    },
    {
      id: 'creatinina', nome: 'Creatinina', prioridade: 'pedir',
      se: function (ctx) { return investigar(ctx) || intoxicado(ctx); },
      motivo: 'O rim é um dos primeiros a perder sangue no choque. A creatinina mostra se ele já sofreu e quais remédios precisam de ajuste.',
      muda: 'Alta ou subindo: suspender AINE, IECA ou BRA, medir diurese e pesar na decisão de transferir.',
      seNormal: 'Não afasta lesão: ela demora para subir. A diurese costuma avisar antes.',
      quando: 'Na chegada. Repetir se a diurese cair ou se a permanência se prolongar; intervalo exato não confirmado.',
      semRecurso: 'Medir a diurese, com sonda no choque que persiste. Menos de 0,5 mL/kg/h por 6 horas já define lesão renal aguda, mas não espere 6 horas para reagir. Diurético e glicose muito alta mantêm urina mesmo com choque.',
      fonte: fontes(F.rim, RAC)
    },
    {
      id: 'ureia', nome: 'Ureia', prioridade: 'pedir',
      se: investigar,
      motivo: 'Ajuda a ver falta de volume e sangue escondido no tubo digestivo. O sangue digerido é proteína, e o fígado o transforma em ureia. Além disso, com pouco volume o rim reabsorve mais ureia. A creatinina não vem da digestão, por isso pode seguir normal.',
      muda: 'Ureia alta com creatinina normal: perguntar de fezes pretas, fazer toque retal e rever anticoagulante, antiagregante e AINE.',
      seNormal: 'Não afasta hemorragia digestiva. Em um estudo, a relação alta teve sensibilidade de só 20%, com especificidade de 90%.',
      quando: 'Na chegada, junto com a creatinina.',
      semRecurso: 'O toque retal com fezes pretas responde melhor que a ureia.',
      fonte: fontes(F.ureiaHda, RAC)
    },
    {
      id: 'sodio', nome: 'Sódio', prioridade: 'pedir',
      se: investigar,
      motivo: 'Baixo aparece em perda por vômito ou diarreia, diurético, insuficiência cardíaca, cirrose e falta de cortisol. Com potássio alto, lembra crise adrenal: sem aldosterona, o rim perde sal e água e segura potássio.',
      muda: 'Sódio baixo com hipotensão que não responde a volume, em quem usa ou parou corticoide: tratar como crise adrenal sem esperar cortisol. Sódio muito alterado não deve ser corrigido depressa.',
      seNormal: 'Não afasta crise adrenal.',
      quando: 'Na chegada. Repetir durante a correção; intervalo conforme o protocolo do serviço.',
      semRecurso: 'Uso de corticoide, vômito, dor abdominal e hipotensão refratária bastam para suspeitar e tratar crise adrenal.',
      fonte: fontes(F.adrenal, F.addison, RAC)
    },
    {
      id: 'potassio', nome: 'Potássio', prioridade: 'pedir',
      // No excesso de betabloqueador ou bloqueador de cálcio já há o item seriado.
      se: function (ctx) { return (investigar(ctx) || intoxicado(ctx)) && !intoxCardiaca(ctx); },
      motivo: 'Alto, pode parar o coração e deixá-lo lento. Baixo, facilita arritmia. No choque ele sobe porque o rim falha e as células soltam potássio.',
      muda: 'Alto com ECG alterado ou bradicardia: tratar já. Alto com sódio baixo: lembrar crise adrenal. Baixo com arritmia: repor com monitor.',
      seNormal: 'Não afasta crise adrenal. Quem parou corticoide costuma ter falta só de cortisol; a aldosterona continua, e o potássio pode ser normal.',
      quando: 'Na chegada. Repetir depois de tratar e se o ritmo mudar. Na crise adrenal, o potássio cai com a hidratação.',
      semRecurso: 'ECG é o substituto imediato: T apiculada, QRS largo, bradicardia. Doença renal com bradicardia e hipotensão: suspeitar de potássio alto mesmo sem o resultado.',
      fonte: fontes(F.potassio, F.addison, F.adrenal, F.brash)
    },
    {
      id: 'tgo_tgp', nome: 'TGO e TGP', prioridade: 'considerar',
      se: function (ctx) { return investigar(ctx) && !dengue(ctx) && (infeccao(ctx) || abdome(ctx) || coracao(ctx) || tem(ctx, 'hepatopatia') || simEm(ctx, ['excesso_remedio'])); },
      motivo: 'O fígado que ficou com pouco sangue solta TGO e TGP em grande quantidade. Também ajuda na suspeita de dengue grave, hepatite e intoxicação.',
      muda: 'Subida muito grande mostra que o choque já atingiu órgão: reforça a transferência e o cuidado com remédios que o fígado elimina.',
      seNormal: 'Não afasta choque: a alteração pode aparecer depois.',
      quando: 'Na chegada, se houver uma dessas suspeitas. Repetir só se mudar a conduta.',
      semRecurso: 'Não faz falta na primeira hora. Procurar icterícia, dor em hipocôndrio direito e confusão.',
      fonte: fontes(F.figado, F.dengue, RAC)
    },
    {
      id: 'bilirrubinas', nome: 'Bilirrubinas', prioridade: 'considerar',
      se: function (ctx) { return investigar(ctx) && (tem(ctx, 'hepatopatia') || (infeccao(ctx) && (abdome(ctx) || alteradoEm(ctx, ['pele', 'mucosas'])))); },
      motivo: 'Febre, icterícia e hipotensão sugerem infecção das vias biliares. A bilirrubina direta sobe quando a bile não desce.',
      muda: 'Direta alta com infecção: além de antibiótico, a via biliar precisa ser drenada. Transferir para serviço com cirurgia ou endoscopia.',
      seNormal: 'Não afasta colecistite nem outro foco abdominal.',
      quando: 'Na chegada, se houver icterícia, doença hepática ou dor em hipocôndrio direito com infecção.',
      semRecurso: 'Olhar a esclera na luz natural, a cor da urina e das fezes. O ultrassom convexo procura cálculo, parede espessa e via biliar dilatada.',
      fonte: RAC
    },
    {
      id: 'tap_inr', nome: 'TAP com INR', prioridade: 'considerar',
      se: function (ctx) { return sangra(ctx) || (investigar(ctx) && (tem(ctx, 'anticoagulante') || tem(ctx, 'hepatopatia') || infeccao(ctx))); },
      motivo: 'Mostra se o sangue demora a coagular por varfarina, fígado que não produz fatores ou consumo na sepse e na hemorragia.',
      muda: 'Alargado com sangramento: reverter o anticoagulante conforme o remédio e avisar o destino que pode faltar plasma.',
      seNormal: 'INR normal não garante coagulação normal em quem usa rivaroxabana, apixabana ou dabigatrana: perguntar o horário da última dose.',
      quando: 'Na chegada se há sangramento, anticoagulante, hepatopatia ou sepse. Repetir depois de reverter.',
      semRecurso: 'Perguntar nome, dose e horário do anticoagulante. Sangramento em gengiva, urina ou punção vale como sinal clínico.',
      fonte: fontes(F.trauma, F.tap, RAC)
    },
    {
      id: 'pcr', nome: 'PCR', prioridade: 'considerar',
      se: function (ctx) { return investigar(ctx) && infeccao(ctx); },
      motivo: 'Mede inflamação, não infecção. Serve mais para acompanhar do que para decidir a primeira hora.',
      muda: 'Muito pouco agora. Alta reforça a busca do foco; baixa não segura o antibiótico no choque com suspeita de infecção.',
      seNormal: 'Não afasta sepse: demora horas para subir. A diretriz de 2026 orienta não confirmar nem afastar sepse com um exame só.',
      quando: 'Junto com a primeira coleta. Não repetir no mesmo plantão sem motivo.',
      semRecurso: 'Não faz falta. Suspeita clínica de infecção com choque já indica antibiótico.',
      fonte: fontes(F.ssc2026, F.pcr)
    },
    {
      id: 'troponina', nome: 'Troponina seriada', prioridade: 'considerar',
      se: function (ctx) { return !habitualBem(ctx) && coracao(ctx); },
      motivo: 'Mostra se o músculo do coração sofreu. No choque ela sobe também sem coronária fechada: sepse, TEP, arritmia e hipotensão prolongada.',
      muda: 'Alta com dor ou ECG compatível: conduzir como infarto e transferir, desde que a dor não sugira dissecção (súbita, que rasga ou vai para as costas). Alta sem isso: indica gravidade; tratar a causa do choque, sem anticoagular só pelo número.',
      seNormal: 'Uma dosagem precoce normal não afasta infarto.',
      quando: 'Na chegada. Convencional: segunda coleta entre 3 e 6 horas (SBC 2025); o PCDT do Ministério usa entre 9 e 12 horas do início dos sintomas. Com supra de ST, não esperar.',
      semRecurso: 'Decidir por dor, ECG seriado e contração do coração no ultrassom. Choque com suspeita de causa cardíaca: transferir sem troponina.',
      fonte: fontes(F.sbcDor, F.pcdtSca, F.tropoSepse, RAC)
    },
    {
      id: 'ck', nome: 'CK', prioridade: 'considerar',
      se: function (ctx) { return simEm(ctx, ['trauma_recente', 'excesso_remedio']) || (investigar(ctx) && alteradoEm(ctx, ['mmii'])); },
      motivo: 'Músculo esmagado, ou parado por horas no chão, se rompe e solta CK, potássio e mioglobina. O líquido vai para o músculo inchado e falta no vaso.',
      muda: 'Acima de 5 vezes o limite (cerca de 1.000 U/L): pensar em rabdomiólise, hidratar com controle de diurese, ver potássio e ECG.',
      seNormal: 'Cedo demais pode vir normal. Repetir se houver dor muscular ou urina escura.',
      quando: 'Em trauma com esmagamento, queda com muito tempo no chão, convulsão ou intoxicação. Fora disso, não pedir.',
      semRecurso: 'Olhar a cor da urina: cor de chá com dor muscular vale como suspeita.',
      fonte: fontes(F.rabdo, RAC)
    },
    {
      id: 'hemocultura', nome: 'Hemocultura', prioridade: 'pedir',
      se: function (ctx) { return investigar(ctx) && infeccao(ctx); },
      motivo: 'Procura a bactéria no sangue e permite acertar o antibiótico depois.',
      muda: 'Nada na primeira hora. Positiva, orienta a troca do antibiótico no hospital.',
      seNormal: 'Negativa não afasta sepse, sobretudo se colhida depois do antibiótico.',
      quando: 'De preferência antes do antibiótico, na mesma punção do acesso. Se não for imediata, o antibiótico vai primeiro: no choque, de preferência em até 1 hora do reconhecimento.',
      semRecurso: 'Dar o antibiótico, anotar o horário e avisar o destino que não houve coleta.',
      fonte: F.ssc2026
    },

    // ---------- Urina e gestação ----------
    {
      id: 'urina', nome: 'Urina tipo 1 (EAS); urocultura se houver', prioridade: 'considerar',
      se: function (ctx) { return simEm(ctx, ['foco_urina']) || (investigar(ctx) && (infeccao(ctx) || simEm(ctx, ['trauma_recente']))); },
      motivo: 'O trato urinário é um foco comum de sepse, e no idoso pode vir sem ardência. No trauma, procura sangue.',
      muda: 'Reforça o foco urinário e a escolha do antibiótico. Com cálculo e infecção, a via urinária obstruída precisa ser drenada: transferir.',
      seNormal: 'Sem leucócitos na urina, infecção urinária fica improvável. Se houver obstrução, a urina infectada pode não descer: o ultrassom do rim ajuda.',
      quando: 'Assim que houver urina, sem atrasar o antibiótico. O jato da sonda vesical serve.',
      semRecurso: 'Percussão lombar, ultrassom de rim (hidronefrose) e aspecto da urina. A fita sozinha já ajuda.',
      fonte: fontes(F.piuria, RAC)
    },
    {
      id: 'beta_hcg', nome: 'Beta-hCG (urina ou sangue)', prioridade: 'pedir',
      se: function (ctx) { return podeGestar(ctx) && (investigar(ctx) || simEm(ctx, ['atraso_menstrual', 'dor_abdominal', 'sincope'])); },
      motivo: 'A gravidez ectópica rota sangra para dentro do abdome. Pode haver pouco ou nenhum sangramento vaginal, e o ombro pode doer porque o sangue irrita o diafragma.',
      muda: 'Positivo com hipotensão ou líquido livre no ultrassom: ectópica rota até prova em contrário. Tipagem, reanimação e transferência imediata para cirurgia.',
      seNormal: 'Quase sempre afasta, mas não sempre: há relato de ectópica rota com teste de urina negativo e hCG de 10 no sangue. A fita costuma positivar a partir de 25 mUI/mL. Com líquido livre sem explicação, manter a suspeita.',
      quando: 'Na chegada, em toda mulher que pode engravidar com dor abdominal, desmaio ou hipotensão, mesmo que ela não saiba dizer se a menstruação atrasou ou diga que não. O valor de hCG não decide se o ultrassom é necessário.',
      semRecurso: 'Data da última menstruação e ultrassom convexo procurando líquido entre fígado e rim e na pelve. Líquido livre com hipotensão: transferir sem o teste.',
      fonte: fontes(F.hcgNeg, F.ectopica, RAC)
    },

    // ---------- Imagem ----------
    {
      id: 'rx_torax', nome: 'Radiografia de tórax', prioridade: 'considerar',
      se: function (ctx) { return !habitualBem(ctx) && (pulmao(ctx) || coracao(ctx) || dissecao(ctx) || alteradoEm(ctx, ['murmurio_unilateral', 'us_deslizamento']) || simEm(ctx, ['trauma_recente']) || (investigar(ctx) && infeccao(ctx))); },
      motivo: 'Procura pneumonia, congestão, derrame, coração aumentado e mediastino largo. Não é exame para confirmar pneumotórax hipertensivo.',
      muda: 'Pneumonia define o foco. Congestão pede cautela com volume. Mediastino largo com dor torácica: pensar em dissecção de aorta e não anticoagular.',
      seNormal: 'Não afasta dissecção: o mediastino largo falta em parte dos casos (aparece em 60 a 90%). Dor que rasga com radiografia normal continua suspeita. Também não afasta TEP nem tamponamento. Deitado, a radiografia vê só cerca de metade dos pneumotórax do trauma (sensibilidade de 47%, contra 91% do ultrassom).',
      quando: 'Depois de iniciar a reanimação, de preferência no leito. Hipotensão com murmúrio abolido de um lado: descomprimir antes, sem imagem. Repetir depois de drenar ou intubar.',
      semRecurso: 'Ultrassom: linear para deslizamento da pleura; convexo para linhas B, derrame e consolidação.',
      fonte: fontes(F.sbcDor, F.pneumo, F.pneumoUs, F.tampona, RAC)
    },
    {
      id: 'dissecao_imagem', nome: 'Suspeita de dissecção: ultrassom aqui; angiotomografia de aorta só na referência', prioridade: 'pedir',
      se: dissecao,
      motivo: 'Na dissecção, o sangue entra na parede da aorta e pode fechar artérias, vazar para o pericárdio ou romper. O ultrassom procura derrame pericárdico e uma lâmina se mexendo dentro da aorta abdominal. Quem confirma é a angiotomografia de tórax e abdome.',
      muda: 'Derrame ou lâmina na aorta: suspeita muito forte, acionar cirurgia cardiovascular na referência. Enquanto não for afastada: sem AAS, sem anticoagulante e sem fibrinolítico, mesmo com supra de ST, porque a dissecção pode fechar a coronária.',
      seNormal: 'Ultrassom e radiografia normais não afastam. A janela com convexo é limitada e não vê a aorta torácica inteira.',
      quando: 'Ultrassom junto com o ECG, em poucos minutos. Angiotomografia no hospital de destino; não atrasar a transferência por exame local.',
      semRecurso: 'Medir a pressão nos dois braços, comparar pulsos e procurar déficit neurológico e sopro novo. Suspeita clínica basta para transferir a serviço com angiotomografia e cirurgia.',
      fonte: fontes(F.sbcDor, RAC)
    },
    {
      id: 'aorta_abdominal', nome: 'Ultrassom de aorta abdominal à beira do leito', prioridade: 'considerar',
      se: aneurisma,
      motivo: 'O aneurisma roto pode parecer cólica renal, lombalgia ou desmaio. O ultrassom mede a aorta em poucos minutos, com o transdutor convexo.',
      muda: 'Aorta acima de 3 cm com dor, desmaio ou hipotensão: aneurisma roto até prova em contrário. Acionar cirurgia vascular e transferir sem esperar tomografia; pedir tipagem.',
      seNormal: 'Aorta vista inteira e com calibre normal torna aneurisma muito improvável: na metanálise, sensibilidade de cerca de 98% e especificidade acima de 99%, com operador treinado. Gás ou obesidade que escondem a aorta deixam o exame inconclusivo, não normal.',
      quando: 'Na chegada, em 50 anos ou mais com dor abdominal, nas costas ou no flanco, desmaio ou hipotensão. Não repetir se foi bem visto.',
      semRecurso: 'Palpar acima do umbigo e comparar pulsos femorais; palpação normal não afasta. Idoso com dor súbita e hipotensão: transferir pela suspeita. O ultrassom vê o aneurisma, mas não afasta ruptura: o sangue atrás do peritônio não aparece no FAST.',
      fonte: fontes(F.aaa, RAC)
    },
    {
      id: 'tomografia',nome: 'Tomografia, somente se estável e no destino', prioridade: 'considerar',
      se: function (ctx) { return !habitualBem(ctx) && (simEm(ctx, ['trauma_recente', 'dor_abdominal']) || (investigar(ctx) && suspeitaTep(ctx))); },
      motivo: 'Acha a fonte do sangramento, a coleção infectada, o TEP e a dissecção. Entra no pedido de transferência, não na estabilização.',
      muda: 'Define cirurgia, drenagem ou reperfusão no hospital que recebe.',
      seNormal: 'Depende da pergunta e do contraste. Sem contraste, não afasta TEP nem dissecção.',
      quando: 'Depois que a pressão respondeu, com via aérea segura e médico junto no transporte. Sangramento evidente e instável vai para o controle da fonte, não para o tomógrafo. Alguns centros fazem no instável, com equipe completa ao lado; não é o caso de unidade pequena.',
      semRecurso: 'Ultrassom à beira do leito: líquido livre, derrame pericárdico, ventrículo direito dilatado, aorta e veias das pernas. Exame negativo não afasta. Transferir pela suspeita, sem esperar imagem.',
      fonte: fontes(F.trauma, F.escTep, F.sbcDor, RAC)
    },

    // ---------- Não há na unidade ou não pedir ----------
    // A tela mostra só nome e motivo destes itens: o substituto fica no motivo.
    {
      id: 'np_lactato', nome: 'Lactato: não há na unidade', prioridade: 'nao_pedir',
      se: function (ctx) { return !habitualBem(ctx); },
      motivo: 'O lactato sobe quando o tecido recebe pouco oxigênio e quando o fígado depura menos. No lugar, use o enchimento capilar: apertar a polpa do dedo por 10 segundos, soltar e contar; acima de 3 segundos é alterado. Repetir a cada 30 minutos até normalizar e depois de cada intervenção. Somar livedo, extremidades frias, consciência e diurese. O manual de dengue usa corte de 2 segundos.',
      muda: 'Enchimento que não normaliza: rever a causa e a resposta a volume, considerar vasopressor e transferir. A falta do lactato não impede tratar choque.',
      seNormal: 'Enchimento capilar normal tranquiliza, mas não afasta doença grave. Frio, doença vascular e pele escura atrapalham a leitura.',
      quando: 'Se o hospital de destino tiver, colher lá. O enchimento capilar é avaliado desde o primeiro minuto.',
      semRecurso: 'Enchimento capilar, livedo, extremidades, consciência, diurese e resposta ao volume.',
      fonte: fontes(F.andromeda, F.andromeda2, F.ssc2026, F.dengue, RAC)
    },
    {
      id: 'np_gasometria', nome: 'Gasometria: não há na unidade', prioridade: 'nao_pedir',
      se: investigar,
      motivo: 'Mostraria acidose e falha da ventilação. No lugar, use a frequência respiratória: respiração rápida e funda com pulmão limpo sugere acidose que o corpo tenta compensar. A saturação avalia oxigênio, não gás carbônico: sonolência com respiração fraca sugere retenção, mesmo com saturação boa.',
      muda: 'Fadiga respiratória ou rebaixamento indicam suporte de via aérea pela clínica, sem esperar gasometria.',
      seNormal: 'Saturação normal não afasta acidose nem retenção de gás carbônico.',
      quando: 'No destino. Aqui, contar a frequência respiratória por 1 minuto a cada reavaliação.',
      semRecurso: 'Frequência e esforço respiratório, saturação, consciência e glicemia capilar.',
      fonte: RAC
    },
    {
      id: 'np_ddimero', nome: 'D-dímero: não há na unidade, e no choque não serviria', prioridade: 'nao_pedir',
      se: function (ctx) { return !habitualBem(ctx) && suspeitaTep(ctx); },
      motivo: 'O D-dímero só ajuda a afastar TEP em quem tem probabilidade baixa ou intermediária. Em choque com suspeita de TEP, o caminho é ultrassom do coração (ventrículo direito dilatado), das veias das pernas e transferência. No paciente estável e bem perfundido, usar Wells: até 4 pontos, TEP improvável; acima de 4, provável, vai para imagem. O PERC só vale se a probabilidade já for baixa: com os 8 critérios ausentes, não precisa de D-dímero. Não usar PERC em quem está em choque.',
      muda: 'Wells acima de 4, ou qualquer instabilidade com suspeita de TEP: transferir para imagem, sem D-dímero.',
      seNormal: 'Na probabilidade alta, D-dímero normal não afasta TEP.',
      quando: 'Estável com Wells até 4 e PERC positivo: precisa de D-dímero no serviço de referência.',
      semRecurso: 'Wells: sinais de TVP 3; TEP mais provável que outro diagnóstico 3; FC acima de 100 1,5; imobilização ou cirurgia em 4 semanas 1,5; TVP ou TEP prévio 1,5; hemoptise 1; câncer 1. PERC: idade 50 ou mais, FC 100 ou mais, saturação abaixo de 95%, edema de uma perna, hemoptise, cirurgia ou trauma em 4 semanas, TVP ou TEP prévio, hormônio.',
      fonte: fontes(F.sbcDor, F.escTep, RAC)
    },
    {
      id: 'np_habitual', nome: 'Exames de rotina na pressão habitualmente baixa', prioridade: 'nao_pedir',
      se: habitualBem,
      motivo: 'Pressão que sempre foi baixa, sem sintoma e com boa perfusão, não é choque. Os exames não mudariam a conduta e podem criar achado sem importância.',
      muda: 'Nada.',
      seNormal: 'Não acrescenta segurança; o que protege é orientar os sinais de retorno.',
      quando: 'Reconsiderar se surgir síncope, febre, sangramento, dor, vômito, confusão ou queda em relação à pressão de costume.',
      semRecurso: 'Repetir a pressão com manguito adequado, nos dois braços, deitado e em pé.',
      fonte: RAC
    }
  ];

  // A tela não mostra texto clínico quando o valor é normal; o alerta de "normal que engana" fica em falseia.
  var interpretar = [
    {
      id: 'hemoglobina', nome: 'Hemoglobina', unidade: 'g/dL', passo: 0.1,
      faixa: porSexo([13.2, 16.7], [12.0, 15.1]),
      alto: 'Sangue concentrado: saiu água ou plasma e as hemácias ficaram. Vômito, diarreia, queimadura, dengue ou anafilaxia. Apoia falta de volume, mas quem decide a reposição é a perfusão. Tabagismo e doença pulmonar crônica também elevam.',
      baixo: 'Com hipotensão, pensar primeiro em sangramento, mesmo sem sangue à vista: fazer toque retal e procurar líquido livre no ultrassom. Pode ser anemia antiga ou diluição pelo soro: comparar com exame anterior e com a coleta seguinte.',
      falseia: 'Normal não afasta sangramento agudo: hemácias e plasma saem juntos, e a queda só aparece com a diluição, nas horas seguintes. Desidratação esconde anemia. Soro no mesmo braço dilui. Na gestação cai porque o plasma aumenta mais.',
      critico: { abaixo: 6.3, acima: 20.2, fonte: fontes(F.critico, 'É valor para avisar o médico, não gatilho de transfusão') },
      fonte: fontes(F.hemograma, F.trauma, F.fluidos, F.gestacao, RAC)
    },
    {
      id: 'hematocrito', nome: 'Hematócrito', unidade: '%', passo: 0.1,
      faixa: porSexo([40.4, 52.4], [36.8, 47.7]),
      alto: 'Plasma fora do vaso ou perda de água. Com febre e hipotensão, pensar em dengue grave: quanto maior a subida, maior a gravidade.',
      baixo: 'Sangramento, anemia antiga ou diluição. Na dengue, hematócrito caindo com choque que persiste sugere hemorragia; caindo com melhora do choque pode ser só o plasma voltando ou excesso de soro.',
      falseia: 'Normal no começo não afasta sangramento. Quem sangra e perde plasma ao mesmo tempo pode ter valor normal. Garrote demorado concentra; soro e gestação diluem.',
      critico: { abaixo: 19, acima: 61, fonte: F.critico },
      fonte: fontes(F.hemograma, F.dengue, F.trauma, RAC)
    },
    {
      id: 'leucocitos', nome: 'Leucócitos', unidade: '/mm³', passo: 100,
      faixa: porSexo([2800, 9700], [2600, 9900]),
      alto: 'Infecção é a primeira hipótese se houver febre ou foco. Mas sangramento, infarto, dor, convulsão, corticoide e adrenalina também soltam os neutrófilos presos na parede do vaso. Sozinho, não faz diagnóstico de sepse.',
      baixo: 'Com infecção e choque, é sinal ruim: a medula não acompanha o consumo. Em quimioterapia, pensar em neutropenia e não atrasar o antibiótico. Dengue e outros vírus também baixam.',
      falseia: 'Normal não afasta sepse: em um estudo, só 48% dos pacientes com bactéria no sangue tinham leucócitos altos. Ver bastões, que podem subir com total normal. Imunossuprimido pode não reagir. O limite inferior desta pesquisa brasileira é mais baixo que o de muitos laudos.',
      critico: { abaixo: 1300, acima: 57000, fonte: F.critico },
      fonte: fontes(F.hemograma, F.leucoNormal, F.bastoes, F.leuco, RAC)
    },
    {
      id: 'plaquetas', nome: 'Plaquetas', unidade: '/mm³', passo: 1000,
      faixa: porSexo([143000, 315000], [145000, 337000]),
      alto: 'Reação a inflamação, sangramento ou falta de ferro. Não muda a conduta do choque.',
      baixo: 'Consumo na sepse ou na hemorragia, dengue, ou baço que retém plaquetas na cirrose. Baixa com sangramento ou INR alargado: maior risco, avisar o destino. Evitar AINE e injeção intramuscular.',
      falseia: 'O anticoagulante do tubo (EDTA) pode agrupar plaquetas e dar valor falsamente baixo: ver a lâmina ou repetir em citrato. Muito soro dilui. Antiagregante não muda o número, mas piora a função.',
      critico: { abaixo: 25000, acima: 984000, fonte: F.critico },
      fonte: fontes(F.hemograma, F.pseudoPlaq, F.dengue, RAC)
    },
    {
      id: 'creatinina', nome: 'Creatinina', unidade: 'mg/dL', passo: 0.01,
      faixa: porSexo([0.69, 1.25], [0.53, 1.05]),
      alto: 'O rim recebeu pouco sangue e filtra menos, ou já era doente: comparar com valor antigo. Suspender AINE, IECA ou BRA. Bradicardia, potássio alto e betabloqueador ou bloqueador de cálcio juntos: pensar em BRASH. Avisar o destino antes de tomografia com contraste.',
      baixo: 'Pouca massa muscular ou gestação. Não é problema.',
      falseia: 'Normal no início não afasta lesão: demora para subir, e a diurese costuma avisar antes. Idoso magro pode ter rim ruim com creatinina normal. Na gestação o esperado é cerca de 0,5 a 0,7.',
      critico: { abaixo: null, acima: 7.2, fonte: F.critico },
      fonte: fontes(F.creatinina, F.rim, F.brash, F.gestacao, RAC)
    },
    {
      id: 'ureia', nome: 'Ureia', unidade: 'mg/dL', passo: 1,
      faixa: fixa(10, 50),
      alto: 'Com creatinina normal: falta de volume ou sangue digerido no tubo digestivo alto. Perguntar de fezes pretas e fazer toque retal. Ureia mais de 75 vezes a creatinina favorece hemorragia digestiva alta (conta feita a partir da relação BUN/creatinina acima de 35 do estudo). Com as duas altas: rim em falência.',
      baixo: 'Pouca proteína na dieta, gestação ou doença hepática avançada. No cirrótico, ureia baixa pode esconder sangramento.',
      falseia: 'Normal não afasta hemorragia digestiva. Corticoide, dieta rica em proteína e desidratação elevam sem sangramento. Conferir se o laudo traz ureia ou BUN: ureia é cerca de 2,14 vezes o BUN.',
      critico: { abaixo: null, acima: 214, fonte: F.critico },
      fonte: fontes(F.bioq, F.ureiaHda, F.gestacao, RAC)
    },
    {
      id: 'sodio', nome: 'Sódio', unidade: 'mEq/L', passo: 1,
      faixa: fixa(136, 146),
      alto: 'Falta de água: idoso que não bebe, diarreia, febre ou urina em excesso por glicose alta. Com choque, primeiro restaurar o volume; depois corrigir o sódio devagar.',
      baixo: 'Vômito, diarreia e diurético; ou água retida na insuficiência cardíaca e na cirrose. Com potássio alto, pensar em crise adrenal: sem aldosterona o rim perde sódio. Em quem parou corticoide, o sódio pode cair com potássio normal.',
      falseia: 'Glicose alta puxa água para o vaso e dilui o sódio. Triglicerídeo ou proteína muito altos dão valor falso em alguns aparelhos. Normal não afasta crise adrenal. Outro laboratório brasileiro usa 134 a 149.',
      critico: { abaixo: 121, acima: 159, fonte: F.critico },
      fonte: fontes(F.nbme, F.bioq, F.adrenal, F.addison, F.pseudoNa, RAC)
    },
    {
      id: 'potassio', nome: 'Potássio', unidade: 'mEq/L', passo: 0.1,
      faixa: fixa(3.5, 5.0),
      alto: 'No choque, tratar como real até prova em contrário e fazer ECG. Causas: rim falhando, acidose, músculo rompido, IECA ou BRA, espironolactona. Com sódio baixo: crise adrenal, porque sem aldosterona o rim não elimina potássio. Com bradicardia e betabloqueador ou bloqueador de cálcio: BRASH, mesmo com potássio pouco alto.',
      baixo: 'Vômito, diarreia e diurético fazem perder. Adrenalina e beta-2 empurram para dentro da célula por algum tempo. Baixo com arritmia muda o tratamento: repor com monitor e checar magnésio, se houver.',
      falseia: 'Hemólise, garrote demorado e mão fechada com força elevam falsamente. Normal não afasta crise adrenal, sobretudo em quem parou corticoide. Na cetoacidose pode vir normal e cair com insulina. Outro laboratório brasileiro usa 3,6 a 5,5.',
      critico: { abaixo: 2.8, acima: 6.1, fonte: fontes(F.critico, 'A AAFP 2015 indica tratamento urgente abaixo de 2,5 ou acima de 6,5, ou antes disso com sintoma, ECG alterado ou cardiopatia') },
      fonte: fontes(F.nbme, F.potassio, F.addison, F.adrenal, F.brash, F.hemolise, F.bioq, RAC)
    },
    {
      id: 'glicemia', nome: 'Glicemia (sem jejum)', unidade: 'mg/dL', passo: 1,
      faixa: fixa(70, 140),
      alto: 'O estresse do choque, a adrenalina e o corticoide fazem o fígado soltar glicose. Muito alta, com vômito, sede e respiração funda: cetoacidose ou estado hiperosmolar, em que a urina leva a água embora.',
      baixo: 'Tratar já abaixo de 70. No choque, pensar em sepse grave, fígado em falência, crise adrenal, álcool, insulina ou sulfonilureia. Intoxicação por betabloqueador também pode baixar. O betabloqueador esconde o tremor e a taquicardia.',
      falseia: 'Em jejum, a referência é 70 a 100. Mão suja de açúcar eleva a capilar. No choque a capilar pode errar, e os estudos divergem sobre quanto: se o valor não combina com o paciente, confirmar em sangue venoso. Tubo parado sem fluoreto consome glicose.',
      critico: { abaixo: 49, acima: 476, fonte: fontes(F.critico, 'Não esperar o valor crítico para tratar: abaixo de 70 já se corrige e abaixo de 54 é ação imediata (SBD 2023)') },
      fonte: fontes(F.nbme, F.sbd, F.addison, F.capilar, RAC)
    },
    {
      id: 'bilirrubina_total', nome: 'Bilirrubina total', unidade: 'mg/dL', passo: 0.1,
      faixa: fixa(0, 1.0),
      alto: 'Direta predominando: bile que não desce ou fígado doente. Com febre e hipotensão, pensar em infecção das vias biliares, que precisa de drenagem. Indireta predominando: hemácias rompidas ou hematoma grande em reabsorção. Na sepse pode subir sem obstrução.',
      baixo: 'Sem significado no plantão.',
      falseia: 'Jejum prolongado eleva a indireta em quem tem síndrome de Gilbert. Hemólise e luz sobre o tubo alteram a medida. Cirrótico já tem valor alto: comparar.',
      critico: { abaixo: null, acima: 15, fonte: F.critico },
      fonte: fontes(F.bioq, F.nbme, RAC)
    },
    {
      id: 'bilirrubina_direta', nome: 'Bilirrubina direta', unidade: 'mg/dL', passo: 0.1,
      faixa: fixa(0, 0.3),
      alto: 'A bile foi processada pelo fígado, mas não chegou ao intestino: cálculo, tumor, hepatite ou sepse. Com febre e dor em hipocôndrio direito, procurar via biliar dilatada no ultrassom.',
      baixo: 'Sem significado no plantão.',
      falseia: 'Outro laboratório brasileiro usa até 0,2. Valor pouco alto com total normal raramente muda a conduta.',
      critico: { abaixo: null, acima: null, fonte: 'não confirmado para a fração direta' },
      fonte: fontes(F.nbme, F.bioq, RAC)
    },
    {
      id: 'tgo', nome: 'TGO (AST)', unidade: 'U/L', passo: 1,
      faixa: porSexo([0, 38], [0, 32]),
      alto: 'Subida brusca para 20 vezes o limite ou mais, junto com TGP, sugere fígado que ficou sem sangue: em um estudo de UTI, as causas principais foram choque cardiogênico e séptico. Isolada, pensar em músculo, infarto ou hemólise. Na dengue, sobe com o fígado atingido.',
      baixo: 'Sem significado no plantão.',
      falseia: 'Hemólise eleva, porque a hemácia tem muita TGO. Convulsão, trauma e injeção intramuscular também. Normal na chegada não afasta lesão que aparece depois.',
      critico: { abaixo: null, acima: 1000, fonte: F.critico },
      fonte: fontes(F.bioq, F.figado, F.hemolise, F.dengue, RAC)
    },
    {
      id: 'tgp', nome: 'TGP (ALT)', unidade: 'U/L', passo: 1,
      faixa: porSexo([0, 41], [0, 31]),
      alto: 'Mais própria do fígado. Muito alta no choque: falta de sangue no fígado, paracetamol em excesso ou hepatite viral. Pedir INR, que mostra se o fígado ainda produz.',
      baixo: 'Sem significado no plantão. No cirrótico avançado pode ser normal com fígado muito doente.',
      falseia: 'Doença hepática prévia: comparar com exame antigo.',
      critico: { abaixo: null, acima: 1000, fonte: F.critico },
      fonte: fontes(F.bioq, F.figado, RAC)
    },
    {
      id: 'inr', nome: 'INR (TAP)', unidade: 'razão', passo: 0.1,
      faixa: fixa(0.9, 1.2),
      alto: 'Varfarina, fígado que não produz fatores, ou consumo e diluição na sepse e na hemorragia. Com sangramento: reverter a varfarina e transferir. Sem sangramento, o número sozinho não é indicação de plasma.',
      baixo: 'Sem significado no plantão. Em quem usa varfarina, indica que ela não está protegendo: pensar em trombose e TEP.',
      falseia: 'Normal não afasta efeito de rivaroxabana, apixabana ou dabigatrana. Heparina na amostra e tubo de citrato mal preenchido alteram. No cirrótico, INR alto não protege contra trombose.',
      critico: { abaixo: null, acima: 4.8, fonte: fontes(F.critico, 'O POP de críticos usa INR de 4,9 ou mais; o POP de TAP do mesmo hospital usa acima de 6. Ficou o mais cauteloso') },
      fonte: fontes(F.mcc, F.tap, F.figado, RAC)
    },
    {
      id: 'pcr', nome: 'PCR (proteína C reativa)', unidade: 'mg/L', passo: 1,
      faixa: fixa(0, 10),
      alto: 'O fígado produz quando há inflamação: infecção, trauma, cirurgia, infarto. Ajuda a procurar foco, mas não prova sepse.',
      baixo: 'Valor baixo é o esperado. Com choque e suspeita de infecção, não segura o antibiótico.',
      falseia: 'Normal nas primeiras horas não afasta infecção. Doença grave do fígado pode reduzir a produção. Conferir a unidade: 1 mg/dL é igual a 10 mg/L. Obesidade, tabagismo, idade e gestação elevam.',
      critico: { abaixo: null, acima: null, fonte: 'não confirmado' },
      fonte: fontes(F.mcc, F.pcr, F.ssc2026, RAC)
    },
    {
      id: 'troponina', nome: 'Troponina', unidade: 'conforme o laudo', passo: 0.001,
      // Sem faixa fixa: depende do kit. min e max nulos = "comparar com o laudo", nunca "normal".
      faixa: fixa(null, null),
      alto: 'Acima do percentil 99 do kit mostra lesão do músculo do coração. Com dor ou ECG alterado: infarto, e o choque pode ser da bomba. Sem isso, pode ser sepse, TEP, arritmia ou hipotensão prolongada: marca gravidade, e o tratamento é o da causa.',
      baixo: 'Abaixo do limite em uma coleta precoce não afasta infarto. No choque cardiogênico já instalado por infarto, um valor que segue normal faz procurar outra causa.',
      falseia: 'Doença renal, insuficiência cardíaca e miocardite mantêm valor alto: a subida entre duas coletas pesa mais. Não comparar kits diferentes, nem ng/mL com ng/L (1 ng/mL = 1.000 ng/L).',
      critico: { abaixo: null, acima: null, fonte: fontes('Depende do kit. O POP do HC-UFTM usa troponina I acima de 1,6 ng/mL, mas qualquer valor acima do percentil 99 já pede avaliação', F.critico) },
      fonte: fontes(F.pcdtSca, F.sbcDor, F.tropoSepse, RAC)
    },
    {
      id: 'ck', nome: 'CK (creatinoquinase)', unidade: 'U/L', passo: 1,
      faixa: porSexo([30, 250], [30, 190]),
      alto: 'Músculo rompido: esmagamento, horas no chão, convulsão, choque prolongado ou estatina. Acima de 5 vezes o limite (cerca de 1.000 U/L) costuma definir rabdomiólise; acima de 15.000 o risco para o rim é maior. Ver potássio, creatinina, ECG e cor da urina.',
      baixo: 'Pouca massa muscular. Sem significado no plantão.',
      falseia: 'Colhida cedo pode vir normal: repetir. Injeção intramuscular e exercício elevam um pouco. A faixa varia muito entre laboratórios: usar a do laudo.',
      critico: { abaixo: null, acima: 1000, fonte: F.critico },
      fonte: fontes(F.mcc, F.rabdo, RAC)
    },
    {
      id: 'urina_piocitos', nome: 'Urina: piócitos por campo', unidade: '/campo', passo: 1,
      // 5 ou mais por campo: corte de piúria do estudo citado.
      faixa: fixa(0, 4),
      alto: 'Inflamação no trato urinário. Com febre e dor lombar, apoia foco urinário. Sozinha é sinal fraco: em um estudo, só cerca de um terço dos positivos tinha infecção. No idoso com sonda ou sem sintoma, continuar procurando outro foco.',
      baixo: 'Não se aplica.',
      falseia: 'Ausente torna infecção urinária improvável, mas neutropenia ou rim obstruído podem esconder. Coleta contaminada eleva. Se o laudo vier por mL, usar a referência do laudo.',
      critico: { abaixo: null, acima: null, fonte: 'não confirmado' },
      fonte: fontes(F.piuria, RAC)
    }
  ];

  RR.exames['choque'] = { pedir: pedir, interpretar: interpretar };
})();
