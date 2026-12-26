// ===== BLOCO 46 — TRAVAS DE IDADE E PESO NA CRIANÇA (22/12/2026) =====
(function(){
  // idade em anos; aceita "2m", "2 meses", "10 dias"
  const anos=t=>{ t=String(t==null?"":t).trim().toLowerCase().replace(",","."); const n=parseFloat(t); if(isNaN(n)) return null; if(/\d\s*(m|mes|mês|meses)\b/.test(t)) return n/12; if(/\d\s*(d|dia|dias)\b/.test(t)) return n/365; return n; };
  const idA=()=>anos(spDec().id), E=1e-6;
  const seg=(l,re,tx)=>l.replace(re,()=>tx);
  function trava(t,id,kg){
    const novo=id!=null&&id<0.25-E, leve=kg!=null&&!isNaN(kg)&&kg<5, m6=id!=null&&id<0.5-E, m2=id!=null&&id<1/6-0.001;
    // adrenalina na anafilaxia: até 0,3 mg antes da puberdade, 0,5 mg no adolescente (SBP/ASBAI)
    if(id!=null?id<12:(kg==null||isNaN(kg)||kg<40)) t=t.split("{ml:0.01:0.5:1}").join("{ml:0.01:0.3:1}");
    if(!novo&&!leve&&!m6) return t;
    return t.split("\n").map(l=>{
      if(novo||leve) l=seg(l,/dipirona[^{\n]*\{[^}]*\}[^.;\n]*/i,"DIPIRONA: NÃO USAR (menor de 3 meses ou de 5 kg)");
      if(m6||leve) l=seg(l,/ibuprofeno[^{\n]*\{[^}]*\}[^.;\n]*/i,"IBUPROFENO: NÃO USAR (menor de 6 meses)");
      if(m6) l=seg(l,/ondansetrona[^{\n]*\{[^}]*\}[^.;\n]*/i,"ONDANSETRONA: NÃO USAR (menor de 6 meses)");
      if(m2) l=seg(l,/amoxicilina[^{\n]*\{mlv?:25:2000:50\}[^\n]*/i,"AMOXICILINA VO: NÃO USAR (pneumonia em menor de 2 meses é para internar)");
      return l; }).join("\n");
  }
  const _d=spDoses; let forca;
  spDoses=function(t,k){ const kg=k!==undefined?k:spKg(); return _d.call(this, spPed()?trava(String(t),forca!==undefined?forca:idA(),kg):t, k); };
  // troca de peso OU de idade refaz as linhas de dose, sem perder o que foi editado
  spRecalcDoses=function(){ const p=S.sp, m=spModelo(p.mod), kg=spKg(), id=idA(), ak=p.pesoUsado===undefined?null:p.pesoUsado, ai=p.idUsada===undefined?null:p.idUsada;
    if(!m||(ak===kg&&ai===id)) return;
    [m.S,...Object.values(m.O||{}).filter(Boolean),...m.A,...m.P].filter(l=>/\{(mg|ml|gt|v|gk):/.test(l)).forEach(l=>{ forca=ai; const a=spDoses(l,ak).toUpperCase(); forca=id; const b=spDoses(l,kg).toUpperCase(); forca=undefined; if(a!==b) p.txt=p.txt.split(a).join(b); });
    p.pesoUsado=kg; p.idUsada=id; };
  const _c=spCarrega; spCarrega=function(){ const r=_c.apply(this,arguments); S.sp.idUsada=idA(); return r; };
  const _a=spAtualiza; spAtualiza=function(){ const p=S.sp, g=p.txt===p.gen, r=_a.apply(this,arguments); if(g) p.idUsada=idA(); return r; };
  // receita sugerida: tira o que a idade ou o peso proíbem
  window.rrRx=id=>{ const L=SP_RX[id]; if(!L) return L; const m=spModelo(id); if(!m||!m.ped) return L; const a=idA(), k=spKg(), R=L.filter(i=>!/NÃO USAR/.test(trava(i[0]+" "+(/\{/.test(i[2])?i[2]:"{x}"),a,k))); return R.length?R:undefined; };
  // campo de idade em meses
  window.rrIdUn=()=>spPed()&&SP().idUn==="m"?"m":"a";
  window.rrIdV=()=>{ const s=String(spDec().id||""); if(rrIdUn()!=="m") return s.replace(".",","); const a=anos(s); return a==null?"":String(Math.round(a*120)/10).replace(".",","); };
  window.rrIdSet=t=>{ t=String(t||"").trim(); if(!t){ spDec().id=""; return; } const a=anos(t); if(a==null) return; const letra=/[a-zê]/i.test(t); spDec().id=String(Math.round((rrIdUn()==="m"&&!letra?a/12:a)*10000)/10000); };
  document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest("[data-atun]"); if(!b) return; const p=SP(), i=document.getElementById("atId"), v=i?i.value:""; p.idUn=rrIdUn()==="m"?"a":"m"; rrIdSet(v); b.textContent=p.idUn==="m"?"meses":"anos"; if(i){ i.dispatchEvent(new Event("input",{bubbles:true})); i.focus(); } });
  // nas outras telas, "2m" ou "2 meses" vira anos ao sair do campo
  document.addEventListener("change",e=>{ const t=e.target; if(!t||!["spanid","spdid","fzId","atId"].includes(t.id)||!/\d\s*[md]/i.test(t.value)) return; const a=anos(t.value); if(a==null) return; spDec().id=String(Math.round(a*10000)/10000); if(t.id==="atId"){ t.value=rrIdV(); t.dispatchEvent(new Event("input",{bubbles:true})); } else { t.value=spDec().id; } });
  const st=document.createElement("style"); st.textContent=".at-idw{display:inline-flex;gap:6px;align-items:flex-end;flex:none}.at-un{align-self:flex-end;min-height:34px;padding:4px 8px;font-size:12px}"; document.head.appendChild(st);
})();
// ===== TELA NOVA: TODOS OS DIAGNÓSTICOS DA TELA ANTIGA =====
(function(){
  const E=s=>String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
  const poe=(id,qs)=>{ if(!SP_MODELOS.some(m=>m.id===id)) return; qs.forEach(q=>{ if(SP_AN_MOD[q]&&!SP_AN_MOD[q].includes(id)) SP_AN_MOD[q]=SP_AN_MOD[q].concat(id); }); };
  poe("reatr",["alerg","febre"]); poe("lisetm",["fraq","confu"]); poe("subung",["ferida","membro"]); poe("traumabd",["abd","mcostal"]); poe("lram",["uro","confu"]); poe("hepat",["abd","febre"]); poe("pcrad",["sincope"]);
  poe("pconj",["pfebre","pexant"]); poe("pintox",["pconv","pgeca"]);
  const abre=(k,ped)=>SP_ANAM[k]&&!!SP_ANAM[k].ped===ped&&SP_RAC[k];
  // garantia: diagnóstico sem queixa nenhuma entra na mais ampla, para nunca sumir da tela nova
  SP_MODELOS.forEach(m=>{ const ped=!!m.ped; if(!Object.keys(SP_AN_MOD).some(k=>SP_AN_MOD[k].includes(m.id)&&abre(k,ped))) poe(m.id,[ped?"pfebre":"febre"]); });
  window.rrTodos=()=>{ const ped=spPed(), L=SP_MODELOS.filter(m=>!!m.ped===ped), cs=[...new Set(SP_MCAT.concat(L.map(m=>m.c)))];
    return `<details class="at-hist at-tds"><summary>Todos os diagnósticos (${L.length})</summary>${cs.map(c=>{ const I=L.filter(m=>m.c===c).sort((a,b)=>a.n.localeCompare(b.n,"pt-BR")); return I.length?`<details class="at-tdc"><summary>${E(c)} (${I.length})</summary><div class="at-com">${I.map(m=>`<button data-atdoe="${m.id}">${E(m.n)}</button>`).join("")}</div></details>`:""; }).join("")}</details>`; };
  const st=document.createElement("style"); st.textContent=".at-tdc{margin:6px 0 0 4px}.at-tdc>summary{padding:8px 0;cursor:pointer}.at-tdc .at-com{margin:4px 0 10px}"; document.head.appendChild(st);
})();
