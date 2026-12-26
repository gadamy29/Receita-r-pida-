// ===== BLOCO 34 — TELA MAIS LIMPA: negativas fora do texto, perguntas em seções, porquê único, busca de queixa =====
(function(){
  const LS=(k,d)=>{ try{ const v=localStorage.getItem(k); return v===null?d:v; }catch(_){ return d; } };
  const negOn=()=>LS("rr_neg","0")==="1";

  // 1) respostas NÃO ficam fora do #S (e do exame dirigido), salvo se ligar "Negativas no texto"
  const _tx=spAnTexto;
  spAnTexto=function(id,v){ if(negOn()||!v) return _tx(id,v); const vv={}; Object.entries(v).forEach(([k,x])=>{ if(x!=="n") vv[k]=x; }); return _tx(id,vv); };
  const _apl=spAnAplica;
  spAnAplica=function(){ const r=_apl.apply(this,arguments); try{ if(!negOn()){ const a=spAn(), p=SP(); const Q=a.id&&SP_ANAM[a.id]; if(Q){
      const tirar=Q.it.filter(it=>it.nt&&a.v[it.k]==="n"&&it.n).map(it=>it.n);
      if(tirar.length) p.txt=p.txt.replace(/EXAME DIRIGIDO:([^\n]*)/,(m,l)=>{ let xs=l.replace(/\.\s*$/,"").split(/,\s*/).map(s=>s.trim()).filter(s=>s&&!tirar.includes(s)); return xs.length?"EXAME DIRIGIDO: "+xs.join(", ")+".":""; }).replace(/\n\n\n+/g,"\n\n");
    } } }catch(e){ console.error(e); } return r; };

  // 2) visual
  const st=document.createElement("style"); st.textContent=`
  .spanc .spanr{display:grid;grid-template-columns:1fr auto;gap:4px 12px;align-items:center;padding:9px 10px!important;margin:0!important;border:0!important;border-bottom:1px solid #1f2937!important;border-radius:0!important;background:transparent!important;box-shadow:none!important;outline:0!important}
  .spanc .spanr:hover{background:#0f172a!important}
  .spanc .spanr>.spanq{grid-column:1;font-weight:600;font-size:14.5px;line-height:1.3}
  .spanc .spanr>.spano{grid-column:2;justify-self:end;display:flex;flex-wrap:wrap;gap:5px;justify-content:flex-end;max-width:520px}
  .spanc .spanr.op>.spano,.spanc .spanr.mu>.spano{grid-column:1/-1;justify-self:start;justify-content:flex-start;max-width:none}
  .spanc .spanr .spwhy{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-weight:400;font-size:12.5px;color:#94a3b8;margin-top:2px;cursor:pointer}
  .spanc .spanr .spwhy.aberto{-webkit-line-clamp:unset;display:block}
  .spanc .spanr .spwhy::before{content:"Por quê: ";color:#a78bfa;font-weight:600}
  .spanc .spanr>.sprw{grid-column:1/-1;margin:2px 0 0!important;padding:0!important;background:transparent!important;border:0!important}
  .spanc .sprw .sprwd,.spanc .sprw .sprwp{display:none!important}.spanc .spanr::before,.spanc .spanr::after{display:none!important}.spanc .spane .rr-sec{display:none}
  .spanc .sprw .sprws,.spanc .sprw .sprwn{display:none!important}
  .spanc .sprw .sprws.on,.spanc .sprw .sprwn.on{display:block!important;font-size:12.5px;padding:5px 9px;border-radius:8px;background:#172033;color:#cbd5e1;border-left:3px solid #8b5cf6}
  .spanc .spanr.rr-resp .spanq{color:#cbd5e1}
  .spanc .spanr.rr-resp.rr-nao{opacity:.55}
  .spanc .spano button{min-width:46px;padding:6px 11px!important;border-radius:9px!important;font-size:13.5px!important}
  .spanc .spano.yn button.s.on{background:#16a34a!important;border-color:#16a34a!important;color:#fff!important}
  .spanc .spano.yn button.n.on{background:#475569!important;border-color:#475569!important;color:#fff!important}
  .rr-sec{display:flex;align-items:center;gap:8px;margin:16px 0 4px;padding:7px 10px;border-radius:9px;font-weight:700;font-size:13px;letter-spacing:.02em;background:#111827;color:#e2e8f0;position:relative}
  .rr-sec small{margin-left:auto;font-weight:600;color:#94a3b8}
  .rr-sec.al{background:#3b0d0d;color:#fecaca;border:1px solid #7f1d1d}
  .rr-sec.ex{background:#0c2a2a;color:#99f6e4}
  .rr-sec.an{background:#1e1b4b;color:#c7d2fe}
  .rr-busca{position:relative;margin:8px 0 6px}
  .rr-busca input{width:100%;box-sizing:border-box;background:#0b1220;border:1px solid #475569;border-radius:10px;color:#e2e8f0;padding:10px 12px;font:inherit;font-size:14.5px}
  .rr-busca .rr-res{position:absolute;left:0;right:0;top:100%;z-index:30;background:#0f172a;border:1px solid #334155;border-radius:10px;margin-top:4px;max-height:320px;overflow:auto;box-shadow:0 10px 30px #0009}
  .rr-busca .rr-res button{display:block;width:100%;text-align:left;background:none;border:0;border-bottom:1px solid #1e293b;color:#e2e8f0;padding:9px 12px;font:inherit;cursor:pointer}
  .rr-busca .rr-res button:hover,.rr-busca .rr-res button.sel{background:#1e293b}
  .rr-busca .rr-res small{display:block;color:#94a3b8;font-size:12px}
  .rr-neg{font-size:12px;padding:4px 10px;border-radius:8px;border:1px solid #475569;background:#1e293b;color:#cbd5e1;cursor:pointer;margin-left:8px}
  .rr-neg.on{background:#334155;color:#fff}
  .spanc .spnbq{display:none!important}
  @media(max-width:760px){.spanc .spanr{gap:3px 8px}.spanc .spano.yn{flex-wrap:nowrap}.spanc .spano.yn button{min-width:40px;padding:6px 9px!important}.spanc .spanr .spwhy{-webkit-line-clamp:1}}
  `; document.head.appendChild(st);

  // 3) seções + porquê clicável + linhas respondidas
  const nz=s=>(window.rrLer&&rrLer.nz)?rrLer.nz(s):String(s).toLowerCase();
  function secao(id,it){ if(it.nt) return "ex"; if(typeof spAlarme==="function"&&spAlarme(id,it)) return "al"; if(it.g==="h") return "an"; return "qx"; }
  const TIT={al:["🚨 Descartar primeiro — sinais de alarme","al"],qx:["📝 Caracterizar a queixa",""],an:["📋 Antecedentes e medicações","an"],ex:["🩺 Exame dirigido","ex"]};
  function organiza(){ const L=document.querySelector(".spanc .spanl"); const a=spAn(); if(!L||!a.id||!SP_ANAM[a.id]) return; if(L.dataset.rrOrg===a.id+"|"+L.children.length+"|"+JSON.stringify(a.v)) return; const ESS=window.rrEss?window.rrEss(a.id):null;
    const Q=SP_ANAM[a.id], byK={}; Q.it.forEach(it=>byK[it.k]=it);
    const rows=[...L.querySelectorAll(":scope > .spanr")]; if(!rows.length) return;
    L.querySelectorAll(":scope > .rr-sec").forEach(e=>e.remove());
    L.querySelectorAll(".sprw").forEach(w=>[...w.childNodes].forEach(c=>{ if(c.nodeType===3&&c.textContent.trim()) c.remove(); }));
    const fim=[...L.children].find(c=>!c.classList.contains("spanr")&&!c.classList.contains("rr-sec"))||null;
    const G={al:[],qx:[],an:[],ex:[]};
    rows.forEach(r=>{ const k=r.id.replace(/^spanr-/,""), it=byK[k]; const s=it?secao(a.id,it):"qx"; G[s].push(r);
      const x=a.v[k]; r.classList.toggle("rr-resp",x!=null&&!(Array.isArray(x)&&!x.length)); r.classList.toggle("rr-nao",x==="n"); r.classList.toggle("rr-extra",!!ESS&&!!it&&!ESS.has(it._of||it.k)&&!r.classList.contains("rr-resp")); });
    Object.values(G).forEach(g=>{ let u=null; g.forEach(r=>{ if(r.classList.contains("rr-extra")&&!L.classList.contains("rr-todas")) return; const it=byK[r.id.replace(/^spanr-/,"")], o=it&&it._of; r.classList.toggle("rr-dup",!!o&&o===u); u=o; }); });
    ["al","qx","an","ex"].forEach(s=>{ if(!G[s].length) return; const vis=L.classList.contains("rr-todas")?G[s]:G[s].filter(r=>!r.classList.contains("rr-extra")), n=G[s].filter(r=>r.classList.contains("rr-resp")).length;
      const h=document.createElement("div"); h.className="rr-sec "+TIT[s][1]; h.innerHTML=TIT[s][0]+`<small>${n}/${vis.length}</small>`; L.insertBefore(h,fim); h.classList.toggle("rr-secx",G[s].every(r=>r.classList.contains("rr-extra"))); G[s].forEach(r=>L.insertBefore(r,fim)); });
    L.dataset.rrOrg=a.id+"|"+L.children.length+"|"+JSON.stringify(a.v); }
  document.addEventListener("click",e=>{ const w=e.target.closest&&e.target.closest(".spanc .spwhy"); if(w){ w.classList.toggle("aberto"); e.stopPropagation(); } },true);

  // 4) busca de queixa (nome, modelos de evolução e palavras comuns)
  const EXTRA={olho:"olho vermelho conjuntivite olho ardendo visão turva terçol hordéolo",epis:"sangramento nasal nariz sangrando",dente:"dor de dente dente abscesso dentário",ferida:"corte sutura laceração machucado",qmd:"queimadura queimou água quente fogo",alerg:"alergia urticária coceira inchaço anafilaxia picada",cest:"engoliu moeda bateria objeto no ouvido no nariz engasgo",anal:"hemorroida fissura dor no ânus sangue nas fezes",retu:"não consegue urinar bexiga cheia sonda",torax:"dor no peito infarto",disp:"falta de ar cansaço",cef:"dor de cabeça",tont:"tontura vertigem labirintite",abd:"dor de barriga",diar:"diarreia vômito",uro:"ardência para urinar infecção urinária",lomb:"dor nas costas",febre:"febre"};
  function indice(){ const ped=typeof spPed==="function"&&spPed(); const ids=new Set(); spAreas(ped).forEach(g=>g[1].forEach(k=>{ if(SP_ANAM[k]) ids.add(k); }));
    return [...ids].map(k=>{ const Q=SP_ANAM[k]; const mods=(SP_AN_MOD[k]||[]).map(m=>{ const M=spModelo(m); return M?M.n:""; }).join(" ");
      return {k,n:Q.nome||Q.q,t:nz((Q.nome||"")+" "+(Q.q||"")+" "+(EXTRA[k]||"")+" "+mods),mods}; }); }
  function busca(q){ q=nz(q).trim(); if(q.length<2) return []; const ws=q.split(/\s+/);
    return indice().map(o=>{ let s=0; ws.forEach(w=>{ if(nz(o.n).includes(w)) s+=3; else if(o.t.includes(w)) s+=1; else s-=2; }); return [s,o]; }).filter(x=>x[0]>0).sort((a,b)=>b[0]-a[0]).slice(0,8).map(x=>x[1]); }
  function escolhe(k){ const a=spAn(), p=SP(); if(a.id!==k){ a.id=k; a.v={}; a.sGen=null; try{ const r=spRot(); if(SP_ROT[k]){ r.id=k; r.A[k]={}; } }catch(_){} p.rtab="rot"; }
    spSalva(); spRender(); setTimeout(()=>{ const L=document.querySelector(".spanc .spanl"); if(L) L.scrollIntoView({behavior:"smooth",block:"start"}); },80); }
  let buscaTxt="";
  function poeBusca(){ const X=document.querySelector(".spanc .spanqx"); if(!X||document.querySelector(".rr-busca")) return;
    const d=document.createElement("div"); d.className="rr-busca"; d.innerHTML=`<input id="rrBusca" placeholder="🔎 Buscar queixa: digite olho, dente, queimadura, dor no peito, febre…" autocomplete="off"><div class="rr-res" hidden></div>`;
    X.parentNode.insertBefore(d,X); const inp=d.querySelector("input"), R=d.querySelector(".rr-res"); inp.value=buscaTxt;
    let sel=0, L=[]; const draw=()=>{ L=busca(inp.value); buscaTxt=inp.value; if(!L.length){ R.hidden=true; return; } R.hidden=false; sel=Math.min(sel,L.length-1);
      R.innerHTML=L.map((o,i)=>`<button data-rrq="${o.k}" class="${i===sel?"sel":""}">${esc(o.n)}${o.mods?`<small>${esc(o.mods.slice(0,110))}</small>`:""}</button>`).join(""); };
    inp.addEventListener("input",()=>{ sel=0; draw(); });
    inp.addEventListener("keydown",e=>{ if(e.key==="ArrowDown"){ sel++; draw(); e.preventDefault(); } else if(e.key==="ArrowUp"){ sel=Math.max(0,sel-1); draw(); e.preventDefault(); } else if(e.key==="Enter"&&L[sel]){ e.preventDefault(); buscaTxt=""; escolhe(L[sel].k); } else if(e.key==="Escape"){ R.hidden=true; } });
    R.addEventListener("mousedown",e=>{ const b=e.target.closest("[data-rrq]"); if(b){ e.preventDefault(); buscaTxt=""; escolhe(b.dataset.rrq); } });
    inp.addEventListener("blur",()=>setTimeout(()=>R.hidden=true,150)); }

  // 5) botão "Negativas no texto"
  function poeNeg(){ const P=document.querySelector(".spanc .spwhyt"); if(!P||P.querySelector(".rr-neg")) return; const b=document.createElement("button"); b.className="rr-neg"+(negOn()?" on":"");
    b.textContent=negOn()?"Negativas no texto: SIM":"Negativas no texto: NÃO"; b.title="Liga/desliga as respostas NÃO (NEGA …) no #S"; b.dataset.rrneg="1"; const bb=P.querySelector("[data-spwhy]"); if(bb) bb.after(b); else P.prepend(b); }
  document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest("[data-rrneg]"); if(!b) return; e.preventDefault(); e.stopPropagation();
    try{ localStorage.setItem("rr_neg",negOn()?"0":"1"); }catch(_){} const a=spAn(); if(a.id) spAnAplica(); spSalva(); spRender(); },true);

  let pend=false; new MutationObserver(()=>{ if(pend) return; pend=true; requestAnimationFrame(()=>{ pend=false; try{ if(window.rrTela) window.rrTela(); organiza(); poeBusca(); poeNeg(); if(window.rrTela2) window.rrTela2(); }catch(e){ console.error(e); } }); }).observe(document.body,{childList:true,subtree:true});
})();
