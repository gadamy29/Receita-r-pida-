// ===== EVOLUÇÃO DINÂMICA — SOAP (modelos Padrão, Gestante, Trauma/ATLS, Pediatria) =====
// Dados do paciente ficam só na memória da aba (não são salvos).
const SP_MOD = [["padrao","Modelo padrão"],["gest","Gestante"],["trauma","Trauma (ATLS)"],["ped","Pediatria"]];
const SP_NEGA = "NEGA";
const SP_GRP = {
  comorb:{t:"Comorbidades", lab:"COMORBIDADES", it:["NEGA","HAS","DM2","DM1","DISLIPIDEMIA","IC","ARRITMIA","FA","DAC","IAM PRÉVIO","AVC PRÉVIO","DRC","OBESIDADE","HIPOTIREOIDISMO","ASMA","DPOC","DRGE","DEPRESSÃO","ANSIEDADE","EPILEPSIA","HIV","NEOPLASIA"]},
  comorbp:{t:"Comorbidades (pediatria)", lab:"COMORBIDADES", it:["NEGA","ASMA / SIBILÂNCIA RECORRENTE","RINITE ALÉRGICA","DERMATITE ATÓPICA","PREMATURIDADE","CARDIOPATIA CONGÊNITA","CONVULSÃO FEBRIL PRÉVIA","EPILEPSIA","ALERGIA ALIMENTAR","APLV","ANEMIA","DRGE","TEA","TDAH"]},
  muc:{t:"MUC — medicações de uso contínuo", lab:"MUC", sub:[
    ["Geral",["NEGA"]],
    ["Pressão alta",["LOSARTANA","ENALAPRIL","CAPTOPRIL","HCTZ","ANLODIPINO","ATENOLOL","CARVEDILOL","METOPROLOL","FUROSEMIDA","ESPIRONOLACTONA","VALSARTANA","PROPRANOLOL","CLORTALIDONA","BISOPROLOL","INDAPAMIDA"]],
    ["Diabetes",["METFORMINA","METFORMINA XR","DAPAGLIFLOZINA","EMPAGLIFLOZINA","GLIBENCLAMIDA","GLICLAZIDA","GLIMEPIRIDA","SITAGLIPTINA","INSULINA NPH","INSULINA REGULAR"]],
    ["Dislipidemia",["ROSUVASTATINA","SINVASTATINA","ATORVASTATINA","PRAVASTATINA","EZETIMIBA","FENOFIBRATO","GENFIBROZILA"]],
    ["Saúde mental",["SERTRALINA","FLUOXETINA","ESCITALOPRAM","AMITRIPTILINA","CLONAZEPAM","DIAZEPAM","RISPERIDONA","QUETIAPINA","HALOPERIDOL"]],
    ["Coração / coagulação",["AAS","CLOPIDOGREL","VARFARINA","RIVAROXABANA","APIXABANA","DABIGATRANA","AMIODARONA","DIGOXINA","ISOSSORBIDA"]],
    ["Tireoide / estômago",["LEVOTIROXINA","METIMAZOL","PROPILTIOURACIL","OMEPRAZOL","PANTOPRAZOL","ESOMEPRAZOL","LANSOPRAZOL"]],
    ["Asma / DPOC",["SALBUTAMOL","FORMOTEROL","IPRATRÓPIO","BUDESONIDA","BUDES/FORMOT","BECLOMETASONA","TIOTRÓPIO","MONTELUCASTE"]],
    ["Anticonvulsivantes",["CARBAMAZEPINA","OXCARBAZEPINA","FENITOÍNA","ÁCIDO VALPROICO","FENOBARBITAL","LAMOTRIGINA","TOPIRAMATO","LEVETIRACETAM"]],
    ["Outros",["PREDNISONA","ALOPURINOL","COLCHICINA","TAMSULOSINA","FINASTERIDA","ANTICONCEPCIONAL","GABAPENTINA"]]]},
  mucp:{t:"MUC (pediatria)", lab:"MUC", it:["NEGA","SALBUTAMOL","BUDESONIDA","BECLOMETASONA","MONTELUCASTE","SULFATO FERROSO","VITAMINA D","POLIVITAMÍNICO","ÁCIDO VALPROICO","LEVETIRACETAM","FENOBARBITAL","RISPERIDONA","METILFENIDATO","OMEPRAZOL"]},
  alerg:{t:"Alergias", lab:"ALERGIAS", it:["NEGA","DIPIRONA","AMOXICILINA","CLAVULANATO","PENICILINA","CEFALEXINA","DICLOFENACO","SULFA","IBUPROFENO","AZITROMICINA","AAS","IODO / CONTRASTE","LÁTEX"]},
  hab:{t:"Hábitos de vida — só entram se marcados", lab:"HÁBITOS", it:["NEGA","TABAGISMO","EX-TABAGISTA","ETILISMO","USO DE DROGAS ILÍCITAS"], soMarcado:true},
  antp:{t:"Antecedentes (pediatria)", lab:"ANTECEDENTES", it:["GESTAÇÃO A TERMO","PREMATURO","PARTO NORMAL","CESÁREA","INTERCORRÊNCIA NEONATAL","VACINAÇÃO EM DIA","VACINAÇÃO ATRASADA","DNPM ADEQUADO","ATRASO DO DNPM","ALEITAMENTO MATERNO EXCLUSIVO","ALEITAMENTO MISTO","FÓRMULA INFANTIL","DIETA DA FAMÍLIA","FREQUENTA CRECHE / ESCOLA"], soMarcado:true},
  queixg:{t:"Queixas obstétricas — marcadas: REFERE · não marcadas: NEGA", lab:"QUEIXAS", it:["SANGRAMENTO VAGINAL","PERDA DE LÍQUIDO","CONTRAÇÕES","DIMINUIÇÃO DOS MOVIMENTOS FETAIS","CEFALEIA","ESCOTOMAS","EPIGASTRALGIA","EDEMA","DISÚRIA","FEBRE","NÁUSEAS / VÔMITOS"]},
  mec:{t:"Mecanismo do trauma", lab:"MECANISMO", it:["COLISÃO AUTO","COLISÃO MOTO","ATROPELAMENTO","QUEDA DA PRÓPRIA ALTURA","QUEDA DE ALTURA (___ M)","FAF","FAB","AGRESSÃO FÍSICA","QUEIMADURA","ACIDENTE DE TRABALHO","TRAUMA ESPORTIVO","MORDEDURA"], soMarcado:true},
  mecx:{t:"Dados do evento", lab:"DADOS DO EVENTO", it:["USO DE CINTO","USO DE CAPACETE","SEM EQUIPAMENTO DE PROTEÇÃO","EJEÇÃO DO VEÍCULO","PERDA DE CONSCIÊNCIA","AMNÉSIA DO EVENTO","VÔMITOS","CONVULSÃO","INGESTA ALCOÓLICA","ANTICOAGULADO"], soMarcado:true}
};
// Suspeita clínica → HD e linhas de plano
const SP_ORI_PED = [
  ["Febre","Dar o antitérmico na dose prescrita pelo peso, no máximo de 6/6 h. Roupas leves e oferecer líquidos. Febre não é perigosa por si: observar o estado geral entre os picos. Retornar se febre > 72 h, criança muito sonolenta ou irritada, manchas roxas na pele, dificuldade para respirar, vômitos que impedem de beber ou convulsão."],
  ["Resfriado / IVAS","Lavagem nasal com soro fisiológico várias vezes ao dia, principalmente antes das mamadas e do sono. Oferecer líquidos. Não usar descongestionante nem xarope para tosse em menores de 6 anos. Retornar se febre > 3 dias, respiração rápida ou com esforço, chiado, recusa alimentar ou piora após melhora."],
  ["Diarreia / desidratação (Plano A)","Oferecer soro de reidratação oral após cada evacuação (< 1 ano: 50–100 mL; 1–10 anos: 100–200 mL). Manter a alimentação habitual e o aleitamento. Zinco por 10 a 14 dias conforme prescrição. Retornar se sangue nas fezes, vômitos que impedem de beber, muita sede, boca seca, olhos fundos, sem urinar, sonolência."],
  ["Vômitos","Oferecer líquidos em pequenas quantidades e com frequência (5 a 10 mL a cada 5 minutos), aumentando aos poucos. Retornar se vômitos persistentes, sangue ou verde no vômito, barriga muito dolorida ou distendida, sinais de desidratação ou sonolência."],
  ["Bronquiolite","Lavagem nasal e aspiração antes das mamadas; mamadas menores e mais frequentes; cabeceira elevada. Não há remédio que encurte a doença (dura 7 a 14 dias). Retornar se respiração rápida, costelas afundando, gemido, pausas na respiração, lábios roxos ou se mamar menos da metade."],
  ["Crise de asma — alta","Usar o salbutamol com espaçador conforme prescrito e o corticoide até o fim. Manter o tratamento de manutenção. Evitar fumaça e poeira. Retornar se precisar do salbutamol com intervalo menor que 4 h, falta de ar, dificuldade para falar ou mamar, lábios roxos."],
  ["Otite média aguda","Analgésico/antitérmico para dor e febre. Antibiótico conforme prescrição, até o final. Não colocar nada dentro do ouvido. Retornar se febre ou dor > 48–72 h de tratamento, inchaço atrás da orelha, secreção persistente ou rigidez de nuca."],
  ["Faringoamigdalite","Analgésico para dor; antibiótico pelo tempo completo se prescrito (10 dias). Alimentos frios e pastosos. Pode voltar à escola 24 h após iniciar o antibiótico. Retornar se dificuldade para abrir a boca ou engolir saliva, voz abafada ou falta de ar."],
  ["Laringite (crupe)","Manter a criança calma, no colo. O corticoide dado reduz a inflamação em algumas horas. Retornar imediatamente se barulho ao respirar em repouso, esforço respiratório, lábios roxos, salivação excessiva ou dificuldade para engolir."],
  ["Conjuntivite","Limpar os olhos com soro fisiológico e gaze, de dentro para fora. Lavar as mãos e não compartilhar toalhas. Colírio conforme prescrição. Retornar se dor forte, baixa da visão, inchaço e vermelhidão da pálpebra ou febre."],
  ["Convulsão febril","Na crise: deitar de lado, afastar objetos, não colocar nada na boca, cronometrar. A convulsão febril simples não causa lesão cerebral. Tratar a febre não previne nova crise. Procurar atendimento se crise > 5 minutos, repetição, dificuldade para acordar ou fraqueza."],
  ["Sinais de alarme gerais (pais)","Procure atendimento se: dificuldade para respirar, criança muito molinha ou difícil de acordar, não consegue beber/mamar, vomita tudo, convulsão, manchas roxas na pele, febre em menor de 3 meses ou sem urinar há mais de 8 h."]
];
const SP_ORI_GEST = [
  ["Sinais de alarme na gestação","Procurar a maternidade se: sangramento vaginal, perda de líquido, contrações regulares antes de 37 semanas, diminuição dos movimentos do bebê, dor de cabeça forte, visão embaçada ou pontos brilhantes, dor no estômago/abaixo das costelas à direita, inchaço súbito no rosto e mãos, febre ou ardência ao urinar."],
  ["Movimentos fetais","A partir de 28 semanas, contar os movimentos após uma refeição, deitada de lado esquerdo: espera-se pelo menos 6 movimentos em 1 a 2 horas. Se menos, procurar a maternidade."],
  ["Náuseas e vômitos","Refeições pequenas e frequentes, evitar jejum prolongado e alimentos gordurosos, preferir alimentos secos pela manhã, gengibre pode ajudar. Medicação conforme prescrição. Retornar se vômitos persistentes, sem conseguir beber, urina escura ou perda de peso."],
  ["Infecção urinária na gestação","Tomar o antibiótico prescrito até o fim. Beber bastante água. Fazer urocultura de controle 1 a 2 semanas após o término. Retornar se febre, dor nas costas, calafrios, contrações ou sangramento."],
  ["Pressão alta na gestação","Medir a pressão conforme orientado e levar ao pré-natal. Manter consultas e exames. Procurar a maternidade se pressão ≥ 160/110, dor de cabeça forte, alterações na visão, dor no estômago ou inchaço súbito."],
  ["Dor lombar / cólicas leves","Repouso relativo, compressas mornas e postura adequada. Paracetamol conforme prescrição. Procurar atendimento se as cólicas ficarem ritmadas, com sangramento ou perda de líquido."]
];
function spOriLista(tab){
  if(tab==="ped") return [{g:"Pediatria", it:SP_ORI_PED.map((o,i)=>({id:"p"+i, n:o[0], t:o[1]}))}];
  if(tab==="gest") return [{g:"Gestantes", it:SP_ORI_GEST.map((o,i)=>({id:"g"+i, n:o[0], t:o[1]}))}];
  return COND_G.map(([g,n])=>({g:n, it:COND.filter(c=>c.g===g && c.orient).map(c=>({id:"c_"+c.id, n:c.n, t:c.orient}))}));
}
function spOriById(id){ for(const t of ["adulto","ped","gest"]) for(const g of spOriLista(t)) for(const o of g.it) if(o.id===id) return o; return null; }
// ---------- motor dos modelos prontos ----------
const spPed = () => S.modo==="crianca";
function spNovo(){
  return {v:2, sel:{comorb:["NEGA"],comorbp:["NEGA"],muc:["NEGA"],mucp:["NEGA"],alerg:["NEGA"],hab:["NEGA"]},
    txt:"", gen:"", mod:null, mq:"", sv:{}, dose:{}, outro:{}, fold:{}, flt:"", ori:[], oriTab: spPed()?"ped":"adulto", q:"", rtab:"rot", dec:null, rot:null, clm:false, cidq:""};
}
function SP(){ if(!S.sp){ let r=null; try{ r=JSON.parse(sessionStorage.getItem("rr2_sp")||"null"); }catch(_){}
    S.sp = r && r.v===2 ? Object.assign(spNovo(), r) : spNovo(); if(!S.sp.txt) spCarrega(null,true); } return S.sp; }
function spSalva(){ try{ if(S.sp) sessionStorage.setItem("rr2_sp", JSON.stringify(S.sp)); }catch(_){} }
function spLS(k,d){ try{ return JSON.parse(localStorage.getItem(k)||"null")??d; }catch(_){ return d; } }
function spLSset(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(_){} }
function spRev(){ try{ return JSON.parse(localStorage.getItem("rr_rev")||"{}"); }catch(_){ return {}; } }
function spRevSet(id,v){ const r=spRev(); if(v) r[id]=v; else delete r[id]; try{ localStorage.setItem("rr_rev",JSON.stringify(r)); }catch(_){} }
const spModelo = id => SP_MODELOS.find(m=>m.id===id) || null;
// linhas de antecedentes
function spHLinhas(){
  const p=S.sp, ped=spPed(), L=[];
  const comOutro=(g,arr)=>{ const o=(p.outro[g]||"").trim().toUpperCase(); const a=arr.filter(x=>!(o && x===SP_NEGA)); if(o) a.push(o); return a; };
  const cg=ped?"comorbp":"comorb", mg=ped?"mucp":"muc";
  L.push(["COMORBIDADES", comOutro(cg,p.sel[cg]||[]).join(", ")||"___"]);
  L.push(["MUC", comOutro(mg,(p.sel[mg]||[]).map(x=>x!==SP_NEGA && p.dose[x] ? `${x} ${p.dose[x].toUpperCase()}` : x)).join(", ")||"___"]);
  L.push(["ALERGIAS", comOutro("alerg",p.sel.alerg||[]).join(", ")||"___"]);
  if(!ped){ const hb=(p.sel.hab||[]).filter(x=>x!==SP_NEGA); if(hb.length) L.push(["HÁBITOS", hb.join(", ")]); }
  else { const an=p.sel.antp||[]; if(an.length) L.push(["ANTECEDENTES", an.join(", ")]); }
  return L;
}
function spSSVV(){
  const p=S.sp, v=k=>(p.sv[k]||"").trim().toUpperCase()||(k==="pa"?"___ X ___":"___"), ped=spPed();
  return "SSVV: "+(ped?`PESO ${v("peso")} KG | `:"")+`PA ${v("pa")} MMHG | FC ${v("fc")} BPM | FR ${v("fr")} IRPM | SPO2 ${v("sat")}% | TAX ${v("tax")} °C`+(ped&&!(p.sv.hgt||"").trim()?"":` | HGT ${v("hgt")} MG/DL`);
}
// doses por peso
const spKg = () => { const k=parseFloat(String((S.sp&&S.sp.sv.peso)||"").replace(",",".")); return isNaN(k)||k<=0?null:k; };
function spDoses(t, kgArg){
  const kg = kgArg!==undefined ? (kgArg==null?NaN:kgArg) : parseFloat(String((S.sp&&S.sp.sv.peso)||"").replace(",","."));
  const ok=!isNaN(kg)&&kg>0, r1=x=>x>=10?Math.round(x):x<1?Math.round(x*100)/100:Math.round(x*10)/10, br=x=>String(x).replace(".",",");
  return t.replace(/\{(mg|ml|gt|v|gk|mlv|gtv|gkv|fr):([\d.:]+)\}/g,(_,tp,ps)=>{
    const [a,mx,c,vz,dd,vol]=ps.split(":").map(Number);
    if(!ok) return {ml:`${br(a)} MG/KG/DOSE (___ MG = ___ ML)`, gt:`${br(a)} MG/KG/DOSE (___ GOTAS)`, v:`${br(a)} ML/KG (___ ML)`, gk:`${br(a)} G/KG (___ G)`, mg:`${br(a)} MG/KG (___ MG)`,
      mlv:"___ mL", gtv:"___ gotas", gkv:"___ g", fr:"___ frasco(s)"}[tp];
    const d=Math.min(a*kg,mx), cap=a*kg>mx?" — DOSE MÁXIMA":"", ml=d/c<1?Math.round(d/c*100)/100:Math.round(d/c*10)/10;
    switch(tp){
      case "mg": return `${br(a)} MG/KG = ${br(r1(d))} MG${cap}`;
      case "ml": return `${br(a)} MG/KG/DOSE = ${br(r1(d))} MG = ${br(ml)} ML${cap}`;
      case "gt": return `${br(a)} MG/KG/DOSE = ${Math.max(1,Math.round(d/c))} GOTAS${cap}`;
      case "v": return `${br(a)} ML/KG = ${br(r1(d))} ML${cap}`;
      case "gk": return `${br(a)} G/KG = ${br(r1(d))} G${cap}`;
      case "mlv": return `${br(ml)} mL`;
      case "gtv": { const n=Math.max(1,Math.round(d/c)); return `${n} gota${n>1?"s":""}`; }
      case "gkv": return `${br(r1(d))} g`;
      case "fr": { const n=Math.max(1,Math.ceil(ml*vz*dd/vol)); return `${n} frasco${n>1?"s":""} de ${vol} mL`; }
    }
  });
}
function spExame(m){
  const base = (m&&m.ped)||(!m&&spPed()) ? SPX_PED : SPX_AD, over=(m&&m.O)||{}, out=[];
  base.forEach(([k,t])=>{ if(over[k]===null) return; out.push(`${k}: ${over[k]!=null?over[k]:t}`); });
  Object.keys(over).forEach(k=>{ if(!base.some(b=>b[0]===k) && over[k]!=null) out.push(`${k}: ${over[k]}`); });
  return out;
}
function spMonta(id){
  const m=spModelo(id);
  const H=spHLinhas().map(([l,v])=>`${l}: ${v}`).join("\n");
  const Stx = m ? m.S : (spPed()?"MÃE/RESPONSÁVEL REFERE QUE A CRIANÇA ":"PACIENTE PROCURA ATENDIMENTO COM QUEIXA DE ");
  const O = ["AO EXAME FÍSICO.", spSSVV(), ...spExame(m)].join("\n");
  const A = m ? m.A.join("\n") : "", P = m ? m.P.join("\n") : "";
  const t = `${H}\n\n#S: ${Stx}\n\n#O: ${O}\n\n#A: ${A}\n\n#P: ${P}`;
  return spDoses(t).toUpperCase();
}
function spCarrega(id, silencioso){
  const p=S.sp; if(id && !silencioso){ const u=spLS("rr_use",{}); u[id]=(u[id]||0)+1; spLSset("rr_use",u); }
  p.aj={}; p.rxFeito=null; p.mod=id; p.txt=p.gen=spMonta(id); p.pesoUsado=spKg(); p.negOk=false;
  const m=spModelo(id);
  const rid=spRotDe(m);
  if(m && m.dec){ if(!p.dec) p.dec={a:m.dec,f:{},id:""}; else p.dec.a=m.dec; }
  { const a=spAn(); a.v={}; a.sGen=null; a.id = rid && SP_ANAM[rid] ? rid : (m ? null : a.id); }
  if(rid){ if(!p.rot) p.rot={id:rid,A:{},open:{}}; else p.rot.id=rid; p.rot.A[rid]={}; p.rtab="rot"; }
  else if(m && m.dec) p.rtab="dec";
  else if(m && !silencioso) p.rtab = m.ori.length ? "ori" : p.rtab;
  if(m) p.oriTab = m.ped ? "ped" : (m.ori.some(o=>/^g/.test(o)) ? "gest" : "adulto");
}
// troca uma linha rotulada no texto (preserva o resto do que foi editado)
function spTrocaLinha(txt, lab, nova, depoisDe){
  const re=new RegExp("^"+lab.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+":.*$","m");
  if(re.test(txt)) return txt.replace(re, ()=>nova);
  if(depoisDe){ const i=txt.indexOf(depoisDe); if(i>=0){ const j=txt.indexOf("\n",i); return j<0? txt+"\n"+nova : txt.slice(0,j+1)+nova+"\n"+txt.slice(j+1); } }
  return null;
}
function spRecalcDoses(){
  const p=S.sp, m=spModelo(p.mod), kg=spKg(), ant=p.pesoUsado===undefined?null:p.pesoUsado; if(!m || ant===kg) return;
  const linhas=[m.S, ...Object.values(m.O||{}).filter(Boolean), ...m.A, ...m.P].filter(l=>/\{(mg|ml|gt|v|gk):/.test(l));
  linhas.forEach(l=>{ const a=spDoses(l,ant).toUpperCase(), b=spDoses(l,kg).toUpperCase(); if(a!==b) p.txt=p.txt.split(a).join(b); });
  p.pesoUsado=kg;
}
function spAtualiza(){
  const p=S.sp;
  if(p.txt===p.gen){ p.txt=p.gen=spMonta(p.mod); p.pesoUsado=spKg(); return; }
  spRecalcDoses();
  let t=p.txt;
  const hs=spHLinhas(), labs=["COMORBIDADES","MUC","ALERGIAS","HÁBITOS","ANTECEDENTES"];
  labs.forEach(l=>{ const h=hs.find(x=>x[0]===l); if(h){ const r=spTrocaLinha(t,l,`${l}: ${h[1]}`); t = r!=null ? r : (`${l}: ${h[1]}\n`+t); } else t=t.replace(new RegExp("^"+l+":.*\\n?","m"),""); });
  const sv=spTrocaLinha(t,"SSVV",spSSVV(),"#O:"); if(sv!=null) t=sv;
  p.txt=t; p.gen=spMonta(p.mod);
}
function spPartes(txt){
  const i={S:txt.indexOf("#S:"),O:txt.indexOf("#O:"),A:txt.indexOf("#A:"),P:txt.indexOf("#P:")};
  if(Object.values(i).some(x=>x<0) || !(i.S<i.O && i.O<i.A && i.A<i.P)) return null;
  return {H:txt.slice(0,i.S), S:txt.slice(i.S+3,i.O), O:txt.slice(i.O+3,i.A), A:txt.slice(i.A+3,i.P), P:txt.slice(i.P+3)};
}
function spOriTexto(up){
  const p=SP(); const os=p.ori.map(spOriById).filter(Boolean);
  if(!os.length) return "";
  const t = os.map(o=>`${o.n}: ${o.t}`).join("\n");
  return up ? "ORIENTAÇÕES AO PACIENTE:\n"+t.toUpperCase() : t;
}
function spSugestoes(){ const p=SP(), m=spModelo(p.mod); return (m?m.ori:[]).filter(i=>!p.ori.includes(i)).map(spOriById).filter(Boolean); }
// Modelo Evolução CLM (Central de Leitos / SisReg)
function spCLM(){
  const p=SP(), txt=p.txt, pt=spPartes(txt)||{H:"",S:txt,O:"",A:"",P:""};
  const lin = s => s.split("\n").map(x=>x.trim()).filter(Boolean);
  const H=lin(pt.H), get=l=>{ const x=H.find(h=>h.startsWith(l+":")); return x?x.slice(l.length+1).trim():"___"; };
  const hist = spPed() ? [get("COMORBIDADES"), H.find(h=>h.startsWith("ANTECEDENTES:"))||""].filter(Boolean).join(". ") : get("COMORBIDADES")+(get("ALERGIAS")!=="___"?". ALERGIAS: "+get("ALERGIAS"):"");
  const A=lin(pt.A).join("; ")||"___", P=lin(pt.P).join("; ")||"___";
  return ["TEMPO DE PERMANÊNCIA NA UNIDADE / DATA DA INTERNAÇÃO: ___","TIPO DE VAGA SOLICITADA: ___","TIPO DE LEITO SOLICITADO: ___",
    "MOTIVO DA INSERÇÃO NA CENTRAL DE LEITOS: "+A, "HISTÓRICO MÓRBIDO PREGRESSO"+(spPed()?" (CRIANÇA)":"")+": "+hist, "MEDICAÇÕES CONTÍNUAS: "+get("MUC"),
    "INTERNAMENTO RECENTE / VÍNCULO HOSPITALAR / ACOMPANHAMENTO AMBULATORIAL: ___", "MEDIDAS TERAPÊUTICAS INSTITUÍDAS: "+P,
    "ANAMNESE COM EVOLUÇÃO DOS SINTOMAS: "+lin(pt.S).join(" "), "EXAME FÍSICO: "+lin(pt.O).join(" "), "EXAMES COMPLEMENTARES DISPONÍVEIS: ___",
    "HIPÓTESES DIAGNÓSTICAS: "+A, "PLANO TERAPÊUTICO: ___"].join("\n");
}

// ---------- tela ----------
function vSoap(){
  const p=SP(), ped=spPed(), f=(p.flt||"").toLowerCase(), mt=x=>!f||x.toLowerCase().includes(f);
  const chip=(g,x)=>{ if(!mt(x)) return ""; const on=(p.sel[g]||[]).includes(x); return `<button class="spc ${on?"on":""}" data-spc="${g}|${esc(x)}">${esc(x)}</button>`; };
  const box=(id,tit,body,extra="")=>{ if(!body.replace(/<[^>]+>/g,"").trim() && f) return ""; const open=!p.fold[id]||f; return `<details class="spdet" data-spfold="${id}" ${open?"open":""}><summary class="sph">${esc(tit)}</summary>${body}${extra}</details>`; };
  const grp=g=>{ const G=SP_GRP[g]; const body = G.sub ? `<div class="spsub">${G.sub.map(([n,it])=>{ const c=it.map(x=>chip(g,x)).join(""); return c?`<div><div class="spst">${esc(n)}</div>${c}</div>`:""; }).join("")}</div>` : `<div class="spcs">${G.it.map(x=>chip(g,x)).join("")}</div>`;
    let extra="";
    if(["comorb","comorbp","muc","mucp","alerg"].includes(g) && !f) extra+=`<input class="spin" data-spout="${g}" placeholder="Outra(s) — digite" value="${esc(p.outro[g]||"")}">`;
    if((g==="muc"||g==="mucp") && !f){ const ms=(p.sel[g]||[]).filter(x=>x!==SP_NEGA); if(ms.length) extra+=`<div class="spdoses">${ms.map(x=>`<label>${esc(x)}<input data-spdose="${esc(x)}" placeholder="dose / posologia" value="${esc(p.dose[x]||"")}"></label>`).join("")}</div>`; }
    return box(g, G.t, body, extra); };
  // biblioteca de modelos
  const mq=norm((p.mq||"").trim()), lista= mq ? spBusca(p.mq) : SP_MODELOS.filter(m=>!!m.ped===ped);
  const cats=SP_MCAT.filter(c=>lista.some(m=>m.c===c));
  const REV=spRev(), nRev=SP_MODELOS.filter(m=>REV[m.id]).length;
  const modH = `<div class="spcard spl spLm"><div class="sptop"><b>Modelos de evolução</b><button class="tbtn" id="spRevAbre">${p.rev?"Fechar revisão":`Revisão ${nRev}/${SP_MODELOS.length}`}</button></div>
    <p class="spd">Toque no diagnóstico: o registro completo entra no campo ao lado, pronto para editar.</p>
    <input id="spmq" class="spq" placeholder="Buscar modelo (ex.: pielonefrite, J18)" value="${esc(p.mq||"")}">
    <button class="spmod ${!p.mod?"on":""}" data-spmod="">Exame normal em branco</button>
    ${(()=>{ if(mq) return ""; const fav=spLS("rr_fav",[]), use=spLS("rr_use",{});
        const fv=SP_MODELOS.filter(m=>fav.includes(m.id) && !!m.ped===ped);
        const mu=SP_MODELOS.filter(m=>!!m.ped===ped && !fav.includes(m.id) && (use[m.id]||0)>=2).sort((a,b)=>use[b.id]-use[a.id]).slice(0,5);
        return (fv.length?`<div class="spst" style="margin-top:12px">★ Favoritos</div><div class="spmods">${fv.map(spModBtn).join("")}</div>`:`<p class="spd" style="margin-top:10px">Toque na ☆ de um modelo para fixá-lo aqui no topo.</p>`)
          +(mu.length?`<div class="spst" style="margin-top:12px">Mais usados</div><div class="spmods">${mu.map(spModBtn).join("")}</div>`:""); })()}
    ${mq ? `<div class="spst" style="margin-top:12px">Resultados — Enter abre o primeiro</div><div class="spmods">${lista.map(spModBtn).join("")}</div>` : cats.map(c=>{ const its=lista.filter(m=>m.c===c); const open=mq||(p.mcat||{})[c]||its.some(m=>m.id===p.mod); return `<details class="spdet spcat" data-spcat="${esc(c)}" ${open?"open":""}><summary class="spst">${esc(c)} <span>${its.length}</span></summary><div class="spmods">${its.map(spModBtn).join("")}</div></details>`; }).join("")}
    ${!lista.length?`<p class="spd">Nenhum modelo encontrado${ped?" na pediatria":""}.</p>`:""}</div>`;
  const antH = `<div class="spcard spl spLa" style="margin-top:14px"><div class="sptop"><b>${ped?"Antecedentes e MUC":"Comorbidades e MUC"}</b><button class="tbtn" id="spLimpaSel">Limpar</button></div>
    <input id="spflt" class="spq" placeholder="Filtrar botões (ex.: losartana)" value="${esc(p.flt||"")}">
    ${ped?grp("antp")+grp("comorbp")+grp("mucp"):grp("comorb")+grp("muc")}${grp("alerg")}${!ped?grp("hab"):""}</div>`;
  const left = modH+antH;
  const m=spModelo(p.mod), oriSel=p.ori.map(spOriById).filter(Boolean);
  const SVF=(ped?[["peso","Peso kg"]]:[]).concat([["pa","PA"],["fc","FC"],["fr","FR"],["sat","SpO₂ %"],["tax","Tax °C"],["hgt","HGT"]]);
  const center = `<div class="spcard spc2"><div class="sptop"><div><b style="font-size:18px">${esc(m?m.n:"Registro clínico")}</b><div class="spd" style="margin:2px 0 0">${m?"Modelo carregado — edite o que for diferente no seu paciente":"Escolha um modelo na lista ou escreva livremente"}</div></div><span class="spbadge">SOAP</span></div>
    <input id="spPac" class="spq" style="margin-top:12px;font-weight:700" placeholder="Nome do paciente (vale para receita e documentos)" value="${esc(S.rx.paciente||"")}" autocomplete="off" autocapitalize="words">
    <input id="spsvq" class="spq" style="margin-top:8px" title="Ordem: ${ped?"peso (ex.: 12kg), ":""}PA, FC, FR, SpO₂, Tax, HGT" placeholder="Sinais vitais rápidos: ${ped?"12kg ":""}120x80 88 18 97 36,5 + Enter">
    <div class="spsv">${SVF.map(([k,n])=>`<label>${n}<input data-spsv="${k}" inputmode="${k==="pa"?"text":"decimal"}" value="${esc(p.sv[k]||"")}"></label>`).join("")}</div>
    ${ped&&m&&/\{|MG\/KG/.test(JSON.stringify(m.P))&&!(p.sv.peso||"").trim()?`<div class="banner w" style="margin-top:10px">Digite o peso para calcular as doses do modelo.</div>`:""}
    ${spRxH()}
    ${spAjH()}
    <div class="sptool"><span class="sph" style="margin:0">Evolução completa</span><span style="flex:1"></span><button id="spFechar" class="spfechar" title="Ctrl+Enter">✓ Fechar atendimento</button><button id="spProx" class="spprox">Próximo ___ <span id="spAbN">${spAbertos(p.txt)}</span></button><button id="spCopiaTop" class="spbp">Copiar evolução</button></div>
    <div class="spd" style="margin:2px 0 0">Texto livre · Tab pula para o próximo ___ · Ctrl+Enter copia · sinais vitais e antecedentes atualizam as próprias linhas</div>
    ${spTemNeg()?`<div class="spneg">O #S traz <b>negativas pré-preenchidas</b> do modelo (NEGA …). Confirme que foram perguntadas e apague as que não foram. <button class="tbtn" id="spNegOk">Conferi</button></div>`:""}
    <textarea id="sptx" spellcheck="false" style="height:${spTaH}px">${esc(p.txt)}</textarea>

    <div class="spcid"><input id="spcidq" class="spin" placeholder="Acrescentar HD: buscar CID (nome ou código)" value="${esc(p.cidq||"")}">${(()=>{ const q=norm((p.cidq||"").trim()); const r=q.length>=2?CIDS.filter(([c,n])=>norm(c+" "+n).includes(q)).slice(0,6):[]; return r.map(([c,n])=>`<button class="spcidr" data-spcid="${c}">${c} · ${esc(n)}</button>`).join(""); })()}</div></div>
    <div class="spcard"><div class="sptop"><b>Orientações ao paciente</b><span class="spn">${oriSel.length} adicionadas</span></div>
      ${oriSel.length?oriSel.map(o=>`<div class="spori"><div><b>${esc(o.n)}</b><p>${esc(o.t)}</p></div><button data-sporx="${o.id}" title="remover">✕</button></div>`).join(""):`<p class="spd">Escolha na aba Orientações (à direita). Elas entram numa seção própria ao final da evolução copiada.</p>`}
      <div class="spbtns"><button class="spbp" id="spCopia">Copiar evolução completa</button><button id="spCopiaO">Copiar só orientações</button><button id="spLimpaO">Limpar orientações</button><button id="spCLM">${p.clm?"Fechar":"Gerar"} evolução CLM (SisReg)</button><button id="spNovo" class="spdanger">Novo paciente</button></div>
      ${p.clm?`<div class="sph" style="margin-top:14px">Modelo Evolução CLM — Central de Leitos</div><textarea id="spclm" class="spclm" spellcheck="false">${esc(spCLM())}</textarea><div class="spbtns"><button class="spbp" id="spCopiaCLM">Copiar evolução CLM</button></div>`:""}
      <p class="spd" style="margin-top:8px">Os dados ficam só nesta aba (sobrevivem ao F5) e somem ao fechar a aba ou tocar em “Novo paciente”. Modelos são ponto de partida: revise história, exame, doses e conduta conforme o paciente.</p></div>`;
  const revH = !p.rev ? "" : `<div class="spcard spc2"><div class="sptop"><div><b style="font-size:18px">Revisão dos modelos</b><div class="spd" style="margin:2px 0 0">${nRev} de ${SP_MODELOS.length} revisados · marque cada modelo depois de conferir história, exame, CID, doses e conduta. A marcação fica salva neste navegador.</div></div><button class="tbtn" id="spRevAbre2">Fechar</button></div>
    ${SP_MCAT.map(c=>{ const its=SP_MODELOS.filter(m=>m.c===c); if(!its.length) return ""; return `<div class="spst" style="margin-top:14px">${esc(c)} · ${its.filter(m=>REV[m.id]).length}/${its.length}</div>`+its.map(m=>`<details class="sprev"><summary><label class="sprevck"><input type="checkbox" data-sprev="${m.id}" ${REV[m.id]?"checked":""}> ${esc(m.n)}</label><span class="spd" style="margin:0">${REV[m.id]?"revisado em "+esc(REV[m.id]):"não revisado"}</span></summary><pre class="sprevtx">${esc(spMonta(m.id))}</pre></details>`).join(""); }).join("")}</div>`;
  const rt=p.rtab||"rot";
  const rtabs=`<div class="sptabs sp3" style="margin-top:0">${[["rot",spAn().id&&SP_RAC[spAn().id]?"Raciocínio":"Roteiro"],["dec","Calculadoras"],["ori","Orientações"],["cas","Casos"]].map(([k,n])=>`<button class="${rt===k?"on":""}" data-sprt="${k}">${n}</button>`).join("")}</div>`;
  let right;
  if(rt==="rot") right=`<div class="spcard spr">${rtabs}${spAn().id&&SP_RAC[spAn().id]?spRacH():(!spAn().id?`<p class="spd" style="margin-top:12px">Escolha a queixa na anamnese: aqui aparecem a impressão, as regras validadas e os exames.</p>`:spRotH())}</div>`;
  else if(rt==="dec") right=`<div class="spcard spr">${rtabs}${spDecH()}</div>`;
  else if(rt==="cas") right=`<div class="spcard spr">${rtabs}${spCasosH()}</div>`;
  else { const q=(p.q||"").toLowerCase(), sug=spSugestoes(); const grupos = q ? ["adulto","ped","gest"].flatMap(t=>spOriLista(t)) : spOriLista(p.oriTab);
    right=`<div class="spcard spr">${rtabs}
    ${sug.length?`<div class="spsug"><div class="spst">Sugeridas para o modelo</div>${sug.map(o=>`<button class="splo" data-spo="${o.id}"><span>${esc(o.n)}</span><b>+</b></button>`).join("")}</div>`:""}
    <div class="sptabs sm">${[["adulto","Adultos"],["ped","Pediatria"],["gest","Gestantes"]].map(([k,n])=>`<button class="${p.oriTab===k&&!q?"on":""}" data-spot="${k}">${n}</button>`).join("")}</div>
    <input id="spq" class="spq" placeholder="Buscar em todas as abas" value="${esc(p.q||"")}">
    <div class="splib">${grupos.map(g=>{ const it=g.it.filter(o=>!q||(o.n+" "+o.t).toLowerCase().includes(q)); if(!it.length) return ""; return `<div class="spst" style="margin-top:12px">${esc(g.g)}</div>`+it.map(o=>`<button class="splo ${p.ori.includes(o.id)?"on":""}" data-spo="${o.id}"><span>${esc(o.n)}</span><b>${p.ori.includes(o.id)?"✓":"+"}</b></button>`).join(""); }).join("")}</div></div>`; }
  return `<div class="head"><div class="hrow" style="min-height:34px">${BACK("Início")}<span style="flex:1"></span><button id="spModo" class="spmodo ${spPlantao()?"on":""}" title="Plantão: perguntas compactas, sem explicações. Estudo: mostra o porquê de cada pergunta.">${spPlantao()?"⚡ Modo plantão":"📖 Modo estudo"}</button>${modeToggle()}</div></div>
  <div class="lt">Evolução dinâmica</div>
  <div class="spgrid ${(p.rtab||"rot")!=="ori"&&!p.rev?"spdec":""}"><div class="spL">${left}</div><div class="spC">${p.rev?revH:(!p.rev?spTopH():"")+spAnH()+center}</div><div class="spR">${right}</div></div>
  <button class="spfab" id="spFab" title="Fechar atendimento (Ctrl+Enter)">✓ Fechar atendimento</button>`;
}
let spTaH=420;
function spBusca(q){ const n=norm((q||"").trim()), ped=spPed(); if(!n) return [];
  const L=SP_MODELOS.filter(m=>!!m.ped===ped), nm=L.filter(m=>norm(m.n).includes(n)), hd=L.filter(m=>!nm.includes(m) && norm(m.c+" "+m.A[0]).includes(n)), rest=L.filter(m=>!nm.includes(m)&&!hd.includes(m)&&norm(m.A.join(" ")+" "+m.S).includes(n));
  return nm.concat(hd,rest); }
function spModBtn(m){ const p=S.sp, REV=spRev(), fav=spLS("rr_fav",[]);
  return `<div class="spmrow"><button class="spmod ${p.mod===m.id?"on":""}" data-spmod="${m.id}"><span>${esc(m.n)}</span><span>${REV[m.id]?'<i class="ok" title="revisado em '+esc(REV[m.id])+'">✓</i>':""}${m.dec?'<i title="calculadora ao lado">◆</i>':""}${SP_RX[m.id]?'<i title="receita sugerida">Rx</i>':""}</span></button><button class="spstar ${fav.includes(m.id)?"on":""}" data-spfav="${m.id}" title="favorito">${fav.includes(m.id)?"★":"☆"}</button></div>`; }
function spRender(){
  const app=$("#app"), y=window.scrollY, x=window.scrollX;
  const sc=[".spL",".spR"].map(q=>{ const e=document.querySelector(q); return [q, e?e.scrollTop:0]; });
  if(app) app.style.minHeight=app.offsetHeight+"px";
  render();
  sc.forEach(([q,t])=>{ const e=document.querySelector(q); if(e) e.scrollTop=t; });
  window.scrollTo(x,y);
  requestAnimationFrame(()=>{ window.scrollTo(x,y); requestAnimationFrame(()=>{ if(app) app.style.minHeight=""; }); });
}
const spAbertos = t => (t.match(/_{3,}/g)||[]).length;
const spTemNeg = () => { const p=S.sp, pt=spPartes(p.txt); return !!(p.mod && !p.negOk && pt && /\bNEGA\b/.test(pt.S)); };
// ajustes rápidos: liga/desliga linhas no texto
function spAjLinhas(it){ const ped=spPed(); return ((ped&&it[3])||it[2]).map(([sec,tx])=>[sec,spDoses(tx).toUpperCase()]); }
function spAjToggle(id){
  const p=S.sp, it=SP_AJ.find(x=>x[0]===id); if(!it) return; p.aj=p.aj||{}; const wasGen=p.txt===p.gen; let t=p.txt;
  if(p.aj[id]){ p.aj[id].forEach(([,l])=>{ t=t.replace("\n"+l,"").replace(l+"\n","").replace(l,""); }); delete p.aj[id]; }
  else { const ls=spAjLinhas(it);
    ls.forEach(([sec,l])=>{ const nx={S:"#O:",A:"#P:",P:null}[sec]; if(nx){ const i=t.indexOf(nx); if(i>=0){ t=t.slice(0,i).replace(/\s*$/,"")+"\n"+l+"\n\n"+t.slice(i); return; } } t=t.replace(/\s*$/,"")+"\n"+l; });
    p.aj[id]=ls; }
  p.txt=t; if(wasGen) p.gen="\u0000";
}
function spAjH(){ const p=S.sp; if(!p.txt) return ""; return `<div class="spaj"><span class="spst" style="margin:0 6px 0 0">Ajustes rápidos</span>${SP_AJ.filter(it=>!(spPed()&&["idoso","gest"].includes(it[0]))).map(it=>`<button class="${(p.aj||{})[it[0]]?"on":""}" data-spaj="${it[0]}">${esc(it[1])}</button>`).join("")}</div>`; }
function spRxH(){
  const p=S.sp, m=spModelo(p.mod); if(!m) return "";
  const cid=(m.A[0].match(/CID ([A-Z]\d{2}(?:\.\d)?)/)||[])[1];
  const rx=rrRx(m.id), ped=!!m.ped, semPeso=ped&&!spKg()&&rx&&rx.some(i=>/\{/.test(i[2]+i[3]));
  let h="";
  if(rx && p.rxFeito!==m.id && p.rxFeito!==m.id+"|nao"){ const its=rx.map(i=>`<li><b>${esc(i[0])}</b> — ${esc(spDoses(i[2]))}</li>`).join("");
    const tem=S.rx.itens.length;
    h+=`<div class="sprx"><div class="sprxt">Receita sugerida para este modelo — gerar?</div><ul>${its}</ul>
      ${semPeso?`<div class="spd" style="color:#fcd34d">Digite o peso para calcular as doses antes de gerar.</div>`:""}
      <div class="spbtns" style="margin-top:6px">${tem?`<button class="spbp" data-sprxg="sub">Substituir a receita atual (${tem} ${tem>1?"itens":"item"})</button><button data-sprxg="add">Acrescentar à receita</button>`:`<button class="spbp" data-sprxg="sub">Sim, gerar receita</button>`}<button data-sprxg="nao">Não</button></div></div>`; }
  else if(rx && p.rxFeito===m.id) h+=`<div class="sprx ok">Receita gerada com ${S.rx.itens.length} ${S.rx.itens.length>1?"itens":"item"}. <button class="tbtn" data-sprxg="abrir">Abrir receita</button></div>`;
  if(cid) h+=`<div class="spbtns" style="margin-top:8px"><button data-spatest="${cid}">Atestado com CID ${cid}</button></div>`;
  return h;
}
function spGerarRx(modo){
  const p=S.sp, m=spModelo(p.mod), rx=m&&rrRx(m.id); if(!rx) return;
  if(!!m.ped!==(S.modo==="crianca")) return toast("Modelo incompatível com o modo da receita");
  if(m.ped && !spKg() && rx.some(i=>/\{/.test(i[2]+i[3]))) return toast("Digite o peso primeiro");
  const novos=rx.map(([nome,via,pos,q,f])=>({nome, via, pos:spDoses(pos), q:spDoses(q), atb:f==="a", ret:false, ctrl:""}));
  if(modo==="sub") S.rx.itens=novos; else S.rx.itens=S.rx.itens.concat(novos);
  S.rx.viasManual=null; save(); p.rxFeito=m.id; toast("Receita gerada");
}
// sinais vitais em uma linha
function spSVrapido(v){
  const p=S.sp; let t=String(v||"").toUpperCase().replace(/,/g,".");
  const kg=t.match(/(\d+(?:\.\d+)?)\s*KG/); if(kg){ p.sv.peso=kg[1].replace(".",","); t=t.replace(kg[0]," "); }
  const pa=t.match(/(\d{2,3})\s*[X\/]\s*(\d{2,3})/); if(pa){ p.sv.pa=pa[1]+"X"+pa[2]; t=t.replace(pa[0]," "); }
  const nums=t.match(/\d+(?:\.\d+)?/g)||[]; ["fc","fr","sat","tax","hgt"].forEach((k,i)=>{ if(nums[i]!=null) p.sv[k]=nums[i].replace(".",","); });
}
function spCopiar(){ const ta=$("#sptx"); if(ta) S.sp.txt=ta.value; spSalva();
  const n=spAbertos(S.sp.txt), av=[];
  if(n) av.push(`Restam ${n} campo(s) "___" em aberto.`);
  if(spTemNeg()) av.push("O #S tem negativas pré-preenchidas do modelo: confirme que foram perguntadas.");
  if(av.length && !confirmar(av.join("\n")+"\n\nCopiar mesmo assim?")) return false;
  const o=spOriTexto(true); copiar(S.sp.txt.trim()+(o?"\n\n"+o:"")); return true; }
function spProximo(){ const ta=$("#sptx"); if(!ta) return; const t=ta.value; let i=t.indexOf("___", ta.selectionEnd||0); if(i<0) i=t.indexOf("___"); if(i<0) return toast("Nenhum campo ___ em aberto");
  let j=i; while(t[j]==="_") j++; ta.focus(); ta.setSelectionRange(i,j);
  const before=t.slice(0,i).split("\n").length, lh=parseFloat(getComputedStyle(ta).lineHeight)||20; const y=ta.getBoundingClientRect().top+window.scrollY+before*lh-window.innerHeight/3; window.scrollTo({top:y, behavior:"smooth"}); }
function bindSoap(on){
  const p=SP(), ta=$("#sptx");
  const sync=()=>{ if(ta && ta.isConnected){ clearTimeout(ta._t); p.txt=ta.value; spSalva(); } };
  const re = fn => { sync(); fn(); spSalva(); spRender(); };
  if(ta){ ta.addEventListener("input",()=>{ clearTimeout(ta._t); ta._t=setTimeout(sync,300); const n=$("#spAbN"); if(n) n.textContent=spAbertos(ta.value); }); ta.addEventListener("blur",sync);
    const fit=()=>{ ta.style.height="auto"; const h=Math.max(420, ta.scrollHeight+6); ta.style.height=h+"px"; spTaH=h; }; fit(); ta.addEventListener("input",fit); }
  const carregar=id=>{ sync(); const m=spModelo(id);
    if(p.txt!==p.gen && p.txt.trim() && !confirmar(`Substituir o texto atual pelo modelo "${m?m.n:"exame normal em branco"}"? As edições feitas serão perdidas.`)) return;
    spCarrega(id); spSalva(); spRender(); const t=$("#sptx"); if(t && window.innerWidth<1000) t.scrollIntoView({block:"start"}); };
  on("[data-spmod]","click",e=>carregar(e.currentTarget.dataset.spmod||null));
  on("[data-spsugm]","click",e=>{ sync(); const id=e.currentTarget.dataset.spsugm, m=spModelo(id), a=spAn();
    if(p.txt!==p.gen && p.txt.trim() && p.mod && !confirmar(`Trocar para o modelo "${m.n}"? As edições feitas no texto serão perdidas (as respostas da anamnese ficam).`)) return;
    const keep={id:a.id,v:JSON.parse(JSON.stringify(a.v||{})),sx:a.sx,area:a.area};
    spCarrega(id); const b=spAn(); Object.assign(b,keep); spAnAplica(); spSalva(); spRender(); });
  { const pn=$("#spPac"); if(pn) pn.addEventListener("input",()=>{ S.rx.paciente=pn.value; clearTimeout(pn._t); pn._t=setTimeout(()=>save(),400); }); }
  { const bm=$("#spModo"); if(bm) bm.onclick=()=>{ try{ localStorage.setItem("rr_plantao",spPlantao()?"0":"1"); }catch(_){} spRender(); }; }
  on("[data-spc]","click",e=>re(()=>{ const [g,x]=e.currentTarget.dataset.spc.split("|"); let v=p.sel[g]||[];
    if(x===SP_NEGA) v = v.includes(x)?[]:[x]; else { v=v.filter(y=>y!==SP_NEGA); v = v.includes(x)? v.filter(y=>y!==x) : [...v,x]; }
    p.sel[g]=v; spAtualiza(); }));
  on("[data-spo]","click",e=>re(()=>{ const id=e.currentTarget.dataset.spo; p.ori = p.ori.includes(id)? p.ori.filter(y=>y!==id) : [...p.ori,id]; }));
  on("[data-sporx]","click",e=>re(()=>{ const id=e.currentTarget.dataset.sporx; p.ori=p.ori.filter(y=>y!==id); }));
  on("[data-spot]","click",e=>re(()=>{ p.oriTab=e.currentTarget.dataset.spot; p.q=""; }));
  on("[data-spcid]","click",e=>re(()=>{ const c=e.currentTarget.dataset.spcid; const r=CIDS.find(x=>x[0]===c); if(!r) return; const ln=`HD: ${r[1].toUpperCase()} (CID ${r[0]})`;
    const i=p.txt.indexOf("#P:"); const wasGen=p.txt===p.gen; p.txt = i>=0 ? p.txt.slice(0,i).replace(/\s*$/,"")+"\n"+ln+"\n\n"+p.txt.slice(i) : p.txt+"\n"+ln; if(wasGen) p.gen="\u0000"; p.cidq=""; }));
  document.querySelectorAll("[data-spcat]").forEach(d=>d.addEventListener("toggle",()=>{ if(p.mq) return; p.mcat=p.mcat||{}; p.mcat[d.dataset.spcat]=d.open; spSalva(); }));
  document.querySelectorAll("[data-spfold]").forEach(d=>d.addEventListener("toggle",()=>{ if(p.flt) return; p.fold[d.dataset.spfold]=!d.open; spSalva(); }));
  const campo=(sel,set)=>document.querySelectorAll(sel).forEach(el=>el.addEventListener("input",()=>{ clearTimeout(el._t); el._t=setTimeout(()=>{ sync(); set(el); spAtualiza(); spSalva();
    const key=[...el.attributes].find(a=>a.name.startsWith("data-")); spRender(); const n=key?document.querySelector(`[${key.name}="${CSS.escape(key.value)}"]`):null; if(n){ n.focus(); const L=n.value.length; try{n.setSelectionRange(L,L);}catch(_){} } },350); }));
  campo("[data-spsv]", el=>{ p.sv[el.dataset.spsv]=el.value; });
  campo("[data-spout]", el=>{ p.outro[el.dataset.spout]=el.value; });
  campo("[data-spdose]", el=>{ p.dose[el.dataset.spdose]=el.value; });
  const inp=(id,set)=>{ const el=$("#"+id); if(el) el.addEventListener("input",()=>{ clearTimeout(el._t); el._t=setTimeout(()=>{ sync(); set(el.value); spSalva(); keepFocus(id,spRender); },250); }); };
  inp("spflt",v=>p.flt=v); inp("spcidq",v=>p.cidq=v); inp("spq",v=>p.q=v); inp("spmq",v=>p.mq=v);
  // painel lateral
  on("[data-sprt]","click",e=>{ re(()=>{ p.rtab=e.currentTarget.dataset.sprt; }); if(p.rtab==="cas") spSyncPull(true); });
  on("[data-spda]","click",e=>re(()=>{ spDec().a=e.currentTarget.dataset.spda; }));
  on("[data-spar]","click",e=>{ if(e.currentTarget.dataset.spanq) { spAn().area=e.currentTarget.dataset.spar; return; } const y=window.scrollY, an=spAn(), n=e.currentTarget.dataset.spar; an.area=an.area===n?null:n; render(); window.scrollTo(0,y); });
  on("[data-spanq]","click",e=>re(()=>{ const a=spAn(), k=e.currentTarget.dataset.spanq; if(a.id===k) return; a.id=k; a.v={}; a.sGen=null; const r=spRot(); if(SP_ROT[k]){ r.id=k; r.A[k]={}; } p.rtab="rot"; }));
  on("[data-span]","click",e=>{ sync(); const a=spAn(), Q=SP_ANAM[a.id]; if(!Q) return; const [k,val]=e.currentTarget.dataset.span.split("|"); const it=Q.it.find(x=>x.k===k);
    const pt=spPartes(p.txt), cur=pt?pt.S.trim():"";
    if(a.sGen!=null ? cur!==a.sGen.trim() : (p.txt!==p.gen && cur && !/^(PACIENTE PROCURA|MÃE\/RESPONSÁVEL REFERE QUE A CRIANÇA)\s*$/.test(cur))){
      if(!confirmar("O #S foi editado à mão. Substituir pelo texto da anamnese por cliques?")) return; }
    if(it.t==="m"){ const arr=a.v[k]||[]; a.v[k]= arr.includes(val)? arr.filter(x=>x!==val) : [...arr,val]; } else a.v[k]= a.v[k]===val ? undefined : val;
    spAnAplica(); spSalva(); spRender(); });
  on("[data-spsx]","click",e=>re(()=>{ const a=spAn(), x=e.currentTarget.dataset.spsx; a.sx = a.sx===x ? null : x; const Q=SP_ANAM[a.id]; if(Q && Q.it.some(it=>it.sx && a.v[it.k]!=null)) spAnAplica(); }));
  { const el=$("#spanid"); if(el) el.addEventListener("input",()=>{ clearTimeout(el._t); el._t=setTimeout(()=>{ sync(); spDec().id=el.value; spSalva(); keepFocus("spanid",spRender); },400); }); }
  on("[data-spnbq]","click",e=>{ const n=$("#spanr-"+e.currentTarget.dataset.spnbq); if(n){ n.scrollIntoView({block:"center",behavior:"smooth"}); n.classList.add("flash"); setTimeout(()=>n.classList.remove("flash"),1600); } });
  document.querySelectorAll("[data-sprh]").forEach(d=>d.addEventListener("toggle",()=>{ p.racAb=p.racAb||{}; p.racAb[d.dataset.sprh]=d.open; spSalva(); }));
  { const e1=$("#spRacIns"); if(e1) e1.addEventListener("click",()=>{ sync(); spRacInsere(); }); const e2=$("#spRacSalva"); if(e2) e2.addEventListener("click",()=>{ sync(); spCasoSalva(); }); }
  on("[data-spcf]","click",e=>re(()=>{ p.cf=e.currentTarget.dataset.spcf; }));
  on("[data-spcdel]","click",e=>{ const id=+e.currentTarget.dataset.spcdel; if(!confirmar("Apagar este caso?")) return; re(()=>spCasoApaga(id)); });
  document.querySelectorAll("[data-spcdx]").forEach(el=>el.addEventListener("change",()=>re(()=>spCasoAltera(+el.dataset.spcdx,c=>{ c.dx=el.value; }))));
  document.querySelectorAll("[data-spcnota]").forEach(el=>el.addEventListener("input",()=>{ clearTimeout(el._t); el._t=setTimeout(()=>spCasoAltera(+el.dataset.spcnota,c=>{ c.nota=el.value; }),500); }));
  { const e1=$("#spCasosCopia"); if(e1) e1.addEventListener("click",()=>copiar(spCasosTexto())); const e2=$("#spCasosLimpa"); if(e2) e2.addEventListener("click",()=>{ if(confirmar("Apagar TODOS os casos"+(spSyncCfg().url?" — também do servidor":"")+"?")) re(()=>spCasos().forEach(c=>spCasoApaga(c.id))); }); }
  { const ok=$("#spSyncOk"); if(ok) ok.addEventListener("click",()=>{ const url=($("#spSyncUrl").value||"").trim(), tok=($("#spSyncTok").value||"").trim();
      if(url && !/^https:\/\//.test(url) && !/^http:\/\/(localhost|127\.0\.0\.1)/.test(url)) return toast("O endereço precisa começar com https://");
      spLSset("rr_sync",{url,tok}); spCasos().forEach(c=>spCasoAltera(c.id,()=>{})); spSyncPull(true).then(()=>spRender()); });
    const off=$("#spSyncOff"); if(off) off.addEventListener("click",()=>{ if(confirmar("Desconectar este computador do servidor? Os casos continuam salvos no servidor.")){ spLSset("rr_sync",{url:"",tok:""}); spSyncSt={st:"",msg:""}; spRender(); } }); }
  { const el=$("#spanLimpa"); if(el) el.addEventListener("click",()=>re(()=>{ const a=spAn(); a.v={}; spAnAplica(); const r=spRot(); if(r.id===a.id) r.A[a.id]={}; })); }
  document.querySelectorAll("[data-spanopen]").forEach(d=>d.addEventListener("toggle",()=>{ spAn().open=d.open; spSalva(); }));
  const rsel=$("#sprsel"); if(rsel) rsel.addEventListener("change",()=>re(()=>{ spRot().id=rsel.value; const R=SP_ROT[rsel.value]; if(R.calc.length) spDec().a=R.calc[0]; }));
  on("[data-sprq]","click",e=>re(()=>{ const r=spRot(), [k,v]=e.currentTarget.dataset.sprq.split("|"); const A=r.A[r.id]||(r.A[r.id]={}); A[k]= A[k]===v ? undefined : v; }));
  document.querySelectorAll("[data-sprsec]").forEach(d=>d.addEventListener("toggle",()=>{ spRot().open[d.dataset.sprsec]=d.open; spSalva(); }));
  { const e1=$("#sprCopy"); if(e1) e1.addEventListener("click",()=>copiar(spRotTexto())); const e2=$("#sprLimpa"); if(e2) e2.addEventListener("click",()=>re(()=>{ const r=spRot(); r.A[r.id]={}; })); }
  const dsel=$("#spdsel"); if(dsel) dsel.addEventListener("change",()=>re(()=>{ spDec().a=dsel.value; }));
  on("[data-spdf]","click",e=>re(()=>{ const d=spDec(), F=d.f[d.a]||(d.f[d.a]={}), k=e.currentTarget.dataset.spdf; F[k]=!F[k]; }));
  on("[data-spds]","click",e=>re(()=>{ const d=spDec(), F=d.f[d.a]||(d.f[d.a]={}), [k,v]=e.currentTarget.dataset.spds.split("|"); F[k]= F[k]===v ? undefined : v; }));
  const did=$("#spdid"); if(did) did.addEventListener("input",()=>{ clearTimeout(did._t); did._t=setTimeout(()=>{ sync(); spDec().id=did.value; spSalva(); keepFocus("spdid",spRender); },350); });
  const b=(id,fn)=>{ const el=$("#"+id); if(el) el.addEventListener("click",fn); };
  b("spDecCopy",()=>{ const t=spDecTexto(); if(t) copiar(t); });
  b("spDecIns",()=>{ sync(); spDecInsere(); });
  b("spDecLimpa",()=>re(()=>{ const d=spDec(); d.f[d.a]={}; }));
  b("spCopia",spCopiar); b("spFab",spFechar); b("spFechar",spFechar); b("spCopiaTop",spCopiar); b("spProx",spProximo);
  on("[data-spaj]","click",e=>re(()=>spAjToggle(e.currentTarget.dataset.spaj)));
  on("[data-spfav]","click",e=>re(()=>{ const id=e.currentTarget.dataset.spfav; let f=spLS("rr_fav",[]); f=f.includes(id)?f.filter(x=>x!==id):[...f,id]; spLSset("rr_fav",f); }));
  on("[data-sprxg]","click",e=>{ const v=e.currentTarget.dataset.sprxg; if(v==="abrir"){ sync(); go("receita"); return; } re(()=>{ if(v==="nao") p.rxFeito=p.mod+"|nao"; else spGerarRx(v); }); });
  on("[data-spatest]","click",e=>{ sync(); const c=e.currentTarget.dataset.spatest; const r=CIDS.find(x=>x[0]===c); S.dc=Object.assign(S.dc||{}, {tipo:"atestado", cid:c, cidNome:r?r[1]:"", cidAut:false}); try{ dcStore.set("rr2_dc",S.dc); }catch(_){} toast("CID "+c+" no atestado — confirme a autorização do paciente"); go("docs"); });
  const svq=$("#spsvq"); if(svq) svq.addEventListener("keydown",e=>{ if(e.key==="Enter"){ e.preventDefault(); sync(); spSVrapido(svq.value); spAtualiza(); spSalva(); spRender(); toast("Sinais vitais preenchidos"); } });
  b("spNegOk",()=>re(()=>{ p.negOk=true; }));
  b("spRevAbre",()=>re(()=>{ p.rev=!p.rev; })); b("spRevAbre2",()=>re(()=>{ p.rev=false; }));
  document.querySelectorAll("[data-sprev]").forEach(el=>el.addEventListener("change",()=>{ spRevSet(el.dataset.sprev, el.checked ? new Date().toLocaleDateString("pt-BR") : null); spRender(); }));
  b("spCopiaO",()=>{ const o=spOriTexto(false); if(!o) return toast("Nenhuma orientação adicionada"); copiar(o); });
  b("spLimpaO",()=>re(()=>{ p.ori=[]; }));
  b("spLimpaSel",()=>re(()=>{ const n=spNovo(); p.sel=n.sel; p.dose={}; p.outro={}; spAtualiza(); }));
  b("spCLM",()=>re(()=>{ p.clm=!p.clm; }));
  b("spCopiaCLM",()=>{ const t=$("#spclm"); copiar((t?t.value:spCLM()).trim()); });
  b("spNovo",()=>{ if(!confirmar("Começar um novo paciente? A evolução atual será apagada.")) return; S.sp=spNovo(); spCarrega(null,true); spSalva(); render(); window.scrollTo(0,0); });
  if(ta) ta.addEventListener("keydown",e=>{ if(e.key==="Tab" && !e.shiftKey && ta.value.includes("___")){ e.preventDefault(); spProximo(); } });
  const mqi=$("#spmq"); if(mqi) mqi.addEventListener("keydown",e=>{ if(e.key==="Enter"){ e.preventDefault(); clearTimeout(mqi._t); const r=spBusca(mqi.value); if(r.length){ p.mq=""; carregar(r[0].id); } else toast("Nenhum modelo encontrado"); } });
  if(!bindSoap._k){ bindSoap._k=true; document.addEventListener("keydown",e=>{ if(S.view!=="soap") return;
    if((e.ctrlKey||e.metaKey) && e.key==="Enter"){ e.preventDefault(); spFechar(); return; }
    { const tg=(e.target.tagName||"").toLowerCase(); if(tg!=="input"&&tg!=="textarea"&&tg!=="select"&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&["s","n"].includes((e.key||"").toLowerCase())){
      const a=spAn(), Q=a.id&&SP_ANAM[a.id]; if(Q){ const its=spOrdem(a.id,Q.it.filter(it=>!it.nt)).concat(Q.it.filter(it=>it.nt)).filter(it=>it.t==="y"&&spAnVis(it,a.sx)&&a.v[it.k]==null);
        if(its.length){ e.preventDefault(); const b=document.querySelector(`[data-span="${its[0].k}|${e.key.toLowerCase()}"]`); if(b){ b.click(); setTimeout(()=>{ const nx=document.getElementById("spanr-"+(its[1]||its[0]).k); if(nx) nx.scrollIntoView({block:"center",behavior:"smooth"}); },60); } return; } } } }
    const tg=(e.target.tagName||"").toLowerCase(); if(e.key==="/" && tg!=="input" && tg!=="textarea"){ e.preventDefault(); const m=$("#spmq"); if(m){ m.focus(); m.select(); } } }); }
}
function confirmar(t){ try{ return window.confirm(t); }catch(_){ return true; } }
// troca adulto ⇄ pediatria: se o texto não foi editado, recarrega em branco no novo modo
function spTrocaModelo(){ const p=S.sp; if(!p) return; const m=spModelo(p.mod);
  if(p.txt===p.gen || !p.txt.trim()){ if(m && !!m.ped!==spPed()) p.mod=null; p.txt=p.gen=spMonta(p.mod); }
  p.oriTab=spPed()?"ped":"adulto"; spSalva(); }

// ===== MODELOS PRONTOS DE EVOLUÇÃO (SOAP) =====
// Cada modelo traz #S típico com negativas, #O completo, #A com CID/DD e #P conforme diretriz. Tudo editável no campo de texto.
// Tokens de dose por peso (pediatria): {mg:mgkg:max} {ml:mgkg:max:mg/mL} {gt:mgkg:max:mg/gota} {v:mL/kg:max} {gk:g/kg:max}
const SPX_AD = [["GERAL","BEG, LOTE, corado, hidratado, acianótico, anictérico, afebril ao toque."],
 ["NEURO","Glasgow 15, PIFR, força muscular preservada nos 4 membros, sem sinais meníngeos ou déficits focais."],
 ["ACV","BRNF em 2T, sem sopros. Pulsos periféricos palpáveis e simétricos, TEC < 3 s."],
 ["AR","MV presente bilateralmente, sem ruídos adventícios, sem esforço respiratório."],
 ["ABDOME","Plano, flácido, RHA presentes, indolor à palpação, sem massas ou visceromegalias, descompressão brusca negativa."],
 ["OROSCOPIA","Orofaringe sem hiperemia ou exsudato, amígdalas normotróficas."],
 ["OTOSCOPIA","Condutos auditivos livres, membranas timpânicas íntegras e translúcidas bilateralmente."],
 ["CADEIAS CERVICAIS","Sem linfonodomegalias palpáveis."],
 ["PELE","Íntegra, sem lesões ou exantemas."],
 ["MMII","Sem edema, panturrilhas livres, pulsos pediosos palpáveis."]];
const SPX_PED = [["GERAL","BEG, ativo e reativo, corado, hidratado, acianótico, anictérico, afebril ao toque."],
 ["HIDRATAÇÃO","Mucosas úmidas, lágrimas presentes, olhos não encovados, TEC < 2 s."],
 ["NEURO","Ativo, reativo, sem sinais meníngeos (Kernig e Brudzinski negativos), sem déficits focais. Fontanela anterior normotensa (se lactente)."],
 ["ACV","BRNF em 2T, sem sopros, pulsos cheios, TEC < 2 s."],
 ["AR","MV presente bilateralmente, sem ruídos adventícios, sem tiragens ou batimento de asa nasal."],
 ["ABDOME","Plano, flácido, RHA presentes, indolor, sem visceromegalias."],
 ["OROSCOPIA","Orofaringe sem hiperemia ou exsudato, amígdalas normotróficas."],
 ["OTOSCOPIA","Membranas timpânicas íntegras, translúcidas, sem abaulamento bilateralmente."],
 ["LINFONODOS","Sem linfonodomegalias."],
 ["PELE","Sem exantemas, petéquias ou lesões."]];
const SP_MCAT = ["Cardiovascular","Respiratório / ORL","Gastrointestinal","Urinário","Neurológico","Musculoesquelético","Pele / infecção / alergia","Trauma","Gestante","Saúde mental / tóxico","Pediatria — geral","Pediatria — respiratório","Pediatria — outros"];
const ANTIT_PED = ["Dipirona 500 mg/mL: {gt:15:1000:25} VO até de 6/6 h se febre ou dor.","Paracetamol 200 mg/mL: {gt:13.3:466:13.3} VO até de 6/6 h se febre ou dor (alternativa).","Ibuprofeno 50 mg/mL (≥ 6 meses): {gt:10:200:5} VO de 8/8 h se dor ou febre persistente."];
const SP_MODELOS = [
// ---------------- CARDIOVASCULAR ----------------
{id:"sca", n:"Dor torácica típica (SCA)", c:"Cardiovascular", dec:"dt", ori:[],
 S:"Paciente refere dor torácica retroesternal em aperto há ___ horas, de forte intensidade (___/10), com irradiação para membro superior esquerdo e mandíbula, iniciada ao esforço e sem melhora com repouso, associada a sudorese fria e náuseas. Nega dor ventilatório-dependente, reprodução à palpação, febre, tosse, síncope ou trauma. Nega episódios semelhantes prévios / refere episódios semelhantes ___.",
 O:{GERAL:"REG, LOTE, sudoreico, corado, hidratado, acianótico, afebril.", PELE:"Sudoreica, sem lesões."},
 A:["HD 1: Dor torácica de provável origem isquêmica — síndrome coronariana aguda (CID I24.9)","DD: IAM sem supra de ST, angina instável, dissecção de aorta, TEP, pericardite, espasmo esofágico/DRGE."],
 P:["ECG em até 10 minutos e seriado (repetir se recorrência da dor).","Monitorização cardíaca, acesso venoso periférico, oxigênio apenas se SpO2 < 90%.","AAS 300 mg VO mastigado (se sem alergia ou sangramento ativo).","Isossorbida 5 mg SL se dor persistente e PAS > 90 mmHg (sem uso de inibidor de PDE5 em 24–48 h; evitar se suspeita de IAM de VD).","Troponina na admissão e repetir conforme protocolo; hemograma, eletrólitos, ureia, creatinina, glicemia, coagulograma; RX de tórax.","Estratificação pelo HEART score (painel ao lado).","Supra de ST ou BRE novo: acionar protocolo de IAM com supra e regulação imediata.","Troponina positiva ou alteração isquêmica: enoxaparina 1 mg/kg SC 12/12 h e regulação para estratificação invasiva.","Reavaliação clínica e eletrocardiográfica seriada."]},
{id:"dtat", n:"Dor torácica atípica / osteomuscular", c:"Cardiovascular", dec:"dt", ori:[],
 S:"Paciente refere dor torácica em pontada em hemitórax ___ há ___ dias, de intensidade ___/10, que piora à movimentação do tronco, à palpação e à inspiração profunda, sem irradiação. Refere ___ (esforço físico/trauma leve) prévio. Nega relação com esforço, sudorese, náuseas, dispneia, síncope, febre ou tosse.",
 O:{"PAREDE TORÁCICA":"Dor reproduzida à palpação de ___ (junções condrocostais), sem abaulamentos, crepitações ou lesões de pele."},
 A:["HD 1: Dor torácica de padrão osteomuscular (CID R07.4)","DD: síndrome coronariana aguda (baixa probabilidade, HEART ___), TEP, pneumotórax, herpes-zóster pré-eruptivo, DRGE."],
 P:["ECG sem alterações isquêmicas; HEART score ___ (painel ao lado).","Dipirona 1 g EV/VO.","Ibuprofeno 600 mg VO de 8/8 h por 5 dias, após as refeições (se sem contraindicação).","Compressa morna local e evitar esforço por 7 dias.","Alta com orientação de retorno se dor em aperto, irradiação, dispneia, sudorese ou síncope."]},
{id:"urgha", n:"Urgência hipertensiva / HAS descompensada", c:"Cardiovascular", dec:null, ori:[],
 S:"Paciente com HAS em uso de ___ procura atendimento por PA elevada aferida em ___ (___ mmHg). Refere cefaleia leve / assintomático. Refere uso irregular da medicação / uso regular. Nega dor torácica, dispneia, déficit motor ou de fala, alteração visual, confusão mental, epistaxe importante ou oligúria.",
 O:{},
 A:["HD 1: Hipertensão arterial descompensada sem lesão aguda de órgão-alvo — urgência hipertensiva (CID I10)","DD: emergência hipertensiva (excluída clinicamente), pseudocrise hipertensiva (dor, ansiedade), má adesão terapêutica."],
 P:["Repouso por 30 minutos em ambiente calmo e reaferir a PA; tratar dor ou ansiedade se presentes.","Não reduzir a PA de forma abrupta: meta de redução gradual em 24–48 h.","PA persistentemente ≥ 180/110 mmHg após repouso: captopril 25 mg VO e reavaliar em 1 hora (não usar nifedipino sublingual).","ECG, creatinina e EAS se suspeita de lesão de órgão-alvo.","Reiniciar ou ajustar anti-hipertensivo de uso contínuo: ___.","Retorno à UBS em até 7 dias para seguimento.","Retornar se dor torácica, falta de ar, fraqueza ou dormência, alteração da fala ou visão, confusão."]},
{id:"emerha", n:"Emergência hipertensiva", c:"Cardiovascular", dec:null, ori:[],
 S:"Paciente com PA elevada (___ mmHg) associada a ___ (dor torácica / dispneia / déficit neurológico / confusão / alteração visual) iniciada há ___ horas. HAS em uso de ___.",
 O:{},
 A:["HD 1: Emergência hipertensiva com lesão aguda de órgão-alvo: ___ (CID I10)","DD: AVC, síndrome coronariana aguda, edema agudo de pulmão, dissecção de aorta, encefalopatia hipertensiva, pré-eclâmpsia grave."],
 P:["Sala de emergência: monitorização, acesso venoso, ECG, HGT.","Exames: troponina, creatinina, eletrólitos, hemograma, EAS; RX de tórax; TC de crânio se sintoma neurológico.","Redução controlada da PA com droga EV conforme a lesão: reduzir a PAM em até 25% na 1ª hora (exceto AVC isquêmico e dissecção, que têm metas próprias).","Edema agudo de pulmão: nitrato, furosemida 40–80 mg EV e VNI. Dissecção: betabloqueador EV com FC < 60 e PAS 100–120 mmHg.","Regulação para leito de UTI."]},
{id:"fa", n:"Fibrilação atrial aguda / palpitação", c:"Cardiovascular", dec:null, ori:[],
 S:"Paciente refere palpitações taquicárdicas e irregulares iniciadas há ___ horas, associadas a ___ (cansaço / tontura). Nega dor torácica, síncope, dispneia em repouso. Refere / nega episódios prévios e uso de anticoagulante.",
 O:{ACV:"Ritmo cardíaco irregular, taquicárdico, sem sopros. Pulsos periféricos palpáveis, TEC < 3 s."},
 A:["HD 1: Fibrilação atrial de início ___ (< 48 h / > 48 h / desconhecido) (CID I48)","DD: flutter atrial, taquicardia atrial multifocal, TSV, hipertireoidismo, distúrbio eletrolítico."],
 P:["ECG de 12 derivações e monitorização.","Instabilidade (hipotensão, dor torácica, EAP, rebaixamento): cardioversão elétrica sincronizada.","Estável: controle de FC com metoprolol 5 mg EV lento (até 3 doses) ou diltiazem, se sem IC descompensada; ou cardioversão química (amiodarona 150 mg EV em 10 min) se início < 48 h.","Início > 48 h ou desconhecido: apenas controle de FC + anticoagulação (sem cardioversão sem ECO transesofágico).","CHA2DS2-VASc ___ e HAS-BLED ___ para decisão de anticoagulação.","TSH, eletrólitos (K, Mg), hemograma, função renal.","Encaminhar à cardiologia."]},
{id:"ic", n:"Insuficiência cardíaca descompensada", c:"Cardiovascular", dec:"disp", ori:[],
 S:"Paciente com IC prévia refere piora da dispneia há ___ dias, agora aos ___ esforços, com ortopneia, dispneia paroxística noturna e edema de membros inferiores progressivo. Refere ___ (má adesão / excesso de sal / infecção). Nega dor torácica, febre ou palpitações.",
 O:{AR:"MV presente com estertores crepitantes em bases bilateralmente, taquipneico.", ACV:"BRNF em 2T, ___ B3. Turgência jugular a 45°. Refluxo hepatojugular presente.", MMII:"Edema ___/4+ bilateral até ___, depressível, panturrilhas livres."},
 A:["HD 1: Insuficiência cardíaca descompensada — perfil ___ (quente-úmido) (CID I50.0)","DD: síndrome coronariana aguda, TEP, pneumonia, DPOC exacerbado, arritmia."],
 P:["Cabeceira elevada, oxigênio se SpO2 < 90%; VNI se edema agudo de pulmão ou desconforto importante.","Furosemida 40–80 mg EV (ou 1 a 2,5 vezes a dose oral habitual) e reavaliar diurese.","Nitrato se PAS > 110 mmHg e congestão pulmonar.","ECG, troponina, BNP/NT-proBNP se disponível, hemograma, eletrólitos, ureia, creatinina; RX de tórax.","Investigar fator precipitante (infecção, arritmia, isquemia, má adesão, sal, AINE).","Internação se hipoxemia, refratariedade, piora de função renal ou causa precipitante grave."]},
{id:"sincope", n:"Síncope", c:"Cardiovascular", dec:null, ori:[],
 S:"Paciente refere perda transitória da consciência há ___ horas, com duração de ___ segundos e recuperação completa e espontânea, precedida de ___ (calor, náuseas, visão turva) após ___ (ficar em pé por tempo prolongado). Nega liberação esfincteriana, mordedura de língua, confusão pós-evento, palpitações, dor torácica, síncope ao esforço ou em decúbito, ou história familiar de morte súbita.",
 O:{},
 A:["HD 1: Síncope de provável origem reflexa (vasovagal) (CID R55)","DD: hipotensão ortostática, síncope cardíaca (arritmia, cardiopatia estrutural), crise convulsiva, hipoglicemia."],
 P:["ECG (QT, bloqueios, pré-excitação, padrão de Brugada), HGT, PA em decúbito e ortostatismo.","Hemograma, eletrólitos, β-hCG em mulher em idade fértil.","Escore de San Francisco: ___ (alto risco se ICC, Ht < 30%, ECG alterado, dispneia, PAS < 90).","Síncope reflexa típica com ECG normal: alta com orientações (hidratação, evitar gatilhos, manobras de contrapressão).","Sinais de alto risco: monitorização e internação."]},
{id:"tvp", n:"TVP de membro inferior", c:"Cardiovascular", dec:"tvp", ori:[],
 S:"Paciente refere dor e edema em membro inferior ___ há ___ dias, de início progressivo. Refere ___ (imobilização / cirurgia recente / viagem longa / uso de anticoncepcional). Nega trauma, dispneia, dor torácica ou hemoptise.",
 O:{MMII:"Membro inferior ___ com edema ___/4+ até ___, empastamento de panturrilha, aumento de ___ cm de circunferência em relação ao contralateral, dor à palpação do trajeto venoso profundo, sem sinais flogísticos de pele. Pulsos pediosos palpáveis."},
 A:["HD 1: Trombose venosa profunda de membro inferior ___ (CID I80.2)","DD: celulite, cisto de Baker roto, ruptura muscular, insuficiência venosa crônica, linfedema."],
 P:["Escore de Wells para TVP: ___ (painel ao lado).","Wells < 2: D-dímero; negativo exclui. Wells ≥ 2 ou D-dímero positivo: USG Doppler venoso.","Anticoagulação se confirmada (ou empírica se alta probabilidade e USG não imediato): rivaroxabana 15 mg VO 12/12 h por 21 dias, depois 20 mg 1x/dia, com comida, ou enoxaparina 1 mg/kg SC 12/12 h.","Hemograma, coagulograma, creatinina antes de anticoagular.","Alta com anticoagulante oral se estável e sem sinais de TEP; retorno se dispneia, dor torácica ou sangramento."]},
{id:"tep", n:"TEP (suspeita)", c:"Cardiovascular", dec:"disp", ori:[],
 S:"Paciente refere dispneia súbita há ___ horas, associada a dor torácica ventilatório-dependente e ___ (tosse / hemoptise). Refere ___ (imobilização / cirurgia recente / TVP prévia / uso de estrogênio). Nega febre.",
 O:{GERAL:"REG, LOTE, taquipneico, corado, acianótico, afebril.", ACV:"Taquicárdico, BRNF em 2T, sem sopros.", MMII:"___ (edema assimétrico / sem edema), panturrilhas ___."},
 A:["HD 1: Tromboembolismo pulmonar (suspeita) (CID I26.9)","DD: pneumonia, pneumotórax, síndrome coronariana aguda, IC descompensada, crise de ansiedade."],
 P:["Oxigênio se SpO2 < 90%, monitorização, acesso venoso.","Wells ___ / PERC ___ (painel ao lado): baixa probabilidade → D-dímero; alta → angioTC de tórax.","Alta probabilidade e sem contraindicação: anticoagulação enquanto aguarda (enoxaparina 1 mg/kg SC 12/12 h).","ECG, troponina, BNP, gasometria, hemograma, coagulograma, creatinina; ecocardiograma (disfunção de VD).","PAS < 90 mantida: trombólise se sem contraindicação (alteplase 100 mg EV em 2 h; < 65 kg: 1,5 mg/kg).","Internação."]},
// ---------------- RESPIRATÓRIO / ORL ----------------
{id:"ivas", n:"IVAS / resfriado comum", c:"Respiratório / ORL", dec:null, ori:["c_ivas"],
 S:"Paciente refere coriza, obstrução nasal, espirros e tosse seca há ___ dias, associados a odinofagia leve e febre baixa não aferida. Nega dispneia, dor torácica, febre alta persistente, otalgia ou dor facial intensa.",
 O:{OROSCOPIA:"Orofaringe levemente hiperemiada, sem exsudato, amígdalas normotróficas.", "RINOSCOPIA":"Mucosa nasal edemaciada com secreção hialina."},
 A:["HD 1: Infecção de vias aéreas superiores — resfriado comum (CID J00)","DD: síndrome gripal, rinossinusite, rinite alérgica, faringite estreptocócica."],
 P:["Dipirona 1 g VO de 6/6 h se dor ou febre.","Lavagem nasal com soro fisiológico 0,9% várias vezes ao dia.","Hidratação oral abundante e repouso.","Sem indicação de antibiótico.","Atestado de ___ dias.","Retornar se falta de ar, febre por mais de 3 dias, dor facial ou de ouvido intensa."]},
{id:"gripe", n:"Síndrome gripal / influenza", c:"Respiratório / ORL", dec:null, ori:["c_gripe"],
 S:"Paciente refere febre de início súbito (até ___ °C) há ___ dias, associada a tosse, odinofagia, cefaleia e mialgia generalizada. Refere / nega fator de risco para complicação. Nega dispneia, dor torácica, cianose ou confusão.",
 O:{OROSCOPIA:"Orofaringe hiperemiada, sem exsudato."},
 A:["HD 1: Síndrome gripal — influenza provável (CID J11.1)","DD: COVID-19, resfriado comum, dengue, pneumonia."],
 P:["Dipirona 1 g VO de 6/6 h se febre ou dor; hidratação e repouso.","Oseltamivir 75 mg VO de 12/12 h por 5 dias se fator de risco para complicação (≥ 60 anos, gestante/puérpera, comorbidade, imunossupressão, obesidade grave), idealmente nas primeiras 48 h.","Teste rápido para COVID-19/influenza se disponível.","Sinais de SRAG (dispneia, SpO2 < 95%, desconforto): internação e notificação.","Atestado de ___ dias; retornar se falta de ar ou piora."]},
{id:"sinus", n:"Rinossinusite aguda", c:"Respiratório / ORL", dec:null, ori:["c_sinus"],
 S:"Paciente refere obstrução nasal e rinorreia purulenta há ___ dias, com dor/pressão facial em região ___ que piora ao inclinar a cabeça, hiposmia e febre ___. Refere ___ (sem melhora após 10 dias / piora após melhora inicial). Nega edema periorbitário, alteração visual, cefaleia intensa ou rigidez de nuca.",
 O:{"RINOSCOPIA":"Mucosa nasal edemaciada e hiperemiada, com secreção purulenta em meato médio.", "FACE":"Dor à palpação de seios ___, sem edema ou eritema periorbitário."},
 A:["HD 1: Rinossinusite aguda ___ (viral / bacteriana provável) (CID J01.9)","DD: resfriado comum, rinite alérgica, cefaleia primária, abscesso dentário."],
 P:["Lavagem nasal com soro fisiológico em alto volume 2–3 vezes ao dia.","Budesonida spray nasal 2 jatos em cada narina 1x/dia por 14 dias.","Dipirona 1 g VO de 6/6 h se dor.","Critérios de bacteriana (> 10 dias, febre ≥ 39 °C com secreção purulenta por 3–4 dias, ou dupla piora): amoxicilina 875 mg VO de 12/12 h por 5–7 dias; amoxicilina-clavulanato 875/125 mg 12/12 h se uso recente de ATB ou comorbidade. Alergia a penicilina: doxiciclina 100 mg 12/12 h.","Retornar se edema ao redor dos olhos, alteração visual, cefaleia intensa ou febre persistente."]},
{id:"faring", n:"Faringoamigdalite aguda", c:"Respiratório / ORL", dec:null, ori:["c_faring"],
 S:"Paciente refere odinofagia intensa há ___ dias, associada a febre de ___ °C e adinamia. Nega tosse, coriza, rouquidão, trismo, voz abafada ou sialorreia.",
 O:{OROSCOPIA:"Orofaringe hiperemiada, amígdalas hipertróficas com exsudato purulento bilateral, sem abaulamento periamigdaliano, úvula centrada.", "CADEIAS CERVICAIS":"Linfonodos cervicais anteriores aumentados e dolorosos à palpação."},
 A:["HD 1: Faringoamigdalite aguda bacteriana provável — escore de Centor/McIsaac ___ (CID J03.9)","DD: faringite viral, mononucleose infecciosa, abscesso periamigdaliano, herpangina."],
 P:["Penicilina G benzatina 1.200.000 UI IM dose única ou amoxicilina 500 mg VO de 8/8 h por 10 dias.","Alergia a penicilina: azitromicina 500 mg VO 1x/dia por 5 dias (ou 500 mg no 1º dia e 250 mg do 2º ao 5º dia).","Dipirona 1 g VO de 6/6 h ou ibuprofeno 600 mg 8/8 h se dor; alimentos frios e pastosos.","McIsaac ≤ 1: tratar como viral, sem antibiótico.","Retornar se dificuldade para abrir a boca ou engolir saliva, voz abafada, falta de ar ou febre persistente após 48 h de antibiótico."]},
{id:"otext", n:"Otite externa", c:"Respiratório / ORL", dec:null, ori:["c_otite"],
 S:"Paciente refere otalgia ___ há ___ dias, que piora ao mastigar e à manipulação do pavilhão, com prurido e sensação de ouvido tampado. Refere ___ (banho de piscina/mar / uso de hastes). Nega febre, perda auditiva súbita, otorreia sanguinolenta ou vertigem.",
 O:{OTOSCOPIA:"Conduto auditivo ___ edemaciado e hiperemiado, com secreção ___, dor à tração do pavilhão e à pressão do trago; membrana timpânica ___ (íntegra / não visualizada pelo edema). Contralateral sem alterações."},
 A:["HD 1: Otite externa aguda ___ (CID H60.9)","DD: otite média com perfuração, furúnculo de conduto, otomicose, otite externa maligna (diabético/imunossuprimido)."],
 P:["Ciprofloxacino + hidrocortisona solução otológica: 3 gotas no ouvido ___ de 12/12 h por 7 dias.","Dipirona 1 g VO de 6/6 h ou ibuprofeno 600 mg 8/8 h se dor.","Manter o ouvido seco (algodão com vaselina no banho), não usar hastes.","Retornar se febre, piora da dor, edema atrás da orelha ou ausência de melhora em 72 h (diabéticos: limiar baixo)."]},
{id:"omaad", n:"Otite média aguda (adulto)", c:"Respiratório / ORL", dec:null, ori:["c_otite"],
 S:"Paciente refere otalgia ___ há ___ dias, associada a hipoacusia, plenitude auricular e febre de ___ °C, após quadro de resfriado. Nega otorreia, vertigem ou edema retroauricular.",
 O:{OTOSCOPIA:"Membrana timpânica ___ hiperemiada e abaulada, sem perfuração; conduto livre. Contralateral sem alterações.", "RETROAURICULAR":"Sem edema, eritema ou dor à palpação da mastoide."},
 A:["HD 1: Otite média aguda ___ (CID H66.9)","DD: otite externa, otite média serosa, disfunção tubária, mastoidite."],
 P:["Amoxicilina 500 mg VO de 8/8 h por 7 dias (alergia: azitromicina 500 mg 1x/dia por 3 dias).","Dipirona 1 g VO de 6/6 h ou ibuprofeno 600 mg 8/8 h se dor.","Retornar se edema/dor atrás da orelha, cefaleia intensa, vertigem ou sem melhora em 72 h."]},
{id:"pac", n:"Pneumonia adquirida na comunidade", c:"Respiratório / ORL", dec:"disp", ori:["c_pacamb"],
 S:"Paciente refere tosse produtiva com expectoração amarelada há ___ dias, febre de até ___ °C, dor torácica ventilatório-dependente em hemitórax ___ e dispneia aos esforços. Nega hemoptise, dor torácica em aperto ou edema de MMII.",
 O:{GERAL:"REG, LOTE, corado, hidratado, acianótico, febril.", AR:"MV diminuído em base ___, com estertores crepitantes localizados; frêmito toracovocal aumentado em ___. Sem esforço respiratório."},
 A:["HD 1: Pneumonia adquirida na comunidade — CURB-65 ___ (CID J18.9)","DD: bronquite aguda, TEP, IC descompensada, tuberculose pulmonar, neoplasia."],
 P:["RX de tórax PA e perfil; hemograma, ureia, creatinina, eletrólitos, PCR.","CURB-65 (painel ao lado): 0–1 tratamento ambulatorial; 2 internação curta; ≥ 3 internação (≥ 4 avaliar UTI). SpO2 < 92%: internar.","Ambulatorial sem comorbidade: amoxicilina 500 mg a 1 g VO de 8/8 h por 7 dias (ou azitromicina 500 mg 1x/dia por 3–5 dias).","Com comorbidade ou ATB recente: amoxicilina-clavulanato 875/125 mg 12/12 h + azitromicina 500 mg 1x/dia, ou levofloxacino 750 mg 1x/dia, por 7 dias.","Dipirona 1 g VO de 6/6 h se febre ou dor; hidratação.","Reavaliação em 48–72 h; retornar se falta de ar, confusão ou febre persistente."]},
{id:"dpoc", n:"DPOC exacerbado", c:"Respiratório / ORL", dec:"disp", ori:[],
 S:"Paciente com DPOC (tabagista / ex-tabagista ___ maços-ano) refere piora da dispneia há ___ dias, com aumento do volume e da purulência da expectoração. Em uso de ___. Nega dor torácica, febre alta ou edema assimétrico de MMII.",
 O:{GERAL:"REG, LOTE, dispneico, corado, acianótico, afebril.", AR:"MV globalmente diminuído, com sibilos expiratórios difusos e expiração prolongada; uso de musculatura acessória ___."},
 A:["HD 1: Doença pulmonar obstrutiva crônica com exacerbação aguda (CID J44.1)","DD: pneumonia, IC descompensada, TEP, pneumotórax, síndrome coronariana aguda."],
 P:["Oxigênio com alvo de SpO2 88–92%.","Inalação com fenoterol 10 gotas + ipratrópio 40 gotas em 5 mL de SF 0,9%, até 3 vezes na 1ª hora.","Prednisona 40 mg VO 1x/dia por 5 dias.","Antibiótico se aumento da purulência (amoxicilina-clavulanato 875/125 mg 12/12 h ou azitromicina 500 mg 1x/dia por 5 dias).","Gasometria arterial se SpO2 < 88% ou sonolência; VNI se pH < 7,35 com PaCO2 > 45 mmHg.","RX de tórax, hemograma, eletrólitos, ECG.","Internação se sem resposta, hipoxemia persistente, acidose ou comorbidade grave."]},
{id:"asma", n:"Crise asmática (adulto)", c:"Respiratório / ORL", dec:"disp", ori:["c_asmaalta"],
 S:"Paciente asmático refere dispneia, chiado e tosse seca há ___ horas, após ___ (IVAS / exposição a alérgeno / frio). Usou salbutamol ___ vezes sem melhora completa. Fala frases completas. Nega dor torácica, febre ou internações prévias em UTI / refere ___.",
 O:{AR:"MV presente com sibilos expiratórios difusos e expiração prolongada, sem tiragens. PFE ___ L/min."},
 A:["HD 1: Asma com exacerbação aguda — gravidade ___ (leve / moderada / grave) (CID J45.9)","DD: DPOC, IC, anafilaxia, corpo estranho, disfunção de cordas vocais, pneumotórax."],
 P:["Salbutamol spray 100 mcg: 4–6 jatos com espaçador a cada 20 minutos na 1ª hora; grave 6–10 (ou inalação com fenoterol + ipratrópio).","Ipratrópio associado nas crises moderadas e graves.","Prednisona 40–50 mg VO (ou hidrocortisona EV se não tolerar VO).","Oxigênio com alvo de SpO2 93–95%.","Grave/refratária: sulfato de magnésio 2 g EV em 20 minutos.","Alta: prednisona 40 mg/dia por 5 dias, iniciar/ajustar corticoide inalatório (budesonida/formoterol) e técnica inalatória.","Internar se SpO2 < 92% ou PFE < 50% após tratamento."]},
{id:"bronqa", n:"Bronquite aguda", c:"Respiratório / ORL", dec:null, ori:[],
 S:"Paciente refere tosse com expectoração clara há ___ dias, iniciada após resfriado, sem febre persistente. Nega dispneia, dor torácica, hemoptise ou perda de peso.",
 O:{AR:"MV presente bilateralmente, com roncos esparsos que mobilizam com a tosse, sem crepitações focais, sem esforço respiratório."},
 A:["HD 1: Bronquite aguda (CID J20.9)","DD: pneumonia, asma, coqueluche, DRGE, gotejamento pós-nasal."],
 P:["Sem indicação de antibiótico.","Hidratação, mel (adultos) e lavagem nasal; dipirona 1 g VO de 6/6 h se dor ou febre.","A tosse pode durar até 3 semanas.","RX de tórax se febre persistente, dispneia ou sinais de pneumonia; retornar se piora."]},
// ---------------- GASTROINTESTINAL ----------------
{id:"abd", n:"Dor abdominal a esclarecer", c:"Gastrointestinal", dec:"abd", ori:[],
 S:"Paciente refere dor abdominal em ___ há ___ horas, de intensidade ___/10, do tipo ___, sem irradiação, associada a ___. Última evacuação ___, eliminando flatos. Nega febre, vômitos, sangramento, sintomas urinários, atraso menstrual ou trauma.",
 O:{ABDOME:"Plano, flácido, RHA presentes, doloroso à palpação profunda em ___, sem defesa, descompressão brusca negativa, sem massas ou visceromegalias. Giordano negativo bilateralmente."},
 A:["HD 1: Dor abdominal a esclarecer (CID R10.4)","DD: gastrite/dispepsia, cólica biliar, apendicite, ITU, cólica renal, causas ginecológicas, IAM de parede inferior (se epigástrica)."],
 P:["Analgesia: dipirona 1 g EV + escopolamina 20 mg EV.","Hemograma, PCR, amilase/lipase, TGO/TGP, bilirrubinas, ureia, creatinina, eletrólitos, EAS; β-hCG em mulher em idade fértil.","ECG se dor epigástrica e ≥ 50 anos ou fatores de risco.","Imagem conforme a localização (USG ou TC de abdome).","Reavaliação após analgesia; painel ao lado para escores."]},
{id:"apend", n:"Apendicite aguda", c:"Gastrointestinal", dec:"abd", ori:[],
 S:"Paciente refere dor abdominal iniciada em região periumbilical há ___ horas, migrando para fossa ilíaca direita, contínua e progressiva, associada a anorexia, náuseas e ___ episódios de vômito. Refere febre baixa. Nega diarreia, sintomas urinários, atraso menstrual ou corrimento.",
 O:{ABDOME:"Plano, RHA diminuídos, doloroso à palpação em FID (ponto de McBurney), descompressão brusca positiva em FID (Blumberg), Rovsing ___, sinal do psoas ___. Sem massas palpáveis."},
 A:["HD 1: Apendicite aguda — Alvarado ___ (CID K35.8)","DD: linfadenite mesentérica, gravidez ectópica, cisto ovariano roto/torção, DIP, ITU/cólica renal à direita, diverticulite de Meckel."],
 P:["Jejum, acesso venoso, hidratação com SF 0,9%.","Dipirona 1 g EV; morfina se dor intensa (analgesia não mascara o diagnóstico).","Hemograma, PCR, EAS, β-hCG, coagulograma, eletrólitos.","USG de abdome (TC se inconclusivo em adulto).","Avaliação da cirurgia geral; antibiótico pré-operatório (cefazolina ou ceftriaxona + metronidazol) conforme cirurgia."]},
{id:"colec", n:"Colecistite aguda", c:"Gastrointestinal", dec:"abd", ori:[],
 S:"Paciente refere dor em hipocôndrio direito há ___ horas, contínua, irradiada para dorso/escápula direita, iniciada após refeição gordurosa, associada a náuseas, vômitos e febre. Refere episódios prévios de dor semelhante de menor duração. Nega icterícia, colúria ou acolia.",
 O:{GERAL:"REG, LOTE, corado, hidratado, anictérico, febril.", ABDOME:"Plano, RHA presentes, doloroso à palpação em hipocôndrio direito, sinal de Murphy positivo, sem massas palpáveis, descompressão brusca negativa."},
 A:["HD 1: Colecistite aguda calculosa — Tóquio grau ___ (CID K81.0)","DD: cólica biliar, coledocolitíase/colangite, pancreatite aguda, úlcera péptica perfurada, hepatite, pielonefrite à direita, IAM inferior."],
 P:["Jejum, acesso venoso, hidratação.","Dipirona 1 g EV + escopolamina 20 mg EV; cetoprofeno 100 mg EV se sem contraindicação.","Hemograma, PCR, TGO/TGP, FA, GGT, bilirrubinas, lipase, creatinina, coagulograma.","USG de abdome superior.","Ceftriaxona 2 g EV 1x/dia + metronidazol 500 mg EV 8/8 h.","Avaliação da cirurgia geral (colecistectomia precoce) e internação."]},
{id:"colbil", n:"Cólica biliar / colelitíase", c:"Gastrointestinal", dec:"abd", ori:[],
 S:"Paciente refere dor em hipocôndrio direito/epigástrio há ___ horas, em cólica, iniciada após refeição gordurosa, com náuseas. Refere colelitíase conhecida / episódios semelhantes. Nega febre, icterícia, colúria ou acolia.",
 O:{ABDOME:"Plano, flácido, RHA presentes, discretamente doloroso à palpação em hipocôndrio direito, Murphy negativo, sem defesa ou massas."},
 A:["HD 1: Cólica biliar — colelitíase (CID K80.2)","DD: colecistite aguda, pancreatite, dispepsia, úlcera péptica, IAM inferior."],
 P:["Dipirona 1 g EV + escopolamina 20 mg EV; cetoprofeno 100 mg EV se dor persistente.","Hemograma, TGO/TGP, bilirrubinas, lipase se dor prolongada.","USG de abdome superior (ambulatorial se melhora completa).","Alta com escopolamina 10 mg + dipirona 500 mg VO de 8/8 h se dor, dieta hipogordurosa e encaminhamento à cirurgia geral.","Retornar se febre, icterícia ou dor > 6 h."]},
{id:"pancr", n:"Pancreatite aguda", c:"Gastrointestinal", dec:"abd", ori:[],
 S:"Paciente refere dor epigástrica intensa há ___ horas, contínua, em faixa com irradiação para o dorso, associada a náuseas e vômitos. Refere ___ (etilismo / colelitíase conhecida). Nega trauma, febre alta ou melena.",
 O:{ABDOME:"Levemente distendido, RHA diminuídos, doloroso à palpação em epigástrio e mesogástrio, sem descompressão brusca positiva, sem massas.", GERAL:"REG, LOTE, corado, desidratado ___/4+, anictérico."},
 A:["HD 1: Pancreatite aguda — etiologia ___ (biliar / alcoólica) — BISAP ___ (CID K85.9)","DD: úlcera péptica perfurada, colecistite, isquemia mesentérica, IAM inferior, aneurisma de aorta."],
 P:["Jejum inicial com reintrodução precoce da dieta conforme tolerância.","Hidratação com Ringer lactato guiada por metas (diurese, FC, ureia), evitando excesso de volume.","Analgesia: dipirona 1 g EV 6/6 h; opioide se dor refratária. Ondansetrona 8 mg EV se vômitos.","Lipase/amilase, hemograma, PCR, ureia, creatinina, eletrólitos, cálcio, glicemia, triglicerídeos, TGO/TGP, bilirrubinas, gasometria.","USG de abdome (etiologia biliar); TC apenas se dúvida diagnóstica ou piora após 72 h.","Internação; UTI se disfunção orgânica persistente."]},
{id:"geca", n:"Gastroenterite aguda", c:"Gastrointestinal", dec:null, ori:["c_gastro"],
 S:"Paciente refere ___ episódios de evacuações líquidas e ___ episódios de vômitos há ___ horas, associados a cólicas abdominais difusas e febre baixa. Refere ___ (alimento suspeito / contactantes com sintomas). Nega sangue ou muco nas fezes, dor abdominal localizada, oligúria ou síncope.",
 O:{GERAL:"BEG, LOTE, corado, hidratado ___ (desidratado +/4+), afebril.", ABDOME:"Plano, flácido, RHA aumentados, levemente doloroso difusamente à palpação, sem defesa, descompressão brusca negativa."},
 A:["HD 1: Gastroenterite aguda infecciosa presumível (CID A09)","DD: intoxicação alimentar, apendicite inicial, doença inflamatória intestinal, colite pseudomembranosa (ATB recente)."],
 P:["Hidratação oral com SRO; se desidratação ou vômitos persistentes: SF 0,9% 1.000 mL EV.","Ondansetrona 8 mg EV/VO se vômitos.","Escopolamina 20 mg + dipirona 1 g EV se cólica.","Alta com SRO após cada evacuação, ondansetrona 8 mg VO 8/8 h se vômitos, dieta leve.","Antibiótico apenas se disenteria com febre ou toxemia (azitromicina 500 mg 1x/dia por 3 dias). Evitar loperamida se febre ou sangue.","Retornar se sangue nas fezes, vômitos incoercíveis, febre alta, diminuição da urina ou tontura ao levantar."]},
{id:"drge", n:"Esofagite / DRGE", c:"Gastrointestinal", dec:"abd", ori:["c_disp"],
 S:"Paciente refere pirose retroesternal e regurgitação ácida há ___ semanas, pior após refeições e ao deitar, com ___ (tosse noturna / rouquidão). Nega disfagia, odinofagia, perda de peso, hematêmese, melena ou dor torácica em aperto.",
 O:{ABDOME:"Plano, flácido, RHA presentes, discreto desconforto à palpação em epigástrio, sem defesa ou massas."},
 A:["HD 1: Doença do refluxo gastroesofágico / esofagite (CID K21.0)","DD: dispepsia funcional, úlcera péptica, esofagite infecciosa ou medicamentosa, síndrome coronariana."],
 P:["Omeprazol 20 mg VO 1x/dia em jejum (40 mg se sintomas intensos) por 8 semanas.","Hidróxido de alumínio/magnésio ou alginato sob demanda.","Elevar a cabeceira, não deitar até 3 h após refeições, perda de peso, evitar álcool, tabaco e alimentos gatilho.","ECG se dor torácica atípica com fatores de risco.","EDA se sinais de alarme (disfagia, odinofagia, perda de peso, anemia, sangramento, início após 40 anos)."]},
{id:"dispep", n:"Dispepsia / gastrite", c:"Gastrointestinal", dec:"abd", ori:["c_disp"],
 S:"Paciente refere dor epigástrica em queimação há ___ dias, associada a plenitude pós-prandial e náuseas, que piora com ___ (AINE / álcool / jejum). Nega vômitos persistentes, hematêmese, melena, perda de peso ou disfagia.",
 O:{ABDOME:"Plano, flácido, RHA presentes, doloroso à palpação em epigástrio, sem defesa, Murphy negativo, descompressão brusca negativa."},
 A:["HD 1: Dispepsia / gastrite (CID K30)","DD: úlcera péptica, DRGE, cólica biliar, pancreatite, IAM inferior."],
 P:["Omeprazol 40 mg EV + escopolamina 20 mg EV; hidróxido de alumínio 10 mL VO.","Alta com omeprazol 20 mg VO 1x/dia em jejum por 4–8 semanas.","Suspender AINE e álcool; refeições fracionadas.","Pesquisa de H. pylori ambulatorial; EDA se ≥ 40 anos ou sinais de alarme.","ECG se ≥ 50 anos ou fatores de risco cardiovascular."]},
{id:"const", n:"Constipação intestinal", c:"Gastrointestinal", dec:null, ori:["c_const"],
 S:"Paciente refere ausência de evacuação há ___ dias, com fezes endurecidas e esforço evacuatório, distensão e desconforto abdominal leve. Eliminando flatos. Nega vômitos, sangramento, perda de peso ou mudança recente do hábito intestinal após os 50 anos.",
 O:{ABDOME:"Levemente distendido, RHA presentes, timpânico, fezes palpáveis em quadrante inferior esquerdo, indolor, sem sinais de irritação peritoneal.", "TOQUE RETAL":"___ (fezes endurecidas em ampola / ampola vazia), sem sangue."},
 A:["HD 1: Constipação intestinal funcional (CID K59.0)","DD: fecaloma, obstrução intestinal, hipotireoidismo, efeito medicamentoso (opioide), neoplasia colorretal."],
 P:["Fleet enema / lavagem intestinal se fecaloma.","Lactulose 15–30 mL VO 1x/dia ou macrogol (PEG 3350) 17 g/dia.","Aumentar ingestão de fibras e água, atividade física.","Investigação ambulatorial se sinais de alarme (> 50 anos, sangramento, anemia, perda de peso)."]},
{id:"hda", n:"Hemorragia digestiva alta", c:"Gastrointestinal", dec:"abd", ori:[],
 S:"Paciente refere ___ (hematêmese / melena) há ___ horas, ___ episódios, associado a tontura / fraqueza. Refere ___ (uso de AINE / anticoagulante / etilismo / hepatopatia). Nega dor abdominal intensa.",
 O:{GERAL:"REG, LOTE, descorado ___/4+, hidratado, anictérico, afebril.", "TOQUE RETAL":"Melena em dedo de luva ___."},
 A:["HD 1: Hemorragia digestiva alta — Glasgow-Blatchford ___ (CID K92.2)","DD: úlcera péptica, varizes esofágicas, Mallory-Weiss, esofagite erosiva, neoplasia."],
 P:["2 acessos venosos calibrosos, monitorização, tipagem e prova cruzada.","Hemograma, coagulograma, ureia, creatinina, TGO/TGP, eletrólitos.","Omeprazol 80 mg EV em bolus.","Cristaloide se instabilidade; transfusão se Hb < 7 g/dL (< 8 se coronariopata).","Suspeita de varizes: terlipressina 2 mg EV 4/4 h + ceftriaxona 1 g EV/dia.","EDA em até 24 h (12 h se varicosa); regulação e internação."]},
{id:"divert", n:"Diverticulite aguda", c:"Gastrointestinal", dec:"abd", ori:[],
 S:"Paciente refere dor em fossa ilíaca esquerda há ___ dias, contínua, associada a febre baixa e alteração do hábito intestinal. Nega sangramento, vômitos incoercíveis ou parada de eliminação de gases.",
 O:{ABDOME:"Plano, RHA presentes, doloroso à palpação em FIE com defesa localizada, sem peritonite difusa, sem massas palpáveis."},
 A:["HD 1: Diverticulite aguda (CID K57.3)","DD: neoplasia colorretal, colite infecciosa ou isquêmica, ITU, causas ginecológicas."],
 P:["Hemograma, PCR, creatinina, EAS; TC de abdome com contraste.","Não complicada, estável e tolerando VO: tratamento ambulatorial com dieta líquida e amoxicilina-clavulanato 875/125 mg 12/12 h por 7 dias (ATB seletivo em imunocompetentes).","Complicada (abscesso, perfuração), sepse ou imunossupressão: internação, ATB EV e cirurgia.","Colonoscopia ambulatorial após 6–8 semanas."]},
{id:"hemor", n:"Doença hemorroidária", c:"Gastrointestinal", dec:null, ori:["c_hemor"],
 S:"Paciente refere dor anal e sangramento vermelho vivo ao evacuar há ___ dias, com sensação de nódulo perianal. Refere constipação. Nega perda de peso, alteração do hábito intestinal recente ou febre.",
 O:{"REGIÃO PERIANAL":"Mamilo hemorroidário externo ___ (trombosado / não trombosado) às ___ horas, sem fissuras, abscesso ou sangramento ativo."},
 A:["HD 1: Doença hemorroidária ___ (CID I84.9)","DD: fissura anal, abscesso perianal, neoplasia colorretal, prolapso retal."],
 P:["Banho de assento morno 3 vezes ao dia.","Pomada proctológica (ex.: policresuleno + cinchocaína) 2–3 vezes ao dia por 7 dias.","Dipirona 1 g VO de 6/6 h se dor; fibras, água e laxativo osmótico se constipação.","Hemorroida trombosada < 72 h com dor intensa: avaliação para trombectomia.","Encaminhar à coloproctologia se recorrente; colonoscopia se > 45 anos ou sinais de alarme."]},
// ---------------- URINÁRIO ----------------
{id:"cist", n:"Cistite aguda não complicada", c:"Urinário", dec:"itu", ori:["c_cist"],
 S:"Paciente refere disúria, polaciúria e urgência miccional há ___ dias, com desconforto suprapúbico. Nega febre, calafrios, dor lombar, náuseas, corrimento vaginal ou possibilidade de gestação.",
 O:{ABDOME:"Plano, flácido, RHA presentes, discreto desconforto à palpação em hipogástrio, Giordano negativo bilateralmente."},
 A:["HD 1: Cistite aguda não complicada (CID N30.0)","DD: uretrite (IST), vulvovaginite, pielonefrite inicial, urolitíase."],
 P:["Diagnóstico clínico: EAS e urocultura dispensáveis na cistite não complicada.","Nitrofurantoína 100 mg VO de 6/6 h por 5 dias ou fosfomicina 3 g VO dose única.","Fenazopiridina 200 mg VO de 8/8 h por até 2 dias se disúria intensa.","Hidratação abundante.","Retornar se febre, dor lombar, vômitos ou sem melhora em 48–72 h."]},
{id:"pielo", n:"Pielonefrite aguda", c:"Urinário", dec:"itu", ori:["c_pielo"],
 S:"Paciente refere febre de até ___ °C com calafrios há ___ dias, dor lombar ___ e sintomas urinários (disúria e polaciúria), associados a náuseas. Tolera dieta e medicação via oral. Nega vômitos incoercíveis, confusão ou gestação.",
 O:{GERAL:"REG, LOTE, corado, hidratado, febril.", ABDOME:"Plano, flácido, RHA presentes, doloroso em flanco ___, Giordano positivo à ___, sem sinais de irritação peritoneal."},
 A:["HD 1: Pielonefrite aguda não complicada (CID N10)","DD: urolitíase obstrutiva infectada, abscesso renal, apendicite/colecistite, DIP."],
 P:["EAS e urocultura antes do antibiótico; hemograma, PCR, creatinina.","Dipirona 1 g EV + ondansetrona 8 mg EV se náuseas; hidratação.","Ceftriaxona 1 g EV/IM dose inicial.","Alta: ciprofloxacino 500 mg VO de 12/12 h por 7 dias (se resistência local < 10%), ajustar pela cultura.","USG de vias urinárias se sem melhora em 72 h ou suspeita de obstrução.","Internar se sinais de sepse, vômitos incoercíveis, gestante ou obstrução."]},
{id:"uretero", n:"Cólica renal / ureterolitíase", c:"Urinário", dec:"ure", ori:["c_colrenal"],
 S:"Paciente refere dor lombar ___ de início súbito há ___ horas, em cólica, muito intensa (___/10), com irradiação para flanco e região inguinal/genital ___, associada a náuseas e vômitos, inquietação. Refere ___ (hematúria / episódio prévio de cálculo). Nega febre, calafrios ou anúria.",
 O:{GERAL:"REG, LOTE, agitado pela dor, corado, hidratado, afebril.", ABDOME:"Plano, flácido, RHA presentes, sem defesa ou descompressão brusca positiva. Giordano positivo à ___."},
 A:["HD 1: Cólica renal — ureterolitíase ___ (CID N20.1)","DD: pielonefrite, aneurisma de aorta (> 50 anos), apendicite, gravidez ectópica, torção testicular/ovariana."],
 P:["Diclofenaco 75 mg IM ou cetoprofeno 100 mg EV (AINE é 1ª linha) + dipirona 1 g EV.","Ondansetrona 8 mg EV se vômitos; opioide (tramadol/morfina) se dor refratária.","EAS, creatinina, hemograma; β-hCG em mulher em idade fértil.","USG de vias urinárias (TC sem contraste se dúvida diagnóstica).","Alta se dor controlada: tansulosina 0,4 mg VO 1x/dia por até 4 semanas (cálculo distal 5–10 mm), AINE por 5 dias se função renal normal, hidratação e coar a urina.","Urgência urológica se febre (obstrução infectada), anúria, rim único ou dor refratária."]},
{id:"retur", n:"Retenção urinária aguda", c:"Urinário", dec:null, ori:["c_sonda"],
 S:"Paciente refere incapacidade de urinar há ___ horas, com dor e distensão em baixo ventre. Refere ___ (sintomas prostáticos prévios / uso de anticolinérgico / opioide). Nega febre, trauma ou fraqueza em membros inferiores.",
 O:{ABDOME:"Globo vesical palpável até ___, doloroso, sem sinais de irritação peritoneal.", "TOQUE RETAL":"Próstata ___ (aumentada, fibroelástica, indolor), sem nódulos."},
 A:["HD 1: Retenção urinária aguda — provável HPB (CID R33)","DD: estenose de uretra, efeito medicamentoso, bexiga neurogênica, compressão medular, prostatite."],
 P:["Sondagem vesical de demora com drenagem gradual; registrar volume drenado (___ mL).","EAS, creatinina e eletrólitos.","Tansulosina 0,4 mg VO 1x/dia e manter sonda; encaminhar à urologia para teste sem sonda em 3–7 dias.","Suspender medicação desencadeante.","Retornar se febre, sangramento ou obstrução da sonda."]},
// ---------------- NEUROLÓGICO ----------------
{id:"avc", n:"AVC agudo (suspeita)", c:"Neurológico", dec:"avc", ori:[],
 S:"Acompanhante refere que o paciente apresentou ___ (fraqueza em dimídio ___ / desvio de rima / alteração da fala) de início súbito às ___ h (último momento visto bem: ___ h). Nega trauma, convulsão no início, uso de anticoagulante. HAS / DM / FA ___.",
 O:{NEURO:"Glasgow ___, PIFR, desvio de rima para ___, hemiparesia ___ grau ___, ___ (disartria / afasia), sem sinais meníngeos. NIHSS ___."},
 A:["HD 1: Acidente vascular cerebral agudo — isquêmico provável (CID I64)","DD: AVC hemorrágico, hipoglicemia, paralisia de Todd (pós-ictal), enxaqueca com aura, tumor, encefalopatia."],
 P:["Código AVC / regulação imediata; registrar horário do último momento visto bem.","HGT imediato (corrigir se < 60 mg/dL).","TC de crânio sem contraste imediata; ECG, hemograma, coagulograma, eletrólitos, creatinina, troponina.","Cabeceira 0–30°, jejum (risco de disfagia), monitorização, SpO2 > 94%.","Não reduzir PA salvo > 220/120 mmHg (ou > 185/110 se candidato a trombólise).","Dentro de 4,5 h e sem contraindicação: trombólise (alteplase 0,9 mg/kg ou tenecteplase 0,25 mg/kg); oclusão de grande vaso até 24 h: trombectomia em centro de referência."]},
{id:"ait", n:"AIT (ataque isquêmico transitório)", c:"Neurológico", dec:"avc", ori:[],
 S:"Paciente refere episódio de ___ (fraqueza em membro ___ / alteração da fala / perda visual monocular) de início súbito às ___ h, com duração de ___ minutos e resolução completa. Assintomático no momento. HAS / DM / FA ___. Nega cefaleia, convulsão ou trauma.",
 O:{},
 A:["HD 1: Ataque isquêmico transitório — ABCD² ___ (CID G45.9)","DD: AVC com melhora, hipoglicemia, crise convulsiva, enxaqueca com aura, síncope."],
 P:["TC de crânio (ou RM com difusão), ECG, HGT, hemograma, glicemia, perfil lipídico, creatinina.","Doppler de carótidas e vertebrais / angioTC.","AAS 300 mg VO após excluir hemorragia; alto risco (ABCD² ≥ 4): AAS + clopidogrel 300 mg de ataque e manter por 21 dias.","FA: anticoagulação.","ABCD² ≥ 4 ou sem garantia de investigação em 24–48 h: internação.","Orientar retorno imediato se novo déficit."]},
{id:"enxaq", n:"Enxaqueca (crise)", c:"Neurológico", dec:"cef", ori:["c_cef"],
 S:"Paciente com história de cefaleia semelhante refere cefaleia unilateral ___, pulsátil, de forte intensidade (___/10), iniciada há ___ horas, gradual, com náuseas, fotofobia e fonofobia, piora com atividade física. Refere / nega aura. Nega febre, rigidez de nuca, início súbito, pior dor da vida, déficit focal, trauma ou mudança do padrão habitual.",
 O:{},
 A:["HD 1: Enxaqueca sem aura — crise (CID G43.9)","DD: cefaleia tensional, cefaleia por uso excessivo de analgésico, HSA, meningite, sinusite."],
 P:["Dipirona 1 g EV + metoclopramida 10 mg EV (ou bromoprida 10 mg EV) em SF 0,9% 100 mL; hidratação.","Cetoprofeno 100 mg EV se dor persistente.","Dexametasona 10 mg EV para reduzir recorrência em 72 h.","Evitar opioides.","Alta com analgésico/AINE para crises (naproxeno 500 mg ou sumatriptano 50 mg se sem contraindicação cardiovascular), diário de cefaleia e encaminhamento para profilaxia se ≥ 4 crises/mês.","Retornar se febre, déficit neurológico, pior dor da vida ou mudança do padrão."]},
{id:"ceften", n:"Cefaleia tensional", c:"Neurológico", dec:"cef", ori:["c_cef"],
 S:"Paciente refere cefaleia bilateral em aperto/pressão, de intensidade leve a moderada, há ___ horas, sem náuseas ou vômitos, sem piora com atividade física, associada a estresse e tensão cervical. Nega febre, rigidez de nuca, início súbito, déficit focal, trauma ou mudança do padrão.",
 O:{"MUSCULATURA CERVICAL":"Contratura e dor à palpação de trapézio e musculatura paravertebral cervical."},
 A:["HD 1: Cefaleia do tipo tensional (CID G44.2)","DD: enxaqueca, cefaleia por uso excessivo de analgésico, cervicalgia, cefaleia secundária (sem bandeiras vermelhas)."],
 P:["Dipirona 1 g VO/EV ou ibuprofeno 400–600 mg VO.","Calor local e alongamento cervical.","Evitar uso de analgésico mais de 10 dias por mês.","Retornar se febre, déficit, pior dor da vida ou mudança do padrão."]},
{id:"vppb", n:"Vertigem posicional (VPPB)", c:"Neurológico", dec:"vert", ori:["c_vert"],
 S:"Paciente refere episódios de vertigem rotatória de curta duração (segundos) desencadeados ao deitar, levantar ou virar na cama, iniciados há ___ dias, com náuseas. Nega cefaleia, diplopia, disartria, disfagia, fraqueza, perda auditiva, zumbido ou dificuldade para andar entre as crises.",
 O:{NEURO:"Glasgow 15, PIFR, força e sensibilidade preservadas, sem dismetria, marcha preservada, sem nistagmo espontâneo. Dix-Hallpike positivo à ___ (nistagmo torcional-vertical para cima, com latência e fatigável)."},
 A:["HD 1: Vertigem posicional paroxística benigna — canal posterior ___ (CID H81.1)","DD: neurite vestibular, AVC de fossa posterior, migrânea vestibular, Ménière, hipotensão ortostática."],
 P:["Manobra de Epley realizada à ___ (repetir se necessário).","Dimenidrinato 50 mg VO se náuseas, por no máximo 1–3 dias (evitar uso prolongado de supressores vestibulares).","Sem indicação de exame de imagem.","Orientar recorrência e manobras; encaminhar à otorrinolaringologia se persistente.","Retornar se cefaleia intensa, visão dupla, fala enrolada, fraqueza ou incapacidade de andar."]},
{id:"neurite", n:"Neurite vestibular", c:"Neurológico", dec:"vert", ori:[],
 S:"Paciente refere vertigem rotatória contínua de início agudo há ___ horas, com náuseas, vômitos e desequilíbrio, piora com movimentos da cabeça. Nega perda auditiva, zumbido, cefaleia, diplopia, disartria, disfagia ou fraqueza. Refere IVAS recente ___.",
 O:{NEURO:"Glasgow 15, PIFR, força e sensibilidade preservadas, sem dismetria. Nistagmo horizontal unidirecional batendo para ___, que aumenta ao olhar para o mesmo lado. HINTS: impulso cefálico alterado à ___ (sacada corretiva), sem nistagmo de direção alternante, skew ausente. Marcha com apoio, sem queda."},
 A:["HD 1: Neurite vestibular ___ (CID H81.2)","DD: AVC de fossa posterior (HINTS periférico torna menos provável), labirintite, VPPB, migrânea vestibular."],
 P:["Dimenidrinato 50 mg EV/VO e ondansetrona 8 mg EV se vômitos; hidratação.","Supressores vestibulares por no máximo 3 dias.","Deambulação precoce e reabilitação vestibular.","RM com difusão se HINTS duvidoso, fatores de risco vascular importantes ou incapacidade de andar.","Retornar se cefaleia, visão dupla, fala enrolada, fraqueza ou piora."]},
{id:"convul", n:"Crise convulsiva", c:"Neurológico", dec:null, ori:[],
 S:"Acompanhante refere episódio de perda de consciência com abalos tônico-clônicos generalizados às ___ h, com duração de ___ minutos, seguido de sonolência pós-ictal, ___ (liberação esfincteriana / mordedura de língua). Paciente ___ (epiléptico em uso de ___ / sem crises prévias). Nega trauma, febre, uso de álcool ou drogas ___.",
 O:{NEURO:"Glasgow ___ (recuperando), PIFR, sem déficits focais, sem sinais meníngeos.", OROSCOPIA:"___ (mordedura lateral de língua / sem lesões)."},
 A:["HD 1: Crise convulsiva tônico-clônica generalizada ___ (primeira crise / epilepsia conhecida) (CID R56.8)","DD: síncope convulsiva, crise psicogênica, hipoglicemia, distúrbio eletrolítico, abstinência alcoólica, lesão estrutural."],
 P:["Crise > 5 minutos: diazepam 10 mg EV (ou midazolam 10 mg IM); repetir uma vez e, se persistir, fenitoína 20 mg/kg EV.","HGT imediato; decúbito lateral, aspiração, O2.","Primeira crise: TC de crânio, hemograma, eletrólitos (Na, Ca, Mg), glicemia, função renal e hepática, toxicológico, β-hCG.","Epiléptico conhecido com crise habitual e recuperação completa: verificar adesão, ajustar dose e alta com acompanhante.","Orientar: não dirigir, não nadar sozinho, evitar privação de sono e álcool; encaminhar à neurologia."]},
// ---------------- MUSCULOESQUELÉTICO ----------------
{id:"lomb", n:"Lombalgia aguda mecânica", c:"Musculoesquelético", dec:null, ori:["c_lomb"],
 S:"Paciente refere dor lombar há ___ dias, iniciada após ___ (esforço / carregar peso), que piora com movimentos e melhora com repouso, sem irradiação para membros inferiores / com irradiação para ___. Nega febre, trauma importante, perda de peso, câncer prévio, fraqueza em MMII, anestesia em sela, retenção urinária ou incontinência.",
 O:{"COLUNA LOMBAR":"Contratura muscular paravertebral lombar, dor à palpação da musculatura, sem dor à percussão de processos espinhosos. Lasègue negativo bilateralmente. Força, sensibilidade e reflexos preservados em MMII."},
 A:["HD 1: Lombalgia aguda mecânica inespecífica (CID M54.5)","DD: lombociatalgia por hérnia discal, fratura (osteoporose/trauma), pielonefrite, cólica renal, aneurisma de aorta, síndrome da cauda equina."],
 P:["Sem indicação de exame de imagem (ausência de bandeiras vermelhas).","Dipirona 1 g EV/IM + diclofenaco 75 mg IM.","Alta: ibuprofeno 600 mg VO de 8/8 h por 5–7 dias + ciclobenzaprina 5 mg VO à noite por até 7 dias; dipirona se dor.","Manter-se ativo, evitar repouso no leito; calor local.","Retornar se fraqueza nas pernas, perda de controle da urina/fezes, dormência na região genital ou febre."]},
{id:"cerv", n:"Cervicalgia / torcicolo", c:"Musculoesquelético", dec:null, ori:["c_cerv"],
 S:"Paciente refere dor cervical há ___ dias, iniciada ao acordar / após ___, com limitação dos movimentos de rotação para ___. Nega trauma, febre, cefaleia intensa, irradiação com fraqueza para membros superiores ou rigidez de nuca à flexão.",
 O:{"COLUNA CERVICAL":"Contratura de trapézio e esternocleidomastoideo ___, dor à palpação muscular, limitação da rotação para ___, sem dor em linha média. Força e sensibilidade preservadas em MMSS. Sem sinais meníngeos."},
 A:["HD 1: Cervicalgia mecânica / torcicolo (CID M54.2)","DD: radiculopatia cervical, meningite (excluída clinicamente), lesão traumática, dissecção arterial cervical."],
 P:["Dipirona 1 g + diclofenaco 75 mg IM.","Alta: ibuprofeno 600 mg VO 8/8 h por 5 dias + ciclobenzaprina 5 mg à noite por até 7 dias; calor local e alongamento.","Retornar se febre, rigidez de nuca, fraqueza ou formigamento nos braços."]},
{id:"gota", n:"Gota — crise aguda", c:"Musculoesquelético", dec:null, ori:["c_gota"],
 S:"Paciente refere dor intensa, edema e vermelhidão em ___ (1ª metatarsofalangeana ___) de início súbito há ___ horas, com piora noturna. Refere ___ (crises prévias / ingesta de álcool ou carne vermelha / uso de diurético). Nega trauma ou febre.",
 O:{"ARTICULAÇÃO":"___ com edema, calor, rubor e dor intensa à palpação e mobilização, sem lesão de pele ou porta de entrada."},
 A:["HD 1: Artrite gotosa aguda (CID M10.9)","DD: artrite séptica, pseudogota, celulite, trauma."],
 P:["Colchicina 1 mg VO + 0,5 mg após 1 hora, depois 0,5 mg 12/12 h até a resolução; ou AINE (naproxeno 500 mg 12/12 h) ou prednisona 30–40 mg/dia por 5 dias se contraindicação.","Gelo local e repouso da articulação.","Não iniciar nem suspender alopurinol na crise (manter se já em uso).","Febre ou dúvida: punção articular para excluir artrite séptica.","Retornar se febre ou piora; seguimento ambulatorial para ácido úrico."]},
// ---------------- PELE / INFECÇÃO / ALERGIA ----------------
{id:"celul", n:"Celulite / erisipela", c:"Pele / infecção / alergia", dec:null, ori:["c_celul"],
 S:"Paciente refere área de vermelhidão, calor, edema e dor em ___ há ___ dias, com crescimento progressivo, associada a febre ___. Refere porta de entrada ___ (micose interdigital / ferimento / picada). Nega secreção purulenta, bolhas hemorrágicas ou dor desproporcional.",
 O:{PELE:"Placa eritematosa, quente, edemaciada e dolorosa em ___, com bordas ___ (bem delimitadas — erisipela / mal delimitadas — celulite), medindo ___ cm, sem flutuação, crepitação ou necrose. Bordas demarcadas com caneta. ___ (intertrigo interdigital)."},
 A:["HD 1: Celulite / erisipela de ___ (CID L03.1)","DD: TVP, dermatite de contato, gota, abscesso, fasciíte necrosante (dor desproporcional, crepitação, bolhas)."],
 P:["Cefalexina 500 mg VO de 6/6 h por 5–7 dias (erisipela: amoxicilina 500 mg 8/8 h ou penicilina benzatina).","Elevação do membro, analgésico (dipirona 1 g 6/6 h).","Tratar a porta de entrada (antifúngico tópico se tinea interdigital).","Sinais de gravidade, falha do tratamento oral ou imunossupressão: cefazolina EV e internação.","Retornar se a vermelhidão ultrapassar a marcação, febre alta, bolhas ou dor intensa."]},
{id:"absc", n:"Abscesso cutâneo", c:"Pele / infecção / alergia", dec:null, ori:["c_ferida"],
 S:"Paciente refere nódulo doloroso em ___ há ___ dias, com aumento progressivo, calor e vermelhidão local. Nega febre alta, calafrios ou imunossupressão.",
 O:{PELE:"Nodulação eritematosa, quente e dolorosa em ___, medindo ___ cm, com flutuação central, celulite perilesional de ___ cm."},
 A:["HD 1: Abscesso cutâneo de ___ (CID L02.9)","DD: cisto epidérmico infectado, hidradenite supurativa, furúnculo/carbúnculo."],
 P:["Incisão e drenagem sob anestesia local com lidocaína 2%, lavagem com SF 0,9% e curativo (realizado / a realizar).","Antibiótico se celulite extensa, febre, imunossupressão ou abscesso > 5 cm: cefalexina 500 mg 6/6 h ou SMX-TMP 800/160 mg 12/12 h por 5–7 dias.","Dipirona 1 g VO de 6/6 h se dor; troca de curativo diária.","Retornar se febre, aumento da vermelhidão ou nova coleção."]},
{id:"urtic", n:"Urticária / reação alérgica", c:"Pele / infecção / alergia", dec:null, ori:["c_urtic"],
 S:"Paciente refere lesões avermelhadas, elevadas e pruriginosas pelo corpo há ___ horas, migratórias, após ___ (medicamento / alimento / sem desencadeante). Nega dispneia, rouquidão, edema de língua, vômitos, tontura ou síncope.",
 O:{PELE:"Placas urticariformes eritemato-edematosas disseminadas em ___, sem angioedema de lábios ou língua.", AR:"MV presente bilateralmente, sem sibilos, sem estridor."},
 A:["HD 1: Urticária aguda ___ (CID L50.9)","DD: anafilaxia (excluída), farmacodermia, eritema multiforme, picada de inseto."],
 P:["Dexclorfeniramina 5 mg VO ou prometazina 25 mg IM se prurido intenso.","Hidrocortisona 100–200 mg EV ou prednisona 40 mg VO se extensa.","Alta: loratadina 10 mg ou fexofenadina 180 mg VO 1x/dia por 7 dias; prednisona 40 mg/dia por 3–5 dias se extensa.","Suspender o possível desencadeante.","Retornar imediatamente se falta de ar, inchaço de lábios ou língua, rouquidão ou desmaio."]},
{id:"anafil", n:"Anafilaxia", c:"Pele / infecção / alergia", dec:null, ori:[],
 S:"Paciente apresentou há ___ minutos, após ___ (medicamento / alimento / picada), urticária generalizada associada a ___ (dispneia / sibilância / edema de lábios / vômitos / tontura / síncope).",
 O:{GERAL:"REG, ___ (ansioso / sonolento), ___ (hipotenso).", PELE:"Urticária disseminada, angioedema de ___.", AR:"___ (sibilos difusos / estridor)."},
 A:["HD 1: Anafilaxia (CID T78.2)","DD: angioedema por IECA, crise asmática, reação vasovagal, crise de ansiedade."],
 P:["Adrenalina 0,5 mg IM (solução 1 mg/mL — 0,5 mL) em vasto lateral da coxa; repetir a cada 5–15 min se necessário.","Decúbito dorsal com MMII elevados (sentado se dispneia), O2, 2 acessos.","SF 0,9% 1–2 L rápido se hipotensão.","Salbutamol inalatório se broncoespasmo.","Adjuvantes (não substituem adrenalina): prometazina 25–50 mg IM/EV e hidrocortisona 200 mg EV.","Observação mínima de 6 h (24 h se grave ou bifásica); refratária: adrenalina em infusão e regulação.","Alta com orientação de evitar o desencadeante e encaminhamento à imunologia."]},
{id:"conj", n:"Conjuntivite", c:"Pele / infecção / alergia", dec:null, ori:["c_conj"],
 S:"Paciente refere olho vermelho ___ há ___ dias, com secreção ___ (aquosa / purulenta), sensação de areia e lacrimejamento. Nega dor ocular intensa, baixa da acuidade visual, fotofobia importante, trauma ou uso de lente de contato.",
 O:{"OLHOS":"Hiperemia conjuntival ___, com secreção ___, sem injeção ciliar, córnea transparente, pupilas isocóricas e fotorreagentes. Acuidade visual preservada."},
 A:["HD 1: Conjuntivite aguda ___ (viral / bacteriana / alérgica) (CID H10.9)","DD: ceratite, uveíte, glaucoma agudo, corpo estranho, hemorragia subconjuntival."],
 P:["Compressas frias e limpeza com soro fisiológico.","Bacteriana: tobramicina colírio 1 gota de 4/4 h por 7 dias.","Alérgica: colírio antialérgico (cetotifeno) 12/12 h.","Higiene das mãos, não compartilhar toalhas; afastamento enquanto houver secreção.","Encaminhar à oftalmologia se dor intensa, baixa visual, fotofobia ou sem melhora em 72 h."]},
{id:"zoster", n:"Herpes-zóster", c:"Pele / infecção / alergia", dec:null, ori:[],
 S:"Paciente refere dor em queimação em ___ há ___ dias, seguida do aparecimento de vesículas agrupadas em faixa unilateral. Nega lesões em ponta do nariz ou olho, febre alta ou imunossupressão.",
 O:{PELE:"Vesículas agrupadas sobre base eritematosa em distribuição de dermátomo ___, unilateral, sem cruzar a linha média, sem infecção secundária."},
 A:["HD 1: Herpes-zóster em dermátomo ___ (CID B02.9)","DD: herpes simples, dermatite de contato, impetigo bolhoso; dor pré-eruptiva pode simular SCA, cólica renal ou abdome agudo."],
 P:["Aciclovir 800 mg VO 5x/dia por 7 dias (idealmente até 72 h do início das lesões).","Analgesia: dipirona 1 g 6/6 h; considerar amitriptilina ou gabapentina se dor neuropática intensa.","Manter lesões limpas e secas; evitar contato com gestantes, imunossuprimidos e recém-nascidos até crostas.","Zóster oftálmico (lesão em ponta de nariz, olho): encaminhar à oftalmologia com urgência."]},
{id:"dengue", n:"Dengue", c:"Pele / infecção / alergia", dec:"dengue", ori:["c_dengue"],
 S:"Paciente refere febre alta de início súbito há ___ dias, associada a cefaleia, dor retro-orbitária, mialgia, artralgia e exantema ___. Nega dor abdominal intensa, vômitos persistentes, sangramentos, tontura ao levantar ou sonolência. Contato com casos na região ___.",
 O:{PELE:"___ (exantema maculopapular difuso / sem exantema), sem petéquias. Prova do laço ___.", ABDOME:"Plano, flácido, RHA presentes, indolor, sem hepatomegalia."},
 A:["HD 1: Dengue — grupo ___ (CID A90)","DD: chikungunya, zika, influenza, COVID-19, leptospirose, sarampo, meningococcemia."],
 P:["Classificação de risco pelo Ministério da Saúde (painel ao lado).","Grupo A: hidratação oral 60 mL/kg/dia (1/3 com SRO), dipirona ou paracetamol, evitar AAS e AINE.","Grupo B: hemograma obrigatório e hidratação oral supervisionada enquanto aguarda.","Retorno imediato se sinal de alarme e reavaliação no dia em que a febre ceder; cartão de acompanhamento.","Notificação compulsória."]},
{id:"sepse", n:"Sepse (suspeita)", c:"Pele / infecção / alergia", dec:"sepse", ori:[],
 S:"Paciente com febre há ___ dias e foco provável ___, apresentando ___ (confusão / prostração / oligúria / dispneia). Comorbidades ___.",
 O:{GERAL:"REG, ___ (confuso), descorado, desidratado ___/4+, febril, ___ (pele mosqueada).", ACV:"Taquicárdico, BRNF em 2T, pulsos finos, TEC ___ s."},
 A:["HD 1: Sepse de foco ___ (CID A41.9)","DD: SIRS não infecciosa, choque hipovolêmico ou cardiogênico, pancreatite, insuficiência adrenal."],
 P:["Abrir protocolo de sepse; pacote da 1ª hora.","Lactato, 2 pares de hemoculturas e culturas do foco antes do antibiótico.","Antibiótico de amplo espectro conforme foco na 1ª hora: ___.","Hipotensão ou lactato ≥ 4 mmol/L: cristaloide em alíquotas de 250–500 mL com reavaliação (SSC 2021 sugere 30 mL/kg em 3 h); noradrenalina se PAM < 65 mmHg, sem esperar volume fixo se grave.","Hemograma, creatinina, bilirrubinas, coagulograma, gasometria; reavaliar lactato em 2–4 h.","Regulação para leito de UTI / internação."]},
{id:"vagin", n:"Corrimento vaginal", c:"Pele / infecção / alergia", dec:null, ori:["c_vagin"],
 S:"Paciente refere corrimento vaginal ___ (branco grumoso / acinzentado com odor fétido / amarelo-esverdeado) há ___ dias, com ___ (prurido / ardor). Nega febre, dor pélvica, sangramento ou atraso menstrual.",
 O:{"GENITÁLIA":"___ (exame especular: corrimento ___, colo sem lesões; sem dor à mobilização do colo)."},
 A:["HD 1: Vulvovaginite ___ (candidíase / vaginose bacteriana / tricomoníase) (CID N76.0)","DD: cervicite (clamídia/gonococo), DIP, dermatite de contato."],
 P:["Candidíase: fluconazol 150 mg VO dose única (ou miconazol creme vaginal por 7 noites).","Vaginose bacteriana: metronidazol 500 mg VO de 12/12 h por 7 dias (sem álcool).","Tricomoníase: metronidazol 2 g VO dose única ou 500 mg 12/12 h por 7 dias; tratar parceria.","Oferecer testagem para HIV, sífilis e hepatites (PCDT IST — MS).","Retornar se febre, dor pélvica ou sem melhora."]},
// ---------------- TRAUMA ----------------
{id:"tce", n:"TCE leve", c:"Trauma", dec:"tce", ori:[],
 S:"Paciente refere trauma cranioencefálico há ___ horas por ___ (queda da própria altura / colisão / agressão), ___ (com / sem) perda de consciência ou amnésia. Refere cefaleia leve. Nega vômitos, convulsão, uso de anticoagulante, intoxicação ou déficit motor.",
 O:{NEURO:"Glasgow 15 (O4 V5 M6), PIFR, sem déficits focais, sem sinais de fratura de base de crânio (sem hemotímpano, olhos de guaxinim, sinal de Battle ou rinorreia/otorreia).", "CABEÇA":"___ (hematoma subgaleal / escoriação / ferimento de ___ cm) em ___, sem afundamento palpável.", "COLUNA CERVICAL":"Sem dor à palpação da linha média, mobilidade preservada."},
 A:["HD 1: Traumatismo cranioencefálico leve (CID S06.0)","DD: hematoma intracraniano, fratura de crânio, lesão cervical associada, síncope como causa da queda."],
 P:["Regra canadense para TC de crânio e NEXUS para coluna cervical (painel ao lado).","TC de crânio ___ (indicada / não indicada pelos critérios).","Analgesia: dipirona 1 g VO/EV; evitar AINE nas primeiras 24 h.","Alta com acompanhante por 24 h e sinais de alarme: vômitos repetidos, sonolência, cefaleia progressiva, convulsão, confusão, fraqueza ou alteração da fala.","Profilaxia antitetânica se ferimento."]},
{id:"entorse", n:"Entorse de tornozelo", c:"Trauma", dec:null, ori:["c_entorse"],
 S:"Paciente refere entorse em inversão do tornozelo ___ há ___ horas durante ___, com dor e edema em face lateral, conseguindo / sem conseguir dar 4 passos após o trauma e no atendimento. Nega dor na base do 5º metatarso ou no navicular.",
 O:{"TORNOZELO":"Tornozelo ___ com edema e equimose em face lateral, dor à palpação do ligamento talofibular anterior, sem dor à palpação da borda posterior/ponta dos maléolos, da base do 5º metatarso ou do navicular. Pulsos e perfusão distais preservados."},
 A:["HD 1: Entorse de tornozelo ___ grau ___ (CID S93.4)","DD: fratura de maléolo ou do 5º metatarso (Ottawa ___), lesão sindesmótica, ruptura do tendão de Aquiles."],
 P:["Regras de Ottawa: ___ (negativas — sem indicação de RX / positivas — RX de tornozelo/pé).","Dipirona 1 g + cetoprofeno 100 mg IM/EV.","Alta: ibuprofeno 600 mg VO 8/8 h por 5 dias; gelo 20 min 3–4x/dia, elevação do membro, compressão com enfaixamento/tornozeleira; carga conforme tolerância.","Atestado de ___ dias; fisioterapia se persistente.","Retornar se dor intensa, piora do edema, dormência ou alteração da cor do pé."]},
{id:"fcc", n:"Ferimento corto-contuso (sutura)", c:"Trauma", dec:null, ori:["c_ferida"],
 S:"Paciente refere ferimento em ___ há ___ horas por ___ (objeto cortante / queda). Nega perda de sensibilidade ou de movimento distal, corpo estranho ou sangramento abundante. Situação vacinal antitetânica: ___.",
 O:{PELE:"Ferimento corto-contuso de ___ cm em ___, bordas regulares, sem exposição de tendão, osso ou estruturas nobres, sem corpo estranho visível, sem sangramento ativo. Perfusão, motricidade e sensibilidade distais preservadas."},
 A:["HD 1: Ferimento corto-contuso em ___ (CID T14.1)","DD: lesão tendínea, nervosa ou vascular associada; corpo estranho."],
 P:["Antissepsia, anestesia local com lidocaína 2% sem vasoconstritor, irrigação abundante com SF 0,9%.","Sutura com fio nylon ___ (pontos simples, ___ pontos) e curativo oclusivo.","Profilaxia antitetânica conforme situação vacinal (MS): ___.","Retirada de pontos: face 5 dias; couro cabeludo 7–10 dias; tronco e membros 10–14 dias.","Dipirona 1 g VO 6/6 h se dor; curativo diário com água e sabão após 24–48 h.","Retornar se sinais de infecção (vermelhidão, calor, secreção, febre)."]},
{id:"mord", n:"Mordedura de animal", c:"Trauma", dec:null, ori:["c_mord"],
 S:"Paciente refere mordedura por ___ (cão / gato) ___ (domiciliado, observável / desconhecido) há ___ horas em ___. Nega imunossupressão. Situação vacinal antitetânica: ___. Esquema antirrábico prévio: ___.",
 O:{PELE:"Ferimento ___ (superficial / profundo / lacerante / puntiforme) em ___, medindo ___ cm, sem sinais flogísticos, sem lesão de estruturas profundas."},
 A:["HD 1: Ferimento por mordedura de ___ em ___ — exposição ___ (leve / grave) ao vírus rábico (CID T14.1 + W54 cão / W55 outros mamíferos)","DD: lesão tendínea ou articular associada; infecção (Pasteurella, estafilococo)."],
 P:["Lavagem abundante com água e sabão e irrigação com SF 0,9%; antissepsia.","Não suturar (exceto face ou grande lesão, com aproximação).","Amoxicilina-clavulanato 875/125 mg VO 12/12 h por 3–5 dias se mordedura de gato, em mão, profunda ou imunossuprimido.","Profilaxia antirrábica conforme Norma Técnica do MS: ___ (observação do animal por 10 dias / vacina / soro).","Profilaxia antitetânica conforme situação vacinal.","Notificação no SINAN (atendimento antirrábico)."]},
// ---------------- GESTANTE ----------------
{id:"itugest", n:"ITU na gestação", c:"Gestante", dec:"itu", ori:["g3"],
 S:"Gestante de ___ semanas (G__P__A__) refere disúria e polaciúria há ___ dias. Nega febre, dor lombar, contrações, perda de líquido ou sangramento vaginal. Movimentos fetais presentes.",
 O:{ABDOME:"Gravídico, útero compatível com IG, indolor, sem dinâmica uterina. Giordano negativo bilateralmente.", "OBSTÉTRICO":"AU ___ cm, BCF ___ bpm."},
 A:["HD 1: Cistite na gestação (CID O23.4)","DD: bacteriúria assintomática, pielonefrite, vulvovaginite, trabalho de parto prematuro."],
 P:["EAS e urocultura com antibiograma antes do tratamento.","Cefalexina 500 mg VO de 6/6 h por 7 dias (ou nitrofurantoína 100 mg 6/6 h, evitando 1º trimestre e termo).","Paracetamol 750 mg VO de 6/6 h se dor.","Urocultura de controle 1–2 semanas após o término.","Febre ou dor lombar (pielonefrite): internação e avaliação obstétrica."]},
{id:"hiperem", n:"Náuseas e vômitos na gestação", c:"Gestante", dec:null, ori:["g2"],
 S:"Gestante de ___ semanas refere náuseas e ___ episódios de vômitos por dia há ___ dias, com dificuldade para se alimentar. Nega dor abdominal, febre, diarreia, sintomas urinários, sangramento ou cefaleia.",
 O:{GERAL:"BEG, LOTE, corada, desidratada ___/4+, afebril.", ABDOME:"Indolor, útero compatível com IG."},
 A:["HD 1: Náuseas e vômitos da gestação / hiperêmese ___ (CID O21.0)","DD: ITU, gastroenterite, hepatite, pancreatite, gestação molar, tireotoxicose."],
 P:["Hidratação EV com SF 0,9% ou Ringer 1.000 mL (com glicose após tiamina se vômitos prolongados).","Ondansetrona 4–8 mg EV ou metoclopramida 10 mg EV.","EAS, eletrólitos, função renal e hepática se hiperêmese; cetonúria.","Alta com metoclopramida 10 mg VO 8/8 h ou ondansetrona 4 mg 8/8 h se necessário, piridoxina, refeições pequenas e frequentes.","Internar se desidratação persistente, distúrbio eletrolítico ou perda de peso > 5%."]},
{id:"gestpa", n:"Hipertensão na gestação (pré-eclâmpsia?)", c:"Gestante", dec:null, ori:["g4","g0"],
 S:"Gestante de ___ semanas com PA ___ mmHg aferida ___. Refere / nega cefaleia, escotomas, epigastralgia, edema súbito. Movimentos fetais presentes. Nega sangramento ou perda de líquido.",
 O:{NEURO:"Glasgow 15, sem déficits, reflexos ___.", "OBSTÉTRICO":"AU ___ cm, BCF ___ bpm, sem dinâmica uterina, tônus normal."},
 A:["HD 1: Síndrome hipertensiva da gestação — ___ (pré-eclâmpsia ___ com/sem sinais de gravidade) (CID O14.9)","DD: hipertensão gestacional, hipertensão crônica, síndrome HELLP."],
 P:["Repetir PA após repouso; proteinúria (fita/relação proteína-creatinina), hemograma, plaquetas, TGO/TGP, LDH, creatinina, ácido úrico.","PA ≥ 160/110 mmHg: hidralazina 5 mg EV ou nifedipino 10 mg VO, repetindo conforme protocolo.","Sinais de gravidade ou iminência de eclâmpsia: sulfato de magnésio (Zuspan: 4 g EV em 20 min + 1 g/h).","Encaminhar à maternidade de referência para avaliação obstétrica e fetal."]},
// ---------------- SAÚDE MENTAL / TÓXICO ----------------
{id:"ansied", n:"Crise de ansiedade / pânico", c:"Saúde mental / tóxico", dec:null, ori:["c_ansied"],
 S:"Paciente refere episódio súbito de medo intenso há ___ minutos, com palpitações, falta de ar, formigamento em extremidades e sensação de morte iminente. Refere episódios semelhantes ___ e estressor recente ___. Nega dor torácica em aperto, síncope, uso de drogas, ideação suicida.",
 O:{GERAL:"BEG, LOTE, ansioso, taquipneico, corado, acianótico, afebril."},
 A:["HD 1: Ataque de pânico / crise de ansiedade (CID F41.0)","DD: SCA, arritmia, TEP, hipoglicemia, hipertireoidismo, intoxicação ou abstinência."],
 P:["Excluir causa orgânica conforme quadro: ECG, HGT.","Ambiente calmo, acolhimento e técnica de respiração lenta.","Clonazepam 0,5 mg VO ou diazepam 5 mg VO dose única se sintomas intensos.","Avaliar risco de suicídio.","Encaminhar à UBS/CAPS para seguimento e psicoterapia.","Retornar se dor no peito, desmaio ou piora."]},
{id:"etil", n:"Intoxicação alcoólica aguda", c:"Saúde mental / tóxico", dec:null, ori:[],
 S:"Paciente trazido por ___ após ingesta de bebida alcoólica há ___ horas, com sonolência e fala arrastada. Acompanhante nega trauma, convulsão, uso de outras substâncias ou medicamentos. Hálito etílico.",
 O:{GERAL:"REG, sonolento, desperta ao chamado, hálito etílico, corado, hidratado.", NEURO:"Glasgow ___, PIFR, sem déficits focais, sem sinais de trauma craniano."},
 A:["HD 1: Intoxicação alcoólica aguda (CID F10.0)","DD: hipoglicemia, TCE, intoxicação por outras substâncias, encefalopatia de Wernicke, infecção do SNC."],
 P:["HGT imediato; corrigir hipoglicemia.","Tiamina 100 mg EV/IM antes de soro glicosado.","Decúbito lateral, cabeceira elevada, vigilância de via aérea.","Hidratação EV se desidratado; ondansetrona se vômitos.","TC de crânio se trauma, déficit focal ou Glasgow que não melhora como esperado.","Observação até melhora do nível de consciência; alta com acompanhante."]},
// ---------------- NOVOS: trauma grave, obstetrícia, toxicologia, queimadura ----------------
{id:"politrauma", n:"Politrauma (ATLS — XABCDE)", c:"Trauma", dec:"tce", ori:[],
 S:"Paciente vítima de ___ (colisão auto / moto / atropelamento / queda de ___ m) há ___ minutos, trazido por ___ (SAMU / terceiros), ___ (com / sem) prancha e colar. Mecanismo: ___ (uso de cinto / capacete, ejeção, velocidade). Refere dor em ___. AMPLE: alergias ___, medicações ___ (anticoagulante ___), passado médico ___, última refeição ___, eventos ___.",
 O:{GERAL:null, NEURO:null, ACV:null, AR:null, ABDOME:null, OROSCOPIA:null, OTOSCOPIA:null, "CADEIAS CERVICAIS":null, PELE:null, MMII:null,
  "X HEMORRAGIA":"Sem hemorragia externa exsanguinante.",
  "A VIA AÉREA":"Pérvia, fala preservada. Restrição de movimento da coluna cervical com colar.",
  "B VENTILAÇÃO":"MV presente bilateralmente, expansibilidade simétrica, sem enfisema subcutâneo, traqueia centrada.",
  "C CIRCULAÇÃO":"Pulsos cheios, TEC < 2 s, sem sangramento ativo, pelve estável. E-FAST ___.",
  "D NEUROLÓGICO":"Glasgow 15 (O4 V5 M6), pupilas isocóricas e fotorreagentes, sem déficit focal. HGT ___.",
  "E EXPOSIÇÃO":"Exposto, ___ (escoriações / hematomas em ___), prevenção de hipotermia.",
  "EXAME SECUNDÁRIO":"Cabeça e face ___; coluna sem dor à palpação da linha média ___; tórax ___; abdome ___; pelve ___; membros ___; dorso (rolamento em bloco) ___."},
 A:["HD 1: Politraumatismo — vítima de ___ (CID T07)","HD 2: ___ (lesões identificadas)","DD: lesões ocultas — pneumotórax, hemotórax, lesão de víscera abdominal, fratura de pelve, TCE, lesão de coluna."],
 P:["Atendimento sequencial XABCDE com reavaliação após cada intervenção.","O2 suplementar, monitorização, 2 acessos venosos calibrosos; coleta de hemograma, tipagem, coagulograma, gasometria, lactato, β-hCG.","Hipotensão: cristaloide aquecido até 1 L e sangue precocemente (hipotensão permissiva se sem TCE); ácido tranexâmico 1 g EV em 10 min (até 3 h do trauma) se sangramento importante.","E-FAST, RX de tórax e pelve na sala; TC conforme estabilidade.","Analgesia (dipirona 1 g EV; opioide se dor intensa); profilaxia antitetânica se ferimentos.","Manter restrição de movimento da coluna até avaliação (NEXUS/Canadian C-Spine).","Regulação para centro de trauma; reavaliação contínua."]},
{id:"queim", n:"Queimadura", c:"Trauma", dec:null, ori:[],
 S:"Paciente refere queimadura por ___ (líquido quente / chama / elétrica / química) há ___ horas, em ___. ___ (Ambiente fechado / exposição a fumaça). Nega rouquidão, tosse com fuligem, dispneia ou perda de consciência. Situação vacinal antitetânica ___.",
 O:{PELE:"Queimadura de ___ grau (2º grau superficial: bolhas, leito rosado, doloroso / profundo: leito pálido, menos doloroso / 3º grau: branca ou marrom, indolor) em ___, superfície corporal queimada estimada em ___% (regra dos 9 / palma da mão = 1%). ___ (Lesões circunferenciais)."},
 A:["HD 1: Queimadura de ___ grau por ___ em ___ — ___% de SCQ (CID T30.0)","DD: lesão inalatória associada, intoxicação por CO, maus-tratos (padrão incompatível)."],
 P:["Interromper o processo: resfriar com água corrente em temperatura ambiente por 20 minutos (não usar gelo); retirar adornos.","Analgesia: dipirona 1 g EV + morfina se dor intensa.","Limpeza com SF 0,9% e sabão neutro; bolhas grandes ou rotas: desbridar; curativo com sulfadiazina de prata 1% (exceto face) ou curativo não aderente.","SCQ > 20% (2º/3º grau) no adulto: Ringer lactato 2 mL × kg × %SCQ em 24 h (metade nas primeiras 8 h a partir da queimadura), meta de diurese 0,5 mL/kg/h.","Profilaxia antitetânica conforme esquema; sem antibiótico profilático.","Encaminhar ao centro de queimados se SCQ > 20%, 3º grau > 5%, face, mãos, pés, genitais ou articulações, elétrica, química, inalatória ou circunferencial.","Alta (pequena queimadura): curativo a cada 24–48 h na UBS; retornar se febre, secreção ou piora da dor."]},
{id:"intox", n:"Intoxicação exógena (medicamentosa)", c:"Saúde mental / tóxico", dec:null, ori:[],
 S:"Paciente trazido por ___ após ingestão de ___ (substância), quantidade estimada ___, há ___ horas, ___ (intencional / acidental). Refere ___ (sonolência / náuseas / vômitos). Nega ingestão de outras substâncias ___. Embalagem ___ (trazida / não trazida).",
 O:{GERAL:"___ (BEG / REG), ___ (sonolento / agitado), corado, hidratado.", NEURO:"Glasgow ___, pupilas ___ (mióticas / midriáticas), ___ (sem déficits focais).", PELE:"___ (secura de pele e mucosas / sudorese / sialorreia)."},
 A:["HD 1: Intoxicação exógena por ___ — ingestão ___ (CID T50.9)","DD: síndrome tóxica ___ (anticolinérgica, colinérgica, simpaticomimética, opioide, sedativo-hipnótica); TCE; hipoglicemia; infecção do SNC."],
 P:["Contato com o CIATox (0800 722 6001) para orientação específica.","ABC, monitorização, HGT, ECG (QRS e QT), acesso venoso.","Carvão ativado 1 g/kg VO/SNG se até 1 h da ingestão, via aérea protegida e substância adsorvível.","Exames: eletrólitos, função renal e hepática, gasometria, paracetamol sérico se disponível (ingestão desconhecida), β-hCG.","Antídotos conforme o agente (ex.: naloxona para opioide; N-acetilcisteína para paracetamol; flumazenil não usar de rotina).","Ingestão intencional: avaliação de risco de suicídio, vigilância contínua e encaminhamento ao CAPS/psiquiatria; notificação compulsória (violência autoprovocada).","Observação ou internação conforme agente e evolução."]},
{id:"sanggest", n:"Sangramento na gestação", c:"Gestante", dec:null, ori:["g0"],
 S:"Gestante de ___ semanas (G__P__A__), DUM ___, refere sangramento vaginal ___ (em pequena / moderada / grande quantidade) há ___ horas, ___ (com / sem) cólicas em baixo ventre. Nega perda de líquido, febre ou trauma. Movimentos fetais ___ (se > 20 semanas). Tipagem sanguínea ___.",
 O:{ABDOME:"___ (útero compatível com IG / não palpável), ___ (indolor / doloroso), sem sinais de irritação peritoneal.", "OBSTÉTRICO":"AU ___ cm, BCF ___ bpm (se > 12 semanas com sonar), tônus uterino ___. Especular: sangramento ___ proveniente do orifício externo, colo ___ (fechado / pérvio). Toque: ___ (evitar toque se > 20 semanas até excluir placenta prévia)."},
 A:["HD 1: Sangramento na gestação de ___ semanas — ___ (ameaça de aborto / aborto em curso / descolamento de placenta / placenta prévia) (CID O20.0 se < 20 semanas / O46.9 se > 20 semanas)","DD: gravidez ectópica (1º trimestre), doença trofoblástica, lesão de colo, DPP, placenta prévia, rotura uterina."],
 P:["Avaliar estabilidade hemodinâmica; 2 acessos e cristaloide se instável.","Hemograma, tipagem ABO/Rh, β-hCG quantitativo (1º trimestre), coagulograma se sangramento importante.","USG obstétrica/transvaginal (localização da gestação e vitalidade; placenta).","Rh negativo: imunoglobulina anti-D conforme protocolo.","1º trimestre com gestação tópica e colo fechado: repouso relativo, analgesia (paracetamol), retorno se aumento do sangramento ou dor.","> 20 semanas ou sangramento importante: encaminhar à maternidade de referência com urgência."]},
{id:"tpgest", n:"Contrações / trabalho de parto", c:"Gestante", dec:null, ori:["g0","g1"],
 S:"Gestante de ___ semanas (G__P__A__), pré-natal com ___ consultas, refere contrações dolorosas há ___ horas, ___ em 10 minutos, ___ (com / sem) perda de líquido ou sangramento. Movimentos fetais presentes. Nega cefaleia, escotomas, epigastralgia ou febre. Tipagem ___, sorologias ___.",
 O:{ABDOME:"Gravídico, útero compatível com IG.", "OBSTÉTRICO":"AU ___ cm, BCF ___ bpm, dinâmica uterina: ___ contrações de ___ s em 10 minutos, tônus normal. Toque: colo ___ (posição, consistência), dilatação ___ cm, apagamento ___%, apresentação ___, bolsa ___ (íntegra / rota)."},
 A:["HD 1: Gestação de ___ semanas em ___ (trabalho de parto fase ___ / falso trabalho de parto / trabalho de parto prematuro) (CID O80.9 a termo / O60.0 prematuro / O47.9 falso trabalho de parto)","DD: falso trabalho de parto, ITU, DPP (dor contínua, hipertonia, sangramento), rotura prematura de membranas."],
 P:["Avaliar vitalidade fetal (BCF durante e após a contração) e sinais vitais maternos.","Trabalho de parto ativo ou bolsa rota: encaminhar à maternidade de referência (transporte com equipe se período expulsivo iminente).","Prematuro (< 37 semanas): contato com a maternidade/regulação; corticoide antenatal e tocolítico conforme orientação obstétrica.","Bolsa rota > 18 h ou GBS desconhecido em prematuro: profilaxia para estreptococo do grupo B conforme protocolo.","Falso trabalho de parto: orientar sinais de alarme (contrações regulares, perda de líquido, sangramento, diminuição dos movimentos) e retorno."]},
// ================= PEDIATRIA =================
{id:"pfssl", ped:1, n:"Febre sem sinais localizatórios", c:"Pediatria — geral", dec:null, ori:["p0","p11"],
 S:"Mãe refere febre aferida de até ___ °C há ___ horas, com boa resposta ao antitérmico; criança ativa entre os picos, aceitando dieta e líquidos, diurese preservada. Nega tosse, coriza, vômitos, diarreia, exantema, convulsão, choro à micção ou sonolência. Vacinação ___ (em dia).",
 O:{},
 A:["HD 1: Febre sem sinais localizatórios (CID R50.9)","DD: infecção viral, ITU, bacteremia oculta, pneumonia oculta, doença de Kawasaki (febre ≥ 5 dias)."],
 P:[...ANTIT_PED,"< 3 meses (ou < 1 mês): avaliação hospitalar com hemograma, PCR/procalcitonina, EAS e urocultura, hemocultura e LCR conforme idade.","3–36 meses, BEG e vacinação completa: EAS e urocultura (ITU é a principal causa bacteriana); hemograma se febre ≥ 39 °C sem foco.","Reavaliação em 24–48 h.","Retornar se criança molinha, difícil de acordar, manchas roxas, dificuldade para respirar, vômitos de tudo ou febre por mais de 3 dias."]},
{id:"pivas", ped:1, n:"IVAS / resfriado (criança)", c:"Pediatria — respiratório", dec:null, ori:["p1"],
 S:"Mãe refere coriza, obstrução nasal e tosse há ___ dias, febre baixa ___. Aceitando dieta e líquidos. Nega cansaço, chiado, gemência, recusa alimentar, otalgia ou vômitos.",
 O:{OROSCOPIA:"Orofaringe levemente hiperemiada, sem exsudato.", "RINOSCOPIA":"Secreção nasal hialina."},
 A:["HD 1: Infecção de vias aéreas superiores — resfriado comum (CID J00)","DD: rinite alérgica, sinusite, OMA, bronquiolite inicial."],
 P:["Lavagem nasal com soro fisiológico várias vezes ao dia, principalmente antes das mamadas e do sono.",...ANTIT_PED.slice(0,2),"Hidratação e manter aleitamento.","Não usar descongestionante nem xarope para tosse em menores de 2 anos; sem indicação de antibiótico.","Retornar se respiração rápida ou com esforço, febre > 3 dias, dor de ouvido, recusa alimentar ou prostração."]},
{id:"poma", ped:1, n:"Otite média aguda", c:"Pediatria — respiratório", dec:null, ori:["p6"],
 S:"Mãe refere otalgia ___ / irritabilidade e choro ao deitar há ___ dias, com febre de até ___ °C, após quadro de resfriado. Nega otorreia, edema atrás da orelha ou vômitos.",
 O:{OTOSCOPIA:"Membrana timpânica ___ hiperemiada e abaulada, opaca, sem perfuração. Contralateral sem alterações.", "RETROAURICULAR":"Sem edema ou dor à palpação da mastoide."},
 A:["HD 1: Otite média aguda ___ (CID H66.9)","DD: otite média serosa, otite externa, mastoidite."],
 P:["Amoxicilina 250 mg/5 mL: {ml:45:1500:50} VO de 12/12 h (80–90 mg/kg/dia) por 10 dias (< 2 anos) ou 5–7 dias (≥ 2 anos).","≥ 2 anos, unilateral, sem otorreia e sintomas leves: pode-se optar por observação vigilante por 48–72 h com analgesia.",...ANTIT_PED,"Retornar se febre ou dor após 48–72 h de tratamento, edema atrás da orelha ou prostração."]},
{id:"pfaring", ped:1, n:"Faringoamigdalite (criança)", c:"Pediatria — respiratório", dec:null, ori:["p7"],
 S:"Mãe refere dor de garganta há ___ dias, febre de até ___ °C e dificuldade para engolir. Nega tosse, coriza, conjuntivite, sialorreia, voz abafada ou dificuldade para abrir a boca.",
 O:{OROSCOPIA:"Orofaringe hiperemiada, amígdalas hipertróficas com exsudato, ___ (petéquias em palato), sem abaulamento periamigdaliano.", LINFONODOS:"Linfonodos cervicais anteriores aumentados e dolorosos."},
 A:["HD 1: Faringoamigdalite aguda estreptocócica provável — McIsaac ___ (CID J03.9)","DD: faringite viral (adenovírus, EBV), herpangina, abscesso periamigdaliano. Menores de 3 anos: estreptococo raro."],
 P:["Amoxicilina 250 mg/5 mL: {ml:25:500:50} VO de 12/12 h por 10 dias, ou penicilina G benzatina IM dose única (600.000 UI se < 27 kg; 1.200.000 UI se ≥ 27 kg).",...ANTIT_PED,"Alimentos frios e pastosos; pode voltar à escola 24 h após iniciar o antibiótico.","Retornar se dificuldade para engolir saliva, voz abafada, falta de ar ou febre após 48 h de antibiótico."]},
{id:"pbronq", ped:1, n:"Bronquiolite viral aguda", c:"Pediatria — respiratório", dec:null, ori:["p4"],
 S:"Mãe refere que o lactente de ___ meses apresenta coriza há ___ dias, evoluindo com tosse, chiado e cansaço há ___ dias. Aceitando ___ % das mamadas, diurese presente. Nega apneia, cianose, gemência ou febre alta persistente. Prematuridade / cardiopatia ___.",
 O:{AR:"Taquipneico, MV presente com sibilos e estertores finos difusos, tiragem subcostal ___ (leve), sem batimento de asa nasal ou gemência.", GERAL:"BEG, ativo, corado, hidratado, acianótico."},
 A:["HD 1: Bronquiolite viral aguda (CID J21.9)","DD: lactente sibilante/asma, pneumonia, coqueluche, cardiopatia congênita, aspiração de corpo estranho."],
 P:["Lavagem nasal com soro fisiológico e aspiração antes das mamadas; mamadas menores e mais frequentes; cabeceira elevada.","Oxigênio se SpO2 < 90–92%.","Não usar broncodilatador, corticoide ou nebulização de rotina (AAP/SBP).",...ANTIT_PED.slice(0,1),"Internar se SpO2 < 92%, desconforto moderado/grave, apneia, aceitação < 50% da dieta, < 3 meses ou prematuro < 6 meses, cardiopatia.","Retornar se respiração rápida ou com esforço, pausas respiratórias, lábios roxos ou recusa das mamadas."]},
{id:"pasma", ped:1, n:"Crise de asma (criança)", c:"Pediatria — respiratório", dec:null, ori:["p5"],
 S:"Mãe refere tosse, chiado e cansaço há ___ horas, após ___ (resfriado / exposição). Usou salbutamol ___ vezes. Fala frases ___. Nega cianose, sonolência ou internações em UTI.",
 O:{AR:"MV presente com sibilos expiratórios difusos, tiragem ___ (intercostal leve), FR ___ irpm. PRAM ___."},
 A:["HD 1: Asma — exacerbação ___ (leve / moderada / grave) (CID J45.9)","DD: bronquiolite (< 2 anos), pneumonia, corpo estranho, anafilaxia."],
 P:["Salbutamol spray 100 mcg com espaçador (e máscara se < 4 anos): ≤ 5 anos 2–4 jatos (grave 4–6); > 5 anos 4–6 jatos (grave 6–10), a cada 20 minutos na 1ª hora.","Moderada ou grave: ipratrópio junto, até 3 vezes (< 4 anos 10–20 gotas; ≥ 4 anos 20–40 gotas).","Prednisolona 3 mg/mL: {ml:1:40:3} VO 1x/dia por 3–5 dias (1–2 mg/kg/dia; máx 20 mg < 2 anos, 30 mg 2–5 anos, 40 mg ≥ 6 anos).","Oxigênio se SpO2 < 92%; alvo 92–95%.","Alta: salbutamol 2–4 jatos de 4/4 h por 48 h e depois se necessário; corticoide até o fim; revisar técnica e tratamento de manutenção.","Internar se SpO2 < 92% ou sem resposta após 1 hora."]},
{id:"ppneu", ped:1, n:"Pneumonia (criança)", c:"Pediatria — respiratório", dec:null, ori:["p11"],
 S:"Mãe refere febre de até ___ °C há ___ dias, tosse produtiva e cansaço. Aceitando ___ da dieta. Nega cianose, gemência, convulsão ou sonolência.",
 O:{AR:"Taquipneico (FR ___ irpm), MV diminuído em base ___ com estertores crepitantes, tiragem subcostal ___.", GERAL:"REG, ativo, corado, hidratado, febril."},
 A:["HD 1: Pneumonia adquirida na comunidade (CID J18.9)","DD: bronquiolite, asma, pneumonia atípica (> 5 anos), coqueluche, corpo estranho."],
 P:["RX de tórax se dúvida diagnóstica, gravidade ou falha terapêutica.","Menor de 2 meses: internar, antibiótico EV.","Amoxicilina 250 mg/5 mL: {ml:25:2000:50} VO de 12/12 h (50 mg/kg/dia, SBP) por 5–7 dias. Vacina atrasada, antibiótico recente ou creche: 80–90 mg/kg/dia.",...ANTIT_PED.slice(0,2),"Internar se < 3–6 meses, SpO2 < 92%, desconforto moderado/grave, toxemia, recusa alimentar ou desidratação.","Reavaliação em 48–72 h; retornar se respiração com esforço, lábios roxos ou piora."]},
{id:"pcrupe", ped:1, n:"Laringite viral (crupe)", c:"Pediatria — respiratório", dec:null, ori:["p8"],
 S:"Mãe refere tosse rouca (\"de cachorro\"), rouquidão e ruído ao respirar iniciados há ___ horas, pior à noite, após quadro de coriza. Nega sialorreia, dificuldade para engolir, febre alta ou engasgo.",
 O:{AR:"Estridor inspiratório ___ (apenas à agitação / em repouso), tiragem ___, MV presente bilateralmente. Westley ___."},
 A:["HD 1: Laringotraqueíte viral aguda (crupe) — ___ (leve / moderada / grave) (CID J05.0)","DD: epiglotite, traqueíte bacteriana, corpo estranho, abscesso retrofaríngeo, anafilaxia."],
 P:["Manter a criança calma, no colo.","Dexametasona {mg:0.6:10} VO/IM dose única (0,15–0,6 mg/kg).","Estridor em repouso: adrenalina 1 mg/mL — {v:0.5:5} em nebulização (0,5 mL/kg, máx 5 mL), observar 2–4 h.","Oxigênio se SpO2 < 92%.","Alta se sem estridor em repouso; retornar se barulho ao respirar em repouso, esforço respiratório, lábios roxos ou baba."]},
{id:"pgeca", ped:1, n:"Diarreia aguda / GECA (criança)", c:"Pediatria — outros", dec:null, ori:["p2","p3"],
 S:"Mãe refere ___ evacuações líquidas e ___ vômitos nas últimas 24 horas, iniciados há ___ dias, com febre baixa. Aceitando líquidos, diurese ___. Nega sangue nas fezes, sonolência, dor abdominal intensa ou distensão.",
 O:{HIDRATAÇÃO:"___ (hidratado — mucosas úmidas, lágrimas presentes, TEC < 2 s / desidratado: mucosas secas, olhos encovados, sinal da prega ___).", ABDOME:"Plano, flácido, RHA aumentados, indolor, sem distensão ou massas."},
 A:["HD 1: Diarreia aguda — gastroenterite ___ (sem desidratação / com desidratação) (CID A09)","DD: ITU, otite, invaginação intestinal, apendicite, intolerância alimentar."],
 P:["Sem desidratação (Plano A): SRO após cada evacuação (< 1 ano 50–100 mL; 1–10 anos 100–200 mL), manter alimentação e aleitamento.","Com desidratação (Plano B): SRO {v:50:2000} a {v:100:4000} em 4–6 horas na unidade, reavaliando.","Ondansetrona {mg:0.15:4} VO dose única se vômitos (> 6 meses).","Zinco: < 6 meses 10 mg/dia; ≥ 6 meses 20 mg/dia, por 10–14 dias.",...ANTIT_PED.slice(0,1),"Antibiótico apenas se disenteria com comprometimento do estado geral.","Retornar se sangue nas fezes, vômitos de tudo, sonolência, olhos fundos, pouca urina ou febre alta."]},
{id:"pitu", ped:1, n:"ITU febril (criança)", c:"Pediatria — outros", dec:null, ori:["p0"],
 S:"Mãe refere febre de até ___ °C há ___ dias, associada a ___ (choro à micção / urina com odor forte / irritabilidade / vômitos). Aceitando dieta. Nega tosse, coriza, diarreia ou exantema.",
 O:{ABDOME:"Plano, flácido, RHA presentes, ___ (dor à palpação suprapúbica / flancos), sem massas.", "GENITÁLIA":"Sem alterações, sem fimose patológica / sinéquias ___."},
 A:["HD 1: Infecção do trato urinário febril / pielonefrite (CID N39.0)","DD: febre sem sinais localizatórios, vulvovaginite, gastroenterite."],
 P:["EAS e urocultura colhidos por sondagem vesical ou punção suprapúbica (sem controle esfincteriano) antes do antibiótico.","Cefalexina 250 mg/5 mL: {ml:25:1000:50} VO de 6/6 h por 7–10 dias, ajustar pela cultura.",...ANTIT_PED.slice(0,2),"< 2 meses, toxemia, vômitos ou desidratação: internação e ceftriaxona EV.","USG de rins e vias urinárias após o 1º episódio febril em < 2 anos.","Reavaliação em 48 h."]},
{id:"pconv", ped:1, n:"Convulsão febril", c:"Pediatria — outros", dec:null, ori:["p10"],
 S:"Mãe refere que a criança de ___ meses apresentou crise convulsiva tônico-clônica generalizada com duração de ___ minutos durante febre de ___ °C, seguida de sonolência com recuperação completa. Episódio único em 24 h. Nega trauma, vômitos em jato, rigidez de nuca. Convulsões prévias / história familiar ___. Vacinação em dia.",
 O:{NEURO:"Ativo e reativo após o período pós-ictal, sem déficits focais, sem sinais meníngeos, fontanela normotensa (se lactente)."},
 A:["HD 1: Convulsão febril simples (CID R56.0) — foco febril: ___","DD: meningite/encefalite, convulsão febril complexa, epilepsia, distúrbio hidroeletrolítico."],
 P:["Crise > 5 minutos: midazolam {mg:0.2:10} IM/intranasal ou diazepam 0,5 mg/kg via retal.",...ANTIT_PED.slice(0,2),"Investigar e tratar o foco da febre; o antitérmico não previne nova crise.","Punção lombar se sinais meníngeos, < 12 meses com vacinação incompleta ou uso prévio de antibiótico.","Crise complexa (focal, > 15 min ou repetida em 24 h): internação e investigação.","Orientar os pais sobre conduta na crise e bom prognóstico."]},
{id:"pexant", ped:1, n:"Exantema viral", c:"Pediatria — outros", dec:null, ori:["p11"],
 S:"Mãe refere manchas avermelhadas no corpo há ___ dias, iniciadas em ___, após ___ dias de febre. Criança ativa. Nega petéquias, prurido intenso, edema de lábios, conjuntivite, descamação de mãos/pés ou febre > 5 dias.",
 O:{PELE:"Exantema maculopapular ___ em ___, que desaparece à digitopressão, sem petéquias ou vesículas."},
 A:["HD 1: Exantema viral inespecífico (CID B09)","DD: exantema súbito, eritema infeccioso, sarampo (notificar), rubéola, dengue, escarlatina, Kawasaki, farmacodermia, meningococcemia (petéquias)."],
 P:[...ANTIT_PED.slice(0,2),"Hidratação; anti-histamínico se prurido.","Suspeita de sarampo ou rubéola: notificação imediata e isolamento.","Retornar imediatamente se manchas roxas que não somem à pressão, prostração, vômitos, dificuldade para respirar ou febre > 5 dias."]},
{id:"pconj", ped:1, n:"Conjuntivite (criança)", c:"Pediatria — outros", dec:null, ori:["p9"],
 S:"Mãe refere olho vermelho ___ com secreção ___ há ___ dias, sem dor intensa ou alteração visual. Nega febre, edema palpebral importante ou trauma.",
 O:{"OLHOS":"Hiperemia conjuntival ___, secreção ___, sem edema ou eritema periorbitário, córnea transparente."},
 A:["HD 1: Conjuntivite aguda ___ (CID H10.9)","DD: celulite periorbitária, corpo estranho, conjuntivite neonatal (< 28 dias — encaminhar)."],
 P:["Limpeza com soro fisiológico e gaze, de dentro para fora.","Bacteriana: tobramicina colírio 1 gota de 6/6 h por 7 dias.","Higiene das mãos; afastamento da creche enquanto houver secreção.","Recém-nascido, edema/vermelhidão ao redor do olho ou baixa visual: encaminhar."]},
{id:"ptce", ped:1, n:"TCE leve (criança — PECARN)", c:"Pediatria — outros", dec:"tce", ori:["p11"],
 S:"Mãe refere queda de ___ (altura de ___ m) há ___ horas, com trauma em região ___, chorou imediatamente. Nega perda de consciência, vômitos, sonolência, convulsão ou alteração do comportamento.",
 O:{NEURO:"Glasgow 15, ativo e reativo, comportamento habitual, PIFR, sem déficits focais, fontanela normotensa (se lactente). Sem sinais de fratura de base de crânio.", "CABEÇA":"___ (hematoma em região ___ / sem hematoma), sem afundamento palpável."},
 A:["HD 1: Traumatismo cranioencefálico leve (CID S06.0)","DD: fratura de crânio, hematoma intracraniano, maus-tratos (mecanismo incompatível)."],
 P:["Regra PECARN: < 2 anos — TC se Glasgow < 15, alteração mental ou fratura palpável; observar se hematoma não frontal, perda de consciência ≥ 5 s, mecanismo grave ou comportamento alterado. ≥ 2 anos — TC se Glasgow < 15, alteração mental ou sinais de fratura de base; observar se vômitos, perda de consciência, mecanismo grave ou cefaleia intensa.","Conduta: ___ (alta / observação 4–6 h / TC).",...ANTIT_PED.slice(0,1),"Alta com observação por 24 h: retornar se vômitos repetidos, sonolência, irritabilidade, convulsão ou alteração da marcha."]},
{id:"pdengue", ped:1, n:"Dengue (criança)", c:"Pediatria — outros", dec:"dengue", ori:["p11"],
 S:"Mãe refere febre alta há ___ dias, com prostração, cefaleia, dor no corpo e ___ (exantema). Aceitando líquidos, diurese preservada. Nega dor abdominal intensa, vômitos persistentes, sangramentos, sonolência ou irritabilidade.",
 O:{PELE:"___ (exantema maculopapular / sem exantema), sem petéquias; prova do laço ___.", ABDOME:"Plano, flácido, indolor, sem hepatomegalia."},
 A:["HD 1: Dengue — grupo ___ (CID A90)","DD: outras arboviroses, exantema viral, influenza, meningococcemia."],
 P:["Classificação pelo Ministério da Saúde (painel ao lado).","Hidratação oral (até 10 kg: 130 mL/kg/dia; 10–20 kg: 100 mL/kg/dia; > 20 kg: 80 mL/kg/dia), 1/3 com SRO.",...ANTIT_PED.slice(0,2),"Evitar AAS e AINE (não usar ibuprofeno).","Retorno imediato se sinal de alarme e reavaliação no dia em que a febre ceder; notificação."]},
{id:"pestom", ped:1, n:"Gengivoestomatite herpética", c:"Pediatria — outros", dec:null, ori:["p11"],
 S:"Mãe refere febre há ___ dias, recusa alimentar, salivação e feridas na boca. Aceitando líquidos frios ___, diurese ___. Nega vômitos ou sonolência.",
 O:{OROSCOPIA:"Gengivas edemaciadas e sangrantes, vesículas e úlceras em mucosa oral, língua e lábios.", HIDRATAÇÃO:"Mucosas ___, lágrimas presentes."},
 A:["HD 1: Gengivoestomatite herpética primária (CID B00.2)","DD: herpangina, doença mão-pé-boca, estomatite aftosa, Stevens-Johnson."],
 P:["Aciclovir 200 mg/5 mL: {ml:15:200:40} VO 5x/dia por 7 dias (se até 72–96 h do início).",...ANTIT_PED.slice(0,2),"Alimentos e líquidos frios, pastosos e não ácidos.","Internar se desidratação ou recusa total de líquidos.","Retornar se não aceitar líquidos, urinar pouco ou piora."]},
{id:"pconst", ped:1, n:"Constipação (criança)", c:"Pediatria — outros", dec:null, ori:[],
 S:"Mãe refere evacuações a cada ___ dias, com fezes endurecidas, dor e esforço ao evacuar, ___ (sangue rutilante no papel). Nega vômitos, distensão importante, febre ou atraso na eliminação de mecônio.",
 O:{ABDOME:"Levemente distendido, fezes palpáveis em QIE, indolor, sem massas anômalas.", "REGIÃO PERIANAL":"___ (fissura anal às ___ h / sem alterações)."},
 A:["HD 1: Constipação intestinal funcional (CID K59.0)","DD: doença de Hirschsprung, hipotireoidismo, APLV, alterações anorretais."],
 P:["Macrogol (PEG 3350) 0,4–0,8 g/kg/dia ({gk:0.4:17} a {gk:0.8:17} por dia), ajustar até fezes pastosas diárias.","Aumentar fibras e água; treino de toalete após refeições.","Fecaloma: desimpactação com PEG 1–1,5 g/kg/dia por 3–6 dias.","Encaminhar à pediatria/gastro se sinais de alarme ou refratária."]},
{id:"pimpet", ped:1, n:"Impetigo", c:"Pediatria — outros", dec:null, ori:[],
 S:"Mãe refere feridas com crostas amareladas em ___ há ___ dias, com prurido, que se espalharam. Nega febre ou prostração.",
 O:{PELE:"Lesões erosadas com crostas melicéricas em ___, ___ lesões, sem celulite perilesional."},
 A:["HD 1: Impetigo ___ (CID L01.0)","DD: herpes simples, dermatite atópica infectada, escabiose infectada."],
 P:["Limpeza com água e sabão e remoção das crostas.","Lesões localizadas: mupirocina 2% pomada 3x/dia por 5 dias.","Extenso ou bolhoso: cefalexina 250 mg/5 mL: {ml:12.5:500:50} VO de 6/6 h por 7 dias.","Unhas curtas; afastamento da creche até 24 h de antibiótico.","Retornar se febre, piora ou urina escura."]}
];

// ===== RECEITA SUGERIDA POR MODELO (só é gerada após confirmação) =====
// [nome, via, posologia, quantidade, "a" = antimicrobiano (2 vias)]
const RXI = {
 dip:["Dipirona 1 g comprimido","Uso oral","Tomar 1 comprimido de 6/6 horas se dor ou febre.","10 comprimidos"],
 ibu:["Ibuprofeno 600 mg comprimido","Uso oral","Tomar 1 comprimido de 8/8 horas, após as refeições, por 5 dias.","15 comprimidos"],
 sfn:["Soro fisiológico 0,9% (nasal)","Uso nasal","Lavar cada narina com 5 a 10 mL, 4 vezes ao dia.","1 frasco"],
 ond:["Ondansetrona 8 mg comprimido orodispersível","Uso oral","Dissolver 1 comprimido na língua de 8/8 horas se náuseas ou vômitos.","10 comprimidos"],
 sal:["Salbutamol 100 mcg spray","Uso inalatório","Inalar 2 a 4 jatos com espaçador até de 4/4 horas se falta de ar ou chiado.","1 frasco"],
 pred40:["Prednisona 20 mg comprimido","Uso oral","Tomar 2 comprimidos (40 mg) pela manhã, após o café, por 5 dias.","10 comprimidos"],
 sro:["Sais para reidratação oral (SRO)","Uso oral","Diluir 1 envelope em 1 litro de água filtrada; beber aos poucos após cada evacuação ou vômito.","5 envelopes"],
 buscop:["Butilbrometo de escopolamina 10 mg + dipirona 250 mg comprimido","Uso oral","Tomar 1 a 2 comprimidos de 8/8 horas se cólica.","10 comprimidos"],
 ciclo:["Ciclobenzaprina 5 mg comprimido","Uso oral","Tomar 1 comprimido à noite por até 7 dias.","7 comprimidos"],
 tans:["Tansulosina 0,4 mg cápsula","Uso oral","Tomar 1 cápsula ao dia por até 28 dias.","30 cápsulas"],
 parac:["Paracetamol 750 mg comprimido","Uso oral","Tomar 1 comprimido de 6/6 horas se dor ou febre.","10 comprimidos"],
 dimen:["Dimenidrinato 50 mg comprimido","Uso oral","Tomar 1 comprimido de 8/8 horas se tontura ou náuseas, por no máximo 3 dias.","9 comprimidos"],
 // pediatria (dose pelo peso digitado)
 pdip:["Dipirona 500 mg/mL gotas","Uso oral","Dar {gtv:15:1000:25} de 6/6 horas se febre ou dor.","1 frasco"],
 ppar:["Paracetamol 200 mg/mL gotas","Uso oral","Dar {gtv:13.3:466:13.3} de 6/6 horas se febre ou dor (alternativa à dipirona).","1 frasco"],
 pibu:["Ibuprofeno 50 mg/mL gotas","Uso oral","Dar {gtv:10:200:5} de 8/8 horas se dor ou febre persistente (≥ 6 meses).","1 frasco"],
 psfn:["Soro fisiológico 0,9% (nasal)","Uso nasal","Pingar ou lavar cada narina várias vezes ao dia, principalmente antes das mamadas e do sono.","1 frasco"],
 psro:["Sais para reidratação oral (SRO)","Uso oral","Diluir 1 envelope em 1 litro de água filtrada; oferecer após cada evacuação (< 1 ano: 50–100 mL; 1–10 anos: 100–200 mL).","5 envelopes"]
};
const SP_RX = {
 dtat:[RXI.ibu,RXI.dip],
 ivas:[RXI.dip,RXI.sfn],
 gripe:[["Oseltamivir 75 mg cápsula","Uso oral","Tomar 1 cápsula de 12/12 horas por 5 dias.","10 cápsulas","a"],RXI.dip],
 sinus:[["Amoxicilina 875 mg comprimido","Uso oral","Tomar 1 comprimido de 12/12 horas por 7 dias.","14 comprimidos","a"],["Budesonida 32 mcg spray nasal","Uso nasal","Aplicar 2 jatos em cada narina 1 vez ao dia por 14 dias.","1 frasco"],RXI.sfn,RXI.dip],
 faring:[["Amoxicilina 500 mg cápsula","Uso oral","Tomar 1 cápsula de 8/8 horas por 10 dias.","30 cápsulas","a"],RXI.ibu,RXI.dip],
 otext:[["Ciprofloxacino + hidrocortisona solução otológica","Uso otológico","Aplicar 3 gotas no ouvido ___ de 12/12 horas por 7 dias.","1 frasco","a"],RXI.dip],
 omaad:[["Amoxicilina 500 mg cápsula","Uso oral","Tomar 1 cápsula de 8/8 horas por 7 dias.","21 cápsulas","a"],RXI.dip],
 pac:[["Amoxicilina 500 mg cápsula","Uso oral","Tomar 1 cápsula de 8/8 horas por 7 dias.","21 cápsulas","a"],RXI.dip],
 dpoc:[RXI.pred40,["Amoxicilina + clavulanato 875/125 mg comprimido","Uso oral","Tomar 1 comprimido de 12/12 horas por 5 dias.","10 comprimidos","a"],RXI.sal],
 asma:[RXI.pred40,RXI.sal,["Budesonida + formoterol 6/200 mcg (inalador)","Uso inalatório","Inalar 1 dose de 12/12 horas, enxaguar a boca após o uso.","1 frasco"]],
 bronqa:[RXI.dip],
 geca:[RXI.sro,RXI.ond,RXI.buscop],
 drge:[["Omeprazol 20 mg cápsula","Uso oral","Tomar 1 cápsula em jejum, 30 minutos antes do café, por 8 semanas.","56 cápsulas"],["Hidróxido de alumínio + hidróxido de magnésio suspensão","Uso oral","Tomar 10 mL após as refeições e ao deitar se azia.","1 frasco"]],
 dispep:[["Omeprazol 20 mg cápsula","Uso oral","Tomar 1 cápsula em jejum, 30 minutos antes do café, por 30 dias.","30 cápsulas"],["Hidróxido de alumínio + hidróxido de magnésio suspensão","Uso oral","Tomar 10 mL após as refeições se dor ou azia.","1 frasco"]],
 const:[["Lactulose 667 mg/mL xarope","Uso oral","Tomar 15 mL 1 vez ao dia; ajustar até fezes pastosas.","1 frasco"]],
 colbil:[RXI.buscop],
 hemor:[["Policresuleno + cinchocaína pomada","Uso tópico","Aplicar na região anal 2 a 3 vezes ao dia por 7 dias.","1 bisnaga"],RXI.dip],
 divert:[["Amoxicilina + clavulanato 875/125 mg comprimido","Uso oral","Tomar 1 comprimido de 12/12 horas por 7 dias.","14 comprimidos","a"],RXI.dip],
 cist:[["Nitrofurantoína 100 mg cápsula","Uso oral","Tomar 1 cápsula de 6/6 horas por 5 dias.","20 cápsulas","a"],["Fenazopiridina 200 mg comprimido","Uso oral","Tomar 1 comprimido de 8/8 horas por 2 dias se ardência.","6 comprimidos"]],
 pielo:[["Ciprofloxacino 500 mg comprimido","Uso oral","Tomar 1 comprimido de 12/12 horas por 7 dias.","14 comprimidos","a"],RXI.dip,RXI.ond],
 uretero:[RXI.tans,["Diclofenaco sódico 50 mg comprimido","Uso oral","Tomar 1 comprimido de 8/8 horas, após as refeições, por 5 dias.","15 comprimidos"],RXI.dip],
 retur:[RXI.tans],
 enxaq:[["Naproxeno 500 mg comprimido","Uso oral","Tomar 1 comprimido no início da crise; pode repetir após 12 horas.","6 comprimidos"],["Metoclopramida 10 mg comprimido","Uso oral","Tomar 1 comprimido se náuseas, até de 8/8 horas.","10 comprimidos"]],
 ceften:[RXI.dip,["Ibuprofeno 400 mg comprimido","Uso oral","Tomar 1 comprimido de 8/8 horas se dor, após as refeições.","10 comprimidos"]],
 vppb:[["Dimenidrinato 50 mg comprimido","Uso oral","Tomar 1 comprimido de 8/8 horas se náuseas, por no máximo 3 dias.","6 comprimidos"]],
 neurite:[RXI.dimen],
 lomb:[["Ibuprofeno 600 mg comprimido","Uso oral","Tomar 1 comprimido de 8/8 horas, após as refeições, por 7 dias.","21 comprimidos"],RXI.ciclo,RXI.dip],
 cerv:[RXI.ibu,RXI.ciclo],
 gota:[["Colchicina 0,5 mg comprimido","Uso oral","Tomar 2 comprimidos agora e 1 comprimido após 1 hora; depois 1 comprimido de 12/12 horas até a melhora.","20 comprimidos"]],
 celul:[["Cefalexina 500 mg cápsula","Uso oral","Tomar 1 cápsula de 6/6 horas por 7 dias.","28 cápsulas","a"],RXI.dip],
 absc:[["Cefalexina 500 mg cápsula","Uso oral","Tomar 1 cápsula de 6/6 horas por 7 dias.","28 cápsulas","a"],RXI.dip],
 urtic:[["Loratadina 10 mg comprimido","Uso oral","Tomar 1 comprimido 1 vez ao dia por 7 dias.","7 comprimidos"],RXI.pred40],
 conj:[["Tobramicina 0,3% colírio","Uso oftálmico","Pingar 1 gota no olho ___ de 4/4 horas por 7 dias.","1 frasco","a"]],
 zoster:[["Aciclovir 400 mg comprimido","Uso oral","Tomar 2 comprimidos (800 mg) 5 vezes ao dia por 7 dias.","70 comprimidos"],RXI.dip],
 dengue:[RXI.dip,RXI.sro],
 tce:[RXI.dip],
 entorse:[RXI.ibu,RXI.dip],
 fcc:[RXI.dip],
 mord:[["Amoxicilina + clavulanato 875/125 mg comprimido","Uso oral","Tomar 1 comprimido de 12/12 horas por 5 dias.","10 comprimidos","a"],RXI.dip],
 queim:[["Sulfadiazina de prata 1% creme","Uso tópico","Aplicar sobre a queimadura na troca do curativo, 1 vez ao dia.","1 bisnaga"],RXI.dip],
 itugest:[["Cefalexina 500 mg cápsula","Uso oral","Tomar 1 cápsula de 6/6 horas por 7 dias.","28 cápsulas","a"],RXI.parac],
 hiperem:[["Metoclopramida 10 mg comprimido","Uso oral","Tomar 1 comprimido 30 minutos antes das refeições se náuseas, até de 8/8 horas.","15 comprimidos"]],
 // pediatria
 pfssl:[RXI.pdip,RXI.ppar,RXI.pibu],
 pivas:[RXI.psfn,RXI.pdip],
 poma:[["Amoxicilina 250 mg/5 mL suspensão","Uso oral","Dar {mlv:45:1500:50} de 12/12 horas por 10 dias.","{fr:45:1500:50:2:10:150}","a"],RXI.pibu,RXI.pdip],
 pfaring:[["Amoxicilina 250 mg/5 mL suspensão","Uso oral","Dar {mlv:25:500:50} de 12/12 horas por 10 dias.","{fr:25:500:50:2:10:150}","a"],RXI.pdip],
 pbronq:[RXI.psfn,RXI.pdip],
 pasma:[["Prednisolona 3 mg/mL solução oral","Uso oral","Dar {mlv:1:40:3} 1 vez ao dia, pela manhã, por 5 dias.","{fr:1:40:3:1:5:60}"],["Salbutamol 100 mcg spray","Uso inalatório","Fazer 2 a 4 jatos com espaçador de 4/4 horas por 48 horas; depois, se chiado ou cansaço.","1 frasco"]],
 ppneu:[["Amoxicilina 250 mg/5 mL suspensão","Uso oral","Dar {mlv:25:2000:50} de 12/12 horas por 7 dias.","{fr:25:2000:50:2:7:150}","a"],RXI.pdip],
 pgeca:[RXI.psro,RXI.pdip],
 pitu:[["Cefalexina 250 mg/5 mL suspensão","Uso oral","Dar {mlv:25:1000:50} de 6/6 horas por 10 dias.","{fr:25:1000:50:4:10:100}","a"],RXI.pdip],
 pconv:[RXI.pdip,RXI.ppar],
 pexant:[RXI.pdip,RXI.ppar],
 pconj:[["Tobramicina 0,3% colírio","Uso oftálmico","Pingar 1 gota no olho ___ de 6/6 horas por 7 dias.","1 frasco","a"]],
 ptce:[RXI.pdip],
 pdengue:[RXI.pdip,RXI.ppar,RXI.psro],
 pestom:[["Aciclovir 200 mg/5 mL suspensão","Uso oral","Dar {mlv:15:200:40} 5 vezes ao dia por 7 dias.","1 frasco"],RXI.pdip],
 pconst:[["Macrogol 3350 (PEG) pó","Uso oral","Dissolver {gkv:0.4:17} em 120 mL de água ou suco, 1 vez ao dia; ajustar até fezes pastosas diárias.","1 frasco"]],
 pimpet:[["Mupirocina 2% pomada","Uso tópico","Aplicar nas lesões, após limpeza, 3 vezes ao dia por 5 dias.","1 bisnaga","a"]]
};
// ===== AJUSTES RÁPIDOS (liga/desliga linhas no texto) =====
const SP_AJ = [
 ["vom","Com vômitos",[["S","REFERE ___ EPISÓDIOS DE VÔMITOS."],["P","ONDANSETRONA 8 MG EV/VO SE NÁUSEAS OU VÔMITOS."]],[["S","MÃE REFERE ___ EPISÓDIOS DE VÔMITOS."],["P","ONDANSETRONA {mg:0.15:4} VO DOSE ÚNICA SE VÔMITOS (> 6 MESES)."]]],
 ["feb","Com febre",[["S","REFERE FEBRE AFERIDA DE ATÉ ___ °C."],["P","DIPIRONA 1 G EV/VO SE FEBRE."]],[["S","MÃE REFERE FEBRE AFERIDA DE ATÉ ___ °C."],["P","DIPIRONA 500 MG/ML: {gt:15:1000:25} VO SE FEBRE."]]],
 ["dor","Dor intensa",[["P","ANALGESIA: DIPIRONA 1 G EV; SE DOR INTENSA OU REFRATÁRIA, ASSOCIAR OPIOIDE CONFORME AVALIAÇÃO."]],null],
 ["idoso","Idoso / frágil",[["A","PACIENTE IDOSO: LIMIAR BAIXO PARA EXAMES COMPLEMENTARES E OBSERVAÇÃO."],["P","AJUSTAR DOSES À FUNÇÃO RENAL; EVITAR AINE, BENZODIAZEPÍNICOS E ANTI-HISTAMÍNICOS SEDATIVOS."]],null],
 ["gest","Gestante",[["S","GESTANTE DE ___ SEMANAS (G__P__A__)."],["P","MEDICAÇÕES CONFERIDAS QUANTO À SEGURANÇA NA GESTAÇÃO; EVITAR AINE (SOBRETUDO APÓS 20 SEMANAS)."]],null],
 ["alpen","Alérgico a penicilina",[["P","ALERGIA A PENICILINA: SUBSTITUIR BETALACTÂMICO POR ALTERNATIVA ADEQUADA AO QUADRO."]],[["P","ALERGIA A PENICILINA: SUBSTITUIR BETALACTÂMICO POR ALTERNATIVA ADEQUADA AO QUADRO (EX.: AZITROMICINA)."]]],
 ["obs","Observação na unidade",[["P","MANTER EM OBSERVAÇÃO NA UNIDADE E REAVALIAR APÓS MEDICAÇÃO."]],null],
 ["ret","Retorno 48–72 h",[["P","REAVALIAÇÃO EM 48–72 H OU ANTES SE PIORA."]],null],
 ["atest","Atestado",[["P","ATESTADO MÉDICO DE ___ DIAS."]],[["P","ATESTADO DE ACOMPANHANTE PARA O RESPONSÁVEL."]]],
 ["alarme","Sinais de alarme",[["P","ORIENTADOS SINAIS DE ALARME E RETORNO IMEDIATO SE PIORA."]],[["P","ORIENTADOS OS RESPONSÁVEIS QUANTO AOS SINAIS DE ALARME E RETORNO IMEDIATO SE PIORA."]]]
];

// ---------- Painel de decisão clínica (lado direito do SOAP) ----------
function spVit(){ const p=SP(), n=k=>{ const v=parseFloat(String(p.sv[k]||"").replace(",",".")); return isNaN(v)?null:v; };
  const pa=String(p.sv.pa||"").toUpperCase().match(/(\d{2,3})\s*[X\/]\s*(\d{2,3})/);
  return {pas:pa?+pa[1]:null, pad:pa?+pa[2]:null, fc:n("fc"), fr:n("fr"), sat:n("sat"), tax:n("tax"), hgt:n("hgt")}; }
const DC = (F,...k)=>k.filter(x=>F[x]).length;
const gt=(v,x)=>v!=null&&v>x, ge=(v,x)=>v!=null&&v>=x, lt=(v,x)=>v!=null&&v<x, le=(v,x)=>v!=null&&v<=x;
const LV={g:0,y:1,r:2};
const SP_DEC = {
 dt:{n:"Dor torácica", idade:1, ref:"SBC — SCA sem supra 2021 e IAM com supra; AHA/ACC Dor torácica 2021; HEART (Six et al., 2008).",
  g:[["Característica da dor",[["aperto","Aperto / pressão / peso"],["irrad","Irradia p/ MSE, mandíbula ou ombros"],["esforco","Desencadeada por esforço"],["repouso","Alivia com repouso / nitrato"],["nausea","Náusea / vômitos"],["sudor","Sudorese"],["disp","Dispneia associada"]]],
     ["Sugere outra causa",[["pontada","Pontada / piora ao respirar"],["palp","Reproduzida à palpação"],["dissec","Súbita, lancinante, irradia p/ dorso"],["perica","Melhora ao inclinar para frente"],["tep","Taquicardia + TVP / imobilização / hemoptise"]]],
     ["Fatores de risco",[["has","HAS"],["dm","DM"],["dlp","Dislipidemia"],["tab","Tabagismo"],["obes","Obesidade"],["hf","História familiar precoce"],["ateros","DAC / IAM / AVC / DAP prévios"]]],
     ["ECG",[["ecg","seg",[["n","Normal"],["i","Repolarização inespecífica / BRE antigo"],["inf","Infra de ST"],["supra","Supra de ST / oclusão"]]]]],
     ["Troponina",[["trop","seg",[["nd","Não colhida"],["0","Normal"],["1","1–3× LSN"],["2","> 3× LSN"]]]]]],
  calc(F,V,id){
   const typ=DC(F,"aperto","irrad","esforco","repouso","nausea","sudor"), atyp=DC(F,"pontada","palp"), fr=DC(F,"has","dm","dlp","tab","obes","hf");
   if(!typ && !atyp && !F.dissec && !F.ecg) return null;
   const R={lv:"y",m:[],s:[],c:[]};
   if(lt(V.pas,90)||gt(V.fc,120)||lt(V.sat,90)) R.m.push("instabilidade nos sinais vitais");
   if(F.dissec){ R.lv="r"; R.t="Suspeita de dissecção aguda de aorta";
     R.c.push("AngioTC de aorta (ou ecocardiograma transesofágico) urgente; medir PA nos dois braços.","Controle de FC (alvo < 60 bpm) com betabloqueador EV e PAS 100–120 mmHg; analgesia com opioide.","NÃO dar AAS, anticoagulante ou trombolítico até excluir dissecção.","Acionar regulação / cirurgia cardiovascular."); return R; }
   if(F.ecg==="supra"||F.ecg==="oclu"){ R.lv="r"; R.t="IAM com supra de ST — protocolo imediato";
     R.c.push("Acionar regulação / hemodinâmica: angioplastia primária se tempo até a abertura da artéria ≤ 120 min.","Se não for possível em 120 min: trombólise (tenecteplase ou alteplase) com meta porta-agulha ≤ 30 min, após checar contraindicações.","AAS 300 mg mastigado + clopidogrel (300 mg se ≤ 75 anos; 75 mg se > 75 anos quando trombólise).","Monitorização, desfibrilador próximo, 2 acessos, O2 só se SpO2 < 90%; evitar nitrato se hipotensão ou IAM de VD.");
     return R; }
   const H = typ>=3&&!atyp?2 : typ>=1?1 : 0, E={n:0,i:1,inf:2}[F.ecg]??0, A=id==null?0:id>=65?2:id>=45?1:0, Rk=F.ateros||fr>=3?2:fr>=1?1:0, T={"0":0,"1":1,"2":2}[F.trop]??0;
   const heart=H+E+A+Rk+T;
   R.t = typ>=2&&!atyp ? "Dor de provável característica isquêmica (anginosa)" : typ>=1 ? "Dor possivelmente isquêmica — não excluir SCA" : "Dor de baixa probabilidade isquêmica";
   R.s.push(`HEART ${heart} (H${H} E${E} A${A} R${Rk} T${T})${F.ecg?"":" — ECG não informado"}${id==null?" — idade não informada":""}${!F.trop||F.trop==="nd"?" — troponina não informada":""}`);
   const alto = T===2 || F.ecg==="inf" || R.m.length;
   R.lv = alto||heart>=7 ? "r" : heart>=4||T>=1 ? "y" : (F.trop&&F.trop!=="nd") ? "g" : "y";
   if(R.lv==="r"){ R.t+=" — alto risco"; R.c.push("Sala de emergência: monitorização, acesso venoso, ECG seriado (a cada 15–30 min se dor).","AAS 300 mg mastigado; anticoagulação (enoxaparina 1 mg/kg SC 12/12 h) e 2º antiagregante conforme protocolo/regulação.","Nitrato SL se dor e PAS > 90 mmHg (sem uso de inibidor de PDE5); O2 só se SpO2 < 90%.","Troponina seriada, hemograma, eletrólitos, função renal, glicemia, coagulograma, RX de tórax.","Internação / regulação para estratificação invasiva precoce."); }
   else if(R.lv==="y"){ R.c.push("ECG em até 10 min e repetir; troponina 0 h e repetir (1–3 h se alta sensibilidade; 3–6 h se convencional).","AAS 300 mg mastigado se suspeita de SCA e sem contraindicação.","Exames: hemograma, eletrólitos, função renal, glicemia, RX de tórax.","Observação na unidade; HEART 4–6 = risco intermediário → troponina seriada e internação/teste funcional se positiva ou recorrência."); }
   else R.c.push("HEART ≤ 3 com troponina negativa: baixo risco (eventos em 6 semanas ~1–2%).","Se troponina seriada negativa e ECG sem alteração: alta com seguimento ambulatorial (teste funcional eletivo conforme o caso).","Orientar retorno imediato se dor recorrente, dispneia, síncope.");
   if(F.perica) R.c.push("Pericardite? ECG (supra difuso / infra de PR), ecocardiograma; AINE + colchicina se confirmada.");
   if(F.tep) R.c.push("TEP no diferencial: usar a aba Dispneia (Wells / PERC).");
   if(atyp && !typ) R.c.push("Pontada / reprodutível à palpação: provável osteomuscular se ECG e troponina normais — analgesia e alta.");
   return R; }},
 avc:{n:"AVC / AIT", idade:1, ref:"AHA/ASA AVC agudo 2019; AHA/ASA prevenção secundária 2021; ABCD² (Johnston, 2007); Linha de cuidado AVC — MS.",
  g:[["BE-FAST",[["b","Desequilíbrio / ataxia súbita"],["e","Perda visual súbita / diplopia"],["f","Desvio de rima"],["a","Fraqueza unilateral"],["s","Alteração da fala"]]],
     ["Evolução",[["evo","seg",[["pers","Déficit persistente"],["res","Resolvido (AIT)"]]],["tempo","seg",[["a","< 4,5 h do último visto bem"],["b","4,5–24 h"],["c","> 24 h / desconhecido"]]]]],
     ["ABCD² (se AIT)",[["dur","seg",[["0","Duração < 10 min"],["1","10–59 min"],["2","≥ 60 min"]]],["dm","Diabetes"],["pa140","PA ≥ 140/90 na avaliação"]]],
     ["Outros",[["acoag","Uso de anticoagulante"],["fa","FA conhecida"],["conv","Convulsão no início"]]]],
  calc(F,V,id){
   if(!DC(F,"b","e","f","a","s") && !F.evo) return null;
   const R={lv:"r",m:[],s:[],c:[]};
   if(lt(V.hgt,60)) R.c.push("HGT < 60: corrigir hipoglicemia e reavaliar — pode simular AVC.");
   if(!F.evo){ R.lv="y"; R.t="Defina se o déficit persiste ou se resolveu"; return R; }
   if(F.evo==="pers"){ R.t="Suspeita de AVC agudo — acionar protocolo";
     R.c.push("Código AVC / regulação imediata; registrar horário do último momento visto bem.","TC de crânio sem contraste imediata; HGT, ECG, hemograma, coagulograma, eletrólitos, função renal; NIHSS.","Cabeceira 0–30°, jejum, monitorização, SpO2 > 94%; não reduzir PA salvo > 220/120 (ou > 185/110 se candidato a trombólise).");
     if(F.tempo==="a") R.c.push("Dentro da janela: trombólise EV (alteplase 0,9 mg/kg ou tenecteplase 0,25 mg/kg) se sem contraindicações; oclusão de grande vaso → trombectomia.");
     if(F.tempo==="b") R.c.push("4,5–24 h: candidato a trombectomia se oclusão de grande vaso (angioTC / perfusão) — transferir para centro de referência.");
     if(F.tempo==="c") R.c.push("Fora de janela: TC, AAS após excluir hemorragia, investigação etiológica e internação.");
     if(F.acoag) R.c.push("Anticoagulado: contraindicação relativa à trombólise — checar INR / último horário da dose.");
     if(F.conv) R.c.push("Convulsão no início: considerar paralisia de Todd, mas não excluir AVC.");
     return R; }
   const ab=(id!=null&&id>=60?1:0)+(F.pa140||ge(V.pas,140)||ge(V.pad,90)?1:0)+(F.a?2:F.s?1:0)+(+(F.dur||0))+(F.dm?1:0);
   R.s.push(`ABCD² ${ab}${id==null?" (idade não informada)":""}`);
   R.lv = ab>=4||F.fa ? "r" : "y"; R.t = ab>=4||F.fa ? "AIT de alto risco — internar para investigação" : "AIT — investigação em até 24–48 h";
   R.c.push("TC de crânio (ou RM com difusão), angioTC ou Doppler de carótidas/vertebrais, ECG (FA), hemograma, glicemia, perfil lipídico.","AAS 300 mg após excluir hemorragia; AIT de alto risco/AVC menor: dupla antiagregação (AAS + clopidogrel) por 21 dias.","FA: anticoagulação.","ABCD² não deve ser usado isoladamente para dar alta: sem garantia de investigação rápida ambulatorial → internar.");
   return R; }},
 vert:{n:"Tontura / vertigem", idade:1, ref:"TiTrATE (Newman-Toker & Edlow, 2015); HINTS (Kattah et al., 2009); AAO-HNS VPPB 2017.",
  g:[["Tipo",[["tipo","seg",[["vert","Vertigem rotatória"],["pre","Pré-síncope"],["deseq","Desequilíbrio"]]]]],
     ["Padrão temporal",[["pad","seg",[["pos","Episódica posicional (segundos)"],["esp","Episódica espontânea (min–h)"],["cont","Contínua aguda (dias)"]]]]],
     ["HINTS (só na síndrome contínua com nistagmo)",[["hi","seg",[["alt","Impulso cefálico alterado (sacada)"],["nl","Impulso cefálico normal"]]],["ny","seg",[["uni","Nistagmo unidirecional horizontal"],["bi","Muda de direção / vertical / torsional"]]],["sk","seg",[["aus","Skew ausente"],["pres","Skew presente"]]]]],
     ["Manobras",[["dix","Dix-Hallpike positivo"]]],
     ["Sinais de alarme",[["cef","Cefaleia / cervicalgia súbita"],["dipl","Diplopia / disartria / disfagia"],["atax","Não anda sozinho (ataxia)"],["focal","Déficit focal / alteração sensitiva"],["audi","Perda auditiva súbita"],["risc","Idade > 60 ou ≥ 2 fatores de risco vascular"]]]],
  calc(F,V,id){
   if(!F.tipo && !F.pad && !DC(F,"cef","dipl","atax","focal","dix")) return null;
   const R={lv:"y",m:[],s:[],c:[]}; const alarm=DC(F,"cef","dipl","atax","focal")||(F.pad==="cont"&&F.audi), central=F.hi==="nl"||F.ny==="bi"||F.sk==="pres";
   if(F.tipo==="pre"){ R.t="Pré-síncope — investigar causa cardiovascular / metabólica"; R.lv=lt(V.pas,90)?"r":"y";
     R.c.push("ECG, HGT, PA em decúbito e ortostatismo, hemograma, eletrólitos, função renal.","Avaliar arritmia, desidratação, sangramento oculto, medicações hipotensoras; aplicar critérios de síncope."); return R; }
   if(alarm || central){ R.lv="r"; R.t="Suspeita de causa central (AVC de fossa posterior)";
     if(central) R.m.push("HINTS com achado central"); if(alarm) R.m.push("sinal de alarme neurológico");
     R.c.push("RM de crânio com difusão (TC normal não exclui AVC de fossa posterior); angioTC se disponível.","Acionar protocolo de AVC se dentro da janela; avaliação neurológica e internação.");
     if(F.audi) R.c.push("Perda auditiva súbita + vertigem: considerar AVC de AICA."); return R; }
   if(F.pad==="pos"){ if(F.dix){ R.lv="g"; R.t="VPPB de canal posterior provável";
       R.c.push("Manobra de Epley (pode repetir na consulta).","Sem exames de imagem ou laboratório; evitar supressores vestibulares prolongados (no máximo 1–3 dias para náusea).","Orientar recorrência e retorno se sinais neurológicos."); }
     else { R.t="Vertigem posicional — completar exame"; R.c.push("Fazer Dix-Hallpike e supine roll test (canal horizontal).","Posicional sem nistagmo típico ou com sinais atípicos → considerar causa central."); }
     return R; }
   if(F.pad==="cont"){ if(F.hi==="alt"&&F.ny==="uni"&&F.sk==="aus"){ R.lv=F.risc?"y":"g"; R.t="Neurite vestibular provável (HINTS periférico)";
       R.c.push("Sintomático por até 3 dias (dimenidrinato ou meclizina) e antiemético; hidratação.","Alta com orientações e reabilitação vestibular precoce; retorno se sinais neurológicos ou incapacidade de deambular.");
       if(F.risc) R.c.push("Risco vascular elevado: limiar baixo para RM antes da alta."); }
     else { R.t="Síndrome vestibular aguda — complete o HINTS"; R.c.push("HINTS só é válido com nistagmo presente e por examinador treinado; na dúvida ou risco vascular alto → RM com difusão.","Avaliar a marcha: incapacidade de andar sem apoio sugere causa central."); }
     return R; }
   if(F.pad==="esp"){ R.t="Vertigem episódica espontânea"; R.c.push("Diferenciais: migrânea vestibular, Ménière (zumbido/hipoacusia), AIT vertebrobasilar, arritmia.","Risco vascular → investigar como AIT (ver aba AVC / AIT); ECG."); return R; }
   R.t="Defina o padrão temporal"; return R; }},
 cef:{n:"Cefaleia", idade:1, ref:"ACEP Clinical Policy — cefaleia aguda 2019; Ottawa SAH Rule (Perry et al., 2013); SBCe.",
  g:[["Bandeiras vermelhas (SNOOP)",[["sist","Febre / sintomas sistêmicos"],["imuno","Imunossupressão / câncer"],["neuro","Déficit focal / alteração de consciência"],["subita","Súbita, pico < 1 min (trovoada)"],["nova50","Início novo após 50 anos"],["mudou","Mudança de padrão / progressiva"],["posic","Piora com Valsalva / posicional / acorda à noite"],["papil","Papiledema"],["gest","Gestação / puerpério"],["trauma","Após trauma"],["acoag","Anticoagulante"]]],
     ["Regra de Ottawa (HSA)",[["aguda","Dor aguda não traumática com pico em até 1 h"],["cerv","Cervicalgia ou rigidez de nuca"],["sinc","Perda de consciência testemunhada"],["esf","Início durante esforço"],["flex","Limitação da flexão do pescoço"]]]],
  calc(F,V,id){
   const flags=DC(F,"sist","imuno","neuro","subita","nova50","mudou","posic","papil","gest","trauma","acoag");
   const febre=F.sist||ge(V.tax,37.8), mening=febre&&(F.cerv||F.flex);
   const ott=F.aguda&&((id!=null&&id>=40)||F.cerv||F.sinc||F.esf||F.subita||F.flex);
   const R={lv:"g",m:[],s:[],c:[]};
   if(F.aguda) R.s.push(`Ottawa HSA: ${ott?"POSITIVA":"negativa"}${id==null?" (idade não informada)":""}`);
   if(mening){ R.lv="r"; R.t="Suspeita de meningite / encefalite";
     R.c.push("Hemoculturas e antibiótico EMPÍRICO IMEDIATO: ceftriaxona 2 g EV 12/12 h + dexametasona 10 mg EV (antes ou junto da 1ª dose); + ampicilina se > 50 anos ou imunossuprimido; aciclovir se suspeita de encefalite.","TC antes da punção lombar só se déficit focal, convulsão, papiledema, imunossupressão ou rebaixamento — sem atrasar o antibiótico.","Punção lombar; internação; precaução de gotículas."); return R; }
   if(ott){ R.lv="r"; R.t="Investigar hemorragia subaracnoide";
     R.c.push("TC de crânio sem contraste imediata: até 6 h do início e normal (laudo por radiologista) praticamente exclui HSA.","Após 6 h com TC normal: punção lombar (xantocromia) ou angioTC.","Analgesia, controle de PA, avaliação neurocirúrgica se positiva."); return R; }
   if(flags){ R.lv=F.neuro||F.papil||F.subita?"r":"y"; R.t="Cefaleia com bandeira vermelha — neuroimagem";
     R.c.push("TC de crânio (RM se disponível e estável) conforme a bandeira.");
     if(F.gest) R.c.push("Gestação/puerpério: medir PA e proteinúria (pré-eclâmpsia); considerar trombose venosa cerebral.");
     if(F.trauma||F.acoag) R.c.push("Trauma ou anticoagulado: TC de crânio; ver aba TCE.");
     if(F.imuno) R.c.push("Imunossuprimido: TC/RM e considerar punção lombar (infecções oportunistas).");
     if(F.nova50) R.c.push("> 50 anos com dor nova: VHS/PCR (arterite temporal).");
     return R; }
   R.t="Nenhuma bandeira marcada"; R.lv="y";
   R.c.push("Só dispense a neuroimagem se todas as bandeiras foram perguntadas e o exame neurológico é normal. Nesse caso, cefaleia primária provável:","Dipirona 1 g EV ou AINE + metoclopramida 10 mg EV; hidratação.","Alta com orientações e retorno se febre, déficit, pior dor da vida ou mudança do padrão.");
   return R; }},
 disp:{n:"Dispneia / TEP / PAC", idade:1, ref:"ESC TEP 2019; PERC (Kline, 2004); SBPT PAC 2018 (CURB-65); GINA 2024; GOLD 2024; SBC IC 2018.",
  g:[["Gravidade",[["fala","Fala entrecortada / uso de musculatura"],["rebx","Confusão / rebaixamento"],["cian","Cianose"]]],
     ["Achados",[["sib","Sibilos / asma ou DPOC conhecida"],["congest","Crepitações + edema / ortopneia"],["pneu","Febre + tosse + crepitação focal"],["ureia","Ureia > 50 mg/dL (se colhida)"]]],
     ["Wells / PERC (TEP)",[["tvp","Sinais clínicos de TVP"],["tepmais","TEP é o diagnóstico mais provável"],["imob","Imobilização ≥ 3 dias ou cirurgia/trauma < 4 sem"],["prev","TVP / TEP prévio"],["hemop","Hemoptise"],["cancer","Câncer ativo"],["estrog","Uso de estrogênio"],["unil","Edema unilateral de MI"]]]],
  calc(F,V,id){
   const any=DC(F,"fala","rebx","cian","sib","congest","pneu","tvp","tepmais","imob","prev","hemop","cancer","estrog","unil");
   if(!any) return null;
   const R={lv:"g",m:[],s:[],c:[]}, up=l=>{ if(LV[l]>LV[R.lv]) R.lv=l; }, tt=[];
   const grave=F.fala||F.rebx||F.cian||lt(V.sat,90)||gt(V.fr,30);
   if(grave){ up("r"); tt.push("Desconforto respiratório grave"); R.c.push("Sala vermelha: O2 / VNI, monitorização, acesso, gasometria, RX, ECG; IOT se rebaixamento ou fadiga."); }
   if(DC(F,"tvp","tepmais","imob","prev","hemop","cancer","estrog","unil")){
     const w=(F.tvp?3:0)+(F.tepmais?3:0)+(gt(V.fc,100)?1.5:0)+(F.imob?1.5:0)+(F.prev?1.5:0)+(F.hemop?1:0)+(F.cancer?1:0);
     const perc = id!=null&&id<50 && !ge(V.fc,100) && !(V.sat!=null&&V.sat<95) && !F.hemop && !F.estrog && !F.prev && !F.unil && !F.tvp && !F.imob;
     R.s.push(`Wells ${w}${V.fc==null?" (FC não informada)":""}`+(w<=4?` · PERC ${perc?"negativo":"positivo"}${id==null?" (idade não informada)":""}`:""));
     if(w>4){ up("r"); tt.push("TEP provável"); R.c.push("TEP provável (Wells > 4): angioTC de tórax; anticoagular enquanto aguarda se sem contraindicação; instabilidade → ECO à beira-leito e considerar trombólise."); }
     else if(perc){ tt.push("TEP excluído clinicamente (PERC negativo)"); R.c.push("Baixa probabilidade + PERC negativo: sem D-dímero ou imagem para TEP."); }
     else { up("y"); tt.push("TEP improvável — dosar D-dímero"); R.c.push(`D-dímero${id!=null&&id>50?` (corte ajustado à idade: ${id*10} ng/mL FEU)`:" (corte ajustado à idade se > 50 anos: idade × 10)"}; positivo → angioTC de tórax.`); } }
   if(F.pneu){ const cu=(F.rebx?1:0)+(F.ureia?1:0)+(ge(V.fr,30)?1:0)+(lt(V.pas,90)||le(V.pad,60)?1:0)+(id!=null&&id>=65?1:0);
     R.s.push(`CURB-65 ${cu}`); 
     if(cu>=3||lt(V.sat,92)){ up("r"); tt.push("Pneumonia — internação"); R.c.push(`PAC com CURB-65 ${cu}${lt(V.sat,92)?" / SpO2 < 92%":""}: internação (CURB ≥ 4 ou choque → UTI); hemograma, ureia, eletrólitos, hemoculturas, RX; ceftriaxona + azitromicina (ou levofloxacino) EV.`); }
     else if(cu===2){ up("y"); tt.push("Pneumonia — considerar internação curta"); R.c.push("CURB-65 2: observação/internação curta; hemograma, ureia, eletrólitos, RX; reavaliar após 1ª dose."); }
     else { tt.push("Pneumonia — tratamento ambulatorial"); R.c.push("CURB-65 0–1: RX de tórax; amoxicilina 500 mg–1 g 8/8 h ou azitromicina; com comorbidade: amoxicilina-clavulanato + macrolídeo ou levofloxacino; retorno em 48–72 h."); } }
   if(F.congest){ up(grave?"r":"y"); tt.push("IC descompensada provável"); R.c.push("RX, ECG, troponina, BNP/NT-proBNP se disponível, eletrólitos, função renal.","Furosemida EV (1–2,5× a dose oral habitual) se congestão; VNI se edema agudo de pulmão; internar se hipoxemia ou refratário."); }
   if(F.sib){ up(lt(V.sat,92)?"r":"y"); tt.push("Broncoespasmo"); R.c.push("Salbutamol/fenoterol + ipratrópio inalatório repetidos; corticoide sistêmico (prednisona 40–50 mg ou metilprednisolona EV).","O2 alvo 93–95% (asma) ou 88–92% (DPOC); reavaliar em 1 h; internar se SpO2 < 92% ou PFE < 50% após tratamento."); }
   R.t=tt.join(" · ")||"Dispneia"; return R; }},
 tce:{n:"TCE / coluna cervical", idade:1, ref:"Canadian CT Head Rule (Stiell et al., 2001); NEXUS (Hoffman et al., 2000); ATLS 10ª ed.; PECARN (crianças).",
  g:[["1. Houve perda de consciência, amnésia ou desorientação (GCS 13–15)?",[["elig","Sim — perda de consciência, amnésia ou desorientação testemunhada"]]],
     ["2. Critérios de ALTO risco (regra canadense)",[["gcs2h","GCS < 15 duas horas após o trauma"],["fratab","Suspeita de fratura aberta / afundamento"],["base","Sinais de fratura de base de crânio"],["vom2","≥ 2 episódios de vômito"]]],
     ["3. Critérios de MÉDIO risco",[["amn30","Amnésia retrógrada ≥ 30 min"],["mecp","Mecanismo perigoso (atropelamento, ejeção, queda > 1 m / 5 degraus)"]]],
     ["4. Regra não se aplica — TC indicada se presente",[["acoag","Anticoagulado / coagulopatia"],["conv","Convulsão pós-trauma"],["deficit","Déficit neurológico focal"],["gcs12","GCS < 13"]]],
     ["5. Coluna cervical — NEXUS",[["dorlm","Dor na linha média cervical posterior"],["intox","Intoxicação"],["altm","Alteração do nível de consciência"],["focal2","Déficit neurológico focal"],["distr","Lesão dolorosa que distrai"]]]],
  calc(F,V,id,p){
   const all=DC(F,"elig","gcs2h","fratab","base","vom2","amn30","mecp","acoag","conv","deficit","gcs12","dorlm","intox","altm","focal2","distr");
   if(!all) return null;
   const R={lv:"g",m:[],s:[],c:[]}, up=l=>{ if(LV[l]>LV[R.lv]) R.lv=l; };
   if((id!=null&&id<16)||spPed()) R.c.push("Criança: a regra canadense não se aplica — usar PECARN.");
   const alto=DC(F,"gcs2h","fratab","base","vom2")+(id!=null&&id>=65?1:0), med=DC(F,"amn30","mecp"), fora=DC(F,"acoag","conv","deficit","gcs12");
   if(fora){ up("r"); R.t="TC de crânio indicada (fora da regra)"; R.c.push("TC de crânio sem contraste.", ...(F.acoag?["Anticoagulado: considerar observação/repetir TC se piora; checar INR."]:[])); }
   else if(alto){ up("r"); R.t="TC de crânio indicada — alto risco"+(id!=null&&id>=65?" (idade ≥ 65)":""); R.c.push("TC de crânio sem contraste; risco de lesão com necessidade de neurocirurgia."); }
   else if(med){ up("y"); R.t="TC de crânio indicada — médio risco"; R.c.push("TC de crânio sem contraste (risco de lesão visível na TC)."); }
   else if(F.elig){ R.t="TC de crânio não necessária (regra canadense negativa)"+(id==null?" — confirme idade < 65":""); R.c.push("Alta com acompanhante por 24 h e sinais de alarme (vômitos, sonolência, cefaleia progressiva, convulsão, déficit)."); }
   else if(DC(F,"gcs2h","fratab","base","vom2","amn30","mecp")===0){ R.t="TCE sem perda de consciência/amnésia/desorientação"; R.c.push("Regra canadense não se aplica (TCE mínimo): avaliação clínica; em geral sem TC."); }
   const nx=DC(F,"dorlm","intox","altm","focal2","distr");
   if(nx){ up("y"); R.s.push("NEXUS positivo"); R.c.push("Coluna cervical: manter restrição de movimento e fazer TC de coluna cervical."); }
   else R.s.push("NEXUS: nenhum critério marcado → sem imagem cervical, se todos foram avaliados");
   return R; }},
 abd:{n:"Dor abdominal", idade:1, ref:"Alvarado (1986); WSES apendicite 2020; Tokyo Guidelines 2018; Atlanta revisado 2012; ACR Appropriateness Criteria.",
  g:[["Localização",[["loc","seg",[["epi","Epigástrio"],["hcd","HCD"],["fid","FID"],["fie","FIE"],["hipo","Hipogástrio"],["dif","Difusa"]]]]],
     ["Alvarado (apendicite)",[["migr","Migração para FID"],["anor","Anorexia"],["nv","Náusea / vômitos"],["dfid","Dor à palpação em FID"],["blumb","Descompressão brusca +"],["feb","Febre ≥ 37,3 °C"],["leuco","Leucocitose > 10 mil"],["desv","Desvio à esquerda"]]],
     ["Vias biliares / pâncreas",[["murphy","Murphy positivo"],["pos","Pós-prandial / após gordura"],["ictero","Icterícia / colúria"],["faixa","Dor em faixa para o dorso"],["etil","Etilismo / litíase conhecida"],["lipase","Lipase/amilase > 3× LSN"]]],
     ["Sinais de alarme",[["defesa","Defesa / abdome em tábua"],["distens","Distensão + parada de gases e fezes"],["hda","Hematêmese / melena / enterorragia"],["despro","Dor desproporcional ao exame (FA / vasculopata)"],["aaa","> 50 a, dor lombar/abdominal + hipotensão ou massa pulsátil"],["fertil","Mulher em idade fértil / atraso menstrual"],["risco","Idoso / imunossuprimido / anticoagulado"]]]],
  calc(F,V,id,p){
   const items=["migr","anor","nv","dfid","blumb","feb","leuco","desv","murphy","pos","ictero","faixa","etil","lipase","defesa","distens","hda","despro","aaa","fertil","risco"];
   if(!F.loc && !DC(F,...items)) return null;
   const R={lv:"g",m:[],s:[],c:[]}, up=l=>{ if(LV[l]>LV[R.lv]) R.lv=l; }, tt=[];
   const febre=F.feb||ge(V.tax,37.3), choque=lt(V.pas,90);
   if(choque){ up("r"); R.m.push(`PAS ${V.pas}`); }
   if(gt(V.fc,100)) R.m.push(`FC ${V.fc}`);
   // alarmes
   if(F.aaa){ up("r"); tt.push("Suspeita de aneurisma de aorta roto"); R.c.push("USG à beira-leito (aorta) / angioTC se estável; 2 acessos calibrosos, tipagem e reserva de sangue, hipotensão permissiva; cirurgia vascular imediata."); }
   if(F.despro){ up("r"); tt.push("Suspeita de isquemia mesentérica"); R.c.push("AngioTC de abdome (fase arterial) urgente, lactato, gasometria; jejum, hidratação, anticoagulação após imagem conforme cirurgia; cirurgia vascular/geral."); }
   if(F.defesa){ up("r"); tt.push("Abdome agudo peritonítico"); R.c.push("Jejum, analgesia, hidratação EV, antibiótico se perfuração/peritonite; RX de tórax em pé (pneumoperitônio) e TC de abdome; avaliação cirúrgica imediata."); }
   if(F.distens){ up("r"); tt.push("Suspeita de obstrução intestinal"); R.c.push("Jejum, SNG aberta, hidratação EV e correção de eletrólitos; RX de abdome e TC; avaliação cirúrgica."); }
   if(F.hda){ up("r"); tt.push("Hemorragia digestiva"); R.c.push("2 acessos, hemograma, tipagem, coagulograma, ureia; IBP EV (alta: omeprazol 80 mg EV); Glasgow-Blatchford; transfusão se Hb < 7 (< 8 se coronariopata); EDA em até 24 h (12 h se varicosa: + terlipressina e ceftriaxona)."); }
   if(F.fertil){ R.c.push("β-hCG obrigatório: dor + β-hCG positivo sem gestação intrauterina confirmada = gravidez ectópica até prova em contrário (USG transvaginal); instável → cirurgia."); if(choque){ up("r"); tt.push("Suspeita de ectópica rota"); } }
   if(F.loc==="epi" && ((id!=null&&id>=50)||F.risco)) R.c.push("Dor epigástrica ≥ 50 anos ou com fatores de risco: ECG (e troponina se suspeita) para excluir IAM de parede inferior.");
   // pâncreas
   if(F.lipase){ up("r"); tt.push("Pancreatite aguda"); R.c.push("Pancreatite (Atlanta: dor típica + lipase/amilase > 3× LSN): hidratação com Ringer lactato guiada por metas, analgesia, jejum inicial com dieta precoce se tolerar.","Hemograma, PCR, ureia/creatinina, eletrólitos, cálcio, triglicerídeos, função hepática, gasometria; USG de abdome (etiologia biliar); BISAP; internação."); }
   else if(F.faixa||(F.etil&&F.loc==="epi")){ up("y"); tt.push("Suspeita de pancreatite"); R.c.push("Dosar lipase (ou amilase); > 3× LSN confirma com a clínica."); }
   // vias biliares
   if(F.ictero&&febre){ up("r"); tt.push("Colangite aguda provável"); R.c.push("Colangite (febre + icterícia ± dor): hemoculturas, hemograma, bilirrubinas, enzimas canaliculares; ceftriaxona + metronidazol EV; drenagem biliar (CPRE) conforme gravidade; internação."); }
   else if(F.murphy||((F.loc==="hcd"||F.pos)&&(febre||F.leuco))){ up("r"); tt.push("Colecistite aguda provável"); R.c.push("Colecistite (Tóquio 2018): USG de abdome, hemograma, PCR, função hepática, bilirrubinas, lipase.","Jejum, analgesia, hidratação, antibiótico (ceftriaxona + metronidazol); cirurgia geral — colecistectomia precoce; internação."); }
   else if(F.loc==="hcd"||F.pos){ tt.push("Cólica biliar provável"); R.c.push("Analgesia (dipirona, escopolamina, AINE); USG de abdome (pode ser ambulatorial se melhora completa); dieta hipogordurosa; encaminhar à cirurgia eletiva.","Retorno se febre, icterícia ou dor > 6 h."); }
   // apendicite
   const alv=(F.migr?1:0)+(F.anor?1:0)+(F.nv?1:0)+(F.dfid?2:0)+(F.blumb?1:0)+(febre?1:0)+(F.leuco?2:0)+(F.desv?1:0);
   if(F.loc==="fid"||DC(F,"migr","dfid","blumb","leuco","desv")){
     R.s.push(`Alvarado ${alv}/10${!F.leuco&&!F.desv?" (sem hemograma)":""}`);
     if(alv>=7){ up("r"); tt.push("Apendicite provável"); R.c.push("Jejum, analgesia, hidratação EV; cirurgia geral; antibiótico pré-operatório (cefazolina ou ceftriaxona + metronidazol); exames pré-operatórios."); }
     else if(alv>=5){ up("y"); tt.push("Apendicite possível — investigar"); R.c.push("Hemograma, PCR, EAS, β-hCG; USG de abdome (TC em adulto se USG inconclusivo) ou reavaliação seriada em 6–12 h."); }
     else { tt.push("Baixa probabilidade de apendicite"); R.c.push("Alvarado ≤ 4: considerar outros diagnósticos; alta com reavaliação em 12–24 h se a dor persistir ou migrar para FID."); }
     if(spPed()) R.c.push("Criança: considerar escore pediátrico (PAS) e USG como primeira imagem."); }
   if(F.loc==="fie") { up("y"); tt.push("Dor em FIE"); R.c.push("> 40 anos: suspeitar de diverticulite — hemograma, PCR e TC de abdome com contraste; não complicada e estável → tratamento ambulatorial."); }
   if(F.loc==="hipo") R.c.push("Hipogástrio: EAS, β-hCG; considerar ITU, retenção urinária, DIP e torção ovariana (USG transvaginal / pélvico).");
   if(F.risco && R.lv==="g") { up("y"); R.c.push("Idoso, imunossuprimido ou anticoagulado: exame físico pode subestimar a gravidade — limiar baixo para laboratório e TC."); }
   if(!tt.length){ if(F.loc==="epi"){ tt.push("Dispepsia / gastrite provável"); R.c.push("IBP (omeprazol 40 mg EV/VO), antiácido, escopolamina; alta com IBP por 4–8 semanas.","EDA ambulatorial se sinais de alarme (> 60 anos, perda de peso, disfagia, anemia, vômitos persistentes)."); }
     else if(R.lv!=="g"||F.nv||febre){ up("y"); tt.push("Dor abdominal a esclarecer"); R.c.push("Hemograma, PCR, ureia/creatinina, eletrólitos, amilase/lipase, TGO/TGP, bilirrubinas, EAS, β-hCG; imagem conforme a localização (USG ou TC)."); }
     else { tt.push("Dor abdominal inespecífica sem sinais de alarme"); R.c.push("Analgesia e reavaliação; alta com orientação de retorno se febre, vômitos persistentes, dor que piora ou se localiza."); } }
   if(R.lv==="r" && !F.hda && !F.aaa) R.c.push("Laboratório: hemograma, PCR, ureia/creatinina, eletrólitos, amilase/lipase, função hepática, EAS, β-hCG (mulher), lactato se sepse/isquemia.");
   R.t=tt.join(" · "); return R; }},
 tvp:{n:"TVP (Wells)", ref:"Wells et al., 2003 (Wells-TVP); CHEST 2021; ASH 2020.",
  g:[["Escore de Wells para TVP",[["cancer","Câncer ativo (tratamento < 6 meses ou paliativo)"],["paral","Paralisia, paresia ou imobilização gessada de MI"],["acam","Acamado > 3 dias ou cirurgia maior < 12 semanas"],["traj","Dor no trajeto do sistema venoso profundo"],["todo","Edema de todo o membro"],["pant","Panturrilha > 3 cm maior que a contralateral"],["cacifo","Edema depressível no membro sintomático"],["colat","Veias colaterais superficiais (não varicosas)"],["prev","TVP prévia documentada"],["alt","Diagnóstico alternativo tão ou mais provável (−2)"]]],
     ["Exames",[["dd","seg",[["nd","D-dímero não colhido"],["neg","D-dímero negativo"],["pos","D-dímero positivo"]]],["usg","seg",[["nd","USG não feito"],["neg","USG negativo"],["pos","USG com TVP"]]]]],
     ["Contraindicação / gravidade",[["sang","Sangramento ativo / alto risco de sangramento"],["dispn","Dispneia / dor torácica (suspeita de TEP)"],["flegm","Membro cianótico e muito edemaciado (flegmasia)"]]]],
  calc(F,V,id){
   const w=DC(F,"cancer","paral","acam","traj","todo","pant","cacifo","colat","prev")-(F.alt?2:0);
   if(!DC(F,"cancer","paral","acam","traj","todo","pant","cacifo","colat","prev","alt") && !F.usg && !F.dd) return null;
   const R={lv:"y",m:[],s:[`Wells-TVP ${w} — ${w>=2?"TVP provável":"TVP improvável"}`],c:[]};
   if(F.flegm){ R.lv="r"; R.t="Suspeita de flegmasia — emergência vascular"; R.c.push("Anticoagulação plena imediata, elevação do membro e cirurgia vascular urgente."); return R; }
   if(F.dispn){ R.c.push("Sintomas respiratórios: investigar TEP (aba Dispneia — Wells/PERC)."); }
   if(F.usg==="pos"){ R.lv=F.sang?"r":"y"; R.t="TVP confirmada";
     R.c.push(F.sang?"Sangramento/alto risco: não anticoagular — avaliar filtro de veia cava com vascular; internação.":"Anticoagular: rivaroxabana 15 mg VO 12/12 h por 21 dias, depois 20 mg 1x/dia, com comida (ou enoxaparina 1 mg/kg SC 12/12 h seguida de anticoagulante oral), por no mínimo 3 meses.","Hemograma, coagulograma e creatinina antes; tratamento ambulatorial se estável, sem TEP e com adesão garantida."); return R; }
   if(F.usg==="neg"){ if(w>=2&&F.dd!=="neg"){ R.t="USG negativo com alta probabilidade"; R.c.push("Repetir USG em 5–7 dias ou dosar D-dímero (negativo exclui)."); } else { R.lv="g"; R.t="TVP excluída"; R.c.push("Investigar diagnóstico alternativo (celulite, cisto de Baker, lesão muscular)."); } return R; }
   if(w<2){ if(F.dd==="neg"){ R.lv="g"; R.t="TVP excluída (Wells < 2 + D-dímero negativo)"; R.c.push("Sem necessidade de USG; investigar outras causas."); }
     else if(F.dd==="pos"){ R.t="D-dímero positivo — fazer USG"; R.c.push("USG Doppler venoso de membro inferior."); }
     else { R.t="TVP improvável — dosar D-dímero"; R.c.push("D-dímero: negativo exclui TVP; positivo → USG Doppler."); } return R; }
   R.t="TVP provável — USG Doppler";
   R.c.push("USG Doppler venoso (ideal em até 24 h).", F.sang?"Risco de sangramento: aguardar USG antes de anticoagular.":"Se o USG não for imediato: anticoagulação empírica (enoxaparina 1 mg/kg SC 12/12 h ou rivaroxabana 15 mg 12/12 h) até o exame.");
   return R; }},
 ure:{n:"Cólica renal", idade:1, ref:"EAU Urolithiasis 2024; AUA Surgical Management of Stones 2016; ACEP.",
  g:[["Quadro",[["colica","Dor lombar em cólica irradiada para flanco/virilha"],["hemat","Hematúria"],["prev","Cálculo prévio"],["nv","Náuseas / vômitos"]]],
     ["Sinais de complicação",[["febre","Febre / calafrios"],["anuria","Oligúria / anúria"],["unico","Rim único / transplantado"],["refrat","Dor refratária à analgesia"],["creat","Creatinina elevada"],["gest","Gestante"],["aaa","> 50 anos, 1º episódio (excluir aneurisma de aorta)"]]],
     ["Imagem",[["img","seg",[["nd","Sem imagem"],["peq","Cálculo ≤ 5 mm"],["med","Cálculo 5–10 mm distal"],["gra","Cálculo > 10 mm / proximal"],["hidro","Hidronefrose moderada/grave"]]]]]],
  calc(F,V,id){
   if(!DC(F,"colica","hemat","prev","nv","febre","anuria","unico","refrat","creat","gest","aaa") && !F.img) return null;
   const R={lv:"g",m:[],s:[],c:[]}, febre=F.febre||ge(V.tax,37.8);
   if(febre&&!F.febre) R.m.push(`Tax ${String(V.tax).replace(".",",")} °C`);
   if(febre||F.anuria||F.unico||F.creat){ R.lv="r"; R.t= febre?"Suspeita de obstrução infectada — urgência urológica":"Cólica renal complicada — urologia";
     R.c.push("Hemograma, creatinina, eletrólitos, EAS e urocultura; hemoculturas se febre.","USG de vias urinárias ou TC sem contraste urgente.", febre?"Antibiótico EV (ceftriaxona) e desobstrução (duplo J ou nefrostomia) — não tratar apenas com antibiótico.":"Avaliação urológica para desobstrução.","Internação."); return R; }
   if(F.gest){ R.lv="y"; R.t="Cólica renal na gestação"; R.c.push("USG (evitar TC); analgesia com paracetamol/dipirona e opioide se necessário (evitar AINE, sobretudo após 20 semanas); avaliação obstétrica."); return R; }
   if(F.aaa){ R.lv="y"; R.m.push("> 50 anos com primeiro episódio"); R.c.push("Excluir aneurisma de aorta abdominal (USG à beira-leito / angioTC) antes de atribuir a cólica renal."); }
   if(F.refrat){ R.lv="y"; R.t="Dor refratária"; R.c.push("Opioide EV (morfina) e imagem; dor refratária = indicação de internação/urologia."); }
   R.t = R.t || "Cólica renal não complicada";
   R.c.push("Analgesia: AINE (diclofenaco 75 mg IM ou cetoprofeno 100 mg EV) + dipirona 1 g EV; ondansetrona se vômitos.","EAS, creatinina; β-hCG em mulher em idade fértil; USG de vias urinárias (TC sem contraste se dúvida).");
   if(F.img==="peq"||F.img==="med") R.c.push("Cálculo distal ≤ 10 mm: terapia expulsiva com tansulosina 0,4 mg/dia por até 4 semanas; coar a urina; reavaliar com imagem.");
   if(F.img==="gra"||F.img==="hidro"){ if(R.lv==="g") R.lv="y"; R.c.push("Cálculo > 10 mm, proximal ou hidronefrose importante: encaminhar à urologia (baixa chance de eliminação espontânea)."); }
   R.c.push("Alta se dor controlada e tolerando VO: AINE por 5 dias (função renal normal), hidratação; retorno se febre, dor refratária ou redução da urina.");
   return R; }},
 itu:{n:"Infecção urinária", ref:"IDSA — cistite e pielonefrite 2011; EAU Urological Infections 2024; FEBRASGO (gestante).",
  g:[["Sintomas",[["disu","Disúria / polaciúria / urgência"],["febre","Febre / calafrios"],["lomb","Dor lombar / Giordano +"],["nv","Náusea / vômitos"],["novo","Não tolera via oral"],["corr","Corrimento / prurido vaginal"]]],
     ["Fatores de complicação",[["homem","Sexo masculino"],["gest","Gestante"],["dm","DM descompensado / imunossupressão"],["sonda","Sonda / manipulação urológica"],["anat","Cálculo / alteração anatômica"],["rec","ITU de repetição / ATB recente"]]],
     ["Gravidade",[["confus","Confusão mental"],["anuria","Oligúria / anúria"],["obstr","Cólica + febre (obstrução infectada?)"]]]],
  calc(F,V,id){
   if(!DC(F,"disu","febre","lomb")) return null;
   const R={lv:"g",m:[],s:[],c:[]};
   const febre=F.febre||ge(V.tax,37.8), alta=febre||F.lomb, comp=DC(F,"homem","gest","dm","sonda","anat");
   const qs=(ge(V.fr,22)?1:0)+(le(V.pas,100)?1:0)+(F.confus?1:0);
   const sirs=(V.tax!=null&&(V.tax>38||V.tax<36)?1:0)+(gt(V.fc,90)?1:0)+(gt(V.fr,20)?1:0);
   R.s.push(`qSOFA ${qs} · SIRS ${sirs}${V.fc==null&&V.fr==null&&V.pas==null?" (preencha os SSVV)":""}`);
   if(febre&&!F.febre&&ge(V.tax,37.8)) R.m.push(`Tax ${String(V.tax).replace(".",",")} °C`);
   if(gt(V.fc,100)) R.m.push(`FC ${V.fc}`); if(lt(V.pas,90)) R.m.push(`PAS ${V.pas}`);
   const grave = qs>=2||lt(V.pas,90)||F.novo||F.obstr||F.anuria||(F.gest&&alta);
   if(F.corr&&!alta) R.c.push("Corrimento/prurido sugere vaginite ou IST — exame ginecológico; reduz a probabilidade de ITU.");
   if(grave){ R.lv="r"; R.t="Pielonefrite grave / sepse de foco urinário — internar";
     R.c.push("Hemograma, PCR, ureia/creatinina, eletrólitos, lactato, hemoculturas (2 pares), EAS e urocultura antes do ATB.","Antibiótico EV na 1ª hora (ceftriaxona 1–2 g/dia ou conforme perfil local/risco de multirresistência).","Hipotensão ou lactato ≥ 4: cristaloide em alíquotas de 250–500 mL com reavaliação (SSC 2021 sugere 30 mL/kg em 3 h); noradrenalina se PAM < 65 mmHg, sem esperar volume fixo se grave.");
     if(F.obstr||F.anuria||F.anat) R.c.push("Suspeita de obstrução: USG de vias urinárias ou TC urgente e urologia (desobstrução: duplo J/nefrostomia).");
     if(F.gest) R.c.push("Gestante com pielonefrite: internação, avaliação obstétrica e vitalidade fetal.");
     return R; }
   if(alta){ R.lv="y"; R.t="Pielonefrite / ITU febril sem sinais de gravidade";
     R.c.push("EAS + urocultura (antes do ATB), hemograma e creatinina.","Ciprofloxacino 500 mg 12/12 h por 7 dias (se resistência local < 10%) ou ceftriaxona 1 g dose inicial seguida de VO conforme cultura.","Alta se tolera VO e estável; retorno em 48–72 h; USG se sem melhora em 72 h ou recorrência.");
     if(comp) R.c.push("Fator de complicação presente: urocultura obrigatória e limiar baixo para internação."); return R; }
   if(comp){ R.lv="y"; R.t="Cistite complicada";
     R.c.push("EAS + urocultura antes do antibiótico.");
     if(F.homem) R.c.push("Homem: tratar por 7 dias (conforme cultura/perfil); considerar prostatite se dor perineal/febre.");
     if(F.gest) R.c.push("Gestante: cefalexina 500 mg 6/6 h por 7 dias (ou nitrofurantoína, evitando 1º trimestre e termo); urocultura de controle após tratamento.");
     if(F.dm||F.sonda||F.anat) R.c.push("DM/imunossupressão, sonda ou alteração anatômica: tratamento guiado por cultura, 7 dias; trocar sonda se em uso.");
     return R; }
   R.t="Cistite não complicada";
   R.c.push("Diagnóstico clínico: EAS/urocultura dispensáveis.","Nitrofurantoína 100 mg 6/6 h por 5 dias ou fosfomicina 3 g dose única; fenazopiridina por até 2 dias se disúria intensa.","Retorno se febre, dor lombar ou sem melhora em 48–72 h.");
   if(F.rec) R.c.push("ITU de repetição / ATB recente: solicitar urocultura.");
   return R; }},
 sepse:{n:"Febre / sepse", ref:"Surviving Sepsis Campaign 2021; ILAS — protocolo de sepse; IDSA neutropenia febril.",
  g:[["Foco suspeito",[["fpulm","Respiratório"],["furi","Urinário"],["fabd","Abdominal"],["fpele","Pele / partes moles"],["fsnc","SNC"],["fnd","Sem foco aparente"]]],
     ["Gravidade / risco",[["confus","Alteração do estado mental"],["oligo","Oligúria"],["mot","Pele mosqueada / TEC > 3 s"],["neutro","Quimioterapia recente / neutropenia"],["imuno","Imunossupressão / esplenectomia"]]],
     ["Lactato",[["lact","seg",[["nd","Não colhido"],["n","< 2"],["m","2–4"],["a","≥ 4"]]]]]],
  calc(F,V,id){
   const any=DC(F,"fpulm","furi","fabd","fpele","fsnc","fnd","confus","oligo","mot","neutro","imuno")||F.lact||ge(V.tax,37.8);
   if(!any) return null;
   const R={lv:"g",m:[],s:[],c:[]};
   const qs=(ge(V.fr,22)?1:0)+(le(V.pas,100)?1:0)+(F.confus?1:0);
   const sirs=(V.tax!=null&&(V.tax>38||V.tax<36)?1:0)+(gt(V.fc,90)?1:0)+(gt(V.fr,20)?1:0);
   R.s.push(`qSOFA ${qs} · SIRS ${sirs}${V.pas==null?" (PA não informada)":""}`);
   const choque=lt(V.pas,90)||F.lact==="a", disf=qs>=2||choque||F.lact==="m"||F.oligo||F.mot||lt(V.sat,90);
   if(F.neutro){ R.lv="r"; R.t="Neutropenia febril — emergência"; R.c.push("Hemograma urgente, hemoculturas (periférica + cateter), cefepime 2 g EV 8/8 h na 1ª hora; internação."); }
   if(disf){ R.lv="r"; R.t=(R.t?R.t+" · ":"")+"Sepse provável — abrir protocolo";
     R.c.push("Pacote da 1ª hora: lactato, 2 pares de hemoculturas, antibiótico de amplo espectro conforme foco, sem atrasar por exames.","Hemograma, creatinina, bilirrubinas, plaquetas/coagulograma, gasometria.");
     if(choque) R.c.push("Hipotensão ou lactato ≥ 4: cristaloide em alíquotas de 250–500 mL com reavaliação (SSC 2021 sugere 30 mL/kg em 3 h); noradrenalina se PAM < 65 mmHg, sem esperar volume fixo se grave; repetir lactato em 2–4 h."); R.c.push("Internação; UTI se choque ou disfunção grave."); }
   else if(!F.neutro){ if(sirs>=2||F.imuno){ R.lv="y"; R.t="Infecção com resposta inflamatória — investigar foco"; R.c.push("Hemograma, PCR, EAS, RX de tórax conforme foco; lactato se disponível.","Reavaliar sinais vitais e estado mental; antibiótico conforme foco; qSOFA isolado não deve ser usado para excluir sepse."); }
     else { R.t="Febre sem sinais de gravidade"; R.c.push("Tratar o foco identificado, antitérmico e hidratação.","Alta com orientação de retorno se piora, confusão, dispneia ou oligúria."); } }
   if(F.fsnc) R.c.push("Foco SNC: ver aba Cefaleia (meningite) — antibiótico empírico imediato.");
   return R; }},
 dengue:{n:"Dengue", ref:"Ministério da Saúde — Dengue: diagnóstico e manejo clínico, adulto e criança (6ª ed., 2024).",
  g:[["Dia de doença",[["dia","seg",[["1","1º–2º"],["3","3º–6º (fase crítica)"],["7","≥ 7º"]]]]],
     ["Sinais de alarme",[["dorabd","Dor abdominal intensa e contínua"],["vomp","Vômitos persistentes"],["liq","Acúmulo de líquidos (ascite, derrame)"],["post","Hipotensão postural / lipotimia"],["hepat","Hepatomegalia > 2 cm"],["sangmuc","Sangramento de mucosa"],["letarg","Letargia / irritabilidade"],["ht","Aumento progressivo do hematócrito"]]],
     ["Gravidade (grupo D)",[["choque","PA convergente ≤ 20 / pulso fino / TEC > 2 s"],["sanggrav","Sangramento grave"],["orgao","Disfunção grave de órgão"]]],
     ["Grupo B",[["laco","Prova do laço + / sangramento de pele"],["esp","Condição especial (gestante, < 2 a, > 65 a, comorbidade)"],["soc","Risco social"]]]],
  calc(F,V,id,p){
   const R={lv:"g",m:[],s:[],c:[]};
   const D=F.choque||F.sanggrav||F.orgao||lt(V.pas,90), C=DC(F,"dorabd","vomp","liq","post","hepat","sangmuc","letarg","ht"), B=DC(F,"laco","esp","soc");
   if(D){ R.lv="r"; R.t="Grupo D — dengue grave / choque";
     R.c.push("Hidratação EV imediata: cristaloide 20 mL/kg em 20 min, repetir até 3×, reavaliando a cada 15–30 min.","Hemograma, albumina, TGO/TGP, coagulograma, eletrólitos, função renal, gasometria, lactato.","Leito de UTI; sem resposta → considerar albumina, hemoderivados (se sangramento) e drogas vasoativas.","Notificação imediata."); return R; }
   if(C){ R.lv="r"; R.t="Grupo C — sinais de alarme: internar";
     R.c.push("Hidratação EV: 10 mL/kg de SF ou RL na 1ª hora; reavaliar e repetir até 3× conforme resposta.","Hemograma, albumina, transaminases, eletrólitos, ureia/creatinina; RX/USG se suspeita de derrame.","Internação (observação/enfermaria) por no mínimo 48 h; notificação."); return R; }
   if(B){ R.lv="y"; R.t="Grupo B — hemograma obrigatório";
     R.c.push("Hemograma completo; hidratação oral supervisionada enquanto aguarda o resultado.","Hematócrito normal: tratamento ambulatorial como grupo A, com reavaliação diária.","Hemoconcentração ou surgimento de sinal de alarme: conduzir como grupo C."); }
   else { R.t="Grupo A — tratamento ambulatorial";
     R.c.push("Hemograma a critério médico."); }
   R.c.push(spPed() ? "Hidratação oral (criança): até 10 kg 130 mL/kg/dia; 10–20 kg 100 mL/kg/dia; > 20 kg 80 mL/kg/dia — 1/3 com SRO." : "Hidratação oral 60 mL/kg/dia (1/3 com SRO, restante em líquidos caseiros), mantida até 24–48 h após o fim da febre.",
     "Dipirona ou paracetamol; evitar AAS e AINE.","Retorno imediato se sinal de alarme e reavaliação no dia em que a febre ceder (3º–6º dia); cartão de acompanhamento; notificação.");
   if(F.dia==="3") R.m.push("fase crítica (3º–6º dia): atenção à defervescência");
   return R; }}
};
function spDec(){ const p=SP(); if(!p.dec) p.dec={a:"dt",f:{},id:""}; return p.dec; }
function spDecRes(){ const p=SP(), d=spDec(), A=SP_DEC[d.a], F=d.f[d.a]||{}; const id=parseFloat(String(d.id).replace(",","."));
  return A.calc(F, spVit(), isNaN(id)?null:id, p); }
function spDecTexto(){ const d=spDec(), A=SP_DEC[d.a], R=spDecRes(); if(!R) return "";
  const F=d.f[d.a]||{}; const mk=[]; A.g.forEach(([gt,its])=>its.forEach(it=>{ if(it[1]==="seg"){ const o=it[2].find(o=>o[0]===F[it[0]]); if(o) mk.push((its.length===1?gt.replace(/\s*\(.*\)$/,"")+": ":"")+o[1]); } else if(F[it[0]]) mk.push(it[1]); }));
  return [A.n.toUpperCase()+": "+R.t, mk.length?"Achados: "+mk.join("; ")+".":"", R.m.length?"Motivo: "+R.m.join("; ")+".":"", ...R.s, ...R.c, "Referência: "+A.ref].filter(Boolean).join("\n"); }
function spDecH(){ return spDecCore(true); }
function spDecCore(comSelect){
  const p=SP(), d=spDec(), A=SP_DEC[d.a], F=d.f[d.a]||{}, R=spDecRes();
  const vt=[["PA",p.sv.pa],["FC",p.sv.fc],["FR",p.sv.fr],["SpO₂",p.sv.sat],["Tax",p.sv.tax],["HGT",p.sv.hgt]].map(([n,v])=>`${n} ${(v||"").trim()||"—"}`).join(" · ");
  const marcados = Object.values(F).filter(Boolean).length;
  const grp = A.g.map(([t,its])=>`<div class="spdg"><div class="spdgt">${esc(t)}</div>`+its.map(it=>{
      if(it[1]==="seg") return `<div class="spdseg">${it[2].map(([v,l])=>`<button class="${F[it[0]]===v?"on":""}" data-spds="${it[0]}|${v}">${esc(l)}</button>`).join("")}</div>`;
      return `<button class="spdck ${F[it[0]]?"on":""}" data-spdf="${it[0]}"><span>${F[it[0]]?"☑":"☐"}</span>${esc(it[1])}</button>`; }).join("")+`</div>`).join("");
  const res = R ? `<div class="spdres ${R.lv}"><div class="spdlab">RESULTADO</div><div class="spdt">${esc(R.t||"")}</div>
      ${R.s.map(x=>`<div class="spdsc">${esc(x)}</div>`).join("")}${R.m.length?`<div class="spdm">Motivo: ${esc(R.m.join("; "))}</div>`:""}
      <div class="spdlab" style="margin-top:10px">CONDUTA SUGERIDA</div><ul>${R.c.map(x=>`<li>${esc(x)}</li>`).join("")}</ul><div class="spdref">${esc(A.ref)}</div>
      <div class="spbtns" style="margin-top:8px"><button class="spbp" id="spDecIns">Inserir escore no texto</button><button id="spDecCopy">Copiar conduta</button><button id="spDecLimpa">Limpar</button></div></div>`
    : `<div class="spdres n"><div class="spdlab">RESULTADO</div><div class="spdt" style="color:#c9d4e8">Responda os itens abaixo — o resultado aparece aqui na hora.</div><div class="spdref">${esc(A.ref)}</div></div>`;
  return `${comSelect?`<div class="spdhead"><label>Calculadora<select id="spdsel">${Object.entries(SP_DEC).map(([k,a])=>`<option value="${k}" ${d.a===k?"selected":""}>${esc(a.n)}</option>`).join("")}</select></label></div>`:""}
    ${res}
    <div class="spdv">Sinais vitais lidos do SOAP: ${esc(vt)}</div>
    ${A.idade?`<label class="spdid">Idade do paciente (anos)<input id="spdid" inputmode="numeric" value="${esc(d.id||"")}" placeholder="ex.: 45"></label>`:""}
    <p class="spd" style="margin-top:10px"><b>Marque apenas o que está presente.</b> Item não marcado = ausente.${marcados?` · ${marcados} marcado(s)`:""}</p>
    ${grp}
    <p class="spd" style="margin-top:10px">Apoio à decisão baseado nas diretrizes citadas; não substitui a avaliação clínica.</p>`;
}

// coloca o resultado da calculadora no texto da evolução: preenche "HEART ___", "CURB-65 ___" etc. e acrescenta uma linha no #A
function spDecInsere(){
  const p=SP(), d=spDec(), A=SP_DEC[d.a], R=spDecRes(); if(!R) return toast("Marque os achados primeiro");
  let t=p.txt; const wasGen=t===p.gen;
  R.s.forEach(x=>{ const m=x.match(/^(HEART|ABCD²|CURB-65|Wells-TVP|Wells|Alvarado|qSOFA|Ottawa HSA)[:\s]+([^\s(·—]+)/i); if(!m) return;
    const nome=m[1].toUpperCase()==="WELLS-TVP"?"WELLS":m[1].toUpperCase(), val=m[2].replace(/:$/,"").replace(".",",").toUpperCase();
    const re=new RegExp(nome.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"( SCORE| PARA TVP)?(:)? ___"); t=t.replace(re,(_,a,b)=>nome+(a||"")+(b||"")+" "+val); });
  const ln=("CALCULADORA ("+A.n+"): "+(R.t||"")+(R.s.length?". "+R.s.join("; "):"")).toUpperCase();
  t=t.replace(/^CALCULADORA \(.*\n?/m,"");
  const i=t.indexOf("#P:"); t = i>=0 ? t.slice(0,i).replace(/\s*$/,"")+"\n"+ln+"\n\n"+t.slice(i) : t+"\n"+ln;
  p.txt=t; if(wasGen) p.gen="\u0000"; spSalva(); spRender(); toast("Escore inserido no #A");
}

// ===== ROTEIROS DE ATENDIMENTO (coluna direita do SOAP) =====
// perguntas: [chave, pergunta, por quê]  ·  exame: [o que, por quê]  ·  caminhos: [nível g/y/r, título, conduta, condição(A,V,id)]
// exames: [exame, quando pedir, por quê]  ·  destino: {alta, obs, intern}
const RS=(A,k)=>A[k]==="s", RN=(A,k)=>A[k]==="n";
const SP_ROT = {
 torax:{n:"Dor torácica", calc:["dt","disp","tvp"], ref:"SBC — SCA sem supra 2021; AHA/ACC Dor torácica 2021; ESC SCA 2023; ESC TEP 2019.",
  perg:[["ecg","Checagem: o ECG (feito em até 10 min) mostra supra de ST ou oclusão (Sgarbossa/Barcelona no BRE)?","Supra de ST = IAM com supra: reperfusão imediata. É a primeira decisão, antes de qualquer outra pergunta."],
   ["tipica","A dor é em aperto, peso, pressão ou queimação retroesternal?","Dor anginosa típica é o principal preditor clínico de SCA. Idosos, mulheres e diabéticos podem ter dor atípica ou só dispneia."],
   ["irrad","Irradia para braço(s), mandíbula ou pescoço?","Irradiação para os dois braços ou para o ombro direito aumenta bastante a probabilidade de IAM."],
   ["esforco","Começou ou piora com esforço e melhora com repouso?","Padrão de isquemia por aumento de demanda (angina)."],
   ["assoc","Há sudorese, náuseas, dispneia ou síncope junto com a dor?","Sintomas autonômicos associados aumentam a chance de IAM."],
   ["fr","Tem fatores de risco (HAS, DM, tabagismo, dislipidemia, DAC prévia, idade > 50)?","Entram no HEART. DAC prévia (IAM, stent, revascularização) eleva muito o risco."],
   ["subita","Início súbito, lancinante, intensidade máxima desde o começo, migrando para o dorso?","Sugere dissecção de aorta: exige imagem e contraindica AAS e anticoagulação até excluir."],
   ["pleur","Piora ao respirar fundo, tossir ou mudar de posição?","Dor pleurítica aponta para TEP, pneumonia, pneumotórax ou pericardite (melhora ao inclinar para frente)."],
   ["tep","Imobilização, cirurgia recente, câncer, TVP prévia, hemoptise ou perna inchada de um lado?","São fatores do Wells/PERC: levantam a hipótese de TEP."],
   ["palp","A dor é reproduzida exatamente ao apertar o tórax?","Reduz a probabilidade de SCA, mas não exclui sozinha (ECG e troponina ainda são necessários se houver risco)."],
   ["cocaina","Usou cocaína ou outros estimulantes?","Vasoespasmo e IAM em jovens; na intoxicação aguda, evitar betabloqueador e usar benzodiazepínico."]],
  exame:[["ECG em até 10 minutos","Supra de ST muda tudo. ECG normal não exclui SCA: repetir se a dor persistir ou voltar."],["PA nos dois braços e pulsos","Diferença > 20 mmHg ou pulso ausente sugere dissecção de aorta."],["Ausculta cardíaca","Sopro novo (complicação mecânica, dissecção), atrito pericárdico, B3 (IC)."],["Ausculta pulmonar","MV abolido (pneumotórax), crepitações (IC, pneumonia)."],["Membros inferiores","Edema assimétrico ou empastamento → TVP/TEP."],["Palpação da parede torácica","Dor reproduzida → osteomuscular, depois de afastar causas graves."]],
  cam:[["r","IAM com supra de ST — protocolo agora","AAS 300 mg, regulação/hemodinâmica; angioplastia se ≤ 120 min, senão trombólise com meta porta-agulha ≤ 30 min.",A=>RS(A,"ecg")],
   ["r","Suspeita de dissecção de aorta","AngioTC de aorta urgente; controle de FC e PA; NÃO dar AAS nem anticoagulante antes de excluir.",A=>RS(A,"subita")],
   ["r","SCA provável — alto risco","Monitorização, AAS 300 mg, troponina seriada, anticoagulação se troponina positiva/ECG isquêmico, regulação.",A=>RS(A,"tipica")&&(RS(A,"assoc")||RS(A,"esforco"))&&RS(A,"fr")],
   ["y","Dor possivelmente isquêmica — estratificar","ECG seriado, troponina 0 h e repetida, HEART (calculadora abaixo).",A=>(RS(A,"tipica")||RS(A,"irrad")||RS(A,"esforco"))&&!RS(A,"ecg")],
   ["y","Pensar em TEP","Wells e PERC (calculadora de dispneia abaixo): baixa probabilidade → D-dímero; alta → angioTC.",(A,V)=>RS(A,"pleur")&&(RS(A,"tep")||(V.fc!=null&&V.fc>100))],
   ["y","Dor pleurítica sem fatores de TEP","RX de tórax (pneumonia, pneumotórax) e ECG (pericardite: supra difuso e infra de PR).",A=>RS(A,"pleur")&&RN(A,"tep")],
   ["y","Dor associada a cocaína","Benzodiazepínico, nitrato, AAS; evitar betabloqueador; ECG e troponina.",A=>RS(A,"cocaina")],
   ["g","Provável osteomuscular","Se ECG normal e sem fatores de risco: analgesia e alta com sinais de alarme.",A=>RS(A,"palp")&&RN(A,"tipica")&&RN(A,"esforco")&&!RS(A,"subita")]],
  exames:[["Troponina (0 h e repetida)","Sempre que houver possibilidade de SCA","Detecta lesão miocárdica; uma dosagem única e precoce não exclui IAM."],["RX de tórax","Dor pleurítica, dispneia, febre ou suspeita de dissecção","Pneumotórax, pneumonia, congestão, alargamento do mediastino."],["D-dímero","Só para TEP de probabilidade baixa/intermediária com PERC positivo","Alto valor preditivo negativo; na alta probabilidade não ajuda — vá direto à angioTC."],["AngioTC de aorta/tórax","Suspeita de dissecção ou TEP provável","Diagnóstico definitivo."],["Hemograma, eletrólitos, creatinina, coagulograma","SCA provável ou antes de anticoagular","Segurança da terapia e diferenciais (anemia, hipocalemia)."],["Dispensável","Jovem sem fatores de risco, dor claramente osteomuscular, ECG normal","Exames não mudam a conduta e atrasam o atendimento."]],
  dest:{alta:["HEART ≤ 3 com troponina seriada negativa e ECG sem alteração","Dor osteomuscular típica, ECG normal, sem fatores de risco"],obs:["HEART 4–6: troponina seriada e reavaliação","Dor pleurítica aguardando exames"],intern:["Supra de ST, troponina positiva ou HEART ≥ 7","Instabilidade hemodinâmica, dissecção ou TEP confirmados"]}},
 abd:{n:"Dor abdominal", calc:["abd"], ref:"WSES apendicite 2020; Tokyo Guidelines 2018; Atlanta 2012; ACR Appropriateness Criteria — dor abdominal aguda.",
  perg:[["perit","Exame: há defesa involuntária, descompressão brusca positiva difusa ou abdome em tábua?","Peritonite = abdome agudo cirúrgico até prova em contrário (perfuração, apendicite complicada)."],
   ["fertil","Mulher em idade fértil com atraso menstrual, sangramento ou possibilidade de gestação?","Gravidez ectópica rota mata; β-hCG é obrigatório em toda mulher em idade fértil com dor abdominal."],
   ["idoso","Idade > 65, FA/vasculopatia, imunossupressão ou anticoagulante?","Nesses pacientes o exame subestima a gravidade: pensar em isquemia mesentérica, aneurisma de aorta, perfuração tamponada."],
   ["sangue","Vômito com sangue, fezes pretas (melena) ou sangue nas fezes?","Hemorragia digestiva muda a prioridade: estabilizar e EDA."],
   ["obstr","Dor difusa em cólica com distensão, vômitos e parada de gases/fezes?","Quadro de obstrução intestinal (bridas, hérnia encarcerada, volvo)."],
   ["fid","A dor começou em torno do umbigo e migrou para a fossa ilíaca direita?","Migração é o dado mais específico da apendicite (Alvarado)."],
   ["hcd","Dor no hipocôndrio direito/epigástrio após refeição gordurosa?","Origem biliar (cólica biliar, colecistite)."],
   ["febre","Tem febre?","Febre + dor biliar = colecistite; febre + icterícia = colangite; febre + FID = apendicite mais provável."],
   ["icter","Icterícia, urina escura ou fezes claras?","Obstrução da via biliar (coledocolitíase); com febre = colangite (urgência)."],
   ["faixa","Dor epigástrica intensa em faixa irradiando para as costas?","Pancreatite aguda: dosar lipase."],
   ["colica","Dor lombar em cólica, intensa, irradiando para a virilha?","Cólica renal (ver roteiro urinário); em > 50 anos, excluir aneurisma de aorta."],
   ["epi","Dor epigástrica em queimação, relacionada a jejum/AINE, sem sinais de alarme?","Dispepsia/gastrite: tratamento empírico; em ≥ 50 anos ou fatores de risco, ECG (IAM inferior)."]],
  exame:[["Inspeção","Distensão, cicatrizes (bridas), hérnias, equimoses."],["Ausculta","RHA aumentados/metálicos (obstrução) ou ausentes (íleo, peritonite)."],["Palpação começando longe da dor","Localiza a dor, defesa, massas, Murphy, McBurney, Blumberg, Rovsing, psoas."],["Giordano e orifícios herniários","Causa urinária; hérnia encarcerada é causa de obstrução que passa despercebida."],["Toque retal","Se sangramento, obstrução ou dor pélvica."],["Exame ginecológico","Dor pélvica em mulher: DIP, ectópica, torção ovariana."]],
  cam:[["r","Abdome agudo peritonítico","Jejum, analgesia, hidratação, antibiótico se perfuração; RX de tórax em pé e TC; cirurgia geral imediata.",A=>RS(A,"perit")],
   ["r","Possível gravidez ectópica","β-hCG + USG transvaginal; instável → cirurgia/maternidade imediatamente.",A=>RS(A,"fertil")],
   ["r","Hemorragia digestiva","2 acessos, Hb, tipagem, IBP EV; EDA em até 24 h (12 h se varizes).",A=>RS(A,"sangue")],
   ["r","Obstrução intestinal provável","Jejum, SNG, hidratação e eletrólitos; RX/TC; avaliação cirúrgica.",A=>RS(A,"obstr")],
   ["r","Colangite (febre + icterícia)","Hemoculturas, ceftriaxona + metronidazol, drenagem biliar; internação.",A=>RS(A,"febre")&&RS(A,"icter")],
   ["r","Idoso/vasculopata: limiar baixo","Laboratório completo com lactato e TC; pensar em isquemia mesentérica, aneurisma e IAM.",A=>RS(A,"idoso")],
   ["r","Colecistite provável","USG, hemograma, função hepática; ATB, jejum e cirurgia (internação).",A=>RS(A,"hcd")&&RS(A,"febre")],
   ["y","Apendicite possível — Alvarado","Hemograma, PCR, EAS, β-hCG; Alvarado (calculadora abaixo); USG/TC conforme escore.",A=>RS(A,"fid")],
   ["y","Pancreatite? Dosar lipase","Lipase > 3× LSN confirma; hidratação, analgesia, internação.",A=>RS(A,"faixa")],
   ["y","Cólica renal","Analgesia com AINE; EAS, creatinina, USG; > 50 anos excluir aneurisma (roteiro urinário).",A=>RS(A,"colica")],
   ["g","Cólica biliar provável","Analgesia/antiespasmódico, USG eletivo, dieta, cirurgia eletiva.",A=>RS(A,"hcd")&&RN(A,"febre")&&!RS(A,"icter")],
   ["g","Dispepsia / gastrite","IBP, antiácido; ECG se ≥ 50 anos; EDA ambulatorial se sinais de alarme.",A=>RS(A,"epi")&&!RS(A,"perit")&&!RS(A,"sangue")]],
  exames:[["Hemograma e PCR","Suspeita de causa inflamatória/infecciosa (apendicite, colecistite, diverticulite)","Leucocitose entra no Alvarado e na gravidade."],["Lipase (ou amilase)","Dor epigástrica intensa, em faixa, etilista ou litíase","Confirma pancreatite (> 3× LSN)."],["TGO/TGP, bilirrubinas, FA/GGT","Dor biliar, icterícia","Diferencia cólica, coledocolitíase, colangite e hepatite."],["EAS","Dor em flanco, lombar ou hipogástrio","ITU e hematúria (cálculo)."],["β-hCG","Toda mulher em idade fértil","Excluir ectópica antes de qualquer outro raciocínio."],["USG de abdome","Biliar, ginecológico, apendicite em jovem/gestante/criança","Sem radiação, boa para vesícula e pelve."],["TC de abdome","Idoso, dúvida diagnóstica, suspeita de complicação","Maior acurácia geral."],["ECG","Dor epigástrica ≥ 50 anos ou com fatores de risco","IAM inferior se apresenta como dor epigástrica."],["Dispensável","Dispepsia típica em jovem sem sinais de alarme","Tratar empiricamente e reavaliar."]],
  dest:{alta:["Dispepsia, cólica biliar ou dor inespecífica que melhorou, exame normal, tolerando VO","Alvarado ≤ 4 com reavaliação garantida em 12–24 h"],obs:["Alvarado 5–6: reavaliação seriada em 6–12 h","Dor que não melhora com a primeira analgesia"],intern:["Peritonite, obstrução, colecistite, colangite, pancreatite, HDA","Idoso com dor importante sem diagnóstico"]}},
 disp:{n:"Dispneia", calc:["disp","tvp"], ref:"ESC TEP 2019; SBPT PAC 2018; GINA 2024; GOLD 2024; SBC IC 2021; WAO anafilaxia 2020.",
  perg:[["grave","Não consegue completar frases, está confuso, cianótico ou com uso de musculatura acessória?","Sinais de insuficiência respiratória: estabilizar antes de investigar (O2, VNI, IOT)."],
   ["anaf","Começou minutos após medicamento, alimento ou picada, com urticária ou inchaço de lábios?","Anafilaxia: adrenalina IM é a primeira medida."],
   ["subita","Início súbito?","Súbita: TEP, pneumotórax, edema agudo de pulmão. Progressiva: pneumonia, IC, DPOC."],
   ["dortor","Dor torácica junto?","Dor pleurítica (TEP, pneumotórax, pneumonia) ou anginosa (SCA, que pode se apresentar como dispneia)."],
   ["febre","Febre e tosse produtiva?","Pneumonia: CURB-65 define onde tratar."],
   ["sibil","Chiado, asma ou DPOC conhecidos?","Broncoespasmo: broncodilatador e corticoide; definir gravidade pela fala, SpO2 e PFE."],
   ["ic","Ortopneia, dispneia paroxística noturna ou edema de pernas?","Congestão: IC descompensada."],
   ["tep","Imobilização, cirurgia recente, câncer, TVP prévia, hemoptise ou perna inchada de um lado?","Fatores de Wells/PERC para TEP."],
   ["ansied","Formigamento perioral/mãos com estressor claro, SpO2 normal?","Crise de ansiedade é diagnóstico de exclusão, só depois de afastar causas orgânicas."]],
  exame:[["SpO2, FR e esforço","Definem gravidade e necessidade de O2/VNI."],["Ausculta","Sibilos (broncoespasmo), crepitações focais (pneumonia), bilaterais (IC), MV abolido (pneumotórax/derrame)."],["Turgência jugular e edema","Congestão (IC)."],["MMII","Assimetria → TVP/TEP."],["Pele e via aérea","Urticária, angioedema, estridor → anafilaxia."]],
  cam:[["r","Insuficiência respiratória","Sala vermelha: O2/VNI, monitorização, gasometria, RX, ECG; IOT se rebaixamento ou fadiga.",(A,V)=>RS(A,"grave")||(V.sat!=null&&V.sat<90)||(V.fr!=null&&V.fr>30)],
   ["r","Anafilaxia","Adrenalina 0,5 mg IM imediata, O2, volume; observar ≥ 6 h.",A=>RS(A,"anaf")],
   ["y","Pensar em TEP","Wells/PERC (calculadora abaixo); D-dímero se baixa probabilidade, angioTC se alta.",(A,V)=>RS(A,"tep")||(RS(A,"subita")&&RS(A,"dortor"))],
   ["y","Pneumonia — CURB-65","RX de tórax; CURB-65 define ambulatório × internação.",A=>RS(A,"febre")],
   ["y","Broncoespasmo (asma/DPOC)","Broncodilatador + corticoide; reavaliar em 1 h; internar se SpO2 < 92% após tratamento.",A=>RS(A,"sibil")],
   ["y","IC descompensada","RX, ECG, troponina, BNP; furosemida EV; VNI se EAP.",A=>RS(A,"ic")],
   ["g","Possível crise de ansiedade","Só após excluir causas orgânicas (SpO2, ECG, exame normal): acolhimento e orientação.",A=>RS(A,"ansied")&&!RS(A,"grave")&&!RS(A,"tep")&&!RS(A,"febre")&&!RS(A,"ic")]],
  exames:[["Oximetria / gasometria","Todos; gasometria se SpO2 < 90%, DPOC grave ou rebaixamento","Hipoxemia e hipercapnia (indicação de VNI)."],["RX de tórax","Febre, suspeita de IC, pneumotórax, sem diagnóstico claro","Pneumonia, congestão, pneumotórax, derrame."],["ECG","Dispneia sem causa óbvia, dor torácica, IC","SCA, arritmia, sinais de sobrecarga de VD (TEP)."],["BNP/NT-proBNP","Dúvida entre IC e causa pulmonar","Valor normal praticamente exclui IC."],["D-dímero","TEP de probabilidade baixa com PERC positivo","Exclui TEP se negativo."],["AngioTC de tórax","TEP provável ou D-dímero positivo","Diagnóstico de TEP."],["Dispensável","Asma leve típica que responde bem","RX não muda a conduta na crise não complicada."]],
  dest:{alta:["Pneumonia CURB-65 0–1 tolerando VO","Asma/DPOC com boa resposta (SpO2 ≥ 92–94%, fala normal)","TEP excluído por PERC/D-dímero"],obs:["Broncoespasmo com resposta parcial","CURB-65 2"],intern:["Insuficiência respiratória, CURB-65 ≥ 3, SpO2 < 92%","TEP confirmado com instabilidade ou disfunção de VD, IC refratária, anafilaxia grave"]}},
 cef:{n:"Cefaleia", calc:["cef"], ref:"ACEP — cefaleia aguda 2019; Ottawa SAH Rule (Perry, 2013); SBCe; AHS 2021.",
  perg:[["subita","Começou de forma súbita, atingindo o máximo em menos de 1 minuto (\"trovoada\")?","Hemorragia subaracnoide até prova em contrário: TC imediata."],
   ["pior","É a pior dor de cabeça da vida ou diferente de todas as anteriores?","Mudança de padrão é bandeira vermelha."],
   ["febre","Febre com rigidez de nuca, vômitos ou confusão?","Meningite/encefalite: antibiótico empírico sem esperar exames."],
   ["deficit","Fraqueza, alteração da fala, visão dupla, convulsão ou alteração de consciência?","Déficit focal: lesão estrutural, AVC ou hemorragia."],
   ["nova50","Primeira cefaleia desse tipo após os 50 anos?","Arterite temporal, tumor, hemorragia."],
   ["gest","Gestante ou puérpera?","Pré-eclâmpsia, trombose venosa cerebral."],
   ["imuno","Imunossupressão, HIV ou câncer?","Infecções oportunistas e metástases."],
   ["trauma","Trauma de crânio ou uso de anticoagulante?","Hematoma intracraniano: TC."],
   ["valsalva","Piora ao tossir/esforço, ao deitar, ou acorda de madrugada com a dor?","Sugere hipertensão intracraniana."],
   ["habitual","A dor é igual às crises que o paciente já tem (enxaqueca/tensional conhecida)?","Padrão habitual sem bandeiras vermelhas = cefaleia primária: tratar sem exames."]],
  exame:[["Sinais vitais e temperatura","Febre (infecção), PA muito elevada (encefalopatia, pré-eclâmpsia)."],["Rigidez de nuca, Kernig, Brudzinski","Meningite, HSA."],["Exame neurológico completo","Déficit focal, alteração de consciência, ataxia."],["Fundo de olho (se possível)","Papiledema = hipertensão intracraniana."],["Palpação de artéria temporal (> 50 anos)","Arterite temporal."]],
  cam:[["r","Investigar hemorragia subaracnoide","TC sem contraste imediata; > 6 h com TC normal → punção lombar ou angioTC.",A=>RS(A,"subita")],
   ["r","Suspeita de meningite","Hemoculturas e ceftriaxona 2 g + dexametasona imediatamente; TC antes da PL só se déficit, convulsão, imunossupressão ou rebaixamento.",A=>RS(A,"febre")],
   ["r","Déficit neurológico","TC de crânio imediata; protocolo de AVC se dentro da janela.",A=>RS(A,"deficit")],
   ["y","Bandeira vermelha — neuroimagem","TC de crânio (RM se disponível); exames conforme a bandeira (VHS/PCR > 50 anos; PA e proteinúria na gestante).",A=>["pior","nova50","gest","imuno","trauma","valsalva"].some(k=>RS(A,k))],
   ["g","Cefaleia primária (padrão habitual)","Dipirona/AINE + metoclopramida EV; sem exames de imagem; alta com orientações.",A=>RS(A,"habitual")&&["subita","pior","febre","deficit","nova50","gest","imuno","trauma","valsalva"].every(k=>RN(A,k))]],
  exames:[["TC de crânio sem contraste","Trovoada, déficit, trauma/anticoagulante, bandeiras vermelhas","Hemorragia, massa, hidrocefalia; sensibilidade ~100% para HSA nas primeiras 6 h."],["Punção lombar","Suspeita de meningite; HSA com TC normal após 6 h","Diagnóstico de infecção e xantocromia."],["VHS/PCR","Cefaleia nova após 50 anos","Arterite temporal."],["PA e proteinúria","Gestante/puérpera","Pré-eclâmpsia."],["Dispensável","Enxaqueca/tensional no padrão habitual","Imagem não muda a conduta e expõe à radiação."]],
  dest:{alta:["Cefaleia primária no padrão habitual com melhora","TC normal em quadro de baixo risco"],obs:["Aguardando resposta à analgesia","Aguardando TC"],intern:["HSA, meningite, lesão estrutural, AVC","Dor refratária ou bandeira vermelha sem diagnóstico"]}},
 tont:{n:"Tontura / vertigem", calc:["vert"], ref:"TiTrATE (Newman-Toker & Edlow, 2015); HINTS (Kattah, 2009); AAO-HNS VPPB 2017.",
  perg:[["alarme","Cefaleia/cervicalgia súbita, visão dupla, fala enrolada, dificuldade para engolir, fraqueza ou dormência?","Sinais de causa central (AVC de fossa posterior)."],
   ["anda","Não consegue andar sem apoio?","Ataxia de marcha grave sugere causa central mesmo com o resto do exame normal."],
   ["pre","A sensação é de que vai desmaiar (escurecimento da vista), e não de girar?","Pré-síncope: causa cardiovascular/metabólica, não vestibular."],
   ["posic","Crises de segundos, desencadeadas ao deitar, levantar ou virar na cama?","Padrão típico de VPPB."],
   ["dix","Dix-Hallpike positivo (nistagmo torcional para cima, com latência e fatigável)?","Confirma VPPB de canal posterior → manobra de Epley."],
   ["cont","Vertigem contínua há horas/dias, com náuseas e piora ao mexer a cabeça?","Síndrome vestibular aguda: neurite × AVC — aplicar HINTS."],
   ["hints","HINTS periférico (impulso cefálico alterado + nistagmo unidirecional + sem skew)?","HINTS periférico, feito por examinador treinado, é mais sensível que a RM precoce para excluir AVC."],
   ["audi","Perda auditiva súbita junto?","Labirintite ou AVC de AICA."],
   ["risco","Idade > 60 ou vários fatores de risco vascular?","Aumenta a probabilidade de causa vascular: limiar baixo para imagem."]],
  exame:[["Nistagmo espontâneo e evocado pelo olhar","Unidirecional horizontal → periférico; muda de direção, vertical ou torsional puro → central."],["HINTS (impulso cefálico, nistagmo, skew)","Só na síndrome contínua com nistagmo."],["Dix-Hallpike e supine roll test","Vertigem posicional (canal posterior e horizontal)."],["Marcha e coordenação","Ataxia = alarme."],["PA deitado e em pé, ECG, HGT","Pré-síncope."]],
  cam:[["r","Suspeita de causa central","RM com difusão (TC normal não exclui), protocolo de AVC se janela, internação.",A=>RS(A,"alarme")||RS(A,"anda")||RN(A,"hints")],
   ["y","Pré-síncope","ECG, HGT, PA ortostática, hemograma — seguir o roteiro de síncope.",A=>RS(A,"pre")],
   ["g","VPPB","Manobra de Epley; sem exames; supressor vestibular no máximo 1–3 dias.",A=>RS(A,"posic")&&RS(A,"dix")],
   ["y","Vertigem posicional sem Dix-Hallpike típico","Fazer supine roll test (canal horizontal); atípico → considerar causa central.",A=>RS(A,"posic")&&RN(A,"dix")],
   ["g","Neurite vestibular provável","HINTS periférico: sintomáticos por até 3 dias, deambulação precoce, alta.",A=>RS(A,"cont")&&RS(A,"hints")&&!RS(A,"alarme")&&!RS(A,"anda")],
   ["y","Síndrome vestibular aguda — completar HINTS","Sem HINTS confiável ou com risco vascular alto → RM.",A=>RS(A,"cont")&&!A.hints],
   ["y","Perda auditiva súbita associada","Otorrino urgente; considerar AVC de AICA.",A=>RS(A,"audi")]],
  exames:[["Nenhum na VPPB típica","Dix-Hallpike positivo, sem alarmes","Diagnóstico clínico."],["RM com difusão","Alarme, HINTS central/incerto, risco vascular alto","Detecta AVC de fossa posterior."],["TC de crânio","Só se RM indisponível ou suspeita de hemorragia","Baixa sensibilidade para isquemia de fossa posterior."],["ECG, HGT, hemograma","Pré-síncope","Arritmia, hipoglicemia, anemia."]],
  dest:{alta:["VPPB tratada","Neurite com HINTS periférico, andando e tolerando VO"],obs:["Vômitos sem controle","Aguardando melhora para deambular"],intern:["Causa central suspeita","Incapaz de andar ou de manter hidratação"]}},
 tce:{n:"TCE", calc:["tce"], ref:"Canadian CT Head Rule (Stiell, 2001); NEXUS (Hoffman, 2000); ATLS 10ª ed.; PECARN (crianças).",
  perg:[["pc","Houve perda de consciência, amnésia ou desorientação testemunhada?","Define se a regra canadense se aplica (TCE leve com GCS 13–15)."],
   ["gcs","Glasgow < 15 duas horas após o trauma?","Critério de alto risco para lesão neurocirúrgica."],
   ["vom","Dois ou mais episódios de vômito?","Alto risco."],
   ["base","Sinais de fratura de base de crânio (hemotímpano, olhos de guaxinim, Battle, rinorreia/otorreia) ou fratura aberta/afundamento?","Alto risco."],
   ["acoag","Usa anticoagulante ou tem coagulopatia?","Fora da regra: TC sempre (risco de hematoma tardio)."],
   ["conv","Convulsão após o trauma ou déficit focal?","Fora da regra: TC indicada."],
   ["amn","Amnésia de ≥ 30 minutos antes do trauma?","Médio risco."],
   ["mec","Mecanismo perigoso (atropelamento, ejeção, queda > 1 m ou 5 degraus)?","Médio risco."],
   ["cerv","Dor na linha média cervical, intoxicação, déficit ou lesão que distrai?","NEXUS: se qualquer um, imagem da coluna cervical."]],
  exame:[["Glasgow seriado e pupilas","Queda de ≥ 2 pontos ou anisocoria = TC imediata."],["Sinais de fratura de base","Hemotímpano, equimose periorbitária/retroauricular, liquorreia."],["Couro cabeludo","Afundamento, ferimentos (sutura, antitetânica)."],["Coluna cervical (linha média)","NEXUS."],["Neurológico focal","Força, fala, coordenação."]],
  cam:[["r","TC de crânio indicada","Critérios de alto risco, fora da regra ou idade ≥ 65.",(A,V,id)=>["gcs","vom","base","acoag","conv"].some(k=>RS(A,k))||(RS(A,"pc")&&id!=null&&id>=65)],
   ["y","TC de crânio indicada — médio risco","Amnésia ≥ 30 min ou mecanismo perigoso.",A=>RS(A,"amn")||RS(A,"mec")],
   ["y","Imagem de coluna cervical","NEXUS positivo: manter colar e TC cervical.",A=>RS(A,"cerv")],
   ["g","Sem indicação de TC","Regra canadense negativa: alta com acompanhante por 24 h e sinais de alarme.",(A,V,id)=>RS(A,"pc")&&["gcs","vom","base","acoag","conv","amn","mec"].every(k=>RN(A,k))&&(id==null||id<65)],
   ["g","TCE mínimo (sem perda de consciência/amnésia)","Regra não se aplica; em geral sem TC se exame normal e sem fatores de risco.",A=>RN(A,"pc")&&!RS(A,"acoag")&&!RS(A,"conv")]],
  exames:[["TC de crânio sem contraste","Regra canadense positiva ou fora da regra","Exame de escolha; RX de crânio não tem utilidade."],["TC de coluna cervical","NEXUS positivo","Mais sensível que RX."],["Dispensável","Regra canadense e NEXUS negativos","Evita radiação desnecessária."]],
  dest:{alta:["Regra canadense negativa ou TC normal, com acompanhante por 24 h"],obs:["Anticoagulado com TC normal (considerar 12–24 h)","Intoxicado até reavaliação neurológica confiável"],intern:["Lesão na TC","Glasgow em queda ou déficit"]}},
 febre:{n:"Febre / infecção / dengue", calc:["sepse","dengue"], ref:"Surviving Sepsis Campaign 2021; ILAS; MS — Dengue 2024; IDSA neutropenia febril.",
  perg:[["confus","Confusão, sonolência ou agitação nova?","Critério do qSOFA: disfunção orgânica."],
   ["hipot","Tontura ao levantar, desmaio, extremidades frias ou pele mosqueada?","Hipoperfusão: choque séptico ou dengue grave."],
   ["neutro","Quimioterapia recente ou neutropenia conhecida?","Neutropenia febril: ATB na 1ª hora, independente do foco."],
   ["snc","Cefaleia intensa com rigidez de nuca ou petéquias?","Meningite/meningococcemia: antibiótico imediato."],
   ["dengue","Febre alta súbita com dor no corpo, dor atrás dos olhos e manchas, em área com dengue?","Dengue: classificar em grupos A–D."],
   ["alarme","Dor abdominal intensa, vômitos persistentes, sangramento de mucosa, letargia ou tontura ao levantar?","Sinais de alarme da dengue = grupo C (internação e hidratação EV)."],
   ["resp","Tosse, dispneia ou dor ao respirar?","Foco respiratório (ver roteiro de dispneia)."],
   ["urin","Ardência para urinar, dor lombar?","Foco urinário (ver roteiro urinário)."],
   ["pele","Área vermelha, quente e dolorosa na pele?","Celulite/abscesso."],
   ["comorb","Idoso, imunossuprimido, diabético ou com comorbidade importante?","Limiar mais baixo para exames e internação."]],
  exame:[["Sinais vitais completos (PA, FC, FR, SpO2, Tax)","qSOFA/SIRS e choque."],["Estado mental","Disfunção orgânica."],["Perfusão (TEC, extremidades, diurese)","Choque oculto."],["Pele (petéquias, prova do laço)","Meningococcemia, dengue."],["Busca de foco por sistemas","Pulmão, urina, abdome, pele, SNC, cateteres."]],
  cam:[["r","Sepse provável — protocolo","Lactato, hemoculturas, ATB na 1ª hora, volume se hipotensão; internação.",(A,V)=>((V.pas!=null&&V.pas<=100?1:0)+(V.fr!=null&&V.fr>=22?1:0)+(RS(A,"confus")?1:0))>=2||RS(A,"hipot")],
   ["r","Neutropenia febril","Hemoculturas e cefepime na 1ª hora; internação.",A=>RS(A,"neutro")],
   ["r","Suspeita de meningite/meningococcemia","Ceftriaxona 2 g + dexametasona imediatamente; precaução de gotículas.",A=>RS(A,"snc")],
   ["r","Dengue com sinais de alarme (grupo C)","Hidratação EV 10 mL/kg na 1ª hora, exames, internação; notificar.",A=>RS(A,"dengue")&&RS(A,"alarme")],
   ["y","Dengue — classificar","Calculadora da dengue abaixo (grupos A/B); hidratação oral e retorno no dia da defervescência.",A=>RS(A,"dengue")&&!RS(A,"alarme")],
   ["y","Foco definido","Seguir o roteiro do foco (dispneia, urinário, pele) e tratar.",A=>RS(A,"resp")||RS(A,"urin")||RS(A,"pele")],
   ["y","Comorbidade/idoso","Hemograma, PCR, EAS, RX conforme foco; reavaliar antes da alta.",A=>RS(A,"comorb")]],
  exames:[["Lactato + hemoculturas","Suspeita de sepse","Gravidade e agente; colher antes do ATB sem atrasá-lo."],["Hemograma","Dengue grupo B ou maior, comorbidade, sepse","Hematócrito (hemoconcentração), plaquetas, leucócitos."],["EAS, RX de tórax","Conforme o foco","Confirmar o foco."],["Punção lombar","Suspeita de meningite","Diagnóstico; não atrasar o ATB."],["Dispensável","Febre viral com foco claro e paciente bem","Tratamento sintomático."]],
  dest:{alta:["Dengue grupo A/B com hemograma normal","Foco tratável em VO, sem disfunção"],obs:["Dengue grupo B aguardando hemograma"],intern:["Sepse, neutropenia febril, meningite","Dengue grupos C/D"]}},
 uro:{n:"Sintomas urinários / cólica renal", calc:["itu","ure"], ref:"IDSA 2011; EAU Urological Infections e Urolithiasis 2024; FEBRASGO.",
  perg:[["disu","Ardência para urinar, urgência ou aumento da frequência?","Sintomas de cistite."],
   ["corr","Corrimento ou prurido vaginal?","Sugere vaginite/IST e reduz a probabilidade de ITU."],
   ["febre","Febre ou calafrios?","Febre = ITU alta (pielonefrite) ou prostatite."],
   ["lomb","Dor lombar ou Giordano positivo?","Pielonefrite ou cálculo."],
   ["colica","Dor lombar súbita, em cólica, muito intensa, irradiando para a virilha?","Cólica renal."],
   ["vom","Vômitos que impedem tomar remédio pela boca?","Indica tratamento EV/internação."],
   ["comp","Homem, gestante, diabético descompensado, imunossuprimido, sonda ou alteração urológica?","ITU complicada: cultura obrigatória e tratamento mais longo."],
   ["anuria","Urina muito pouco ou nada, ou tem rim único?","Obstrução com risco de lesão renal: urologia urgente."],
   ["aaa","Mais de 50 anos e primeiro episódio de \"cólica renal\"?","Excluir aneurisma de aorta, que imita cólica renal."]],
  exame:[["Sinais vitais","Febre, taquicardia e hipotensão (sepse)."],["Giordano e palpação abdominal","Pielonefrite, cálculo, diferenciais abdominais."],["Globo vesical","Retenção urinária."],["Exame genital (se corrimento ou homem)","Vaginite, IST, prostatite, torção testicular."],["Pulsos/massa pulsátil (> 50 anos)","Aneurisma de aorta."]],
  cam:[["r","Obstrução urinária infectada","Febre + cólica: hemoculturas, ATB EV e desobstrução (urologia) — não tratar só com antibiótico.",A=>RS(A,"colica")&&RS(A,"febre")],
   ["r","Pielonefrite grave","Vômitos, gestante febril ou sinais de sepse: ATB EV e internação.",(A,V)=>RS(A,"febre")&&(RS(A,"vom")||(RS(A,"comp")&&RS(A,"lomb"))||(V.pas!=null&&V.pas<90))],
   ["r","Anúria/rim único","Creatinina, USG urgente e urologia.",A=>RS(A,"anuria")],
   ["y","Excluir aneurisma de aorta","USG à beira-leito/angioTC antes de assumir cólica renal.",A=>RS(A,"aaa")&&RS(A,"colica")],
   ["y","Pielonefrite sem gravidade","EAS + urocultura, ceftriaxona dose inicial, ciprofloxacino VO 7 dias, retorno 48–72 h.",A=>(RS(A,"febre")||RS(A,"lomb"))&&!RS(A,"colica")&&!RS(A,"vom")],
   ["y","Cólica renal","AINE + dipirona, EAS, creatinina, USG; tansulosina se cálculo distal ≤ 10 mm.",A=>RS(A,"colica")&&!RS(A,"febre")],
   ["y","Cistite complicada","EAS + urocultura; tratamento 7 dias guiado pela cultura.",A=>RS(A,"disu")&&RS(A,"comp")&&!RS(A,"febre")],
   ["g","Cistite não complicada","Diagnóstico clínico; nitrofurantoína 5 dias ou fosfomicina dose única; sem exames.",A=>RS(A,"disu")&&RN(A,"febre")&&RN(A,"lomb")&&RN(A,"comp")],
   ["y","Corrimento associado","Exame ginecológico; tratar vaginite/IST se confirmada.",A=>RS(A,"corr")]],
  exames:[["EAS + urocultura","ITU complicada, pielonefrite, gestante, homem, recorrência","Confirma e guia o antibiótico."],["Hemograma, creatinina, PCR","Pielonefrite, cólica renal, sinais de sepse","Gravidade e função renal (dose de AINE)."],["USG de vias urinárias","Cólica renal, pielonefrite sem melhora em 72 h, suspeita de obstrução","Hidronefrose, cálculo, abscesso."],["TC sem contraste","Dúvida diagnóstica na cólica","Padrão-ouro para cálculo."],["Dispensável","Cistite não complicada em mulher não gestante","Diagnóstico clínico; cultura não muda o tratamento."]],
  dest:{alta:["Cistite","Pielonefrite leve tolerando VO","Cólica renal com dor controlada"],obs:["Dor que precisa de repetidas doses EV"],intern:["Obstrução infectada, anúria, pielonefrite grave, gestante com pielonefrite"]}},
 lomb:{n:"Lombalgia", calc:[], ref:"ACP — dor lombar 2017; NICE NG59; diretrizes de bandeiras vermelhas (IFOMPT 2020).",
  perg:[["cauda","Dificuldade para urinar, perda de urina/fezes ou dormência na região genital/períneo?","Síndrome da cauda equina: emergência cirúrgica — RM urgente."],
   ["deficit","Fraqueza progressiva em perna(s)?","Compressão radicular grave/medular: imagem urgente."],
   ["infec","Febre, imunossupressão, uso de droga EV ou procedimento recente na coluna?","Espondilodiscite/abscesso epidural."],
   ["cancer","Câncer prévio, perda de peso sem explicação ou dor noturna que não melhora em repouso?","Metástase."],
   ["fratura","Trauma, osteoporose, uso crônico de corticoide ou idade > 70?","Fratura vertebral."],
   ["aaa","Mais de 50 anos com dor abdominal/lombar pulsátil ou hipotensão?","Aneurisma de aorta."],
   ["urin","Ardência para urinar, febre ou dor em cólica?","Pielonefrite ou cálculo renal."],
   ["irrad","Dor irradiando abaixo do joelho, com formigamento no trajeto?","Radiculopatia (hérnia de disco): tratamento conservador na maioria."],
   ["mec","Piora ao movimentar e melhora em repouso, após esforço?","Padrão mecânico."]],
  exame:[["Força, sensibilidade e reflexos de MMII","Déficit radicular ou progressivo."],["Lasègue","Radiculopatia L5/S1."],["Sensibilidade perineal e tônus anal (se queixa urinária)","Cauda equina."],["Percussão de processos espinhosos","Fratura, infecção, metástase."],["Abdome e pulsos","Aneurisma, causa visceral."]],
  cam:[["r","Síndrome da cauda equina","RM urgente e neurocirurgia; sondagem se retenção.",A=>RS(A,"cauda")],
   ["r","Déficit neurológico progressivo","Imagem urgente (RM) e avaliação especializada.",A=>RS(A,"deficit")],
   ["r","Suspeita de aneurisma de aorta","USG à beira-leito/angioTC; cirurgia vascular.",A=>RS(A,"aaa")],
   ["y","Suspeita de infecção ou neoplasia","VHS/PCR, hemograma; RM; não dar alta sem plano de investigação.",A=>RS(A,"infec")||RS(A,"cancer")],
   ["y","Suspeita de fratura vertebral","RX (TC se dúvida); analgesia; ortopedia.",A=>RS(A,"fratura")],
   ["y","Causa urinária","Ver roteiro urinário: EAS, Giordano.",A=>RS(A,"urin")],
   ["g","Radiculopatia sem déficit","Analgesia, manter ativo; imagem só se persistir > 6 semanas ou déficit.",A=>RS(A,"irrad")&&RN(A,"deficit")&&RN(A,"cauda")],
   ["g","Lombalgia mecânica inespecífica","Sem imagem; AINE por até 7 dias (relaxante só se AINE contraindicado); calor local; manter-se ativo.",A=>RS(A,"mec")&&["cauda","deficit","infec","cancer","fratura","aaa"].every(k=>RN(A,k))]],
  exames:[["Nenhum","Lombalgia sem bandeiras vermelhas","Imagem não melhora o desfecho e aumenta intervenções desnecessárias."],["RX de coluna","Suspeita de fratura","Avaliação inicial de fratura."],["RM","Cauda equina, déficit progressivo, infecção, neoplasia","Exame de escolha para medula e raízes."],["VHS/PCR, hemograma","Suspeita de infecção ou neoplasia","Triagem."],["EAS","Sintomas urinários","Pielonefrite, hematúria (cálculo)."]],
  dest:{alta:["Lombalgia mecânica ou radiculopatia sem déficit, com dor controlada"],obs:["Dor refratária à analgesia"],intern:["Cauda equina, déficit progressivo, infecção, aneurisma"]}},
 membro:{n:"Trauma de membro", calc:[], ref:"Regras de Ottawa (tornozelo/pé e joelho); ATLS 10ª ed.; AAOS.",
  perg:[["exposta","Há ferida sobre a área da fratura/deformidade (fratura exposta)?","Fratura exposta: antibiótico EV precoce, antitetânica e ortopedia urgente."],
   ["nv","Pulso, perfusão, sensibilidade ou movimento alterados abaixo da lesão?","Lesão neurovascular: redução/ortopedia urgente."],
   ["comp","Dor desproporcional, que piora ao esticar passivamente os dedos, com membro tenso?","Síndrome compartimental: emergência (fasciotomia)."],
   ["deform","Deformidade evidente ou crepitação?","Fratura/luxação provável: RX e imobilização."],
   ["quadril","Idoso que caiu, com dor no quadril/virilha e não consegue andar (membro encurtado e rodado)?","Fratura de colo do fêmur: RX e internação."],
   ["ombro","Ombro com perda do contorno (\"dragona\") após queda/abdução?","Luxação glenoumeral: RX antes e depois da redução; avaliar nervo axilar."],
   ["escaf","Queda sobre a mão com dor na tabaqueira anatômica?","Fratura de escafoide: imobilizar mesmo com RX normal (risco de necrose)."],
   ["tendao","Ferimento na mão/dedo e não consegue fletir ou estender um dedo?","Lesão de tendão: exploração/cirurgia da mão."],
   ["ottawat","Tornozelo/pé: dor na borda posterior ou ponta dos maléolos, na base do 5º metatarso ou no navicular, ou não deu 4 passos?","Regra de Ottawa positiva = RX indicado."],
   ["ottawaj","Joelho: ≥ 55 anos, dor isolada na patela ou na cabeça da fíbula, não flete 90° ou não deu 4 passos?","Regra de Ottawa do joelho positiva = RX indicado."]],
  exame:[["Inspeção e palpação óssea dirigida","Deformidade, edema, ponto de dor."],["Pulsos, perfusão, sensibilidade e motricidade distais","Lesão neurovascular — documentar antes e depois de imobilizar/reduzir."],["Articulação acima e abaixo","Lesões associadas."],["Pele","Fratura exposta, ferimentos."],["Compartimentos","Tensos e dolorosos ao estiramento passivo."]],
  cam:[["r","Fratura exposta","Cefazolina EV, antitetânica, curativo estéril, imobilização, ortopedia urgente.",A=>RS(A,"exposta")],
   ["r","Comprometimento neurovascular","Alinhar/reduzir e imobilizar; ortopedia/vascular urgente.",A=>RS(A,"nv")],
   ["r","Síndrome compartimental","Retirar gesso/curativo compressivo, membro na altura do coração, cirurgia imediata.",A=>RS(A,"comp")],
   ["r","Fratura de colo do fêmur provável","RX de bacia e quadril, analgesia (bloqueio se disponível), internação/ortopedia.",A=>RS(A,"quadril")],
   ["y","Luxação de ombro","RX, redução sob analgesia/sedação, RX pós-redução, tipoia, ortopedia.",A=>RS(A,"ombro")],
   ["y","Suspeita de fratura de escafoide","RX com incidência de escafoide; imobilizar com gesso/tala incluindo o polegar e repetir RX em 10–14 dias.",A=>RS(A,"escaf")],
   ["y","Lesão de tendão","Exploração, sutura/encaminhamento para cirurgia da mão; tala.",A=>RS(A,"tendao")],
   ["y","RX indicado","Deformidade ou regra de Ottawa positiva: RX em 2 incidências, imobilização provisória.",A=>RS(A,"deform")||RS(A,"ottawat")||RS(A,"ottawaj")],
   ["g","Ottawa negativa — sem RX","Entorse/contusão: gelo, compressão, elevação, AINE, carga conforme tolerância.",A=>RN(A,"ottawat")||RN(A,"ottawaj")]],
  exames:[["RX em 2 incidências","Deformidade, Ottawa positiva, dor óssea localizada","Fratura/luxação; incluir articulações vizinhas."],["RX pós-redução","Após reduzir luxação/fratura","Confirmar redução."],["TC","Fratura articular complexa, escafoide/quadril com RX normal e alta suspeita","Maior acurácia."],["Dispensável","Regras de Ottawa negativas","Ottawa tem ~99% de sensibilidade: o RX não acrescenta."]],
  dest:{alta:["Entorse/contusão, fratura estável imobilizada com retorno à ortopedia"],obs:["Aguardando redução/analgesia"],intern:["Fratura exposta, de colo do fêmur, síndrome compartimental, lesão neurovascular"]}},
 sincope:{n:"Síncope", calc:[], ref:"ESC Síncope 2018; San Francisco Syncope Rule; Canadian Syncope Risk Score.",
  perg:[["ecg","Checagem: ECG alterado (bloqueio, QT longo, pré-excitação, Brugada, isquemia, arritmia)?","ECG alterado coloca a síncope em alto risco cardíaco."],
   ["esforco","Desmaiou durante esforço físico ou deitado?","Síncope cardíaca (arritmia, obstrução de via de saída)."],
   ["palpit","Teve palpitações logo antes?","Arritmia."],
   ["cardio","Tem doença cardíaca estrutural, IC ou história familiar de morte súbita < 50 anos?","Alto risco."],
   ["dortor","Dor torácica, dispneia ou cefaleia súbita associadas?","SCA, TEP, dissecção, HSA."],
   ["sang","Melena, sangramento ou palidez importante?","Síncope por hipovolemia/anemia (San Francisco: Ht < 30%)."],
   ["prodromo","Houve calor, náusea, suor e visão turva antes, em pé por muito tempo, dor ou emoção?","Padrão reflexo (vasovagal): baixo risco."],
   ["ortost","Ocorreu ao levantar, com remédio para pressão, diurético ou desidratação?","Hipotensão ortostática."],
   ["conv","Abalos prolongados, confusão por vários minutos depois ou mordedura lateral da língua?","Sugere crise convulsiva, não síncope."]],
  exame:[["PA e FC deitado e em pé","Queda de PAS ≥ 20 mmHg = hipotensão ortostática."],["Ausculta cardíaca","Sopro de estenose aórtica, cardiomiopatia hipertrófica."],["Neurológico","Déficit focal → não é síncope simples."],["Lesões da queda","TCE, fraturas."],["Toque retal (se suspeita de sangramento)","Melena."]],
  cam:[["r","Síncope de alto risco cardíaco","Monitorização, ECG seriado, troponina, ecocardiograma; internação/observação monitorizada.",A=>["ecg","esforco","palpit","cardio"].some(k=>RS(A,k))],
   ["r","Causa grave associada","Investigar SCA, TEP, dissecção ou HSA conforme o sintoma.",A=>RS(A,"dortor")],
   ["r","Hipovolemia/sangramento","Hb, tipagem, buscar sangramento (HDA); volume.",A=>RS(A,"sang")],
   ["y","Hipotensão ortostática","Hidratação, revisar medicações; PA ortostática documentada.",A=>RS(A,"ortost")],
   ["y","Provável crise convulsiva","Seguir avaliação de primeira crise/epilepsia.",A=>RS(A,"conv")],
   ["g","Síncope reflexa (vasovagal)","ECG normal: alta com orientações (hidratação, evitar gatilhos, manobras de contrapressão).",A=>RS(A,"prodromo")&&["ecg","esforco","palpit","cardio","dortor","sang"].every(k=>RN(A,k))]],
  exames:[["ECG","Toda síncope","O exame mais importante para estratificar risco."],["HGT","Todos","Hipoglicemia."],["Hemograma","Suspeita de sangramento, palidez","Ht < 30% é critério de alto risco."],["β-hCG","Mulher em idade fértil","Ectópica pode se apresentar com síncope."],["Troponina","Dor torácica, dispneia ou ECG alterado","SCA."],["Dispensável","Síncope reflexa típica com ECG normal","TC de crânio, EEG e laboratório amplo não acrescentam."]],
  dest:{alta:["Síncope reflexa ou ortostática corrigida, com ECG normal"],obs:["Risco intermediário: monitorização por algumas horas"],intern:["Alto risco cardíaco, sangramento ou causa grave"]}},
 pa:{n:"PA elevada", calc:[], ref:"SBC — Diretriz Brasileira de Hipertensão 2020; ESH 2023; FEBRASGO pré-eclâmpsia.",
  perg:[["dortor","Dor torácica?","Emergência hipertensiva com SCA ou dissecção."],
   ["disp","Falta de ar, ortopneia ou estertores?","Edema agudo de pulmão."],
   ["neuro","Déficit motor/fala, confusão, convulsão ou cefaleia intensa com vômitos?","AVC, encefalopatia hipertensiva."],
   ["visual","Alteração visual súbita?","Retinopatia hipertensiva grave/encefalopatia."],
   ["gest","Gestante > 20 semanas ou puérpera?","Pré-eclâmpsia: PA ≥ 140/90 tem outra conduta."],
   ["oligo","Urina pouco ou urina escura/espumosa?","Lesão renal aguda."],
   ["dor","Está com dor, ansiedade ou retenção urinária?","Pseudocrise: tratar a causa, não a pressão."],
   ["adesao","Parou ou esqueceu a medicação?","Causa mais comum de descompensação: reiniciar a medicação habitual."],
   ["droga","Uso de cocaína/anfetamina ou descongestionante?","Hipertensão por simpaticomimético: benzodiazepínico."]],
  exame:[["PA nos dois braços, repetida após repouso","Confirma e afasta dissecção."],["Neurológico","Déficit, rebaixamento."],["Ausculta pulmonar e cardíaca","Congestão, sopros."],["Fundo de olho (se possível)","Papiledema, hemorragias."]],
  cam:[["r","Emergência hipertensiva","Lesão aguda de órgão-alvo: droga EV conforme a lesão, reduzir a PAM em até 25% na 1ª hora, UTI.",A=>["dortor","disp","neuro","visual","oligo"].some(k=>RS(A,k))],
   ["r","Gestante — pré-eclâmpsia?","Proteinúria, exames; PA ≥ 160/110: hidralazina/nifedipino; sulfato de magnésio se gravidade; maternidade.",A=>RS(A,"gest")],
   ["y","Hipertensão por droga","Benzodiazepínico; evitar betabloqueador isolado.",A=>RS(A,"droga")],
   ["g","Pseudocrise","Tratar dor/ansiedade/retenção e reaferir — sem anti-hipertensivo de resgate.",A=>RS(A,"dor")&&!["dortor","disp","neuro","visual","oligo","gest"].some(k=>RS(A,k))],
   ["g","Urgência / HAS descompensada","Repouso e reaferir; reiniciar/ajustar medicação oral; reduzir em 24–48 h; UBS em 7 dias.",A=>["dortor","disp","neuro","visual","oligo","gest"].every(k=>RN(A,k))]],
  exames:[["ECG, creatinina, EAS","Suspeita de lesão de órgão-alvo ou HAS grave sem seguimento","Hipertrofia/isquemia, função renal, proteinúria/hematúria."],["Troponina, RX de tórax","Dor torácica ou dispneia","SCA, congestão, alargamento do mediastino."],["TC de crânio","Sintoma neurológico","AVC, hemorragia."],["Proteinúria, plaquetas, TGO/TGP, LDH","Gestante","Pré-eclâmpsia/HELLP."],["Dispensável","Assintomático com HAS conhecida e só má adesão","Ajustar o tratamento e encaminhar."]],
  dest:{alta:["Urgência/HAS descompensada sem LOA, com plano de ajuste e seguimento","Pseudocrise tratada"],obs:["Reaferir PA após repouso/medicação"],intern:["Emergência hipertensiva","Pré-eclâmpsia com sinais de gravidade"]}}
};
// modelo de evolução → roteiro
const SP_ROT_MAP = {dt:"torax",abd:"abd",disp:"disp",cef:"cef",vert:"tont",tce:"tce",sepse:"febre",dengue:"febre",itu:"uro",ure:"uro",tvp:"disp"};
const SP_ROT_ID = {lomb:"lomb",cerv:"lomb",entorse:"membro",sincope:"sincope",urgha:"pa",emerha:"pa",gestpa:"pa",tvp:"torax",gripe:"febre",celul:"febre",absc:"febre",politrauma:"tce",retur:"uro"};
function spRotDe(m){ if(!m) return null; if(m.ped) return (typeof SP_ROT_PED_ID!=="undefined" && SP_ROT_PED_ID[m.id]) || null; return SP_ROT_ID[m.id] || (m.dec && SP_ROT_MAP[m.dec]) || null; }

// ---------- tela do roteiro ----------
function spRot(){ const p=SP(); if(!p.rot) p.rot={id:"torax",A:{},open:{}}; const ped=spPed(); if(!SP_ROT[p.rot.id]||!!SP_ROT[p.rot.id].ped!==ped) p.rot.id=ped?"pfebre":"torax"; return p.rot; }
function spRotEstado(){ const p=SP(), r=spRot(), R=SP_ROT[r.id], A=r.A[r.id]||{}, V=spVit(), d=spDec(); const id=parseFloat(String(d.id||"").replace(",",".")); const idade=isNaN(id)?null:id;
  const cam=R.cam.map(c=>({lv:c[0],t:c[1],c:c[2],on:!!c[3](A,V,idade)}));
  return {R,A,cam,on:cam.filter(c=>c.on).sort((a,b)=>LV[b.lv]-LV[a.lv])}; }
function spRotTexto(){ const r=spRot(), {R,A,on}=spRotEstado();
  const sim=R.perg.filter(q=>A[q[0]]==="s").map(q=>q[1].replace(/^Checagem: |^Exame: /,"")), nao=R.perg.filter(q=>A[q[0]]==="n").map(q=>q[1].replace(/^Checagem: |^Exame: /,""));
  return ["ROTEIRO — "+R.n.toUpperCase(), sim.length?"Sim: "+sim.join(" | "):"", nao.length?"Não: "+nao.join(" | "):"", ...on.map(c=>`${c.t}: ${c.c}`), "Referência: "+R.ref].filter(Boolean).join("\n"); }
function spRotH(){
  const p=SP(), r=spRot(), {R,A,cam,on}=spRotEstado(), op=k=>r.open[k]!==false;
  const nResp=R.perg.filter(q=>A[q[0]]).length;
  const sec=(k,n,tit,body,extra="")=>`<details class="sprsec" data-sprsec="${k}" ${op(k)?"open":""}><summary><span class="sprn">${n}</span>${tit}${extra}</summary><div class="sprbody">${body}</div></details>`;
  const perg=R.perg.map(([k,q,why])=>`<div class="sprq ${A[k]?"ans":""}"><div class="sprqt"><b>${esc(q)}</b><small>${esc(why)}</small></div><div class="spryn"><button class="${A[k]==="s"?"on s":""}" data-sprq="${k}|s">Sim</button><button class="${A[k]==="n"?"on n":""}" data-sprq="${k}|n">Não</button></div></div>`).join("");
  const ex=R.exame.map(([o,w])=>`<div class="sprli"><b>${esc(o)}</b><small>${esc(w)}</small></div>`).join("");
  const cb=c=>`<div class="sprcam ${c.lv} ${c.on?"on":""}"><div class="sprct">${c.on?"▶ ":""}${esc(c.t)}</div><div class="sprcc">${esc(c.c)}</div></div>`;
  const off=cam.filter(c=>!c.on);
  const caminhos=(on.length?on.map(cb).join(""):`<p class="spd" style="margin:4px 0">Nenhum caminho ativo ainda — responda as perguntas do passo 1.</p>`)
    +(off.length?`<details class="sproff"><summary>${on.length?"Outros caminhos possíveis":"Caminhos possíveis"} (${off.length})</summary>${off.map(cb).join("")}</details>`:"");
  const exs=R.exames.map(([e,q,w])=>`<div class="sprli"><b>${esc(e)}</b><span class="sprq2">Quando: ${esc(q)}</span><small>Por quê: ${esc(w)}</small></div>`).join("");
  const calcs=R.calc.length?`<div class="sptabs sm" style="margin-top:0">${R.calc.map(k=>`<button class="${spDec().a===k?"on":""}" data-spda="${k}">${esc(SP_DEC[k].n)}</button>`).join("")}</div>${R.calc.includes(spDec().a)?spDecCore(false):""}`:"";
  const dest=[["alta","Alta","g"],["obs","Observar / reavaliar","y"],["intern","Internar / transferir","r"]].map(([k,n,lv])=>`<div class="sprdest ${lv}"><b>${n}</b><ul>${(R.dest[k]||[]).map(x=>`<li>${esc(x)}</li>`).join("")}</ul></div>`).join("");
  const top=on[0];
  const _an=spAn().id, rac = (typeof spRacH==="function" && (_an===r.id || (_an && !SP_ROT[_an] && SP_RAC[_an]))) ? spRacH() : "";
  return `${rac}<div class="spdhead"><label>Roteiro de atendimento<select id="sprsel">${Object.entries(SP_ROT).filter(([,x])=>!!x.ped===spPed()).map(([k,x])=>`<option value="${k}" ${r.id===k?"selected":""}>${esc(x.n)}</option>`).join("")}</select></label></div>
   <p class="spd" style="margin-top:8px">Faça as perguntas e marque Sim/Não. O caminho que se aplica acende no passo 3. Itens sem resposta não contam.</p>
   ${sec("perg",1,"Perguntas-chave e por que fazer",perg,`<span class="sprcnt">${nResp}/${R.perg.length}</span>`)}
   ${sec("ex",2,"Exame físico direcionado",ex)}
   ${sec("cam",3,"Caminho — se… então…",caminhos,`<span class="sprcnt">${on.length} ativo(s)</span>`)}
   ${sec("exm",4,"Exames: quando pedir e por quê",exs)}
   ${R.calc.length?sec("calc",5,"Calculadora",calcs):""}
   ${sec("dest",R.calc.length?6:5,"Destino: alta, observação ou internação",dest)}
   <p class="spdref" style="margin:8px 0 70px">${esc(R.ref)}</p>
   <div class="sprbar ${top?top.lv:"n"}"><div class="sprbt">${top?esc(top.t):"Responda as perguntas — o caminho aparece aqui"}</div>${top?`<div class="sprbc">${esc(top.c)}</div>`:""}
     <div class="spbtns" style="margin-top:6px"><button id="sprCopy">Copiar roteiro</button><button id="sprLimpa">Limpar respostas</button></div></div>`;
}

// ===== ROTEIROS PEDIÁTRICOS =====
Object.assign(SP_ROT, {
 pfebre:{ped:1, n:"Febre na criança", calc:[], ref:"AAP — lactente febril 8–60 dias (2021); NICE NG143 (semáforo, 2019); SBP — febre sem sinais localizatórios.",
  perg:[["rn","Tem menos de 3 meses (principalmente < 28 dias)?","Risco alto de infecção bacteriana grave e poucos sinais clínicos: < 28 dias = investigação completa e internação; 1–3 meses = exames e decisão conforme risco."],
   ["toxemia","Aspecto toxêmico: prostrada, gemente, difícil de acordar, choro fraco, pálida/cianótica ou com má perfusão?","Sinal vermelho do semáforo NICE: sepse/infecção grave até prova em contrário."],
   ["petequias","Manchas roxas que não somem ao apertar (petéquias/púrpura)?","Meningococcemia: antibiótico imediato."],
   ["meninge","Rigidez de nuca, fontanela abaulada, convulsão ou irritabilidade extrema/inconsolável?","Meningite."],
   ["resp","Respiração rápida, tiragem, gemência ou SpO2 < 95%?","Foco respiratório (pneumonia, bronquiolite): ver roteiro respiratório."],
   ["desid","Recusa de líquidos, pouca urina ou olhos fundos?","Desidratação: avaliar plano de hidratação."],
   ["dias5","Febre há 5 dias ou mais?","Pensar em Kawasaki (conjuntivite, lábios rachados, mãos/pés inchados, exantema, linfonodo), ITU, pneumonia oculta."],
   ["foco","Há foco evidente (otite, amigdalite, IVAS, exantema típico)?","Foco definido: tratar o foco."],
   ["t39","Entre 3 e 36 meses, febre ≥ 39 °C e sem foco?","ITU é a principal causa bacteriana: EAS e urocultura; hemograma se vacinação incompleta."],
   ["vac","Vacinação em dia (pneumocócica e Hib)?","Vacinação completa reduz muito o risco de bacteremia oculta."]],
  exame:[["Estado geral, atividade e choro","O melhor preditor de gravidade na criança."],["Perfusão (TEC, extremidades) e hidratação","Choque e desidratação."],["FR e esforço respiratório, SpO2","Pneumonia/bronquiolite."],["Pele (petéquias), fontanela, rigidez de nuca","Meningococcemia e meningite."],["Otoscopia e oroscopia","Focos mais comuns."]],
  cam:[["r","Lactente < 3 meses","< 28 dias: hemograma, PCR/procalcitonina, hemocultura, EAS/urocultura, LCR e internação. 1–3 meses: exames e decisão conforme risco.",A=>RS(A,"rn")],
   ["r","Criança toxêmica — sepse até prova em contrário","Sala de emergência, acesso, hemocultura, ATB EV (ceftriaxona), volume 10–20 mL/kg se má perfusão.",A=>RS(A,"toxemia")],
   ["r","Petéquias com febre","Ceftriaxona 100 mg/kg EV imediata; precaução de gotículas; notificação.",A=>RS(A,"petequias")],
   ["r","Suspeita de meningite","Hemocultura, ceftriaxona imediata, PL após estabilizar; internação.",A=>RS(A,"meninge")],
   ["y","Foco respiratório","Seguir roteiro respiratório (bronquiolite, pneumonia, asma).",A=>RS(A,"resp")],
   ["y","Desidratação","Seguir roteiro de diarreia/vômitos (planos A/B/C).",A=>RS(A,"desid")],
   ["y","Febre ≥ 5 dias","Investigar Kawasaki (critérios), ITU e pneumonia: hemograma, PCR, VHS, EAS.",A=>RS(A,"dias5")],
   ["y","3–36 meses, ≥ 39 °C sem foco","EAS + urocultura (coleta por sondagem se sem controle esfincteriano); hemograma se vacinação incompleta.",A=>RS(A,"t39")],
   ["g","Foco identificado, criança bem","Tratar o foco, antitérmico por peso, orientar sinais de alarme.",A=>RS(A,"foco")&&!["rn","toxemia","petequias","meninge"].some(k=>RS(A,k))],
   ["g","Febre sem foco, criança bem","Antitérmico, hidratação e reavaliação em 24–48 h.",A=>RN(A,"foco")&&RN(A,"toxemia")&&RN(A,"rn")&&!RS(A,"t39")&&!RS(A,"dias5")]],
  exames:[["EAS + urocultura","3–36 meses com febre ≥ 39 °C sem foco; < 3 meses","Detecta ITU, a infecção bacteriana mais comum sem foco."],["Hemograma, PCR/procalcitonina, hemocultura","< 3 meses, toxemia, vacinação incompleta","Estratificação de infecção bacteriana grave."],["LCR","< 28 dias, sinais meníngeos, toxemia","Meningite."],["RX de tórax","Taquipneia/hipoxemia ou leucocitose > 20.000 sem foco","Pneumonia oculta."],["Dispensável","Criança bem com foco viral claro","Não muda a conduta."]],
  dest:{alta:["Criança bem, foco tratável ou febre sem foco com retorno garantido"],obs:["Aguardando EAS/resposta ao antitérmico"],intern:["< 28 dias, toxemia, petéquias, meningite, desidratação grave"]}},
 presp:{ped:1, n:"Tosse / chiado / respiração", calc:[], ref:"AAP Bronquiolite (2014, atualizações); SBP; GINA 2024 (≤ 5 anos); OMS AIDPI; IDSA/PIDS PAC 2011.",
  perg:[["grave","Gemência, cianose, apneia, sonolência ou não consegue mamar/beber?","Sinais gerais de perigo (AIDPI): internação."],
   ["sat","SpO2 < 92% em ar ambiente?","Indica oxigênio e internação."],
   ["taqui","FR elevada para a idade (< 2 m ≥ 60; 2–12 m ≥ 50; 1–5 a ≥ 40 irpm)?","Taquipneia é o sinal mais sensível de pneumonia na criança."],
   ["tiragem","Tiragem subcostal?","Pneumonia grave/desconforto importante."],
   ["risco","< 3 meses, prematuro < 35 sem, cardiopata ou doença pulmonar crônica?","Maior risco de bronquiolite grave e apneia."],
   ["bronq","< 2 anos com primeiro episódio de chiado após coriza?","Bronquiolite viral: suporte, sem broncodilatador nem corticoide de rotina."],
   ["asma","Chiado recorrente ou asma conhecida?","Crise de asma: broncodilatador e corticoide."],
   ["pneu","Febre com crepitação localizada ou MV diminuído focal?","Pneumonia bacteriana: amoxicilina."],
   ["estridor","Rouquidão, tosse \"de cachorro\" e estridor?","Laringite (crupe): dexametasona."],
   ["engasgo","Início súbito após engasgo, ou chiado unilateral?","Corpo estranho: RX e broncoscopia."],
   ["coque","Tosse em crises com guincho, cianose ou vômito após a tosse?","Coqueluche: azitromicina e notificação."]],
  exame:[["FR contada em 1 minuto e SpO2","Taquipneia e hipoxemia."],["Tiragem, batimento de asa, gemência","Gravidade."],["Ausculta","Sibilos difusos (bronquiolite/asma), crepitação focal (pneumonia), assimetria (corpo estranho)."],["Estado de hidratação e aceitação","Bronquiolite reduz a ingesta."],["Estridor em repouso","Gravidade do crupe."]],
  cam:[["r","Sinais de gravidade","O2, monitorização, acesso; internação.",(A,V)=>RS(A,"grave")||RS(A,"sat")||(V.sat!=null&&V.sat<92)],
   ["r","Suspeita de corpo estranho","RX de tórax (inspiração/expiração) e broncoscopia.",A=>RS(A,"engasgo")],
   ["y","Bronquiolite","Lavagem nasal, aspiração, O2 se SpO2 < 90–92%, hidratação; sem broncodilatador/corticoide; internar se fatores de risco ou desconforto.",A=>RS(A,"bronq")],
   ["y","Bronquiolite em grupo de risco","Limiar baixo para internação e observação de apneia.",A=>RS(A,"bronq")&&RS(A,"risco")],
   ["y","Crise de asma","Salbutamol com espaçador a cada 20 min na 1ª hora; prednisolona 1–2 mg/kg; PRAM.",A=>RS(A,"asma")],
   ["y","Pneumonia","Amoxicilina 50 mg/kg/dia (SBP); internar se < 3–6 meses, tiragem, SpO2 < 92% ou toxemia.",(A)=>RS(A,"pneu")||(RS(A,"taqui")&&!RS(A,"bronq")&&!RS(A,"asma"))],
   ["y","Pneumonia grave (tiragem)","Internação; ampicilina/penicilina cristalina EV.",A=>RS(A,"tiragem")&&RS(A,"pneu")],
   ["y","Laringite (crupe)","Dexametasona 0,6 mg/kg; adrenalina inalatória se estridor em repouso.",A=>RS(A,"estridor")],
   ["y","Suspeita de coqueluche","Azitromicina, notificação, isolamento; internar lactente < 3 meses.",A=>RS(A,"coque")],
   ["g","IVAS sem sinais de gravidade","Lavagem nasal, antitérmico, sinais de alarme.",A=>["grave","sat","taqui","tiragem","pneu","bronq","asma","estridor","engasgo","coque"].every(k=>!RS(A,k))&&Object.keys(A).length>2]],
  exames:[["Oximetria","Todos com desconforto","Define O2 e internação."],["RX de tórax","Dúvida de pneumonia, suspeita de complicação, corpo estranho ou internação","Não é de rotina na bronquiolite ou na asma típica."],["Hemograma/PCR","Pneumonia grave ou internação","Não mudam a conduta nos casos leves."],["Dispensável","Bronquiolite e asma leve típicas","Diagnóstico clínico."]],
  dest:{alta:["Sem sinais de gravidade, SpO2 ≥ 92–94%, aceitando líquidos"],obs:["Asma/crupe após medicação (reavaliar 1–4 h)"],intern:["SpO2 < 92%, tiragem/gemência, apneia, recusa alimentar, < 3 meses com bronquiolite ou pneumonia"]}},
 pgeca:{ped:1, n:"Diarreia / vômitos", calc:[], ref:"Ministério da Saúde — Manejo do paciente com diarreia (2023); OMS; ESPGHAN 2014.",
  perg:[["letargia","Letárgica ou inconsciente?","Sinal de desidratação grave/choque (Plano C)."],
   ["naobebe","Não consegue beber ou bebe muito mal?","Desidratação grave."],
   ["bebeavid","Bebe avidamente, com sede?","Desidratação (Plano B)."],
   ["olhos","Olhos fundos?","Sinal de desidratação."],
   ["prega","Sinal da prega desaparece lentamente (> 2 s)?","Desidratação (muito lenta = grave)."],
   ["biliar","Vômitos verdes (biliosos)?","Obstrução intestinal (volvo, invaginação): emergência cirúrgica."],
   ["invag","3 meses–3 anos com choro em crises, encolhendo as pernas, palidez ou fezes em \"geleia de framboesa\"?","Invaginação intestinal: USG urgente."],
   ["abd","Dor abdominal localizada ou distensão importante?","Apendicite, obstrução — não é só gastroenterite."],
   ["sangue","Sangue nas fezes?","Disenteria; com palidez/oligúria pensar em síndrome hemolítico-urêmica."],
   ["vomtudo","Vomita tudo o que ingere?","Ondansetrona e tentativa de SRO fracionado; falha = hidratação EV."]],
  exame:[["Estado geral, olhos, lágrimas, mucosas","Classificação da desidratação."],["Sinal da prega e TEC","Desidratação e perfusão."],["Peso","Base para volume de SRO/EV."],["Abdome","Distensão, massa (invaginação), dor localizada."],["Diurese","Oligúria = gravidade/SHU."]],
  cam:[["r","Desidratação grave — Plano C","Expansão EV com SF 0,9% 20 mL/kg em 20–30 min, repetindo conforme reavaliação; internação.",A=>RS(A,"letargia")||RS(A,"naobebe")],
   ["r","Vômitos biliosos","Jejum, SNG, acesso, cirurgia pediátrica; RX/USG.",A=>RS(A,"biliar")],
   ["r","Suspeita de invaginação","USG de abdome urgente; redução por enema ou cirurgia.",A=>RS(A,"invag")],
   ["r","Dor localizada/distensão","Investigar abdome agudo (apendicite, obstrução).",A=>RS(A,"abd")],
   ["y","Desidratação — Plano B","SRO 50–100 mL/kg em 4–6 h na unidade, reavaliando; ondansetrona se vômitos.",A=>(RS(A,"bebeavid")||RS(A,"olhos")||RS(A,"prega"))&&!RS(A,"letargia")&&!RS(A,"naobebe")],
   ["y","Disenteria","Hidratação; antibiótico (azitromicina) se comprometimento do estado geral; observar palidez/oligúria (SHU).",A=>RS(A,"sangue")],
   ["y","Vômitos incoercíveis","Ondansetrona 0,15 mg/kg e SRO em pequenos volumes; falha → EV.",A=>RS(A,"vomtudo")],
   ["g","Sem desidratação — Plano A","SRO após cada evacuação, manter alimentação, zinco por 10–14 dias, sinais de alarme.",A=>["letargia","naobebe","bebeavid","olhos","prega"].every(k=>RN(A,k))]],
  exames:[["Nenhum","Desidratação leve/sem desidratação","Diagnóstico clínico."],["Eletrólitos, glicemia, gasometria","Desidratação grave ou hidratação EV","Distúrbios de sódio/potássio e acidose."],["Hemograma, creatinina, EAS","Diarreia com sangue + palidez ou oligúria","Síndrome hemolítico-urêmica."],["USG de abdome","Suspeita de invaginação","Diagnóstico (sinal do alvo)."]],
  dest:{alta:["Plano A, ou Plano B concluído com sucesso e aceitando SRO"],obs:["Plano B em andamento"],intern:["Plano C, falha do Plano B, vômitos biliosos, invaginação, SHU"]}},
 pouvido:{ped:1, n:"Dor de ouvido (OMA)", calc:[], ref:"AAP — Otite média aguda (2013); SBP/ABORL-CCF.",
  perg:[["abaul","Otoscopia: membrana timpânica abaulada (ou otorreia nova)?","É o achado que define OMA; hiperemia isolada não basta."],
   ["retro","Edema/vermelhidão atrás da orelha, orelha em abano ou dor à palpação da mastoide?","Mastoidite: urgência."],
   ["externa","Dor à tração do pavilhão ou ao apertar o trago, com conduto edemaciado?","Otite externa: tratamento com gotas."],
   ["m6","Menor de 6 meses?","Sempre antibiótico."],
   ["bilat","Entre 6 meses e 2 anos com OMA bilateral?","Antibiótico indicado."],
   ["grave","Otalgia intensa, febre ≥ 39 °C ou dor > 48 h?","OMA grave: antibiótico em qualquer idade."],
   ["otorreia","Otorreia?","Antibiótico indicado."],
   ["atb30","Usou amoxicilina nos últimos 30 dias ou tem conjuntivite purulenta junto?","Preferir amoxicilina-clavulanato."]],
  exame:[["Otoscopia bilateral","Abaulamento, opacidade, perfuração."],["Região retroauricular","Mastoidite."],["Tração do pavilhão/trago","Otite externa."],["Oroscopia e rinoscopia","IVAS associada."]],
  cam:[["r","Suspeita de mastoidite","Internação, ceftriaxona EV, TC, otorrino.",A=>RS(A,"retro")],
   ["y","Otite externa","Gotas de ciprofloxacino + hidrocortisona, analgesia, manter seco.",A=>RS(A,"externa")],
   ["y","OMA com antibiótico","Amoxicilina 80–90 mg/kg/dia de 12/12 h (10 dias < 2 a; 5–7 dias ≥ 2 a).",A=>RS(A,"abaul")&&(RS(A,"m6")||RS(A,"bilat")||RS(A,"grave")||RS(A,"otorreia"))],
   ["y","Preferir amoxicilina-clavulanato","Uso recente de amoxicilina ou otite-conjuntivite.",A=>RS(A,"abaul")&&RS(A,"atb30")],
   ["g","OMA leve — observação vigilante possível","≥ 6 m–2 a unilateral leve ou ≥ 2 a sem gravidade: analgesia e reavaliar em 48–72 h (receita de reserva).",A=>RS(A,"abaul")&&RN(A,"m6")&&RN(A,"bilat")&&RN(A,"grave")&&RN(A,"otorreia")],
   ["g","Sem OMA (MT sem abaulamento)","Não prescrever antibiótico; tratar IVAS/dor.",A=>RN(A,"abaul")&&!RS(A,"externa")]],
  exames:[["Nenhum","OMA não complicada","Diagnóstico clínico pela otoscopia."],["TC de mastoide","Suspeita de mastoidite/complicação","Avalia complicações."]],
  dest:{alta:["OMA/otite externa sem complicação"],obs:[],intern:["Mastoidite ou complicação intracraniana"]}},
 pgarg:{ped:1, n:"Dor de garganta", calc:[], ref:"IDSA — Faringite estreptocócica (2012); McIsaac; SBP.",
  perg:[["abscesso","Trismo, voz abafada, sialorreia ou desvio da úvula?","Abscesso periamigdaliano/retrofaríngeo: otorrino urgente."],
   ["epig","Estridor, baba, posição em tripé, toxemia?","Epiglotite/obstrução de via aérea: não examinar a garganta à força; via aérea."],
   ["m3","Menor de 3 anos?","Faringite estreptocócica é rara; não testar/tratar de rotina."],
   ["febre","Febre > 38 °C?","Critério de McIsaac."],
   ["exsud","Amígdalas com exsudato ou edema?","Critério de McIsaac."],
   ["linfo","Linfonodos cervicais anteriores aumentados e dolorosos?","Critério de McIsaac."],
   ["semtosse","Ausência de tosse e coriza?","Critério de McIsaac (tosse/coriza sugerem vírus)."],
   ["i314","Idade entre 3 e 14 anos?","Critério de McIsaac (+1)."],
   ["escarl","Exantema áspero (\"lixa\") e língua em framboesa?","Escarlatina: tratar como estreptococo."],
   ["mono","Linfonodos generalizados, fígado/baço aumentados, cansaço importante?","Mononucleose: evitar amoxicilina (exantema)."],
   ["vesic","Vesículas/úlceras no palato posterior?","Herpangina (viral)."]],
  exame:[["Oroscopia","Exsudato, petéquias, vesículas, abaulamento periamigdaliano, úvula."],["Linfonodos cervicais","Anteriores dolorosos × generalizados."],["Abdome","Esplenomegalia (mononucleose)."],["Pele","Escarlatina."],["Via aérea","Estridor, sialorreia."]],
  cam:[["r","Ameaça à via aérea","Manter a criança calma, O2, chamar via aérea avançada; não examinar à força.",A=>RS(A,"epig")],
   ["r","Abscesso periamigdaliano/retrofaríngeo","Otorrino urgente; ATB EV; analgesia; hidratação.",A=>RS(A,"abscesso")],
   ["y","Estreptococo provável (McIsaac ≥ 4) ou escarlatina","Amoxicilina 50 mg/kg/dia por 10 dias ou penicilina benzatina; teste rápido se disponível.",A=>RS(A,"escarl")||(!RS(A,"m3")&&["febre","exsud","linfo","semtosse","i314"].filter(k=>RS(A,k)).length>=4)],
   ["y","McIsaac 2–3","Teste rápido/cultura se disponível; tratar se positivo.",A=>!RS(A,"m3")&&[2,3].includes(["febre","exsud","linfo","semtosse","i314"].filter(k=>RS(A,k)).length)],
   ["y","Mononucleose provável","Sintomáticos; evitar amoxicilina; afastar esportes de contato (baço).",A=>RS(A,"mono")],
   ["g","Viral provável","Sintomáticos (antitérmico, líquidos frios); sem antibiótico.",A=>RS(A,"m3")||RS(A,"vesic")||(["febre","exsud","linfo","semtosse","i314"].filter(k=>RS(A,k)).length<=1&&Object.keys(A).length>=3)]],
  exames:[["Teste rápido para estreptococo","McIsaac 2–3 (≥ 3 anos)","Evita antibiótico desnecessário."],["Hemograma/atípicos, sorologia","Suspeita de mononucleose","Confirmação."],["Dispensável","Quadro viral claro (tosse, coriza, < 3 anos)","Não muda a conduta."]],
  dest:{alta:["Faringite viral ou estreptocócica tratada, hidratada"],obs:[],intern:["Abscesso, epiglotite, desidratação por recusa de líquidos"]}},
 ptce:{ped:1, n:"TCE na criança (PECARN)", calc:[], ref:"PECARN (Kuppermann et al., Lancet 2009); SBP.",
  perg:[["m2","Menor de 2 anos?","A regra PECARN tem critérios diferentes para < 2 e ≥ 2 anos."],
   ["mental","Glasgow < 15 ou alteração mental (agitação, sonolência, perguntas repetitivas, resposta lenta)?","Alto risco: TC indicada."],
   ["fratura","< 2 a: fratura de crânio palpável · ≥ 2 a: sinais de fratura de base?","Alto risco: TC indicada."],
   ["hemat","< 2 a: hematoma de couro cabeludo occipital, parietal ou temporal?","Risco intermediário."],
   ["pc","Perda de consciência ≥ 5 segundos (< 2 a) ou qualquer perda de consciência (≥ 2 a)?","Risco intermediário."],
   ["mec","Mecanismo grave (queda > 0,9 m se < 2 a ou > 1,5 m se ≥ 2 a; atropelamento; ejeção; impacto em alta velocidade)?","Risco intermediário."],
   ["comport","< 2 a: comportamento diferente do habitual segundo os pais?","Risco intermediário."],
   ["vom","≥ 2 a: vômitos?","Risco intermediário."],
   ["cef","≥ 2 a: cefaleia intensa?","Risco intermediário."],
   ["maus","História incompatível com a lesão ou atraso na procura?","Suspeita de maus-tratos: notificar e investigar."]],
  exame:[["Glasgow pediátrico e comportamento","Alteração mental."],["Couro cabeludo e fontanela","Hematoma, afundamento, fontanela abaulada."],["Sinais de fratura de base","Hemotímpano, olhos de guaxinim, Battle, liquorreia."],["Exame neurológico","Déficit focal."],["Pele e corpo inteiro","Lesões de padrões diferentes (maus-tratos)."]],
  cam:[["r","TC de crânio indicada (alto risco)","Alteração mental ou sinais de fratura.",A=>RS(A,"mental")||RS(A,"fratura")],
   ["y","Risco intermediário: observar 4–6 h ou TC","Decidir com a família conforme número de achados, piora na observação e idade < 3 meses.",A=>!RS(A,"mental")&&!RS(A,"fratura")&&["hemat","pc","mec","comport","vom","cef"].some(k=>RS(A,k))],
   ["y","Suspeita de maus-tratos","Notificação ao Conselho Tutelar; investigação completa.",A=>RS(A,"maus")],
   ["g","Muito baixo risco — sem TC","Nenhum critério PECARN: alta com observação domiciliar por 24 h e sinais de alarme.",A=>["mental","fratura","hemat","pc","mec","comport","vom","cef"].every(k=>RN(A,k)||A[k]===undefined)&&["mental","fratura"].every(k=>RN(A,k))]],
  exames:[["TC de crânio sem contraste","Alto risco ou risco intermediário com piora/múltiplos achados","Lesão intracraniana clinicamente importante."],["RX de crânio","Não indicado","Baixa utilidade."],["Dispensável","PECARN negativa","Evita radiação em criança."]],
  dest:{alta:["PECARN negativa ou observação sem intercorrências"],obs:["Risco intermediário: 4–6 h"],intern:["Lesão na TC, alteração mental persistente, suspeita de maus-tratos sem proteção"]}},
 pconv:{ped:1, n:"Convulsão na criança", calc:[], ref:"AAP — Convulsão febril simples (2011); ILAE; SBP.",
  perg:[["ativa","Está em crise agora há mais de 5 minutos?","Tratar como estado de mal: benzodiazepínico."],
   ["hgt","HGT < 60 mg/dL?","Hipoglicemia: corrigir imediatamente."],
   ["febre","Teve febre associada?","Convulsão febril (6 meses–5 anos) × infecção do SNC."],
   ["idade","Idade entre 6 meses e 5 anos?","Faixa típica da convulsão febril."],
   ["simples","Generalizada, < 15 minutos, única em 24 h e com recuperação completa?","Convulsão febril simples: bom prognóstico, sem exames de rotina."],
   ["meninge","Rigidez de nuca, fontanela abaulada, petéquias ou sonolência persistente?","Meningite/encefalite: PL e antibiótico."],
   ["m12","< 12 meses com vacinação incompleta ou em uso de antibiótico?","Considerar punção lombar (sinais meníngeos podem estar mascarados)."],
   ["trauma","Trauma de crânio associado?","TC."],
   ["epi","Epilepsia conhecida?","Verificar adesão e dose."]],
  exame:[["Nível de consciência após a crise","Recuperação completa em até 1 h."],["Sinais meníngeos, fontanela, pele","Infecção do SNC, meningococcemia."],["Exame neurológico focal","Crise focal/lesão estrutural."],["Foco da febre","Otite, faringite, ITU, pneumonia."]],
  cam:[["r","Crise em curso > 5 min","Midazolam 0,2 mg/kg IM/IN (máx 10 mg) ou diazepam; repetir 1 vez; fenitoína/levetiracetam se persistir.",A=>RS(A,"ativa")],
   ["r","Hipoglicemia","Glicose 10% 2–5 mL/kg EV e investigar.",A=>RS(A,"hgt")],
   ["r","Suspeita de infecção do SNC","Hemocultura, ceftriaxona, PL; internação.",A=>RS(A,"meninge")],
   ["r","Convulsão febril complexa ou afebril","Internação/observação, investigação (eletrólitos, glicemia, PL conforme quadro, neuroimagem se focal).",A=>RN(A,"simples")||(RN(A,"febre")&&!RS(A,"epi"))],
   ["y","Considerar punção lombar","< 12 meses com vacinação incompleta ou ATB prévio.",A=>RS(A,"m12")],
   ["y","Trauma associado","TC de crânio; roteiro de TCE.",A=>RS(A,"trauma")],
   ["g","Convulsão febril simples","Tratar o foco, antitérmico (não previne nova crise), orientar os pais; sem exames de rotina.",A=>RS(A,"febre")&&RS(A,"idade")&&RS(A,"simples")&&!RS(A,"meninge")]],
  exames:[["Nenhum de rotina","Convulsão febril simples","Exames não mudam a conduta."],["Glicemia, eletrólitos","Crise afebril, complexa, vômitos/desidratação","Causas metabólicas."],["Punção lombar","Sinais meníngeos; considerar < 12 m com vacinação incompleta/ATB prévio","Meningite."],["Neuroimagem/EEG","Crise focal, déficit, afebril","Lesão estrutural/epilepsia (EEG ambulatorial)."]],
  dest:{alta:["Convulsão febril simples recuperada, foco tratado"],obs:["Primeira crise afebril com recuperação (orientar neuro)"],intern:["Estado de mal, crise complexa, suspeita de infecção do SNC"]}},
 pexant:{ped:1, n:"Manchas na pele / exantema", calc:["dengue"], ref:"SBP — doenças exantemáticas; Ministério da Saúde (sarampo, dengue); AHA Kawasaki 2017.",
  perg:[["petequias","Manchas roxas que não somem ao apertar, com febre?","Meningococcemia: ceftriaxona imediata."],
   ["toxemia","Criança toxêmica ou com má perfusão?","Gravidade: sepse, choque tóxico, dengue grave."],
   ["mucosa","Bolhas, descolamento de pele ou lesões em boca/olhos/genitais após medicamento?","Stevens-Johnson/NET: emergência."],
   ["kawa","Febre ≥ 5 dias com olhos vermelhos sem secreção, lábios rachados, mãos/pés inchados ou linfonodo cervical?","Kawasaki: internação e imunoglobulina (risco coronariano)."],
   ["sarampo","Tosse, coriza, conjuntivite e manchas que começam no rosto e descem?","Sarampo: notificação imediata, isolamento, vitamina A."],
   ["escarl","Exantema áspero com amigdalite e língua em framboesa?","Escarlatina: amoxicilina."],
   ["subito","Febre alta por 3 dias e manchas quando a febre passou (< 2 anos)?","Exantema súbito (roséola): benigno."],
   ["varicela","Vesículas em vários estágios, com coceira?","Varicela: sintomáticos; evitar AAS/AINE."],
   ["maopeboca","Lesões em mãos, pés e boca?","Mão-pé-boca: sintomáticos e hidratação."],
   ["alerg","Placas que coçam e mudam de lugar, após alimento/medicamento?","Urticária: anti-histamínico; avaliar anafilaxia."],
   ["dengue","Febre alta com dor no corpo/olhos em área com dengue?","Dengue: classificar (calculadora abaixo)."]],
  exame:[["Tipo da lesão e se some à pressão","Petéquia/púrpura × exantema."],["Distribuição e evolução","Ajuda a diferenciar as doenças exantemáticas."],["Mucosas, olhos, mãos e pés","Kawasaki, SJS, mão-pé-boca."],["Perfusão e hidratação","Gravidade."],["Prova do laço","Dengue."]],
  cam:[["r","Petéquias com febre","Ceftriaxona 100 mg/kg EV imediata, isolamento; notificação.",A=>RS(A,"petequias")],
   ["r","Criança toxêmica","Sala de emergência, acesso, culturas, ATB, volume.",A=>RS(A,"toxemia")],
   ["r","Suspeita de Stevens-Johnson/NET","Suspender o medicamento suspeito, internação (UTI/queimados).",A=>RS(A,"mucosa")],
   ["r","Suspeita de Kawasaki","Hemograma, PCR, VHS, albumina, TGO/TGP, EAS; internação, ecocardiograma e imunoglobulina.",A=>RS(A,"kawa")],
   ["y","Suspeita de sarampo","Notificação imediata, isolamento respiratório, vitamina A, coleta de sorologia/PCR.",A=>RS(A,"sarampo")],
   ["y","Escarlatina","Amoxicilina 50 mg/kg/dia por 10 dias.",A=>RS(A,"escarl")],
   ["y","Dengue","Classificar em grupos A–D e hidratar conforme o grupo.",A=>RS(A,"dengue")],
   ["y","Urticária/alergia","Anti-histamínico; adrenalina IM se sinais de anafilaxia.",A=>RS(A,"alerg")],
   ["g","Exantema súbito / mão-pé-boca / varicela","Sintomáticos, hidratação; evitar AAS e AINE na varicela; afastamento escolar conforme a doença.",A=>RS(A,"subito")||RS(A,"maopeboca")||RS(A,"varicela")]],
  exames:[["Hemograma, PCR, hemocultura","Petéquias, toxemia, Kawasaki","Gravidade e diagnóstico."],["Sorologia/PCR de sarampo","Suspeita de sarampo","Vigilância obrigatória."],["Hemograma","Dengue grupo B ou maior","Hematócrito e plaquetas."],["Dispensável","Exantemas virais típicos em criança bem","Diagnóstico clínico."]],
  dest:{alta:["Exantema viral típico, escarlatina, urticária sem anafilaxia"],obs:["Dengue grupo B aguardando hemograma"],intern:["Petéquias com febre, Kawasaki, SJS, toxemia, dengue C/D"]}},
 pabd:{ped:1, n:"Dor abdominal na criança", calc:[], ref:"SBP; AAP; Pediatric Appendicitis Score (Samuel, 2002).",
  perg:[["invag","3 meses–3 anos com choro em crises, encolhendo as pernas, palidez ou fezes em \"geleia de framboesa\"?","Invaginação intestinal: USG urgente."],
   ["biliar","Vômitos verdes (biliosos)?","Volvo/obstrução: emergência cirúrgica."],
   ["migr","Dor que começou no umbigo e foi para a fossa ilíaca direita, piora ao pular, tossir ou andar?","Apendicite."],
   ["testic","Dor testicular ou na virilha (menino)?","Torção testicular: urologia em até 6 h — examinar sempre a bolsa."],
   ["febre","Febre?","Apendicite, ITU, pneumonia basal, adenite mesentérica."],
   ["urin","Ardência para urinar, urina com odor forte, dor lombar?","ITU/pielonefrite."],
   ["resp","Tosse e respiração rápida com febre?","Pneumonia de base pode causar dor abdominal."],
   ["consti","Dias sem evacuar, fezes endurecidas, dor em cólica que melhora após evacuar?","Constipação: a causa mais comum de dor abdominal aguda na criança."],
   ["adol","Adolescente com atraso menstrual ou dor pélvica súbita?","Gravidez ectópica, torção ovariana."],
   ["func","Dor periumbilical recorrente há meses, crescimento normal, sem sinais de alarme?","Dor abdominal funcional."]],
  exame:[["Estado geral e hidratação","Gravidade."],["Abdome com distração (brincando)","Dor localizada, defesa, massa em salsicha (invaginação)."],["Pular/tossir","Irritação peritoneal (apendicite)."],["Bolsa escrotal e região inguinal","Torção, hérnia encarcerada."],["Ausculta pulmonar","Pneumonia basal."]],
  cam:[["r","Suspeita de invaginação","USG urgente; redução por enema/cirurgia.",A=>RS(A,"invag")],
   ["r","Vômitos biliosos","Jejum, SNG, cirurgia pediátrica; RX/USG.",A=>RS(A,"biliar")],
   ["r","Escroto agudo","Urologia imediata (torção).",A=>RS(A,"testic")],
   ["y","Apendicite possível","Hemograma, PCR, EAS; USG; cirurgia pediátrica conforme escore.",A=>RS(A,"migr")],
   ["y","Adolescente: ectópica/torção","β-hCG e USG pélvica.",A=>RS(A,"adol")],
   ["y","ITU","EAS + urocultura (coleta adequada) e antibiótico.",A=>RS(A,"urin")],
   ["y","Pneumonia","RX de tórax; amoxicilina.",A=>RS(A,"resp")],
   ["g","Constipação","Macrogol por peso, dieta, treino de toalete; enema se fecaloma.",A=>RS(A,"consti")&&!RS(A,"migr")&&!RS(A,"biliar")],
   ["g","Dor abdominal funcional","Tranquilizar, seguimento ambulatorial.",A=>RS(A,"func")&&["invag","biliar","migr","testic","febre"].every(k=>!RS(A,k))]],
  exames:[["USG de abdome","Invaginação, apendicite, dor pélvica","Sem radiação."],["EAS + urocultura","Sintomas urinários, febre sem foco","ITU."],["Hemograma, PCR","Apendicite possível","Escore pediátrico."],["RX de tórax","Febre + taquipneia","Pneumonia basal."],["Dispensável","Constipação ou dor funcional típica","Diagnóstico clínico."]],
  dest:{alta:["Constipação, dor funcional, gastroenterite leve"],obs:["Apendicite possível em reavaliação seriada"],intern:["Invaginação, obstrução, apendicite, torção"]}}
});
const SP_ROT_PED_ID = {pfssl:"pfebre",pitu:"pfebre",pdengue:"pfebre",pivas:"presp",pbronq:"presp",pasma:"presp",ppneu:"presp",pcrupe:"presp",pgeca:"pgeca",poma:"pouvido",pfaring:"pgarg",pestom:"pgarg",ptce:"ptce",pconv:"pconv",pexant:"pexant",pimpet:"pexant",pconst:"pabd"};

// ===== MODELOS — AMPLIAÇÃO (trauma por segmento, neuro, musculoesquelético, abdome/gineco, endócrino, acidentes) =====
SP_MCAT.splice(SP_MCAT.indexOf("Trauma")+1,0,"Trauma — membro superior","Trauma — membro inferior");
SP_MCAT.splice(SP_MCAT.indexOf("Gestante"),0,"Ginecologia / urologia","Endócrino / metabólico","Acidentes / animais peçonhentos");
const NV="Perfusão, pulsos, sensibilidade e motricidade distais preservados.";
const RXT = { tipoia:["Tipoia","Uso externo","Usar a tipoia durante o dia e para dormir, retirando para higiene, por ___ semanas.","1 unidade"],
 gelo:["Gelo local (orientação)","Uso externo","Aplicar gelo envolto em pano por 20 minutos, 3 a 4 vezes ao dia, nas primeiras 48–72 horas.","—"],
 tram:["Tramadol 50 mg cápsula","Uso oral","Tomar 1 cápsula de 8/8 horas se dor forte que não melhora com dipirona.","9 cápsulas"],
 naprox:["Naproxeno 500 mg comprimido","Uso oral","Tomar 1 comprimido de 12/12 horas, após as refeições, por 5 dias.","10 comprimidos"] };
SP_MODELOS.push(
// ---------- TRAUMA — MEMBRO SUPERIOR ----------
{id:"luxombro", n:"Luxação de ombro", c:"Trauma — membro superior", dec:null, ori:[],
 S:"Paciente refere dor intensa e incapacidade de movimentar o ombro ___ após ___ (queda / movimento de abdução e rotação externa) há ___ horas. Refere / nega episódios prévios de luxação. Nega dormência no braço, outras lesões ou perda de consciência.",
 O:{"OMBRO":"Ombro ___ com perda do contorno deltoideo (sinal da dragona), membro em abdução e rotação externa, dor e bloqueio à mobilização, cabeça umeral palpável anteriormente. Sensibilidade da face lateral do ombro (nervo axilar) ___ (preservada). "+NV},
 A:["HD 1: Luxação anterior do ombro ___ (CID S43.0)","DD: fratura de úmero proximal, fratura-luxação, luxação acromioclavicular, lesão do manguito rotador."],
 P:["RX de ombro (AP verdadeiro + perfil escapular/axilar) antes da redução para excluir fratura.","Analgesia: dipirona 1 g EV + opioide se necessário; sedação/analgesia conforme protocolo.","Redução por técnica de tração-contratração, FARES ou Cunningham; reavaliar o nervo axilar e o pulso radial.","RX pós-redução para confirmar.","Tipoia por 1–3 semanas e encaminhamento à ortopedia (recorrência e lesões associadas).","Retornar se dormência, fraqueza ou nova luxação."]},
{id:"fclav", n:"Fratura de clavícula", c:"Trauma — membro superior", dec:null, ori:[],
 S:"Paciente refere dor em região de clavícula ___ após ___ (queda sobre o ombro / sobre a mão estendida) há ___ horas, com dificuldade para elevar o braço. Nega dispneia, dormência no membro ou outras lesões.",
 O:{"CLAVÍCULA":"Edema, dor à palpação e ___ (deformidade / crepitação) em terço ___ da clavícula ___, pele íntegra sem tenda cutânea. "+NV, AR:"MV presente bilateralmente, sem ruídos adventícios, sem enfisema subcutâneo."},
 A:["HD 1: Fratura de clavícula ___ — terço ___ (CID S42.0)","DD: luxação acromioclavicular ou esternoclavicular, fratura de escápula, pneumotórax associado."],
 P:["RX de clavícula (AP e incidência cefálica 30°).","Analgesia: dipirona 1 g + AINE se sem contraindicação.","Terço médio sem desvio importante: tipoia por 2–4 semanas e mobilização do cotovelo e mão.","Cirurgia/ortopedia urgente se fratura exposta, pele ameaçada (tenda), lesão neurovascular ou desvio/encurtamento importante.","Retorno à ortopedia em 1–2 semanas."]},
{id:"fumero", n:"Fratura de úmero proximal (idoso)", c:"Trauma — membro superior", dec:null, ori:[],
 S:"Paciente de ___ anos refere queda da própria altura há ___ horas sobre o ombro ___, com dor intensa e incapacidade de elevar o braço. Nega perda de consciência, tontura antes da queda ou outras lesões.",
 O:{"OMBRO":"Edema e equimose em face anterolateral do braço ___ (que pode descer ao tórax/cotovelo nos dias seguintes), dor à palpação do úmero proximal, mobilidade limitada pela dor. "+NV},
 A:["HD 1: Fratura de úmero proximal ___ (CID S42.2)","DD: luxação de ombro, lesão do manguito rotador, contusão; investigar a causa da queda (síncope, AVC, arritmia)."],
 P:["RX de ombro (AP, perfil escapular, axilar se possível).","Analgesia multimodal; evitar AINE em idoso com doença renal.","Sem desvio importante: tipoia por 2–3 semanas e pendular precoce conforme ortopedia.","Encaminhar à ortopedia; fratura com desvio/fratura-luxação → avaliação cirúrgica.","Avaliar causa da queda e risco de novas quedas; investigar osteoporose ambulatorialmente."]},
{id:"fcotov", n:"Trauma de cotovelo (cabeça do rádio)", c:"Trauma — membro superior", dec:null, ori:[],
 S:"Paciente refere queda sobre a mão estendida há ___ horas, com dor em face lateral do cotovelo ___ e dificuldade para estender o cotovelo e girar o antebraço. Nega deformidade grosseira ou dormência.",
 O:{"COTOVELO":"Edema discreto, dor à palpação da cabeça do rádio, dor à pronossupinação, extensão limitada, sem deformidade. "+NV},
 A:["HD 1: Fratura de cabeça do rádio ___ (suspeita) (CID S52.1)","DD: luxação de cotovelo, fratura supracondiliana, fratura de olécrano, contusão."],
 P:["RX de cotovelo AP e perfil (sinal do coxim gorduroso posterior sugere fratura oculta).","Analgesia; tipoia por poucos dias com mobilização precoce (fratura sem desvio).","Luxação, fratura com desvio ou bloqueio mecânico: ortopedia.","Retorno à ortopedia em 7–10 dias."]},
{id:"fradio", n:"Fratura de rádio distal (punho)", c:"Trauma — membro superior", dec:null, ori:[],
 S:"Paciente refere queda sobre a mão estendida há ___ horas, com dor, edema e deformidade em punho ___. Nega dormência nos dedos, ferida no local ou outras lesões.",
 O:{"PUNHO":"Edema e deformidade em \"dorso de garfo\" em punho ___, dor à palpação do rádio distal, sem dor na tabaqueira anatômica ___, pele íntegra. Sensibilidade do nervo mediano ___ (preservada). "+NV},
 A:["HD 1: Fratura de rádio distal ___ — tipo ___ (CID S52.5)","DD: fratura de escafoide, lesão do carpo, entorse de punho."],
 P:["RX de punho AP e perfil.","Analgesia (bloqueio de hematoma com lidocaína se for reduzir).","Com desvio: redução fechada e tala gessada antebraquiopalmar; RX pós-redução.","Sem desvio: tala gessada; elevação do membro e movimentar os dedos.","Ortopedia em até 7 dias (urgente se instável, intra-articular ou exposta); retornar se dormência, dedos roxos ou dor que aumenta no gesso."]},
{id:"escaf", n:"Suspeita de fratura de escafoide", c:"Trauma — membro superior", dec:null, ori:[],
 S:"Paciente refere queda sobre a mão estendida há ___ horas/dias, com dor em face radial do punho ___, pior ao segurar objetos. Nega deformidade ou dormência.",
 O:{"PUNHO":"Dor à palpação da tabaqueira anatômica e do tubérculo do escafoide, dor à compressão axial do polegar, edema discreto, sem deformidade. "+NV},
 A:["HD 1: Fratura de escafoide ___ (suspeita / confirmada) (CID S62.0)","DD: entorse de punho, fratura de rádio distal, tenossinovite de De Quervain."],
 P:["RX de punho com incidência específica para escafoide.","Mesmo com RX normal: imobilizar com tala/gesso incluindo o polegar (risco de pseudoartrose e necrose avascular).","Repetir RX (ou TC/RM) em 10–14 dias; encaminhar à ortopedia.","Analgesia e elevação do membro."]},
{id:"epunho", n:"Entorse / contusão de punho", c:"Trauma — membro superior", dec:null, ori:[],
 S:"Paciente refere trauma em punho ___ há ___ horas (___), com dor leve a moderada e edema discreto, mantendo os movimentos. Nega deformidade, dor na tabaqueira anatômica ou dormência.",
 O:{"PUNHO":"Edema discreto, dor à palpação de partes moles em ___, sem dor óssea localizada, sem dor na tabaqueira anatômica, mobilidade preservada com dor leve. "+NV},
 A:["HD 1: Entorse/contusão de punho ___ (CID S63.5)","DD: fratura de escafoide (reavaliar se dor persistente), fratura de rádio distal, lesão ligamentar do carpo."],
 P:["RX se dor óssea localizada, tabaqueira dolorosa ou incapacidade funcional.","Gelo, elevação, imobilização com munhequeira/tala por alguns dias.","AINE por 5 dias; dipirona se dor.","Reavaliar em 7–10 dias; dor na tabaqueira persistente → RX de escafoide."]},
{id:"fmetac", n:"Fratura de metacarpo (do boxeador)", c:"Trauma — membro superior", dec:null, ori:["c_ferida"],
 S:"Paciente refere dor e edema no dorso da mão ___ após soco em ___ há ___ horas. Nega ferida sobre as articulações / refere ferida ___ (atenção: ferida por dente). Nega dormência.",
 O:{"MÃO":"Edema e dor à palpação do ___ metacarpo, depressão da cabeça metacarpal, ___ (sem desvio rotacional dos dedos à flexão / com desvio rotacional). Pele ___ (íntegra / ferida sobre a MCF). "+NV},
 A:["HD 1: Fratura de colo do ___ metacarpo ___ (CID S62.3)","DD: contusão, luxação carpometacarpal, ferida por mordida humana (\"fight bite\")."],
 P:["RX de mão (AP, oblíqua e perfil).","Tala ulnar em posição intrínseca-plus; elevação; ortopedia/cirurgia da mão (urgente se desvio rotacional).","Ferida sobre a articulação após soco: lavagem, não suturar, amoxicilina-clavulanato e avaliação da cirurgia da mão.","Analgesia; profilaxia antitetânica se ferida."]},
{id:"dedo", n:"Entorse / luxação de dedo da mão", c:"Trauma — membro superior", dec:null, ori:[],
 S:"Paciente refere trauma no ___ dedo da mão ___ (bolada / queda) há ___ horas, com dor, edema e ___ (deformidade que já foi / não foi reduzida). Nega ferida ou dormência.",
 O:{"MÃO":"___ dedo com edema em articulação ___ (IFP/IFD/MCF), ___ (deformidade / sem deformidade), dor à palpação, extensão ativa da falange distal ___ (preservada / ausente — dedo em martelo), flexão ___. "+NV},
 A:["HD 1: ___ (Entorse / luxação) da articulação ___ do ___ dedo da mão ___ (CID S63.1)","DD: fratura de falange, avulsão (dedo em martelo), lesão de placa volar ou de ligamento colateral."],
 P:["RX do dedo (AP e perfil) antes e depois de redução.","Luxação: redução sob bloqueio digital com lidocaína sem vasoconstritor.","Sindactilia (esparadrapagem ao dedo vizinho) por 2–3 semanas; dedo em martelo: tala em extensão da IFD por 6–8 semanas contínuas.","Gelo, elevação e analgesia; ortopedia/cirurgia da mão se instável ou fratura articular."]},
{id:"femao", n:"Ferimento de mão / dedo", c:"Trauma — membro superior", dec:null, ori:["c_ferida"],
 S:"Paciente refere ferimento em ___ da mão ___ por ___ (faca / vidro / máquina) há ___ horas. Refere / nega dificuldade para dobrar ou esticar o dedo e dormência na ponta. Situação vacinal antitetânica: ___.",
 O:{"MÃO":"Ferimento de ___ cm em ___ (face palmar/dorsal do ___ dedo / região ___), sem sangramento ativo. Flexão da IFD (FDP) e da IFP (FDS) ___, extensão ___. Sensibilidade das bordas radial e ulnar da polpa ___ (discriminação de 2 pontos). Perfusão digital ___."},
 A:["HD 1: Ferimento corto-contuso de mão ___ (CID S61.9)","DD: lesão de tendão flexor/extensor, lesão de nervo digital, corpo estranho, fratura exposta de falange."],
 P:["Exame de tendões (testar FDP e FDS isoladamente) e de nervos digitais antes da anestesia.","Lavagem abundante, exploração sob anestesia (bloqueio digital), RX se corpo estranho ou suspeita de fratura.","Sem lesão profunda: sutura com nylon 4-0/5-0 e curativo.","Lesão de tendão ou nervo: tala de proteção e encaminhamento à cirurgia da mão (idealmente em até 7 dias; flexores com urgência).","Profilaxia antitetânica; retirada de pontos em 10–14 dias."]},
{id:"subung", n:"Hematoma subungueal / trauma de polpa", c:"Trauma — membro superior", dec:null, ori:[],
 S:"Paciente refere trauma por esmagamento da ponta do ___ dedo da mão ___ (porta / martelo) há ___ horas, com dor pulsátil intensa e mancha escura sob a unha. Nega ferida profunda.",
 O:{"MÃO":"Hematoma subungueal ocupando ___% da unha, leito e borda ungueal ___ (íntegros / lacerados), polpa ___. Dor à palpação da falange distal. Perfusão preservada."},
 A:["HD 1: Hematoma subungueal do ___ dedo ___ (CID S60.1)","DD: fratura de falange distal (tufo), laceração do leito ungueal."],
 P:["RX do dedo se suspeita de fratura.","Trefinação da unha (agulha 18G ou cautério) para drenagem do hematoma, sem retirar a unha se bordas íntegras.","Curativo, elevação, analgesia.","Fratura exposta de falange distal: lavagem e cefalexina; reparo do leito se laceração extensa."]},
// ---------- TRAUMA — MEMBRO INFERIOR ----------
{id:"ffemur", n:"Fratura de colo do fêmur (idoso)", c:"Trauma — membro inferior", dec:null, ori:[],
 S:"Paciente de ___ anos trazido após queda da própria altura há ___ horas, com dor em quadril/virilha ___ e incapacidade de andar. Nega perda de consciência / refere ___. Usa ___ (anticoagulante / antiagregante).",
 O:{"QUADRIL":"Membro inferior ___ encurtado e em rotação externa, dor à mobilização do quadril e à percussão do calcanhar, sem lesão de pele. "+NV},
 A:["HD 1: Fratura de colo/transtrocanteriana do fêmur ___ (suspeita) (CID S72.0)","DD: fratura de pelve/ramo púbico, contusão de quadril, luxação de prótese; investigar a causa da queda."],
 P:["RX de bacia AP e quadril ___ (AP e perfil); TC/RM se RX normal e alta suspeita.","Analgesia multimodal (bloqueio da fáscia ilíaca se disponível); evitar AINE.","Hemograma, coagulograma, eletrólitos, creatinina, glicemia, ECG, tipagem.","Jejum, acesso venoso, profilaxia de TEV conforme ortopedia; prevenção de delirium e úlcera de pressão.","Internação/regulação para ortopedia (cirurgia idealmente em até 48 h)."]},
{id:"ejoelho", n:"Entorse / lesão ligamentar de joelho", c:"Trauma — membro inferior", dec:null, ori:[],
 S:"Paciente refere torção do joelho ___ há ___ horas durante ___ (futebol / queda), com ___ (estalo, derrame em poucas horas, falseio). Consegue / não consegue apoiar o pé. Nega deformidade ou dormência.",
 O:{"JOELHO":"Joelho ___ com ___ (derrame articular / edema discreto), dor à palpação de ___ (interlinha medial/lateral / ligamento colateral), Lachman ___, gaveta anterior ___, estresse em valgo/varo ___, McMurray ___. Ottawa: ___. "+NV},
 A:["HD 1: Entorse de joelho ___ — suspeita de lesão de ___ (LCA / colateral / menisco) (CID S83.6)","DD: fratura (Ottawa), luxação de patela, hemartrose por fratura osteocondral."],
 P:["Regra de Ottawa do joelho: RX se positiva.","Gelo, compressão, elevação; muletas com carga conforme tolerância; joelheira/imobilizador se dor importante.","AINE por 5–7 dias e dipirona se dor.","Encaminhar à ortopedia; RM ambulatorial se suspeita de lesão ligamentar/meniscal.","Retornar se o joelho travar, piora do inchaço, febre ou dor na panturrilha."]},
{id:"ftorn", n:"Fratura de tornozelo", c:"Trauma — membro inferior", dec:null, ori:[],
 S:"Paciente refere trauma em torção do tornozelo ___ há ___ horas, com dor intensa, edema e incapacidade de apoiar o pé. Nega ferida no local ou dormência.",
 O:{"TORNOZELO":"Edema e equimose em tornozelo ___, dor à palpação da borda posterior/ponta do maléolo ___, ___ (deformidade / sem deformidade), pele íntegra. "+NV},
 A:["HD 1: Fratura de tornozelo ___ — maléolo ___ (CID S82.6)","DD: entorse grave, lesão sindesmótica, fratura da base do 5º metatarso, fratura de Maisonneuve (palpar fíbula proximal)."],
 P:["RX de tornozelo (AP, perfil, incidência da pinça).","Fratura-luxação ou pele ameaçada: alinhar imediatamente sob analgesia e imobilizar.","Tala gessada suropodálica, elevação, sem carga, muletas.","Analgesia; profilaxia de TEV conforme risco e orientação da ortopedia.","Ortopedia em até 7 dias (urgente se instável, bimaleolar ou exposta)."]},
{id:"fpe", n:"Fratura de dedo do pé / metatarso", c:"Trauma — membro inferior", dec:null, ori:[],
 S:"Paciente refere trauma no pé ___ (chute em objeto / queda de peso) há ___ horas, com dor, edema e equimose no ___ dedo/metatarso. Consegue apoiar com dor. Nega ferida.",
 O:{"PÉ":"Edema, equimose e dor à palpação de ___ (falange do ___ dedo / ___ metatarso / base do 5º metatarso), sem deformidade, pele íntegra. "+NV},
 A:["HD 1: Fratura de ___ do pé ___ (CID S92.5)","DD: contusão, entorse de mediopé (Lisfranc), fratura de estresse."],
 P:["RX do pé (AP, oblíqua e perfil) se Ottawa positiva ou dor óssea.","Dedos menores: sindactilia por 3–4 semanas e calçado de solado rígido.","Base do 5º metatarso/metatarsos: bota/tala, carga conforme tolerância e ortopedia.","Gelo, elevação, analgesia."]},
{id:"contusao", n:"Contusão / trauma leve de partes moles", c:"Trauma — membro inferior", dec:null, ori:[],
 S:"Paciente refere trauma contuso em ___ há ___ horas por ___ (queda / pancada), com dor e edema local, mantendo a função do membro. Nega deformidade, ferida, dormência ou perda de consciência.",
 O:{"SEGMENTO":"Edema e equimose em ___, dor à palpação de partes moles, sem dor óssea localizada, sem deformidade ou crepitação, mobilidade preservada. "+NV},
 A:["HD 1: Contusão de ___ (CID T14.0)","DD: fratura (se dor óssea localizada ou incapacidade funcional), hematoma volumoso, síndrome compartimental (dor desproporcional)."],
 P:["RX apenas se dor óssea localizada, deformidade ou incapacidade funcional (regras de Ottawa quando aplicáveis).","Gelo nas primeiras 48 h, elevação, repouso relativo.","AINE por 5 dias e dipirona se dor.","Retornar se dor intensa progressiva, membro tenso, dormência ou piora."]},
// ---------- TRAUMA — tronco / face ----------
{id:"fcostela", n:"Trauma de tórax / fratura de costela", c:"Trauma", dec:"dt", ori:[],
 S:"Paciente refere trauma torácico em hemitórax ___ por ___ (queda / pancada / colisão) há ___ horas, com dor ventilatório-dependente localizada. Nega dispneia importante, hemoptise ou dor abdominal.",
 O:{AR:"MV presente bilateralmente, ___ (simétrico), sem enfisema subcutâneo, expansibilidade preservada.", "TÓRAX":"Dor à palpação e compressão anteroposterior dos arcos costais ___ do hemitórax ___, ___ (crepitação óssea), sem segmento instável."},
 A:["HD 1: Contusão torácica / fratura de arco(s) costal(is) ___ (CID S22.3)","DD: pneumotórax, hemotórax, contusão pulmonar, tórax instável, lesão de baço/fígado (costelas inferiores)."],
 P:["RX de tórax (pneumotórax, hemotórax); E-FAST se mecanismo importante.","Analgesia multimodal regular (dipirona + AINE se sem contraindicação; opioide se necessário) para permitir respirar fundo e tossir.","Exercícios respiratórios (inspiração profunda) para prevenir atelectasia/pneumonia.","Internar se ≥ 3 costelas em idoso, tórax instável, hipoxemia, pneumotórax/hemotórax ou dor não controlada.","Retornar se falta de ar, febre ou piora da dor."]},
{id:"traumabd", n:"Trauma abdominal fechado", c:"Trauma", dec:"abd", ori:[],
 S:"Paciente refere trauma abdominal fechado por ___ (colisão com cinto / guidão / chute) há ___ horas, com dor em ___. Nega vômitos com sangue, hematúria ou síncope.",
 O:{ABDOME:"___ (Escoriação/sinal do cinto), dor à palpação em ___, ___ (sem defesa / com defesa), RHA presentes.", ACV:"FC ___, pulsos cheios, TEC < 2 s."},
 A:["HD 1: Trauma abdominal fechado (CID S36.9)","DD: lesão esplênica, hepática, renal, de víscera oca, pancreática; hematoma de parede."],
 P:["E-FAST à beira-leito; TC de abdome com contraste se estável e mecanismo/achados significativos.","Hemograma seriado, EAS (hematúria), amilase, β-hCG; tipagem.","Acesso venoso, jejum, analgesia; observação com reavaliação seriada do abdome.","Instabilidade ou FAST positivo instável: cirurgia/regulação imediata.","Sinal do cinto: atenção a lesão de víscera oca e de coluna lombar."]},
{id:"epistaxe", n:"Epistaxe", c:"Respiratório / ORL", dec:null, ori:[],
 S:"Paciente refere sangramento nasal pela narina ___ iniciado há ___ minutos/horas, ___ (espontâneo / após trauma / manipulação). Usa ___ (anticoagulante / antiagregante). HAS ___. Nega sangramento em outros locais.",
 O:{"RINOSCOPIA":"Sangramento ativo/coágulos em fossa nasal ___, ponto sangrante em ___ (área de Kiesselbach / não visualizado — suspeita de posterior)."},
 A:["HD 1: Epistaxe ___ (anterior / posterior) (CID R04.0)","DD: trauma nasal, coagulopatia/anticoagulação, neoplasia nasal (unilateral recorrente), crise hipertensiva associada."],
 P:["Paciente sentado inclinado para frente; compressão bidigital contínua das asas nasais por 10–15 minutos.","Algodão com vasoconstritor tópico (oximetazolina) e anestésico; cauterização química se ponto visível.","Sem controle: tamponamento anterior (gaze com vaselina/esponja); suspeita de posterior → tamponamento posterior e otorrino.","Hemograma e coagulograma se sangramento importante ou anticoagulado; tratar PA se muito elevada.","Alta: evitar assoar e esforço por 7 dias; vaselina/soro nasal; retornar se novo sangramento."]},
{id:"fnasal", n:"Trauma nasal", c:"Trauma", dec:null, ori:[],
 S:"Paciente refere trauma nasal por ___ há ___ horas, com dor, edema e sangramento que ___ (cessou). Refere / nega desvio do nariz e obstrução nasal. Nega perda de consciência, alteração visual ou rinorreia clara.",
 O:{"NARIZ":"Edema e dor à palpação do dorso nasal, ___ (desvio para ___ / sem desvio), crepitação ___. Rinoscopia: septo ___ (sem hematoma septal), sem sangramento ativo.", "FACE":"Sem dor à palpação de rebordos orbitários e zigomas, movimentos oculares preservados, oclusão dentária normal."},
 A:["HD 1: Fratura de ossos nasais ___ (suspeita) (CID S02.2)","DD: contusão nasal, hematoma septal, fraturas de face associadas, TCE."],
 P:["RX/TC só se suspeita de outras fraturas de face (fratura nasal isolada é diagnóstico clínico).","Hematoma septal: drenagem urgente (risco de necrose do septo).","Gelo, cabeceira elevada, analgesia; evitar assoar.","Desvio: otorrino/bucomaxilo em 5–7 dias (após redução do edema) para redução."]},
// ---------- NEUROLÓGICO ----------
{id:"mal", n:"Estado de mal epiléptico", c:"Neurológico", dec:null, ori:[],
 S:"Paciente em crise convulsiva tônico-clônica há ___ minutos / crises repetidas sem recuperação da consciência entre elas. Epiléptico em uso de ___ / sem crises prévias. Acompanhante refere ___ (febre / trauma / álcool / suspensão de medicação).",
 O:{NEURO:"Em crise / pós-ictal sem recuperação, Glasgow ___, pupilas ___.", GERAL:"Grave, ___ (cianose), sialorreia."},
 A:["HD 1: Estado de mal epiléptico convulsivo (CID G41.9)","DD: crise psicogênica, hipoglicemia, distúrbio eletrolítico, infecção do SNC, intoxicação/abstinência, AVC."],
 P:["0–5 min: via aérea, O2, decúbito lateral, monitorização, acesso; HGT imediato (glicose 50% se < 60, após tiamina 100 mg EV se etilista).","5–20 min: diazepam 10 mg EV (0,15 mg/kg, repetir 1 vez) ou midazolam 10 mg IM se sem acesso.","20–40 min: fenitoína 20 mg/kg EV (máx 50 mg/min, monitorizado) ou ácido valproico 40 mg/kg ou levetiracetam 60 mg/kg EV.","Refratário: IOT e midazolam/propofol em infusão; UTI.","Exames: eletrólitos (Na, Ca, Mg), glicemia, função renal/hepática, gasometria, toxicológico, nível sérico de anticonvulsivante; TC de crânio após estabilizar; PL se febre."]},
{id:"bell", n:"Paralisia facial periférica (Bell)", c:"Neurológico", dec:null, ori:[],
 S:"Paciente refere desvio da boca para ___ e dificuldade para fechar o olho ___ iniciados há ___ horas/dias, com dor atrás da orelha ___. Nega fraqueza ou dormência em braço/perna, alteração da fala além do desvio, vesículas no ouvido ou trauma.",
 O:{NEURO:"Paralisia facial ___ acometendo toda a hemiface, inclusive a testa (não franze a testa e não fecha o olho — sinal de Bell), sem outros déficits, demais pares cranianos normais.", OTOSCOPIA:"Sem vesículas em conduto ou pavilhão auricular."},
 A:["HD 1: Paralisia facial periférica idiopática (Bell) ___ (CID G51.0)","DD: paralisia facial central/AVC (poupa a testa), síndrome de Ramsay Hunt (vesículas), doença de Lyme, otite média, tumor de parótida."],
 P:["Prednisona 60 mg/dia por 5 dias, seguida de redução em 5 dias (iniciar até 72 h).","Antiviral (valaciclovir 1 g 8/8 h por 7 dias) apenas associado ao corticoide nos casos graves/completos ou Ramsay Hunt.","Proteção ocular: lágrima artificial durante o dia, pomada lubrificante e oclusão à noite.","Encaminhar à neurologia/fisioterapia; retornar se novos déficits ou dor ocular."]},
{id:"ciatic", n:"Lombociatalgia / radiculopatia", c:"Neurológico", dec:null, ori:["c_lomb"],
 S:"Paciente refere dor lombar com irradiação para face ___ da perna ___ até ___ (abaixo do joelho / pé) há ___ dias, com formigamento no mesmo trajeto, piora ao tossir/sentar. Nega fraqueza progressiva, retenção ou incontinência urinária/fecal, anestesia em sela, febre ou câncer.",
 O:{"COLUNA LOMBAR":"Contratura paravertebral, Lasègue positivo à ___ a ___°, força ___ (preservada), sensibilidade ___ em dermátomo ___, reflexos ___. Sensibilidade perineal preservada."},
 A:["HD 1: Lombociatalgia ___ — radiculopatia ___ (L5/S1) (CID M54.4)","DD: síndrome da cauda equina (excluída clinicamente), estenose de canal, lesão expansiva, herpes-zóster pré-eruptivo."],
 P:["Sem bandeiras vermelhas: sem imagem na fase aguda.","AINE por 7 dias + dipirona se dor; tramadol se dor intensa por curto período; relaxante muscular por até 7 dias.","Manter-se ativo; evitar repouso prolongado; fisioterapia.","RM se déficit motor, dor refratária > 6 semanas ou candidato a procedimento.","Retornar imediatamente se fraqueza nas pernas, perda de controle da urina/fezes ou dormência na região genital."]},
{id:"cauda", n:"Síndrome da cauda equina (suspeita)", c:"Neurológico", dec:null, ori:[],
 S:"Paciente com dor lombar/ciática ___ refere há ___ horas ___ (dificuldade para urinar / perda de urina / perda de controle das fezes / dormência na região genital e perineal / fraqueza nas pernas).",
 O:{"COLUNA LOMBAR":"Hipoestesia em sela ___, força em MMII ___, reflexos aquileus ___, tônus anal ___, globo vesical ___ (resíduo pós-miccional ___ mL)."},
 A:["HD 1: Síndrome da cauda equina (suspeita) (CID G83.4)","DD: hérnia discal volumosa, abscesso epidural, tumor/metástase, hematoma epidural."],
 P:["Emergência: RM de coluna lombossacra urgente.","Avaliação neurocirúrgica imediata (descompressão idealmente em até 48 h).","Sondagem vesical se retenção; analgesia.","Regulação/transferência imediata."]},
{id:"delirium", n:"Delirium / confusão aguda (idoso)", c:"Neurológico", dec:null, ori:[],
 S:"Familiar refere que o paciente de ___ anos está confuso, desorientado e ___ (agitado / sonolento) há ___ horas/dias, com flutuação ao longo do dia. Refere ___ (febre / disúria / tosse / nova medicação / queda / constipação / retenção urinária). Basal: ___ (independente / demência prévia).",
 O:{NEURO:"Desatento (falha em contar meses de trás para frente), desorientado em ___, ___ (sem déficits focais), sem sinais meníngeos. CAM ___ (positivo)."},
 A:["HD 1: Delirium ___ (hiperativo / hipoativo) — causa a esclarecer (CID F05.9)","DD: infecção (ITU, pneumonia), distúrbio metabólico (Na, glicose, Ca), medicamentos (anticolinérgicos, benzodiazepínicos, opioides), retenção urinária, fecaloma, AVC, hematoma subdural, abstinência."],
 P:["HGT, hemograma, eletrólitos (Na, Ca), ureia, creatinina, EAS, glicemia, PCR; ECG; RX de tórax; TC de crânio se queda, anticoagulante ou déficit focal.","Revisar e suspender medicamentos desencadeantes.","Medidas não farmacológicas: acompanhante, orientação, óculos/aparelho auditivo, luz e sono.","Agitação com risco: haloperidol 0,5–1 mg VO/IM (evitar benzodiazepínico, exceto abstinência alcoólica).","Tratar a causa; internação se causa grave ou sem suporte domiciliar."]},
{id:"mening", n:"Meningite bacteriana (suspeita)", c:"Neurológico", dec:"cef", ori:[],
 S:"Paciente refere cefaleia intensa, febre de ___ °C, vômitos e rigidez de nuca iniciados há ___ horas. Refere ___ (manchas na pele / confusão / convulsão). Contactantes: ___.",
 O:{GERAL:"REG, ___ (confuso), febril.", NEURO:"Glasgow ___, rigidez de nuca, Kernig ___, Brudzinski ___, ___ (sem déficits focais).", PELE:"___ (petéquias / sufusões hemorrágicas)."},
 A:["HD 1: Meningite bacteriana (suspeita) (CID G03.9)","DD: meningite viral, HSA, encefalite herpética, meningococcemia, abscesso cerebral."],
 P:["Hemoculturas e antibiótico IMEDIATO (não atrasar por TC/PL): ceftriaxona 2 g EV 12/12 h; + ampicilina 2 g 4/4 h se > 50 anos ou imunossuprimido; aciclovir se suspeita de encefalite.","Dexametasona 10 mg EV 6/6 h por 4 dias, iniciando antes ou junto do antibiótico.","TC antes da PL apenas se déficit focal, convulsão, papiledema, imunossupressão ou rebaixamento; PL com citologia, bioquímica, Gram e cultura.","Precaução de gotículas; notificação imediata; quimioprofilaxia dos contactantes íntimos (rifampicina) se meningococo/Hib.","Internação/UTI."]},
{id:"hipogli", n:"Hipoglicemia", c:"Endócrino / metabólico", dec:null, ori:[],
 S:"Paciente diabético em uso de ___ (insulina / sulfonilureia) trazido com ___ (sudorese, tremor, confusão, rebaixamento) há ___ minutos, após ___ (jejum / exercício / erro de dose / álcool). HGT ___ mg/dL.",
 O:{GERAL:"___ (sudoreico, confuso / recuperado após glicose).", NEURO:"Glasgow ___, sem déficits focais após correção."},
 A:["HD 1: Hipoglicemia ___ em paciente diabético (CID E16.2)","DD: intoxicação, AVC, sepse, insuficiência adrenal, insulinoma (não diabético)."],
 P:["Consciente e deglutindo: 15–20 g de carboidrato VO (ex.: 150 mL de suco/refrigerante comum) e repetir HGT em 15 min.","Rebaixado: glicose 50% 40–60 mL EV (tiamina 100 mg antes se etilista/desnutrido) ou glucagon 1 mg IM/SC.","Após correção: refeição com carboidrato complexo; HGT seriado.","Sulfonilureia ou insulina de ação prolongada: observação prolongada (risco de recorrência); internar se recorrente.","Ajustar o tratamento e orientar sinais e correção domiciliar; encaminhar à UBS."]},
{id:"hiperg", n:"Hiperglicemia / DM descompensado (sem CAD)", c:"Endócrino / metabólico", dec:null, ori:[],
 S:"Paciente diabético em uso de ___ refere HGT elevado (___ mg/dL) há ___ dias, com poliúria, polidipsia ___. Refere ___ (má adesão / infecção / corticoide). Nega vômitos, dor abdominal, dispneia ou sonolência.",
 O:{GERAL:"BEG, LOTE, corado, ___ (hidratado / desidratado +/4+), afebril, sem hálito cetônico."},
 A:["HD 1: Diabetes mellitus descompensado sem cetoacidose (CID E11.9)","DD: cetoacidose diabética, estado hiperosmolar, infecção precipitante, DM recém-diagnosticado."],
 P:["HGT, cetonemia/cetonúria, gasometria venosa e eletrólitos se HGT > 250 com sintomas, para excluir CAD/EHH.","Hidratação oral ou EV (SF 0,9% 1.000 mL) se desidratado; insulina regular SC conforme protocolo de correção.","Investigar e tratar o fator precipitante (infecção, má adesão, medicação).","Ajustar o tratamento oral/insulina; retorno à UBS em até 7 dias.","Retornar se vômitos, dor abdominal, falta de ar ou sonolência."]},
{id:"cad", n:"Cetoacidose diabética (suspeita)", c:"Endócrino / metabólico", dec:null, ori:[],
 S:"Paciente diabético ___ (tipo 1 / tipo 2 / sem diagnóstico prévio) com poliúria, polidipsia, náuseas, vômitos e dor abdominal há ___ dias, evoluindo com ___ (cansaço / sonolência). HGT ___ mg/dL. Refere ___ (suspensão da insulina / infecção / uso de iSGLT2).",
 O:{GERAL:"REG, desidratado ___/4+, hálito cetônico, taquipneico (respiração de Kussmaul).", ABDOME:"Dor difusa leve à palpação, sem peritonite."},
 A:["HD 1: Cetoacidose diabética (suspeita) (CID E14.1)","DD: estado hiperosmolar, cetoacidose alcoólica/jejum, acidose lática, abdome agudo (como causa ou simulador)."],
 P:["Gasometria venosa, cetonemia/cetonúria, eletrólitos (K!), glicemia, ureia, creatinina, hemograma, EAS, ECG; buscar infecção.","SF 0,9% 15–20 mL/kg na 1ª hora; depois conforme hidratação e sódio corrigido.","Potássio: < 3,3 → repor antes da insulina; 3,3–5,2 → repor junto (20–30 mEq/L).","Insulina regular 0,1 U/kg/h EV contínua (após K ≥ 3,3); glicose quando glicemia ~200–250 mg/dL.","Monitorização de HGT de 1/1 h e eletrólitos de 2/2–4/4 h; internação/UTI."]},
// ---------- MUSCULOESQUELÉTICO ----------
{id:"manguito", n:"Ombro doloroso / tendinopatia do manguito", c:"Musculoesquelético", dec:null, ori:[],
 S:"Paciente refere dor no ombro ___ há ___ semanas, pior ao elevar o braço acima da cabeça e à noite ao deitar sobre o lado, relacionada a ___ (esforço repetitivo). Nega trauma, febre, fraqueza súbita ou dor cervical irradiada.",
 O:{"OMBRO":"Sem deformidade ou edema, dor à palpação do tubérculo maior, arco doloroso entre 60–120°, Neer ___, Hawkins ___, Jobe ___ (força preservada / diminuída), rotações ___."},
 A:["HD 1: Tendinopatia do manguito rotador / síndrome do impacto ___ (CID M75.1)","DD: ruptura do manguito (fraqueza), capsulite adesiva (perda da rotação externa passiva), radiculopatia cervical, artrose acromioclavicular, dor referida (IAM/vesícula — lado esquerdo/direito)."],
 P:["AINE por 7–10 dias e dipirona se dor; gelo após atividade.","Evitar movimentos acima da cabeça e repetitivos; exercícios pendulares.","Fisioterapia; ortopedia se fraqueza (ruptura) ou sem melhora em 6 semanas; infiltração ambulatorial.","RX/USG apenas se trauma, fraqueza ou refratário."]},
{id:"epicond", n:"Epicondilite lateral", c:"Musculoesquelético", dec:null, ori:[],
 S:"Paciente refere dor na face lateral do cotovelo ___ há ___ semanas, pior ao segurar objetos, torcer panos ou digitar, relacionada a ___ (esforço repetitivo). Nega trauma, edema importante ou dormência.",
 O:{"COTOVELO":"Dor à palpação do epicôndilo lateral, dor à extensão resistida do punho (Cozen ___), mobilidade preservada, sem edema."},
 A:["HD 1: Epicondilite lateral ___ (CID M77.1)","DD: síndrome do túnel radial, artrose, radiculopatia C6."],
 P:["Repouso relativo das atividades desencadeantes; órtese (cinta) de contraforça.","AINE tópico ou oral por curto período; gelo.","Fisioterapia com exercícios excêntricos; encaminhar se refratário após 6–12 semanas."]},
{id:"dequerv", n:"Tenossinovite de De Quervain", c:"Musculoesquelético", dec:null, ori:[],
 S:"Paciente refere dor na face radial do punho ___, próxima à base do polegar, há ___ semanas, pior ao segurar objetos ou carregar ___ (bebê). Nega trauma.",
 O:{"PUNHO":"Dor e discreto edema sobre o processo estiloide do rádio, Finkelstein positivo, tabaqueira anatômica ___ (indolor)."},
 A:["HD 1: Tenossinovite de De Quervain ___ (CID M65.4)","DD: fratura de escafoide (se trauma), rizartrose, síndrome de intersecção."],
 P:["Órtese/tala que inclua o polegar por 3–6 semanas.","AINE por 7–10 dias; gelo.","Encaminhar à ortopedia/cirurgia da mão para infiltração se refratário."]},
{id:"tunel", n:"Síndrome do túnel do carpo", c:"Musculoesquelético", dec:null, ori:[],
 S:"Paciente refere formigamento e dormência no polegar, indicador e médio da mão ___ há ___ meses, pior à noite (acorda e sacode a mão). Refere / nega fraqueza para pinça. Fatores: ___ (gestação / hipotireoidismo / DM / trabalho manual).",
 O:{"MÃO":"Phalen ___, Tinel no punho ___, sensibilidade ___ em território do mediano, força de abdução do polegar ___, trofismo da eminência tenar ___."},
 A:["HD 1: Síndrome do túnel do carpo ___ (CID G56.0)","DD: radiculopatia C6/C7, polineuropatia, síndrome do pronador."],
 P:["Tala de punho em posição neutra para dormir por 4–6 semanas.","AINE por curto período se dor; tratar fatores associados (TSH, glicemia).","Encaminhar à ortopedia/neurologia (eletroneuromiografia); atrofia tenar ou fraqueza → avaliação cirúrgica."]},
{id:"bursite", n:"Bursite (olécrano / trocantérica / pré-patelar)", c:"Musculoesquelético", dec:null, ori:[],
 S:"Paciente refere dor e inchaço em ___ (cotovelo / face lateral do quadril / joelho) ___ há ___ dias, relacionado a ___ (apoio repetido / ajoelhar). Nega febre, ferida ou trauma importante.",
 O:{"SEGMENTO":"Tumefação ___ (flutuante) sobre ___, ___ (sem calor/eritema importantes), dor à palpação local, mobilidade articular preservada."},
 A:["HD 1: Bursite ___ (asséptica / séptica?) (CID M71.9)","DD: bursite séptica (calor, eritema, febre, ferida), artrite séptica (dor à mobilização da articulação), gota, celulite."],
 P:["Asséptica: repouso, evitar apoio, gelo, compressão, AINE por 7–10 dias.","Suspeita de séptica: punção/aspiração com Gram e cultura, cefalexina e reavaliação em 48 h; sinais sistêmicos → internação.","Encaminhar à ortopedia se recorrente."]},
{id:"artsep", n:"Artrite séptica (suspeita)", c:"Musculoesquelético", dec:"sepse", ori:[],
 S:"Paciente refere dor intensa, edema e calor no(a) ___ de início há ___ dias, com febre de ___ °C e incapacidade de movimentar a articulação. Refere ___ (DM / prótese / imunossupressão / infiltração recente / gonorreia). Nega trauma.",
 O:{"ARTICULAÇÃO":"___ com derrame, calor, rubor e dor intensa à mobilização passiva mínima.", GERAL:"REG, febril."},
 A:["HD 1: Artrite séptica de ___ (suspeita) (CID M00.9)","DD: gota/pseudogota (podem coexistir), artrite reativa, celulite/bursite, hemartrose, artrite gonocócica."],
 P:["Punção articular antes do antibiótico: citologia (leucócitos > 50.000 sugerem infecção), Gram, cultura, cristais.","Hemoculturas, hemograma, PCR, VHS, creatinina.","Antibiótico EV empírico: oxacilina ou cefazolina (+ ceftriaxona se risco de gonococo; vancomicina se risco de MRSA).","Ortopedia para lavagem/drenagem; internação."]},
{id:"chik", n:"Chikungunya / artralgia febril", c:"Pele / infecção / alergia", dec:"dengue", ori:["c_dengue"],
 S:"Paciente refere febre alta de início súbito há ___ dias, com dor articular intensa e simétrica em ___ (mãos, punhos, tornozelos), edema articular e exantema ___. Nega sinais de alarme de dengue (dor abdominal intensa, vômitos persistentes, sangramentos).",
 O:{"ARTICULAÇÕES":"Edema e dor à palpação de ___, sem sinais de artrite séptica.", PELE:"___ (exantema maculopapular)."},
 A:["HD 1: Chikungunya — fase aguda (CID A92.0)","DD: dengue (excluir antes de AINE), zika, artrite reativa, artrite séptica, febre reumática."],
 P:["Classificar e excluir dengue com sinais de alarme (painel ao lado).","Dipirona ou paracetamol de horário; compressas frias; hidratação oral.","Evitar AINE e AAS nos primeiros dias até excluir dengue.","Notificação compulsória; reavaliação em 48–72 h.","Fase subaguda (dor persistente > 14 dias): prednisona conforme protocolo do MS."]},
{id:"fascite", n:"Fascite plantar", c:"Musculoesquelético", dec:null, ori:[],
 S:"Paciente refere dor na sola do calcanhar ___ há ___ semanas, pior nos primeiros passos ao acordar e após repouso, melhorando com o caminhar. Nega trauma, edema ou dormência.",
 O:{"PÉ":"Dor à palpação da inserção da fáscia plantar na face medial do calcâneo, sem edema, mobilidade preservada."},
 A:["HD 1: Fascite plantar ___ (CID M72.2)","DD: fratura de estresse do calcâneo, síndrome do túnel do tarso, tendinopatia do Aquiles."],
 P:["Alongamento da fáscia plantar e da panturrilha várias vezes ao dia; rolar o pé sobre garrafa gelada.","Calçado com bom amortecimento/palmilha com apoio do arco.","AINE por até 7 dias se dor; perda de peso se indicado.","Encaminhar à ortopedia/fisioterapia se sem melhora em 6–8 semanas."]},
{id:"mialgia", n:"Contratura muscular / mialgia", c:"Musculoesquelético", dec:null, ori:[],
 S:"Paciente refere dor muscular em ___ há ___ dias após ___ (esforço / exercício / má postura), que piora à movimentação. Nega trauma importante, febre, fraqueza, urina escura ou dor torácica.",
 O:{"MUSCULATURA":"Contratura e dor à palpação de ___, sem edema, equimose ou déficit de força; mobilidade limitada pela dor."},
 A:["HD 1: Contratura muscular / mialgia mecânica (CID M79.1)","DD: rabdomiólise (urina escura, esforço extremo), estiramento/ruptura muscular, dor referida (cardíaca, visceral)."],
 P:["Calor local, alongamento suave, repouso relativo.","AINE por 5 dias e relaxante muscular por até 5 dias.","Urina escura ou fraqueza: CPK e função renal.","Retornar se piora, fraqueza ou urina escura."]},
// ---------- ABDOME (cirúrgico) ----------
{id:"obstr", n:"Obstrução intestinal", c:"Gastrointestinal", dec:"abd", ori:[],
 S:"Paciente refere dor abdominal em cólica há ___ horas/dias, distensão progressiva, vômitos ___ (biliosos / fecaloides) e parada de eliminação de gases e fezes há ___. Cirurgias abdominais prévias ___. Nega febre / refere ___.",
 O:{ABDOME:"Distendido, timpânico, RHA ___ (aumentados com timbre metálico / diminuídos), doloroso difusamente, ___ (sem sinais de peritonite), cicatriz de ___, orifícios herniários ___ (livres).", "TOQUE RETAL":"Ampola ___ (vazia / com fezes)."},
 A:["HD 1: Obstrução intestinal ___ (delgado / cólon) — provável ___ (bridas / hérnia / neoplasia / volvo) (CID K56.6)","DD: íleo paralítico (hipocalemia, medicamentos), pseudo-obstrução, hérnia encarcerada, isquemia mesentérica."],
 P:["Jejum, sonda nasogástrica aberta, acesso venoso, hidratação com cristaloide e correção de eletrólitos (K).","Analgesia; antiemético.","Hemograma, eletrólitos, ureia, creatinina, lactato, gasometria.","RX de abdome (pé e deitado) e TC de abdome com contraste.","Avaliação da cirurgia geral imediata (urgente se febre, peritonite, lactato elevado ou hérnia irredutível); internação."]},
{id:"perfur", n:"Abdome agudo perfurativo (úlcera)", c:"Gastrointestinal", dec:"abd", ori:[],
 S:"Paciente refere dor abdominal súbita e intensa em epigástrio há ___ horas, que se generalizou, piora com movimento. Refere ___ (uso de AINE / úlcera prévia / tabagismo / etilismo).",
 O:{ABDOME:"Abdome em tábua, defesa difusa, descompressão brusca positiva, RHA diminuídos, perda da macicez hepática à percussão.", GERAL:"REG, imóvel no leito, ___ (taquicárdico)."},
 A:["HD 1: Abdome agudo perfurativo — úlcera péptica perfurada (suspeita) (CID K27.5)","DD: pancreatite, apendicite perfurada, diverticulite perfurada, isquemia mesentérica, IAM inferior."],
 P:["Jejum, SNG, 2 acessos, hidratação, analgesia.","Omeprazol 80 mg EV; antibiótico (ceftriaxona + metronidazol).","RX de tórax em pé (pneumoperitônio) e TC de abdome.","Hemograma, eletrólitos, lipase, lactato, coagulograma, tipagem; ECG.","Cirurgia geral imediata."]},
{id:"hernia", n:"Hérnia inguinal encarcerada", c:"Gastrointestinal", dec:"abd", ori:[],
 S:"Paciente com hérnia inguinal ___ conhecida refere que a hérnia não volta mais há ___ horas, com dor local ___ e ___ (náuseas / vômitos / parada de gases). Nega febre.",
 O:{"REGIÃO INGUINAL":"Abaulamento inguinal ___ tenso, doloroso, irredutível, ___ (sem / com) eritema e calor locais.", ABDOME:"___ (sem distensão / distendido), RHA ___."},
 A:["HD 1: Hérnia inguinal ___ encarcerada ___ (com / sem) sinais de estrangulamento (CID K40.3)","DD: hérnia femoral (mais risco de estrangulamento), linfadenopatia inguinal, torção testicular, hidrocele."],
 P:["Analgesia, decúbito com Trendelenburg; tentativa única e delicada de redução se < 6 h e sem sinais de sofrimento.","Contraindicar redução se eritema, dor intensa, febre, peritonite ou obstrução (estrangulamento).","Hemograma, lactato, eletrólitos; jejum.","Cirurgia geral urgente; mesmo se reduzida, encaminhar para herniorrafia precoce."]},
{id:"isquemia", n:"Isquemia mesentérica aguda (suspeita)", c:"Gastrointestinal", dec:"abd", ori:[],
 S:"Paciente de ___ anos com ___ (FA / vasculopatia / IC) refere dor abdominal súbita e muito intensa há ___ horas, desproporcional ao exame, com ___ (vômitos / diarreia com sangue).",
 O:{ABDOME:"Pouco doloroso à palpação apesar da dor referida intensa, sem peritonite inicial, RHA ___.", ACV:"Ritmo ___ (irregular), FC ___."},
 A:["HD 1: Isquemia mesentérica aguda (suspeita) (CID K55.0)","DD: pancreatite, perfuração, obstrução, dissecção/aneurisma de aorta, IAM."],
 P:["AngioTC de abdome (fase arterial) urgente.","Lactato, gasometria, hemograma, eletrólitos, função renal, coagulograma, ECG.","Jejum, hidratação, analgesia com opioide, antibiótico de amplo espectro; anticoagulação conforme cirurgia.","Cirurgia geral/vascular imediata; regulação para UTI."]},
{id:"disent", n:"Diarreia com sangue (disenteria)", c:"Gastrointestinal", dec:null, ori:["c_gastro"],
 S:"Paciente refere evacuações líquidas com sangue e muco, ___ vezes ao dia, há ___ dias, com febre de ___ °C, cólicas e tenesmo. Nega uso recente de antibiótico / refere ___. Viagem ou alimento suspeito ___.",
 O:{GERAL:"___ (BEG), ___ (hidratado / desidratado +/4+), febril.", ABDOME:"Plano, RHA aumentados, doloroso difusamente, sem peritonite."},
 A:["HD 1: Disenteria / gastroenterite invasiva (CID A09)","DD: shigelose, Campylobacter, E. coli enterohemorrágica (síndrome hemolítico-urêmica), colite por C. difficile (ATB recente), doença inflamatória intestinal, colite isquêmica (idoso)."],
 P:["Hidratação oral (SRO) ou EV se desidratado.","Azitromicina 500 mg VO 1x/dia por 3 dias (ou ciprofloxacino 500 mg 12/12 h por 3 dias) se febre/toxemia.","Não usar antidiarreico (loperamida).","Hemograma, eletrólitos, função renal se desidratação ou suspeita de SHU; coprocultura se grave/persistente.","Retornar se piora, sangramento importante, diminuição da urina ou palidez."]},
{id:"hepat", n:"Hepatite aguda / icterícia", c:"Gastrointestinal", dec:"abd", ori:[],
 S:"Paciente refere olhos amarelados, urina escura e fezes claras há ___ dias, precedidos de mal-estar, náuseas e dor leve em hipocôndrio direito. Refere ___ (uso de álcool / paracetamol / ervas / contato com hepatite / relação desprotegida). Nega febre alta, confusão ou sangramentos.",
 O:{GERAL:"BEG, LOTE, ictérico ___/4+, afebril.", ABDOME:"Plano, flácido, fígado palpável a ___ cm do RCD, discretamente doloroso, Murphy negativo, sem ascite."},
 A:["HD 1: Hepatite aguda — etiologia a esclarecer (viral / medicamentosa / alcoólica) (CID B19.9)","DD: coledocolitíase/colangite (dor, febre), hemólise, hepatite fulminante (confusão, INR alargado)."],
 P:["TGO/TGP, bilirrubinas, FA/GGT, INR/TAP, albumina, hemograma, glicemia, creatinina; sorologias para hepatites A, B, C.","USG de abdome superior (excluir obstrução biliar).","Suspender álcool e medicamentos hepatotóxicos (inclusive paracetamol em excesso).","Internar se INR alargado, confusão (encefalopatia), vômitos incoercíveis ou hipoglicemia.","Notificação de hepatite viral confirmada; seguimento na UBS."]},
// ---------- GINECOLOGIA / UROLOGIA ----------
{id:"dismen", n:"Dismenorreia (cólica menstrual)", c:"Ginecologia / urologia", dec:"abd", ori:[],
 S:"Paciente refere cólica em baixo ventre iniciada com a menstruação (DUM ___), de intensidade ___/10, semelhante às cólicas habituais, com náuseas. Nega atraso menstrual, febre, corrimento, dispareunia ou sangramento excessivo.",
 O:{ABDOME:"Plano, flácido, dor leve à palpação em hipogástrio, sem defesa ou massas."},
 A:["HD 1: Dismenorreia primária (CID N94.6)","DD: gravidez ectópica (β-hCG), endometriose, DIP, cisto ovariano roto/torção, ITU."],
 P:["β-hCG se dúvida sobre gestação.","Escopolamina 20 mg + dipirona 1 g EV/IM ou cetoprofeno 100 mg IM.","Alta: AINE (ibuprofeno 400–600 mg 8/8 h ou naproxeno) iniciando no 1º dia da menstruação por 2–3 dias.","Encaminhar à ginecologia se refratária (anticoncepcional, investigar endometriose)."]},
{id:"dip", n:"Doença inflamatória pélvica", c:"Ginecologia / urologia", dec:"abd", ori:["c_vagin"],
 S:"Paciente refere dor em baixo ventre há ___ dias, com corrimento ___, dispareunia e febre ___. DUM ___. Vida sexual ativa, ___ (parceiro novo / sem preservativo / DIU). Nega atraso menstrual.",
 O:{ABDOME:"Dor à palpação em hipogástrio e fossas ilíacas, ___ (sem peritonite).", "GENITÁLIA":"Especular: colo com secreção mucopurulenta; toque: dor à mobilização do colo e à palpação anexial ___."},
 A:["HD 1: Doença inflamatória pélvica (CID N73.9)","DD: gravidez ectópica, apendicite, abscesso tubo-ovariano, torção/cisto ovariano roto, ITU, endometriose."],
 P:["β-hCG, EAS, hemograma, PCR; USG transvaginal se massa ou gravidade.","Ceftriaxona 500 mg IM dose única + doxiciclina 100 mg VO 12/12 h por 14 dias + metronidazol 500 mg VO 12/12 h por 14 dias.","Testagem para HIV, sífilis, hepatites; tratar e testar parcerias.","Internar se gestante, abscesso tubo-ovariano, toxemia, intolerância VO ou falha em 72 h.","Reavaliar em 72 h; retirar DIU apenas se sem melhora."]},
{id:"ectop", n:"Gravidez ectópica (suspeita)", c:"Ginecologia / urologia", dec:"abd", ori:[],
 S:"Paciente refere atraso menstrual (DUM ___), dor em fossa ilíaca ___ há ___ horas e sangramento vaginal ___. Refere ___ (tontura / síncope / dor no ombro). Fatores: ___ (DIP prévia, ectópica prévia, DIU, laqueadura, fertilização).",
 O:{ABDOME:"Dor à palpação em FI ___, ___ (descompressão brusca positiva).", "GENITÁLIA":"Especular: sangramento ___ pelo OE, colo fechado; toque: dor à mobilização do colo e anexial ___."},
 A:["HD 1: Gravidez ectópica (suspeita) ___ (íntegra / rota) (CID O00.9)","DD: abortamento, cisto de corpo lúteo roto, DIP, apendicite, torção ovariana."],
 P:["β-hCG quantitativo, hemograma, tipagem ABO/Rh, coagulograma.","USG transvaginal: ausência de gestação intrauterina com β-hCG acima da zona discriminatória = ectópica até prova em contrário.","Instabilidade (hipotensão, taquicardia, peritonite): 2 acessos, volume, reserva de sangue e cirurgia imediata.","Encaminhar à maternidade/ginecologia de referência; Rh negativo: imunoglobulina anti-D."]},
{id:"torcaot", n:"Escroto agudo / torção testicular", c:"Ginecologia / urologia", dec:null, ori:[],
 S:"Paciente refere dor testicular ___ de início súbito há ___ horas, intensa, com náuseas e vômitos. Refere / nega episódios prévios semelhantes. Nega febre, disúria ou trauma.",
 O:{"GENITÁLIA":"Testículo ___ elevado, horizontalizado, edemaciado e muito doloroso, reflexo cremastérico ausente, sinal de Prehn negativo (dor não alivia com elevação)."},
 A:["HD 1: Escroto agudo — torção testicular ___ (suspeita) (CID N44)","DD: torção de apêndice testicular, orquiepididimite, hérnia encarcerada, trauma, tumor."],
 P:["Emergência: urologia imediata — janela de salvamento de ~6 h; não atrasar por exames.","USG com Doppler apenas se não atrasar a cirurgia.","Analgesia; jejum.","Distorção manual (\"abrir o livro\") pode ser tentada enquanto aguarda, sem substituir a cirurgia."]},
{id:"torcaoo", n:"Torção ovariana / cisto ovariano (suspeita)", c:"Ginecologia / urologia", dec:"abd", ori:[],
 S:"Paciente refere dor súbita e intensa em fossa ilíaca ___ há ___ horas, com náuseas e vômitos, ___ (após esforço / relação sexual). DUM ___. Refere / nega cisto ovariano conhecido.",
 O:{ABDOME:"Dor à palpação em FI ___, ___ (massa palpável / sem massa), ___ (sem peritonite)."},
 A:["HD 1: Torção anexial / cisto ovariano roto ___ (suspeita) (CID N83.5)","DD: gravidez ectópica, apendicite, cólica renal, DIP."],
 P:["β-hCG, hemograma, EAS.","USG transvaginal/pélvico com Doppler urgente.","Analgesia, jejum, acesso venoso.","Ginecologia de urgência (laparoscopia para destorção)."]},
{id:"orquiep", n:"Orquiepididimite", c:"Ginecologia / urologia", dec:null, ori:[],
 S:"Paciente refere dor e inchaço testicular ___ de início gradual há ___ dias, com ___ (febre / disúria / secreção uretral). Nega início súbito ou trauma.",
 O:{"GENITÁLIA":"Epidídimo/testículo ___ aumentado e doloroso, eritema escrotal, reflexo cremastérico presente, Prehn positivo (alivia com elevação)."},
 A:["HD 1: Orquiepididimite ___ (CID N45.9)","DD: torção testicular (excluir se dúvida — urologia), hérnia, tumor."],
 P:["EAS e urocultura; pesquisa de clamídia/gonococo se < 35 anos ou risco de IST.","Risco de IST: ceftriaxona 500 mg IM dose única + doxiciclina 100 mg 12/12 h por 10 dias.","Sem risco de IST (idoso, ITU): levofloxacino 500 mg/dia por 10 dias.","Suspensório escrotal, gelo, AINE; retornar se piora ou febre alta."]},
// ---------- ACIDENTES / PEÇONHENTOS / OUTROS ----------
{id:"aranha", n:"Acidente por aranha (Loxosceles — aranha-marrom)", c:"Acidentes / animais peçonhentos", dec:null, ori:[],
 S:"Paciente refere picada em ___ há ___ horas, ao ___ (vestir roupa / deitar), inicialmente pouco dolorosa, evoluindo com dor em queimação, ___ (bolha / mancha arroxeada). Refere ___ (febre, mal-estar, urina escura).",
 O:{PELE:"Lesão em ___ com ___ (placa marmórea / área isquêmica central com halo eritematoso / bolha), medindo ___ cm.", GERAL:"___ (ictérico / urina escura — hemólise)."},
 A:["HD 1: Acidente loxoscélico — forma ___ (cutânea leve / moderada / grave / cutâneo-hemolítica) (CID T63.3)","DD: celulite, picada de inseto, pioderma gangrenoso, herpes-zóster."],
 P:["Notificação (SINAN) e contato com o CIATox (0800 722 6001).","Hemograma, bilirrubinas, DHL, ureia, creatinina, EAS (hemólise e lesão renal).","Forma moderada: soro antiloxoscélico/antiaracnídico 5 ampolas EV + prednisona 40 mg/dia por 5 dias; grave/cutâneo-hemolítica: 10 ampolas (conforme Guia MS de animais peçonhentos).","Compressas frias, analgesia, cuidados locais; antibiótico se infecção secundária.","Reavaliar em 24–48 h (a lesão evolui nos primeiros dias)."]},
{id:"escorp", n:"Acidente escorpiônico", c:"Acidentes / animais peçonhentos", dec:null, ori:[],
 S:"Paciente refere picada de escorpião em ___ há ___ minutos, com dor local intensa e irradiada, ___ (parestesia). Nega / refere vômitos, sudorese, agitação, sialorreia.",
 O:{PELE:"Ponto de picada em ___, discreto edema/eritema, dor à palpação.", GERAL:"___ (sem sinais sistêmicos / vômitos, sudorese, taquicardia)."},
 A:["HD 1: Acidente escorpiônico — ___ (leve / moderado / grave) (CID T63.2)","DD: picada de outros artrópodes; manifestações sistêmicas são mais graves em crianças < 7 anos."],
 P:["Lidocaína 2% sem vasoconstritor infiltrada no local (repetir se necessário) + dipirona; compressa morna.","Leve: observação por 4–6 h (crianças por mais tempo).","Moderado (vômitos, sudorese, agitação): soro antiescorpiônico 2–3 ampolas EV; grave: 4–6 ampolas e UTI (Guia MS).","ECG e monitorização em moderados/graves; notificação."]},
{id:"ofidico", n:"Acidente ofídico (cobra)", c:"Acidentes / animais peçonhentos", dec:null, ori:[],
 S:"Paciente refere picada de cobra em ___ há ___ horas, ___ (identificada como ___ / não identificada), com dor, edema local e ___ (sangramento gengival / visão turva / ptose). Refere ___ (torniquete / incisão no local).",
 O:{PELE:"Duas marcas de presas em ___, edema até ___, equimose ___, ___ (bolhas / sangramento no local).", NEURO:"___ (sem / com) ptose, diplopia ou fácies miastênica."},
 A:["HD 1: Acidente ofídico ___ (botrópico / crotálico / laquético / elapídico) — ___ (leve / moderado / grave) (CID T63.0)","DD: picada por serpente não peçonhenta, celulite."],
 P:["Remover garrote; não cortar, sugar ou aplicar substâncias; membro elevado e em repouso; hidratação.","Tempo de coagulação (TC), hemograma, ureia, creatinina, CK, EAS.","Soroterapia específica o mais cedo possível em hospital de referência (botrópico: leve 2–4, moderado 4–8, grave 12 ampolas — Guia MS).","Profilaxia antitetânica; analgesia; notificação; contato com o CIATox.","Transferir para unidade de referência com soro."]},
{id:"inseto", n:"Picada de inseto / reação local", c:"Acidentes / animais peçonhentos", dec:null, ori:["c_urtic"],
 S:"Paciente refere picada de ___ (abelha / vespa / mosquito / formiga) em ___ há ___ horas, com dor, vermelhidão, inchaço e coceira local. Nega falta de ar, inchaço de lábios, tontura ou urticária generalizada.",
 O:{PELE:"Pápula/placa eritemato-edematosa em ___, ___ cm, ___ (ferrão retido), sem sinais de infecção."},
 A:["HD 1: Reação local a picada de inseto (CID T63.4)","DD: reação local extensa, anafilaxia (excluída), celulite (após 48 h, com calor e dor crescente)."],
 P:["Remover ferrão raspando (sem pinçar o saco de veneno).","Compressa fria, anti-histamínico oral; corticoide tópico se reação local extensa (prednisona VO se muito extensa).","Orientar sinais de anafilaxia e retorno imediato; alérgico conhecido → adrenalina autoinjetável e imunologia."]},
{id:"ceocular", n:"Corpo estranho ocular", c:"Pele / infecção / alergia", dec:null, ori:["c_conj"],
 S:"Paciente refere sensação de corpo estranho no olho ___ há ___ horas após ___ (esmerilhar / vento / limalha), com lacrimejamento e vermelhidão. Nega trauma penetrante, baixa visual importante ou uso de lente de contato.",
 O:{"OLHOS":"Acuidade visual ___. Hiperemia conjuntival ___, corpo estranho ___ (visível em córnea às ___ h / em pálpebra superior após eversão). Fluoresceína: ___ (abrasão de ___ mm). Pupila redonda e fotorreagente."},
 A:["HD 1: Corpo estranho de córnea/conjuntiva ___ (CID T15.9)","DD: abrasão corneana, trauma ocular penetrante (pupila irregular, Seidel positivo), ceratite, anel de ferrugem."],
 P:["Anestésico tópico (proximetacaína) apenas para o exame; eversão da pálpebra superior.","Remoção com cotonete úmido ou agulha 25G tangencial; irrigação com SF.","Tobramicina colírio 1 gota de 6/6 h por 5–7 dias; não prescrever colírio anestésico para casa.","Encaminhar à oftalmologia se corpo estranho central, anel de ferrugem, suspeita de perfuração ou sem melhora em 24–48 h."]},
{id:"escab", n:"Escabiose", c:"Pele / infecção / alergia", dec:null, ori:[],
 S:"Paciente refere coceira intensa há ___ semanas, pior à noite, com lesões em ___ (entre os dedos, punhos, axilas, cintura, genitais). Contactantes com coceira ___.",
 O:{PELE:"Pápulas escoriadas e túneis em ___ (espaços interdigitais, punhos, cintura, genitália), ___ (sem infecção secundária)."},
 A:["HD 1: Escabiose (CID B86)","DD: dermatite atópica/de contato, picadas de inseto, prurido urêmico/colestático, pediculose."],
 P:["Permetrina 5% loção: aplicar do pescoço aos pés à noite, retirar após 8–12 h; repetir em 7 dias.","Alternativa: ivermectina 200 mcg/kg VO dose única, repetir em 7–14 dias (não em gestantes/< 15 kg).","Tratar todos os contactantes ao mesmo tempo; lavar roupas de cama e uso com água quente.","Anti-histamínico para o prurido (pode persistir 2–4 semanas após o tratamento)."]}
);
// pediatria: pronação dolorosa
SP_MODELOS.push({id:"ppronac", ped:1, n:"Pronação dolorosa (cotovelo puxado)", c:"Pediatria — outros", dec:null, ori:[],
 S:"Mãe refere que a criança de ___ anos passou a não usar o braço ___ após ser puxada/levantada pela mão há ___ horas. Chorou no momento. Nega queda, deformidade ou inchaço.",
 O:{"MEMBRO SUPERIOR":"Braço ___ mantido em pronação e leve flexão junto ao corpo, sem edema, deformidade ou equimose, dor à supinação; perfusão e sensibilidade preservadas."},
 A:["HD 1: Subluxação da cabeça do rádio (pronação dolorosa) ___ (CID S53.0)","DD: fratura supracondiliana ou de antebraço (se queda/edema), maus-tratos (história incompatível)."],
 P:["Sem queda e sem edema: dispensa RX.","Redução por hiperpronação (ou supinação-flexão) do antebraço, sentindo o estalido na cabeça do rádio.","Reavaliar em 10–15 min: a criança volta a usar o braço.","Se não usar após 2 tentativas ou houver edema: RX e imobilização/ortopedia.","Orientar os pais a não levantar a criança pelas mãos/braços."]});
// receitas sugeridas dos novos modelos
Object.assign(SP_RX, {
 luxombro:[RXI.dip,RXT.tipoia], fclav:[RXI.dip,RXI.ibu,RXT.tipoia], fumero:[RXI.dip,RXT.tram,RXT.tipoia], fcotov:[RXI.dip,RXI.ibu,RXT.tipoia],
 fradio:[RXI.dip,RXT.tram], escaf:[RXI.dip,RXI.ibu], epunho:[RXI.ibu,RXI.dip,RXT.gelo], fmetac:[RXI.dip,RXI.ibu],
 dedo:[RXI.ibu,RXI.dip], femao:[RXI.dip], subung:[RXI.dip,RXI.ibu],
 ejoelho:[RXI.ibu,RXI.dip,RXT.gelo], ftorn:[RXI.dip,RXT.tram], fpe:[RXI.ibu,RXI.dip], contusao:[RXI.ibu,RXI.dip,RXT.gelo],
 fcostela:[RXI.dip,RXI.ibu,RXT.tram], epistaxe:[["Vaselina sólida","Uso nasal","Aplicar pequena quantidade na narina 2 vezes ao dia por 7 dias.","1 pote"],RXI.sfn], fnasal:[RXI.dip,RXT.gelo],
 bell:[["Prednisona 20 mg comprimido","Uso oral","Tomar 3 comprimidos (60 mg) pela manhã por 5 dias; depois reduzir 1 comprimido a cada ___ dias conforme orientação.","20 comprimidos"],["Lágrima artificial (carmelose 0,5%) colírio","Uso oftálmico","Pingar 1 gota no olho ___ de 2/2 horas enquanto acordado.","1 frasco"],["Pomada oftálmica lubrificante","Uso oftálmico","Aplicar no olho ___ ao deitar e ocluir com fita/tampão.","1 bisnaga"]],
 ciatic:[["Ibuprofeno 600 mg comprimido","Uso oral","Tomar 1 comprimido de 8/8 horas, após as refeições, por 7 dias.","21 comprimidos"],RXI.ciclo,RXI.dip,RXT.tram],
 manguito:[RXT.naprox,RXI.dip], epicond:[["Diclofenaco dietilamônio gel","Uso tópico","Aplicar no cotovelo 3 vezes ao dia por 10 dias.","1 bisnaga"],RXI.dip],
 dequerv:[RXT.naprox], tunel:[RXT.naprox], bursite:[RXT.naprox,RXT.gelo], chik:[RXI.dip,["Paracetamol 750 mg comprimido","Uso oral","Tomar 1 comprimido de 6/6 horas (alternar com dipirona se dor intensa).","20 comprimidos"]],
 fascite:[RXT.naprox], mialgia:[RXI.ibu,RXI.ciclo],
 disent:[RXI.sro,["Azitromicina 500 mg comprimido","Uso oral","Tomar 1 comprimido ao dia por 3 dias.","3 comprimidos","a"],RXI.dip],
 dismen:[["Ibuprofeno 600 mg comprimido","Uso oral","Tomar 1 comprimido de 8/8 horas, após as refeições, nos 2–3 primeiros dias da menstruação.","9 comprimidos"],RXI.buscop],
 dip:[["Doxiciclina 100 mg comprimido","Uso oral","Tomar 1 comprimido de 12/12 horas por 14 dias, com água e sem deitar logo após.","28 comprimidos","a"],["Metronidazol 500 mg comprimido","Uso oral","Tomar 1 comprimido de 12/12 horas por 14 dias (não ingerir álcool).","28 comprimidos","a"],RXI.dip],
 orquiep:[["Doxiciclina 100 mg comprimido","Uso oral","Tomar 1 comprimido de 12/12 horas por 10 dias.","20 comprimidos","a"],RXT.naprox],
 aranha:[["Prednisona 20 mg comprimido","Uso oral","Tomar 2 comprimidos (40 mg) pela manhã por 5 dias.","10 comprimidos"],RXI.dip],
 inseto:[["Loratadina 10 mg comprimido","Uso oral","Tomar 1 comprimido ao dia por 5 dias.","5 comprimidos"],["Dexametasona 0,1% creme","Uso tópico","Aplicar no local 2 vezes ao dia por 5 dias.","1 bisnaga"]],
 ceocular:[["Tobramicina 0,3% colírio","Uso oftálmico","Pingar 1 gota no olho ___ de 6/6 horas por 5 dias.","1 frasco","a"]],
 escab:[["Permetrina 5% loção","Uso tópico","Aplicar do pescoço aos pés à noite e retirar no banho após 8–12 horas; repetir após 7 dias. Tratar todos da casa.","1 frasco"],["Dexclorfeniramina 2 mg comprimido","Uso oral","Tomar 1 comprimido de 8/8 horas se coceira.","15 comprimidos"]]
});
// roteiros dos novos modelos
Object.assign(SP_ROT_ID, {luxombro:"membro",fclav:"membro",fumero:"membro",fcotov:"membro",fradio:"membro",escaf:"membro",epunho:"membro",fmetac:"membro",dedo:"membro",femao:"membro",subung:"membro",
 ffemur:"membro",ejoelho:"membro",ftorn:"membro",fpe:"membro",contusao:"membro",fcostela:"torax",traumabd:"abd",obstr:"abd",perfur:"abd",hernia:"abd",isquemia:"abd",hepat:"abd",dismen:"abd",dip:"abd",ectop:"abd",torcaoo:"abd",
 torcaot:"uro",orquiep:"uro",ciatic:"lomb",cauda:"lomb",mening:"febre",artsep:"febre",chik:"febre",disent:"febre"});

// CIDs dos novos modelos na busca de documentos
[["S43.0","Luxação da articulação do ombro"],["S42.0","Fratura da clavícula"],["S42.2","Fratura da extremidade superior do úmero"],["S52.1","Fratura da extremidade superior do rádio"],["S52.5","Fratura da extremidade distal do rádio"],["S62.0","Fratura do osso navicular (escafoide) da mão"],["S63.5","Entorse e distensão do punho"],["S62.3","Fratura de outros ossos do metacarpo"],["S63.1","Luxação de dedo"],["S61.9","Ferimento do punho e da mão, parte não especificada"],["S60.1","Contusão de dedo(s) com lesão da unha"],["S72.0","Fratura do colo do fêmur"],["S83.6","Entorse e distensão de outras partes e das não especificadas do joelho"],["S82.6","Fratura do maléolo lateral"],["S92.5","Fratura de outro artelho"],["T14.0","Traumatismo superficial de região não especificada do corpo"],["S22.3","Fratura de costela"],["S36.9","Traumatismo de órgão intra-abdominal não especificado"],["R04.0","Epistaxe"],["S02.2","Fratura dos ossos nasais"],["G41.9","Estado de mal epiléptico não especificado"],["G51.0","Paralisia de Bell"],["M54.4","Lumbago com ciática"],["G83.4","Síndrome da cauda equina"],["F05.9","Delirium não especificado"],["G03.9","Meningite não especificada"],["E16.2","Hipoglicemia não especificada"],["E11.9","Diabetes mellitus não-insulino-dependente sem complicações"],["E14.1","Diabetes mellitus não especificado com cetoacidose"],["M75.1","Síndrome do manguito rotador"],["M77.1","Epicondilite lateral"],["M65.4","Tenossinovite estiloide radial (de Quervain)"],["G56.0","Síndrome do túnel do carpo"],["M71.9","Bursopatia não especificada"],["M00.9","Artrite piogênica não especificada"],["A92.0","Febre de Chikungunya"],["M72.2","Fibromatose da fáscia plantar (fascite plantar)"],["M79.1","Mialgia"],["K56.6","Outras formas de obstrução intestinal e as não especificadas"],["K27.5","Úlcera péptica crônica ou não especificada com perfuração"],["K40.3","Hérnia inguinal unilateral ou não especificada, com obstrução, sem gangrena"],["K55.0","Transtornos vasculares agudos do intestino"],["B19.9","Hepatite viral não especificada"],["N94.6","Dismenorreia não especificada"],["N73.9","Doença inflamatória pélvica feminina não especificada"],["O00.9","Gravidez ectópica não especificada"],["N44","Torção do testículo"],["N83.5","Torção do ovário, do pedículo ovariano e da trompa"],["N45.9","Orquite, epididimite e epidídimo-orquite sem menção de abscesso"],["T63.3","Efeito tóxico de veneno de aranha"],["T63.2","Efeito tóxico de veneno de escorpião"],["T63.0","Efeito tóxico de veneno de serpente"],["T63.4","Efeito tóxico de veneno de outros artrópodes"],["T15.9","Corpo estranho em parte não especificada da parte externa do olho"],["B86","Escabiose"],["S53.0","Luxação da cabeça do rádio"]].forEach(x=>{ if(typeof CIDS!=="undefined" && !CIDS.some(c=>c[0]===x[0])) CIDS.push(x); });

// ===== ANAMNESE POR CLIQUES =====
// itens: O(chave, rótulo, opções[[botão, texto]], grupo) · M(múltipla) · Y(chave, pergunta, texto se sim, texto se não, grupo)
// grupos: "c" = característica (entra na frase principal) · "a" = associado (ASSOCIADA A …) · "h" = história (REFERE …) · Não em "a"/"h" vai para NEGA
const AO=(k,q,o,g="c")=>({k,q,t:"o",o,g}), AM=(k,q,o,pre,g="c")=>({k,q,t:"m",o,pre,g}), AY=(k,q,p,n,g="a",nc)=>({k,q,t:"y",p,n:n||p,g,nc});
const EXF=(k,q,p,n)=>Object.assign(AY(k,q,p,n,"x"),{nt:1}), FEM=it=>Object.assign(it,{sx:"F"});
const DUR_H=[["< 1 h","HÁ MENOS DE 1 HORA"],["2 h","HÁ 2 HORAS"],["6 h","HÁ 6 HORAS"],["12 h","HÁ 12 HORAS"],["24 h","HÁ 1 DIA"],["dias","HÁ ___ DIAS"]];
const DUR_D=[["horas","HÁ ___ HORAS"],["1 d","HÁ 1 DIA"],["2 d","HÁ 2 DIAS"],["3 d","HÁ 3 DIAS"],["5 d","HÁ 5 DIAS"],["7 d","HÁ 7 DIAS"],["> 14 d","HÁ MAIS DE 14 DIAS"]];
const INT=[["leve","DE LEVE INTENSIDADE"],["moderada","DE MODERADA INTENSIDADE"],["forte","DE FORTE INTENSIDADE"]];
const LADO=[["D","À DIREITA"],["E","À ESQUERDA"],["bilateral","BILATERAL"]];
const sy=(v,k)=>v[k]==="s"?"s":v[k]==="n"?"n":undefined;
const anyS=(v,...k)=>k.some(x=>v[x]==="s")?"s":k.every(x=>v[x]==="n")?"n":undefined;
const SP_ANAM = {
 torax:{q:"DOR TORÁCICA", f:1, it:[AO("dur","Há quanto tempo",DUR_H),AO("loc","Local",[["retroesternal","RETROESTERNAL"],["precordial","PRECORDIAL"],["hemitórax D","EM HEMITÓRAX DIREITO"],["hemitórax E","EM HEMITÓRAX ESQUERDO"],["difusa","DIFUSA"]]),
   AO("car","Tipo",[["aperto","EM APERTO"],["peso","EM PESO"],["queimação","EM QUEIMAÇÃO"],["pontada","EM PONTADA"],["lancinante","LANCINANTE, DE INÍCIO SÚBITO E INTENSIDADE MÁXIMA DESDE O INÍCIO"]]),AO("int","Intensidade",INT),
   AM("irr","Irradiação",[["braço E","MEMBRO SUPERIOR ESQUERDO"],["braço D","MEMBRO SUPERIOR DIREITO"],["mandíbula","MANDÍBULA"],["pescoço","PESCOÇO"],["dorso","DORSO"],["não irradia","—"]],"COM IRRADIAÇÃO PARA "),
   AO("fat","Desencadeante",[["esforço","DESENCADEADA AO ESFORÇO, COM MELHORA AO REPOUSO"],["repouso","INICIADA EM REPOUSO"],["respirar","QUE PIORA À INSPIRAÇÃO PROFUNDA E À TOSSE"],["movimento","QUE PIORA À MOVIMENTAÇÃO DO TRONCO E À PALPAÇÃO"]]),
   AY("sud","Sudorese?","SUDORESE"),AY("nau","Náuseas/vômitos?","NÁUSEAS"),AY("disp","Dispneia?","DISPNEIA"),AY("sinc","Síncope?","SÍNCOPE"),AY("palp","Palpitações?","PALPITAÇÕES"),AY("feb","Febre/tosse?","FEBRE OU TOSSE"),
   AY("incl","Melhora ao inclinar o tronco para frente?","QUE MELHORA AO INCLINAR O TRONCO PARA FRENTE",null,"c"),AY("hemo","Hemoptise?","HEMOPTISE"),AY("tvp","Perna inchada/dolorosa de um lado só?","EDEMA E DOR UNILATERAL EM MMII","EDEMA ASSIMÉTRICO DE MMII"),
   AY("tep","Imobilização, cirurgia/trauma recente ou TVP/TEP prévio?","FATORES DE RISCO PARA TEP (___)","IMOBILIZAÇÃO, CIRURGIA/TRAUMA RECENTE OU TVP/TEP PRÉVIO","h"),FEM(AY("est","Anticoncepcional/estrogênio?","USO DE ESTROGÊNIO (___)","USO DE ANTICONCEPCIONAL/ESTROGÊNIO","h")),
   AY("aor","Marfan, aneurisma/doença de aorta ou valvopatia aórtica?","___ (DOENÇA DE AORTA / VALVOPATIA AÓRTICA)","DOENÇA DE AORTA OU VALVOPATIA AÓRTICA","h"),
   AY("fr","HAS, DM, tabagismo, dislipidemia ou DAC prévia?","FATORES DE RISCO CARDIOVASCULAR (___)","FATORES DE RISCO CARDIOVASCULAR","h"),
   AY("prev","Episódios semelhantes antes?","EPISÓDIOS SEMELHANTES PRÉVIOS","EPISÓDIOS SEMELHANTES PRÉVIOS","h"),AY("coc","Cocaína/estimulantes?","USO DE COCAÍNA/ESTIMULANTES","USO DE DROGAS","h"),
   EXF("pul","Pulso/PA diferente entre os braços ou déficit neurológico focal?","ASSIMETRIA DE PULSOS/PA ENTRE MMSS OU DÉFICIT NEUROLÓGICO FOCAL","PULSOS SIMÉTRICOS, SEM DÉFICIT FOCAL"),
   EXF("repro","Dor reproduzida à palpação?","DOR REPRODUZIDA À PALPAÇÃO DO GRADIL COSTAL","DOR NÃO REPRODUTÍVEL À PALPAÇÃO"),EXF("atr","Atrito pericárdico?","ATRITO PERICÁRDICO","SEM ATRITO PERICÁRDICO"),
   EXF("mv","MV abolido/hipertimpanismo de um lado?","MV ABOLIDO E HIPERTIMPANISMO EM HEMITÓRAX ___","MV PRESENTE E SIMÉTRICO"),EXF("crep","Crepitações focais?","CREPITAÇÕES EM ___","SEM CREPITAÇÕES")],
  sync:v=>({tipica:["aperto","peso","queimação"].includes(v.car)?"s":v.car?"n":undefined, subita:v.car==="lancinante"?"s":v.car?"n":undefined, irrad:(v.irr||[]).some(x=>["braço E","braço D","mandíbula","pescoço"].includes(x))?"s":(v.irr||[]).length?"n":undefined,
   esforco:v.fat==="esforço"?"s":v.fat?"n":undefined, pleur:v.fat==="respirar"?"s":undefined, palp:v.fat==="movimento"?"s":undefined, assoc:anyS(v,"sud","nau","disp","sinc"), tep:anyS(v,"tep","tvp","hemo"), cocaina:sy(v,"coc"), fr:sy(v,"fr")})},
 abd:{q:"DOR ABDOMINAL", f:1, it:[AO("dur","Há quanto tempo",DUR_D),AO("loc","Local",[["epigástrio","EM EPIGÁSTRIO"],["HCD","EM HIPOCÔNDRIO DIREITO"],["periumbilical","PERIUMBILICAL"],["FID","EM FOSSA ILÍACA DIREITA"],["FIE","EM FOSSA ILÍACA ESQUERDA"],["hipogástrio","EM HIPOGÁSTRIO"],["flanco/lombar","EM FLANCO/REGIÃO LOMBAR ___"],["difusa","DIFUSA"]]),
   AO("car","Tipo",[["cólica","EM CÓLICA"],["contínua","CONTÍNUA"],["queimação","EM QUEIMAÇÃO"],["em faixa","EM FAIXA, IRRADIANDO PARA O DORSO"]]),AO("int","Intensidade",INT),
   AY("migr","Começou no umbigo e foi para FID?","COM MIGRAÇÃO DA REGIÃO PERIUMBILICAL PARA A FOSSA ILÍACA DIREITA",null,"c"),AY("gord","Após comida gordurosa?","INICIADA APÓS INGESTA DE ALIMENTOS GORDUROSOS",null,"c"),
   AY("nau","Náuseas?","NÁUSEAS"),AY("anor","Perda de apetite?","HIPOREXIA"),AY("vom","Vômitos?","VÔMITOS"),AY("feb","Febre?","FEBRE"),AY("diar","Diarreia?","DIARREIA"),AY("par","Parada de gases e fezes?","PARADA DE ELIMINAÇÃO DE GASES E FEZES"),
   AY("sang","Sangue (vômito/fezes) ou melena?","SANGRAMENTO DIGESTIVO (___)","HEMATÊMESE, MELENA OU HEMATOQUEZIA"),AY("ict","Icterícia/colúria?","ICTERÍCIA E COLÚRIA"),AY("uri","Sintomas urinários?","SINTOMAS URINÁRIOS"),
   FEM(AY("atr","Atraso menstrual/possível gestação?","ATRASO MENSTRUAL (DUM ___)","ATRASO MENSTRUAL","h")),AY("aine","Uso de AINE/álcool?","USO DE ___ (AINE / ÁLCOOL)","USO DE AINE OU ÁLCOOL","h"),
   AY("vas","FA, vasculopatia ou aneurisma conhecido?","___ (FA / VASCULOPATIA / ANEURISMA)","FA, VASCULOPATIA OU ANEURISMA","h"),
   EXF("fidx","Dor à palpação em FID?","DOR À PALPAÇÃO EM FID","SEM DOR À PALPAÇÃO EM FID"),EXF("blu","Descompressão brusca dolorosa (Blumberg)?","DESCOMPRESSÃO BRUSCA DOLOROSA (BLUMBERG POSITIVO)","BLUMBERG NEGATIVO"),
   EXF("mur","Murphy positivo?","MURPHY POSITIVO","MURPHY NEGATIVO"),EXF("gio","Giordano positivo?","GIORDANO POSITIVO ___","GIORDANO NEGATIVO"),
   EXF("dist","Distensão, timpanismo e RHA alterados?","ABDOME DISTENDIDO, TIMPÂNICO, COM RHA ___","ABDOME NÃO DISTENDIDO, RHA PRESENTES"),EXF("her","Hérnia irredutível/dolorosa?","HÉRNIA ___ IRREDUTÍVEL E DOLOROSA","SEM HÉRNIAS"),
   EXF("mpu","Massa abdominal pulsátil?","MASSA ABDOMINAL PULSÁTIL","SEM MASSA PULSÁTIL"),EXF("desp","Dor desproporcional ao exame (abdome flácido)?","DOR DESPROPORCIONAL AO EXAME, ABDOME FLÁCIDO","DOR PROPORCIONAL AO EXAME")],
  sync:v=>({fid:v.migr==="s"||v.loc==="FID"&&v.migr!=="n"?"s":v.migr==="n"?"n":undefined, hcd:v.loc==="HCD"||v.gord==="s"?"s":undefined, febre:sy(v,"feb"), icter:sy(v,"ict"), faixa:v.car==="em faixa"?"s":undefined, obstr:sy(v,"par"), sangue:sy(v,"sang"), fertil:sy(v,"atr"), colica:v.loc==="flanco/lombar"&&v.car==="cólica"?"s":undefined, epi:v.loc==="epigástrio"&&v.car==="queimação"?"s":undefined})},
 disp:{q:"DISPNEIA", f:1, it:[AO("dur","Há quanto tempo",DUR_D),AO("ini","Início",[["súbito","DE INÍCIO SÚBITO"],["progressivo","DE INÍCIO PROGRESSIVO"]]),AO("esf","Esforço",[["repouso","EM REPOUSO"],["pequenos","AOS PEQUENOS ESFORÇOS"],["médios","AOS MÉDIOS ESFORÇOS"],["grandes","AOS GRANDES ESFORÇOS"]]),
   AO("tos","Tosse",[["seca","TOSSE SECA"],["produtiva","TOSSE PRODUTIVA COM EXPECTORAÇÃO ___"],["sem tosse","—"]],"a"),
   AY("feb","Febre?","FEBRE"),AY("sib","Chiado?","SIBILÂNCIA"),AY("dor","Dor torácica?","DOR TORÁCICA"),AY("hemo","Hemoptise?","HEMOPTISE"),AY("ort","Ortopneia/DPN?","ORTOPNEIA E DISPNEIA PAROXÍSTICA NOTURNA"),AY("ede","Edema nas duas pernas?","EDEMA BILATERAL DE MMII"),AY("tvp","Perna inchada/dolorosa de um lado só?","EDEMA E DOR UNILATERAL EM MMII","EDEMA ASSIMÉTRICO DE MMII"),AY("conf","Confusão mental?","CONFUSÃO MENTAL"),
   AY("urt","Urticária/edema de lábios?","URTICÁRIA/ANGIOEDEMA"),AY("tep","Imobilização, cirurgia/trauma recente, TVP/TEP prévio ou câncer ativo?","FATOR DE RISCO PARA TEP (___)","IMOBILIZAÇÃO, CIRURGIA/TRAUMA RECENTE, TVP/TEP PRÉVIO OU NEOPLASIA ATIVA","h"),FEM(AY("est","Anticoncepcional/estrogênio?","USO DE ESTROGÊNIO (___)","USO DE ANTICONCEPCIONAL/ESTROGÊNIO","h")),
   AY("pulm","Asma/DPOC conhecida?","___ (ASMA / DPOC) CONHECIDA","DOENÇA PULMONAR PRÉVIA","h"),AY("card","IC/cardiopatia conhecida?","CARDIOPATIA/IC PRÉVIA","CARDIOPATIA PRÉVIA","h"),
   EXF("esfx","Fala entrecortada, tiragem ou musculatura acessória?","FALA ENTRECORTADA, TIRAGEM E USO DE MUSCULATURA ACESSÓRIA","SEM SINAIS DE ESFORÇO RESPIRATÓRIO"),EXF("sibx","Sibilos?","SIBILOS ___","SEM SIBILOS"),
   EXF("crepb","Crepitações bibasais?","CREPITAÇÕES BIBASAIS","SEM CREPITAÇÕES BASAIS"),EXF("crepf","Crepitações focais/sopro tubário?","CREPITAÇÕES EM ___","SEM CREPITAÇÕES FOCAIS"),
   EXF("mv","MV abolido/hipertimpanismo de um lado?","MV ABOLIDO E HIPERTIMPANISMO EM HEMITÓRAX ___","MV PRESENTE E SIMÉTRICO"),EXF("tj","Turgência jugular?","TURGÊNCIA JUGULAR PATOLÓGICA","SEM TURGÊNCIA JUGULAR"),
   EXF("estr","Estridor/edema de língua ou lábios?","ESTRIDOR/ANGIOEDEMA","SEM ESTRIDOR OU ANGIOEDEMA")],
  sync:v=>({subita:v.ini==="súbito"?"s":v.ini?"n":undefined, febre:v.tos==="produtiva"&&v.feb==="s"?"s":sy(v,"feb"), sibil:anyS(v,"sib","pulm"), ic:anyS(v,"ort","ede","card"), dortor:sy(v,"dor"), tep:anyS(v,"tep","hemo","tvp"), anaf:sy(v,"urt"), grave:v.esf==="repouso"?undefined:undefined})},
 cef:{q:"CEFALEIA", f:1, it:[AO("dur","Há quanto tempo",DUR_D),AO("ini","Início",[["súbito","DE INÍCIO SÚBITO (INTENSIDADE MÁXIMA EM MENOS DE 1 MINUTO)"],["gradual","DE INÍCIO GRADUAL"]]),
   AO("loc","Local",[["holocraniana","HOLOCRANIANA"],["frontal","FRONTAL"],["temporal","TEMPORAL"],["occipital","OCCIPITAL"],["hemicrania D","EM HEMICRÂNIO DIREITO"],["hemicrania E","EM HEMICRÂNIO ESQUERDO"],["retro-orbitária","RETRO-ORBITÁRIA"]]),
   AO("car","Tipo",[["pulsátil","PULSÁTIL"],["pressão","EM PRESSÃO/APERTO"],["pontada","EM PONTADA"]]),AO("int","Intensidade",INT.concat([["pior da vida","A PIOR DOR DE CABEÇA DA VIDA"]])),
   AY("hab","Igual às crises habituais?","SEMELHANTE ÀS CRISES HABITUAIS",null,"c","DIFERENTE DAS CRISES HABITUAIS"),
   AY("nau","Náuseas/vômitos?","NÁUSEAS E VÔMITOS"),AY("foto","Fotofobia/fonofobia?","FOTOFOBIA E FONOFOBIA"),AY("aura","Aura?","AURA VISUAL"),AY("feb","Febre?","FEBRE"),AY("rig","Dor ou rigidez de nuca?","CERVICALGIA/RIGIDEZ DE NUCA"),AY("esf","Começou durante esforço/relação sexual?","INICIADA DURANTE ESFORÇO FÍSICO",null,"c"),AY("sinc","Desmaiou?","PERDA DE CONSCIÊNCIA"),
   AY("def","Fraqueza, fala, visão dupla, convulsão?","DÉFICIT NEUROLÓGICO (___)","FRAQUEZA, ALTERAÇÃO DA FALA OU VISÃO, CONVULSÃO OU CONFUSÃO"),AY("val","Piora ao tossir/deitar, acorda à noite?","PIORA À MANOBRA DE VALSALVA/DECÚBITO"),
   AY("tra","Trauma ou anticoagulante?","___ (TRAUMA / USO DE ANTICOAGULANTE)","TRAUMA OU USO DE ANTICOAGULANTE","h"),AY("imu","Câncer, HIV ou imunossupressão?","___ (NEOPLASIA / HIV / IMUNOSSUPRESSÃO)","NEOPLASIA, HIV OU IMUNOSSUPRESSÃO","h"),FEM(AY("ges","Gestante/puérpera?","GESTAÇÃO/PUERPÉRIO","GESTAÇÃO","h")),
   EXF("flex","Flexão cervical limitada?","FLEXÃO CERVICAL LIMITADA","FLEXÃO CERVICAL PRESERVADA"),EXF("kern","Kernig/Brudzinski?","SINAIS DE KERNIG/BRUDZINSKI POSITIVOS","KERNIG E BRUDZINSKI NEGATIVOS"),
   EXF("glas","Glasgow < 15 ou confusão?","GLASGOW ___","GLASGOW 15"),EXF("foc","Déficit focal ao exame?","DÉFICIT NEUROLÓGICO FOCAL (___)","SEM DÉFICIT FOCAL"),
   EXF("papi","Papiledema (fundo de olho)?","PAPILEDEMA","FUNDO DE OLHO SEM PAPILEDEMA"),EXF("artt","Artéria temporal dolorosa/endurecida?","ARTÉRIA TEMPORAL ESPESSADA E DOLOROSA","ARTÉRIAS TEMPORAIS SEM ALTERAÇÕES")],
  sync:v=>({subita:v.ini==="súbito"?"s":v.ini?"n":undefined, pior:v.int==="pior da vida"||v.hab==="n"?"s":v.int?"n":undefined, febre:v.feb==="s"&&v.rig==="s"?"s":anyS(v,"feb","rig"), deficit:sy(v,"def"), valsalva:sy(v,"val"), trauma:sy(v,"tra"), gest:sy(v,"ges"), habitual:sy(v,"hab")})},
 tont:{q:"TONTURA", f:1, it:[AO("dur","Há quanto tempo",DUR_D),AO("tip","Tipo",[["rotatória","DO TIPO ROTATÓRIA (VERTIGEM)"],["pré-síncope","DO TIPO PRÉ-SÍNCOPE (ESCURECIMENTO VISUAL, SENSAÇÃO DE DESMAIO)"],["desequilíbrio","DO TIPO DESEQUILÍBRIO"]]),
   AO("pad","Padrão",[["posicional","EM CRISES DE SEGUNDOS DESENCADEADAS PELA MUDANÇA DE POSIÇÃO DA CABEÇA"],["contínua","CONTÍNUA, COM PIORA À MOVIMENTAÇÃO DA CABEÇA"],["episódica","EM EPISÓDIOS ESPONTÂNEOS DE MINUTOS A HORAS"]]),
   AY("nau","Náuseas/vômitos?","NÁUSEAS E VÔMITOS"),AY("aud","Zumbido/perda auditiva?","ZUMBIDO/HIPOACUSIA"),AY("cef","Cefaleia/cervicalgia súbita?","CEFALEIA/CERVICALGIA"),
   AY("neu","Diplopia, disartria, disfagia, fraqueza ou dormência?","SINTOMAS NEUROLÓGICOS (___)","DIPLOPIA, DISARTRIA, DISFAGIA, FRAQUEZA OU PARESTESIAS"),AY("and","Não consegue andar sozinho?","DIFICULDADE PARA DEAMBULAR","DIFICULDADE PARA DEAMBULAR"),
   AY("ivas","IVAS recente?","IVAS RECENTE","IVAS RECENTE","h"),AY("risc","HAS, DM, tabagismo ou > 60 anos?","FATORES DE RISCO VASCULAR (___)","FATORES DE RISCO VASCULAR","h")],
  sync:v=>({pre:v.tip==="pré-síncope"?"s":v.tip?"n":undefined, posic:v.pad==="posicional"?"s":v.pad?"n":undefined, cont:v.pad==="contínua"?"s":v.pad?"n":undefined, alarme:anyS(v,"neu","cef"), anda:sy(v,"and"), audi:sy(v,"aud"), risco:sy(v,"risc")})},
 tce:{q:"TRAUMA CRANIOENCEFÁLICO", f:0, it:[AO("dur","Há quanto tempo",DUR_H),AO("mec","Mecanismo",[["própria altura","POR QUEDA DA PRÓPRIA ALTURA"],["queda > 1 m","POR QUEDA DE ALTURA (___ M)"],["auto","EM COLISÃO AUTOMOBILÍSTICA"],["moto","EM ACIDENTE DE MOTOCICLETA"],["atropelamento","POR ATROPELAMENTO"],["agressão","POR AGRESSÃO"]]),
   AY("pc","Perdeu a consciência?","PERDA DE CONSCIÊNCIA"),AY("amn","Amnésia do evento?","AMNÉSIA DO EVENTO"),AY("vom","Vômitos (2 ou mais)?","VÔMITOS (___ EPISÓDIOS)","VÔMITOS"),AY("cef","Cefaleia?","CEFALEIA"),AY("conv","Convulsão?","CONVULSÃO"),
   AY("cerv","Dor cervical?","DOR CERVICAL"),AY("aco","Anticoagulante?","USO DE ANTICOAGULANTE (___)","USO DE ANTICOAGULANTE","h"),AY("alc","Álcool/drogas?","INGESTA ALCOÓLICA","INGESTA ALCOÓLICA","h")],
  sync:v=>({pc:anyS(v,"pc","amn"), vom:sy(v,"vom"), conv:sy(v,"conv"), acoag:sy(v,"aco"), mec:["queda > 1 m","atropelamento","auto","moto"].includes(v.mec)?"s":v.mec?"n":undefined, cerv:anyS(v,"cerv","alc")})},
 febre:{q:"FEBRE", f:1, it:[AO("dur","Há quanto tempo",DUR_D),AO("tem","Temperatura",[["até 38,5","AFERIDA ATÉ 38,5 °C"],["até 39","AFERIDA ATÉ 39 °C"],["> 39","AFERIDA ACIMA DE 39 °C"],["não aferida","NÃO AFERIDA"]]),
   AY("cal","Calafrios?","CALAFRIOS"),AY("tos","Tosse/dispneia?","TOSSE E DISPNEIA"),AY("gar","Dor de garganta?","ODINOFAGIA"),AY("uri","Disúria/dor lombar?","DISÚRIA/DOR LOMBAR"),AY("diar","Diarreia/vômitos?","DIARREIA E VÔMITOS"),
   AY("pel","Lesão vermelha e quente na pele?","LESÃO CUTÂNEA ERITEMATOSA E DOLOROSA EM ___"),AY("cef","Cefaleia com rigidez de nuca?","CEFALEIA COM RIGIDEZ DE NUCA"),AY("mia","Mialgia/dor atrás dos olhos/manchas?","MIALGIA, DOR RETRO-ORBITÁRIA E EXANTEMA"),
   AY("alar","Dor abdominal intensa, vômitos persistentes ou sangramento?","SINAIS DE ALARME (___)","DOR ABDOMINAL INTENSA, VÔMITOS PERSISTENTES OU SANGRAMENTOS"),AY("conf","Confusão/sonolência?","CONFUSÃO MENTAL"),AY("tont","Tontura ao levantar/desmaio?","TONTURA POSTURAL"),
   AY("qt","Quimioterapia/imunossupressão?","___ (QUIMIOTERAPIA / IMUNOSSUPRESSÃO)","QUIMIOTERAPIA OU IMUNOSSUPRESSÃO","h"),
   AY("proc","Internação, cirurgia ou procedimento recente?","___ (INTERNAÇÃO / CIRURGIA / PROCEDIMENTO RECENTE)","INTERNAÇÃO OU PROCEDIMENTO RECENTE","h"),AY("com","DM, IRC, cirrose, cardiopatia ou outra comorbidade?","___ (COMORBIDADES)","COMORBIDADES","h"),
   EXF("tec","TEC > 3 s, extremidades frias ou livedo?","TEC > 3 S, EXTREMIDADES FRIAS","TEC < 3 S, EXTREMIDADES AQUECIDAS"),EXF("rigx","Rigidez de nuca?","RIGIDEZ DE NUCA","SEM RIGIDEZ DE NUCA"),
   EXF("pet","Petéquias/púrpura?","PETÉQUIAS ___","SEM PETÉQUIAS"),EXF("laco","Prova do laço positiva?","PROVA DO LAÇO POSITIVA","PROVA DO LAÇO NEGATIVA"),
   EXF("crep","Crepitações focais?","CREPITAÇÕES EM ___","SEM CREPITAÇÕES"),EXF("amig","Exsudato amigdaliano?","EXSUDATO AMIGDALIANO","SEM EXSUDATO AMIGDALIANO"),
   EXF("gio","Giordano positivo?","GIORDANO POSITIVO ___","GIORDANO NEGATIVO"),EXF("cel","Celulite/abscesso?","LESÃO ERITEMATOSA, QUENTE E DOLOROSA EM ___","SEM LESÕES DE PELE")],
  sync:v=>({resp:sy(v,"tos"), urin:sy(v,"uri"), pele:sy(v,"pel"), snc:sy(v,"cef"), dengue:sy(v,"mia"), alarme:sy(v,"alar"), confus:sy(v,"conf"), hipot:sy(v,"tont"), neutro:sy(v,"qt")})},
 uro:{q:"", f:1, it:[AO("qx","Queixa",[["disúria","DISÚRIA E POLACIÚRIA"],["cólica lombar","DOR LOMBAR ___ EM CÓLICA, DE FORTE INTENSIDADE, IRRADIANDO PARA A REGIÃO INGUINAL"],["dor lombar","DOR LOMBAR ___ CONTÍNUA"]]),AO("dur","Há quanto tempo",DUR_D),
   AY("urg","Urgência/desconforto suprapúbico?","URGÊNCIA MICCIONAL E DESCONFORTO SUPRAPÚBICO"),AY("feb","Febre/calafrios?","FEBRE E CALAFRIOS"),AY("lom","Dor lombar?","DOR LOMBAR"),AY("hem","Hematúria?","HEMATÚRIA"),
   AY("vom","Vômitos que impedem tomar remédio?","VÔMITOS (NÃO TOLERA VO)","VÔMITOS"),AY("corr","Corrimento vaginal?","CORRIMENTO VAGINAL"),AY("anu","Urina muito pouco?","OLIGÚRIA"),
   AY("ges","Gestante?","GESTAÇÃO DE ___ SEMANAS","POSSIBILIDADE DE GESTAÇÃO","h"),AY("comp","DM, imunossupressão, sonda ou cálculo?","___ (DM / IMUNOSSUPRESSÃO / SONDA / LITÍASE)","DM, IMUNOSSUPRESSÃO, SONDA OU LITÍASE PRÉVIA","h"),AY("rec","ITU de repetição/ATB recente?","ITU DE REPETIÇÃO/USO RECENTE DE ANTIBIÓTICO","ITU DE REPETIÇÃO","h")],
  sync:v=>({disu:v.qx==="disúria"?"s":undefined, colica:v.qx==="cólica lombar"?"s":v.qx?"n":undefined, lomb:v.qx==="dor lombar"||v.lom==="s"?"s":sy(v,"lom"), febre:sy(v,"feb"), vom:sy(v,"vom"), corr:sy(v,"corr"), anuria:sy(v,"anu"), comp:anyS(v,"ges","comp")})},
 lomb:{q:"LOMBALGIA", f:1, it:[AO("dur","Há quanto tempo",DUR_D),AO("ini","Início",[["após esforço","INICIADA APÓS ESFORÇO FÍSICO"],["espontâneo","DE INÍCIO ESPONTÂNEO"],["após trauma","APÓS TRAUMA (___)"]]),
   AO("irr","Irradiação",[["não irradia","SEM IRRADIAÇÃO"],["nádega/coxa","IRRADIANDO PARA NÁDEGA/COXA ___"],["abaixo do joelho","IRRADIANDO PARA MEMBRO INFERIOR ___ ATÉ O PÉ"]]),
   AY("mec","Piora ao movimento e melhora no repouso?","QUE PIORA À MOVIMENTAÇÃO E MELHORA AO REPOUSO",null,"c"),AY("for","Formigamento na perna?","PARESTESIAS EM MMII"),AY("fra","Fraqueza na perna?","FRAQUEZA EM MMII"),
   AY("cau","Retenção/incontinência ou dormência genital?","ALTERAÇÃO ESFINCTERIANA/ANESTESIA EM SELA","RETENÇÃO OU INCONTINÊNCIA URINÁRIA/FECAL E ANESTESIA EM SELA"),AY("feb","Febre?","FEBRE"),AY("pes","Perda de peso/dor noturna?","PERDA DE PESO E DOR NOTURNA"),AY("uri","Sintomas urinários?","SINTOMAS URINÁRIOS"),
   AY("can","Câncer prévio?","NEOPLASIA PRÉVIA (___)","NEOPLASIA PRÉVIA","h"),AY("ost","Osteoporose/corticoide/> 70 anos?","OSTEOPOROSE/USO CRÔNICO DE CORTICOIDE","OSTEOPOROSE OU USO DE CORTICOIDE","h")],
  sync:v=>({mec:v.mec==="s"||v.ini==="após esforço"?"s":sy(v,"mec"), irrad:v.irr==="abaixo do joelho"?"s":v.irr?"n":undefined, deficit:sy(v,"fra"), cauda:sy(v,"cau"), infec:sy(v,"feb"), cancer:anyS(v,"pes","can"), fratura:v.ini==="após trauma"||v.ost==="s"?"s":sy(v,"ost"), urin:sy(v,"uri")})},
 membro:{q:"TRAUMA", f:0, it:[AO("seg","Onde",[["ombro","EM OMBRO"],["cotovelo","EM COTOVELO"],["punho","EM PUNHO"],["mão/dedo","EM MÃO/___ DEDO"],["quadril","EM QUADRIL"],["joelho","EM JOELHO"],["tornozelo","EM TORNOZELO"],["pé","EM PÉ"]]),AO("lad","Lado",LADO.slice(0,2)),AO("dur","Há quanto tempo",DUR_H),
   AO("mec","Mecanismo",[["queda própria altura","APÓS QUEDA DA PRÓPRIA ALTURA"],["queda sobre a mão","APÓS QUEDA SOBRE A MÃO ESTENDIDA"],["torção","APÓS ENTORSE (TORÇÃO)"],["trauma direto","APÓS TRAUMA DIRETO"],["esmagamento","APÓS ESMAGAMENTO"],["corte","POR OBJETO CORTANTE"]]),
   AY("dor","Dor intensa?","DOR INTENSA"),AY("ede","Edema?","EDEMA"),AY("def","Deformidade?","DEFORMIDADE"),AY("apo","Não consegue apoiar/usar o membro?","INCAPACIDADE DE APOIAR/MOVIMENTAR O MEMBRO","INCAPACIDADE FUNCIONAL"),
   AY("fer","Ferida no local?","FERIMENTO NO LOCAL"),AY("dorm","Dormência/formigamento abaixo?","PARESTESIAS DISTAIS"),AY("desp","Dor desproporcional e crescente?","DOR DESPROPORCIONAL E PROGRESSIVA"),AY("tet","Vacina antitetânica em dia?","VACINAÇÃO ANTITETÂNICA EM DIA","VACINAÇÃO ANTITETÂNICA EM DIA","h")],
  sync:v=>({deform:sy(v,"def"), exposta:v.fer==="s"&&v.def==="s"?"s":undefined, nv:sy(v,"dorm"), comp:sy(v,"desp"), ottawat:["tornozelo","pé"].includes(v.seg)?sy(v,"apo"):undefined, ottawaj:v.seg==="joelho"?sy(v,"apo"):undefined, escaf:v.seg==="punho"&&v.mec==="queda sobre a mão"?"s":undefined, quadril:v.seg==="quadril"&&v.apo==="s"?"s":undefined})},
 sincope:{q:"PERDA TRANSITÓRIA DA CONSCIÊNCIA", f:1, it:[AO("dur","Há quanto tempo",DUR_H),AO("cir","Circunstância",[["em pé/calor","APÓS PERMANECER EM PÉ POR TEMPO PROLONGADO"],["ao levantar","AO LEVANTAR-SE"],["esforço","DURANTE ESFORÇO FÍSICO"],["deitado","EM DECÚBITO"],["dor/emoção","APÓS DOR/EMOÇÃO INTENSA"],["tosse/micção","APÓS TOSSE/MICÇÃO"]]),
   AO("tem","Duração",[["segundos","COM DURAÇÃO DE SEGUNDOS E RECUPERAÇÃO COMPLETA E ESPONTÂNEA"],["1–5 min","COM DURAÇÃO DE 1 A 5 MINUTOS"],["> 5 min","COM DURAÇÃO MAIOR QUE 5 MINUTOS"]]),
   AY("pro","Calor, náusea, visão turva antes?","PRÓDROMO (CALOR, NÁUSEAS, VISÃO TURVA)"),AY("palp","Palpitações antes?","PALPITAÇÕES"),AY("dor","Dor torácica/dispneia?","DOR TORÁCICA/DISPNEIA"),AY("aba","Abalos/mordedura lateral de língua/confusão prolongada?","ABALOS, MORDEDURA DE LÍNGUA E CONFUSÃO PÓS-EVENTO","ABALOS, MORDEDURA DE LÍNGUA OU CONFUSÃO PÓS-EVENTO"),
   AY("tra","Trauma na queda?","TRAUMA NA QUEDA (___)"),AY("san","Melena/sangramento?","SANGRAMENTO (___)","MELENA OU SANGRAMENTOS"),
   AY("car","Cardiopatia ou morte súbita na família?","___ (CARDIOPATIA / MORTE SÚBITA FAMILIAR)","CARDIOPATIA OU MORTE SÚBITA NA FAMÍLIA","h"),AY("med","Anti-hipertensivo/diurético?","USO DE ___ (ANTI-HIPERTENSIVO / DIURÉTICO)","USO DE ANTI-HIPERTENSIVOS","h")],
  sync:v=>({prodromo:v.pro==="s"||["em pé/calor","dor/emoção"].includes(v.cir)?"s":sy(v,"pro"), ortost:v.cir==="ao levantar"||v.med==="s"?"s":undefined, esforco:["esforço","deitado"].includes(v.cir)?"s":v.cir?"n":undefined, palpit:sy(v,"palp"), dortor:sy(v,"dor"), conv:sy(v,"aba"), sang:sy(v,"san"), cardio:sy(v,"car")})},
 pa:{q:"PRESSÃO ARTERIAL ELEVADA", f:1, it:[AO("ond","Aferida",[["em casa","AFERIDA EM DOMICÍLIO (___ MMHG)"],["farmácia","AFERIDA EM FARMÁCIA (___ MMHG)"],["na triagem","AFERIDA NA TRIAGEM"]]),AO("dur","Há quanto tempo",DUR_H),
   AY("cef","Cefaleia?","CEFALEIA"),AY("dor","Dor torácica?","DOR TORÁCICA"),AY("disp","Dispneia?","DISPNEIA"),AY("neu","Déficit, confusão, convulsão?","DÉFICIT NEUROLÓGICO/CONFUSÃO","DÉFICIT NEUROLÓGICO, CONFUSÃO OU CONVULSÃO"),AY("vis","Alteração visual?","ALTERAÇÃO VISUAL"),
   AY("epi","Epistaxe?","EPISTAXE"),AY("oli","Pouca urina?","OLIGÚRIA"),AY("ans","Dor/ansiedade no momento?","DOR/ANSIEDADE (___)"),
   AY("has","HAS conhecida?","HAS EM USO DE ___","HAS PRÉVIA","h"),AY("ade","Parou/esqueceu a medicação?","USO IRREGULAR DA MEDICAÇÃO","FALHA NA MEDICAÇÃO","h"),AY("ges","Gestante?","GESTAÇÃO DE ___ SEMANAS","GESTAÇÃO","h")],
  sync:v=>({dortor:sy(v,"dor"), disp:sy(v,"disp"), neuro:sy(v,"neu"), visual:sy(v,"vis"), oligo:sy(v,"oli"), dor:sy(v,"ans"), adesao:sy(v,"ade"), gest:sy(v,"ges")})},
 // ---------------- PEDIATRIA ----------------
 pfebre:{q:"FEBRE", f:1, ped:1, it:[AO("dur","Há quanto tempo",DUR_D),AO("tem","Temperatura",[["até 38,5","AFERIDA ATÉ 38,5 °C"],["até 39","AFERIDA ATÉ 39 °C"],["> 39","AFERIDA ACIMA DE 39 °C"]]),
   AY("resp","Boa resposta ao antitérmico?","COM BOA RESPOSTA AO ANTITÉRMICO",null,"c","SEM RESPOSTA AO ANTITÉRMICO"),AY("ati","Ativa entre os picos?","ATIVA ENTRE OS PICOS FEBRIS",null,"c","PROSTRADA MESMO SEM FEBRE"),
   AY("ace","Aceitando líquidos?","ACEITANDO DIETA E LÍQUIDOS",null,"c","COM RECUSA ALIMENTAR E DE LÍQUIDOS"),AY("diu","Diurese preservada?","COM DIURESE PRESERVADA",null,"c","COM REDUÇÃO DA DIURESE"),
   AY("tos","Tosse/coriza?","TOSSE E CORIZA"),AY("vom","Vômitos?","VÔMITOS"),AY("diar","Diarreia?","DIARREIA"),AY("oto","Dor de ouvido?","OTALGIA"),AY("gar","Dor de garganta?","ODINOFAGIA"),AY("man","Manchas na pele?","EXANTEMA"),
   AY("pet","Manchas roxas?","MANCHAS ARROXEADAS (PETÉQUIAS)","PETÉQUIAS"),AY("con","Convulsão/sonolência/irritabilidade?","___ (CONVULSÃO / SONOLÊNCIA / IRRITABILIDADE)","CONVULSÃO, SONOLÊNCIA OU IRRITABILIDADE"),
   AY("vac","Vacinação em dia?","VACINAÇÃO EM DIA","VACINAÇÃO EM DIA","h")],
  sync:v=>({toxemia:v.ati==="n"?"s":v.ati==="s"?"n":undefined, desid:v.ace==="n"||v.diu==="n"?"s":undefined, petequias:sy(v,"pet"), meninge:sy(v,"con"), foco:anyS(v,"tos","oto","gar","man","diar"), t39:v.tem==="> 39"?undefined:undefined, vac:sy(v,"vac"), dias5:v.dur==="5 d"||v.dur==="7 d"||v.dur==="> 14 d"?"s":v.dur?"n":undefined})},
 presp:{q:"TOSSE", f:1, ped:1, it:[AO("dur","Há quanto tempo",DUR_D),AO("tip","Tipo",[["seca","SECA"],["produtiva","PRODUTIVA"],["rouca","ROUCA (\"DE CACHORRO\")"],["em crises","EM CRISES, COM GUINCHO E VÔMITOS APÓS A TOSSE"]]),
   AY("cor","Coriza?","CORIZA"),AY("feb","Febre?","FEBRE"),AY("chi","Chiado?","CHIADO"),AY("can","Cansaço/respiração rápida?","CANSAÇO E TAQUIPNEIA"),AY("gem","Gemência, cianose ou pausas?","GEMÊNCIA/CIANOSE/PAUSAS RESPIRATÓRIAS","GEMÊNCIA, CIANOSE OU PAUSAS RESPIRATÓRIAS"),
   AY("ace","Mamando/comendo bem?","ACEITANDO BEM A DIETA",null,"c","COM ACEITAÇÃO ALIMENTAR REDUZIDA"),AY("eng","Começou após engasgo?","INÍCIO APÓS ENGASGO","ENGASGO","h"),
   AY("pri","Primeiro episódio de chiado?","PRIMEIRO EPISÓDIO DE SIBILÂNCIA","SIBILÂNCIA PRÉVIA","h"),AY("asm","Asma/chiado recorrente?","ASMA/SIBILÂNCIA RECORRENTE","ASMA","h"),AY("ris","Prematuro/cardiopata?","___ (PREMATURIDADE / CARDIOPATIA)","PREMATURIDADE OU CARDIOPATIA","h")],
  sync:v=>({estridor:v.tip==="rouca"?"s":undefined, coque:v.tip==="em crises"?"s":undefined, taqui:sy(v,"can"), grave:sy(v,"gem"), engasgo:sy(v,"eng"), bronq:v.pri==="s"&&v.chi==="s"?"s":undefined, asma:sy(v,"asm"), risco:sy(v,"ris"), pneu:v.feb==="s"&&v.tip==="produtiva"?"s":undefined})},
 pgeca:{q:"", f:1, ped:1, it:[AO("qx","Queixa",[["diarreia e vômitos","DIARREIA E VÔMITOS"],["diarreia","DIARREIA"],["vômitos","VÔMITOS"]]),AO("dur","Há quanto tempo",DUR_D),
   AO("eva","Evacuações/dia",[["3–5","COM 3 A 5 EVACUAÇÕES LÍQUIDAS POR DIA"],["6–10","COM 6 A 10 EVACUAÇÕES LÍQUIDAS POR DIA"],["> 10","COM MAIS DE 10 EVACUAÇÕES LÍQUIDAS POR DIA"]]),
   AO("vom","Vômitos",[["1–3","E 1 A 3 VÔMITOS POR DIA"],["> 3","E MAIS DE 3 VÔMITOS POR DIA"],["vomita tudo","VOMITANDO TUDO O QUE INGERE"]]),
   AY("ace","Aceitando líquidos?","ACEITANDO LÍQUIDOS",null,"c","SEM CONSEGUIR BEBER"),AY("diu","Diurese preservada?","COM DIURESE PRESERVADA",null,"c","COM REDUÇÃO DA DIURESE"),
   AY("sed","Muita sede?","SEDE INTENSA"),AY("feb","Febre?","FEBRE"),AY("san","Sangue nas fezes?","SANGUE NAS FEZES"),AY("ver","Vômitos verdes?","VÔMITOS BILIOSOS"),AY("abd","Dor abdominal intensa/barriga inchada?","DOR ABDOMINAL INTENSA/DISTENSÃO"),
   AY("cri","Choro em crises, palidez, fezes em geleia?","CHORO EM CRISES COM PALIDEZ","CHORO EM CRISES OU FEZES EM GELEIA"),AY("let","Sonolenta/molinha?","SONOLÊNCIA/LETARGIA","SONOLÊNCIA")],
  sync:v=>({letargia:sy(v,"let"), naobebe:v.ace==="n"?"s":v.ace==="s"?"n":undefined, bebeavid:sy(v,"sed"), biliar:sy(v,"ver"), invag:sy(v,"cri"), abd:sy(v,"abd"), sangue:sy(v,"san"), vomtudo:v.vom==="vomita tudo"?"s":v.vom?"n":undefined})},
 pouvido:{q:"OTALGIA", f:1, ped:1, it:[AO("lad","Lado",LADO),AO("dur","Há quanto tempo",DUR_D),AY("feb","Febre?","FEBRE"),AY("f39","Febre ≥ 39 °C ou dor muito forte?","FEBRE ≥ 39 °C/DOR INTENSA","FEBRE ALTA"),AY("otr","Secreção no ouvido?","OTORREIA"),
   AY("ret","Inchaço atrás da orelha?","EDEMA RETROAURICULAR"),AY("ivas","Resfriado antes?","IVAS PRÉVIA","IVAS PRÉVIA","h"),AY("amo","Amoxicilina nos últimos 30 dias/olho com secreção?","USO RECENTE DE AMOXICILINA/CONJUNTIVITE","USO RECENTE DE ANTIBIÓTICO","h")],
  sync:v=>({bilat:v.lad==="bilateral"?"s":v.lad?"n":undefined, grave:sy(v,"f39"), otorreia:sy(v,"otr"), retro:sy(v,"ret"), atb30:sy(v,"amo")})},
 pgarg:{q:"ODINOFAGIA", f:1, ped:1, it:[AO("dur","Há quanto tempo",DUR_D),AY("feb","Febre?","FEBRE"),AY("tos","Tosse/coriza?","TOSSE E CORIZA"),AY("man","Manchas ásperas no corpo?","EXANTEMA ÁSPERO"),AY("tri","Dificuldade para abrir a boca/engolir saliva/voz abafada?","TRISMO/SIALORREIA/VOZ ABAFADA","TRISMO, SIALORREIA OU VOZ ABAFADA"),
   AY("bab","Baba, barulho para respirar?","ESTRIDOR E SIALORREIA","ESTRIDOR"),AY("fer","Feridas/bolhas na boca?","LESÕES ULCERADAS EM CAVIDADE ORAL"),AY("cas","Cansaço intenso/ínguas pelo corpo?","ASTENIA E LINFONODOMEGALIA GENERALIZADA"),AY("rec","Recusa de líquidos?","RECUSA DE LÍQUIDOS")],
  sync:v=>({febre:sy(v,"feb"), semtosse:v.tos==="s"?"n":v.tos==="n"?"s":undefined, escarl:sy(v,"man"), abscesso:sy(v,"tri"), epig:sy(v,"bab"), vesic:sy(v,"fer"), mono:sy(v,"cas")})},
 ptce:{q:"TRAUMA CRANIANO", f:0, ped:1, it:[AO("dur","Há quanto tempo",DUR_H),AO("mec","Mecanismo",[["queda da cama/colo","POR QUEDA DA CAMA/COLO"],["queda de altura","POR QUEDA DE ALTURA (___ M)"],["própria altura","POR QUEDA DA PRÓPRIA ALTURA"],["bicicleta","EM QUEDA DE BICICLETA"],["atropelamento","POR ATROPELAMENTO"]]),
   AY("cho","Chorou na hora?","CHORO IMEDIATO",null,"c","SEM CHORO IMEDIATO"),AY("pc","Perdeu a consciência?","PERDA DE CONSCIÊNCIA"),AY("vom","Vômitos?","VÔMITOS"),AY("son","Sonolenta/comportamento diferente?","SONOLÊNCIA/ALTERAÇÃO DO COMPORTAMENTO","SONOLÊNCIA OU ALTERAÇÃO DO COMPORTAMENTO"),
   AY("conv","Convulsão?","CONVULSÃO"),AY("cef","Dor de cabeça forte?","CEFALEIA INTENSA"),AY("hem","Galo/hematoma (não na testa)?","HEMATOMA EM REGIÃO ___ DO COURO CABELUDO","HEMATOMA DE COURO CABELUDO")],
  sync:v=>({mec:["queda de altura","atropelamento"].includes(v.mec)?"s":v.mec?"n":undefined, pc:sy(v,"pc"), vom:sy(v,"vom"), comport:sy(v,"son"), mental:v.son==="s"?"s":undefined, cef:sy(v,"cef"), hemat:sy(v,"hem")})},
 pconv:{q:"CRISE CONVULSIVA", f:1, ped:1, it:[AO("dur","Há quanto tempo",DUR_H),AO("tip","Tipo",[["generalizada","TÔNICO-CLÔNICA GENERALIZADA"],["focal","FOCAL (___)"]]),AO("tem","Duração",[["< 5 min","COM DURAÇÃO MENOR QUE 5 MINUTOS"],["5–15 min","COM DURAÇÃO DE 5 A 15 MINUTOS"],["> 15 min","COM DURAÇÃO MAIOR QUE 15 MINUTOS"]]),
   AO("num","Em 24 h",[["única","EPISÓDIO ÚNICO EM 24 HORAS"],["repetida","COM MAIS DE UM EPISÓDIO EM 24 HORAS"]]),AY("rec","Voltou ao normal?","COM RECUPERAÇÃO COMPLETA DA CONSCIÊNCIA",null,"c","SEM RECUPERAÇÃO COMPLETA DA CONSCIÊNCIA"),
   AY("feb","Febre?","FEBRE"),AY("men","Vômitos em jato, rigidez, manchas roxas?","SINAIS DE ALARME (___)","VÔMITOS EM JATO, RIGIDEZ DE NUCA OU PETÉQUIAS"),AY("tra","Trauma?","TRAUMA CRANIANO","TRAUMA","h"),
   AY("epi","Epilepsia conhecida?","EPILEPSIA EM USO DE ___","EPILEPSIA","h"),AY("pre","Convulsões febris antes?","CONVULSÕES FEBRIS PRÉVIAS","CONVULSÕES PRÉVIAS","h")],
  sync:v=>({febre:sy(v,"feb"), simples:v.tip==="focal"||v.tem==="> 15 min"||v.num==="repetida"||v.rec==="n"?"n":(v.tip==="generalizada"&&v.num==="única"&&v.rec==="s"?"s":undefined), meninge:sy(v,"men"), trauma:sy(v,"tra"), epi:sy(v,"epi")})},
 pexant:{q:"MANCHAS NA PELE", f:1, ped:1, it:[AO("dur","Há quanto tempo",DUR_D),AO("ini","Começaram",[["rosto","INICIADAS NA FACE"],["tronco","INICIADAS NO TRONCO"],["mãos/pés/boca","EM MÃOS, PÉS E BOCA"],["generalizadas","GENERALIZADAS"]]),
   AO("tip","Tipo",[["vermelhas planas","AVERMELHADAS"],["elevadas que coçam","ELEVADAS E PRURIGINOSAS, MIGRATÓRIAS"],["bolhas/vesículas","VESICULARES, EM VÁRIOS ESTÁGIOS"],["roxas que não somem","ARROXEADAS, QUE NÃO DESAPARECEM À DIGITOPRESSÃO"]]),
   AY("feb","Febre?","FEBRE"),AY("f5","Febre há 5 dias ou mais?","FEBRE HÁ 5 DIAS OU MAIS","FEBRE PROLONGADA","h"),AY("kaw","Olhos vermelhos, lábios rachados, mãos/pés inchados?","HIPEREMIA CONJUNTIVAL, LÁBIOS FISSURADOS E EDEMA DE EXTREMIDADES","ALTERAÇÕES DE MUCOSAS OU EXTREMIDADES"),
   AY("sar","Tosse, coriza e conjuntivite?","TOSSE, CORIZA E CONJUNTIVITE"),AY("gar","Dor de garganta?","ODINOFAGIA"),AY("med","Após remédio ou alimento?","INÍCIO APÓS ___ (MEDICAMENTO / ALIMENTO)","USO DE MEDICAMENTO NOVO","h"),
   AY("muc","Bolhas na boca/olhos/genitais ou pele descolando?","LESÕES EM MUCOSAS/DESCOLAMENTO CUTÂNEO","LESÕES EM MUCOSAS"),AY("pro","Prostrada?","PROSTRAÇÃO")],
  sync:v=>({petequias:v.tip==="roxas que não somem"&&v.feb==="s"?"s":undefined, kawa:v.f5==="s"&&v.kaw==="s"?"s":sy(v,"kaw"), sarampo:sy(v,"sar"), escarl:v.gar==="s"&&v.tip==="vermelhas planas"?"s":undefined, alerg:v.tip==="elevadas que coçam"?"s":undefined, mucosa:sy(v,"muc"), toxemia:sy(v,"pro"), varicela:v.tip==="bolhas/vesículas"?"s":undefined, maopeboca:v.ini==="mãos/pés/boca"?"s":undefined})},
 pabd:{q:"DOR ABDOMINAL", f:1, ped:1, it:[AO("dur","Há quanto tempo",DUR_D),AO("loc","Local",[["periumbilical","PERIUMBILICAL"],["FID","EM FOSSA ILÍACA DIREITA"],["difusa","DIFUSA"],["epigástrio","EM EPIGÁSTRIO"],["baixo ventre","EM BAIXO VENTRE"]]),AO("car","Tipo",[["cólica/crises","EM CÓLICA, EM CRISES"],["contínua","CONTÍNUA"]]),
   AY("mig","Começou no umbigo e foi para FID / dói ao pular?","COM MIGRAÇÃO PARA A FOSSA ILÍACA DIREITA E PIORA AO DEAMBULAR",null,"c"),AY("vom","Vômitos?","VÔMITOS"),AY("ver","Vômitos verdes?","VÔMITOS BILIOSOS"),AY("feb","Febre?","FEBRE"),
   AY("gel","Choro em crises, palidez ou fezes em geleia?","CHORO EM CRISES COM PALIDEZ/FEZES EM GELEIA","FEZES COM SANGUE"),AY("uri","Ardência para urinar?","DISÚRIA"),AY("tos","Tosse/cansaço?","TOSSE E CANSAÇO"),
   AY("int","Dias sem evacuar/fezes duras?","CONSTIPAÇÃO (ÚLTIMA EVACUAÇÃO HÁ ___ DIAS)","CONSTIPAÇÃO"),AY("tes","Dor no testículo/virilha?","DOR TESTICULAR","DOR TESTICULAR")],
  sync:v=>({migr:sy(v,"mig"), biliar:sy(v,"ver"), febre:sy(v,"feb"), invag:sy(v,"gel"), urin:sy(v,"uri"), resp:sy(v,"tos"), consti:sy(v,"int"), testic:sy(v,"tes")})}
};
// ---------- gerador do #S ----------
function spAnJoin(a){ return a.length<=1?(a[0]||""):a.slice(0,-1).join(", ")+" E "+a[a.length-1]; }
function spAnTexto(id,v){
  const Q=SP_ANAM[id]; if(!Q) return "";
  const fr=[], as=[], hi=[], ng=[];
  const sxA=spAn().sx;
  Q.it.forEach(it=>{ const x=v[it.k]; if(x==null||(Array.isArray(x)&&!x.length)) return; if(it.nt||(it.sx&&sxA&&sxA!==it.sx)) return;
    if(it.t==="o"){ const o=it.o.find(o=>o[0]===x); if(!o||o[1]==="—") return; (it.g==="a"?as:fr).push(o[1]); }
    else if(it.t==="m"){ const ts=x.map(s=>(it.o.find(o=>o[0]===s)||[])[1]).filter(t=>t&&t!=="—"); if(ts.length) fr.push(it.pre+spAnJoin(ts)); else if(x.length) fr.push("SEM IRRADIAÇÃO"); }
    else { if(x==="s") (it.g==="c"?fr:it.g==="h"?hi:as).push(it.p); else if(x==="n"){ if(it.g==="c"){ if(it.nc) fr.push(it.nc); } else ng.push(it.n); } } });
  const ped=!!Q.ped, intro=ped?"MÃE REFERE QUE A CRIANÇA APRESENTA ":"PACIENTE REFERE ";
  let t=intro+(Q.q?Q.q+(fr.length?" ":""):"")+fr.join(", ");
  if(as.length) t+=(fr.length||Q.q?", ":"")+(Q.f?"ASSOCIADA":"ASSOCIADO")+" A "+spAnJoin(as);
  t+=".";
  if(hi.length) t+=" REFERE "+spAnJoin(hi)+".";
  if(ng.length) t+=" NEGA "+spAnJoin(ng)+".";
  return t.replace(/\s+,/g,",").replace(/,\s*,/g,",");
}
function spAn(){ const p=SP(); if(!p.an) p.an={id:null,v:{},open:true,sGen:null}; return p.an; }
const spAnVis=(it,sx)=>!(it.sx&&sx&&sx!==it.sx);
function spAnAplica(){
  const p=SP(), a=spAn(); if(!a.id) return;
  const S=spAnTexto(a.id,a.v), wasGen=p.txt===p.gen;
  const i=p.txt.indexOf("#S:"), j=p.txt.indexOf("\n\n#O:");
  if(i>=0 && j>i){ p.txt=p.txt.slice(0,i)+"#S: "+S+p.txt.slice(j); } else p.txt="#S: "+S+"\n\n"+p.txt;
  { const ex=[]; SP_ANAM[a.id].it.forEach(it=>{ if(!it.nt) return; const x=a.v[it.k]; if(x==="s"&&it.p) ex.push(it.p); else if(x==="n"&&it.n) ex.push(it.n); });
    p.txt=p.txt.replace(/\n?EXAME DIRIGIDO:[^\n]*/g,"");
    if(ex.length){ const k=p.txt.indexOf("\n\n#A:"); const ln="\nEXAME DIRIGIDO: "+ex.join(", ")+".";
      p.txt = k>=0 ? p.txt.slice(0,k).replace(/\s*$/,"")+ln+p.txt.slice(k) : p.txt+ln; } }
  { const imp=(typeof spSintese==="function")?spSintese(a.id,a.v):[];
    p.txt=p.txt.replace(/IMPRESSÃO DA ANAMNESE:[^\n]*\n?/g,"");
    if(imp.length){ const ln="IMPRESSÃO DA ANAMNESE: "+imp.join(". ")+".";
      const k=p.txt.indexOf("#A:");
      if(k>=0){ const e=k+3; const rest=p.txt.slice(e).replace(/^[ \t]*/,""); p.txt=p.txt.slice(0,e)+" "+ln+(rest.startsWith("\n")?"":"\n")+rest; }
      else p.txt=p.txt.replace(/\s*$/,"")+"\n\n#A: "+ln; } }
  a.sGen=S; if(wasGen) p.gen="\u0000";
  // sincroniza o roteiro
  const Q=SP_ANAM[a.id]; if(Q.sync && SP_ROT[a.id]){ const r=spRot(); if(r.id===a.id){ const A=r.A[a.id]||(r.A[a.id]={}); const sy=Q.sync(a.v); Object.entries(sy).forEach(([k,x])=>{ if(x) A[k]=x; }); } }
}
// ===== BLOCO 10 — MODO PLANTÃO =====
function spPlantao(){ try{ const v=localStorage.getItem("rr_plantao"); return v===null?true:v==="1"; }catch(_){ return true; } }
function spAlarme(id,it){ const R=SP_RAC[id]; if(!R||!R.w[it.k]) return false; const w=R.w[it.k]; const ks=Object.keys(w.hs||{}).concat(Object.values(w.ho||{}).flatMap(o=>Object.keys(o||{}))); return ks.some(h=>R.H[h]&&R.H[h][2]&&((w.hs||{})[h]>=3||Object.values(w.ho||{}).some(o=>(o||{})[h]>=3))); }
function spOrdem(id,its){ if(!spPlantao()) return its; return its.filter(it=>spAlarme(id,it)).concat(its.filter(it=>!spAlarme(id,it))); }
const SP_AN_MOD={torax:["sca","dtat","tep","ptx","fcostela"],disp:["asma","dpoc","pac","ic","eap","tep","anafil","ptx"],deficit:["avc","ait","bell","delirium","hipogli"],cef:["enxaq","ceften","mening","emerha"],tont:["vppb","neurite","avc","sincope"],sincope:["sincope","bradi","fa","hipogli"],
 tce:["tce","politrauma","fnasal","fcc"],membro:["entorse","ftorn","ejoelho","fradio","escaf","epunho","fmetac","dedo","luxombro","fclav","fumero","fcotov","ffemur","fpe","contusao","fcc","femao"],
 abd:["abd","apend","colec","colbil","pancr","divert","obstr","perfur","hernia","isquemia","dispep","drge","const","ectop","dip","torcaoo","dismen"],diar:["geca","disent","hda","hiperem","intox"],uro:["cist","pielo","uretero","retur","itugest","orquiep","torcaot"],
 palp:["fa","tsv","bradi","ansied"],pa:["urgha","emerha","gestpa","eap"],febre:["sepse","dengue","lepto","maculosa","hanta","chik","gripe","pac","pielo","mening"],garg:["ivas","gripe","faring","sinus","omaad","otext","bronqa","epistaxe"],
 pele:["urtic","anafil","celul","absc","zoster","herpes","escab","inseto","pediab","sifilis","mord","queim","aranha","escorp","ofidico"],lomb:["lomb","ciatic","cauda","uretero","cerv","mialgia"],olho:["conj","glauc","ceocular"],
 pfebre:["pfssl","plact","pitu","pdengue","pvaric","pmpb","pescarl"],presp:["pivas","pbronq","pasma","ppneu","pcrupe","pcoque","pcorpo"],pgarg:["pfaring","pestom","pescarl","pmpb"],pouvido:["poma"],pgeca:["pgeca","pinvag","papend","pconst"],pabd:["papend","pinvag","pconst","pgeca","pitu"],
 pconv:["pconv"],ptce:["ptce","pqueim","ppronac"],pexant:["pexant","pvaric","pmpb","pescarl","pimpet","panafil","pfralda","ppiolho"],pchoro:["pcolica","pinvag","poma","pitu","pmonil"]};
const SP_TOP={ad:["ivas","faring","geca","cist","lomb","enxaq","asma","uretero","entorse","fcc","urgha","urtic","omaad","conj","dispep"],ped:["pivas","poma","pfaring","pgeca","pbronq","pasma","pfssl","pitu","pconj","pimpet","pexant","pconst","ptce","pcrupe","pestom"]};
function spTop15(){ const ped=spPed(), fav=spLS("rr_fav",[]).filter(id=>{ const m=spModelo(id); return m&&!!m.ped===ped; }); const base=SP_TOP[ped?"ped":"ad"]; return fav.concat(base.filter(id=>!fav.includes(id))).slice(0,15).map(spModelo).filter(Boolean); }
function spTopH(){ const p=SP(); return `<div class="spcard sptop15"><div class="sptop"><b>Meus 15 do plantão</b><span class="spd" style="margin:0">1 toque = atendimento pronto · a ☆ na lista troca os seus</span></div><div class="sptopg">${spTop15().map(m=>`<button class="${p.mod===m.id?"on":""}" data-spmod="${m.id}">${esc(m.n.replace(/\s*\(.*?\)\s*/g," ").trim())}</button>`).join("")}</div></div>`; }
function spSugH(id){ const L=(SP_AN_MOD[id]||[]).map(spModelo).filter(m=>m&&!!m.ped===spPed()); if(!L.length) return ""; const p=SP();
  return `<div class="spsugm"><span>Modelo:</span>${L.map(m=>`<button class="${p.mod===m.id?"on":""}" data-spsugm="${m.id}">${esc(m.n)}</button>`).join("")}</div>`; }
function spFechar(){ const p=S.sp, ta=$("#sptx"); if(ta) p.txt=ta.value;
  if(!(S.rx.paciente||"").trim()){ const n=$("#spPac"); toast("Digite o nome do paciente"); if(n) n.focus(); return; }
  if(spCopiar()===false) return;
  const m=spModelo(p.mod), msg=["Evolução copiada"];
  if(m && SP_RX[m.id] && p.rxFeito!==m.id){ const antes=S.rx.itens.length; spGerarRx("add"); if(S.rx.itens.length>antes) msg.push(`${S.rx.itens.length-antes} remédio(s) na receita`); }
  if((p.aj||{}).atest){ S.dc.tipo="atestado"; try{ dcStore.set("rr2_dc",S.dc); }catch(_){} msg.push("atestado aberto"); save(); go("docs"); }
  else if(S.rx.itens.length){ save(); go("receita"); }
  toast(msg.join(" · ")); }
function spAreas(ped){
  return ped ? [["Febre",["pfebre"]],["Respiratório",["presp","pgarg","pouvido"]],["Abdome / vômitos",["pgeca","pabd"]],["Convulsão",["pconv"]],["Trauma",["ptce"]],["Pele / exantema",["pexant"]],["Lactente irritado",["pchoro"]]]
  : [["Dor torácica",["torax"]],["Dispneia",["disp"]],["Neurológico",["deficit","cef","tont","sincope"]],["Trauma",["tce","membro"]],["Abdome",["abd","diar","uro"]],["Cardiovascular",["palp","pa"]],["Febre / infecção",["febre","garg","pele"]],["Outros",["lomb","olho"]]];
}
function spAnH(){
  const p=SP(), a=spAn(), ped=spPed();
  const qs=Object.entries(SP_ANAM).filter(([,Q])=>!!Q.ped===ped);
  const nome=k=>SP_ROT[k]?SP_ROT[k].n:((SP_ANAM[k]&&SP_ANAM[k].nome)||k);
  if(a.id && !!(SP_ANAM[a.id]||{}).ped!==ped) a.id=null;
  const Q=a.id&&SP_ANAM[a.id];
  const RC=Q&&typeof spRacCalc==="function"&&SP_RAC[a.id]?spRacCalc(a.id,a.v):null, NB=RC?spRacNBQ(a.id,RC):[], nbk=NB.map(n=>n.it.k);
  const kcur=(()=>{ if(!Q||!spPlantao()) return null; const f=spOrdem(a.id,Q.it.filter(it=>!it.nt)).concat(Q.it.filter(it=>it.nt)).find(it=>it.t==="y"&&spAnVis(it,a.sx)&&a.v[it.k]==null); return f?f.k:null; })();
  const row=it=>{ const x=a.v[it.k];
    const btn=(val,lab,cls="")=>`<button class="${cls} ${it.t==="m"?((x||[]).includes(val)?"on":""):(x===val?"on":"")}" data-span="${it.k}|${esc(val)}">${esc(lab)}</button>`;
    const opts = it.t==="y" ? btn("s","Sim","s")+btn("n","Não","n") : it.o.map(o=>btn(o[0],o[0])).join("");
    if(!spAnVis(it,a.sx)) return "";
    return `<div id="spanr-${it.k}" class="spanr ${it.t==="y"?"yn":"op"} ${it.k===kcur?"kcur":""} ${it.nt?"ex":""} ${nbk.includes(it.k)?"nbq":""} ${x!=null&&(!Array.isArray(x)||x.length)?"ok":""}"><span class="spanq">${it.nt?`<i class="spanex">exame</i>`:""}${spPlantao()&&!it.nt&&spAlarme(a.id,it)?`<b class="spalm">⚠</b> `:""}${esc(it.q)}</span><span class="spano ${it.t==="y"?"yn":""}">${opts}</span>${RC&&!spPlantao()?spRacPerg(a.id,it,x,RC):""}</div>`; };
  return `<details class="spcard spanc ${spPlantao()?"plant":""}" data-spanopen ${a.open!==false?"open":""}><summary class="sptop"><b>Anamnese por cliques</b><span class="spd" style="margin:0">${Q?"toque nas respostas — o #S se escreve sozinho":"escolha a queixa"}</span></summary>
    ${(()=>{ const ar=spAreas(ped).filter(g=>g[1].some(k=>SP_ANAM[k]));
      const cur=a.area && ar.find(g=>g[0]===a.area) ? a.area : ((ar.find(g=>g[1].includes(a.id))||[])[0]||null);
      const g=ar.find(x=>x[0]===cur);
      return `<div class="spanqx">${ar.map(([n,ks])=>{ const one=ks.filter(k=>SP_ANAM[k]); return one.length===1
          ? `<button class="${a.id===one[0]?"on":""}" data-spanq="${one[0]}" data-spar="${esc(n)}">${esc(n)}</button>`
          : `<button class="${cur===n?"on":""}" data-spar="${esc(n)}">${esc(n)} ▾</button>`; }).join("")}</div>
        ${g&&g[1].filter(k=>SP_ANAM[k]).length>1?`<div class="spanqx" style="margin-top:6px;padding-left:10px;border-left:2px solid #8b5cf6">${g[1].filter(k=>SP_ANAM[k]).map(k=>`<button class="${a.id===k?"on":""}" data-spanq="${k}">${esc(nome(k))}</button>`).join("")}</div>`:""}`; })()}
    ${Q?spSugH(a.id):""}
    ${Q&&!Q.ped?spAnPac():""}
    ${Q?`<div class="spanstk"><div class="spanprev"><b>#S gerado:</b> ${esc(spAnTexto(a.id,a.v))}</div>${(()=>{ const im=(typeof spSintese==="function")?spSintese(a.id,a.v):[]; return im.length?`<div class="spanprev" style="max-height:150px;background:#1b1535;color:#ede9fe;border-top:1px solid #8b5cf666;border-bottom:1px solid #8b5cf666;font-family:inherit;font-size:13px"><b>Impressão automática (vai para o #A):</b><br>${im.map(t=>"• "+esc(t)).join("<br>")}</div>`:""; })()}${RC?spRacNBQH(NB):""}</div><div class="spanl">${spOrdem(a.id,Q.it.filter(it=>!it.nt)).map(row).join("")}${Q.it.some(it=>it.nt)?`<div class="spanexh">Exame físico dirigido <span>entra no #O como "EXAME DIRIGIDO"</span></div>`+Q.it.filter(it=>it.nt).map(row).join(""):""}</div><div class="spbtns" style="margin-top:8px"><button id="spanLimpa">Limpar respostas</button><span class="spd" style="margin:0">Só o que você tocar entra no texto: Sim vai para "refere/associada a", Não vai para "nega".</span></div>`:""}
  </details>`;
}

// bloco do paciente (idade, sexo, SSVV) — usado pelo raciocínio e pelas calculadoras
function spAnPac(){
  const a=spAn(), d=spDec(), sv=SP().sv||{};
  const vt=[["PA",sv.pa],["FC",sv.fc],["FR",sv.fr],["SpO₂",sv.sat],["Tax",sv.tax]];
  const falta=vt.filter(([,v])=>!(v||"").trim()).map(([n])=>n);
  return `<div class="spanpac"><label>Idade <input id="spanid" inputmode="numeric" value="${esc(d.id||"")}" placeholder="anos"></label>
    <span class="spanpsx">Sexo <button class="${a.sx==="M"?"on":""}" data-spsx="M">Masculino</button><button class="${a.sx==="F"?"on":""}" data-spsx="F">Feminino</button></span>
    <span class="spd" style="margin:0">${vt.map(([n,v])=>`${n} ${esc((v||"").trim()||"—")}`).join(" · ")}${falta.length?` <b class="spanpf">· preencha os sinais vitais no exame físico: o raciocínio usa FC, FR, SpO₂, PA e Tax</b>`:""}</span></div>`;
}

// ===== RACIOCÍNIO CLÍNICO =====
// Pontuação heurística (não é probabilidade): prior + respostas + idade/sexo/SSVV; achados correlacionados (cg) têm teto (cap).
// Exclusão de causa grave SÓ por regra validada completa e negativa (PERC, Ottawa HSA). "Pesa contra" nunca exclui.
// H = {hip:[nome, prior, não-pode-passar, sexo]} · w[item] = {por, s, n, wo, hs, hn, ho, cg} · ex = [exame, regra(c,v,x,rg), porque pedir, porque não, fonte]
const SP_RAC = {
 torax:{ cap:{tip:4,aut:2}, reg:["HEART","ADD","PERC","WELLS"],
  H:{sca:["Síndrome coronariana aguda",1,1],dis:["Dissecção de aorta",0,1],tep:["TEP",0,1],ptx:["Pneumotórax",0,1],peri:["Pericardite",0],pnm:["Pneumonia",0],eso:["DRGE / espasmo esofágico",0],ost:["Osteomuscular",0],ans:["Ansiedade (diagnóstico de exclusão)",0]},
  dm(x,add,al){ const {id,V}=x, v=x.v;
   if(id!=null){ if(id>=65) add("sca",2,"idade ≥ 65"); else if(id>=45) add("sca",1,"idade 45–64"); else if(id<30&&v.coc!=="s") add("sca",-1,"idade < 30"); }
   if(V.fc!=null&&V.fc>=100) add("tep",1,"FC ≥ 100");
   if(V.sat!=null&&V.sat<95){ add("tep",1,"SpO₂ < 95%"); add("ptx",1,"SpO₂ < 95%"); add("pnm",1,"SpO₂ < 95%"); }
   if(V.tax!=null&&V.tax>=37.8&&v.feb!=="s"){ add("pnm",1,"Tax ≥ 37,8"); add("peri",1,"Tax ≥ 37,8"); }
   if(V.pas!=null&&V.pas<90){ al.push("Hipotensão (PAS < 90): pense em IAM extenso, TEP maciço, dissecção, tamponamento — estabilize e monitorize antes de investigar."); add("dis",1,"hipotensão"); add("tep",1,"hipotensão"); } },
  w:{
   dur:{por:"O tempo define a janela: dor > 20 min com supra de ST = reperfusão; e a troponina depende do tempo desde o início da dor.",wo:{"< 1 h":"Troponina pode ainda estar normal — uma dosagem negativa precoce NÃO exclui IAM; repetir.","2 h":"Troponina de alta sensibilidade já começa a subir; repetir em 1–3 h.","dias":"Dor contínua há dias com ECG normal torna IAM agudo menos provável, mas angina instável ainda é possível."},ho:{"dias":{sca:-1,ost:1}}},
   loc:{cg:"tip",por:"A dor isquêmica é retroesternal e difusa (o paciente mostra com a mão espalmada); dor apontada com um dedo raramente é cardíaca.",wo:{"retroesternal":"Compatível com SCA e com causas esofágicas.","hemitórax D":"Dor lateral sugere pleura, parede torácica ou pulmão.","hemitórax E":"Dor lateral sugere pleura, parede ou pulmão; não exclui SCA."},ho:{"retroesternal":{sca:1,eso:1},"precordial":{sca:1},"hemitórax D":{tep:1,ptx:1,pnm:1,ost:1},"hemitórax E":{tep:1,ptx:1,pnm:1,ost:1}}},
   car:{cg:"tip",por:"É a pergunta com mais peso: o tipo da dor muda a probabilidade de SCA e identifica a dissecção.",wo:{"aperto":"Dor anginosa típica: aumenta a probabilidade de SCA.","peso":"Dor anginosa típica: aumenta a probabilidade de SCA.","queimação":"Pode ser SCA (sobretudo idosos/diabéticos) ou esofágica — não descarte isquemia pela queimação.","pontada":"Pontada reduz a probabilidade de SCA e favorece pleura/parede.","lancinante":"Súbita e lancinante = dissecção até prova em contrário: não dar AAS/anticoagulante antes da imagem."},ho:{"aperto":{sca:2},"peso":{sca:2},"queimação":{sca:1,eso:2},"pontada":{sca:-1,ost:1,tep:1,ptx:1,peri:1},"lancinante":{dis:3}}},
   int:{por:"A intensidade NÃO diferencia causa grave de benigna; serve para analgesia e para acompanhar a resposta.",wo:{}},
   irr:{cg:"tip",por:"Irradiação para os braços (sobretudo ambos ou o direito), mandíbula ou pescoço aumenta a chance de IAM; para o dorso, lembra dissecção.",wo:{"braço E":"Aumenta a probabilidade de IAM.","braço D":"Irradiação para o braço direito é um dos dados mais fortes para IAM.","mandíbula":"Típico de isquemia.","dorso":"Pense em dissecção (e pancreatite/esofágica)."},ho:{"braço E":{sca:1},"braço D":{sca:2},"mandíbula":{sca:1},"pescoço":{sca:1},"dorso":{dis:2}}},
   fat:{cg:"tip",por:"Esforço = isquemia por demanda; piora ao respirar = pleura/pericárdio; piora ao palpar/mover = parede.",wo:{"esforço":"Padrão anginoso: aumenta a probabilidade de SCA.","repouso":"SCA também ocorre em repouso (angina instável/IAM): não reduz o risco.","respirar":"Dor pleurítica: TEP, pneumonia, pneumotórax ou pericardite.","movimento":"Favorece osteomuscular — mas só conclua com ECG normal e sem outros achados (dor reprodutível não exclui SCA)."},ho:{"esforço":{sca:2},"respirar":{tep:1,ptx:1,peri:1,pnm:1,sca:-1},"movimento":{ost:2,sca:-1}}},
   sud:{cg:"aut",por:"Sintoma autonômico: em dor torácica, sudorese é um dos achados que mais aumentam a chance de IAM.",s:"Aumenta a probabilidade de IAM — priorize ECG e monitorização.",n:"A ausência não exclui SCA.",hs:{sca:2}},
   nau:{cg:"aut",por:"Náuseas/vômitos acompanham IAM (sobretudo de parede inferior).",s:"Soma a favor de SCA (correlacionado com sudorese: não somam em dobro).",n:"Não muda muito o raciocínio.",hs:{sca:1}},
   disp:{por:"Dispneia associada pode ser equivalente isquêmico, ou apontar TEP/pneumotórax.",s:"SCA, TEP e pneumotórax sobem; olhe SpO₂ e ausculta.",n:"Pesa contra TEP e pneumotórax (não exclui).",hs:{sca:1,tep:1,ptx:1},hn:{tep:-1,ptx:-1}},
   sinc:{por:"Síncope com dor torácica é sinal de gravidade: arritmia, TEP maciço, dissecção, estenose aórtica.",s:"Gravidade: monitorização imediata; pense em TEP, dissecção e arritmia.",n:"—",hs:{dis:1,tep:1,sca:1}},
   palp:{cg:"aut",por:"Palpitações sugerem arritmia, que pode causar ou acompanhar isquemia.",s:"ECG e monitorização para arritmia.",n:"—",hs:{}},
   feb:{por:"Febre e tosse apontam para causa infecciosa (pneumonia, pleurite, pericardite viral).",s:"Pneumonia e pericardite sobem — RX de tórax.",n:"Pesa contra causas infecciosas.",hs:{pnm:2,peri:1},hn:{pnm:-1}},
   incl:{por:"Melhora ao inclinar o tronco para frente (e piora deitado) é característica da pericardite.",s:"Pericardite sobe: procure atrito e supra difuso com infra de PR no ECG.",n:"Pesa contra pericardite.",hs:{peri:3},hn:{peri:-1}},
   hemo:{por:"Hemoptise é critério do Wells e do PERC.",s:"TEP sobe (pense também em pneumonia, TB, neoplasia).",n:"Um critério do PERC a menos.",hs:{tep:2,pnm:1}},
   tvp:{por:"Sinais de TVP valem 3 pontos no Wells — o item de maior peso.",s:"TEP sobe muito: Wells provavelmente > 4.",n:"Um critério do PERC a menos.",hs:{tep:3}},
   tep:{por:"Imobilização, cirurgia/trauma recente e TVP/TEP prévio entram no Wells e no PERC.",s:"TEP sobe: calcule Wells.",n:"Um critério do PERC a menos — TEP só é excluído com o PERC inteiro negativo.",hs:{tep:2},hn:{tep:-1}},
   est:{por:"Estrogênio (ACO, TRH) é critério do PERC.",s:"PERC positivo: TEP não pode ser excluído clinicamente.",n:"Um critério do PERC a menos.",hs:{tep:1}},
   aor:{por:"Doença de aorta, Marfan, valvopatia ou cirurgia aórtica = condição de alto risco do ADD-RS.",s:"Dissecção sobe (1 ponto no ADD-RS).",n:"—",hs:{dis:2}},
   fr:{por:"Fatores de risco aumentam a probabilidade pré-teste de SCA e entram no HEART (DAC prévia pesa mais).",s:"SCA sobe — some ao HEART.",n:"Reduz a probabilidade pré-teste, mas não exclui SCA em quem tem dor típica.",hs:{sca:1},hn:{sca:-1}},
   prev:{por:"Dor igual a uma angina já diagnosticada é muito sugestiva de SCA.",s:"Se os episódios prévios eram angina/IAM, SCA sobe.",n:"Primeiro episódio: não reduz risco.",hs:{sca:1}},
   coc:{por:"Cocaína causa vasoespasmo, IAM e dissecção em jovens e muda o tratamento (benzodiazepínico; evitar betabloqueador).",s:"SCA/dissecção sobem; trate a toxicidade simpática.",n:"—",hs:{sca:1,dis:1}},
   pul:{por:"Achado de exame do ADD-RS: déficit de pulso, diferença de PAS > 20 mmHg entre os braços ou déficit focal.",s:"Dissecção sobe muito (ADD-RS).",n:"Um critério do ADD-RS a menos (ausente em boa parte das dissecções).",hs:{dis:3}}},
  ex:[["ECG em até 10 minutos",(c,v,x,rg)=>"p","Toda dor torácica não traumática: rápido, barato e define reperfusão (supra de ST).","","SBC 2021; AHA/ACC Dor torácica 2021"],
   ["Troponina (0 h e repetida)",(c,v,x,rg)=>c.sca>=3?"p":(c.sca<=0&&c.ost>=2?"n":"c"),"SCA possível: necessária para IAM sem supra; repetir conforme o tempo de dor (1–3 h na alta sensibilidade).","Dor reprodutível, sem fatores de risco, ECG normal e HEART baixo: troponina não mudaria a conduta.","ESC SCA 2023; SBC 2021"],
   ["RX de tórax",(c,v,x,rg)=>(c.pnm>=2||c.ptx>=2||c.dis>=3||c.peri>=3)?"p":"c","Diferenciais pulmonares (pneumonia, pneumotórax), mediastino alargado (dissecção), congestão.","","AHA/ACC Dor torácica 2021"],
   ["D-dímero (TEP)",(c,v,x,rg)=>rg.PERC&&rg.PERC.cor==="g"?"n":(rg.WELLS&&rg.WELLS.alto?"n":(c.tep>=2?"p":"n")),"TEP improvável pelo Wells com PERC positivo: D-dímero negativo exclui (corte ajustado à idade se > 50: idade × 10).","PERC negativo (TEP excluído clinicamente), sem suspeita de TEP (falso-positivo leva a angioTC desnecessária) ou Wells > 4 (vá direto à angioTC).","ESC TEP 2019; Kline 2004 (PERC); ADJUST-PE"],
   ["AngioTC de tórax (TEP)",(c,v,x,rg)=>(rg.WELLS&&rg.WELLS.alto)||c.tep>=5?"p":null,"TEP provável (Wells > 4): exame diagnóstico; anticoagular enquanto aguarda se sem contraindicação.","","ESC TEP 2019"],
   ["AngioTC de aorta",(c,v,x,rg)=>(rg.ADD&&rg.ADD.val>=2)?"p":(rg.ADD&&rg.ADD.val===1&&c.dis>=2?"c":null),"ADD-RS ≥ 2 (ou 1 com D-dímero ≥ 500): imagem antes de qualquer antiagregante/anticoagulante.","","ESC Aorta 2024; ADvISED (Nazerian 2018)"],
   ["Hemograma, eletrólitos, creatinina, coagulograma",(c,v,x,rg)=>(c.sca>=4||c.dis>=3||c.tep>=4)?"p":"c","Antes de anticoagular/contraste e para diferenciais (anemia, hipocalemia).","",""],
   ["Ecocardiograma à beira-leito",(c,v,x,rg)=>(c.peri>=3||c.dis>=3||c.tep>=4||(x.V.pas!=null&&x.V.pas<90))?"c":null,"Derrame/tamponamento, disfunção de VD (TEP), dilatação de aorta, hipotensão sem causa.","","ESC 2019/2024"]]},
 abd:{ cap:{gi:2}, reg:["ALVARADO"],
  H:{apd:["Apendicite",0],bil:["Doença biliar (cólica/colecistite/colangite)",0],pan:["Pancreatite",0],obs:["Obstrução intestinal",0,1],ect:["Gravidez ectópica",0,1,"F"],hda:["Hemorragia digestiva",0,1],gec:["Gastroenterite",1],dis:["Dispepsia / gastrite / DRGE",1],ren:["Cólica renal / ITU",0],iam:["IAM de parede inferior",0,1],div:["Diverticulite",0],isq:["Isquemia mesentérica / aneurisma de aorta",0,1]},
  dm(x,add,al){ const {id,sx,V}=x, v=x.v;
   if(sx==="F"&&(id==null||(id>=10&&id<=55))) add("ect",1,"mulher em idade fértil");
   if(sx==="F"&&id!=null&&id>55) add("ect",-9,"pós-menopausa");
   if(id!=null){ if(id>=65){ ["isq","div","obs","bil"].forEach(h=>add(h,1,"idade ≥ 65")); al.push("Idoso (≥ 65): apresentação atípica, febre e leucocitose podem faltar e a mortalidade do abdome agudo é maior — limiar baixo para laboratório e TC."); }
     if(id>=50){ add("iam",1,"idade ≥ 50"); add("isq",1,"idade ≥ 50"); } if(id<40){ add("div",-1,"idade < 40"); add("isq",-1,"idade < 40"); } }
   if(V.tax!=null&&V.tax>=37.8&&v.feb!=="s") ["apd","bil","div"].forEach(h=>add(h,1,"Tax ≥ 37,8"));
   if((V.pas!=null&&V.pas<90)||(V.fc!=null&&V.fc>110)){ al.push("Instabilidade (PAS < 90 ou FC > 110): pense em HDA, aneurisma roto, ectópica rota, perfuração, isquemia — 2 acessos, volume, Hb, tipagem."); add("hda",1,"instabilidade"); add("isq",1,"instabilidade"); add("ect",1,"instabilidade"); } },
  w:{
   dur:{por:"Dor aguda (< 48 h) e progressiva sugere causa cirúrgica; dor crônica/intermitente favorece causas funcionais e pépticas.",wo:{"horas":"Quadros cirúrgicos começam assim: reavaliar a evolução.","> 14 d":"Dor há semanas: abdome agudo cirúrgico menos provável; pense em péptica, biliar recorrente, neoplasia."},ho:{"> 14 d":{apd:-1,obs:-1,dis:1}}},
   loc:{por:"A localização é o melhor mapa inicial: cada quadrante tem seus suspeitos.",wo:{"epigástrio":"Péptica, pancreatite, biliar — e IAM inferior (ECG se ≥ 50 anos ou fatores de risco).","HCD":"Biliar até prova em contrário (Murphy, USG).","periumbilical":"Início da apendicite, obstrução, gastroenterite; em idoso com FA, isquemia mesentérica.","FID":"Apendicite; na mulher, ovário/ectópica.","FIE":"Diverticulite (> 40 anos); na mulher, causas ginecológicas.","hipogástrio":"ITU, retenção, causas ginecológicas.","flanco/lombar":"Cólica renal, pielonefrite; > 50 anos excluir aneurisma.","difusa":"Gastroenterite, obstrução, peritonite difusa, isquemia."},ho:{"epigástrio":{dis:2,pan:1,iam:1,bil:1},"HCD":{bil:3},"periumbilical":{apd:1,obs:1,gec:1,isq:1},"FID":{apd:2,ect:1},"FIE":{div:2},"hipogástrio":{ren:1,ect:1},"flanco/lombar":{ren:2,isq:1},"difusa":{gec:1,obs:1,isq:1}}},
   car:{por:"Cólica = víscera oca (intestino, vias biliares, ureter); contínua = inflamação/peritônio; em faixa = pancreatite.",wo:{"cólica":"Víscera oca: obstrução, cólica biliar ou renal, gastroenterite.","contínua":"Processo inflamatório (apendicite, colecistite, diverticulite).","queimação":"Péptica/DRGE.","em faixa":"Muito sugestivo de pancreatite: dosar lipase."},ho:{"cólica":{obs:1,ren:1,bil:1,gec:1},"contínua":{apd:1,bil:1,div:1},"queimação":{dis:2},"em faixa":{pan:3}}},
   int:{por:"Dor intensa desproporcional ao exame em idoso/FA é o sinal clássico de isquemia mesentérica.",wo:{"forte":"Se o exame for pobre e o paciente idoso/vasculopata, pense em isquemia mesentérica ou aneurisma."},ho:{}},
   migr:{por:"A migração da dor do umbigo para a FID é o dado de história mais específico de apendicite (1 ponto no Alvarado).",s:"Apendicite sobe.",n:"Pesa contra apendicite (apêndice retrocecal/pélvico pode não migrar).",hs:{apd:3},hn:{apd:-1}},
   gord:{por:"Dor após refeição gordurosa é típica de origem biliar.",s:"Doença biliar sobe — Murphy e USG.",n:"—",hs:{bil:2}},
   nau:{cg:"gi",por:"Náusea acompanha quase todas as causas; náusea/vômito vale 1 ponto no Alvarado.",s:"Soma pouco (correlacionada com vômitos e anorexia: não somam em dobro).",n:"—",hs:{apd:1}},
   anor:{cg:"gi",por:"Anorexia vale 1 ponto no Alvarado e está presente na maioria das apendicites.",s:"Apendicite sobe.",n:"Pesa contra apendicite (não exclui).",hs:{apd:1},hn:{apd:-1}},
   vom:{cg:"gi",por:"Vômitos precoces e intensos sugerem obstrução alta, pancreatite ou gastroenterite.",s:"Obstrução, pancreatite e gastroenterite sobem; avalie hidratação.",n:"—",hs:{obs:1,pan:1,gec:1,apd:1}},
   feb:{por:"Febre indica processo inflamatório/infeccioso: colecistite, apendicite, diverticulite, pielonefrite.",s:"Causas inflamatórias sobem; com icterícia = colangite.",n:"Cólica biliar simples e causas não inflamatórias ficam mais prováveis.",hs:{apd:1,bil:1,div:1,ren:1}},
   diar:{por:"Diarreia com vômitos e dor difusa sugere gastroenterite; apendicite pélvica também pode dar diarreia.",s:"Gastroenterite sobe.",n:"—",hs:{gec:2,apd:-1}},
   par:{por:"Parada de gases e fezes com distensão = obstrução intestinal.",s:"Obstrução sobe: RX/TC; procure hérnias e cicatrizes.",n:"Pesa contra obstrução.",hs:{obs:3},hn:{obs:-1}},
   sang:{por:"Sangramento digestivo muda a prioridade: estabilizar, Hb, EDA.",s:"HDA: 2 acessos, Hb, tipagem, IBP EV.",n:"—",hs:{hda:4}},
   ict:{por:"Icterícia/colúria = obstrução biliar ou hepatite; com febre = colangite (urgência).",s:"Via biliar sobe; febre associada = colangite.",n:"—",hs:{bil:2}},
   uri:{por:"Sintomas urinários desviam para ITU/cálculo — mas apendicite pélvica também irrita a bexiga.",s:"Causa urinária sobe: EAS.",n:"—",hs:{ren:2}},
   atr:{por:"Mulher em idade fértil com dor abdominal: gravidez ectópica é a causa que mata se não for lembrada.",s:"Ectópica no topo: β-hCG e USG transvaginal já.",n:"Mesmo assim, peça β-hCG — a anamnese menstrual não é confiável.",hs:{ect:4}},
   aine:{por:"AINE e álcool causam gastrite/úlcera (dor e sangramento); álcool causa pancreatite.",s:"Péptica, HDA e pancreatite sobem.",n:"—",hs:{dis:1,hda:1,pan:1}},
   vas:{por:"FA, vasculopatia e aneurisma conhecidos são o substrato da isquemia mesentérica e do aneurisma roto.",s:"Isquemia mesentérica/aneurisma sobem: angioTC se dor intensa.",n:"—",hs:{isq:3}},
   fidx:{por:"Dor à palpação em FID vale 2 pontos no Alvarado.",s:"Apendicite sobe.",n:"Pesa contra apendicite.",hs:{apd:2},hn:{apd:-1}},
   blu:{por:"Descompressão dolorosa = irritação peritoneal (1 ponto no Alvarado).",s:"Peritonite: abdome cirúrgico até prova em contrário.",n:"—",hs:{apd:1,div:1}},
   desp:{por:"Dor intensa com abdome flácido e pouco doloroso é o sinal clássico da isquemia mesentérica.",s:"Isquemia mesentérica sobe muito: lactato e angioTC.",n:"—",hs:{isq:3}}},
  ex:[["β-hCG",(c,v,x)=>x.sx==="M"||(x.id!=null&&(x.id<10||x.id>55))?null:"p","Mulher em idade fértil com dor abdominal: exclui ectópica antes de qualquer outro raciocínio (e define se pode TC/medicações).","","ACOG; ACR Appropriateness Criteria"],
   ["Hemograma e PCR",(c,v,x,rg)=>(c.apd>=2||c.bil>=3||c.div>=2||c.pan>=2||(x.id!=null&&x.id>=65))?"p":(c.dis>=2&&c.apd<=0?"n":"c"),"Suspeita inflamatória (leucocitose entra no Alvarado) ou idoso.","Dispepsia típica em jovem: não muda a conduta.","WSES 2020; Alvarado 1986"],
   ["Lipase",(c,v)=>c.pan>=2?"p":(c.pan<=0?"n":"c"),"Dor em faixa/epigástrica intensa, etilismo ou litíase: > 3× LSN confirma pancreatite.","Sem suspeita de pancreatite: evita achados inespecíficos.","Atlanta revisado 2012"],
   ["TGO/TGP, bilirrubinas, FA/GGT",(c,v)=>c.bil>=2?"p":null,"Suspeita biliar: diferencia cólica, coledocolitíase/colangite e hepatite.","","Tokyo Guidelines 2018"],
   ["EAS",(c,v)=>c.ren>=1||c.apd>=2?"p":"c","Sintomas urinários/flanco; leucocitúria leve também ocorre na apendicite.","",""],
   ["Lactato",(c,v)=>c.isq>=3?"p":null,"Suspeita de isquemia mesentérica (normal não exclui).","","ESVS 2017"],
   ["USG de abdome / transvaginal",(c,v,x)=>(c.bil>=2||c.ect>=2||(c.apd>=2&&(x.sx==="F"||(x.id!=null&&x.id<30))))?"p":null,"Biliar (vesícula), ginecológico (ectópica/torção), apendicite em jovem/gestante.","","ACR; WSES 2020"],
   ["TC de abdome",(c,v,x,rg)=>(c.obs>=3||c.div>=3||c.isq>=3||(rg.ALVARADO&&rg.ALVARADO.mid&&c.apd>=2)||(x.id!=null&&x.id>=65&&(c.obs>=2||c.div>=2||c.apd>=2)))?"p":null,"Obstrução, diverticulite, isquemia (angioTC), Alvarado intermediário em adulto, idoso.","","ACR Appropriateness Criteria"],
   ["RX de abdome / tórax em pé",(c,v)=>c.obs>=3?"c":null,"Níveis hidroaéreos (obstrução), pneumoperitônio — TC é superior quando disponível.","",""],
   ["ECG",(c,v)=>c.iam>=2?"p":(c.iam>=1?"c":null),"Dor epigástrica em ≥ 50 anos ou com fatores de risco: IAM inferior se apresenta assim.","",""]]},
 disp:{ cap:{ic:4}, reg:["PERC","WELLS","CRB65"],
  H:{pnm:["Pneumonia",0],bro:["Asma / DPOC (broncoespasmo)",0],ic:["IC descompensada",0],tep:["TEP",0,1],ptx:["Pneumotórax",0,1],sca:["SCA (equivalente anginoso)",0,1],ana:["Anafilaxia",0,1],ans:["Ansiedade (diagnóstico de exclusão)",0]},
  dm(x,add,al){ const {id,V}=x, v=x.v;
   if(id!=null&&id>=65){ add("ic",1,"idade ≥ 65"); add("pnm",1,"idade ≥ 65"); add("sca",1,"idade ≥ 65"); }
   if(V.fc!=null&&V.fc>=100) add("tep",1,"FC ≥ 100");
   if(V.tax!=null&&V.tax>=37.8&&v.feb!=="s") add("pnm",2,"Tax ≥ 37,8");
   if(v.esfx==="s") al.push("Esforço respiratório (fala entrecortada, tiragem): gravidade — O₂, monitorização, considerar VNI/IOT antes de investigar.");
   if(V.sat!=null&&V.sat<90) al.push("SpO₂ < 90%: O₂ (alvo 88–92% se DPOC; 94–98% nos demais), gasometria; considerar VNI.");
   if(V.fr!=null&&V.fr>=30) al.push("FR ≥ 30: desconforto grave — monitorização e preparar suporte ventilatório.");
   if(V.pas!=null&&V.pas<90) al.push("Hipotensão: choque (TEP maciço, sepse, IC/choque cardiogênico, anafilaxia, pneumotórax hipertensivo)."); },
  w:{
   dur:{por:"Minutos/horas: TEP, pneumotórax, anafilaxia, EAP. Dias: pneumonia, IC, exacerbação de DPOC.",wo:{"horas":"Quadro agudo: priorize causas que matam rápido (TEP, pneumotórax, anafilaxia, SCA)."},ho:{"horas":{tep:1,ptx:1,ana:1},"3 d":{pnm:1,ic:1},"5 d":{pnm:1,ic:1},"7 d":{pnm:1,ic:1}}},
   ini:{por:"Início súbito aponta para evento (embolia, pneumotórax, anafilaxia); progressivo, para processo (infecção, congestão).",wo:{"súbito":"TEP e pneumotórax sobem.","progressivo":"Pneumonia, IC e DPOC sobem."},ho:{"súbito":{tep:2,ptx:2,ana:1},"progressivo":{pnm:1,ic:1,bro:1}}},
   esf:{por:"Quantifica gravidade e evolução; dispneia em repouso = gravidade, qualquer que seja a causa.",wo:{"repouso":"Gravidade: oxigênio, monitorização, gasometria — estabilize antes de investigar."},ho:{}},
   tos:{por:"Tosse produtiva favorece infecção/DPOC; tosse seca, asma, IC ou viral.",wo:{"produtiva":"Pneumonia e exacerbação de DPOC sobem.","seca":"Asma, IC, viral."},ho:{"produtiva":{pnm:2,bro:1},"seca":{bro:1}}},
   feb:{por:"Febre é o dado que mais separa pneumonia das outras causas.",s:"Pneumonia sobe: RX e CRB-65.",n:"Pesa contra pneumonia (idosos podem não ter febre).",hs:{pnm:3},hn:{pnm:-1}},
   sib:{por:"Sibilância = broncoespasmo (asma/DPOC), mas IC pode sibilar (\"asma cardíaca\") e anafilaxia também.",s:"Broncoespasmo sobe; se IC conhecida, cuidado.",n:"Pesa contra asma/DPOC.",hs:{bro:3,ic:1},hn:{bro:-1}},
   dor:{por:"Dor torácica junto: pleurítica (TEP, pneumotórax, pneumonia) ou anginosa (SCA).",s:"TEP, pneumotórax, pneumonia e SCA sobem — ECG.",n:"—",hs:{tep:1,ptx:1,pnm:1,sca:1}},
   hemo:{por:"Hemoptise está no Wells e no PERC; lembra também TB e neoplasia.",s:"TEP sobe; pense também em TB/neoplasia.",n:"Um critério do PERC a menos.",hs:{tep:2,pnm:1}},
   ort:{cg:"ic",por:"Ortopneia e DPN são os sintomas mais específicos de congestão por IC.",s:"IC sobe: RX, BNP, ECG.",n:"Pesa contra IC.",hs:{ic:3},hn:{ic:-1}},
   ede:{cg:"ic",por:"Edema bilateral = congestão (IC, também renal/hepática).",s:"IC sobe (correlacionado com ortopneia e cardiopatia: teto de pontos).",n:"—",hs:{ic:2}},
   tvp:{por:"Edema unilateral = TVP: 3 pontos no Wells, o item de maior peso.",s:"TEP sobe muito.",n:"Um critério do PERC a menos.",hs:{tep:3}},
   conf:{por:"Confusão é o C do CRB-65 e pode indicar hipoxemia/hipercapnia grave.",s:"Gravidade: gasometria; CRB-65 sobe 1 ponto.",n:"—",hs:{pnm:1}},
   urt:{por:"Dispneia com urticária/angioedema após exposição = anafilaxia: o tratamento é adrenalina IM, não um exame.",s:"Anafilaxia: adrenalina IM agora.",n:"Pesa contra anafilaxia.",hs:{ana:5}},
   tep:{por:"Fatores de risco definem a probabilidade pré-teste de TEP (Wells) e entram no PERC.",s:"TEP sobe: Wells.",n:"Um critério do PERC a menos.",hs:{tep:2},hn:{tep:-1}},
   est:{por:"Estrogênio (ACO, TRH) é critério do PERC.",s:"PERC positivo: TEP não pode ser excluído clinicamente.",n:"Um critério do PERC a menos.",hs:{tep:1}},
   pulm:{por:"Asma/DPOC conhecida torna exacerbação a hipótese mais provável — mas lembre pneumotórax (DPOC) e pneumonia como gatilho.",s:"Broncoespasmo sobe.",n:"—",hs:{bro:2}},
   card:{cg:"ic",por:"Cardiopatia/IC prévia torna descompensação mais provável; SCA pode ser o gatilho.",s:"IC sobe (e SCA como desencadeante).",n:"—",hs:{ic:2,sca:1}}},
  ex:[["Oximetria (gasometria se SpO₂ < 90% ou DPOC grave)",(c,v)=>"p","Define gravidade, necessidade de O₂/VNI e hipercapnia.","","GOLD 2024; BTS O₂ 2017"],
   ["RX de tórax",(c,v)=>(c.pnm>=2||c.ic>=2||c.ptx>=2)?"p":(c.bro>=3&&c.pnm<=0?"n":"c"),"Pneumonia, congestão, pneumotórax, derrame.","Crise de asma típica que responde ao tratamento: RX não muda a conduta.","GINA 2024; SBPT PAC 2018"],
   ["ECG",(c,v)=>(c.sca>=2||c.ic>=2||c.tep>=2)?"p":"c","SCA, arritmia, sobrecarga de VD (TEP).","",""],
   ["BNP / NT-proBNP",(c,v)=>(c.ic>=2&&c.ic<=4)?"c":null,"Dúvida entre IC e causa pulmonar: valor normal praticamente exclui IC.","","ESC IC 2021; SBC IC 2018"],
   ["D-dímero",(c,v,x,rg)=>rg.PERC&&rg.PERC.cor==="g"?"n":(rg.WELLS&&rg.WELLS.alto?"n":(c.tep>=2?"p":"n")),"TEP improvável pelo Wells com PERC positivo: negativo exclui (corte ajustado à idade se > 50).","PERC negativo, sem suspeita de TEP (falso-positivo → exames desnecessários) ou Wells > 4 (vá à angioTC).","ESC TEP 2019"],
   ["AngioTC de tórax",(c,v,x,rg)=>(rg.WELLS&&rg.WELLS.alto)||c.tep>=5?"p":null,"TEP provável (Wells > 4).","","ESC TEP 2019"],
   ["Hemograma, PCR, ureia",(c,v)=>c.pnm>=2?"p":null,"Pneumonia: gravidade e CURB-65 (ureia).","","SBPT PAC 2018"],
   ["Troponina",(c,v)=>(c.sca>=2||c.ic>=3)?"p":null,"SCA como causa/gatilho; lesão miocárdica na IC.","",""]]},
 cef:{ cap:{enx:4}, reg:["SNOOP","OTTAWA"],
  H:{enx:["Enxaqueca",1],ten:["Cefaleia tensional",1],hsa:["Hemorragia subaracnoide",0,1],men:["Meningite / encefalite",0,1],avc:["AVC / hemorragia intracraniana",0,1],hic:["Lesão expansiva / HIC",0,1],art:["Arterite temporal",0],ges:["Pré-eclâmpsia / trombose venosa cerebral",0,1,"F"]},
  dm(x,add,al){ const {id,V}=x, v=x.v;
   if(id!=null){ if(id>=50){ add("art",1,"idade ≥ 50"); add("hic",1,"idade ≥ 50 (cefaleia nova)"); add("avc",1,"idade ≥ 50"); } else add("art",-9,"idade < 50"); }
   if(V.tax!=null&&V.tax>=37.8&&v.feb!=="s") add("men",2,"Tax ≥ 37,8");
   if(V.pas!=null&&(V.pas>=180||(V.pad!=null&&V.pad>=120))){ al.push("PA ≥ 180/120 com cefaleia: procure lesão de órgão-alvo (encefalopatia, déficit, fundo de olho) — emergência hipertensiva × urgência/pseudocrise (a dor eleva a PA)."); add("avc",1,"PA ≥ 180/120"); if(x.sx!=="M") add("ges",1,"PA ≥ 180/120"); } },
  w:{
   dur:{por:"Cefaleia nova e progressiva há semanas é bandeira vermelha (lesão expansiva); crises recorrentes iguais favorecem primária.",wo:{"> 14 d":"Cefaleia nova e progressiva: considerar neuroimagem."},ho:{"> 14 d":{hic:1,ten:1}}},
   ini:{por:"A pergunta mais importante: dor em trovoada (máxima em < 1 min) = HSA até prova em contrário e já torna o Ottawa positivo.",wo:{"súbito":"HSA no topo: TC imediata (e PL/angioTC se TC normal após 6 h).","gradual":"Pesa contra HSA."},ho:{"súbito":{hsa:4},"gradual":{enx:1,ten:1,hsa:-2}}},
   loc:{cg:"enx",por:"Unilateral pulsátil favorece enxaqueca; bilateral em pressão, tensional; temporal em > 50 anos, arterite; occipital súbita, HSA.",wo:{"hemicrania D":"Padrão de enxaqueca (se pulsátil e recorrente).","hemicrania E":"Padrão de enxaqueca (se pulsátil e recorrente).","temporal":"Se > 50 anos e dor nova: VHS/PCR (arterite temporal).","occipital":"Se súbita: HSA; se crônica: tensional/cervicogênica."},ho:{"hemicrania D":{enx:2},"hemicrania E":{enx:2},"holocraniana":{ten:1},"frontal":{ten:1},"temporal":{art:1},"occipital":{hsa:1,ten:1},"retro-orbitária":{enx:1}}},
   car:{cg:"enx",por:"Pulsátil = enxaqueca; em pressão/aperto = tensional.",wo:{"pulsátil":"Enxaqueca sobe.","pressão":"Tensional sobe."},ho:{"pulsátil":{enx:2},"pressão":{ten:2}}},
   int:{por:"\"Pior dor da vida\" é bandeira vermelha clássica para HSA.",wo:{"pior da vida":"HSA sobe muito: TC."},ho:{"pior da vida":{hsa:3}}},
   hab:{por:"Dor igual às crises habituais, sem bandeiras vermelhas, é cefaleia primária: dispensa exames. Mudança de padrão é bandeira vermelha (SNOOP).",s:"Primária muito provável (se nenhuma outra bandeira).",n:"Mudança de padrão: bandeira vermelha — investigar.",hs:{enx:2,ten:1,hsa:-2,hic:-1},hn:{hsa:1,hic:1}},
   nau:{cg:"enx",por:"Náuseas acompanham enxaqueca; vômitos em jato com cefaleia progressiva sugerem HIC.",s:"Enxaqueca sobe (e HIC se vômitos em jato/progressiva).",n:"—",hs:{enx:1,hic:1}},
   foto:{cg:"enx",por:"Fotofobia/fonofobia são critérios de enxaqueca, mas também aparecem na meningite e na HSA.",s:"Enxaqueca sobe; olhe febre e rigidez para não confundir com meningite.",n:"—",hs:{enx:2,men:1}},
   aura:{cg:"enx",por:"Aura típica (visual, 5–60 min, precede a dor) confirma enxaqueca com aura.",s:"Enxaqueca com aura; aura atípica/prolongada → pense em AIT.",n:"—",hs:{enx:2}},
   feb:{por:"Febre + cefaleia: meningite (com rigidez/alteração mental) ou infecção sistêmica/sinusite. É o S do SNOOP.",s:"Meningite sobe — examine rigidez de nuca e consciência.",n:"Pesa contra meningite.",hs:{men:2},hn:{men:-1}},
   rig:{por:"Dor/rigidez de nuca = irritação meníngea (meningite ou HSA); é critério do Ottawa.",s:"Meningite/HSA: ATB empírico se febre; TC/PL.",n:"Pesa contra (sensibilidade baixa — não exclui).",hs:{men:3,hsa:2},hn:{men:-1}},
   esf:{por:"Início durante esforço/relação sexual é critério do Ottawa para HSA.",s:"HSA sobe (Ottawa positivo).",n:"Um critério do Ottawa a menos.",hs:{hsa:2}},
   sinc:{por:"Perda de consciência testemunhada é critério do Ottawa.",s:"HSA sobe (Ottawa positivo).",n:"Um critério do Ottawa a menos.",hs:{hsa:2}},
   def:{por:"Déficit neurológico com cefaleia = lesão estrutural/AVC/hemorragia (N do SNOOP).",s:"TC imediata; protocolo AVC se na janela.",n:"—",hs:{avc:3,hic:2}},
   val:{por:"Piora com Valsalva, ao deitar ou que acorda o paciente sugere hipertensão intracraniana (P do SNOOP).",s:"HIC sobe: neuroimagem.",n:"—",hs:{hic:3}},
   tra:{por:"Trauma ou anticoagulante + cefaleia = hematoma intracraniano até TC normal.",s:"Hemorragia sobe: TC.",n:"—",hs:{avc:3}},
   imu:{por:"Câncer, HIV ou imunossupressão: metástase, abscesso, meningite oportunista (S do SNOOP).",s:"Lesão estrutural/infecção sobem: neuroimagem (± PL).",n:"—",hs:{hic:2,men:1}},
   ges:{por:"Gestação/puerpério: pré-eclâmpsia (PA, proteinúria) e trombose venosa cerebral.",s:"PA, proteinúria; neuroimagem se bandeiras.",n:"—",hs:{ges:3}},
   flex:{por:"Flexão cervical limitada ao exame é o 6º critério do Ottawa — sem ele o Ottawa não pode ser negativo.",s:"Ottawa positivo: investigar HSA; examine sinais meníngeos.",n:"Critério do Ottawa negativo.",hs:{hsa:1,men:1}}},
  ex:[["TC de crânio sem contraste",(c,v,x,rg)=>(c.hsa>=2||c.avc>=2||c.hic>=2||(rg.SNOOP&&rg.SNOOP.cor==="r"))?"p":(rg.SNOOP&&rg.SNOOP.cor==="g"?"n":"c"),"Trovoada, déficit, trauma/anticoagulante, padrão novo/progressivo (bandeiras do SNOOP): hemorragia, massa, hidrocefalia.","Sem bandeiras vermelhas e no padrão habitual: TC não muda a conduta e expõe à radiação.","ACEP 2019; SNNOOP10 (Do 2019)"],
   ["Punção lombar",(c,v)=>c.men>=3?"p":(c.hsa>=3?"c":null),"Meningite (colher após ATB se for atrasar) ou HSA com TC normal > 6 h do início.","","ACEP 2019; IDSA meningite"],
   ["Hemoculturas + antibiótico empírico",(c,v)=>c.men>=4?"p":null,"Suspeita de meningite: ATB na primeira hora, sem esperar TC/PL.","","IDSA; ESCMID 2016"],
   ["VHS / PCR",(c,v)=>c.art>=1?"p":null,"≥ 50 anos com cefaleia temporal nova: arterite temporal (risco de cegueira).","","ACR/EULAR 2022"],
   ["PA, proteinúria, plaquetas, TGO/TGP",(c,v)=>c.ges>=2?"p":null,"Gestante/puérpera: pré-eclâmpsia/HELLP.","","FEBRASGO; ACOG"]]},
 febre:{ reg:["QSOFA","DENGUE"],
  H:{pnm:["Pneumonia / infecção respiratória",0],itu:["ITU / pielonefrite",0],gec:["Gastroenterite",0],far:["Faringoamigdalite",0],pel:["Infecção de pele / partes moles",0],men:["Meningite",0,1],den:["Dengue / arbovirose",0],sep:["Sepse",0,1],neu:["Neutropenia febril",0,1],vir:["Viral inespecífica",1],pro:["Febre prolongada (TB, endocardite, neoplasia)",0]},
  dm(x,add,al){ const {id,V}=x;
   if(id!=null&&id>=65){ ["sep","itu","pnm"].forEach(h=>add(h,1,"idade ≥ 65")); add("vir",-1,"idade ≥ 65"); al.push("Idoso: febre pode ser baixa ou ausente na infecção grave; confusão e queda do estado geral contam como sinais."); }
   if(V.pas!=null&&V.pas<90) al.push("Hipotensão: choque séptico ou dengue grave até prova em contrário — volume e lactato agora."); },
  w:{
   dur:{por:"Febre de 1–3 dias com bom estado geral costuma ser viral; > 14 dias sem foco é febre prolongada (investigação específica).",wo:{"> 14 d":"Febre prolongada: TB, endocardite, abscesso, neoplasia, autoimune."},ho:{"1 d":{vir:1},"2 d":{vir:1},"> 14 d":{pro:3,vir:-1}}},
   tem:{por:"A temperatura isolada não define a causa; estado geral e foco importam mais.",wo:{"> 39":"Mais associada a infecção bacteriana e dengue, mas não é decisiva."},ho:{}},
   cal:{por:"Calafrios intensos sugerem bacteremia (pielonefrite, pneumonia, colangite, endocardite).",s:"Bacteremia sobe: hemoculturas se sinais de sepse.",n:"—",hs:{sep:1,itu:1,pnm:1}},
   tos:{por:"Identifica foco respiratório.",s:"Foco respiratório: ausculta, SpO₂; RX se suspeita de pneumonia.",n:"—",hs:{pnm:2,vir:1}},
   gar:{por:"Identifica foco em orofaringe.",s:"Faringite: aplique Centor/McIsaac.",n:"—",hs:{far:3}},
   uri:{por:"Identifica foco urinário (causa bacteriana comum em mulheres e idosos).",s:"ITU/pielonefrite: EAS, Giordano.",n:"—",hs:{itu:3}},
   diar:{por:"Identifica foco intestinal.",s:"Gastroenterite: avalie hidratação e sangue nas fezes.",n:"—",hs:{gec:3}},
   pel:{por:"Identifica foco cutâneo (celulite, abscesso, erisipela).",s:"Demarque bordas, avalie drenagem.",n:"—",hs:{pel:3}},
   cef:{por:"Cefaleia com rigidez de nuca = meningite até prova em contrário.",s:"Meningite: antibiótico imediato.",n:"Pesa contra meningite.",hs:{men:4},hn:{men:-1}},
   mia:{por:"Febre alta + mialgia + dor retro-orbitária + exantema em área endêmica = dengue (e outras arboviroses).",s:"Dengue sobe: classificar (A–D), evitar AINE, notificar.",n:"—",hs:{den:3}},
   alar:{por:"Sinais de alarme da dengue (dor abdominal intensa, vômitos persistentes, sangramento de mucosa) definem grupo C.",s:"Gravidade: hidratação EV e internação.",n:"—",hs:{den:1,sep:1}},
   conf:{por:"Alteração mental é critério do qSOFA: disfunção orgânica.",s:"Sepse sobe: lactato, hemoculturas, ATB na 1ª hora.",n:"Um critério do qSOFA a menos.",hs:{sep:2,men:1}},
   tont:{por:"Tontura postural/desmaio sugere hipovolemia ou hipotensão (sepse, dengue com extravasamento).",s:"Hipoperfusão: PA, TEC, lactato; volume.",n:"—",hs:{sep:2,den:1}},
   qt:{por:"Quimioterapia/neutropenia: febre é emergência — ATB na primeira hora, independentemente do foco.",s:"Neutropenia febril: cefepime na 1ª hora.",n:"—",hs:{neu:5}},
   proc:{por:"Internação/procedimento recente: germes hospitalares, infecção de sítio cirúrgico ou de cateter.",s:"Sepse sobe; ATB deve cobrir germes hospitalares.",n:"—",hs:{sep:1}},
   com:{por:"Comorbidades aumentam o risco de evolução grave (sepse) e mudam a classificação da dengue para grupo B.",s:"Limiar mais baixo para exames e observação.",n:"—",hs:{sep:1}}},
  ex:[["Hemograma",(c,v,x,rg)=>(c.den>=2||c.sep>=2||c.neu>=2||c.pro>=2)?"p":(c.vir>=2&&c.sep<=0?"n":"c"),"Dengue (Ht/plaquetas), sepse, neutropenia, febre prolongada.","Febre viral com foco claro e bom estado geral: não muda a conduta.","MS Dengue 2024; SSC 2021"],
   ["Lactato + hemoculturas",(c,v,x,rg)=>(c.sep>=3||c.neu>=2||(rg.QSOFA&&rg.QSOFA.val>=2))?"p":null,"Suspeita de sepse/neutropenia: gravidade e agente (colher sem atrasar o ATB).","","Surviving Sepsis Campaign 2021"],
   ["EAS + urocultura",(c,v)=>c.itu>=2?"p":null,"Foco urinário: confirma e guia o antibiótico.","","IDSA"],
   ["RX de tórax",(c,v)=>c.pnm>=2?"p":null,"Tosse/dispneia: pneumonia.","","SBPT PAC 2018"],
   ["Punção lombar",(c,v)=>c.men>=3?"p":null,"Suspeita de meningite (após ATB se for atrasar).","","IDSA"],
   ["NS1 / sorologia de dengue",(c,v)=>c.den>=2?"c":null,"Confirmação/vigilância (o manejo é pela classificação de risco).","","MS Dengue 2024"],
   ["Teste rápido para estreptococo",(c,v)=>c.far>=3?"c":null,"Faringite com McIsaac 2–3.","","IDSA faringite 2012"]]}
};
// ---------- regras validadas ----------
// cada uma devolve {n, cor:"r"|"y"|"g"|"n", res, crit:[[rótulo, true|false|null]], falta:[], src, add:{hip:p}, excl:[hip], val}
const tri=(b)=>b==null?null:!!b, ys=x=>x==="s"?true:x==="n"?false:null;
const SP_REG = {
 PERC:(v,x,c)=>{ const {id,V,sx}=x; if(c.tep<1&&!["hemo","tvp","tep","est"].some(k=>v[k]!=null)) return null;
  const cr=[["Idade ≥ 50",id==null?null:id>=50],["FC ≥ 100",V.fc==null?null:V.fc>=100],["SpO₂ < 95%",V.sat==null?null:V.sat<95],["Hemoptise",ys(v.hemo)],["Estrogênio",sx==="M"?false:ys(v.est)],["TVP/TEP prévio, cirurgia ou trauma recente",ys(v.tep)],["Edema unilateral de MMII",ys(v.tvp)]];
  const pos=cr.filter(k=>k[1]===true).length, unk=cr.filter(k=>k[1]==null).map(k=>k[0]);
  const R={n:"PERC (só se a suspeita clínica de TEP for baixa)",crit:cr,src:"Kline 2004; ESC TEP 2019",falta:unk};
  if(pos){ R.cor="y"; R.res=`positivo (${pos} critério${pos>1?"s":""}) — TEP não pode ser excluído clinicamente`; }
  else if(unk.length){ R.cor="n"; R.res="incompleto"; }
  else if(c.tep>=4){ R.cor="y"; R.res="todos negativos, mas a suspeita clínica não é baixa — PERC não se aplica"; }
  else { R.cor="g"; R.res="negativo — TEP excluído clinicamente (sem D-dímero ou imagem)"; R.excl=["tep"]; }
  return R; },
 WELLS:(v,x,c)=>{ const {V}=x; if(c.tep<1&&!["hemo","tvp","tep"].some(k=>v[k]!=null)) return null;
  const it=[["Sinais de TVP",3,ys(v.tvp)],["FC > 100",1.5,V.fc==null?null:V.fc>100],["Imobilização/cirurgia ou TVP/TEP prévio",1.5,ys(v.tep)],["Hemoptise",1,ys(v.hemo)]];
  const pts=it.reduce((s,k)=>s+(k[2]?k[1]:0),0), unk=it.filter(k=>k[2]==null).map(k=>k[0]), maxU=it.reduce((s,k)=>s+(k[2]==null?k[1]:0),0);
  const R={n:"Wells TEP (aproximado)",crit:it.map(k=>[k[0]+" ("+String(k[1]).replace(".",",")+")",k[2]]),src:"Wells 2000; ESC TEP 2019",falta:unk,val:pts};
  const f=n=>String(n).replace(".",",");
  if(pts>4){ R.cor="r"; R.alto=1; R.res=`${f(pts)} — TEP provável → angioTC`; R.add={tep:2}; }
  else if(pts+maxU+3<=4){ R.cor="g"; R.res=`${f(pts)} — TEP improvável mesmo se for o diagnóstico mais provável (+3)`; }
  else if(unk.length){ R.cor="n"; R.res=`${f(pts)} até agora (incompleto) — some 3 se TEP for o diagnóstico mais provável: > 4 = provável`; }
  else { R.cor="y"; R.res=`${f(pts)} — some 3 se TEP for o diagnóstico mais provável: > 4 = provável`; } R.nota="Câncer ativo (+1) e o julgamento \"TEP mais provável\" (+3) ficam com você."; return R; },
 HEART:(v,x,c)=>{ const {id}=x, D=(x.dec.dt)||{}; if(c.sca<1&&v.car==null) return null;
  const typ=["aperto","peso"].includes(v.car), mod=typ||v.car==="queimação"||v.fat==="esforço";
  const H=v.car==null&&v.fat==null?null:(typ&&(v.fat==="esforço"||v.sud==="s"||(v.irr||[]).some(i=>["braço E","braço D","mandíbula","pescoço"].includes(i)))?2:mod?1:0);
  const A=id==null?null:id>=65?2:id>=45?1:0, Rk=v.fr==null?null:v.fr==="s"?1:0;
  const E=D.ecg?({n:0,i:1,inf:2,supra:2}[D.ecg]):null, T=D.trop&&D.trop!=="nd"?(+D.trop):null;
  const part=[["História",H],["ECG",E],["Idade",A],["Risco",Rk],["Troponina",T]];
  const falta=part.filter(k=>k[1]==null).map(k=>k[0]), s=part.reduce((a,k)=>a+(k[1]||0),0);
  const R={n:"HEART",crit:part.map(k=>[k[0]+(k[1]==null?"":" "+k[1]),k[1]==null?null:k[1]>0]),src:"Six 2008; Backus 2013; SBC 2021",falta,val:s};
  if(falta.length){ R.cor="n"; R.res=`parcial ${s}${Rk===1?" (risco pode ser 2 se ≥ 3 fatores ou DAC)":""} — preencha ECG e troponina na aba Calculadoras`; if(s>=4) R.cor="y"; }
  else if(s<=3){ R.cor="g"; R.res=`${s} — baixo risco (MACE ≈ 1–2%): alta com seguimento se troponina seriada negativa`; }
  else if(s<=6){ R.cor="y"; R.res=`${s} — risco intermediário: troponina seriada, observação, teste funcional`; }
  else { R.cor="r"; R.res=`${s} — alto risco: estratégia invasiva, internação`; R.add={sca:2}; }
  if(Rk===1&&!falta.length) R.res+=" (risco pode ser 2 se ≥ 3 fatores ou DAC)";
  return R; },
 ADD:(v,x,c)=>{ const {V}=x; if(c.dis<1&&v.aor==null&&v.pul==null) return null;
  const c1=ys(v.aor), c2=v.car==null&&v.irr==null?null:(v.car==="lancinante"||((v.irr||[]).includes("dorso")&&v.car!=="pontada")), pas=V.pas!=null&&V.pas<90;
  const c3=v.pul==="s"||pas?true:v.pul==="n"?false:null;
  const cr=[["Condição de alto risco (Marfan, aneurisma, valvopatia/cirurgia aórtica)",c1],["Dor de alto risco (súbita, lancinante, dilacerante)",c2],["Exame de alto risco (déficit de pulso/PA assimétrica, déficit focal, hipotensão)",c3]];
  const s=cr.filter(k=>k[1]).length, unk=cr.filter(k=>k[1]==null).map(k=>k[0].split(" (")[0]);
  const R={n:"ADD-RS (dissecção de aorta)",crit:cr,src:"Rogers 2011; ADvISED (Nazerian 2018); ESC Aorta 2024",falta:unk,val:s};
  if(s>=2){ R.cor="r"; R.res=`${s} — alto risco: angioTC de aorta direto (D-dímero não exclui)`; R.add={dis:3}; }
  else if(s===1){ R.cor="y"; R.res="1 — risco intermediário: D-dímero < 500 ng/mL praticamente exclui; ≥ 500 → angioTC"; }
  else if(unk.length){ R.cor="n"; R.res="incompleto"; }
  else { R.cor="g"; R.res="0 — baixo risco: dissecção improvável (D-dímero se ainda houver suspeita)"; }
  return R; },
 ALVARADO:(v,x,c)=>{ const {V}=x;
  if(!(["FID","periumbilical","difusa"].includes(v.loc)||v.migr!=null||v.fidx!=null)) return null;
  const feb=v.feb==="s"||(V.tax!=null&&V.tax>=37.3)?true:(v.feb==="n"&&V.tax==null?false:(V.tax!=null?false:null));
  const it=[["Migração para FID",1,ys(v.migr)],["Anorexia",1,ys(v.anor)],["Náusea/vômito",1,v.nau==="s"||v.vom==="s"?true:(v.nau==="n"&&v.vom!=="s"?false:null)],["Dor à palpação em FID",2,ys(v.fidx)],["Descompressão dolorosa",1,ys(v.blu)],["Febre ≥ 37,3",1,feb],["Leucocitose > 10 mil",2,null],["Desvio à esquerda",1,null]];
  const pts=it.reduce((s,k)=>s+(k[2]?k[1]:0),0), unkPts=it.reduce((s,k)=>s+(k[2]==null?k[1]:0),0), unk=it.filter(k=>k[2]==null).map(k=>k[0]);
  const R={n:"Alvarado",crit:it.map(k=>[k[0]+" ("+k[1]+")",k[2]]),src:"Alvarado 1986; WSES 2020",falta:unk,val:pts};
  if(pts>=7){ R.cor="r"; R.res=`≥ ${pts} — alta probabilidade: avaliação cirúrgica`; R.add={apd:2}; }
  else if(pts+unkPts<=4){ R.cor="g"; R.res=`no máximo ${pts+unkPts} — apendicite improvável mesmo com o laboratório`; }
  else if(pts>=5){ R.cor="y"; R.mid=1; R.res=`${pts} sem laboratório — intermediário/alto: hemograma; adulto → TC, jovem/gestante → USG`; }
  else { R.cor="n"; R.mid=1; R.res=`${pts} até agora (faltam até ${unkPts}) — complete exame e hemograma`; }
  return R; },
 CRB65:(v,x,c)=>{ if(c.pnm<2) return null; const {id,V}=x;
  const cr=[["Confusão",ys(v.conf)],["FR ≥ 30",V.fr==null?null:V.fr>=30],["PAS < 90 ou PAD ≤ 60",V.pas==null?null:(V.pas<90||(V.pad!=null&&V.pad<=60))],["Idade ≥ 65",id==null?null:id>=65]];
  const s=cr.filter(k=>k[1]).length, unk=cr.filter(k=>k[1]==null).map(k=>k[0]);
  const R={n:"CRB-65 (se pneumonia)",crit:cr,src:"Lim 2003; SBPT PAC 2018",falta:unk,val:s};
  R.cor=s>=3?"r":s>=1?"y":unk.length?"n":"g";
  R.res=s>=3?`${s} — grave: internação (avaliar UTI)`:s>=1?`${s} — considerar internação; dose ureia (CURB-65)`:unk.length?"0 até agora (incompleto)":"0 — tratamento ambulatorial se condições sociais permitirem";
  return R; },
 OTTAWA:(v,x,c)=>{ const {id}=x;
  if(!(v.ini==="súbito"||v.int==="pior da vida"||v.int==="forte")||v.tra==="s"||v.def==="s") return null;
  const cr=[["Idade ≥ 40",id==null?null:id>=40],["Dor/rigidez cervical",ys(v.rig)],["Perda de consciência testemunhada",ys(v.sinc)],["Início ao esforço",ys(v.esf)],["Trovoada (máxima instantânea)",v.ini==null?null:v.ini==="súbito"],["Flexão cervical limitada (exame)",ys(v.flex)]];
  const pos=cr.filter(k=>k[1]).length, unk=cr.filter(k=>k[1]==null).map(k=>k[0]);
  const R={n:"Ottawa HSA (cefaleia intensa com pico em até 1 h, sem trauma/déficit, ≥ 15 anos)",crit:cr,src:"Perry 2013/2017; ACEP 2019",falta:unk};
  if(pos){ R.cor="y"; R.res=`positiva (${pos}) — não exclui: TC ≤ 6 h do início (normal exclui com TC de 3ª geração); depois disso, PL ou angioTC`; }
  else if(unk.length){ R.cor="n"; R.res="incompleta"; }
  else { R.cor="g"; R.res="negativa — HSA excluída (sensibilidade ≈ 100%)"; R.excl=["hsa"]; }
  return R; },
 SNOOP:(v,x,c)=>{ const {id,sx}=x;
  const cr=[["Sistêmico (febre, câncer, HIV, imunossupressão)",v.feb==="s"||v.imu==="s"?true:(v.feb==="n"&&v.imu==="n"?false:null)],["Neurológico (déficit, convulsão, confusão, síncope)",v.def==="s"||v.sinc==="s"?true:v.def==="n"?false:null],["Início súbito",v.ini==null?null:v.ini==="súbito"],["Início ≥ 50 anos (dor nova)",id==null?null:(id>=50&&v.hab!=="s")],["Padrão diferente/progressivo",v.hab==null?null:v.hab==="n"],["Posicional/Valsalva",ys(v.val)],["Gestação/puerpério",sx==="M"?false:ys(v.ges)],["Trauma/anticoagulante",ys(v.tra)]];
  const pos=cr.filter(k=>k[1]), unk=cr.filter(k=>k[1]==null).map(k=>k[0].split(" (")[0]);
  const R={n:"SNOOP (bandeiras vermelhas)",crit:cr,src:"Do 2019 (SNNOOP10); ACEP 2019",falta:unk};
  if(pos.length){ R.cor="r"; R.res=`${pos.length} bandeira${pos.length>1?"s":""} — cefaleia secundária possível: investigar`; }
  else if(unk.length){ R.cor="n"; R.res="nenhuma até agora (incompleto)"; }
  else { R.cor="g"; R.res="sem bandeiras vermelhas — cefaleia primária provável; neuroimagem não indicada"; }
  return R; },
 QSOFA:(v,x,c)=>{ const {V}=x;
  const cr=[["FR ≥ 22",V.fr==null?null:V.fr>=22],["PAS ≤ 100",V.pas==null?null:V.pas<=100],["Alteração mental",ys(v.conf)]];
  const s=cr.filter(k=>k[1]).length, unk=cr.filter(k=>k[1]==null).map(k=>k[0]);
  const R={n:"qSOFA",crit:cr,src:"Sepsis-3 (Singer 2016); SSC 2021",falta:unk,val:s};
  if(s>=2){ R.cor="r"; R.res=`${s} — alto risco de desfecho ruim: protocolo de sepse (lactato, culturas, ATB na 1ª hora, volume)`; R.add={sep:3}; }
  else if(s===1){ R.cor="y"; R.res="1 — atenção: reavaliar; considere lactato se houver suspeita de infecção grave"; }
  else if(unk.length){ R.cor="n"; R.res="0 até agora (incompleto)"; }
  else { R.cor="g"; R.res="0 — mas qSOFA negativo NÃO exclui sepse (baixa sensibilidade; não usar isolado)"; }
  return R; },
 DENGUE:(v,x,c)=>{ if(c.den<2) return null; const {id,V,sx}=x;
  let g, cor; const choque=V.pas!=null&&V.pas<90;
  if(choque){ g="D — choque/disfunção grave: reposição volêmica imediata (20 mL/kg), UTI"; cor="r"; }
  else if(v.alar==="s"||v.tont==="s"){ g="C — sinais de alarme: hidratação EV (10 mL/kg na 1ª hora), Ht seriado, internação"; cor="r"; }
  else if((id!=null&&id>=65)||v.com==="s"||v.ges==="s"||v.laco==="s"||v.pet==="s"){ g="B — condição de risco: hemograma obrigatório, observação até o resultado"; cor="y"; }
  else { g="A (se prova do laço negativa e sem sangramento de pele) — hidratação oral, reavaliar no 1º dia sem febre"; cor="n"; }
  return {n:"Dengue — classificação de risco",cor,res:g,crit:[["Choque (PAS < 90)",V.pas==null?null:choque],["Sinais de alarme / hipotensão postural",v.alar==="s"||v.tont==="s"?true:(v.alar==="n"?false:null)],["Idade ≥ 65, gestante ou comorbidade",(id!=null&&id>=65)||v.com==="s"||v.ges==="s"?true:(v.com==="n"?false:null)]],falta:["prova do laço, sangramento de pele"],src:"MS Dengue — diagnóstico e manejo clínico 2024"}; }
};
// ---------- cálculo ----------
function spRacCtx(){ const d=spDec(), a=spAn(), id=parseFloat(String(d.id||"").replace(",","."));
  return {id:isNaN(id)?null:id, sx:a.sx||null, V:spVit(), dec:d.f||{}, v:a.v}; }
function spRacCalc(id,v,xIn){
  const R=SP_RAC[id]; if(!R) return null; const x=Object.assign(xIn||spRacCtx(),{v});
  const sc={}, mot={}, pos={}, cap=R.cap||{}, al=[], trail=[];
  Object.entries(R.H).forEach(([k,h])=>{ sc[k]=h[1]; mot[k]=[]; pos[k]={}; });
  const add=(h,p,lab,cg)=>{ if(sc[h]==null||!p) return;
    trail.push({h,p,lab});
    if(cg&&cap[cg]&&p>0){ const u=pos[h][cg]||0, room=Math.max(0,cap[cg]-u), q=Math.min(p,room); pos[h][cg]=u+p; mot[h].push("↑ "+lab+(q<p?" (correlacionado — teto)":"")); sc[h]+=q; return; }
    sc[h]+=p; mot[h].push((p>0?"↑ ":"↓ ")+lab); };
  SP_ANAM[id].it.forEach(it=>{ const w=R.w[it.k]; if(!w) return; const val=v[it.k]; if(val==null) return; if(!spAnVis(it,x.sx)) return;
    const eff=(e,lab)=>Object.entries(e||{}).forEach(([h,p])=>add(h,p,lab,w.cg));
    const q=it.q.replace(/\?$/,"");
    if(it.t==="y") eff(val==="s"?w.hs:w.hn, q+": "+(val==="s"?"sim":"não"));
    else if(it.t==="o") eff((w.ho||{})[val], q+": "+val);
    else (val||[]).forEach(o=>eff((w.ho||{})[o], q+": "+o)); });
  if(R.dm) R.dm(x,(h,p,lab)=>add(h,p,lab),al);
  // regras validadas (2 passagens: a 1ª com os pontos atuais)
  const rg={}; (R.reg||[]).forEach(n=>{ const r=SP_REG[n](v,x,sc); if(r) rg[n]=r; });
  const excl=new Set(), exBy={};
  Object.values(rg).forEach(r=>{ Object.entries(r.add||{}).forEach(([h,p])=>add(h,p,r.n.split(" (")[0])); (r.excl||[]).forEach(h=>{ excl.add(h); exBy[h]=r.n.split(" (")[0]+" negativo"; }); });
  // sexo: hipóteses que não se aplicam
  Object.entries(R.H).forEach(([k,h])=>{ if(h[3]&&x.sx&&x.sx!==h[3]) sc[k]=-99; });
  const hs=Object.entries(R.H).filter(([k])=>sc[k]>-50).map(([k,h])=>({k,n:h[0],cm:!!h[2],s:sc[k],mot:mot[k],ex:excl.has(k),by:exBy[k]})).sort((a,b)=>b.s-a.s);
  const ex=R.ex.map(([n,f,p,np,src])=>({n,r:f(sc,v,x,rg),p,np,src})).filter(e=>e.r);
  return {hs,ex,sc,rg,al,x,trail};
}
const spNivel=s=>s>=5?["alta","r"]:s>=3?["possível","y"]:s>=1?["a considerar","n"]:["baixa","g"];
function spRacRegH(r){
  const ic=b=>b===true?`<i class="sprcY">✓</i>`:b===false?`<i class="sprcN">✗</i>`:`<i class="sprcU">?</i>`;
  return `<div class="spracR ${r.cor}"><div><b>${esc(r.n)}</b></div><div class="sprcRes">${esc(r.res)}</div>
    <div class="sprcC">${r.crit.map(([l,b])=>`<span>${ic(b)}${esc(l)}</span>`).join("")}</div>
    ${r.falta&&r.falta.length&&r.cor!=="g"?`<small>Falta: ${esc(r.falta.join(", "))}</small>`:""}${r.nota?`<small>${esc(r.nota)}</small>`:""}<small class="sprcSrc">${esc(r.src)}</small></div>`;
}
function spRacH(){
  const a=spAn(); if(!a.id||!SP_RAC[a.id]) return "";
  const resp=Object.values(a.v).filter(x=>x!=null&&(!Array.isArray(x)||x.length)).length;
  if(!resp) return `<div class="sprac"><div class="spract">Raciocínio até agora</div><p class="spd" style="margin:4px 0 0">Preencha idade, sexo e sinais vitais e responda a anamnese (coluna do meio): hipóteses, regras validadas e exames aparecem aqui, com o porquê.</p></div>`;
  const RC0=spRacCalc(a.id,a.v), {hs,ex,rg,al,x}=RC0;
  const ctx=[x.id!=null?x.id+" anos":"idade ?", x.sx?(x.sx==="M"?"masc.":"fem."):"sexo ?"].join(" · ");
  const vit=[["FC",x.V.fc],["FR",x.V.fr],["SpO₂",x.V.sat],["PAS",x.V.pas],["Tax",x.V.tax]], vf=vit.filter(k=>k[1]==null).map(k=>k[0]);
  const top=hs.filter(h=>h.s>=1&&!h.ex).slice(0,6);
  const ab=SP().racAb||{};
  const hl=top.map(h=>{ const fav=h.mot.filter(m=>m.startsWith("↑")).map(m=>m.slice(2)), con=h.mot.filter(m=>m.startsWith("↓")).map(m=>m.slice(2)), c=h.cm?"r":"n";
    return `<details class="spracH ${c}" data-sprh="${h.k}" ${ab[h.k]?"open":""}><summary><div><b>${h.cm?"⚠ ":""}${esc(h.n)}</b>${h.cm?`<span class="spracB r">grave — não excluir sem regra/exame</span>`:""}</div>${fav.length?`<small><b>A favor:</b> ${esc(fav.join(" · "))}</small>`:""}${con.length?`<small><b>Contra:</b> ${esc(con.join(" · "))}</small>`:""}<em class="sprhv">ver o roteiro da doença ▾</em></summary>${spRacCard(a.id,h,x.v)}</details>`; }).join("");
  const bvL=(SP_RAC[a.id].bv?SP_RAC[a.id].bv(x.v,x):[]);
  const exc=hs.filter(h=>h.ex);
  const contra=hs.filter(h=>!h.ex&&h.s<1&&h.mot.some(m=>m.startsWith("↓")));
  const pe=ex.filter(e=>e.r==="p"), co=ex.filter(e=>e.r==="c"), na=ex.filter(e=>e.r==="n");
  const exH=(e,txt)=>`<div class="spracE ${e.r}"><b>${esc(e.n)}</b><small>${esc(txt)}</small>${e.src?`<small class="sprcSrc">${esc(e.src)}</small>`:""}</div>`;
  const regs=Object.values(rg);
  return `<div class="sprac"><div class="spract">Raciocínio até agora <span class="spd" style="margin:0">(${resp} respostas · ${esc(ctx)})</span></div>
    ${vf.length||x.id==null||!x.sx?`<div class="spracW">Faltam ${esc([x.id==null?"idade":"",!x.sx?"sexo":"",...vf].filter(Boolean).join(", "))}: as regras abaixo ficam incompletas e nenhuma causa grave é excluída sem eles.</div>`:""}
    ${al.map(t=>`<div class="spracA">${esc(t)}</div>`).join("")}
    ${bvL.length?`<div class="spracS">Bandeiras vermelhas</div>${bvL.map(t=>`<div class="spracA">${esc(t)}</div>`).join("")}`:""}
    <div class="spracS">Hipóteses <span class="sprcLeg">ordenadas pelas pistas desta anamnese</span></div>${hl||`<p class="spd">Nenhuma hipótese se destacou ainda.</p>`}
    ${spRacPausa(a.id,RC0)}
    ${exc.length?`<div class="spracS">Excluídas por regra validada</div><div class="spracok">${exc.map(h=>esc(h.n+" ("+h.by+")")).join("<br>")}</div>`:""}
    ${contra.length?`<div class="spracS">Pesa contra (não exclui)</div><div class="spracpc">${contra.map(h=>`${h.cm?"⚠ ":""}${esc(h.n)} <small>(${esc(h.mot.filter(m=>m.startsWith("↓")).map(m=>m.slice(2)).join("; "))})</small>${h.cm?" <small><b>— ainda não excluída</b></small>":""}`).join("<br>")}</div>`:""}
    ${regs.length?`<div class="spracS">Regras validadas <span class="sprcLeg">✓ presente · ✗ ausente · ? não informado</span></div>${regs.map(spRacRegH).join("")}`:""}
    ${pe.length?`<div class="spracS">Pedir agora</div>${pe.map(e=>exH(e,e.p)).join("")}`:""}
    ${co.length?`<div class="spracS">Considerar</div>${co.map(e=>exH(e,e.p)).join("")}`:""}
    ${na.length?`<div class="spracS">Não pedir (por enquanto)</div>${na.map(e=>exH(e,e.np||"Não muda a conduta neste momento.")).join("")}`:""}
    <p class="spd" style="margin-top:6px">A ordem das hipóteses é uma ferramenta de apoio ao raciocínio, NÃO um escore validado nem uma probabilidade. Só as "Regras validadas" acima têm validação publicada. Causa grave só sai da lista por regra validada completa e negativa. Não substitui o julgamento clínico.</p></div>`;
}
// explicação embaixo de cada pergunta da anamnese
function spRacPerg(id,it,x,RC){
  const R=SP_RAC[id]; if(!R||!R.w[it.k]) return ""; const w=R.w[it.k];
  let h=`<div class="sprw">`;
  if(RC&&(x==null||(Array.isArray(x)&&!x.length))){ const b=spRacInfo(id,it,RC);
    h+= b.d>=1&&b.txt ? `<div class="sprwd">Neste paciente: ${esc(b.txt)}${b.sw[0].up>0?` — <b>${esc(b.sw[0].best)}</b> favorece ${esc(R.H[b.sw[0].h][0])}`:""}.</div>`
             : `<div class="sprwd fraco">Neste paciente: muda pouco entre as hipóteses atuais.</div>`; }
  h+=`<span class="sprwp">${it.nt?"Por que examinar":"Por que perguntar"}:</span> ${esc(w.por)}`;
  if(it.t==="y"){ if(w.s&&w.s!=="—") h+=`<div class="sprws ${x==="s"?"on":""}"><b>Se SIM:</b> ${esc(w.s)}</div>`; if(w.n&&w.n!=="—") h+=`<div class="sprwn ${x==="n"?"on":""}"><b>Se NÃO:</b> ${esc(w.n)}</div>`; }
  else { const sel=Array.isArray(x)?x:(x!=null?[x]:[]); sel.forEach(o=>{ if(w.wo&&w.wo[o]) h+=`<div class="sprws on"><b>${esc(o)}:</b> ${esc(w.wo[o])}</div>`; }); }
  return h+`</div>`;
}
// ---------- pesos do exame físico dirigido ----------
Object.assign(SP_RAC.torax.w,{
 pul:SP_RAC.torax.w.pul,
 repro:{por:"Dor totalmente reprodutível favorece parede torácica, mas parte das SCA também dói à palpação — sozinha não exclui.",s:"Osteomuscular sobe; mantenha ECG/troponina se houver risco.",n:"Pesa contra osteomuscular.",hs:{ost:2,sca:-1},hn:{ost:-1}},
 atr:{por:"Atrito pericárdico é muito específico de pericardite (sensibilidade baixa: some e volta).",s:"Pericardite: ECG (supra difuso, infra de PR) e ECO.",n:"Não exclui pericardite.",hs:{peri:4}},
 mv:{por:"MV abolido com hipertimpanismo unilateral = pneumotórax; com desvio de traqueia e hipotensão = hipertensivo.",s:"Pneumotórax: RX/USG; se instável, descompressão imediata.",n:"Pesa contra pneumotórax volumoso.",hs:{ptx:4},hn:{ptx:-1}},
 crep:{por:"Crepitações focais apontam para consolidação.",s:"Pneumonia sobe: RX.",n:"—",hs:{pnm:2}}});
Object.assign(SP_RAC.abd.w,{
 mur:{por:"Murphy positivo é o achado de exame mais útil para colecistite.",s:"Colecistite sobe: USG e enzimas.",n:"Pesa contra colecistite (idoso pode não ter).",hs:{bil:3},hn:{bil:-1}},
 gio:{por:"Punho-percussão lombar dolorosa sugere pielonefrite ou cólica renal.",s:"Causa renal sobe: EAS.",n:"—",hs:{ren:2}},
 dist:{por:"Distensão com timpanismo e RHA aumentados (metálicos) ou ausentes = obstrução/íleo.",s:"Obstrução sobe: TC.",n:"Pesa contra obstrução.",hs:{obs:3},hn:{obs:-1}},
 her:{por:"Hérnia irredutível e dolorosa é causa de obstrução e estrangulamento — sempre examine as regiões herniárias.",s:"Hérnia encarcerada/estrangulada: cirurgia.",n:"—",hs:{obs:3}},
 mpu:{por:"Massa pulsátil em > 50 anos com dor = aneurisma de aorta (roto até prova em contrário se hipotenso).",s:"Aneurisma: USG à beira-leito/angioTC; cirurgia vascular.",n:"Não exclui (obesidade dificulta a palpação).",hs:{isq:4}}});
Object.assign(SP_RAC.disp.w,{
 esfx:{por:"Sinais de esforço medem gravidade, qualquer que seja a causa.",s:"Grave: estabilize antes de investigar.",n:"—",hs:{}},
 sibx:{por:"Sibilos = broncoespasmo (asma/DPOC), mas IC e anafilaxia também sibilam.",s:"Broncoespasmo sobe.",n:"Pesa contra broncoespasmo (cuidado: tórax silencioso é grave).",hs:{bro:2},hn:{bro:-1}},
 crepb:{por:"Crepitações bibasais sugerem congestão (IC).",s:"IC sobe: RX, BNP, USG (linhas B).",n:"Pesa contra IC.",hs:{ic:2},hn:{ic:-1}},
 crepf:{por:"Crepitações focais ou sopro tubário sugerem consolidação.",s:"Pneumonia sobe: RX.",n:"—",hs:{pnm:3}},
 mv:{por:"MV abolido com hipertimpanismo unilateral = pneumotórax.",s:"Pneumotórax: RX/USG; descompressão se instável.",n:"Pesa contra pneumotórax volumoso.",hs:{ptx:4},hn:{ptx:-1}},
 tj:{por:"Turgência jugular = pressão venosa alta: IC, TEP maciço, tamponamento, pneumotórax hipertensivo.",s:"IC sobe; se hipotenso, pense em TEP maciço/tamponamento.",n:"Pesa contra IC.",hs:{ic:3,tep:1},hn:{ic:-1}},
 estr:{por:"Estridor ou angioedema = via aérea em risco.",s:"Anafilaxia/angioedema: adrenalina IM e preparar via aérea.",n:"—",hs:{ana:3}}});
Object.assign(SP_RAC.cef.w,{
 kern:{por:"Kernig/Brudzinski são específicos de irritação meníngea, mas pouco sensíveis.",s:"Meningite/HSA sobem.",n:"Não exclui meningite.",hs:{men:2,hsa:1}},
 glas:{por:"Alteração do nível de consciência com cefaleia = causa secundária grave (meningite, hemorragia, HIC).",s:"TC e investigação imediata.",n:"—",hs:{men:1,avc:1,hic:1}},
 foc:{por:"Déficit focal ao exame = lesão estrutural.",s:"TC imediata; protocolo AVC se janela.",n:"—",hs:{avc:3,hic:2}},
 papi:{por:"Papiledema = hipertensão intracraniana.",s:"Neuroimagem antes de PL.",n:"—",hs:{hic:4}},
 artt:{por:"Artéria temporal espessada, dolorosa ou sem pulso é muito sugestiva de arterite temporal.",s:"VHS/PCR e corticoide sem esperar biópsia se alta suspeita.",n:"—",hs:{art:4}}});
Object.assign(SP_RAC.febre.w,{
 tec:{por:"Má perfusão periférica é sinal precoce de choque.",s:"Sepse/choque: volume, lactato, ATB.",n:"—",hs:{sep:3}},
 rigx:{por:"Rigidez de nuca com febre = meningite até prova em contrário.",s:"ATB empírico na 1ª hora.",n:"Pesa contra (pouco sensível).",hs:{men:3},hn:{men:-1}},
 pet:{por:"Febre + petéquias/púrpura = meningococcemia até prova em contrário; também dengue.",s:"ATB imediato (ceftriaxona) se estado geral comprometido.",n:"—",hs:{men:3,sep:2,den:1}},
 laco:{por:"Prova do laço positiva coloca a dengue no grupo B (hemograma obrigatório).",s:"Dengue sobe; grupo B.",n:"—",hs:{den:2}},
 crep:{por:"Crepitações focais apontam pneumonia como foco.",s:"Pneumonia: RX.",n:"—",hs:{pnm:3}},
 amig:{por:"Exsudato amigdaliano entra no Centor/McIsaac.",s:"Faringite bacteriana sobe.",n:"—",hs:{far:2}},
 gio:{por:"Giordano positivo com febre sugere pielonefrite.",s:"Pielonefrite: EAS, urocultura.",n:"—",hs:{itu:2}},
 cel:{por:"Foco cutâneo identificado.",s:"Infecção de pele: demarcar, avaliar abscesso; dor desproporcional ou crepitação = fasceíte.",n:"—",hs:{pel:3}}});
// ---------- roteiros das doenças (illness scripts) ----------
// q = quem tem · c = como se apresenta · s = o que confirma · x = o que afasta · a = alerta
const SP_SCR={
 sca:{q:"Homem > 45 e mulher > 55 anos, HAS, DM, tabagismo, dislipidemia, DAC prévia. Idosos, diabéticos e mulheres têm mais apresentação atípica.",c:"Desconforto retroesternal em aperto/peso > 10–20 min, ao esforço ou em repouso, com irradiação e sintomas autonômicos.",s:"ECG (supra de ST ou infra dinâmico) e curva de troponina.",x:"ECG e troponinas seriadas normais com HEART ≤ 3, ou diagnóstico alternativo claro.",a:"Dor reprodutível à palpação ou queimação não excluem sozinhas."},
 dis:{q:"HAS mal controlada, > 50 anos, Marfan, valva bicúspide, cirurgia aórtica, cocaína, gestação.",c:"Dor súbita, máxima no início, lancinante, torácica ou dorsal, pode migrar; síncope, déficit neurológico, isquemia de membro.",s:"AngioTC de aorta (ou ECO transesofágico).",x:"ADD-RS 0–1 com D-dímero < 500 ng/mL.",a:"Não dar AAS/anticoagulante antes da imagem."},
 tep:{q:"Imobilização, cirurgia/trauma recente, câncer, TVP/TEP prévio, estrogênio, gestação/puerpério.",c:"Dispneia súbita, dor pleurítica, taquicardia, hipoxemia, hemoptise; síncope ou choque no maciço.",s:"AngioTC de tórax; disfunção de VD no ECO e TVP no USG sustentam.",x:"PERC negativo com baixa suspeita; ou Wells ≤ 4 com D-dímero negativo (ajustado à idade)."},
 ptx:{q:"Homem jovem, alto, magro, tabagista; DPOC; trauma ou procedimento.",c:"Dor pleurítica súbita unilateral com dispneia.",s:"RX de tórax ou USG (sem deslizamento pleural, ponto pulmonar).",x:"Deslizamento pleural presente no USG.",a:"Hipotensão + desvio de traqueia = hipertensivo: descomprimir antes da imagem."},
 peri:{q:"Jovem pós-viral; pós-IAM, IRC, doença autoimune, neoplasia.",c:"Dor pleurítica retroesternal que melhora sentado e inclinado para frente e piora deitado; febre baixa.",s:"≥ 2 de: dor típica, atrito, supra difuso com infra de PR, derrame pericárdico (ESC 2015).",x:"ECG e ECO normais, sem atrito, com outra causa para a dor."},
 pnm:{q:"Idoso, DPOC, tabagista, etilista, imunossuprimido.",c:"Febre, tosse produtiva, dispneia, dor pleurítica, crepitações focais.",s:"Infiltrado novo no RX (ou consolidação no USG).",x:"RX normal com ausculta e sinais vitais normais (RX muito precoce pode ser normal)."},
 eso:{q:"Obesidade, refluxo prévio, álcool, refeições volumosas.",c:"Queimação retroesternal pós-prandial, piora deitado, regurgitação; o espasmo imita angina e também melhora com nitrato.",s:"Diagnóstico de exclusão no PS; EDA ambulatorial.",x:"—",a:"Alívio com antiácido não diferencia de SCA."},
 ost:{q:"Esforço ou trauma recente, tosse intensa, costocondrite.",c:"Dor localizada, reprodutível à palpação, piora com movimento.",s:"Exame físico com ECG normal e baixo risco.",x:"Sintomas autonômicos, ECG alterado, fatores de risco altos."},
 ans:{q:"História de ansiedade/pânico.",c:"Palpitações, parestesias periorais, dispneia, medo intenso.",s:"Diagnóstico de exclusão.",x:"Qualquer achado objetivo (SpO₂ baixa, ECG ou troponina alterados)."},
 apd:{q:"10–30 anos, mas qualquer idade; idosos e gestantes têm apresentação atípica.",c:"Dor periumbilical que migra para a FID em 12–24 h, anorexia, náusea depois da dor, febre baixa.",s:"Alvarado alto + exame; USG (jovem/gestante) ou TC (adulto).",x:"Alvarado ≤ 4 com reavaliação; imagem normal com apêndice visualizado."},
 bil:{q:"Mulher > 40, obesidade, multiparidade, emagrecimento rápido.",c:"Dor em HCD/epigástrio pós-prandial; cólica < 6 h; colecistite > 6 h com febre e Murphy; colangite = febre + icterícia + dor.",s:"USG (cálculo, parede > 4 mm, Murphy ultrassonográfico); enzimas canaliculares e bilirrubinas (Tokyo 2018).",x:"USG e enzimas normais."},
 pan:{q:"Litíase biliar, etilismo; hipertrigliceridemia, fármacos, pós-CPRE.",c:"Dor epigástrica intensa em faixa para o dorso, vômitos.",s:"2 de 3: dor típica, lipase > 3× LSN, imagem (Atlanta 2012).",x:"Lipase normal com dor atípica."},
 obs:{q:"Cirurgia abdominal prévia (bridas), hérnias, neoplasia de cólon no idoso, volvo.",c:"Cólica, distensão, vômitos (precoces se alta), parada de gases e fezes.",s:"TC de abdome (ponto de transição); RX com níveis hidroaéreos.",x:"Eliminação de gases/fezes com abdome não distendido."},
 ect:{q:"Mulher em idade fértil; DIP prévia, cirurgia tubária, DIU, reprodução assistida, ectópica prévia.",c:"Atraso menstrual com dor pélvica unilateral ± sangramento vaginal; se rota, choque.",s:"β-hCG positivo e USG transvaginal sem gestação intrauterina.",x:"β-hCG negativo, ou gestação intrauterina confirmada."},
 hda:{q:"AINE, álcool, H. pylori, cirrose (varizes), anticoagulante.",c:"Hematêmese, melena, tontura ou síncope.",s:"Clínico + EDA; Glasgow-Blatchford estratifica.",x:"Toque retal sem melena e Hb estável."},
 gec:{q:"Contato com doentes, alimento suspeito.",c:"Vômitos e diarreia, dor difusa em cólica, febre baixa.",s:"Clínico.",x:"Dor localizada que antecede os vômitos, dor persistente sem diarreia, peritonite.",a:"\"Gastroenterite\" sem diarreia é um diagnóstico perigoso: pense em apendicite e obstrução."},
 "abd.dis":{q:"AINE, álcool, H. pylori.",c:"Queimação epigástrica relacionada à alimentação, sem sinais de alarme.",s:"Clínico.",x:"Sinais de alarme: sangramento, perda de peso, disfagia, > 60 anos com sintoma novo."},
 ren:{q:"Homem 20–50 anos, cálculo prévio, baixa ingesta hídrica; ITU em mulheres.",c:"Cólica lombar intensa que irradia para a virilha, agitação, hematúria.",s:"EAS com hematúria; USG ou TC sem contraste.",x:"Sem hematúria e USG sem hidronefrose (não exclui totalmente).",a:"Primeira \"cólica renal\" após os 50 anos: exclua aneurisma de aorta."},
 iam:{q:"≥ 50 anos, diabético, fatores de risco cardiovascular.",c:"Dor epigástrica, náusea, sudorese; parede inferior.",s:"ECG (D2, D3, aVF) e troponina.",x:"ECG e troponina normais."},
 div:{q:"> 50 anos, dieta pobre em fibras, obesidade.",c:"Dor contínua em FIE há dias, febre, alteração do hábito intestinal.",s:"TC de abdome com contraste.",x:"TC normal."},
 isq:{q:"> 60 anos, FA, IC, vasculopatia; aneurisma: homem > 65, tabagista.",c:"Isquemia: dor súbita intensa, desproporcional ao exame. Aneurisma roto: dor abdominal/lombar + hipotensão + massa pulsátil.",s:"AngioTC (lactato alto é tardio).",x:"AngioTC normal."},
 bro:{q:"Asma/DPOC conhecida, tabagismo; gatilho (infecção, alérgeno, abandono do tratamento).",c:"Sibilância, tosse, aperto torácico, piora progressiva.",s:"Clínico; pico de fluxo; resposta ao broncodilatador.",x:"MV simétrico sem sibilos.",a:"\"Tórax silencioso\" é sinal de gravidade, não de melhora."},
 ic:{q:"Idoso, HAS, DAC, IC prévia; gatilhos: má adesão, sal, arritmia, infecção, SCA.",c:"Dispneia progressiva aos esforços, ortopneia, DPN, edema, ganho de peso.",s:"Congestão no RX, linhas B no USG, BNP elevado, turgência jugular.",x:"BNP < 100 pg/mL (NT-proBNP < 300)."},
 ana:{q:"Exposição a alimento, medicamento, picada de inseto, látex.",c:"Minutos a horas: urticária/angioedema com sintomas respiratórios, hipotensão ou gastrointestinais.",s:"Clínico (critérios WAO).",x:"Sem exposição e sem achados de pele/mucosa (até 20% não têm pele).",a:"Tratamento é adrenalina IM, não exame."},
 enx:{q:"Mulher 15–50 anos, história familiar, crises prévias semelhantes.",c:"Unilateral, pulsátil, moderada/forte, piora com atividade, náusea, foto/fonofobia, 4–72 h; aura em 1/3.",s:"Critérios ICHD-3 + exame neurológico normal + padrão habitual.",x:"Qualquer bandeira vermelha (SNOOP)."},
 ten:{q:"Estresse, privação de sono, postura.",c:"Bilateral, em pressão, leve/moderada, sem náusea.",s:"Clínico.",x:"Bandeiras vermelhas."},
 hsa:{q:"35–65 anos, HAS, tabagismo, rim policístico, aneurisma na família.",c:"Cefaleia em trovoada, a pior da vida, vômitos, rigidez de nuca, síncope.",s:"TC ≤ 6 h do início; depois, PL (xantocromia) ou angioTC.",x:"Ottawa negativa, ou TC normal ≤ 6 h do início (TC de 3ª geração)."},
 men:{q:"Qualquer idade; imunossupressão, otite/sinusite, TCE, neurocirurgia.",c:"Febre, cefaleia, rigidez de nuca, alteração mental (tríade em < 50%); petéquias = meningococo.",s:"LCR.",x:"Ausência conjunta de febre, rigidez e alteração mental.",a:"ATB na 1ª hora: não espere TC nem PL."},
 avc:{q:"Idoso, HAS, FA, anticoagulante.",c:"Déficit focal súbito; na hemorragia, cefaleia e vômitos.",s:"TC (hemorragia); RM com difusão (isquemia).",x:"TC normal NÃO exclui isquemia precoce."},
 hic:{q:"Câncer, imunossupressão, > 50 anos.",c:"Cefaleia progressiva, matinal, piora com Valsalva/decúbito, vômitos, papiledema.",s:"Neuroimagem.",x:"Neuroimagem normal."},
 art:{q:"> 50 anos, mulher, polimialgia reumática.",c:"Cefaleia temporal nova, claudicação de mandíbula, alteração visual, artéria temporal dolorosa.",s:"VHS/PCR elevados; USG ou biópsia da artéria.",x:"VHS e PCR normais.",a:"Risco de cegueira: corticoide sem esperar a biópsia se a suspeita for alta."},
 ges:{q:"Gestação > 20 semanas e puerpério (até 6 semanas).",c:"Pré-eclâmpsia: cefaleia + PA ≥ 140/90 + proteinúria ou escotomas. TVC: cefaleia progressiva, convulsão, déficit.",s:"PA, proteinúria, plaquetas, enzimas; TVC: venografia por TC/RM.",x:"PA e laboratório normais."},
 itu:{q:"Mulher, idoso, sonda vesical, DM.",c:"Disúria, polaciúria; pielonefrite = febre + dor lombar + Giordano.",s:"EAS + urocultura.",x:"EAS sem leucocitúria."},
 far:{q:"Crianças e jovens; contato com doentes.",c:"Odinofagia, febre, exsudato, adenomegalia; ausência de tosse favorece estreptococo.",s:"Centor/McIsaac + teste rápido.",x:"Tosse, coriza, conjuntivite (viral)."},
 pel:{q:"Porta de entrada na pele, edema, DM, insuficiência venosa.",c:"Placa eritematosa, quente e dolorosa, progressiva.",s:"Clínico; USG se suspeita de abscesso.",x:"Eritema bilateral e simétrico (estase, não celulite).",a:"Dor desproporcional, crepitação ou bolhas = fasceíte necrosante: cirurgia."},
 den:{q:"Área endêmica, época de chuvas, casos na região.",c:"Febre alta por 2–7 dias, mialgia, dor retro-orbitária, exantema; fase crítica na defervescência (3º–7º dia).",s:"NS1 até o 5º dia; sorologia após o 6º.",x:"Foco bacteriano claro (coinfecção existe)."},
 sep:{q:"Idosos, imunossuprimidos, comorbidades, procedimento ou internação recente.",c:"Infecção + disfunção orgânica: confusão, hipotensão, taquipneia, oligúria, má perfusão.",s:"Disfunção orgânica (SOFA ≥ 2), lactato.",x:"Sem disfunção orgânica na reavaliação."},
 neu:{q:"Quimioterapia nos últimos 7–14 dias, neoplasia hematológica.",c:"Febre ≥ 38 °C com neutrófilos < 500.",s:"Hemograma.",x:"Neutrófilos normais.",a:"ATB na 1ª hora, antes do resultado se a suspeita for forte."},
 vir:{q:"Contato com doentes; sazonal.",c:"Febre de 1–3 dias, mialgia, coriza, bom estado geral.",s:"Clínico.",x:"Febre > 3–5 dias, piora, foco bacteriano ou sinais de alarme."},
 pro:{q:"TB (contato, emagrecimento, sudorese noturna), endocardite (valvopatia, drogas EV), neoplasia, doença autoimune.",c:"Febre > 14 dias sem foco aparente.",s:"Investigação dirigida.",x:"—"}
};
const spScr=(id,k)=>SP_SCR[id+"."+k]||SP_SCR[k];
// ---------- efeitos de um item por resposta ----------
function spRacEf(w,it){ if(!w) return [];
  if(it.t==="y") return [["SIM",w.hs||{}],["NÃO",w.hn||{}]];
  return it.o.map(o=>[o[0],(w.ho||{})[o[0]]||{}]); }
function spRacSepar(id,it,RC){
  const R=SP_RAC[id], w=R.w[it.k]; if(!w) return null;
  const set=spRacSet(RC); if(set.length<2) return null;
  let best=null;
  spRacEf(w,it).forEach(([lab,e])=>{ const vals=set.map(h=>[h,e[h]||0]); vals.sort((a,b)=>b[1]-a[1]);
    const d=vals[0][1]-vals[vals.length-1][1]; if(!best||d>best.d) best={d,hi:vals[0][0],lo:vals[vals.length-1][0],lab,up:vals[0][1]}; });
  return best;
}
// quanto a pergunta mexe nas hipóteses em jogo (peso maior para as que lideram)
function spRacInfo(id,it,RC){
  const R=SP_RAC[id], w=R.w[it.k]; if(!w) return {d:0,txt:""}; const set=spRacSet(RC), H=R.H;
  const ef=spRacEf(w,it); if(!ef.length) return {d:0,txt:""};
  const wt=(h,i)=>i<2?1:i<4?0.7:0.5;
  const sw=set.map((h,i)=>{ const vals=ef.map(([,e])=>e[h]||0); const mx=Math.max(...vals), mn=Math.min(...vals);
    return {h, s:Math.min(4,mx-mn)*wt(h,i), best:ef[vals.indexOf(mx)][0], up:mx}; }).filter(o=>o.s>0).sort((a,b)=>b.s-a.s);
  const d=sw.reduce((a,o)=>a+o.s,0);
  let txt="";
  if(sw.length>=2 && sw[0].best!==sw[1].best) txt=`separa ${H[sw[0].h][0]} de ${H[sw[1].h][0]}`;
  else if(sw.length>=2) txt=`pesa em ${H[sw[0].h][0]} e ${H[sw[1].h][0]}`;
  else if(sw.length) txt=`reforça ou enfraquece ${H[sw[0].h][0]}`;
  return {d,txt,sw};
}
function spRacSet(RC){ const t=RC.hs.filter(h=>!h.ex).slice(0,4).map(h=>h.k);
  RC.hs.filter(h=>h.cm&&!h.ex&&!t.includes(h.k)&&h.s>=0).slice(0,2).forEach(h=>t.push(h.k)); return t; }
const SP_REGK={PERC:["hemo","tvp","tep","est"],OTTAWA:["rig","sinc","esf","flex"],ADD:["aor","pul"],ALVARADO:["migr","anor","fidx","blu"],QSOFA:["conf"],CRB65:["conf"],SNOOP:["feb","imu","def","hab","val","ges","tra"],WELLS:["tvp","tep","hemo"],HEART:["fr","car"],DENGUE:["alar","tont","com","laco"]};
// próxima melhor pergunta
function spRacNBQ(id,RC){
  const R=SP_RAC[id], Q=SP_ANAM[id], v=RC.x.v, H=R.H;
  const cand=Q.it.filter(it=>R.w[it.k]&&spAnVis(it,RC.x.sx)&&(v[it.k]==null||(Array.isArray(v[it.k])&&!v[it.k].length)));
  const ESQ=typeof spEsquecidas==="function"?spEsquecidas(id):{};
  const nresp=Object.values(v).filter(x=>x!=null&&(!Array.isArray(x)||x.length)).length;
  const out=cand.map(it=>{ const b=spRacInfo(id,it,RC); let sc=b.d; const why=[];
    if(b.d>=1&&b.txt) why.push(b.txt);
    Object.entries(RC.rg).forEach(([n,r])=>{ if((SP_REGK[n]||[]).includes(it.k)&&r.cor==="n"&&r.falta&&r.falta.length){ const ex=n==="PERC"?" (pode excluir TEP)":n==="OTTAWA"?" (pode excluir HSA)":""; sc+=ex?2.5:1; why.push("completa o "+r.n.split(" (")[0]+ex); } });
    const rf=spRacEf(R.w[it.k],it).some(([,e])=>Object.entries(e).some(([h,p])=>p>=3&&H[h]&&H[h][2]&&!RC.hs.find(x=>x.k===h&&x.ex)));
    if(rf){ sc+=0.5; why.push("rastreia causa grave"); }
    if(it.nt) sc-= nresp<5 ? 2 : 0.8;
    const esq=(ESQ[it.k]||0); if(esq>=2&&sc>=1){ sc+=Math.min(1.5,0.5*esq); why.unshift(`você deixou de fazer em ${esq} casos`); }
    return {it,sc,why}; }).filter(o=>o.sc>=1.5&&o.why.length).sort((a,b)=>b.sc-a.sc);
  return out.slice(0,3);
}
function spRacNBQH(NB){
  if(!NB.length) return `<div class="spnbq done"><b>Próxima melhor pergunta</b><span>As perguntas que mais mudariam o raciocínio já foram respondidas. Vá para a pausa diagnóstica (painel à direita).</span></div>`;
  const [f,...r]=NB;
  return `<div class="spnbq"><b>Próxima melhor pergunta</b><button data-spnbq="${f.it.k}"><i>1</i><span><em>${f.it.nt?"Examine":"Pergunte"}:</em> ${esc(f.it.q)}<small>${f.why.map(w=>w.startsWith("você")?`<b class="spesq">${esc(w)}</b>`:esc(w)).join(" · ")}</small></span></button>${r.length?`<div class="spnbq2">depois: ${r.map(n=>`<button data-spnbq="${n.it.k}" title="${esc(n.why.join(" · "))}">${n.it.nt?"[exame] ":""}${esc(n.it.q)}</button>`).join("")}</div>`:""}</div>`;
}
// ---------- pausa diagnóstica ----------
function spRacPausa(id,RC){
  const R=SP_RAC[id], vis=RC.hs.filter(h=>!h.ex), top=vis[0]; if(!top||top.s<1) return "";
  const dd=vis.slice(1,4).filter(h=>h.s>=1);
  const np=vis.filter(h=>h.cm&&h.k!==top.k&&h.s>=0).slice(0,4);
  const contra=top.mot.filter(m=>m.startsWith("↓")).map(m=>m.slice(2));
  const outros=[]; const seen=new Set();
  RC.trail.forEach(t=>{ if(t.p>=2&&t.h!==top.k&&!RC.trail.some(u=>u.lab===t.lab&&u.h===top.k&&u.p>0)&&!seen.has(t.lab)){ seen.add(t.lab); outros.push(t.lab+" → favorece "+R.H[t.h][0]); } });
  const naoEnc=[...contra.map(c=>c+" (pesa contra)"),...outros].slice(0,6);
  return `<div class="sppausa"><div class="spract">Pausa diagnóstica <span class="spd" style="margin:0">antes de fechar a conduta</span></div>
   <div class="sppq"><b>1. Diagnóstico de trabalho</b><span>${esc(top.n)}${dd.length?` · diferenciais: ${esc(dd.map(h=>h.n).join(", "))}`:""}</span></div>
   <div class="sppq"><b>2. O que não pode passar e ainda não foi excluído</b>${np.length?np.map(h=>{ const sc=spScr(id,h.k); return `<span>⚠ ${esc(h.n)}${sc&&sc.x&&sc.x!=="—"?` <small>— exclui com: ${esc(sc.x)}</small>`:""}</span>`; }).join(""):`<span>Nenhuma causa grave pendente.</span>`}</div>
   <div class="sppq"><b>3. O que não encaixa na hipótese principal</b>${naoEnc.length?naoEnc.map(t=>`<span>• ${esc(t)}</span>`).join(""):`<span>Nada nas respostas contradiz a hipótese principal.</span>`}</div>
   <div class="sppq"><b>4. Se eu estiver errado, o que eu veria?</b><span>${(()=>{ const sc=spScr(id,top.k); return sc?esc(sc.x):"—"; })()}</span></div>
   <div class="spbtns"><button class="spbp" id="spRacIns">Inserir raciocínio no #A</button><button id="spRacSalva">Salvar caso para revisão</button></div></div>`;
}
function spRacTexto(id,RC){
  const vis=RC.hs.filter(h=>!h.ex&&h.s>=1), exc=RC.hs.filter(h=>h.ex);
  const L=[];
  if(vis.length) L.push("HIPÓTESE PRINCIPAL: "+vis[0].n+(vis.length>1?". DIFERENCIAIS: "+vis.slice(1,4).map(h=>h.n).join(", "):""));
  if(exc.length) L.push("AFASTADO POR REGRA CLÍNICA: "+exc.map(h=>h.n+" ("+h.by+")").join(", "));
  const rg=Object.values(RC.rg).filter(r=>r.cor!=="n"||/parcial/.test(r.res)).map(r=>r.n.split(" (")[0]+" "+r.res.split(" — ")[0].replace(/\s*\(.*?\)/g,""));
  if(rg.length) L.push("ESCORES: "+rg.join("; "));
  const np=RC.hs.filter(h=>h.cm&&!h.ex&&vis[0]&&h.k!==vis[0].k&&h.s>=1).map(h=>h.n);
  if(np.length) L.push("EM INVESTIGAÇÃO: "+np.join(", "));
  return ("RACIOCÍNIO: "+L.join(". ")+".").toUpperCase();
}
function spRacInsere(){
  const p=SP(), a=spAn(); if(!a.id||!SP_RAC[a.id]) return; const RC=spRacCalc(a.id,a.v); const ln=spRacTexto(a.id,RC);
  let t=p.txt; const wasGen=t===p.gen; t=t.replace(/^RACIOCÍNIO:.*\n?/m,"");
  const i=t.indexOf("#P:"); t = i>=0 ? t.slice(0,i).replace(/\s*$/,"")+"\n"+ln+"\n\n"+t.slice(i) : t+"\n"+ln;
  p.txt=t; if(wasGen) p.gen="\u0000"; spSalva(); spRender(); toast("Raciocínio inserido no #A");
}

function spRacCard(id,h,v){
  const sc=spScr(id,h.k), R=SP_RAC[id], Q=SP_ANAM[id], sx=spAn().sx; if(!sc) return "";
  const fav=h.mot.filter(m=>m.startsWith("↑")).map(m=>m.slice(2)), con=h.mot.filter(m=>m.startsWith("↓")).map(m=>m.slice(2));
  const falta=Q.it.filter(it=>R.w[it.k]&&spAnVis(it,sx)&&(v[it.k]==null||(Array.isArray(v[it.k])&&!v[it.k].length))&&spRacEf(R.w[it.k],it).some(([,e])=>(e[h.k]||0)!==0)).map(it=>(it.nt?"[exame] ":"")+it.q.replace(/\?$/,""));
  return `<div class="spscr"><p><b>Quem tem:</b> ${esc(sc.q)}</p><p><b>Como se apresenta:</b> ${esc(sc.c)}</p><p><b>Confirma:</b> ${esc(sc.s)}</p><p><b>Afasta:</b> ${esc(sc.x)}</p>${sc.a?`<p class="spscra">⚠ ${esc(sc.a)}</p>`:""}
   <div class="spscrP"><b>Neste paciente</b>${fav.length?`<span class="f">A favor: ${esc(fav.join("; "))}</span>`:""}${con.length?`<span class="c">Contra: ${esc(con.join("; "))}</span>`:""}${falta.length?`<span class="q">Ainda falta: ${esc(falta.slice(0,6).join("; "))}</span>`:`<span>Todas as perguntas relevantes já foram feitas.</span>`}</div></div>`;
}

// ===== REVISÃO DE CASOS (só neste navegador, sem identificação do paciente) =====
function spCasos(){ return spLS("rr_casos",[]); }
function spCasoSalva(){
  const a=spAn(); if(!a.id||!SP_RAC[a.id]) return toast("Use a anamnese por cliques primeiro");
  const RC=spRacCalc(a.id,a.v), vis=RC.hs.filter(h=>!h.ex);
  const R=SP_RAC[a.id], Q=SP_ANAM[a.id];
  // perguntas-chave que ficaram sem resposta (as que separariam as hipóteses)
  const falt=Q.it.filter(it=>R.w[it.k]&&spAnVis(it,RC.x.sx)&&(a.v[it.k]==null||(Array.isArray(a.v[it.k])&&!a.v[it.k].length))).map(it=>{ const b=spRacInfo(a.id,it,RC); return [it.k,b.d]; }).filter(x=>x[1]>=2.5).map(x=>x[0]);
  const c={id:Date.now(), dt:(d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`)(new Date()), up:Date.now(), _p:1, q:a.id, id_:RC.x.id, sx:RC.x.sx,
    top:vis.slice(0,4).map(h=>[h.k,h.s]), cm:vis.filter(h=>h.cm&&h.k!==(vis[0]||{}).k).map(h=>h.k), exc:RC.hs.filter(h=>h.ex).map(h=>h.k),
    reg:Object.values(RC.rg).map(r=>r.n.split(" (")[0]+": "+r.res.split(" — ")[0]), nr:Object.keys(a.v).filter(k=>a.v[k]!=null).length, falt, dx:"", nota:""};
  const L=spCasos(); L.unshift(c); spLSset("rr_casos",L.slice(0,1000)); toast("Caso salvo para revisão (aba Casos)"); spSyncPush();
}
function spCasosH(){
  const L=spCasos(), p=SP(), f=p.cf||"";
  const nomeQ=k=>SP_ROT[k]?SP_ROT[k].n:k, nomeH=(q,k)=>SP_RAC[q]&&SP_RAC[q].H[k]?SP_RAC[q].H[k][0]:k;
  const qlab=(q,k)=>{ const it=(SP_ANAM[q]||{it:[]}).it.find(i=>i.k===k); return it?it.q.replace(/\?$/,""):k; };
  if(!L.length) return `<div class="spcasos">${spSyncH()}<p class="spd">Nenhum caso salvo. No fim do atendimento, use <b>Salvar caso para revisão</b> na pausa diagnóstica (aba Roteiro). ${spSyncCfg().url?"Vai para o seu servidor e aparece em todos os computadores conectados":"Fica só neste navegador"}, sem nome do paciente.</p></div>`;
  const qs=[...new Set(L.map(c=>c.q))];
  const F=f?L.filter(c=>c.q===f):L;
  // padrões
  const comDx=F.filter(c=>c.dx), acerto=comDx.filter(c=>c.top[0]&&c.dx===c.top[0][0]).length, noTop3=comDx.filter(c=>c.top.slice(0,3).some(t=>t[0]===c.dx)).length;
  const cnt={}; F.forEach(c=>(c.falt||[]).forEach(k=>{ const key=c.q+"|"+k; cnt[key]=(cnt[key]||0)+1; }));
  const esq=Object.entries(cnt).sort((a,b)=>b[1]-a[1]).slice(0,6);
  const pend={}; F.forEach(c=>(c.cm||[]).forEach(k=>{ const key=c.q+"|"+k; pend[key]=(pend[key]||0)+1; }));
  const pe=Object.entries(pend).sort((a,b)=>b[1]-a[1]).slice(0,4);
  return `<div class="spcasos">${spSyncH()}
   <div class="spcf"><button class="${!f?"on":""}" data-spcf="">Todos (${L.length})</button>${qs.map(q=>`<button class="${f===q?"on":""}" data-spcf="${q}">${esc(nomeQ(q))} (${L.filter(c=>c.q===q).length})</button>`).join("")}</div>
   <div class="sppadr"><b>Padrões</b>
    <span>Diagnóstico final informado em ${comDx.length} de ${F.length} casos${comDx.length?` · hipótese nº 1 certa em ${acerto} (${Math.round(100*acerto/comDx.length)}%) · entre as 3 primeiras em ${noTop3} (${Math.round(100*noTop3/comDx.length)}%)`:" — preencha o diagnóstico final para medir sua calibração"}.</span>
    ${esq.length?`<span><b>Perguntas-chave que você mais deixou de fazer:</b> ${esq.map(([k,n])=>{ const [q,i]=k.split("|"); return esc(qlab(q,i))+` (${n}×${f?"":", "+esc(nomeQ(q))})`; }).join(" · ")}</span>`:""}
    ${pe.length?`<span><b>Causas graves que ficaram sem excluir ao salvar:</b> ${pe.map(([k,n])=>{ const [q,h]=k.split("|"); return esc(nomeH(q,h))+` (${n}×)`; }).join(" · ")}</span>`:""}
   </div>
   ${F.slice(0,60).map(c=>{ const H=SP_RAC[c.q]?SP_RAC[c.q].H:{}; return `<div class="spcaso"><div class="spcah"><b>${esc(nomeQ(c.q))}</b><span>${esc(c.dt)} · ${c.id_!=null?c.id_+" a":"idade ?"} · ${c.sx||"?"} · ${c.nr} respostas</span><button data-spcdel="${c.id}" title="apagar">✕</button></div>
     <small>Hipóteses ao salvar: ${esc(c.top.map(t=>nomeH(c.q,t[0])).join(" › "))}</small>
     ${c.exc.length?`<small>Excluídas por regra: ${esc(c.exc.map(k=>nomeH(c.q,k)).join(", "))}</small>`:""}
     ${(c.falt||[]).length?`<small class="spcaf">Perguntas-chave sem resposta: ${esc(c.falt.map(k=>qlab(c.q,k)).join("; "))}</small>`:""}
     <label class="spcadx">Diagnóstico final <select data-spcdx="${c.id}"><option value="">— informar depois —</option>${Object.entries(H).map(([k,h])=>`<option value="${k}" ${c.dx===k?"selected":""}>${esc(h[0])}</option>`).join("")}<option value="outro" ${c.dx==="outro"?"selected":""}>Outro</option></select>
     ${c.dx&&c.top[0]?(c.dx===c.top[0][0]?`<i class="ok">✓ hipótese nº 1</i>`:c.top.some(t=>t[0]===c.dx)?`<i class="mid">estava nos diferenciais</i>`:`<i class="no">não estava nas hipóteses</i>`):""}</label>
     <input class="spcanota" data-spcnota="${c.id}" placeholder="Aprendizado deste caso (opcional)" value="${esc(c.nota||"")}"></div>`; }).join("")}
   <div class="spbtns"><button id="spCasosCopia">Copiar resumo</button><button id="spCasosLimpa" class="spdanger">Apagar todos os casos</button></div>
   <p class="spd">${spSyncCfg().url?"Sincronizado com o seu servidor (data sem horário, sem nome).":"Fica só neste navegador."} Não registre nome, prontuário ou dado que identifique o paciente.</p></div>`;
}
function spCasosTexto(){ const L=spCasos(); const nomeQ=k=>SP_ROT[k]?SP_ROT[k].n:k, nomeH=(q,k)=>SP_RAC[q]&&SP_RAC[q].H[k]?SP_RAC[q].H[k][0]:k;
  return L.map(c=>`${c.dt} · ${nomeQ(c.q)} · ${c.id_??"?"}a ${c.sx||""} · hipóteses: ${c.top.map(t=>nomeH(c.q,t[0])).join(" > ")} · final: ${c.dx?nomeH(c.q,c.dx):"—"}${c.nota?" · "+c.nota:""}`).join("\n"); }

// ---------- sincronização com o servidor da VM ----------
let spSyncSt={st:"", msg:""};
function spSyncCfg(){ return spLS("rr_sync",{url:"",tok:""}); }
async function spSyncReq(method,path,body){
  const c=spSyncCfg(); if(!c.url||!c.tok) return null;
  const r=await fetch(c.url.replace(/\/+$/,"")+path,{method,headers:{"Authorization":"Bearer "+c.tok,"Content-Type":"application/json"},body:body?JSON.stringify(body):undefined,cache:"no-store"});
  if(r.status===401) throw new Error("senha inválida");
  if(!r.ok) throw new Error("erro "+r.status);
  return r.json();
}
function spSyncMarca(st,msg){ spSyncSt={st,msg,t:new Date().toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"})}; const el=document.querySelector(".spsyncst"); if(el){ el.className="spsyncst "+st; el.textContent=spSyncTxt(); } }
function spSyncTxt(){ const c=spSyncCfg(); if(!c.url) return "Não configurado — os casos ficam só neste navegador.";
  const pend=spCasos().filter(x=>x._p).length+spLS("rr_cdel",[]).length;
  return (spSyncSt.st==="ok"?"✓ Sincronizado":spSyncSt.st==="err"?"⚠ Sem conexão com o servidor":"Configurado")+(spSyncSt.t?" às "+spSyncSt.t:"")+(spSyncSt.msg?" — "+spSyncSt.msg:"")+(pend?` · ${pend} alteração(ões) aguardando envio`:""); }
async function spSyncPush(){
  if(!spSyncCfg().url) return;
  try{
    const dels=spLS("rr_cdel",[]);
    for(const id of dels){ await spSyncReq("DELETE","/casos/"+id); spLSset("rr_cdel",spLS("rr_cdel",[]).filter(x=>x!==id)); }
    const L=spCasos(), pend=L.filter(c=>c._p);
    if(pend.length){ await spSyncReq("POST","/casos",pend.map(({_p,...c})=>c)); const ids=new Set(pend.map(c=>c.id)); const M=spCasos(); M.forEach(c=>{ if(ids.has(c.id)) delete c._p; }); spLSset("rr_casos",M); }
    spSyncMarca("ok","");
  }catch(e){ spSyncMarca("err",e.message); }
}
async function spSyncPull(render){
  if(!spSyncCfg().url) return;
  try{
    await spSyncPush();
    const rem=await spSyncReq("GET","/casos"); if(!Array.isArray(rem)) return;
    const dels=new Set(spLS("rr_cdel",[])), M=new Map(spCasos().map(c=>[c.id,c]));
    rem.forEach(c=>{ if(dels.has(c.id)) return; const l=M.get(c.id); if(!l||(!l._p&&(c.up||0)>=(l.up||0))) M.set(c.id,c); });
    // casos apagados em outro computador: some daqui se não houver alteração pendente
    const remIds=new Set(rem.map(c=>c.id)); for(const [id,c] of M) if(!remIds.has(id)&&!c._p) M.delete(id);
    spLSset("rr_casos",[...M.values()].sort((a,b)=>b.id-a.id));
    spSyncMarca("ok",`${rem.length} casos no servidor`);
    if(render && SP().rtab==="cas") spRender();
  }catch(e){ spSyncMarca("err",e.message); }
}
function spCasoAltera(id,fn){ const L=spCasos(), c=L.find(c=>c.id===id); if(!c) return; fn(c); c.up=Date.now(); c._p=1; spLSset("rr_casos",L); clearTimeout(spCasoAltera._t); spCasoAltera._t=setTimeout(spSyncPush,800); }
function spCasoApaga(id){ spLSset("rr_casos",spCasos().filter(c=>c.id!==id)); if(spSyncCfg().url){ spLSset("rr_cdel",[...spLS("rr_cdel",[]),id]); spSyncPush(); } }
function spSyncH(){ const c=spSyncCfg();
  return `<details class="spsync" ${!c.url||spSyncSt.st==="err"?"open":""}><summary><b>Sincronizar entre computadores</b> <span class="spsyncst ${spSyncSt.st}">${esc(spSyncTxt())}</span></summary>
   <p class="spd">Com o servidor instalado na sua VM, todos os computadores com o mesmo endereço e senha veem os mesmos casos.</p>
   <label>Endereço do servidor<input id="spSyncUrl" placeholder="https://seunome.duckdns.org" value="${esc(c.url||"")}"></label>
   <label>Senha (token)<input id="spSyncTok" type="password" placeholder="cole a senha gerada na instalação" value="${esc(c.tok||"")}"></label>
   <div class="spbtns"><button class="spbp" id="spSyncOk">Salvar e sincronizar</button>${c.url?`<button id="spSyncOff">Desconectar este computador</button>`:""}</div></details>`; }
// frequência com que cada pergunta-chave ficou sem resposta (para a próxima melhor pergunta)
function spEsquecidas(q){ const n={}; spCasos().forEach(c=>{ if(c.q===q) (c.falt||[]).forEach(k=>n[k]=(n[k]||0)+1); }); return n; }

// ===== INÍCIO =====
function drugRow(d){
  const tags = (d.atb?`<span class="pill atb">ATB</span>`:"") + (d.ret?`<span class="pill atb">2 VIAS</span>`:"") + (d.adultOnly?`<span class="pill ad">Adulto</span>`:"") + (d.pedOnly?`<span class="pill ad">Pediatria</span>`:"") + (d.hosp?`<span class="pill ad">Hosp</span>`:"") + (d.sup?`<span class="pill ad">Supl.</span>`:"") + (d.spec?`<span class="pill ad">Espec.</span>`:"") + (d.ntf?`<span class="pill atb">Notif. ${d.ntf}</span>`:(d.ctrl&&!d.hosp)?`<span class="pill atb">${d.ctrl}</span>`:"");
  return `<div class="row" data-drug="${d.id}">${tileIco(d.cat,CAT_COLOR[d.cat],true)}<div class="main"><div class="t">${esc(d.n)}</div><div class="s">${esc(d.com)}</div></div>${tags}${CHEV}</div>`;
}
function buscaGlobal(q){
  const dr = DRUGS.filter(d => drugMode(d) && norm(d.n+" "+d.com+" "+d.ind.map(i=>i.n).join(" ")+" "+catOf(d.cat).n).includes(q));
  const sc = SCORES.filter(x => norm(x.n+" "+x.tag).includes(q));
  const sr = SISREG.filter(r => norm(r.n+" "+r.k+" "+r.c).includes(q)).slice(0,5);
  let h="";
  if(dr.length) h+=`<div class="hdr">Medicamentos</div><div class="group">${dr.map(drugRow).join("")}</div>`;
  if(sc.length) h+=`<div class="hdr">Scores</div><div class="group">${sc.map(x=>`<div class="row" data-score="${x.id}">${tileIco("chart","#4f9dff",true)}<div class="main"><div class="t">${esc(x.n)}</div><div class="s">${esc(x.tag)}</div></div>${CHEV}</div>`).join("")}</div>`;
  if(sr.length) h+=`<div class="hdr">SisReg</div><div class="group">${sr.map(r=>`<div class="row" style="cursor:default">${tileIco("bed","#38b2ac",true)}<div class="main"><div class="code" style="font-size:15px">${r.c}</div><div class="s" style="white-space:normal">${esc(r.n)}</div></div><button class="copy" data-copy="${r.c}">${COPY_IC}</button></div>`).join("")}</div>`;
  const ci = CIDS.filter(([c,n])=>norm(c+" "+n).includes(q)).slice(0,5);
  if(ci.length) h+=`<div class="hdr">CID-10</div><div class="group">${ci.map(cidRow).join("")}</div>`;
  return h || `<div class="empty">Nada encontrado para “${esc(S.q)}”.</div>`;
}
const cidRow = ([c,n]) => `<div class="row" data-cidcopy="${c}"><div class="cidc">${c}</div><div class="main"><div class="t" style="font-size:14.5px">${esc(n)}</div></div><span class="s" style="color:var(--acc);font-size:12px">copiar</span></div>`;
function cidBox(){
  const q=norm((S.cidq||"").trim()), res = q.length>=2 ? CIDS.filter(([c,n])=>norm(c+" "+n).includes(q)).slice(0,8) : [];
  return `<div class="hdr" style="margin-top:18px">Buscar CID-10</div><div class="search" style="margin-bottom:8px">${SEARCH_IC}<input id="cidq" placeholder="Código ou doença (ex.: J06, otite)" value="${esc(S.cidq||"")}" autocomplete="off"></div>
  ${res.length?`<div class="group">${res.map(cidRow).join("")}</div>`:(q.length>=2?`<p class="note" style="margin:0 4px">Nenhum CID na lista para “${esc(S.cidq)}”.</p>`:"")}`;
}
function vHome(){
  const q = norm(S.q.trim());
  let body;
  if(q) body = buscaGlobal(q);
  else {
    const n=S.rx.itens.length;
    const qa = `<div class="qa">
      <div class="c" data-v2="receita"><div class="ic2" style="background:#38b2ac22;color:#38b2ac">${ICON.doc}</div><div class="t">Receita</div><div class="s">${n?`${n} ${n>1?"itens":"item"} · ${vias()} ${vias()>1?"vias":"via"}`:"monte tocando"}</div>${n?`<span class="bdg">${n}</span>`:""}</div>
      <div class="c em" data-v2="emerg"><div class="ic2" style="background:#f0526522;color:#f05265">${ICON.siren}</div><div class="t">Emergência</div><div class="s">${S.modo==="crianca"?"PALS, neonatal, VM":"doses e escores"}</div></div>
      <div class="c" data-v2="cond"><div class="ic2" style="background:#fbbf2422;color:#fbbf24">${ICON.list}</div><div class="t">Condutas</div><div class="s">${S.modo==="crianca"?"pediatria em breve":"dia a dia + receita de alta"}</div></div>
      <div class="c" data-v2="soap"><div class="ic2" style="background:#a78bfa22;color:#a78bfa">${ICON.doc}</div><div class="t">SOAP</div><div class="s">evolução dinâmica</div></div>
      <div class="c" data-dilgo><div class="ic2" style="background:#fb923c22;color:#fb923c">${ICON.diarreia}</div><div class="t">Diluições</div><div class="s">${S.modo==="crianca"?"infusões por peso":"bomba, mL/h e doses"}</div></div></div>`;
    const rec = S.rec.map(drugOf).filter(d=>d && drugMode(d));
    const recHtml = rec.length?`<div class="hdr" style="margin-top:14px">Recentes</div><div class="chips">${rec.map(d=>`<button class="chip" data-drug="${d.id}">${esc(d.n)}</button>`).join("")}</div>`:"";
    const lg = `<div class="lg"><button data-lg="lista" class="${S.lg==="lista"?"on":""}">${ICON.list}Lista</button><button data-lg="grade" class="${S.lg!=="lista"?"on":""}">${ICON.grid}Grade</button></div>`;
    const TOP=["analg","aine","atb","emet","histam","resp","acido","diarreia"], HOSP=["emerg","atbev"];
    let cats = CATS.filter(c=>!HOSP.includes(c.id)).map(c=>({c,n:DRUGS.filter(d=>d.cat===c.id && drugMode(d)).length})).filter(x=>x.n>0);
    const total=cats.length;
    if(!S.allCats) cats = TOP.map(id=>cats.find(x=>x.c.id===id)).filter(Boolean);
    const more = `<button class="chip" data-allcats style="width:100%;justify-content:center;margin-top:10px">${S.allCats?"Mostrar menos":`Ver todas as ${total} categorias`}</button>`;
    const content = `<div class="sechead"><span class="l">Categorias</span>${lg}</div>` + (S.lg==="lista"
      ? `<div class="group">${cats.map(({c,n})=>`<div class="row" data-cat="${c.id}">${tileIco(c.id,CAT_COLOR[c.id],true)}<div class="main"><div class="t">${esc(c.n)}</div></div><span class="s">${n}</span>${CHEV}</div>`).join("")}</div>`
      : `<div class="tiles">${cats.map(({c})=>`<div class="tile" data-cat="${c.id}">${tileIco(c.id,CAT_COLOR[c.id])}<div class="t">${esc(CAT_SHORT[c.id]||c.n)}</div></div>`).join("")}</div>`) + more;
    body = qa + recHtml + content + cidBox() + `<p class="foot">${DRUGS.filter(d=>drugMode(d)).length} de ${DRUGS.length} medicamentos no modo ${S.modo==="crianca"?"Pediatria":"Adulto"} · bulas ANVISA e diretrizes (SBP, MS, GINA, IDSA). Toque no avatar para editar seus dados. Confira sempre antes de assinar.</p>`;
  }
  return header() + `<div class="search">${SEARCH_IC}<input id="q" placeholder="Buscar remédio, score, SisReg, CID…" value="${esc(S.q)}" autocomplete="off" enterkeyhint="search"></div>` + body;
}
function vCat(){
  const c = catOf(S.cat), ds = DRUGS.filter(d=>d.cat===c.id && drugMode(d));
  return subHeader("Início") + `<div class="mt" style="margin-top:14px">${esc(c.n)}</div><p class="desc">${ds.length} medicamentos</p>
  <div class="group">${ds.map(drugRow).join("")}</div>`;
}
function infBox(ind, K){
  if(!ind || !ind.inf) return "";
  const f=ind.inf;
  if(!(K>0)) return `<div class="banner w">Informe o peso para calcular a vazão em bomba.</div>`;
  const r=calcInf(f,K), u=f.u;
  return `<div class="group" style="margin-top:10px;padding:12px 14px">
    <div class="over" style="margin-bottom:6px">Infusão contínua · ${fmtN(K)} kg</div>
    <div style="font-size:15px;line-height:1.5"><b>${fmtN(r.ini)} mL/h</b> → ${fmtN(f.ini,2)} ${esc(u)}<br><b>${fmtN(r.max)} mL/h</b> → ${fmtN(f.max,2)} ${esc(u)}</div>
    <div class="note" style="margin-top:6px">Diluição padrão: ${esc(f.dil)}. Confira a padronização da sua unidade.</div></div>`;
}
function vDrug(){
  const d = drugOf(S.drug), c = catOf(d.cat);
  let modo = S.modo; if(d.adultOnly) modo="adulto"; if(d.pedOnly) modo="crianca";
  S._rrRenderedMode=modo;
  const inds = d.ind.filter(i => modo==="adulto" ? i.ad : i.pd);
  let ii = S.indSel[d.id] ?? 0; if(ii>=inds.length) ii=0;
  const ind = inds[ii];
  let alerta="", range="", card="", bloqueado=false;
  if(modo!==S.modo) alerta += `<div class="banner w">${d.adultOnly?"Sem dose pediátrica cadastrada"+(d.pedMot?": "+esc(d.pedMot):".")+" Esquema adulto apenas para consulta, sem copiar ou adicionar.":"Medicamento de uso pediátrico — informe peso e idade."}</div>`;
  const K=kg(), M=meses();
  if(modo==="crianca"){
    if(ind?.pd) range = `<p class="note">${esc(ind.pd.txt)}</p>`;
    if(!Number.isFinite(K) || !(K>0) || !Number.isFinite(M) || M<0){ alerta += `<div class="banner w">Informe peso e idade em “Dados do paciente” para calcular.</div>`; bloqueado=true; }
    else if(M>=216){ alerta += `<div class="banner e">Idade incompatível com o modo Pediatria. Confira a unidade da idade ou selecione Adulto.</div>`; bloqueado=true; }
    else { const r = restricao(d,K,M); if(r){ alerta += `<div class="banner e">${esc(r)}</div>`; bloqueado=true; }
      else if(K>=40 && !d.pedOnly) alerta += `<div class="banner w">Peso ≥ 40 kg: considere a dose adulta.</div>`; }
  }
  if(d.hosp) alerta = `<div class="banner w">Uso hospitalar — prescrição para o prontuário (não vai para a receita). Use <b>Copiar</b>.</div>` + alerta;
  else if(d.ntf) alerta = `<div class="banner e">Exige Notificação de Receita ${d.ntf} (talonário numerado da Vigilância Sanitária). O app não emite — use <b>Copiar</b> e transcreva no talonário.</div>` + alerta;
  else if(d.ctrl) alerta = `<div class="banner w">Controle especial (Portaria 344/98, lista ${d.ctrl}) — sai em <b>receituário de controle especial</b>, 2 vias, em página separada.</div>` + alerta;
  else if(d.sup) alerta = `<div class="banner w">Suplemento alimentar / nutracêutico — não é medicamento registrado; evidência clínica limitada. Prescrever com cautela.</div>` + alerta;
  else if(d.spec) alerta = `<div class="banner w">Uso especializado (PCDT / Componente Especializado) — no PS, apenas continuidade ou PEP.</div>` + alerta;
  else if(d.atb) alerta = `<div class="banner w">Antibiótico — receita em 2 vias automaticamente.</div>` + alerta;
  else if(d.ret) alerta = `<div class="banner w">Retenção de receita (ANVISA) — 2 vias automaticamente.</div>` + alerta;
  const indHtml = inds.length>1 ? `<div class="hdr">Indicação</div><div class="chips wrap">${inds.map((x,k)=>`<button class="chip ${k===ii?"on":""}" data-ind="${k}">${esc(x.n)}</button>`).join("")}</div>`
    : inds.length ? `<div class="hdr">${esc(inds[0].n)}</div>` : `<div class="empty">Sem esquema cadastrado.</div>`;
  const precisaPeso = modo==="adulto" && ind && (ind.ak || ind.inf);
  const pesoAd = precisaPeso ? `<div class="group" style="margin-top:10px"><div class="field"><label>Peso</label><input id="kga" inputmode="decimal" value="${esc(S.pac.kg||"")}" placeholder="kg" style="max-width:90px;font-weight:700"><span style="color:var(--sec);font-size:14px">kg</span></div></div>` : "";
  const apIds = Object.keys(d.ap);
  let apHtml="";
  if(ind && !bloqueado){
    const key = `${d.id}|${modo}|${ii}`;
    let apId = S.apSel[key];
    if(!apId || !d.ap[apId]){
      if(modo==="adulto") apId = ind.ad[0].a;
      else if(ind.pd.t==="mgkg") apId = (ind.pd.ap&&ind.pd.ap[0]) || apIds[0];
      else { const v = ind.pd.by==="kg"?K:M; const f = ind.pd.f.find(x=>v<x.ate)||ind.pd.f[ind.pd.f.length-1]; apId = (f.a && d.ap[f.a]) ? f.a : apIds[0]; }
    }
    S._key = key; S._ap = apId;
    const mgk = S.mgk[key];
    const res = calcFor(d, ind, apId, modo, K, M, mgk);
    const MT = (typeof META!=="undefined" && META[d.id]) || {};
    const grp={}; apIds.forEach(a=>{ const f=formaDe(d.ap[a]); (grp[f]=grp[f]||[]).push(a); });
    apHtml = Object.keys(grp).map(f=>`<div class="fgrp">${esc(f)}</div><div class="chips wrap">${grp[f].map(a=>`<button class="chip ${a===apId?"on":""}" data-ap="${a}">${esc(d.ap[a].l)}${MT.rn&&MT.rn[a]===true?'<span class="dot" title="RENAME"></span>':""}</button>`).join("")}</div>`).join("");
    if(res.bloq){ alerta += `<div class="banner e">${esc(res.bloq)}</div>`; }
    else {
      const dk = `${key}|${apId}|${mgk||""}`; S._dk = dk;
      const dr = S.draft[dk] || {pos:res.pos, q:res.q};
      S._res = {pos:dr.pos, q:dr.q};
      const ap = d.ap[apId], nome = `${d.n} ${ap.l}`;
      const on = S.rx.itens.some(i=>i.nome===nome && i.pos===dr.pos);
      const doseRow = (modo==="crianca" && ind.pd.t==="mgkg") ? `<div class="field"><label>Dose</label><input id="fmg" inputmode="decimal" value="${esc(mgk ?? ind.pd.mg)}" style="max-width:80px;font-weight:700"><span class="u" style="color:var(--sec);font-size:14px">mg/kg/dose</span>${(mgk && mgk!==ind.pd.mg)?`<span style="margin-left:auto;font-size:12px;color:var(--orange)">padrão ${fmtN(ind.pd.mg)}</span>`:`<span style="margin-left:auto;font-size:12px;color:var(--ter)">padrão</span>`}</div>` : "";
      card = `<div class="group" style="margin-top:10px">
        <div class="opt" style="cursor:default"><div class="main"><div class="t">${esc(ap.l)}</div><div class="s">${esc(ap.via)}</div>${rnTag(MT.rn&&MT.rn[apId])}${res.info?`<div class="i" id="finfo">${esc(res.info)}</div>`:""}</div></div>
        ${res.manual?`<div style="padding:0 14px"><div class="banner w" style="margin:0 0 10px">${esc(res.nota)}</div></div>`:""}
        ${doseRow}
        <div style="padding:4px 14px 6px"><textarea id="fpos" class="pospill" rows="3" style="width:100%;box-sizing:border-box;border:0;color:inherit;padding:12px 14px;font-family:inherit;resize:vertical" placeholder="Ex.: Tomar 1 comprimido de 8/8 horas por 7 dias.">${esc(dr.pos)}</textarea></div>
        <div class="field"><label>Quantidade</label><input id="fq" value="${esc(dr.q)}" placeholder="Ex.: 1 caixa"></div>
        ${S.draft[dk]?`<div class="field"><button class="tbtn" id="frest">Restaurar cálculo automático</button></div>`:""}
        <button class="detb" data-det>${S.det?"✕  Ocultar detalhes":"ⓘ  Ver detalhes"}</button>
        ${S.det?detalhes(d, ind, modo, res, K):""}
      </div>
      ${infBox(ind, K)}
      <div style="height:64px"></div><div class="stick">${!rrCanUseDrug(d,modo) ? `<div class="banner w" role="status">Esquema bloqueado para o modo ou os dados deste paciente.</div>` : (d.hosp||d.ntf) ? `<button class="btn" id="copyRx">Copiar prescrição</button>` : `<button class="btn" id="addRx" style="${on?"background:var(--green)":""}">${on?"✓ Na receita · tocar para remover":`+ Adicionar à receita${dr.q&&dr.q!=="—"?" · "+esc(dr.q):""}`}</button>`}</div>`;
    }
  }
  const indCard = inds.length>1 ? `<div class="indc"><div class="k">Indicação clínica</div><div class="chips wrap" style="margin-top:8px">${inds.map((x,k)=>`<button class="chip ${k===ii?"on":""}" data-ind="${k}">${esc(x.n)}</button>`).join("")}</div></div>`
    : inds.length ? `<div class="indc"><div class="k">Indicação clínica</div><div class="v">${esc(inds[0].n)}</div></div>` : `<div class="empty">Sem esquema cadastrado.</div>`;
  const icBag=P('<path d="M5 8h14l-1 12H6z"/><path d="M9 8V6a3 3 0 016 0v2"/>'), icDoc=P('<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M10 12h5M10 16h5"/>');
  return subHeader(S.q?"Busca":(CAT_SHORT[c.id]||c.n), "", true) + `
  <div class="over" style="margin-top:14px;color:var(--acc)">${esc(c.n)}</div><div class="mt" style="margin:2px 0 4px">${esc(d.n)}</div>
  <p class="desc">${esc(d.d)}</p>
  <div class="seg2"><button data-rev="com" class="${S.reveal==="com"?"on":""}">${icBag}Comerciais</button><button data-rev="bula" class="${S.reveal==="bula"?"on":""}">${icDoc}Bula</button></div>
  ${S.reveal==="com"?comPanel(d):""}${S.reveal==="bula"?bulaPanel(d):""}
  ${pacCard()}${indCard}${range}${alerta}${apHtml}${card}${secoes(d)}`;
}
function detalhes(d, ind, modo, res, K){
  const it=[];
  if(modo==="crianca" && ind.pd){ it.push(`<b>Faixa de referência:</b> ${esc(ind.pd.txt)}. Escolher um valor da faixa; não somar extremos.`); if(ind.pd.max) it.push(`<b>Dose máxima por tomada:</b> ${fmtN(ind.pd.max)} ${esc(ind.pd.u||"mg")}.`); }
  else if(ind.ak){ it.push(`<b>Faixa de referência:</b> ${esc(ind.ak.txt)}.`); if(ind.ak.max) it.push(`<b>Dose máxima:</b> ${fmtN(ind.ak.max)} ${esc(ind.ak.u||"mg")}.`); }
  else it.push(`<b>Esquema:</b> dose adulta padrão de bula/diretriz para “${esc(ind.n)}”.${(ind.ad||[]).length>1?` Há ${ind.ad.length} esquemas por apresentação.`:""}`);
  if(res && res.info) it.push(`<b>Dose calculada:</b> ${esc(res.info)}${K>0?` (peso ${fmtN(K)} kg)`:""}.`);
  it.push(`<b>Mensuração:</b> gotas e comprimidos em unidades inteiras; arredondar para baixo se próximo do teto.`);
  it.push(`<b>Reavaliação:</b> reavaliar conforme resposta clínica; sinais de alarme exigem nova avaliação.`);
  return `<ul class="detx">${it.map(x=>`<li>${x}</li>`).join("")}</ul>`;
}
function comList(d){ const x=(typeof COM2!=="undefined"&&COM2[d.id])||d.com||""; return [...new Set(x.split(/\s*[,;]\s*/).map(t=>t.trim()).filter(Boolean))]; }
function comPanel(d){
  const l=comList(d);
  return `<div class="reveal"><div class="cbox">${l.map((t,i)=>`<span class="${i===0?"ref":""}">${esc(t)}</span>`).join("")}</div>
  <p class="note" style="margin:10px 0 0">Primeiro nome = referência/mais usado. Genérico pelo nome do princípio ativo (${esc(d.n)}). Disponibilidade varia por região.</p></div>`;
}
function bulaPanel(d){
  const m=(typeof META!=="undefined"&&META[d.id])||{}, b=(typeof bulaDe==="function"&&bulaDe(d))||{};
  const L=a=>`<ul>${a.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`;
  const ad=[], pd=[];
  d.ind.forEach(i=>{ (i.ad||[]).forEach(r=>ad.push(`${i.n} — ${d.ap[r.a]?d.ap[r.a].l+": ":""}${r.p}`)); if(i.ak) ad.push(`${i.n} — ${i.ak.txt}`); if(i.pd&&i.pd.txt) pd.push(`${i.n} — ${i.pd.txt}`); });
  let h=`<h4>Classe / descrição</h4><p>${esc(b.cls?b.cls+". ":"")}${esc(d.d)}</p>`;
  h+=`<h4>Indicações</h4>${L(d.ind.map(i=>i.n))}`;
  h+=`<h4>Apresentações</h4>${L(Object.values(d.ap).map(a=>`${a.l} — ${a.via}`))}`;
  if(ad.length) h+=`<h4>Posologia — adulto</h4>${L(ad)}`;
  if(pd.length && !d.adultOnly) h+=`<h4>Posologia — pediatria</h4>${L(pd)}`;
  if(m.ci) h+=`<h4>Contraindicações</h4>${L(m.ci)}`;
  if(b.ae) h+=`<h4>Reações adversas principais</h4>${L(b.ae)}`;
  if(b.int) h+=`<h4>Interações relevantes</h4>${L(b.int)}`;
  if(b.gest) h+=`<h4>Gestação e lactação</h4><p>${esc(b.gest)}</p>`;
  if(m.ori) h+=`<h4>Cuidados</h4>${L(m.ori)}`;
  const reg = d.ntf?`Notificação de Receita ${d.ntf} (Portaria 344/98).`:d.ctrl?`Controle especial — lista ${d.ctrl} (Portaria 344/98), receituário 2 vias.`:d.atb?"Antimicrobiano — retenção de receita (RDC 471/2021).":d.ret?"Retenção de receita (ANVISA).":d.hosp?"Uso hospitalar.":d.sup?"Suplemento alimentar — não é medicamento registrado; evidência limitada.":"Venda sob prescrição/livre conforme registro.";
  h+=`<h4>Regulação</h4><p>${esc(reg)}</p>`;
  h+=`<p class="note" style="margin-top:10px">Resumo técnico elaborado a partir da bula ANVISA e diretrizes; não substitui a bula. Texto integral: <a href="https://consultas.anvisa.gov.br/#/bulario/" target="_blank" rel="noopener">Bulário Eletrônico ANVISA</a> — buscar “${esc(d.n)}”.</p>`;
  return `<div class="reveal bula">${h}</div>`;
}
function rnTag(v){
  if(v===true) return `<span class="rn y">RENAME: consta</span>`;
  if(v===false) return `<span class="rn n">RENAME: não consta</span>`;
  if(typeof v==="string") return `<span class="rn y">${esc(v)}</span>`;
  return "";
}
const CV = `<svg class="cv" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 5l4 4 4-4"/></svg>`;
function secoes(d){
  const m = (typeof META!=="undefined" && META[d.id]);
  if(!m) return `<p class="foot">Contraindicações e referências deste medicamento ainda em revisão.</p>`;
  const refs = m.refs.map(k=> k==="BULA" ? refBula(d.n) : REFS[k]).filter(Boolean);
  const sec=(ic,col,t,sub,body,open)=>`<details class="sec"${open?" open":""}><summary><div class="ico sm" style="background:${col}22;color:${col}">${ic}</div><div class="tt"><b>${t}</b><span>${sub}</span></div>${CV}</summary>${body}</details>`;
  return sec(P('<path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z"/>'),"#f05265","Contraindicações","Situações em que não deve ser usado",`<ul>${m.ci.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`, S.modo==="crianca")
   + sec(P('<path d="M9 18h6M10 21h4M12 3a6 6 0 00-3.5 10.9V16h7v-2.1A6 6 0 0012 3z"/>'),"#818cf8","Orientações clínicas","Cuidados e observações de uso",`<ul>${m.ori.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`)
   + sec(P('<path d="M3 5h7a2 2 0 012 2v13a2 2 0 00-2-2H3zM21 5h-7a2 2 0 00-2 2v13a2 2 0 012-2h7z"/>'),"#fbbf24","Referências","Fontes bibliográficas",`<ol>${refs.map(x=>`<li>${esc(x)}</li>`).join("")}</ol>`);
}

// ===== RECEITA =====
function vReceita(){
  const v = vias(), auto = S.rx.viasManual==null;
  const semDoc = !S.doc.nome || !S.doc.crm;
  const itens = S.rx.itens.map((it,k)=> S.editIdx===k ? `
    <div class="rx" style="padding:0">
      <div class="field"><label>Remédio</label><input data-e="nome" value="${esc(it.nome)}"></div>
      <div class="field"><label>Quantidade</label><input data-e="q" value="${esc(it.q)}"></div>
      <div class="field"><label>Via</label><input data-e="via" value="${esc(it.via)}"></div>
      <div class="field"><label>Posologia</label><textarea data-e="pos" rows="3">${esc(it.pos)}</textarea></div>
      <div class="field"><button class="tbtn" data-ok>OK</button></div></div>` : `
    <div class="rx"><div class="t"><span>${esc(it.nome||"(sem nome)")}</span>${it.atb?'<span class="pill atb">ATB</span>':""}${it.ctrl?'<span class="pill atb">'+esc(it.ctrl)+'</span>':""}</div>
      <div class="p">${esc(it.pos)}</div><div class="m">${esc(it.via)} · ${esc(it.q)}</div>
      <div class="a"><button class="tbtn" data-ed="${k}">Editar</button>${k>0?`<button class="tbtn" data-up="${k}">Subir</button>`:""}<button class="tbtn red" data-rm="${k}">Remover</button></div></div>`).join("");
  return `<div class="nav"><span></span><button class="navbtn" id="nova">Novo paciente</button></div><div class="lt">Receita</div>
  ${semDoc?`<div class="banner w">Cadastre nome e CRM em <b>Conta</b> (uma vez só).</div>`:""}
  <div class="group"><input class="big" id="pnome" placeholder="Nome do paciente" value="${esc(S.rx.paciente)}" autocomplete="off" autocapitalize="words"></div>
  <div class="group" style="display:grid;grid-template-columns:1fr 1fr;gap:0"><input class="big" id="pidade" placeholder="Idade (opcional)" value="${esc(S.rx.idade||"")}" autocomplete="off" style="font-size:15px"><input class="big" id="psexo" placeholder="Sexo (opcional)" value="${esc(S.rx.sexo||"")}" autocomplete="off" style="font-size:15px"></div>
  <div class="group"><input class="big" id="pend" placeholder="Endereço do paciente (opcional)" value="${esc(S.rx.end||"")}" autocomplete="off" style="font-size:15px"></div>
  ${S.rx.itens.some(i=>i.ctrl)?`<p class="note" style="margin:-4px 4px 8px">Itens de controle especial saem em receituário próprio, 2 vias, com identificação do comprador e fornecedor.</p>`:""}
  <div class="hdr">Medicamentos (${S.rx.itens.length})</div>
  <div class="group">${itens || `<div class="empty">Toque em <b style="color:var(--blue)">+</b> nas apresentações em Dosagens.</div>`}</div>
  <button class="btn2" id="addLivre">Adicionar item manual</button>
  <div class="seg" style="margin-top:6px"><button data-vias="1" class="${v===1?"on":""}">1 via</button><button data-vias="2" class="${v===2?"on":""}">2 vias</button></div>
  <div class="seg" style="margin-top:-6px"><button data-papel="a4" class="${S.rx.papel==="a4"?"on":""}">A4</button><button data-papel="a5" class="${S.rx.papel==="a5"?"on":""}">A5</button></div>
  ${auto && v===2 ? `<p class="note" style="margin:-6px 4px 0;color:var(--orange)">2 vias automático: há item com retenção de receita.</p>`:""}
  <button class="btn" id="pdf">Gerar PDF</button>
  <p class="foot">Lista C1 sai em receituário de controle especial. Listas A e B exigem talonário de notificação numerado — não emitido pelo app.</p>`;
}
const uniCards = () => `<div class="uniG">${unidades().map(u=>`<div class="uniC ${S.uni===u.id?"on":""}" data-uni="${u.id}" style="--c:rgb(${u.cor.join(",")})"><div class="b">${u.sig}</div><div class="m"><div class="t">${esc(u.unid)}</div><div class="s">${esc(u.cidade)}</div></div><span class="ck">${S.uni===u.id?"✓":""}</span></div>`).join("")}</div>`;
function vLogin(){
  const f=(k,l,p)=>`<div class="field"><label>${l}</label><input data-doc="${k}" value="${esc(S.doc[k]||"")}" placeholder="${p}" autocomplete="off"></div>`;
  return `<div style="height:40px"></div><div class="lt">Identificação</div>
  <p class="desc" style="margin:0 4px 14px">Seu nome e CRM saem na receita e nos documentos. Eles <b>não ficam salvos</b>: ao fechar o app, são apagados e pedidos de novo.</p>
  <div class="group">${f("nome","Nome","Dr(a). Nome Sobrenome")}${f("crm","CRM/UF","CRM-SC 00000")}${f("esp","Especialidade","opcional")}</div>
  <div class="hdr">Onde você está trabalhando hoje?</div>
  ${uniCards()}
  <p class="foot" style="margin-top:4px">O receituário, atestados e declarações saem com o cabeçalho da unidade escolhida. Os dados da unidade podem ser corrigidos em Conta (toque no avatar).</p>
  <button class="btn" id="entrar">Entrar</button>`;
}
function vConta(){
  const f=(k,l,p)=>`<div class="field"><label>${l}</label><input data-doc="${k}" value="${esc(S.doc[k])}" placeholder="${p}"></div>`;
  return `<div class="nav"></div><div class="lt">Conta</div>
  <div class="hdr">Cabeçalho da receita</div>
  <div class="group">${f("nome","Nome","Dr. Nome Sobrenome")}${f("crm","CRM/UF","CRM-SC 00000")}${f("esp","Especialidade","opcional")}</div>
  <div class="hdr">Unidade de hoje</div>
  ${uniCards()}
  <div class="hdr">Dados da unidade selecionada</div>
  <div class="group">${f("inst","Instituição","Secretaria Municipal de Saúde")}${f("unid","Unidade","Nome da unidade")}${f("end","Endereço","Rua, nº")}${f("bairro","Bairro","Bairro")}${f("cidade","Cidade/UF","Cidade – UF")}${f("cep","CEP","00000-000")}${f("tel","Telefone","(00) 0000-0000")}${f("email","E-mail","opcional")}</div>
  <button class="btn" id="saveDoc">Salvar</button>
  <p class="foot">Nome, CRM e a unidade escolhida ficam só até fechar o app (são pedidos a cada abertura); os dados de cada unidade ficam salvos neste aparelho. Ferramenta de apoio: a decisão e a conferência da dose são do prescritor.</p>`;
}

// ===== SCORES =====
function vScores(){
  const q=norm((S.scq||"").trim()), cat=S.scCat||"";
  const pedM=S.modo==="crianca"; const base=SCORES.filter(x=> pedM ? x.cat==="Pediatria" : x.cat!=="Pediatria");
  const lista=base.filter(x=>(!cat||x.cat===cat)&&(!q||norm(x.n+" "+x.tag+" "+x.cat).includes(q)));
  const cats=SC_CAT.filter(c=>base.some(x=>x.cat===c));
  const grp=cats.map(c=>{ const xs=lista.filter(x=>x.cat===c).sort((a,b)=>a.n.localeCompare(b.n,"pt")); return xs.length?`<div class="sechead"><span class="l">${c}</span><span class="kc" style="background:var(--card)">${xs.length}</span></div><div class="group">${xs.map(x=>`<div class="row" data-score="${x.id}"><div class="main"><div class="t">${esc(x.n)}</div><div class="s">${esc(x.tag)}</div></div>${CHEV}</div>`).join("")}</div>`:""; }).join("");
  return `<div class="head"><div class="hrow" style="min-height:34px"><span style="flex:1"></span>${modeToggle()}</div></div><div class="lt">Escores${pedM?" pediátricos":""}</div>
  <input class="big" id="scq" placeholder="Buscar escore (${base.length})" value="${esc(S.scq||"")}" autocomplete="off" style="border:1px solid var(--line);border-radius:12px;padding:11px 14px;width:100%;box-sizing:border-box;background:var(--card);color:var(--txt);margin-bottom:8px">
  <div class="cseg" style="flex-wrap:nowrap;overflow-x:auto;padding-bottom:4px"><button data-sccat="" class="${!cat?"on":""}">Todos</button>${cats.map(c=>`<button data-sccat="${c}" class="${cat===c?"on":""}" style="white-space:nowrap">${c}</button>`).join("")}</div>
  ${grp||`<div class="empty">Nada encontrado.</div>`}`;
}
function scoreCalc(sc){
  const st=S.sc[sc.id]||{}; let tot=0, todos=true; const v={};
  sc.itens.forEach((it,k)=>{ if(it.t==="yn"){ if(st[k]) tot+=it.p; } else if(it.t==="num"){ const x=parseFloat(String(st[k]??"").replace(",",".")); v[it.k]=x; if(isNaN(x)) todos=false; } else { if(st[k]==null) todos=false; else tot+=it.o[st[k]][1]; } });
  if(sc.adj) tot=sc.adj(tot,st);
  if(sc.fn){ const r=sc.fn(v,tot,st); if(r) return {tot:r.tot, it:{txt:r.txt,n:r.n}, todos:true}; return {tot:0, it:{txt:"",n:""}, todos:false}; }
  const it=sc.interp.find(i=>tot<=i.ate)||sc.interp[sc.interp.length-1];
  return {tot, it, todos};
}
function vScore(){
  const sc=SCORES.find(x=>x.id===S.score), st=S.sc[sc.id]||{};
  const {tot,it,todos}=scoreCalc(sc);
  const yn = sc.itens.map((x,k)=>({x,k})).filter(o=>o.x.t==="yn");
  const sel = sc.itens.map((x,k)=>({x,k})).filter(o=>o.x.t==="sel");
  const num = sc.itens.map((x,k)=>({x,k})).filter(o=>o.x.t==="num");
  const numHtml = num.length ? `<div class="svGrid" style="grid-template-columns:1fr 1fr;margin:8px 0">${num.map(({x,k})=>`<div class="svF"><label>${esc(x.l)}</label><input id="scn_${k}" data-scn="${k}" inputmode="decimal" value="${esc(st[k]??"")}" placeholder="—"></div>`).join("")}</div>` : "";
  const ynHtml = yn.length ? `<div class="group" style="margin-top:4px">${yn.map(({x,k})=>`<div class="row" data-yn="${k}"><div class="main"><div class="t" style="font-size:16px">${esc(x.l)}</div></div><span class="pts">${x.p>0?"+":""}${fmtN(x.p)}</span><div class="sw ${st[k]?"on":""}"></div></div>`).join("")}</div>` : "";
  const selHtml = sel.map(({x,k})=>`<div class="hdr">${esc(x.l)}</div><div class="group">${x.o.map((o,j)=>`<div class="row" data-sel="${k}:${j}"><div class="main"><div class="t" style="font-size:16px">${esc(o[0])}</div></div><span class="pts">${o[1]>0?"+":""}${o[1]}</span><span class="check">${st[k]===j?"✓":""}</span></div>`).join("")}</div>`).join("");
  return subHeader("Scores", `<button class="navbtn" id="resetScore">Limpar</button>`) + `
  <div class="over" style="margin-top:14px">${esc(sc.tag)}</div><div class="mt">${esc(sc.n)}</div>
  <div class="result"><div class="r ${todos?it.n:""}"><div class="tot">${fmtN(tot,2)} <span>${sc.fn?"":Math.abs(tot)===1?"ponto":"pontos"}</span></div><div class="tx">${todos?esc(it.txt):(num.length?"Preencha os valores":"Complete os itens de seleção")}</div></div></div>
  ${numHtml}${ynHtml}${selHtml}
  <button class="btn" id="copyScore">Copiar para o prontuário</button>
  <p class="foot">Referência: ${esc(sc.ref)}. Escore apoia, não substitui, o julgamento clínico.</p>`;
}

// ===== SISREG =====
const fmtCod = c => `${c.slice(0,2)}.${c.slice(2,4)}.${c.slice(4,6)}.${c.slice(6,9)}-${c.slice(9)}`;
function vSisreg(){
  const q=norm(S.sq.trim()); const stop=["suspeita","de","do","da","paciente","com","e","a","o","em","por"];
  const words=q.split(/\s+/).filter(w=>w.length>1 && !stop.includes(w));
  let res = SISREG;
  if(words.length) res = SISREG.map(r=>{ const hay=norm(r.n+" "+r.k+" "+r.g+" "+r.c+" "+r.cid); return {r,sc:words.filter(w=>hay.includes(w)).length}; }).filter(x=>x.sc>0).sort((a,b)=>b.sc-a.sc).map(x=>x.r);
  const cell = r => `<div class="row" style="cursor:default"><div class="main"><div class="code">${r.c}</div><div class="t" style="font-size:15px;margin-top:2px">${esc(r.n)}</div>${r.cid?`<div class="s">CID sugerido: ${esc(r.cid)}</div>`:""}</div><button class="copy" data-copy="${r.c}" aria-label="Copiar">${COPY_IC}</button></div>`;
  let html="";
  if(words.length) html = res.length ? `<div class="group">${res.map(cell).join("")}</div>` : `<div class="empty">Nada encontrado. Tente um sinônimo.</div>`;
  else { const gs=[...new Set(SISREG.map(r=>r.g))]; html = gs.map(g=>`<div class="hdr">${esc(g)}</div><div class="group">${SISREG.filter(r=>r.g===g).map(cell).join("")}</div>`).join(""); }
  return `<div class="nav"></div><div class="lt">SisReg</div>
  <div class="search">${SEARCH_IC}<input id="sq" placeholder="Suspeita: AVC, pielonefrite…" value="${esc(S.sq)}" autocomplete="off" enterkeyhint="search"></div>
  ${html}
  <p class="foot">Códigos SIGTAP/DATASUS de internação. CIDs são sugestões — a compatibilidade é validada pelo SISREG.</p>`;
}
async function copiar(t){ try{ await navigator.clipboard.writeText(t); toast("Copiado"); }catch(e){ toast("Copie: "+t); } }

// ===== RENDER =====
function render(){
  const v=S.view;
  const login = !sess.get("rr_ok",false) || !(S.doc.nome||"").trim() || !(S.doc.crm||"").trim() || !uniAtual();
  document.querySelector("nav").style.display = login ? "none" : "";
  $("#app").innerHTML = login ? vLogin() : v==="home"?vHome(): v==="cat"?vCat(): v==="drug"?vDrug(): v==="receita"?vReceita(): v==="scores"?vScores(): v==="score"?vScore(): v==="sisreg"?vSisreg(): v==="emerg"?vEmerg(): v==="docs"?vDocs(): v==="cond"?vCond(): v==="dil"?(S.modo==="crianca"?vDilPed():vDil()): v==="soap"?vSoap(): vConta();
  const tab = ["cat","drug","emerg","conta","cond","dil"].includes(v)?"home": v==="score"?"scores": v;
  document.querySelectorAll("nav button").forEach(b=>b.classList.toggle("on", b.dataset.v===tab));
  document.body.classList.toggle("vsoap", v==="soap" && !login);
  document.body.className = document.body.className.replace(/\bv-\S+/g,"").trim() + (login?" v-login":" v-"+v+(v==="emerg"&&S.emSec?" v-emmod":""));
  const n=S.rx.itens.length, bd=$("#badge"); bd.hidden=!n; bd.textContent=n;
  bind();
}
function keepFocus(id, fn){ const el=$("#"+id), p=el?el.selectionStart:0; fn(); const n=$("#"+id); if(n){ n.focus(); try{n.setSelectionRange(p,p);}catch(_){} } }
function bind(){
  const on=(sel,ev,fn)=>document.querySelectorAll(sel).forEach(el=>el.addEventListener(ev,fn));
  const keepY = fn => { const y=window.scrollY; fn(); render(); window.scrollTo(0,y); };
  on("[data-v2]","click",e=>go(e.currentTarget.dataset.v2));
  if(S.view==="cond") bindCond(on);
  if(S.view==="dil") bindDil(on);
  if(S.view==="soap") bindSoap(on);
  on("[data-dilgo]","click",()=>go("dil",{dlg:null,dld:null,dlFrom:"home"}));
  on("[data-dilgoto]","click",e=>go("dil",{dlg:e.currentTarget.dataset.dilgoto,dld:null,dlFrom:"emerg"}));
  on("[data-htab]","click",e=>keepY(()=>{ S.htab=e.currentTarget.dataset.htab; }));
  on("[data-lg]","click",e=>keepY(()=>{ S.lg=e.currentTarget.dataset.lg; store.set("rr_lg",S.lg); }));
  on("[data-cat]","click",e=>go("cat",{cat:e.currentTarget.dataset.cat}));
  on("[data-drug]","click",e=>{ const id=e.currentTarget.dataset.drug; S.rec=[id,...S.rec.filter(x=>x!==id)].slice(0,8); save(); go("drug",{drug:id, reveal:null}); });
  on("[data-back]","click",()=>{
    if(S.view==="emerg" && S.emSec){ const es=emLista().find(x=>x[0]===S.emEsp); return go("emerg", es&&es[3].length>1 ? {emSec:null} : {emSec:null, emEsp:null}); }
    if(S.view==="emerg" && S.emEsp) return go("emerg",{emEsp:null});
    if(S.view==="drug" && S.fromEm) return go("emerg",{fromEm:false});
    if(S.view==="drug") return S.q ? go("home") : go("cat",{cat:drugOf(S.drug).cat});
    if(S.view==="score") return go("scores");
    if(S.view==="cond" && S.cond) return go("cond",{cond:null});
    if(S.view==="dil"){ if(S.dld) return go("dil",{dld:null}); if(S.dlg) return go("dil",{dlg:null}); if(S.dlFrom==="emerg") return go("emerg",{emEsp:null,emSec:null}); }
    go("home");
  });
  const q=$("#q"); if(q) q.addEventListener("input",e=>{ S.q=e.target.value; keepFocus("q",render); });
  on("[data-modo]","click",e=>keepY(()=>{ const m=e.currentTarget.dataset.modo; if(m!==S.modo){ if(S.rx.itens.length){ if(!window.confirm("Mudar de modo e iniciar novo paciente? A receita, os dados clínicos e a evolução em edição serão limpos.")) return; rrResetEncounter(); } S.modo=m; S.draft={}; S.mgk={}; S.emEsp=null; S.emSec=null; S.cond=null; S.dlg=null; S.dld=null; S.scCat=""; if(S.sp) spTrocaModelo(); if(S.view==="cat" && !DRUGS.some(d=>d.cat===S.cat && drugMode(d))) S.view="home"; } save(); }));
  on("[data-un]","click",e=>keepY(()=>{ rrSetPatientField("un",e.currentTarget.dataset.un); }));
  on("[data-rev]","click",e=>keepY(()=>{ const r=e.currentTarget.dataset.rev; S.reveal = S.reveal===r?null:r; }));
  on("[data-det]","click",()=>keepY(()=>{ S.det=!S.det; }));
  on("[data-ind]","click",e=>keepY(()=>{ S.indSel[S.drug]=+e.currentTarget.dataset.ind; }));
  ["kg","idade"].forEach(id=>{ const el=$("#"+id); if(el) el.addEventListener("input",e=>{ S.pac[id]=e.target.value; save(); clearTimeout(bind._t);
    bind._t=setTimeout(()=>{ const ae=document.activeElement, act=ae&&ae.id; const y=window.scrollY;
      if(!["kg","idade"].includes(act)){ render(); window.scrollTo(0,y); return; }
      keepFocus(act, render); window.scrollTo(0,y); },600); }); });
  on("[data-ap]","click",e=>keepY(()=>{ S.apSel[S._key]=e.currentTarget.dataset.ap; }));
  const fmg=$("#fmg"); if(fmg) fmg.addEventListener("input",e=>{ const v=parseFloat(e.target.value.replace(",",".")); clearTimeout(bind._m);
    bind._m=setTimeout(()=>{ if(v>0) S.mgk[S._key]=v; else delete S.mgk[S._key]; const y=window.scrollY; keepFocus("fmg",render); window.scrollTo(0,y); },700); });
  ["fpos","fq"].forEach(id=>{ const el=$("#"+id); if(el) el.addEventListener("input",()=>{ S.draft[S._dk]={pos:$("#fpos").value, q:$("#fq").value}; S._res={pos:$("#fpos").value,q:$("#fq").value}; }); });
  const fr=$("#frest"); if(fr) fr.onclick=()=>keepY(()=>{ delete S.draft[S._dk]; });
  document.querySelectorAll("[data-sv]").forEach(el=>el.addEventListener("input",e=>{ const k=e.target.dataset.sv, v=e.target.value; clearTimeout(bind._sv);
    bind._sv=setTimeout(()=>{ if(k==="kg"||k==="idade") { S.pac[k]=v; save(); } else { S.sv[k]=v; saveEm(); } const y=window.scrollY; keepFocus("sv_"+k,render); window.scrollTo(0,y); },650); }));
  on("[data-emesp]","click",e=>{ const id=e.currentTarget.dataset.emesp, es=emLista().find(x=>x[0]===id); if(id==="dvaE") return go("dil",{dlg:null,dld:null,dlFrom:"emerg"}); window.scrollTo(0,0); go("emerg", es[3].length===1 ? {emEsp:id, emSec:es[3][0]} : {emEsp:id, emSec:null}); });
  on("[data-emsec]","click",e=>{ const id=e.currentTarget.dataset.emsec; if(!S.emEsp) S.emEsp=(emLista().find(x=>x[3].includes(id))||[])[0]||null; window.scrollTo(0,0); go("emerg",{emSec:id}); });
  on("[data-x]","click",e=>keepY(()=>{ const k=e.currentTarget.dataset.x; S.emx[k]=!S.emx[k]; saveEm(); }));
  on("[data-xs]","click",e=>keepY(()=>{ const k=e.currentTarget.dataset.xs, v=e.currentTarget.dataset.xv; S.emx[k]= String(S.emx[k])===v ? null : v; saveEm(); }));
  on("[data-emclear]","click",()=>{ if(!S._clrArm){ S._clrArm=true; toast("Toque de novo para limpar"); setTimeout(()=>S._clrArm=false,3000); return; } S._clrArm=false; S.sv={}; S.emx={}; S.pac.kg=""; S.pac.idade=""; saveEm(); save(); render(); });
  on("[data-conc]","click",e=>keepY(()=>{ const k=e.currentTarget.dataset.conc, v=e.currentTarget.dataset.cv; S.conc[k]= k==="sal"?v:parseFloat(v); saveEm(); }));
  on("[data-o2]","click",()=>keepY(()=>{ S.sv.o2=!S.sv.o2; saveEm(); }));
  on("[data-dtipo]","click",e=>keepY(()=>{ S.dc.tipo=e.currentTarget.dataset.dtipo; dcStore.set("rr2_dc",S.dc); }));
  on("[data-dcset]","click",e=>keepY(()=>{ const k=e.currentTarget.dataset.dcset; S.dc[k]=e.currentTarget.dataset.dcv; dcStore.set("rr2_dc",S.dc); }));
  on("[data-docrest]","click",()=>keepY(()=>{ if(S.dc.ed) delete S.dc.ed[docChave()]; dcStore.set("rr2_dc",S.dc); }));
  on("[data-encsoap]","click",()=>keepY(()=>{ if(docDoSOAP()){ dcStore.set("rr2_dc",S.dc); toast("Dados do SOAP copiados — revise"); } else toast("Monte o SOAP primeiro (aba SOAP)"); }));
  { const tx=$("#docTx"); if(tx) tx.addEventListener("input",()=>{ S.dc.ed=S.dc.ed||{}; S.dc.ed[docChave()]=tx.value; dcStore.set("rr2_dc",S.dc); clearTimeout(bind._dtx); bind._dtx=setTimeout(()=>{ if(!$("#docTx")||document.querySelector("[data-docrest]")) return; const y=window.scrollY; keepFocus("docTx",render); window.scrollTo(0,y); },800); }); }
  document.querySelectorAll("[data-dc]").forEach(el=>{ el.id="dc_"+el.dataset.dc; el.addEventListener("input",e=>{ const k=e.target.dataset.dc; S.dc[k]=e.target.value; dcStore.set("rr2_dc",S.dc); clearTimeout(bind._dc);
    bind._dc=setTimeout(()=>{ const y=window.scrollY; keepFocus("dc_"+k,render); window.scrollTo(0,y); }, k==="cq"?350:600); }); });
  on("[data-cid]","click",e=>keepY(()=>{ S.dc.cid=e.currentTarget.dataset.cid; S.dc.cidNome=e.currentTarget.dataset.cidn; S.dc.cq=""; S.dc.cidAut=false; dcStore.set("rr2_dc",S.dc); }));
  on("[data-cidx]","click",()=>keepY(()=>{ S.dc.cid=""; S.dc.cidNome=""; S.dc.cidAut=false; dcStore.set("rr2_dc",S.dc); }));
  on("[data-cidaut]","click",()=>keepY(()=>{ S.dc.cidAut=!S.dc.cidAut; dcStore.set("rr2_dc",S.dc); }));
  const dp=$("#docPdf"); if(dp) dp.onclick=baixarDoc;
  on("[data-cidcopy]","click",async e=>{ const c=e.currentTarget.dataset.cidcopy; try{ await navigator.clipboard.writeText(c); toast("CID "+c+" copiado"); }catch(_){ toast("CID "+c); } });
  const cq=$("#cidq"); if(cq) cq.addEventListener("input",e=>{ S.cidq=e.target.value; clearTimeout(bind._cq); bind._cq=setTimeout(()=>{ const y=window.scrollY; keepFocus("cidq",render); window.scrollTo(0,y); },350); });
  on("[data-allcats]","click",()=>keepY(()=>{ S.allCats=!S.allCats; }));
  for(const [id,key] of [["kge","kg"],["ide","idade"]]){
    const el=$("#"+id); if(el) el.addEventListener("input",e=>{
      rrSetPatientField(key,e.target.value);
      clearTimeout(bind._e); S._rrPending=true;
      for(const action of ["#copyRx","#addRx"]){ const btn=$(action); if(btn) btn.disabled=true; }
      bind._e=setTimeout(()=>{ S._rrPending=false; const y=window.scrollY; keepFocus(id,render); window.scrollTo(0,y); },450);
    });
  }
  on("[data-emd]","click",e=>{ const id=e.currentTarget.dataset.emd, ii=+e.currentTarget.dataset.emi, d=drugOf(id);
    const m = S.modo==="crianca" && !d.adultOnly ? "crianca" : "adulto"; const inds=d.ind.filter(i=> m==="adulto" ? i.ad : i.pd);
    const k=inds.indexOf(d.ind[ii]); if(k>=0) S.indSel[id]=k; go("drug",{drug:id, reveal:null, fromEm:true}); });
  const kga=$("#kga"); if(kga) kga.addEventListener("input",e=>{ clearTimeout(bind._a); const v=e.target.value;
    bind._a=setTimeout(()=>{ S.pac.kg=v; save(); const y=window.scrollY; keepFocus("kga",render); window.scrollTo(0,y); },700); });
  const cp=$("#copyRx"); if(cp) cp.onclick=async()=>{
    if(!rrCatalogAllowed(drugOf(S.drug))) return toast("Esquema bloqueado para este paciente");
    const d=drugOf(S.drug), ap=d.ap[S._ap], txt=`${d.n} ${ap.l} — ${ap.via}\n${($("#fpos").value||"").trim()}`;
    try{ await navigator.clipboard.writeText(txt); toast("Prescrição copiada"); }
    catch(_){ const t=document.createElement("textarea"); t.value=txt; document.body.appendChild(t); t.select(); try{document.execCommand("copy"); toast("Prescrição copiada");}catch(e){toast("Não foi possível copiar");} t.remove(); }
  };
  const ar=$("#addRx"); if(ar) ar.onclick=()=>{
    if(!rrCatalogAllowed(drugOf(S.drug))) return toast("Esquema bloqueado para este paciente");
    const d=drugOf(S.drug), ap=d.ap[S._ap], nome=`${d.n} ${ap.l}`, pos=($("#fpos").value||"").trim(), q=($("#fq").value||"").trim();
    const idx=S.rx.itens.findIndex(i=>i.nome===nome && i.pos===pos);
    if(idx>=0){ S.rx.itens.splice(idx,1); toast("Removido da receita"); }
    else { if(!pos){ toast("Digite a posologia"); $("#fpos").focus(); return; }
      S.rx.itens.push({nome, via:ap.via, pos, q, atb:!!d.atb, ret:!!d.ret, ctrl:d.ctrl||""}); if(d.atb||d.ret) S.rx.viasManual=null;
      toast(d.ctrl ? "Na receita · controle especial (2 vias)" : (d.atb||d.ret) ? "Na receita · 2 vias" : "Adicionado à receita"); }
    save(); keepY(()=>{});
  };
  // receita
  const pn=$("#pnome"); if(pn) pn.addEventListener("input",e=>{ S.rx.paciente=e.target.value; save(); if(S.view==="docs"){ clearTimeout(bind._pn); bind._pn=setTimeout(()=>{ const y=window.scrollY; keepFocus("pnome",render); window.scrollTo(0,y); },700); } });
  const pe=$("#pend"); if(pe) pe.addEventListener("input",e=>{ S.rx.end=e.target.value; save(); });
  const pi=$("#pidade"); if(pi) pi.addEventListener("input",e=>{ S.rx.idade=e.target.value; save(); });
  const px=$("#psexo"); if(px) px.addEventListener("input",e=>{ S.rx.sexo=e.target.value; save(); });
  on("[data-rm]","click",e=>keepY(()=>{ S.rx.itens.splice(+e.currentTarget.dataset.rm,1); S.editIdx=null; save(); }));
  on("[data-up]","click",e=>keepY(()=>{ const k=+e.currentTarget.dataset.up, it=S.rx.itens; [it[k-1],it[k]]=[it[k],it[k-1]]; save(); }));
  on("[data-ed]","click",e=>keepY(()=>{ S.editIdx=+e.currentTarget.dataset.ed; }));
  on("[data-e]","input",e=>{ S.rx.itens[S.editIdx][e.target.dataset.e]=e.target.value; save(); });
  on("[data-ok]","click",()=>keepY(()=>{ S.editIdx=null; }));
  on("[data-vias]","click",e=>keepY(()=>{ const v=+e.currentTarget.dataset.vias; S.rx.viasManual = (v === (S.rx.itens.some(i=>i.atb||i.ret)?2:1)) ? null : v; save(); }));
  on("[data-papel]","click",e=>keepY(()=>{ S.rx.papel=e.currentTarget.dataset.papel; save(); }));
  const al=$("#addLivre"); if(al) al.onclick=()=>{ S.rx.itens.push({nome:"",via:"Uso oral",pos:"",q:"",atb:false}); S.editIdx=S.rx.itens.length-1; save(); render(); };
  const nv=$("#nova"); if(nv) nv.onclick=()=>{
    if(!window.confirm("Iniciar novo paciente? A receita, os dados clínicos e a evolução em edição serão limpos neste aparelho. Casos já salvos serão mantidos.")) return;
    rrResetEncounter(); render(); toast("Novo paciente: dados limpos");
  };
  const pdf=$("#pdf"); if(pdf) pdf.onclick=baixarPDF;
  // scores
  on("[data-score]","click",e=>go("score",{score:e.currentTarget.dataset.score}));
  on("[data-sccat]","click",e=>keepY(()=>{ S.scCat=e.currentTarget.dataset.sccat; }));
  const scq=$("#scq"); if(scq) scq.addEventListener("input",e=>{ S.scq=e.target.value; clearTimeout(bind._scq); bind._scq=setTimeout(()=>keepFocus("scq",render),250); });
  document.querySelectorAll("[data-scn]").forEach(el=>el.addEventListener("input",e=>{ const k=+e.target.dataset.scn, st=(S.sc[S.score]=S.sc[S.score]||{}); st[k]=e.target.value; clearTimeout(bind._scn); bind._scn=setTimeout(()=>{ const y=window.scrollY; keepFocus("scn_"+k,render); window.scrollTo(0,y); },500); }));
  on("[data-yn]","click",e=>keepY(()=>{ const k=+e.currentTarget.dataset.yn, st=(S.sc[S.score]=S.sc[S.score]||{}); st[k]=!st[k]; }));
  on("[data-sel]","click",e=>keepY(()=>{ const [k,j]=e.currentTarget.dataset.sel.split(":").map(Number), st=(S.sc[S.score]=S.sc[S.score]||{}); st[k]=j; }));
  const cs=$("#copyScore"); if(cs) cs.onclick=()=>{ const sc=SCORES.find(x=>x.id===S.score), st=S.sc[sc.id]||{}, r=scoreCalc(sc);
    const pos=sc.itens.map((x,k)=> x.t==="yn" ? (st[k]?x.l:null) : x.t==="num" ? (st[k]?`${x.l}: ${st[k]}`:null) : (st[k]!=null?`${x.l}: ${x.o[st[k]][0]}`:null)).filter(Boolean);
    copiar(`${sc.n}: ${fmtN(r.tot,2)}${sc.fn?"":" pontos"} — ${r.todos?r.it.txt:"incompleto"}${pos.length?` (${pos.join("; ")})`:""}`); };
  const rs=$("#resetScore"); if(rs) rs.onclick=()=>{ S.sc[S.score]={}; render(); };
  const sq=$("#sq"); if(sq) sq.addEventListener("input",e=>{ S.sq=e.target.value; keepFocus("sq",render); });
  on("[data-copy]","click",e=>{ e.stopPropagation(); copiar(e.currentTarget.dataset.copy); });
  // conta
  on("[data-doc]","input",e=>{ S.doc[e.target.dataset.doc]=e.target.value; });
  on("[data-uni]","click",e=>{ const id=e.currentTarget.dataset.uni; if(S.view==="conta"||!document.getElementById("entrar")) salvarDoc(); S.uni=id; sess.set("rr_uni",id); aplicarUni(); const y=window.scrollY; render(); window.scrollTo(0,y); if(S.view==="conta") toast("Unidade: "+uniAtual().unid); });
  const sd=$("#saveDoc"); if(sd) sd.onclick=()=>{ salvarDoc(); toast("Salvo"); };
  const en=$("#entrar"); if(en) en.onclick=()=>{ if(!(S.doc.nome||"").trim()||!(S.doc.crm||"").trim()) return toast("Preencha nome e CRM"); if(!uniAtual()) return toast("Escolha a unidade"); salvarDoc(); sess.set("rr_ok",true); S.view="home"; render(); window.scrollTo(0,0); };
}
document.querySelectorAll("nav button").forEach(b=>b.onclick=()=>go(b.dataset.v));

// ===== PDF =====
function dataExtenso(){
  const t=new Date(), m=["janeiro","fevereiro","março","abril","maio","junho","julho","agosto","setembro","outubro","novembro","dezembro"];
  return `${t.getDate()} de ${m[t.getMonth()]} de ${t.getFullYear()}`;
}
// ===== PDF — layout moderno =====
const NUM_EXT = (()=>{ const u=["zero","um","dois","três","quatro","cinco","seis","sete","oito","nove","dez","onze","doze","treze","quatorze","quinze","dezesseis","dezessete","dezoito","dezenove"], d=["","","vinte","trinta","quarenta","cinquenta","sessenta","setenta","oitenta","noventa"], c=["","cento","duzentos","trezentos","quatrocentos","quinhentos","seiscentos","setecentos","oitocentos","novecentos"];
  const f=n=>{ if(n<20) return u[n]; if(n<100) return d[Math.floor(n/10)]+(n%10?" e "+u[n%10]:""); if(n===100) return "cem"; return c[Math.floor(n/100)]+(n%100?" e "+f(n%100):""); };
  return n=> n>=0&&n<1000&&Number.isInteger(n) ? f(n) : null; })();
function qtdExt(q){ const m=String(q||"").trim().match(/^(\d+)\s+(.+)$/); if(!m) return q||""; const e=NUM_EXT(parseInt(m[1])); return e?`${m[1]} (${e}) ${m[2]}`:q; }
function dataCurta(){ const t=new Date(), p=n=>String(n).padStart(2,"0"); return `${p(t.getDate())}/${p(t.getMonth()+1)}/${t.getFullYear()}`; }
const RX_C = { acc:[13,148,136], accD:[15,118,110], ink:[17,24,39], mut:[100,116,139], line:[203,213,225], soft:[241,245,249] };
function emblema(doc, x, y, s){
  const u=uniAtual(), t=u?u.emb:"upa";
  if(t==="pam"){
    doc.setFillColor(...RX_C.acc); doc.roundedRect(x, y, s, s, s*0.22, s*0.22, "F");
    doc.setFont("helvetica","bold"); doc.setFontSize(s*1.0); doc.setTextColor(255,255,255); doc.text("PAM", x+s/2, y+s*0.52, {align:"center"});
    doc.setFillColor(220,38,38); const a=s*0.11, cx=x+s*0.72, cy=y+s*0.77, L=s*0.15;
    doc.rect(cx-a/2, cy-L, a, 2*L, "F"); doc.rect(cx-L, cy-a/2, 2*L, a, "F"); return;
  }
  if(t==="sl"){
    doc.setFillColor(255,255,255); doc.setDrawColor(...RX_C.corLine||[203,213,225]); doc.setLineWidth(0.3); doc.roundedRect(x, y, s, s, s*0.22, s*0.22, "FD");
    const a=s*0.16, cx=x+s/2, cy=y+s*0.4, L=s*0.25;
    doc.setFillColor(200,45,60); doc.rect(cx-L, cy-a/2, L, a, "F"); doc.rect(cx-a/2, cy, a, L, "F");
    doc.setFillColor(30,64,120); doc.rect(cx, cy-a/2, L, a, "F"); doc.rect(cx-a/2, cy-L, a, L, "F");
    doc.setFont("helvetica","bold"); doc.setFontSize(s*0.36); doc.setTextColor(30,64,120); doc.text("SÃO LUCAS", cx, y+s*0.88, {align:"center"}); return;
  }
  doc.setFillColor(...RX_C.acc); doc.roundedRect(x, y, s, s, s*0.22, s*0.22, "F");
  doc.setFillColor(255,255,255); const a=s*0.15, cx=x+s/2, cy=y+s*0.36, L=s*0.2;
  doc.rect(cx-a/2, cy-L, a, 2*L, "F"); doc.rect(cx-L, cy-a/2, 2*L, a, "F");
  doc.setFont("helvetica","bold"); doc.setFontSize(s*0.95); doc.setTextColor(255,255,255);
  doc.text("24h", cx, y+s*0.86, {align:"center"});
}
function rxMeasure(doc, it, w, k){
  doc.setFont("helvetica","bold"); doc.setFontSize(10.5*k); const nl=doc.splitTextToSize(it.nome, w-30*k).length;
  doc.setFont("helvetica","normal"); doc.setFontSize(9.8*k); const pl=doc.splitTextToSize(it.pos||"", w-9*k).length;
  return nl*4.6*k + 4.6*k + pl*4.4*k + 3*k;
}
const HDR_H = (k, cp) => cp ? 1.5 + 13*k + 10*k : 1.5 + 14*k + 28*k;
// cp (compacto) = painel estreito (2 vias lado a lado ou A5): emblema à esquerda, texto centralizado
// escreve uma linha centralizada reduzindo a fonte até caber na largura (nunca quebra/sobrepõe)
function rxFit(doc, t, cx, y, mw, size, min){ let f=size; doc.setFontSize(f); while(doc.getTextWidth(t)*1.08>mw && f>min){ f-=0.2; doc.setFontSize(f); } doc.text(t, cx, y, {align:"center"}); }
function rxHeader(doc, X, Y, PW, k){
  const cp = PW<150, m=5*k, w=PW-2*m, cx=X+PW/2; let y=Y+m;
  doc.setFillColor(...RX_C.acc); doc.rect(X+3, Y+0.15, PW-6, 1.6, "F");
  y+=1.5; const D=S.doc;
  const l3=[D.end, D.bairro].filter(Boolean).join(" · "), l4=[D.cidade+(D.cep?" · CEP "+D.cep:""), D.tel?("Tel. "+D.tel):"", D.email||""].filter(Boolean).join("  |  ");
  if(cp){
    const es=13*k; emblema(doc, X+m, y, es); const mw=w-2*(es+5*k);
    doc.setTextColor(...RX_C.ink); doc.setFont("helvetica","bold"); if(D.inst) rxFit(doc, D.inst.toUpperCase(), cx, y+3*k, mw, 8.4*k, 8.4*k*0.6);
    doc.setTextColor(...RX_C.accD); if(D.unid) rxFit(doc, D.unid.toUpperCase(), cx, y+6.6*k, mw, 8*k, 8*k*0.6);
    doc.setTextColor(...RX_C.mut); doc.setFont("helvetica","normal"); const fz=6.8*k;
    if(l3) rxFit(doc, l3, cx, y+9.9*k, mw, fz, fz*0.6); if(l4) rxFit(doc, l4, cx, y+12.9*k, mw, fz, fz*0.6);
    return Y+m+HDR_H(k,true);
  }
  const es=14*k; emblema(doc, cx-es/2, y, es);
  y+=es+4.6*k; const mw=w-8*k;
  doc.setTextColor(...RX_C.ink); doc.setFont("helvetica","bold"); 
  if(D.inst) rxFit(doc, D.inst.toUpperCase(), cx, y, mw, 9.4*k, 9.4*k*0.6);
  y+=4.4*k; doc.setTextColor(...RX_C.accD); if(D.unid) rxFit(doc, D.unid.toUpperCase(), cx, y, mw, 9*k, 9*k*0.6);
  doc.setTextColor(...RX_C.mut); doc.setFont("helvetica","normal"); const fz=7.4*k;
  y+=4*k; if(l3) rxFit(doc, l3, cx, y, mw, fz, fz*0.6);
  y+=3.5*k; if(l4) rxFit(doc, l4, cx, y, mw, fz, fz*0.6);
  return Y+m+HDR_H(k,false);
}
// título centralizado com filete de destaque
function rxTitulo(doc, X, PW, y, k, titulo, size, sp, via){
  const cx=X+PW/2, m=5*k;
  doc.setTextColor(...RX_C.ink); doc.setFont("helvetica","bold"); doc.setFontSize(size*k);
  doc.text(titulo, cx, y, {align:"center", charSpace:sp});
  const tw=doc.getTextWidth(titulo)+titulo.length*sp;
  y+=3*k; doc.setDrawColor(...RX_C.line); doc.setLineWidth(0.25); doc.line(X+m, y, cx-tw/2-4*k, y); doc.line(cx+tw/2+4*k, y, X+PW-m, y);
  doc.setDrawColor(...RX_C.acc); doc.setLineWidth(0.8); doc.line(cx-12*k, y, cx+12*k, y);
  if(via){ const t=via===1?"1ª VIA · FARMÁCIA":"2ª VIA · PACIENTE"; doc.setFont("helvetica","bold"); doc.setFontSize(6.4*k); const pw=doc.getTextWidth(t)+6*k;
    const px=X+PW-m-pw, py=y-3*k-5*k; doc.setFillColor(...(via===1?RX_C.acc:RX_C.ink)); doc.roundedRect(px, py, pw, 4.8*k, 2.4*k, 2.4*k, "F"); doc.setTextColor(255,255,255); doc.text(t, px+pw/2, py+3.3*k, {align:"center"}); }
  return y;
}
// rodapé centralizado: local/data + assinatura
const RX_MIN = 0.8;   // letra mínima dos itens (80%)
function rxAssin(doc, X, PW, fy, k){
  const D=S.doc, cx=X+PW/2;
  const sw=Math.min(72*k, (PW-10*k)*0.62); doc.setDrawColor(...RX_C.ink); doc.setLineWidth(0.3); doc.line(cx-sw/2, fy+10*k, cx+sw/2, fy+10*k);
  doc.setTextColor(...RX_C.ink); doc.setFont("helvetica","bold"); doc.setFontSize(9*k); doc.text(D.nome||"", cx, fy+14.2*k, {align:"center"});
  doc.setFont("helvetica","normal"); doc.setFontSize(7.8*k); doc.setTextColor(...RX_C.mut); doc.text([D.crm,D.esp].filter(Boolean).join(" · "), cx, fy+17.8*k, {align:"center"});
}
function rxPanel(doc, X, Y, PW, PH, o){
  const k=o.k, m=5*k, x0=X+m, w=PW-2*m; let y=Y+m;
  doc.setDrawColor(...RX_C.line); doc.setLineWidth(0.3); doc.roundedRect(X, Y, PW, PH, 3, 3, "S");
  y = rxHeader(doc, X, Y, PW, k); const D=S.doc;
  // título + via
  y = rxTitulo(doc, X, PW, y+1*k, k, o.titulo, o.especial?10.5:13, o.especial?0.3:1.2, o.via);
  y+=4.5*k;
  // paciente
  const ph=17*k; doc.setFillColor(...RX_C.soft); doc.roundedRect(x0, y, w, ph, 2, 2, "F");
  doc.setTextColor(...RX_C.mut); doc.setFont("helvetica","bold"); doc.setFontSize(6.3*k); doc.text("PACIENTE", x0+3*k, y+4.2*k, {charSpace:0.4});
  doc.setTextColor(...RX_C.ink); doc.setFontSize(11*k); doc.text(o.pac||"", x0+3*k, y+9.2*k, {maxWidth:w-40*k});
  doc.setFont("helvetica","bold"); doc.setFontSize(6.3*k); doc.setTextColor(...RX_C.mut); doc.text("DATA", x0+w-3*k, y+4.2*k, {align:"right", charSpace:0.4});
  doc.setFontSize(10*k); doc.setTextColor(...RX_C.ink); doc.text(dataCurta(), x0+w-3*k, y+9.2*k, {align:"right"}); doc.setFont("helvetica","bold");
  doc.setFont("helvetica","normal"); doc.setFontSize(7.6*k); doc.setTextColor(...RX_C.mut);
  const fld=(lab,val,fx,fw)=>{ doc.setTextColor(...RX_C.mut); doc.text(lab, fx, y+14.2*k); const lw=doc.getTextWidth(lab)+1.2;
    if(val){ doc.setTextColor(...RX_C.ink); doc.text(String(val), fx+lw, y+14.2*k, {maxWidth:fw-lw}); } else { doc.setDrawColor(...RX_C.line); doc.setLineWidth(0.2); doc.line(fx+lw, y+14.6*k, fx+fw-2, y+14.6*k); } };
  fld("Idade:", S.rx.idade, x0+3*k, 22*k); fld("Sexo:", S.rx.sexo, x0+26*k, 20*k); fld("Endereço:", S.rx.end, x0+47*k, w-50*k);
  y+=ph+4*k;
  // itens
  const foot = o.especial ? 62*k : 30*k, yMax = Y+PH-foot;
  const grupos={}; o.itens.forEach(it=>(grupos[it.via]=grupos[it.via]||[]).push(it));
  const usado = o.itens.reduce((a,it)=>a+rxMeasure(doc,it,w,k),0) + Object.keys(grupos).length*6.5*k;
  const sc = Math.max(RX_MIN, Math.min(1, (yMax-4*k-y)/Math.max(1,usado))); const gap=0;
  const kI = k*sc;   // letra dos itens diminui conforme a quantidade de medicamentos
  for(const [via,lista] of Object.entries(grupos)){
    doc.setTextColor(...RX_C.accD); doc.setFont("helvetica","bold"); doc.setFontSize(7.6*kI); doc.text(via.toUpperCase(), x0, y, {charSpace:0.5});
    const vw=doc.getTextWidth(via.toUpperCase())+via.length*0.5+2; doc.setDrawColor(...RX_C.line); doc.setLineWidth(0.2); doc.line(x0+vw, y-1, x0+w, y-1); y+=5*kI;
    for(const it of lista){
      const r=2.6*kI; doc.setFillColor(...RX_C.acc); doc.circle(x0+r, y-1.3*kI, r, "F");
      doc.setTextColor(255,255,255); doc.setFont("helvetica","bold"); doc.setFontSize(7.6*kI); doc.text(String(it.n), x0+r, y-0.2*kI, {align:"center"});
      doc.setTextColor(...RX_C.ink); doc.setFontSize(10.5*kI); const nl=doc.splitTextToSize(it.nome, w-30*kI); doc.text(nl, x0+7*kI, y);
      y+=(nl.length-1)*4.6*kI;
      doc.setFont("helvetica","normal"); doc.setFontSize(8.4*kI); doc.setTextColor(...RX_C.mut); doc.text("Quantidade: "+qtdExt(it.q), x0+7*kI, y+4.6*kI);
      y+=4.6*kI+4.6*kI;
      doc.setTextColor(...RX_C.ink); doc.setFontSize(9.8*kI); const pl=doc.splitTextToSize(it.pos||"", w-9*kI); doc.text(pl, x0+7*kI, y); y+=pl.length*4.4*kI+3*kI+gap;
    }
    y+=1.5*kI;
  }
  // assinatura no meio do espaço livre entre o fim da prescrição e o rodapé
  const SIG=19*k, boxTop = Y+PH-33*k, lim = o.especial ? boxTop-4*k : Y+PH-m-2*k;
  const livre = lim - y - SIG; const sy = y + Math.max(6*k, livre/2);
  rxAssin(doc, X, PW, Math.min(sy, lim-SIG), k);
  if(o.especial){
    const by=boxTop, bw=(w-3)/2, bh=Y+PH-m-by;
    [["IDENTIFICAÇÃO DO COMPRADOR",0],["IDENTIFICAÇÃO DO FORNECEDOR",1]].forEach(([t,i])=>{
      const bx=x0+i*(bw+3); doc.setDrawColor(...RX_C.line); doc.setLineWidth(0.25); doc.roundedRect(bx, by, bw, bh, 1.8, 1.8, "S");
      doc.setFillColor(...RX_C.soft); doc.roundedRect(bx, by, bw, 5.2*k, 1.8, 1.8, "F"); doc.rect(bx, by+3, bw, 2.2*k, "F");
      doc.setTextColor(...RX_C.accD); doc.setFont("helvetica","bold"); doc.setFontSize(6.2*k); doc.text(t, bx+2.2, by+3.6*k);
      doc.setTextColor(...RX_C.mut); doc.setFont("helvetica","normal"); doc.setFontSize(6.8*k);
      if(i===0){ const sp=(bh-7.5*k)/5; ["Nome","RG","Endereço","Cidade / UF","Telefone"].forEach((l,j)=>{ const ly=by+6*k+sp*(j+0.75); doc.text(l+":", bx+2.2, ly); const lw=doc.getTextWidth(l+":")+1; doc.setDrawColor(...RX_C.line); doc.line(bx+2.2+lw, ly+0.4, bx+bw-2.2, ly+0.4); }); }
      else { const ly=by+bh-11*k; doc.setDrawColor(...RX_C.line); doc.line(bx+4, ly, bx+bw-4, ly); doc.text("Assinatura do farmacêutico", bx+bw/2, ly+3.4*k, {align:"center"}); doc.text("Data: ____/____/______", bx+bw/2, ly+8*k, {align:"center"}); }
    });
  }
}
function rxPages(doc, itens, PH, w, k, especial, via){
  const foot = especial ? 62*k : 30*k, cap = PH - foot - (5*k + HDR_H(k, PH<250) + 1*k + 3*k + 4.5*k + 21*k);
  const pages=[]; let cur=[], h=0, lastVia=null;
  itens.forEach(it=>{ const hh=rxMeasure(doc,it,w,k*RX_MIN)+(it.via!==lastVia?6.5*k*RX_MIN:0); if(cur.length && h+hh>cap){ pages.push(cur); cur=[]; h=0; lastVia=null; } cur.push(it); h+=hh; lastVia=it.via; });
  if(cur.length) pages.push(cur); return pages;
}
function gerarPDF(){
  const {jsPDF}=window.jspdf;
  const todos=S.rx.itens.filter(i=>i.nome.trim()).map((it,i)=>Object.assign({},it));
  const comuns=todos.filter(i=>!i.ctrl), ctrl=todos.filter(i=>i.ctrl);
  const blocos=[]; if(comuns.length) blocos.push({itens:comuns, nv:vias(), titulo:"RECEITA", especial:vias()===2}); if(ctrl.length) blocos.push({itens:ctrl, nv:2, titulo:"RECEITUÁRIO DE CONTROLE ESPECIAL", especial:true});
  let doc=null;
  const add = (fmt, orient) => { if(!doc) doc=new jsPDF({unit:"mm", format:fmt, orientation:orient}); else doc.addPage(fmt, orient); };
  for(const b of blocos){
    b.itens.forEach((it,i)=>it.n=i+1);
    if(b.nv===2){
      const PW=(297-6*2-5)/2, PH=210-12, k=1;
      const pages=rxPages(new jsPDF({unit:"mm",format:"a4",orientation:"l"}), b.itens, PH, PW-10, k, b.especial, true);
      for(const pg of pages){ add("a4","l"); [1,2].forEach((v,i)=>rxPanel(doc, 6+i*(PW+5), 6, PW, PH, {k, via:v, titulo:b.titulo, itens:pg, pac:S.rx.paciente, especial:b.especial}));
        doc.setDrawColor(...RX_C.line); doc.setLineDashPattern([1.2,1.6],0); doc.line(148.5, 8, 148.5, 202); doc.setLineDashPattern([],0); }
    } else {
      const a5 = S.rx.papel==="a5", PWp=a5?148:210, PHp=a5?210:297, k=a5?1:1.18, PW=PWp-12, PH=PHp-12;
      const pages=rxPages(new jsPDF({unit:"mm",format:a5?"a5":"a4"}), b.itens, PH, PW-10*k, k, b.especial);
      for(const pg of pages){ add(a5?"a5":"a4","p"); rxPanel(doc, 6, 6, PW, PH, {k, via:null, titulo:b.titulo, itens:pg, pac:S.rx.paciente, especial:b.especial}); }
    }
  }
  return doc;
}

let downloads=null;
if(window.claude && typeof window.claude.use==="function") window.claude.use("downloads").then(d=>downloads=d).catch(()=>{});
async function baixarPDF(){
  if(!S.rx.paciente.trim()) { toast("Digite o nome do paciente"); const p=$("#pnome"); if(p) p.focus(); return; }
  if(!S.rx.itens.some(i=>i.nome.trim())) return toast("Adicione um medicamento");
  if(!window.jspdf) return toast("PDF indisponível — recarregue a página");
  const blob=gerarPDF().output("blob");
  const nome=`receita_${S.rx.paciente.trim().split(/\s+/)[0].normalize("NFD").replace(/[^\w]/g,"")}.pdf`;
  if(downloads){ try{ await downloads.save({filename:nome,data:blob}); toast("PDF pronto — abra e imprima"); return; }catch(e){} }
  try{ const u=URL.createObjectURL(blob), a=document.createElement("a"); a.href=u; a.download=nome; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(u),5000); toast("PDF gerado"); }
  catch(e){ toast("Download bloqueado aqui"); }
}
async function baixarDoc(){
  if(!S.rx.paciente.trim()) { toast("Digite o nome do paciente"); const p=$("#pnome"); if(p) p.focus(); return; }
  if(S.dc.tipo==="acomp" && !(S.dc.acomp||"").trim()) return toast("Digite o nome do acompanhante");
  if(S.dc.tipo==="encam" && !(S.dc.encEsp||"").trim() && docEditado()===null) return toast("Escolha para onde vai o encaminhamento");
  if(!window.jspdf) return toast("PDF indisponível — recarregue a página");
  const blob=gerarDocPDF().output("blob");
  const nome=`${S.dc.tipo||"atestado"}_${S.rx.paciente.trim().split(/\s+/)[0].normalize("NFD").replace(/[^\w]/g,"")}.pdf`;
  if(downloads){ try{ await downloads.save({filename:nome,data:blob}); toast("PDF pronto — abra e imprima"); return; }catch(e){} }
  try{ const u=URL.createObjectURL(blob), a=document.createElement("a"); a.href=u; a.download=nome; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(u),5000); toast("PDF gerado"); }
  catch(e){ toast("Download bloqueado aqui"); }
}
aplicarUni();
render();
