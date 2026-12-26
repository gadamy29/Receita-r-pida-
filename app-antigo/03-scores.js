// ===== SCORES =====
// itens: {t:"yn", l, p} (sim/não) | {t:"sel", l, o:[[texto, pontos],...]}
// interp: [{ate: valor máximo inclusivo, txt, n:"ok|warn|err"}]
const SCORES = [
{id:"glasgow", n:"Escala de Coma de Glasgow", tag:"Neuro / Trauma", ref:"Teasdale & Jennett 1974; GCS-P 2018",
 itens:[
  {t:"sel", l:"Abertura ocular", o:[["Espontânea",4],["Ao estímulo verbal",3],["À pressão",2],["Ausente",1]]},
  {t:"sel", l:"Resposta verbal", o:[["Orientado",5],["Confuso",4],["Palavras",3],["Sons",2],["Ausente",1]]},
  {t:"sel", l:"Resposta motora", o:[["Obedece comandos",6],["Localiza estímulo",5],["Flexão normal (retirada)",4],["Flexão anormal (decorticação)",3],["Extensão (descerebração)",2],["Ausente",1]]},
  {t:"sel", l:"Reatividade pupilar (GCS-P, opcional)", o:[["Ambas reagem / não avaliado",0],["Uma pupila não reage",-1],["Nenhuma reage",-2]]}],
 interp:[{ate:8, txt:"Grave (≤ 8) — considerar via aérea definitiva", n:"err"},{ate:12, txt:"Moderado (9–12)", n:"warn"},{ate:15, txt:"Leve (13–15)", n:"ok"}]},

{id:"nihss", n:"NIHSS", tag:"AVC", ref:"NIH Stroke Scale",
 itens:[
  {t:"sel", l:"1a. Nível de consciência", o:[["Alerta",0],["Sonolento (desperta a estímulo leve)",1],["Estuporoso (estímulo repetido/doloroso)",2],["Coma / só reflexos",3]]},
  {t:"sel", l:"1b. Perguntas (mês e idade)", o:[["Ambas corretas",0],["Uma correta",1],["Nenhuma correta",2]]},
  {t:"sel", l:"1c. Comandos (abrir/fechar olhos e mão)", o:[["Ambos corretos",0],["Um correto",1],["Nenhum",2]]},
  {t:"sel", l:"2. Olhar conjugado", o:[["Normal",0],["Paralisia parcial",1],["Desvio forçado",2]]},
  {t:"sel", l:"3. Campos visuais", o:[["Sem perda",0],["Hemianopsia parcial",1],["Hemianopsia completa",2],["Hemianopsia bilateral / cegueira",3]]},
  {t:"sel", l:"4. Paralisia facial", o:[["Normal",0],["Paralisia menor (apagamento sulco)",1],["Paralisia parcial (face inferior)",2],["Paralisia completa",3]]},
  {t:"sel", l:"5a. Motor — membro superior esquerdo", o:[["Sem queda (10 s)",0],["Queda antes de 10 s",1],["Algum esforço contra gravidade",2],["Sem esforço contra gravidade",3],["Nenhum movimento",4]]},
  {t:"sel", l:"5b. Motor — membro superior direito", o:[["Sem queda (10 s)",0],["Queda antes de 10 s",1],["Algum esforço contra gravidade",2],["Sem esforço contra gravidade",3],["Nenhum movimento",4]]},
  {t:"sel", l:"6a. Motor — membro inferior esquerdo", o:[["Sem queda (5 s)",0],["Queda antes de 5 s",1],["Algum esforço contra gravidade",2],["Sem esforço contra gravidade",3],["Nenhum movimento",4]]},
  {t:"sel", l:"6b. Motor — membro inferior direito", o:[["Sem queda (5 s)",0],["Queda antes de 5 s",1],["Algum esforço contra gravidade",2],["Sem esforço contra gravidade",3],["Nenhum movimento",4]]},
  {t:"sel", l:"7. Ataxia de membros", o:[["Ausente",0],["Em 1 membro",1],["Em 2 membros",2]]},
  {t:"sel", l:"8. Sensibilidade", o:[["Normal",0],["Perda leve a moderada",1],["Perda grave / total",2]]},
  {t:"sel", l:"9. Linguagem", o:[["Normal",0],["Afasia leve a moderada",1],["Afasia grave",2],["Mutismo / afasia global",3]]},
  {t:"sel", l:"10. Disartria", o:[["Normal",0],["Leve a moderada",1],["Grave / anártrico",2]]},
  {t:"sel", l:"11. Extinção / negligência", o:[["Ausente",0],["Em 1 modalidade",1],["Em > 1 modalidade / profunda",2]]}],
 interp:[{ate:0, txt:"Sem déficit mensurável", n:"ok"},{ate:4, txt:"AVC leve (1–4)", n:"warn"},{ate:15, txt:"AVC moderado (5–15)", n:"err"},{ate:20, txt:"Moderado a grave (16–20)", n:"err"},{ate:42, txt:"Grave (21–42)", n:"err"}]},

{id:"cincinnati", n:"Cincinnati (pré-hospitalar)", tag:"AVC", ref:"Kothari 1999",
 itens:[{t:"yn", l:"Assimetria facial ao sorrir", p:1},{t:"yn", l:"Queda de um braço (olhos fechados, 10 s)", p:1},{t:"yn", l:"Fala anormal (arrastada, palavras erradas)", p:1}],
 interp:[{ate:0, txt:"Negativo", n:"ok"},{ate:3, txt:"≥ 1 alteração: suspeita de AVC — acionar protocolo, anotar horário do início", n:"err"}]},

{id:"abcd2", n:"ABCD²", tag:"AIT", ref:"Johnston 2007",
 itens:[
  {t:"yn", l:"Idade ≥ 60 anos", p:1},{t:"yn", l:"PA ≥ 140/90 na avaliação", p:1},
  {t:"sel", l:"Clínica", o:[["Outros sintomas",0],["Alteração da fala sem fraqueza",1],["Fraqueza unilateral",2]]},
  {t:"sel", l:"Duração", o:[["< 10 min",0],["10–59 min",1],["≥ 60 min",2]]},
  {t:"yn", l:"Diabetes", p:1}],
 interp:[{ate:3, txt:"Baixo risco (0–3): AVC em 2 dias ≈ 1%", n:"ok"},{ate:5, txt:"Risco moderado (4–5): ≈ 4%", n:"warn"},{ate:7, txt:"Alto risco (6–7): ≈ 8%", n:"err"}]},

{id:"curb65", n:"CURB-65", tag:"Pneumonia", ref:"Lim 2003 (BTS); SBPT 2018",
 itens:[{t:"yn", l:"Confusão mental", p:1},{t:"yn", l:"Ureia > 50 mg/dL", p:1},{t:"yn", l:"FR ≥ 30 irpm", p:1},{t:"yn", l:"PAS < 90 ou PAD ≤ 60 mmHg", p:1},{t:"yn", l:"Idade ≥ 65 anos", p:1}],
 interp:[{ate:1, txt:"0–1: baixo risco — tratamento ambulatorial", n:"ok"},{ate:2, txt:"2: risco intermediário — considerar internação", n:"warn"},{ate:5, txt:"3–5: grave — internação, avaliar UTI (4–5)", n:"err"}]},

{id:"qsofa", n:"qSOFA", tag:"Sepse", ref:"Sepsis-3 (Seymour 2016)",
 itens:[{t:"yn", l:"FR ≥ 22 irpm", p:1},{t:"yn", l:"Alteração do nível de consciência (GCS < 15)", p:1},{t:"yn", l:"PAS ≤ 100 mmHg", p:1}],
 interp:[{ate:1, txt:"< 2: não exclui sepse — reavaliar", n:"ok"},{ate:3, txt:"≥ 2: alto risco de mau desfecho — abrir protocolo de sepse", n:"err"}]},

{id:"wellstep", n:"Wells — TEP", tag:"TEP", ref:"Wells 2000",
 itens:[{t:"yn", l:"Sinais clínicos de TVP", p:3},{t:"yn", l:"TEP é o diagnóstico mais provável", p:3},{t:"yn", l:"FC > 100 bpm", p:1.5},{t:"yn", l:"Imobilização ≥ 3 dias ou cirurgia nas últimas 4 semanas", p:1.5},{t:"yn", l:"TVP ou TEP prévio", p:1.5},{t:"yn", l:"Hemoptise", p:1},{t:"yn", l:"Câncer ativo", p:1}],
 interp:[{ate:4, txt:"≤ 4: TEP improvável — D-dímero (aplicar PERC se muito baixo risco)", n:"warn"},{ate:12.5, txt:"> 4: TEP provável — angio-TC de tórax", n:"err"}]},

{id:"perc", n:"PERC", tag:"TEP", ref:"Kline 2004",
 itens:[{t:"yn", l:"Idade ≥ 50 anos", p:1},{t:"yn", l:"FC ≥ 100 bpm", p:1},{t:"yn", l:"SatO₂ < 95% em ar ambiente", p:1},{t:"yn", l:"Edema unilateral de membro inferior", p:1},{t:"yn", l:"Hemoptise", p:1},{t:"yn", l:"Cirurgia ou trauma nas últimas 4 semanas", p:1},{t:"yn", l:"TVP/TEP prévio", p:1},{t:"yn", l:"Uso de estrogênio", p:1}],
 interp:[{ate:0, txt:"Todos negativos + baixa probabilidade clínica: TEP descartado sem exames", n:"ok"},{ate:8, txt:"PERC positivo: não exclui — seguir com Wells/D-dímero", n:"warn"}]},

{id:"wellstvp", n:"Wells — TVP", tag:"TVP", ref:"Wells 2003",
 itens:[{t:"yn", l:"Câncer ativo", p:1},{t:"yn", l:"Paralisia, paresia ou imobilização gessada de MMII", p:1},{t:"yn", l:"Acamado > 3 dias ou cirurgia maior < 12 semanas", p:1},{t:"yn", l:"Dor no trajeto do sistema venoso profundo", p:1},{t:"yn", l:"Edema de todo o membro", p:1},{t:"yn", l:"Panturrilha > 3 cm maior que a contralateral", p:1},{t:"yn", l:"Edema depressível só no membro sintomático", p:1},{t:"yn", l:"Veias superficiais colaterais (não varicosas)", p:1},{t:"yn", l:"TVP prévia documentada", p:1},{t:"yn", l:"Diagnóstico alternativo tão ou mais provável", p:-2}],
 interp:[{ate:1, txt:"< 2: TVP improvável — D-dímero", n:"warn"},{ate:9, txt:"≥ 2: TVP provável — Doppler venoso", n:"err"}]},

{id:"heart", n:"HEART", tag:"Dor torácica", ref:"Six 2008; Backus 2013",
 itens:[
  {t:"sel", l:"História", o:[["Pouco suspeita",0],["Moderadamente suspeita",1],["Altamente suspeita",2]]},
  {t:"sel", l:"ECG", o:[["Normal",0],["Alteração inespecífica da repolarização / BRE / HVE",1],["Infra-ST significativo",2]]},
  {t:"sel", l:"Idade", o:[["< 45 anos",0],["45–64 anos",1],["≥ 65 anos",2]]},
  {t:"sel", l:"Fatores de risco (HAS, DM, DLP, tabagismo, obesidade, HF)", o:[["Nenhum",0],["1–2 fatores",1],["≥ 3 ou aterosclerose conhecida",2]]},
  {t:"sel", l:"Troponina inicial", o:[["≤ limite normal",0],["1–3× o limite",1],["> 3× o limite",2]]}],
 interp:[{ate:3, txt:"0–3: baixo risco (MACE ≈ 1,7%) — alta precoce possível", n:"ok"},{ate:6, txt:"4–6: risco moderado (≈ 16%) — observação e estratificação", n:"warn"},{ate:10, txt:"7–10: alto risco (≈ 50%) — estratégia invasiva precoce", n:"err"}]},

{id:"chadsvasc", n:"CHA₂DS₂-VASc", tag:"FA", ref:"ESC; SBC Diretriz de FA",
 itens:[{t:"yn", l:"Insuficiência cardíaca / disfunção de VE", p:1},{t:"yn", l:"Hipertensão", p:1},{t:"sel", l:"Idade", o:[["< 65 anos",0],["65–74 anos",1],["≥ 75 anos",2]]},{t:"yn", l:"Diabetes", p:1},{t:"yn", l:"AVC / AIT / tromboembolismo prévio", p:2},{t:"yn", l:"Doença vascular (IAM, DAP, placa aórtica)", p:1},{t:"yn", l:"Sexo feminino", p:1}],
 interp:[{ate:0, txt:"0 (homem) / 1 (mulher): sem indicação de anticoagulação", n:"ok"},{ate:1, txt:"1 (homem) / 2 (mulher): considerar anticoagulação", n:"warn"},{ate:9, txt:"≥ 2 (homem) / ≥ 3 (mulher): anticoagulação indicada", n:"err"}]},

{id:"centor", n:"Centor / McIsaac", tag:"Faringite", ref:"McIsaac 1998",
 itens:[{t:"yn", l:"Febre > 38 °C", p:1},{t:"yn", l:"Ausência de tosse", p:1},{t:"yn", l:"Adenomegalia cervical anterior dolorosa", p:1},{t:"yn", l:"Exsudato ou edema amigdaliano", p:1},{t:"sel", l:"Idade", o:[["3–14 anos",1],["15–44 anos",0],["≥ 45 anos",-1]]}],
 interp:[{ate:1, txt:"≤ 1: baixo risco — sem teste ou antibiótico", n:"ok"},{ate:3, txt:"2–3: teste rápido/cultura; ATB se positivo", n:"warn"},{ate:5, txt:"≥ 4: teste ou antibiótico empírico", n:"err"}]},

{id:"alvarado", n:"Alvarado", tag:"Apendicite", ref:"Alvarado 1986",
 itens:[{t:"yn", l:"Migração da dor para FID", p:1},{t:"yn", l:"Anorexia", p:1},{t:"yn", l:"Náuseas / vômitos", p:1},{t:"yn", l:"Dor à palpação em FID", p:2},{t:"yn", l:"Descompressão brusca dolorosa", p:1},{t:"yn", l:"Temperatura ≥ 37,3 °C", p:1},{t:"yn", l:"Leucocitose > 10.000", p:2},{t:"yn", l:"Desvio à esquerda", p:1}],
 interp:[{ate:4, txt:"1–4: apendicite improvável", n:"ok"},{ate:6, txt:"5–6: possível — observação / imagem", n:"warn"},{ate:10, txt:"7–10: provável — avaliação cirúrgica", n:"err"}]},

{id:"westley", n:"Westley (Crupe)", tag:"Pediatria", ref:"Westley 1978",
 itens:[
  {t:"sel", l:"Estridor", o:[["Ausente",0],["Com agitação",1],["Em repouso",2]]},
  {t:"sel", l:"Retração", o:[["Ausente",0],["Leve",1],["Moderada",2],["Grave",3]]},
  {t:"sel", l:"Entrada de ar", o:[["Normal",0],["Diminuída",1],["Muito diminuída",2]]},
  {t:"sel", l:"Cianose", o:[["Ausente",0],["Com agitação",4],["Em repouso",5]]},
  {t:"sel", l:"Nível de consciência", o:[["Normal",0],["Desorientado",5]]}],
 interp:[{ate:2, txt:"≤ 2: crupe leve — dexametasona VO, alta", n:"ok"},{ate:5, txt:"3–5: moderado — dexametasona + observação", n:"warn"},{ate:11, txt:"6–11: grave — adrenalina inalatória + dexametasona", n:"err"},{ate:17, txt:"≥ 12: insuficiência respiratória iminente", n:"err"}]}
];

