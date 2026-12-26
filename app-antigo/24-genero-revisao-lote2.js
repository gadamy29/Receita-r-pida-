// ===== BLOCO 27 — CONCORDÂNCIA DE GÊNERO NO TEXTO + REVISÃO CRÍTICA LOTE 2 (TCE, febre, urinário, lombalgia, trauma de membro) — dez/2026 =====
(function(){
// ---------------------------------------------------------------
// 1) GÊNERO: masculino ↔ feminino em tudo que descreve o paciente
// ---------------------------------------------------------------
// pares [masculino, feminino] — só palavras que descrevem a PESSOA (não órgãos: "abdome flácido" não muda)
const PARES=[["o paciente","a paciente"],["do paciente","da paciente"],["ao paciente","à paciente"],["pelo paciente","pela paciente"],["no paciente","na paciente"],["este paciente","esta paciente"],["paciente masculino","paciente feminina"],
 ["lúcido","lúcida"],["orientado","orientada"],["desorientado","desorientada"],["corado","corada"],["normocorado","normocorada"],["hipocorado","hipocorada"],["descorado","descorada"],["hidratado","hidratada"],["desidratado","desidratada"],
 ["acianótico","acianótica"],["cianótico","cianótica"],["anictérico","anictérica"],["ictérico","ictérica"],["eupneico","eupneica"],["dispneico","dispneica"],["taquipneico","taquipneica"],["taquicárdico","taquicárdica"],["bradicárdico","bradicárdica"],
 ["hipotenso","hipotensa"],["hipertenso","hipertensa"],["normotenso","normotensa"],["obeso","obesa"],["idoso","idosa"],["acamado","acamada"],["emagrecido","emagrecida"],["confuso","confusa"],["sonolento","sonolenta"],
 ["agitado","agitada"],["prostrado","prostrada"],["hipoativo","hipoativa"],["comunicativo","comunicativa"],["colaborativo","colaborativa"],["torporoso","torporosa"],["comatoso","comatosa"],["sudoreico","sudoreica"],
 ["acompanhado","acompanhada"],["trazido","trazida"],["encaminhado","encaminhada"],["internado","internada"],["medicado","medicada"],["reavaliado","reavaliada"],["liberado","liberada"],["submetido","submetida"],
 ["vacinado","vacinada"],["imunizado","imunizada"],["operado","operada"],["intubado","intubada"],["sedado","sedada"],["afásico","afásica"],["afebril","afebril"],["menino","menina"],
 ["portador","portadora"],["usuário","usuária"],["tabagista","tabagista"],["assintomático","assintomática"],["oligossintomático","oligossintomática"],["estável hemodinamicamente","estável hemodinamicamente"],["deambulando","deambulando"],["contactuante","contactuante"]];
const B="(?<![\\p{L}\\d])", E="(?![\\p{L}\\d])";
const escRe=s=>s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
const caso=(orig,novo)=>orig===orig.toUpperCase()?novo.toUpperCase():(orig[0]===orig[0].toUpperCase()?novo[0].toUpperCase()+novo.slice(1):novo);
const mk=(de,para)=>PARES.filter(p=>p[0]!==p[1]).map(p=>[new RegExp(B+escRe(p[de]).replace(/ /g,"\\s+")+E,"giu"),p[para]]);
const P_F=mk(0,1), P_M=mk(1,0);
function genero(t,sx){ if(!t||(sx!=="M"&&sx!=="F")) return t;
  // "o(a)", "do(a)", "acompanhado(a)", "portador(a)", "Sr(a)."
  t=t.replace(/(\p{L}+)\((a|as)\)/giu,(m,w,suf)=>{ if(sx==="M") return w; const up=w===w.toUpperCase();
    let f=/o$/i.test(w)?w.slice(0,-1)+(up?"A":"a"):/os$/i.test(w)?w.slice(0,-2)+(up?"AS":"as"):w+(up?suf.toUpperCase():suf); return f; });
  const L=sx==="F"?P_F:P_M; L.forEach(([re,novo])=>{ t=t.replace(re,m=>caso(m,novo)); }); return t; }
window.rrGenero=genero;
function aplicaTxt(semTela){ const p=SP(), a=spAn(); if(!a||!a.sx||!p) return; const ta=document.getElementById("sptx"); if(ta&&!semTela) p.txt=ta.value; const was=p.txt===p.gen; const n=genero(p.txt||"",a.sx); if(n!==p.txt){ p.txt=n; if(was) p.gen=n; } }
const _monta=spMonta; spMonta=function(){ return genero(_monta.apply(this,arguments),spAn().sx); };
const _apl=spAnAplica; spAnAplica=function(){ const r=_apl.apply(this,arguments); aplicaTxt(true); return r; };
if(window.spAplicaSexo){ const _s=spAplicaSexo; spAplicaSexo=window.spAplicaSexo=function(){ const r=_s.apply(this,arguments); aplicaTxt(true); spSalva(); return r; }; }
if(typeof docTexto==="function"){ const _d=docTexto; docTexto=function(){ const t=_d.apply(this,arguments); const sx=spAn&&spAn()?spAn().sx:null; return typeof t==="string"?genero(t,sx):t; }; }
// troca de sexo no Modo Foco (botões Masc/Fem) e no clássico
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest("[data-fsx],[data-spsx2]"); if(!b) return; setTimeout(()=>{ aplicaTxt(); spSalva(); const y=window.scrollY; spRender(); window.scrollTo(0,y); },30); });

