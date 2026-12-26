// ===== BLOCO 21 — MODO FOCO: uma pergunta por vez, só o que importa (dez/2026) =====
(function(){
const LS="rr_foco"; const focoOn=()=>{ try{ return localStorage.getItem(LS)!=="0"; }catch(_){ return true; } };
let drawer=false, histOpen=false, dxQ="";
const nzz=t=>String(t||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
function dxRes(){ const q=nzz(dxQ).trim(); if(q.length<2) return ""; const ped=spPed();
  const cidOf=m=>nzz((String(m.A||"").match(/CID\s*([A-Z]\d{2}(?:\.\d)?)/i)||[])[1]||"");
  const sc=m=>{ const n=nzz(m.n), c=cidOf(m); if(n.startsWith(q)) return 0; if(n.split(/[^a-z0-9]+/).some(w=>w.startsWith(q))) return 1; if(c.startsWith(q.replace(/\s/g,""))) return 1; if(n.includes(q)) return 2; const hd=nzz((String(m.A||"").match(/HD\s*1?:([^,(]*)/i)||[])[1]||""); if(hd.includes(q)) return 3; return 9; };
  const r=SP_MODELOS.filter(m=>!!m.ped===ped).map(m=>[sc(m),m]).filter(x=>x[0]<9).sort((x,y)=>x[0]-y[0]).slice(0,8).map(x=>x[1]);
  return r.length?`<div class="fz-dxl">${r.map(m=>{ const cid=(String(m.A||"").match(/CID\s*([A-Z]\d{2}(?:\.\d)?)/)||[])[1]||""; return `<button data-fdx="${m.id}"><b>${esc(m.n)}</b>${cid?`<span>${cid}</span>`:""}</button>`; }).join("")}</div>`:`<div class="fz-dxl"><small class="fz-mut">Nenhum diagnóstico encontrado.</small></div>`; }
function queixaDoModelo(mid){ const ped=spPed(); return Object.keys(SP_AN_MOD).find(k=>SP_ANAM[k]&&!!SP_ANAM[k].ped===ped&&(SP_AN_MOD[k]||[]).includes(mid))||null; }
function usaDx(mid){ const a=spAn(), keepTx=a.iaTx; const k=queixaDoModelo(mid); dxQ="";
  if(k){ escolhe(k); } const b=spAn(); const keep=JSON.parse(JSON.stringify(b)); spCarrega(mid); Object.assign(spAn(),keep,{iaTx:keepTx,fcur:null}); if(spAn().id) spAnAplica(); spSalva(); spRender(); window.scrollTo(0,0); }
const un=(v,k)=>v[k]==null||(Array.isArray(v[k])&&!v[k].length);
const nomeQ=k=>(SP_ROT[k]&&SP_ROT[k].n)||(SP_ANAM[k]&&SP_ANAM[k].nome)||(SP_ANAM[k]&&SP_ANAM[k].q)||k;
function vis(a){ const Q=SP_ANAM[a.id]; return Q?Q.it.filter(it=>spAnVis(it,a.sx)&&(!it.se||it.se(a.v||{}))):[]; }
function fila(a,RC){ const id=a.id, R=SP_RAC[id]; if(!R) return {fila:[],resto:[],why:{}};
  const skip=new Set(a.fskip||[]), V=vis(a), pend=V.filter(it=>un(a.v,it.k)), why={};
  const al=pend.filter(it=>!it.nt&&spAlarme(id,it)&&!skip.has(it.k)); al.forEach(it=>why[it.k]="⚠ sinal de alarme — afasta causa grave");
  let nb=[]; try{ nb=spRacNBQ(id,RC).filter(o=>!skip.has(o.it.k)&&V.includes(o.it)); }catch(_){}
  nb.forEach(o=>{ if(!why[o.it.k]) why[o.it.k]=o.why[0]; });
  // começo do caso: tempo de início e características vêm antes
  const base=Object.values(a.v||{}).filter(x=>x!=null&&(!Array.isArray(x)||x.length)).length<2 ? pend.filter(it=>it.t!=="y"&&!it.nt&&!skip.has(it.k)).slice(0,2) : [];
  base.forEach(it=>{ if(!why[it.k]) why[it.k]="caracteriza a queixa"; });
  const seen=new Set(), F=[]; [...base,...al,...nb.map(o=>o.it)].forEach(it=>{ if(!seen.has(it.k)){ seen.add(it.k); F.push(it); } });
  const resto=pend.filter(it=>!seen.has(it.k));
  return {fila:F,resto,why};
}
function answerBtns(it,a,big){ const x=a.v[it.k], cls=big?"fz-b big":"fz-b";
  if(it.t==="y") return `<button class="${cls} ${x==="s"?"on s":""}" data-fa="${it.k}|s">Sim${big?"<kbd>S</kbd>":""}</button><button class="${cls} ${x==="n"?"on n":""}" data-fa="${it.k}|n">Não${big?"<kbd>N</kbd>":""}</button>`;
  return it.o.map((o,i)=>{ const on=Array.isArray(x)?x.includes(o[0]):x===o[0]; return `<button class="${cls} ${on?"on":""}" data-fa="${it.k}|${esc(o[0])}">${esc(o[0])}${big&&i<9?`<kbd>${i+1}</kbd>`:""}</button>`; }).join(""); }
function rotulo(it,a){ const x=a.v[it.k]; if(x==null) return ""; if(it.t==="y") return x==="s"?"sim":"não"; return Array.isArray(x)?x.join(", "):x; }
// ---------- campos "___" do diagnóstico viram perguntas ----------
function lacunas(p,a){ const txt=String(p.txt||""); if(!txt) return []; const L=txt.split("\n"); let sec=""; const out=[]; const sk=new Set(a.fbskip||[]);
  L.forEach((ln,i)=>{ const h=ln.match(/^#([SOAP]):/); if(h) sec=h[1]; if(/^\s*SSVV:/i.test(ln)||!sec) return; let n=0; const re=/_{3,}/g; let m;
    while((m=re.exec(ln))){ const id=sec+"|"+ln.trim().slice(0,60)+"|"+n; n++; if(sk.has(id)) continue;
      const after=ln.slice(m.index+m[0].length), op=after.match(/^\s*\(([^()]*\/[^()]*)\)/);
      out.push({id,i,pos:m.index,len:m[0].length,sec,ln,before:ln.slice(0,m.index).replace(/^#[SOAP]:\s*/,""),after,opts:op?op[1].split("/").map(x=>x.trim()).filter(Boolean):null,optLen:op?op[0].length:0}); } });
  const ord={A:0,S:1,P:2,O:3}; return out.sort((x,y)=>ord[x.sec]-ord[y.sec]||x.i-y.i||x.pos-y.pos); }
function preenche(b,val){ const p=SP(); const L=String(p.txt||"").split("\n"); const ln=L[b.i]; if(ln==null) return;
  const v=String(val).trim().toUpperCase(); L[b.i]=ln.slice(0,b.pos)+v+ln.slice(b.pos+b.len+(b.opts?b.optLen:0)); p.txt=L.join("\n"); }
function sugere(b,a){ const s=[]; const bf=b.before.toUpperCase(); const d=a.v&&a.v.dur; if(/HÁ\s*$/.test(bf)&&d){ const n=String(d).match(/\d+/); if(n) s.push(n[0]); }
  const tail=bf.slice(-30); if(/HEMITÓRAX\s*$|LADO\s*$|MEMBRO\s*$/.test(tail)) s.push("DIREITO","ESQUERDO");
  if(/CURB-65\s*$|CRB-65\s*$/.test(bf)){ try{ const RC=a.id&&SP_RAC[a.id]?spRacCalc(a.id,a.v):null; const r=RC&&(RC.rg.CRB65||RC.rg.CURB65); if(r&&r.pts!=null) s.push(String(r.pts)); }catch(_){} }
  return [...new Set(s)]; }
function cartaoLacuna(b,tot,mod){ const ctx=b.before.slice(-90), aft=b.after.slice(b.opts?b.optLen:0,b.opts?b.optLen+70:70);
  const secN={S:"história (#S)",O:"exame (#O)",A:"diagnóstico (#A)",P:"conduta (#P)"}[b.sec];
  const sg=sugere(b,spAn());
  return `<div class="fz-card dx"><div class="fz-eye">Completar ${esc(mod?mod.n.replace(/\s*\(.*\)$/,""):"o diagnóstico")} · ${secN}</div>
    <div class="fz-ctx">${ctx.length<b.before.length?"…":""}${esc(ctx)}<mark>${b.opts?"?":"___"}</mark>${esc(aft)}${b.after.length>70?"…":""}</div>
    <div class="fz-ansr">${b.opts?b.opts.map((o,i)=>`<button class="fz-b lg" data-flac="${esc(b.id)}" data-fval="${esc(o)}">${esc(o)}${i<9?`<kbd>${i+1}</kbd>`:""}</button>`).join("")
      :`<input id="fzLac" class="fz-in fz-lac" data-flid="${esc(b.id)}" placeholder="Digite e aperte Enter" autocomplete="off">${sg.map(x=>`<button class="fz-b" data-flac="${esc(b.id)}" data-fval="${esc(x)}">${esc(x)}</button>`).join("")}<button class="fz-b pri" data-flok="${esc(b.id)}">OK ⏎</button>`}</div>
    <div class="fz-foot"><button class="fz-lnk" data-flskip="${esc(b.id)}">Deixar em branco <kbd>Esc</kbd></button><span class="fz-sp"></span><span class="fz-cnt">${tot} campo(s) do diagnóstico para completar</span></div></div>`; }
function vFoco(){
  const p=SP(), a=spAn(), ped=spPed(); if(a.id&&!!(SP_ANAM[a.id]||{}).ped!==ped) a.id=null;
  const sv=p.sv||{}, svTxt=[sv.pa&&("PA "+sv.pa),sv.fc&&("FC "+sv.fc),sv.fr&&("FR "+sv.fr),sv.sat&&("SpO₂ "+sv.sat+"%"),sv.tax&&("T "+sv.tax+"°"),sv.hgt&&("HGT "+sv.hgt)].filter(Boolean);
  const top=`<div class="fz-top">
    <input id="spPac" class="fz-in fz-name" placeholder="Nome do paciente" value="${esc(S.rx.paciente||"")}" autocomplete="off">
    <div class="fz-seg"><button data-fsx="M" class="${a.sx==="M"?"on":""}">Masc</button><button data-fsx="F" class="${a.sx==="F"?"on":""}">Fem</button></div>
    <input id="fzId" class="fz-in fz-age" placeholder="${ped?"Idade (anos)":"Idade"}" value="${esc(spDec().id||"")}" inputmode="decimal">
    <input id="spsvq" class="fz-in fz-sv" placeholder="${ped?"12kg ":""}PA FC FR SpO₂ T  ⏎" title="Ordem: ${ped?"peso (12kg), ":""}PA, FC, FR, SpO₂, Tax, HGT">
    ${svTxt.length?`<div class="fz-svc">${svTxt.map(t=>`<span>${esc(t)}</span>`).join("")}</div>`:""}
    <span class="fz-sp"></span>
    <button class="fz-lnk" data-fz="novo">Novo paciente</button><button class="fz-lnk" data-fz="classico" title="Voltar à tela antiga">Clássico</button></div>`;
  const hist=`<div class="fz-paste"><textarea id="spiaTx" rows="${a.id?3:4}" placeholder="Cole ou dite a história. Ex.: fem 45a, tosse produtiva há 5 dias, febre 38,5, dor pleurítica à direita">${esc(a.iaTx||"")}</textarea>
    <div class="fz-row"><button class="fz-btn pri" data-spia="montar">⚡ Ler história</button><button class="fz-btn" data-spia="voz">🎤 Ditar</button><span id="spiaSt" class="fz-st">Enter lê a história e marca o que reconhecer (queixa, sintomas, negativas, idade, sexo e sinais vitais)</span></div></div>`;
  let main="", side="";
  if(!a.id&&p.mod){ const BL=lacunas(p,a), m=spModelo(p.mod);
    main=`<div class="fz-head"><div><small>Diagnóstico</small><h1>${esc(m?m.n:p.mod)}</h1></div><button class="fz-lnk" data-fz="trocadx">Trocar</button></div>
      ${BL.length?cartaoLacuna(BL[0],BL.length,m):`<div class="fz-card done"><div class="fz-eye">✓ pronto</div><div class="fz-q">Todos os campos do diagnóstico foram preenchidos.</div><div class="fz-ansr"><button class="fz-b lg pri" data-fz="fechar">✓ Fechar atendimento<kbd>Ctrl ⏎</kbd></button><button class="fz-b lg" data-fz="texto">Ver prontuário</button></div></div>`}
      <details class="fz-hist" ${histOpen?"open":""}><summary>✨ Colar ou ditar a história — o app marca o que reconhecer</summary>${hist}</details>`;
    side=`<div class="fz-side"><div class="fz-act"><button class="fz-btn pri wide" data-fz="fechar">✓ Fechar atendimento</button><div class="fz-row"><button class="fz-btn" data-fz="texto">Prontuário</button><button class="fz-btn" data-fz="copiar">Copiar</button><button class="fz-btn" data-fz="receita">Receita</button><button class="fz-btn" data-fz="atestado">Atestado</button></div></div></div>`;
  } else if(!a.id){
    main=`<div class="fz-hero"><h1>O que trouxe o paciente hoje?</h1><p>Escreva, cole ou dite a história — ou digite o diagnóstico, ou toque na queixa.</p>
      <div class="fz-dx"><input id="fzDx" class="fz-in" placeholder="Já sabe o diagnóstico? Digite: pneumonia, amigdalite, J18…" autocomplete="off" value="${esc(dxQ)}"><div id="fzDxR">${dxRes()}</div></div>${hist}
      <div class="fz-tiles">${spAreas(ped).map(([n,ks])=>`<div class="fz-tile"><b>${esc(n)}</b><div>${ks.filter(k=>SP_ANAM[k]).map(k=>`<button data-fq="${k}">${esc(nomeQ(k))}</button>`).join("")}</div></div>`).join("")}</div></div>`;
    side=`<div class="fz-side fz-empty"><div class="fz-tip"><b>Como funciona</b><ol><li>Cole ou dite a história e aperte <b>Ler história</b> (ou Enter): o app reconhece a queixa, marca sintomas e negativas, idade, sexo e sinais vitais. Ou toque direto na queixa.</li><li>Responda uma pergunta por vez — os sinais de alarme vêm primeiro. Tudo funciona sem internet.</li><li>À direita: gravidade, hipóteses, escores e exames, ao vivo.</li><li>Feche: texto, receita e pedido de exames prontos.</li></ol><small>Teclado: S / N · 1–9 nas opções · Espaço pula · Ctrl+Enter fecha</small></div></div>`;
  } else {
    const RC=SP_RAC[a.id]?spRacCalc(a.id,a.v):null, F=fila(a,RC), V=vis(a);
    const resp=V.filter(it=>!un(a.v,it.k));
    let cur=a.fcur?V.find(it=>it.k===a.fcur):null; if(!cur) cur=F.fila[0]||null;
    const W=(SP_RAC[a.id]||{}).w||{};
    const BL=p.mod?lacunas(p,a):[], modAt=p.mod?spModelo(p.mod):null;
    const alarmePend=cur&&!a.fcur&&String(F.why[cur.k]||"").startsWith("⚠");
    const claudeOk=!!(a.chat&&a.chat.aplicado&&a.chat.concl);
    const usaLac=BL.length&&!a.fcur&&(!alarmePend||claudeOk);
    const cardClaude=()=>{ const k=a.chat.concl; return `<div class="fz-card done"><div class="fz-eye">✓ anamnese feita com o Claude</div>
      <div class="fz-q">${esc(((k.hipoteses||[])[0]||{}).nome||"Conclusão pronta")}</div>
      ${(k.hipoteses||[]).length>1?`<div class="fz-why">Outras: ${esc(k.hipoteses.slice(1).map(h=>h.nome||h).join(", "))}</div>`:""}
      ${(k.nao_perder||[]).length?`<div class="fz-why" style="color:#fca5a5;opacity:1">Não deixar passar: ${esc(k.nao_perder.join(" · "))}</div>`:""}
      <div class="fz-why">${p.mod?"Diagnóstico escolhido. Confira o prontuário e feche.":(a.soapClaude?"O SOAP do Claude já está no prontuário. Se quiser a receita pronta, escolha o diagnóstico no painel à direita.":"Escolha o diagnóstico no painel à direita para montar a HD com CID, o texto e a receita.")}</div>
      <div class="fz-ansr"><button class="fz-b lg pri" data-fz="fechar">✓ Fechar atendimento<kbd>Ctrl ⏎</kbd></button><button class="fz-b lg" data-fz="texto">Ver prontuário</button></div></div>`; };
    const card = usaLac ? cartaoLacuna(BL[0],BL.length,modAt) : (claudeOk&&!a.fcur) ? cardClaude() : cur ? `<div class="fz-card ${spAlarme(a.id,cur)?"al":""}">
        <div class="fz-eye">${cur.nt?'<i class="fz-tag ex">EXAME</i>':""}${esc(F.why[cur.k]||"pergunta complementar")}</div>
        <div class="fz-q">${esc(cur.q)}</div>
        ${W[cur.k]&&W[cur.k].por?`<div class="fz-why">${esc(W[cur.k].por)}</div>`:""}
        <div class="fz-ansr">${answerBtns(cur,a,true)}</div>
        <div class="fz-foot">${cur.t==="m"?`<button class="fz-lnk" data-fnext>Próxima →</button>`:""}${!un(a.v,cur.k)?`<button class="fz-lnk" data-fclr="${cur.k}">Limpar resposta</button>`:""}<button class="fz-lnk" data-fskip="${cur.k}">Pular <kbd>Espaço</kbd></button><span class="fz-sp"></span><span class="fz-cnt">${F.fila.length} essencial(is) restante(s)</span></div></div>`
      : `<div class="fz-card done"><div class="fz-eye">✓ pronto</div><div class="fz-q">O essencial foi perguntado.</div><div class="fz-why">Os sinais de alarme e as perguntas que mais mudavam o raciocínio já têm resposta. Confira o painel e feche o atendimento.</div><div class="fz-ansr"><button class="fz-b lg pri" data-fz="fechar">✓ Fechar atendimento<kbd>Ctrl ⏎</kbd></button><button class="fz-b lg" data-fz="texto">Ver prontuário</button></div></div>`;
    const chips=resp.length?`<div class="fz-ans">${resp.map(it=>`<button data-fedit="${it.k}" class="${a.v[it.k]==="s"?"s":a.v[it.k]==="n"?"n":""}" title="${esc(it.q)}">${esc(it.q.replace(/\?$/,"").slice(0,42))}: <b>${esc(rotulo(it,a))}</b></button>`).join("")}</div>`:"";
    const rest=F.resto.filter(it=>!cur||it.k!==cur.k);
    const more=rest.length?`<details class="fz-more"><summary>Mais perguntas (${rest.length}) <span>opcionais — não mudam muito o raciocínio agora</span></summary>${rest.map(it=>`<div class="fz-mr"><span>${it.nt?'<i class="fz-tag ex">EXAME</i> ':""}${esc(it.q)}</span><div>${answerBtns(it,a,false)}</div></div>`).join("")}</details>`:"";
    main=`<div class="fz-head"><div><small>Queixa</small><h1>${esc(nomeQ(a.id))}</h1></div><button class="fz-lnk" data-fqx>Trocar queixa</button><span class="fz-sp"></span><span class="fz-prog"><b>${resp.length}</b> respondidas</span></div>
      ${card}${chips}${more}
      <details class="fz-hist" ${histOpen?"open":""}><summary>✨ Colar ou ditar a história — o app marca o que reconhecer</summary>${hist}</details>`;
    side=painel(a,RC);
  }
  const dw=drawer?`<div class="fz-dw-bg" data-fz="texto"></div><div class="fz-dw"><div class="fz-dwh"><b>Prontuário</b><span class="fz-sp"></span><button class="fz-btn" data-fz="copiar">Copiar</button><button class="fz-btn pri" data-fz="fechar">✓ Fechar atendimento</button><button class="fz-x" data-fz="texto">✕</button></div><textarea id="sptx" spellcheck="true">${esc(p.txt||"")}</textarea></div>`:"";
  return `<div class="fz-wrap">${top}<div class="fz ${a.id?"":"start"}"><div class="fz-main">${main}</div>${side}</div>${dw}</div>`;
}
function painel(a,RC){ const p=SP(); if(!RC) return `<div class="fz-side"></div>`;
  const rg=Object.values(RC.rg||{}), V=vis(a);
  const red=[]; rg.filter(r=>r.cor==="r").forEach(r=>red.push(`<b>${esc(r.n.split(" (")[0])}</b> ${esc(r.res)}`));
  V.filter(it=>!it.nt&&a.v[it.k]==="s"&&spAlarme(a.id,it)).forEach(it=>red.push(`<b>Alarme:</b> ${esc(it.q.replace(/\?$/,""))}`));
  const hs=RC.hs.filter(h=>!h.ex&&h.s>=1).slice(0,4), mx=Math.max(1,...hs.map(h=>h.s)), exc=RC.hs.filter(h=>h.ex).slice(0,3);
  const hH=hs.length?hs.map((h,i)=>`<div class="fz-h ${i===0?"top":""}"><div class="fz-hn">${esc(h.n)}${h.cm?' <i class="fz-tag gr">grave</i>':""}</div><div class="fz-bar"><i style="width:${Math.round(h.s/mx*100)}%"></i></div>${i===0&&h.mot&&h.mot.length?`<small>${esc(h.mot.slice(0,3).map(m=>m.replace(/^↑ /,"")).join(" · "))}</small>`:""}</div>`).join("")
    :`<p class="fz-mut">Responda as perguntas — as hipóteses aparecem aqui.</p>`;
  const rgH=rg.filter(r=>r.cor!=="r").map(r=>`<div class="fz-sc ${r.cor}"><b>${esc(r.n.split(" (")[0])}</b><span>${esc(r.res)}</span></div>`).join("");
  const inc=p.exInc||{}; const ex=RC.ex||[]; const pe=ex.filter(e=>e.r==="p"), co=ex.filter(e=>e.r==="c");
  const exH=(pe.length||co.length)?`${pe.map(e=>`<div class="fz-ex p"><i>✓</i><div><b>${esc(e.n)}</b><small>${esc(e.p||"")}</small></div></div>`).join("")}${co.map(e=>`<div class="fz-ex c ${inc[e.n]?"on":""}"><button data-spexi="${esc(e.n)}">${inc[e.n]?"✓":"+"}</button><div><b>${esc(e.n)}</b><small>${esc(e.p||"")}</small></div></div>`).join("")}
     <button class="fz-lnk" data-goex>📄 Gerar pedido de exames</button>`:`<p class="fz-mut">Nenhum exame indicado até agora.</p>`;
  const mods=(SP_AN_MOD[a.id]||[]).map(spModelo).filter(m=>m&&!!m.ped===spPed());
  const nz=t=>String(t||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
  const casa=(h,m)=>{ if(!h||!m) return false; if(m.id===h.k) return true; const tk=nz(h.n).split(/[^a-z0-9]+/).filter(w=>w.length>=3); const mn=nz(m.n); return tk.some(w=>mn.includes(w)); };
  const sug=hs[0]?mods.find(m=>casa(hs[0],m)):null;
  const atual=mods.find(m=>m.id===p.mod);
  const conflito=atual&&hs[0]&&!casa(hs[0],atual)&&hs.slice(0,2).every(h=>!casa(h,atual));
  const modH=mods.length?`${sug&&p.mod!==sug.id?`<button class="fz-sug" data-spsugm="${sug.id}">Usar <b>${esc(sug.n.replace(/\s*\(.*\)$/,""))}</b><small>é a hipótese principal da anamnese — monta o texto, a HD com CID e a receita</small></button>`:""}
    ${conflito?`<div class="fz-warn">⚠ O texto está com "${esc(atual.n)}", mas a anamnese aponta ${esc(hs[0].n)}. Confira.</div>`:""}
    <div class="fz-mods">${mods.map(m=>`<button data-spsugm="${m.id}" class="${p.mod===m.id?"on":""}">${esc(m.n.replace(/\s*\(.*\)$/,""))}</button>`).join("")}</div>
    ${!p.mod?`<small class="fz-mut">Sem diagnóstico escolhido, o texto fica com exame normal e sem HD.</small>`:""}`:"";
  return `<div class="fz-side">
    ${red.length?`<div class="fz-red"><div class="fz-st2">Atenção</div>${red.map(t=>`<div>${t}</div>`).join("")}</div>`:""}
    <div class="fz-box"><div class="fz-st2">Hipóteses</div>${hH}${exc.length?`<small class="fz-mut">Afastadas por regra: ${esc(exc.map(h=>h.n).join(", "))}</small>`:""}</div>
    ${modH?`<div class="fz-box"><div class="fz-st2">Diagnóstico do atendimento</div>${modH}</div>`:""}
    ${rgH?`<div class="fz-box"><div class="fz-st2">Escores</div>${rgH}</div>`:""}
    <div class="fz-box"><div class="fz-st2">Exames</div>${exH}</div>
    <div class="fz-act"><button class="fz-btn pri wide" data-fz="fechar">✓ Fechar atendimento</button>
      <div class="fz-row"><button class="fz-btn" data-fz="texto">Prontuário</button><button class="fz-btn" data-fz="copiar">Copiar</button><button class="fz-btn" data-fz="receita">Receita</button><button class="fz-btn" data-fz="atestado">Atestado</button></div></div></div>`; }
// ---------- ações ----------
function aplica(){ const ta=$("#sptx"); if(ta) SP().txt=ta.value; spAnAplica(); spSalva(); const y=window.scrollY; spRender(); window.scrollTo(0,y); }
function escolhe(k){ const p=SP(), a=spAn(); const ta=$("#sptx"); if(ta) p.txt=ta.value;
  a.id=k; a.v={}; a.sGen=null; a.fskip=[]; a.fcur=null; a.area=null; const r=spRot(); if(SP_ROT[k]){ r.id=k; r.A[k]={}; } p.rtab="rot";
  if(!String(p.txt||"").trim()||p.txt===p.gen){ const keep={id:a.id,v:{},sx:a.sx,iaTx:a.iaTx,iaLast:a.iaLast,fskip:[],fcur:null}; spCarrega(null,true); Object.assign(spAn(),keep); }
  spAnAplica(); spSalva(); spRender(); window.scrollTo(0,0); }
function responde(k,val){ const a=spAn(), Q=SP_ANAM[a.id]; if(!Q) return; const it=Q.it.find(i=>i.k===k); if(!it) return;
  if(it.t==="m"){ const arr=Array.isArray(a.v[k])?a.v[k].slice():[]; const i=arr.indexOf(val); if(i>=0) arr.splice(i,1); else arr.push(val); a.v[k]=arr; a.fcur=k; }
  else { a.v[k]=a.v[k]===val&&a.fcur===k?null:val; if(a.fcur===k) a.fcur=null; }
  a.fskip=(a.fskip||[]).filter(x=>x!==k); aplica(); }
const _vs=vSoap;
function garanteModelo(){ const p=SP(), a=spAn(); if(!a.id||String(p.txt||"").includes("#O:")) return;
  const keep=JSON.parse(JSON.stringify(a)); const sGen=a.sGen; spCarrega(null,true); const b=spAn(); Object.assign(b,keep); b.sGen=null; spAnAplica(); spSalva(); }
vSoap=function(){ if(!focoOn()) return _vs.apply(this,arguments).replace(/(<button id="spModo")/,`<button class="spmodo" data-fz="foco" style="border-color:#22c55e;color:#86efac">✨ Modo Foco</button>$1`); try{ garanteModelo(); }catch(e){ console.error(e); } return vFoco(); };
document.addEventListener("click",e=>{ if(S.view!=="soap") return; const t=e.target.closest&&e.target.closest("[data-fa],[data-fq],[data-fqx],[data-fskip],[data-fedit],[data-fclr],[data-fnext],[data-fsx],[data-fz],[data-flac],[data-flok],[data-flskip],[data-fdx]"); if(!t) return;
  const a=spAn(), d=t.dataset;
  if(d.fz==="foco"){ try{ localStorage.setItem(LS,"1"); }catch(_){} spRender(); return; }
  if(!focoOn()) return; e.preventDefault();
  if(d.fa){ const i=d.fa.indexOf("|"); return responde(d.fa.slice(0,i),d.fa.slice(i+1)); }
  if(d.fdx) return usaDx(d.fdx);
  if(d.flac||d.flok||d.flskip){ const id=d.flac||d.flok||d.flskip, b=lacunas(SP(),a).find(x=>x.id===id); const ta=$("#sptx"); if(ta) SP().txt=ta.value;
    if(d.flskip){ a.fbskip=[...(a.fbskip||[]),id]; spSalva(); spRender(); return; }
    const val=d.flac?d.fval:(($("#fzLac")||{}).value||""); if(!b) return; if(!val.trim()){ toast("Digite o valor ou deixe em branco"); return; }
    preenche(b,val); spSalva(); spRender(); setTimeout(()=>{ const x=$("#fzLac"); if(x) x.focus(); },30); return; }
  if(d.fq) return escolhe(d.fq);
  if(d.fqx!==undefined){ a.id=null; a.fcur=null; spSalva(); spRender(); return; }
  if(d.fskip){ a.fskip=[...(a.fskip||[]),d.fskip]; a.fcur=null; spSalva(); spRender(); return; }
  if(d.fedit){ a.fcur=d.fedit; spSalva(); spRender(); window.scrollTo({top:0,behavior:"smooth"}); return; }
  if(d.fclr){ a.v[d.fclr]=null; delete a.v[d.fclr]; a.fcur=d.fclr; return aplica(); }
  if(d.fnext!==undefined){ a.fcur=null; return aplica(); }
  if(d.fsx){ a.sx=a.sx===d.fsx?null:d.fsx; if(window.spAplicaSexo) spAplicaSexo(); return aplica(); }
  const ta=$("#sptx"); if(ta) SP().txt=ta.value;
  switch(d.fz){
    case "trocadx": spCarrega(null,true); spSalva(); spRender(); return;
    case "classico": try{ localStorage.setItem(LS,"0"); }catch(_){} drawer=false; spRender(); return;
    case "novo": if(!confirmar("Começar um novo paciente? A evolução atual será apagada.")) return; S.sp=spNovo(); spCarrega(null,true); spSalva(); drawer=false; render(); window.scrollTo(0,0); return;
    case "texto": drawer=!drawer; spSalva(); spRender(); return;
    case "copiar": spCopiar(); return;
    case "fechar": drawer=false; spFechar(); return;
    case "receita": spSalva(); go("receita"); return;
    case "atestado": spSalva(); S.dc.tipo="atestado"; try{ dcStore.set("rr2_dc",S.dc); }catch(_){} go("docs"); return;
  } });
document.addEventListener("toggle",e=>{ if(e.target&&e.target.classList&&e.target.classList.contains("fz-hist")) histOpen=e.target.open; },true);
document.addEventListener("input",e=>{ if(e.target&&e.target.id==="fzDx"){ dxQ=e.target.value; const r=document.getElementById("fzDxR"); if(r) r.innerHTML=dxRes(); } });
document.addEventListener("change",e=>{ if(e.target&&e.target.id==="fzId"&&focoOn()&&S.view==="soap"){ spDec().id=e.target.value.trim(); if(spAn().id) aplica(); else spSalva(); } });
document.addEventListener("keydown",e=>{ if(S.view!=="soap"||!focoOn()) return;
  if(e.key==="Escape"&&drawer){ drawer=false; spRender(); return; }
  if(e.target&&e.target.id==="fzId"&&e.key==="Enter"){ e.target.blur(); return; }
  if(e.target&&e.target.id==="fzLac"){ if(e.key==="Enter"){ e.preventDefault(); const b=document.querySelector("[data-flok]"); if(b) b.click(); } else if(e.key==="Escape"){ e.preventDefault(); const b=document.querySelector("[data-flskip]"); if(b) b.click(); } return; }
  if(e.target&&e.target.id==="fzDx"){ if(e.key==="Enter"){ e.preventDefault(); const b=document.querySelector("[data-fdx]"); if(b) b.click(); } return; }
  { const lb=document.querySelectorAll(".fz-card.dx [data-flac]"); if(lb.length&&!document.getElementById("fzLac")){ const tg2=(e.target.tagName||"").toLowerCase(); if(tg2!=="input"&&tg2!=="textarea"){
      if(/^[1-9]$/.test(e.key)&&lb[+e.key-1]){ e.preventDefault(); e.stopImmediatePropagation(); lb[+e.key-1].click(); return; }
      if(e.key==="Escape"){ e.preventDefault(); e.stopImmediatePropagation(); const b=document.querySelector("[data-flskip]"); if(b) b.click(); return; } } } }
  const tg=(e.target.tagName||"").toLowerCase(); if(tg==="input"||tg==="textarea"||tg==="select"||e.altKey) return;
  if((e.ctrlKey||e.metaKey)&&e.key==="Enter"){ e.preventDefault(); e.stopImmediatePropagation(); drawer=false; spFechar(); return; }
  if(e.ctrlKey||e.metaKey) return;
  const a=spAn(); if(!a.id) return; const RC=SP_RAC[a.id]?spRacCalc(a.id,a.v):null; const V=vis(a), F=fila(a,RC);
  let cur=a.fcur?V.find(it=>it.k===a.fcur):null; if(!cur) cur=F.fila[0]; if(!cur) return;
  const k=(e.key||"").toLowerCase();
  if(cur.t==="y"&&(k==="s"||k==="n")){ e.preventDefault(); e.stopImmediatePropagation(); return responde(cur.k,k); }
  if(cur.t!=="y"&&/^[1-9]$/.test(k)){ const o=cur.o[+k-1]; if(o){ e.preventDefault(); e.stopImmediatePropagation(); return responde(cur.k,o[0]); } }
  if(k===" "||k==="arrowright"){ e.preventDefault(); e.stopImmediatePropagation(); if(cur.t==="m"&&!un(a.v,cur.k)){ a.fcur=null; return aplica(); } a.fskip=[...(a.fskip||[]),cur.k]; a.fcur=null; spSalva(); spRender(); return; }
},true);
const css=document.createElement("style"); css.textContent=`
.fz-wrap{--fz-line:rgba(255,255,255,.08);--fz-card:rgba(255,255,255,.035);--fz-acc:#8b5cf6;--fz-green:#22c55e;max-width:1320px;margin:0 auto;padding:4px 4px 40px}
.fz-top{position:sticky;top:0;z-index:20;display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:10px 0 12px;margin-bottom:14px;background:var(--bg,#0b1220);border-bottom:1px solid var(--fz-line)}
.fz-in{background:rgba(255,255,255,.05);border:1px solid var(--fz-line);color:inherit;border-radius:10px;padding:8px 11px;font:inherit;font-size:14px;outline:none}
.fz-in:focus{border-color:var(--fz-acc)}.fz-name{width:230px;font-weight:600}.fz-age{width:92px}.fz-sv{width:230px}
.fz-seg{display:flex;background:rgba(255,255,255,.05);border:1px solid var(--fz-line);border-radius:10px;padding:2px}
.fz-seg button{background:none;border:0;color:inherit;opacity:.65;padding:6px 11px;border-radius:8px;font:inherit;font-size:13px;font-weight:600;cursor:pointer}.fz-seg button.on{background:var(--fz-acc);color:#fff;opacity:1}
.fz-svc{display:flex;gap:4px;flex-wrap:wrap}.fz-svc span{font-size:12px;padding:3px 8px;border-radius:999px;background:rgba(34,197,94,.12);color:#86efac}
.fz-sp{flex:1}.fz-lnk{background:none;border:0;color:inherit;opacity:.7;font:inherit;font-size:13px;cursor:pointer;padding:6px 8px;border-radius:8px}.fz-lnk:hover{opacity:1;background:rgba(255,255,255,.06)}
.fz{display:grid;grid-template-columns:minmax(0,1.4fr) minmax(320px,1fr);gap:22px;align-items:start}
@media (max-width:1000px){.fz{grid-template-columns:1fr}.fz-side{position:static!important;max-height:none!important}}
.fz-hero h1{font-size:30px;letter-spacing:-.02em;margin:18px 0 4px}.fz-hero>p{opacity:.6;margin:0 0 16px;font-size:15px}
.fz-paste textarea{width:100%;box-sizing:border-box;background:rgba(255,255,255,.04);border:1px solid var(--fz-line);border-radius:14px;color:inherit;font:inherit;font-size:15px;line-height:1.5;padding:14px 16px;resize:vertical;outline:none}
.fz-paste textarea:focus{border-color:var(--fz-acc)}
.fz-row{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:10px}.fz-st{font-size:12px;opacity:.55}
.fz-btn{background:rgba(255,255,255,.06);border:1px solid var(--fz-line);color:inherit;border-radius:10px;padding:8px 14px;font:inherit;font-size:13.5px;font-weight:600;cursor:pointer}
.fz-btn:hover{background:rgba(255,255,255,.1)}.fz-btn.pri{background:var(--fz-green);border-color:var(--fz-green);color:#05220f}.fz-btn.ghost{background:none}.fz-btn.wide{width:100%;padding:12px;font-size:15px}
.fz-btn.rec{background:#dc2626!important;color:#fff!important}
.fz-tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:10px;margin-top:22px}
.fz-tile{background:var(--fz-card);border:1px solid var(--fz-line);border-radius:14px;padding:12px}.fz-tile>b{display:block;font-size:13px;opacity:.6;text-transform:uppercase;letter-spacing:.04em;margin-bottom:8px}
.fz-tile div{display:flex;flex-wrap:wrap;gap:6px}.fz-tile button{background:rgba(139,92,246,.14);border:0;color:inherit;border-radius:9px;padding:7px 11px;font:inherit;font-size:14px;font-weight:600;cursor:pointer}.fz-tile button:hover{background:var(--fz-acc);color:#fff}
.fz-head{display:flex;align-items:flex-end;gap:10px;margin:4px 0 12px}.fz-head small{opacity:.5;font-size:12px;text-transform:uppercase;letter-spacing:.05em}.fz-head h1{font-size:26px;letter-spacing:-.02em;margin:0}
.fz-prog{font-size:13px;opacity:.65}
.fz-card{background:linear-gradient(180deg,rgba(139,92,246,.10),rgba(139,92,246,.03));border:1px solid rgba(139,92,246,.35);border-radius:20px;padding:26px 28px;margin-bottom:14px;box-shadow:0 10px 30px rgba(0,0,0,.25)}
.fz-card.al{background:linear-gradient(180deg,rgba(239,68,68,.12),rgba(239,68,68,.03));border-color:rgba(239,68,68,.45)}
.fz-card.done{background:linear-gradient(180deg,rgba(34,197,94,.12),rgba(34,197,94,.03));border-color:rgba(34,197,94,.45)}
.fz-eye{font-size:12.5px;font-weight:700;opacity:.75;margin-bottom:10px;text-transform:uppercase;letter-spacing:.04em}
.fz-q{font-size:24px;font-weight:700;letter-spacing:-.01em;line-height:1.25}
.fz-why{margin-top:8px;font-size:14px;opacity:.65;line-height:1.45}
.fz-ansr{display:flex;flex-wrap:wrap;gap:10px;margin-top:20px}
.fz-ansr .fz-b,.fz-mr .fz-b,.fz-act .fz-btn,.fz-row .fz-btn{width:auto!important;flex:0 0 auto;display:inline-flex;align-items:center;justify-content:center}.fz-act .fz-btn.wide{width:100%!important}.fz-act .fz-row .fz-btn{flex:1 1 0!important}
.fz-b{position:relative;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.14);color:inherit;border-radius:12px;padding:7px 13px;font:inherit;font-size:13.5px;font-weight:600;cursor:pointer}
.fz-b.lg{padding:14px 26px;font-size:17px;min-width:110px;border-radius:14px;width:auto}.fz-b:hover{background:rgba(255,255,255,.12)}
.fz-b.on{background:var(--fz-acc);border-color:var(--fz-acc);color:#fff}.fz-b.on.s{background:#0e7490;border-color:#0e7490}.fz-b.on.n{background:#475569;border-color:#475569}
.fz-b.pri{background:var(--fz-green);border-color:var(--fz-green);color:#05220f}
.fz-b kbd,.fz-lnk kbd{margin-left:8px;font:inherit;font-size:11px;opacity:.55;border:1px solid currentColor;border-radius:5px;padding:0 5px}
.fz-foot{display:flex;align-items:center;gap:4px;margin-top:16px}.fz-cnt{font-size:12px;opacity:.55}
.fz-tag{font-style:normal;font-size:10.5px;font-weight:800;padding:1px 6px;border-radius:5px;margin-right:6px;letter-spacing:.03em}.fz-tag.ex{background:rgba(56,189,248,.18);color:#7dd3fc}.fz-tag.gr{background:rgba(239,68,68,.18);color:#fca5a5}
.fz-ans{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 14px}
.fz-ans button{background:rgba(255,255,255,.04);border:1px solid var(--fz-line);color:inherit;border-radius:999px;padding:5px 11px;font:inherit;font-size:12.5px;cursor:pointer;opacity:.85}
.fz-ans button.s{border-color:rgba(14,116,144,.7)}.fz-ans button.n{opacity:.6}.fz-ans button:hover{opacity:1}
.fz-more,.fz-hist{background:var(--fz-card);border:1px solid var(--fz-line);border-radius:14px;padding:10px 14px;margin-bottom:12px}
.fz-more summary,.fz-hist summary{cursor:pointer;font-weight:600;font-size:14px}.fz-more summary span{font-weight:400;font-size:12px;opacity:.55;margin-left:6px}
.fz-hist .fz-paste{margin-top:10px}
.fz-mr{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px;align-items:center;padding:7px 0;border-top:1px solid var(--fz-line);font-size:13.5px}.fz-mr>div{display:flex;flex-wrap:wrap;gap:5px;justify-content:flex-end}
.fz-side{position:sticky;top:76px;max-height:calc(100vh - 90px);overflow:auto;display:grid;gap:12px;padding-bottom:10px}
.fz-box,.fz-red,.fz-tip{background:var(--fz-card);border:1px solid var(--fz-line);border-radius:16px;padding:14px 16px}
.fz-red{background:rgba(239,68,68,.10);border-color:rgba(239,68,68,.45)}.fz-red div{font-size:13px;line-height:1.4;margin-top:6px}
.fz-st2{font-size:11.5px;font-weight:800;text-transform:uppercase;letter-spacing:.06em;opacity:.55;margin-bottom:8px}
.fz-h{margin:8px 0}.fz-hn{font-size:14px;font-weight:600}.fz-h.top .fz-hn{font-size:16px}.fz-h small{display:block;font-size:11.5px;opacity:.55;margin-top:3px}
.fz-bar{height:6px;border-radius:99px;background:rgba(255,255,255,.07);margin-top:5px;overflow:hidden}.fz-bar i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#8b5cf6,#22d3ee)}
.fz-mut{font-size:12.5px;opacity:.55;margin:4px 0 0;display:block}
.fz-sc{display:grid;gap:1px;padding:6px 0 6px 10px;border-left:3px solid #64748b;margin:6px 0;font-size:12.5px}.fz-sc span{opacity:.8}
.fz-sc.g{border-color:#22c55e}.fz-sc.y{border-color:#f59e0b}.fz-sc.n{opacity:.7}
.fz-ex{display:flex;gap:9px;align-items:flex-start;padding:6px 0;font-size:13px}.fz-ex>div{display:grid}.fz-ex small{opacity:.6;font-size:11.5px;line-height:1.35}
.fz-ex>i{font-style:normal;color:#22c55e;font-weight:800;width:20px;text-align:center}
.fz-ex button{flex:none;width:22px;height:22px;border-radius:7px;border:1px solid #f59e0b;background:rgba(245,158,11,.12);color:inherit;cursor:pointer;font-weight:800;padding:0}.fz-ex.on button{background:#22c55e;border-color:#22c55e;color:#05220f}
.fz-sug{display:grid;gap:2px;text-align:left;width:100%;background:rgba(34,197,94,.12);border:1px solid rgba(34,197,94,.5);color:inherit;border-radius:12px;padding:10px 12px;font:inherit;font-size:14px;cursor:pointer;margin-bottom:8px}.fz-sug small{opacity:.65;font-size:11.5px}.fz-sug:hover{background:rgba(34,197,94,.2)}
.fz-warn{font-size:12.5px;color:#fcd34d;margin:0 0 8px}
.fz-card.dx{background:linear-gradient(180deg,rgba(34,211,238,.10),rgba(34,211,238,.03));border-color:rgba(34,211,238,.45)}
.fz-ctx{font-size:18px;line-height:1.5;font-family:ui-monospace,Menlo,Consolas,monospace;opacity:.92}.fz-ctx mark{background:rgba(34,211,238,.25);color:#a5f3fc;border-radius:6px;padding:0 6px}
.fz-lac{min-width:240px;font-size:16px;padding:12px 14px}
.fz-dx{position:relative;margin-bottom:12px}.fz-dx .fz-in{width:100%;box-sizing:border-box;font-size:15px;padding:12px 14px}
.fz-dxl{display:grid;gap:4px;margin-top:6px}.fz-dxl button{display:flex;justify-content:space-between;gap:10px;text-align:left;background:rgba(255,255,255,.04);border:1px solid var(--fz-line);color:inherit;border-radius:10px;padding:9px 12px;font:inherit;font-size:14px;cursor:pointer}.fz-dxl button:hover,.fz-dxl button:first-child{border-color:var(--fz-acc)}.fz-dxl span{opacity:.6;font-size:12.5px}
.fz-mods{display:flex;flex-wrap:wrap;gap:6px}.fz-mods button{background:rgba(255,255,255,.05);border:1px solid var(--fz-line);color:inherit;border-radius:9px;padding:5px 10px;font:inherit;font-size:12.5px;cursor:pointer}.fz-mods button.on{background:var(--fz-acc);border-color:var(--fz-acc);color:#fff}
.fz-act{display:grid;gap:8px}.fz-act .fz-row{margin:0}.fz-act .fz-row .fz-btn{flex:1}
.fz-tip ol{margin:8px 0 10px 18px;padding:0;font-size:14px;line-height:1.55;opacity:.85}.fz-tip small{opacity:.55}
.fz-dw-bg{position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:60}
.fz-dw{position:fixed;top:0;right:0;bottom:0;width:min(640px,96vw);z-index:61;background:var(--bg,#0b1220);border-left:1px solid var(--fz-line);display:flex;flex-direction:column;padding:14px;box-shadow:-20px 0 40px rgba(0,0,0,.4)}
.fz-dwh{display:flex;gap:8px;align-items:center;margin-bottom:10px}.fz-x{background:none;border:0;color:inherit;font-size:18px;cursor:pointer;opacity:.7}
.fz-dw textarea{flex:1;width:100%;box-sizing:border-box;background:rgba(255,255,255,.03);border:1px solid var(--fz-line);border-radius:12px;color:inherit;font-family:ui-monospace,Menlo,Consolas,monospace;font-size:12.5px;line-height:1.5;padding:12px;resize:none;outline:none;height:auto!important}`;
document.head.appendChild(css);
new MutationObserver(()=>{ if(S.view==="soap"&&focoOn()){ const x=document.getElementById("fzLac"); if(x&&document.activeElement!==x&&!drawer&&!(document.activeElement&&/INPUT|TEXTAREA/.test(document.activeElement.tagName)&&document.activeElement.id!=="fzLac")) x.focus({preventScroll:true}); } }).observe(document.getElementById("app")||document.body,{childList:true});
window.rrFoco={vFoco,fila,focoOn,lacunas};
})();
