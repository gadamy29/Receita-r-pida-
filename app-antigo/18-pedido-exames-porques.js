// ===== BLOCO 20 — PEDIDO DE EXAMES, PORQUÊ DAS PERGUNTAS, NEWS2 E ÍNDICE DE CHOQUE (dez/2026) =====
(function(){
// ---------- 1) Documento: Solicitação de exames ----------
if(!DOC_TIPOS.some(t=>t[0]==="exames")) DOC_TIPOS.splice(DOC_TIPOS.findIndex(t=>t[0]==="encam")+1,0,["exames","Pedido de exames"]);
DOC_TIT.exames="SOLICITAÇÃO DE EXAMES";
const limpa=x=>String(x||"").replace(/\r/g,"").split("\n").map(l=>l.trim()).filter(Boolean).join(" ").replace(/\s+/g," ").trim();
function exDoSOAP(){ const D=S.dc; let txt=""; try{ txt=SP().txt||""; }catch(_){}
  const a=(typeof spAn==="function")?spAn():{}; let lista=[];
  try{ if(a.id&&SP_RAC[a.id]){ const RC=spRacCalc(a.id,a.v), inc=(SP().exInc)||{};
      lista=RC.ex.filter(e=>e.r==="p"||(e.r==="c"&&inc[e.n])).map(e=>e.n+" — "+String(e.p||"").split(/(?<=\.)\s/)[0].replace(/\.$/,"")); } }catch(_){}
  if(!lista.length){ const m=txt.match(/EXAMES SOLICITADOS:\s*([^\n]*)/); if(m) lista=m[1].replace(/\.$/,"").split(/;\s*/).filter(Boolean); }
  const p=spPartes(txt);
  if(p){ D.exHist=limpa(p.S).replace(/^#?S:\s*/,"");
    const hd=p.A.split("\n").map(l=>l.trim()).filter(l=>/^HD/i.test(l)).map(l=>l.replace(/^HD\s*\d*\s*[:\-–]\s*/i,""));
    const imp=(p.A.match(/HIPÓTESES PRINCIPAIS PELA ANAMNESE:\s*([^.\n]*)/)||[])[1];
    D.exHd = hd.length ? hd.join("; ") : (imp||""); }
  D.exLista=lista.join("\n"); return lista.length>0 || !!p; }
const _dt=docTexto;
docTexto=function(){ const D=S.dc; if(D.tipo!=="exames") return _dt.apply(this,arguments);
  const pac=(S.rx.paciente||"__________________________").trim(), id=(spDec&&spDec().id)||S.rx.idade||"";
  const its=String(D.exLista||"").split("\n").map(s=>s.trim()).filter(Boolean);
  const L=[`Solicito para o(a) paciente ${pac}${id?`, ${id} anos`:""}${D.docPac?`, documento ${D.docPac}`:""}, os seguintes exames:`];
  L.push(its.length?its.map((e,i)=>`${i+1}. ${e.replace(/\s+—\s+/," — Justificativa: ")}`).join("\n"):"1. ____________________________ — Justificativa: ____________________");
  if((D.exHist||"").trim()) L.push("Dados clínicos: "+D.exHist.trim());
  const hd=(D.exHd||"").trim(); if(hd||D.cid) L.push("Hipótese diagnóstica: "+(hd||D.cidNome||"")+(D.cid&&!hd.includes(D.cid)?` (CID-10 ${D.cid})`:""));
  const pr=(ENC_PRIO.find(x=>x[0]===(D.exPrio||"urgente"))||ENC_PRIO[2])[1]; L.push(`Caráter: ${pr}.`);
  return L.join("\n\n"); };
const _vd=vDocs;
vDocs=function(){ const D=S.dc; if((D.tipo||"atestado")==="exames"&&D.exLista==null){ exDoSOAP(); }
  let h=_vd.apply(this,arguments); if((D.tipo||"atestado")!=="exames") return h;
  h=h.replace(/<div class="field"><label>[^<]*<\/label><input data-dc="h[12]"[^>]*><\/div>/g,"");
  const ta=(k,l,p,r)=>`<div class="field" style="align-items:flex-start"><label style="padding-top:12px">${l}</label><textarea data-dc="${k}" rows="${r||3}" placeholder="${p||""}">${esc(D[k]||"")}</textarea></div>`;
  const seg=`<div class="cseg" style="margin:0 0 10px">${ENC_PRIO.map(([v,l])=>`<button data-dcset="exPrio" data-dcv="${v}" class="${(D.exPrio||"urgente")===v?"on":""}">${l}</button>`).join("")}</div>`;
  const bloco=`<div class="hdr" style="display:flex;justify-content:space-between;align-items:center">Exames <button class="navbtn" data-docexsoap>Puxar da anamnese</button></div>
   <p class="note" style="margin:0 4px 8px">Um exame por linha, no formato "Exame — justificativa". A justificativa clínica ajuda o radiologista e a regulação.</p>
   <div class="group">${ta("exLista","Exames","RX de tórax PA e perfil — febre e crepitações em base direita",6)}${ta("exHist","Dados clínicos","resumo da história",4)}${ta("exHd","Hipótese","diagnóstico provável (CID)",2)}</div>
   <div class="hdr">Caráter</div>${seg}`;
  const mk='<div class="hdr" style="display:flex;justify-content:space-between;align-items:center">Texto do documento';
  return h.includes(mk)?h.replace(mk,bloco+mk):h; };
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest("[data-docexsoap]"); if(!b) return; e.preventDefault();
  if(exDoSOAP()){ try{ dcStore.set("rr2_dc",S.dc); }catch(_){} toast("Exames e dados clínicos copiados do SOAP — revise"); } else toast("Monte a anamnese no SOAP primeiro");
  const y=window.scrollY; render(); window.scrollTo(0,y); });

// ---------- 2) O porquê de cada pergunta, visível na anamnese ----------
const whyOn=()=>{ try{ return localStorage.getItem("rr_why")!=="0"; }catch(_){ return true; } };
const _an=spAnH;
spAnH=function(){ let h=_an.apply(this,arguments); const a=spAn(); if(!a.id||!SP_RAC[a.id]) return h; const W=SP_RAC[a.id].w||{};
  const bt=`<div class="spwhyt"><button data-spwhy class="${whyOn()?"on":""}">${whyOn()?"💡 Porquês: ligados":"💡 Mostrar porquês"}</button><span>por que perguntar ou examinar cada item</span></div>`;
  h=h.replace('<div class="spanl">',bt+'<div class="spanl">');
  h=h.replace('<div class="spscT" style="margin-top:8px">Exames <span>','<div class="spscT" style="margin-top:8px">Exames <button data-goex class="spgoex">📄 Gerar pedido de exames</button> <span>');
  if(!whyOn()) return h;
  return h.replace(/(id="spanr-([\w]+)"[^>]*>\s*<span class="spanq">)([\s\S]*?)(<\/span>\s*<span class="spano)/g,(m,a1,k,q,a2)=>{ const w=W[k]; if(!w||!w.por) return m;
    return a1+q+`<small class="spwhy">${esc(w.por)}</small>`+a2; }); };
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest("[data-goex]"); if(!b) return; e.preventDefault(); const ta=$("#sptx"); if(ta) SP().txt=ta.value; spSalva(); S.dc.tipo="exames"; S.dc.exLista=null; S.dc.ed=S.dc.ed||{}; delete S.dc.ed.exames; try{ dcStore.set("rr2_dc",S.dc); }catch(_){} go("docs"); window.scrollTo(0,0); });
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest("[data-spwhy]"); if(!b) return; e.preventDefault();
  try{ localStorage.setItem("rr_why",whyOn()?"0":"1"); }catch(_){} const y=window.scrollY; spRender(); window.scrollTo(0,y); });

