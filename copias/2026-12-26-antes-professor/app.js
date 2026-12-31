/* Receita Rápida: tela e cálculo. Nenhum conteúdo clínico mora aqui; ele vem de conteudo/*.js.
   Nada é enviado nem gravado: só a unidade escolhida fica lembrada neste computador. */
(function () {
'use strict';

const RR = window.RR = window.RR || {};
RR.queixas = RR.queixas || {}; RR.exames = RR.exames || {}; RR.documentos = RR.documentos || {};

const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.prototype.slice.call((r || document).querySelectorAll(s));
const esc = v => String(v === null || v === undefined ? '' : v).replace(/[&<>"']/g, m => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[m]));
const lista = v => Array.isArray(v) ? v : (v ? [v] : []);
const semAcento = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const num = n => { const p = String(n).split('.'); return p[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (p[1] ? ',' + p[1] : ''); };

/* ---------- Pastas da tela de entrada (só nomes, sem conteúdo clínico) ---------- */
const PASTAS = [
  ['Paciente grave', []],
  ['Imunoalérgico', []],
  ['Cardiovascular', ['Dor torácica', 'Palpitação', 'Síncope', 'Crise hipertensiva', 'Edema de membros inferiores']],
  ['Respiratório', ['Dispneia', 'Tosse', 'Hemoptise', 'Odinofagia']],
  ['Neurológico', ['Cefaleia', 'Vertigem', 'Déficit focal agudo', 'Crise convulsiva', 'Rebaixamento de consciência']],
  ['Gastrointestinal', ['Dor abdominal', 'Diarreia aguda', 'Náuseas e vômitos', 'Hemorragia digestiva', 'Icterícia']],
  ['Geniturinário', ['Disúria', 'Cólica renal', 'Retenção urinária', 'Dor escrotal']],
  ['Ginecológico e obstétrico', ['Sangramento vaginal', 'Dor pélvica', 'Intercorrência na gestação']],
  ['Infeccioso', ['Febre sem foco', 'Suspeita de dengue', 'Celulite e erisipela', 'Sepse']],
  ['Trauma', ['Traumatismo cranioencefálico', 'Entorse e fratura', 'Ferimento cortocontuso', 'Queimadura']],
  ['Musculoesquelético', ['Lombalgia', 'Cervicalgia', 'Monoartrite aguda']],
  ['Oftalmológico e otorrino', ['Olho vermelho', 'Otalgia', 'Epistaxe']],
  ['Psiquiátrico', ['Agitação psicomotora', 'Crise de ansiedade', 'Risco de suicídio']],
  ['Toxicológico', ['Intoxicação exógena', 'Acidente com animal peçonhento', 'Abstinência alcoólica']]
];

/* ---------- Limites de digitação (valor fora disso é erro de digitação, não corte clínico) ---------- */
const VITAIS = [
  ['pas', 'PA sistólica', 'mmHg', 30, 300], ['pad', 'PA diastólica', 'mmHg', 10, 200], ['pasHabitual', 'PAS habitual', 'mmHg', 30, 300],
  ['fc', 'FC', 'bpm', 10, 300], ['fr', 'FR', 'irpm', 2, 90],
  ['spo2', 'SpO₂', '%', 30, 100], ['tax', 'Temp. axilar', '°C', 25, 45],
  ['glasgow', 'Glasgow', '3 a 15', 3, 15], ['hgt', 'HGT', 'mg/dL', 5, 1200]
];
const LIM_PAC = {idade: ['Idade', 0, 120], peso: ['Peso', 2, 400], igSemanas: ['Semanas de gestação', 1, 44]};
const LIM_LAB = [
  [/potassio/, 1, 12], [/sodio/, 90, 200], [/creatinina/, 0.1, 40], [/ureia/, 1, 600],
  [/hemoglobina/, 1, 27], [/hematocrito/, 5, 80], [/leuco/, 50, 600000], [/plaquet/, 500, 3000000],
  [/glicemia|hgt|glicose/, 5, 1500], [/^ph$/, 6.3, 8], [/eosinofilo.*(pct|perc)/, 0, 100]
];
const DOCS = [
  ['soap', 'SOAP', 'Evolução médica (SOAP)'], ['receita', 'Receita', 'Receituário'], ['atestado', 'Atestado', 'Atestado médico'],
  ['encaminhamento', 'Encaminhamento', 'Encaminhamento'], ['clm', 'Central de Leitos', 'Evolução para Central de Leitos'],
  ['pedido', 'Pedido de exames', 'Solicitação de exames']
];
const DESTINO = {a_definir: 'Destino a definir', alta: 'Alta', observacao: 'Observação', transferencia: 'Transferência'};
const PRIORIDADE = {pedir: 'Pedir', considerar: 'Considerar'};
const ANTIMICROBIANO = /amoxicilin|ampicilin|penicilin|benzetacil|cefalexin|cefadroxil|cefuroxim|ceftriaxon|cefazolin|cefaclor|azitromicin|claritromicin|eritromicin|clindamicin|ciprofloxacin|levofloxacin|norfloxacin|moxifloxacin|ofloxacin|sulfametoxazol|metronidazol|secnidazol|doxiciclin|minociclin|tetraciclin|nitrofurantoin|fosfomicin|linezolid|oxacilin|gentamicin|neomicin|mupirocin|acido fusidico/;

/* ---------- Estado ---------- */
let S;
function ctxVazio(unidade) {
  return {
    unidade: unidade || null, modo: 'adulto', queixa: null,   // queixa = id do capítulo aberto
    pac: {nome: '', idade: null, sexo: null, peso: null, gestante: false, amamentando: false, igSemanas: null},
    sv: {pas: null, pad: null, fc: null, fr: null, spo2: null, tax: null, glasgow: null, hgt: null, pasHabitual: null},
    tempo: null, c: {}, r: {}, e: {}, lab: {},
    recurso: {bomba: null},
    hora: null,          // hora da medida atual
    medidas: [],         // avaliações anteriores: [{hora, sv, e, r}] (e c, tempo, pac, que só a tela usa)
    receitaMarcada: [],  // ids dos remédios marcados na receita
    feitos: []   // passos marcados como feitos: [{hipotese, id, texto, hora, adrenalina, quando, queixa, volume (mL, só em passo de volume)}]
  };
}
function estadoVazio(unidade) {
  return {
    tela: 'entrada', q: null, guardadas: {}, fundo: {c: {}, lab: {}}, ctx: ctxVazio(unidade), foco: null, mudou: null, guardaR: {}, guardaE: {},
    bruto: {}, invalido: {}, lido: {}, duvida: null, pesoOk: null, escolha: null, recolhido: null, abertos: {}, todasHip: false, todasProx: false,
    aba: null, docs: {}, imprimir: {},
    op: {dias: 1, comCid: false, destino: '', motivo: '', rec: {}, ped: {}, orient: true, vias: null}
  };
}
const unidades = () => lista((RR.documentos.base || {}).unidades);
function lembrada() {
  try { const id = window.localStorage.getItem('rr_unidade'); return unidades().filter(u => u.id === id)[0] || null; } catch (e) { return null; }
}
function lembrar(u) { try { window.localStorage.setItem('rr_unidade', u.id); } catch (e) { /* sem armazenamento: segue sem lembrar */ } }

/* ---------- Conteúdo que falha não derruba a tela ---------- */
let erros = {};
function tentar(rotulo, fn, padrao) {
  try { const v = fn(); return v === undefined ? padrao : v; }
  catch (e) { erros[rotulo] = e && e.message || String(e); return padrao; }
}

/* ---------- Números ---------- */
function lerNumero(txt, milhar) {
  let t = String(txt === null || txt === undefined ? '' : txt).trim().replace(/\s/g, '');
  if (!t) return null;
  if (milhar && /^[1-9]\d{0,2}(\.\d{3})+(,\d+)?$/.test(t)) t = t.replace(/\./g, '');
  t = t.replace(',', '.');
  return /^-?\d+(\.\d+)?$/.test(t) ? Number(t) : NaN;
}
/* A diastólica não pode ser maior ou igual à sistólica. Quem sai é a diastólica: uma sistólica baixa nunca se perde. */
function conferirPA() {
  const sv = S.ctx.sv, v = VITAIS[1], r = validar(S.bruto['v-pad'], v[3], v[4]);
  if (r.v === null) return;
  const ruim = sv.pas !== null && r.v >= sv.pas;
  sv.pad = ruim ? null : r.v; S.invalido['v-pad'] = ruim ? 'Maior ou igual à sistólica. Não foi usada; confira.' : undefined;
}
function validar(txt, min, max, milhar) {
  const v = lerNumero(txt, milhar);
  if (v === null) return {v: null};
  if (isNaN(v)) return {v: null, erro: 'Não é número. Valor não usado.'};
  if (v < min || v > max) return {v: null, erro: 'Fora do possível (' + num(min) + ' a ' + num(max) + '). Confira; não foi usado.'};
  return {v: v};
}

/* Resultado de exame. "1.500" tanto pode ser mil e quinhentos como um e meio: só vale quando uma leitura é a única possível. */
function lerExame(txt, x, fx, lim) {
  const min = lim ? lim[1] : 0, max = lim ? lim[2] : 1e7, t = String(txt || '').replace(/\s/g, '');
  if (!/^[1-9]\d{0,2}\.\d{3}$/.test(t)) return validar(txt, min, max, true);
  const dec = Number(t), mil = Number(t.replace('.', '')), cabe = v => v >= min && v <= max, un = x.unidade || '';
  const v = /U\/L|mm³|mm3|µL|mcL/i.test(un) || (fx.max || 0) >= 1000 ? mil : cabe(dec) && !cabe(mil) ? dec : cabe(mil) && !cabe(dec) ? mil : null;
  if (v === null && cabe(dec)) return {v: null, erro: 'Pode ser ' + num(mil) + ' ou ' + num(dec) + '. Não foi usado: digite ' + mil + ' ou ' + num(dec) + '.'};
  const r = validar(String(v === null ? dec : v), min, max);
  if (r.v !== null) r.lido = 'lido como ' + num(r.v);
  return r;
}

/* ---------- Raciocínio ---------- */
const visivel = (x, tipo) => !x.se || !!tentar(tipo + ' ' + x.id + ' (quando aparece)', () => x.se(S.ctx), true);
/* Avaliações anteriores: o critério ou red flag que valeu em alguma delas continua valendo. */
const REFAZER = ['perfusao', 'ausculta_pulmonar', 'via_aerea', 'pele', 'extremidades', 'livedo', 'jugulares', 'elevacao_pernas', 'us_veia_cava', 'us_pulmao'];
const agoraHora = () => { const d = new Date(); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); };
/* Reabrem na reavaliação só se estavam alterados. Os sintomas abaixo são história: a resposta fica. */
const REFAZER_SE_ALTERADO = ['estado_geral', 'mucosas', 'ausculta_cardiaca', 'neurologico', 'abdome'];
/* A queixa diz quais são os seus sintomas em `sintomasAtuais`. A lista abaixo só vale para quem não disser. */
const SINTOMAS_PADRAO = ['dispneia', 'voz_garganta', 'sincope', 'aperto_garganta', 'vomito_colica', 'edema_lingua'];
const sintomas = () => Array.isArray(S.q.sintomasAtuais) ? S.q.sintomasAtuais : SINTOMAS_PADRAO;
/* Critério publicado (WAO e os de id "formal_") é diferente de regra escrita para o app. */
const formal = id => /^(wao|formal)_/.test(id);
const ULTRASSOM = 'Ultrassom à beira do leito', ehUS = x => x.sistema === ULTRASSOM;
const cp = o => Object.assign({}, o);
/* Respostas e exame dos outros capítulos abertos neste paciente, do jeito que estão agora. */
const dadosGuardados = () => { const o = {}; Object.keys(S.guardadas).forEach(k => { const g = S.guardadas[k]; o[k] = {r: cp(g.r), e: cp(g.e), tempo: g.tempo}; }); return o; };
const foto = () => ({hora: S.ctx.hora || agoraHora(), sv: cp(S.ctx.sv), e: cp(S.ctx.e), r: cp(S.ctx.r), c: cp(S.ctx.c), tempo: S.ctx.tempo, pac: cp(S.ctx.pac), queixa: S.ctx.queixa, dados: dadosGuardados()});
const ctxEm = m => Object.assign({}, S.ctx, {sv: Object.assign({}, m.sv, {pasHabitual: m.sv.pasHabitual || S.ctx.sv.pasHabitual}), e: cp(m.e), r: cp(m.r), c: cp(m.c), tempo: m.tempo, pac: cp(m.pac), dados: m.dados || {}});
/* O que há de grave num estado: hipóteses graves com critério atingido ("h:") e red flags ("f:"). */
function gravesDe(q, c, fim) {
  const grave = id => lista(q.hipoteses).some(h => h.id === id && h.gravidade === 'grave');
  return lista(q.criterios).filter(x => grave(x.hipotese) && tentar('Critério ' + x.id, () => x.quando(c), false)).map(x => 'h:' + x.hipotese + fim)
    .concat(lista(q.redflags).filter(x => tentar('Red flag ' + x.id, () => x.quando(c), false)).map(x => 'f:' + x.id + fim));
}
/* Vale o capítulo aberto e os outros já abertos neste paciente: mudar a PA aqui não pode apagar em silêncio um alerta de lá. */
function gravesEm(c) {
  const dados = c.dados || dadosGuardados();
  return Object.keys(dados).filter(k => RR.queixas[k] && k !== S.q.id).reduce((t, k) => t.concat(gravesDe(RR.queixas[k],
    Object.assign({}, c, {queixa: k, r: cp(dados[k].r), e: cp(dados[k].e), tempo: dados[k].tempo, c: Object.assign({}, S.fundo.c, c.c)}), '@' + k)), gravesDe(S.q, c, ''));
}
const gravesTodos = c => S.ctx.medidas.reduce((t, m) => t.concat(gravesEm(ctxEm(m))), gravesEm(c));
/* Critério grave fechado em outro capítulo deste paciente: continua valendo aqui. */
function outrosGraves() {
  return gravesTodos(S.ctx).filter((x, i, a) => a.indexOf(x) === i && x.indexOf('@') > 0).map(x => {
    const id = x.slice(2).split('@')[0], q = RR.queixas[x.split('@')[1]];
    return {tipo: x[0], id: id, queixa: q.id, capitulo: q.nome, nome: x[0] === 'h' ? (lista(q.hipoteses).filter(h => h.id === id)[0] || {nome: id}).nome : nomeGrave(x)};
  });
}
const falta1 = (antes, depois) => antes.filter((x, i) => depois.indexOf(x) < 0 && antes.indexOf(x) === i);
/* "Causa a esclarecer" dar lugar a uma causa grave definida não é perder alerta: não pergunta. */
const PROVISORIA = 'h:choque_a_esclarecer';
const perdas = (antes, depois) => falta1(antes, depois).filter(x => !(x === PROVISORIA && depois.some(y => y[0] === 'h' && y.indexOf('@') < 0)));
const nomeGrave = y => {
  const x = y.slice(2).split('@')[0], q = RR.queixas[y.split('@')[1]] || S.q;
  return (y[0] === 'h' ? 'critério de ' + (lista(q.hipoteses).filter(h => h.id === x)[0] || {nome: x}).nome
    : 'red flag "' + String((lista(q.redflags).filter(f => f.id === x)[0] || {}).texto || x).replace(/[.\s]+$/, '') + '"') + (q === S.q ? '' : ' (em ' + q.nome + ')');
};

function atingido(x, tipo) {
  const vale = c => !!tentar(tipo + ' ' + x.id, () => x.quando(c), false);
  const antes = S.ctx.medidas.filter(m => vale(ctxEm(m)))[0], agora = vale(S.ctx);
  return agora || antes ? Object.assign({}, x, {agora: agora, hora: antes ? antes.hora : null, noCtx: agora || !antes ? S.ctx : ctxEm(antes)}) : null;
}
const quandoFoi = x => x.hora ? ' às ' + x.hora + (x.agora ? '' : ' (na medida atual, não)') : '';
const explicar = x => tentar('Explicação do critério ' + x.id, () => x.explicacao(x.noCtx), x.titulo);
/* Motivo para não mostrar dose: menor de 18 ou peso improvável em adulto ainda não confirmado. */
function semDosePor() {
  const p = S.ctx.pac.peso;
  return menor() ? 'menor de 18 anos' : p !== null && p < 30 && S.pesoOk !== p ? 'confirme o peso' : '';
}
const TEM_DOSE = /\d\s*(mg|mcg|g|mL|UI|gotas|jatos)\b/;
const PEDIATRICO = 'Conteúdo pediátrico em construção. Use sua referência pediátrica.';
const menor = () => S.ctx.pac.idade !== null && S.ctx.pac.idade < 18;

/* Resposta de pergunta que deixou de se aplicar não pode continuar contando escondida: fica guardada e volta se ela voltar. */
function podar() {
  for (let i = 0; i < 6; i++) {
    let mexeu = false;
    [['r', S.guardaR, lista(S.q.perguntas), 'Pergunta'], ['e', S.guardaE, lista(S.q.exame), 'Exame físico']].forEach(t => {
      const m = S.ctx[t[0]], g = t[1];
      t[2].forEach(x => {
        const v = visivel(x, t[3]);
        if (!v && m[x.id]) { g[x.id] = m[x.id]; delete m[x.id]; mexeu = true; }
        else if (v && g[x.id] && !m[x.id]) { m[x.id] = g[x.id]; delete g[x.id]; mexeu = true; }
      });
    });
    if (!mexeu) return;
  }
}

/* Retrato da conduta: critério grave que lidera, passos e doses que aparecem, destino. Serve para saber se uma resposta muda alguma coisa. */
function retrato(q, c, hip) {
  const t = (f, p) => { try { return f(); } catch (e) { return p; } };
  const vale = c1 => lista(q.criterios).filter(x => t(() => x.quando(c1), false)).map(x => x.hipotese);
  const nivel = {grave: 0, moderada: 1, leve: 2}, grau = id => nivel[(lista(q.hipoteses).filter(h => h.id === id)[0] || {}).gravidade];
  const cr = S.ctx.medidas.reduce((a, m) => a.concat(vale(Object.assign({}, ctxEm(m)))), vale(c));
  const ordem = lista(q.criterios).map(x => x.hipotese).filter((h, i, a) => a.indexOf(h) === i && cr.indexOf(h) >= 0).sort((a, b) => grau(a) - grau(b));
  const cd = (q.condutas || {})[hip] || {}, d = typeof q.destino === 'function' ? t(() => q.destino(c, hip), {}) : {};
  const ps = lista(cd.passos).concat(lista(cd.seNaoResponder)).filter(p => !p.se || t(() => p.se(c), true)).map(p => [p.texto, typeof p.dose === 'function' ? t(() => p.dose(c), '') : '', typeof p.mlDose === 'function' ? t(() => p.mlDose(c), '') : ''].join('/'));
  return JSON.stringify([ordem[0] || '', (d || {}).destino || '', ps]);
}
/* Com critério grave fechado, só segue na fila a essencial cuja resposta muda a conduta, ou que abre outra que muda. */
function mudaConduta(q, p, hip, vistas) {
  const base = retrato(q, S.ctx, hip), acesas = c => lista(q.redflags).filter(f => { try { return !!f.quando(c); } catch (e) { return false; } }).map(f => f.id), rf0 = acesas(S.ctx);
  const testa = (c0, x, fundo) => ['sim', 'nao'].some(v => {
    const c = Object.assign({}, c0, {r: Object.assign({}, c0.r)}); c.r[x.id] = v;
    if (retrato(q, c, hip) !== base || falta1(rf0, acesas(c)).length) return true;   // também a que apaga um red flag aberto
    return fundo > 0 && lista(q.perguntas).some(y => { if (!y.essencial || c.r[y.id] || vistas.indexOf(y.id) >= 0) return false; let ve = false; try { ve = !!y.se && !!y.se(c); } catch (e) { ve = false; } return ve && testa(c, y, fundo - 1); });
  });
  return testa(S.ctx, p, 1);
}

function avaliar() {
  if (!S.q) return null;
  erros = {};
  podar();
  const q = S.q, c = S.ctx, hips = lista(q.hipoteses), pontos = {}, motivos = {};
  hips.forEach(h => { pontos[h.id] = 0; motivos[h.id] = []; });
  const somar = (efeitos, rotulo) => Object.keys(efeitos || {}).forEach(id => {
    const n = Number(efeitos[id]);
    if (!(id in pontos) || !n) return;
    pontos[id] += n; motivos[id].push({n: n, rotulo: rotulo});
  });

  const tempo = lista(q.tempos).filter(t => t.id === c.tempo)[0];
  if (tempo) somar(tempo.efeitos, 'Tempo: ' + tempo.rotulo);
  lista(q.contexto).forEach(x => { if (c.c[x.id]) somar(x.efeitos, x.rotulo); });
  const sinais = q.sinais ? lista(tentar('Sinais vitais', () => q.sinais(c), [])) : [];
  sinais.forEach(x => somar(x.efeitos, x.texto));
  const pv = lista(q.perguntas).filter(p => visivel(p, 'Pergunta'));
  const ev = lista(q.exame).filter(p => visivel(p, 'Exame físico'));
  pv.forEach(p => { const r = c.r[p.id]; if (r) somar((p[r] || {}).efeitos, p.texto + ' ' + (r === 'sim' ? 'Sim' : 'Não')); });
  ev.forEach(p => { const r = c.e[p.id]; if (r) somar((p[r] || {}).efeitos, p.manobra + ': ' + r); });

  const ordem = {grave: 0, moderada: 1, leve: 2};
  const porId = {}; hips.forEach(h => { porId[h.id] = h; });
  const ranking = hips.map(h => ({id: h.id, pontos: pontos[h.id]}))
    .sort((a, b) => b.pontos - a.pontos || ordem[porId[a.id].gravidade] - ordem[porId[b.id].gravidade]);

  const criterios = lista(q.criterios).map(x => atingido(x, 'Critério')).filter(Boolean)
    .sort((a, b) => (porId[a.hipotese] ? ordem[porId[a.hipotese].gravidade] : 9) - (porId[b.hipotese] ? ordem[porId[b.hipotese].gravidade] : 9));
  const criterio = criterios[0] || null;
  const redflags = lista(q.redflags).map(x => atingido(x, 'Red flag')).filter(Boolean);

  const pendP = pv.filter(p => !c.r[p.id]), pendE = ev.filter(p => !c.e[p.id] && !ehUS(p));   // ultrassom não feito nunca é cobrado
  const grave = criterio && porId[criterio.hipotese] && porId[criterio.hipotese].gravidade === 'grave' ? criterio : null;
  const todas = pendP.concat(pendE).filter(p => p.essencial).map(p => p.id);

  const dados = Object.keys(c.r).length + Object.keys(c.e).length + sinais.filter(x => x.nivel !== 'info').length;
  const topo = ranking[0], segundo = ranking[1];
  const suficiente = !!topo && dados >= 3 && topo.pontos >= 3;
  const empate = suficiente && segundo && segundo.pontos === topo.pontos ? ranking.filter(x => x.pontos === topo.pontos).map(x => x.id) : [];
  let principal = criterio ? criterio.hipotese : (suficiente && !empate.length ? topo.id : null);
  const automatico = principal;
  if (S.escolha && porId[S.escolha]) principal = S.escolha;

  /* Próxima pergunta: essenciais na ordem do autor; depois as que mais separam as hipóteses líderes. */
  const lideres = ranking.slice(0, 3).map(x => x.id);
  const separa = p => ['sim', 'nao'].reduce((t, k) => {
    const ef = (p[k] || {}).efeitos || {}, vs = lideres.map(id => Number(ef[id]) || 0);
    return t + (vs.length ? Math.max.apply(null, vs) - Math.min.apply(null, vs) : 0);
  }, 0);
  const fila = pendP.map((p, i) => ({p: p, i: i, s: separa(p)}))
    .sort((a, b) => (b.p.essencial ? 1 : 0) - (a.p.essencial ? 1 : 0) || (a.p.essencial ? a.i - b.i : b.s - a.s || a.i - b.i)).map(x => x.p);
  const vistas = pv.map(p => p.id), pesam = grave && !grave.provisorio ? fila.filter(p => p.essencial && mudaConduta(q, p, principal || grave.hipotese, vistas)) : fila;
  const opcionais = fila.filter(p => pesam.indexOf(p) < 0), faltam = todas.filter(id => !opcionais.some(p => p.id === id));

  return {
    ranking: ranking, motivos: motivos, porId: porId, sinais: sinais, criterio: criterio, criterios: criterios, redflags: redflags,
    faltam: faltam, dados: dados, suficiente: suficiente, empate: empate, principal: principal, automatico: automatico,
    perguntas: pv, exame: ev, fila: pesam, opcionais: opcionais, erros: erros, grave: grave, outros: outrosGraves(),
    conclusao: {principal: principal, criterio: criterio, ranking: ranking, faltam: todas, redflags: redflags}   // o documento recebe tudo o que não foi respondido
  };
}

function atual(A) { return A.fila.concat(A.opcionais).filter(p => p.id === S.foco)[0] || A.fila[0] || null; }

/* Toda mudança passa por aqui: compara antes e depois e conta ao médico o que mudou. */
let A = null;
/* Se a mudança apagaria algo grave, o estado anterior fica guardado em medidas até o médico dizer que era correção.
   op: ctrl = onde perguntar; tinha = o campo já tinha valor; limpa = vital ou exame refeito abre medida nova;
   livre = ação que já é correção explícita (desfazer, excluir medida, tirar dose). */
function mudar(titulo, texto, fn, desfazer, op) {
  op = op || {};
  const antes = A;
  if (!op.livre && S.q && antes) {
    const f0 = foto(), hora = S.ctx.hora, eram = gravesTodos(S.ctx), gR = cp(S.guardaR), gE = cp(S.guardaE), b0 = cp(S.bruto), i0 = cp(S.invalido), med0 = S.ctx.medidas;
    fn(); podar();
    const sumiu = eram.length ? perdas(eram, gravesTodos(S.ctx)) : [];
    if (sumiu.length) {
      const s0 = foto(), limpa = !!(op.limpa && op.tinha);
      if (limpa) {
        S.ctx.sv = cp(f0.sv); S.ctx.e = cp(f0.e); S.ctx.hora = hora; S.guardaE = gE; S.bruto = cp(b0);
        novaMedida(); fn(); S.ctx.medidas[S.ctx.medidas.length - 1] = f0;
      } else { S.ctx.medidas = med0.concat([f0]); S.ctx.hora = agoraHora(); }
      S.duvida = {ctrl: op.ctrl || '', tinha: !!op.tinha, limpa: limpa, medida: f0, s0: s0, sumiu: sumiu, bruto: b0, nova: true};
      desfazer = () => {
        S.ctx.sv = cp(f0.sv); S.ctx.e = cp(f0.e); S.ctx.r = cp(f0.r); S.ctx.c = cp(f0.c); S.ctx.tempo = f0.tempo; S.ctx.pac = Object.assign(cp(f0.pac), {nome: S.ctx.pac.nome}); S.ctx.hora = hora;
        S.ctx.medidas = S.ctx.medidas.filter(m => m !== f0); S.guardaR = cp(gR); S.guardaE = cp(gE); S.bruto = cp(b0); S.invalido = cp(i0); S.duvida = null; devolverExames(f0); porBruto();
      };
    } else if (S.duvida && op.ctrl) S.duvida.ultimo = op.ctrl;
  } else fn();
  A = avaliar();
  const dif = [];
  if (antes) A.ranking.forEach(x => {
    const d = x.pontos - (antes.ranking.filter(y => y.id === x.id)[0] || {pontos: 0}).pontos;
    if (d) dif.push({id: x.id, d: d});
  });
  dif.sort((a, b) => Math.abs(b.d) - Math.abs(a.d));
  const velhos = antes ? antes.sinais.map(s => s.id) : [];
  const novos = A.sinais.filter(s => velhos.indexOf(s.id) < 0);
  if (!texto && novos.length) texto = novos.map(s => String(s.texto).replace(/[.\s]+$/, '') + '.' + (s.porque ? ' ' + s.porque : '')).join(' ');
  if (titulo) S.mudou = {titulo: titulo, texto: texto, dif: dif, desfazer: desfazer || null};
  pintar();
  if (S.duvida && S.duvida.nova) { S.duvida.nova = false; const d = $('.duvida'); if (d) d.scrollIntoView({block: 'nearest'}); }
}

/* ---------- Tela de entrada ---------- */
let pasta = null, busca = '';
const app = $('#app');

function queixasDe(sistema) {
  return Object.keys(RR.queixas).map(k => RR.queixas[k]).filter(q => q && q.sistema === sistema);
}
const quem = () => { const p = S.ctx.pac, t = [p.nome.trim(), p.idade !== null ? num(p.idade) + ' anos' : ''].filter(Boolean).join(', '); return t ? ': ' + esc(t) : ''; };
function pintarEntrada() {
  const extras = Object.keys(RR.queixas).map(k => RR.queixas[k].sistema).filter(s => !PASTAS.some(p => p[0] === s));
  const pastas = PASTAS.concat(extras.map(s => [s, []]));
  const us = unidades(), u = S.ctx.unidade, emCurso = !!S.q && temDados(), falhas = lista(RR.falhasCarga);
  if (!pasta) pasta = (pastas.filter(p => queixasDe(p[0]).length)[0] || pastas[0])[0];
  app.className = 'entrada';
  app.innerHTML = `
  <header class="topo"><strong class="marca">Receita Rápida</strong><span class="topo-meio"></span>
    ${S.q ? '<button class="bt claro" data-a="voltar">Voltar ao atendimento</button>' : ''}${emCurso ? '<button class="bt claro" data-a="novo">Novo paciente</button>' : ''}</header>
  ${emCurso ? `<p class="em-curso"><b>Paciente em atendimento${quem()}.</b> Outra queixa mantém o paciente e os sinais vitais. Se for outra pessoa, clique em Novo paciente.</p>` : ''}
  ${falhas.length ? `<p class="em-curso falha"><b>Não carregou: ${esc(falhas.join(', '))}.</b> O capítulo desse arquivo pode estar incompleto ou ausente. Os outros funcionam.</p>` : ''}
  <main class="gaveteiro">
    <section class="g-col"><h2>Unidade</h2>
      ${us.length ? us.map(x => `<button class="linha-op" data-a="unidade" data-id="${esc(x.id)}" aria-pressed="${!!u && u.id === x.id}">
        <b>${esc(x.nome)}</b><span>${esc([x.cidade, x.uf].filter(Boolean).join(' – '))}</span></button>`).join('')
        : '<p class="nota">A lista de unidades não carregou. Dá para atender, mas os documentos saem sem cabeçalho.</p>'}
    </section>
    <section class="g-col"><h2>Sistema</h2>
      ${pastas.filter(p => queixasDe(p[0]).length).map(p => `<button class="linha-op curta" data-a="pasta" data-id="${esc(p[0])}" aria-pressed="${pasta === p[0] && !busca}"><b>${esc(p[0])}</b></button>`).join('')}
      <p class="nota obra-t">Em construção</p>
      <div class="obra">${pastas.filter(p => !queixasDe(p[0]).length).map(p => `<button data-a="pasta" data-id="${esc(p[0])}" aria-pressed="${pasta === p[0] && !busca}">${esc(p[0])}</button>`).join('')}</div>
    </section>
    <section class="g-col larga"><h2><label for="busca">Queixa</label></h2>
      <input id="busca" type="text" autocomplete="off" placeholder="Buscar queixa ou suspeita" value="${esc(busca)}">
      <div id="achados"></div>
    </section>
  </main>`;
  pintarAchados(pastas);
}
function pintarAchados(pastas) {
  const alvo = $('#achados'), b = semAcento(busca).trim();
  let prontas, futuras;
  if (b) {
    prontas = Object.keys(RR.queixas).map(k => RR.queixas[k]).filter(q => semAcento([q.nome, q.sistema].concat(lista(q.hipoteses).map(h => h.nome)).join(' ')).indexOf(b) >= 0);
    futuras = []; (pastas || PASTAS).forEach(p => p[1].forEach(n => { if (semAcento(n + ' ' + p[0]).indexOf(b) >= 0) futuras.push(n); }));
  } else {
    prontas = queixasDe(pasta);
    futuras = ((pastas || PASTAS).filter(p => p[0] === pasta)[0] || ['', []])[1];
  }
  alvo.innerHTML = prontas.map(q => `<button class="queixa" data-a="abrir" data-id="${esc(q.id)}"><b>${esc(q.nome)}</b><span>${esc(q.visao)}</span><i>${S.q === q && temDados() || S.guardadas[q.id] ? 'Continuar' : 'Atender'}</i></button>`).join('')
    + (futuras.length ? `<p class="nota">Em construção</p><ul class="futuras">${futuras.map(n => `<li>${esc(n)}</li>`).join('')}</ul>` : '')
    + (!prontas.length && !futuras.length ? `<p class="nota">${b ? 'Nada encontrado com esse termo.' : 'O conteúdo desta pasta não carregou.'}</p>` : '');
}

/* ---------- Tela de atendimento: moldura e coluna do paciente (montadas uma vez, para não atrapalhar a digitação) ---------- */
function campo(id, rotulo, un, extra) {
  return `<div class="campo${id === 'v-pasHabitual' ? ' habitual' : ''}"><label for="${id}">${rotulo}</label><div class="cx"><input id="${id}" type="text" inputmode="decimal" autocomplete="off" ${extra || ''}${id === 'v-pasHabitual' ? ' placeholder="opcional"' : ''} aria-describedby="${id}-e"><span>${un}</span></div><p class="erro" id="${id}-e"></p>${id.slice(0, 2) === 'v-' ? `<p class="antes" id="${id}-a"></p>` : ''}</div>`;
}
function montarAtendimento() {
  const q = S.q, grupos = [['comorbidade', 'Comorbidades'], ['evento', 'Eventos prévios'], ['remedio', 'Remédios em uso']];
  const ex = RR.exames[q.id] || {};
  if (lista(q.contexto).some(x => !grupos.some(g => g[0] === x.grupo))) grupos.push([null, 'Outros dados']);
  app.className = 'atender';
  app.innerHTML = `
  <header class="topo">
    <strong class="marca">Receita Rápida</strong>
    <button class="bt claro" data-a="queixas" title="Voltar à lista de queixas">${esc(String(q.nome).split(' (')[0])}<small>trocar</small></button>
    <span class="topo-meio"></span>
    <label class="so-leitor" for="sel-un">Unidade</label>
    <select id="sel-un"><option value="">Escolher unidade</option>${unidades().map(u => `<option value="${esc(u.id)}">${esc(u.nome)}</option>`).join('')}</select>
    <button class="bt claro" data-a="novo">Novo paciente</button>
  </header>
  <div id="faixa" aria-live="assertive"></div>
  <nav class="pulos"><button data-a="pular" data-id="c-esq">Paciente</button><button data-a="pular" data-id="c-meio">Perguntas</button><button data-a="pular" data-id="c-dir">Raciocínio</button></nav>
  <main class="colunas">
    <section class="col esq" id="c-esq" aria-label="Paciente" tabindex="-1">
      <div class="seg cheio" role="group" aria-label="Faixa etária"><button aria-pressed="true">Adulto</button><button disabled title="Aguarda o material do médico">Pediátrico: aguardando</button></div>
      <div class="campo"><label for="nome">Nome (só para os documentos)</label><input id="nome" type="text" autocomplete="off" spellcheck="false" maxlength="120"></div>
      <div class="dupla">${campo('p-idade', 'Idade', 'anos')}${campo('p-peso', 'Peso', 'kg')}</div>
      <div class="seg cheio" role="group" aria-label="Sexo"><button data-a="sexo" data-id="F">Feminino</button><button data-a="sexo" data-id="M">Masculino</button></div>
      <div class="chips" id="so-f" hidden><button class="chip" data-a="gestante">Gestante</button><button class="chip" data-a="amamentando">Amamentando</button></div>
      <div id="ig" hidden>${campo('p-igSemanas', 'Idade gestacional', 'semanas')}</div>
      <div id="av-peso"></div>
      <p class="erro" id="menor"></p>
      <div class="h-linha"><h2>Sinais vitais</h2><button class="bt" id="reav" data-a="reavaliar" title="Guarda esta medida com a hora e abre uma nova">Reavaliar</button></div>
      <div id="duvida"></div>
      <div class="dupla">${VITAIS.map(v => campo('v-' + v[0], v[1], v[2])).join('')}</div>
      <div id="calculados"></div>
      <div id="medidas"></div>
      <div id="dado"></div>
      <div id="sinais"></div>
      ${lista(q.tempos).length ? `<h2 id="s-tempo">Tempo de início</h2><div class="chips">${lista(q.tempos).map(t => `<button class="chip" data-a="tempo" data-id="${esc(t.id)}" title="${esc(t.porque)}">${esc(t.rotulo)}</button>`).join('')}</div>` : ''}
      ${grupos.map(g => { const xs = lista(q.contexto).filter(x => g[0] === null ? !grupos.some(y => y[0] === x.grupo) : x.grupo === g[0]); return xs.length ? `<h2>${g[1]}</h2><div class="chips">${xs.map(x => `<button class="chip" data-a="contexto" data-id="${esc(x.id)}" title="${esc(x.porque)}">${esc(x.rotulo)}</button>`).join('')}</div>` : ''; }).join('')}
    </section>
    <section class="col meio" id="c-meio" aria-label="Perguntas e exame" tabindex="-1">
      <nav class="etapas" id="etapas"></nav>
      <div id="perguntas"></div>
      <div id="respondidas"></div>
      <div id="exame"></div>
      <div id="pedir"></div>
      ${lista(ex.interpretar).length ? `<section class="bloco" id="s-lab"><h2>Resultados</h2><p class="nota">Digite só o que tiver. Campo vazio fica como não feito.</p><div class="labs">
        ${ex.interpretar.map(x => `<div class="lab"><div class="lab-l"><label for="l-${esc(x.id)}">${esc(x.nome)}</label>
          <div class="cx"><input id="l-${esc(x.id)}" data-lab="${esc(x.id)}" type="text" inputmode="decimal" autocomplete="off" aria-describedby="l-${esc(x.id)}-r"><span>${esc(x.unidade)}</span></div></div>
          <div class="lab-r" id="l-${esc(x.id)}-r"></div></div>`).join('')}</div></section>` : ''}
    </section>
    <section class="col dir" id="c-dir" aria-label="Raciocínio" tabindex="-1"></section>
    <section id="gaveta" hidden aria-label="Documentos"></section>
  </main>
  <footer class="barra" id="barra"></footer>`;
  $('#sel-un').value = S.ctx.unidade ? S.ctx.unidade.id : '';
  $('#nome').value = S.ctx.pac.nome;
  Object.keys(S.bruto).forEach(id => { const el = document.getElementById(id); if (el) el.value = S.bruto[id]; });
}

/* ---------- Pintura ---------- */
const conferir = x => x && x.conferir ? ' <span class="selo">a conferir</span>' : '';
function fonte(f) {
  if (!f) return '';
  const um = id => { const x = (S.q.fontes || {})[id]; return x ? x.texto + (x.ano && String(x.texto).indexOf(String(x.ano)) < 0 ? ', ' + x.ano : '') + (/^https?:/.test(x.url || '') ? ' ' + x.url : '') : String(id); };
  const html = t => esc(t).replace(/\(?(https?:\/\/[^\s)|]+)\)?/g, (m, u) => `<a href="${u}" target="_blank" rel="noopener noreferrer">abrir</a>`);
  return [].concat.apply([], lista(f).map(x => um(x).split(' | '))).map(t => `<span class="fonte">${html(t)}</span>`).join('');
}
const dobra = (id, titulo, corpo, cls) => corpo ? `<details class="dobra ${cls || ''}" data-d="${esc(id)}"${S.abertos[id] ? ' open' : ''}><summary>${titulo}</summary><div>${corpo}</div></details>` : '';
const itens = (xs, f) => lista(xs).length ? `<ul class="lst">${lista(xs).map(x => `<li>${f ? f(x) : esc(typeof x === 'string' ? x : x.texto)}</li>`).join('')}</ul>` : '';
const nomeHip = id => A.porId[id] ? A.porId[id].nome : id;

function pintar() {
  if (S.tela === 'entrada') { pintarEntrada(); return; }
  if (!A) A = avaliar();
  const ativo = document.activeElement, fk = ativo && ativo.getAttribute && ativo.getAttribute('data-f');
  pintarEsquerda(); pintarFaixa(); pintarPerguntas(); pintarExame(); pintarPedir(); pintarLab(); pintarDireita();
  gerarDocs(); pintarBarra(); pintarGaveta(false);
  if (fk && document.activeElement !== ativo) { const n = $$('[data-f]').filter(x => x.getAttribute('data-f') === fk)[0]; if (n) n.focus({preventScroll: true}); }
}

const temMedida = () => VITAIS.some(v => v[0] !== 'pasHabitual' && S.ctx.sv[v[0]] !== null) || Object.keys(S.ctx.e).length > 0;
function anterior(grupo, id) {
  const m = S.ctx.medidas.filter(x => x[grupo][id] !== null && x[grupo][id] !== undefined).slice(-1)[0];
  return m ? {v: m[grupo][id], hora: m.hora} : null;
}
/* Guarda a medida atual e abre outra em branco. O valor habitual e o que não muda com o tempo ficam. */
function novaMedida() {
  const c = S.ctx, m = foto();
  c.medidas = c.medidas.concat([m]);
  VITAIS.forEach(v => { if (v[0] === 'pasHabitual') return; c.sv[v[0]] = null; delete S.bruto['v-' + v[0]]; delete S.invalido['v-' + v[0]]; $('#v-' + v[0]).value = ''; });
  REFAZER.concat(REFAZER_SE_ALTERADO.filter(id => c.e[id] === 'alterado')).forEach(id => { delete c.e[id]; delete S.guardaE[id]; });
  /* O exame feito em outro capítulo também envelheceu: fica guardado na medida. */
  Object.keys(S.guardadas).forEach(k => { const e = S.guardadas[k].e; REFAZER.concat(REFAZER_SE_ALTERADO.filter(id => e[id] === 'alterado')).forEach(id => { delete e[id]; }); });
  c.hora = null;
}
const devolverExames = m => Object.keys(m.dados || {}).forEach(k => { if (S.guardadas[k]) S.guardadas[k].e = cp(m.dados[k].e); });

/* Contas com os sinais vitais: só com os dois dados presentes. */
function contas(sv) {
  return {pam: sv.pas !== null && sv.pad !== null && sv.pad < sv.pas ? Math.round((sv.pas + 2 * sv.pad) / 3) : null,
    ic: sv.fc !== null && sv.pas !== null ? num((sv.fc / sv.pas).toFixed(2)) : null};
}
function pintarContas() {
  const c = S.ctx, k = contas(c.sv), usa = c.c.betabloqueador;
  const linha = x => [x.pam !== null ? 'PAM ' + x.pam + ' mmHg' : '', x.ic !== null ? 'Índice de choque ' + x.ic : ''].filter(Boolean).join(' · ');
  const antes = c.medidas.map(m => ({h: m.hora, t: linha(contas(m.sv))})).filter(x => x.t);
  const corpo = (k.pam !== null ? '<p><b>PAM</b> (pressão arterial média) = (PAS + 2 × PAD) ÷ 3. É a pressão que empurra o sangue para os órgãos ao longo do ciclo. A diastólica pesa mais porque o coração passa mais tempo relaxado.</p>' : '')
    + (k.ic !== null ? `<p><b>Índice de choque</b> = FC ÷ PAS. Quando falta débito, o coração acelera antes de a pressão cair, e o índice sobe. Acima de 1, a FC já passou a PAS. Compare com a medida anterior.</p>
      <p><b>${usa ? 'Este paciente usa betabloqueador:' : 'Com betabloqueador,'}</b> a FC não sobe como deveria e o índice pode parecer bom mesmo em choque. Olhe a perfusão.</p><p>Sozinhos, não confirmam nem afastam choque.</p>` : '')
    + (antes.length ? '<p><b>Antes:</b> ' + antes.map(x => esc(x.h + ', ' + x.t)).join('; ') + '</p>' : '');
  $('#calculados').innerHTML = linha(k) ? dobra('contas', esc(linha(k)) + (usa && k.ic !== null ? ' <em>(usa betabloqueador)</em>' : ''), corpo, 'contas') : '';
}
/* Fica à vista mesmo se a hipótese ou o capítulo mudar. */
function pintarDado() {
  const v = volumes(), fora = S.ctx.feitos.filter(f => f.queixa !== S.q.id && !f.volume);
  $('#dado').innerHTML = (v.length ? `<div class="dado"><b>Volume dado: ${num(totalVolume())} mL</b><span>${v.map(f => esc(f.hora + ', ' + num(f.volume) + ' mL')).join('; ')}</span><button class="bt fantasma" data-a="tiravolume" data-f="tiravolume">tirar último</button></div>` : '')
    + (fora.length ? `<div class="dado"><b>Já feito neste paciente</b><span>${fora.map(f => esc(f.hora + ', ' + f.texto)).join('<br>')}</span></div>` : '');
}
function pintarEsquerda() {
  const c = S.ctx;
  const marca = (a, f) => $$(`#c-esq [data-a="${a}"]`).forEach(b => b.setAttribute('aria-pressed', String(!!f(b.getAttribute('data-id')))));
  marca('sexo', id => c.pac.sexo === id); marca('tempo', id => c.tempo === id); marca('contexto', id => c.c[id]); marca('gestante', () => c.pac.gestante);
  marca('amamentando', () => c.pac.amamentando);
  $('#so-f').hidden = c.pac.sexo !== 'F'; $('#ig').hidden = !c.pac.gestante;
  ['p-idade', 'p-peso', 'p-igSemanas'].concat(VITAIS.map(v => 'v-' + v[0])).forEach(id => {
    const e = S.invalido[id] || '';
    $('#' + id + '-e').textContent = e; $('#' + id).setAttribute('aria-invalid', String(!!e));
  });
  $('#menor').textContent = menor() ? 'Menor de 18 anos. ' + PEDIATRICO + ' Os red flags continuam ativos.' : '';
  VITAIS.forEach(v => { const a = v[0] === 'pasHabitual' || c.sv[v[0]] !== null ? null : anterior('sv', v[0]); $('#v-' + v[0] + '-a').textContent = a ? 'antes: ' + num(a.v) + ' (' + a.hora + ')' : ''; });
  const w = c.pac.peso, baixo = w !== null && w < 30;
  $('#av-peso').innerHTML = !menor() && w !== null && (baixo || w > 250) ? `<p class="trava"><b>Confira o peso: ${num(w)} kg.</b>${baixo && S.pesoOk !== w ? ' As doses ficam ocultas até você confirmar.</p><button class="bt" data-a="pesook">Confirmo ' + num(w) + ' kg</button>' : '</p>'}` : '';
  $('#reav').disabled = !temMedida();
  const cx = $('#duvida'), noLado = lugarDuvida() === 'esq';
  cx.innerHTML = noLado ? caixaDuvida() : '';
  if (noLado) {
    const g = S.duvida.ctrl[0], id = S.duvida.ctrl.slice(2), campoDe = x => { const e = document.getElementById(x); return e && e.parentNode.parentNode; };
    const alvo = g === 'v' ? campoDe('v-' + ({pas: 'pad', fc: 'fr', spo2: 'tax', glasgow: 'hgt'}[id] || id))
      : g === 'c' || g === 't' ? ($$(`#c-esq [data-a="${g === 'c' ? 'contexto' : 'tempo'}"]`).filter(b => b.getAttribute('data-id') === id)[0] || {}).parentNode
      : g === 'p' ? $('#c-esq [data-a="sexo"]').parentNode : $('#reav').parentNode;
    if (alvo && alvo.nextSibling !== cx) alvo.parentNode.insertBefore(cx, alvo.nextSibling);
  }
  const lin = (hora, sv) => `<b>${esc(hora)}</b><span>${VITAIS.every(v => v[0] === 'pasHabitual' || sv[v[0]] === null) ? 'sem sinais vitais' : `PA ${sv.pas === null ? '–' : sv.pas}x${sv.pad === null ? '–' : sv.pad} · FC ${sv.fc === null ? '–' : sv.fc} · SpO₂ ${sv.spo2 === null ? '–' : num(sv.spo2) + '%'}`}</span>`;
  $('#medidas').innerHTML = c.medidas.length ? `<h3>Medidas anteriores</h3>${c.medidas.map((m, i) => `<div class="medida">${lin(m.hora, m.sv)}<button class="bt fantasma" data-a="tiramedida" data-id="${i}" aria-label="Excluir a medida das ${esc(m.hora)}">excluir</button></div>`).join('')}` : '';
  pintarContas(); pintarDado();
  $('#sinais').innerHTML = A.sinais.map(s => `<div class="sinal ${esc(s.nivel)}"><b>${esc(s.texto)}</b>${s.nivel === 'grave' ? '<em>grave</em>' : s.nivel === 'atencao' ? '<em>atenção</em>' : ''}${dobra('sv-' + s.id, 'Por quê', esc(s.porque))}</div>`).join('');
}

function doseDe(p) {
  if (!p.dose) return '';
  const d = typeof p.dose === 'function' ? tentar('Dose: ' + p.texto, () => p.dose(S.ctx), 'Não foi possível calcular a dose') : p.dose, por = semDosePor();
  return d ? por ? `<span class="dose oculta">Dose oculta: ${esc(por)}</span>` : `<span class="dose">${esc(d)}</span>` : '';
}
/* Passo da conduta: id do conteúdo ou, se faltar, um fixo por hipótese e ordem. */
const idPasso = (p, hip, lado) => p.id || hip + '_' + lado + p.ordem;
const marcados = (id, hip) => S.ctx.feitos.filter(x => x.id === id && x.hipotese === hip);
const doses = () => S.ctx.feitos.filter(x => x.adrenalina);
const volumes = () => S.ctx.feitos.filter(x => x.volume > 0);
const totalVolume = () => volumes().reduce((t, x) => t + x.volume, 0);
/* mL de uma vez neste passo. null = não dá para calcular (falta dado ou a dose está oculta): nunca vira zero. */
function mlDe(p) {
  const v = semDosePor() ? null : typeof p.mlDose === 'function' ? tentar('Volume: ' + p.texto, () => p.mlDose(S.ctx), null) : p.mlDose;
  return typeof v === 'number' && isFinite(v) && v > 0 ? Math.round(v) : null;
}
function linhaVolume(x, curto) {
  const m = marcados(x.id, x.hip); if (!m.length) return '';
  if (curto) return `<span class="doses"><b>Total ${num(totalVolume())} mL</b>, às ${esc(m[m.length - 1].hora)} <button class="bt fantasma" data-a="tiravolume">tirar último</button></span>`;
  return `<span class="doses"><b>${num(m.reduce((t, f) => t + (f.volume || 0), 0))} mL neste passo</b> última vez às ${esc(m[m.length - 1].hora)}. Total dado: ${num(totalVolume())} mL <button class="bt fantasma" data-a="tiravolume">tirar último</button></span>`;
}
function passosDe(c, hip, lado) {
  return lista(c && (lado === 'n' ? c.seNaoResponder : c.passos))
    .map(p => ({p: p, id: idPasso(p, hip, lado), hip: hip, lado: lado}))
    .filter(x => visivel(x.p, 'Passo') || marcados(x.id, hip).length)
    .sort((a, b) => (a.p.ordem || 0) - (b.p.ordem || 0));
}
const minutos = f => Math.max(0, Math.floor((Date.now() - f.quando) / 60000));
const textoRelogio = f => { const m = minutos(f); return 'última às ' + f.hora + ', há ' + m + ' min' + (m >= 5 ? '. Reavaliar: repetir se persistir' : ''); };
const spanRelogio = f => `<span class="relogio${minutos(f) >= 5 ? ' passou' : ''}" data-relogio="1">${esc(textoRelogio(f))}</span>`;
function botaoFeito(x, curto) {
  if (x.p.acao === false) return '';   // alerta ou raciocínio, não é algo que se faz
  const dados = `data-id="${esc(x.id)}" data-h="${esc(x.hip)}" data-l="${x.lado}" data-f="${curto ? 'fx' : 'pf'}-${esc(x.hip + x.id)}"`, m = marcados(x.id, x.hip);
  if (x.p.volume) {
    const ml = mlDe(x.p);
    return ml === null ? `<button class="feito" disabled>${semDosePor() ? 'Dose oculta' : S.ctx.pac.peso === null ? 'Informe o peso' : 'Sem volume calculado'}</button>`
      : `<button class="feito" data-a="feito" ${dados}>${m.length ? 'Mais ' + num(ml) + ' mL' : curto ? num(ml) + ' mL feito?' : 'Marcar feito: ' + num(ml) + ' mL'}</button>`;
  }
  if (!x.p.adrenalina) return `<button class="feito" data-a="feito" ${dados} aria-pressed="${!!m.length}">${m.length ? 'Feito ' + m[0].hora : curto ? 'Feito?' : 'Marcar feito'}</button>`;
  const n = doses().length;
  return `<button class="feito" data-a="feito" ${dados}>${n ? 'Marcar ' + (n + 1) + 'ª dose' : curto ? 'Feita?' : 'Marcar feito'}</button>`;
}
function linhaDoses() {
  const d = doses(); if (!d.length) return '';
  return `<span class="doses"><b>${d.length} ${d.length > 1 ? 'doses' : 'dose'}</b> ${spanRelogio(d[d.length - 1])} <button class="bt fantasma" data-a="tiradose">tirar última</button></span>`;
}
setInterval(() => { const d = S && doses(); if (d && d.length) $$('[data-relogio]').forEach(e => { const f = d[d.length - 1]; e.textContent = textoRelogio(f); e.className = 'relogio' + (minutos(f) >= 5 ? ' passou' : ''); }); }, 10000);
/* A tela só pergunta da bomba se algum passo (ou a dose dele) mudar com a resposta. */
function dependeDaBomba(xs) {
  const ver = v => { const c = Object.assign({}, S.ctx, {recurso: {bomba: v}});
    return lista(xs).filter(p => !p.se || tentar('Passo ' + p.id, () => p.se(c), true)).map(p => p.texto + (typeof p.dose === 'function' ? tentar('Dose: ' + p.texto, () => p.dose(c), '') : '')).join('|'); };
  return ver('sim') !== ver('nao');
}
const pedeBomba = x => /^informar_bomba/.test(x.id);
const parBomba = () => par('bomba', 'bomba', S.ctx.recurso.bomba, [['sim', 'Sim'], ['nao', 'Não']], 'Tem bomba de infusão?');

/* Hipótese que tem capítulo próprio: abre levando o paciente. */
const CAPITULO = {anafilatico: 'reacao-alergica'}, ROTULO_CAP = {'reacao-alergica': 'reação alérgica'};
function atalho(hip, onde) {
  const id = CAPITULO[hip], q = RR.queixas[id]; if (!id || id === S.q.id) return '';
  return q ? `<button class="bt cheio atalho" data-a="abrir" data-id="${esc(id)}" data-f="cap-${onde}">Abrir capítulo de ${esc(ROTULO_CAP[id] || q.nome)}</button>` : `<p class="nota">O capítulo de ${esc(ROTULO_CAP[id])} não carregou.</p>`;
}
/* Na faixa vai a primeira frase inteira, nunca texto cortado. O resto está na conduta. */
const frase1 = t => String(t || '').split(/\.\s+(?=[A-ZÀ-Ú])/)[0].replace(/[.\s]+$/, '') + '.';
function pintarFaixa() {
  const f = $('#faixa'), g = A.grave;
  const fora = A.outros.filter(o => o.tipo === 'h' && !(g && CAPITULO[o.id] === S.q.id));   // anafilático já virou a anafilaxia daqui
  const outra = fora.length ? `<div class="faixa outra"><b>${fora.map(o => esc(o.nome)).join('; ')}: critério atingido neste paciente.</b> <span>Continua valendo.</span> <button class="bt fantasma" data-a="abrir" data-id="${esc(fora[0].queixa)}" data-f="fora">Ver conduta em ${esc(fora[0].capitulo)}</button></div>` : '';
  if (!g) { f.innerHTML = outra; return; }
  const h = g.hipotese, rec = S.recolhido === g.id, passos = passosDe((S.q.condutas || {})[h], h, 'p').filter(x => visivel(x.p, 'Passo')).slice(0, 4);
  const item = (x, i) => {
    if (pedeBomba(x)) return `<li><i>${i + 1}</i><div><b>Tem bomba de infusão?</b></div>${parBomba()}</li>`;
    const p = x.p, m = marcados(x.id, h), pronto = p.adrenalina ? doses().length > 0 : m.length > 0;
    const curta = p.doseCurta ? tentar('Dose curta: ' + p.texto, () => p.doseCurta(S.ctx), null) : null;
    const texto = curta && !p.adrenalina ? curta : frase1(p.texto);
    return `<li class="${pronto ? 'pronto' : ''}${p.adrenalina ? ' adr' : ''}"><i>${i + 1}</i><div title="${esc(p.texto)}"><b>${esc(texto)}</b>${p.adrenalina ? `${curta && !semDosePor() ? `<span class="dose">${esc(curta)}</span>` : doseDe(p)}${linhaDoses()}` : p.volume ? linhaVolume(x, true) : ''}</div>${botaoFeito(x, true)}</li>`;
  };
  const larg = passos.map(x => x.p.adrenalina ? '1.6fr' : marcados(x.id, h).length ? '.85fr' : '1fr').join(' ');
  f.innerHTML = outra + `<div class="faixa${rec ? ' rec' : ''}"><div class="faixa-t"><strong>${esc(nomeHip(h))}: ${formal(g.id) ? 'critério atingido' : esc(String(g.titulo).replace(/^./, m => m.toLowerCase()))}${g.hora ? ' às ' + g.hora : ''}</strong>${passos.some(x => x.p.conferir) ? '<span class="selo">doses a conferir</span>' : ''}
    <span class="ex">${esc(menor() ? PEDIATRICO : frase1(explicar(g)))}</span>
    ${atalho(h, 'fx')}<button class="bt fantasma" data-a="recolher" data-f="recolher">${rec ? 'Mostrar conduta' : 'Recolher'}</button></div>
    ${rec ? '' : `<ol class="minuto" style="grid-template-columns:${larg}">${passos.map(item).join('')}</ol>`}</div>`;
}

/* Devolve aos campos o que está em S.bruto. */
function porBruto() { ['p-idade', 'p-peso', 'p-igSemanas'].concat(VITAIS.map(v => 'v-' + v[0])).forEach(id => { $('#' + id).value = S.bruto[id] || ''; }); }
function caixaDuvida() {
  const d = S.duvida; if (!d) return '';
  const vital = d.ctrl.slice(0, 2) === 'v:', o = d.sumiu.map(nomeGrave).join('; ');
  const t = d.tinha ? (vital ? ['É correção de digitação ou nova medida?', 'Nova medida'] : ['É correção ou o quadro mudou agora?', 'O quadro mudou']) : ['Com este dado, sai o alerta. Retirar?', 'Manter o alerta'];
  return `<div class="trava duvida" role="alert"><p><b>${t[0]}</b></p><p>Sairia: ${esc(o)}. Até você responder, continua valendo.</p><button class="bt" data-a="ehnova" data-f="ehnova">${t[1]}</button> <button class="bt" data-a="ehcorrecao" data-f="ehcorrecao">${d.tinha ? 'Correção' : 'Retirar'}</button></div>`;
}
/* Onde a pergunta aparece: na linha do controle; se a linha saiu da lista ou foi o cartão, na caixa do que mudou. */
function lugarDuvida() {
  const d = S.duvida; if (!d) return '';
  const g = d.ctrl[0], id = d.ctrl.slice(2);
  if (g === 'r') return d.tinha ? (S.ctx.r[id] ? d.ctrl : 'respondidas') : 'cartao';
  return g === 'e' && A.exame.some(x => x.id === id) ? d.ctrl : 'esq';
}
function pintarPerguntas() {
  const p = atual(A), resp = A.perguntas.filter(x => S.ctx.r[x.id]), n = resp.length + A.fila.length, op = A.opcionais.filter(x => x !== p);
  const fis = A.exame.filter(x => !ehUS(x)), exF = fis.filter(x => S.ctx.e[x.id]).length;
  $('#etapas').innerHTML = `<button data-a="pular" data-id="perguntas">Perguntas <b>${resp.length}/${n}</b></button>${resp.length ? '<button data-a="pular" data-id="respondidas">Respondidas</button>' : ''}<button data-a="pular" data-id="exame">Exame físico <b>${exF}/${fis.length}</b></button>${fis.length < A.exame.length ? '<button data-a="irus">Ultrassom</button>' : ''}<button data-a="pular" data-id="pedir">Exames complementares</button>`;
  const m = S.mudou;
  const mud = m ? `<div class="mudou"><div class="mudou-t"><b>${esc(m.titulo)}</b>${m.desfazer ? '<button class="bt fantasma" data-a="desfazer" data-f="desfazer">Desfazer</button>' : ''}</div>
    ${m.dif.length ? `<p class="setas">${m.dif.slice(0, 4).map(d => `<span class="${d.d > 0 ? 'sobe' : 'desce'}">${d.d > 0 ? '▲ subiu' : '▼ desceu'} ${esc(nomeHip(d.id))}</span>`).join('')}</p>` : ''}
    ${m.texto ? `<p>${esc(m.texto)}</p>` : ''}</div>` : '';
  const i = p ? A.fila.indexOf(p) : -1;
  const outras = A.fila.filter(x => x !== p), opc = !!p && A.opcionais.indexOf(p) >= 0, prox = S.todasProx ? outras : outras.slice(0, 4);
  $('#perguntas').innerHTML = (p ? `<section class="pergunta" aria-live="polite">
      <div class="p-sobre"><span>${p.essencial && !opc ? 'Essencial: muda a conduta' : 'Opcional: refina a hipótese'}</span>
        <span class="p-nav"><button class="bt fantasma" data-a="ant" data-f="ant" aria-label="Pergunta anterior" ${i <= 0 ? 'disabled' : ''}>←</button><span>faltam ${A.fila.length}</span><button class="bt fantasma" data-a="seg" data-f="seg" aria-label="Próxima pergunta" ${opc && A.fila.length ? '' : i >= A.fila.length - 1 ? 'disabled' : ''}>→</button></span></div>
      <h1>${esc(p.texto)}</h1>
      <div class="simnao"><button data-a="resp" data-id="${esc(p.id)}" data-v="sim" data-f="sim">Sim <kbd>S</kbd></button><button data-a="resp" data-id="${esc(p.id)}" data-v="nao" data-f="nao">Não <kbd>N</kbd></button></div>
      <p class="porque"><b>Por que perguntar.</b> ${esc(p.porque)}</p>
      ${dobra('mudaria', 'O que muda com sim e com não', `<p><b>Sim:</b> ${esc((p.sim || {}).texto)}</p><p><b>Não:</b> ${esc((p.nao || {}).texto)}</p>`)}
    </section>` : `<section class="pergunta fim"><h1>${op.length ? 'Já dá para agir' : A.perguntas.length ? 'Perguntas concluídas' : 'Sem perguntas neste conteúdo'}</h1><p class="porque">${op.length ? 'As perguntas que mudam esta conduta foram respondidas. ' : ''}Siga para o exame físico, logo abaixo.</p></section>`)
    + mud + (lugarDuvida() === 'cartao' ? caixaDuvida() : '')
    + (prox.length ? `<section class="bloco"><h2>Próximas</h2>${prox.map(x => `<button class="prox" data-a="foco" data-id="${esc(x.id)}" data-f="foco-${esc(x.id)}">${esc(x.texto)}${x.essencial ? '<em>essencial</em>' : ''}</button>`).join('')}
      ${outras.length > 4 ? `<button class="bt fantasma" data-a="todasprox" data-f="todasprox">${S.todasProx ? 'Mostrar menos' : 'Ver as ' + outras.length + ' que faltam'}</button>` : ''}</section>` : '')
    + (op.length ? `<div class="opc">${dobra('opcionais', 'Opcionais (' + op.length + ')', '<p>Não mudam a conduta de agora. Ajudam a refinar a hipótese e o SOAP.</p>' + op.map(x => `<button class="prox" data-a="foco" data-id="${esc(x.id)}" data-f="foco-${esc(x.id)}">${esc(x.texto)}</button>`).join(''))}</div>` : '');
  $('#respondidas').style.order = p ? 0 : 1; $('#exame').style.order = 0;   // acabou de perguntar: o exame físico sobe
  const onde = lugarDuvida();
  $('#respondidas').innerHTML = (resp.length || onde === 'respondidas' ? `<section class="bloco"><h2>Respondidas</h2>${onde === 'respondidas' ? caixaDuvida() : ''}<p class="nota">Clique na resposta marcada para desmarcar.</p>${resp.map(x => `<div class="feita"><span>${esc(x.texto)}${sintomas().indexOf(x.id) >= 0 && S.ctx.r[x.id] === 'sim' && S.ctx.medidas.some(m => m.r[x.id] === 'sim') ? ' <em>sintoma da chegada</em>' : ''}</span>${par('resp', x.id, S.ctx.r[x.id], [['sim', 'Sim'], ['nao', 'Não']], x.texto)}</div>${onde === 'r:' + x.id ? caixaDuvida() : ''}`).join('')}</section>` : '');
}
function par(acao, id, v, ops, rotulo) {
  return `<div class="seg" role="group" aria-label="${esc(rotulo)}">${ops.map(o => `<button data-a="${acao}" data-id="${esc(id)}" data-v="${o[0]}" data-f="${acao}-${esc(id)}-${o[0]}" class="${o[0] === 'alterado' ? 'alt' : ''}" aria-pressed="${v === o[0]}">${o[1]}</button>`).join('')}</div>`;
}

function pintarExame() {
  const fis = A.exame.filter(x => !ehUS(x)), us = A.exame.filter(ehUS);
  const linha = x => {
    const v = S.ctx.e[x.id], an = v ? null : anterior('e', x.id), u = ehUS(x);
    const estado = u ? (v ? '' : 'Não feito') : esc(x.sistema) + (x.essencial && !v ? ' · <em>essencial, não examinado</em>' : v ? '' : ' · não examinado');
    return `<div class="manobra" id="ex-${esc(x.id)}"><div class="m-l"><div><b>${esc(x.manobra)}</b><span>${estado}${an ? ` · antes: ${an.v} (${an.hora})` : ''}</span></div>
      ${par('exame', x.id, u ? v || 'nao_feito' : v, (u ? [['nao_feito', 'Não feito']] : []).concat([['normal', 'Normal'], ['alterado', 'Alterado']]), x.manobra)}</div>${lugarDuvida() === 'e:' + x.id ? caixaDuvida() : ''}
      ${v === 'alterado' && x.alterado ? `<p class="alterou"><b>Alterado.</b> ${esc(x.alterado.texto)}</p>` : ''}
      ${dobra('ex-' + x.id, 'Como fazer e por quê', `<p>${esc(x.como)}</p><p>${esc(x.porque)}</p>`)}</div>`;
  };
  const feitosUS = us.filter(x => S.ctx.e[x.id]), alt = feitosUS.filter(x => S.ctx.e[x.id] === 'alterado');
  const resumo = !feitosUS.length ? 'opcional, nenhum feito' : feitosUS.length + ' de ' + us.length + (feitosUS.length > 1 ? ' feitos' : ' feito') + (alt.length ? ', ' + alt.length + (alt.length > 1 ? ' alterados' : ' alterado') : '');
  if (us.some(x => lugarDuvida() === 'e:' + x.id)) S.abertos.us = true;
  $('#exame').innerHTML = (fis.length ? `<section class="bloco"><h2>Exame físico</h2>${fis.map(linha).join('')}</section>` : '')
    + (us.length ? `<section class="bloco us" id="s-us">${dobra('us', `<b>${ULTRASSOM}</b> <span class="${alt.length ? 'alt' : ''}">${resumo}</span>`, us.map(linha).join(''))}</section>` : '');
}

function pedidos() {
  return lista((RR.exames[S.q.id] || {}).pedir).filter(x => visivel(x, 'Exame'));
}
const pedido = x => S.op.ped[x.id] !== undefined ? S.op.ped[x.id] : x.prioridade === 'pedir';
function pintarPedir() {
  const xs = pedidos(), nao = xs.filter(x => x.prioridade === 'nao_pedir'), sim = xs.filter(x => x.prioridade !== 'nao_pedir');
  sim.sort((a, b) => (a.prioridade === 'pedir' ? 0 : 1) - (b.prioridade === 'pedir' ? 0 : 1));
  const mais = x => [['Quando', x.quando], ['O que muda', x.muda], ['Se vier normal', x.seNormal], ['Sem esse exame', x.semRecurso], ['Fonte', x.fonte]].filter(y => y[1]).map(y => `<p><b>${y[0]}:</b> ${y[0] === 'Fonte' ? fonte(y[1]) : esc(y[1])}</p>`).join('');
  $('#pedir').innerHTML = xs.length ? `<section class="bloco"><h2>Exames complementares</h2>
    ${sim.length ? '<p class="nota">Os marcados entram no pedido de exames.</p>' : A.redflags.length || A.grave ? '<p class="nota">Sem exame sugerido pelos dados até agora. Há red flag: decida pelo quadro.</p>' : '<p class="nota">Pelos dados até agora, nenhum exame é necessário.</p>'}
    ${sim.map(x => `<div class="pedir"><label class="ck"><input type="checkbox" data-ped="${esc(x.id)}" data-f="ped-${esc(x.id)}" ${pedido(x) ? 'checked' : ''}><span><b>${esc(x.nome)}</b> <em>${PRIORIDADE[x.prioridade] || esc(x.prioridade)}</em></span></label><p>${esc(x.motivo)}</p>${dobra('pd-' + x.id, 'O que muda na conduta', mais(x))}</div>`).join('')}
    ${nao.length ? `<div class="nao-pedir"><h3>Não precisa pedir</h3>${nao.map(x => `<p><b>${esc(x.nome)}.</b> ${esc(x.motivo)}</p>`).join('')}</div>` : ''}</section>` : '';
}

function pintarLab() {
  lista((RR.exames[S.q.id] || {}).interpretar).forEach(x => {
    const alvo = document.getElementById('l-' + x.id + '-r'), el = document.getElementById('l-' + x.id); if (!alvo) return;
    const v = S.ctx.lab[x.id], inv = S.invalido['l-' + x.id], fx = faixa(x);
    const ref = fx && (fx.min != null || fx.max != null) ? 'Referência: ' + (fx.min != null && fx.max != null ? num(fx.min) + ' a ' + num(fx.max) : fx.max != null ? 'até ' + num(fx.max) : 'a partir de ' + num(fx.min)) : 'Sem faixa de referência';
    let h = `<p class="nota">${esc(ref)}</p>`, cls = '';
    if (inv) { h = `<p class="erro">${esc(inv)}</p>`; }
    else if (v !== undefined && (!fx || (fx.min == null && fx.max == null))) {
      cls = 'semref'; h = `<p><b>Compare com o limite do laudo.</b> O app não tem referência para este exame.</p><p><b>Se acima:</b> ${esc(x.alto)}</p><p><b>Se abaixo:</b> ${esc(x.baixo)}</p>`;
    }
    else if (v !== undefined) {
      const cr = x.critico || {}, baixo = fx.min != null && v < fx.min, alto = fx.max != null && v > fx.max;
      const crit = (cr.abaixo != null && v < cr.abaixo) || (cr.acima != null && v > cr.acima);
      cls = crit ? 'critico' : (alto || baixo) ? 'fora' : 'dentro';
      h = `<p><b>${alto ? 'Alto' : baixo ? 'Baixo' : crit ? 'Conferir agora' : 'Dentro da referência'}${crit ? ', valor crítico' : ''}.</b> ${esc(alto ? x.alto : baixo ? x.baixo : ref)}</p>`;
    }
    if (v !== undefined && S.lido['l-' + x.id]) h = `<p class="lido">${esc(S.lido['l-' + x.id])} ${esc(x.unidade)}</p>` + h;
    if (cls === 'dentro' && x.falseia) {   // só as frases sobre valor normal: é o que engana quem olha rápido
      const fr = lista(x.falseia).join('. ').split(/\.\s+/).filter(f => /normal|escond/i.test(f)).map(f => f.replace(/\.$/, '')).join('. ');
      if (fr) h += `<p class="cuidado">${/^normal/i.test(fr) ? '' : '<b>Valor normal também engana.</b> '}${esc(fr)}.</p>`;
    }
    const mais = (x.falseia ? `<p><b>O que falseia:</b> ${esc(lista(x.falseia).join('; '))}</p>` : '') + (x.fonte ? `<p><b>Fonte:</b> ${fonte(x.fonte)}</p>` : '');
    alvo.className = 'lab-r ' + cls; alvo.parentNode.className = 'lab' + (cls || inv ? ' com' : ''); alvo.innerHTML = h + (cls ? dobra('lab-' + x.id, 'O que falseia e fonte', mais) : '');
    el.setAttribute('aria-invalid', String(!!inv));
  });
}
function faixa(x) { return x.faixa ? tentar('Faixa de ' + x.nome, () => typeof x.faixa === 'function' ? x.faixa(S.ctx) : x.faixa, null) : null; }

/* Destino: a única fonte é a função destino() do conteúdo. Sem ela, vale o campo fixo da conduta. */
function nomeItem(id) {
  const v = VITAIS.filter(x => x[0] === id)[0], p = lista(S.q.perguntas).filter(x => x.id === id)[0], e = lista(S.q.exame).filter(x => x.id === id)[0];
  return v ? (id === 'pas' ? 'PA' : v[1]) : p ? p.texto : e ? 'Exame: ' + e.manobra : String(id);
}
function destinoDe(P) {
  const c = (S.q.condutas || {})[P] || {};
  const r = typeof S.q.destino === 'function' ? tentar('Destino', () => S.q.destino(S.ctx, P), {destino: 'a_definir', texto: 'Não foi possível calcular o destino.'}) : null;
  if (!r || !DESTINO[r.destino]) return {destino: c.destino, texto: c.destinoTexto, motivos: [], faltam: [], fixo: true};
  const d = {destino: r.destino, texto: String(r.texto || '').replace(/^Destino a definir\s*[:.]?\s*/i, '').replace(/^./, m => m.toUpperCase()), motivos: lista(r.motivos), faltam: lista(r.faltam).filter(x => !lista(S.q.exame).some(e => e.id === x && ehUS(e)))};
  /* Transferência já decidida: não cobrar item que nem está na tela para responder. */
  if (d.destino === 'transferencia') d.faltam = d.faltam.filter(x => VITAIS.some(v => v[0] === x) || A.perguntas.concat(A.exame).some(p => p.id === x) || !lista(S.q.perguntas).concat(lista(S.q.exame)).some(p => p.id === x));
  if (d.destino === 'alta' && (A.grave || A.redflags.some(f => f.agora))) { d.destino = 'a_definir'; d.texto = A.grave ? 'Houve critério grave neste atendimento: sem alta por enquanto.' : 'Há red flag em aberto: sem alta por enquanto.'; }
  if (d.destino === 'alta' && A.outros.length) { d.destino = 'a_definir'; d.texto = 'Há alerta em outro capítulo deste paciente: ' + A.outros.map(o => o.nome).join('; ') + '. Sem alta por enquanto.'; }
  if (d.destino === 'transferencia') d.faltam = d.faltam.filter(x => !A.opcionais.some(p => p.id === x));
  return d;
}
const semMedir = () => [['pas', 'PA'], ['fc', 'FC'], ['fr', 'FR'], ['spo2', 'SpO₂']].filter(v => S.ctx.sv[v[0]] === null);
const abertos = () => A.faltam.length + semMedir().length + (lista(S.q.tempos).length && !S.ctx.tempo ? 1 : 0);
function pintarDireita() {
  const cr = A.criterio, P = A.principal, dir = $('#c-dir'), pos = dir.scrollTop;
  let topo;
  if (P) {
    const h = A.porId[P];
    const origem = S.escolha ? 'Escolhida por você' : cr ? (formal(cr.id) ? 'Critério atingido' : 'Regra do app') + quandoFoi(cr) : 'Hipótese mais forte até agora';
    topo = `<p class="origem">${origem}</p><p class="lider ${h.gravidade === 'grave' ? 'grave' : ''}">${esc(h.nome)}</p>
      ${cr ? `<p>${S.escolha && cr.hipotese !== P ? `<b>Atenção: o critério de ${esc(nomeHip(cr.hipotese))} continua atingido.</b> ` : `<b>${esc(cr.titulo)}.</b> `}${esc(explicar(cr))}</p>${dobra('fcrit', 'Fonte do critério', fonte(cr.fonte))}` : `<p>${esc(h.resumo)}</p>`}
      ${atalho(P, 'cab') || (cr ? atalho(cr.hipotese, 'cab') : '')}
      ${S.escolha ? '<button class="bt fantasma" data-a="escolha" data-id="" data-f="desescolher">Voltar à sugestão do app</button>' : ''}
      ${(S.q.condutas || {})[P] && !menor() ? (d => `<button class="bt ver ${d.destino}" data-a="pular" data-id="s-conduta" data-f="verconduta"><b>${esc(DESTINO[d.destino] || '')}</b>${d.destino === 'a_definir' ? (d.faltam.length ? '<span>: faltam ' + d.faltam.length + '</span>' : '') : abertos() ? '<span>&nbsp;· ' + abertos() + ' em aberto</span>' : ''}<em>ver conduta</em></button>`)(destinoDe(P)) : ''}`;
  } else if (A.empate.length) {
    topo = `<p class="origem">Ainda sem uma líder</p><p class="lider">Empate</p><p>${esc(A.empate.map(nomeHip).join(' e '))}. Responda a próxima pergunta para separar, ou escolha uma abaixo.</p>`;
  } else if (semLider()) {
    const d = destinoDe(null);
    topo = `<p class="origem">Nenhuma hipótese se destacou</p><p class="lider neutro">${esc(DESTINO[d.destino])}</p><p>${esc(d.texto)}</p>${d.motivos.length ? itens(d.motivos, esc) : ''}<p class="nota">Se já tem uma suspeita, escolha uma hipótese abaixo.</p>`;
  } else topo = '<p class="origem">Raciocínio</p><p class="lider neutro">Sem dados suficientes</p><p>Responda às perguntas do centro. A hipótese aparece quando houver base para ela.</p>';

  const maior = Math.max(8, A.ranking.length ? A.ranking[0].pontos : 0);
  const temDado = !!A.criterio || (A.dados > 0 && A.ranking.some(x => x.pontos !== 0));   // só antecedente não forma hipótese
  const hs = S.todasHip ? A.ranking : A.ranking.slice(0, 4);
  const hipH = temDado ? hs.map(x => {
    const h = A.porId[x.id], fav = A.motivos[x.id].filter(m => m.n > 0), con = A.motivos[x.id].filter(m => m.n < 0);
    const larg = Math.max(0, Math.round(x.pontos / maior * 100));
    return `<details class="hip ${h.gravidade === 'grave' && x.pontos > 0 ? 'grave' : ''}" data-d="h-${esc(x.id)}"${S.abertos['h-' + x.id] ? ' open' : ''}><summary><span class="h-n">${esc(h.nome)}${x.id === P ? ' <em>em uso</em>' : ''}</span><span class="h-g">${x.pontos > 0 ? '' : 'pouco apoio · '}${esc(h.gravidade)}</span><span class="trilho"><i style="width:${larg}%"></i></span></summary>
      <div class="h-c">${fav.length ? '<h3>A favor neste paciente</h3>' + itens(fav, m => esc(m.rotulo)) : ''}${con.length ? '<h3>Contra neste paciente</h3>' + itens(con, m => esc(m.rotulo)) : ''}
      ${h.mecanismo ? `<h3>Mecanismo</h3><p>${esc(h.mecanismo)}</p>` : ''}
      ${dobra('hq-' + x.id, 'Quadro típico e com o que confunde', '<h3>Fala a favor</h3>' + itens(h.aFavor) + '<h3>Fala contra</h3>' + itens(h.contra) + (h.enganos ? `<h3>Confunde com</h3><p>${esc(lista(h.enganos).join('; '))}</p>` : ''))}
      ${x.id !== P ? `<button class="bt" data-a="escolha" data-id="${esc(x.id)}" data-f="esc-${esc(x.id)}">Usar esta hipótese</button>` : ''}</div></details>`;
  }).join('') + (A.ranking.length > 4 ? `<button class="bt fantasma" data-a="todaship" data-f="todaship">${S.todasHip ? 'Mostrar menos' : 'Ver todas (' + A.ranking.length + ')'}</button>` : '') + '<p class="nota">Barra = quanto os dados apoiam. Não é probabilidade.</p>'
    : '<p class="nota">Sem dados suficientes.</p>';

  const sv = semMedir();
  const nomes = {}; A.perguntas.forEach(p => { nomes[p.id] = ['foco', p.texto]; }); A.exame.forEach(p => { nomes[p.id] = ['irexame', 'Examinar: ' + p.manobra]; });
  const falta = (lista(S.q.tempos).length && !S.ctx.tempo ? ['<button class="prox" data-a="pular" data-id="s-tempo" data-f="ftempo">Tempo de início</button>'] : []).concat(sv.map(v => `<button class="prox" data-a="campo" data-id="v-${v[0]}" data-f="fv-${v[0]}">${v[1]} não medida</button>`)).concat(A.faltam.map(id => `<button class="prox" data-a="${nomes[id][0]}" data-id="${esc(id)}" data-f="ft-${esc(id)}">${esc(nomes[id][1])}</button>`));

  dir.innerHTML = `<section class="bloco cab">${topo}</section>
    ${A.redflags.length ? `<section class="bloco flags"><h2>Red flags</h2>${A.redflags.map(f => `<div class="flag${f.agora ? '' : ' passada'}"><b>${esc(f.texto)}</b>${f.agora ? '' : `<p class="nota">Presente${esc(quandoFoi(f))}</p>`}<p>${esc(f.acao)}</p>${f.fonte ? dobra('rf-' + f.id, 'Fonte', fonte(f.fonte)) : ''}</div>`).join('')}</section>` : ''}
    <section class="bloco"><h2>Hipóteses</h2>${hipH}</section>
    ${falta.length ? `<section class="bloco"><h2>Faltou perguntar <b class="conta">${falta.length}</b></h2>${dobraAberta('faltou', falta)}</section>` : '<section class="bloco"><h2>Faltou perguntar</h2><p class="nota">Nada essencial em aberto.</p></section>'}
    ${conduta(P)}
    ${semArquivo().length ? `<section class="bloco"><p class="trava"><b>Capítulo incompleto.</b> Não carregou: ${semArquivo().join(' e ')}.</p></section>` : ''}
    ${Object.keys(A.erros).length ? `<section class="bloco">${dobra('erros', (n => n > 1 ? n + ' itens do conteúdo com erro, ignorados' : '1 item do conteúdo com erro, ignorado')(Object.keys(A.erros).length), itens(Object.keys(A.erros), k => esc(k + ': ' + A.erros[k])))}</section>` : ''}`;
  dir.scrollTop = pos;
}
/* Tudo respondido e nenhuma hipótese: mostrar o mesmo destino que vai para o SOAP. */
const semLider = () => !menor() && typeof S.q.destino === 'function' && A.dados >= 8 && !A.fila.some(p => p.essencial);
const semArquivo = () => [[RR.exames[S.q.id], 'exames complementares'], [RR.documentos[S.q.id], 'documentos']].filter(x => !x[0]).map(x => x[1]);
function dobraAberta(id, xs) { return xs.length <= 5 ? xs.join('') : xs.slice(0, 4).join('') + dobra(id, 'Mais ' + (xs.length - 4), xs.slice(4).join('')); }

function conduta(P) {
  if (!P) return '';
  const c = (S.q.condutas || {})[P];
  if (!c) return `<section class="bloco"><h2>Conduta</h2><p class="nota">Conduta de ${esc(nomeHip(P))} ainda não escrita.</p></section>`;
  const passo = x => {
    const p = x.p, m = marcados(x.id, P);
    if (m.length && !visivel(p, 'Passo')) return `<li class="passou"><b>${esc(String(p.texto).split(/[:.]/)[0])}</b><span class="nota">feito às ${m.map(f => f.hora).join(', ')}</span></li>`;   // já não se aplica: sem a receita
    const pq = menor() && TEM_DOSE.test(p.porque) ? '' : `<p>${esc(p.porque)}</p>${p.fonte ? `<p><b>Fonte:</b> ${fonte(p.fonte)}</p>` : ''}`;
    return `<li><b>${esc(p.texto)}</b>${conferir(p)}${doseDe(p)}${p.adrenalina ? linhaDoses() : p.volume ? linhaVolume(x) : ''}${botaoFeito(x)}${dobra('ps-' + P + x.id, 'Por quê', pq)}</li>`;
  };
  const d = destinoDe(P), noPasso = dependeDaBomba(c.passos), depende = noPasso || dependeDaBomba(c.seNaoResponder), aviso = lista(c.passos).concat(lista(c.seNaoResponder)).filter(p => pedeBomba({id: p.id || ''}))[0];
  const bomba = depende ? `<div class="bomba"><div><b>Tem bomba de infusão?</b>${parBomba()}</div>${aviso && !S.ctx.recurso.bomba ? `<p class="nota">${esc(aviso.porque)}</p>` : ''}</div>` : '';
  const ps = passosDe(c, P, 'p').filter(x => !(noPasso && pedeBomba(x))), nr = passosDe(c, P, 'n').filter(x => !pedeBomba(x));   // a pergunta acima já faz esse papel
  const o = c.observacao;
  return `<section class="bloco" id="s-conduta"><h2>Conduta</h2>
    ${menor() ? `<p class="trava"><b>${PEDIATRICO}</b></p>` : `<div class="destino ${esc(d.destino)}"><b>${esc(DESTINO[d.destino] || d.destino)}${d.destino === 'a_definir' && d.faltam.length ? ': faltam ' + d.faltam.length : ''}</b>${d.texto ? `<p>${esc(d.texto)}</p>` : ''}${d.destino !== 'alta' && d.faltam.length ? `<p class="nota">${d.faltam.map(x => esc(nomeItem(x))).join('; ')}.</p>` : ''}${d.motivos.length ? dobra('mot' + P, 'Por que este destino', itens(d.motivos, esc)) : ''}</div>
    ${d.destino === 'alta' && (abertos() || A.redflags.some(f => f.agora)) ? `<p class="trava"><b>Antes da alta:</b> ${A.redflags.some(f => f.agora) ? 'há red flag em aberto. ' : ''}${abertos() ? (abertos() > 1 ? 'faltam ' + abertos() + ' itens essenciais.' : 'falta 1 item essencial.') : ''}</p>` : ''}`}
    ${noPasso ? bomba : ''}<ol class="passos">${ps.map(passo).join('')}</ol>
    ${dobra('snr' + P, 'Se não responder', lista(c.seNaoResponder).length ? `${noPasso ? '' : bomba}<ol class="passos">${nr.map(passo).join('')}</ol>` : '', 'forte')}
    ${dobra('evi' + P, 'Evitar', itens(lista(c.evitar).filter(x => !menor() || !TEM_DOSE.test(x.texto + ' ' + x.porque)), x => typeof x === 'string' ? esc(x) : `<b>${esc(x.texto)}</b> ${esc(x.porque)}`), 'forte')}
    ${o && !menor() ? dobra('obs' + P, 'Tempo de observação', `<p><b>${esc(typeof o.tempo === 'function' ? tentar('Tempo de observação', () => o.tempo(S.ctx), 'não calculado') : o.tempo)}</b></p><p>${esc(o.porque)}</p><p><b>Fonte:</b> ${fonte(o.fonte)}</p>`, 'forte') : ''}
    ${menor() ? '' : dobra('cal' + P, 'Critérios de alta', itens(c.criteriosAlta), 'forte')}
    ${dobra('tra' + P, 'Transferir se', itens(c.transferirSe), 'forte')}</section>`;
}

/* ---------- Documentos ---------- */
const docQ = () => RR.documentos[S.q.id] || {};
const itensReceita = () => A.principal ? lista((docQ().receita || {})[A.principal]) : [];
const evitar = x => x.evitarSe ? tentar('Receita ' + x.id, () => x.evitarSe(S.ctx), 'Não foi possível checar a contraindicação') : null;
const naReceita = x => S.op.rec[x.id] !== undefined ? S.op.rec[x.id] : !!x.marcado && !evitar(x);

function gerarTexto(t) {
  const d = docQ(), c = S.ctx, k = A.conclusao, o = S.op;
  const f = {
    soap: () => d.soap ? d.soap(c, k) : null,
    clm: () => d.clm ? d.clm(c, k) : null,
    atestado: () => d.atestado ? d.atestado(c, k, {dias: o.dias, comCid: o.comCid}) : null,
    encaminhamento: () => d.encaminhamento ? d.encaminhamento(c, k, {destino: o.destino, motivo: o.motivo}) : null,
    pedido: () => d.pedidoExames ? d.pedidoExames(c, pedidos().filter(x => x.prioridade !== 'nao_pedir' && pedido(x)).map(x => x.id), k) : null,
    receita: () => {
      if (semDosePor()) return '';
      const xs = itensReceita().filter(naReceita), or = o.orient && A.principal ? (typeof d.orientacoesDe === 'function' ? lista(tentar('Orientações', () => d.orientacoesDe(S.ctx, A), [])) : lista((d.orientacoes || {})[A.principal] || (d.orientacoes || {}).geral)) : [];
      const oral = xs.length && xs.every(x => /comprimid|c[áa]psula|xarope|gotas|solu[çc][ãa]o oral|suspens[ãa]o oral/i.test(x.apresentacao || ''));
      return (oral ? 'Uso oral\n\n' : '') + xs.map((x, i) => `${i + 1}. ${[x.nome, x.apresentacao].filter(Boolean).join(' ')}${x.quantidade ? ' - ' + x.quantidade : ''}\n${x.posologia || ''}`).join('\n\n')
        + (or.length ? (xs.length ? '\n\n' : '') + 'Orientações:\n' + or.map(x => '- ' + x).join('\n') : '');
    }
  }[t];
  const nome = 'Documento ' + t; delete erros[nome];
  const r = tentar(nome, f, null), txt = r && (typeof r === 'string' ? r : String(r.texto || ''));
  if (t !== 'receita' && !String(txt || '').trim() || erros[nome]) return textoMinimo(t, !!erros[nome]);
  return typeof r === 'string' ? {texto: r, pendentes: []} : {texto: String(r.texto || ''), pendentes: lista(r.pendentes)};
}
/* O texto do capítulo falhou: monta o mínimo com o que foi registrado, sem inventar normal nem plano. */
function textoMinimo(t, falhou) {
  const c = S.ctx, q = S.q, ponto = x => { const y = String(x || '').trim(); return y && !/[.!?]$/.test(y) ? y + '.' : y; };
  const aviso = falhou ? 'O texto deste documento falhou. Abaixo está o mínimo com o que você registrou. Confira e complete.' : 'O capítulo não trouxe texto para este documento. Abaixo está o mínimo com o que você registrou.';
  if (t === 'receita') return {texto: '', pendentes: [], aviso: 'A receita não pôde ser montada. Digite o texto.'};
  if (t === 'pedido') { const xs = pedidos().filter(x => x.prioridade !== 'nao_pedir' && pedido(x)).map(x => '- ' + x.nome); return {texto: xs.join('\n'), pendentes: [], aviso: falhou ? aviso : ''}; }
  if (t === 'atestado') { const x = 'Atesto que o(a) paciente foi atendido(a) nesta unidade nesta data. Afastamento: ' + S.op.dias + (S.op.dias > 1 ? ' dias.' : ' dia.'); return {texto: x, pendentes: [{trecho: x, motivo: 'Texto mínimo'}], aviso: aviso}; }
  const vitais = sv => VITAIS.filter(v => sv[v[0]] !== null && sv[v[0]] !== undefined).map(v => v[1] + ' ' + num(sv[v[0]]) + (v[0] === 'glasgow' ? '' : ' ' + v[2])).join(', ');
  const achados = e => lista(q.exame).filter(x => e[x.id]).map(x => ponto((x[e[x.id]] || {}).soap || x.manobra + ': ' + e[x.id])).join(' ');
  const s = [c.pac.sexo ? 'Paciente do sexo ' + (c.pac.sexo === 'F' ? 'feminino' : 'masculino') : 'Paciente', c.pac.idade !== null ? num(c.pac.idade) + ' anos' : 'idade não informada'].join(', ') + '. Queixa: ' + q.nome + '. '
    + lista(q.perguntas).filter(p => c.r[p.id]).map(p => ponto((p[c.r[p.id]] || {}).soap || p.texto + ' ' + (c.r[p.id] === 'sim' ? 'Sim' : 'Não'))).join(' ');
  const antec = lista(q.contexto).filter(x => c.c[x.id]).map(x => x.rotulo).join(', ');
  const o = c.medidas.map(m => 'Avaliação às ' + m.hora + ': ' + (vitais(m.sv) || 'sem sinais vitais') + '. ' + achados(m.e)).concat('Avaliação atual' + (c.hora ? ' às ' + c.hora : '') + ': ' + (vitais(c.sv) || 'sinais vitais não medidos') + '. ' + achados(c.e)).join(' ');
  const plano = 'Plano: ___.', hip = A && A.principal ? nomeHip(A.principal) : 'não definida';
  const txt = 'S: ' + s.trim() + (antec ? ' Antecedentes e remédios: ' + antec + '.' : ' Antecedentes: não informado.') + '\n\nO: ' + o.trim() + '\n\nA: Hipótese principal: ' + hip + '.\n\nP: '
    + (c.feitos.length ? 'Realizado: ' + c.feitos.map(f => frase1(f.texto.split(' (')[0]).replace(/\.$/, '') + (f.volume ? ', ' + num(f.volume) + ' mL' : '') + ', às ' + f.hora).join('; ') + '. ' : '') + plano;
  return {texto: txt, pendentes: [{trecho: plano, motivo: 'Completar o plano'}], aviso: aviso};
}
/* Documento = pedaços {t: texto, p: motivo da pendência ou null} */
function pedacos(texto, pend, ok) {
  const faixas = [];
  pend.forEach(p => {
    if (!p.trecho || ok[p.trecho]) return;
    let i = texto.indexOf(p.trecho);
    while (i >= 0 && faixas.some(f => i < f.b && i + p.trecho.length > f.a)) i = texto.indexOf(p.trecho, i + 1);
    if (i >= 0) faixas.push({a: i, b: i + p.trecho.length, m: p.motivo || 'Pré-preenchido, não confirmado'});
  });
  faixas.sort((x, y) => x.a - y.a);
  const out = []; let pos = 0;
  faixas.forEach(f => { if (f.a > pos) out.push({t: texto.slice(pos, f.a), p: null}); out.push({t: texto.slice(f.a, f.b), p: f.m}); pos = f.b; });
  if (pos < texto.length) out.push({t: texto.slice(pos), p: null});
  return out;
}
const semHora = t => t.replace(/\d{1,2}[:h]\d{2}/g, '');
const textoDoc = t => S.docs[t].seg.map(s => s.t).join('');
const pendDoc = t => S.docs[t].seg.filter(s => s.p).length;
function gerarDocs() {
  S.ctx.receitaMarcada = semDosePor() ? [] : itensReceita().filter(naReceita).map(x => x.id);
  DOCS.forEach(x => {
    const t = x[0], g = gerarTexto(t);
    const d = S.docs[t] || (S.docs[t] = {seg: [], ok: {}, editado: false, base: '', velho: null});
    d.gerado = g;
    if (!d.editado) d.seg = pedacos(g.texto, g.pendentes, d.ok);
    d.desatualizado = d.editado && semHora(g.texto) !== semHora(d.base);
  });
}
function duasVias() { return S.op.vias !== null ? S.op.vias : ANTIMICROBIANO.test(semAcento(textoDoc('receita'))); }

function pintarBarra() {
  const n = DOCS.filter(d => S.imprimir[d[0]]).length;
  $('#barra').innerHTML = `<div class="abas">${DOCS.map(d => `<div class="aba${S.aba === d[0] ? ' ativa' : ''}"><input type="checkbox" data-imp="${d[0]}" data-f="imp-${d[0]}" aria-label="Imprimir ${d[1]}" title="Marcar para imprimir" ${S.imprimir[d[0]] ? 'checked' : ''}><button data-a="aba" data-id="${d[0]}" data-f="aba-${d[0]}" aria-expanded="${S.aba === d[0]}">${d[1]}${S.docs[d[0]].desatualizado ? '<em>rever</em>' : ''}</button></div>`).join('')}</div>
    <button class="bt cheio" data-a="imprimir" data-f="imprimir" ${n ? '' : 'disabled'}>${n ? 'Imprimir ' + n + (n > 1 ? ' documentos' : ' documento') : 'Marque para imprimir'}</button>`;
}

function opcoesDoc(t) {
  const o = S.op;
  const adulto = menor() ? `<p class="trava"><b>${PEDIATRICO}</b> O plano está em branco: preencha pela sua referência pediátrica.</p>` : '';
  const semHip = adulto + (!A.principal ? '<p class="nota">Ainda não há hipótese definida. Responda às perguntas ou escolha uma na coluna Raciocínio.</p>' : '');
  if (t === 'receita') {
    if (!menor() && semDosePor()) return '<p class="erro">Peso abaixo de 30 kg: confirme o peso para preencher a receita.</p>';
    if (menor()) return '<p class="erro">Menor de 18 anos: receita de adulto não é preenchida. Digite se precisar.</p>';
    const xs = itensReceita(), d = docQ(), sem = typeof d.semReceita === 'function' ? tentar('Aviso da receita', () => d.semReceita(S.ctx, A.conclusao), '') : '';
    return semHip + (sem ? `<p class="trava">${esc(sem)}</p>` : A.principal && !xs.length ? `<p class="nota">Sem remédio sugerido para ${esc(nomeHip(A.principal))}.</p>` : '')
      + xs.map(x => { const ev = evitar(x); return `<div class="rx"><label class="ck"><input type="checkbox" data-rec="${esc(x.id)}" data-f="rec-${esc(x.id)}" ${naReceita(x) ? 'checked' : ''}><span><b>${esc(x.nome)}</b> ${esc(x.apresentacao)}${conferir(x)}</span></label>${ev ? `<p class="trava"><b>Atenção:</b> ${esc(ev)}</p>` : ''}${x.nota ? `<p class="nota">${esc(x.nota)}</p>` : ''}${x.atencao ? `<p class="nota">${esc(x.atencao)}</p>` : ''}${x.fonte ? dobra('rx-' + x.id, 'Fonte', fonte(x.fonte)) : ''}</div>`; }).join('')
      + (A.principal ? `<label class="ck"><input type="checkbox" data-op="orient" data-f="op-orient" ${o.orient ? 'checked' : ''}><span>Incluir orientações de retorno</span></label>` : '')
      + `<label class="ck"><input type="checkbox" data-op="vias" data-f="op-vias" ${duasVias() ? 'checked' : ''}><span>Imprimir em 2 vias (antimicrobiano)</span></label>`;
  }
  if (t === 'atestado') return `<p class="rot">Dias de afastamento</p><div class="seg">${[1, 2, 3, 5, 7].map(n => `<button data-a="dias" data-id="${n}" data-f="dias-${n}" aria-pressed="${o.dias === n}">${n}</button>`).join('')}</div>
    <label class="ck"><input type="checkbox" data-op="comCid" data-f="op-cid" ${o.comCid ? 'checked' : ''}><span>Incluir CID (só com autorização do paciente)</span></label>`;
  if (t === 'encaminhamento') return `${semHip}<div class="campo"><label for="op-destino">Para onde ou qual especialidade</label><input id="op-destino" type="text" autocomplete="off" spellcheck="false" data-tx="destino" value="${esc(o.destino)}"></div><div class="campo"><label for="op-motivo">Motivo</label><input id="op-motivo" type="text" autocomplete="off" spellcheck="false" data-tx="motivo" value="${esc(o.motivo)}"></div>`;
  if (t === 'pedido') { const xs = pedidos().filter(x => x.prioridade !== 'nao_pedir');
    return xs.length ? xs.map(x => `<label class="ck"><input type="checkbox" data-ped="${esc(x.id)}" data-f="pedg-${esc(x.id)}" ${pedido(x) ? 'checked' : ''}><span>${esc(x.nome)}</span></label>`).join('') : `<p class="nota">${A.redflags.length || A.grave ? 'Sem exame sugerido até agora. Há red flag: decida pelo quadro.' : 'Nenhum exame indicado pelos dados até agora.'}</p>`; }
  return semHip;
}
function pintarGaveta(forcar) {
  const g = $('#gaveta'), t = S.aba;
  if (!t) { g.hidden = true; g.innerHTML = ''; return; }
  const d = S.docs[t], nome = DOCS.filter(x => x[0] === t)[0], pn = pendDoc(t);
  if (g.hidden || g.getAttribute('data-t') !== t || forcar || !$('#folha')) {
    g.hidden = false; g.setAttribute('data-t', t);
    g.innerHTML = `<div class="g-topo"><h2>${nome[2]}</h2><span class="topo-meio"></span><button class="bt" data-a="copiar" data-f="copiar">Copiar texto</button><button class="bt fantasma" data-a="fechar" data-f="fechar">Fechar</button></div>
      <div class="g-corpo"><div class="g-op"><div id="op-doc"></div><div id="op-pend"></div></div>
      <div class="g-papel"><div id="d-aviso"></div><div id="folha" contenteditable="plaintext-only" role="textbox" aria-multiline="true" aria-label="${nome[1]}, texto editável" spellcheck="false"></div></div></div>`;
  }
  const at = document.activeElement;
  if (!(at && at.getAttribute('data-tx'))) $('#op-doc').innerHTML = opcoesDoc(t);
  $('#op-pend').innerHTML = pn ? `<p class="trava"><b>${pn} ${pn > 1 ? 'trechos' : 'trecho'} a confirmar.</b> Estão destacados no texto porque foram pré-preenchidos. Clique em cada um para confirmar. Onde houver ___, o clique seleciona a lacuna para digitar.</p>${d.seg.some(s => s.p && !/___/.test(s.t)) ? '<button class="bt" data-a="conftudo" data-f="conftudo">Confirmar todos: eu verifiquei</button>' : ''}${t === 'soap' ? '<button class="bt" data-a="confirmado" data-f="confirmado">Só o confirmado</button><p class="nota">Tira do SOAP os trechos destacados.</p>' : ''}` : '';
  $('#d-aviso').innerHTML = (d.gerado && d.gerado.aviso ? `<p class="trava falhou" role="alert"><b>${esc(d.gerado.aviso)}</b></p>` : '') + (d.desatualizado ? `<div class="desat"><p><b>Os dados mudaram depois da sua edição.</b> Seu texto foi mantido como está.</p><button class="bt" data-a="refazer" data-f="refazer">Atualizar com as respostas</button></div>`
    : d.velho ? `<div class="desat"><p>${esc(d.velho.msg)}</p><button class="bt" data-a="volta" data-f="volta">Voltar ao texto anterior</button></div>`
    : d.editado ? `<div class="desat calmo"><p>Editado por você.</p><button class="bt fantasma" data-a="refazer" data-f="refazer">Descartar edição</button></div>` : '');
  const f = $('#folha');
  if (document.activeElement !== f) f.innerHTML = d.seg.map(s => s.p ? `<mark${/___/.test(s.t) ? ' data-l="1"' : ''} title="${esc(s.p)}. Clique para confirmar.">${esc(s.t)}</mark>` : esc(s.t)).join('');
}
/* Tira do texto o que não foi confirmado. Na linha de sinais vitais, sai só o que não foi medido. */
const ehVitais = t => /mmHg/.test(t) && /\d x|x \d|\d (bpm|irpm|kg|°C)|\d%/.test(t);
function soConfirmado(seg) {
  const vital = t => t.split(', ').filter(x => !/___/.test(x) || /\d/.test(x.replace(/SpO2/g, ''))).join(', ').replace(/[.\s]*$/, '. ');
  return [{p: null, t: seg.map(s => !s.p ? s.t : ehVitais(s.t) ? vital(s.t) : '').join('')
    .replace(/[ \t]{2,}/g, ' ').replace(/^[SOAP]: *$/gm, m => m.trim() + ' ___').trim()}];
}
function lerFolha() {
  const out = [];
  (function anda(no, p) {
    Array.prototype.forEach.call(no.childNodes, n => {
      if (n.nodeType === 3) out.push({t: n.nodeValue, p: p});
      else if (n.nodeName === 'BR') out.push({t: '\n', p: null});
      else if (n.nodeType === 1) anda(n, n.nodeName === 'MARK' ? n.className === 'ok' ? null : n.title.replace(/\. Clique para confirmar\.$/, '') : p);
    });
  })($('#folha'), null);
  return out;
}
function selecionarLacuna(m) {
  const n = m.firstChild, i = n.nodeValue.indexOf('___'), r = document.createRange(), s = window.getSelection();
  $('#folha').focus(); r.setStart(n, i); r.setEnd(n, i + 3); s.removeAllRanges(); s.addRange(r);
  avisar('Lacuna selecionada: digite para preencher.');
}
/* Nome curto de cada trecho pendente: o rótulo antes dos dois-pontos ou as primeiras palavras. */
function nomesPend(t, max) {
  const xs = S.docs[t].seg.filter(s => s.p).map(s => { const x = s.t.trim(), i = x.indexOf(':'); return i > 0 && i < 60 ? x.slice(0, i) : x.split(' ').slice(0, 5).join(' ').replace(/[.,;]$/, '') + (x.split(' ').length > 5 ? '...' : ''); });
  return xs.slice(0, max).join('; ') + (xs.length > max ? '; e mais ' + (xs.length - max) : '');
}
const trechos = n => n + (n > 1 ? ' trechos não confirmados' : ' trecho não confirmado');
function irPrimeiroPendente() {
  const m = $('#folha mark:not(.ok)'); if (!m) return;
  $$('#folha mark.alvo').forEach(x => x.classList.remove('alvo')); m.classList.add('alvo');
  const n = m.firstChild, i = n.nodeValue.indexOf('___'), r = document.createRange(), s = window.getSelection();
  $('#folha').focus({preventScroll: true}); r.setStart(n, Math.max(i, 0)); r.setEnd(n, i < 0 ? 0 : i + 3); s.removeAllRanges(); s.addRange(r);
  m.scrollIntoView({block: 'center'});
}
function copiar(texto) {
  const plano = () => {
    const a = document.createElement('textarea'); a.value = texto; a.className = 'so-leitor'; document.body.appendChild(a); a.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(a); return ok;
  };
  const p = pendDoc(S.aba), fim = ok => { avisar(ok ? (p ? 'Copiado com ' + trechos(p) + ': ' + nomesPend(S.aba, 6) + '.' : 'Copiado.') : 'O navegador não deixou copiar. Selecione o texto e use Ctrl+C.', p ? 9000 : 5000); if (ok && p) irPrimeiroPendente(); };
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(texto).then(() => fim(true), () => fim(plano())); else fim(plano());
}

function folhaImpressa(t, via) {
  const u = S.ctx.unidade, m = (RR.documentos.base || {}).medico || {}, nome = DOCS.filter(x => x[0] === t)[0], hoje = new Date();
  const p2 = n => ('0' + n).slice(-2), data = p2(hoje.getDate()) + '/' + p2(hoje.getMonth() + 1) + '/' + hoje.getFullYear();
  const crm = m.crm ? (/crm/i.test(m.crm) ? m.crm : 'CRM ' + m.crm) : '';
  return `<section class="folha${t === 'soap' || t === 'clm' || t === 'encaminhamento' ? ' longa' : ''}"><header>${u && lista(u.linhas).some(l => l.indexOf(u.nome) >= 0) ? '' : `<b>${esc(u ? u.nome : '')}</b>`}${u ? (lista(u.linhas).length ? lista(u.linhas) : [[u.cidade, u.uf].filter(Boolean).join(' – ')]).map(l => l.indexOf(u.nome) >= 0 ? `<b>${esc(l)}</b>` : `<span>${esc(l)}</span>`).join('') : ''}</header>
    <h1>${esc(nome[2])}</h1>${via ? `<p class="via">${esc(via)}</p>` : ''}
    <p class="pac">Paciente: ${esc(S.ctx.pac.nome.trim()) || '______________________________________'} &nbsp; CPF: ____________________</p>
    <div class="txt">${S.docs[t].seg.map(x => !x.p ? esc(x.t) : ehVitais(x.t) ? x.t.split(', ').map(y => /___/.test(y) ? `<i>${esc(y)}</i>` : esc(y)).join(', ') : `<i>${esc(x.t)}</i>`).join('')}</div>
    ${pendDoc(t) ? '<p class="italico">Itálico: texto padrão não confirmado.</p>' : ''}
    <footer><span class="data">${esc([u && u.cidade, data].filter(Boolean).join(', '))}</span><span class="ass">${esc(m.nome || '')}<br>${esc(crm)}</span></footer></section>`;
}
function imprimir(certo) {
  const sel = DOCS.filter(d => S.imprimir[d[0]]).map(d => d[0]); if (!sel.length) return;
  const vazios = sel.filter(t => !textoDoc(t).trim());
  if (vazios.length) { avisar('Sem texto para imprimir: ' + vazios.map(t => DOCS.filter(d => d[0] === t)[0][1]).join(', ') + '.'); return; }
  const falhas = [];
  if (!S.ctx.unidade) falhas.push('Nenhuma unidade escolhida: sai sem cabeçalho.');
  sel.forEach(t => { const n = pendDoc(t), nome = DOCS.filter(d => d[0] === t)[0][1]; if (n) falhas.push(nome + ', ' + trechos(n) + ': ' + nomesPend(t, 6) + '.'); if (S.docs[t].desatualizado) falhas.push(nome + ': os dados mudaram depois da sua edição.'); });
  if (menor() && sel.some(t => t === 'soap' || t === 'clm' || t === 'encaminhamento')) falhas.push('Menor de 18 anos. O plano está em branco: preencha pela sua referência pediátrica.');
  const com = sel.filter(t => pendDoc(t))[0];
  if (falhas.length && !certo) { perguntar('Conferir antes de imprimir', falhas, 'Imprimir assim mesmo', () => imprimir(true), com ? () => { S.aba = com; pintarBarra(); pintarGaveta(true); irPrimeiroPendente(); } : null); return; }
  $('#impressao').innerHTML = sel.map(t => t === 'receita' && duasVias() ? folhaImpressa(t, '1ª via: paciente') + folhaImpressa(t, '2ª via: farmácia') : folhaImpressa(t)).join('');
  window.print();
}

/* ---------- Avisos ---------- */
let relogio;
function avisar(t, ms) { const a = $('#aviso'); a.textContent = t; a.className = 'on'; clearTimeout(relogio); relogio = setTimeout(() => { a.className = ''; }, ms || 5000); }
let aoConfirmar = null, aoVoltar = null, focoAntes = null;
function perguntar(titulo, linhas, botao, fn, voltar) {
  aoConfirmar = fn; aoVoltar = voltar || null; focoAntes = document.activeElement;
  const d = $('#dialogo'); d.hidden = false;
  d.innerHTML = `<div role="alertdialog" aria-modal="true" aria-labelledby="dg-t" class="dg"><h2 id="dg-t">${esc(titulo)}</h2>${linhas.map(l => `<p>${esc(l)}</p>`).join('')}<div class="dg-b"><button class="bt" data-a="dg-nao">${voltar ? 'Rever no texto' : 'Voltar'}</button><button class="bt cheio" data-a="dg-sim">${esc(botao)}</button></div></div>`;
  $('[data-a="dg-nao"]', d).focus();
}
function fecharDialogo() { const d = $('#dialogo'); d.hidden = true; d.innerHTML = ''; aoConfirmar = null; aoVoltar = null; if (focoAntes && document.contains(focoAntes)) focoAntes.focus(); }

/* ---------- Ações ---------- */
function temDados() {
  const c = S.ctx;
  return !!(c.pac.nome || c.pac.sexo || c.tempo || S.escolha || S.op.destino || S.op.motivo || Object.keys(S.bruto).some(k => S.bruto[k])
    || c.feitos.length || c.medidas.length || Object.keys(S.guardadas).some(k => [S.guardadas[k].r, S.guardadas[k].e, S.guardadas[k].docs].some(o => Object.keys(o).length)) || Object.keys(S.fundo.c).length || Object.keys(S.fundo.lab).length || c.recurso.bomba || [c.c, c.r, c.e, c.lab].some(o => Object.keys(o).length) || Object.keys(S.docs).some(k => S.docs[k].editado));
}
function limpar() {
  const q = S.q, u = S.ctx.unidade, entrada = S.tela === 'entrada';
  S = estadoVazio(u); A = null; $('#impressao').innerHTML = '';
  if (entrada) { pintar(); return; }
  S.q = q; S.ctx.queixa = q.id; S.tela = 'atender';
  montarAtendimento(); A = avaliar(); pintar();
  $$('.col').forEach(c => { c.scrollTop = 0; }); $('#p-idade').focus();
}
/* Trocar de capítulo no mesmo paciente. Paciente, sinais vitais, medidas, bomba e o que já foi feito seguem.
   Respostas, exame e textos do capítulo que sai ficam guardados e voltam se ele for reaberto.
   Eles não passam para o outro capítulo porque o mesmo achado pode ter outro sentido lá (pele alterada é placa num, petéquia no outro). */
function guardarCapitulo() {
  const c = S.ctx, q = S.q;
  S.guardadas[q.id] = {r: c.r, e: c.e, tempo: c.tempo, guardaR: S.guardaR, guardaE: S.guardaE, escolha: S.escolha, docs: S.docs, rec: S.op.rec, ped: S.op.ped};
  /* Antecedente e resultado de exame são do paciente: seguem para o capítulo que tiver o mesmo item (e a mesma unidade). */
  Object.assign(S.fundo.c, c.c);
  lista((RR.exames[q.id] || {}).interpretar).forEach(x => { const id = 'l-' + x.id, k = x.id + '|' + x.unidade; if (S.bruto[id]) S.fundo.lab[k] = {v: c.lab[x.id], bruto: S.bruto[id], inv: S.invalido[id], lido: S.lido[id]}; delete S.bruto[id]; delete S.invalido[id]; delete S.lido[id]; });
}
function carregarCapitulo(q) {
  const c = S.ctx, g = S.guardadas[q.id] || {}, sai = c.queixa; delete S.guardadas[q.id];
  c.medidas = c.medidas.map(m => {
    const dados = cp(m.dados); if (sai) dados[sai] = {r: m.r, e: m.e, tempo: m.tempo};
    const d = dados[q.id] || {}; delete dados[q.id];
    return Object.assign({}, m, {r: d.r || {}, e: d.e || {}, tempo: d.tempo || null, dados: dados});
  });
  c.queixa = q.id; c.r = g.r || {}; c.e = g.e || {}; c.tempo = g.tempo || null; c.c = {}; c.lab = {};
  S.guardaR = g.guardaR || {}; S.guardaE = g.guardaE || {}; S.escolha = g.escolha || null; S.docs = g.docs || {}; S.op.rec = g.rec || {}; S.op.ped = g.ped || {};
  S.duvida = null; S.mudou = null; S.foco = null; S.recolhido = null; S.aba = null; S.imprimir = {};
  lista(q.contexto).forEach(x => { if (S.fundo.c[x.id]) { c.c[x.id] = true; delete S.fundo.c[x.id]; } });
  lista((RR.exames[q.id] || {}).interpretar).forEach(x => { const k = x.id + '|' + x.unidade, l = S.fundo.lab[k]; if (!l) return; delete S.fundo.lab[k]; S.bruto['l-' + x.id] = l.bruto; S.invalido['l-' + x.id] = l.inv; S.lido['l-' + x.id] = l.lido; if (l.v !== undefined) c.lab[x.id] = l.v; });
  S.q = q;
}
function responder(id, v) {
  const p = S.q.perguntas.filter(x => x.id === id)[0], antes = S.ctx.r[id], tira = antes === v;
  mudar(p.texto + ' ' + (tira ? 'Desmarcada' : v === 'sim' ? 'Sim' : 'Não'), tira ? '' : (p[v] || {}).texto, () => { if (tira) delete S.ctx.r[id]; else S.ctx.r[id] = v; S.foco = null; },
    () => { if (antes) S.ctx.r[id] = antes; else { delete S.ctx.r[id]; S.foco = id; } }, {ctrl: 'r:' + id, tinha: !!antes});
}
function andar(d) {
  if (!A || !A.fila.length) return;
  if (A.fila.indexOf(atual(A)) < 0) { S.foco = null; pintarPerguntas(); return; }
  const i = A.fila.indexOf(atual(A)) + d; if (i < 0 || i >= A.fila.length) return;
  S.foco = A.fila[i].id; pintarPerguntas();
}
function rolar(id) { const e = document.getElementById(id); if (e) { e.scrollIntoView({block: 'start'}); } }

function semIG() { S.ctx.pac.igSemanas = null; delete S.bruto['p-igSemanas']; delete S.invalido['p-igSemanas']; $('#p-igSemanas').value = ''; }

const ACOES = {
  reavaliar: () => { if (!temMedida()) return; mudar(null, '', () => { S.duvida = null; novaMedida(); }); $('#v-pas').focus(); },
  ehnova: () => { S.duvida = null; pintar(); },
  ehcorrecao: () => mudar(null, '', () => {
    const d = S.duvida, c = S.ctx, m = d.medida; if (!d) return;
    S.duvida = null; c.medidas = c.medidas.filter(x => x !== m);
    if (d.limpa) {   // devolve o que a medida nova tinha esvaziado; o que foi refeito depois vale
      VITAIS.forEach(v => { const k = v[0], id = 'v-' + k; if (k === 'pasHabitual' || d.ctrl === 'v:' + k || S.bruto[id]) return; c.sv[k] = m.sv[k]; S.bruto[id] = d.bruto[id]; $('#' + id).value = d.bruto[id] || ''; });
      const id = d.ctrl.slice(2), refeito = c.e[id];
      c.e = Object.assign({}, m.e, c.e); if (d.ctrl[0] === 'e' && !refeito) delete c.e[id];
      c.hora = m.hora; devolverExames(m); conferirPA();
    } else if (!c.medidas.length || c.medidas[c.medidas.length - 1].hora !== m.hora) c.hora = m.hora;
    podar();
    /* Outra mudança feita com a pergunta aberta também pode apagar algo grave: ela tem a sua própria pergunta. */
    const sumiu = perdas(gravesTodos(ctxEm(d.s0)), gravesTodos(c));
    if (sumiu.length) { c.medidas = c.medidas.concat([d.s0]); S.duvida = {ctrl: d.ultimo || d.ctrl, tinha: true, limpa: false, medida: d.s0, s0: foto(), sumiu: sumiu, bruto: {}, nova: true}; }
  }, null, {livre: true}),
  tiramedida: id => { const m = S.ctx.medidas[Number(id)]; perguntar('Excluir a medida das ' + m.hora + '?', ['Ela sai do SOAP e deixa de contar para critério, red flag e tempo de observação.'], 'Excluir', () => mudar(null, '', () => { S.ctx.medidas = S.ctx.medidas.filter(x => x !== m); if (S.duvida && S.duvida.medida === m) S.duvida = null; }, null, {livre: true})); },
  pesook: () => { S.pesoOk = S.ctx.pac.peso; pintar(); },
  confirmado: () => {
    const d = S.docs[S.aba], antes = {seg: d.seg, base: d.base, editado: d.editado, msg: 'Ficou só o que foi confirmado.'};
    if (!d.editado) d.base = d.gerado.texto;
    d.seg = soConfirmado(d.seg); d.editado = true; d.velho = antes; pintar();
  },
  unidade: id => { S.ctx.unidade = unidades().filter(u => u.id === id)[0] || null; if (S.ctx.unidade) lembrar(S.ctx.unidade); const p = $('.g-col').scrollTop; pintarEntrada(); $('.g-col').scrollTop = p; },
  pasta: id => { pasta = id; busca = ''; pintarEntrada(); },
  abrir: id => {
    const q = RR.queixas[id], sai = S.q; if (!q) return;
    const mesmo = !!sai && sai !== q && temDados(), voltou = !!S.guardadas[id];
    if (sai !== q) { if (sai) guardarCapitulo(); carregarCapitulo(q); }
    try { S.tela = 'atender'; A = null; montarAtendimento(); A = avaliar(); pintar(); window.scrollTo(0, 0); }
    catch (e) {   // capítulo com defeito não prende o médico: volta à lista com o paciente intacto
      if (sai && sai !== q) { guardarCapitulo(); carregarCapitulo(sai); }
      else if (!sai) { S.q = null; S.ctx.queixa = null; }
      S.tela = 'entrada'; A = null; pintar(); avisar('Não foi possível abrir ' + q.nome + '. Os outros capítulos funcionam.', 9000); return;
    }
    if (mesmo) avisar('Mesmo paciente' + (S.ctx.pac.nome.trim() ? ' (' + S.ctx.pac.nome.trim() + ')' : '') + ': dados, sinais vitais e o que já foi feito continuam. ' + (voltou ? 'As respostas deste capítulo voltaram.' : 'Responda as perguntas deste capítulo; as do anterior ficaram guardadas.'), 9000);
  },
  voltar: () => { S.tela = 'atender'; montarAtendimento(); pintar(); },
  queixas: () => { S.tela = 'entrada'; S.aba = null; pintar(); },
  novo: () => { if (temDados()) perguntar('Começar novo paciente?', ['Todos os dados e textos deste atendimento serão apagados. Não há cópia guardada.'], 'Apagar e começar', limpar); else limpar(); },
  sexo: id => { const era = S.ctx.pac.sexo; mudar(null, '', () => { S.ctx.pac.sexo = era === id ? null : id; if (S.ctx.pac.sexo !== 'F') { S.ctx.pac.gestante = S.ctx.pac.amamentando = false; semIG(); } }, null, {ctrl: 'p:sexo', tinha: true}); },
  gestante: () => mudar(null, '', () => { S.ctx.pac.gestante = !S.ctx.pac.gestante; if (!S.ctx.pac.gestante) semIG(); }, null, {ctrl: 'p:gest', tinha: true}),
  amamentando: () => mudar(null, '', () => { S.ctx.pac.amamentando = !S.ctx.pac.amamentando; }),
  bomba: (id, b) => { const v = b.getAttribute('data-v'); mudar(null, '', () => { S.ctx.recurso.bomba = S.ctx.recurso.bomba === v ? null : v; }); },
  tempo: id => { const t = S.q.tempos.filter(x => x.id === id)[0], era = S.ctx.tempo; mudar('Tempo: ' + t.rotulo + (era === id ? ', desmarcado' : ''), era === id ? '' : t.porque, () => { S.ctx.tempo = era === id ? null : id; }, () => { S.ctx.tempo = era; }, {ctrl: 't:' + id, tinha: !!era}); },
  contexto: id => { const x = S.q.contexto.filter(y => y.id === id)[0], era = !!S.ctx.c[id]; const por = v => { if (v) S.ctx.c[id] = true; else delete S.ctx.c[id]; }; mudar(x.rotulo + (era ? ', desmarcado' : ''), era ? '' : x.porque, () => por(!era), () => por(era), {ctrl: 'c:' + id, tinha: era}); },
  resp: (id, b) => responder(id, b.getAttribute('data-v')),
  exame: (id, b) => {
    const v = b.getAttribute('data-v') === 'nao_feito' ? S.ctx.e[id] : b.getAttribute('data-v'), x = S.q.exame.filter(y => y.id === id)[0], era = S.ctx.e[id], tira = era === v; if (!v) return;
    mudar(x.manobra + ': ' + (tira ? (ehUS(x) ? 'não feito' : 'desmarcado') : v), tira || v === 'normal' ? '' : (x.alterado || {}).texto, () => { if (tira) delete S.ctx.e[id]; else S.ctx.e[id] = v; }, () => { if (era) S.ctx.e[id] = era; else delete S.ctx.e[id]; }, {ctrl: 'e:' + id, tinha: !!era, limpa: true});
  },
  feito: (id, b) => {
    const hip = b.getAttribute('data-h'), lado = b.getAttribute('data-l'), x = passosDe(S.q.condutas[hip], hip, lado).filter(y => y.id === id)[0]; if (!x) return;
    const p = x.p, era = S.ctx.feitos.map(f => f.id === id && f.hipotese === hip).indexOf(true), d = new Date(), ult = doses().slice(-1)[0];
    if (p.adrenalina && ult && Date.now() - ult.quando < 2000) { avisar('Dose já marcada às ' + ult.hora + '. O segundo clique foi ignorado.'); return; }   // duplo clique não vira segunda dose
    const ml = p.volume ? mlDe(p) : null, uv = volumes().filter(f => f.id === id).slice(-1)[0];
    if (p.volume && ml === null) return;
    if (uv && p.volume && Date.now() - uv.quando < 1000) { avisar('Volume já marcado: ' + num(uv.volume) + ' mL às ' + uv.hora + '. O segundo clique foi ignorado. Para outra etapa, espere 1 segundo e clique de novo.', 7000); return; }
    mudar(null, '', () => {
      if (!p.adrenalina && !p.volume && era >= 0) { S.ctx.feitos.splice(era, 1); return; }
      const dose = !p.dose || semDosePor() ? null : typeof p.dose === 'function' ? tentar('Dose: ' + p.texto, () => p.dose(S.ctx), null) : p.dose;
      S.ctx.feitos.push({hipotese: hip, id: id, texto: String(p.texto).replace(/[.\s]+$/, '') + (dose ? ' (' + String(dose).replace(/[.\s]+$/, '') + ')' : ''), queixa: S.q.id,
        hora: ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2), adrenalina: p.adrenalina === true, quando: d.getTime()});
      if (ml !== null) S.ctx.feitos[S.ctx.feitos.length - 1].volume = ml;
    }, null, {livre: true});
    if (ml !== null) avisar('Marcado: ' + num(ml) + ' mL. Total dado: ' + num(totalVolume()) + ' mL.');
  },
  tiradose: () => mudar(null, '', () => { const u = doses().slice(-1)[0]; S.ctx.feitos = S.ctx.feitos.filter(f => f !== u); }, null, {livre: true}),
  tiravolume: () => mudar(null, '', () => { const u = volumes().slice(-1)[0]; S.ctx.feitos = S.ctx.feitos.filter(f => f !== u); }, null, {livre: true}),
  irus: () => { S.abertos.us = true; pintarExame(); rolar('s-us'); },
  desfazer: () => { const f = S.mudou && S.mudou.desfazer; if (!f) return; mudar(null, '', () => { f(); S.mudou = null; }, null, {livre: true}); },
  ant: () => andar(-1), seg: () => andar(1),
  foco: id => { S.foco = id; pintar(); rolar('perguntas'); },
  irexame: id => rolar('ex-' + id),
  campo: id => { const e = document.getElementById(id); rolar(id); e.focus(); },
  pular: id => rolar(id),
  todasprox: () => { S.todasProx = !S.todasProx; pintar(); },
  todaship: () => { S.todasHip = !S.todasHip; pintar(); },
  recolher: () => { S.recolhido = S.recolhido ? null : A.grave.id; pintar(); },
  escolha: id => { mudar(null, '', () => { S.escolha = id || null; }); $('#c-dir').scrollTop = 0; },
  aba: id => { S.aba = S.aba === id ? null : id; pintarBarra(); pintarGaveta(true); },
  fechar: () => { S.aba = null; pintar(); },
  dias: id => { S.op.dias = Number(id); pintar(); },
  copiar: () => copiar(textoDoc(S.aba)),
  conftudo: () => { const d = S.docs[S.aba]; d.seg.forEach(s => { if (s.p && !/___/.test(s.t)) { d.ok[s.t] = true; s.p = null; } }); pintar(); },
  refazer: () => { const d = S.docs[S.aba]; d.velho = {seg: d.seg, base: d.gerado.texto, editado: true, msg: 'Texto refeito com as respostas.'}; d.editado = false; pintar(); },
  volta: () => { const d = S.docs[S.aba]; d.seg = d.velho.seg; d.base = d.velho.base; d.editado = d.velho.editado; d.velho = null; pintar(); },
  imprimir: () => imprimir(false),
  'dg-nao': () => { const f = aoVoltar; fecharDialogo(); if (f) f(); },
  'dg-sim': () => { const f = aoConfirmar; fecharDialogo(); if (f) f(); }
};

document.addEventListener('click', e => {
  const m = e.target.closest && e.target.closest('#folha mark:not(.ok)');
  if (m && /___/.test(m.textContent)) { selecionarLacuna(m); return; }
  if (m) { const d = S.docs[S.aba]; d.ok[m.textContent] = true; const pai = m.parentNode; while (m.firstChild) pai.insertBefore(m.firstChild, m); pai.removeChild(m); d.seg = lerFolha(); $('#folha').blur(); pintarGaveta(false); return; }
  const b = e.target.closest && e.target.closest('[data-a]');
  if (!b || b.disabled) return;
  confirmarCampos();
  const f = ACOES[b.getAttribute('data-a')]; if (f) f(b.getAttribute('data-id'), b);
});
document.addEventListener('toggle', e => { const k = e.target.getAttribute && e.target.getAttribute('data-d'); if (k) S.abertos[k] = e.target.open; }, true);

/* Campos digitados valem só no fim da digitação (Enter ou saída do campo): "12" nunca conta enquanto se digita "125". */
const CAMPO = /^[pvl]-/;
function confirmarCampos() { const el = document.activeElement; if (el && el.nodeName === 'INPUT' && CAMPO.test(el.id)) gravar(el); }
function gravar(el) {
  const id = el.id, txt = el.value;
  if (S.bruto[id] === txt || (!txt && !S.bruto[id])) return;
  const lab = el.getAttribute('data-lab');
  if (lab) {
    const x = RR.exames[S.q.id].interpretar.filter(y => y.id === lab)[0], fx = faixa(x) || {}, lim = LIM_LAB.filter(l => l[0].test(semAcento(lab)))[0];
    const r = lerExame(txt, x, fx, lim);
    mudar(null, '', () => { S.bruto[id] = txt; S.invalido[id] = r.erro; S.lido[id] = r.lido; if (r.v === null) delete S.ctx.lab[lab]; else S.ctx.lab[lab] = r.v; });
    return;
  }
  const pa = id === 'v-pas' && txt.trim().match(/^(\d{1,3})\s*[xX\/]\s*(\d{1,3})$/);
  if (pa) {
    const f = Number(pa[1]) <= 30 && Number(pa[2]) <= 20 ? 10 : 1;   // "12x8" = 120 x 80
    el.value = String(pa[1] * f); const d = $('#v-pad'); gravar(el); d.value = String(pa[2] * f); gravar(d); return;
  }
  const k = id.slice(2), v = VITAIS.filter(y => y[0] === k)[0];
  if (id.slice(0, 2) === 'v-') {
    const r = validar(txt, v[3], v[4]), era = S.ctx.sv[k];
    if (k === 'glasgow' && r.v !== null && r.v % 1) { r.v = null; r.erro = 'Glasgow é número inteiro, de 3 a 15. Não foi usado.'; }
    const por = () => { S.bruto[id] = txt; S.invalido[id] = r.erro; S.ctx.sv[k] = r.v; if (k === 'pas' || k === 'pad') conferirPA(); if (k !== 'pasHabitual' && r.v !== null && !S.ctx.hora) S.ctx.hora = agoraHora(); };
    mudar(r.v === null || k === 'pad' && S.ctx.sv.pas !== null && r.v >= S.ctx.sv.pas ? null : v[1] + ' ' + num(r.v), '', por, null, {ctrl: 'v:' + k, tinha: era !== null, limpa: k !== 'pasHabitual'});
    el.value = txt;
  }
  else { const l = LIM_PAC[k], r = validar(txt, l[1], l[2]); mudar(null, '', () => { S.bruto[id] = txt; S.invalido[id] = r.erro; S.ctx.pac[k] = r.v; }, null, {ctrl: 'p:' + k, tinha: true}); }
}
document.addEventListener('input', e => {
  const el = e.target;
  if (el.id === 'busca') { busca = el.value; $$('[data-a="pasta"]').forEach(b => b.setAttribute('aria-pressed', String(!busca && b.getAttribute('data-id') === pasta))); pintarAchados(); return; }
  if (el.id === 'nome') { S.ctx.pac.nome = el.value; gerarDocs(); pintarBarra(); pintarGaveta(false); return; }
  if (el.id === 'folha') { const d = S.docs[S.aba]; if (!d.editado) { d.editado = true; d.base = d.gerado.texto; } d.velho = null; const tinha = d.seg.filter(s => s.p && /___/.test(s.t)).length; if (tinha) $$('#folha mark').forEach(m => { if (m.getAttribute('data-l') && !/___/.test(m.textContent)) { m.className = 'ok'; } });
    d.seg = lerFolha(); pintarGaveta(false); pintarBarra(); return; }
  if (el.getAttribute('data-tx')) { S.op[el.getAttribute('data-tx')] = el.value; gerarDocs(); pintarBarra(); pintarGaveta(false); return; }
});
document.addEventListener('change', e => {
  const el = e.target, g = k => el.getAttribute(k);
  if (CAMPO.test(el.id || '')) { gravar(el); return; }
  if (el.id === 'sel-un') { S.ctx.unidade = unidades().filter(u => u.id === el.value)[0] || null; if (S.ctx.unidade) lembrar(S.ctx.unidade); pintar(); }
  else if (g('data-imp')) { S.imprimir[g('data-imp')] = el.checked; pintar(); }
  else if (g('data-ped')) { S.op.ped[g('data-ped')] = el.checked; pintar(); }
  else if (g('data-rec')) { S.op.rec[g('data-rec')] = el.checked; pintar(); }
  else if (g('data-op')) { S.op[g('data-op')] = el.checked; pintar(); }
});
document.addEventListener('keydown', e => {
  const el = e.target, tx = /^(INPUT|TEXTAREA|SELECT)$/.test(el.nodeName) && el.type !== 'checkbox' || el.isContentEditable;
  if (!$('#dialogo').hidden) {
    if (e.key === 'Escape') fecharDialogo();
    else if (e.key === 'Tab') { const bs = $$('#dialogo button'); e.preventDefault(); bs[(bs.indexOf(document.activeElement) + 1) % bs.length].focus(); }
    return;
  }
  if (S.tela !== 'atender') return;
  if (e.key === 'Escape' && S.aba) { ACOES.fechar(); return; }
  if (e.key === 'Enter' && el.nodeName === 'INPUT' && /^[pvl]-/.test(el.id)) {
    e.preventDefault(); const cs = $$('#c-esq .cx input, #s-lab .cx input').filter(x => x.offsetParent && x.id !== 'v-pasHabitual'), n = cs[cs.indexOf(el) + 1]; if (n) { n.focus(); n.select(); } else el.blur(); return;
  }
  if (tx || S.aba || e.ctrlKey || e.altKey || e.metaKey || e.repeat) return;
  const k = e.key.toLowerCase(), p = atual(A);
  if ((k === 's' || k === 'n') && p) { e.preventDefault(); confirmarCampos(); responder(p.id, k === 's' ? 'sim' : 'nao'); }
  else if (k === 'arrowright' || k === 'arrowdown') { e.preventDefault(); andar(1); }
  else if (k === 'arrowleft' || k === 'arrowup') { e.preventDefault(); andar(-1); }
});
window.addEventListener('beforeunload', e => { if (temDados()) { e.preventDefault(); e.returnValue = ''; } });

/* ---------- Início ---------- */
/* Capítulo malformado sai da lista ou ganha o mínimo para aparecer; os outros seguem. */
Object.keys(RR.queixas).forEach(k => {
  const q = RR.queixas[k]; if (!q || typeof q !== 'object') { delete RR.queixas[k]; return; }
  q.id = q.id || k; q.nome = q.nome || k; q.sistema = q.sistema || 'Outros';
  /* Passo "adrenalina_im..." é sempre adrenalina: conta dose, mostra o nome na faixa e vale ao mudar de capítulo, mesmo se o conteúdo esquecer a marca. */
  Object.keys(q.condutas || {}).forEach(h => ['passos', 'seNaoResponder'].forEach(l => lista((q.condutas[h] || {})[l]).forEach(p => { if (p && /^adrenalina_im/.test(p.id || '')) p.adrenalina = true; })));
});
S = estadoVazio(lembrada());
window.RRapp = {get ctx() { return S.ctx; }, avaliar: () => avaliar(), lerNumero: lerNumero};
pintar();
})();
