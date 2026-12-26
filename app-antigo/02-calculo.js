// ===== MOTOR DE CÁLCULO =====
const fmtN = (n, d=1) => Number(n).toLocaleString("pt-BR", {maximumFractionDigits:d});
const intervalo = h => h >= 24 ? "1 vez ao dia" : `de ${h}/${h} horas`;
function rota(via){
  const v=(via||"Uso oral").toLowerCase();
  if(v.includes("intramuscular")) return {verb:"Aplicar", via:"via intramuscular"};
  if(v.includes("subcut")) return {verb:"Aplicar", via:"via subcutânea"};
  if(v.includes("inalat")) return {verb:"Inalar", via:"por via inalatória"};
  if(v.includes("sublingual")) return {verb:"Dissolver", via:"sob a língua"};
  if(v.includes("endoven")) return {verb:"Administrar", via:"via endovenosa"};
  if(v.includes("retal")) return {verb:"Administrar", via:"via retal"};
  return {verb:"Dar", via:"via oral"};
}

function roundMl(ml){
  if (ml < 3) return Math.round(ml*10)/10;
  return Math.round(ml*2)/2;
}

// Retorna lista de opções {ap, nome, via, pos, q, info, alerta, bloq}
function calcPed(drug, ind, kg, meses){
  const pd = ind.pd; if(!pd) return [];
  const out = [];
  if (pd.t === "mgkg"){
    const raw = pd.mg * kg;
    const dose = Math.min(raw, pd.max ?? Infinity);
    const capped = raw > (pd.max ?? Infinity);
    for (const apId of pd.ap){
      const ap = drug.ap[apId];
      let qtdTxt, ml = dose / ap.c, info;
      const quando = pd.unica ? "" : (pd.sn ? ` ${pd.sn}` : "");
      const dur = (!pd.unica && pd.dias) ? ` por ${pd.dias} ${pd.dias>1?"dias":"dia"}` : "";
      const freq = pd.unica ? "em dose única" : intervalo(pd.h);
      const R = rota(ap.via); const U = pd.u || "mg";
      let pos;
      if (ap.gt){
        let g = Math.round(ml * ap.gt);
        let capG = false;
        if (ap.maxGt && g > ap.maxGt){ g = ap.maxGt; capG = true; }
        g = Math.max(g, 1);
        const mgReal = g / ap.gt * ap.c;
        pos = `${R.verb} ${g} ${g>1?"gotas":"gota"} ${R.via} ${freq}${quando}${dur}.`;
        info = `${fmtN(mgReal)} ${U}/dose (${fmtN(mgReal/kg)} ${U}/kg)${(capped||capG)?" · dose máxima":""}`;
        qtdTxt = "1 frasco";
        if (pd.dias && ap.vol && !pd.unica){
          const mlTot = g / ap.gt * (24/pd.h) * pd.dias;
          const fr = Math.max(1, Math.ceil(mlTot / ap.vol - 0.02));
          qtdTxt = `${fr} ${fr>1?"frascos":"frasco"}`;
          info += ` · total ${fmtN(mlTot,0)} mL`;
        }
      } else {
        const mlR = roundMl(ml);
        const mgReal = mlR * ap.c;
        pos = `${R.verb} ${fmtN(mlR)} mL ${R.via} ${freq}${quando}${dur}.`;
        info = `${fmtN(mgReal)} ${U}/dose (${fmtN(mgReal/kg)} ${U}/kg)${capped?" · dose máxima":""}`;
        if (pd.dias && ap.vol && !pd.unica){
          const total = mlR * (24/pd.h) * pd.dias;
          const fr = Math.max(1, Math.ceil(total / ap.vol - 0.02));
          qtdTxt = `${fr} ${fr>1?"frascos":"frasco"}`;
          info += ` · total ${fmtN(total,0)} mL`;
        } else qtdTxt = "1 frasco";
      }
      out.push({ap:apId, nome:`${drug.n} ${ap.l}`, via:ap.via, pos, q:qtdTxt, info});
    }
  } else if (pd.t === "faixa"){
    const v = pd.by === "kg" ? kg : meses;
    const f = pd.f.find(x => v < x.ate) || pd.f[pd.f.length-1];
    if (f.bloq) return [{bloq:f.bloq}];
    const ap = drug.ap[f.a];
    let pos = f.p;
    if (f.kgGt) pos = pos.replace("{g}", Math.max(1, Math.round(kg * f.kgGt)));
    if (f.kgMl){ let ml = roundMl(kg * f.kgMl); if (f.maxMl && ml > f.maxMl) ml = f.maxMl; pos = pos.replace("{ml}", fmtN(ml)); }
    const faixaTxt = pd.by === "kg" ? `faixa de peso` : `faixa etária`;
    out.push({ap:f.a, nome:`${drug.n} ${ap.l}`, via:ap.via, pos, q:f.q, info:`Dose por ${faixaTxt}`});
  }
  return out;
}