// ---------- 3) NEWS2 e índice de choque, em toda queixa de adulto ----------
const ys=x=>x==="s"?true:x==="n"?false:null;
SP_REG.NEWS2=(v,x)=>{ const V=x.V||{}; const tem=[V.fr,V.sat,V.pas,V.fc,V.tax].filter(n=>n!=null).length; if(!tem) return null;
  const sc=(n,f)=>n==null?null:f(n);
  const p={fr:sc(V.fr,n=>n<=8?3:n<=11?1:n<=20?0:n<=24?2:3), sat:sc(V.sat,n=>n<=91?3:n<=93?2:n<=95?1:0), pas:sc(V.pas,n=>n<=90?3:n<=100?2:n<=110?1:n<=219?0:3),
           fc:sc(V.fc,n=>n<=40?3:n<=50?1:n<=90?0:n<=110?1:n<=130?2:3), tax:sc(V.tax,n=>n<=35?3:n<=36?1:n<=38?0:n<=39?1:2)};
  const conf=[v.conf,v.con,v.neu,v.son].some(z=>z==="s")?3:0;
  const R={n:"NEWS2 (deterioração clínica)",src:"Royal College of Physicians — NEWS2 (2017)",
    crit:[["FR "+(V.fr??"?"),p.fr==null?null:p.fr>0],["SpO₂ "+(V.sat??"?"),p.sat==null?null:p.sat>0],["PAS "+(V.pas??"?"),p.pas==null?null:p.pas>0],["FC "+(V.fc??"?"),p.fc==null?null:p.fc>0],["Temp "+(V.tax??"?"),p.tax==null?null:p.tax>0],["Confusão/rebaixamento",conf?true:null]]};
  const falta=Object.keys(p).filter(k=>p[k]==null).map(k=>({fr:"FR",sat:"SpO₂",pas:"PAS",fc:"FC",tax:"Temp"})[k]); R.falta=falta;
  const tot=Object.values(p).reduce((s,n)=>s+(n||0),0)+conf, tres=Object.values(p).some(n=>n===3)||conf===3; R.pts=tot;
  R.nota="Calculado considerando ar ambiente"+(conf?"":" e paciente alerta")+" (O₂ suplementar soma 2). Não validado para < 16 anos e gestantes.";
  if(x.id!=null&&x.id<16) return null;
  if(tot>=7){ R.cor="r"; R.res=`${tot} pontos — RISCO ALTO: resposta de emergência (sala vermelha, monitorização contínua, regulação)`; }
  else if(tot>=5){ R.cor="r"; R.res=`${tot} pontos — RISCO MÉDIO: avaliação urgente, monitorização e reavaliar sinais vitais de hora em hora`; }
  else if(tres){ R.cor="y"; R.res=`${tot} pontos, com um parâmetro em 3 — RISCO BAIXO-MÉDIO: avaliação médica urgente do parâmetro alterado`; }
  else if(falta.length){ R.cor="n"; R.res=`parcial: ${tot} ponto(s) — faltam ${falta.join(", ")}`; }
  else { R.cor="g"; R.res=`${tot} ponto(s) — risco baixo${tot>0?": reavaliar sinais vitais a cada 4–6 h se ficar em observação":""}`; }
  return R; };
