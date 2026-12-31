window.RR = window.RR || {}; RR.queixas = RR.queixas || {};

/* Dispneia no adulto: outros diagnósticos possíveis. Sem dose. A pista só acende com dado preenchido. */
(function () {
  'use strict';
  var Q = RR.queixas['dispneia'];
  if (!Q) { return; }
  function parte(c, k) { return (c && c[k]) || {}; }
  function sim(c, id) { return parte(c, 'r')[id] === 'sim'; }
  function op(c, id, v) { return parte(c, 'r')[id] === v; }
  function tem(c, id) { return parte(c, 'c')[id] === true; }
  function alt(c, id) { return parte(c, 'e')[id] === 'alterado'; }
  function nor(c, id) { return parte(c, 'e')[id] === 'normal'; }
  function num(v) { return typeof v === 'number' && isFinite(v) ? v : null; }
  function acima(c, k, n) { var v = num(parte(c, 'sv')[k]); return v !== null && v > n; }
  function abaixo(c, k, n) { var v = num(parte(c, 'sv')[k]); return v !== null && v < n; }
  function anos(c, n) { var i = num(parte(c, 'pac').idade); return i !== null && i >= n; }
  function mulher(c) { return parte(c, 'pac').sexo === 'F'; }
  function gestante(c) { return mulher(c) && parte(c, 'pac').gestante === true; }
  function febre(c) { return sim(c, 'febre') || acima(c, 'tax', 37.7); }
  function lento(c) { return op(c, 'inicio', 'semanas'); }
  function agudo(c) { return op(c, 'inicio', 'subito') || op(c, 'inicio', 'horas'); }
  function crepita(c) { return alt(c, 'ausculta_crepitacao'); }
  function d(id, nome, gravidade, pista, porque, confirma, conduta, quando) {
    var x = { id: id, nome: nome, gravidade: gravidade, pista: pista, porque: porque, confirma: confirma, conduta: conduta };
    if (quando) { x.quando = quando; }
    return x;
  }

  Q.outros = [
    { sistema: 'Cardiovascular', itens: [
      d('tamponamento', 'Tamponamento cardíaco', 'grave', 'Jugular cheia, pulmão limpo e pressão caindo. Câncer, diálise ou trauma.', 'O líquido aperta o coração, que não consegue encher.', 'Ultrassom à beira do leito mostra o derrame. Ecocardiograma na referência.', 'Sem diurético nem nitrato. Transferir já para drenagem.',
        function (c) { return alt(c, 'us_liquido_coracao') || (alt(c, 'jugulares') && nor(c, 'ausculta_crepitacao') && abaixo(c, 'pas', 100)); }),
      d('disseccao_aorta', 'Dissecção de aorta', 'grave', 'Dor que rasga ou vai para as costas, pulso ou pressão diferente entre os braços.', 'O rasgo pode abrir a valva aórtica ou sangrar para o pericárdio e a pleura.', 'Angiotomografia, só na referência. Radiografia normal não afasta.', 'Sem AAS e sem anticoagulante. Abrir dor torácica e transferir.',
        function (c) { return sim(c, 'dor_rasga') || alt(c, 'pulsos_pa_bracos'); }),
      d('miocardite', 'Miocardite', 'grave', 'Jovem com virose recente, cansaço desproporcional e taquicardia que não combina com a febre.', 'O músculo inflamado perde força e pode dar arritmia.', 'ECG e troponina. Ecocardiograma e ressonância na referência.', 'Monitorizar, pouco volume e transferir para cardiologia.',
        function (c) { return op(c, 'troponina', 'positiva') && febre(c); }),
      d('miocardiopatia_periparto', 'Miocardiopatia periparto', 'grave', 'Fim da gestação ou meses após o parto, com ortopneia e perna inchada.', 'O ventrículo esquerdo enfraquece nessa fase, sem doença prévia.', 'Ecocardiograma na referência. Ultrassom já mostra contração ruim.', 'Tratar a congestão, afastar embolia e transferir. Avisar a obstetrícia.',
        function (c) { return mulher(c) && (tem(c, 'puerperio') || gestante(c)) && (sim(c, 'piora_deitado') || crepita(c) || alt(c, 'us_coracao')); }),
      d('chagas_cronica', 'Cardiopatia chagásica crônica', 'moderada', 'Morou em casa de barro ou área rural endêmica. ECG com bloqueio de ramo direito e pulso lento.', 'O parasita deixa cicatriz no músculo e no sistema elétrico.', 'Sorologia para Chagas e ecocardiograma na referência.', 'Tratar como insuficiência cardíaca. Arritmia, bloqueio ou síncope: transferir.',
        function (c) { return op(c, 'ecg_resultado', 'arritmia') && (alt(c, 'us_coracao') || alt(c, 'edema_mmii') || abaixo(c, 'fc', 50)); }),
      d('estenose_aortica', 'Estenose aórtica', 'grave', 'Idoso com sopro sistólico que sobe ao pescoço, dor ou desmaio ao esforço.', 'A valva quase fechada limita o débito e eleva a pressão no pulmão.', 'Ecocardiograma na referência.', 'Evitar nitrato e queda de pressão. Sintomático precisa de cardiologia logo.',
        function (c) { return sim(c, 'estenose_aortica') || (anos(c, 60) && alt(c, 'ausculta_cardiaca') && sim(c, 'sincope')); }),
      d('estenose_mitral', 'Estenose mitral reumática', 'moderada', 'Mulher jovem ou gestante, febre reumática no passado, palpitação e escarro com sangue.', 'O átrio esquerdo não esvazia. Coração rápido encurta o enchimento e piora.', 'Ecocardiograma na referência.', 'Controlar a frequência com a cardiologia. Congestão ou gestação: transferir.',
        function (c) { return alt(c, 'ausculta_cardiaca') && (sim(c, 'hemoptise') || gestante(c)); }),
      d('insuf_valvar_aguda', 'Insuficiência mitral ou aórtica aguda', 'grave', 'Edema pulmonar súbito, com ou sem sopro novo, após infarto, endocardite ou dissecção.', 'O sangue volta para um átrio ou ventrículo que não teve tempo de dilatar.', 'Ecocardiograma na referência. O sopro pode ser curto ou faltar.', 'Suporte e transferência para cirurgia cardíaca.',
        function (c) { return alt(c, 'ausculta_cardiaca') && op(c, 'inicio', 'subito') && crepita(c); }),
      d('endocardite', 'Endocardite infecciosa', 'grave', 'Febre com sopro, prótese valvar, droga na veia ou cateter de diálise.', 'A vegetação destrói a valva e solta êmbolos, inclusive para o pulmão.', 'Hemoculturas antes do antibiótico, se estável. Ecocardiograma na referência.', 'Transferir para internação.',
        function (c) { return febre(c) && alt(c, 'ausculta_cardiaca'); }),
      d('trombose_protese', 'Trombose de prótese valvar', 'grave', 'Prótese mecânica, falhou o anticoagulante e o clique da valva sumiu.', 'O coágulo trava o disco e bloqueia a passagem do sangue.', 'INR e ecocardiograma na referência.', 'Transferir já para centro com cirurgia cardíaca.',
        function (c) { return tem(c, 'anticoagulante') && sim(c, 'parou_remedio') && alt(c, 'ausculta_cardiaca'); }),
      d('hipertensao_pulmonar', 'Hipertensão pulmonar', 'moderada', 'Cansaço que progride, desmaio ao esforço, jugular cheia e pulmão limpo.', 'O ventrículo direito empurra contra um pulmão de alta resistência.', 'Ecocardiograma e, depois, cateterismo na referência.', 'Afastar embolia. Estável: pneumologia ou cardiologia. Síncope: transferir.',
        function (c) { return lento(c) && alt(c, 'jugulares') && nor(c, 'ausculta_crepitacao'); }),
      d('miocardiopatia_hipertrofica', 'Miocardiopatia hipertrófica', 'moderada', 'Jovem com sopro que aumenta em pé, desmaio ao esforço ou morte súbita na família.', 'O músculo grosso relaxa mal e pode obstruir a saída do sangue.', 'ECG costuma alterar. Ecocardiograma na referência.', 'Evitar desidratar e evitar nitrato. Síncope: transferir.',
        function (c) { return alt(c, 'ausculta_cardiaca') && sim(c, 'sincope') && !anos(c, 50) && anos(c, 18); }),
      d('pericardite_constritiva', 'Pericardite constritiva', 'moderada', 'Jugular cheia, ascite e perna inchada com pulmão limpo. Tuberculose ou radioterapia.', 'O pericárdio endurecido não deixa o coração encher.', 'Ecocardiograma e tomografia na referência.', 'Aliviar a congestão com cuidado e encaminhar à cardiologia.',
        function (c) { return lento(c) && alt(c, 'jugulares') && alt(c, 'edema_mmii') && nor(c, 'ausculta_crepitacao'); }),
      d('takotsubo', 'Síndrome de Takotsubo', 'grave', 'Mulher após a menopausa, depois de estresse forte, com quadro igual a infarto.', 'A descarga de adrenalina atordoa a ponta do ventrículo.', 'Só o cateterismo separa do infarto, na referência.', 'Conduzir como síndrome coronariana e transferir.',
        function (c) { return mulher(c) && anos(c, 50) && op(c, 'ecg_resultado', 'isquemia'); }),
      d('cardiopatia_congenita', 'Cardiopatia congênita do adulto', 'moderada', 'Sopro desde criança, cianose antiga ou dedos em baqueta.', 'A comunicação entre as câmaras sobrecarrega o pulmão ou mistura sangue sem oxigênio.', 'Ecocardiograma na referência.', 'Evitar ar no acesso venoso. Cianose nova ou congestão: transferir.'),
      d('veia_cava_superior', 'Síndrome da veia cava superior', 'grave', 'Rosto e braços inchados, veias do tórax dilatadas, pior ao se curvar. Câncer ou cateter.', 'Tumor ou trombo impede o sangue de descer da cabeça.', 'Tomografia de tórax com contraste, na referência.', 'Cabeceira elevada, acesso fora do braço inchado e transferir. Estridor é urgência.',
        function (c) { return tem(c, 'cancer_ativo') && alt(c, 'jugulares') && !alt(c, 'edema_mmii'); })
    ] },
    { sistema: 'Respiratório e via aérea', itens: [
      d('anafilaxia', 'Anafilaxia', 'grave', 'Minutos após alimento, remédio ou picada, com placas, inchaço, chiado ou vômito.', 'O mediador fecha o brônquio e abre os vasos ao mesmo tempo.', 'É clínico. Não esperar exame.', 'Adrenalina IM na coxa e abrir o capítulo de reação alérgica.',
        function (c) { return sim(c, 'alergia_agora'); }),
      d('epiglotite', 'Epiglotite ou supraglotite', 'grave', 'Febre, dor forte ao engolir, baba, voz abafada e garganta quase normal.', 'A tampa da laringe incha e pode fechar a via aérea em horas.', 'Laringoscopia por quem saiba intubar, na referência.', 'Deixar sentado, não manipular a garganta e transferir com via aérea preparada.',
        function (c) { return febre(c) && (sim(c, 'estridor') || alt(c, 'via_aerea')); }),
      d('infeccao_cervical', 'Angina de Ludwig ou abscesso cervical profundo', 'grave', 'Dor de dente recente, assoalho da boca duro, língua elevada, trismo ou pescoço inchado.', 'A infecção empurra a língua para trás e pode descer ao mediastino.', 'Tomografia de pescoço e tórax na referência.', 'Via aérea primeiro, antibiótico e cirurgia. Transferir sentado.',
        function (c) { return febre(c) && alt(c, 'via_aerea'); }),
      d('estenose_traqueal', 'Estenose de traqueia', 'moderada', 'Estridor ao esforço semanas ou meses depois de intubação ou traqueostomia.', 'A cicatriz do tubo estreita a traqueia.', 'Broncoscopia ou tomografia na referência.', 'Estridor em repouso: transferir. Ao esforço: encaminhar rápido.',
        function (c) { return sim(c, 'estridor') && (lento(c) || tem(c, 'uti_por_asma')); }),
      d('tumor_via_aerea', 'Tumor de laringe ou de traqueia', 'grave', 'Fumante com rouquidão há semanas, perda de peso e estridor progressivo.', 'A massa reduz o calibre até faltar ar em repouso.', 'Laringoscopia e biópsia na referência.', 'Estridor em repouso: transferir antes de fechar.',
        function (c) { return tem(c, 'tabagismo') && sim(c, 'estridor') && lento(c); }),
      d('pregas_vocais', 'Obstrução laríngea induzível (disfunção de pregas vocais)', 'leve', 'Aperto na garganta, ruído ao inspirar, saturação normal e bombinha sem efeito.', 'As pregas vocais se fecham quando deveriam abrir.', 'Laringoscopia durante a crise, na referência.', 'Só após afastar anafilaxia e corpo estranho. Acalmar, treinar a respiração e encaminhar.',
        function (c) { return tem(c, 'asma') && op(c, 'resposta_bombinha', 'nao') && nor(c, 'ausculta_sibilos'); }),
      d('tuberculose', 'Tuberculose pulmonar', 'moderada', 'Tosse por 3 semanas ou mais, febre à tarde, suor noturno e emagrecimento.', 'A infecção lenta destrói o pulmão e pode encher a pleura.', 'Teste rápido molecular ou baciloscopia do escarro e radiografia.', 'Máscara, isolamento e notificação. SpO2 baixa ou hemoptise importante: internar.',
        function (c) { return lento(c) && (sim(c, 'hemoptise') || (sim(c, 'tosse_secrecao') && febre(c))); }),
      d('cancer_pulmao', 'Câncer de pulmão ou metástase', 'moderada', 'Fumante, emagrecimento, hemoptise ou pneumonia que volta no mesmo lugar.', 'O tumor tapa o brônquio, espalha pelos linfáticos ou enche a pleura.', 'Radiografia e tomografia. Biópsia na referência.', 'Estável: encaminhar com prioridade. Hipoxemia ou obstrução: transferir.',
        function (c) { return tem(c, 'tabagismo') && (sim(c, 'hemoptise') || (lento(c) && alt(c, 'murmurio_unilateral'))); }),
      d('bronquiectasia', 'Bronquiectasia infectada', 'moderada', 'Catarro abundante todo dia há anos, que aumentou. Tuberculose prévia.', 'O brônquio dilatado não limpa a secreção e infecta de novo.', 'Tomografia de tórax. Cultura do escarro.', 'Tratar a infecção e fisioterapia. Hipoxemia ou muito sangue: transferir.',
        function (c) { return sim(c, 'secrecao_purulenta') && lento(c); }),
      d('fibrose_pulmonar', 'Fibrose ou outra doença intersticial', 'moderada', 'Mais de 50 anos, cansaço em meses, tosse seca, crepitação em velcro e baqueteamento.', 'O pulmão endurece e o oxigênio atravessa mal a parede.', 'Tomografia de alta resolução na referência.', 'Estável: pneumologia. Piora em dias: transferir e afastar infecção e embolia.',
        function (c) { return anos(c, 50) && lento(c) && alt(c, 'crepitacao_bilateral') && nor(c, 'jugulares'); }),
      d('sara', 'Síndrome do desconforto respiratório agudo', 'grave', 'Hipoxemia que não cede ao oxigênio, dias após sepse, aspiração, trauma ou pancreatite.', 'O capilar fica poroso e o alvéolo se enche, sem culpa do coração.', 'Infiltrado bilateral na imagem e gasometria.', 'Oxigênio, tratar a causa e transferir para UTI.',
        function (c) { return febre(c) && alt(c, 'crepitacao_bilateral') && abaixo(c, 'spo2', 90); }),
      d('empiema_abscesso', 'Empiema ou abscesso pulmonar', 'grave', 'Pneumonia que não melhora, febre persistente, hálito fétido ou base muda.', 'O pus fechado não recebe antibiótico suficiente.', 'Radiografia e ultrassom. Punção confirma o empiema.', 'Antibiótico e transferência. Empiema precisa de dreno.',
        function (c) { return febre(c) && (alt(c, 'us_derrame') || alt(c, 'macicez') || op(c, 'rx_torax', 'derrame')); }),
      d('aspiracao', 'Pneumonite ou pneumonia aspirativa', 'moderada', 'Vômito com sonolência, AVC, convulsão ou álcool, e piora em horas.', 'O ácido queima o alvéolo; depois as bactérias da boca podem infectar.', 'História e radiografia, que pode demorar a alterar.', 'Aspirar, oxigênio e observar. Antibiótico só se houver sinal de infecção.',
        function (c) { return tem(c, 'avc_previo') && (sim(c, 'engasgo') || (crepita(c) && nor(c, 'crepitacao_bilateral'))); }),
      d('atelectasia', 'Atelectasia', 'moderada', 'Pós-operatório, acamado ou tampão de muco, com um lado de murmúrio baixo.', 'O brônquio tapado deixa o alvéolo murchar.', 'Radiografia com perda de volume e desvio para o lado doente.', 'Analgesia, sentar, fisioterapia. Pulmão inteiro fechado: transferir.',
        function (c) { return tem(c, 'imobilizacao_cirurgia') && alt(c, 'murmurio_unilateral'); }),
      d('hemorragia_alveolar', 'Hemorragia alveolar', 'grave', 'Hipoxemia, infiltrado bilateral e queda da hemoglobina. A hemoptise pode faltar.', 'O capilar inflamado sangra para o alvéolo: vasculite, lúpus ou anticoagulante.', 'Hemograma seriado, urina e função renal. Broncoscopia na referência.', 'Suspender anticoagulante com a referência e transferir para UTI.',
        function (c) { return sim(c, 'hemoptise') && (alt(c, 'crepitacao_bilateral') || tem(c, 'anticoagulante')); }),
      d('pneumomediastino', 'Pneumomediastino', 'moderada', 'Jovem após asma, vômito ou droga inalada, com ar que estala no pescoço.', 'O alvéolo rompe e o ar caminha até o mediastino.', 'Radiografia; tomografia na referência.', 'Após vômito forte ou com febre, pensar em rotura do esôfago e transferir.',
        function (c) { return alt(c, 'enfisema_subcutaneo'); }),
      d('hipoventilacao_obesidade', 'Hipoventilação da obesidade', 'moderada', 'Obesidade importante, ronco, sonolência de dia e saturação baixa crônica.', 'O peso limita o tórax e o cérebro tolera gás carbônico alto.', 'Gasometria e polissonografia na referência.', 'Oxigênio titulado. Sonolência nova: ventilação e transferência.'),
      d('pneumoconiose', 'Silicose ou outra pneumoconiose', 'moderada', 'Trabalho com jateamento, pedra, mineração, cerâmica ou amianto.', 'A poeira cicatriza o pulmão e facilita a tuberculose.', 'História de trabalho, radiografia e tomografia.', 'Pesquisar tuberculose, afastar da exposição, notificar e encaminhar.'),
      d('pneumonite_hipersensibilidade', 'Pneumonite de hipersensibilidade', 'moderada', 'Falta de ar horas após contato com pássaro, mofo, feno ou galpão, e melhora longe dali.', 'A reação à poeira orgânica inflama o alvéolo.', 'Tomografia na referência. A exposição é a chave.', 'Afastar da exposição e encaminhar. Hipoxemia: internar.'),
      d('trauma_torax', 'Hemotórax, contusão pulmonar ou fratura de costelas', 'grave', 'Trauma, dor localizada, base muda ou parte do tórax que afunda ao inspirar.', 'Sangue comprime o pulmão; a dor impede respirar fundo.', 'Radiografia e ultrassom. A contusão piora em 24 a 48 horas.', 'Analgesia e oxigênio. Hemotórax ou tórax instável: dreno e transferência.')
    ] },
    { sistema: 'Infeccioso', itens: [
      d('pneumocistose', 'Pneumocistose', 'grave', 'HIV sem tratamento ou imunossupressão, tosse seca, semanas de cansaço e queda ao andar.', 'O fungo ocupa o alvéolo e atrapalha a troca, com ausculta quase normal.', 'Radiografia ou tomografia, DHL e escarro ou lavado. Teste rápido de HIV.', 'Hipoxemia: internar e tratar sem esperar a confirmação.',
        function (c) { return tem(c, 'imunossupressao') && (abaixo(c, 'spo2', 94) || lento(c)); }),
      d('dengue_grave', 'Dengue grave com derrame ou choque', 'grave', 'Febre que baixou, dor abdominal, vômito, sangramento ou base do pulmão muda.', 'O plasma vaza para a pleura e o abdome. Volume demais também encharca.', 'Hematócrito, plaquetas e ultrassom. NS1 ou sorologia sem atrasar.', 'Volume pelo protocolo do Ministério, sem AINE, e transferir.',
        function (c) { return febre(c) && sim(c, 'sangramento'); }),
      d('leptospirose', 'Leptospirose com hemorragia pulmonar', 'grave', 'Enchente, esgoto ou rato, dor na panturrilha, icterícia e escarro com sangue.', 'A bactéria lesa capilares do pulmão e o rim.', 'Creatinina, potássio, plaquetas e radiografia. Sorologia depois.', 'Antibiótico precoce, cautela com volume, notificar e transferir para UTI.',
        function (c) { return febre(c) && sim(c, 'hemoptise'); }),
      d('hantavirose', 'Hantavirose cardiopulmonar', 'grave', 'Limpou galpão, paiol ou mata com rato silvestre. Febre e, em dias, falta de ar rápida.', 'O vírus deixa o capilar do pulmão poroso e deprime o coração.', 'Hematócrito alto e plaquetas baixas. Sorologia no laboratório de referência.', 'Pouco volume, notificar já e transferir para UTI.',
        function (c) { return febre(c) && alt(c, 'crepitacao_bilateral') && (abaixo(c, 'spo2', 92) || abaixo(c, 'pas', 100)); }),
      d('malaria_grave', 'Malária grave', 'grave', 'Febre após viagem à Amazônia ou à África, com calafrio, anemia ou icterícia.', 'O parasita entope capilares; dá acidose, anemia e edema pulmonar.', 'Gota espessa ou teste rápido, repetidos se negativos.', 'Tratamento urgente pela referência de malária, notificar e transferir.'),
      d('chagas_aguda', 'Doença de Chagas aguda', 'grave', 'Febre prolongada, rosto inchado e contato com açaí ou caldo de cana sem preparo seguro.', 'O parasita inflama o miocárdio e o pericárdio.', 'Pesquisa direta do parasita no sangue. ECG e ecocardiograma.', 'Notificar já e transferir. Tratamento específico com a infectologia.',
        function (c) { return febre(c) && (alt(c, 'us_liquido_coracao') || alt(c, 'us_coracao')); }),
      d('micose_endemica', 'Paracoccidioidomicose ou histoplasmose', 'moderada', 'Trabalhador rural com lesão na boca, ou visita a caverna e galinheiro.', 'O fungo inalado inflama o pulmão e pode espalhar.', 'Pesquisa do fungo, sorologia ou antígeno. Tomografia na referência.', 'Estável: infectologia. Hipoxemia ou imunossupressão: internar.',
        function (c) { return lento(c) && febre(c) && !tem(c, 'insuf_cardiaca'); }),
      d('esquistossomose_pulmonar', 'Hipertensão pulmonar por esquistossomose', 'moderada', 'Veio de área endêmica, baço grande, varizes e cansaço progressivo.', 'Os ovos chegam ao pulmão e fecham os pequenos vasos.', 'Ecocardiograma e exame parasitológico ou sorologia.', 'Encaminhar. Síncope ou hipoxemia: transferir.'),
      d('loeffler', 'Verminose pulmonar ou eosinofilia pulmonar', 'leve', 'Tosse seca e chiado novo com eosinófilos altos. Corticoide pode espalhar o estrongiloides.', 'A larva passa pelo pulmão e atrai eosinófilos.', 'Hemograma e parasitológico de fezes seriado.', 'Tratar o verme e reavaliar. Imunossuprimido grave: internar.',
        function (c) { return tem(c, 'corticoide_cronico') && alt(c, 'ausculta_sibilos') && febre(c); }),
      d('difteria', 'Difteria', 'grave', 'Vacina atrasada, placa cinza aderida na garganta e pescoço muito inchado.', 'A membrana fecha a via aérea e a toxina atinge o coração.', 'Cultura com pesquisa de toxina, na referência.', 'Isolar, notificar já e transferir. O soro não espera a cultura.')
    ] },
    { sistema: 'Neurológico e muscular', itens: [
      d('guillain_barre', 'Síndrome de Guillain-Barré', 'grave', 'Fraqueza que sobe das pernas, reflexos sumidos, semanas após diarreia ou virose.', 'O nervo inflamado para de comandar o diafragma.', 'Exame clínico. Liquor e eletroneuromiografia na referência.', 'Vigiar capacidade vital e tosse, não só a SpO2. Transferir para UTI.',
        function (c) { return sim(c, 'fraqueza'); }),
      d('crise_miastenica', 'Crise miastênica', 'grave', 'Pálpebra caída, visão dupla, voz fanha e engasgo que pioram com o uso.', 'O sinal do nervo não chega ao músculo, que cansa.', 'Exame clínico. Anticorpos e eletroneuromiografia na referência.', 'Rever remédios que pioram, preparar via aérea e transferir para UTI.',
        function (c) { return sim(c, 'fraqueza') && (sim(c, 'engasgo') || alt(c, 'via_aerea')); }),
      d('ela', 'Esclerose lateral amiotrófica ou distrofia muscular', 'moderada', 'Fraqueza e atrofia em meses, engasgo e falta de ar deitado.', 'O diafragma enfraquece aos poucos.', 'Eletroneuromiografia e função pulmonar na referência.', 'Falta de ar em repouso: ventilação e transferência. Conversar sobre os desejos do paciente.',
        function (c) { return sim(c, 'fraqueza') && lento(c); }),
      d('lesao_medular', 'Lesão da medula cervical', 'grave', 'Trauma ou dor cervical, fraqueza nos quatro membros, nível de sensibilidade.', 'O diafragma depende de C3 a C5; abaixo disso falha a tosse.', 'Tomografia e ressonância na referência.', 'Alinhar a coluna, apoiar a ventilação e transferir.',
        function (c) { return sim(c, 'fraqueza') && agudo(c); }),
      d('botulismo', 'Botulismo', 'grave', 'Visão dupla, boca seca e fraqueza que desce, após conserva caseira ou ferida.', 'A toxina bloqueia a acetilcolina no nervo.', 'Clínico. Toxina no laboratório de referência.', 'Notificar já, pedir o soro e transferir para UTI.',
        function (c) { return sim(c, 'fraqueza') && sim(c, 'engasgo'); }),
      d('avc_tronco', 'AVC de tronco ou catástrofe cerebral', 'grave', 'Início súbito com rebaixamento, engasgo, vertigem, déficit ou respiração irregular.', 'O centro que comanda a respiração fica no tronco cerebral.', 'Tomografia sem contraste na referência. Glicemia antes.', 'Proteger a via aérea, marcar a hora do início e acionar a rede de AVC.',
        function (c) { return op(c, 'inicio', 'subito') && alt(c, 'neurologico') && sim(c, 'fraqueza'); }),
      d('tetano', 'Tétano', 'grave', 'Boca que não abre, rigidez e espasmo com barulho. Vacina atrasada e ferida.', 'A toxina tira o freio do músculo, inclusive o da laringe.', 'É clínico.', 'Ambiente calmo, imunoglobulina ou soro, notificar e transferir para UTI.'),
      d('paralisia_diafragma', 'Paralisia do diafragma', 'moderada', 'Falta de ar que piora deitado ou na água, após cirurgia do tórax ou pescoço.', 'O nervo frênico lesado deixa o diafragma subir ao inspirar.', 'Radiografia com cúpula alta; ultrassom mostra o movimento.', 'Um lado e estável: encaminhar. Dois lados: transferir.',
        function (c) { return sim(c, 'piora_deitado') && nor(c, 'ausculta_crepitacao') && nor(c, 'jugulares'); })
    ] },
    { sistema: 'Metabólico, endócrino e renal', itens: [
      d('tireotoxicose', 'Hipertireoidismo ou crise tireotóxica', 'moderada', 'Tremor, emagrecimento, calor, bócio e pulso muito rápido. Febre e confusão são crise.', 'O hormônio aumenta o gasto de oxigênio e enfraquece o músculo.', 'TSH e T4 livre. ECG procura fibrilação atrial.', 'Estável: iniciar encaminhamento. Febre, confusão ou IC: transferir.',
        function (c) { return acima(c, 'fc', 110) && op(c, 'ecg_resultado', 'arritmia') && lento(c); }),
      d('hipotireoidismo_grave', 'Hipotireoidismo grave', 'grave', 'Sonolência, frio, pulso lento, pele grossa e tireoide operada ou sem remédio.', 'O estímulo para respirar cai e pode haver derrame.', 'TSH e T4 livre. Glicemia e sódio.', 'Aquecer sem calor intenso, apoiar a ventilação e transferir.',
        function (c) { return abaixo(c, 'fc', 60) && alt(c, 'neurologico') && abaixo(c, 'tax', 35.5); }),
      d('disturbio_eletrolitico', 'Potássio, fósforo ou magnésio muito baixos', 'grave', 'Fraqueza após vômito, diurético, desnutrição ou volta a comer depois de jejum longo.', 'Sem esses íons o músculo da respiração não contrai bem.', 'Eletrólitos. ECG mostra onda U ou arritmia.', 'Monitorizar e repor com exame. Fraqueza respiratória: transferir.',
        function (c) { return sim(c, 'fraqueza') && tem(c, 'furosemida_uso'); }),
      d('sobrecarga_renal', 'Congestão por insuficiência renal ou glomerulonefrite', 'grave', 'Urina pouca, escura ou espumosa, pressão alta e rosto inchado. Diálise perdida.', 'O rim não elimina água e o pulmão recebe o excesso.', 'Creatinina, potássio, urina e ECG.', 'Potássio alto primeiro. Congestão sem urina precisa de diálise: transferir.',
        function (c) { return (tem(c, 'drc') || tem(c, 'dialise')) && (crepita(c) || alt(c, 'edema_mmii')); }),
      d('sindrome_nefrotica', 'Síndrome nefrótica', 'moderada', 'Inchaço de rosto e pernas com urina espumosa. Dor súbita sugere embolia.', 'A perda de proteína deixa líquido vazar e facilita trombose.', 'Proteína na urina, albumina e creatinina.', 'Afastar embolia. Estável: nefrologia. Derrame com hipoxemia: internar.',
        function (c) { return alt(c, 'us_derrame') && alt(c, 'edema_mmii') && nor(c, 'jugulares'); })
    ] },
    { sistema: 'Hematológico', itens: [
      d('sindrome_toracica_aguda', 'Síndrome torácica aguda da doença falciforme', 'grave', 'Falciforme com febre, dor no peito, tosse ou queda da saturação.', 'As hemácias em foice entopem o pulmão; infecção e gordura da medula pioram.', 'Radiografia com infiltrado novo e hemograma.', 'Oxigênio, analgesia, antibiótico e transferir. Pode precisar de transfusão.'),
      d('reacao_transfusional', 'Lesão ou sobrecarga pela transfusão', 'grave', 'Falta de ar durante a transfusão ou até 6 a 12 horas depois.', 'Pode ser volume demais ou anticorpo que inflama o capilar pulmonar.', 'Radiografia. Pressão alta e jugular cheia falam de sobrecarga.', 'Parar a transfusão, oxigênio, avisar o banco de sangue e transferir.'),
      d('hemolise', 'Anemia hemolítica aguda', 'grave', 'Palidez com olho amarelo e urina escura, após remédio, infecção ou transfusão.', 'As hemácias se rompem rápido e sobra pouco transporte de oxigênio.', 'Hemoglobina, reticulócitos, bilirrubina indireta, DHL e Coombs.', 'Suspender o gatilho, hidratar com critério e transferir.',
        function (c) { return alt(c, 'mucosas_palidas') && agudo(c) && op(c, 'sangramento', 'nao'); }),
      d('leucostase', 'Leucemia com leucostase', 'grave', 'Palidez, manchas roxas, febre e leucócitos muito altos, com confusão ou hipoxemia.', 'O excesso de células trava a circulação do pulmão e do cérebro.', 'Hemograma.', 'Evitar transfusão de hemácias sem a hematologia e transferir já.',
        function (c) { return alt(c, 'mucosas_palidas') && febre(c); })
    ] },
    { sistema: 'Tóxico, medicamentoso e animais peçonhentos', itens: [
      d('metemoglobinemia', 'Metemoglobinemia', 'grave', 'Pele cinza-azulada, saturação perto de 85% que não sobe. Dapsona, nitrito ou anestésico local.', 'O ferro da hemoglobina muda e deixa de carregar oxigênio.', 'Sangue cor de chocolate. Cooximetria na referência.', 'Suspender o agente, oxigênio e ligar para o centro de toxicologia. Lembrar de G6PD.',
        function (c) { return alt(c, 'cianose') && nor(c, 'ausculta_crepitacao') && nor(c, 'ausculta_sibilos'); }),
      d('fumaca_cianeto', 'Queimadura inalatória ou cianeto', 'grave', 'Incêndio fechado, fuligem no nariz, rouquidão, confusão ou choque.', 'O calor incha a garganta; o cianeto impede a célula de usar oxigênio.', 'Lactato alto na referência. Via aérea se avalia no exame.', 'Oxigênio a 100%, intubação precoce se edema, toxicologia e transferência.',
        function (c) { return sim(c, 'fumaca_gas') && (alt(c, 'via_aerea') || alt(c, 'neurologico') || sim(c, 'estridor')); }),
      d('gas_irritante', 'Pneumonite por cloro ou outro gás irritante', 'moderada', 'Misturou água sanitária com outro produto, com tosse, ardor nos olhos e chiado.', 'O gás queima a mucosa; o edema pode vir horas depois.', 'História, SpO2 e radiografia se houver sintoma.', 'Sair do local, oxigênio, broncodilatador e observar. Hipoxemia: transferir.',
        function (c) { return sim(c, 'fumaca_gas') && alt(c, 'ausculta_sibilos'); }),
      d('salicilato', 'Intoxicação por AAS', 'grave', 'Respiração funda, zumbido, vômito e confusão após muito AAS.', 'O AAS estimula o centro respiratório e gera ácido.', 'Gasometria e dosagem na referência.', 'Não sedar sem necessidade. Toxicologia e transferência; pode precisar de diálise.',
        function (c) { return alt(c, 'respiracao_funda') && alt(c, 'neurologico'); }),
      d('organofosforado', 'Intoxicação por organofosforado ou carbamato', 'grave', 'Lavoura ou chumbinho, pupila pequena, muita saliva, suor, diarreia e chiado.', 'Sobra acetilcolina: o brônquio enche de secreção e o músculo falha.', 'Clínico. Colinesterase ajuda depois.', 'Proteger-se, retirar a roupa, aspirar, atropina e transferir com a toxicologia.'),
      d('opioide', 'Depressão respiratória por opioide ou sedativo', 'grave', 'Respira devagar, sonolento, pupila pequena no opioide.', 'O remédio apaga o comando de respirar.', 'Clínico, com resposta à naloxona no opioide. Glicemia para todos.', 'Ventilar primeiro. Naloxona se opioide e observar: o efeito pode voltar.',
        function (c) { return abaixo(c, 'fr', 12); }),
      d('cocaina_crack', 'Pulmão do crack ou edema por cocaína', 'grave', 'Uso de crack ou cocaína, dor no peito, escarro com sangue ou chiado.', 'Queima, contrai vasos e pode romper alvéolos.', 'ECG, radiografia e troponina.', 'Evitar betabloqueador na intoxicação. Hipoxemia ou isquemia: transferir.'),
      d('pneumonite_medicamentosa', 'Pneumonite por medicamento ou radioterapia', 'moderada', 'Amiodarona, metotrexato, nitrofurantoína, quimioterapia ou imunoterapia, e tosse seca.', 'O remédio inflama ou cicatriza o interstício.', 'Tomografia e exclusão de infecção na referência.', 'Falar com quem prescreveu antes de suspender. Hipoxemia: internar.',
        function (c) { return tem(c, 'cancer_ativo') && alt(c, 'crepitacao_bilateral'); }),
      d('ticagrelor', 'Falta de ar por ticagrelor', 'leve', 'Stent ou infarto recente, sensação leve e passageira, exame e SpO2 normais.', 'O remédio aumenta a adenosina, que estimula a sensação de falta de ar.', 'Exclusão: ECG, saturação e exame normais.', 'Não parar por conta própria: o stent pode fechar. Combinar a troca com a cardiologia.',
        function (c) { return tem(c, 'cardiopatia') && nor(c, 'ausculta_crepitacao') && op(c, 'ecg_resultado', 'normal') && acima(c, 'spo2', 94); }),
      d('broncoespasmo_remedio', 'Broncoespasmo por betabloqueador ou anti-inflamatório', 'moderada', 'Asmático que começou betabloqueador, colírio de timolol, AAS ou anti-inflamatório.', 'O betabloqueador tira a defesa do brônquio; o AINE aumenta leucotrienos.', 'Clínico, pela relação com o remédio.', 'Tratar como asma, suspender com segurança e registrar.',
        function (c) { return alt(c, 'ausculta_sibilos') && tem(c, 'asma') && (tem(c, 'betabloqueador') || tem(c, 'alergia_aas')); }),
      d('evali', 'Lesão pulmonar por cigarro eletrônico', 'grave', 'Uso de vape nas últimas semanas, tosse, febre, vômito e saturação baixa.', 'O aerossol inflama o alvéolo.', 'Imagem com infiltrado bilateral e exclusão de infecção.', 'Parar o uso. Hipoxemia: internar.'),
      d('peconhentos', 'Cobra coral, cascavel ou escorpião', 'grave', 'Picada, pálpebra caída e fraqueza; no escorpião, vômito, suor e congestão.', 'O veneno da coral e da cascavel paralisa. O do escorpião solta adrenalina e lesa o coração.', 'Clínico. ECG, CPK e coagulação conforme o animal.', 'Ligar para o CIATox, soro específico no polo e transferir com via aérea vigiada.')
    ] },
    { sistema: 'Digestivo', itens: [
      d('ascite_tensa', 'Ascite volumosa ou hidrotórax hepático', 'moderada', 'Cirrose, barriga tensa e pior ao deitar. Derrame, em geral à direita.', 'O líquido empurra o diafragma e pode atravessar para a pleura.', 'Ultrassom e punção do líquido.', 'Puncionar e afastar infecção. Febre, dor ou confusão: internar.'),
      d('hepatopulmonar', 'Síndrome hepatopulmonar', 'moderada', 'Cirrótico com saturação baixa que piora sentado, sem outra causa.', 'Vasos dilatados no pulmão deixam o sangue passar sem oxigenar.', 'Gasometria e ecocardiograma com contraste de bolhas, na referência.', 'Oxigênio e avaliação para transplante.'),
      d('hernia_hiatal', 'Hérnia hiatal volumosa ou hérnia diafragmática', 'moderada', 'Falta de ar após comer, ruído intestinal no tórax ou trauma antigo.', 'O estômago sobe, ocupa espaço e pode torcer.', 'Radiografia com nível dentro do tórax; tomografia na referência.', 'Dor forte com vômito sem conteúdo: sonda com cuidado e cirurgia.'),
      d('refluxo_aspirativo', 'Refluxo com tosse ou chiado', 'leve', 'Queimação, tosse ao deitar e gosto ácido, com exame normal.', 'O ácido irrita a laringe e estimula o reflexo do brônquio.', 'Clínico. Endoscopia se houver alarme.', 'Só depois de afastar coração. Medidas de refluxo e UBS.')
    ] },
    { sistema: 'Ginecológico e obstétrico', itens: [
      d('pre_eclampsia_edema', 'Pré-eclâmpsia com edema pulmonar', 'grave', 'Gestante ou puérpera com pressão alta, dor de cabeça ou dor em cima à direita.', 'O capilar vaza e o coração empurra contra pressão alta.', 'Pressão, proteína na urina, plaquetas, enzimas e creatinina.', 'Tratar a pressão, magnésio pelo protocolo e transferir para maternidade.',
        function (c) { return mulher(c) && (gestante(c) || tem(c, 'puerperio')) && (acima(c, 'pas', 139) || acima(c, 'pad', 89)); }),
      d('embolia_amniotica', 'Embolia por líquido amniótico', 'grave', 'Colapso súbito no parto ou logo depois, com hipoxemia e sangramento.', 'O líquido amniótico dispara reação que trava o pulmão e consome a coagulação.', 'Clínico, por exclusão.', 'Reanimar, chamar obstetrícia e sangue, transferir para UTI.',
        function (c) { return mulher(c) && tem(c, 'puerperio') && op(c, 'inicio', 'subito') && abaixo(c, 'pas', 90); }),
      d('dispneia_gestacao', 'Falta de ar fisiológica da gestação', 'leve', 'Gestante, começo gradual, estável, sem tosse nem dor, com vitais e exame normais.', 'A progesterona faz respirar mais fundo desde cedo.', 'Exclusão: SpO2, pulso, pernas e pulmão normais.', 'Orientar e manter pré-natal. Início súbito ou SpO2 baixa não é fisiológico.',
        function (c) { return gestante(c) && lento(c) && acima(c, 'spo2', 95) && nor(c, 'ausculta_crepitacao'); }),
      d('hiperestimulacao', 'Síndrome de hiperestimulação ovariana', 'grave', 'Tratamento para engravidar, barriga inchada, ganho rápido de peso e pouca urina.', 'O líquido sai do vaso para o abdome e a pleura; o sangue fica espesso.', 'Ultrassom, hematócrito, creatinina e beta-hCG.', 'Avisar a reprodução. Dispneia ou pouca urina: internar e prevenir trombose.',
        function (c) { return mulher(c) && anos(c, 18) && !anos(c, 50) && alt(c, 'us_derrame') && nor(c, 'jugulares') && !febre(c); })
    ] },
    { sistema: 'Reumatológico, parede e outros', itens: [
      d('colagenose', 'Lúpus, esclerodermia ou vasculite no pulmão', 'moderada', 'Dor articular, mancha na face, Raynaud, pele dura ou sinusite com sangue.', 'A autoimunidade inflama pleura, interstício ou capilar.', 'Urina, creatinina, autoanticorpos e tomografia na referência.', 'Hemoptise, hipoxemia ou rim alterado: transferir. Estável: reumatologia.'),
      d('embolia_gordurosa', 'Embolia gordurosa', 'grave', 'Fratura de osso longo há 1 a 3 dias, confusão e pontos roxos no tronco.', 'A gordura da medula chega ao pulmão e ao cérebro.', 'Clínico. Imagem do tórax para afastar outras causas.', 'Oxigênio, imobilizar a fratura e transferir para UTI.',
        function (c) { return sim(c, 'operou_recente') && alt(c, 'neurologico'); }),
      d('cifoescoliose', 'Cifoescoliose ou espondilite com tórax rígido', 'moderada', 'Deformidade antiga, respiração curta e sonolência pela manhã.', 'O tórax duro expande pouco e retém gás carbônico.', 'Radiografia, função pulmonar e gasometria.', 'Oxigênio titulado. Sonolência: ventilação e transferência.'),
      d('descondicionamento', 'Descondicionamento físico ou obesidade', 'leve', 'Cansa só ao esforço, recupera rápido, tudo normal em repouso e ao caminhar.', 'O músculo sem treino pede mais ventilação para o mesmo esforço.', 'Exclusão: hemograma, ECG, saturação ao caminhar.', 'Casa, atividade gradual e UBS.',
        function (c) { return lento(c) && acima(c, 'spo2', 95) && nor(c, 'ausculta_crepitacao') && nor(c, 'ausculta_sibilos') && nor(c, 'mucosas_palidas') && op(c, 'ecg_resultado', 'normal'); })
    ] }
  ];
}());
