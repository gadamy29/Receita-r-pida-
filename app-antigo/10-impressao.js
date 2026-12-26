// ===== BLOCO 9 — IMPRESSÃO CLÍNICA AUTOMÁTICA (a anamnese conclui sozinha) (dez/2026) =====
const SP_SIN = (function(){
const S=(v,k)=>v[k]==="s", N=(v,k)=>v[k]==="n", U=(v,k)=>v[k]==null;
const H=(val,arr)=>Array.isArray(val)?val.some(x=>arr.includes(x)):arr.includes(val);
const lista=a=>a.length<=1?a.join(""):a.slice(0,-1).join(", ")+" E "+a[a.length-1];
const loa=(v,itens)=>{ const pos=itens.filter(([k])=>S(v,k)).map(i=>i[1]), falta=itens.filter(([k])=>U(v,k)).map(i=>i[1]); return {pos,falta}; };
return {
 torax(v,x){ const L=[];
  // Diamond-Forrester / ACC-AHA 2021: 1) retroesternal em aperto/peso 2) desencadeada por esforço/estresse 3) alívio com repouso/nitrato
  const c1=H(v.loc,["retroesternal","precordial"])&&H(v.car,["aperto","peso","queimação"]);
  const c2=H(v.fat,["esforço"]);
  const c3=S(v,"ali");
  const n=[c1,c2,c3].filter(Boolean).length;
  const favor=[]; { const ir=[].concat(v.irr||[]).filter(z=>["braço E","braço D","mandíbula","pescoço"].includes(z)); if(ir.length) favor.push("IRRADIAÇÃO PARA "+ir.map(z=>({"braço E":"BRAÇO ESQUERDO","braço D":"BRAÇO DIREITO"})[z]||z.toUpperCase()).join("/")); } if(S(v,"sud")) favor.push("SUDORESE"); if(S(v,"nau")) favor.push("NÁUSEAS"); if(S(v,"disp")) favor.push("DISPNEIA");
  const contra=[]; if(H(v.car,["pontada"])) contra.push("DOR EM PONTADA"); if(H(v.fat,["respirar"])) contra.push("PIORA À RESPIRAÇÃO"); if(H(v.fat,["movimento"])) contra.push("PIORA AO MOVIMENTO"); if(S(v,"repro")) contra.push("REPRODUTÍVEL À PALPAÇÃO");
  if(v.loc==null&&v.car==null&&v.fat==null) return L;
  let cls;
  if(n>=2&&contra.length===0 || (n>=1&&favor.length>=2&&contra.length===0)) cls="DOR TORÁCICA COM CARACTERÍSTICAS ISQUÊMICAS"+(n===3?" (ANGINA TÍPICA)":"");
  else if(n===1||favor.length) cls="DOR TORÁCICA POSSIVELMENTE ISQUÊMICA";
  else cls="DOR TORÁCICA SEM CARACTERÍSTICAS ISQUÊMICAS (NÃO ANGINOSA)";
  L.push(cls+(favor.length?` — A FAVOR: ${lista(favor)}`:"")+(contra.length?` — CONTRA: ${lista(contra)}`:"")+". NÃO DISPENSA ECG E TROPONINA");
  if(H(v.car,["lancinante"])||H(v.irr,["dorso"])) L.push("CARACTERÍSTICAS QUE EXIGEM AFASTAR DISSECÇÃO DE AORTA");
  if(S(v,"tvp")||S(v,"tep")||S(v,"hemo")) L.push("RISCO PARA TEP A ESTRATIFICAR (WELLS/PERC)");
  if(H(v.fat,["respirar"])&&S(v,"feb")) L.push("DOR PLEURÍTICA COM FEBRE: PENSAR EM PNEUMONIA/PLEURITE");
  return L; },
 pa(v,x){ const L=[], V=x.V||{};
  const r=loa(v,[["dor","DOR TORÁCICA"],["disp","DISPNEIA"],["neu","DÉFICIT/CONFUSÃO"],["vis","ALTERAÇÃO VISUAL"],["oli","OLIGÚRIA"]]);
  const pa=V.pas!=null?` (PA ${V.pas}${V.pad!=null?"/"+V.pad:""} MMHG)`:"";
  if(r.pos.length) L.push(`COM SINTOMAS DE LESÃO AGUDA DE ÓRGÃO-ALVO: ${lista(r.pos)}${pa} — EMERGÊNCIA HIPERTENSIVA ATÉ PROVA EM CONTRÁRIO`);
  else if(!r.falta.length) L.push(`SEM SINAIS OU SINTOMAS DE LESÃO AGUDA DE ÓRGÃO-ALVO${pa} — ELEVAÇÃO TENSIONAL SEM LOA (URGÊNCIA HIPERTENSIVA/HAS NÃO CONTROLADA)`);
  else L.push(`LESÃO DE ÓRGÃO-ALVO: AVALIAÇÃO INCOMPLETA (FALTA PERGUNTAR: ${lista(r.falta)})`);
  if(S(v,"ans")) L.push("POSSÍVEL ELEVAÇÃO REATIVA A DOR/ANSIEDADE: REAVALIAR APÓS CONTROLE");
  if(N(v,"ade")||S(v,"ade")===false) {}
  if(S(v,"ges")) L.push("GESTANTE: AFASTAR PRÉ-ECLÂMPSIA");
  return L; },
 abd(v,x){ const L=[];
  if(S(v,"blu")||S(v,"dist")) L.push("COM SINAIS DE IRRITAÇÃO PERITONEAL — ABDOME AGUDO CIRÚRGICO A AFASTAR");
  else if(N(v,"blu")) L.push("SEM SINAIS DE IRRITAÇÃO PERITONEAL");
  if(v.loc==="FID"&&S(v,"migr")) L.push("DOR MIGRATÓRIA PARA FID: SUSPEITA DE APENDICITE");
  if(v.loc==="HCD"&&(S(v,"gord")||S(v,"feb"))) L.push("DOR EM HCD"+(S(v,"feb")?" COM FEBRE":"")+": PENSAR EM COLECISTITE"+(S(v,"ict")?"/COLANGITE (ICTERÍCIA)":""));
  if(v.car==="em faixa") L.push("DOR EM FAIXA: PENSAR EM PANCREATITE (LIPASE)");
  if(S(v,"desp")) L.push("DOR DESPROPORCIONAL AO EXAME: AFASTAR ISQUEMIA MESENTÉRICA");
  if(S(v,"par")||S(v,"her")) L.push("SINAIS DE OBSTRUÇÃO INTESTINAL/HÉRNIA ENCARCERADA");
  if(S(v,"atr")) L.push("ATRASO MENSTRUAL: AFASTAR GESTAÇÃO ECTÓPICA (β-HCG)");
  return L; },
 disp(v,x){ const L=[], V=x.V||{};
  if(V.sat!=null) L.push(V.sat<90?`HIPOXEMIA (SPO₂ ${V.sat}%) — INSUFICIÊNCIA RESPIRATÓRIA`:V.sat<94?`SPO₂ ${V.sat}% — HIPOXEMIA LEVE`:`SEM HIPOXEMIA (SPO₂ ${V.sat}%)`);
  if(S(v,"ort")||S(v,"ede")||S(v,"crepb")||S(v,"tj")) L.push("SINAIS DE CONGESTÃO: PENSAR EM IC DESCOMPENSADA/EAP");
  if(S(v,"sib")||S(v,"sibx")) L.push("BRONCOESPASMO PRESENTE (ASMA/DPOC/ANAFILAXIA)");
  if(S(v,"feb")&&(S(v,"crepf")||v.tos==="produtiva")) L.push("QUADRO INFECCIOSO RESPIRATÓRIO: PENSAR EM PNEUMONIA (CURB-65)");
  if(v.ini==="súbito"&&(S(v,"dor")||S(v,"tvp")||S(v,"hemo"))) L.push("DISPNEIA SÚBITA COM DOR/TVP/HEMOPTISE: AFASTAR TEP");
  if(S(v,"urt")||S(v,"estr")) L.push("SINAIS DE ANAFILAXIA/OBSTRUÇÃO ALTA: ADRENALINA IM");
  return L; },
 cef(v,x){ const L=[];
  const alarme=[]; if(v.ini==="súbito"||v.int==="pior da vida") alarme.push("INÍCIO SÚBITO/PIOR DA VIDA"); if(S(v,"feb")&&(S(v,"rig")||S(v,"flex")||S(v,"kern"))) alarme.push("FEBRE COM RIGIDEZ DE NUCA"); if(S(v,"def")||S(v,"foc")) alarme.push("DÉFICIT FOCAL"); if(S(v,"papi")) alarme.push("PAPILEDEMA"); if(S(v,"tra")) alarme.push("TRAUMA"); if(S(v,"imu")) alarme.push("IMUNOSSUPRESSÃO"); if(S(v,"ges")) alarme.push("GESTAÇÃO/PUERPÉRIO"); if(S(v,"esf")) alarme.push("DESENCADEADA POR ESFORÇO"); if(S(v,"sinc")) alarme.push("SÍNCOPE");
  if(alarme.length) L.push(`CEFALEIA COM SINAIS DE ALARME (SNOOP): ${lista(alarme)} — CEFALEIA SECUNDÁRIA A AFASTAR`);
  else if(v.ini||v.car) { const prim=S(v,"hab")?"PADRÃO SEMELHANTE ÀS CRISES HABITUAIS":"";
   const enx=(v.car==="pulsátil"&&(S(v,"nau")||S(v,"foto")))?"CARACTERÍSTICAS DE ENXAQUECA"+(S(v,"aura")?" COM AURA":""):(v.car==="pressão"?"CARACTERÍSTICAS DE CEFALEIA TENSIONAL":"");
   L.push(["SEM SINAIS DE ALARME", enx, prim].filter(Boolean).join(" — ")); }
  return L; },
 tont(v,x){ const L=[];
  if(v.tip==="pré-síncope") L.push("TONTURA DO TIPO PRÉ-SÍNCOPE: INVESTIGAR CAUSA CARDIOVASCULAR/HIPOVOLEMIA");
  else if(v.tip==="desequilíbrio") L.push("DESEQUILÍBRIO: REVER MEDICAÇÕES, NEUROPATIA E CAUSA CENTRAL");
  else if(v.pad==="posicional") L.push("VERTIGEM POSICIONAL EPISÓDICA: SUGESTIVA DE VPPB (CONFIRMAR COM DIX-HALLPIKE)");
  else if(v.pad==="contínua") L.push("SÍNDROME VESTIBULAR AGUDA (VERTIGEM CONTÍNUA): APLICAR HINTS");
  if(S(v,"neu")||S(v,"cef")) L.push("SINAIS DE ALERTA PARA AVC DE FOSSA POSTERIOR");
  return L; },
 deficit(v,x){ const L=[];
  if(v.evo==="melhorou") L.push("DÉFICIT TRANSITÓRIO JÁ RESOLVIDO: AIT (CALCULAR ABCD²)");
  else if(v.evo==="persiste") L.push("DÉFICIT NEUROLÓGICO PERSISTENTE: AVC ATÉ PROVA EM CONTRÁRIO");
  if(v.ini==="< 4,5 h"&&v.evo==="persiste") L.push("DENTRO DA JANELA DE TROMBÓLISE (< 4,5 H): ACIONAR PROTOCOLO AVC");
  if(S(v,"glic")) L.push("GLICEMIA ALTERADA: EXCLUIR MIMETIZADOR ANTES DE CONCLUIR AVC");
  return L; },
 tce(v,x){ const L=[];
  if(S(v,"aco")) L.push("TCE EM USO DE ANTICOAGULANTE: TC DE CRÂNIO INDICADA");
  return L; },
 febre(v,x){ const L=[];
  const alarme=[]; if(S(v,"conf")) alarme.push("CONFUSÃO"); if(S(v,"pet")) alarme.push("PETÉQUIAS"); if(S(v,"rigx")) alarme.push("RIGIDEZ DE NUCA"); if(S(v,"alar")) alarme.push("SINAIS DE ALARME");
  if(alarme.length) L.push(`FEBRE COM SINAIS DE GRAVIDADE: ${lista(alarme)}`);
  const foco=[]; if(S(v,"tos")||S(v,"crep")) foco.push("RESPIRATÓRIO"); if(S(v,"gar")||S(v,"amig")) foco.push("OROFARINGE"); if(S(v,"uri")||S(v,"gio")) foco.push("URINÁRIO"); if(S(v,"diar")) foco.push("GASTROINTESTINAL"); if(S(v,"pel")||S(v,"cel")) foco.push("PELE");
  L.push(foco.length?`FOCO PROVÁVEL: ${lista(foco)}`:"FEBRE SEM FOCO DEFINIDO NA ANAMNESE");
  return L; },
 uro(v,x){ const L=[];
  if(S(v,"feb")&&(S(v,"lom")||v.qx==="dor lombar")) L.push("ITU ALTA (PIELONEFRITE) PROVÁVEL");
  else if(v.qx==="disúria"&&N(v,"feb")&&N(v,"corr")&&!S(v,"comp")&&!S(v,"ges")) L.push("CISTITE NÃO COMPLICADA PROVÁVEL");
  else if(v.qx==="disúria"&&(S(v,"comp")||S(v,"ges")||x.sx==="M")) L.push("ITU COMPLICADA (GESTANTE/HOMEM/COMORBIDADE): UROCULTURA");
  if(v.qx==="cólica lombar") L.push(S(v,"feb")||S(v,"anu")?"CÓLICA RENAL COMPLICADA (FEBRE/ANÚRIA): DESOBSTRUÇÃO URGENTE":"CÓLICA RENAL SEM SINAIS DE COMPLICAÇÃO");
  if(S(v,"corr")) L.push("CORRIMENTO: CONSIDERAR VAGINITE/IST");
  return L; },
 lomb(v,x){ const L=[], bv=[];
  if(S(v,"cau")) bv.push("SÍNDROME DA CAUDA EQUINA"); if(S(v,"feb")) bv.push("FEBRE"); if(S(v,"pes")) bv.push("PERDA DE PESO"); if(S(v,"can")) bv.push("CÂNCER PRÉVIO"); if(S(v,"ost")) bv.push("OSTEOPOROSE/CORTICOIDE"); if(S(v,"fra")) bv.push("DÉFICIT MOTOR"); if(v.ini==="após trauma") bv.push("TRAUMA");
  if(bv.length) L.push(`LOMBALGIA COM BANDEIRAS VERMELHAS: ${lista(bv)}`);
  else if(v.ini) L.push((v.irr==="abaixo do joelho"?"LOMBOCIATALGIA (RADICULOPATIA PROVÁVEL)":"LOMBALGIA MECÂNICA")+" SEM BANDEIRAS VERMELHAS — SEM INDICAÇÃO DE IMAGEM");
  return L; },
 membro(v,x){ const L=[];
  if(S(v,"desp")) L.push("DOR DESPROPORCIONAL: AFASTAR SÍNDROME COMPARTIMENTAL");
  if(S(v,"def")) L.push("DEFORMIDADE: FRATURA/LUXAÇÃO PROVÁVEL");
  if(S(v,"fer")&&S(v,"def")) L.push("POSSÍVEL FRATURA EXPOSTA");
  if(S(v,"dorm")) L.push("ALTERAÇÃO NEUROVASCULAR DISTAL");
  if(["tornozelo","pé","joelho"].includes(v.seg)) L.push(S(v,"apo")||S(v,"def")?"REGRA DE OTTAWA POSITIVA: RX INDICADO":(N(v,"apo")&&N(v,"def")?"SEM CRITÉRIO DE OTTAWA PELA ANAMNESE (CONFIRMAR PALPAÇÃO ÓSSEA)":""));
  return L.filter(Boolean); },
 sincope(v,x){ const L=[];
  const card=S(v,"palp")||S(v,"dor")||S(v,"car")||v.cir==="esforço"||v.cir==="deitado"||N(v,"pro");
  if(card) L.push("SÍNCOPE COM CARACTERÍSTICAS DE ALTO RISCO (CARDÍACA A AFASTAR): ECG E MONITORIZAÇÃO");
  else if(["em pé","calor","dor","emoção","tosse","micção"].includes(v.cir)&&S(v,"pro")) L.push("SÍNCOPE DE PROVÁVEL ORIGEM REFLEXA (VASOVAGAL/SITUACIONAL)");
  else if(v.cir==="ao levantar") L.push("SÍNCOPE POR PROVÁVEL HIPOTENSÃO ORTOSTÁTICA");
  if(S(v,"san")) L.push("SANGRAMENTO ASSOCIADO: HIPOVOLEMIA A AFASTAR");
  if(S(v,"aba")) L.push("ABALOS: DIFERENCIAR DE CRISE CONVULSIVA");
  return L; },
 palp(v,x){ const L=[];
  if(S(v,"hip")||S(v,"sin")||S(v,"dor")) L.push("PALPITAÇÃO COM SINAIS DE INSTABILIDADE/ALTO RISCO");
  if(v.rit==="irregular"||S(v,"irr")) L.push("RITMO IRREGULAR: FA/FLUTTER PROVÁVEL (CONFIRMAR NO ECG)");
  else if(v.ini==="súbito"&&v.rit==="regular") L.push("TAQUICARDIA REGULAR DE INÍCIO SÚBITO: TSV PROVÁVEL");
  else if(v.rit==="falhas") L.push("SENSAÇÃO DE FALHAS: EXTRASSÍSTOLES PROVÁVEIS");
  return L; },
 olho(v,x){ const L=[];
  const alarme=[]; if(S(v,"dor")) alarme.push("DOR"); if(S(v,"vis")) alarme.push("BAIXA VISUAL"); if(S(v,"fot")) alarme.push("FOTOFOBIA"); if(S(v,"cil")) alarme.push("HIPEREMIA PERILÍMBICA"); if(S(v,"pup")) alarme.push("PUPILA/CÓRNEA ALTERADA");
  if(S(v,"hal")) L.push("QUADRO SUGESTIVO DE GLAUCOMA AGUDO: URGÊNCIA OFTALMOLÓGICA");
  else if(alarme.length) L.push(`OLHO VERMELHO COM SINAIS DE ALARME: ${lista(alarme)} — AVALIAÇÃO OFTALMOLÓGICA`);
  else if(S(v,"sec")||S(v,"pru")) L.push("OLHO VERMELHO SEM SINAIS DE ALARME: CONJUNTIVITE PROVÁVEL");
  return L; },
 diar(v,x){ const L=[];
  if(S(v,"muc")||S(v,"ton")||S(v,"ace")) L.push("COM DESIDRATAÇÃO CLINICAMENTE SIGNIFICATIVA");
  else if(N(v,"muc")) L.push("SEM SINAIS DE DESIDRATAÇÃO SIGNIFICATIVA");
  if(S(v,"san")) L.push("DIARREIA COM SANGUE (DISENTERIA)");
  if(S(v,"per")||S(v,"dor")) L.push("DOR ABDOMINAL ATÍPICA PARA GASTROENTERITE: AFASTAR ABDOME AGUDO");
  if(v.qx==="vômitos") L.push("VÔMITOS ISOLADOS: INVESTIGAR CAUSA EXTRAINTESTINAL");
  return L; },
 pele(v,x){ const L=[];
  if(S(v,"res")&&(S(v,"gat")||v.tip==="placas que coçam"||S(v,"lab"))) L.push("CRITÉRIOS CLÍNICOS DE ANAFILAXIA: ADRENALINA IM");
  if(S(v,"muc")) L.push("ACOMETIMENTO MUCOSO/DESCOLAMENTO: AFASTAR STEVENS-JOHNSON/NET");
  if(S(v,"crep")) L.push("SINAIS DE INFECÇÃO NECROTIZANTE: URGÊNCIA CIRÚRGICA");
  if(S(v,"flu")) L.push("ABSCESSO COM FLUTUAÇÃO: DRENAGEM INDICADA");
  if(S(v,"lab")&&S(v,"ieca")&&v.tip!=="placas que coçam") L.push("ANGIOEDEMA SEM URTICÁRIA EM USO DE IECA: PROVÁVEL ANGIOEDEMA BRADICINÉRGICO");
  return L; },
 garg(v,x){ const L=[];
  if(S(v,"tri")||S(v,"abau")) L.push("SINAIS DE ABSCESSO PERIAMIGDALIANO/CERVICAL PROFUNDO");
  if(S(v,"ede")||S(v,"ret")) L.push("SINAIS DE COMPLICAÇÃO (CELULITE ORBITÁRIA/MASTOIDITE)");
  if(v.qx==="garganta"){ const id=x.id; let m=0; if(S(v,"feb")) m++; if(N(v,"tos")) m++; if(S(v,"exs")) m++; if(S(v,"lin")) m++; if(id!=null){ if(id<15) m++; else if(id>=45) m--; }
   const comp=["feb","tos","exs","lin"].every(k=>!U(v,k));
   L.push(`MCISAAC ${m}${comp?"":" (INCOMPLETO)"} — ${m<=1?"FARINGITE VIRAL PROVÁVEL, SEM ANTIBIÓTICO":m>=4?"PROBABILIDADE ALTA DE ESTREPTOCOCO":"TESTE RÁPIDO SE DISPONÍVEL"}`); }
  if(v.qx==="ouvido") L.push(S(v,"tim")?"OTITE MÉDIA AGUDA (MEMBRANA ABAULADA)":"SEM CRITÉRIO OTOSCÓPICO DE OMA");
  if(v.qx==="coriza/tosse"&&N(v,"bif")) L.push("RESFRIADO COMUM/IVAS VIRAL: SEM ANTIBIÓTICO");
  if(v.qx==="face/nariz") L.push(S(v,"bif")||v.dur==="> 14 d"?"RINOSSINUSITE BACTERIANA PROVÁVEL":"RINOSSINUSITE VIRAL PROVÁVEL");
  return L; },
 // pediatria
 pfebre(v,x){ const L=[];
  const alarme=[]; if(N(v,"ati")) alarme.push("PROSTRAÇÃO ENTRE OS PICOS"); if(N(v,"ace")) alarme.push("RECUSA DE LÍQUIDOS"); if(N(v,"diu")) alarme.push("REDUÇÃO DA DIURESE"); if(S(v,"pet")) alarme.push("PETÉQUIAS"); if(S(v,"con")) alarme.push("CONVULSÃO/SONOLÊNCIA");
  L.push(alarme.length?`FEBRE COM SINAIS DE ALERTA: ${lista(alarme)}`:(S(v,"ati")?"CRIANÇA ATIVA ENTRE OS PICOS, SEM SINAIS DE ALERTA NA ANAMNESE":""));
  const foco=[]; if(S(v,"tos")) foco.push("RESPIRATÓRIO"); if(S(v,"oto")) foco.push("OUVIDO"); if(S(v,"gar")) foco.push("OROFARINGE"); if(S(v,"diar")) foco.push("GASTROINTESTINAL"); if(S(v,"man")) foco.push("EXANTEMA");
  L.push(foco.length?`FOCO PROVÁVEL: ${lista(foco)}`:"FEBRE SEM FOCO NA ANAMNESE: AVALIAR EAS CONFORME IDADE");
  if(["5 d","7 d","> 14 d"].includes(v.dur)) L.push("FEBRE ≥ 5 DIAS: AVALIAR CRITÉRIOS DE KAWASAKI");
  return L.filter(Boolean); },
 presp(v,x){ const L=[];
  if(S(v,"gem")||S(v,"can")) L.push("COM SINAIS DE DESCONFORTO RESPIRATÓRIO"+(S(v,"gem")?" (GEMÊNCIA/CIANOSE)":""));
  else if(N(v,"can")) L.push("SEM SINAIS DE DESCONFORTO RESPIRATÓRIO");
  if(v.tip==="rouca") L.push("TOSSE ROUCA: LARINGITE (CRUPE)");
  if(S(v,"chi")&&S(v,"pri")) L.push("PRIMEIRO EPISÓDIO DE SIBILÂNCIA: BRONQUIOLITE PROVÁVEL");
  else if(S(v,"chi")&&(S(v,"asm")||N(v,"pri"))) L.push("SIBILÂNCIA RECORRENTE: CRISE DE ASMA");
  if(S(v,"eng")) L.push("HISTÓRIA DE ENGASGO: AFASTAR CORPO ESTRANHO");
  if(v.tip==="em crises") L.push("TOSSE EM CRISES: SUSPEITA DE COQUELUCHE");
  return L; },
 pgeca(v,x){ const L=[];
  if(S(v,"let")) L.push("DESIDRATAÇÃO GRAVE (LETARGIA) — PLANO C");
  else if(S(v,"sed")||N(v,"diu")||N(v,"ace")) L.push("COM SINAIS DE DESIDRATAÇÃO — PLANO B (TRO SUPERVISIONADA)");
  else if(S(v,"ace")&&S(v,"diu")) L.push("SEM SINAIS DE DESIDRATAÇÃO NA ANAMNESE — PLANO A");
  if(S(v,"ver")||S(v,"cri")||S(v,"abd")) L.push("SINAIS ATÍPICOS PARA GASTROENTERITE: AFASTAR OBSTRUÇÃO/INVAGINAÇÃO");
  if(S(v,"san")) L.push("DIARREIA COM SANGUE (DISENTERIA)");
  return L; },
 pouvido(v,x){ const L=[];
  if(S(v,"ret")) L.push("SINAIS DE MASTOIDITE");
  if(S(v,"f39")) L.push("OMA COM CRITÉRIO DE GRAVIDADE (FEBRE ≥ 39 °C/OTALGIA INTENSA): ANTIBIÓTICO IMEDIATO");
  if(S(v,"amo")) L.push("AMOXICILINA RECENTE: USAR AMOXICILINA + CLAVULANATO");
  return L; },
 pgarg(v,x){ const L=[];
  if(S(v,"bab")) L.push("SINAIS DE OBSTRUÇÃO DE VIA AÉREA (EPIGLOTITE?) — NÃO EXAMINAR OROFARINGE");
  if(S(v,"tri")) L.push("SINAIS DE ABSCESSO PERIAMIGDALIANO/RETROFARÍNGEO");
  if(S(v,"man")) L.push("EXANTEMA ÁSPERO: ESCARLATINA");
  if(S(v,"tos")||S(v,"fer")) L.push("SINAIS DE ETIOLOGIA VIRAL: SEM ANTIBIÓTICO");
  return L; },
 ptce(v,x){ const L=[];
  const alto=[]; if(S(v,"son")) alto.push("ALTERAÇÃO DO COMPORTAMENTO/SONOLÊNCIA"); if(S(v,"conv")) alto.push("CONVULSÃO");
  const med=[]; if(S(v,"pc")) med.push("PERDA DE CONSCIÊNCIA"); if(S(v,"vom")) med.push("VÔMITOS"); if(S(v,"cef")) med.push("CEFALEIA INTENSA"); if(S(v,"hem")) med.push("HEMATOMA DE COURO CABELUDO"); if(["queda de altura","atropelamento"].includes(v.mec)) med.push("MECANISMO GRAVE");
  if(alto.length) L.push(`PECARN ALTO RISCO: ${lista(alto)} — TC DE CRÂNIO`);
  else if(med.length) L.push(`PECARN RISCO INTERMEDIÁRIO: ${lista(med)} — OBSERVAÇÃO 4–6 H OU TC`);
  else if(N(v,"son")&&N(v,"pc")&&N(v,"vom")) L.push("PECARN BAIXO RISCO PELA ANAMNESE (CONFIRMAR GLASGOW 15 E EXAME) — SEM TC");
  return L; },
 pconv(v,x){ const L=[];
  if(N(v,"feb")) { L.push("CRISE CONVULSIVA AFEBRIL: INVESTIGAR EPILEPSIA/CAUSA ESTRUTURAL/METABÓLICA"); return L; }
  if(S(v,"men")) L.push("SINAIS DE MENINGITE: PUNÇÃO LOMBAR/ANTIBIÓTICO");
  const comp=[]; if(v.tip==="focal") comp.push("FOCAL"); if(v.tem==="> 15 min") comp.push("> 15 MIN"); if(v.num==="repetida") comp.push("RECORRENTE EM 24 H"); if(N(v,"rec")) comp.push("SEM RECUPERAÇÃO COMPLETA");
  if(S(v,"feb")) L.push(comp.length?`CONVULSÃO FEBRIL COMPLEXA (${lista(comp)})`:(v.tip&&v.tem&&v.num?"CONVULSÃO FEBRIL SIMPLES":"CONVULSÃO FEBRIL — COMPLETAR TIPO, DURAÇÃO E RECORRÊNCIA"));
  return L; },
 pexant(v,x){ const L=[];
  if(v.tip==="roxas que não somem") L.push("EXANTEMA PETEQUIAL/PURPÚRICO FEBRIL: MENINGOCOCCEMIA ATÉ PROVA EM CONTRÁRIO");
  if(S(v,"muc")) L.push("ACOMETIMENTO MUCOSO: AFASTAR STEVENS-JOHNSON");
  if(S(v,"f5")||S(v,"kaw")) L.push("FEBRE PROLONGADA/SINAIS: AVALIAR DOENÇA DE KAWASAKI");
  if(S(v,"sar")) L.push("SUSPEITA DE SARAMPO: NOTIFICAÇÃO IMEDIATA E ISOLAMENTO");
  return L; },
 pabd(v,x){ const L=[];
  if(S(v,"ver")) L.push("VÔMITO BILIOSO: OBSTRUÇÃO INTESTINAL A AFASTAR");
  if(S(v,"gel")) L.push("QUADRO SUGESTIVO DE INVAGINAÇÃO INTESTINAL");
  if(S(v,"mig")||v.loc==="FID") L.push("DOR EM FID/MIGRATÓRIA: SUSPEITA DE APENDICITE (PAS)");
  if(S(v,"tes")) L.push("DOR TESTICULAR/INGUINAL: AFASTAR TORÇÃO/HÉRNIA ENCARCERADA");
  if(S(v,"int")&&!L.length) L.push("DOR ABDOMINAL PROVAVELMENTE FUNCIONAL/CONSTIPAÇÃO");
  return L; },
 pchoro(v,x){ const L=[];
  if(S(v,"verd")||S(v,"san")||S(v,"let")||v.pad==="crises súbitas") L.push("CHORO COM SINAIS DE CAUSA ORGÂNICA (INVAGINAÇÃO/OBSTRUÇÃO A AFASTAR)");
  else if(v.pad==="fim de tarde"&&N(v,"feb")&&N(v,"pes")) L.push("QUADRO COMPATÍVEL COM CÓLICA DO LACTENTE (DIAGNÓSTICO DE EXCLUSÃO)");
  if(S(v,"feb")) L.push("LACTENTE FEBRIL: PROTOCOLO CONFORME IDADE");
  if(S(v,"tra")||S(v,"equi")) L.push("AVALIAR POSSIBILIDADE DE TRAUMA NÃO ACIDENTAL");
  return L; }
};})();
// junta: regras validadas + impressão específica + hipóteses
if(SP_ANAM.torax && !SP_ANAM.torax.it.some(i=>i.k==="ali")){
  const ix=SP_ANAM.torax.it.findIndex(i=>i.k==="fat");
  SP_ANAM.torax.it.splice(ix+1,0,AY("ali","Melhora com repouso ou nitrato?","MELHORA AO REPOUSO/NITRATO"));
  if(SP_RAC.torax) SP_RAC.torax.w.ali={por:"3º critério de dor anginosa (Diamond-Forrester): com retroesternal em aperto e desencadeada por esforço, define angina típica.",s:"Soma para característica isquêmica.",n:"Não alivia com repouso/nitrato: menos típico (não exclui IAM).",hs:{},hn:{}};
}
function spSintese(id,v){
  const x=spRacCtx(); x.v=v; let L=[];
  try{ if(SP_SIN[id]) L=L.concat(SP_SIN[id](v,x)||[]); }catch(e){}
  let RC=null; try{ RC=spRacCalc(id,v); }catch(e){}
  if(RC){
    Object.values(RC.rg||{}).forEach(r=>{ if(r&&r.res&&r.cor!=="n") L.push((r.n+": "+r.res).toUpperCase()); });
    const top=(RC.hs||[]).filter(h=>h.s>=2&&!h.ex).slice(0,3).map(h=>h.n.toUpperCase());
    const nresp=Object.values(v||{}).filter(z=>z!=null&&!(Array.isArray(z)&&!z.length)).length;
    if(top.length&&nresp>=3) L.push("HIPÓTESES PRINCIPAIS PELA ANAMNESE: "+top.join("; "));
  }
  return L.filter(Boolean);
}
