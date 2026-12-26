// ===== BLOCO 35 — HEART NA TELA + PERGUNTAS ESSENCIAIS + TOPO QUE RECOLHE (21/12/2026) =====
// HEART: Six 2008; Backus, Int J Cardiol 2013 (MACE 1,7% / 16,6% / 50,1%); HEART Pathway (Mahler 2015): troponina alterada, ECG isquêmico ou DAC conhecida = não é baixo risco.
(function(){
  // ---------- 1) HEART ----------
  const FR=["fr_1","fr_2","fr_3","fr_4","fr_5","fr_6"];
  SP_REG.HEART=(v,x,c)=>{ if(c.sca<1&&v.car==null) return null; const D=(x.dec&&x.dec.dt)||{}, id=x.id;
    const typ=["aperto","peso"].includes(v.car), mod=typ||v.car==="queimação"||v.fat==="esforço";
    const H=v.car==null&&v.fat==null?null:(typ&&(v.fat==="esforço"||v.sud==="s"||(v.irr||[]).some(i=>["braço E","braço D","mandíbula","pescoço"].includes(i)))?2:mod?1:0);
    const E=D.ecg?({n:0,i:1,inf:2,supra:2}[D.ecg]):null, A=id==null?null:id>=65?2:id>=45?1:0, T=D.trop&&D.trop!=="nd"?+D.trop:null;
    const nf=FR.filter(k=>v[k]==="s").length, ab=FR.filter(k=>v[k]==null).length, dac=v.dac==="s";
    let Rmin=dac||nf>=3?2:(nf||v.fr==="s")?1:0, Rmax=Rmin===2?2:(v.dac==null||nf+ab>=3)?2:(nf+ab?1:0);
    if(!FR.some(k=>v[k]!=null)&&v.fr==="n"&&v.dac==="n") Rmax=0;
    const P=[["História",H,H],["ECG",E,E],["Idade",A,A],["Risco",Rmin,Rmax],["Troponina",T,T]].map(([n,a,b])=>({n,a:a==null?0:a,b:b==null?2:b}));
    const min=P.reduce((s,k)=>s+k.a,0), max=P.reduce((s,k)=>s+k.b,0), falta=P.filter(k=>k.a!==k.b).map(k=>k.n);
    const nota=nf||dac?`Fatores de risco: ${nf}${dac?" + DAC prévia":""}`:"";
    const r={n:"HEART",val:min,max,falta,nota,part:P,crit:P.map(k=>[k.n+(k.a===k.b?" "+k.a:""),k.a!==k.b?null:k.a>0]),src:"Six 2008; Backus 2013; HEART Pathway 2015; SBC 2021"};
    if(D.ecg==="supra"){ r.cor="r"; r.falta=[]; r.supra=1; r.add={sca:3}; r.res="Supra de ST: HEART não se aplica — protocolo de IAM com supra, reperfusão imediata"; return r; }
    const naoBaixo=[T>=1?"troponina alterada":"",D.ecg==="inf"?"ECG isquêmico":"",dac?"DAC prévia":""].filter(Boolean);
    if(falta.length){ r.cor=min>=7?"r":"n"; r.cv=min>=7?"r":min>=4||naoBaixo.length?"y":"n"; /* parcial não vai para o #A */ r.res=`parcial ${min} (pode chegar a ${max}) — falta: ${falta.join(", ").toLowerCase().replace("ecg","ECG")}`; if(min>=7) r.add={sca:2}; return r; }
    if(min>=7){ r.cor="r"; r.add={sca:2}; r.res=`${min} — alto risco (MACE ≈ 50%): internação/regulação para estratificação invasiva`; }
    else if(min>=4){ r.cor="y"; r.res=`${min} — risco intermediário (MACE ≈ 17%): troponina seriada, observação, teste funcional`; }
    else if(naoBaixo.length){ r.cor="y"; r.res=`${min}, mas não é baixo risco (${naoBaixo.join(", ")}): observação e troponina seriada`; }
    else { r.cor="g"; r.res=`${min} — baixo risco (MACE ≈ 2%): alta com seguimento se troponina seriada negativa`; }
    return r; };
  const seg=(k,at,L)=>`<div class="rrh-l"><span>${k==="ecg"?"ECG":"Troponina"}</span><div>${L.map(([v,t,d])=>`<button title="${d||t}" data-rrh="${k}|${v}" class="${at===v?"on":""}">${t}</button>`).join("")}</div></div>`;
  function heartH(){ const a=spAn(); if(a.id!=="torax") return ""; const RC=spRacCalc(a.id,a.v), r=RC&&RC.rg.HEART; if(!r) return ""; const D=(spDec().f||{}).dt||{};
    const cat=r.supra?"IAM com supra":r.falta.length?"incompleto":r.cor==="g"?"baixo risco":r.cor==="r"?"alto risco":r.val>=4?"intermediário":"não é baixo risco";
    const temAb=[...FR,"dac_1","dac_2"].some(k=>a.v[k]==null);
    return `<div class="rrh ${r.cv||r.cor}"><div class="rrh-t"><b>HEART</b><strong>${r.supra?"—":r.val}</strong><em>${cat}</em></div>
      <div class="rrh-p">${r.part.map(k=>`<span class="${k.a!==k.b?"q":k.a?"p":""}">${k.n}<b>${k.a!==k.b?(k.a?k.a+"?":"?"):k.a}</b></span>`).join("")}</div>
      ${seg("ecg",D.ecg,[["n","Normal"],["i","Inesp./BRE","Repolarização inespecífica, BRE antigo ou HVE"],["inf","Infra ST","Infra de ST significativo"],["supra","Supra ST","Supra de ST ou equivalente"]])}
      ${seg("trop",D.trop,[["0","Normal"],["1","1–3× limite"],["2","> 3× limite"]])}
      <p>${esc(r.res.charAt(0).toUpperCase()+r.res.slice(1))}</p>
      ${temAb&&r.part[3].a!==r.part[3].b?`<button class="rrh-n" data-rrhn title="Marca NÃO só nas perguntas de fator de risco ainda sem resposta">Nega os demais fatores de risco e DAC</button>`:""}</div>`; }
  const refaz=()=>{ const y=window.scrollY; spAnAplica(); spSalva(); spRender(); window.scrollTo(0,y); };
  const sincroniza=()=>{ const ta=document.getElementById("sptx"); if(ta) SP().txt=ta.value; };
  document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest("[data-rrh],[data-rrhn]"); if(!t) return; e.preventDefault(); e.stopPropagation(); sincroniza(); const a=spAn();
    if(t.dataset.rrh){ const [k,v]=t.dataset.rrh.split("|"), d=spDec(); if(!d.f) d.f={}; if(!d.f.dt) d.f.dt={}; if(d.f.dt[k]===v) delete d.f.dt[k]; else d.f.dt[k]=v; }
    else [...FR,"dac_1","dac_2"].forEach(k=>{ if(a.v[k]==null) a.v[k]="n"; });
    refaz(); },true);

  { const d=SP_ANAM.torax.it.find(i=>i.k==="dac_1"); if(d) d.g="h"; }

  // ---------- 2) perguntas essenciais ----------
  // sempre entram: todos os sinais de alarme + tempo de evolução + o que alimenta as regras; completa até 8 temas com o que mais pesa no diagnóstico
  const FIXO={torax:["dur","car","dorag","cresc","irr","fat","sud","sub","sinc","fr","dac"],
    cef:["dur","ini","int","hab","loc","car","nau","foto","feb","sis","imu","sinc","esf","aut","cri","agi","cer","flex","glas","foc","pup","bno"]}, memo={};
  window.rrEss=function(id){ if(memo[id]) return memo[id]; const Q=SP_ANAM[id], C=SP_RAC[id]; if(!C) return null; const S=new Set(FIXO[id]||["dur"]);
    Q.it.forEach(it=>{ if(spAlarme(id,it)) S.add(it._of||it.k); });
    if(!FIXO[id]){ const regs=new Set((C.reg||[]).flatMap(n=>SP_REGK[n]||[])), pts={};
      Q.it.forEach(it=>{ const k=it._of||it.k; if(it.nt||S.has(k)||pts[k]!=null) return; const w=C.w[it.k]; if(!w) return;
        const ef=[w.hs||{},...Object.values(w.ho||{})]; let m=0; ef.forEach(o=>Object.entries(o||{}).forEach(([hh,p])=>{ m=Math.max(m,p+(C.H[hh]&&C.H[hh][2]?1:0)); })); pts[k]=m+(regs.has(k)?2:0); });
      Object.entries(pts).sort((a,b)=>b[1]-a[1]).forEach(([k,p])=>{ if(S.size<8&&p>0) S.add(k); }); }
    return memo[id]=S; };
  let todas=false, aberto=false, ult=null;
  window.rrTela=function(){ const X=document.querySelector(".spanc"); if(!X) return; const a=spAn(); if(a.id!==ult){ ult=a.id; todas=false; aberto=false; }
    const L=X.querySelector(".spanl"); if(L) L.classList.toggle("rr-todas",todas);
    const g=document.querySelector(".spgrid"); if(g) g.classList.toggle("rr-rec",!!a.id&&!aberto); };
  window.rrTela2=function(){ const X=document.querySelector(".spanc"), a=spAn(); if(!X) return;
    // barra da queixa
    let b=X.querySelector(".rr-q"); if(!a.id){ if(b) b.remove(); } else { const nm=(SP_ROT[a.id]&&SP_ROT[a.id].n)||SP_ANAM[a.id].nome||SP_ANAM[a.id].q||a.id;
      const html=`<b>${esc(nm)}</b><button data-rrab>${aberto?"▴ Recolher":"⚡ História / trocar queixa"}</button>`;
      if(!b){ b=document.createElement("div"); b.className="rr-q"; X.querySelector("summary").after(b); } if(b._h!==html){ b._h=html; b.innerHTML=html; } }
    // mais perguntas
    const L=X.querySelector(".spanl"); if(L&&a.id){ const n=L.querySelectorAll(":scope > .spanr.rr-extra").length; let m=X.querySelector(".rr-mais"); if(!n){ if(m) m.remove(); } else { if(!m){ m=document.createElement("button"); m.className="rr-mais"; m.dataset.rrmais="1"; L.after(m); }
        const t=todas?"− Mostrar só as essenciais":`+ Ver mais ${n} perguntas (opcionais)`; if(m.textContent!==t) m.textContent=t; } }
    // HEART
    const D=document.querySelector(".spR"); let hc=document.querySelector(".rr-heart"); const hh=D?heartH():""; if(!hh){ if(hc) hc.remove(); return; }
    if(!hc){ hc=document.createElement("div"); hc.className="rr-heart"; D.insertBefore(hc,D.firstChild); } if(hc._h!==hh){ hc._h=hh; hc.innerHTML=hh; } if(D.firstChild!==hc) D.insertBefore(hc,D.firstChild); };
  const redes=()=>{ const L=document.querySelector(".spanc .spanl"); if(L) L.dataset.rrOrg=""; document.body.appendChild(document.createComment("")).remove(); };
  document.addEventListener("click",e=>{ const c=q=>e.target.closest&&e.target.closest(q);
    if(c("[data-rrab]")){ e.preventDefault(); e.stopPropagation(); aberto=!aberto; redes(); return; }
    if(c("[data-rrmais]")){ e.preventDefault(); e.stopPropagation(); todas=!todas; redes(); return; }
    if(c('[data-spia="montar"]')) aberto=false;
    const f=c(".rr-classic [data-fedit]"); if(f){ const k=f.dataset.fedit, r=document.getElementById("spanr-"+k)||document.getElementById("spanr-"+k+"_1"); if(!r) return; if(r.classList.contains("rr-extra")&&!todas){ todas=true; redes(); }
      setTimeout(()=>{ r.scrollIntoView({behavior:"smooth",block:"center"}); r.classList.add("rr-flash"); setTimeout(()=>r.classList.remove("rr-flash"),1800); },60); }
  },true);
  document.addEventListener("keydown",e=>{ if(e.target&&e.target.id==="spiaTx"&&e.key==="Enter"&&!e.shiftKey) aberto=false; },true);

  // ---------- 3) visual ----------
  const st=document.createElement("style"); st.textContent=`
  .spgrid.rr-rec .sptop15,.spgrid.rr-rec .rr-ler,.spgrid.rr-rec .rr-busca,.spgrid.rr-rec .spanqx{display:none!important}
  .spgrid.rr-rec .spanc>summary{display:none!important}
  .rr-q{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:0 0 8px}.rr-q b{font-size:18px;color:#f1f5f9}
  .rr-q button,.rr-mais{background:#1e293b;border:1px solid #475569;color:#e2e8f0;border-radius:9px;padding:7px 12px;font:inherit;font-size:13px;font-weight:600;cursor:pointer}
  .rr-mais{display:block;width:100%;margin:12px 0 4px;padding:11px;border-style:dashed}
  .spanl:not(.rr-todas)>.rr-extra,.spanl:not(.rr-todas)>.rr-secx{display:none!important}
  .spanl:not(.rr-todas)>.spanexh{display:none}
  .spanc .spanr.rr-dup .spwhy{display:none}
  .spanc .spanr .spwhy{color:#a3b1c6!important;opacity:1!important}.spanc .spanr .sprw:not(:has(.on)){display:none!important}.spanc .spanr.rr-resp.rr-nao{opacity:.75}
  .spanc .spwhyt button{white-space:nowrap}.spanc .spwhyt>span{display:none}
  .rr-heart{margin-bottom:12px}
  .rrh{background:#111827;border:1px solid #334155;border-left:5px solid #64748b;border-radius:14px;padding:12px 14px;color:#e2e8f0}
  .rrh.g{border-left-color:#22c55e}.rrh.y{border-left-color:#f59e0b}.rrh.r{border-left-color:#ef4444}
  .rrh-t{display:flex;align-items:baseline;gap:10px}.rrh-t b{font-size:14px;letter-spacing:.04em}.rrh-t strong{font-size:28px;line-height:1;font-variant-numeric:tabular-nums}.rrh-t em{font-style:normal;font-weight:600;font-size:14px;color:#cbd5e1}
  .rrh-p{display:grid;grid-template-columns:repeat(5,1fr);gap:5px;margin:10px 0}.rrh-p span{background:#0b1220;border-radius:8px;padding:5px 2px;text-align:center;font-size:11.5px;color:#a3b1c6}.rrh-p b{display:block;font-size:16px;color:#e2e8f0}.rrh-p .q b{color:#fbbf24}.rrh-p .p b{color:#fff}
  .rrh-l{display:grid;grid-template-columns:72px 1fr;align-items:center;gap:8px;margin:6px 0;font-size:13px;font-weight:600}.rrh-l div{display:flex;flex-wrap:wrap;gap:5px}
  .rrh button{background:#1e293b;border:1px solid #475569;color:#e2e8f0;border-radius:8px;padding:6px 9px;font:inherit;font-size:12.5px;font-weight:600;cursor:pointer}.rrh button.on{background:#7c3aed;border-color:#7c3aed;color:#fff}
  .rrh p{margin:9px 0 0;font-size:13.5px;line-height:1.4}.rrh .rrh-n{margin-top:9px}
  .rrh button:focus-visible,.rr-q button:focus-visible,.rr-mais:focus-visible,.spano button:focus-visible{outline:2px solid #fbbf24;outline-offset:2px}
  body:has(.spgrid) #rrVer{display:none}
  @media(max-width:760px){.spgrid>.spR>.rr-heart{order:2!important}.rrh-l{grid-template-columns:1fr;gap:4px}.rrh button{min-height:38px}}
  `; document.head.appendChild(st);
})();
