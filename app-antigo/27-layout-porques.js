// ===== BLOCO 30 — LAYOUT LIMPO + "POR QUE PERGUNTO" E "POR QUE PEDIR" SEMPRE VISÍVEIS (dez/2026) =====
(function(){
const esc2=t=>String(t==null?"":t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const css=document.createElement("style"); css.textContent=`
/* pergunta atual: porquê em destaque */
.fz-card .fz-why{margin:10px 0 16px;padding:10px 12px;border-radius:10px;background:rgba(56,189,248,.08);border-left:3px solid #38bdf8;color:#cbd5e1;font-size:14.5px;line-height:1.45}
.fz-card .fz-why::before{content:"Por que pergunto";display:block;font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#38bdf8;margin-bottom:3px}
.rr-wo{margin-top:8px;font-size:13px;color:#94a3b8}.rr-wo b{color:#e2e8f0;font-weight:600}
/* perguntas opcionais: porquê embaixo de cada uma */
.fz-mr .rr-mw{display:block;font-size:12px;color:#94a3b8;margin-top:2px;line-height:1.35;font-weight:400}
@media(max-width:700px){.fz-mr{display:flex!important;flex-direction:column!important;align-items:stretch!important;gap:6px}.fz-mr>span{width:100%!important;max-width:none!important}.fz-mr>div{justify-content:flex-start}}
/* exames: porquê rotulado */
.fz-ex small{display:block;font-size:13px!important;line-height:1.4;color:#cbd5e1!important;margin-top:2px}
.fz-ex small::before{content:"Por que pedir: ";font-weight:700;color:#38bdf8}
.fz-ex.n small::before{content:"Por que NÃO pedir: ";color:#94a3b8}
.fz-ex{padding:8px 0;border-bottom:1px solid rgba(255,255,255,.06)}.fz-ex:last-of-type{border-bottom:0}
/* painel mais limpo */
.rr-ok{font-size:12px;color:#64748b;margin-top:6px}
.rr-card .rr-fc summary{font-weight:500;color:#cbd5e1}
.fz-box.rr-vazio{display:none}
#rrVer{left:auto!important;right:10px;bottom:6px}
@media(max-width:900px){#rrVer{bottom:auto!important;top:2px;right:8px;font-size:10px!important}}`;
document.head.appendChild(css);
function cur(){ try{ const a=spAn(); return a&&a.id&&SP_ANAM[a.id]?{a,Q:SP_ANAM[a.id],R:SP_RAC[a.id]}:null; }catch(_){ return null; } }
function enfeita(){ const c=cur(); if(!c) return;
  // 1) porquê nas perguntas opcionais
  document.querySelectorAll(".fz-mr").forEach(row=>{ if(row.querySelector(".rr-mw")) return; const lab=row.querySelector(":scope > span"); if(!lab) return;
    const it=c.Q.it.find(i=>i.q===lab.textContent.trim()); const w=it&&c.R&&c.R.w[it.k]; if(w&&w.por){ const s=document.createElement("small"); s.className="rr-mw"; s.textContent=w.por; lab.appendChild(s); } });
  // 2) na pergunta atual de opções: o que cada opção significa (quando existe)
  const card=document.querySelector(".fz-main .fz-card"); if(card&&!card.querySelector(".rr-wo")){ const bt=card.querySelector("[data-fa]"); if(bt){ const k=bt.dataset.fa.split("|")[0]; const w=c.R&&c.R.w[k];
      if(w&&w.wo&&Object.keys(w.wo).length){ const d=document.createElement("div"); d.className="rr-wo"; d.innerHTML=Object.entries(w.wo).filter(([,t])=>t).slice(0,4).map(([o,t])=>`<div><b>${esc2(o)}:</b> ${esc2(t)}</div>`).join(""); const ans=card.querySelector(".fz-ansr"); if(ans) ans.insertAdjacentElement("afterend",d); } } }
  // 3) esconde a caixa de hipóteses enquanto está vazia
  document.querySelectorAll(".fz-side .fz-box").forEach(b=>{ const t=b.querySelector(".fz-st2"); if(t&&/Hipóteses/.test(t.textContent)) b.classList.toggle("rr-vazio",!b.querySelector(".fz-h")); });
  // 4) marca exames "não pedir"
  document.querySelectorAll(".fz-ex").forEach(e=>{ if(/^n\b|\bn\b/.test(e.className)) e.classList.add("n"); }); }
new MutationObserver(()=>enfeita()).observe(document.body,{childList:true,subtree:true});
})();
