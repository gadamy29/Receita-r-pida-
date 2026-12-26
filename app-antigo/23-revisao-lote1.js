// ===== BLOCO 26 — REVISÃO CRÍTICA, LOTE 1 (dor torácica, dor abdominal, dispneia, cefaleia, tontura) — dez/2026 =====
(function(){
const Y=(por,s,n,hs,hn)=>({por,s:s||"—",n:n||"—",hs:hs||{},hn:hn||{}});
const MASC=it=>Object.assign(it,{sx:"M"});
function ins(q,depois,it,w){ const Q=SP_ANAM[q], R=SP_RAC[q]; if(!Q||!R||Q.it.some(i=>i.k===it.k)) return; const i=Q.it.findIndex(x=>x.k===depois); if(i<0) Q.it.push(it); else Q.it.splice(i+1,0,it); R.w[it.k]=w; }
const H=(q,k,h)=>{ const R=SP_RAC[q]; if(R&&!R.H[k]) R.H[k]=h; };
const wrapDm=(q,f)=>{ const R=SP_RAC[q]; if(!R) return; const o=R.dm; R.dm=function(x,add,al){ if(o) o.call(this,x,add,al); f(x,add,al); }; };
const exAdd=(q,e)=>{ const R=SP_RAC[q]; if(R&&!R.ex.some(x=>x[0]===e[0])) R.ex.push(e); };

// ---------------- DOR TORÁCICA ----------------
ins("torax","car",AY("sub","Início súbito, já com intensidade máxima?","DOR DE INÍCIO SÚBITO, COM INTENSIDADE MÁXIMA DESDE O INÍCIO"),
  Y("Início abrupto com intensidade máxima é critério de dor de alto risco do ADD-RS (dissecção). Também ocorre em TEP e pneumotórax.","Aplicar ADD-RS.","—",{dis:3,tep:1,ptx:1}));
H("torax","boe",["Ruptura esofágica (Boerhaave)",0,1]);
ins("torax","nau",AY("vomi","A dor começou logo após vômitos intensos?","DOR INICIADA APÓS VÔMITOS INTENSOS"),
  Y("Dor torácica após vômitos intensos = ruptura esofágica (Boerhaave): rara e letal se não pensada — enfisema subcutâneo, derrame pleural E.","RX de tórax; jejum; TC com contraste oral; cirurgia.","—",{boe:5,eso:1}));
ins("torax","fr",AY("dac","DAC prévia (IAM, angioplastia, AVC, doença arterial periférica) ou ≥ 3 fatores de risco?","DOENÇA ATEROSCLERÓTICA CONHECIDA OU 3 OU MAIS FATORES DE RISCO"),
  Y("No HEART, doença aterosclerótica conhecida ou ≥ 3 fatores de risco valem 2 pontos (1–2 fatores valem 1).","HEART: risco = 2.","—",{sca:2}));
ins("torax","tep",AY("can","Câncer ativo (tratamento nos últimos 6 meses ou paliativo)?","NEOPLASIA ATIVA"),Y("Câncer ativo soma 1 ponto no Wells.","—","—",{tep:1}));
ins("torax","est",Object.assign(AY("gest","Gestante ou puérpera (até 6 semanas)?","GESTANTE/PUÉRPERA (IG ___)"),{sx:"F"}),
  Y("Gestação e puerpério aumentam o risco de TEP e de dissecção; PERC e Wells NÃO foram validados nessa população.","Usar YEARS adaptado à gestação / algoritmo ESC 2019.","—",{tep:2,dis:1}));
if(SP_RAC.torax&&SP_RAC.torax.w.ali) SP_RAC.torax.w.ali.por+=" Atenção: o alívio com nitrato NÃO diferencia dor cardíaca de esofágica (Henrikson, Ann Intern Med 2003).";
(function(){ const R=SP_RAC.torax; if(!R) return; const e=R.ex.find(x=>/^Troponina/.test(x[0])); if(!e) return;
  e[1]=(c,v,x)=>c.sca>=3?"p":(c.sca<=0&&c.ost>=2&&x.id!=null&&x.id<40&&v.fr==="n"&&v.dac!=="s"?"n":"c");
  e[3]="Dispensável só em < 40 anos, sem fatores de risco e com dor claramente osteomuscular — dor reprodutível à palpação NÃO exclui SCA (LR 0,2–0,4)."; })();
const ADD0=SP_REG.ADD; SP_REG.ADD=(v,x,c)=>ADD0(v.sub==="s"&&v.car!=="lancinante"?Object.assign({},v,{car:"lancinante"}):v,x,c);
const HEART0=SP_REG.HEART; SP_REG.HEART=(v,x,c)=>{ const r=HEART0(v,x,c); if(!r||v.dac!=="s") return r;
  const d=2-(v.fr==="s"?1:0); r.val+=d; r.crit=r.crit.map(k=>/^Risco/.test(k[0])?["Risco 2 (DAC/≥ 3 fatores)",true]:k); r.falta=(r.falta||[]).filter(f=>f!=="Risco");
  const s=r.val;
  if(r.falta.length){ r.cor=s>=4?"y":"n"; r.res=`parcial ${s} — preencha ECG e troponina na aba Calculadoras`; }
  else if(s<=3){ r.cor="g"; r.res=`${s} — baixo risco (MACE ≈ 1–2%): alta com seguimento se troponina seriada negativa`; }
  else if(s<=6){ r.cor="y"; r.res=`${s} — risco intermediário: troponina seriada, observação, teste funcional`; }
  else { r.cor="r"; r.res=`${s} — alto risco: internação/regulação para estratificação invasiva`; }
  return r; };
const PERC0=SP_REG.PERC; SP_REG.PERC=(v,x,c)=>{ if(v.gest==="s") return {n:"PERC",cor:"n",res:"NÃO se aplica a gestante/puérpera — usar YEARS adaptado à gestação ou algoritmo ESC 2019",crit:[["Gestante/puérpera",true]],falta:[],src:"ESC TEP 2019; van der Pol, NEJM 2019"}; return PERC0(v,x,c); };
const WELLS0=SP_REG.WELLS; SP_REG.WELLS=(v,x,c)=>{ const r=WELLS0(v,x,c); if(!r) return r;
  if(v.can==="s"){ r.val+=1; r.crit.push(["Câncer ativo (1)",true]); const f=n=>String(n).replace(".",",");
    if(r.val>4){ r.cor="r"; r.alto=1; r.res=`${f(r.val)} — TEP provável → angioTC`; r.add={tep:2}; } else r.res=r.res.replace(/^[\d,]+/,f(r.val)); }
  if(v.gest==="s") r.nota="Gestante/puérpera: Wells não validado — usar YEARS adaptado à gestação (van der Pol, NEJM 2019) ou algoritmo ESC 2019.";
  return r; };

// ---------------- DOR ABDOMINAL ----------------
H("abd","tor",["Torção testicular (dor referida ao abdome)",0,1,"M"]);
ins("abd","uri",MASC(AY("tes","Dor, inchaço ou retração de testículo?","DOR/EDEMA TESTICULAR ___")),
  Y("Torção testicular pode se apresentar como dor abdominal baixa, sobretudo em adolescentes — sempre examinar o escroto.","Examinar escroto; TWIST; urologia.","—",{tor:6}));
H("abd","gin",["Causa ginecológica (torção anexial, DIP, cisto roto)",0,1,"F"]);
ins("abd","atr",Object.assign(AY("gin","Corrimento, dor na relação ou dor súbita em um lado do baixo ventre?","CORRIMENTO/DISPAREUNIA/DOR SÚBITA EM BAIXO VENTRE ___"),{sx:"F"}),
  Y("Dor pélvica em mulher: torção anexial (súbita, unilateral, vômitos) e DIP (corrimento, dor à mobilização do colo).","USG transvaginal com Doppler; exame especular/toque.","—",{gin:3}));
(function(){ const w=SP_RAC.abd&&SP_RAC.abd.w.loc; if(w&&w.ho){ w.ho.hipogástrio=Object.assign({},w.ho.hipogástrio,{gin:1}); w.ho.FID=Object.assign({},w.ho.FID,{gin:1}); w.ho.FIE=Object.assign({},w.ho.FIE,{gin:1}); } })();
H("abd","cad",["Cetoacidose diabética / causa metabólica",0,1]);
wrapDm("abd",(x,add,al)=>{ const V=x.V||{}; if(V.hgt!=null&&V.hgt>=250){ add("cad",3,"HGT ≥ 250"); al.push("HGT ≥ 250 com dor abdominal: cetonas e gasometria — a CAD causa dor abdominal (e pode ser desencadeada por ela)."); } });
exAdd("abd",["Cetonas (urina/BHB) e gasometria venosa",(c)=>c.cad>=2?"p":null,"Dor abdominal com hiperglicemia: confirmar ou excluir CAD.","","ADA/EASD 2024"]);
exAdd("abd",["Exame do escroto (± USG com Doppler)",(c)=>c.tor>=3?"p":null,"Dor abdominal baixa em homem jovem: excluir torção.","","AUA"]);

// ---------------- DISPNEIA ----------------
ins("disp","est",Object.assign(AY("gest","Gestante ou puérpera (até 6 semanas)?","GESTANTE/PUÉRPERA (IG ___)"),{sx:"F"}),
  Y("Gestação/puerpério: TEP, cardiomiopatia periparto, pré-eclâmpsia com edema pulmonar. PERC/Wells não validados.","YEARS adaptado; ECG; BNP; PA e proteinúria.","—",{tep:2,ic:1}));
H("disp","met",["Acidose metabólica (CAD, sepse, intoxicação) / anemia",0,1]);
wrapDm("disp",(x,add,al)=>{ const V=x.V||{}; if(V.hgt!=null&&V.hgt>=250){ add("met",3,"HGT ≥ 250"); al.push("Taquipneia com HGT ≥ 250: pense em CAD (respiração de Kussmaul, pulmão limpo) — cetonas e gasometria."); } });
exAdd("disp",["Gasometria venosa, cetonas, Hb",(c)=>c.met>=2?"p":null,"Dispneia com pulmão limpo e hiperglicemia/palidez: acidose ou anemia.","","—"]);

// ---------------- CEFALEIA ----------------
(function(){ const R=SP_RAC.cef; if(!R) return; if(R.H.tvc) delete R.H.tvc; })();
H("cef","co",["Intoxicação por monóxido de carbono",0,1]);
ins("cef","imu",AY("co","Outras pessoas da casa com cefaleia, ou aquecedor/fogão a lenha/gás em ambiente fechado?","CONTACTANTES COM CEFALEIA/EXPOSIÇÃO A COMBUSTÃO EM AMBIENTE FECHADO"),
  Y("Cefaleia em vários moradores ou com aquecedor/fogão em ambiente fechado = monóxido de carbono (comum no inverno do Sul). A SpO₂ fica falsamente normal.","O₂ a 100% em máscara não reinalante; afastar da fonte; cooximetria se disponível.","—",{co:5}));
H("cef","gla",["Glaucoma agudo de ângulo fechado",0,1]);
ins("cef","co",AY("olh","Olho vermelho e doloroso, visão turva ou halos coloridos?","OLHO VERMELHO DOLOROSO, BORRAMENTO VISUAL/HALOS ___"),
  Y("Cefaleia + olho vermelho + visão turva/halos + pupila média fixa = glaucoma agudo (perda visual em horas).","Oftalmologia de urgência; acetazolamida e colírio hipotensor se disponíveis.","—",{gla:5}));
wrapDm("cef",(x,add,al)=>{ const V=x.V||{}; if(x.v.ges==="s"&&((V.pas!=null&&V.pas>=140)||(V.pad!=null&&V.pad>=90))){ add("ges",3,"gestante/puérpera com PA ≥ 140/90");
  al.push("Gestante > 20 sem/puérpera com cefaleia e PA ≥ 140/90 = pré-eclâmpsia com sinal de gravidade: sulfato de magnésio, anti-hipertensivo se ≥ 160/110, proteinúria/plaquetas/TGO e obstetrícia (MS/FEBRASGO)."); } });
(function(){ const w=SP_RAC.cef&&SP_RAC.cef.w.ges; if(w){ w.por="Gestação/puerpério: pré-eclâmpsia (PA ≥ 140/90 já é anormal) e trombose venosa cerebral (sobretudo no puerpério)."; } })();
exAdd("cef",["Tonometria/avaliação oftalmológica",(c)=>c.gla>=3?"p":null,"Suspeita de glaucoma agudo.","","—"]);

// ---------------- TONTURA ----------------
(function(){ const R=SP_RAC.tont; if(!R) return; if(R.w.aud){ R.w.aud.hs=Object.assign({},R.w.aud.hs,{avc:1}); R.w.aud.por+=" Perda auditiva súbita com vertigem contínua pode ser AVC de AICA (HINTS-plus, Newman-Toker 2013)."; }
  const e=R.ex.find(x=>/^TC de crânio/.test(x[0])); if(e){ e[2]="Suspeita de AVC de circulação posterior: TC tem baixa sensibilidade nas primeiras horas — TC normal NÃO exclui; HINTS central = RM/regulação."; } })();
})();
