window.RR = window.RR || {}; RR.queixas = RR.queixas || {};

/* Dor abdominal no adulto: outros diagnósticos possíveis. Sem dose. A pista só acende com dado preenchido. */
(function () {
  'use strict';
  var Q = RR.queixas['dor-abdominal'];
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
  function abaixo(c, k, n) { var v = num(parte(c, 'sv')[k]); return v !== null && v < n; }
  function anos(c, n) { var i = num(parte(c, 'pac').idade); return i !== null && i >= n; }
  function jovem(c, n) { var i = num(parte(c, 'pac').idade); return i !== null && i < n; }
  function mulher(c) { return parte(c, 'pac').sexo === 'F'; }
  function homem(c) { return parte(c, 'pac').sexo === 'M'; }
  function gestante(c) { return mulher(c) && (parte(c, 'pac').gestante === true || op(c, 'teste_gravidez', 'positivo')); }
  function febre(c) { return sim(c, 'febre') || acima(c, 'tax', 37.7); }
  function em(c, ids) {
    var l = c && c.local, i;
    if (!Array.isArray(l)) { return false; }
    for (i = 0; i < ids.length; i++) { if (l.indexOf(ids[i]) >= 0) { return true; } }
    return false;
  }
  function embaixo(c) { return em(c, ['hipogastrio', 'fid', 'fie']); }
  function d(id, nome, gravidade, pista, porque, confirma, conduta, quando) {
    var x = { id: id, nome: nome, gravidade: gravidade, pista: pista, porque: porque, confirma: confirma, conduta: conduta };
    if (quando) { x.quando = quando; }
    return x;
  }

  Q.outros = [
    { sistema: 'Fígado, vias biliares e pâncreas', itens: [
      d('hepatite_aguda', 'Hepatite viral aguda', 'moderada', 'Enjoo, cansaço, olho amarelo e urina escura, com dor vaga à direita.', 'O fígado incha e estica a cápsula, que é a parte que dói.', 'TGO, TGP, bilirrubina, INR e sorologias.', 'Bem e bebendo: casa e notificar. INR alto, sonolência ou vômito: internar.',
        function (c) { return sim(c, 'ictericia') && !anos(c, 60); }),
      d('hepatite_alcoolica', 'Hepatite alcoólica', 'grave', 'Uso pesado de álcool, icterícia, fígado grande e febre baixa.', 'O álcool inflama e mata a célula do fígado.', 'Hepatograma, INR, bilirrubina e creatinina. Procurar infecção.', 'Icterícia com INR alto ou confusão: internar.',
        function (c) { return tem(c, 'alcool') && sim(c, 'ictericia'); }),
      d('coledocolitiase', 'Pedra no colédoco sem infecção', 'moderada', 'Cólica à direita com olho amarelo e sem febre.', 'A pedra trava a saída da bile.', 'Bilirrubina, fosfatase alcalina e ultrassom. Colangiorressonância na referência.', 'Internar ou transferir. Febre junto: colangite.',
        function (c) { return sim(c, 'ictericia') && !febre(c) && (tem(c, 'litiase_biliar') || em(c, ['hcd', 'epigastrio'])); }),
      d('abscesso_hepatico', 'Abscesso hepático', 'grave', 'Febre com calafrio há dias, dor à direita e fígado dolorido. Diabetes ajuda.', 'Bactéria ou ameba forma pus dentro do fígado.', 'Ultrassom ou tomografia, hemocultura.', 'Antibiótico e transferir para drenar.',
        function (c) { return febre(c) && em(c, ['hcd']) && op(c, 'inicio', 'dias'); }),
      d('pbe', 'Peritonite bacteriana espontânea', 'grave', 'Cirrótico com ascite e dor, febre ou só confusão.', 'A bactéria do intestino infecta o líquido da barriga.', 'Punção da ascite com contagem de neutrófilos.', 'Antibiótico cedo e internar. Não esperar febre.',
        function (c) { return tem(c, 'alcool') && alt(c, 'inspecao') && (febre(c) || abaixo(c, 'glasgow', 15)); }),
      d('congestao_hepatica', 'Fígado congesto por insuficiência cardíaca', 'moderada', 'Dor à direita com falta de ar, jugular cheia e perna inchada.', 'O sangue represado estica a cápsula do fígado.', 'Exame, ultrassom e ECG.', 'Tratar o coração. Descompensado: abrir dispneia.',
        function (c) { return tem(c, 'cardiopatia') && em(c, ['hcd', 'epigastrio']) && alt(c, 'ausculta_pulmonar'); }),
      d('hepatocarcinoma_roto', 'Tumor hepático com sangramento', 'grave', 'Cirrose ou tumor conhecido, dor súbita à direita e palidez.', 'O tumor rompe e sangra para o peritônio.', 'Ultrassom com líquido livre; tomografia na referência.', 'Dois acessos, sangue e transferência já.',
        function (c) { return tem(c, 'alcool') && op(c, 'inicio', 'subito') && alt(c, 'mucosas'); }),
      d('pancreatite_cronica', 'Pancreatite crônica', 'moderada', 'Álcool, crises repetidas, fezes gordurosas, emagrecimento e diabetes.', 'A cicatriz obstrui o ducto e envolve os nervos.', 'Tomografia. A lipase pode ser normal.', 'Dor controlada e bebendo: ambulatório. Vômito ou febre: internar.',
        function (c) { return tem(c, 'alcool') && sim(c, 'episodio_previo') && em(c, ['epigastrio', 'hce']); }),
      d('cancer_pancreas', 'Câncer de pâncreas ou de via biliar', 'moderada', 'Emagrecimento, icterícia sem dor forte, dor que vai para as costas ou diabetes novo.', 'O tumor fecha a bile e invade os nervos de trás.', 'Tomografia na referência.', 'Icterícia ou vômito: internar. Estável: encaminhar com prioridade.',
        function (c) { return sim(c, 'perda_peso') && (sim(c, 'ictericia') || sim(c, 'irradia_dorso')); })
    ] },
    { sistema: 'Estômago e intestino', itens: [
      d('refluxo', 'Refluxo ou esofagite', 'leve', 'Queimação que sobe, pior ao deitar ou curvar.', 'O ácido volta e queima o esôfago.', 'Clínico. Endoscopia se há engasgo, emagrecimento ou anemia.', 'Casa com tratamento e UBS. ECG se há risco cardíaco.',
        function (c) { return op(c, 'tipo', 'queimacao') && em(c, ['epigastrio']) && nor(c, 'defesa'); }),
      d('hda', 'Úlcera com sangramento', 'grave', 'Fezes pretas, vômito com sangue, tontura, anti-inflamatório ou AAS.', 'A úlcera alcança um vaso da parede.', 'Hemoglobina, toque retal e endoscopia na referência.', 'Dois acessos, sangue se preciso e transferir.',
        function (c) { return sim(c, 'sangramento_digestivo'); }),
      d('cancer_gastrico_colico', 'Câncer de estômago ou de cólon', 'moderada', 'Emagrecimento, anemia, saciedade cedo, sangue ou mudança do intestino.', 'O tumor sangra, estreita ou invade.', 'Endoscopia ou colonoscopia na referência.', 'Obstrução ou sangramento: transferir. Se não, encaminhar com prioridade.',
        function (c) { return sim(c, 'perda_peso') && anos(c, 45); }),
      d('sindrome_intestino_irritavel', 'Síndrome do intestino irritável', 'leve', 'Dor antiga que muda ao evacuar, sem febre, sangue ou emagrecimento.', 'O intestino é mais sensível e se contrai fora do ritmo.', 'Clínico. Exames só se houver alarme.', 'Casa, orientação e UBS.',
        function (c) { return sim(c, 'melhora_evacuar') && sim(c, 'episodio_previo') && !sim(c, 'perda_peso') && !febre(c) && nor(c, 'defesa'); }),
      d('doenca_inflamatoria', 'Doença de Crohn ou retocolite', 'moderada', 'Diarreia de semanas, sangue, emagrecimento, dor à direita ou lesão na região anal.', 'O sistema imune inflama a parede do intestino.', 'Hemograma, PCR e colonoscopia na referência.', 'Febre, sangue em volume ou barriga distendida: internar.',
        function (c) { return sim(c, 'diarreia') && jovem(c, 50) && (sim(c, 'perda_peso') || (op(c, 'inicio', 'dias') && sim(c, 'raia_sangue'))); }),
      d('megacolon_toxico', 'Megacólon tóxico', 'grave', 'Colite conhecida ou diarreia por antibiótico, barriga distendida, febre e taquicardia.', 'O cólon inflamado paralisa, dilata e pode romper.', 'Radiografia de abdome ou tomografia.', 'Jejum, volume, antibiótico e cirurgia. Sem antidiarreico.',
        function (c) { return sim(c, 'diarreia') && alt(c, 'inspecao') && febre(c); }),
      d('clostridioides', 'Colite por Clostridioides difficile', 'moderada', 'Diarreia durante ou semanas após antibiótico ou internação.', 'O antibiótico tira a flora que segurava a bactéria.', 'Pesquisa de toxina nas fezes.', 'Rever o antibiótico, sem antidiarreico. Grave ou íleo: internar.'),
      d('colite_isquemica', 'Colite isquêmica', 'grave', 'Idoso, cólica à esquerda e, horas depois, diarreia com sangue.', 'A queda de fluxo atinge a parede do cólon.', 'Tomografia e colonoscopia na referência.', 'Observar ou internar, volume e jejum. Peritonite: cirurgia.',
        function (c) { return anos(c, 60) && sim(c, 'diarreia') && (sim(c, 'raia_sangue') || sim(c, 'sangramento_digestivo')); }),
      d('volvo', 'Volvo de sigmoide ou de ceco', 'grave', 'Distensão enorme e rápida em idoso, acamado ou com megacólon chagásico.', 'O intestino torce sobre a base e fecha a passagem e o sangue.', 'Radiografia com alça gigante; tomografia na referência.', 'Jejum, volume e transferir. Defesa indica cirurgia imediata.',
        function (c) { return alt(c, 'inspecao') && sim(c, 'parou_fezes_gases') && anos(c, 50); }),
      d('pseudo_obstrucao', 'Pseudo-obstrução do cólon (Ogilvie)', 'grave', 'Acamado, pós-operatório ou uso de opioide, com barriga muito distendida e pouca dor.', 'O cólon perde o comando e dilata sem bloqueio.', 'Radiografia e tomografia para afastar obstrução.', 'Suspender opioide, corrigir eletrólitos e transferir.',
        function (c) { return alt(c, 'inspecao') && sim(c, 'parou_fezes_gases') && nor(c, 'defesa') && !sim(c, 'desproporcional'); }),
      d('megacolon_chagasico', 'Megacólon chagásico ou fecaloma', 'moderada', 'Origem em área endêmica, dias sem evacuar e massa dura à esquerda.', 'O parasita destrói os nervos do intestino, e as fezes endurecem.', 'Toque, radiografia e sorologia para Chagas.', 'Desimpactar se não houver peritonite nem volvo. Encaminhar.',
        function (c) { return sim(c, 'parou_fezes_gases') && alt(c, 'toque_retal'); }),
      d('meckel', 'Diverticulite de Meckel', 'grave', 'Quadro igual ao da apendicite, às vezes com sangramento.', 'A bolsa que sobrou do desenvolvimento inflama ou sangra.', 'Tomografia ou achado na cirurgia.', 'Conduzir como apendicite: jejum e cirurgia.',
        function (c) { return jovem(c, 40) && sim(c, 'sangramento_digestivo') && em(c, ['fid', 'periumbilical']); }),
      d('intussuscepcao', 'Intussuscepção no adulto', 'grave', 'Cólicas que vão e voltam, vômito e massa. No adulto costuma haver um tumor.', 'Um trecho do intestino entra no outro.', 'Tomografia na referência.', 'Jejum, volume e cirurgia.',
        function (c) { return op(c, 'tipo', 'colica') && sim(c, 'vomito') && sim(c, 'episodio_previo') && sim(c, 'perda_peso'); }),
      d('apendagite', 'Apendagite epiploica', 'leve', 'Dor fixa em um ponto, sem febre, vômito nem mau estado.', 'Um pedacinho de gordura do cólon torce e inflama.', 'Tomografia. Imita apendicite e diverticulite.', 'Só rotular com imagem. Analgesia e casa.',
        function (c) { return em(c, ['fie', 'fid']) && nao(c, 'febre') && nao(c, 'vomito') && nao(c, 'perda_apetite') && alt(c, 'palpacao'); }),
      d('adenite_mesenterica', 'Adenite mesentérica ou ileíte infecciosa', 'moderada', 'Jovem com dor à direita embaixo, diarreia ou virose junto.', 'Os gânglios do intestino incham e imitam o apêndice.', 'Ultrassom ou tomografia, com apêndice normal.', 'Reexaminar em horas. Dúvida: tratar como apendicite.',
        function (c) { return jovem(c, 35) && em(c, ['fid']) && sim(c, 'diarreia'); }),
      d('corpo_estranho', 'Corpo estranho ingerido ou pacote de droga', 'grave', 'Engoliu espinha, palito, bateria, ímã ou cápsulas de droga.', 'O objeto fura, queima ou obstrui; o pacote roto intoxica.', 'Radiografia; tomografia para o que não aparece.', 'Bateria, ímã, objeto pontudo ou pacote: transferir já.'),
      d('intolerancia', 'Intolerância à lactose ou doença celíaca', 'leve', 'Gases, cólica e diarreia após leite ou trigo, há meses. Anemia sugere celíaca.', 'O alimento não absorvido fermenta, ou o glúten inflama a mucosa.', 'Teste de retirada da lactose. Anti-transglutaminase para celíaca.', 'Casa. Não tirar o glúten antes do exame.',
        function (c) { return sim(c, 'diarreia') && sim(c, 'episodio_previo') && !febre(c) && jovem(c, 60) && nor(c, 'defesa'); }),
      d('gastroparesia', 'Gastroparesia', 'moderada', 'Diabético antigo que vomita comida de horas atrás e se enche rápido.', 'O nervo doente não esvazia o estômago.', 'Afastar obstrução. Cintilografia na referência.', 'Medir glicemia e cetona. Desidratado: observar ou internar.',
        function (c) { return tem(c, 'diabetes') && sim(c, 'vomito') && sim(c, 'episodio_previo'); })
    ] },
    { sistema: 'Vascular e coração', itens: [
      d('disseccao_aorta', 'Dissecção de aorta', 'grave', 'Dor súbita que rasga, do peito à barriga, com pulso diferente ou déficit.', 'O rasgo desce e pode fechar as artérias do intestino e do rim.', 'Angiotomografia, só na referência.', 'Sem anticoagulante. Controlar dor e pressão e transferir.',
        function (c) { return op(c, 'tipo', 'rasgando') || (op(c, 'inicio', 'subito') && sim(c, 'irradia_dorso') && tem(c, 'has')); }),
      d('trombose_porta', 'Trombose da veia porta ou mesentérica', 'grave', 'Dor que cresce em dias, com trombofilia, câncer, cirrose ou anticoncepcional.', 'O sangue não sai do intestino, que incha e sofre.', 'Tomografia com contraste na referência.', 'Transferir. Anticoagulação e cirurgia são decididas lá.',
        function (c) { return sim(c, 'desproporcional') && op(c, 'inicio', 'dias'); }),
      d('angina_mesenterica', 'Isquemia mesentérica crônica', 'moderada', 'Idoso fumante com dor após comer, medo de comer e emagrecimento.', 'A artéria estreita não dá conta da digestão.', 'Angiotomografia na referência.', 'Dor contínua agora: tratar como isquemia aguda e transferir.',
        function (c) { return anos(c, 60) && sim(c, 'perda_peso') && sim(c, 'episodio_previo'); }),
      d('infarto_esplenico', 'Infarto ou abscesso do baço', 'grave', 'Dor à esquerda em cima, fibrilação atrial, endocardite ou doença falciforme.', 'Um êmbolo fecha a artéria do baço.', 'Tomografia com contraste. ECG e hemocultura se febre.', 'Transferir para achar a fonte do êmbolo.',
        function (c) { return em(c, ['hce']) && tem(c, 'fibrilacao_atrial'); }),
      d('infarto_renal', 'Infarto renal', 'grave', 'Parece cólica renal, mas há fibrilação atrial e nenhuma pedra aparece.', 'O êmbolo fecha a artéria do rim.', 'DHL alta e tomografia com contraste.', 'Transferir rápido: o rim perde tempo.',
        function (c) { return tem(c, 'fibrilacao_atrial') && em(c, ['flanco_d', 'flanco_e']); }),
      d('budd_chiari', 'Trombose das veias do fígado (Budd-Chiari)', 'grave', 'Fígado dolorido, ascite rápida e trombofilia, gestação ou anticoncepcional.', 'O sangue não sai do fígado, que incha.', 'Ultrassom com Doppler.', 'Internar e transferir para hepatologia.',
        function (c) { return em(c, ['hcd']) && alt(c, 'inspecao') && op(c, 'inicio', 'dias') && !febre(c); }),
      d('aneurisma_visceral', 'Aneurisma de artéria esplênica roto', 'grave', 'Dor súbita à esquerda e choque, sobretudo na gestante.', 'A artéria dilatada rompe para o abdome.', 'Ultrassom com líquido livre; angiotomografia na referência.', 'Dois acessos, sangue e cirurgia já.',
        function (c) { return gestante(c) && op(c, 'inicio', 'subito') && (abaixo(c, 'pas', 100) || sim(c, 'sincope')); })
    ] },
    { sistema: 'Tórax que dói na barriga', itens: [
      d('pneumonia_base', 'Pneumonia de base', 'moderada', 'Febre, tosse e dor em cima, com crepitação e barriga mole.', 'A pleura do diafragma manda a dor para o abdome.', 'Radiografia de tórax.', 'Tratar conforme gravidade. SpO2 baixa: internar.',
        function (c) { return febre(c) && alt(c, 'ausculta_pulmonar') && em(c, ['hcd', 'hce', 'epigastrio']); }),
      d('tep_base', 'Embolia pulmonar', 'grave', 'Dor em cima que piora ao respirar, com pulso rápido ou SpO2 baixa.', 'O pulmão sem circulação irrita a pleura do diafragma.', 'Angiotomografia na referência. Wells orienta.', 'Abrir dispneia. Alta probabilidade: tratar após checar sangramento.',
        function (c) { return em(c, ['hcd', 'hce']) && (acima(c, 'fc', 100) || abaixo(c, 'spo2', 94)) && nor(c, 'defesa') && !febre(c); }),
      d('pericardite', 'Pericardite ou miocardite', 'moderada', 'Dor na boca do estômago que alivia ao sentar, após virose.', 'O pericárdio repousa sobre o diafragma.', 'ECG, troponina e ultrassom.', 'Abrir dor torácica. Derrame ou troponina positiva: transferir.',
        function (c) { return em(c, ['epigastrio']) && alt(c, 'ausculta_cardiaca') && !op(c, 'ecg_resultado', 'isquemia'); })
    ] },
    { sistema: 'Urinário e genital masculino', itens: [
      d('retencao_urinaria', 'Retenção urinária', 'moderada', 'Não urina, agitação e bola dolorida embaixo do umbigo.', 'A bexiga cheia estica além do limite.', 'Ultrassom ou alívio com a sonda.', 'Sondar e medir o volume. Febre, rim ruim ou fraqueza nas pernas: transferir.',
        function (c) { return op(c, 'urinando', 'nao') && em(c, ['hipogastrio']); }),
      d('abscesso_renal', 'Abscesso renal ou perinefrético', 'grave', 'Pielonefrite que não melhora em 2 a 3 dias. Diabetes.', 'O pus fechado não recebe antibiótico suficiente.', 'Ultrassom ou tomografia.', 'Internar e drenar se grande.',
        function (c) { return febre(c) && alt(c, 'giordano') && op(c, 'inicio', 'dias'); }),
      d('pielonefrite_enfisematosa', 'Pielonefrite enfisematosa', 'grave', 'Diabético com infecção urinária e aparência muito grave.', 'A bactéria produz gás e destrói o rim.', 'Tomografia.', 'Antibiótico, volume e transferir para urologia.',
        function (c) { return tem(c, 'diabetes') && febre(c) && alt(c, 'giordano') && alt(c, 'estado_geral'); }),
      d('orquiepididimite', 'Orquiepididimite', 'moderada', 'Dor testicular em dias, com febre ou ardor ao urinar. Se súbita, é torção até afastar.', 'A bactéria sobe pelo canal até o epidídimo.', 'Ultrassom com Doppler, urina e testes de infecção sexual.', 'Dúvida com torção: cirurgia já. Se clara: antibiótico e revisão.',
        function (c) { return homem(c) && sim(c, 'dor_testicular') && (op(c, 'inicio', 'dias') || febre(c)); }),
      d('prostatite', 'Prostatite aguda', 'moderada', 'Homem com febre, dor no períneo, ardor e jato fraco.', 'A bactéria inflama a próstata, que aperta a uretra.', 'Urina e cultura. Toque suave, sem massagem.', 'Antibiótico. Retenção, sepse ou vômito: internar.',
        function (c) { return homem(c) && febre(c) && sim(c, 'disuria'); }),
      d('fournier', 'Gangrena de Fournier', 'grave', 'Dor no períneo maior que a lesão, pele escura, bolha ou estalido. Diabetes.', 'A infecção corre pela fáscia e mata o tecido em horas.', 'Clínico. Não atrasar por exame.', 'Antibiótico amplo, volume e cirurgia já.',
        function (c) { return homem(c) && tem(c, 'diabetes') && febre(c) && alt(c, 'testiculos'); }),
      d('tumor_renal', 'Tumor renal com sangramento', 'grave', 'Dor no flanco, urina com sangue e massa, com ou sem queda da pressão.', 'O tumor rompe para o retroperitônio.', 'Tomografia.', 'Instável: volume, sangue e transferir. Estável: urologia com prioridade.',
        function (c) { return sim(c, 'hematuria') && sim(c, 'perda_peso'); })
    ] },
    { sistema: 'Ginecológico e obstétrico', itens: [
      d('dismenorreia', 'Cólica menstrual', 'leve', 'Cólica embaixo no começo da menstruação, igual aos outros meses.', 'A prostaglandina faz o útero contrair com força.', 'Clínico. Teste de gravidez negativo.', 'Analgesia, casa e UBS.',
        function (c) { return mulher(c) && jovem(c, 50) && op(c, 'teste_gravidez', 'negativo') && op(c, 'tipo', 'colica') && sim(c, 'episodio_previo') && embaixo(c); }),
      d('endometriose', 'Endometriose', 'moderada', 'Cólica forte de anos, dor na relação e ao evacuar na menstruação.', 'O tecido do endométrio fora do útero sangra e inflama.', 'Ultrassom com preparo ou ressonância na referência.', 'Analgesia e ginecologia. Dor nova e diferente: procurar outra causa.',
        function (c) { return mulher(c) && jovem(c, 50) && sim(c, 'episodio_previo') && embaixo(c) && op(c, 'teste_gravidez', 'negativo'); }),
      d('ovulacao', 'Dor da ovulação', 'leve', 'Meio do ciclo, um lado só, dura horas a dois dias.', 'O folículo se rompe e solta pouco líquido.', 'Clínico, com teste de gravidez negativo.', 'Analgesia e casa. Dor intensa: pensar em torção ou cisto roto.',
        function (c) { return mulher(c) && jovem(c, 50) && op(c, 'teste_gravidez', 'negativo') && em(c, ['fid', 'fie']) && op(c, 'atraso_menstrual', 'nao') && nor(c, 'defesa'); }),
      d('mioma', 'Mioma em degeneração ou torcido', 'moderada', 'Mioma conhecido, dor em um ponto do útero, comum na gestação.', 'O mioma cresce mais que o seu sangue e sofre.', 'Ultrassom.', 'Analgesia. Abdome agudo, sangramento ou gestação com contração: transferir.',
        function (c) { return mulher(c) && em(c, ['hipogastrio']) && alt(c, 'palpacao') && sim(c, 'sangramento_vaginal'); }),
      d('abortamento', 'Ameaça de aborto ou abortamento', 'moderada', 'Gestação inicial com cólica e sangramento.', 'O útero contrai para expulsar o conteúdo.', 'Beta-hCG, exame especular e ultrassom. Tipo sanguíneo.', 'Primeiro afastar ectópica. Febre ou muito sangue: transferir. Conferir Rh.',
        function (c) { return gestante(c) && sim(c, 'sangramento_vaginal'); }),
      d('dpp', 'Descolamento prematuro da placenta', 'grave', 'Segunda metade da gestação, útero duro e dolorido, pressão alta ou trauma.', 'O sangue separa a placenta do útero e pode ficar escondido.', 'Clínico. Ultrassom normal não afasta.', 'Dois acessos, lado esquerdo e maternidade já.',
        function (c) { return gestante(c) && sim(c, 'contracao') && (sim(c, 'sangramento_vaginal') || op(c, 'tipo', 'continua') || acima(c, 'pas', 139)); }),
      d('trabalho_parto', 'Trabalho de parto, inclusive prematuro', 'moderada', 'Barriga que endurece em ritmo, perda de líquido ou vontade de fazer força.', 'O útero contrai e o colo abre.', 'Contar contrações e examinar o colo, se não há sangramento.', 'Falar com a maternidade. Se o parto é iminente, não transportar às pressas.',
        function (c) { return gestante(c) && sim(c, 'contracao'); }),
      d('rotura_uterina', 'Rotura uterina', 'grave', 'Cesárea prévia, dor súbita, contração que para e choque.', 'A cicatriz do útero abre.', 'Clínico, na sala de cirurgia.', 'Volume, sangue e cirurgia imediata.',
        function (c) { return gestante(c) && tem(c, 'cirurgia_abdominal') && op(c, 'inicio', 'subito') && (abaixo(c, 'pas', 100) || alt(c, 'defesa')); }),
      d('corioamnionite', 'Infecção intra-amniótica', 'grave', 'Gestante com febre, bolsa rota, útero dolorido ou líquido fétido.', 'As bactérias sobem da vagina para as membranas.', 'Clínico, com hemograma e avaliação fetal.', 'Antibiótico e maternidade já.',
        function (c) { return gestante(c) && febre(c) && em(c, ['hipogastrio', 'difusa']); }),
      d('endometrite', 'Endometrite puerperal ou pós-aborto', 'grave', 'Dias após parto ou aborto, com febre, dor embaixo e lóquio fétido.', 'A bactéria invade o útero que ainda está aberto.', 'Clínico. Ultrassom procura restos.', 'Antibiótico e internar. Aborto infectado: esvaziar o útero.',
        function (c) { return mulher(c) && febre(c) && sim(c, 'corrimento') && sim(c, 'sangramento_vaginal'); }),
      d('abscesso_tubo_ovariano', 'Abscesso tubo-ovariano', 'grave', 'DIP que não melhora, febre, massa ou dor de um lado, com DIU.', 'O pus se fecha entre trompa e ovário.', 'Ultrassom ou tomografia.', 'Antibiótico venoso e internar. Roto: cirurgia.',
        function (c) { return mulher(c) && febre(c) && embaixo(c) && (tem(c, 'diu') || sim(c, 'corrimento')) && alt(c, 'palpacao'); }),
      d('figado_gorduroso_gestacao', 'Fígado gorduroso agudo da gestação', 'grave', 'Terceiro trimestre, vômito, icterícia, sede e glicemia baixa.', 'O fígado para de produzir glicose e fatores de coagulação.', 'Glicemia, hepatograma, INR e creatinina.', 'Corrigir a glicemia e transferir: o tratamento é o parto.',
        function (c) { return gestante(c) && sim(c, 'vomito') && (sim(c, 'ictericia') || abaixo(c, 'hgt', 70)); }),
      d('cancer_ovario', 'Tumor de ovário', 'moderada', 'Mais de 50 anos, barriga que cresce, empachamento e urina frequente.', 'O tumor ocupa a pelve e produz líquido.', 'Ultrassom e tomografia.', 'Dor aguda: torção, transferir. Estável: ginecologia oncológica.',
        function (c) { return mulher(c) && anos(c, 50) && alt(c, 'inspecao') && !sim(c, 'parou_fezes_gases') && op(c, 'inicio', 'dias'); }),
      d('hiperestimulacao', 'Síndrome de hiperestimulação ovariana', 'grave', 'Tratamento para engravidar, barriga inchada, vômito e pouca urina.', 'O líquido sai do vaso e os ovários crescem.', 'Ultrassom, hematócrito e creatinina.', 'Avisar a reprodução. Dispneia ou pouca urina: internar.',
        function (c) { return mulher(c) && jovem(c, 50) && alt(c, 'inspecao') && op(c, 'urinando', 'nao'); })
    ] },
    { sistema: 'Metabólico, hematológico e retroperitônio', itens: [
      d('crise_adrenal', 'Crise adrenal', 'grave', 'Vômito, pressão baixa que não sobe, corticoide suspenso ou pele escura.', 'Falta cortisol, e o vaso e o intestino perdem o controle.', 'Sódio, potássio e glicemia. Cortisol sem atrasar.', 'Hidrocortisona e volume já. Abrir hipotensão.',
        function (c) { return tem(c, 'corticoide_cronico') && (abaixo(c, 'pas', 100) || (sim(c, 'vomito') && abaixo(c, 'hgt', 70))); }),
      d('hipercalcemia', 'Hipercalcemia', 'moderada', 'Constipação, sede, muita urina e confusão. Câncer ou pedras repetidas.', 'O cálcio alto freia o intestino e desidrata.', 'Cálcio total ou iônico, creatinina e ECG.', 'Hidratar. Confusão ou rim ruim: internar.',
        function (c) { return tem(c, 'litiase_renal') && sim(c, 'parou_fezes_gases'); }),
      d('porfiria', 'Porfiria aguda', 'grave', 'Crises de dor forte com exame pobre, fraqueza, confusão e urina que escurece ao sol.', 'O fígado acumula precursores tóxicos para os nervos.', 'Porfobilinogênio na urina, na referência.', 'Evitar remédio que piora, dar glicose se vomita e transferir.',
        function (c) { return sim(c, 'desproporcional') && sim(c, 'episodio_previo') && jovem(c, 50); }),
      d('uremia', 'Uremia', 'moderada', 'Doença renal, náusea, soluço, pouca urina e hálito forte.', 'As toxinas irritam o estômago e o intestino.', 'Creatinina, potássio e ECG.', 'Potássio alto, pericardite ou confusão: transferir para diálise.',
        function (c) { return tem(c, 'drc') && sim(c, 'vomito'); }),
      d('falciforme', 'Crise da doença falciforme ou sequestro no baço', 'grave', 'Dor igual às crises, ou baço crescendo com palidez rápida.', 'A hemácia em foice fecha vasos ou fica presa no baço.', 'Hemoglobina, reticulócitos e ultrassom.', 'Analgesia rápida. Queda da hemoglobina: sangue e transferir.'),
      d('hematoma_retroperitoneal', 'Hematoma do retroperitônio ou do músculo reto', 'grave', 'Anticoagulante, tosse forte ou punção na virilha, com dor súbita ou caroço na parede.', 'O sangue se esconde no músculo ou atrás do peritônio.', 'Hemoglobina, INR e tomografia.', 'Suspender e reverter com a referência. Instável: transferir já.',
        function (c) { return tem(c, 'anticoagulante') && (op(c, 'inicio', 'subito') || alt(c, 'mucosas') || alt(c, 'palpacao')); }),
      d('rotura_baco', 'Rotura do baço', 'grave', 'Trauma recente ou mononucleose, dor à esquerda e no ombro esquerdo.', 'O sangue irrita o diafragma e a dor sobe.', 'Ultrassom com líquido livre.', 'Dois acessos e cirurgia. Instável não espera tomografia.',
        function (c) { return em(c, ['hce']) && sim(c, 'dor_ombro'); }),
      d('angioedema_intestinal', 'Angioedema hereditário do intestino', 'moderada', 'Crises de cólica com vômito, que somem em dias, e inchaço sem placas. IECA.', 'A bradicinina incha a parede da alça.', 'C4 e inibidor de C1. Imagem mostra alça espessa.', 'Corticoide e adrenalina não resolvem. Suspender IECA e tratar com a referência.',
        function (c) { return tem(c, 'ieca_bra') && op(c, 'tipo', 'colica') && sim(c, 'episodio_previo'); }),
      d('ptt', 'Púrpura trombocitopênica trombótica', 'grave', 'Dor, manchas roxas, palidez e confusão ou déficit que oscila.', 'Microtrombos gastam plaquetas e quebram hemácias.', 'Plaquetas, esquizócitos, DHL e creatinina.', 'Não transfundir plaquetas sem a hematologia. Transferir já.',
        function (c) { return alt(c, 'mucosas') && abaixo(c, 'glasgow', 15); })
    ] },
    { sistema: 'Infeccioso', itens: [
      d('dengue_alarme', 'Dengue com sinal de alarme', 'grave', 'Febre há 3 a 7 dias, dor contínua, vômito, tontura ou sangramento.', 'O plasma vaza e a cápsula do fígado estica.', 'Hematócrito, plaquetas e ultrassom. NS1 ou sorologia.', 'Volume já pelo protocolo, sem AINE, e internar.',
        function (c) { return febre(c) && op(c, 'inicio', 'dias') && sim(c, 'vomito') && !sim(c, 'disuria'); }),
      d('leptospirose', 'Leptospirose', 'grave', 'Enchente ou rato, dor na panturrilha, olho vermelho e icterícia.', 'A bactéria atinge fígado, rim e capilares.', 'Creatinina, potássio, plaquetas e sorologia.', 'Antibiótico, notificar e internar se icterícia, pouca urina ou tosse.',
        function (c) { return febre(c) && sim(c, 'ictericia'); }),
      d('malaria', 'Malária', 'grave', 'Febre com calafrio após viagem à Amazônia ou à África.', 'O parasita rompe hemácias e aumenta o baço.', 'Gota espessa ou teste rápido, repetidos.', 'Notificar e tratar pela rede. Grave ou gestante: internar.'),
      d('febre_amarela', 'Febre amarela', 'grave', 'Não vacinado, mata ou área com macaco morto, febre, vômito e icterícia.', 'O vírus destrói o fígado e a coagulação.', 'TGO maior que TGP, INR, creatinina e PCR.', 'Notificar já e transferir para UTI. Sem AAS nem AINE.',
        function (c) { return febre(c) && sim(c, 'ictericia') && sim(c, 'vomito'); }),
      d('febre_tifoide', 'Febre tifoide', 'grave', 'Febre de mais de uma semana, dor de cabeça, constipação ou diarreia e água insegura.', 'A bactéria invade a parede do íleo, que pode perfurar.', 'Hemocultura.', 'Antibiótico, notificar. Dor súbita ou defesa: cirurgia.',
        function (c) { return febre(c) && op(c, 'inicio', 'dias') && em(c, ['fid', 'difusa']) && nao(c, 'vomito'); }),
      d('tuberculose_abdominal', 'Tuberculose peritoneal ou intestinal', 'moderada', 'Semanas de febre, emagrecimento e barriga aumentada. HIV.', 'O bacilo atinge o íleo ou o peritônio.', 'Líquido da ascite com ADA, tomografia e biópsia.', 'Encaminhar rápido. Obstrução: internar.',
        function (c) { return febre(c) && sim(c, 'perda_peso'); }),
      d('parasitose', 'Ascaridíase, giardíase ou outra verminose', 'leve', 'Cólica vaga, gases, verme nas fezes ou saneamento ruim. Bolo de áscaris obstrui.', 'O parasita irrita ou ocupa o intestino e pode entrar na via biliar.', 'Parasitológico de fezes e hemograma.', 'Tratar e casa. Vômito com distensão: obstrução.'),
      d('estrongiloidiase', 'Estrongiloidíase disseminada', 'grave', 'Corticoide ou imunossupressão, dor, diarreia, chiado e sepse.', 'A larva se multiplica e leva bactérias do intestino ao sangue.', 'Larva nas fezes ou no escarro. O eosinófilo pode faltar.', 'Internar, tratar o verme e a sepse.',
        function (c) { return (tem(c, 'corticoide_cronico') || tem(c, 'imunossupressao')) && sim(c, 'diarreia') && febre(c); }),
      d('zoster', 'Herpes-zóster', 'leve', 'Dor em faixa, de um lado, que queima antes das bolhas.', 'O vírus inflama o nervo da parede.', 'Clínico. Olhar a pele e rever em dias.', 'Antiviral se no início. Imunossuprimido ou espalhado: internar.',
        function (c) { return op(c, 'tipo', 'queimacao') && em(c, ['flanco_d', 'flanco_e', 'hcd', 'hce']) && nor(c, 'defesa') && !sim(c, 'vomito'); })
    ] },
    { sistema: 'Tóxico, peçonhento, reumatológico, parede e funcional', itens: [
      d('acidente_latrodectus', 'Viúva-negra ou escorpião', 'grave', 'Picada, barriga dura como tábua, suor, vômito e pulso alterado.', 'O veneno solta neurotransmissor e contrai o músculo.', 'Clínico.', 'CIATox, analgesia e soro se indicado. Não operar pela rigidez sem checar a picada.'),
      d('chumbo', 'Intoxicação por chumbo', 'moderada', 'Trabalho com bateria, solda ou munição, cólica, constipação e anemia.', 'O chumbo atinge nervos do intestino e a hemoglobina.', 'Chumbo no sangue.', 'Afastar da fonte, notificar e toxicologia.',
        function (c) { return op(c, 'tipo', 'colica') && sim(c, 'episodio_previo') && alt(c, 'mucosas') && homem(c); }),
      d('canabinoide', 'Vômitos por uso de maconha', 'leve', 'Uso quase diário, crises de vômito e alívio com banho quente.', 'O uso crônico desregula o controle do vômito.', 'Exclusão: gravidez, lipase, glicemia e eletrólitos.', 'Hidratar e orientar a parar.',
        function (c) { return jovem(c, 50) && sim(c, 'vomito') && sim(c, 'episodio_previo') && nor(c, 'defesa') && !tem(c, 'diabetes'); }),
      d('caustico', 'Ingestão de cáustico', 'grave', 'Soda, ácido ou desentupidor, com dor, baba e lesão na boca. A boca pode estar normal.', 'O produto queima e pode perfurar esôfago e estômago.', 'Endoscopia precoce e tomografia na referência.', 'Não provocar vômito, não neutralizar, sem sonda às cegas. Transferir.'),
      d('vasculite_iga', 'Vasculite por IgA', 'moderada', 'Púrpura nas pernas, dor articular e cólica após infecção.', 'A inflamação dos vasos pequenos sangra na parede da alça.', 'Pele, urina e creatinina. Biópsia na referência.', 'Dor forte, sangramento ou rim alterado: internar.'),
      d('parede_abdominal', 'Dor da parede ou nervo preso', 'leve', 'Ponto do tamanho de um dedo que dói mais ao contrair a barriga.', 'O nervo fica preso ao atravessar o músculo reto.', 'Teste de Carnett: contrair e a dor não melhora.', 'Analgesia e casa. Se usa anticoagulante, afastar hematoma.',
        function (c) { return alt(c, 'palpacao') && nor(c, 'defesa') && nor(c, 'blumberg') && nao(c, 'vomito') && nao(c, 'febre') && sim(c, 'episodio_previo'); }),
      d('coluna', 'Dor da coluna ou abscesso do psoas', 'moderada', 'Dor do flanco à virilha que muda ao mexer. Febre com perna encolhida sugere psoas.', 'A raiz irritada projeta na barriga; o pus inflama o músculo.', 'Exame. Tomografia se houver febre.', 'Sem febre nem déficit: analgesia. Febre: internar.',
        function (c) { return alt(c, 'psoas') && febre(c) && op(c, 'inicio', 'dias'); }),
      d('funcional', 'Dor funcional, ansiedade ou depressão', 'leve', 'Dor de meses, exame sempre normal, ligada a estresse. Perguntar de violência.', 'Intestino e cérebro conversam pelo nervo vago; o estresse amplifica.', 'Exclusão, sem repetir exame a cada visita.', 'Acolher, avaliar risco de suicídio e garantir UBS.',
        function (c) { return sim(c, 'episodio_previo') && nor(c, 'defesa') && nor(c, 'palpacao') && nao(c, 'febre') && nao(c, 'perda_peso'); })
    ] }
  ];
}());
