window.RR = window.RR || {}; RR.queixas = RR.queixas || {};

/* Febre no adulto: outros diagnósticos possíveis. Sem dose. A pista só acende com dado preenchido.
   Escrito por raciocínio clínico, sem fonte aberta: a conferir. */
(function () {
  'use strict';
  var Q = RR.queixas['febre'];
  if (!Q) { return; }
  function parte(c, k) { return (c && c[k]) || {}; }
  function sim(c, id) { return parte(c, 'r')[id] === 'sim'; }
  function nao(c, id) { return parte(c, 'r')[id] === 'nao'; }
  function op(c, id, v) { return parte(c, 'r')[id] === v; }
  function tem(c, id) { return parte(c, 'c')[id] === true; }
  function alt(c, id) { return parte(c, 'e')[id] === 'alterado'; }
  function nor(c, id) { return parte(c, 'e')[id] === 'normal'; }
  function num(v) { return typeof v === 'number' && isFinite(v) ? v : null; }
  function acima(c, k, n) { var v = num(parte(c, 'sv')[k]); return v !== null && v > n; }
  function anos(c, n) { var i = num(parte(c, 'pac').idade); return i !== null && i >= n; }
  function menos(c, n) { var i = num(parte(c, 'pac').idade); return i !== null && i < n; }
  function mulher(c) { return parte(c, 'pac').sexo === 'F'; }
  function homem(c) { return parte(c, 'pac').sexo === 'M'; }
  function gestante(c) { return mulher(c) && (parte(c, 'pac').gestante === true || parte(c, 'r').teste_gravidez === 'positivo'); }
  function puerpera(c) { return mulher(c) && (tem(c, 'puerperio') || sim(c, 'parto_6sem')); }
  function longa(c) { return op(c, 'inicio', 'mais_21_dias'); }
  function arrasta(c) { return longa(c) || op(c, 'inicio', 'de_8_a_20_dias'); }
  function amarelo(c) { return sim(c, 'ictericia_urina') || alt(c, 'ictericia'); }
  function mancha(c) { return sim(c, 'exantema') || alt(c, 'exantema_exame') || alt(c, 'exantema_palmas'); }
  function defesa(c) { return tem(c, 'hiv') || tem(c, 'imunossupressao') || tem(c, 'corticoide_cronico') || tem(c, 'cancer_ativo') || tem(c, 'quimio_recente'); }
  function confuso(c) { return (sim(c, 'confusao') || alt(c, 'consciencia')) && !sim(c, 'glasgow_habitual'); }
  function d(id, nome, gravidade, pista, porque, confirma, conduta, quando) {
    var x = { id: id, nome: nome, gravidade: gravidade, pista: pista, porque: porque, confirma: confirma, conduta: conduta };
    if (quando) { x.quando = quando; }
    return x;
  }

  Q.outros = [
    { sistema: 'Bactérias: focos que se escondem', itens: [
      d('tuberculose', 'Tuberculose pulmonar ou disseminada', 'moderada', 'Tosse de 3 semanas, suor à noite, emagrecimento ou contato com doente.', 'O bacilo cresce devagar e mantém febre baixa, mais à tarde.', 'Teste rápido molecular no escarro e radiografia.', 'Máscara, escarro e notificação. Internar se abatido, com falta de ar ou sangue na tosse.',
        function (c) { return sim(c, 'tosse') && (arrasta(c) || tem(c, 'hiv')); }),
      d('artrite_septica', 'Artrite séptica', 'grave', 'Uma junta quente e inchada, que ele não deixa mexer.', 'O pus digere a cartilagem em poucos dias.', 'Punção da junta com contagem e cultura.', 'Puncionar antes do antibiótico, se estável. Ortopedia hoje.',
        function (c) { return sim(c, 'uma_junta'); }),
      d('osteomielite_espondilodiscite', 'Osteomielite ou infecção da coluna', 'grave', 'Dor num ponto do osso ou das costas que não alivia deitado, com febre arrastada.', 'A bactéria chega pelo sangue e se aloja no disco ou no osso.', 'Ressonância, só na referência. VHS e PCR ajudam.', 'Fraqueza nas pernas ou urina presa: transferir já. Sem isso, hemocultura e imagem.',
        function (c) { return arrasta(c) && (sim(c, 'dor_lombar') || tem(c, 'droga_injetavel') || tem(c, 'dialise')); }),
      d('abscesso_epidural', 'Abscesso epidural espinhal', 'grave', 'Febre, dor forte nas costas e perna fraca. Diabético, droga na veia ou punção recente.', 'O pus aperta a medula, que morre em horas.', 'Ressonância de toda a coluna.', 'Transferir para neurocirurgia agora.',
        function (c) { return sim(c, 'dor_lombar') && (tem(c, 'droga_injetavel') || tem(c, 'diabetes') || tem(c, 'dialise')) && !sim(c, 'disuria'); }),
      d('abscesso_hepatico', 'Abscesso do fígado', 'grave', 'Febre com calafrio, dor à direita e fígado dolorido, sem Murphy claro.', 'Bactéria da bile ou do intestino, ou ameba, forma uma loja de pus.', 'Ultrassom ou tomografia.', 'Hemocultura, antibiótico e drenagem na referência.',
        function (c) { return alt(c, 'figado') && (sim(c, 'calafrio_forte') || arrasta(c)); }),
      d('abscesso_perirrenal', 'Abscesso renal ou perirrenal', 'grave', 'Pielonefrite que não melhora em 72 horas de antibiótico.', 'O pus fechado não recebe antibiótico.', 'Ultrassom ou tomografia.', 'Internar e chamar urologia.',
        function (c) { return alt(c, 'giordano') && sim(c, 'antibiotico_recente'); }),
      d('abscesso_cerebral', 'Abscesso cerebral', 'grave', 'Febre, dor de cabeça e fraqueza ou convulsão. Dente, ouvido ou sinusite antes.', 'O pus ocupa espaço no crânio.', 'Tomografia com contraste.', 'Abra o capítulo de cefaleia. Sem punção lombar antes da imagem.',
        function (c) { return sim(c, 'cefaleia') && confuso(c) && arrasta(c); }),
      d('encefalite_herpetica', 'Encefalite herpética', 'grave', 'Febre com comportamento estranho, fala trocada ou convulsão.', 'O vírus destrói o lobo temporal.', 'Liquor com PCR e ressonância.', 'Aciclovir cedo, no capítulo de cefaleia, e transferência.', confuso),
      d('empiema', 'Derrame infectado ou empiema', 'grave', 'Pneumonia que não melhora, com base do pulmão muda.', 'O líquido vira pus e forma parede.', 'Radiografia, ultrassom e punção.', 'Antibiótico na veia e dreno. Transferir.',
        function (c) { return alt(c, 'ausculta_pulmonar') && (sim(c, 'antibiotico_recente') || arrasta(c)); }),
      d('abscesso_pulmonar', 'Abscesso pulmonar', 'moderada', 'Escarro com cheiro podre, dente ruim, álcool ou aspiração.', 'O material aspirado apodrece o pulmão numa cavidade.', 'Radiografia com nível de líquido.', 'Internar para antibiótico prolongado. Afastar tuberculose.',
        function (c) { return sim(c, 'tosse') && arrasta(c) && sim(c, 'figado_doente'); }),
      d('sinusite', 'Rinossinusite bacteriana', 'leve', 'Nariz com secreção há mais de 10 dias, ou piora depois de melhorar.', 'A secreção presa vira meio de cultura.', 'Clínico. Radiografia não ajuda.', 'Capítulo de cefaleia. Olho inchado ou confusão: transferir.',
        function (c) { return sim(c, 'coriza') && op(c, 'inicio', 'de_8_a_20_dias'); }),
      d('otite_mastoidite', 'Otite média ou mastoidite', 'moderada', 'Dor de ouvido. Orelha empurrada para a frente e dor atrás dela.', 'O pus do ouvido passa para o osso ao lado.', 'Otoscopia. Tomografia na mastoidite.', 'Otite: tratar em casa. Mastoidite: internar.'),
      d('abscesso_dentario', 'Infecção dentária e angina de Ludwig', 'grave', 'Dente ruim, assoalho da boca duro e língua levantada.', 'O pus desce pelo pescoço e fecha a via aérea.', 'Exame. Tomografia se a via aérea permite.', 'Inchaço embaixo da língua: via aérea e cirurgia agora. Dente simples: dentista.',
        function (c) { return sim(c, 'trismo_babando'); }),
      d('epiglotite', 'Epiglotite do adulto', 'grave', 'Dor de garganta muito forte com garganta quase normal, voz abafada e baba.', 'A epiglote incha e tampa a traqueia.', 'Visão direta por quem sabe entubar.', 'Sentado, sem abaixador. Equipe de via aérea e transferência.',
        function (c) { return sim(c, 'trismo_babando') && nor(c, 'orofaringe'); }),
      d('lemierre', 'Síndrome de Lemierre', 'grave', 'Jovem que melhora da garganta e volta com calafrio, pescoço dolorido e falta de ar.', 'A veia jugular infecta, e pedaços vão para o pulmão.', 'Ultrassom do pescoço e tomografia.', 'Antibiótico na veia e internação.',
        function (c) { return sim(c, 'dor_garganta') && sim(c, 'falta_ar') && menos(c, 40); }),
      d('prostatite', 'Prostatite aguda', 'moderada', 'Homem com febre, ardor, jato fraco e dor no períneo.', 'A próstata infectada incha e fecha a uretra.', 'Urina e toque suave, sem massagem.', 'Urina presa ou abatido: internar. Leve: antibiótico mais longo que o da pielonefrite.',
        function (c) { return homem(c) && sim(c, 'disuria') && !alt(c, 'giordano'); }),
      d('orquiepididimite', 'Orquiepididimite', 'moderada', 'Testículo inchado e quente, com febre e ardor.', 'A bactéria desce pelo canal do esperma. Caxumba também faz isso.', 'Ultrassom com Doppler separa de torção.', 'Dor súbita no jovem: torção até afastar. Resto: antibiótico em casa.',
        function (c) { return homem(c) && sim(c, 'disuria'); }),
      d('fournier', 'Gangrena de Fournier', 'grave', 'Diabético com dor no períneo ou na bolsa, roxo ou estalido.', 'A infecção corre pela fáscia do períneo em horas.', 'Exame. Não esperar imagem.', 'Antibiótico largo e cirurgia agora.',
        function (c) { return tem(c, 'diabetes') && sim(c, 'dor_despropor'); }),
      d('abscesso_perianal', 'Abscesso perianal', 'moderada', 'Dor para sentar e evacuar. Ele não conta: pergunte e olhe.', 'Uma glândula do ânus entope e enche de pus.', 'Exame.', 'Drenagem. Diabético, defesa baixa ou febre alta: hospital.'),
      d('escara_infectada', 'Escara infectada', 'moderada', 'Acamado com febre sem foco. Vire e olhe sacro e calcanhar.', 'A pele morta abre caminho até o osso.', 'Exame. Osso exposto sugere osteomielite.', 'Limpeza, antibiótico se há sepse ou celulite, e avaliar cirurgia.',
        function (c) { return anos(c, 70) && (alt(c, 'pele_membros') || confuso(c)); }),
      d('peritonite_espontanea', 'Peritonite bacteriana espontânea', 'grave', 'Cirrose com barriga d\'água, febre ou confusão. A dor pode ser pouca.', 'A bactéria do intestino atravessa e infecta o líquido.', 'Punção do líquido com contagem de células.', 'Puncionar e iniciar antibiótico na veia. Internar.',
        function (c) { return tem(c, 'hepatopatia') && (sim(c, 'dor_abdominal') || confuso(c) || alt(c, 'us_liquido')); }),
      d('diverticulite', 'Diverticulite', 'moderada', 'Dor à esquerda, embaixo, depois dos 40, com febre.', 'Uma bolsinha do cólon entope e fura.', 'Tomografia.', 'Capítulo de dor abdominal.',
        function (c) { return alt(c, 'abdome') && anos(c, 40); }),
      d('colite_infecciosa', 'Diarreia bacteriana ou disenteria', 'moderada', 'Febre com sangue ou muco nas fezes.', 'A bactéria invade a parede do intestino.', 'Clínico. Coprocultura se grave.', 'Hidratar. Antibiótico só na disenteria com mau estado.',
        function (c) { return sim(c, 'diarreia') && (sim(c, 'dor_abdominal') || sim(c, 'sangramento')); }),
      d('colite_difficile', 'Colite por Clostridioides difficile', 'moderada', 'Diarreia depois de antibiótico ou internação.', 'O antibiótico mata a flora, e a bactéria da toxina toma o lugar.', 'Toxina nas fezes, na referência.', 'Suspender o antibiótico, se possível. Barriga distendida: transferir.',
        function (c) { return sim(c, 'diarreia') && sim(c, 'antibiotico_recente'); }),
      d('choque_toxico', 'Síndrome do choque tóxico', 'grave', 'Vermelhidão de queimadura de sol, pressão baixa e vômito. Absorvente interno ou ferida.', 'A toxina ativa a defesa toda de uma vez.', 'Clínico, com exames de rim, fígado e plaquetas.', 'Tirar o absorvente, volume, antibiótico com clindamicina e terapia intensiva.',
        function (c) { return mancha(c) && alt(c, 'perfusao'); }),
      d('mediastinite_pos', 'Infecção de ferida cirúrgica', 'moderada', 'Operou nas últimas semanas: dor, secreção ou abertura do corte.', 'O corte é porta aberta, e o fundo pode ter pus.', 'Exame. Imagem se profunda.', 'Falar com o cirurgião. Antibiótico sozinho não resolve pus.')
    ] },
    { sistema: 'Bactérias menos comuns e de exposição', itens: [
      d('febre_tifoide', 'Febre tifoide', 'moderada', 'Febre que sobe em degraus por mais de uma semana, dor abdominal e pulso lento.', 'A salmonela mora dentro da célula de defesa e circula aos poucos.', 'Hemocultura na primeira semana.', 'Notificar. Sangramento ou barriga dura: perfuração. Internar se abatido.',
        function (c) { return arrasta(c) && (sim(c, 'dor_abdominal') || sim(c, 'viagem_malaria') || sim(c, 'diarreia')); }),
      d('brucelose', 'Brucelose', 'moderada', 'Lida com gado, parto de vaca ou queijo cru. Febre que ondula, suor e dor nas costas.', 'A bactéria se esconde na célula de defesa e no osso.', 'Sorologia e hemocultura prolongada.', 'Notificar e encaminhar para infectologia. Tratamento longo.',
        function (c) { return arrasta(c) && (sim(c, 'dor_articular') || sim(c, 'dor_lombar')); }),
      d('febre_q', 'Febre Q', 'moderada', 'Contato com ovelha, cabra ou gado, com pneumonia ou hepatite sem causa.', 'A bactéria do pó da placenta do animal entra pelo pulmão.', 'Sorologia, na referência.', 'Lembrar em válvula doente e na gestante. Infectologia.',
        function (c) { return arrasta(c) && tem(c, 'protese_valvar'); }),
      d('arranhadura_gato', 'Doença da arranhadura do gato', 'leve', 'Filhote de gato, arranhão e íngua dolorida do mesmo lado.', 'A bartonela sobe até o gânglio.', 'Clínico. Sorologia se durar.', 'Costuma passar sozinha. Pus na íngua: avaliar.',
        function (c) { return alt(c, 'linfonodos') && arrasta(c); }),
      d('mordedura_infectada', 'Mordida infectada', 'moderada', 'Mordida de cão, gato ou gente que ficou vermelha em 1 dia.', 'O dente injeta bactéria fundo, sobretudo o do gato.', 'Clínico. Radiografia se perto de junta.', 'Lavar, antibiótico próprio, tétano e raiva. Mão inchada: ortopedia.',
        function (c) { return sim(c, 'pele_vermelha'); }),
      d('sifilis_secundaria', 'Sífilis secundária', 'moderada', 'Manchas que pegam palma e planta, sem coceira, e ínguas pelo corpo.', 'O treponema se espalha semanas depois da ferida que passou despercebida.', 'Teste rápido e VDRL.', 'Benzatina e notificação. Testar HIV e parceiros. Gestante: urgente.',
        function (c) { return alt(c, 'exantema_palmas') || (mancha(c) && alt(c, 'linfonodos')); }),
      d('gonococo_disseminado', 'Infecção gonocócica disseminada', 'moderada', 'Jovem com pústulas nas mãos, dor que pula de junta e tendão inflamado.', 'O gonococo cai no sangue e para nas juntas.', 'Teste em urina, garganta e reto. Hemocultura.', 'Internar para antibiótico na veia. Tratar parceiros.',
        function (c) { return menos(c, 45) && sim(c, 'dor_articular') && mancha(c); }),
      d('legionela', 'Pneumonia por legionela ou outro atípico', 'moderada', 'Pneumonia com diarreia, confusão, sódio baixo e pulso lento.', 'A bactéria da água vive dentro da célula do pulmão.', 'Antígeno na urina, na referência.', 'Precisa de macrolídeo ou quinolona. Internar se grave.',
        function (c) { return alt(c, 'ausculta_pulmonar') && sim(c, 'diarreia'); }),
      d('psitacose', 'Psitacose', 'moderada', 'Papagaio, pombo ou criação de aves, com tosse seca e dor de cabeça forte.', 'A bactéria da ave é inalada no pó das fezes.', 'Sorologia, na referência.', 'Responde a doxiciclina. Combinar com a vigilância.',
        function (c) { return sim(c, 'galpao_rato_silvestre') && alt(c, 'ausculta_pulmonar'); }),
      d('difteria', 'Difteria', 'grave', 'Placa cinza que sangra ao tocar, pescoço grosso e vacina atrasada.', 'A toxina mata a mucosa e depois atinge o coração.', 'Cultura da garganta.', 'Isolar, notificar já, soro antidiftérico e hospital.',
        function (c) { return alt(c, 'orofaringe') && sim(c, 'trismo_babando'); }),
      d('tetano', 'Tétano', 'grave', 'Boca que não abre, músculo duro e espasmo, com ferida e vacina atrasada.', 'A toxina corta o freio do músculo.', 'Clínico.', 'Quarto calmo, soro antitetânico, limpeza da ferida e terapia intensiva.',
        function (c) { return sim(c, 'trismo_babando') && nao(c, 'dor_garganta'); }),
      d('febre_reumatica', 'Febre reumática', 'moderada', 'Dor que pula de junta semanas depois da garganta, com sopro.', 'A defesa contra o estreptococo ataca o coração e a junta.', 'Critérios de Jones, ASLO e ecocardiograma.', 'Encaminhar para internação ou cardiologia. Tratar o estreptococo.',
        function (c) { return menos(c, 40) && sim(c, 'dor_articular') && alt(c, 'ausculta_cardiaca'); }),
      d('listeriose', 'Listeriose', 'grave', 'Gestante, idoso ou defesa baixa com febre e diarreia leve.', 'A bactéria do alimento frio passa para o sangue, a meninge e a placenta.', 'Hemocultura.', 'Gestante com febre sem foco: falar hoje com a obstetrícia.', gestante)
    ] },
    { sistema: 'Vírus', itens: [
      d('mononucleose', 'Mononucleose (vírus Epstein-Barr)', 'leve', 'Jovem com garganta com pus, íngua atrás do pescoço, cansaço e baço grande.', 'O vírus ativa os linfócitos do corpo todo.', 'Hemograma com linfócitos atípicos e sorologia.', 'Casa, sem amoxicilina e sem esporte de contato por semanas.',
        function (c) { return menos(c, 35) && sim(c, 'dor_garganta') && alt(c, 'linfonodos'); }),
      d('citomegalovirus', 'Citomegalovirose', 'moderada', 'Febre de semanas com fígado alterado e garganta limpa. Transplantado pesa mais.', 'O vírus fica dormindo e acorda quando a defesa cai.', 'Sorologia ou PCR.', 'Defesa baixa: falar com a equipe do transplante hoje.',
        function (c) { return arrasta(c) && tem(c, 'imunossupressao'); }),
      d('hiv_agudo', 'Infecção aguda pelo HIV', 'moderada', 'Febre, manchas, garganta e ínguas 2 a 4 semanas depois de sexo sem preservativo.', 'O vírus se multiplica antes de haver anticorpo.', 'Teste rápido pode ser negativo. Pedir carga viral.', 'Conversar a sós, testar, repetir e encaminhar cedo.',
        function (c) { return alt(c, 'linfonodos') && (mancha(c) || sim(c, 'dor_garganta')); }),
      d('zika', 'Zika', 'leve', 'Mancha que coça, olho vermelho e febre baixa ou ausente.', 'O vírus é parente da dengue, com menos vazamento.', 'PCR nos primeiros dias, na referência.', 'Conduzir como dengue. Gestante: notificar e pré-natal com atenção.',
        function (c) { return mancha(c) && nao(c, 'cefaleia'); }),
      d('oropouche', 'Febre do Oropouche', 'leve', 'Parece dengue, com dor de cabeça forte, e pode voltar depois de uns dias.', 'Transmitida pelo maruim, em área úmida e de bananal.', 'PCR, pela vigilância.', 'Conduzir como dengue e notificar. Gestante: falar com a obstetrícia.',
        function (c) { return sim(c, 'cefaleia') && sim(c, 'corpo_dolorido') && (op(c, 'inicio', 'ate_2_dias') || op(c, 'inicio', 'de_3_a_7_dias')); }),
      d('sarampo', 'Sarampo', 'moderada', 'Tosse, coriza, olho vermelho e mancha que começa no rosto. Sem vacina ou viagem.', 'O vírus inflama a via aérea antes da pele.', 'Sorologia e PCR, pela vigilância.', 'Máscara e quarto separado já. Notificar por telefone. Falta de ar: internar.',
        function (c) { return mancha(c) && sim(c, 'tosse') && sim(c, 'coriza'); }),
      d('rubeola_parvovirus', 'Rubéola ou parvovírus', 'leve', 'Mancha leve, dor em juntas das mãos, em mulher jovem.', 'O anticorpo contra o vírus para nas juntas.', 'Sorologia.', 'Gestante com mancha: testar e falar com a obstetrícia. Falciforme: anemia grave.',
        function (c) { return mancha(c) && sim(c, 'dor_articular') && mulher(c); }),
      d('varicela_zoster', 'Varicela ou herpes zóster', 'moderada', 'Bolhas em várias idades pelo corpo, ou faixa de bolhas de um lado.', 'O vírus novo se espalha; o antigo desce por um nervo.', 'Clínico.', 'Antiviral cedo no adulto. Falta de ar, olho, gestação ou defesa baixa: hospital.'),
      d('mpox', 'Mpox', 'moderada', 'Lesões doloridas com umbigo no centro, na região genital ou no rosto, e ínguas.', 'Passa por contato de pele, muitas vezes sexual.', 'PCR da lesão, pela vigilância.', 'Isolar, cobrir as lesões e notificar. Defesa baixa: internar.',
        function (c) { return mancha(c) && alt(c, 'linfonodos'); }),
      d('hepatite_viral', 'Hepatite viral aguda', 'moderada', 'Enjoo, cansaço e urina escura. A febre costuma passar quando o olho amarela.', 'A defesa ataca a célula do fígado infectada.', 'TGO, TGP, bilirrubina, INR e sorologias.', 'Confusão ou INR alto: transferir. Resto: casa, sem álcool e sem paracetamol. Notificar.', amarelo),
      d('gastroenterite', 'Gastroenterite viral', 'leve', 'Vômito e diarreia aguada, com outros da casa iguais.', 'O vírus tira a capacidade do intestino de absorver água.', 'Clínico.', 'Soro por boca. Capítulo de dor abdominal, se dói.',
        function (c) { return sim(c, 'diarreia') && sim(c, 'vomito'); }),
      d('meningite_viral', 'Meningite viral', 'moderada', 'Dor de cabeça e nuca dura, com paciente alerta.', 'O vírus inflama a meninge sem destruir.', 'Liquor.', 'Sem liquor não se separa da bacteriana: trate como bacteriana e transfira.',
        function (c) { return alt(c, 'rigidez_nuca') && nor(c, 'consciencia'); }),
      d('miocardite_pericardite', 'Miocardite ou pericardite', 'grave', 'Vírus recente com dor no peito, cansaço ou pulso alto demais para a febre.', 'O vírus inflama o músculo do coração, que perde força.', 'ECG, troponina e ecocardiograma.', 'ECG hoje. Soro com cuidado. Capítulo de dor torácica.',
        function (c) { return sim(c, 'falta_ar') && acima(c, 'fc', 110) && nor(c, 'ausculta_pulmonar'); }),
      d('caxumba', 'Caxumba', 'leve', 'Inchaço na frente da orelha, com dor ao mastigar.', 'O vírus inflama a parótida. No homem, também o testículo.', 'Clínico.', 'Casa, com afastamento. Dor de cabeça forte ou testículo inchado: reavaliar.'),
      d('raiva', 'Raiva', 'grave', 'Mordida de morcego ou animal estranho, formigamento no local e medo de água.', 'O vírus sobe pelo nervo até o cérebro.', 'Referência e vigilância.', 'Exposição sem sintoma: vacina e soro já. Com sintoma: isolar e transferir.', confuso),
      d('febre_nilo', 'Febre do Nilo e outras encefalites por mosquito', 'grave', 'Febre com confusão ou fraqueza mole. Cavalo doente na região.', 'O vírus da ave chega pelo mosquito e ataca o neurônio.', 'Liquor e sorologia, pela vigilância.', 'Tratar como encefalite, notificar já e transferir.', confuso)
    ] },
    { sistema: 'Fungos e parasitas', itens: [
      d('pneumocistose', 'Pneumocistose', 'grave', 'HIV sem tratamento, tosse seca há semanas e saturação que cai ao andar. Ausculta quase normal.', 'O fungo enche o alvéolo quando faltam linfócitos.', 'Radiografia, DHL e gasometria. Tomografia na referência.', 'Saturação andando. Internar para tratar.',
        function (c) { return (tem(c, 'hiv') || tem(c, 'imunossupressao') || tem(c, 'corticoide_cronico')) && (sim(c, 'falta_ar') || sim(c, 'tosse')); }),
      d('criptococose', 'Criptococose', 'grave', 'Dor de cabeça de semanas em HIV ou transplantado, com pouca febre.', 'O fungo do pombo vai do pulmão à meninge.', 'Antígeno criptocócico e liquor.', 'Capítulo de cefaleia. Transferir.',
        function (c) { return tem(c, 'hiv') && sim(c, 'cefaleia'); }),
      d('histoplasmose', 'Histoplasmose', 'moderada', 'Caverna, galinheiro ou forro com morcego, com tosse e febre longa.', 'O fungo do solo com fezes de ave é inalado.', 'Antígeno, cultura ou sorologia, na referência.', 'HIV com febre e plaquetas baixas: internar.',
        function (c) { return sim(c, 'galpao_rato_silvestre') && (arrasta(c) || defesa(c)); }),
      d('paracoccidioidomicose', 'Paracoccidioidomicose', 'moderada', 'Homem do campo, tosse longa, ferida na boca e emagrecimento.', 'O fungo da terra entra pelo pulmão e reaparece anos depois.', 'Raspado, escarro ou biópsia.', 'Parece tuberculose: investigar as duas. Encaminhar.',
        function (c) { return homem(c) && longa(c) && sim(c, 'tosse'); }),
      d('toxoplasmose', 'Toxoplasmose', 'moderada', 'Íngua no pescoço por semanas, com febre baixa. Carne crua ou gato.', 'O parasita vai para o gânglio. Na defesa baixa, para o cérebro.', 'Sorologia.', 'Saudável: passa sozinha. Gestante, visão ruim ou HIV: tratar e encaminhar.',
        function (c) { return alt(c, 'linfonodos') && arrasta(c); }),
      d('leishmaniose_visceral', 'Leishmaniose visceral', 'grave', 'Febre de semanas, baço enorme, magreza e sangue com tudo baixo.', 'O parasita ocupa baço e medula.', 'Teste rápido ou exame de medula.', 'Notificar e internar. Perguntar de cão doente e de onde morou.',
        function (c) { return longa(c) && alt(c, 'figado'); }),
      d('chagas_agudo', 'Doença de Chagas aguda', 'grave', 'Açaí ou caldo de cana fresco, inchaço no rosto e febre longa.', 'O parasita do barbeiro triturado no alimento inflama o coração.', 'Parasita no sangue, com vigilância.', 'ECG, notificar já e internar.',
        function (c) { return arrasta(c) && sim(c, 'viagem_malaria'); }),
      d('esquistossomose_aguda', 'Esquistossomose aguda', 'moderada', 'Banho de rio ou lagoa semanas antes, tosse, diarreia e eosinófilos altos.', 'A defesa reage aos ovos do verme.', 'Hemograma, fezes e sorologia.', 'Encaminhar. Perguntar de viagem a Minas e Nordeste.',
        function (c) { return arrasta(c) && sim(c, 'diarreia'); }),
      d('babesiose', 'Babesiose', 'moderada', 'Carrapato, anemia e icterícia, sobretudo sem baço. Muito rara no Brasil.', 'O parasita rompe os glóbulos vermelhos, como a malária.', 'Lâmina de sangue.', 'Sem baço: antibiótico e internação já.',
        function (c) { return tem(c, 'esplenectomia') && sim(c, 'carrapato_mata'); })
    ] },
    { sistema: 'Coágulo e circulação', itens: [
      d('embolia_pulmonar', 'Embolia pulmonar', 'grave', 'Febre baixa, falta de ar e ausculta limpa. Repouso, câncer, hormônio ou cirurgia.', 'O pulmão sem sangue inflama e dá febre.', 'Angiotomografia, na referência.', 'Capítulo de dispneia.',
        function (c) { return sim(c, 'falta_ar') && nor(c, 'ausculta_pulmonar') && nao(c, 'coriza'); }),
      d('trombose_venosa', 'Trombose venosa profunda', 'moderada', 'Uma perna inchada, dura e dolorida, sem borda vermelha nítida.', 'O coágulo inflama a parede da veia.', 'Ultrassom com compressão.', 'Compressão no ultrassom hoje. Não chamar de erisipela sem olhar.',
        function (c) { return alt(c, 'panturrilha_exame') && nao(c, 'enchente_rato'); }),
      d('trombose_ovariana', 'Trombose da veia ovariana ou pélvica séptica', 'grave', 'Pós-parto com febre que segue apesar do antibiótico certo.', 'A veia da pelve entope e infecta.', 'Tomografia, na referência.', 'Internar com obstetrícia.',
        function (c) { return puerpera(c) && sim(c, 'antibiotico_recente'); }),
      d('flebite', 'Flebite de acesso', 'leve', 'Cordão vermelho e dolorido onde esteve a veia. Internação recente.', 'O plástico e o remédio irritam a veia.', 'Exame.', 'Tirar o acesso e compressa. Pus ou calafrio: hemocultura e hospital.',
        function (c) { return tem(c, 'cateter') || tem(c, 'droga_injetavel'); }),
      d('infarto_avc_febre', 'Febre por infarto, AVC ou sangramento no cérebro', 'grave', 'Déficit, dor no peito ou confusão que vieram antes da febre.', 'O tecido que morre inflama. Aspirar também causa febre.', 'ECG, troponina ou tomografia.', 'Seguir o capítulo da queixa principal.',
        function (c) { return anos(c, 60) && confuso(c); }),
      d('hematoma_reabsorcao', 'Hematoma em reabsorção', 'leve', 'Roxo grande ou queda recente, com febre baixa e bom estado.', 'O sangue parado inflama ao ser limpo.', 'Exame e ultrassom.', 'Observar. Piora da dor ou calor: pode ter infectado.',
        function (c) { return tem(c, 'anticoagulante'); })
    ] },
    { sistema: 'Reumatológicos e inflamatórios', itens: [
      d('lupus', 'Lúpus em atividade', 'moderada', 'Mulher jovem com juntas doloridas, mancha no rosto, aftas e queda de cabelo.', 'O anticorpo contra o próprio corpo inflama vários órgãos.', 'Hemograma, urina, creatinina e FAN.', 'Urina alterada, plaqueta baixa ou confusão: internar. Afastar infecção antes.',
        function (c) { return mulher(c) && menos(c, 50) && arrasta(c) && sim(c, 'dor_articular'); }),
      d('still_adulto', 'Doença de Still do adulto', 'moderada', 'Febre alta todo fim de tarde, mancha cor de salmão que some e dor de garganta.', 'A defesa inata dispara sem infecção.', 'Ferritina muito alta, depois de afastar o resto.', 'Encaminhar para reumatologia. Muito abatido: internar.',
        function (c) { return arrasta(c) && sim(c, 'dor_articular') && (mancha(c) || sim(c, 'dor_garganta')); }),
      d('arterite_temporal', 'Arterite de células gigantes', 'grave', 'Depois dos 50, febre baixa, dor de cabeça nova e mandíbula que cansa.', 'A artéria inflama e fecha. Pode cegar.', 'VHS, PCR e biópsia.', 'Capítulo de cefaleia. Corticoide hoje se há suspeita.',
        function (c) { return anos(c, 50) && sim(c, 'cefaleia') && arrasta(c); }),
      d('vasculite_sistemica', 'Vasculite sistêmica', 'grave', 'Febre de semanas com púrpura, sangue na urina, tosse com sangue ou nervo dormente.', 'O vaso inflamado fecha ou rompe em vários órgãos.', 'Creatinina, urina e ANCA.', 'Rim ou pulmão envolvido: transferir.',
        function (c) { return arrasta(c) && alt(c, 'petequias'); }),
      d('gota', 'Gota ou pseudogota', 'leve', 'Dedão ou joelho muito dolorido de um dia para o outro, já teve antes.', 'O cristal na junta provoca inflamação e até febre.', 'Líquido da junta com cristal.', 'Na primeira vez ou na dúvida, puncionar: pus imita.',
        function (c) { return sim(c, 'uma_junta') && anos(c, 40); }),
      d('artrite_reativa', 'Artrite reativa ou reumatoide no começo', 'leve', 'Juntas inchadas semanas depois de diarreia ou infecção urinária.', 'A defesa ativada pela infecção ataca a junta.', 'Exclusão e exames de sangue.', 'Analgésico e reumatologia. Uma junta só: afastar pus.',
        function (c) { return arrasta(c) && alt(c, 'articulacoes'); }),
      d('sarcoidose', 'Sarcoidose', 'leve', 'Caroços vermelhos nas canelas, tornozelo inchado e gânglio no tórax.', 'A defesa forma granulomas sem germe.', 'Radiografia de tórax.', 'Encaminhar. Afastar tuberculose antes de corticoide.',
        function (c) { return longa(c) && alt(c, 'linfonodos'); }),
      d('doenca_inflamatoria_intestinal', 'Doença inflamatória intestinal', 'moderada', 'Diarreia com sangue por semanas, emagrecimento e febre baixa.', 'A parede do intestino vive inflamada.', 'Calprotectina e colonoscopia.', 'Barriga distendida e febre alta: megacólon, transferir.',
        function (c) { return arrasta(c) && sim(c, 'diarreia'); }),
      d('tireoidite_subaguda', 'Tireoidite subaguda', 'leve', 'Dor na frente do pescoço que sobe para o ouvido, depois de um vírus.', 'A glândula inflamada vaza hormônio.', 'TSH baixo com VHS alto.', 'Analgésico e endocrinologia.',
        function (c) { return sim(c, 'dor_garganta') && nor(c, 'orofaringe') && arrasta(c); }),
      d('febre_familiar', 'Doenças autoinflamatórias periódicas', 'leve', 'Crises iguais de febre, com dor na barriga ou no peito, desde jovem.', 'Um gene mantém a inflamação ligada.', 'Diário das crises e teste genético.', 'Encaminhar. Na crise nova, afastar abdome agudo.')
    ] },
    { sistema: 'Sangue e tumores', itens: [
      d('leucemia_aguda', 'Leucemia aguda', 'grave', 'Palidez, pontos roxos, gengiva inchada e infecção que não melhora.', 'A medula cheia de célula doente não faz defesa nem plaqueta.', 'Hemograma com blastos.', 'Tratar como neutropenia febril e transferir para hematologia.',
        function (c) { return alt(c, 'petequias') && arrasta(c) || tem(c, 'doenca_hematologica') && sim(c, 'sangramento'); }),
      d('linfoma', 'Linfoma', 'moderada', 'Íngua dura e indolor, suor que molha a cama e perda de peso.', 'O tumor libera substâncias que sobem o termostato.', 'Biópsia do gânglio.', 'Encaminhar com prioridade. Sem corticoide antes da biópsia.',
        function (c) { return longa(c) && alt(c, 'linfonodos'); }),
      d('febre_tumoral', 'Febre do tumor (rim, fígado, metástase)', 'moderada', 'Câncer conhecido, bem disposto, com exames de infecção limpos.', 'O próprio tumor produz sinal de febre.', 'Exclusão.', 'Só depois de afastar infecção e neutropenia.',
        function (c) { return tem(c, 'cancer_ativo') && arrasta(c); }),
      d('ptt', 'Púrpura trombocitopênica trombótica', 'grave', 'Plaqueta muito baixa com anemia, confusão que vai e volta e febre.', 'Microcoágulos cortam os glóbulos e entopem os vasos.', 'Lâmina com esquizócitos, DHL e bilirrubina.', 'Não transfundir plaqueta sem falar com a hematologia. Transferir já.',
        function (c) { return alt(c, 'petequias') && confuso(c); }),
      d('hemofagocitica', 'Síndrome hemofagocítica', 'grave', 'Febre que não cede, baço grande, tudo baixo no hemograma e ferritina altíssima.', 'A defesa perde o freio e come as próprias células.', 'Ferritina, triglicérides, fibrinogênio e medula.', 'Terapia intensiva e hematologia.',
        function (c) { return arrasta(c) && alt(c, 'figado') && defesa(c); }),
      d('hemolise_falciforme', 'Falciforme com infecção ou síndrome torácica', 'grave', 'Falciforme com febre, dor ou falta de ar.', 'O baço não funciona, e o glóbulo em foice entope o pulmão.', 'Hemograma, reticulócitos e radiografia.', 'Febre em falciforme: antibiótico cedo e hospital.',
        function (c) { return tem(c, 'doenca_hematologica') && (sim(c, 'falta_ar') || sim(c, 'corpo_dolorido')); }),
      d('reacao_transfusional', 'Reação a transfusão', 'grave', 'Febre ou calafrio durante a bolsa ou até 1 dia depois.', 'O anticorpo ataca o sangue recebido, ou a bolsa está contaminada.', 'Conferir a bolsa e repetir a tipagem.', 'Parar a transfusão, manter a veia com soro e avisar o banco de sangue.')
    ] },
    { sistema: 'Hormônio e metabolismo', itens: [
      d('crise_tireotoxica', 'Crise tireotóxica', 'grave', 'Febre alta, pulso muito rápido, agitação, tremor e diarreia. Bócio ou remédio parado.', 'O excesso de hormônio acelera todos os órgãos.', 'TSH e T4 livre, sem esperar para tratar.', 'Resfriar, monitor e transferir. AAS não.',
        function (c) { return acima(c, 'fc', 130) && (confuso(c) || sim(c, 'diarreia')); }),
      d('crise_adrenal', 'Crise adrenal', 'grave', 'Corticoide parado ou infecção em quem usa: vômito, dor na barriga e pressão que não sobe.', 'Sem cortisol, o vaso não responde.', 'Sódio baixo e potássio alto. Tratar antes do exame.', 'Hidrocortisona já. Capítulo de hipotensão e choque.',
        function (c) { return tem(c, 'corticoide_cronico') && (alt(c, 'perfusao') || sim(c, 'vomito')); }),
      d('cetoacidose', 'Cetoacidose com infecção', 'grave', 'Diabético com febre, vômito e respiração funda.', 'A infecção gasta a insulina, e o corpo queima gordura.', 'Glicemia, cetona e gasometria.', 'Soro e procurar o foco. Capítulo de dispneia.',
        function (c) { return tem(c, 'diabetes') && (sim(c, 'vomito') || acima(c, 'fr', 24)); }),
      d('feocromocitoma', 'Feocromocitoma', 'grave', 'Crises de suor, palpitação e pressão muito alta, com temperatura alta.', 'O tumor solta adrenalina.', 'Metanefrinas.', 'Sem betabloqueador sozinho. Transferir.',
        function (c) { return acima(c, 'pas', 179) && acima(c, 'fc', 120); })
    ] },
    { sistema: 'Remédio, droga e calor', itens: [
      d('golpe_calor', 'Golpe de calor', 'grave', 'Trabalhou ou correu no calor, pele quente, confuso, 40 °C ou mais.', 'O corpo não consegue perder calor. O termostato está normal: antitérmico não funciona.', 'Clínico, com CK, rim e fígado.', 'Resfriar agora com água fria e vento. Depois transferir.',
        function (c) { return acima(c, 'tax', 39.9) && confuso(c); }),
      d('febre_medicamentosa', 'Febre por remédio', 'leve', 'Começou 1 a 2 semanas depois de remédio novo, e ele parece bem demais para a febre.', 'A defesa reage ao remédio como se fosse germe.', 'Some em 2 a 3 dias sem o remédio.', 'Rever a lista e suspender o suspeito com quem prescreveu.',
        function (c) { return arrasta(c) && sim(c, 'antibiotico_recente'); }),
      d('dress_farmacodermia', 'Farmacodermia grave (DRESS, Stevens-Johnson)', 'grave', 'Remédio há 1 a 8 semanas, mancha, rosto inchado, bolha ou ferida na boca.', 'A defesa ataca pele, fígado e sangue.', 'Hemograma com eosinófilos, TGO e creatinina.', 'Parar o remédio. Capítulo de reação alérgica. Transferir.',
        function (c) { return mancha(c) && alt(c, 'linfonodos') && (sim(c, 'antibiotico_recente') || tem(c, 'alergia_conhecida')); }),
      d('neuroleptica_maligna', 'Síndrome neuroléptica maligna', 'grave', 'Haloperidol ou similar, músculo em cano de chumbo, febre e confusão.', 'O bloqueio da dopamina trava o músculo, que produz calor.', 'CK muito alta.', 'Parar o remédio, resfriar, hidratar e terapia intensiva.',
        function (c) { return acima(c, 'tax', 38.9) && confuso(c); }),
      d('serotoninergica', 'Síndrome serotoninérgica', 'grave', 'Antidepressivo com tramadol ou droga: tremor, reflexo vivo, suor e agitação.', 'Sobra serotonina no sistema nervoso.', 'Clínico: clônus no tornozelo.', 'Parar os remédios, calmante e resfriar. Transferir se grave.',
        function (c) { return acima(c, 'tax', 37.9) && confuso(c) && acima(c, 'fc', 110); }),
      d('estimulantes', 'Cocaína, ecstasy ou anfetamina', 'grave', 'Pupila grande, agitação, suor e pressão alta em festa.', 'A droga acelera o corpo e trava a perda de calor.', 'História e CK.', 'Calmante, resfriar e hidratar. Sem betabloqueador.',
        function (c) { return menos(c, 45) && acima(c, 'tax', 38.9) && confuso(c); }),
      d('anticolinergico', 'Intoxicação anticolinérgica', 'grave', 'Pele seca e vermelha, pupila grande, urina presa e delírio.', 'O remédio bloqueia o suor, e o calor fica.', 'Clínico e ECG.', 'ECG, resfriar e centro de intoxicação.',
        function (c) { return confuso(c) && alt(c, 'mucosas_hidratacao'); }),
      d('salicilato', 'Intoxicação por AAS', 'grave', 'Zumbido, vômito, respiração rápida e febre depois de muito AAS.', 'O AAS solta o motor da célula, que vira calor.', 'Nível no sangue e gasometria.', 'Centro de intoxicação e transferência.',
        function (c) { return acima(c, 'fr', 24) && sim(c, 'vomito') && nor(c, 'ausculta_pulmonar'); }),
      d('abstinencia', 'Abstinência de álcool ou calmante', 'grave', 'Parou de beber há 1 a 4 dias: tremor, suor, visões e febre baixa.', 'O cérebro sem o freio do álcool dispara.', 'História. Procurar infecção junto.', 'Benzodiazepínico, tiamina e observação. Confuso: hospital.',
        function (c) { return sim(c, 'figado_doente') && confuso(c); }),
      d('aranha_cobra', 'Acidente com aranha, lagarta ou cobra', 'moderada', 'Ferida que escurece em dias, sangramento ou urina escura depois do campo.', 'O veneno rompe pele, glóbulo e coagulação.', 'Clínico, tempo de coagulação e creatinina.', 'Marcar a hora, exame de coagulação e soro específico. Centro de intoxicação.',
        function (c) { return sim(c, 'pele_vermelha') && (sim(c, 'carrapato_mata') || sim(c, 'galpao_rato_silvestre')); }),
      d('reacao_vacina', 'Reação a vacina', 'leve', 'Febre no primeiro ou segundo dia depois da vacina, com braço dolorido.', 'A defesa está aprendendo.', 'História.', 'Casa, com antitérmico. Mais de 3 dias: procurar outra causa.',
        function (c) { return op(c, 'inicio', 'ate_2_dias') && tem(c, 'vacina_amarela'); })
    ] },
    { sistema: 'Gestação e pós-parto', itens: [
      d('corioamnionite', 'Corioamnionite', 'grave', 'Gestante com bolsa rota, febre, útero dolorido ou líquido com cheiro.', 'A bactéria sobe até as membranas do bebê.', 'Clínico, com coração do bebê acelerado.', 'Antibiótico na veia e maternidade agora.', gestante),
      d('aborto_infectado', 'Aborto infectado', 'grave', 'Sangramento, cólica e febre em idade fértil. Pode não contar: pergunte a sós.', 'O resto da gestação vira foco de infecção.', 'Teste de gravidez e ultrassom.', 'Antibiótico na primeira hora e esvaziamento na referência.',
        function (c) { return mulher(c) && menos(c, 50) && sim(c, 'corrimento_loquios'); }),
      d('mastite', 'Mastite ou abscesso da mama', 'moderada', 'Quem amamenta, com área vermelha e dolorida na mama.', 'O leite parado inflama e infecta.', 'Exame. Ultrassom se há caroço.', 'Continuar esvaziando a mama e antibiótico por boca. Abscesso: drenar.',
        function (c) { return mulher(c) && (parte(c, 'pac').amamentando === true || puerpera(c)); }),
      d('hellp_figado_gestacao', 'HELLP ou fígado gorduroso da gestação', 'grave', 'Fim da gestação, enjoo, dor em cima na barriga e olho amarelo. Imita dengue e hepatite.', 'O vaso da placenta doente fere o fígado e gasta plaqueta.', 'Plaquetas, TGO, bilirrubina, glicemia e INR.', 'Medir a pressão e maternidade agora.',
        function (c) { return (gestante(c) || puerpera(c)) && (amarelo(c) || sim(c, 'dor_abdominal')); })
    ] },
    { sistema: 'Febre que engana', itens: [
      d('febre_habitual', 'Temperatura alta sem doença', 'leve', 'Até 37,7 °C à tarde, na ovulação ou depois de esforço, sem mais nada.', 'O termostato varia durante o dia.', 'Diário de temperatura.', 'Tranquilizar. Rever se passar de 37,8 °C ou perder peso.',
        function (c) { return arrasta(c) && num(parte(c, 'sv').tax) !== null && !acima(c, 'tax', 37.7) && nor(c, 'estado_geral'); }),
      d('febre_facticia', 'Febre provocada ou simulada', 'leve', 'Febre só no termômetro dele, sem pulso alto, com exame sempre normal.', 'O termômetro foi aquecido, ou ele se injeta algo.', 'Medir você mesmo.', 'Sem confronto. Afastar o resto e pedir apoio da saúde mental.'),
      d('febre_central', 'Febre de origem no cérebro', 'grave', 'Depois de trauma, AVC ou sangramento cerebral, sem suor e sem foco.', 'O termostato do hipotálamo foi lesado.', 'Exclusão, no hospital.', 'Procurar infecção primeiro. Resfriar.')
    ] }
  ];
}());