function calcAdulto(drug, ind){
  return (ind.ad || []).map(r => {
    const ap = drug.ap[r.a];
    return {ap:r.a, nome:`${drug.n} ${ap.l}`, via:ap.via, pos:r.p, q:r.q, info:""};
  });
}

function restricao(drug, kg, meses){
  if (drug.adultOnly) return "Sem dose pediátrica: "+(drug.pedMot||"uso adulto neste banco.");
  if (drug.min && meses < drug.min) return `Não recomendado abaixo de ${drug.min >= 12 ? fmtN(drug.min/12)+" ano(s)" : drug.min+" meses"}.`;
  if (drug.minKg && kg < drug.minKg) return `Contraindicado abaixo de ${drug.minKg} kg.`;
  return "";
}

if (typeof module !== "undefined") module.exports = {calcPed, calcAdulto, restricao, fmtN};

// ===== CÁLCULO POR APRESENTAÇÃO ESCOLHIDA =====
function solidInfo(ap){
  const m = ap.l.match(/([\d.,]+)\s*(mg|g|mcg)\b/i);
  if(!m) return null;
  let v = parseFloat(m[1].replace(/\./g,"").replace(",", "."));
  if(m[2].toLowerCase()==="g") v*=1000; if(m[2].toLowerCase()==="mcg") v/=1000;
  const l = ap.l.toLowerCase();
  const un = l.includes("cápsula")?["cápsula","cápsulas",1] : l.includes("sachê")||l.includes("envelope")?["sachê","sachês",1] : l.includes("comprimido")?["comprimido","comprimidos",0.5] : null;
  if(!un) return null;
  return {mg:v, s:un[0], p:un[1], step:un[2]};
}
const fracTxt = n => n===0.5?"meio": Number.isInteger(n)? String(n) : `${Math.floor(n)} e meio`;
// retorna {pos,q,info,manual,nota}
function calcFor(drug, ind, apId, modo, kg, meses, mgOverride){
  const ap = drug.ap[apId];
  const vazio = (nota) => ({pos:"", q:"", info:"", manual:true, nota});
  if(modo==="adulto" && ind.ak){
    if(!(kg>0)) return vazio("Informe o peso para calcular a dose.");
    return calcFor(drug, Object.assign({}, ind, {pd:ind.ak}), apId, "crianca", kg, meses, mgOverride);
  }
  if(modo==="adulto"){
    const r = (ind.ad||[]).find(x=>x.a===apId);
    if(r) return {pos:r.p, q:r.q, info:"", manual:false};
    return vazio("Sem posologia adulta cadastrada para esta apresentação — digite abaixo.");
  }
  const pd = ind.pd; if(!pd) return vazio("Sem esquema pediátrico cadastrado — digite abaixo.");
  if(pd.t==="faixa"){
    const v = pd.by==="kg"?kg:meses;
    const f = pd.f.find(x=>v<x.ate) || pd.f[pd.f.length-1];
    if(f.bloq) return {bloq:f.bloq};
    if(f.a===apId){ const o = calcPed(drug, ind, kg, meses)[0]; return {pos:o.pos, q:o.q, info:o.info, manual:false}; }
    if(f.alt && f.alt[apId]) return {pos:f.alt[apId].p, q:f.alt[apId].q, info:"Dose por faixa de peso", manual:false};
    return vazio(`Para esta faixa o esquema cadastrado usa ${drug.ap[f.a].l}. Digite a posologia desta apresentação.`);
  }
  // mg/kg
  const mgkg = mgOverride>0 ? mgOverride : pd.mg;
  const raw = mgkg*kg, dose = Math.min(raw, pd.max ?? Infinity), capped = raw > (pd.max ?? Infinity);
  const quando = (!pd.unica&&pd.sn)?` ${pd.sn}`:"", dur = (!pd.unica&&pd.dias)?` por ${pd.dias} ${pd.dias>1?"dias":"dia"}`:"";
  if(ap.c && drug.hosp){
    const U = pd.u||"mg", R = rota(ap.via), d1 = Math.round(dose*10)/10, ml = roundMl(dose/ap.c);
    const fq = pd.unica ? "dose única" : (pd.h ? `de ${pd.h}/${pd.h} horas` : "");
    return {pos:`${R.verb} ${fmtN(d1)} ${U} (${fmtN(ml)} mL de ${fmtN(ap.c,2)} ${U}/mL) ${R.via}, ${fq}.`.replace(/, \./,"."), q:"—",
      info:`${fmtN(d1)} ${U}/dose (${fmtN(Math.round(dose/kg*100)/100,2)} ${U}/kg)${capped?" · dose máxima":""}`, manual:false};
  }
  if(ap.c){
    const pd2 = Object.assign({}, pd, {mg:mgkg, ap:[apId]});
    const o = calcPed(drug, Object.assign({}, ind, {pd:pd2}), kg, meses)[0];
    return {pos:o.pos, q:o.q, info:o.info, manual:false};
  }
  const si = (ap.via||"").includes("endoven") ? null : solidInfo(ap);
  if(!si && drug.hosp){
    const U = pd.u||"mg", R = rota(ap.via);
    const fq = pd.unica ? "dose única" : (pd.h ? `de ${pd.h}/${pd.h} horas` : "");
    return {pos:`${R.verb} ${fmtN(Math.round(dose*10)/10)} ${U} ${R.via} ${fq}.`.replace(/ \./,"."), q:"—",
      info:`${fmtN(Math.round(dose*10)/10)} ${U}/dose (${fmtN(Math.round(dose/kg*100)/100)} ${U}/kg)${capped?" · dose máxima":""}`, manual:false};
  }
  if(!si) return vazio("Apresentação sem cálculo automático — digite abaixo.");
  let n = Math.round(dose/si.mg/si.step)*si.step;
  if(n<=0) return vazio(`Dose calculada (${fmtN(dose)} mg) menor que ${fracTxt(si.step)} ${si.s} — escolha uma apresentação líquida.`);
  const mgReal = n*si.mg;
  const pos = `Tomar ${fracTxt(n)} ${n>1?si.p:si.s} via oral ${pd.unica?"em dose única":intervalo(pd.h)}${quando}${dur}.`;
  let q;
  if(pd.unica){ const tot=Math.ceil(n); q=`${tot} ${tot>1?si.p:si.s}`; }
  else if(pd.dias){ const tot = Math.ceil(n*(24/pd.h)*pd.dias); q = `${tot} ${tot>1?si.p:si.s}`; } else q = `1 caixa`;
  const desvio = Math.abs(mgReal-dose)/dose;
  return {pos, q, info:`${fmtN(mgReal)} ${pd.u||"mg"}/dose (${fmtN(mgReal/kg)} ${pd.u||"mg"}/kg)${capped?" · dose máxima":""}${desvio>0.15?" · arredondado ao comprimido":""}`, manual:false};
}
if (typeof module !== "undefined") module.exports.calcFor = calcFor;

// ===== INFUSÃO CONTÍNUA =====
// inf: {u:"mcg/kg/min"|"mcg/kg/h"|"U/kg/h"|"mg/kg/h", ini, max, conc (unid/mL), dil}
function calcInf(inf, kg){
  const perMin = inf.u.endsWith("/min");
  const rate = d => d*kg*(perMin?60:1)/inf.conc;
  const r = x => Math.round(x*10)/10;
  return {ini:r(rate(inf.ini)), max:r(rate(inf.max))};
}
if (typeof module !== "undefined") module.exports.calcInf = calcInf;
