// ===== BLOCO 12 — ESCORES DE TRAUMA (dez/2026) =====
(function(){
if(SCORES.some(s=>s.id==="cchr_sc")) return;
const Y=(l,p=1)=>({t:"yn",l,p}), SL=(l,o)=>({t:"sel",l,o}), I=(ate,txt,n)=>({ate,txt,n});
const on=(st,...k)=>k.filter(i=>!!st[i]).length;
if(!SC_CAT.includes("Trauma")) SC_CAT.splice(SC_CAT.indexOf("Neurologia")+1,0,"Trauma");
SCORES.forEach(s=>{ if(["nexus","abc","si"].includes(s.id)) s.cat="Trauma"; });
SCORES.push(
{id:"cchr_sc", cat:"Trauma", n:"Regra canadense — TC de crânio", tag:"TCE leve (GCS 13–15, ≥ 16 anos, com perda de consciência, amnésia ou desorientação)", ref:"Stiell, Lancet 2001; NICE NG232 2023",
 itens:[Y("FORA DA REGRA: anticoagulante/coagulopatia, convulsão pós-trauma, déficit focal, gestante ou trauma penetrante"),
  Y("ALTO: Glasgow < 15 duas horas após o trauma"),Y("ALTO: suspeita de fratura aberta ou com afundamento"),Y("ALTO: sinal de fratura de base (hemotímpano, olhos de guaxinim, Battle, liquorreia)"),Y("ALTO: 2 ou mais vômitos"),Y("ALTO: idade ≥ 65 anos"),
  Y("MÉDIO: amnésia ≥ 30 min dos fatos antes do trauma"),Y("MÉDIO: mecanismo perigoso (atropelamento, ejeção do veículo, queda > 0,9 m ou > 5 degraus)")],
 fn:(v,t,st)=>{ const fora=on(st,0), hi=on(st,1,2,3,4,5), md=on(st,6,7);
  if(fora) return {tot:hi+md+1,txt:"Regra não se aplica: TC de crânio indicada",n:"err"};
  if(hi) return {tot:hi+md,txt:"ALTO risco (lesão neurocirúrgica): TC de crânio",n:"err"};
  if(md) return {tot:md,txt:"MÉDIO risco (lesão na TC): TC de crânio",n:"warn"};
  return {tot:0,txt:"Negativa: TC dispensável — alta com acompanhante e sinais de alarme",n:"ok"}; },
 interp:[I(99,"","ok")]},
{id:"ccsr", cat:"Trauma", n:"Regra canadense — coluna cervical", tag:"Paciente alerta (GCS 15) e estável, com trauma e risco de lesão cervical", ref:"Stiell, JAMA 2001",
 itens:[Y("ALTO: idade ≥ 65 anos"),Y("ALTO: mecanismo perigoso (queda ≥ 0,9 m ou 5 degraus, carga axial, colisão > 100 km/h, capotamento/ejeção, veículo recreativo, colisão de bicicleta)"),Y("ALTO: parestesias nas extremidades"),
  Y("BAIXO: colisão traseira simples"),Y("BAIXO: sentado na sala de espera"),Y("BAIXO: deambulou em algum momento"),Y("BAIXO: dor cervical de início tardio"),Y("BAIXO: sem dor na linha média cervical"),
  SL("Rotação ativa do pescoço 45° para direita e esquerda (só testar se não houver ALTO e houver BAIXO)",[["Consegue",0],["Não consegue",0]])],
 fn:(v,t,st)=>{ const hi=on(st,0,1,2), lo=on(st,3,4,5,6,7), rot=st[8];
  if(hi) return {tot:hi,txt:"Fator de ALTO risco: imagem da coluna cervical (TC) e manter colar",n:"err"};
  if(!lo) return {tot:0,txt:"Nenhum fator de BAIXO risco que permita testar a rotação: imagem da coluna cervical",n:"err"};
  if(rot==null) return {tot:0,txt:"Teste a rotação ativa de 45° para os dois lados",n:"warn"};
  return rot===0 ? {tot:0,txt:"Roda 45° para os dois lados: dispensa imagem, retirar o colar",n:"ok"} : {tot:0,txt:"Não roda 45°: imagem da coluna cervical",n:"err"}; },
 interp:[I(99,"","ok")]},
{id:"nexuschest", cat:"Trauma", n:"NEXUS Chest (RX de tórax)", tag:"Trauma contuso: quem precisa de imagem do tórax", ref:"Rodriguez, JAMA Surg 2013",
 itens:[Y("Idade > 60 anos"),Y("Desaceleração rápida (queda > 6 m ou colisão > 65 km/h)"),Y("Dor torácica"),Y("Intoxicação"),Y("Alteração do estado mental"),Y("Lesão dolorosa que distrai"),Y("Dor à palpação da parede torácica")],
 interp:[I(0,"Todos ausentes: dispensa imagem do tórax","ok"),I(7,"≥ 1: RX de tórax (E-FAST se instável)","err")]},
{id:"ottawatz", cat:"Trauma", n:"Ottawa — tornozelo e pé", tag:"Entorse: quem precisa de RX", ref:"Stiell, JAMA 1993; Bachmann, BMJ 2003",
 itens:[Y("Dor na região maleolar"),Y("Dor no mediopé"),Y("Dor à palpação da borda posterior ou ponta do maléolo LATERAL (6 cm distais)"),Y("Dor à palpação da borda posterior ou ponta do maléolo MEDIAL (6 cm distais)"),Y("Dor à palpação da base do 5º metatarso"),Y("Dor à palpação do navicular"),Y("Não deu 4 passos (logo após o trauma e no atendimento)")],
 fn:(v,t,st)=>{ const tz=!!st[0]&&on(st,2,3,6)>0, pe=!!st[1]&&on(st,4,5,6)>0;
  if(!st[0]&&!st[1]) return {tot:0,txt:"Marque onde é a dor (maléolo e/ou mediopé)",n:"warn"};
  if(tz||pe) return {tot:(tz?1:0)+(pe?1:0),txt:"RX indicado: "+[tz?"tornozelo":"",pe?"pé":""].filter(Boolean).join(" e "),n:"err"};
  return {tot:0,txt:"Regra negativa: dispensa RX (sensibilidade ~99%)",n:"ok"}; },
 interp:[I(99,"","ok")]},
{id:"ottawaj", cat:"Trauma", n:"Ottawa — joelho", tag:"Trauma agudo de joelho: quem precisa de RX", ref:"Stiell, JAMA 1997",
 itens:[Y("Idade ≥ 55 anos"),Y("Dor isolada na patela"),Y("Dor à palpação da cabeça da fíbula"),Y("Não flete o joelho a 90°"),Y("Não deu 4 passos (logo após o trauma e no atendimento)")],
 interp:[I(0,"Todos ausentes: dispensa RX","ok"),I(5,"≥ 1: RX de joelho","err")]},
{id:"pittsj", cat:"Trauma", n:"Pittsburgh — joelho", tag:"Alternativa à Ottawa (inclui crianças e idosos)", ref:"Seaberg, Ann Emerg Med 1998",
 itens:[Y("Trauma contuso ou queda (obrigatório)"),Y("Idade < 12 ou > 50 anos"),Y("Não dá 4 passos no atendimento")],
 fn:(v,t,st)=>{ if(!st[0]) return {tot:0,txt:"Regra só se aplica a trauma contuso ou queda",n:"warn"};
  return on(st,1,2) ? {tot:on(st,1,2),txt:"RX de joelho indicado",n:"err"} : {tot:0,txt:"Negativa: dispensa RX",n:"ok"}; },
 interp:[I(99,"","ok")]},
{id:"atlschoque", cat:"Trauma", n:"Choque hemorrágico — classes ATLS", tag:"Estimativa da perda de sangue (vale a pior classe)", ref:"ATLS 9ª/10ª ed.",
 itens:[SL("FC",[["< 100",0],["100–120",0],["120–140",0],["> 140",0]]),SL("PAS",[["Normal",0],["Normal (pressão de pulso ↓)",0],["Diminuída",0],["Muito diminuída",0]]),
  SL("FR",[["14–20",0],["20–30",0],["30–40",0],["> 35",0]]),SL("Diurese (mL/h)",[["> 30",0],["20–30",0],["5–15",0],["Desprezível",0]]),SL("Estado mental",[["Levemente ansioso",0],["Ansioso",0],["Ansioso / confuso",0],["Confuso / letárgico",0]])],
 fn:(v,t,st)=>{ const xs=[0,1,2,3,4].map(k=>st[k]).filter(x=>x!=null); if(!xs.length) return null; const c=Math.max(...xs)+1;
  const T=["Classe I — perda < 15% (até ~750 mL): cristaloide e observar","Classe II — 15–30% (750–1.500 mL): cristaloide; considerar sangue","Classe III — 31–40% (1.500–2.000 mL): sangue e controle da hemorragia; considerar transfusão maciça","Classe IV — > 40% (> 2.000 mL): transfusão maciça e controle cirúrgico imediato"];
  return {tot:c,txt:T[c-1],n:c===1?"ok":c===2?"warn":"err"}; },
 interp:[I(99,"","ok")]},
{id:"pecarn2", cat:"Pediatria", n:"PECARN TCE — menor de 2 anos", tag:"TC de crânio em lactente com TCE e GCS 14–15", ref:"Kuppermann, Lancet 2009",
 itens:[Y("ALTO: GCS < 15 ou alteração mental (agitação, sonolência, perguntas repetitivas, resposta lenta)"),Y("ALTO: fratura de crânio palpável"),
  Y("INTERM.: hematoma de couro cabeludo occipital, parietal ou temporal"),Y("INTERM.: perda de consciência ≥ 5 s"),Y("INTERM.: mecanismo grave (queda > 0,9 m, ejeção, capotamento, atropelamento, ciclista sem capacete, objeto de alta energia)"),Y("INTERM.: não age normalmente segundo os pais")],
 fn:(v,t,st)=>{ const hi=on(st,0,1), md=on(st,2,3,4,5);
  if(hi) return {tot:hi+md,txt:"ALTO risco (~4,4% de lesão importante): TC de crânio",n:"err"};
  if(md) return {tot:md,txt:"INTERMEDIÁRIO (~0,9%): observar 4–6 h × TC — decidir com os pais (favorece TC: vários achados, piora, < 3 meses, preferência dos pais)",n:"warn"};
  return {tot:0,txt:"Muito baixo risco (< 0,02%): TC não recomendada",n:"ok"}; },
 interp:[I(99,"","ok")]},
{id:"pecarn18", cat:"Pediatria", n:"PECARN TCE — 2 a 17 anos", tag:"TC de crânio em criança com TCE e GCS 14–15", ref:"Kuppermann, Lancet 2009",
 itens:[Y("ALTO: GCS < 15 ou alteração mental (agitação, sonolência, perguntas repetitivas, resposta lenta)"),Y("ALTO: sinais de fratura de base de crânio"),
  Y("INTERM.: perda de consciência"),Y("INTERM.: vômitos"),Y("INTERM.: mecanismo grave (queda > 1,5 m, ejeção, capotamento, atropelamento, ciclista sem capacete, objeto de alta energia)"),Y("INTERM.: cefaleia intensa")],
 fn:(v,t,st)=>{ const hi=on(st,0,1), md=on(st,2,3,4,5);
  if(hi) return {tot:hi+md,txt:"ALTO risco (~4,3% de lesão importante): TC de crânio",n:"err"};
  if(md) return {tot:md,txt:"INTERMEDIÁRIO (~0,9%): observar 4–6 h × TC — decidir com os pais (favorece TC: vários achados, piora, preferência dos pais)",n:"warn"};
  return {tot:0,txt:"Muito baixo risco (< 0,05%): TC não recomendada",n:"ok"}; },
 interp:[I(99,"","ok")]},
{id:"pecarnabd", cat:"Pediatria", n:"PECARN — trauma abdominal", tag:"Criança com trauma contuso de tronco: quem pode dispensar TC", ref:"Holmes, Ann Emerg Med 2013",
 itens:[Y("Marca de cinto ou outro sinal de trauma na parede abdominal"),Y("GCS < 14"),Y("Dor à palpação abdominal"),Y("Sinal de trauma na parede torácica"),Y("Queixa de dor abdominal"),Y("Murmúrio vesicular diminuído"),Y("Vômitos")],
 interp:[I(0,"Todos ausentes: risco muito baixo (~0,1%) de lesão que exija intervenção — TC dispensável","ok"),I(7,"≥ 1: não é baixo risco — avaliar TC/observação (E-FAST, Hb, EAS, transaminases)","err")]}
);
})();
