// ===== BLOCO 33 — anamnese ocular ampliada + queixas novas: epistaxe, odontalgia, ferimento, queimadura, alergia/anafilaxia, corpo estranho, dor anal, retenção urinária (dez/2026) =====
// Fontes: AAO PPP Conjunctivitis 2023; Rietveld BMJ 2004; AAO-HNS Epistaxis 2020 (Tunkel); ADA 2019 (antibióticos na dor dentária); MS Cartilha Queimaduras 2012 / ABA;
// WAO Anaphylaxis Guidance 2020 / ASBAI; NASPGHAN 2015 e ESGE 2016 (corpo estranho); ASCRS 2022/2023 (hemorroidas, fissura, abscesso/fístula); EAU 2023 / AUA (retenção); MS Guia de Vigilância (tétano).
(function(){
const Y=(por,s,n,hs,hn)=>({por,s:s||"—",n:n||"—",hs:hs||{},hn:hn||{}});
const W=(por,wo,ho)=>({por,wo:wo||{},ho:ho||{}});
const ys=x=>x==="s"?true:x==="n"?false:null;
const SE=(it,f)=>Object.assign(it,{se:f});
const NQ=(k,o)=>{ if(!SP_ANAM[k]) SP_ANAM[k]=o; };
const NR=(k,o)=>{ if(!SP_RAC[k]&&SP_ANAM[k]) SP_RAC[k]=Object.assign({reg:[],dm(){},cap:{}},o); };
const H24=[["< 6 h","HÁ MENOS DE 6 HORAS"],["6–24 h","HÁ ___ HORAS"],["1–3 dias","HÁ ___ DIAS"],["> 3 dias","HÁ MAIS DE 3 DIAS"]];

// ---------- OLHO: anamnese ampliada ----------
(function(){ const Q=SP_ANAM.olho, R=SP_RAC.olho; if(!Q||!R) return;
  const add=(it,w,depois)=>{ if(Q.it.some(i=>i.k===it.k)) return; const i=depois?Q.it.findIndex(x=>x.k===depois):-1; const ix=i>=0?i+1:Q.it.findIndex(x=>x.nt); if(ix<0) Q.it.push(it); else Q.it.splice(ix,0,it); R.w[it.k]=w; };
  Object.assign(R.H,{conjb:["Conjuntivite bacteriana",0],conjv:["Conjuntivite viral (adenovírus)",0],conja:["Conjuntivite alérgica",0],desc:["Descolamento de retina / oclusão vascular retiniana",0,1],hz:["Herpes-zóster oftálmico",0,1],blef:["Blefarite / hordéolo / calázio",0],seco:["Olho seco",0]});
  add(AO("sect","Tipo de secreção",[["purulenta espessa","COM SECREÇÃO PURULENTA ESPESSA"],["aquosa","COM SECREÇÃO AQUOSA"],["mucoide em fios","COM SECREÇÃO MUCOIDE EM FIOS"],["sem secreção","SEM SECREÇÃO"]]),
    W("O tipo de secreção é o melhor dado para separar as conjuntivites.",{"purulenta espessa":"Bacteriana: colírio antibiótico.","aquosa":"Viral: suporte, compressa fria, higiene — sem antibiótico.","mucoide em fios":"Alérgica: anti-histamínico tópico."},{"purulenta espessa":{conjb:3},"aquosa":{conjv:3},"mucoide em fios":{conja:3},"sem secreção":{conjb:-1,uve:1,glau:1}}),"dur");
  add(AY("col","Pálpebras grudadas ao acordar?","PÁLPEBRAS ADERIDAS PELA MANHÃ"),Y("Olhos grudados ao acordar é o preditor mais forte de conjuntivite bacteriana (Rietveld, BMJ 2004).","Favorece antibiótico tópico.","Sem olho grudado: bacteriana menos provável.",{conjb:3},{conjb:-1}),"sect");
  add(AY("are","Sensação de areia/corpo estranho?","SENSAÇÃO DE CORPO ESTRANHO"),Y("Sensação de areia: viral, olho seco ou corpo estranho/abrasão.","Fluoresceína.","—",{conjv:1,ce:1,seco:1}),"col");
  add(AY("lac","Lacrimejamento?","LACRIMEJAMENTO"),Y("Lacrimejamento aquoso: conjuntivite viral ou alérgica.","—","—",{conjv:1,conja:1}),"are");
  add(AY("ati","Rinite alérgica/atopia?","RINITE ALÉRGICA/ATOPIA","ATOPIA","h"),Y("Atopia + prurido bilateral = alérgica.","Anti-histamínico tópico (olopatadina/cetotifeno).","—",{conja:2}),"lac");
  add(AY("flas","Flashes de luz ou moscas volantes novas?","FOTOPSIAS E MOSCAS VOLANTES DE INÍCIO RECENTE"),Y("Fotopsias/moscas volantes novas = rasgadura ou descolamento de retina até prova em contrário.","Oftalmologia no mesmo dia (mapeamento de retina).","—",{desc:4}),"ati");
  add(AY("cort","Sombra ou cortina no campo visual?","SOMBRA/CORTINA EM CAMPO VISUAL"),Y("Cortina/sombra = descolamento de retina.","Encaminhamento oftalmológico imediato.","—",{desc:5}),"flas");
  add(AY("sub","Perda visual súbita e indolor?","PERDA VISUAL SÚBITA E INDOLOR"),Y("Perda súbita indolor: oclusão de artéria/veia central da retina, descolamento ou AVC; em > 50 anos pensar em arterite temporal.","Oftalmologia imediata; VHS/PCR se > 50 anos.","—",{desc:5,conj:-2}),"cort");
  add(AY("zos","Vesículas na testa ou ponta do nariz?","VESÍCULAS EM DERMÁTOMO DE V1 (SINAL DE HUTCHINSON ___)"),Y("Zóster em V1, sobretudo na ponta do nariz (Hutchinson), tem alto risco de acometimento ocular.","Aciclovir/valaciclovir VO em 72 h + avaliação oftalmológica.","—",{hz:5}),"sub");
  add(AY("ccor","Usa colírio de corticoide?","USO DE COLÍRIO DE CORTICOIDE","COLÍRIO DE CORTICOIDE","h"),Y("Corticoide tópico sem oftalmologista piora herpes/ceratite e eleva a PIO.","Suspender e encaminhar.","—",{uve:1,glau:1}),"zos");
  add(AY("cir","Cirurgia ocular recente?","CIRURGIA OCULAR RECENTE","CIRURGIA OCULAR","h"),Y("Olho vermelho e dor após cirurgia ocular = endoftalmite até prova em contrário.","Oftalmologia imediata.","—",{uve:3}),"ccor");
  add(AY("palp","Nódulo doloroso na pálpebra?","NODULAÇÃO PALPEBRAL DOLOROSA"),Y("Nódulo palpebral = hordéolo (agudo, doloroso) ou calázio (crônico, indolor).","Compressa morna 4x/dia; antibiótico só se celulite.","—",{blef:4,conj:-1}),"cir");
  add(AY("bor","Crostas na borda das pálpebras (blefarite)?","CROSTAS E HIPEREMIA EM BORDA PALPEBRAL"),Y("Crostas na margem palpebral = blefarite.","Higiene palpebral diária.","—",{blef:3}),"palp");
  add(AY("tel","Ardor que piora no fim do dia ou com telas?","ARDOR OCULAR COM PIORA VESPERTINA/USO DE TELAS"),Y("Piora no fim do dia e com telas = olho seco.","Lágrima artificial.","—",{seco:3}),"bor");
  add(EXF("av","Acuidade visual reduzida?","ACUIDADE VISUAL REDUZIDA (___ OD / ___ OE)","ACUIDADE VISUAL PRESERVADA"),Y("Acuidade visual é o sinal vital do olho: conjuntivite NÃO reduz a visão.","Baixa visual = encaminhar à oftalmologia.","Visão preservada favorece causa benigna.",{glau:2,uve:2,desc:2,conj:-1},{glau:-1,uve:-1,desc:-2}));
  add(EXF("rfm","Reflexo fotomotor lento ou ausente?","REFLEXO FOTOMOTOR LENTIFICADO","REFLEXO FOTOMOTOR PRESERVADO"),Y("Pupila média e pouco reativa = glaucoma agudo; miose dolorosa = uveíte.","Tonometria/oftalmologia.","—",{glau:3,uve:1}));
  add(EXF("lin","Linfonodo pré-auricular palpável?","LINFONODO PRÉ-AURICULAR PALPÁVEL","SEM LINFONODOMEGALIA PRÉ-AURICULAR"),Y("Linfonodo pré-auricular = conjuntivite viral (adenovírus): muito contagiosa.","Afastamento e higiene das mãos por 7–14 dias.","—",{conjv:3}));
  add(EXF("ever","Corpo estranho sob a pálpebra (eversão)?","CORPO ESTRANHO EM CONJUNTIVA TARSAL SUPERIOR","EVERSÃO PALPEBRAL SEM CORPO ESTRANHO"),Y("Eversão da pálpebra superior acha o corpo estranho que a fluoresceína só sugere (riscos verticais).","Remoção com cotonete/agulha após anestésico.","—",{ce:5}));
  R.ex.push(["Acuidade visual (tabela de Snellen ou contar dedos)",()=>"p","Obrigatória em todo olho vermelho: baixa visual separa urgência de conjuntivite.","—","AAO PPP 2023"],
    ["Avaliação oftalmológica no mesmo dia / mapeamento de retina",(c)=>c.desc>=3||c.hz>=3||c.glau>=3||c.uve>=3?"p":null,"Suspeita de descolamento, oclusão, zóster ocular, glaucoma ou uveíte.","Conjuntivite com visão normal: não precisa.","AAO PPP"],
    ["VHS e PCR",(c,v,x)=>c.desc>=3&&x.id!=null&&x.id>50?"c":null,"Perda visual súbita > 50 anos: arterite temporal.","","ACR 2021"],
    ["Cultura da secreção",(c,v)=>c.conjb>=3&&v.len==="s"?"c":null,"Usuário de lente com secreção purulenta (Pseudomonas).","Conjuntivite comum: não precisa.","AAO PPP 2023"]);
})();

// ---------- EPISTAXE ----------
NQ("epis",{nome:"Epistaxe (sangramento nasal)",q:"EPISTAXE",f:1,it:[
  AO("lad","Lado",LADO),AO("dur","Há quanto tempo",[["< 30 min","HÁ MENOS DE 30 MINUTOS"],["30 min–2 h","HÁ ___ MINUTOS"],["> 2 h","HÁ MAIS DE 2 HORAS"]]),
  AY("cmp","Continua sangrando após 15 min de compressão correta?","SANGRAMENTO PERSISTENTE APÓS COMPRESSÃO ADEQUADA"),
  AY("gar","Sangue escorrendo pela garganta?","SANGUE ESCORRENDO PARA OROFARINGE"),
  AY("ton","Tontura ou desmaio?","TONTURA"),AY("out","Sangramento em gengiva ou manchas roxas?","GENGIVORRAGIA/EQUIMOSES"),
  AY("tra","Trauma de face/nariz?","TRAUMA NASAL"),AY("rec","Episódios repetidos?","EPISÓDIOS PRÉVIOS DE EPISTAXE","EPISTAXE PRÉVIA","h"),
  AY("ac","Anticoagulante?","USO DE ANTICOAGULANTE (___)","ANTICOAGULANTE","h"),AY("aas","AAS ou clopidogrel?","USO DE ANTIAGREGANTE","ANTIAGREGANTE","h"),
  AY("has","Hipertensão?","HAS","HAS","h"),AY("obs","Obstrução nasal de um lado só há semanas?","OBSTRUÇÃO NASAL UNILATERAL PROGRESSIVA"),
  EXF("kie","Ponto sangrante visível no septo anterior?","PONTO SANGRANTE EM ÁREA DE KIESSELBACH","SEM PONTO SANGRANTE ANTERIOR VISÍVEL"),
  EXF("hse","Abaulamento do septo (hematoma)?","ABAULAMENTO SEPTAL (HEMATOMA)","SEM HEMATOMA SEPTAL")]});
NR("epis",{H:{ant:["Epistaxe anterior (Kiesselbach)",2],post:["Epistaxe posterior",0,1],coag:["Anticoagulação excessiva / coagulopatia",0,1],hip:["Hipovolemia / anemia aguda",0,1],tra:["Fratura nasal / hematoma de septo",0],tum:["Neoplasia nasossinusal",0,1]},
 dm(x,add){ if(x.V&&x.V.fc!=null&&x.V.fc>100) add("hip",2,"FC > 100"); if(x.V&&x.V.pas!=null&&x.V.pas<100) add("hip",3,"PAS < 100"); if(x.id!=null&&x.id>=60) add("post",1,"idade ≥ 60"); },
 w:{lad:W("Bilateral ou alternando: pensar em sangramento posterior ou coagulopatia.",{},{"bilateral":{post:1,coag:1}}),
  dur:W("Tempo de sangramento ativo estima a perda.",{},{"> 2 h":{hip:2,post:1}}),
  cmp:Y("Falha de 15 min de compressão contínua (narinas pinçadas, cabeça para frente) = tamponamento/cauterização.","Vasoconstritor tópico (oximetazolina), cauterização com nitrato de prata se ponto visível, ou tampão anterior.","Parou com compressão: alta com orientações.",{post:2,ant:1}),
  gar:Y("Sangue para a garganta com compressão adequada sugere fonte posterior.","Tampão posterior/balão e ORL.","—",{post:4}),
  ton:Y("Tontura = perda volêmica relevante.","Hb, acesso venoso.","—",{hip:3}),out:Y("Sangramento em outros sítios = coagulopatia/plaquetopenia.","Hemograma e coagulograma.","—",{coag:4}),
  tra:Y("Trauma: fratura nasal e hematoma de septo (drenar em 24 h — risco de necrose da cartilagem).","Inspecionar septo.","—",{tra:3}),
  rec:Y("Recorrência: telangiectasia, lesão local ou neoplasia.","Nasofibroscopia eletiva com ORL.","—",{tum:1,ant:1}),
  ac:Y("Anticoagulante: checar INR; em geral NÃO suspender se o sangramento for controlado localmente (AAO-HNS 2020).","TP/INR.","—",{coag:2}),aas:Y("Antiagregante aumenta a duração do sangramento.","Não suspender rotineiramente.","—",{coag:1}),
  has:Y("HAS associa-se a epistaxe, mas não reduzir PA agressivamente na emergência só por isso.","—","—",{post:1}),
  obs:Y("Obstrução unilateral progressiva + epistaxe = neoplasia (angiofibroma no adolescente masculino).","Nasofibroscopia.","—",{tum:4}),
  kie:Y("Ponto anterior visível = cauterização química.","Nitrato de prata após anestesia tópica; um lado só do septo.","Sem ponto anterior com sangramento ativo: considerar posterior.",{ant:3},{post:2}),
  hse:Y("Hematoma septal = drenagem.","ORL/drenagem no mesmo dia.","—",{tra:4})},
 ex:[["Hemograma (Hb/plaquetas)",(c)=>c.hip>=2||c.post>=3||c.coag>=3?"p":null,"Sangramento volumoso, posterior ou suspeita de coagulopatia.","Epistaxe anterior autolimitada: dispensável (AAO-HNS 2020).","AAO-HNS 2020"],
  ["TP/INR e TTPa",(c,v)=>v.ac==="s"||c.coag>=3?"p":null,"Anticoagulado ou sangramento em outros sítios.","Sem anticoagulante nem suspeita de coagulopatia: não pedir.","AAO-HNS 2020"],
  ["Nasofibroscopia / avaliação ORL",(c)=>c.post>=4||c.tum>=3?"p":null,"Sangramento posterior ou suspeita de neoplasia.","","AAO-HNS 2020"]]});

// ---------- ODONTALGIA ----------
NQ("dente",{nome:"Dor de dente / odontalgia",q:"ODONTALGIA",f:1,it:[
  AO("dur","Há quanto tempo",H24),
  AY("fri","Dor provocada pelo frio que passa logo?","DOR PROVOCADA POR FRIO, DE CURTA DURAÇÃO"),
  AY("esp","Dor espontânea e latejante que persiste?","DOR ESPONTÂNEA, PULSÁTIL E PERSISTENTE"),
  AY("mas","Dor ao mastigar ou tocar o dente?","DOR À MASTIGAÇÃO/PERCUSSÃO DENTÁRIA"),
  AY("inc","Inchaço na gengiva ou rosto?","EDEMA GENGIVAL/FACIAL"),AY("feb","Febre?","FEBRE"),
  AY("tri","Dificuldade para abrir a boca?","TRISMO"),AY("pes","Inchaço no pescoço ou embaixo da língua?","EDEMA CERVICAL/SUBMANDIBULAR OU DE ASSOALHO DE BOCA"),
  AY("deg","Dificuldade para engolir ou respirar?","DISFAGIA/DISPNEIA"),AY("ext","Extração dentária nos últimos dias?","EXTRAÇÃO DENTÁRIA RECENTE","EXTRAÇÃO RECENTE","h"),
  AY("esf","Dor na mandíbula que vem com esforço?","DOR MANDIBULAR AOS ESFORÇOS"),AY("sin","Dor em vários dentes de cima que piora ao abaixar a cabeça?","DOR EM ARCADA SUPERIOR COM PIORA À FLEXÃO DA CABEÇA"),
  AY("dm","Diabetes/imunossupressão?","DIABETES/IMUNOSSUPRESSÃO","DIABETES/IMUNOSSUPRESSÃO","h")]});
NR("dente",{H:{prev:["Pulpite reversível / sensibilidade dentinária",1],pirr:["Pulpite irreversível",1],absc:["Abscesso periapical / periodontal",0],lud:["Angina de Ludwig / infecção de espaço profundo",0,1],alv:["Alveolite (pós-extração)",0],sca:["Dor referida cardíaca (SCA)",0,1],sin:["Rinossinusite maxilar",0]},
 dm(x,add){ if(x.V&&x.V.tax!=null&&x.V.tax>=37.8) add("absc",1,"febre aferida"); },
 w:{dur:W("Tempo de evolução.",{},{}),
  fri:Y("Dor ao frio que cessa em segundos = pulpite reversível.","Analgésico e dentista; antibiótico NÃO indicado (ADA 2019).","—",{prev:3}),
  esp:Y("Dor espontânea, latejante e persistente = pulpite irreversível.","Analgesia (ibuprofeno + paracetamol é o melhor esquema — ADA 2024); tratamento endodôntico; antibiótico não alivia (ADA 2019).","—",{pirr:3,prev:-1}),
  mas:Y("Dor à percussão = periodontite apical/abscesso.","Drenagem odontológica.","—",{absc:2}),
  inc:Y("Edema = abscesso.","Antibiótico só com sinais sistêmicos ou celulite (amoxicilina 500 mg 8/8 h; alérgico: clindamicina).","—",{absc:3}),
  feb:Y("Febre = disseminação.","Antibiótico + drenagem.","—",{absc:2,lud:1}),tri:Y("Trismo = infecção de espaço mastigatório/profundo.","Hospital se trismo importante.","—",{lud:3}),
  pes:Y("Edema de assoalho bucal/submandibular bilateral = angina de Ludwig: risco de obstrução de via aérea.","Via aérea, ATB IV, TC e cirurgia.","—",{lud:5}),
  deg:Y("Disfagia/dispneia = via aérea em risco.","Emergência: preparar via aérea difícil.","—",{lud:5}),
  ext:Y("Dor forte 2–4 dias após extração, alvéolo vazio = alveolite.","Irrigação e curativo alveolar (dentista); analgesia.","—",{alv:4}),
  esf:Y("Dor mandibular aos esforços = equivalente anginoso.","ECG.","—",{sca:5}),
  sin:Y("Dor em vários dentes superiores com piora ao inclinar = sinusite maxilar.","Tratar como rinossinusite.","—",{sin:4,pirr:-1}),
  dm:Y("DM/imunossupressão: infecção odontogênica dissemina mais.","Limiar menor para ATB.","—",{absc:1,lud:1})},
 ex:[["ECG",(c)=>c.sca>=3?"p":null,"Dor mandibular aos esforços.","—","SBC 2021"],
  ["TC de pescoço com contraste + hemograma",(c)=>c.lud>=4?"p":null,"Suspeita de infecção de espaço profundo.","Abscesso dentário localizado: não precisa.","—"]]});

// ---------- FERIMENTO / LACERAÇÃO ----------
NQ("ferida",{nome:"Ferimento / laceração",q:"FERIMENTO",f:0,it:[
  AO("mec","Mecanismo",[["corte limpo","CORTO-CONTUSO POR OBJETO LIMPO (___)"],["objeto sujo/enferrujado","POR OBJETO SUJO/ENFERRUJADO (___)"],["perfurante (prego)","PERFURANTE (___)"],["esmagamento","POR ESMAGAMENTO"],["mordedura","POR MORDEDURA (___)"],["vidro","POR VIDRO"]]),
  AO("tem","Há quanto tempo",[["< 6 h","HÁ MENOS DE 6 HORAS"],["6–12 h","HÁ 6 A 12 HORAS"],["12–24 h","HÁ 12 A 24 HORAS"],["> 24 h","HÁ MAIS DE 24 HORAS"]]),
  AO("loc","Local",[["face/couro cabeludo","EM FACE/COURO CABELUDO"],["mão/dedo","EM MÃO/DEDO ___"],["membro","EM MEMBRO ___"],["tronco","EM TRONCO"],["pé","EM PÉ"]]),
  AY("vac","Antitetânica há menos de 5 anos?","VACINA ANTITETÂNICA HÁ MENOS DE 5 ANOS",null,"h","SEM VACINA ANTITETÂNICA HÁ MENOS DE 5 ANOS / DESCONHECIDA"),
  AY("vac3","Recebeu as 3 doses básicas?","ESQUEMA BÁSICO COMPLETO (3 DOSES)",null,"h","ESQUEMA BÁSICO INCOMPLETO/DESCONHECIDO"),
  AY("dm","Diabetes/imunossupressão?","DIABETES/IMUNOSSUPRESSÃO","DIABETES/IMUNOSSUPRESSÃO","h"),AY("ac","Anticoagulante?","USO DE ANTICOAGULANTE","ANTICOAGULANTE","h"),
  EXF("pul","Sangramento pulsátil ou hematoma em expansão?","SANGRAMENTO PULSÁTIL/HEMATOMA EM EXPANSÃO","SEM SANGRAMENTO ARTERIAL"),
  EXF("ten","Déficit de flexão ou extensão?","DÉFICIT DE ___ (TENDÃO)","FLEXÃO E EXTENSÃO PRESERVADAS"),
  EXF("sen","Sensibilidade distal alterada?","HIPOESTESIA DISTAL ___","SENSIBILIDADE DISTAL PRESERVADA"),
  EXF("cor","Corpo estranho/vidro na ferida?","CORPO ESTRANHO NO LEITO DA FERIDA","SEM CORPO ESTRANHO VISÍVEL"),
  EXF("art","Ferida sobre articulação com saída de líquido?","FERIMENTO EM ÁREA ARTICULAR ___","SEM COMUNICAÇÃO ARTICULAR APARENTE"),
  EXF("inf","Pus, hiperemia ou calor local?","SINAIS FLOGÍSTICOS/SECREÇÃO PURULENTA","SEM SINAIS FLOGÍSTICOS"),
  EXF("tam","Tamanho e profundidade descritos?","FERIMENTO DE ___ CM, ATINGINDO ___","FERIMENTO SUPERFICIAL")]});
NR("ferida",{H:{simp:["Ferimento simples (sutura primária)",2],vas:["Lesão vascular",0,1],ten:["Lesão tendínea",0],ner:["Lesão nervosa",0],cor:["Corpo estranho retido",0],art:["Lesão articular (artrotomia traumática)",0,1],inf:["Ferida infectada (sem sutura primária)",0],ttn:["Profilaxia de tétano indicada",0,1]},
 dm(x,add){},
 w:{mec:W("Mecanismo define contaminação e exames.",{"vidro":"Vidro: RX (vidro > 2 mm aparece em ~ 99%).","perfurante (prego)":"Prego no pé atravessando tênis: Pseudomonas.","mordedura":"Mordedura: ver protocolo de raiva e amoxicilina-clavulanato."},{"objeto sujo/enferrujado":{ttn:2,inf:1},"perfurante (prego)":{ttn:2,cor:1},"esmagamento":{ttn:1,ten:1,simp:-1},"mordedura":{inf:2,ttn:1,simp:-1},"vidro":{cor:2,ten:1}}),
  tem:W("Sem 'hora de ouro' rígida: face/couro cabeludo podem ser suturados até ~24 h; demais áreas limpas até 12–18 h; contaminadas/tardias: fechamento retardado.",{},{"12–24 h":{inf:1},"> 24 h":{inf:2,simp:-1}}),
  loc:W("Mão: testar cada tendão e nervo digital isoladamente.",{},{"mão/dedo":{ten:1,ner:1},"pé":{inf:1}}),
  vac:Y("Ferida com antitetânica há < 5 anos: não precisa de reforço.","—","Reforço (dT) se última dose > 5 anos em ferida de risco ou > 10 anos em ferida limpa (MS).",{ttn:-2},{ttn:2}),
  vac3:Y("Esquema completo: só reforço conforme o tempo.","—","Esquema incompleto em ferida de alto risco: vacina + imunoglobulina/soro antitetânico (MS).",{},{ttn:3}),
  dm:Y("DM/imunossupressão: maior risco de infecção.","Considerar ATB profilático em ferida contaminada.","—",{inf:1}),ac:Y("Anticoagulado: hemostasia por compressão; checar INR se sangramento persistente.","—","—",{}),
  pul:Y("Sangramento pulsátil/hematoma em expansão = lesão arterial.","Compressão direta, torniquete se necessário; cirurgia vascular.","—",{vas:5}),
  ten:Y("Déficit de movimento = tendão.","Exploração; tendão flexor da mão: cirurgia em até 7–10 dias.","—",{ten:5}),
  sen:Y("Hipoestesia distal = nervo.","Microcirurgia/ortopedia eletiva precoce.","—",{ner:5}),
  cor:Y("Corpo estranho visível.","Remover; RX se vidro/metal.","—",{cor:4}),art:Y("Ferida articular = artrotomia: risco de artrite séptica.","ATB IV e ortopedia.","—",{art:5}),
  inf:Y("Ferida infectada não deve ser suturada.","Limpeza, drenagem, ATB (cefalexina) e retorno.","—",{inf:5,simp:-3}),
  tam:Y("Descrever tamanho, profundidade e bordas na evolução.","—","—",{})},
 ex:[["RX da região",(c,v)=>v.mec==="vidro"||v.mec==="esmagamento"||c.cor>=3?"p":null,"Vidro/metal ou esmagamento (fratura).","Corte limpo por objeto não radiopaco: dispensável.","—"],
  ["Vacina dT ± imunoglobulina antitetânica",(c)=>c.ttn>=2?"p":null,"Esquema vacinal indefinido ou última dose antiga.","Vacinado há < 5 anos: não precisa.","MS — Guia de Vigilância em Saúde"]]});

// ---------- QUEIMADURA ----------
NQ("qmd",{nome:"Queimadura",q:"QUEIMADURA",f:1,it:[
  AO("age","Agente",[["líquido quente","POR ESCALDAMENTO"],["chama","POR CHAMA"],["elétrica","ELÉTRICA"],["química","QUÍMICA (___)"],["contato","POR CONTATO COM SUPERFÍCIE QUENTE"],["sol","SOLAR"]]),
  AO("tem","Há quanto tempo",H24),
  AO("sup","Superfície (palma do paciente ≈ 1%)",[["< 10%","ATINGINDO MENOS DE 10% DA SCQ"],["10–20%","ATINGINDO 10 A 20% DA SCQ"],["> 20%","ATINGINDO MAIS DE 20% DA SCQ"]]),
  AO("pro","Profundidade",[["vermelha sem bolha","DE 1º GRAU (ERITEMA)"],["bolhas, dolorosa","DE 2º GRAU SUPERFICIAL (FLICTENAS)"],["branca/indolor/couro","DE 2º GRAU PROFUNDO/3º GRAU"]]),
  AY("fac","Face ou pescoço?","EM FACE/PESCOÇO"),AY("mao","Mãos ou pés?","EM MÃOS/PÉS"),AY("gen","Genitais ou períneo?","EM GENITÁLIA/PERÍNEO"),AY("arti","Sobre grandes articulações?","SOBRE GRANDES ARTICULAÇÕES"),
  AY("inal","Ambiente fechado/fumaça?","EXPOSIÇÃO A FUMAÇA EM AMBIENTE FECHADO"),AY("rou","Rouquidão ou tosse com fuligem?","ROUQUIDÃO/ESCARRO CARBONÁCEO"),
  AY("alt","Choque de alta tensão (> 1000 V) ou raio?","CHOQUE DE ALTA TENSÃO"),AY("mt","História não compatível com a lesão (maus-tratos)?","HISTÓRIA INCOMPATÍVEL COM A LESÃO"),
  EXF("cir","Queimadura circunferencial em membro ou tórax?","QUEIMADURA CIRCUNFERENCIAL EM ___","SEM QUEIMADURAS CIRCUNFERENCIAIS"),
  EXF("vib","Vibrissas queimadas ou fuligem na boca?","VIBRISSAS CHAMUSCADAS/FULIGEM EM OROFARINGE","SEM SINAIS DE LESÃO INALATÓRIA")]});
NR("qmd",{H:{peq:["Queimadura pequena (tratamento ambulatorial)",2],gra:["Grande queimado / critério de transferência para CTQ",0,1],ina:["Lesão inalatória / intoxicação por CO",0,1],ele:["Lesão elétrica (arritmia, rabdomiólise)",0,1],qui:["Queimadura química",0,1],com:["Síndrome compartimental (escara circunferencial)",0,1],mt:["Maus-tratos",0,1]},
 dm(x,add){ if(x.id!=null&&(x.id<10||x.id>=60)) add("gra",1,"extremos de idade"); },
 w:{age:W("O agente muda a conduta.",{"elétrica":"Elétrica: ECG e CK sempre.","química":"Química: irrigação abundante por 20–30 min antes de tudo."},{"elétrica":{ele:3},"química":{qui:4},"chama":{ina:1},"sol":{peq:2}}),
  tem:W("Tempo desde a queimadura (reposição de Parkland conta a partir da hora do acidente).",{},{}),
  sup:W("SCQ pela regra dos 9 ou palma (1%); NÃO contar 1º grau. Parkland: 2–4 mL × kg × %SCQ (metade nas 8 h iniciais) em adulto > 20% (criança > 10%).",{"> 20%":"Grande queimado: acesso, Parkland, sonda vesical, transferência.","10–20%":"Criança: já é grande queimado."},{"< 10%":{peq:2},"10–20%":{gra:2},"> 20%":{gra:5,peq:-3}}),
  pro:W("Profundidade.",{"branca/indolor/couro":"2º profundo/3º: cirurgia plástica/CTQ."},{"vermelha sem bolha":{peq:2},"bolhas, dolorosa":{peq:1},"branca/indolor/couro":{gra:2}}),
  fac:Y("Face/pescoço = área nobre (critério de encaminhamento).","—","—",{gra:2,ina:1}),mao:Y("Mãos/pés = área nobre.","—","—",{gra:2}),gen:Y("Genital/períneo = área nobre; em criança pensar em maus-tratos.","—","—",{gra:2,mt:1}),arti:Y("Grandes articulações: risco de contratura.","—","—",{gra:1}),
  inal:Y("Fumaça em ambiente fechado = lesão inalatória e CO.","O2 100%; considerar intubação precoce.","—",{ina:3}),
  rou:Y("Rouquidão/escarro carbonáceo = via aérea em risco.","Intubação precoce antes do edema.","—",{ina:5}),
  alt:Y("Alta tensão: lesão profunda maior que a pele sugere; arritmia e rabdomiólise.","Monitor, ECG, CK, hidratação para diurese 1 mL/kg/h.","—",{ele:5,gra:2}),
  mt:Y("Padrão em luva/meia, imersão, bordas nítidas ou história incoerente = maus-tratos.","Notificação compulsória e Conselho Tutelar (criança) — ECA.","—",{mt:5}),
  cir:Y("Escara circunferencial = risco de síndrome compartimental/restrição ventilatória.","Escarotomia (CTQ).","—",{com:5,gra:2}),
  vib:Y("Vibrissas queimadas/fuligem = inalação.","Via aérea.","—",{ina:3})},
 ex:[["ECG",(c,v)=>v.age==="elétrica"?"p":null,"Toda queimadura elétrica.","—","ABA"],["CK e urina (mioglobinúria)",(c,v)=>v.age==="elétrica"||c.gra>=4?"p":null,"Rabdomiólise na elétrica/grande queimado.","Queimadura pequena: dispensável.","ABA"],
  ["Gasometria com carboxiemoglobina (se disponível)",(c)=>c.ina>=3?"p":null,"Inalação de fumaça (oxímetro superestima a SpO2).","","ABA"],
  ["Hemograma, eletrólitos, função renal",(c)=>c.gra>=4?"p":null,"Grande queimado.","Queimadura pequena: não.","MS Cartilha 2012"]]});

// ---------- ALERGIA / ANAFILAXIA ----------
NQ("alerg",{nome:"Reação alérgica / anafilaxia",q:"REAÇÃO ALÉRGICA",f:1,it:[
  AO("gat","Gatilho provável",[["medicamento","APÓS USO DE ___ (MEDICAMENTO)"],["alimento","APÓS INGESTÃO DE ___"],["picada de inseto","APÓS PICADA DE ___"],["látex/contato","APÓS CONTATO COM ___"],["desconhecido","SEM GATILHO IDENTIFICADO"]]),
  AO("tem","Início após exposição",[["< 30 min","MINUTOS APÓS A EXPOSIÇÃO"],["30 min–2 h","30 MINUTOS A 2 HORAS APÓS"],["horas–dias","HORAS A DIAS APÓS"]]),
  AY("urt","Urticária ou coceira no corpo?","URTICÁRIA/PRURIDO"),AY("lab","Inchaço de lábios ou pálpebras?","ANGIOEDEMA DE LÁBIOS/PÁLPEBRAS"),
  AY("lin","Inchaço de língua ou garganta?","EDEMA DE LÍNGUA/OROFARINGE"),AY("rou","Rouquidão ou voz abafada?","ROUQUIDÃO"),
  AY("dis","Falta de ar?","DISPNEIA"),AY("chi","Chiado?","SIBILÂNCIA"),AY("ton","Tontura ou desmaio?","TONTURA/SÍNCOPE"),
  AY("gi","Vômitos ou cólica?","VÔMITOS/DOR ABDOMINAL EM CÓLICA"),
  AY("muc","Bolhas na boca, olhos ou genitais?","LESÕES BOLHOSAS EM MUCOSAS"),AY("feb","Febre com manchas que doem?","FEBRE COM LESÕES CUTÂNEAS DOLOROSAS"),
  AY("prev","Anafilaxia prévia?","ANAFILAXIA PRÉVIA","ANAFILAXIA PRÉVIA","h"),AY("iec","Usa IECA (enalapril, captopril)?","USO DE IECA (___)","IECA","h"),AY("bb","Usa betabloqueador?","USO DE BETABLOQUEADOR","BETABLOQUEADOR","h"),
  AY("asm","Asma?","ASMA","ASMA","h")]});
NR("alerg",{reg:["WAO"],H:{urt:["Urticária aguda isolada",2],ana:["Anafilaxia",0,1],brad:["Angioedema por bradicinina (IECA/hereditário)",0,1],ssj:["SSJ/NET / farmacodermia grave",0,1],asm:["Broncoespasmo/asma desencadeada",0]},
 dm(x,add){ if(x.V&&x.V.pas!=null&&x.V.pas<90) add("ana",4,"PAS < 90"); if(x.V&&x.V.sat!=null&&x.V.sat<94) add("ana",2,"SpO2 < 94%"); },
 cap:{ang:5},
 w:{gat:W("Gatilho.",{"medicamento":"Suspender e registrar alergia no prontuário.","picada de inseto":"Retirar ferrão raspando."},{"medicamento":{ssj:1},"desconhecido":{brad:1}}),
  tem:W("Anafilaxia começa em minutos a 2 h; SSJ/NET em dias (4–28 d após droga nova).",{},{"< 30 min":{ana:1},"horas–dias":{ssj:2,ana:-1}}),
  urt:Y("Urticária isolada sem outro sistema = anti-histamínico H1 de 2ª geração (cetirizina/loratadina) — corticoide curto opcional.","Alta com anti-H1.","Angioedema SEM urticária, em uso de IECA = bradicinina (não responde a adrenalina/anti-H1).",{urt:2},{brad:2}),
  lab:Y("Angioedema.","—","—",{ana:1,brad:1}),lin:Y("Edema de língua/orofaringe = via aérea em risco.","Adrenalina IM; preparar via aérea difícil.","—",{ana:3,brad:2},{}),
  rou:Y("Rouquidão = edema de laringe.","Adrenalina IM; via aérea.","—",{ana:3}),dis:Y("Dispneia = envolvimento respiratório (critério de anafilaxia com pele).","Adrenalina IM 0,01 mg/kg (máx 0,5 mg adulto) no vasto lateral.","—",{ana:3}),
  chi:Y("Sibilância.","Adrenalina + salbutamol.","—",{ana:2,asm:2}),ton:Y("Tontura/síncope = hipotensão/hipoperfusão.","Adrenalina IM, decúbito com pernas elevadas, SF 20 mL/kg.","—",{ana:4}),
  gi:Y("Sintomas GI intensos contam como órgão-alvo em alergia alimentar/picada (WAO 2020).","—","—",{ana:1}),
  muc:Y("Lesões em mucosas + pele dolorosa/descolando = SSJ/NET.","Suspender a droga, internar (UTI/queimados).","—",{ssj:5,urt:-2}),feb:Y("Febre com lesões dolorosas: SSJ/NET ou DRESS.","Hemograma (eosinofilia), TGO/TGP.","—",{ssj:3}),
  prev:Y("Anafilaxia prévia aumenta risco de reação grave.","Observação mais longa; prescrever autoinjetor/encaminhar ao alergista.","—",{ana:1}),
  iec:Y("IECA: angioedema sem urticária por bradicinina.","Suspender IECA definitivamente (BRA com cautela).","—",{brad:3}),
  bb:Y("Betabloqueador: anafilaxia refratária à adrenalina.","Glucagon 1–5 mg IV se refratária.","—",{ana:1}),asm:Y("Asma: fator de risco de anafilaxia fatal.","—","—",{ana:1,asm:1})},
 ex:[["Observação após adrenalina (mínimo 4–6 h; 12–24 h se grave/bifásica)",(c,v,x,rg)=>c.ana>=4||(rg.WAO&&rg.WAO.cor==="r")?"p":null,"Anafilaxia tratada: risco de reação bifásica.","—","WAO 2020"],
  ["Hemograma, TGO/TGP, creatinina",(c)=>c.ssj>=3?"p":null,"Farmacodermia grave (SSJ/NET/DRESS).","Urticária aguda: nenhum exame é necessário.","—"]]});
SP_REG.WAO=(v,x)=>{ const pele=[v.urt,v.lab,v.lin].some(a=>a==="s")?true:([v.urt,v.lab,v.lin].every(a=>a==="n")?false:null);
  const resp=[v.dis,v.chi,v.rou,v.lin].some(a=>a==="s")?true:([v.dis,v.chi,v.rou].every(a=>a==="n")?false:null);
  const pas=x.V&&x.V.pas; const hip=v.ton==="s"||(pas!=null&&pas<90)?true:(v.ton==="n"&&pas!=null?false:null);
  const gi=v.gi==="s"&&(v.gat==="alimento"||v.gat==="picada de inseto")?true:(v.gi==="n"?false:null);
  const cr=[["Pele/mucosa (urticária, angioedema)",pele],["Respiratório (dispneia, sibilância, estridor/rouquidão)",resp],["Hipotensão ou síncope",hip],["GI intenso (alimento/picada)",gi]];
  if(!cr.some(c=>c[1]!=null)) return null;
  const R={n:"Critérios de anafilaxia (WAO 2020)",crit:cr,falta:cr.filter(c=>c[1]==null).map(c=>c[0]),src:"WAO Anaphylaxis Guidance 2020; ASBAI"};
  const alergeno=v.gat&&v.gat!=="desconhecido";
  if((pele&&(resp||hip||gi))||(alergeno&&(hip||resp))){ R.cor="r"; R.add={ana:6,urt:-2}; R.res="ANAFILAXIA: adrenalina IM 0,01 mg/kg (máx 0,5 mg adulto / 0,3 mg criança) na coxa, repetir a cada 5–15 min; O2, SF, decúbito. Anti-H1/corticoide são adjuvantes, não substituem."; R.falta=[]; return R; }
  if(R.falta.length){ R.cor="n"; R.res="incompleto — perguntar respiratório e hipotensão"; return R; }
  R.cor="g"; R.res="sem critérios de anafilaxia: tratar como reação cutânea"; return R; };

// ---------- CORPO ESTRANHO ----------
NQ("cest",{nome:"Corpo estranho (ouvido, nariz, engolido, aspirado)",q:"CORPO ESTRANHO",f:0,it:[
  AO("loc","Local",[["ouvido","EM CONDUTO AUDITIVO ___"],["nariz","EM FOSSA NASAL ___"],["engoliu","INGERIDO"],["aspirou (via aérea)","COM SUSPEITA DE ASPIRAÇÃO"],["olho","OCULAR"],["pele","EM PARTES MOLES (___)"]]),
  AO("tip","Tipo",[["orgânico (semente, inseto)","ORGÂNICO (___)"],["bateria botão","BATERIA EM BOTÃO"],["ímã","ÍMÃ"],["pontiagudo","PONTIAGUDO (___)"],["moeda/brinquedo","MOEDA/BRINQUEDO"],["alimento","BOLO ALIMENTAR"]]),
  AO("tem","Há quanto tempo",H24),
  AY("eng","Engasgo ou tosse súbita na hora?","ENGASGO/TOSSE SÚBITA NO MOMENTO"),AY("dis","Falta de ar ou chiado?","DISPNEIA/SIBILÂNCIA"),
  AY("sal","Não consegue engolir a saliva/babando?","SIALORREIA (INCAPAZ DE DEGLUTIR SALIVA)"),AY("dor","Dor no peito ou pescoço após engolir?","DOR TORÁCICA/CERVICAL APÓS INGESTÃO"),
  AY("abd","Dor abdominal ou vômitos?","DOR ABDOMINAL/VÔMITOS"),AY("mul","Mais de um ímã?","MAIS DE UM ÍMÃ INGERIDO"),
  AY("fet","Secreção fétida de um lado do nariz?","RINORREIA FÉTIDA UNILATERAL"),
  EXF("vis","Corpo estranho visível na otoscopia/rinoscopia?","CORPO ESTRANHO VISÍVEL ___","SEM CORPO ESTRANHO VISÍVEL"),
  EXF("mvr","MV reduzido ou sibilo localizado?","MV REDUZIDO/SIBILO LOCALIZADO EM ___","MV SIMÉTRICO SEM RUÍDOS LOCALIZADOS")]});
NR("cest",{H:{ouv:["CE de conduto auditivo",0],nar:["CE nasal",0],eso:["CE/impactação esofágica",0,1],asp:["Aspiração de CE (via aérea)",0,1],bat:["Bateria botão (necrose em 2 h)",0,1],ima:["Múltiplos ímãs (perfuração intestinal)",0,1],per:["Perfuração (esôfago/intestino)",0,1],olh:["CE ocular/corneano",0],pel:["CE em partes moles",0]},
 dm(){},
 w:{loc:W("Local.",{"ouvido":"Inseto vivo: matar com óleo/lidocaína antes de remover.","nariz":"Técnica do 'beijo da mãe' (pressão positiva) na criança."},{"ouvido":{ouv:4},"nariz":{nar:4},"engoliu":{eso:2},"aspirou (via aérea)":{asp:4},"olho":{olh:4},"pele":{pel:4}}),
  tip:W("Tipo.",{"bateria botão":"Bateria no esôfago: endoscopia em até 2 h; mel 10 mL a cada 10 min (> 1 ano, até 12 h da ingestão) enquanto aguarda (NASPGHAN).","ímã":"Mais de um ímã: endoscopia/cirurgia.","pontiagudo":"Pontiagudo no esôfago: endoscopia em até 24 h."},{"bateria botão":{bat:5},"ímã":{ima:2},"pontiagudo":{per:2,eso:1},"alimento":{eso:2}}),
  tem:W("Tempo.",{},{"> 3 dias":{per:1}}),
  eng:Y("Engasgo testemunhado = aspiração até prova em contrário (RX normal não exclui).","Broncoscopia se história sugestiva.","—",{asp:4}),dis:Y("Dispneia/chiado após engasgo = via aérea.","—","—",{asp:3}),
  sal:Y("Não engole saliva = obstrução esofágica completa: urgência endoscópica.","Endoscopia em até 6 h (ESGE).","—",{eso:5}),
  dor:Y("Dor torácica/cervical após ingestão: impactação ou perfuração.","RX/TC.","—",{eso:2,per:2}),abd:Y("Dor abdominal/vômitos com ímãs ou pontiagudo = obstrução/perfuração.","RX abdome, cirurgia.","—",{per:3,ima:1}),
  mul:Y("Dois ou mais ímãs se atraem através de alças: perfuração.","Remoção.","—",{ima:5}),fet:Y("Rinorreia fétida unilateral na criança = CE nasal esquecido.","Rinoscopia.","—",{nar:4}),
  vis:Y("Visível = remoção sob visão direta.","—","—",{ouv:1,nar:1,pel:1}),mvr:Y("Assimetria localizada = aspiração.","RX de tórax inspiração/expiração.","—",{asp:4})},
 ex:[["RX cervical + tórax + abdome (AP e perfil)",(c,v)=>v.loc==="engoliu"||c.bat>=3||c.ima>=2?"p":null,"Localizar objeto radiopaco (bateria: duplo contorno).","CE em ouvido/nariz visível: não precisa.","NASPGHAN 2015; ESGE 2016"],
  ["RX de tórax (inspiração e expiração)",(c)=>c.asp>=3?"p":null,"Aspiração: aprisionamento aéreo.","RX normal NÃO exclui aspiração.","—"],
  ["Endoscopia digestiva / broncoscopia",(c)=>c.bat>=4||c.eso>=4||c.ima>=4||c.asp>=5?"p":null,"Bateria no esôfago (≤ 2 h), obstrução completa, ímãs múltiplos ou aspiração.","Moeda em estômago assintomática: observação.","NASPGHAN 2015; ESGE 2016"],
  ["Teste de fluoresceína",(c,v)=>v.loc==="olho"?"p":null,"CE corneano/abrasão.","","—"]]});

// ---------- DOR ANAL ----------
NQ("anal",{nome:"Dor anal / sangramento anal",q:"DOR ANAL",f:1,it:[
  AO("dur","Há quanto tempo",H24),
  AY("eva","Dor intensa ao evacuar que dura depois?","DOR INTENSA À EVACUAÇÃO QUE PERSISTE APÓS"),AY("san","Sangue vivo no papel ou no vaso?","HEMATOQUEZIA (SANGUE VIVO)"),
  AY("nod","Nódulo roxo e doloroso na borda do ânus?","NODULAÇÃO VIOLÁCEA DOLOROSA EM BORDA ANAL"),AY("pro","Algo que sai ao evacuar e volta?","PROLAPSO AO EVACUAR COM REDUÇÃO ESPONTÂNEA"),
  AY("abau","Inchaço quente e endurecido ao lado do ânus?","ABAULAMENTO ENDURECIDO E QUENTE EM REGIÃO PERIANAL"),AY("feb","Febre?","FEBRE"),
  AY("fis","Saída de pus por um furinho perto do ânus?","DRENAGEM PURULENTA POR ORIFÍCIO PERIANAL"),AY("con","Constipação?","CONSTIPAÇÃO"),
  AY("hab","Mudança do hábito intestinal ou perda de peso?","ALTERAÇÃO DO HÁBITO INTESTINAL/PERDA PONDERAL"),
  AY("dm","Diabetes/imunossupressão?","DIABETES/IMUNOSSUPRESSÃO","DIABETES/IMUNOSSUPRESSÃO","h"),
  EXF("fiss","Fissura visível (geralmente posterior)?","FISSURA ANAL EM LINHA MÉDIA ___","SEM FISSURA VISÍVEL"),
  EXF("nec","Crepitação ou necrose em períneo?","CREPITAÇÃO/NECROSE PERINEAL","SEM CREPITAÇÃO OU NECROSE")]});
NR("anal",{H:{fis:["Fissura anal",1],htr:["Hemorroida externa trombosada",0],hin:["Doença hemorroidária interna",1],abs:["Abscesso perianal/anorretal",0,1],fst:["Fístula anal",0],cca:["Neoplasia colorretal/anal",0,1],fou:["Gangrena de Fournier",0,1]},
 dm(x,add){ if(x.id!=null&&x.id>=45) add("cca",1,"idade ≥ 45"); },
 w:{dur:W("Hemorroida trombosada: excisão se < 72 h; depois, tratamento conservador (ASCRS 2024).",{},{"< 6 h":{htr:1},"1–3 dias":{htr:1},"> 3 dias":{fis:1,abs:1}}),
  eva:Y("Dor lancinante à evacuação que dura minutos-horas = fissura.","Fibras, banho de assento, lidocaína tópica; nifedipino/diltiazem tópico (ASCRS 2023).","—",{fis:4}),
  san:Y("Sangue vivo: hemorroida ou fissura; > 45 anos ou sinais de alarme = colonoscopia.","—","—",{hin:2,fis:1,cca:1}),
  nod:Y("Nódulo violáceo doloroso = hemorroida externa trombosada.","< 72 h: excisão sob anestesia local; > 72 h: conservador.","—",{htr:5}),
  pro:Y("Prolapso redutível = hemorroida interna.","Fibras, flavonoides; ambulatorial.","—",{hin:3}),
  abau:Y("Abaulamento endurecido quente = abscesso: drenagem cirúrgica é o tratamento (ATB só se celulite/imunossupressão).","Drenagem na unidade ou cirurgia.","—",{abs:5}),
  feb:Y("Febre: abscesso profundo ou Fournier.","—","—",{abs:2,fou:1}),fis:Y("Orifício que drena = fístula.","Coloproctologia eletiva.","—",{fst:5}),
  con:Y("Constipação favorece fissura e hemorroida.","Fibra 25–30 g/dia e água.","—",{fis:1,hin:1}),
  hab:Y("Alteração do hábito/perda de peso = neoplasia.","Colonoscopia.","—",{cca:4}),dm:Y("DM/imunossupressão: abscesso evolui para Fournier.","Limiar baixo para internar.","—",{fou:2,abs:1}),
  fiss:Y("Fissura visível à abertura delicada das nádegas; lateral/múltipla = pensar em Crohn, HIV, sífilis, TB.","—","—",{fis:4}),
  nec:Y("Crepitação/necrose perineal = Fournier: emergência cirúrgica.","ATB amplo + desbridamento.","—",{fou:5})},
 ex:[["Hemograma e glicemia",(c)=>c.abs>=4||c.fou>=3?"p":null,"Abscesso extenso ou Fournier.","Fissura/hemorroida: não precisa.","ASCRS 2022"],["Colonoscopia (eletiva)",(c)=>c.cca>=3?"c":null,"Sangramento com sinais de alarme ou ≥ 45 anos.","","ASCRS"]]});

// ---------- RETENÇÃO URINÁRIA ----------
NQ("retu",{nome:"Retenção urinária / não consegue urinar",q:"DIFICULDADE PARA URINAR",f:1,it:[
  AO("dur","Há quanto tempo sem urinar",[["< 12 h","HÁ MENOS DE 12 HORAS"],["12–24 h","HÁ 12 A 24 HORAS"],["> 24 h","HÁ MAIS DE 24 HORAS"],["crônico (gotejamento)","COM GOTEJAMENTO/INCONTINÊNCIA POR TRANSBORDAMENTO"]]),
  AY("dor","Dor ou bexiga palpável acima do púbis?","DOR SUPRAPÚBICA COM BEXIGA PALPÁVEL"),AY("jat","Jato fraco e esforço há meses?","JATO URINÁRIO FRACO E ESFORÇO MICCIONAL HÁ MESES"),
  AY("med","Remédio novo (antigripal, anti-histamínico, antidepressivo, opioide)?","USO RECENTE DE ___ (ANTICOLINÉRGICO/SIMPATICOMIMÉTICO/OPIOIDE)"),
  AY("con","Constipação?","CONSTIPAÇÃO"),AY("feb","Febre ou ardência?","FEBRE/DISÚRIA"),AY("hem","Urina com sangue ou coágulos?","HEMATÚRIA COM COÁGULOS"),
  AY("neu","Fraqueza nas pernas ou dormência em sela?","FRAQUEZA EM MMII/ANESTESIA EM SELA"),AY("lom","Dor lombar nova?","LOMBALGIA RECENTE"),
  AY("cir","Cirurgia ou anestesia recente?","CIRURGIA/ANESTESIA RECENTE","CIRURGIA RECENTE","h"),
  EXF("tr","Próstata dolorosa ao toque retal?","PRÓSTATA DOLOROSA E AMOLECIDA AO TOQUE","PRÓSTATA ___ INDOLOR AO TOQUE"),
  EXF("glo","Globo vesical à palpação/percussão?","GLOBO VESICAL PALPÁVEL","SEM GLOBO VESICAL")]});
NR("retu",{H:{hpb:["Retenção por HPB",2,0,"M"],med:["Retenção por medicamento",0],cau:["Cauda equina / compressão medular",0,1],pro:["Prostatite aguda",0,1,"M"],coa:["Retenção por coágulo",0],fec:["Fecaloma",0],pos:["Retenção pós-operatória",0],irc:["Retenção crônica com lesão renal",0,1]},
 dm(x,add){ if(x.sx==="M"&&x.id!=null&&x.id>=50) add("hpb",2,"homem ≥ 50"); if(x.sx==="F") add("cau",1,"mulher com retenção: investigar causa neurológica/pélvica"); },
 w:{dur:W("Tempo.",{"crônico (gotejamento)":"Retenção crônica: creatinina e monitorar diurese pós-obstrutiva."},{"> 24 h":{irc:1},"crônico (gotejamento)":{irc:3,hpb:1}}),
  dor:Y("Retenção aguda é dolorosa; crônica costuma ser indolor.","Sondagem vesical de alívio/demora.","—",{hpb:1}),jat:Y("LUTS prévio = HPB.","Sonda + alfabloqueador (tansulosina 0,4 mg) e tentativa de retirada em 2–3 dias (EAU 2023).","—",{hpb:3}),
  med:Y("Anticolinérgicos, descongestionantes e opioides precipitam retenção.","Suspender a droga.","—",{med:4}),con:Y("Fecaloma comprime o colo vesical (idoso).","Toque retal; lavagem.","—",{fec:3}),
  feb:Y("Febre + retenção = prostatite/ITU; evitar sondagem uretral repetida se próstata muito dolorosa.","Urocultura, ATB.","—",{pro:3}),
  hem:Y("Coágulos = retenção por coágulo.","Sonda de 3 vias e irrigação.","—",{coa:4}),
  neu:Y("Déficit em MMII ou anestesia em sela = cauda equina: emergência.","RM de urgência.","—",{cau:5}),lom:Y("Lombalgia + retenção = cauda equina até prova em contrário.","Exame neurológico e tônus anal.","—",{cau:2}),
  cir:Y("Pós-operatório/raquianestesia.","Sondagem e retirada em 24–48 h.","—",{pos:4}),
  tr:Y("Próstata dolorosa = prostatite (toque gentil, sem massagem).","—","—",{pro:4}),glo:Y("Globo vesical confirma retenção.","Sondagem.","—",{hpb:1})},
 ex:[["Volume vesical (USG/bladder scan) ou sondagem",()=>"p","Confirmar retenção (> 300–400 mL).","—","EAU 2023"],
  ["Ureia, creatinina, potássio",(c,v)=>v.dur==="> 24 h"||c.irc>=2?"p":null,"Retenção prolongada/crônica (IRA pós-renal; diurese pós-obstrutiva).","Retenção aguda curta: opcional.","EAU 2023"],
  ["EAS e urocultura",(c)=>c.pro>=3?"p":null,"Febre/disúria.","","EAU"],["RM de coluna lombossacra",(c)=>c.cau>=4?"p":null,"Suspeita de cauda equina.","","NICE"]]});

// ---------- agrupamento, modelos e "outra" ----------
const ok=a=>a.filter(m=>typeof spModelo==="function"&&spModelo(m));
Object.assign(SP_AN_MOD,{epis:ok(["epistaxe"]),dente:ok(["odonto","odontalgia","abscdent"]),ferida:ok(["fcc","mord","contusao"]),qmd:ok(["queim","pqueim"]),alerg:ok(["urtic","anafil","panafil"]),
 cest:ok(["pcorpo","ceocular","ceouv","cenasal"]),anal:ok(["hemor","fissura","abscper","hemorr"]),retu:ok(["retur","hpb"])});
const _a=spAreas;
spAreas=function(ped){ const L=_a(ped).map(g=>[g[0],g[1].slice()]); const put=(n,ks)=>{ const g=L.find(x=>x[0]===n); if(g) ks.forEach(k=>{ if(!g[1].includes(k)) g[1].push(k); }); else L.push([n,ks]); };
  if(ped){ put("Outros",["cest","ferida","qmd","alerg","epis"]); return L; }
  put("Trauma",["ferida","qmd"]); put("Abdome",["anal"]); put("Urogenital",["retu"]); put("Outros",["olho","epis","dente","cest","alerg"]); return L; };
})();
