// ===== BLOCO 28 — REVISÃO CRÍTICA LOTE 3 (síncope, PA elevada, febre pediátrica, respiratório pediátrico, gastroenterite pediátrica) — dez/2026 =====
(function(){
const Y=(por,s,n,hs,hn)=>({por,s:s||"—",n:n||"—",hs:hs||{},hn:hn||{}});
const FEMI=it=>Object.assign(it,{sx:"F"});
function ins(q,depois,it,w){ const Q=SP_ANAM[q], R=SP_RAC[q]; if(!Q||!R||Q.it.some(i=>i.k===it.k)) return; const i=Q.it.findIndex(x=>x.k===depois); if(i<0) Q.it.push(it); else Q.it.splice(i+1,0,it); R.w[it.k]=w; }
const H=(q,k,h)=>{ const R=SP_RAC[q]; if(R&&!R.H[k]) R.H[k]=h; };
const wrapDm=(q,f)=>{ const R=SP_RAC[q]; if(!R) return; const o=R.dm; R.dm=function(x,add,al){ if(o) o.call(this,x,add,al); f(x,add,al); }; };
const exAdd=(q,e)=>{ const R=SP_RAC[q]; if(R&&!R.ex.some(x=>x[0]===e[0])) R.ex.push(e); };
const peso=(q,k,hs,por)=>{ const w=SP_RAC[q]&&SP_RAC[q].w[k]; if(w){ w.hs=Object.assign({},w.hs,hs); if(por) w.por=(w.por||"")+" "+por; } };

// ---- SÍNCOPE ----
peso("sincope","icc",{car:2},"IC conhecida = síncope cardíaca de alto risco (C do CHESS).");
peso("sincope","ecg",{car:3},"ECG alterado é o preditor isolado mais forte de evento grave.");
peso("sincope","ht",{hem:3},"Ht < 30% sugere sangramento oculto.");
H("sincope","ect",["Gravidez ectópica rota",0,1,"F"]);
ins("sincope","san",FEMI(AY("atr","Atraso menstrual ou possível gestação?","ATRASO MENSTRUAL (DUM ___)","ATRASO MENSTRUAL","h")),
  Y("Síncope em mulher em idade fértil: ectópica rota até prova em contrário (β-hCG em todas).","β-hCG; POCUS (líquido livre).","—",{ect:5}));
exAdd("sincope",["β-hCG",(c,v,x)=>x.sx==="M"||(x.id!=null&&(x.id<10||x.id>55))?null:"p","Mulher em idade fértil: excluir ectópica.","","ACEP 2017 (síncope)"]);
exAdd("sincope",["Glicemia capilar",()=>"p","Hipoglicemia mimetiza síncope (na verdade não é síncope).","","—"]);
(function(){ const R=SP_RAC.sincope; if(!R) return; const o=SP_REG.SFSR; if(!R._n){ R._n=1; } })();
const SF0=SP_REG.SFSR; SP_REG.SFSR=(v,x)=>{ const r=SF0(v,x); if(r) r.nota="Em validações externas a sensibilidade foi menor (~87%): não usar sozinha. A Canadian Syncope Risk Score (Thiruganasambandamoorthy 2016) é alternativa validada."; return r; };

// ---- PA ELEVADA ----
(function(){ const it=SP_ANAM.pa&&SP_ANAM.pa.it.find(i=>i.k==="ges"); if(it){ it.sx="F"; it.q="Gestante > 20 semanas ou puérpera?"; } })();
ins("pa","ade",AY("coc","Cocaína, anfetamina ou descongestionante?","USO DE ___ (SIMPATOMIMÉTICO)","SIMPATOMIMÉTICO","h"),Y("Crise adrenérgica: benzodiazepínico; evitar betabloqueador isolado.","—","—",{emer:1}));
wrapDm("pa",(x,add,al)=>{ const V=x.V||{}, v=x.v;
  if(v.ges==="s"&&((V.pas!=null&&V.pas>=140)||(V.pad!=null&&V.pad>=90))){ add("pre",3,"gestante com PA ≥ 140/90");
    al.push((V.pas>=160||V.pad>=110)?"Gestante com PA ≥ 160/110 = pré-eclâmpsia grave: anti-hipertensivo em 30–60 min (hidralazina EV ou nifedipino VO), sulfato de magnésio e obstetrícia (MS/FEBRASGO).":"Gestante com PA ≥ 140/90: pré-eclâmpsia até prova em contrário — proteinúria, plaquetas, TGO/TGP, creatinina e sintomas de gravidade."); }
  if(V.pas!=null&&V.pas>=180&&!["cef","dor","disp","neu","vis","oli"].some(k=>v[k]==="s")) al.push("PA ≥ 180/110 sem sintomas de órgão-alvo: NÃO reduzir rápido (risco de isquemia) — repouso, analgesia se dor, ajustar/retomar medicação oral (SBC 2020)."); });

// ---- FEBRE PEDIÁTRICA ----
ins("pfebre","man",AY("kaw","Olhos vermelhos sem secreção, lábios rachados, mãos/pés inchados ou gânglio grande no pescoço?","HIPEREMIA CONJUNTIVAL NÃO EXSUDATIVA/ALTERAÇÕES LABIAIS/EDEMA DE EXTREMIDADES/LINFONODOMEGALIA CERVICAL"),
  Y("Febre ≥ 5 dias + esses sinais = Kawasaki (aneurisma coronariano se não tratar com imunoglobulina em até 10 dias) (AHA 2017).","Encaminhar para internação/pediatria.","—",{kaw:4}));
ins("pfebre","pet",Object.assign(EXF("rig","Rigidez de nuca ou fontanela abaulada?","RIGIDEZ DE NUCA/FONTANELA ABAULADA","SEM RIGIDEZ DE NUCA, FONTANELA NORMOTENSA"),{}),Y("Sinal meníngeo: meningite (no lactente pode faltar — irritabilidade paradoxal/fontanela).","Hemocultura, LCR e ceftriaxona.","—",{ibg:5}));
ins("pfebre","man",AY("alar","Dor abdominal intensa, vômitos persistentes, sangramento ou sonolência?","SINAIS DE ALARME (___)"),
  Y("Sinais de alarme da dengue (MS 2024): grupo C — hidratação EV e internação.","Ht seriado, hidratação EV.","—",{den:2,ibg:1}));
exAdd("pfebre",["Hemocultura e punção lombar",(c)=>c.ibg>=4?"p":null,"Suspeita de infecção bacteriana grave (antibiótico sem atrasar).","","NICE NG143; SBP"]);
exAdd("pfebre",["Hemograma, plaquetas, Ht",(c)=>c.den>=3?"p":null,"Dengue com sinal de alarme: hemoconcentração e plaquetopenia.","","MS — Dengue 2024"]);

// ---- RESPIRATÓRIO PEDIÁTRICO ----
H("presp","epi",["Epiglotite / abscesso retrofaríngeo",0,1]);
ins("presp","eng",AY("bab","Baba, voz abafada, posição de tripé ou aspecto toxêmico?","SIALORREIA/VOZ ABAFADA/POSIÇÃO EM TRIPÉ/ASPECTO TOXÊMICO"),
  Y("Epiglotite/abscesso: NÃO examinar a orofaringe nem deitar a criança — manter com o responsável, O₂ sem agitar e acionar via aérea avançada.","Via aérea em ambiente controlado.","—",{epi:6,crupe:-1}));
wrapDm("presp",(x,add,al)=>{ const V=x.V||{}, v=x.v;
  if(v.gem==="s") al.push("Gemência, cianose ou apneia = gravidade: O₂, monitorização e regulação para leito.");
  if(V.sat!=null&&V.sat<92) al.push("SpO₂ < 92%: oxigênio e internação (bronquiolite: alvo ≥ 90–92%) (AAP 2014; SBP).");
  if(V.fr!=null&&x.id!=null){ const lim=x.id<1/6?60:x.id<1?50:x.id<5?40:null; if(lim&&V.fr>=lim) al.push(`Taquipneia para a idade (OMS: ≥ ${lim} irpm): favorece pneumonia/desconforto.`); } });
peso("presp","gem",{pnm:1},"Gemência/cianose/apneia = sinal de gravidade (OMS).");
exAdd("presp",["Oximetria e regulação de leito",(c,v)=>v.gem==="s"||c.epi>=3?"p":null,"Sinal de gravidade respiratória.","","OMS/AIDPI"]);

// ---- GASTROENTERITE PEDIÁTRICA ----
ins("pgeca","let",AY("cad","Muita urina, sede intensa ou perda de peso antes dos vômitos?","POLIÚRIA/POLIDIPSIA/PERDA PONDERAL PRÉVIAS"),
  Y("Vômitos + poliúria/polidipsia = cetoacidose diabética (abertura de DM1) — muito confundida com gastroenterite.","HGT e cetonas.","—",{sist:4}));
H("pgeca","shu",["Síndrome hemolítico-urêmica",0,1]);
ins("pgeca","san",AY("shu","Palidez, manchas roxas ou urina muito pouca após diarreia com sangue?","PALIDEZ/PETÉQUIAS/OLIGÚRIA APÓS DIARREIA SANGUINOLENTA"),
  Y("Diarreia sanguinolenta seguida de palidez/oligúria = SHU: hemograma, plaquetas, creatinina; evitar antimotilidade.","Hemograma, creatinina, EAS; internação.","—",{shu:6}));
H("pgeca","apd",["Apendicite",0,1]);
peso("pgeca","abd",{apd:2},"Dor abdominal intensa com vômitos: apendicite e invaginação.");
exAdd("pgeca",["Hemograma, plaquetas, creatinina",(c)=>c.shu>=3?"p":null,"Suspeita de SHU.","","—"]);
(function(){ const e=SP_RAC.pgeca&&SP_RAC.pgeca.ex.find(x=>/^Glicemia capilar/.test(x[0])); if(e){ const o=e[1]; e[1]=(c,v,x,rg)=>c.sist>=2?"p":o(c,v,x,rg); e[2]="Hipoglicemia (desidratação) e CAD (vômitos com poliúria)."; } })();
})();
