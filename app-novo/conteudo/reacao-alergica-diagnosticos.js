window.RR = window.RR || {}; RR.queixas = RR.queixas || {};

/* Reação alérgica no adulto: outros diagnósticos possíveis. Sem dose. A pista só acende com dado preenchido.
   Com critério de anafilaxia, a adrenalina vem antes desta lista. */
(function () {
  'use strict';
  var Q = RR.queixas['reacao-alergica'];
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
  function febre(c) { return acima(c, 'tax', 37.7); }
  function dias(c) { return !!c && c.tempo === 'dias'; }
  function minutos(c) { return !!c && c.tempo === 'minutos'; }
  function d(id, nome, gravidade, pista, porque, confirma, conduta, quando) {
    var x = { id: id, nome: nome, gravidade: gravidade, pista: pista, porque: porque, confirma: confirma, conduta: conduta };
    if (quando) { x.quando = quando; }
    return x;
  }

  Q.outros = [
    { sistema: 'Pele: parece alergia', itens: [
      d('urticaria_cronica', 'Urticária crônica', 'leve', 'Placas que vão e voltam por mais de 6 semanas, sem gatilho claro.', 'O mastócito dispara sozinho ou por autoanticorpo; raramente é alimento.', 'Clínico. Poucos exames.', 'Anti-histamínico não sedante e encaminhar. Não restringir comida sem prova.',
        function (c) { return dias(c) && sim(c, 'placas_pele') && nao(c, 'gatilho_medicamento') && nao(c, 'gatilho_alimento'); }),
      d('urticaria_fisica', 'Urticária por frio, calor, pressão ou esforço', 'leve', 'Placa após banho frio, exercício, suor ou arranhão. O frio na piscina pode dar anafilaxia.', 'O estímulo físico libera histamina.', 'Reproduzir com o estímulo, com o especialista.', 'Evitar o gatilho e anti-histamínico. Reação sistêmica: tratar como anafilaxia.'),
      d('urticaria_vasculite', 'Vasculite urticariforme', 'moderada', 'Placa fixa por mais de 24 horas, que arde e deixa mancha.', 'O vaso inflamado deixa escapar sangue na pele.', 'Biópsia de pele, urina e complemento.', 'Reumatologia ou dermatologia. Rim ou pulmão alterado: internar.',
        function (c) { return sim(c, 'placas_fixas'); }),
      d('dermatite_contato', 'Dermatite de contato', 'leve', 'Coceira com vesícula e contorno do objeto: esmalte, níquel, planta ou creme.', 'A célula de defesa reage ao que tocou a pele, um a três dias depois.', 'Clínico. Teste de contato no especialista.', 'Afastar o agente e corticoide tópico. Casa.',
        function (c) { return dias(c) && sim(c, 'prurido') && nao(c, 'placas_pele'); }),
      d('dermatite_atopica', 'Dermatite atópica em crise', 'leve', 'Pele seca e coceira antiga em dobras. Crosta amarela é infecção; vesículas iguais, herpes.', 'A barreira da pele falha e inflama.', 'Clínico.', 'Hidratar e tratar a crise. Eczema herpético: antiviral e internar.',
        function (c) { return tem(c, 'atopia') && sim(c, 'prurido') && dias(c); }),
      d('exantema_medicamentoso', 'Exantema por medicamento', 'moderada', 'Manchas iguais no tronco, 4 a 14 dias após começar o remédio, sem mucosa nem febre.', 'A célula T reage ao remédio, sem histamina.', 'Clínico. Hemograma e enzimas se há febre ou mal-estar.', 'Suspender o suspeito e rever em 48 horas. Bolha, dor na pele ou face inchada: internar.',
        function (c) { return sim(c, 'medicamento_semanas') && nao(c, 'febre_bolhas_mucosa'); }),
      d('erupcao_fixa', 'Erupção fixa medicamentosa', 'leve', 'Mancha roxa redonda que volta no mesmo lugar com o mesmo remédio.', 'A pele guarda memória do remédio naquele ponto.', 'Clínico, pela repetição.', 'Suspender e registrar. Muitas bolhas: tratar como caso grave.',
        function (c) { return sim(c, 'placas_fixas') && (sim(c, 'gatilho_medicamento') || tem(c, 'aine_recente')); }),
      d('agep', 'Pustulose exantemática aguda generalizada', 'moderada', 'Febre e centenas de pustulazinhas em dobras, dias após antibiótico.', 'A reação ao remédio atrai neutrófilos para a pele.', 'Hemograma e biópsia na referência.', 'Suspender. Febre ou idoso: observar ou internar.',
        function (c) { return febre(c) && sim(c, 'medicamento_semanas') && nor(c, 'mucosas'); }),
      d('eritema_multiforme', 'Eritema multiforme', 'moderada', 'Lesões em alvo nas mãos e nos braços, às vezes boca, após herpes.', 'A defesa ataca a pele que carrega restos do vírus.', 'Clínico. Biópsia na dúvida.', 'Não come, olho atingido ou pele que solta: internar.',
        function (c) { return sim(c, 'placas_fixas') && alt(c, 'mucosas') && nor(c, 'nikolsky'); }),
      d('penfigoide', 'Penfigoide ou pênfigo', 'moderada', 'Idoso com coceira e bolha tensa, ou feridas na boca e bolha frouxa.', 'O anticorpo solta as camadas da pele.', 'Biópsia com imunofluorescência na referência.', 'Dermatologia rápida. Área extensa ou não come: internar.',
        function (c) { return anos(c, 60) && sim(c, 'prurido') && sim(c, 'placas_fixas'); }),
      d('eritrodermia', 'Eritrodermia', 'grave', 'Pele vermelha e descamando em quase todo o corpo, com frio.', 'A pele inflamada perde água, calor e proteína.', 'Clínico. Procurar psoríase, remédio ou linfoma.', 'Internar, aquecer, hidratar e proteger de infecção.',
        function (c) { return dias(c) && alt(c, 'pele') && alt(c, 'estado_geral') && nao(c, 'placas_pele'); }),
      d('escabiose', 'Escabiose', 'leve', 'Coceira pior à noite, entre os dedos, punhos e genitais, com família coçando.', 'O ácaro cava túneis e a pele reage a ele.', 'Clínico, com ou sem achado do ácaro.', 'Tratar a casa toda no mesmo dia e lavar roupas.',
        function (c) { return dias(c) && sim(c, 'prurido') && nor(c, 'estado_geral') && nao(c, 'gatilho_medicamento'); }),
      d('pitiriase_tinea', 'Pitiríase rósea ou micose', 'leve', 'Mancha maior primeiro e outras no tronco, ou anel que cresce pela borda.', 'Vírus latente na rósea; fungo na micose.', 'Clínico. Raspado para fungo.', 'Casa. Testar sífilis se for sexualmente ativo.',
        function (c) { return dias(c) && sim(c, 'placas_fixas') && nor(c, 'mucosas'); }),
      d('celulite_face', 'Erisipela ou celulite', 'moderada', 'Um lado quente, vermelho e dolorido, com febre. Alergia coça e não dói tanto.', 'A bactéria entra por fissura e se espalha.', 'Clínico.', 'Antibiótico. Olho dolorido ao mexer, visão ruim ou sepse: internar.',
        function (c) { return febre(c) && (alt(c, 'pele_local') || (sim(c, 'inchaco_face') && nao(c, 'prurido'))); }),
      d('fotossensibilidade', 'Reação ao sol, a planta ou limão', 'leve', 'Vermelhidão ou bolha só onde pegou sol, após limão, perfume ou remédio.', 'A substância na pele reage com a luz.', 'Clínico, pelo desenho da lesão.', 'Lavar, proteger e tratar como queimadura. Área grande: queimados.'),
      d('dermatose_gestacao', 'Erupção polimorfa ou colestase da gestação', 'moderada', 'Coceira no fim da gestação. Mão e pé sem lesão sugerem colestase.', 'Na colestase, o ácido biliar sobe e ameaça o bebê.', 'Ácidos biliares e enzimas do fígado.', 'Sem lesão ou com icterícia: obstetrícia hoje. Com placas: tratar o sintoma.',
        function (c) { return gestante(c) && sim(c, 'prurido'); })
    ] },
    { sistema: 'Infeccioso', itens: [
      d('arbovirose', 'Dengue, zika ou chikungunya', 'moderada', 'Febre, dor no corpo ou nas juntas e manchas que coçam depois.', 'O vírus e a defesa contra ele dilatam os vasos da pele.', 'Prova do laço, hemograma, NS1 ou sorologia.', 'Sem AAS nem AINE. Sinal de alarme ou gestante: observar.',
        function (c) { return febre(c) && dias(c) && nor(c, 'mucosas'); }),
      d('sarampo_rubeola', 'Sarampo ou rubéola', 'grave', 'Não vacinado, febre, tosse, olho vermelho e manchas que descem da face.', 'O vírus respiratório se espalha pelo sangue até a pele.', 'IgM e PCR no laboratório público.', 'Máscara, isolar, notificar já e avisar gestantes.',
        function (c) { return febre(c) && dias(c) && alt(c, 'mucosas'); }),
      d('febre_maculosa', 'Febre maculosa', 'grave', 'Carrapato, capivara ou mata, febre, dor de cabeça e manchas em punho e tornozelo.', 'A bactéria inflama o vaso, que vaza e sangra.', 'Sorologia pareada. Nunca esperar.', 'Doxiciclina na suspeita, notificar e internar.',
        function (c) { return febre(c) && dias(c) && (alt(c, 'vitropressao') || alt(c, 'pele')); }),
      d('escarlatina_choque_toxico', 'Escarlatina ou choque tóxico', 'grave', 'Pele áspera e vermelha com dor de garganta. Com pressão baixa, é choque tóxico.', 'A toxina da bactéria dilata os vasos.', 'Teste rápido ou cultura. O choque é clínico.', 'Escarlatina bem: antibiótico e casa. Pressão baixa: sepse e transferir.',
        function (c) { return febre(c) && alt(c, 'pele') && (sim(c, 'voz_garganta') || abaixo(c, 'pas', 90)); }),
      d('mononucleose', 'Mononucleose', 'moderada', 'Febre, garganta, gânglios e manchas após amoxicilina.', 'O antibiótico na infecção pelo vírus provoca manchas, quase sempre sem alergia de verdade.', 'Hemograma com linfócitos atípicos e sorologia.', 'Suspender, evitar esporte por causa do baço. Via aérea apertada: internar.',
        function (c) { return febre(c) && jovem(c, 40) && sim(c, 'medicamento_semanas'); }),
      d('sifilis_hiv', 'Sífilis secundária ou HIV agudo', 'moderada', 'Manchas sem coceira, inclusive em palma e planta, com gânglios.', 'A bactéria ou o vírus se espalha pelo sangue.', 'Teste rápido de sífilis e HIV. No HIV agudo, carga viral.', 'Tratar, notificar e testar parcerias.',
        function (c) { return dias(c) && nao(c, 'prurido') && alt(c, 'pele'); }),
      d('varicela_mpox', 'Varicela, zóster ou mpox', 'moderada', 'Vesículas em várias fases (varicela), em faixa (zóster) ou lesão funda genital (mpox).', 'O vírus se multiplica na pele.', 'Clínico. PCR para mpox.', 'Isolar. Adulto com falta de ar, gestante ou imunossuprimido: internar.',
        function (c) { return febre(c) && sim(c, 'prurido') && dias(c); }),
      d('via_aerea_infecciosa', 'Epiglotite, abscesso ou angina de Ludwig', 'grave', 'Febre, dor ao engolir, baba e pescoço ou assoalho da boca inchado, sem placas.', 'O pus e o edema empurram a língua e fecham a passagem.', 'Avaliação por quem intuba; tomografia depois.', 'Sentado, sem manipular, antibiótico e transferir com via aérea pronta.',
        function (c) { return febre(c) && (sim(c, 'voz_garganta') || alt(c, 'via_aerea')); }),
      d('infeccao_dente_parotida', 'Abscesso de dente ou parotidite', 'moderada', 'Inchaço de um lado, dolorido, com dente ruim ou dor ao mastigar.', 'A infecção incha a face sem coceira.', 'Exame da boca. Imagem se funda.', 'Dentista e antibiótico. Trismo, língua alta ou olho atingido: transferir.',
        function (c) { return sim(c, 'inchaco_face') && nao(c, 'prurido') && nao(c, 'placas_pele') && dias(c); })
    ] },
    { sistema: 'Animais peçonhentos e tóxicos', itens: [
      d('loxoscelismo', 'Aranha marrom', 'grave', 'Picada pouco dolorida que, em horas, fica roxa, branca e vermelha. Urina escura é grave.', 'O veneno mata a pele e pode romper hemácias.', 'Clínico. Hemograma, bilirrubina, urina e creatinina.', 'CIATox e soro conforme gravidade. Urina escura: internar. Notificar.',
        function (c) { return alt(c, 'pele_local') && (alt(c, 'vitropressao') || dias(c)); }),
      d('lonomia', 'Taturana (Lonomia) ou outra lagarta', 'grave', 'Encostou em lagarta em tronco, no Sul, e depois sangra ou tem mancha roxa.', 'O veneno consome a coagulação.', 'Tempo de coagulação, INR e fibrinogênio.', 'Sem AINE. Evitar IM, salvo adrenalina na anafilaxia. Soro no polo, CIATox e notificar.',
        function (c) { return sim(c, 'gatilho_picada') && alt(c, 'vitropressao'); }),
      d('ofidico', 'Acidente ofídico', 'grave', 'Picada com inchaço que sobe e sangra, ou pálpebra caída com pouca dor.', 'O veneno lesa tecido e coagulação, ou paralisa.', 'Tempo de coagulação, creatinina e CPK.', 'Membro elevado, sem garrote nem corte, soro específico. Notificar.',
        function (c) { return alt(c, 'pele_local') && alt(c, 'neurologico'); }),
      d('escorpiao', 'Escorpionismo', 'moderada', 'Dor imediata e forte, com pouca marca. Vômito, suor e agitação são gravidade.', 'O veneno libera adrenalina e acetilcolina.', 'Clínico. ECG e glicemia se sistêmico.', 'Analgesia e observar. Sinal sistêmico: soro no polo. Notificar.',
        function (c) { return sim(c, 'gatilho_picada') && sim(c, 'vomito_colica') && nao(c, 'placas_longe'); }),
      d('escombroide', 'Intoxicação por peixe (escombroide)', 'moderada', 'Rubor, dor de cabeça e diarreia minutos após atum, sardinha ou dourado; outros também.', 'O peixe mal guardado já vem com histamina.', 'Clínico, pelo grupo de casos.', 'Anti-histamínico e observar. Não é alergia a peixe. Notificar surto.',
        function (c) { return sim(c, 'gatilho_alimento') && minutos(c) && sim(c, 'vomito_colica') && nor(c, 'ausculta_pulmonar'); }),
      d('dissulfiram', 'Reação de álcool com medicamento', 'moderada', 'Bebeu usando dissulfiram ou, talvez, metronidazol: rubor, vômito e palpitação.', 'O acetaldeído acumula e dilata os vasos.', 'Clínico.', 'Suspender o álcool, hidratar e ECG. Pressão baixa: observar monitorizado.',
        function (c) { return sim(c, 'gatilho_medicamento') && sim(c, 'vomito_colica') && nao(c, 'placas_pele'); }),
      d('reacao_infusao', 'Reação de infusão (vancomicina ou contraste)', 'moderada', 'Rubor e coceira no pescoço e tronco durante a infusão, sem chiado nem queda da pressão.', 'O remédio libera histamina direto, sem IgE.', 'Clínico, ligado à velocidade.', 'Parar a infusão. Pressão baixa ou chiado: anafilaxia.',
        function (c) { return sim(c, 'gatilho_medicamento') && minutos(c) && sim(c, 'prurido') && nor(c, 'ausculta_pulmonar'); }),
      d('anestesico_local', 'Intoxicação por anestésico local', 'grave', 'Minutos após a anestesia: gosto metálico, zumbido, tremor ou convulsão, sem placas.', 'O anestésico no sangue bloqueia cérebro e coração.', 'Clínico. ECG.', 'Via aérea, benzodiazepínico se convulsão, emulsão lipídica pelo protocolo.',
        function (c) { return sim(c, 'injecao_procedimento') && alt(c, 'neurologico'); })
    ] },
    { sistema: 'Respiratório, coração e circulação', itens: [
      d('corpo_estranho', 'Corpo estranho na via aérea', 'grave', 'Engasgo durante a refeição, falta de ar súbita, sem placas nem coceira.', 'O alimento tapa a passagem; imita anafilaxia por alimento.', 'Clínico. Broncoscopia na referência.', 'Não fala nem tosse: desengasgar já. Se fala, deixar tossir e transferir.',
        function (c) { return sim(c, 'dispneia') && sim(c, 'gatilho_alimento') && minutos(c) && nao(c, 'placas_pele'); }),
      d('pregas_vocais', 'Obstrução laríngea induzível', 'leve', 'Aperto na garganta e ruído ao puxar o ar, com SpO2 e pele normais, repetido.', 'A prega vocal fecha na hora de abrir.', 'Laringoscopia na crise.', 'Só após afastar anafilaxia. Acalmar e encaminhar.',
        function (c) { return sim(c, 'aperto_garganta') && nor(c, 'via_aerea') && nao(c, 'placas_pele') && acima(c, 'spo2', 95); }),
      d('tep', 'Embolia pulmonar', 'grave', 'Falta de ar ou desmaio súbito, pulmão limpo, sem pele. Perna inchada ou cirurgia.', 'O coágulo trava o fluxo no pulmão.', 'Wells, ECG e angiotomografia na referência.', 'Abrir dispneia ou hipotensão.',
        function (c) { return sim(c, 'dispneia') && nor(c, 'ausculta_pulmonar') && nor(c, 'pele') && acima(c, 'fc', 100); }),
      d('kounis_infarto', 'Infarto ou síndrome de Kounis', 'grave', 'Dor no peito durante a reação alérgica, ou choque sem pele em cardiopata.', 'Os mediadores da alergia podem fechar a coronária.', 'ECG e troponina.', 'Na anafilaxia, a adrenalina IM continua indicada. ECG e transferir.',
        function (c) { return tem(c, 'cardiopatia') && (abaixo(c, 'pas', 90) || alt(c, 'ausculta_cardiaca')); }),
      d('arritmia_sincope', 'Arritmia ou outra síncope cardíaca', 'grave', 'Desmaio sem aviso, deitado ou no esforço, coração doente ou morte súbita na família.', 'O coração falha por segundos e o cérebro apaga.', 'ECG de 12 derivações.', 'ECG alterado ou cardiopata: monitorizar e transferir.',
        function (c) { return sim(c, 'sincope') && nao(c, 'prodromo_vagal') && (tem(c, 'cardiopatia') || alt(c, 'ausculta_cardiaca')); }),
      d('veia_cava_superior', 'Síndrome da veia cava superior', 'grave', 'Rosto e braços inchados há dias, pior de manhã, veias do tórax dilatadas.', 'Tumor ou trombo represa o sangue da cabeça.', 'Tomografia de tórax na referência.', 'Cabeceira elevada e transferir. Estridor é urgência.',
        function (c) { return sim(c, 'inchaco_face') && dias(c) && nao(c, 'prurido') && sim(c, 'dispneia'); })
    ] },
    { sistema: 'Endócrino, metabólico, renal e hematológico', itens: [
      d('edema_renal', 'Inchaço da face por doença renal', 'moderada', 'Pálpebra inchada de manhã, urina espumosa ou escura e pressão alta.', 'O rim perde proteína ou retém água e sal.', 'Urina, creatinina e albumina.', 'Pressão alta, pouca urina ou falta de ar: internar. Se não, nefrologia.',
        function (c) { return sim(c, 'inchaco_face') && nao(c, 'prurido') && acima(c, 'pas', 139); }),
      d('hipotireoidismo', 'Hipotireoidismo com mixedema', 'moderada', 'Rosto inchado há meses, frio, sonolência, voz grossa e pulso lento.', 'Substâncias que puxam água se acumulam na pele.', 'TSH e T4 livre.', 'Sonolento ou frio: internar. Se não, UBS.',
        function (c) { return sim(c, 'inchaco_face') && dias(c) && abaixo(c, 'fc', 60) && !tem(c, 'betabloqueador'); }),
      d('hipoglicemia', 'Hipoglicemia', 'grave', 'Suor, tremor e desmaio, sem placas, em quem usa insulina ou sulfonilureia.', 'O cérebro fica sem açúcar e a adrenalina sobe.', 'Glicemia capilar.', 'Glicose já. Sulfonilureia: observar por mais tempo.',
        function (c) { return abaixo(c, 'hgt', 70); }),
      d('flushing', 'Climatério, rosácea, carcinoide ou feocromocitoma', 'moderada', 'Rubor que vai e volta sem placas. Diarreia sugere carcinoide; pressão em crise, feocromocitoma.', 'Hormônio ou mediador dilata os vasos da face.', 'Clínico; dosagens específicas se houver alarme.', 'Pressão muito alta: tratar e transferir. Estável: ambulatório.',
        function (c) { return dias(c) && nao(c, 'placas_pele') && acima(c, 'pas', 179); }),
      d('mastocitose', 'Mastocitose sistêmica', 'moderada', 'Desmaios ou anafilaxias repetidas sem causa e manchas marrons que incham ao esfregar.', 'Há mastócitos demais, prontos para disparar.', 'Triptase na crise e fora dela. Medula na referência.', 'Anafilaxia: adrenalina. Depois, alergista ou hematologia.',
        function (c) { return tem(c, 'mastocitose') || (tem(c, 'anafilaxia_previa') && nao(c, 'gatilho_medicamento') && nao(c, 'gatilho_alimento') && nao(c, 'gatilho_picada')); }),
      d('plaquetopenia', 'Plaquetas baixas (PTI, PTT ou leucemia)', 'grave', 'Pontos roxos que não somem à pressão, sem coceira, com sangramento ou palidez.', 'Sem plaqueta, o sangue escapa do capilar.', 'Hemograma com lâmina, DHL e creatinina.', 'Sangramento, confusão ou anemia: transferir. Evitar IM, salvo adrenalina na anafilaxia.',
        function (c) { return alt(c, 'vitropressao') && !febre(c); }),
      d('reacao_transfusional', 'Reação à transfusão', 'grave', 'Placas, febre, falta de ar ou pressão baixa durante a bolsa.', 'Alergia à proteína do plasma ou sangue incompatível.', 'Conferir bolsa e nome. Coombs se febre ou urina escura.', 'Parar a transfusão. Só placas: tratar e avisar. Sistêmico: anafilaxia ou hemólise.')
    ] },
    { sistema: 'Imunológico, digestivo e psíquico', itens: [
      d('doenca_soro', 'Doença do soro', 'moderada', 'Uma a três semanas após soro, antibiótico ou vacina: febre, placas e dor nas juntas.', 'Complexos do anticorpo com o remédio se depositam nos vasos.', 'Clínico. Urina, creatinina e complemento.', 'Suspender o agente. Rim alterado ou mau estado: internar.',
        function (c) { return febre(c) && sim(c, 'placas_pele') && sim(c, 'medicamento_semanas'); }),
      d('vasculite', 'Vasculite por IgA ou outra vasculite', 'moderada', 'Púrpura que se palpa nas pernas, dor articular e cólica.', 'O vaso inflamado deixa o sangue sair.', 'Urina, creatinina e biópsia.', 'Rim, pulmão ou intestino atingido: internar. Febre: afastar meningococo.',
        function (c) { return alt(c, 'vitropressao') && !febre(c) && (sim(c, 'vomito_colica') || dias(c)); }),
      d('lupus_dermatomiosite', 'Lúpus ou dermatomiosite', 'moderada', 'Mancha nas bochechas com dor articular, ou pálpebra roxa e inchada com fraqueza.', 'A autoimunidade inflama a pele e o músculo.', 'Urina, creatinina, CPK e autoanticorpos.', 'Fraqueza para engolir ou rim alterado: internar. Se não, reumatologia.',
        function (c) { return dias(c) && sim(c, 'inchaco_face') && sim(c, 'placas_fixas') && !febre(c); }),
      d('sindrome_oral', 'Síndrome da alergia oral', 'leve', 'Coceira só na boca após fruta crua, em quem tem rinite. Cozida não dá.', 'A proteína da fruta parece a do pólen.', 'Clínico. Alergista confirma.', 'Anti-histamínico e evitar crua. Garganta, chiado ou placas: anafilaxia.',
        function (c) { return tem(c, 'atopia') && sim(c, 'gatilho_alimento') && nao(c, 'dispneia') && nao(c, 'placas_pele') && nor(c, 'via_aerea'); }),
      d('esofagite_impactacao', 'Esofagite eosinofílica com alimento parado', 'moderada', 'Atópico com comida entalada, aperto e saliva que não desce, sem placas.', 'O esôfago inflamado por alergia fica estreito.', 'Endoscopia com biópsia, na referência.', 'Não engole saliva: jejum e transferir.',
        function (c) { return tem(c, 'atopia') && sim(c, 'aperto_garganta') && sim(c, 'gatilho_alimento') && nao(c, 'placas_pele'); }),
      d('panico_globus', 'Crise de pânico ou bolo na garganta', 'leve', 'Aperto, formigamento e medo, com pele, SpO2 e pressão normais.', 'Respirar demais e contrair a garganta dão sensação de que fechou.', 'Exclusão, com observação.', 'Acalmar e observar. Pele, chiado ou pressão baixa mudam tudo.',
        function (c) { return sim(c, 'aperto_garganta') && nor(c, 'pele') && nor(c, 'via_aerea') && nor(c, 'ausculta_pulmonar') && acima(c, 'spo2', 95) && acima(c, 'pas', 99); })
    ] }
  ];
}());
