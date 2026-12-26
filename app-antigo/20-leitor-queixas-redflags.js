// ===== BLOCO 23 — SEM IA: LEITOR LOCAL DA HISTÓRIA + QUEIXAS NOVAS, RED FLAGS E REGRAS VALIDADAS (dez/2026) =====
// Tudo roda no navegador, sem internet e sem API. Fontes por item (campo src / por).
(function(){
const Y=(por,s,n,hs,hn)=>({por,s:s||"—",n:n||"—",hs:hs||{},hn:hn||{}});
const W=(por,wo,ho,cg)=>({por,wo:wo||{},ho:ho||{},cg});
const ys=x=>x==="s"?true:x==="n"?false:null;
const MASC=it=>Object.assign(it,{sx:"M"});
const SE=(it,f)=>Object.assign(it,{se:f});
const NQ=(k,o)=>{ if(!SP_ANAM[k]) SP_ANAM[k]=o; };
const NR=(k,o)=>{ if(!SP_RAC[k]&&SP_ANAM[k]) SP_RAC[k]=o; };
const V0=x=>x.V||{};

// =====================================================================
// 1) QUEIXAS NOVAS
// =====================================================================

// ---------- Sangramento digestivo ----------
NQ("hdig",{nome:"Sangramento digestivo (HDA/HDB)",q:"SANGRAMENTO DIGESTIVO",f:1,it:[
  AO("qx","Apresentação",[["hematêmese","HEMATÊMESE"],["borra de café","VÔMITOS EM BORRA DE CAFÉ"],["melena","MELENA"],["sangue vivo nas fezes","ENTERORRAGIA/HEMATOQUEZIA"]]),AO("dur","Há quanto tempo",DUR_H),
  AY("sinc","Desmaio ou tontura ao levantar?","SÍNCOPE/TONTURA POSTURAL"),AY("dor","Dor abdominal intensa?","DOR ABDOMINAL INTENSA"),AY("vom","Vômitos intensos ANTES do sangue?","VÔMITOS REPETIDOS PRECEDENDO O SANGRAMENTO",null,"c"),
  AY("hep","Cirrose, hepatopatia ou varizes conhecidas?","HEPATOPATIA/VARIZES ESOFÁGICAS","HEPATOPATIA","h"),AY("ic","Insuficiência cardíaca?","INSUFICIÊNCIA CARDÍACA","IC","h"),
  AY("ac","Anticoagulante ou AAS/clopidogrel?","USO DE ___ (ANTICOAGULANTE/ANTIAGREGANTE)","ANTICOAGULANTE/ANTIAGREGANTE","h"),AY("aine","AINE ou álcool em excesso?","USO DE AINE/ÁLCOOL","AINE/ÁLCOOL","h"),
  AY("pes","Perda de peso, disfagia ou mudança do hábito intestinal?","PERDA PONDERAL/DISFAGIA/ALTERAÇÃO DO HÁBITO INTESTINAL"),
  EXF("tr","Toque retal com melena?","TOQUE RETAL COM MELENA","TOQUE RETAL SEM MELENA"),
  Object.assign(AO("hb","Hemoglobina (g/dL)",[["≥ 13","HB ≥ 13 G/DL"],["12–12,9","HB 12–12,9 G/DL"],["10–11,9","HB 10–11,9 G/DL"],["< 10","HB < 10 G/DL"]],"x"),{nt:1}),
  Object.assign(AO("ur","Ureia (mg/dL)",[["< 39","UREIA < 39 MG/DL"],["39–47","UREIA 39–47 MG/DL"],["48–59","UREIA 48–59 MG/DL"],["60–149","UREIA 60–149 MG/DL"],["≥ 150","UREIA ≥ 150 MG/DL"]],"x"),{nt:1})]});
NR("hdig",{reg:["GBS","NEWS2","SI"],H:{ulc:["Úlcera péptica / doença erosiva",1],var:["Varizes esofagogástricas (hipertensão portal)",0,1],mw:["Mallory-Weiss",0],neo:["Neoplasia digestiva",0,1],hdb:["HDB (divertículo, angiodisplasia, colite)",0],hem:["Doença hemorroidária / fissura",0]},
 dm(x,add,al){ const V=V0(x); if((V.pas!=null&&V.pas<90)||(V.fc!=null&&V.fc>=120)) al.push("Instabilidade: 2 acessos calibrosos, cristaloide em alíquotas, tipagem e transfusão (alvo Hb 7; 8 se coronariopata), IBP 80 mg EV e regulação para endoscopia (ACG 2021).");
   if(x.v.hep==="s"&&(x.v.qx==="hematêmese"||x.v.qx==="borra de café")) al.push("Hepatopata com HDA: tratar como varicosa — ceftriaxona 1 g/dia + octreotide/terlipressina se disponível, endoscopia ≤ 12 h (Baveno VII).");
   if(x.id!=null&&x.id>=60) add("neo",1,"idade ≥ 60"); },
 w:{qx:W("Hematêmese/borra de café = fonte alta; melena = alta (ou cólon direito); sangue vivo = baixa, exceto HDA maciça com instabilidade.",{"hematêmese":"HDA: GBS e endoscopia.","melena":"Melena = em geral HDA; confirmar no toque retal.","sangue vivo nas fezes":"HDB — mas sangue vivo com choque pode ser HDA maciça."},{"hematêmese":{ulc:2,var:1,mw:1},"borra de café":{ulc:2},"melena":{ulc:2,var:1},"sangue vivo nas fezes":{hdb:3,hem:2,ulc:-1}}),
  dur:W("Tempo orienta a interpretação da Hb: nas primeiras horas a Hb pode estar normal mesmo com perda grande.",{"< 1 h":"Hb inicial subestima a perda: repetir."},{}),
  sinc:Y("Síncope pontua 2 no Glasgow-Blatchford e indica perda volêmica importante.","GBS +2; não liberar.","—",{ulc:1,var:1}),
  dor:Y("Dor abdominal intensa sugere perfuração ou isquemia mesentérica — HD pura costuma ser indolor.","Afastar perfuração (RX/abdome agudo).","—",{ulc:1}),
  vom:Y("Vômitos repetidos e depois sangue = laceração de Mallory-Weiss.","Costuma ser autolimitado.","—",{mw:3}),
  hep:Y("Hepatopatia pontua 2 no GBS e faz pensar em varizes — mortalidade alta, conduta específica.","Ceftriaxona + vasoativo; endoscopia ≤ 12 h.","—",{var:4}),
  ic:Y("IC pontua 2 no GBS e reduz a tolerância à anemia e ao volume.","—","—",{}),
  ac:Y("Anticoagulante/antiagregante aumenta gravidade e ressangramento.","Avaliar reversão conforme o fármaco.","—",{ulc:1,hdb:1}),
  aine:Y("AINE e álcool são as principais causas de úlcera/erosão.","Suspender AINE; IBP.","—",{ulc:2}),
  pes:Y("Sinais de alarme sugerem neoplasia.","Endoscopia/colonoscopia com prioridade.","—",{neo:3}),
  tr:Y("Confirma melena e sangramento ativo; pontua no GBS.","—","—",{ulc:1}),
  hb:W("Hb entra no Glasgow-Blatchford (pesos diferentes para homem e mulher).",{"< 10":"Hb < 10 = 6 pontos no GBS."},{"< 10":{ulc:1}}),
  ur:W("Ureia alta com creatinina normal = sangue digerido (HDA).",{"≥ 150":"Ureia ≥ 150 = 6 pontos no GBS."},{"60–149":{ulc:1},"≥ 150":{ulc:1,var:1}})},
 ex:[["Hemograma, ureia, creatinina, coagulograma, tipagem sanguínea",()=>"p","Gravidade (GBS) e preparo para transfusão.","","ACG 2021"],
  ["ECG",(c,v,x)=>x.id!=null&&x.id>=50?"c":null,"Anemia aguda pode precipitar isquemia em > 50 anos.","","—"],
  ["Endoscopia digestiva alta (regulação)",(c,v)=>v.qx!=="sangue vivo nas fezes"?"p":null,"Em até 24 h; ≤ 12 h se instável ou varicosa.","Dispensável no hospital se GBS 0–1 (ambulatorial).","ACG 2021; ESGE 2021"]]});

// ---------- Crise convulsiva (adulto) ----------
NQ("conv",{nome:"Crise convulsiva (adulto)",q:"CRISE CONVULSIVA",f:1,it:[
  AO("qx","Contexto",[["primeira crise","PRIMEIRO EPISÓDIO DE CRISE CONVULSIVA"],["epiléptico conhecido","EM PACIENTE COM EPILEPSIA CONHECIDA"]]),
  AO("dur","Duração",[["< 5 min","COM DURAÇÃO INFERIOR A 5 MINUTOS"],["≥ 5 min","COM DURAÇÃO DE 5 MINUTOS OU MAIS"],["ainda em crise","AINDA EM CRISE NA ADMISSÃO"]]),
  AY("rec","Voltou ao normal (consciência) após a crise?","RECUPERAÇÃO COMPLETA DA CONSCIÊNCIA","AUSÊNCIA DE RECUPERAÇÃO DO NÍVEL DE CONSCIÊNCIA ENTRE AS CRISES","c"),
  AY("rep","Mais de uma crise hoje?","CRISES REPETIDAS"),AY("foc","Fraqueza/déficit de um lado que persiste?","DÉFICIT FOCAL PERSISTENTE ___"),AY("cef","Cefaleia súbita e intensa antes?","CEFALEIA SÚBITA E INTENSA"),
  AY("feb","Febre ou rigidez de nuca?","FEBRE/RIGIDEZ DE NUCA"),AY("tra","Bateu a cabeça (TCE)?","TCE ASSOCIADO"),
  AY("ac","Anticoagulante?","USO DE ANTICOAGULANTE (___)","ANTICOAGULANTE","h"),AY("alc","Parou de beber há 6–48 h (abstinência)?","SUSPENSÃO DE ÁLCOOL HÁ ___ HORAS","ABSTINÊNCIA ALCOÓLICA","h"),
  AY("drog","Drogas, intoxicação ou medicamento que baixa limiar (tramadol, bupropiona, tricíclico)?","USO DE ___","DROGAS/FÁRMACOS PRÓ-CONVULSIVANTES","h"),
  SE(AY("adm","Parou ou esqueceu o anticonvulsivante?","MÁ ADESÃO AO ANTICONVULSIVANTE (___)","FALHA NA ADESÃO AO ANTICONVULSIVANTE","h"),v=>v.qx==="epiléptico conhecido"),
  FEM(AY("ges","Gestante (> 20 semanas) ou puérpera?","GESTANTE/PUÉRPERA (IG ___)","GESTAÇÃO/PUERPÉRIO","h")),AY("imu","HIV, câncer ou imunossupressão?","___ (HIV / NEOPLASIA / IMUNOSSUPRESSÃO)","HIV, NEOPLASIA OU IMUNOSSUPRESSÃO","h"),
  EXF("glic","Glicemia capilar < 60 mg/dL?","GLICEMIA CAPILAR ___ MG/DL","GLICEMIA CAPILAR ___ MG/DL (NORMAL)"),EXF("lin","Mordedura lateral de língua ou liberação esfincteriana?","MORDEDURA LATERAL DE LÍNGUA/LIBERAÇÃO ESFINCTERIANA","SEM MORDEDURA DE LÍNGUA OU LIBERAÇÃO ESFINCTERIANA")]});
NR("conv",{reg:["NEWS2","SI"],H:{epi:["Crise epiléptica (epilepsia descompensada)",1],prov:["Crise provocada (metabólica, tóxica, abstinência)",1],est:["Estado de mal epiléptico",0,1],les:["Lesão estrutural aguda (AVC, hemorragia, tumor, TCE)",0,1],inf:["Meningite / encefalite",0,1],ecl:["Eclâmpsia",0,1,"F"],mim:["Mimetizador (síncope convulsiva, crise não epiléptica)",0]},
 dm(x,add,al){ if(x.v.dur==="≥ 5 min"||x.v.dur==="ainda em crise"||x.v.rec==="n") al.push("ESTADO DE MAL (≥ 5 min ou sem recuperar entre crises): diazepam 10 mg EV (0,15–0,2 mg/kg) ou midazolam 10 mg IM; repetir 1×; se persistir, fenitoína 20 mg/kg EV (máx 50 mg/min) e regular UTI (AES 2016; ACEP 2024).");
   if(x.v.ges==="s") al.push("Gestante > 20 sem/puérpera: eclâmpsia até prova em contrário — sulfato de magnésio 4 g EV em 15–20 min + 1 g/h (Zuspan) e obstetrícia (FEBRASGO).");
   const V=V0(x); if(V.hgt!=null&&V.hgt<60) al.push("Hipoglicemia: glicose 50% 50 mL EV (adulto) e tiamina 100 mg antes se etilista."); },
 w:{qx:W("Primeira crise exige procurar causa (glicemia, sódio, imagem); no epiléptico conhecido, a causa mais comum é má adesão.",{"primeira crise":"Investigar causa: HGT, Na, Ca, Mg, β-hCG e TC conforme achados (ACEP).","epiléptico conhecido":"Mais comum: falha de adesão, infecção, privação de sono, álcool."},{"primeira crise":{prov:1,les:1},"epiléptico conhecido":{epi:3}}),
  dur:W("Crise ≥ 5 min já é estado de mal (ILAE 2015): tratar sem esperar.",{"≥ 5 min":"Estado de mal: benzodiazepínico agora.","ainda em crise":"Estado de mal: benzodiazepínico agora."},{"≥ 5 min":{est:5},"ainda em crise":{est:6}}),
  rec:Y("Não recuperar a consciência entre crises define estado de mal; recuperar totalmente é critério para alta após primeira crise não provocada (ACEP 2024).","Bom sinal.","Estado de mal / pós-ictal prolongado: procurar causa estrutural, tóxica ou infecciosa.",{epi:1,mim:1},{est:4,les:2}),
  rep:Y("Crises repetidas aumentam o risco de estado de mal.","Observação prolongada.","—",{est:2,epi:1}),
  foc:Y("Déficit focal persistente = lesão estrutural (AVC, hemorragia, tumor) ou paralisia de Todd — imagem obrigatória.","TC de crânio.","—",{les:4}),
  cef:Y("Cefaleia súbita antes da crise: hemorragia subaracnoide/trombose venosa.","TC de crânio urgente.","—",{les:4}),
  feb:Y("Febre/rigidez com crise: meningite/encefalite.","Hemocultura, ceftriaxona ± aciclovir sem atrasar por imagem/LCR.","—",{inf:5}),
  tra:Y("TCE: hematoma intracraniano.","TC de crânio.","—",{les:3}),
  ac:Y("Anticoagulado com crise: hemorragia intracraniana até prova em contrário.","TC de crânio.","—",{les:3}),
  alc:Y("Abstinência alcoólica causa crises 6–48 h após a última dose.","Benzodiazepínico + tiamina; CIWA-Ar.","—",{prov:3}),
  drog:Y("Fármacos e drogas baixam o limiar convulsivo (tramadol, bupropiona, tricíclicos, cocaína).","ECG (QRS) se tricíclico.","—",{prov:3}),
  adm:Y("Má adesão é a principal causa de crise no epiléptico.","Retomar o anticonvulsivante (dose de ataque se indicado).","—",{epi:3}),
  ges:Y("Crise em gestante > 20 sem ou puérpera = eclâmpsia.","Sulfato de magnésio.","—",{ecl:6}),
  imu:Y("Imunossupressão: lesão estrutural/infecção oportunista (toxoplasmose, linfoma).","TC com contraste.","—",{les:2,inf:2}),
  glic:Y("Hipoglicemia é causa reversível de crise.","Corrigir.","—",{prov:4}),
  lin:Y("Mordedura LATERAL de língua é muito específica de crise epiléptica (vs. síncope).","—","Ausência não exclui crise.",{epi:2,mim:-2})},
 ex:[["Glicemia capilar, sódio, cálcio, magnésio",()=>"p","Causas metabólicas reversíveis — obrigatório na primeira crise.","","ACEP 2024"],
  ["β-hCG (mulher em idade fértil)",(c,v,x)=>x.sx!=="M"?"p":null,"Muda a conduta (eclâmpsia, escolha do anticonvulsivante).","","ACEP"],
  ["TC de crânio",(c,v)=>c.les>=2||c.inf>=3||v.qx==="primeira crise"?"p":null,"Primeira crise, déficit focal, TCE, anticoagulante, imunossupressão ou cefaleia súbita.","Epiléptico conhecido com crise típica, recuperado e sem trauma: dispensável.","ACEP 2014/2024; AAN 2007"],
  ["ECG",(c)=>c.mim>=1||c.prov>=2?"c":null,"Síncope convulsiva (arritmia, QT longo) e intoxicação por tricíclico.","","—"],
  ["Nível sérico do anticonvulsivante",(c,v)=>v.qx==="epiléptico conhecido"?"c":null,"Confirma má adesão (fenitoína, carbamazepina, valproato, fenobarbital).","","—"]]});

// ---------- Confusão aguda / rebaixamento ----------
NQ("confu",{nome:"Confusão aguda / rebaixamento (delirium)",q:"CONFUSÃO MENTAL AGUDA",f:1,it:[
  AO("ini","Início",[["minutos","DE INÍCIO SÚBITO (MINUTOS)"],["horas a dias","INSTALADA EM HORAS A DIAS"],["semanas","DE EVOLUÇÃO EM SEMANAS A MESES"]]),
  AO("ale","Alerta (4AT)",[["normal","ALERTA"],["alterado","SONOLENTO OU AGITADO"]]),
  AO("amt","AMT4 — idade, data de nascimento, local, ano (erros)",[["0","SEM ERROS NO AMT4"],["1","1 ERRO NO AMT4"],["≥ 2","2 OU MAIS ERROS NO AMT4 / NÃO TESTÁVEL"]]),
  AO("ate","Meses do ano de trás para frente",[["≥ 7","DIZ 7 OU MAIS MESES CORRETAMENTE"],["< 7","DIZ MENOS DE 7 MESES OU RECUSA"],["não testável","NÃO TESTÁVEL"]]),
  AY("flu","Mudança aguda ou flutuação (relato do acompanhante)?","ALTERAÇÃO AGUDA/FLUTUANTE DO ESTADO MENTAL",null,"c"),
  AY("foc","Fraqueza de um lado, boca torta ou fala alterada?","DÉFICIT FOCAL ___"),AY("feb","Febre ou foco infeccioso (tosse, ardor urinário, ferida)?","FEBRE/FOCO INFECCIOSO ___"),
  AY("med","Medicação nova (benzodiazepínico, opioide, anticolinérgico, antidepressivo)?","INTRODUÇÃO RECENTE DE ___","MEDICAÇÃO NOVA","h"),AY("alc","Álcool ou parou de beber?","USO/ABSTINÊNCIA DE ÁLCOOL","ÁLCOOL","h"),
  AY("dm","Diabetes em insulina ou sulfonilureia?","DM EM USO DE ___","DM EM USO DE HIPOGLICEMIANTE","h"),AY("tra","Queda ou TCE recente?","QUEDA/TCE RECENTE","QUEDA/TCE","h"),
  AY("ret","Retenção urinária ou constipação (idoso)?","RETENÇÃO URINÁRIA/CONSTIPAÇÃO"),AY("dem","Demência prévia?","DEMÊNCIA PRÉVIA","DEMÊNCIA","h"),
  EXF("glic","Glicemia capilar < 70 ou > 250?","GLICEMIA CAPILAR ___ MG/DL","GLICEMIA CAPILAR ___ MG/DL (NORMAL)"),EXF("rig","Rigidez de nuca?","RIGIDEZ DE NUCA","SEM RIGIDEZ DE NUCA"),
  EXF("pup","Pupilas puntiformes ou midríase/anisocoria?","PUPILAS ___","PUPILAS ISOCÓRICAS E FOTORREAGENTES")]});
NR("confu",{reg:["QUATRO_AT","NEWS2","SI"],H:{del:["Delirium por causa orgânica (infecção, fármaco, distúrbio metabólico)",1],hipo:["Hipoglicemia",0,1],avc:["AVC / lesão estrutural",0,1],sep:["Sepse / infecção do SNC",0,1],tox:["Intoxicação ou abstinência",0],met:["Distúrbio metabólico (Na, Ca, uremia, CAD/EHH, hipercapnia)",0,1],dem:["Demência / transtorno psiquiátrico (exclusão)",0]},
 dm(x,add,al){ const V=V0(x); if(V.hgt!=null&&V.hgt<70){ add("hipo",6,"HGT < 70"); al.push("HGT < 70: glicose 50% 50 mL EV (tiamina 100 mg antes se etilista/desnutrido)."); }
   if(V.hgt!=null&&V.hgt>=250) add("met",3,"HGT ≥ 250"); if(V.sat!=null&&V.sat<92) add("met",2,"SpO₂ < 92 (hipóxia/hipercapnia)");
   if(V.tax!=null&&V.tax>=38) add("sep",3,"Tax ≥ 38"); if(x.id!=null&&x.id>=65) add("del",1,"idade ≥ 65"); },
 w:{ini:W("Delirium instala-se em horas a dias e flutua; súbito em minutos lembra AVC, hipoglicemia ou crise; semanas sugere demência.",{"minutos":"Súbito: HGT e protocolo AVC.","semanas":"Evolução lenta: demência/lesão expansiva — mas procurar delirium sobreposto."},{"minutos":{avc:3,hipo:2},"horas a dias":{del:2,sep:1,met:1},"semanas":{dem:3,del:-1}}),
  ale:W("Alerta alterado vale 4 pontos no 4AT (delirium provável sozinho).",{"alterado":"4AT ≥ 4."},{"alterado":{del:2,tox:1}}),
  amt:W("AMT4 avalia orientação (idade, nascimento, local, ano).",{},{"1":{del:1},"≥ 2":{del:1,dem:1}}),
  ate:W("Atenção (meses ao contrário) é o núcleo do delirium: desatenção é obrigatória para o diagnóstico (DSM-5).",{"< 7":"Desatenção."},{"< 7":{del:1},"não testável":{del:2}}),
  flu:Y("Mudança aguda/flutuação vale 4 pontos no 4AT e diferencia delirium de demência.","Delirium provável: procurar a causa.","Favorece demência (mas não exclui delirium).",{del:3,dem:-2},{dem:1}),
  foc:Y("Déficit focal: AVC/hematoma.","Protocolo AVC/TC.","—",{avc:5}),
  feb:Y("Infecção (pneumonia, ITU) é a causa mais comum de delirium no idoso.","Hemocultura/EAS/RX conforme foco; qSOFA.","—",{sep:3,del:1}),
  med:Y("Fármacos são causa de 12–39% dos delirium (benzodiazepínicos, opioides, anticolinérgicos).","Revisar e suspender.","—",{del:3,tox:1}),
  alc:Y("Intoxicação/abstinência alcoólica; Wernicke (confusão + ataxia + oftalmoplegia).","Tiamina 100 mg EV antes de glicose.","—",{tox:3}),
  dm:Y("Hipoglicemia por insulina/sulfonilureia; sulfonilureia causa hipoglicemia prolongada.","HGT seriado.","—",{hipo:3}),
  tra:Y("Hematoma subdural no idoso após queda (mesmo trivial).","TC de crânio.","—",{avc:3}),
  ret:Y("Retenção urinária e fecaloma causam delirium no idoso.","Sondagem de alívio/POCUS vesical.","—",{del:2}),
  dem:Y("Demência é o principal fator de risco para delirium — não atribuir a piora à demência sem investigar.","—","—",{del:1,dem:1}),
  glic:Y("Hipo/hiperglicemia: causa rápida e reversível.","Corrigir.","—",{hipo:3,met:2}),
  rig:Y("Rigidez de nuca: meningite/HSA.","LCR/TC; ceftriaxona sem atrasar.","—",{sep:5}),
  pup:Y("Miose = opioide/organofosforado; midríase = anticolinérgico/simpatomimético; anisocoria = herniação.","Naloxona se miose + bradipneia.","—",{tox:3,avc:2})},
 ex:[["Glicemia capilar",()=>"p","Primeiro exame em qualquer alteração do nível de consciência.","","—"],
  ["Hemograma, Na, K, Ca, ureia, creatinina, glicemia, EAS",()=>"p","Causas metabólicas e infecciosas mais comuns de delirium.","","NICE CG103"],
  ["RX de tórax",(c)=>c.sep>=2||c.del>=3?"c":null,"Pneumonia oligossintomática no idoso.","","—"],
  ["Gasometria",(c)=>c.met>=2?"c":null,"Hipercapnia, acidose (CAD, intoxicação).","","—"],
  ["TC de crânio",(c)=>c.avc>=2?"p":null,"Déficit focal, queda/TCE, anticoagulado, sem causa evidente.","","—"],
  ["ECG",(c)=>c.tox>=2?"c":null,"Intoxicação (QRS, QT) e causa cardiogênica.","","—"]]});

// ---------- Glicemia alterada ----------
NQ("glic",{nome:"Glicemia alterada / DM descompensado",q:"ALTERAÇÃO GLICÊMICA",f:1,it:[
  AO("hgt","Glicemia capilar",[["< 54","GLICEMIA CAPILAR < 54 MG/DL"],["54–69","GLICEMIA CAPILAR 54–69 MG/DL"],["70–199","GLICEMIA CAPILAR 70–199 MG/DL"],["200–599","GLICEMIA CAPILAR 200–599 MG/DL"],["≥ 600","GLICEMIA CAPILAR ≥ 600 MG/DL"]]),
  AY("vom","Vômitos ou não tolera via oral?","VÔMITOS/INTOLERÂNCIA À VIA ORAL"),AY("dor","Dor abdominal?","DOR ABDOMINAL"),AY("resp","Respiração rápida e profunda?","TAQUIPNEIA/RESPIRAÇÃO DE KUSSMAUL"),
  AY("conf","Confusão ou sonolência?","CONFUSÃO/SONOLÊNCIA"),AY("pol","Muita sede, urina muito, perdeu peso?","POLIÚRIA, POLIDIPSIA E PERDA PONDERAL"),AY("inf","Febre ou infecção (urina, pele, pulmão)?","FOCO INFECCIOSO ___"),
  AY("ins","Usa insulina?","USO DE INSULINA","INSULINA","h"),AY("sulf","Usa glibenclamida/gliclazida/glimepirida?","USO DE SULFONILUREIA (___)","SULFONILUREIA","h"),
  AY("sglt","Usa dapagliflozina/empagliflozina (iSGLT2)?","USO DE ISGLT2 (___)","ISGLT2","h"),AY("omit","Parou a insulina/medicação?","SUSPENSÃO DA INSULINA/MEDICAÇÃO","OMISSÃO DE DOSES","h"),FEM(AY("ges","Gestante?","GESTANTE","GESTAÇÃO","h")),
  Object.assign(AO("cet","Cetonúria/cetonemia",[["negativa/traços","CETONÚRIA NEGATIVA/TRAÇOS"],["1+","CETONÚRIA 1+"],["≥ 2+","CETONÚRIA ≥ 2+ (OU BHB ≥ 3 MMOL/L)"]],"x"),{nt:1}),
  EXF("ph","Gasometria com pH < 7,3 ou bicarbonato < 18?","GASOMETRIA: PH ___ / HCO3 ___","GASOMETRIA SEM ACIDOSE"),EXF("des","Desidratação importante/hipotensão?","DESIDRATAÇÃO ___ (MUCOSAS SECAS, TEC > 3 S, HIPOTENSÃO)","HIDRATADO, PERFUSÃO PRESERVADA")]});
NR("glic",{reg:["ADA_CRISE","NEWS2","SI"],H:{hipo:["Hipoglicemia",0,1],cad:["Cetoacidose diabética",0,1],ehh:["Estado hiperglicêmico hiperosmolar",0,1],hip:["Hiperglicemia sem crise",0],inf:["Infecção precipitante",0,1]},
 dm(x,add,al){ const V=V0(x); const g=x.v.hgt;
   if(g==="< 54"||g==="54–69"||(V.hgt!=null&&V.hgt<70)){ al.push("Hipoglicemia: consciente → 15–20 g de glicose VO e repetir HGT em 15 min; inconsciente/sem VO → glicose 50% 30–50 mL EV ou glucagon 1 mg IM (ADA Standards 2025)."); }
   if(x.v.sulf==="s"&&(g==="< 54"||g==="54–69")) al.push("Hipoglicemia por sulfonilureia é prolongada/recorrente: observação ≥ 24 h com HGT seriado.");
   if(x.v.sglt==="s"&&(x.v.vom==="s"||x.v.dor==="s"||x.v.resp==="s")) al.push("iSGLT2 + vômitos/dor/taquipneia: CAD EUGLICÊMICA possível mesmo com glicemia < 250 — dosar cetonas e gasometria."); },
 w:{hgt:W("A glicemia define o caminho: < 70 trata já; ≥ 200 com cetose/acidose = CAD; ≥ 600 com hiperosmolaridade = EHH (consenso ADA/EASD 2024).",{"< 54":"Hipoglicemia nível 2: tratar imediatamente.","≥ 600":"Suspeita de EHH: osmolaridade, Na, função renal."},{"< 54":{hipo:6},"54–69":{hipo:5},"200–599":{hip:2,cad:1},"≥ 600":{ehh:3,hip:1}}),
  vom:Y("Vômitos impedem a VO e são típicos da CAD.","—","—",{cad:2}),dor:Y("Dor abdominal é comum na CAD (e pode ser a causa: pancreatite, apendicite).","—","—",{cad:2}),
  resp:Y("Kussmaul = acidose metabólica.","Gasometria.","—",{cad:3}),conf:Y("Alteração de consciência sugere EHH (osmolaridade > 320) ou CAD grave; na hipoglicemia é sinal de gravidade.","—","—",{ehh:2,cad:1,hipo:1}),
  pol:Y("Poliúria/polidipsia/perda de peso = hiperglicemia sustentada (abertura de DM1 na CAD).","—","—",{cad:1,ehh:1,hip:1}),
  inf:Y("Infecção é o principal desencadeante de CAD e EHH.","Procurar e tratar o foco.","—",{inf:4,cad:1,ehh:1}),
  ins:Y("Insulina: risco de hipoglicemia e de CAD na omissão.","—","—",{hipo:1,cad:1}),sulf:Y("Sulfonilureia causa hipoglicemia prolongada.","Observação prolongada.","—",{hipo:2}),
  sglt:Y("iSGLT2 causa CAD euglicêmica.","Cetonas mesmo com glicemia normal.","—",{cad:2}),omit:Y("Omissão de insulina é a 2ª causa de CAD.","—","—",{cad:2}),
  ges:Y("Gestante: CAD com glicemias mais baixas e risco fetal.","Obstetrícia.","—",{cad:1}),
  cet:W("Cetose (≥ 2+ ou BHB ≥ 3) é o critério K da CAD (ADA 2024).",{"≥ 2+":"Critério de cetose da CAD presente."},{"≥ 2+":{cad:4},"negativa/traços":{cad:-3,ehh:1}}),
  ph:Y("pH < 7,3 e/ou HCO₃ < 18 é o critério A da CAD.","Com cetose = CAD: regular para leito.","—",{cad:4}),des:Y("Desidratação grave é marca do EHH (déficit ~ 9 L).","Cristaloide 1 L na 1ª hora.","—",{ehh:2,cad:1})},
 ex:[["Glicemia, Na, K, ureia, creatinina, gasometria venosa, cetonas (BHB ou urina)",(c)=>c.cad>=2||c.ehh>=2?"p":null,"Critérios D-K-A e EHH; K⁺ antes da insulina (não iniciar insulina se K < 3,5).","","ADA/EASD 2024"],
  ["Osmolaridade calculada (2×Na + glicose/18)",(c)=>c.ehh>=2?"p":null,"EHH: osmolaridade efetiva > 300.","","ADA/EASD 2024"],
  ["EAS, hemograma, RX de tórax",(c)=>c.inf>=2||c.cad>=3?"c":null,"Procurar infecção precipitante.","","—"],
  ["ECG",(c)=>c.cad>=3||c.ehh>=3?"p":null,"Alterações do potássio e IAM silencioso como precipitante.","","—"]]});

// ---------- Intoxicação exógena ----------
NQ("intox",{nome:"Intoxicação / ingestão (adulto)",q:"INTOXICAÇÃO EXÓGENA",f:1,it:[
  AO("ag","Agente",[["medicamento","POR MEDICAMENTO (___)"],["álcool","POR ÁLCOOL"],["drogas ilícitas","POR DROGAS ILÍCITAS (___)"],["agrotóxico/raticida","POR AGROTÓXICO/RATICIDA (___)"],["cáustico/limpeza","POR PRODUTO DE LIMPEZA/CÁUSTICO (___)"],["fumaça/monóxido","POR INALAÇÃO DE FUMAÇA/MONÓXIDO DE CARBONO"],["desconhecido","POR AGENTE DESCONHECIDO"]]),
  AO("temp","Tempo desde a exposição",[["< 1 h","HÁ MENOS DE 1 HORA"],["1–6 h","HÁ 1 A 6 HORAS"],["> 6 h","HÁ MAIS DE 6 HORAS"]]),
  AY("int","Intencional (tentativa de suicídio)?","DE CARÁTER INTENCIONAL (TENTATIVA DE AUTOEXTERMÍNIO)",null,"c"),
  AY("conf","Sonolência ou confusão?","REBAIXAMENTO DO NÍVEL DE CONSCIÊNCIA"),AY("conv","Convulsão?","CRISE CONVULSIVA"),AY("sec","Salivação, suor, lacrimejamento, diarreia, chiado?","SIALORREIA, SUDORESE, BRONCORREIA E DIARREIA"),
  AY("mid","Agitação, pupilas dilatadas, calor, pele seca ou suada?","AGITAÇÃO, MIDRÍASE E HIPERTERMIA"),AY("dor","Dor torácica ou palpitação?","DOR TORÁCICA/PALPITAÇÕES"),AY("cau","Queimadura na boca, dor para engolir ou baba?","LESÕES ORAIS/ODINOFAGIA/SIALORREIA"),
  AY("vom","Vômitos ou dor abdominal?","VÔMITOS/DOR ABDOMINAL"),AY("par","Paracetamol envolvido?","INGESTÃO DE PARACETAMOL (DOSE ___)","PARACETAMOL","h"),
  EXF("pup","Pupilas puntiformes?","MIOSE PUNTIFORME","PUPILAS SEM MIOSE"),EXF("ecg","ECG com QRS > 100 ms ou QTc longo?","ECG: ___ (QRS ALARGADO / QTC PROLONGADO)","ECG SEM ALARGAMENTO DE QRS OU QT LONGO"),EXF("glic","Glicemia capilar alterada?","GLICEMIA CAPILAR ___ MG/DL","GLICEMIA CAPILAR ___ MG/DL (NORMAL)")]});
NR("intox",{reg:["NEWS2","SI"],H:{med:["Intoxicação medicamentosa",1],col:["Síndrome colinérgica (organofosforado/carbamato)",0,1],opi:["Síndrome opioide/sedativo-hipnótica",0,1],sim:["Síndrome simpatomimética/anticolinérgica",0,1],cau:["Ingestão de cáustico",0,1],co:["Monóxido de carbono / fumaça",0,1],tri:["Tricíclico / bloqueador de canal de sódio",0,1],par:["Paracetamol (hepatotoxicidade tardia)",0,1],alc:["Intoxicação alcoólica",0]},
 dm(x,add,al){ al.push("Ligar CIATox/SC 0800 643 5252 (24 h) ou Disque-Intoxicação 0800 722 6001 com agente, dose, horário e peso; notificação compulsória (SINAN).");
   if(x.v.int==="s") al.push("Tentativa de suicídio: não deixar sozinho, retirar meios, notificação imediata de violência autoprovocada e avaliação psiquiátrica antes da alta.");
   const V=V0(x); if(V.fr!=null&&V.fr<10) al.push("FR < 10: naloxona 0,4 mg EV (repetir até 2 mg) e suporte ventilatório."); },
 w:{ag:W("O agente define antídoto e risco: identificar caixa/frasco, quantidade e horário.",{"cáustico/limpeza":"NÃO induzir vômito nem dar carvão; jejum e endoscopia em 12–24 h se sintomático.","agrotóxico/raticida":"Organofosforado/carbamato: atropina; raticida 'chumbinho' = carbamato.","fumaça/monóxido":"O₂ a 100% em máscara não reinalante; SpO₂ é falsamente normal."},{"medicamento":{med:3},"álcool":{alc:3},"drogas ilícitas":{sim:2,opi:1},"agrotóxico/raticida":{col:4},"cáustico/limpeza":{cau:5},"fumaça/monóxido":{co:5},"desconhecido":{med:1}}),
  temp:W("Carvão ativado só faz sentido em até 1 h (e via aérea protegida); paracetamol: nível sérico após 4 h.",{"< 1 h":"Considerar carvão ativado 1 g/kg se agente adsorvível e via aérea protegida (AACT/EAPCCT)."},{}),
  int:Y("Intencional: maior dose, múltiplos agentes e risco de nova tentativa.","Procurar coingestão (paracetamol); psiquiatria.","—",{med:1,par:1}),
  conf:Y("Rebaixamento: proteger via aérea, HGT, naloxona se miose e bradipneia.","—","—",{opi:2,alc:1,tri:1}),
  conv:Y("Convulsão: tricíclico, tramadol, bupropiona, isoniazida (piridoxina), simpatomiméticos.","Benzodiazepínico.","—",{tri:2,sim:2}),
  sec:Y("SLUDGE + broncorreia + miose = colinérgico.","Atropina 1–2 mg EV dobrando a cada 5 min até secar a broncorreia.","—",{col:5}),
  mid:Y("Agitação + midríase + hipertermia = simpatomimético (pele suada) ou anticolinérgico (pele seca).","Benzodiazepínico; resfriar.","—",{sim:4}),
  dor:Y("Cocaína: dor torácica/IAM; tricíclico: arritmia.","ECG; evitar betabloqueador na cocaína.","—",{sim:2,tri:1}),
  cau:Y("Lesão oral/odinofagia/sialorreia = cáustico.","Jejum, endoscopia; não neutralizar.","—",{cau:4}),
  vom:Y("Vômitos precoces: ferro, teofilina, paracetamol, colinérgico.","—","—",{par:1,col:1}),
  par:Y("Paracetamol: assintomático nas primeiras 24 h e hepatotóxico depois.","Nível sérico 4 h após (nomograma); N-acetilcisteína se > 150 mg/kg ou nível tóxico.","—",{par:5}),
  pup:Y("Miose puntiforme: opioide ou colinérgico.","—","—",{opi:3,col:2}),
  ecg:Y("QRS > 100 ms = bloqueio de canal de sódio (tricíclico): bicarbonato de sódio 1–2 mEq/kg.","Bicarbonato.","—",{tri:5}),
  glic:Y("Hipoglicemia: insulina, sulfonilureia, álcool, betabloqueador.","—","—",{med:1,alc:1})},
 ex:[["ECG",()=>"p","QRS e QTc mudam a conduta em quase toda intoxicação.","","AHA 2023 (toxicologia)"],
  ["Glicemia capilar",()=>"p","Hipoglicemia é tratável e comum.","","—"],
  ["Paracetamolemia 4 h após (se disponível)",(c,v)=>v.int==="s"||c.par>=2?"p":null,"Coingestão silenciosa nas tentativas de suicídio.","","—"],
  ["Eletrólitos, gasometria, função renal e hepática",(c)=>c.med>=3||c.tri>=2||c.par>=2?"c":null,"Ânion gap, lesão renal/hepática.","","—"],
  ["β-hCG (mulher em idade fértil)",(c,v,x)=>x.sx!=="M"?"c":null,"Muda antídoto e destino.","","—"]]});

// ---------- Mordedura / picada / animal peçonhento ----------
NQ("mord",{nome:"Mordedura / picada / animal peçonhento",q:"ACIDENTE COM ANIMAL",f:1,it:[
  AO("ani","Animal",[["cão","POR CÃO"],["gato","POR GATO"],["morcego","POR MORCEGO"],["macaco/silvestre","POR MAMÍFERO SILVESTRE (___)"],["rato/roedor","POR ROEDOR"],["animal de produção","POR ANIMAL DE PRODUÇÃO (___)"],["cobra","POR SERPENTE"],["aranha","POR ARANHA"],["escorpião","POR ESCORPIÃO"],["abelha/vespa/inseto","POR ABELHA/VESPA/INSETO"]]),
  SE(AO("tip","Tipo de exposição",[["lambedura pele íntegra","LAMBEDURA EM PELE ÍNTEGRA"],["superficial","ARRANHADURA/MORDEDURA SUPERFICIAL"],["profunda/múltipla","MORDEDURA PROFUNDA E/OU MÚLTIPLA"],["mucosa/pele lesada","LAMBEDURA DE MUCOSA OU PELE LESADA"]]),v=>!["cobra","aranha","escorpião","abelha/vespa/inseto"].includes(v.ani)),
  AO("loc","Local",[["tronco/membros","EM TRONCO/MEMBROS"],["mãos/pés","EM MÃOS/PÉS/POLPAS DIGITAIS"],["cabeça/pescoço","EM CABEÇA/FACE/PESCOÇO"],["mucosa","EM MUCOSA"]]),
  SE(AY("obs","Cão/gato pode ser observado por 10 dias?","ANIMAL PASSÍVEL DE OBSERVAÇÃO POR 10 DIAS","ANIMAL NÃO OBSERVÁVEL (DESAPARECIDO/MORTO/DE RUA)","h"),v=>v.ani==="cão"||v.ani==="gato"),
  SE(AY("sus","Comportamento estranho, morreu ou sumiu?","ANIMAL COM SINAIS SUSPEITOS DE RAIVA/MORTO/DESAPARECIDO","SINAIS SUSPEITOS NO ANIMAL","h"),v=>v.ani==="cão"||v.ani==="gato"),
  AY("ana","Falta de ar, inchaço de lábios/língua ou desmaio?","SINAIS DE ANAFILAXIA (___)","DISPNEIA, ANGIOEDEMA OU SÍNCOPE"),
  AY("sis","Suor, vômitos, palpitação, visão turva/pálpebra caída ou urina escura?","MANIFESTAÇÕES SISTÊMICAS (___)","MANIFESTAÇÕES SISTÊMICAS"),
  AY("dor","Dor local intensa e irradiada?","DOR LOCAL INTENSA COM IRRADIAÇÃO"),AY("ede","Inchaço, roxo ou sangramento no local/gengiva?","EDEMA, EQUIMOSE E/OU SANGRAMENTO ___"),AY("nec","Bolha, mancha escura ou necrose no local?","LESÃO VIOLÁCEA/BOLHOSA/NECRÓTICA NO LOCAL"),
  AY("tet","Vacina antitetânica em dia (< 5 anos)?","VACINA ANTITETÂNICA HÁ MENOS DE 5 ANOS","VACINAÇÃO ANTITETÂNICA ATUALIZADA (STATUS ___)","h"),
  EXF("inf","Sinais de infecção (pus, celulite)?","SINAIS FLOGÍSTICOS/SECREÇÃO PURULENTA NA FERIDA","FERIDA SEM SINAIS DE INFECÇÃO"),EXF("tc","Tempo de coagulação > 10 min?","TEMPO DE COAGULAÇÃO ___ MIN (ALTERADO)","TEMPO DE COAGULAÇÃO NORMAL")]});
NR("mord",{reg:["RAIVA"],H:{rai:["Exposição de risco para raiva (profilaxia indicada)",0,1],bac:["Infecção da ferida (Pasteurella, estafilo, anaeróbios)",0],ofi:["Acidente ofídico (botrópico/crotálico/elapídico)",0,1],esc:["Escorpionismo",0,1],ara:["Araneísmo (Loxosceles/Phoneutria)",0,1],ana:["Anafilaxia",0,1],loc:["Reação local / ferimento simples",1]},
 dm(x,add,al){ const a=x.v.ani; if(a==="cobra"||a==="aranha"||a==="escorpião") al.push("Animal peçonhento: notificação compulsória; soro específico só em hospital de referência (Guia de Vigilância MS 2024). Não garrotear, não cortar, não sugar.");
   if(a==="escorpião"&&x.id!=null&&x.id<10) al.push("Criança < 10 anos com escorpião: maior risco de forma grave — observar 6–12 h; se vômitos, sudorese ou arritmia, soro antiescorpiônico.");
   if(x.v.ana==="s") al.push("Anafilaxia: adrenalina 0,5 mg IM (0,01 mg/kg em criança) na face anterolateral da coxa, repetir em 5–15 min (WAO 2020)."); },
 w:{ani:W("O animal define o risco: morcego e silvestres = sempre grave para raiva; cão/gato depende de observação; peçonhentos têm soro específico.",{"morcego":"Sempre grave: soro/imunoglobulina + 4 doses de vacina.","cobra":"Identificar gênero: dor/edema (botrópico), ptose/urina escura (crotálico), ptose sem dor (elapídico).","rato/roedor":"Roedores urbanos: risco de raiva desprezível — não indicar profilaxia."},{"cão":{rai:1,bac:1},"gato":{rai:1,bac:2},"morcego":{rai:6},"macaco/silvestre":{rai:6},"animal de produção":{rai:2},"cobra":{ofi:5},"aranha":{ara:4},"escorpião":{esc:5},"abelha/vespa/inseto":{loc:2,ana:1},"rato/roedor":{bac:1}}),
  tip:W("Lambedura em pele íntegra não é exposição; mordedura profunda/múltipla ou mucosa = grave (MS).",{"lambedura pele íntegra":"Não é exposição: lavar, sem profilaxia.","profunda/múltipla":"Acidente GRAVE.","mucosa/pele lesada":"Acidente GRAVE."},{"lambedura pele íntegra":{rai:-3,loc:2},"profunda/múltipla":{rai:2,bac:2},"mucosa/pele lesada":{rai:2}}),
  loc:W("Cabeça, pescoço, mãos, pés e mucosas = acidente grave (inervação rica, incubação curta).",{"cabeça/pescoço":"GRAVE.","mãos/pés":"GRAVE.","mucosa":"GRAVE."},{"cabeça/pescoço":{rai:2},"mãos/pés":{rai:2,bac:1},"mucosa":{rai:2}}),
  obs:Y("Cão/gato observável e sadio: observar 10 dias; se continuar sadio, descarta raiva e não se faz profilaxia (MS NT 8/2022).","Observar 10 dias; orientar retorno se o animal adoecer/morrer.","Não observável: profilaxia conforme gravidade.",{rai:-3},{rai:3}),
  sus:Y("Animal suspeito, morto ou desaparecido: iniciar profilaxia imediatamente.","Profilaxia já.","—",{rai:5}),
  ana:Y("Anafilaxia após picada.","Adrenalina IM.","—",{ana:6}),
  sis:Y("Manifestações sistêmicas definem acidente moderado/grave e indicam soro.","Hospital de referência.","—",{ofi:2,esc:2,ara:2}),
  dor:Y("Dor intensa irradiada é típica de escorpião e Phoneutria (armadeira).","Analgesia/bloqueio local com lidocaína.","—",{esc:3,ara:2}),
  ede:Y("Edema/equimose/sangramento = botrópico (jararaca).","TC e soro antibotrópico.","—",{ofi:4}),
  nec:Y("Lesão violácea/bolhosa evoluindo para necrose = Loxosceles (aranha-marrom).","Observar 72 h; soro em casos selecionados.","—",{ara:4}),
  tet:Y("Ferimento por animal é potencialmente tetanogênico.","Sem reforço.","Vacina dT (e soro/IGHAT se esquema incompleto e ferimento de alto risco).",{},{}),
  inf:Y("Infecção da mordedura: amoxicilina-clavulanato é a escolha.","Amoxicilina-clavulanato 875/125 mg 12/12 h.","—",{bac:5}),
  tc:Y("TC > 10 min = coagulopatia por veneno (botrópico/crotálico).","Soro antiofídico.","—",{ofi:4})},
 ex:[["Tempo de coagulação (TC)",(c)=>c.ofi>=3?"p":null,"Classifica o acidente ofídico e guia o soro.","","MS — Guia de Vigilância 2024"],
  ["CPK, creatinina, EAS",(c,v)=>c.ofi>=3||v.ani==="aranha"?"c":null,"Rabdomiólise/hemólise (crotálico, Loxosceles).","","—"],
  ["ECG",(c)=>c.esc>=3?"c":null,"Escorpionismo moderado/grave: arritmia e miocardite.","","—"]]});

// ---------- Dor escrotal ----------
NQ("escroto",{nome:"Dor escrotal / testicular",q:"DOR ESCROTAL",f:1,it:[
  AO("lad","Lado",LADO),AO("ini","Início",[["súbito","DE INÍCIO SÚBITO (INCLUSIVE AO ACORDAR)"],["gradual","DE INÍCIO GRADUAL EM DIAS"]]),AO("dur","Há quanto tempo",DUR_H),
  AY("vom","Náuseas ou vômitos?","NÁUSEAS/VÔMITOS"),AY("feb","Febre?","FEBRE"),AY("dis","Ardor para urinar ou secreção uretral?","DISÚRIA/SECREÇÃO URETRAL"),AY("tra","Trauma?","TRAUMA ESCROTAL"),
  AY("her","Volume na virilha que não volta?","ABAULAMENTO INGUINAL IRREDUTÍVEL"),AY("prev","Episódios curtos iguais antes?","EPISÓDIOS PRÉVIOS AUTOLIMITADOS","EPISÓDIOS PRÉVIOS","h"),AY("dm","Diabetes/imunossupressão?","___ (DM / IMUNOSSUPRESSÃO)","DM OU IMUNOSSUPRESSÃO","h"),
  EXF("ede","Testículo/escroto edemaciado?","EDEMA TESTICULAR ___","SEM EDEMA TESTICULAR"),EXF("dur2","Testículo endurecido?","TESTÍCULO ENDURECIDO","TESTÍCULO DE CONSISTÊNCIA NORMAL"),EXF("alt","Testículo elevado/horizontalizado?","TESTÍCULO ELEVADO/HORIZONTALIZADO","TESTÍCULOS TÓPICOS, EIXO VERTICAL"),
  EXF("cre","Reflexo cremastérico ausente?","REFLEXO CREMASTÉRICO AUSENTE ___","REFLEXO CREMASTÉRICO PRESENTE"),EXF("azul","Ponto azul no polo superior?","SINAL DO PONTO AZUL EM POLO SUPERIOR","SEM SINAL DO PONTO AZUL"),EXF("nec","Crepitação, necrose ou eritema perineal extenso?","CREPITAÇÃO/NECROSE/ERITEMA PERINEAL","SEM SINAIS DE GANGRENA PERINEAL")]});
NR("escroto",{reg:["TWIST","NEWS2","SI"],H:{tor:["Torção testicular",0,1],epi:["Orquiepididimite",1],apx:["Torção de apêndice testicular",0],her:["Hérnia inguinal encarcerada",0,1],tra:["Trauma / ruptura testicular",0,1],fou:["Gangrena de Fournier",0,1],ref:["Dor referida (ureterolitíase)",0]},
 dm(x,add){ if(x.id!=null){ if(x.id<25) add("tor",1,"idade < 25 (pico de torção)"); if(x.id>=35) add("epi",1,"idade ≥ 35"); } },
 w:{lad:W("Lateralidade para o exame e a USG.",{},{}),
  ini:W("Início súbito (acordar com dor) = torção; gradual em dias = epididimite.",{"súbito":"Torção até prova em contrário: viabilidade cai após 6 h."},{"súbito":{tor:3,apx:1},"gradual":{epi:3,tor:-1}}),
  dur:W("Salvamento testicular > 90% se destorção em < 6 h; cai muito após 12–24 h.",{"< 1 h":"Janela ideal.","6 h":"Limite da janela de ouro.","dias":"Torção tardia: testículo provavelmente inviável, mas operar mesmo assim."},{}),
  vom:Y("Náuseas/vômitos = 1 ponto no TWIST e um dos achados mais preditivos de torção.","—","—",{tor:2}),
  feb:Y("Febre favorece epididimite/orquite (ou Fournier).","—","—",{epi:2,fou:1}),dis:Y("Disúria/secreção = epididimite (IST em < 35 anos, E. coli em > 35).","Ceftriaxona 500 mg IM + doxiciclina 100 mg 12/12 h 10 dias se IST provável (CDC 2021).","—",{epi:3}),
  tra:Y("Trauma: hematocele/ruptura — mas trauma também precipita torção.","USG com Doppler.","—",{tra:4}),her:Y("Abaulamento inguinal irredutível = hérnia encarcerada.","Cirurgia.","—",{her:5}),
  prev:Y("Episódios prévios autolimitados sugerem torção intermitente.","Encaminhar à urologia mesmo assintomático.","—",{tor:2}),dm:Y("DM/imunossupressão: risco de Fournier.","—","—",{fou:2}),
  ede:Y("Edema testicular = 2 pontos no TWIST.","—","—",{tor:2,epi:1}),dur2:Y("Testículo endurecido = 2 pontos no TWIST.","—","—",{tor:3}),
  alt:Y("Testículo elevado/horizontal = 1 ponto no TWIST.","—","—",{tor:3}),cre:Y("Cremastérico ausente = 1 ponto no TWIST.","—","Cremastérico presente reduz (mas não exclui) torção.",{tor:2},{tor:-1,epi:1}),
  azul:Y("Ponto azul = torção do apêndice testicular (autolimitada).","Analgesia, repouso.","—",{apx:5}),nec:Y("Crepitação/necrose perineal = Fournier: emergência cirúrgica.","Antibiótico amplo + desbridamento.","—",{fou:6})},
 ex:[["USG escrotal com Doppler",(c,v,x,rg)=>{ const t=rg&&rg.TWIST; if(t&&t.pts!=null&&t.pts>=5) return null; return c.tor>=2||c.epi>=2||c.tra>=2?"p":null; },"TWIST intermediário (3–4) ou dúvida diagnóstica.","TWIST ≥ 5: não atrasar a cirurgia pela USG.","Barbosa 2013; AUA"],
  ["EAS, urocultura; PCR para clamídia/gonococo",(c)=>c.epi>=2?"p":null,"Epididimite: orientar antibiótico.","","CDC 2021"]]});

// ---------- Sangramento vaginal / dor pélvica ----------
NQ("gine",{nome:"Sangramento vaginal / dor pélvica",q:"QUEIXA GINECOLÓGICA",f:1,it:[
  AO("qx","Queixa",[["sangramento vaginal","SANGRAMENTO VAGINAL"],["dor pélvica","DOR PÉLVICA"],["corrimento","CORRIMENTO VAGINAL"]]),AO("dur","Há quanto tempo",DUR_D),
  AY("atr","Atraso menstrual ou teste de gravidez positivo?","ATRASO MENSTRUAL (DUM ___)/TESTE DE GRAVIDEZ POSITIVO","ATRASO MENSTRUAL","h"),
  SE(AO("ig","Idade gestacional",[["< 12 sem","IG < 12 SEMANAS"],["12–20 sem","IG 12–20 SEMANAS"],["> 20 sem","IG > 20 SEMANAS"]]),v=>v.atr==="s"),
  Object.assign(AO("vol","Volume do sangramento",[["spotting","EM PEQUENA QUANTIDADE (SPOTTING)"],["como menstruação","EM VOLUME SEMELHANTE AO MENSTRUAL"],["intenso","INTENSO (> 1 ABSORVENTE/HORA OU COÁGULOS)"]]),{nr:1}),
  AY("sinc","Tontura ou desmaio?","TONTURA/SÍNCOPE"),AY("dor","Dor pélvica súbita, intensa, de um lado?","DOR PÉLVICA SÚBITA E INTENSA ___"),AY("omb","Dor no ombro?","DOR REFERIDA EM OMBRO"),
  AY("feb","Febre ou corrimento purulento?","FEBRE/CORRIMENTO PURULENTO"),AY("ect","Ectópica prévia, cirurgia de trompa, DIU ou laqueadura?","FATOR DE RISCO PARA ECTÓPICA (___)","ECTÓPICA PRÉVIA, CIRURGIA TUBÁRIA, DIU OU LAQUEADURA","h"),
  SE(AY("pe","Cefaleia, visão turva ou dor epigástrica?","CEFALEIA/ESCOTOMAS/EPIGASTRALGIA"),v=>v.ig==="> 20 sem"),AY("men","Pós-menopausa?","PÓS-MENOPAUSA","MENOPAUSA","h"),
  EXF("per","Irritação peritoneal?","DEFESA E DESCOMPRESSÃO BRUSCA DOLOROSA","SEM IRRITAÇÃO PERITONEAL"),EXF("mob","Dor à mobilização do colo?","DOR À MOBILIZAÇÃO DO COLO UTERINO","SEM DOR À MOBILIZAÇÃO DO COLO"),EXF("col","Colo aberto/restos ovulares?","COLO ___ (PÉRVIO / RESTOS OVULARES)","COLO IMPÉRVIO")]});
NR("gine",{reg:["NEWS2","SI"],H:{ect:["Gravidez ectópica",0,1,"F"],abo:["Abortamento (ameaça/em curso/incompleto)",0,0,"F"],ova:["Torção anexial / cisto roto",0,1,"F"],dip:["Doença inflamatória pélvica",0,0,"F"],sua:["Sangramento uterino anormal",1,0,"F"],pla:["Descolamento de placenta / placenta prévia",0,1,"F"],neo:["Neoplasia ginecológica",0,1,"F"],pe:["Pré-eclâmpsia",0,1,"F"]},
 dm(x,add,al){ const V=V0(x); const inst=(V.pas!=null&&V.pas<90)||(V.fc!=null&&V.fc>=110);
   if(x.v.atr==="s"&&(inst||x.v.sinc==="s"||x.v.per==="s")) al.push("Atraso menstrual + instabilidade/síncope/peritonite = ectópica rota até prova em contrário: 2 acessos, cristaloide, tipagem, POCUS (líquido livre) e cirurgia de urgência (ACOG 2018).");
   if(x.v.ig==="> 20 sem"&&V.pas!=null&&V.pas>=140) al.push("Gestante > 20 sem com PAS ≥ 140: pré-eclâmpsia — proteinúria, sulfato de magnésio se grave (FEBRASGO).");
   if(x.v.atr==="s") al.push("Tipagem Rh: imunoglobulina anti-D se Rh negativo com sangramento."); },
 w:{qx:W("Organiza o raciocínio, mas em idade fértil TODA queixa pélvica começa pelo β-hCG.",{},{"sangramento vaginal":{sua:1,abo:1},"dor pélvica":{ova:1,dip:1,ect:1},"corrimento":{dip:1}}),
  dur:W("Duração e cronologia com a DUM.",{},{}),
  atr:Y("Gravidez muda tudo: sangramento + dor no 1º trimestre = ectópica até prova em contrário (2% das gestações, principal causa de morte materna no 1º tri).","β-hCG e USG.","Ainda assim, β-hCG se idade fértil.",{ect:3,abo:3,sua:-2},{ect:-2,abo:-3}),
  ig:W("A IG define o diferencial: < 20 sem = abortamento/ectópica; > 20 sem = placenta/descolamento (não fazer toque antes da USG).",{"> 20 sem":"NÃO fazer toque vaginal antes de excluir placenta prévia."},{"< 12 sem":{ect:2,abo:2},"12–20 sem":{abo:2},"> 20 sem":{pla:4,pe:1,ect:-4}}),
  vol:W("Volume e instabilidade definem urgência.",{"intenso":"Sangramento intenso: acesso, hemograma, tipagem."},{"intenso":{abo:1,pla:1,sua:1}}),
  sinc:Y("Síncope sugere hemoperitônio/hipovolemia.","—","—",{ect:3,ova:1}),dor:Y("Dor súbita unilateral: ectópica, torção anexial ou cisto roto.","USG com Doppler.","—",{ect:2,ova:3}),
  omb:Y("Dor no ombro = irritação diafragmática por hemoperitônio.","POCUS (FAST).","—",{ect:3}),feb:Y("Febre/corrimento purulento = DIP/endometrite/aborto infectado.","Ceftriaxona 500 mg IM + doxiciclina 14 dias + metronidazol (CDC 2021).","—",{dip:4}),
  ect:Y("Fatores de risco para ectópica.","—","—",{ect:2}),pe:Y("Sintomas de iminência de eclâmpsia.","Sulfato de magnésio.","—",{pe:5}),
  men:Y("Sangramento pós-menopausa = neoplasia de endométrio até prova em contrário.","USG transvaginal e encaminhamento.","—",{neo:5,sua:-1}),
  per:Y("Irritação peritoneal: hemoperitônio (ectópica rota, cisto roto) ou DIP grave.","Cirurgia/ginecologia.","—",{ect:3,ova:2,dip:1}),
  mob:Y("Dor à mobilização do colo = DIP (critério mínimo CDC) ou ectópica.","—","—",{dip:3,ect:1}),
  col:Y("Colo aberto/restos = abortamento inevitável/incompleto.","Esvaziamento uterino (AMIU/curetagem).","—",{abo:5,ect:-2})},
 ex:[["β-hCG (urinário ou sérico)",(c,v,x)=>v.men==="s"?null:"p","Obrigatório em toda mulher em idade fértil com dor ou sangramento.","","ACOG 2018"],
  ["Hemograma, tipagem sanguínea e fator Rh",(c)=>c.ect>=2||c.abo>=2||c.pla>=2?"p":null,"Gravidade e imunoglobulina anti-D.","","—"],
  ["USG transvaginal / POCUS (FAST)",(c)=>c.ect>=2||c.ova>=2||c.pla>=2||c.abo>=2?"p":null,"Localizar a gestação e líquido livre.","","ACOG 2018"],
  ["EAS",(c)=>c.dip>=1?"c":null,"Diferencial com ITU.","","—"]]});

// ---------- Saúde mental: agitação / risco de suicídio ----------
NQ("psiq",{nome:"Crise psiquiátrica / risco de suicídio",q:"QUEIXA PSIQUIÁTRICA",f:1,it:[
  AO("qx","Queixa",[["ideação suicida/autolesão","IDEAÇÃO SUICIDA/AUTOLESÃO"],["agitação/agressividade","AGITAÇÃO PSICOMOTORA/AGRESSIVIDADE"],["ansiedade/pânico","CRISE DE ANSIEDADE/PÂNICO"],["psicose","DELÍRIOS E/OU ALUCINAÇÕES"]]),
  AY("asq1","Nas últimas semanas, desejou estar morto?","DESEJO DE ESTAR MORTO NAS ÚLTIMAS SEMANAS"),AY("asq2","Sentiu que você ou sua família estariam melhor se você morresse?","SENTIMENTO DE QUE A FAMÍLIA ESTARIA MELHOR SEM ELE(A)"),
  AY("asq3","Na última semana, pensou em se matar?","PENSAMENTOS DE SUICÍDIO NA ÚLTIMA SEMANA"),AY("asq4","Já tentou se matar?","TENTATIVA DE SUICÍDIO PRÉVIA (___)","TENTATIVA PRÉVIA","h"),
  SE(AY("asq5","Está pensando em se matar AGORA?","IDEAÇÃO SUICIDA ATUAL"),v=>["asq1","asq2","asq3","asq4"].some(k=>v[k]==="s")),
  AY("pla","Tem plano ou acesso a meios (arma, remédios, veneno)?","PLANO/ACESSO A MEIOS (___)","PLANO OU ACESSO A MEIOS","h"),AY("org","Febre, confusão, déficit, TCE ou primeiro episódio após 40 anos?","SINAIS DE ORGANICIDADE (___)","FEBRE, CONFUSÃO, DÉFICIT OU TCE"),
  AY("sub","Álcool ou drogas?","USO DE ___ (ÁLCOOL/DROGAS)","ÁLCOOL OU DROGAS","h"),AY("vio","Ameaça ou risco de agredir alguém?","RISCO DE HETEROAGRESSIVIDADE"),AY("trt","Tratamento psiquiátrico/medicação em uso?","EM TRATAMENTO PSIQUIÁTRICO (___)","TRATAMENTO PSIQUIÁTRICO","h"),
  EXF("glic","Glicemia capilar alterada?","GLICEMIA CAPILAR ___ MG/DL","GLICEMIA CAPILAR ___ MG/DL (NORMAL)"),EXF("ori","Desorientado ou com flutuação da atenção?","DESORIENTADO/DESATENTO","ORIENTADO, ATENÇÃO PRESERVADA")]});
NR("psiq",{reg:["ASQ","NEWS2","SI"],H:{sui:["Risco de suicídio",0,1],org:["Causa orgânica (delirium, intoxicação, hipoglicemia, encefalite)",0,1],sub:["Intoxicação / abstinência de substância",0],psi:["Transtorno psicótico agudo",0],ans:["Crise de ansiedade / pânico",1],agi:["Agitação com risco de heteroagressão",0,1]},
 dm(x,add,al){ if(x.v.asq5==="s") al.push("Ideação suicida ATUAL = risco iminente: não deixar sozinho, retirar objetos/meios, avaliação psiquiátrica de urgência (CAPS/regulação); notificação compulsória de violência autoprovocada. CVV 188.");
   if(x.v.qx==="agitação/agressividade"||x.v.vio==="s") al.push("Agitação: abordagem verbal primeiro; se necessário, haloperidol 5 mg IM ± prometazina 50 mg IM (ou midazolam 5–15 mg IM); contenção só como último recurso, com monitorização (ABP 2020)."); },
 w:{qx:W("Define o roteiro; em todos, excluir causa orgânica antes de rotular como psiquiátrico.",{"psicose":"Primeiro surto: glicemia, Na, Ca, TSH, toxicológico, TC se > 40 anos ou achado neurológico."},{"ideação suicida/autolesão":{sui:3},"agitação/agressividade":{agi:3,org:1,sub:1},"ansiedade/pânico":{ans:3},"psicose":{psi:3,org:1}}),
  asq1:Y("ASQ: qualquer 'sim' nas 4 perguntas = triagem positiva (sensibilidade 97%).","Fazer a pergunta 5 (ideação atual).","—",{sui:2}),
  asq2:Y("ASQ item 2.","—","—",{sui:2}),asq3:Y("ASQ item 3: pensamento suicida recente.","—","—",{sui:3}),asq4:Y("Tentativa prévia é o maior preditor de suicídio.","—","—",{sui:3}),
  asq5:Y("Ideação atual = risco agudo/iminente.","Avaliação psiquiátrica STAT; não liberar.","Triagem positiva sem risco agudo: avaliação de segurança antes da alta.",{sui:5}),
  pla:Y("Plano e acesso a meios elevam o risco.","Restringir meios com a família.","—",{sui:3}),
  org:Y("Organicidade: delirium, encefalite, intoxicação.","Investigar antes de psiquiatria.","—",{org:5,psi:-1}),
  sub:Y("Substâncias causam agitação/psicose e aumentam risco de suicídio.","—","—",{sub:4,sui:1}),vio:Y("Risco de heteroagressão.","Segurança da equipe; contenção química se necessário.","—",{agi:4}),
  trt:Y("Tratamento prévio orienta o diagnóstico e a adesão.","—","—",{psi:1}),
  glic:Y("Hipoglicemia mimetiza agitação/psicose.","Corrigir.","—",{org:4}),ori:Y("Desorientação/desatenção = delirium (orgânico), não psiquiátrico primário.","Investigar causa orgânica.","—",{org:5,psi:-2,ans:-2})},
 ex:[["Glicemia capilar",()=>"p","Excluir hipoglicemia em toda alteração de comportamento.","","—"],
  ["Hemograma, Na, Ca, função renal/hepática, TSH, β-hCG",(c)=>c.org>=2||c.psi>=3?"c":null,"Primeiro episódio psicótico ou suspeita orgânica.","","APA 2020"],
  ["TC de crânio",(c)=>c.org>=4?"c":null,"Primeiro surto > 40 anos, achado neurológico, TCE.","","—"],
  ["ECG",(c)=>c.agi>=3||c.sub>=3?"c":null,"QTc antes/depois de antipsicótico; simpatomiméticos.","","—"]]});

// ---------- Dor articular ----------
NQ("art",{nome:"Dor articular (sem trauma)",q:"ARTRALGIA",f:1,it:[
  AO("loc","Articulação",[["joelho","EM JOELHO ___"],["tornozelo/hálux","EM TORNOZELO/HÁLUX ___"],["ombro","EM OMBRO ___"],["punho/mão","EM PUNHO/MÃO ___"],["quadril","EM QUADRIL ___"],["várias","EM MÚLTIPLAS ARTICULAÇÕES"]]),
  AO("dur","Há quanto tempo",DUR_D),AY("feb","Febre?","FEBRE"),AY("qte","Articulação quente, vermelha e inchada?","ARTICULAÇÃO QUENTE, HIPEREMIADA E EDEMACIADA"),
  AY("mov","Dor a qualquer movimento, não consegue apoiar?","DOR À MOBILIZAÇÃO PASSIVA E INCAPACIDADE DE CARGA"),AY("prev","Crises iguais antes (que melhoraram sozinhas)?","CRISES SEMELHANTES PRÉVIAS AUTOLIMITADAS","CRISES PRÉVIAS","h"),
  AY("imu","DM, imunossupressão, prótese articular ou drogas injetáveis?","___ (DM / IMUNOSSUPRESSÃO / PRÓTESE / DROGAS IV)","DM, IMUNOSSUPRESSÃO, PRÓTESE OU DROGAS IV","h"),
  AY("ist","Corrimento/uretrite ou diarreia nas últimas 4 semanas?","URETRITE/DIARREIA NAS ÚLTIMAS SEMANAS","URETRITE OU DIARREIA RECENTES","h"),AY("vir","Febre alta com manchas na pele recente?","FEBRE ALTA E EXANTEMA RECENTES","FEBRE E EXANTEMA RECENTES","h"),
  AY("diu","Diurético, álcool ou carne/frutos do mar em excesso?","USO DE DIURÉTICO/ÁLCOOL","DIURÉTICO/ÁLCOOL","h"),
  EXF("der","Derrame articular?","DERRAME ARTICULAR ___","SEM DERRAME ARTICULAR"),EXF("pus","Pústulas/lesões de pele?","LESÕES PUSTULOSAS ___","SEM LESÕES CUTÂNEAS")]});
NR("art",{reg:["NEWS2"],H:{sep:["Artrite séptica",0,1],gota:["Gota / pseudogota",1],rea:["Artrite reativa / gonocócica",0],chi:["Chikungunya / artrite viral",0],oa:["Osteoartrite agudizada",1],bur:["Bursite / tendinite periarticular",0],ar:["Artrite inflamatória crônica (AR)",0]},
 dm(x,add,al){ if(x.v.qte==="s"&&(x.v.feb==="s"||x.v.imu==="s")) al.push("Monoartrite quente com febre/imunossupressão = artrite séptica até prova em contrário: artrocentese ANTES do antibiótico e regulação para ortopedia (BSR/BOA 2006; EULAR).");
   if(x.id!=null&&x.id>=50) add("oa",1,"idade ≥ 50"); },
 w:{loc:W("Local orienta: hálux = gota; joelho = séptica/gota/OA; várias = viral/reativa/AR.",{"tornozelo/hálux":"Podagra: gota típica.","várias":"Poliartrite: chikungunya, reativa, AR."},{"tornozelo/hálux":{gota:3},"joelho":{sep:1,gota:1,oa:1},"ombro":{bur:2},"várias":{chi:2,ar:2,rea:1,sep:-1}}),
  dur:W("< 6 semanas = aguda; > 6 semanas = crônica (AR/OA).",{"> 14 d":"Persistência: inflamatória crônica."},{"> 14 d":{ar:2,oa:1}}),
  feb:Y("Febre com monoartrite: séptica (mas 40% das sépticas são afebris).","—","Ausência de febre não exclui artrite séptica.",{sep:3,chi:1}),
  qte:Y("Articulação quente/vermelha/inchada = artrite (vs. artralgia).","—","—",{sep:2,gota:2}),
  mov:Y("Dor à mobilização passiva em todo o arco = intra-articular (séptica/cristal); dor só em um movimento = periarticular.","—","Favorece periarticular.",{sep:2,gota:1},{bur:2}),
  prev:Y("Crises prévias autolimitadas = gota.","—","—",{gota:3}),imu:Y("Imunossupressão/prótese/drogas IV = risco de séptica.","—","—",{sep:3}),
  ist:Y("Uretrite/diarreia recente = reativa ou gonocócica.","—","—",{rea:4}),vir:Y("Febre alta + exantema + poliartralgia = chikungunya.","Notificar; analgesia; evitar AINE até excluir dengue.","—",{chi:4}),
  diu:Y("Diurético/álcool precipitam gota.","—","—",{gota:2}),der:Y("Derrame articular: indicação de artrocentese se monoartrite.","Punção.","—",{sep:1,gota:1}),
  pus:Y("Pústulas + artrite + tenossinovite = gonocócica disseminada.","Ceftriaxona 1 g/dia.","—",{rea:3})},
 ex:[["Artrocentese (celularidade, Gram, cultura, cristais)",(c)=>c.sep>=2||c.gota>=3?"p":null,"Único exame que diferencia séptica de gota (podem coexistir).","","EULAR; BSR 2006"],
  ["Hemograma, PCR/VHS, hemocultura",(c)=>c.sep>=2?"p":null,"Suspeita de séptica.","","—"],
  ["RX da articulação",()=>"c","Base, condrocalcinose, osteomielite.","","—"],
  ["Ácido úrico",(c)=>c.gota>=2?"c":null,"Pode estar NORMAL na crise: não exclui gota.","","ACR 2020"]]});

// ---------- Perna dolorosa / edemaciada ----------
NQ("perna",{nome:"Dor / inchaço em perna (TVP)",q:"DOR E EDEMA EM MEMBRO INFERIOR",f:1,it:[
  AO("lad","Lado",LADO),AO("dur","Há quanto tempo",DUR_D),
  AY("fri","Pé frio, pálido, formigando ou sem força (súbito)?","PÉ FRIO, PÁLIDO, COM PARESTESIA/PARESIA SÚBITA"),AY("disp","Falta de ar ou dor torácica?","DISPNEIA/DOR TORÁCICA"),
  AY("feb","Febre?","FEBRE"),AY("eri","Vermelhidão quente com borda?","ERITEMA QUENTE COM BORDAS DEFINIDAS"),AY("por","Micose entre os dedos ou ferida?","PORTA DE ENTRADA (___)","PORTA DE ENTRADA"),
  AY("can","Câncer ativo?","NEOPLASIA ATIVA","NEOPLASIA","h"),AY("imo","Gesso, paralisia ou imobilização da perna?","IMOBILIZAÇÃO/PARALISIA DE MMII","IMOBILIZAÇÃO","h"),AY("aca","Acamado > 3 dias ou cirurgia < 12 semanas?","RESTRIÇÃO AO LEITO/CIRURGIA RECENTE","ACAMAMENTO OU CIRURGIA RECENTE","h"),
  AY("prev","TVP prévia?","TVP PRÉVIA","TVP PRÉVIA","h"),FEM(AY("est","Anticoncepcional, gestação ou puerpério?","USO DE ESTROGÊNIO/GESTAÇÃO","ESTROGÊNIO/GESTAÇÃO","h")),
  EXF("ede","Perna inteira inchada?","EDEMA DE TODO O MEMBRO","SEM EDEMA DE TODO O MEMBRO"),EXF("pan","Panturrilha > 3 cm maior que a outra?","PANTURRILHA ___ CM MAIOR QUE A CONTRALATERAL","PANTURRILHAS SIMÉTRICAS"),
  EXF("cac","Edema com cacifo só na perna afetada?","EDEMA COM CACIFO RESTRITO AO MEMBRO AFETADO","SEM CACIFO ASSIMÉTRICO"),EXF("tra","Dor no trajeto venoso profundo?","DOR À PALPAÇÃO DO TRAJETO VENOSO PROFUNDO","SEM DOR NO TRAJETO VENOSO"),
  EXF("col","Veias superficiais colaterais (não varicosas)?","CIRCULAÇÃO COLATERAL SUPERFICIAL","SEM CIRCULAÇÃO COLATERAL"),EXF("alt","Outro diagnóstico tão ou mais provável que TVP?","DIAGNÓSTICO ALTERNATIVO PROVÁVEL (___)","SEM DIAGNÓSTICO ALTERNATIVO MAIS PROVÁVEL"),
  EXF("pul","Pulsos distais ausentes?","PULSOS DISTAIS AUSENTES ___","PULSOS DISTAIS PRESENTES E SIMÉTRICOS")]});
NR("perna",{reg:["WELLS_TVP","NEWS2","SI"],H:{tvp:["Trombose venosa profunda",0,1],cel:["Celulite / erisipela",0],isq:["Isquemia arterial aguda",0,1],bak:["Cisto de Baker roto / lesão muscular",0],tep:["TEP associado",0,1],edm:["Edema sistêmico (IC, renal, hepático) / insuficiência venosa",0]},
 dm(x,add,al){ if(x.v.fri==="s"||x.v.pul==="s") al.push("Pé frio/pálido sem pulso = isquemia arterial aguda (6 P): heparina 80 UI/kg EV (máx 5.000 UI) e cirurgia vascular imediata.");
   if(x.v.disp==="s") al.push("Dispneia/dor torácica com suspeita de TVP: avaliar TEP (Wells TEP/PERC) e regular."); },
 w:{lad:W("Unilateral sugere TVP/celulite; bilateral sugere causa sistêmica.",{"bilateral":"Bilateral: IC, renal, hepático, medicação (anlodipino)."},{"bilateral":{edm:3,tvp:-1}}),dur:W("Tempo.",{},{}),
  fri:Y("Isquemia arterial aguda: emergência vascular (janela 6 h).","Heparina e vascular.","—",{isq:6}),disp:Y("TEP associado.","Wells TEP.","—",{tep:5}),
  feb:Y("Febre favorece celulite (TVP pode ter febrícula).","—","—",{cel:3}),eri:Y("Eritema quente com borda = erisipela/celulite.","Cefalexina 500 mg 6/6 h (ou amoxicilina para erisipela).","—",{cel:4}),por:Y("Porta de entrada (tinea pedis, ferida).","Tratar a micose.","—",{cel:2}),
  can:Y("Câncer ativo = +1 no Wells.","—","—",{tvp:1}),imo:Y("Paralisia/imobilização = +1 no Wells.","—","—",{tvp:1}),aca:Y("Acamado/cirurgia = +1 no Wells.","—","—",{tvp:1}),prev:Y("TVP prévia = +1 no Wells.","—","—",{tvp:1}),est:Y("Estrogênio/gestação aumentam risco trombótico.","—","—",{tvp:1}),
  ede:Y("Perna inteira inchada = +1 no Wells.","—","—",{tvp:1}),pan:Y("Panturrilha > 3 cm = +1 no Wells.","—","—",{tvp:2}),cac:Y("Cacifo restrito ao membro = +1 no Wells.","—","—",{tvp:1}),
  tra:Y("Dor no trajeto venoso = +1 no Wells.","—","—",{tvp:1}),col:Y("Colaterais superficiais = +1 no Wells.","—","—",{tvp:1}),alt:Y("Diagnóstico alternativo tão provável = −2 no Wells.","—","—",{tvp:-2,cel:1,bak:1}),
  pul:Y("Pulsos ausentes = isquemia arterial.","Vascular.","—",{isq:5})},
 ex:[["D-dímero",(c,v,x,rg)=>{ const w=rg&&rg.WELLS_TVP; return w&&w.pts!=null&&w.pts<=1?"p":null; },"Wells ≤ 1 (improvável): D-dímero negativo exclui TVP.","Wells ≥ 2: ir direto ao Doppler.","ASH 2018"],
  ["USG Doppler venoso de MMII",(c,v,x,rg)=>{ const w=rg&&rg.WELLS_TVP; return (w&&w.pts!=null&&w.pts>=2)||c.tvp>=3?"p":null; },"Wells ≥ 2 ou D-dímero positivo.","","ASH 2018"],
  ["Hemograma, PCR",(c)=>c.cel>=3?"c":null,"Celulite com sinais sistêmicos.","","IDSA 2014"]]});

// ---------- PEDIATRIA: disúria / queixa genital ----------
NQ("puro",{nome:"Dor ao urinar / queixa genital (criança)",ped:1,q:"DISÚRIA",f:1,it:[
  AO("dur","Há quanto tempo",DUR_D),AY("feb","Febre?","FEBRE"),AY("lom","Dor lombar ou abdominal?","DOR LOMBAR/ABDOMINAL"),AY("vom","Vômitos ou prostração?","VÔMITOS/PROSTRAÇÃO"),
  AY("fre","Urgência, frequência ou escapes novos?","URGÊNCIA, POLACIÚRIA OU PERDAS URINÁRIAS NOVAS"),AY("ret","Não consegue urinar há horas?","INCAPACIDADE DE URINAR HÁ ___ HORAS"),
  MASC(AY("jat","Jato fino, esforço ou prepúcio enche como balão?","JATO FINO/ESFORÇO MICCIONAL/BALONAMENTO PREPUCIAL")),MASC(AY("pre","Prepúcio não retrai?","PREPÚCIO NÃO RETRÁTIL",null,"c")),
  FEM(AY("vul","Corrimento, coceira ou vermelhidão vulvar?","PRURIDO/HIPEREMIA/CORRIMENTO VULVAR")),AY("con","Intestino preso?","CONSTIPAÇÃO INTESTINAL"),AY("oxi","Coceira anal à noite?","PRURIDO ANAL NOTURNO"),
  AY("itu","ITU prévia ou malformação urinária?","ITU PRÉVIA/MALFORMAÇÃO URINÁRIA","ITU PRÉVIA OU MALFORMAÇÃO","h"),AY("abu","Lesão genital, relato ou suspeita de abuso?","___ (SUSPEITA DE ABUSO)","SINAIS OU RELATO DE ABUSO","h"),
  EXF("bal","Prepúcio/glande vermelho, com secreção?","HIPEREMIA E SECREÇÃO PREPUCIAL (BALANOPOSTITE)","SEM SINAIS DE BALANOPOSTITE"),EXF("pla","Anel prepucial esbranquiçado/cicatricial?","ANEL PREPUCIAL ESBRANQUIÇADO E CICATRICIAL","SEM PLACAS ESBRANQUIÇADAS"),
  EXF("glo","Globo vesical palpável (ou resíduo no POCUS)?","GLOBO VESICAL PALPÁVEL/RESÍDUO PÓS-MICCIONAL ___ ML","SEM GLOBO VESICAL")]});
NR("puro",{reg:[],H:{itu:["ITU baixa (cistite)",1],pie:["Pielonefrite / ITU febril",0,1],fim:["Fimose com obstrução miccional",0,0,"M"],bxo:["Líquen escleroso (BXO)",0,0,"M"],bal:["Balanopostite",0,0,"M"],vul:["Vulvovaginite inespecífica",0,0,"F"],dve:["Disfunção vesicointestinal",0],ret:["Retenção urinária aguda",0,1],abu:["Abuso sexual",0,1]},
 dm(x,add,al){ if(x.v.ret==="s"||x.v.glo==="s") al.push("Retenção urinária: se fimose impede sondagem, punção suprapúbica guiada por USG ou cirurgia pediátrica de urgência.");
   if(x.v.abu==="s") al.push("Suspeita de abuso: proteger a criança, notificação compulsória e Conselho Tutelar (ECA art. 13); não repetir entrevistas; profilaxias conforme o tempo (MS).");
   if(x.id!=null&&x.id<2&&x.v.feb==="s") add("pie",2,"< 2 anos febril"); },
 w:{dur:W("Agudo = ITU/irritação; recorrente/crônico = disfunção miccional, fimose, BXO.",{"> 14 d":"Crônico: disfunção miccional/fimose."},{"> 14 d":{dve:1,fim:1,bxo:1}}),
  feb:Y("Febre = ITU alta (pielonefrite) até prova em contrário em criança.","EAS + urocultura antes do ATB; USG rins.","Afebril: ITU baixa ou causa local.",{pie:4,itu:-1},{pie:-2}),
  lom:Y("Dor lombar/abdominal = pielonefrite.","—","—",{pie:3}),vom:Y("Vômitos/prostração = ITU complicada; considerar internação.","Ceftriaxona EV se não tolera VO.","—",{pie:2}),
  fre:Y("Sintomas irritativos favorecem cistite (ou disfunção miccional).","—","—",{itu:2,dve:1}),ret:Y("Retenção urinária: emergência.","POCUS e alívio.","—",{ret:6}),
  jat:Y("Jato fino/esforço/balonamento = obstrução no anel prepucial.","Corticoide tópico; cirurgia pediátrica.","—",{fim:4,bxo:1}),pre:Y("Fimose fisiológica é normal até a adolescência — só tratar se sintomas (balonamento, ITU, balanite).","Corticoide tópico se sintomática (EAU/ESPU 2024).","—",{fim:2}),
  vul:Y("Vulvovaginite inespecífica (higiene) é a causa mais comum de disúria em meninas pré-púberes.","Higiene, banho de assento.","—",{vul:4,itu:-1}),con:Y("Constipação causa disfunção vesicointestinal e ITU recorrente.","Tratar constipação.","—",{dve:3}),
  oxi:Y("Oxiúros causam prurido e disúria (sobretudo meninas).","Albendazol 400 mg dose única, repetir em 14 dias.","—",{vul:2}),itu:Y("ITU prévia/malformação: ITU complicada e imagem.","USG rins e vias urinárias.","—",{pie:2,itu:1}),
  abu:Y("Abuso sexual pode se apresentar como disúria/corrimento.","Notificação e proteção.","—",{abu:6}),bal:Y("Balanopostite: higiene e antibiótico/antifúngico tópico.","—","—",{bal:5}),
  pla:Y("Anel esbranquiçado/cicatricial = líquen escleroso (BXO): resposta pior ao corticoide; postectomia frequente.","Clobetasol 0,05% e cirurgia pediátrica com prioridade.","—",{bxo:5,fim:1}),glo:Y("Globo vesical/resíduo = retenção.","Alívio.","—",{ret:5})},
 ex:[["EAS + urocultura (jato médio; sondagem/punção se sem controle esfincteriano)",(c)=>c.itu>=1||c.pie>=1?"p":null,"Confirmar ITU antes do antibiótico.","","AAP 2016; SBP 2021"],
  ["USG de rins e vias urinárias",(c,v,x)=>c.pie>=3||(x.id!=null&&x.id<2)||v.itu==="s"?"c":null,"1ª ITU febril < 2 anos, ITU recorrente ou atípica.","","AAP 2016; NICE NG224"],
  ["POCUS vesical (resíduo pós-miccional)",(c)=>c.fim>=3||c.ret>=3?"c":null,"Resíduo > 20 mL ou > 10% da capacidade (idade + 1) × 30 mL = esvaziamento incompleto.","","ICCS 2016"]]});

// =====================================================================
// 2) REGRAS VALIDADAS NOVAS
// =====================================================================
Object.assign(SP_REG,{
 GBS:(v,x)=>{ const V=V0(x); const sx=x.sx;
  const hbP=v.hb==null?null:(v.hb==="< 10"?6:v.hb==="10–11,9"?(sx==="F"?1:3):v.hb==="12–12,9"?(sx==="F"?0:1):0);
  const urP=v.ur==null?null:({"< 39":0,"39–47":2,"48–59":3,"60–149":4,"≥ 150":6})[v.ur];
  const paP=V.pas==null?null:(V.pas<90?3:V.pas<100?2:V.pas<110?1:0);
  const cr=[["Ureia",urP==null?null:urP>0],["Hemoglobina",hbP==null?null:hbP>0],["PAS < 110",paP==null?null:paP>0],["FC ≥ 100",V.fc==null?null:V.fc>=100],["Melena",v.qx==null&&v.tr==null?null:(v.qx==="melena"||v.tr==="s")],["Síncope",ys(v.sinc)],["Hepatopatia",ys(v.hep)],["Insuficiência cardíaca",ys(v.ic)]];
  if(!cr.some(c=>c[1]!=null)) return null;
  const pts=(urP||0)+(hbP||0)+(paP||0)+(V.fc!=null&&V.fc>=100?1:0)+((v.qx==="melena"||v.tr==="s")?1:0)+(v.sinc==="s"?2:0)+(v.hep==="s"?2:0)+(v.ic==="s"?2:0);
  const R={n:"Glasgow-Blatchford (GBS)",crit:cr,falta:cr.filter(c=>c[1]==null).map(c=>c[0]),pts,src:"Blatchford 2000; ACG 2021; ESGE 2021"};
  if(pts>=2){ R.cor=pts>=7?"r":"y"; R.res=`${pts} pontos — não é baixo risco: internar/regular para endoscopia${pts>=7?" com prioridade (alto risco de intervenção)":""}`; R.falta=[]; return R; }
  if(R.falta.length){ R.cor="n"; R.res=`parcial: ${pts} ponto(s) — faltam Hb e ureia para liberar`; return R; }
  R.cor="g"; R.res=`${pts} ponto(s) — muito baixo risco: alta com endoscopia ambulatorial é segura`; return R; },
 TWIST:(v,x)=>{ const cr=[["Edema testicular (2)",ys(v.ede)],["Testículo endurecido (2)",ys(v.dur2)],["Cremastérico ausente (1)",ys(v.cre)],["Náuseas/vômitos (1)",ys(v.vom)],["Testículo elevado (1)",ys(v.alt)]];
  if(!cr.some(c=>c[1]!=null)) return null;
  const pts=(v.ede==="s"?2:0)+(v.dur2==="s"?2:0)+(v.cre==="s"?1:0)+(v.vom==="s"?1:0)+(v.alt==="s"?1:0);
  const R={n:"TWIST (torção testicular)",crit:cr,falta:cr.filter(c=>c[1]==null).map(c=>c[0]),pts,src:"Barbosa 2013; meta-análise J Urol 2022"};
  if(pts>=5){ R.cor="r"; R.res=`${pts} pontos — ALTO risco: cirurgia/urologia imediata, sem atrasar por USG`; R.falta=[]; return R; }
  if(pts>=3){ R.cor="y"; R.res=`${pts} pontos — intermediário: USG com Doppler urgente`; return R; }
  if(R.falta.length){ R.cor="n"; R.res=`parcial: ${pts} ponto(s)`; return R; }
  R.cor="g"; R.res=`${pts} ponto(s) — baixo risco (VPN ≈ 98–100%): torção improvável`; return R; },
 WELLS_TVP:(v,x)=>{ const it=[["Câncer ativo","can"],["Paralisia/imobilização","imo"],["Acamado/cirurgia","aca"],["Dor no trajeto venoso","tra"],["Perna inteira edemaciada","ede"],["Panturrilha > 3 cm","pan"],["Cacifo assimétrico","cac"],["Colaterais superficiais","col"],["TVP prévia","prev"]];
  const cr=it.map(([l,k])=>[l,ys(v[k])]).concat([["Diagnóstico alternativo (−2)",ys(v.alt)]]);
  if(!cr.some(c=>c[1]!=null)) return null;
  const pts=it.filter(([,k])=>v[k]==="s").length-(v.alt==="s"?2:0);
  const R={n:"Wells — TVP",crit:cr,falta:cr.filter(c=>c[1]==null).map(c=>c[0]),pts,src:"Wells 2003; ASH 2018"};
  if(pts>=2){ R.cor="r"; R.res=`${pts} pontos — TVP PROVÁVEL: USG Doppler (anticoagular enquanto aguarda se demora > 4 h)`; R.falta=[]; return R; }
  if(R.falta.length&&pts>=0){ R.cor="n"; R.res=`parcial: ${pts} ponto(s)`; return R; }
  R.cor="g"; R.res=`${pts} ponto(s) — TVP improvável: D-dímero; negativo exclui`; return R; },
 QUATRO_AT:(v,x)=>{ const a=v.ale==null?null:(v.ale==="alterado"?4:0), m=v.amt==null?null:({"0":0,"1":1,"≥ 2":2})[v.amt], t=v.ate==null?null:({"≥ 7":0,"< 7":1,"não testável":2})[v.ate], f=v.flu==null?null:(v.flu==="s"?4:0);
  const cr=[["Alerta alterado (4)",a==null?null:a>0],["AMT4 (0–2)",m==null?null:m>0],["Meses ao contrário (0–2)",t==null?null:t>0],["Mudança aguda/flutuação (4)",f==null?null:f>0]];
  if(!cr.some(c=>c[1]!=null)) return null;
  const pts=(a||0)+(m||0)+(t||0)+(f||0);
  const R={n:"4AT (delirium)",crit:cr,falta:cr.filter(c=>c[1]==null).map(c=>c[0]),pts,src:"MacLullich 2019 (BMC Med); NICE CG103"};
  if(pts>=4){ R.cor="r"; R.res=`${pts} pontos — DELIRIUM PROVÁVEL: procurar a causa (infecção, fármacos, metabólico, retenção)`; R.falta=[]; return R; }
  if(R.falta.length){ R.cor="n"; R.res=`parcial: ${pts} ponto(s)`; return R; }
  R.cor=pts>=1?"y":"g"; R.res=pts>=1?`${pts} ponto(s) — possível déficit cognitivo: avaliação detalhada`:"0 — delirium improvável"; return R; },
 ADA_CRISE:(v,x)=>{ const V=V0(x); const g=v.hgt, D=g==null&&V.hgt==null?null:(g==="200–599"||g==="≥ 600"||(V.hgt!=null&&V.hgt>=200)||v.ins==="s"), K=v.cet==null?null:v.cet==="≥ 2+", A=ys(v.ph);
  if(g==="< 54"||g==="54–69") return {n:"Crise glicêmica (ADA/EASD 2024)",cor:"r",res:g==="< 54"?"HIPOGLICEMIA nível 2 (< 54): tratar já":"Hipoglicemia nível 1 (54–69): 15–20 g de glicose VO",crit:[["Glicemia < 70",true]],falta:[],src:"ADA Standards of Care 2025"};
  const cr=[["D — glicemia ≥ 200 ou DM conhecido",D],["K — cetonas ≥ 2+ ou BHB ≥ 3",K],["A — pH < 7,3 e/ou HCO₃ < 18",A]];
  if(!cr.some(c=>c[1]!=null)) return null;
  const R={n:"Crise hiperglicêmica (ADA/EASD 2024)",crit:cr,falta:cr.filter(c=>c[1]==null).map(c=>c[0]),src:"Umpierrez et al., Diabetes Care 2024"};
  if(D&&K&&A){ R.cor="r"; R.res="CETOACIDOSE DIABÉTICA: SF 0,9% 1 L/h, K⁺ antes da insulina (≥ 3,5), insulina regular 0,1 U/kg/h, regular leito"; R.falta=[]; return R; }
  if(g==="≥ 600"&&K===false){ R.cor="r"; R.res="Suspeita de EHH: glicose ≥ 600 sem cetose — calcular osmolaridade (> 300)"; return R; }
  if(D&&K&&A==null){ R.cor="y"; R.res="cetose com hiperglicemia: gasometria para definir CAD"; return R; }
  if(R.falta.length){ R.cor="n"; R.res="incompleta"; return R; }
  R.cor="g"; R.res="sem critérios de CAD/EHH: hiperglicemia simples — ajustar tratamento e tratar o desencadeante"; return R; },
 ASQ:(v,x)=>{ const cr=[["Desejou estar morto",ys(v.asq1)],["Família melhor sem você",ys(v.asq2)],["Pensou em se matar (última semana)",ys(v.asq3)],["Tentativa prévia",ys(v.asq4)]];
  if(!cr.some(c=>c[1]!=null)) return null;
  const pos=cr.some(c=>c[1]===true);
  const R={n:"ASQ (triagem de suicídio, NIMH)",crit:cr.concat(pos?[["Ideação atual",ys(v.asq5)]]:[]),falta:cr.filter(c=>c[1]==null).map(c=>c[0]),src:"Horowitz 2012/2020 (NIMH ASQ)"};
  if(v.asq5==="s"){ R.cor="r"; R.res="RISCO AGUDO/IMINENTE: não deixar sozinho; avaliação psiquiátrica de urgência"; R.falta=[]; return R; }
  if(pos){ R.cor="y"; R.res=v.asq5==="n"?"triagem POSITIVA sem ideação atual: avaliação de segurança antes da alta (CAPS, plano de segurança, restrição de meios)":"triagem POSITIVA: perguntar sobre ideação atual"; R.falta=[]; return R; }
  if(R.falta.length){ R.cor="n"; R.res="incompleta"; return R; }
  R.cor="g"; R.res="triagem negativa"; return R; },
 RAIVA:(v,x)=>{ const a=v.ani; if(!a||["cobra","aranha","escorpião","abelha/vespa/inseto"].includes(a)) return null;
  const R={n:"Profilaxia da raiva (MS)",src:"MS — NT 8/2022-CGZV; Nota Informativa 26/2017 (4 doses)",crit:[],falta:[]};
  if(a==="rato/roedor"){ R.cor="g"; R.res="roedores urbanos: risco desprezível — não indicar profilaxia; lavar a ferida"; return R; }
  if(v.tip==="lambedura pele íntegra"){ R.cor="g"; R.res="não é exposição: lavar com água e sabão, sem profilaxia"; return R; }
  const grave=v.tip==="profunda/múltipla"||v.tip==="mucosa/pele lesada"||["cabeça/pescoço","mãos/pés","mucosa"].includes(v.loc);
  R.crit=[["Acidente grave (local/profundidade)",v.tip==null&&v.loc==null?null:grave]];
  const lav="Lavar com água e sabão abundantes. ";
  if(a==="morcego"||a==="macaco/silvestre"){ R.cor="r"; R.res=lav+"SEMPRE GRAVE: soro (SAR 40 UI/kg) ou IGHAR 20 UI/kg infiltrado + vacina 4 doses (D0, D3, D7, D14)"; return R; }
  if(a==="animal de produção"){ R.cor="y"; R.res=lav+"avaliar caso a caso com a vigilância (risco se animal doente/raiva na região)"; return R; }
  R.crit.push(["Cão/gato observável 10 dias",ys(v.obs)],["Sinais suspeitos/morto/desaparecido",ys(v.sus)]);
  if(v.sus==="s"){ R.cor="r"; R.res=lav+(grave?"GRAVE + animal suspeito: SAR/IGHAR + vacina D0, D3, D7, D14":"animal suspeito: vacina D0, D3, D7, D14 (soro se acidente grave)"); return R; }
  if(v.obs==="s"){ R.cor="g"; R.res=lav+"observar o animal por 10 dias — se permanecer sadio, raiva descartada, SEM profilaxia; retorno imediato se adoecer, morrer ou sumir"; return R; }
  if(v.obs==="n"){ R.cor="r"; R.res=lav+(grave?"não observável + GRAVE: SAR/IGHAR + vacina D0, D3, D7, D14":"não observável + leve: vacina D0, D3, D7, D14"); return R; }
  R.cor="n"; R.res="defina se o cão/gato pode ser observado por 10 dias"; R.falta=["Animal observável?"]; return R; }
});

// =====================================================================
// 3) RED FLAGS NOVAS EM QUEIXAS EXISTENTES (somente se o item ainda não existir)
// =====================================================================
const addIt=(q,it,w)=>{ const Q=SP_ANAM[q], R=SP_RAC[q]; if(!Q||!R||Q.it.some(i=>i.k===it.k)) return; const ix=Q.it.findIndex(i=>i.nt); if(ix<0) Q.it.push(it); else Q.it.splice(ix,0,it); if(w) R.w[it.k]=w; };
const addH=(q,k,h)=>{ const R=SP_RAC[q]; if(R&&!R.H[k]) R.H[k]=h; };
// cefaleia: anticoagulante, gestação/puerpério, imunossupressão (SNOOP4)
// dor abdominal: idoso + dor desproporcional (isquemia), β-hCG
// dispneia: estridor/angioedema
// febre adulto: viagem / esplenectomia / neutropenia
addH("febre","neu",["Neutropenia febril",0,1]);
addIt("febre",AY("qt","Quimioterapia nas últimas 6 semanas?","QUIMIOTERAPIA RECENTE","QUIMIOTERAPIA RECENTE","h"),Y("Neutropenia febril: antibiótico em até 1 h (cefepima/piperacilina-tazobactam) sem esperar o hemograma (IDSA/ASCO 2018).","Antibiótico em 1 h.","—",{neu:6}));
// síncope: síncope ao esforço / em decúbito
// lombalgia: dor abdominal pulsátil > 50 anos (aneurisma)
addH("lomb","aaa",["Aneurisma de aorta abdominal",0,1]);
addIt("lomb",AY("aaa2","> 50 anos com dor súbita e massa pulsátil/hipotensão?","DOR SÚBITA COM MASSA ABDOMINAL PULSÁTIL","MASSA PULSÁTIL"),Y("Lombalgia súbita > 50 anos com hipotensão/massa pulsátil = AAA roto: POCUS da aorta (> 3 cm) e cirurgia vascular.","POCUS da aorta.","—",{aaa:6}));

// =====================================================================
// 4) MODELOS, AGRUPAMENTO E CID
// =====================================================================
if(typeof SP_MODELOS!=="undefined"&&!SP_MODELOS.some(m=>m.id==="fimose")){
  SP_MODELOS.push({id:"fimose",ped:1,n:"Fimose sintomática (criança)",c:"Pediatria — outros",dec:null,ori:["p0"],
   S:"Mãe refere ___ (disúria / esforço miccional / balonamento prepucial) há ___ dias. Nega febre, dor lombar ou abdominal. Nega ITU prévia.",
   O:{"GENITÁLIA":"Prepúcio não retrátil, anel prepucial ___ (estreito, puntiforme), sem hiperemia ou secreção, sem placas esbranquiçadas ___; testículos tópicos e indolores.","ABDOME":"Plano, flácido, indolor, sem globo vesical palpável."},
   A:["HD 1: Fimose sintomática (CID N47)","DD: balanopostite, líquen escleroso (BXO), ITU, estenose de meato, disfunção miccional."],
   P:["EAS e urocultura para excluir ITU antes do corticoide.","Betametasona 0,1% creme no anel prepucial 2×/dia por 4–8 semanas com retração suave, sem forçar (EAU/ESPU 2024).","Se placa esbranquiçada/anel cicatricial (suspeita de BXO): clobetasol 0,05% e prioridade na cirurgia pediátrica.","Encaminhar ao ambulatório de cirurgia pediátrica via UBS.","Retorno imediato se não conseguir urinar, febre, dor lombar ou prepúcio preso atrás da glande (parafimose)."]});
  if(typeof SP_RX!=="undefined") SP_RX.fimose=[["Betametasona 0,1% creme","Uso tópico","Aplicar fina camada no anel prepucial 2 vezes ao dia por 4 a 8 semanas, com retração suave, sem forçar.","1 bisnaga"]];
}
Object.assign(SP_AN_MOD,{hdig:["hda","hemor"],conv:["convul","mal","hipogli","abstin","etil"],confu:["delirium","hipogli","cad","hiperg","sepse","intox","etil","abstin","avc","hiperk","hipok"],
 glic:["hipogli","hiperg","cad"],intox:["intox","etil","abstin","agita"],mord:["mord","ofidico","escorp","aranha","inseto","anafil"],escroto:["torcaot","orquiep","hernia","uretero"],
 gine:["ectop","sanggest","tpgest","dip","torcaoo","vagin","dismen"],psiq:["agita","ansied","abstin","intox","delirium"],art:["artsep","gota","bursite","manguito","epicond","dequerv","tunel","fascite","chik"],
 perna:["tvp","celul","contusao","mialgia"],puro:["pitu","fimose","pconst"]});
Object.assign(SP_ROT_ID,{tvp:"perna",convul:"conv",mal:"conv",gota:"art",artsep:"art",bursite:"art",manguito:"art",epicond:"art",dequerv:"art",tunel:"art",fascite:"art",
 cad:"glic",hiperg:"glic",abstin:"intox",agita:"psiq",etil:"intox",vagin:"gine",sanggest:"gine",tpgest:"gine",hemor:"hdig",fimose:"puro"});
const _areas=spAreas;
spAreas=function(ped){ return ped ? [["Febre",["pfebre"]],["Respiratório",["presp","pgarg","pouvido"]],["Abdome / vômitos",["pgeca","pabd"]],["Urinário / genital",["puro"]],["Convulsão",["pconv"]],["Trauma",["ptce"]],["Pele / exantema",["pexant"]],["Lactente irritado",["pchoro"]]]
 : [["Dor torácica",["torax"]],["Dispneia",["disp"]],["Neurológico",["deficit","cef","tont","sincope","conv","confu"]],["Trauma",["tce","membro"]],["Abdome",["abd","diar","hdig"]],["Urogenital",["uro","escroto","gine"]],["Cardiovascular",["palp","pa","perna"]],["Febre / infecção",["febre","garg","pele"]],["Metabólico / tóxico",["glic","intox","mord"]],["Musculoesquelético",["lomb","art"]],["Saúde mental",["psiq"]],["Outros",["olho"]]]; };

// =====================================================================
// 5) LEITOR LOCAL DA HISTÓRIA (substitui a IA)
// =====================================================================
const nz=t=>String(t||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
const QX={fraq:/fraqueza (nas|das|em) (duas |ambas as )?pernas|pernas (fracas|bambas)|fraqueza (muscular|generalizada|nos (quatro|4) membros|ascendente)|tetrapar|parapar|paralisia flacida|guillain/,mcerv:/cervicalg|dor (no|na|de) (pescoco|nuca|cervical)|torcicolo/,mombro:/dor (no|nos|em|de) ombro|ombralg/,mcotov:/dor (no|nos|em) cotovelo|epicondil/,mpunho:/dor (no|nos|na|nas|em) (punho|maos?|dedos?)|tunel do carpo|formigamento (na|nas) maos?/,mjoelho:/dor (no|nos|em) joelho|gonalg|joelho inchado/,mpe:/dor (no|nos|em) (pes?|tornozelo|calcanhar|dedao|halux)|entorse|torceu o (pe|tornozelo)|fascite/,mcostal:/costela|arcos? costa(l|is)|gradil|costocondr/,torax:/dor (no |em )?(peito|torax|torac|precord)|precordialg|aperto no peito/,disp:/falta de ar|dispn|cansaco|chiad|sibil|tosse|pneumon|asma|dpoc/,cef:/cefale|dor de cabeca|enxaq/,
 tont:/tontur|vertig|zonz/,tce:/(bateu|trauma\w*|queda).{0,25}cabeca|\btce\b/,febre:/febre|febril/,uro:/disuri|ardencia (ao|para) urinar|dor (ao|para) urinar|\bitu\b|colica renal|calculo renal/,
 lomb:/lombalg|dor (nas|na) costas|dor lombar|ciatic/,membro:/entorse|torceu|fratur|tornozelo|joelho|punho|ombro/,sincope:/desmai|sincop|perdeu (a )?consciencia/,pa:/pressao alta|hipertens|pa elevada|pico hipertens/,
 garg:/garganta|ouvido|otalg|sinusit|amigdal|odinofag/,diar:/diarre|vomit|gastroent/,pele:/alergia|urtica|cocei|lesao de pele|manchas|abscess|celulit|erisipel/,olho:/olho vermelho|conjuntiv|dor (no|nos) olho/,
 palp:/palpit|coracao acelerado|taquicard/,deficit:/fraqueza (em|de|no|na|do) (braco|perna|lado|hemicorpo)|boca torta|desvio de rima|afasia|hemipar|\bavc\b|derrame|dificuldade (para|de) falar/,
 abd:/dor abdominal|dor (na|no) (barriga|abdome|estomago)|epigastr/,hdig:/hematemese|melena|vomit\w* (com )?sangue|fezes (pretas|escuras|com sangue)|sangue nas fezes|enterorrag|sangramento digest|borra de cafe/,
 conv:/convuls|crise epilep|crise convul|ataque epilep/,confu:/confus|desorient|rebaix|sonolen|delirium/,glic:/hipoglic|hiperglic|glicemia|\bhgt\b|diabet\w* descompens|cetoacid|dextro/,
 intox:/intoxic|ingeriu|ingestao|overdose|envenen|tomou (varios|muitos|uma cartela)|chumbinho/,mord:/mordid|mordedura|mordeu|arranh|picad|cobra|serpente|aranha|escorpi|abelha|marimbondo|morcego/,
 escroto:/testicul|escrot|bolsa escrotal/,gine:/sangramento (vaginal|genital)|atraso menstrual|dor pelvica|corrimento/,psiq:/suicid|se matar|autoles|ansiedade|panico|agitac|agressiv|surto|alucin|psicot/,
 art:/dor (na|no|nas|nos) articula|artrit|\bgota\b|articulacao/,perna:/perna\s+(\w+\s+)?inchad|inchac\w* (na|da) perna|edema (de|em|na|no) (perna|panturrilha|mmii|membro inferior)|dor (em|nas|na|no) (mmii|pernas?|panturrilha|membros inferiores)|panturrilha|\btvp\b|trombose/,
 pfebre:/febre/,presp:/tosse|chiad|falta de ar|cansaco|bronqu|asma|pneum|coriza/,pgeca:/diarre|vomit/,pouvido:/ouvido|otalg|otite/,pgarg:/garganta|amigdal/,ptce:/bateu a cabeca|queda|trauma/,
 pconv:/convuls|crise/,pexant:/manchas|exantema|pintas|rash/,pabd:/dor abdominal|dor de barriga|barriga/,pchoro:/choro|irritad|chorando/,puro:/dor (ao|para) urinar|ardencia|disuri|xixi|fimose|prepucio/};
const ESPEC=new Set(["fraq","mcerv","mombro","mcotov","mpunho","mjoelho","mpe","mcostal","hdig","deficit","conv","escroto","gine","mord","intox","glic","psiq","perna","torax","sincope","tce","puro","confu"]);
// sinônimos: [regex no texto da PERGUNTA, regex na HISTÓRIA]
const SYN=[[/^boca torta/,/boca torta|desvio de rima/],[/^fraqueza em bra/,/fraqueza (em|de|no|na|do) (braco|perna|lado|hemicorpo)|hemipar/],[/^dificuldade para falar/,/fala enrolada|dificuldade (para|de) falar|afasia|disartria/],[/^formigamento em maos/,/formigamento|parestes/],[/^fa conhecida/,/\bfa\b|fibrilacao/],[/^na ultima semana, pensou/,/pensa(ndo)? em se matar|pensou em se matar|ideacao suicida|quer se matar/],[/^tentativa ou autolesao/,/tentativa de (suicidio|autoexterminio)|tentou se matar|se cortou/],[/febre/,/febr|tax\s*:?\s*3[89]|t\s*3[89][,.]/],[/tosse/,/toss/],[/v[oô]mit/,/vomit/],[/n[aá]usea/,/nause|enjo/],[/sudorese|suor/,/sudor|suando|suor/],[/dispneia|falta de ar/,/dispn|falta de ar/],
 [/s[ií]ncope|desmai/,/desmai|sincop/],[/palpita/,/palpit/],[/diarreia/,/diarr/],[/sangue/,/sangu/],[/coriza/,/coriz/],[/hemoptise/,/hemopt/],[/cefaleia|dor de cabe/,/cefal|dor de cabe/],[/lombar/,/lombar|lombalg/],
 [/dor abdominal/,/dor abdom|dor (na|de) barriga/],[/ard[eê]ncia|dis[uú]ria|ardor/,/disur|ardenc|ardor|dor (ao|para) urinar/],[/convuls/,/convuls/],[/confus/,/confus|desorient/],[/tontura/,/tontur|vertig/],
 [/rigidez de nuca/,/rigidez de nuca/],[/coceira|prurido/,/cocei|prurid/],[/gestante|gravidez|atraso menstrual/,/gestant|gravid|atraso menstr/],[/diabetes/,/diabet|\bdm\b/],
 [/anticoagul/,/anticoag|varfarin|marevan|rivaroxab|apixab|xarelto|eliquis|dabigat/],[/^(trauma|queda)/,/trauma|queda|caiu/],[/incha|edema/,/edema|inchad|inchac/],[/dor tor[aá]cica/,/dor (no )?(peito|torac)/],
 [/fotofobia/,/fotofob/],[/melena/,/melena|fezes pretas|fezes escuras/],[/jato/,/jato fino|esforco para urinar|baloname/],[/prep[uú]cio/,/prepuc|fimose/],[/intestino preso|constipa/,/constip|intestino preso/],
 [/secre[cç][aã]o/,/secrec|\bpus\b/],[/cirrose|hepatopatia/,/cirros|hepatopat|varizes/],[/[aá]lcool|parou de beber/,/alcool|etilis|bebida/],[/insulina/,/insulin/],[/convuls/,/convuls/],
 [/dor no ombro/,/dor no ombro/],[/dor p[eé]lvica/,/dor pelvica|baixo ventre/],[/cirurgia/,/cirurgi|operou|operad/],[/elevar o bra|pentear/,/levantar o braco|elevar o braco|pentear/],[/tabaqueira/,/tabaqueira/],[/estalo/,/estalo/],[/respirar fundo|inspira/,/respirar|inspira/],[/4 passos/,/(nao consegue|incapaz de) (pisar|andar|apoiar|deambular)/],[/trava|falseia/,/trava|falseia|bloqueio/],[/primeiros passos/,/primeiros passos|ao acordar e pisar/],[/apertar o local|palpa/,/dor a palpacao|ao apertar|ao palpar/],[/m[aã]o espalmada/,/mao espalmada|apoiou (com|na) a mao/],[/mecanismo perigoso/,/capot|ejec|atropel|queda de (altura|telhado|escada)|mergulh/],[/acamado/,/acamad/],[/imobiliza|gesso/,/gesso|imobiliz|\btala\b/],[/c[aâ]ncer/,/cancer|neoplas|tumor/],[/morreu ou sumiu|sumiu/,/desaparec|sumiu|morreu|morto/],[/vermelhid|eritema/,/vermelh|eritem|hiperem/],[/sangramento/,/sangra/],[/desmaio/,/desmai/],[/quimioterapia/,/quimio/],[/hipertens|\bhas\b/,/hipertens|\bhas\b|pressao alta/],[/tabag/,/tabag|fuma\b|fumante|cigarro/],[/dislipid/,/dislipid|colesterol/],[/\bdac\b|infarto/,/\bdac\b|infart|\biam\b|angioplast|stent|safena/],[/\bavc\b|\bait\b/,/\bavc\b|derrame|\bait\b/],
 [/urtic/,/urtic|vergo/],[/l[aá]bios/,/labio/],[/chiado|sibil/,/chiad|sibil/],[/calafrio/,/calafri/],[/l[ií]ngua/,/lingua/],[/rouquid/,/rouquid|rouco|rouca/],[/col[uú]ria/,/coluria|urina escura/],[/icter/,/icter|amarelad/],
 [/perda de peso/,/perd\w* (de )?peso|emagrec/],[/zumbido/,/zumbid/],[/vis[aã]o dupla/,/diplop|visao dupla/],[/corrimento/,/corriment/],[/aas ou clopidogrel/,/\baas\b|clopidogrel|aspirina/],[/grudadas/,/grudad|olho colad/],
 [/lacrimej/,/lacrimej/],[/areia/,/areia/],[/moscas volantes|flashes/,/moscas volantes|fotopsi|flashes/],[/mialgia/,/mialg|dor no corpo/],[/odinofagia|dor de garganta/,/odinofag|dor de garganta/],[/irradia/,/irradi/],[/obesidade/,/obes/],[/lacrimejamento do lado/,/lacrimej/],[/perda de peso sem/,/perd\w* (de )?peso|emagrec/],[/manchas na pele/,/manchas (na|pela|pelo)|petequia|exantema/],[/hist[oó]ria familiar/,/hist(oria)? familiar|(pai|mae|irmao|irma) (com|teve|infart)/],[/baixa da vis/,/baixa (da )?(acuidade )?visu|baixa da visao|visao turva|perda (da )?visao|perda visual/]];
const NEG=/\b(nega|negou|sem|nao|nenhum|nenhuma|ausencia de|ausente)\b/g, RESET=/\b(mas|porem|refere|apresenta|relata|associad\w*|com)\b/g;
function negado(txt,pos){ const s0=Math.max(txt.lastIndexOf(".",pos),txt.lastIndexOf(";",pos),txt.lastIndexOf("\n",pos))+1; const seg=txt.slice(s0,pos);
  let ln=-1,lr=-1,m; NEG.lastIndex=0; while((m=NEG.exec(seg))) ln=m.index; RESET.lastIndex=0; while((m=RESET.exec(seg))) lr=m.index; const neg=ln>=0&&ln>lr; if(!neg) return false;
  if(/\b(nega|negou|nao)\s+(ser|e)\b/.test(seg.slice(ln))) return true; // "nega ser hipertenso, diabético": a lista toda é negada
  const EST=/\b(hipertens[oa]|diabetic[oa]|tabagista|fumante|fuma|dislipidemic[oa]|obes[oa]|cardiopata|asmatic[oa]|etilista|gestante|puerpera)\b/; // condição afirmada depois de vírgula não herda o "nega" da lista
  const cl=seg.slice(ln).split(","); if(cl.length>1&&(new RegExp("^"+EST.source).test(txt.slice(pos))||cl.slice(1).some(c=>EST.test(c)))) return false;
  return true; }
function busca(txt,re){ const g=new RegExp(re.source,"g"); const semNeg=/^\(?nao/.test(re.source); let m, pos=null, neg=null; while((m=g.exec(txt))){ if(/infart/.test(re.source)&&!/familiar/.test(re.source)&&/\b(pai|mae|irmao|irma|avo|tio|tia)\b[^,.;]*$/.test(txt.slice(0,m.index))) continue; const n=semNeg?false:negado(txt,m.index); if(!n) return "s"; neg="n"; } return neg; }
const LX={"A dor começou logo após vômitos intensos?":0,"Cefaleia com rigidez de nuca?":0,"Tontura ao levantar?":0,"Vômitos que impedem tomar remédio?":0,"Inchaço no testículo?":0,"Calor antes do desmaio?":0,"Visão turva antes do desmaio?":0,"Trauma na queda?":0,"Palidez após diarreia com sangue?":0,"Manchas roxas após diarreia com sangue?":0,"Oligúria após diarreia com sangue?":0,"Dor súbita em baixo ventre de um lado, com vômitos?":0,"Inchaço ao redor do olho?":0,"Vermelhidão ao redor do olho?":0,"Manchas roxas que não somem à pressão, com febre?":0,"Pálpebra inchada com febre?":0,"Convulsão no início?":0,"Vômitos intensos ANTES do sangue?":0,"Inchaço no local?":0,"Febre alta com manchas na pele recente?":0,"Vermelhidão quente com borda?":0,"Rigidez de nuca com cefaleia?":0,"Cefaleia após manipulação do pescoço?":0,"Dedo inchado por inteiro, em flexão, dor ao esticar?":0,"Diabetes com ferida no pé?":0,"Inchaço na gengiva?":0,"Inchaço no rosto?":0,"Inchaço no pescoço?":0,"Tosse com fuligem?":0,"Febre com manchas que doem?":0,"Inchaço quente e endurecido ao lado do ânus?":0,"Vômito com sangue?":/hematem|vomit\w* (com )?sangue/,"Náusea antes do desmaio?":/nause|enjo/,"Urina com sangue?":/hematuri|urina\w* (com )?sangue|sangue na urina/};
function lerItem(it,txt){ const lx=LX[it.q]; if(lx!==undefined) return lx?busca(txt,lx):null; const q=nz(it.q); const con=SYN.filter(([rq])=>rq.test(q)); if(!con.length) return null;
  const r=con.map(([,rt])=>busca(txt,rt)); if(r.includes("s")) return "s"; if(r.length&&r.every(x=>x==="n")) return "n"; return null; }
const esc2=x=>x.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
const ALIAS={"entorse":/torceu|torcao|entors|virou o (pe|tornozelo)/,"trauma":/trauma|queda|caiu|acidente|bateu|pancada|atropel|colisao/,"outro trauma":/trauma|queda|caiu|acidente|bateu|pancada/,"maleolos":/maleol/,"esforco repetitivo":/repetitiv|sobrecarga|academia/,"esforco/corrida":/corrid|correr|maratona/,"tosse/esforco":/apos tosse|crise de tosse/,"hematemese":/hematem|vomit\w* (com )?sangue/,"purulenta espessa":/purulent|\bpus\b/,"aquosa":/aquos/,"mucoide em fios":/mucoid|em fios/};
function lerOpcao(it,txt){ if(it.nr) return null; let hit=null; for(const o of it.o){ const lab=nz(o[0]); if(ALIAS[lab]&&busca(txt,ALIAS[lab])==="s"){ if(hit&&hit!==o[0]) return null; hit=o[0]; continue; } if(/\d/.test(lab)) continue; for(const al0 of lab.split(/\s*\/\s*/)){ if(al0.length<3) continue; const al=al0.split(/\s+/).map(w=>{ w=w.replace(/s$/,""); return w.length>=5?w.replace(/[aeo]$/,""):w; }).join(" "); const re=new RegExp("\\b"+esc2(al).replace(/\s+/g,"\\w*\\s+")+(al.length<5?"s?\\b":"")); if(busca(txt,re)==="s"){ if(hit&&hit!==o[0]) return null; hit=o[0]; } } } return hit; }
function lerQueixa(txt,ped){ txt=txt.replace(/\b(ja )?(teve|historia de|antecedente de)\s+(um |uma )?(avc|ait|derrame)\b|\b(avc|ait|derrame)\s+(previo|antigo|ha \d+ anos?)/g,x=>x.replace(/./g,' ')); let best=null, bs=-1e9; Object.entries(QX).forEach(([k,re])=>{ if(!SP_ANAM[k]||!!SP_ANAM[k].ped!==ped) return; const g=new RegExp(re.source,"g"); let m; while((m=g.exec(txt))){ if(negado(txt,m.index)) continue; const s=(ESPEC.has(k)?1000:0)-m.index; if(s>bs){ bs=s; best=k; } break; } }); return best; }
function lerVitais(t,p){ const sv=p.sv||(p.sv={}); let n=0; const set=(k,v)=>{ if(v!=null&&!String(sv[k]||"").trim()){ sv[k]=v; n++; } };
  let m=t.match(/\bpa\s*:?\s*(\d{2,3})\s*[x\/]\s*(\d{2,3})/); if(m){ let a=+m[1], b=+m[2]; if(a<30){ a*=10; b*=10; } set("pa",a+"x"+b); }
  m=t.match(/\bfc\s*:?\s*(\d{2,3})/); if(m) set("fc",m[1]); m=t.match(/\bfr\s*:?\s*(\d{1,2})/); if(m) set("fr",m[1]);
  m=t.match(/\b(spo2|sat\w*|sato2)\s*:?\s*(\d{2,3})/); if(m) set("sat",m[2]); m=t.match(/\b(tax|temp\w*|t)\s*:?\s*(3\d[.,]?\d?)/); if(m) set("tax",m[2].replace(".",","));
  m=t.match(/\bfebre (de |ate )?(3\d[.,]\d)/); if(m) set("tax",m[2].replace(".",","));
  m=t.match(/\b(hgt|glicemia( capilar)?|dextro)\s*:?\s*(\d{2,3})/); if(m) set("hgt",m[3]); return n; }
let lastTx="";
function ler(){ const p=SP(), a=spAn(); const ta=document.getElementById("spiaTx"); const raw=(ta?ta.value:a.iaTx)||""; a.iaTx=raw; const t=nz(raw);
  if(t.trim().length<6){ toast("Escreva ou cole a história"); return; }
  const ped=spPed();
  // outro paciente? (texto muito diferente do último lido)
  const tok=x=>new Set(nz(x).split(/[^a-z0-9]+/).filter(w=>w.length>2)); const A1=tok(raw), A0=tok(a.iaLast||""); const inter=[...A1].filter(w=>A0.has(w)).length; const sim=A0.size?inter/Math.max(1,Math.min(A1.size,A0.size)):1;
  if(a.iaLast&&sim<0.5){ a.id=null; a.v={}; a.sx=null; a.sGen=null; spDec().id=""; p.exInc={}; }
  let k=a.id; if(!k){ k=lerQueixa(t,ped); if(!k){ toast("Não reconheci a queixa — toque na queixa abaixo"); spSalva(); spRender(); return; }
    a.id=k; a.v={}; a.sGen=null; a.area=null; a.fskip=[]; a.fcur=null; const r=spRot(); if(SP_ROT[k]){ r.id=k; r.A[k]={}; } p.rtab="rot"; }
  // idade e sexo
  if(!String(spDec().id||"").trim()){ const m=t.match(/(\d{1,3})\s*(anos|ano|a)\b/); if(m&&+m[1]<120) spDec().id=m[1]; }
  if(!a.sx){ if(/\b(masc\w*|homem|menino|idoso|senhor|sr|m)\b/.test(t)) a.sx="M"; else if(/\b(fem\w*|mulher|menina|idosa|senhora|sra|gestante|puerpera|f)\b/.test(t)) a.sx="F"; }
  const nv=lerVitais(t,p);
  let n=0; SP_ANAM[k].it.forEach(it=>{ if(it.nt||a.v[it.k]!=null||!spAnVis(it,a.sx)) return; if(it.t==="o"){ const o=lerOpcao(it,t); if(o){ a.v[it.k]=o; n++; } } else if(it.t==="m"&&!it.nr){ const arr=it.o.filter(o=>lerOpcao({o:[o]},t)).map(o=>o[0]); if(arr.length){ a.v[it.k]=arr; n++; } } });
  SP_ANAM[k].it.forEach(it=>{ if(it.t!=="y") return; if(it.se&&!it.se(a.v)) return; if(a.v[it.k]!=null) return; if(!spAnVis(it,a.sx)) return; const r=lerItem(it,t); if(r){ a.v[it.k]=r; n++; } });
  a.iaLast=raw; spAnAplica(); spSalva(); spRender(); window.scrollTo(0,0);
  toast(`${(SP_ROT[k]&&SP_ROT[k].n)||SP_ANAM[k].nome||k}: ${n} resposta(s)${nv?` e ${nv} sinal(is) vital(is)`:""} marcada(s) — confira e complete`);
}
let rec=null;
function voz(){ const R=window.SpeechRecognition||window.webkitSpeechRecognition; if(!R){ toast("Ditado não disponível neste navegador (use o Chrome)"); return; }
  if(rec){ rec.stop(); rec=null; return; } rec=new R(); rec.lang="pt-BR"; rec.continuous=true; rec.interimResults=false;
  rec.onresult=e=>{ const ta=document.getElementById("spiaTx"); let s=""; for(let i=e.resultIndex;i<e.results.length;i++) if(e.results[i].isFinal) s+=e.results[i][0].transcript; if(ta&&s){ ta.value=(ta.value?ta.value.trim()+" ":"")+s.trim(); spAn().iaTx=ta.value; } };
  rec.onend=()=>{ rec=null; toast("Ditado parado"); }; rec.start(); toast("Ditando… toque de novo para parar"); }
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest("[data-spia]"); if(!b) return; const k=b.dataset.spia; if(k==="montar"){ e.preventDefault(); ler(); } else if(k==="voz"){ e.preventDefault(); voz(); } });
document.addEventListener("input",e=>{ if(e.target&&e.target.id==="spiaTx") spAn().iaTx=e.target.value; });
document.addEventListener("keydown",e=>{ if(e.target&&e.target.id==="spiaTx"&&e.key==="Enter"&&!e.shiftKey){ e.preventDefault(); e.stopPropagation(); ler(); } },true);
window.rrLer={ler,lerQueixa,lerItem,nz};
// limpa a chave da API que tenha ficado salva de versões anteriores
try{ ["rr_claude_key","rr_claude_model","rr_claude_force"].forEach(k=>{ localStorage.removeItem(k); sessionStorage.removeItem(k); }); }catch(_){}
})();
