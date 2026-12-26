// ===== BLOCO 13 — LAYOUT LIMPO (dez/2026) =====
(function(){
const lim=()=>{ try{ return localStorage.getItem("rr_limpo")!=="0"; }catch(_){ return true; } };
const ap=()=>document.documentElement.classList.toggle("rlimpo",lim()); ap();
const _vs=vSoap;
vSoap=function(){ const h=_vs.apply(this,arguments);
  return h.replace(/(<button id="spModo"[^>]*>[^<]*<\/button>)/,`$1<button id="spLimpo" class="spmodo spl" title="Esconde textos de ajuda e caixas repetidas">${lim()?"🧹 Limpo":"📋 Detalhado"}</button>`); };
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest("#spLimpo"); if(!b) return; try{ localStorage.setItem("rr_limpo",lim()?"0":"1"); }catch(_){} ap(); const y=window.scrollY; spRender(); window.scrollTo(0,y); });
const css=document.createElement("style"); css.textContent=`
.spmodo.spl{margin-left:6px}
html.rlimpo .vsoap .spd,html.rlimpo .vsoap .spanpf,html.rlimpo .vsoap .spiasub,html.rlimpo .vsoap .spanstk{display:none!important}
html.rlimpo .vsoap .spcard{border-color:rgba(255,255,255,.06)!important;box-shadow:none!important}
html.rlimpo .vsoap .sptopg button,html.rlimpo .vsoap .spanqx button,html.rlimpo .vsoap .spsugm button,html.rlimpo .vsoap [data-spaj]{border-color:transparent!important;background:rgba(255,255,255,.06)!important;padding:5px 10px!important;font-size:13px!important}
html.rlimpo .vsoap .sptopg button.on,html.rlimpo .vsoap .spanqx button.on,html.rlimpo .vsoap .spsugm button.on,html.rlimpo .vsoap [data-spaj].on{background:#7c3aed!important;color:#fff!important}
html.rlimpo .vsoap .sptopg{gap:5px!important}
html.rlimpo .vsoap .spanr{border-bottom-color:rgba(255,255,255,.04)!important;padding-top:4px!important;padding-bottom:4px!important}
html.rlimpo .vsoap .spanr button{border-color:rgba(255,255,255,.12)!important;background:transparent!important}
html.rlimpo .vsoap .spanr button.on.s{background:#0e7490!important;border-color:#0e7490!important;color:#fff!important}
html.rlimpo .vsoap .spanr button.on.n{background:#475569!important;border-color:#475569!important;color:#fff!important}
html.rlimpo .vsoap .spanr button.on:not(.s):not(.n){background:#7c3aed!important;border-color:#7c3aed!important;color:#fff!important}
html.rlimpo .vsoap .spracR small,html.rlimpo .vsoap .sppausa .sppq:nth-of-type(n+4){display:none!important}
html.rlimpo .vsoap .spbtns{display:flex!important;gap:6px!important;flex-wrap:wrap}html.rlimpo .vsoap .spbtns button{padding:7px 12px!important;font-size:13px!important;margin:0!important}
html.rlimpo .vsoap .spia{background:rgba(139,92,246,.05);border-color:rgba(139,92,246,.45)}`;
document.head.appendChild(css);
})();

;

