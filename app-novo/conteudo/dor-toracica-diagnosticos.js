window.RR = window.RR || {}; RR.queixas = RR.queixas || {};

/* Dor torácica no adulto: outros diagnósticos possíveis. Sem dose. A pista só acende com dado preenchido. */
(function () {
  'use strict';
  var Q = RR.queixas['dor-toracica'];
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
  function jovem(c, n) { var i = num(parte(c, 'pac').idade); return i !== null && i < n; }
  function mulher(c) { return parte(c, 'pac').sexo === 'F'; }
  function gestante(c) { return mulher(c) && parte(c, 'pac').gestante === true; }
  function febre(c) { return sim(c, 'febre_tosse') || acima(c, 'tax', 37.7); }
  function ecgIsq(c) { return op(c, 'ecg_resultado', 'supra') || op(c, 'ecg_resultado', 'infra_t') || op(c, 'ecg_repetido', 'mudou'); }
  function d(id, nome, gravidade, pista, porque, confirma, conduta, quando) {
    var x = { id: id, nome: nome, gravidade: gravidade, pista: pista, porque: porque, confirma: confirma, conduta: conduta };
    if (quando) { x.quando = quando; }
    return x;
  }

  Q.outros = [
    { sistema: 'Cardiovascular', itens: [
      d('tamponamento', 'Tamponamento cardíaco', 'grave', 'Jugular cheia, bulha abafada, pulmão limpo e pressão caindo.', 'O líquido aperta o coração, que não enche.', 'Ultrassom à beira do leito. Ecocardiograma na referência.', 'Sem diurético nem nitrato. Transferir já para drenagem.',
        function (c) { return alt(c, 'jugulares') && (alt(c, 'ausculta_cardiaca') || abaixo(c, 'pas', 100)) && nor(c, 'ausculta_pulmonar'); }),
      d('aneurisma_toracico', 'Aneurisma de aorta torácica em expansão', 'grave', 'Dor nas costas, rouquidão ou dificuldade para engolir, com mediastino largo.', 'A aorta dilatada estica a parede e comprime o que está ao lado.', 'Angiotomografia na referência.', 'Controlar dor e pressão. Transferir para cirurgia vascular ou cardíaca.',
        function (c) { return op(c, 'rx_torax', 'mediastino') || (tem(c, 'aorta_conhecida') && op(c, 'irradia', 'dorso')); }),
      d('hematoma_aorta', 'Hematoma intramural ou úlcera da aorta', 'grave', 'Idoso hipertenso com dor igual à da dissecção.', 'O sangue entra na parede da aorta sem abrir um canal, mas pode virar dissecção.', 'Angiotomografia na referência.', 'Conduzir como dissecção: sem anticoagulante e transferir.',
        function (c) { return anos(c, 60) && tem(c, 'has') && op(c, 'irradia', 'dorso') && op(c, 'inicio', 'subito'); }),
      d('estenose_aortica', 'Estenose aórtica', 'grave', 'Sopro sistólico que sobe ao pescoço, com aperto, desmaio ou cansaço ao esforço.', 'O músculo grosso pede mais oxigênio do que a coronária entrega.', 'Ecocardiograma na referência.', 'Evitar nitrato e hipotensão. Com sintoma, cardiologia logo; síncope: transferir.',
        function (c) { return anos(c, 60) && alt(c, 'ausculta_cardiaca') && (sim(c, 'esforco') || sim(c, 'sincope')); }),
      d('miocardiopatia_hipertrofica', 'Miocardiopatia hipertrófica', 'moderada', 'Jovem com dor ou desmaio ao esforço, sopro ou morte súbita na família.', 'O músculo grosso aperta os vasos pequenos e pode obstruir a saída.', 'ECG com voltagem alta e T invertida. Ecocardiograma na referência.', 'Suspender esporte e encaminhar. Síncope: transferir.',
        function (c) { return jovem(c, 45) && (sim(c, 'sincope') || sim(c, 'esforco')) && (alt(c, 'ausculta_cardiaca') || op(c, 'ecg_resultado', 'infra_t')); }),
      d('takotsubo', 'Síndrome de Takotsubo', 'grave', 'Mulher após a menopausa, depois de luto ou susto, com ECG de infarto.', 'A descarga de adrenalina atordoa a ponta do ventrículo.', 'Só o cateterismo separa do infarto, na referência.', 'Conduzir como infarto e transferir.',
        function (c) { return mulher(c) && anos(c, 50) && ecgIsq(c); }),
      d('disseccao_coronaria', 'Dissecção espontânea de coronária', 'grave', 'Mulher jovem ou no pós-parto, sem fator de risco, com ECG ou troponina alterados.', 'A parede da coronária se separa e fecha a luz.', 'Cateterismo na referência.', 'Conduzir como infarto. Avisar a suspeita antes do trombolítico.',
        function (c) { return mulher(c) && jovem(c, 55) && ecgIsq(c); }),
      d('vasoespasmo', 'Angina vasoespástica', 'moderada', 'Dor em repouso, de madrugada, com supra que some quando a dor passa. Fumante ou triptano.', 'A coronária contrai e fecha por minutos.', 'ECG com dor e sem dor. Cateterismo na referência.', 'Tratar como síndrome coronariana até afastar. Evitar betabloqueador depois de confirmado.',
        function (c) { return op(c, 'ecg_resultado', 'supra') && op(c, 'duracao', 'minutos'); }),
      d('cocaina', 'Dor torácica por cocaína', 'grave', 'Cocaína ou crack nas últimas horas, pulso e pressão altos.', 'Contrai a coronária, aumenta o gasto do coração e facilita trombo.', 'ECG e troponina seriados.', 'Benzodiazepínico e nitrato antes de betabloqueador. Isquemia: transferir.',
        function (c) { return tem(c, 'cocaina'); }),
      d('infarto_tipo2', 'Isquemia por anemia, taquicardia ou choque (infarto tipo 2)', 'grave', 'Palidez, sangramento, febre alta ou pulso muito rápido com alteração do ECG.', 'Falta oxigênio para o músculo sem artéria fechada.', 'Hemoglobina, ECG e troponina.', 'Corrigir a causa. Não dar antitrombótico a quem sangra. Transferir.',
        function (c) { return ecgIsq(c) && (tem(c, 'sangramento_ativo') || acima(c, 'fc', 120)); }),
      d('angina_microvascular', 'Angina microvascular ou infarto sem obstrução', 'moderada', 'Mais comum em mulher, dor de esforço longa, com cateterismo sem obstrução.', 'Os vasos pequenos não dilatam direito.', 'Ressonância ou teste específico na referência.', 'ECG novo ou troponina positiva: transferir. Estável: cardiologia.',
        function (c) { return mulher(c) && sim(c, 'episodio_previo') && sim(c, 'esforco'); }),
      d('hipertensao_pulmonar', 'Hipertensão pulmonar', 'moderada', 'Cansaço progressivo, desmaio ao esforço, jugular cheia e pulmão limpo.', 'O ventrículo direito sofre contra a pressão do pulmão.', 'Ecocardiograma na referência.', 'Afastar embolia. Síncope: transferir. Estável: encaminhar.',
        function (c) { return alt(c, 'jugulares') && nor(c, 'ausculta_pulmonar') && sim(c, 'dispneia'); }),
      d('prolapso_mitral', 'Prolapso da valva mitral', 'leve', 'Pontadas curtas, palpitação e clique no foco mitral, em jovem magro.', 'A valva sobra e estala. A relação com a dor é incerta.', 'Ecocardiograma na referência.', 'ECG normal e sem síncope: casa e cardiologia.',
        function (c) { return jovem(c, 45) && alt(c, 'ausculta_cardiaca') && op(c, 'duracao', 'segundos'); }),
      d('chagas', 'Cardiopatia chagásica', 'moderada', 'Origem em área endêmica, dor atípica, bloqueio de ramo direito e pulso lento.', 'A cicatriz atinge o sistema elétrico e os vasos pequenos.', 'Sorologia e ecocardiograma na referência.', 'Síncope, bloqueio ou taquicardia ventricular: transferir.',
        function (c) { return op(c, 'ecg_resultado', 'alterado_antigo') && (sim(c, 'palpitacao') || sim(c, 'sincope')); }),
      d('edema_agudo', 'Edema agudo de pulmão', 'grave', 'Aperto no peito com falta de ar deitado e crepitação dos dois lados.', 'A pressão atrás do coração enche o alvéolo. O infarto pode ser a causa.', 'Exame, ultrassom com linhas B e ECG.', 'Sentar, oxigênio se baixo e abrir o capítulo de dispneia.',
        function (c) { return sim(c, 'dispneia') && alt(c, 'ausculta_pulmonar') && (tem(c, 'insuf_cardiaca') || acima(c, 'pas', 159)); }),
      d('pos_infarto', 'Pericardite pós-infarto ou pós-cirurgia cardíaca', 'moderada', 'Dias a semanas após infarto ou cirurgia, dor ao respirar e febre baixa.', 'O sistema imune reage ao coração lesado.', 'ECG, troponina e ecocardiograma.', 'Afastar novo infarto e derrame. Falar com a cardiologia; evitar anti-inflamatório por conta.',
        function (c) { return (tem(c, 'cardiopatia') || tem(c, 'cirurgia_recente')) && (alt(c, 'atrito') || sim(c, 'piora_posicao')); }),
      d('trombose_subclavia', 'Trombose de veia subclávia', 'moderada', 'Braço inchado, roxo e dolorido após esforço ou cateter.', 'O coágulo represa o sangue do braço e pode ir para o pulmão.', 'Ultrassom com Doppler.', 'Anticoagulação após conferir sangramento. Falta de ar: tratar como embolia.')
    ] },
    { sistema: 'Respiratório e pleura', itens: [
      d('pleurite_viral', 'Pleurite viral', 'leve', 'Pontada ao respirar, virose recente, saturação e pulso normais.', 'A pleura inflamada raspa a cada respiração.', 'Exclusão de embolia, pneumotórax e pneumonia. Radiografia.', 'Analgesia, casa e retorno se faltar ar ou febre voltar.',
        function (c) { return sim(c, 'piora_respirar') && acima(c, 'spo2', 95) && op(c, 'rx_torax', 'normal') && nor(c, 'mmii'); }),
      d('derrame_empiema', 'Derrame pleural ou empiema', 'moderada', 'Dor ao respirar que virou peso, base muda e febre se há pus.', 'O líquido separa as pleuras: a dor diminui e a falta de ar aumenta.', 'Radiografia, ultrassom e punção.', 'Febre ou hipoxemia: antibiótico e transferir para drenar.',
        function (c) { return alt(c, 'murmurio_unilateral') && nor(c, 'percussao'); }),
      d('asma_dpoc', 'Asma ou DPOC com aperto no peito', 'moderada', 'Aperto com chiado e tosse, em quem já tem a doença.', 'O ar preso distende o tórax e o músculo cansa.', 'Ausculta e resposta ao broncodilatador.', 'Broncodilatador e corticoide. Abrir dispneia. ECG se idade ou risco.',
        function (c) { return tem(c, 'dpoc_asma') && sim(c, 'dispneia') && alt(c, 'ausculta_pulmonar'); }),
      d('pneumomediastino', 'Pneumomediastino espontâneo', 'moderada', 'Jovem após tosse, asma ou droga inalada, com ar que estala no pescoço.', 'O alvéolo rompe e o ar caminha até o mediastino.', 'Radiografia; tomografia na referência.', 'Se houve vômito, febre ou mau estado, tratar como rotura do esôfago e transferir.',
        function (c) { return alt(c, 'enfisema_subcutaneo') || op(c, 'rx_torax', 'mediastino'); }),
      d('mediastinite', 'Mediastinite', 'grave', 'Febre e dor após cirurgia cardíaca, endoscopia ou infecção de dente ou garganta.', 'A infecção se espalha no meio do tórax sem barreira.', 'Tomografia na referência.', 'Antibiótico amplo, cirurgia e transferência já.',
        function (c) { return tem(c, 'cirurgia_recente') && acima(c, 'tax', 37.7); }),
      d('cancer_pulmao', 'Câncer de pulmão, mesotelioma ou metástase', 'moderada', 'Fumante, dor fixa que progride, emagrecimento, hemoptise ou dor no ombro.', 'O pulmão não dói: a dor indica que chegou à pleura, à costela ou ao nervo.', 'Radiografia e tomografia. Biópsia na referência.', 'Encaminhar com prioridade. Hemoptise importante: transferir.',
        function (c) { return (tem(c, 'tabagismo') || tem(c, 'cancer_ativo')) && anos(c, 45) && (sim(c, 'hemoptise') || op(c, 'duracao', 'horas_dias')); }),
      d('traqueobronquite', 'Traqueobronquite aguda', 'leve', 'Queimação atrás do osso ao tossir, com gripe e pulmão limpo.', 'A mucosa da traqueia fica inflamada pela tosse e pelo vírus.', 'Clínico.', 'Sintomático e retorno. Sem antibiótico de rotina.',
        function (c) { return sim(c, 'febre_tosse') && nor(c, 'ausculta_pulmonar') && op(c, 'tipo', 'queimacao'); }),
      d('tuberculose_pleural', 'Tuberculose pleural ou pulmonar', 'moderada', 'Dor ao respirar, febre à tarde, suor noturno, emagrecimento e tosse longa.', 'O bacilo inflama a pleura e gera líquido.', 'Escarro, radiografia e líquido pleural com ADA.', 'Máscara, notificar e tratar pela rede. Hipoxemia: internar.',
        function (c) { return febre(c) && (op(c, 'inicio', 'dias') || sim(c, 'hemoptise')) && (tem(c, 'imunossupressao') || alt(c, 'murmurio_unilateral')); }),
      d('sindrome_toracica_falciforme', 'Síndrome torácica aguda da doença falciforme', 'grave', 'Falciforme com dor no peito, febre, tosse ou saturação em queda.', 'As hemácias em foice entopem os vasos do pulmão.', 'Radiografia com infiltrado novo e hemograma.', 'Oxigênio, analgesia, antibiótico e transferir.')
    ] },
    { sistema: 'Digestivo', itens: [
      d('ulcera_gastrite', 'Úlcera ou gastrite', 'moderada', 'Queimação na boca do estômago, anti-inflamatório ou fezes pretas.', 'O ácido atinge a parede sem proteção; os nervos se cruzam com os do coração.', 'Endoscopia na referência. ECG primeiro no adulto de risco.', 'Fezes pretas ou dor intensa: observar e transferir. Se não, tratar e UBS.',
        function (c) { return op(c, 'tipo', 'queimacao') && tem(c, 'ulcera_previa'); }),
      d('perfuracao_gastrica', 'Perfuração de úlcera', 'grave', 'Dor súbita que sobe ao ombro, barriga dura e paciente imóvel.', 'O ácido livre queima o peritônio e irrita o diafragma.', 'Radiografia em pé com ar sob o diafragma.', 'Jejum, antibiótico e cirurgia. Abrir dor abdominal.',
        function (c) { return alt(c, 'abdome') && op(c, 'inicio', 'subito'); }),
      d('pancreatite', 'Pancreatite aguda', 'grave', 'Dor em faixa para as costas, vômito, álcool ou pedra na vesícula.', 'O pâncreas inflamado fica logo abaixo do diafragma.', 'Lipase ou amilase.', 'ECG, hidratação, analgesia e internar.',
        function (c) { return alt(c, 'abdome') && op(c, 'irradia', 'dorso') && sim(c, 'vomito'); }),
      d('biliar', 'Cólica biliar ou colecistite', 'moderada', 'Dor após gordura, embaixo da costela direita, que vai para o ombro ou as costas.', 'A vesícula e o coração dividem trechos da medula, e a dor engana.', 'Ultrassom de abdome.', 'Febre ou Murphy: internar. Dor que passou: ambulatório com cirurgia.',
        function (c) { return alt(c, 'abdome') && sim(c, 'vomito') && !op(c, 'inicio', 'subito'); }),
      d('esofagite_infecciosa', 'Esofagite infecciosa ou por comprimido', 'moderada', 'Dor ao engolir, imunossupressão, ou comprimido engolido deitado e sem água.', 'Fungo, vírus ou o próprio comprimido fere a mucosa.', 'Resposta ao tratamento ou endoscopia.', 'Não consegue beber: internar. Se bebe: tratar a causa e revisar.',
        function (c) { return tem(c, 'imunossupressao') && op(c, 'tipo', 'queimacao'); }),
      d('impactacao', 'Alimento ou corpo estranho no esôfago', 'moderada', 'Dor e saliva que não desce logo após carne, osso ou espinha.', 'O objeto para em um ponto estreito e pode furar a parede.', 'Endoscopia na referência. Radiografia se for objeto denso.', 'Jejum. Não engole saliva, bateria ou objeto pontudo: transferir já.'),
      d('mallory_weiss', 'Laceração de Mallory-Weiss', 'moderada', 'Vômito com sangue depois de muito esforço para vomitar.', 'A mucosa entre esôfago e estômago se rasga, sem furar.', 'Endoscopia na referência.', 'Se instável ou sangrando: transferir. Dor forte ou ar no pescoço é rotura.',
        function (c) { return sim(c, 'vomito_antes') && tem(c, 'sangramento_ativo'); }),
      d('hernia_hiatal', 'Hérnia hiatal volumosa ou volvo gástrico', 'grave', 'Dor após comer, ânsia sem sair nada e massa com ar atrás do coração.', 'O estômago sobe para o tórax e pode torcer.', 'Radiografia; tomografia na referência.', 'Dor forte e ânsia seca: sonda com cuidado, jejum e cirurgia.'),
      d('acalasia', 'Acalasia ou megaesôfago chagásico', 'moderada', 'Dificuldade para engolir sólido e líquido, regurgitação e peso atrás do osso.', 'O esfíncter não abre e o esôfago dilata.', 'Endoscopia, esofagograma e sorologia para Chagas.', 'Encaminhar. Não engole nada ou aspirou: internar.'),
      d('esofagite_eosinofilica', 'Esofagite eosinofílica', 'leve', 'Jovem atópico com comida que entala e dor atrás do osso.', 'A alergia endurece e estreita o esôfago.', 'Endoscopia com biópsia, na referência.', 'Sem impactação: gastroenterologia.',
        function (c) { return jovem(c, 45) && tem(c, 'dpoc_asma') && op(c, 'tipo', 'queimacao'); }),
      d('abscesso_subfrenico', 'Abscesso hepático ou subfrênico', 'grave', 'Febre, dor na base do tórax ou no ombro, após cirurgia ou infecção abdominal.', 'O pus irrita o diafragma por baixo.', 'Ultrassom ou tomografia.', 'Antibiótico e transferir para drenar.',
        function (c) { return febre(c) && alt(c, 'abdome'); }),
      d('esplenico', 'Infarto ou rotura do baço', 'grave', 'Dor na base esquerda e no ombro esquerdo, após trauma, mononucleose ou arritmia.', 'O baço encosta no diafragma e a dor sobe pelo frênico.', 'Ultrassom à procura de líquido; tomografia na referência.', 'Dois acessos e cirurgia se houver sangue ou pressão baixa.')
    ] },
    { sistema: 'Parede, pele e coluna', itens: [
      d('fratura_costela', 'Fratura de costela ou contusão', 'moderada', 'Trauma, tosse forte ou osteoporose, com dor em um ponto que estala.', 'O osso quebrado se mexe a cada respiração.', 'Exame. Radiografia procura pneumotórax, não só a fratura.', 'Analgesia boa e respirar fundo. Idoso com várias costelas: observar.',
        function (c) { return alt(c, 'parede_toracica') && (tem(c, 'cirurgia_recente') || anos(c, 65)); }),
      d('tietze', 'Síndrome de Tietze', 'leve', 'Um caroço dolorido na junção da costela com o esterno, em jovem.', 'A cartilagem incha em um ponto só.', 'Clínico. Febre ou vermelhidão pede outra investigação.', 'Calor, analgesia e casa.',
        function (c) { return alt(c, 'parede_toracica') && jovem(c, 40); }),
      d('radiculopatia', 'Hérnia cervical ou torácica', 'moderada', 'Dor em faixa ou no braço que muda com o pescoço ou o tronco.', 'A raiz do nervo comprimida projeta a dor no peito.', 'Exame. Ressonância na referência.', 'Sem fraqueza: analgesia e UBS. Fraqueza ou perda de urina: transferir.',
        function (c) { return op(c, 'irradia', 'dorso') && nor(c, 'abdome') && sim(c, 'episodio_previo') && op(c, 'duracao', 'horas_dias'); }),
      d('fratura_vertebral', 'Fratura vertebral ou metástase na coluna', 'moderada', 'Idoso, corticoide ou câncer, dor nas costas que abraça o tórax.', 'A vértebra desaba e comprime a raiz.', 'Radiografia da coluna; ressonância na referência.', 'Déficit nas pernas ou dificuldade para urinar: transferir já.',
        function (c) { return op(c, 'irradia', 'dorso') && (tem(c, 'cancer_ativo') || anos(c, 70)); }),
      d('espondilodiscite', 'Infecção da coluna ou abscesso epidural', 'grave', 'Febre com dor forte nas costas, droga na veia ou bacteremia.', 'O pus junto da medula pode comprimir em horas.', 'Ressonância na referência. Hemoculturas.', 'Transferir. Déficit novo é urgência cirúrgica.',
        function (c) { return acima(c, 'tax', 37.7) && op(c, 'irradia', 'dorso'); }),
      d('mama', 'Mastite, abscesso ou dor mamária', 'leve', 'Mama quente, vermelha ou com nódulo. Também dói na fase antes da menstruação.', 'O ducto entope ou o hormônio incha a mama.', 'Exame e ultrassom de mama.', 'Mastite: manter amamentação e tratar. Abscesso: drenar. Nódulo: investigar.',
        function (c) { return mulher(c) && tem(c, 'puerperio') && alt(c, 'parede_toracica'); }),
      d('celulite_parede', 'Celulite, abscesso ou fasciíte da parede', 'moderada', 'Vermelhidão quente; dor maior que a lesão, bolha ou necrose falam de fasciíte.', 'A infecção corre pela pele ou pela fáscia.', 'Clínico. Não esperar imagem na fasciíte.', 'Fasciíte: antibiótico, cirurgia e transferência já.',
        function (c) { return acima(c, 'tax', 37.7) && alt(c, 'parede_toracica'); }),
      d('esternoclavicular', 'Artrite esternoclavicular ou osteomielite', 'moderada', 'Dor e inchaço na junta da clavícula, com febre ou droga na veia.', 'A bactéria chega pelo sangue e pode invadir o mediastino.', 'Tomografia e cultura na referência.', 'Febre: internar e colher culturas antes do antibiótico, se estável.'),
      d('fibromialgia', 'Fibromialgia ou dor miofascial', 'leve', 'Dor antiga em vários pontos, sono ruim, exame e ECG normais.', 'O sistema nervoso amplifica o sinal da dor.', 'Clínico, depois de afastar o que é grave.', 'Casa, atividade física e UBS.',
        function (c) { return sim(c, 'episodio_previo') && sim(c, 'piora_palpar') && op(c, 'duracao', 'horas_dias') && op(c, 'ecg_resultado', 'normal'); }),
      d('precordial_catch', 'Pontada precordial benigna', 'leve', 'Jovem, agulhada de segundos em repouso, que trava a inspiração e some.', 'Parece vir da parede ou da pleura, sem lesão conhecida.', 'Clínico, com exame normal.', 'Tranquilizar. Casa.',
        function (c) { return jovem(c, 35) && op(c, 'duracao', 'segundos') && op(c, 'tipo', 'pontada'); })
    ] },
    { sistema: 'Infeccioso', itens: [
      d('dengue', 'Dengue com sinal de alarme', 'grave', 'Febre, dor no corpo e tontura; dor no peito por derrame ou inflamação do coração.', 'O plasma vaza e às vezes o miocárdio inflama.', 'Hemograma com hematócrito e plaquetas; NS1 ou sorologia.', 'Sem AAS nem anti-inflamatório. Hidratar pelo protocolo e observar.'),
      d('chagas_aguda', 'Doença de Chagas aguda', 'grave', 'Febre prolongada, rosto inchado e açaí ou caldo de cana sem preparo seguro.', 'O parasita inflama o miocárdio e o pericárdio.', 'Pesquisa direta no sangue, ECG e ecocardiograma.', 'Notificar já e transferir para infectologia.',
        function (c) { return acima(c, 'tax', 37.7) && op(c, 'inicio', 'dias') && alt(c, 'ausculta_cardiaca'); }),
      d('leptospirose', 'Leptospirose', 'grave', 'Enchente ou rato, dor na panturrilha, icterícia, tosse ou escarro com sangue.', 'A bactéria lesa músculo, rim e capilar do pulmão.', 'Creatinina, plaquetas e radiografia. Sorologia depois.', 'Antibiótico precoce, notificar e transferir se há pulmão ou rim.',
        function (c) { return acima(c, 'tax', 37.7) && sim(c, 'hemoptise'); }),
      d('endocardite', 'Endocardite com êmbolo pulmonar', 'grave', 'Febre com sopro, droga na veia, prótese ou cateter, e pontada ao respirar.', 'A vegetação do lado direito solta pedaços infectados.', 'Hemoculturas e ecocardiograma na referência.', 'Colher cultura, se estável, e transferir.',
        function (c) { return febre(c) && alt(c, 'ausculta_cardiaca'); }),
      d('pleurodinia', 'Pleurodinia epidêmica (doença de Bornholm)', 'leve', 'Dor em espasmo no tórax baixo, com febre curta e casos na família.', 'O enterovírus inflama os músculos entre as costelas.', 'Clínico, com radiografia normal.', 'Analgesia e casa. Dor contínua ou falta de ar: reavaliar.')
    ] },
    { sistema: 'Hematológico, metabólico e tóxico', itens: [
      d('anemia', 'Anemia com angina', 'moderada', 'Palidez, cansaço, sangramento ou fezes pretas, dor ao esforço.', 'Pouca hemoglobina entrega pouco oxigênio ao músculo do coração.', 'Hemoglobina e ECG.', 'Dor com anemia: observar, avaliar transfusão e transferir.',
        function (c) { return tem(c, 'sangramento_ativo') && !ecgIsq(c); }),
      d('crise_falciforme', 'Crise de dor da doença falciforme', 'moderada', 'Dor óssea no esterno ou nas costelas, igual às crises anteriores.', 'A hemácia em foice fecha o vaso do osso.', 'Clínico. Radiografia se houver febre, tosse ou SpO2 baixa.', 'Analgesia rápida e hidratação sem excesso. Pulmão envolvido: internar.'),
      d('hemopatia', 'Mieloma, leucemia ou linfoma', 'moderada', 'Dor óssea que não passa, emagrecimento, palidez ou massa no mediastino.', 'O tumor ocupa a medula do osso ou cresce atrás do esterno.', 'Hemograma, cálcio, creatinina e imagem.', 'Alteração importante: internar. Estável: hematologia com prioridade.'),
      d('tireotoxicose', 'Hipertireoidismo', 'moderada', 'Palpitação, tremor, emagrecimento, calor e bócio.', 'O hormônio acelera o coração e aumenta o gasto de oxigênio.', 'TSH e T4 livre. ECG procura fibrilação atrial.', 'Febre com confusão: crise, transferir. Estável: encaminhar.',
        function (c) { return sim(c, 'palpitacao') && acima(c, 'fc', 110); }),
      d('co', 'Intoxicação por monóxido de carbono', 'grave', 'Aquecedor, braseiro ou fumaça, dor de cabeça e outras pessoas com sintomas.', 'O gás ocupa a hemoglobina e deixa o coração sem oxigênio.', 'Carboxi-hemoglobina na referência. O oxímetro engana.', 'Oxigênio a 100%, ECG e transferir.'),
      d('escorpionismo', 'Escorpionismo grave', 'grave', 'Dor na picada, vômito, suor, agitação e depois dor no peito ou congestão.', 'O veneno libera adrenalina e lesa o miocárdio.', 'Clínico. ECG, troponina, glicemia e potássio.', 'CIATox, soro no polo e transferir se há sinal sistêmico.'),
      d('quimioterapia', 'Toxicidade cardíaca de tratamento do câncer', 'grave', 'Fluorouracil, capecitabina ou imunoterapia recente, com dor ou cansaço.', 'Alguns causam espasmo da coronária; a imunoterapia pode causar miocardite.', 'ECG e troponina.', 'Interromper com o oncologista e transferir.',
        function (c) { return tem(c, 'cancer_ativo') && (ecgIsq(c) || op(c, 'tipo', 'aperto')); }),
      d('triptano', 'Dor por triptano ou estimulante', 'moderada', 'Aperto após remédio de enxaqueca, anfetamina, energético ou descongestionante.', 'O remédio contrai vasos, às vezes também a coronária.', 'ECG com dor e troponina se houver risco.', 'Suspender. ECG alterado: conduzir como síndrome coronariana.')
    ] },
    { sistema: 'Reumatológico, obstétrico, renal e psíquico', itens: [
      d('lupus_serosite', 'Lúpus ou artrite reumatoide com serosite', 'moderada', 'Dor ao respirar, dor nas juntas, mancha na face ou doença conhecida.', 'A autoimunidade inflama pleura e pericárdio e facilita trombose.', 'ECG, radiografia, urina, creatinina e autoanticorpos.', 'Afastar embolia, infarto e derrame. Estável: reumatologia.',
        function (c) { return mulher(c) && jovem(c, 50) && (sim(c, 'piora_respirar') || alt(c, 'atrito')) && op(c, 'inicio', 'dias'); }),
      d('takayasu', 'Arterite de Takayasu ou outra vasculite', 'moderada', 'Mulher jovem, pulso fraco em um braço, cansaço no braço e sopro no pescoço.', 'A inflamação estreita a aorta, seus ramos e a coronária.', 'Angiotomografia ou ressonância na referência.', 'Dor aguda ou déficit: transferir. Estável: reumatologia.',
        function (c) { return mulher(c) && jovem(c, 45) && alt(c, 'pulsos_pa_bracos') && !op(c, 'inicio', 'subito'); }),
      d('pre_eclampsia', 'Pré-eclâmpsia ou HELLP', 'grave', 'Gestante ou puérpera com pressão alta e dor na boca do estômago.', 'O fígado incha e estica a cápsula; a dor sobe para o tórax.', 'Pressão, proteína na urina, plaquetas e enzimas do fígado.', 'Tratar pressão, magnésio pelo protocolo e transferir para maternidade.',
        function (c) { return mulher(c) && (gestante(c) || tem(c, 'puerperio')) && (acima(c, 'pas', 139) || acima(c, 'pad', 89)); }),
      d('pericardite_uremica', 'Pericardite urêmica', 'grave', 'Diálise atrasada ou rim muito ruim, dor que melhora sentado. O ECG pode ser normal.', 'As toxinas irritam o pericárdio, que pode sangrar.', 'Ureia, potássio e ecocardiograma.', 'Evitar anticoagulante até ver o pericárdio. Diálise e transferência.',
        function (c) { return tem(c, 'drc') && (alt(c, 'atrito') || sim(c, 'piora_posicao')); }),
      d('somatizacao', 'Depressão, luto ou dor funcional', 'leve', 'Dor antiga, várias idas ao pronto atendimento, sono e humor alterados.', 'O estresse aumenta a tensão do músculo e a percepção do coração.', 'Exclusão pelo risco, pelo ECG e pela troponina quando indicada.', 'Acolher, perguntar sobre risco de suicídio e garantir seguimento.',
        function (c) { return sim(c, 'episodio_previo') && sim(c, 'ansiedade_gatilho') && op(c, 'ecg_resultado', 'normal'); })
    ] }
  ];
}());
