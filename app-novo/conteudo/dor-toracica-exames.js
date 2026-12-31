window.RR = window.RR || {}; RR.queixas = RR.queixas || {}; RR.exames = RR.exames || {}; RR.documentos = RR.documentos || {};

// Dor torácica (adulto): exames a pedir e interpretação.
// Tudo "a conferir" até o médico aprovar. Referência do laudo local sempre vence a daqui.
// "Escolha operacional" = regra só para mostrar ou esconder o exame na tela; não é corte de diretriz.
// O ECG entra em "interpretar" como medidas em mm, na ordem de leitura do traçado, porque a tela só recebe número.
(function () {
  'use strict';

  // ---------- Fontes ----------
  var F = {
    // Abertas para este capítulo em 26/12/2026.
    sbcDor: 'SBC, Diretriz Brasileira de Dor Torácica na Emergência, 2025, lida em parte (https://abccardiol.org/wp-content/uploads/2025/09/2025-0620_Diretriz_Dor_Toracica_2025_port.x66747.pdf)',
    esc: 'ESC, diretriz de síndromes coronarianas agudas, 2023, lida em parte (https://documentserver.uhasselt.be/bitstream/1942/42709/1/zuad107.pdf)',
    omi: 'Revisão sobre infarto por oclusão, Curr Cardiol Rep, 2025 (https://pmc.ncbi.nlm.nih.gov/articles/PMC11950105)',
    hanna: 'Hanna e Glancy, diagnóstico diferencial do supra de ST, Cleve Clin J Med, 2015 (https://www.ccjm.org/content/82/6/373.full.pdf)',
    ecgTep: 'ECG na embolia pulmonar, revisão sistemática, Eur Cardiol Rev, 2026, só o texto, sem as tabelas (https://www.ecrjournal.com/articles/diagnostic-accuracy-electrocardiographic-findings-acute-pulmonary-embolism-systematic)',
    escTep: 'Konstantinides e Meyer, resumo da diretriz ESC 2019 de TEP, Intern Emerg Med, 2020 (https://pmc.ncbi.nlm.nih.gov/articles/PMC7467952)',
    pneumoUs: 'Cochrane, ultrassom e radiografia em decúbito no pneumotórax do trauma, 2020 (https://pmc.ncbi.nlm.nih.gov/articles/PMC7390330)',
    bts: 'British Thoracic Society, doença pleural, 2023, pelo resumo das recomendações (https://thorax.bmj.com/content/78/11/1143)',
    nbme: 'NBME, Laboratory Reference Values, 2024 (https://nbme.org/sites/default/files/2024-12/Laboratory_Reference_Values.pdf)',

    // Já verificadas nos capítulos anteriores.
    v4r: 'AAFP, Right Ventricular Infarction, 1999 (https://www.aafp.org/pubs/afp/issues/1999/1015/p1727.html)',
    vdNormal: 'Portal Afya, V3R e V4R no infarto de VD, 2018 (https://portal.afya.com.br/cardiologia/ausencia-de-supra-de-st-em-v3r-e-v4r-descarta-iam-de-vd)',
    pcdtSca: 'Ministério da Saúde, PCDT Síndromes Coronarianas Agudas (https://www.gov.br/saude/pt-br/assuntos/pcdt/arquivos/2020/pcdt_sindromescoronarianasagudas.pdf)',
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
  function r(ctx, id) { return parte(ctx, 'r')[id]; }
  function nao(ctx, id) { return r(ctx, id) === 'nao'; }
  function sv(ctx, id) { return num(parte(ctx, 'sv')[id]); }
  function idade(ctx) { return num(parte(ctx, 'pac').idade); }
  function sexo(ctx) { return parte(ctx, 'pac').sexo || null; }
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
  function examinado(ctx, id) { return um(parte(ctx, 'e')[id], ['normal', 'alterado']); }

  // ---------- O que a conversa já respondeu ----------
  function ecgLido(ctx) { return um(r(ctx, 'ecg_resultado'), ['normal', 'supra', 'infra_t', 'bre_novo', 'taquiarritmia', 'alterado_antigo']); }
  function ecgRepetido(ctx) { return um(r(ctx, 'ecg_repetido'), ['normal', 'mudou']); }
  function supra(ctx) { return resposta(ctx, 'ecg_resultado', 'supra'); }
  function semTroponina(ctx) {
    return r(ctx, 'troponina_1') === 'nao_tenho' || r(ctx, 'recurso_troponina') === 'nao_tenho';
  }
  function troponina1(ctx) {
    var l = parte(ctx, 'lab');
    return um(r(ctx, 'troponina_1'), ['negativa', 'positiva']) || um(r(ctx, 'recurso_troponina'), ['negativa', 'positiva']) ||
      num(l.troponina) !== null || num(l.troponina_teste) !== null;
  }
  function troponinaPositiva(ctx) {
    return resposta(ctx, 'troponina_1', 'positiva') || resposta(ctx, 'troponina_2', 'positiva') || resposta(ctx, 'recurso_troponina', 'positiva');
  }

  // ---------- Suspeitas: só decidem o que aparece na tela (escolha operacional) ----------
  function grave(ctx) {
    return emAlgum(ctx, function (m) {
      var s = sv(m, 'pas'), d = sv(m, 'pad');
      return s !== null && (s < 90 || (d !== null && (s + 2 * d) / 3 < 65));
    }) || alteradoEm(ctx, ['estado_geral', 'perfusao']) || simEm(ctx, ['sincope']) ||
      vitalEm(ctx, 'fc', function (f) { return f > 120 || f < 50; }) || vitalEm(ctx, 'glasgow', function (g) { return g < 15; });
  }
  function hipoxia(ctx) { return vitalEm(ctx, 'spo2', function (s) { return s < 94; }); }
  function aorta(ctx) {
    return resposta(ctx, 'tipo', 'rasgando') || tem(ctx, 'aorta_conhecida') || simEm(ctx, ['deficit_neuro']) ||
      alteradoEm(ctx, ['pulsos_pa_bracos', 'us_aorta', 'neurologico']) ||
      (resposta(ctx, 'inicio', 'subito') && resposta(ctx, 'irradia', 'dorso'));
  }
  function embolia(ctx) {
    return simEm(ctx, ['hemoptise', 'dor_panturrilha']) || tem(ctx, 'tev_previo') || tem(ctx, 'cancer_ativo') ||
      tem(ctx, 'imobilizacao_cirurgia') || tem(ctx, 'cirurgia_recente') || tem(ctx, 'estrogenio') ||
      alteradoEm(ctx, ['mmii', 'us_vv_mmii']) ||
      ((simEm(ctx, ['dispneia']) || hipoxia(ctx)) && !alteradoEm(ctx, ['ausculta_pulmonar'])) ||
      (simEm(ctx, ['piora_respirar']) && vitalEm(ctx, 'fc', function (f) { return f >= 100; }));
  }
  function pulmao(ctx) {
    return simEm(ctx, ['febre_tosse', 'hemoptise', 'dispneia', 'piora_respirar']) || hipoxia(ctx) ||
      alteradoEm(ctx, ['ausculta_pulmonar', 'enfisema_subcutaneo', 'us_pulmao']);
  }
  function esofago(ctx) { return simEm(ctx, ['vomito_antes']) || alteradoEm(ctx, ['enfisema_subcutaneo']); }
  function coracaoTipico(ctx) {
    return resposta(ctx, 'tipo', 'aperto') || resposta(ctx, 'irradia', 'braco_mandibula') || simEm(ctx, ['esforco', 'sudorese', 'mudou_padrao']);
  }
  function alarme(ctx) {
    return grave(ctx) || hipoxia(ctx) || aorta(ctx) || embolia(ctx) || esofago(ctx) || coracaoTipico(ctx) || troponinaPositiva(ctx) ||
      resposta(ctx, 'ecg_repetido', 'mudou') || tem(ctx, 'cardiopatia') || tem(ctx, 'cocaina') ||
      simEm(ctx, ['dispneia', 'palpitacao', 'febre_tosse', 'vomito']) ||
      alteradoEm(ctx, ['jugulares', 'ausculta_cardiaca', 'ausculta_pulmonar', 'us_coracao', 'us_pulmao']);
  }
  // Só chama de baixo risco com "não" explícito e ECG normal lido. 45 anos: idade em que o HEART começa a pontuar.
  function baixoRisco(ctx) {
    var i = idade(ctx);
    return r(ctx, 'ecg_resultado') === 'normal' && !alarme(ctx) && i !== null && i < 45 && !tem(ctx, 'diabetes') && !tem(ctx, 'drc') &&
      nao(ctx, 'esforco') && nao(ctx, 'sudorese') && nao(ctx, 'dispneia');
  }
  function zoster(ctx) {
    return r(ctx, 'ecg_resultado') === 'normal' && !alarme(ctx) && alteradoEm(ctx, ['pele_torax']) && nao(ctx, 'sudorese') && nao(ctx, 'dispneia');
  }
  // Crise de ansiedade em jovem com saturação, pernas e pulmão normais: o ECG já lido basta (regra do app).
  function panico(ctx) {
    var i = idade(ctx);
    return simEm(ctx, ['ansiedade_gatilho']) && r(ctx, 'ecg_resultado') === 'normal' && i !== null && i < 40 && !hipoxia(ctx) && !grave(ctx) && !aorta(ctx) && nao(ctx, 'sincope') && !simEm(ctx, ['hemoptise', 'dor_panturrilha', 'febre_tosse', 'esforco']) &&
      !alteradoEm(ctx, ['mmii', 'ausculta_pulmonar', 'ausculta_cardiaca']) && !['tev_previo', 'cancer_ativo', 'imobilizacao_cirurgia', 'cirurgia_recente', 'estrogenio', 'puerperio', 'cocaina', 'cardiopatia', 'diabetes'].some(function (k) { return tem(ctx, k); });
  }
  function simples(ctx) { return baixoRisco(ctx) || zoster(ctx) || panico(ctx); }
  function isquemia(ctx) {
    return um(r(ctx, 'ecg_resultado'), ['supra', 'infra_t', 'bre_novo']) || supra(ctx) || resposta(ctx, 'ecg_repetido', 'mudou') ||
      troponinaPositiva(ctx) || coracaoTipico(ctx);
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
  // V2 e V3: supra a partir de 1,5 mm na mulher, 2 mm no homem de 40 anos ou mais e 2,5 mm no homem mais jovem.
  // Sem sexo ou idade, usa o corte mais baixo que ainda cabe.
  function limiteV2V3(ctx) {
    var i = idade(ctx);
    if (sexo(ctx) !== 'M') { return { min: null, max: 1.4 }; }
    return { min: null, max: i !== null && i < 40 ? 2.4 : 1.9 };
  }

  var SEM_CRITICO = { abaixo: null, acima: null, fonte: 'não se aplica' };

  var pedir = [
    // ---------- ECG ----------
    {
      id: 'ecg', nome: 'ECG de 12 derivações', prioridade: 'pedir',
      se: function (ctx) { return !ecgLido(ctx); },
      motivo: 'É o único exame que mostra, na hora, uma coronária fechada. Vem antes da conversa longa, porque o músculo morre enquanto a gente pergunta.',
      muda: 'Supra de ST ou equivalente: reperfusão, sem esperar troponina. Infra de ST ou T invertida: síndrome coronariana sem supra. Taquiarritmia: tratar o ritmo e repetir o ECG depois.',
      seNormal: 'Um ECG só não afasta infarto. A artéria pode abrir e fechar, e a parede posterior quase não aparece nas 12 derivações. Também não afasta dissecção nem TEP.',
      quando: 'Feito e lido em até 10 minutos da chegada. Repetir a cada 10 a 20 minutos enquanto doer, e na hora se a dor voltar.',
      semRecurso: 'O monitor mostra ritmo, mas não avalia ST com segurança. Dor torácica sem causa clara e sem ECG: transferir.',
      fonte: fontes(F.sbcDor, F.esc, RAC)
    },
    {
      id: 'repetir_ecg', nome: 'Repetir o ECG e comparar com o primeiro', prioridade: 'pedir',
      se: function (ctx) { return ecgLido(ctx) && !supra(ctx) && !ecgRepetido(ctx) && !simples(ctx); },
      motivo: 'O infarto é um filme, e o ECG é uma foto. Traçado que muda em minutos fala a favor de coronária; repolarização precoce fica igual.',
      muda: 'Supra novo: reperfusão. Infra ou T que muda com a dor: síndrome coronariana, transferir. T que "normaliza" durante a dor também é sinal ruim: a artéria pode ter fechado de novo.',
      seNormal: 'Dois traçados iguais tranquilizam, mas não dispensam a troponina seriada em quem tem risco.',
      quando: 'A cada 10 a 20 minutos com dor, em geral 2 a 4 vezes. Repetir também quando a dor passar e se ela voltar.',
      semRecurso: 'Pedir ECG antigo à família ou ao posto. Comparar com o anterior vale quase tanto quanto repetir.',
      fonte: fontes(F.sbcDor, F.hanna, RAC)
    },
    {
      id: 'derivacoes_direitas', nome: 'ECG com V3R e V4R (lado direito)', prioridade: 'pedir',
      se: function (ctx) {
        return !um(r(ctx, 'v3r_v4r'), ['supra', 'normal']) &&
          (simEm(ctx, ['parede_inferior']) || (supra(ctx) && (!nao(ctx, 'parede_inferior') || alteradoEm(ctx, ['jugulares']))));
      },
      motivo: 'A mesma artéria costuma nutrir a parede inferior e o ventrículo direito. O ventrículo direito doente depende do volume que chega, e o ECG comum não o enxerga.',
      muda: 'Supra de 0,5 mm ou mais em V3R e V4R: infarto de ventrículo direito. Não dar nitrato nem morfina, porque baixam o retorno de sangue e a pressão despenca.',
      seNormal: 'Não afasta: o supra à direita pode ser passageiro. Jugular cheia, pulmão limpo e pressão baixa continuam valendo como ventrículo direito.',
      quando: 'No supra de D2, D3 e aVF, logo depois do ECG comum e antes de qualquer nitrato.',
      semRecurso: 'É o mesmo aparelho: levar V3 e V4 para a posição espelhada, à direita do tórax. Anotar no papel.',
      fonte: fontes(F.sbcDor, F.esc, F.vdNormal, RAC)
    },
    {
      id: 'derivacoes_posteriores', nome: 'ECG com V7, V8 e V9 (costas)', prioridade: 'pedir',
      se: function (ctx) {
        return !simples(ctx) && (resposta(ctx, 'ecg_resultado', 'infra_t') || simEm(ctx, ['parede_inferior']) ||
          (r(ctx, 'ecg_resultado') === 'normal' && simEm(ctx, ['dor_agora']) && coracaoTipico(ctx)));
      },
      motivo: 'V1 a V3 olham a parede posterior pelo avesso. Um supra nas costas aparece ali como infra, e passa por infarto sem supra.',
      muda: 'Supra de 0,5 mm ou mais em duas delas: infarto posterior. É reperfusão, igual a qualquer supra.',
      seNormal: 'Não afasta infarto se o infra de V1 a V3 for claro e a dor continuar. Discutir com a hemodinâmica.',
      quando: 'Infra de ST de V1 a V3, supra inferior, ou dor típica que segue com ECG normal.',
      semRecurso: 'É o mesmo aparelho: usar os cabos V4, V5 e V6 na altura do V6, na linha axilar posterior, na ponta da escápula e ao lado da coluna. Anotar no papel.',
      fonte: fontes(F.sbcDor, F.esc, F.omi, RAC)
    },

    // ---------- Troponina ----------
    {
      id: 'troponina', nome: 'Troponina, primeira coleta', prioridade: 'pedir',
      se: function (ctx) { return ecgLido(ctx) && !supra(ctx) && !semTroponina(ctx) && !troponina1(ctx) && !simples(ctx); },
      motivo: 'A célula do coração que morre solta troponina no sangue. Separa angina instável de infarto sem supra quando o ECG não resolveu, e completa o HEART.',
      muda: 'Acima do percentil 99 do kit, subindo ou descendo, com dor ou ECG alterado: infarto, transferir. Valor acima de 5 vezes o percentil 99 torna infarto muito provável.',
      seNormal: 'Uma coleta precoce não afasta nada: a célula leva horas para vazar. A coleta única só serve com troponina ultrassensível muito baixa, dor há mais de 3 horas, ECG normal e HEART até 3.',
      quando: 'Na chegada. Anotar a hora em que a dor começou, não só a hora da coleta: é ela que dá sentido ao resultado.',
      semRecurso: 'ECG seriado e HEART incompleto. Dor típica, 45 anos ou mais, ou doença coronariana prévia: transferir para dosar.',
      fonte: fontes(F.sbcDor, F.esc, RAC, 'Corte de 45 anos: escolha operacional, a partir do HEART')
    },
    {
      id: 'troponina_segunda', nome: 'Troponina, segunda coleta', prioridade: 'pedir',
      se: function (ctx) {
        return !supra(ctx) && troponina1(ctx) && !semTroponina(ctx) && !simples(ctx) && !um(r(ctx, 'troponina_2'), ['negativa', 'positiva', 'nao_tenho']);
      },
      motivo: 'O que marca infarto é a troponina que se mexe. Parada, mesmo alta, sugere rim doente ou insuficiência cardíaca.',
      muda: 'Subiu: infarto, transferir. Seguiu negativa, com ECG igual e HEART até 3: alta com retorno orientado.',
      seNormal: 'Não afasta angina instável, em que a artéria sofre sem matar célula. História típica continua mandando. Também não afasta dissecção nem TEP.',
      quando: 'Convencional ou teste rápido: 3 a 6 horas depois da primeira, até passar de 6 a 12 horas do início da dor, conforme o kit (SBC 2025). O PCDT do Ministério usa 9 a 12 horas do início. Ultrassensível: 1 ou 2 horas, ou 3 horas; se ficar no meio do caminho, terceira às 3 horas.',
      semRecurso: 'Se só há um teste, guardar para depois de 6 horas de dor, com ECG seriado até lá. Suspeita alta não espera: transferir.',
      fonte: fontes(F.sbcDor, F.esc, F.pcdtSca, RAC)
    },
    {
      id: 'troponina_fora', nome: 'Troponina no hospital de referência (a unidade não tem)', prioridade: 'considerar',
      se: function (ctx) { return semTroponina(ctx) && !troponina1(ctx) && !supra(ctx) && !simples(ctx); },
      motivo: 'Sem troponina, o HEART fica incompleto: some no máximo os outros quatro itens. Ele já pode dizer que o risco não é baixo, mas não pode dizer que é.',
      muda: 'HEART de 4 ou mais sem contar a troponina: já é risco intermediário, transferir. Menos que isso: ECG seriado e decidir se vale transferir para dosar.',
      seNormal: 'Vale o mesmo da coleta local: precisa ser seriada.',
      quando: 'Depois de dois ECG. Não esperar se houver dor em curso ou ECG alterado.',
      semRecurso: 'Referência longe e risco baixo: observar com ECG seriado, orientar retorno e marcar reavaliação. Registrar no prontuário que não havia troponina.',
      fonte: fontes(F.sbcDor, RAC)
    },

    // ---------- Beira do leito ----------
    {
      id: 'glicemia_capilar', nome: 'Glicemia capilar', prioridade: 'pedir',
      se: function (ctx) { return sv(ctx, 'hgt') === null && (tem(ctx, 'diabetes') || grave(ctx) || isquemia(ctx) || simEm(ctx, ['deficit_neuro'])); },
      motivo: 'Suor frio e palpitação também são hipoglicemia, que se resolve em minutos. No infarto, glicose muito alta piora a evolução.',
      muda: 'Abaixo de 70 mg/dL: corrigir já. Muito alta: hidratar conforme o quadro e procurar cetoacidose, que pode ter o infarto como gatilho.',
      seNormal: 'Tira a hipoglicemia da lista. Não muda a suspeita de coração.',
      quando: 'Junto com os sinais vitais, sem atrasar o ECG.',
      semRecurso: 'Diabético confuso e suado, em uso de insulina ou sulfonilureia: tratar como hipoglicemia.',
      fonte: fontes(F.sbd, RAC)
    },
    {
      id: 'us_coracao_pulmao', nome: 'Ultrassom à beira do leito: pulmão e coração', prioridade: 'pedir',
      se: function (ctx) {
        return !simples(ctx) && !(examinado(ctx, 'us_pulmao') && examinado(ctx, 'us_coracao')) &&
          (grave(ctx) || pulmao(ctx) || embolia(ctx) || aorta(ctx) || alteradoEm(ctx, ['jugulares', 'ausculta_cardiaca']));
      },
      motivo: 'Quatro perguntas, uma de cada vez. A pleura desliza? Há linhas B? Há líquido em volta do coração? O ventrículo direito está maior que o esquerdo?',
      muda: 'Sem deslizamento e com linhas A, na dor súbita: pneumotórax. Derrame no pericárdio com hipotensão: tamponamento, e com dor rasgando, dissecção. Ventrículo direito dilatado no instável: TEP. Contração ruim com linhas B: coração falhando.',
      seNormal: 'Deslizamento presente nos pontos vistos torna pneumotórax ali improvável. Coração de aspecto normal não afasta infarto, TEP nem dissecção.',
      quando: 'Depois do ECG, sem atrasar reperfusão nem transferência. Repetir se o paciente piorar.',
      semRecurso: 'Linear para a pleura; convexo pela janela abaixo do xifoide para o coração. Janela ruim é "não vi", nunca "normal". Pneumotórax hipertensivo é diagnóstico clínico: descomprimir sem imagem.',
      fonte: fontes(F.sbcDor, F.esc, F.pneumoUs, RAC, 'Sensibilidade de 91% e especificidade de 99% para pneumotórax: estudos em trauma')
    },
    {
      id: 'us_veias', nome: 'Ultrassom das veias das pernas, com compressão', prioridade: 'pedir',
      se: function (ctx) { return !simples(ctx) && embolia(ctx) && !examinado(ctx, 'us_vv_mmii'); },
      motivo: 'O êmbolo do pulmão quase sempre saiu da perna. Veia com trombo não fecha quando o transdutor aperta. É a peça que você tem no lugar do D-dímero.',
      muda: 'Femoral ou poplítea que não fecha, com sintoma respiratório: tratar como TEP e transferir. Rever sangramento antes de anticoagular.',
      seNormal: 'Não afasta TEP: o trombo pode já ter saído inteiro ou estar na pelve.',
      quando: 'Suspeita de TEP em paciente estável, ou enquanto espera transferência.',
      semRecurso: 'Comparar o diâmetro das panturrilhas e palpar o trajeto venoso. Normal também não afasta.',
      fonte: fontes(F.escTep, RAC)
    },
    {
      id: 'us_aorta', nome: 'Ultrassom da aorta: janela acima do esterno e abdome', prioridade: 'pedir',
      se: function (ctx) { return aorta(ctx) && !examinado(ctx, 'us_aorta'); },
      motivo: 'Na dissecção, a camada interna rasga e fica tremulando dentro do vaso. Às vezes dá para ver essa lâmina no pescoço, na janela supraesternal ou no abdome.',
      muda: 'Lâmina dentro da aorta, aorta dilatada ou derrame no pericárdio: dissecção até prova em contrário. Nada de AAS, anticoagulante ou trombolítico. Transferir para angiotomografia e cirurgia.',
      seNormal: 'Não afasta. Pela parede do tórax a acurácia é limitada, e a SBC não recomenda fechar nem excluir o diagnóstico com ele.',
      quando: 'Antes de qualquer trombolítico em dor com diferença de pulso, dor nas costas ou déficit neurológico.',
      semRecurso: 'Pulso e pressão nos dois braços, sopro diastólico novo e exame neurológico. Suspeita alta: transferir sem imagem.',
      fonte: fontes(F.sbcDor, F.esc, RAC)
    },

    // ---------- Imagem ----------
    {
      id: 'rx_torax', nome: 'Radiografia de tórax', prioridade: 'pedir',
      se: function (ctx) { return !simples(ctx) && (pulmao(ctx) || aorta(ctx) || esofago(ctx) || embolia(ctx)); },
      motivo: 'Procura quatro coisas: ar fora do pulmão, consolidação, mediastino largo e ar no mediastino.',
      muda: 'Pneumotórax: conduta pelo sintoma. Consolidação com febre: pneumonia. Mediastino largo com dor súbita: dissecção, transferir. Ar no mediastino ou derrame à esquerda depois de vomitar: rotura do esôfago, jejum, antibiótico e cirurgia.',
      seNormal: 'Não afasta dissecção: o mediastino só alarga em 60 a 90% dos casos. Radiografia normal com falta de ar e saturação baixa aumenta a suspeita de TEP.',
      quando: 'Depois do ECG. Em pé e em inspiração, se possível. No infarto com supra, só se houver suspeita de dissecção, e sem atrasar a reperfusão. Mulher que pode estar grávida: avisar e proteger, sem deixar de fazer se mudar a conduta.',
      semRecurso: 'Ultrassom de pulmão. Deitado ele vê melhor que a radiografia: 91% contra 47% dos pneumotórax do trauma.',
      fonte: fontes(F.sbcDor, F.pneumoUs, F.bts, RAC)
    },
    {
      id: 'angiotomografia', nome: 'Angiotomografia de tórax, só na referência', prioridade: 'considerar',
      se: function (ctx) { return !simples(ctx) && (aorta(ctx) || embolia(ctx)); },
      motivo: 'É o exame que fecha dissecção e TEP. Aqui ela não é um pedido, é o motivo da transferência. Escreva qual das duas você procura: o tempo do contraste é diferente.',
      muda: 'Dissecção: cirurgia ou controle de pressão, sem antitrombótico. TEP: anticoagulação, e trombólise se instável.',
      seNormal: 'Bem feita, tranquiliza para a doença procurada. Não avalia as coronárias.',
      quando: 'Dissecção com 2 pontos ou mais no ADD-RS, ou Wells acima de 4. Creatinina alta não deve segurar o exame quando a suspeita é grave.',
      semRecurso: 'Transferir pela suspeita. TEP com probabilidade intermediária ou alta: a ESC manda começar o anticoagulante enquanto espera, se não houver sangramento, contraindicação nem suspeita de dissecção.',
      fonte: fontes(F.sbcDor, F.escTep, RAC)
    },

    // ---------- Sangue ----------
    {
      id: 'hemograma', nome: 'Hemograma com plaquetas', prioridade: 'pedir',
      se: function (ctx) {
        return !simples(ctx) && (isquemia(ctx) || embolia(ctx) || grave(ctx) || esofago(ctx) || simEm(ctx, ['febre_tosse', 'hemoptise']) ||
          tem(ctx, 'anticoagulante') || tem(ctx, 'sangramento_ativo'));
      },
      motivo: 'Não diagnostica infarto. Serve para ver anemia, que faz o coração sofrer sem coronária fechada, e plaqueta baixa antes de antiagregar ou anticoagular.',
      muda: 'Hemoglobina baixa: procurar sangramento antes de AAS e anticoagulante. Plaqueta baixa: discutir antes de anticoagular. Leucócitos altos com febre e consolidação: pneumonia.',
      seNormal: 'Não afasta nenhuma das causas graves de dor torácica.',
      quando: 'Junto com a troponina. Não esperar o resultado para o AAS do infarto, se não houver sangramento nem suspeita de dissecção.',
      semRecurso: 'Olhar mucosas e perguntar de fezes pretas, sangramento e uso de anticoagulante.',
      fonte: fontes(F.leuco, RAC)
    },
    {
      id: 'creatinina', nome: 'Creatinina', prioridade: 'pedir',
      se: function (ctx) { return !simples(ctx) && (isquemia(ctx) || embolia(ctx) || aorta(ctx) || grave(ctx) || tem(ctx, 'drc') || tem(ctx, 'insuf_cardiaca')); },
      motivo: 'O rim decide a dose do anticoagulante e o contraste da tomografia. Rim doente também mantém a troponina alta.',
      muda: 'Alta: ajustar enoxaparina pela depuração ou preferir heparina não fracionada. Troponina alta e parada em renal crônico pesa menos que troponina que sobe.',
      seNormal: 'Idoso magro pode ter rim ruim com creatinina normal: calcular a depuração com idade e peso.',
      quando: 'Na chegada, junto com a troponina. Não atrasa reperfusão nem transferência.',
      semRecurso: 'Perguntar de doença renal e diálise, ver exame antigo e diurese. Na dúvida, em idoso ou renal, discutir o anticoagulante com a referência.',
      fonte: fontes(F.sbcDor, F.rim, RAC)
    },
    {
      id: 'potassio', nome: 'Potássio', prioridade: 'pedir',
      se: function (ctx) {
        return !simples(ctx) && (resposta(ctx, 'ecg_resultado', 'taquiarritmia') || simEm(ctx, ['palpitacao']) || grave(ctx) || isquemia(ctx) ||
          tem(ctx, 'drc') || tem(ctx, 'insuf_cardiaca'));
      },
      motivo: 'O potássio carrega a bateria do músculo cardíaco. Baixo, solta arritmia no coração isquêmico. Alto, desenha T pontuda e até supra que imita infarto.',
      muda: 'Baixo com arritmia ou isquemia: repor com monitor. Alto com QRS largo ou T pontuda: tratar já, sem esperar repetir.',
      seNormal: 'Tira a causa elétrica mais fácil de corrigir. A arritmia ainda pode ser da isquemia.',
      quando: 'Arritmia, doença renal, diurético, IECA ou BRA, e em toda suspeita de infarto. Repetir se hemolisado.',
      semRecurso: 'O próprio ECG: T estreita e pontuda com QRS largo em renal crônico vale como potássio alto.',
      fonte: fontes(F.potassio, F.hanna, F.hemolise, RAC)
    },
    {
      id: 'gasometria', nome: 'Gasometria arterial (só se existir)', prioridade: 'considerar',
      se: function (ctx) { return vitalEm(ctx, 'spo2', function (s) { return s < 92; }) || (tem(ctx, 'dpoc_asma') && (hipoxia(ctx) || alteradoEm(ctx, ['estado_geral']))); },
      motivo: 'O oxímetro não mostra gás carbônico. No DPOC cansado ou sonolento, é ele que decide a ventilação.',
      muda: 'pH baixo com PaCO2 alta: ventilação não invasiva e transferência. pH baixo com PaCO2 baixa: choque ou cetoacidose.',
      seNormal: 'Não afasta TEP: muitos têm gasometria quase normal.',
      quando: 'Saturação abaixo de 92%, sonolência ou esforço que não melhora. Anotar quanto oxigênio usava. Evitar punção arterial se for trombolisar.',
      semRecurso: 'Oxímetro, frequência respiratória, uso de musculatura e sonolência decidem. Sonolento com saturação boa em oxigênio pode estar retendo gás carbônico.',
      fonte: RAC
    },
    {
      id: 'd_dimero_ausente', nome: 'D-dímero (a unidade não tem: o que fazer sem ele)', prioridade: 'considerar',
      se: function (ctx) { return !simples(ctx) && !supra(ctx) && embolia(ctx); },
      motivo: 'Ele só serve para afastar TEP em quem tem probabilidade baixa ou intermediária. Boa parte dos casos se resolve sem ele, por clique.',
      muda: 'Suspeita baixa e PERC zerado: TEP afastado sem exame. Wells acima de 4: o D-dímero não ajudaria, transferir para angiotomografia. No meio do caminho (Wells até 4 com algum item do PERC): ultrassom das veias e, se não houver outra causa clara, transferir para dosar.',
      seNormal: 'Se a referência dosar: abaixo de 500 ng/mL, ou da idade vezes 10 a partir dos 50 anos, afasta TEP em quem tem Wells até 4.',
      quando: 'Primeiro o seu julgamento, depois PERC e Wells. PERC só vale com suspeita abaixo de 15%.',
      semRecurso: 'Probabilidade intermediária ou alta com transferência demorada: considerar anticoagular já, se não houver sangramento, contraindicação nem suspeita de dissecção. Instável: ventrículo direito no ultrassom e transferência imediata.',
      fonte: fontes(F.sbcDor, F.escTep, RAC)
    },

    // ---------- Não pedir ----------
    // A tela destaca nome e motivo destes itens: o essencial fica no motivo.
    {
      id: 'np_baixo_risco', nome: 'Troponina, D-dímero, PCR, hemograma e radiografia no baixo risco', prioridade: 'nao_pedir',
      se: baixoRisco,
      motivo: 'Jovem, ECG normal, sem dor ao esforço, sem suor e sem falta de ar: a chance de doença grave é tão baixa que um resultado alterado seria mais provavelmente alarme falso. A história e o exame já responderam. Se a dor voltar, repita o ECG.',
      muda: 'Nada. A receita e a alta são as mesmas.',
      seNormal: 'Não acrescenta segurança. O que protege é a orientação de retorno.',
      quando: 'Rever se surgir dor em aperto, dor ao esforço, falta de ar, desmaio, febre ou uso de cocaína.',
      semRecurso: 'Não faz falta.',
      fonte: fontes(F.sbcDor, RAC, 'Dispensa da troponina abaixo de 45 anos: escolha operacional, não confirmada em diretriz')
    },
    {
      id: 'np_zoster', nome: 'Exame de sangue e imagem no herpes-zóster', prioridade: 'nao_pedir',
      se: function (ctx) { return zoster(ctx) && !baixoRisco(ctx); },
      motivo: 'Vesículas agrupadas em faixa, de um lado só, fazem o diagnóstico pela pele. O ECG normal já cumpriu o papel dele. Se a lesão não for essa, reavalie a dor pelo coração.',
      muda: 'Nada. O antiviral começa pela clínica.',
      seNormal: 'Não acrescenta.',
      quando: 'Investigar se houver mais de uma faixa, imunossupressão ou febre alta.',
      semRecurso: 'Não faz falta.',
      fonte: RAC
    },
    {
      id: 'np_supra', nome: 'Esperar troponina ou radiografia no supra de ST', prioridade: 'nao_pedir',
      se: supra,
      motivo: 'O ECG com dor compatível já fecha. No começo a troponina pode vir negativa e só atrasa a abertura da artéria. Pare apenas se houver sinal de dissecção.',
      muda: 'Nada. A reperfusão é indicada com ou sem ela.',
      seNormal: 'Troponina negativa não cancela o supra.',
      quando: 'Colher junto com o acesso, para a referência, sem esperar resultado.',
      semRecurso: 'Não faz falta.',
      fonte: fontes(F.esc, F.sbcDor, RAC)
    },
    {
      id: 'np_ckmb', nome: 'CK-MB quando há troponina', prioridade: 'nao_pedir',
      se: function (ctx) { return !simples(ctx) && ecgLido(ctx) && !semTroponina(ctx); },
      motivo: 'O músculo do corpo também tem CK-MB, então ela confunde mais. A SBC não recomenda pedir quando há troponina quantitativa. Sem troponina, a CK-MB massa é a segunda opção.',
      muda: 'Nada além do que a troponina já disse.',
      seNormal: 'Não afasta infarto.',
      quando: 'Só se não houver troponina.',
      semRecurso: 'Não faz falta.',
      fonte: fontes(F.sbcDor, RAC)
    }
  ];

  // Com valor normal a tela mostra só as frases de "falseia" que contêm "normal" ou "escond":
  // ali fica o alerta do normal que engana.
  var interpretar = [
    // ---------- Troponina ----------
    {
      id: 'troponina_teste', nome: 'Troponina qualitativa (0 = negativa, 1 = positiva)', unidade: 'teste rápido', passo: 1,
      faixa: fixa(null, 0),
      alto: 'Há lesão do músculo cardíaco. Com dor ou ECG alterado, conduzir como infarto e transferir. Se o quadro não combina, pensar em TEP, miocardite, taquiarritmia, insuficiência cardíaca e rim doente, e pedir a quantitativa na referência.',
      baixo: 'Não se aplica.',
      falseia: 'O teste negativo não é exame normal: ele só acende com quantidade maior de troponina e perde infarto pequeno ou recente. Precisa ser repetido em 3 a 6 horas. Linha fraca conta como positiva; conferir na bula do kit. Sem linha de controle, o teste não vale.',
      critico: { abaixo: null, acima: 0, fonte: 'Positivo já pede avaliação imediata. Regra do app' },
      fonte: fontes(F.esc, F.sbcDor, RAC, 'A ESC fala em testes à beira do leito em geral; sensibilidade do teste rápido qualitativo: não confirmado')
    },
    {
      id: 'troponina', nome: 'Troponina quantitativa', unidade: 'conforme o laudo', passo: 0.001,
      // Sem faixa fixa: depende do kit. Nulo = "compare com o laudo", nunca "normal".
      faixa: fixa(null, null),
      alto: 'Acima do percentil 99 do kit: há lesão do coração. Com dor, ECG alterado ou subida entre as coletas, é infarto. Acima de 5 vezes o percentil 99, infarto é muito provável. Fora disso, pensar em TEP, miocardite, taquiarritmia, crise hipertensiva, anemia intensa ou rim doente.',
      baixo: 'Depende da hora da dor. Com menos de 3 horas não afasta nada: repetir. No kit ultrassensível, valor muito baixo com mais de 3 horas de dor, ECG normal e HEART até 3 permite afastar com uma coleta: menos de 5 ng/L na T da Roche (Elecsys) e menos de 4 ng/L na I da Abbott (Architect). Outros kits: ver a tabela da SBC.',
      falseia: 'Idade, rim doente e insuficiência cardíaca mantêm valor alto sem infarto novo. Não comparar kits diferentes, nem ng/mL com ng/L (1 ng/mL = 1.000 ng/L).',
      critico: { abaixo: null, acima: null, fonte: fontes('Depende do kit. O POP do HC-UFTM usa troponina I acima de 1,6 ng/mL, mas qualquer valor acima do percentil 99 já pede avaliação', F.critico) },
      fonte: fontes(F.sbcDor, F.esc, RAC)
    },
    {
      id: 'troponina_variacao', nome: 'Troponina: variação entre as duas coletas, para mais ou para menos', unidade: '%', passo: 1,
      faixa: fixa(null, 20),
      alto: 'Mudança acima de 20% em 3 horas mostra lesão acontecendo agora. Com quadro compatível, é infarto.',
      baixo: 'Não se aplica.',
      falseia: 'Variação pequena com valores normais e mais de 6 horas de dor é tranquilizadora, mas não afasta angina instável. Valor alto que não varia pode esconder infarto de dias atrás. Em valores muito baixos, a porcentagem engana: usar a diferença em ng/L do kit. Calcular: (segunda menos primeira) dividido pela primeira, vezes 100, sem o sinal.',
      critico: SEM_CRITICO,
      fonte: fontes(F.sbcDor, RAC)
    },

    // ---------- ECG, na ordem de leitura ----------
    {
      id: 'ecg_st_anterior', nome: 'ECG 1. Supra de ST em V2 e V3, no ponto J', unidade: 'mm', passo: 0.5,
      faixa: limiteV2V3,
      alto: 'Se está em duas derivações vizinhas e a dor combina: infarto anterior, em geral da descendente anterior. Reperfusão. A favor: ST reto ou em domo, T larga, onda Q, infra em D3 e aVF, mudança entre traçados. Contra: ST côncavo com entalhe no ponto J e traçado que não muda (repolarização precoce).',
      baixo: 'Não se aplica.',
      falseia: 'Abaixo do corte não é normal se a dor é típica: procurar T alta e larga, que vem antes do supra, e repetir em 10 a 20 minutos. O corte é 1,5 mm na mulher, 2 mm no homem de 40 anos ou mais e 2,5 mm no homem mais jovem. Não vale com bloqueio de ramo esquerdo ou hipertrofia do ventrículo esquerdo. ST côncavo não descarta: aparece em até 40% dos infartos anteriores.',
      critico: SEM_CRITICO,
      fonte: fontes(F.sbcDor, F.esc, F.hanna, F.omi, RAC)
    },
    {
      id: 'ecg_st_inferior', nome: 'ECG 2. Supra de ST em D2, D3 e aVF', unidade: 'mm', passo: 0.5,
      faixa: fixa(null, 0.9),
      alto: 'Infarto inferior. Olhar aVL: infra ali fala a favor de infarto e contra pericardite (nenhuma das 49 pericardites de um estudo tinha). Agora fazer V3R e V4R, antes de nitrato e morfina, e V7 a V9. Supra maior em D3 que em D2 sugere coronária direita.',
      baixo: 'Não se aplica.',
      falseia: 'Menos de 1 mm não é normal se aVL tem infra ou T invertida nova: pode ser infarto inferior começando. Supra só em D3, com infra de V4 a V6 e T positiva, é o padrão de Aslanger, também tratado como oclusão. Bradicardia e bloqueio AV acompanham o infarto inferior.',
      critico: SEM_CRITICO,
      fonte: fontes(F.sbcDor, F.esc, F.omi, F.hanna, RAC)
    },
    {
      id: 'ecg_st_lateral', nome: 'ECG 3. Supra de ST em D1, aVL, V5 e V6', unidade: 'mm', passo: 0.5,
      faixa: fixa(null, 0.9),
      alto: 'Infarto lateral, em geral da circunflexa ou de ramo diagonal. D1 e aVL são a parede lateral alta; V5 e V6, a baixa. Infra em D3 e aVF reforça. Se V4 também tem 1 mm ou mais, a área é maior.',
      baixo: 'Não se aplica.',
      falseia: 'Supra pequeno em D1 e aVL não é normal quando há infra em D3: a SBC manda valorizar o valor limítrofe. A circunflexa é a que mais se esconde no ECG comum: fazer V7 a V9. Supra em quase todas as derivações, sem espelho, sugere pericardite.',
      critico: SEM_CRITICO,
      fonte: fontes(F.sbcDor, F.hanna, RAC)
    },
    {
      id: 'ecg_st_direitas', nome: 'ECG 4. Supra de ST em V3R e V4R', unidade: 'mm', passo: 0.5,
      faixa: fixa(null, 0.4),
      alto: 'Ventrículo direito no infarto. Sem nitrato, sem morfina e sem diurético. Pressão baixa com pulmão limpo: volume com cautela. Segue sendo supra: reperfusão.',
      baixo: 'Não se aplica.',
      falseia: 'Normal não afasta: o supra à direita pode durar pouco. Pressão que cai depois do nitrato, com jugular cheia, vale como ventrículo direito. Uma referência antiga usa 1 mm em V4R isolado; a SBC usa 0,5 mm em duas vizinhas.',
      critico: SEM_CRITICO,
      fonte: fontes(F.sbcDor, F.v4r, F.vdNormal, RAC)
    },
    {
      id: 'ecg_infra_v1v3', nome: 'ECG 5. Infra de ST em V1, V2 e V3 (infarto posterior)', unidade: 'mm', passo: 0.5,
      faixa: fixa(null, 0.4),
      alto: 'Pode ser o avesso de um supra nas costas. Infra reto, T para cima e R alta em V2 (maior que o S) apontam infarto posterior. Fazer V7 a V9 já. Sem esse aspecto, é isquemia sem supra ou sobrecarga do ventrículo direito.',
      baixo: 'Não se aplica.',
      falseia: 'Normal não afasta isquemia em outra parede. Bloqueio de ramo direito e hipertrofia também dão infra em V1 a V3.',
      critico: SEM_CRITICO,
      fonte: fontes(F.sbcDor, F.esc, F.omi, RAC)
    },
    {
      id: 'ecg_st_posteriores', nome: 'ECG 6. Supra de ST em V7, V8 e V9', unidade: 'mm', passo: 0.5,
      faixa: fixa(null, 0.4),
      alto: 'Infarto posterior, em geral da circunflexa. É equivalente de supra: reperfusão, sem esperar troponina.',
      baixo: 'Não se aplica.',
      falseia: 'Normal não afasta se os eletrodos ficaram fora do lugar ou se a dor já passou. O sinal nas costas é pequeno, por isso o corte é só 0,5 mm em duas derivações.',
      critico: SEM_CRITICO,
      fonte: fontes(F.sbcDor, F.esc, RAC)
    },
    {
      id: 'ecg_dewinter', nome: 'ECG 7. De Winter: infra que sobe e emenda em T alta, de V1 a V6', unidade: 'mm', passo: 0.5,
      faixa: fixa(null, 1),
      alto: 'Infra de mais de 1 mm no ponto J, que sobe e vira uma T alta e simétrica: descendente anterior fechada ou quase. Pode haver supra de 0,5 a 1 mm em aVR. Tratar como equivalente de supra e acionar a hemodinâmica. Trombólise aqui: discutir com a referência.',
      baixo: 'Não se aplica.',
      falseia: 'Traçado normal agora não impede que apareça depois: repetir com dor. É raro, cerca de 2% das oclusões da descendente anterior. Na taquicardia, o infra que sobe pode ser só da frequência, mas sem a T alta. Potássio alto dá T alta, porém estreita e pontuda.',
      critico: SEM_CRITICO,
      fonte: fontes(F.sbcDor, F.omi, F.hanna, RAC, 'Trombólise no de Winter: não confirmado')
    },
    {
      id: 'ecg_wellens', nome: 'ECG 8. Wellens: T invertida ou bifásica em V2 e V3, profundidade', unidade: 'mm', passo: 0.5,
      faixa: fixa(null, 0.9),
      alto: 'Se a dor já passou, sem onda Q e com ST quase reto (menos de 1 mm): Wellens. A descendente anterior estava fechada, abriu e pode fechar de novo. Transferir para cateterismo mesmo sem dor e com troponina negativa. Não fazer teste de esforço. Dor de volta: ECG na hora.',
      baixo: 'Não se aplica.',
      falseia: 'T bifásica pequena também conta e pode parecer normal: olhar o fim da onda, que mergulha. Se a T fica em pé durante a dor, não é normalização boa. T invertida de V1 a V4 também ocorre no TEP, sobretudo se há junto T invertida nas inferiores.',
      critico: SEM_CRITICO,
      fonte: fontes(F.sbcDor, F.omi, F.hanna, RAC)
    },
    {
      id: 'ecg_infra_difuso', nome: 'ECG 9. Quantas derivações têm infra de ST de 1 mm ou mais', unidade: 'derivações', passo: 1,
      faixa: fixa(null, 5),
      alto: 'Com supra em aVR ou V1: o coração inteiro está com pouco sangue, por tronco da coronária, várias artérias, ou choque, anemia e taquiarritmia. Corrigir o que baixa a oferta e transferir com urgência. Só cerca de 10% têm artéria fechada na hora, por isso não é indicação automática de trombólise.',
      baixo: 'Não se aplica.',
      falseia: 'Menos de 6 derivações não é normal: infra novo de 0,5 mm em duas vizinhas já é isquemia. Digoxina e hipertrofia também dão infra.',
      critico: SEM_CRITICO,
      fonte: fontes(F.sbcDor, F.esc, F.omi, RAC)
    },
    {
      id: 'ecg_bre_concordante', nome: 'ECG 10. BRE: desvio do ST para o mesmo lado do QRS', unidade: 'mm', passo: 0.5,
      faixa: fixa(null, 0.9),
      alto: 'No bloqueio de ramo esquerdo, o ST normal vai para o lado contrário do QRS. Supra de 1 mm ou mais onde o QRS é para cima, ou infra de 1 mm ou mais em V1 a V3, é infarto: reperfusão.',
      baixo: 'Não se aplica.',
      falseia: 'Normal não afasta: o critério acerta quando é positivo, mas perde muitos infartos. Dor típica que não passa com BRE, novo ou antigo, segue o caminho do supra pela ESC. BRE antigo sem dor não é infarto.',
      critico: SEM_CRITICO,
      fonte: fontes(F.sbcDor, F.esc, F.omi, F.hanna)
    },
    {
      id: 'ecg_bre_proporcao', nome: 'ECG 11. BRE: supra do lado contrário ao QRS, dividido pela onda S', unidade: '%', passo: 1,
      faixa: fixa(null, 24),
      alto: 'Supra grande demais para o S que o antecede (25% ou mais): critério de Smith. Com dor compatível, conduzir como infarto. Exemplo: supra de 5 mm após S de 15 mm dá 33%. A regra antiga, 5 mm fixos, erra mais.',
      baixo: 'Não se aplica.',
      falseia: 'Normal não afasta infarto no BRE. Até cerca de 10% dos BRE sem infarto passam de 25%: ligar à dor e repetir o traçado. Conta: supra no ponto J dividido pela profundidade do S, vezes 100, na mesma derivação.',
      critico: SEM_CRITICO,
      fonte: fontes(F.sbcDor, F.omi, F.hanna, RAC)
    },
    {
      id: 'ecg_st_t_v6', nome: 'ECG 12. Supra côncavo e difuso: altura do ST dividida pela da T, em V6', unidade: '%', passo: 1,
      faixa: fixa(null, 24),
      alto: 'De 25% para cima favorece pericardite. Somar com dor que melhora sentado para a frente, atrito e infra de PR. Dois de quatro critérios fecham: dor típica, atrito, ECG típico e derrame. Troponina alta junto: miocardite, transferir.',
      baixo: 'Não se aplica.',
      falseia: 'Abaixo de 25% favorece repolarização precoce, um traçado normal em jovem: entalhe no ponto J, mais nas precordiais, igual em todos os ECG. Essa conta só separa pericardite de repolarização precoce. Espelho (infra fora de aVR e V1), ST reto ou em domo, onda Q ou traçado que muda é infarto, seja qual for o número.',
      critico: SEM_CRITICO,
      fonte: fontes(F.sbcDor, F.hanna, RAC)
    },
    {
      id: 'ecg_infra_pr', nome: 'ECG 13. Infra do segmento PR em D2, aVF e V4 a V6', unidade: 'mm', passo: 0.1,
      faixa: fixa(null, 0.8),
      alto: 'Favorece pericardite, sobretudo acima de 1 mm e com supra difuso. É a inflamação do átrio aparecendo. Antes de fechar, confirmar que não há infra em aVL nem espelho.',
      baixo: 'Não se aplica.',
      falseia: 'PR normal não afasta pericardite: o sinal some com os dias. Infra pequeno, abaixo de 0,8 mm, ocorre na repolarização precoce. Dor de infarto com infra de PR continua sendo infarto se houver espelho.',
      critico: SEM_CRITICO,
      fonte: fontes(F.sbcDor, F.hanna, RAC)
    },
    {
      id: 'ecg_s1q3t3', nome: 'ECG 14. S1Q3T3: quantos dos três (S em D1, Q em D3, T invertida em D3)', unidade: 'de 3', passo: 1,
      faixa: fixa(null, 2),
      alto: 'O ventrículo direito está sob pressão. Com falta de ar ou saturação baixa, sobe a suspeita de TEP: calcular Wells e olhar o ventrículo direito no ultrassom. T invertida de V1 a V4 junto indica quadro mais grave.',
      baixo: 'Não se aplica.',
      falseia: 'Normal não afasta TEP: o S1Q3T3 completo aparece em só 8,5% dos casos na emergência. O achado mais comum é taquicardia sinusal, em cerca de 40%. Asma grave, DPOC e pneumotórax também podem dar. Presente, tem especificidade de 95%, com certeza baixa.',
      critico: SEM_CRITICO,
      fonte: fontes(F.sbcDor, F.ecgTep, RAC)
    },

    // ---------- Radiografia ----------
    {
      id: 'rx_mediastino', nome: 'Radiografia: largura do mediastino na altura do botão aórtico', unidade: 'cm', passo: 0.1,
      // Sem corte: o valor tradicional de 8 cm não foi confirmado em fonte aberta.
      faixa: fixa(null, null),
      alto: 'Mediastino que parece largo, com dor súbita ou nas costas: dissecção. Reforçam: botão aórtico apagado, traqueia desviada, derrame à esquerda. Transferir para angiotomografia, sem AAS, anticoagulante nem trombolítico.',
      baixo: 'Não afasta dissecção: o alargamento só aparece em 60 a 90% dos casos. Diferença de pulso ou dor rasgando já bastam para transferir.',
      falseia: 'Radiografia deitado, em AP ou com pouca inspiração alarga o mediastino de quem não tem nada. Corte em centímetros (tradicionalmente 8): não confirmado. Comparar com radiografia antiga.',
      critico: SEM_CRITICO,
      fonte: fontes(F.sbcDor, RAC)
    },
    {
      id: 'rx_pneumotorax', nome: 'Radiografia: distância entre a pleura e a parede (pneumotórax)', unidade: 'cm', passo: 0.1,
      faixa: fixa(null, 0),
      alto: 'Linha fina da pleura sem vaso para fora dela: pneumotórax. A conduta vem do sintoma, não do tamanho. Jovem sem doença pulmonar, com pouca dor e sem falta de ar: a BTS aceita observar, seja qual for o tamanho. Com falta de ar, DPOC ou saturação baixa: aspirar ou drenar e transferir. Hipotensão com turgência jugular: descomprimir já.',
      baixo: 'Não se aplica.',
      falseia: 'Radiografia normal feita deitado não afasta: perde cerca de metade dos pneumotórax do trauma, porque o ar vai para a frente. Olhar seio costofrênico fundo demais e usar o ultrassom. Dobra de pele, borda da escápula e bolha de enfisema imitam a linha: não drenar bolha.',
      critico: SEM_CRITICO,
      fonte: fontes(F.bts, F.pneumoUs, F.sbcDor, RAC, 'Corte de 2 cm para intervir: não confirmado')
    },

    // ---------- Sangue ----------
    {
      id: 'hemoglobina', nome: 'Hemoglobina', unidade: 'g/dL', passo: 0.1,
      faixa: porSexo([13.2, 16.7], [12.0, 15.1]),
      alto: 'Sangue concentrado, tabagismo ou falta de oxigênio crônica. Em geral não muda a conduta da dor.',
      baixo: 'Falta transporte de oxigênio, e a coronária estreita passa a doer. Procurar sangramento antes de antiagregar e anticoagular. Com dor súbita e hipotensão, pensar em sangue no tórax ou na aorta.',
      falseia: 'Normal não afasta sangramento agudo: a queda aparece horas depois. Desidratação esconde anemia. Gestação e soro diluem.',
      critico: { abaixo: 6.3, acima: 20.2, fonte: fontes(F.critico, 'É valor para avisar o médico, não gatilho de transfusão') },
      fonte: fontes(F.hemograma, F.gestacao, RAC)
    },
    {
      id: 'leucocitos', nome: 'Leucócitos', unidade: '/mm³', passo: 100,
      faixa: porSexo([2800, 9700], [2600, 9900]),
      alto: 'Com febre, tosse e consolidação, pneumonia. Com vômito forte antes da dor, rotura do esôfago. O infarto, a dor e o corticoide também elevam: sozinho, não aponta infecção.',
      baixo: 'Pode ser vírus. Com pneumonia e estado geral ruim, é sinal de gravidade.',
      falseia: 'Normal não afasta pneumonia, sobretudo no idoso. O limite inferior desta pesquisa brasileira é mais baixo que o de muitos laudos.',
      critico: { abaixo: 1300, acima: 57000, fonte: F.critico },
      fonte: fontes(F.hemograma, F.leuco, RAC)
    },
    {
      id: 'plaquetas', nome: 'Plaquetas', unidade: '/mm³', passo: 1000,
      faixa: porSexo([143000, 315000], [145000, 337000]),
      alto: 'Reação a inflamação ou falta de ferro. Não muda a conduta da dor.',
      baixo: 'Rever antes de antiagregar, anticoagular ou trombolisar, e discutir com a referência. Pensar em dengue, sepse, cirrose e uso recente de heparina.',
      falseia: 'O anticoagulante do tubo (EDTA) pode agrupar plaquetas e dar valor falsamente baixo: ver a lâmina ou repetir em citrato.',
      critico: { abaixo: 25000, acima: 984000, fonte: fontes(F.critico, 'É valor para avisar o médico; o limite para antitrombótico é mais alto') },
      fonte: fontes(F.hemograma, F.pseudoPlaq, RAC)
    },
    {
      id: 'creatinina', nome: 'Creatinina', unidade: 'mg/dL', passo: 0.01,
      faixa: porSexo([0.69, 1.25], [0.53, 1.05]),
      alto: 'Calcular a depuração antes da enoxaparina. Pode ser rim antigo, coração que bombeia pouco ou dissecção que pegou a artéria renal. Explica troponina alta e parada, mas não troponina que sobe.',
      baixo: 'Pouca massa muscular ou gestação. Não é problema.',
      falseia: 'Normal em idoso magro pode esconder rim ruim: usar idade e peso. Demora horas para subir. Na gestação o esperado é cerca de 0,5 a 0,7.',
      critico: { abaixo: null, acima: 7.2, fonte: F.critico },
      fonte: fontes(F.creatinina, F.rim, F.gestacao, RAC)
    },
    {
      id: 'potassio', nome: 'Potássio', unidade: 'mEq/L', passo: 0.1,
      faixa: fixa(3.5, 5.0),
      alto: 'Rever o ECG: T estreita e pontuda, QRS largo e até supra em V1 a V3 podem ser do potássio, não da coronária. Rim doente, IECA, BRA e espironolactona somam.',
      baixo: 'Facilita arritmia no coração isquêmico. Diurético, vômito e beta-agonista são as causas comuns. Repor com monitor e olhar o QT.',
      falseia: 'ECG normal não afasta potássio alto. Hemólise, garrote demorado e mão fechada com força elevam: repetir se não combina.',
      critico: { abaixo: 2.8, acima: 6.1, fonte: fontes(F.critico, 'A AAFP 2015 indica tratamento urgente abaixo de 2,5 ou acima de 6,5, ou antes disso com sintoma, ECG alterado ou cardiopatia') },
      fonte: fontes(F.nbme, F.potassio, F.hanna, F.hemolise, RAC)
    },
    {
      id: 'glicemia', nome: 'Glicemia (sem jejum)', unidade: 'mg/dL', passo: 1,
      faixa: fixa(70, 140),
      alto: 'Pode ser estresse do infarto ou diabetes ainda não conhecido. A partir de 200 com vômito e respiração funda: procurar cetona. No diabético, a dor do infarto pode ser fraca ou nem existir.',
      baixo: 'Tratar já abaixo de 70. Explica suor, tremor e palpitação. Depois de corrigir, se a dor continuar, seguir a investigação.',
      falseia: 'Betabloqueador esconde o tremor e a taquicardia da hipoglicemia. Mão suja de açúcar eleva a capilar; má perfusão altera a medida.',
      critico: { abaixo: 49, acima: 476, fonte: fontes(F.critico, 'Não esperar o valor crítico para tratar: abaixo de 70 já se corrige e abaixo de 54 é ação imediata (SBD 2023)') },
      fonte: fontes(F.nbme, F.sbd, RAC)
    },
    {
      id: 'd_dimero', nome: 'D-dímero (se vier da referência)', unidade: 'ng/mL FEU', passo: 10,
      // 500, ou idade x 10 a partir dos 50 anos.
      faixa: function (ctx) { var i = idade(ctx); return { min: null, max: i !== null && i >= 50 ? i * 10 - 1 : 499 }; },
      alto: 'Não confirma TEP: só diz que não deu para afastar. Se o Wells é até 4, segue para angiotomografia. Infecção, câncer, cirurgia, gestação, idade e dissecção também elevam.',
      baixo: 'Não se aplica.',
      falseia: 'Normal só afasta TEP com Wells até 4: na suspeita alta, transferir mesmo assim. Anticoagulante já em uso pode baixar o valor. Conferir a unidade: se o laudo vier em DDU, o corte é cerca de metade.',
      critico: SEM_CRITICO,
      fonte: fontes(F.sbcDor, F.escTep, RAC)
    },
    {
      id: 'ph', nome: 'Gasometria arterial: pH', unidade: '', passo: 0.01,
      faixa: fixa(7.35, 7.45),
      alto: 'Com PaCO2 baixa, está respirando demais: dor, ansiedade, TEP ou pneumonia. Ansiedade é diagnóstico de quem já afastou os outros.',
      baixo: 'Com PaCO2 alta, a ventilação está falhando: DPOC, fadiga ou sedação. Com PaCO2 baixa, há ácido sobrando: choque ou cetoacidose.',
      falseia: 'pH normal pode esconder dois distúrbios que se anulam: ler junto com PaCO2. Sangue venoso, bolha de ar e demora na análise alteram.',
      critico: { abaixo: null, acima: null, fonte: 'não confirmado' },
      fonte: fontes(F.nbme, RAC)
    },
    {
      id: 'paco2', nome: 'Gasometria arterial: PaCO2', unidade: 'mmHg', passo: 1,
      faixa: fixa(33, 45),
      alto: 'O ar não está entrando e saindo o bastante. No DPOC, comparar com o pH: baixo é agudo, pede ventilação não invasiva. Oxigênio demais pode piorar.',
      baixo: 'Respiração acelerada: TEP, pneumonia, dor, ansiedade ou resposta à acidose.',
      falseia: 'PaCO2 normal em quem respira rápido e cansado não é boa notícia: deveria estar baixa, e pode ser o começo da fadiga.',
      critico: { abaixo: null, acima: null, fonte: 'não confirmado' },
      fonte: fontes(F.nbme, RAC)
    },
    {
      id: 'pao2', nome: 'Gasometria arterial: PaO2 em ar ambiente', unidade: 'mmHg', passo: 1,
      faixa: fixa(75, 105),
      alto: 'Está recebendo oxigênio. No infarto sem hipoxemia, oxigênio extra não ajuda.',
      baixo: 'O oxigênio não passa para o sangue. Com ausculta e radiografia limpas, pensar em TEP. Com alteração, pneumonia, pneumotórax ou congestão.',
      falseia: 'Normal não afasta TEP. Vale só em ar ambiente; com oxigênio, interpretar junto com a fração oferecida. Amostra venosa dá valor falsamente baixo: comparar com o oxímetro.',
      critico: { abaixo: null, acima: null, fonte: 'não confirmado' },
      fonte: fontes(F.nbme, RAC)
    }
  ];

  RR.exames['dor-toracica'] = { pedir: pedir, interpretar: interpretar };
})();