// ===== BLOCO 14 — SEXO DO PACIENTE FILTRA O TEXTO (dez/2026) =====
(function(){
const B="(?<![\\p{L}\\d])", E="(?![\\p{L}\\d])";
const F_RE=new RegExp(B+"(atraso menstrual|menstrua\\p{L}*|DUM|gesta[cç][aã]o|gestante|gravidez|gr[aá]vida|β-?hCG|beta-?hCG|BHCG|anticoncep\\p{L}*|corrimento|vaginal|vagina|ginecol[oó]gic\\p{L}*|ov[aá]ri\\p{L}*|ovarian\\p{L}*|DIP|[uú]ter\\p{L}*|mamas?|idade f[eé]rtil|endometri\\p{L}*)"+E,"iu");
const M_RE=new RegExp(B+"(testic\\p{L}*|test[ií]cul\\p{L}*|escrot\\p{L}*|pr[oó]stat\\p{L}*|epid[ií]dim\\p{L}*|peniana|p[eê]nis)"+E,"iu");
function limpaLista(sent,re){
  // "Nega A, B, C ou D." → tira os itens que batem; se sobrar nada, some a frase
  const m=sent.match(/^(\s*)(.*?)(\.?\s*)$/); const pre=m[1], body=m[2], end=m[3];
  const lead=body.match(/^((?:NEGA|NEGOU|DD|EXAMES?|SEM|REFERE)\s*:?\s+)/i); const head=lead?lead[1]:""; let rest=body.slice(head.length);
  const parts=rest.split(/,\s*|\s+ou\s+|\s+e\s+(?=[^,]*$)|;\s*/i); const conj=/\s+ou\s+/i.test(rest)?" OU ":/\s+e\s+/i.test(rest)?" E ":", ";
  const keep=parts.filter(x=>x.trim()&&!re.test(x)); if(!keep.length) return "";
  if(keep.length===parts.length) return sent;
  const up=sent===sent.toUpperCase(); let cj=up?conj:conj.toLowerCase();
  const txt=keep.length>1?keep.slice(0,-1).join(", ")+cj+keep[keep.length-1]:keep[0];
  return pre+head+txt+end; }
function filtra(txt,sx){ if(!txt||(sx!=="M"&&sx!=="F")) return txt; const re=sx==="M"?F_RE:M_RE;
  txt=txt.replace(/(testicular)\s*\/\s*(ovariana)/gi,(_,a,b)=>sx==="M"?a:b).replace(/(ovariana)\s*\/\s*(testicular)/gi,(_,a,b)=>sx==="M"?b:a);
  return txt.split("\n").map(line=>{ if(!re.test(line)) return line;
    const lab=line.match(/^(\s*(?:#[SOAP]:|[A-ZÇÃÕÁÉÍÓÚÂÊÔ ]{2,30}:)?\s*)/); const L=lab?lab[1]:""; let body=line.slice(L.length);
    const sents=body.split(/(?<=\.)\s+/); const out=sents.map(s=>{ if(!re.test(s)) return s; const r=limpaLista(s,re); return r; }).filter(s=>s.trim());
    if(!out.length) return L.trim()&&/^#[SOAP]:/.test(L.trim())?L.trimEnd():null;
    return L+out.join(" "); }).filter(l=>l!==null).join("\n"); }
window.spSexoFiltra=filtra;
const _monta=spMonta; spMonta=function(id){ return filtra(_monta.apply(this,arguments),spAn().sx); };
function aplicaSexo(){ const p=SP(), a=spAn(); const ta=$("#sptx"); if(ta) p.txt=ta.value;
  if(p.mod&&p.txt===p.gen){ const keep=p.txt; p.txt=p.gen=spMonta(p.mod); if(a.id&&Object.keys(a.v||{}).length){ spAnAplica(); } }
  else { const was=p.txt===p.gen; p.txt=filtra(p.txt,a.sx); if(was) p.gen=p.txt; }
  spSalva(); }
window.spAplicaSexo=aplicaSexo;
// sexo junto do nome do paciente
const _vs=vSoap;
vSoap=function(){ const h=_vs.apply(this,arguments), sx=spAn().sx;
  const bt=`<div class="spsxg"><span>Sexo</span><button class="${sx==="M"?"on":""}" data-spsx2="M">Masculino</button><button class="${sx==="F"?"on":""}" data-spsx2="F">Feminino</button>${sx?"":`<em>marque para tirar do texto o que não se aplica</em>`}</div>`;
  return h.replace(/(<input id="spPac"[^>]*>)/,"$1"+bt); };
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest("[data-spsx2],[data-spsx]"); if(!b) return;
  if(b.dataset.spsx2){ const a=spAn(), x=b.dataset.spsx2; a.sx=a.sx===x?null:x; const Q=SP_ANAM[a.id]; if(Q&&Q.it.some(it=>it.sx&&a.v[it.k]!=null)) spAnAplica(); }
  setTimeout(()=>{ aplicaSexo(); const y=window.scrollY; spRender(); window.scrollTo(0,y); },0); });
// a análise do Claude pode definir o sexo: filtra depois
if(window.spIA){ const _an=spIA.analisar; }
const css=document.createElement("style"); css.textContent=`
.spsxg{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin:8px 0 2px;font-size:13px}.spsxg>span{opacity:.75;font-weight:600}
.spsxg button{background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);color:inherit;border-radius:999px;padding:5px 12px;font:inherit;font-size:13px;font-weight:600;cursor:pointer}
.spsxg button.on{background:#7c3aed;border-color:#7c3aed;color:#fff}.spsxg em{font-size:12px;opacity:.6;font-style:normal}`;
document.head.appendChild(css);
})();

;

// ===== BLOCO 15 — ENTRADA COM SENHA, MÉDICO FIXO, BLOQUEIO POR INATIVIDADE (dez/2026) =====
(function(){
const MED={nome:"Dr. Gabriel Lenzi Adamy", crm:"CRM-SC 41322"};
const HASH="42cb3d970c004bad5946bfe9382692b9c54156168b3d7ce595500c323b3098c6", SALT="rr-gla:";
const BLOQ_MIN=30, LIMPA_MIN=120;
// SHA-256 em JS puro (funciona também sem HTTPS)
function sha256(str){ const b=new TextEncoder().encode(str); const K=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
  let H=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
  const l=b.length, n=((l+9+63)>>6)<<6, m=new Uint8Array(n); m.set(b); m[l]=0x80; const bits=l*8; for(let i=0;i<8;i++) m[n-1-i]=(bits/Math.pow(2,8*i))&255;
  const W=new Uint32Array(64), r=(x,y)=>(x>>>y)|(x<<(32-y));
  for(let o=0;o<n;o+=64){ for(let i=0;i<16;i++) W[i]=(m[o+4*i]<<24)|(m[o+4*i+1]<<16)|(m[o+4*i+2]<<8)|m[o+4*i+3];
    for(let i=16;i<64;i++){ const s0=r(W[i-15],7)^r(W[i-15],18)^(W[i-15]>>>3), s1=r(W[i-2],17)^r(W[i-2],19)^(W[i-2]>>>10); W[i]=(W[i-16]+s0+W[i-7]+s1)|0; }
    let [a,bb,c,d,e,f,g,h]=H;
    for(let i=0;i<64;i++){ const S1=r(e,6)^r(e,11)^r(e,25), ch=(e&f)^(~e&g), t1=(h+S1+ch+K[i]+W[i])|0, S0=r(a,2)^r(a,13)^r(a,22), mj=(a&bb)^(a&c)^(bb&c), t2=(S0+mj)|0;
      h=g; g=f; f=e; e=(d+t1)|0; d=c; c=bb; bb=a; a=(t1+t2)|0; }
    H=[H[0]+a,H[1]+bb,H[2]+c,H[3]+d,H[4]+e,H[5]+f,H[6]+g,H[7]+h].map(x=>x|0); }
  return H.map(x=>(x>>>0).toString(16).padStart(8,"0")).join(""); }
window.rrSha256=sha256; let pwTmp="";
document.addEventListener("input",e=>{ if(e.target&&e.target.id==="rrSenha") pwTmp=e.target.value; });
function fixa(){ S.doc.nome=MED.nome; S.doc.crm=MED.crm; }
fixa();
vLogin=function(){ fixa();
  return `<div style="height:36px"></div><div class="lt">Receita Rápida</div>
  <div class="rrmed"><div class="rrav">GA</div><div><b>${esc(MED.nome)}</b><span>${esc(MED.crm)}</span></div></div>
  <div class="hdr">Onde você está hoje?</div>
  ${uniCards()}
  <div class="hdr">Senha</div>
  <div class="group"><div class="field"><input id="rrSenha" type="password" autocomplete="current-password" placeholder="Senha de acesso" style="width:100%" value="${esc(pwTmp)}"></div></div>
  <button class="btn" id="entrar">Entrar</button>
  <p class="foot" style="margin-top:6px">O app bloqueia sozinho após ${BLOQ_MIN} min sem uso e apaga o paciente em aberto após ${LIMPA_MIN/60} h.</p>`; };
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest("#entrar"); if(!b) return;
  const el=$("#rrSenha"); if(!el) return; fixa();
  if(sha256(SALT+(el.value||""))!==HASH){ e.stopImmediatePropagation(); e.preventDefault(); el.value=""; pwTmp=""; el.focus(); toast("Senha incorreta"); return; }
  pwTmp=""; marca(); },true);
document.addEventListener("keydown",e=>{ if(e.target&&e.target.id==="rrSenha"&&e.key==="Enter"){ e.preventDefault(); const b=$("#entrar"); if(b) b.click(); } });
// inatividade
const LK="rr_last";
function marca(){ try{ sessionStorage.setItem(LK,String(Date.now())); }catch(_){} }
let t0=0; ["click","keydown","touchstart","mousemove"].forEach(ev=>document.addEventListener(ev,()=>{ const n=Date.now(); if(n-t0>15000){ t0=n; if(sess.get("rr_ok",false)) marca(); } },{passive:true}));
function confere(){ if(!sess.get("rr_ok",false)) return; let last=0; try{ last=+sessionStorage.getItem(LK)||0; }catch(_){}
  if(!last){ marca(); return; } const min=(Date.now()-last)/60000;
  if(min>=LIMPA_MIN){ try{ S.sp=spNovo(); spSalva(); S.rx.paciente=""; S.rx.itens=[]; save(); sessionStorage.removeItem("rr_fila"); }catch(_){} }
  if(min>=BLOQ_MIN){ sess.set("rr_ok",false); render(); window.scrollTo(0,0); toast(min>=LIMPA_MIN?"Bloqueado e paciente apagado por inatividade":"Bloqueado por inatividade"); } }
try{ render(); }catch(_){}
setInterval(confere,30000); document.addEventListener("visibilitychange",()=>{ if(!document.hidden) confere(); });
confere();
const css=document.createElement("style"); css.textContent=`
.rrmed{display:flex;gap:12px;align-items:center;margin:4px 4px 16px;padding:12px 14px;border-radius:14px;background:var(--card);border:1px solid var(--line)}
.rrmed b{display:block;font-size:17px}.rrmed span{opacity:.75;font-size:14px}
.rrav{width:44px;height:44px;border-radius:999px;background:#7c3aed;color:#fff;display:grid;place-items:center;font-weight:800}`;
document.head.appendChild(css);
})();

