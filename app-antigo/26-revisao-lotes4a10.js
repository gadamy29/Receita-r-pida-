// ===== BLOCO 29 — REVISÃO CRÍTICA LOTES 4 A 10 (todas as queixas restantes) — dez/2026 =====
(function(){
const Y=(por,s,n,hs,hn)=>({por,s:s||"—",n:n||"—",hs:hs||{},hn:hn||{}});
const FEMI=it=>Object.assign(it,{sx:"F"}), MASC=it=>Object.assign(it,{sx:"M"});
function ins(q,depois,it,w){ const Q=SP_ANAM[q], R=SP_RAC[q]; if(!Q||!R||Q.it.some(i=>i.k===it.k)) return; const i=Q.it.findIndex(x=>x.k===depois); if(i<0) Q.it.push(it); else Q.it.splice(i+1,0,it); R.w[it.k]=w; }
const H=(q,k,h)=>{ const R=SP_RAC[q]; if(R&&!R.H[k]) R.H[k]=h; };
const wrapDm=(q,f)=>{ const R=SP_RAC[q]; if(!R) return; const o=R.dm; R.dm=function(x,add,al){ if(o) o.call(this,x,add,al); f(x,add,al); }; };
const exAdd=(q,e)=>{ const R=SP_RAC[q]; if(R&&!R.ex.some(x=>x[0]===e[0])) R.ex.push(e); };
const peso=(q,k,hs,por)=>{ const w=SP_RAC[q]&&SP_RAC[q].w[k]; if(w){ w.hs=Object.assign({},w.hs,hs); if(por) w.por=(w.por||"")+" "+por; } };
const texto=(q,k,por)=>{ const w=SP_RAC[q]&&SP_RAC[q].w[k]; if(w) w.por=por; };
const EXF2=(k,q,s,n)=>EXF(k,q,s,n);

// ================= LOTE 4 =================
// ---- Otite (pediatria) ----
ins("pouvido","otr",EXF2("tim","Membrana timpânica abaulada (e hiperemiada)?","MEMBRANA TIMPÂNICA ABAULADA E HIPEREMIADA ___","MEMBRANAS TIMPÂNICAS ÍNTEGRAS, SEM ABAULAMENTO"),
  Y("Abaulamento da membrana é o critério diagnóstico de OMA (hiperemia isolada não basta) (AAP 2013; SBP).","OMA confirmada.","Sem abaulamento: OMA improvável — evitar antibiótico.",{oma:4},{oma:-2}));
H("pouvido","cic",["Complicação intracraniana / mastoidite",0,1]);
ins("pouvido","ret",AY("com","Paralisia facial, tontura intensa, cefaleia forte ou sonolência?","PARALISIA FACIAL/VERTIGEM/CEFALEIA INTENSA/SONOLÊNCIA"),
  Y("Sinais de complicação (mastoidite, labirintite, meningite, abscesso): TC e internação.","TC; internação.","—",{cic:5}));
wrapDm("pouvido",(x,add,al)=>{ if(x.id!=null&&x.id<0.5) al.push("< 6 meses com OMA: antibiótico sempre (AAP 2013) e menor limiar para avaliar infecção sistêmica."); });
texto("pouvido","amo","Amoxicilina nos últimos 30 dias ou conjuntivite purulenta associada (síndrome otite-conjuntivite, H. influenzae): preferir amoxicilina-clavulanato (AAP 2013).");

// ---- Garganta (pediatria) ----
peso("pgarg","exs",{far:1},"Exsudato entra no McIsaac.");
peso("pgarg","lin",{far:1},"Linfonodo cervical anterior doloroso entra no McIsaac.");
wrapDm("pgarg",(x,add,al)=>{ if(x.id!=null&&x.id<3) add("far",-2,"< 3 anos (estreptococo raro)"); });

// ---- TCE pediátrico ----
peso("ptce","gcs",{hem:3},"Glasgow < 15 = alto risco no PECARN.");
peso("ptce","fra",{hem:4},"Fratura palpável = alto risco no PECARN.");
peso("ptce","base",{hem:4},"Sinais de fratura de base = alto risco no PECARN.");
ins("ptce","hem",AY("coa","Hemofilia, coagulopatia ou anticoagulante?","COAGULOPATIA (___)","COAGULOPATIA","h"),Y("Coagulopatia exclui a criança do PECARN: TC com limiar baixo.","Considerar TC.","—",{hem:3}));
ins("ptce","coa",AY("tnf","História incompatível com a idade/desenvolvimento, demora em procurar atendimento ou outras lesões?","HISTÓRIA INCOMPATÍVEL/DEMORA NA PROCURA/LESÕES ASSOCIADAS"),
  Y("Sinais de trauma não acidental: notificação compulsória e Conselho Tutelar (ECA art. 13); lactente que não anda com equimose = investigar.","Notificar; avaliação completa.","—",{tnf:5}));

// ---- Convulsão pediátrica ----
wrapDm("pconv",(x,add,al)=>{ const v=x.v;
  if(x.id!=null&&(x.id<0.5||x.id>=6)){ add("cfs",-3,"fora de 6 meses–5 anos (não é convulsão febril típica)"); add("men",1,"idade atípica para crise febril"); }
  if(v.tem==="5–15 min"||v.tem==="> 15 min"||v.rec==="n") al.push("Crise ≥ 5 min ou sem recuperar: tratar como estado de mal — benzodiazepínico conforme protocolo (via EV, IM, nasal ou retal) e preparo para 2ª linha (SBP/ILAE).");
  if(v.feb==="s"&&x.id!=null&&x.id<1) al.push("Lactente < 12 meses com febre e crise: meningite pode não ter sinais meníngeos — considerar LCR (AAP 2011)."); });
ins("pconv","pre",AY("vac","Vacinação atrasada (Hib/pneumococo) ou antibiótico em uso?","VACINAÇÃO INCOMPLETA/ANTIBIÓTICO EM USO","VACINAÇÃO INCOMPLETA","h"),
  Y("Vacinação incompleta ou antibiótico prévio (mascara meningite) = considerar punção lombar (AAP 2011).","Considerar LCR.","—",{men:2}));

// ---- Exantema pediátrico ----
wrapDm("pexant",(x,add,al)=>{ if(x.v.tip==="roxas que não somem"&&x.v.feb==="s") al.push("Febre + púrpura que não some à pressão = meningococcemia até prova em contrário: ceftriaxona imediata (não esperar exames) e regulação (SBP; NICE).");
  if(x.v.sar==="s") al.push("Suspeita de sarampo: isolamento respiratório e notificação imediata (MS)."); });
ins("pexant","pro",AY("den","Dor atrás dos olhos, dores no corpo ou casos de dengue no bairro?","DOR RETRO-ORBITÁRIA/MIALGIA/CONTEXTO EPIDEMIOLÓGICO DE DENGUE"),Y("Contexto de dengue (MS 2024): prova do laço, sinais de alarme, hemograma/Ht.","Prova do laço; hemograma.","—",{den:3}));
exAdd("pexant",["Hemograma, plaquetas, Ht",(c)=>c.den>=3?"c":null,"Dengue: plaquetas e hemoconcentração.","","MS — Dengue 2024"]);

// ---- Dor abdominal pediátrica ----
peso("pabd","ano",{ape:1},"Anorexia entra no PAS.");
peso("pabd","tfid",{ape:2},"Dor em FID ao tossir/pular/percutir entra no PAS (2 pontos).");
peso("pabd","pfid",{ape:2},"Dor à palpação em FID entra no PAS (2 pontos).");
H("pabd","ova",["Torção ovariana / causa ginecológica",0,1,"F"]);
ins("pabd","tes",FEMI(AY("ova","Dor súbita em baixo ventre de um lado, com vômitos?","DOR SÚBITA EM BAIXO VENTRE ___ COM VÔMITOS")),Y("Torção ovariana em meninas: dor súbita unilateral + vômitos — USG com Doppler urgente.","USG com Doppler.","—",{ova:5}));
H("pabd","cad",["Cetoacidose diabética",0,1]);
ins("pabd","int",AY("cad","Muita urina, sede intensa ou perda de peso?","POLIÚRIA, POLIDIPSIA E PERDA PONDERAL"),Y("Dor abdominal + poliúria/polidipsia = CAD (abertura de DM1).","HGT e cetonas.","—",{cad:5}));
exAdd("pabd",["β-hCG",(c,v,x)=>x.sx==="F"&&x.id!=null&&x.id>=10?"p":null,"Adolescente: gravidez/ectópica mudam a conduta.","","—"]);
exAdd("pabd",["Glicemia capilar e cetonas",(c)=>c.cad>=3?"p":null,"Suspeita de CAD.","","ISPAD 2022"]);

// ---- Lactente irritado ----
wrapDm("pchoro",(x,add,al)=>{ const V=x.V||{};
  if(x.v.feb==="s"&&x.id!=null&&x.id<0.25) al.push("Lactente < 3 meses febril: alto risco (semáforo NICE vermelho) — avaliação completa, EAS/urocultura, hemograma, hemocultura e considerar LCR.");
  if(V.fc!=null&&V.fc>=220) al.push("FC ≥ 220 em lactente: taquicardia supraventricular — ECG e manobra vagal/adenosina conforme PALS."); });

// ================= ADULTO =================
// ---- Garganta/ouvido/sinusite ----
H("garg","orb",["Celulite orbitária / complicação de sinusite",0,1]);
(function(){ const w=SP_RAC.garg&&SP_RAC.garg.w.ede; if(w){ w.hs={orb:4}; w.por="Edema/hiperemia periorbitária com sinusite = celulite orbitária — dor à movimentação ocular, proptose e diplopia indicam TC e internação."; } const H0=SP_RAC.garg&&SP_RAC.garg.H.mas; if(H0) H0[0]="Mastoidite"; })();
H("garg","epi",["Epiglotite / obstrução de via aérea",0,1]);
ins("garg","tri",AY("estr","Estridor, baba ou falta de ar?","ESTRIDOR/SIALORREIA/DISPNEIA"),Y("Epiglotite do adulto: dor de garganta intensa com orofaringe pouco alterada + estridor/baba — via aérea em risco.","Não deitar; via aérea avançada; nasofibroscopia.","—",{epi:6}));

// ---- Diarreia/vômitos adulto ----
H("diar","sis",["Causa sistêmica de vômitos (CAD, IAM inferior, HIC, intoxicação)",0,1]);
(function(){ const w=SP_RAC.diar&&SP_RAC.diar.w.qx; if(w&&w.ho&&w.ho["vômitos"]) w.ho["vômitos"]=Object.assign({},w.ho["vômitos"],{sis:2}); })();
wrapDm("diar",(x,add,al)=>{ const V=x.V||{}; if(V.hgt!=null&&V.hgt>=250){ add("sis",3,"HGT ≥ 250"); al.push("Vômitos com HGT ≥ 250: CAD até prova em contrário — cetonas e gasometria."); }
  if(x.v.qx==="vômitos"&&x.id!=null&&x.id>=50) al.push("Vômitos isolados em ≥ 50 anos: ECG (IAM inferior) antes de rotular como gastroenterite."); });
exAdd("diar",["ECG",(c,v,x)=>v.qx==="vômitos"&&x.id!=null&&x.id>=50?"p":null,"Vômitos sem diarreia em ≥ 50 anos: IAM inferior.","","—"]);

// ---- Pele ----
H("pele","men",["Meningococcemia / púrpura fulminante",0,1]);
ins("pele","muc",AY("pur","Manchas roxas que não somem à pressão, com febre?","PETÉQUIAS/PÚRPURA QUE NÃO DESAPARECEM À DIGITOPRESSÃO, COM FEBRE"),
  Y("Febre + púrpura = meningococcemia: ceftriaxona imediata, sem esperar exame.","Ceftriaxona; hemocultura; regulação.","—",{men:6}));
wrapDm("pele",(x,add,al)=>{ if(x.v.pur==="s") al.push("Febre + púrpura: ceftriaxona imediata e regulação; quimioprofilaxia dos contactantes (MS)."); });

// ---- Olho vermelho ----
H("olho","qui",["Queimadura química ocular",0,1]);
ins("olho","tra",AY("qui","Produto químico (cal, cimento, ácido, limpeza) no olho?","CONTATO OCULAR COM PRODUTO QUÍMICO (___)"),
  Y("Queimadura química: irrigar imediatamente com SF 0,9% por ≥ 30 min (1–2 L) ANTES de qualquer exame, até pH neutro; álcali (cal/cimento) é o pior.","Irrigação já; oftalmologia.","—",{qui:7}));
H("olho","cel",["Celulite orbitária",0,1]);
ins("olho","qui",AY("orb","Dor ao mexer o olho, olho saltado ou pálpebra inchada com febre?","DOR À MOTILIDADE OCULAR/PROPTOSE/EDEMA PALPEBRAL COM FEBRE"),Y("Celulite orbitária: TC e antibiótico EV.","TC de órbitas; internação.","—",{cel:5}));
wrapDm("olho",(x,add,al)=>{ if(x.v.qui==="s") al.push("Queimadura química: irrigação contínua AGORA (≥ 30 min), depois exame e oftalmologia."); });

// ---- Palpitação ----
wrapDm("palp",(x,add,al,y)=>{ const v=x.v; if(v.rit==="irregular"&&(v.dur==="dias"||v.dur==="24 h")) al.push("FA com duração ≥ 24 h ou incerta (ESC 2024): não cardioverter eletivamente sem anticoagulação prévia ou ETE (SBC; ESC 2024) — controle de frequência.");
  if(v.sin==="s"&&v.esf==="s") al.push("Palpitação com síncope ao esforço: arritmia ventricular/estrutural — monitorização e regulação."); });
ins("palp","prev",FEMI(AY("ges","Gestante?","GESTANTE (IG ___)","GESTAÇÃO","h")),Y("Gestação aumenta FC basal e arritmias; muda a escolha de fármacos (evitar amiodarona/anticoagulantes orais).","Obstetrícia.","—",{sin:1}));

// ---- Déficit neurológico ----
wrapDm("deficit",(x,add,al)=>{ const v=x.v;
  if(v.ini==="< 4,5 h") al.push("Dentro da janela de trombólise: protocolo AVC agora — HGT, TC, NIHSS e regulação imediata (meta porta-agulha ≤ 60 min) (AHA/ASA 2019; MS).");
  else if(v.ini==="4,5–24 h"||v.ini==="ao acordar") al.push("4,5–24 h ou ao acordar: pode haver indicação de trombectomia/trombólise por imagem — regular para centro de AVC sem atrasar.");
  if(v.evo==="melhorou") al.push("AIT é emergência: risco de AVC alto nos primeiros dias — ABCD2 não deve atrasar a investigação (AHA/ASA 2021)."); });

// versão visível para conferir se o Netlify atualizou
(function(){ const V="versão 23/12/2026-Y (pediatria)"; window.RR_VERSAO=V; const put=()=>{ if(document.getElementById("rrVer")) return; const d=document.createElement("div"); d.id="rrVer"; d.textContent=V; d.style.cssText="position:fixed;left:8px;bottom:6px;font-size:11px;opacity:.55;z-index:50;pointer-events:none;color:#94a3b8"; document.body.appendChild(d); }; if(document.body) put(); else document.addEventListener("DOMContentLoaded",put); })();
// ================= QUEIXAS NOVAS (ajustes finos) =================
texto("mcostal","pal","Dor reprodutível à palpação reduz a chance de IAM (LR 0,2–0,4), mas NÃO exclui: parte dos IAM tem dor à palpação.");
texto("mpe","flq","Fluoroquinolona aumenta o risco de tendinopatia e ruptura do Aquiles (alerta FDA), sobretudo em idosos e com corticoide.");
const TW0=SP_REG.TWIST; if(TW0) SP_REG.TWIST=(v,x)=>{ const r=TW0(v,x); if(r) r.src="Barbosa, J Urol 2013; Sheth, J Urol 2016"; return r; };
// gine: só para mulher; escroto: só para homem — aviso se sexo incompatível
wrapDm("gine",(x,add,al)=>{ if(x.sx==="M") al.push("Queixa ginecológica com sexo masculino marcado: confira o sexo do paciente."); });
wrapDm("escroto",(x,add,al)=>{ if(x.sx==="F") al.push("Queixa escrotal com sexo feminino marcado: confira o sexo do paciente."); });
})();
