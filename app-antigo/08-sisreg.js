// ===== BLOCO 7 — SISREG: CÓDIGOS SIGTAP AMPLIADOS (conferidos na Tabela SUS, competência 11/2026) =====
(function(){
// remove código que não consta mais na tabela vigente
for(let i=SISREG.length-1;i>=0;i--) if(SISREG[i].c==="0303010223") SISREG.splice(i,1);
const f=SISREG.find(x=>x.c==="0305020056"); if(f) f.n="Tratamento da doença renal crônica - DRC";
const A=(g,rows)=>rows.forEach(([c,n,k,cid])=>{ if(!SISREG.some(x=>x.c===c)) SISREG.push({c,n,g,k:k||"",cid:cid||""}); });
A("Urgência / observação",[
 ["0301060029","Atendimento de urgência c/ observação até 24 horas em atenção especializada","observacao upa 24h permanencia"],
 ["0301060088","Diagnóstico e/ou atendimento de urgência em clínica médica","clinica medica urgencia"],
 ["0301060010","Diagnóstico e/ou atendimento de urgência em clínica pediátrica","pediatria crianca urgencia"],
 ["0301060070","Diagnóstico e/ou atendimento de urgência em clínica cirúrgica","cirurgia urgencia avaliacao cirurgica"],
 ["0301060100","Atendimento ortopédico com imobilização provisória","tala imobilizacao ortopedia fratura"]]);
A("Infectologia",[
 ["0303010053","Tratamento de outras doenças devidas a protozoários (B55 a B64)","leishmaniose toxoplasmose protozoario"],
 ["0303010100","Tratamento de helmintíases (B65 a B83)","verminose esquistossomose helminto"],
 ["0303010150","Tratamento de malária","malaria plasmodium"],
 ["0303010169","Tratamento de micoses (B35 a B49)","micose candidiase criptococo fungo"],
 ["0303010185","Tratamento de outras doenças causadas por espiroquetas (A65 a A69)","espiroqueta lyme"],
 ["0303010193","Tratamento de outras doenças causadas por vírus (B25 a B34)","citomegalovirus mononucleose virose"],
 ["0303010088","Tratamento de hanseníase","hanseniase reacao hansenica"]]);
A("Hematologia",[
 ["0303020032","Tratamento de anemia aplástica e outras anemias","anemia aplastica pancitopenia"],
 ["0303020075","Tratamento de hemofilias","hemofilia sangramento"],
 ["0303020083","Tratamento de outras doenças do sangue e dos órgãos hematopoiéticos","neutropenia leucopenia plaquetopenia falciforme"]]);
A("Endócrino / Metabólico",[
 ["0303030062","Tratamento de transtornos de outras glândulas endócrinas","insuficiencia adrenal addison suprarrenal hipofise"]]);
A("Neurologia",[
 ["0303040041","Tratamento clínico de abscesso cerebral","abscesso cerebral"],
 ["0303040068","Tratamento conservador da dor rebelde de origem central ou neoplásica","dor oncologica refrataria"],
 ["0303040114","Tratamento conservador de traumatismo raquimedular","trm lesao medular coluna"],
 ["0303040122","Tratamento conservador de tumor do sistema nervoso central","tumor cerebral neoplasia snc"],
 ["0303040130","Tratamento clínico das mielites / mielopatias","mielite mielopatia"],
 ["0303040157","Tratamento de complicações da hidrocefalia","hidrocefalia dvp valvula"],
 ["0303040181","Tratamento de doença de Parkinson","parkinson"],
 ["0303040203","Tratamento de doenças neurodegenerativas","demencia alzheimer neurodegenerativa"],
 ["0303040238","Tratamento de fratura da coluna vertebral c/ lesão da medula espinhal","fratura coluna lesao medular"],
 ["0303040246","Tratamento de intercorrências de doenças neuromusculares","neuromuscular"],
 ["0303040254","Tratamento de miastenia grave","miastenia crise miastenica"],
 ["0303040262","Tratamento de polineuropatias","polineuropatia neuropatia"],
 ["0303040289","Tratamento de surto de esclerose múltipla","esclerose multipla surto"]]);
A("Oftalmologia",[
 ["0303050136","Tratamento clínico de intercorrências oftalmológicas","olho glaucoma agudo uveite trauma ocular"],
 ["0303050144","Tratamento clínico de intercorrências oftalmológicas de origem infecciosa","ceratite endoftalmite celulite orbitaria"]]);
A("Cardiologia",[
 ["0303060018","Tratamento de aneurisma da aorta","aneurisma aorta disseccao"],
 ["0303060034","Tratamento de cardiopatia hipertrófica","cardiomiopatia hipertrofica"],
 ["0303060042","Tratamento de cardiopatia isquêmica crônica","angina estavel coronariopatia"],
 ["0303060085","Tratamento de complicações cardíacas pós-cirurgia","pos operatorio cardiaco"],
 ["0303060115","Tratamento de doença reumática c/ comprometimento cardíaco","febre reumatica cardite"],
 ["0303060158","Tratamento de endocardite infecciosa em prótese valvar","endocardite protese"],
 ["0303060174","Tratamento de hipertensão pulmonar","hipertensao pulmonar"],
 ["0303060182","Tratamento de hipertensão secundária","has secundaria"],
 ["0303060220","Tratamento de linfadenites inespecíficas","linfadenite ganglio"],
 ["0303060239","Tratamento de miocardiopatias","miocardiopatia miocardite"],
 ["0303060247","Tratamento de outras vasculopatias","vasculopatia oclusao arterial"],
 ["0303060301","Tratamento de varizes dos membros inferiores c/ úlcera","varizes ulcera venosa"]]);
A("Digestivo",[
 ["0303070030","Remoção manual de fecaloma","fecaloma constipacao"],
 ["0303070056","Retirada de corpo estranho do estômago / duodeno","corpo estranho estomago bateria moeda"],
 ["0303070102","Tratamento de outras doenças do aparelho digestivo","hemorragia digestiva hda hdb"],
 ["0303070137","Tratamento de intercorrência clínica pós-cirurgia bariátrica","bariatrica"]]);
A("Pele",[["0303080043","Tratamento de afecções bolhosas","penfigo bolhosa stevens johnson net"]]);
A("Osteomuscular",[
 ["0303090014","Artrocentese de grandes articulações","artrocentese joelho artrite septica"],
 ["0303090049","Instalação de tração cutânea","tracao cutanea"],
 ["0303090120","Tratamento conservador de fratura na cintura escapular (com imobilização)","clavicula escapula ombro fratura"],
 ["0303090154","Tratamento conservador de fratura de punho com luva gessada","radio distal punho escafoide"],
 ["0303090162","Tratamento conservador de fratura de osso metacárpico","metacarpo boxeador mao"],
 ["0303090170","Tratamento conservador de fratura de ossos da face","face nariz zigomatico"],
 ["0303090189","Tratamento conservador de fratura do esterno","esterno"],
 ["0303090197","Tratamento conservador de fratura dos anéis pélvicos","pelve bacia"],
 ["0303090200","Tratamento conservador de fratura em membro inferior com imobilização","tornozelo tibia pe gesso"],
 ["0303090219","Tratamento conservador de lesão da coluna cervical com imobilização","cervical colar"],
 ["0303090227","Tratamento conservador de fratura em membro superior com imobilização","umero antebraco cotovelo gesso"],
 ["0303090243","Tratamento conservador de lesão da coluna tóraco-lombo-sacra s/ imobilização","coluna lombar toracica fratura vertebral"],
 ["0303090251","Tratamento conservador de lesão de coluna tóraco-lombo-sacra com imobilização","coluna lombar colete"],
 ["0303090286","Tratamento conservador de lesão ligamentar em membro com imobilização","entorse ligamento joelho tornozelo"]]);
A("Respiratório",[
 ["0303140054","Tratamento das doenças pulmonares devido a agentes externos","pneumonia aspirativa broncoaspiracao inalacao fumaca"],
 ["0303140062","Tratamento de cardiopatia pulmonar não especificada (cor pulmonale)","cor pulmonale"],
 ["0303140089","Tratamento de doenças respiratórias que afetam principalmente o interstício","intersticial fibrose pulmonar"],
 ["0303140127","Tratamento de outras doenças das vias aéreas superiores","abscesso periamigdaliano epiglotite laringe"],
 ["0303140135","Tratamento de outras doenças do aparelho respiratório","insuficiencia respiratoria pneumotorax"]]);
A("Nefro / Urologia",[
 ["0303150025","Tratamento de doenças glomerulares","glomerulonefrite sindrome nefrotica nefritica"],
 ["0303150041","Tratamento de doenças renais túbulo-intersticiais","nefrite intersticial"],
 ["0303150068","Tratamento de outros transtornos do rim e do ureter","hidronefrose ureter"],
 ["0305020030","Tratamento de hipertensão nefrógena e renovascular","renovascular"],
 ["0305010131","Hemodiálise p/ pacientes renais agudos / crônicos agudizados s/ tratamento dialítico iniciado","hemodialise dialise ira urgencia dialitica"],
 ["0305010034","Diálise peritoneal p/ pacientes renais agudos","dialise peritoneal"]]);
A("Obstetrícia",[
 ["0303100052","Tratamento de mola hidatiforme","mola"],
 ["0310010039","Parto normal","parto trabalho de parto"],
 ["0310010047","Parto normal em gestação de alto risco","parto alto risco"],
 ["0411010034","Operação cesariana","cesarea cesariana"],
 ["0411010026","Operação cesariana em gestação de alto risco","cesarea alto risco"],
 ["0411020013","Curetagem pós-abortamento / puerperal","aborto abortamento curetagem restos"],
 ["0409060070","Esvaziamento de útero pós-aborto por aspiração manual intra-uterina (AMIU)","amiu aborto"],
 ["0411020048","Tratamento cirúrgico de gravidez ectópica","ectopica"]]);
A("Neonatal",[
 ["0303160012","Tratamento de enterite necrosante do feto e do recém-nascido","enterocolite necrosante"],
 ["0303160047","Tratamento de transtornos hemorrágicos e hematológicos do feto e do recém-nascido","ictericia neonatal hemorragia rn"],
 ["0303160055","Tratamento de transtornos relacionados c/ a duração da gestação e c/ o crescimento fetal","prematuro baixo peso"],
 ["0303160071","Tratamento de traumatismo de parto no neonato","tocotraumatismo"]]);
A("Saúde mental",[
 ["0303170093","Tratamento em psiquiatria (por dia)","psiquiatria internacao"],
 ["0303170190","Tratamento em psiquiatria de curta permanência por dia (até 90 dias)","psiquiatria curta"]]);
A("Infectologia",[
 ["0303180030","Tratamento de afecções do aparelho digestivo em HIV/AIDS","hiv diarreia"],
 ["0303180064","Tratamento de doenças disseminadas em AIDS","aids disseminada"],
 ["0303180072","Tratamento de HIV / AIDS","hiv aids"]]);
A("Causas externas",[
 ["0308030028","Tratamento de efeitos de outras causas externas","choque eletrico afogamento hipotermia insolacao"],
 ["0308020014","Hemodiafiltração contínua","hemodiafiltracao"]]);
A("Cirurgia geral",[
 ["0407020039","Apendicectomia","apendicite"],["0407020047","Apendicectomia videolaparoscópica","apendicite video"],
 ["0407030026","Colecistectomia","colecistite colelitiase vesicula"],["0407030034","Colecistectomia videolaparoscópica","colecistite video"],
 ["0407030069","Coledocotomia com ou sem colecistectomia","coledocolitiase colangite"],["0407030255","Colangiopancreatografia retrógrada endoscópica terapêutica","cpre coledocolitiase colangite"],
 ["0407040161","Laparotomia exploradora","abdome agudo trauma abdominal"],["0407040250","Tratamento cirúrgico de peritonite","peritonite perfuracao"],
 ["0407040145","Herniorrafia sem ressecção intestinal (hérnia estrangulada)","hernia encarcerada estrangulada"],["0407020292","Herniorrafia com ressecção intestinal (hérnia estrangulada)","hernia estrangulada necrose"],
 ["0407040102","Hernioplastia inguinal / crural (unilateral)","hernia inguinal"],["0407040129","Hernioplastia umbilical","hernia umbilical"],
 ["0407040188","Liberação de aderências intestinais","brida obstrucao intestinal"],["0407020179","Enterectomia","isquemia mesenterica necrose intestinal"],
 ["0407020209","Enterotomia e/ou enterorrafia c/ sutura / ressecção (qualquer segmento)","perfuracao intestinal trauma"],["0407020101","Colostomia","colostomia diverticulite perfurada volvo"],
 ["0407020136","Drenagem de abscesso anu-retal","abscesso perianal"],["0407020284","Hemorroidectomia","hemorroida trombosada"],
 ["0407040013","Drenagem de abscesso pélvico","abscesso pelvico"],["0407040021","Drenagem de abscesso subfrênico","abscesso subfrenico"],
 ["0407040196","Paracentese abdominal","ascite paracentese"],["0407040242","Ressutura de parede abdominal (por deiscência total / evisceração)","evisceracao deiscencia"],
 ["0407030123","Esplenectomia","trauma baco esplenico"],["0407030140","Hepatorrafia","trauma hepatico figado"]]);
A("Cirurgia torácica",[["0412050170","Toracocentese/drenagem de pleura","dreno torax pneumotorax hemotorax derrame empiema"]]);
A("Neurocirurgia",[
 ["0403010276","Tratamento cirúrgico de hematoma extradural","hematoma extradural epidural tce"],
 ["0403010306","Tratamento cirúrgico de hematoma subdural agudo","hematoma subdural"],
 ["0403010284","Tratamento cirúrgico de hematoma intracerebral","hemorragia intraparenquimatosa"],
 ["0403010268","Tratamento cirúrgico de fratura do crânio com afundamento","afundamento cranio"],
 ["0403010020","Craniotomia descompressiva","hipertensao intracraniana"],
 ["0403010098","Derivação ventricular externa-subgaleal externa","dve hidrocefalia aguda"],
 ["0403010101","Derivação ventricular para peritônio / átrio / pleura / raque","dvp hidrocefalia"],
 ["0403010195","Tratamento cirúrgico de abscesso intracraniano","abscesso cerebral cirurgia"]]);
A("Urologia (cirúrgico)",[
 ["0409040223","Tratamento cirúrgico de torção do testículo / do cordão espermático","torcao testicular escroto agudo"],
 ["0409040096","Exploração cirúrgica da bolsa escrotal","escroto agudo exploracao"],
 ["0409040010","Drenagem de abscesso da bolsa escrotal","abscesso escrotal fournier"]]);
A("Ortopedia (cirúrgico)",[
 ["0408050489","Tratamento cirúrgico de fratura/lesão fisária proximal (colo) do fêmur (síntese)","colo femur quadril idoso"],
 ["0408040050","Artroplastia parcial de quadril","colo femur desviado artroplastia"],
 ["0408050632","Tratamento cirúrgico de fratura transtrocanteriana","transtrocanteriana femur proximal"],
 ["0408050519","Tratamento cirúrgico de fratura da diáfise do fêmur","femur diafise"],
 ["0408040297","Tratamento cirúrgico de fratura do acetábulo","acetabulo"],
 ["0408050500","Tratamento cirúrgico de fratura da diáfise da tíbia","tibia diafise"],
 ["0408050543","Tratamento cirúrgico de fratura do pilão tibial","pilao tibial"],
 ["0408050497","Tratamento cirúrgico de fratura bimaleolar/trimaleolar/da fratura-luxação do tornozelo","tornozelo bimaleolar trimaleolar"],
 ["0408050578","Tratamento cirúrgico de fratura do tornozelo unimaleolar","tornozelo maleolo"],
 ["0408050217","Redução incruenta de fratura / luxação / fratura-luxação do tornozelo","reducao tornozelo"],
 ["0408020393","Tratamento cirúrgico de fratura da diáfise do úmero","umero diafise"],
 ["0408020407","Tratamento cirúrgico de fratura da extremidade / metáfise distal dos ossos do antebraço","radio distal punho colles"],
 ["0408020423","Tratamento cirúrgico de fratura diafisária de ambos os ossos do antebraço (c/ síntese)","antebraco radio ulna"],
 ["0408020172","Redução incruenta de fratura / lesão fisária no punho","reducao punho"],
 ["0408020229","Redução incruenta de luxação / fratura-luxação do cotovelo","luxacao cotovelo"],
 ["0408010150","Tratamento cirúrgico de fratura da clavícula","clavicula"],
 ["0408050080","Fasciotomia de membros inferiores","sindrome compartimental perna"],
 ["0408020105","Fasciotomia de membros superiores","sindrome compartimental antebraco"],
 ["0408050098","Instalação de tração esquelética do membro inferior","tracao esqueletica femur"],
 ["0408050012","Amputação / desarticulação de membros inferiores","amputacao gangrena pe diabetico"]]);
})();
