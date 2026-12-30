/* O que muda entre a tela e o papel. A tela fala com o médico; o documento fala com o paciente, a farmácia ou outro serviço.
   Carrega por último, antes do direta.js. */
{
/* ---- exames: só o nome vai para o papel. Os que dependem de condição viram botão ---- */
const N=[[/hemograma|hemoglobina|plaqueta|leucócito/i,'Hemograma'],[/\bPCR\b(?! para)|proteína C/,'PCR'],[/\bVHS\b/,'VHS'],[/creatinina|ureia/i,'Ureia e creatinina'],[/sódio|potássio|eletrólito/i,'Sódio e potássio'],[/cálcio/i,'Cálcio'],[/magnésio/i,'Magnésio'],[/fósforo/i,'Fósforo'],[/glicemia/i,'Glicemia'],[/\bTGO|\bTGP|função do fígado/,'TGO e TGP'],[/\bGGT|fosfatase/i,'GGT e fosfatase alcalina'],[/bilirrubina/i,'Bilirrubinas'],[/albumina(?!úria)/i,'Albumina'],[/amilase|lipase/i,'Amilase e lipase'],[/triglic/i,'Triglicérides'],[/\bTAP\b|\bINR\b|\bTTPA\b|coagulação/i,'Coagulação (TAP com INR, TTPA)'],[/fibrinogênio/i,'Fibrinogênio'],[/troponina/i,'Troponina'],[/\bCPK\b|\bCK\b/,'CPK'],[/\bDHL\b/,'DHL'],[/ácido úrico/i,'Ácido úrico'],[/reticulócito/i,'Reticulócitos'],[/coombs/i,'Coombs'],[/haptoglobina/i,'Haptoglobina'],[/lâmina|esfregaço|esquizócito/i,'Esfregaço de sangue periférico'],[/ferritina/i,'Ferritina'],[/\bB12\b/,'Vitamina B12'],[/\bTSH\b/,'TSH'],[/cortisol/i,'Cortisol'],[/glicada/i,'Hemoglobina glicada'],[/tipagem|tipo de sangue/i,'Tipagem sanguínea com Rh'],[/D-dímero/i,'D-dímero'],[/lactato/i,'Lactato'],[/gasometria/i,'Gasometria'],[/carboxi/i,'Carboxi-hemoglobina'],[/BNP/,'BNP ou NT-proBNP'],[/hemocultura/i,'Hemoculturas, 2 amostras'],[/urocultura|urina[^.]*cultura/i,'Urocultura'],[/\burina\b/i,'Urina 1'],[/beta-hCG|teste de gravidez/i,'Beta-hCG'],[/\bHIV\b/,'Anti-HIV'],[/sífilis|VDRL/i,'Sífilis (teste rápido ou VDRL)'],[/hepatite/i,'Sorologias de hepatite B e C'],[/dengue|NS1/i,'Dengue (NS1 ou sorologia)'],[/teste (rápido )?de (influenza|vírus)|COVID/i,'Teste de influenza e COVID-19'],[/líquor/i,'Líquor'],[/fezes/i,'Exame de fezes'],[/\bBAAR|escarro/i,'Escarro'],[/\bECG\b/,'Eletrocardiograma'],[/endoscopia/i,'Endoscopia digestiva alta'],[/ecocardiograma|ultrassom do coração/i,'Ecocardiograma'],[/\bFAN\b/,'FAN'],[/\bANCA\b/,'ANCA'],[/fator reumatoide/i,'Fator reumatoide'],[/HTLV/,'Anti-HTLV'],[/\bC3\b|\bC4\b/,'Complemento C3 e C4'],[/cetona/i,'Cetona'],[/tuberculínica/i,'Prova tuberculínica'],[/baciloscopia/i,'Baciloscopia'],[/PSA(?! agora)/,'PSA'],[/procalcitonina/i,'Procalcitonina']],
IMG=/(raio x|angiotomografia|tomografia|ressonância|ultrassom)((?: transvaginal| com doppler| sem contraste| com contraste| d[eoa]s? (?!lado|novo|cama)[a-zà-ú]+| e (?:pelve|órbitas?|perfil|abdome|seios|pescoço)| com incidências para escafoide)*)/gi,
SE=/\b(se|só|quando|ou então|depois|conforme|na dúvida|onde houver|na referência)\b|mulher|idoso|menina|criança:|repetid|de novo|em \d+ (horas|dias)/i;
RR.exames=ex=>{const s=[],c=[];for(const x of ex)for(let f of String(x).split(/\. |\.$|; /)){if(!f||/^(Nenhum|Sem )/.test(f))continue;
 const p=f.split(':');let t=p[0];const cond=SE.test(f.split(':')[0])||SE.test(p[1]||'')&&!/[A-Za-z]/.test(t);
 const acha=y=>{const o=[];N.forEach(([r,n])=>{if(r.test(y)&&!(n=='Ecocardiograma'&&0))o.push(n)});for(const m of y.matchAll(IMG)){if(/do coração/i.test(m[2]))continue;o.push((m[1][0].toUpperCase()+m[1].slice(1).toLowerCase()).replace('Raio x','Raio X')+m[2])}return o};
 if(/\b(não|nunca|normal)\b/i.test(t)&&!/\bse não\b/i.test(t))continue;
 let o=acha(t);if(!o.length&&/^(mulher|criança|idoso|sem data|grávida)/i.test(t))o=acha(p.slice(1).join(':').split(',')[0]);
 (cond?c:s).push(...o)}
 const u=[...new Set(s)];return[u,[...new Set(c)].filter(x=>!u.includes(x))]};

/* ---- hipótese com nome próprio de documento ---- */
const np={'dor-toracica':{ecg:'Dor torácica em investigação'},dispneia:{ecg:'Dispneia em investigação'},sincope:{ecg:'Síncope em investigação'},hipercal:{kfaz:'Hipercalemia'},pcr:{mon:'Parada cardiorrespiratória'},sepse:{impr:'Sepse improvável, outra causa em investigação'},choque:{pers:'Choque persistente'},iot:{rev:'Insuficiência respiratória de causa potencialmente reversível'},colica:{duv:'Dor abdominal em investigação'},ansia:{org:'Palpitação em investigação'},cetamina:{sozi:'Dor aguda, com necessidade de procedimento sob sedação',risc:'Dor aguda, com necessidade de procedimento sob sedação'},sdra:{normal:'Ventilação mecânica, sem doença pulmonar'},peco:{outrab:'Picada por animal não identificado, reação local'},pecop:{outrab:'Picada por animal não identificado, reação local'},rnp:{chnovo:'Choro persistente em investigação'},parto:{mathj:'Gestação com necessidade de avaliação obstétrica'},cefp:{cefob:'Cefaleia em acompanhamento'}};
for(const v in np)for(const k in np[v]){const r=RR.q[v]&&RR.q[v].R[k];if(r)r.np=np[v][k];else console.error('papel: falta',v,k)}

/* ---- queixa como o paciente a traz ---- */
const qx={febre:'febre',avc:'déficit neurológico',mmss:'queixa em membro superior',mmii:'queixa em membro inferior',ferida:'ferimento',diarreia:'quadro gastrointestinal',sepse:'suspeita de infecção',itu:'sintomas urinários ou exame de urina alterado',ouvido:'queixa de ouvido, nariz ou garganta',iot:'insuficiência respiratória ou rebaixamento',pcr:'parada cardiorrespiratória',pancreatite:'dor abdominal',colica:'dor em flanco',chop:'prostração',escp:'queixa genital',rashp:'lesões de pele',blup:'episódio súbito, já resolvido',rnp:'alteração referida pela família',pelp:'lesão de pele',incp:'edema ou alteração da urina',viap:'necessidade de via aérea'};
for(const v in qx)if(!RR.q[v])console.error('papel: falta',v);else if(typeof RR.q[v].qx!='function')RR.q[v].qx=qx[v];

/* ---- criança: resposta que é achado de exame vai para o O ---- */
const ob={ouvp:'mas mem sin',tcep:'gra',garp:'aba ver',rashp:'dig rox bol',escp:'luz twi apd',diap:'des bar',comap:'gli',arrp:'tip gra gral',mancp:'koc',olhp:'orb bra'};
for(const v in ob){const l=ob[v].split(' ').filter(k=>RR.q[v].Q[k]);if(!l.length)console.error('papel: ob',v);RR.q[v].ob=l}

/* ---- marcações, como saem no prontuário ---- */
RR.marcaTxt={sd:'Alergia a dipirona',sa:'Contraindicação a anti-inflamatório: ___',as:'Alergia a AAS',pe:'Alergia grave a penicilina',gr:'Grupo de risco para complicação por influenza: ___',bb:'Contraindicação a betabloqueador: ___',ges:'Gestante',rim:'Doença renal: ___'};

/* ---- receita ---- */
RR.reg={ctrl:/carbamazepina|fenobarbital|amitriptilina|nortriptilina|gabapentina|pregabalina|duloxetina|venlafaxina|biperideno|fluoxetina|sertralina|escitalopram|citalopram|paroxetina|trazodona|quetiapina|haloperidol|risperidona|olanzapina|clorpromazina|fenitoína|valpro|lamotrigina|levetiracetam|topiramato|tramadol|codeína|oxcarbazepina|lítio|mirtazapina|bupropiona/i,
b1:/diazepam|clonazepam|alprazolam|lorazepam|bromazepam|midazolam|zolpidem|morfina|metadona|oxicodona|fentanil|metilfenidato|buprenorfina|codeína.{0,12}(60|100) ?mg/i,
atb:/amoxicilina|clavulan|cef[a-z]+|azitromicina|claritromicina|eritromicina|cipro|levofloxacin|norfloxacin|sulfametoxazol|sulfadiazina|metronidazol|tinidazol|doxiciclina|tetraciclina|clindamicina|nitrofurantoína|fosfomicina|penicilina|benzetacil|rifampicina|gentamicina|tobramicina|cloranfenicol|mupirocina|neomicina|fusídico|oxacilina|moxifloxacin|ofloxacin|ampicilina|minociclina|secnidazol|vancomicina|linezolida/i};
/* item que depende de escolha: entra na receita só quando o médico marca */
RR.opc=x=>/Riscar|Só se /.test(x);
RR.limpa=x=>{let t=String(x).replace(/\s*Riscar[^.]*\./g,'').replace(/^Só se [^:]*:\s*/,'').replace(/\s*Já infectada: 7 dias\./,'').replace(/\s*\([^()]*(a conferir|[Cc]learance|Clearance)[^()]*\)/g,'');return t?t[0].toUpperCase()+t.slice(1):t};
/* comando do app dentro do que foi marcado como feito */
RR.curto=t=>{t=String(t).split(/\. |: (?=[a-záéíóúâêôãõç])/)[0].replace(/\.$/,'');return /\b(abra|volte|marque|ver|veja|siga|pergunte|explique|pense)\b/i.test(t)?'':t};
RR.curtoM=m=>{let t=String(m).split(': ').pop().replace(/,? (se|quando) .*$/,'').replace(/, em casa.*$/,'');return t?t[0].toUpperCase()+t.slice(1):m};
}
