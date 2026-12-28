window.RR = window.RR || {}; RR.queixas = RR.queixas || {}; RR.exames = RR.exames || {}; RR.documentos = RR.documentos || {};

// Cefaleia (adulto): exames a pedir e interpretação.
// Tudo "a conferir" até o médico aprovar. Referência do laudo local sempre vence a daqui.
// "Escolha operacional" = regra só para mostrar ou esconder o exame na tela; não é corte de diretriz.
// Nenhum exame deste arquivo atrasa antibiótico, magnésio, corticoide da arterite ou transferência.
(function () {
  'use strict';
  var ID = 'cefaleia';

  // ---------- Fontes ----------
  var F = {
    // Consultadas para este capítulo em 27/12/2026.
    liquor: 'AAFP, Cerebrospinal Fluid Analysis, 2021 (https://www.aafp.org/pubs/afp/issues/2021/0401/p422.html)',
    perry: 'Perry et al., acidente de punção ou hemorragia subaracnóidea, BMJ, 2015 (https://pmc.ncbi.nlm.nih.gov/articles/PMC4353280)',
    dengue: 'Ministério da Saúde, Dengue: diagnóstico e manejo clínico, 6ª edição, 2024 (https://portaldeboaspraticas.iff.fiocruz.br/wp-content/uploads/2024/02/dengue-manejo-clinico.pdf)',
    vhs: 'VHS e PCR na arterite de células gigantes, 764 pacientes com biópsia, 2012 (https://pmc.ncbi.nlm.nih.gov/articles/PMC3307891)',

    // Já usadas no conteúdo deste capítulo.
    aha: 'AHA/ASA, hemorragia subaracnóidea por aneurisma, 2023, pelo resumo da AAFP de 2024 (https://www.aafp.org/afp/2024/0800/practice-guidelines-aneurysmal-subarachnoid-hemorrhage)',
    snnoop: 'Do et al., SNNOOP10, Neurology, 2019 (https://pmc.ncbi.nlm.nih.gov/articles/PMC6340385)',
    canadense: 'Stiell et al., regra canadense de tomografia, Lancet, 2001; itens conforme o app antigo, original não aberto',
    msMening: 'Ministério da Saúde, Guia de Vigilância em Saúde, 5ª edição, 2021, meningites (https://web.arapiraca.al.gov.br/wp-content/uploads/2022/11/DoenaMeningoccicaeoutrasMeningitesGuiadeVigilnciaemSade_5ed_21nov21_isbn598147.pdf)',
    einstein: 'Hospital Israelita Albert Einstein, protocolo de meningite bacteriana, 2023 (https://medicalsuite.einstein.br/pratica-medica/Pathways/meningite.pdf)',
    bsr: 'British Society for Rheumatology, arterite de células gigantes, 2020 (https://academic.oup.com/rheumatology/article-pdf/59/3/e1/32529051/kez672.pdf)',
    gestante: 'HC-UFTM, síndromes hipertensivas na gestação, versão 2 (https://www.gov.br/hubrasil/pt-br/hospitais-universitarios/regiao-sudeste/hc-uftm/documentos/protocolos-assistenciais/PRT.HCUFTMUMUL.003ManejodasSindromesHipertensivasnaGestacaoversao2.pdf)',

    // Já verificadas nos capítulos anteriores.
    nbme: 'NBME, Laboratory Reference Values, 2024 (https://nbme.org/sites/default/files/2024-12/Laboratory_Reference_Values.pdf)',
    mcc: 'Medical Council of Canada, valores de referência, página sem ano (https://mcc.ca/?p=10228)',
    sbd: 'Sociedade Brasileira de Diabetes, Orientações sobre hipoglicemia, 2023 (https://diabetes.org.br/wp-content/uploads/2023/09/Orientacoes_Hipoglicemia_SBD.pdf)',
    hemograma: 'Sá et al., Pesquisa Nacional de Saúde, Rev Bras Epidemiol, 2023 (https://www.scielo.br/j/rbepid/a/NXxrByzkKRdYHjs8dB3Zd5p/?lang=en)',
    creatinina: 'Sá et al., Pesquisa Nacional de Saúde, REME, 2022 (https://periodicos.ufmg.br/index.php/reme/article/view/40192)',
    bioq: 'Arruda e Assis, HU Revista, 2022 (https://docs.bvsalud.org/biblioref/2022/08/1381715/37592-manuscrito-diagramado-162743-1-10-20220811.pdf)',
    hemolise: 'Interferência da hemólise, EJIFCC, 2020 (https://pmc.ncbi.nlm.nih.gov/articles/PMC7109502)',
    gestacao: 'Manual MSD, Physiology of Pregnancy (https://www.msdmanuals.com/professional/gynecology-and-obstetrics/approach-to-the-pregnant-woman-and-prenatal-care/physiology-of-pregnancy)',
    pseudoNa: 'Pseudohyponatremia, J Clin Med, 2023 (https://pmc.ncbi.nlm.nih.gov/articles/PMC10299669)',
    pseudoPlaq: 'Pseudothrombocytopenia, J Clin Med, 2021 (https://pmc.ncbi.nlm.nih.gov/articles/PMC7915523)',
    pcr: 'StatPearls, C-Reactive Protein (https://www.ncbi.nlm.nih.gov/books/NBK441843/)',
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
  function sim(ctx, id) { return r(ctx, id) === 'sim'; }
  function nao(ctx, id) { return r(ctx, id) === 'nao'; }
  function sv(ctx, id) { return num(parte(ctx, 'sv')[id]); }
  function lab(ctx, id) { return num(parte(ctx, 'lab')[id]); }
  function idade(ctx) { return num(parte(ctx, 'pac').idade); }
  function sexo(ctx) { return parte(ctx, 'pac').sexo || null; }
  function gestante(ctx) { return parte(ctx, 'pac').gestante === true && sexo(ctx) !== 'M'; }
  function normal(ctx, id) { return parte(ctx, 'e')[id] === 'normal'; }
  function feito(ctx, id) {
    return ((ctx && ctx.feitos) || []).some(function (f) { return !!f && f.id === id; });
  }

  // ---------- Suspeitas: vêm do conteúdo do capítulo, para tela e exame dizerem a mesma coisa ----------
  function queixa() { return RR.queixas[ID] || {}; }
  function vale(x, ctx) { try { return !!x.quando(ctx); } catch (e) { return false; } }
  // Avaliação atual e as anteriores: quem melhorou não deixa de ter tido o sinal.
  function momentos(ctx) {
    var antes = ctx && Array.isArray(ctx.medidas) ? ctx.medidas : [], fixas = {};
    // Igual ao conteúdo: confusão antiga, esclarecida agora, vale também para a medida anterior.
    if (r(ctx, 'glasgow_habitual')) { fixas.glasgow_habitual = r(ctx, 'glasgow_habitual'); }
    return [ctx || {}].concat(antes.filter(function (m) { return !!m; }).map(function (m) {
      return Object.assign({}, ctx, { sv: m.sv || {}, e: m.e || {}, r: Object.assign({}, m.r || parte(ctx, 'r'), fixas), c: m.c || parte(ctx, 'c') });
    }));
  }
  // "Quadro" = critério do capítulo fechado para aquela hipótese.
  function quadro(ctx, hipotese) {
    return (queixa().criterios || []).some(function (k) {
      return k.hipotese === hipotese && momentos(ctx).some(function (m) { return vale(k, m); });
    });
  }
  function quadroUm(ctx, lista) { return lista.some(function (h) { return quadro(ctx, h); }); }
  function flag(ctx, id) {
    return (queixa().redflags || []).some(function (f) {
      if (f.id !== id) { return false; }
      return f.duvida ? vale(f, ctx) : momentos(ctx).some(function (m) { return vale(f, m); });
    });
  }
  function algumaFlag(ctx) { return (queixa().redflags || []).some(function (f) { return flag(ctx, f.id); }); }
  function chama(nome, ctx) {
    var fn = queixa()[nome];
    if (typeof fn !== 'function') { return false; }
    try { var v = fn(ctx); return Array.isArray(v) ? v.length > 0 : !!v; } catch (e) { return false; }
  }
  function traumaTc(ctx) { return momentos(ctx).some(function (m) { return chama('tcItens', m); }); }
  function dengue(ctx) { return chama('dengue', ctx); }
  function dengueAlarme(ctx) { return chama('dengueAlarme', ctx); }
  function dengueB(ctx) { return chama('dengueB', ctx); }

  var GRAVES = ['hsa', 'avc', 'meningite', 'hipertensao_intracraniana', 'trombose_venosa', 'disseccao_cervical', 'arterite_temporal', 'glaucoma_agudo', 'intoxicacao_co', 'emergencia_hipertensiva', 'pre_eclampsia'];
  function grave(ctx) { return quadroUm(ctx, GRAVES) || traumaTc(ctx); }
  function cerebro(ctx) { return flag(ctx, 'rf_consciencia') || flag(ctx, 'rf_convulsao'); }
  function habitual(ctx) { return sim(ctx, 'episodio_previo') && nao(ctx, 'padrao_mudou') && r(ctx, 'inicio') !== 'trovoada'; }
  function febre(ctx) { var t = sv(ctx, 'tax'); return sim(ctx, 'febre') || (t !== null && t >= 37.8); }
  function imagemHoje(ctx) {
    return quadroUm(ctx, ['hsa', 'avc', 'emergencia_hipertensiva']) || traumaTc(ctx) || cerebro(ctx) || flag(ctx, 'rf_pupila');
  }
  // Dor nova depois dos 50, sem outra causa: arterite no começo pode parecer tensional.
  function dorNova50(ctx) {
    var i = idade(ctx);
    return i !== null && i >= 50 && !!r(ctx, 'inicio') && !!r(ctx, 'episodio_previo') && !habitual(ctx) && !sim(ctx, 'trauma') && !febre(ctx) && !grave(ctx) && !quadro(ctx, 'sinusite');
  }
  function pedeVhs(ctx) { return !feito(ctx, 'sangue_arterite') && (quadro(ctx, 'arterite_temporal') || dorNova50(ctx)); }
  function precisaPlaquetas(ctx) {
    return quadroUm(ctx, ['meningite', 'pre_eclampsia', 'arterite_temporal']) || dengueB(ctx) || dengueAlarme(ctx) || flag(ctx, 'rf_petequias') || flag(ctx, 'rf_sepse');
  }
  // Mulher que pode estar grávida e ainda não se sabe.
  function podeGestar(ctx) {
    var i = idade(ctx);
    return sexo(ctx) === 'F' && !gestante(ctx) && !tem(ctx, 'puerperio') && i !== null && i >= 12 && i <= 50 && !r(ctx, 'teste_gravidez');
  }
  function paAlta140(ctx) { var s = sv(ctx, 'pas'), d = sv(ctx, 'pad'); return (s !== null && s >= 140) || (d !== null && d >= 90); }

  // Benigno claro: exame neurológico feito e normal, e nenhum alarme.
  var NEURO = ['consciencia', 'forca_face_fala', 'pupilas', 'rigidez_nuca', 'marcha_equilibrio'];
  function neuroNormal(ctx) { return NEURO.every(function (id) { return normal(ctx, id); }); }
  function semAlarme(ctx) { return neuroNormal(ctx) && !algumaFlag(ctx) && !grave(ctx) && !chama('pedeImagem', ctx); }
  function primaria(ctx) { return quadroUm(ctx, ['enxaqueca', 'tensional', 'abuso_analgesico']) && semAlarme(ctx); }
  function viroseLeve(ctx) {
    return quadro(ctx, 'virose_dengue') && nao(ctx, 'dor_retro_orbital_mialgia') && semAlarme(ctx) && normal(ctx, 'petequias') && normal(ctx, 'estado_geral');
  }
  function traumaLeve(ctx) {
    if (!sim(ctx, 'trauma') || traumaTc(ctx) || !neuroNormal(ctx) || algumaFlag(ctx) || idade(ctx) === null) { return false; }
    if (sv(ctx, 'glasgow') === null || !normal(ctx, 'couro_cabeludo') || !nao(ctx, 'trauma_vomitos')) { return false; }
    return nao(ctx, 'trauma_perda_consciencia') || (sim(ctx, 'trauma_perda_consciencia') && nao(ctx, 'trauma_amnesia') && nao(ctx, 'trauma_perigoso'));
  }

  // Sexo não informado: usa o trecho comum às duas faixas.
  function faixaSexo(ctx, homem, mulher) {
    var s = sexo(ctx);
    if (s === 'M') { return { min: homem[0], max: homem[1] }; }
    if (s === 'F') { return { min: mulher[0], max: mulher[1] }; }
    return { min: Math.max(homem[0], mulher[0]), max: Math.min(homem[1], mulher[1]) };
  }
  function porSexo(homem, mulher) { return function (ctx) { return faixaSexo(ctx, homem, mulher); }; }
  function fixa(min, max) { return function () { return { min: min, max: max }; }; }
  var SEM_CRITICO = { abaixo: null, acima: null, fonte: 'não se aplica' };
  var NC_CRITICO = { abaixo: null, acima: null, fonte: 'não confirmado' };
  var CERTEZA = 'A AAFP 2021 dá mais de 99% de certeza de meningite bacteriana a partir deste ponto. Não esperar por ele para tratar';

  var pedir = [
    // ---------- Beira do leito ----------
    {
      id: 'glicemia_capilar', nome: 'Glicemia capilar', prioridade: 'pedir',
      se: function (ctx) {
        return sv(ctx, 'hgt') === null &&
          (tem(ctx, 'diabetes') || cerebro(ctx) || quadroUm(ctx, ['avc', 'meningite', 'hsa', 'hipertensao_intracraniana', 'trombose_venosa', 'disseccao_cervical', 'arterite_temporal', 'emergencia_hipertensiva']) ||
            sim(ctx, 'convulsao') || (traumaTc(ctx) && parte(ctx, 'e').consciencia === 'alterado'));
      },
      motivo: 'O cérebro vive de açúcar. Sem ele, um lado para ou a pessoa fica confusa, e parece AVC.',
      muda: 'Abaixo de 70 mg/dL: corrigir e repetir força, face e fala. Se o déficit some, não era AVC. Muito alta: tratar, e lembrar que o corticoide sobe mais.',
      seNormal: 'Tira hipoglicemia da lista. Não afasta mais nada.',
      quando: 'Agora, junto com os vitais. Repetir se a consciência mudar e depois do corticoide no diabético.',
      semRecurso: 'Confusão ou déficit sem fita: tratar como hipoglicemia possível em quem usa insulina ou sulfonilureia.',
      fonte: fontes(F.sbd, RAC)
    },
    {
      id: 'beta_hcg', nome: 'Teste de gravidez (urina ou sangue)', prioridade: 'pedir',
      se: function (ctx) { return podeGestar(ctx) && (grave(ctx) || cerebro(ctx) || paAlta140(ctx) || sim(ctx, 'convulsao')); },
      motivo: 'Pressão de 140 x 90 com dor de cabeça é pré-eclâmpsia se ela estiver grávida, e ela pode não saber. Muda também imagem e remédio.',
      muda: 'Positivo: estimar as semanas, chamar a obstetrícia, sem anti-inflamatório e sem captopril. A partir de 20 semanas com pressão alta, conduzir como pré-eclâmpsia. Convulsão: pensar em eclâmpsia.',
      seNormal: 'Não afasta gestação de poucos dias. Se o parto foi há menos de 6 semanas, pré-eclâmpsia ainda cabe com teste negativo.',
      quando: 'Agora. Não atrasa tomografia, magnésio nem transferência.',
      semRecurso: 'Perguntar a última menstruação e palpar o fundo do útero. Na altura do umbigo são cerca de 20 semanas.',
      fonte: fontes(F.gestante, RAC)
    },
    {
      id: 'ecg', nome: 'ECG de 12 derivações', prioridade: 'pedir',
      se: function (ctx) { return !feito(ctx, 'ecg_co') && !r(ctx, 'ecg_resultado') && quadroUm(ctx, ['intoxicacao_co', 'hsa']); },
      motivo: function (ctx) { return quadro(ctx, 'intoxicacao_co') ? 'O monóxido tira oxigênio do coração.' : 'A hemorragia no cérebro solta adrenalina, que machuca o coração e muda o ST.'; },
      muda: 'No monóxido, isquemia ou arritmia pesa para câmara hiperbárica. Na hemorragia, ST alterado não é ordem de AAS: antiagregante ou heparina aqui pode matar. Primeiro a tomografia.',
      seNormal: 'Não afasta nenhuma das duas.',
      quando: 'Na chegada, enquanto a vaga é acionada. Repetir se houver dor no peito ou mudança no monitor.',
      semRecurso: 'Monitor contínuo e avisar o destino que não foi feito.',
      fonte: RAC
    },

    // ---------- Imagem na referência ----------
    {
      id: 'tc_cranio', nome: 'Tomografia de crânio sem contraste, na referência, hoje', prioridade: 'pedir',
      se: imagemHoje,
      motivo: 'Sangue novo aparece branco sem contraste. É o exame que separa AVC isquêmico de hemorrágico e que mostra o sangue da trovoada e do trauma.',
      muda: 'Sangue em volta do cérebro: procurar aneurisma. Sangue dentro: controlar pressão e reverter anticoagulante. Sem sangue, com déficit recente: decide a trombólise. Hematoma ou desvio: neurocirurgia.',
      seNormal: 'Trovoada: até 6 horas do começo, em aparelho moderno, o exame normal praticamente afasta. Depois disso, perde cerca de 1 em cada 7 hemorragias: falta punção ou angiotomografia. No AVC isquêmico, vir normal nas primeiras horas é o esperado.',
      quando: 'O quanto antes, porque a sensibilidade cai com as horas: o líquor dilui o sangue. Anotar a hora exata em que a dor começou e pedir para constar no laudo. Trauma: Glasgow abaixo de 15 depois de 2 horas também indica.',
      semRecurso: 'Transferir pela clínica, sem esperar melhora. Dizer: "trovoada às tantas horas, Glasgow tal, usa ou não anticoagulante". Radiografia de crânio não substitui.',
      fonte: fontes(F.perry, F.liquor, F.aha, F.canadense, RAC, 'Até 6 horas: 100% (97 a 100). Depois: 85,7% (78,3 a 90,6). Dados do mesmo grupo de autores, com cortes finos')
    },
    {
      id: 'tc_contraste', nome: 'Tomografia de crânio sem e com contraste, na referência', prioridade: 'pedir',
      se: function (ctx) { return quadro(ctx, 'hipertensao_intracraniana') || flag(ctx, 'rf_sinusite'); },
      motivo: 'Tumor, abscesso e toxoplasma realçam com contraste, porque ali a barreira do cérebro está rompida. Na sinusite com olho inchado, pedir órbita e seios da face junto.',
      muda: 'Massa ou anel que realça: neurocirurgia ou infectologia. Ventrículo grande: hidrocefalia, drenar. Pus na órbita: antibiótico na veia e cirurgia.',
      seNormal: 'Não afasta trombose venosa, criptococo, nem lesão pequena atrás. Com HIV e tomografia normal, o próximo passo é a punção com medida de pressão.',
      quando: 'Hoje, se há sinal no exame, vômito, sonolência ou olho envolvido. Levar creatinina, mas não atrasar o doente grave por ela.',
      semRecurso: 'Transferir com cabeceira a 30 graus e sem punção.',
      fonte: fontes(F.snnoop, F.liquor, RAC)
    },
    {
      id: 'tc_combinada', nome: 'Imagem de crânio combinada com a referência, sem ambulância', prioridade: 'considerar',
      se: function (ctx) { return !imagemHoje(ctx) && !quadro(ctx, 'hipertensao_intracraniana') && (flag(ctx, 'rf_imagem') || flag(ctx, 'rf_salvas_nova')); },
      motivo: 'Dor nova com uma bandeira isolada, como câncer, defesa baixa, mudança de padrão ou mais de 65 anos. Primeira crise de salvas também entra, de preferência com ressonância: lesão perto da hipófise imita. O exame normal dá tempo, mas não dispensa.',
      muda: 'Lesão: encaminhar. Normal: tratar a dor e seguir na consulta.',
      seNormal: 'A tomografia simples perde lesão pequena e trombose venosa. Dor que progride pede ressonância.',
      quando: 'Em dias, com data marcada antes da alta (prazo: escolha operacional). Se surgir sinal no exame, passa a ser hoje.',
      semRecurso: 'Pedido escrito com a bandeira no texto, contato de quem acompanha e retorno explicado.',
      fonte: fontes(F.snnoop, RAC)
    },
    {
      id: 'angio_tc', nome: 'Angiotomografia de crânio e pescoço, na referência', prioridade: 'pedir',
      se: function (ctx) { return quadro(ctx, 'disseccao_cervical') || flag(ctx, 'rf_pupila') || flag(ctx, 'rf_disseccao_aberta'); },
      motivo: 'O contraste desenha o canal da artéria. Mostra a parede rasgada da carótida ou da vertebral e o aneurisma que aperta o nervo da pupila.',
      muda: 'Dissecção: antitrombótico decidido lá, para evitar o AVC. Aneurisma: neurocirurgia.',
      seNormal: 'Rasgo pequeno pode escapar. Se a suspeita segue alta, ressonância do pescoço.',
      quando: 'Hoje. Pescoço em repouso até o resultado.',
      semRecurso: 'Transferir pela clínica: dor nova no pescoço com pálpebra caída, pupila pequena ou desequilíbrio.',
      fonte: RAC
    },
    {
      id: 'angio_tc_depois', nome: 'Angiotomografia depois da tomografia simples, na mesma ida', prioridade: 'considerar',
      se: function (ctx) { return !quadro(ctx, 'disseccao_cervical') && !flag(ctx, 'rf_pupila') && quadroUm(ctx, ['hsa', 'avc']); },
      motivo: 'Na hemorragia, acha o aneurisma. No AVC, mostra se há coágulo em artéria grande, que pode ser retirado.',
      muda: 'Aneurisma: fechar cedo. Artéria grande fechada: trombectomia, que pode exigir outro hospital.',
      seNormal: 'Hemorragia confirmada com angiotomografia normal ainda pede arteriografia.',
      quando: 'Quem decide é a referência. Pedir a vaga em hospital que faça as duas.',
      semRecurso: 'Não atrasar a tomografia simples por causa dela.',
      fonte: fontes(F.aha, RAC)
    },
    {
      id: 'venografia', nome: 'Venografia por tomografia ou ressonância, na referência', prioridade: 'pedir',
      se: function (ctx) { return quadro(ctx, 'trombose_venosa') || flag(ctx, 'rf_tvc_aberta'); },
      motivo: 'O coágulo está na veia, e a tomografia simples olha o cérebro. O contraste precisa ser fotografado na hora em que passa pelas veias.',
      muda: 'Falha de enchimento no seio venoso: anticoagulação decidida lá, mesmo com pequeno sangramento. Suspender estrogênio.',
      seNormal: 'Venografia normal torna a trombose improvável. Tomografia simples normal não afasta.',
      quando: 'Hoje. Escrever no pedido "suspeita de trombose venosa cerebral" e o fator de risco: pílula, gestação, parto ou trombose prévia.',
      semRecurso: 'Transferir pela clínica. D-dímero normal não libera quem tem suspeita forte (valor de corte não confirmado).',
      fonte: RAC
    },

    // ---------- Punção lombar ----------
    {
      id: 'puncao_meningite', nome: 'Punção lombar com pressão, células, glicose, proteína, Gram e cultura', prioridade: 'pedir',
      se: function (ctx) { return quadro(ctx, 'meningite') && !feito(ctx, 'puncao') && lab(ctx, 'lcr_celulas') === null; },
      motivo: 'Diz se é bactéria, vírus, tuberculose ou fungo, e qual bactéria. Não decide a primeira dose: essa já foi.',
      muda: 'Bactéria: ajustar antibiótico e tratar contatos. Vírus: suspender antibiótico. Herpes: manter aciclovir. Muitas hemácias sem acidente: pensar em herpes ou sangue.',
      seNormal: 'Líquor normal torna bacteriana improvável, mas em 6% das bacterianas as células não sobem. HIV com criptococo também pode ter células normais.',
      quando: 'ANTES da tomografia: alerta, sem déficit, sem convulsão, defesa normal, sem anticoagulante. DEPOIS da tomografia: déficit, sonolência, convulsão, defesa baixa ou suspeita de massa. Nos dois casos, antibiótico primeiro se houver demora. Colher glicemia na mesma hora.',
      semRecurso: 'Antibiótico, dexametasona e transferência. Ela será feita lá: o antibiótico baixa o rendimento da cultura em 10 a 20%, mas células, glicose e proteína seguem úteis.',
      fonte: fontes(F.liquor, F.msMening, F.einstein, RAC, 'Limite de plaquetas e de INR para puncionar: não confirmado')
    },
    {
      id: 'puncao_duvida', nome: 'Punção lombar na febre com cefaleia que não fecha', prioridade: 'considerar',
      se: function (ctx) { return !quadro(ctx, 'meningite') && flag(ctx, 'rf_meningite_aberta') && !feito(ctx, 'puncao') && lab(ctx, 'lcr_celulas') === null; },
      motivo: 'Nuca livre não afasta meningite no começo, no idoso nem na defesa baixa. Se a dor não cede com a febre baixa, só o líquor responde.',
      muda: 'Células altas: tratar e internar. Normal, com melhora: casa.',
      seNormal: 'Muito precoce pode vir normal: se piorar, repetir.',
      quando: 'Depois de algumas horas de observação e novo exame de nuca, pele e consciência. Melhorou e o exame é normal: não precisa.',
      semRecurso: 'Observar e reexaminar. Na dúvida mantida, transferir para punção.',
      fonte: fontes(F.einstein, RAC)
    },
    {
      id: 'puncao_hsa', nome: 'Punção lombar se a tomografia da trovoada vier normal depois de 6 horas', prioridade: 'considerar',
      se: function (ctx) { return quadro(ctx, 'hsa') && lab(ctx, 'lcr_hemacias') === null; },
      motivo: 'O sangue que a tomografia não vê ainda está no líquor. Com o tempo, a hemoglobina vira pigmento amarelo: a xantocromia.',
      muda: 'Menos de 2.000 hemácias por mm³ no último tubo e líquor sem cor amarela: afasta hemorragia por aneurisma. Mais que isso, ou amarelo: angiotomografia.',
      seNormal: 'Com os dois critérios normais, a sensibilidade foi de 100% no estudo. Eram só 15 hemorragias, e o limite inferior do intervalo é de 74,7%: suspeita muito alta ainda pede imagem dos vasos.',
      quando: 'Sempre DEPOIS da tomografia. A cor amarela aparece em cerca de 20% depois de 6 horas e em 90% com 12 horas: se já passou desse prazo, ela vale mais. Quem usa anticoagulante precisa de reversão antes.',
      semRecurso: 'É da referência. Avisar no encaminhamento a hora do começo, porque é ela que decide se a punção será necessária.',
      fonte: fontes(F.perry, F.liquor, F.aha)
    },
    {
      id: 'puncao_defesa_baixa', nome: 'Punção com pressão e antígeno de criptococo, depois da imagem', prioridade: 'considerar',
      se: function (ctx) { return !quadro(ctx, 'meningite') && quadro(ctx, 'hipertensao_intracraniana') && temUm(ctx, ['hiv', 'imunossupressao']); },
      motivo: 'O criptococo entope a absorção do líquor e a pressão sobe sem massa. A dor cresce em semanas, muitas vezes com pouca febre e nuca livre.',
      muda: 'Antígeno positivo: antifúngico e punções repetidas para aliviar a pressão. Pressão acima de 25 cmH2O aparece nos casos graves.',
      seNormal: 'No HIV, células normais não afastam criptococo: o que afasta é o antígeno.',
      quando: 'Só depois da tomografia sem massa. O antígeno também pode ser feito no sangue, sem punção.',
      semRecurso: 'Teste rápido de antígeno no sangue, se a rede tiver. Transferir de qualquer forma.',
      fonte: fontes(F.liquor, RAC)
    },

    // ---------- Sangue ----------
    {
      id: 'hemograma', nome: 'Hemograma com plaquetas e hematócrito', prioridade: 'pedir',
      se: function (ctx) { return !(lab(ctx, 'plaquetas') !== null && lab(ctx, 'hematocrito') !== null) && !feito(ctx, 'hemograma_dengue') && precisaPlaquetas(ctx); },
      motivo: function (ctx) { return quadro(ctx, 'pre_eclampsia') ? 'Na gestante com pressão alta, plaqueta baixa levanta HELLP.' : quadro(ctx, 'meningite') ? 'Mede o tamanho da infecção e a plaqueta antes da punção.' : 'Na dengue, hematócrito que sobe é plasma saindo do vaso, e a plaqueta que cai acompanha.'; },
      muda: 'Dengue com hematócrito alto ou subindo: passa a ser conduzida como grupo C, com soro na veia e internação. Plaqueta baixa na gestante: maternidade já. Na meningite, não muda a primeira dose.',
      seNormal: 'Leucócito normal não afasta meningite. Dengue no começo pode vir normal: o que vale é a comparação com o próximo.',
      quando: 'Dengue com doença de base, gestação, idade, pele que sangra ou alarme: hoje, com o resultado antes da alta. Grupo B sem alteração: reavaliar todo dia até 48 horas depois de a febre cair. Grupo C: hematócrito de novo em 2 horas.',
      semRecurso: 'Prova do laço, pressão deitado e em pé, enchimento capilar e diurese. Com alarme, soro na veia e transferência sem esperar.',
      fonte: fontes(F.dengue, F.gestante, RAC)
    },
    {
      id: 'hemograma_dengue_a', nome: 'Hemograma na suspeita de dengue sem alarme nem doença de base', prioridade: 'considerar',
      se: function (ctx) { return dengue(ctx) && !precisaPlaquetas(ctx) && !quadro(ctx, 'meningite') && !(lab(ctx, 'plaquetas') !== null && lab(ctx, 'hematocrito') !== null); },
      motivo: 'No grupo A ele fica a critério do médico. Serve para ter um valor de base e comparar no retorno.',
      muda: 'Hematócrito alto: segura a alta. Normal: casa com hidratação e retorno marcado.',
      seNormal: 'Não afasta dengue nem garante os próximos dias: o vazamento vem quando a febre cai.',
      quando: 'Se o resultado sai no mesmo turno. Senão, no dia em que a febre baixar.',
      semRecurso: 'Hidratação por boca, alarmes por escrito e data de volta.',
      fonte: fontes(F.dengue, RAC)
    },
    {
      id: 'dengue_especifico', nome: 'Exame da dengue: NS1 até o 5º dia, sorologia IgM a partir do 6º', prioridade: 'considerar',
      se: dengue,
      motivo: 'Nos primeiros dias há vírus no sangue, e o NS1 é um pedaço dele. Depois o vírus some e o corpo já fez anticorpo: aí serve a IgM. Contar do primeiro dia de febre.',
      muda: 'Quase nada hoje: hidratação, alarme e notificação dependem da clínica. Ajuda na gestante, no grave e na dúvida de diagnóstico.',
      seNormal: 'NS1 negativo não afasta: manter a conduta de dengue e colher IgM a partir do 6º dia. IgM negativa antes do 6º dia não vale nada.',
      quando: 'Dias 1 a 5: NS1 ou RT-PCR. Do dia 6 em diante: IgM. Não segurar o paciente pelo resultado.',
      semRecurso: 'Tratar e notificar pela clínica. Prova do laço negativa também não afasta.',
      fonte: fontes(F.dengue, RAC, 'Sensibilidade do teste rápido NS1: não confirmado')
    },
    {
      id: 'hemocultura', nome: 'Hemocultura, 2 amostras, antes do antibiótico', prioridade: 'pedir',
      se: function (ctx) { return (quadro(ctx, 'meningite') || flag(ctx, 'rf_sepse')) && !feito(ctx, 'ceftriaxona'); },
      motivo: 'A bactéria da meningite costuma passar pelo sangue. Se a punção demorar, esta pode ser a única chance de dar nome a ela.',
      muda: 'Define o antibiótico final e a prevenção dos contatos.',
      seNormal: 'Negativa não afasta e não encurta o tratamento sozinha.',
      quando: 'Na mesma picada do acesso. Se atrasar o antibiótico, não colher.',
      semRecurso: 'Antibiótico agora. Escrever a hora da dose no encaminhamento.',
      fonte: fontes(F.msMening, F.einstein, RAC)
    },
    {
      id: 'vhs', nome: 'VHS', paraCasa: true, prioridade: 'pedir',
      se: function (ctx) { return lab(ctx, 'vhs') === null && pedeVhs(ctx); },
      motivo: 'Depois dos 50, dor nova pode ser arterite temporal. A inflamação enche o sangue de proteína, as hemácias grudam e descem mais rápido no tubo.',
      muda: 'Alta com mandíbula que cansa, artéria dolorida ou visão ruim: apoia arterite, e o corticoide já deve ter sido dado. Alta sem nenhum desses: palpar de novo e avaliar com especialista em dias.',
      seNormal: 'Não afasta: em cerca de 1 em cada 6 casos com biópsia positiva a VHS veio normal. Pedir junto com a PCR.',
      quando: 'Antes ou logo depois da primeira dose de corticoide, sem esperar resultado. Sem sinal de arterite: nesta semana.',
      semRecurso: 'Decidir pela clínica: mandíbula, couro cabeludo, artéria e visão. Suspeita forte: corticoide e transferência.',
      fonte: fontes(F.vhs, F.bsr, RAC)
    },
    {
      id: 'pcr', nome: 'PCR', paraCasa: true, prioridade: 'pedir',
      se: function (ctx) { return lab(ctx, 'pcr') === null && pedeVhs(ctx); },
      motivo: 'Faz par com a VHS. Sobe e desce mais rápido e sofre menos com anemia e idade.',
      muda: 'Uma das duas alta já mantém a suspeita. As duas normais, sem sinal clínico, deixam arterite pouco provável.',
      seNormal: 'As duas vieram normais em 1 de cada 10 casos confirmados, a maioria já em corticoide. Quadro típico manda mais que o exame.',
      quando: 'Na mesma coleta da VHS.',
      semRecurso: 'Só a VHS serve, com a mesma ressalva.',
      fonte: fontes(F.vhs, F.bsr, RAC)
    },
    {
      id: 'creatinina', nome: 'Creatinina', prioridade: 'pedir',
      se: function (ctx) {
        return lab(ctx, 'creatinina') === null && (quadroUm(ctx, ['pre_eclampsia', 'emergencia_hipertensiva', 'meningite', 'hipertensao_intracraniana']) || dengueAlarme(ctx) || (tem(ctx, 'drc') && (grave(ctx) || dengue(ctx))));
      },
      motivo: function (ctx) { return quadro(ctx, 'pre_eclampsia') ? 'Mostra se a pressão feriu o rim. Decide a manutenção do magnésio.' : quadro(ctx, 'meningite') ? 'O rim decide o intervalo do aciclovir e do antibiótico.' : dengueAlarme(ctx) ? 'Sem plasma no vaso, o rim sofre primeiro.' : 'Mostra se a pressão alta feriu o rim e se cabe contraste na imagem.'; },
      muda: 'Alta na gestante: sinal de gravidade, e o magnésio se acumula: combinar a dose. Alta com pressão muito alta: o rim também está sofrendo.',
      seNormal: 'Demora horas para subir. Na gestante, valor "normal" de adulto já pode ser alto.',
      quando: 'Na chegada, sem atrasar magnésio, antibiótico ou vaga.',
      semRecurso: 'Medir a diurese. Abaixo de 25 mL/h com magnésio correndo: parar.',
      fonte: fontes(F.gestante, F.gestacao, RAC)
    },
    {
      id: 'tgo_tgp', nome: 'TGO e TGP', prioridade: 'pedir',
      se: function (ctx) { return !feito(ctx, 'exames_pe') && !(lab(ctx, 'tgo') !== null && lab(ctx, 'tgp') !== null) && (quadro(ctx, 'pre_eclampsia') || dengueAlarme(ctx)); },
      motivo: function (ctx) { return quadro(ctx, 'pre_eclampsia') ? 'Na pré-eclâmpsia, o vaso do fígado fecha e a célula rompe. Com plaqueta baixa, é HELLP.' : 'Na dengue com alarme, o fígado pode ser atingido: o protocolo pede transaminases e albumina.'; },
      muda: 'Alta na gestante: gravidade, magnésio e maternidade já, mesmo com pressão pouco alta. Na dengue, fígado atingido: rever paracetamol.',
      seNormal: 'Não afasta pré-eclâmpsia. Se a dor na barriga aparecer depois, repetir.',
      quando: 'Na chegada. Repetir na maternidade.',
      semRecurso: 'Dor em cima na barriga, náusea ou olho amarelo na gestante com pressão alta: conduzir como HELLP e transferir.',
      fonte: fontes(F.gestante, F.dengue, RAC)
    },
    {
      id: 'proteina_urina', nome: 'Proteína na urina: fita ou relação proteína/creatinina', prioridade: 'pedir',
      se: function (ctx) { return quadro(ctx, 'pre_eclampsia') && lab(ctx, 'proteinuria_relacao') === null; },
      motivo: 'O filtro do rim ferido deixa passar proteína. Ajuda a dar o nome, mas não decide a urgência.',
      muda: 'Presente: confirma pré-eclâmpsia. Com dor de cabeça e pressão alta, a conduta é a mesma antes do resultado.',
      seNormal: 'Não afasta: pressão alta com sinal de gravidade já basta para o diagnóstico.',
      quando: 'Primeira urina que sair. Não sondar só para isso e não atrasar a vaga.',
      semRecurso: 'Fita comum de urina. Sem fita, seguir pela pressão e pelos sintomas.',
      fonte: fontes(F.gestante, RAC)
    },
    {
      id: 'sodio', nome: 'Sódio', prioridade: 'pedir',
      se: function (ctx) { return lab(ctx, 'sodio') === null && (cerebro(ctx) || sim(ctx, 'convulsao') || quadroUm(ctx, ['meningite', 'emergencia_hipertensiva'])); },
      motivo: 'Sódio baixo puxa água para dentro do cérebro, que incha: dor, vômito, confusão e convulsão. Meningite e sangramento também derrubam o sódio.',
      muda: 'Baixo com convulsão ou sonolência: emergência, combinar salina hipertônica com a referência. Baixo sem sintoma: corrigir devagar e procurar diurético.',
      seNormal: 'Tira uma causa de confusão. A imagem continua necessária.',
      quando: 'Na chegada, com a glicemia. Não atrasa a transferência.',
      semRecurso: 'Perguntar de diurético, vômito e muita água. Transferir pela consciência alterada.',
      fonte: fontes(F.nbme, RAC, 'Dose e velocidade de correção do sódio: não confirmadas neste capítulo')
    },
    {
      id: 'coagulograma', nome: 'Coagulograma com INR em quem usa anticoagulante', prioridade: 'pedir',
      se: function (ctx) { return lab(ctx, 'inr') === null && tem(ctx, 'anticoagulante') && (grave(ctx) || cerebro(ctx)); },
      motivo: 'Com anticoagulante, o hematoma cresce por horas. O INR mostra o efeito da varfarina e guia a reversão.',
      muda: 'INR alto com sangue na tomografia: reverter já. No AVC, pesa contra o trombolítico. Antes da punção, decide se ela pode ser feita.',
      seNormal: 'Só vale para varfarina. Rivaroxabana, apixabana, edoxabana e dabigatrana agem com INR normal: vale a hora do último comprimido.',
      quando: 'Colher e transferir: não esperar o resultado para pedir a tomografia.',
      semRecurso: 'Anotar nome, dose e hora do último comprimido. É o que a referência mais precisa.',
      fonte: fontes(F.mcc, RAC, 'Corte de INR para trombólise e para punção: não confirmado')
    },
    {
      id: 'carboxihemoglobina', nome: 'Carboxi-hemoglobina (só na referência)', prioridade: 'considerar',
      se: function (ctx) { return quadro(ctx, 'intoxicacao_co'); },
      motivo: 'É o único exame que mostra o monóxido. O oxímetro comum confunde com oxigênio.',
      muda: 'Nada do começo: oxigênio a 100% já. O valor, somado a desmaio, confusão, gestação ou ECG alterado, ajuda a decidir câmara hiperbárica.',
      seNormal: 'Colhida depois de horas de oxigênio não afasta. Vale a história.',
      quando: 'Colher antes ou logo no início do oxigênio, sem atrasar. Sangue venoso serve.',
      semRecurso: 'Tratar pela história e pelos outros da casa com a mesma dor.',
      fonte: RAC
    },

    // ---------- Não pedir ----------
    // A tela destaca nome e motivo destes itens: o essencial fica no motivo.
    {
      id: 'np_primaria', nome: 'Tomografia, hemograma e eletroencefalograma na dor primária', prioridade: 'nao_pedir',
      se: primaria,
      motivo: 'Critério de enxaqueca, tensional ou excesso de analgésico, com exame neurológico normal e nenhuma bandeira. O diagnóstico é da conversa. A imagem só traz radiação e achado sem importância, que assusta. Depois dos 50 com dor nova, a exceção é VHS e PCR.',
      muda: 'Nada. A receita e a alta são as mesmas.',
      seNormal: 'Não protege contra a próxima crise.',
      quando: 'Rever se a dor vier em segundos, mudar de padrão, trouxer febre ou sinal no exame.',
      semRecurso: 'Não faz falta.',
      fonte: fontes(F.snnoop, RAC)
    },
    {
      id: 'np_rx_seios', nome: 'Radiografia dos seios da face', prioridade: 'nao_pedir',
      se: function (ctx) { return quadro(ctx, 'sinusite') && !flag(ctx, 'rf_sinusite'); },
      motivo: 'O resfriado comum também vela o seio. A chapa não separa vírus de bactéria, e quem decide o antibiótico é o tempo: mais de 10 dias, ou piora depois de melhorar.',
      muda: 'Nada. Velado ou não, a conduta sai da história.',
      seNormal: 'Também não afasta.',
      quando: 'Olho inchado, visão dupla, confusão ou inchaço na testa: aí é tomografia com contraste, hoje.',
      semRecurso: 'Não faz falta.',
      fonte: RAC
    },
    {
      id: 'np_virose', nome: 'Hemograma, PCR e tomografia na virose sem alarme', prioridade: 'nao_pedir',
      se: viroseLeve,
      motivo: 'Alerta, nuca livre, pele limpa e sem corpo moído. Leucócito alto ou baixo não separa vírus de meningite. O que separa é examinar nuca, pele e consciência de novo antes da alta.',
      muda: 'Nada. O tratamento é de sintomas.',
      seNormal: 'Falsa segurança: hemograma normal não afasta meningite.',
      quando: 'Rever se a dor não ceder com a febre baixa, ou se vier corpo moído, mancha, vômito que não para ou confusão.',
      semRecurso: 'Não faz falta.',
      fonte: fontes(F.einstein, RAC)
    },
    {
      id: 'np_trauma', nome: 'Tomografia e radiografia de crânio no trauma leve sem item da regra', prioridade: 'nao_pedir',
      se: traumaLeve,
      motivo: 'A radiografia mostra osso, não sangue: normal não libera ninguém. Glasgow 15, exame normal, sem vômito repetido, sem anticoagulante, sem idade de risco e sem sinal de fratura. A regra canadense libera. O que protege é alguém por perto por 24 horas.',
      muda: 'Nada. Casa com orientação escrita.',
      seNormal: 'Não dispensa o acompanhante.',
      quando: 'Vômito novo, sono difícil de acordar, dor que cresce, fraqueza ou convulsão: passa a ter indicação de tomografia.',
      semRecurso: 'Repetir Glasgow até completar 2 horas do trauma.',
      fonte: fontes(F.canadense, RAC)
    }
  ];

  // Com valor normal a tela mostra só as frases de "falseia" que contêm "normal" ou "escond".
  var interpretar = [
    // ---------- Líquor ----------
    {
      id: 'lcr_pressao', nome: 'Líquor 1. Pressão de abertura', unidade: 'cmH2O', passo: 1,
      faixa: fixa(6, 25),
      alto: 'Bacteriana: costuma ir de 20 a 50. Criptococo grave: acima de 25, e a retirada de líquor alivia. Trombose venosa e hipertensão intracraniana idiopática também elevam, com células normais. Na viral, em geral é normal.',
      baixo: 'Falta líquor: vazamento depois de raqui, punção ou espontâneo. Combina com dor que surge ao sentar e some ao deitar.',
      falseia: 'Medir deitado de lado, relaxado, pernas soltas: sentado, encolhido ou fazendo força, o valor sobe sem doença. Normal não afasta viral nem criptococo inicial. Se o laudo vier em mmH2O, dividir por 10.',
      critico: NC_CRITICO,
      fonte: fontes(F.liquor, RAC)
    },
    {
      id: 'lcr_celulas', nome: 'Líquor 2. Leucócitos', unidade: '/mm³', passo: 1,
      faixa: fixa(null, 4),
      alto: 'Bacteriana: em geral de 1.000 a 5.000, com neutrófilos. Viral: dezenas a centenas, com linfócitos; as faixas da fonte vão de menos de 250 até 1.000. Tuberculose: 5 a 300, com linfócitos, proteína alta e glicose baixa. Criptococo: pouco alto. Na dúvida entre viral e bacteriana, manter o antibiótico.',
      baixo: 'Não se aplica.',
      falseia: 'Normal não afasta: 6% das bacterianas não têm aumento, e o HIV com criptococo pode ter contagem normal. Viral no primeiro dia pode ter neutrófilos. Acidente de punção leva leucócito do sangue: descontar cerca de 1 para cada 500 a 1.500 hemácias. Antibiótico prévio muda pouco nas primeiras horas.',
      critico: { abaixo: null, acima: 2000, fonte: fontes(CERTEZA, F.liquor) },
      fonte: fontes(F.liquor, RAC, 'Predomínio de neutrófilos ou linfócitos por causa: não confirmado nesta rodada')
    },
    {
      // Id sem "glicose": o app recusa glicemia abaixo de 5, e no líquor bacteriano isso acontece.
      id: 'lcr_acucar', nome: 'Líquor 3. Glicose', unidade: 'mg/dL', passo: 1,
      // Esperado: pelo menos 44% da glicemia. Sem glicemia, usa o corte de decisão de 40.
      faixa: function (ctx) {
        var g = sv(ctx, 'hgt');
        return { min: g === null ? 40 : Math.max(40, Math.round(g * 0.44)), max: null };
      },
      alto: 'Não se aplica.',
      baixo: 'Bactéria e célula inflamada comem açúcar. Dividir pela glicemia da mesma hora: abaixo de 0,4, bacteriana é muito provável (sensibilidade de 80%, especificidade de 98%). Com linfócitos e proteína alta, tuberculose. Também em fungo, tumor na meninge e caxumba.',
      falseia: 'O normal é de 0,44 a 0,90 da glicemia. Diabético com glicemia alta pode esconder a queda: 60 no líquor é baixo se o sangue tem 300. Normal não afasta: só 50 a 60% das bacterianas têm menos de 40. Viral e criptococo costumam ter valor normal. O app usa a glicemia digitada; se ela é de outra hora, refazer a conta.',
      critico: { abaixo: 34, acima: null, fonte: fontes(CERTEZA, F.liquor) },
      fonte: fontes(F.liquor, RAC)
    },
    {
      id: 'lcr_proteina', nome: 'Líquor 4. Proteína', unidade: 'mg/dL', passo: 1,
      faixa: fixa(null, 49),
      alto: 'A barreira do cérebro abriu. Viral: até 150. Tuberculose: em geral de 100 a 200; ADA acima de 10 U/L reforça, e teste molecular negativo não afasta (sensibilidade de 56%). Acima de 220: bacteriana quase certa. Alta com células normais: Guillain-Barré, tumor ou diabetes.',
      baixo: 'Não se aplica.',
      falseia: 'Normal não afasta: no criptococo costuma ser menor que 40, e na viral pode ser normal. Sangue de acidente eleva: descontar cerca de 1 para cada 1.000 hemácias (conta não confirmada). Idoso tem valor habitual um pouco maior.',
      critico: { abaixo: null, acima: 220, fonte: fontes(CERTEZA, F.liquor) },
      fonte: fontes(F.liquor, RAC)
    },
    {
      id: 'lcr_hemacias', nome: 'Líquor 5. Hemácias no último tubo', unidade: '/mm³', passo: 10,
      faixa: fixa(null, 1999),
      alto: 'Hemorragia ou acidente de punção. A favor do acidente: o líquido clareia do primeiro para o último tubo e o sobrenadante fica incolor. A favor da hemorragia: todos os tubos iguais e sobrenadante amarelo. Na dúvida, angiotomografia. Com febre e confusão, pensar em herpes.',
      baixo: 'Não se aplica.',
      falseia: 'Normal aqui só vale junto com líquor sem cor amarela: os dois juntos afastaram aneurisma no estudo (sensibilidade de 100%, intervalo de 74,7 a 100%). Clarear entre os tubos não afasta sozinho. O corte é para trovoada, não para meningite: qualquer hemácia sem acidente merece explicação.',
      critico: SEM_CRITICO,
      fonte: fontes(F.perry, F.liquor, RAC)
    },
    {
      id: 'lcr_xantocromia', nome: 'Líquor 6. Cor amarela depois de centrifugar (0 = não, 1 = sim)', unidade: 'presença', passo: 1,
      faixa: fixa(null, 0),
      alto: 'O sangue já estava ali há horas: hemorragia subaracnóidea até prova em contrário. Angiotomografia e neurocirurgia. Pode durar até 2 semanas, e ajuda em quem chega tarde.',
      baixo: 'Não se aplica.',
      falseia: 'Normal nas primeiras 12 horas não afasta: a cor aparece em cerca de 20% depois de 6 horas e em 90% com 12 horas. A olho nu, pegou menos da metade das hemorragias. Icterícia, proteína acima de 150 mg/dL e acidente com mais de 100.000 hemácias também deixam amarelo.',
      critico: { abaixo: null, acima: 0, fonte: 'Presente já pede avaliação imediata. Regra do app' },
      fonte: fontes(F.liquor, F.perry)
    },
    {
      id: 'cripto_antigeno', nome: 'Antígeno de criptococo ou tinta da China (0 = negativo, 1 = positivo)', unidade: 'teste', passo: 1,
      faixa: fixa(null, 0),
      alto: 'Meningite por criptococo. Internar para antifúngico e medir a pressão do líquor: é ela que mata e cega. Testar HIV se ainda não foi feito.',
      baixo: 'Não se aplica.',
      falseia: 'Tinta da China normal não afasta: precisa de muito fungo para aparecer. O antígeno é bem mais sensível (valores não confirmados nesta rodada).',
      critico: { abaixo: null, acima: 0, fonte: 'Positivo já pede avaliação imediata. Regra do app' },
      fonte: fontes(F.liquor, RAC)
    },

    // ---------- Inflamação ----------
    {
      id: 'vhs', nome: 'VHS na primeira hora', unidade: 'mm/h', passo: 1,
      // Limites fixos por sexo do estudo. Sexo não informado: o menor.
      faixa: function (ctx) { return { min: null, max: sexo(ctx) === 'F' ? 29 : 22 }; },
      alto: 'Com 50 anos ou mais e dor nova, pensar em arterite temporal: rever mandíbula, couro cabeludo, artéria e visão. De 50 para cima o app segura a alta. Sozinha não fecha: infecção, câncer, anemia, rim doente e gestação elevam. Antes dos 50, arterite é muito improvável.',
      baixo: 'Sem significado no plantão.',
      falseia: 'Normal não afasta arterite: veio normal em cerca de 16% dos casos com biópsia positiva. Quem já toma corticoide pode ter valor normal. Pela idade, usa-se a conta idade dividida por 2 no homem, e idade mais 10, dividida por 2, na mulher (não confirmada nesta rodada): aos 80 anos, até 40 e 45. Anemia eleva; hemácia demais e tubo parado baixam.',
      critico: { abaixo: null, acima: null, fonte: 'Não há valor crítico. O que torna urgente é a visão' },
      fonte: fontes(F.vhs, F.bsr, RAC, 'O corte de 50 é regra do app; no estudo, o melhor ponto foi 53, com sensibilidade de 66%')
    },
    {
      id: 'pcr', nome: 'PCR (proteína C reativa)', unidade: 'mg/L', passo: 1,
      faixa: fixa(null, 8),
      alto: 'Inflamação em algum lugar. Com dor nova depois dos 50, apoia arterite: subiu em 86% dos casos com biópsia positiva, mas também em 7 de cada 10 com biópsia negativa. Com febre, não separa sozinha vírus de meningite.',
      baixo: 'Não se aplica.',
      falseia: 'Normal não afasta arterite: PCR e VHS vieram normais juntas em 10%, a maioria já em corticoide. Normal nas primeiras horas não afasta meningite. Conferir a unidade: 1 mg/dL é igual a 10 mg/L. Outra fonte aceita até 10. Obesidade, tabagismo e gestação elevam.',
      critico: NC_CRITICO,
      fonte: fontes(F.vhs, F.pcr, F.mcc, RAC)
    },

    // ---------- Hemograma ----------
    {
      id: 'plaquetas', nome: 'Plaquetas', unidade: '/mm³', passo: 1000,
      faixa: porSexo([143000, 315000], [145000, 337000]),
      alto: 'Inflamação ou falta de ferro. Na arterite pode subir junto com VHS e PCR.',
      baixo: 'Com febre e corpo moído: dengue. Sem anti-inflamatório, e repetir em 24 horas. Na gestante com pressão alta: HELLP, maternidade já. Com febre e mau estado geral: sepse ou meningococo. Abaixo de 100.000 o app segura a alta. Avisar o destino antes de punção lombar.',
      falseia: 'O anticoagulante do tubo (EDTA) agrupa plaquetas e dá valor falsamente baixo: ver a lâmina ou repetir em citrato. Normal no começo não afasta dengue: a queda vem depois. AAS e clopidogrel deixam número normal com função ruim.',
      critico: { abaixo: 25000, acima: 984000, fonte: F.critico },
      fonte: fontes(F.hemograma, F.dengue, F.pseudoPlaq, F.gestante, RAC, 'Corte de 100.000: regra do app')
    },
    {
      id: 'hematocrito', nome: 'Hematócrito', unidade: '%', passo: 0.1,
      // Na suspeita de dengue usa o corte que segura a alta no capítulo: 50 no homem, 44 na mulher (regra do app).
      faixa: function (ctx) {
        return dengue(ctx) ? faixaSexo(ctx, [40.4, 50], [36.8, 44]) : faixaSexo(ctx, [40.4, 52.4], [36.8, 47.7]);
      },
      alto: 'Na suspeita de dengue é hemoconcentração até prova em contrário: a água do sangue saiu e as hemácias ficaram. Conduzir como grupo C: soro na veia e hematócrito de novo em 2 horas. Sem febre: desidratação, tabagismo ou doença do pulmão.',
      baixo: 'Anemia ou sangramento. Anemia importante também dá dor de cabeça. Na dengue, hematócrito que cai com choque que persiste: procurar sangramento.',
      falseia: 'Normal pode esconder vazamento em quem era anêmico: comparar com exame antigo e com o próximo vale mais que o número. Média do Ministério: 42 na mulher e 46 no homem, com variação de 6 a 7 pontos. Soro e gestação diluem. Garrote demorado concentra.',
      critico: { abaixo: 19, acima: 61, fonte: F.critico },
      fonte: fontes(F.hemograma, F.dengue, RAC, 'Corte na dengue, 50 no homem e 44 na mulher: regra do app. Percentual de aumento que define hemoconcentração: não confirmado')
    },
    {
      id: 'leucocitos', nome: 'Leucócitos', unidade: '/mm³', passo: 100,
      faixa: porSexo([2800, 9700], [2600, 9900]),
      alto: 'Com febre e nuca rígida, apoia bacteriana, mas o antibiótico já foi. Dor forte, vômito, convulsão, hemorragia e corticoide também elevam.',
      baixo: 'Combina com dengue e outros vírus. Com mau estado geral, é sinal de infecção grave.',
      falseia: 'Normal não afasta meningite bacteriana, sobretudo no idoso e na defesa baixa. O limite inferior desta pesquisa brasileira é mais baixo que o de muitos laudos. Gestação eleva.',
      critico: { abaixo: 1300, acima: 57000, fonte: F.critico },
      fonte: fontes(F.hemograma, F.gestacao, RAC)
    },

    // ---------- Bioquímica ----------
    {
      id: 'sodio', nome: 'Sódio', unidade: 'mEq/L', passo: 1,
      faixa: fixa(136, 146),
      alto: 'Falta água: idoso que não bebe, febre, vômito ou glicose muito alta. Corrigir devagar.',
      baixo: 'O cérebro incha e dói. Diurético tiazídico, vômito, muita água, meningite e hemorragia são as causas do plantão. Com convulsão ou sonolência: emergência, transferir. Abaixo de 125 o app segura a alta. Entre 130 e 135 raramente explica a dor: procurar outra causa.',
      falseia: 'Glicose alta dilui o sódio. Triglicerídeo ou proteína muito altos dão valor falso em alguns aparelhos. Normal não explica nem afasta causa no crânio. Outro laboratório brasileiro usa 134 a 149.',
      critico: { abaixo: 121, acima: 159, fonte: F.critico },
      fonte: fontes(F.nbme, F.bioq, F.pseudoNa, RAC, 'Corte de 125: regra do app')
    },
    {
      id: 'creatinina', nome: 'Creatinina', unidade: 'mg/dL', passo: 0.01,
      faixa: function (ctx) { return gestante(ctx) ? { min: null, max: 0.7 } : faixaSexo(ctx, [0.69, 1.25], [0.53, 1.05]); },
      alto: 'Gestante: acima do esperado; com pressão alta, pensar em rim ferido e rever a dose de magnésio. O corte de gravidade costuma ser acima de 1,1 (não confirmado nesta rodada). Fora da gestação: rim antigo, desidratação ou lesão pela pressão. Sem anti-inflamatório, e avisar antes do contraste.',
      baixo: 'Pouca massa muscular ou gestação. Não é problema.',
      falseia: 'Normal em idoso magro pode esconder rim ruim. Demora horas para subir. Na gestação o esperado é cerca de 0,5 a 0,7: valor normal de adulto já pode ser alto.',
      critico: { abaixo: null, acima: 7.2, fonte: F.critico },
      fonte: fontes(F.creatinina, F.gestacao, F.gestante, RAC)
    },
    {
      id: 'tgo', nome: 'TGO (AST)', unidade: 'U/L', passo: 1,
      faixa: porSexo([0, 38], [0, 32]),
      alto: 'Gestante com pressão alta: fígado atingido. Com plaqueta baixa, é HELLP. O dobro do limite costuma contar como gravidade (não confirmado nesta rodada). Na dengue, fígado inflamado: rever paracetamol. Convulsão e trauma também elevam, pelo músculo.',
      baixo: 'Sem significado no plantão.',
      falseia: 'Hemólise do tubo eleva; no HELLP a hemólise é da doença, então não descartar o resultado sem repetir. Normal agora não afasta HELLP que está começando.',
      critico: { abaixo: null, acima: 1000, fonte: F.critico },
      fonte: fontes(F.bioq, F.hemolise, F.gestante, F.dengue, RAC)
    },
    {
      id: 'tgp', nome: 'TGP (ALT)', unidade: 'U/L', passo: 1,
      faixa: porSexo([0, 41], [0, 31]),
      alto: 'Mais própria do fígado que a TGO. Na gestante com pressão alta, mesma leitura: gravidade e maternidade. Na dengue, acompanha a TGO. Muito alta: hepatite ou paracetamol em excesso, comum em quem trata dor todo dia.',
      baixo: 'Sem significado no plantão.',
      falseia: 'Doença hepática prévia: comparar com exame antigo. Normal não afasta pré-eclâmpsia.',
      critico: { abaixo: null, acima: 1000, fonte: F.critico },
      fonte: fontes(F.bioq, F.gestante, RAC)
    },
    {
      id: 'proteinuria_relacao', nome: 'Relação proteína/creatinina na urina', unidade: 'mg/mg', passo: 0.01,
      // Corte não aberto nesta rodada: a tela manda comparar com o laudo.
      faixa: fixa(null, null),
      alto: 'Gestante com pressão alta: pré-eclâmpsia. O corte habitual é 0,3 (não confirmado nesta rodada). A quantidade de proteína não mede a gravidade: pressão, dor, visão, plaqueta e fígado medem.',
      baixo: 'Não afasta. Pressão alta com dor de cabeça que não cede, visão ruim ou plaqueta baixa já conta como pré-eclâmpsia.',
      falseia: 'Infecção urinária, sangue, febre e esforço elevam. Urina muito diluída esconde na fita. Doença renal antiga já perdia proteína antes.',
      critico: NC_CRITICO,
      fonte: fontes(F.gestante, RAC)
    },
    {
      id: 'inr', nome: 'INR (TAP)', unidade: 'razão', passo: 0.1,
      faixa: fixa(0.9, 1.2),
      alto: 'Varfarina, fígado doente ou sepse. Com trauma, déficit ou trovoada: tomografia já, e reversão combinada com a referência se houver sangue. Em quem usa varfarina, de 2 a 3 é o alvo habitual (não confirmado), e o sangramento pode vir mesmo dentro do alvo.',
      baixo: 'Em quem usa varfarina, ela não está protegendo: pesa a favor de AVC isquêmico.',
      falseia: 'Normal não afasta efeito de rivaroxabana, apixabana, edoxabana ou dabigatrana: perguntar a hora do último comprimido. Tubo de citrato mal preenchido e heparina na amostra alteram.',
      critico: { abaixo: null, acima: 4.8, fonte: F.critico },
      fonte: fontes(F.mcc, RAC, 'Corte para punção e trombólise: não confirmado')
    }
  ];

  RR.exames[ID] = { pedir: pedir, interpretar: interpretar };
})();
