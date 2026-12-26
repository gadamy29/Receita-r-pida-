// ===== BLOCO 19 — LAYOUT DE COMPUTADOR (dez/2026) =====
// ≥ 1200 px: modelos (estreito) | anamnese (larga) | registro clínico fixo à direita + raciocínio abaixo
(function(){
const MIN=1200; let rScroll=0, busy=false;
const desk=()=>window.innerWidth>=MIN;
function arruma(){ if(busy) return; busy=true; try{
  document.documentElement.classList.toggle("rdesk",desk());
  const g=document.querySelector(".spgrid.spdec"); if(!g||!desk()) return;
  const C=g.querySelector(":scope > .spC"), R=g.querySelector(":scope > .spR"); if(!C||!R) return;
  if(R.querySelector(":scope > .spRtx")) return;
  const reg=C.querySelector(":scope > .spc2"); if(!reg) return;
  const ori=[...C.querySelectorAll(":scope > .spcard")].find(c=>/Orientações ao paciente/.test(c.textContent||""));
  const box=document.createElement("div"); box.className="spRtx"; box.appendChild(reg); if(ori) box.appendChild(ori);
  R.insertBefore(box,R.firstChild);
  requestAnimationFrame(()=>{ R.scrollTop=rScroll; });
  R.addEventListener("scroll",()=>{ rScroll=R.scrollTop; },{passive:true});
 } finally{ busy=false; } }
const app=document.getElementById("app")||document.body;
new MutationObserver(()=>arruma()).observe(app,{childList:true});
let rt=0; window.addEventListener("resize",()=>{ clearTimeout(rt); rt=setTimeout(()=>{ const was=document.documentElement.classList.contains("rdesk"); if(was!==desk()&&typeof render==="function"){ render(); } else arruma(); },150); });
arruma();
const css=document.createElement("style"); css.textContent=`
@media (min-width:${MIN}px){
 html.rdesk .wrap .lt{font-size:22px!important;margin:4px 0 10px!important}
 html.rdesk .hrow .spmodo{font-size:13px!important;padding:4px 11px!important}
 html.rdesk .hrow .mode{font-size:13px!important}
 html.rdesk .hrow .mode button{font-size:13px!important;padding:4px 10px!important}
 html.rdesk .spgrid.spdec{grid-template-columns:210px minmax(400px,1.1fr) minmax(340px,1fr)!important;max-width:100%;gap:14px!important;align-items:start}
 html.rdesk .spgrid.spdec .spcard{padding:12px 14px!important;border-radius:12px!important}
 html.rdesk .spgrid.spdec .spcard h2,html.rdesk .spgrid.spdec .spcard h3{font-size:15px!important}
 html.rdesk .spgrid.spdec details.spanc > summary{font-size:15px!important}
 html.rdesk .spLm > :first-child{flex-wrap:wrap!important;row-gap:2px}
 html.rdesk .spgrid.spdec > *{min-width:0}
 html.rdesk .spR{top:12px!important;max-height:calc(100vh - 24px)!important;overflow:auto!important}
 html.rdesk .spRtx{display:grid;gap:12px;margin-bottom:12px}
 html.rdesk .spRtx .spc2{margin:0!important}
 html.rdesk #sptx{font-size:12.5px!important;line-height:1.5!important;height:46vh!important;min-height:280px!important;padding:10px 12px!important}
 html.rdesk .sptool{display:flex!important;flex-wrap:wrap!important;gap:8px!important;align-items:center!important}
 html.rdesk .sptool button{height:34px!important;font-size:13px!important;padding:0 14px!important;margin:0!important}
 html.rdesk .spanr{display:grid!important;grid-template-columns:minmax(0,1fr) auto!important;gap:10px!important;align-items:center!important;font-size:13.5px!important;padding:5px 0!important;min-height:0!important}
 html.rdesk .spanc.plant .spanr.yn,html.rdesk .spanc .spanr{width:100%!important;flex:1 1 100%!important;max-width:none!important}
 html.rdesk .spanr .spano{display:flex!important;flex-wrap:wrap!important;justify-content:flex-end!important;gap:5px!important;max-width:420px}
 html.rdesk .spanr:not(.yn){grid-template-columns:1fr!important;gap:4px!important}
 html.rdesk .spanr:not(.yn) .spano{justify-content:flex-start!important;max-width:none!important}
 html.rdesk .spanr .spano button{font-size:12.5px!important;padding:4px 11px!important;min-height:28px!important}
 html.rdesk .sptopg button,html.rdesk .spanqx button,html.rdesk .spsugm button,html.rdesk [data-spaj]{font-size:12.5px!important;padding:4px 10px!important}
 html.rdesk .spia textarea{font-size:13px!important}
 html.rdesk .spia button{font-size:12.5px!important;padding:5px 11px!important}
 html.rdesk .spscx,html.rdesk .spsc,html.rdesk .spex{font-size:12.5px!important}
}
@media (min-width:1500px){ html.rdesk .spgrid.spdec{grid-template-columns:240px minmax(470px,1.1fr) minmax(430px,1fr)!important} }`;
document.head.appendChild(css);
window.rrDesk={arruma};
})();
