window.RR = window.RR || {}; RR.queixas = RR.queixas || {};

/* Cefaleia no adulto: outros diagnósticos possíveis. Sem dose. A pista só acende com dado preenchido.
   Escrito por raciocínio clínico, sem fonte aberta: a conferir. */
(function () {
  'use strict';
  var Q = RR.queixas['cefaleia'];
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
  function menos(c, n) { var i = num(parte(c, 'pac').idade); return i !== null && i < n; }
  function mulher(c) { return parte(c, 'pac').sexo === 'F'; }
  function gestante(c) { return mulher(c) && parte(c, 'pac').gestante === true; }
  function puerpera(c) { return mulher(c) && (tem(c, 'puerperio') || sim(c, 'parto_6sem')); }
  function febre(c) { return sim(c, 'febre') || acima(c, 'tax', 37.7); }
  function defesaBaixa(c) { return tem(c, 'hiv') || tem(c, 'imunossupressao'); }
  function trovoada(c) { return op(c, 'inicio', 'trovoada'); }
  function semanas(c) { return op(c, 'inicio', 'semanas'); }
  function lento(c) { return semanas(c) || op(c, 'inicio', 'dias'); }
  function umLado(c) { return op(c, 'local', 'um_lado') || op(c, 'local', 'olho'); }
  function pressaoCranio(c) { return sim(c, 'piora_deitado') || sim(c, 'visao_dupla') || alt(c, 'movimento_olhos') || alt(c, 'us_nervo_optico'); }
  function confuso(c) { return (sim(c, 'confusao') || alt(c, 'consciencia') || abaixo(c, 'glasgow', 15)) && !sim(c, 'glasgow_habitual'); }
  function deficit(c) { return sim(c, 'fraqueza_fala') || alt(c, 'forca_face_fala') || alt(c, 'campo_visual') || alt(c, 'marcha_equilibrio'); }
  function d(id, nome, gravidade, pista, porque, confirma, conduta, quando) {
    var x = { id: id, nome: nome, gravidade: gravidade, pista: pista, porque: porque, confirma: confirma, conduta: conduta };
    if (quando) { x.quando = quando; }
    return x;
  }

  Q.outros = [
    { sistema: 'Vascular cerebral', itens: [
      d('vasoconstricao_reversivel', 'Vasoconstrição cerebral reversível', 'grave', 'Várias dores em trovoada em poucos dias, com sexo, esforço, pós-parto, descongestionante ou droga.', 'As artérias do cérebro apertam e soltam sem controle. Podem sangrar ou causar AVC.', 'Angiotomografia ou angiorressonância, só na referência. A primeira pode vir normal.', 'Conduzir como hemorragia até a imagem. Suspender o gatilho e não usar triptano.',
        function (c) { return trovoada(c) && (sim(c, 'episodio_previo') || sim(c, 'esforco_sexo') || tem(c, 'cocaina') || puerpera(c)); }),
      d('encefalopatia_posterior', 'Encefalopatia posterior reversível', 'grave', 'Pressão alta, eclâmpsia, rim doente ou imunossupressor, com convulsão e visão ruim.', 'O vaso da parte de trás do cérebro vaza, e a área da visão incha.', 'Ressonância na referência. A tomografia pode vir normal.', 'Baixar a pressão aos poucos, tratar a convulsão e transferir.',
        function (c) { return (sim(c, 'convulsao') || sim(c, 'visao_perda')) && (acima(c, 'pas', 159) || tem(c, 'drc') || tem(c, 'imunossupressao') || gestante(c) || puerpera(c)); }),
      d('aneurisma_expansao', 'Aneurisma que cresceu, sem romper', 'grave', 'Pálpebra caída, olho desviado para fora e pupila grande, com dor em volta do olho.', 'O aneurisma aperta o nervo que passa ao lado. É aviso de rotura próxima.', 'Angiotomografia de crânio, só na referência. Tomografia simples não basta.', 'Transferir agora, mesmo com dor fraca. Evitar esforço e pico de pressão.',
        function (c) { return alt(c, 'pupilas') && (umLado(c) || alt(c, 'movimento_olhos') || sim(c, 'visao_dupla')); }),
      d('malformacao_av', 'Malformação arteriovenosa ou cavernoma', 'grave', 'Dor sempre do mesmo lado, convulsão em jovem ou déficit que vai e volta.', 'Vasos frágeis sangram ou roubam sangue do cérebro em volta.', 'Ressonância e angiografia na referência.', 'Déficit ou dor súbita: transferir. Exame normal: neurologia com imagem.',
        function (c) { return menos(c, 50) && sim(c, 'convulsao') && umLado(c); }),
      d('hemorragia_cerebelar', 'Hemorragia ou infarto do cerebelo', 'grave', 'Dor na nuca, vômito e queda ao tentar andar, com força normal nos braços.', 'O cerebelo inchado fecha a saída do líquido e aperta o tronco.', 'Tomografia mostra o sangue. O infarto pode precisar de ressonância.', 'Pôr em pé no exame. Transferir para hospital com neurocirurgia.',
        function (c) { return alt(c, 'marcha_equilibrio') && (sim(c, 'vomito') || op(c, 'local', 'nuca')); }),
      d('fistula_carotidocavernosa', 'Fístula carótido-cavernosa', 'grave', 'Olho saltado que pulsa, vermelho, com sopro ouvido na têmpora. Dias após trauma.', 'A carótida rompe dentro da veia atrás do olho, e a pressão arterial vai para a órbita.', 'Angiotomografia ou angiografia na referência.', 'Transferir para neurocirurgia e oftalmologia. A visão corre risco.',
        function (c) { return sim(c, 'olho_vermelho') && (alt(c, 'movimento_olhos') || sim(c, 'visao_dupla')) && !febre(c); }),
      d('vasculite_snc', 'Vasculite do sistema nervoso central', 'grave', 'Dor em semanas, com piora do raciocínio e vários pequenos AVC.', 'O vaso inflamado fecha aos poucos, em pontos diferentes.', 'Ressonância, liquor e angiografia. Às vezes, biópsia.', 'Transferir para neurologia. Corticoide só depois de afastar infecção.',
        function (c) { return semanas(c) && deficit(c) && confuso(c); }),
      d('ait', 'Ataque isquêmico transitório', 'grave', 'Fraqueza, fala ou visão que falhou por minutos e voltou, com ou sem dor.', 'O coágulo dissolveu sozinho, mas a fonte continua lá.', 'Imagem do cérebro e das artérias, ECG e ritmo cardíaco.', 'Mesmo recuperado, tratar como aviso de AVC e transferir para investigar hoje.',
        function (c) { return sim(c, 'fraqueza_fala') && nor(c, 'forca_face_fala'); })
    ] },
    { sistema: 'Pressão e líquido do crânio', itens: [
      d('hipertensao_idiopatica', 'Hipertensão intracraniana idiopática', 'grave', 'Mulher jovem, peso alto, visão que escurece ao abaixar e zumbido que pulsa.', 'O líquido do cérebro é mal absorvido. A pressão esmaga o nervo óptico.', 'Imagem normal com veias abertas; depois, punção com medida da pressão.', 'Perda de visão: transferir hoje. Estável: neurologia e oftalmologia em dias.',
        function (c) { return mulher(c) && menos(c, 50) && lento(c) && (pressaoCranio(c) || sim(c, 'visao_perda')); }),
      d('pos_puncao', 'Cefaleia pós-punção ou pós-raqui', 'moderada', 'Dói ao sentar e passa ao deitar, dias depois de raqui, peridural ou punção.', 'O líquido vaza pelo furo. Em pé, o cérebro desce e puxa a meninge.', 'É clínico: a posição fecha. Imagem se tiver déficit, convulsão ou mudar o padrão.', 'Repouso relativo, líquido e analgésico. Falar com a anestesia sobre tampão sanguíneo.',
        function (c) { return puerpera(c) && nao(c, 'piora_deitado'); }),
      d('hipotensao_liquorica', 'Hipotensão liquórica espontânea', 'moderada', 'Dói ao ficar em pé e alivia deitado, sem punção antes. Zumbido ou nuca dolorida.', 'Um pequeno rasgo na coluna deixa o líquido vazar.', 'Ressonância com contraste, na referência.', 'Repouso e hidratação. Encaminhar logo; sonolência ou déficit: transferir.'),
      d('cisto_coloide', 'Cisto coloide do terceiro ventrículo', 'grave', 'Dores súbitas e curtas, que mudam com a posição, com vômito, queda ou desmaio.', 'O cisto age como tampa e fecha de repente a saída do líquido.', 'Tomografia de crânio, na referência.', 'Transferir para neurocirurgia. Não fazer punção lombar.',
        function (c) { return sim(c, 'sincope') && sim(c, 'piora_deitado'); }),
      d('disfuncao_valvula', 'Falha de válvula de derivação (DVP)', 'grave', 'Tem válvula no crânio e chega com dor, vômito, sonolência ou febre.', 'O cano entope ou infecta, e o líquido volta a acumular.', 'Tomografia comparada com a anterior e radiografia do trajeto.', 'Transferir direto para a neurocirurgia. Não puncionar a válvula aqui.'),
      d('chiari', 'Malformação de Chiari', 'moderada', 'Dor na nuca que vem ao tossir, espirrar ou fazer força e dura segundos a minutos.', 'O cerebelo desce e tampa a passagem do líquido na base do crânio.', 'Ressonância de crânio e coluna cervical, na referência.', 'Exame normal: neurologia. Engasgo, fraqueza ou desequilíbrio: transferir.',
        function (c) { return op(c, 'local', 'nuca') && sim(c, 'esforco_sexo') && !trovoada(c); }),
      d('apoplexia_hipofisaria', 'Apoplexia hipofisária', 'grave', 'Dor súbita, visão dupla ou perda dos lados do campo, vômito e pressão baixa.', 'O tumor da hipófise sangra, aperta o nervo óptico e para de produzir cortisol.', 'Ressonância. Sódio, glicemia e cortisol, sem esperar o resultado para tratar.', 'Suspeita com pressão baixa: corticoide de estresse com a referência e transferência já.',
        function (c) { return trovoada(c) && (sim(c, 'visao_dupla') || sim(c, 'visao_perda') || alt(c, 'movimento_olhos') || alt(c, 'campo_visual') || abaixo(c, 'pas', 100)); }),
      d('hematoma_subdural', 'Hematoma subdural crônico', 'grave', 'Idoso, anticoagulante ou álcool, com dor, lentidão ou marcha pior há semanas. Pode negar queda.', 'A veia rompe e o sangue junta devagar por baixo do osso.', 'Tomografia de crânio, só na referência.', 'Suspender anticoagulante com a referência e transferir.',
        function (c) { return semanas(c) && (anos(c, 65) || tem(c, 'anticoagulante')) && (confuso(c) || deficit(c) || sim(c, 'trauma')); })
    ] },
    { sistema: 'Infeccioso', itens: [
      d('criptococose', 'Meningite por criptococo', 'grave', 'HIV ou imunossupressão, dor há semanas e pouca febre. A nuca costuma estar livre.', 'O fungo entope a absorção do líquido, e a pressão do crânio sobe muito.', 'Antígeno criptocócico no sangue ou liquor, com medida da pressão.', 'Transferir para infectologia. A punção depois da imagem também alivia.',
        function (c) { return defesaBaixa(c) && lento(c); }),
      d('toxoplasmose', 'Neurotoxoplasmose', 'grave', 'HIV com defesa baixa, dor, convulsão ou fraqueza de um lado em dias a semanas.', 'O parasita reativa e forma abscessos no cérebro.', 'Tomografia ou ressonância com contraste e sorologia.', 'Transferir. O tratamento começa pela imagem, sem esperar biópsia.',
        function (c) { return tem(c, 'hiv') && (deficit(c) || sim(c, 'convulsao') || confuso(c)); }),
      d('meningite_tuberculosa', 'Meningite tuberculosa', 'grave', 'Febre baixa, dor e emagrecimento há semanas, com visão dupla ou confusão.', 'A inflamação fica na base do crânio e prende os nervos dos olhos.', 'Liquor com teste molecular, na referência. Radiografia do tórax ajuda.', 'Transferir e notificar. Não esperar cultura para tratar.',
        function (c) { return febre(c) && semanas(c); }),
      d('neurocisticercose', 'Neurocisticercose', 'moderada', 'Convulsão que começa no adulto, com dor. Viveu em área com porco solto e pouco saneamento.', 'A larva inflama quando morre ou bloqueia a passagem do líquido.', 'Tomografia ou ressonância. Sorologia ajuda.', 'Transferir se convulsão, vômito ou visão dupla. Antiparasitário só após a imagem.',
        function (c) { return sim(c, 'convulsao') && lento(c) && !febre(c); }),
      d('neurossifilis', 'Neurossífilis', 'moderada', 'Dor há semanas, visão ou audição pior, mancha na pele ou sífilis sem tratamento.', 'A bactéria inflama meninge, vaso e nervo óptico, em qualquer fase.', 'Teste rápido e VDRL. Liquor na referência.', 'Visão, audição ou neurológico alterado: internar. Notificar e testar HIV.',
        function (c) { return tem(c, 'hiv') && lento(c) && sim(c, 'visao_perda'); }),
      d('empiema_subdural', 'Empiema subdural', 'grave', 'Sinusite ou otite que piora, com febre, sonolência, convulsão ou inchaço na testa.', 'O pus atravessa o osso e se espalha sobre o cérebro.', 'Tomografia com contraste ou ressonância.', 'Antibiótico na veia e transferência já para neurocirurgia.',
        function (c) { return febre(c) && (sim(c, 'secrecao_nasal') || alt(c, 'seios_face')) && (confuso(c) || sim(c, 'convulsao') || deficit(c)); }),
      d('trombose_seio_cavernoso', 'Trombose do seio cavernoso', 'grave', 'Febre, pálpebra inchada, olho que não mexe e depois o outro olho também.', 'A infecção da face desce pela veia até atrás dos olhos.', 'Tomografia ou ressonância com contraste, com estudo das veias.', 'Antibiótico na veia e transferência imediata.',
        function (c) { return febre(c) && (alt(c, 'movimento_olhos') || alt(c, 'olho_exame') || sim(c, 'visao_dupla')); }),
      d('celulite_orbitaria', 'Celulite orbitária', 'grave', 'Olho saltado e doloroso ao mover, com febre e sinusite.', 'A infecção passou do seio da face para a órbita e aperta o nervo óptico.', 'Tomografia de órbitas, na referência.', 'Antibiótico na veia e transferir hoje. Pálpebra inchada com olho livre é mais simples.',
        function (c) { return sim(c, 'secrecao_nasal') && (sim(c, 'olho_vermelho') || alt(c, 'olho_exame') || alt(c, 'movimento_olhos')); }),
      d('mastoidite', 'Otite média complicada ou mastoidite', 'grave', 'Dor de ouvido com inchaço atrás da orelha, que empurra o pavilhão para a frente.', 'A infecção come o osso vizinho do cérebro.', 'Otoscopia e exame. Tomografia na referência.', 'Antibiótico na veia e transferência para otorrino.'),
      d('meningite_viral', 'Meningite viral', 'moderada', 'Febre, dor e luz que incomoda, em pessoa alerta e com bom aspecto.', 'O vírus inflama a meninge e costuma curar sozinho.', 'Só o liquor separa da bacteriana.', 'Sem liquor, tratar como bacteriana e transferir. Notificar.',
        function (c) { return febre(c) && alt(c, 'rigidez_nuca') && nor(c, 'consciencia'); }),
      d('leptospirose', 'Leptospirose', 'grave', 'Enchente, esgoto ou rato, dor na panturrilha, olho vermelho sem pus e febre.', 'A bactéria inflama os vasos, o rim, o fígado e às vezes a meninge.', 'Creatinina, potássio, plaquetas e bilirrubina. Sorologia depois.', 'Antibiótico cedo e notificar. Icterícia, pouca urina ou tosse com sangue: transferir.',
        function (c) { return febre(c) && sim(c, 'dor_retro_orbital_mialgia') && sim(c, 'olho_vermelho'); }),
      d('febre_maculosa', 'Febre maculosa', 'grave', 'Carrapato, capivara, cavalo ou mata nos últimos 15 dias. Febre, dor forte e manchas em punho e tornozelo.', 'A bactéria fura os vasos pequenos do corpo todo.', 'Sorologia só confirma depois. A mancha pode faltar no começo.', 'Doxiciclina na suspeita, sem esperar exame. Notificar e transferir.',
        function (c) { return febre(c) && alt(c, 'petequias'); }),
      d('malaria', 'Malária', 'grave', 'Febre com calafrio após viagem à Amazônia ou à África, mesmo semanas depois.', 'O parasita rompe as hemácias e pode entupir vasos do cérebro.', 'Gota espessa ou teste rápido, repetidos se negativos.', 'Confusão, icterícia ou vômito: transferir. Notificar e tratar pela referência.'),
      d('chikungunya_zika', 'Chikungunya ou zika', 'moderada', 'Febre com dor forte nas juntas, ou mancha que coça e olho vermelho sem pus.', 'O mesmo mosquito da dengue passa os três vírus.', 'Teste molecular nos primeiros dias; sorologia depois.', 'Conduzir como dengue até afastar. Notificar. Gestante: avisar o pré-natal.',
        function (c) { return febre(c) && sim(c, 'dor_retro_orbital_mialgia'); }),
      d('gripe_covid', 'Influenza ou covid', 'leve', 'Febre, dor no corpo, tosse ou coriza e contato doente.', 'A resposta ao vírus deixa cabeça e músculo doloridos.', 'Clínico. Teste rápido, se houver.', 'Ver a saturação. Grupo de risco: antiviral. Casa com retorno explicado.',
        function (c) { return febre(c) && (sim(c, 'secrecao_nasal') || sim(c, 'dor_retro_orbital_mialgia')) && nor(c, 'rigidez_nuca'); }),
      d('febre_tifoide', 'Febre tifoide', 'moderada', 'Febre que sobe por dias, dor de cabeça, barriga ruim e pulso lento para a febre.', 'A bactéria passa do intestino para o sangue.', 'Hemocultura.', 'Notificar e tratar. Sangramento, barriga dura ou confusão: transferir.',
        function (c) { return febre(c) && lento(c) && abaixo(c, 'fc', 80); }),
      d('zoster', 'Herpes zóster na face', 'moderada', 'Queimação de um lado da testa ou da nuca, e bolhas em faixa dias depois.', 'O vírus acorda no nervo. A dor vem antes da pele.', 'É clínico. Olhe couro cabeludo, orelha e ponta do nariz.', 'Antiviral cedo. Olho vermelho ou bolha no nariz: oftalmologia hoje.',
        function (c) { return op(c, 'tipo', 'pontada_choque') && (anos(c, 50) || defesaBaixa(c)); }),
      d('mononucleose_hiv_agudo', 'Mononucleose ou infecção aguda pelo HIV', 'moderada', 'Febre, garganta, gânglios e mancha no corpo, semanas após exposição.', 'A primeira resposta a esses vírus inflama também a meninge.', 'Hemograma e teste de HIV. Na fase aguda, o teste rápido pode falhar.', 'Bom estado: casa, com exame e retorno. Confusão ou rigidez: transferir.',
        function (c) { return febre(c) && lento(c) && nor(c, 'rigidez_nuca'); }),
      d('endocardite', 'Endocardite com embolia cerebral', 'grave', 'Febre há dias, sopro, prótese valvar ou droga na veia, com déficit.', 'A vegetação solta pedaços infectados para o cérebro.', 'Hemoculturas e ecocardiograma na referência.', 'Transferir. Não anticoagular nem trombolisar por conta própria.',
        function (c) { return febre(c) && deficit(c) && tem(c, 'cardiopatia'); }),
      d('raiva_outras_encefalites', 'Raiva e outras encefalites virais raras', 'grave', 'Mordida de animal ou morcego, viagem ou mata, com agitação, febre e dor para engolir.', 'O vírus sobe pelo nervo ou pelo sangue até o cérebro.', 'Exames no laboratório de referência.', 'Isolar, notificar já e transferir. Mordida recente sem sintoma: profilaxia hoje.')
    ] },
    { sistema: 'Outras cefaleias primárias', itens: [
      d('hemicrania_paroxistica', 'Hemicrania paroxística', 'moderada', 'Crises de 2 a 30 minutos, muitas por dia, com lágrima do mesmo lado.', 'O mesmo reflexo da salvas, em crises mais curtas e mais frequentes.', 'Resposta completa à indometacina. Imagem na primeira vez.', 'Neurologia. Olho duro ou pupila alterada: não é isso.',
        function (c) { return sim(c, 'lacrimeja') && sim(c, 'crise_curta') && mulher(c); }),
      d('hemicrania_continua', 'Hemicrania contínua', 'moderada', 'Dor de um lado só, todo dia, há meses, com lágrima ou nariz entupido nas pioras.', 'O trigêmeo de um lado fica ligado o tempo todo.', 'Resposta à indometacina, com imagem normal.', 'Encaminhar à neurologia com imagem.',
        function (c) { return umLado(c) && semanas(c) && sim(c, 'lacrimeja'); }),
      d('sunct', 'Dor em fisgadas com olho vermelho (SUNCT)', 'moderada', 'Fisgadas de segundos a minutos em volta do olho, que lacrimeja, dezenas por dia.', 'O trigêmeo e o nervo da lágrima disparam juntos.', 'Ressonância, porque lesão de hipófise imita.', 'Encaminhar à neurologia com imagem.',
        function (c) { return op(c, 'tipo', 'pontada_choque') && sim(c, 'lacrimeja'); }),
      d('cefaleia_esforco_tosse', 'Cefaleia primária do esforço, da tosse ou do sexo', 'moderada', 'Dor que só vem com esforço, tosse ou orgasmo, e já se repetiu igual.', 'A pressão sobe de repente nas veias e artérias da cabeça.', 'Só depois de afastar hemorragia e Chiari por imagem.', 'Primeira vez: transferir como hemorragia. Já investigada: neurologia.',
        function (c) { return sim(c, 'esforco_sexo') && sim(c, 'episodio_previo'); }),
      d('cefaleia_hipnica', 'Cefaleia hípnica', 'leve', 'Mais de 50 anos, acorda sempre na mesma hora da noite com dor, sem outros sinais.', 'Tem ligação com o relógio do sono.', 'Exclusão: imagem, pressão da madrugada e apneia.', 'Exame normal: neurologia.',
        function (c) { return anos(c, 50) && sim(c, 'acorda_noite') && nao(c, 'piora_deitado'); }),
      d('pontadas_primarias', 'Cefaleia em pontadas', 'leve', 'Pontadas de segundos que mudam de lugar, sem gatilho, em quem tem enxaqueca.', 'São disparos soltos do nervo, sem lesão.', 'É clínico, com exame normal.', 'Explicar e liberar. Sempre no mesmo ponto: pedir imagem.',
        function (c) { return op(c, 'tipo', 'pontada_choque') && tem(c, 'enxaqueca_previa'); }),
      d('diaria_nova', 'Cefaleia diária persistente desde o início', 'moderada', 'Lembra o dia em que a dor começou, e ela nunca mais saiu.', 'A causa é incerta. Costuma vir depois de virose ou estresse.', 'Exclusão: imagem com veias e, às vezes, pressão do liquor.', 'Exame normal: neurologia com imagem. Não chamar de tensional.',
        function (c) { return semanas(c) && nao(c, 'episodio_previo'); }),
      d('enxaqueca_hemiplegica', 'Enxaqueca hemiplégica ou com aura de tronco', 'grave', 'Fraqueza de um lado, fala enrolada ou vertigem junto da aura, com casos na família.', 'A onda da aura pega a área do movimento ou o tronco.', 'Só depois de afastar AVC por imagem.', 'Tratar como AVC e transferir. Sem triptano.',
        function (c) { return sim(c, 'aura') && deficit(c); }),
      d('enxaqueca_vestibular', 'Enxaqueca vestibular', 'leve', 'Vertigem de minutos a dias em quem tem enxaqueca, com luz e som que incomodam.', 'A enxaqueca atinge também a via do equilíbrio.', 'É clínico. A marcha e os olhos precisam estar normais.', 'Tratar a crise e encaminhar. Não consegue andar: transferir.'),
      d('menstrual', 'Enxaqueca menstrual', 'leve', 'Crise que volta de dois dias antes a três dias depois da menstruação começar.', 'A queda do estrogênio sensibiliza o trigêmeo.', 'Diário da dor por três ciclos.', 'Tratar como enxaqueca. UBS ou ginecologia para prevenção.',
        function (c) { return mulher(c) && tem(c, 'enxaqueca_previa') && nao(c, 'padrao_mudou') && menos(c, 50); })
    ] },
    { sistema: 'Olhos, ouvido, dentes e face', itens: [
      d('neurite_optica', 'Neurite óptica', 'moderada', 'Adulto jovem, visão de um olho que piora em dias e dor ao mexer o olho.', 'O nervo óptico inflama e perde a capa.', 'Pupila que reage pior de um lado. Ressonância na referência.', 'Oftalmologia ou neurologia em 24 horas.',
        function (c) { return menos(c, 50) && sim(c, 'visao_perda') && nao(c, 'olho_vermelho'); }),
      d('uveite', 'Uveíte ou esclerite', 'moderada', 'Olho vermelho e dolorido, luz que dói, pupila pequena. Doença reumática ajuda.', 'A inflamação dentro do olho irrita o músculo da pupila.', 'Lâmpada de fenda, com oftalmologia.', 'Oftalmologia em 24 horas. Não dar colírio de corticoide sem ele.',
        function (c) { return sim(c, 'olho_vermelho') && sim(c, 'luz_som'); }),
      d('ceratite', 'Úlcera ou lesão da córnea', 'moderada', 'Lente de contato, solda ou trauma, com olho que arde, lacrimeja e não abre.', 'A córnea é muito inervada: um arranhão dói na testa.', 'Fluoresceína, se houver, ou oftalmologia.', 'Retirar a lente. Mancha branca ou visão baixa: oftalmologia hoje.',
        function (c) { return sim(c, 'olho_vermelho') && sim(c, 'lacrimeja'); }),
      d('cansaco_visual', 'Erro de refração ou cansaço visual', 'leve', 'Peso na testa no fim do dia, depois de tela ou leitura. Melhora no descanso.', 'O músculo do olho trabalha demais para focar.', 'Exame de vista.', 'Casa, pausas na tela e consulta com oftalmologia.',
        function (c) { return op(c, 'local', 'testa_face') && op(c, 'intensidade', 'leve') && nao(c, 'visao_perda') && nao(c, 'secrecao_nasal'); }),
      d('atm', 'Disfunção da articulação da mandíbula', 'leve', 'Dor na têmpora ao mastigar, estalo na mandíbula, range os dentes à noite.', 'O músculo da mastigação trabalha sem descanso.', 'Palpar o músculo e a articulação. Depois dos 50, afastar arterite.', 'Analgésico simples, comida macia e dentista.',
        function (c) { return sim(c, 'mandibula_couro') && nor(c, 'arteria_temporal') && menos(c, 50); }),
      d('dental', 'Abscesso ou outra dor de dente', 'leve', 'Dor na face que piora com quente, frio ou ao morder. Dente quebrado.', 'O nervo do dente é ramo do trigêmeo, e a dor sobe.', 'Bater de leve nos dentes. Radiografia no dentista.', 'Analgésico e dentista. Febre com boca que não abre ou língua elevada: transferir.',
        function (c) { return op(c, 'local', 'testa_face') && nao(c, 'secrecao_nasal'); }),
      d('otalgia', 'Otite ou rolha de cera', 'leve', 'Dor perto da orelha, audição abafada ou dor ao puxar o pavilhão.', 'O ouvido divide nervos com a face e a garganta.', 'Otoscopia.', 'Tratar o ouvido. Inchaço atrás da orelha ou face torta: transferir.',
        function (c) { return umLado(c) && febre(c) && nor(c, 'rigidez_nuca'); }),
      d('tolosa_hunt', 'Síndrome de Tolosa-Hunt', 'moderada', 'Dor atrás de um olho por dias, seguida de visão dupla.', 'Uma inflamação prende os nervos que mexem o olho.', 'Ressonância. É exclusão: aneurisma e tumor vêm antes.', 'Transferir para imagem. Não dar corticoide antes.',
        function (c) { return op(c, 'local', 'olho') && (sim(c, 'visao_dupla') || alt(c, 'movimento_olhos')); })
    ] },
    { sistema: 'Pescoço e parede', itens: [
      d('cervicogenica', 'Cefaleia cervicogênica', 'leve', 'Dor que sobe da nuca para um lado e muda ao mexer o pescoço.', 'Os nervos altos do pescoço e o trigêmeo se encontram no mesmo ponto.', 'Exame do pescoço, com neurológico normal.', 'Analgésico, calor e fisioterapia. Dor nova após torção: pensar em dissecção.',
        function (c) { return alt(c, 'musculatura_cervical') && sim(c, 'dor_pescoco') && nor(c, 'pupilas'); }),
      d('tendinite_longo', 'Tendinite ou abscesso atrás da faringe', 'grave', 'Dor na nuca ao dobrar o pescoço e dor ao engolir, com ou sem febre.', 'A inflamação na frente da coluna trava o pescoço e parece meningite.', 'Tomografia de pescoço, na referência.', 'Febre, baba ou voz abafada: via aérea em risco, transferir.',
        function (c) { return febre(c) && alt(c, 'rigidez_nuca') && sim(c, 'dor_pescoco'); }),
      d('fratura_cervical', 'Fratura ou instabilidade da coluna cervical alta', 'grave', 'Dor na nuca após queda, câncer ou artrite reumatoide, com formigamento nos braços.', 'O osso solto pode apertar a medula.', 'Tomografia de coluna cervical, na referência.', 'Colar, alinhar e transferir.',
        function (c) { return sim(c, 'trauma') && (sim(c, 'dor_pescoco') || sim(c, 'trauma_perigoso')); }),
      d('pos_traumatica', 'Cefaleia pós-traumática', 'leve', 'Dor nos dias após a batida, com irritação, sono ruim e tontura. Exame normal.', 'O cérebro sacudido leva semanas para se ajustar.', 'Clínico, depois de aplicar a regra da tomografia.', 'Repouso relativo e volta gradual. Piora ou sonolência: transferir.',
        function (c) { return sim(c, 'trauma') && nor(c, 'consciencia') && nor(c, 'forca_face_fala'); })
    ] },
    { sistema: 'Metabólico, tóxico e medicamentoso', itens: [
      d('hipoglicemia', 'Hipoglicemia', 'grave', 'Suor, tremor, fome e confusão em quem usa insulina ou sulfonilureia.', 'O cérebro vive de açúcar e não guarda reserva.', 'Glicemia capilar.', 'Corrigir já e examinar de novo. Sulfonilureia: observar, porque volta a cair.',
        function (c) { return abaixo(c, 'hgt', 70); }),
      d('hiponatremia', 'Sódio baixo', 'grave', 'Diurético tiazídico, antidepressivo, vômito ou muita água, com náusea e confusão.', 'A água entra no neurônio e o cérebro incha.', 'Sódio no sangue.', 'Convulsão ou sonolência: transferir. Não corrigir rápido por conta própria.',
        function (c) { return confuso(c) && (sim(c, 'vomito') || tem(c, 'has')); }),
      d('hipoxia_hipercapnia', 'Falta de oxigênio ou gás carbônico alto', 'grave', 'Dor ao acordar em quem tem DPOC, obesidade ou apneia, com sono de dia.', 'O gás carbônico dilata os vasos do cérebro.', 'Saturação e gasometria.', 'Oxigênio titulado e capítulo de dispneia. Sonolência: ventilar e transferir.',
        function (c) { return abaixo(c, 'spo2', 92) && !sim(c, 'fumaca_gas'); }),
      d('apneia_sono', 'Apneia do sono', 'leve', 'Ronco, sono de dia e dor ao acordar que passa em poucas horas.', 'De noite falta oxigênio e sobra gás carbônico.', 'Polissonografia.', 'Exame normal: UBS e estudo do sono.',
        function (c) { return semanas(c) && sim(c, 'piora_deitado') && tem(c, 'has'); }),
      d('abstinencia_cafeina', 'Falta de cafeína', 'leve', 'Parou café ou jejuou. Dor em 12 a 24 horas, que passa com uma xícara.', 'Sem cafeína, os vasos do cérebro abrem de repente.', 'História.', 'Voltar ao café e reduzir aos poucos.'),
      d('ressaca_alcool', 'Ressaca ou abstinência de álcool', 'moderada', 'Bebeu ontem, ou parou há 1 a 3 dias, com tremor, suor e agitação.', 'Na ressaca há desidratação. Na abstinência, o cérebro perde o freio.', 'História, glicemia e procura de trauma na cabeça.', 'Ressaca: hidratar. Tremor, confusão ou convulsão: tratar abstinência e observar.'),
      d('medicamento', 'Cefaleia por remédio', 'leve', 'Começou após nitrato, anlodipino, sildenafila, hormônio ou antibiótico novo.', 'Muitos abrem vasos. Tetraciclina e isotretinoína sobem a pressão do crânio.', 'Relação no tempo e melhora ao trocar.', 'Trocar com quem prescreveu. Visão turva: transferir para ver o nervo óptico.'),
      d('estimulantes', 'Cocaína, anfetamina ou descongestionante', 'grave', 'Uso recente, pressão alta, pupila grande, agitação ou dor súbita.', 'A artéria aperta e a pressão dispara: pode sangrar ou infartar.', 'Tomografia se dor súbita ou déficit. ECG.', 'Acalmar e baixar a agitação. Dor em trovoada ou déficit: transferir.',
        function (c) { return tem(c, 'cocaina'); }),
      d('crise_tiramina', 'Crise de pressão por inibidor da MAO', 'grave', 'Usa tranilcipromina e comeu queijo curado, embutido, vinho, ou tomou descongestionante.', 'Sobra noradrenalina, e a pressão sobe em minutos.', 'História e pressão.', 'Emergência: monitor, combinar droga com a toxicologia e transferir.',
        function (c) { return trovoada(c) && acima(c, 'pas', 179); }),
      d('sindrome_serotoninergica', 'Síndrome serotoninérgica', 'grave', 'Antidepressivo com tramadol, linezolida ou outro, com tremor, suor, diarreia e reflexo vivo.', 'Sobra serotonina no cérebro e na medula.', 'Clínico: abalos no tornozelo ao dobrar o pé.', 'Suspender os remédios, controlar agitação e temperatura e transferir se febre alta.',
        function (c) { return febre(c) && confuso(c) && acima(c, 'fc', 110); }),
      d('chumbo_solvente', 'Intoxicação por solvente, agrotóxico ou chumbo', 'moderada', 'Tinta, gasolina, bateria ou lavoura. Melhora na folga e colegas com o mesmo.', 'O vapor ou o metal age direto no cérebro.', 'História de trabalho. Dosagem na referência.', 'Afastar da exposição, ligar para o CIATox e notificar. Saliva e pupila pequena: transferir.',
        function (c) { return sim(c, 'fumaca_gas'); }),
      d('altitude_mergulho', 'Mal da altitude ou acidente de mergulho', 'grave', 'Subiu montanha há menos de 3 dias, ou mergulhou com cilindro há menos de 1 dia.', 'Na altitude falta oxigênio. No mergulho, bolhas de ar fecham vasos.', 'História.', 'Descer ou deitar, oxigênio e transferir se confuso, tonto ou fraco.')
    ] },
    { sistema: 'Clínico geral e endócrino', itens: [
      d('feocromocitoma', 'Feocromocitoma', 'moderada', 'Crises de dor, suor e coração disparado, com pressão que sobe e desce.', 'O tumor solta adrenalina em pulsos.', 'Metanefrinas e imagem, fora da crise, na referência.', 'Não dar betabloqueador sozinho. Pressão muito alta com sintoma: transferir.',
        function (c) { return acima(c, 'pas', 179) && acima(c, 'fc', 110); }),
      d('insuf_adrenal', 'Insuficiência adrenal', 'grave', 'Parou corticoide, com fraqueza, vômito, pressão e glicemia baixas.', 'Sem cortisol, o vaso não segura a pressão.', 'Sódio, potássio, glicemia e cortisol. Não esperar para tratar.', 'Corticoide de estresse, volume e transferência.',
        function (c) { return tem(c, 'corticoide_cronico') && abaixo(c, 'pas', 100); }),
      d('anemia_policitemia', 'Anemia importante ou sangue grosso', 'moderada', 'Palidez com cansaço, ou rosto vermelho com coceira após banho.', 'Falta quem carregue oxigênio, ou o sangue passa devagar.', 'Hemograma.', 'Sangramento ou falta de ar: transferir. Estável: investigar.'),
      d('tireoide', 'Hipotireoidismo ou hipertireoidismo', 'leve', 'Dor difusa há semanas, com frio e lentidão, ou tremor e emagrecimento.', 'O hormônio muda o tônus dos vasos e o sono.', 'TSH e T4 livre.', 'UBS. Febre com confusão ou sonolência com frio: transferir.',
        function (c) { return semanas(c) && (abaixo(c, 'fc', 55) || acima(c, 'fc', 110)); }),
      d('ptt', 'Púrpura trombocitopênica trombótica', 'grave', 'Palidez, manchas roxas, confusão que vai e volta, com ou sem febre.', 'Pequenos trombos gastam as plaquetas e quebram as hemácias.', 'Plaqueta baixa, DHL alta e hemácias fragmentadas na lâmina.', 'Transferir para plasmaférese. Não transfundir plaqueta sem a hematologia.',
        function (c) { return alt(c, 'petequias') && confuso(c); }),
      d('lupus_behcet', 'Lúpus, Behçet ou sarcoidose no sistema nervoso', 'moderada', 'Dor nova com aftas, junta inflamada, mancha na face ou olho inflamado.', 'A autoimunidade inflama meninge, veia ou vaso.', 'Autoanticorpos, liquor e ressonância na referência.', 'Déficit, convulsão ou visão ruim: transferir. Estável: reumatologia.'),
      d('metastase_meninge', 'Carcinomatose da meninge', 'grave', 'Câncer com dor, visão dupla, face torta ou dor que desce pela coluna.', 'As células do tumor se espalham pelo líquido e prendem os nervos.', 'Ressonância com contraste e liquor.', 'Transferir para o serviço de oncologia.',
        function (c) { return tem(c, 'cancer_ativo') && (sim(c, 'visao_dupla') || alt(c, 'movimento_olhos') || deficit(c)); }),
      d('pos_convulsao', 'Cefaleia depois de convulsão', 'moderada', 'Epiléptico que acordou com dor, músculo doído e língua mordida.', 'O cérebro gastou energia demais, e os vasos abriram.', 'História da crise e exame normal após recuperar.', 'Observar até voltar ao normal. Primeira convulsão ou febre: transferir.',
        function (c) { return tem(c, 'epilepsia') && sim(c, 'convulsao'); }),
      d('cefaleia_cardiaca', 'Cefaleia de origem cardíaca', 'grave', 'Mais de 50 anos, dor que só vem ao esforço e passa no repouso, com ou sem dor no peito.', 'O sinal do coração sem sangue pode ser sentido na cabeça e na mandíbula.', 'ECG e troponina.', 'Capítulo de dor torácica. Não usar triptano.',
        function (c) { return anos(c, 50) && sim(c, 'esforco_sexo') && tem(c, 'cardiopatia'); }),
      d('ansiedade_depressao', 'Ansiedade, depressão ou privação de sono', 'leve', 'Dor quase diária, sono ruim, desânimo ou preocupação, com exame normal.', 'Dormir mal e viver tenso baixam o limiar da dor.', 'Conversa e exclusão das bandeiras de alarme.', 'Perguntar se pensa em se machucar. UBS. Risco de suicídio: não liberar sozinho.',
        function (c) { return semanas(c) && op(c, 'tipo', 'aperto') && nor(c, 'forca_face_fala') && nor(c, 'consciencia'); })
    ] }
  ];
}());
