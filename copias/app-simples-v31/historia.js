/* Leitura da história: acha palavras no texto, separa o que ele nega, soma pontos por queixa e escolhe as perguntas que mais separam as causas.
   Não é inteligência artificial: só reconhece o que está nesta lista.
   T: [chave, nome, busca (texto sem acento), {queixa: pontos}, tipo]. tipo a = antecedente (vale pouco e não abre caminho sozinho)
   P: [chave, pergunta, como ver, por quê, {se sim}, {se não}, texto sim, texto não, sexo] */
{const T=[
['dtor','dor no peito',/dor(es)? (forte |intensa |aguda )?(no|em|na|de) (peito|torax|regiao precordial)|dor (toracica|precordial|retroesternal)|precordialgia|aperto no peito|angina/,{'dor-toracica':6,tep:1}],
['disp','falta de ar',/falta de ar|dispnei\w*|cansaco para respirar|dificuldade (para|de) respirar|ortopneia|taquipnei\w*|chiado|sibil\w*/,{dispneia:6,tep:1,icard:1}],
['orto','piora deitado',/ortopneia|piora (ao deitar|deitad\w)|dispneia paroxistica|dorme sentad\w/,{icard:4,dispneia:2}],
['edem','inchaço nas pernas',/edema (de|em|nas|nos) (membros|mmii|pernas|pes)|inchaco (nas|das) pernas|pernas inchadas/,{icard:3,ira:1}],
['perna','perna inchada de um lado',/(perna|panturrilha) (esquerda|direita) (inchada|dolorida|com edema)|edema assimetrico|dor (na|em) panturrilha|\btvp\b/,{tep:4,mmii:3}],
['irrad','dor que vai para braço ou mandíbula',/irradia\w* (para|pro) (o |a )?(braco|mandibula|membro superior|mse|pescoco|ombro)/,{'dor-toracica':4}],
['suor','suor frio',/sudorese|suor frio|diaforese/,{'dor-toracica':2,hipoglicemia:1,choque:1}],
['pleu','dor ao respirar fundo',/ventilatori\w*[- ]dependente|pleuritica|(piora|dor) (ao|quando) (respira\w*|inspira\w*)/,{tep:2,derrame:2,dispneia:1,'dor-toracica':1}],
['tosse','tosse',/tosse|expectora\w*|escarro|catarro/,{dispneia:3,derrame:1}],
['hemop','escarro com sangue',/hemopti\w*|(tosse|escarro) com sangue/,{tep:3,dispneia:2}],
['palp','palpitação',/palpita\w*|coracao (disparado|acelerado)|taquicardi\w*/,{taqui:5,fa:2,sincope:1}],
['fibr','fibrilação atrial',/fibrilacao atrial|flutter|\bfa (de|com|cronica|permanente|paroxistica)|pulso irregular/,{fa:7}],
['sinc','desmaio',/desmai\w*|sincop\w*|perda (de|da) consciencia|\blipotimi\w*|pre-sincope/,{sincope:6,convulsao:1,tep:1}],
['conv','convulsão',/convuls\w*|crise epileptica|abalos|tonico.?clonic\w*/,{convulsao:7}],
['cef','dor de cabeça',/cefalei\w*|dor (de|na) cabeca|enxaqueca/,{cefaleia:6,meningite:1}],
['cefs','dor de cabeça súbita',/(pior (dor|cefaleia))|em trovoada|thunderclap|cefaleia (subita|explosiva)|dor de cabeca subita/,{cefaleia:4,avc:2}],
['foto','luz ou som incomodando',/fotofobia|fonofobia|luz incomoda/,{cefaleia:2,meningite:1}],
['nuca','nuca dura',/rigidez (de )?nuca|nuca (dura|rigida)|sinais meningeos/,{meningite:6}],
['fraq','fraqueza de um lado',/hemiparesia|hemiplegia|deficit (motor|focal|neurologico)|(fraqueza|perda de forca|paresia|dormencia|parestesia)[^.;]{0,30}(lado|dimidio|braco|perna|face)|desvio de rima|boca torta/,{avc:8}],
['fala','fala alterada',/afasia|disartria|fala (enrolada|arrastada)|nao consegue falar|dificuldade (para|de) falar/,{avc:7}],
['tont','tontura',/tontura|vertigem|labirintite|desequilibrio/,{tontura:6,sincope:1,avc:1}],
['visd','visão dupla',/diplopia|visao dupla/,{avc:4,tontura:1,miast:2}],
['face','dor no rosto',/dor (na|no|em) (face|rosto|hemiface)|neuralgia do trigemeo|dor em choque (na|no) (face|rosto)/,{face:7}],
['mias','pálpebra caída ou miastenia',/miasten\w*|palpebra caida|ptose|fraqueza que piora (no fim do dia|com o uso)/,{miast:8}],
['neur','queimação, choque ou formigamento',/dor em (queimacao|choque|agulhada|pontada e formigamento)|queimacao (no|nos|na|nas|em) (pe|pes|perna|pernas|mao|maos|braco)|formigamento|parestesia|alodinia|neuropati\w*|choquinho/,{neurop:4}],
['zost','cobreiro',/zoster|cobreiro|vesiculas em faixa|bolhas em faixa/,{neurop:9}],
['conf','confusão',/confus\w*|desorient\w*|rebaixamento|sonolen\w*|torporos\w*/,{sepse:2,avc:1,hipoglicemia:2,meningite:1,intox:1,hepat:1.5}],
['febre','febre',/febre|febril|calafrio\w*|hipertermia/,{febre:4,itu:1,meningite:1,sepse:1,dispneia:1}],
['mial','dor no corpo',/mialgia|dor(es)? (no|pelo) corpo|artralgia|retro.?orbitari\w*|prostracao/,{febre:3}],
['celu','pele vermelha e quente',/celulite|erisipela|(perna|pe|pele|braco|mao|coxa) vermelh\w*|vermelhidao (na|no|em)|hiperemia (na|no|em) (perna|pele|membro|pe|coxa)|abscesso|furuncul\w*|impetigo/,{pele:7,mmii:1}],
['exan','manchas na pele',/exantema|rash|manchas (na pele|vermelhas)|petequia\w*/,{febre:2,meningite:1,civd:1}],
['gota','dor de garganta',/odinofagia|dor de garganta|amigdalit\w*|faringit\w*/,{ouvido:2,febre:3}],
['sinu','nariz entupido ou secreção',/sinusit\w*|rinossinusit\w*|obstrucao nasal|nariz entupido|congestao nasal|coriza|rinorreia|secrecao nasal|pressao (na|no) (face|rosto)|dor (nos )?seios da face/,{sinusite:6,febre:1}],
['flap','mão batendo, fígado doente ou icterícia',/flapping|asterix\w*|encefalopatia hepatica|icteric\w*|olho amarelo|ascite|barriga d.agua/,{hepat:5}],
['ouv','dor de ouvido',/otalgia|dor (de|no) ouvido|otorrei\w*|epistaxe|sangramento nasal/,{ouvido:7}],
['olho','olho vermelho ou com dor',/olho (vermelho|esquerdo|direito)|hiperemia (ocular|conjuntival)|corpo estranho (no|em) olho|dor ocular/,{olho:7}],
['dabd','dor na barriga',/dor (abdominal|na barriga|epigastrica|em epigastrio|no estomago|em (fossa|fid|fie|hipocondrio|hcd|hipogastrio|baixo ventre|andar superior|mesogastrio))|epigastralgia|colica abdominal/,{'dor-abdominal':6,pancreatite:1}],
['faixa','dor em faixa para as costas',/em faixa|irradia\w* para (o )?(dorso|costas)/,{pancreatite:4,'dor-abdominal':1}],
['vom','vômito',/vomit\w*|emese|nausea\w*/,{diarreia:2,'dor-abdominal':1,pancreatite:1}],
['diar','diarreia',/diarrei\w*|fezes (liquidas|amolecidas)|evacuacoes liquidas|gastroenterite|\bgeca\b/,{diarreia:7}],
['hda','sangue no vômito ou fezes pretas',/hematemese|vomit\w* (com )?sangue|melena|fezes (pretas|escuras)|hematoquezia|enterorragia|sangue nas fezes|borra de cafe/,{hda:8}],
['flan','dor no flanco',/dor (em|no) flanco|colica (renal|nefretica)|dor lombar[^.;]{0,40}(virilha|inguinal|testicul)|nefrolitiase|calculo renal|pedra (no|nos) rin?s/,{colica:7}],
['disu','ardência para urinar',/disuria|ardencia (para|ao) urinar|polaciuria|urgencia miccional|dor (para|ao) urinar/,{itu:7}],
['hemat','sangue na urina',/hematuria|sangue na urina|urina (com sangue|avermelhada)/,{hemat:5,colica:3,itu:2}],
['ombr','dor no ombro',/(dor|doi|doendo)[^.;]{0,15}(no|nos|em) ombros?|ombralgia|bursite/,{ombro:7}],
['carp','mão dormente à noite',/tunel do carpo|(mao|maos|dedos) (dormente\w*|formigando)|parestesia (na|nas|em) maos?/,{mmss:5,neurop:2}],
['olig','urina pouco',/oliguri\w*|anuri\w*|urin\w* pouco|diminuicao da diurese|creatinina (alta|elevada|aumentada)/,{ira:6}],
['lomb','dor lombar',/lombalgi\w*|dor (lombar|nas costas|na coluna)|lombociatalgia|ciatica/,{lombar:6,colica:1}],
['cauda','dormência entre as pernas ou urina presa',/anestesia em sela|retencao urinaria|nao consegue urinar|incontinencia (fecal|urinaria)/,{lombar:4}],
['traum','trauma importante',/politrauma|capotamento|atropelament\w*|colisao|acidente (de|com) (moto|carro|transito)|ejetad\w*|queda de (altura|\d+ ?m)|ferimento por arma|\bfaf\b|\bfab\b/,{trauma:8}],
['tce','batida na cabeça',/\btce\b|trauma (de cranio|craniano|na cabeca)|bateu (a|com a) cabeca|traumatismo craniano/,{tce:8}],
['mmss','dor ou trauma no braço',/(dor|trauma|queda|entorse|torceu|fratura|luxacao)[^.;]{0,40}(ombro|braco|cotovelo|antebraco|punho|mao|dedo d|clavicula)/,{mmss:6}],
['mmii','dor ou trauma na perna',/(dor|trauma|queda|entorse|torceu|torcao|fratura|luxacao)[^.;]{0,40}(quadril|coxa|joelho|perna|tornozelo|\bpe\b|halux)/,{mmii:6}],
['fcc','corte ou mordida',/corto.?contus\w*|\bfcc\b|corte|ferimento|laceracao|mordida|mordedura|\bsutura/,{ferida:7}],
['quei','queimadura',/queimadura|queimou|escaldadura/,{queimadura:8}],
['urti','placas com coceira',/urticari\w*|prurido|coceira|angioedema|alergi\w* apos|reacao alergica|anafila\w*|(labio|lingua|rosto|olhos?) inchad\w/,{anafilaxia:7}],
['intx','ingeriu substância',/ingeriu|ingestao de|intoxica\w*|overdose|envenenament\w*|tomou \w+ comprimidos/,{intox:7}],
['suic','ideia de morte',/suicid\w*|autoexterminio|ideia\w* de morte|tirar a propria vida|automutila\w*|autoagress\w*/,{suicidio:10}],
['agit','agitação',/agita\w*|agressiv\w*|surto|psicotic\w*|alucina\w*/,{agitacao:6}],
['hipog','glicemia baixa',/hipoglicemi\w*/,{hipoglicemia:8}],
['pres','pressão alta',/pressao alta|pico hipertensivo|crise hipertensiva|pa elevada/,{has:4}],
['ha','hipertensão',/\bhas\b|hipertens(ao|o|a)\b/,{has:.5,'dor-toracica':.5,avc:.5},'a'],
['dm','diabetes',/\bdm2?\b|diabet\w*/,{'dor-toracica':.5,avc:.5,itu:.3,hipoglicemia:.5},'a'],
['iam','infarto ou stent prévio',/\biam\b|infarto|stent|\bdac\b|revasculariza\w*|coronari\w*/,{'dor-toracica':1,icard:.5},'a'],
['ic','insuficiência cardíaca',/insuficiencia cardiaca|\bicc?\b|\bicfe\w\b/,{icard:2,dispneia:.5},'a'],
['fa','fibrilação atrial',/fibrilacao atrial|\bfa\b/,{taqui:1,avc:1},'a'],
['sdra','ventilador ou SDRA',/\bsdra\b|\bards\b|ventilacao mecanica|intubad\w*|\bpeep\b/,{sdra:5,sedvm:4}],
['dpoc','DPOC ou asma',/\bdpoc\b|asma\w*|enfisema/,{dispneia:2},'a'],
['tabag','cigarro',/tabagi\w*|fuma(nte)?\b/,{'dor-toracica':.5,dispneia:.3},'a'],
['renal','rim doente ou diálise',/dialise|\bdrc\b|renal cronic\w*/,{ira:1,hipercal:2},'a'],
['cirr','cirrose',/cirros\w*|hepatopat\w*|etilis\w*|alcoolis\w*/,{hda:1,pancreatite:.5,ira:.5,hepat:3},'a'],
['canc','câncer',/cancer|neoplas\w*|quimioterapia|\bca de\b/,{tep:1,lombar:.5,sepse:.5},'a'],
['imob','cirurgia ou imobilização recente',/pos.?operatori\w*|cirurgia recente|acamad\w*|imobiliza\w*|viagem longa|gesso/,{tep:2},'a'],
['aco','anticoncepcional',/anticoncepcional|\baco\b|contraceptiv\w*/,{tep:1},'a'],
['antic','anticoagulante',/anticoagul\w*|varfarina|marevan|rivaroxaban\w*|xarelto|apixaban\w*|eliquis/,{tce:1,hda:1,avc:.5},'a'],
['epil','epilepsia',/epilep(sia|tic\w)/,{convulsao:2},'a'],
['gest','gestação',/gestante|gravid\w*|\big ?\d+|semanas de gestacao|puerper\w*/,{convulsao:.3,has:.5,tep:.5},'a'],
['sond','sonda na bexiga',/sonda vesical|\bsvd\b|sonda de demora/,{itu:2},'a'],
['insu','insulina',/insulina|glibenclamida|gliclazida/,{hipoglicemia:1.5},'a']];
const P=[
['irrad','A dor vai para o braço, a mandíbula ou o pescoço?','','O nervo do coração entra na medula junto com o do braço e o da mandíbula: o cérebro confunde o lugar.',{'dor-toracica':3},{},'Dor com irradiação para ___.','Dor sem irradiação.'],
['esf','A dor vem com esforço e melhora parado?','','Esforço pede mais oxigênio. Se a artéria está estreita, o músculo reclama.',{'dor-toracica':3},{'dor-toracica':-.5},'Dor desencadeada por esforço, com alívio ao repouso.','Dor sem relação com esforço.'],
['suor','Teve suor frio?','','É descarga de adrenalina: infarto, hipoglicemia ou choque.',{'dor-toracica':2,choque:1,hipoglicemia:1},{},'Sudorese fria associada.','Nega sudorese.'],
['rasg','A dor começou no máximo, como rasgo, ou foi para as costas?','','Parede da aorta que abre dói no pior ponto já no primeiro segundo. Infarto costuma crescer.',{'dor-toracica':3},{},'Dor de início súbito, em intensidade máxima, com irradiação para dorso.','Dor de início gradual, sem irradiação para dorso.'],
['pleu','A dor piora ao respirar fundo?','','A pleura tem nervo e raspa a cada respiração: embolia, pneumonia, derrame ou pneumotórax. O coração não muda com a respiração.',{tep:2,derrame:2,dispneia:1},{'dor-toracica':.5},'Dor ventilatório-dependente.','Dor não ventilatório-dependente.'],
['perna','Tem uma perna mais inchada ou dolorida que a outra?','Meça a panturrilha 10 cm abaixo do joelho.','O coágulo do pulmão quase sempre nasce na perna.',{tep:4},{tep:-1},'Edema assimétrico de membro inferior ___.','Sem edema assimétrico de membros inferiores.'],
['imob','Fez cirurgia, ficou acamado ou viajou por muitas horas nas últimas 4 semanas?','','Sangue parado coagula.',{tep:3},{tep:-1},'Imobilização ou cirurgia recente: ___.','Nega cirurgia ou imobilização recente.'],
['bota','Começou nos dois pés, como uma meia?','','O nervo mais comprido sofre primeiro.',{neurop:3},{},'Início distal e simétrico, em bota.','Sem distribuição em bota.'],
['zost','Teve bolhas na pele no mesmo lugar?','Olhe a pele, também nas costas.','O vírus da catapora desce por um nervo só.',{neurop:5},{},'Vesículas no mesmo dermátomo.','Nega lesões vesiculares.'],
['orto','Piora ao deitar, ou acorda à noite sem ar?','','Deitado, a água das pernas volta e o coração fraco não dá conta: ela vai para o pulmão.',{icard:4},{icard:-1},'Ortopneia ou dispneia paroxística noturna.','Nega ortopneia e dispneia paroxística noturna.'],
['edem','Tem inchaço nas duas pernas?','','Sobra de água: coração, rim ou fígado.',{icard:2,ira:1},{},'Edema bilateral de membros inferiores.','Sem edema de membros inferiores.'],
['febre','Teve febre medida?','','Muda a lista para infecção, em quase toda queixa.',{febre:2,sepse:1,itu:1,dispneia:1,meningite:1},{febre:-1},'Febre aferida de ___ °C.','Nega febre.'],
['tosse','Tem tosse com catarro?','','Catarro com febre fala de pneumonia; tosse seca, de vírus, água no pulmão ou remédio (enalapril).',{dispneia:2,febre:.6},{},'Tosse produtiva, com expectoração ___.','Nega tosse produtiva.'],
['hemop','Saiu sangue no catarro?','','Pedaço de pulmão sem sangue (embolia), tuberculose ou tumor.',{tep:2,dispneia:1},{},'Hemoptise.','Nega hemoptise.'],
['sinc','Desmaiou ou quase desmaiou?','','O sangue deixou de chegar ao cérebro por segundos: arritmia, embolia, aorta ou sangramento.',{sincope:3,tep:1,'dor-toracica':1},{},'Síncope ou pré-síncope associada.','Nega síncope.'],
['palp','O coração disparou antes?','','Disparo antes do desmaio é arritmia até prova em contrário.',{taqui:3},{},'Palpitação precedendo o quadro.','Nega palpitação.'],
['cefs','A dor chegou ao máximo em menos de 1 minuto?','','Só sangue ou vaso faz dor tão rápida. Enxaqueca leva de minutos a horas.',{cefaleia:3,avc:2},{},'Cefaleia súbita, com pico em menos de 1 minuto.','Cefaleia de instalação gradual.'],
['nuca','A nuca está dura para dobrar?','Deitado, queixo no peito.','A meninge inflamada não aceita ser esticada.',{meningite:5,febre:1},{meningite:-2},'Rigidez de nuca.','Sem rigidez de nuca.'],
['fraq','Tem fraqueza, dormência ou boca torta de um lado?','Sorrir, levantar os dois braços por 10 segundos.','Sinal de um lado só vem do outro lado do cérebro.',{avc:7},{avc:-1},'Déficit focal: ___.','Sem déficit motor ou sensitivo.'],
['fala','A fala está enrolada ou ele troca palavras?','Repetir uma frase simples.','Área da fala ou do tronco sem sangue.',{avc:6},{avc:-1},'Disartria ou afasia.','Fala preservada.'],
['bem','Sabe a que horas ele estava bem pela última vez?','','O tratamento do AVC depende dessa hora, e não da hora em que acharam o sintoma.',{avc:1},{},'Visto bem pela última vez às ___.','Horário de início desconhecido.'],
['visd','Vê dobrado?','','Os nervos do olho saem do tronco, ao lado do equilíbrio.',{avc:3},{},'Diplopia.','Nega diplopia.'],
['posi','A tontura vem ao virar na cama e dura segundos?','','Cristal solto no labirinto: só mexe quando a cabeça mexe.',{tontura:3},{},'Vertigem posicional, com duração de segundos.','Vertigem não posicional.'],
['dupl','Melhorou e depois piorou de novo, ou passou de 10 dias sem melhora?','','Resfriado melhora até o décimo dia. Voltar a piorar sugere bactéria.',{sinusite:2},{},'Evolução: ___ dias, com piora após melhora inicial ou sem melhora.','Menos de 10 dias, sem nova piora.'],
['desp','A dor é muito maior do que a lesão parece, ou cresce em horas?','','A infecção que mata corre por baixo da pele. A dor vem antes da mudança de cor.',{pele:3},{},'Dor desproporcional ou progressão em horas.','Dor proporcional à lesão, sem progressão rápida.'],
['evac','Está sem evacuar, ou parou a lactulose?','','Fezes paradas viram amônia, que o fígado doente não limpa.',{hepat:3},{},'Constipação ou interrupção da lactulose há ___ dias.','Evacuando normalmente.'],
['cans','A fraqueza piora no fim do dia e melhora com repouso?','Olhar para cima por 1 minuto.','Na miastenia o receptor do músculo está tapado: cansa com o uso.',{miast:4},{miast:-1},'Fraqueza flutuante, com piora vespertina.','Fraqueza sem flutuação.'],
['foto','A luz ou o som incomodam?','','Comum na enxaqueca. Com febre, pense em meninge.',{cefaleia:2,meningite:1},{},'Foto ou fonofobia.','Nega foto e fonofobia.'],
['mial','Dói o corpo todo ou atrás dos olhos?','','Vírus na circulação, dengue na frente.',{febre:3},{},'Mialgia e dor retro-orbitária.','Nega mialgia ou dor retro-orbitária.'],
['exan','Apareceram manchas na pele?','Aperte: se não some, é sangue fora do vaso.','Mancha que não some com febre é urgência.',{febre:1,meningite:2,civd:2},{},'Lesões cutâneas: ___.','Nega lesões de pele.'],
['disu','Arde para urinar ou vai toda hora?','','Bexiga inflamada parece cheia o tempo todo.',{itu:5,febre:.6},{itu:-1},'Disúria e polaciúria.','Nega sintomas urinários.'],
['flan','A dor é no lado das costas e desce para a virilha?','','O ureter esticado dói no trajeto dele, e o paciente não acha posição.',{colica:5},{colica:-1},'Dor em flanco com irradiação para região inguinal.','Dor sem irradiação para região inguinal.'],
['hemat','Viu sangue na urina?','','A pedra arranha o caminho.',{colica:2,itu:1},{},'Hematúria macroscópica.','Nega hematúria.'],
['migr','A dor começou no umbigo e desceu para a direita?','','O apêndice avisa primeiro no meio; quando encosta na parede, a dor muda de lugar.',{'dor-abdominal':4},{},'Dor migratória para fossa ilíaca direita.','Dor sem migração.'],
['faixa','A dor é em faixa e vai para as costas?','','O pâncreas fica colado na coluna.',{pancreatite:4},{pancreatite:-1},'Dor em faixa com irradiação para dorso.','Dor sem irradiação para dorso.'],
['para','Parou de evacuar e de soltar gases?','','Intestino entupido ou parado.',{'dor-abdominal':4},{},'Parada de eliminação de gases e fezes.','Eliminação de gases e fezes preservada.'],
['hda','Vomitou sangue ou as fezes ficaram pretas?','','Sangue digerido fica preto: a origem é acima do intestino grosso.',{hda:6},{},'Hematêmese ou melena.','Nega hematêmese e melena.'],
['diar','Tem diarreia?','','Com vômito, aponta para gastroenterite. Vômito sozinho pede outra explicação.',{diarreia:5},{diarreia:-1},'Diarreia, ___ episódios por dia.','Nega diarreia.'],
['gest','Pode estar grávida?','Atraso ou dúvida: teste.','Muda as causas (gravidez fora do útero, eclâmpsia) e os remédios.',{'dor-abdominal':1},{},'Gestação possível ou confirmada. DUM: ___.','Nega possibilidade de gestação.','f'],
['cauda','Está com a urina presa ou dormente entre as pernas?','','Os nervos do fim da medula estão apertados: é urgência.',{lombar:6},{},'Retenção urinária ou anestesia em sela.','Sem retenção urinária ou anestesia em sela.'],
['canc','Teve câncer, ou perdeu peso sem querer?','','Dor em repouso com isso pede imagem.',{lombar:2,tep:1},{},'Neoplasia prévia ou perda ponderal: ___.','Nega neoplasia ou perda ponderal.'],
['traum','Teve queda ou acidente antes?','','Muda tudo: primeiro procure o que sangra e o que quebra.',{trauma:3,tce:1,mmss:1,mmii:1},{},'Trauma prévio: ___.','Nega trauma.'],
['antic','Usa anticoagulante?','','Qualquer batida ou sangramento pequeno pode crescer.',{tce:2,hda:2,avc:1},{},'Em uso de ___.','Nega uso de anticoagulante.'],
['past','Ficou confuso ou sonolento por mais de alguns minutos depois?','','Depois da convulsão o cérebro demora a voltar. Depois do desmaio, volta em segundos.',{convulsao:4,sincope:-1},{sincope:2,convulsao:-1},'Período de confusão após o evento.','Recuperação imediata após o evento.'],
['garg','Tem voz rouca, garganta fechando ou falta de ar com as placas?','','A alergia saiu da pele: aí é adrenalina.',{anafilaxia:4},{},'Rouquidão, disfagia ou dispneia associadas.','Sem sintomas respiratórios ou de via aérea.'],
['insu','Usa insulina ou remédio para diabetes?','','O açúcar baixo imita AVC, convulsão e agitação. Meça sempre.',{hipoglicemia:3},{},'Em uso de ___.','Nega uso de hipoglicemiantes.'],
['iam','Já teve infarto ou colocou stent?','','Quem já entupiu uma artéria entope outra.',{'dor-toracica':2},{},'Doença coronariana prévia.','Nega doença coronariana prévia.'],
['vac','A vacina do tétano está em dia?','','Muda o que fazer com a ferida hoje.',{ferida:1},{ferida:1},'Vacinação antitetânica em dia.','Vacinação antitetânica incompleta ou desconhecida.'],
['apoi','Conseguiu dar 4 passos depois da lesão?','','Se apoia, a chance de fratura cai muito (regra de Ottawa).',{mmii:1},{mmii:2},'Deambulou após o trauma.','Incapaz de deambular após o trauma.'],
['tcev','Vomitou ou perdeu a memória depois da batida?','','O cérebro foi sacudido: pesa na decisão da tomografia.',{tce:3},{},'Vômitos ou amnésia após o trauma.','Sem vômitos ou amnésia após o trauma.'],
['plan','Pensou em como faria?','Pergunte direto, com calma. Perguntar não aumenta o risco.','Plano e meio à mão separam o risco alto do baixo.',{suicidio:3},{suicidio:1},'Ideação com planejamento: ___.','Ideação sem planejamento.']];
const N=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const NEG=/\b(?:neg(?:a|ou|ando|ativo para)|sem(?! (?:melhora|alivio|sucesso|resposta))|ausencia de|nao(?! (?:melhor|alivi|pass|ced|consegu|respond|evacu|urin))(?: (?:tem|teve|ha|houve|apresent\w+|refere|relata|sente|possui|usa|faz uso))?)(?![\w])/g,
AFF=/\b(?:refere|relata|apresent\w+|queixa\w*|com|mas|porem|evolui\w*|iniciou|inicio|ha|teve|tem|possui|apos|associad\w+|usa|faz uso|hoje|agora)\b/g;
const ult=(re,s)=>{let m,r=-1,f=-1;re.lastIndex=0;while(m=re.exec(s)){r=m.index;f=m.index+m[0].length}return[r,f]};
const nega=a=>{const [n,f]=ult(NEG,a);if(n<0)return false;const [p]=ult(AFF,a);return p<f};
const num=(t,re)=>{const m=t.match(re);return m?+m[1].replace(',','.'):null};
RR.hist={T,P,le(txt,resp={}){
const t=N(txt||'').replace(/\s+/g,x=>x.includes('\n')?'\n':' '),fr=t.split(/[;\n]|\.(?!\d)/),ac={};
for(const [k,,re,,tp] of T)for(const f of fr){const g=new RegExp(re.source,'g');let m;while(m=g.exec(f)){if(!m[0]){g.lastIndex++;continue}const a=f.slice(0,m.index);if(tp=='a'&&/\b(pai|mae|irmao|irma|avo|familiar\w*)\b[^,]{0,25}$/.test(a))continue;const v=nega(a)?'n':'s';if(ac[k]!='s')ac[k]=v}}
if(ac.irrad!='s'&&/irradia/.test(t)&&/sem irradia/.test(t))ac.irrad='n';
if(ac.perna=='s'&&!/panturrilha|assimetric|tvp/.test(t)&&/pernas/.test(t))delete ac.perna;
Object.assign(ac,resp);
let id=null;for(const m of t.matchAll(/(\d{1,3}) ?(?:anos|a\b)/g))if(!/\b(ha|por|faz|durante|uns) (cerca de )?$/.test(t.slice(0,m.index))&&+m[1]<115){id=+m[1];break}
let m=null;const rm=t.match(/(\d{1,2}) ?mes(?:es)? de (?:vida|idade)|(?:lactente|bebe|crianca|menin\w)[^.;]{0,20}?\b(?:de |com )?(\d{1,2}) ?mes(?:es)?\b(?! de (?:dor|febre|tosse))/),rd=t.match(/(\d{1,2}) dias de vida/);if(rm)m=+(rm[1]||rm[2]);if(rd)m=+rd[1]<=7?0:+rd[1]<=28?.5:1;else if(m==null&&/\brn\b|recem.?nascid\w/.test(t))m=.5;
const sx=/\b(menina|mulher|feminin\w|gestante|gravida|senhora|puerpera|sexo f)\b|\b\d{2} ?(?:anos|a)?,? f\b/.test(t)?'f':/\b(menino|homem|masculin\w|senhor|sexo m)\b|\b\d{2} ?(?:anos|a)?,? m\b/.test(t)?'m':'';
const pa=t.match(/\b(?:pa|pressao)\D{0,6}(\d{2,3}) ?(?:x|\/|por) ?(\d{2,3})/),v={pas:pa?+pa[1]*(+pa[1]<30?10:1):null,pad:pa?+pa[2]*(+pa[1]<30?10:1):null,fc:num(t,/\bfc\D{0,4}(\d{2,3})/),fr:num(t,/\bfr\D{0,4}(\d{1,2})\b/),sat:num(t,/\bsa?t\w*(?:o2)?\D{0,4}(\d{2,3})/),tax:num(t,/\b(?:tax|temp\w*|febre de)\D{0,4}(\d{2}(?:[.,]\d)?)/),hgt:num(t,/\b(?:hgt|dx|glicemia)\D{0,8}(\d{2,3})/)};
const pt={},pq={},soma=(o,n,l)=>{for(const q in o)if(RR.q[q]){pt[q]=(pt[q]||0)+o[q];if(l&&o[q]>0)(pq[q]=pq[q]||[]).push(l)}};
let forte=0;for(const [k,l,,o,tp] of T)if(ac[k]=='s'&&!(k in resp)){soma(o,1,l);if(tp!='a')forte=1}
for(const p of P)if(resp[p[0]]){soma(p[resp[p[0]]=='s'?4:5],1,'');if(resp[p[0]]=='s')forte=1}
const av=[],al=(c,s,o)=>{if(c){av.push(s);soma(o,1,s);forte=1}};
al(v.pas!=null&&v.pas<90,`PA ${v.pas}x${v.pad}`,{choque:9,sepse:3});al(v.sat!=null&&v.sat>50&&v.sat<92,`saturação ${v.sat}%`,{dispneia:3,tep:1});al(v.fc>150,`FC ${v.fc}`,{taqui:4});al(v.fc>0&&v.fc<45,`FC ${v.fc}`,{bradi:5});al(v.fr>=25,`FR ${v.fr}`,{dispneia:2,sepse:1});al(v.hgt>0&&v.hgt<70,`glicemia ${v.hgt}`,{hipoglicemia:9});al(v.pas>=180,`PA ${v.pas}x${v.pad}`,{has:4});al(v.tax>=38&&v.tax<43,`temperatura ${String(v.tax).replace('.',',')} °C`,{febre:2});
if(v.tax>=37.8&&!ac.febre)ac.febre='s';
const top=forte?Object.entries(pt).filter(x=>x[1]>=1.5).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([q,n])=>({q,n,pq:[...new Set(pq[q]||[])]})):[];
const peso=q=>{const i=top.findIndex(x=>x.q==q);return i<0?0:top[i].n/(i+1)};
const per=top.length?P.filter(p=>!ac[p[0]]&&(!p[8]||(sx==p[8]&&!(id>=55)))).map(p=>{let r=0;for(const o of [p[4],p[5]])for(const q in o)r+=Math.abs(o[q])*peso(q);return[r,p]}).filter(x=>x[0]>=2).sort((a,b)=>b[0]-a[0]).slice(0,5).map(x=>x[1]):[];
return{ac,id,m,sx,v,av,top,per,tempo:(t.match(/\bha (?:cerca de |mais ou menos |aproximadamente )?(?:\d+|um|uma|dois|duas|tres|quatro|cinco|seis|sete) ?(?:minutos?|min|horas?|h|dias?|d|semanas?|mes(?:es)?)\b/)||[''])[0]}},
/* o que a história já diz sobre uma pergunta da queixa */
dica(txt,resp,q){const L=this.le(txt,resp),s=N(q);return T.filter(([k,,re])=>L.ac[k]&&re.test(s)).map(([k,l])=>(L.ac[k]=='s'?'tem ':'nega ')+l)},
falas(resp){return P.filter(p=>resp[p[0]]).map(p=>p[resp[p[0]]=='s'?6:7]).join(' ')}}}
