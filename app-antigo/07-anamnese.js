// ===== BLOCO 4 — ANAMNESE GUIADA: "POR QUE PERGUNTAR" EM TODAS AS QUEIXAS + QUEIXAS NOVAS (revisão dez/2026) =====
(function(){
const Y=(por,s,n,hs,hn)=>({por,s:s||"—",n:n||"—",hs:hs||{},hn:hn||{}});
const W=(por,wo,ho)=>({por,wo:wo||{},ho:ho||{}});
const R=(k,o)=>{ if(!SP_RAC[k] && SP_ANAM[k]) SP_RAC[k]=o; };
const ID=x=>x.id; // idade em anos (adulto)
// ---------- novas queixas (adulto) ----------
const NA=(k,o)=>{ if(!SP_ANAM[k]) SP_ANAM[k]=o; };
NA("garg",{nome:"Garganta / ouvido / sinusite",q:"",f:0,it:[AO("qx","Queixa",[["garganta","DOR DE GARGANTA"],["ouvido","DOR DE OUVIDO"],["face/nariz","DOR EM FACE E OBSTRUÇÃO NASAL"],["coriza/tosse","CORIZA E TOSSE"]]),AO("dur","Há quanto tempo",DUR_D),
  AY("feb","Febre?","FEBRE"),AY("tos","Tosse?","TOSSE"),AY("cor","Coriza?","CORIZA"),AY("sec","Secreção purulenta (nariz/ouvido)?","SECREÇÃO PURULENTA"),AY("bif","Melhorou e depois piorou (2ª piora)?","PIORA APÓS MELHORA INICIAL (DUPLA PIORA)",null,"c"),
  AY("tri","Dificuldade para abrir a boca, engolir saliva ou voz abafada?","TRISMO/SIALORREIA/VOZ ABAFADA"),AY("ede","Inchaço/vermelhidão ao redor do olho?","EDEMA PERIORBITÁRIO"),AY("ret","Dor/inchaço atrás da orelha?","DOR E ABAULAMENTO RETROAURICULAR"),
  AY("imu","Diabetes/imunossupressão?","___ (DM / IMUNOSSUPRESSÃO)","DM OU IMUNOSSUPRESSÃO","h"),
  EXF("exs","Exsudato amigdaliano?","EXSUDATO AMIGDALIANO","SEM EXSUDATO AMIGDALIANO"),EXF("lin","Linfonodo cervical anterior doloroso?","LINFONODOMEGALIA CERVICAL ANTERIOR DOLOROSA","SEM LINFONODOMEGALIA CERVICAL DOLOROSA"),
  EXF("abau","Abaulamento de palato/desvio de úvula?","ABAULAMENTO DE PALATO MOLE COM DESVIO DE ÚVULA","SEM ABAULAMENTO DE PALATO"),EXF("tim","Membrana timpânica abaulada/hiperemiada?","MEMBRANA TIMPÂNICA ABAULADA E HIPEREMIADA ___","MEMBRANAS TIMPÂNICAS ÍNTEGRAS, SEM ABAULAMENTO")]});
NA("diar",{nome:"Diarreia / vômitos (adulto)",q:"",f:1,it:[AO("qx","Queixa",[["diarreia e vômitos","DIARREIA E VÔMITOS"],["diarreia","DIARREIA"],["vômitos","VÔMITOS"]]),AO("dur","Há quanto tempo",DUR_D),
  AO("eva","Evacuações/dia",[["3–5","3 A 5 EVACUAÇÕES LÍQUIDAS/DIA"],["6–10","6 A 10 EVACUAÇÕES LÍQUIDAS/DIA"],["> 10","MAIS DE 10 EVACUAÇÕES LÍQUIDAS/DIA"]]),
  AY("san","Sangue/muco nas fezes?","SANGUE/MUCO NAS FEZES"),AY("feb","Febre?","FEBRE"),AY("dor","Dor abdominal forte/localizada?","DOR ABDOMINAL INTENSA ___","DOR ABDOMINAL INTENSA"),AY("ace","Não consegue beber líquidos?","INCAPACIDADE DE INGERIR LÍQUIDOS"),
  AY("ton","Tontura ao levantar/urina pouco?","TONTURA POSTURAL E OLIGÚRIA"),AY("atb","Antibiótico/internação nos últimos 3 meses?","USO DE ANTIBIÓTICO/INTERNAÇÃO RECENTE","ATB/INTERNAÇÃO RECENTES","h"),
  AY("alim","Outras pessoas com o mesmo quadro/alimento suspeito?","CONTACTANTES COM O MESMO QUADRO","CASOS SEMELHANTES NO CONVÍVIO","h"),AY("via","Viagem/água não tratada?","VIAGEM OU INGESTA DE ÁGUA NÃO TRATADA","VIAGEM/ÁGUA NÃO TRATADA","h"),
  FEM(AY("ges","Atraso menstrual/gestante?","ATRASO MENSTRUAL (DUM ___)","ATRASO MENSTRUAL","h")),AY("imu","Imunossupressão/idoso frágil/DRC?","___ (IMUNOSSUPRESSÃO / FRAGILIDADE / DRC)","IMUNOSSUPRESSÃO OU DRC","h"),
  EXF("muc","Mucosas secas, TEC > 2 s ou hipotensão postural?","MUCOSAS SECAS, TEC > 2 S, HIPOTENSÃO POSTURAL","MUCOSAS ÚMIDAS, TEC < 2 S"),EXF("per","Defesa/descompressão dolorosa?","DEFESA E DESCOMPRESSÃO BRUSCA DOLOROSA","SEM SINAIS DE IRRITAÇÃO PERITONEAL")]});
NA("pele",{nome:"Lesão de pele / alergia",q:"",f:1,it:[AO("tip","Tipo",[["placas que coçam","PLACAS ELEVADAS PRURIGINOSAS"],["vermelhidão quente","ÁREA DE ERITEMA, CALOR E EDEMA"],["nódulo com pus","NÓDULO DOLOROSO COM FLUTUAÇÃO"],["vesículas","VESÍCULAS AGRUPADAS"],["manchas","MÁCULAS/PÁPULAS DISSEMINADAS"],["crostas melicéricas","CROSTAS MELICÉRICAS"]]),
  AO("dur","Há quanto tempo",DUR_D),AY("pru","Coceira?","PRURIDO"),AY("dor","Dor local?","DOR LOCAL"),AY("feb","Febre?","FEBRE"),AY("lab","Inchaço de lábios/língua/pálpebras?","ANGIOEDEMA"),
  AY("res","Falta de ar, chiado, rouquidão, desmaio ou vômitos?","SINTOMAS SISTÊMICOS (___)","DISPNEIA, SIBILÂNCIA, ROUQUIDÃO, SÍNCOPE OU VÔMITOS"),AY("gat","Após remédio/alimento/picada?","INÍCIO APÓS EXPOSIÇÃO A ___","EXPOSIÇÃO A GATILHO","h"),
  AY("muc","Bolhas na boca/olhos/genitais ou pele descolando?","LESÕES MUCOSAS E/OU DESCOLAMENTO CUTÂNEO"),AY("der","Dermátomo (faixa de um lado só)?","DISTRIBUIÇÃO EM DERMÁTOMO ___",null,"c"),
  AY("ieca","Usa IECA (captopril/enalapril)?","USO DE IECA","USO DE IECA","h"),AY("dm","Diabetes/imunossupressão?","___ (DM / IMUNOSSUPRESSÃO)","DM OU IMUNOSSUPRESSÃO","h"),
  EXF("flu","Flutuação?","FLUTUAÇÃO À PALPAÇÃO","SEM FLUTUAÇÃO"),EXF("crep","Crepitação/necrose/dor desproporcional?","CREPITAÇÃO, NECROSE OU DOR DESPROPORCIONAL","SEM CREPITAÇÃO OU NECROSE")]});
NA("olho",{nome:"Olho vermelho",q:"OLHO VERMELHO",f:0,it:[AO("lad","Lado",LADO),AO("dur","Há quanto tempo",DUR_D),AY("dor","Dor ocular forte?","DOR OCULAR INTENSA"),AY("vis","Baixa da visão?","BAIXA DE ACUIDADE VISUAL"),
  AY("fot","Fotofobia?","FOTOFOBIA"),AY("sec","Secreção?","SECREÇÃO ___ (AQUOSA/PURULENTA)","SECREÇÃO OCULAR"),AY("pru","Coceira?","PRURIDO"),AY("hal","Halos coloridos/cefaleia/vômitos?","HALOS, CEFALEIA E VÔMITOS"),
  AY("tra","Trauma/corpo estranho/solda?","TRAUMA OU CORPO ESTRANHO (___)","TRAUMA/CORPO ESTRANHO","h"),AY("len","Usa lente de contato?","USO DE LENTE DE CONTATO","LENTE DE CONTATO","h"),AY("ivas","Resfriado/contato com conjuntivite?","IVAS OU CONTATO COM CONJUNTIVITE","IVAS/CONTATO","h"),
  EXF("cil","Hiperemia perilímbica (ao redor da córnea)?","HIPEREMIA CILIAR PERILÍMBICA","HIPEREMIA CONJUNTIVAL DIFUSA, SEM INJEÇÃO CILIAR"),EXF("pup","Pupila irregular/fixa ou córnea turva?","PUPILA ___ (MÉDIA MIDRÍASE FIXA/MIÓTICA) E/OU CÓRNEA TURVA","PUPILAS ISOCÓRICAS, CÓRNEA TRANSPARENTE"),
  EXF("flu","Lesão corada pela fluoresceína?","CAPTAÇÃO DE FLUORESCEÍNA EM ___","SEM CAPTAÇÃO DE FLUORESCEÍNA")]});
NA("palp",{nome:"Palpitação",q:"PALPITAÇÃO",f:1,it:[AO("dur","Há quanto tempo",DUR_H),AO("ini","Início",[["súbito","DE INÍCIO E TÉRMINO SÚBITOS"],["gradual","DE INÍCIO GRADUAL"]]),AO("rit","Ritmo",[["regular","RÁPIDA E REGULAR"],["irregular","IRREGULAR"],["falhas","EM 'FALHAS'/PAUSAS"]]),
  AY("sin","Desmaio/pré-síncope?","SÍNCOPE/PRÉ-SÍNCOPE"),AY("dor","Dor torácica?","DOR TORÁCICA"),AY("disp","Falta de ar?","DISPNEIA"),AY("esf","Ao esforço?","DESENCADEADA AO ESFORÇO",null,"c"),
  AY("est","Café, energético, álcool, drogas ou descongestionante?","USO DE ___ (ESTIMULANTE)","ESTIMULANTES","h"),AY("tir","Perda de peso, tremor, calor excessivo?","PERDA DE PESO, TREMOR E INTOLERÂNCIA AO CALOR"),
  AY("ans","Ansiedade/formigamento nas mãos e boca?","ANSIEDADE E PARESTESIAS PERIORAIS"),AY("car","Cardiopatia/morte súbita na família?","___ (CARDIOPATIA / MORTE SÚBITA FAMILIAR)","CARDIOPATIA OU MORTE SÚBITA FAMILIAR","h"),AY("prev","Episódios iguais antes?","EPISÓDIOS SEMELHANTES PRÉVIOS","EPISÓDIOS PRÉVIOS","h"),
  EXF("irr","Pulso irregular?","PULSO IRREGULARMENTE IRREGULAR","PULSO REGULAR"),EXF("hip","Hipotensão/má perfusão?","HIPOTENSÃO E/OU MÁ PERFUSÃO","PA E PERFUSÃO PRESERVADAS")]});
NA("pchoro",{nome:"Lactente irritado / choro",ped:1,q:"CHORO EXCESSIVO/IRRITABILIDADE",f:0,it:[AO("dur","Há quanto tempo",DUR_D),AO("pad","Padrão",[["fim de tarde","PREDOMÍNIO NO FIM DA TARDE/NOITE"],["crises súbitas","EM CRISES SÚBITAS COM FLEXÃO DAS PERNAS E PALIDEZ"],["contínuo","CONTÍNUO E INCONSOLÁVEL"]]),
  AY("feb","Febre?","FEBRE"),AY("mam","Recusa as mamadas?","RECUSA ALIMENTAR"),AY("vom","Vômitos?","VÔMITOS"),AY("verd","Vômitos verdes ou em jato?","VÔMITOS BILIOSOS/EM JATO"),
  AY("san","Sangue/geleia nas fezes?","FEZES COM SANGUE/MUCO EM GELEIA"),AY("let","Molinho/sonolento entre as crises?","LETARGIA ENTRE AS CRISES"),AY("pes","Pouco ganho de peso?","GANHO PONDERAL INSUFICIENTE"),
  AY("tra","Queda/trauma ou história mal explicada?","TRAUMA ___","TRAUMA"),
  EXF("her","Hérnia endurecida/testículo doloroso?","HÉRNIA ___ ENDURECIDA OU TESTÍCULO DOLOROSO","SEM HÉRNIAS, TESTÍCULOS TÓPICOS E INDOLORES"),EXF("tim","Otoscopia alterada?","MEMBRANA TIMPÂNICA ABAULADA ___","OTOSCOPIA NORMAL"),
  EXF("fio","Fio enrolado em dedo/pênis (torniquete de cabelo)?","TORNIQUETE DE CABELO EM ___","SEM TORNIQUETE DE CABELO"),EXF("equi","Equimoses/fraturas em lactente que não anda?","EQUIMOSES ___","SEM EQUIMOSES OU DEFORMIDADES")]});
// ---------- raciocínio das queixas ----------
R("garg",{reg:[],H:{far:["Faringoamigdalite estreptocócica",0],vir:["IVAS viral",2],oma:["Otite média aguda",0],ote:["Otite externa",0],sin:["Rinossinusite bacteriana",0],abs:["Abscesso periamigdaliano / cervical",0,1],mas:["Mastoidite / celulite orbitária",0,1]},
 dm(x,add){ if(x.id!=null){ if(x.id<15){add("far",1,"idade < 15 (McIsaac +1)");} else if(x.id>=45){add("far",-1,"idade ≥ 45 (McIsaac −1)");} } if(x.V.tax!=null&&x.V.tax>=38) add("far",1,"Tax ≥ 38 (McIsaac)"); },
 w:{qx:W("Define o foco e qual escore usar (McIsaac na garganta, otoscopia no ouvido, critérios de sinusite bacteriana na face).",{"garganta":"Aplicar McIsaac: febre, ausência de tosse, exsudato, linfonodo cervical anterior e idade.","face/nariz":"Sinusite bacteriana só se > 10 dias, dupla piora ou quadro grave (IDSA 2012).","coriza/tosse":"Coriza e tosse favorecem viral — antibiótico não indicado."},{"garganta":{far:1},"ouvido":{oma:2,ote:2,vir:-1},"face/nariz":{sin:2},"coriza/tosse":{vir:2}}),
  dur:W("IVAS viral melhora em 7–10 dias. Sinusite bacteriana: > 10 dias sem melhora.",{"> 14 d":"Sintoma prolongado: sinusite bacteriana/crônica, alergia, refluxo."},{"1 d":{vir:1},"2 d":{vir:1},"> 14 d":{sin:2,vir:-2},"7 d":{sin:1}}),
  feb:Y("Febre é 1 ponto do McIsaac e torna OMA/sinusite bacteriana mais prováveis.","Pesa a favor de bacteriana (estreptococo, OMA).","Contra estreptococo.",{far:1,oma:1},{far:-1}),
  tos:Y("Tosse é o melhor dado CONTRA estreptococo (McIsaac dá ponto na ausência).","Tosse sugere viral.","Ausência de tosse soma 1 ponto no McIsaac.",{vir:2,far:-1},{far:1}),
  cor:Y("Coriza sugere vírus (rinofaringite).","Favorece viral.","—",{vir:2,far:-1}),
  sec:Y("Secreção purulenta isolada NÃO diferencia viral de bacteriana; otorreia sugere OMA perfurada ou otite externa.","Avaliar otoscopia e duração.","—",{sin:1,ote:1,oma:1}),
  bif:Y("Dupla piora (melhorou e piorou de novo) é critério de sinusite bacteriana (IDSA 2012).","Sinusite bacteriana: amoxicilina-clavulanato.","—",{sin:3}),
  tri:Y("Trismo, sialorreia e voz abafada são sinais de abscesso periamigdaliano/profundo.","Abscesso: avaliação do otorrino/drenagem; TC cervical se dúvida.","Pesa contra abscesso.",{abs:4},{abs:-1}),
  ede:Y("Edema periorbitário na sinusite = celulite orbitária (emergência).","Avaliar dor à movimentação ocular, proptose e visão: TC e ATB EV.","—",{mas:4}),
  ret:Y("Dor/abaulamento retroauricular com OMA = mastoidite.","Mastoidite: ATB EV e TC.","—",{mas:4}),
  imu:Y("DM/imunossupressão: otite externa maligna (Pseudomonas) e infecções mais graves.","Otite externa com dor intensa no diabético: pensar em maligna.","—",{ote:1,mas:1}),
  exs:Y("Exsudato amigdaliano soma 1 ponto no McIsaac.","Pesa a favor de estreptococo.","—",{far:1}),
  lin:Y("Linfonodo cervical anterior doloroso soma 1 ponto no McIsaac.","Pesa a favor de estreptococo.","—",{far:1}),
  abau:Y("Abaulamento de palato com desvio de úvula confirma abscesso periamigdaliano.","Drenagem por otorrino.","—",{abs:5}),
  tim:Y("Membrana timpânica abaulada é o achado que confirma OMA (AAP 2013).","OMA: amoxicilina (ou observação se leve).","Sem abaulamento, OMA improvável.",{oma:4},{oma:-2})},
 ex:[["Teste rápido para estreptococo",(c)=>c.far>=3?"c":null,"McIsaac 2–3: confirma antes de dar antibiótico.","McIsaac ≤ 1: não testar nem tratar.","IDSA faringite 2012"],
  ["TC de seios da face / órbitas",(c)=>c.mas>=3?"p":null,"Suspeita de complicação (celulite orbitária, mastoidite).","Sinusite não complicada não precisa de imagem.","IDSA 2012"],
  ["RX de seios da face",(c)=>c.sin>=1?"n":null,"—","Não diferencia viral de bacteriana: não pedir.","IDSA 2012; Choosing Wisely"]]});
R("diar",{reg:[],H:{vir:["Gastroenterite viral",2],bac:["Diarreia bacteriana invasiva (disenteria)",0],toxi:["Toxinfecção alimentar",0],cdi:["C. difficile",0],abd:["Abdome agudo (apendicite, obstrução)",0,1],des:["Desidratação moderada/grave",0,1],gest:["Gestação / hiperêmese",0]},
 dm(x,add,al){ if(x.id!=null&&x.id>=65){ add("des",1,"idade ≥ 65"); al.push("Idoso: desidratação e IRA pré-renal mais frequentes; checar creatinina e K⁺."); } if(x.V.pas!=null&&x.V.pas<90) add("des",3,"PAS < 90"); if(x.V.fc!=null&&x.V.fc>=110) add("des",1,"FC ≥ 110"); },
 w:{qx:W("Vômitos isolados (sem diarreia) exigem pensar fora do intestino: abdome agudo, gestação, CAD, AVC, IAM, intoxicação.",{"vômitos":"Vômito isolado: β-hCG, glicemia e exame abdominal/neurológico."},{"vômitos":{abd:1,gest:1,vir:-1},"diarreia e vômitos":{vir:1,toxi:1}}),
  dur:W("A maioria das diarreias agudas dura < 7 dias; > 14 dias é persistente (parasitas, C. difficile, má absorção).",{"> 14 d":"Diarreia persistente: parasitológico e investigação."},{"horas":{toxi:2},"1 d":{toxi:1,vir:1},"> 14 d":{vir:-2,cdi:1}}),
  eva:W("O volume define o risco de desidratação.",{"> 10":"Alto risco de desidratação."},{"> 10":{des:2},"6–10":{des:1}}),
  san:Y("Sangue nas fezes = disenteria (Shigella, Campylobacter, Salmonella, E. coli): muda a conduta (antibiótico em casos selecionados).","Disenteria: coprocultura se grave; ATB se febre/toxemia (azitromicina/cipro).","Pesa contra bacteriana invasiva.",{bac:4},{bac:-1}),
  feb:Y("Febre alta com diarreia sugere invasiva; febre com vômitos sem diarreia, outras causas.","—","—",{bac:1,vir:1}),
  dor:Y("Dor forte ou localizada NÃO é típica de gastroenterite: pense em apendicite, obstrução, isquemia mesentérica.","Exame abdominal cuidadoso; exames conforme suspeita.","—",{abd:3}),
  ace:Y("Capacidade de beber define se a reidratação pode ser oral ou precisa ser EV.","Não tolera VO: hidratação EV e antiemético.","Hidratação oral.",{des:2},{}),
  ton:Y("Tontura postural e oligúria indicam desidratação importante.","Hidratação EV; creatinina e eletrólitos.","—",{des:3}),
  atb:Y("Antibiótico/internação recente é o principal fator de risco para C. difficile.","Pesquisa de toxina de C. difficile se ≥ 3 evacuações/dia.","—",{cdi:4}),
  alim:Y("Vários casos após o mesmo alimento sugerem toxinfecção (S. aureus/B. cereus: início em 1–6 h).","Notificar surto.","—",{toxi:3}),
  via:Y("Viagem/água não tratada: giárdia, amebíase, cólera, E. coli enterotoxigênica.","Parasitológico se persistente.","—",{bac:1}),
  ges:Y("Vômitos na mulher em idade fértil: gestação até prova em contrário.","β-hCG.","—",{gest:4}),
  imu:Y("Imunossupressão/fragilidade/DRC: menor reserva e maior risco de complicação.","Limiar baixo para exames e observação.","—",{des:1,bac:1}),
  muc:Y("Mucosas secas, TEC lento e hipotensão postural confirmam desidratação.","Hidratação EV.","Desidratação leve/ausente: TRO.",{des:3},{des:-1}),
  per:Y("Irritação peritoneal = abdome cirúrgico, não gastroenterite.","Cirurgia geral.","—",{abd:5})},
 ex:[["Creatinina, ureia, Na⁺, K⁺",(c)=>c.des>=3?"p":null,"Desidratação moderada/grave, idoso ou vômitos persistentes.","Gastroenterite leve: não pedir.","IDSA diarreia 2017"],
  ["β-hCG",(c,v,x)=>x.sx==="M"?null:(c.gest>=2?"p":"c"),"Vômitos em idade fértil.","","—"],
  ["Coprocultura",(c)=>c.bac>=4?"c":"n","Disenteria grave, febre alta, imunossuprimido ou surto.","Diarreia aquosa < 7 dias: não muda conduta.","IDSA 2017"],
  ["Toxina de C. difficile",(c)=>c.cdi>=3?"p":null,"ATB recente + ≥ 3 evacuações/dia.","","IDSA/SHEA 2021"],
  ["Hemograma / PCR / imagem",(c)=>c.abd>=3?"p":null,"Dor localizada/irritação peritoneal: investigar abdome agudo.","","—"]]});
R("pele",{reg:[],H:{urt:["Urticária",0],anaf:["Anafilaxia / angioedema",0,1],cel:["Celulite / erisipela",0],abs:["Abscesso",0],fas:["Fasciíte necrosante",0,1],zos:["Herpes-zóster",0],imp:["Impetigo",0],sjs:["Stevens-Johnson / NET",0,1],exa:["Exantema viral / farmacodermia",0]},
 dm(x,add){ if(x.V.pas!=null&&x.V.pas<90){ add("anaf",3,"hipotensão"); add("fas",1,"hipotensão"); } },
 w:{tip:W("O aspecto da lesão é o principal dado do diagnóstico dermatológico.",{"placas que coçam":"Urticária: lesões fugazes (< 24 h cada).","vermelhidão quente":"Celulite/erisipela: demarcar bordas.","nódulo com pus":"Abscesso: drenagem é o tratamento principal.","vesículas":"Agrupadas em dermátomo = zóster; disseminadas = varicela.","crostas melicéricas":"Impetigo."},{"placas que coçam":{urt:3},"vermelhidão quente":{cel:3},"nódulo com pus":{abs:4},"vesículas":{zos:2},"manchas":{exa:3},"crostas melicéricas":{imp:4}}),
  dur:W("Urticária aguda < 6 semanas; celulite progride em horas/dias.",{},{}),
  pru:Y("Prurido intenso favorece urticária/alergia; dor favorece infecção/zóster.","Pesa a favor de urticária.","—",{urt:1}),
  dor:Y("Dor local favorece infecção ou zóster; dor desproporcional ao aspecto = fasciíte.","—","—",{cel:1,abs:1,zos:1}),
  feb:Y("Febre com lesão cutânea: celulite/abscesso com repercussão, exantema viral ou SJS.","—","—",{cel:1,exa:1,sjs:1}),
  lab:Y("Angioedema exige avaliar a via aérea; sem urticária e com IECA = angioedema por bradicinina (não responde à adrenalina como a alergia).","Via aérea: observar estridor/voz.","—",{anaf:2}),
  res:Y("Acometimento de 2 sistemas após exposição = anafilaxia (WAO): adrenalina IM imediata.","ADRENALINA IM 0,5 mg.","Urticária isolada: anti-H1.",{anaf:5},{anaf:-2}),
  gat:Y("Gatilho identificado (fármaco, alimento, picada) orienta a evitação e o risco de recidiva.","Registrar alergia no prontuário.","—",{urt:1,anaf:1,sjs:1,exa:1}),
  muc:Y("Lesão de mucosa ou descolamento = Stevens-Johnson/NET: suspender o fármaco e internar.","SJS/NET: suspender o suspeito, regular para centro de queimados/UTI.","—",{sjs:5}),
  der:Y("Distribuição em dermátomo, unilateral, = herpes-zóster.","Antiviral até 72 h.","—",{zos:4}),
  ieca:Y("IECA causa angioedema bradicinérgico (sem urticária) — mesmo após anos de uso.","Suspender o IECA definitivamente.","—",{anaf:1}),
  dm:Y("DM/imunossupressão: infecções mais graves e fasciíte.","Limiar baixo para internar.","—",{cel:1,fas:1}),
  flu:Y("Flutuação define abscesso: drenar (antibiótico só se celulite associada/sistêmico).","Drenagem.","—",{abs:4}),
  crep:Y("Crepitação, necrose, bolhas hemorrágicas ou dor desproporcional = fasciíte necrosante (emergência cirúrgica).","Cirurgia imediata + ATB EV amplo.","—",{fas:6})},
 ex:[["Hemograma, PCR, CPK, creatinina, lactato",(c)=>c.fas>=3||c.sjs>=3?"p":(c.cel>=3?"c":null),"Suspeita de fasciíte, SJS ou celulite com repercussão sistêmica.","Celulite leve: não precisa de exames.","IDSA pele 2014"],
  ["USG de partes moles",(c)=>c.abs>=2&&c.cel>=2?"c":null,"Diferencia celulite de abscesso oculto.","","IDSA 2014"],
  ["Exames para urticária aguda",(c)=>c.urt>=3?"n":null,"—","Urticária aguda: não pedir exames de rotina.","EAACI 2022"]]});
R("olho",{reg:[],H:{conj:["Conjuntivite",2],glau:["Glaucoma agudo",0,1],uve:["Uveíte / ceratite",0,1],ce:["Corpo estranho / abrasão",0],hem:["Hemorragia subconjuntival",0]},
 dm(){},
 w:{lad:W("Bilateral sugere conjuntivite viral/alérgica; unilateral com dor sugere causa grave.",{},{"bilateral":{conj:2,glau:-1,uve:-1}}),
  dur:W("Instalação em horas com dor e baixa da visão é emergência; conjuntivite evolui em dias e melhora em 1–2 semanas.",{},{}),
  dor:Y("Dor ocular verdadeira (não ardor) é sinal de alarme: glaucoma, uveíte, ceratite.","Encaminhar ao oftalmologista.","Ardor/areia favorecem conjuntivite.",{glau:2,uve:2,ce:1,conj:-1},{conj:1}),
  vis:Y("Baixa da visão é o principal sinal de alarme do olho vermelho.","Oftalmologista com urgência.","—",{glau:2,uve:2,conj:-2}),
  fot:Y("Fotofobia sugere uveíte ou ceratite.","—","—",{uve:2,ce:1}),
  sec:Y("Secreção é típica de conjuntivite (purulenta = bacteriana; aquosa = viral).","Favorece conjuntivite.","—",{conj:2}),
  pru:Y("Prurido é o marcador da conjuntivite alérgica.","Conjuntivite alérgica: anti-histamínico tópico.","—",{conj:2}),
  hal:Y("Halos coloridos, cefaleia e vômitos com olho duro = glaucoma agudo.","Emergência: hipotensores oculares e oftalmologista.","—",{glau:5}),
  tra:Y("Trauma, corpo estranho ou solda: abrasão/ceratite actínica e corpo estranho intraocular.","Fluoresceína; eversão palpebral.","—",{ce:4}),
  len:Y("Lente de contato + olho vermelho doloroso = ceratite (Pseudomonas/acanthamoeba) até prova em contrário.","Suspender lente; oftalmologista.","—",{uve:3}),
  ivas:Y("Contato/IVAS reforça conjuntivite viral (adenovírus).","Medidas de contágio.","—",{conj:2}),
  cil:Y("Hiperemia concentrada ao redor da córnea (ciliar) indica doença grave; conjuntivite tem hiperemia periférica.","Pensar em uveíte/glaucoma/ceratite.","Hiperemia difusa favorece conjuntivite.",{glau:2,uve:2},{conj:1}),
  pup:Y("Pupila em média midríase fixa = glaucoma; miose = uveíte; córnea turva = glaucoma/ceratite.","Oftalmologista imediato.","—",{glau:3,uve:2}),
  flu:Y("Captação de fluoresceína identifica abrasão/úlcera de córnea (dendrítica = herpes).","Abrasão: pomada antibiótica; úlcera: oftalmologista.","—",{ce:3,uve:1})},
 ex:[["Teste de fluoresceína",(c)=>c.ce>=2||c.uve>=2?"p":null,"Trauma, corpo estranho, lente de contato ou dor.","","AAO"],
  ["Tonometria / avaliação oftalmológica urgente",(c)=>c.glau>=3||c.uve>=3?"p":null,"Suspeita de glaucoma agudo, uveíte ou ceratite.","Conjuntivite típica não precisa.","AAO PPP 2018"]]});
R("palp",{reg:[],H:{tsv:["TSV paroxística",0],fa:["Fibrilação / flutter atrial",0],ext:["Extrassístoles benignas",1],tv:["Arritmia ventricular",0,1],sin:["Taquicardia sinusal (ansiedade, febre, anemia, hipertireoidismo, estimulantes)",1],tep:["TEP / SCA (causa secundária)",0,1]},
 dm(x,add,al){ if(x.id!=null&&x.id>=65) add("fa",2,"idade ≥ 65"); if(x.V.pas!=null&&x.V.pas<90) al.push("Hipotensão com taquiarritmia = instável: cardioversão elétrica sincronizada."); },
 w:{dur:W("Episódio em curso permite registrar o ritmo: ECG AGORA é o exame decisivo.",{},{}),
  ini:W("Início e término súbitos sugerem TSV (reentrada); gradual sugere sinusal.",{"súbito":"Favorece TSV.","gradual":"Favorece taquicardia sinusal."},{"súbito":{tsv:3,sin:-1},"gradual":{sin:2}}),
  rit:W("Regular e rápida = TSV/flutter; irregular = FA; 'falhas' = extrassístoles.",{"irregular":"FA: CHA₂DS₂-VASc e anticoagulação.","falhas":"Extrassístoles: geralmente benignas."},{"regular":{tsv:2},"irregular":{fa:4},"falhas":{ext:4}}),
  sin:Y("Síncope com palpitação sugere arritmia grave (TV, bradi-taquicardia, WPW).","Monitorização, ECG e avaliação cardiológica.","—",{tv:3,fa:1}),
  dor:Y("Dor torácica: SCA como causa ou consequência da taquicardia.","Troponina e ECG seriado.","—",{tep:2,tv:1}),
  disp:Y("Dispneia: IC, TEP ou repercussão hemodinâmica.","—","—",{tep:1,fa:1}),
  esf:Y("Palpitação ao esforço sugere arritmia ventricular/cardiopatia estrutural.","Ecocardiograma/teste ergométrico.","—",{tv:2}),
  est:Y("Estimulantes causam taquicardia sinusal e precipitam FA/TSV.","Orientar suspensão.","—",{sin:2,fa:1}),
  tir:Y("Hipertireoidismo causa taquicardia sinusal e FA.","TSH.","—",{sin:1,fa:2}),
  ans:Y("Ansiedade/hiperventilação é causa comum, mas é diagnóstico de exclusão após ECG.","ECG normal + quadro típico: acolher e orientar.","—",{sin:2}),
  car:Y("Cardiopatia estrutural ou morte súbita familiar aumenta o risco de arritmia ventricular.","Cardiologista com prioridade.","—",{tv:3}),
  prev:Y("Episódios repetidos iguais sugerem TSV por reentrada.","Encaminhar para estudo eletrofisiológico.","—",{tsv:1}),
  irr:Y("Pulso irregularmente irregular = FA até prova em contrário.","ECG confirma.","—",{fa:4}),
  hip:Y("Instabilidade (hipotensão, má perfusão) muda a conduta: cardioversão elétrica.","Cardioversão sincronizada.","—",{tv:2,tsv:1,fa:1})},
 ex:[["ECG de 12 derivações (durante o sintoma)",(c)=>"p","Única forma de definir o ritmo; procurar pré-excitação, QT longo, Brugada.","","AHA/ACC"],
  ["TSH, eletrólitos (K⁺, Mg²⁺), hemograma",(c)=>c.fa>=3||c.sin>=2?"c":null,"FA nova ou taquicardia sinusal sem causa evidente.","","SBC FA 2016"],
  ["Troponina",(c)=>c.tep>=2?"p":null,"Dor torácica associada.","","—"]]});
R("pchoro",{reg:[],H:{col:["Cólica do lactente (funcional)",1],inv:["Invaginação intestinal",0,1],itu:["ITU / infecção",0,1],oma:["Otite média",0],her:["Hérnia encarcerada / torção / torniquete",0,1],tnf:["Trauma não acidental",0,1],aplv:["Refluxo/APLV",0]},
 dm(){},
 w:{dur:W("Cólica dura semanas com bom estado entre as crises; quadro agudo de horas exige causa orgânica.",{"horas":"Quadro agudo: procurar causa orgânica antes de rotular como cólica."},{"horas":{inv:1,her:1,col:-1}}),
  pad:W("Crises súbitas com palidez e letargia entre elas = invaginação; fim de tarde em lactente que ganha peso = cólica.",{"crises súbitas":"Invaginação: USG.","contínuo":"Choro contínuo inconsolável: procurar dor (fratura, torniquete, hérnia, meningite)."},{"fim de tarde":{col:3},"crises súbitas":{inv:3},"contínuo":{her:2,itu:1,tnf:1,col:-1}}),
  feb:Y("Febre afasta cólica: buscar ITU, OMA, meningite.","Lactente < 3 meses febril: protocolo de lactente febril.","—",{itu:3,oma:1,col:-2}),
  mam:Y("Cólica não altera a aceitação alimentar: recusa sugere doença orgânica.","Investigar infecção/obstrução.","Favorece cólica.",{col:-2,itu:1,inv:1},{col:1}),
  vom:Y("Vômitos persistentes são sinal de alerta.","—","—",{inv:1,aplv:1,col:-1}),
  verd:Y("Vômito bilioso = obstrução intestinal (volvo/invaginação) até prova em contrário.","Emergência cirúrgica.","—",{inv:3,her:1}),
  san:Y("Fezes em geleia de framboesa = invaginação; sangue raiado com boa saúde = APLV/fissura.","—","—",{inv:3,aplv:1}),
  let:Y("Letargia entre as crises é típica da invaginação e de sepse/meningite.","—","—",{inv:2,itu:1}),
  pes:Y("Bom ganho de peso é condição para o diagnóstico de cólica.","Ganho ruim: investigar refluxo, APLV, infecção.","Favorece cólica.",{aplv:2,col:-2},{col:1}),
  tra:Y("História incompatível, trauma em lactente que não anda: considerar maus-tratos.","Exame completo, RX/fundoscopia conforme caso, notificar.","—",{tnf:4}),
  her:Y("Hérnia endurecida ou testículo doloroso = encarceramento/torção.","Cirurgia pediátrica.","—",{her:5}),
  tim:Y("OMA é causa comum de irritabilidade.","Tratar OMA.","—",{oma:4}),
  fio:Y("Torniquete de cabelo causa choro inconsolável súbito.","Remover o fio.","—",{her:4}),
  equi:Y("Equimose em lactente que não anda é sinal de maus-tratos.","Investigação e notificação ao Conselho Tutelar.","—",{tnf:5})},
 ex:[["EAS + urocultura",(c)=>c.itu>=2?"p":null,"Febre ou mau estado geral sem foco.","Cólica típica: não pedir.","SBP ITU"],
  ["USG de abdome",(c)=>c.inv>=3?"p":null,"Suspeita de invaginação.","","—"],
  ["Exames para cólica típica",(c)=>c.col>=3&&c.inv<2&&c.itu<2?"n":null,"—","Lactente ganhando peso, sem febre e exame normal: nenhum exame.","Roma IV"]]});
// ---------- queixas que já existiam (sem raciocínio) ----------
R("tont",{reg:[],H:{vppb:["VPPB",1],neu:["Neurite vestibular",0],men:["Doença de Ménière / labirintite",0],avc:["AVC de circulação posterior",0,1],pre:["Pré-síncope (hipotensão, arritmia, anemia)",0,1],des:["Desequilíbrio (multifatorial, medicamentos)",0]},
 dm(x,add){ if(x.id!=null&&x.id>=60) add("avc",1,"idade ≥ 60"); if(x.V.pas!=null&&x.V.pas<90) add("pre",2,"hipotensão"); },
 w:{dur:W("Episódios de segundos = VPPB; contínua por dias = neurite vestibular ou AVC (síndrome vestibular aguda).",{},{"1 d":{neu:1,avc:1},"2 d":{neu:1,avc:1},"> 14 d":{des:2}}),
  tip:W("Separar vertigem (rotatória) de pré-síncope (vai desmaiar) e desequilíbrio muda toda a investigação.",{"pré-síncope":"Investigar causas cardiovasculares: PA postural, ECG, Hb.","desequilíbrio":"Rever medicamentos, neuropatia, visão."},{"rotatória":{vppb:1,neu:1,men:1},"pré-síncope":{pre:4,vppb:-2},"desequilíbrio":{des:3,avc:1}}),
  pad:W("Posicional (segundos ao virar na cama) = VPPB; contínua = síndrome vestibular aguda (HINTS); episódica com sintomas auditivos = Ménière.",{"posicional":"Dix-Hallpike e manobra de Epley.","contínua":"Aplicar HINTS (impulso cefálico, nistagmo, skew)."},{"posicional":{vppb:4},"contínua":{neu:2,avc:2,vppb:-2},"episódica":{men:2}}),
  nau:Y("Náuseas acompanham qualquer vertigem — não diferencia.","—","—",{}),
  aud:Y("Zumbido/perda auditiva sugere Ménière ou labirintite (e AICA no AVC).","Audiometria/otorrino.","—",{men:3}),
  cef:Y("Cefaleia ou cervicalgia súbita com vertigem = dissecção vertebral/AVC.","TC/angio-TC.","—",{avc:3}),
  neu:Y("Os 5 'D' (diplopia, disartria, disfagia, déficit, dismetria) = AVC de fossa posterior.","Protocolo de AVC.","Pesa contra AVC.",{avc:5},{avc:-1}),
  and:Y("Incapacidade de andar sozinho na síndrome vestibular aguda sugere AVC cerebelar.","—","—",{avc:2}),
  ivas:Y("IVAS prévia reforça neurite vestibular.","—","—",{neu:2}),
  risc:Y("Fatores de risco vascular aumentam a probabilidade de AVC (ABCD2-like).","Limiar menor para imagem.","—",{avc:1})},
 ex:[["Dix-Hallpike",(c)=>c.vppb>=3?"p":null,"Confirma VPPB e orienta Epley.","","AAO-HNS 2017"],
  ["HINTS",(c)=>c.neu>=2||c.avc>=2?"p":null,"Síndrome vestibular aguda: HINTS central > RM precoce.","","Kattah 2009"],
  ["TC de crânio",(c)=>c.avc>=4?"c":(c.vppb>=3?"n":null),"Suspeita de AVC (sensibilidade baixa para fossa posterior; RM é melhor).","VPPB típica: não pedir imagem.","AAO-HNS 2017"],
  ["ECG, glicemia, Hb, PA postural",(c)=>c.pre>=3?"p":null,"Pré-síncope.","","ESC síncope 2018"]]});
R("tce",{reg:[],H:{lev:["TCE leve sem lesão",2],hem:["Lesão intracraniana (hematoma/contusão)",0,1],cerv:["Lesão de coluna cervical",0,1]},
 dm(x,add){ if(x.id!=null&&x.id>=65) add("hem",2,"idade ≥ 65 (Canadian CT Head)"); },
 w:{dur:W("Piora após intervalo lúcido sugere hematoma epidural.",{},{}),
  mec:W("Mecanismo perigoso (atropelamento, ejeção, queda > 1 m ou 5 degraus) é critério da regra canadense.",{"queda > 1 m":"Mecanismo perigoso: TC.","atropelamento":"Mecanismo perigoso: TC.","moto":"Mecanismo de alta energia."},{"queda > 1 m":{hem:2,cerv:1},"atropelamento":{hem:2,cerv:2},"moto":{hem:1,cerv:1},"auto":{cerv:1}}),
  pc:Y("Perda de consciência define TCE leve com indicação de aplicar a regra canadense.","—","—",{hem:1}),
  amn:Y("Amnésia retrógrada > 30 min é critério da regra canadense.","—","—",{hem:1}),
  vom:Y("≥ 2 episódios de vômito = alto risco (regra canadense).","TC de crânio.","—",{hem:3}),
  cef:Y("Cefaleia progressiva sugere lesão em expansão.","—","—",{hem:1}),
  conv:Y("Convulsão pós-trauma indica TC.","TC.","—",{hem:3}),
  cerv:Y("Dor cervical após trauma: aplicar NEXUS/regra canadense de coluna antes de liberar o colar.","Imobilizar e avaliar imagem.","—",{cerv:4}),
  aco:Y("Anticoagulante/antiagregante: TC mesmo com exame normal (NICE 2023).","TC e observação.","—",{hem:4}),
  alc:Y("Álcool/drogas prejudicam o exame neurológico — não atribuir rebaixamento só à intoxicação.","Observação seriada; TC se Glasgow não melhorar.","—",{hem:1})},
 ex:[["TC de crânio sem contraste",(c,v,x,rg)=>{ const r=rg&&rg.CCHR; if(r) return r.cor==="r"||r.cor==="y"?"p":r.cor==="g"?"n":"c"; return c.hem>=3?"p":"c"; },"Critério de alto/médio risco (Canadian CT Head) ou anticoagulado.","Regra canadense negativa: não pedir.","Stiell 2001; NICE 2023"],
  ["Imagem de coluna cervical",(c)=>c.cerv>=3?"p":null,"NEXUS/regra canadense positiva.","NEXUS negativo: liberar clinicamente.","NEXUS; Stiell 2001"]]});
R("uro",{reg:[],H:{cis:["Cistite não complicada",1],pie:["Pielonefrite",0,1],lit:["Cólica renal / litíase",0],obs:["Pielonefrite obstrutiva / sepse urinária",0,1],vag:["Vaginite / IST",0],ges:["ITU na gestação",0]},
 dm(x,add){ if(x.V.tax!=null&&x.V.tax>=37.8) add("pie",2,"Tax ≥ 37,8"); if(x.V.pas!=null&&x.V.pas<90) add("obs",3,"hipotensão"); if(x.sx==="M") add("cis",-1,"homem (ITU é sempre complicada)"); },
 w:{qx:W("A queixa principal separa cistite (disúria), cólica renal (dor em cólica) e pielonefrite (dor lombar + febre).",{},{"disúria":{cis:2},"cólica lombar":{lit:4},"dor lombar":{pie:1,lit:1}}),
  dur:W("Disúria há poucos dias = cistite; sintomas > 7 dias ou recorrentes sugerem ITU complicada ou outro diagnóstico.",{},{}),
  urg:Y("Disúria + urgência sem corrimento: probabilidade de cistite > 90% (JAMA 2002).","Cistite: tratar sem urocultura se não complicada.","—",{cis:2}),
  feb:Y("Febre/calafrios = infecção alta (pielonefrite) — muda antibiótico e duração.","Pielonefrite: urocultura e ATB de 7–14 dias.","Pesa contra pielonefrite.",{pie:3,obs:1,cis:-1},{pie:-1}),
  lom:Y("Dor lombar com sintomas urinários = pielonefrite; em cólica sem febre = litíase.","—","—",{pie:2,lit:1}),
  hem:Y("Hematúria ocorre em cistite e em litíase.","—","—",{lit:1,cis:1}),
  vom:Y("Vômitos que impedem a via oral indicam internação/ATB EV na pielonefrite.","ATB parenteral.","—",{pie:1,obs:1}),
  corr:Y("Corrimento vaginal reduz muito a chance de cistite: pensar em vaginite/IST.","Exame especular.","—",{vag:4,cis:-2}),
  anu:Y("Oligúria/anúria com cólica = obstrução (rim único, bilateral) ou IRA.","Urgência urológica.","—",{obs:3}),
  ges:Y("Gestante: bacteriúria sempre tratada; pielonefrite = internação.","Urocultura e ATB seguro na gestação.","—",{ges:5}),
  comp:Y("DM, imunossupressão, sonda ou cálculo tornam a ITU complicada.","Urocultura e ATB de espectro maior.","—",{obs:1,pie:1}),
  rec:Y("ATB recente/ITU de repetição: maior chance de resistência.","Urocultura obrigatória.","—",{pie:1})},
 ex:[["Urocultura",(c)=>c.pie>=2||c.ges>=3||c.obs>=2?"p":(c.cis>=3?"n":"c"),"Pielonefrite, gestante, homem, ITU complicada ou recorrente.","Cistite não complicada na mulher: não precisa.","IDSA 2011; SBU"],
  ["EAS",(c)=>c.cis>=3&&c.pie<2?"c":"p","Útil em dúvida diagnóstica.","Disúria + urgência sem corrimento: diagnóstico clínico.","—"],
  ["Creatinina, hemograma",(c)=>c.pie>=3||c.obs>=2?"p":null,"Pielonefrite/sepse.","","—"],
  ["USG / TC de vias urinárias",(c)=>c.obs>=3||(c.lit>=3&&c.pie>=2)?"p":(c.lit>=3?"c":null),"Cólica com febre, anúria, rim único ou dor refratária.","Cólica típica que melhora: pode ser ambulatorial.","EAU 2023"]]});
R("lomb",{reg:[],H:{mec:["Lombalgia mecânica inespecífica",2],rad:["Radiculopatia (hérnia discal)",0],cau:["Síndrome da cauda equina",0,1],inf:["Infecção (espondilodiscite/abscesso)",0,1],neo:["Neoplasia / fratura patológica",0,1],fra:["Fratura (osteoporótica/traumática)",0],ren:["Causa visceral (pielonefrite, litíase, aneurisma)",0,1]},
 dm(x,add){ if(x.id!=null){ if(x.id>=50) add("neo",1,"idade ≥ 50"); if(x.id>=65) add("ren",1,"idade ≥ 65 (aneurisma de aorta)"); } },
 w:{dur:W("> 6 semanas sem melhora ou progressiva exige investigação.",{"> 14 d":"Dor persistente: reavaliar bandeiras vermelhas."},{"> 14 d":{neo:1,inf:1}}),
  ini:W("Após esforço sugere mecânica; após trauma, fratura; espontânea em idoso, pensar em causa visceral/neoplásica.",{},{"após esforço":{mec:2},"após trauma":{fra:3},"espontâneo":{ren:1}}),
  irr:W("Irradiação abaixo do joelho em dermátomo = radiculopatia; até a coxa é referida.",{"abaixo do joelho":"Radiculopatia: Lasègue."},{"abaixo do joelho":{rad:3},"nádega/coxa":{rad:1}}),
  mec:Y("Piora ao movimento e melhora ao repouso = padrão mecânico.","Favorece mecânica.","Dor que não alivia ao repouso: bandeira vermelha.",{mec:2},{neo:2,inf:2,ren:1}),
  for:Y("Parestesia em dermátomo reforça radiculopatia.","—","—",{rad:2}),
  fra:Y("Fraqueza progressiva = déficit motor: imagem e especialista.","RM e neurocirurgia.","—",{rad:2,cau:1}),
  cau:Y("Retenção/incontinência ou anestesia em sela = cauda equina: RM de urgência.","Emergência neurocirúrgica.","Pesa contra cauda equina.",{cau:6},{cau:-1}),
  feb:Y("Febre + lombalgia: espondilodiscite, abscesso epidural ou pielonefrite.","—","—",{inf:3,ren:2}),
  pes:Y("Perda de peso e dor noturna são bandeiras vermelhas de neoplasia.","Investigação (VHS, imagem).","—",{neo:3}),
  uri:Y("Sintomas urinários sugerem causa renal.","EAS.","—",{ren:2}),
  can:Y("Câncer prévio é a bandeira vermelha mais forte para metástase.","Imagem.","—",{neo:4}),
  ost:Y("Osteoporose, corticoide ou > 70 anos: fratura por compressão mesmo com trauma mínimo.","RX de coluna.","—",{fra:3})},
 ex:[["Imagem de coluna (RX/RM)",(c)=>c.cau>=3||c.inf>=3||c.neo>=3?"p":(c.fra>=3?"c":(c.mec>=3?"n":null)),"Bandeiras vermelhas: RM (cauda equina, infecção, neoplasia); RX se fratura.","Lombalgia mecânica < 6 semanas: não pedir imagem.","ACP 2017; NICE NG59"],
  ["EAS",(c)=>c.ren>=2?"p":null,"Suspeita de causa urinária.","","—"],
  ["Hemograma, VHS/PCR",(c)=>c.inf>=2||c.neo>=2?"p":null,"Suspeita de infecção ou neoplasia.","","—"]]});
R("membro",{reg:[],H:{con:["Contusão / entorse",2],fra:["Fratura",0],lux:["Luxação",0],sca:["Síndrome compartimental",0,1],neu:["Lesão neurovascular",0,1]},
 dm(){},
 w:{seg:W("Define a regra a aplicar: Ottawa (tornozelo/pé/joelho), escafoide (punho), cotovelo (extensão).",{"tornozelo":"Regras de Ottawa.","joelho":"Regra de Ottawa para joelho.","punho":"Dor na tabaqueira = tratar como escafoide."},{}),
  lad:W("Comparar com o lado contralateral ajuda a detectar edema e deformidade sutis.",{},{}), dur:W("Lesão recente com edema progressivo exige reavaliar perfusão; dor que piora com o tempo é alerta de síndrome compartimental.",{},{}),
  mec:W("O mecanismo sugere a lesão (queda sobre a mão = rádio distal/escafoide; torção = entorse; esmagamento = compartimental).",{"esmagamento":"Risco de síndrome compartimental."},{"queda sobre a mão":{fra:2},"torção":{con:2},"trauma direto":{fra:1,con:1},"esmagamento":{sca:2,fra:2}}),
  dor:Y("Dor intensa isolada não confirma fratura, mas orienta analgesia.","—","—",{fra:1}),
  ede:Y("Edema importante aumenta a chance de fratura/lesão ligamentar.","—","—",{fra:1}),
  def:Y("Deformidade = fratura ou luxação: imobilizar, checar pulso e redução.","RX e redução.","—",{fra:3,lux:3}),
  apo:Y("Não conseguir apoiar/dar 4 passos é critério de Ottawa.","RX.","Favorece contusão/entorse.",{fra:2},{con:1,fra:-1}),
  fer:Y("Ferida sobre a fratura = fratura exposta: ATB EV e ortopedia.","Cefazolina EV, tétano.","—",{fra:1}),
  dorm:Y("Dormência/formigamento distal: lesão nervosa ou compartimental.","Exame neurovascular seriado.","—",{neu:3,sca:1}),
  desp:Y("Dor desproporcional e crescente (piora ao estiramento passivo) = síndrome compartimental.","Retirar curativos/gesso, ortopedia urgente.","—",{sca:5}),
  tet:Y("Vacina antitetânica define a profilaxia se houver ferida.","—","Vacinação incompleta: dT ± SAT/IGHAT conforme ferimento.",{},{})},
 ex:[["RX do segmento",(c)=>c.fra>=2||c.lux>=2?"p":(c.con>=3?"n":"c"),"Regra de Ottawa positiva, deformidade ou incapacidade funcional.","Ottawa negativa: não pedir RX.","Stiell 1992/1995"],
  ["Medida de pressão compartimental / ortopedia urgente",(c)=>c.sca>=3?"p":null,"Suspeita de síndrome compartimental.","","BOAST"]]});
R("sincope",{reg:[],H:{vv:["Síncope vasovagal (reflexa)",1],ort:["Hipotensão ortostática / hipovolemia",0],car:["Síncope cardíaca (arritmia/estrutural)",0,1],hem:["Sangramento oculto",0,1],conv:["Crise convulsiva",0],tep:["TEP / SCA / dissecção",0,1]},
 dm(x,add){ if(x.id!=null&&x.id>=60) add("car",1,"idade ≥ 60"); if(x.V.pas!=null&&x.V.pas<90) add("hem",1,"PAS < 90"); },
 w:{dur:W("Síncope recente com sintomas persistentes (dor, dispneia, palpitação) sugere causa ativa e grave.",{},{}),
  cir:W("A circunstância é o dado mais útil: em pé/calor/emoção = vasovagal; ao levantar = ortostática; ao esforço ou deitado = cardíaca.",{"esforço":"Síncope ao esforço = alto risco (estenose aórtica, CMH, arritmia).","deitado":"Síncope deitado sugere arritmia."},{"em pé/calor":{vv:2},"dor/emoção":{vv:3},"tosse/micção":{vv:2},"ao levantar":{ort:3},"esforço":{car:4},"deitado":{car:3}}),
  tem:W("Síncope dura segundos; > 5 min de inconsciência sugere outra causa (convulsão, AVC, hipoglicemia).",{"> 5 min":"Não é síncope típica."},{"> 5 min":{conv:2}}),
  pro:Y("Pródromo (calor, náusea, visão turva) é típico de vasovagal.","Favorece reflexa.","Sem pródromo: risco de causa cardíaca.",{vv:2},{car:2}),
  palp:Y("Palpitação antes do desmaio = arritmia.","ECG e monitorização.","—",{car:3}),
  dor:Y("Dor torácica/dispneia: SCA, TEP, dissecção, estenose aórtica.","Troponina, ECG; considerar angio-TC.","—",{tep:3,car:1}),
  aba:Y("Abalos breves ocorrem na síncope; mordedura lateral de língua e confusão prolongada sugerem convulsão.","Investigar crise epiléptica.","—",{conv:3}),
  tra:Y("Trauma sem defesa sugere perda súbita (cardíaca).","Avaliar lesões.","—",{car:1}),
  san:Y("Melena/sangramento: hipovolemia por hemorragia digestiva.","Hb, toque retal.","—",{hem:4}),
  car:Y("Cardiopatia conhecida ou morte súbita familiar = alto risco (ESC 2018).","Internação/monitorização.","—",{car:3}),
  med:Y("Anti-hipertensivos/diuréticos causam hipotensão ortostática.","Rever doses.","—",{ort:2})},
 ex:[["ECG de 12 derivações",(c)=>"p","Obrigatório em toda síncope (BAV, QT longo, Brugada, WPW, isquemia).","","ESC síncope 2018"],
  ["PA em decúbito e em pé",(c)=>c.ort>=2?"p":"c","Confirma hipotensão ortostática.","","ESC 2018"],
  ["Hemograma / toque retal",(c)=>c.hem>=2?"p":null,"Suspeita de sangramento.","","—"],
  ["Troponina, D-dímero, ecocardiograma",(c)=>c.car>=3||c.tep>=2?"c":(c.vv>=3?"n":null),"Suspeita cardíaca/TEP.","Vasovagal típica com ECG normal: não pedir.","ESC 2018; Canadian Syncope Risk Score"]]});
R("pa",{reg:[],H:{urg:["PA elevada sem lesão aguda (urgência/HAS não controlada)",2],emer:["Emergência hipertensiva (lesão de órgão-alvo)",0,1],sec:["Elevação reativa (dor, ansiedade)",1],pre:["Pré-eclâmpsia",0,1]},
 dm(){},
 w:{ond:W("Medida isolada em farmácia/casa precisa ser confirmada em repouso.",{},{"em casa":{sec:1},"farmácia":{sec:1}}),
  dur:W("PA elevada há dias sem sintomas é HAS não controlada, não emergência: reintroduzir/ajustar o tratamento.",{},{}),
  cef:Y("Cefaleia isolada é comum e não define emergência; com vômitos/confusão sugere encefalopatia ou AVC.","—","—",{emer:1}),
  dor:Y("Dor torácica = SCA ou dissecção de aorta: emergência.","ECG, troponina; PA nos dois braços.","—",{emer:4}),
  disp:Y("Dispneia: edema agudo de pulmão.","—","—",{emer:3}),
  neu:Y("Déficit, confusão ou convulsão = AVC/encefalopatia hipertensiva.","TC de crânio; protocolo de AVC.","—",{emer:5}),
  vis:Y("Alteração visual: retinopatia grave, encefalopatia posterior ou pré-eclâmpsia.","Fundo de olho se possível.","—",{emer:2,pre:1}),
  epi:Y("Epistaxe raramente é emergência hipertensiva: tratar a epistaxe e a dor.","—","—",{sec:1}),
  oli:Y("Oligúria: lesão renal aguda (emergência).","Creatinina e EAS.","—",{emer:2}),
  ans:Y("Dor ou ansiedade elevam a PA: tratar a causa e remedir antes de baixar a PA.","Analgesia/repouso e remedir em 30 min.","—",{sec:3}),
  has:Y("HAS conhecida com má adesão é a causa mais comum.","—","—",{urg:1}),
  ade:Y("Suspensão da medicação: reintroduzir o esquema (não precisa baixar rápido).","Reintroduzir e reavaliar na UBS em 1 semana.","—",{urg:2}),
  ges:Y("Gestante ≥ 20 semanas com PA ≥ 140/90 = pré-eclâmpsia até prova em contrário.","Proteinúria, plaquetas, TGO, creatinina; MgSO₄ se grave.","—",{pre:5})},
 ex:[["ECG, creatinina, EAS",(c)=>c.emer>=2?"p":(c.urg>=2&&c.emer<1?"n":null),"Sintomas de lesão de órgão-alvo.","PA elevada assintomática: não pedir exames na emergência.","ACEP 2013; SBC Diretriz HAS 2020"],
  ["TC de crânio",(c)=>c.emer>=4?"c":null,"Déficit, confusão ou convulsão.","","—"],
  ["Proteinúria, plaquetas, TGO/TGP, creatinina",(c)=>c.pre>=3?"p":null,"Gestante com PA elevada.","","FEBRASGO 2023"]]});
// ---------- pediatria ----------
R("pfebre",{reg:[],H:{vir:["Infecção viral",2],itu:["ITU",0],oma:["Otite média",0],far:["Faringoamigdalite",0],pnm:["Pneumonia",0],ibg:["Infecção bacteriana grave (meningite/sepse)",0,1],den:["Dengue / arbovirose",0],kaw:["Kawasaki / febre prolongada",0]},
 dm(){},
 w:{dur:W("Febre > 5 dias: pensar em Kawasaki, ITU, pneumonia oculta.",{"5 d":"≥ 5 dias: avaliar critérios de Kawasaki.","7 d":"≥ 5 dias: avaliar critérios de Kawasaki."},{"5 d":{kaw:2,vir:-1},"7 d":{kaw:2,vir:-1},"> 14 d":{kaw:2}}),
  tem:W("Temperatura alta isolada não define gravidade; > 39 °C sem foco em < 3 anos: EAS.",{},{"> 39":{itu:1,ibg:1}}),
  resp:Y("Boa resposta ao antitérmico NÃO exclui doença grave (mito).","—","—",{}),
  ati:Y("Criança ativa entre os picos é o melhor sinal tranquilizador.","Favorece viral.","Sonolenta/irritada mesmo sem febre: alarme.",{vir:2},{ibg:3}),
  ace:Y("Aceitação de líquidos define risco de desidratação.","—","Recusa: hidratação supervisionada.",{},{ibg:1}),
  diu:Y("Diurese preservada = hidratação adequada.","—","Diurese reduzida: desidratação.",{},{ibg:1}),
  tos:Y("Tosse/coriza indicam foco respiratório (viral na maioria).","—","—",{vir:2,pnm:1}),
  vom:Y("Vômitos sem diarreia: ITU, meningite, OMA.","—","—",{itu:1,ibg:1}),
  diar:Y("Diarreia indica gastroenterite.","—","—",{vir:1}),
  oto:Y("Dor de ouvido: otoscopia.","—","—",{oma:3}),
  gar:Y("Dor de garganta: estreptococo se > 3 anos sem coriza.","—","—",{far:3}),
  man:Y("Exantema: viral, dengue ou escarlatina.","—","—",{den:1,vir:1}),
  pet:Y("Petéquias com febre = meningococcemia até prova em contrário.","Ceftriaxona imediata.","—",{ibg:5}),
  con:Y("Convulsão, sonolência ou irritabilidade = sinais de alarme (meningite).","LCR conforme estabilidade.","—",{ibg:4}),
  vac:Y("Vacinação incompleta aumenta risco de bacteremia oculta (pneumococo/Hib).","Limiar menor para hemograma.","—",{},{ibg:1})},
 ex:[["EAS + urocultura",(c)=>c.itu>=1||c.vir<2?"c":null,"< 3 anos com febre sem foco: ITU é a principal causa bacteriana.","Foco viral claro em criança ativa: não pedir.","SBP; AAP 2016"],
  ["Hemograma, PCR",(c)=>c.ibg>=2||c.kaw>=2?"p":(c.vir>=3?"n":null),"Mau estado geral, febre prolongada ou sem foco > 39 °C.","Criança ativa com foco viral: não pedir.","NICE NG143"],
  ["RX de tórax",(c)=>c.pnm>=2?"c":null,"Taquipneia ou hipoxemia.","Tosse sem taquipneia: não pedir.","SBP PAC"]]});
R("presp",{reg:[],H:{ivas:["IVAS viral",2],bron:["Bronquiolite",0],asma:["Crise de asma / sibilância",0],pnm:["Pneumonia",0],crupe:["Laringite (crupe)",0],ce:["Corpo estranho aspirado",0,1],coq:["Coqueluche",0]},
 dm(){},
 w:{dur:W("Tosse > 14 dias: coqueluche, asma, sinusite, corpo estranho.",{"> 14 d":"Tosse persistente: investigar."},{"> 14 d":{coq:2,asma:1,ce:1}}),
  tip:W("O tipo de tosse sugere o diagnóstico (rouca = crupe; em crises com guincho = coqueluche).",{"rouca":"Crupe: dexametasona.","em crises":"Coqueluche: azitromicina e notificação."},{"rouca":{crupe:4},"em crises":{coq:4},"produtiva":{pnm:1}}),
  cor:Y("Coriza: pródromo viral (bronquiolite, IVAS, crupe).","—","—",{ivas:2,bron:1}),
  feb:Y("Febre alta + taquipneia sugere pneumonia.","—","—",{pnm:2}),
  chi:Y("Sibilância: < 2 anos 1º episódio = bronquiolite; recorrente = asma.","—","—",{bron:2,asma:2}),
  can:Y("Taquipneia é o melhor preditor de pneumonia (OMS).","Contar FR em 1 minuto e SpO₂.","Sem taquipneia, pneumonia improvável.",{pnm:3},{pnm:-2}),
  gem:Y("Gemência, cianose ou apneia = gravidade: O₂ e internação.","Internação.","—",{bron:1,pnm:1}),
  ace:Y("Aceitação < 50% indica internação na bronquiolite.","—","Recusa: avaliar internação.",{},{bron:1}),
  eng:Y("Início súbito após engasgo = corpo estranho até prova em contrário.","Broncoscopia.","—",{ce:5}),
  pri:Y("1º episódio de sibilância em < 2 anos = bronquiolite (não usar broncodilatador de rotina — SBP).","Bronquiolite.","Recorrente: asma.",{bron:3},{asma:2}),
  asm:Y("Asma conhecida: tratar como crise (salbutamol + corticoide).","—","—",{asma:3}),
  ris:Y("Prematuridade/cardiopatia: risco de bronquiolite grave.","Limiar menor para internação.","—",{bron:1})},
 ex:[["Oximetria",(c)=>"p","Define gravidade e necessidade de O₂.","","SBP"],
  ["RX de tórax",(c)=>c.pnm>=3||c.ce>=3?"p":(c.bron>=3||c.crupe>=3?"n":null),"Suspeita de pneumonia grave/complicada ou corpo estranho.","Bronquiolite e crupe típicos: não pedir.","SBP; AAP bronquiolite 2014"]]});
R("pgeca",{reg:[],H:{gec:["Gastroenterite viral",2],des:["Desidratação moderada/grave",0,1],dis:["Disenteria bacteriana",0],inv:["Invaginação / obstrução",0,1],sist:["Causa extraintestinal (ITU, OMA, meningite, CAD)",0,1]},
 dm(){},
 w:{qx:W("Vômitos sem diarreia: procurar causa fora do intestino.",{"vômitos":"Vômitos isolados: ITU, OMA, meningite, CAD, invaginação."},{"vômitos":{sist:2,gec:-1}}),
  dur:W("GECA viral dura 5–7 dias; > 14 dias é diarreia persistente (parasitas, intolerância, APLV).",{},{"> 14 d":{gec:-1}}),
  eva:W("Muitas evacuações aumentam a perda hídrica.",{},{"> 10":{des:2},"6–10":{des:1}}),
  vom:W("Vômitos frequentes dificultam a TRO (usar ondansetrona ≥ 6 meses).",{"vomita tudo":"Considerar ondansetrona e TRO fracionada."},{"vomita tudo":{des:2},"> 3":{des:1}}),
  ace:Y("Aceitação de líquidos define o plano de hidratação.","Plano A/B.","Recusa: Plano B supervisionado ou C.",{},{des:2}),
  diu:Y("Diurese reduzida = desidratação.","—","Desidratação: Plano B.",{},{des:2}),
  sed:Y("Sede intensa (bebe avidamente) = desidratação (Plano B — MS).","Plano B.","—",{des:2}),
  feb:Y("Febre alta com sangue nas fezes = disenteria bacteriana.","—","—",{dis:1}),
  san:Y("Sangue nas fezes: disenteria (ATB se toxemia) ou invaginação (geleia).","—","—",{dis:3,inv:1}),
  ver:Y("Vômitos verdes = obstrução intestinal.","Cirurgia pediátrica.","—",{inv:4}),
  abd:Y("Dor intensa/distensão não é típica de gastroenterite.","Exame abdominal; USG.","—",{inv:3}),
  cri:Y("Choro em crises, palidez, fezes em geleia = invaginação.","USG.","—",{inv:5}),
  let:Y("Letargia = desidratação grave (Plano C) ou sepse.","Hidratação EV.","—",{des:3,sist:1})},
 ex:[["Glicemia capilar",(c)=>c.des>=2?"p":null,"Desidratação/letargia.","","—"],
  ["Eletrólitos, função renal",(c)=>c.des>=4?"p":(c.gec>=2&&c.des<2?"n":null),"Plano C ou desidratação grave.","GECA sem desidratação: não pedir.","ESPGHAN 2014"],
  ["USG de abdome",(c)=>c.inv>=3?"p":null,"Suspeita de invaginação.","","—"],
  ["EAS",(c)=>c.sist>=2?"c":null,"Vômitos sem diarreia/febre sem foco.","","—"]]});
R("pouvido",{reg:[],H:{oma:["Otite média aguda",1],ote:["Otite externa",0],mas:["Mastoidite",0,1]},
 dm(x,add){ },
 w:{lad:W("Bilateral em < 2 anos: ATB mesmo sem gravidade (AAP 2013).",{"bilateral":"OMA bilateral < 2 anos: tratar."},{}),
  dur:W("Sintoma > 48 h ou recorrente: tratar com ATB.",{},{}),
  feb:Y("Febre é comum na OMA.","—","—",{oma:1}),
  f39:Y("Febre ≥ 39 °C ou otalgia intensa = OMA grave: ATB imediato (sem observação).","Amoxicilina 80–90 mg/kg/dia.","—",{oma:2}),
  otr:Y("Otorreia: OMA perfurada (ATB) ou otite externa.","—","—",{oma:1,ote:2}),
  ret:Y("Edema/dor retroauricular com deslocamento do pavilhão = mastoidite.","Internação e ATB EV.","—",{mas:5}),
  ivas:Y("IVAS prévia é o gatilho mais comum da OMA.","—","—",{oma:1}),
  amo:Y("Amoxicilina nos últimos 30 dias ou conjuntivite purulenta associada: usar amoxicilina + clavulanato.","Amoxi-clav.","—",{oma:1})},
 ex:[["Otoscopia",(c)=>"p","Membrana abaulada confirma OMA — sem ela não há diagnóstico.","","AAP 2013"],
  ["TC de mastoide",(c)=>c.mas>=4?"p":null,"Suspeita de mastoidite.","","—"]]});
R("pgarg",{reg:[],H:{vir:["Faringite viral",2],far:["Faringite estreptocócica",0],esc:["Escarlatina",0],abs:["Abscesso periamigdaliano/retrofaríngeo",0,1],epi:["Epiglotite / obstrução de via aérea",0,1],mono:["Mononucleose",0],herp:["Herpangina / gengivoestomatite",0]},
 dm(x,add){ },
 w:{dur:W("Faringite viral melhora em 5–7 dias; piora após melhora sugere complicação.",{},{}),
  feb:Y("Febre com dor de garganta sem coriza em > 3 anos sugere estreptococo.","—","—",{far:1}),
  tos:Y("Tosse/coriza indicam viral (não testar para estreptococo).","Viral.","Sem tosse/coriza: aumenta estreptococo.",{vir:3,far:-2},{far:1}),
  man:Y("Exantema áspero = escarlatina.","Amoxicilina 10 dias.","—",{esc:5}),
  tri:Y("Trismo, salivação e voz abafada = abscesso.","Otorrino/TC cervical.","—",{abs:5}),
  bab:Y("Baba, estridor e posição de tripé = epiglotite: NÃO examinar a orofaringe.","Via aérea avançada; manter a criança calma.","—",{epi:6}),
  fer:Y("Vesículas/úlceras na boca = herpangina ou gengivoestomatite (viral).","Analgesia e hidratação.","—",{herp:4,far:-1}),
  cas:Y("Cansaço intenso e linfonodos generalizados = mononucleose (evitar amoxicilina: exantema).","Hemograma.","—",{mono:4}),
  rec:Y("Recusa de líquidos: risco de desidratação e possível abscesso.","—","—",{abs:1})},
 ex:[["Teste rápido para estreptococo",(c)=>c.far>=2&&c.vir<3?"p":(c.vir>=3?"n":null),"Criança > 3 anos sem sinais virais.","Com tosse/coriza/aftas: não testar.","IDSA 2012; SBP"],
  ["Hemograma",(c)=>c.mono>=3?"c":null,"Suspeita de mononucleose.","","—"]]});
R("ptce",{reg:[],H:{lev:["TCE leve sem lesão",2],hem:["Lesão intracraniana clinicamente importante",0,1],tnf:["Trauma não acidental",0,1]},
 dm(){},
 w:{dur:W("Sintomas que surgem horas após o trauma (vômitos, sonolência) pesam mais que os imediatos; observar 4–6 h.",{},{}),
  mec:W("Mecanismo grave (PECARN): queda > 0,9 m (< 2 a) ou > 1,5 m (≥ 2 a), atropelamento, ejeção, impacto de alta energia.",{"queda da cama/colo":"Queda baixa: geralmente baixo risco.","atropelamento":"Mecanismo grave."},{"queda de altura":{hem:2},"atropelamento":{hem:3},"bicicleta":{hem:1},"queda da cama/colo":{lev:1}}),
  cho:Y("Choro imediato sugere que não houve perda de consciência.","—","Não chorou: possível perda de consciência.",{lev:1},{hem:1}),
  pc:Y("Perda de consciência é critério PECARN.","—","—",{hem:2}),
  vom:Y("Vômitos são critério PECARN (≥ 2 anos).","—","—",{hem:2}),
  son:Y("Comportamento diferente/sonolência (segundo os pais) é critério PECARN de alto risco.","TC.","—",{hem:3}),
  conv:Y("Convulsão pós-trauma: TC.","TC.","—",{hem:3}),
  cef:Y("Cefaleia forte é critério PECARN (≥ 2 anos).","—","—",{hem:1}),
  hem:Y("Hematoma de couro cabeludo occipital/parietal/temporal em < 2 anos é critério PECARN.","—","—",{hem:2})},
 ex:[["TC de crânio",(c)=>c.hem>=4?"p":(c.hem>=2?"c":(c.lev>=2?"n":null)),"PECARN alto risco: TC; intermediário: observação 4–6 h ou TC.","PECARN baixo risco: não pedir.","Kuppermann 2009 (PECARN)"],
  ["Avaliação de maus-tratos",(c)=>c.tnf>=2?"p":null,"História incompatível.","","—"]]});
R("pconv",{reg:[],H:{cfs:["Convulsão febril simples",1],cfc:["Convulsão febril complexa",0],men:["Meningite/encefalite",0,1],epi:["Epilepsia / crise afebril",0],tra:["Trauma / lesão estrutural",0,1],est:["Estado de mal epiléptico",0,1]},
 dm(){},
 w:{dur:W("Recorrência nas primeiras 24 h define convulsão febril complexa.",{},{}),
  tip:W("Crise focal torna a convulsão febril complexa e pede investigação.",{"focal":"Complexa: avaliar neuroimagem/LCR conforme caso."},{"focal":{cfc:3,tra:1},"generalizada":{cfs:1}}),
  tem:W("> 15 min = complexa; ≥ 5 min = tratar como estado de mal (benzodiazepínico).",{"> 15 min":"Complexa.","5–15 min":"Tratar se ainda em crise."},{"> 15 min":{cfc:3,est:3},"5–15 min":{est:1},"< 5 min":{cfs:2}}),
  num:W("Recorrência em 24 h = complexa.",{},{"repetida":{cfc:3},"única":{cfs:1}}),
  rec:Y("Volta ao normal em até 1 h é típico de convulsão febril simples.","—","Não recuperou: meningite/encefalite, estado de mal não convulsivo.",{cfs:2},{men:3,est:2}),
  feb:Y("Febre define convulsão febril (6 meses a 5 anos).","—","Sem febre: crise afebril — investigar epilepsia.",{cfs:2},{epi:3,cfs:-3}),
  men:Y("Vômitos em jato, rigidez ou petéquias = meningite.","LCR e ceftriaxona.","—",{men:5}),
  tra:Y("Trauma: TC de crânio.","TC.","—",{tra:5}),
  epi:Y("Epilepsia conhecida: checar adesão/níveis.","—","—",{epi:4}),
  pre:Y("Convulsões febris prévias reforçam o diagnóstico e o risco de recorrência.","—","—",{cfs:1})},
 ex:[["Punção lombar",(c)=>c.men>=3?"p":(c.cfs>=3?"n":null),"Sinais meníngeos, não recuperou ou < 12 meses com vacinação incompleta/ATB prévio.","Convulsão febril simples em criança que recuperou: não pedir.","AAP 2011"],
  ["Exames laboratoriais/EEG/neuroimagem",(c)=>c.cfs>=3&&c.cfc<2?"n":(c.tra>=3||c.cfc>=3?"c":null),"Crise complexa/focal ou trauma.","Febril simples: nenhum exame de rotina.","AAP 2011"]]});
R("pexant",{reg:[],H:{vir:["Exantema viral inespecífico",2],esc:["Escarlatina",0],kaw:["Doença de Kawasaki",0,1],men:["Meningococcemia",0,1],sar:["Sarampo",0],den:["Dengue",0],far:["Farmacodermia / SJS",0,1],urt:["Urticária",0]},
 dm(){},
 w:{dur:W("Febre ≥ 5 dias com exantema: avaliar Kawasaki.",{},{}),
  ini:W("Início no rosto progredindo craniocaudal = sarampo/rubéola; mãos/pés/boca = mão-pé-boca.",{},{"rosto":{sar:1},"mãos/pés/boca":{vir:1}}),
  tip:W("Petéquias/púrpura que não somem à pressão = emergência (meningococo).",{"roxas que não somem":"Ceftriaxona IMEDIATA.","elevadas que coçam":"Urticária.","bolhas/vesículas":"Varicela/mão-pé-boca; bolhas extensas: farmacodermia."},{"roxas que não somem":{men:6},"elevadas que coçam":{urt:4},"bolhas/vesículas":{vir:2},"vermelhas planas":{vir:1}}),
  feb:Y("Febre + exantema: viral, escarlatina, dengue, Kawasaki, meningococo.","—","Sem febre: urticária/farmacodermia.",{vir:1},{urt:1}),
  f5:Y("Febre ≥ 5 dias + exantema: avaliar critérios de Kawasaki.","Critérios clássicos.","—",{kaw:3}),
  kaw:Y("Conjuntivite sem secreção, lábios rachados, edema de extremidades = Kawasaki.","Encaminhar para imunoglobulina.","—",{kaw:4}),
  sar:Y("Tosse, coriza e conjuntivite (3 Cs) + exantema = sarampo: notificar e isolar.","Notificação imediata.","—",{sar:4}),
  gar:Y("Dor de garganta + exantema áspero = escarlatina.","—","—",{esc:3}),
  med:Y("Relação com medicamento: farmacodermia (suspender).","—","—",{far:3,urt:1}),
  muc:Y("Lesão de mucosa ou descolamento = Stevens-Johnson/NET.","Suspender o fármaco; internação.","—",{far:5}),
  pro:Y("Prostração = gravidade (meningococcemia, dengue grave, Kawasaki).","—","—",{men:2,den:1})},
 ex:[["Hemograma, PCR, hemocultura",(c)=>c.men>=3?"p":(c.kaw>=3?"p":null),"Púrpura febril ou suspeita de Kawasaki.","","—"],
  ["Exames para exantema viral típico",(c)=>c.vir>=3&&c.men<2&&c.kaw<2?"n":null,"—","Criança ativa com exantema viral: não pedir.","SBP"]]});
R("pabd",{reg:[],H:{fun:["Dor funcional / constipação",1],gec:["Gastroenterite / linfadenite mesentérica",1],ape:["Apendicite",0,1],inv:["Invaginação",0,1],itu:["ITU",0],pnm:["Pneumonia de base",0],tor:["Torção testicular / hérnia",0,1]},
 dm(){},
 w:{dur:W("Dor > 2 meses recorrente com bom estado geral sugere dor funcional ou constipação.",{},{"> 14 d":{fun:2}}),
  loc:W("FID = apendicite; periumbilical crônica = funcional; baixo ventre = ITU/constipação.",{"FID":"Aplicar Escore de Apendicite Pediátrico."},{"FID":{ape:3},"periumbilical":{fun:1,gec:1},"baixo ventre":{itu:1,fun:1},"epigástrio":{gec:1}}),
  car:W("Crises com intervalos assintomáticos sugerem invaginação (lactente) ou cólica.",{},{"cólica/crises":{inv:1},"contínua":{ape:1}}),
  mig:Y("Migração para FID e dor ao pular são critérios do PAS.","USG/cirurgião.","Pesa contra apendicite.",{ape:4},{ape:-1}),
  vom:Y("Vômitos após o início da dor sugerem causa cirúrgica.","—","—",{ape:1,gec:1}),
  ver:Y("Vômito bilioso = obstrução.","Cirurgia.","—",{inv:3}),
  feb:Y("Febre: apendicite, ITU, pneumonia, gastroenterite.","—","—",{ape:1,itu:1,pnm:1}),
  gel:Y("Choro em crises, palidez e fezes em geleia = invaginação.","USG.","—",{inv:5}),
  uri:Y("Disúria: ITU.","EAS.","—",{itu:3}),
  tos:Y("Tosse/taquipneia: pneumonia de base causa dor abdominal.","Ausculta, RX.","—",{pnm:3}),
  int:Y("Constipação é a causa mais comum de dor abdominal na criança.","—","—",{fun:3}),
  tes:Y("Dor testicular/virilha: torção ou hérnia encarcerada (examinar sempre).","Cirurgia urgente.","—",{tor:5})},
 ex:[["USG de abdome",(c)=>c.ape>=3||c.inv>=3?"p":(c.fun>=3?"n":null),"Suspeita de apendicite ou invaginação.","Dor funcional/constipação: não pedir.","—"],
  ["EAS",(c)=>c.itu>=2?"p":null,"Sintomas urinários ou febre sem foco.","","—"],
  ["RX de abdome",(c)=>c.fun>=3?"n":null,"—","Constipação é diagnóstico clínico: não pedir RX.","NASPGHAN/ESPGHAN 2014"]]});
})();

