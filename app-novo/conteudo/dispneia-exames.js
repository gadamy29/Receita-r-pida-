window.RR = window.RR || {}; RR.queixas = RR.queixas || {}; RR.exames = RR.exames || {}; RR.documentos = RR.documentos || {};

// Dispneia (adulto): exames a pedir e interpretação.
// Tudo "a conferir" até o médico aprovar. Referência do laudo local sempre vence a daqui.
// "Escolha operacional" = regra só para mostrar ou esconder o exame na tela; não é corte de diretriz.
// Paciente com insuficiência respiratória: tratar enquanto os exames são feitos.
(function () {
  'use strict';

  // ---------- Fontes ----------
  var F = {
    // Abertas para este capítulo em 26/12/2026.
    bts: 'British Thoracic Society, oxigênio em adultos, 2017, lida em parte (https://pmc.ncbi.nlm.nih.gov/articles/PMC5531304)',
    gripe: 'Ministério da Saúde, Guia de Manejo e Tratamento de Influenza, 2023 (https://goias.gov.br/saude/wp-content/uploads/sites/34/2012/06/guia_tratamento-influenza-2023-d45.pdf)',
    linhasB: 'Ultrassom e radiografia na insuficiência cardíaca aguda, metanálise de 6 estudos, JAMA Netw Open, 2019 (https://pmc.ncbi.nlm.nih.gov/articles/PMC6484641)',
    tb: 'Ministério da Saúde, Diagnóstico da tuberculose, página sem ano (https://www.gov.br/aids/pt-br/assuntos/tuberculose/diagnostico)',
    tbSint: 'Ministério da Saúde, Registro de pessoas com sintoma respiratório de tuberculose, 2025 (https://www.gov.br/aids/pt-br/central-de-conteudo/publicacoes/2025/registro-de-pessoas-com-sintoma-respiratorio-de-tuberculose.pdf/@@display-file/file)',
    asma: 'Hamor et al., manejo da crise de asma, Medicine Today, 2014 (https://medicinetoday.com.au/system/files/pdf/medicine_today/article/MT2014-01-018-HAMOR.pdf)',
    probnp: 'NT-proBNP e obesidade na dispneia aguda, com os cortes vigentes por idade (https://pmc.ncbi.nlm.nih.gov/articles/PMC9804229)',
    bnp: 'Tabela de cortes de BNP e NT-proBNP na dispneia (https://pmc.ncbi.nlm.nih.gov/articles/PMC1860679/table/tbl2)',
    rx: 'Patient.info, leitura sistemática da radiografia de tórax, 2024, fonte secundária (https://patient.info/doctor/investigations/chest-x-ray-systematic-approach)',
    cad: 'Consenso internacional de crises hiperglicêmicas em adultos, 2024, lido em parte (https://pmc.ncbi.nlm.nih.gov/articles/PMC11343900)',

    // Já verificadas nos capítulos anteriores.
    sbcDor: 'SBC, Diretriz Brasileira de Dor Torácica na Emergência, 2025, lida em parte (https://abccardiol.org/wp-content/uploads/2025/09/2025-0620_Diretriz_Dor_Toracica_2025_port.x66747.pdf)',
    esc: 'ESC, diretriz de síndromes coronarianas agudas, 2023, lida em parte (https://documentserver.uhasselt.be/bitstream/1942/42709/1/zuad107.pdf)',
    ecgTep: 'ECG na embolia pulmonar, revisão sistemática, Eur Cardiol Rev, 2026, só o texto (https://www.ecrjournal.com/articles/diagnostic-accuracy-electrocardiographic-findings-acute-pulmonary-embolism-systematic)',
    escTep: 'Konstantinides e Meyer, resumo da diretriz ESC 2019 de TEP, Intern Emerg Med, 2020 (https://pmc.ncbi.nlm.nih.gov/articles/PMC7467952)',
    pneumoUs: 'Cochrane, ultrassom e radiografia em decúbito no pneumotórax do trauma, 2020 (https://pmc.ncbi.nlm.nih.gov/articles/PMC7390330)',
    pleura: 'British Thoracic Society, doença pleural, 2023, pelo resumo das recomendações (https://thorax.bmj.com/content/78/11/1143)',
    nbme: 'NBME, Laboratory Reference Values, 2024 (https://nbme.org/sites/default/files/2024-12/Laboratory_Reference_Values.pdf)',
    sbd: 'Sociedade Brasileira de Diabetes, Orientações sobre hipoglicemia, 2023 (https://diabetes.org.br/wp-content/uploads/2023/09/Orientacoes_Hipoglicemia_SBD.pdf)',
    hemograma: 'Sá et al., Pesquisa Nacional de Saúde, Rev Bras Epidemiol, 2023 (https://www.scielo.br/j/rbepid/a/NXxrByzkKRdYHjs8dB3Zd5p/?lang=en)',
    creatinina: 'Sá et al., Pesquisa Nacional de Saúde, REME, 2022 (https://periodicos.ufmg.br/index.php/reme/article/view/40192)',
    rim: 'Definição e diagnóstico de lesão renal aguda, J Clin Med, 2018 (https://pmc.ncbi.nlm.nih.gov/articles/PMC6211018)',
    potassio: 'AAFP, Potassium Disorders, 2015 (https://www.aafp.org/pubs/afp/issues/2015/0915/p487.pdf)',
    leuco: 'AAFP, Evaluation of Patients with Leukocytosis, 2015 (https://www.aafp.org/pubs/afp/issues/2015/1201/p1004.html)',
    hemolise: 'Interferência da hemólise, EJIFCC, 2020 (https://pmc.ncbi.nlm.nih.gov/articles/PMC7109502)',
    gestacao: 'Manual MSD, Physiology of Pregnancy (https://www.msdmanuals.com/professional/gynecology-and-obstetrics/approach-to-the-pregnant-woman-and-prenatal-care/physiology-of-pregnancy)',
    pseudoPlaq: 'Pseudothrombocytopenia, J Clin Med, 2021 (https://pmc.ncbi.nlm.nih.gov/articles/PMC7915523)',
    critico: 'HC-UFTM, POP Exames com Resultados Críticos, versão 4, 2026, adaptado do PNCQ 2019 (https://www.gov.br/hubrasil/pt-br/hospitais-universitarios/regiao-sudeste/hc-uftm/documentos/procedimentos-e-rotinas-operacionais-padrao/pops/POP.HCUFTMUACAP.005ComunicacaodeExamescomResultadosCriticosversao4.pdf)'
  };
  // Trecho sem fonte aberta: dito como tal.
  var RAC = 'Parte deste texto é raciocínio clínico, não confirmado em fonte aberta';
  function fontes() { return Array.prototype.slice.call(arguments).join(' | '); }

  // ---------- Leitura segura do atendimento ----------
  // Campo vazio nunca vira "não" nem "normal".
  function parte(ctx, nome) { return (ctx && ctx[nome]) || {}; }
  function num(v) { return typeof v === 'number' && isFinite(v) ? v : null; }
  function tem(ctx, id) { return parte(ctx, 'c')[id] === true; }
  function temUm(ctx, ids) { return ids.some(function (id) { return tem(ctx, id); }); }
  function r(ctx, id) { return parte(ctx, 'r')[id]; }
  function nao(ctx, id) { return r(ctx, id) === 'nao'; }
  function sv(ctx, id) { return num(parte(ctx, 'sv')[id]); }
  function lab(ctx, id) { return num(parte(ctx, 'lab')[id]); }
  function idade(ctx) { return num(parte(ctx, 'pac').idade); }
  function sexo(ctx) { return parte(ctx, 'pac').sexo || null; }
  function gestante(ctx) { return parte(ctx, 'pac').gestante === true; }
  function um(v, lista) { return lista.indexOf(v) >= 0; }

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
  function normal(ctx, id) { return parte(ctx, 'e')[id] === 'normal'; }
  function examinado(ctx, id) { return um(parte(ctx, 'e')[id], ['normal', 'alterado']); }

  // ---------- O que a conversa já respondeu ----------
  function ecgLido(ctx) { return um(r(ctx, 'ecg_resultado'), ['normal', 'isquemia', 'arritmia']); }
  function rxLido(ctx) { return um(r(ctx, 'rx_torax'), ['normal', 'consolidacao', 'congestao', 'derrame', 'pneumotorax']); }
  function semRx(ctx) { return r(ctx, 'rx_torax') === 'nao_tenho'; }
  function troponinaFeita(ctx) { return lab(ctx, 'troponina') !== null || lab(ctx, 'troponina_teste') !== null; }

  // ---------- Suspeitas: só decidem o que aparece na tela (escolha operacional) ----------
  function chia(ctx) { return simEm(ctx, ['chiado']) || alteradoEm(ctx, ['ausculta_sibilos', 'torax_silencioso']); }
  function pulmaoLimpo(ctx) {
    return normal(ctx, 'ausculta_sibilos') && normal(ctx, 'ausculta_crepitacao') && !alteradoEm(ctx, ['murmurio_unilateral', 'torax_silencioso']);
  }
  function hipoxia(ctx) {
    var corte = temUm(ctx, ['dpoc', 'oxigenio_casa']) ? 88 : 94;
    return vitalEm(ctx, 'spo2', function (s) { return s < corte; });
  }
  function grave(ctx) {
    return resposta(ctx, 'fala', 'palavras') || resposta(ctx, 'fala', 'nao_fala') ||
      alteradoEm(ctx, ['estado_geral', 'musculatura_acessoria', 'perfusao', 'cianose', 'torax_silencioso', 'neurologico']) ||
      vitalEm(ctx, 'fr', function (f) { return f >= 30; }) || vitalEm(ctx, 'pas', function (p) { return p < 90; }) ||
      vitalEm(ctx, 'glasgow', function (g) { return g < 15; });
  }
  function congestao(ctx) {
    return simEm(ctx, ['piora_deitado', 'acorda_noite', 'inchaco_pernas']) || tem(ctx, 'insuf_cardiaca') || resposta(ctx, 'rx_torax', 'congestao') ||
      alteradoEm(ctx, ['jugulares', 'edema_mmii', 'us_linhas_b', 'us_coracao']);
  }
  function infeccao(ctx) {
    return simEm(ctx, ['febre', 'secrecao_purulenta']) || resposta(ctx, 'rx_torax', 'consolidacao') ||
      alteradoEm(ctx, ['ausculta_crepitacao']) || vitalEm(ctx, 'tax', function (t) { return t >= 37.8; });
  }
  function unilateral(ctx) {
    return alteradoEm(ctx, ['murmurio_unilateral', 'percussao', 'enfisema_subcutaneo', 'us_deslizamento', 'us_derrame']) ||
      resposta(ctx, 'rx_torax', 'pneumotorax') || resposta(ctx, 'rx_torax', 'derrame');
  }
  function embolia(ctx) {
    return simEm(ctx, ['hemoptise', 'sincope']) || alteradoEm(ctx, ['mmii', 'us_vv_mmii']) ||
      temUm(ctx, ['tev_previo', 'cancer_ativo', 'imobilizacao_cirurgia', 'puerperio', 'estrogenio']) ||
      (!chia(ctx) && (resposta(ctx, 'inicio', 'subito') || simEm(ctx, ['dor_respirar']))) || (pulmaoLimpo(ctx) && hipoxia(ctx));
  }
  function isquemia(ctx) { return resposta(ctx, 'ecg_resultado', 'isquemia'); }
  // Idoso, diabético e renal podem ter infarto só com falta de ar.
  function coracao(ctx) {
    var i = idade(ctx);
    return isquemia(ctx) || resposta(ctx, 'ecg_resultado', 'arritmia') || simEm(ctx, ['dor_toracica', 'sincope']) || tem(ctx, 'cardiopatia') ||
      alteradoEm(ctx, ['ausculta_cardiaca']) || (simEm(ctx, ['palpitacao']) && !chia(ctx)) ||
      (pulmaoLimpo(ctx) && !simEm(ctx, ['febre']) && ((i !== null && i >= 50) || temUm(ctx, ['diabetes', 'drc', 'dialise'])));
  }
  function acidose(ctx) {
    return vitalEm(ctx, 'hgt', function (g) { return g >= 200; }) || (tem(ctx, 'gliflozina') && !chia(ctx)) ||
      (pulmaoLimpo(ctx) && (temUm(ctx, ['diabetes', 'drc', 'dialise']) || vitalEm(ctx, 'fr', function (f) { return f >= 22; })));
  }
  function anemia(ctx) { return simEm(ctx, ['sangramento']) || alteradoEm(ctx, ['mucosas_palidas']); }
  function tosseLonga(ctx) {
    return (resposta(ctx, 'inicio', 'semanas') && simEm(ctx, ['tosse_secrecao', 'hemoptise'])) || (tem(ctx, 'imunossupressao') && simEm(ctx, ['tosse_secrecao']));
  }

  // Quadro simples só com vitais medidos e sem nenhuma pista dos graves.
  function medido(ctx) { return sv(ctx, 'spo2') !== null && sv(ctx, 'fr') !== null && sv(ctx, 'fc') !== null; }
  function semAlarme(ctx) {
    return medido(ctx) && !grave(ctx) && !hipoxia(ctx) && !congestao(ctx) && !unilateral(ctx) && !embolia(ctx) && !coracao(ctx) &&
      !anemia(ctx) && !tosseLonga(ctx) && !simEm(ctx, ['fumaca_gas', 'estridor', 'engasgo', 'alergia_agora']) &&
      !vitalEm(ctx, 'fc', function (f) { return f > 120; });
  }
  function asmaLeve(ctx) {
    var i = idade(ctx);
    return tem(ctx, 'asma') && chia(ctx) && r(ctx, 'fala') === 'frases' && semAlarme(ctx) && !infeccao(ctx) && !acidose(ctx) &&
      i !== null && i < 50 && !temUm(ctx, ['uti_por_asma', 'dpoc', 'imunossupressao']);
  }
  function viroseLeve(ctx) {
    var i = idade(ctx);
    return simEm(ctx, ['febre', 'contato_gripe']) && semAlarme(ctx) && !acidose(ctx) && !chia(ctx) && normal(ctx, 'ausculta_crepitacao') &&
      sv(ctx, 'spo2') >= 95 && sv(ctx, 'fr') < 22 && !simEm(ctx, ['secrecao_purulenta']) && !resposta(ctx, 'rx_torax', 'consolidacao') &&
      i !== null && i < 60 && !gestante(ctx) && !temUm(ctx, ['asma', 'dpoc', 'imunossupressao', 'drc', 'dialise', 'diabetes']);
  }
  // FR alta faz parte da crise de ansiedade: por isso não usa acidose(), e pede glicemia se houver diabetes.
  function ansiedadeClara(ctx) {
    var i = idade(ctx);
    return simEm(ctx, ['gatilho_ansiedade']) && semAlarme(ctx) && pulmaoLimpo(ctx) && !infeccao(ctx) && !chia(ctx) && sv(ctx, 'spo2') >= 95 &&
      sv(ctx, 'fc') < 100 && i !== null && i < 40 && nao(ctx, 'dor_toracica') && nao(ctx, 'sincope') && !gestante(ctx) &&
      !vitalEm(ctx, 'hgt', function (g) { return g >= 200; }) && !temUm(ctx, ['diabetes', 'gliflozina', 'drc', 'dialise', 'dpoc', 'asma']);
  }
  // Infecção com vitais bons: sem ECG, ultrassom ou hemograma de rotina (regra do app). Vale para pneumonia de casa e gripe na gestação.
  function infeccaoLeve(ctx) {
    var i = idade(ctx);
    return infeccao(ctx) && !hipoxia(ctx) && !grave(ctx) && !isquemia(ctx) && !congestao(ctx) && !embolia(ctx) && !anemia(ctx) && i !== null && i < 60 && sv(ctx, 'fr') !== null && sv(ctx, 'fr') < 24 &&
      !simEm(ctx, ['dor_toracica', 'sincope', 'palpitacao', 'hemoptise']) && !temUm(ctx, ['cardiopatia', 'insuf_cardiaca', 'drc', 'dialise', 'imunossupressao', 'dpoc', 'diabetes']);
  }
  function simples(ctx) { return asmaLeve(ctx) || viroseLeve(ctx) || ansiedadeClara(ctx); }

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
  var SEM_CRITICO = { abaixo: null, acima: null, fonte: 'não se aplica' };

  var pedir = [
    // ---------- Beira do leito ----------
    {
      id: 'ecg', nome: 'ECG de 12 derivações', prioridade: 'pedir',
      // Ansiedade clara continua com ECG: é barato e tira arritmia da lista.
      se: function (ctx) { return !ecgLido(ctx) && !asmaLeve(ctx) && !viroseLeve(ctx) && !infeccaoLeve(ctx); },
      motivo: 'Infarto pode aparecer só como falta de ar, sobretudo em idoso, diabético e mulher. O coração que falha enche o pulmão, e a queixa vira respiratória.',
      muda: 'Supra de ST: caminho da reperfusão. Isquemia sem supra: troponina e transferência. Arritmia rápida: tratar o ritmo. Sobrecarga do ventrículo direito com pulmão limpo: sobe a suspeita de TEP.',
      seNormal: 'Não afasta infarto nem TEP. No TEP o achado mais comum é só taquicardia sinusal, em cerca de 40%.',
      quando: 'Na chegada. Dor, suor ou falta de ar sem explicação no pulmão: em até 10 minutos. Repetir se o quadro mudar ou se a dor surgir.',
      semRecurso: 'O monitor mostra o ritmo, mas não avalia ST com segurança. Falta de ar sem causa clara, com risco cardíaco e sem ECG: transferir.',
      fonte: fontes(F.sbcDor, F.ecgTep, RAC)
    },
    {
      id: 'us_pulmao', nome: 'Ultrassom de pulmão: linhas B, derrame e deslizamento', prioridade: 'pedir',
      se: function (ctx) {
        return !simples(ctx) && !(infeccaoLeve(ctx) && (rxLido(ctx) || normal(ctx, 'ausculta_crepitacao'))) && !(examinado(ctx, 'us_linhas_b') && examinado(ctx, 'us_derrame') && examinado(ctx, 'us_deslizamento')) &&
          (grave(ctx) || hipoxia(ctx) || congestao(ctx) || unilateral(ctx) || embolia(ctx) || infeccao(ctx));
      },
      motivo: 'Separa em minutos o pulmão molhado do pulmão seco. Linha B é o eco da água no tecido: um risco vertical que nasce na pleura, vai até o fundo da tela e anda com a respiração.',
      muda: 'Três ou mais linhas B por espaço, em 2 ou mais áreas de cada lado: congestão. Linhas B de um lado só, com febre: pneumonia. Faixa preta acima do diafragma: derrame. Sem deslizamento, na dor súbita: pneumotórax. Pulmão seco com saturação baixa: asma, DPOC ou TEP.',
      seNormal: 'Congestão importante fica pouco provável, mas não afastada: o exame perde cerca de 12% dos casos. Pneumonia longe da pleura também não aparece.',
      quando: 'Junto com o tratamento, antes da radiografia. Fazer antes do diurético, se não atrasar. Repetir depois para ver se secou.',
      semRecurso: 'Convexo para linhas B e derrame; linear para o deslizamento. Dois pontos na frente e dois do lado, em cada hemitórax. Fibrose e síndrome do desconforto respiratório também dão linhas B dos dois lados.',
      fonte: fontes(F.linhasB, F.pneumoUs, RAC, 'Linhas B na insuficiência cardíaca: sensibilidade de 88% e especificidade de 90%; radiografia, 73% e 90%')
    },
    {
      id: 'us_coracao', nome: 'Ultrassom do coração: contração, ventrículo direito e pericárdio', prioridade: 'pedir',
      se: function (ctx) { return !simples(ctx) && !examinado(ctx, 'us_coracao') && (congestao(ctx) || embolia(ctx) || coracao(ctx) || (grave(ctx) && !chia(ctx))); },
      motivo: 'Três perguntas simples: o ventrículo esquerdo contrai bem? O direito está maior que o esquerdo? Há líquido em volta?',
      muda: 'Contração ruim com linhas B: coração como causa. Ventrículo direito grande em paciente instável: TEP, transferir. Derrame com hipotensão: tamponamento.',
      seNormal: 'Contração normal não afasta insuficiência cardíaca: o coração duro contrai bem e enche mal. Também não afasta TEP nem infarto.',
      quando: 'Depois das medidas iniciais. Se deitar piora a falta de ar, fazer sentado.',
      semRecurso: 'Usar o convexo pela janela abaixo do xifoide. Janela ruim é "não vi", nunca "normal". Sem o exame: jugular, terceira bulha, edema e ECG.',
      fonte: fontes(F.escTep, RAC)
    },
    {
      id: 'us_veias', nome: 'Ultrassom das veias das pernas, com compressão', prioridade: 'pedir',
      se: function (ctx) { return !simples(ctx) && embolia(ctx) && !examinado(ctx, 'us_vv_mmii'); },
      motivo: 'O êmbolo quase sempre saiu da perna. Veia com trombo não fecha quando o transdutor aperta. Você tem esse exame, e o D-dímero não.',
      muda: 'Femoral ou poplítea que não fecha, com falta de ar: tratar como TEP e transferir. Rever sangramento antes de anticoagular.',
      seNormal: 'Não afasta TEP: o trombo pode já ter saído inteiro ou estar na pelve.',
      quando: 'Paciente estável com suspeita de TEP, ou enquanto espera a transferência.',
      semRecurso: 'Comparar o diâmetro das panturrilhas e palpar o trajeto venoso. Normal também não afasta.',
      fonte: fontes(F.escTep, RAC)
    },
    {
      id: 'glicemia_capilar', nome: 'Glicemia capilar', prioridade: 'pedir',
      se: function (ctx) {
        return sv(ctx, 'hgt') === null && (temUm(ctx, ['diabetes', 'gliflozina', 'corticoide_cronico']) || grave(ctx) || (pulmaoLimpo(ctx) && !viroseLeve(ctx) && !ansiedadeClara(ctx)));
      },
      motivo: 'Respiração funda com pulmão limpo pode ser o corpo jogando ácido fora pelo ar. A cetoacidose é a causa mais fácil de achar.',
      muda: 'De 200 mg/dL para cima com respiração funda: pedir cetona. Abaixo de 70: corrigir. No asmático diabético, orientar que o corticoide sobe a glicose.',
      seNormal: 'Não afasta cetoacidose em quem usa gliflozina: cerca de 10% das cetoacidoses vêm com glicose abaixo de 200.',
      quando: 'Junto com os sinais vitais. Repetir depois do corticoide no diabético.',
      semRecurso: 'Fita de urina com glicose e cetona, hálito, sede e perda de peso.',
      fonte: fontes(F.cad, F.sbd, RAC)
    },
    {
      id: 'cetona', nome: 'Cetona no sangue ou, se não houver, na urina', prioridade: 'pedir',
      se: function (ctx) { return !simples(ctx) && acidose(ctx) && lab(ctx, 'cetona_sangue') === null && !um(r(ctx, 'cetona'), ['positiva', 'negativa']) && (temUm(ctx, ['diabetes', 'gliflozina']) || vitalEm(ctx, 'hgt', function (g) { return g >= 200; })); },
      motivo: 'Glicose alta diz que falta insulina. Cetona diz que o corpo já queima gordura e produz ácido, e é o ácido que acelera a respiração.',
      muda: 'No sangue, 3,0 mmol/L ou mais com acidose: cetoacidose. Hidratar, ver o potássio antes da insulina e procurar o gatilho. Suspender a gliflozina.',
      seNormal: 'Cetona de sangue abaixo de 0,6 torna cetoacidose improvável. Fita de urina negativa não afasta: ela não mede o principal corpo cetônico.',
      quando: 'Glicemia de 200 ou mais, ou uso de gliflozina com falta de ar, vômito ou mal-estar.',
      semRecurso: 'Diabético, respiração funda, pulmão limpo e desidratação: conduzir como cetoacidose e transferir.',
      fonte: fontes(F.cad, RAC)
    },

    // ---------- Radiografia ----------
    {
      id: 'rx_torax', nome: 'Radiografia de tórax', prioridade: 'pedir',
      se: function (ctx) {
        return !simples(ctx) && !(infeccaoLeve(ctx) && normal(ctx, 'ausculta_crepitacao')) && !rxLido(ctx) && !semRx(ctx) &&
          (hipoxia(ctx) || grave(ctx) || infeccao(ctx) || unilateral(ctx) || congestao(ctx) || embolia(ctx) || tosseLonga(ctx) || tem(ctx, 'dpoc'));
      },
      motivo: 'Indicada se houver hipoxemia, febre com estertor, ausculta diferente de um lado, suspeita de congestão, tosse longa ou crise que não melhora. Na asma, só para pneumotórax, ar no mediastino ou consolidação.',
      muda: 'Consolidação com quadro agudo: pneumonia. Vasos cheios e coração grande: congestão. Linha de pleura sem vaso fora: pneumotórax. Seio velado: derrame. Opacidade ou cavidade no ápice com tosse longa: tuberculose, máscara e isolamento.',
      seNormal: 'Não afasta congestão: perde cerca de 1 em 4. Não afasta pneumonia muito recente. Radiografia limpa com saturação baixa aumenta a suspeita de TEP.',
      quando: 'Depois de estabilizar. Em pé e em inspiração, se der. Grávida com suspeita de pneumonia: não adiar, em qualquer idade gestacional. Pneumotórax hipertensivo não espera imagem.',
      semRecurso: 'Ultrassom de pulmão. Febre com estertor localizado já permite tratar como pneumonia; decidir o destino pelo CRB-65, pela saturação e pelas comorbidades.',
      fonte: fontes(F.asma, F.linhasB, F.gripe, RAC, 'Sensibilidade da radiografia na insuficiência cardíaca aguda: 73%')
    },
    {
      id: 'rx_torax_fora', nome: 'Radiografia de tórax na referência (a unidade não tem)', prioridade: 'considerar',
      se: function (ctx) { return semRx(ctx) && !simples(ctx) && (hipoxia(ctx) || unilateral(ctx) || tosseLonga(ctx) || grave(ctx)); },
      motivo: 'Vale o deslocamento quando o resultado muda o destino: lado com murmúrio diminuído, saturação baixa sem causa ou tosse de semanas.',
      muda: 'Pneumotórax, derrame grande ou lesão no ápice mudam a conduta. Pneumonia típica e estável não precisa da imagem para começar o antibiótico.',
      seNormal: 'Vale o mesmo da feita na unidade: não afasta TEP nem congestão inicial.',
      quando: 'Agora, se instável ou com hipoxemia, junto com a transferência. Tosse longa e estável: pelo posto, em dias.',
      semRecurso: 'Ultrassom de pulmão e reavaliação marcada em 48 horas. O prazo é escolha operacional.',
      fonte: RAC
    },

    // ---------- Sangue ----------
    {
      id: 'hemograma', nome: 'Hemograma com plaquetas', prioridade: 'pedir',
      se: function (ctx) { return !simples(ctx) && !infeccaoLeve(ctx) && (infeccao(ctx) || anemia(ctx) || embolia(ctx) || hipoxia(ctx) || grave(ctx) || (pulmaoLimpo(ctx) && resposta(ctx, 'inicio', 'semanas'))); },
      motivo: 'A hemoglobina é o caminhão do oxigênio. Com pouca, falta oxigênio no corpo e o oxímetro continua marcando normal.',
      muda: 'Hemoglobina baixa explica a falta de ar aos esforços: procurar sangramento. Leucócitos altos apoiam infecção bacteriana, sem fechar. Plaqueta baixa: rever antes de anticoagular e pensar em dengue ou sepse.',
      seNormal: 'Leucócito normal não afasta pneumonia, sobretudo no idoso.',
      quando: 'Com febre e gravidade, palidez, sangramento ou suspeita de TEP. Pneumonia leve, jovem e com vitais bons dispensa.',
      semRecurso: 'Olhar conjuntiva e palma, perguntar de fezes pretas e menstruação volumosa. Na pneumonia, o CRB-65 não usa sangue.',
      fonte: fontes(F.bts, F.leuco, RAC)
    },
    {
      id: 'creatinina', nome: 'Creatinina', prioridade: 'pedir',
      se: function (ctx) {
        return !simples(ctx) && (acidose(ctx) || congestao(ctx) || embolia(ctx) || temUm(ctx, ['drc', 'dialise']) || (infeccao(ctx) && (grave(ctx) || hipoxia(ctx) || (idade(ctx) !== null && idade(ctx) >= 65))));
      },
      motivo: 'O rim que para retém água e ácido, e os dois dão falta de ar. Ele também decide a dose de enoxaparina e de antibiótico.',
      muda: 'Alta com congestão e pouca urina: o diurético pode não bastar, discutir diálise. Alta com pulmão limpo e respiração funda: acidose do rim. Ajustar dose dos remédios.',
      seNormal: 'Idoso magro pode ter rim ruim com creatinina normal: calcular a depuração com idade e peso.',
      quando: 'Na chegada, sem atrasar o tratamento. Repetir em quem recebe diurético e fica em observação.',
      semRecurso: 'Perguntar diurese, diálise perdida e exame antigo. Dialítico congesto: transferir para onde haja diálise.',
      fonte: fontes(F.rim, RAC)
    },
    {
      id: 'potassio', nome: 'Potássio', prioridade: 'pedir',
      se: function (ctx) {
        return !simples(ctx) && ((chia(ctx) && grave(ctx)) || congestao(ctx) || acidose(ctx) || temUm(ctx, ['drc', 'dialise']) || resposta(ctx, 'ecg_resultado', 'arritmia'));
      },
      motivo: 'O salbutamol empurra o potássio do sangue para dentro da célula, e furosemida e corticoide somam a perda. Potássio baixo solta arritmia e enfraquece o músculo, inclusive o que respira.',
      muda: 'Baixo: repor e manter o broncodilatador, com monitor. Alto em renal com ECG alterado: tratar já. Na cetoacidose, o valor decide se a insulina pode começar.',
      seNormal: 'Vale para aquela hora. Depois de várias nebulizações ou de insulina, ele pode cair.',
      quando: 'Crise grave com nebulização repetida, doença renal, diurético, arritmia ou suspeita de cetoacidose. Asma leve não precisa.',
      semRecurso: 'ECG: T achatada e onda U sugerem baixo; T estreita e pontuda com QRS largo, alto. ECG normal não afasta nenhum dos dois.',
      fonte: fontes(F.potassio, F.cad, RAC)
    },
    {
      id: 'troponina', nome: 'Troponina', prioridade: 'pedir',
      se: function (ctx) { return !simples(ctx) && ecgLido(ctx) && !troponinaFeita(ctx) && !um(r(ctx, 'troponina'), ['negativa', 'positiva']) && coracao(ctx) && (isquemia(ctx) || idade(ctx) === null || idade(ctx) >= 40 || simEm(ctx, ['dor_toracica', 'sincope']) || tem(ctx, 'cardiopatia')); },
      motivo: 'Só pedir com suspeita de coração: dor, ECG alterado, edema pulmonar sem causa, ou falta de ar com pulmão limpo em idoso, diabético ou renal.',
      muda: 'Acima do percentil 99 e mudando entre as coletas, com quadro compatível: infarto, transferir. Alta e parada: rim ou insuficiência cardíaca crônica. No TEP confirmado, alta indica maior risco.',
      seNormal: 'Uma coleta precoce não afasta infarto. Também não afasta TEP.',
      quando: 'Na chegada, e de novo em 3 a 6 horas na convencional ou no teste rápido. Com supra de ST, não esperar o resultado.',
      semRecurso: 'ECG seriado. Isquemia no ECG ou suspeita alta: transferir sem ela.',
      fonte: fontes(F.sbcDor, F.esc, F.escTep, RAC)
    },

    // ---------- Infecção ----------
    {
      id: 'teste_gripe_covid', nome: 'Teste de influenza e covid', prioridade: 'considerar',
      se: function (ctx) { return !viroseLeve(ctx) && !ansiedadeClara(ctx) && (simEm(ctx, ['febre', 'contato_gripe']) || vitalEm(ctx, 'tax', function (t) { return t >= 37.8; })); },
      motivo: 'As duas doenças não se separam só pela clínica. O teste importa quando há gravidade ou risco, porque muda antiviral, isolamento e notificação.',
      muda: 'Influenza com risco ou gravidade: oseltamivir, que começa pela suspeita. Covid com risco: ver o antiviral disponível na rede. Os dois: máscara e isolamento.',
      seNormal: 'Teste rápido negativo não afasta: depende do dia e da coleta. Com gravidade, manter o tratamento pela clínica.',
      quando: 'Na chegada, sem segurar o oseltamivir, que rende mais nas primeiras 48 horas. Na síndrome respiratória aguda grave, colher de preferência antes do antiviral.',
      semRecurso: 'Tratar influenza pela clínica se houver risco ou gravidade. Colher material para a vigilância nos casos graves.',
      fonte: fontes(F.gripe, RAC, 'Sensibilidade do teste rápido: não confirmado')
    },
    {
      id: 'trm_tb', nome: 'Escarro para tuberculose: teste rápido molecular (TRM-TB)', prioridade: 'pedir',
      se: tosseLonga,
      motivo: 'Tosse de 3 semanas ou mais é tuberculose até ser investigada. Em pessoa com HIV, situação de rua, indígena, privado de liberdade ou profissional de saúde, vale tosse de qualquer duração.',
      muda: 'Detectado: tratar pela rede, notificar, ver a resistência à rifampicina e avaliar os contatos. Máscara cirúrgica e quarto ventilado já na suspeita.',
      seNormal: 'Um teste negativo com radiografia e história sugestivas não encerra: cultura e reavaliação no posto. Ele também não detecta outras micobactérias.',
      quando: 'Uma amostra de escarro, em local aberto. O resultado sai em cerca de 1 hora e meia onde há o aparelho. Oferecer teste de HIV junto.',
      semRecurso: 'Baciloscopia em duas amostras: uma agora e outra na manhã seguinte, ao acordar. Se você não pode colher, encaminhar ao posto com pedido escrito e radiografia. Evitar quinolona antes: ela mascara tuberculose.',
      fonte: fontes(F.tb, F.tbSint, RAC)
    },

    // ---------- Só se existirem ----------
    {
      id: 'gasometria', nome: 'Gasometria (só se existir)', prioridade: 'considerar',
      se: function (ctx) { return !simples(ctx) && (grave(ctx) || hipoxia(ctx) || acidose(ctx) || (tem(ctx, 'dpoc') && vitalEm(ctx, 'glasgow', function (g) { return g < 15; }))); },
      motivo: 'O oxímetro mostra o oxigênio, mas não o gás carbônico nem o ácido. É o gás carbônico que diz se o paciente está cansando.',
      muda: 'pH abaixo de 7,35 com PaCO2 acima de 45 mmHg, mantido 30 minutos depois do tratamento: ventilação não invasiva e transferência. pH baixo com PaCO2 baixa: acidose metabólica, procurar cetona, rim e sepse.',
      seNormal: 'Não afasta TEP. Na asma grave, PaCO2 "normal" é sinal ruim: quem respira rápido deveria estar com ela baixa.',
      quando: 'Doente grave, queda inesperada da saturação abaixo de 94%, risco de reter gás carbônico com sonolência, ou suspeita de acidose. No DPOC, repetir 30 a 60 minutos depois de mudar o oxigênio.',
      semRecurso: 'Reavaliar a cada 15 a 30 minutos: sonolência, fala, frequência e musculatura. Sonolento com saturação boa em oxigênio pode estar retendo gás carbônico: alvo de 88 a 92%, ventilação não invasiva se houver, e transferir. Frequência que cai com piora da consciência é cansaço. O intervalo é escolha operacional.',
      fonte: fontes(F.bts, F.asma, RAC)
    },
    {
      id: 'peptideo_natriuretico', nome: 'BNP ou NT-proBNP (só se existir)', prioridade: 'considerar',
      se: function (ctx) {
        return !simples(ctx) && congestao(ctx) && !resposta(ctx, 'rx_torax', 'congestao') && !alteradoEm(ctx, ['us_linhas_b']) && lab(ctx, 'bnp') === null && lab(ctx, 'nt_probnp') === null;
      },
      motivo: 'O coração esticado solta esse hormônio. Serve para a dúvida entre pulmão e coração, e ajuda mais quando vem baixo.',
      muda: 'BNP abaixo de 100 ou NT-proBNP abaixo de 300 pg/mL: insuficiência cardíaca aguda improvável, procurar outra causa. Alto: apoia, sem fechar.',
      seNormal: 'Obeso pode ter valor baixo com insuficiência cardíaca. Quadro típico com linhas B manda mais que o número.',
      quando: 'Só na dúvida. Edema agudo evidente não precisa.',
      semRecurso: 'Quase nunca faz falta: piora ao deitar, jugular cheia, terceira bulha, linhas B dos dois lados e radiografia respondem. A melhora com diurético e nitrato apoia.',
      fonte: fontes(F.bnp, F.probnp, F.linhasB, RAC)
    },
    {
      id: 'd_dimero_ausente', nome: 'D-dímero (a unidade não tem: o que fazer sem ele)', prioridade: 'considerar',
      se: function (ctx) { return !simples(ctx) && embolia(ctx); },
      motivo: 'Ele só afasta TEP em quem tem probabilidade baixa ou intermediária. Boa parte dos casos se resolve sem ele.',
      muda: 'Suspeita baixa e PERC zerado: TEP afastado sem exame. Wells acima de 4: transferir para angiotomografia. No meio do caminho: ultrassom das veias e, sem outra causa clara, transferir para dosar.',
      seNormal: 'Se a referência dosar: abaixo de 500 ng/mL, ou da idade vezes 10 a partir dos 50 anos, afasta TEP com Wells até 4.',
      quando: 'Primeiro o seu julgamento, depois PERC e Wells. PERC só vale com suspeita abaixo de 15%.',
      semRecurso: 'Probabilidade intermediária ou alta com transferência demorada: considerar anticoagular já, sem sangramento nem contraindicação. Instável: ventrículo direito no ultrassom e transferência imediata.',
      fonte: fontes(F.sbcDor, F.escTep, RAC)
    },
    {
      id: 'carboxihemoglobina', nome: 'Carboxihemoglobina (só na referência)', prioridade: 'considerar',
      se: function (ctx) { return simEm(ctx, ['fumaca_gas']); },
      motivo: 'O monóxido de carbono ocupa o lugar do oxigênio na hemoglobina. O oxímetro comum não vê a diferença e marca normal.',
      muda: 'Nada do começo: a suspeita já manda dar oxigênio em máscara com reservatório, 15 L/min, seja qual for a saturação. O valor ajuda a referência a decidir câmara hiperbárica.',
      seNormal: 'Colhida depois de horas de oxigênio pode vir baixa e não afasta. Vale a história.',
      quando: 'Se houver, colher antes ou logo no início do oxigênio, sem atrasar.',
      semRecurso: 'Tratar pela história: fogo, aquecedor, motor em lugar fechado, mais gente da casa com dor de cabeça. Síncope, confusão, gestação ou ECG alterado: transferir.',
      fonte: fontes(F.bts, RAC)
    },

    // ---------- Não pedir ----------
    // A tela destaca nome e motivo destes itens: o essencial fica no motivo.
    {
      id: 'np_asma_leve', nome: 'Radiografia, gasometria, hemograma e potássio na asma leve', prioridade: 'nao_pedir',
      se: asmaLeve,
      motivo: 'Fala frases inteiras, satura bem e já tem diagnóstico: a resposta ao broncodilatador é o seu exame. Radiografia só se houver febre, dor de um lado, murmúrio diferente ou falta de melhora.',
      muda: 'Nada. A receita e a alta são as mesmas.',
      seNormal: 'Não acrescenta segurança. O que protege é corticoide inalatório, técnica do espaçador e retorno orientado.',
      quando: 'Rever se não melhorar com o tratamento ou se a saturação cair.',
      semRecurso: 'Não faz falta.',
      fonte: fontes(F.asma, RAC)
    },
    {
      id: 'np_virose', nome: 'Hemograma, PCR e radiografia na virose sem alarme', prioridade: 'nao_pedir',
      se: viroseLeve,
      motivo: 'Saturação de 95% ou mais, respiração calma, pulmão limpo e sem doença de risco. Hemograma alterado aqui confunde e puxa antibiótico sem indicação. O teste de gripe ou covid só entra se for mudar isolamento ou afastamento.',
      muda: 'Nada. O tratamento é de sintomas.',
      seNormal: 'Não acrescenta.',
      quando: 'Rever se a febre voltar depois de melhorar, se surgir falta de ar de verdade ou saturação de 94% ou menos.',
      semRecurso: 'Não faz falta.',
      fonte: fontes(F.gripe, RAC)
    },
    {
      id: 'np_ansiedade', nome: 'Radiografia, troponina, D-dímero e gasometria na ansiedade clara', prioridade: 'nao_pedir',
      se: ansiedadeClara,
      motivo: 'Jovem, com gatilho, pulmão limpo, saturação e frequência cardíaca normais, sem fator de risco para trombose. O exame físico e o ECG já cumpriram o papel. Mais exame aumenta o medo e o alarme falso.',
      muda: 'Nada. Acalmar, respirar devagar e reavaliar em 20 a 30 minutos.',
      seNormal: 'Não acrescenta.',
      quando: 'Rever se a saturação cair, a frequência não baixar com a calma, ou surgir desmaio ou dor na panturrilha.',
      semRecurso: 'Não faz falta.',
      fonte: fontes(F.sbcDor, RAC, 'Idade abaixo de 40 anos e tempo de reavaliação: escolha operacional')
    }
  ];

  // Com valor normal a tela mostra só as frases de "falseia" que contêm "normal" ou "escond".
  var interpretar = [
    {
      id: 'spo2_ar_ambiente', nome: 'SpO2 em ar ambiente', unidade: '%', passo: 1,
      faixa: function (ctx) { return { min: temUm(ctx, ['dpoc', 'oxigenio_casa']) ? 88 : 94, max: null }; },
      alto: 'Não se aplica.',
      baixo: 'Oxigênio não está chegando ao sangue. Com chiado, asma ou DPOC; com estertor dos dois lados, congestão; de um lado, pneumonia; com pulmão limpo, TEP. Alvo ao tratar: 94 a 98%, ou 88 a 92% no DPOC e em quem corre risco de reter gás carbônico. Quem usa oxigênio em casa: comparar com o valor habitual.',
      falseia: 'Monóxido de carbono engana: o número fica normal ou alto e a célula sufoca. Anemia dá SpO2 normal com pouco oxigênio no sangue. Gás carbônico alto também não aparece: saturação normal em oxigênio não garante boa ventilação. Mão fria, má perfusão, tremor e esmalte escuro atrapalham a leitura: ver se a onda é regular e se o pulso bate com o ECG; limpar a unha, aquecer, trocar de dedo ou usar a orelha. Valor de 94% parece normal, mas na síndrome gripal o Ministério já conta como síndrome respiratória aguda grave.',
      critico: { abaixo: null, acima: null, fonte: 'Corte crítico único: não confirmado. Vale o alvo por perfil' },
      fonte: fontes(F.bts, F.gripe, RAC, 'Esmalte, frio e má perfusão: não confirmado em fonte aberta')
    },

    // ---------- Radiografia, na ordem de leitura ----------
    {
      id: 'rx_inspiracao', nome: 'Radiografia 1. Qualidade: arcos costais da frente acima do diafragma', unidade: 'arcos', passo: 1,
      faixa: fixa(5, 6),
      alto: 'Pulmão muito cheio de ar: DPOC ou crise de asma. Diafragma plano e coração estreito reforçam.',
      baixo: 'Inspirou pouco. O pulmão espremido parece congesto e o coração parece grande. Não concluir nada: repetir ou usar o ultrassom.',
      falseia: 'Mesmo com número normal, conferir a rotação: a ponta das duas clavículas deve ficar à mesma distância da coluna. Se a escápula cobre o pulmão, o filme é AP e aumenta o coração.',
      critico: SEM_CRITICO,
      fonte: fontes(F.rx, RAC)
    },
    {
      id: 'rx_indice_cardiotoracico', nome: 'Radiografia 2. Coração: largura dividida pela largura do tórax', unidade: '%', passo: 1,
      faixa: fixa(null, 50),
      alto: 'Coração grande, se o filme é PA, em pé e bem inspirado. Com vasos cheios no ápice, reforça insuficiência cardíaca. Silhueta em moringa com jugular cheia: pensar em derrame no pericárdio.',
      baixo: 'Não se aplica.',
      falseia: 'Normal não afasta: no infarto e na crise hipertensiva o edema aparece antes de o coração crescer. Em AP ou deitado não dá para dizer que está grande. Conta: maior largura do coração dividida pela maior largura interna do tórax, vezes 100.',
      critico: SEM_CRITICO,
      fonte: fontes(F.rx, RAC)
    },
    {
      id: 'rx_sinais_congestao', nome: 'Radiografia 3. Congestão: quantos destes 4 sinais', unidade: 'de 4', passo: 1,
      faixa: fixa(null, 0),
      alto: 'Contar: vasos do ápice mais grossos que os da base; risquinhos horizontais curtos na borda, perto da base (Kerley B); parede de brônquio borrada; manchas em asa de borboleta. Quanto mais sinais dos dois lados, mais provável a congestão. Tratar pela clínica, sem esperar a imagem.',
      baixo: 'Não se aplica.',
      falseia: 'Normal não afasta congestão: a radiografia perde cerca de 1 em 4. Deitado, os vasos do ápice engrossam em qualquer pessoa. Contagem de sinais é guia de leitura, não escore validado.',
      critico: SEM_CRITICO,
      fonte: fontes(F.linhasB, RAC, 'Os 4 sinais e a contagem: não confirmado em fonte aberta')
    },
    {
      id: 'rx_consolidacao', nome: 'Radiografia 4. Consolidação: quantos lobos', unidade: 'lobos', passo: 1,
      faixa: fixa(null, 0),
      alto: 'Mancha branca com brônquio preto dentro: alvéolo cheio. Com febre e tosse, pneumonia. Dois lobos ou mais: maior gravidade, rever oxigênio e destino. Ápice ou cavidade com tosse longa: tuberculose. Mancha em cunha na periferia sem febre: lembrar infarto pulmonar por TEP.',
      baixo: 'Não se aplica.',
      falseia: 'Normal não afasta pneumonia no começo ou no desidratado. Olhar atrás do coração e abaixo do diafragma, onde ela se esconde. Se a borda do coração sumiu, é lobo médio ou língula; se sumiu o diafragma, é lobo inferior. Fumante acima de 50 anos: repetir em 6 semanas para não perder tumor (prazo não confirmado).',
      critico: SEM_CRITICO,
      fonte: RAC
    },
    {
      id: 'rx_derrame', nome: 'Radiografia 5. Derrame: altura do líquido acima do seio lateral', unidade: 'cm', passo: 0.5,
      faixa: fixa(null, 0),
      alto: 'Seio lateral velado com curva para cima: líquido. Dos dois lados com coração grande: insuficiência cardíaca. De um lado com febre: derrame da pneumonia, puncionar. De um lado sem febre: tuberculose, câncer ou TEP. Mediastino empurrado: volume grande, drenar e transferir.',
      baixo: 'Não se aplica.',
      falseia: 'Seio normal não afasta derrame pequeno, e deitado o líquido se espalha e só deixa o lado mais cinza. Confirmar com ultrassom antes de puncionar. Se o mediastino é puxado para o lado branco, é atelectasia, não derrame.',
      critico: SEM_CRITICO,
      fonte: fontes(F.rx, F.pleura, RAC)
    },
    {
      id: 'rx_pneumotorax', nome: 'Radiografia 6. Pneumotórax: distância entre a pleura e a parede', unidade: 'cm', passo: 0.1,
      faixa: fixa(null, 0),
      alto: 'Linha fina da pleura sem vaso para fora dela. A conduta vem do sintoma. Com falta de ar, DPOC ou saturação baixa: aspirar ou drenar e transferir. Hipotensão com jugular cheia: descomprimir já.',
      baixo: 'Não se aplica.',
      falseia: 'Radiografia normal feita deitado não afasta: perde cerca de metade dos pneumotórax do trauma. Usar o ultrassom. Dobra de pele, borda da escápula e bolha de enfisema imitam a linha: não drenar bolha.',
      critico: SEM_CRITICO,
      fonte: fontes(F.pleura, F.pneumoUs, RAC, 'Corte de 2 cm para intervir: não confirmado')
    },

    // ---------- Ultrassom ----------
    {
      id: 'us_linhas_b_areas', nome: 'Ultrassom: áreas com 3 ou mais linhas B, no lado menos acometido', unidade: 'áreas', passo: 1,
      faixa: fixa(null, 1),
      alto: 'Duas áreas ou mais em cada lado: água nos dois pulmões. Com jugular cheia e piora ao deitar, é congestão. Com febre e pleura irregular, pensar em pneumonia viral ou síndrome do desconforto respiratório.',
      baixo: 'Não se aplica.',
      falseia: 'Normal torna congestão improvável, mas não afasta: perde cerca de 12%, mais ainda depois do diurético. Se um lado tem muitas e o outro nenhuma, o número fica normal e pode esconder pneumonia unilateral. Contar o maior número visto num espaço entre costelas. Fibrose pulmonar também dá linhas B.',
      critico: SEM_CRITICO,
      fonte: fontes(F.linhasB, RAC)
    },

    // ---------- Gasometria ----------
    {
      id: 'ph', nome: 'Gasometria 1. pH', unidade: '', passo: 0.01,
      faixa: fixa(7.35, 7.45),
      alto: 'Está respirando demais, se a PaCO2 está baixa: dor, ansiedade, TEP, pneumonia ou começo da crise de asma. Se o bicarbonato está alto: vômito ou diurético.',
      baixo: 'Olhar a PaCO2. Alta: o pulmão não ventila (DPOC, fadiga, sedação). Baixa: sobra ácido (cetoacidose, rim, sepse), e o pulmão está compensando.',
      falseia: 'pH normal pode esconder dois distúrbios que se anulam: ler junto com PaCO2 e bicarbonato. Bolha de ar e demora na análise alteram. Amostra venosa serve para o pH na cetoacidose, não para o oxigênio.',
      critico: { abaixo: null, acima: null, fonte: 'Crítico laboratorial não confirmado. Na cetoacidose, abaixo de 7,0 é grave (consenso de 2024)' },
      fonte: fontes(F.nbme, F.bts, F.cad, RAC)
    },
    {
      id: 'paco2', nome: 'Gasometria 2. PaCO2 arterial', unidade: 'mmHg', passo: 1,
      faixa: fixa(33, 45),
      alto: 'Está ventilando pouco. Com pH abaixo de 7,35, é agudo: ajustar o oxigênio para 88 a 92%, broncodilatador e ventilação não invasiva se persistir por 30 minutos. Com pH normal e bicarbonato acima de 28, é retenção antiga. Na asma, é cansaço: transferir.',
      baixo: 'Respira rápido: TEP, pneumonia, congestão, dor, ansiedade ou resposta à acidose. Se o pH também está baixo, a causa é o ácido, não a ansiedade.',
      falseia: 'PaCO2 normal na crise grave de asma não é boa notícia: acima de 40 já entra no grupo de maior gravidade. Grávida respira mais e tem valor basal mais baixo. Amostra venosa dá valor maior.',
      critico: { abaixo: null, acima: null, fonte: 'não confirmado' },
      fonte: fontes(F.nbme, F.bts, F.asma, F.gestacao, RAC)
    },
    {
      id: 'bicarbonato', nome: 'Gasometria 3. Bicarbonato', unidade: 'mEq/L', passo: 1,
      // Só cortes de decisão foram confirmados: a tela mostra os dois lados e manda comparar com o laudo.
      faixa: fixa(null, null),
      alto: 'Acima de 28 com PaCO2 alta: o rim já compensou, retenção antiga de gás carbônico. Sem PaCO2 alta: diurético ou vômito.',
      baixo: 'Foi gasto para neutralizar ácido. De 18 para baixo, com cetona e glicose altas ou diabetes: cetoacidose; abaixo de 10, grave. Sem cetona: rim, sepse, diarreia intensa ou intoxicação.',
      falseia: 'Vômito junto com cetoacidose pode deixar o valor quase normal. Hiperventilação antiga baixa um pouco sem acidose.',
      critico: { abaixo: null, acima: null, fonte: 'não confirmado' },
      fonte: fontes(F.bts, F.cad, RAC)
    },
    {
      id: 'pao2', nome: 'Gasometria 4. PaO2 em ar ambiente', unidade: 'mmHg', passo: 1,
      faixa: fixa(75, 105),
      alto: 'Está recebendo oxigênio. No DPOC, acima de 75 mmHg aumenta o risco de acidose: reduzir para o alvo de 88 a 92%, sem retirar de uma vez.',
      baixo: 'O oxigênio não passa para o sangue. Com ausculta e radiografia limpas, TEP. Com alteração, pneumonia, congestão ou crise de broncoespasmo. Idoso tem valor habitual mais baixo.',
      falseia: 'Normal não afasta TEP nem monóxido de carbono. Vale só em ar ambiente. Amostra venosa dá valor falsamente baixo: comparar com o oxímetro.',
      critico: { abaixo: null, acima: null, fonte: 'não confirmado' },
      fonte: fontes(F.nbme, F.bts, RAC)
    },

    // ---------- Sangue ----------
    {
      id: 'hemoglobina', nome: 'Hemoglobina', unidade: 'g/dL', passo: 0.1,
      faixa: porSexo([13.2, 16.7], [12.0, 15.1]),
      alto: 'No DPOC e no fumante, mostra falta de oxigênio de longa data. Sangue concentrado por desidratação também sobe.',
      baixo: 'Falta transporte de oxigênio: cansaço aos esforços, coração acelerado, pulmão limpo e saturação normal. Causa comum: sangramento lento. Queda leve não explica falta de ar em repouso: procurar outra causa.',
      falseia: 'Normal não afasta sangramento agudo: a queda aparece horas depois. Desidratação esconde anemia. Gestação e congestão diluem.',
      critico: { abaixo: 6.3, acima: 20.2, fonte: fontes(F.critico, 'É valor para avisar o médico, não gatilho de transfusão') },
      fonte: fontes(F.hemograma, F.gestacao, F.bts, RAC)
    },
    {
      id: 'leucocitos', nome: 'Leucócitos', unidade: '/mm³', passo: 100,
      faixa: porSexo([2800, 9700], [2600, 9900]),
      alto: 'Com febre, escarro purulento e consolidação, pneumonia bacteriana. Corticoide e estresse da crise também elevam: asmático medicado com leucócito alto e sem febre não precisa de antibiótico por isso.',
      baixo: 'Pode ser vírus. Com pneumonia e estado geral ruim, é sinal de gravidade.',
      falseia: 'Normal não afasta pneumonia, sobretudo no idoso e no imunossuprimido. O limite inferior desta pesquisa brasileira é mais baixo que o de muitos laudos.',
      critico: { abaixo: 1300, acima: 57000, fonte: F.critico },
      fonte: fontes(F.hemograma, F.leuco, RAC)
    },
    {
      id: 'plaquetas', nome: 'Plaquetas', unidade: '/mm³', passo: 1000,
      faixa: porSexo([143000, 315000], [145000, 337000]),
      alto: 'Reação a inflamação ou falta de ferro. Em geral não muda a conduta da falta de ar.',
      baixo: 'Rever antes de anticoagular e discutir com a referência. Com febre, pensar em dengue e sepse: na dengue, falta de ar pode ser derrame pleural por extravasamento.',
      falseia: 'O anticoagulante do tubo (EDTA) pode agrupar plaquetas e dar valor falsamente baixo: ver a lâmina ou repetir em citrato.',
      critico: { abaixo: 25000, acima: 984000, fonte: fontes(F.critico, 'É valor para avisar o médico; o limite para anticoagular é mais alto') },
      fonte: fontes(F.hemograma, F.pseudoPlaq, RAC)
    },
    {
      id: 'potassio', nome: 'Potássio', unidade: 'mEq/L', passo: 0.1,
      faixa: fixa(3.5, 5.0),
      alto: 'Rim doente, diálise perdida, IECA, BRA e espironolactona. Também na cetoacidose, em que sai da célula. Fazer ECG já. O salbutamol nebulizado ajuda a baixar, mas não substitui o cálcio se o ECG mudou.',
      baixo: 'Salbutamol repetido joga o potássio para dentro da célula; furosemida e corticoide aumentam a perda. Repor, olhar o ritmo e o QT. Não suspender o broncodilatador da crise. Cuidado ao somar azitromicina ou quinolona, que alongam o QT.',
      falseia: 'Normal no começo da cetoacidose esconde falta no corpo: cai com a insulina. ECG normal não afasta potássio alto. Hemólise, garrote demorado e mão fechada com força elevam: repetir se não combina.',
      critico: { abaixo: 2.8, acima: 6.1, fonte: fontes(F.critico, 'A AAFP 2015 indica tratamento urgente abaixo de 2,5 ou acima de 6,5, ou antes disso com sintoma, ECG alterado ou cardiopatia') },
      fonte: fontes(F.nbme, F.potassio, F.hemolise, F.cad, RAC)
    },
    {
      id: 'creatinina', nome: 'Creatinina', unidade: 'mg/dL', passo: 0.01,
      faixa: porSexo([0.69, 1.25], [0.53, 1.05]),
      alto: 'Rim antigo, coração que bombeia pouco, desidratação ou sepse. Com congestão e pouca urina, discutir diálise. Calcular a depuração antes da enoxaparina.',
      baixo: 'Pouca massa muscular ou gestação. Não é problema.',
      falseia: 'Normal em idoso magro pode esconder rim ruim: usar idade e peso. Demora horas para subir. Na gestação o esperado é cerca de 0,5 a 0,7.',
      critico: { abaixo: null, acima: 7.2, fonte: F.critico },
      fonte: fontes(F.creatinina, F.rim, F.gestacao, RAC)
    },
    {
      id: 'glicemia', nome: 'Glicemia (sem jejum)', unidade: 'mg/dL', passo: 1,
      faixa: fixa(70, 140),
      alto: 'De 200 para cima com respiração funda e pulmão limpo: pedir cetona. Corticoide, salbutamol, infecção e estresse também elevam: sem cetona e sem sintomas, só acompanhar.',
      baixo: 'Tratar já abaixo de 70. Explica suor, tremor e agitação, que imitam ansiedade.',
      falseia: 'Normal não afasta cetoacidose em quem usa gliflozina: pedir cetona. Betabloqueador esconde o tremor da hipoglicemia. Mão suja de açúcar eleva a capilar; má perfusão altera a medida.',
      critico: { abaixo: 49, acima: 476, fonte: fontes(F.critico, 'Não esperar o valor crítico para tratar: abaixo de 70 já se corrige (SBD 2023)') },
      fonte: fontes(F.nbme, F.sbd, F.cad, RAC)
    },
    {
      id: 'cetona_sangue', nome: 'Cetona no sangue (beta-hidroxibutirato)', unidade: 'mmol/L', passo: 0.1,
      faixa: fixa(null, 0.5),
      alto: 'De 3,0 para cima, com acidose e diabetes: cetoacidose. Acima de 6,0: grave. Entre 0,6 e 2,9: pode ser jejum, vômito, álcool ou cetoacidose começando: repetir em 1 a 2 horas e ver bicarbonato, se houver (prazo não confirmado).',
      baixo: 'Não se aplica.',
      falseia: 'Normal torna cetoacidose improvável; se a respiração continua funda, procurar rim, sepse e intoxicação. A fita de urina mede outro corpo cetônico: pode subestimar no início e continuar positiva depois da melhora.',
      critico: { abaixo: null, acima: 2.9, fonte: fontes('Corte diagnóstico de 3,0 mmol/L', F.cad) },
      fonte: fontes(F.cad, RAC)
    },

    // ---------- Coração e trombo ----------
    {
      id: 'troponina_teste', nome: 'Troponina qualitativa (0 = negativa, 1 = positiva)', unidade: 'teste rápido', passo: 1,
      faixa: fixa(null, 0),
      alto: 'Há lesão do músculo cardíaco. Com dor ou ECG alterado, conduzir como infarto e transferir. Na falta de ar sem isso, pensar também em TEP, edema agudo, miocardite, arritmia, sepse e rim doente.',
      baixo: 'Não se aplica.',
      falseia: 'O teste negativo não é exame normal: perde infarto pequeno ou recente. Precisa ser repetido em 3 a 6 horas. Sem linha de controle, o teste não vale.',
      critico: { abaixo: null, acima: 0, fonte: 'Positivo já pede avaliação imediata. Regra do app' },
      fonte: fontes(F.esc, F.sbcDor, RAC, 'Sensibilidade do teste rápido qualitativo: não confirmado')
    },
    {
      id: 'troponina', nome: 'Troponina quantitativa', unidade: 'conforme o laudo', passo: 0.001,
      // Sem faixa fixa: depende do kit. Nulo = "compare com o laudo", nunca "normal".
      faixa: fixa(null, null),
      alto: 'Acima do percentil 99 do kit: há lesão do coração. Subindo ou descendo, com quadro compatível, é infarto. Parada, é mais rim ou insuficiência cardíaca. No TEP, indica ventrículo direito sofrendo.',
      baixo: 'Depende da hora do início. Com menos de 3 horas não afasta nada: repetir.',
      falseia: 'Idade, rim doente e insuficiência cardíaca mantêm valor alto sem infarto novo. Não comparar kits diferentes, nem ng/mL com ng/L (1 ng/mL = 1.000 ng/L).',
      critico: { abaixo: null, acima: null, fonte: 'Depende do kit. Qualquer valor acima do percentil 99 já pede avaliação' },
      fonte: fontes(F.sbcDor, F.esc, F.escTep, RAC)
    },
    {
      id: 'bnp', nome: 'BNP (se existir)', unidade: 'pg/mL', passo: 1,
      faixa: fixa(null, 99),
      alto: 'Acima de 500: insuficiência cardíaca provável. De 100 a 500: zona de dúvida, decidir pela clínica e pelas linhas B. TEP, fibrilação atrial, rim doente, sepse e idade também elevam.',
      baixo: 'Não se aplica.',
      falseia: 'Normal torna insuficiência cardíaca improvável, mas o obeso pode ter valor baixo mesmo congesto. No edema que começou há minutos, ele ainda pode estar normal. Sacubitril-valsartana eleva o BNP: preferir o NT-proBNP.',
      critico: SEM_CRITICO,
      fonte: fontes(F.bnp, F.probnp, RAC)
    },
    {
      id: 'nt_probnp', nome: 'NT-proBNP (se existir)', unidade: 'pg/mL', passo: 1,
      faixa: fixa(null, 299),
      alto: 'Insuficiência cardíaca provável acima de 450 antes dos 50 anos, de 900 entre 50 e 75, e de 1.800 depois dos 75. Entre 300 e o corte da idade: dúvida, decidir pela clínica e pelas linhas B. Rim doente, fibrilação atrial e TEP também elevam.',
      baixo: 'Não se aplica.',
      falseia: 'Normal torna insuficiência cardíaca aguda improvável, menos no obeso: um estudo propõe reduzir os cortes em um terço com IMC de 30 a 34,9 e pela metade a partir de 35.',
      critico: SEM_CRITICO,
      fonte: fontes(F.probnp, F.bnp, RAC)
    },
    {
      id: 'd_dimero', nome: 'D-dímero (se vier da referência)', unidade: 'ng/mL FEU', passo: 10,
      // 500, ou idade x 10 a partir dos 50 anos.
      faixa: function (ctx) { var i = idade(ctx); return { min: null, max: i !== null && i >= 50 ? i * 10 - 1 : 499 }; },
      alto: 'Não confirma TEP: só diz que não deu para afastar. Com Wells até 4, segue para angiotomografia. Infecção, câncer, cirurgia, gestação e idade também elevam.',
      baixo: 'Não se aplica.',
      falseia: 'Normal só afasta TEP com Wells até 4: na suspeita alta, transferir mesmo assim. Anticoagulante já em uso pode baixar o valor. Se o laudo vier em DDU, o corte é cerca de metade.',
      critico: SEM_CRITICO,
      fonte: fontes(F.sbcDor, F.escTep, RAC)
    }
  ];

  RR.exames['dispneia'] = { pedir: pedir, interpretar: interpretar };
})();
