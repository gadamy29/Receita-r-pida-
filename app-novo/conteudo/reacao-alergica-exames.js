window.RR = window.RR || {}; RR.queixas = RR.queixas || {}; RR.exames = RR.exames || {}; RR.documentos = RR.documentos || {};

// Reação alérgica (adulto): exames a pedir e interpretação.
// Tudo "a conferir" até o médico aprovar. Referência do laudo local sempre vence a daqui.
// "Escolha operacional" = regra só para mostrar ou esconder o exame na tela; não é corte de diretriz.
(function () {
  'use strict';

  // ---------- Fontes abertas em 26/12/2026 ----------
  var F = {
    rcuk: 'Resuscitation Council UK, Emergency treatment of anaphylaxis, 2021 (https://resus.org.uk/media/337/download)',
    aaaai: 'AAAAI/ACAAI, Anaphylaxis Practice Parameter, 2023 (https://www.aaaai.org/Aaaai/media/Media-Library-PDFs/Allergist%20Resources/Statements%20and%20Practice%20Parameters/Anaphylaxis-Practice-Paramaters-2023.pdf)',
    urticaria: 'Ryan et al., Clin Transl Allergy, 2022 (https://pmc.ncbi.nlm.nih.gov/articles/PMC9533216)',
    aeh: 'Diretrizes brasileiras do angioedema hereditário, Parte 1, 2022 (https://docs.bvsalud.org/biblioref/2022/11/1400194/v6n2a03.pdf)',
    pcdtSca: 'Ministério da Saúde, PCDT Síndromes Coronarianas Agudas (https://www.gov.br/saude/pt-br/assuntos/pcdt/arquivos/2020/pcdt_sindromescoronarianasagudas.pdf)',
    dorSbc: 'Resumo da Diretriz Brasileira de Dor Torácica na Emergência, SBC 2025, pelo portal Afya; original não aberto (https://portal.afya.com.br/cardiologia/sbc-2025-diretriz-brasileira-de-dor-toracica-na-emergencia)',
    kounis2018: 'Kounis et al., Ann Transl Med, 2018 (https://pmc.ncbi.nlm.nih.gov/articles/PMC6174192)',
    kounis2020: 'Relato e revisão de Kounis tipo I, Diagnostics, 2020 (https://pmc.ncbi.nlm.nih.gov/articles/PMC7168894)',
    kounis2024: 'Okuda et al., Cureus, 2024 (https://pmc.ncbi.nlm.nih.gov/articles/PMC10915903)',
    kounis2025: 'Epinephrine and the paradox of Kounis syndrome, Eur Heart J Case Rep, 2025 (https://pmc.ncbi.nlm.nih.gov/articles/PMC12449577)',
    ssj: 'Diretriz britânica de SSJ/NET em adultos, Br J Dermatol, 2016 (https://academic.oup.com/bjd/article/174/6/1194/6617016)',
    dress2023: 'Consenso Delphi de DRESS, JAMA Dermatol, 2023 (https://pmc.ncbi.nlm.nih.gov/articles/PMC10652220)',
    dress2024: 'DRESS: além do RegiSCAR, J Allergy Clin Immunol Glob, 2024 (https://pmc.ncbi.nlm.nih.gov/articles/PMC11513459)',
    regiscar: 'Tabela RegiSCAR (https://karger.com/view-large/18237299)',
    sbd: 'Sociedade Brasileira de Diabetes, Orientações sobre hipoglicemia, 2023 (https://diabetes.org.br/wp-content/uploads/2023/09/Orientacoes_Hipoglicemia_SBD.pdf)',
    hemograma: 'Sá et al., Pesquisa Nacional de Saúde, Rev Bras Epidemiol, 2023 (https://www.scielo.br/j/rbepid/a/NXxrByzkKRdYHjs8dB3Zd5p/?lang=en)',
    eosPns: 'Rosenfeld et al., Pesquisa Nacional de Saúde, Rev Bras Epidemiol, 2019 (https://scielosp.org/pdf/rbepid/2019.v22suppl2/E190003.SUPL.2/pt)',
    creatinina: 'Sá et al., Pesquisa Nacional de Saúde, REME, 2022 (https://periodicos.ufmg.br/index.php/reme/article/view/40192)',
    bioq: 'Arruda e Assis, HU Revista, 2022 (https://docs.bvsalud.org/biblioref/2022/08/1381715/37592-manuscrito-diagramado-162743-1-10-20220811.pdf)',
    nbme: 'NBME, Laboratory Reference Values, 2024 (https://nbme.org/sites/default/files/2024-12/Laboratory_Reference_Values.pdf)',
    mcc: 'Medical Council of Canada, valores de referência, página sem ano (https://mcc.ca/?p=10228)',
    critico: 'HC-UFTM, POP Exames com Resultados Críticos, versão 4, 2026, adaptado do PNCQ 2019 (https://www.gov.br/hubrasil/pt-br/hospitais-universitarios/regiao-sudeste/hc-uftm/documentos/procedimentos-e-rotinas-operacionais-padrao/pops/POP.HCUFTMUACAP.005ComunicacaodeExamescomResultadosCriticosversao4.pdf)',
    potassio: 'AAFP, Potassium Disorders, 2015 (https://www.aafp.org/pubs/afp/issues/2015/0915/p487.pdf)',
    betaK: 'Spector, N Engl Reg Allergy Proc, 1987 (https://pubmed.ncbi.nlm.nih.gov/3320735/)',
    leuco: 'AAFP, Evaluation of Patients with Leukocytosis, 2015 (https://www.aafp.org/pubs/afp/issues/2015/1201/p1004.html)',
    eosCort: 'Eosinopenia por corticoide, Blood, 2020 (https://pubmed.ncbi.nlm.nih.gov/32659786/)',
    extravasa: 'Extravasamento na anafilaxia humana, Allergy, 2023 (https://pmc.ncbi.nlm.nih.gov/articles/PMC10087983)',
    hemolise: 'Interferência da hemólise, EJIFCC, 2020 (https://pmc.ncbi.nlm.nih.gov/articles/PMC7109502)',
    gestacao: 'Manual MSD, Physiology of Pregnancy (https://www.msdmanuals.com/professional/gynecology-and-obstetrics/approach-to-the-pregnant-woman-and-prenatal-care/physiology-of-pregnancy)',
    pseudoNa: 'Pseudohyponatremia, J Clin Med, 2023 (https://pmc.ncbi.nlm.nih.gov/articles/PMC10299669)',
    pseudoPlaq: 'Pseudothrombocytopenia, J Clin Med, 2021 (https://pmc.ncbi.nlm.nih.gov/articles/PMC7915523)',
    pcr: 'StatPearls, C-Reactive Protein (https://www.ncbi.nlm.nih.gov/books/NBK441843/)',
    abelhas: 'Ministério da Saúde, Guia de Vigilância em Saúde, acidente por himenópteros, edição não identificada no trecho aberto (https://web.arapiraca.al.gov.br/wp-content/uploads/2025/03/AcidenteporhimenpterosInformaesGuiadeVigilnciaemSadeMinistriodaSade-1.pdf)',
    rabdo: 'Manual MSD, Rabdomiólise (https://www.msdmanuals.com/pt/profissional/distúrbios-geniturinários/lesão-renal-aguda/rabdomiólise)',
    meningo: 'Ministério da Saúde, Guia de Vigilância em Saúde, doença meningocócica, edição não identificada no trecho aberto (https://web.arapiraca.al.gov.br/wp-content/uploads/2022/11/DoenaMeningoccicaeoutrasMeningitesInformaesGuiadeVigilnciaemSadeMinistriodaSade.pdf)'
  };
  function fontes() { return Array.prototype.slice.call(arguments).join(' | '); }

  // ---------- Leitura segura do atendimento ----------
  // Campo vazio devolve null ou false para "marcado"; nunca vira "não" nem "normal".
  function parte(ctx, nome) { return (ctx && ctx[nome]) || {}; }
  function sim(ctx, id) { return parte(ctx, 'r')[id] === 'sim'; }
  function nao(ctx, id) { return parte(ctx, 'r')[id] === 'nao'; }
  function tem(ctx, id) { return parte(ctx, 'c')[id] === true; }
  function alterado(ctx, id) { return parte(ctx, 'e')[id] === 'alterado'; }
  function num(v) { return typeof v === 'number' && isFinite(v) ? v : null; }
  function sv(ctx, id) { return num(parte(ctx, 'sv')[id]); }
  function idade(ctx) { return num(parte(ctx, 'pac').idade); }
  function sexo(ctx) { return parte(ctx, 'pac').sexo || null; }

  // PAS < 90 mmHg ou queda acima de 30% da habitual no adulto: AAAAI/ACAAI 2023, tabela 5.
  function hipotenso(ctx) {
    var p = sv(ctx, 'pas'), h = sv(ctx, 'pasHabitual');
    return p !== null && (p < 90 || (h !== null && h > 0 && p < 0.7 * h));
  }
  function febre(ctx) { var t = sv(ctx, 'tax'); return t !== null && t >= 38; }
  function choque(ctx) { return hipotenso(ctx) || alterado(ctx, 'perfusao'); }
  // 60 anos: escolha operacional.
  function idoso(ctx) { var i = idade(ctx); return i !== null && i >= 60; }
  function rebaixado(ctx) {
    var g = sv(ctx, 'glasgow');
    return sim(ctx, 'sincope') || alterado(ctx, 'neurologico') || (g !== null && g < 15);
  }
  function peleOuGatilho(ctx) {
    return sim(ctx, 'placas_pele') || sim(ctx, 'prurido') || sim(ctx, 'inchaco_face') || alterado(ctx, 'pele') ||
      sim(ctx, 'gatilho_alimento') || sim(ctx, 'gatilho_medicamento') || sim(ctx, 'gatilho_picada') ||
      tem(ctx, 'alergia_conhecida') || tem(ctx, 'anafilaxia_previa');
  }
  function outroSistema(ctx) {
    return sim(ctx, 'dispneia') || sim(ctx, 'voz_garganta') || sim(ctx, 'vomito_colica') ||
      alterado(ctx, 'ausculta_pulmonar') || alterado(ctx, 'via_aerea');
  }
  // Só decide quais exames aparecem. O diagnóstico é dos critérios da queixa.
  function sistemica(ctx) {
    return sim(ctx, 'ja_usou_adrenalina') || choque(ctx) || sim(ctx, 'sincope') || (peleOuGatilho(ctx) && outroSistema(ctx));
  }
  // Febre >= 38 °C com remédio suspeito: escolha operacional.
  // dress() repete a regra do red flag rf_dress da queixa.
  function dress(ctx) {
    return febre(ctx) && sim(ctx, 'medicamento_semanas') &&
      (sim(ctx, 'placas_pele') || alterado(ctx, 'pele') || sim(ctx, 'febre_bolhas_mucosa'));
  }
  function farmacodermia(ctx) {
    return sim(ctx, 'febre_bolhas_mucosa') || alterado(ctx, 'mucosas') || alterado(ctx, 'nikolsky') ||
      dress(ctx) || (sim(ctx, 'gatilho_medicamento') && febre(ctx));
  }
  // Lesão que não some à pressão. Com febre ou mau estado, é o red flag rf_purpura.
  function purpura(ctx) { return alterado(ctx, 'vitropressao'); }
  function purpuraGrave(ctx) {
    var g = sv(ctx, 'glasgow');
    return purpura(ctx) && (febre(ctx) || alterado(ctx, 'estado_geral') || hipotenso(ctx) || (g !== null && g < 15));
  }
  function muitasPicadas(ctx) { return sim(ctx, 'muitas_picadas'); }
  function ecgAgora(ctx) {
    return sistemica(ctx) || sim(ctx, 'dor_toracica') || alterado(ctx, 'ausculta_cardiaca') ||
      (muitasPicadas(ctx) && (idoso(ctx) || tem(ctx, 'cardiopatia') || rebaixado(ctx)));
  }
  // Só chama de simples com as perguntas de gravidade respondidas "não" e sem nenhum sinal que peça exame.
  function peleSimples(ctx) {
    return (sim(ctx, 'placas_pele') || sim(ctx, 'prurido') || alterado(ctx, 'pele')) &&
      nao(ctx, 'dispneia') && nao(ctx, 'voz_garganta') && nao(ctx, 'sincope') &&
      nao(ctx, 'vomito_colica') && nao(ctx, 'febre_bolhas_mucosa') &&
      !sistemica(ctx) && !farmacodermia(ctx) && !rebaixado(ctx) &&
      !muitasPicadas(ctx) && !purpura(ctx) && !febre(ctx) && !alterado(ctx, 'estado_geral') &&
      !sim(ctx, 'dor_toracica') && !alterado(ctx, 'ausculta_cardiaca') && !spo2Baixa(ctx);
  }
  // SpO2 abaixo de 94%: mesma regra de tela usada na queixa.
  function spo2Baixa(ctx) { var s = sv(ctx, 'spo2'); return s !== null && s < 94; }

  // Sexo não informado: usa o trecho comum às duas faixas (mais estreito), para não chamar de normal o que pode não ser.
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
    // ---------- Pedir quando muda conduta ----------
    {
      id: 'ecg', nome: 'ECG de 12 derivações', prioridade: 'pedir',
      // dor_toracica não é ID garantido no contrato; se existir na queixa, funciona.
      se: ecgAgora,
      motivo: 'Depois de muitas picadas, o próprio veneno pode lesar o coração e causar arritmia, e o potássio pode subir. Na alergia, o coração também tem mastócitos. Os mediadores podem fechar a coronária por espasmo ou romper uma placa que já existia: é a síndrome de Kounis. A hipotensão e, raramente, a adrenalina também podem causar isquemia. O ECG procura isquemia e arritmia.',
      muda: 'Supra de ST, infra de ST ou arritmia: conduzir também como síndrome coronariana aguda, manter monitor e transferir. Isso não é motivo para negar adrenalina IM na anafilaxia: a hipotensão não tratada também tira sangue da coronária.',
      seNormal: 'Não afasta Kounis: o espasmo vai e volta, e a dor pode começar depois que a alergia melhorou. Se houver dor torácica, repetir.',
      quando: 'Primeiro a adrenalina, depois o ECG. Com dor torácica, em até 10 minutos da chegada; se não for diagnóstico e a dor persistir, repetir em 5 a 10 minutos. Prioridade maior com dor torácica, cardiopatia, idade avançada, choque ou adrenalina já usada.',
      semRecurso: 'Deixar no monitor ou no desfibrilador, olhar ritmo e perguntar de dor torácica a cada reavaliação. O monitor não avalia ST com segurança. Dor torácica, arritmia ou choque sem ECG disponível: transferir.',
      fonte: fontes(F.rcuk, F.pcdtSca, F.kounis2024, F.kounis2025, F.abelhas)
    },
    {
      id: 'ecg_se_dor', nome: 'ECG somente se houver dor torácica, palpitação ou mal-estar novo', prioridade: 'considerar',
      se: function (ctx) { return !ecgAgora(ctx) && (tem(ctx, 'cardiopatia') || idoso(ctx) || muitasPicadas(ctx)); },
      motivo: 'Quem já tem placa ou stent tem mais a perder com o espasmo causado pelos mediadores da alergia. Reação só de pele, sem sintoma cardíaco, não pede ECG de rotina. Depois de muitas picadas, faça também se o potássio vier alto.',
      muda: 'Com alteração isquêmica nova, o caso deixa de ser só alergia: investigar síndrome coronariana e transferir.',
      seNormal: 'Com sintoma presente, repetir. Sem sintoma, o ECG não acrescenta.',
      quando: 'No momento do sintoma, em até 10 minutos.',
      semRecurso: 'Sem sintoma, seguir sem o exame. Com dor torácica e sem ECG, transferir.',
      fonte: fontes(F.kounis2024, F.kounis2025, F.pcdtSca)
    },
    {
      id: 'glicemia_capilar', nome: 'Glicemia capilar', prioridade: 'pedir',
      se: function (ctx) { return sv(ctx, 'hgt') === null && (rebaixado(ctx) || choque(ctx)); },
      motivo: 'Suor frio, confusão e desmaio são iguais na hipoglicemia e no choque. É a causa mais rápida de achar e de corrigir.',
      muda: 'Abaixo de 70 mg/dL já se trata. Abaixo de 54 mg/dL a falta de glicose explica sintoma neurológico e pede ação imediata.',
      seNormal: 'Afasta hipoglicemia naquele momento. A síncope continua sem explicação: rever pressão, ritmo e anafilaxia sem lesão de pele.',
      quando: 'Já, junto com os sinais vitais, sem atrasar a adrenalina. Repetir 15 minutos depois de corrigir.',
      semRecurso: 'Rebaixado e sem glicosímetro: tratar como possível hipoglicemia, sobretudo em diabético que usa insulina ou sulfonilureia, e não dar nada pela boca.',
      fonte: F.sbd
    },
    {
      id: 'lab_choque', nome: 'Hemograma, creatinina, ureia, sódio e potássio', prioridade: 'considerar',
      // Nos outros três quadros já há uma lista que contém estes exames.
      se: function (ctx) { return choque(ctx) && !farmacodermia(ctx) && !muitasPicadas(ctx) && !purpura(ctx); },
      motivo: 'Na anafilaxia o vaso vaza plasma e o rim recebe menos sangue. O potássio pode cair com adrenalina, beta-2 e corticoide. Só vale no choque que não melhora logo, não em toda anafilaxia.',
      muda: 'Creatinina subindo indica rim sofrendo: rever perfusão, suspender AINE e transferir. Potássio baixo com arritmia muda o tratamento. Hematócrito alto apoia perda de plasma, mas quem decide volume é a perfusão.',
      seNormal: 'Não afasta anafilaxia nem choque. Creatinina e hematócrito colhidos cedo podem ainda não ter mudado.',
      quando: 'Depois da adrenalina e do acesso, se a hipotensão persistir ou se precisar repetir doses. Repetir potássio se mantiver adrenalina ou beta-2, e creatinina se cair a diurese.',
      semRecurso: 'Guiar por pressão, enchimento capilar, consciência e diurese. Olhar o ECG em busca de onda T achatada e onda U. Choque que não responde é critério de transferência com ou sem exame.',
      fonte: fontes(F.rcuk, F.extravasa, F.betaK, F.potassio)
    },
    {
      id: 'lab_picadas', nome: 'Creatinina, ureia, potássio, CK, hemograma com plaquetas, TGO e TGP; bilirrubinas e DHL se houver', prioridade: 'pedir',
      se: muitasPicadas,
      motivo: 'Aqui o problema é a quantidade de veneno, não a alergia: acontece mesmo em quem nunca foi alérgico. O veneno rompe a fibra muscular (rabdomiólise, CK sobe) e a hemácia (hemólise, hemoglobina cai, bilirrubina e DHL sobem). A mioglobina e a hemoglobina soltas passam pelo rim e o machucam. O veneno também pode baixar plaquetas e lesar o fígado.',
      muda: 'CK acima de 5 vezes o limite (cerca de 1.000 U/L), hemoglobina caindo, creatinina ou potássio subindo: é envenenamento sistêmico. Hidratar com controle de diurese, suspender AINE, fazer ECG se o potássio estiver alto e transferir para hospital com diálise.',
      seNormal: 'Exame colhido cedo não afasta: a lesão pode aparecer horas depois. Manter observação e repetir antes de pensar em alta. O Guia do Ministério indica no mínimo 6 horas quando não há manifestação evidente na chegada.',
      quando: 'Na chegada, depois de tratar anafilaxia se houver. Repetir ao fim da observação e antes se a urina escurecer, a diurese cair ou surgir dor muscular. Intervalo exato entre coletas: não confirmado. No adulto, efeito tóxico sistêmico costuma vir com mais de 100 picadas e o quadro grave com mais de 500, mas menos que isso não garante segurança.',
      semRecurso: 'Contar os ferrões, olhar a cor da urina e medir a diurese. Urina escura, pouca urina, dor muscular forte, icterícia, vômito persistente, confusão ou centenas de picadas: transferir sem esperar exame. Sem CK, TGO muito acima da TGP sugere músculo ou hemólise.',
      fonte: fontes(F.abelhas, F.rabdo)
    },
    {
      id: 'urina_picadas', nome: 'Urina tipo 1 (EAS), com fita e sedimento', prioridade: 'pedir',
      se: muitasPicadas,
      motivo: 'A fita reage com hemoglobina e com mioglobina e marca sangue nos dois casos. O microscópio separa: fita positiva para sangue sem hemácias no sedimento sugere mioglobinúria ou hemoglobinúria.',
      muda: 'Esse achado mostra pigmento passando pelo rim: reforça hidratação com controle de diurese, CK, creatinina e transferência.',
      seNormal: 'Não afasta rabdomiólise: a mioglobina sai rápido da urina. Seguir CK e creatinina.',
      quando: 'Na primeira urina e de novo se a cor mudar. Anotar volume e horário.',
      semRecurso: 'Colher em frasco transparente e olhar contra a luz. Cor de chá ou de refrigerante de cola depois de muitas picadas: tratar como pigmento até prova em contrário e transferir. A fita sozinha já ajuda.',
      fonte: fontes(F.rabdo, F.abelhas)
    },
    {
      id: 'lab_purpura', nome: 'Hemograma com plaquetas, creatinina, ureia, sódio, potássio, TGO, TGP, glicemia e PCR', prioridade: 'pedir',
      se: purpura,
      motivo: 'Lesão que não some à pressão é sangue fora do vaso, não é urticária. Pode faltar plaqueta, ou o vaso pode estar inflamado ou infectado. Com febre ou mau estado geral, pensar primeiro em meningococcemia e sepse.',
      muda: 'Com febre ou mau estado geral, o exame não decide: antibiótico e transferência já. Sem febre e em bom estado, plaqueta baixa ou creatinina alta muda o destino.',
      seNormal: 'Não afasta meningococcemia: no começo, hemograma e PCR podem estar normais.',
      quando: 'Colher junto com o acesso venoso. Não atrasar antibiótico nem transporte por causa da coleta ou do resultado.',
      semRecurso: 'Púrpura com febre ou mau estado geral: antibiótico e transferência de emergência sem exame. Sem febre e em bom estado: encaminhar para hemograma no mesmo dia.',
      fonte: fontes(F.meningo, 'Lista de exames de sangue nesta suspeita: raciocínio clínico, não confirmada na fonte aberta')
    },
    {
      id: 'coagulo_hemocultura', nome: 'Coagulograma e hemocultura, se houver', prioridade: 'pedir',
      se: function (ctx) { return purpuraGrave(ctx) || dress(ctx); },
      motivo: 'A hemocultura procura a bactéria no sangue. O coagulograma mostra consumo de fatores: na meningococcemia, por coagulação intravascular; no DRESS, por fígado que deixou de produzir.',
      muda: 'Hemocultura positiva acerta o antibiótico no hospital. INR ou TTPA alargados indicam maior gravidade e risco de sangrar: avisar o serviço que recebe.',
      seNormal: 'Não afasta. A cultura demora dias e pode vir negativa, sobretudo depois do antibiótico.',
      quando: 'Hemocultura de preferência antes do antibiótico, mas só se for imediata. Se não for, antibiótico primeiro e coleta logo depois.',
      semRecurso: 'Seguir sem eles. Registrar o horário do antibiótico e avisar o hospital de destino para colher na chegada. Sangramento em gengiva, urina ou ponto de punção vale como sinal de gravidade.',
      fonte: fontes(F.meningo, F.ssj, 'Coagulograma na púrpura febril: não confirmado na fonte aberta')
    },
    {
      id: 'lab_farmacodermia', nome: 'Hemograma com diferencial e plaquetas, creatinina, ureia, sódio, potássio, TGO, TGP, bilirrubinas, glicemia, PCR e urina', prioridade: 'pedir',
      se: farmacodermia,
      motivo: 'Febre, bolha ou ferida em mucosa depois de remédio sugere lesão que não é da histamina. Na síndrome de Stevens-Johnson e na necrólise a pele morre e perde líquido. No DRESS os linfócitos e eosinófilos atacam também fígado e rim. O exame mostra se há órgão atingido.',
      muda: 'Fígado, rim ou sangue alterados mostram doença sistêmica: suspender o remédio suspeito e transferir para hospital. Ureia acima de 10 mmol/L (cerca de 60 mg/dL) e glicose acima de 14 mmol/L (cerca de 252 mg/dL) somam pontos no SCORTEN, que estima mortalidade.',
      seNormal: 'Não afasta. A eosinofilia do DRESS costuma ter pico dias depois do início da lesão. Bolha, pele que descola ou mucosa ferida já bastam para encaminhar.',
      quando: 'Na avaliação inicial. Se o paciente ainda estiver na unidade, repetir conforme a evolução; intervalo exato não confirmado.',
      semRecurso: 'Não esperar exame. Suspender o remédio suspeito, estimar a área de pele descolada e transferir. Descolamento acima de 10% da superfície corporal pede centro de queimados ou UTI com experiência.',
      fonte: fontes(F.ssj, F.dress2024, F.regiscar)
    },
    {
      id: 'ecg_farmacodermia', nome: 'ECG na suspeita de DRESS', prioridade: 'considerar',
      se: function (ctx) { return farmacodermia(ctx) && !ecgAgora(ctx); },
      motivo: 'O DRESS pode inflamar o músculo do coração (miocardite), às vezes com pouco sintoma.',
      muda: 'Alteração nova: dosar troponina e acelerar a transferência.',
      seNormal: 'Não afasta miocardite que apareça depois.',
      quando: 'Na avaliação inicial, se a suspeita for DRESS. Repetir se surgir dor, dispneia ou taquicardia sem explicação.',
      semRecurso: 'Procurar dor torácica, dispneia, taquicardia e congestão. A suspeita de DRESS já pede encaminhamento.',
      fonte: F.dress2023
    },
    {
      id: 'troponina', nome: 'Troponina seriada', prioridade: 'considerar',
      se: function (ctx) { return sim(ctx, 'dor_toracica') || alterado(ctx, 'ausculta_cardiaca') || (sistemica(ctx) && (tem(ctx, 'cardiopatia') || idoso(ctx) || choque(ctx))); },
      motivo: 'Mostra se o músculo do coração sofreu. Pedir se houver dor torácica, ECG alterado ou choque prolongado. Há autores que sugerem dosar em toda reação alérgica aguda, mas isso não é consenso e gera resultado difícil de interpretar.',
      muda: 'Acima do percentil 99 do kit, com quadro ou ECG compatível: conduzir como síndrome coronariana, pensando em Kounis, e transferir.',
      seNormal: 'Uma dosagem precoce normal não afasta infarto. No Kounis por espasmo, a troponina pode continuar normal: valem a dor e o ECG.',
      quando: 'Convencional: na chegada e entre 3 e 6 horas (resumo da SBC 2025). O PCDT do Ministério pede na admissão e entre 9 e 12 horas do início dos sintomas. As fontes divergem: usar o protocolo do serviço. Com supra de ST, não esperar o resultado.',
      semRecurso: 'Decidir por dor e ECG seriado. Dor torácica típica, ECG alterado ou dor que persiste: transferir sem troponina.',
      fonte: fontes(F.dorSbc, F.pcdtSca, F.kounis2020, F.kounis2018)
    },
    {
      id: 'rx_torax', nome: 'Radiografia de tórax', prioridade: 'considerar',
      se: function (ctx) { return sim(ctx, 'dispneia') || alterado(ctx, 'ausculta_pulmonar'); },
      motivo: 'O broncoespasmo é diagnóstico de ausculta e o RX costuma vir normal. A radiografia só serve quando há dúvida de outra causa: pneumonia, pneumotórax, congestão ou aspiração.',
      muda: 'Um achado desses troca o tratamento: antibiótico, drenagem ou manejo de congestão.',
      seNormal: 'Não afasta anafilaxia, asma nem edema de laringe.',
      quando: 'Só depois de estabilizar, se houver ausculta assimétrica, febre, dor pleurítica ou falta de resposta ao tratamento. Não mandar paciente instável para a sala de RX.',
      semRecurso: 'Repetir a ausculta comparando os lados. O ultrassom com transdutor linear ou convexo ajuda a ver deslizamento pleural, linhas B e consolidação. Hipoxemia que não melhora: transferir.',
      fonte: fontes(F.rcuk, 'Papel do ultrassom neste contexto: não confirmado em diretriz de anafilaxia')
    },
    {
      id: 'beta_hcg', nome: 'Beta-hCG (urina ou sangue)', prioridade: 'considerar',
      // Limite de 55 anos: escolha operacional.
      se: function (ctx) {
        var i = idade(ctx);
        return sexo(ctx) === 'F' && parte(ctx, 'pac').gestante !== true && (i === null || i <= 55) && (sistemica(ctx) || farmacodermia(ctx));
      },
      motivo: 'Saber da gravidez muda posição, vigilância, escolha dos remédios seguintes e destino. Não muda a adrenalina, que é igual.',
      muda: 'Se positivo: a partir de cerca de 20 semanas, deitar sobre o lado esquerdo, porque o útero comprime a veia cava e derruba o retorno de sangue. Avaliar o feto e preferir serviço com obstetrícia.',
      seNormal: 'Negativo com atraso menstrual muito recente não afasta gravidez inicial: repetir se a dúvida continuar.',
      quando: 'Depois de estabilizar, em quem pode estar grávida. Nunca atrasar adrenalina para esperar o teste.',
      semRecurso: 'Perguntar a data da última menstruação e palpar o útero. Na dúvida, posicionar e escolher remédios como se fosse gestante.',
      fonte: fontes(F.rcuk, 'Indicação do teste neste contexto: raciocínio clínico, não confirmado em diretriz')
    },
    {
      id: 'c4', nome: 'C4 sérico, ambulatorial', prioridade: 'considerar',
      se: function (ctx) { return (sim(ctx, 'inchaco_face') || tem(ctx, 'angioedema_previo')) && nao(ctx, 'placas_pele') && nao(ctx, 'prurido'); },
      motivo: 'Inchaço que se repete sem placa e sem coceira sugere bradicinina, não histamina. No angioedema hereditário falta o inibidor de C1, e o C4 é gasto sem parar.',
      muda: 'Nada agora. C4 baixo leva ao especialista para confirmar e ter o remédio certo na próxima crise.',
      seNormal: 'Não afasta angioedema hereditário. No angioedema por IECA o C4 é normal: a conduta é suspender o IECA.',
      quando: 'Pedir na alta, por encaminhamento. Se normal e a história for sugestiva, repetir durante uma crise.',
      semRecurso: 'Descrever no encaminhamento: inchaço recorrente, sem urticária, casos na família, uso de IECA e resposta a corticoide e anti-histamínico.',
      fonte: F.aeh
    },

    // ---------- Não pedir ----------
    {
      id: 'np_rotina_urticaria', nome: 'Hemograma, PCR e bioquímica na urticária simples', prioridade: 'nao_pedir',
      se: peleSimples,
      motivo: 'O diagnóstico está na pele: placa que coça, muda de lugar e some sem marca. O exame não mostra a causa, e um eosinófilo pouco alto ou uma PCR discreta só criam dúvida.',
      muda: 'Nada. O tratamento e a alta são os mesmos com exame normal ou alterado.',
      seNormal: 'Não protege contra piora. O que protege é orientar os sinais de retorno.',
      quando: 'Reconsiderar se durar mais de 6 semanas (aí hemograma e PCR ou VHS, com encaminhamento), ou se surgir febre, bolha, ferida em mucosa, dor na lesão ou lesão fixa que deixa mancha.',
      semRecurso: 'Não faz falta. Seguir com história e exame físico.',
      fonte: F.urticaria
    },
    {
      id: 'np_triptase', nome: 'Triptase', prioridade: 'nao_pedir',
      se: sistemica,
      motivo: 'É uma enzima que o mastócito solta. Ajuda o alergista a confirmar depois, mas o resultado não chega a tempo, e o exame não existe na unidade.',
      muda: 'Nada na hora: a anafilaxia é diagnóstico clínico e a adrenalina não espera laboratório.',
      seNormal: 'Triptase normal não afasta anafilaxia.',
      quando: 'Se um dia estiver disponível e houver dúvida: amostra assim que possível, até cerca de 2 horas do início e no máximo 4, e outra basal pelo menos 24 horas após a recuperação.',
      semRecurso: 'Anotar o que o alergista vai precisar: horário do contato, do primeiro sintoma e da adrenalina, pressão mais baixa, saturação, lesões e resposta. Encaminhar ao alergista.',
      fonte: fontes(F.rcuk, F.aaaai)
    },
    {
      id: 'np_ige_testes', nome: 'IgE total, IgE específica e testes cutâneos no plantão', prioridade: 'nao_pedir',
      se: function (ctx) { return peleOuGatilho(ctx); },
      motivo: 'IgE positiva mostra sensibilização, não prova que aquilo causou a reação. Logo após a anafilaxia o mastócito está vazio e o teste de pele pode dar falso negativo.',
      muda: 'Nada no atendimento. A conduta agora é tratar e afastar o gatilho suspeito.',
      seNormal: 'Um resultado negativo precoce pode liberar por engano o alimento ou o remédio culpado.',
      quando: 'Com o alergista. O teste cutâneo em geral espera de 4 a 6 semanas após a anafilaxia.',
      semRecurso: 'Fazer lista do que comeu, tomou ou tocou, com horários, e registrar a suspeita no encaminhamento.',
      fonte: F.aaaai
    },
    {
      id: 'np_rx_rotina', nome: 'Radiografia de tórax de rotina', prioridade: 'nao_pedir',
      se: peleSimples,
      motivo: 'Sem sintoma respiratório, não há pergunta para a radiografia responder.',
      muda: 'Nada, e atrasa a alta.',
      seNormal: 'Não acrescenta segurança.',
      quando: 'Reconsiderar se surgir dispneia, hipoxemia ou ausculta assimétrica.',
      semRecurso: 'Não faz falta: ausculta, frequência respiratória e saturação respondem.',
      fonte: F.urticaria
    }
  ];

  var interpretar = [
    {
      id: 'hemoglobina', nome: 'Hemoglobina', unidade: 'g/dL', passo: 0.1,
      faixa: porSexo([13.2, 16.7], [12.0, 15.1]),
      alto: 'Na anafilaxia grave, o plasma sai do vaso e as hemácias ficam: a hemoglobina sobe por concentração. Um estudo citado estima saída de até 35% do plasma em 10 minutos. Outras causas: desidratação, tabagismo, doença pulmonar crônica.',
      baixo: 'Não é da alergia. Depois de muitas picadas, pode ser hemólise pelo veneno: ver bilirrubina, DHL e cor da urina. Fora disso, pensar em anemia prévia ou sangramento, principalmente com hipotensão em quem usa anticoagulante ou AINE. Também cai após muito soro, por diluição.',
      falseia: 'Soro no mesmo braço da coleta dilui. Na gestação cai porque o plasma aumenta mais que as hemácias. Anemia prévia pode esconder a hemoconcentração: comparar com exame antigo.',
      critico: { abaixo: 6.3, acima: 20.2, fonte: F.critico },
      fonte: fontes(F.hemograma, F.extravasa, F.gestacao)
    },
    {
      id: 'hematocrito', nome: 'Hematócrito', unidade: '%', passo: 0.1,
      faixa: porSexo([40.4, 52.4], [36.8, 47.7]),
      alto: 'Hemoconcentração por vazamento de plasma. Junto com hipotensão, apoia que falta volume dentro do vaso. Valor isolado pouco alto, com boa perfusão, não indica soro.',
      baixo: 'Mesma leitura da hemoglobina baixa: anemia, sangramento ou diluição por soro. Choque com hematócrito caindo: procurar sangramento.',
      falseia: 'Normal no começo não afasta perda de plasma. Garrote demorado concentra; soro no mesmo braço e gestação diluem.',
      critico: { abaixo: 19, acima: 61, fonte: F.critico },
      fonte: fontes(F.hemograma, F.extravasa)
    },
    {
      id: 'leucocitos', nome: 'Leucócitos', unidade: '/mm³', passo: 100,
      faixa: porSexo([2800, 9700], [2600, 9900]),
      alto: 'Adrenalina, beta-2, corticoide e estresse soltam os neutrófilos que estavam grudados na parede do vaso. Sobe em horas, sem infecção. Pensar em infecção se houver febre, foco ou desvio. Com febre e lesão de pele por remédio, considerar farmacodermia grave.',
      baixo: 'Pode ser vírus ou efeito de remédio na medula. Na suspeita de farmacodermia, é sinal de comprometimento do sangue: ver neutrófilos absolutos.',
      falseia: 'Colher depois do corticoide ou da adrenalina. Gestação eleva um pouco, e o trabalho de parto eleva muito. O limite inferior desta pesquisa brasileira é mais baixo que o de muitos laudos.',
      critico: { abaixo: 1300, acima: 57000, fonte: F.critico },
      fonte: fontes(F.hemograma, F.leuco, F.gestacao)
    },
    {
      id: 'eosinofilos', nome: 'Eosinófilos absolutos', unidade: '/mm³', passo: 10,
      faixa: porSexo([0, 660], [0, 550]),
      alto: 'Comum em atopia, asma, reação a remédio e verminose de tecido. Não confirma anafilaxia. Com febre, linfonodo e lesão extensa após remédio, a partir de 700 já conta no RegiSCAR e a partir de 1.500 conta mais: pensar em DRESS e ver fígado e rim.',
      baixo: 'Zero ou perto disso não preocupa por si só. Costuma ser corticoide ou estresse agudo.',
      falseia: 'O corticoide faz o eosinófilo voltar para a medula em poucas horas e pode esconder a eosinofilia. No DRESS o pico costuma vir dias depois. Usar o número absoluto, não a porcentagem.',
      critico: { abaixo: null, acima: null, fonte: 'não confirmado' },
      fonte: fontes(F.eosPns, F.regiscar, F.dress2024, F.eosCort, F.leuco)
    },
    {
      id: 'plaquetas', nome: 'Plaquetas', unidade: '/mm³', passo: 1000,
      faixa: porSexo([143000, 315000], [145000, 337000]),
      alto: 'Em geral é reação a inflamação, sangramento ou falta de ferro. Não muda a conduta da alergia.',
      baixo: 'Pontos vermelhos que não somem à pressão, com plaqueta baixa, não são urticária: pensar em púrpura, dengue, sepse ou remédio. Em quem usa anticoagulante, aumenta o risco de sangrar.',
      falseia: 'O anticoagulante do tubo (EDTA) pode agrupar plaquetas e dar valor falsamente baixo: ver a lâmina e repetir em tubo de citrato.',
      critico: { abaixo: 25000, acima: 984000, fonte: F.critico },
      fonte: fontes(F.hemograma, F.pseudoPlaq)
    },
    {
      id: 'creatinina', nome: 'Creatinina', unidade: 'mg/dL', passo: 0.01,
      faixa: porSexo([0.69, 1.25], [0.53, 1.05]),
      alto: 'No choque, o rim recebe pouco sangue e filtra menos. AINE, IECA ou BRA e desidratação somam. Após remédio, com febre e lesão de pele, pode ser rim atingido pelo DRESS; um estudo usou acima de 1,5 vez o limite. Comparar com valor antigo.',
      baixo: 'Pouca massa muscular ou gestação. Não é problema.',
      falseia: 'Demora horas para subir: normal logo após o choque não afasta lesão. Na gestação o esperado é cerca de 0,5 a 0,7, então um valor normal para não gestante pode já ser alto. Idoso magro pode ter rim ruim com creatinina normal.',
      critico: { abaixo: null, acima: 7.2, fonte: F.critico },
      fonte: fontes(F.creatinina, F.dress2024, F.gestacao)
    },
    {
      id: 'ureia', nome: 'Ureia', unidade: 'mg/dL', passo: 1,
      faixa: fixa(10, 50),
      alto: 'Com pouco volume, o rim reabsorve mais ureia: ela sobe antes e mais que a creatinina. Sangramento digestivo também eleva. Na necrólise ou Stevens-Johnson, acima de 10 mmol/L (cerca de 60 mg/dL) soma ponto no SCORTEN.',
      baixo: 'Pouca proteína na dieta, gestação ou doença hepática avançada. Raramente muda a conduta.',
      falseia: 'Corticoide e dieta rica em proteína elevam. Conferir se o laudo traz ureia ou nitrogênio ureico (BUN): ureia é cerca de 2,14 vezes o BUN.',
      critico: { abaixo: null, acima: 214, fonte: F.critico },
      fonte: fontes(F.bioq, F.ssj, F.gestacao)
    },
    {
      id: 'sodio', nome: 'Sódio', unidade: 'mEq/L', passo: 1,
      faixa: fixa(136, 146),
      alto: 'Falta de água: perda pela pele descolada, pouca ingestão ou rebaixamento.',
      baixo: 'Vômito, diurético tiazídico ou soro pobre em sódio. Não é efeito típico da reação alérgica. Com confusão ou convulsão, tratar como causa possível do quadro.',
      falseia: 'Triglicerídeo ou proteína muito altos podem dar valor falsamente baixo em alguns aparelhos. Glicose alta puxa água para o vaso e dilui o sódio. Hemólise pode reduzir. Outro laboratório brasileiro usa 134 a 149.',
      critico: { abaixo: 121, acima: 159, fonte: F.critico },
      fonte: fontes(F.nbme, F.bioq, F.pseudoNa, F.hemolise)
    },
    {
      id: 'potassio', nome: 'Potássio', unidade: 'mEq/L', passo: 0.1,
      faixa: fixa(3.5, 5.0),
      alto: 'Depois de muitas picadas, considerar real até prova em contrário: músculo e hemácia rompidos soltam potássio. Nos outros casos, primeiro pensar em hemólise da amostra. Se for real: rim falhando no choque, IECA ou BRA, AINE, betabloqueador ou acidose. Fazer ECG: T apiculada, QRS largo.',
      baixo: 'Adrenalina e beta-2 empurram o potássio para dentro da célula. O total do corpo não caiu, e o valor tende a voltar quando o efeito passa. Vômito, diurético e corticoide somam perda real. Fazer ECG: T achatada, onda U, arritmia. Queda leve, sem sintoma e com ECG normal: repetir antes de repor com pressa.',
      falseia: 'Hemólise, garrote demorado, mão fechada com força e amostra parada elevam falsamente. Colher logo após adrenalina ou nebulização com beta-2 mostra queda passageira. Outro laboratório brasileiro usa 3,6 a 5,5.',
      critico: { abaixo: 2.8, acima: 6.1, fonte: fontes(F.critico, 'A AAFP 2015 indica tratamento urgente abaixo de 2,5 ou acima de 6,5, ou antes disso com sintoma, ECG alterado ou cardiopatia') },
      fonte: fontes(F.nbme, F.potassio, F.betaK, F.hemolise, F.bioq)
    },
    {
      id: 'glicemia', nome: 'Glicemia (sem jejum)', unidade: 'mg/dL', passo: 1,
      faixa: fixa(70, 140),
      alto: 'Adrenalina, beta-2, corticoide e o próprio estresse fazem o fígado soltar glicose. Alta leve após o tratamento é esperada. Muito alta, com vômito e respiração funda, pensar em cetoacidose. Na suspeita de Stevens-Johnson, acima de 14 mmol/L (cerca de 252 mg/dL) soma ponto no SCORTEN.',
      baixo: 'Explica suor, confusão e desmaio. Tratar já abaixo de 70. Procurar insulina, sulfonilureia, jejum longo, álcool ou doença hepática. O betabloqueador esconde o tremor e a taquicardia.',
      falseia: 'Em jejum, a referência é 70 a 100. Mão suja de açúcar eleva a capilar. No choque, a capilar pode errar por má perfusão do dedo: confirmar no sangue venoso. Tubo parado sem fluoreto consome glicose.',
      critico: { abaixo: 49, acima: 476, fonte: fontes(F.critico, 'Não esperar o valor crítico para tratar: abaixo de 70 já se corrige e abaixo de 54 é ação imediata (SBD 2023)') },
      fonte: fontes(F.nbme, F.sbd, F.ssj)
    },
    {
      id: 'ck', nome: 'CK (creatinoquinase)', unidade: 'U/L', passo: 1,
      faixa: porSexo([30, 250], [30, 190]),
      alto: 'Fibra muscular rompida solta CK. Depois de muitas picadas é a ação direta do veneno. Acima de 5 vezes o limite (cerca de 1.000 U/L) costuma definir rabdomiólise; acima de 15.000 o risco para o rim é maior, e desidratação ou sepse somam. Ver creatinina, potássio, urina e ECG. Outras causas: convulsão, trauma, exercício intenso, estatina, imobilização longa.',
      baixo: 'Pouca massa muscular. Sem significado no plantão.',
      falseia: 'Injeção IM, inclusive a adrenalina, e exercício recente podem elevar um pouco. Colhida cedo pode vir normal: repetir. Pessoas com muita massa muscular têm valor de base maior. A faixa varia muito entre laboratórios (outra referência usa 25 a 90 no homem e 10 a 70 na mulher): usar a do laudo.',
      critico: { abaixo: null, acima: 1000, fonte: F.critico },
      fonte: fontes(F.mcc, F.nbme, F.rabdo, F.abelhas)
    },
    {
      id: 'tgo', nome: 'TGO (AST)', unidade: 'U/L', passo: 1,
      faixa: porSexo([0, 38], [0, 32]),
      alto: 'Existe no fígado, no músculo, no coração e na hemácia. Subindo junto com TGP após remédio e febre, sugere fígado atingido pelo DRESS. Depois de choque, pode ser fígado que recebeu pouco sangue. Isolada, pensar em músculo ou hemólise.',
      baixo: 'Sem significado no plantão.',
      falseia: 'Hemólise eleva, porque a hemácia tem muita TGO. Exercício intenso e injeção IM também podem elevar.',
      critico: { abaixo: null, acima: 1000, fonte: F.critico },
      fonte: fontes(F.bioq, F.hemolise, F.dress2024)
    },
    {
      id: 'tgp', nome: 'TGP (ALT)', unidade: 'U/L', passo: 1,
      faixa: porSexo([0, 41], [0, 31]),
      alto: 'Mais própria do fígado. Após remédio, com febre e lesão de pele, procurar DRESS; um estudo contou fígado atingido acima de 1,5 vez o limite. Fora desse quadro: esteatose, hepatite viral, álcool, paracetamol. Pedir bilirrubina e INR se estiver muito alta ou houver icterícia.',
      baixo: 'Sem significado no plantão.',
      falseia: 'Doença hepática prévia: comparar com exame antigo. Urticária simples com TGP pouco alta é achado paralelo, não gravidade da alergia.',
      critico: { abaixo: null, acima: 1000, fonte: F.critico },
      fonte: fontes(F.bioq, F.dress2024)
    },
    {
      id: 'pcr', nome: 'PCR (proteína C reativa)', unidade: 'mg/L', passo: 1,
      faixa: fixa(0, 10),
      alto: 'O fígado produz quando há inflamação. Não separa alergia de infecção sozinha. Muito alta com febre: procurar infecção ou farmacodermia grave. Na urticária simples não muda nada.',
      baixo: 'Valor baixo é o esperado. Nas primeiras horas de uma infecção pode ainda não ter subido.',
      falseia: 'Conferir a unidade: 1 mg/dL é igual a 10 mg/L. Obesidade, tabagismo, idade e gestação elevam. AINE, estatina e tocilizumabe reduzem.',
      critico: { abaixo: null, acima: null, fonte: 'não confirmado' },
      fonte: fontes(F.mcc, F.pcr)
    },
    {
      id: 'troponina', nome: 'Troponina', unidade: 'conforme o laudo', passo: 0.001,
      // Sem faixa fixa: depende do kit. min e max nulos = "comparar com o laudo", nunca "normal".
      faixa: fixa(null, null),
      alto: 'Acima do percentil 99 do kit mostra lesão do músculo do coração. Na reação alérgica: Kounis, choque prolongado, arritmia ou, raramente, efeito da adrenalina. Dor torácica ou ECG alterado junto: conduzir como síndrome coronariana. Sem isso, repetir e ver se sobe.',
      baixo: 'Abaixo do limite não afasta: pode ser cedo demais, e o Kounis por espasmo pode não elevar.',
      falseia: 'Doença renal, insuficiência cardíaca e miocardite mantêm valor alto: a subida entre duas coletas pesa mais que um número só. Não comparar kits diferentes, nem ng/mL com ng/L (1 ng/mL = 1.000 ng/L).',
      critico: { abaixo: null, acima: null, fonte: 'não confirmado: depende do kit. Qualquer valor acima do percentil 99 já pede avaliação' },
      fonte: fontes(F.pcdtSca, F.dorSbc, F.kounis2020)
    }
  ];

  RR.exames['reacao-alergica'] = { pedir: pedir, interpretar: interpretar };
})();
