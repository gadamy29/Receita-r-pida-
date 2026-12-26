// ===== ESTADO =====
const store = {
  get(k,d){ try{ const v=localStorage.getItem(k); return v?JSON.parse(v):d; }catch(e){ return d; } },
  set(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} }
};
// documentos têm dados do paciente: ficam só na aba (sessionStorage), como o SOAP
const dcStore = {
  get(k,d){ try{ const v=sessionStorage.getItem(k); if(v) return JSON.parse(v); localStorage.removeItem(k); return d; }catch(e){ return d; } },
  set(k,v){ try{ sessionStorage.setItem(k,JSON.stringify(v)); }catch(e){} }
};
const PESSOAL = ["nome","crm","esp"];
const sess = { get(k,d){ try{ const v=sessionStorage.getItem(k); return v?JSON.parse(v):d; }catch(e){ return d; } }, set(k,v){ try{ sessionStorage.setItem(k,JSON.stringify(v)); }catch(e){} } };
const UNI_CAMPOS = ["inst","unid","end","bairro","cidade","cep","tel","email"];
const UNI_PADRAO = [
  {id:"upa", sig:"UPA", emb:"upa", cor:[13,148,136], corD:[15,118,110], inst:"Secretaria Municipal de Saúde de Canoinhas", unid:"UPA 24h Orestes Golanovski", end:"Rua João da Cruz Kreiling, nº 1010", bairro:"Jardim Esperança – Centro", cidade:"Canoinhas – SC", cep:"", tel:"(47) 3622-2520", email:""},
  {id:"pam", sig:"PAM", emb:"pam", cor:[30,52,104], corD:[23,37,84], inst:"Prefeitura Municipal de Rio Negro – Secretaria Municipal de Saúde", unid:"PAM – Pronto Atendimento Municipal", end:"Rua Carlos Hugo Palmquist, nº 245", bairro:"Estação Nova", cidade:"Rio Negro – PR", cep:"83880-000", tel:"", email:""},
  {id:"sl", sig:"HSL", emb:"sl", cor:[200,45,60], corD:[30,64,120], inst:"Prefeitura Municipal de Major Vieira", unid:"Hospital São Lucas", end:"Praça Ercília Gadotti, nº 1.333", bairro:"", cidade:"Major Vieira – SC", cep:"89480-000", tel:"(47) 3655-1113", email:"hospital@majorvieira.sc.gov.br"}
];
function unidades(){
  const ed = store.get("rr_units",{});   // edições do usuário por id
  const old = store.get("rr_doc",null);  // versões antigas: dados editados da UPA
  return UNI_PADRAO.map(u=>{ const x=Object.assign({},u); if(u.id==="upa"&&old&&!ed.upa) UNI_CAMPOS.forEach(k=>{ if(old[k]) x[k]=old[k]; }); return Object.assign(x, ed[u.id]||{}); });
}
const uniAtual = () => unidades().find(u=>u.id===S.uni) || null;
function aplicarUni(){ const u=uniAtual(); UNI_CAMPOS.forEach(k=>S.doc[k]= u?(u[k]||""):""); if(u){ RX_C.acc=u.cor; RX_C.accD=u.corD; } }
function docInicial(){
  const u = store.get("rr_doc",{}); PESSOAL.forEach(k=>delete u[k]); store.set("rr_doc",u);   // remove dados pessoais salvos em versões antigas
  return Object.assign({nome:"",crm:"",esp:""}, sess.get("rr_me",{}));
}
function salvarDoc(){ const me={}; PESSOAL.forEach(k=>me[k]=S.doc[k]||""); sess.set("rr_me",me);
  if(S.uni){ const ed=store.get("rr_units",{}); ed[S.uni]={}; UNI_CAMPOS.forEach(k=>ed[S.uni][k]=S.doc[k]||""); store.set("rr_units",ed); } }
const S = {
  view:"home", cat:null, drug:null, q:"",
  modo: store.get("rr2_modo","adulto"),
  pac: store.get("rr2_pac",{kg:"",idade:"",un:"anos"}),
  indSel:{}, reveal:null,
  rx: store.get("rr2_rx",{paciente:"", itens:[], viasManual:null, papel:"a4"}),
  doc: docInicial(), uni: sess.get("rr_uni",null),
  rec: store.get("rr_rec",[]),
  editIdx:null, score:null, sc:{}, sq:"", apSel:{}, mgk:{}, draft:{}, htab:"med", lg: store.get("rr_lg","grade")
};
S.dc = dcStore.get("rr2_dc",{tipo:"atestado"}); S.sv = store.get("rr2_sv",{}); S.emx = store.get("rr2_emx",{}); S.emEsp=null; S.conc = store.get("rr_conc",{ne:64,dobu:1000,adr:16,vp:0.2,sal:"base"}); S.emSec=null;
const saveEm = () => { store.set("rr2_sv",S.sv); store.set("rr_conc",S.conc); store.set("rr2_emx",S.emx); };
const save = () => { store.set("rr2_rx",S.rx); store.set("rr2_pac",S.pac); store.set("rr2_modo",S.modo); store.set("rr_rec",S.rec); };
// Fluxo de atendimento: não reutiliza valores do paciente anterior.
function rrResetEncounter(){
  ["_t","_sv","_e","_i","_a","_m","_pn","_dc","_scn"].forEach(k=>{ clearTimeout(bind[k]); bind[k]=null; });
  Object.assign(S,{
    rx:{paciente:"",itens:[],viasManual:null,papel:S.rx.papel||"a4"},
    pac:{kg:"",idade:"",un:"anos"}, dc:{tipo:"atestado"}, sv:{}, emx:{},
    sc:{}, score:null, scq:"", scCat:"", editIdx:null, _rrPending:false,
    draft:{}, mgk:{}, apSel:{}, indSel:{}, _ap:null, _key:null, _dk:null, _res:null,
    emEsp:null, emSec:null, dlg:null, dld:null, dlv:{}, cond:null, sp:null
  });
  try{ sessionStorage.removeItem("rr2_sp"); }catch(_){}
  dcStore.set("rr2_dc",S.dc); saveEm(); save();
}
function rrCanUseDrug(d, renderedMode){
  if(!d || renderedMode!==S.modo || !drugMode(d)) return false;
  if(S.modo!=="crianca") return true;
  const n=kg(), m=meses();
  return Number.isFinite(n) && n>0 && Number.isFinite(m) && m>=0 && m<216 && !restricao(d,n,m);
}
function rrCatalogAllowed(d){
  return rrCanUseDrug(d,S._rrRenderedMode) && !S._rrPending;
}
function rrSetPatientField(key,value){
  if(S.pac[key]===value) return;
  S.pac[key]=value;
  S.draft={};
  save();
}
const $ = s => document.querySelector(s);
const esc = s => String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const norm = t => String(t).normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase();
const catOf = id => CATS.find(c=>c.id===id);
const drugOf = id => DRUGS.find(d=>d.id===id);
const vias = () => S.rx.viasManual ?? (S.rx.itens.some(i=>!i.ctrl && (i.atb||i.ret)) ? 2 : 1);
const meses = () => { const n=parseFloat(String(S.pac.idade).replace(",",".")); if(isNaN(n)) return NaN; return S.pac.un==="anos"? n*12 : n; };
const kg = () => parseFloat(String(S.pac.kg).replace(",","."));
const drugMode = (d, m=S.modo) => m==="crianca" ? (!d.adultOnly && d.ind.some(i=>i.pd)) : (!d.pedOnly && d.ind.some(i=>i.ad||i.ak||i.inf));
const CAT_COLOR = {psico:"#c084fc",emerg:"#f05265",atbev:"#34d399",analg:"#f05265",aine:"#fb923c",atb:"#34d399",emet:"#a3e635",espasmo:"#c084fc",acido:"#f87171",flat:"#67e8f9",diarreia:"#60a5fa",histam:"#f472b6",cortic:"#818cf8",resp:"#22d3ee",fungo:"#d6a26b",parasit:"#a8a29e",derm:"#facc15",oftalmo:"#4f9dff",oto:"#e879f9",musc:"#4ade80",viral:"#a78bfa",uro:"#fbbf24",vert:"#2dd4bf",ferro:"#ef4444",intest:"#c4a484",cardio:"#f43f5e",tosse:"#38bdf8",probio:"#86efac",nutro:"#f59e0b"};
const CAT_SHORT = {psico:"Psicotrópicos",emerg:"Emergência",atbev:"ATB venosos",analg:"Dor / Febre",aine:"Anti-inflam.",atb:"Antibióticos",emet:"Vômitos",espasmo:"Cólica",acido:"Estômago",flat:"Gases",diarreia:"Diarreia",histam:"Alergia",cortic:"Corticoides",resp:"Vias aéreas",fungo:"Fungos",parasit:"Vermes",derm:"Pele",oftalmo:"Olhos",oto:"Ouvido",musc:"Músculo",viral:"Antivirais",uro:"Urologia",vert:"Vertigem",ferro:"Vitaminas",intest:"Intestino",cardio:"Cardio",tosse:"Tosse",probio:"Probióticos",nutro:"Metabólico"};
const P = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const ICON = {
  analg:P('<path d="M14 14.8V4.5a2 2 0 00-4 0v10.3a4 4 0 104 0z"/><path d="M12 9v6"/>'),
  aine:P('<path d="M12 3c1.2 3.2 5 4.8 5 9.5a5 5 0 01-10 0c0-2.4 1.3-3.6 2.2-5.2.6 1.4 1.4 2.2 2.6 2.7C11.6 8 11.3 5.6 12 3z"/>'),
  atb:P('<circle cx="12" cy="12" r="5"/><path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.9 2.9M15.5 15.5l2.9 2.9M5.6 18.4l2.9-2.9M15.5 8.5l2.9-2.9"/>'),
  emet:P('<path d="M3 9c3-3 6 3 9 0s6 3 9 0M3 15c3-3 6 3 9 0s6 3 9 0"/>'),
  espasmo:P('<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>'),
  acido:P('<path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z"/>'),
  flat:P('<circle cx="8" cy="15" r="4"/><circle cx="16" cy="9" r="3"/><circle cx="17" cy="17" r="2"/>'),
  diarreia:P('<path d="M12 3s6.5 6.6 6.5 11.2A6.5 6.5 0 015.5 14.2C5.5 9.6 12 3 12 3z"/>'),
  histam:P('<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>'),
  cortic:P('<path d="M12 3l2.2 5.6L20 9.3l-4.4 3.9 1.3 5.8L12 16l-4.9 3 1.3-5.8L4 9.3l5.8-.7z"/>'),
  resp:P('<path d="M3 8h11a3 3 0 10-3-3M3 12h16a3 3 0 11-3 3M3 16h8"/>'),
  fungo:P('<path d="M3 12a9 7 0 0118 0z"/><path d="M10 12v6a2 2 0 004 0v-6"/>'),
  parasit:P('<path d="M4 18c0-3 3-3 3-6s-3-3-3-6M20 6c0 3-3 3-3 6s3 3 3 6M10 6c0 3 4 3 4 6s-4 3-4 6"/>'),
  derm:P('<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>'),
  oftalmo:P('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
  oto:P('<path d="M6 9a6 6 0 1112 0c0 4-4 4.5-4 8.5a3 3 0 01-6 0"/><path d="M9.5 9a2.5 2.5 0 015 0"/>'),
  musc:P('<path d="M6 7v10M18 7v10M3 10v4M21 10v4M6 12h12"/>'),
  viral:P('<circle cx="12" cy="12" r="5"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/><circle cx="12" cy="2" r=".6"/><circle cx="12" cy="22" r=".6"/><circle cx="2" cy="12" r=".6"/><circle cx="22" cy="12" r=".6"/>'),
  uro:P('<path d="M8 3s4 4.5 4 7.5a4 4 0 01-8 0C4 7.5 8 3 8 3zM16 10s4 4.5 4 7.5a4 4 0 01-8 0c0-3 4-7.5 4-7.5z"/>'),
  vert:P('<path d="M21 12a9 9 0 11-3-6.7"/><path d="M21 3v6h-6"/>'),
  ferro:P('<path d="M12 3s6.5 6.6 6.5 11.2A6.5 6.5 0 015.5 14.2C5.5 9.6 12 3 12 3z"/><path d="M12 11v6M9 14h6"/>'),
  intest:P('<rect x="5" y="3" width="14" height="18" rx="7"/><circle cx="12" cy="10" r="2"/>'),
  cardio:P('<path d="M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z"/><path d="M5 12h3l2-3 2 5 2-2h5"/>'),
  tosse:P('<path d="M4 12h9M4 8h6M4 16h6"/><path d="M15 8a4 4 0 010 8"/><path d="M18 6a7 7 0 010 12"/>'),
  probio:P('<rect x="6" y="3" width="12" height="18" rx="6"/><circle cx="10" cy="9" r="1"/><circle cx="14" cy="13" r="1"/><circle cx="10" cy="16" r="1"/>'),
  nutro:P('<path d="M12 3v18M5 7h14M5 7l-3 7a3 3 0 006 0zM19 7l-3 7a3 3 0 006 0z"/>'),
  pill:P('<rect x="3" y="8.5" width="18" height="7" rx="3.5" transform="rotate(-45 12 12)"/><path d="M9.5 9.5l5 5"/>'),
  doc:P('<path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>'),
  chart:P('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),
  bed:P('<path d="M3 19V7M3 15h18v4M21 15v-3a3 3 0 00-3-3h-7v6"/><circle cx="7" cy="11.5" r="1.8"/>'),
  user:P('<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>'),
  baby:P('<circle cx="12" cy="12" r="9"/><path d="M9 10h.01M15 10h.01M9.5 15a3.5 3.5 0 005 0"/>'),
  grid:P('<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M12 4v16M4 12h16"/>'),
  list:P('<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>'),
  psico:P('<path d="M9 4a3 3 0 00-3 3 3 3 0 00-2 5 3 3 0 002 5 3 3 0 003 3h1V4zM15 4a3 3 0 013 3 3 3 0 012 5 3 3 0 01-2 5 3 3 0 01-3 3h-1V4z"/>'),
  emerg:P('<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>'),
  atbev:P('<path d="M18 2l4 4M20 4l-9 9M15 6l3 3M7 11l6 6M8 12l-5 5v4h4l5-5"/>'),
  siren:P('<path d="M7 18v-6a5 5 0 0110 0v6M5 21h14M12 3v2M4.5 6.5l1.5 1.5M19.5 6.5L18 8"/>'),
  tools:P('<path d="M14.7 6.3a4 4 0 00-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 005.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/>')
};
const tileIco = (key,color,sm) => `<div class="ico${sm?" sm":""}" style="background:${color}22;color:${color}">${ICON[key]||ICON.pill}</div>`;
const CHEV = `<svg class="chev" viewBox="0 0 8 13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1.5 1.5l5 5-5 5"/></svg>`;
const BACK = t => `<button class="back" data-back><svg viewBox="0 0 12 20" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M10 2L2 10l8 8"/></svg>${esc(t)}</button>`;
const SEARCH_IC = `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="7" cy="7" r="5"/><path d="M11 11l3.5 3.5"/></svg>`;
const COPY_IC = `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="5" y="5" width="9" height="9" rx="2"/><path d="M11 5V3.5A1.5 1.5 0 009.5 2h-6A1.5 1.5 0 002 3.5v6A1.5 1.5 0 003.5 11H5"/></svg>`;

function toast(t){ const el=$("#toast"); el.textContent=t; el.classList.add("show"); clearTimeout(toast._t); toast._t=setTimeout(()=>el.classList.remove("show"),1600); }
function go(v, extra={}){ Object.assign(S,{view:v},extra); render(); window.scrollTo(0,0); }

// ===== CABEÇALHO =====
function modeToggle(){
  return `<div class="mode"><button data-modo="adulto" class="${S.modo==="adulto"?"on":""}">${ICON.user}Adulto</button><button data-modo="crianca" class="${S.modo==="crianca"?"on":""}">${ICON.baby}Pediatria</button></div>`;
}
function pedStrip(){
  if(S.modo!=="crianca") return "";
  return `<div class="ped"><label>Peso</label><input id="kg" inputmode="decimal" placeholder="—" value="${esc(S.pac.kg)}"><span class="u">kg</span>
    <label style="margin-left:6px">Idade</label><input id="idade" inputmode="decimal" placeholder="—" value="${esc(S.pac.idade)}">
    <div class="miniseg"><button data-un="anos" class="${S.pac.un==="anos"?"on":""}">anos</button><button data-un="meses" class="${S.pac.un==="meses"?"on":""}">meses</button></div></div>`;
}
function saud(){ const h=new Date().getHours(); return h<5?"Boa noite,":h<12?"Bom dia,":h<18?"Boa tarde,":"Boa noite,"; }
function iniciais(){ const n=(S.doc.nome||"").replace(/^(dr|dra)\.?\s+/i,"").trim().split(/\s+/).filter(Boolean); return n.length? (n[0][0]+(n.length>1?n[n.length-1][0]:"")).toUpperCase() : "RX"; }
function primeiroNome(){ const n=(S.doc.nome||"").replace(/^(dr|dra)\.?\s+/i,"").trim().split(/\s+/)[0]; return n||"Doutor(a)"; }
function header(){
  return `<div class="head"><div class="hrow"><div class="av" data-v2="conta">${esc(iniciais())}</div>
    <div class="hi"><div class="g">${saud()}</div><div class="n">${esc(primeiroNome())}</div>${uniAtual()?`<div class="g" style="font-size:11.5px;margin-top:1px">${esc(uniAtual().unid)}</div>`:""}</div>${modeToggle()}</div>${pedStrip()}</div>`;
}
function subHeader(backTxt, right="", noPed=false){
  return `<div class="head"><div class="hrow" style="min-height:34px">${BACK(backTxt)}<span style="flex:1"></span>${noPed?pacPill():""}${right||modeToggle()}</div>${noPed?"":pedStrip()}</div>`;
}
function pacPill(){ const k=kg(), i=String(S.pac.idade||"").trim(); if(!(k>0) && !i) return ""; return `<span class="pacpill">${[k>0?fmtN(k)+" kg":"", i?i+" "+(S.pac.un==="meses"?"meses":(+i.replace(",",".")===1?"ano":"anos")):""].filter(Boolean).join(" · ")}</span>`; }
function pacCard(){
  return `<div class="pcard"><div class="ttl"><span class="ic">${P('<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>')}</span>Dados do paciente</div>
  <div class="pgrid"><div><label>Peso</label><div class="in"><input id="kge" inputmode="decimal" placeholder="—" value="${esc(S.pac.kg)}"><span style="color:var(--sec)">kg</span></div></div>
  <div><label>Idade</label><div class="in"><input id="ide" inputmode="decimal" placeholder="—" value="${esc(S.pac.idade)}"><div class="miniseg"><button data-un="anos" class="${S.pac.un==="anos"?"on":""}">anos</button><button data-un="meses" class="${S.pac.un==="meses"?"on":""}">meses</button></div></div></div></div></div>`;
}
function formaDe(ap){
  const v=(ap.via||"").toLowerCase(), l=(ap.l||"").toLowerCase();
  if(/oft|col[ií]rio/.test(v+l)) return "Oftálmico";
  if(/otol/.test(v)) return "Otológico";
  if(/nasal/.test(v+l)) return "Uso nasal";
  if(/inalat|nebul|aeross|spray oral/.test(v+l)) return "Inalatório";
  if(/retal|suposit/.test(v+l)) return "Uso retal";
  if(/vagin/.test(v+l)) return "Uso vaginal";
  if(/endoven|intramusc|subcut|injet|ampola|caneta|frasco-ampola|bolsa/.test(v+l)) return "Solução injetável";
  if(/t[oó]pic|dermat|creme|pomada|gel|loç|xampu|shampoo|pasta/.test(v+l)) return "Uso tópico";
  if(/gotas/.test(l)) return "Solução oral em gotas";
  if(/suspens|xarope|solu[cç][aã]o oral|elixir|mL/.test(l)) return "Líquido oral";
  if(/sach|envelope|p[oó] |p[oó]$|granulad|sach[eê]/.test(l)) return "Pó / sachê";
  if(/comprim|c[aá]psul|dr[aá]gea|mastig|tablet|cp\b/.test(l)) return "Comprimido / cápsula";
  return "Outras apresentações";
}


// ===== EMERGÊNCIAS — componentes interativos =====
const X = () => S.emx;
const idadeA = () => { const v=parseFloat(String(S.pac.idade||"").replace(",",".")); return isNaN(v)?NaN:(S.pac.un==="meses"?v/12:v); };
const r1 = x => Math.round(x*10)/10;
const card = (t, inner, cls="") => `<div class="scCard ${cls}"><h4>${t}</h4>${inner}</div>`;
const tbl = rows => `<table>${rows.filter(Boolean).map(([a,b])=>`<tr><td>${a}</td><td>${b}</td></tr>`).join("")}</table>`;
const Pp = t => `<p>${t}</p>`;
const ban = (cls, t) => `<div class="banner ${cls}">${t}</div>`;
function chk(k, label, auto){
  if(auto!==undefined && auto!==null){ return `<div class="ck2 auto ${auto?"on":""}">${auto?"☑":"☐"} ${label} <span class="au">auto</span></div>`; }
  const on=!!X()[k]; return `<div class="ck2 ${on?"on":""}" data-x="${k}">${on?"☑":"☐"} ${label}</div>`;
}
const isOn = k => !!X()[k];
function seg(k, opts){ return `<div class="cseg">${opts.map(([v,l])=>`<button data-xs="${k}" data-xv="${v}" class="${String(X()[k])===String(v)?"on":""}">${l}</button>`).join("")}</div>`; }
const sv = k => X()[k];
function numF(k, label, ph){ return `<div class="svF"><label>${label}</label><input id="sv_${k}" data-sv="${k}" inputmode="decimal" value="${esc(S.sv[k]??"")}" placeholder="${ph||"—"}"></div>`; }
const grid = (n, inner) => `<div class="svGrid" style="grid-template-columns:repeat(${n},1fr);margin:6px 0 8px">${inner}</div>`;
const mlh = (dosePerMin, conc) => r1(dosePerMin*60/conc);            // dose absoluta (mcg/min ou mg/min) → mL/h
const mlhKg = (d, K, conc) => r1(d*K*60/conc);                      // mcg/kg/min → mL/h
const dosesKg = (arr, K, conc, u="mcg/kg/min") => tbl(arr.map(d=>[`${fmtN(d,3)} ${u}`, `${fmtN(mlhKg(d,K,conc))} mL/h`]));
const dosesAbs = (arr, conc, u="mcg/min") => tbl(arr.map(d=>[`${fmtN(d,3)} ${u}`, `${fmtN(mlh(d,conc))} mL/h`]));
const linkD = id => { const d=drugOf(id); return d?`<button data-emd="${id}" data-emi="0">${esc(d.n)}</button>`:""; };
const links = ids => `<div class="cseg" style="margin-top:8px">${ids.map(linkD).join("")}</div>`;
const tnk = K => K<60?30:K<70?35:K<80?40:K<90?45:50;
const fv = () => ({pas:svn("pas"), pad:svn("pad"), fc:svn("fc"), fr:svn("fr"), sp:svn("spo2"), gcs:svn("gcs"), t:svn("temp"), id:idadeA()});
const C_NPS = 200, C_NTG = 200, C_ESM = 10000, C_ADR_BRADI = 10, C_DOPA = 1000, C_HNF = 100;
const pedBan = ped => ped ? ban("w","Conteúdo validado para <b>adulto</b>. A pediatria será revisada depois — use o modo Adulto.") : "";
const REF = t => `<p class="foot">Referências: ${t}</p>`;

// ---------- SCA / DOR TORÁCICA ----------
function m_sca(K, ped){
  const v=fv(); let a=pedBan(ped);
  const grav = [ (ok(v.fc)&&(v.fc<50||v.fc>110)), (ok(v.pas)&&(v.pas<90||v.pas>180)), (ok(v.fr)&&v.fr>24) ];
  const anyGrav = grav.some(Boolean) || ["g_dor","g_esf","g_cian","g_sens"].some(isOn);
  if(anyGrav) a+=ban("e","Sinal de gravidade: priorizar estabilização (O₂ se SpO₂ < 90%, VNI/IOT, cristaloide em alíquotas de 250 mL, noradrenalina ± dobutamina).");
  const gravC = card("Passo 1 · Sinais de gravidade",
    chk("","FC < 50 ou > 110", ok(v.fc)?grav[0]:null)+chk("","PAS < 90 ou > 180", ok(v.pas)?grav[1]:null)+chk("","FR > 24", ok(v.fr)?grav[2]:null)+
    chk("g_dor","Dor torácica persistente")+chk("g_esf","Esforço respiratório")+chk("g_cian","Cianose, sudorese ou TEC > 3 s")+chk("g_sens","Agitação, sonolência ou letargia")+
    Pp("Abrir protocolo: dor entre umbigo e mandíbula, dor > 10 min (mesmo que já cedeu), dor em braços/mandíbula/epigástrio ou equivalente isquêmico (dispneia, sudorese, PAS < 90). ECG em até 10 min."));
  // classificação
  const tipo = sv("sca_tipo");
  const cls = card("Passo 2 · Classificação pelo ECG", seg("sca_tipo",[["oca","Supra / OCA"],["noca","Sem supra / NOCA"],["ai","Troponina normal"]])+
    Pp(`<b>Supra de ST:</b> ≥ 1 mm em 2 derivações contíguas. V2–V3: ≥ 2 mm (homem ≥ 40 a), ≥ 2,5 mm (homem < 40 a), ≥ 1,5 mm (mulher). V7–V9 e V3R–V4R: ≥ 0,5 mm.`)+
    Pp(`<b>Equivalentes de oclusão (OCA → reperfundir):</b> de Winter (infra ascendente em V1–V6 + T apiculada — DA proximal); Aslanger (supra só em D3 + infra V4–V6 com V1 > V2 — multiarterial); IAM posterior (infra V1–V3 → V7–V9); T hiperaguda; distorção terminal do QRS; BRE com critérios positivos.`)+
    Pp(`<b>NOCA (estratégia de sem supra, alto risco):</b> Wellens (T bifásica/profunda em V2–V3 — DA proximal, não fazer teste de esforço); supra em aVR + infra difuso (tronco/multiarterial); infra horizontal ou descendente.`)+
    tbl([["V1–V2","Septal"],["V3–V4","Anterior (DA)"],["V5–V6, D1, aVL","Lateral (Cx)"],["D2, D3, aVF","Inferior (CD ~70%)"],["V7–V9","Posterior/ínfero-lateral"],["V3R–V4R","Ventrículo direito"]])+
    Pp("Diferenciais de supra: pericardite, BRE, hipercalemia, Brugada, repolarização precoce. Repetir ECG a cada mudança clínica."));
  // BRE
  const st=svn("st_mm"), sS=svn("s_mm"), ratio = ok(st)&&ok(sS)&&sS!==0 ? st/(-Math.abs(sS)) : NaN;
  const sg3 = ok(ratio) && st>=1 && ratio<=-0.25;
  const brePos = isOn("b_conc_sup")||isOn("b_conc_inf")||sg3||isOn("b_barc");
  const bre = card("BRE: Sgarbossa modificado (Smith) e Barcelona",
    chk("b_conc_sup","Supra concordante ≥ 1 mm em qualquer derivação")+chk("b_conc_inf","Infra concordante ≥ 1 mm em V1–V3")+
    grid(2, numF("st_mm","Supra discord. (mm)")+numF("s_mm","Onda S (mm)"))+
    (ok(ratio)?Pp(`Razão ST/S = <b>${fmtN(ratio,2)}</b> ${sg3?kc("e","≤ −0,25 · positivo"):kc("ok","negativo")}`):"")+
    chk("b_barc","Barcelona: desvio ST ≥ 1 mm discordante em derivação com QRS ≤ 6 mm (maior R ou S)")+
    (brePos?ban("e","Critério positivo: tratar como OCA → reperfusão."):Pp("BRE novo isolado com estabilidade não é mais indicação automática de reperfusão — usar os critérios.")));
  // troponina + HEART
  const hA = ok(v.id)? (v.id>=65?2:v.id>=45?1:0) : null;
  if(hA!==null) X().h_a=hA;
  const hs = ["h_h","h_e","h_a","h_r","h_t"].map(k=>parseInt(X()[k]));
  const hT = hs.every(x=>!isNaN(x)) ? hs.reduce((s,x)=>s+x,0) : null;
  const heart = card("Troponina e escore HEART (SBC 2025)",
    Pp("Troponina ultrassensível: algoritmo 0/1 h ou 0/2 h; variação > 20% com ao menos um valor acima do percentil 99 = IAM. Dor há > 3 h com 1 dosagem negativa praticamente exclui. Troponina convencional: 0 e 3–6 h.")+
    `<b style="font-size:13px">História</b>`+seg("h_h",[[0,"0 · pouco suspeita"],[1,"1 · moderada"],[2,"2 · altamente suspeita"]])+
    `<b style="font-size:13px">ECG</b>`+seg("h_e",[[0,"0 · normal"],[1,"1 · repolarização inespecífica"],[2,"2 · infra de ST"]])+
    `<b style="font-size:13px">Idade${hA!==null?" (auto)":""}</b>`+seg("h_a",[[0,"< 45"],[1,"45–64"],[2,"≥ 65"]])+
    `<b style="font-size:13px">Risco</b>`+seg("h_r",[[0,"0 · nenhum FR"],[1,"1 · 1–2 FR"],[2,"2 · ≥ 3 FR ou aterosclerose"]])+
    `<b style="font-size:13px">Troponina</b>`+seg("h_t",[[0,"0 · normal"],[1,"1 · 1–3× LSN"],[2,"2 · > 3× LSN"]])+
    (hT!==null?`<div class="v">HEART ${hT} ${hT<=3?kc("ok","baixo risco"):hT<=6?kc("w","intermediário"):kc("e","alto risco")}</div>`+Pp(hT<=3?"0–3: MACE ~1,7% em 6 sem — alta com seguimento se troponinas negativas.":hT<=6?"4–6: investigação precoce (internar/observar, teste funcional ou angio-TC).":"7–10: estratégia invasiva precoce."):Pp("FR: HAS, dislipidemia, DM, IMC > 30, tabagismo, história familiar precoce.")));
  // Killip
  const kil = card("Killip", seg("killip",[[1,"I · sem IC"],[2,"II · estertores/B3"],[3,"III · EAP"],[4,"IV · choque"]]));
  // dor/isquemia
  const ivd=isOn("ivd"), pde=isOn("pde5"), kl=parseInt(X().killip)||1;
  const ntgCI = (ok(v.pas)&&v.pas<90)||ivd||pde||(ok(v.fc)&&(v.fc<50||v.fc>100));
  const bbCI = kl>=2 || (ok(v.pas)&&v.pas<=100) || (ok(v.fc)&&(v.fc<60||v.fc>110));
  const dor = card("Alívio da dor e da isquemia",
    chk("ivd","Suspeita de IAM de VD (inferior + hipotensão + turgência + pulmão limpo)")+chk("pde5","Sildenafila < 24 h ou tadalafila < 48 h")+
    tbl([[`Isordil 5 mg SL 5/5 min (máx 15 mg) ou NTG EV`, ntgCI?kc("e","contraindicado"):kc("ok","pode")],
      [`Metoprolol 5 mg EV 5/5 min (máx 15 mg)`, bbCI?kc("e","contraindicado"):kc("ok","pode")],
      [`Morfina 2 mg EV 5/5 min só se dor refratária + metoclopramida 10 mg`, ivd||(ok(v.pas)&&v.pas<90)?kc("e","evitar"):kc("w","se refratária")],
      [`O₂ apenas se SpO₂ < 90%`, ok(v.sp)?(v.sp<90?kc("e","indicado"):kc("ok","não precisa")):"—"]])+
    Pp("Não usar AINE. BB contraindicado com Killip ≥ II, PAS ≤ 100, FC < 60 ou > 110, má perfusão. Idade não é contraindicação."));
  // IAM VD
  const vd = ivd ? card("IAM de VD", ban("e","Não usar nitrato, morfina, betabloqueador nem diurético.")+
    tbl([["SF 0,9% em alíquotas","250–500 mL e reavaliar"],["Dobutamina 2,5 mcg/kg/min",`${fmtN(mlhKg(2.5,K,DOBU_CONC))} mL/h`],["Dobutamina 10 mcg/kg/min",`${fmtN(mlhKg(10,K,DOBU_CONC))} mL/h`]])+
    Pp("V3R–V6R com supra ≥ 0,5 mm. FA → cardioversão; BAVT → marcapasso transcutâneo. Reperfusão é o tratamento principal."),"") : "";
  // reperfusão
  const old = ok(v.id)&&v.id>=75, ccr = isOn("ccr30");
  const ciAbs = ["c_avch","c_lesao","c_neo","c_avci","c_dissec","c_sang","c_tce"].some(isOn);
  let rep="";
  if(tipo==="oca"){
    const rp=sv("rep");
    const enoxF = ccr ? `${fmtN(Math.round(K))} mg SC 1x/dia (ClCr < 30)` : old ? `sem bolus · ${fmtN(Math.min(Math.round(0.75*K),75))} mg SC 12/12h (0,75 mg/kg, máx 75 mg nas 2 primeiras)` : `30 mg EV + após 15 min ${fmtN(Math.min(Math.round(K),100))} mg SC 12/12h (máx 100 mg nas 2 primeiras)`;
    const t=tnk(K);
    rep = card("Reperfusão — IAM com supra / OCA (sintomas < 12 h)",
      seg("rep",[["icp","ICP primária em ≤ 120 min"],["fib","Sem ICP em 120 min → fibrinólise"]])+
      (rp==="icp"? tbl([["AAS","300 mg VO mastigar"],["Ticagrelor (1ª opção)","180 mg VO"],["ou Clopidogrel","600 mg VO"],["Prasugrel 60 mg","só após cate (evitar se AVC prévio)"],
         ["HNF 70–100 UI/kg EV (ICP primária)",`${fmtN(Math.round(70*K/100)*100)}–${fmtN(Math.round(100*K/100)*100)} UI`]])+Pp("Combinar o 2º antiagregante e o momento da HNF com a hemodinâmica que recebe o paciente (ESC 2023: HNF 70–100 UI/kg na ICP primária; o protocolo da SOCESP limita a 5.000 UI).")
      : rp==="fib"? (ciAbs?ban("e","Contraindicação absoluta marcada: NÃO fazer fibrinolítico — transferir para ICP."):"")+
        chk("ccr30","ClCr < 30 mL/min")+
        tbl([["AAS","300 mg VO mastigar"],["Clopidogrel",old?"75 mg VO (> 75 anos)":"300 mg VO"],["Enoxaparina",enoxF],
          ["Tenecteplase (peso)",`<b>${t} mg</b> EV bolus 5–10 s${old?` · <b>meia dose ${fmtN(t/2)} mg</b> se ≥ 75 a (ESC 2023 IIa)`:""}`],
          ["ou Alteplase",`15 mg bolus + ${fmtN(Math.min(r1(0.75*K),50))} mg em 30 min + ${fmtN(Math.min(r1(0.5*K),35))} mg em 60 min`]])+
        Pp("Meta: fibrinolítico em até 10 min do diagnóstico. Sucesso: alívio da dor + queda > 50% do supra em 60–90 min + estabilidade. Transferir para cate em 2–24 h (resgate imediato se falha).")+
        `<b style="font-size:13px">Contraindicações absolutas</b>`+chk("c_avch","AVC hemorrágico prévio")+chk("c_lesao","Lesão vascular cerebral estrutural (MAV)")+chk("c_neo","Neoplasia intracraniana")+chk("c_avci","AVC isquêmico < 3 meses")+chk("c_dissec","Suspeita de dissecção de aorta")+chk("c_sang","Sangramento ativo ou diátese")+chk("c_tce","TCE/trauma facial < 3 meses")+
        Pp("Relativas: PAS > 180 ou PAD > 110, AVC > 3 meses, RCP > 10 min, cirurgia < 3 sem, sangramento interno 2–4 sem, gestação, úlcera ativa, anticoagulante oral.")
      : Pp("Escolha a estratégia de reperfusão.")));
  } else if(tipo==="noca"){
    const tr=sv("nste_tr"), mar = ["n_inst","n_choque","n_dor","n_arr","n_ic","n_mec"].some(isOn), ar = isOn("n_trop")||isOn("n_st")||isOn("n_grace");
    rep = card("IAM sem supra / NOCA",
      `<b style="font-size:13px">Muito alto risco → cate imediato (< 2 h)</b>`+chk("n_inst","Instabilidade hemodinâmica")+chk("n_choque","Choque cardiogênico")+chk("n_dor","Dor refratária ao tratamento")+chk("n_arr","Arritmia grave ou PCR")+chk("n_ic","IC aguda")+chk("n_mec","Complicação mecânica")+
      `<b style="font-size:13px">Alto risco → cate precoce (< 24 h)</b>`+chk("n_trop","IAM confirmado por troponina")+chk("n_st","Alteração dinâmica do ST/T")+chk("n_grace","GRACE > 140")+
      (mar?ban("e","Muito alto risco: transferência para cate imediato. HNF preferida."):ar?ban("w","Alto risco: estratégia invasiva em < 24 h."):"")+
      seg("nste_tr",[["lt","Transferência < 24 h"],["gt","Transferência > 24 h"]])+
      tbl([["AAS","300 mg VO mastigar"],
        tr==="gt"?["Clopidogrel","300 mg VO"]:tr==="lt"?["P2Y12","não pré-tratar (ESC 2023)"]:null,
        [old?"Enoxaparina 0,75 mg/kg (≥ 75 anos)":"Enoxaparina 1 mg/kg",`${fmtN(Math.min(Math.round((old&&!ccr?0.75:1)*K),150))} mg SC ${ccr?"1x/dia":"12/12h"}${tr==="lt"?" (se cate > 2 h)":""}`],
        mar?["ou HNF 70 UI/kg (máx 5.000) + 12 UI/kg/h",`${fmtN(Math.min(Math.round(70*K/100)*100,5000))} UI + ${fmtN(r1(Math.min(12*K,1000)/C_HNF))} mL/h`]:null])+chk("ccr30","ClCr < 30 mL/min"));
  }
  const pos = card("Prescrição após estabilização / aguardando transferência",
    tbl([["AAS","100 mg VO 1x/dia"],["Clopidogrel","75 mg VO 1x/dia"],["Enoxaparina",`${ccr?fmtN(Math.round(K)):old?fmtN(Math.round(0.75*K)):fmtN(Math.round(K))} mg SC ${ccr?"1x/dia (ClCr < 30)":old?"12/12h (0,75 mg/kg, ≥ 75 anos)":"12/12h (1 mg/kg)"}`],["Metoprolol (sem IC/choque)","25–50 mg VO 12/12h"],["Captopril / Enalapril","6,25 mg 8/8h / 2,5 mg 12/12h — titular conforme PA"],["Estatina alta intensidade","Atorvastatina 80 mg ou rosuvastatina 20–40 mg"]])+
    Pp("Sinvastatina 40 mg só se não houver estatina de alta intensidade.")+links(["clopidogrel","enoxaparina","atenolol","captopril"]));
  return a+gravC+cls+bre+heart+kil+dor+vd+rep+pos+REF("SBC Dor Torácica 2025; SBC OCA 2024; ESC SCA 2023; AHA/ACC SCA 2025; Diretriz Brasileira IAMSSST 2021; Smith 2012 (Sgarbossa modificado); Di Marco 2020 (Barcelona).");
}

// ---------- TAQUIARRITMIAS ----------
function m_taqui(K, ped){
  const v=fv(); let a=pedBan(ped);
  const inst = (ok(v.pas)&&v.pas<90) || ["t_dor","t_disp","t_sens"].some(isOn);
  if(ok(v.fc)&&v.fc>150&&inst) a+=ban("e","Taquiarritmia instável (FC > 150 + sinais de gravidade): cardioversão sincronizada imediata.");
  const q = sv("qrs");
  let est="";
  if(q==="er") est = tbl([["1. Valsalva modificada","sopro 15 s + elevar MMII"],["2. Adenosina","6 mg → 12 mg → 12 mg EV rápido + flush 20 mL"],["3. Metoprolol","5 mg EV lento 5/5 min (máx 15 mg)"],["4. Cardioversão","50–100 J sincronizado"]])+Pp("Flutter: cardioversão 50–100 J ou controle de FC como FA.");
  else if(q==="ei") est = ban("w","QRS estreito irregular = provável FA/flutter com condução variável → protocolo de FA.")+`<div class="cseg"><button data-emsec="fa">Abrir Fibrilação atrial</button></div>`;
  else if(q==="lm") est = tbl([["Adenosina (se regular, monomórfica)","6 mg → 12 mg"],["Amiodarona ataque","150 mg + SG5% 100 mL em 10 min (repetir se necessário)"],["Amiodarona manutenção","900 mg + SG5% 500 mL: 1 mg/min por 6 h (≈ 35 mL/h) → 0,5 mg/min por 18 h (≈ 17 mL/h)"],["Cardioversão","100 J sincronizado"]])+Pp("Na dúvida, QRS largo = TV.");
  else if(q==="lp") est = ban("e","TV polimórfica = desfibrilar (carga máxima, não sincronizado).")+tbl([["Torsades (QT longo)","Sulfato de Mg 2 g (MgSO4 10% 20 mL) + SF 100 mL em 20 min"]])+Pp("Corrigir K e Mg; suspender drogas que prolongam QT.");
  return a+card("Instabilidade",chk("","PAS < 90",ok(v.pas)?v.pas<90:null)+chk("t_dor","Dor torácica isquêmica")+chk("t_disp","Dispneia / congestão")+chk("t_sens","Rebaixamento ou síncope")+
      Pp(ok(v.fc)?`FC ${fmtN(v.fc)} ${v.fc>150?kc("e","> 150"):kc("ok","≤ 150 — instabilidade raramente é pela taquicardia")}`:"Taquiarritmia: FC > 150 costuma ser a causa da instabilidade."))+
    card("Cardioversão sincronizada (instável)", tbl([["TSV / flutter","50–100 J"],["TV monomórfica","100 J"],["FA","200 J bifásico (360 J monofásico)"],["TV polimórfica / FV","desfibrilar 200 J (não sincronizar)"],
      ["Sedação: midazolam",`5 mg EV (≈ ${fmtN(r1(0.05*K))}–${fmtN(r1(0.1*K))} mg)`],["ou etomidato",`${fmtN(r1(0.15*K))} mg EV (0,15 mg/kg)`],["Analgesia: fentanil","50–100 mcg EV"],["ou morfina","2 mg EV"]]))+
    card("Paciente estável — onde está o problema?", seg("qrs",[["er","QRS estreito regular"],["ei","QRS estreito irregular"],["lm","QRS largo monomórfico"],["lp","QRS largo polimórfico"]])+est)+
    REF("AHA ACLS 2020/2025; aula Taquiarritmias (Médico na Prática).");
}

// ---------- FIBRILAÇÃO ATRIAL ----------
function m_fa(K, ped){
  const v=fv(); let a=pedBan(ped);
  const ida=v.id, aA2 = ok(ida)?ida>=75:null, aA = ok(ida)?(ida>=65&&ida<75):null;
  const sc = (isOn("f_c")?1:0)+(isOn("f_h")?1:0)+(aA2?2:0)+(isOn("f_d")?1:0)+(isOn("f_s")?2:0)+(isOn("f_v")?1:0)+(aA?1:0);
  const inst = (ok(v.pas)&&v.pas<90)||["t_dor","t_disp","t_sens"].some(isOn);
  if(inst) a+=ban("e","FA instável: cardioversão elétrica 200 J bifásico + enoxaparina. Avaliar outras causas (sepse, IC, SCA).");
  const tp = sv("fa_t");
  const ritmoOK = tp==="lt12" && sc===0;
  const lt70 = K<70;
  // DOAC ajustes
  const apiRed = [ok(ida)&&ida>=80, K<=60, isOn("f_cr15")].filter(Boolean).length>=2;
  const doac = tbl([["Apixabana",apiRed?"<b>2,5 mg</b> 12/12h (≥ 2: ≥ 80 a, ≤ 60 kg, Cr ≥ 1,5)":"5 mg 12/12h"],["Rivaroxabana",isOn("f_ccr50")?"<b>15 mg</b>/dia (ClCr 15–49)":"20 mg/dia com refeição"],
    ["Dabigatrana",ok(ida)&&ida>=80?"<b>110 mg</b> 12/12h (≥ 80 a)":"150 mg 12/12h"],["Edoxabana",(isOn("f_ccr50")||K<=60)?"<b>30 mg</b>/dia (ClCr 15–50 ou ≤ 60 kg)":"60 mg/dia"],["Varfarina","5 mg/dia, RNI 2–3 (valva mecânica / estenose mitral)"]]);
  return a+card("Instabilidade",chk("","PAS < 90",ok(v.pas)?v.pas<90:null)+chk("t_dor","Dor torácica")+chk("t_disp","Dispneia / congestão")+chk("t_sens","Rebaixamento"))+
    card("CHA₂DS₂-VA (sem critério de sexo)", chk("f_c","IC / disfunção de VE (1)")+chk("f_h","Hipertensão (1)")+chk("","Idade ≥ 75 (2)",aA2)+chk("f_d","Diabetes (1)")+chk("f_s","AVC/AIT/embolia prévios (2)")+chk("f_v","Doença vascular (1)")+chk("","Idade 65–74 (1)",aA)+
      `<div class="v">${sc} ${sc===0?kc("ok","baixo risco"):sc===1?kc("w","considerar anticoagulação"):kc("e","anticoagular")}</div>`)+
    card("Tempo de início", seg("fa_t",[["lt12","< 12 h"],["12_24","12–24 h"],["gt24","> 24 h ou indeterminado"]])+
      (tp? (ritmoOK? ban("ok","< 12 h e CHA₂DS₂-VA = 0: pode controlar ritmo sem ETE.") : ban("w","Controle de FREQUÊNCIA (ou ETE sem trombo antes de cardioverter).")) : ""))+
    (ritmoOK? card("Controle de ritmo", tbl([["Propafenona (sem cardiopatia estrutural)",`${lt70?450:600} mg VO dose única`],["ou Amiodarona ataque","300 mg + SG5% 250 mL em 30 min"],["Amiodarona manutenção","900 mg + SG5% 500 mL em 24 h"],["ou Cardioversão elétrica","200 J"]])+Pp("Anticoagular por ≥ 4 semanas após cardioversão em TODOS; depois conforme CHA₂DS₂-VA.")) : "")+
    card("Controle de frequência (sintomático, FC > 110)", tbl([["Metoprolol","2,5–5 mg EV lento 5/5 min (máx 15 mg)"],["Deslanosídeo (Cedilanide)","0,8 mg EV/IM lento + 0,4–0,8 mg em 4–12 h (máx 1,6 mg/24 h)"],
      ["Diltiazem (só FE preservada)",`${fmtN(r1(0.25*K))} mg EV (0,25 mg/kg) → 5–15 mg/h`],["Verapamil (só FE preservada)","2,5–10 mg EV"],["Sulfato de Mg (adjuvante)","4,5 g + SF 100 mL em 30 min (aula; evidência limitada)"]])+
      Pp(ok(v.fc)?`FC atual ${fmtN(v.fc)} · meta < 110 em repouso.`:"Meta: FC < 110 em repouso.")+
      `<b style="font-size:13px">Alta</b>`+tbl([["Metoprolol","25–100 mg VO 12/12h"],["Carvedilol","3,125–25 mg 12/12h"],["Atenolol","25–100 mg/dia"],["Diltiazem","60 mg 8/8h"],["Digoxina","0,125–0,25 mg/dia"]]))+
    card("Anticoagulação (DOAC preferido)", chk("f_cr15","Creatinina ≥ 1,5")+chk("f_ccr50","ClCr < 50 mL/min")+doac+Pp("Não usar AAS no lugar de anticoagulante. Gestante: enoxaparina (varfarina evitar no 1º tri e > 36 sem)."))+
    card("Internar se", Pp("Instabilidade, SCA associada, muito sintomática, bradicardia grave após cardioversão, IC descompensada, necessidade de ponte com heparina (valva mecânica, estenose mitral)."))+
    REF("SBC Fibrilação Atrial 2025; ESC FA 2024 (CHA₂DS₂-VA).");
}

// ---------- BRADIARRITMIAS ----------
function m_bradi(K, ped){
  const v=fv(); let a=pedBan(ped);
  const inst = (ok(v.pas)&&v.pas<90)||["t_dor","t_disp","t_sens"].some(isOn);
  if(inst) a+=ban("e","Bradicardia instável: atropina → adrenalina/dopamina → marcapasso transcutâneo.");
  return a+card("Instabilidade",chk("","FC < 50",ok(v.fc)?v.fc<50:null)+chk("","PAS < 90",ok(v.pas)?v.pas<90:null)+chk("t_dor","Dor torácica")+chk("t_disp","Dispneia / congestão")+chk("t_sens","Rebaixamento ou síncope")+Pp("Geralmente instável com FC < 40."))+
    card("Bloqueios", tbl([["BAV 1º grau (PR > 200 ms)","benigno"],["BAV 2º Mobitz I","benigno (nodal)"],["BAV 2º Mobitz II",kc("e","maligno → MP")],["BAV 2:1 / avançado",kc("e","maligno → MP")],["BAVT",kc("e","maligno → MP")]])+Pp("Estável + causa reversível → tratar a causa. Bloqueio maligno → marcapasso definitivo."))+
    card("Drogas (instável)", tbl([["Atropina","1 mg EV a cada 3–5 min (máx 3 mg)"],["Adrenalina 1 mg + SG5% 100 mL (10 mcg/mL)",""],...[2,5,10].map(d=>[`· ${d} mcg/min`,`${fmtN(mlh(d,C_ADR_BRADI))} mL/h`]),
      ["Dopamina 5 amp (250 mg) + SG5% 200 mL (1.000 mcg/mL)",""],...[5,10,20].map(d=>[`· ${d} mcg/kg/min`,`${fmtN(mlhKg(d,K,C_DOPA))} mL/h`])])+
      Pp("Atropina não funciona em transplantado cardíaco e costuma falhar no BAV infranodal (Mobitz II, BAVT de QRS largo)."))+
    card("Marcapasso transcutâneo", Pp("Pás anteroposteriores → modo marcapasso (fixo) → FC 60–70 → corrente inicial 50–100 mA → subir até captura elétrica e confirmar pulso. Sedoanalgesia: midazolam + fentanil/morfina."))+
    card("Causas reversíveis", tbl([["Hipercalemia","Gluconato de Ca 10% 10–20 mL EV em 5 min"],["Intox. betabloqueador","Glucagon 3 mg EV bolus"],["Acidose",`Bicarbonato 8,4% ${fmtN(Math.round(K))} mL (1 mL/kg) em 10 min`],["Hipoglicemia","Glicose 50% 30–50 mL EV"],["Hipocalemia","KCl 19,1% 10 mL (25 mEq) + SF 500 mL em ≥ 2,5 h (máx 10 mEq/h periférico)"],["Hipóxia","O₂ / VNI / IOT"],["Outras","hipotermia, digoxina, BCC, amiodarona, IAM inferior"]]))+
    REF("AHA ACLS 2020/2025; aula Bradiarritmias (Médico na Prática).");
}

// ---------- EAP / IC DESCOMPENSADA ----------
function m_eap(K, ped){
  const v=fv(); let a=pedBan(ped);
  const perf = ok(v.pas) ? (v.pas>=180?"hip":v.pas>=90?"cong":"baixo") : sv("eap_p");
  const vni = (ok(v.sp)&&v.sp<90)||(ok(v.fr)&&v.fr>25);
  if(vni) a+=ban("w",`Indicação de VNI (${ok(v.sp)&&v.sp<90?"SpO₂ < 90%":""}${ok(v.fr)&&v.fr>25?" FR > 25":""}).`);
  const fvo=svn("furo_vo"), furo = ok(fvo)&&fvo>0 ? Math.min(2*fvo,600) : 40;
  const tfg=sv("tfg");
  const perfil = card("Perfil (pela PAS do topo)", (ok(v.pas)?"":seg("eap_p",[["hip","PAS ≥ 180"],["cong","PAS 90–179"],["baixo","PAS < 90"]]))+
    tbl([["Hipertensivo (↑ RVS) — PAS ≥ 180",perf==="hip"?kc("e","atual"):"",],["→ vasodilatador ± diurético",""],["Congestão (↑ volemia) — PAS ≥ 90",perf==="cong"?kc("w","atual"):""],["→ diurético + vasodilatador",""],["Baixo débito — PAS < 90",perf==="baixo"?kc("e","atual"):""],["→ inotrópico + diurético; nora se PAS < 80",""]]));
  const vent = card("Suporte ventilatório", tbl([["Meta","SpO₂ > 90%, PaO₂ > 60"],["CPAP","5–10 cmH₂O"],["BiPAP","IPAP 10–12 / EPAP 5–8"]])+
    Pp("Contraindicações da VNI: PCR/peri-PCR, não protege via aérea, rebaixamento progressivo, fadiga, hipoxemia refratária, hipercapnia com acidemia progressiva, instabilidade importante. IOT: alto risco de colapso — preparar vasopressor antes da indução; não atrasar se VNI falhar."));
  const vaso = card("Vasodilatadores (PAS > 110)",
    `<b style="font-size:13px">Nitroglicerina 50 mg + SG5% 240 mL (200 mcg/mL)</b>`+dosesAbs([10,20,50,100,200,400],C_NTG)+Pp("Início 5 mL/h; subir 3 mL/h a cada 5–10 min.")+
    `<b style="font-size:13px">SCAPE (EAP hipertensivo grave)</b>`+tbl([["Bolus NTG 400–1.000 mcg EV em 2 min","2–5 mL da solução 200 mcg/mL"],["Seguir infusão ≥ 100 mcg/min",`${fmtN(mlh(100,C_NTG))} mL/h`]])+
    `<b style="font-size:13px">Nitroprussiato 50 mg + SG5% 248 mL (200 mcg/mL)</b>`+dosesKg([0.3,0.5,1,2,3],K,C_NPS)+Pp("Início 3 mL/h; subir 2–3 mL/h a cada 3 min. Proteger da luz.")+
    tbl([["Isordil","5 mg SL 5/5 min (máx 15 mg)"],["Captopril","25 mg VO + 25 mg em 1 h (VO = SL em eficácia)"]])+Pp("Vasodilatação intensiva não reduziu mortalidade (GALACTIC) — usar para sintomas."));
  const diu = card("Furosemida — algoritmo ESC 2026",
    grid(2, numF("furo_vo","Furosemida VO/dia (mg)","0 = virgem"))+
    tbl([["Dose EV inicial",`<b>${fmtN(furo)} mg</b> ${ok(fvo)&&fvo>0?"(2× dose oral)":"(virgem de diurético)"}`],["Resposta adequada","Na urinário ≥ 70 mEq/L em 2 h ou diurese ≥ 100 mL/h em 6 h"],["Se adequada","repetir a cada 12 h até descongestionar"],["Se inadequada",`dobrar: ${fmtN(Math.min(furo*2,600))} mg (máx 600 mg/dia)`]])+
    `<b style="font-size:13px">Bloqueio sequencial (usuário crônico)</b>`+seg("tfg",[["gt50","TFG > 50"],["20_50","TFG 20–50"],["lt20","TFG < 20"]])+
    tbl([["Hidroclorotiazida",tfg==="gt50"?"25 mg/dia":tfg==="20_50"?"50 mg/dia":tfg==="lt20"?"100 mg/dia":"conforme TFG"],["ou Acetazolamida","500 mg EV 1x/dia (preferir na DRC avançada)"]])+
    Pp("Meta 24 h: diurese > 3 L; restrição hídrica ~2 L. Creatinina e eletrólitos a cada 24 h. Iniciar iSGLT2 após estabilizar."));
  const ino = card("Baixo débito (PAS < 90 + hipoperfusão)", `<b style="font-size:13px">Dobutamina 1 amp + 230 mL (1.000 mcg/mL)</b>`+dosesKg([2.5,5,10],K,DOBU_CONC)+
    `<b style="font-size:13px">Noradrenalina se PAS < 80 (≈ 64 mcg/mL)</b>`+dosesKg([0.05,0.1,0.2],K,NE_CONC)+Pp("Menor dose pelo menor tempo. Após PAS > 80 e melhora da perfusão: furosemida ± vasodilatador."));
  return a+perfil+vent+vaso+diu+ino+ban("w","Morfina: NÃO usar de rotina (associada a mais intubação e mortalidade).")+
    card("Exames",Pp("NT-proBNP ≥ 300 ou BNP > 100 · ECG · troponina · RX · função renal, Na, K · lactato · POCUS: linhas B difusas, VCI congesta, função de VE. Buscar gatilho: crise hipertensiva, má adesão, SCA, arritmia, AINE/corticoide, infecção."))+
    REF("ESC IC 2026; Diretriz Brasileira de IC 2026; GALACTIC (JAMA 2019); revisão NTG alta dose 2025; morfina no EAP (metanálise 2022); NICE 2024.");
}

// ---------- CRISE HIPERTENSIVA ----------
function m_has(K, ped){
  const v=fv(); let a=pedBan(ped);
  const alta = (ok(v.pas)&&v.pas>=180)||(ok(v.pad)&&v.pad>=110);
  const loa = ["l_avc","l_sca","l_diss","l_eap","l_lra","l_enc","l_ecl"].some(isOn);
  if(alta&&loa) a+=ban("e","EMERGÊNCIA HIPERTENSIVA: droga EV em sala de emergência, conforme o órgão acometido.");
  else if(alta) a+=ban("w","PA elevada sem lesão de órgão-alvo marcada: NÃO é emergência — redução gradual VO.");
  const meta = ok(v.pas) ? `${fmtN(Math.round(v.pas*0.75))} mmHg (queda máx 25% em 2–4 h)` : "queda máx 25% em 2–4 h";
  const g = isOn("gest");
  return a+card("Lesão de órgão-alvo aguda", chk("l_avc","AVC / déficit focal")+chk("l_sca","SCA")+chk("l_diss","Dissecção de aorta")+chk("l_eap","EAP")+chk("l_lra","LRA")+chk("l_enc","Encefalopatia hipertensiva")+chk("l_ecl","Pré-eclâmpsia / eclâmpsia")+chk("gest","Gestante > 20 semanas"))+
    (g||isOn("l_ecl") ? m_gest(K) : "")+
    card("Pseudocrise", Pp("PA alta, oligo/assintomático, com dor, ansiedade ou uso irregular: tratar a causa (analgésico; diazepam 5 mg VO se ansiedade) e ajustar a medicação oral."))+
    card("PA elevada SEM lesão de órgão-alvo", tbl([["1. Repouso 30 min","reaferir"],["2. Tratar","dor, ansiedade, retenção urinária"],["3. Remédio de uso","dar a dose esquecida ou ajustar"],["4. Alta","sem meta de queda na unidade; UBS em até 7 dias"]])+Pp("Não usar furosemida nem betabloqueador. Exames só se suspeita de LOA. PA alta assintomática na emergência é comum e não exige redução aguda — encaminhar."))+
    card("Emergência hipertensiva — drogas EV",
      `<b style="font-size:13px">Nitroprussiato 50 mg + SG5% 248 mL (200 mcg/mL) · 0,3–10 mcg/kg/min</b>`+dosesKg([0.3,0.5,1,2,5],K,C_NPS)+Pp("Início 3 mL/h, subir 2–3 mL/h a cada 3 min; proteger da luz; evitar na SCA (roubo coronariano).")+
      `<b style="font-size:13px">Nitroglicerina 50 mg + SG5% 240 mL (200 mcg/mL) · 5–400 mcg/min</b>`+dosesAbs([10,20,50,100,200],C_NTG)+
      tbl([["Metoprolol","5 mg EV lento 5/5 min (máx 20 mg)"],["Hidralazina 20 mg + AD 19 mL (1 mg/mL)","5 mL EV 20/20 min (máx 30 mg) — associar BB se coronariopata"]])+
      Pp("Por órgão: EAP → NTG/NPS + furosemida · SCA → NTG + BB · Dissecção → BB antes do vasodilatador (PAS < 120, FC < 60) · AVC → ver Neurológicas · Gestante → card acima.")+
      (isOn("l_diss")?`<div class="cseg"><button data-emsec="dissec">Abrir Dissecção de aorta</button></div>`:"")+(isOn("l_eap")?`<div class="cseg"><button data-emsec="eap">Abrir EAP</button></div>`:""))+
    REF("Diretriz Brasileira de HA 2025; ESC HA 2024; AHA HA 2025; Captopril VO × SL (2012); PA elevada na emergência (2020).");
}
function m_gest(K){
  return card("Gestante — pré-eclâmpsia / eclâmpsia",
    Pp("Pré-eclâmpsia: > 20 sem + PA ≥ 140×90 + proteinúria ou lesão de órgão-alvo. Crise: PA ≥ 160×110. Iminência: cefaleia, escotomas, epigastralgia.")+
    `<b style="font-size:13px">Anti-hipertensivo (PA ≥ 160×110)</b>`+tbl([["Hidralazina 20 mg + AD 19 mL (1 mg/mL)","5 mL (5 mg) EV 20/20 min · máx 30 mg"],["Nifedipina","10 mg VO 20/20 min · máx 30 mg (engolir; não usar sublingual nem retard)"],["Nitroprussiato","50 mg + SG5% 248 mL, início 5 mL/h · máx 6 h (cianeto fetal)"]])+
    `<b style="font-size:13px">Sulfato de magnésio — ataque 4 g EV em 20 min</b>`+tbl([["MgSO4 50%","8 mL + SF 100 mL"],["MgSO4 20%","20 mL + SF 80 mL"],["MgSO4 10%","40 mL + SF 60 mL"],["Zuspan (manutenção)","1 g/h EV em bomba por 24 h (creatinina ≥ 1: metade)"],["Nova convulsão","mais 2 g EV e manutenção de 2 g/h"],["Pritchard (manutenção)","10 g IM no ataque (5 g cada nádega) + 5 g IM 4/4h — só ampola 50%"]])+
    Pp("Antes de cada dose: reflexo patelar presente, FR ≥ 16, diurese ≥ 25 mL/h. Intoxicação → gluconato de cálcio 10% 10 mL EV lento.")+
    tbl([["Corticoide (23–34 sem)","Betametasona 12 mg IM 24/24h × 2 (ou dexa 6 mg IM 12/12h × 4)"],["HELLP","hemólise + plaq < 100 mil + TGO > 70"],["Exames","HMG, Cr, ureia, Na, K, TAP, TTP, BT, TGO, TGP, DHL"]]));
}

// ---------- TEP ----------
function m_tep(K, ped){
  const v=fv(); let a=pedBan(ped);
  const fc100 = ok(v.fc)?v.fc>100:null;
  const w = (isOn("t_tvp")?3:0)+(isOn("t_prov")?3:0)+(fc100?1.5:0)+(isOn("t_cir")?1.5:0)+(isOn("t_prev")?1.5:0)+(isOn("t_hemop")?1:0)+(isOn("t_cancer")?1:0);
  const wc = w>6?"alta":w>=2?"moderada":"baixa";
  const percA = [ok(v.id)?v.id<50:null, ok(v.fc)?v.fc<100:null, ok(v.sp)?v.sp>=95:null];
  const perc = percA.every(x=>x===true) && !["t_hemop","t_estr","t_prev","t_tvp","t_cir"].some(isOn);
  const years = ["t_tvp","t_hemop","t_prov"].filter(isOn).length;
  const dd=svn("ddimero"), ddCut = ok(v.id)&&v.id>50 ? v.id*10 : 500;
  let ddTxt="";
  if(ok(dd)){ const yc = years===0?1000:500; ddTxt = `YEARS: corte ${yc} → ${dd<yc?kc("ok","exclui TEP"):kc("e","angio-TC")} · ajustado à idade: corte ${fmtN(ddCut)} → ${dd<ddCut?kc("ok","negativo"):kc("e","positivo")}`; }
  const sp = (ok(v.id)&&v.id>80?1:0)+(isOn("t_cancer")?1:0)+(isOn("t_cardpulm")?1:0)+(ok(v.fc)&&v.fc>=110?1:0)+(ok(v.pas)&&v.pas<100?1:0)+(ok(v.sp)&&v.sp<90?1:0);
  // categoria AHA/ACC 2026
  const I=emIdx(), lac=svn("lac");
  const hipo = (ok(v.pas)&&v.pas<90)||isOn("e_hipo");
  const perfRuim = (ok(lac)&&lac>2)||isOn("e_lra")||isOn("e_ment")||(I.pam!=null&&I.pam<60);
  const marc = isOn("e_trop")||isOn("e_bnp"), vd = isOn("e_vd");
  let cat="";
  if(isOn("e_ref")) cat="E";
  else if(hipo) cat = perfRuim?"D2":"D1";
  else if(isOn("e_assint")) cat="A";
  else if(sp>=1) cat = "C"+(marc&&vd?3:(marc||vd)?2:1);
  else cat = isOn("e_sub")?"B1":"B2";
  const R = (ok(v.sp)&&v.sp<90)||(ok(v.fr)&&v.fr>=22)||isOn("e_o2") ? "R":"";
  const conduta = {A:"Anticoagular (DOAC); ambulatorial.",B1:"DOAC; considerar alta (Hestia/sPESI baixos).",B2:"DOAC; considerar alta.",C1:"Internar; se parenteral, enoxaparina antes da heparina comum.",C2:"Internar com monitorização; enoxaparina de preferência.",C3:"Internar em unidade monitorizada; enoxaparina de preferência; vigiar deterioração (considerar reperfusão se piorar).",D1:"Enoxaparina (HNF se for reperfundir logo ou ClCr < 30) + suporte; discutir reperfusão (fibrinólise/cateter).",D2:"Suporte + anticoagulação (HNF se for reperfundir logo); discutir reperfusão com a equipe: benefício incerto antes da hipotensão mantida.",E:"Fibrinólise sistêmica se sem contraindicação, ou cateter; HNF; suporte avançado."}[cat];
  const hnfB=Math.min(Math.round(80*K/100)*100,10000), hnfI=Math.min(18*K,2000);
  return a+card("Probabilidade pré-teste — Wells", chk("t_tvp","Sinais clínicos de TVP (3)")+chk("t_prov","TEP é o diagnóstico mais provável (3)")+chk("","FC > 100 (1,5)",fc100)+chk("t_cir","Imobilização / cirurgia < 4 sem (1,5)")+chk("t_prev","TVP/TEP prévios (1,5)")+chk("t_hemop","Hemoptise (1)")+chk("t_cancer","Câncer ativo (1)")+
      `<div class="v">Wells ${fmtN(w,1)} ${wc==="alta"?kc("e","alta (> 6)"):wc==="moderada"?kc("w","moderada (2–6)"):kc("ok","baixa (0–1)")}</div>`)+
    (wc==="baixa"? card("PERC (baixa probabilidade)", chk("","Idade < 50",percA[0])+chk("","FC < 100",percA[1])+chk("","SpO₂ ≥ 95%",percA[2])+chk("t_estr","Uso de estrogênio")+Pp("Hemoptise, TVP/TEP prévio, edema unilateral e cirurgia/trauma < 4 sem usam os itens acima.")+
      `<div class="v">${perc?kc("ok","PERC negativo — exclui TEP"):kc("w","PERC positivo → D-dímero")}</div>`) : "")+
    (wc!=="alta"? card("D-dímero / YEARS", Pp(`YEARS: ${years} critério(s) (sinais de TVP, hemoptise, TEP mais provável).`)+grid(2,numF("ddimero","D-dímero ng/mL"))+(ddTxt?Pp(ddTxt):Pp(`0 critério: exclui se < 1.000 · ≥ 1 critério: exclui se < 500. Corte ajustado à idade: ${fmtN(ddCut)}.`))) : card("Alta probabilidade",ban("e","Angio-TC direto; anticoagular enquanto aguarda se não houver contraindicação.")))+
    card("sPESI", chk("","Idade > 80",ok(v.id)?v.id>80:null)+chk("t_cancer","Câncer")+chk("t_cardpulm","IC ou doença pulmonar crônica")+chk("","FC ≥ 110",ok(v.fc)?v.fc>=110:null)+chk("","PAS < 100",ok(v.pas)?v.pas<100:null)+chk("","SpO₂ < 90%",ok(v.sp)?v.sp<90:null)+
      `<div class="v">sPESI ${sp} ${sp===0?kc("ok","baixo risco"):kc("w","risco elevado")}</div>`)+
    card("Categoria clínica AHA/ACC 2026", chk("e_assint","Achado incidental, assintomático")+chk("e_sub","Apenas subsegmentar")+chk("e_trop","Troponina elevada")+chk("e_bnp","BNP elevado")+chk("e_vd","VD dilatado/disfunção (VD/VE > 0,9, McConnell)")+chk("e_hipo","Hipotensão transitória / queda > 40 mmHg")+chk("e_lra","LRA / oligúria")+chk("e_ment","Alteração do estado mental")+chk("e_o2","Necessidade de O₂")+chk("e_ref","Choque refratário ou PCR")+
      `<div class="v">Categoria ${cat}${R} </div>`+Pp(conduta)+Pp("R = modificador respiratório (hipoxemia, taquipneia ou O₂). Lactato do card Sepse e PAM do topo entram na conta."))+
    card("Anticoagulação", tbl([["Rivaroxabana","15 mg 12/12h por 21 dias → 20 mg/dia, com comida"],["Apixabana","10 mg 12/12h por 7 dias → 5 mg 12/12h"],["Enoxaparina",`${fmtN(Math.round(K))} mg SC 12/12h (1 mg/kg); ClCr < 30: 1x/dia ou HNF`],
      ["HNF bolus 80 UI/kg (máx 10.000)",`${fmtN(hnfB)} UI`],["HNF 18 UI/kg/h (máx 2.000)",`${fmtN(Math.round(hnfI))} UI/h = ${fmtN(r1(hnfI/C_HNF))} mL/h (25.000 UI/250 mL)`],["Varfarina","se DOAC impossível; RNI 2–3, ponte ≥ 5 dias"]])+Pp("Duração mínima 3 meses. AHA/ACC 2026: enoxaparina preferida à HNF. HNF se reperfusão iminente, ClCr < 30, choque refratário ou necessidade de reverter rápido."))+
    card("Alto risco — suporte e reperfusão", tbl([["Volume","SF 250 mL, máx 500 mL (AHA: teste 500–1.000 mL se hipotenso e sem VD muito dilatado)"],["Noradrenalina (≈ 64 mcg/mL) 0,1",`${fmtN(mlhKg(0.1,K,NE_CONC))} mL/h`],["Dobutamina 5 mcg/kg/min",`${fmtN(mlhKg(5,K,DOBU_CONC))} mL/h`],
      ["Alteplase","100 mg EV em 2 h (< 65 kg: 1,5 mg/kg"+(K>0&&K<65?` = ${fmtN(Math.round(1.5*K))} mg`:"")+") · PCR: 50 mg bolus + 50 mg após 15 min"],["ou Tenecteplase (peso)",`${tnk(K)} mg EV bolus`]])+Pp("Na PCR por TEP presumido, fibrinolisar e manter RCP por 60–90 min."))+
    REF("AHA/ACC TEP 2026 (Creager et al.); ESC TEP 2019; Diretriz Conjunta TEV 2022; protocolo TEP 2026 (aula).");
}

// ---------- TVP ----------
function m_tvp(K, ped){
  let a=pedBan(ped);
  const it=[["v_neo","Câncer ativo"],["v_imob","Paralisia / imobilização gessada de MMII"],["v_leito","Acamado > 3 dias ou cirurgia < 12 sem"],["v_traj","Dor no trajeto venoso profundo"],["v_inteira","Edema de toda a perna"],["v_3cm","Panturrilha > 3 cm maior"],["v_cacifo","Edema com cacifo"],["v_colat","Veias colaterais superficiais"],["v_prev","TVP prévia"]];
  const s = it.filter(([k])=>isOn(k)).length - (isOn("v_alt")?2:0);
  if(isOn("v_flegm")) a+=ban("e","Flegmasia cerúlea dolens: urgência vascular — anticoagular e acionar cirurgia vascular.");
  return a+card("Wells para TVP", it.map(([k,l])=>chk(k,l+" (1)")).join("")+chk("v_alt","Diagnóstico alternativo tão ou mais provável (−2)")+
      `<div class="v">${s} ${s>=2?kc("e","moderada/alta → Doppler"):kc("ok","baixa → D-dímero")}</div>`+Pp("Doppler negativo com alta suspeita: repetir em 5–7 dias. Alta probabilidade: anticoagular enquanto aguarda."))+
    card("Tratamento (mínimo 3 meses)", tbl([["Rivaroxabana","15 mg 12/12h por 21 dias → 20 mg/dia, com comida"],["Apixabana","10 mg 12/12h por 7 dias → 5 mg 12/12h"],["Enoxaparina",`${fmtN(Math.round(K))} mg 12/12h ou ${fmtN(Math.round(1.5*K))} mg 1x/dia (gestante: 1 mg/kg 12/12h; ClCr < 30: 1 mg/kg 1x/dia)`],["HNF SC (sem bomba)",`${fmtN(Math.round(333*K/100)*100)} UI SC → ${fmtN(Math.round(250*K/100)*100)} UI SC 12/12h`],["+ Varfarina","5 mg/dia, RNI 2–3"]])+
      ban("w","Transição: manter heparina ≥ 5 dias e só suspender com RNI ≥ 2,0 em 2 dosagens seguidas (24 h)."))+
    card("Atenção", chk("v_flegm","Flegmasia (dor intensa, edema maciço, cianose)")+Pp("Risco de sangramento (> 65 a, AVC prévio, câncer, plaquetopenia, IRC, hepatopatia) → individualizar/encaminhar. Diferenciais: tromboflebite superficial, celulite, cisto de Baker, linfedema, lesão muscular."))+
    REF("Consenso SBACV TVP; Consenso TEV 2019; Diretriz Conjunta TEV 2022; HNF SC × EV (JAMA 2006).");
}

// ---------- DISSECÇÃO DE AORTA ----------
function m_dissec(K, ped){
  const v=fv(); let a=pedBan(ped);
  const g1=["d_marfan","d_fam","d_valv","d_cir","d_aneur"].some(isOn), g2=["d_sub","d_int","d_rasg"].some(isOn), g3=["d_pulso","d_sopro","d_neuro","d_hipo"].some(isOn)||(ok(v.pas)&&v.pas<90);
  const add = (g1?1:0)+(g2?1:0)+(g3?1:0);
  const choque = isOn("d_choque")||(ok(v.pas)&&v.pas<90);
  if(choque) a+=ban("e","Choque/hipotensão: NÃO usar morfina, betabloqueador nem vasodilatador. Pensar em tamponamento/ruptura → noradrenalina e cirurgia.");
  const metaP = ok(v.pas)?(v.pas<120?kc("ok","PAS na meta"):kc("e",`PAS ${fmtN(v.pas)} > 120`)):"", metaF = ok(v.fc)?(v.fc<60?kc("ok","FC na meta"):kc("e",`FC ${fmtN(v.fc)} > 60`)):"";
  return a+card("ADD-RS", `<b style="font-size:13px">Condição de alto risco</b>`+chk("d_marfan","Marfan / colagenose")+chk("d_fam","História familiar de doença aórtica")+chk("d_valv","Doença valvar aórtica")+chk("d_cir","Cirurgia/manipulação aórtica recente")+chk("d_aneur","Aneurisma conhecido")+
      `<b style="font-size:13px">Dor de alto risco</b>`+chk("d_sub","Início súbito")+chk("d_int","Muito intensa")+chk("d_rasg","Rasgante / lancinante")+
      `<b style="font-size:13px">Exame de alto risco</b>`+chk("d_pulso","Déficit de pulso ou PA assimétrica > 20 mmHg")+chk("d_sopro","Sopro de regurgitação aórtica novo")+chk("d_neuro","Déficit neurológico + dor")+chk("d_hipo","Hipotensão / choque")+
      `<div class="v">ADD-RS ${add} ${add>=2?kc("e","angio-TC direto"):kc("w","D-dímero (< 500 ajuda a afastar)")}</div>`+Pp("RX: alargamento de mediastino, derrame pleural E. ECO (TT/TE) se instável."))+
    card("Classificação", seg("stanford",[["A","Stanford A (ascendente)"],["B","Stanford B (descendente)"]])+(sv("stanford")==="A"?ban("e","Stanford A → cirurgia de emergência."):sv("stanford")==="B"?Pp("Stanford B → clínico; cirurgia/endoprótese se complicada (má perfusão, ruptura, dor/HAS refratárias)."):""))+
    (choque? card("Choque", `<b style="font-size:13px">Noradrenalina (≈ 64 mcg/mL)</b>`+dosesKg([0.05,0.1,0.2],K,NE_CONC)) :
    card(`Metas: PAS < 120 e FC < 60 ${metaP} ${metaF}`, `<b style="font-size:13px">1 · Analgesia</b>`+tbl([["Morfina","2–5 mg EV, repetir ACM"]])+
      `<b style="font-size:13px">2 · Betabloqueador (SEMPRE antes do vasodilatador)</b>`+tbl([["Metoprolol","5 mg EV em 5 min, 10/10 min (máx 20 mg)"],["ou Esmolol ataque 500 mcg/kg",`${fmtN(Math.round(0.5*K))} mg = ${fmtN(r1(0.5*K/10))} mL (10 mg/mL) em 1 min`],
        ["Esmolol 2.500 mg + SG5% 240 mL (10 mg/mL)",""],...[50,100,200,300].map(d=>[`· ${d} mcg/kg/min`,`${fmtN(mlhKg(d,K,C_ESM))} mL/h`])])+
      `<b style="font-size:13px">3 · Vasodilatador se PAS ainda > 120</b>`+`<b style="font-size:12px">Nitroprussiato (200 mcg/mL)</b>`+dosesKg([0.3,0.5,1,2],K,C_NPS)+`<b style="font-size:12px">ou Nitroglicerina (200 mcg/mL)</b>`+dosesAbs([20,50,100,200],C_NTG)))+
    chk("d_choque","Hipotensão / choque")+
    REF("ESC Doenças da Aorta 2024; ADD-RS (Rogers 2011); aula Dissecção aguda de aorta (Médico na Prática).");
}

// ---------- OCLUSÃO ARTERIAL AGUDA ----------
function m_oaa(K, ped){
  let a=pedBan(ped);
  const r=sv("ruth");
  const cond = {I:"Viável: sem perda sensitiva/motora, Doppler arterial e venoso audíveis → anticoagular + exame de imagem e revascularização eletiva/urgente.",IIa:"Ameaçado marginal: perda sensitiva mínima (dedos), sem déficit motor, Doppler arterial muitas vezes inaudível → revascularização urgente.",IIb:"Ameaçado imediato: perda sensitiva além dos dedos + dor em repouso + fraqueza leve/moderada → revascularização IMEDIATA.",III:"Irreversível: anestesia, paralisia, rigidez, sem Doppler arterial e venoso → amputação primária."}[r];
  return a+card("Os 6 Ps", Pp("Pain (dor) · Pallor (palidez) · Pulselessness (ausência de pulso) · Paresthesia · Paralysis · Poikilothermia (frio). Causa mais comum: embolia cardíaca (FA) — investigar e anticoagular."))+
    card("Rutherford", seg("ruth",[["I","I"],["IIa","IIa"],["IIb","IIb"],["III","III"]])+(cond?(r==="IIb"||r==="III"?ban("e",cond):Pp(cond)):Pp("Escolha a categoria.")))+
    card("Conduta imediata (não esperar exame)", tbl([["Dipirona","1 g EV 6/6h"],["Morfina","2 mg EV 10/10 min ACM (evitar AINE)"],["AAS","300 mg VO → 100 mg/dia"],
      ["HNF bolus 80 UI/kg (máx 5.000 UI)",`${fmtN(Math.min(Math.round(80*K/100)*100,5000))} UI EV`],["HNF 18 UI/kg/h",`${fmtN(Math.round(18*K))} UI/h = ${fmtN(r1(18*K/C_HNF))} mL/h (100 UI/mL)`],["ou Enoxaparina",`${fmtN(Math.round(K))} mg SC 12/12h`],
      ["Membro","proteger e manter aquecido (algodão), sem calor direto; pendente"],["Cirurgia vascular","acionar com urgência; Doppler é o exame inicial"]]))+
    REF("ESVS Isquemia Aguda de Membro 2021; SBACV DAOP 2015; aula OAA (Médico na Prática).");
}

// ---------- PCR (adulto) ----------

// ===== EMERGÊNCIAS NEUROLÓGICAS (adulto) =====
const NOKG = new Set(["rebx","cef","vert","sinc","gaso","vm","avc","dpoc","asma"]);
const mgml = (mg, c) => `${fmtN(mg,1)} mg = <b>${fmtN(mg/c,1)} mL</b>`;
const needKg = K => K>0 ? "" : ban("w","Digite o peso acima para calcular as doses.");
const opt = (k, n0, n1, lab) => { const a=[]; for(let i=n0;i<=n1;i++) a.push([i,lab&&lab[i-n0]!==undefined?`${i} · ${lab[i-n0]}`:String(i)]); return seg(k,a); };
const nv = k => { const v=X()[k]; return v===null||v===undefined||v===""?NaN:parseFloat(v); };

// ---------- REBAIXAMENTO / GLASGOW ----------
function m_rebx(K, ped){
  const o=nv("g_o"), vb=X().g_v, m=nv("g_m"), pup=nv("g_p");
  const vNum = vb==="T"?NaN:parseFloat(vb);
  let tot=NaN, txt="";
  if(ok(o)&&ok(m)&&(ok(vNum)||vb==="T")){
    if(vb==="T"){ txt=`${o+m}T (intubado — verbal não avaliável)`; }
    else { tot=o+vNum+m; if(String(S.sv.gcs)!==String(tot)){ S.sv.gcs=String(tot); saveEm(); } txt=String(tot); }
  }
  const gp = ok(tot)&&ok(pup) ? tot-pup : NaN;
  const cls = ok(tot) ? (tot<=8?kc("e","grave (≤ 8) · proteger via aérea"):tot<=12?kc("w","moderado (9–12)"):kc("ok","leve (13–15)")) : "";
  const gcs = card("Escala de Coma de Glasgow (com pressão — 2018)",
    Pp("<b>Abertura ocular</b>")+opt("g_o",1,4,["nenhuma","à pressão","ao som","espontânea"])+
    Pp("<b>Resposta verbal</b>")+seg("g_v",[["1","1 · nenhuma"],["2","2 · sons"],["3","3 · palavras"],["4","4 · confuso"],["5","5 · orientado"],["T","T · intubado"]])+
    Pp("<b>Resposta motora</b>")+opt("g_m",1,6,["nenhuma","extensão","flexão anormal","flexão normal","localiza","obedece"])+
    Pp("<b>Pupilas sem reação à luz</b>")+seg("g_p",[["0","nenhuma"],["1","uma"],["2","as duas"]])+
    (txt?`<div class="v">Glasgow ${txt} ${cls}</div>`:Pp("Toque nas 3 respostas — o total vai para o campo Glasgow do topo."))+
    (ok(gp)?Pp(`Glasgow-P (Glasgow − pupilas arreativas) = <b>${gp}</b>`):""));
  const v=fv(), glas = ok(v.gcs)?v.gcs:tot;
  const acoes = card("Primeiros minutos",
    (ok(glas)&&glas<=8?ban("e","Glasgow ≤ 8 sem proteção de via aérea → IOT (aba Respiratórias › Intubação)."):"")+
    tbl([["Glicemia capilar","sempre, antes de tudo"],["< 70 mg/dL","glicose 50% 30–50 mL EV"],["Etilismo / desnutrição","tiamina 100 mg EV antes da glicose"],["Suspeita de opioide (miose + bradipneia)",`naloxona 0,04–0,4 mg EV, repetir até FR ≥ 12`],["Flumazenil","não usar de rotina (risco de convulsão)"]])+
    Pp("<b>AEIOU-TIPS:</b> álcool · epilepsia/eletrólitos/encefalopatia · insulina (hipo/hiperglicemia) · opioides/overdose · uremia · trauma/temperatura · infecção (meningite, sepse) · psiquiátrico/intoxicação · AVC/choque.")+
    Pp("Sinais de herniação (anisocoria, Cushing: HAS + bradicardia + respiração irregular): cabeceira 30°, manitol 1 g/kg ou salina hipertônica, TC e neurocirurgia."))+
    links(["glicose","naloxona"]);
  return pedBan(ped)+gcs+acoes+card("Exames",Pp("Glicemia, gasometria com lactato, Na/K/Ca/Mg, ureia/creatinina, hemograma, função hepática, amônia se hepatopata, ECG, TC de crânio sem contraste. Punção lombar se suspeita de meningite/HSA com TC normal. Toxicológico conforme história."))+
    REF("Teasdale 2018 (Glasgow com pressão e GCS-P); ATLS 11ª ed.");
}

// ---------- CONVULSÃO / ESTADO DE MAL ----------
function m_conv(K, ped){
  if(!(K>0)) return ban("w","Digite o peso acima para calcular.");
  const mzIM = K>40?10:5, dzp=Math.min(0.2*K,10), lev=Math.min(60*K,4500), fen=Math.min(20*K,1500), fnb=Math.min(20*K,1500);
  const t = sv("cv_t");
  const fase = card("Estado de mal epiléptico — linha do tempo",
    seg("cv_t",[["0","0–5 min"],["5","5–20 min"],["20","20–40 min"],["40","> 40 min"]])+
    Pp("Definição operacional: crise ≥ 5 min ou ≥ 2 crises sem recuperação da consciência entre elas.")+
    (t==="0"||!t?Pp("<b>0–5 min · estabilizar:</b> ABC, O₂, monitor, acesso venoso, glicemia capilar (< 60 → tiamina 100 mg + glicose 50% 50 mL), cronometrar, coletar eletrólitos/gasometria/toxicológico/nível sérico de anticonvulsivante."):"")+
    ((t==="5"||!t)?card("5–20 min · 1ª linha: benzodiazepínico (dose cheia)",
      tbl([["Midazolam IM (sem acesso)", mgml(mzIM,5)+(K>40?" (> 40 kg)":" (13–40 kg)")],["Midazolam EV", mgml(Math.min(0.2*K,10),5)+" (0,2 mg/kg, máx 10)"],["Diazepam EV", mgml(dzp,5)+" (0,15–0,2 mg/kg, máx 10)"]])+
      Pp("Pode repetir <b>uma vez</b> após 5 min. Subdose de benzodiazepínico é o erro mais comum. Diazepam: não diluir, ≤ 5 mg/min.")):"")+
    ((t==="20"||!t)?card("20–40 min · 2ª linha (escolher UM — ESETT: eficácia semelhante)",
      tbl([["Levetiracetam 60 mg/kg (máx 4,5 g)", mgml(lev,100)+" em 100 mL SF, 10–15 min"],["Fenitoína 20 mg/kg (máx 1,5 g)", mgml(fen,50)+` em SF 250 mL, ≤ 50 mg/min (≥ ${Math.ceil(fen/50)} min)`],["Fenobarbital 15–20 mg/kg", mgml(fnb,100)+" a 50–100 mg/min"],["Valproato EV 40 mg/kg (máx 3 g)", `${fmtN(Math.min(40*K,3000),0)} mg em 10 min — se disponível`]])+
      Pp("Fenitoína: diluir só em SF, monitorizar ECG/PA (bradicardia, hipotensão); <b>dose fixa de 500 mg é subdose</b>. Valproato: evitar em hepatopatia, gestação e doença mitocondrial.")):"")+
    ((t==="40"||!t)?card("> 40 min · refratário: IOT + infusão contínua (EEG se disponível)",
      Pp(`<b>Midazolam:</b> bolus 0,2 mg/kg = ${mgml(0.2*K,5)}; infusão 0,05–2 mg/kg/h. Solução 150 mg (30 mL) + 120 mL SF = <b>1 mg/mL</b>:`)+
      tbl([0.05,0.1,0.2,0.4,1].map(d=>[`${fmtN(d,2)} mg/kg/h`,`${fmtN(r1(d*K))} mL/h`]))+
      Pp(`<b>Propofol 1%:</b> bolus 1–2 mg/kg = ${fmtN(K,0)}–${fmtN(2*K,0)} mg; infusão 20–80 mcg/kg/min (puro, 10 mg/mL):`)+
      tbl([20,40,80].map(d=>[`${d} mcg/kg/min`,`${fmtN(mlhKg(d,K,10000))} mL/h`]))+
      Pp(`<b>Cetamina:</b> bolus 1,5 mg/kg = ${mgml(1.5*K,50)}; infusão 1–5 mg/kg/h (opção no super-refratário).`)+
      Pp("Ajustar para supressão clínica/eletrográfica por 24–48 h. Propofol > 80 mcg/kg/min por > 48 h: risco de síndrome de infusão.")):"")
  );
  const caus = card("Situações específicas", tbl([["Eclâmpsia","MgSO₄ 4 g EV em 15–20 min + 1 g/h (Zuspan)"],["Abstinência alcoólica","benzodiazepínico + tiamina; fenitoína não funciona"],["Hiponatremia grave","SF 3% 100 mL em 10 min (até 3×)"],["Hipoglicemia","glicose 50% 50 mL"],["Isoniazida","piridoxina 1 g por g ingerido (5 g se desconhecido)"],["Tricíclico","bicarbonato de sódio; evitar fenitoína"]]));
  const alta = card("1ª crise, já recuperado — alta?", Pp("Pode ter alta se: voltou ao basal, exame neurológico normal, sem trauma relevante, glicemia/Na normais, sem febre ou sinais meníngeos, sem gestação e com acompanhante. Encaminhar ao neurologista para EEG e RM. Orientar: não dirigir, não nadar sozinho, não trabalhar em altura até avaliação. TC na UPA se: déficit focal, trauma, idade > 40 anos, anticoagulado, cefaleia persistente, HIV/imunossupressão ou febre."));
  return pedBan(ped)+fase+caus+alta+links(["midazolam","diazepamev","levetiracetamev","fenitoinaev","fenobarbitalev","mgso4"])+
    REF("AES 2016 (Glauser); ESETT (Kapur, NEJM 2019); Neurocritical Care Society 2012; ILAE 2015.");
}

// ---------- AVC / AIT ----------
const NIH = [
 ["n1a","1a Consciência",["alerta","sonolento","estímulo repetido","coma"]],
 ["n1b","1b Mês e idade",["ambas certas","uma certa","nenhuma"]],
 ["n1c","1c Ordens (olhos, mão)",["ambas","uma","nenhuma"]],
 ["n2","2 Olhar",["normal","paresia parcial","desvio forçado"]],
 ["n3","3 Campo visual",["normal","parcial","completa","bilateral"]],
 ["n4","4 Face",["normal","leve","parcial","completa"]],
 ["n5a","5a Braço esquerdo",["sem queda","queda < 10 s","algum esforço","sem esforço","nenhum mov."]],
 ["n5b","5b Braço direito",["sem queda","queda < 10 s","algum esforço","sem esforço","nenhum mov."]],
 ["n6a","6a Perna esquerda",["sem queda","queda < 5 s","algum esforço","sem esforço","nenhum mov."]],
 ["n6b","6b Perna direita",["sem queda","queda < 5 s","algum esforço","sem esforço","nenhum mov."]],
 ["n7","7 Ataxia",["ausente","1 membro","2 membros"]],
 ["n8","8 Sensibilidade",["normal","leve-moderada","grave"]],
 ["n9","9 Linguagem",["normal","afasia leve","afasia grave","mutismo/global"]],
 ["n10","10 Disartria",["normal","leve-moderada","grave"]],
 ["n11","11 Extinção/negligência",["ausente","1 modalidade","> 1 modalidade"]]
];
function m_avc(K, ped){
  const v=fv(); let a=pedBan(ped);
  const uvb = svn("uvb");
  // NIHSS
  let soma=0, n=0; NIH.forEach(([k])=>{ const x=nv(k); if(ok(x)){ soma+=x; n++; } });
  const nihCls = soma===0?"":soma<=4?kc("ok","leve"):soma<=15?kc("w","moderado"):soma<=20?kc("e","moderado-grave"):kc("e","grave");
  const nih = card("NIHSS", NIH.map(([k,l,opts])=>Pp(`<b>${l}</b>`)+seg(k,opts.map((t,i)=>[i,`${i} · ${t}`]))).join("")+
    `<div class="v">NIHSS ${soma} ${nihCls}</div>`+Pp(`${n}/15 itens preenchidos. NIHSS ≥ 6 ou sinais corticais (afasia, desvio do olhar, negligência): suspeitar de oclusão de grande vaso → trombectomia.`));
  const janela = card("Tempo e glicemia",
    grid(2, numF("uvb","Horas desde visto bem")+numF("glic","Glicemia mg/dL"))+
    (ok(uvb)? (uvb<=4.5?ban("ok",`${fmtN(uvb,1)} h: dentro da janela de trombólise (≤ 4,5 h).`):uvb<=24?ban("w",`${fmtN(uvb,1)} h: fora da janela de trombólise padrão. Trombectomia possível até 24 h (oclusão de grande vaso, imagem favorável) → acionar referência.`):ban("e","> 24 h: tratamento clínico e prevenção secundária.")):Pp("Hora zero = última vez em que o paciente foi visto <b>sem</b> sintomas (acordou com déficit → hora em que foi dormir)."))+
    (ok(svn("glic"))&&(svn("glic")<50||svn("glic")>400)?ban("e","Glicemia < 50 ou > 400: corrigir e reavaliar — pode simular AVC."):"")+
    Pp("BE-FAST: equilíbrio, visão (olhos), face, braço, fala, tempo. TC de crânio sem contraste imediata (meta porta-TC ≤ 20 min, porta-agulha ≤ 60 min). Não esperar exames além da glicemia para trombolisar (exceto suspeita de coagulopatia/plaquetopenia ou uso de anticoagulante)."));
  const ci = ["ci_hem","ci_avc3","ci_neuro","ci_sang","ci_plq","ci_inr","ci_doac","ci_hbpm","ci_endo","ci_neo"];
  const anyCI = ci.some(isOn);
  const paOk = ok(v.pas)&&ok(v.pad) ? (v.pas<=185&&v.pad<=110) : null;
  const tromb = card("Trombólise — contraindicações",
    chk("ci_hem","Hemorragia na TC ou hipodensidade extensa")+chk("ci_avc3","AVC isquêmico ou TCE grave < 3 meses")+chk("ci_neuro","Cirurgia intracraniana/raquimedular < 3 meses; neoplasia intracraniana intra-axial")+
    chk("ci_sang","Sangramento ativo / HDA < 21 dias / cirurgia de grande porte < 14 dias")+chk("ci_plq","Plaquetas < 100.000")+chk("ci_inr","INR > 1,7 ou TTPa alargado")+chk("ci_doac","DOAC < 48 h (sem exame específico normal)")+chk("ci_hbpm","HBPM em dose plena < 24 h")+chk("ci_endo","Suspeita de endocardite ou dissecção de aorta")+chk("ci_neo","HSA suspeita")+
    chk("","PA ≤ 185/110 antes de trombolisar", paOk)+
    (anyCI?ban("e","Contraindicação marcada: não trombolisar. Avaliar trombectomia."):paOk===false?ban("w","PA > 185/110: baixar antes (nitroprussiato/esmolol EV) e trombolisar só se controlada."):""));
  let doses="";
  if(K>0){
    const alt=Math.min(0.9*K,90), tnkD=Math.min(0.25*K,25);
    doses = card("Doses de trombolítico (AVC)",
      tbl([["Tenecteplase 0,25 mg/kg (máx 25 mg)", `${fmtN(tnkD,1)} mg = <b>${fmtN(tnkD/5,1)} mL</b> (5 mg/mL) bolus em 5–10 s`],["Alteplase 0,9 mg/kg (máx 90 mg)", `total ${fmtN(alt,1)} mg (1 mg/mL)`],["· bolus 10% em 1 min", `${fmtN(alt*0.1,1)} mg`],["· restante em 60 min", `${fmtN(alt*0.9,1)} mg = ${fmtN(alt*0.9,1)} mL/h`]])+
      ban("w","Tenecteplase no AVC é <b>0,25 mg/kg</b> — metade da dose do IAM. Não usar a tabela do IAM.")+Pp("Fora de 4,5 h (AHA 2026), só com imagem mostrando penumbra: acordou com o déficit ou 4,5–9 h; oclusão de grande vaso sem acesso à trombectomia, até 24 h. Déficit não incapacitante: dupla antiagregação, sem trombólise.")+
      Pp("Após trombólise: PA < 180/105 por 24 h (aferir a cada 15 min por 2 h, 30/30 min por 6 h, depois 1/1 h); nada de antiagregante/anticoagulante por 24 h; não forçar PAS < 140; TC de controle em 24 h; parar a infusão e fazer TC se cefaleia, vômitos ou piora neurológica."));
  } else doses = ban("w","Digite o peso para calcular alteplase/tenecteplase.");
  const pa = card("Pressão arterial", tbl([["Candidato a trombólise","< 185/110 antes"],["Após trombólise/trombectomia","< 180/105 por 24 h"],["Sem trombólise","tratar só se > 220/120 (reduzir ~15% em 24 h)"],["AVC hemorrágico","PAS alvo ~140 (130–150), evitar queda > 70 mmHg"]])+
    Pp("Hemorrágico em anticoagulado: reverter (varfarina → CCP + vitamina K 10 mg EV; dabigatrana → idarucizumabe; anti-Xa → andexanet/CCP)."));
  // AIT
  const abcd = (ok(v.id)&&v.id>=60?1:0)+(ok(v.pas)&&ok(v.pad)&&(v.pas>=140||v.pad>=90)?1:0)+(isOn("a_fraq")?2:isOn("a_fala")?1:0)+(isOn("a_d60")?2:isOn("a_d10")?1:0)+(isOn("a_dm")?1:0);
  const can = (isOn("c_1a")?2:0)+(isOn("c_10m")?2:0)+(isOn("c_car")?2:0)+(isOn("c_aag")?3:0)+(isOn("c_marcha")?1:0)+(isOn("c_fraq")?1:0)+(isOn("c_vert")?-3:0)+(ok(v.pad)&&v.pad>=110?3:0)+(isOn("c_fala")?1:0)+(isOn("c_fa")?2:0)+(isOn("c_tc")?1:0)+(isOn("c_plq")?2:0)+(isOn("c_glic")?3:0);
  const ait = card("AIT — estratificação",
    Pp("<b>ABCD²</b>")+chk("","Idade ≥ 60 (1)", ok(v.id)?v.id>=60:null)+chk("","PA ≥ 140/90 (1)", ok(v.pas)&&ok(v.pad)?(v.pas>=140||v.pad>=90):null)+chk("a_fraq","Fraqueza unilateral (2)")+chk("a_fala","Distúrbio de fala sem fraqueza (1)")+chk("a_d60","Duração ≥ 60 min (2)")+chk("a_d10","Duração 10–59 min (1)")+chk("a_dm","Diabetes (1)")+
    `<div class="v">ABCD² ${abcd} ${abcd>=4?kc("e","alto risco (≥ 4)"):kc("ok","baixo (0–3)")}</div>`+
    Pp("<b>Canadian TIA Score</b> (Perry 2021)")+chk("c_1a","Primeiro AIT da vida (+2)")+chk("c_10m","Sintomas ≥ 10 min (+2)")+chk("c_car","Estenose carotídea conhecida (+2)")+chk("c_aag","Já em uso de antiagregante (+3)")+chk("c_marcha","Distúrbio de marcha (+1)")+chk("c_fraq","Fraqueza unilateral (+1)")+chk("c_vert","Vertigem (−3)")+chk("","PAD na triagem ≥ 110 (+3)", ok(v.pad)?v.pad>=110:null)+chk("c_fala","Disartria ou afasia (+1)")+chk("c_fa","FA no ECG (+2)")+chk("c_tc","Infarto (novo ou antigo) na TC (+1)")+chk("c_plq","Plaquetas ≥ 400.000 (+2)")+chk("c_glic","Glicemia ≥ 270 mg/dL (+3)")+
    `<div class="v">Canadian ${can} ${can>=9?kc("e","alto risco"):can>=4?kc("w","risco médio"):kc("ok","baixo risco")}</div>`+
    Pp("Alto risco: internar/investigar na urgência (imagem vascular, ECG, eco). Baixo risco: investigação ambulatorial rápida. ABCD² não serve para vertigem isolada (usar HINTS)."));
  const dapt = card("Antiagregação (sem trombólise)", tbl([["AVC com NIHSS ≤ 3 ou AIT de alto risco","AAS 300 mg + clopidogrel 300 mg (ataque), depois AAS 100 mg + clopidogrel 75 mg por 21 dias → monoterapia"],["Demais AVC isquêmicos","AAS 160–300 mg em 24–48 h"],["FA","anticoagular (início conforme gravidade: 1-3-6-12 dias ou precoce — ELAN)"],["Estatina","alta intensidade (atorvastatina 40–80 mg)"]])+
    Pp("Disfagia: triagem de deglutição antes de dieta ou medicação VO. Glicemia 140–180, temperatura < 37,5 °C, cabeceira 0–30°."));
  return a+janela+nih+tromb+doses+pa+ait+dapt+links(["aas","clopidogrel","nitroprussiato"])+
    REF("AHA/ASA 2026 (AVC isquêmico agudo); AHA/ASA 2022 (hemorrágico); CHANCE/POINT; Perry 2021 (Canadian TIA Score); Johnston 2007 (ABCD²).");
}

// ---------- CEFALEIA ----------
function m_cef(K, ped){
  const v=fv();
  const rf = ["r_trov","r_pior","r_nova50","r_febre","r_focal","r_pap","r_imuno","r_cancer","r_gest","r_valsalva","r_postura","r_anticoag","r_trauma"];
  const anyRF = rf.some(isOn);
  const red = card("Sinais de alarme (SNOOP4)",
    chk("r_febre","Sistêmico: febre, perda de peso, rigidez de nuca")+chk("r_imuno","Imunossupressão / HIV")+chk("r_cancer","Neoplasia")+chk("r_focal","Déficit focal, alteração de consciência ou convulsão")+chk("r_trov","Início súbito (pico < 1 min — thunderclap)")+chk("r_nova50","Nova cefaleia após os 50 anos")+chk("r_pior","Padrão novo ou progressivo / a pior da vida")+chk("r_pap","Papiledema")+chk("r_valsalva","Desencadeada por Valsalva, tosse ou esforço")+chk("r_postura","Postural")+chk("r_gest","Gestação / puerpério")+chk("r_anticoag","Anticoagulado")+chk("r_trauma","Trauma recente")+
    (anyRF?ban("e","Sinal de alarme: TC de crânio (± angio-TC/PL conforme hipótese). Não tratar como enxaqueca sem investigar."):ban("w","Nenhum sinal marcado. Só trate como cefaleia primária, sem TC, depois de perguntar todos e com exame neurológico normal.")));
  const ott = ["o_40","o_neck","o_loc","o_exer","o_trov","o_flex"].filter(isOn).length;
  const ottawa = card("Regra de Ottawa para HSA",
    Pp("Paciente alerta, ≥ 15 anos, cefaleia nova e intensa, sem trauma, com pico em até 1 h.")+
    chk("o_40","Idade ≥ 40")+chk("o_neck","Dor ou rigidez cervical")+chk("o_loc","Perda de consciência presenciada")+chk("o_exer","Início durante esforço")+chk("o_trov","Pico instantâneo (thunderclap)")+chk("o_flex","Flexão do pescoço limitada ao exame")+
    `<div class="v">${ott?kc("e",`${ott} critério(s) → investigar HSA`):kc("ok","0 critério · HSA excluída (sensibilidade ~100%)")}</div>`+
    Pp("TC sem contraste em ≤ 6 h do início, normal (tomógrafo moderno, laudo por radiologista) exclui HSA. Após 6 h com TC normal: punção lombar (xantocromia) ou angio-TC."));
  const enx = card("Enxaqueca na UPA (adulto)",
    tbl([["Metoclopramida","10 mg EV lento (1ª escolha antiemética e analgésica)"],["Dipirona","1 g EV"],["Cetoprofeno","100 mg EV (ou outro AINE)"],["Clorpromazina","refratária: 12,5 mg EV lento em SF 0,9% (máx 1 mg/min; total 25 mg), com monitor, ECG e PA por 2–3 h"],["Sumatriptano","6 mg SC (sem doença coronariana/HAS descontrolada)"],["Dexametasona","10 mg EV dose única na crise moderada a grave, sobretudo > 48–72 h — <b>reduz a recorrência</b>, não a dor aguda"],["Hidratação","SF 0,9% 500–1.000 mL se vômitos/desidratação"]])+
    Pp("<b>Evitar opioides</b> (pior desfecho, cefaleia de rebote e retorno). Acatisia com metoclopramida: difenidramina 25–50 mg EV. Bloqueio do nervo occipital maior é opção.")+
    Pp("<b>Alta:</b> naproxeno 500 mg 12/12h ou dipirona 1 g 6/6h por até 3 dias; metoclopramida 10 mg 8/8h se náusea; limitar analgésico a < 10 dias/mês; diário de cefaleia; encaminhar se ≥ 4 crises/mês (profilaxia)."));
  const outras = card("Outras cefaleias primárias", tbl([["Salvas","O₂ 100% 15 L/min por 10–20 min (máscara não reinalante); sumatriptana 6 mg SC se sem contraindicação cardiovascular"],["Tensional","dipirona/paracetamol/AINE; evitar uso diário"],["Pós-punção","repouso não ajuda; cafeína, analgesia; tampão sanguíneo se persistir"]]));
  return pedBan(ped)+red+ottawa+enx+outras+links(["metoclopramida","dipirona","cetoprofeno","clorpromazina","dexametasona","difenidramina","naproxeno"])+
    REF("AHS 2016/2025 (enxaqueca no PS); Perry 2013/2017 (Ottawa SAH Rule); Do 2019 (SNOOP4); ABRAMEDE 2025, cap. 3.");
}

// ---------- VERTIGEM ----------
function m_vert(K, ped){
  const tp = sv("vt_tipo");
  const hiCent = ["h_impn","h_nist","h_skew","h_audi","h_ataxia"].some(isOn);
  const hints = card("Síndrome vestibular aguda (tontura contínua há horas/dias, com nistagmo) — HINTS+",
    Pp("Use só se houver nistagmo e tontura contínua no momento do exame.")+
    chk("h_impn","Head impulse NORMAL (sem sacada corretiva) — central")+chk("h_nist","Nistagmo que muda de direção, vertical ou torcional puro — central")+chk("h_skew","Skew (desvio vertical no teste de cobertura) — central")+chk("h_audi","Perda auditiva nova unilateral — central (AICA)")+chk("h_ataxia","Não consegue sentar ou andar sem apoio — central")+
    (hiCent?ban("e","Padrão CENTRAL (INFARCT): AVC de fossa posterior até prova em contrário → TC/angio-TC; RM com difusão (TC normal não exclui). Ver tela AVC."):ban("ok","Head impulse alterado + nistagmo horizontal unidirecional + sem skew = padrão periférico (neurite vestibular)."))+
    Pp("HINTS tem mais sensibilidade que a RM precoce quando feito por examinador treinado. O ABCD² não serve para estratificar vertigem."));
  const vppb = card("Vertigem posicional (crises < 1 min ao mudar de posição) — VPPB",
    Pp("<b>Dix-Hallpike</b> positivo (nistagmo torcional-vertical para cima, latência e fadiga) → canal posterior → <b>manobra de Epley</b>.")+
    Pp("<b>Supine roll</b> positivo (nistagmo horizontal) → canal lateral → <b>Lempert (barbecue)</b> ou Gufoni.")+
    Pp("Não precisa de medicação de rotina; evitar supressores vestibulares prolongados."));
  const episod = card("Episódios espontâneos", tbl([["Ménière (vertigem + zumbido + hipoacusia flutuante)","betaistina 16 mg 8/8h ou 24 mg 12/12h; ORL"],["Migrânea vestibular","tratar como enxaqueca"],["AIT vertebrobasilar","investigar como AIT — tela AVC"]]));
  const sint = card("Sintomáticos (máx 3 dias)", tbl([["Dimenidrinato","50 mg EV lento ou 50–100 mg VO 6/6h"],["Meclizina","25 mg VO 8/8h"],["Ondansetrona / metoclopramida","se náusea/vômitos"],["Neurite vestibular","prednisona: benefício incerto; reabilitação vestibular precoce"]])+
    Pp("Suspender assim que possível: atrasam a compensação vestibular."));
  return pedBan(ped)+card("Tipo de tontura", seg("vt_tipo",[["c","Contínua (aguda)"],["p","Posicional"],["e","Episódica espontânea"]]))+
    (tp==="p"?vppb:tp==="e"?episod:tp==="c"?hints:hints+vppb+episod)+sint+links(["dimenidrinato","meclizina","ondansetrona","metoclopramida"])+
    REF("Kattah 2009 (HINTS); Edlow/ACEP 2023 (tontura no PS); AAO-HNS 2017 (VPPB).");
}

// ---------- SÍNCOPE ----------
function m_sinc(K, ped){
  const v=fv();
  const pasX = ok(v.pas) ? (v.pas<90||v.pas>180) : null;
  const sc = (isOn("s_vaso")?-1:0)+(isOn("s_card")?1:0)+(pasX||isOn("s_pas")?2:0)+(isOn("s_trop")?2:0)+(isOn("s_eixo")?1:0)+(isOn("s_qrs")?1:0)+(isOn("s_qtc")?2:0)+(isOn("s_dxvv")?-2:0)+(isOn("s_dxcar")?2:0);
  const cls = sc<=-2?["ok","muito baixo"]:sc<=0?["ok","baixo"]:sc<=3?["w","médio"]:sc<=5?["e","alto"]:["e","muito alto"];
  const csrs = card("Canadian Syncope Risk Score",
    chk("s_vaso","Predisposição vasovagal (calor, multidão, dor, emoção, ortostase prolongada) (−1)")+chk("s_card","Cardiopatia conhecida (+1)")+chk("","PAS < 90 ou > 180 em algum momento (+2)", pasX)+(pasX===null?chk("s_pas","PAS < 90 ou > 180 (+2)"):"")+
    chk("s_trop","Troponina > percentil 99 (+2)")+chk("s_eixo","Eixo anormal (< −30° ou > 100°) (+1)")+chk("s_qrs","QRS > 130 ms (+1)")+chk("s_qtc","QTc > 480 ms (+2)")+chk("s_dxvv","Diagnóstico no PS: vasovagal (−2)")+chk("s_dxcar","Diagnóstico no PS: cardíaca (+2)")+
    `<div class="v">CSRS ${sc} ${kc(cls[0],cls[1])}</div>`+
    Pp("Muito baixo/baixo (≤ 0): alta. Médio (1–3): observar/investigar conforme recursos. Alto (≥ 4): internar com monitorização."));
  const alto = card("Achados de alto risco (ESC 2018)",
    Pp("Síncope ao esforço ou deitado · palpitação antes · dor torácica/dispneia · história familiar de morte súbita < 40 anos · cardiopatia estrutural ou IC · sangramento/anemia · hipotensão persistente.")+
    Pp("ECG: bradicardia < 40, BAV 2º Mobitz II/3º, pausa > 3 s, TV, QRS largo, QT longo/curto, Brugada, pré-excitação, onda épsilon, sinais de isquemia."));
  const orto = card("Ortostática", Pp("Queda de PAS ≥ 20 ou PAD ≥ 10 (ou PAS < 90) em até 3 min em pé. Causas: desidratação, sangramento, fármacos (anti-hipertensivos, alfa-bloqueador, diurético), disautonomia."));
  return pedBan(ped)+csrs+alto+orto+card("Na UPA", Pp("Todos: ECG 12 derivações, glicemia, PA deitado/em pé. Hemograma se suspeita de sangramento; troponina se suspeita cardíaca; β-hCG em mulheres em idade fértil. Diferenciar de convulsão (confusão pós-ictal prolongada, mordedura lateral de língua) e de AVC/AIT."))+
    REF("Thiruganasambandamoorthy 2016 (CSRS); ESC 2018 (Síncope); ACC/AHA/HRS 2017.");
}

// ===== EMERGÊNCIAS RESPIRATÓRIAS (adulto) =====

// ---------- INTUBAÇÃO (SRI) ----------
function m_iot(K, ped){
  if(!(K>0)) return ban("w","Digite o peso acima para calcular.");
  const v=fv(), I=emIdx();
  const autoChoque = (ok(v.pas)&&v.pas<90) || (I.ic!=null&&I.ic>0.9);
  const h = sv("io_h") || (autoChoque?"ch":null);
  const choque = h==="ch";
  const ps = card("7 Ps da sequência rápida",
    chk("p_prep","Preparação: material testado, aspirador, bougie, videolaringoscópio, plano B (supraglótico) e C (cricotireoidostomia)")+
    chk("p_pre","Pré-oxigenação 3–5 min (FiO₂ 100%, máscara não reinalante ≥ 15 L/min ou VNI/BVM com PEEP) + cateter nasal 15 L/min (oxigenação apneica)")+
    chk("p_otim","Pré-otimização: PAS ≥ 90 / IC < 0,9 (volume, noradrenalina ou adrenalina push-dose); SpO₂ ≥ 93%")+
    chk("p_pos","Posição: rampa (orelha na altura do esterno), cabeceira 20–30°")+
    chk("p_par","Paralisia com indução (doses abaixo)")+chk("p_tubo","Passagem do tubo e confirmação por capnografia (onda) + ausculta")+chk("p_pos2","Pós-intubação: sedoanalgesia, VM protetora, RX, gasometria")+
    Pp("<b>LEMON</b> (via aérea difícil): Look · Evaluate 3-3-2 · Mallampati · Obstrução · Neck (mobilidade). <b>HEAVEN</b> (fisiológica): hipoxemia, extremos de tamanho, anatomia, vômito/sangue, exsanguinação, pescoço."));
  const hem = card("Estado hemodinâmico", seg("io_h",[["est","Estável"],["ch","Choque / instável"]])+
    (autoChoque?Pp(`Automático pelos sinais vitais: ${kc("e","instável")} ${I.ic!=null?`(IC ${fmtN(I.ic,2)})`:""}`):"")+
    (choque?ban("e","Choque: corrigir antes de induzir. Reduzir a dose do hipnótico pela metade, evitar propofol e midazolam, adrenalina push-dose pronta. Bloqueador em dose plena (ou maior)."):""));
  const etoD = choque?0.15*K:0.3*K, ketD = choque?[0.5*K,1*K]:[1*K,2*K];
  const ind = card("Indução (escolher um)", tbl([
    ["Etomidato", `${choque?"0,15 mg/kg":"0,3 mg/kg"}: ${mgml(etoD,2)}`],
    ["Cetamina", `${choque?"0,5–1":"1–2"} mg/kg: ${fmtN(ketD[0],0)}–${fmtN(ketD[1],0)} mg = <b>${fmtN(ketD[0]/50,1)}–${fmtN(ketD[1]/50,1)} mL</b> (50 mg/mL) · broncoespasmo, choque`],
    choque?null:["Propofol", `1–2 mg/kg: ${fmtN(K,0)}–${fmtN(2*K,0)} mg = <b>${fmtN(K/10,1)}–${fmtN(2*K/10,1)} mL</b> (10 mg/mL) · hipotensão`],
    choque?null:["Midazolam", `0,1–0,3 mg/kg: ${fmtN(0.1*K,0)}–${fmtN(0.3*K,0)} mg (5 mg/mL) · início lento, hipotensão — <b>não é ideal para SRI</b>`],
    ["Fentanil (opcional)", choque?"evitar":`1–3 mcg/kg: ${fmtN(K,0)}–${fmtN(3*K,0)} mcg = <b>${fmtN(K/50,1)}–${fmtN(3*K/50,1)} mL</b> (50 mcg/mL), 3 min antes · HIC, dissecção, SCA`]
  ]));
  const blq = card("Bloqueador neuromuscular", tbl([
    ["Rocurônio 1,0–1,5 mg/kg", `${fmtN(K,0)}–${fmtN(1.5*K,0)} mg = <b>${fmtN(K/10,1)}–${fmtN(1.5*K/10,1)} mL</b> (10 mg/mL)`],
    ["Succinilcolina 1,5 mg/kg", `${mgml(1.5*K,10)} (100 mg em 10 mL)`]
  ])+Pp("Succinilcolina contraindicada: hipercalemia, DRC com K alto, rabdomiólise, queimado/trauma/AVC/lesão medular > 24–72 h, miopatia, hipertermia maligna. Rocurônio é seguro nesses casos (ATLS 11 traz 0,6–1,2 mg/kg; na SRI de emergência usar 1,0–1,5)."));
  const push = card("Adrenalina push-dose (hipotensão peri-IOT)", Pp("1 mg (1 ampola) + SF 0,9% 100 mL = <b>10 mcg/mL</b>. Fazer 0,5–2 mL (5–20 mcg) EV a cada 2–5 min. Rotular a seringa."));
  const pos = card("Sedoanalgesia pós-IOT (analgesia primeiro)", tbl([
    ["Fentanil 0,5–2 mcg/kg/h", `1.000 mcg (20 mL) + 80 mL SF = 10 mcg/mL → ${fmtN(r1(0.5*K/10))}–${fmtN(r1(2*K/10))} mL/h`],
    ["Midazolam 0,02–0,1 mg/kg/h", `150 mg (30 mL) + 120 mL SF = 1 mg/mL → ${fmtN(r1(0.02*K))}–${fmtN(r1(0.1*K))} mL/h`],
    ["Propofol 1% 5–50 mcg/kg/min", `puro 10 mg/mL → ${fmtN(mlhKg(5,K,10000))}–${fmtN(mlhKg(50,K,10000))} mL/h`],
    ["Cetamina 0,1–1 mg/kg/h", "opção em choque/broncoespasmo"]
  ])+Pp("Alvo RASS −2 a 0 (mais profundo se usou rocurônio — o bloqueio dura 45–60 min). Confira a diluição da sua unidade."));
  return pedBan(ped)+hem+ps+ind+blq+(choque?push:"")+pos+(choque?"":push)+
    card("Após intubar", Pp("Fixar o tubo (21–23 cm na rima labial), capnografia contínua, RX de tórax, cuff 20–30 cmH₂O, sonda gástrica. Configurar o ventilador na tela <b>Ventilação mecânica</b>. Hipotensão pós-IOT: volume, push-dose, noradrenalina."))+
    links(["etomidato","quetamina","propofol","fentanila","rocuronio","succinilcolina","midazolam","adrenalina"])+
    REF("SBA/AMIB; Difficult Airway Society 2015; Kornas 2021 (SRI); ATLS 11ª ed.; AHA 2025.");
}

// ---------- VENTILAÇÃO MECÂNICA ----------
function m_vm(K, ped){
  const alt=svn("alt"), sx=sv("vm_sx"), cond=sv("vm_c")||"p";
  let pbw=NaN; if(ok(alt)&&sx) pbw = (sx==="m"?50:45.5)+0.91*(alt-152.4);
  const vt = d => ok(pbw)?Math.round(pbw*d/10)*10:NaN;
  const base = card("Peso predito (pela altura)", grid(2, numF("alt","Altura cm"))+seg("vm_sx",[["m","Masculino"],["f","Feminino"]])+
    (ok(pbw)?`<div class="v">${fmtN(pbw,1)} kg</div>`+tbl([["4 mL/kg",`${vt(4)} mL`],["6 mL/kg",`<b>${vt(6)} mL</b>`],["8 mL/kg",`${vt(8)} mL`]]):Pp("Volume corrente se calcula pelo peso <b>predito</b>, não pelo peso real.")));
  const tipo = card("Cenário", seg("vm_c",[["p","Pulmão normal"],["sdra","SDRA"],["obs","Asma / DPOC"],["neuro","Neurocrítico"]]));
  const fio = cond==="obs"?"FiO₂ para SpO₂ 88–92% (DPOC) / 93–95% (asma)":"100% ao intubar → reduzir para SpO₂ 92–96%";
  const set = {
    p:[["Modo","VCV (volume controlado)"],["VC",ok(pbw)?`${vt(6)}–${vt(8)} mL (6–8 mL/kg)`:"6–8 mL/kg peso predito"],["FR","14–18 irpm"],["PEEP","5–8 cmH₂O"],["FiO₂",fio],["Fluxo","40–60 L/min (Ti ~0,8–1 s), I:E 1:2–1:3"],["Sensibilidade","−1 a −2 cmH₂O ou 1–2 L/min"]],
    sdra:[["Modo","VCV"],["VC",ok(pbw)?`${vt(6)} mL (6 mL/kg; 4–8)`:"6 mL/kg peso predito"],["FR","20–30 (até 35) para pH ≥ 7,25"],["PEEP","tabela PEEP/FiO₂ abaixo"],["FiO₂","SpO₂ 88–95%"],["Pronar","P/F < 150 com FiO₂ ≥ 60%: prona ≥ 16 h/dia"],["Bloqueador","considerar nas primeiras 48 h se dissincronia/P/F < 150"]],
    obs:[["Modo","VCV"],["VC",ok(pbw)?`${vt(6)}–${vt(8)} mL`:"6–8 mL/kg"],["FR","10–12 irpm (baixa!)"],["Fluxo","60–80 L/min, I:E ≥ 1:4"],["PEEP","5 (DPOC: até 80% da auto-PEEP)"],["FiO₂",fio],["Meta","hipercapnia permissiva (pH ≥ 7,2), checar auto-PEEP (pausa expiratória)"]],
    neuro:[["Modo","VCV"],["VC",ok(pbw)?`${vt(6)}–${vt(8)} mL`:"6–8 mL/kg"],["FR","ajustar para PaCO₂ 35–40"],["PEEP","5–8 (sem prejudicar PAM)"],["FiO₂","SpO₂ 94–98%, PaO₂ > 80"],["Evitar","hiperventilação profilática; só PaCO₂ 30–35 como ponte na herniação"]]
  }[cond];
  const prog = card("Parâmetros iniciais", tbl(set));
  const metas = card("Metas e checagem (após 30 min)", tbl([["Pressão de platô","≤ 30 cmH₂O"],["Driving pressure (platô − PEEP)","≤ 15 cmH₂O"],["pH","≥ 7,25 (7,20 na obstrutiva)"],["SpO₂","92–96% (88–92% no DPOC)"]])+
    Pp("Pausa inspiratória de 0,5 s para medir o platô. Gasometria 30 min após ajustes."));
  const peep = cond==="sdra"?card("Tabela PEEP/FiO₂ baixa (ARDSNet)", tbl([["FiO₂ 30%","PEEP 5"],["40%","5–8"],["50%","8–10"],["60%","10"],["70%","10–14"],["80%","14"],["90%","14–18"],["100%","18–24"]])):"";
  const dope = card("Dessaturou ou pressão alta no ventilador — DOPE", tbl([["D","Deslocamento do tubo (capnografia, altura)"],["O","Obstrução (secreção, tubo dobrado, mordida) → aspirar"],["P","Pneumotórax (pressão alta, MV abolido, hipotensão) → descomprimir"],["E","Equipamento (desconectar e ventilar com AMBU a 100%)"],["+ S","Stacking (auto-PEEP): desconectar 30 s, reduzir FR"]]));
  return pedBan(ped)+base+tipo+prog+peep+metas+dope+REF("ARDSNet 2000; ATS/ESICM/SCCM 2017 e ESICM 2023 (SDRA); AMIB/SBPT — Diretrizes de VM.");
}

// ---------- GASOMETRIA ----------
function m_gaso(K, ped){
  const ph=svn("ph"), pco2=svn("pco2"), hco3=svn("hco3"), pao2=svn("pao2"), fio2=svn("fio2"), na=svn("na"), cl=svn("cl"), alb=svn("alb"), glic=svn("glic"), ur=svn("ureia"), osm=svn("osm");
  const v=fv();
  const ent = card("Valores", grid(3, numF("ph","pH")+numF("pco2","pCO₂")+numF("hco3","HCO₃")+numF("pao2","PaO₂")+numF("fio2","FiO₂ %","21")+numF("lac","Lactato")+numF("na","Na")+numF("cl","Cl")+numF("alb","Albumina g/dL")+numF("glic","Glicose")+numF("ureia","Ureia")+numF("osm","Osm medida")));
  let pri="", out=[];
  if(ok(ph)&&ok(pco2)&&ok(hco3)){
    const acid = ph<7.35, alc = ph>7.45;
    if(acid){
      if(hco3<22 && pco2<=45){ pri="Acidose metabólica";
        const e=1.5*hco3+8; out.push(["pCO₂ esperada (Winter)",`${fmtN(e-2,0)}–${fmtN(e+2,0)}`]);
        out.push(["Compensação", pco2>e+2?kc("e","acidose respiratória associada"):pco2<e-2?kc("w","alcalose respiratória associada"):kc("ok","adequada")]); }
      else if(pco2>45 && hco3>=22){ pri="Acidose respiratória";
        const ag=24+0.1*(pco2-40), cr=24+0.35*(pco2-40); out.push(["HCO₃ esperado — aguda",fmtN(ag,1)],["HCO₃ esperado — crônica",fmtN(cr,1)]);
        out.push(["Leitura", hco3<ag-2?kc("e","+ acidose metabólica"):hco3>cr+2?kc("w","+ alcalose metabólica"):hco3>=cr-2?kc("ok","crônica compensada"):kc("ok","aguda / agudizada")]); }
      else if(pco2>45 && hco3<22){ pri="Acidose mista (metabólica + respiratória)"; }
      else pri="Acidemia";
    } else if(alc){
      if(hco3>26 && pco2>=35){ pri="Alcalose metabólica";
        const e=0.7*hco3+21; out.push(["pCO₂ esperada",`${fmtN(e-2,0)}–${fmtN(e+2,0)}`]);
        out.push(["Compensação", pco2>e+2?kc("w","acidose respiratória associada"):pco2<e-2?kc("w","alcalose respiratória associada"):kc("ok","adequada")]); }
      else if(pco2<35 && hco3<=26){ pri="Alcalose respiratória";
        const ag=24-0.2*(40-pco2), cr=24-0.4*(40-pco2); out.push(["HCO₃ esperado — aguda",fmtN(ag,1)],["HCO₃ esperado — crônica",fmtN(cr,1)]);
        out.push(["Leitura", hco3<cr-2?kc("w","+ acidose metabólica"):hco3>ag+2?kc("w","+ alcalose metabólica"):kc("ok","compensação esperada")]); }
      else if(pco2<35 && hco3>26) pri="Alcalose mista";
      else pri="Alcalemia";
    } else {
      pri = (hco3<22||hco3>26||pco2<35||pco2>45) ? "pH normal com HCO₃/pCO₂ alterados → distúrbio misto (ou compensação completa crônica)" : "Sem distúrbio ácido-base primário";
    }
  }
  let ag=NaN, agc=NaN;
  if(ok(na)&&ok(cl)&&ok(hco3)){ ag=na-(cl+hco3); agc = ok(alb)? ag+2.5*(4-alb) : ag; }
  const agR = ok(ag) ? [["Ânion gap", `${fmtN(ag,1)} ${ok(alb)?`· corrigido p/ albumina ${fmtN(agc,1)}`:""} ${agc>12?kc("e","aumentado"):kc("ok","normal (8–12)")}`],
    agc>12 && hco3<24 ? ["Delta/delta", (()=>{ const d=(agc-12)/(24-hco3); return `${fmtN(d,2)} ${d<1?kc("w","+ acidose hiperclorêmica"):d>2?kc("w","+ alcalose metabólica"):kc("ok","AG puro")}`; })()] : null] : [];
  const fiF = ok(fio2)?fio2/100:0.21;
  const pf = ok(pao2) ? pao2/fiF : NaN;
  const PA = ok(pco2) ? fiF*713 - pco2/0.8 : NaN, aa = ok(PA)&&ok(pao2) ? PA-pao2 : NaN, aaE = ok(v.id)? v.id/4+4 : NaN;
  const oxi = ok(pf)? [["P/F", `${fmtN(pf,0)} ${pf>300?kc("ok","> 300"):pf>200?kc("w","SDRA leve (200–300)"):pf>100?kc("e","moderada (100–200)"):kc("e","grave (≤ 100)")}`],
     ok(aa)?["Gradiente A-a", `${fmtN(aa,0)} mmHg ${ok(aaE)?(aa>aaE?kc("w",`aumentado (esperado < ${fmtN(aaE,0)})`):kc("ok",`normal (< ${fmtN(aaE,0)})`)):""}`]:null] : [];
  const osmC = ok(na)&&ok(glic)&&ok(ur) ? 2*na+glic/18+ur/6 : NaN;
  const osmR = ok(osmC) ? [["Osm calculada", fmtN(osmC,0)], ok(osm)?["Gap osmolar", `${fmtN(osm-osmC,0)} ${osm-osmC>10?kc("e","> 10: metanol/etilenoglicol?"):kc("ok","normal")}`]:null] : [];
  const res = (pri||agR.length||oxi.length||osmR.length) ? card("Interpretação", (pri?`<div class="v" style="font-size:18px">${pri}</div>`:"")+tbl([...out,...agR,...oxi,...osmR])) : Pp("Preencha pH, pCO₂ e HCO₃ (e Na/Cl para ânion gap).");
  const causas = card("Causas", tbl([["AG aumentado","GOLDMARK: glicóis, oxoprolina, L-lactato, D-lactato, metanol, aspirina, renal (uremia), cetoacidose"],["AG normal","diarreia, ATR, SF em excesso, acetazolamida, fístulas"],["Alcalose metabólica","vômitos/SNG, diuréticos, hipocalemia, hiperaldosteronismo"],["Acidose respiratória","DPOC, sedação/opioide, neuromuscular, obesidade"],["Alcalose respiratória","ansiedade, dor, TEP, sepse precoce, gestação, salicilato"]]));
  return pedBan(ped)+ent+res+causas+REF("Berend NEJM 2014; Seifter NEJM 2014; Berlin 2012 (SDRA).");
}

// ---------- ASMA ----------
function m_asma(K, ped){
  const v=fv();
  const grave = [isOn("as_pal"), isOn("as_agit"), ok(v.fr)?v.fr>30:null, ok(v.fc)?v.fc>120:null, ok(v.sp)?v.sp<90:null, isOn("as_pfe")];
  const risco = ["as_son","as_conf","as_sil"].some(isOn);
  const nG = grave.filter(x=>x===true).length;
  const sev = card("Gravidade (GINA)",
    chk("as_pal","Fala só palavras, sentado inclinado para frente")+chk("as_agit","Agitado")+chk("","FR > 30", grave[2])+chk("","FC > 120", grave[3])+chk("","SpO₂ < 90%", grave[4])+chk("as_pfe","PFE ≤ 50% do previsto/melhor")+
    Pp("<b>Risco de vida:</b>")+chk("as_son","Sonolência")+chk("as_conf","Confusão")+chk("as_sil","Tórax silencioso")+
    `<div class="v">${risco?kc("e","Risco de vida → UTI/IOT"):nG?kc("e","Crise grave"):kc("w","Leve a moderada")}</div>`);
  const trat = card("Tratamento (adulto)", tbl([
    ["O₂","iniciar se SpO₂ < 92%; alvo 93–95%"],
    ["Salbutamol spray 100 mcg","4–6 jatos com espaçador a cada 20 min na 1ª hora (grave: 6–10)"],
    ["ou Salbutamol NBZ","5 mg = 20 gotas (5 mg/mL) + SF 3–4 mL, O₂ 6–8 L/min, 20/20 min × 3"],
    ["Ipratrópio (crise grave)","500 mcg = 40 gotas (0,25 mg/mL) junto com o salbutamol na 1ª hora"],
    ["Corticoide em até 1 h","prednisona 40–50 mg VO; se não tolera VO: metilprednisolona 40–80 mg EV ou hidrocortisona 100 mg EV 6/6h"],
    ["Sulfato de magnésio (grave/refratária)","2 g EV em 20 min: MgSO₄ 50% 4 mL (ou 10% 20 mL) + SF 100 mL"]
  ])+Pp("Não usar de rotina: aminofilina, antibiótico (sem sinal de infecção bacteriana), sedativos. Reavaliar com PFE/SpO₂ em 1 h.")+
    Pp("Falência: IOT com <b>cetamina</b>, VM com FR baixa e expiração longa (tela Ventilação mecânica › Asma/DPOC)."));
  const alta = card("Alta", Pp("Critérios: sintomas controlados, SpO₂ ≥ 94% em ar ambiente, PFE > 60–80% do previsto, estável por 1 h após o último broncodilatador.")+
    tbl([["Prednisona","40–50 mg 1×/dia por 5–7 dias"],["Manutenção","iniciar ou aumentar corticoide inalatório (preferir budesonida-formoterol 200/6 — terapia de alívio e manutenção, GINA faixa 1)"],["Resgate","salbutamol spray 100 mcg 2–4 jatos se falta de ar"],["Retorno","consulta em 2–7 dias; revisar técnica inalatória e adesão"]]));
  return pedBan(ped)+sev+trat+alta+links(["salbutamol","ipratropio","prednisona","metilpred","hidrocortisonaev","mgso4","budform"])+REF("GINA 2025; SBPT 2020 (Asma).");
}

// ---------- DPOC ----------
function m_dpoc(K, ped){
  const v=fv(), ph=svn("ph"), pco2=svn("pco2");
  const hiperA = ok(ph)&&ok(pco2) ? (pco2>45&&ph<7.35) : null;
  const mod = [isOn("dp_eva"), ok(v.fr)?v.fr>=24:null, ok(v.fc)?v.fc>=95:null, ok(v.sp)?v.sp<92:null, isOn("dp_pcr")].filter(x=>x===true).length;
  const rome = hiperA?["e","Grave (hipercapnia com acidose)"]:mod>=3?["w","Moderada"]:["ok","Leve"];
  const sev = card("Gravidade da exacerbação (ROME — GOLD 2025)",
    chk("dp_eva","Dispneia ≥ 5 (escala 0–10)")+chk("","FR ≥ 24", ok(v.fr)?v.fr>=24:null)+chk("","FC ≥ 95", ok(v.fc)?v.fc>=95:null)+chk("","SpO₂ < 92% (ou queda > 3%)", ok(v.sp)?v.sp<92:null)+chk("dp_pcr","PCR ≥ 10 mg/L")+
    grid(2, numF("ph","pH")+numF("pco2","pCO₂"))+
    chk("","pCO₂ > 45 com pH < 7,35", hiperA)+
    `<div class="v">${kc(rome[0],rome[1])}</div>`+Pp("Leve: < 3 critérios. Moderada: ≥ 3. Grave: acidose respiratória."));
  const vni = hiperA ? ban("e","Indicação de VNI: BiPAP IPAP 10–12 (subir até 20) / EPAP 4–5, FiO₂ para SpO₂ 88–92%. Gasometria em 1–2 h; sem melhora → IOT.") : "";
  const atbOn = isOn("dp_pur")&&(isOn("dp_vol")||isOn("dp_disp")) || isOn("dp_vm");
  const atb = card("Antibiótico?", chk("dp_pur","Aumento da purulência do escarro")+chk("dp_vol","Aumento do volume do escarro")+chk("dp_disp","Piora da dispneia")+chk("dp_vm","Necessita VNI/VM")+
    (atbOn?ban("w","Indicado (5 dias): amoxicilina-clavulanato 875/125 mg 12/12h; ou azitromicina 500 mg 1×/dia por 3 dias; ou doxiciclina 100 mg 12/12h. Risco de Pseudomonas (bronquiectasia, VEF₁ < 30%, ATB/internação recentes): levofloxacino 750 mg 1×/dia."):Pp("Indicar se purulência + 1 outro critério, ou se precisar de VNI/VM.")));
  const trat = card("Tratamento", tbl([["O₂","alvo SpO₂ <b>88–92%</b> (cateter 1–2 L/min ou Venturi 24–28%)"],["Broncodilatador","salbutamol 4–8 jatos (ou NBZ 2,5–5 mg) ± ipratrópio 500 mcg, 20/20 min na 1ª hora, depois 4/4–6/6h"],["Corticoide","prednisona 40 mg 1×/dia por 5 dias"],["NBZ","preferir ar comprimido (O₂ a 100% piora a hipercapnia) ou spray com espaçador"],["Exames","gasometria, RX, ECG, hemograma, PCR; considerar TEP, IC, pneumotórax"]])+
    Pp("Alta: estável, SpO₂ ≥ 88–90% habitual, sem VNI. Rever broncodilatador de longa ação (LAMA/LABA), técnica, tabagismo, vacinas; retorno em até 1 mês."));
  return pedBan(ped)+sev+vni+trat+atb+links(["salbutamol","ipratropio","prednisona","amoxclav","azitro","doxi","levo"])+REF("GOLD 2025; ROME (Celli 2021); BTS/ATS (VNI).");
}

// ===== EMERGÊNCIAS INFECCIOSAS (adulto) =====
["menin","itu","diar","dengue","lepto","ist","pele","pac","febre","hda","hdb","panc","vesic","diver","apend","obst","dorabd"].forEach(k=>NOKG.add(k));
const rx = (t, rows) => card(t, tbl(rows));

// ---------- MENINGITE ----------
function m_menin(K, ped){
  const v=fv();
  const tcAntes = ["mn_imuno","mn_snc","mn_conv","mn_focal","mn_pap"].some(isOn) || (ok(v.gcs)&&v.gcs<11);
  const susp = card("Suspeita", Pp("Febre + cefaleia + rigidez de nuca ± alteração de consciência (a tríade completa aparece em < 50%). Petéquias/púrpura → meningococo: tratar em minutos.")+
    Pp("<b>TC antes da punção</b> se:")+chk("mn_imuno","Imunossupressão (HIV, transplante, quimioterapia)")+chk("mn_snc","Doença do SNC prévia (massa, AVC, infecção focal)")+chk("mn_conv","Crise convulsiva nova (≤ 1 semana)")+chk("mn_focal","Déficit focal")+chk("mn_pap","Papiledema")+chk("","Glasgow < 11", ok(v.gcs)?v.gcs<11:null)+
    (tcAntes?ban("e","Colher hemocultura → dexametasona + antibiótico AGORA → TC → punção. Não atrasar o antibiótico pela TC."):ban("ok","Pode puncionar direto. Se a punção atrasar > 30 min, dar antibiótico antes (após hemocultura).")));
  const trat = rx("Tratamento empírico (adulto)", [
    ["Dexametasona","10 mg EV 6/6h por 4 dias — iniciar 15–20 min antes ou junto com a 1ª dose de ATB (manter só se pneumococo)"],
    ["18–50 anos","ceftriaxona 2 g EV 12/12h"],
    ["> 50 anos, etilista, gestante, imunossuprimido","ceftriaxona 2 g 12/12h + <b>ampicilina 2 g EV 4/4h</b> (Listeria)"],
    ["Alto risco de pneumococo resistente","acrescentar vancomicina 15–20 mg/kg EV 8–12/12h"],
    ["Pós-neurocirurgia / TCE penetrante / derivação","vancomicina + cefepima 2 g 8/8h (ou meropenem 2 g 8/8h)"],
    ["Encefalite (confusão, crise, comportamento)","aciclovir 10 mg/kg EV 8/8h"+(K>0?` = ${fmtN(10*K,0)} mg`:"")]
  ]);
  const lcr = rx("Líquor", [["Bacteriana","células ↑↑ (> 1.000, neutrófilos), glicose < 40 (razão < 0,4), proteína ↑↑"],["Viral","células 10–500 (linfócitos), glicose normal, proteína normal/↑"],["Tuberculosa/fúngica","linfócitos, glicose ↓, proteína ↑↑; TB: ADA; fungo: tinta da China/antígeno criptocócico"]]);
  const prof = rx("Quimioprofilaxia dos contactantes íntimos (meningococo / Hib)", [["Rifampicina","600 mg VO 12/12h por 2 dias (meningococo) · Hib: 600 mg 1×/dia por 4 dias"],["Ciprofloxacino","500 mg VO dose única (meningococo)"],["Ceftriaxona","250 mg IM dose única (gestantes)"]]);
  return pedBan(ped)+susp+trat+lcr+prof+card("Notificação",Pp("Notificação compulsória imediata (Vigilância Epidemiológica). Precaução de gotículas nas primeiras 24 h de antibiótico. Isolamento até 24 h de tratamento eficaz."))+
    links(["dexametasona","ceftriaxonaev","ampicilinaev","vancomicina","aciclovirev"])+REF("IDSA 2004/2017; ESCMID 2016; Ministério da Saúde — Guia de Vigilância 2024.");
}

// ---------- ITU ----------
function m_itu(K, ped){
  const t = sv("itu_t");
  const tipo = card("Quadro", seg("itu_t",[["cis","Cistite (mulher)"],["pie","Pielonefrite"],["hom","Homem"],["gest","Gestante"]]));
  const body = {
    cis: rx("Cistite não complicada — mulher não gestante", [["1ª escolha","nitrofurantoína 100 mg VO 6/6h por 5 dias"],["ou","fosfomicina 3 g VO dose única (à noite, bexiga vazia)"],["2ª linha","cefadroxila 500 mg 12/12h por 5–7 dias · SMX-TMP 800/160 12/12h por 3 dias (se resistência local < 20%)"],["Sintomático","fenazopiridina 200 mg 8/8h por até 2 dias"]])+Pp("Urocultura não é necessária na cistite típica não complicada. Pedir se recorrência, falha ou atipia. Evitar quinolona na cistite simples."),
    pie: rx("Pielonefrite", [["Ambulatorial","ciprofloxacino 500 mg VO 12/12h por 7 dias (dose inicial de ceftriaxona 1 g EV/IM se disponível)"],["Alternativa","SMX-TMP 800/160 12/12h ou amoxicilina-clavulanato 875/125 12/12h por 7 dias, se sensível e boa resposta (IDSA 2025)"],["Internar se","sepse, vômitos, não tolera VO, obstrução, gestante, imunossupressão"],["Internado","ceftriaxona 1–2 g EV 1×/dia; sepse/risco de multirresistente: piperacilina-tazobactam 4,5 g 6/6h ou meropenem"]])+Pp("Sempre urocultura antes do ATB. USG se sepse, cólica, sem melhora em 48–72 h ou suspeita de obstrução (obstrução + infecção = desobstruir)."),
    hom: rx("ITU no homem", [["Afebril","nitrofurantoína 100 mg 6/6h ou SMX-TMP 12/12h por 7 dias"],["Febril / prostatite","ciprofloxacino 500 mg 12/12h por 7 dias (prostatite aguda: 2–4 semanas)"]])+Pp("Urocultura sempre. Toque retal delicado (sem massagem prostática)."),
    gest: rx("Gestante", [["Cistite / bacteriúria","cefalexina 500 mg 6/6h por 7 dias · fosfomicina 3 g dose única · nitrofurantoína 100 mg 6/6h 7 dias (evitar no termo)"],["Pielonefrite","internar: ceftriaxona 1 g EV 1×/dia"],["Evitar","quinolonas; SMX-TMP no 1º trimestre e no termo"]])+Pp("Rastrear e tratar bacteriúria assintomática na gestante. Urocultura de controle 1–2 semanas após.")
  };
  return pedBan(ped)+tipo+(t?body[t]:Object.values(body).join(""))+card("Não tratar",Pp("Bacteriúria assintomática (inclusive idoso e sonda vesical), exceto gestante e antes de procedimento urológico com sangramento de mucosa."))+
    links(["nitrofurantoina","fosfomicina","cefadroxila","smxtmp","cipro","cefalexina","ceftriaxonaev","fenazopiridina"])+REF("IDSA 2011/2025 (ITU complicada); EAU 2025; SBU/FEBRASGO.");
}

// ---------- DIARREIA ----------
function m_diar(K, ped){
  const grav = ["di_sang","di_febre","di_tox","di_imuno","di_6","di_idoso"].some(isOn);
  const aval = card("Avaliação", chk("di_sang","Disenteria (sangue/muco)")+chk("di_febre","Febre ≥ 38,5 °C")+chk("di_tox","Toxemia / desidratação grave")+chk("di_imuno","Imunossupressão")+chk("di_6","> 6 evacuações/dia ou > 7 dias")+chk("di_idoso","Idoso com comorbidade")+
    (grav?ban("w","Considerar coprocultura/exames e antibiótico empírico."):ban("ok","Maioria é viral e autolimitada: hidratação e sintomáticos, sem antibiótico.")));
  const hid = rx("Hidratação (adulto)", [["Sem desidratação","SRO à vontade após cada evacuação; dieta habitual"],["Desidratação leve/moderada","SRO 50–100 mL/kg em 4 h"+(K>0?` (${fmtN(50*K,0)}–${fmtN(100*K,0)} mL)`:"")],["Grave / vômitos incoercíveis","Ringer Lactato ou SF 20–30 mL/kg em 30 min, reavaliar"+(K>0?` (${fmtN(20*K,0)}–${fmtN(30*K,0)} mL)`:"")]]);
  const atb = rx("Antibiótico — se indicado", [["1ª escolha","azitromicina 500 mg VO 1×/dia por 3 dias (ou 1 g dose única)"],["Alternativa","ciprofloxacino 500 mg 12/12h por 3 dias (resistência crescente)"],["Giardíase","metronidazol 250 mg 8/8h por 5–7 dias ou secnidazol 2 g dose única"],["Amebíase invasiva","metronidazol 500–750 mg 8/8h por 7–10 dias"],["C. difficile (ATB recente)","vancomicina 125 mg VO 6/6h por 10 dias"]]);
  const sint = rx("Sintomáticos", [["Racecadotrila","100 mg VO 8/8h"],["Loperamida","4 mg, depois 2 mg após cada evacuação (máx 16 mg/dia) — <b>não usar</b> se disenteria/febre"],["Ondansetrona","4–8 mg se vômitos"],["Probiótico","opcional (Saccharomyces boulardii)"]]);
  return pedBan(ped)+aval+hid+atb+sint+links(["sro","racecadotrila","loperamida","azitro","cipro","metronidazol","secnidazol","ondansetrona","sboulardii"])+REF("ACG 2016 (diarreia aguda do adulto); IDSA 2017; OMS.");
}

// ---------- DENGUE / ARBOVIROSES ----------
function m_dengue(K, ped){
  const al = ["d_abd","d_vom","d_acum","d_hipot","d_hepat","d_sang","d_letar","d_ht","d_plq"];
  const choq = ["d_pulso","d_pc","d_tec","d_pa","d_ext"].some(isOn) || (ok(svn("pas"))&&svn("pas")<90);
  const alarme = al.some(isOn);
  const espec = ["d_laco","d_pele","d_gest","d_idade","d_comorb","d_social"].some(isOn);
  const g = choq?"D":alarme?"C":espec?"B":"A";
  const cls = card("Classificação (MS 2024)",
    Pp("<b>Choque / gravidade (Grupo D)</b>")+chk("d_pulso","Pulso rápido e fino")+chk("d_pc","PA convergente (PAS − PAD ≤ 20)")+chk("d_tec","Enchimento capilar > 2 s, extremidades frias")+chk("d_pa","Hipotensão")+chk("d_ext","Sangramento grave, disfunção de órgão")+
    Pp("<b>Sinais de alarme (Grupo C)</b>")+chk("d_abd","Dor abdominal intensa e contínua")+chk("d_vom","Vômitos persistentes")+chk("d_acum","Acúmulo de líquidos (ascite, derrame)")+chk("d_hipot","Hipotensão postural / lipotimia")+chk("d_hepat","Hepatomegalia > 2 cm")+chk("d_sang","Sangramento de mucosa")+chk("d_letar","Letargia / irritabilidade")+chk("d_ht","Aumento progressivo do hematócrito")+chk("d_plq","Queda abrupta de plaquetas")+
    Pp("<b>Grupo B</b>")+chk("d_laco","Prova do laço + ou sangramento de pele")+chk("d_gest","Gestante")+chk("d_idade","< 2 anos ou ≥ 65 anos")+chk("d_comorb","Comorbidade (HAS, DM, DPOC, DRC, hepatopatia, doença hematológica, autoimune)")+chk("d_social","Risco social")+
    `<div class="v">Grupo ${g} ${g==="D"?kc("e","UTI / sala vermelha"):g==="C"?kc("e","internação"):g==="B"?kc("w","observação + hemograma"):kc("ok","ambulatorial")}</div>`);
  let cond="";
  if(g==="A"||g==="B") cond = rx(g==="A"?"Grupo A — ambulatorial":"Grupo B — hemograma e hidratação oral até o resultado", [
    ["Hidratação oral", K>0?`60 mL/kg/dia = <b>${fmtN(60*K,0)} mL/dia</b> (1/3 SRO; 2/3 água, sucos, chás)`:"60 mL/kg/dia (1/3 SRO)"],
    ["Febre/dor","dipirona 1 g 6/6h ou paracetamol 750 mg 6/6h (máx 3 g/dia)"],
    ["Proibido","AAS, AINE, corticoide, IM"],
    ["Retorno","reavaliar no dia da defervescência (fase crítica) e imediatamente se sinal de alarme"],
    g==="B"?["Hemograma","Ht normal → conduta do Grupo A; Ht aumentado ou plaquetas < 100 mil → manter observação e reavaliar"]:null
  ]);
  else if(g==="C") cond = K>0 ? rx("Grupo C — internação, hidratação EV", [["Fase de expansão",`cristaloide 10 mL/kg na 1ª hora = <b>${fmtN(10*K,0)} mL</b>; repetir até 3 vezes conforme reavaliação clínica e Ht`],["Manutenção (melhora)",`25 mL/kg em 6 h = ${fmtN(25*K,0)} mL; depois 25 mL/kg em 8 h = ${fmtN(25*K,0)} mL`],["Sem melhora após 3 fases","conduzir como Grupo D"]]) : needKg(K);
  else cond = K>0 ? rx("Grupo D — choque", [["Expansão",`SF/RL 20 mL/kg em 20 min = <b>${fmtN(20*K,0)} mL</b>; até 3 vezes`],["Reavaliar a cada 15–30 min","Ht em 2 h; Ht em alta + choque persistente → albumina 0,5–1 g/kg; Ht em queda → investigar sangramento (concentrado de hemácias)"],["Persistência","drogas vasoativas, UTI"]]) : needKg(K);
  const outros = rx("Chikungunya e Zika", [["Chikungunya aguda","dipirona/paracetamol; AINE só após excluir dengue; <b>corticoide não</b> na fase aguda (apenas na fase subaguda/crônica)"],["Dor refratária","associar tramadol ou codeína; compressa fria"],["Zika","sintomáticos; gestante → notificar e acompanhamento pré-natal (USG)"]]);
  return pedBan(ped)+cls+cond+outros+card("Notificação",Pp("Todos os casos suspeitos são de notificação compulsória. Óbito e casos graves: notificação imediata."))+
    links(["dipirona","paracetamol","sro"])+REF("Ministério da Saúde — Dengue: diagnóstico e manejo clínico, adulto e criança, 6ª ed. 2024; MS — Chikungunya 2017.");
}

// ---------- LEPTOSPIROSE ----------
function m_lepto(K, ped){
  const grave = ["lp_ict","lp_oli","lp_hem","lp_disp","lp_hipot","lp_cons"].some(isOn);
  return pedBan(ped)+card("Suspeita", Pp("Febre, cefaleia e <b>mialgia em panturrilhas</b>, com exposição a enchente, lama, esgoto, roedores ou atividade de risco nos últimos 30 dias. Sufusão conjuntival é sugestiva.")+
    Pp("<b>Sinais de alerta (forma grave):</b>")+chk("lp_ict","Icterícia")+chk("lp_oli","Oligúria / alteração renal")+chk("lp_hem","Hemorragia (sobretudo pulmonar: hemoptise)")+chk("lp_disp","Dispneia, taquipneia")+chk("lp_hipot","Hipotensão")+chk("lp_cons","Alteração de consciência, arritmia, vômitos persistentes")+
    (grave?ban("e","Forma grave: internar (UTI se hemorragia pulmonar/IRA), hidratação, ATB EV, K sérico (IRA não oligúrica com hipocalemia)."):ban("ok","Sem sinais de alerta: tratamento ambulatorial e retorno em 24–72 h.")))+
    rx("Tratamento — iniciar sem esperar exame", [["Leve (VO, 5–7 dias)","doxiciclina 100 mg 12/12h · ou amoxicilina 500 mg 8/8h (gestante)"],["Grave (EV, 7 dias)","penicilina cristalina 1,5 milhão UI 6/6h · ou ceftriaxona 1–2 g/dia · ou ampicilina 1 g 6/6h"]])+
    rx("Quimioprofilaxia pós-exposição (enchente)", [["Exposição de alto risco","doxiciclina 200 mg VO dose única (SBI)"],["Exposição continuada","doxiciclina 200 mg VO 1×/semana enquanto durar"]])+
    card("Exames e notificação",Pp("Hemograma (plaquetopenia), ureia, creatinina, K (hipocalemia), CPK, TGO/TGP, bilirrubinas, gasometria, RX tórax. Sorologia/ELISA IgM após o 7º dia. Notificação compulsória."))+
    links(["doxi","amox","pencristalina","ceftriaxonaev"])+REF("Ministério da Saúde — Leptospirose: diagnóstico e manejo clínico 2014; Guia de Vigilância 2024; SBI.");
}

// ---------- IST / DIP ----------
function m_ist(K, ped){
  return pedBan(ped)+
    rx("Corrimento uretral / cervicite (gonococo + clamídia)", [["Esquema","ceftriaxona 500 mg IM dose única + azitromicina 1 g VO dose única"],["Alternativa p/ clamídia","doxiciclina 100 mg 12/12h por 7 dias"],["Parcerias","tratar todas dos últimos 60 dias"]])+
    rx("DIP (doença inflamatória pélvica)", [["Ambulatorial (14 dias)","ceftriaxona 500 mg IM dose única + doxiciclina 100 mg 12/12h + metronidazol 500 mg 12/12h"],["Internar se","abscesso tubo-ovariano, gestante, sem melhora em 72 h, vômitos, sepse, dúvida diagnóstica (apendicite)"],["Hospitalar","ceftriaxona 1 g EV/dia + doxiciclina + metronidazol (ou clindamicina + gentamicina)"],["DIU","não precisa retirar"]])+
    rx("Corrimento vaginal", [["Vaginose bacteriana","metronidazol 500 mg 12/12h por 7 dias (ou gel vaginal 5 noites)"],["Tricomoníase","metronidazol 500 mg 12/12h por 7 dias (tratar parceria)"],["Candidíase","fluconazol 150 mg dose única · ou miconazol creme 7 noites (gestante: só tópico)"]])+
    rx("Úlcera genital", [["Herpes 1º episódio","aciclovir 400 mg 8/8h por 7–10 dias (recorrência: 5 dias)"],["Sífilis (cancro duro)","penicilina benzatina 2,4 milhões UI IM dose única (1,2 em cada glúteo)"],["Cancro mole","azitromicina 1 g dose única"],["Úlcera sem diagnóstico","tratar sífilis + cancro mole; > 4 semanas: biópsia"]])+
    rx("Sífilis", [["Recente (< 1 ano)","benzatina 2,4 milhões UI IM dose única"],["Tardia ou indeterminada","benzatina 2,4 milhões UI IM 1×/semana por 3 semanas"],["Alérgico (não gestante)","doxiciclina 100 mg 12/12h 15 dias (recente) ou 30 dias (tardia)"],["Gestante","só penicilina (dessensibilizar se alérgica)"]])+
    card("Sempre",Pp("Testes rápidos de HIV, sífilis, hepatite B e C. Oferecer PrEP/PEP (PEP até 72 h da exposição). Notificar sífilis, HIV e hepatites. Preservativo e convocação de parcerias."))+
    links(["ceftriaxona","azitro","doxi","metronidazol","fluconazol","aciclovir","pbenz"])+REF("Ministério da Saúde — PCDT IST 2022.");
}

// ---------- PELE E PARTES MOLES ----------
function m_pele(K, ped){
  const nec = ["fn_dor","fn_crep","fn_bol","fn_tox","fn_anest","fn_rap"].some(isOn);
  return pedBan(ped)+card("Fasciite necrosante — não deixar passar", chk("fn_dor","Dor desproporcional ao exame")+chk("fn_rap","Progressão rápida (horas) apesar de ATB")+chk("fn_bol","Bolhas hemorrágicas, necrose, equimose")+chk("fn_crep","Crepitação / gás na imagem")+chk("fn_anest","Anestesia da pele")+chk("fn_tox","Toxemia, choque, IRA")+
    (nec?ban("e","Suspeita de fasciite: cirurgião AGORA (desbridamento) + piperacilina-tazobactam 4,5 g EV 6/6h + clindamicina 900 mg EV 8/8h + vancomicina. LRINEC baixo NÃO exclui."):""))+
    rx("Celulite / erisipela (não purulenta)", [["Leve (VO, 5–7 dias)","cefalexina 500 mg 6/6h · erisipela: amoxicilina 500 mg 8/8h ou penicilina"],["Alérgico","clindamicina 300–450 mg 8/8h"],["Moderada/grave (EV)","cefazolina 1–2 g 8/8h · oxacilina 2 g 4/4h · ceftriaxona 1–2 g/dia"],["Medidas","elevar o membro, demarcar a borda, tratar porta de entrada (tinha interdigital)"]])+
    rx("Abscesso / infecção purulenta", [["Base","<b>drenagem</b> (ATB sozinho não resolve)"],["ATB se","> 2 cm, celulite extensa, febre, imunossupressão, local difícil"],["Esquema (MRSA comunitário)","SMX-TMP 800/160 2 cp 12/12h (ou 1 cp) por 5–7 dias ± cefalexina"]])+
    rx("Mordedura (cão, gato, humana)", [["Profilaxia","amoxicilina-clavulanato 875/125 mg 12/12h por 3–5 dias (mão, face, profunda, gato, imunossupressão)"],["Alérgico","doxiciclina ou SMX-TMP + metronidazol"],["Sempre","lavar com água e sabão, avaliar raiva (protocolo MS) e tétano; evitar sutura primária em mão"]])+
    rx("Outras", [["Impetigo localizado","mupirocina 2% 8/8h por 5 dias"],["Impetigo extenso","cefalexina 500 mg 6/6h por 7 dias"],["Tétano (ferida suja)","vacina se < 3 doses ou última > 5 anos; imunoglobulina se < 3 doses/desconhecido"]])+
    links(["cefalexina","clinda","smxtmp","amoxclav","mupirocina","cefazolina","oxacilina","piptazo"])+REF("IDSA 2014 (pele e partes moles); Ministério da Saúde — Profilaxia da raiva 2024.");
}

// ---------- PAC ----------
function m_pac(K, ped){
  const v=fv(), ur=svn("ureia");
  const c = isOn("pc_conf")||(ok(v.gcs)&&v.gcs<15), u = ok(ur)?ur>50:null, r = ok(v.fr)?v.fr>=30:null, b = ok(v.pas)&&ok(v.pad)?(v.pas<90||v.pad<=60):null, a = ok(v.id)?v.id>=65:null;
  const crb = [c,r,b,a].filter(x=>x===true).length, curb = crb+(u?1:0);
  const crit = card("Gravidade — CURB-65",
    chk("pc_conf","Confusão mental (ou Glasgow < 15)", ok(v.gcs)?v.gcs<15:undefined)+grid(2,numF("ureia","Ureia mg/dL"))+chk("","Ureia > 50 mg/dL", u)+chk("","FR ≥ 30", r)+chk("","PAS < 90 ou PAD ≤ 60", b)+chk("","Idade ≥ 65", a)+
    `<div class="v">${ok(ur)?`CURB-65 ${curb}`:`CRB-65 ${crb}`} ${(ok(ur)?curb:crb)>=3?kc("e","grave · internar (avaliar UTI)"):(ok(ur)?curb:crb)===2?kc("w","internação / observação"):kc("ok","ambulatorial")}</div>`+
    Pp("Considerar também SpO₂ < 92%, comorbidade descompensada, multilobar e condição social. Critérios de PAC grave (ATS/IDSA): VM ou choque com vasopressor = UTI."));
  const atb = rx("Antibiótico", [
    ["Ambulatorial, sem comorbidade","amoxicilina 1 g VO 8/8h por 5 dias · ou azitromicina 500 mg/dia por 3 dias"],
    ["Ambulatorial com comorbidade/ATB recente","amoxicilina-clavulanato 875/125 12/12h + azitromicina 500 mg/dia · ou levofloxacino 750 mg/dia (5 dias)"],
    ["Internado (enfermaria)","ceftriaxona 1–2 g EV/dia + azitromicina 500 mg/dia (ou levofloxacino 750 mg)"],
    ["Grave / UTI","ceftriaxona 2 g/dia + azitromicina 500 mg/dia"],
    ["Risco de Pseudomonas/MRSA","piperacilina-tazobactam ou cefepima ± vancomicina/linezolida (se colonização prévia ou fatores de risco)"],
    ["Duração","mínimo 5 dias, afebril por 48 h e estável"]
  ]);
  const cort = card("Corticoide na PAC grave", Pp("<b>Hidrocortisona 200 mg/dia</b> (infusão contínua 10 mg/h ou 50 mg 6/6h) por 4 dias (8 dias se não melhorar), com redução gradual — PAC grave em UTI, iniciar em até 24 h (CAPE COD). Não usar em influenza, aspergilose ou PAC não grave."));
  return pedBan(ped)+crit+atb+cort+card("Exames",Pp("RX de tórax; hemograma, ureia/creatinina, PCR, gasometria se SpO₂ < 92%. Internados: hemoculturas e escarro antes do ATB (graves), antígeno urinário de pneumococo/Legionella, teste de influenza/COVID na sazonalidade (oseltamivir 75 mg 12/12h 5 dias se influenza)."))+
    links(["amox","amoxclav","azitro","levo","ceftriaxonaev","piptazo","hidrocortisonaev","oseltamivir"])+REF("ATS/IDSA 2019; SBPT 2018; Dequin NEJM 2023 (CAPE COD); ATS 2023 (corticoide na PAC).");
}

// ---------- SÍNDROME FEBRIL ----------
function m_febre(K, ped){
  const v=fv();
  const q = [ok(v.fr)?v.fr>=22:null, ok(v.pas)?v.pas<=100:null, ok(v.gcs)?v.gcs<15:null].filter(x=>x===true).length;
  return pedBan(ped)+card("Sepse em primeiro lugar", Pp(`Sinais vitais do topo: ${q} de 3 sinais de alerta (FR ≥ 22, PAS ≤ 100, Glasgow < 15). qSOFA não serve como triagem isolada — use o quadro <b>Sepse / choque séptico</b> se houver disfunção orgânica.`))+
    rx("Febre aguda sem foco — o que pensar", [["Dengue/arboviroses","sazonalidade, mialgia, cefaleia retro-orbitária, exantema → tela Dengue"],["Leptospirose","enchente, mialgia de panturrilha → tela Leptospirose"],["Malária","viagem à Amazônia/África nos últimos 30 dias → gota espessa urgente"],["Febre maculosa","carrapato, áreas rurais, exantema palmo-plantar → doxiciclina 100 mg 12/12h empírica"],["Endocardite","sopro novo, usuário de droga EV, prótese → 3 hemoculturas"],["ITU alta, abscesso, pneumonia","exame físico completo, EAS, RX"],["Neutropenia febril","quimioterapia recente: ATB EV em até 1 h (cefepima 2 g 8/8h)"]])+
    card("Na UPA",Pp("Hemograma, PCR, EAS/urocultura, RX de tórax; hemoculturas se sinais de sepse. Antitérmico: dipirona 1 g ou paracetamol 750 mg. Evitar AINE/AAS até excluir dengue."))+
    REF("SSC 2026; Ministério da Saúde — Guia de Vigilância 2024; IDSA (neutropenia febril).");
}

// ===== EMERGÊNCIAS GASTRO / ABDOME (adulto) =====

// ---------- HDA ----------
function m_hda(K, ped){
  const v=fv(), ur=svn("ureia"), hb=svn("hb"), sx=sv("sexo");
  const pUr = !ok(ur)?0: ur>=150?6: ur>=60?4: ur>=48?3: ur>=39?2:0;
  const pHb = !ok(hb)||!sx?0: sx==="m"?(hb<10?6:hb<12?3:hb<13?1:0):(hb<10?6:hb<12?1:0);
  const pPa = !ok(v.pas)?0: v.pas<90?3: v.pas<100?2: v.pas<110?1:0;
  const gbs = pUr+pHb+pPa+(ok(v.fc)&&v.fc>=100?1:0)+(isOn("gb_mel")?1:0)+(isOn("gb_sin")?2:0)+(isOn("gb_hep")?2:0)+(isOn("gb_ic")?2:0);
  const falt = !ok(ur)||!ok(hb)||!sx||!ok(v.pas);
  const gb = card("Glasgow-Blatchford", grid(2, numF("ureia","Ureia mg/dL")+numF("hb","Hb g/dL"))+seg("sexo",[["m","Masculino"],["f","Feminino"]])+
    tbl([["Ureia",pUr],["Hemoglobina",pHb],["PAS",pPa],["FC ≥ 100",ok(v.fc)&&v.fc>=100?1:0]])+
    chk("gb_mel","Melena (1)")+chk("gb_sin","Síncope (2)")+chk("gb_hep","Hepatopatia (2)")+chk("gb_ic","Insuficiência cardíaca (2)")+
    `<div class="v">GBS ${gbs} ${gbs<=1?kc("ok","≤ 1 · alta e EDA ambulatorial"):gbs>=7?kc("e","alto risco · EDA em ≤ 24 h, considerar ≤ 12 h"):kc("w","internar, EDA em ≤ 24 h")}</div>`+
    (falt?Pp("Preencha ureia, Hb, sexo e PAS para o escore completo."):""));
  const cirr = isOn("hd_cirr");
  const trat = rx("Conduta", [
    ["Ressuscitação","2 acessos calibrosos, cristaloide em alíquotas; evitar hiper-hidratação"],
    ["Transfusão (restritiva)","Hb < 7 → alvo 7–9 · coronariopata: Hb < 8 → alvo ≥ 10 · instabilidade/sangramento maciço: transfundir sem esperar Hb"],
    ["IBP","omeprazol 80 mg EV bolus, depois 40 mg EV 12/12h (ou 8 mg/h) até a EDA"],
    ["Pró-cinético","eritromicina 250 mg EV 30–120 min antes da EDA (melhora a visualização)"],
    ["Ácido tranexâmico","<b>não usar de rotina</b> (HALT-IT: sem benefício, mais trombose; estudos observacionais de 2026 não mudaram as diretrizes)"],
    ["Anticoagulado","varfarina com sangramento grave → CCP + vitamina K 10 mg EV; DOAC → suspender, antídoto se ameaça à vida"],
    ["Antiagregante","AAS em prevenção secundária: manter ou reiniciar logo após hemostasia"]
  ]);
  const vz = card("Cirrótico / suspeita de varizes", chk("hd_cirr","Cirrose ou hipertensão portal conhecida")+
    (cirr?tbl([["Vasoativo (já na admissão)","terlipressina 2 mg EV 4/4h (1 mg se < 50 kg) por 2–5 dias · ou octreotide 50 mcg bolus + 50 mcg/h"],["Antibiótico","ceftriaxona 1 g EV 1×/dia por até 7 dias"],["Transfusão","alvo Hb 7–8 (excesso aumenta a pressão portal)"],["EDA","em ≤ 12 h — ligadura elástica"],["Encefalopatia","lactulose 20–30 mL 8/8h"],["Refratário","balão de Sengstaken-Blakemore como ponte; TIPS"]]):Pp("Marque se cirrótico para ver o protocolo de varizes.")));
  return pedBan(ped)+gb+trat+vz+links(["omeprazol","pantoprazol","ceftriaxonaev","lactulose"])+REF("ESGE 2021 (HDA não varicosa); ACG 2021; Baveno VII 2022; HALT-IT (Lancet 2020).");
}

// ---------- HDB ----------
function m_hdb(K, ped){
  const v=fv(), hb=svn("hb"), sx=sv("sexo");
  const pId = !ok(v.id)?0: v.id>=70?2: v.id>=40?1:0;
  const pFc = !ok(v.fc)?0: v.fc>=110?3: v.fc>=90?2: v.fc>=70?1:0;
  const pPa = !ok(v.pas)?0: v.pas<90?5: v.pas<120?4: v.pas<130?3: v.pas<160?2:0;
  const pHb = !ok(hb)?0: hb<7?22: hb<9?17: hb<11?13: hb<13?8: hb<16?4:0;
  const oak = pId+(sx==="m"?1:0)+(isOn("ok_prev")?1:0)+(isOn("ok_tr")?1:0)+pFc+pPa+pHb;
  const falt = !ok(hb)||!sx||!ok(v.pas)||!ok(v.fc)||!ok(v.id);
  return pedBan(ped)+card("Escore de Oakland", grid(2, numF("hb","Hb g/dL"))+seg("sexo",[["m","Masculino"],["f","Feminino"]])+
    chk("ok_prev","Internação prévia por HDB (1)")+chk("ok_tr","Sangue ao toque retal (1)")+
    tbl([["Idade",pId],["Sexo masculino",sx==="m"?1:0],["FC",pFc],["PAS",pPa],["Hemoglobina",pHb]])+
    `<div class="v">Oakland ${oak} ${oak<=8?kc("ok","≤ 8 · alta segura, colonoscopia ambulatorial"):kc("w","> 8 · internar")}</div>`+
    (falt?Pp("Preencha idade, FC, PAS, Hb e sexo."):""))+
    rx("Conduta", [["Instável (IC > 1)","angio-TC antes da colonoscopia; 10–15% das HDB graves são altas → EDA se instável ou ureia elevada"],["Estável","colonoscopia após preparo, internado ou ambulatorial (Oakland)"],["Transfusão","Hb < 7 (cardiopata < 8)"],["Causas","doença diverticular, angiodisplasia, hemorroidas, colite isquêmica, neoplasia, pós-polipectomia"]])+
    REF("Oakland 2017 (Lancet Gastroenterol Hepatol); BSG 2019; ACG 2023 (HDB).");
}

// ---------- PANCREATITE ----------
function m_panc(K, ped){
  const v=fv(), ur=svn("ureia");
  const sirs = [ok(v.t)?(v.t>38||v.t<36):null, ok(v.fc)?v.fc>90:null, ok(v.fr)?v.fr>20:null, isOn("pn_leuco")].filter(x=>x===true).length;
  const bisap = (ok(ur)&&ur>53?1:0)+(isOn("pn_ment")||(ok(v.gcs)&&v.gcs<15)?1:0)+(sirs>=2?1:0)+(ok(v.id)&&v.id>60?1:0)+(isOn("pn_derr")?1:0);
  const hipov = isOn("pn_hipo") || (ok(v.pas)&&v.pas<90);
  const dx = card("Diagnóstico (2 de 3)", Pp("Dor epigástrica típica (em faixa) · lipase ou amilase ≥ 3× o limite · imagem compatível. TC só se dúvida diagnóstica ou sem melhora em 72 h."));
  const sev = card("BISAP", grid(2,numF("ureia","Ureia mg/dL"))+chk("","Ureia > 53 mg/dL (BUN > 25)", ok(ur)?ur>53:null)+chk("pn_ment","Alteração do estado mental", ok(v.gcs)?v.gcs<15:undefined)+chk("pn_leuco","Leucócitos > 12.000 ou < 4.000 (para SIRS)")+chk("","SIRS (≥ 2 critérios)", sirs>=2)+chk("","Idade > 60", ok(v.id)?v.id>60:null)+chk("pn_derr","Derrame pleural")+
    `<div class="v">BISAP ${bisap} ${bisap>=3?kc("e","alto risco de gravidade/mortalidade"):kc("ok","baixo risco")}</div>`+
    Pp("Atlanta revisada: leve (sem falência), moderadamente grave (falência < 48 h ou complicação local), grave (falência orgânica > 48 h)."));
  const flu = card("Hidratação — WATERFALL", chk("pn_hipo","Hipovolemia (hipotensão, taquicardia, oligúria)", (ok(v.pas)&&v.pas<90)?true:undefined)+
    (K>0?tbl([hipov?["Bolus",`Ringer Lactato 10 mL/kg = <b>${fmtN(10*K,0)} mL</b> em 1–2 h`]:["Bolus","não fazer sem hipovolemia"],["Manutenção",`RL 1,5 mL/kg/h = <b>${fmtN(r1(1.5*K))} mL/h</b>`],["Reavaliar","3, 12, 24, 48 e 72 h (sobrecarga hídrica → reduzir)"],["Parar","em 24–48 h se tolerar dieta oral"]]):needKg(K))+
    Pp("Ressuscitação agressiva (20 mL/kg + 3 mL/kg/h) aumentou a sobrecarga sem melhorar o desfecho."));
  const out = rx("Demais medidas", [["Analgesia","dipirona + opioide (morfina/tramadol) — opioide é seguro"],["Dieta","oral precoce (24–48 h), conforme tolerância; não precisa esperar a lipase normalizar"],["Antibiótico","não usar profilático; só se infecção (colangite, necrose infectada)"],["CPRE","em 24 h só se colangite associada"],["Biliar","colecistectomia na mesma internação (formas leves)"],["Etiologia","USG abdome (cálculo), triglicerídeos (> 1.000), cálcio, álcool, fármacos"]]);
  return pedBan(ped)+dx+sev+flu+out+REF("de-Madaria NEJM 2022 (WATERFALL); AGA 2018; ACG 2024; Atlanta revisada 2012.");
}

// ---------- COLECISTITE / COLANGITE ----------
function m_vesic(K, ped){
  const v=fv();
  const A = isOn("tk_mur")||isOn("tk_dor"), B = isOn("tk_febre")||isOn("tk_lab")||(ok(v.t)&&v.t>38), C = isOn("tk_img");
  const g3 = ["tk_cv","tk_neu","tk_resp","tk_ren","tk_hep","tk_hem"].some(isOn) || (ok(v.pas)&&v.pas<90);
  const g2 = ["tk_leu","tk_massa","tk_72","tk_loc"].some(isOn);
  const grau = g3?"III":g2?"II":"I";
  return pedBan(ped)+card("Colecistite — Tóquio 2018", chk("tk_mur","A · Sinal de Murphy")+chk("tk_dor","A · Dor/massa/defesa em QSD")+chk("tk_febre","B · Febre")+chk("tk_lab","B · PCR ou leucócitos elevados")+chk("tk_img","C · Imagem (USG: parede > 4 mm, líquido perivesicular, Murphy ultrassonográfico)")+
    `<div class="v">${A&&B&&C?kc("e","Diagnóstico definitivo"):A&&B?kc("w","Suspeita (A + B)"):kc("ok","Critérios insuficientes")}</div>`+
    Pp("<b>Grau III (disfunção orgânica)</b>")+chk("tk_cv","Hipotensão com vasopressor")+chk("tk_neu","Alteração de consciência")+chk("tk_resp","P/F < 300")+chk("tk_ren","Oligúria / creatinina > 2")+chk("tk_hep","INR > 1,5")+chk("tk_hem","Plaquetas < 100.000")+
    Pp("<b>Grau II</b>")+chk("tk_leu","Leucócitos > 18.000")+chk("tk_massa","Massa palpável em QSD")+chk("tk_72","Sintomas > 72 h")+chk("tk_loc","Inflamação local importante (gangrena, abscesso, enfisematosa)")+
    `<div class="v">Grau ${grau}</div>`)+
    rx("Tratamento", [["Todos","dieta zero, hidratação, analgesia (dipirona, opioide, AINE se função renal normal), cirurgião"],["Grau I–II (comunitária)","ceftriaxona 1–2 g/dia + metronidazol 500 mg 8/8h · ou amoxicilina-clavulanato EV"],["Grau III / associada a cuidados de saúde","piperacilina-tazobactam 4,5 g 6/6h"],["Cirurgia","colecistectomia precoce (≤ 72 h–7 dias) se condição clínica permitir; grau III/alto risco: drenagem (colecistostomia)"]])+
    card("Colangite", Pp("Tríade de Charcot: febre + icterícia + dor em QSD (Reynolds: + hipotensão + confusão). Hemocultura, ATB EV (mesmos esquemas) e <b>drenagem biliar</b> (CPRE) — urgente se grave (≤ 24 h), em 24–48 h se moderada."))+
    links(["ceftriaxonaev","metronidazol","piptazo","dipirona"])+REF("Tokyo Guidelines 2018 (TG18); WSES 2020.");
}

// ---------- DIVERTICULITE ----------
function m_diver(K, ped){
  const comp = ["dv_abs","dv_perf","dv_obs","dv_fist"].some(isOn);
  const risco = ["dv_imuno","dv_sepse","dv_comorb","dv_vo","dv_idoso"].some(isOn);
  return pedBan(ped)+card("Classificação", chk("dv_abs","Abscesso")+chk("dv_perf","Perfuração / peritonite")+chk("dv_obs","Obstrução")+chk("dv_fist","Fístula")+
    Pp("<b>Fatores para ATB / internação</b>")+chk("dv_imuno","Imunossupressão")+chk("dv_sepse","Sepse / febre alta, leucocitose importante")+chk("dv_comorb","Comorbidade grave / gestante")+chk("dv_vo","Não tolera VO ou dor refratária")+chk("dv_idoso","Idoso frágil")+
    (comp?ban("e","Complicada: internar, ATB EV, cirurgia. Abscesso ≥ 3–4 cm → drenagem percutânea; perfuração com peritonite → cirurgia de urgência."):risco?ban("w","Não complicada com fator de risco: ATB (VO ou EV)."):ban("ok","Não complicada, imunocompetente, sem fator de risco: pode ser tratada <b>sem antibiótico</b> (dieta líquida, analgesia, reavaliação em 2–3 dias).")))+
    rx("Antibiótico quando indicado (4–7 dias)", [["VO","amoxicilina-clavulanato 875/125 12/12h · ou ciprofloxacino 500 mg 12/12h + metronidazol 500 mg 8/8h"],["EV","ceftriaxona 1–2 g/dia + metronidazol 500 mg 8/8h · grave: piperacilina-tazobactam"]])+
    card("Diagnóstico e seguimento",Pp("TC de abdome com contraste confirma e classifica (Hinchey). Colonoscopia 6–8 semanas após o primeiro episódio complicado ou se não houver colonoscopia recente."))+
    links(["amoxclav","cipro","metronidazol","ceftriaxonaev"])+REF("AGA 2021; ASCRS 2020; WSES 2020; DIABOLO/AVOD.");
}

// ---------- APENDICITE ----------
function m_apend(K, ped){
  const v=fv();
  const t = ok(v.t)?v.t>=37.3:null;
  const s = (isOn("al_mig")?1:0)+(isOn("al_anor")?1:0)+(isOn("al_nv")?1:0)+(isOn("al_fid")?2:0)+(isOn("al_desc")?1:0)+(t||isOn("al_feb")?1:0)+(isOn("al_leu")?2:0)+(isOn("al_desv")?1:0);
  return pedBan(ped)+card("Escore de Alvarado", chk("al_mig","Dor migratória para FID (1)")+chk("al_anor","Anorexia (1)")+chk("al_nv","Náuseas/vômitos (1)")+chk("al_fid","Dor à palpação em FID (2)")+chk("al_desc","Descompressão brusca dolorosa (1)")+chk("","Temperatura ≥ 37,3 °C (1)", t)+(t===null?chk("al_feb","Temperatura ≥ 37,3 °C (1)"):"")+chk("al_leu","Leucocitose > 10.000 (2)")+chk("al_desv","Desvio à esquerda (1)")+
    `<div class="v">Alvarado ${s} ${s>=7?kc("e","alta probabilidade · cirurgião"):s>=4?kc("w","intermediária · imagem (USG/TC)"):kc("ok","baixa · observar/reavaliar")}</div>`)+
    rx("Conduta", [["Imagem","USG (jovem, gestante, magro) · TC com contraste (adulto, dúvida)"],["Mulher em idade fértil","β-hCG sempre; USG transvaginal (torção, gestação ectópica, DIP)"],["Analgesia","não mascara o diagnóstico — dar opioide/dipirona"],["ATB pré-operatório","cefazolina 2 g + metronidazol 500 mg (ou ceftriaxona + metronidazol)"],["Tratamento","apendicectomia; ATB isolado é opção em casos selecionados não complicados (CODA)"]])+
    links(["dipirona","ceftriaxonaev","metronidazol","cefazolina"])+REF("Alvarado 1986; WSES 2020 (Jerusalem); CODA NEJM 2020.");
}

// ---------- OBSTRUÇÃO ----------
function m_obst(K, ped){
  const estr = ["ob_febre","ob_dor","ob_peri","ob_lac","ob_tq"].some(isOn);
  return pedBan(ped)+card("Sinais de sofrimento de alça (estrangulamento)", chk("ob_dor","Dor contínua e intensa (não mais em cólica)")+chk("ob_peri","Peritonite / defesa")+chk("ob_febre","Febre, leucocitose")+chk("ob_tq","Taquicardia, hipotensão")+chk("ob_lac","Lactato elevado, acidose")+
    (estr?ban("e","Suspeita de estrangulamento: cirurgia de urgência."):Pp("Sem sinais de sofrimento: tratamento conservador inicial é possível (aderências).")))+
    rx("Conduta", [["Jejum + SNG aberta","descompressão (vômitos, distensão)"],["Hidratação","cristaloide; corrigir K, Mg e Na"],["Sonda vesical","controle de diurese"],["Imagem","RX (níveis hidroaéreos) e TC com contraste (local, causa, sofrimento)"],["Contraste hidrossolúvel (gastrografina)","diagnóstico/terapêutico na brida — se não chega ao cólon em 24 h, cirurgia"],["Analgesia/antiemético","dipirona, opioide, ondansetrona; evitar metoclopramida (pró-cinético)"]])+
    card("Causas",Pp("Delgado: bridas (60%), hérnias (examinar as regiões inguinais e umbilical!), neoplasia. Cólon: neoplasia, volvo de sigmoide (descompressão endoscópica), fecaloma. Pseudo-obstrução (Ogilvie): neostigmina se ceco > 10–12 cm."))+
    REF("Bologna Guidelines 2017 (WSES); ATLS.");
}

// ---------- DOR ABDOMINAL ----------
function m_dorabd(K, ped){
  return pedBan(ped)+card("Não deixar passar", tbl([["Idoso + dor desproporcional ao exame + FA","isquemia mesentérica → lactato, angio-TC"],["> 50 anos, dor lombar/abdominal + hipotensão","aneurisma de aorta roto → USG à beira-leito"],["Epigastralgia em diabético/idoso","IAM inferior → ECG"],["Mulher em idade fértil","gestação ectópica → β-hCG"],["Dor + vômitos + distensão","obstrução"],["Peritonite / pneumoperitônio","cirurgião"],["Cetoacidose","glicemia capilar"]]))+
    rx("Exames conforme a hipótese", [["Laboratório","hemograma, PCR, lipase, função renal/hepática, EAS, β-hCG, lactato"],["Imagem","USG (biliar, ginecológica, renal); TC com contraste (idoso, dúvida, abdome agudo)"],["RX","abdome agudo (obstrução, pneumoperitônio)"]])+
    rx("Sintomáticos na UPA", [["Dipirona","1 g EV"],["Escopolamina + dipirona","1 ampola EV (cólica)"],["Cetoprofeno","100 mg EV (cólica renal, sem contraindicação)"],["Opioide","morfina 2–4 mg EV / tramadol 50–100 mg — analgesia não atrasa o diagnóstico"],["Antiemético","ondansetrona 4–8 mg EV ou bromoprida 10 mg EV"],["IBP","omeprazol 40 mg EV (dispepsia)"]])+
    links(["dipirona","buscocomp","cetoprofeno","morfina","tramadol","ondansetrona","bromoprida","omeprazol"])+REF("ACR Appropriateness Criteria; WSES; ACEP.");
}

// ===== TRAUMA (adulto) — ATLS 11ª ed. =====
["tinit","tce","trm","torax","abdpel","afog"].forEach(k=>NOKG.add(k));

// ---------- ATENDIMENTO INICIAL + CHOQUE HEMORRÁGICO ----------
function m_tchoque(K, ped){
  const v=fv(), I=emIdx(), be=svn("be");
  const lvl = (()=>{ let s=0;
    if(ok(v.fc)) s=Math.max(s, v.fc>120?3:v.fc>100?2:0);
    if(ok(v.pas)) s=Math.max(s, v.pas<90?3:0);
    if(ok(be)) s=Math.max(s, be<=-10?3:be<=-6?2:be<=-2?1:0);
    if(ok(v.gcs)) s=Math.max(s, v.gcs<=12?2:0);
    return s; })();
  const nomes=["Menor","Menor","Moderada","Maior"], cl=["ok","ok","w","e"];
  const tab = card("Gravidade da hemorragia (ATLS 11 — Tabela 6-2)", grid(2,numF("be","Déficit de base"))+
    `<table><tr><td></td><td>Menor</td><td>Menor+</td><td>Moderada</td><td>Maior</td></tr>
    <tr><td>FC</td><td>=</td><td>= / ↑</td><td>> 100</td><td>> 120</td></tr><tr><td>PAS</td><td>=</td><td>=</td><td>= / ↓</td><td>< 90</td></tr>
    <tr><td>Pressão de pulso</td><td>=</td><td>↓</td><td>↓</td><td>↓</td></tr><tr><td>Consciência</td><td>=</td><td>=</td><td>↓</td><td>↓↓</td></tr>
    <tr><td>Déficit de base</td><td>0 a −2</td><td>−2 a −6</td><td>−6 a −10</td><td>≤ −10</td></tr><tr><td>Hemocomponentes</td><td>improvável</td><td>possível</td><td>provável</td><td>transfusão maciça</td></tr></table>`+
    ((ok(v.fc)||ok(v.pas)||ok(be))?`<div class="v">${kc(cl[lvl],"Hemorragia "+nomes[lvl].toLowerCase())} ${I.ic!=null?kc(I.ic>1?"e":I.ic>0.9?"w":"ok",`IC ${fmtN(I.ic,2)}`):""}</div>`:"")+
    Pp("A resposta à reposição (rápida, transitória ou mínima) depende de sangramento contínuo, não de um volume perdido. IC > 1 sugere necessidade de transfusão."));
  const xabc = rx("xABCDE", [["x","hemorragia externa exsanguinante: compressão direta, torniquete 5–8 cm acima da lesão (fora de articulação, direto na pele, anotar a hora; até 2 h), couro cabeludo"],["A","via aérea + restrição de movimento da coluna cervical (estabilização manual em linha, sem tração)"],["B","SpO₂ 94–98%; pneumotórax hipertensivo, aberto, hemotórax maciço, tórax instável"],["C","2 acessos calibrosos/IO, FAST, pelve (1 vez), ossos longos; fontes: tórax, abdome, pelve, ossos longos, externo"],["D","Glasgow, pupilas, glicemia"],["E","expor tudo, rolamento em bloco, prevenir hipotermia (cobrir, fluidos aquecidos)"]]);
  const rep = card("Reposição", tbl([
    ["Cristaloide","no máximo 1 L (250–500 mL por vez) — evitar excesso"],
    ["Hemocomponentes","sangue total ou CH:plasma:plaquetas <b>1:1:1</b> o quanto antes"],
    ["Hipotensão permissiva","PAS ~90 (pulso radial e consciência preservados), alíquotas de 100–200 mL"],
    ["TCE / TRM / hipertenso","PAS ≥ 110"],
    ["Ácido tranexâmico (≤ 3 h)","1 g em 10 min + 1 g em 8 h <b>ou</b> 2 g em dose única (ATLS 11). Após 3 h: não"],
    ["Cálcio (diamante letal)","Ca iônico < 1,1 ou transfusão maciça: gluconato de cálcio 10% 20–30 mL EV (ou cloreto 10% 10 mL)"],
    ["Anticoagulado","reverter: CCP + vitamina K (varfarina); idarucizumabe (dabigatrana); CCP/andexanet (anti-Xa)"]
  ])+Pp("Diamante letal: hipotermia, acidose, coagulopatia e hipocalcemia. Controle definitivo do sangramento (cirurgia/angiografia) é o tratamento."));
  const naoh = rx("Choque não hemorrágico", [["Obstrutivo","pneumotórax hipertensivo, tamponamento (tríade de Beck → pericardiocentese/toracotomia)"],["Cardiogênico","contusão miocárdica (ECG, troponina)"],["Neurogênico","TRM alto: hipotensão + bradicardia, pele quente → volume, noradrenalina, atropina"]]);
  return pedBan(ped)+tab+xabc+rep+naoh+links(["noradrenalina","gluconatoca"])+REF("ATLS 11ª ed. (2025); CRASH-2 (Lancet 2010); Wray 2021 (diamante letal).");
}

// ---------- TÓRAX ----------
function m_torax(K, ped){
  return pedBan(ped)+rx("Lesões que ameaçam a vida — conduta imediata", [
    ["Pneumotórax hipertensivo","MV abolido, hipertimpanismo, hipotensão, turgência jugular, desvio de traqueia → <b>descompressão</b> com cateter ≥ 14G no 5º EIC entre as linhas axilares média e anterior, ou no 2º EIC na linha hemiclavicular; ou toracostomia digital → dreno"],
    ["Pneumotórax aberto","curativo de 3 pontas → dreno de tórax (longe da ferida)"],
    ["Hemotórax maciço","macicez, MV abolido, choque → reposição + dreno (28–32 Fr); toracotomia guiada pela instabilidade (antes: > 1.500 mL ou > 200 mL/h por 2–4 h)"],
    ["Tamponamento","tríade de Beck (hipotensão, bulhas abafadas, turgência jugular), FAST → pericardiocentese subxifoide como ponte; toracotomia"],
    ["Tórax instável + contusão","≥ 2 costelas fraturadas em ≥ 2 pontos → O₂, analgesia potente (incluir bloqueio), balanço hídrico, VNI/IOT se SpO₂ < 90%"],
    ["Lesão de via aérea","hemoptise, enfisema subcutâneo, fuga aérea persistente no dreno → IOT seletiva + cirurgia"]
  ])+rx("Outras", [["Pneumotórax simples","pequeno e assintomático (< 3,5 cm na TC): observar; sintomático ou VM: drenar"],["Fratura de esterno / 1º–2º arcos","alta energia: pesquisar lesão de grandes vasos e cardíaca"],["9º–12º arcos","pesquisar fígado, baço, rim e diafragma"],["Contusão miocárdica","ECG e troponina; arritmia → monitorizar 24 h"],["Analgesia","dipirona + opioide (morfina 2–5 mg EV) ± AINE; fisioterapia respiratória"]])+
    REF("ATLS 11ª ed. — Cap. 5 (Ventilação).");
}

// ---------- ABDOME E PELVE ----------
function m_abdpel(K, ped){
  return pedBan(ped)+rx("Avaliação", [["Mecanismo","vísceras maciças/vasos: sangram cedo · vísceras ocas: peritonite tardia · retroperitônio: silencioso"],["Exame","inspeção completa com rolamento em bloco (períneo, glúteos, meato), palpação seriada"],["Pelve","testar a estabilidade <b>uma única vez</b>; não testar se rotação do membro, sangue no meato, hematoma perineal"],["Instável + FAST positivo","laparotomia"],["Instável + FAST negativo","buscar outra fonte (tórax, pelve, ossos longos, externo); LPD se dúvida"],["Estável","TC com contraste"]])+
    rx("Pelve instável com choque", [["Cinta pélvica","na altura dos <b>trocânteres maiores</b>, rotação interna dos membros"],["Reposição","1:1:1 + ácido tranexâmico"],["Controle","angioembolização, packing pré-peritoneal ou fixação externa"],["Uretra","sangue no meato: não passar sonda vesical antes de uretrografia"]])+
    rx("Indicações de laparotomia", [["Choque + FAST positivo",""],["Peritonite",""],["Evisceração / FAF com instabilidade",""],["Pneumoperitônio, ruptura diafragmática",""]].map(([a])=>[a,"✓"]))+
    REF("ATLS 11ª ed. — Cap. 7.");
}

// ---------- TCE ----------
function m_tce(K, ped){
  const v=fv(), g=v.gcs;
  const cls = ok(g)?(g<=8?["e","TCE grave (3–8): IOT"]:g<=12?["w","TCE moderado (9–12)"]:["ok","TCE leve (13–15)"]):null;
  const canAlto = ["ct_gcs2","ct_frat","ct_base","ct_vom","ct_65"].some(isOn), canMed = ["ct_amn","ct_mec"].some(isOn);
  const cct = card("Canadian CT Head Rule (Glasgow 13–15 com PCI, amnésia ou desorientação)",
    Pp("<b>Alto risco (neurocirurgia)</b>")+chk("ct_gcs2","Glasgow < 15 após 2 h")+chk("ct_frat","Suspeita de fratura aberta ou com afundamento")+chk("ct_base","Sinais de fratura de base (hemotímpano, olhos de guaxinim, Battle, otorreia/rinorreia de líquor)")+chk("ct_vom","≥ 2 episódios de vômito")+chk("ct_65","Idade ≥ 65 anos")+
    Pp("<b>Médio risco (lesão na TC)</b>")+chk("ct_amn","Amnésia retrógrada ≥ 30 min")+chk("ct_mec","Mecanismo perigoso (atropelamento, ejeção, queda > 1 m ou 5 degraus)")+
    `<div class="v">${canAlto||canMed?kc("e","TC de crânio indicada"):kc("ok","TC não necessária pela regra")}</div>`+
    Pp("Não se aplica a: anticoagulados/coagulopatia (TC sempre), < 16 anos, convulsão pós-trauma, déficit focal, trauma penetrante."));
  const metas = rx("Evitar lesão secundária (BTF 2023)", [["SpO₂","> 90% (alvo ≥ 94%); evitar hipóxia"],["PAS","≥ 110 mmHg (≥ 100 entre 50–69 anos); evitar qualquer hipotensão"],["Ventilação","normocapnia: EtCO₂ 35–40 (PaCO₂ 35–45); hiperventilar só na herniação"],["Glicemia","80–180; tratar hipoglicemia"],["Cabeça","cabeceira 30°, alinhada; colar sem apertar jugulares"],["Temperatura","evitar febre"]]);
  const hic = card("Herniação (anisocoria, postura em extensão, queda de Glasgow ≥ 2)", tbl([["Manitol 20%", K>0?`1 g/kg = ${fmtN(K,0)} g = <b>${fmtN(5*K,0)} mL</b> em 15–20 min`:"0,5–1 g/kg"],["ou SF 3%","250 mL em 15–20 min (ou NaCl 20% 30 mL)"],["Ponte","hiperventilação breve (PaCO₂ 30–35)"],["Neurocirurgia","imediata"]]));
  const txa = card("Ácido tranexâmico no TCE (CRASH-3)", Pp("TCE leve a moderado (Glasgow 9–15) com sangramento na TC ou suspeita, em até <b>3 h</b>: 1 g EV em 10 min + 1 g em 8 h. Benefício maior quanto mais cedo; sem benefício no Glasgow ≤ 8 com pupilas arreativas."));
  const out = rx("Outras medidas", [["Anticonvulsivante","profilaxia por 7 dias no TCE grave (levetiracetam 500–1.000 mg 12/12h ou fenitoína)"],["Anticoagulado","reverter imediatamente se sangramento"],["Corticoide","não usar no TCE (CRASH)"],["Alta (TCE leve, TC normal ou sem indicação)","acompanhante 24 h, orientar sinais de alarme: vômitos, sonolência, cefaleia progressiva, convulsão, déficit"]]);
  return pedBan(ped)+(cls?`<div class="banner ${cls[0]}">${cls[1]} — Glasgow do topo: ${g}</div>`:Pp("Preencha o Glasgow no topo (ou use Neurológicas › Rebaixamento)."))+cct+metas+hic+txa+out+links(["manitol","levetiracetamev"])+
    REF("Brain Trauma Foundation 2023 (pré-hospitalar, 3ª ed.); Stiell 2001 (Canadian CT Head); CRASH-3 (Lancet 2019); ATLS 11.");
}

// ---------- TRM ----------
function m_trm(K, ped){
  const nx = ["nx_dor","nx_neuro","nx_cons","nx_intox","nx_dist"].some(isOn);
  return pedBan(ped)+card("NEXUS — dispensa imagem da coluna cervical se TODOS ausentes", chk("nx_dor","Dor à palpação da linha média posterior")+chk("nx_neuro","Déficit neurológico focal")+chk("nx_cons","Alteração de consciência")+chk("nx_intox","Intoxicação")+chk("nx_dist","Lesão dolorosa que distrai")+
    `<div class="v">${nx?kc("e","Imagem indicada (TC de coluna cervical)"):kc("ok","Dispensa imagem — retirar o colar")}</div>`)+
    rx("Manejo", [["Restrição de movimento","prancha só para transporte; retirar assim que possível (úlcera de pressão)"],["Choque neurogênico","hipotensão + bradicardia + pele quente → excluir hemorragia primeiro; volume, noradrenalina, atropina 0,5–1 mg"],["Meta de PAM","85–90 mmHg por até 7 dias na lesão medular aguda"],["Respiratório","lesão acima de C5: risco de falência → IOT precoce (sem extensão)"],["Corticoide","não recomendado"],["Exame","nível sensitivo e motor (ASIA), tônus retal, priapismo"]])+
    links(["noradrenalina","atropina"])+REF("ATLS 11ª ed.; Hoffman 2000 (NEXUS); AANS/CNS 2013.");
}

// ---------- QUEIMADURAS ----------
const REG9 = [["q_cab","Cabeça e pescoço",9],["q_tant","Tronco anterior",18],["q_tpost","Tronco posterior",18],["q_msd","Membro superior D",9],["q_mse","Membro superior E",9],["q_mid","Membro inferior D",18],["q_mie","Membro inferior E",18],["q_per","Períneo",1]];
function m_queim(K, ped){
  let scq=0; REG9.forEach(([k,,p])=>{ const f=nv(k); if(ok(f)) scq+=p*f; });
  const extra = svn("scq_x"); if(ok(extra)) scq+=extra;
  const tipo = sv("q_tipo")||"t", fat = tipo==="e"?4:(ped||K<=30)?3:2, h = svn("q_h"), diu = tipo==="e"?"1–1,5 mL/kg/h (até a urina clarear)":(ped||K<=30)?"1 mL/kg/h (até 30 kg, somar glicose de manutenção)":"0,5 mL/kg/h (30–50 mL/h)";
  const reg = card("Regra dos 9 — só 2º grau profundo e 3º grau", REG9.map(([k,l,p])=>Pp(`<b>${l}</b> (${p}%)`)+seg(k,[["0","não"],["0.5","metade"],["1","toda"]])).join("")+
    grid(2,numF("scq_x","% extra (palma = 1%)"))+`<div class="v">SCQ ${fmtN(scq,1)}%</div>`+Pp("Palma da mão do paciente (com dedos) ≈ 1%. Não contar 1º grau (eritema)."));
  let calc="";
  if(K>0 && scq>0){
    const tot=fat*K*scq, ini=tot/16, el = ok(h)?Math.min(Math.max(h,0),8):0;
    const rest8 = tot/2, rateNow = el>=8 ? tot/32 : el>0 ? rest8/(8-el) : ini;
    calc = card("Reposição volêmica — Ringer Lactato", seg("q_tipo",[["t","Térmica/química"],["e","Elétrica"]])+grid(2,numF("q_h","Horas desde a queimadura"))+
      tbl([["Fórmula",`${fat} mL × ${fmtN(K,0)} kg × ${fmtN(scq,1)}%`],["Total 24 h",`${fmtN(tot,0)} mL`],["1ªs 8 h (desde a queimadura)",`${fmtN(rest8,0)} mL`],["Vazão inicial",`<b>${fmtN(rateNow,0)} mL/h</b>${el>=8?" (já na 2ª fase)":el>0?` (restam ${fmtN(8-el,1)} h da 1ª fase)`:""}`],["16 h seguintes",`${fmtN(rest8,0)} mL = ${fmtN(tot/32,0)} mL/h`],["Meta de diurese",diu]])+
      (scq<20?ban("w","SCQ < 20%: geralmente hidratação oral/manutenção basta (fórmula para ≥ 20%)."):"")+
      Pp("A fórmula é só o ponto de partida: ajustar a vazão de hora em hora (± 1/3) pela diurese. Evitar sobrecarga (síndrome compartimental abdominal)."));
  } else calc = K>0?Pp("Marque as regiões para calcular a reposição."):needKg(K);
  const va = rx("Via aérea e inalação", [["IOT precoce se","queimadura de face/pescoço extensa, estridor, rouquidão, escarro carbonáceo, Glasgow ≤ 8, SCQ > 40–50%"],["CO","O₂ 100% (máscara não reinalante); SpO₂ é falsamente normal — gasometria com COHb"],["Cianeto","incêndio fechado + lactato > 8 + choque: hidroxocobalamina 5 g EV em 15 min"]]);
  const out = rx("Outras medidas", [["Analgesia","opioide EV (morfina 0,1 mg/kg) ± cetamina; evitar AINE na fase aguda"],["Ferida","resfriar com água corrente 20 min (até 3 h), cobrir com filme/plástico limpo; evitar hipotermia"],["Tétano","atualizar"],["Escarotomia","queimadura circunferencial com compressão de tórax ou membro"],["ATB","não profilático"],["Transferir p/ centro de queimados","SCQ > 10% (2º/3º), face, mãos, pés, genitália, articulações, 3º grau, elétrica, química, inalação, comorbidades"]]);
  return pedBan(ped)+reg+calc+va+out+links(["morfina","quetamina"])+REF("ATLS 11ª ed. — Cap. 9; ABA 2024 (reposição volêmica); Ministério da Saúde — Cartilha de queimaduras.");
}

// ---------- CHOQUE ELÉTRICO ----------
function m_eletr(K, ped){
  const risco = ["el_alta","el_raio","el_lpc","el_ecg","el_queim","el_cor"].some(isOn);
  return pedBan(ped)+card("Risco", chk("el_alta","Alta voltagem (≥ 1.000 V)")+chk("el_raio","Raio")+chk("el_lpc","Perda de consciência / PCR")+chk("el_ecg","ECG alterado ou arritmia")+chk("el_queim","Queimadura extensa / lesão muscular")+chk("el_cor","Corrente atravessando o tórax (mão-mão), gestante")+
    (risco?ban("e","Internar com monitorização cardíaca (24 h), CK, mioglobina urinária, função renal, eletrólitos, troponina. Hidratação para diurese 1–1,5 mL/kg/h se mioglobinúria (4 mL/kg/% SCQ — tela Queimaduras)."):ban("ok","Baixa voltagem, assintomático, ECG normal: pode ter alta após avaliação (arritmia tardia é rara).")))+
    rx("Atenção", [["Lesão interna > lesão de pele","queimadura de entrada/saída subestima o dano muscular"],["Síndrome compartimental","dor, tensão, parestesia → fasciotomia"],["Rabdomiólise","CK > 5.000: hidratação vigorosa"],["Raio","PCR: priorizar quem parece morto (assistolia/apneia reversíveis)"],["Trauma associado","queda, projeção — ATLS"]])+
    REF("Revisão 2025 — Assessment and Management of Electrical Injuries in the ED; ATLS 11.");
}

// ---------- AFOGAMENTO ----------
function m_afog(K, ped){
  const g = sv("af_g");
  const tab = {"1":"Tosse sem espuma — repouso, aquecimento; alta","2":"Pouca espuma — O₂ 5 L/min; observar 6–24 h","3":"Muita espuma, sem hipotensão (EAP) — O₂ 15 L/min por máscara; VNI ou IOT","4":"EAP com hipotensão — O₂ + VNI/IOT + volume; noradrenalina se necessário","5":"Parada respiratória — 10 ventilações; IOT","6":"PCR — RCP começando com 5 ventilações (causa hipóxica)"};
  return pedBan(ped)+card("Classificação de Szpilman", seg("af_g",[["1","1"],["2","2"],["3","3"],["4","4"],["5","5"],["6","6"]])+
    (g?ban(+g>=4?"e":+g>=3?"w":"ok",`Grau ${g}: ${tab[g]}`):tbl(Object.entries(tab).map(([k,t])=>["Grau "+k,t]))))+
    rx("Condutas", [["Ventilação primeiro","a hipóxia é a causa; não fazer manobra de Heimlich para tirar água"],["VM","PEEP 5–10, VT 6 mL/kg (padrão SDRA)"],["Coluna","restrição só se mergulho em água rasa ou trauma"],["Hipotermia","aquecer; RCP prolongada se hipotérmico"],["ATB","não profilático"],["Exames","gasometria, RX, eletrólitos, glicemia; investigar a causa (convulsão, arritmia, álcool)"]])+
    REF("Szpilman 1997/2012; ILCOR/AHA 2025; Sobrasa.");
}

// ===== TOXICOLOGIA + PSIQUIATRIA (adulto) =====
["toxg","coca","pecon","agit","suic","abst"].forEach(k=>NOKG.add(k));

// ---------- ABORDAGEM GERAL ----------
function m_toxg(K, ped){
  return pedBan(ped)+`<div class="cseg" style="margin-bottom:8px"><button class="on" data-dilgoto="tox">Antídotos por intoxicação (19)</button></div>`+card("Primeiros passos", Pp("ABCDE, glicemia capilar, ECG (QRS > 100 ms, QTc), temperatura, pupilas, pele (seca × sudorese). Ligar para o <b>CIATox: 0800 722 6001</b> (24 h).")+
    tbl([["Carvão ativado",K>0?`1 g/kg = ${fmtN(Math.min(K,50),0)} g VO/SNG`:"1 g/kg (máx 50 g)"],["Quando","até 1 h da ingestão de dose tóxica, via aérea protegida; não para álcool, ferro, lítio, cáusticos, hidrocarbonetos"],["Lavagem gástrica","<b>não fazer de rotina</b> (só ingestão letal < 1 h, em casos excepcionais)"]]))+
    rx("Toxíndromes", [["Anticolinérgica","midríase, pele seca e quente, retenção urinária, delirium, taquicardia (tricíclico, anti-histamínico)"],["Colinérgica","miose, sialorreia, broncorreia, bradicardia, fasciculação (organofosforado, carbamato — chumbinho)"],["Simpatomimética","midríase, sudorese, hipertermia, taquicardia, HAS (cocaína, anfetamina)"],["Opioide","miose, bradipneia, rebaixamento"],["Sedativo-hipnótica","rebaixamento com sinais vitais pouco alterados (benzodiazepínico)"],["Serotoninérgica","clônus (induzível/ocular), hiper-reflexia, hipertermia (ISRS + tramadol, etc.)"]])+
    rx("Antídotos", [["Opioide","naloxona 0,04–0,4 mg EV, titular até FR ≥ 12 (até 10 mg)"],["Benzodiazepínico","flumazenil 0,2 mg EV — só se sem risco de convulsão (evitar em uso crônico/tricíclico)"],["Organofosforado/carbamato",`atropina 1–3 mg EV, <b>dobrar</b> a cada 5 min até secar as secreções; pralidoxima só com o CIATox`],["Tricíclico (QRS > 100)",K>0?`bicarbonato de sódio 8,4% 1–2 mEq/kg = ${fmtN(K,0)}–${fmtN(2*K,0)} mL em bolus`:"bicarbonato 8,4% 1–2 mL/kg em bolus"],["Betabloqueador","glucagon 3–5 mg EV; insulina em alta dose"],["Bloqueador de canal de cálcio","gluconato de cálcio 10% 30 mL; insulina em alta dose 1 U/kg + glicose"],["Metemoglobinemia",K>0?`azul de metileno 1–2 mg/kg = ${fmtN(K,0)}–${fmtN(2*K,0)} mg EV`:"azul de metileno 1–2 mg/kg EV"],["Monóxido de carbono","O₂ 100%; câmara hiperbárica se grave/gestante"],["Cianeto","hidroxocobalamina 5 g EV"],["Varfarina/cumarínico","vitamina K 10 mg EV (+ CCP se sangramento)"],["Paracetamol","N-acetilcisteína (ver card abaixo)"],["Metanol/etilenoglicol","etanol EV/VO (ver card abaixo)"]])+
    m_parac(K)+m_metanol(K)+links(["naloxona","flumazenil","atropina","bicarbonato","glicose","acetilcisteina"])+
    REF("CIATox; Goldfrank's 11ª ed.; AACT/EAPCCT 2013 (descontaminação gástrica).");
}
function m_parac(K){
  const t=svn("pc_h"), conc=svn("pc_c"), dose=svn("pc_mg");
  const linha = ok(t)&&t>=4&&t<=24 ? 150*Math.pow(2,-(t-4)/4) : NaN;
  const mgkg = K>0&&ok(dose) ? dose/K : NaN;
  let nac="";
  if(K>0){ const k=Math.min(K,100);
    nac = tbl([["Esquema 21 h — 1ª bolsa",`150 mg/kg = ${fmtN(150*k,0)} mg (${fmtN(1.5*k,1)} mL a 100 mg/mL) em SG5% 200 mL, 1 h`],["2ª bolsa",`50 mg/kg = ${fmtN(50*k,0)} mg em SG5% 500 mL, 4 h`],["3ª bolsa",`100 mg/kg = ${fmtN(100*k,0)} mg em SG5% 1.000 mL, 16 h`],["Alternativa (SNAP, 2 bolsas)",`200 mg/kg em 4 h + 100 mg/kg em 16 h`],["VO (sem EV)",`140 mg/kg ataque = ${fmtN(140*k,0)} mg, depois 70 mg/kg 4/4h × 17`]])+Pp("Peso máximo para cálculo: 100 kg."); }
  return card("Paracetamol", grid(3, numF("pc_mg","Dose ingerida mg")+numF("pc_h","Horas da ingestão")+numF("pc_c","Nível mcg/mL"))+
    (ok(mgkg)?Pp(`Dose: <b>${fmtN(mgkg,0)} mg/kg</b> ${mgkg>=150||dose>=7500?kc("e","potencialmente tóxica (≥ 150 mg/kg ou ≥ 7,5 g)"):kc("ok","abaixo do limiar tóxico")}`):"")+
    (ok(linha)?Pp(`Nomograma (linha de 150 às 4 h): limiar em ${fmtN(t,1)} h = <b>${fmtN(linha,0)} mcg/mL</b> ${ok(conc)?(conc>=linha?kc("e","acima → NAC"):kc("ok","abaixo")):""}`):Pp("Nível sérico entre 4 e 24 h após ingestão única aguda. Sem nível disponível, dose tóxica, ingestão > 8 h ou tempo desconhecido → iniciar NAC."))+
    Pp("<b>N-acetilcisteína</b> — máxima proteção se iniciada em até 8 h:")+(nac||needKg(K)));
}
function m_metanol(K){
  return card("Metanol / etilenoglicol", Pp("Suspeitar: bebida adulterada/combustível, acidose metabólica com AG aumentado e <b>gap osmolar > 10</b> (calcule em Respiratórias › Gasometria), alteração visual (metanol), IRA com cristais de oxalato (etilenoglicol).")+
    (K>0?tbl([["Etanol EV (solução 10%) — ataque",`8 mL/kg = <b>${fmtN(8*K,0)} mL</b> em 20–60 min`],["Manutenção",`0,8–1,3 mL/kg/h = <b>${fmtN(0.8*K,0)}–${fmtN(1.3*K,0)} mL/h</b> (etilista 1,5 = ${fmtN(1.5*K,0)}; na hemodiálise 2,5–3,5 = ${fmtN(2.5*K,0)}–${fmtN(3.5*K,0)} mL/h)`],["Etanol VO (destilado 40%)",`ataque ~2 mL/kg = ${fmtN(2*K,0)} mL por SNG, manutenção 0,2–0,4 mL/kg/h`]]):needKg(K))+
    Pp("Alvo: etanolemia 100–150 mg/dL; glicemia 1/1h. Fomepizol é preferível quando disponível. Bicarbonato 8,4% 2 mL/kg em bolus se pH < 7,3 (depois manutenção). Metanol: ácido folínico 30 mg EV 6/6h por 48 h e tiamina 300 mg EV. Etilenoglicol: tiamina 100 mg + piridoxina 50 mg 6/6h.")+
    Pp("<b>Hemodiálise:</b> pH ≤ 7,15 ou acidose que não corrige, ânion gap > 24, alteração visual, coma/convulsão, IRA, metanol > 50 mg/dL."));
}

// ---------- COCAÍNA / SIMPATOMIMÉTICOS ----------
function m_coca(K, ped){
  return pedBan(ped)+rx("Intoxicação por cocaína", [
    ["Agitação, HAS, taquicardia","<b>benzodiazepínico</b>: diazepam 10 mg EV a cada 5–10 min (ou midazolam 5 mg EV/IM) até controle"],
    ["Hipertermia","resfriamento ativo agressivo; benzodiazepínico; não usar antitérmico"],
    ["Dor torácica","AAS 300 mg, nitrato, benzodiazepínico; ECG e troponina (vasoespasmo/IAM)"],
    ["HAS refratária","nitroglicerina ou nitroprussiato; fentolamina se disponível"],
    ["Betabloqueador","<b>evitar na fase aguda</b> (estímulo alfa sem oposição)"],
    ["QRS largo / TV","bicarbonato de sódio 8,4% 1–2 mEq/kg em bolus; lidocaína"],
    ["Convulsão","benzodiazepínico"],
    ["Investigar","rabdomiólise (CK), IRA, dissecção de aorta, AVC, pneumotórax, isquemia mesentérica"]
  ])+links(["diazepamev","midazolam","aas","bicarbonato","nitroprussiato"])+REF("AHA 2008/2020 (dor torácica e cocaína); Goldfrank's.");
}

// ---------- ANIMAIS PEÇONHENTOS ----------
function m_pecon(K, ped){
  return pedBan(ped)+card("Princípios", Pp("Lavar com água e sabão; <b>não</b> garrote, corte, sucção ou torniquete. Membro elevado. Analgesia. Soro antiveneno EV, sem diluir ou diluído em SF, em 20–60 min, com material de anafilaxia pronto (pré-medicação não é rotina). Notificar e ligar para o CIATox (0800 722 6001). Profilaxia de tétano. <b>Antibiótico profilático não</b> (só se infecção).")+
    Pp("Número de ampolas conforme o Ministério da Saúde — conferir o guia vigente e a disponibilidade na referência."))+
    rx("Serpentes", [["Botrópico (jararaca) — dor, edema, sangramento, TC alterado","leve 2–4 · moderado 4–8 · grave 12 ampolas SAB"],["Crotálico (cascavel) — fácies miastênica, mialgia, urina escura","leve 5 · moderado 10 · grave 20 ampolas SAC; hidratação (IRA)"],["Laquético (surucucu)","moderado 10 · grave 20 ampolas SAL/SABL"],["Elapídico (coral verdadeira)","<b>5 ampolas</b> se ptose ou fraqueza; <b>10</b> se paralisia, disfagia ou falta de ar (PCDT MS 2026). Só formigamento: observar 24 h; neostigmina como adjuvante"],["Exame","tempo de coagulação (TC) na chegada e 12/24 h; CK, creatinina, EAS"]])+
    rx("Aracnídeos e escorpião", [["Escorpião","leve: analgesia (lidocaína local, dipirona) e observação 4–6 h · moderado: 2–3 ampolas SAEsc · grave: 4–6 ampolas"],["Armadeira (Phoneutria)","dor intensa: anestésico local, analgesia · soro só se moderado (2–4) ou grave (5–10)"],["Loxosceles (marrom)","cutânea: prednisona 40 mg/dia por 5 dias; moderado: 5 ampolas SALox; cutâneo-hemolítico/grave: 10 ampolas"],["Latrodectus (viúva-negra)","benzodiazepínico, gluconato de cálcio, analgesia; soro específico se grave"]])+
    REF("Ministério da Saúde — Manual de Diagnóstico e Tratamento de Acidentes por Animais Peçonhentos; Guia de Vigilância 2024.");
}

// ---------- AGITAÇÃO ----------
function m_agit(K, ped){
  const g = sv("ag_g");
  return pedBan(ped)+card("Antes do remédio", Pp("Segurança da equipe; abordagem verbal (falar calmo, oferecer escolhas, comida/água). Afastar causas orgânicas: glicemia, hipóxia, intoxicação/abstinência, TCE, infecção, retenção urinária, dor. Delirium em idoso: tratar a causa.")+
    seg("ag_g",[["l","Colabora (VO)"],["m","Não colabora (IM)"],["s","Extrema / risco"]]))+
    ((!g||g==="l")?rx("VO — paciente colabora", [["Psicose","haloperidol 5 mg + prometazina 25 mg VO · ou risperidona 2 mg · ou olanzapina 10 mg"],["Ansiedade/abstinência","diazepam 10 mg ou lorazepam 2 mg VO"]]):"")+
    ((!g||g==="m")?rx("IM — não colabora", [["1ª escolha (TREC)","haloperidol 5 mg + prometazina 50 mg IM"],["ou","midazolam 15 mg IM (TREC) — início mais rápido"],["ou","olanzapina 10 mg IM (não associar benzodiazepínico parenteral)"],["Intoxicação por estimulante / abstinência alcoólica","benzodiazepínico (midazolam/diazepam)"],["Reavaliar","em 20–30 min; pode repetir uma vez"]]):"")+
    ((!g||g==="s")?rx("Agitação extrema", [["Cetamina IM",K>0?`4 mg/kg = ${fmtN(4*K,0)} mg (${fmtN(4*K/50,1)} mL de 50 mg/mL)`:"4–5 mg/kg IM"],["Monitorização","SpO₂, capnografia, via aérea pronta"]]):"")+
    rx("Cuidados", [["Haloperidol","ECG (QTc); distonia → biperideno 5 mg IM ou difenidramina"],["Idoso / demência","doses menores (haloperidol 0,5–1 mg); evitar benzodiazepínico"],["Contenção mecânica","último recurso; prescrita e registrada, reavaliar a cada 30–60 min, sinais vitais (Res. CFM 2.057/2013)"]])+
    links(["midazolam","prometazina","quetamina","difenidramina"])+REF("TREC (BMJ 2003/2007); Projeto Diretrizes ABP; Res. CFM 2.057/2013.");
}

// ---------- RISCO DE SUICÍDIO ----------
function m_suic(K, ped){
  const alto = ["su_plano","su_int","su_tent","su_meio","su_psic","su_alc"].some(isOn);
  return pedBan(ped)+card("Avaliação (perguntar diretamente não aumenta o risco)",
    chk("su_ideia","Pensamentos de morte ou de se matar")+chk("su_plano","Plano (como, quando, onde)")+chk("su_int","Intenção de agir")+chk("su_meio","Acesso a meios (arma, medicamentos acumulados)")+chk("su_tent","Tentativa recente ou atual (esta é uma tentativa?)")+chk("su_psic","Psicose, agitação, desesperança intensa")+chk("su_alc","Intoxicação por álcool/drogas")+
    (alto?ban("e","Risco alto: não deixar sozinho, retirar meios, avaliação psiquiátrica de urgência; internação (inclusive involuntária, Lei 10.216/2001) se risco iminente."):ban("w","Sem critérios de alto risco: plano de segurança, rede de apoio, encaminhamento ao CAPS/psiquiatria em curto prazo."))+
    Pp("Nenhuma escala (inclusive SAD PERSONS) deve ser usada isoladamente para decidir alta ou internação: julgamento clínico com fatores de risco e de proteção."))+
    rx("Conduta", [["Tentativa por ingestão","manejo toxicológico (tela Abordagem geral) — CIATox 0800 722 6001"],["Notificação","compulsória e imediata (em até 24 h) da tentativa de suicídio"],["Plano de segurança","sinais de alerta, estratégias, contatos, retirar meios, CVV 188"],["Alta","só com acompanhante e seguimento agendado (CAPS/ambulatório)"]])+
    REF("ABP 2014 (Suicídio: informando para prevenir); NICE 2022 (self-harm); Ministério da Saúde.");
}

// ---------- ABSTINÊNCIA ALCOÓLICA ----------
function m_abst(K, ped){
  return pedBan(ped)+rx("Abstinência alcoólica", [
    ["Leve (tremor, ansiedade, sudorese)","diazepam 10–20 mg VO, repetir 1/1h conforme sintomas (CIWA-Ar ≥ 8–10)"],
    ["Moderada/grave, alucinação, convulsão","diazepam 10 mg EV a cada 5–10 min até sedação leve"],
    ["Delirium tremens","benzodiazepínico em altas doses, UTI; refratário: fenobarbital ou propofol"],
    ["Tiamina","300 mg/dia (prevenção) · suspeita de Wernicke (confusão, ataxia, oftalmoplegia): 500 mg EV 8/8h por 3 dias — antes da glicose"],
    ["Hepatopata grave / idoso","lorazepam ou oxazepam (meia-vida curta)"],
    ["Corrigir","glicemia, Mg, K, P; hidratação"],
    ["Não usar","haloperidol isolado (baixa o limiar convulsivo), fenitoína para a convulsão de abstinência"]
  ])+links(["diazepamev","diazepam"])+REF("ASAM 2020 (abstinência alcoólica); ABP.");
}

// ===== METABÓLICAS / RENAIS (adulto) =====
["hiperg","hipog","sodio","pot","camg","lra"].forEach(k=>NOKG.add(k));

// ---------- CAD / EHH ----------
function m_cad(K, ped){
  const glic=svn("glic"), ph=svn("ph"), hco3=svn("hco3"), na=svn("na"), cl=svn("cl"), k=svn("k"), cet=svn("cet");
  const nac = ok(na)&&ok(glic) ? na+0.016*(glic-100) : NaN;
  const osm = ok(na)&&ok(glic) ? 2*na+glic/18 : NaN;
  const ag = ok(na)&&ok(cl)&&ok(hco3) ? na-(cl+hco3) : NaN;
  const cad = ok(glic)&&ok(ph)&&ok(hco3) ? ((glic>=200||isOn("cd_dm")) && (ph<7.3||hco3<18) && (isOn("cd_cet")||(ok(cet)&&cet>=3))) : null;
  const ehh = ok(glic)&&ok(osm) ? (glic>=600 && osm>=300 && !(ok(ph)&&ph<7.3)) : null;
  const sev = ok(ph)||ok(hco3) ? ((ph<7.0||hco3<10)?["e","CAD grave"]:(ph<7.25||hco3<15)?["w","CAD moderada"]:["ok","CAD leve"]) : null;
  const ent = card("Dados", grid(3, numF("glic","Glicemia")+numF("ph","pH")+numF("hco3","HCO₃")+numF("na","Na")+numF("k","K")+numF("cl","Cl")+numF("cet","Cetonemia mmol/L"))+
    chk("cd_dm","Diabetes conhecido")+chk("cd_cet","Cetonúria ≥ 2+ (ou cetonemia ≥ 3)")+chk("cd_sglt","Usa inibidor de SGLT2 (gliflozina)")+
    tbl([ok(nac)?["Na corrigido",`${fmtN(nac,1)} mEq/L`]:null, ok(osm)?["Osm efetiva",`${fmtN(osm,0)} ${osm>=320?kc("e","≥ 320"):osm>=300?kc("w","≥ 300"):""}`]:null, ok(ag)?["Ânion gap",`${fmtN(ag,0)} ${ag>12?kc("e","aumentado"):""}`]:null].filter(Boolean))+
    (cad?`<div class="v">${kc("e","Critérios de CAD")} ${sev?kc(sev[0],sev[1]):""}</div>`:"")+(ehh?`<div class="v">${kc("e","Critérios de EHH")}</div>`:"")+
    (isOn("cd_sglt")?ban("w","Gliflozina: CAD <b>euglicêmica</b> possível (glicemia < 250). Soro glicosado desde o início junto com a insulina."):"")+
    Pp("Critérios (ADA 2024/2026): glicemia ≥ 200 (ou DM conhecido) + cetonemia ≥ 3 mmol/L (ou cetonúria ≥ 2+) + pH < 7,3 ou HCO₃ < 18. EHH: glicemia ≥ 600, osm efetiva > 300, pH ≥ 7,3, sem cetose importante. SBD 2023 usa HCO₃ < 15."));
  const solN = ok(nac) ? (nac<135?"SF 0,9% 250–500 mL/h":"SF 0,45% (SF 250 mL + AD 250 mL) 250–500 mL/h") : "pelo Na corrigido: < 135 → SF 0,9%; ≥ 135 → SF 0,45%";
  const kTxt = ok(k) ? (k<3.5?["e","K < 3,5: <b>NÃO iniciar insulina</b>. KCl 10–20 mEq/h até K ≥ 3,5 (ex.: 1 ampola de KCl 19,1% = 25 mEq em SF 500 mL em 1,5–2,5 h; > 10 mEq/h só monitorizado, de preferência em acesso central)"]:k<=5.2?["w","K 3,5–5,2: KCl 19,1% ½–1 ampola (12,5–25 mEq) em cada litro, manter K 4–5"]:["ok","K > 5,2: não repor; dosar a cada 2 h"]) : null;
  const insT = K>0 ? tbl([["Bomba (padrão)",`insulina regular 100 U + SF 100 mL = 1 U/mL → 0,1 U/kg/h = <b>${fmtN(r1(0.1*K))} mL/h</b>`],["Glicemia < 250",`reduzir para 0,05 U/kg/h = <b>${fmtN(r1(0.05*K))} mL/h</b> + SG 5% (ou 10%) para manter 150–200`],["Meta","queda de 50–70 mg/dL/h; se não cair, aumentar 1 U/h"],["CAD leve sem bomba",`análogo ultrarrápido (asparte/lispro) SC ${fmtN(r1(0.2*K))} U (0,2 U/kg), depois ${fmtN(r1(0.1*K))} U SC 1/1h — estudado com análogo; regular SC tem início mais lento`]]) : needKg(K);
  const trat = card("Tratamento — os 3 pilares (fluidos, potássio, insulina)",
    tbl([["1ª hora","SF 0,9% ou <b>Ringer Lactato</b> (preferível) 15–20 mL/kg"+(K>0?` = ${fmtN(15*K,0)}–${fmtN(20*K,0)} mL`:"")+" (1–1,5 L)"],["Depois",solN],["Glicemia < 250","acrescentar SG 5% 150–250 mL/h"]])+
    (kTxt?ban(kTxt[0],kTxt[1]):Pp("Dosar K antes da insulina: K < 3,5 → repor primeiro."))+insT+
    tbl([["Bicarbonato","só se pH < 7,0 (ADA) / < 6,9 (SBD): bicarbonato 8,4% 100 mL + AD 400 mL + KCl 20 mEq em 2 h"],["Fosfato","só se < 1 mg/dL com fraqueza/insuficiência respiratória"],["Monitorização","glicemia capilar 1/1h; eletrólitos, gasometria venosa e cetonemia a cada 2–4 h"]]));
  const res = card("Resolução e transição", Pp("<b>CAD resolvida:</b> pH ≥ 7,3, HCO₃ ≥ 18 e cetonemia < 0,6 (ADA 2024). EHH: osm < 300, consciência normal, diurese.")+
    Pp(`Insulina basal SC (NPH ou glargina) <b>1–2 h antes</b> de desligar a bomba; dose inicial 0,15–0,3 U/kg/dia se nunca usou insulina${K>0?` (${fmtN(0.15*K,0)}–${fmtN(0.3*K,0)} U/dia, metade basal)`:""}, ou a dose prévia.`)+
    Pp("Causa: infecção (ATB conforme foco), omissão de insulina, IAM, AVC, pancreatite, gliflozina, corticoide, álcool/cocaína, gestação."));
  return pedBan(ped)+ent+trat+res+links(["insulinareg"])+REF("ADA Standards of Care 2026 — Seção 6; Umpierrez 2024 (Consenso de crises hiperglicêmicas, Diabetes Care); SBD 2023; Hoxhaj, Med Clin N Am 2026; Umpierrez 2004 (asparte SC).");
}

// ---------- HIPERGLICEMIA ASSINTOMÁTICA ----------
function m_hiperg(K, ped){
  const g=svn("glic");
  return pedBan(ped)+card("3 passos", grid(2,numF("glic","Glicemia"))+
    Pp("<b>1. Descartar CAD/EHH:</b> sintomas (poliúria, vômitos, dor abdominal, taquipneia, rebaixamento, desidratação) → tela CAD/EHH.")+
    Pp("<b>2. Fatores precipitantes:</b> infecção, IAM, AVC, TEP, omissão do tratamento, corticoide, gliflozina, gestação, álcool/cocaína — se presente, tratar a condição.")+
    Pp("<b>3. Conduta:</b>")+
    (ok(g)?(g>=600?ban("w","≥ 600 (ou HI): hidratação SF/RL 500–1.000 mL, gasometria, cetonas e K se disponíveis; insulina SC; encaminhar."):ban("ok","< 600 e assintomático: verificar adesão, ajustar medicação, seguimento na atenção primária. <b>Não precisa baixar a glicemia na UPA.</b>")):"")+
    Pp("Glicemia alta no momento da alta não aumentou retorno, internação ou desfechos adversos de curto prazo; 2% dos pacientes tiveram hipoglicemia causada pelo tratamento (Driver 2016)."))+
    rx("Ajuste na alta", [["Sem insulina","otimizar metformina (500 mg → 1 g 12/12h) e encaminhar"],["Já usa insulina","checar técnica, armazenamento e doses; aumentar 10–20% se glicemias persistentemente altas"],["Nunca usou, muito sintomático / HbA1c > 10","NPH 0,1–0,2 U/kg à noite"+(K>0?` (${fmtN(0.1*K,0)}–${fmtN(0.2*K,0)} U)`:"")+" + seguimento"]])+
    REF("Driver 2016 (Am J Emerg Med); Echouffo-Tcheugui 2017 (Curr Diab Rep); ADA 2026.");
}

// ---------- HIPOGLICEMIA ----------
function m_hipog(K, ped){
  return pedBan(ped)+card("Definição (ADA 2026)", tbl([["Nível 1","< 70 mg/dL"],["Nível 2","< 54 mg/dL"],["Nível 3","grave: precisa de ajuda de terceiros (alteração mental)"]])+Pp("Tríade de Whipple: sintomas + glicemia baixa + melhora com glicose. Adrenérgicos: sudorese, tremor, palpitação, fome. Neuroglicopênicos: confusão, sonolência, convulsão, coma."))+
    rx("Tratamento", [["Acordado, deglute","15–20 g de glicose VO (regra dos 15: repetir em 15 min)"],["Não deglute","glicose 50% 30–50 mL EV (15–25 g); repetir conforme glicemia"],["Sem acesso","glucagon 1 mg IM/SC (efeito fugaz, não funciona em hepatopata/etilista)"],["Etilista / desnutrido","tiamina 100 mg EV antes ou junto com a glicose"],["Manutenção","SG 10% 100 mL/h (ou SG 5% + glicose 50%), glicemia 1–2/2h"],["Sulfonilureia","hipoglicemia recorrente: observar ≥ 24 h; octreotide 50 mcg SC 6/6h se refratária"],["Hidrocortisona","só se suspeita de insuficiência adrenal (100 mg EV)"]])+
    card("Alta",Pp("Recuperado, alimentado, causa identificada e corrigida, sem sulfonilureia de longa ação e com acompanhante. Rever a dose de insulina/sulfonilureia."))+
    links(["glicose"])+REF("ADA Standards of Care 2026 — Seção 6; Endocrine Society 2009/2023.");
}

// ---------- SÓDIO ----------
function m_sodio(K, ped){
  const na=svn("na"), sx=sv("sexo"), id=idadeA();
  const f = sx ? (sx==="m"?(ok(id)&&id>=65?0.5:0.6):(ok(id)&&id>=65?0.45:0.5)) : NaN;
  const act = K>0&&ok(f) ? f*K : NaN;
  const delta = c => ok(act)&&ok(na) ? (c-na)/(act+1) : NaN;
  const ent = card("Dados", grid(2,numF("na","Na sérico"))+seg("sexo",[["m","Masculino"],["f","Feminino"]])+
    (ok(act)?Pp(`Água corporal total: ${fmtN(f,2)} × ${fmtN(K,0)} kg = <b>${fmtN(act,1)} L</b>`):Pp("Informe peso, sexo e Na para as calculadoras.")));
  let hipo="", hiper="";
  if(!ok(na)||na<135) hipo = card("Hiponatremia", Pp("1º: glicemia (hiperglicemia → Na corrigido) e osmolaridade (< 275 = hipotônica). Depois a volemia: hipovolêmica (perdas, diurético) · euvolêmica (SIADH, hipotireoidismo, polidipsia) · hipervolêmica (IC, cirrose, DRC).")+
    tbl([["Sintomas graves (convulsão, coma, vômitos)","<b>SF 3% 100–150 mL em 10–20 min</b>, repetir até 3× (meta: subir 4–6 mEq/L)"],["SF 3% (fazer)","SF 0,9% 445 mL + NaCl 20% 55 mL · ou SG 5% 425 mL + NaCl 20% 75 mL (≈ 510 mEq/L)"],["Limite de correção","<b>≤ 8 mEq/L em 24 h</b> (6 se alto risco: etilista, desnutrido, hipocalemia, hepatopata)"],["Leve/moderada","tratar a causa; hipovolêmica: SF 0,9%; SIADH: restrição hídrica; hipervolêmica: restrição + furosemida 40 mg"],["Correção rápida demais","SG 5% ± desmopressina para relowering"]])+
    (ok(delta(513))?Pp(`Adrogué-Madias: 1 L de SF 3% sobe ~<b>${fmtN(delta(513),1)} mEq/L</b>; 1 L de SF 0,9% sobe ~${fmtN(delta(154),1)}.`):""));
  if(!ok(na)||na>145) {
    let calc="";
    if(ok(act)&&ok(na)&&na>145){
      const sols=[["SG 5%",0],["SF 0,45%",77],["SF 0,9% 500 + SG 5% 500",77]];
      const alvo=10;
      calc = tbl(sols.map(([n,c])=>{ const d=(c-na)/(act+1); return [n, `1 L baixa ${fmtN(-d,1)} mEq · para ${alvo} mEq/dia: <b>${fmtN(alvo/(-d),1)} L/dia</b> (${fmtN(alvo/(-d)*1000/24,0)} mL/h)`]; }))+Pp("Somar perdas insensíveis (~1–1,5 L/dia) e perdas em curso. Dosar Na a cada 4–6 h.");
    }
    hiper = card("Hipernatremia", Pp("Quase sempre perda de água livre com ingesta insuficiente (idoso acamado, vômitos, diarreia). 1º: tratar choque/hipovolemia com cristaloide 20 mL/kg. Depois repor água livre.")+
      calc+tbl([["Limite de queda (crônica)","10–12 mEq/L em 24 h"],["Aguda (< 48 h)","pode corrigir mais rápido"],["Diabetes insipidus","diurese alta com urina diluída (osm < 300, densidade < 1.005): desmopressina"]]));
  }
  return pedBan(ped)+ent+hipo+hiper+links(["desmopressina","furosemidaev"])+REF("ESE/ESICM/ERA 2014 (hiponatremia); Adrogué & Madias NEJM 2000; Verbalis 2013.");
}

// ---------- POTÁSSIO ----------
function m_pot(K, ped){
  const k=svn("k");
  const ent = card("Potássio", grid(2,numF("k","K sérico"))+(ok(k)?`<div class="v">${k>6.5?kc("e","Hipercalemia grave"):k>6?kc("w","Hipercalemia moderada"):k>5.5?kc("w","Hipercalemia leve"):k<2.5?kc("e","Hipocalemia grave"):k<3?kc("w","Hipocalemia moderada"):k<3.5?kc("w","Hipocalemia leve"):kc("ok","Normal")}</div>`:""));
  const hiper = card("Hipercalemia — urgência (K > 6,5, alteração de ECG ou sintomas)", tbl([
    ["1. Estabilizar membrana","gluconato de cálcio 10% 10–30 mL (1–3 ampolas) EV em 5–10 min (em SG 5% 100 mL); repetir se o ECG não melhorar"],
    ["2. Shift intracelular","insulina regular 10 U + glicose 50% 50–100 mL EV em 15–30 min (glicemia 1/1h por 6 h)"],
    ["+","salbutamol 10–20 mg NBZ (40–80 gotas de 5 mg/mL) em 10 min"],
    ["Bicarbonato","só se acidose metabólica (8,4% 1 mL/kg em 20 min)"],
    ["3. Eliminar","furosemida 40–80 mg EV (se não hipovolêmico); poliestirenossulfonato de cálcio 30 g VO 8/8h (ação lenta, não para urgência); <b>diálise</b> se refratária/IRA oligúrica"],
    ["Revisar","IECA/BRA, espironolactona, AINE, suplementos; pseudo-hipercalemia (hemólise)"]
  ]));
  const hipo = card("Hipocalemia", tbl([
    ["Leve (3,0–3,5) assintomática","VO: xarope de KCl 6% 15–20 mL 8/8h (10 mL = 8 mEq) ou KCl 600 mg 2 cp 8/8h; 40–100 mEq/dia"],
    ["Moderada/grave ou sintomática","EV + VO"],
    ["Veia periférica","máx <b>80 mEq/L</b> e <b>10 mEq/h</b>: KCl 19,1% 1 ampola (25 mEq) em SF 500 mL em ≥ 2,5 h; ou 2 ampolas em SF 1.000 mL em 5 h"],
    ["Acesso central","até 20 mEq/h (monitorizado)"],
    ["Magnésio","corrigir junto (a hipocalemia não corrige com Mg baixo)"],
    ["Evitar","diluir em SG (a glicose piora a hipocalemia)"]
  ]));
  return pedBan(ped)+ent+((!ok(k)||k>5.5)?hiper:"")+((!ok(k)||k<3.5)?hipo:"")+links(["gluconatoca","insulinareg","glicose","salbutamol","furosemidaev"])+REF("UK Kidney Association 2023 (hipercalemia); KDIGO; Kardalas 2018.");
}

// ---------- CÁLCIO E MAGNÉSIO ----------
function m_camg(K, ped){
  return pedBan(ped)+rx("Hipocalcemia (Ca < 8,5 ou iônico < 1,1)", [["Sintomática (tetania, Chvostek, Trousseau, QT longo, convulsão)","gluconato de cálcio 10% 10–20 mL em SG 5% 100 mL EV em 10–20 min; depois infusão 0,5–1,5 mg/kg/h de cálcio elementar"],["Corrigir","magnésio antes/junto"],["Albumina baixa","Ca corrigido = Ca + 0,8 × (4 − albumina)"]])+
    rx("Hipercalcemia (Ca > 10,5)", [["Hidratação","SF 0,9% 200–300 mL/h (4–6 L/24 h), diurese 100–150 mL/h"],["Bifosfonato","zoledronato 4 mg EV em 15 min ou pamidronato 60–90 mg"],["Grave/sintomática","calcitonina 4 U/kg SC/IM 12/12h (efeito rápido e transitório)"],["Furosemida","só após hidratar, se hipervolemia"]])+
    rx("Hipomagnesemia (< 1,5 mEq/L)", [["Grave / arritmia / torsades","sulfato de magnésio 2 g EV em 10–20 min (MgSO₄ 10% 20 mL ou 50% 4 mL em SF 100 mL)"],["Moderada","1–2 g EV em 1–2 h, repetir conforme nível"],["Cuidado","insuficiência renal: reduzir a dose"]])+
    links(["gluconatoca","mgso4"])+REF("Endocrine Society; UpToDate/Harrison; KDIGO.");
}

// ---------- LRA ----------
function m_lra(K, ped){
  const cr=svn("cr"), crb=svn("crb"), ur=svn("ureia"), id=idadeA(), sx=sv("sexo");
  const ccg = K>0&&ok(cr)&&ok(id) ? (140-id)*K/(72*cr)*(sx==="f"?0.85:1) : NaN;
  let egfr=NaN;
  if(ok(cr)&&ok(id)&&sx){ const kk=sx==="f"?0.7:0.9, a=sx==="f"?-0.241:-0.302; egfr=142*Math.pow(Math.min(cr/kk,1),a)*Math.pow(Math.max(cr/kk,1),-1.2)*Math.pow(0.9938,id)*(sx==="f"?1.012:1); }
  const razao = ok(cr)&&ok(cr)&&ok(svn("crb"))&&crb>0 ? cr/crb : NaN;
  const est = ok(razao) ? (razao>=3||cr>=4?3:razao>=2?2:razao>=1.5?1:0) : NaN;
  return pedBan(ped)+card("Função renal", grid(3, numF("cr","Creatinina")+numF("crb","Cr basal")+numF("ureia","Ureia"))+seg("sexo",[["m","Masculino"],["f","Feminino"]])+
    tbl([ok(ccg)?["Cockcroft-Gault",`${fmtN(ccg,0)} mL/min`]:null, ok(egfr)?["CKD-EPI 2021",`${fmtN(egfr,0)} mL/min/1,73 m²`]:null, ok(est)?["KDIGO",est?kc(est===3?"e":"w",`estágio ${est} (${fmtN(razao,1)}× basal)`):kc("ok","sem critério pela creatinina")]:null, ok(ur)&&ok(cr)?["Ureia/creatinina",`${fmtN(ur/cr,0)} ${ur/cr>40?kc("w","> 40: sugere pré-renal"):""}`]:null].filter(Boolean))+
    Pp("LRA: aumento de creatinina ≥ 0,3 em 48 h, ou ≥ 1,5× basal em 7 dias, ou diurese < 0,5 mL/kg/h por 6 h. Estágio 3: ≥ 3× basal, Cr ≥ 4, diurese < 0,3 mL/kg/h por 24 h, anúria 12 h ou diálise."))+
    rx("Pré-renal × renal × pós-renal", [["Pré-renal (50%)","hipovolemia, IC, sepse, AINE/IECA; urina concentrada, Na urinário < 20, FENa < 1%"],["Renal (40%)","NTA (isquemia, sepse, contraste, aminoglicosídeo), glomerulonefrite (hemácias dismórficas, cilindros hemáticos), nefrite intersticial; Na urinário > 40"],["Pós-renal (10%)","HPB, cálculo em rim único, neoplasia pélvica → USG + sonda vesical"]])+
    rx("Tratamento", [["Volemia","cristaloide em alíquotas se hipovolêmico, reavaliando; noradrenalina se PAM < 65, sem esperar volume fixo se grave"],["Suspender","AINE, IECA/BRA, metformina, diurético (se hipovolêmico), nefrotóxicos; ajustar doses"],["Diurético","só se hipervolemia (furosemida não trata a LRA)"],["Acidose pH < 7,2","bicarbonato 8,4% 1 mL/kg"],["Diálise urgente — AEIOU","Acidose refratária, Eletrólitos (K refratário), Intoxicação dialisável, sobrecarga (Overload) refratária, Uremia (encefalopatia, pericardite)"]])+
    REF("KDIGO 2012/2024 (LRA); CKD-EPI 2021 (Inker, NEJM).");
}

// ===== PCR, RITMOS, ANAFILAXIA (adulto) =====
["pcr","cad","ritmo","anaf","tchoque","queim","eletr"].forEach(k=>NOKG.add(k));

function m_pcr(K, ped){
  const rows = K>0 ? emRows(EM_SEC.pcr, K, ped) : "";
  if(ped) return rows;
  const r = sv("pc_r");
  const sbv = rx("SBV — adulto", [["1","segurança da cena; responsividade; chamar ajuda e pedir DEA"],["2","respiração ausente ou gasping + checar pulso em até 10 s"],["3","compressões 100–120/min, 5–6 cm, retorno total, interrupção < 10 s"],["4","30:2 até via aérea avançada; depois 1 ventilação a cada 6 s"],["5","DEA assim que chegar; reiniciar RCP logo após o choque"]]);
  const alg = card("SAV — algoritmo", seg("pc_r",[["ch","FV / TV sem pulso"],["nch","AESP / assistolia"]])+
    ((!r||r==="ch")?tbl([["Choque","bifásico 120–200 J (ou o máximo do aparelho); monofásico 360 J"],["Após cada choque","RCP 2 min → checar ritmo"],["Adrenalina","1 mg EV/IO após o 2º choque, depois a cada 3–5 min"],["Amiodarona","300 mg após o 3º choque; depois 150 mg"],["ou Lidocaína",K>0?`1–1,5 mg/kg = ${fmtN(K,0)}–${fmtN(1.5*K,0)} mg; depois 0,5–0,75 mg/kg`:"1–1,5 mg/kg; depois 0,5–0,75 mg/kg"],["FV refratária","considerar troca de vetor (anteroposterior) ou desfibrilação sequencial dupla"]]):"")+
    ((!r||r==="nch")?tbl([["Adrenalina","1 mg EV/IO <b>o quanto antes</b>, a cada 3–5 min"],["Ritmo","checar a cada 2 min; se virar chocável → choque"],["Causas","buscar e tratar 5H e 5T (USG à beira-leito sem prolongar pausas)"]]):"")+
    Pp("Acesso EV periférico é a 1ª escolha; IO se EV não for possível. Capnografia: ETCO₂ ≥ 10 (ideal ≥ 20) indica RCP de qualidade; elevação súbita sugere RCE. Via aérea avançada sem interromper compressões.")+
    Pp("<b>5H:</b> hipóxia, hipovolemia, H⁺ (acidose), hipo/hipercalemia, hipotermia. <b>5T:</b> tensão (pneumotórax), tamponamento, tóxicos, trombose pulmonar, trombose coronária."));
  const pos = rx("Cuidados pós-PCR (RCE)", [["Via aérea","IOT, capnografia; SpO₂ 92–98%, PaCO₂ 35–45"],["Hemodinâmica","PAS ≥ 90 e PAM ≥ 65 (noradrenalina); evitar hipotensão"],["ECG 12 derivações","supra de ST ou instabilidade elétrica/hemodinâmica de causa cardíaca → cateterismo de urgência"],["Temperatura","controle ativo 32–37,5 °C por ≥ 24–36 h nos que não obedecem comandos; evitar febre por 72 h"],["Glicemia","evitar hipo e hiperglicemia (alvo ~140–180)"],["Convulsão","EEG se disponível; tratar crises clínicas"],["Neuroprognóstico","não antes de 72 h após normotermia"],["Exames","gasometria, lactato, eletrólitos, troponina, TC de crânio/tórax conforme suspeita"]]);
  return rows+sbv+alg+pos+REF("AHA 2025 (RCP e ACE); ILCOR 2025; Diretriz SBC de RCP 2019. Onde 2020 e 2025 divergem, segue 2025.");
}

function m_ritmo(K, ped){
  const qrs=sv("rt_qrs"), reg=sv("rt_reg"), p=sv("rt_p");
  let dx="";
  if(qrs==="l") dx = reg==="i" ? "QRS largo irregular: FA com aberrância/pré-excitação (FA + WPW: <b>não</b> usar adenosina, betabloqueador, BCC, digoxina → procainamida/amiodarona ou cardioversão) ou TV polimórfica (torsades → MgSO₄ 2 g)" : "QRS largo regular: <b>tratar como TV</b> até prova em contrário (instável → cardioversão 100 J sincronizada; estável → amiodarona 150 mg em 10 min ou adenosina se monomórfica regular)";
  else if(qrs==="e"){
    if(reg==="i") dx = p==="f"?"Flutter com condução variável":"Irregularmente irregular sem onda P: <b>fibrilação atrial</b> (tela FA)";
    else if(reg==="r") dx = p==="s"?"P antes de cada QRS: <b>taquicardia sinusal</b> — tratar a causa (dor, febre, hipovolemia, sepse, TEP)":p==="f"?"Ondas F em serra (D2, D3, aVF), ~150 bpm: <b>flutter atrial</b> 2:1":"Regular, ~150–250 bpm, sem P visível: <b>TSV (reentrada)</b> → manobra vagal modificada → adenosina 6 mg → 12 mg";
  }
  return pedBan(ped)+card("Identificar a taquiarritmia", Pp("<b>Instável?</b> (hipotensão, rebaixamento, dor torácica isquêmica, IC aguda, choque) → cardioversão sincronizada. Estável → identificar:")+
    Pp("<b>1. QRS</b>")+seg("rt_qrs",[["e","Estreito (< 120 ms)"],["l","Largo (≥ 120 ms)"]])+
    Pp("<b>2. Intervalo RR</b>")+seg("rt_reg",[["r","Regular"],["i","Irregular"]])+
    (qrs==="e"?Pp("<b>3. Atividade atrial</b>")+seg("rt_p",[["s","P antes de todo QRS"],["f","Ondas F (serrilhado)"],["n","Sem P visível"]]):"")+
    (dx?ban(qrs==="l"?"e":"w",dx):""))+
    rx("Bradiarritmias", [["BAV 1º grau","PR > 200 ms, todo P conduz"],["BAV 2º Mobitz I","PR alonga até falhar (benigno em geral)"],["BAV 2º Mobitz II","PR fixo com P bloqueada súbita → marca-passo"],["BAV 3º grau (total)","P e QRS dissociados → marca-passo"],["Instável","atropina 1 mg (até 3 mg) → adrenalina 2–10 mcg/min ou dopamina 5–20 mcg/kg/min → marca-passo transcutâneo (tela Bradiarritmias)"]])+
    rx("Ritmos de PCR", [["FV","ondas caóticas, sem QRS → chocar"],["TV sem pulso","QRS largo regular, sem pulso → chocar"],["AESP","ritmo organizado sem pulso → adrenalina + causas"],["Assistolia","confirmar em 2 derivações, ganho e cabos → adrenalina"]])+
    REF("AHA 2025 (ACLS); Treinamento de Ritmos — ACLS.");
}

function m_anaf(K, ped){
  const adr = K>0 ? Math.min(0.01*K,0.5) : 0.5;
  return pedBan(ped)+card("Diagnóstico (WAO 2020)", Pp("Início agudo (minutos a horas) com pele/mucosa (urticária, angioedema) + comprometimento respiratório, hipotensão/disfunção orgânica ou sintomas GI graves; <b>ou</b> hipotensão, broncoespasmo ou envolvimento laríngeo após exposição a alérgeno conhecido, mesmo sem lesão de pele."))+
    rx("Tratamento imediato", [
      ["Adrenalina IM (1 mg/mL)",`<b>${fmtN(adr,2)} mg = ${fmtN(adr,2)} mL</b> no vasto lateral da coxa; repetir a cada 5 min se necessário`],
      ["Posição","deitado com pernas elevadas (sentado se dispneia; decúbito lateral se gestante); não levantar de repente"],
      ["O₂ e volume","O₂ alto fluxo; SF/RL 1–2 L rápido (20 mL/kg) se hipotensão"],
      ["Refratária (após 2 doses IM + volume)","adrenalina em infusão 0,05–0,5 mcg/kg/min (1 mg em 100 mL SF = 10 mcg/mL"+(K>0?` → 0,1 mcg/kg/min = ${fmtN(mlhKg(0.1,K,10),1)} mL/h`:"")+"); evitar bolus EV fora de PCR"],
      ["Broncoespasmo persistente","salbutamol NBZ"],
      ["Em uso de betabloqueador","glucagon 1–5 mg EV em 5 min"],
      ["Anti-H1 / corticoide","<b>adjuvantes</b> (pele): não substituem nem atrasam a adrenalina"]
    ])+
    rx("Observação e alta", [["Observar","≥ 6 h (12–24 h se grave, ≥ 2 doses de adrenalina, asma grave ou bifásica prévia)"],["Alta","prescrever adrenalina autoinjetora, plano de ação escrito, anti-H1 por 3–5 dias; encaminhar ao alergista"],["Triptase","colher 1–2 h após o início (confirma)"]])+
    links(["adrenalina","metilpred","hidrocortisonaev","difenidramina","salbutamol"])+REF("WAO 2020 (Cardona); EAACI 2021; ASCIA 2024; Resuscitation Council UK 2021.");
}

// ===== EMERGÊNCIAS PEDIÁTRICAS E NEONATAL =====
// Referências principais: AHA/PALS 2025 (material PALS 2026), SBP Reanimação Neonatal 2022, SSC Pediátrico 2020 + Phoenix 2024,
// AES 2016 / ESETT, GINA 2024, ISPAD 2022, PALICC-2 2023, WAO 2020, MS/OMS (diarreia).
const PREF = t => `<p class="foot">Referências: ${t}</p>`;
const mm = (x,d=1) => fmtN(Math.round(x*Math.pow(10,d))/Math.pow(10,d), d);
// dose por kg → "X mg (Y mL)"
function dz(mgkg, K, max, conc, u="mg", min){
  let d = mgkg*K; let cap=""; if(max!=null && d>max){ d=max; cap=" · dose máx."; } if(min!=null && d<min){ d=min; cap=" · dose mín."; }
  const ml = conc ? ` = <b>${mm(d/conc,2)} mL</b>` : "";
  return `<b>${mm(d, d<1?2:1)} ${u}</b>${ml}${cap}`;
}
function idadeTxt(){ const a=idadeA(); if(!ok(a)) return null; return a<1 ? `${fmtN(Math.round(a*12))} meses` : `${fmtN(Math.round(a*10)/10)} anos`; }
function pesoEstimado(a){ if(!ok(a)) return NaN; if(a<1) return (a*12)/2+4; if(a<=5) return 2*a+8; if(a<=12) return 3*a+7; return NaN; }
const pedOnlyBan = ped => ped ? "" : ban("w","Protocolo pediátrico — mude a chave do topo para <b>Pediatria</b>.");
function tuboPed(a, K){
  if(ok(a) && a>=1){ const c=a/4+3.5; return {c, s:a/4+4, prof:3*c}; }
  if(ok(a) && a<1) return {c:a<0.5?3.0:3.5, s:a<0.5?3.5:4.0, prof:3*(a<0.5?3.0:3.5)};
  if(K>0){ const c=K<5?3.0:K<8?3.5:K<12?4.0:K<16?4.5:K<20?5.0:K<25?5.5:K<32?6.0:6.5; return {c, s:c+0.5, prof:3*c}; }
  return null;
}
const PAS_MIN = a => !ok(a) ? null : a<1/12 ? 60 : a<1 ? 70 : a<=10 ? Math.round(70+2*a) : 90;

// ---------- PCR PEDIÁTRICA ----------
function m_ppcr(K, ped){
  const r = sv("ppcr_r");
  const j1=Math.min(Math.round(2*K),200), j2=Math.min(Math.round(4*K),200), jmax=Math.min(Math.round(10*K),200);
  let h = pedOnlyBan(ped);
  h += card("RCP de alta qualidade (PALS/AHA 2025)", tbl([
    ["Frequência","100–120/min · minimizar pausas (< 10 s)"],
    ["Profundidade","≥ 1/3 do diâmetro AP — ~4 cm lactente · ~5 cm criança"],
    ["Relação sem via aérea avançada","1 socorrista 30:2 · 2 socorristas 15:2 (púbere: 30:2)"],
    ["Com via aérea avançada","Compressões contínuas + 1 ventilação a cada 2–3 s (20–30/min)"],
    ["Lactente","2 polegares com mãos envolvendo o tórax (2 socorristas)"],
    ["Troca de compressor","A cada 2 min (checagem de ritmo)"]])+
    Pp("Monitor/desfibrilador, O₂, acesso IV/IO (IO se IV não obtido rapidamente). Capnografia para qualidade da RCP e confirmar via aérea."));
  h += card("Ritmo", seg("ppcr_r",[["choc","Chocável · FV/TVSP"],["nchoc","Não chocável · AESP/assistolia"]])+
    (r==="choc" ? Pp(`<b>Choque → RCP 2 min → checar ritmo.</b> Adrenalina após o 2º choque; antiarrítmico após o 3º choque (refratário).`)
     : r==="nchoc" ? Pp(`<b>Adrenalina o mais rápido possível</b> (idealmente ≤ 5 min do início), depois a cada 3–5 min; RCP 2 min entre checagens.`) : ""));
  h += card(`Doses · ${fmtN(K)} kg`, tbl([
    ["Desfibrilação (bifásico)",`<b>${j1} J</b> (2 J/kg) → <b>${j2} J</b> (4 J/kg) → até ${jmax} J (≤ 10 J/kg ou dose adulta)`],
    ["Adrenalina IV/IO 0,01 mg/kg (0,1 mg/mL)", dz(0.01,K,1,0.1)+" · a cada 3–5 min"],
    ["Adrenalina ET 0,1 mg/kg (1 mg/mL)", dz(0.1,K,2.5,1)],
    ["Amiodarona 5 mg/kg bolus (50 mg/mL)", dz(5,K,300,50)+" · repetir até 3 doses (subsequentes máx. 150 mg)"],
    ["ou Lidocaína 1 mg/kg (20 mg/mL)", dz(1,K,100,20)],
    ["Sulfato de magnésio 25–50 mg/kg (torsades)", `${dz(25,K,2000)}–${dz(50,K,2000)}`],
    ["Glicose (hipoglicemia) 0,5–1 g/kg", `SG10% <b>${mm(5*K,0)}–${mm(10*K,0)} mL</b>`],
    ["Bicarbonato 8,4% 1 mEq/kg (não rotina)", `<b>${mm(K,0)} mEq = ${mm(K,0)} mL</b> (diluir 1:1 em < 2 anos)`],
    ["Gluconato de cálcio 10% 60 mg/kg (não rotina)", `<b>${mm(0.6*K,1)} mL</b> EV lento — hipocalcemia, hipercalemia, intox. BCC`]]));
  h += card("Adrenalina 0,1 mg/mL — como preparar", Pp("1 mL de adrenalina 1 mg/mL + 9 mL de SF 0,9% = 10 mL com <b>0,1 mg/mL</b>. Dose = 0,1 mL/kg. Flush de 5 mL de SF após cada droga."));
  h += card("Causas reversíveis (Hs e Ts)", tbl([
    ["Hipovolemia","Bolus 20 mL/kg cristaloide"],["Hipóxia","Ventilação/O₂ 100%"],["H⁺ (acidose)","Ventilação; bicarbonato se indicado"],
    ["Hipoglicemia","Glicose 0,5–1 g/kg"],["Hipo/hipercalemia","Cálcio, glicose+insulina, bicarbonato"],["Hipotermia","Reaquecer"],
    ["Tensão (pneumotórax)","Descompressão"],["Tamponamento","Pericardiocentese"],["Toxinas","Antídoto específico"],["Trombose coronária/pulmonar","Considerar trombólise"]]));
  h += card("Pós-PCR (RCE)", Pp("SpO₂ 94–99% · PaCO₂ normal (35–45) · PAS e PAM acima do <b>percentil 10</b> para idade · evitar febre (T ≤ 37,5 °C) · tratar convulsões (EEG se disponível) · glicemia normal. Ver “Pós-PCR”."));
  return h + PREF("AHA/PALS 2025 (material PALS 2026): adrenalina 0,01 mg/kg IV/IO e 0,1 mg/kg ET; desfibrilação 2 → 4 J/kg (máx. 10 J/kg); amiodarona 5 mg/kg até 3 doses ou lidocaína 1 mg/kg; magnésio 25–50 mg/kg (máx. 2 g).");
}
function m_ppos(K){
  const a=idadeA(), pm=PAS_MIN(a);
  return card("Metas pós-RCE", tbl([
    ["Oxigenação","SpO₂ 94–99% (evitar hiperóxia)"],["Ventilação","PaCO₂ 35–45 (normocapnia)"],
    ["Pressão",`PAS e PAM > percentil 10 para idade${pm?` · referência mínima de PAS ≈ <b>${pm} mmHg</b> (p5)`:""}`],
    ["Temperatura","Evitar febre: manter ≤ 37,5 °C (controle direcionado de temperatura)"],
    ["Glicemia","Normoglicemia; evitar hipoglicemia"],["Neurológico","EEG se coma; tratar convulsões"]]))+
    card("Vasoativos (se hipotensão após volume)", tbl([
      ["Adrenalina","0,1–1 mcg/kg/min (choque frio/disfunção miocárdica)"],["Noradrenalina","0,1–1 mcg/kg/min (choque quente/vasoplégico)"],
      ["Dobutamina / milrinona","Disfunção miocárdica com PA adequada"]])+Pp("Ver “Infusões contínuas” para mL/h pelo peso."))+
    PREF("AHA/PALS 2025 — cuidados pós-parada cardíaca (limiar de PA > p10; prevenção de hipertermia).");
}

// ---------- BRADI / TAQUI ----------
function m_pbradi(K, ped){
  return pedOnlyBan(ped)+card("Bradicardia com pulso e perfusão inadequada", Pp("FC < 60 com sinais de choque <b>apesar de oxigenação e ventilação adequadas</b> → iniciar RCP. Tratar hipóxia primeiro (causa mais comum em crianças).")+
    tbl([["Adrenalina IV/IO 0,01 mg/kg (0,1 mg/mL)", dz(0.01,K,1,0.1)+" · a cada 3–5 min"],
      ["Adrenalina infusão", "0,1–1 mcg/kg/min"],
      ["Atropina 0,02 mg/kg (0,25 mg/mL) — tônus vagal, BAV, colinérgico", dz(0.02,K,0.5,0.25,"mg",0.1)+" · repetir 1x em 5 min"],
      ["Atropina ET", `${mm(0.04*K,2)}–${mm(0.06*K,2)} mg (0,04–0,06 mg/kg)`]])+
    Pp("Considerar marca-passo transcutâneo (BAV total, doença do nó sinusal). Causas: hipóxia, hipotermia, HIC (Cushing), BAV pós-cirúrgico, intoxicação (betabloq., BCC, digoxina)."))+
    PREF("AHA/PALS 2025: atropina 0,02 mg/kg (mín. 0,1 mg; máx. 0,5 mg), pode repetir 1x; ET 0,04–0,06 mg/kg.");
}
function m_ptaqui(K, ped){
  return pedOnlyBan(ped)+card("Sinusal × TSV", tbl([["Sinusal","História compatível (febre, dor, desidratação), P normal, FC variável — lactente geralmente < 220, criança < 180"],
      ["TSV","Início/fim abruptos, P ausente/anormal, FC fixa — lactente ≥ 220, criança ≥ 180"]]))+
    card("TSV estável", Pp("Manobras vagais: lactente — gelo na face (sem ocluir vias aéreas); criança — Valsalva (soprar seringa), massagem carotídea não em lactente.")+
      tbl([["Adenosina 0,1 mg/kg (3 mg/mL) — push rápido + flush", dz(0.1,K,6,3)],["2ª dose 0,2 mg/kg", dz(0.2,K,12,3)]]))+
    card("Instável (hipotensão, má perfusão, rebaixamento)", tbl([
      ["Cardioversão sincronizada",`<b>${mm(0.5*K,1)}–${mm(K,1)} J</b> (0,5–1 J/kg) → <b>${mm(2*K,0)} J</b> (2 J/kg)`],
      ["Sedação (se não atrasar)","Cetamina 1 mg/kg ou midazolam 0,1 mg/kg"]])+Pp("Adenosina pode ser tentada se acesso imediato, sem atrasar a cardioversão."))+
    card("QRS largo (provável TV) — consultar especialista", tbl([
      ["Amiodarona 5 mg/kg EV em 20–60 min", dz(5,K,300,50)],["ou Procainamida 15 mg/kg em 30–60 min", dz(15,K,1000)]])+Pp("Não associar amiodarona e procainamida (QT). Verapamil não deve ser usado em lactentes."))+
    PREF("AHA/PALS 2025: adenosina 0,1 mg/kg (máx. 6 mg) → 0,2 mg/kg (máx. 12 mg); cardioversão 0,5–1 → 2 J/kg; amiodarona 5 mg/kg em 20–60 min.");
}

// ---------- VIA AÉREA / SRI ----------
function m_psri(K, ped){
  const a=idadeA(), t=tuboPed(a,K);
  const lam = !ok(a) ? "—" : a<0.08 ? "Reta 0–1 (Miller)" : a<1 ? "Reta 1 (Miller)" : a<2 ? "Reta 1 ou curva 1" : a<8 ? "Curva 2 (Mac)" : "Curva 2–3 (Mac)";
  const ml = K<5?"1":K<10?"1,5":K<20?"2":K<30?"2,5":K<50?"3":"4";
  const fluxoAp = !ok(a) ? "< 1 ano 5 L/min · 1–7 anos 10 L/min · ≥ 8 anos 15 L/min" : `<b>${a<1?5:a<8?10:15} L/min</b> (cateter nasal simples/nasofaríngeo)`;
  const cen = sv("psri_cen");
  const CEN = {sep:["Choque séptico","Cetamina"], asma:["Crise asmática grave","Cetamina"], mal:["Estado de mal epiléptico","Midazolam, propofol ou tiopental"], tce:["TCE","Etomidato, cetamina ou midazolam"], choq:["Choque não séptico","Cetamina ou etomidato"]};
  let h = pedOnlyBan(ped);
  h += card("Antes de intubar — avaliação",
    tbl([["LEMONS (via aérea difícil anatômica)","<b>L</b> olhar externamente · <b>E</b> regra 3-3-2 · <b>M</b> Mallampati · <b>O</b> obstrução/obesidade · <b>N</b> mobilidade cervical · <b>S</b> saturação"],
      ["CRASH (fisiologicamente difícil)","<b>C</b>onsumo O₂ ↑ · <b>R</b> falência de VD · <b>A</b>cidose · <b>S</b>aturação baixa · <b>H</b>ipotensão → ressuscitar antes (volume, vasoativo, O₂)"],
      ["História (SAMPLE)","Sinais/sintomas, alergias, medicações, passado médico, líquidos/última refeição, eventos"],
      ["Maior dificuldade","< 1 ano, ASA III–IV, Mallampati III–IV, síndromes genéticas"]])+
    Pp("Contraindicações absolutas da SRI: PCR, coma, obstrução total da via aérea, distorção anatômica facial/orofaríngea (via cirúrgica). Relativas: via aérea difícil anatômica/fisiológica — chamar ajuda/plano B."));
  h += card("Checklist pré-intubação", ["Plano A, B e C definidos; laringoscopista e limite de tentativas","Posição: conduto auditivo externo alinhado ao esterno (coxim)","Monitor completo + capnografia pronta","Acesso venoso funcionante (2 se possível)","Pré-oxigenação iniciada","Oxigenação apneica preparada","Aspirador ligado","Tubo do tamanho + 0,5 menor, fio-guia, cuff testado","Videolaringoscópio / laringoscópio testado","Bolsa-válvula-máscara, cânula orofaríngea, supraglótico de resgate","Drogas aspiradas e doses ditas em voz alta (indução, BNM, adrenalina)","Sedação contínua pós-IOT preparada"].map((t,i)=>chk("psri_c"+i,t)).join("")+
    Pp("Baseado em Miller et al., Emerg Med J 2023 (checklist pediátrico de via aérea na emergência)."));
  h += card("Oxigenação", tbl([
      ["Pré-oxigenação","2–5 min, alvo SpO₂ ~100% — máscara com reservatório, VNI ou cateter nasal de alto fluxo"],
      ["Oxigenação apneica (durante a laringoscopia)", fluxoAp+" · alternativa: CNAF 1–2 L/min por ano de idade"],
      ["Quando","Sempre em RN e lactentes (ESAIC/BJA 2024) e se alto risco de dessaturação (SBA 2024)"]])+
    ban("w","Bolsa autoinflável com válvula unidirecional (boca de peixe) <b>não</b> fornece O₂ contínuo a criança respirando espontaneamente."));
  h += card("Material", tbl([
      ["Tubo com cuff", t?`<b>${fmtN(t.c,1)}</b> (idade/4 + 3,5) · ter ±0,5 à mão`:"informe idade ou peso"],
      ["Tubo sem cuff", t?`${fmtN(t.s,1)} (idade/4 + 4)`:"—"],
      ["Profundidade (lábio)", t?`<b>${fmtN(Math.round(t.prof*2)/2,1)} cm</b> (3 × diâmetro do tubo)`:"—"],
      ["Lâmina", lam],["Máscara laríngea (resgate)", `nº ${ml}`],
      ["Laringoscopia","Videolaringoscópio é 1ª escolha em RN e lactentes (ESAIC/BJA 2024); usar fio-guia/bougie"]])+Pp("Tubos com cuff são preferíveis (pressão do cuff < 20–25 cmH₂O)."));
  h += card("Sedativo conforme o cenário", seg("psri_cen",[["sep","Sepse"],["asma","Asma"],["mal","Mal epil."],["tce","TCE"],["choq","Choque"]])+
    (cen&&CEN[cen]?ban("ok",`${CEN[cen][0]}: <b>${CEN[cen][1]}</b>`):Pp("Toque no cenário para ver o sedativo sugerido.")));
  h += card(`Pré-medicação · ${fmtN(K)} kg`, tbl([
      ["Atropina 0,02 mg/kg (máx. 0,5 mg) — NÃO é rotina (ILCOR)", dz(0.02,K,0.5,0.25,"mg",0.1)+" · considerar com succinilcolina em < 1 ano (alguns serviços < 5 anos) ou bradicardia"]]));
  h += card(`Indução · ${fmtN(K)} kg`, tbl([
      ["Cetamina 1–2 mg/kg (50 mg/mL) — choque, sepse, asma", `${dz(1,K,200,50)} – ${dz(2,K,200,50)}`],
      ["Etomidato 0,3 mg/kg (2 mg/mL) — estável CV; evidência insuficiente na sepse", dz(0.3,K,20,2)+" · mioclonias; supressão adrenal"],
      ["Midazolam 0,1–0,3 mg/kg (5 mg/mL) — evitar no choque", `${dz(0.1,K,10,5)} – ${dz(0.3,K,10,5)}`],
      ["Propofol 1–2 mg/kg (10 mg/mL) — evitar no choque", `${dz(1,K,200,10)} – ${dz(2,K,200,10)}`],
      ["Tiopental 2–5 mg/kg (25 mg/mL após diluir 1 g em 40 mL) — reduz PIC; evitar no choque", `${dz(2,K,500,25)} – ${dz(5,K,500,25)}`],
      ["Fentanil 1–2 mcg/kg (50 mcg/mL) — adjuvante", `${dz(1,K,100,50,"mcg")} – ${dz(2,K,100,50,"mcg")}`]]));
  h += card("Bloqueio neuromuscular", tbl([
      ["Rocurônio 1,2 mg/kg (10 mg/mL) — dose padrão", dz(1.2,K,120,10)+" · início ~1 min, duração ~60 min · reversor: sugamadex"],
      ["Succinilcolina — lactente 2 mg/kg; criança 1–1,5 mg/kg (10 mg/mL)", (ok(a)&&a<1?dz(2,K,150,10):dz(1.5,K,150,10))+" · início 30–45 s, duração 5–10 min"]])+
      Pp("Rocurônio 1,2 mg/kg oferece condições de intubação equivalentes à succinilcolina (Cochrane). Succinilcolina — CI: hipercalemia, distrofia muscular/doença neuromuscular, hipertermia maligna (dantrolene), > 24 h pós-trauma/queimadura. Efeitos: fasciculação, hipercalemia, ↑PIC/PIO, bradicardia/assistolia. Rocurônio: cautela na miastenia gravis."));
  h += card("Durante e após a intubação", tbl([
      ["Pressão cricoide","Opcional — suspender se dificultar ventilação ou intubação"],
      ["Tentativas","Limitar (≤ 2 por operador); dessaturação → abortar, ventilar com BVM ou supraglótico"],
      ["Confirmação","<b>Capnografia SEMPRE</b> (mais rápida e sensível) + ausculta, SpO₂, POCUS, Rx"],
      ["Sedação contínua","Fentanil 1–4 mcg/kg/h + midazolam 0,05–0,2 mg/kg/h ou cetamina 0,5–2 mg/kg/h"],
      ["Parâmetros","Ver “Ventilação mecânica”"]]));
  h += card("RN fora da sala de parto", Pp("Prever via aérea difícil · sedação adequada · <b>usar bloqueador neuromuscular</b> (aumenta sucesso) · videolaringoscópio com fio-guia como 1ª opção · oxigenação apneica · supraglótico como resgate · limitar tentativas · confirmar com capnografia · após extubação: CNAF ou CPAP."));
  return h + PREF("Sakano TS. Como abordar a SRI na criança e no adolescente — Masterclass PS ICr-HCFMUSP; Engstrom K, Am J Emerg Med 2023; Miller KA, Emerg Med J 2023; ESAIC/BJA joint guidelines 2024; SBA 2024; ILCOR (Maconochie, Circulation 2020); Cochrane rocurônio × succinilcolina; AHA/PALS 2025.");
}
function m_pvm(K, ped){
  const a=idadeA();
  const fr = !ok(a) ? "—" : a<1/12 ? "30–40" : a<1 ? "25–30" : a<5 ? "20–25" : a<12 ? "16–20" : "12–16";
  const ti = !ok(a) ? "—" : a<1/12 ? "0,3–0,4 s" : a<1 ? "0,5–0,6 s" : a<5 ? "0,6–0,7 s" : a<12 ? "0,7–0,8 s" : "0,8–1,0 s";
  const vc = K>0 ? `<b>${mm(6*K,0)}–${mm(8*K,0)} mL</b> (6–8 mL/kg)` : "—";
  return pedOnlyBan(ped)+card("Parâmetros iniciais", tbl([
      ["Modo","PCV (pressão controlada) ou VCV — ajustar pelo VC exalado"],
      ["Volume corrente", vc+" · PARDS com baixa complacência: 4–6 mL/kg"],
      ["Pressão inspiratória (PCV)","PIP para atingir o VC alvo (geralmente 12–20 acima da PEEP)"],
      ["Frequência respiratória", fr+" irpm (por idade)"],
      ["Tempo inspiratório", ti],["PEEP","5 cmH₂O (subir conforme FiO₂/oxigenação)"],
      ["FiO₂","Iniciar 1,0 e reduzir para SpO₂ 92–97%"]])+
      Pp("Peso: usar o peso real em lactentes/crianças pequenas; peso ideal pela estatura em crianças maiores e obesos."))+
    card("Limites protetores (PALICC-2)", tbl([["Pressão de platô","≤ 28 cmH₂O (≤ 29–32 se parede torácica rígida)"],["Driving pressure","≤ 15 cmH₂O"],["pH","7,15–7,30 tolerado (hipercapnia permissiva) se sem HIC/HP"],["SpO₂ PARDS grave","88–92% com PEEP ≥ 10"]]))+
    card("Suporte não invasivo", tbl([["Cateter nasal de alto fluxo","1–2 L/kg/min (bronquiolite: 2 L/kg/min), FiO₂ para SpO₂ ≥ 92%"],["CPAP / VNI","CPAP 5–7 cmH₂O; IPAP 10–14 / EPAP 5–6"]])+Pp("Reavaliar em 1–2 h: piora do esforço, FR, FiO₂ > 0,6 ou acidose → IOT."))+
    card("Piora aguda no intubado — DOPE", tbl([["D","Deslocamento do tubo"],["O","Obstrução (secreção, dobra)"],["P","Pneumotórax"],["E","Equipamento (ventilador, O₂)"]]))+
    PREF("PALICC-2 (Pediatr Crit Care Med 2023); AHA/PALS 2025; AMIB/SBP — ventilação mecânica em pediatria.");
}

// ---------- RESPIRATÓRIAS ----------
function m_pasma(K, ped){
  const a=idadeA();
  const jatos = ok(a)&&a<6 ? "2–4 jatos (grave: 4–6)" : "4–6 jatos (grave: 6–10)";
  const neb = Math.min(Math.max(0.15*K,2.5),5);
  return pedOnlyBan(ped)+card("Leve a moderada", tbl([
      ["Salbutamol spray 100 mcg + espaçador", `<b>${jatos}</b> a cada 20 min na 1ª hora`],
      ["ou Nebulização salbutamol 0,15 mg/kg (mín. 2,5; máx. 5 mg)", `<b>${mm(neb,2)} mg</b> = ${mm(neb/5,2)} mL (5 mg/mL) + SF 3 mL`],
      ["Ipratrópio (moderada/grave) — 1ª hora, 3 doses", ok(a)&&a>=12?"500 mcg (40 gotas)":ok(a)&&a<4?"125–250 mcg (10–20 gotas)":"250–500 mcg (20–40 gotas)"],
      ["Prednisolona 1–2 mg/kg/dia VO, 3–5 dias", dz(2,K,ok(a)&&a<2?20:ok(a)&&a<=5?30:40)],
      ["O₂","Iniciar se SpO₂ < 92%; alvo 92–95% (≤ 5 anos: ≥ 92%) — GINA 2026"]])+Pp("Usar o escore PRAM (Escores → Pediatria) para gravidade e reavaliação."))+
    card("Grave / falha", tbl([
      ["Sulfato de magnésio 25–50 mg/kg EV em 20 min (máx. 2 g; a partir de 2 anos)", `${dz(25,K,2000)} – ${dz(50,K,2000)}`],
      ["Metilprednisolona 1–2 mg/kg EV (máx. 60 mg)", dz(1,K,60)],
      ["Salbutamol contínuo (nebulização)","0,5 mg/kg/h (máx. 20 mg/h) — UTI"],
      ["Adrenalina IM (só se anafilaxia associada: antes do broncodilatador)", dz(0.01,K,(ok(a)?a<12:K<40)?0.3:0.5,1)]])+
      Pp("Sinais de gravidade: fala entrecortada, sonolência, tórax silencioso, SpO₂ < 92%, cianose. IOT é de alto risco — cetamina é o indutor preferido."))+
    PREF("GINA 2026; ASBAI/SBP 2021 — exacerbação de asma na criança; PRAM (Ducharme 2008).");
}
function m_pcrupe(K, ped){
  return pedOnlyBan(ped)+card("Gravidade (Westley)", tbl([["≤ 2","Leve"],["3–5","Moderado"],["6–11","Grave"],["≥ 12","Insuficiência respiratória iminente"]])+Pp("Calcule em Escores → Pediatria → Westley."))+
    card(`Tratamento · ${fmtN(K)} kg`, tbl([
      ["Dexametasona VO/IM/EV (todos, inclusive leve) 0,15–0,6 mg/kg", `${dz(0.15,K,10)} – ${dz(0.6,K,10)}`],
      ["Prednisolona (alternativa) 1 mg/kg", dz(1,K,40)],
      ["Adrenalina nebulizada (moderado/grave) 0,5 mL/kg de 1 mg/mL (máx. 5 mL)", `<b>${mm(Math.min(0.5*K,5),1)} mL</b> puro ou diluído em SF`],
      ["O₂","Se SpO₂ < 92%; manter a criança calma no colo"]])+
      Pp("Após adrenalina, observar 2–4 h (rebote). Alta: sem estridor em repouso, boa ingesta, cuidadores orientados. Pensar em epiglotite/traqueíte bacteriana se toxemia, sialorreia ou sem resposta."))+
    PREF("Bjornson & Johnson, CMAJ 2013; Cochrane (glicocorticoides no crupe) 2018; SBP.");
}
function m_pbronq(K, ped){
  return pedOnlyBan(ped)+card("Manejo (suporte)", tbl([
      ["Desobstrução nasal","Lavagem com SF e aspiração superficial antes das mamadas"],
      ["O₂","Se SpO₂ < 90–92% persistente"],["Hidratação","VO fracionada; SNG ou EV isotônica se ingesta < 50%"],
      ["Cateter nasal de alto fluxo","2 L/kg/min se falha do O₂ convencional"],
      ["Salina hipertônica 3%","Apenas em internados (não no PS)"]])+
      ban("w","NÃO usar de rotina: salbutamol, adrenalina, corticoide, antibiótico, fisioterapia respiratória."))+
    card("Critérios de internação", Pp("Idade < 3 meses ou prematuro < 32 sem (lactente pequeno), apneia, SpO₂ < 90–92% em ar ambiente, desconforto moderado/grave (tiragem, FR > 60–70), ingesta < 50%, desidratação, cardiopatia/pneumopatia crônica, imunodeficiência, condição social."))+
    PREF("SBP — Diretrizes para o manejo da infecção causada pelo VSR (2017/2024); AAP 2014; NICE NG9 (2021).");
}

// ---------- CHOQUE / SEPSE / FLUIDOS ----------
function m_psepse(K, ped){
  const a=idadeA(), neo = ok(a)&&a<1/12;
  return pedOnlyBan(ped)+card("Reconhecer (Phoenix 2024)", Pp("Sepse = infecção suspeita + escore Phoenix ≥ 2 (respiratório, cardiovascular, coagulação, neurológico). Choque séptico = sepse + ≥ 1 ponto cardiovascular. Calcule em Escores → Pediatria → Phoenix."))+
    card("1ª hora", tbl([
      ["Acesso","EV/IO em até 5 min; glicemia, lactato, hemocultura (sem atrasar ATB)"],
      ["Antibiótico","Choque: em até 1 h · sepse sem choque: em até 3 h"],
      ["Bolus (com UTI disponível)",`<b>${mm(10*K,0)}–${mm(20*K,0)} mL</b> (10–20 mL/kg) cristaloide balanceado, até 40–60 mL/kg na 1ª hora, reavaliando a cada bolus`],
      ["Sem UTI, COM hipotensão",`até <b>${mm(40*K,0)} mL</b> (40 mL/kg) na 1ª hora, em bolus de 10–20 mL/kg`],["Sem UTI e sem hipotensão","Não fazer bolus — manutenção e transferência"],
      ["Parar volume se","Hepatomegalia, estertores, piora do esforço respiratório"]]))+
    card("Vasoativos (após 40–60 mL/kg ou antes se sobrecarga)", tbl([
      ["Adrenalina","0,05–0,3 mcg/kg/min, se coração fraco (pode iniciar em acesso periférico)"],["Noradrenalina","0,05–0,3 mcg/kg/min (choque vasoplégico)"],
      ["Hidrocortisona (choque refratário a catecolamina)", dz(2,K,100)+" EV (1–2 mg/kg; ou 50–100 mg/m²/dia). Estabilizou com volume e vasoativo: não usar"]])+Pp("mL/h pelo peso em “Infusões contínuas”."))+
    card(`Antibiótico empírico · ${fmtN(K)} kg`, neo ? tbl([
      ["Ampicilina 50 mg/kg (100 mg/kg se meningite)", dz(50,K)],["+ Gentamicina 4–5 mg/kg", dz(4,K)],["ou + Cefotaxima 50 mg/kg (meningite)", dz(50,K)],["Aciclovir 20 mg/kg se suspeita de HSV", dz(20,K)]])
      : tbl([["Ceftriaxona 100 mg/kg (meningite/choque) — máx. 2 g/dose", dz(100,K,2000)],["Comunitária sem meningite: 50–75 mg/kg", dz(75,K,2000)],["+ Vancomicina 15 mg/kg (MRSA, meningite, cateter)", dz(15,K,1000)],["Foco abdominal: piperacilina-tazobactam 100 mg/kg (piperacilina)", dz(100,K,4000)]]))+
    card("Outros", Pp("Corrigir hipoglicemia e hipocalcemia. Metas: TEC ≤ 2 s, pulsos normais, diurese ≥ 1 mL/kg/h, estado mental normal, lactato em queda."))+
    PREF("Surviving Sepsis Campaign — Children 2026; Phoenix Sepsis Criteria (Schlapbach, JAMA 2024); ILAS pediatria.");
}
function m_phid(K, ped){
  const hs = K<=10 ? 4*K : K<=20 ? 40+2*(K-10) : 60+(K-20);
  const a=idadeA();
  return pedOnlyBan(ped)+card(`Manutenção (Holliday-Segar) · ${fmtN(K)} kg`, tbl([
      ["Volume", `<b>${mm(Math.min(hs,100),0)} mL/h</b> (≈ ${mm(Math.min(hs,100)*24,0)} mL/dia)`],
      ["Regra 4-2-1","4 mL/kg/h (até 10 kg) + 2 mL/kg/h (10–20 kg) + 1 mL/kg/h (> 20 kg); teto ≈ 100 mL/h"],
      ["Solução","Isotônica (SF 0,9% ou RL) + glicose 5% — AAP 2018 (evitar hipotônicas)"]]))+
    card("Desidratação — planos (MS/OMS)", tbl([
      ["Plano A (sem desidratação)","SRO após cada evacuação: < 1 ano 50–100 mL; 1–10 anos 100–200 mL; > 10 anos à vontade + zinco"],
      ["Plano B (desidratação)",`SRO <b>${mm(50*K,0)}–${mm(100*K,0)} mL</b> (50–100 mL/kg) em 4–6 h na unidade`],
      ["Plano C (grave) — expansão",ok(a)&&a<1?`< 1 ano: SF/RL <b>${mm(30*K,0)} mL</b> em 1 h + <b>${mm(70*K,0)} mL</b> em 5 h (OMS)`:`≥ 1 ano: SF/RL <b>${mm(30*K,0)} mL</b> em 30 min + <b>${mm(70*K,0)} mL</b> em 2h30 (OMS)`],
      ["Alternativa (MS)",`SF 0,9% <b>${mm(20*K,0)} mL</b> (20 mL/kg) em 30 min, repetir até hidratação`]])+
      Pp("Reavaliar a cada 15–30 min. Iniciar SRO assim que conseguir beber."))+
    card("Hipoglicemia (< 60 mg/dL; RN < 45)", tbl([
      ["Glicose 0,5–1 g/kg — SG10%", `<b>${mm(5*K,0)}–${mm(10*K,0)} mL</b> (5–10 mL/kg) · RN: 2 mL/kg = ${mm(2*K,1)} mL`],
      ["SG25% (acesso calibroso)", `${mm(2*K,0)}–${mm(4*K,0)} mL (2–4 mL/kg)`],
      ["Glucagon IM (sem acesso)", K<25?"0,5 mg":"1 mg"],
      ["Manutenção (VIG)", "6–8 mg/kg/min de glicose"]]))+
    PREF("Holliday & Segar 1957; Feld et al., AAP Clinical Practice Guideline Maintenance IV Fluids 2018; OMS/MS — Manejo do paciente com diarreia 2023; PALS 2025 (glicose 0,5–1 g/kg).");
}
function m_pcad(K, ped){
  return pedOnlyBan(ped)+card("Diagnóstico (ISPAD 2022)", Pp("Glicemia > 200 mg/dL + pH < 7,3 ou HCO₃ < 18 + cetonemia ≥ 3 mmol/L (ou cetonúria ≥ 2+). Grave: pH < 7,1 ou HCO₃ < 5."))+
    card(`Fluidos · ${fmtN(K)} kg`, tbl([
      ["Expansão inicial", `SF 0,9% ou RL <b>${mm(10*K,0)}–${mm(20*K,0)} mL</b> (10–20 mL/kg) em 20–30 min; repetir se choque`],
      ["Reposição", "Déficit estimado 5–10% + manutenção, em 24–48 h (cristaloide isotônico)"],
      ["Glicose","Adicionar SG5% (até SG10%) quando glicemia < 250–300 mg/dL ou queda > 90 mg/dL/h"]]))+
    card("Insulina e potássio", tbl([
      ["Insulina regular EV (iniciar 1 h após fluido, sem bolus)", `<b>${mm(0.05*K,2)}–${mm(0.1*K,2)} U/h</b> (0,05–0,1 U/kg/h) — 1 U/mL: mesmo valor em mL/h`],
      ["Potássio","40 mEq/L na solução após diurese e K < 5,5; se K < 3,5: repor antes da insulina"],
      ["Bicarbonato","Não usar (exceto pH < 6,9 com instabilidade ou hipercalemia grave)"]]))+
    card("Edema cerebral — tratar já na suspeita", Pp("Cefaleia, bradicardia, HAS, vômitos, rebaixamento, pupilas alteradas.")+
      tbl([["Manitol 20% 0,5–1 g/kg em 10–15 min", `<b>${mm(2.5*K,0)}–${mm(5*K,0)} mL</b>`],["ou NaCl 3% 2,5–5 mL/kg em 10–15 min", `<b>${mm(2.5*K,0)}–${mm(5*K,0)} mL</b>`],["Medidas","Cabeceira 30°, reduzir taxa de fluido, UTI"]]))+
    PREF("ISPAD Clinical Practice Consensus Guidelines 2022 — Diabetic ketoacidosis and hyperglycemic hyperosmolar state (Glaser et al.); SBD 2024.");
}

// ---------- NEURO ----------
function m_pconv(K, ped){
  const midIM = K<13 ? dz(0.2,K,10,5) : K<=40 ? "<b>5 mg</b> = 1 mL (13–40 kg)" : "<b>10 mg</b> = 2 mL (> 40 kg)";
  return pedOnlyBan(ped)+card("0–5 min · estabilizar", Pp("ABC, O₂, monitor, glicemia capilar (se < 60: SG10% 5 mL/kg), acesso EV/IO. Cronometrar a crise."))+
    card(`5–20 min · benzodiazepínico · ${fmtN(K)} kg`, tbl([
      ["Midazolam IM (5 mg/mL)", midIM],
      ["Midazolam intranasal 0,2–0,3 mg/kg (bucal 0,3–0,5)", `${dz(0.2,K,10,5)} – ${dz(0.3,K,10,5)}`],
      ["Midazolam EV 0,1–0,2 mg/kg", dz(0.15,K,10,5)],
      ["Diazepam EV 0,2–0,3 mg/kg (5 mg/mL)", dz(0.2,K,10,5)+" · pode repetir 1x em 5 min"],
      ["Diazepam retal 0,5 mg/kg", dz(0.5,K,20,5)]]))+
    card("20–40 min · 2ª linha (escolher uma)", tbl([
      ["Levetiracetam 60 mg/kg EV em 10–15 min (máx. 4.500 mg)", dz(60,K,4500,100)],
      ["Fenitoína 20 mg/kg EV (≤ 1 mg/kg/min, em SF)", dz(20,K,1500,50)],
      ["Valproato 40 mg/kg EV em 10 min (máx. 3.000 mg)", dz(40,K,3000,100)+" · evitar < 2 anos/hepatopatia"],
      ["Fenobarbital 20 mg/kg EV (1ª escolha no RN)", dz(20,K,1000,100)]])+Pp("ESETT: levetiracetam, fosfenitoína e valproato com eficácia semelhante (~50%)."))+
    card("> 40 min · refratário", tbl([["IOT + infusão","Midazolam 0,2 mg/kg bolus + 0,05–2 mg/kg/h; ou cetamina; ou tiopental/propofol (UTI)"],["EEG contínuo","Se disponível"]]))+
    card("Convulsão febril", Pp("Simples (< 15 min, generalizada, única em 24 h, 6 m–5 a): sem anticonvulsivante, sem exames de rotina, tratar a causa da febre. Punção lombar se sinais meníngeos ou < 12 meses sem vacinação completa/uso prévio de ATB."))+
    PREF("AES Guideline 2016 (Glauser); ESETT (Kapur, NEJM 2019); AAP — Febrile seizures 2011; SBP.");
}

// ---------- ANAFILAXIA / REVERSÃO ----------
function m_panaf(K, ped){
  return pedOnlyBan(ped)+card(`Adrenalina IM — 1ª linha · ${fmtN(K)} kg`, tbl([
      ["Adrenalina 1 mg/mL IM vasto lateral 0,01 mg/kg", dz(0.01,K,(ok(idadeA())?idadeA()<12:K<40)?0.3:0.5,1)+" · máx. 0,3 mg (adolescente 0,5) · repetir a cada 5–15 min (até 3)"],
      ["Autoinjetor", K<25?"0,15 mg (7,5–25 kg)":"0,3 mg (≥ 25 kg)"]])+Pp("Decúbito com pernas elevadas (sentar se dispneia). O₂ alto fluxo."))+
    card("Adjuvantes", tbl([
      ["Cristaloide (hipotensão): 10 mL/kg em 5 min, repetir até 30 mL/kg na 1ª hora", `<b>${mm(10*K,0)} mL</b> por vez, até <b>${mm(30*K,0)} mL</b>`],
      ["Salbutamol (broncoespasmo persistente)","Spray 4–10 jatos ou nebulização 2,5–5 mg"],
      ["Difenidramina 1 mg/kg EV/IM (só sintomas cutâneos)", dz(1,K,50,50)],
      ["Metilprednisolona 1–2 mg/kg (não é 1ª linha)", dz(1,K,125)]]))+
    card("Refratária", tbl([["Adrenalina infusão","0,1–1 mcg/kg/min (ver Infusões contínuas)"],["Glucagon (uso de betabloqueador)","20–30 mcg/kg EV (máx. 1 mg)"]])+Pp("Observar 6–8 h se leve; 24–48 h se grave. Alta com autoinjetor prescrito e plano escrito."))+
    PREF("WAO Anaphylaxis Guidance 2020; ASBAI 2022; PALS 2025 (adrenalina IM 0,01 mg/kg a cada 5–15 min).");
}
function m_prev(K, ped){
  return pedOnlyBan(ped)+card(`Reversão · ${fmtN(K)} kg`, tbl([
      ["Naloxona — apneia/intoxicação opioide 0,1 mg/kg (0,4 mg/mL)", dz(0.1,K,2,0.4)+" · repetir a cada 2–3 min"],
      ["Naloxona — depressão iatrogênica leve 1–5 mcg/kg", `${dz(0.001,K,null,0.4)} – ${dz(0.005,K,null,0.4)}`],
      ["Flumazenil 0,01 mg/kg (0,1 mg/mL)", dz(0.01,K,0.2,0.1)+" · repetir até total 0,05 mg/kg ou 1 mg"]])+
      Pp("Flumazenil: não usar em uso crônico de benzodiazepínico, epilepsia ou coingestão de tricíclico (convulsão). Duração curta — observar ressedação."))+
    PREF("PALS 2025; AAP — naloxone dosing; bula ANVISA.");
}

// ---------- INFUSÕES CONTÍNUAS ----------
function m_pinf(K, ped){
  if(!(K>0)) return ban("w","Informe o peso.");
  const row=(dose,u,mlh)=>[`${fmtN(dose,3)} ${u}`,`<b>${mm(mlh,1)} mL/h</b>`];
  const regraMin=(nome, fator, unidadeBase, doses, amp, faixa)=>{ const mg=fator*K; const conc=mg*1000/50; // mcg/mL
    return card(nome, Pp(`Preparo: <b>${mm(mg,2)} mg</b> (${fator} × peso) + SG5%/SF qsp <b>50 mL</b> → 1 mL/h = <b>${fmtN(fator/3,3)} ${unidadeBase}</b>. ${amp}`)+
      tbl(doses.map(d=>row(d,unidadeBase,d*K*60/conc)))+Pp(faixa)); };
  const fixa=(nome, prep, conc, u, doses, faixa, perMin)=>card(nome, Pp(prep)+tbl(doses.map(d=>row(d,u,d*K*(perMin?60:1)/conc)))+Pp(faixa));
  let h = pedOnlyBan(ped) + Pp(`Regra prática por peso (seringa de 50 mL). Peso: <b>${fmtN(K)} kg</b>.${K>40?" Acima de 40 kg, considerar as diluições padrão de adulto.":""}`);
  h += regraMin("Adrenalina", 0.3, "mcg/kg/min", [0.05,0.1,0.3,0.5,1], "Ampola 1 mg/mL.", "Faixa 0,05–1 mcg/kg/min.");
  h += regraMin("Noradrenalina (base)", 0.3, "mcg/kg/min", [0.05,0.1,0.3,0.5,1], "Ampola 4 mg base/4 mL (1 mg/mL de base).", "Faixa 0,05–1 mcg/kg/min.");
  h += regraMin("Milrinona", 0.3, "mcg/kg/min", [0.25,0.5,0.75], "Ampola 1 mg/mL.", "Faixa 0,25–0,75 mcg/kg/min (sem ataque se hipotensão). Ajustar na DRC.");
  h += regraMin("Dobutamina", 3, "mcg/kg/min", [5,10,15,20], "Ampola 250 mg/20 mL (12,5 mg/mL).", "Faixa 5–20 mcg/kg/min.");
  h += regraMin("Dopamina", 3, "mcg/kg/min", [5,10,15,20], "Ampola 50 mg/10 mL (5 mg/mL).", "Faixa 5–20 mcg/kg/min (preferir adrenalina/noradrenalina).");
  h += fixa("Midazolam", "50 mg (10 mL de 5 mg/mL) + 40 mL SF = <b>1 mg/mL</b>.", 1, "mg/kg/h", [0.05,0.1,0.2], "Faixa 0,05–0,2 mg/kg/h (estado de mal: até 2 mg/kg/h).", false);
  h += fixa("Fentanil", "500 mcg (10 mL de 50 mcg/mL) + 40 mL SF = <b>10 mcg/mL</b>.", 10, "mcg/kg/h", [1,2,3,4], "Faixa 1–4 mcg/kg/h.", false);
  h += fixa("Cetamina", "500 mg (10 mL de 50 mg/mL) + 40 mL SF = <b>10 mg/mL</b>.", 10, "mg/kg/h", [0.5,1,2], "Faixa 0,5–2 mg/kg/h.", false);
  h += fixa("Insulina regular (CAD)", "50 U + 50 mL SF = <b>1 U/mL</b> (desprezar 20 mL no equipo).", 1, "U/kg/h", [0.05,0.1], "Faixa 0,05–0,1 U/kg/h.", false);
  h += fixa("Alprostadil (PGE1) — cardiopatia canal-dependente", "500 mcg (1 mL) + SG5% qsp 50 mL = <b>10 mcg/mL</b>.", 10, "mcg/kg/min", [0.01,0.05,0.1], "Ataque 0,05–0,1; manutenção 0,01–0,05 mcg/kg/min. Apneia frequente — preparar via aérea.", true);
  return h + PREF("AHA/PALS 2025 (faixas de infusão); SSC Pediátrico 2020; ISPAD 2022; protocolos institucionais de diluição por peso. Confira a padronização da sua unidade.");
}

// ---------- SINAIS VITAIS E MATERIAL ----------
function m_pvit(K, ped){
  const a=idadeA();
  const VIT=[["Recém-nascido (0–28 d)",1/12,"100–205","40–60","67–84"],["Lactente (1–12 m)",1,"100–180","30–53","72–104"],["1–2 anos",3,"98–140","22–37","86–106"],["3–5 anos",6,"80–120","20–28","89–112"],["6–11 anos",12,"75–118","18–25","97–120"],["12–15 anos",16,"60–100","12–20","110–131"]];
  const lin = ok(a) ? VIT.find(v=>a<v[1])||VIT[VIT.length-1] : null;
  const pe = pesoEstimado(a), t=tuboPed(a,K);
  let h = card("Sinais vitais normais (PALS)", (lin?ban("ok",`${esc(idadeTxt())}: FC <b>${lin[2]}</b> · FR <b>${lin[3]}</b> · PAS <b>${lin[4]}</b> mmHg`):"")+
    `<table><tr><td><b>Idade</b></td><td><b>FC · FR · PAS</b></td></tr>${VIT.map(v=>`<tr><td>${v[0]}</td><td>${v[2]} · ${v[3]} · ${v[4]}</td></tr>`).join("")}</table>`+
    Pp(`Hipotensão (PAS < p5): RN < 60 · 1–12 m < 70 · 1–10 anos < 70 + 2 × idade · > 10 anos < 90.${ok(a)?` Para esta idade: <b>< ${PAS_MIN(a)} mmHg</b>.`:""}`));
  h += card("Peso estimado (APLS)", (ok(pe)?ban("ok",`Estimado para ${esc(idadeTxt())}: <b>${mm(pe,1)} kg</b>${K>0?` · informado ${fmtN(K)} kg`:""}`):"")+
    tbl([["0–12 meses","(meses ÷ 2) + 4"],["1–5 anos","(2 × idade) + 8"],["6–12 anos","(3 × idade) + 7"]])+Pp("Preferir peso medido ou fita de Broselow."));
  h += card("Material por idade/peso", tbl([
    ["Tubo com cuff", t?`${fmtN(t.c,1)} · fixar em ${fmtN(Math.round(t.prof*2)/2,1)} cm`:"informe idade ou peso"],
    ["Máscara laríngea", !(K>0)?"—":`nº ${K<5?"1":K<10?"1,5":K<20?"2":K<30?"2,5":K<50?"3":"4"}`],
    ["Sonda nasogástrica / vesical", t?`${Math.round(2*t.c)} Fr (≈ 2 × tubo)`:"—"],
    ["Dreno de tórax", t?`${Math.round(4*t.c)}–${Math.round(4*t.c)+4} Fr (≈ 4 × tubo; hemotórax maior)`:"—"],
    ["Acesso IO","Tíbia proximal (1–2 cm abaixo da tuberosidade, face medial); úmero em maiores"],
    ["Pás do desfibrilador", !(K>0)?"—":K<10?"Infantis (< 10 kg ou < 1 ano)":"Adulto"]]));
  return h + PREF("AHA/PALS 2025 — sinais vitais normais e hipotensão por idade; APLS (peso estimado).");
}

// ---------- NEONATAL ----------
function m_neo(K, ped){
  const ig = svn("neo_ig");
  const pre = ok(ig) && ig<34;
  const tubo = !(K>0) ? (ok(ig)? (ig<28?2.5:ig<34?3.0:ig<38?3.5:"3,5–4,0") : null) : (K<1?2.5:K<2?3.0:K<3?3.5:"3,5–4,0");
  const prof = K>0 ? mm(6+K,1) : null;
  let h = card("Dados do RN", grid(2, numF("neo_ig","IG (semanas)")+`<div class="svF"><label>Peso (kg)</label><div style="font-size:17px;font-weight:800;padding:3px 0">${K>0?fmtN(K):"use o campo Peso"}</div></div>`)+
    Pp("Antecipação: equipe treinada, sala 23–26 °C, material testado (balão, máscaras 00/0/1, laringoscópio, cânulas 2,5–4,0, aspirador, oxímetro, monitor de 3 derivações)."));
  h += card("Ao nascer — 3 perguntas", Pp("Gestação a termo? Respirando ou chorando? Tônus muscular bom?")+
    tbl([["Sim às 3 (≥ 34 sem)","Clampeamento tardio do cordão ≥ 60 s; contato pele a pele; secar e aquecer"],
      ["Não a alguma","Clampeamento imediato (ou ≤ 30–60 s se possível) → mesa de reanimação"],
      ["< 34 semanas","Saco plástico sem secar + touca; clampeamento 30–60 s se vigoroso"]]));
  h += card("Passos iniciais (até 30 s)", Pp("Calor radiante · cabeça em leve extensão (coxim sob ombros) · aspirar boca e narinas <b>só se obstrução</b> · secar e desprezar campo úmido (≥ 34 sem) · avaliar FC (estetoscópio 6 s × 10) e respiração."));
  h += card("Minuto de ouro — VPP", (pre?ban("w","< 34 semanas: iniciar com FiO₂ 30%."):"")+tbl([
    ["Indicação","Apneia, respiração irregular/gasping ou FC < 100 bpm"],
    ["Iniciar","Até 60 s de vida, com máscara facial"],["Frequência","40–60/min (“aperta-solta-solta”)"],
    ["Pressão","PIP 20–25 cmH₂O (até 30–40 se necessário) · PEEP 5"],
    ["O₂ inicial", pre?"30% (< 34 semanas)":"21% — ar ambiente (≥ 34 semanas)"],
    ["Monitorização","Oxímetro no pulso radial direito + monitor cardíaco"]])+
    Pp("Reavaliar após 30 s de VPP efetiva. FC < 100 → corrigir técnica (ajustar máscara, reposicionar, aspirar, abrir boca, aumentar pressão) e considerar cânula traqueal/máscara laríngea."));
  h += card("SpO₂ alvo pré-ductal (mão direita)", tbl([["Até 5 min","70–80%"],["5–10 min","80–90%"],["> 10 min","85–95%"]]));
  h += card("Massagem cardíaca", tbl([
    ["Indicação","FC < 60 bpm após 30 s de VPP efetiva (preferir com via aérea avançada)"],
    ["Técnica","2 polegares sobre o terço inferior do esterno; profundidade 1/3 do diâmetro AP"],
    ["Relação","3:1 — 90 compressões + 30 ventilações/min"],["O₂","Aumentar FiO₂ para 100%"],["Reavaliar","A cada 60 s"]]));
  h += card(`Medicações · ${K>0?fmtN(K)+" kg":"informe o peso"}`, !(K>0)?Pp("Informe o peso estimado do RN."):tbl([
    ["Indicação","FC < 60 após 60 s de massagem + VPP com O₂ 100%"],
    ["Adrenalina EV/IO 0,02 mg/kg (0,1 mg/mL)", `<b>${mm(0.02*K,3)} mg = ${mm(0.2*K,2)} mL</b> (0,01–0,03 mg/kg) · a cada 3–5 min`],
    ["Adrenalina endotraqueal 0,05–0,1 mg/kg", `${mm(0.5*K,2)}–${mm(K,2)} mL da 0,1 mg/mL (única vez, enquanto obtém acesso)`],
    ["Expansor SF 0,9% 10 mL/kg em 5–10 min", `<b>${mm(10*K,0)} mL</b> — se suspeita de hipovolemia/perda sanguínea`],
    ["Preparo da adrenalina","1 mL de 1 mg/mL + 9 mL SF = 0,1 mg/mL"],
    ["Via preferida","Cateter venoso umbilical (inserir 2–4 cm até refluxo)"]]));
  h += card("Via aérea", tbl([
    ["Cânula traqueal", tubo!=null?`<b>${typeof tubo==="number"?fmtN(tubo,1):tubo}</b> (< 1 kg/28 sem 2,5 · 1–2 kg 3,0 · 2–3 kg 3,5 · > 3 kg 3,5–4,0)`:"informe peso ou IG"],
    ["Profundidade (lábio)", prof?`<b>${prof} cm</b> (6 + peso em kg)`:"6 + peso (kg) cm"],
    ["Lâmina","Reta nº 00 (prematuro extremo), 0 (prematuro), 1 (termo)"],["Máscara laríngea","nº 1 (≥ 34 semanas / ≥ 2 kg)"]]));
  h += card("Pós-reanimação", Pp("Temperatura axilar 36,5–37,5 °C · glicemia (alvo > 45 mg/dL nas primeiras horas) · avaliar hipotermia terapêutica se ≥ 35–36 semanas com encefalopatia hipóxico-isquêmica (iniciar em até 6 h, centro de referência) · considerar interromper após ~20 min de assistolia com reanimação adequada (decisão de equipe)."));
  return h + PREF("Sociedade Brasileira de Pediatria — Programa de Reanimação Neonatal: Reanimação do recém-nascido ≥ 34 semanas e < 34 semanas em sala de parto, diretrizes 2022; ILCOR/AHA 2025 Neonatal Life Support.");
}

// ---------- DILUIÇÕES no modo pediatria ----------
function vDilPed(){
  const K=kg();
  return `<div class="head"><div class="hrow" style="min-height:34px">${BACK("Início")}<span style="flex:1"></span>${modeToggle()}</div></div>
  <div class="lt">Diluições pediátricas</div>${svBox()}${m_pinf(K,true)}`;
}

const EM_ESP_PED = [
  ["pcard","heart","PCR e arritmias",["ppcr","ppos","pbradi","ptaqui"]],
  ["pneo","baby","Neonatal (sala de parto)",["neo"]],
  ["presp","lungs","Via aérea e respiratórias",["psri","pvm","pasma","pcrupe","pbronq"]],
  ["pchoq","drop","Sepse, fluidos e CAD",["psepse","phid","pcad"]],
  ["pneur","brain","Convulsão",["pconv"]],
  ["pout","alert","Anafilaxia e reversão",["panaf","prev"]],
  ["pinfg","syr","Infusões contínuas",["pinf"]],
  ["pref","list","Sinais vitais e material",["pvit"]],
  ["phosp","syr","Medicamentos EV",["hospmeds"]]
];
const EM_C_PED = {
  ppcr:["zap","PCR pediátrica",m_ppcr], ppos:["heart","Pós-PCR",m_ppos], pbradi:["slow","Bradicardia",m_pbradi], ptaqui:["act","Taquicardias / TSV",m_ptaqui],
  neo:["baby","Reanimação neonatal",m_neo], psri:["tube","Intubação (SRI)",m_psri], pvm:["vent","Ventilação mecânica",m_pvm], pasma:["lungs","Crise de asma",m_pasma],
  pcrupe:["wind","Crupe (laringite)",m_pcrupe], pbronq:["lungs","Bronquiolite",m_pbronq], psepse:["drop","Sepse / choque séptico",m_psepse], phid:["drop","Hidratação / hipoglicemia",m_phid],
  pcad:["flask","CAD pediátrica",m_pcad], pconv:["zap","Estado de mal epiléptico",m_pconv], panaf:["alert","Anafilaxia",m_panaf], prev:["undo","Reversão (naloxona/flumazenil)",m_prev],
  pinf:["syr","Infusões contínuas (mL/h)",m_pinf], pvit:["list","Sinais vitais, peso e material",m_pvit]
};
["pvit","neo"].forEach(k=>NOKG.add(k));

// ===== CONDUTAS DO DIA A DIA (adulto) =====
const O="Uso oral", T="Uso tópico", IMv="Uso intramuscular", NAS="Uso nasal", INA="Uso inalatório", OFT="Uso oftálmico", OTO="Uso otológico";
const it = (nome, via, pos, q, atb) => ({nome, via, pos, q, atb:!!atb});
const DIP = it("Dipirona 1 g comprimido",O,"Tomar 1 comprimido via oral de 6/6 horas, se dor ou febre.","1 caixa (10 comprimidos)");
const PAR = it("Paracetamol 750 mg comprimido",O,"Tomar 1 comprimido via oral de 6/6 horas, se dor ou febre (máximo 4 comprimidos/dia).","1 caixa (20 comprimidos)");
const IBU = it("Ibuprofeno 600 mg comprimido",O,"Tomar 1 comprimido via oral de 8/8 horas, após as refeições, por 5 dias.","15 comprimidos");
const NAP = it("Naproxeno 500 mg comprimido",O,"Tomar 1 comprimido via oral de 12/12 horas, após as refeições, por 5 dias.","10 comprimidos");
const SRO = it("Sais de reidratação oral (SRO) envelope",O,"Diluir 1 envelope em 1 litro de água filtrada. Beber aos poucos ao longo do dia e após cada evacuação líquida.","5 envelopes");
const ONDA = it("Ondansetrona 8 mg comprimido orodispersível",O,"Dissolver 1 comprimido na boca de 8/8 horas, se náuseas ou vômitos.","10 comprimidos");
const SF = it("Soro fisiológico 0,9% (frasco)",NAS,"Lavar as narinas com 5–10 mL em cada narina, 3 a 4 vezes ao dia.","1 frasco");

const COND_G = [["resp","Respiratórias / ORL"],["dor","Dor e musculoesquelético"],["gi","Gastrointestinais"],["uro","Urinárias e ginecológicas"],["pele","Pele e feridas"],["outros","Outros"]];
const COND = [
// ---- RESPIRATÓRIAS / ORL
{id:"ivas", g:"resp", n:"Resfriado comum (IVAS)", d:"Viral e autolimitado (7–10 dias). <b>Antibiótico não</b> — não encurta nem previne complicação. Secreção amarela/verde não indica bactéria.",
 upa:[["Dipirona","1 g VO/EV se febre/dor"]], alta:[DIP, SF, it("Loratadina 10 mg comprimido",O,"Tomar 1 comprimido via oral 1 vez ao dia, se coriza ou espirros, por até 5 dias.","1 caixa")],
 orient:"Hidratação, repouso relativo, mel para a tosse (adulto). Retornar se febre > 3 dias, falta de ar, dor no peito, piora após melhora inicial ou sintomas > 10 dias.", ref:"Ministério da Saúde; NICE 2019; CDC."},
{id:"gripe", g:"resp", n:"Síndrome gripal / influenza", d:"Febre súbita + tosse ou dor de garganta + cefaleia/mialgia. <b>Oseltamivir</b> para grupos de risco (≥ 60 anos, gestante/puérpera, doença crônica, imunossupressão, obesidade IMC ≥ 40, indígena) ou sinais de agravamento — idealmente em até 48 h, mas indicado mesmo depois. Síndrome respiratória aguda grave (SpO₂ < 95%, dispneia, hipotensão) → internar e notificar.",
 upa:[["Dipirona","1 g VO/EV"]], alta:[it("Oseltamivir 75 mg cápsula",O,"Tomar 1 cápsula via oral de 12/12 horas por 5 dias.","10 cápsulas"), DIP, PAR],
 orient:"Isolamento até 24 h sem febre, máscara, higiene das mãos. Vacina anual. Retornar se falta de ar, dor no peito, confusão, piora da febre após 3 dias.", ref:"Ministério da Saúde — Protocolo de Tratamento de Influenza 2023."},
{id:"faring", g:"resp", n:"Faringoamigdalite", d:"Maioria viral. Usar o escore de Centor/McIsaac. Estreptocócica sem tratamento: risco de febre reumática e abscesso.",
 score:()=>{ const v=fv(); const s=(isOn("ce_feb")?1:0)+(isOn("ce_tos")?1:0)+(isOn("ce_lin")?1:0)+(isOn("ce_exs")?1:0)+(ok(v.id)?(v.id>=45?-1:v.id<15?1:0):0);
   return card("Centor / McIsaac", chk("ce_feb","Febre > 38 °C")+chk("ce_tos","Ausência de tosse")+chk("ce_lin","Linfonodo cervical anterior doloroso")+chk("ce_exs","Exsudato ou edema amigdaliano")+Pp(`Idade (do topo da Emergência): ${ok(v.id)?(v.id>=45?"≥ 45 → −1":"15–44 → 0"):"não informada"}`)+
     `<div class="v">Escore ${s} ${s>=4?kc("e","≥ 4: tratar (ou teste rápido)"):s>=2?kc("w","2–3: teste rápido; tratar se positivo"):kc("ok","≤ 1: viral, sem antibiótico")}</div>`); },
 upa:[["Dipirona","1 g VO/EV"],["Penicilina benzatina","1.200.000 UI IM dose única (se indicado antibiótico e adesão duvidosa)"]],
 alta:[it("Amoxicilina 500 mg cápsula",O,"Tomar 1 cápsula via oral de 8/8 horas por 10 dias.","30 cápsulas",true), DIP, IBU],
 alt:"Alérgico à penicilina: azitromicina 500 mg 1×/dia por 5 dias, ou clindamicina 300 mg 8/8h por 10 dias.",
 orient:"Hidratação e alimentação pastosa. Retornar se dificuldade para engolir saliva, trismo, voz abafada, desvio da úvula (abscesso), falta de ar.", ref:"IDSA 2012; SBP/ABORL; Centor 1981, McIsaac 1998."},
{id:"sinus", g:"resp", n:"Rinossinusite aguda", d:"Viral na maioria. Bacteriana se: sintomas ≥ 10 dias sem melhora, quadro grave ≥ 3–4 dias (febre ≥ 39 °C + secreção purulenta/dor facial) ou piora após melhora inicial (dupla piora).",
 upa:[["Dipirona","1 g"]], alta:[SF, it("Budesonida spray nasal 64 mcg",NAS,"Aplicar 2 jatos em cada narina 1 vez ao dia por 14 dias.","1 frasco"), DIP],
 altAtb:[it("Amoxicilina + clavulanato 875/125 mg comprimido",O,"Tomar 1 comprimido via oral de 12/12 horas por 5 a 7 dias.","14 comprimidos",true)],
 alt:"Antibiótico só nos critérios de bacteriana. Alérgico: doxiciclina 100 mg 12/12h ou levofloxacino 500 mg/dia por 5–7 dias.",
 orient:"Lavagem nasal com soro várias vezes ao dia. Retornar se edema/vermelhidão ao redor dos olhos, alteração visual, cefaleia intensa, rigidez de nuca.", ref:"IDSA 2012; ABORL-CCF/EPOS 2020."},
{id:"otite", g:"resp", n:"Otite (média e externa)", d:"<b>Média aguda:</b> otalgia + abaulamento da membrana timpânica. <b>Externa:</b> dor à tração do pavilhão, conduto edemaciado; frequente após água/coçar.",
 upa:[["Dipirona","1 g"]], alta:[it("Amoxicilina 500 mg cápsula",O,"Otite média: tomar 1 cápsula via oral de 8/8 horas por 7 dias.","21 cápsulas",true), it("Ciprofloxacino + hidrocortisona solução otológica",OTO,"Otite externa: pingar 3 gotas no ouvido afetado de 12/12 horas por 7 dias.","1 frasco"), DIP],
 alt:"Usar a amoxicilina na otite média e as gotas na externa (remova o que não se aplica). Alérgico: azitromicina. Externa em diabético/imunossuprimido com dor intensa: otite externa maligna → encaminhar.",
 orient:"Não molhar o ouvido (algodão com vaselina no banho), não usar cotonete. Retornar se febre persistente, dor atrás da orelha, edema retroauricular, paralisia facial.", ref:"AAO-HNS 2014 (otite externa); NICE 2022."},
{id:"pacamb", g:"resp", n:"Pneumonia (ambulatorial)", d:"Usar CRB-65 (Emergência › Infecciosas › PAC): 0 = ambulatorial; ≥ 1 avaliar; SpO₂ < 92% → internar.",
 upa:[["Amoxicilina","1 g VO (1ª dose) ou ceftriaxona 1 g IM/EV"]], alta:[it("Amoxicilina 500 mg cápsula",O,"Tomar 2 cápsulas (1 g) via oral de 8/8 horas por 5 dias.","30 cápsulas",true), DIP],
 altAtb:[it("Amoxicilina + clavulanato 875/125 mg comprimido",O,"Com comorbidade: tomar 1 comprimido via oral de 12/12 horas por 5 dias.","10 comprimidos",true), it("Azitromicina 500 mg comprimido",O,"Tomar 1 comprimido via oral 1 vez ao dia por 3 dias.","3 comprimidos",true)],
 alt:"Sem comorbidade: amoxicilina (ou azitromicina). Com comorbidade (DPOC, IC, DM, DRC, etilismo) ou ATB nos últimos 3 meses: amoxicilina-clavulanato + azitromicina, ou levofloxacino 750 mg/dia.",
 orient:"Reavaliação em 48–72 h. Retornar se falta de ar, confusão, febre persistente após 72 h de antibiótico, não conseguir tomar o remédio.", ref:"ATS/IDSA 2019; SBPT 2018."},
{id:"asmaalta", g:"resp", n:"Asma — alta após crise leve/moderada", d:"Alta se SpO₂ ≥ 94% em ar ambiente, PFE > 60–80%, estável 1 h após o último broncodilatador.",
 upa:[["Salbutamol spray 100 mcg","4–6 jatos com espaçador 20/20 min na 1ª hora (grave: 6–10)"],["Prednisona","40–50 mg VO"]],
 alta:[it("Prednisona 20 mg comprimido",O,"Tomar 2 comprimidos (40 mg) via oral pela manhã por 5 dias.","10 comprimidos"), it("Budesonida + formoterol 200/6 mcg cápsula ou inalador",INA,"Inalar 1 dose de 12/12 horas e 1 dose extra se falta de ar (máximo 12 doses/dia).","1 frasco/caixa"), it("Salbutamol spray 100 mcg",INA,"Inalar 2 a 4 jatos com espaçador se falta de ar.","1 frasco")],
 orient:"Técnica inalatória com espaçador, evitar gatilhos, consulta em até 7 dias. Retornar se precisar do resgate mais de 4/4h, falar com dificuldade, lábios roxos.", ref:"GINA 2025."},
// ---- DOR / MSK
{id:"colrenal", g:"dor", n:"Cólica renal", d:"AINE é a 1ª escolha (mais eficaz que opioide). Hidratação venosa forçada não ajuda. Antiespasmódico é opcional. Infecção + obstrução (febre) ou rim único/IRA = urgência urológica.",
 upa:[["Cetoprofeno","100 mg EV em SF 100 mL (se função renal normal)"],["Dipirona","1 g EV"],["Morfina","2–4 mg EV se refratária"],["Escopolamina","opcional"]],
 alta:[it("Cetoprofeno 100 mg comprimido",O,"Tomar 1 comprimido via oral de 12/12 horas, após as refeições, por 5 dias.","10 comprimidos"), DIP, it("Tansulosina 0,4 mg cápsula",O,"Tomar 1 cápsula via oral 1 vez ao dia, à noite, por até 4 semanas ou até a eliminação do cálculo.","30 cápsulas")],
 alt:"Tansulosina (terapia expulsiva) para cálculo distal de 5–10 mm. Nifedipino é inferior. Evitar AINE em DRC, gestante, idoso frágil.",
 orient:"Beber água (urina clara), coar a urina para recolher o cálculo. Retornar se febre, vômitos que impedem tomar o remédio, dor refratária, parar de urinar. Exame de imagem e urologia.", ref:"EAU 2025 (urolitíase); AUA 2016."},
{id:"lomb", g:"dor", n:"Lombalgia aguda", d:"Sinais de alarme: idade > 50 com 1º episódio, febre, perda de peso/câncer, trauma, imunossupressão, uso de drogas EV, déficit neurológico progressivo, <b>retenção urinária/anestesia em sela (cauda equina)</b>. Sem alarme: não precisa de imagem.",
 upa:[["Dipirona","1 g EV/VO"],["Cetoprofeno","100 mg EV/IM ou outro AINE"]],
 alta:[NAP, DIP, it("Ciclobenzaprina 5 mg comprimido",O,"Tomar 1 comprimido via oral à noite por até 7 dias (causa sonolência).","7 comprimidos")],
 alt:"Evitar opioide e repouso no leito. Calor local. Prognóstico bom: 90% melhoram em 6 semanas.",
 orient:"Manter-se ativo, calor local, evitar repouso prolongado. Retornar se fraqueza nas pernas, dormência na região genital/anal, perda de controle da urina/fezes, febre.", ref:"ACP 2017; NICE 2020."},
{id:"cerv", g:"dor", n:"Cervicalgia / torcicolo", d:"Alarme: trauma, déficit neurológico, febre, cefaleia súbita (dissecção arterial), rigidez com febre (meningite).",
 upa:[["Dipirona","1 g"],["Cetoprofeno","100 mg IM/EV"]], alta:[NAP, DIP, it("Ciclobenzaprina 5 mg comprimido",O,"Tomar 1 comprimido via oral à noite por até 7 dias.","7 comprimidos")],
 orient:"Calor local, alongamento suave, manter atividade. Retornar se fraqueza/dormência nos braços, febre, cefaleia intensa.", ref:"NICE CKS 2023."},
{id:"cef", g:"dor", n:"Cefaleia primária (enxaqueca/tensional)", d:"Sem sinais de alarme (Emergência › Neurológicas › Cefaleia). Evitar opioide.",
 upa:[["Dipirona","1 g EV"],["Metoclopramida","10 mg EV"],["Cetoprofeno","100 mg EV"],["Dexametasona","10 mg EV só na enxaqueca moderada a grave, sobretudo > 48–72 h (reduz a recorrência)"]],
 alta:[NAP, it("Metoclopramida 10 mg comprimido",O,"Tomar 1 comprimido via oral de 8/8 horas se náuseas, por até 3 dias.","10 comprimidos"), DIP],
 orient:"Limitar analgésico a menos de 10 dias por mês. Diário de cefaleia. Encaminhar se ≥ 4 crises/mês. Retornar se a pior dor da vida, febre, rigidez de nuca, fraqueza, alteração visual ou da fala.", ref:"AHS 2016/2025."},
{id:"entorse", g:"dor", n:"Entorse de tornozelo", d:"Regras de Ottawa — RX se dor no maléolo E qualquer:",
 score:()=>{ const x=["ot_lat","ot_med","ot_5","ot_nav","ot_and"].some(isOn); return card("Regras de Ottawa (tornozelo/pé)", chk("ot_lat","Dor à palpação da borda posterior/ponta do maléolo lateral (6 cm distais)")+chk("ot_med","Dor à palpação da borda posterior/ponta do maléolo medial")+chk("ot_5","Dor na base do 5º metatarso")+chk("ot_nav","Dor no navicular")+chk("ot_and","Incapaz de dar 4 passos (na hora e no exame)")+`<div class="v">${x?kc("w","RX indicado"):kc("ok","RX dispensável")}</div>`); },
 upa:[["Dipirona","1 g"],["Gelo e elevação",""]], alta:[IBU, DIP, it("Diclofenaco gel 10 mg/g",T,"Aplicar no local 3 vezes ao dia por 7 dias.","1 bisnaga")],
 orient:"POLICE: proteção, carga progressiva conforme tolerância, gelo 20 min 3–4×/dia nas primeiras 48 h, compressão (tornozeleira/enfaixamento), elevação. Imobilização funcional, não gessar entorse simples. Retornar se não conseguir apoiar após 5–7 dias.", ref:"Stiell 1992 (Ottawa Ankle Rules); KNGF 2018."},
{id:"gota", g:"dor", n:"Gota — crise aguda", d:"Monoartrite (hálux) com dor intensa e eritema. Excluir artrite séptica (febre, prótese, punção se dúvida).",
 upa:[["Naproxeno","500 mg VO ou cetoprofeno 100 mg EV"],["Gelo","local"]],
 alta:[it("Colchicina 0,5 mg comprimido",O,"Tomar 2 comprimidos (1 mg) agora e 1 comprimido (0,5 mg) após 1 hora. A partir do dia seguinte, 1 comprimido de 12/12 horas até a melhora.","1 caixa (30 comprimidos)"), NAP],
 alt:"Escolher UM: colchicina em dose baixa, AINE ou prednisona 30–40 mg/dia por 5 dias (se DRC/contraindicação a AINE). <b>Não suspender o alopurinol</b> se já usa; não iniciar durante a crise.",
 orient:"Gelo, repouso da articulação, evitar álcool (cerveja), carnes vermelhas e frutos do mar em excesso, refrigerante. Acompanhamento para ácido úrico.", ref:"ACR 2020; EULAR 2016."},
// ---- GI
{id:"gastro", g:"gi", n:"Gastroenterite aguda", d:"Maioria viral. Antibiótico só se disenteria com febre/toxemia, imunossupressão (Emergência › Infecciosas › Diarreia).",
 upa:[["Ondansetrona","8 mg EV/VO"],["Hidratação","SRO ou SF/RL EV se desidratado"]],
 alta:[SRO, ONDA, it("Racecadotrila 100 mg cápsula",O,"Tomar 1 cápsula via oral de 8/8 horas enquanto houver diarreia (máximo 7 dias).","1 caixa"), it("Saccharomyces boulardii 200 mg cápsula",O,"Tomar 1 cápsula via oral de 12/12 horas por 5 dias.","10 cápsulas")],
 orient:"Beber líquidos aos poucos, manter alimentação leve. Retornar se sangue nas fezes, febre alta, sinais de desidratação (boca seca, pouca urina, tontura), vômitos que impedem beber.", ref:"ACG 2016; OMS."},
{id:"disp", g:"gi", n:"Dispepsia / gastrite", d:"Alarme (EDA): ≥ 60 anos com sintoma novo, perda de peso, disfagia, vômitos persistentes, anemia, sangramento, massa. Lembrar de IAM inferior (ECG) e colelitíase.",
 upa:[["Omeprazol","40 mg EV"],["Hidróxido de alumínio/magnésio","10–20 mL VO"],["Escopolamina","se cólica"]],
 alta:[it("Omeprazol 20 mg cápsula",O,"Tomar 1 cápsula via oral em jejum, 30 minutos antes do café, por 4 a 8 semanas.","1 caixa (28 cápsulas)"), it("Hidróxido de alumínio + magnésio suspensão",O,"Tomar 10 mL via oral até 4 vezes ao dia, se queimação.","1 frasco")],
 orient:"Evitar AINE, álcool, tabagismo, refeições volumosas à noite. Pesquisar H. pylori na atenção primária. Retornar se vômitos com sangue, fezes pretas, dor intensa.", ref:"ACG/CAG 2017 (dispepsia); Maastricht VI 2022."},
{id:"const", g:"gi", n:"Constipação intestinal", d:"Alarme: sangramento, perda de peso, anemia, > 50 anos com mudança do hábito, história familiar de câncer de cólon. Excluir obstrução/fecaloma.",
 upa:[["Fecaloma","lavagem/fleet enema ou extração manual"]],
 alta:[it("Macrogol 3350 (polietilenoglicol) 17 g sachê",O,"Diluir 1 sachê em 200 mL de água e tomar 1 a 2 vezes ao dia, ajustando até evacuações macias.","1 caixa"), it("Lactulose 667 mg/mL xarope",O,"Alternativa: tomar 15–30 mL via oral 1 a 2 vezes ao dia.","1 frasco"), it("Bisacodil 5 mg comprimido",O,"Se sem evacuar por 3 dias: tomar 2 comprimidos à noite.","1 caixa")],
 orient:"Fibras (25–30 g/dia), água, atividade física, não segurar a vontade. Revisar remédios constipantes (opioide, ferro, anticolinérgico).", ref:"AGA 2023 / ACG 2023 (constipação crônica)."},
{id:"hemor", g:"gi", n:"Doença hemorroidária", d:"Trombose externa < 72 h com dor intensa: excisão do trombo (cirurgião). Sangramento com anemia ou > 45 anos: colonoscopia.",
 upa:[["Dipirona","1 g"]],
 alta:[it("Policresuleno + cinchocaína pomada",T,"Aplicar na região anal 2 a 3 vezes ao dia, após evacuar e higienizar, por 7 a 10 dias.","1 bisnaga"), it("Psyllium 5,85 g sachê",O,"Diluir 1 sachê em 200 mL de água 1 a 2 vezes ao dia.","1 caixa"), DIP],
 orient:"Banho de assento morno 3×/dia por 10 min, fibras e água, evitar esforço e ficar muito tempo sentado no vaso, higiene com água em vez de papel.", ref:"ASCRS 2018 (hemorroidas)."},
// ---- URO / GINECO
{id:"cist", g:"uro", n:"Cistite (mulher)", d:"Não complicada: sem febre, dor lombar, gestação, sonda ou anomalia urológica. Urocultura dispensável no caso típico.",
 upa:[], alta:[it("Nitrofurantoína 100 mg cápsula",O,"Tomar 1 cápsula via oral de 6/6 horas por 5 dias.","20 cápsulas",true), it("Fenazopiridina 200 mg comprimido",O,"Tomar 1 comprimido via oral de 8/8 horas por até 2 dias (deixa a urina laranja).","6 comprimidos")],
 altAtb:[it("Fosfomicina trometamol 3 g envelope",O,"Alternativa: diluir 1 envelope em água e tomar em dose única, à noite, após esvaziar a bexiga.","1 envelope",true)],
 alt:"2ª linha: cefadroxila 500 mg 12/12h por 5–7 dias; SMX-TMP 800/160 12/12h por 3 dias se resistência local < 20%. Gestante, homem, pielonefrite: Emergência › Infecciosas › ITU.",
 orient:"Hidratação, não segurar a urina, urinar após a relação. Retornar se febre, dor lombar, vômitos ou sem melhora em 48–72 h.", ref:"IDSA 2011/2025; EAU 2025."},
{id:"pielo", g:"uro", n:"Pielonefrite (ambulatorial)", d:"Febre + dor lombar/Giordano. Ambulatorial se tolera VO, sem sepse, não gestante, sem obstrução. Urocultura antes do antibiótico.",
 upa:[["Ceftriaxona","1 g EV/IM (1ª dose)"],["Dipirona","1 g EV"],["Hidratação","SF 500–1.000 mL se desidratado"]],
 alta:[it("Ciprofloxacino 500 mg comprimido",O,"Tomar 1 comprimido via oral de 12/12 horas por 7 dias.","14 comprimidos",true), DIP, ONDA],
 orient:"Retorno em 48–72 h com urocultura. Retornar antes se vômitos, piora da febre, tontura, pouca urina.", ref:"IDSA 2011; EAU 2025."},
{id:"vagin", g:"uro", n:"Corrimento vaginal", d:"<b>Candidíase:</b> grumoso, prurido. <b>Vaginose:</b> homogêneo, odor de peixe, pH > 4,5. <b>Tricomoníase:</b> amarelo-esverdeado, bolhoso, colo em framboesa (tratar parceria). Dor pélvica/febre → DIP.",
 upa:[], alta:[it("Fluconazol 150 mg cápsula",O,"Candidíase: tomar 1 cápsula via oral em dose única.","1 cápsula"), it("Metronidazol 250 mg comprimido",O,"Vaginose/tricomoníase: tomar 2 comprimidos (500 mg) via oral de 12/12 horas por 7 dias. Não ingerir álcool.","28 comprimidos",true)],
 alt:"Prescrever só o que corresponde ao quadro. Gestante: candidíase só tópico (miconazol creme 7 noites).",
 orient:"Evitar duchas, roupas apertadas e úmidas. Testes rápidos de HIV/sífilis. Preservativo.", ref:"Ministério da Saúde — PCDT IST 2022; FEBRASGO."},
{id:"uret", g:"uro", n:"Uretrite / corrimento uretral", d:"Tratar gonococo e clamídia juntos. Tratar parcerias dos últimos 60 dias. Testes rápidos de HIV, sífilis e hepatites; oferecer PEP/PrEP.",
 upa:[["Ceftriaxona","500 mg IM dose única"],["Azitromicina","1 g VO dose única (supervisionada)"]],
 alta:[it("Azitromicina 500 mg comprimido",O,"Tomar 2 comprimidos (1 g) via oral em dose única (se não tomou na unidade).","2 comprimidos",true)],
 orient:"Abstinência sexual por 7 dias após o tratamento (e da parceria). Preservativo. Notificação conforme o agravo.", ref:"Ministério da Saúde — PCDT IST 2022."},
{id:"sonda", g:"uro", n:"Retenção urinária / sondagem vesical", d:"Causas: HPB, fármacos (anticolinérgico, opioide, antigripal), fecaloma, pós-anestesia, lesão medular/cauda equina (examinar!).",
 tabela:[["Sonda","Foley 16 Fr (homem) / 14 Fr (mulher); hematúria com coágulo: 3 vias 20–22 Fr"],["Anestesia","lidocaína gel 2% 10–20 mL na uretra masculina, aguardar 3–5 min"],["Esvaziamento","pode drenar todo o volume de uma vez (clampeamento intermitente não previne hematúria/hipotensão)"],["Falha","não forçar; tentar Coudé; urologista (cistostomia)"],["Alta","sonda de demora + tansulosina 0,4 mg/dia; urologia em 7–14 dias para teste sem sonda"]],
 upa:[], alta:[it("Tansulosina 0,4 mg cápsula",O,"Tomar 1 cápsula via oral 1 vez ao dia, à noite.","30 cápsulas")],
 orient:"Cuidados com a sonda: bolsa abaixo da bexiga, higiene diária, não desconectar. Retornar se febre, sonda sem drenar, sangue com coágulos.", ref:"EAU 2023 (sintomas do trato urinário inferior masculino)."},
// ---- PELE
{id:"celul", g:"pele", n:"Celulite / erisipela", d:"Demarcar a borda com caneta. Sinais sistêmicos, imunossupressão, face/periorbitária ou progressão rápida → EV/internação. Fasciite: dor desproporcional, bolhas hemorrágicas, crepitação.",
 upa:[["Dipirona","1 g"],["Cefalexina","1ª dose 1 g VO"]],
 alta:[it("Cefalexina 500 mg cápsula",O,"Tomar 1 cápsula via oral de 6/6 horas por 7 dias.","28 cápsulas",true), DIP],
 alt:"Erisipela típica: amoxicilina 500 mg 8/8h. Alérgico: clindamicina 300–450 mg 8/8h. Abscesso: drenar ± SMX-TMP. Duração 5–7 dias.",
 orient:"Repouso com o membro elevado, tratar frieira/micose entre os dedos. Retornar se a vermelhidão passar da marca, febre, bolhas escuras, dor muito intensa.", ref:"IDSA 2014."},
{id:"impet", g:"pele", n:"Impetigo", d:"Crostas melicéricas. Localizado: tópico. Extenso ou bolhoso: oral.",
 upa:[], alta:[it("Mupirocina 20 mg/g pomada",T,"Remover as crostas com água e sabão e aplicar 3 vezes ao dia por 5 a 7 dias.","1 bisnaga",true)],
 altAtb:[it("Cefalexina 500 mg cápsula",O,"Se extenso: tomar 1 cápsula via oral de 6/6 horas por 7 dias.","28 cápsulas",true)],
 orient:"Unhas curtas, não coçar, toalhas individuais. Pode voltar à escola/trabalho 24 h após iniciar o antibiótico.", ref:"IDSA 2014."},
{id:"escab", g:"pele", n:"Escabiose", d:"Prurido noturno, lesões em interdígitos, punhos, cintura, genitais; outros contatos com prurido. Tratar todos os contactantes ao mesmo tempo.",
 dyn:()=>{ const K=kg(); const cp = K>=80?Math.round(0.2*K/6*2)/2 : K>=66?2.5: K>=51?2: K>=36?1.5: K>=25?1:0.5; return K>0?Pp(`Ivermectina para ${fmtN(K,0)} kg: <b>${fmtN(cp,1)} comprimido(s) de 6 mg</b> (200 mcg/kg).`):Pp("Informe o peso (topo da Emergência) para calcular a ivermectina."); },
 upa:[], alta:[it("Permetrina 5% loção",T,"Aplicar do pescoço aos pés à noite, deixar agir 8–12 horas e tomar banho. Repetir após 7 dias.","1 frasco"), it("Ivermectina 6 mg comprimido",O,"Tomar a dose conforme o peso (200 mcg/kg) em jejum, dose única. Repetir após 7 dias.","1 caixa"), it("Hidroxizina 25 mg comprimido",O,"Tomar 1 comprimido via oral à noite se coceira, por 7 dias.","7 comprimidos")],
 orient:"Lavar roupas de cama e de uso em água quente (ou guardar em saco fechado por 3 dias). O prurido pode durar até 4 semanas após a cura.", ref:"IUSTI 2017; Ministério da Saúde."},
{id:"mord", g:"pele", n:"Mordedura de animal", d:"Lavar abundantemente com água e sabão. Avaliar profilaxia da raiva (protocolo MS: espécie, gravidade, observação do cão/gato por 10 dias) e tétano.",
 upa:[["Limpeza","água e sabão, irrigação com SF"],["Vacina antirrábica / soro","conforme protocolo MS"],["dT","se indicado"]],
 alta:[it("Amoxicilina + clavulanato 875/125 mg comprimido",O,"Tomar 1 comprimido via oral de 12/12 horas por 5 dias.","10 comprimidos",true), DIP],
 alt:"Profilaxia antibiótica: mordedura de gato, mão/face/genital, ferimento profundo/puntiforme, imunossupressão. Evitar sutura primária em mão.",
 orient:"Seguir o esquema da vacina antirrábica nas datas marcadas. Retornar se vermelhidão, pus, febre.", ref:"IDSA 2014; Ministério da Saúde — Profilaxia da raiva humana 2024."},
{id:"ferida", g:"pele", n:"Ferimento / profilaxia do tétano", d:"Ferida limpa e pequena × outras (suja, perfurante, mordedura, queimadura, necrose).",
 tabela:[["< 3 doses ou desconhecido — ferida limpa","vacina (dT)"],["< 3 doses ou desconhecido — outras","vacina + imunoglobulina antitetânica (ou soro)"],["≥ 3 doses, última < 5 anos","nada"],["≥ 3 doses, 5–10 anos","limpa: nada · outras: reforço"],["≥ 3 doses, > 10 anos","reforço (dT)"],["Sutura","até 6–8 h (face até 24 h); retirar pontos: face 5 dias, couro cabeludo/tronco 7–10, membros 10–14"]],
 upa:[], alta:[DIP],
 orient:"Manter limpo e seco 24–48 h, depois lavar com água e sabão. Retornar se vermelhidão, calor, pus, febre.", ref:"Ministério da Saúde — Calendário Nacional de Vacinação; Guia de Vigilância 2024."},
{id:"urtic", g:"pele", n:"Urticária aguda", d:"Pesquisar anafilaxia (respiratório, hipotensão, GI) → adrenalina IM. Gatilhos: infecção viral, fármacos (AINE, antibiótico), alimentos.",
 upa:[["Anti-H1","dexclorfeniramina 2 mg VO ou difenidramina 50 mg EV"],["Prednisona","40 mg VO se extensa"]],
 alta:[it("Loratadina 10 mg comprimido",O,"Tomar 1 comprimido via oral 1 vez ao dia por 7 dias (pode aumentar até 2 vezes ao dia se necessário).","1 caixa"), it("Prednisona 20 mg comprimido",O,"Se lesões extensas: tomar 2 comprimidos (40 mg) pela manhã por 3 a 5 dias.","10 comprimidos")],
 orient:"Evitar o desencadeante, AINE e banho quente. Retornar imediatamente se inchaço de lábios/língua, falta de ar, tontura.", ref:"EAACI/GA²LEN/WAO 2022."},
{id:"conj", g:"pele", n:"Conjuntivite", d:"<b>Viral:</b> secreção aquosa, folículos, linfonodo pré-auricular, muito contagiosa. <b>Bacteriana:</b> secreção purulenta, olhos colados. <b>Alérgica:</b> prurido. Alarme: dor intensa, baixa visual, fotofobia, olho vermelho unilateral sem secreção, usuário de lente → oftalmologista.",
 upa:[], alta:[it("Lágrima artificial (carmelose 0,5%) colírio",OFT,"Pingar 1 gota em cada olho de 4/4 horas.","1 frasco"), it("Tobramicina 0,3% colírio",OFT,"Bacteriana: pingar 1 gota no olho afetado de 4/4 horas por 7 dias.","1 frasco",true)],
 alt:"Antibiótico só na bacteriana. Não usar colírio com corticoide sem avaliação oftalmológica.",
 orient:"Compressas frias, lavar as mãos, não compartilhar toalha, não usar lente de contato até resolver. Afastamento enquanto houver secreção (viral: ~7 dias).", ref:"AAO PPP 2023 (conjuntivite)."},
// ---- OUTROS
{id:"ansied", g:"outros", n:"Crise de ansiedade / pânico", d:"Excluir causa orgânica conforme o quadro: ECG (dor torácica), glicemia, SpO₂, hipertireoidismo, intoxicação/abstinência. Rastrear risco de suicídio.",
 upa:[["Abordagem","ambiente calmo, respiração lenta (4 s inspirar / 6 s expirar), validação"],["Se necessário","diazepam 5–10 mg VO ou clonazepam 0,5 mg SL"]],
 alta:[],
 alt:"Evitar prescrever benzodiazepínico para casa (dependência). Encaminhar à UBS/CAPS para tratamento (ISRS + psicoterapia).",
 orient:"A crise é desconfortável, mas não é perigosa e passa em minutos. Respiração lenta, evitar cafeína e álcool. Procurar a UBS/CAPS. CVV 188 se pensamentos de se machucar.", ref:"NICE 2020 (pânico); ABP."},
{id:"vert", g:"outros", n:"Vertigem posicional (VPPB)", d:"Crises < 1 min ao virar na cama/olhar para cima. Dix-Hallpike → manobra de Epley. Tontura contínua com nistagmo: HINTS (Emergência › Neurológicas › Vertigem).",
 upa:[["Manobra de Epley","resolve na maioria"],["Dimenidrinato","50 mg EV/VO se náusea intensa"]],
 alta:[it("Dimenidrinato + piridoxina 50 mg/10 mg comprimido",O,"Tomar 1 comprimido via oral de 6/6 horas se tontura ou náusea, por no máximo 3 dias.","12 comprimidos")],
 orient:"Evitar movimentos bruscos nas primeiras 24 h; a tontura pode voltar (repetir a manobra). Retornar se tontura contínua, fala enrolada, visão dupla, fraqueza, dificuldade para andar.", ref:"AAO-HNS 2017 (VPPB)."},
{id:"dengue", g:"outros", n:"Dengue — grupos A e B", d:"Sem sinais de alarme. Grupo B (prova do laço +, gestante, < 2 ou ≥ 65 anos, comorbidade, risco social): hemograma antes da alta. Classificação: Emergência › Infecciosas › Dengue.",
 dyn:()=>{ const K=kg(); return K>0?Pp(`Hidratação oral para ${fmtN(K,0)} kg: <b>${fmtN(60*K,0)} mL/dia</b> — ${fmtN(20*K,0)} mL de SRO + ${fmtN(40*K,0)} mL de água, sucos, chás.`):Pp("Informe o peso (topo da Emergência) para calcular a hidratação."); },
 upa:[["Dipirona","1 g VO/EV"]], alta:[SRO, DIP, PAR],
 alt:"<b>Proibido:</b> AAS, AINE, corticoide. Notificar.",
 orient:"Beber 60 mL/kg/dia (1/3 soro de reidratação). Retornar no dia em que a febre baixar (fase crítica) e IMEDIATAMENTE se: dor abdominal forte, vômitos persistentes, sangramento, tontura/desmaio, sonolência ou agitação, pouca urina.", ref:"Ministério da Saúde — Dengue: diagnóstico e manejo clínico 2024."}
];

function vCond(){
  const c = S.modo==="adulto" && S.cond && COND.find(x=>x.id===S.cond);
  if(!c && S.modo==="crianca") return `<div class="head"><div class="hrow" style="min-height:34px">${BACK("Início")}<span style="flex:1"></span>${modeToggle()}</div></div><div class="lt">Condutas pediátricas</div>
    <div class="banner w">As condutas do dia a dia pediátricas (receita de alta por peso) ainda serão montadas. Por enquanto use a <b>Emergência pediátrica</b> e os medicamentos (doses por peso).</div>
    <div class="cseg" style="margin-top:10px"><button data-v2="emerg">Abrir Emergência pediátrica</button></div>`;
  if(!c){
    const q=(S.condq||"").toLowerCase();
    const lista = COND.filter(x=>!q || (x.n+" "+x.d).toLowerCase().includes(q));
    const grupos = COND_G.map(([g,t])=>{ const xs=lista.filter(x=>x.g===g); return xs.length?`<div class="hdr">${t}</div><div class="group">${xs.map(x=>`<div class="row" data-cond="${x.id}"><div class="main"><div class="t">${esc(x.n)}</div></div>${CHEV}</div>`).join("")}</div>`:""; }).join("");
    return `<div class="head"><div class="hrow" style="min-height:34px">${BACK("Início")}<span style="flex:1"></span>${modeToggle()}</div></div><div class="lt">Condutas do dia a dia</div>
      <input class="big" id="condq" placeholder="Buscar condição" value="${esc(S.condq||"")}" autocomplete="off" style="border:1px solid var(--line);border-radius:12px;padding:11px 14px;width:100%;box-sizing:border-box;background:var(--card);color:var(--txt);margin-bottom:8px">
      ${grupos||`<div class="empty">Nada encontrado.</div>`}<p class="foot">Adulto. Prescrições de referência — ajuste ao paciente (alergias, função renal, gestação, interações) e confira antes de assinar.</p>`;
  }
  const todos = [...c.alta, ...(c.altAtb||[])];
  const inRx = i => S.rx.itens.some(x=>x.nome===i.nome && x.pos===i.pos);
  const altaHtml = todos.length ? `<div class="hdr">Receita de alta</div><div class="group">${todos.map((i,k)=>`<div class="row" data-cadd="${k}"><div class="main"><div class="t">${esc(i.nome)}${i.atb?` <span class="kc w" style="padding:1px 6px;font-size:10.5px">ATB</span>`:""}</div><div class="s">${esc(i.pos)}${i.q?" · "+esc(i.q):""}</div></div><span style="font-size:20px;color:${inRx(i)?"#5eead4":"var(--sec)"}">${inRx(i)?"✓":"+"}</span></div>`).join("")}</div>
    <div class="cseg" style="margin:6px 0 10px"><button data-caddall class="on">Adicionar ${c.altAtb?"os principais":"todos"} à receita</button>${S.rx.itens.length?`<button data-v2="receita">Abrir receita (${S.rx.itens.length})</button>`:""}</div>` : "";
  return `<div class="head"><div class="hrow" style="min-height:34px">${BACK("Condutas")}</div></div><div class="lt">${esc(c.n)}</div>
    ${card("Quando pensar / alerta", Pp(c.d))}
    ${c.score?c.score():""}${c.dyn?card("Cálculo",c.dyn()):""}
    ${c.tabela?card("Referência",tbl(c.tabela)):""}
    ${c.upa&&c.upa.length?card("Na UPA", tbl(c.upa.map(([a,b])=>[a,b]))):""}
    ${altaHtml}
    ${c.alt?card("Observações", Pp(c.alt)):""}
    ${card("Orientações ao paciente", Pp(c.orient)+`<div class="cseg" style="margin-top:8px"><button data-corient>Copiar orientações</button></div>`)}
    ${REF(c.ref)}`;
}
function bindCond(on){
  const q=$("#condq"); if(q) q.addEventListener("input",e=>{ S.condq=e.target.value; clearTimeout(bindCond._t); bindCond._t=setTimeout(()=>keepFocus("condq",render),250); });
  on("[data-cond]","click",e=>{ go("cond",{cond:e.currentTarget.dataset.cond}); });
  const c = S.modo==="adulto" && S.cond && COND.find(x=>x.id===S.cond); if(!c) return;
  const todos=[...c.alta, ...(c.altAtb||[])];
  const add = i => { if(S.rx.itens.some(x=>x.nome===i.nome && x.pos===i.pos)) return false; S.rx.itens.push(Object.assign({ret:false,ctrl:""},i)); if(i.atb) S.rx.viasManual=null; return true; };
  on("[data-cadd]","click",e=>{ const i=todos[+e.currentTarget.dataset.cadd]; const k=S.rx.itens.findIndex(x=>x.nome===i.nome && x.pos===i.pos);
    if(k>=0){ S.rx.itens.splice(k,1); toast("Removido da receita"); } else { add(i); toast("Adicionado à receita"); } save(); const y=window.scrollY; render(); window.scrollTo(0,y); });
  on("[data-caddall]","click",()=>{ const n=c.alta.filter(add).length; save(); toast(n?`${n} ${n>1?"itens adicionados":"item adicionado"}`:"Já estão na receita"); const y=window.scrollY; render(); window.scrollTo(0,y); });
  on("[data-corient]","click",()=>{ const t=c.orient.replace(/<[^>]+>/g,""); (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>toast("Orientações copiadas")).catch(()=>toast("Não foi possível copiar")); });
}

// ===== DILUIÇÕES (adulto) =====
const DIL_G = [["dva","Drogas vasoativas","#fb923c"],["arr","Antiarrítmicos","#f05265"],["acg","Anticoagulantes","#22d3ee"],["sol","Soluções padronizadas","#a3e635"]];
// infusão: amp {q quantidade/ampola na unidade u, v mL}, dose {k por kg, t "min"|"h", u rótulo}
const DIL = [
{id:"nor", tab:[0.05,0.1,0.2,0.3,0.5,1], sig:"NOR", g:"dva", n:"Noradrenalina", s:"Vasopressor de 1ª linha", inf:true, u:"mcg",
 apres:"Ampola 8 mg/4 mL de bitartrato = <b>4 mg/4 mL de noradrenalina base</b>. Doses e concentrações em base.",
 amp:{q:4000, v:4}, dil:"SG 5%", sols:[[4,235],[4,234],[5,180],[8,218]], dose:{k:true,t:"min",u:"mcg/kg/min"}, faixa:[0.01,1],
 usual:"0,05–0,5 mcg/kg/min (até ~1); titular para PAM ≥ 65 mmHg. Iniciar precoce, pode ser periférica (veia calibrosa, proximal) por até 24–48 h. Dose ≥ 0,25–0,5 → associar vasopressina e hidrocortisona 200 mg/dia.",
 rel:[["choque","Sepse / choque"]], ref:"SSC 2026; ANVISA — bula da norepinefrina; Goury 2025 (VNERi)."},
{id:"vaso", tab:[0.01,0.02,0.03,0.04], sig:"VAS", g:"dva", n:"Vasopressina", s:"Vasopressor adjuvante", inf:true, u:"U",
 apres:"Ampola 20 U/1 mL.", amp:{q:20, v:1}, dil:"SF 0,9%", sols:[[1,99],[1,199]], dose:{k:false,t:"min",u:"U/min"}, faixa:[0.01,0.04],
 usual:"<b>0,03 U/min dose fixa</b> (0,01–0,04) — não titular como a noradrenalina. Associar quando noradrenalina ≥ 0,25–0,5 mcg/kg/min. Ao desmamar: reduzir a noradrenalina primeiro.",
 rel:[["choque","Sepse / choque"]], ref:"SSC 2021/2026; VASST (NEJM 2008)."},
{id:"adr", tab:[0.02,0.05,0.1,0.2,0.3,0.5], sig:"ADR", g:"dva", n:"Adrenalina", s:"Vasopressor e inotrópico", inf:true, u:"mcg",
 apres:"Ampola 1 mg/1 mL.", amp:{q:1000, v:1}, dil:"SG 5%", sols:[[4,246],[8,242],[2,248]], dose:{k:true,t:"min",u:"mcg/kg/min"}, faixa:[0.01,0.5],
 usual:"Choque: 0,01–0,5 mcg/kg/min (2ª droga após noradrenalina). Bradicardia instável: 2–10 mcg/min. Anafilaxia refratária: 0,05–0,5 mcg/kg/min.",
 rel:[["choque","Sepse / choque"],["bradi","Bradiarritmias"],["anaf","Anafilaxia"]], ref:"SSC 2026; AHA 2025; WAO 2020."},
{id:"dob", tab:[2.5,5,7.5,10,15,20], sig:"DOB", g:"dva", n:"Dobutamina", s:"Suporte inotrópico", inf:true, u:"mcg",
 apres:"Ampola 250 mg/20 mL (12,5 mg/mL).", amp:{q:250000, v:20}, dil:"SG 5%", sols:[[1,230],[4,170]], dose:{k:true,t:"min",u:"mcg/kg/min"}, faixa:[2,20],
 usual:"2,5–20 mcg/kg/min. Disfunção miocárdica com hipoperfusão apesar de PAM adequada. Pode causar taquiarritmia e hipotensão (associar vasopressor).",
 rel:[["choque","Sepse / choque"],["eap","EAP / IC aguda"]], ref:"SBC 2021 (IC aguda); SSC 2026."},
{id:"nps", tab:[0.3,0.5,1,2,3,5], sig:"NPS", g:"dva", n:"Nitroprussiato de sódio", s:"Vasodilatador arterial e venoso", inf:true, u:"mcg",
 apres:"Frasco-ampola 50 mg/2 mL. <b>Proteger da luz</b> (equipo/frasco fotoprotetor).", amp:{q:50000, v:2}, dil:"SG 5%", sols:[[1,248]], dose:{k:true,t:"min",u:"mcg/kg/min"}, faixa:[0.25,10],
 usual:"Iniciar 0,25–0,5 mcg/kg/min, aumentar a cada 5 min. Usual 0,5–3; máx 10 mcg/kg/min por no máximo 10 min. Risco de intoxicação por cianeto (doses altas, > 48 h, IRA). PA invasiva idealmente.",
 rel:[["has","Crise hipertensiva"],["dissec","Dissecção de aorta"],["eap","EAP"]], ref:"AHA/ACC 2017 e 2025 (HAS); bula ANVISA."},
{id:"ntg", tab:[5,10,20,50,100,200], sig:"NTG", g:"dva", n:"Nitroglicerina", s:"Vasodilatador venoso", inf:true, u:"mcg",
 apres:"Ampola 50 mg/10 mL (5 mg/mL). Usar frasco de vidro ou bolsa sem PVC.", amp:{q:50000, v:10}, dil:"SG 5%", sols:[[1,240],[1,90]], dose:{k:false,t:"min",u:"mcg/min"}, faixa:[5,200],
 usual:"Iniciar 5–10 mcg/min, aumentar 5–10 mcg/min a cada 3–5 min (até 200). EAP hipertensivo: doses altas precoces. CI: PAS < 90, IAM de VD, inibidor de PDE-5 (24–48 h).",
 rel:[["sca","SCA"],["eap","EAP"],["has","Crise hipertensiva"]], ref:"SBC 2021; ESC 2023 (SCA)."},
{id:"dop", tab:[5,10,15,20], sig:"DOP", g:"dva", n:"Dopamina", s:"Inotrópico e vasopressor", inf:true, u:"mcg",
 apres:"Ampola 50 mg/10 mL (5 mg/mL).", amp:{q:50000, v:10}, dil:"SG 5%", sols:[[5,200]], dose:{k:true,t:"min",u:"mcg/kg/min"}, faixa:[2,20],
 usual:"5–20 mcg/kg/min. Bradicardia sintomática refratária à atropina: 5–20. No choque séptico, inferior à noradrenalina (mais arritmia) — evitar.",
 rel:[["bradi","Bradiarritmias"]], ref:"AHA 2025; SOAP II (NEJM 2010)."},
{id:"levo", tab:[0.05,0.1,0.15,0.2], sig:"LEV", g:"dva", n:"Levosimendana", s:"Sensibilizador de cálcio", inf:true, u:"mcg",
 apres:"Frasco 12,5 mg/5 mL (2,5 mg/mL).", amp:{q:12500, v:5}, dil:"SG 5%", sols:[[1,245],[1,495]], dose:{k:true,t:"min",u:"mcg/kg/min"}, faixa:[0.05,0.2],
 usual:"0,05–0,2 mcg/kg/min (usual 0,1) por 24 h, <b>sem bolus</b> (hipotensão). Efeito dura dias (metabólito ativo). Corrigir K e volemia antes. Uso em ambiente de terapia intensiva.",
 rel:[["eap","IC aguda"]], ref:"ESC 2021 (IC); bula ANVISA."},
{id:"mil", tab:[0.25,0.375,0.5,0.75], sig:"MIL", g:"dva", n:"Milrinona", s:"Inodilatador", inf:true, u:"mcg",
 apres:"Ampola 20 mg/20 mL (1 mg/mL).", amp:{q:20000, v:20}, dil:"SF 0,9%", sols:[[1,80]], dose:{k:true,t:"min",u:"mcg/kg/min"}, faixa:[0.125,0.75],
 usual:"0,375–0,75 mcg/kg/min; bolus de 50 mcg/kg geralmente omitido (hipotensão). <b>Reduzir na insuficiência renal</b> (ClCr < 50: 0,2–0,43). Útil em usuários de betabloqueador.",
 rel:[["eap","IC aguda"]], ref:"ESC 2021 (IC); bula."},
{id:"azm", sig:"AZM", g:"dva", n:"Azul de metileno", s:"Vasoplegia refratária",
 info:(K)=>card("Dose", tbl([["Apresentação","azul de metileno 1% = 10 mg/mL"],["Bolus",K>0?`1–2 mg/kg = <b>${fmtN(K,0)}–${fmtN(2*K,0)} mg</b> (${fmtN(K/10,1)}–${fmtN(2*K/10,1)} mL) em SG 5% 100 mL, em 20 min`:"1–2 mg/kg em SG 5% 100 mL em 20 min"],["Infusão (opcional)",K>0?`0,25–1 mg/kg/h = ${fmtN(0.25*K,1)}–${fmtN(K,0)} mg/h`:"0,25–1 mg/kg/h"],["Metemoglobinemia","1–2 mg/kg em 5 min; repetir em 1 h se necessário"]])+
   ban("w","Choque séptico: evidência insuficiente (SSC 2026) — resgate na vasoplegia refratária. CI: uso de ISRS/IRSN (síndrome serotoninérgica), deficiência de G6PD. Interfere na oximetria.")), ref:"SSC 2026; Goldfrank's."},

{id:"aden", sig:"ADE", g:"arr", n:"Adenosina", s:"TSV — reversão",
 info:()=>card("Dose (adulto)", tbl([["Apresentação","6 mg/2 mL"],["1ª dose","<b>6 mg</b> EV em bolus rápido (1–2 s) + flush de 20 mL de SF, membro elevado"],["2ª e 3ª doses","<b>12 mg</b> se não reverter em 1–2 min"],["Reduzir para 3 mg","acesso central, transplante cardíaco, uso de dipiridamol/carbamazepina"]])+
   Pp("Avisar o paciente (sensação de morte iminente, transitória). Monitor e desfibrilador prontos. CI: asma grave/broncoespasmo, FA pré-excitada (WPW), BAV 2º/3º sem marca-passo. Tentar antes a manobra vagal modificada.")), ref:"AHA 2025; ESC 2019 (TSV)."},
{id:"amio", sig:"AMI", g:"arr", n:"Amiodarona", s:"FA, TV, PCR",
 info:(K)=>{ const c=900/518; return card("Dose (adulto)", tbl([["Apresentação","150 mg/3 mL — diluir <b>só em SG 5%</b>"],["PCR (FV/TV)","300 mg EV em bolus; 2ª dose 150 mg"],["TV estável / FA","150 mg em SG 5% 100 mL em 10 min (repetir se necessário)"],["FA (controle de ritmo)",K>0?`5–7 mg/kg em 30–60 min = ${fmtN(5*K,0)}–${fmtN(7*K,0)} mg`:"5–7 mg/kg em 30–60 min"],["Manutenção","900 mg (6 ampolas, 18 mL) + SG 5% 500 mL = 1,74 mg/mL"],["· 1 mg/min por 6 h",`<b>${fmtN(60/c,0)} mL/h</b>`],["· 0,5 mg/min por 18 h",`<b>${fmtN(30/c,0)} mL/h</b>`]])+
   Pp("Máx ~2,2 g/24 h. Hipotensão e bradicardia; flebite em veia periférica (preferir central se > 2 mg/mL). Prolonga QT. Atenção com varfarina e digoxina.")); }, ref:"AHA 2025; SBC 2016/ESC 2024 (FA)."},
{id:"meto", sig:"MET", g:"arr", n:"Metoprolol (EV)", s:"Controle de frequência",
 info:()=>card("Dose (adulto)", tbl([["Apresentação","5 mg/5 mL (1 mg/mL)"],["Dose","2,5–5 mg EV em 2 min; repetir a cada 5 min até 15 mg"],["Depois","VO 25–50 mg 12/12h"]])+
   ban("w","CI: IC descompensada/EAP, choque, hipotensão, BAV 2º/3º, broncoespasmo, FA pré-excitada, intoxicação por cocaína. Na FA com FEVE < 40% preferir amiodarona/digoxina.")), ref:"ESC 2024 (FA); AHA 2025."},
{id:"lido", sig:"LID", g:"arr", n:"Lidocaína", s:"TV / PCR (alternativa)",
 info:(K)=>card("Dose (adulto) — lidocaína 2% sem vasoconstritor (20 mg/mL)", tbl([["PCR / TV",K>0?`1–1,5 mg/kg = <b>${fmtN(K,0)}–${fmtN(1.5*K,0)} mg</b> (${fmtN(K/20,1)}–${fmtN(1.5*K/20,1)} mL) EV`:"1–1,5 mg/kg EV"],["Repetir",K>0?`0,5–0,75 mg/kg (${fmtN(0.5*K,0)}–${fmtN(0.75*K,0)} mg) a cada 5–10 min; máx 3 mg/kg (${fmtN(3*K,0)} mg)`:"0,5–0,75 mg/kg; máx 3 mg/kg"],["Manutenção","1–4 mg/min: lidocaína 2% 50 mL (1 g) + SG 5% 200 mL = 4 mg/mL"],["· 1 mg/min","15 mL/h"],["· 2 mg/min","30 mL/h"],["· 4 mg/min","60 mL/h"]])+
   Pp("Reduzir na IC, hepatopatia e idosos. Toxicidade: parestesia perioral, confusão, convulsão.")), ref:"AHA 2025."},
{id:"mg", sig:"MG", g:"arr", n:"Sulfato de magnésio", s:"Torsades, asma, eclâmpsia",
 info:()=>card("Doses (adulto)", tbl([["Apresentações","MgSO₄ 50% = 500 mg/mL (10 mL = 5 g) · 10% = 100 mg/mL (10 mL = 1 g)"],["Torsades de pointes","2 g EV em 1–2 min (PCR) ou 15 min (com pulso): 50% 4 mL ou 10% 20 mL em SF 100 mL"],["Asma grave","2 g EV em 20 min"],["Hipomagnesemia grave","1–2 g em 15–60 min"],["Eclâmpsia — ataque (Zuspan)","4 g EV em 15–20 min (50% 8 mL em SF 100 mL)"],["Eclâmpsia — manutenção","1 g/h: 50% 10 mL (5 g) + SG 5% 490 mL = 10 mg/mL → <b>100 mL/h</b>"]])+
   Pp("Monitorar reflexo patelar, FR (≥ 12) e diurese (≥ 25 mL/h). Intoxicação: gluconato de cálcio 10% 10 mL EV. Reduzir na insuficiência renal.")), ref:"AHA 2025; GINA 2025; FEBRASGO/MS (pré-eclâmpsia)."},

{id:"tev", sig:"TEV", g:"acg", n:"Profilaxia de TEV", s:"Prevenção de tromboembolismo", renal:true,
 info:(K,cl)=>card("Esquemas", tbl([["Enoxaparina",`<b>40 mg SC 1×/dia</b>${ok(cl)&&cl<30?" → "+kc("w","ClCr < 30: 20 mg 1×/dia"):""}`],["Obesidade (IMC ≥ 40)","40 mg SC 12/12h"],["HNF","5.000 UI SC 8/8h ou 12/12h (preferir se ClCr < 15 ou diálise)"],["CI / sangramento","compressão pneumática intermitente"]])+
   Pp("Indicar por risco (Padua ≥ 4 clínico; Caprini cirúrgico) e na ausência de sangramento ativo/plaquetas < 50 mil.")), ref:"ASH 2018/2019; ACCP 2012."},
{id:"tep", sig:"TEP", g:"acg", n:"TEP / TVP", s:"Tratamento do tromboembolismo", renal:true,
 info:(K,cl)=>card("Esquemas", tbl([["Enoxaparina",K>0?`1 mg/kg SC 12/12h = <b>${fmtN(Math.round(K),0)} mg</b>${ok(cl)&&cl<30?" "+kc("w","ClCr < 30: 1 mg/kg 1×/dia"):""}`:"1 mg/kg SC 12/12h"],["HNF (instável, ClCr < 30, possível reperfusão)",K>0?`80 UI/kg bolus = ${fmtN(Math.min(Math.round(80*K/100)*100,10000),0)} UI + 18 UI/kg/h = ${fmtN(Math.min(18*K,2000),0)} UI/h · ajustar TTPa 1,5–2,5×`:"80 UI/kg + 18 UI/kg/h"],["HNF — solução","25.000 UI (5 mL) + SF 245 mL = 100 UI/mL"+(K>0?` → ${fmtN(Math.min(18*K,2000)/100,1)} mL/h`:"")],["Rivaroxabana","15 mg 12/12h por 21 dias → 20 mg 1×/dia, com comida (evitar ClCr < 15)"],["Apixabana","10 mg 12/12h por 7 dias → 5 mg 12/12h"],["Varfarina","junto com HBPM/HNF ≥ 5 dias até INR ≥ 2 em 2 medidas (24 h)"]])+
   Pp("Duração mínima 3 meses. Câncer: HBPM ou DOAC (cuidado em tumor GI/urológico). Gestante: só HBPM.")), ref:"AHA/ACC 2026 (TEP); ESC 2019; ASH 2020."},
{id:"fa", sig:"FA", g:"acg", n:"Flutter / FA", s:"Anticoagulação na arritmia", renal:true,
 info:(K,cl)=>card("Anticoagulação (CHA₂DS₂-VA ≥ 2 indica; = 1 considerar)", tbl([["Apixabana","5 mg 12/12h · 2,5 mg se ≥ 2: idade ≥ 80, peso ≤ 60 kg, Cr ≥ 1,5"],["Rivaroxabana",`20 mg 1×/dia com refeição${ok(cl)&&cl<50?" → "+kc("w","ClCr 15–49: 15 mg"):" (15 mg se ClCr 15–49)"}`],["Dabigatrana",`150 mg 12/12h (110 mg se ≥ 80 anos ou risco de sangramento)${ok(cl)&&cl<30?" "+kc("e","ClCr < 30: contraindicada"):""}`],["Edoxabana","60 mg 1×/dia (30 mg se ClCr 15–50, peso ≤ 60 kg)"],["Varfarina","INR 2–3 — obrigatória em prótese mecânica e estenose mitral moderada/grave"],["Cardioversão","< 24 h com baixo risco: anticoagular e cardioverter; ≥ 24 h/indeterminado: 3 semanas antes (ou ETE) e 4 semanas depois"]])+
   Pp("Ponte com enoxaparina 1 mg/kg 12/12h quando iniciar varfarina ou para cardioversão sem DOAC.")), ref:"ESC 2024 (FA); AHA/ACC/HRS 2023; SBC."},
{id:"tve", sig:"TVE", g:"acg", n:"Trombo de VE pós-IAM", s:"Tratamento após infarto",
 info:(K)=>card("Esquema", tbl([["Anticoagulação","varfarina INR 2–3 por 3–6 meses (DOAC é alternativa razoável)"],["Ponte",K>0?`enoxaparina 1 mg/kg SC 12/12h = ${fmtN(Math.round(K),0)} mg até INR ≥ 2`:"enoxaparina 1 mg/kg 12/12h até INR ≥ 2"],["Antiagregação","encurtar a terapia tripla (≤ 1 semana a 1 mês) → anticoagulante + clopidogrel"],["Controle","eco/RM em 3 meses"]])+
   Pp("Prefira IBP enquanto em terapia combinada.")), ref:"ESC 2023 (SCA); AHA 2022 (trombo de VE)."},
{id:"scass", sig:"SSS", g:"acg", n:"SCA sem supra", s:"Anticoagulação na SCA", renal:true,
 info:(K,cl,id)=>card("Esquemas", tbl([["Enoxaparina",K>0?`1 mg/kg SC 12/12h = <b>${fmtN(Math.round(K),0)} mg</b>${ok(id)&&id>=75?` (≥ 75 anos: 0,75 mg/kg = ${fmtN(Math.round(0.75*K),0)} mg)`:""}${ok(cl)&&cl<30?" "+kc("w","ClCr < 30: 1 mg/kg 1×/dia"):""}`:"1 mg/kg SC 12/12h"],["Fondaparinux","2,5 mg SC 1×/dia (estratégia conservadora; não usar isolado na angioplastia)"],["HNF",K>0?`70 UI/kg bolus (máx 5.000) = ${fmtN(Math.min(Math.round(70*K/100)*100,5000),0)} UI + 12 UI/kg/h (máx 1.000) = ${fmtN(Math.min(12*K,1000),0)} UI/h`:"70 UI/kg (máx 5.000) + 12 UI/kg/h"]])+
   Pp("Enoxaparina máx 150 mg/dose. Manter até a angioplastia ou por até 8 dias. Com dupla antiagregação.")), ref:"Diretriz SBC IAMSSST 2021; ESC 2023 (SCA)."},
{id:"scacs", sig:"SCS", g:"acg", n:"SCA com supra", s:"Anticoagulação na SCACSST", renal:true,
 info:(K,cl,id)=>{ const v75=ok(id)&&id>=75; return card("Com fibrinólise", tbl([
   ["Enoxaparina < 75 anos",K>0?`30 mg EV bolus + 1 mg/kg SC (${fmtN(Math.min(Math.round(K),100),0)} mg, máx 100 mg nas 2 primeiras) 15 min depois, 12/12h`:"30 mg EV + 1 mg/kg SC 12/12h (máx 100 mg nas 2 primeiras)"],
   ["Enoxaparina ≥ 75 anos",K>0?`<b>sem bolus</b>; 0,75 mg/kg SC 12/12h = ${fmtN(Math.min(Math.round(0.75*K),75),0)} mg (máx 75 mg nas 2 primeiras)`:"sem bolus; 0,75 mg/kg 12/12h (máx 75 mg)"],
   ["ClCr < 30","1 mg/kg SC 1×/dia"],
   ["HNF",K>0?`60 UI/kg (máx 4.000) = ${fmtN(Math.min(Math.round(60*K/100)*100,4000),0)} UI + 12 UI/kg/h (máx 1.000) = ${fmtN(Math.min(12*K,1000),0)} UI/h por 48 h`:"60 UI/kg + 12 UI/kg/h"]
 ])+(v75?ban("w","≥ 75 anos: enoxaparina sem bolus e tenecteplase em meia dose (ESC)."):"")+(ok(cl)&&cl<30?ban("w","ClCr < 30: enoxaparina 1×/dia ou HNF."):"")+
   Pp("Angioplastia primária: HNF 70–100 UI/kg em bolus na sala de hemodinâmica. Manter até revascularização ou 8 dias.")); }, ref:"ESC 2023 (SCA); SBC 2015/2021."},
{id:"varf", sig:"VAR", g:"acg", n:"Varfarina", s:"Antagonista da vitamina K",
 info:()=>card("Uso e reversão", tbl([["Início","5 mg/dia (2,5 mg em idoso, frágil, hepatopata, desnutrido); INR em 3–5 dias"],["Alvo","INR 2–3 · prótese mecânica mitral: 2,5–3,5"],["INR 4,5–10 sem sangramento","suspender 1–2 doses; vitamina K 1–2,5 mg VO se alto risco"],["INR > 10 sem sangramento","suspender + vitamina K 2,5–5 mg VO"],["Sangramento grave","suspender + <b>CCP 25–50 UI/kg</b> + vitamina K 10 mg EV lento (plasma se não houver CCP)"]])+
   Pp("Interações: antibióticos (SMX-TMP, metronidazol, fluconazol, quinolonas), amiodarona, AINE ↑ INR; rifampicina, carbamazepina ↓ INR. Dieta com vitamina K estável.")), ref:"ACCP 2012; ACC 2020 (sangramento em anticoagulado)."},

{id:"pol", sig:"POL", g:"sol", n:"Solução polarizante", s:"Insulina, glicose (e potássio)",
 info:()=>card("Hipercalemia", tbl([["Preparo","insulina regular <b>10 U</b> + glicose 50% <b>100 mL</b> (50 g)"],["Infusão","EV em 15–30 min"],["Alternativa","insulina regular 10 U EV + SG 10% 500 mL em 1 h"],["Glicemia ≥ 250","insulina sem glicose"],["Monitorar","glicemia capilar 1/1h por 6 h (hipoglicemia tardia)"],["Efeito","baixa K 0,6–1 mEq/L em 30–60 min, dura 4–6 h"]])+
   Pp("GIK (com potássio) é a versão usada em cardiologia/BCC — insulina em alta dose na intoxicação por BCC/betabloqueador: 1 U/kg bolus + 1 U/kg/h com glicose.")), ref:"UK Kidney Association 2023; Goldfrank's."},
{id:"pda", sig:"PDA", g:"sol", n:"Push-dose de adrenalina", s:"Bolus vasopressor diluído",
 info:()=>card("Preparo — 10 mcg/mL", tbl([["Opção 1","adrenalina 1 mg (1 mL) + SF 0,9% 99 mL (ou 1 ampola em SF 100 mL) = 10 mcg/mL"],["Opção 2 (seringa)","1 mL de adrenalina + 9 mL de SF = 100 mcg/mL; desse, 1 mL + 9 mL de SF = <b>10 mcg/mL</b> em seringa de 10 mL"],["Dose","<b>0,5–2 mL (5–20 mcg)</b> EV a cada 2–5 min"],["Uso","hipotensão peri-intubação/transitória enquanto prepara a infusão"]])+
   ban("w","Rotular a seringa (\"ADRENALINA 10 mcg/mL\"). Não confundir com a ampola pura de PCR (1 mg).")), ref:"Weingart 2015; ACEP."},
{id:"s45", sig:"S45", g:"sol", n:"Solução salina 0,45%", s:"Solução hipotônica",
 info:()=>card("Preparo — 77 mEq/L de Na", tbl([["250 mL","SF 0,9% 125 mL + água destilada 125 mL"],["500 mL","SF 0,9% 250 mL + água destilada 250 mL"],["1.000 mL","SF 0,9% 500 mL + água destilada 500 mL"],["Uso","hipernatremia (reposição de água livre); CAD/EHH com Na corrigido ≥ 135"]])+
   Pp("1 L de SF 0,45% equivale a ~500 mL de água livre. Calcule a variação do Na em Emergência › Metabólicas › Sódio.")), ref:"Adrogué & Madias NEJM 2000; ADA 2024 (crises hiperglicêmicas)."},
{id:"s3", sig:"S3%", g:"sol", n:"Solução salina 3%", s:"Solução hipertônica",
 info:(K)=>card("Preparo — ~510 mEq/L", tbl([["Opção 1","SF 0,9% 445 mL + NaCl 20% 55 mL"],["Opção 2","SG 5% 425 mL + NaCl 20% 75 mL"],["Hiponatremia grave sintomática","<b>100–150 mL em 10–20 min</b>, até 3 vezes (meta +4–6 mEq/L)"],["Regra prática",K>0?`1 mL/kg (${fmtN(K,0)} mL) sobe ~1 mEq/L`:"1 mL/kg sobe ~1 mEq/L"],["HIC / herniação","250 mL em 15–20 min"],["Limite","≤ 8 mEq/L em 24 h na hiponatremia crônica"]])+
   Pp("NaCl 20% = 3,4 mEq/mL. Preferir veia calibrosa; em infusão contínua, acesso central.")), ref:"ESE 2014; Verbalis 2013."},
{id:"ktx", sig:"KTX", g:"sol", n:"Ketodex", s:"Cetamina + dexmedetomidina",
 info:(K)=>card("Sedação para procedimento (adulto)", tbl([["Dexmedetomidina",K>0?`0,5–1 mcg/kg = ${fmtN(0.5*K,0)}–${fmtN(K,0)} mcg EV em 10 min (200 mcg/2 mL + SF 48 mL = 4 mcg/mL → ${fmtN(0.5*K/4,1)}–${fmtN(K/4,1)} mL)`:"0,5–1 mcg/kg EV em 10 min"],["Cetamina",K>0?`0,5–1 mg/kg = ${fmtN(0.5*K,0)}–${fmtN(K,0)} mg EV (50 mg/mL → ${fmtN(0.5*K/50,1)}–${fmtN(K/50,1)} mL)`:"0,5–1 mg/kg EV"]])+
   ban("w","Evidência em adultos limitada (combinação usada principalmente em pediatria). Dexmedetomidina causa bradicardia/hipotensão; cetamina, hipertensão e emergência — os efeitos se contrabalançam. Monitorização e via aérea prontas.")), ref:"Revisões de sedação para procedimentos (ACEP 2014)."},
{id:"ktf", sig:"KTF", g:"sol", n:"Ketofol", s:"Cetamina + propofol",
 info:(K)=>card("Preparo 1:1 (5 mg/mL de cada)", tbl([["Seringa de 20 mL","propofol 1% 10 mL (100 mg) + cetamina 100 mg (2 mL de 50 mg/mL) + SF 8 mL"],["Dose inicial",K>0?`0,5–0,75 mg/kg de cada = <b>${fmtN(0.5*K/5,1)}–${fmtN(0.75*K/5,1)} mL</b>`:"0,5–0,75 mg/kg de cada"],["Titular",K>0?`0,25 mg/kg = ${fmtN(0.25*K/5,1)} mL a cada 1–2 min`:"0,25 mg/kg a cada 1–2 min"]])+
   Pp("Sedação para procedimento (redução de fratura, cardioversão). Menos hipotensão que propofol isolado e menos vômito/agitação que cetamina isolada. Usar em até 6 h após o preparo (propofol).")), ref:"Andolfatto 2012 (Ann Emerg Med); ACEP 2014."}
];

const dlv = id => (S.dlv = S.dlv||{}, S.dlv[id] = S.dlv[id]||{sol:0, ca:"", cd:"", mlh:"", dose:""});
const pf = v => { const x=parseFloat(String(v??"").replace(",",".")); return isNaN(x)?NaN:x; };
function dlConc(d, st){
  let n, dl;
  if(st.sol==="c"){ n=pf(st.ca); dl=pf(st.cd); } else { [n,dl]=d.sols[st.sol]; }
  if(!(n>0)||!(dl>=0)) return null;
  const tot=n*d.amp.v+dl, c=n*d.amp.q/tot;
  return {n, dl, tot, c};
}
const dlFat = d => (d.dose.t==="min"?60:1);
function dlCalc(d, st, src){
  const cc=dlConc(d,st), K=kg(); if(!cc) return {};
  const div = d.dose.k ? K : 1; if(d.dose.k && !(K>0)) return {cc, semPeso:true};
  if(src==="dose"){ const ds=pf(st.dose); if(!ok(ds)) return {cc}; return {cc, mlh: ds*dlFat(d)*div/cc.c, dose:ds}; }
  const m=pf(st.mlh); if(!ok(m)) return {cc}; return {cc, mlh:m, dose:m*cc.c/dlFat(d)/div};
}
const fmtC = (c,u) => c>=1000&&u==="mcg" ? `${fmtN(c/1000,2)} mg/mL (${fmtN(c,1)} mcg/mL)` : `${fmtN(c, c<1?3:1)} ${u}/mL`;
function dlPresc(d, r){
  if(!r.cc) return "";
  const s = `${d.n} ${r.cc.n} ampola${r.cc.n>1?"s":""} + ${d.dil} ${fmtN(r.cc.dl,0)} mL (volume final ${fmtN(r.cc.tot,0)} mL; ${fmtC(r.cc.c,d.u)}).`;
  return ok(r.mlh)&&ok(r.dose) ? `${s} Infundir EV em bomba de infusão a ${fmtN(r.mlh,1)} mL/h (${fmtN(r.dose, r.dose<1?3:1)} ${d.dose.u}); titular conforme alvo.` : s;
}
function vDil(){
  const d = S.dld && DIL.find(x=>x.id===S.dld);
  if(!d){
    if(!S.dlg) return `<div class="head"><div class="hrow" style="min-height:34px">${BACK(S.dlFrom==="emerg"?"Emergência":"Início")}</div></div><div class="lt">Diluições</div>
      <div class="emTiles">${DIL_G.map(([g,t,c])=>`<div class="emTile" data-dlg="${g}"><div class="e" style="color:${c};font-weight:800;font-size:15px">${DIL.filter(x=>x.g===g).length}</div><div class="t">${t}</div></div>`).join("")}</div>
      <p class="foot">Adulto. Confira concentrações e diluições padronizadas da sua unidade.</p>`;
    const g=DIL_G.find(x=>x[0]===S.dlg);
    return `<div class="head"><div class="hrow" style="min-height:34px">${BACK("Diluições")}</div></div><div class="lt">${g[1]}</div>
      ${DIL.filter(x=>x.g===S.dlg).map((x,i,a)=>(x.sg&&(i===0||a[i-1].sg!==x.sg)?`<div class="hdr">${x.sg}</div>`:"")+`<div class="dlRow" data-dld="${x.id}" style="border-left-color:${g[2]}"><span class="sig" style="color:${g[2]}">${x.sig}</span><div class="main"><div class="t">${esc(x.n)}</div><div class="s">${esc(x.s)}</div></div>${CHEV}</div>`).join("")}`;
  }
  const K=kg(), g=DIL_G.find(x=>x[0]===d.g);
  const head = `<div class="head"><div class="hrow" style="min-height:34px">${BACK(g[1])}</div></div><div class="lt">${esc(d.n)}</div>`;
  const kgBox = `<div class="svBox"><div class="svGrid" style="grid-template-columns:1fr 1fr 1fr">
    <div class="svF"><label>Peso kg</label><input id="dl_kg" inputmode="decimal" value="${esc(S.pac.kg||"")}" placeholder="—"></div>
    ${d.renal?`<div class="svF"><label>Creatinina</label><input id="dl_cr" inputmode="decimal" value="${esc(S.sv.cr||"")}" placeholder="—"></div><div class="svF"><label>Idade</label><input id="dl_id" inputmode="decimal" value="${esc(S.pac.idade||"")}" placeholder="—"></div>`:""}
  </div>${d.renal?seg("sexo",[["m","Masculino"],["f","Feminino"]]):""}</div>`;
  const rel = d.rel?`<div class="hdr">Relacionados</div><div class="cseg">${d.rel.map(([s,t])=>`<button data-dlrel="${s}">${t}</button>`).join("")}</div>`:"";
  if(d.info){
    const id=idadeA(), cr=pf(S.sv.cr), sx=X().sexo;
    const cl = K>0&&ok(cr)&&ok(id) ? (140-id)*K/(72*cr)*(sx==="f"?0.85:1) : NaN;
    return head+kgBox+(d.renal&&ok(cl)?Pp(`Clearance (Cockcroft-Gault): <b>${fmtN(cl,0)} mL/min</b>`):"")+d.info(K,cl,id)+rel+REF(d.ref);
  }
  const st=dlv(d.id), r=dlCalc(d, st, st.last||"mlh");
  const sols = d.sols.map(([n,dl],i)=>{ const c=n*d.amp.q/(n*d.amp.v+dl); return `<div class="dlSol ${String(st.sol)===String(i)?"on":""}" data-dlsol="${i}"><span class="rd"></span>${n} amp + ${dl} mL ${d.dil} <b>(${fmtC(c,d.u)})</b></div>`; }).join("")+
    `<div class="dlSol ${st.sol==="c"?"on":""}" data-dlsol="c"><span class="rd"></span>Monte sua solução</div>`+
    (st.sol==="c"?grid(2,`<div class="svF"><label>Nº de ampolas</label><input id="dl_ca" inputmode="decimal" value="${esc(st.ca)}" placeholder="—"></div><div class="svF"><label>${d.dil} (mL)</label><input id="dl_cd" inputmode="decimal" value="${esc(st.cd)}" placeholder="—"></div>`):"");
  return head+card("Apresentação", Pp(d.apres))+`<div class="hdr">Soluções</div>${sols}`+
    `<div id="dl_res">${dlResHtml(d,r)}</div>`+card("Dose usual", Pp(d.usual))+
    `<div class="hdr">Calcular a dose</div>`+kgBox+
    grid(2, `<div class="svF"><label>Vazão (mL/h)</label><input id="dl_mlh" inputmode="decimal" value="${ok(r.mlh)?fmtN(r.mlh,1).replace(/\./g,""):esc(st.mlh)}" placeholder="—"></div><div class="svF"><label>Dose (${d.dose.u})</label><input id="dl_dose" inputmode="decimal" value="${ok(r.dose)?fmtN(r.dose,r.dose<1?3:1).replace(/\./g,""):esc(st.dose)}" placeholder="—"></div>`)+
    Pp("Preencha a vazão <b>ou</b> a dose — o outro campo calcula sozinho.")+
    `<div id="dl_tab">${dlTabHtml(d,r)}</div>`+
    card("Prescrição", `<p id="dl_presc" style="color:var(--txt);font-size:14px">${esc(dlPresc(d,r))||"Escolha a solução e preencha a vazão ou a dose."}</p><div class="cseg" style="margin-top:8px"><button data-dlcopy>Copiar</button></div>`)+
    rel+REF(d.ref);
}
function dlResHtml(d,r){
  if(!r.cc) return card("Resultado", Pp("Escolha uma solução."));
  let al="";
  if(ok(r.dose)&&d.faixa){ if(r.dose>d.faixa[1]) al=ban("e",`Acima da faixa usual (${fmtN(d.faixa[1],3)} ${d.dose.u}).`); else if(r.dose<d.faixa[0]) al=ban("w",`Abaixo da faixa usual (${fmtN(d.faixa[0],3)} ${d.dose.u}).`); }
  return card("Resultado", `<div class="v" style="font-size:19px">${fmtC(r.cc.c,d.u)}</div>`+Pp(`Volume final: <b>${fmtN(r.cc.tot,0)} mL</b> (${r.cc.n} amp × ${d.amp.v} mL + ${fmtN(r.cc.dl,0)} mL)`)+(r.semPeso?ban("w","Informe o peso para calcular a dose."):"")+al);
}
function dlTabHtml(d,r){
  if(!r.cc) return "";
  const K=kg(); if(d.dose.k && !(K>0)) return "";
  const div=d.dose.k?K:1, f=dlFat(d);
  const pts=[]; (d.tab||d.faixa).forEach(x=>pts.push([`${fmtN(x,x<1?3:1)} ${d.dose.u}`, `${fmtN(x*f*div/r.cc.c,1)} mL/h`]));
  return card("Tabela rápida", tbl(pts));
}
function bindDil(on){
  on("[data-dlg]","click",e=>go("dil",{dlg:e.currentTarget.dataset.dlg, dld:null}));
  on("[data-dld]","click",e=>go("dil",{dld:e.currentTarget.dataset.dld}));
  on("[data-dlrel]","click",e=>{ const s=e.currentTarget.dataset.dlrel; S.emEsp=(EM_ESP.find(x=>x[3].includes(s))||[])[0]||null; go("emerg",{emSec:s}); });
  const kgI=$("#dl_kg"); if(kgI) kgI.addEventListener("input",e=>{ S.pac.kg=e.target.value; save(); clearTimeout(bindDil._k); bindDil._k=setTimeout(()=>{ const y=window.scrollY; keepFocus("dl_kg",render); window.scrollTo(0,y); },650); });
  [["dl_cr","cr"],["dl_id","idade"]].forEach(([id,k])=>{ const el=$("#"+id); if(el) el.addEventListener("input",e=>{ if(k==="idade"){ S.pac.idade=e.target.value; save(); } else { S.sv[k]=e.target.value; saveEm(); } clearTimeout(bindDil._c); bindDil._c=setTimeout(()=>{ const y=window.scrollY; keepFocus(id,render); window.scrollTo(0,y); },650); }); });
  const d = S.dld && DIL.find(x=>x.id===S.dld); if(!d||!d.inf) return;
  const st=dlv(d.id);
  on("[data-dlsol]","click",e=>{ const v=e.currentTarget.dataset.dlsol; st.sol = v==="c"?"c":+v; const y=window.scrollY; render(); window.scrollTo(0,y); });
  const upd = src => { const r=dlCalc(d,st,src);
    if(src==="mlh"){ const o=$("#dl_dose"); if(o) o.value = ok(r.dose)?fmtN(r.dose,r.dose<1?3:1).replace(/\./g,""):""; st.dose=o?o.value:""; }
    else { const o=$("#dl_mlh"); if(o) o.value = ok(r.mlh)?fmtN(r.mlh,1).replace(/\./g,""):""; st.mlh=o?o.value:""; }
    $("#dl_res").innerHTML=dlResHtml(d,r); $("#dl_tab").innerHTML=dlTabHtml(d,r); $("#dl_presc").textContent=dlPresc(d,r)||"Escolha a solução e preencha a vazão ou a dose."; };
  const mi=$("#dl_mlh"), di=$("#dl_dose");
  if(mi) mi.addEventListener("input",e=>{ st.mlh=e.target.value; st.last="mlh"; upd("mlh"); });
  if(di) di.addEventListener("input",e=>{ st.dose=e.target.value; st.last="dose"; upd("dose"); });
  [["dl_ca","ca"],["dl_cd","cd"]].forEach(([id,k])=>{ const el=$("#"+id); if(el) el.addEventListener("input",e=>{ st[k]=e.target.value; upd(st.last||"mlh"); }); });
  on("[data-dlcopy]","click",()=>{ const t=$("#dl_presc").textContent; (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>toast("Prescrição copiada")).catch(()=>toast("Não foi possível copiar")); });
}

// ===== INTOXICAÇÕES / ANTÍDOTOS =====
DIL_G.push(["tox","Intoxicações / antídotos","#e879f9"]);
const kgTxt = (K, f, u, d=0) => K>0 ? `<b>${fmtN(f*K,d)} ${u}</b>` : "";
DIL.push(
{id:"t_parac", g:"tox", sg:"Frequentes", sig:"PCT", n:"Paracetamol", s:"N-acetilcisteína (NAC)",
 info:(K)=>m_parac(K)+Pp("Carvão ativado 1 g/kg se < 4 h e via aérea segura. Parar a NAC só com paracetamol < 10 mcg/mL, INR < 2, TGO/TGP normais ou caindo pela metade e paciente bem. Hepatotoxicidade: TGO/TGP, INR, creatinina, lactato; critérios de King's College para transplante."), ref:"Rumack-Matthew; Chiew 2023 (consenso australiano); SNAP."},
{id:"t_opi", g:"tox", sg:"Frequentes", sig:"OPI", n:"Opioides", s:"Naloxona",
 info:(K)=>card("Naloxona (0,4 mg/mL)", tbl([["Bradipneia com pulso","0,04–0,4 mg EV, repetir a cada 2–3 min titulando até FR ≥ 12 (evitar abstinência abrupta)"],["Apneia / pré-PCR","0,4–2 mg EV/IO; até 10 mg"],["Sem acesso","0,4–2 mg IM/SC; intranasal 2–4 mg"],["Infusão (metadona, liberação prolongada)","2/3 da dose que reverteu, por hora, em SF/SG"]])+
   Pp("Duração da naloxona (30–90 min) é menor que a de muitos opioides: observar ≥ 4–6 h após a última dose (metadona: 12–24 h). Ventilar com AMBU é prioridade.")), ref:"AHA 2025 (emergências por opioide); Goldfrank's."},
{id:"t_bzd", g:"tox", sg:"Frequentes", sig:"BZD", n:"Benzodiazepínicos", s:"Flumazenil",
 info:()=>card("Flumazenil (0,1 mg/mL)", tbl([["Dose","0,2 mg EV em 30 s; depois 0,3 mg e 0,5 mg a cada 1 min até 1 mg (máx 3 mg/h)"],["Indicação","reversão de sedação iatrogênica (procedimento) em paciente sem uso crônico"],["Não usar","uso crônico de BZD, epilepsia, coingestão de tricíclico/pró-convulsivante, intoxicação desconhecida"]])+
   ban("w","Intoxicação isolada por BZD raramente mata: suporte ventilatório é o tratamento. Flumazenil pode precipitar convulsão refratária e ressedação (meia-vida curta).")), ref:"Goldfrank's; Penninga 2016."},
{id:"t_dig", g:"tox", sg:"Cardiologia", sig:"DIG", n:"Digoxina / digitálicos", s:"Anticorpo antidigoxina (Fab)",
 info:(K)=>{ const mg=pf(S.sv.dg_mg), lv=pf(S.sv.dg_lv);
   return card("Fab antidigoxina (frasco 40 mg neutraliza ~0,5 mg)", grid(2, numF("dg_mg","mg ingeridos")+numF("dg_lv","Digoxinemia ng/mL"))+
   tbl([ok(mg)?["Pela dose ingerida",`${fmtN(Math.ceil(mg*0.8/0.5),0)} frascos`]:null, ok(lv)&&K>0?["Pelo nível sérico",`${fmtN(Math.ceil(lv*K/100),0)} frascos`]:null, ["Empírico — aguda","10 frascos (repetir se necessário)"],["Empírico — crônica","3–6 frascos"]].filter(Boolean))+
   Pp("<b>Indicações:</b> arritmia com risco de vida (TV, FV, bradicardia/BAV grave refratários), K > 5–5,5 na intoxicação aguda, ingestão > 10 mg, nível > 10–15 ng/mL, choque. Diluir em SF e infundir em 30 min (bolus na PCR). Hipercalemia: tratar com Fab; cálcio provavelmente seguro. Atropina e marca-passo como ponte. Disponibilidade limitada — CIATox.")); }, ref:"Goldfrank's; DigiFab bula; EXTRIP."},
{id:"t_varf", g:"tox", sg:"Cardiologia", sig:"VAR", n:"Varfarina (cumarínicos)", s:"Vitamina K1 ± complexo protrombínico",
 info:(K)=>card("Reversão", tbl([["INR 4,5–10 sem sangramento","suspender 1–2 doses; vitamina K 1–2,5 mg VO se alto risco"],["INR > 10 sem sangramento","vitamina K 2,5–5 mg VO"],["Sangramento grave — vitamina K","10 mg EV lento (em 20–30 min; risco de anafilaxia)"],["CCP — INR 2–4",K>0?`25 UI/kg = ${fmtN(Math.min(25*K,2500),0)} UI`:"25 UI/kg"],["CCP — INR 4–6",K>0?`35 UI/kg = ${fmtN(Math.min(35*K,3500),0)} UI`:"35 UI/kg"],["CCP — INR > 6",K>0?`50 UI/kg = ${fmtN(Math.min(50*K,5000),0)} UI`:"50 UI/kg"],["Sem CCP","plasma fresco 10–15 mL/kg"+(K>0?` (${fmtN(10*K,0)}–${fmtN(15*K,0)} mL)`:"")]])+
   Pp("Superwarfarínicos (raticidas — brodifacoum): vitamina K em altas doses por semanas a meses.")), ref:"ACC 2020 (sangramento em anticoagulado); ACCP 2012."},
{id:"t_hep", g:"tox", sg:"Cardiologia", sig:"HEP", n:"Heparina", s:"Sulfato de protamina",
 info:()=>{ const u=pf(S.sv.hp_ui), e=pf(S.sv.hp_enox), h=pf(S.sv.hp_h);
   let rh=""; if(ok(u)) rh=`HNF: <b>${fmtN(Math.min(u/100,50),0)} mg</b> de protamina (1 mg/100 UI recebidas nas últimas 2–3 h)`;
   let re=""; if(ok(e)) re = `Enoxaparina: <b>${fmtN(Math.min(ok(h)&&h>8?e*0.5:e,50),0)} mg</b> de protamina (${ok(h)&&h>8?"8–12 h: 0,5 mg por mg":"< 8 h: 1 mg por mg"}); > 12 h: geralmente não`;
   return card("Protamina (10 mg/mL)", grid(3, numF("hp_ui","UI de HNF (2–3 h)")+numF("hp_enox","mg de enoxaparina")+numF("hp_h","Horas da enoxaparina"))+(rh?Pp(rh):"")+(re?Pp(re):"")+
   tbl([["Máximo","50 mg por dose"],["Infusão","lenta, ≤ 5 mg/min (10 min) — hipotensão, anafilaxia, hipertensão pulmonar"],["HNF em infusão","calcular pelas UI das últimas 2–3 h"],["Enoxaparina","reversão parcial (~60% do anti-Xa); 2ª dose 0,5 mg/mg se persistir sangramento"]])); }, ref:"ACC 2020; ACCP 2012."},
{id:"t_bb", g:"tox", sg:"Cardiologia", sig:"BB", n:"Betabloqueadores", s:"Glucagon",
 info:(K)=>card("Tratamento", tbl([["Glucagon",`bolus 3–5 mg EV (50 mcg/kg${K>0?` = ${fmtN(0.05*K,1)} mg`:""}) em 1–2 min; repetir; infusão 2–5 mg/h (vômito comum — antiemético)`],["Atropina","1 mg EV (geralmente ineficaz)"],["Cálcio","gluconato 10% 30 mL EV"],["Insulina em alta dose (HIET)","1 U/kg bolus + 1 U/kg/h — ver Bloqueadores de canal de cálcio"],["Vasopressor","noradrenalina/adrenalina; marca-passo"],["Propranolol (QRS largo)","bicarbonato de sódio 1–2 mEq/kg"],["Refratário","ECMO; emulsão lipídica não é rotina (AHA 2023)"]])), ref:"AACT 2017 (consenso de BCC/BB); Goldfrank's."},
{id:"t_bcc", g:"tox", sg:"Cardiologia", sig:"BCC", n:"Bloqueadores dos canais de cálcio", s:"Cálcio + insulina em alta dose (HIET)",
 info:(K)=>card("Tratamento", tbl([["Cálcio","gluconato 10% 30–60 mL (3–6 g) ou cloreto 10% 10–20 mL EV; repetir a cada 10–20 min ou infusão"],["HIET — bolus",K>0?`insulina regular 1 U/kg = <b>${fmtN(K,0)} U</b> EV`:"insulina regular 1 U/kg EV"],["HIET — infusão",K>0?`1 U/kg/h = ${fmtN(K,0)} U/h (titular até 10 U/kg/h)`:"1 U/kg/h (até 10)"],["Glicose","bolus 25 g (glicose 50% 50 mL) se glicemia < 250; depois 0,5 g/kg/h, glicemia 30/30 min no início"],["Potássio","manter 2,8–3,5 (não corrigir agressivamente)"],["Vasopressor","noradrenalina/adrenalina"],["Refratário","azul de metileno, ECMO, marca-passo; emulsão lipídica não é rotina (AHA 2023)"]])+
   Pp("Solução de insulina concentrada (ex.: 500 U em 500 mL = 1 U/mL) para não sobrecarregar volume. Efeito em 15–45 min.")), ref:"St-Onge 2017 (consenso de BCC, Crit Care Med)."},
{id:"t_org", g:"tox", sg:"Químicos e ambientais", sig:"ORG", n:"Organofosforados e carbamatos", s:"Atropina",
 info:(K)=>card("Tratamento", tbl([["Proteção","EPI da equipe; retirar roupas e lavar a pele"],["Atropina","1–3 mg EV; <b>dobrar a dose a cada 5 min</b> até atropinização: secreções/broncorreia secas, FC > 80, PAS > 80"],["Manutenção","10–20% da dose total de ataque por hora (adulto: até 2 mg/h)"],["Pralidoxima (só com o CIATox)",K>0?`30 mg/kg (máx 2 g) = ${fmtN(Math.min(30*K,2000),0)} mg EV em 30 min, depois 8–10 mg/kg/h (${fmtN(8*K,0)}–${fmtN(10*K,0)} mg/h)`:"30 mg/kg (máx 2 g) em 30 min + 8–10 mg/kg/h"],["Convulsão","diazepam/midazolam"],["IOT","evitar succinilcolina (bloqueio prolongado) → rocurônio"]])+
   Pp("Pralidoxima: a diretriz do Ministério da Saúde não recomenda; AHA e OMS admitem no organofosforado. Nunca no lugar da atropina.")+Pp("Carbamatos (inclui o \"chumbinho\"/aldicarbe): mesma atropinização; pralidoxima geralmente desnecessária. Miose isolada não é parâmetro de dose. Notificar.")), ref:"Eddleston 2008 (Lancet); Ministério da Saúde/CIATox."},
{id:"t_met", g:"tox", sg:"Químicos e ambientais", sig:"MET", n:"Metanol", s:"Fomepizol (ou etanol)",
 info:(K)=>card("Fomepizol (se disponível)", tbl([["Ataque",K>0?`15 mg/kg = ${fmtN(15*K,0)} mg EV em 30 min`:"15 mg/kg"],["Manutenção","10 mg/kg 12/12h por 4 doses, depois 15 mg/kg 12/12h; 4/4h durante hemodiálise"]]))+m_metanol(K)+Pp("Cegueira por ácido fórmico: tratar cedo. Notificar já: 0800 644 6645."), ref:"Nota Técnica Conjunta MS 376/2025; Protocolo SES-SP 10/10/2025; EXTRIP 2015."},
{id:"t_etg", g:"tox", sg:"Químicos e ambientais", sig:"ETG", n:"Etilenoglicol", s:"Fomepizol (ou etanol)",
 info:(K)=>card("Fomepizol (se disponível)", tbl([["Ataque",K>0?`15 mg/kg = ${fmtN(15*K,0)} mg EV em 30 min`:"15 mg/kg"],["Manutenção","10 mg/kg 12/12h por 4 doses, depois 15 mg/kg 12/12h"]]))+m_metanol(K)+Pp("Etilenoglicol (anticongelante): tiamina 100 mg + piridoxina 50 mg EV 6/6h; hipocalcemia e cristais de oxalato na urina; IRA."), ref:"AACT 1999; EXTRIP."},
{id:"t_fe", g:"tox", sg:"Químicos e ambientais", sig:"FE", n:"Ferro (sais ferrosos)", s:"Deferoxamina",
 info:(K)=>{ const mg=pf(S.sv.fe_mg), mk = K>0&&ok(mg) ? mg/K : NaN;
   return card("Avaliação", grid(2,numF("fe_mg","Ferro elementar ingerido (mg)"))+(ok(mk)?Pp(`Dose: <b>${fmtN(mk,0)} mg/kg</b> ${mk>60?kc("e","> 60: grave"):mk>20?kc("w","20–60: tóxica"):kc("ok","< 20: geralmente atóxica")}`):Pp("Sulfato ferroso 300 mg = 60 mg de ferro elementar."))+
   tbl([["Deferoxamina — indicação","sintomas sistêmicos (choque, acidose, letargia), ferro sérico > 500 mcg/dL, muitos comprimidos no RX"],["Dose",K>0?`15 mg/kg/h = <b>${fmtN(15*K,0)} mg/h</b> EV (iniciar mais lento se hipotensão)`:"15 mg/kg/h EV"],["Duração","até melhora clínica/acidose, geralmente ≤ 24 h (toxicidade pulmonar)"],["Descontaminação","carvão ativado não adsorve ferro; irrigação intestinal total se comprimidos no RX"]])+
   Pp("Urina vinho/rosada indica quelação. Fases: GI (0–6 h), latente, choque/acidose, hepatotoxicidade, estenose pilórica tardia.")); }, ref:"Goldfrank's; AAPCC."},
{id:"t_cn", g:"tox", sg:"Químicos e ambientais", sig:"CN", n:"Cianeto", s:"Hidroxocobalamina",
 info:(K)=>card("Hidroxocobalamina (Cyanokit 5 g)", tbl([["Dose adulto","<b>5 g</b> EV em 15 min (70 mg/kg)"],["Repetir","5 g se persistir instabilidade (total 10 g)"],["Suspeitar","incêndio em local fechado + rebaixamento + choque + lactato > 8 mmol/L"],["Alternativa","nitrito de sódio + tiossulfato de sódio (nitrito piora a hipoxemia se CO associado)"]])+
   Pp("Deixa pele e urina vermelhas e interfere em exames colorimétricos (colher antes). O₂ a 100%.")), ref:"Goldfrank's; ABA 2024 (inalação)."},
{id:"t_pb", g:"tox", sg:"Químicos e ambientais", sig:"PB", n:"Chumbo (metal pesado)", s:"EDTA cálcico / succímero / dimercaprol",
 info:(K)=>card("Quelação (adulto) — com toxicologista/CIATox", tbl([["Base","afastar da fonte de exposição; nível sérico de chumbo"],["Encefalopatia","dimercaprol (BAL) 4 mg/kg IM 4/4h + EDTA cálcico dissódico 1–1,5 g/m²/dia em infusão contínua (iniciar 4 h após o BAL), 5 dias"],["Sintomático sem encefalopatia / Pb ≥ 100 mcg/dL","EDTA cálcico ± BAL"],["Pb 70–100 mcg/dL ou sintomas leves","succímero (DMSA) 10 mg/kg VO 8/8h por 5 dias, depois 12/12h por 14 dias"+(K>0?` (${fmtN(10*K,0)} mg)`:"")]])+
   ban("w","Não confundir EDTA <b>cálcico</b> dissódico com EDTA dissódico (causa hipocalcemia fatal). Intoxicação crônica: encaminhar.")), ref:"Kosnett 2007; Goldfrank's."},
{id:"t_co", g:"tox", sg:"Químicos e ambientais", sig:"CO", n:"Monóxido de carbono", s:"O₂ 100% (considerar hiperbárica)",
 info:()=>card("Tratamento", tbl([["O₂ 100%","máscara não reinalante (ou IOT) até COHb < 3% e sem sintomas (~6 h); meia-vida cai de ~5 h para ~75 min"],["SpO₂","falsamente normal — gasometria com co-oximetria (COHb)"],["Hiperbárica — considerar","COHb > 25% (> 15% gestante), perda de consciência, déficit neurológico, isquemia miocárdica, acidose grave"],["Investigar","ECG/troponina, cianeto associado (incêndio), outros expostos no domicílio"]])+
   Pp("Sintomas inespecíficos (cefaleia, náusea, vários da mesma casa, aquecedor/gás). Sequelas neurológicas tardias em 2–40 dias.")), ref:"ACEP 2017 (CO); UHMS."},
{id:"t_mhb", g:"tox", sg:"Outros", sig:"MHB", n:"Metemoglobinemia", s:"Azul de metileno",
 info:(K)=>card("Azul de metileno 1% (10 mg/mL)", tbl([["Indicação","MetHb > 20%, ou > 10% com sintomas/anemia/cardiopatia"],["Dose",K>0?`1–2 mg/kg = <b>${fmtN(K,0)}–${fmtN(2*K,0)} mg</b> (${fmtN(K/10,1)}–${fmtN(2*K/10,1)} mL) EV em 5 min`:"1–2 mg/kg EV em 5 min"],["Repetir","1 mg/kg em 30–60 min se necessário (máx 7 mg/kg)"],["CI / falha","deficiência de G6PD (hemólise) → ácido ascórbico, exsanguinotransfusão, O₂ hiperbárico"]])+
   Pp("Sangue cor de chocolate, cianose que não melhora com O₂, SpO₂ ~85% com PaO₂ normal. Causas: dapsona, nitritos/nitratos, anestésicos locais (benzocaína, prilocaína), fenazopiridina. Cuidado com ISRS (síndrome serotoninérgica).")), ref:"Goldfrank's; Iolascon 2021."},
{id:"t_inh", g:"tox", sg:"Outros", sig:"INH", n:"Isoniazida", s:"Piridoxina (vitamina B6)",
 info:(K)=>{ const g=pf(S.sv.inh_g); return card("Piridoxina", grid(2,numF("inh_g","Isoniazida ingerida (g)"))+
   tbl([["Dose",ok(g)?`<b>${fmtN(Math.min(g,5),1)} g</b> (1 g por g ingerido)`:"1 g por grama de isoniazida ingerida"],["Dose desconhecida","5 g EV (70 mg/kg)"],["Velocidade","0,5–1 g/min se convulsionando; senão em 30–60 min"],["Sem apresentação EV","comprimidos triturados por SNG"],["Associar","benzodiazepínico para a convulsão"]])+
   Pp("Tríade: convulsões refratárias, acidose metabólica (lactato) e coma. Fenitoína não funciona.")); }, ref:"Goldfrank's."},
{id:"t_tca", g:"tox", sg:"Outros", sig:"TCA", n:"Antidepressivos tricíclicos", s:"Bicarbonato de sódio",
 info:(K)=>card("Bicarbonato de sódio 8,4% (1 mEq/mL)", tbl([["Indicação","QRS > 100 ms, arritmia ventricular, hipotensão"],["Bolus",K>0?`1–2 mEq/kg = <b>${fmtN(K,0)}–${fmtN(2*K,0)} mL</b> EV; repetir a cada 3–5 min até estreitar o QRS`:"1–2 mEq/kg; repetir até estreitar o QRS"],["Alvo","pH 7,45–7,55"],["Manutenção","150 mEq (150 mL de 8,4%) em SG 5% 850 mL a 150–250 mL/h"],["Refratário","lidocaína; emulsão lipídica 20%"],["Não usar","flumazenil, fisostigmina, antiarrítmicos IA/IC, amiodarona"]])+
   Pp("ECG: QRS > 100 ms (risco de convulsão), > 160 ms (arritmia); R em aVR > 3 mm. Convulsão: benzodiazepínico. Monitorizar ≥ 6 h.")), ref:"Goldfrank's; Bruccoleri 2016."},
{id:"t_last", g:"tox", sg:"Outros", sig:"LST", n:"Toxicidade por anestésico local (LAST)", s:"Emulsão lipídica 20%",
 info:(K)=>{ const big=K>70; return card("Emulsão lipídica 20% (ASRA 2020)", tbl([["Bolus",K>0?(big?"<b>100 mL</b> em 2–3 min":`1,5 mL/kg = <b>${fmtN(1.5*K,0)} mL</b> em 2–3 min`):"> 70 kg: 100 mL · ≤ 70 kg: 1,5 mL/kg em 2–3 min"],["Infusão",K>0?(big?"200–250 mL em 15–20 min":`0,25 mL/kg/min = ${fmtN(0.25*K,0)} mL/min (~${fmtN(15*K,0)} mL/h)`):"> 70 kg: 200–250 mL em 15–20 min · ≤ 70 kg: 0,25 mL/kg/min"],["Instável","repetir o bolus 1–2 vezes; dobrar a infusão"],["Máximo",K>0?`12 mL/kg = ${fmtN(12*K,0)} mL`:"12 mL/kg"]])+
   Pp("Parar o anestésico, chamar ajuda, via aérea/O₂. Convulsão: benzodiazepínico (evitar propofol se instável). Na PCR: adrenalina em doses reduzidas (≤ 1 mcg/kg); evitar vasopressina, BCC, betabloqueador e lidocaína. Observar ≥ 2–6 h.")); }, ref:"ASRA 2020 (LAST checklist)."}
);

// ===== ESCORES ADICIONAIS =====
const SC_CAT = ["Cardiologia","Neurologia","Pneumologia","Gastroenterologia","Infectologia","Geral","Pediatria"];
const SC_OLD = {glasgow:"Neurologia",nihss:"Neurologia",cincinnati:"Neurologia",abcd2:"Neurologia",curb65:"Pneumologia",qsofa:"Infectologia",wellstep:"Pneumologia",perc:"Pneumologia",wellstvp:"Cardiologia",heart:"Cardiologia",chadsvasc:"Cardiologia",centor:"Infectologia",alvarado:"Gastroenterologia",westley:"Pediatria"};
SCORES.forEach(s=>{ if(!s.cat) s.cat=SC_OLD[s.id]||"Geral"; });
const Y = (l,p) => ({t:"yn", l, p});
const SL = (l,o) => ({t:"sel", l, o});
const NM = (l,k) => ({t:"num", l, k});
const I = (ate, txt, n) => ({ate, txt, n});
const ln = Math.log;
SCORES.push(
// ---------------- CARDIOLOGIA ----------------
{id:"edacs", cat:"Cardiologia", n:"EDACS", tag:"Dor torácica — alta precoce", ref:"Than 2014 (EDACS-ADP)",
 itens:[SL("Idade",[["18–45",2],["46–50",4],["51–55",6],["56–60",8],["61–65",10],["66–70",12],["71–75",14],["76–80",16],["81–85",18],["≥ 86",20]]),
  Y("Sexo masculino",6),Y("18–50 anos com DAC conhecida ou ≥ 3 fatores de risco",4),Y("Sudorese",3),Y("Irradiação para braço, ombro, pescoço ou mandíbula",5),Y("Dor que piora com a inspiração",-4),Y("Dor reproduzida à palpação",-6)],
 interp:[I(15,"< 16: baixo risco SE ECG sem isquemia nova E troponinas 0 h e 2 h negativas → alta com seguimento","ok"),I(99,"≥ 16: não é baixo risco — investigação/observação","err")]},
{id:"addrs", cat:"Cardiologia", n:"ADD-RS (dissecção aórtica)", tag:"Risco de dissecção aguda de aorta", ref:"Rogers 2011; ADvISED 2018",
 itens:[Y("Condição de alto risco: Marfan/conectivopatia, história familiar, valvopatia aórtica, cirurgia/manipulação aórtica recente, aneurisma conhecido",1),Y("Dor de alto risco: súbita, intensa, rasgando/lancinante",1),Y("Exame de alto risco: déficit de pulso/PA diferencial, déficit focal + dor, sopro de IAo novo + dor, hipotensão/choque",1)],
 interp:[I(1,"0–1: baixo/intermediário — D-dímero < 500 ajuda a excluir (ADvISED)","warn"),I(3,"≥ 2: alto risco — angio-TC de aorta direto","err")]},
{id:"cha2ds2va", cat:"Cardiologia", n:"CHA₂DS₂-VA", tag:"Risco de AVC na FA (ESC 2024)", ref:"ESC 2024 (FA)",
 itens:[Y("IC / disfunção de VE",1),Y("Hipertensão",1),Y("Idade ≥ 75 anos",2),Y("Diabetes",1),Y("AVC/AIT/embolia prévios",2),Y("Doença vascular (IAM, DAP, placa aórtica)",1),Y("Idade 65–74 anos",1)],
 interp:[I(0,"0: sem anticoagulação","ok"),I(1,"1: considerar anticoagulação","warn"),I(8,"≥ 2: anticoagulação indicada","err")]},
{id:"crusade", cat:"Cardiologia", n:"CRUSADE", tag:"Risco de sangramento na SCASSST", ref:"Subherwal 2009",
 itens:[SL("Hematócrito basal (%)",[["< 31",9],["31–33,9",7],["34–36,9",3],["37–39,9",2],["≥ 40",0]]),SL("Clearance de creatinina (mL/min)",[["≤ 15",39],["> 15–30",35],["> 30–60",28],["> 60–90",17],["> 90–120",7],["> 120",0]]),
  SL("FC (bpm)",[["≤ 70",0],["71–80",1],["81–90",3],["91–100",6],["101–110",8],["111–120",10],["≥ 121",11]]),SL("PAS (mmHg)",[["≤ 90",10],["91–100",8],["101–120",5],["121–180",1],["181–200",3],["≥ 201",5]]),
  Y("Sexo feminino",8),Y("Sinais de IC na admissão",7),Y("Doença vascular prévia",6),Y("Diabetes",6)],
 interp:[I(20,"Muito baixo (≤ 20): sangramento 3,1%","ok"),I(30,"Baixo (21–30): 5,5%","ok"),I(40,"Moderado (31–40): 8,6%","warn"),I(50,"Alto (41–50): 11,9%","err"),I(200,"Muito alto (> 50): 19,5%","err")]},
{id:"csrs", cat:"Cardiologia", n:"Canadian Syncope (CSRS)", tag:"Eventos graves em 30 dias na síncope", ref:"Thiruganasambandamoorthy 2016",
 itens:[Y("Predisposição vasovagal",-1),Y("Cardiopatia conhecida",1),Y("PAS < 90 ou > 180",2),Y("Troponina > p99",2),Y("Eixo anormal (< −30° ou > 100°)",1),Y("QRS > 130 ms",1),Y("QTc > 480 ms",2),Y("Diagnóstico no PS: vasovagal",-2),Y("Diagnóstico no PS: cardíaca",2)],
 interp:[I(-2,"Muito baixo (≤ −2): 0,4%","ok"),I(0,"Baixo (−1 a 0): 0,7–1,2%","ok"),I(3,"Médio (1–3): 2–8%","warn"),I(5,"Alto (4–5): 12–20%","err"),I(20,"Muito alto (≥ 6): > 25%","err")]},
{id:"caprini", cat:"Cardiologia", n:"Caprini (TEV cirúrgico)", tag:"Risco de TEV em paciente cirúrgico", ref:"Caprini 2005; ACCP 2012",
 itens:[SL("Idade",[["≤ 40",0],["41–60",1],["61–74",2],["≥ 75",3]]),SL("Cirurgia",[["Nenhuma/menor",0],["Menor",1],["Maior (> 45 min), laparoscópica > 45 min ou artroscópica",2],["Artroplastia eletiva de quadril/joelho",5]]),
  Y("IMC > 25",1),Y("Edema de MMII / varizes",1),Y("Gestação/puerpério, ACO ou TRH",1),Y("Sepse ou pneumonia < 1 mês",1),Y("DPOC / doença pulmonar grave",1),Y("IAM ou IC < 1 mês",1),Y("Doença inflamatória intestinal",1),Y("Paciente clínico acamado",1),
  Y("Neoplasia (atual ou prévia)",2),Y("Restrito ao leito > 72 h",2),Y("Imobilização gessada",2),Y("Cateter venoso central",2),
  Y("TEV prévio",3),Y("História familiar de TEV",3),Y("Trombofilia (fator V Leiden, protrombina, SAF, HIT, outras)",3),
  Y("AVC < 1 mês",5),Y("Fratura de quadril, pelve ou perna",5),Y("Lesão medular aguda < 1 mês",5)],
 interp:[I(0,"Muito baixo: deambulação","ok"),I(2,"Baixo (1–2): profilaxia mecânica","ok"),I(4,"Moderado (3–4): HBPM/HNF ou mecânica","warn"),I(99,"Alto (≥ 5): HBPM/HNF + mecânica","err")]},
{id:"dapt", cat:"Cardiologia", n:"DAPT Score", tag:"Duração da dupla antiagregação", ref:"Yeh 2016 (JAMA)",
 itens:[SL("Idade",[["< 65",0],["65–74",-1],["≥ 75",-2]]),Y("Tabagismo atual",1),Y("Diabetes",1),Y("IAM na apresentação",1),Y("IAM ou angioplastia prévios",1),Y("Stent farmacológico com paclitaxel",1),Y("Stent < 3 mm",1),Y("IC ou FEVE < 30%",2),Y("Stent em enxerto venoso",2)],
 interp:[I(1,"< 2: risco/benefício desfavorável para prolongar DAPT além de 12 meses","ok"),I(10,"≥ 2: benefício em prolongar DAPT (menos IAM/trombose de stent)","warn")]},
{id:"grace", cat:"Cardiologia", n:"GRACE", tag:"Mortalidade intra-hospitalar na SCA", ref:"Granger 2003",
 itens:[SL("Idade",[["< 30",0],["30–39",8],["40–49",25],["50–59",41],["60–69",58],["70–79",75],["80–89",91],["≥ 90",100]]),SL("FC (bpm)",[["< 50",0],["50–69",3],["70–89",9],["90–109",15],["110–149",24],["150–199",38],["≥ 200",46]]),
  SL("PAS (mmHg)",[["< 80",58],["80–99",53],["100–119",43],["120–139",34],["140–159",24],["160–199",10],["≥ 200",0]]),SL("Creatinina (mg/dL)",[["0–0,39",1],["0,4–0,79",4],["0,8–1,19",7],["1,2–1,59",10],["1,6–1,99",13],["2–3,99",21],["≥ 4",28]]),
  SL("Killip",[["I",0],["II",20],["III",39],["IV",59]]),Y("PCR na admissão",39),Y("Desvio do segmento ST",28),Y("Marcadores de necrose elevados",14)],
 interp:[I(108,"Baixo (≤ 108): mortalidade < 1% — estratégia invasiva em até 72 h","ok"),I(140,"Intermediário (109–140): 1–3%","warn"),I(400,"Alto (> 140): > 3% — invasiva precoce (< 24 h)","err")]},
{id:"hasbled", cat:"Cardiologia", n:"HAS-BLED", tag:"Risco de sangramento em anticoagulado", ref:"Pisters 2010",
 itens:[Y("Hipertensão (PAS > 160)",1),Y("Função renal anormal (diálise, transplante, Cr ≥ 2,3)",1),Y("Função hepática anormal (cirrose, bilirrubina > 2× ou TGO/TGP > 3×)",1),Y("AVC prévio",1),Y("Sangramento prévio ou predisposição",1),Y("INR lábil",1),Y("Idade > 65 anos",1),Y("Drogas (antiagregante, AINE)",1),Y("Álcool (≥ 8 doses/semana)",1)],
 interp:[I(2,"0–2: risco baixo/moderado","ok"),I(9,"≥ 3: alto risco — corrigir fatores modificáveis e acompanhar de perto (não contraindica anticoagulação)","warn")]},
{id:"improve", cat:"Cardiologia", n:"IMPROVE-bleeding", tag:"Sangramento em pacientes clínicos", ref:"Decousus 2011",
 itens:[Y("Úlcera gastroduodenal ativa",4.5),Y("Sangramento nos últimos 3 meses",4),Y("Plaquetas < 50.000",4),SL("Idade",[["< 40",0],["40–84",1.5],["≥ 85",3.5]]),Y("Insuficiência hepática (INR > 1,5)",2.5),SL("TFG (mL/min)",[["≥ 60",0],["30–59",1],["< 30",2.5]]),Y("Internado em UTI/unidade coronariana",2.5),Y("Cateter venoso central",2),Y("Doença reumática",2),Y("Câncer atual",2),Y("Sexo masculino",1)],
 interp:[I(6.9,"< 7: baixo risco de sangramento","ok"),I(40,"≥ 7: alto risco — preferir profilaxia mecânica","err")]},
{id:"killip", cat:"Cardiologia", n:"Killip — IAM", tag:"Classificação do IAM", ref:"Killip & Kimball 1967",
 itens:[SL("Classe",[["I — sem sinais de congestão",1],["II — B3, estertores em bases, turgência jugular",2],["III — edema agudo de pulmão",3],["IV — choque cardiogênico",4]])],
 interp:[I(1,"Killip I: mortalidade ~6%","ok"),I(2,"Killip II: ~17%","warn"),I(3,"Killip III: ~38%","err"),I(4,"Killip IV: ~81%","err")]},
{id:"padua", cat:"Cardiologia", n:"Padua (TEV em clínicos)", tag:"Risco de TEV em paciente clínico", ref:"Barbar 2010",
 itens:[Y("Câncer ativo",3),Y("TEV prévio",3),Y("Mobilidade reduzida (≥ 3 dias)",3),Y("Trombofilia conhecida",3),Y("Trauma ou cirurgia ≤ 1 mês",2),Y("Idade ≥ 70 anos",1),Y("Insuficiência cardíaca ou respiratória",1),Y("IAM ou AVC isquêmico agudo",1),Y("Infecção aguda e/ou doença reumatológica",1),Y("Obesidade (IMC ≥ 30)",1),Y("Tratamento hormonal",1)],
 interp:[I(3,"< 4: baixo risco — sem profilaxia farmacológica","ok"),I(20,"≥ 4: alto risco — profilaxia (enoxaparina 40 mg/dia) se baixo risco de sangramento","err")]},
{id:"rcri", cat:"Cardiologia", n:"RCRI (Lee)", tag:"Risco cardíaco perioperatório", ref:"Lee 1999; Duceppe 2017",
 itens:[Y("Cirurgia de alto risco (intraperitoneal, intratorácica, vascular suprainguinal)",1),Y("Doença cardíaca isquêmica",1),Y("Insuficiência cardíaca",1),Y("Doença cerebrovascular",1),Y("Diabetes com insulina",1),Y("Creatinina > 2 mg/dL",1)],
 interp:[I(0,"0: risco de evento em 30 dias ~3,9%","ok"),I(1,"1: ~6%","warn"),I(2,"2: ~10%","err"),I(6,"≥ 3: ~15%","err")]},
{id:"sgarb", cat:"Cardiologia", n:"Sgarbossa (IAM com BRE)", tag:"IAM com BRE ou marca-passo", ref:"Sgarbossa 1996; Smith 2012",
 itens:[Y("Supra de ST ≥ 1 mm concordante com o QRS",5),Y("Infra de ST ≥ 1 mm em V1–V3",3),Y("Supra de ST ≥ 5 mm discordante (Smith: razão ST/S ≤ −0,25)",2)],
 interp:[I(2,"< 3: não confirma (sensibilidade baixa — usar Smith/Barcelona na Emergência › SCA)","warn"),I(10,"≥ 3: IAM — reperfusão","err")]},
{id:"timistemi", cat:"Cardiologia", n:"TIMI — SCACSST", tag:"Mortalidade em 30 dias no IAM com supra", ref:"Morrow 2000",
 itens:[SL("Idade",[["< 65",0],["65–74",2],["≥ 75",3]]),Y("DM, HAS ou angina prévia",1),Y("PAS < 100",3),Y("FC > 100",2),Y("Killip II–IV",2),Y("Peso < 67 kg",1),Y("Supra anterior ou BRE",1),Y("Tempo até tratamento > 4 h",1)],
 interp:[I(0,"0: 0,8%","ok"),I(1,"1: 1,6%","ok"),I(2,"2: 2,2%","ok"),I(3,"3: 4,4%","warn"),I(4,"4: 7,3%","warn"),I(5,"5: 12,4%","err"),I(6,"6: 16,1%","err"),I(7,"7: 23,4%","err"),I(8,"8: 26,8%","err"),I(14,"> 8: 35,9%","err")]},
{id:"timinste", cat:"Cardiologia", n:"TIMI — SCASSST", tag:"Eventos em 14 dias na SCA sem supra", ref:"Antman 2000",
 itens:[Y("Idade ≥ 65 anos",1),Y("≥ 3 fatores de risco para DAC",1),Y("DAC conhecida (estenose ≥ 50%)",1),Y("AAS nos últimos 7 dias",1),Y("≥ 2 episódios de angina em 24 h",1),Y("Desvio de ST ≥ 0,5 mm",1),Y("Marcadores de necrose elevados",1)],
 interp:[I(1,"0–1: 4,7%","ok"),I(2,"2: 8,3%","ok"),I(3,"3: 13,2%","warn"),I(4,"4: 19,9%","warn"),I(5,"5: 26,2%","err"),I(7,"6–7: 40,9%","err")]},
{id:"tvtsv", cat:"Cardiologia", n:"TV × TSV (Brugada / aVR)", tag:"Taquicardia de QRS largo", ref:"Brugada 1991; Vereckei 2008",
 itens:[Y("Ausência de RS em todas as precordiais",1),Y("Início do R ao nadir do S > 100 ms em alguma precordial",1),Y("Dissociação AV (ou batimentos de fusão/captura)",1),Y("Critérios morfológicos de TV em V1–V2 e V6",1),Y("aVR: R inicial dominante (Vereckei)",1)],
 interp:[I(0,"Nenhum critério: TSV com aberrância provável — na dúvida, tratar como TV","warn"),I(5,"≥ 1 critério: TV","err")]},
// ---------------- NEUROLOGIA ----------------
{id:"4at", cat:"Neurologia", n:"4AT (delirium)", tag:"Rastreio rápido de delirium", ref:"Bellelli 2014",
 itens:[SL("Alerta",[["Normal",0],["Sonolência leve < 10 s após acordar",0],["Claramente anormal",4]]),SL("AMT4 (idade, nascimento, local, ano)",[["Sem erros",0],["1 erro",1],["≥ 2 erros / não testável",2]]),SL("Atenção (meses do ano ao contrário)",[["≥ 7 meses corretos",0],["Começa, mas < 7 / recusa",1],["Não testável",2]]),SL("Alteração aguda ou flutuante",[["Não",0],["Sim",4]])],
 interp:[I(0,"0: delirium improvável","ok"),I(3,"1–3: possível comprometimento cognitivo","warn"),I(12,"≥ 4: provável delirium — investigar causa","err")]},
{id:"cpot", cat:"Neurologia", n:"CPOT", tag:"Dor em paciente crítico", ref:"Gélinas 2006",
 itens:[SL("Expressão facial",[["Relaxada",0],["Tensa",1],["Careta",2]]),SL("Movimentos corporais",[["Ausentes",0],["Proteção",1],["Agitação",2]]),SL("Tensão muscular",[["Relaxado",0],["Tenso/rígido",1],["Muito tenso",2]]),SL("Adaptação ao ventilador / vocalização",[["Tolera / fala normal",0],["Tosse mas tolera / suspira",1],["Briga / grita, chora",2]])],
 interp:[I(2,"≤ 2: dor controlada","ok"),I(8,"> 2: dor — analgesia","err")]},
{id:"fisher", cat:"Neurologia", n:"Escala de Fisher (HSA)", tag:"Hemorragia subaracnóidea na TC", ref:"Fisher 1980; Frontera 2006 (modificada)",
 itens:[SL("Achado na TC",[["Sem sangue visível",1],["Sangue difuso fino (< 1 mm)",2],["Coágulo localizado ou camada espessa (≥ 1 mm)",3],["Hemorragia intraventricular/intraparenquimatosa, HSA difusa ou ausente",4]])],
 interp:[I(1,"Grau 1: baixo risco de vasoespasmo","ok"),I(2,"Grau 2: baixo","ok"),I(3,"Grau 3: maior risco de vasoespasmo sintomático","err"),I(4,"Grau 4: risco intermediário","warn")]},
{id:"rass", cat:"Neurologia", n:"Escala de RASS", tag:"Nível de sedação/agitação", ref:"Sessler 2002",
 itens:[SL("Paciente",[["+4 Combativo",4],["+3 Muito agitado",3],["+2 Agitado",2],["+1 Inquieto",1],["0 Alerta e calmo",0],["−1 Sonolento (> 10 s ao chamado)",-1],["−2 Sedação leve (< 10 s)",-2],["−3 Sedação moderada (movimento ao chamado, sem contato visual)",-3],["−4 Sedação profunda (só ao estímulo físico)",-4],["−5 Não desperta",-5]])],
 interp:[I(-4,"Sedação profunda","err"),I(-3,"Sedação moderada","warn"),I(0,"Alvo usual (−2 a 0)","ok"),I(1,"Inquieto","warn"),I(4,"Agitação — avaliar dor, delirium, sedação","err")]},
{id:"mrs", cat:"Neurologia", n:"Rankin modificada (mRS)", tag:"Incapacidade funcional após AVC", ref:"van Swieten 1988",
 itens:[SL("Grau",[["0 — sem sintomas",0],["1 — sintomas sem incapacidade",1],["2 — incapacidade leve, independente",2],["3 — moderada, anda sem ajuda",3],["4 — moderadamente grave, não anda sozinho",4],["5 — grave, acamado",5],["6 — óbito",6]])],
 interp:[I(2,"0–2: independente (bom desfecho)","ok"),I(3,"3: dependência moderada","warn"),I(6,"4–6: dependência grave/óbito","err")]},
{id:"ramsay", cat:"Neurologia", n:"Escala de Ramsay", tag:"Sedação", ref:"Ramsay 1974",
 itens:[SL("Nível",[["1 — ansioso, agitado",1],["2 — cooperativo, orientado",2],["3 — responde a comandos",3],["4 — resposta rápida a estímulo glabelar/sonoro",4],["5 — resposta lenta",5],["6 — sem resposta",6]])],
 interp:[I(1,"Agitação","warn"),I(4,"2–4: sedação adequada","ok"),I(6,"5–6: sedação profunda","err")]},
{id:"ich", cat:"Neurologia", n:"ICH Score (AVC hemorrágico)", tag:"Mortalidade em 30 dias", ref:"Hemphill 2001",
 itens:[SL("Glasgow",[["13–15",0],["5–12",1],["3–4",2]]),Y("Volume ≥ 30 mL (A×B×C/2)",1),Y("Hemorragia intraventricular",1),Y("Origem infratentorial",1),Y("Idade ≥ 80 anos",1)],
 interp:[I(0,"0: 0%","ok"),I(1,"1: 13%","ok"),I(2,"2: 26%","warn"),I(3,"3: 72%","err"),I(4,"4: 97%","err"),I(6,"5–6: 100%","err")]},
{id:"nexus", cat:"Neurologia", n:"NEXUS (coluna cervical)", tag:"Imagem da coluna cervical no trauma", ref:"Hoffman 2000",
 itens:[Y("Dor à palpação da linha média posterior",1),Y("Déficit neurológico focal",1),Y("Alteração de consciência",1),Y("Intoxicação",1),Y("Lesão dolorosa que distrai",1)],
 interp:[I(0,"Todos ausentes: dispensa imagem","ok"),I(5,"≥ 1: TC de coluna cervical","err")]},
{id:"race", cat:"Neurologia", n:"RACE", tag:"Oclusão de grande vaso no AVC", ref:"Pérez de la Ossa 2014",
 itens:[SL("Face",[["Normal",0],["Paresia leve",1],["Paresia moderada/grave",2]]),SL("Braço",[["Normal/leve",0],["Moderado",1],["Grave",2]]),SL("Perna",[["Normal/leve",0],["Moderado",1],["Grave",2]]),SL("Desvio do olhar",[["Ausente",0],["Presente",1]]),SL("Afasia (hemiparesia D) ou agnosia (hemiparesia E)",[["Normal",0],["Leve",1],["Grave",2]])],
 interp:[I(4,"< 5: oclusão de grande vaso menos provável","ok"),I(9,"≥ 5: suspeita de oclusão de grande vaso → centro com trombectomia","err")]},
// ---------------- PNEUMOLOGIA ----------------
{id:"cpis", cat:"Pneumologia", n:"CPIS (PAV)", tag:"Suspeita de pneumonia associada à VM", ref:"Pugin 1991",
 itens:[SL("Temperatura",[["36,5–38,4",0],["38,5–38,9",1],["≥ 39 ou ≤ 36",2]]),SL("Leucócitos",[["4–11 mil",0],["< 4 ou > 11 mil",1],["< 4 ou > 11 mil + bastões ≥ 50%",2]]),SL("Secreção traqueal",[["Ausente",0],["Não purulenta",1],["Purulenta",2]]),SL("P/F",[["> 240 ou SDRA",0],["≤ 240 sem SDRA",2]]),SL("RX de tórax",[["Sem infiltrado",0],["Difuso",1],["Localizado",2]]),SL("Cultura do aspirado",[["Não feita/negativa",0],["Positiva",1],["Positiva + mesmo germe no Gram",2]])],
 interp:[I(6,"≤ 6: PAV menos provável","ok"),I(12,"> 6: sugere PAV","err")]},
{id:"crb65", cat:"Pneumologia", n:"CRB-65 (pneumonia)", tag:"Gravidade da pneumonia (sem ureia)", ref:"Lim 2003",
 itens:[Y("Confusão mental",1),Y("FR ≥ 30",1),Y("PAS < 90 ou PAD ≤ 60",1),Y("Idade ≥ 65 anos",1)],
 interp:[I(0,"0: ambulatorial","ok"),I(2,"1–2: avaliar internação","warn"),I(4,"3–4: internação urgente","err")]},
{id:"light", cat:"Pneumologia", n:"Critérios de Light", tag:"Transudato × exsudato", ref:"Light 1972",
 itens:[Y("Proteína pleural / sérica > 0,5",1),Y("LDH pleural / sérica > 0,6",1),Y("LDH pleural > 2/3 do limite superior sérico",1)],
 interp:[I(0,"Nenhum: transudato (IC, cirrose, nefrótica)","ok"),I(3,"≥ 1: exsudato (em uso de diurético, confirmar com gradiente de albumina > 1,2 = transudato)","warn")]},
{id:"decaf", cat:"Pneumologia", n:"DECAF (DPOC exacerbado)", tag:"Mortalidade intra-hospitalar", ref:"Steer 2012",
 itens:[SL("Dispneia (eMRCD)",[["Sai de casa",0],["5a — não sai de casa, independente",1],["5b — não sai de casa, dependente",2]]),Y("Eosinopenia (< 50/mm³)",1),Y("Consolidação no RX",1),Y("Acidemia (pH < 7,30)",1),Y("Fibrilação atrial",1)],
 interp:[I(1,"0–1: baixo risco (~1%) — considerar alta precoce","ok"),I(2,"2: intermediário (~5%)","warn"),I(6,"3–6: alto (> 15%) — avaliar UTI/cuidados","err")]},
{id:"genebra", cat:"Pneumologia", n:"Genebra revisado (TEP)", tag:"Probabilidade clínica de TEP", ref:"Le Gal 2006",
 itens:[Y("Idade > 65 anos",1),Y("TVP ou TEP prévios",3),Y("Cirurgia ou fratura ≤ 1 mês",2),Y("Câncer ativo",2),Y("Dor unilateral em MI",3),Y("Hemoptise",2),SL("FC",[["< 75",0],["75–94",3],["≥ 95",5]]),Y("Dor à palpação venosa + edema unilateral",4)],
 interp:[I(3,"0–3: baixa probabilidade","ok"),I(10,"4–10: intermediária","warn"),I(25,"≥ 11: alta","err")]},
{id:"hacor", cat:"Pneumologia", n:"HACOR (falha de VNI)", tag:"Avaliar após 1 h de VNI", ref:"Duan 2017",
 itens:[SL("FC",[["≤ 120",0],["≥ 121",1]]),SL("pH",[["≥ 7,35",0],["7,30–7,34",2],["7,25–7,29",3],["< 7,25",4]]),SL("Glasgow",[["15",0],["13–14",2],["11–12",5],["≤ 10",10]]),SL("P/F",[["≥ 201",0],["176–200",2],["151–175",3],["126–150",4],["101–125",5],["≤ 100",6]]),SL("FR",[["≤ 30",0],["31–35",1],["36–40",2],["41–45",3],["≥ 46",4]])],
 interp:[I(5,"≤ 5: baixo risco de falha","ok"),I(25,"> 5: alto risco de falha da VNI — considerar IOT precoce","err")]},
{id:"hestia", cat:"Pneumologia", n:"Hestia (TEP ambulatorial)", tag:"Elegibilidade para tratamento domiciliar", ref:"Zondag 2011",
 itens:[Y("Instabilidade hemodinâmica",1),Y("Necessidade de trombólise/embolectomia",1),Y("Sangramento ativo ou alto risco",1),Y("O₂ > 24 h para SpO₂ > 90%",1),Y("TEP diagnosticado em uso de anticoagulante",1),Y("Dor intensa com analgesia EV > 24 h",1),Y("Motivo clínico/social para internar > 24 h",1),Y("ClCr < 30",1),Y("Insuficiência hepática grave",1),Y("Gestação",1),Y("História de HIT",1)],
 interp:[I(0,"Todos negativos: tratamento ambulatorial possível","ok"),I(11,"≥ 1: internar","err")]},
{id:"murray", cat:"Pneumologia", n:"Murray Score (LIS)", tag:"Gravidade da lesão pulmonar", ref:"Murray 1988",
 itens:[SL("RX — quadrantes com consolidação",[["0",0],["1",1],["2",2],["3",3],["4",4]]),SL("P/F",[["≥ 300",0],["225–299",1],["175–224",2],["100–174",3],["< 100",4]]),SL("PEEP (cmH₂O)",[["≤ 5",0],["6–8",1],["9–11",2],["12–14",3],["≥ 15",4]]),SL("Complacência (mL/cmH₂O)",[["≥ 80",0],["60–79",1],["40–59",2],["20–39",3],["≤ 19",4]])],
 adj:t=>Math.round(t/4*100)/100,
 interp:[I(0,"0: sem lesão","ok"),I(2.5,"0,1–2,5: lesão leve a moderada","warn"),I(4,"> 2,5: lesão grave (considerar ECMO se refratária)","err")]},
{id:"spesi", cat:"Pneumologia", n:"sPESI", tag:"Mortalidade em 30 dias no TEP", ref:"Jiménez 2010",
 itens:[Y("Idade > 80 anos",1),Y("Câncer",1),Y("Doença cardiopulmonar crônica",1),Y("FC ≥ 110",1),Y("PAS < 100",1),Y("SpO₂ < 90%",1)],
 interp:[I(0,"0: baixo risco (1,1%) — considerar alta (com Hestia)","ok"),I(6,"≥ 1: alto risco (8,9%)","err")]},
// ---------------- GASTRO ----------------
{id:"aims65", cat:"Gastroenterologia", n:"AIMS65 (HDA)", tag:"Mortalidade intra-hospitalar na HDA", ref:"Saltzman 2011",
 itens:[Y("Albumina < 3 g/dL",1),Y("INR > 1,5",1),Y("Alteração mental",1),Y("PAS ≤ 90",1),Y("Idade ≥ 65 anos",1)],
 interp:[I(0,"0: 0,3%","ok"),I(1,"1: 1,2%","ok"),I(2,"2: 5,3% (alto risco)","warn"),I(3,"3: 10,3%","err"),I(5,"4–5: 16–25%","err")]},
{id:"child", cat:"Gastroenterologia", n:"Child-Pugh", tag:"Função hepática", ref:"Pugh 1973",
 itens:[SL("Bilirrubina (mg/dL)",[["< 2",1],["2–3",2],["> 3",3]]),SL("Albumina (g/dL)",[["> 3,5",1],["2,8–3,5",2],["< 2,8",3]]),SL("INR",[["< 1,7",1],["1,7–2,3",2],["> 2,3",3]]),SL("Ascite",[["Ausente",1],["Leve",2],["Moderada/grave",3]]),SL("Encefalopatia",[["Ausente",1],["Grau I–II",2],["Grau III–IV",3]])],
 interp:[I(6,"Child A (5–6): sobrevida 1 ano ~100%","ok"),I(9,"Child B (7–9): ~80%","warn"),I(15,"Child C (10–15): ~45%","err")]},
{id:"meld", cat:"Gastroenterologia", n:"MELD / MELD-Na", tag:"Gravidade da doença hepática", ref:"Kamath 2001; UNOS 2016",
 itens:[NM("Bilirrubina (mg/dL)","bil"),NM("INR","inr"),NM("Creatinina (mg/dL)","cr"),NM("Sódio (mEq/L)","na"),{t:"yn", l:"Diálise ≥ 2× na última semana", p:0}],
 fn:(v,_,st)=>{ if(![v.bil,v.inr,v.cr].every(x=>x>0)) return null; const dial=!!st[4];
   const b=Math.max(v.bil,1), i=Math.max(v.inr,1), c=dial?4:Math.min(Math.max(v.cr,1),4);
   let m=Math.round(10*(0.957*ln(c)+0.378*ln(b)+1.120*ln(i)+0.643)); let mn=m;
   if(v.na>0 && m>11){ const na=Math.min(Math.max(v.na,125),137); mn=Math.round(m+1.32*(137-na)-0.033*m*(137-na)); }
   return {tot:mn, txt:`MELD ${m}${v.na>0?` · MELD-Na ${mn}`:""} — mortalidade em 90 dias: ${mn<10?"~2%":mn<20?"~6%":mn<30?"~20%":mn<40?"~53%":"~71%"}`, n:mn<15?"ok":mn<25?"warn":"err", todos:true}; },
 interp:[I(99,"","ok")]},
{id:"maddrey", cat:"Gastroenterologia", n:"Maddrey (hepatite alcoólica)", tag:"Função discriminante", ref:"Maddrey 1978",
 itens:[NM("TP do paciente (s)","tp"),NM("TP controle (s)","tc"),NM("Bilirrubina total (mg/dL)","bil")],
 fn:v=>{ if(![v.tp,v.tc,v.bil].every(x=>x>0)) return null; const f=Math.round((4.6*(v.tp-v.tc)+v.bil)*10)/10; return {tot:f, txt:f>=32?"≥ 32: hepatite alcoólica grave — considerar prednisolona 40 mg/dia (se sem infecção/sangramento)":"< 32: não grave", n:f>=32?"err":"ok", todos:true}; },
 interp:[I(999,"","ok")]},
{id:"nrs", cat:"Gastroenterologia", n:"NRS-2002", tag:"Triagem de risco nutricional", ref:"Kondrup 2003",
 itens:[SL("Estado nutricional",[["Normal",0],["Perda > 5% em 3 meses ou ingesta 50–75%",1],["Perda > 5% em 2 meses, IMC 18,5–20,5 ou ingesta 25–50%",2],["Perda > 5% em 1 mês, IMC < 18,5 ou ingesta < 25%",3]]),SL("Gravidade da doença",[["Normal",0],["Leve (fratura de quadril, crônico agudizado, DPOC, HD, DM, oncológico)",1],["Moderada (cirurgia abdominal maior, AVC, pneumonia grave, neoplasia hematológica)",2],["Grave (TCE, TMO, UTI com APACHE > 10)",3]]),Y("Idade ≥ 70 anos",1)],
 interp:[I(2,"< 3: reavaliar semanalmente","ok"),I(7,"≥ 3: risco nutricional — plano de terapia nutricional","err")]},
{id:"ranson", cat:"Gastroenterologia", n:"Ranson (pancreatite)", tag:"Gravidade em 48 h (não biliar)", ref:"Ranson 1974",
 itens:[Y("Admissão: idade > 55",1),Y("Admissão: leucócitos > 16.000",1),Y("Admissão: glicemia > 200",1),Y("Admissão: LDH > 350",1),Y("Admissão: TGO > 250",1),Y("48 h: queda do Ht > 10 pontos",1),Y("48 h: aumento da ureia > 10 mg/dL (BUN > 5)",1),Y("48 h: cálcio < 8",1),Y("48 h: PaO₂ < 60",1),Y("48 h: BE < −4",1),Y("48 h: sequestro de líquido > 6 L",1)],
 interp:[I(2,"0–2: leve (mortalidade ~1%)","ok"),I(4,"3–4: grave (~15%)","warn"),I(11,"≥ 5: muito grave (40–100%)","err")]},
{id:"rockpre", cat:"Gastroenterologia", n:"Rockall pré-EDA", tag:"Risco de óbito na HDA pré-endoscopia", ref:"Rockall 1996",
 itens:[SL("Idade",[["< 60",0],["60–79",1],["≥ 80",2]]),SL("Choque",[["Ausente (FC < 100, PAS ≥ 100)",0],["Taquicardia (FC ≥ 100)",1],["Hipotensão (PAS < 100)",2]]),SL("Comorbidade",[["Nenhuma",0],["IC, coronariopatia, outra grave",2],["IRC, insuficiência hepática, câncer metastático",3]])],
 interp:[I(0,"0: baixo risco","ok"),I(2,"1–2: intermediário","warn"),I(7,"≥ 3: alto risco","err")]},
{id:"rockpos", cat:"Gastroenterologia", n:"Rockall pós-EDA", tag:"Óbito e ressangramento na HDA", ref:"Rockall 1996",
 itens:[SL("Idade",[["< 60",0],["60–79",1],["≥ 80",2]]),SL("Choque",[["Ausente",0],["FC ≥ 100",1],["PAS < 100",2]]),SL("Comorbidade",[["Nenhuma",0],["IC, coronariopatia, outra grave",2],["IRC, insuficiência hepática, câncer metastático",3]]),SL("Diagnóstico endoscópico",[["Mallory-Weiss / sem lesão",0],["Outros diagnósticos",1],["Neoplasia do TGI alto",2]]),SL("Estigmas de sangramento",[["Nenhum / ponto escuro",0],["Sangue, coágulo aderido, vaso visível ou em jato",2]])],
 interp:[I(2,"≤ 2: baixo risco — alta precoce possível","ok"),I(4,"3–4: intermediário","warn"),I(11,"≥ 5: alto risco","err")]},
// ---------------- INFECTOLOGIA ----------------
{id:"civd", cat:"Infectologia", n:"CIVD (ISTH)", tag:"CIVD manifesta — só com condição associada", ref:"Taylor 2001 (ISTH)",
 itens:[SL("Plaquetas",[["> 100.000",0],["50–100.000",1],["< 50.000",2]]),SL("D-dímero / PDF",[["Sem aumento",0],["Aumento moderado",2],["Aumento importante",3]]),SL("Prolongamento do TP",[["< 3 s",0],["3–6 s",1],["> 6 s",2]]),SL("Fibrinogênio",[["> 100 mg/dL",0],["≤ 100 mg/dL",1]])],
 interp:[I(4,"< 5: sugestivo de CIVD não manifesta — repetir em 1–2 dias","warn"),I(8,"≥ 5: compatível com CIVD manifesta","err")]},
{id:"candida", cat:"Infectologia", n:"Candida Score", tag:"Risco de candidíase invasiva (UTI)", ref:"León 2006",
 itens:[Y("Nutrição parenteral total",1),Y("Cirurgia",1),Y("Colonização multifocal por Candida",1),Y("Sepse grave",2)],
 interp:[I(2,"≤ 2: baixo risco","ok"),I(5,"≥ 3: alto risco — considerar antifúngico empírico","err")]},
{id:"sofa", cat:"Infectologia", n:"SOFA", tag:"Disfunção orgânica (Sepsis-3)", ref:"Vincent 1996; Singer 2016",
 itens:[SL("Respiratório — P/F",[["≥ 400",0],["< 400",1],["< 300",2],["< 200 com suporte ventilatório",3],["< 100 com suporte ventilatório",4]]),SL("Coagulação — plaquetas",[["≥ 150 mil",0],["< 150 mil",1],["< 100 mil",2],["< 50 mil",3],["< 20 mil",4]]),SL("Fígado — bilirrubina (mg/dL)",[["< 1,2",0],["1,2–1,9",1],["2–5,9",2],["6–11,9",3],["≥ 12",4]]),
  SL("Cardiovascular",[["PAM ≥ 70",0],["PAM < 70",1],["Dopamina ≤ 5 ou dobutamina",2],["Dopamina > 5 ou nora/adrenalina ≤ 0,1",3],["Dopamina > 15 ou nora/adrenalina > 0,1",4]]),SL("SNC — Glasgow",[["15",0],["13–14",1],["10–12",2],["6–9",3],["< 6",4]]),SL("Renal — creatinina / diurese",[["< 1,2",0],["1,2–1,9",1],["2–3,4",2],["3,5–4,9 ou < 500 mL/dia",3],["≥ 5 ou < 200 mL/dia",4]])],
 interp:[I(1,"< 2 (ou sem aumento ≥ 2 do basal)","ok"),I(9,"≥ 2: disfunção orgânica — mortalidade ~10% com infecção","warn"),I(24,"≥ 10: disfunção grave","err")]},
// ---------------- GERAL ----------------
{id:"4ts", cat:"Geral", n:"4Ts (HIT)", tag:"Probabilidade de trombocitopenia por heparina", ref:"Lo 2006",
 itens:[SL("Trombocitopenia",[["Queda > 50% e nadir ≥ 20 mil",2],["Queda 30–50% ou nadir 10–19 mil",1],["Queda < 30% ou nadir < 10 mil",0]]),SL("Tempo da queda",[["5–10 dias, ou ≤ 1 dia com heparina nos últimos 30 dias",2],["> 10 dias ou incerto",1],["< 4 dias sem exposição recente",0]]),SL("Trombose",[["Nova, necrose de pele ou reação sistêmica",2],["Progressiva/recorrente ou suspeita",1],["Nenhuma",0]]),SL("Outras causas",[["Nenhuma",2],["Possível",1],["Definida",0]])],
 interp:[I(3,"0–3: baixa probabilidade — HIT improvável","ok"),I(5,"4–5: intermediária — suspender heparina, anti-PF4","warn"),I(8,"6–8: alta — suspender heparina, anticoagulante não heparínico","err")]},
{id:"abc", cat:"Geral", n:"ABC Score (transfusão maciça)", tag:"Transfusão maciça no trauma", ref:"Nunez 2009",
 itens:[Y("Trauma penetrante",1),Y("PAS ≤ 90",1),Y("FC ≥ 120",1),Y("FAST positivo",1)],
 interp:[I(1,"0–1: transfusão maciça improvável","ok"),I(4,"≥ 2: ativar protocolo de transfusão maciça","err")]},
{id:"apache", cat:"Geral", n:"APACHE II", tag:"Gravidade na admissão em UTI (piores valores em 24 h)", ref:"Knaus 1985",
 itens:[SL("Temperatura (°C)",[["≥ 41",4],["39–40,9",3],["38,5–38,9",1],["36–38,4",0],["34–35,9",1],["32–33,9",2],["30–31,9",3],["≤ 29,9",4]]),SL("PAM",[["≥ 160",4],["130–159",3],["110–129",2],["70–109",0],["50–69",2],["≤ 49",4]]),SL("FC",[["≥ 180",4],["140–179",3],["110–139",2],["70–109",0],["55–69",2],["40–54",3],["≤ 39",4]]),SL("FR",[["≥ 50",4],["35–49",3],["25–34",1],["12–24",0],["10–11",1],["6–9",2],["≤ 5",4]]),
  SL("Oxigenação",[["FiO₂ ≥ 0,5: A-a ≥ 500",4],["FiO₂ ≥ 0,5: A-a 350–499",3],["FiO₂ ≥ 0,5: A-a 200–349",2],["A-a < 200 ou PaO₂ > 70",0],["PaO₂ 61–70",1],["PaO₂ 55–60",3],["PaO₂ < 55",4]]),SL("pH arterial",[["≥ 7,7",4],["7,6–7,69",3],["7,5–7,59",1],["7,33–7,49",0],["7,25–7,32",2],["7,15–7,24",3],["< 7,15",4]]),
  SL("Na",[["≥ 180",4],["160–179",3],["155–159",2],["150–154",1],["130–149",0],["120–129",2],["111–119",3],["≤ 110",4]]),SL("K",[["≥ 7",4],["6–6,9",3],["5,5–5,9",1],["3,5–5,4",0],["3–3,4",1],["2,5–2,9",2],["< 2,5",4]]),SL("Creatinina (mg/dL)",[["≥ 3,5",4],["2–3,4",3],["1,5–1,9",2],["0,6–1,4",0],["< 0,6",2]]),Y("Lesão renal aguda (dobra os pontos da creatinina)",0),
  SL("Hematócrito (%)",[["≥ 60",4],["50–59,9",2],["46–49,9",1],["30–45,9",0],["20–29,9",2],["< 20",4]]),SL("Leucócitos (mil)",[["≥ 40",4],["20–39,9",2],["15–19,9",1],["3–14,9",0],["1–2,9",2],["< 1",4]]),SL("Glasgow",[...Array(13)].map((_,i)=>[String(15-i),i])),
  SL("Idade",[["≤ 44",0],["45–54",2],["55–64",3],["65–74",5],["≥ 75",6]]),SL("Doença crônica grave",[["Não",0],["Sim — pós-operatório eletivo",2],["Sim — clínico ou pós-operatório de urgência",5]])],
 adj:(t,st)=>{ const crIdx=8; if(st[9] && st[crIdx]!=null){ const sc=SCORES.find(x=>x.id==="apache"); t+=sc.itens[crIdx].o[st[crIdx]][1]; } return t; },
 interp:[I(4,"0–4: mortalidade ~4%","ok"),I(9,"5–9: ~8%","ok"),I(14,"10–14: ~15%","warn"),I(19,"15–19: ~25%","warn"),I(24,"20–24: ~40%","err"),I(29,"25–29: ~55%","err"),I(34,"30–34: ~75%","err"),I(71,"> 34: ~85%","err")]},
{id:"burch", cat:"Geral", n:"Burch-Wartofsky (crise tireotóxica)", tag:"Suspeita de tempestade tireoidiana", ref:"Burch & Wartofsky 1993",
 itens:[SL("Temperatura (°C)",[["< 37,2",0],["37,2–37,7",5],["37,8–38,2",10],["38,3–38,8",15],["38,9–39,3",20],["39,4–39,9",25],["≥ 40",30]]),SL("SNC",[["Normal",0],["Agitação leve",10],["Delirium, psicose, letargia",20],["Convulsão ou coma",30]]),SL("Gastrointestinal-hepático",[["Normal",0],["Diarreia, náusea, vômitos, dor abdominal",10],["Icterícia",20]]),SL("FC",[["< 90",0],["90–109",5],["110–119",10],["120–129",15],["130–139",20],["≥ 140",25]]),SL("Insuficiência cardíaca",[["Ausente",0],["Leve (edema)",5],["Moderada (estertores em bases)",10],["Grave (EAP)",15]]),Y("Fibrilação atrial",10),Y("Fator precipitante",10)],
 interp:[I(24,"< 25: crise improvável","ok"),I(44,"25–44: crise iminente","warn"),I(200,"≥ 45: crise tireotóxica — propranolol, PTU/metimazol, iodo (1 h após tionamida), hidrocortisona","err")]},
{id:"cfs", cat:"Geral", n:"Clinical Frailty Scale (CFS)", tag:"Grau de fragilidade", ref:"Rockwood 2005/2020",
 itens:[SL("Nível",[["1 — muito em forma",1],["2 — em forma",2],["3 — controlado",3],["4 — muito leve fragilidade",4],["5 — leve",5],["6 — moderada",6],["7 — grave",7],["8 — muito grave",8],["9 — doente terminal",9]])],
 interp:[I(3,"1–3: não frágil","ok"),I(4,"4: vulnerável","warn"),I(9,"5–9: frágil — considerar na decisão de cuidados","err")]},
{id:"charlson", cat:"Geral", n:"Índice de Charlson", tag:"Comorbidades e sobrevida em 10 anos", ref:"Charlson 1987",
 itens:[SL("Idade",[["< 50",0],["50–59",1],["60–69",2],["70–79",3],["≥ 80",4]]),Y("IAM",1),Y("Insuficiência cardíaca",1),Y("Doença vascular periférica",1),Y("AVC/AIT",1),Y("Demência",1),Y("DPOC",1),Y("Doença do tecido conjuntivo",1),Y("Úlcera péptica",1),SL("Hepatopatia",[["Não",0],["Leve",1],["Moderada/grave",3]]),SL("Diabetes",[["Não",0],["Sem complicações",1],["Com lesão de órgão-alvo",2]]),Y("Hemiplegia",2),Y("DRC moderada/grave",2),SL("Tumor sólido",[["Não",0],["Localizado",2],["Metastático",6]]),Y("Leucemia",2),Y("Linfoma",2),Y("AIDS",6)],
 interp:[I(0,"0: sobrevida em 10 anos ~98%","ok"),I(1,"1: ~96%","ok"),I(2,"2: ~90%","ok"),I(3,"3: ~77%","warn"),I(4,"4: ~53%","err"),I(40,"≥ 5: ~21%","err")]},
{id:"morse", cat:"Geral", n:"Escala de Morse (quedas)", tag:"Risco de queda hospitalar", ref:"Morse 1989",
 itens:[Y("Histórico de queda",25),Y("Diagnóstico secundário",15),SL("Auxílio na deambulação",[["Nenhum / acamado / auxiliado pela enfermagem",0],["Muleta, bengala, andador",15],["Apoia-se nos móveis",30]]),Y("Terapia EV / dispositivo venoso",20),SL("Marcha",[["Normal / acamado / cadeira de rodas",0],["Fraca",10],["Comprometida",20]]),SL("Estado mental",[["Orientado quanto às limitações",0],["Esquece as limitações",15]])],
 interp:[I(24,"0–24: baixo risco","ok"),I(44,"25–44: risco moderado","warn"),I(125,"≥ 45: alto risco — medidas de prevenção","err")]},
{id:"mews", cat:"Geral", n:"MEWS", tag:"Alerta precoce de deterioração", ref:"Subbe 2001",
 itens:[SL("PAS",[["≤ 70",3],["71–80",2],["81–100",1],["101–199",0],["≥ 200",2]]),SL("FC",[["< 40",2],["41–50",1],["51–100",0],["101–110",1],["111–129",2],["≥ 130",3]]),SL("FR",[["< 9",2],["9–14",0],["15–20",1],["21–29",2],["≥ 30",3]]),SL("Temperatura",[["< 35",2],["35–38,4",0],["≥ 38,5",2]]),SL("AVPU",[["Alerta",0],["Responde à voz",1],["Responde à dor",2],["Não responde",3]])],
 interp:[I(2,"0–2: baixo risco","ok"),I(4,"3–4: atenção — reavaliar com frequência","warn"),I(14,"≥ 5: alto risco — avaliação médica imediata","err")]},
{id:"news", cat:"Geral", n:"NEWS (2012)", tag:"Alerta precoce (versão original)", ref:"Royal College of Physicians 2012",
 itens:[SL("FR",[["≤ 8",3],["9–11",1],["12–20",0],["21–24",2],["≥ 25",3]]),SL("SpO₂",[["≤ 91",3],["92–93",2],["94–95",1],["≥ 96",0]]),Y("O₂ suplementar",2),SL("Temperatura",[["≤ 35",3],["35,1–36",1],["36,1–38",0],["38,1–39",1],["≥ 39,1",2]]),SL("PAS",[["≤ 90",3],["91–100",2],["101–110",1],["111–219",0],["≥ 220",3]]),SL("FC",[["≤ 40",3],["41–50",1],["51–90",0],["91–110",1],["111–130",2],["≥ 131",3]]),SL("Consciência",[["Alerta",0],["Voz, dor ou não responde",3]])],
 interp:[I(4,"0–4: baixo (um parâmetro = 3 → avaliação urgente)","ok"),I(6,"5–6: médio — avaliação urgente","warn"),I(20,"≥ 7: alto — avaliação emergencial / UTI","err")]},
{id:"plasmic", cat:"Geral", n:"PLASMIC (suspeita de PTT)", tag:"Deficiência grave de ADAMTS13", ref:"Bendapudi 2017",
 itens:[Y("Plaquetas < 30.000",1),Y("Hemólise (reticulócitos > 2,5%, haptoglobina indetectável ou BI > 2)",1),Y("Sem câncer ativo",1),Y("Sem transplante de órgão sólido ou medula",1),Y("VCM < 90 fL",1),Y("INR < 1,5",1),Y("Creatinina < 2,0",1)],
 interp:[I(4,"0–4: baixo risco (0–4%)","ok"),I(5,"5: intermediário (5–24%)","warn"),I(7,"6–7: alto (62–82%) — plasmaférese urgente","err")]},
{id:"sadp", cat:"Geral", n:"SAD PERSONS", tag:"Triagem de risco de suicídio", ref:"Patterson 1983",
 itens:[Y("Sexo masculino",1),Y("Idade < 19 ou > 45",1),Y("Depressão",1),Y("Tentativa prévia",1),Y("Uso de álcool/drogas",1),Y("Perda do pensamento racional",1),Y("Falta de suporte social",1),Y("Plano organizado",1),Y("Sem cônjuge",1),Y("Doença crônica",1)],
 interp:[I(4,"0–4: baixo — não usar isoladamente para dar alta","warn"),I(6,"5–6: considerar internação","warn"),I(10,"7–10: alto risco","err")]},
{id:"stone", cat:"Geral", n:"STONE (cálculo ureteral)", tag:"Probabilidade de litíase ureteral", ref:"Moore 2014 (BMJ)",
 itens:[Y("Sexo masculino",2),SL("Duração da dor",[["> 24 h",0],["6–24 h",1],["< 6 h",3]]),Y("Raça não negra (critério original)",3),SL("Náusea/vômito",[["Nenhum",0],["Náusea",1],["Vômito",2]]),Y("Hematúria (EAS)",3)],
 interp:[I(5,"0–5: baixa (~10%) — investigar outros diagnósticos","ok"),I(9,"6–9: moderada (~50%)","warn"),I(13,"10–13: alta (~90%) — imagem pode ser dispensável se sem complicação","err")]},
{id:"si", cat:"Geral", n:"Shock Index (índice de choque)", tag:"FC ÷ PAS — hipoperfusão oculta", ref:"Allgöwer 1967",
 itens:[NM("FC (bpm)","fc"),NM("PAS (mmHg)","pas")],
 fn:v=>{ if(!(v.fc>0&&v.pas>0)) return null; const s=Math.round(v.fc/v.pas*100)/100; return {tot:s, txt:s>1.3?"> 1,3: choque grave":s>1?"> 1: choque — provável necessidade de transfusão no trauma":s>0.7?"0,7–1: hipoperfusão oculta possível":"0,5–0,7: normal", n:s>1?"err":s>0.7?"warn":"ok", todos:true}; },
 interp:[I(99,"","ok")]}
);
SCORES.forEach(s=>{ if(s.id==="glasgow") s.n="Escala de Coma de Glasgow / Glasgow-P"; if(s.id==="chadsvasc") s.n="CHA₂DS₂-VASc"; });
// ---------------- PEDIATRIA (lote nov/2026) ----------------
SCORES.push(
{id:"glasgowped", cat:"Pediatria", n:"Glasgow pediátrico (< 2 anos / pré-verbal)", tag:"Nível de consciência no lactente", ref:"James & Trauner 1985; PALS/ATLS",
 itens:[SL("Abertura ocular",[["Espontânea",4],["Ao estímulo verbal",3],["À dor",2],["Ausente",1]]),
  SL("Resposta verbal",[["Balbucia, sorri, segue objetos",5],["Choro irritado, consolável",4],["Choro à dor, inconsolável",3],["Gemência à dor",2],["Ausente",1]]),
  SL("Resposta motora",[["Movimentos espontâneos normais",6],["Retira ao toque",5],["Retira à dor",4],["Flexão anormal (decorticação)",3],["Extensão (descerebração)",2],["Ausente",1]])],
 interp:[I(8,"≤ 8: TCE grave / proteger via aérea","err"),I(12,"9–12: moderado","warn"),I(15,"13–15: leve","ok")]},
{id:"apgar", cat:"Pediatria", n:"Apgar", tag:"Vitalidade do RN no 1º e 5º minuto", ref:"Apgar 1953; SBP/AAP 2015",
 itens:[SL("Frequência cardíaca",[["Ausente",0],["< 100",1],["≥ 100",2]]),SL("Esforço respiratório",[["Ausente",0],["Irregular, fraco",1],["Choro forte",2]]),
  SL("Tônus muscular",[["Flácido",0],["Alguma flexão",1],["Movimento ativo",2]]),SL("Irritabilidade reflexa",[["Sem resposta",0],["Careta",1],["Choro/espirro/tosse",2]]),
  SL("Cor",[["Cianose/palidez central",0],["Acrocianose",1],["Rosado",2]])],
 interp:[I(3,"0–3: baixo","err"),I(6,"4–6: moderadamente anormal","warn"),I(10,"7–10: tranquilizador","ok")]},
{id:"silverman", cat:"Pediatria", n:"Silverman-Andersen", tag:"Desconforto respiratório no RN", ref:"Silverman & Andersen 1956",
 itens:[SL("Movimento tórax × abdome",[["Sincronizado",0],["Declínio inspiratório",1],["Balancim (gangorra)",2]]),SL("Tiragem intercostal",[["Ausente",0],["Discreta",1],["Acentuada",2]]),
  SL("Retração xifoide",[["Ausente",0],["Discreta",1],["Acentuada",2]]),SL("Batimento de asa nasal",[["Ausente",0],["Discreto",1],["Acentuado",2]]),SL("Gemido expiratório",[["Ausente",0],["Audível com estetoscópio",1],["Audível sem estetoscópio",2]])],
 interp:[I(0,"0: sem desconforto","ok"),I(4,"1–4: desconforto leve a moderado","warn"),I(10,"≥ 5: desconforto grave","err")]},
{id:"pram", cat:"Pediatria", n:"PRAM (asma)", tag:"Gravidade da crise de asma 2–17 anos", ref:"Ducharme 2008 (Pediatric Respiratory Assessment Measure)",
 itens:[SL("Retração supraesternal",[["Ausente",0],["Presente",2]]),SL("Contração do escaleno",[["Ausente",0],["Presente",2]]),
  SL("Entrada de ar",[["Normal",0],["Diminuída nas bases",1],["Diminuída difusamente",2],["Ausente/mínima",3]]),
  SL("Sibilos",[["Ausentes",0],["Só expiratórios",1],["Inspiratórios e expiratórios",2],["Audíveis sem estetoscópio / tórax silencioso",3]]),SL("SpO₂ (ar ambiente)",[["≥ 95%",0],["92–94%",1],["< 92%",2]])],
 interp:[I(3,"0–3: leve","ok"),I(7,"4–7: moderada","warn"),I(12,"8–12: grave","err")]},
{id:"wooddownes", cat:"Pediatria", n:"Wood-Downes-Ferrés (bronquiolite)", tag:"Gravidade da bronquiolite", ref:"Wood-Downes modificado por Ferrés 1988",
 itens:[SL("Sibilância",[["Ausente",0],["Final da expiração",1],["Toda a expiração",2],["Inspiração e expiração",3]]),SL("Tiragem",[["Ausente",0],["Subcostal + intercostal inferior",1],["+ supraclavicular + asa nasal",2],["+ intercostal superior + supraesternal",3]]),
  SL("FR (irpm)",[["< 30",0],["31–45",1],["46–60",2],["> 60",3]]),SL("FC (bpm)",[["< 120",0],["> 120",1]]),SL("Ventilação",[["Boa, simétrica",0],["Regular, simétrica",1],["Muito diminuída",2],["Tórax silencioso",3]]),SL("Cianose",[["Não",0],["Sim",1]])],
 interp:[I(3,"1–3: leve","ok"),I(7,"4–7: moderada","warn"),I(14,"8–14: grave","err")]},
{id:"flacc", cat:"Pediatria", n:"FLACC (dor)", tag:"Dor em crianças pré-verbais (2 m–7 a)", ref:"Merkel 1997",
 itens:[SL("Face",[["Sem expressão / sorriso",0],["Careta ocasional, desinteressada",1],["Tremor de queixo frequente, mandíbula cerrada",2]]),SL("Pernas",[["Relaxadas",0],["Inquietas, tensas",1],["Chutando ou encolhidas",2]]),
  SL("Atividade",[["Quieta, posição normal",0],["Contorcendo-se, tensa",1],["Arqueada, rígida, espasmos",2]]),SL("Choro",[["Ausente",0],["Gemidos, queixa ocasional",1],["Choro contínuo, gritos",2]]),SL("Consolabilidade",[["Contente, relaxada",0],["Tranquiliza com toque/conversa",1],["Difícil de consolar",2]])],
 interp:[I(0,"0: sem dor","ok"),I(3,"1–3: dor leve","ok"),I(6,"4–6: dor moderada","warn"),I(10,"7–10: dor intensa","err")]},
{id:"mcisaac", cat:"Pediatria", n:"McIsaac (Centor modificado)", tag:"Faringite estreptocócica (≥ 3 anos)", ref:"McIsaac 1998; IDSA 2012",
 itens:[Y("Temperatura > 38 °C",1),Y("Ausência de tosse",1),Y("Linfonodos cervicais anteriores dolorosos/aumentados",1),Y("Exsudato ou edema amigdaliano",1),SL("Idade",[["3–14 anos",1],["15–44 anos",0],["≥ 45 anos",-1]])],
 interp:[I(1,"≤ 1: sem teste/ATB","ok"),I(3,"2–3: teste rápido/cultura; tratar se positivo","warn"),I(5,"≥ 4: teste (IDSA) ou tratar empiricamente conforme contexto","err")]},
{id:"phoenix", cat:"Pediatria", n:"Phoenix Sepsis Score", tag:"Sepse e choque séptico pediátrico (2024)", ref:"Schlapbach et al., JAMA 2024",
 itens:[SL("Respiratório",[["P/F ≥ 400 ou S/F ≥ 292 (ou sem suporte)",0],["P/F < 400 ou S/F < 292 com qualquer suporte respiratório",1],["P/F 100–200 ou S/F 148–220 em VM invasiva",2],["P/F < 100 ou S/F < 148 em VM invasiva",3]]),
  SL("Cardiovascular — vasoativos",[["Nenhum",0],["1 droga vasoativa",1],["≥ 2 drogas vasoativas",2]]),
  SL("Cardiovascular — lactato (mmol/L)",[["< 5",0],["5–10,9",1],["≥ 11",2]]),
  SL("Cardiovascular — PAM para idade",[["Normal",0],["Baixa: < 1 m 17–30 · 1–11 m 25–38 · 1–2 a 31–43 · 2–5 a 32–44 · 5–12 a 36–48 · 12–17 a 38–51",1],["Muito baixa: < 1 m < 17 · 1–11 m < 25 · 1–2 a < 31 · 2–5 a < 32 · 5–12 a < 36 · 12–17 a < 38",2]]),
  Y("Coagulação: plaquetas < 100.000",1),Y("Coagulação: INR > 1,3",1),Y("Coagulação: D-dímero > 2 mg/L FEU",1),Y("Coagulação: fibrinogênio < 100 mg/dL",1),
  SL("Neurológico",[["Glasgow > 10 e pupilas reativas",0],["Glasgow ≤ 10",1],["Pupilas fixas bilateralmente",2]])],
 adj:(tot,st)=>{ const c=[4,5,6,7].filter(k=>st[k]).length; return tot-Math.max(0,c-2); },
 fn:(v,tot,st)=>{ const done=[0,1,2,3,8].every(k=>st[k]!=null); if(!done) return null; const cv=[1,2,3].reduce((a,k)=>a+(st[k]!=null?[0,1,2][st[k]]:0),0);
   return {tot, txt: tot>=2 ? (cv>=1 ? "≥ 2 com ponto cardiovascular: CHOQUE SÉPTICO (se infecção suspeita)" : "≥ 2: SEPSE (se infecção suspeita) — mortalidade intra-hospitalar ~7% em países de alta renda") : "< 2: não preenche critério de sepse Phoenix — reavaliar", n: tot>=2?"err":"ok"}; },
 interp:[I(1,"< 2","ok"),I(13,"≥ 2: sepse","err")]}
);

// ===== MODO EMERGÊNCIA =====
const EM_TILES = [
  ["choque","🩸","Choque"],["pcr","⚡","PCR"],["iot","🫁","Intubação"],
  ["arrit","💓","Arritmias"],["conv","🧠","Convulsão"],["anaf","🐝","Anafilaxia"],
  ["metab","🧪","Metabólico"],["rev","↩️","Reversão"],["dva","💉","Drogas vasoativas"]
];
const EM_SEC = {
  pcr:  [["adrenalina",1],["amiodaronaev",0],["bicarbonato",0],["_choque"]],
  iot:  [["_tot"],["fentanila",0],["etomidato",0],["quetamina",0],["propofol",0],["midazolam",1],["rocuronio",0],["succinilcolina",0]],
  arrit:[["atropina",0],["adenosina",0],["adenosina",1],["amiodaronaev",1],["_cardio"]],
  conv: [["midazolam",0],["diazepamev",0],["diazepamev",1],["levetiracetamev",0],["fenitoinaev",0],["fenobarbitalev",0]],
  anaf: [["adrenalina",0],["adrenalina",2],["metilpred",0],["hidrocortisonaev",1],["difenidramina",0]],
  metab:[["glicose",0],["gluconatoca",0],["bicarbonato",0],["mgso4",0],["manitol",0],["insulinareg",0]],
  rev:  [["naloxona",0],["flumazenil",0]],
  dva:  [["noradrenalina",0],["dobutamina",0],["dopamina",0],["nitroprussiato",0],["dexmedetomidina",0]]
};
const SVF = [["pas","PAS"],["pad","PAD"],["fc","FC"],["fr","FR"],["spo2","SpO₂"],["gcs","Glasgow"],["temp","Temp"]];
const svn = k => { const v=parseFloat(String(S.sv[k]??"").replace(",",".")); return isNaN(v)?NaN:v; };
const kc = (cls, txt) => `<span class="kc ${cls}">${txt}</span>`;
const ok = x => !isNaN(x);

const NE_CONC = 16000/251, DOBU_CONC = 1000;
function interp(k, v){
  if(v==null||isNaN(v)) return null;
  if(k==="pam") return v<65?["e","baixa"]:["ok","adequada"];
  if(k==="ic") return v>1.3?["e","muito alto · grave"]:v>1?["e","alto · choque"]:v>0.7?["w","alto · hipoperfusão oculta"]:v>=0.5?["ok","normal"]:["ok","baixo"];
  if(k==="icm") return v>1.3?["e","alto · choque"]:v>=0.7?["ok","normal"]:["ok","baixo"];
  if(k==="icd") return v>3.3?["e","muito alto risco"]:v>2.2?["w","alto"]:v>2?["w","limítrofe"]:["ok","normal"];
  if(k==="pp") return v<40?["w","baixa · baixo débito?"]:v>60?["w","alargada"]:["ok","normal"];
}
const tag = (k,v) => { const r=interp(k,v); return r?` <span class="kc ${r[0]}" style="padding:2px 8px;font-size:11.5px">${r[1]}</span>`:""; };
function emIdx(){
  const pas=svn("pas"), pad=svn("pad"), fc=svn("fc");
  const o={};
  if(ok(pas)&&ok(pad)) { o.pam=(pas+2*pad)/3; o.pp=pas-pad; }
  if(ok(fc)&&ok(pas)&&pas>0) o.ic=fc/pas;
  if(ok(fc)&&o.pam) o.icm=fc/o.pam;
  if(ok(fc)&&ok(pad)&&pad>0) o.icd=fc/pad;
  return o;
}
function svBox(){
  const ped = S.modo==="crianca", I=emIdx();
  const f=(k,l,v)=>`<div class="svF"><label>${l}</label><input id="sv_${k}" data-sv="${k}" inputmode="decimal" value="${esc(v??"")}" placeholder="—"></div>`;
  let chips="";
  const ch=(k,lab,v,d)=>{ const r=interp(k,v); return kc(r[0],`${lab} ${fmtN(v,d)} · ${r[1].split(" · ")[0]}`); };
  if(I.pam!=null) chips+=ch("pam","PAM",I.pam,0);
  if(I.ic!=null) chips+=ch("ic","IC",I.ic,2);
  if(I.icd!=null) chips+=ch("icd","ICD",I.icd,1);
  if(I.pp!=null) chips+=ch("pp","PP",I.pp,0);
  if(ok(svn("pad"))&&svn("pad")<40) chips+=kc("e","PAD < 40: vasoplegia");
  return `<div class="svBox"><div class="svGrid">
    ${f("kg","Peso kg",S.pac.kg)}${f("idade","Idade "+(ped&&S.pac.un==="meses"?"m":"a"),S.pac.idade)}${SVF.map(([k,l])=>f(k,l,S.sv[k])).join("")}
  </div>${ped?`<div class="miniseg" style="margin:6px 2px 0"><button data-un="anos" class="${S.pac.un==="anos"?"on":""}">anos</button><button data-un="meses" class="${S.pac.un==="meses"?"on":""}">meses</button></div>`:""}
  ${chips?`<div class="svChips">${chips}</div>`:""}</div>`;
}

function emCalc(d, ind, K, ped){
  if(ind.inf){ const r=calcInf(ind.inf,K); return `<b>${fmtN(r.ini)} → ${fmtN(r.max)} mL/h</b> (${fmtN(ind.inf.ini,2)}–${fmtN(ind.inf.max,2)} ${esc(ind.inf.u)}) · ${esc(ind.inf.dil)}`; }
  if(!ped && !ind.ak) return ind.ad ? esc(ind.ad[0].p) : "";
  const pd = ped ? ind.pd : ind.ak; if(!pd) return ind.ad ? esc(ind.ad[0].p) : "";
  const ap = pd.t==="mgkg" ? (pd.ap&&pd.ap[0]) || Object.keys(d.ap)[0] : ((pd.f.find(x=>K<x.ate)||pd.f[pd.f.length-1]).a || Object.keys(d.ap)[0]);
  const M = isNaN(meses()) ? 120 : meses();
  const r = calcFor(d, ind, ap, ped?"crianca":"adulto", K, M);
  if(r.bloq) return `<span style="color:#ff9aa7">${esc(r.bloq)}</span>`;
  return `<b>${esc(r.pos)}</b>`;
}
function emRows(itens, K, ped){
  const M=meses(); let rows="";
  for(const [id, ii] of itens){
    if(id==="_choque"){ rows += `<div class="emRow" style="cursor:default"><div class="n">Desfibrilação</div><div class="r">${ped?`<b>${fmtN(Math.round(2*K))} J</b> (2 J/kg) → <b>${fmtN(Math.round(4*K))} J</b> (4 J/kg) → até 10 J/kg ou dose adulta`:`<b>Bifásico 200 J</b> (ou máximo do aparelho) · monofásico 360 J`}</div></div>`; continue; }
    if(id==="_cardio"){ rows += `<div class="emRow" style="cursor:default"><div class="n">Cardioversão sincronizada</div><div class="r">${ped?`<b>${fmtN(Math.round(0.5*K*10)/10)}–${fmtN(K)} J</b> (0,5–1 J/kg) → <b>${fmtN(2*K)} J</b> (2 J/kg)`:`<b>TSV/flutter: 50–100 J</b> · FA: 120–200 J · TV monomórfica: 100 J (bifásico)`}</div></div>`; continue; }
    if(id==="_tot"){ if(!ped) continue; const a=isNaN(M)?null:M/12;
      rows += `<div class="emRow" style="cursor:default"><div class="n">Tubo traqueal</div><div class="r">${a!=null&&a>=1?`<b>${fmtN(a/4+3.5,1)} com cuff</b> · ${fmtN(a/4+4,1)} sem cuff · fixar em ~${fmtN(3*(a/4+3.5),0)} cm`:"Informe a idade (≥ 1 ano); < 1 ano: 3,0–3,5 com cuff"}</div></div>`; continue; }
    const d=drugOf(id); if(!d) continue; const ind=d.ind[ii]; if(!ind) continue;
    if(ped && d.adultOnly) continue; if(!ped && d.pedOnly) continue;
    if(ped && !ind.pd && !ind.inf) continue;
    const r = emCalc(d, ind, K, ped); if(!r) continue;
    rows += `<div class="emRow" data-emd="${id}" data-emi="${ii}"><div class="n">${esc(d.n)}<small>${esc(ind.n)}</small></div><div class="r">${r}</div></div>`;
  }
  return rows;
}

// ---------- CHOQUE ----------
function news2(){
  const fr=svn("fr"), sp=svn("spo2"), pas=svn("pas"), fc=svn("fc"), gcs=svn("gcs"), t=svn("temp");
  if(![fr,sp,pas,fc,gcs,t].every(ok)) return null;
  let p=0, tres=false; const add=(x)=>{p+=x; if(x===3) tres=true;};
  add(fr<=8?3:fr<=11?1:fr<=20?0:fr<=24?2:3);
  add(sp<=91?3:sp<=93?2:sp<=95?1:0);
  add(S.sv.o2?2:0);
  add(pas<=90?3:pas<=100?2:pas<=110?1:pas<=219?0:3);
  add(fc<=40?3:fc<=50?1:fc<=90?0:fc<=110?1:fc<=130?2:3);
  add(gcs<15?3:0);
  add(t<=35?3:t<=36?1:t<=38?0:t<=39?1:2);
  return {p, tres};
}
function rateRows(doses, conc, unit, perMin, K){
  return doses.map(d=>`<tr><td>${fmtN(d,3)} ${unit}</td><td>${fmtN(Math.round(d*K*(perMin?60:1)/conc*10)/10)} mL/h</td></tr>`).join("");
}
function cseg(key, opts){ return `<div class="cseg">${opts.map(([v,l])=>`<button data-conc="${key}" data-cv="${v}" class="${S.conc[key]==v?"on":""}">${l}</button>`).join("")}</div>`; }
function vChoque(K, ped){
  const pas=svn("pas"), pad=svn("pad"), fc=svn("fc"), fr=svn("fr"), gcs=svn("gcs");
  const I=emIdx(), ne=svn("ne"), lac=svn("lac"), hco3=svn("hco3");
  const neSal = ok(ne) ? (S.conc.sal==="sal" ? ne : ne*2) : NaN;
  let alertas="";
  // índices
  const idx = `<div class="scCard"><h4>Índices hemodinâmicos</h4><table>
    <tr><td>PAM</td><td>${I.pam!=null?fmtN(I.pam,0)+" mmHg"+tag("pam",I.pam):"—"}</td></tr>
    <tr><td>Índice de choque (FC/PAS)</td><td>${I.ic!=null?fmtN(I.ic,2)+tag("ic",I.ic):"—"}</td></tr>
    <tr><td>IC modificado (FC/PAM)</td><td>${I.icm!=null?fmtN(I.icm,2)+tag("icm",I.icm):"—"}</td></tr>
    <tr><td>IC diastólico (FC/PAD)</td><td>${I.icd!=null?fmtN(I.icd,2)+tag("icd",I.icd):"—"}</td></tr>
    <tr><td>Pressão de pulso</td><td>${I.pp!=null?fmtN(I.pp,0)+" mmHg"+tag("pp",I.pp):"—"}</td></tr></table>
    <p>IC: normal 0,5–0,7 · > 0,7 hipoperfusão oculta · > 1,0 choque · > 1,3 grave. ICM > 1,3 = choque. ICD > 2,2 maior mortalidade; > 3,3 muito alto risco (Ospina-Tascón 2020). PAD < 40 = vasoplegia; PP < 40 sugere baixo débito.</p>
    ${ped?`<p style="color:#fcd34d">Pontos de corte validados em adultos — em crianças, interpretar pela FC e PA da faixa etária.</p>`:""}</div>`;
  const ida=idadeA(), alvo = ok(ida)&&ida>=65 ? 60 : 65;
  if(I.pam!=null && I.pam<alvo) alertas += `<div class="banner e">PAM ${fmtN(I.pam,0)} mmHg (alvo ${ok(ida)&&ida>=65?"60–65 por ter ≥ 65 anos":"≥ 65"}): iniciar noradrenalina — pode ser em acesso periférico — sem esperar o fim do volume.</div>`;
  if(I.pp!=null && I.pp<40) alertas += `<div class="banner w">Pressão de pulso < 40: considerar disfunção miocárdica — POCUS; dobutamina/adrenalina se VE deprimido.</div>`;
  // VNERi
  let vn="—", vnTxt="Informe PAD, FC e a dose atual de noradrenalina.";
  if(ok(pad)&&ok(fc)&&ok(neSal)&&neSal>0){
    const v=pad/(neSal*fc); vn=fmtN(v,1)+(v<2.6?` <span class="kc e" style="font-size:12px">baixo · hiporresponsivo</span>`:v<=10.8?` <span class="kc ok" style="font-size:12px">adequado</span>`:` <span class="kc w" style="font-size:12px">alto</span>`);
    vnTxt = v<2.6 ? `<b style="color:#ff9aa7">< 2,6 — hiporresponsividade à noradrenalina.</b> Escalar só a NE tende a ser fútil: associar vasopressina e considerar resgate (azul de metileno / hidroxocobalamina).`
      : v<=10.8 ? `Faixa de menor mortalidade (2,6–10,8; nadir 6,7) — resposta vascular preservada.`
      : `> 10,8 — dose baixa de NE com boa PAD; ramo ascendente da curva no estudo, interpretar com o quadro clínico.`;
    if(v<2.6) alertas += `<div class="banner e">VNERi ${fmtN(v,1)} (< 2,6): hiporresponsividade à NE — associar 2º vasopressor.</div>`;
  }
  const ner = ok(ne) ? fmtN(Math.round((S.conc.sal==="sal"?ne/2:ne)*K*60/NE_CONC*10)/10) : null;
  const vnCard = `<div class="scCard"><h4>Noradrenalina atual e VNERi</h4>
    <div class="field" style="padding:0;gap:8px"><label style="min-width:auto">Dose NE</label><input id="sv_ne" data-sv="ne" inputmode="decimal" value="${esc(S.sv.ne??"")}" placeholder="mcg/kg/min" style="max-width:110px;font-weight:700"><span style="color:var(--sec);font-size:12px">mcg/kg/min</span></div>
    ${cseg("sal",[["base","dose em base"],["sal","dose em sal (bitartarato)"]])}
    <div class="v">VNERi ${vn}</div><p>${vnTxt}</p>
    ${ner?`<p>Na bomba: <b style="color:#5eead4">${ner} mL/h</b> com a diluição padrão (≈ 64 mcg/mL).</p>`:""}
    <p>VNERi = PAD ÷ (dose de NE × FC). No estudo (ANDROMEDA-SHOCK, Goury 2025) a dose foi expressa em <b>bitartarato</b>; dose em base é multiplicada por 2 no cálculo. Ampola nacional: 8 mg de hemitartarato = 4 mg de base.</p></div>`;
  if(ok(ne) && (S.conc.sal==="sal"?ne/2:ne)>=0.25) alertas += `<div class="banner w">NE ≥ 0,25 mcg/kg/min (base): associar vasopressina 0,03 U/min e hidrocortisona 200 mg/dia (se ≥ 4 h).</div>`;
  // escores
  let sc="";
  const q = [ok(fr)&&fr>=22, ok(pas)&&pas<=100, ok(gcs)&&gcs<15];
  if([fr,pas,gcs].every(ok)) { const n=q.filter(Boolean).length; sc+=`<tr><td>qSOFA (não usar isolado na triagem)</td><td>${n}/3 ${n>=2?"· alto risco":""}</td></tr>`; }
  const nw=news2();
  if(nw) sc+=`<tr><td>NEWS2</td><td>${nw.p} · ${nw.p>=7?"alto risco":nw.p>=5||nw.tres?"médio risco":"baixo risco"}</td></tr>`;
  if(ok(hco3)&&ok(gcs)&&ok(pas)){ const t=Math.min(hco3,22)+gcs-(pas<100?4:0); sc+=`<tr><td>THERM</td><td>${fmtN(t,1)} · ${t<=30?"alto risco":t<=35?"médio risco":"baixo risco"}</td></tr>`; }
  if(ok(lac)) sc+=`<tr><td>Lactato</td><td>${fmtN(lac,1)} mmol/L ${lac>=4?"· grave":lac>=2?"· hipoperfusão":""}</td></tr>`;
  if(ok(lac)&&lac>=4) alertas += `<div class="banner e">Lactato ≥ 4 mmol/L (36 mg/dL): cristaloide 250–500 mL por vez, reavaliando (SSC 2021 sugere 30 mL/kg em 3 h); repetir lactato em 2 h (meta queda ≥ 20%).</div>`;
  const scCard = `<div class="scCard"><h4>Escores de gravidade</h4>
    <div class="svGrid" style="grid-template-columns:repeat(3,1fr);margin-bottom:8px">
      <div class="svF"><label>Lactato</label><input id="sv_lac" data-sv="lac" inputmode="decimal" value="${esc(S.sv.lac??"")}" placeholder="mmol/L"></div>
      <div class="svF"><label>HCO₃⁻</label><input id="sv_hco3" data-sv="hco3" inputmode="decimal" value="${esc(S.sv.hco3??"")}" placeholder="mEq/L"></div>
      <div class="svF" data-o2 style="cursor:pointer"><label>O₂ suplem.</label><div style="font-size:17px;font-weight:800;padding:3px 0">${S.sv.o2?"Sim":"Não"}</div></div>
    </div>
    ${sc?`<table>${sc}</table>`:`<p>Preencha FR, PAS, Glasgow (qSOFA); + SpO₂, FC e Temp (NEWS2); + HCO₃⁻ (THERM).</p>`}
    <p>NEWS2 ≥ 5 médio · ≥ 7 alto risco. SSC 2026 (forte): usar NEWS/NEWS2, MEWS ou SIRS em vez do qSOFA como ferramenta única de triagem. THERM = HCO₃⁻ (até 22) + Glasgow − 4 se PAS < 100: ≤ 30 alto, 31–35 médio risco (validação externa limitada).</p></div>`;
  // volume
  const vol = `<div class="scCard"><h4>Ressuscitação volêmica</h4><table>
    ${ped?`<tr><td>Bolus 10–20 mL/kg (RL/SF)</td><td>${fmtN(10*K)}–${fmtN(20*K)} mL</td></tr>`
         :`<tr><td>≥ 30 mL/kg cristaloide balanceado em 3 h</td><td>${fmtN(30*K)} mL</td></tr><tr><td>Alíquota com reavaliação</td><td>500 mL em 15–30 min</td></tr>`}</table>
    <p>IMC > 30: usar peso ajustado ou ideal. Depois do bolus inicial, estratégia liberal ou restritiva conforme o paciente (CLOVERS: sem diferença). Antes de cada bolus: responsividade (elevação passiva das pernas + VTI ≥ 10–15%, VPP > 12–13%) e tolerância (linhas B, VCI > 2 cm sem variação, VExUS) — parar se congestão. Obeso: peso ajustado.</p></div>`;
  // DVA ladder
  const dva = `<div class="scCard"><h4>1 · Noradrenalina (1ª linha)</h4>
    <p style="margin:0 0 6px">4 ampolas (8 mg de hemitartarato = 4 mg de base cada) + 235 mL SG5% → 16 mg de base em 251 mL ≈ <b>64 mcg/mL</b></p>
    <table>${rateRows([0.05,0.1,0.25,0.5,1],NE_CONC,"mcg/kg/min",true,K)}</table><p>Alvo PAM ≥ 65. Acesso periférico: veia calibrosa (≥ 18G, antecubital), checar o sítio a cada 2 h; passar CVC assim que possível.</p></div>
  <div class="scCard"><h4>2 · Vasopressina — dose fixa 0,03 U/min</h4>
    ${cseg("vp",[[0.2,"20 U + 99 mL · 0,2 U/mL"],[1,"100 U/100 mL · 1 U/mL"]])}
    <div class="v">${fmtN(Math.round(1.8/S.conc.vp*10)/10)} mL/h</div><p>SSC 2026: associar com NE em escalada (sem limiar fixo; painelistas iniciam com 0,2–0,37). Referência prática: NE ≥ 0,25. Não titular.</p></div>
  <div class="scCard"><h4>3 · Hidrocortisona</h4><table>
    <tr><td>50 mg EV 6/6h</td><td>bolus</td></tr><tr><td>200 mg em 250 mL SF (0,8 mg/mL)</td><td>10,4 mL/h</td></tr><tr><td>Fludrocortisona (opcional)</td><td>50 mcg VO 1x/dia</td></tr></table>
    <p>SSC 2026: corticoide sugerido no choque séptico (200 mg/dia; 90% usam 50 mg 6/6h). Fludrocortisona é pouco usada. Desmame quando NE < 0,1 por > 12 h.</p></div>
  <div class="scCard"><h4>4 · Inotrópico (disfunção de VE)</h4>
    <b style="font-size:13px">Dobutamina</b><p style="margin:2px 0 6px">1 ampola (250 mg/20 mL) + 230 mL SG5% → <b>1.000 mcg/mL</b></p>
    <table>${rateRows([2.5,5,10,20],DOBU_CONC,"mcg/kg/min",true,K)}</table>
    <b style="font-size:13px;display:block;margin-top:8px">Adrenalina</b>${cseg("adr",[[16,"4 mg/250 mL · 16"],[40,"10 mg/250 mL · 40 mcg/mL"]])}
    <table>${rateRows([0.02,0.05,0.1,0.3],S.conc.adr,"mcg/kg/min",true,K)}</table>
    <p>Indicar se ScvO₂ < 65%, GAP CO₂ > 6, PP < 40 ou POCUS com VE deprimido.</p></div>
  <div class="scCard"><h4>5 · Resgate (VNERi < 2,6 / NE ≥ 0,5 + vasopressina + hidrocortisona)</h4><p style="color:#fcd34d;margin:0 0 6px">SSC 2026: evidência insuficiente para recomendar azul de metileno (rec. 59) — resgate individualizado.</p><table>
    <tr><td>Azul de metileno bolus 1,5 mg/kg em 100 mL SG5% (20–30 min)</td><td>${fmtN(Math.round(1.5*K))} mg</td></tr>
    <tr><td>Manutenção 0,25–0,5 mg/kg/h</td><td>${fmtN(Math.round(0.25*K*10)/10)}–${fmtN(Math.round(0.5*K*10)/10)} mg/h</td></tr>
    <tr><td>Dose máxima cumulativa 7 mg/kg</td><td>${fmtN(Math.round(7*K))} mg</td></tr>
    <tr><td>Hidroxocobalamina</td><td>5 g em 200 mL, 15 min</td></tr></table>
    <p>Azul de metileno: só em SG5% (precipita em SF). CI: deficiência de G6PD, ISRS/IMAO e fentanil (síndrome serotoninérgica — trocar por morfina), hipertensão pulmonar. Causa queda falsa da SpO₂ — guiar pela gasometria. Hidroxocobalamina não tem esses problemas.</p></div>`;
  const meta = `<div class="scCard"><h4>Metabólico</h4><table>
    <tr><td>Cálcio iônico alvo</td><td>> 1,0–1,1 mmol/L</td></tr><tr><td>Gluconato de Ca 10%</td><td>1–2 g EV</td></tr>
    <tr><td>Bicarbonato 8,4% (só pH ≤ 7,2 + LRA AKIN 2–3)</td><td>${fmtN(Math.round(K))} mEq (1 mEq/kg)</td></tr>
    <tr><td>Insulina</td><td>iniciar se glicemia ≥ 180</td></tr></table>
    <p>SSC 2026: CONTRA bicarbonato para melhorar hemodinâmica/poupar vasopressor na acidose lática; SUGERE se pH ≤ 7,2 com LRA AKIN 2–3.</p></div>`;
  const atb = `<div class="scCard"><h4>Antibiótico — choque séptico: idealmente ≤ 1 h</h4><table>
    <tr><td>Pulmonar comunitário</td><td>Ceftriaxona 2 g + azitromicina 500 mg</td></tr>
    <tr><td>Urinário</td><td>Ceftriaxona 2 g · complicado: pip-tazo 4,5 g</td></tr>
    <tr><td>Abdominal</td><td>Pip-tazo 4,5 g ou meropenem 1 g</td></tr>
    <tr><td>Pele / necrotizante</td><td>Oxacilina 2 g ± clindamicina · MRSA: vancomicina</td></tr>
    <tr><td>SNC</td><td>Ceftriaxona 2 g 12/12h + vancomicina + dexametasona</td></tr>
    <tr><td>Risco MRSA/MDR</td><td>+ vancomicina ${fmtN(Math.round(25*K/250)*250)} mg (25 mg/kg)</td></tr></table>
    <p>Hemoculturas (2 pares) sem atrasar o ATB. Betalactâmicos: 1ª dose em 30 min, depois infusão prolongada (3–4 h) — recomendação forte SSC 2026. Cobrir MRSA/MDR só com fatores de risco; anaeróbio só se foco indicar; evitar quinolona empírica em ITU/abdome. Ajustar ao perfil local da CCIH.</p>
    <div class="cseg" style="margin-top:8px">${["ceftriaxonaev","piptazo","meropenem","vancomicina","oxacilina","cefepima"].map(id=>`<button data-emd="${id}" data-emi="0">${esc(drugOf(id).n)}</button>`).join("")}</div></div>`;
  const check = `<div class="scCard"><h4>Checklist do choque refratário</h4><ol class="ck">
    <li>Via aérea e oxigenação</li><li>Causas obstrutivas: pneumotórax, tamponamento, TEP</li><li>Acessos: CVC e vias exclusivas</li>
    <li>Volemia: responsividade × tolerância (não dar volume às cegas)</li><li>Cálcio iônico > 1,0</li><li>Acidose: bicarbonato só com critérios</li>
    <li>Hidrocortisona se NE ≥ 0,25</li><li>Vasopressina se NE ≥ 0,25</li><li>POCUS: disfunção miocárdica?</li><li>Resgate se VNERi < 2,6</li></ol>
    <p style="margin-top:8px">Metas: PAM ≥ 65 · TEC < 3 s · lactato ↓ ≥ 20% em 2 h · diurese ≥ 0,5 mL/kg/h · ScvO₂ ≥ 65–70%.</p></div>`;
  const refs = `<p class="foot">Referências: Surviving Sepsis Campaign 2026 (Prescott et al., Crit Care Med); ILAS Guia de Terapia Antimicrobiana 2024; CLOVERS (NEJM 2023); Goury A. et al. Ann Intensive Care 2025;15:43 (VNERi); Ospina-Tascón G. et al. Ann Intensive Care 2020 (ICD); Annane D. et al. NEJM 2018 (APROCCHSS); Wieruszewski & Khanna, Crit Care 2022;26:76; Royal College of Physicians, NEWS2 2017; Cattermole G. et al. EMJ (THERM); ILAS 2022.</p>`;
  const prob=X().sep_p, choqueS = (I.pam!=null&&I.pam<alvo)||(ok(ne)&&ne>0);
  const atbT = choqueS||prob==="def"||prob==="prov" ? "ATB em até 1 HORA" : prob==="poss" ? "Investigação rápida; ATB em até 3 h se persistir suspeita (ILAS: 1 h para todos)" : prob==="impr" ? "Adiar ATB e reavaliar" : "";
  const dis = card("Probabilidade de sepse e disfunção orgânica",
    seg("sep_p",[["def","Definida"],["prov","Provável"],["poss","Possível"],["impr","Improvável"]])+(atbT?(atbT.startsWith("ATB em até 1")?ban("e",atbT+(choqueS?" — choque presente":"")):Pp("<b>"+atbT+"</b>")):"")+
    chk("","PAS < 90",ok(pas)?pas<90:null)+chk("","FC > 100",ok(fc)?fc>100:null)+chk("","FR > 22",ok(fr)?fr>22:null)+chk("","SpO₂ < 90%",ok(svn("spo2"))?svn("spo2")<90:null)+chk("","Rebaixamento (Glasgow < 15)",ok(gcs)?gcs<15:null)+chk("","Lactato > 2",ok(lac)?lac>2:null)+
    chk("s_tec","TEC > 3 s / mottling")+chk("s_diur","Diurese < 0,5 mL/kg/h")+chk("s_cr","Creatinina > 1,5× basal")+chk("s_bt","Bilirrubina > 1,2")+chk("s_plq","Plaquetas < 150 mil / sangramento")+
    Pp("Pacote 1ª hora: lactato (repetir em 2–4 h se > 2) · 2 pares de hemocultura sem atrasar ATB · ATB amplo espectro · cristaloide se hipoperfusão · noradrenalina se PAM baixa · controle de foco em até 6 h."));
  const adj = card("Outras medidas (SSC 2026)", Pp("Profilaxia de TEV com HBPM · IBP se risco de sangramento GI · insulina se glicemia ≥ 180 · transfusão restritiva · NÃO usar vitamina C, imunoglobulina EV, antitérmico para melhorar desfecho, probióticos · O₂ alvo SpO₂ 90–96% · CNAF antes da VNI na insuficiência hipoxêmica."));
  return alertas + dis + idx + vnCard + scCard + vol + dva + meta + atb + adj + check + refs;
}

const EMI = {
  zap:'<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>', heart:'<path d="M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z"/>',
  act:'<path d="M3 12h4l3-8 4 16 3-8h4"/>', wave:'<path d="M2 12c2-4 4-4 6 0s4 4 6 0 4-4 6 0"/>', slow:'<path d="M3 12h7l1.5-4 2 8 1.5-4h6"/>',
  drop:'<path d="M12 3s6 6.5 6 11a6 6 0 01-12 0c0-4.5 6-11 6-11z"/>', gauge:'<path d="M4 17a8 8 0 1116 0"/><path d="M12 17l4-5"/>',
  lungs:'<path d="M12 4v8"/><path d="M12 12c-1.5 0-2.5-2-5-2-2 0-3 3-3 7 0 2 1 3 3 3 3 0 5-2 5-5"/><path d="M12 12c1.5 0 2.5-2 5-2 2 0 3 3 3 7 0 2-1 3-3 3-3 0-5-2-5-5"/>',
  leg:'<path d="M10 3v9l-2 8h6M14 3v9"/>', split:'<path d="M12 3v18M7 7c3 0 5 2 5 5M17 17c-3 0-5-2-5-5"/>', foot:'<path d="M8 3v10c0 4 2 8 6 8h4a2 2 0 000-4h-3c-2 0-3-2-3-4V3"/>',
  brain:'<path d="M9 4a3 3 0 00-3 3 3 3 0 00-2 5 3 3 0 002 5 3 3 0 003 3h1V4zM15 4a3 3 0 013 3 3 3 0 012 5 3 3 0 01-2 5 3 3 0 01-3 3h-1V4z"/>',
  virus:'<circle cx="12" cy="12" r="4"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 3M16 16l3 3M5 19l3-3M16 8l3-3"/>',
  flask:'<path d="M9 3h6M10 3v6l-5 9a2 2 0 002 3h10a2 2 0 002-3l-5-9V3"/>', syr:'<path d="M18 2l4 4M20 4l-9 9M15 6l3 3M7 11l6 6M8 12l-5 5v4h4l5-5"/>',
  alert:'<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18h.01"/>', eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', head:'<circle cx="12" cy="9" r="6"/><path d="M9 21v-4M15 21v-4M9 7l2 2-2 2"/>', spin:'<path d="M21 12a9 9 0 11-3-6.7"/><path d="M21 4v5h-5"/>', faint:'<circle cx="7" cy="6" r="2.5"/><path d="M3 20h18M7 10l3 6h6"/>', tube:'<path d="M6 3v8a6 6 0 0012 0V7"/><path d="M18 3v4"/>', vent:'<rect x="4" y="4" width="16" height="12" rx="2"/><path d="M7 12l2-4 2 6 2-3h4M9 20h6"/>', wind:'<path d="M3 8h11a3 3 0 10-3-3M3 12h15a3 3 0 11-3 3M3 16h8"/>', stom:'<path d="M9 3v4c0 2-3 3-3 7a6 6 0 0012 0c0-3-2-4-4-4s-2 2-4 2"/>', bug:'<ellipse cx="12" cy="13" rx="4" ry="6"/><path d="M12 7V4M8 10l-4-2M16 10l4-2M8 15H4M16 15h4"/>', therm:'<path d="M10 14V5a2 2 0 014 0v9a4 4 0 11-4 0z"/>', band:'<rect x="3" y="8" width="18" height="8" rx="4" transform="rotate(-45 12 12)"/><path d="M11 11h.01M13 13h.01M11 13h.01M13 11h.01"/>', skull:'<path d="M12 3a7 7 0 00-7 7c0 2.5 1.3 4 3 5v3h8v-3c1.7-1 3-2.5 3-5a7 7 0 00-7-7z"/><circle cx="9.5" cy="10.5" r="1.3"/><circle cx="14.5" cy="10.5" r="1.3"/><path d="M10 18v3M14 18v3"/>', mind:'<path d="M9 21v-3a6 6 0 116-6c0 1.5-.5 2.5-1 3.5V21"/><path d="M10 9h4M12 7v4"/>', fire:'<path d="M12 3s5 4 5 9a5 5 0 01-10 0c0-2 1-3.5 2-4.5 0 2 1 3 2 3 0-3 1-5.5 1-7.5z"/>', undo:'<path d="M9 14L4 9l5-5"/><path d="M4 9h11a5 5 0 010 10h-3"/>'
};
const EMC = {pcard:"#f05265",pneo:"#f9a8d4",presp:"#22d3ee",pchoq:"#34d399",pneur:"#c084fc",pout:"#fbbf24",pinfg:"#fb923c",pref:"#60a5fa",phosp:"#60a5fa",cardio:"#f05265",infec:"#34d399",neuro:"#c084fc",resp:"#22d3ee",outras:"#fbbf24",gastro:"#f472b6",trauma:"#f87171",metab:"#a3e635",tox:"#e879f9",psiq:"#818cf8",hosp:"#60a5fa",dvaE:"#fb923c"};
Object.assign(EMI,{baby:'<circle cx="12" cy="12" r="9"/><path d="M9 10h.01M15 10h.01M9.5 15a3.5 3.5 0 005 0"/>', list:'<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>', undo:'<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 010 12h-3"/>'});
const emIco = (k, col, sz=28) => `<svg viewBox="0 0 24 24" width="${sz}" height="${sz}" fill="none" stroke="${col||"currentColor"}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${EMI[k]||""}</svg>`;
const EM_ESP = [
  ["cardio","heart","Cardiológicas",["pcr","ritmo","sca","taqui","fa","bradi","eap","has","tep","tvp","dissec","oaa"]],
  ["infec","virus","Infecciosas",["choque","menin","pac","itu","pele","diar","dengue","lepto","ist","febre"]],
  ["gastro","stom","Gastro / abdome",["hda","hdb","panc","vesic","apend","diver","obst","dorabd"]],
  ["neuro","brain","Neurológicas",["rebx","conv","avc","cef","vert","sinc"]],
  ["resp","lungs","Respiratórias",["iot","vm","gaso","asma","dpoc"]],
  ["trauma","band","Trauma",["tchoque","torax","abdpel","tce","trm","queim","eletr","afog"]],
  ["metab","flask","Metabólicas / renais",["cad","hiperg","hipog","sodio","pot","camg","lra"]],
  ["tox","skull","Toxicologia",["toxg","coca","pecon"]],
  ["psiq","mind","Psiquiatria",["agit","suic","abst"]],
  ["outras","alert","Anafilaxia / reversão",["anaf","rev"]],
  ["dvaE","drop","Diluições",["dva"]],
  ["hosp","syr","Medicamentos EV",["hospmeds"]]
];
function m_hosp(){
  const grp = (cat, t) => { const ds=DRUGS.filter(d=>d.cat===cat && drugMode(d)); return `<div class="hdr">${t} (${ds.length})</div><div class="group">${ds.map(d=>`<div class="row" data-emd="${d.id}" data-emi="0"><div class="main"><div class="t">${esc(d.n)}</div><div class="s">${esc(d.com||"")}</div></div>${CHEV}</div>`).join("")}</div>`; };
  return grp("emerg","Emergência / sala vermelha") + grp("atbev","Antimicrobianos EV") + `<p class="foot">Uso hospitalar: a página de cada um calcula a dose pelo peso e tem o botão Copiar prescrição.</p>`;
}
const EM_C = {
  pcr:["zap","PCR",m_pcr], sca:["heart","Dor torácica / SCA",m_sca], taqui:["act","Taquiarritmias",m_taqui], fa:["wave","Fibrilação atrial",m_fa], bradi:["slow","Bradiarritmias",m_bradi],
  eap:["drop","EAP / IC aguda",m_eap], has:["gauge","Crise hipertensiva",m_has], tep:["lungs","TEP",m_tep], tvp:["leg","TVP",m_tvp], dissec:["split","Dissecção de aorta",m_dissec], oaa:["foot","Oclusão arterial aguda",m_oaa],
  choque:["drop","Sepse / choque séptico",(K,ped)=>vChoque(K,ped)], conv:["zap","Convulsão / estado de mal",m_conv], iot:["tube","Intubação (SRI)",m_iot],
  rebx:["eye","Rebaixamento / Glasgow",m_rebx], avc:["brain","AVC / AIT",m_avc], cef:["head","Cefaleia",m_cef], vert:["spin","Vertigem",m_vert], sinc:["faint","Síncope",m_sinc],
  vm:["vent","Ventilação mecânica",m_vm], gaso:["flask","Gasometria",m_gaso], asma:["lungs","Asma",m_asma], dpoc:["wind","DPOC exacerbado",m_dpoc], anaf:["alert","Anafilaxia",m_anaf], metab:["flask","Metabólico",null], rev:["undo","Reversão",null], dva:["drop","Drogas vasoativas",null],
  hospmeds:["syr","Medicamentos EV",m_hosp],
  ritmo:["act","Identificar ritmo",m_ritmo], tchoque:["drop","Atendimento inicial / choque hemorrágico",m_tchoque], torax:["lungs","Trauma torácico",m_torax], abdpel:["stom","Abdome e pelve",m_abdpel], tce:["brain","TCE",m_tce], trm:["split","Trauma raquimedular",m_trm], queim:["fire","Queimaduras",m_queim], eletr:["zap","Choque elétrico",m_eletr], afog:["wave","Afogamento",m_afog],
  cad:["drop","CAD / EHH",m_cad], hiperg:["gauge","Hiperglicemia assintomática",m_hiperg], hipog:["slow","Hipoglicemia",m_hipog], sodio:["flask","Sódio",m_sodio], pot:["act","Potássio",m_pot], camg:["flask","Cálcio e magnésio",m_camg], lra:["drop","Lesão renal aguda",m_lra],
  toxg:["skull","Abordagem geral / antídotos",m_toxg], coca:["zap","Cocaína",m_coca], pecon:["bug","Animais peçonhentos",m_pecon], agit:["alert","Agitação",m_agit], suic:["mind","Risco de suicídio",m_suic], abst:["drop","Abstinência alcoólica",m_abst],
  menin:["brain","Meningite",m_menin], pac:["lungs","Pneumonia (PAC)",m_pac], itu:["drop","ITU / pielonefrite",m_itu], pele:["alert","Pele e partes moles",m_pele], diar:["wave","Diarreia aguda",m_diar], dengue:["bug","Dengue / arboviroses",m_dengue], lepto:["drop","Leptospirose",m_lepto], ist:["virus","IST / DIP",m_ist], febre:["therm","Síndrome febril",m_febre],
  hda:["drop","HDA",m_hda], hdb:["drop","HDB",m_hdb], panc:["stom","Pancreatite",m_panc], vesic:["stom","Colecistite / colangite",m_vesic], apend:["alert","Apendicite",m_apend], diver:["wave","Diverticulite",m_diver], obst:["split","Obstrução intestinal",m_obst], dorabd:["stom","Dor abdominal",m_dorabd]
};
Object.assign(EM_C, EM_C_PED);
const EM_SOON = {};
const emLista = () => S.modo==="crianca" ? EM_ESP_PED : EM_ESP;
function vEmerg(){
  const K=kg(), ped=S.modo==="crianca";
  const LST=emLista(); const esp=LST.find(x=>x[0]===S.emEsp); const sec=(S.emSec && (!S.emEsp || esp)) ? S.emSec : null;
  let body="", title="Emergência", backT="Início";
  if(sec){
    const c=EM_C[sec], col=EMC[S.emEsp]||"#ff9aa7"; title=emIco(c[0],col,30)+" "+c[1]; backT = esp && esp[3].length>1 ? esp[2] : "Emergência";
    if(sec==="hospmeds") body = m_hosp();
    else if(!(K>0) && !NOKG.has(sec)) body = `<div class="banner w">Digite o peso acima para calcular.</div>`;
    else if(c[2]) body = c[2](K, ped);
    else body = emRows(EM_SEC[sec], K, ped) || `<div class="empty">Sem itens para este modo.</div>`;
    if(!c[2]) body += `<p class="foot">Doses de referência (SBC/AHA, SBP, ESETT). Confira concentrações e diluições da sua unidade.</p>`;
  } else if(esp){
    title=emIco(esp[1],EMC[esp[0]],30)+" "+esp[2]; backT="Emergência";
    body = `<div class="emTiles">${esp[3].map(id=>`<div class="emTile" data-emsec="${id}"><div class="e">${emIco(EM_C[id][0],EMC[esp[0]])}</div><div class="t">${EM_C[id][1]}</div></div>`).join("")}</div>`+(EM_SOON[esp[0]]?`<p class="note" style="margin-top:10px">${EM_SOON[esp[0]]}</p>`:"");
  } else {
    body = (ped?`<div class="banner ok" style="margin-top:4px">Emergência <b>pediátrica</b> — doses calculadas pelo peso informado acima.</div>`:"") + `<div class="emTiles">${LST.map(([id,e,n])=>`<div class="emTile" data-emesp="${id}"><div class="e">${emIco(e,EMC[id])}</div><div class="t">${n}</div></div>`).join("")}</div>
    <div class="cseg" style="margin-top:14px;justify-content:center"><button data-emclear>Novo paciente (limpar dados)</button></div>`;
  }
  return `<div class="head"><div class="hrow" style="min-height:34px">${BACK(sec||esp?backT:"Início")}<span style="flex:1"></span>${modeToggle()}</div></div>
  <div class="lt" style="display:flex;align-items:center;gap:8px">${title}</div>
  ${svBox()}
  ${body}`;
}

// ===== DOCUMENTOS: atestado, comparecimento, acompanhante =====
const CIDS = [
["A09","Diarreia e gastroenterite de origem infecciosa presumível"],["A08.4","Infecção intestinal viral não especificada"],["A90","Dengue (dengue clássico)"],["A91","Febre hemorrágica devida ao vírus do dengue"],["A92.0","Febre de Chikungunya"],["A46","Erisipela"],["A41.9","Septicemia não especificada"],["A37.9","Coqueluche não especificada"],["A38","Escarlatina"],["A63.0","Verrugas anogenitais (venéreas)"],["A64","Doença sexualmente transmitida não especificada"],
["B01.9","Varicela sem complicação"],["B02.9","Herpes zoster sem complicação"],["B00.9","Infecção por vírus do herpes não especificada"],["B05.9","Sarampo sem complicação"],["B08.4","Doença das mãos, pés e boca"],["B26.9","Caxumba sem complicação"],["B27.9","Mononucleose infecciosa não especificada"],["B34.9","Infecção viral não especificada"],["B35.4","Tinha do corpo"],["B35.3","Tinha dos pés"],["B36.0","Pitiríase versicolor"],["B37.0","Estomatite por Candida"],["B37.3","Candidíase da vulva e da vagina"],["B85.0","Pediculose da cabeça"],["B86","Escabiose"],["B82.9","Parasitose intestinal não especificada"],["U07.1","COVID-19, vírus identificado"],["U07.2","COVID-19, vírus não identificado"],
["D64.9","Anemia não especificada"],["E10.9","Diabetes tipo 1 sem complicações"],["E11.9","Diabetes tipo 2 sem complicações"],["E11.1","Diabetes tipo 2 com cetoacidose"],["E16.2","Hipoglicemia não especificada"],["E86","Hipovolemia / desidratação"],["E87.6","Hipopotassemia"],["E87.1","Hiponatremia"],
["F10.0","Intoxicação aguda por álcool"],["F32.9","Episódio depressivo não especificado"],["F41.0","Transtorno de pânico"],["F41.1","Ansiedade generalizada"],["F41.9","Transtorno ansioso não especificado"],["F43.0","Reação aguda ao estresse"],["F43.2","Transtornos de adaptação"],
["G40.9","Epilepsia não especificada"],["G41.9","Estado de mal epiléptico não especificado"],["G43.9","Enxaqueca sem especificação"],["G43.0","Enxaqueca sem aura"],["G44.2","Cefaleia tensional"],["G45.9","Isquemia cerebral transitória não especificada"],["G51.0","Paralisia de Bell"],["G56.0","Síndrome do túnel do carpo"],
["H10.9","Conjuntivite não especificada"],["H10.0","Conjuntivite mucopurulenta"],["H00.0","Hordéolo"],["H60.9","Otite externa não especificada"],["H65.9","Otite média não supurativa"],["H66.9","Otite média não especificada"],["H81.1","Vertigem paroxística benigna"],["H81.3","Outras vertigens periféricas"],["H92.0","Otalgia"],
["I10","Hipertensão essencial (primária)"],["I20.0","Angina instável"],["I21.9","Infarto agudo do miocárdio não especificado"],["I26.9","Embolia pulmonar sem cor pulmonale agudo"],["I48","Flutter e fibrilação atrial"],["I47.1","Taquicardia supraventricular"],["I49.9","Arritmia cardíaca não especificada"],["I50.9","Insuficiência cardíaca não especificada"],["I50.1","Insuficiência ventricular esquerda (EAP)"],["I64","AVC não especificado como hemorrágico ou isquêmico"],["I63.9","Infarto cerebral não especificado"],["I61.9","Hemorragia intracerebral não especificada"],["I74.3","Embolia e trombose de artérias dos membros inferiores"],["I80.2","Trombose venosa profunda de membros inferiores"],["I71.0","Dissecção da aorta"],["I95.9","Hipotensão não especificada"],["I84.9","Hemorroidas sem complicação"],
["J00","Nasofaringite aguda (resfriado comum)"],["J01.9","Sinusite aguda não especificada"],["J02.9","Faringite aguda não especificada"],["J02.0","Faringite estreptocócica"],["J03.9","Amigdalite aguda não especificada"],["J04.0","Laringite aguda"],["J05.0","Laringite obstrutiva aguda (crupe)"],["J06.9","Infecção aguda das vias aéreas superiores"],["J10","Influenza por vírus identificado"],["J11","Influenza por vírus não identificado"],["J18.9","Pneumonia não especificada"],["J20.9","Bronquite aguda não especificada"],["J21.9","Bronquiolite aguda não especificada"],["J30.4","Rinite alérgica não especificada"],["J44.1","DPOC com exacerbação aguda"],["J45.9","Asma não especificada"],["J46","Estado de mal asmático"],["J93.9","Pneumotórax não especificado"],["J96.0","Insuficiência respiratória aguda"],
["K02.9","Cárie dentária"],["K04.7","Abscesso periapical sem fístula"],["K12.0","Estomatite aftosa recorrente"],["K21.9","Doença de refluxo gastroesofágico"],["K25.9","Úlcera gástrica"],["K29.7","Gastrite não especificada"],["K30","Dispepsia"],["K35.8","Apendicite aguda"],["K40.9","Hérnia inguinal"],["K52.9","Gastroenterite e colite não infecciosas"],["K56.7","Íleo não especificado (obstrução)"],["K57.9","Doença diverticular"],["K59.0","Constipação"],["K80.2","Calculose da vesícula sem colecistite"],["K81.0","Colecistite aguda"],["K85.9","Pancreatite aguda"],["K92.2","Hemorragia gastrointestinal"],
["L01.0","Impetigo"],["L02.9","Abscesso cutâneo, furúnculo"],["L03.9","Celulite não especificada"],["L08.9","Infecção localizada da pele"],["L20.9","Dermatite atópica"],["L23.9","Dermatite alérgica de contato"],["L30.9","Dermatite não especificada"],["L50.9","Urticária não especificada"],["L60.0","Unha encravada"],
["M10.9","Gota"],["M25.5","Dor articular"],["M54.2","Cervicalgia"],["M54.4","Lumbago com ciática"],["M54.5","Dor lombar baixa"],["M54.9","Dorsalgia não especificada"],["M62.6","Distensão muscular"],["M75.1","Síndrome do manguito rotador"],["M79.1","Mialgia"],["M77.1","Epicondilite lateral"],
["N10","Pielonefrite aguda"],["N20.0","Calculose do rim"],["N23","Cólica nefrética"],["N30.0","Cistite aguda"],["N39.0","Infecção do trato urinário"],["N41.0","Prostatite aguda"],["N45.9","Orquite / epididimite"],["N63","Nódulo mamário"],["N73.9","Doença inflamatória pélvica"],["N76.0","Vaginite aguda"],["N94.6","Dismenorreia"],
["O03.9","Aborto espontâneo"],["O14.1","Pré-eclâmpsia grave"],["O15.9","Eclâmpsia"],["O20.0","Ameaça de aborto"],["O21.0","Hiperêmese gravídica leve"],["O23.4","Infecção urinária na gravidez"],
["R05","Tosse"],["R06.0","Dispneia"],["R07.4","Dor torácica não especificada"],["R10.4","Dor abdominal não especificada"],["R10.1","Dor localizada no abdome superior"],["R11","Náusea e vômitos"],["R19.7","Diarreia não especificada"],["R42","Tontura e instabilidade"],["R50.9","Febre não especificada"],["R51","Cefaleia"],["R55","Síncope e colapso"],["R56.0","Convulsão febril"],["R56.8","Convulsões não especificadas"],["R07.0","Dor de garganta"],["R52.9","Dor não especificada"],["R53","Mal-estar, fadiga"],["R31","Hematúria"],["R04.0","Epistaxe"],["R21","Exantema"],["R60.0","Edema localizado"],
["S00.9","Traumatismo superficial da cabeça"],["S01.9","Ferimento da cabeça"],["S06.0","Concussão cerebral"],["S09.9","Traumatismo da cabeça não especificado"],["S13.4","Entorse da coluna cervical"],["S20.2","Contusão do tórax"],["S30.0","Contusão da região lombossacra"],["S42.0","Fratura da clavícula"],["S52.5","Fratura da extremidade distal do rádio"],["S60.0","Contusão de dedo da mão"],["S61.0","Ferimento de dedo da mão"],["S62.6","Fratura de outros dedos"],["S63.5","Entorse do punho"],["S80.0","Contusão do joelho"],["S81.9","Ferimento da perna"],["S83.6","Entorse do joelho"],["S90.0","Contusão do tornozelo"],["S91.3","Ferimento do pé"],["S93.4","Entorse do tornozelo"],
["T14.0","Traumatismo superficial de região não especificada"],["T14.1","Ferimento de região não especificada"],["T15.9","Corpo estranho no olho"],["T16","Corpo estranho no ouvido"],["T30.0","Queimadura de grau não especificado"],["T63.4","Picada de inseto venenoso"],["T63.0","Veneno de serpente"],["T78.2","Choque anafilático"],["T78.3","Edema angioneurótico"],["T78.4","Alergia não especificada"],["T50.9","Intoxicação por drogas/medicamentos"],["T67.0","Insolação / intermação"],
["W54","Mordedura ou golpe de cão"],["W55","Mordedura ou golpe de outros mamíferos"],["Y07.9","Maus-tratos por pessoa não especificada"],
["Z00.0","Exame médico geral"],["Z02.7","Emissão de atestado médico"],["Z09.9","Exame de seguimento"],["Z20.9","Contato com doença transmissível"],["Z23","Necessidade de vacinação"],["Z30.0","Aconselhamento sobre contracepção"],["Z34.9","Supervisão de gravidez normal"],["Z76.0","Emissão de prescrição de repetição"],["Z76.3","Pessoa acompanhando paciente"]
];
// CIDs usados nos modelos de evolução que não estavam na lista
[["I24.9","Doença isquêmica aguda do coração não especificada"],["I50.0","Insuficiência cardíaca congestiva"],["J11.1","Influenza com outras manifestações respiratórias, vírus não identificado"],["K21.0","Doença de refluxo gastroesofágico com esofagite"],["K57.3","Doença diverticular do intestino grosso sem perfuração ou abscesso"],["K85.9","Pancreatite aguda não especificada"],["N20.1","Calculose do ureter"],["R33","Retenção urinária"],["H81.2","Neuronite vestibular"],["L03.1","Celulite de outras partes dos membros"],["O14.9","Pré-eclâmpsia não especificada"],["T07","Traumatismos múltiplos não especificados"],["T30.0","Queimadura de parte não especificada do corpo, grau não especificado"],["T50.9","Intoxicação por outras drogas, medicamentos e substâncias biológicas e as não especificadas"],["O20.0","Ameaça de aborto"],["O46.9","Hemorragia anteparto não especificada"],["O80.9","Parto único espontâneo, não especificado"],["O60.0","Trabalho de parto pré-termo sem parto"],["O47.9","Falso trabalho de parto, não especificado"],["B09","Infecção viral não especificada caracterizada por lesões da pele e membranas mucosas"],["B00.2","Gengivoestomatite e faringoamigdalite devidas ao vírus do herpes"],["K35.8","Apendicite aguda, outras e as não especificadas"]].forEach(x=>{ if(!CIDS.some(c=>c[0]===x[0])) CIDS.push(x); });

const DOC_TIPOS = [["atestado","Atestado médico"],["compar","Declaração de comparecimento"],["acomp","Acompanhante"],["encam","Encaminhamento"]];
const DOC_TIT = {atestado:"ATESTADO MÉDICO", compar:"DECLARAÇÃO DE COMPARECIMENTO", acomp:"DECLARAÇÃO DE ACOMPANHANTE", acompAt:"ATESTADO DE ACOMPANHANTE", encam:"ENCAMINHAMENTO"};
const ENC_PRIO = [["eletivo","Eletivo"],["prioritario","Prioritário"],["urgente","Urgente"]];
const ENC_ESP = ["Cardiologia","Cirurgia geral","Cirurgia vascular","Dermatologia","Endocrinologia","Gastroenterologia","Ginecologia e obstetrícia","Hematologia","Infectologia","Nefrologia","Neurologia","Neurocirurgia","Oftalmologia","Ortopedia e traumatologia","Otorrinolaringologia","Pediatria","Pneumologia","Psiquiatria / CAPS","Reumatologia","Urologia","Unidade Básica de Saúde (UBS)","Hospital de referência"];
function horaAgora(){ const t=new Date(); return String(t.getHours()).padStart(2,"0")+":"+String(t.getMinutes()).padStart(2,"0"); }
function dataBR(iso){ if(!iso) return dataCurta(); const [y,m,d]=iso.split("-"); return `${d}/${m}/${y}`; }
function hojeISO(){ const t=new Date(); return t.getFullYear()+"-"+String(t.getMonth()+1).padStart(2,"0")+"-"+String(t.getDate()).padStart(2,"0"); }
function docChave(){ const D=S.dc, t=D.tipo||"atestado"; return t==="acomp" && D.acModo==="dias" ? "acompAt" : t; }
function docTitulo(){ return DOC_TIT[docChave()]; }
function docTexto(){
  const D=S.dc, pac=(S.rx.paciente||"__________________________").trim(), docId = D.docPac?`, portador(a) do documento ${D.docPac},`:"";
  const data=dataBR(D.data), h1=D.h1||"___:___", h2=D.h2||"___:___";
  if(D.tipo==="atestado"){
    const n=parseInt(D.dias)||0, ext=NUM_EXT(n);
    let t = `Atesto, para os devidos fins, que o(a) Sr(a). ${pac}${docId} foi atendido(a) nesta unidade em ${data}${D.h1?`, às ${D.h1}`:""}`;
    t += n>0 ? `, necessitando de afastamento de suas atividades por ${n} (${ext}) dia${n>1?"s":""}, a partir de ${dataBR(D.inicio||D.data)}.` : `, devendo permanecer afastado(a) de suas atividades no período de ${h1} às ${h2} do dia ${data}.`;
    if(D.cid && D.cidAut) t += `\n\nCID-10: ${D.cid} (informado com autorização do(a) paciente).`;
    return t;
  }
  if(D.tipo==="compar") return `Declaro, para os devidos fins, que o(a) Sr(a). ${pac}${docId} compareceu a esta unidade de saúde em ${data}, no período das ${h1} às ${h2}, para atendimento médico.`;
  if(D.tipo==="encam"){
    const esp=(D.encEsp||"__________________").trim(), id=(S.rx.idade||"").trim();
    const ext=[id, D.docPac?`portador(a) do documento ${D.docPac}`:""].filter(Boolean);
    const L=[`Ao(À) ${esp}`, `Encaminho o(a) paciente ${pac}${ext.length?", "+ext.join(", ")+",":""} para avaliação e conduta${D.encMot?` por ${D.encMot.trim().replace(/\.$/,"")}`:""}.`];
    if((D.encHist||"").trim()) L.push("História clínica: "+D.encHist.trim());
    if((D.encEx||"").trim()) L.push("Exame físico e exames complementares: "+D.encEx.trim());
    const hd=(D.encHd||"").trim().replace(/\s*\(CID[-\s]*(?:10)?:?\s*[A-Z]\d{2}(?:\.\d)?\)/gi,"");
    if(hd||D.cid) L.push("Hipótese diagnóstica: "+(hd||D.cidNome||"")+(D.cid?` (CID-10 ${D.cid})`:""));
    if((D.encCond||"").trim()) L.push("Conduta realizada: "+D.encCond.trim());
    const pr=(ENC_PRIO.find(x=>x[0]===(D.encPrio||"eletivo"))||ENC_PRIO[0])[1];
    L.push(`Prioridade: ${pr}.`);
    L.push("Agradeço a atenção e coloco-me à disposição para contato.");
    return L.join("\n\n");
  }
  const ac=(D.acomp||"__________________________").trim(), acDoc=D.docAc?`, portador(a) do documento ${D.docAc},`:"";
  const par=D.parent?` (${D.parent})`:"";
  if(D.acModo==="dias"){
    const n=parseInt(D.acDias)||1, ext=NUM_EXT(n);
    let t=`Atesto, para os devidos fins, que o(a) paciente ${pac} foi atendido(a) nesta unidade em ${data} e necessita de acompanhamento contínuo de responsável por ${n} (${ext}) dia${n>1?"s":""}, a partir de ${dataBR(D.inicio||D.data)}. O(A) Sr(a). ${ac}${acDoc}${par} é o(a) acompanhante responsável no período.`;
    if(D.acLei==="xi") t+=`\n\nDocumento emitido para fins do art. 473, inciso XI, da CLT (acompanhamento de filho de até 6 anos em consulta médica).`;
    if(D.acLei==="x") t+=`\n\nDocumento emitido para fins do art. 473, inciso X, da CLT (acompanhamento de esposa ou companheira gestante em consulta ou exame).`;
    if(D.cid && D.cidAut) t += `\n\nCID-10 do(a) paciente: ${D.cid} (informado com autorização do(a) paciente ou responsável legal).`;
    return t;
  }
  let t=`Declaro, para os devidos fins, que o(a) Sr(a). ${ac}${acDoc} esteve nesta unidade de saúde em ${data}, no período das ${h1} às ${h2}, acompanhando o(a) paciente ${pac}${par} durante atendimento médico.`;
  if(D.acLei==="xi") t+=`\n\nDocumento emitido para fins do art. 473, inciso XI, da CLT (acompanhamento de filho de até 6 anos em consulta médica).`;
  if(D.acLei==="x") t+=`\n\nDocumento emitido para fins do art. 473, inciso X, da CLT (acompanhamento de esposa ou companheira gestante em consulta ou exame).`;
  return t;
}
// texto final: o editado à mão, se houver, senão o automático
function docEditado(){ const e=(S.dc.ed||{})[docChave()]; return typeof e==="string" ? e : null; }
function docFinal(){ const e=docEditado(); return e!==null ? e : docTexto(); }
function docDoSOAP(){
  let t=""; try{ t=(SP().txt)||""; }catch(_){}
  const p=spPartes(t); if(!p) return false;
  const limpa=x=>x.replace(/\r/g,"").split("\n").map(l=>l.trim()).filter(Boolean).join(" ").replace(/\s+/g," ").trim();
  const D=S.dc; D.encHist=limpa(p.S); D.encEx=limpa(p.O); D.encCond=limpa(p.P);
  const hd=p.A.split("\n").map(l=>l.trim()).filter(l=>/^HD/i.test(l)).map(l=>l.replace(/^HD\s*\d*\s*[:\-–]\s*/i,""));
  D.encHd = hd.length ? hd.join("; ") : limpa(p.A);
  const m=(D.encHd.match(/\b([A-TV-Z]\d{2}(?:\.\d)?)\b/)||[])[1];
  if(m && !D.cid){ const r=CIDS.find(x=>x[0]===m); D.cid=m; D.cidNome=r?r[1]:""; }
  return true;
}
function vDocs(){
  const D=S.dc; if(!D.data) D.data=hojeISO();
  const f=(k,l,p,type)=>`<div class="field"><label>${l}</label><input data-dc="${k}" ${type?`type="${type}"`:""} value="${esc(D[k]||"")}" placeholder="${p||""}" autocomplete="off"></div>`;
  const ta=(k,l,p,h)=>`<div class="field" style="align-items:flex-start"><label style="padding-top:12px">${l}</label><textarea data-dc="${k}" rows="${h||3}" placeholder="${p||""}">${esc(D[k]||"")}</textarea></div>`;
  const seg=(k,opts,def)=>`<div class="cseg" style="margin:0 0 10px">${opts.map(([v,l])=>`<button data-dcset="${k}" data-dcv="${v}" class="${(D[k]||def)===v?"on":""}">${l}</button>`).join("")}</div>`;
  const q=(D.cq||"").trim().toLowerCase();
  const res = q.length>=2 ? CIDS.filter(([c,n])=>c.toLowerCase().startsWith(q)||n.toLowerCase().includes(q)).slice(0,8) : [];
  const tipo=D.tipo||"atestado", acDias = tipo==="acomp" && D.acModo==="dias";
  const comCid = tipo==="atestado" || tipo==="encam" || acDias;
  const cidBloco = `<div class="hdr">CID-10 ${tipo==="encam"?"(opcional)":"(opcional)"}</div>
  <div class="group">${f("cq","Buscar","código ou nome (ex.: J06, lombalgia)")}${res.map(([c,n])=>`<div class="row" data-cid="${c}" data-cidn="${esc(n)}"><div class="main"><div class="t">${c}</div><div class="s">${esc(n)}</div></div></div>`).join("")}
  ${D.cid?`<div class="row"><div class="main"><div class="t">${esc(D.cid)}</div><div class="s">${esc(D.cidNome||"")}</div></div><button class="navbtn" data-cidx>Remover</button></div>`:""}</div>
  ${D.cid && tipo!=="encam"?`<div class="ck2 ${D.cidAut?"on":""}" data-cidaut style="margin:0 4px 10px">${D.cidAut?"☑":"☐"} Paciente ${acDias?"ou responsável ":""}autorizou constar o CID (CFM 1.658/2002)</div>${D.cidAut?"":`<p class="note" style="margin:-4px 4px 10px">Sem a autorização, o CID não sai no documento.</p>`}`:""}`;
  const ed=docEditado();
  return `<div class="nav"></div><div class="lt">Documentos</div>
  <div class="cseg" style="margin:4px 0 12px">${DOC_TIPOS.map(([v,l])=>`<button data-dtipo="${v}" class="${tipo===v?"on":""}">${l}</button>`).join("")}</div>
  <div class="group"><input class="big" id="pnome" placeholder="Nome do paciente" value="${esc(S.rx.paciente)}" autocomplete="off" autocapitalize="words"></div>
  ${tipo==="acomp"?seg("acModo",[["periodo","Declaração (período)"],["dias","Atestado (dias)"]],"periodo"):""}
  <div class="group">${f("docPac","Documento","RG ou CPF (opcional)")}${f("data","Data","","date")}${tipo==="encam"||acDias?"":f("h1",tipo==="atestado"?"Hora do atendimento":"Entrada","","time")}${tipo==="encam"||acDias||(tipo==="atestado"&&parseInt(D.dias)>0)?"":f("h2","Saída","","time")}</div>
  ${tipo==="atestado"?`<div class="hdr">Afastamento</div><div class="group">${f("dias","Dias","0 = só o período","number")}${parseInt(D.dias)>0?f("inicio","A partir de","","date"):""}</div>`:""}
  ${tipo==="acomp"?`<div class="hdr">Acompanhante</div><div class="group">${f("acomp","Nome","Nome do acompanhante")}${f("docAc","Documento","RG ou CPF (opcional)")}${f("parent","Vínculo","ex.: mãe, pai (opcional)")}${acDias?f("acDias","Dias","ex.: 1","number")+f("inicio","A partir de","","date"):""}</div>
  <div class="hdr">Base legal (opcional)</div>${seg("acLei",[["","Nenhuma"],["xi","Filho ≤ 6 anos (CLT 473, XI)"],["x","Gestante (CLT 473, X)"]],"")}
  <p class="note" style="margin:-4px 4px 10px">A CLT garante 1 dia por ano para acompanhar filho de até 6 anos em consulta (XI) e até 2 dias para acompanhar a gestante (X). Afastamento por mais dias depende de acordo ou convenção coletiva.</p>`:""}
  ${tipo==="encam"?`<div class="hdr">Destino</div><div class="group">${f("encEsp","Para","especialidade ou serviço")}</div>
  <div class="chips" style="display:flex;flex-wrap:wrap;gap:6px;margin:-4px 0 12px">${ENC_ESP.map(e=>`<button class="navbtn" data-dcset="encEsp" data-dcv="${esc(e)}" style="font-size:12px;padding:5px 9px;border:1px solid var(--line);border-radius:999px;${D.encEsp===e?"background:var(--acc2);color:var(--acc)":""}">${esc(e)}</button>`).join("")}</div>
  <div class="hdr">Prioridade</div>${seg("encPrio",ENC_PRIO,"eletivo")}
  <div class="hdr" style="display:flex;justify-content:space-between;align-items:center">Dados clínicos <button class="navbtn" data-encsoap>Puxar do SOAP</button></div>
  <div class="group">${f("encMot","Motivo","ex.: dor lombar refratária")}${ta("encHist","História","história e evolução",4)}${ta("encEx","Exame / exames","achados relevantes",3)}${ta("encHd","Hipótese","diagnóstico provável",2)}${ta("encCond","Conduta","o que já foi feito",3)}</div>`:""}
  ${comCid?cidBloco:""}
  <div class="hdr" style="display:flex;justify-content:space-between;align-items:center">Texto do documento ${ed!==null?`<button class="navbtn" data-docrest>Restaurar automático</button>`:""}</div>
  ${ed!==null?`<p class="note" style="margin:0 4px 8px;color:var(--orange)">Texto editado à mão: mudanças nos campos acima não entram mais. Toque em "Restaurar automático" para voltar.</p>`:`<p class="note" style="margin:0 4px 8px">Pode editar direto aqui. O PDF sai com o que estiver escrito.</p>`}
  <div class="group" style="padding:0"><textarea id="docTx" spellcheck="true" style="width:100%;min-height:${tipo==="encam"?320:170}px;background:none;border:0;color:var(--ink);font:inherit;font-size:14px;line-height:1.5;padding:12px 14px;outline:none;resize:vertical">${esc(docFinal())}</textarea></div>
  <button class="btn" id="docPdf">Gerar PDF</button>
  <p class="foot">Sai no mesmo cabeçalho da receita (aba Conta). A declaração de comparecimento comprova presença; afastamento só por atestado.</p>`;
}
function gerarDocPDF(){
  const {jsPDF}=window.jspdf, a5=S.rx.papel==="a5", PW=(a5?148:210)-12, PH=(a5?210:297)-12, k=a5?1:1.18;
  const doc=new jsPDF({unit:"mm",format:a5?"a5":"a4"}), X=6, Y=6, m=5*k, x0=X+m, w=PW-2*m;
  let y = rxHeader(doc, X, Y, PW, k);
  const tit = docTitulo();
  y = rxTitulo(doc, X, PW, y+1*k, k, tit, 13, 0.6);
  // local e data no canto direito, abaixo do título
  const cidd=(S.doc.cidade||"").split(/\s*[–-]\s*/)[0];
  doc.setFont("helvetica","normal"); doc.setFontSize(9*k); doc.setTextColor(...RX_C.mut);
  doc.text(`${cidd?cidd+", ":""}${dataBR(S.dc.data)}`, x0+w, y+7*k, {align:"right"});
  // texto (diminui a fonte se for longo; quebra página se ainda não couber)
  const SIG=19*k, lim=Y+PH-m-2*k, tw=w-12*k, src=docFinal().replace(/\r/g,"").split(/\n\s*\n/).map(p=>p.trim()).filter(Boolean);
  let fs=12*k, lh, pad, pars, alt;
  const mede=()=>{ doc.setFontSize(fs); lh=fs*0.3528*1.55; pad=4*k; pars=src.map(p=>doc.splitTextToSize(p, tw)); alt=pars.reduce((a,ls)=>a+ls.length*lh+pad,0); };
  mede(); while(y+22*k+alt+SIG+6*k>lim && fs>9.5*k){ fs-=0.5*k; mede(); }
  doc.setFont("helvetica","normal"); doc.setTextColor(...RX_C.ink); doc.setFontSize(fs);
  const borda=()=>{ doc.setDrawColor(...RX_C.line); doc.setLineWidth(0.3); doc.roundedRect(X, Y, PW, PH, 3, 3, "S"); };
  let ty=y+22*k;
  for(const ls of pars){
    for(let li=0; li<ls.length; li++){
      if(ty>lim-4*k){ borda(); doc.addPage(); doc.setFont("helvetica","normal"); doc.setFontSize(fs); doc.setTextColor(...RX_C.ink); ty=Y+m+8*k; }
      const ult = li===ls.length-1;
      doc.text(ls[li], x0+6*k, ty, ult?{}:{maxWidth:tw, align:"justify"}); ty+=lh;
    }
    ty+=pad;
  }
  if(ty+SIG>lim){ borda(); doc.addPage(); ty=Y+m+10*k; }
  const livre=lim-ty-SIG;
  rxAssin(doc, X, PW, Math.min(ty+Math.max(6*k, livre/2), lim-SIG), k);
  borda();
  return doc;
}
