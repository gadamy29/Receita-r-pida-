// ===== BLOCO 18 — ESCORES/REGRAS PARA PALPITAÇÃO, PA ELEVADA, LOMBALGIA, ITU E CONVULSÃO (dez/2026) =====
(function(){
const ys=x=>x==="s"?true:x==="n"?false:null;
const W=por=>({por,s:"—",n:"—",hs:{},hn:{}});
function addIt(id,its){ const Q=SP_ANAM[id], R=SP_RAC[id]; if(!Q) return; its.forEach(it=>{ if(Q.it.some(i=>i.k===it.k)) return; Q.it.push(Object.assign({g:"h",nc:null},it)); if(R&&!R.w[it.k]) R.w[it.k]=W(it.por||"Entra no escore desta queixa."); }); }
const regAdd=(id,n)=>{ const R=SP_RAC[id]; if(R){ R.reg=R.reg||[]; if(!R.reg.includes(n)) R.reg.push(n); } };
const exWrap=(id,re,fn)=>{ const R=SP_RAC[id]; if(!R) return; R.ex.filter(e=>re.test(e[0])).forEach(e=>{ const old=e[1]; e[1]=(c,v,x,rg)=>{ const r=fn(c,v||{},x||{},rg||{}); return r===undefined?old(c,v,x,rg):r; }; }); };
const yI=(k,q,p,n,o)=>Object.assign({k,q,t:"y",p,n},o||{});
const fa=v=>v.rit==="irregular"||v.irr==="s";
addIt("palp",[yI("icc","Insuficiência cardíaca?","INSUFICIÊNCIA CARDÍACA","INSUFICIÊNCIA CARDÍACA",{se:fa,por:"CHA₂DS₂-VA: 1 ponto."}),
  yI("has","Hipertensão arterial?","HIPERTENSÃO ARTERIAL","HIPERTENSÃO ARTERIAL",{se:fa,por:"CHA₂DS₂-VA: 1 ponto."}),
  yI("dm","Diabetes?","DIABETES","DIABETES",{se:fa,por:"CHA₂DS₂-VA: 1 ponto."}),
  yI("avc","AVC, AIT ou embolia prévios?","AVC/AIT/EMBOLIA PRÉVIOS","AVC/AIT/EMBOLIA PRÉVIOS",{se:fa,por:"CHA₂DS₂-VA: 2 pontos."}),
  yI("vasc","Infarto, doença arterial periférica ou placa aórtica?","DOENÇA VASCULAR (IAM/DAP)","DOENÇA VASCULAR",{se:fa,por:"CHA₂DS₂-VA: 1 ponto."})]);

Object.assign(SP_REG,{
 CHA2DS2VA:(v,x)=>{ if(!fa(v)) return null; const id=x.id;
  const cr=[["Insuficiência cardíaca (1)",ys(v.icc),1],["Hipertensão (1)",ys(v.has),1],["Idade ≥ 75 (2) · 65–74 (1)",id==null?null:id>=65,id==null?0:id>=75?2:id>=65?1:0],["Diabetes (1)",ys(v.dm),1],["AVC/AIT/embolia (2)",ys(v.avc),2],["Doença vascular (1)",ys(v.vasc),1]];
  const pts=cr.reduce((s,c)=>s+(c[1]===true?(c[0].startsWith("Idade")?c[2]:c[2]):0),0), falta=cr.filter(c=>c[1]==null).map(c=>c[0]);
  const R={n:"CHA₂DS₂-VA (FA)",crit:cr.map(c=>[c[0],c[1]]),falta,pts,src:"ESC 2024 (FA) — sexo deixou de contar; SBC 2016 usa CHA₂DS₂-VASc",
    nota:"Vale se a FA for confirmada no ECG. Avalie também o risco de sangramento antes de anticoagular."};
  const t=pts>=2?["r","anticoagulação oral recomendada (DOAC preferível à varfarina)"]:pts===1?["y","considerar anticoagulação oral"]:["g","anticoagulação não indicada pelo risco de AVC"];
  if(falta.length&&pts<2){ R.cor="n"; R.res=`parcial: ${pts} ponto(s)`; } else { R.cor=t[0]; R.res=`${pts} ponto(s) — ${t[1]}`; }
  return R; },
 CRISE_HA:(v,x)=>{ const V=x.V||{}; const loa=[["Dor torácica",ys(v.dor)],["Dispneia",ys(v.disp)],["Déficit, confusão ou convulsão",ys(v.neu)],["Alteração visual",ys(v.vis)],["Oligúria",ys(v.oli)]];
  if(V.pas==null&&V.pad==null&&!loa.some(c=>c[1]!=null)) return null;
  const R={n:"Crise hipertensiva (Diretriz Brasileira de HA 2020)",crit:[["PA ≥ 180 × 120",V.pas==null&&V.pad==null?null:(V.pas>=180||V.pad>=120)]].concat(loa),src:"Diretriz Brasileira de Hipertensão Arterial 2020 (SBC); ACC/AHA 2017",falta:[]};
  if(v.ges==="s"&&(V.pas>=160||V.pad>=110)){ R.cor="r"; R.res="gestante com PA ≥ 160 × 110: pré-eclâmpsia grave até prova em contrário — anti-hipertensivo, sulfato de magnésio se sinais de gravidade e regulação"; return R; }
  if(V.pas==null&&V.pad==null){ R.cor="n"; R.res="afira a PA (preencha os sinais vitais)"; R.falta=["PA"]; return R; }
  const alta=V.pas>=180||V.pad>=120, lesao=loa.some(c=>c[1]===true), desc=loa.filter(c=>c[1]==null).map(c=>c[0]);
  if(!alta){ R.cor="g"; R.res="PA abaixo de 180 × 120: não é crise hipertensiva — ajustar o tratamento ambulatorial"; return R; }
  if(lesao){ R.cor="r"; R.res="EMERGÊNCIA hipertensiva (lesão de órgão-alvo aguda): anti-hipertensivo EV com redução controlada (≤ 25% na 1ª hora), monitorização e regulação"; return R; }
  if(desc.length){ R.cor="n"; R.res="PA ≥ 180 × 120: pergunte os sintomas de lesão de órgão-alvo"; R.falta=desc; return R; }
  R.cor="y"; R.res=v.ans==="s"?"PA elevada sem lesão de órgão-alvo, com dor/ansiedade: tratar a causa, repouso e reaferir antes de qualquer anti-hipertensivo (pseudocrise)":"URGÊNCIA hipertensiva / PA elevada sem lesão de órgão-alvo: anti-hipertensivo VO, redução gradual em 24–48 h e retorno ao seguimento — evitar nifedipino sublingual";
  return R; },
 LOMB_RF:(v,x)=>{ const cr=[["Síndrome da cauda equina (retenção/incontinência, anestesia em sela)",ys(v.cau)],["Déficit motor progressivo",ys(v.fra)],["Febre",ys(v.feb)],["Perda de peso / dor noturna",ys(v.pes)],["Câncer prévio",ys(v.can)],["Osteoporose, corticoide ou > 70 anos",v.ost==null&&x.id==null?null:(v.ost==="s"||(x.id!=null&&x.id>70))],["Início após trauma",v.ini==null?null:v.ini==="após trauma"]];
  if(!cr.some(c=>c[1]!=null)) return null;
  const R={n:"Bandeiras vermelhas — lombalgia",crit:cr,falta:cr.filter(c=>c[1]==null).map(c=>c[0]),src:"ACP 2017; NICE NG59; SBOT"};
  if(cr[0][1]===true){ R.cor="r"; R.res="suspeita de síndrome da cauda equina: RM de urgência e avaliação neurocirúrgica"; R.falta=[]; return R; }
  if(cr.some(c=>c[1]===true)){ R.cor="r"; R.res="bandeira vermelha presente: investigar (imagem e laboratório conforme o achado)"; R.falta=[]; return R; }
  if(R.falta.length){ R.cor="n"; R.res="incompleta"; return R; }
  R.cor="g"; R.res="sem bandeiras vermelhas: lombalgia inespecífica — imagem não indicada nas primeiras 6 semanas"; return R; },
 ITU_CLASS:(v,x)=>{ if(v.qx&&v.qx!=="disúria") return null; if(!v.qx&&v.urg==null) return null;
  const pie=v.feb==="s"||v.lom==="s"; const comp=[["Sexo masculino",x.sx==null?null:x.sx==="M"],["Gestante",ys(v.ges)],["DM, imunossupressão, sonda ou cálculo",ys(v.comp)],["ITU de repetição/ATB recente",ys(v.rec)]];
  const R={n:"Classificação da ITU",crit:[["Febre ou dor lombar (pielonefrite)",v.feb==null&&v.lom==null?null:pie]].concat(comp),src:"IDSA 2011; EAU 2024; SBU",falta:[]};
  if(pie){ R.cor="r"; R.res="PIELONEFRITE: EAS + urocultura antes do antibiótico; tratar 7–14 dias; internar se vômitos, sepse ou gestante"; return R; }
  const c=comp.filter(z=>z[1]===true);
  if(c.length){ R.cor="y"; R.res="ITU COMPLICADA ("+c.map(z=>z[0].toLowerCase()).join(", ")+"): urocultura e tratamento de 7 dias"+(v.ges==="s"?" — gestante: tratar também a bacteriúria e repetir urocultura de controle":""); return R; }
  R.falta=(v.feb==null&&v.lom==null?["Febre ou dor lombar"]:[]).concat(comp.filter(z=>z[1]==null).map(z=>z[0]));
  if(comp.some(z=>z[1]==null)||(v.feb==null&&v.lom==null)){ R.cor="n"; R.res="incompleta"; return R; }
  R.cor="g"; R.res="CISTITE NÃO COMPLICADA: tratamento empírico curto, sem EAS nem urocultura"; return R; },
 CONV:(v,x)=>{ if(!["tem","num","tip","rec","feb"].some(k=>v[k]!=null)) return null; const id=x.id;
  const R={n:"Convulsão: estado de mal × crise febril",src:"ILAE 2015 (estado de mal); AAP 2011 (crise febril simples); SBP",falta:[]};
  if(v.tem==="5–15 min"||v.tem==="> 15 min"){ R.cor="r"; R.res="crise ≥ 5 min = estado de mal epiléptico (ILAE): se ainda convulsiona, benzodiazepínico imediato e protocolo de estado de mal"; R.crit=[["Duração ≥ 5 min",true]]; if(v.feb!=="s") return R; }
  if(v.rec==="n"){ R.cor="r"; R.res="não voltou ao normal: tratar como estado de mal não convulsivo/encefalite até prova em contrário — glicemia, investigação e regulação"; R.crit=[["Não recuperou a consciência",true]]; return R; }
  if(v.feb!=="s") { if(R.cor) return R; if(v.feb==null) return null; return null; }
  const cr=[["Generalizada",v.tip==null?null:v.tip==="generalizada"],["Duração < 15 min",v.tem==null?null:v.tem!=="> 15 min"],["Única em 24 h",v.num==null?null:v.num==="única"],["Voltou ao normal",ys(v.rec)],["Idade 6 meses–5 anos",id==null?null:id>=0.5&&id<6]];
  R.n="Crise febril simples × complexa"; R.crit=cr; R.falta=cr.filter(c=>c[1]==null).map(c=>c[0]);
  if(cr.some(c=>c[1]===false)){ if(R.cor!=="r"){ R.cor="y"; } R.res=(R.cor==="r"?R.res+". ":"")+"CRISE FEBRIL COMPLEXA (ou fora da faixa etária): investigar conforme o quadro — PL se sinais meníngeos, < 12 meses com vacinas incompletas ou antibiótico prévio; neuroimagem se focal ou déficit"; R.falta=[]; return R; }
  if(R.falta.length){ R.cor="n"; R.res="incompleta"; return R; }
  R.cor="g"; R.res="CRISE FEBRIL SIMPLES: sem PL, exames ou neuroimagem de rotina — tratar a causa da febre e orientar a família (antitérmico não previne recorrência)"; return R; }
});
regAdd("palp","CHA2DS2VA"); regAdd("pa","CRISE_HA"); regAdd("lomb","LOMB_RF"); regAdd("uro","ITU_CLASS"); regAdd("pconv","CONV");
// exames ligados às regras
exWrap("pa",/^ECG, creatinina/,(c,v,x,rg)=>{ const r=rg.CRISE_HA; if(!r) return undefined; return r.cor==="r"||r.cor==="y"?"p":r.cor==="g"?"n":undefined; });
exWrap("lomb",/^Imagem de coluna/,(c,v,x,rg)=>{ const r=rg.LOMB_RF; if(!r||r.cor==="n") return undefined; return r.cor==="g"?"n":"p"; });
exWrap("lomb",/^Hemograma, VHS/,(c,v,x,rg)=>{ const r=rg.LOMB_RF; if(!r||r.cor==="n") return undefined; return v.feb==="s"||v.pes==="s"||v.can==="s"?"p":r.cor==="g"?"n":undefined; });
exWrap("uro",/^Urocultura/,(c,v,x,rg)=>{ const r=rg.ITU_CLASS; if(!r||r.cor==="n") return undefined; return r.cor==="g"?"n":"p"; });
exWrap("uro",/^EAS/,(c,v,x,rg)=>{ const r=rg.ITU_CLASS; if(!r||r.cor==="n") return undefined; return r.cor==="g"?"n":"p"; });
exWrap("pconv",/^Punção lombar/,(c,v,x,rg)=>{ const r=rg.CONV; if(!r) return undefined; return r.cor==="g"&&r.n.startsWith("Crise febril")?"n":undefined; });
exWrap("pconv",/^Exames laboratoriais/,(c,v,x,rg)=>{ const r=rg.CONV; if(!r) return undefined; return r.cor==="g"&&r.n.startsWith("Crise febril")?"n":undefined; });
})();