;

// ===== BLOCO 16 — REGRA CANADENSE ÚNICA (Scores e SOAP usam o mesmo cálculo) =====
(function(){
const HI=[["gcs","Glasgow < 15 em 2 h"],["fra","Suspeita de fratura aberta/afundamento"],["base","Sinais de fratura de base"],["vom","≥ 2 vômitos"],["id65","Idade ≥ 65"]];
const MD=[["amn","Amnésia ≥ 30 min antes do trauma"],["mec","Mecanismo perigoso"]];
function core(o){ // o: valores true/false/null
  const crit=[["Fora da regra (anticoagulante/coagulopatia, convulsão, déficit focal)",o.fora]].concat(HI.map(([k,l])=>[l,o[k]]),MD.map(([k,l])=>[l,o[k]]));
  const falta=crit.filter(c=>c[1]==null).map(c=>c[0]);
  if(o.fora===true) return {cor:"r",res:"não se aplica (anticoagulante, convulsão ou déficit focal): fazer TC",crit,falta,nivel:"fora"};
  if(HI.some(([k])=>o[k]===true)) return {cor:"r",res:"ALTO risco (lesão neurocirúrgica): TC de crânio",crit,falta,nivel:"alto"};
  if(MD.some(([k])=>o[k]===true)) return {cor:"y",res:"MÉDIO risco (lesão na TC): TC de crânio",crit,falta,nivel:"medio"};
  if(falta.length) return {cor:"n",res:"incompleta — complete os itens para dispensar a TC",crit,falta,nivel:"inc"};
  return {cor:"g",res:"negativa — TC dispensável (se Glasgow 13–15, ≥ 16 anos e com perda de consciência, amnésia ou desorientação)",crit,falta,nivel:"neg"}; }
window.CCHR_CORE=core;
const ys=x=>x==="s"?true:x==="n"?false:null;
// SOAP (anamnese por cliques)
SP_REG.CCHR=(v,x,c)=>{ if(!["pc","amn","vom","gcs","fra","base"].some(k=>v[k]!=null)) return null;
  const mec={"queda > 1 m":true,"atropelamento":true,"própria altura":false,"agressão":false,"auto":null,"moto":null}[v.mec];
  const fora=(v.aco==="s"||v.conv==="s")?true:(v.aco==="n"&&v.conv==="n")?false:null;
  const R=core({fora,gcs:ys(v.gcs),fra:ys(v.fra),base:ys(v.base),vom:ys(v.vom),id65:x.id==null?null:x.id>=65,amn:ys(v.amn),mec:v.mec?(mec===undefined?null:mec):null});
  R.n="Regra canadense para TC de crânio"; R.src="Stiell, Lancet 2001";
  if((v.mec==="auto"||v.mec==="moto")&&R.nivel!=="alto"&&R.nivel!=="fora") R.nota="Carro/moto: conta como mecanismo perigoso se houve ejeção/arremesso do veículo — confirme.";
  if(R.cor==="r"||R.cor==="y") R.falta=[];
  if(R.cor==="r") R.add={hem:3}; else if(R.cor==="y") R.add={hem:2}; else if(R.cor==="g") R.excl=["hem"];
  return R; };
// aba Scores
const sc=SCORES.find(s=>s.id==="cchr_sc");
if(sc){ sc.itens[0].l="FORA DA REGRA: anticoagulante/coagulopatia, convulsão pós-trauma ou déficit focal (também gestante e trauma penetrante)";
  sc.itens[7].l="MÉDIO: mecanismo perigoso (atropelamento, ejeção/arremesso do veículo, queda > 0,9 m ou > 5 degraus)";
  sc.fn=(v,t,st)=>{ const b=i=>!!st[i]; const R=core({fora:b(0),gcs:b(1),fra:b(2),base:b(3),vom:b(4),id65:b(5),amn:b(6),mec:b(7)});
    const n=R.crit.filter(c=>c[1]===true).length; return {tot:n,txt:R.res.charAt(0).toUpperCase()+R.res.slice(1),n:R.cor==="r"?"err":R.cor==="y"?"warn":"ok"}; }; }
})();
