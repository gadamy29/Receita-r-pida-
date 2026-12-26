// ===== BLOCO 17 — ESCORES NA ANAMNESE, NO #A E EXAMES COM O PORQUÊ NO #P (dez/2026) =====
(function(){
const ys=x=>x==="s"?true:x==="n"?false:null;
const W=(por)=>({por,s:"—",n:"—",hs:{},hn:{}});
function addIt(id,its){ const Q=SP_ANAM[id], R=SP_RAC[id]; if(!Q) return;
  its.forEach(it=>{ if(Q.it.some(i=>i.k===it.k)) return; Q.it.push(Object.assign({g:it.nt?"x":"a",nc:null},it)); if(R&&!R.w[it.k]) R.w[it.k]=W(it.por||"Entra no escore desta queixa."); }); }
const regAdd=(id,n)=>{ const R=SP_RAC[id]; if(R){ R.reg=R.reg||[]; if(!R.reg.includes(n)) R.reg.push(n); } };
const exWrap=(id,name,fn)=>{ const R=SP_RAC[id]; if(!R) return; const e=R.ex.find(e=>e[0]===name); if(!e) return; const old=e[1]; e[1]=(c,v,x,rg)=>{ const r=fn(c,v||{},x||{},rg||{}); return r===undefined?old(c,v,x,rg):r; }; };
const exAdd=(id,e)=>{ const R=SP_RAC[id]; if(R&&!R.ex.some(x=>x[0]===e[0])) R.ex.push(e); };
const fecha=(R,hi,md,okTxt)=>{ return R; };

// ---------- itens novos ----------
const yI=(k,q,p,n,o)=>Object.assign({k,q,t:"y",p,n},o||{});
const oI=(k,q,opts,o)=>Object.assign({k,q,t:"o",o:opts},o||{});
addIt("pgarg",[yI("exs","Exsudato ou edema amigdaliano?","EXSUDATO/EDEMA AMIGDALIANO","SEM EXSUDATO AMIGDALIANO",{nt:1,por:"Soma 1 ponto no McIsaac."}),
               yI("lin","Linfonodo cervical anterior doloroso?","LINFONODOS CERVICAIS ANTERIORES DOLOROSOS","SEM LINFONODOMEGALIA CERVICAL ANTERIOR DOLOROSA",{nt:1,por:"Soma 1 ponto no McIsaac."})]);
const segTz=v=>["tornozelo","pé"].includes(v.seg), segJo=v=>v.seg==="joelho";
addIt("membro",[yI("ottz","Dor à palpação da borda posterior/ponta dos maléolos, do navicular ou da base do 5º metatarso?","DOR À PALPAÇÃO DOS PONTOS DE OTTAWA","SEM DOR À PALPAÇÃO DOS PONTOS DE OTTAWA",{nt:1,se:segTz,por:"Pontos da Regra de Ottawa: se ausentes e o paciente anda 4 passos, o RX é dispensável."}),
                yI("ojo","Dor isolada na patela, dor na cabeça da fíbula ou não flete o joelho a 90°?","DOR ISOLADA EM PATELA/CABEÇA DA FÍBULA OU FLEXÃO < 90°","SEM DOR ISOLADA EM PATELA OU CABEÇA DA FÍBULA, FLEXÃO ≥ 90°",{nt:1,se:segJo,por:"Critérios da Regra de Ottawa do joelho."})]);
addIt("ptce",[yI("gcs","Glasgow < 15?","GLASGOW < 15","GLASGOW 15",{nt:1,por:"Critério de alto risco do PECARN."}),
              yI("fra","Fratura de crânio palpável (afundamento)?","FRATURA DE CRÂNIO PALPÁVEL","SEM FRATURA PALPÁVEL",{nt:1,por:"Alto risco do PECARN em < 2 anos."}),
              yI("base","Sinais de fratura de base (hemotímpano, olhos de guaxinim, Battle, liquorreia)?","SINAIS DE FRATURA DE BASE DE CRÂNIO","SEM SINAIS DE FRATURA DE BASE",{nt:1,por:"Alto risco do PECARN em ≥ 2 anos."})]);
addIt("pabd",[yI("ano","Falta de apetite (anorexia)?","ANOREXIA","ANOREXIA",{por:"Soma 1 ponto no Pediatric Appendicitis Score."}),
              yI("tfid","Dor em FID ao tossir, pular ou à percussão?","DOR EM FID À TOSSE/SALTO/PERCUSSÃO","SEM DOR EM FID À TOSSE/SALTO",{nt:1,por:"Soma 2 pontos no PAS."}),
              yI("pfid","Dor à palpação de fossa ilíaca direita?","DOR À PALPAÇÃO DE FID","FID INDOLOR",{nt:1,por:"Soma 2 pontos no PAS."}),
              yI("leu","Leucócitos > 10.000 (se tiver hemograma)?","LEUCÓCITOS > 10.000","LEUCÓCITOS ≤ 10.000",{nt:1,por:"Soma 1 ponto no PAS."}),
              yI("neu","Neutrófilos > 7.500 (se tiver hemograma)?","NEUTRÓFILOS > 7.500","NEUTRÓFILOS ≤ 7.500",{nt:1,por:"Soma 1 ponto no PAS."})]);
const HID=[oI("eg","Estado geral",[["bem, alerta","BEM, ALERTA"],["irritado, intranquilo","IRRITADO, INTRANQUILO"],["comatoso, hipotônico","COMATOSO, HIPOTÔNICO"]],{nt:1,por:"Avaliação do estado de hidratação (MS/OMS): observar."}),
  oI("olh","Olhos",[["normais","OLHOS NORMAIS"],["fundos","OLHOS FUNDOS"],["muito fundos","OLHOS MUITO FUNDOS"]],{nt:1,por:"Avaliação do estado de hidratação (MS/OMS): observar."}),
  oI("sede","Sede",[["bebe normal","BEBE NORMALMENTE, SEM SEDE"],["sedento","SEDENTO, BEBE RÁPIDO E AVIDAMENTE"],["bebe mal / não bebe","BEBE MAL OU NÃO É CAPAZ DE BEBER"]],{nt:1,por:"Avaliação do estado de hidratação (MS/OMS): observar."}),
  oI("prega","Sinal da prega",[["desaparece rápido","SINAL DA PREGA DESAPARECE RAPIDAMENTE"],["lento","SINAL DA PREGA DESAPARECE LENTAMENTE"],["muito lento (> 2 s)","SINAL DA PREGA DESAPARECE MUITO LENTAMENTE"]],{nt:1,por:"Avaliação do estado de hidratação (MS/OMS): explorar."}),
  oI("pul","Pulso",[["cheio","PULSO CHEIO"],["rápido, fraco","PULSO RÁPIDO E FRACO"],["muito fraco/ausente","PULSO MUITO FRACO OU AUSENTE"]],{nt:1,por:"Avaliação do estado de hidratação (MS/OMS): explorar."}),
  oI("tec","Enchimento capilar",[["≤ 3 s","TEC ≤ 3 S"],["3–5 s","TEC DE 3 A 5 S"],["> 5 s","TEC > 5 S"]],{nt:1,por:"Avaliação do estado de hidratação (MS/OMS): explorar."})];
addIt("pgeca",HID.map(o=>Object.assign({},o))); addIt("diar",HID.map(o=>Object.assign({},o)));
addIt("sincope",[yI("icc","Insuficiência cardíaca conhecida?","INSUFICIÊNCIA CARDÍACA","INSUFICIÊNCIA CARDÍACA",{por:"Critério C da regra de São Francisco."}),
                 yI("ecg","ECG alterado (ritmo não sinusal ou alteração nova)?","ECG ALTERADO","ECG SEM ALTERAÇÕES",{nt:1,por:"Critério E da regra de São Francisco; ECG é obrigatório em toda síncope."}),
                 yI("ht","Hematócrito < 30% (se disponível)?","HEMATÓCRITO < 30%","HEMATÓCRITO ≥ 30%",{nt:1,por:"Critério H da regra de São Francisco."})]);
const crup=v=>v.tip==="rouca";
addIt("presp",[oI("wes","Estridor",[["ausente","SEM ESTRIDOR"],["com agitação","ESTRIDOR À AGITAÇÃO"],["em repouso","ESTRIDOR EM REPOUSO"]],{nt:1,se:crup,por:"Escore de Westley (laringite): 0/1/2 pontos."}),
  oI("wre","Retrações",[["ausentes","SEM RETRAÇÕES"],["leves","RETRAÇÕES LEVES"],["moderadas","RETRAÇÕES MODERADAS"],["graves","RETRAÇÕES GRAVES"]],{nt:1,se:crup,por:"Westley: 0/1/2/3 pontos."}),
  oI("wen","Entrada de ar",[["normal","ENTRADA DE AR NORMAL"],["diminuída","ENTRADA DE AR DIMINUÍDA"],["muito diminuída","ENTRADA DE AR MUITO DIMINUÍDA"]],{nt:1,se:crup,por:"Westley: 0/1/2 pontos."}),
  oI("wci","Cianose",[["ausente","SEM CIANOSE"],["com agitação","CIANOSE À AGITAÇÃO"],["em repouso","CIANOSE EM REPOUSO"]],{nt:1,se:crup,por:"Westley: 0/4/5 pontos."}),
  oI("wco","Consciência",[["normal","CONSCIENTE"],["desorientada","DESORIENTADA/REBAIXADA"]],{nt:1,se:crup,por:"Westley: 0/5 pontos."})]);

// ---------- regras novas ----------
const pick=(arr,x)=>{ const i=arr.findIndex(o=>o[0]===x); return i; };
Object.assign(SP_REG,{
 MCISAAC:(v,x)=>{ if(v.qx&&v.qx!=="garganta") return null; if(!["feb","tos","exs","lin"].some(k=>v[k]!=null)) return null;
  const id=x.id, R={n:"McIsaac (Centor modificado)",src:"McIsaac 1998/2004; IDSA 2012"};
  if(id!=null&&id<3){ return Object.assign(R,{cor:"g",res:"< 3 anos: faringite estreptocócica é rara — não testar nem tratar de rotina",crit:[],falta:[]}); }
  const cr=[["Febre > 38 °C",ys(v.feb)],["Ausência de tosse",v.tos==null?null:v.tos==="n"],["Exsudato/edema amigdaliano",ys(v.exs)],["Linfonodo cervical anterior doloroso",ys(v.lin)],["Idade 3–14 (+1) ou ≥ 45 (−1)",id==null?null:(id<15?true:id>=45?false:false)]];
  let pts=cr.slice(0,4).filter(c=>c[1]===true).length+(id==null?0:id<15?1:id>=45?-1:0);
  const unk=cr.filter(c=>c[1]==null).map(c=>c[0]); R.crit=cr; R.falta=unk; R.pts=pts;
  const t=pts<=1?["g","risco baixo (≈ 1–10%): não testar nem dar antibiótico"]:pts<=3?["y","risco intermediário (≈ 11–35%): teste rápido; antibiótico só se positivo"]:["r","risco alto (≈ 50%): teste rápido; sem teste, antibiótico empírico é aceitável"];
  if(unk.length&&pts<4){ R.cor="n"; R.res=`parcial: ${pts} ponto(s) até agora`; return R; }
  R.cor=t[0]; R.res=`${pts} ponto(s) — ${t[1]}`; return R; },
 OTTAWA_M:(v,x)=>{ if(segTz(v)){ const cr=[["Não consegue dar 4 passos",ys(v.apo)],["Dor à palpação nos pontos de Ottawa",ys(v.ottz)]];
    const R={n:"Regra de Ottawa — tornozelo/pé",crit:cr,src:"Stiell 1993; Bachmann, BMJ 2003",falta:cr.filter(c=>c[1]==null).map(c=>c[0])};
    if(x.id!=null&&x.id<5) R.nota="Validada a partir de 5 anos.";
    if(cr.some(c=>c[1]===true)){ R.cor="r"; R.res="positiva: RX de "+(v.seg||"tornozelo/pé"); } else if(R.falta.length){ R.cor="n"; R.res="incompleta"; } else { R.cor="g"; R.res="negativa: RX dispensável (sensibilidade ≈ 99%)"; }
    if(v.def==="s"){ R.cor="r"; R.res="deformidade: RX indicado independentemente da regra"; } return R; }
  if(segJo(v)){ const cr=[["Idade ≥ 55",x.id==null?null:x.id>=55],["Não consegue dar 4 passos",ys(v.apo)],["Patela isolada, cabeça da fíbula ou flexão < 90°",ys(v.ojo)]];
    const R={n:"Regra de Ottawa — joelho",crit:cr,src:"Stiell, JAMA 1997",falta:cr.filter(c=>c[1]==null).map(c=>c[0])};
    if(cr.some(c=>c[1]===true)){ R.cor="r"; R.res="positiva: RX de joelho"; } else if(R.falta.length){ R.cor="n"; R.res="incompleta"; } else { R.cor="g"; R.res="negativa: RX dispensável"; }
    if(v.def==="s"){ R.cor="r"; R.res="deformidade: RX indicado independentemente da regra"; } return R; }
  return null; },
 PECARN:(v,x)=>{ if(!["pc","vom","son","hem","cef","gcs","fra","base"].some(k=>v[k]!=null)) return null;
  const R={n:"PECARN — TCE pediátrico",src:"Kuppermann, Lancet 2009"}; const id=x.id;
  if(id==null) return Object.assign(R,{cor:"n",res:"informe a idade (< 2 anos e ≥ 2 anos têm critérios diferentes)",crit:[],falta:["idade"]});
  const mec=v.mec==null?null:["queda de altura","atropelamento"].includes(v.mec)?true:v.mec==="bicicleta"?null:false;
  const hi=id<2?[["Glasgow < 15",ys(v.gcs)],["Alteração mental / comportamento diferente",ys(v.son)],["Fratura de crânio palpável",ys(v.fra)]]
              :[["Glasgow < 15",ys(v.gcs)],["Alteração mental / comportamento diferente",ys(v.son)],["Sinais de fratura de base",ys(v.base)]];
  const md=id<2?[["Hematoma de couro cabeludo não frontal",ys(v.hem)],["Perda de consciência ≥ 5 s",ys(v.pc)],["Mecanismo grave",mec]]
              :[["Perda de consciência",ys(v.pc)],["Vômitos",ys(v.vom)],["Mecanismo grave",mec],["Cefaleia intensa",ys(v.cef)]];
  R.n+=id<2?" (< 2 anos)":" (2–17 anos)"; R.crit=hi.concat(md); R.falta=R.crit.filter(c=>c[1]==null).map(c=>c[0]);
  if(v.mec==="bicicleta") R.nota="Bicicleta conta como mecanismo grave se atingida por veículo e sem capacete.";
  if(hi.some(c=>c[1]===true)){ R.cor="r"; R.res="ALTO risco (≈ 4% de lesão importante): TC de crânio"; R.falta=[]; }
  else if(md.some(c=>c[1]===true)){ R.cor="y"; R.res="INTERMEDIÁRIO (≈ 0,9%): observar 4–6 h × TC — decidir com os pais"; R.falta=[]; }
  else if(R.falta.length){ R.cor="n"; R.res="incompleta — complete para dispensar a TC"; }
  else { R.cor="g"; R.res="muito baixo risco (< 0,05%): TC não recomendada"; }
  return R; },
 PAS:(v,x)=>{ const cl=[["Dor em FID à tosse/salto/percussão (2)",ys(v.tfid),2],["Anorexia (1)",ys(v.ano),1],["Febre ≥ 38 °C (1)",ys(v.feb),1],["Náuseas/vômitos (1)",ys(v.vom),1],["Dor à palpação de FID (2)",ys(v.pfid),2],["Migração da dor para FID (1)",ys(v.mig),1]];
  const lb=[["Leucócitos > 10.000 (1)",ys(v.leu),1],["Neutrófilos > 7.500 (1)",ys(v.neu),1]];
  if(!cl.some(c=>c[1]!=null)) return null;
  const all=cl.concat(lb), pts=all.filter(c=>c[1]===true).reduce((s,c)=>s+c[2],0), unkC=cl.filter(c=>c[1]==null), labsFalta=lb.some(c=>c[1]==null);
  const R={n:"Pediatric Appendicitis Score (PAS)",crit:all.map(c=>[c[0],c[1]]),src:"Samuel 2002; Goldman 2008",falta:all.filter(c=>c[1]==null).map(c=>c[0]),pts,labsFalta};
  const max=pts+all.filter(c=>c[1]==null).reduce((s,c)=>s+c[2],0);
  if(pts>=7){ R.cor="r"; R.res=`${pts}/10 — alto risco: avaliação do cirurgião pediátrico (USG pode confirmar)`; }
  else if(unkC.length){ R.cor="n"; R.res=`parcial: ${pts} ponto(s) (máximo possível ${max})`; }
  else if(pts>=4){ R.cor="y"; R.res=`${pts}/10 — intermediário: USG de abdome e reavaliação seriada${labsFalta?" (hemograma completa o escore)":""}`; }
  else if(labsFalta&&max>=4){ R.cor="y"; R.res=`${pts} sem hemograma (máximo ${max}): o hemograma decide entre baixo e intermediário`; }
  else { R.cor="g"; R.res=`${pts}/10 — apendicite improvável: alta com orientação e reavaliação se piora`; }
  return R; },
 HIDRAT:(v,x)=>{ const ks=["eg","olh","sede","prega","pul","tec"]; if(!ks.some(k=>v[k]!=null)) return null;
  const Q=SP_ANAM.pgeca, it=k=>Q.it.find(i=>i.k===k), idx=k=>v[k]==null?null:pick(it(k).o,v[k]);
  const ix=ks.map(idx), dest=["eg","sede","pul","tec"];
  const nB=ix.filter(i=>i!=null&&i>=1).length, nC=ix.filter(i=>i===2).length, dC=dest.filter(k=>idx(k)===2).length;
  const R={n:"Estado de hidratação (MS/OMS)",src:"Ministério da Saúde — Manejo do paciente com diarreia; OMS",crit:ks.map((k,i)=>[it(k).q+": "+(v[k]||"?"),ix[i]==null?null:ix[i]>=1]),falta:ks.filter((k,i)=>ix[i]==null).map(k=>it(k).q)};
  if(nC>=2&&dC>=1){ R.cor="r"; R.res="DESIDRATAÇÃO GRAVE — Plano C: hidratação venosa imediata"; R.falta=[]; }
  else if(nB>=2){ R.cor="y"; R.res="DESIDRATAÇÃO — Plano B: TRO na unidade (50–100 mL/kg em 4–6 h) e reavaliar"; R.falta=[]; }
  else if(R.falta.length){ R.cor="n"; R.res="incompleta"; }
  else { R.cor="g"; R.res="SEM DESIDRATAÇÃO — Plano A: hidratação domiciliar e sinais de alarme"; }
  return R; },
 SFSR:(v,x)=>{ const V=x.V||{}; if(!["icc","ecg","ht","dor"].some(k=>v[k]!=null)) return null;
  const cr=[["C — Insuficiência cardíaca",ys(v.icc)],["H — Hematócrito < 30%",ys(v.ht)],["E — ECG alterado",ys(v.ecg)],["S — Dispneia/dor torácica",ys(v.dor)],["S — PAS < 90 na chegada",V.pas==null?null:V.pas<90]];
  const R={n:"Regra de São Francisco (síncope)",crit:cr,src:"Quinn 2004; Saccilotto 2011; ESC Síncope 2018",falta:cr.filter(c=>c[1]==null).map(c=>c[0])};
  if(cr.some(c=>c[1]===true)){ R.cor="r"; R.res="positiva: alto risco de evento grave em 7 dias — monitorizar, investigar e considerar internação"; R.falta=[]; }
  else if(R.falta.length){ R.cor="n"; R.res="incompleta"; }
  else { R.cor="g"; R.res="negativa: baixo risco — mas a sensibilidade em validações é ≈ 87%; confira os sinais de alto risco da ESC antes da alta"; }
  return R; },
 NICE_FEBRE:(v,x)=>{ if(!["pet","con","ati","ace","diu","tem"].some(k=>v[k]!=null)) return null; const id=x.id;
  const red=[["Petéquias/manchas roxas",ys(v.pet)],["Convulsão, sonolência ou irritabilidade",ys(v.con)],["< 3 meses com febre ≥ 38 °C",id==null?null:id<0.25]];
  const amb=[["3–6 meses com febre ≥ 39 °C",id==null?null:(id>=0.25&&id<0.5?(v.tem==null?null:v.tem==="> 39"):false)],["Não fica ativa entre os picos",v.ati==null?null:v.ati==="n"],["Aceitação ruim de líquidos",v.ace==null?null:v.ace==="n"],["Diurese reduzida",v.diu==null?null:v.diu==="n"],["Febre há ≥ 5 dias",v.dur==null?null:["5 d","7 d","> 14 d"].includes(v.dur)]];
  const R={n:"Semáforo NICE — febre na criança < 5 anos",crit:red.concat(amb),src:"NICE NG143 (versão reduzida com os itens desta anamnese)",falta:red.concat(amb).filter(c=>c[1]==null).map(c=>c[0])};
  if(id!=null&&id>=5) R.nota="Validado para menores de 5 anos.";
  if(red.some(c=>c[1]===true)){ R.cor="r"; R.res="VERMELHO — alto risco de doença grave: avaliação imediata, exames e considerar internação"; R.falta=[]; }
  else if(amb.some(c=>c[1]===true)){ R.cor="y"; R.res="AMARELO — risco intermediário: procurar foco, exames dirigidos (EAS se sem foco) e retorno garantido em 24 h"; R.falta=[]; }
  else if(R.falta.length){ R.cor="n"; R.res="incompleto"; }
  else { R.cor="g"; R.res="VERDE — baixo risco: cuidado domiciliar com orientações e sinais de alarme"; }
  return R; },
 WESTLEY:(v,x)=>{ if(v.tip!=="rouca") return null; const P={wes:[0,1,2],wre:[0,1,2,3],wen:[0,1,2],wci:[0,4,5],wco:[0,5]};
  const Q=SP_ANAM.presp, it=k=>Q.it.find(i=>i.k===k); const ks=Object.keys(P); if(!ks.some(k=>v[k]!=null)) return null;
  let pts=0; const falta=[]; const crit=ks.map(k=>{ const i=v[k]==null?null:pick(it(k).o,v[k]); if(i==null){ falta.push(it(k).q); return [it(k).q+": ?",null]; } pts+=P[k][i]; return [it(k).q+": "+v[k]+" ("+P[k][i]+")",P[k][i]>0]; });
  const R={n:"Escore de Westley (laringite/crupe)",crit,falta,pts,src:"Westley 1978; SBP; Cochrane 2023 (corticoide no crupe)"};
  const t=pts<=2?["g","leve: dexametasona 0,15–0,6 mg/kg VO dose única e alta"]:pts<=7?["y","moderado: dexametasona + adrenalina 1:1000 0,5 mL/kg (máx. 5 mL) nebulizada; observar 2–4 h após a adrenalina"]:pts<=11?["r","grave: adrenalina nebulizada + dexametasona, O₂ e considerar internação"]:["r","falência respiratória iminente: via aérea e UTI"];
  if(falta.length&&pts<8){ R.cor="n"; R.res=`parcial: ${pts} ponto(s)`; } else { R.cor=t[0]; R.res=`${pts} pontos — ${t[1]}`; }
  return R; }
});
regAdd("garg","MCISAAC"); regAdd("pgarg","MCISAAC"); regAdd("membro","OTTAWA_M"); regAdd("ptce","PECARN"); regAdd("pabd","PAS");
regAdd("pgeca","HIDRAT"); regAdd("diar","HIDRAT"); regAdd("sincope","SFSR"); regAdd("pfebre","NICE_FEBRE"); regAdd("presp","WESTLEY");

// ---------- exames ligados às regras ----------
const mc=(rg,okN)=>{ const r=rg.MCISAAC; if(!r||r.cor==="n") return undefined; if(r.pts==null) return "n"; return r.pts<=1?"n":"p"; };
exWrap("garg","Teste rápido para estreptococo",(c,v,x,rg)=>mc(rg)); exWrap("pgarg","Teste rápido para estreptococo",(c,v,x,rg)=>mc(rg));
exWrap("membro","RX do segmento",(c,v,x,rg)=>{ const r=rg.OTTAWA_M; if(!r) return undefined; return r.cor==="r"?"p":r.cor==="g"?"n":undefined; });
exWrap("ptce","TC de crânio",(c,v,x,rg)=>{ const r=rg.PECARN; if(!r||r.cor==="n") return undefined; return {r:"p",y:"c",g:"n"}[r.cor]; });
exWrap("pabd","USG de abdome",(c,v,x,rg)=>{ const r=rg.PAS; if(!r||r.cor==="n") return undefined; return r.cor==="g"?"n":"p"; });
exAdd("pabd",["Hemograma com leucograma",(c,v,x,rg)=>rg.PAS&&rg.PAS.labsFalta&&rg.PAS.pts>=2&&rg.PAS.pts<7?"p":null,"Leucócitos > 10.000 e neutrófilos > 7.500 somam até 2 pontos no PAS e mudam a decisão entre alta, USG e cirurgião.","","Samuel 2002"]);
["pgeca","diar"].forEach(id=>{ const R=SP_RAC[id]; const e=R.ex.find(e=>/Eletr|Creatinina/.test(e[0])); if(e){ const old=e[1]; e[1]=(c,v,x,rg)=>rg&&rg.HIDRAT&&rg.HIDRAT.cor==="r"?"p":old(c,v,x,rg); } });
exAdd("sincope",["Hemograma (hematócrito)",(c,v,x,rg)=>rg.SFSR&&v.ht==null?"c":null,"O hematócrito < 30% é critério da regra de São Francisco e aponta sangramento oculto como causa da síncope.","","Quinn 2004"]);
exWrap("pfebre","EAS + urocultura",(c,v,x,rg)=>{ const r=rg.NICE_FEBRE; if(!r) return undefined; return (r.cor==="r"||r.cor==="y")&&v.oto!=="s"&&v.gar!=="s"&&v.tos!=="s"?"p":undefined; });
exWrap("pfebre","Hemograma, PCR",(c,v,x,rg)=>{ const r=rg.NICE_FEBRE; return r&&r.cor==="r"?"p":undefined; });

// ---------- itens condicionais (só aparecem quando fazem sentido) ----------
function comVis(fn){ const a=spAn(), Q=a.id&&SP_ANAM[a.id]; if(!Q||!Q.it.some(i=>i.se)) return fn(); const full=Q.it; Q.it=full.filter(i=>!i.se||i.se(a.v||{})); try{ return fn(); } finally{ Q.it=full; } }

// ---------- painel de escores e exames dentro da anamnese ----------
const curto=n=>n.split(" (")[0];
const primeira=t=>String(t||"").split(/(?<=\.)\s/)[0].replace(/\.$/,"");
function calc(){ const a=spAn(); if(!a.id||!SP_RAC[a.id]) return null; try{ return spRacCalc(a.id,a.v); }catch(e){ return null; } }
function exIncl(){ const p=SP(); return p.exInc||(p.exInc={}); }
function painel(){ const a=spAn(); if(!a.id) return ""; const RC=calc(); if(!RC) return "";
  const regs=Object.values(RC.rg||{}); const pe=RC.ex.filter(e=>e.r==="p"), co=RC.ex.filter(e=>e.r==="c"), na=RC.ex.filter(e=>e.r==="n"); const inc=exIncl();
  if(!regs.length&&!pe.length&&!co.length) return "";
  const rH=regs.map(r=>`<div class="spsc ${r.cor}"><b>${esc(curto(r.n))}</b><span>${esc(r.res)}</span>${r.cor==="n"&&r.falta&&r.falta.length?`<small>Falta: ${esc(r.falta.join(", "))}</small>`:""}${r.nota?`<small>${esc(r.nota)}</small>`:""}</div>`).join("");
  const eH=(e,on,btn)=>`<div class="spex ${e.r}${on?" on":""}">${btn}<div><b>${esc(e.n)}</b><small>${esc(e.r==="n"?(e.np||"Não muda a conduta agora."):e.p)}</small></div></div>`;
  return `<div class="spscx"><div class="spscT">Escores desta anamnese <span>atualizam a cada clique · os concluídos entram no #A</span></div>${rH||`<div class="spd" style="margin:0">Nenhum escore validado para esta queixa.</div>`}
    ${pe.length||co.length?`<div class="spscT" style="margin-top:8px">Exames <span>"pedir" entra no #P com o porquê · toque em "considerar" para incluir</span></div>`:""}
    ${pe.map(e=>eH(e,true,`<i class="spexi">✓</i>`)).join("")}
    ${co.map(e=>eH(e,!!inc[e.n],`<button class="spexb ${inc[e.n]?"on":""}" data-spexi="${esc(e.n)}">${inc[e.n]?"✓ incluído":"+ incluir"}</button>`)).join("")}
    ${na.length?`<details class="spexna"><summary>Não pedir agora (${na.length})</summary>${na.map(e=>eH(e,false,`<i class="spexi">✗</i>`)).join("")}</details>`:""}</div>`; }

const _anH=spAnH;
spAnH=function(){ const h=comVis(()=>_anH.apply(this,arguments)); const pn=painel(); if(!pn) return h;
  const mk='<div class="spbtns" style="margin-top:8px"><button id="spanLimpa">';
  return h.includes(mk)?h.replace(mk,pn+mk):h; };

// ---------- texto: #A (escores) e #P (exames com o porquê) ----------
function poeNaSecao(txt,sec,rotulo,conteudo){ const re=new RegExp("[ \\t]*"+rotulo+":[^\\n]*\\n?","g"); txt=txt.replace(re,"");
  if(!conteudo) return txt; const ln=rotulo+": "+conteudo;
  if(sec==="#A:"){ const m=txt.match(/IMPRESSÃO DA ANAMNESE:[^\n]*\n?/); if(m){ const e=txt.indexOf(m[0])+m[0].length; const pre=txt.slice(0,e).replace(/\n?$/,"\n"); return pre+ln+"\n"+txt.slice(e); } }
  const k=txt.indexOf(sec); if(k<0) return txt.replace(/\s*$/,"")+"\n\n"+sec+" "+ln;
  const e=k+sec.length, rest=txt.slice(e).replace(/^[ \t]*/,""); return txt.slice(0,e)+" "+ln+(rest.startsWith("\n")?"":"\n")+rest; }
function exameDirigido(){ const p=SP(), a=spAn(), Q=SP_ANAM[a.id]; if(!Q) return; const vis=Q.it.filter(i=>i.nt&&(!i.se||i.se(a.v||{})));
  if(!vis.some(i=>i.t==="o"&&a.v[i.k]!=null)) return;
  const ex=[]; vis.forEach(it=>{ const x=a.v[it.k]; if(x==null) return; if(it.t==="o"){ const o=it.o.find(o=>o[0]===x); if(o&&o[1]&&o[1]!=="—") ex.push(o[1]); } else if(x==="s"&&it.p) ex.push(it.p); else if(x==="n"&&it.n) ex.push(it.n); });
  p.txt=p.txt.replace(/\n?EXAME DIRIGIDO:[^\n]*/g,""); if(!ex.length) return;
  const k=p.txt.indexOf("\n\n#A:"), ln="\nEXAME DIRIGIDO: "+ex.join(", ")+"."; p.txt=k>=0?p.txt.slice(0,k).replace(/\s*$/,"")+ln+p.txt.slice(k):p.txt+ln; }
const _apl=spAnAplica;
spAnAplica=function(){ comVis(()=>_apl.apply(this,arguments)); const p=SP(), a=spAn(); if(!a.id) return;
  try{ exameDirigido();
    const RC=calc(); if(!RC) return; const inc=exIncl();
    const imp=((p.txt.match(/IMPRESSÃO DA ANAMNESE:[^\n]*/)||[""])[0]).toUpperCase();
    const sc=Object.values(RC.rg||{}).filter(r=>r.cor&&r.cor!=="n").map(r=>(curto(r.n)+": "+r.res).toUpperCase()).filter(t=>!imp.includes(t.split(": ").slice(1).join(": ")));
    p.txt=poeNaSecao(p.txt,"#A:","ESCORES E REGRAS",sc.length?sc.join("; ")+".":"");
    const ex=RC.ex.filter(e=>e.r==="p"||(e.r==="c"&&inc[e.n])).map(e=>e.n.toUpperCase()+" ("+primeira(e.p)+")");
    p.txt=poeNaSecao(p.txt,"#P:","EXAMES SOLICITADOS",ex.length?ex.join("; ")+".":"");
  }catch(e){ console.error(e); } };

document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest("[data-spexi]"); if(!b) return; e.preventDefault();
  const inc=exIncl(), n=b.dataset.spexi; inc[n]=!inc[n]; const ta=$("#sptx"); if(ta) SP().txt=ta.value; spAnAplica(); spSalva(); const y=window.scrollY; spRender(); window.scrollTo(0,y); });

const css=document.createElement("style"); css.textContent=`
.spscx{margin:10px 0 4px;padding:10px;border-radius:10px;background:rgba(255,255,255,.035);border:1px solid rgba(255,255,255,.08)}
.spscT{font-weight:700;font-size:13px;margin-bottom:6px}.spscT span{font-weight:400;font-size:11px;opacity:.6;margin-left:6px}
.spsc{display:grid;gap:1px;padding:6px 8px;margin:4px 0;border-radius:8px;border-left:4px solid #64748b;background:rgba(255,255,255,.03);font-size:13px}
.spsc.g{border-left-color:#16a34a}.spsc.y{border-left-color:#f59e0b}.spsc.r{border-left-color:#dc2626}.spsc.n{border-left-color:#64748b;opacity:.85}
.spsc small{opacity:.7;font-size:11.5px}
.spex{display:flex;gap:8px;align-items:flex-start;padding:5px 8px;margin:3px 0;border-radius:8px;font-size:13px;background:rgba(255,255,255,.03)}
.spex>div{display:grid;gap:1px}.spex small{opacity:.75;font-size:11.5px}
.spex.p{border-left:4px solid #16a34a}.spex.c{border-left:4px solid #f59e0b}.spex.n{border-left:4px solid #64748b;opacity:.75}
.spexi{font-style:normal;font-weight:800;min-width:18px;text-align:center}
.spexb{flex:none;background:rgba(245,158,11,.15);border:1px solid #f59e0b;color:inherit;border-radius:999px;padding:3px 9px;font:inherit;font-size:11.5px;font-weight:700;cursor:pointer}
.spexb.on{background:#16a34a;border-color:#16a34a;color:#fff}
.spexna summary{cursor:pointer;font-size:12px;opacity:.7;margin-top:4px}`;
document.head.appendChild(css);
window.spEscores={painel,calc};
})();
