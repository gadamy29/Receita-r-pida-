// ===== BLOCO 37 — PACIENTE GRAVE E CHOQUE (21/12/2026) =====
// Fontes: Tratado de Medicina de Emergência ABRAMEDE 2025, cap. 1 e 2; NEWS2 (RCP 2017); Resolução CFM 2.156/2016; livedo: Ait-Oufella 2011; WAO 2020.
(function(){
  const E=t=>esc(String(t==null?"":t)), gv=()=>{ const p=SP(); return p.gv||(p.gv={ab:null,m:{},f:{},liv:null,uti:null,tipo:null}); };
  // chave: [rótulo, texto do prontuário]
  const F={estr:["Estridor","ESTRIDOR"],voz:["Voz abafada","VOZ ABAFADA"],edor:["Edema de orofaringe","EDEMA DE OROFARINGE"],secr:["Secreção, sangue ou vômito","SECREÇÃO EM VIA AÉREA"],
    musc:["Usa musculatura acessória","USO DE MUSCULATURA ACESSÓRIA"],mvu:["MV abolido de um lado","MV ABOLIDO DE UM LADO"],assi:["Tórax expande desigual","EXPANSÃO TORÁCICA ASSIMÉTRICA"],crep:["Crepitações bilaterais","CREPITAÇÕES BILATERAIS"],sib:["Sibilos","SIBILOS DIFUSOS"],
    tec:["TEC > 3 s","TEC > 3 S"],fria:["Pele fria","EXTREMIDADES FRIAS"],puls:["Pulsos finos","PULSOS FINOS"],tj:["Turgência jugular","TURGÊNCIA JUGULAR"],quen:["Pele quente, TEC < 2 s","PELE QUENTE, TEC < 2 S"],sang:["Sangramento ativo","SANGRAMENTO ATIVO EM ___"],diu:["Diurese < 0,5 mL/kg/h","DIURESE < 0,5 ML/KG/H"],
    reb:["Confuso ou rebaixado","REBAIXAMENTO DO NÍVEL DE CONSCIÊNCIA (GLASGOW ___)"],pup:["Pupilas diferentes","PUPILAS ASSIMÉTRICAS"],def:["Déficit focal","DÉFICIT NEUROLÓGICO FOCAL (___)"],
    urt:["Urticária ou angioedema","URTICÁRIA/ANGIOEDEMA"],pet:["Petéquias","PETÉQUIAS"],les:["Sinais de trauma","LESÃO TRAUMÁTICA EM ___"]};
  const LET=[["A","Via aérea",["estr","voz","edor","secr"],"Aspire, tire o corpo estranho e abra a via aérea (no trauma, só tração da mandíbula). Não protege: intubar. Não intuba nem ventila: cricotireoidostomia."],
    ["B","Respiração",["musc","mvu","assi","crep","sib"],"O₂ se SpO₂ < 90%. No grave, comece com máscara não reinalante a 15 L/min e reduza até 94–98% (DPOC: 88–92%). Procure o que reverte já: pneumotórax, edema agudo, broncoespasmo."],
    ["C","Circulação",["tec","fria","puls","tj","quen","sang","diu"],"Dois acessos calibrosos (18G ou maior), sem extensor. Sem veia: intraósseo. A PA cai tarde: pele, consciência e diurese avisam antes."],
    ["D","Neurológico",["reb","pup","def"],"Glicemia capilar já. Glasgow e pupilas. Déficit focal: hora de início e protocolo de AVC."],
    ["E","Exposição",["urt","pet","les"],"Tire a roupa, olhe dorso e pele, e aqueça o paciente."]];
  const H={h_sang:"Perda de sangue",h_perd:"Vômitos ou diarreia",h_feb:"Febre ou foco de infecção",h_ale:"Contato com alérgeno",h_med:"Trauma de coluna",h_cor:"Dor torácica ou cardiopatia",h_cort:"Uso crônico de corticoide"};
  const US={u_der:["Convexo, subxifoide: derrame pericárdico","DERRAME PERICÁRDICO"],u_ve:["Convexo, subxifoide: VE contrai pouco","VE HIPOCONTRÁTIL"],u_vd:["Convexo, subxifoide: VD dilatado","VD DILATADO"],u_vci:["Convexo: veia cava colabada","VCI COLABADA"],u_liv:["Convexo: líquido livre no abdome","LÍQUIDO LIVRE ABDOMINAL"],u_aor:["Convexo: aorta ≥ 3 cm","AORTA ABDOMINAL ≥ 3 CM"],u_lb:["Convexo ou linear: linhas B dos dois lados","LINHAS B BILATERAIS"],u_ptx:["Linear: sem deslizamento pleural","AUSÊNCIA DE DESLIZAMENTO PLEURAL"],u_tvp:["Linear: veia da perna não colaba","VEIA FEMORAL/POPLÍTEA NÃO COMPRESSÍVEL"]};
  const TIPOS=[["hip","Hipovolêmico",["h_sang","sang","h_perd","u_vci","u_liv","u_aor"]],["car","Cardiogênico",["h_cor","crep","tj","u_ve","u_lb"]],["obs","Obstrutivo",["tj","mvu","assi","u_der","u_vd","u_ptx","u_tvp"]],["vas","Vasoplégico",["h_feb","quen","h_ale","urt","h_med","h_cort"]]];
  const ME={mon:["Monitor","MONITORIZAÇÃO MULTIPARAMÉTRICA"],o2:["Oxigênio","OXIGENOTERAPIA SUPLEMENTAR"],ace:["Veia (2 acessos)","ACESSO VENOSO PERIFÉRICO CALIBROSO"],exa:["Exame ABCDE","AVALIAÇÃO PRIMÁRIA (ABCDE)"],hgt:["Glicemia capilar","GLICEMIA CAPILAR"]};
  const LV=["sem livedo","mancha do tamanho de uma moeda no centro do joelho","até a borda superior da patela","até o meio da coxa","até a prega da virilha","passa da virilha"];
  const UT=[["1","Precisa de suporte avançado (IOT, droga vasoativa), sem limite de tratamento e com boa chance de recuperar."],["2","Precisa de monitorização intensiva e pode piorar, sem limite de tratamento. Semi-intensiva é opção."],["3","Precisa de suporte avançado, mas com baixa chance de recuperar ou com limite de tratamento."],["4","Precisa de monitorização intensiva, com limite de tratamento. Semi-intensiva é opção."],["5","Fase final de vida, sem chance de recuperar. Em geral sem indicação de UTI, salvo possível doador."]];
  const nome=k=>(F[k]||[])[0]||H[k]||((US[k]||[])[0]||"").replace(/^[^:]*: /,"");
  const n1=(x,d)=>String(Math.round(x*Math.pow(10,d))/Math.pow(10,d)).replace(".",",");

  const pam=V=>V.pas!=null&&V.pad!=null?Math.round((V.pas+2*V.pad)/3):null;
  // cortes de 3 pontos do NEWS2 (sem PAS ≥ 220) + SpO₂ < 90, índice de choque ≥ 1 e HGT < 70. Só adulto.
  function motivos(){ if(spPed()) return []; const V=spVit(), L=[], id=parseFloat(spDec().id); if(id<16) return L; if(V.pas!=null&&V.pas>=30&&V.pas<=90) L.push("PAS "+V.pas); if(V.fc!=null&&V.fc>=20&&(V.fc<=40||V.fc>=131)) L.push("FC "+V.fc); if(V.fr!=null&&V.fr>=4&&(V.fr<=8||V.fr>=25)) L.push("FR "+V.fr);
    if(V.sat!=null&&V.sat>=40&&V.sat<=91) L.push("SpO₂ "+V.sat+"%"); if(V.tax!=null&&V.tax>=25&&V.tax<=35) L.push("Tax "+n1(V.tax,1)); if(V.hgt!=null&&V.hgt>=10&&V.hgt<70) L.push("HGT "+V.hgt); if(V.pas>=30&&V.fc>=20&&V.fc/V.pas>=1) L.push("índice de choque "+n1(V.fc/V.pas,2)); const a=spAn(), q=a.v||{}; if(a.id==="disp"){ if(q.esfx_1==="s") L.push("fala entrecortada"); if(q.esfx_3==="s") L.push("musculatura acessória"); if(q.estr==="s") L.push("obstrução alta"); if(q.conf==="s") L.push("confusão"); } if(a.id==="confu"){ const g=[q.ao,q.rv,q.rm].map(z=>parseInt(z,10)); if(g.every(z=>z>0)&&g[0]+g[1]+g[2]<=8) L.push("Glasgow "+(g[0]+g[1]+g[2])); } return L; }
  const aberto=()=>{ const g=gv(); return !!g.ab; };
  const perf=()=>{ const f=gv().f; return ["tec","fria","puls","reb","diu"].filter(k=>f[k]).concat(gv().liv>0?["liv"]:[]); };

  function alerta(){ const g=gv(), V=spVit(), ped=spPed(), P=perf(), pm=pam(V), baixa=!ped&&((V.pas!=null&&V.pas<90)||(pm!=null&&pm<65)), hd=!ped?[V.fc>100?"FC "+V.fc:"",V.fr>20?"FR "+V.fr:""].filter(Boolean):[];
    const pn=P.map(k=>k==="liv"?"livedo":nome(k).replace(/^[A-Z](?=[a-zç])/,c=>c.toLowerCase())).concat(hd); let av="";
    if(baixa&&P.length) av=`<div class="gv-a r"><b>Choque provável.</b> ${V.pas!=null?"PAS "+V.pas:""}${pm!=null?", PAM "+pm:""} com ${E(pn.join(", "))}. Trate enquanto procura a causa.</div>`;
    else if(P.length&&(hd.length||P.length>1||ped)) av=`<div class="gv-a r"><b>Pode ser choque${V.pas!=null?" mesmo com PA normal":""}.</b> Sinais de má perfusão: ${E(pn.join(", "))}.${V.pas==null?" Meça a PA.":""}</div>`;
    else if(baixa) av=`<div class="gv-a y"><b>Hipotensão${pm!=null?` (PAM ${pm})`:""} sem sinal de má perfusão marcado.</b> Olhe pele, consciência e diurese antes de afastar choque.</div>`;
    return av; }
  function choque(){ const g=gv();
    const T=TIPOS.map(([k,n,L])=>[k,n,L.filter(x=>g.f[x])]).filter(x=>x[2].length).sort((a,b)=>b[2].length-a[2].length);
    return (T.length?`<h3>O que favorece cada tipo de choque</h3>${T.map(([k,n,L])=>`<div class="gv-t ${g.tipo===k?"on":""}"><div><b>${n}</b><button data-gvt="${k}" class="${g.tipo===k?"on":""}">${g.tipo===k?"✓ No SOAP":"Registrar no SOAP"}</button></div><p>${E(L.map(nome).join(" · "))}</p></div>`).join("")}<p class="gv-n">Choque misto é comum: na sepse somam-se hipovolemia, vasoplegia e depressão do coração.</p>`:"")+causa(); }
  function causa(){ const f=gv().f, V=spVit(), ped=spPed(), a=spAn(), L=[], id=parseFloat(spDec().id); const hipo=V.pas!=null&&V.pas<90, ruim=perf().length||hipo;
    if(f.urt&&(ruim||f.estr||f.sib||f.voz)||f.h_ale&&(ruim||f.estr||f.sib||f.voz)) L.push(["Anafilaxia","Adrenalina IM na face lateral da coxa agora: "+(ped?"0,01 mg/kg da solução 1 mg/mL (máx. 0,3 mg)":"0,5 mg (0,5 mL da solução 1 mg/mL)")+". Repetir em 5–15 min se não melhorar. (WAO 2020)"]);
    if((f.mvu||f.u_ptx)&&(ruim||f.tj)) L.push(["Pneumotórax hipertensivo","Descomprimir já e depois drenar. Não espere o RX."]);
    if(f.u_der&&(ruim||f.tj)) L.push(["Tamponamento cardíaco","Pericardiocentese. Volume só como ponte. Evite intubar antes de drenar, se der."]);
    if(f.u_vd||f.u_tvp) L.push(["TEP","VD dilatado ou TVP com instabilidade: anticoagular e discutir trombólise. Cuidado com volume. VD dilatado também ocorre em DPOC e IAM de VD."]);
    if(f.h_sang||f.sang||f.u_liv||f.u_aor) L.push(["Hemorragia","Parar o sangramento e pedir sangue cedo; não espere a Hb cair. Cristaloide até 1 L. Sem TCE, tolere PAM < 65 até controlar."]);
    if(a.sx==="F"&&(!(id>=0)||id>=10&&id<=55)&&(ruim||f.u_liv)) L.push(["Mulher em idade fértil","β-hCG agora. Positivo com líquido livre ou choque: ectópica rota até prova em contrário."]);
    if(f.h_feb) L.push(["Sepse","Culturas sem atrasar o antibiótico, que entra na 1ª hora se houver choque. Controlar o foco."]);
    if(f.h_cor||f.u_ve) L.push(["Causa cardíaca","ECG agora. Supra de ST: reperfusão. Arritmia instável: cardioversão ou marca-passo. Com congestão, evite volume."]);
    if(f.h_med) L.push(["Choque neurogênico","Imobilizar a coluna. PA baixa com FC baixa sugere, mas procure sangramento antes."]);
    if(f.h_cort) L.push(["Insuficiência adrenal",ped?"Hidrocortisona EV em dose de estresse para a idade.":"Hidrocortisona 100 mg EV se PA não responde. Coletar glicemia, Na e K."]);
    if(f.h_perd&&!f.h_sang) L.push(["Perda de líquido","Repor em alíquotas e tratar a causa (diarreia, cetoacidose)."]);
    const sup=ruim?`<h3>Suporte</h3><ul><li>${ped?"Cristaloide 10–20 mL/kg por vez, reavaliando fígado, pulmão e perfusão.":"Cristaloide 250–500 mL por vez, reavaliando. Na sepse, o SSC 2021 sugere 30 mL/kg em 3 h."}</li><li>${ped?"Vasopressor: adrenalina ou noradrenalina, conforme a perfusão.":"Noradrenalina se PAM < 65, em veia periférica calibrosa se precisar. No paciente grave, não espere completar o volume."}</li></ul>
      <h3>Metas ao reavaliar</h3><ul><li>${ped?"PA adequada para a idade":"PAM 65–70 (mais alta no TCE e no hipertenso crônico)"}.</li><li>TEC ≤ 3 s, consciência melhor e diurese > 0,5 mL/kg/h. Sem lactato, o TEC serve de guia.</li><li>Lactato alto: > 2 mmol/L (18 mg/dL). Grave: > 4 mmol/L (36 mg/dL).</li></ul>`:"";
    return (L.length?`<h3>Tratar a causa</h3>${L.map(([n,t])=>`<div class="gv-c"><b>${n}</b><p>${E(t)}</p></div>`).join("")}`:"")+sup; }

  function html(){ const g=gv(), m=motivos(), V=spVit();
    if(!aberto()){ const si=V.pas>=30&&V.fc>=20?V.fc/V.pas:0, av=!spPed()&&(si>0.7&&V.fc>100||V.fc>100&&V.fr>20); return `<div class="gv-f ${m.length?"r":av?"y":""}">${m.length?`<span><b>Sinal de gravidade:</b> ${E(m.join(", "))}</span>`:av?`<span>FC ${V.fc}${si>0.7?`, índice de choque ${n1(si,2)}`:""}: olhe pele, consciência e diurese.</span>`:`<span>${window.rrCur&&rrCur.rap()?"1 toque: tem. 2 toques: não tem.":""}</span>`}<button data-gvab="1">${m.length||av?"Avaliar choque":"Paciente grave"}</button></div>`; }
    const chip=(k,t)=>`<button data-gvf="${k}" class="${g.f[k]?"on":""}">${E(t)}</button>`, falso=(V.pas!=null&&V.pas<80)||g.f.tec||g.f.fria||g.liv>0||(V.sat!=null&&V.sat<75);
    return `<section class="gv"><header><div><b>Paciente grave</b>${m.length?`<span>${E(m.join(", "))}</span>`:""}</div><button data-gvab="0">Recolher</button></header>
      <div class="gv-l"><b class="l">Já feito</b><div>${Object.entries(ME).map(([k,x])=>`<button data-gvm="${k}" class="${g.m[k]?"on":""}">${x[0]}</button>`).join("")}</div></div>
      ${alerta()}${falso?`<p class="gv-w">A SpO₂ pode estar errada com má perfusão, PAS < 80 ou leitura < 75%: confira a curva do oxímetro. Manguito pequeno superestima a PA; grande subestima.</p>`:""}
      <div class="gv-2"><div>${LET.map(([l,n,ks,d])=>`<div class="gv-l"><b class="l">${l}<small>${n}</small></b><div>${ks.map(k=>chip(k,F[k][0])).join("")}${l==="C"?`<div class="lv"><span>Livedo no joelho</span>${LV.map((t,i)=>`<button data-gvl="${i}" title="${t}" class="${g.liv===i?"on":""}">${i}</button>`).join("")}${g.liv!=null?`<small>${LV[g.liv]}</small>`:""}</div>`:""}<p>${d}</p></div></div>`).join("")}</div>
      <div><h3>Pista da história</h3><div class="ch">${Object.entries(H).map(([k,t])=>chip(k,t)).join("")}</div>
        <h3>Ultrassom no choque (RUSH)</h3><div class="ch us">${Object.entries(US).map(([k,x])=>chip(k,x[0])).join("")}</div>${choque()}
        <h3>Prioridade de UTI (CFM 2.156/2016)</h3><div class="ch">${UT.map(([k,t])=>`<button data-gvu="${k}" title="${E(t)}" class="${g.uti===k?"on":""}">${k}</button>`).join("")}</div>${g.uti?`<p class="gv-n">${E(UT[+g.uti-1][1])}</p>`:`<p class="gv-n">Choque suspeito ou confirmado tem indicação de UTI. Toque no número para ver o critério.</p>`}</div></div>
      <p class="gv-n">Repita o ABCDE depois de cada medida. Fonte: ABRAMEDE 2025, cap. 1 e 2.</p></section>`; }

  window.rrGrave={html, achados(){ const g=gv(), L=Object.keys(F).filter(k=>g.f[k]).map(k=>F[k][1]); if(g.liv>0) L.push(`LIVEDO (ESCORE ${g.liv} DE 5)`); return L; },
    geral(l){ const g=gv(); if(g.f.reb) l=l.replace(/\bLOTE,?\s*/,""); if(Object.keys(F).some(k=>g.f[k])||g.liv>0||motivos().length) l=l.replace(/\bBEG\b/,"ESTADO GERAL ___"); return l; },
    texto(t){ const g=gv(); t=t.replace(/^(POCUS|MEDIDAS INICIAIS|LEITO DE UTI|CHOQUE(?=: PERFIL PREDOMINANTE)):[^\n]*\n?/gm,"").replace(/^(#[AP]:)[ \t]*(MEDIDAS INICIAIS|LEITO DE UTI|CHOQUE(?=: PERFIL PREDOMINANTE)):[^\n]*\n?/gm,"$1 ");
      const us=Object.keys(US).filter(k=>g.f[k]).map(k=>US[k][1]); if(us.length){ const k=t.indexOf("\n\n#A:"); if(k>=0) t=t.slice(0,k).replace(/\s*$/,"")+"\nPOCUS: "+us.join(", ")+"."+t.slice(k); }
      const poe=(sec,L)=>{ if(!L.length) return; const i=t.indexOf(sec); if(i<0) return; const r=t.slice(i+3).replace(/^[ \t\n]*/,""); t=t.slice(0,i)+sec+" "+L.join("\n")+(r.startsWith("#")?"\n\n":"\n")+r; };
      if(g.tipo) poe("#A:",["CHOQUE: PERFIL PREDOMINANTE "+TIPOS.find(x=>x[0]===g.tipo)[1].toUpperCase()+"."]);
      const P=[], m=Object.keys(ME).filter(k=>g.m[k]).map(k=>ME[k][1]); if(m.length) P.push("MEDIDAS INICIAIS: "+m.join(", ")+"."); if(g.uti) P.push(g.uti==="5"?"LEITO DE UTI: SEM INDICAÇÃO NO MOMENTO, PRIORIDADE 5 (RESOLUÇÃO CFM 2.156/2016).":`LEITO DE UTI: SOLICITADO, PRIORIDADE ${g.uti} (RESOLUÇÃO CFM 2.156/2016).`); poe("#P:",P);
      return t; }};

  document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest("#atG button"); if(!b) return; const g=gv(), d=b.dataset; rrAt.pega();
    if(d.gvab!=null) g.ab=d.gvab==="1"; else if(d.gvf){ if(g.f[d.gvf]) delete g.f[d.gvf]; else { g.f[d.gvf]=1; if(d.gvf==="quen"){ delete g.f.tec; delete g.f.fria; } if(d.gvf==="tec"||d.gvf==="fria") delete g.f.quen; } if(g.ab==null) g.ab=true; }
    else if(d.gvm){ if(g.m[d.gvm]) delete g.m[d.gvm]; else g.m[d.gvm]=1; } else if(d.gvl!=null){ g.liv=g.liv===+d.gvl?null:+d.gvl; } else if(d.gvu) g.uti=g.uti===d.gvu?null:d.gvu; else if(d.gvt) g.tipo=g.tipo===d.gvt?null:d.gvt; else return;
    if(g.tipo&&!TIPOS.find(x=>x[0]===g.tipo)[2].some(k=>g.f[k])) g.tipo=null; rrAt.aplica(); });

  const st=document.createElement("style"); st.textContent=`
  #atG{margin-top:10px}.gv-f{display:flex;align-items:center;justify-content:space-between;gap:12px;font-size:13.5px}.gv-f.r,.gv-f.y{border-radius:11px;padding:8px 12px;background:#2a1520;border:1px solid #7f1d1d}.gv-f.y{background:#231f10;border-color:#6b5a1c}
  #atG button{background:#1a2638;border:1px solid #33435a;color:#dbe6f5;border-radius:8px;padding:6px 11px;font-size:13px;font-weight:600}#atG button:hover{border-color:#5b708f}#atG button.on{background:#f87171;border-color:#f87171;color:#2a0808}
  .gv{background:#161522;border:1px solid #7f1d1d;border-radius:14px;padding:12px 16px 14px}.gv header{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:6px}.gv header b{font-size:17px;color:#fecaca}.gv header span{margin-left:11px;color:#fca5a5;font-weight:600;font-size:13.5px}
  .gv h3{margin:15px 0 6px!important;color:#dbe6f5!important;font-size:13.5px!important}.gv-2{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:26px}
  .gv-l{display:grid;grid-template-columns:92px 1fr;gap:10px;padding:9px 0;border-bottom:1px solid #2a2838}.gv-l .l{font-size:18px;line-height:1.15}.gv>.gv-l .l{font-size:13.5px;padding-top:7px}.gv-l .l small{display:block;font-size:12px;font-weight:500;color:#a9b8cc}.gv-l>div,.gv .ch{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.gv-l p{flex-basis:100%;font-size:12.5px;color:#b4c1d4}
  #atG [data-gvm].on,#atG [data-gvt].on{background:#2dd4bf;border-color:#2dd4bf;color:#04201d}.gv .us button{font-weight:500!important;font-size:12.5px!important;text-align:left}
  .lv{flex-basis:100%;display:flex;flex-wrap:wrap;gap:5px;align-items:center;font-size:12.5px;color:#b4c1d4}.lv button{min-width:32px;padding:5px 0!important}
  .gv-a{margin:10px 0 4px;border-radius:10px;padding:10px 12px;font-size:13.5px;background:#3b1218;color:#fee2e2}.gv-a.y{background:#2b2612;color:#fde68a}.gv-w{margin:9px 0 2px!important;font-size:12.5px;color:#fde68a}.gv-n{font-size:12.5px;color:#a9b8cc;margin-top:7px!important}
  .gv-t{border-bottom:1px solid #2a2838;padding:6px 0}.gv-t>div{display:flex;justify-content:space-between;align-items:center}.gv-t p,.gv-c p{font-size:12.5px;color:#b4c1d4}.gv-t button{padding:4px 10px!important;font-size:12px!important}.gv-c{padding:5px 0}.gv ul{margin:0;padding-left:18px;font-size:13px;color:#dbe6f5}.gv li{margin:3px 0}
  @media(max-width:900px){.gv-2{grid-template-columns:1fr;gap:4px}.gv-l{grid-template-columns:1fr;gap:6px}.gv-l .l small{display:inline;margin-left:7px}#atG button{min-height:38px}}
  `; document.head.appendChild(st);
})();
