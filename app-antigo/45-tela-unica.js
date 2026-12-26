// ===== BLOCO 47 — TELA ÚNICA: ferramentas que só existiam na tela antiga (22/12/2026) =====
(function(){
  const E=s=>esc(String(s==null?"":s)), ab={};
  document.addEventListener("toggle",e=>{ const d=e.target; if(d&&d.dataset&&d.dataset.ftab) ab[d.dataset.ftab]=d.open; },true);
  const det=(k,t,h)=>`<details class="at-hist ft-d" data-ftab="${k}" ${ab[k]?"open":""}><summary>${t}</summary>${h}</details>`;
  const negOn=()=>{ try{ return localStorage.getItem("rr_neg")==="1"; }catch(_){ return false; } };
  // tela 1: seus 15 e casos salvos
  window.rrInicio=()=>{ const n=spCasos().length;
    return det("top","Meus 15 do plantão",`<div class="at-com">${spTop15().map(m=>`<button data-atdoe="${m.id}">${E(m.n)}</button>`).join("")}</div><p class="at-v">Para trocar: abra um diagnóstico e toque em ☆ Pôr nos meus 15.</p>`)
      +det("cas",`Casos salvos para revisão (${n})`,spCasosH()); };
  // tela 2: comorbidades, remédios e alergias por botão
  window.rrChips=extra=>{ const G=spPed()?[["co","antp"],["co","comorbp"],["mu","mucp"],["al","alerg"]]:[["co","comorb"],["co","hab"],["mu","muc"],["al","alerg"]], A=(SP().amp||{});
    const tem=(k,x)=>String(A[k]||"").toUpperCase().split(/\s*,\s*/).includes(x);
    const bt=(k,L)=>L.filter(x=>x!=="NEGA").map(x=>`<button data-atch="${k}|${E(x)}" class="${tem(k,x)?"on":""}">${E(x.charAt(0)+x.slice(1).toLowerCase()).replace(/^(has|dm1|dm2|ic|fa|dac|iam|avc|drc|dpoc|drge|hiv|aas|hctz|aplv)\b/i,s=>s.toUpperCase())}</button>`).join("");
    return det("chp","Marcar por botão e última refeição",(extra||"")+G.map(([k,g])=>{ const z=SP_GRP[g]; if(!z) return ""; return `<h3>${E(z.t.replace(/ — só entram.*/,""))}</h3>`+(z.sub?z.sub.map(s=>{ const h=bt(k,s[1]); return h?`<p class="ft-s">${E(s[0])}</p><div class="op">${h}</div>`:""; }).join(""):`<div class="op">${bt(k,z.it)}</div>`); }).join("")); };
  document.addEventListener("click",e=>{ const c=q=>e.target.closest&&e.target.closest(q); let b;
    if(b=c("[data-atch]")){ const i=b.dataset.atch.indexOf("|"), k=b.dataset.atch.slice(0,i), x=b.dataset.atch.slice(i+1), n=document.querySelector(`[data-atamp="${k}"]`); if(!n) return; let L=/^\s*nega/i.test(n.value)?[]:n.value.split(/\s*,\s*/).filter(Boolean); const j=L.findIndex(z=>z.toUpperCase()===x); if(j>=0) L.splice(j,1); else L.push(x); n.value=L.join(", "); b.classList.toggle("on",j<0); n.dispatchEvent(new Event("input",{bubbles:true})); return; }
    if(b=c("[data-ftfav]")){ const id=b.dataset.ftfav; let f=spLS("rr_fav",[]); f=f.includes(id)?f.filter(x=>x!==id):[...f,id]; spLSset("rr_fav",f); b.textContent=f.includes(id)?"★ Nos meus 15":"☆ Pôr nos meus 15"; return; }
    if(b=c("[data-ftrev]")){ const id=b.dataset.ftrev, on=!!spRev()[id]; spRevSet(id,on?null:new Date().toLocaleDateString("pt-BR")); b.textContent=on?"Marcar modelo como revisado":"✓ Modelo revisado"; return; }
    if(c("[data-ftcaso]")){ spCasoSalva(); return; }
    if(c("[data-ftvoz]")){ voz(); return; }
  });
  // texto digitado não se perde ao marcar retorno ou reavaliação
  document.addEventListener("click",e=>{ if(e.target.closest&&e.target.closest("[data-rrv],[data-rr72],[data-rrneg]")){ const t=document.getElementById("sptx"); if(t) SP().txt=t.value; } },true);
  let rec=null; function voz(){ const R=window.SpeechRecognition||window.webkitSpeechRecognition; if(!R) return toast("Ditado não disponível neste navegador (use o Chrome)"); if(rec){ rec.stop(); rec=null; return; }
    rec=new R(); rec.lang="pt-BR"; rec.continuous=true; rec.interimResults=false; rec.onresult=ev=>{ const t=document.getElementById("atTx"); let s=""; for(let i=ev.resultIndex;i<ev.results.length;i++) if(ev.results[i].isFinal) s+=ev.results[i][0].transcript; if(t&&s) t.value=(t.value?t.value.trim()+" ":"")+s.trim(); }; rec.onend=()=>{ rec=null; toast("Ditado parado"); }; rec.start(); toast("Ditando… toque de novo para parar"); }
  // abaixo do SOAP
  window.rrFerr=()=>{ const p=SP(), m=spModelo(p.mod), sug=spSugestoes(), os=p.ori.map(spOriById).filter(Boolean), q=norm((p.q||"").trim());
    const cid=m&&((m.A[0].match(/CID ([A-Z]\d{2}(?:\.\d)?)/)||[])[1]), rq=norm((p.cidq||"").trim()), cr=rq.length>=2?CIDS.filter(([c,n])=>norm(c+" "+n).includes(rq)).slice(0,6):[];
    const oL=q.length>=2?["adulto","ped","gest"].flatMap(t=>spOriLista(t)).flatMap(g=>g.it).filter((o,i,a)=>a.findIndex(z=>z.id===o.id)===i&&norm(o.n+" "+o.t).includes(q)&&!p.ori.includes(o.id)).slice(0,10):[];
    const min=p.reav?Math.round((p.reav-Date.now())/60000):null;
    return `<div class="ft"><div class="op ft-l"><button id="spProx" class="spprox">Próximo ___ <span id="spAbN">${spAbertos(p.txt)}</span></button><button data-goex>Pedido de exames</button>${cid?`<button data-spatest="${cid}">Atestado com CID ${cid}</button>`:""}<button id="spCLM">${p.clm?"Fechar":"Gerar"} evolução CLM (SisReg)</button></div>
      ${p.clm?`<textarea id="spclm" class="at-in" rows="14" spellcheck="false">${esc(spCLM())}</textarea><div class="op ft-l"><button id="spCopiaCLM">Copiar evolução CLM</button></div>`:""}
      ${det("aj","Ajustes rápidos e outro CID",spAjH()+`<h3>Acrescentar outro diagnóstico (CID)</h3><input id="spcidq" class="at-in" placeholder="Nome ou código: hipertensão, I10" value="${E(p.cidq||"")}" autocomplete="off">${cr.length?`<div class="op ft-l">${cr.map(([c,n])=>`<button data-spcid="${c}">${c} · ${E(n)}</button>`).join("")}</div>`:""}`)}
      ${det("ori","Orientações ao paciente ("+os.length+")",`${os.map(o=>`<div class="ft-o"><div><b>${E(o.n)}</b><p>${E(o.t)}</p></div><button data-sporx="${o.id}" aria-label="Remover">✕</button></div>`).join("")}
      ${sug.length?`<div class="op ft-l">${sug.map(o=>`<button data-spo="${o.id}">+ ${E(o.n)}</button>`).join("")}</div>`:""}<input id="spq" class="at-in" placeholder="Buscar orientação: febre, curativo, gesso…" value="${E(p.q||"")}" autocomplete="off">${oL.length?`<div class="op ft-l">${oL.map(o=>`<button data-spo="${o.id}">+ ${E(o.n)}</button>`).join("")}</div>`:""}
      ${os.length?`<div class="op ft-l"><button id="spCopiaO">Copiar só orientações</button><button id="spLimpaO">Limpar orientações</button></div>`:""}`)}
      ${det("aco","Reavaliar, retorno e salvar",`<div class="op ft-l"><button data-rr72="1" class="${p.ret72?"on":""}">Voltou em menos de 72 h</button>${p.reav?`<button data-rrv="0" class="on">${min<=0?"Reavaliar agora":`Reavaliar às ${new Date(p.reav).toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"})}`} (cancelar)</button>`:[[30,"30 min"],[60,"60 min"],[120,"2 h"]].map(([n,t])=>`<button data-rrv="${n}">Reavaliar em ${t}</button>`).join("")}<button data-ftcaso>Salvar caso para revisão</button></div>
      ${p.ret72?`<p class="at-al">Retorno em menos de 72 h: trate como paciente novo, reveja o diagnóstico anterior e baixe o limiar para exames e observação.</p>`:""}
      <div class="op ft-l"><button data-rrneg="1" class="${negOn()?"on":""}">Negativas no texto: ${negOn()?"sim":"não"}</button>${m?`<button data-ftfav="${m.id}">${spLS("rr_fav",[]).includes(m.id)?"★ Nos meus 15":"☆ Pôr nos meus 15"}</button><button data-ftrev="${m.id}">${spRev()[m.id]?"✓ Modelo revisado":"Marcar modelo como revisado"}</button>`:""}</div>`)}
      ${det("cal","Calculadoras",spDecH())}</div>`; };
  try{ localStorage.removeItem("rr_at"); }catch(_){}
  // evolução aberta na tela antiga, sem queixa: abre na nova com o texto intacto
  window.rrMigra=()=>{ const p=S.sp, a=spAn(); if(!p||!p.mod||a.id&&SP_ANAM[a.id]&&SP_RAC[a.id]) return; const m=spModelo(p.mod); if(!m) return; const q=Object.keys(SP_AN_MOD).find(k=>SP_AN_MOD[k].includes(p.mod)&&SP_ANAM[k]&&!!SP_ANAM[k].ped===!!m.ped&&SP_RAC[k]); if(q&&!!m.ped===spPed()){ a.id=q; a.v=a.v||{}; } };
  const st=document.createElement("style"); st.textContent=`.ft .ft-l{margin:8px 0}.ft>.op>button,.ft .spaj button,.ft-o button{background:#1a2638;border:1px solid #33435a;color:#e6edf7;border-radius:10px;padding:8px 12px;font-weight:500}.ft>.op>button.on,.ft .spaj button.on,.ft-d .op button.on{background:#134e4a;border-color:#2dd4bf;color:#ccfbf1}.ft .spaj{display:flex;flex-wrap:wrap;gap:7px;margin:12px 0}.ft .spaj .spst{flex:1 0 100%;color:#a9b8cc}
  .ft-o{display:flex;gap:10px;align-items:flex-start;border:1px solid #26344a;border-radius:10px;padding:9px 12px;margin:7px 0}.ft-o div{flex:1;min-width:0}.ft-o p{color:#a9b8cc;font-size:13px}.ft-s{color:#a9b8cc;font-size:12.5px;margin:8px 0 4px!important}.ft-d .op button{background:#1a2638;border:1px solid #33435a;color:#e6edf7;border-radius:10px;padding:6px 10px}.at-pac .ft-d{border-top:0;padding-top:4px;margin-top:6px}.ft-d select{max-width:100%}`; document.head.appendChild(st);
})();