// ===== SISREG — códigos SIGTAP de internação =====
// Fonte: Tabela de Procedimentos SUS (SIGTAP/DATASUS). cid = sugestões — confira compatibilidade no SIGTAP.
const SISREG = [
// Neuro
{c:"0303040149", n:"Tratamento de acidente vascular cerebral - AVC (isquêmico ou hemorrágico agudo)", g:"Neurologia", k:"avc ave derrame isquemico hemorragico deficit focal hemiparesia afasia ait", cid:"I63.9, I61.9, I64"},
{c:"0303040300", n:"Tratamento do AVC isquêmico agudo com uso de trombolítico", g:"Neurologia", k:"avc trombolise alteplase tenecteplase janela", cid:"I63.9"},
{c:"0303040076", n:"Tratamento conservador da hemorragia cerebral", g:"Neurologia", k:"hemorragia cerebral intraparenquimatosa hsa avc hemorragico", cid:"I61.9, I60.9"},
{c:"0303040084", n:"Tratamento conservador de TCE (grau leve)", g:"Neurologia", k:"tce traumatismo cranioencefalico leve trauma craniano", cid:"S06.0, S06.9"},
{c:"0303040092", n:"Tratamento conservador de TCE (grau médio)", g:"Neurologia", k:"tce traumatismo cranioencefalico moderado medio", cid:"S06.9"},
{c:"0303040106", n:"Tratamento conservador de TCE grave", g:"Neurologia", k:"tce traumatismo cranioencefalico grave", cid:"S06.9"},
{c:"0303040165", n:"Tratamento de crises epilépticas não controladas", g:"Neurologia", k:"convulsao crise convulsiva epilepsia estado de mal epileptico", cid:"G40.9, G41.9, R56.8"},
{c:"0303040211", n:"Tratamento de encefalopatia hipertensiva", g:"Neurologia", k:"encefalopatia hipertensiva emergencia hipertensiva", cid:"I67.4"},
{c:"0303040033", n:"Tratamento da migrânea complicada", g:"Neurologia", k:"enxaqueca migranea cefaleia refrataria", cid:"G43.1, G43.9"},
{c:"0303040270", n:"Tratamento de polirradiculoneurite desmielinizante aguda", g:"Neurologia", k:"guillain barre polirradiculoneurite fraqueza ascendente", cid:"G61.0"},
{c:"0303040297", n:"Tratamento de processo toxi-infeccioso do cérebro ou da medula espinhal", g:"Neurologia", k:"meningite bacteriana encefalite infeccao snc", cid:"G00.9, G04.9"},
{c:"0303010142", n:"Tratamento de infecções virais do sistema nervoso central", g:"Neurologia", k:"meningite viral encefalite viral", cid:"A87.9, A86"},
{c:"0303040017", n:"Ajuste medicamentoso de situações neurológicas agudizadas", g:"Neurologia", k:"ajuste neurologico descompensacao neurologica", cid:""},
// Cardio
{c:"0303060190", n:"Tratamento de infarto agudo do miocárdio", g:"Cardiologia", k:"iam infarto supra st iamcsst iamssst", cid:"I21.9"},
{c:"0303060280", n:"Tratamento de síndrome coronariana aguda", g:"Cardiologia", k:"sca angina instavel dor toracica isquemica", cid:"I20.0, I24.9"},
{c:"0303060212", n:"Tratamento de insuficiência cardíaca", g:"Cardiologia", k:"icc insuficiencia cardiaca descompensada dispneia congestao", cid:"I50.0, I50.9"},
{c:"0303060131", n:"Tratamento de edema agudo de pulmão", g:"Cardiologia", k:"eap edema agudo pulmao", cid:"J81, I50.1"},
{c:"0303060026", n:"Tratamento de arritmias", g:"Cardiologia", k:"arritmia fibrilacao atrial fa flutter taquicardia bradicardia bav", cid:"I48, I47.1, I44.2"},
{c:"0303060107", n:"Tratamento de crise hipertensiva", g:"Cardiologia", k:"crise hipertensiva urgencia emergencia hipertensiva has", cid:"I10"},
{c:"0303060140", n:"Tratamento de embolia pulmonar", g:"Cardiologia", k:"tep embolia pulmonar tromboembolismo", cid:"I26.9"},
{c:"0303060298", n:"Tratamento de trombose venosa profunda", g:"Cardiologia", k:"tvp trombose venosa profunda", cid:"I80.2"},
{c:"0303060050", n:"Tratamento de choque anafilático", g:"Cardiologia", k:"anafilaxia choque anafilatico alergia grave", cid:"T78.2"},
{c:"0303060069", n:"Tratamento de choque cardiogênico", g:"Cardiologia", k:"choque cardiogenico", cid:"R57.0"},
{c:"0303060077", n:"Tratamento de choque hipovolêmico", g:"Cardiologia", k:"choque hipovolemico hemorragico desidratacao grave", cid:"R57.1"},
{c:"0303060255", n:"Tratamento de parada cardíaca c/ ressuscitação", g:"Cardiologia", k:"pcr parada cardiorrespiratoria rcp pos parada", cid:"I46.0, I46.9"},
{c:"0303060271", n:"Tratamento de pericardite", g:"Cardiologia", k:"pericardite derrame pericardico", cid:"I30.9"},
{c:"0303060166", n:"Tratamento de endocardite infecciosa em válvula nativa", g:"Cardiologia", k:"endocardite", cid:"I33.0"},
{c:"0303060204", n:"Tratamento de insuficiência arterial c/ isquemia crítica", g:"Cardiologia", k:"isquemia arterial aguda oclusao arterial membro", cid:"I74.3, I70.2"},
{c:"0303060263", n:"Tratamento de pé diabético complicado", g:"Cardiologia", k:"pe diabetico infectado ulcera diabetica", cid:"E11.5, E14.5"},
// Respiratório
{c:"0303140151", n:"Tratamento de pneumonias ou influenza (gripe)", g:"Respiratório", k:"pneumonia pac broncopneumonia influenza gripe srag", cid:"J18.9, J15.9, J11.1"},
{c:"0303140046", n:"Tratamento das doenças crônicas das vias aéreas inferiores", g:"Respiratório", k:"dpoc asma crise asmatica broncoespasmo enfisema bronquite cronica exacerbacao", cid:"J44.1, J45.9, J46"},
{c:"0303140143", n:"Tratamento de outras infecções agudas das vias aéreas inferiores", g:"Respiratório", k:"bronquiolite bronquite aguda lactente sibilante vsr", cid:"J21.9, J20.9"},
{c:"0303140100", n:"Tratamento de infecções agudas das vias aéreas superiores", g:"Respiratório", k:"amigdalite faringite laringite crupe sinusite abscesso periamigdaliano ivas", cid:"J03.9, J05.0, J01.9, J36"},
{c:"0303140038", n:"Tratamento das afecções necróticas e supurativas das vias aéreas inferiores", g:"Respiratório", k:"abscesso pulmonar empiema", cid:"J85.1, J86.9"},
{c:"0303140119", n:"Tratamento de outras doenças da pleura", g:"Respiratório", k:"derrame pleural pneumotorax", cid:"J90, J93.9"},
{c:"0303140070", n:"Tratamento de doença do ouvido externo, médio e da mastoide", g:"Respiratório", k:"otite mastoidite ouvido", cid:"H66.9, H70.0"},
{c:"0303140097", n:"Tratamento de hemorragias das vias respiratórias", g:"Respiratório", k:"hemoptise epistaxe grave", cid:"R04.2, R04.0"},
{c:"0303010223", n:"Tratamento de infecção pelo novo coronavírus - COVID-19", g:"Respiratório", k:"covid coronavirus sars-cov-2", cid:"U07.1"},
// Infecto
{c:"0303010037", n:"Tratamento de outras doenças bacterianas", g:"Infectologia", k:"sepse septicemia choque septico infeccao bacteriana", cid:"A41.9"},
{c:"0303010010", n:"Tratamento de dengue clássica", g:"Infectologia", k:"dengue com sinais de alarme grupo c", cid:"A90"},
{c:"0303010029", n:"Tratamento de dengue hemorrágica", g:"Infectologia", k:"dengue grave hemorragica grupo d", cid:"A91"},
{c:"0303010070", n:"Tratamento de febres por arbovírus e febres hemorrágicas virais", g:"Infectologia", k:"chikungunya zika febre amarela arbovirose", cid:"A92.0, A95.9"},
{c:"0303010061", n:"Tratamento de doenças infecciosas intestinais", g:"Infectologia", k:"diarreia gastroenterite geca desidratacao disenteria", cid:"A09, A08.4"},
{c:"0303010045", n:"Tratamento de doenças bacterianas zoonóticas", g:"Infectologia", k:"leptospirose", cid:"A27.9"},
{c:"0303010096", n:"Tratamento de hantavirose", g:"Infectologia", k:"hantavirose hantavirus", cid:"A98.5"},
{c:"0303010215", n:"Tratamento de tuberculose", g:"Infectologia", k:"tuberculose tb", cid:"A15.0, A16.2"},
{c:"0303010118", n:"Tratamento de hepatites virais", g:"Infectologia", k:"hepatite viral aguda", cid:"B15.9, B16.9, B17.1"},
{c:"0303010134", n:"Tratamento de infecções virais de pele e mucosas", g:"Infectologia", k:"herpes zoster varicela catapora sarampo", cid:"B02.9, B01.9"},
{c:"0303010126", n:"Tratamento de infecções de transmissão predominantemente sexual", g:"Infectologia", k:"sifilis ist gonorreia", cid:"A53.9"},
{c:"0303180013", n:"Tratamento de afecções associadas ao HIV/AIDS", g:"Infectologia", k:"hiv aids infeccao oportunista", cid:"B20-B24"},
{c:"0303180056", n:"Tratamento de afecções do sistema respiratório em HIV/AIDS", g:"Infectologia", k:"hiv pneumocistose pneumonia aids", cid:"B20.6"},
{c:"0303180048", n:"Tratamento de afecções do sistema nervoso em HIV/AIDS", g:"Infectologia", k:"hiv neurotoxoplasmose criptococose aids", cid:"B20.8"},
// Pele
{c:"0303080078", n:"Tratamento de estreptococcias", g:"Pele", k:"erisipela estreptococo", cid:"A46"},
{c:"0303080060", n:"Tratamento de estafilococcias", g:"Pele", k:"celulite abscesso furunculo impetigo estafilococo", cid:"L03.9, L02.9"},
{c:"0303080094", n:"Tratamento de outras afecções da pele e do tecido subcutâneo", g:"Pele", k:"celulite pele tecido subcutaneo lesao", cid:"L08.9"},
{c:"0303080086", n:"Tratamento de farmacodermias", g:"Pele", k:"farmacodermia stevens johnson reacao medicamentosa necrolise", cid:"L27.0, L51.1"},
{c:"0303080051", n:"Tratamento de dermatites e eczemas", g:"Pele", k:"dermatite eczema", cid:"L30.9"},
// Endócrino/metabólico/sangue
{c:"0303030038", n:"Tratamento de diabetes mellitus", g:"Endócrino / Metabólico", k:"cetoacidose cad ehh hiperglicemia diabetes descompensado hipoglicemia", cid:"E10.1, E11.0, E14.1"},
{c:"0303030046", n:"Tratamento de distúrbios metabólicos", g:"Endócrino / Metabólico", k:"hiponatremia hipercalemia hipocalemia distúrbio hidroeletrolitico desidratacao acidose", cid:"E87.1, E87.5, E86"},
{c:"0303030054", n:"Tratamento de transtornos da glândula tireoide", g:"Endócrino / Metabólico", k:"tireotoxicose crise tireotoxica hipotireoidismo mixedema", cid:"E05.9, E03.9"},
{c:"0303030020", n:"Tratamento de desnutrição", g:"Endócrino / Metabólico", k:"desnutricao", cid:"E43, E44.0"},
{c:"0303020059", n:"Tratamento de anemias nutricionais", g:"Hematologia", k:"anemia ferropriva megaloblastica", cid:"D50.9, D53.9"},
{c:"0303020040", n:"Tratamento de anemia hemolítica", g:"Hematologia", k:"anemia hemolitica falciforme crise falcemica", cid:"D57.0, D59.9"},
{c:"0303020067", n:"Tratamento de defeitos da coagulação, púrpura e outras afecções hemorrágicas", g:"Hematologia", k:"plaquetopenia pti purpura coagulopatia sangramento", cid:"D69.3, D68.9"},
// Digestivo
{c:"0303070064", n:"Tratamento de doenças do esôfago, estômago e duodeno", g:"Digestivo", k:"hda hemorragia digestiva alta ulcera gastrite esofagite melena hematemese", cid:"K92.2, K25.4, K92.0"},
{c:"0303070072", n:"Tratamento de doenças do fígado", g:"Digestivo", k:"cirrose descompensada encefalopatia hepatica ascite hepatopatia insuficiencia hepatica", cid:"K74.6, K72.9, K70.3"},
{c:"0303070129", n:"Tratamento de transtornos das vias biliares e pâncreas", g:"Digestivo", k:"pancreatite colecistite colangite colelitiase ictericia obstrutiva", cid:"K85.9, K81.0, K83.0"},
{c:"0303070080", n:"Tratamento de doenças do peritônio", g:"Digestivo", k:"peritonite bacteriana espontanea pbe", cid:"K65.0, K65.9"},
{c:"0303070099", n:"Tratamento de enterites e colites não infecciosas", g:"Digestivo", k:"colite doenca inflamatoria intestinal crohn retocolite", cid:"K51.9, K50.9, K52.9"},
{c:"0303070110", n:"Tratamento de outras doenças do intestino", g:"Digestivo", k:"hemorragia digestiva baixa hdb suboclusao intestino diverticulite", cid:"K92.2, K57.3, K56.7"},
{c:"0303070048", n:"Retirada de corpo estranho do esôfago", g:"Digestivo", k:"corpo estranho esofago impactacao alimentar", cid:"T18.1"},
// Urinário
{c:"0305020013", n:"Tratamento da pielonefrite", g:"Nefro / Urologia", k:"pielonefrite itu alta infeccao urinaria febril", cid:"N10, N11.9"},
{c:"0303150050", n:"Tratamento de outras doenças do aparelho urinário", g:"Nefro / Urologia", k:"itu infeccao urinaria cistite complicada retencao urinaria", cid:"N39.0"},
{c:"0305020021", n:"Tratamento de calculose renal", g:"Nefro / Urologia", k:"colica renal calculo litiase nefrolitiase ureterolitiase", cid:"N20.0, N20.1, N23"},
{c:"0305020048", n:"Tratamento de insuficiência renal aguda", g:"Nefro / Urologia", k:"ira lra insuficiencia renal aguda lesao renal aguda", cid:"N17.9"},
{c:"0305020056", n:"Tratamento de insuficiência renal crônica", g:"Nefro / Urologia", k:"irc drc doenca renal cronica uremia", cid:"N18.9"},
{c:"0305010174", n:"Tratamento de intercorrência em paciente renal crônico sob tratamento dialítico (por dia)", g:"Nefro / Urologia", k:"dialitico hemodialise intercorrencia fistula", cid:"N18.0"},
{c:"0303150033", n:"Tratamento de doenças inflamatórias dos órgãos pélvicos femininos", g:"Nefro / Urologia", k:"dip doenca inflamatoria pelvica abscesso tubo ovariano", cid:"N70.9, N73.9"},
{c:"0303150017", n:"Tratamento de doenças dos órgãos genitais masculinos", g:"Nefro / Urologia", k:"orquiepididimite orquite prostatite", cid:"N45.9, N41.0"},
// Obstetrícia
{c:"0303100036", n:"Tratamento de edema, proteinúria e transtornos hipertensivos na gravidez, parto e puerpério", g:"Obstetrícia", k:"pre eclampsia dheg hipertensao gestacional", cid:"O14.9, O13"},
{c:"0303100028", n:"Tratamento de eclâmpsia", g:"Obstetrícia", k:"eclampsia convulsao gestante", cid:"O15.9"},
{c:"0303100044", n:"Tratamento de intercorrências clínicas na gravidez", g:"Obstetrícia", k:"hiperemese gravidica itu gestante intercorrencia gestacao", cid:"O21.1, O23.4"},
{c:"0303100010", n:"Tratamento de complicações relacionadas predominantemente ao puerpério", g:"Obstetrícia", k:"puerperio infeccao puerperal mastite endometrite", cid:"O85, O86.4, O91.1"},
// Neonatal
{c:"0303160039", n:"Tratamento de outros transtornos originados no período perinatal", g:"Neonatal", k:"ictericia neonatal hiperbilirrubinemia rn", cid:"P59.9"},
{c:"0303160020", n:"Tratamento de infecções específicas do período perinatal", g:"Neonatal", k:"sepse neonatal infeccao rn", cid:"P36.9"},
{c:"0303160063", n:"Tratamento de transtornos respiratórios e cardiovasculares específicos do período neonatal", g:"Neonatal", k:"desconforto respiratorio rn taquipneia transitoria", cid:"P22.1, P22.9"},
// Saúde mental
{c:"0303170131", n:"Tratamento clínico em saúde mental em situação de risco elevado de suicídio", g:"Saúde mental", k:"ideacao suicida tentativa suicidio risco suicidio", cid:"R45.8, X84"},
{c:"0303170140", n:"Tratamento clínico para contenção de comportamento desorganizado e/ou disruptivo", g:"Saúde mental", k:"agitacao psicomotora surto psicotico mania agressividade", cid:"F29, F31.2"},
{c:"0303170166", n:"Tratamento clínico de transtornos mentais e comportamentais devido ao uso de álcool", g:"Saúde mental", k:"alcool abstinencia alcoolica delirium tremens", cid:"F10.3, F10.4"},
{c:"0303170174", n:"Tratamento clínico de transtornos mentais e comportamentais devido ao uso de crack", g:"Saúde mental", k:"crack cocaina", cid:"F14.0, F14.2"},
{c:"0303170182", n:"Tratamento clínico dos transtornos mentais devido ao uso das demais drogas", g:"Saúde mental", k:"drogas substancias psicoativas", cid:"F19.0"},
{c:"0303170158", n:"Tratamento clínico para avaliação diagnóstica e adequação terapêutica em saúde mental", g:"Saúde mental", k:"avaliacao psiquiatrica ajuste psiquiatrico", cid:""},
// Causas externas
{c:"0308020030", n:"Tratamento de intoxicação ou envenenamento por exposição a medicamento e substâncias de uso não medicinal", g:"Causas externas", k:"intoxicacao envenenamento overdose ingestao medicamentosa exogena", cid:"T50.9, T65.9"},
{c:"0308020022", n:"Tratamento de efeitos do contato com animais e plantas venenosos", g:"Causas externas", k:"acidente ofidico cobra serpente escorpiao aranha peconhento", cid:"T63.0, T63.2, T63.3"},
{c:"0308030036", n:"Tratamento de queimaduras, corrosões e geladuras", g:"Causas externas", k:"queimadura", cid:"T30.0"},
{c:"0308010019", n:"Tratamento de traumatismos de localização especificada / não especificada", g:"Causas externas", k:"trauma traumatismo contusao", cid:"T14.9"},
{c:"0308010043", n:"Tratamento de traumatismos envolvendo múltiplas regiões do corpo", g:"Causas externas", k:"politrauma politraumatizado", cid:"T07"},
{c:"0308010035", n:"Tratamento de traumatismos c/ lesão de órgão intratorácico e intra-abdominal", g:"Causas externas", k:"trauma toracico abdominal hemotorax lesao baco figado", cid:"S27.9, S36.9"},
{c:"0308010027", n:"Tratamento de efeitos de asfixia / outros riscos à respiração", g:"Causas externas", k:"afogamento asfixia enforcamento", cid:"T75.1, T71"},
{c:"0308030010", n:"Tratamento de efeitos da penetração de corpo estranho em orifício natural", g:"Causas externas", k:"corpo estranho via aerea nariz ouvido", cid:"T17.9, T16, T15.9"},
{c:"0308040015", n:"Tratamento de complicações de procedimentos cirúrgicos ou clínicos", g:"Causas externas", k:"complicacao pos operatorio procedimento", cid:"T81.4, T81.9"},
{c:"0308040023", n:"Tratamento de eventos adversos pós-vacinais", g:"Causas externas", k:"evento adverso vacina", cid:"T88.1"},
// Osteomuscular
{c:"0303090294", n:"Tratamento conservador de lumbago ou dorsalgia refratários", g:"Osteomuscular", k:"lombalgia lombociatalgia dor lombar refrataria", cid:"M54.5, M54.4"},
{c:"0303090146", n:"Tratamento conservador de fratura de costelas", g:"Osteomuscular", k:"fratura costela", cid:"S22.3, S22.4"},
{c:"0303090138", n:"Tratamento conservador de fratura / lesão ligamentar ao nível da pelve", g:"Osteomuscular", k:"fratura pelve bacia", cid:"S32.8"},
{c:"0303090316", n:"Tratamento das poliartropatias inflamatórias", g:"Osteomuscular", k:"artrite gota poliartrite", cid:"M13.0, M10.9"}
];

if (typeof module !== "undefined") module.exports = {SCORES, SISREG};