;

// ===== BLOCO 6 — HIPÓTESES SEM NÚMEROS, BANDEIRAS VERMELHAS, REGRAS NEUROLÓGICAS VALIDADAS (dez/2026) =====
(function(){
const ys=x=>x==="s"?true:x==="n"?false:null;
// ---------- 1) itens novos de exame para as regras ----------
const T=SP_ANAM.tce;
if(T && !T.it.some(i=>i.k==="gcs")){
  const am=T.it.find(i=>i.k==="amn"); if(am) am.q="Amnésia de ≥ 30 min antes do trauma?";
  T.it.push(EXF("gcs","Glasgow < 15 duas horas após o trauma?","GLASGOW ___ DUAS HORAS APÓS O TRAUMA","GLASGOW 15"),
    EXF("fra","Suspeita de fratura aberta ou afundamento?","SUSPEITA DE FRATURA ABERTA/AFUNDAMENTO DE CRÂNIO","SEM SINAIS DE FRATURA ABERTA OU AFUNDAMENTO"),
    EXF("base","Sinais de fratura de base (hemotímpano, olhos de guaxinim, Battle, liquorreia)?","SINAIS DE FRATURA DE BASE DE CRÂNIO (___)","SEM SINAIS DE FRATURA DE BASE"));
}
const V=SP_ANAM.tont;
if(V && !V.it.some(i=>i.k==="hit")){
  V.it.push(EXF("nis","Nistagmo presente?","NISTAGMO ___","SEM NISTAGMO ESPONTÂNEO"),
    EXF("hit","Impulso cefálico NORMAL (sem sacada corretiva)?","TESTE DO IMPULSO CEFÁLICO NORMAL BILATERALMENTE","TESTE DO IMPULSO CEFÁLICO ALTERADO (SACADA CORRETIVA) PARA ___"),
    EXF("nmd","Nistagmo que muda de direção ou vertical?","NISTAGMO QUE MUDA DE DIREÇÃO/VERTICAL","NISTAGMO HORIZONTAL UNIDIRECIONAL"),
    EXF("skew","Desvio vertical no teste de cobertura (skew)?","DESVIO VERTICAL NO TESTE DE COBERTURA (SKEW)","SEM SKEW DEVIATION"));
}
// nova queixa: déficit neurológico súbito (AVC/AIT)
if(!SP_ANAM.deficit){
  SP_ANAM.deficit={nome:"Déficit neurológico (AVC/AIT)",q:"DÉFICIT NEUROLÓGICO SÚBITO",f:0,it:[
    AO("ini","Visto bem pela última vez há",[["< 4,5 h","HÁ MENOS DE 4,5 HORAS"],["4,5–24 h","ENTRE 4,5 E 24 HORAS"],["> 24 h","HÁ MAIS DE 24 HORAS"],["ao acordar","PERCEBIDO AO ACORDAR"]]),
    AO("evo","Agora",[["persiste","PERSISTENTE NO MOMENTO"],["melhorou","JÁ RESOLVIDO"]]),
    AO("dur","Quanto durou (se passou)",[["< 10 min","COM DURAÇÃO DE MENOS DE 10 MINUTOS"],["10–59 min","COM DURAÇÃO DE 10 A 59 MINUTOS"],["≥ 60 min","COM DURAÇÃO DE 60 MINUTOS OU MAIS"]]),
    AY("equ","Desequilíbrio/incoordenação súbita (B)?","DESEQUILÍBRIO SÚBITO"),AY("olh","Perda visual/visão dupla súbita (E)?","ALTERAÇÃO VISUAL SÚBITA"),
    AY("fac","Boca torta (F)?","DESVIO DE RIMA"),AY("bra","Fraqueza em braço/perna de um lado (A)?","FRAQUEZA UNILATERAL ___"),AY("fal","Dificuldade para falar/entender (S)?","ALTERAÇÃO DE FALA"),
    AY("cef","Cefaleia súbita e intensa?","CEFALEIA SÚBITA E INTENSA"),AY("conv","Convulsão no início?","CRISE CONVULSIVA NO INÍCIO"),
    AY("ac","Anticoagulante?","USO DE ANTICOAGULANTE (___)","ANTICOAGULANTE","h"),AY("dm","Diabetes?","DIABETES","DIABETES","h"),AY("fa","FA conhecida?","FIBRILAÇÃO ATRIAL","FA","h"),
    EXF("glic","Glicemia capilar < 60 ou > 400?","GLICEMIA CAPILAR ___","GLICEMIA CAPILAR ___ (NORMAL)")]};
  SP_RAC.deficit={reg:["BEFAST","ABCD2"],H:{isq:["AVC isquêmico",0,1],hem:["AVC hemorrágico",0,1],ait:["AIT",0,1],mim:["Mimetizador (hipoglicemia, Todd, enxaqueca, conversivo)",0]},
    dm(x,add,al){ if(x.V.pas!=null&&x.V.pas>=220) al.push("PAS ≥ 220: hemorragia mais provável; trombólise só com PA < 185/110."); },
    w:{ini:{por:"Define a janela: trombólise até 4,5 h; trombectomia até 24 h em selecionados (AHA/ASA 2019; SBDCV).",wo:{"< 4,5 h":"Janela de trombólise: acionar protocolo AVC agora, TC imediata.","4,5–24 h":"Fora da trombólise IV; candidato a trombectomia se oclusão de grande vaso: regular para centro.","ao acordar":"Hora do início = hora em que foi visto bem."},ho:{"< 4,5 h":{isq:1}}},
      evo:{por:"Sintoma resolvido sugere AIT — que tem alto risco de AVC nos próximos dias (ABCD²).",wo:{"melhorou":"AIT: calcular ABCD² e investigar em até 24 h."},ho:{"melhorou":{ait:3,isq:-1},"persiste":{isq:2}}},
      dur:{por:"Duração é item do ABCD² (≥ 60 min = 2 pontos).",wo:{},ho:{}},
      equ:{por:"B do BE-FAST: AVC de circulação posterior, que o FAST deixa passar.",s:"Avaliar ataxia/HINTS.",n:"—",hs:{isq:1}},
      olh:{por:"E do BE-FAST: perda visual/diplopia súbita.",s:"—",n:"—",hs:{isq:1}},
      fac:{por:"F do BE-FAST.",s:"—",n:"—",hs:{isq:1,ait:1}},
      bra:{por:"A do BE-FAST e 2 pontos no ABCD².",s:"—",n:"—",hs:{isq:2,ait:1}},
      fal:{por:"S do BE-FAST e 1 ponto no ABCD² (se sem fraqueza).",s:"—",n:"—",hs:{isq:1,ait:1}},
      cef:{por:"Cefaleia súbita com déficit sugere hemorragia.",s:"TC antes de qualquer antitrombótico.",n:"—",hs:{hem:3}},
      conv:{por:"Convulsão no início: paralisia de Todd é mimetizador (mas não exclui AVC).",s:"—",n:"—",hs:{mim:2}},
      ac:{por:"Anticoagulante aumenta hemorragia e pode contraindicar trombólise.",s:"TC, coagulograma/INR.",n:"—",hs:{hem:2}},
      dm:{por:"Diabetes vale 1 ponto no ABCD² e lembra hipoglicemia como mimetizador.",s:"—",n:"—",hs:{mim:1}},
      fa:{por:"FA sugere cardioembolia.",s:"Anticoagulação após o evento (neuro).",n:"—",hs:{isq:1}},
      glic:{por:"Hipo/hiperglicemia é o mimetizador mais comum e deve ser checada antes de tudo.",s:"Corrigir e reavaliar.",n:"—",hs:{mim:4}}},
    ex:[["Glicemia capilar",()=>"p","Excluir hipoglicemia antes de qualquer decisão.","","AHA/ASA 2019"],
      ["TC de crânio sem contraste (imediata)",(c,v)=>v.ini==="< 4,5 h"||c.hem>=2||c.isq>=2?"p":"c","Diferencia isquêmico de hemorrágico; porta–TC ≤ 25 min.","","AHA/ASA 2019"],
      ["NIHSS (aba Scores)",(c)=>c.isq>=1?"p":null,"Quantifica o déficit e orienta trombólise/trombectomia.","","NIH"],
      ["ECG, coagulograma, plaquetas, creatinina",(c)=>c.isq>=1||c.ait>=1?"p":null,"FA, contraindicações a trombólise.","","—"]]};
  if(typeof SP_ROT!=="undefined"){} // usa o nome do SP_ANAM
}
// ---------- 2) regras validadas ----------
Object.assign(SP_REG,{
 CCHR:(v,x,c)=>{ if(!["pc","amn","vom","gcs","fra","base"].some(k=>v[k]!=null)) return null;
  const id=x.id, dang=["queda > 1 m","atropelamento","moto"].includes(v.mec)||(v.mec==="auto"?null:false);
  const hi=[["Glasgow < 15 em 2 h",ys(v.gcs)],["Suspeita de fratura aberta/afundamento",ys(v.fra)],["Sinais de fratura de base",ys(v.base)],["≥ 2 vômitos",ys(v.vom)],["Idade ≥ 65",id==null?null:id>=65]];
  const md=[["Amnésia ≥ 30 min antes do trauma",ys(v.amn)],["Mecanismo perigoso",v.mec?dang:null]];
  const R={n:"Regra canadense para TC de crânio",crit:hi.concat(md),src:"Stiell, Lancet 2001",falta:hi.concat(md).filter(k=>k[1]==null).map(k=>k[0])};
  if(v.aco==="s"||v.conv==="s"){ R.cor="r"; R.res="não se aplica (anticoagulante ou convulsão): fazer TC"; R.add={hem:3}; return R; }
  if(hi.some(k=>k[1]===true)){ R.cor="r"; R.res="ALTO risco (neurocirurgia): TC de crânio"; R.add={hem:3}; }
  else if(md.some(k=>k[1]===true)){ R.cor="y"; R.res="MÉDIO risco (lesão na TC): TC de crânio"; R.add={hem:2}; }
  else if(R.falta.length){ R.cor="n"; R.res="incompleta — complete os itens para dispensar a TC"; }
  else { R.cor="g"; R.res="negativa — TC dispensável (se Glasgow 13–15, ≥ 16 anos, sem anticoagulante)"; R.excl=["hem"]; }
  return R; },
 HINTS:(v,x,c)=>{ if(v.hit==null&&v.nmd==null&&v.skew==null) return null;
  const cr=[["Impulso cefálico NORMAL",ys(v.hit)],["Nistagmo muda de direção/vertical",ys(v.nmd)],["Skew presente",ys(v.skew)]];
  const R={n:"HINTS (síndrome vestibular aguda)",crit:cr,src:"Kattah, Stroke 2009",falta:cr.filter(k=>k[1]==null).map(k=>k[0]),nota:"Só vale para vertigem contínua COM nistagmo, por examinador treinado. Não usar na VPPB (episódica posicional)."};
  if(v.pad&&v.pad!=="contínua"){ R.cor="n"; R.res="não se aplica: a vertigem não é contínua"; return R; }
  if(cr.some(k=>k[1]===true)){ R.cor="r"; R.res="padrão CENTRAL — tratar como AVC de fossa posterior (RM/angio-TC, neurologia)"; R.add={avc:4}; }
  else if(R.falta.length){ R.cor="n"; R.res="incompleto"; }
  else { R.cor="g"; R.res="padrão periférico (neurite vestibular) — mais sensível que a TC precoce para excluir AVC"; R.add={neu:2}; R.excl=["avc"]; }
  return R; },
 BEFAST:(v,x,c)=>{ const cr=[["B — equilíbrio",ys(v.equ)],["E — visão",ys(v.olh)],["F — face",ys(v.fac)],["A — braço",ys(v.bra)],["S — fala",ys(v.fal)]];
  if(cr.every(k=>k[1]==null)) return null;
  const R={n:"BE-FAST",crit:cr,src:"Aroor, Stroke 2017",falta:cr.filter(k=>k[1]==null).map(k=>k[0])};
  if(cr.some(k=>k[1]===true)){ R.cor="r"; R.res="positivo — suspeita de AVC: glicemia, TC imediata e NIHSS"; }
  else if(R.falta.length){ R.cor="n"; R.res="incompleto"; } else { R.cor="y"; R.res="negativo — não exclui AVC (sensibilidade limitada); avaliar NIHSS completo"; }
  return R; },
 ABCD2:(v,x,c)=>{ if(v.evo!=="melhorou") return null; const id=x.id, V=x.V;
  const fala=v.bra==="s"?false:ys(v.fal);
  const it=[["Idade ≥ 60",1,id==null?null:id>=60],["PA ≥ 140/90 na chegada",1,V.pas==null?null:(V.pas>=140||(V.pad!=null&&V.pad>=90))],["Fraqueza unilateral",2,ys(v.bra)],["Fala alterada sem fraqueza",1,v.bra==="s"?false:fala],["Duração ≥ 60 min",2,v.dur?v.dur==="≥ 60 min":null],["Duração 10–59 min",1,v.dur?v.dur==="10–59 min":null],["Diabetes",1,ys(v.dm)]];
  const pts=it.reduce((s,k)=>s+(k[2]?k[1]:0),0), unk=it.filter(k=>k[2]==null).map(k=>k[0]);
  const R={n:"ABCD² (AIT)",crit:it.map(k=>[k[0]+" ("+k[1]+")",k[2]]),src:"Johnston, Lancet 2007; AHA/ASA 2021",falta:unk,val:pts};
  R.res=`${pts} ponto${pts!==1?"s":""}${unk.length?" (incompleto)":""} — ${pts>=4?"risco moderado/alto: internar ou investigar em até 24 h":"baixo risco pelo escore"}. Todo AIT precisa de investigação rápida (imagem, ECG, carótidas) independentemente do escore.`;
  R.cor=pts>=4?"r":unk.length?"n":"y"; return R; }
});
if(SP_RAC.tce) SP_RAC.tce.reg=["CCHR"];
if(SP_RAC.tont){ SP_RAC.tont.reg=["HINTS"];
  Object.assign(SP_RAC.tont.w,{nis:{por:"Nistagmo espontâneo define síndrome vestibular aguda e permite aplicar o HINTS.",s:"Aplicar HINTS.",n:"Sem nistagmo, o HINTS não se aplica.",hs:{neu:1,avc:1}},
   hit:{por:"Impulso cefálico NORMAL num paciente com vertigem contínua é sinal CENTRAL (perigoso) — o contrário do que parece.",s:"Achado central: AVC.",n:"Sacada corretiva = periférico (neurite).",hs:{avc:3},hn:{neu:2}},
   nmd:{por:"Nistagmo que muda de direção ou vertical é central.",s:"AVC de fossa posterior.",n:"Horizontal unidirecional = periférico.",hs:{avc:3},hn:{neu:1}},
   skew:{por:"Skew (desvio vertical à cobertura) é central.",s:"AVC de fossa posterior.",n:"—",hs:{avc:3}}}); }
if(SP_RAC.tce) Object.assign(SP_RAC.tce.w,{
  gcs:{por:"Glasgow < 15 em 2 h é critério de ALTO risco da regra canadense.",s:"TC.",n:"—",hs:{hem:3}},
  fra:{por:"Suspeita de fratura aberta/afundamento é critério de alto risco.",s:"TC.",n:"—",hs:{hem:3}},
  base:{por:"Sinais de fratura de base são critério de alto risco.",s:"TC.",n:"—",hs:{hem:3}}});
// ---------- 3) bandeiras vermelhas (abdome) ----------
const BV={
 abd:(v,x)=>{ const V=x.V, L=[];
  if(v.blu==="s"||v.dist==="s") L.push("Sinais peritoneais/distensão: abdome cirúrgico — cirurgião.");
  if(v.desp==="s") L.push("Dor desproporcional ao exame: isquemia mesentérica (FA, vasculopata, idoso) — lactato e angio-TC.");
  if(v.mpu==="s") L.push("Massa pulsátil: aneurisma de aorta — USG à beira-leito, cirurgia vascular.");
  if(x.id!=null&&x.id>=65) L.push("Idade ≥ 65: abdome agudo com poucos sinais; limiar baixo para exames e TC.");
  if(x.sx!=="M"&&v.atr==="s") L.push("Possível gestação: β-hCG — afastar gravidez ectópica.");
  if((V.pas!=null&&V.pas<90)||(V.fc!=null&&V.fc>=110)) L.push("Instabilidade hemodinâmica: acesso, volume, regulação imediata.");
  if(v.sang==="s") L.push("Sangramento digestivo: Hb, Glasgow-Blatchford, EDA.");
  if(v.par==="s"||v.her==="s") L.push("Obstrução/hérnia encarcerada: jejum, SNG, RX/TC e cirurgia.");
  if(v.feb==="s"&&v.ict==="s") L.push("Febre + icterícia: colangite — hemoculturas, ATB, via biliar.");
  if(v.car==="em faixa") L.push("Dor em faixa: pancreatite — lipase.");
  return L; },
 pabd:(v,x)=>{ const L=[];
  if(v.ver==="s") L.push("Vômito bilioso: obstrução (volvo/invaginação) — cirurgia pediátrica.");
  if(v.gel==="s") L.push("Crises de choro, palidez, fezes em geleia: invaginação — USG.");
  if(v.mig==="s") L.push("Migração para FID/dor ao pular: apendicite — PAS/USG.");
  if(v.tes==="s") L.push("Dor testicular/inguinal: torção ou hérnia encarcerada — não atrasar a cirurgia.");
  return L; },
 torax:(v,x)=>{ const V=x.V, L=[];
  if(v.car==="lancinante") L.push("Dor lancinante súbita: dissecção de aorta — ADD-RS, PA nos dois braços, angio-TC.");
  if(V.pas!=null&&V.pas<90) L.push("Hipotensão: IAM extenso, TEP maciço, tamponamento, dissecção.");
  if(V.sat!=null&&V.sat<90) L.push("SpO₂ < 90%: TEP, pneumotórax, EAP.");
  return L; }
};
Object.entries(BV).forEach(([k,f])=>{ if(SP_RAC[k]) SP_RAC[k].bv=f; });
})();