SP_REG.SI=(v,x)=>{ const V=x.V||{}; if(V.fc==null||V.pas==null||!V.pas) return null; const si=Math.round(V.fc/V.pas*100)/100;
  const R={n:"Índice de choque (FC ÷ PAS)",src:"Allgöwer 1967; Mutschler 2013; ABRAMEDE 2025",crit:[["FC "+V.fc+" ÷ PAS "+V.pas+" = "+si,si>=0.9]],falta:[],pts:si};
  if(typeof spPed==="function"&&spPed()){ const id=x.id; if(id==null||id<4||id>16) return null; const lim=id<=6?1.22:id<=12?1:0.9; R.n="Índice de choque pediátrico (SIPA)"; R.src="Acker 2015"; R.crit[0][1]=si>lim; R.cor=si>lim?"r":"g"; R.res=si>lim?`${si} — acima de ${String(lim).replace(".",",")} para a idade: avaliar perfusão e causa do choque`:`${si} — dentro do esperado para a idade`; return R; }
  if(si>=1){ R.cor="r"; R.res=`${si} — sugere choque${V.pas>=90?" mesmo com PA normal":""}: acesso, volume e procurar sangramento ou sepse`; }
  else if(si>=0.9){ R.cor="y"; R.res=`${si} — limítrofe: reavaliar e procurar causa de taquicardia`; }
  else if(si>0.7){ R.cor="n"; R.cv="y"; R.crit[0][1]=true; R.res=`${si} — atenção (normal 0,5–0,7): dor, febre e ansiedade também elevam; olhe pele, consciência e diurese`; }
  else { R.cor="g"; R.res=`${si} — normal`; }
  return R; };
Object.keys(SP_ANAM).forEach(k=>{ const R=SP_RAC[k]; if(!R) return; R.reg=R.reg||[]; if(!SP_ANAM[k].ped&&!R.reg.includes("NEWS2")) R.reg.push("NEWS2"); if(!R.reg.includes("SI")) R.reg.push("SI"); });

// sinais vitais mudaram → recalcula escores no texto
function reaplica(){ setTimeout(()=>{ try{ const a=spAn(); if(!a.id) return; const ta=$("#sptx"); if(ta) SP().txt=ta.value; spAnAplica(); spSalva(); const y=window.scrollY, ae=document.activeElement&&document.activeElement.id; spRender(); window.scrollTo(0,y); if(ae){ const el=document.getElementById(ae); if(el&&el.id!=="sptx") el.focus(); } }catch(e){ console.error(e); } },30); }
document.addEventListener("change",e=>{ if(e.target&&e.target.matches&&e.target.matches("[data-spsv]")) reaplica(); });
document.addEventListener("keydown",e=>{ if(e.key==="Enter"&&e.target&&e.target.id==="spsvq") reaplica(); });
const css=document.createElement("style"); css.textContent=`
.spwhyt{display:flex;gap:8px;align-items:center;margin:6px 0 4px}.spwhyt span{font-size:11.5px;opacity:.6}
.spwhyt button{background:rgba(250,204,21,.08);border:1px solid rgba(250,204,21,.45);color:inherit;border-radius:999px;padding:3px 10px;font:inherit;font-size:12px;font-weight:600;cursor:pointer}
.spwhyt button.on{background:rgba(250,204,21,.18)}
.spgoex{background:#0e7490;border:0;color:#fff;border-radius:999px;padding:3px 10px;font:inherit;font-size:11.5px;font-weight:700;cursor:pointer;margin-left:4px}
.spanq .spwhy{display:block;font-weight:400;font-size:11.5px;line-height:1.35;opacity:.62;margin-top:2px}`;
document.head.appendChild(css);
})();