// ---------------------------------------------------------------
// 2) REVISÃO LOTE 2
// ---------------------------------------------------------------
const Y=(por,s,n,hs,hn)=>({por,s:s||"—",n:n||"—",hs:hs||{},hn:hn||{}});
const MASC=it=>Object.assign(it,{sx:"M"}), FEMI=it=>Object.assign(it,{sx:"F"});
function ins(q,depois,it,w){ const Q=SP_ANAM[q], R=SP_RAC[q]; if(!Q||!R||Q.it.some(i=>i.k===it.k)) return; const i=Q.it.findIndex(x=>x.k===depois); if(i<0) Q.it.push(it); else Q.it.splice(i+1,0,it); R.w[it.k]=w; }
const H=(q,k,h)=>{ const R=SP_RAC[q]; if(R&&!R.H[k]) R.H[k]=h; };
const wrapDm=(q,f)=>{ const R=SP_RAC[q]; if(!R) return; const o=R.dm; R.dm=function(x,add,al){ if(o) o.call(this,x,add,al); f(x,add,al); }; };
const exAdd=(q,e)=>{ const R=SP_RAC[q]; if(R&&!R.ex.some(x=>x[0]===e[0])) R.ex.push(e); };
const sexo=(q,k,sx)=>{ const it=SP_ANAM[q]&&SP_ANAM[q].it.find(i=>i.k===k); if(it) it.sx=sx; };

// ---- TCE ----
ins("tce","aco",AY("aap","Antiagregante além do AAS isolado (clopidogrel, ticagrelor, dupla antiagregação)?","USO DE ___ (ANTIAGREGANTE)","ANTIAGREGANTE","h"),
  Y("Antiagregação (exceto AAS isolado) aumenta o risco de hematoma: considerar TC mesmo sem outros critérios (NICE NG232, 2023).","Considerar TC.","—",{hem:2}));
ins("tce","alc",AY("sinc","A queda foi por desmaio/tontura (sem tropeçar)?","QUEDA PRECEDIDA DE SÍNCOPE/TONTURA"),
  Y("Queda sem causa mecânica: investigar síncope (ECG, glicemia, PA postural) — o TCE pode ser consequência, não o problema principal.","ECG, HGT, PA postural; ver queixa Síncope.","—",{}));
wrapDm("tce",(x,add,al)=>{ if(x.v.sinc==="s") al.push("Queda por síncope: além do TCE, investigar a causa — ECG, glicemia, PA postural (arritmia, hipotensão, hipoglicemia)."); });
exAdd("tce",["ECG e glicemia capilar",(c,v)=>v.sinc==="s"?"p":null,"Queda por síncope/tontura: causa cardíaca ou metabólica.","","ESC Síncope 2018"]);

// ---- FEBRE ----
H("febre","zoo",["Zoonose (leptospirose, febre maculosa, hantavirose)",0,1]);
ins("febre","mia",AY("zoo","Enchente/lama, rato, carrapato ou galpão/mata rural nas últimas 3 semanas?","EXPOSIÇÃO EPIDEMIOLÓGICA (___: ENCHENTE/ROEDOR/CARRAPATO/ÁREA RURAL)"),
  Y("Exposição a enchente/roedor (leptospirose), carrapato (febre maculosa — tratar com doxiciclina sem esperar exame) e galpão/mata com roedores (hantavirose, endêmica em SC) — evoluem rápido para formas graves.","Notificar; doxiciclina empírica se suspeita de maculosa/lepto; hantavirose: observar dispneia e plaquetopenia.","—",{zoo:4}));
H("febre","via",["Doença do viajante (malária, febre amarela)",0,1]);
ins("febre","zoo",AY("via","Viagem para região amazônica, África ou área de febre amarela no último mês?","VIAGEM RECENTE PARA ___"),
  Y("Febre após viagem a área endêmica = malária até prova em contrário (gota espessa no mesmo dia).","Gota espessa/teste rápido; notificar.","—",{via:5}));
H("febre","ges",["Infecção na gestação/puerpério (pielonefrite, endometrite, corioamnionite)",0,1,"F"]);
ins("febre","proc",FEMI(AY("ges","Gestante ou puérpera?","GESTANTE (IG ___)/PUÉRPERA","GESTAÇÃO/PUERPÉRIO","h")),
  Y("Febre na gestante/puérpera: pielonefrite, endometrite, corioamnionite, mastite — limiar baixo para internação; qSOFA/NEWS2 não validados na gestação.","Obstetrícia; EAS/urocultura; exame obstétrico.","—",{ges:4}));
