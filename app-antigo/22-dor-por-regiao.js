// ===== BLOCO 25 — DOR OSTEOMUSCULAR POR REGIÃO: CERVICAL, OMBRO, COTOVELO, PUNHO/MÃO, JOELHO, TORNOZELO/PÉ, ARCOS COSTAIS (dez/2026) =====
// Regras: NEXUS (Hoffman, NEJM 2000) e Regra Canadense da Coluna Cervical (Stiell, JAMA 2001); Ottawa joelho (Stiell 1996) e tornozelo/pé (Stiell 1993);
// teste de extensão do cotovelo (Appelboam, BMJ 2008); sinais de Kanavel; Thompson; Bulger (J Trauma 2000) nas fraturas de costela do idoso.
(function(){
const Y=(por,s,n,hs,hn)=>({por,s:s||"—",n:n||"—",hs:hs||{},hn:hn||{}});
const W=(por,wo,ho)=>({por,wo:wo||{},ho:ho||{}});
const ys=x=>x==="s"?true:x==="n"?false:null;
const SE=(it,f)=>Object.assign(it,{se:f});
const NQ=(k,o)=>{ if(!SP_ANAM[k]) SP_ANAM[k]=o; };
const NR=(k,o)=>{ if(!SP_RAC[k]&&SP_ANAM[k]) SP_RAC[k]=o; };
const MEC=[["sem trauma","SEM TRAUMA"],["trauma","APÓS TRAUMA (___)"],["esforço repetitivo","APÓS ESFORÇO REPETITIVO/SOBRECARGA"]];
const TR=v=>v.mec==="trauma";
const TEMP=[["< 24 h","HÁ MENOS DE 24 HORAS"],["dias","HÁ ___ DIAS"],["semanas","HÁ ___ SEMANAS"],["> 3 meses","HÁ MAIS DE 3 MESES"]];

// ---------- CERVICAL ----------
NQ("mcerv",{nome:"Cervicalgia / dor no pescoço",q:"CERVICALGIA",f:1,it:[
  AO("mec","Início",MEC),AO("dur","Há quanto tempo",TEMP),
  AY("irr","Dor/formigamento que desce para o braço?","IRRADIAÇÃO PARA MEMBRO SUPERIOR ___ COM PARESTESIAS"),
  AY("mie","Mãos desajeitadas, marcha instável ou choque ao fletir o pescoço?","PERDA DE DESTREZA, ALTERAÇÃO DE MARCHA E/OU SINAL DE LHERMITTE"),
  AY("feb","Febre?","FEBRE"),AY("rig","Rigidez de nuca com cefaleia?","RIGIDEZ DE NUCA COM CEFALEIA"),
  AY("dis","Cefaleia, visão dupla, tontura ou pálpebra caída após manipulação/estalo do pescoço?","CEFALEIA/DIPLOPIA/VERTIGEM/PTOSE APÓS MANIPULAÇÃO CERVICAL"),
  AY("esf","Dor ao esforço que vai para mandíbula/peito?","DOR CERVICAL/MANDIBULAR AOS ESFORÇOS"),
  AY("can","Câncer, perda de peso ou dor noturna que não alivia?","NEOPLASIA/PERDA PONDERAL/DOR NOTURNA","NEOPLASIA OU DOR NOTURNA","h"),AY("imu","Imunossupressão ou drogas injetáveis?","IMUNOSSUPRESSÃO/DROGAS IV","IMUNOSSUPRESSÃO","h"),
  SE(AY("per","Mecanismo perigoso (queda > 1 m, capotamento, ejeção, mergulho)?","MECANISMO DE TRAUMA DE ALTA ENERGIA (___)","MECANISMO DE ALTA ENERGIA"),TR),
  SE(AY("alc","Alteração de consciência ou intoxicação?","ALTERAÇÃO DE CONSCIÊNCIA/INTOXICAÇÃO","ALTERAÇÃO DE CONSCIÊNCIA OU INTOXICAÇÃO"),TR),
  SE(AY("distr","Outra lesão dolorosa que distrai?","LESÃO DOLOROSA DISTRATIVA (___)","LESÃO DISTRATIVA"),TR),
  SE(Object.assign(EXF("lin","Dor à palpação na linha média posterior?","DOR À PALPAÇÃO DE PROCESSOS ESPINHOSOS ___","SEM DOR À PALPAÇÃO NA LINHA MÉDIA"),{}),TR),
  EXF("def","Déficit motor/sensitivo ou reflexos alterados?","DÉFICIT ___ (MOTOR/SENSITIVO/REFLEXOS)","FORÇA, SENSIBILIDADE E REFLEXOS PRESERVADOS NOS 4 MEMBROS"),
  SE(EXF("rot","Consegue rodar o pescoço 45° para cada lado?","ROTAÇÃO CERVICAL ATIVA DE 45° BILATERAL","INCAPAZ DE RODAR O PESCOÇO 45°"),TR)]});
NR("mcerv",{reg:["NEXUS","CCSR_R"],H:{mec:["Cervicalgia mecânica / torcicolo",2],rad:["Radiculopatia cervical",0],mie:["Mielopatia cervical",0,1],fra:["Fratura / lesão ligamentar cervical",0,1],inf:["Abscesso epidural / discite / meningite",0,1],dis:["Dissecção de artéria cervical",0,1],sca:["Dor referida (SCA)",0,1],neo:["Metástase / tumor",0,1]},
 dm(x,add){ if(x.id!=null&&x.id>=65&&x.v.mec==="trauma") add("fra",2,"idade ≥ 65 com trauma (Canadense: alto risco)"); },
 w:{mec:W("Trauma: aplicar NEXUS/Regra Canadense antes de mobilizar; sem trauma: buscar bandeiras vermelhas.",{"trauma":"Colar se não liberado pelas regras."},{"sem trauma":{mec:1},"trauma":{fra:2,mec:1},"esforço repetitivo":{mec:2}}),
  dur:W("Mecânica melhora em 2–6 semanas; > 3 meses ou progressiva: investigar.",{"> 3 meses":"Crônica: RM se déficit ou bandeira vermelha."},{"> 3 meses":{neo:1,mie:1}}),
  irr:Y("Dor irradiada em dermátomo com parestesia = radiculopatia (C6/C7 mais comuns).","Spurling; analgesia; RM se déficit progressivo.","—",{rad:3}),
  mie:Y("Mielopatia: emergência relativa — compressão medular.","RM e neurocirurgia com prioridade.","—",{mie:5}),
  feb:Y("Febre + dor cervical: abscesso epidural/discite ou meningite.","Hemograma, PCR, hemocultura; RM.","—",{inf:4}),
  rig:Y("Rigidez de nuca + cefaleia: meningite/HSA.","LCR/TC.","—",{inf:4}),
  dis:Y("Dissecção vertebral/carotídea: cervicalgia + cefaleia + sinais neurológicos/Horner, às vezes após manipulação.","Angio-TC.","—",{dis:6}),
  esf:Y("Dor cervical/mandibular aos esforços = equivalente anginoso.","ECG e troponina.","—",{sca:5}),
  can:Y("Câncer/perda de peso/dor noturna = metástase.","Imagem.","—",{neo:4}),imu:Y("Imunossupressão/drogas IV = abscesso epidural.","RM.","—",{inf:3}),
  per:Y("Mecanismo perigoso = alto risco na Regra Canadense: imagem obrigatória.","TC de coluna cervical.","—",{fra:3}),
  alc:Y("Consciência alterada/intoxicação invalida NEXUS: imagem.","—","—",{fra:2}),distr:Y("Lesão distrativa invalida NEXUS.","—","—",{fra:1}),
  lin:Y("Dor na linha média = NEXUS positivo.","TC.","—",{fra:3}),def:Y("Déficit neurológico: radiculopatia, mielopatia ou lesão medular.","RM/TC urgente.","—",{rad:2,mie:2,fra:2}),
  rot:Y("Regra Canadense: rodar 45° para cada lado (com fator de baixo risco) libera sem imagem.","Liberado.","Incapaz: imagem.",{fra:-2},{fra:2})},
 ex:[["TC de coluna cervical",(c,v,x,rg)=>{ const n=rg&&rg.NEXUS, k=rg&&rg.CCSR_R; return (n&&n.cor==="r")||(k&&k.cor==="r")?"p":null; },"NEXUS ou Regra Canadense positivos.","Ambas negativas: imagem dispensável.","Hoffman 2000; Stiell 2001"],
  ["RM de coluna cervical (regulação)",(c)=>c.mie>=3||c.inf>=3||c.neo>=3?"p":null,"Mielopatia, infecção ou neoplasia.","","ACR Appropriateness 2018"],
  ["ECG e troponina",(c)=>c.sca>=3?"p":null,"Dor cervical aos esforços.","","—"],["Angio-TC de vasos cervicais",(c)=>c.dis>=3?"p":null,"Suspeita de dissecção.","","AHA/ASA 2014"]]});

// ---------- OMBRO ----------
NQ("mombro",{nome:"Dor no ombro",q:"OMBRALGIA",f:1,it:[
  AO("lad","Lado",LADO),AO("mec","Início",MEC),AO("dur","Há quanto tempo",TEMP),
  AY("arc","Dor ao elevar o braço entre 60° e 120° / ao pentear o cabelo?","DOR À ELEVAÇÃO DO MEMBRO (ARCO DOLOROSO)"),AY("not","Dor noturna ao deitar sobre o ombro?","DOR NOTURNA EM DECÚBITO HOMOLATERAL"),
  AY("rig","Perda importante do movimento em todas as direções?","RESTRIÇÃO GLOBAL DA MOBILIDADE ATIVA E PASSIVA"),
  AY("ref","Dor piora com esforço/vem com falta de ar ou suor (não com o movimento do ombro)?","DOR NÃO RELACIONADA AO MOVIMENTO DO OMBRO, ASSOCIADA A ___"),
  AY("abd","Dor abdominal, trauma abdominal ou ombro D com dor no hipocôndrio?","DOR ABDOMINAL ASSOCIADA ___"),
  AY("feb","Febre ou ombro quente/inchado?","FEBRE/CALOR LOCAL"),AY("pmr","> 50 anos, dor nos DOIS ombros com rigidez matinal > 45 min?","DOR BILATERAL EM CINTURA ESCAPULAR COM RIGIDEZ MATINAL PROLONGADA"),
  AY("fum","Tabagista com dor contínua e formigamento na mão?","TABAGISMO COM DOR CONTÍNUA E PARESTESIAS EM MÃO","TABAGISMO","h"),
  SE(EXF("def","Deformidade/ombro 'quadrado' após trauma?","DEFORMIDADE ___ (PERDA DO CONTORNO DO DELTOIDE / OMBRO EM DRAGONA)","SEM DEFORMIDADES"),TR),
  EXF("jobe","Jobe/queda do braço positivos (fraqueza para elevar)?","TESTE DE JOBE/QUEDA DO BRAÇO POSITIVO","FORÇA DO MANGUITO PRESERVADA (JOBE NEGATIVO)"),
  EXF("neer","Neer/Hawkins positivos?","TESTES DE NEER E HAWKINS POSITIVOS","NEER E HAWKINS NEGATIVOS"),EXF("pul","Pulso radial ou sensibilidade do deltoide alterados?","ALTERAÇÃO DE PULSO RADIAL/SENSIBILIDADE EM REGIÃO DELTOIDEA","PULSOS E SENSIBILIDADE PRESERVADOS")]});
NR("mombro",{reg:[],H:{man:["Tendinopatia/síndrome do impacto do manguito",2],rot:["Ruptura do manguito rotador",0],cap:["Capsulite adesiva (ombro congelado)",0],lux:["Luxação glenoumeral / fratura",0,1],sep:["Artrite séptica",0,1],ref:["Dor referida (SCA, diafragma, baço, vesícula)",0,1],pmr:["Polimialgia reumática / arterite",0,1],pan:["Tumor de Pancoast",0,1]},
 dm(x,add){ if(x.id!=null){ if(x.id>=60) add("rot",1,"idade ≥ 60"); if(x.id>=40&&x.id<=60) add("cap",1,"idade 40–60"); } },
 w:{lad:W("Ombro ESQUERDO com dor atípica: lembrar SCA e baço (Kehr); DIREITO: vesícula/fígado.",{},{}),
  mec:W("Trauma: luxação/fratura (testar nervo axilar e pulso antes e depois da redução).",{"trauma":"RX em 2 incidências antes de reduzir."},{"trauma":{lux:3,rot:1},"esforço repetitivo":{man:2},"sem trauma":{man:1,cap:1}}),
  dur:W("Capsulite evolui em meses (dolorosa → congelada → descongelamento).",{},{"semanas":{cap:1},"> 3 meses":{cap:2,rot:1}}),
  arc:Y("Arco doloroso 60–120° = impacto subacromial.","Analgesia, fisioterapia; infiltração se refratário.","—",{man:3}),not:Y("Dor noturna em decúbito sobre o ombro: manguito.","—","—",{man:1,rot:1}),
  rig:Y("Perda global ativa E passiva (sobretudo rotação externa) = capsulite adesiva.","Fisioterapia; DM é fator de risco.","—",{cap:4,man:-1}),
  ref:Y("Dor de ombro que não piora com o movimento do ombro é REFERIDA: SCA, TEP, diafragma.","ECG.","—",{ref:5}),
  abd:Y("Ombro E pós-trauma abdominal = sinal de Kehr (baço roto); ombro D com hipocôndrio = colecistite.","FAST/USG abdominal.","—",{ref:4}),
  feb:Y("Ombro quente e febre: artrite séptica.","Punção articular.","—",{sep:5}),pmr:Y("Polimialgia: > 50 anos, bilateral, rigidez matinal, VHS/PCR altos; investigar arterite (cefaleia, claudicação mandibular).","VHS/PCR; prednisona 12,5–25 mg (EULAR/ACR 2015).","—",{pmr:5,man:-1}),
  fum:Y("Tabagista com dor contínua de ombro e mão: Pancoast.","RX de tórax (ápices).","—",{pan:4}),
  def:Y("Perda do contorno do deltoide = luxação anterior.","RX, redução e reavaliar nervo axilar.","—",{lux:5}),jobe:Y("Fraqueza na elevação = ruptura do manguito (aguda em trauma: reparo precoce).","USG/RM; ortopedia.","—",{rot:4}),
  neer:Y("Neer/Hawkins = impacto (sensíveis, pouco específicos).","—","—",{man:2}),pul:Y("Lesão neurovascular (nervo axilar, artéria axilar).","Urgência ortopédica.","—",{lux:3})},
 ex:[["RX de ombro (AP verdadeiro + perfil axilar/escapular)",(c,v)=>v.mec==="trauma"||c.lux>=2||c.pan>=2?"p":null,"Trauma, deformidade ou suspeita de luxação/fratura.","Dor mecânica sem trauma < 6 semanas: dispensável.","ACR 2017"],
  ["ECG",(c)=>c.ref>=3?"p":null,"Dor referida.","","—"],["VHS e PCR",(c)=>c.pmr>=3||c.sep>=3?"p":null,"Polimialgia, infecção.","","EULAR/ACR 2015"],["USG/RM do ombro (eletivo)",(c)=>c.rot>=3?"c":null,"Ruptura do manguito.","","—"]]});

// ---------- COTOVELO ----------
NQ("mcotov",{nome:"Dor no cotovelo",q:"DOR EM COTOVELO",f:1,it:[
  AO("lad","Lado",LADO),AO("mec","Início",MEC),AO("loc","Local",[["lateral","EM FACE LATERAL (EPICÔNDILO LATERAL)"],["medial","EM FACE MEDIAL (EPICÔNDILO MEDIAL)"],["posterior","EM FACE POSTERIOR (OLÉCRANO)"],["anterior","EM FACE ANTERIOR (FOSSA CUBITAL)"]]),
  AY("pun","Piora ao estender o punho contra resistência/pegar objetos?","PIORA À EXTENSÃO RESISTIDA DO PUNHO E PREENSÃO"),AY("par","Formigamento no 4º e 5º dedos?","PARESTESIAS EM 4º E 5º QUIRODÁCTILOS"),
  AY("bol","Bolsa inchada atrás do cotovelo?","ABAULAMENTO EM REGIÃO OLECRANIANA"),AY("feb","Febre ou vermelho/quente?","FEBRE/HIPEREMIA E CALOR LOCAL"),
  SE(AY("pop","Estalo ao levantar peso e 'bola' no braço?","ESTALO DURANTE ESFORÇO COM RETRAÇÃO DO VENTRE DO BÍCEPS"),v=>v.loc==="anterior"),
  SE(AY("qma","Caiu com a mão espalmada?","QUEDA SOBRE A MÃO ESPALMADA"),TR),
  SE(EXF("ext","Consegue estender COMPLETAMENTE o cotovelo?","EXTENSÃO COMPLETA DO COTOVELO","INCAPAZ DE ESTENDER COMPLETAMENTE O COTOVELO"),TR),
  EXF("der","Derrame articular/coxim gorduroso?","DERRAME ARTICULAR","SEM DERRAME ARTICULAR"),EXF("nv","Pulso radial ou função dos nervos alterados?","ALTERAÇÃO NEUROVASCULAR DISTAL (___)","PULSO RADIAL PRESENTE, SENSIBILIDADE E MOTRICIDADE PRESERVADAS")]});
NR("mcotov",{reg:["COTOV_EXT"],H:{epl:["Epicondilite lateral",2],epm:["Epicondilite medial",0],bur:["Bursite olecraniana (asséptica/séptica)",0],ulr:["Neuropatia ulnar (túnel cubital)",0],fra:["Fratura (cabeça do rádio, olécrano, supracondiliana)",0,1],bic:["Ruptura distal do bíceps",0],sep:["Artrite/bursite séptica",0,1]},
 dm(){},
 w:{lad:W("Lado.",{},{}),mec:W("Trauma: teste de extensão define RX; sem trauma: tendinopatia/bursite.",{},{"trauma":{fra:2},"esforço repetitivo":{epl:2,epm:1},"sem trauma":{epl:1,bur:1}}),
  loc:W("Localização é o dado mais útil.",{"lateral":"Epicondilite lateral (cotovelo de tenista).","posterior":"Bursite olecraniana ou fratura do olécrano.","anterior":"Ruptura distal do bíceps (hook test)."},{"lateral":{epl:3},"medial":{epm:3,ulr:1},"posterior":{bur:3},"anterior":{bic:2}}),
  pun:Y("Dor à extensão resistida do punho (Cozen) = epicondilite lateral.","Repouso relativo, órtese, fisioterapia; evitar infiltração repetida.","—",{epl:3}),par:Y("Parestesia 4º–5º dedos = nervo ulnar.","Tinel no túnel cubital.","—",{ulr:4}),
  bol:Y("Abaulamento olecraniano = bursite.","Se quente/febre: punção (Gram, cultura).","—",{bur:4}),feb:Y("Febre/calor: bursite ou artrite séptica (S. aureus).","Punção antes do antibiótico.","—",{sep:4}),
  pop:Y("Estalo + Popeye = ruptura distal do bíceps: reparo cirúrgico em < 2–3 semanas.","Ortopedia com prioridade.","—",{bic:5}),
  qma:Y("Queda sobre a mão espalmada: cabeça do rádio (adulto) e supracondiliana (criança).","—","—",{fra:2}),
  ext:Y("Teste de extensão do cotovelo: extensão completa praticamente exclui fratura (VPN ≈ 98% em adultos).","Sem RX; reavaliar em 7–10 dias se persistir.","Incapaz de estender: RX.",{fra:-3},{fra:3}),
  der:Y("Derrame/coxim posterior no RX = fratura oculta da cabeça do rádio.","Tipoia e reavaliação.","—",{fra:2,sep:1}),nv:Y("Comprometimento neurovascular (artéria braquial, mediano) = emergência.","Ortopedia imediata.","—",{fra:3})},
 ex:[["RX de cotovelo (AP + perfil)",(c,v,x,rg)=>{ const r=rg&&rg.COTOV_EXT; return (r&&r.cor==="r")||c.fra>=3?"p":null; },"Incapaz de estender ou deformidade.","Extensão completa: dispensável (Appelboam).","Appelboam, BMJ 2008"],
  ["Punção da bursa (Gram, cultura, cristais)",(c)=>c.sep>=3?"p":null,"Bursite quente/febril.","","—"]]});

// ---------- PUNHO / MÃO ----------
NQ("mpunho",{nome:"Dor no punho / mão",q:"DOR EM PUNHO/MÃO",f:1,it:[
  AO("lad","Lado",LADO),AO("mec","Início",MEC),
  AY("par","Formigamento do polegar ao 3º dedo, pior à noite?","PARESTESIAS EM 1º A 3º QUIRODÁCTILOS COM PIORA NOTURNA"),AY("pol","Dor na base do polegar ao segurar/torcer?","DOR EM BORDA RADIAL DO PUNHO À PREENSÃO E DESVIO ULNAR"),
  AY("ded","Dedo inchado por inteiro, em flexão, dor ao esticar?","DEDO EDEMACIADO EM FUSO, EM SEMIFLEXÃO, COM DOR À EXTENSÃO PASSIVA"),
  AY("soco","Ferida na junta após soco/dente?","FERIMENTO EM ARTICULAÇÃO METACARPOFALANGIANA APÓS SOCO","FERIMENTO POR SOCO","h"),
  AY("feb","Febre ou mão quente/vermelha?","FEBRE/HIPEREMIA E CALOR"),AY("nod","Nódulo/cisto no dorso do punho?","NODULAÇÃO CÍSTICA EM DORSO DO PUNHO"),
  SE(AY("qma","Queda sobre a mão espalmada?","QUEDA SOBRE A MÃO ESPALMADA"),TR),
  SE(EXF("tab","Dor na tabaqueira anatômica?","DOR À PALPAÇÃO DA TABAQUEIRA ANATÔMICA","SEM DOR NA TABAQUEIRA ANATÔMICA"),TR),
  SE(EXF("def","Deformidade (dorso de garfo)?","DEFORMIDADE EM DORSO DE GARFO","SEM DEFORMIDADES"),TR),
  EXF("phal","Phalen/Tinel positivos?","PHALEN E TINEL POSITIVOS","PHALEN E TINEL NEGATIVOS"),EXF("fin","Finkelstein positivo?","FINKELSTEIN POSITIVO","FINKELSTEIN NEGATIVO"),
  EXF("nv","Perfusão ou sensibilidade alteradas?","ALTERAÇÃO DE PERFUSÃO/SENSIBILIDADE ___","PERFUSÃO E SENSIBILIDADE PRESERVADAS")]});
NR("mpunho",{reg:[],H:{stc:["Síndrome do túnel do carpo",1],dqv:["Tenossinovite de De Quervain",1],esc:["Fratura do escafoide",0,1],rad:["Fratura distal do rádio / metacarpo",0,1],ten:["Tenossinovite flexora infecciosa",0,1],soc:["Mordedura humana / 'fight bite'",0,1],gan:["Cisto sinovial (gânglio)",0],art:["Artrite (séptica, gota, inflamatória)",0]},
 dm(){},
 w:{lad:W("Lado.",{},{}),mec:W("Trauma: escafoide e rádio distal; sem trauma: túnel do carpo e De Quervain.",{},{"trauma":{esc:2,rad:2},"esforço repetitivo":{dqv:2,stc:1},"sem trauma":{stc:1,dqv:1}}),
  par:Y("Parestesia noturna 1º–3º dedos = túnel do carpo.","Órtese noturna em posição neutra; encaminhar se atrofia tenar.","—",{stc:4}),
  pol:Y("Dor radial à preensão = De Quervain.","Órtese spica, AINE; infiltração se refratário.","—",{dqv:4}),
  ded:Y("Sinais de Kanavel (fuso, flexão, dor à extensão passiva, dor na bainha) = tenossinovite flexora: emergência cirúrgica.","ATB EV e cirurgia da mão.","—",{ten:6}),
  soco:Y("Ferida sobre a MCF após soco = mordedura humana com risco de artrite séptica/tenossinovite.","Amoxicilina-clavulanato, exploração; RX (fratura do boxeador/dente).","—",{soc:6}),
  feb:Y("Febre/calor: infecção.","—","—",{ten:2,art:2}),nod:Y("Gânglio: benigno; punção/cirurgia se sintomático.","—","—",{gan:5}),
  qma:Y("Queda com a mão espalmada: rádio distal (idoso) e escafoide (jovem).","—","—",{esc:2,rad:2}),
  tab:Y("Dor na tabaqueira = fratura do escafoide até prova em contrário — RX inicial pode ser NORMAL.","Imobilizar (spica de polegar) e repetir RX em 10–14 dias ou RM.","—",{esc:5}),
  def:Y("Dorso de garfo = fratura de Colles.","RX, redução e imobilização.","—",{rad:5}),phal:Y("Phalen/Tinel sustentam túnel do carpo.","—","—",{stc:3}),fin:Y("Finkelstein = De Quervain.","—","—",{dqv:3}),
  nv:Y("Alteração neurovascular: síndrome compartimental/lesão vascular.","Urgência.","—",{rad:2,ten:1})},
 ex:[["RX de punho com incidências para escafoide",(c,v)=>v.mec==="trauma"||c.esc>=2||c.rad>=2||c.soc>=3?"p":null,"Trauma, tabaqueira dolorosa ou fight bite.","","ACR 2018"],
  ["Repetir RX em 10–14 dias (ou RM)",(c)=>c.esc>=4?"p":null,"Até 20% das fraturas do escafoide não aparecem no RX inicial.","","—"],["Eletroneuromiografia (eletivo)",(c)=>c.stc>=4?"c":null,"Túnel do carpo refratário/atrofia.","","AAOS 2016"]]});

// ---------- JOELHO ----------
NQ("mjoelho",{nome:"Dor no joelho",q:"GONALGIA",f:1,it:[
  AO("lad","Lado",LADO),AO("mec","Início",MEC),AO("dur","Há quanto tempo",TEMP),
  SE(AY("est","Estalo na hora e inchou em até 2 horas?","ESTALO NO MOMENTO DO TRAUMA COM DERRAME EM ATÉ 2 HORAS"),TR),
  AY("blo","Joelho trava/falseia?","EPISÓDIOS DE BLOQUEIO E FALSEIO"),AY("feb","Febre ou joelho quente e vermelho?","FEBRE/CALOR E HIPEREMIA ARTICULAR"),
  AY("ant","Dor na frente do joelho ao subir escada/ficar sentado?","DOR ANTERIOR QUE PIORA AO SUBIR ESCADAS E SENTADO"),AY("pop","Inchaço atrás do joelho e panturrilha dolorosa?","ABAULAMENTO POPLÍTEO COM DOR EM PANTURRILHA"),
  AY("bur","Inchaço mole em cima da patela (ajoelha muito)?","ABAULAMENTO PRÉ-PATELAR"),AY("gota","Crises prévias de gota/pseudogota?","CRISES ARTICULARES PRÉVIAS","CRISES PRÉVIAS","h"),
  SE(EXF("pat","Dor ISOLADA na patela?","DOR À PALPAÇÃO ISOLADA DA PATELA","SEM DOR À PALPAÇÃO DA PATELA"),TR),SE(EXF("fib","Dor na cabeça da fíbula?","DOR À PALPAÇÃO DA CABEÇA DA FÍBULA","SEM DOR NA CABEÇA DA FÍBULA"),TR),
  SE(EXF("fle","Incapaz de fletir 90°?","FLEXÃO LIMITADA A MENOS DE 90°","FLEXÃO ≥ 90°"),TR),SE(EXF("car","Incapaz de dar 4 passos (no trauma e agora)?","INCAPAZ DE DEAMBULAR 4 PASSOS","DEAMBULA 4 PASSOS"),TR),
  EXF("der","Derrame articular?","DERRAME ARTICULAR ___","SEM DERRAME ARTICULAR"),EXF("lac","Lachman/gaveta anterior positivos?","LACHMAN/GAVETA ANTERIOR POSITIVOS","LACHMAN E GAVETA NEGATIVOS"),EXF("mcm","McMurray/dor na interlinha?","DOR EM INTERLINHA ARTICULAR ___/MCMURRAY POSITIVO","SEM DOR EM INTERLINHA, MCMURRAY NEGATIVO")]});
NR("mjoelho",{reg:["OTTAWA_JO"],H:{oa:["Osteoartrite",1],men:["Lesão meniscal",0],lca:["Lesão do LCA / ligamentar",0],fra:["Fratura",0,1],sep:["Artrite séptica",0,1],gota:["Gota / pseudogota",0],fp:["Dor patelofemoral / tendinopatia patelar",0],bak:["Cisto de Baker roto (× TVP)",0,1],bur:["Bursite pré-patelar",0]},
 dm(x,add){ if(x.id!=null){ if(x.id>=50) add("oa",2,"idade ≥ 50"); if(x.id<30) add("fp",1,"idade < 30"); if(x.id>=55&&x.v.mec==="trauma") add("fra",1,"≥ 55 anos (Ottawa)"); } },
 w:{lad:W("Lado.",{},{}),mec:W("Trauma: Ottawa para RX e exame ligamentar; sem trauma: idade e inflamação guiam.",{},{"trauma":{fra:1,lca:1,men:1},"sem trauma":{oa:1,gota:1},"esforço repetitivo":{fp:2}}),
  dur:W("Tempo.",{},{"> 3 meses":{oa:2}}),
  est:Y("Estalo + derrame em < 2 h = hemartrose: lesão do LCA em ~70%.","Imobilizar, gelo, RX (Ottawa) e ortopedia.","—",{lca:4,fra:1}),
  blo:Y("Bloqueio verdadeiro = menisco (alça de balde) — falseio = instabilidade ligamentar.","Ortopedia; RM eletiva.","—",{men:3,lca:1}),
  feb:Y("Joelho quente com febre = artrite séptica até prova em contrário.","Artrocentese antes do ATB.","—",{sep:5}),ant:Y("Dor anterior ao subir escada/sentado = patelofemoral.","Fortalecimento de quadríceps.","—",{fp:4}),
  pop:Y("Baker roto mimetiza TVP (pseudotromboflebite): fazer Doppler.","USG Doppler.","—",{bak:4}),bur:Y("Bursite pré-patelar; se quente/febril, séptica.","Punção se suspeita de infecção.","—",{bur:5}),gota:Y("Crises prévias: gota/pseudogota.","Cristais no líquido.","—",{gota:3}),
  pat:Y("Ottawa: dor isolada da patela.","—","—",{fra:2}),fib:Y("Ottawa: dor na cabeça da fíbula.","—","—",{fra:2}),fle:Y("Ottawa: flexão < 90°.","—","—",{fra:2}),car:Y("Ottawa: não dá 4 passos.","—","—",{fra:2}),
  der:Y("Derrame: hemartrose (trauma) ou artrite (sem trauma) — puncionar se monoartrite quente.","—","—",{lca:1,sep:1,gota:1}),lac:Y("Lachman é o teste mais sensível para LCA.","Ortopedia.","—",{lca:4}),mcm:Y("Dor na interlinha/McMurray = menisco.","—","—",{men:3})},
 ex:[["RX de joelho (AP + perfil)",(c,v,x,rg)=>{ const r=rg&&rg.OTTAWA_JO; if(r) return r.cor==="r"?"p":null; return v.mec!=="trauma"&&c.oa>=3?"c":null; },"Regra de Ottawa positiva (ou OA para estadiamento).","Ottawa negativa: RX dispensável (sensibilidade ≈ 99%).","Stiell 1996; Bachmann 2004"],
  ["Artrocentese (celularidade, Gram, cultura, cristais)",(c)=>c.sep>=3||c.gota>=3?"p":null,"Monoartrite quente.","","EULAR"],["USG Doppler venoso",(c)=>c.bak>=3?"p":null,"Diferenciar Baker roto de TVP.","","ASH 2018"]]});

// ---------- TORNOZELO / PÉ ----------
NQ("mpe",{nome:"Dor no tornozelo / pé",q:"DOR EM TORNOZELO/PÉ",f:1,it:[
  AO("lad","Lado",LADO),AO("mec","Início",[["entorse","APÓS ENTORSE (INVERSÃO)"],["outro trauma","APÓS TRAUMA (___)"],["sem trauma","SEM TRAUMA"],["esforço/corrida","RELACIONADA A CORRIDA/SOBRECARGA"]]),
  AO("loc","Local",[["maléolos","EM REGIÃO MALEOLAR"],["médio-pé","EM MÉDIO-PÉ"],["calcanhar/planta","EM CALCANHAR/PLANTA"],["tendão de Aquiles","EM TENDÃO CALCÂNEO"],["hálux","EM 1ª METATARSOFALANGIANA"],["antepé","EM ANTEPÉ/METATARSOS"]]),
  AY("man","Dor ao dar os primeiros passos de manhã?","DOR AOS PRIMEIROS PASSOS MATINAIS"),AY("aq","Estalo/'pedrada' atrás do tornozelo?","SENSAÇÃO DE PEDRADA/ESTALO EM REGIÃO POSTERIOR DO TORNOZELO"),
  AY("dm","Diabetes com ferida, pé quente ou deformado?","DM COM FERIDA/PÉ QUENTE E EDEMACIADO ___"),AY("feb","Febre ou vermelho/quente?","FEBRE/HIPEREMIA E CALOR"),
  AY("gota","Crises prévias ou dor que começou de madrugada no dedão?","DOR DE INÍCIO NOTURNO EM HÁLUX/CRISES PRÉVIAS"),AY("flq","Uso de fluoroquinolona (cipro/levofloxacino)?","USO DE FLUOROQUINOLONA","FLUOROQUINOLONA","h"),
  SE(EXF("mal","Dor na borda posterior/ponta de um maléolo?","DOR À PALPAÇÃO DA BORDA POSTERIOR/PONTA DO MALÉOLO ___","SEM DOR À PALPAÇÃO DOS MALÉOLOS"),v=>v.mec==="entorse"||v.mec==="outro trauma"),
  SE(EXF("nav","Dor na base do 5º metatarso ou no navicular?","DOR À PALPAÇÃO DA BASE DO 5º METATARSO/NAVICULAR","SEM DOR NA BASE DO 5º METATARSO OU NAVICULAR"),v=>v.mec==="entorse"||v.mec==="outro trauma"),
  SE(EXF("car","Incapaz de dar 4 passos (no trauma e agora)?","INCAPAZ DE DEAMBULAR 4 PASSOS","DEAMBULA 4 PASSOS"),v=>v.mec==="entorse"||v.mec==="outro trauma"),
  EXF("tho","Thompson positivo (apertar panturrilha não faz flexão plantar)?","TESTE DE THOMPSON POSITIVO","TESTE DE THOMPSON NEGATIVO"),EXF("pul","Pulsos pediosos/sensibilidade alterados?","PULSOS DISTAIS ___ / SENSIBILIDADE PROTETORA ALTERADA","PULSOS PEDIOSOS PRESENTES, SENSIBILIDADE PRESERVADA")]});
NR("mpe",{reg:["OTTAWA_TZ"],H:{ent:["Entorse ligamentar",1],fra:["Fratura (maléolo, 5º metatarso, navicular)",0,1],fas:["Fascite plantar",0],aqr:["Ruptura do tendão de Aquiles",0,1],aqt:["Tendinopatia do Aquiles",0],gota:["Gota (podagra)",0],pdi:["Pé diabético infectado / Charcot",0,1],est:["Fratura por estresse",0],sep:["Artrite séptica / celulite",0,1]},
 dm(x,add){ if(x.id!=null&&x.id>=40&&x.v.loc==="calcanhar/planta") add("fas",1,"idade ≥ 40"); },
 w:{lad:W("Lado.",{},{}),mec:W("Entorse/trauma: Ottawa; sem trauma: local define.",{"entorse":"Aplicar Ottawa: se negativa, sem RX."},{"entorse":{ent:3,fra:1},"outro trauma":{fra:2},"sem trauma":{gota:1,fas:1},"esforço/corrida":{est:3,aqt:2,fas:1}}),
  loc:W("O local é o melhor discriminador.",{"hálux":"Podagra = gota (mas excluir séptica).","tendão de Aquiles":"Testar Thompson.","calcanhar/planta":"Fascite plantar."},{"maléolos":{ent:1,fra:1},"médio-pé":{fra:1},"calcanhar/planta":{fas:3},"tendão de Aquiles":{aqr:1,aqt:2},"hálux":{gota:3},"antepé":{est:2}}),
  man:Y("Dor nos primeiros passos matinais = fascite plantar.","Alongamento, palmilha; AINE curto.","—",{fas:4}),aq:Y("'Pedrada' no Aquiles = ruptura.","Thompson; imobilizar em equino e ortopedia.","—",{aqr:5}),
  dm:Y("DM com ferida = infecção (classificar IWGDF/IDSA); pé quente/edemaciado sem ferida = Charcot agudo (não é celulite!).","Imobilizar/descarga; RX; ATB se infecção.","—",{pdi:5}),feb:Y("Febre/calor: celulite, séptica ou pé diabético.","—","—",{sep:3,pdi:1}),
  gota:Y("Crises prévias/início noturno em hálux = gota.","Colchicina 1 mg + 0,5 mg após 1 h, ou AINE/prednisona (ACR 2020).","—",{gota:3}),flq:Y("Fluoroquinolona aumenta o risco de tendinopatia/ruptura do Aquiles (ANVISA/FDA).","Suspender.","—",{aqr:2,aqt:2}),
  mal:Y("Ottawa: dor na borda posterior/ponta do maléolo.","RX de tornozelo.","—",{fra:3}),nav:Y("Ottawa: base do 5º MT/navicular.","RX de pé.","—",{fra:3}),car:Y("Ottawa: não dá 4 passos.","RX.","—",{fra:2}),
  tho:Y("Thompson positivo = ruptura completa do Aquiles.","Ortopedia em 24–48 h.","—",{aqr:6}),pul:Y("Pulsos ausentes/perda da sensibilidade protetora: isquemia/neuropatia (pé diabético).","Doppler/vascular.","—",{pdi:2})},
 ex:[["RX de tornozelo e/ou pé",(c,v,x,rg)=>{ const r=rg&&rg.OTTAWA_TZ; if(r) return r.cor==="r"?"p":null; return c.pdi>=3||c.est>=3?"p":null; },"Ottawa positiva, pé diabético (osteomielite/Charcot) ou estresse.","Ottawa negativa: RX dispensável.","Stiell 1993; Bachmann, BMJ 2003"],
  ["Hemograma, PCR/VHS, glicemia",(c)=>c.pdi>=3||c.sep>=3?"p":null,"Pé diabético infectado/celulite.","","IWGDF/IDSA 2023"]]});

// ---------- ARCOS COSTAIS / PAREDE TORÁCICA ----------
NQ("mcostal",{nome:"Dor em arcos costais / parede torácica",q:"DOR EM GRADIL COSTAL",f:1,it:[
  AO("lad","Lado",LADO),AO("mec","Início",[["trauma","APÓS TRAUMA TORÁCICO (___)"],["tosse/esforço","APÓS TOSSE/ESFORÇO"],["espontânea","ESPONTÂNEA"]]),
  AY("pal","Dor reproduzida ao apertar o local?","DOR REPRODUZIDA À PALPAÇÃO"),AY("res","Piora ao respirar fundo/tossir?","PIORA À INSPIRAÇÃO PROFUNDA E À TOSSE"),
  AY("disp","Falta de ar?","DISPNEIA"),AY("esf","Dor também ao esforço, sudorese ou irradiação para braço/mandíbula?","DOR AOS ESFORÇOS/SUDORESE/IRRADIAÇÃO"),AY("tvp","Perna inchada, cirurgia/imobilização recente ou TVP prévia?","FATORES DE RISCO PARA TEP (___)","FATORES DE RISCO PARA TEP","h"),
  AY("zos","Ardência/queimação em faixa de um lado (com ou sem bolhas)?","DOR EM QUEIMAÇÃO EM FAIXA UNILATERAL"),AY("feb","Febre ou tosse produtiva?","FEBRE/TOSSE PRODUTIVA"),
  SE(AY("ant","Anticoagulante?","USO DE ANTICOAGULANTE","ANTICOAGULANTE","h"),v=>v.mec==="trauma"),
  EXF("ede","Edema na junção costocondral (2ª–3ª costela)?","EDEMA EM JUNÇÃO COSTOCONDRAL ___ (TIETZE)","SEM EDEMA COSTOCONDRAL"),
  SE(EXF("crep","Crepitação, enfisema subcutâneo ou movimento paradoxal?","CREPITAÇÃO/ENFISEMA SUBCUTÂNEO/RESPIRAÇÃO PARADOXAL","SEM CREPITAÇÃO, ENFISEMA OU MOVIMENTO PARADOXAL"),v=>v.mec==="trauma"),
  EXF("mv","Murmúrio vesicular diminuído de um lado?","MV DIMINUÍDO EM ___","MV PRESENTE E SIMÉTRICO")]});
NR("mcostal",{reg:["NEWS2"],H:{cos:["Costocondrite / dor de parede torácica",2],tie:["Síndrome de Tietze",0],fra:["Fratura de costela",0],ptx:["Pneumotórax / hemotórax",0,1],sca:["SCA (dor reprodutível NÃO exclui)",0,1],tep:["TEP",0,1],zos:["Herpes-zóster (pré-eruptivo)",0],pnm:["Pneumonia / pleurite",0]},
 dm(x,add,al){ if(x.v.mec==="trauma"&&x.id!=null&&x.id>=65){ add("fra",1,"≥ 65 anos com trauma"); al.push("Idoso com fratura de costela: cada costela a mais aumenta mortalidade (~19%) e pneumonia (~27%) — ≥ 3 fraturas, SpO₂ baixa ou dor não controlada: internar/observar (Bulger 2000)."); }
   if(x.id!=null&&x.id>=40&&x.v.mec!=="trauma") add("sca",1,"≥ 40 anos sem trauma"); },
 w:{lad:W("Lado.",{},{}),mec:W("Trauma: fratura, pneumotórax, contusão pulmonar; tosse: fratura por tosse/estiramento; espontânea: costocondrite — mas excluir SCA/TEP.",{},{"trauma":{fra:3,ptx:1},"tosse/esforço":{cos:1,fra:1,pnm:1},"espontânea":{cos:1,sca:1,tep:1}}),
  pal:Y("Dor reprodutível reduz a chance de IAM (LR 0,2–0,4), mas NÃO exclui: ~5% dos IAM têm dor à palpação.","ECG em ≥ 40 anos ou fatores de risco.","—",{cos:3,fra:1,sca:-1}),res:Y("Pleurítica: fratura, pleurite, pneumotórax, TEP.","—","—",{fra:1,ptx:1,tep:1,pnm:1,sca:-1}),
  disp:Y("Dispneia com dor 'de parede' = pneumotórax, TEP ou pneumonia até prova em contrário.","RX/POCUS; Wells/PERC.","—",{ptx:2,tep:2,pnm:1}),esf:Y("Esforço/sudorese/irradiação = SCA.","ECG e troponina.","—",{sca:4}),tvp:Y("Fatores de risco de TEP.","Wells/PERC.","—",{tep:3}),
  zos:Y("Queimação em faixa unilateral = zóster (as vesículas podem surgir 2–3 dias depois).","Aciclovir/valaciclovir em até 72 h das lesões.","—",{zos:5}),feb:Y("Febre/tosse produtiva: pneumonia/pleurite.","RX de tórax.","—",{pnm:4}),
  ant:Y("Anticoagulado com trauma torácico: hemotórax.","RX/POCUS.","—",{ptx:2}),ede:Y("Edema costocondral = Tietze (costocondrite não tem edema).","AINE, calor local.","—",{tie:5}),
  crep:Y("Crepitação/enfisema/paradoxal: fraturas múltiplas, tórax instável, pneumotórax.","RX/POCUS; drenagem se pneumotórax.","—",{ptx:4,fra:2}),mv:Y("MV diminuído: pneumotórax/hemotórax/derrame.","POCUS (ausência de deslizamento pleural).","—",{ptx:4,pnm:1})},
 ex:[["ECG",(c,v,x)=>v.mec!=="trauma"&&((x.id!=null&&x.id>=40)||c.sca>=2)?"p":null,"Dor torácica 'de parede' em ≥ 40 anos não exclui SCA.","","AHA/ACC 2021"],
  ["RX de tórax (ou POCUS pulmonar)",(c,v)=>v.mec==="trauma"||c.ptx>=2||c.pnm>=3?"p":null,"Pneumotórax, hemotórax, contusão, pneumonia — o RX não é para contar fraturas.","Costocondrite típica sem trauma: dispensável.","ACR 2018"],
  ["D-dímero / angio-TC",(c)=>c.tep>=3?"c":null,"Conforme Wells/PERC.","","ASH 2018"]]});

// ---------- REGRAS ----------
Object.assign(SP_REG,{
 NEXUS:(v,x)=>{ if(v.mec!=="trauma") return null; const cr=[["Dor na linha média posterior",ys(v.lin)],["Déficit neurológico focal",ys(v.def)],["Alteração de consciência/intoxicação",ys(v.alc)],["Lesão distrativa",ys(v.distr)]];
  if(!cr.some(c=>c[1]!=null)) return null; const R={n:"NEXUS (coluna cervical)",crit:cr,falta:cr.filter(c=>c[1]==null).map(c=>c[0]),src:"Hoffman, NEJM 2000"};
  if(cr.some(c=>c[1]===true)){ R.cor="r"; R.res="positivo: manter colar e TC de coluna cervical"; R.falta=[]; return R; }
  if(R.falta.length){ R.cor="n"; R.res="incompleto"; return R; } R.cor="g"; R.res="negativo: imagem dispensável (sensibilidade ≈ 99%)"; return R; },
 CCSR_R:(v,x)=>{ if(v.mec!=="trauma") return null; const id=x.id; const alto=[["Idade ≥ 65",id==null?null:id>=65],["Mecanismo perigoso",ys(v.per)],["Parestesias nos membros",v.irr==null&&v.def==null?null:(v.irr==="s"||v.def==="s")]];
  const R={n:"Regra Canadense da coluna cervical",crit:alto.concat([["Roda 45° para cada lado",ys(v.rot)]]),falta:[],src:"Stiell, JAMA 2001; NEJM 2003"};
  if(alto.some(c=>c[1]===true)){ R.cor="r"; R.res="fator de ALTO risco: imagem (TC)"; return R; }
  if(alto.some(c=>c[1]==null)){ R.cor="n"; R.res="incompleta"; R.falta=alto.filter(c=>c[1]==null).map(c=>c[0]); return R; }
  if(v.rot==="s"){ R.cor="g"; R.res="sem alto risco e roda 45° bilateral: liberar sem imagem (se há fator de baixo risco — ex.: sentado no PS, deambulou, dor tardia)"; return R; }
  if(v.rot==="n"){ R.cor="r"; R.res="não roda 45°: imagem"; return R; } R.cor="n"; R.res="testar rotação ativa de 45°"; R.falta=["Rotação 45°"]; return R; },
 COTOV_EXT:(v,x)=>{ if(v.mec!=="trauma"||v.ext==null) return null; const R={n:"Teste de extensão do cotovelo",crit:[["Extensão completa",ys(v.ext)]],falta:[],src:"Appelboam, BMJ 2008"};
  if(v.ext==="s"){ R.cor="g"; R.res="extensão completa: fratura improvável (VPN ≈ 98% em adultos) — sem RX; retorno se não melhorar em 7–10 dias"; } else { R.cor="r"; R.res="não estende completamente: RX de cotovelo"; } return R; },
 OTTAWA_JO:(v,x)=>{ if(v.mec!=="trauma") return null; const id=x.id; const cr=[["Idade ≥ 55",id==null?null:id>=55],["Dor isolada na patela",ys(v.pat)],["Dor na cabeça da fíbula",ys(v.fib)],["Flexão < 90°",ys(v.fle)],["Não dá 4 passos",ys(v.car)]];
  if(!cr.some(c=>c[1]!=null)) return null; const R={n:"Regra de Ottawa — joelho",crit:cr,falta:cr.filter(c=>c[1]==null).map(c=>c[0]),src:"Stiell, JAMA 1996"};
  if(cr.some(c=>c[1]===true)){ R.cor="r"; R.res="positiva: RX de joelho"; R.falta=[]; return R; }
  if(R.falta.length){ R.cor="n"; R.res="incompleta"; return R; } R.cor="g"; R.res="negativa: RX dispensável"; return R; },
 OTTAWA_TZ:(v,x)=>{ if(!(v.mec==="entorse"||v.mec==="outro trauma")) return null; const cr=[["Dor na borda posterior/ponta do maléolo",ys(v.mal)],["Dor na base do 5º MT/navicular",ys(v.nav)],["Não dá 4 passos",ys(v.car)]];
  if(!cr.some(c=>c[1]!=null)) return null; const R={n:"Regra de Ottawa — tornozelo/pé",crit:cr,falta:cr.filter(c=>c[1]==null).map(c=>c[0]),src:"Stiell 1993; Bachmann, BMJ 2003"};
  if(x.id!=null&&x.id<5) R.nota="Validada a partir de 5 anos.";
  if(cr.some(c=>c[1]===true)){ R.cor="r"; R.res="positiva: RX de "+(v.nav==="s"?"pé":"tornozelo")+(v.nav==="s"&&v.mal==="s"?" e pé":""); R.falta=[]; return R; }
  if(R.falta.length){ R.cor="n"; R.res="incompleta"; return R; } R.cor="g"; R.res="negativa: RX dispensável (sensibilidade ≈ 99%) — gelo, elevação, carga conforme tolerância"; return R; }
});

// ---------- modelos, agrupamento e leitor ----------
Object.assign(SP_AN_MOD,{mcerv:["cerv","mialgia","politrauma"],mombro:["manguito","luxombro","fclav","fumero","bursite","sca"],mcotov:["epicond","bursite","fcotov","contusao"],
 mpunho:["tunel","dequerv","escaf","fradio","epunho","fmetac","dedo","femao","mord"],mjoelho:["ejoelho","bursite","gota","artsep","tvp","contusao"],
 mpe:["entorse","ftorn","fpe","fascite","gota","pediab","celul"],mcostal:["fcostela","zoster","dtat","sca","tep","ptx","pac"]});
Object.keys(SP_AN_MOD).forEach(k=>{ if(/^m(cerv|ombro|cotov|punho|joelho|pe|costal)$/.test(k)) SP_AN_MOD[k]=SP_AN_MOD[k].filter(m=>spModelo(m)); });
const _a=spAreas;
spAreas=function(ped){ const L=_a(ped); if(ped) return L; const i=L.findIndex(g=>g[0]==="Musculoesquelético");
  const g=["Musculoesquelético",["mcerv","mombro","mcotov","mpunho","lomb","mcostal","mjoelho","mpe","art"]]; if(i>=0) L[i]=g; else L.push(g); return L; };
})();
