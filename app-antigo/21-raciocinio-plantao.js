// ===== BLOCO 24 — RACIOCÍNIO DE PLANTÃO: "NÃO PODE PASSAR", A FAVOR/CONTRA, LR, PAUSA DIAGNÓSTICA, ALTA SEGURA, RETORNO < 72 H, REAVALIAÇÃO (dez/2026) =====
// Fontes: Ely, Graber & Croskerry, Acad Med 2011 / AFP 2016 (pausa diagnóstica); Graber 2014 (checklist de PS);
// Swap & Nagurney, JAMA 2005 (LR da dor torácica); Gabayan, Ann Emerg Med 2016 / AEM 2017 (sinais vitais na alta); 72 h como gatilho de erro (Aaronson, AJEM 2018).
(function(){
const esc2=t=>String(t==null?"":t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const focoOn=()=>{ try{ return localStorage.getItem("rr_foco")!=="0"; }catch(_){ return true; } };

// ---------- 1) Razões de verossimilhança (LR) na dor torácica — aparecem no "porquê" ----------
(function(){ const R=SP_RAC.torax; if(!R||R._lr) return; R._lr=1; const src=" (Swap & Nagurney, JAMA 2005)";
  const wo=(k,o,t)=>{ const w=R.w[k]; if(w&&w.wo) w.wo[o]=((w.wo[o]||"")+" "+t+src).trim(); };
  const por=(k,t)=>{ const w=R.w[k]; if(w) w.por=(w.por||"")+" "+t+src; };
  wo("irr","braço D","LR+ 4,7 para IAM (irradiação para os DOIS braços: LR+ 4,1–7,1).");
  wo("irr","braço E","LR+ 2,3 para IAM.");
  wo("fat","esforço","LR+ 2,4 para IAM.");
  wo("fat","respirar","Pleurítica: LR 0,2 para IAM.");
  wo("fat","movimento","Reprodutível à palpação/posicional: LR 0,2–0,3 para IAM.");
  wo("car","pontada","Pontada/aguda: LR 0,3 para IAM.");
  wo("car","aperto","'Pressão': LR+ apenas 1,3 — sozinha muda pouco.");
  wo("car","peso","'Pressão/peso': LR+ apenas 1,3 — sozinha muda pouco.");
  por("sud","Sudorese: LR+ 2,0 para IAM.");
  por("nau","Náuseas/vômitos: LR+ 1,9 para IAM.");
})();

// ---------- utilidades ----------
function calc(){ const a=spAn(); if(!a.id||!SP_RAC[a.id]) return null; try{ return spRacCalc(a.id,a.v); }catch(_){ return null; } }
const un=(v,k)=>v[k]==null||(Array.isArray(v[k])&&!v[k].length);
function itensPara(h){ // perguntas ainda não respondidas que mais mexem nesta hipótese
  const a=spAn(), Q=SP_ANAM[a.id], R=SP_RAC[a.id]; if(!Q||!R) return [];
  return Q.it.filter(it=>un(a.v,it.k)&&spAnVis(it,a.sx)&&(!it.se||it.se(a.v))).map(it=>{ const w=R.w[it.k]||{}; let m=0;
    [w.hs,w.hn].forEach(o=>{ if(o&&o[h]!=null) m=Math.max(m,Math.abs(o[h])); }); Object.values(w.ho||{}).forEach(o=>{ if(o&&o[h]!=null) m=Math.max(m,Math.abs(o[h])); });
    return {it,m}; }).filter(x=>x.m>0).sort((x,y)=>y.m-x.m).slice(0,2).map(x=>x.it); }
function vitaisAlterados(){ const V=spVit(), al=[]; const id=spRacCtx().id;
  if(V.fc!=null&&V.fc>100) al.push(`FC ${V.fc} (> 100)`); if(V.pas!=null&&V.pas<100) al.push(`PAS ${V.pas} (< 100)`);
  if(id!=null&&id>=65&&V.pas!=null&&V.pas>=90&&V.pas<120) al.push(`PAS ${V.pas} em ≥ 65 anos (90–119 associou-se a piores desfechos após a alta)`);
  if(V.sat!=null&&V.sat<94) al.push(`SpO₂ ${V.sat}% (< 94)`); if(V.fr!=null&&V.fr>22) al.push(`FR ${V.fr} (> 22)`);
  if(V.tax!=null&&V.tax>=38) al.push(`Tax ${String(V.tax).replace(".",",")} (≥ 38)`); if(V.hgt!=null&&(V.hgt<70||V.hgt>300)) al.push(`HGT ${V.hgt}`);
  return al; }
function graves(RC){ return (RC?RC.hs:[]).filter(h=>h.cm); }
const nivel=h=>h.ex?["excluída","g"]:h.s>=3?["NÃO AFASTADA","r"]:h.s>=1?["a considerar","y"]:["improvável","n"];

// ---------- 2) Painel lateral: não pode passar + a favor/contra + reavaliação + retorno ----------
function painel(){ const p=SP(), a=spAn(); if(!a.id) return ""; const RC=calc(); if(!RC) return "";
  const G=graves(RC);
  const Gab=G.filter(h=>!h.ex&&h.s>=1), Gok=G.filter(h=>h.ex||h.s<1);
  const np=(Gab.length?Gab.map(h=>{ const [lb,c]=nivel(h); const its=h.ex||h.s<1?[]:itensPara(h.k);
      return `<div class="rr-npi ${c}"><div><b>${esc2(h.n)}</b><span class="rr-tag ${c}">${lb}${h.ex&&h.by?` · ${esc2(h.by)}`:""}</span></div>
        ${its.length?`<div class="rr-npq">Para afastar, pergunte: ${its.map(it=>`<button data-fedit="${it.k}">${esc2(it.q)}</button>`).join("")}</div>`:""}</div>`; })
    .join(""):`<div class="rr-npi g">Nenhum diagnóstico grave em aberto até agora.</div>`)+(Gok.filter(h=>h.ex).length?`<div class="rr-ok">Afastados por regra/exame: ${Gok.filter(h=>h.ex).map(h=>esc2(h.n)+(h.by?" ("+esc2(h.by)+")":"")).join(" · ")}</div>`:"")+(Gok.filter(h=>!h.ex).length?`<div class="rr-ok">Sem dados a favor até agora (NÃO afastados — responda as perguntas de alarme): ${Gok.filter(h=>!h.ex).map(h=>esc2(h.n)).join(" · ")}</div>`:"");
  const top=RC.hs.slice(0,3).map((h,i)=>{ const fav=h.mot.filter(m=>m.startsWith("↑")).map(m=>m.slice(2)), con=h.mot.filter(m=>m.startsWith("↓")).map(m=>m.slice(2));
      return `<details class="rr-fc"><summary>${esc2(h.n)}</summary>
        <div class="rr-fcg"><div><i>A favor</i>${fav.length?fav.map(t=>`<span class="f">${esc2(t)}</span>`).join(""):"<span class='z'>—</span>"}</div>
        <div><i>Contra</i>${con.length?con.map(t=>`<span class="c">${esc2(t)}</span>`).join(""):"<span class='z'>nada até agora — o que falaria contra?</span>"}</div></div></details>`; }).join("");
  const vt=vitaisAlterados();
  const rv=p.reav?Math.round((p.reav-Date.now())/60000):null;
  const rvH=p.reav?`<span class="rr-rv ${rv<=0?"due":""}">${rv<=0?"⏰ Reavaliar AGORA":`⏱ Reavaliar às ${new Date(p.reav).toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"})} (${rv} min)`}</span><button data-rrv="0">limpar</button>`
    :`<span>Reavaliar em</span><button data-rrv="30">30 min</button><button data-rrv="60">60 min</button><button data-rrv="120">2 h</button>`;
  return `<div class="fz-card rr-card"><div class="rr-eye">🛑 Não pode passar</div>${np}
    ${p.ret72?`<div class="rr-al">↩ Retorno em &lt; 72 h: trate como paciente novo — reveja o diagnóstico anterior, menor limiar para exames e observação.</div>`:""}
    ${vt.length?`<div class="rr-al">⚠ Sinais vitais alterados ainda não explicados: ${esc2(vt.join(" · "))}</div>`:""}
    <div class="rr-eye" style="margin-top:12px">⚖️ A favor × contra</div>${top}
    <div class="rr-row">${rvH}</div></div>`;
}
window.rrPainel=painel;
function injeta(){ if(!focoOn()) return; const side=document.querySelector(".fz-side"); const a=spAn();
  if(side&&a.id&&!side.querySelector(".rr-card")){ const h=painel(); if(h){ const d=document.createElement("div"); d.innerHTML=h; side.insertBefore(d.firstElementChild,side.firstChild); } }
  const topb=document.querySelector(".fz-top"); if(topb&&!topb.querySelector("[data-rr72]")){ const p=SP(); const b=document.createElement("button"); b.className="fz-lnk rr-72"+(p.ret72?" on":""); b.dataset.rr72="1"; b.title="Paciente que voltou em menos de 72 horas"; b.textContent=p.ret72?"↩ Retorno < 72 h ✓":"↩ Retorno < 72 h?";
    const nv=topb.querySelector('[data-fz="novo"]'); if(nv) nv.parentNode.insertBefore(b,nv); else topb.appendChild(b); } }
new MutationObserver(()=>injeta()).observe(document.body,{childList:true,subtree:true});
document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest("[data-rrv],[data-rr72]"); if(!t) return; const p=SP();
  if(t.dataset.rr72){ p.ret72=!p.ret72; } else { const m=+t.dataset.rrv; p.reav=m?Date.now()+m*60000:null; if(m) toast(`Reavaliação marcada para daqui ${m} min`); }
  spSalva(); const y=window.scrollY; spRender(); window.scrollTo(0,y); });
setInterval(()=>{ try{ const p=SP(); if(p&&p.reav&&!p.reavAv&&Date.now()>=p.reav){ p.reavAv=1; spSalva(); toast("⏰ Hora de reavaliar o paciente"+(S.rx.paciente?": "+S.rx.paciente:"")); if(navigator.vibrate) navigator.vibrate([200,100,200]); spRender(); }
  if(p&&p.reav&&Date.now()<p.reav) p.reavAv=0; }catch(_){} },20000);

// ---------- 3) Pausa diagnóstica + critérios de alta antes de fechar ----------
let passe=false;
const ALTA=[["sv","Sinais vitais normalizados (ou alteração explicada)"],["vo","Tolera via oral"],["dea","Deambula / estado mental no basal"],["dor","Dor e sintomas controlados"],["esc","Escores de baixo risco ou causa grave afastada"],["ori","Compreendeu sinais de alarme e quando retornar"],["red","Acompanhante/rede de apoio e acesso ao retorno"]];
const PERG=["Aceitei o primeiro diagnóstico sem considerar outros? (ancoragem)","O que mais pode ser? Qual é o PIOR cenário e eu o afastei?","Algum dado não se encaixa (sinal vital, exame, evolução)?","Estou cansado, interrompido ou com pressa? Este paciente me irrita?"];
function precisaPausa(RC){ const p=SP(), al=[];
  graves(RC).filter(h=>!h.ex&&h.s>=3).forEach(h=>al.push(`${h.n} ainda não afastada`));
  vitaisAlterados().forEach(t=>al.push(`Sinal vital alterado: ${t}`));
  if(p.ret72) al.push("Retorno em < 72 h (gatilho clássico de erro diagnóstico)");
  if(RC) Object.values(RC.rg||{}).forEach(r=>{ if(r.cor==="r") al.push(`${r.n}: ${r.res}`); });
  (RC&&RC.al||[]).slice(0,3).forEach(t=>al.push(t));
  return al; }
function modal(al,RC){ const p=SP(); const ck=p.altaCk||{};
  const d=document.createElement("div"); d.className="rr-mbg"; d.innerHTML=`<div class="rr-m"><h2>Pausa diagnóstica <small>~1 minuto</small></h2>
    ${al.length?`<div class="rr-mal"><b>O app encontrou:</b>${al.map(t=>`<div>• ${esc2(t)}</div>`).join("")}</div>`:`<div class="rr-mok">Nada de alarme pendente. Confira em 10 segundos:</div>`}
    <div class="rr-mq">${PERG.map(q=>`<label><input type="checkbox"> ${esc2(q)}</label>`).join("")}</div>
    <h3>Critérios de alta (marque o que se aplica — vai para o #P)</h3>
    <div class="rr-mq">${ALTA.map(([k,t])=>`<label><input type="checkbox" data-alta="${k}" ${ck[k]?"checked":""}> ${esc2(t)}</label>`).join("")}</div>
    <label class="rr-reg"><input type="checkbox" id="rrRegG" checked> Registrar no #P os diagnósticos graves considerados</label>
    <div class="rr-mb"><button class="fz-btn" data-rrm="voltar">Voltar e revisar</button><button class="fz-btn pri" data-rrm="ok">Fechar atendimento</button></div></div>`;
  document.body.appendChild(d);
  d.addEventListener("click",e=>{ const b=e.target.closest("[data-rrm]"); if(!b&&e.target!==d) return; if(!b){ d.remove(); return; }
    if(b.dataset.rrm==="voltar"){ d.remove(); return; }
    const sel=[...d.querySelectorAll("[data-alta]")].filter(i=>i.checked).map(i=>i.dataset.alta); p.altaCk=Object.fromEntries(sel.map(k=>[k,1]));
    const linhas=[]; const G=graves(RC);
    if(d.querySelector("#rrRegG").checked&&G.length) linhas.push("DIAGNÓSTICOS GRAVES CONSIDERADOS: "+G.map(h=>`${h.n.toUpperCase()} (${h.ex?"AFASTADO"+(h.by?" — "+h.by.toUpperCase():""):h.s>=3?"NÃO AFASTADO — VER CONDUTA":"IMPROVÁVEL PELA CLÍNICA"})`).join("; ")+".");
    if(sel.length) linhas.push("CRITÉRIOS DE ALTA: "+ALTA.filter(([k])=>sel.includes(k)).map(([,t])=>t.toUpperCase()).join("; ")+".");
    if(p.ret72) linhas.push("RETORNO EM MENOS DE 72 HORAS: REAVALIADO COMO NOVO ATENDIMENTO.");
    if(linhas.length){ let t=p.txt||""; t=t.replace(/\n?DIAGNÓSTICOS GRAVES CONSIDERADOS:[^\n]*/g,"").replace(/\n?CRITÉRIOS DE ALTA:[^\n]*/g,"").replace(/\n?RETORNO EM MENOS DE 72 HORAS:[^\n]*/g,""); p.txt=t.replace(/\s*$/,"")+"\n"+linhas.join("\n"); }
    spSalva(); d.remove(); passe=true; try{ spFechar(); } finally { passe=false; } });
}
const _fechar=spFechar;
spFechar=function(){ if(passe||!focoOn()) return _fechar.apply(this,arguments); const a=spAn(); if(!a.id) return _fechar.apply(this,arguments);
  const RC=calc(); const al=precisaPausa(RC); modal(al,RC); };

// ---------- estilos ----------
const css=document.createElement("style"); css.textContent=`
.rr-card{padding:14px 16px!important}.rr-eye{font-size:11.5px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#94a3b8;margin-bottom:6px}
.rr-npi{border-left:3px solid #64748b;padding:6px 10px;margin:6px 0;border-radius:6px;background:rgba(255,255,255,.03);font-size:13px}
.rr-npi.r{border-color:#ef4444;background:rgba(239,68,68,.08)}.rr-npi.y{border-color:#f59e0b}.rr-npi.g{border-color:#22c55e;opacity:.75}
.rr-tag{margin-left:8px;font-size:11px;padding:1px 6px;border-radius:8px;background:#334155;color:#cbd5e1}.rr-tag.r{background:#7f1d1d;color:#fecaca}.rr-tag.y{background:#78350f;color:#fde68a}.rr-tag.g{background:#14532d;color:#bbf7d0}
.rr-npq{margin-top:4px;font-size:12px;color:#94a3b8}.rr-npq button{display:block;text-align:left;margin:4px 0 0;padding:4px 8px;border-radius:8px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.04);color:inherit;font-size:12px;cursor:pointer}
.rr-al{margin:8px 0;padding:8px 10px;border-radius:8px;background:rgba(245,158,11,.12);border:1px solid rgba(245,158,11,.4);font-size:12.5px}
.rr-fc{margin:6px 0;font-size:13px}.rr-fc summary{cursor:pointer;font-weight:600}.rr-fcg{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:6px}
.rr-fcg i{display:block;font-style:normal;font-size:11px;text-transform:uppercase;letter-spacing:.05em;color:#94a3b8;margin-bottom:3px}
.rr-fcg span{display:block;font-size:12px;padding:2px 0}.rr-fcg .f{color:#86efac}.rr-fcg .c{color:#fca5a5}.rr-fcg .z{color:#64748b}
.rr-row{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-top:12px;font-size:12.5px;color:#94a3b8}.rr-row button{padding:3px 9px;border-radius:8px;border:1px solid rgba(255,255,255,.14);background:transparent;color:inherit;cursor:pointer;font-size:12px}
.rr-rv{color:#e2e8f0}.rr-rv.due{color:#fca5a5;font-weight:700}
.rr-72.on{color:#fbbf24!important;font-weight:700}
.rr-mbg{position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px}
.rr-m{background:#0f172a;color:#e2e8f0;border:1px solid rgba(255,255,255,.12);border-radius:16px;max-width:620px;width:100%;max-height:90vh;overflow:auto;padding:20px 22px}
.rr-m h2{margin:0 0 10px;font-size:20px}.rr-m h2 small{font-size:12px;color:#94a3b8;font-weight:400;margin-left:6px}.rr-m h3{font-size:14px;margin:14px 0 6px;color:#cbd5e1}
.rr-mal{background:rgba(239,68,68,.1);border:1px solid rgba(239,68,68,.4);border-radius:10px;padding:10px 12px;font-size:13px}.rr-mal b{display:block;margin-bottom:4px}
.rr-mok{font-size:13px;color:#86efac}.rr-mq label{display:block;font-size:13.5px;padding:5px 0;cursor:pointer}.rr-reg{display:block;font-size:12.5px;color:#94a3b8;margin-top:10px}
.rr-mb{display:flex;gap:8px;justify-content:flex-end;margin-top:16px}
.rr-mb button{padding:10px 16px;border-radius:10px;font-size:14px;font-weight:600;cursor:pointer;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.06);color:#e2e8f0}.rr-mb button[data-rrm="ok"]{background:#22c55e;border-color:#22c55e;color:#052e16}`;
document.head.appendChild(css);
window.rrPausa={precisaPausa,vitaisAlterados,painel};
})();
