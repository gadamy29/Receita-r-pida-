window.RR = window.RR || {}; RR.queixas = RR.queixas || {};

/* Hipotensão e choque no adulto: outros diagnósticos e causas específicas. Sem dose. A pista só acende com dado preenchido. */
(function () {
  'use strict';
  var Q = RR.queixas['choque'];
  if (!Q) { return; }
  function parte(c, k) { return (c && c[k]) || {}; }
  function sim(c, id) { return parte(c, 'r')[id] === 'sim'; }
  function nao(c, id) { return parte(c, 'r')[id] === 'nao'; }
  function tem(c, id) { return parte(c, 'c')[id] === true; }
  function alt(c, id) { return parte(c, 'e')[id] === 'alterado'; }
  function nor(c, id) { return parte(c, 'e')[id] === 'normal'; }
  function num(v) { return typeof v === 'number' && isFinite(v) ? v : null; }
  function acima(c, k, n) { var v = num(parte(c, 'sv')[k]); return v !== null && v > n; }
  function abaixo(c, k, n) { var v = num(parte(c, 'sv')[k]); return v !== null && v < n; }
  function anos(c, n) { var i = num(parte(c, 'pac').idade); return i !== null && i >= n; }
  function jovem(c, n) { var i = num(parte(c, 'pac').idade); return i !== null && i < n; }
  function mulher(c) { return parte(c, 'pac').sexo === 'F'; }
  function gestante(c) { return mulher(c) && parte(c, 'pac').gestante === true; }
  function febre(c) { return sim(c, 'febre_infeccao') || acima(c, 'tax', 37.7); }
  function baixa(c) { return abaixo(c, 'pas', 90) || alt(c, 'perfusao'); }
  function d(id, nome, gravidade, pista, porque, confirma, conduta, quando) {
    var x = { id: id, nome: nome, gravidade: gravidade, pista: pista, porque: porque, confirma: confirma, conduta: conduta };
    if (quando) { x.quando = quando; }
    return x;
  }

  Q.outros = [
    { sistema: 'Sangramento: de onde vem', itens: [
      d('aneurisma_roto', 'Aneurisma de aorta abdominal roto', 'grave', 'Mais de 50 anos, dor na barriga ou nas costas, desmaio e massa que pulsa.', 'O sangue fica atrás do peritônio e contém por pouco tempo.', 'Ultrassom mostra a aorta larga; não mostra sempre o sangue.', 'Volume mínimo, sangue e cirurgia vascular já.',
        function (c) { return alt(c, 'pulsacao_abdominal') || alt(c, 'us_aorta') || (anos(c, 60) && sim(c, 'dor_costas') && baixa(c)); }),
      d('ectopica_rota', 'Gravidez ectópica rota', 'grave', 'Mulher fértil, atraso, dor embaixo, desmaio ou dor no ombro.', 'A trompa rompe e sangra para o abdome.', 'Teste de gravidez e líquido livre no ultrassom.', 'Dois acessos, sangue e cirurgia já.',
        function (c) { return mulher(c) && jovem(c, 56) && (sim(c, 'atraso_menstrual') || gestante(c)) && (sim(c, 'dor_abdominal') || alt(c, 'us_abdome_fast')); }),
      d('hda_varizes', 'Hemorragia por úlcera ou varizes', 'grave', 'Vômito com sangue ou fezes pretas. Cirrose sugere varizes.', 'A úlcera abre uma artéria; a pressão da porta rompe a variz.', 'Endoscopia na referência.', 'Via aérea, sangue e transferir. Cirrótico recebe antibiótico cedo.',
        function (c) { return sim(c, 'melena_hematemese'); }),
      d('hdb', 'Hemorragia digestiva baixa', 'grave', 'Sangue vivo em volume pelo reto. Divertículo, angiodisplasia ou tumor.', 'Um vaso do cólon sangra. Sangramento alto muito rápido também sai vivo.', 'Colonoscopia ou angiotomografia na referência.', 'Instável: afastar origem alta, sangue e transferir.',
        function (c) { return alt(c, 'toque_retal') && nao(c, 'melena_hematemese'); }),
      d('trauma_oculto', 'Baço, fígado, pelve ou coxa sangrando', 'grave', 'Trauma recente, mesmo dias depois, com dor, palidez ou pelve instável.', 'Esses lugares escondem litros sem sangue na roupa.', 'FAST; se negativo, pensar em pelve e retroperitônio.', 'Cinta pélvica, tração da coxa, sangue e cirurgia.',
        function (c) { return sim(c, 'trauma_recente') && baixa(c); }),
      d('hemotorax', 'Hemotórax maciço', 'grave', 'Trauma, um lado mudo e maciço, jugular vazia.', 'O tórax guarda grande parte do sangue do corpo.', 'Ultrassom ou radiografia.', 'Dreno, sangue e cirurgia torácica.',
        function (c) { return sim(c, 'trauma_recente') && alt(c, 'murmurio_unilateral') && nao(c, 'timpanismo'); }),
      d('hematoma_anticoagulante', 'Hematoma do retroperitônio ou do psoas', 'grave', 'Anticoagulante, dor no flanco ou na coxa e queda da hemoglobina.', 'O sangue corre entre os músculos, sem aparecer.', 'INR e tomografia na referência.', 'Suspender, reverter com a referência e transferir.',
        function (c) { return tem(c, 'anticoagulante') && (sim(c, 'dor_costas') || baixa(c)); }),
      d('hemorragia_pos_parto', 'Hemorragia pós-parto', 'grave', 'Parto recente, útero mole e muito sangue. Também pode ser laceração ou resto de placenta.', 'O útero que não contrai deixa os vasos abertos.', 'Clínico, pela perda e pelos vitais.', 'Massagem uterina, protocolo de hemorragia, sangue e maternidade.',
        function (c) { return mulher(c) && jovem(c, 56) && sim(c, 'sangramento_visivel') && nao(c, 'trauma_recente') && nao(c, 'melena_hematemese') && !gestante(c) && baixa(c); }),
      d('hemorragia_gestacao', 'Descolamento de placenta, placenta prévia ou rotura uterina', 'grave', 'Gestante com sangramento, útero duro ou dor súbita. O sangue pode estar escondido.', 'A placenta ou a cicatriz do útero abre vasos grandes.', 'Clínico. Ultrassom normal não afasta descolamento.', 'Sem toque vaginal até afastar prévia. Lado esquerdo e maternidade já.',
        function (c) { return gestante(c) && (sim(c, 'sangramento_visivel') || sim(c, 'dor_abdominal')); }),
      d('cisto_roto', 'Cisto de ovário roto com hemoperitônio', 'grave', 'Mulher fértil com dor súbita após esforço ou relação, teste negativo.', 'O corpo lúteo tem muito vaso e pode sangrar bastante.', 'Teste de gravidez e ultrassom.', 'Estável: observar. Instável: cirurgia.',
        function (c) { return mulher(c) && jovem(c, 50) && nao(c, 'atraso_menstrual') && alt(c, 'us_abdome_fast'); }),
      d('coagulopatia', 'Coagulação intravascular ou outra coagulopatia', 'grave', 'Sangra em vários lugares: gengiva, punção, urina.', 'Sepse, trauma ou obstetrícia gastam os fatores de coagulação.', 'Plaquetas, INR e fibrinogênio.', 'Tratar a causa e transferir para reposição.',
        function (c) { return sim(c, 'sangramento_visivel') && febre(c); })
    ] },
    { sistema: 'Cardiovascular', itens: [
      d('infarto_vd', 'Infarto do ventrículo direito', 'grave', 'Supra inferior, jugular cheia, pulmão limpo e pressão baixa.', 'O lado direito não empurra sangue para o esquerdo.', 'V3R e V4R.', 'Sem nitrato, volume em etapas pequenas e reperfusão.',
        function (c) { return sim(c, 'v4r') || (sim(c, 'supra_inferior') && alt(c, 'jugulares')); }),
      d('complicacao_mecanica', 'Rotura do músculo papilar, do septo ou da parede', 'grave', 'Dias após infarto, piora súbita, com ou sem sopro novo.', 'O músculo morto cede.', 'Ecocardiograma na referência.', 'Suporte e cirurgia cardíaca já.',
        function (c) { return alt(c, 'ausculta_cardiaca') && (sim(c, 'supra_st') || tem(c, 'cardiopatia')) && baixa(c); }),
      d('miocardite_fulminante', 'Miocardite fulminante', 'grave', 'Jovem com virose há dias, dor, taquicardia e coração que contrai mal.', 'A inflamação tira a força do músculo.', 'Troponina, ECG e ecocardiograma na referência.', 'Pouco volume, vasoativo e transferir para centro com suporte circulatório.',
        function (c) { return jovem(c, 50) && alt(c, 'us_coracao') && febre(c); }),
      d('estenose_aortica', 'Estenose aórtica grave', 'grave', 'Idoso com sopro sistólico, que cai após nitrato, diurético ou arritmia.', 'O débito é quase fixo e não compensa a queda da pressão.', 'Ecocardiograma na referência.', 'Manter pressão e ritmo sinusal, evitar vasodilatador e transferir.',
        function (c) { return anos(c, 65) && alt(c, 'ausculta_cardiaca') && (sim(c, 'sincope') || baixa(c)); }),
      d('insuf_valvar_aguda', 'Insuficiência mitral ou aórtica aguda', 'grave', 'Congestão súbita com choque, por endocardite, infarto ou dissecção.', 'O sangue volta a cada batimento.', 'Ecocardiograma na referência.', 'Transferir para cirurgia cardíaca.',
        function (c) { return alt(c, 'ausculta_cardiaca') && alt(c, 'ausculta_pulmonar') && baixa(c); }),
      d('endocardite', 'Endocardite infecciosa', 'grave', 'Febre com sopro, prótese, droga na veia ou cateter.', 'A infecção destrói a valva e solta êmbolos.', 'Hemoculturas e ecocardiograma.', 'Culturas sem atrasar o antibiótico no choque. Transferir.',
        function (c) { return febre(c) && alt(c, 'ausculta_cardiaca'); }),
      d('hipertrofica_obstrutiva', 'Miocardiopatia hipertrófica obstrutiva', 'grave', 'Sopro que aumenta em pé, desmaio ao esforço e piora com inotrópico.', 'O ventrículo vazio e forte fecha a própria saída.', 'Ecocardiograma na referência.', 'Volume com cuidado e vasopressor puro; evitar inotrópico. Transferir.',
        function (c) { return jovem(c, 50) && alt(c, 'ausculta_cardiaca') && sim(c, 'sincope'); }),
      d('chagas', 'Cardiopatia chagásica', 'grave', 'Área endêmica, pulso lento, bloqueio de ramo ou taquicardia ventricular.', 'A cicatriz do parasita atinge músculo e sistema elétrico.', 'ECG, sorologia e ecocardiograma.', 'Tratar a arritmia ou o choque cardiogênico e transferir.',
        function (c) { return nao(c, 'ecg_normal') && (abaixo(c, 'fc', 50) || acima(c, 'fc', 150)); }),
      d('falha_marcapasso', 'Falha de marca-passo', 'grave', 'Tem marca-passo e chega com pulso lento, tontura ou desmaio.', 'O aparelho não dispara ou o estímulo não pega.', 'ECG com espícula sem QRS e radiografia do cabo.', 'Marca-passo transcutâneo e transferir.')
    ] },
    { sistema: 'Infecção: focos e doenças do Brasil', itens: [
      d('meningococcemia', 'Doença meningocócica', 'grave', 'Febre com púrpura, dor na perna, pele fria ou nuca rígida.', 'A toxina abre os vasos e gasta a coagulação em horas.', 'Hemocultura. Não esperar punção.', 'Antibiótico já, isolar, notificar e proteger os contatos.',
        function (c) { return febre(c) && alt(c, 'pele'); }),
      d('fasciite', 'Fasciíte necrosante ou Fournier', 'grave', 'Dor maior que a lesão, bolha, pele escura ou estalido.', 'A infecção corre pela fáscia e corta a circulação.', 'Clínico. Não atrasar por imagem.', 'Antibiótico amplo e cirurgia já.',
        function (c) { return sim(c, 'foco_pele') && (alt(c, 'pele') || baixa(c)); }),
      d('choque_toxico', 'Síndrome do choque tóxico', 'grave', 'Febre, pele vermelha difusa, vômito, ferida, pós-parto ou absorvente interno.', 'A toxina ativa a defesa inteira de uma vez.', 'Clínico, com culturas.', 'Retirar o foco, antibiótico que freie toxina e transferir.',
        function (c) { return febre(c) && alt(c, 'pele') && sim(c, 'vomito_diarreia'); }),
      d('colangite_obstrucao', 'Colangite ou rim obstruído e infectado', 'grave', 'Febre com icterícia, ou infecção urinária com cólica de cálculo.', 'O pus sob pressão entra no sangue.', 'Ultrassom com via biliar ou rim dilatado.', 'Antibiótico e desobstruir na referência.',
        function (c) { return febre(c) && (sim(c, 'foco_urina') || sim(c, 'dor_abdominal')) && baixa(c); }),
      d('perfuracao_isquemia', 'Perfuração ou isquemia intestinal', 'grave', 'Barriga dura, ou dor muito maior que o exame em idoso com arritmia.', 'O conteúdo vaza, ou a alça morre e libera bactéria.', 'Radiografia em pé ou tomografia.', 'Volume, antibiótico e cirurgia.',
        function (c) { return alt(c, 'abdome') || (anos(c, 65) && sim(c, 'dor_abdominal') && baixa(c)); }),
      d('peritonite_espontanea', 'Peritonite bacteriana espontânea', 'grave', 'Cirrótico com ascite e piora, mesmo sem dor nem febre.', 'A bactéria do intestino infecta o líquido.', 'Punção da ascite com neutrófilos.', 'Antibiótico cedo e internar.',
        function (c) { return tem(c, 'hepatopatia') && (sim(c, 'dor_abdominal') || febre(c) || alt(c, 'neurologico')); }),
      d('sepse_obstetrica', 'Sepse puerperal ou aborto infectado', 'grave', 'Dias após parto ou aborto, dor embaixo, secreção fétida ou só taquicardia.', 'O útero aberto é porta de entrada.', 'Clínico. Ultrassom procura restos.', 'Antibiótico, esvaziar o útero se preciso e maternidade.',
        function (c) { return mulher(c) && jovem(c, 56) && febre(c) && sim(c, 'dor_abdominal') && (sim(c, 'sangramento_visivel') || gestante(c)); }),
      d('leptospirose', 'Leptospirose grave', 'grave', 'Enchente ou rato, dor na panturrilha, icterícia, pouca urina ou escarro com sangue.', 'A bactéria lesa capilar, rim e pulmão.', 'Creatinina, potássio e plaquetas. Sorologia depois.', 'Antibiótico, volume com cautela, notificar e UTI.',
        function (c) { return febre(c) && sim(c, 'diurese_baixa') && sim(c, 'dispneia'); }),
      d('febre_maculosa', 'Febre maculosa', 'grave', 'Carrapato, capivara ou mata, febre, dor de cabeça e manchas em punho e tornozelo.', 'A bactéria inflama a parede do vaso.', 'Sorologia pareada. Nunca esperar.', 'Doxiciclina na suspeita, notificar e transferir.',
        function (c) { return febre(c) && alt(c, 'pele') && nao(c, 'dengue_suspeita'); }),
      d('malaria_grave', 'Malária grave', 'grave', 'Viagem à Amazônia ou à África, febre, icterícia, confusão ou glicemia baixa.', 'O parasita entope capilares e rompe hemácias.', 'Gota espessa ou teste rápido, repetidos.', 'Glicemia, tratamento pela rede de malária, notificar e UTI.',
        function (c) { return febre(c) && abaixo(c, 'hgt', 70); }),
      d('hantavirose', 'Hantavirose', 'grave', 'Galpão ou mata com rato silvestre, febre e falta de ar que piora em horas.', 'O capilar do pulmão vaza e o coração perde força.', 'Hematócrito alto, plaquetas baixas e sorologia.', 'Pouco volume, vasoativo cedo, notificar e UTI.',
        function (c) { return febre(c) && sim(c, 'dispneia') && alt(c, 'ausculta_pulmonar'); }),
      d('febre_amarela', 'Febre amarela', 'grave', 'Não vacinado, mata, febre, icterícia, vômito e sangramento.', 'O vírus destrói fígado e coagulação.', 'Enzimas, INR, creatinina e PCR.', 'Notificar já e transferir para UTI.',
        function (c) { return febre(c) && sim(c, 'melena_hematemese'); }),
      d('chagas_aguda', 'Doença de Chagas aguda', 'grave', 'Febre prolongada, rosto inchado, açaí ou caldo de cana sem preparo seguro.', 'O parasita inflama coração e pericárdio.', 'Pesquisa direta no sangue e ecocardiograma.', 'Notificar já e transferir.',
        function (c) { return febre(c) && alt(c, 'us_derrame'); })
    ] },
    { sistema: 'Metabólico e endócrino', itens: [
      d('cetoacidose', 'Cetoacidose ou estado hiperosmolar', 'grave', 'Glicemia alta, sede, vômito, respiração funda ou sonolência.', 'A urina com açúcar leva água e sal; o ácido enfraquece o vaso.', 'Glicemia, cetona, potássio e gasometria na referência.', 'Volume primeiro. Insulina só depois de ver o potássio. Transferir.',
        function (c) { return acima(c, 'hgt', 249); }),
      d('hipoglicemia', 'Hipoglicemia', 'grave', 'Suor, tremor, confusão ou desmaio, com insulina ou sulfonilureia.', 'O cérebro fica sem combustível e a adrenalina dispara.', 'Glicemia capilar.', 'Glicose já. Sulfonilureia: observar por mais tempo.',
        function (c) { return abaixo(c, 'hgt', 70); }),
      d('mixedema', 'Coma mixedematoso', 'grave', 'Idosa sonolenta, fria, pulso lento, cicatriz no pescoço ou sem levotiroxina.', 'Sem hormônio, o coração e o calor do corpo caem.', 'TSH e T4 livre, sódio e glicemia.', 'Aquecer passivo, corticoide antes do hormônio e UTI.',
        function (c) { return abaixo(c, 'tax', 35.5) && abaixo(c, 'fc', 60) && alt(c, 'neurologico'); }),
      d('crise_tireotoxica', 'Crise tireotóxica', 'grave', 'Febre alta, agitação, pulso muito rápido, bócio e diarreia.', 'O excesso de hormônio esgota o coração.', 'TSH e T4 livre. Não esperar para tratar.', 'Cuidado com betabloqueador se o coração contrai mal. Transferir.',
        function (c) { return acima(c, 'tax', 38.4) && acima(c, 'fc', 130) && alt(c, 'neurologico'); }),
      d('hipercalemia', 'Hipercalemia grave', 'grave', 'Doença renal ou diálise perdida, fraqueza, pulso lento e QRS largo.', 'O potássio alto apaga a condução elétrica.', 'ECG e potássio. ECG alterado já basta para tratar.', 'Cálcio venoso, medidas para baixar potássio e diálise.',
        function (c) { return tem(c, 'drc') && (abaixo(c, 'fc', 50) || nao(c, 'ecg_normal')); }),
      d('apoplexia_hipofise', 'Apoplexia da hipófise ou síndrome de Sheehan', 'grave', 'Dor de cabeça súbita com perda visual, ou parto com hemorragia e falta de leite depois.', 'A hipófise para e falta o comando do cortisol.', 'Sódio, glicemia e cortisol. Ressonância na referência.', 'Hidrocortisona sem esperar exame e transferir.'),
      d('hipocalcemia', 'Hipocalcemia grave', 'grave', 'Formigamento, espasmo e QT longo após cirurgia da tireoide ou muita transfusão.', 'Sem cálcio, músculo e vaso perdem força.', 'Cálcio iônico e ECG.', 'Repor na veia com monitor e internar.')
    ] },
    { sistema: 'Tóxico e animais peçonhentos', itens: [
      d('opioide_sedativo', 'Intoxicação por opioide ou sedativo', 'grave', 'Sonolento, respira devagar e pupila pequena no opioide.', 'Apaga a respiração e relaxa os vasos.', 'Clínico. Glicemia para todos.', 'Ventilar primeiro, naloxona se opioide e observar.',
        function (c) { return abaixo(c, 'fr', 12) && alt(c, 'neurologico'); }),
      d('triciclico', 'Intoxicação por antidepressivo tricíclico', 'grave', 'Convulsão, pupila grande, boca seca e QRS largo.', 'Bloqueia o canal de sódio do coração.', 'ECG com QRS largo e R alta em aVR.', 'Bicarbonato conforme toxicologia e UTI.',
        function (c) { return sim(c, 'excesso_remedio') && nao(c, 'excesso_cardiaco') && (nao(c, 'ecg_normal') || acima(c, 'fc', 120)); }),
      d('digoxina', 'Intoxicação por digoxina', 'grave', 'Idoso com rim ruim, náusea, visão amarelada e pulso lento ou arritmia.', 'O remédio acumula e irrita o coração.', 'Potássio, creatinina, ECG e dosagem.', 'Suspender, monitorizar e toxicologia: há anticorpo específico.',
        function (c) { return tem(c, 'cardiopatia') && tem(c, 'drc') && abaixo(c, 'fc', 60); }),
      d('organofosforado', 'Organofosforado ou carbamato', 'grave', 'Lavoura ou chumbinho, pupila pequena, saliva, suor, diarreia e pulso lento.', 'Sobra acetilcolina em todo o corpo.', 'Clínico. Colinesterase depois.', 'Proteger-se, retirar a roupa, atropina e UTI com toxicologia.',
        function (c) { return abaixo(c, 'fc', 60) && sim(c, 'vomito_diarreia') && alt(c, 'neurologico'); }),
      d('monoxido_cianeto', 'Monóxido de carbono ou cianeto', 'grave', 'Incêndio, aquecedor ou braseiro, dor de cabeça e confusão com SpO2 normal.', 'A célula não recebe ou não usa oxigênio.', 'Carboxi-hemoglobina e lactato na referência.', 'Oxigênio a 100%, toxicologia e transferir.',
        function (c) { return tem(c, 'queimadura_extensa'); }),
      d('metanol', 'Metanol ou outro álcool tóxico', 'grave', 'Bebida adulterada, visão borrada, respiração funda e vômito horas depois.', 'O fígado transforma o metanol em ácido que lesa a visão.', 'Gasometria e dosagem na referência.', 'Toxicologia já, antídoto e diálise. Notificar.'),
      d('ofidico', 'Acidente ofídico', 'grave', 'Picada com inchaço e sangramento (jararaca, surucucu), ou pálpebra caída (cascavel, coral).', 'O veneno consome a coagulação, lesa o rim ou paralisa.', 'Tempo de coagulação, creatinina e CPK.', 'Membro elevado, sem garrote, CIATox e soro específico. Notificar.'),
      d('escorpiao', 'Escorpionismo grave', 'grave', 'Dor na picada, vômito, suor, pulso alterado e depois congestão.', 'O veneno solta adrenalina e enfraquece o coração.', 'Clínico, ECG, glicemia e ecocardiograma.', 'Soro no polo, pouco volume se congesto e UTI. Notificar.'),
      d('anestesico_local', 'Intoxicação por anestésico local', 'grave', 'Minutos após anestesia: gosto metálico, zumbido, convulsão e arritmia.', 'O anestésico no sangue bloqueia cérebro e coração.', 'Clínico.', 'Parar, via aérea, emulsão lipídica pelo protocolo e transferir.',
        function (c) { return sim(c, 'exposicao_alergeno') && nor(c, 'pele') && nor(c, 'sibilos') && alt(c, 'neurologico'); })
    ] },
    { sistema: 'Outros', itens: [
      d('pancreatite', 'Pancreatite aguda grave', 'grave', 'Dor em faixa, vômito, álcool ou pedra na vesícula.', 'A inflamação deixa os vasos porosos e o líquido foge.', 'Lipase, creatinina e hematócrito.', 'Volume guiado pela perfusão, analgesia e internar.',
        function (c) { return sim(c, 'dor_abdominal') && sim(c, 'vomito_diarreia') && baixa(c) && !febre(c); }),
      d('embolia_amniotica', 'Embolia por líquido amniótico', 'grave', 'Colapso no parto ou logo depois, com falta de ar e sangramento.', 'Dispara reação que trava o pulmão e gasta a coagulação.', 'Clínico, por exclusão.', 'Reanimar, sangue, obstetrícia e UTI.',
        function (c) { return gestante(c) && sim(c, 'dispneia') && baixa(c); }),
      d('compressao_cava', 'Compressão da cava pela gravidez', 'leve', 'Gestante do meio para o fim, tontura ao deitar de costas, que passa de lado.', 'O útero aperta a veia que leva sangue ao coração.', 'Melhora ao virar para a esquerda.', 'Deitar de lado. Se não melhora, procurar sangramento e infecção.',
        function (c) { return gestante(c) && sim(c, 'sintoma_agora') && nor(c, 'perfusao'); }),
      d('disautonomia', 'Disautonomia: diabetes, Parkinson ou POTS', 'moderada', 'Tontura ao levantar há meses, sem perda de volume. No POTS, o pulso dispara em pé.', 'O nervo não fecha o vaso quando o corpo levanta.', 'Pressão e pulso deitado e em pé.', 'Rever remédios, hidratar se possível e encaminhar.',
        function (c) { return alt(c, 'pa_em_pe') && nao(c, 'vomito_diarreia') && nao(c, 'sangramento_visivel'); }),
      d('extravasamento_capilar', 'Síndrome hemofagocítica ou extravasamento capilar', 'grave', 'Choque que não cede, inchaço, febre persistente e citopenias, sem foco.', 'A inflamação sem freio deixa todo o capilar poroso.', 'Hemograma, ferritina, triglicerídeos e fibrinogênio.', 'Tratar como sepse até afastar e transferir para UTI.'),
      d('reacao_transfusional', 'Reação hemolítica à transfusão', 'grave', 'Começou o sangue e veio febre, dor lombar, urina escura ou queda da pressão.', 'Anticorpos destroem o sangue incompatível.', 'Conferir a bolsa, Coombs e hemólise.', 'Parar a transfusão, manter acesso, volume e avisar o banco de sangue.'),
      d('hipotermia', 'Hipotermia acidental', 'grave', 'Exposição ao frio, água, álcool ou idoso achado no chão.', 'O frio lentifica o coração e facilita fibrilação.', 'Temperatura central e ECG.', 'Mover com cuidado, aquecer e transferir. Procurar sepse e hipoglicemia.',
        function (c) { return abaixo(c, 'tax', 35); }),
      d('insolacao', 'Insolação', 'grave', 'Calor ou esforço, temperatura muito alta e confusão.', 'O calor lesa órgãos e abre os vasos.', 'Temperatura central, CPK, creatinina e enzimas.', 'Resfriar já, volume com critério e transferir. Antitérmico não resolve.',
        function (c) { return acima(c, 'tax', 40) && alt(c, 'neurologico'); }),
      d('hiperventilacao_panico', 'Crise de ansiedade com tontura', 'leve', 'Medo, formigamento e pressão normal na repetição, com boa perfusão.', 'Respirar demais tira gás carbônico e dá sensação de desmaio.', 'Exclusão: ECG, glicemia e vitais normais.', 'Acalmar, reavaliar e casa com UBS.',
        function (c) { return jovem(c, 50) && sim(c, 'ecg_normal') && nor(c, 'perfusao') && acima(c, 'pas', 99) && acima(c, 'fr', 20) && !febre(c); })
    ] }
  ];
}());