ins("febre","qt",AY("asp","Sem baço (esplenectomia) ou anemia falciforme?","ASPLENIA/ANEMIA FALCIFORME","ASPLENIA OU FALCIFORME","h"),
  Y("Asplenia/falciforme: sepse fulminante por pneumococo — antibiótico imediato (ceftriaxona) mesmo com bom estado geral.","Ceftriaxona após hemocultura.","—",{sep:4}));
wrapDm("febre",(x,add,al)=>{ if(x.v.zoo==="s") al.push("Exposição de risco: leptospirose/febre maculosa/hantavirose são de notificação compulsória — doxiciclina empírica precoce se suspeita de maculosa (MS)."); });
exAdd("febre",["Gota espessa / teste rápido para malária",(c)=>c.via>=3?"p":null,"Febre após área endêmica: diagnóstico no mesmo dia.","","MS — Guia de Malária 2021"]);
exAdd("febre",["Hemograma, plaquetas, creatinina, TGO/TGP, CPK",(c)=>c.zoo>=3?"p":null,"Leptospirose/hantavirose: plaquetopenia, lesão renal e hepática, hemoconcentração.","","MS — Guia de Vigilância 2024"]);

// ---- URINÁRIO ----
sexo("uro","ges","F"); sexo("uro","corr","F");
H("uro","pro",["Prostatite aguda / ITU no homem",0,0,"M"]);
ins("uro","corr",MASC(AY("pros","Dor perineal, jato fraco ou dificuldade para urinar?","DOR PERINEAL/JATO FRACO/HESITAÇÃO MICCIONAL")),
  Y("Homem com disúria + febre/dor perineal/obstrução = prostatite (toque retal gentil, sem massagem); ITU no homem é sempre complicada (7–14 dias).","Urocultura; ATB 2–4 semanas se prostatite (EAU).","—",{pro:4}));
H("uro","tor",["Torção testicular / orquiepididimite",0,1,"M"]);
ins("uro","pros",MASC(AY("tes","Dor ou inchaço no testículo?","DOR/EDEMA TESTICULAR ___")),Y("Dor testicular muda o raciocínio: usar a queixa 'Dor escrotal' (TWIST).","Examinar o escroto.","—",{tor:5}));
wrapDm("uro",(x,add,al)=>{ const v=x.v; if(v.ges==="s"&&(v.feb==="s"||v.lom==="s")) al.push("Pielonefrite na gestação: internação e antibiótico EV (ceftriaxona) — risco de sepse e trabalho de parto prematuro (MS/FEBRASGO).");
  if(x.id!=null&&x.id>=60&&v.qx==="cólica lombar") al.push("1º episódio de 'cólica renal' após 60 anos: excluir aneurisma de aorta (POCUS da aorta) antes de rotular como litíase."); });

// ---- LOMBALGIA ----
ins("lomb","can",AY("imu","Imunossupressão, drogas injetáveis ou infecção/procedimento recente?","IMUNOSSUPRESSÃO/DROGAS IV/PROCEDIMENTO RECENTE","IMUNOSSUPRESSÃO OU DROGAS IV","h"),
  Y("Fatores de risco para abscesso epidural/espondilodiscite (a febre falta em até metade).","VHS/PCR; RM.","—",{inf:3}));
ins("lomb","aaa2",Object.assign(EXF("sela","Anestesia em sela ou tônus anal diminuído?","HIPOESTESIA EM SELA/TÔNUS ESFINCTERIANO DIMINUÍDO","SENSIBILIDADE PERINEAL PRESERVADA"),{}),
  Y("Anestesia em sela/hipotonia anal = cauda equina: RM de urgência (janela < 48 h para descompressão).","RM e neurocirurgia urgentes.","—",{cau:6}));
(function(){ const R=SP_RAC.lomb; if(R&&R.H.ren) R.H.ren[0]="Causa visceral (pielonefrite, litíase)"; })();

// ---- TRAUMA DE MEMBRO ----
H("membro","exp",["Fratura exposta",0,1]);
(function(){ const R=SP_RAC.membro; if(R&&R.w.fer){ R.w.fer.hs=Object.assign({},R.w.fer.hs,{exp:3}); R.w.fer.por="Ferida sobre possível fratura = fratura exposta até prova em contrário."; } })();
wrapDm("membro",(x,add,al)=>{ const v=x.v;
  if(v.fer==="s"&&(v.def==="s"||v.apo==="s")){ add("exp",2,"ferida + deformidade/impotência"); al.push("Possível fratura exposta: cefazolina EV em até 1 h, profilaxia antitetânica, curativo estéril, imobilização e ortopedia (ATLS 10ª ed.)."); }
  if(v.seg==="quadril"&&x.id!=null&&x.id>=65) al.push("Idoso com dor no quadril após queda: fratura do colo do fêmur até prova em contrário — RX; se normal e não deambula, TC/RM (fratura oculta).");
  if(["ombro","cotovelo","punho","mão/dedo","joelho","tornozelo","pé"].includes(v.seg)) al.push("Há queixa específica por região (ombro, cotovelo, punho/mão, joelho, tornozelo/pé) com regras validadas — considere trocar."); });
})();
