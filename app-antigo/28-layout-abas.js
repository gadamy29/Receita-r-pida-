// ===== BLOCO 31 — NOVO LAYOUT: PAINEL EM ABAS + BARRA DE AÇÕES FIXA (dez/2026) =====
(function(){
const ABAS=[["al","Alertas","Alertas"],["hip","Hipóteses","Hipót."],["ex","Exames","Exames"],["sc","Escores","Escores"],["dx","Diagnóstico","Dx"]];
let aba=null, abaQueixa=null;
const tipo=el=>{ if(el.classList.contains("rr-card")) return "al"; const t=((el.querySelector(".fz-st2")||{}).textContent||"").toLowerCase();
  if(/hipótese/.test(t)) return "hip"; if(/exame/.test(t)) return "ex"; if(/escore/.test(t)) return "sc"; if(/diagnóstico/.test(t)) return "dx"; return "al"; };
function conta(side){ const P=k=>side.querySelector(`.rr-pn[data-p="${k}"]`);
  const al=P("al")?P("al").querySelectorAll(".rr-npi.r,.rr-npi.y,.rr-al").length:0;
  return {al, hip:P("hip")?P("hip").querySelectorAll(".fz-h").length:0, ex:P("ex")?P("ex").querySelectorAll(".fz-ex").length:0,
    sc:P("sc")?P("sc").querySelectorAll(".fz-sc").length:0, dx:P("dx")&&P("dx").querySelector(".fz-sug")?1:0, alr:P("al")?P("al").querySelectorAll(".rr-npi.r,.rr-al").length:0}; }
function organiza(){ const side=document.querySelector(".fz-side"); if(!side) return;
  let bar=side.querySelector(":scope > .rr-tabs"), box=side.querySelector(":scope > .rr-pns");
  if(!bar){ bar=document.createElement("div"); bar.className="rr-tabs"; side.prepend(bar); box=document.createElement("div"); box.className="rr-pns"; bar.after(box);
    ABAS.forEach(([k])=>{ const d=document.createElement("div"); d.className="rr-pn"; d.dataset.p=k; box.appendChild(d); }); }
  // move tudo o que caiu solto no painel para a aba certa
  [...side.children].forEach(el=>{ if(el===bar||el===box) return; if(el.classList.contains("fz-act")){ el.classList.add("rr-actbar"); document.body.classList.add("rr-hasbar"); const f=el.querySelector('[data-fz="fechar"]'); if(f){ const t=window.innerWidth<900?"✓ Fechar":"✓ Fechar atendimento"; if(f.textContent!==t) f.textContent=t; } return; } box.querySelector(`.rr-pn[data-p="${tipo(el)}"]`).appendChild(el); });
  const n=conta(side); const a=spAn&&spAn();
  if(a&&a.id!==abaQueixa){ abaQueixa=a.id; aba=null; }
  const vis=ABAS.filter(([k])=>k==="al"||k==="dx"||n[k]>0).map(([k])=>k);
  let at=aba&&vis.includes(aba)?aba:(n.alr>0?"al":(n.hip>0?"hip":"al"));
  const html=ABAS.filter(([k])=>vis.includes(k)).map(([k,l,c])=>`<button data-rrtab="${k}" class="${k===at?"on":""}${k==="al"&&n.alr?" alerta":""}"><em class="lg">${l}</em><em class="sm">${c}</em>${n[k]?`<span>${n[k]}</span>`:""}</button>`).join("");
  if(bar.innerHTML!==html) bar.innerHTML=html;
  box.querySelectorAll(".rr-pn").forEach(p=>{ const on=p.dataset.p===at; if(p.classList.contains("on")!==on) p.classList.toggle("on",on); });
}
let pend=false; new MutationObserver(()=>{ if(pend) return; pend=true; requestAnimationFrame(()=>{ pend=false; organiza(); }); }).observe(document.body,{childList:true,subtree:true});
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest("[data-rrtab]"); if(!b) return; aba=b.dataset.rrtab; organiza(); });
// some a barra fixa quando sai do Modo Foco
setInterval(()=>{ if(!document.querySelector(".fz-side")) document.body.classList.remove("rr-hasbar"); },800);

const css=document.createElement("style"); css.textContent=`
.fz-side{gap:0!important}
.rr-tabs{display:flex;gap:4px;padding:4px;border-radius:14px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.07);position:sticky;top:8px;z-index:5;backdrop-filter:blur(8px);margin-bottom:12px;overflow-x:auto}
.rr-tabs button{flex:1;white-space:nowrap;padding:9px 10px;border-radius:10px;border:0;background:transparent;color:#94a3b8;font-size:13.5px;font-weight:600;cursor:pointer;display:flex;gap:6px;align-items:center;justify-content:center}
.rr-tabs button.on{background:rgba(255,255,255,.1);color:#f1f5f9}
.rr-tabs button span{font-size:11px;min-width:18px;padding:1px 6px;border-radius:9px;background:rgba(255,255,255,.1);color:#cbd5e1}
.rr-tabs button.alerta span{background:#dc2626;color:#fff}
.rr-tabs em{font-style:normal}.rr-tabs em.sm{display:none}@media(max-width:900px){.rr-tabs em.lg{display:none}.rr-tabs em.sm{display:inline}}
.rr-pn{display:none}.rr-pn.on{display:block}.rr-pn>*{margin-bottom:12px}
.rr-pn .fz-box,.rr-pn .fz-card{border-radius:16px}
/* barra de ações fixa */
.rr-actbar{position:fixed!important;left:0;right:0;bottom:0;z-index:40;margin:0!important;padding:10px max(16px,calc((100vw - 1400px)/2))!important;background:rgba(10,15,30,.92);backdrop-filter:blur(10px);border-top:1px solid rgba(255,255,255,.08);display:flex!important;gap:8px;align-items:center;flex-wrap:nowrap}
.rr-actbar .fz-btn.wide{flex:0 0 auto;width:auto!important;padding:12px 22px!important}
.rr-actbar .fz-row{display:flex;gap:8px;flex:1;margin:0!important}.rr-actbar .fz-row .fz-btn{flex:1}
body.rr-hasbar{padding-bottom:76px}
@media(min-width:1200px){.rr-actbar{left:88px}}
@media(max-width:900px){
 .rr-actbar{bottom:62px;padding:8px!important;flex-wrap:nowrap;gap:6px}
 .rr-actbar .fz-btn.wide{flex:0 0 auto;padding:10px 12px!important;font-size:13.5px}
 .rr-actbar .fz-row{gap:4px}.rr-actbar .fz-row .fz-btn{padding:10px 2px!important;font-size:12px;min-width:0}
 body.rr-hasbar{padding-bottom:130px}
 .rr-tabs{top:0;overflow:visible}
 .rr-tabs button{padding:8px 2px;font-size:12px;flex:1;gap:3px}.rr-tabs button span{padding:0 4px;min-width:14px;font-size:10px}
}
/* pergunta central mais respirada */
.fz-main .fz-card{padding:26px 28px!important}
.fz-main .fz-card .fz-q{font-size:26px!important;line-height:1.25}
@media(max-width:900px){.fz-main .fz-card{padding:18px 16px!important}.fz-main .fz-card .fz-q{font-size:21px!important}}`;
document.head.appendChild(css);
})();
