// ===== BLOCO 38 — CEFALEIA (21/12/2026) =====
// Fontes: Tratado de Medicina de Emergência ABRAMEDE 2025, cap. 3; SNNOOP10 (Do 2019); ICHD-3 2018; Perry 2013/2017; bula da sumatriptana (FDA/DailyMed); bainha do nervo óptico: Berhanu 2023.
(function(){
  const Q=SP_ANAM.cef, C=SP_RAC.cef, W=C.w, s=x=>x==="s", on=x=>s(x)?true:x==="n"?false:null;
  const un=(...L)=>{ if(L.some(x=>x===true)) return true; return L.some(x=>x==null)?null:false; }; // sim se um for sim; só "não" se todos foram respondidos

  // ---------- perguntas novas ----------
  const depois=(k,its)=>{ let i=-1; Q.it.forEach((z,j)=>{ if(z.k===k||z._of===k) i=j; }); if(i<0) throw new Error("cef: "+k); Q.it.splice(i+1,0,...its); };
  const grupo=(k,q,g,L,w)=>{ const ps=L.map(([a,p],j)=>({k:k+"_"+(j+1),t:"y",q:a,p,n:p,g,_of:k})); (Q._hid=Q._hid||[]).push({k,t:"y",q,p:"",n:"",g,_parts:ps.map(p=>p.k)}); W[k]=w; ps.forEach(p=>{ W[p.k]=Object.assign({},w); }); return ps; };
  const tac=v=>s(v.aut)||[1,2,3].some(i=>s(v["aut_"+i]))||v.loc==="retro-orbitária";
  depois("feb",grupo("sis","Perda de peso ou manchas na pele?","a",[["Perda de peso sem explicação?","PERDA PONDERAL"],["Manchas na pele?","LESÕES CUTÂNEAS/EXANTEMA"]],{por:"Sinais sistêmicos com cefaleia apontam para neoplasia ou infecção.",s:"Perda de peso: neuroimagem. Manchas com febre: pense em meningococcemia e não atrase o antibiótico.",n:"Uma bandeira vermelha a menos.",hs:{}}));
  depois("aura",grupo("aut","Sinais no mesmo lado da dor?","a",[["Lacrimejamento do lado da dor?","LACRIMEJAMENTO IPSILATERAL À DOR"],["Nariz entupido ou escorrendo do lado da dor?","CONGESTÃO NASAL/RINORREIA IPSILATERAL À DOR"],["Pálpebra caída ou inchada do lado da dor?","PTOSE/EDEMA PALPEBRAL IPSILATERAL À DOR"]],{por:"Olho e nariz do mesmo lado da dor sugerem cefaleia em salvas. Na primeira vez, é preciso afastar causa secundária.",s:"Salvas sobe. Se for a primeira crise assim, conta como bandeira vermelha.",n:"Pesa contra salvas.",hs:{sal:4},hn:{sal:-2}}).concat([
    {k:"cri",t:"o",q:"Cada crise dura",g:"c",se:tac,o:[["2 a 30 min","EM CRISES DE 2 A 30 MINUTOS"],["30 min a 3 h","EM CRISES DE 30 MINUTOS A 3 HORAS"],["mais de 3 h","COM DURAÇÃO SUPERIOR A 3 HORAS"]]},
    {k:"agi",t:"y",q:"Fica agitado, sem conseguir ficar parado?",g:"a",se:tac,p:"INQUIETAÇÃO DURANTE A CRISE",n:"INQUIETAÇÃO DURANTE A CRISE"}]));
  depois("rig",grupo("cer","Sinais de dissecção cervical?","a",[["Dor no pescoço de um lado só?","CERVICALGIA UNILATERAL"],["Torção ou manipulação do pescoço recente?","TORÇÃO/MANIPULAÇÃO CERVICAL RECENTE"]],{por:"A dissecção de carótida ou vertebral pode dar só dor no início, antes do AVC.",s:"Dissecção entra na lista. Procure ptose com miose, déficit e desequilíbrio.",n:"Pesa contra, mas não exclui.",hs:{dis:2}}));
  depois("foc",[
    {k:"pup",t:"o",q:"Pupilas",g:"x",nt:1,o:[["iguais","—"],["ptose com miose","PTOSE E MIOSE DO LADO DA DOR"],["média e fixa","PUPILA MÉDIO-FIXA DO LADO DA DOR"],["dilatada","ANISOCORIA COM MIDRÍASE"]]},
    {k:"bno",t:"o",q:"Ultrassom: bainha do nervo óptico",g:"x",nt:1,se:v=>["val","papi","foc","glas","def","imu"].some(k=>s(v[k])||Object.keys(v).some(z=>z.startsWith(k+"_")&&s(v[z]))),o:[["até 5 mm","BAINHA DO NERVO ÓPTICO ATÉ 5 MM AO USG"],["5,1 a 5,5 mm","BAINHA DO NERVO ÓPTICO DE 5,1 A 5,5 MM AO USG"],["5,6 mm ou mais","BAINHA DO NERVO ÓPTICO ≥ 5,6 MM AO USG"]]}]);

  // o leitor da história não pode marcar contactante só por ler "cefaleia"
  Q.it.find(z=>z.k==="co_1").q="Mais alguém da casa com o mesmo quadro?";
  // ordem da consulta: a dor, as bandeiras, o que separa as causas
  { const od=["dur","ini","int","car","loc","hab","cri","rig","sinc","esf","def","val","feb","sis","olh","aut","agi","co","cer","nau","foto","aura"], n=z=>{ const j=od.indexOf(z._of||z.k); return j<0?99:j; }; Q.it=Q.it.map((z,j)=>[n(z),j,z]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]).map(z=>z[2]); }
  Object.assign(SP_SCR,{
    "cef.sal":{q:"Homem de 20–50 anos na salvas; mulher na hemicrania paroxística.",c:"Dor orbitária ou temporal muito forte, sempre de um lado, com lacrimejamento, nariz entupido e agitação. Salvas: 15–180 min. Hemicrania: 2–30 min.",s:"Clínica (ICHD-3); melhora com O₂ e sumatriptana, ou com indometacina na hemicrania.",x:"Crise contínua por horas, sem sinais no olho ou no nariz.",a:"Primeira crise ou Horner novo: afastar dissecção e lesão estrutural."},
    "cef.dis":{q:"Adulto jovem, trauma leve ou manipulação do pescoço, doença do tecido conjuntivo.",c:"Dor cervical ou cefaleia de um lado, ptose com miose, AIT ou AVC, desequilíbrio.",s:"AngioTC ou angioRM de crânio e pescoço.",x:"Angiografia normal.",a:"TC sem contraste normal não exclui."},
    "cef.co":{q:"Aquecedor, fogão ou motor em ambiente fechado; mais de uma pessoa com sintomas.",c:"Cefaleia, náuseas, tontura, confusão ou síncope que melhora fora de casa.",s:"Carboxi-hemoglobina na cooximetria.",x:"Carboxi-hemoglobina normal, colhida cedo.",a:"A SpO₂ pode estar normal: dê O₂ a 100% sem esperar exame."},
    "cef.gla":{q:"Acima de 50 anos, hipermetropia, colírio midriático ou anticolinérgico.",c:"Dor ocular ou cefaleia com olho vermelho, visão turva, halos, náuseas e pupila médio-fixa.",s:"Pressão intraocular elevada na tonometria.",x:"Pressão intraocular normal durante a dor.",a:"Perda visual em horas: oftalmologia de urgência."}});

  // ---------- hipóteses e pesos ----------
  C.H.sal=["Cefaleia em salvas / hemicrania paroxística",0]; C.H.dis=["Dissecção arterial cervical",0,1];
  W.loc.ho["retro-orbitária"]={sal:2,enx:1}; W.loc.wo["retro-orbitária"]="Olho lacrimejando ou nariz entupido do mesmo lado: salvas. Olho vermelho com visão turva: glaucoma.";
  W.ini.ho["súbito"]={hsa:4,dis:1};
  W.feb.hs={men:2,enx:-2,ten:-2}; W.feb.s="Meningite sobe e cefaleia primária fica improvável. Examine rigidez de nuca e consciência.";
  W.aura.s="Aura típica soma: pontos brilhantes, formigamento que caminha. Perda de força, de visão ou de sensibilidade nova não é enxaqueca até investigar.";
  W.dur.wo["3 d"]=W.dur.wo["5 d"]=W.dur.wo["7 d"]="Se for enxaqueca contínua por mais de 72 h, é estado de mal enxaquecoso: dexametasona ajuda.";
  Object.assign(W,{
    cri:{por:"Salvas: 15 a 180 min, até 8 por dia. Hemicrania paroxística: 2 a 30 min, mais de 5 por dia. Enxaqueca: 4 a 72 h.",wo:{"2 a 30 min":"Sugere hemicrania paroxística, que responde à indometacina.","30 min a 3 h":"Duração típica de salvas.","mais de 3 h":"Pesa contra salvas."},ho:{"2 a 30 min":{sal:1},"30 min a 3 h":{sal:2},"mais de 3 h":{sal:-2,enx:1}}},
    agi:{por:"Na salvas o paciente anda de um lado para o outro; na enxaqueca, prefere ficar quieto no escuro.",s:"Salvas sobe.",n:"Favorece enxaqueca.",hs:{sal:2},hn:{sal:-1,enx:1}},
    pup:{por:"A pupila separa causas que não podem esperar.",wo:{"ptose com miose":"Horner: aparece na salvas, mas também na dissecção de carótida. Se é novo, peça angioTC.","média e fixa":"Glaucoma agudo: oftalmologia de urgência.","dilatada":"Aneurisma ou herniação até prova em contrário: TC e angioTC agora."},ho:{"ptose com miose":{dis:3,sal:1},"média e fixa":{gla:4},"dilatada":{hsa:3,hic:3}}},
    bno:{por:"Linear sobre a pálpebra fechada, com gel e sem apertar. Meça 3 mm atrás do globo, nos dois olhos.",wo:{"até 5 mm":"Pesa contra hipertensão intracraniana, mas não dispensa a TC se há bandeira.","5,1 a 5,5 mm":"Faixa duvidosa: decida pela clínica e pela TC.","5,6 mm ou mais":"Sugere hipertensão intracraniana: TC antes da punção lombar."},ho:{"até 5 mm":{hic:-1},"5,6 mm ou mais":{hic:3}}}});
  const dm=C.dm; C.dm=function(x,add,al){ const L=[]; dm(x,add,L); const v=x.v, V=x.V, gest=s(v.ges)&&x.sx!=="M";
    L.forEach(t=>{ if(!/^PA ≥ 180\/120 com cefaleia/.test(t)) al.push(t); });
    if(V.tax!=null&&V.tax>=37.8&&v.feb!=="s"){ add("enx",-2,"Tax ≥ 37,8"); add("ten",-2,"Tax ≥ 37,8"); }
    if(s(v.sis_2)) add("men",s(v.feb)||V.tax>=37.8?3:1,"manchas na pele"); if(s(v.sis_1)) add("hic",2,"perda de peso");
    if(s(v.cer_1)&&s(v.cer_2)) add("dis",2,"dor unilateral após torção do pescoço");
    if(s(v.cer)&&(s(v.def)||s(v.foc))) add("dis",2,"dor cervical com déficit");
    if(s(v.olh_1)&&!s(v.olh_2)&&!s(v.olh_3)&&s(v.aut)&&v.pup!=="média e fixa"){ add("sal",1,"olho vermelho com sinais do mesmo lado"); add("gla",-3,"sem visão turva nem halos"); }
    if(V.hgt!=null&&V.hgt<70) al.push("HGT "+V.hgt+": corrija a glicemia antes de atribuir confusão ou déficit a outra causa.");
    const orgao=s(v.glas)||s(v.foc)||s(v.def)||s(v.papi);
    if(gest&&(V.pas>=140||V.pad>=90)){ if(!L.some(t=>/pré-eclâmpsia/i.test(t))) al.push("PA ≥ 140/90 na gestante ou puérpera com cefaleia: pré-eclâmpsia até prova em contrário. Não atribua à dor."); }
    else if(V.pas>=160||V.pad>=100) al.push(orgao?"PA alta com confusão, déficit ou papiledema: emergência hipertensiva ou AVC. TC agora.":"PA alta com dor: trate a dor primeiro e meça de novo. A dor costuma ser a causa, não a consequência. Encefalopatia só com confusão, déficit, convulsão ou papiledema."); };

  // ---------- bandeiras vermelhas ----------
  // [nome, valor, pede neuroimagem?]
  SP_REG.SNOOP=(v,x)=>{ const {id,sx,V}=x, febre=V&&V.tax>=37.8, hab=s(v.hab);
    const men=[v.rig_2!=null?v.rig_2:v.rig,v.flex,v.kern].some(s)?true:(v.rig_2!=null?v.rig_2:v.rig)==="n"?false:null;
    const L=[["Febre",febre?true:on(v.feb),1],["Rigidez de nuca",men,1],["Câncer, HIV ou imunossupressão",on(v.imu),1],["Perda de peso ou manchas na pele",on(v.sis),s(v.sis_1)||!s(v.sis_2)],
      ["Déficit, convulsão ou síncope",un(on(v.def),on(v.sinc)),1],["Glasgow < 15 ou confusão",on(v.glas),1],["Déficit ou pupila alterada ao exame",["ptose com miose","dilatada"].includes(v.pup)?true:on(v.foc),1],
      ["Início súbito ou pior da vida",un(v.ini==null?null:v.ini==="súbito",v.int==null?null:v.int==="pior da vida"),1],["Dor nova com 50 anos ou mais",s(v.artt)?true:id==null?null:(id>=50&&!hab),1],["Mudança do padrão habitual",v.hab==null?null:v.hab==="n",1],
      ["Tosse, decúbito, esforço ou despertar",un(on(v.val),on(v.esf)),1],["Gestação ou puerpério",sx==="M"?false:on(v.ges),1],["Trauma ou anticoagulante",s(v.cer_2)?true:on(v.tra),1],
      ["Olho vermelho, visão turva ou lacrimejamento",hab&&s(v.aut)&&!s(v.olh)?false:v.pup==="média e fixa"?true:un(on(v.olh),on(v.aut)),!s(v.olh)&&s(v.aut)],["Monóxido de carbono",on(v.co),0]];
    if(s(v.papi)||v.bno==="5,6 mm ou mais") L.push(["Papiledema ou bainha óptica alargada",true,1]); else if(v.papi==="n") L.push(["Papiledema",false,1]);
    const pos=L.filter(k=>k[1]), unk=L.filter(k=>k[1]==null).map(k=>k[0]), n=pos.length;
    const R={n:"SNOOP (bandeiras vermelhas)",crit:L.map(k=>[k[0],k[1]]),src:"SNNOOP10 (Do 2019); ACEP 2019; ABRAMEDE 2025, cap. 3",falta:n?[]:unk,img:pos.filter(k=>k[2]).length};
    if(n){ R.cor="r"; R.res=`${n} bandeira${n>1?"s":""} — cefaleia secundária possível: investigar`; }
    else if(unk.length){ R.cor="n"; R.res="nenhuma até agora, mas faltam respostas — ainda não dispensa TC"; }
    else { R.cor="g"; R.res="sem bandeiras vermelhas — cefaleia primária provável; neuroimagem não indicada"+(v.papi==null?" (fundo de olho não examinado)":""); }
    return R; };
  // Ottawa só vale para paciente alerta, ≥ 15 anos e sem déficit
  const ott=SP_REG.OTTAWA; SP_REG.OTTAWA=(v,x,c)=>s(v.glas)||s(v.foc)||s(v.papi)||v.pup==="dilatada"||v.pup==="ptose com miose"||(x.id!=null&&x.id<15)?null:ott(v,x,c);
  SP_REGK.SNOOP=["feb","rig","imu","sis","def","sinc","glas","foc","hab","val","esf","ges","tra","aut","olh","co"];

  // ---------- exames ----------
  const tc=C.ex.find(e=>/^TC de crânio/.test(e[0])); tc[1]=(c,v,x,rg)=>{ const S=rg.SNOOP; return c.hsa>=2||c.avc>=2||c.hic>=2||(S&&S.img>0)?"p":S&&S.cor==="g"?"n":"c"; };
  tc[2]="Bandeira vermelha presente ou ainda não descartada: procura hemorragia, massa e hidrocefalia. Gestante com bandeira: RM, se houver acesso sem atraso."; tc[4]="ACEP 2019; SNNOOP10 (Do 2019); ABRAMEDE 2025";
  C.ex.splice(1,0,
    ["Glicemia capilar",(c,v,x)=>(s(v.glas)||s(v.foc)||s(v.def))&&(x.V||{}).hgt==null?"p":null,"Hipoglicemia dá confusão e até déficit focal, e se corrige em minutos.","","ABRAMEDE 2025"],
    ["AngioTC de crânio e pescoço",(c,v)=>c.dis>=4||v.pup==="dilatada"?"p":c.dis>=2?"c":null,"Suspeita de dissecção de carótida ou vertebral, ou pupila dilatada (aneurisma). Não é exame de rotina na cefaleia.","","ABRAMEDE 2025"]);

  // ---------- impressão que vai para o SOAP: só diz "sem sinais de alarme" quando tudo foi respondido ----------
  SP_SIN.cef=(v,x)=>{ const R=SP_REG.SNOOP(v,Object.assign({V:spVit()},x)), L=[], pos=R.crit.filter(k=>k[1]).map(k=>k[0].toUpperCase());
    if(pos.length) L.push(`CEFALEIA COM SINAIS DE ALARME (${pos.join("; ")}) — CEFALEIA SECUNDÁRIA A AFASTAR`);
    const cl=s(v.aut)&&!s(v.olh_2)&&!s(v.olh_3)?"CARACTERÍSTICAS DE CEFALEIA TRIGEMINOAUTONÔMICA":v.car==="pulsátil"&&(s(v.nau)||s(v.foto))?"CARACTERÍSTICAS DE ENXAQUECA"+(s(v.aura)?" COM AURA":""):v.car==="pressão"?"CARACTERÍSTICAS DE CEFALEIA TENSIONAL":"";
    if(!pos.length){ const t=[R.cor==="g"?"SEM SINAIS DE ALARME":"",cl,s(v.hab)?"PADRÃO SEMELHANTE ÀS CRISES HABITUAIS":""].filter(Boolean); if(t.length) L.push(t.join(" — ")); }
    return L; };

  // ---------- diagnósticos e condutas ----------
  const CI="se sem contraindicação (doença coronariana, AVC/AIT prévio, doença arterial periférica, HAS não controlada, enxaqueca hemiplégica, outro triptano ou ergotamina em 24 h)";
  const ALTA="Alta com melhora e sem sinais de alarme: analgésico simples ou AINE para as crises, no máximo 10 dias por mês, diário de cefaleia e acompanhamento ambulatorial (profilaxia se 4 ou mais crises por mês).";
  const RET="Retornar se febre, déficit neurológico, confusão, pior dor da vida ou mudança do padrão.";
  const i=SP_MODELOS.findIndex(m=>m.id==="enxaq"), e=SP_MODELOS[i];
  e.n="Enxaqueca leve a moderada"; e.S=e.S.replace("de forte intensidade (___/10)","de intensidade leve a moderada (___/10)"); e.A[0]="HD 1: Enxaqueca — crise leve a moderada (CID G43.9)";
  e.P=["Dipirona 1 g EV/VO ou cetoprofeno 100 mg EV.","Metoclopramida 10 mg EV lento, mesmo sem náuseas (ação própria na enxaqueca).","Evitar opioides. Repouso em ambiente escuro e silencioso.",ALTA,RET];
  const novo=(id,n,S,A,P)=>({id,n,c:"Neurológico",dec:"cef",ori:["c_cef"],S,O:{},A,P});
  SP_MODELOS.splice(i+1,0,
    novo("enxaqg","Enxaqueca moderada a grave",e.S.replace("de intensidade leve a moderada","de forte intensidade"),["HD 1: Enxaqueca — crise moderada a grave (CID G43.9)",e.A[1]],
      ["Cetoprofeno 100 mg EV + sumatriptana 6 mg SC, "+CI+".","Sem sumatriptana ou se contraindicada: dipirona 1 g EV + o cetoprofeno.","Metoclopramida 10 mg EV lento, mesmo sem náuseas. Hidratação se vômitos.","Dexametasona 10 mg EV dose única, sobretudo se crise há mais de 48–72 h (reduz recorrência; não é para dor aguda).","Evitar opioides. Reavaliar a dor em 1–2 h.",ALTA,RET]),
    novo("enxaqr","Enxaqueca refratária ou > 72 h","Paciente com história de enxaqueca refere cefaleia unilateral ___, pulsátil, de forte intensidade (___/10), há ___ horas, sem melhora com ___. Refere náuseas, fotofobia e fonofobia. Nega febre, rigidez de nuca, início súbito, déficit focal, trauma ou mudança do padrão habitual.",
      ["HD 1: Enxaqueca refratária ao tratamento inicial (CID G43.9). Se crise contínua > 72 h: estado de mal enxaquecoso (CID G43.2)","DD: HSA, meningite, trombose venosa cerebral, dissecção cervical, cefaleia por uso excessivo de analgésico."],
      ["Rever sinais de alarme e exame neurológico antes de escalonar; neuroimagem se dúvida.","Clorpromazina 12,5 mg EV em SF 0,9%, infusão lenta (máximo 1 mg/min; dose total máxima 25 mg), com ECG prévio (QT), monitorização e PA por 2–3 h. Não usar se hipotensão.","Dexametasona 10 mg EV dose única, se ainda não recebeu.","Bloqueio do nervo occipital maior: 1,5–3 mL de anestésico, no terço medial da linha entre a protuberância occipital e o mastoide, aspirando antes de injetar.","Evitar opioides. Observação; internar se dor sem controle.","Encaminhar ao neurologista.",RET]),
    novo("salvas","Cefaleia em salvas (crise)","Paciente refere cefaleia estritamente unilateral, orbitária/temporal ___, de intensidade muito forte (___/10), em crises de ___ minutos, ___ por dia, com lacrimejamento, hiperemia ocular e congestão nasal do mesmo lado, e inquietação durante a crise. Crises semelhantes prévias: ___. Nega febre, déficit focal, trauma, visão turva ou halos.",
      ["HD 1: Cefaleia em salvas — crise (CID G44.0)","DD: glaucoma agudo, dissecção de carótida, hemicrania paroxística, enxaqueca, neuralgia do trigêmeo, lesão de seio cavernoso ou hipófise."],
      ["Oxigênio a 100% em máscara não reinalante, 15 L/min por 10–20 min.","Sumatriptana 6 mg SC, "+CI+". A via oral tem pouco efeito.","Se refratária: lidocaína intranasal 4–10% do lado da dor.","Primeira crise, Horner novo ou exame alterado: neuroimagem, com angioTC se suspeita de dissecção.","Crises de 2–30 min, mais de 5 por dia: hemicrania paroxística, que responde à indometacina.","Evitar opioides. Encaminhar ao neurologista para profilaxia.",RET]));
  { const st=document.createElement("style"); st.textContent="@media(min-width:900px){.at-g.cp{grid-auto-flow:row dense}.at-g.cp .at-c.w{grid-column:auto}.at-g.cp .at-c{padding:7px 10px}.at-g.cp .op button,.at-g.cp .pi button{padding:5px 8px;font-size:12.5px}.at-g.cp .at-c p{font-size:12px}}.at-g.cp .at-c p:not(.ab){display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.at-g.cp .at-nt{white-space:nowrap;padding:3px 8px;font-size:12.5px}"; document.head.appendChild(st); }
  SP_RX.enxaqg=SP_RX.enxaq;
  SP_AN_MOD.cef=["enxaq","enxaqg","enxaqr","salvas","ceften","mening","emerha"];
})();
