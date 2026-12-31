window.RR = window.RR || {}; RR.queixas = RR.queixas || {}; RR.exames = RR.exames || {}; RR.documentos = RR.documentos || {};

/*
  Motor genérico dos documentos. Cada capítulo chama:
    RR.documentos[id] = RR.documentosMotor.criar(id, config)
  As frases, condutas e o destino vêm de RR.queixas[id], lidos só na hora de gerar o documento.
  O capítulo traz na config apenas o que é próprio dele. Todos os campos são opcionais:

    hipoteses        {id: {nome, cid, dd}}           reserva de nome e CID, e diferenciais
    semHipotese      texto do "A" sem hipótese principal
    consulta         (ctx, hip, u) -> motivo do atendimento
    frases           {idPergunta: {rotulo, sim, nao}} reserva do soap da queixa e nome para "Não informado"
    sintomas         {idPergunta: nome}              sintomas que podem mudar entre avaliações
    tipico           {hip: {idPergunta: 'sim'|'nao'}} pré-preenchido; pergunta essencial nunca é presumida
    contradizTipico  (ctx, hip, id, valor, u) -> bool
    conflitos        [{r:[ids], e:[ids], quando(ctx, u), motivo}] respostas e achados que não combinam
    exameTipico      (ctx, hip, id, u) -> texto | null (não presumir) | undefined (normal da base)
    exameGravidade   [ids]                           não presumidos depois de uma reavaliação
    episodio         {idContexto: frase}             contexto que é do episódio, não histórico
    rotulos          {id: nome}                      nomes para "faltam" e "Não examinado"
    plano            (ctx, hip, u) -> [frases]
    vigiar, retorno  textos do fechamento; retorno pode ser (ctx, hip, u) -> texto
    sistemas         {rotulo: [ids]}                 ordem dos exames dentro do sistema; rótulo novo vira sistema novo
    exameIndependente true: um achado alterado não apaga o típico dos outros do mesmo sistema; exameTipico decide
    exameExtra       [ids]                          itens que a queixa não pergunta, mas entram no exame
    feitos           [[categoria, padrão, (texto) -> frase]] medidas próprias do capítulo, somadas às daqui
    resumo           (ctx, destino, u) -> bool       se o resumo da emergência entra no encaminhamento e na Central
    receita          {hip: [itens]}
    semReceita       (ctx, hip, u) -> aviso ou ''
    orientacoes      {hip: [..], geral: [..], transferencia: [..]}
    ajustarOrientacoes (ctx, hip, u, lista) -> lista
    ajustarHipotese  (ctx, hip, u) -> {nome, cid, cidOpcoes, associados:[..]} ou null
    alergias         {idPergunta: {sim, nao}}        pergunta da queixa que já responde parte das alergias
    observacao       (ctx, hip, u) -> tempo de observação, se não for o da conduta
    encaminhar       (ctx, hip, destino, u) -> {para, motivo, urgencia}; urgencia só vale na alta sem sinal de alarme
    indicacao        (ctx, hip, ids, u) -> texto do pedido de exames
    central          (ctx, hip, destino, u) -> {vaga, leito, recurso, internamento}

  Regras do texto:
  - Resposta marcada vence o típico. O que não foi perguntado ou examinado sai como "Não informado" ou "Não examinado".
  - "pendentes" traz trechos que existem literalmente no texto.
  - "Realizado" só tem o que foi marcado como feito. Dose ou volume que o passo não define com um valor único fica ___.
  - Passo da queixa com volume:true e mlDose entra como volume, com a quantidade.
  - u.essenciaisNormais(ctx) só é verdadeiro com todo exame essencial aplicável respondido normal.
  - Destino vem só de queixa.destino. Sem ela, fica a definir; nunca vira alta.
  - Pergunta com "opcoes": ctx.r[id] é o id da opção e a frase vem do soap dela. u.opcao(ctx, id) devolve o id, em qualquer pergunta.
  - Queixa com "mapa": ctx.local é a lista de regiões. A frase do local sai no "consulta" do capítulo; vazio sai como "Não informado".
  - Atestado: sem op.dias, vale a sugestão de queixa.atestado[hip]. diasSugeridos(ctx, conclusao) -> {dias, porque} ou null, para a tela.

  Atestado: Resolução CFM 2.381/2024, art. 5º. https://www.legisweb.com.br/legislacao/?id=461136
  O nome do paciente não é salvo aqui.
*/
(function () {
  'use strict';

  var VAZIO = '___';
  var VITAIS = ['pas', 'pad', 'fc', 'fr', 'spo2', 'tax', 'glasgow', 'hgt'];

  // ---------- utilidades ----------
  function obj(x) { return x && typeof x === 'object' ? x : {}; }
  function lista(x) { return Array.isArray(x) ? x : []; }
  function parte(ctx, k) { return obj(obj(ctx)[k]); }
  function num(x) {
    if (x === null || x === undefined || x === '') return null;
    var n = Number(String(x).replace(',', '.'));
    return isFinite(n) ? n : null;
  }
  function br(x) { return String(x).replace('.', ','); }
  function v0(x) { return x === null ? VAZIO : br(x); }
  function porId(l, id) {
    l = lista(l);
    for (var i = 0; i < l.length; i++) if (l[i] && l[i].id === id) return l[i];
    return null;
  }
  function limpar(s) { return String(s === null || s === undefined ? '' : s).replace(/[*#\r\n]+/g, ' ').replace(/\s+/g, ' ').trim(); }
  function semPonto(s) { return limpar(s).replace(/[.;,\s]+$/, ''); }
  function maiuscula(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : ''; }
  // Não mexe em sigla no começo da frase (PA, ECG)
  function minuscula(s) { return s && !/^[A-ZÀ-Ý]{2}/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s; }
  function frase(s) { s = semPonto(s); return s ? maiuscula(s) + '.' : ''; }
  function semRotulo(s) {
    return maiuscula(limpar(s).replace(/^(estado geral|geral|neurol[óo]gico|neuro|acv|cardiovascular|ar|respirat[óo]rio|abdome|oroscopia|otoscopia|cadeias cervicais|pele|mmii|membros inferiores|mucosas|perfus[ãa]o|(?:ultrassom|us)(?: [àa] beira do leito)?)\s*:\s*/i, ''));
  }
  function hoje() {
    var b = obj(RR.documentos.base);
    return typeof b.dataHoje === 'function' ? b.dataHoje() : VAZIO;
  }

  // Junta frases e guarda as que ainda precisam de confirmação
  function Texto() { this.partes = []; this.pendentes = []; }
  Texto.prototype.por = function (s, motivo) {
    s = frase(s);
    if (!s) return this;
    this.partes.push(s);
    if (motivo) this.pendentes.push({ trecho: s, motivo: motivo });
    return this;
  };
  Texto.prototype.texto = function () { return this.partes.join(' '); };

  // ---------- gênero ----------
  function porSexo(ctx, m, f, sem) {
    var s = parte(ctx, 'pac').sexo;
    return s === 'F' ? f : s === 'M' ? m : sem;
  }
  var ADJETIVOS = /\b(l[úu]cid|desorientad|orientad|descorad|corad|desidratad|hidratad|acian[óo]tic|cian[óo]tic|anict[ée]ric|ict[ée]ric|prostrad|confus|sudoreic|p[áa]lid|toxemiad|agitad|assintom[áa]tic|sintom[áa]tic|acamad|toporos|torporos|eupneic|taquipneic|dispneic|obnubilad)o\b/gi;
  function genero(ctx, s, descrevePaciente) {
    s = limpar(s);
    var sexo = parte(ctx, 'pac').sexo;
    if (sexo === 'F') s = s.replace(/o\((a)\)/g, 'a').replace(/r\((a)\)/g, 'ra');
    if (sexo === 'M') s = s.replace(/\(a\)/g, '');
    return sexo === 'F' && descrevePaciente ? s.replace(ADJETIVOS, '$1a') : s;
  }

  // ---------- leitura do que foi marcado como feito ----------
  function unicos(t, re) {
    var l = [], m;
    re.lastIndex = 0;
    while ((m = re.exec(t))) { var x = m.slice(1).filter(Boolean).join(' '); if (l.indexOf(x) < 0) l.push(x); }
    return l;
  }
  var FAIXA = /\d\s*(?:a|até|-|–)\s*[\d.,]+\s*(?:mL|L|litros?|mg|mcg|g|UI|U)\b/i;
  // Só devolve valor quando o passo tem um único valor. Faixa ou dois valores: o médico completa.
  function volumeMl(t) {
    if (FAIXA.test(t)) return null;
    var l = unicos(t, /(\d[\d.,]*)\s*mL\b(?!\s*\/)/g).map(function (x) { return Number(x.replace(/\./g, '').replace(',', '.')); })
      .concat(unicos(t, /(\d[\d,]*)\s*(?:L|litros?)\b(?!\s*\/)/g).map(function (x) { return Number(x.replace(',', '.')) * 1000; }))
      .filter(function (n, i, todos) { return isFinite(n) && n >= 50 && todos.indexOf(n) === i; });
    return l.length === 1 ? l[0] : null;
  }
  function doseUnica(t) {
    if (FAIXA.test(t)) return '';
    var l = unicos(t, /(\d[\d.,]*)\s*(mg|mcg|g|UI|U)\b(?!\s*\/)/g);
    return l.length === 1 ? l[0] : '';
  }
  // Concentração: vale a do rótulo da solução pronta, nunca a da ampola
  function concentracao(t) {
    var m = t.match(/r[óo]tulo[^\d]*(?:[^\n]*?)(\d[\d.,]*)\s*(mcg|mg|UI|U)\/mL/i);
    if (m) return m[1] + ' ' + m[2] + '/mL';
    var l = unicos(t, /(\d[\d.,]*)\s*(mcg|mg|UI|U)\/mL/g);
    return l.length === 1 ? l[0] + '/mL' : VAZIO;
  }
  function med(nome, via) {
    return function (t) { return nome + (via ? ' ' + via : '') + ', dose ' + (doseUnica(t) || VAZIO); };
  }
  function infusao(nome) {
    return function (t) { return nome + ' EV em infusão, preparo ' + concentracao(t) + ', vazão ' + VAZIO + ' mL/h'; };
  }
  function fixo(s) { return function () { return s; }; }
  var ANTIBIOTICOS = ['ceftriaxona', 'cefepima', 'cefazolina', 'cefotaxima', 'piperacilina-tazobactam', 'piperacilina', 'meropenem', 'ertapenem', 'vancomicina', 'metronidazol', 'clindamicina', 'oxacilina',
    'ampicilina-sulbactam', 'ampicilina', 'amoxicilina-clavulanato', 'gentamicina', 'amicacina', 'levofloxacino', 'ciprofloxacino', 'azitromicina', 'claritromicina', 'aztreonam', 'linezolida', 'teicoplanina'];
  function antibiotico(t) {
    var baixo = t.toLowerCase().replace(/ ?[+\/] ?(tazobactam|sulbactam)/g, '-$1');
    var l = ANTIBIOTICOS.filter(function (n) { return baixo.indexOf(n) >= 0; });
    l = l.filter(function (n) { return !l.some(function (o) { return o !== n && o.indexOf(n + '-') === 0; }); });
    return l.length === 1 ? l[0] + ' EV, dose ' + (doseUnica(t) || VAZIO) : 'antimicrobiano, nome, via e dose ' + VAZIO;
  }
  function adrenalina(t, f) {
    var m = t.match(/(\d[\d,]*) ?mg (?:por via )?(IM|intramuscular)\b/i);
    if (f.adrenalina === true || m || /\b(IM|intramuscular)\b/i.test(t)) return 'adrenalina IM, dose ' + (m ? m[1] + ' mg' : VAZIO);
    return infusao('adrenalina')(t);
  }
  // [categoria, padrão procurado no id e no começo do passo, frase curta]. Vale o que aparece primeiro.
  var FEITOS = [
    ['suspensao', /suspender|suspens[ãa]o|afastar o gatilho/i, fixo('medicamento suspeito suspenso')],
    ['transferencia', /transfer[êe]ncia|central de leitos|\bsamu\b/i, fixo('transferência acionada')],
    ['vasopressor', /noradrenalina|norepinefrina/i, infusao('noradrenalina')],
    ['adrenalina', /(?:^|[^r])(?:adrenalina|epinefrina)/i, adrenalina],
    ['vasopressor', /vasopressina/i, infusao('vasopressina')],
    ['vasopressor', /dopamina/i, infusao('dopamina')],
    ['inotropico', /dobutamina/i, infusao('dobutamina')],
    // Passo genérico: o nome sai só se o texto citar um único vasopressor
    ['vasopressor', /vasopressor|vasoativ/i, function (t) {
      var l = [['noradrenalina', /noradrenalina|norepinefrina/i], ['adrenalina', /(?:^|[^r])(?:adrenalina|epinefrina)/i], ['vasopressina', /vasopressina/i], ['dopamina', /dopamina/i]].filter(function (x) { return x[1].test(t); });
      return l.length === 1 ? infusao(l[0][0])(t) : 'vasopressor, nome e preparo ' + VAZIO + ', vazão ' + VAZIO + ' mL/h';
    }],
    ['antibiotico', /antibi[óo]tic|antimicrobian|ceftriaxona|piperacilina|cefepim|meropen/i, antibiotico],
    ['corticoide', /hidrocortisona/i, med('hidrocortisona', 'EV')],
    ['corticoide', /corticoide/i, fixo('corticoide, nome, via e dose ' + VAZIO)],
    ['tranexamico', /tranex[âa]mico/i, med('ácido tranexâmico', 'EV')],
    ['glucagon', /glucagon/i, med('glucagon', 'EV')],
    ['calcio', /gluconato|cloreto de c[áa]lcio|^c[áa]lcio/i, fixo('cálcio EV, sal e dose ' + VAZIO)],
    ['atropina', /atropina/i, med('atropina', 'EV')],
    ['antiarritmico', /amiodarona/i, med('amiodarona', 'EV')],
    ['antidoto', /naloxona/i, med('naloxona', '')],
    ['antidoto', /flumazenil/i, med('flumazenil', 'EV')],
    ['heparina', /heparina|enoxaparina|anticoagula[çc][ãa]o/i, fixo('anticoagulante, nome, via e dose ' + VAZIO)],
    ['trombolise', /tromb[óo]li|alteplase|tenecteplase/i, fixo('trombolítico, nome e dose ' + VAZIO)],
    ['aas', /\baas\b|acetilsalic/i, med('AAS', 'VO')],
    ['hemocomponente', /concentrado de hem|hemocomponente|transfus|hemácias/i, fixo('hemocomponente, tipo e quantidade ' + VAZIO)],
    ['descompressao', /descompress|pun[çc][ãa]o de al[íi]vio|toracocentese/i, fixo('descompressão torácica, lado ' + VAZIO)],
    ['drenagem', /dren(?:o|agem) (?:de )?t[óo]rax|drenagem tor|drenagem pleural/i, fixo('drenagem de tórax, lado ' + VAZIO)],
    ['pericardio', /pericardiocentese|drenagem peric/i, fixo('pericardiocentese, volume retirado ' + VAZIO + ' mL')],
    ['cardioversao', /cardiovers/i, fixo('cardioversão elétrica sincronizada, energia ' + VAZIO + ' J')],
    ['marcapasso', /marca-?passo/i, fixo('marca-passo transcutâneo')],
    ['hemostasia', /compress[ãa]o|comprimir|torniquete|sangramento/i, fixo('controle do sangramento externo, método ' + VAZIO)],
    ['coluna', /colar cervical|coluna|restri[çc][ãa]o de movimento/i, fixo('restrição de movimento da coluna')],
    ['diurese', /sonda vesical|sondagem|diurese/i, fixo('controle de diurese, volume ' + VAZIO + ' mL')],
    ['glicose', /glicose|hipoglicemia/i, function (t, f) { return (/glicose comum/i.test(String(t) + ' ' + String(obj(f).id || '').replace(/_/g, ' ')) ? 'glicose, via ' + VAZIO + ', dose ' : 'glicose EV, dose ') + VAZIO; }],
    ['volume', /cristal[oó]ide|ringer|soro|salina|volume|bolus|alíquota/i, function (t, f, ml) { return 'cristaloide EV ' + (ml === null ? VAZIO : ml) + ' mL'; }],
    ['acesso', /acesso/i, fixo('acesso venoso, local e calibre ' + VAZIO)],
    ['oxigenio', /oxig[êe]nio|\bo2\b|m[áa]scara/i, fixo('oxigênio suplementar, fluxo ' + VAZIO + ' L/min')],
    ['viaaerea', /intuba|via a[ée]rea/i, fixo('via aérea avaliada')],
    ['cultura', /hemocultura|culturas/i, fixo('culturas coletadas')],
    ['ecg', /\becg\b|eletrocardiograma/i, fixo('ECG realizado')],
    ['glicemia', /glicemia/i, fixo('glicemia capilar medida')],
    ['posicao', /deitar|dec[úu]bito|elevar as pernas|pernas elevadas/i, fixo('posicionamento em decúbito')],
    ['monitor', /monitor/i, fixo('monitorização')],
    ['reavaliacao', /reavaliar|reavalia[çc][ãa]o/i, fixo('reavaliação da pressão e da perfusão')]
  ];
  // Passos cujo id ou começo enganaria a leitura acima. null = lembrete, não é medida e não entra no "Realizado".
  var POR_ID = {
    informar_bomba: null, dobutamina_sem_bomba: null, nitrato_nao: null, vni_nao: null, capitulo: null, melhorou: null,
    sem_volume: ['outro', fixo('volume suspenso por congestão pulmonar')],
    extravasamento: ['outro', fixo('extravasamento tratado e infusão trocada de acesso')],
    comprimir: ['hemostasia', fixo('controle do sangramento externo, método ' + VAZIO)],
    sangramento: ['outro', fixo('sangramento oculto pesquisado')],
    txa: ['tranexamico', med('ácido tranexâmico', 'EV')],
    reverter: ['reversao', fixo('reversão do anticoagulante, nome e dose ' + VAZIO)],
    ectopica: ['outro', fixo('avaliação ginecológica de emergência acionada')],
    digestiva: ['outro', fixo('medidas para hemorragia digestiva, medicamento e dose ' + VAZIO)],
    sangue: ['hemocomponente', fixo('hemocomponente, tipo e quantidade ' + VAZIO)],
    anticoagular: ['heparina', fixo('anticoagulante, nome, via e dose ' + VAZIO)],
    calcio: ['calcio', fixo('cálcio EV, sal e dose ' + VAZIO)],
    puncao: ['pericardio', fixo('pericardiocentese, volume retirado ' + VAZIO + ' mL')],
    descomprimir: ['descompressao', fixo('descompressão torácica, lado ' + VAZIO)],
    dreno: ['drenagem', fixo('drenagem de tórax, lado ' + VAZIO)],
    sentado: ['posicao', fixo('mantida a posição sentada')],
    vni: ['vni', fixo('ventilação não invasiva')],
    refrataria: ['transferencia', fixo('transferência acionada por falta de resposta à adrenalina IM')],
    exames: ['exames', fixo('exames coletados')],
    dengue: ['outro', fixo('hematócrito seriado, sem AAS e sem anti-inflamatório')],
    em_pe: ['outro', fixo('PA medida em decúbito e em pé')],
    remedio: ['outro', fixo('medicamentos em uso revistos')],
    rever: ['outro', fixo('hipótese revista por falta de resposta')],
    ver_jugular: null, ritmo_causa: null, percutir: null, capitulo_foco: null, sem_antitrombotico: null, insulina_sem_bomba: null,
    anticoagulante_em_uso: ['outro', fixo('anticoagulante em uso conferido, nome e hora da última dose ' + VAZIO)],
    anticoagulante_em_uso_iam: ['outro', fixo('anticoagulante em uso conferido, nome e hora da última dose ' + VAZIO)],
    insulina: ['insulina', fixo('insulina EV em dose alta, dose e glicose ' + VAZIO)],
    dois_bracos: ['outro', fixo('PA e pulsos medidos nos dois braços')],
    procurar_tamponamento: ['outro', fixo('derrame pericárdico e hemotórax pesquisados')],
    pressao_alta: ['outro', fixo('controle de dor, frequência e pressão combinado com o hospital de destino')],
    analgesia: ['analgesia', fixo('analgesia, medicamento e dose ' + VAZIO)],
    monitorar: ['monitor', fixo('monitorização, com PA e frequência cardíaca repetidas')],
    via_oral: ['via_oral', fixo('hidratação por via oral, volume aceito ' + VAZIO + ' mL')],
    causa: ['outro', fixo('causa do quadro abordada')],
    causas: ['outro', fixo('causas reversíveis pesquisadas')],
    gatilho: ['outro', fixo('fator desencadeante abordado')],
    fonte: ['outro', fixo('fonte do sangramento pesquisada de novo')],
    parada: ['outro', fixo('manobras de reanimação, início e duração ' + VAZIO)],
    confirmar: ['outro', fixo('perfusão, consciência e diurese conferidas')],
    orientar: ['outro', fixo('orientações de retorno por escrito')]
  };
  // Lembrete ou checagem, não medida: "nao_repetir_adrenalina", "informar_bomba_adrenalina", "anticoagular_falta", "txa_tempo"
  var LEMBRETE = /^(nao|sem|informar|confirmar|afastar)_|_(nao|falta|sem_bomba|tempo)$/;
  function comHora(s, hora) { return s + (hora ? ', às ' + hora : ', hora ' + VAZIO); }
  // O "Realizado" nunca derruba o documento: passo desconhecido ou com erro sai pela primeira oração
  function lerFeito(x, extras) {
    try { return interpretar(x, extras); } catch (e) {
      var f = typeof x === 'string' ? { texto: x } : obj(x), t = semPonto(String(f.texto || '').split(/[.:;(]/)[0]), hora = limpar(f.hora);
      return t ? { cat: 'outro', texto: comHora(minuscula(t), hora), ml: null, hora: hora } : null;
    }
  }
  // Passo marcado, procurado na queixa em que foi feito; o atendimento pode ter trocado de capítulo
  function acharPasso(f, idQueixa) {
    var ids = [f.queixa, idQueixa].concat(Object.keys(obj(RR.queixas)));
    for (var i = 0; i < ids.length; i++) {
      var c = obj(obj(obj(obj(RR.queixas)[ids[i]]).condutas)[f.hipotese]), p = porId(lista(c.passos).concat(lista(c.seNaoResponder)), f.id);
      if (p) return p;
    }
    return null;
  }
  function lerFeitos(ctx, idQueixa, filtro, extras) {
    return lista(obj(ctx).feitos).filter(function (x) { return !filtro || filtro(x); }).map(function (x) {
      var f = obj(x), p = acharPasso(f, idQueixa);
      if (f.acao === false || (p && p.acao === false)) return null;
      // f.volume é o volume em mL gravado no "Feito"; mlDose do passo é a reserva
      if (p && p.volume === true && !(num(f.volume) > 0)) {
        return lerFeito(Object.assign({}, f, { volume: true, ml: num(typeof p.mlDose === 'function' ? chamar(p.mlDose, ctx) : p.mlDose) }), extras);
      }
      return lerFeito(x, extras);
    }).filter(Boolean);
  }
  function interpretar(x, extras) {
    var f = typeof x === 'string' ? { texto: x } : obj(x), t = semPonto(f.texto), hora = limpar(f.hora), id = String(f.id || '');
    if (!t) return null;
    var titulo = t.split(/[.:;(]/)[0], achou = null, pos = Infinity, alvos = [id.replace(/_/g, ' '), titulo];
    if (f.volume === true || num(f.volume) > 0) {
      achou = FEITOS.filter(function (c) { return c[0] === 'volume'; })[0];
    } else if (Object.prototype.hasOwnProperty.call(POR_ID, id)) {
      if (!POR_ID[id]) return null;
      achou = [POR_ID[id][0], null, POR_ID[id][1]];
    } else if (LEMBRETE.test(id)) {
      return null;
    } else if (/^(deitar|oxigenio|suporte|acesso)$/.test(id) && /acesso/i.test(t)) {
      achou = ['acesso', null, fixo((/deitar/i.test(t) ? 'decúbito, ' : '') + 'monitorização e acesso venoso, local e calibre ' + VAZIO)];
    } else {
      for (var a = 0; a < alvos.length && !achou; a++) {
        // "Não dar volume", "Evitar..." não é medida feita com aquele remédio
        if (a && /^(n[ãa]o|evitar|sem|informe)\s/i.test(titulo)) break;
        FEITOS.concat(lista(extras)).forEach(function (c) {
          var i = alvos[a].search(c[1]);
          if (i >= 0 && i < pos) { pos = i; achou = c; }
        });
      }
    }
    if (f.adrenalina === true) achou = FEITOS.filter(function (c) { return c[0] === 'adrenalina'; })[0];
    // O volume registrado pelo passo vale mais que o lido no texto
    var ml = achou && achou[0] === 'volume' ? (num(f.volume) || num(f.ml) || volumeMl(t)) : null;
    // "Reavaliar após o volume" não é volume dado
    if (achou && achou[0] === 'volume' && ml === null && /^(reavaliar|ap[óo]s|depois)/i.test(titulo)) achou = FEITOS[FEITOS.length - 1];
    var preparo = /^(preparar|deixar|separar)/i.test(titulo) && achou && /vasopressor|inotropico|adrenalina/.test(achou[0]);
    var curta = preparo ? semPonto(achou[2](t, f, ml)).split(/,| EV| IM/)[0] + ' preparada, sem início registrado' :
      achou ? achou[2](t, f, ml) : minuscula(semPonto(titulo));
    return { cat: achou ? (preparo ? 'preparo' : achou[0]) : 'outro', texto: comHora(curta, hora), ml: ml, hora: hora };
  }
  function volumeTotal(l) {
    return l.filter(function (x) { return x.cat === 'volume'; }).reduce(function (s, x) { return s === null || x.ml === null ? null : s + x.ml; }, 0);
  }

  // ---------- momentos do atendimento ----------
  function medidas(ctx) { return lista(obj(ctx).medidas).filter(function (m) { return m && typeof m === 'object'; }); }
  function momentos(ctx) {
    ctx = obj(ctx);
    return medidas(ctx).map(function (m) {
      var sv = Object.assign({}, obj(m.sv));
      if (num(sv.pasHabitual) === null) sv.pasHabitual = parte(ctx, 'sv').pasHabitual;
      return Object.assign({}, ctx, { sv: sv, e: obj(m.e), r: obj(m.r), c: m.c || ctx.c, hora: m.hora });
    }).concat([ctx]);
  }
  function resposta(ctx, id) { var v = parte(ctx, 'r')[id]; return v === 'sim' || v === 'nao' ? v : null; }
  function achado(ctx, id) { var v = parte(ctx, 'e')[id]; return v === 'normal' || v === 'alterado' ? v : null; }
  function simAntes(ctx, id) {
    var m = medidas(ctx).filter(function (x) { return obj(x.r)[id] === 'sim'; })[0];
    return m ? limpar(m.hora) || VAZIO : '';
  }
  function houveSim(ctx, id) { return resposta(ctx, id) === 'sim' || !!simAntes(ctx, id); }
  function alteradoAntes(ctx, id) { return medidas(ctx).some(function (m) { return obj(m.e)[id] === 'alterado'; }); }
  function achadoPior(ctx, id) { return alteradoAntes(ctx, id) ? 'alterado' : achado(ctx, id); }
  function sinais(ctx) {
    var s = parte(ctx, 'sv'), o = {};
    VITAIS.forEach(function (k) { o[k] = num(s[k]); });
    o.pasHabitual = num(s.pasHabitual);
    o.hipotenso = o.pas !== null && (o.pas < 90 || (o.pasHabitual !== null && o.pasHabitual > 0 && o.pas < 0.7 * o.pasHabitual));
    o.respiratorio = (o.spo2 !== null && o.spo2 < 94) || (o.fr !== null && o.fr > 20);
    o.rebaixado = o.glasgow !== null && o.glasgow < 15;
    o.febril = o.tax !== null && o.tax >= 37.8;
    return o;
  }
  function ladoEsquerdo(ctx) {
    var p = parte(ctx, 'pac'), ig = num(p.igSemanas);
    return p.gestante === true && p.sexo !== 'M' && (ig === null || ig >= 20);
  }
  function aplicavel(ctx, q) {
    if (!q || typeof q.se !== 'function') return true;
    try { return !!q.se(ctx); } catch (e) { return true; }
  }
  function chamar(f, ctx) { try { return typeof f === 'function' ? f(ctx) : null; } catch (e) { return null; } }

  // Ferramentas entregues à config do capítulo
  var UTIL = {
    VAZIO: VAZIO, resposta: resposta, houveSim: houveSim, achado: achado, achadoPior: achadoPior, sinais: sinais, momentos: momentos,
    porSexo: porSexo, ladoEsquerdo: ladoEsquerdo,
    // Id da resposta marcada, inclusive nas perguntas com opções; '' se não respondida
    opcao: function (ctx, id) { return limpar(parte(ctx, 'r')[id]); },
    locais: function (ctx) { return lista(obj(ctx).local); },
    marcado: function (ctx, id) { return parte(ctx, 'c')[id] === true; },
    houveHipotensao: function (ctx) { return momentos(ctx).some(function (x) { return sinais(x).hipotenso; }); },
    houveFebre: function (ctx) { return momentos(ctx).some(function (x) { return sinais(x).febril; }); },
    // Melhora exige medida e exame atuais, não a falta deles
    melhorou: function (ctx) {
      var s = sinais(ctx);
      return medidas(ctx).length > 0 && s.pas !== null && !s.hipotenso && !s.rebaixado && achado(ctx, 'perfusao') === 'normal';
    }
  };

  var SIGLAS = {
    hemoglobina: 'Hb', hb: 'Hb', hematocrito: 'Ht', ht: 'Ht', leucocitos: 'Leuco', bastoes: 'Bastões', eosinofilos: 'Eos', plaquetas: 'Plaq', creatinina: 'Cr', ureia: 'Ur',
    sodio: 'Na', potassio: 'K', calcio: 'Ca', magnesio: 'Mg', glicemia: 'Glicemia', bilirrubina: 'BT', bilirrubina_total: 'BT', bilirrubina_direta: 'BD', tgo: 'TGO', tgp: 'TGP', pcr: 'PCR', inr: 'INR', rni: 'INR',
    ttpa: 'TTPa', troponina: 'Troponina', ck: 'CK', lactato: 'Lactato', beta_hcg: 'Beta-hCG', bhcg: 'Beta-hCG'
  };
  var SISTEMAS = [
    { rotulo: 'Estado geral', ids: ['estado_geral'], re: /geral/i },
    { rotulo: 'Neurológico', ids: ['neurologico'], re: /neuro/i },
    { rotulo: 'ACV', ids: ['ausculta_cardiaca', 'perfusao', 'extremidades', 'livedo', 'jugulares', 'elevacao_pernas'], re: /card|acv|circula|perfus|hemodin/i },
    { rotulo: 'AR', ids: ['ausculta_pulmonar'], re: /pulm|respirat|^ar$/i },
    { rotulo: 'Abdome', ids: ['abdome', 'toque_retal'], re: /abd|gastro|digest/i },
    { rotulo: 'Oroscopia', ids: ['mucosas', 'via_aerea'], re: /oro|via a|mucos|boca|garganta/i },
    { rotulo: 'Otoscopia', ids: ['otoscopia'], re: /oto|ouvido/i },
    { rotulo: 'Cadeias cervicais', ids: ['cadeias_cervicais'], re: /cervic|linf|pesco/i },
    { rotulo: 'Pele', ids: ['pele'], re: /pele|cut|derm/i },
    { rotulo: 'MMII', ids: ['mmii'], re: /mmii|membro|extrem/i }
  ];
  var EXTENSO = ['zero', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'onze', 'doze', 'treze', 'quatorze', 'quinze'];
  var NOMES = { pas: 'pressão arterial', pad: 'pressão diastólica', fc: 'frequência cardíaca', fr: 'frequência respiratória', spo2: 'saturação', tax: 'temperatura', glasgow: 'Glasgow', hgt: 'glicemia capilar' };
  var SUGERIDO = 'Conduta sugerida, ainda não confirmada';

  function criar(ID, cfg) {
    cfg = obj(cfg);
    var FRASES = obj(cfg.frases), SINTOMAS = obj(cfg.sintomas), EPISODIO = obj(cfg.episodio);

    function queixa() { return obj(RR.queixas[ID]); }
    function feitos(ctx) { return lerFeitos(ctx, ID, null, cfg.feitos); }
    // Ferramentas da config, com o que depende desta queixa
    var u = Object.assign({}, UTIL, {
      fez: function (ctx, cat) { return feitos(ctx).some(function (f) { return f.cat === cat; }); },
      destino: function (ctx, hip) { return verDestino(ctx, hip).destino; },
      // Todos os exames essenciais que se aplicam foram feitos e estão normais, sem alteração em avaliação anterior
      essenciaisNormais: function (ctx) {
        var todos = lista(queixa().exame).filter(Boolean), l = todos.filter(function (x) { return x.essencial && aplicavel(ctx, x); });
        if (todos.some(function (x) { return achadoPior(ctx, x.id) === 'alterado'; })) return false;
        return l.length > 0 &&l.every(function (x) { return achado(ctx, x.id) === 'normal' && !alteradoAntes(ctx, x.id); });
      }
    });
    // Chamada protegida: erro na config não derruba o documento
    function usar(nome, reserva) {
      if (typeof cfg[nome] !== 'function') return reserva;
      try { return cfg[nome].apply(null, Array.prototype.slice.call(arguments, 2)); } catch (e) { return reserva; }
    }

    // ---------- hipótese e destino ----------
    // Com ctx, a config ajusta o nome ao paciente e acrescenta a causa associada (infarto, gestação ectópica)
    function hipotese(id, ctx) {
      if (!id) return null;
      var h = porId(queixa().hipoteses, id) || {}, f = obj(obj(cfg.hipoteses)[id]);
      var cid = limpar(h.cid || f.cid), codigos = cid.match(/[A-Z]\d{2}(?:\.\d)?/g) || [];
      var pronta = base();
      return ctx ? Object.assign(pronta, obj(usar('ajustarHipotese', null, ctx, id, u))) : pronta;
      function base() { return { id: id, nome: semPonto(h.nome || f.nome || id), cid: codigos[0] || VAZIO, dd: f.dd || '', cidOpcoes: !h.cid || codigos.length !== 1 || /confirmar/i.test(cid) ? cid || VAZIO : '' }; }
    }
    // Nome, CID e causas associadas em uma linha
    function linhaHipotese(h) {
      return h ? h.nome + ' (CID ' + h.cid + ')' + (lista(h.associados).length ? ', com ' + h.associados.join('; ') : '') : (cfg.semHipotese || 'Quadro a esclarecer') + ', hipótese principal não definida';
    }
    function nomeDado(id) {
      if (id && typeof id === 'object') id = id.id || id.texto || '';
      var ex = porId(queixa().exame, id);
      return NOMES[id] || obj(cfg.rotulos)[id] || obj(FRASES[id]).rotulo || (ex ? minuscula(semPonto(ex.manobra)) : '') || limpar(id).replace(/_/g, ' ');
    }
    function verDestino(ctx, id) {
      var r = null;
      try { r = typeof queixa().destino === 'function' ? queixa().destino(ctx, id || null) : null; } catch (e) { r = null; }
      r = obj(r);
      var ok = ['alta', 'observacao', 'transferencia', 'a_definir'].indexOf(r.destino) >= 0;
      return { destino: ok ? r.destino : 'a_definir', texto: semPonto(r.texto), faltam: lista(r.faltam).map(nomeDado).filter(function (n, i, t) { return n && t.indexOf(n) === i; }) };
    }
    function aDefinir(v) {
      var extra = v.texto && !/^(destino )?a definir/i.test(v.texto) ? v.texto : '';
      return 'Destino a definir: ' + (v.faltam.length ? 'faltam ' + v.faltam.join(', ') : 'reavaliar') + (extra ? '. ' + extra : '');
    }

    // ---------- conflitos ----------
    function conflito(ctx, grupo, id) {
      var x = lista(cfg.conflitos).filter(function (c) {
        if (lista(c[grupo]).indexOf(id) < 0) return false;
        // Depois de uma reavaliação, o sintoma da história pode ter mudado: só vale conflito entre achados
        if (medidas(ctx).length && lista(c.r).length) return false;
        try { return !!c.quando(ctx, u); } catch (e) { return false; }
      })[0];
      return x ? 'Respostas em conflito: ' + (x.motivo || 'a história e o exame não combinam') : null;
    }

    // ---------- S ----------
    function fraseResposta(id, v) { return limpar(obj(obj(porId(queixa().perguntas, id))[v]).soap) || obj(FRASES[id])[v] || ''; }
    function tipica(ctx, hip, id, q) {
      var t = obj(obj(cfg.tipico)[hip])[id];
      if (!t || q.essencial || (t === 'nao' && simAntes(ctx, id)) || usar('contradizTipico', false, ctx, hip, id, t, u)) return '';
      return fraseResposta(id, t);
    }
    function identificacao(ctx) {
      var p = parte(ctx, 'pac'), idade = num(p.idade);
      var t = 'Paciente' + porSexo(ctx, ' do sexo masculino', ' do sexo feminino', '') + ', ' + (idade === null ? 'idade não informada' : br(idade) + ' anos');
      if (p.sexo !== 'M') {
        if (p.gestante === true) t += ', gestante' + (num(p.igSemanas) !== null ? ' de ' + br(num(p.igSemanas)) + ' semanas' : ', idade gestacional não informada');
        if (p.amamentando === true) t += ', em amamentação';
      }
      return t;
    }
    function contexto(ctx, grupo) {
      var c = parte(ctx, 'c');
      return lista(queixa().contexto).filter(function (x) {
        return x && c[x.id] === true && x.grupo === grupo && x.id !== 'alergia_conhecida' && !EPISODIO[x.id];
      }).map(function (x) { return semPonto(x.rotulo); }).filter(Boolean);
    }
    // Capítulo sem "tempos": o começo está na resposta da pergunta "inicio"
    function inicioRespondido(ctx) { var p = obj(porId(queixa().perguntas, 'inicio')), v = obj(obj(ctx).r).inicio; return v && p.opcoes ? minuscula(semPonto(obj(porId(p.opcoes, v)).soap)) : ''; }
    function tempoInicio(ctx) { return minuscula(semPonto(obj(porId(queixa().tempos, obj(ctx).tempo)).rotulo)); }

    // confirmado = true: só o que foi marcado (encaminhamento)
    function historia(ctx, hip, confirmado) {
      var T = new Texto(), falta = [], tempo = tempoInicio(ctx), motivo = usar('consulta', '', ctx, hip, u) || semPonto(queixa().nome) || 'queixa não informada';
      T.por(identificacao(ctx) + ', ' + porSexo(ctx, 'atendido', 'atendida', 'atendido(a)') + ' por ' + motivo);
      if (tempo) T.por('Tempo de início: ' + tempo);
      // Capítulo sem "tempos" pergunta o início entre as perguntas
      else if (lista(queixa().tempos).length || !lista(queixa().perguntas).length) T.por('Tempo de início: não informado', confirmado ? null : 'Perguntar o tempo de início');

      var qs = lista(queixa().perguntas).filter(Boolean);
      var extras = Object.keys(FRASES).filter(function (id) { return !porId(qs, id); }).map(function (id) { return { id: id, avulsa: true }; });
      if (queixa().mapa && !u.locais(ctx).length) falta.push('localização');
      qs.concat(extras).forEach(function (q) {
        var ops = lista(q.opcoes), op = ops.length ? porId(ops, u.opcao(ctx, q.id)) : null;
        if (op) {
          T.por(genero(ctx, semPonto(op.soap) || obj(FRASES[q.id])[op.id] || (obj(FRASES[q.id]).rotulo || semPonto(q.texto).replace(/\?$/, '')) + ': ' + minuscula(semPonto(op.rotulo || op.id)), true), conflito(ctx, 'r', q.id));
          return;
        }
        var r = ops.length ? null : resposta(ctx, q.id);
        if (r) {
          var t = semPonto(fraseResposta(q.id, r)), hora = r === 'nao' && SINTOMAS[q.id] ? simAntes(ctx, q.id) : '';
          if (t) T.por(genero(ctx, t, true) + (hora ? ' no momento; sintoma presente na avaliação das ' + hora : ''), conflito(ctx, 'r', q.id));
          return;
        }
        if (confirmado || (q.avulsa && qs.length) || !aplicavel(ctx, q)) return;
        var tp = tipica(ctx, hip, q.id, q);
        if (tp) T.por(genero(ctx, tp, true), 'Quadro típico, ainda não perguntado');
        else if (q.essencial || q.avulsa) falta.push(obj(FRASES[q.id]).rotulo || 'se ' + minuscula(limpar(q.texto).replace(/\?$/, '')));
      });
      Object.keys(EPISODIO).forEach(function (id) { if (parte(ctx, 'c')[id] === true) T.por(EPISODIO[id]); });
      if (falta.length && !confirmado) T.por('Não informado: ' + falta.join(', '), 'Perguntar ou apagar');

      [['Comorbidades', 'comorbidade'], ['Eventos prévios', 'evento'], ['Medicações em uso', 'remedio']].forEach(function (g) {
        var l = contexto(ctx, g[1]);
        if (l.length) T.por(g[0] + ': ' + l.join(', '));
        else if (!confirmado) T.por(g[0] + ': não informado', 'Nada marcado. Ausência de marcação não é negativa');
      });
      // Pergunta de alergia já respondida na queixa entra aqui, com o alcance dela
      var alergias = Object.keys(obj(cfg.alergias)).map(function (id) { return obj(cfg.alergias[id])[resposta(ctx, id)]; }).filter(Boolean);
      if (parte(ctx, 'c').alergia_conhecida === true) T.por('Alergias: ' + alergias.concat(['alergia conhecida, substância ' + VAZIO]).join('; '), confirmado ? null : 'Escrever a substância');
      else if (alergias.length) T.por('Alergias: ' + alergias.join('; ') + '; outras não informadas', confirmado ? null : 'Perguntar outras alergias');
      else T.por('Alergias: não informado', confirmado ? null : 'Perguntar alergias');
      return T;
    }

    // ---------- O ----------
    function linhaSinais(ctx) {
      var s = sinais(ctx);
      return 'PA ' + v0(s.pas) + ' x ' + v0(s.pad) + ' mmHg' + (s.pasHabitual !== null ? ' (PAS habitual ' + br(s.pasHabitual) + ')' : '') + ', FC ' + v0(s.fc) + ' bpm, FR ' + v0(s.fr) +
        ' irpm, SpO2 ' + v0(s.spo2) + '%, temperatura ' + v0(s.tax) + ' °C, Glasgow ' + v0(s.glasgow) + ', glicemia capilar ' + v0(s.hgt) + ' mg/dL, peso ' + v0(num(parte(ctx, 'pac').peso)) + ' kg';
    }
    function avaliacaoAnterior(ctx, m) {
      var s = sinais({ sv: m.sv }), v = [], e = obj(m.e);
      if (s.pas !== null || s.pad !== null) v.push('PA ' + v0(s.pas) + ' x ' + v0(s.pad) + ' mmHg');
      [['fc', 'FC ', ' bpm'], ['fr', 'FR ', ' irpm'], ['spo2', 'SpO2 ', '%'], ['tax', 'temperatura ', ' °C'], ['glasgow', 'Glasgow ', ''], ['hgt', 'glicemia capilar ', ' mg/dL']].forEach(function (x) {
        if (s[x[0]] !== null) v.push(x[1] + br(s[x[0]]) + x[2]);
      });
      var alt = lista(queixa().exame).filter(function (x) { return x && e[x.id] === 'alterado'; }).map(function (x) {
        return semPonto(genero(ctx, semRotulo(obj(x.alterado).soap || x.manobra + ' com alteração'), true));
      });
      var sint = Object.keys(SINTOMAS).filter(function (id) { return obj(m.r)[id] === 'sim' && resposta(ctx, id) !== 'sim'; }).map(function (id) { return SINTOMAS[id]; });
      return [v.join(', '), alt.length ? 'Achados alterados: ' + alt.join('; ') : '', sint.length ? 'Sintomas nessa avaliação: ' + sint.join('; ') : ''].filter(Boolean).join('. ');
    }
    function ehUltrassom(m) { return /^us_/.test(m.id) || /ultrassom/i.test(String(m.sistema || '')); }
    function normalDe(id) { return obj(obj(RR.documentos.base).exameNormal)[id] || ''; }

    function exameFisico(ctx, hip, confirmado) {
      var T = new Texto(), itens = lista(queixa().exame).filter(Boolean), anteriores = medidas(ctx).filter(function (m) { return avaliacaoAnterior(ctx, m); });
      var ordem = obj(cfg.sistemas), sempre = ['otoscopia', 'cadeias_cervicais'].concat(lista(cfg.exameExtra));
      var conhecidos = SISTEMAS.reduce(function (l, x) { return l.concat(x.ids); }, []);
      Object.keys(ordem).forEach(function (k) { conhecidos = conhecidos.concat(lista(ordem[k])); });
      var valem = function (ids) { return ids.filter(function (id) { return !itens.length || porId(itens, id) || achado(ctx, id) || sempre.indexOf(id) >= 0; }); };
      var grupos = SISTEMAS.map(function (x) { return { rotulo: x.rotulo, ids: valem(lista(ordem[x.rotulo] || x.ids)) }; });
      Object.keys(ordem).forEach(function (k) {
        if (!SISTEMAS.some(function (x) { return x.rotulo === k; })) grupos.push({ rotulo: k, ids: valem(lista(ordem[k])) });
      });
      var us = [], outros = { rotulo: 'Outros achados', ids: [] }, faltam = [], refazer = [];
      itens.forEach(function (m) {
        if (ehUltrassom(m)) { us.push(m.id); return; }
        if (conhecidos.indexOf(m.id) >= 0) return;
        var i = SISTEMAS.map(function (x) { return x.re.test(String(m.sistema || '')); }).indexOf(true);
        (i >= 0 ? grupos[i] : outros).ids.push(m.id);
      });

      anteriores.forEach(function (m, i) {
        T.por((i ? 'Reavaliação' : 'Avaliação inicial') + ' (' + (limpar(m.hora) || VAZIO) + '): ' + avaliacaoAnterior(ctx, m));
      });
      var hora = limpar(obj(ctx).hora), sv = linhaSinais(ctx);
      var linha = (anteriores.length ? 'Reavaliação (' + (hora || VAZIO) + '): ' : hora ? 'Avaliação inicial (' + hora + '): ' : 'Sinais vitais: ') + sv;
      T.por(linha, !confirmado && /___/.test(linha) ? 'Há sinal vital não medido ou hora em branco' : null);

      // Ultrassom que já estava na avaliação anterior não sai como repetido agora. O alterado já aparece naquela avaliação.
      var antigos = {}, todas = medidas(ctx), ultima = todas[todas.length - 1];
      us = us.filter(function (id) {
        var a = achado(ctx, id);
        if (!a || !ultima || obj(ultima.e)[id] !== a) return true;
        var i = todas.length - 1;
        while (i > 0 && obj(todas[i - 1].e)[id] === a) i--;
        if (a === 'normal') {
          var h = limpar(todas[i].hora) || VAZIO;
          (antigos[h] = antigos[h] || []).push(semPonto(semRotulo(obj(obj(porId(itens, id)).normal).soap) || nomeDado(id) + ' sem alteração'));
        }
        return false;
      });
      Object.keys(antigos).forEach(function (h) { T.por('Ultrassom à beira do leito (avaliação das ' + h + '): ' + antigos[h].join('. ')); });

      grupos.concat([outros, { rotulo: 'Ultrassom à beira do leito', ids: us, soFeito: true }]).forEach(function (g) {
        var certos = [], brigas = [], presumidos = [], usado = false;
        var brigou = g.ids.some(function (id) { return achado(ctx, id) === 'alterado'; });
        var doPaciente = g.rotulo === 'Estado geral' || g.rotulo === 'Neurológico';
        g.ids.forEach(function (id) {
          var a = achado(ctx, id), m = porId(itens, id);
          if (a) {
            var t = semPonto(genero(ctx, semRotulo(obj(obj(m)[a]).soap) || (a === 'normal' ? normalDe(id) || nomeDado(id) + ' sem alteração' : nomeDado(id) + ' com alteração, descrever: ' + VAZIO), doPaciente));
            var c = conflito(ctx, 'e', id) || (!confirmado && /___/.test(t) ? 'Descrever o achado' : null);
            if (c) brigas.push([t, c]); else certos.push(maiuscula(t));
            return;
          }
          if (confirmado || g.soFeito || (m && !aplicavel(ctx, m))) return;
          var grave = lista(cfg.exameGravidade).indexOf(id) >= 0, tp = usar('exameTipico', typeof cfg.exameTipico === 'function' ? null : undefined, ctx, hip, id, u);
          if (tp === undefined) tp = normalDe(id);
          if ((brigou && !cfg.exameIndependente) || alteradoAntes(ctx, id) || (grave && medidas(ctx).length)) tp = null;
          if (tp) presumidos.push(maiuscula(semPonto(genero(ctx, tp, doPaciente))));
          // Manobra complementar não feita simplesmente não aparece
          else if (grave || normalDe(id) || (m && m.essencial)) (medidas(ctx).some(function (x) { return obj(x.e)[id]; }) ? refazer : faltam).push(nomeDado(id));
        });
        var por = function (t, motivo) { T.por(usado ? t : g.rotulo + ': ' + t, motivo); usado = true; };
        if (certos.length) por(certos.join('. '));
        brigas.forEach(function (b) { por(b[0], b[1]); });
        if (presumidos.length) por(presumidos.join('. '), 'Achado típico, ainda não examinado');
      });
      if (refazer.length) T.por('Não reexaminado na reavaliação: ' + refazer.join(', '), 'Examinar de novo ou apagar');
      if (faltam.length) T.por('Não examinado: ' + faltam.join(', '), 'Examinar e descrever, ou apagar');
      return T;
    }

    // curto = true: sigla e valor, para o SOAP
    function resultados(ctx, curto) {
      var lab = parte(ctx, 'lab'), ref = lista(obj(RR.exames[ID]).interpretar);
      var ids = Object.keys(SIGLAS).filter(function (id) { return id in lab; }).concat(Object.keys(lab).filter(function (id) { return !SIGLAS[id]; }));
      return ids.map(function (id) {
        var v = lab[id], x = obj(porId(ref, id)), nome = limpar(x.nome || id.replace(/_/g, ' '));
        if (v === null || v === undefined || v === '' || typeof v === 'object') return '';
        if (typeof v === 'boolean') v = v ? 'alterado' : 'normal';
        if (curto) return (SIGLAS[id] || nome.replace(/\s*\(.*$/, '')) + ' ' + br(limpar(v));
        return nome + ' ' + br(limpar(v)) + (x.unidade ? ' ' + limpar(x.unidade) : '');
      }).filter(Boolean);
    }

    // ---------- A ----------
    function avaliacao(ctx, c, hip) {
      var T = new Texto(), h = hipotese(hip, ctx), agora = [], antes = [];
      var rank = lista(c.ranking).filter(function (x) { return x && x.id && x.id !== hip && x.pontos >= 2; }).slice(0, 3).map(function (x) { return hipotese(x.id).nome; });
      if (h) {
        T.por('Hipótese principal: ' + h.nome + ' (CID ' + h.cid + ')', h.cidOpcoes ? 'Conferir o CID: ' + h.cidOpcoes : null);
        if (lista(h.associados).length) T.por('Causa associada: ' + h.associados.join('; '), 'Conferir a causa e o CID');
        var k = obj(c.criterio);
        // Só critério publicado sai como critério; regra própria do app fica na tela
        if (k.titulo && /^formal_/.test(String(k.id || ''))) {
          T.por('Critério preenchido' + (k.agora === false ? ' na avaliação das ' + (limpar(k.hora) || VAZIO) + ', ausente na atual' : '') + ': ' + limpar(k.titulo));
        }
      } else T.por((cfg.semHipotese || 'Quadro a esclarecer') + ', hipótese principal não definida', 'Definir a hipótese e o CID');
      var dd = rank.length ? rank.join(', ') : obj(h).dd;
      if (dd) T.por('Diagnósticos diferenciais: ' + dd, 'Conferir os diferenciais');
      lista(c.redflags).forEach(function (x) {
        var id = typeof x === 'string' ? x : obj(x).id, regra = obj(porId(queixa().redflags, id));
        var passado = typeof obj(x).agora === 'boolean' ? !x.agora : medidas(ctx).length > 0 && typeof regra.quando === 'function' && !chamar(regra.quando, ctx);
        // soap(ctx) descreve os achados deste paciente, no momento em que o sinal existiu; o rótulo genérico é a reserva
        var quem = passado ? momentos(ctx).filter(function (m) { return !!chamar(regra.quando, m); })[0] || ctx : ctx;
        var t = semPonto(genero(ctx, chamar(regra.soap, quem), true)) || semPonto(String(obj(x).texto || regra.texto || '').split(/\. /)[0]);
        if (!t) return;
        if (passado) antes.push(t + (limpar(obj(x).hora) ? ' (' + limpar(x.hora) + ')' : '')); else agora.push(t);
      });
      if (agora.length) T.por('Sinais de alarme presentes: ' + agora.join('; '));
      if (antes.length) T.por('Sinais de alarme em avaliação anterior, ausentes na atual: ' + antes.join('; '));
      return T;
    }

    // ---------- P ----------
    function menor(ctx) { var i = num(parte(ctx, 'pac').idade); return i !== null && i < 18; }
    function tempoObservacao(ctx, hip, v) {
      var proprio = usar('observacao', '', ctx, hip, u);
      if (proprio) return ' Tempo previsto: ' + proprio;
      var t = obj(obj(obj(queixa().condutas)[hip]).observacao).tempo;
      var fontes = [limpar(typeof t === 'string' ? t : chamar(t, ctx)), v.texto];
      for (var i = 0; i < fontes.length; i++) {
        var m = fontes[i].match(/pelo menos \d+ ?h(?:oras)?|m[íi]nimo de \d+ ?h(?:oras)?|\d+ a \d+ ?h(?:oras)?|reavaliar em \d+ ?h(?:oras)?|até [^.;]+/i);
        if (m) return ' Tempo previsto: ' + minuscula(m[0]);
      }
      return '';
    }
    function fechamento(ctx, hip) {
      var v = verDestino(ctx, hip), vigiar = cfg.vigiar || 'sinais vitais e estado geral';
      if (v.destino === 'alta') return ['Destino: alta com orientações por escrito', usar('retorno', typeof cfg.retorno === 'string' ? cfg.retorno : '', ctx, hip, u) || 'Retornar imediatamente se houver piora'];
      if (v.destino === 'transferencia') {
        return [u.fez(ctx, 'transferencia') ? 'Destino: transferência já acionada, aguardando vaga e transporte' : 'Destino: solicitar transferência para hospital de referência', 'Manter monitorização e reavaliar ' + vigiar + ' até a saída'];
      }
      if (v.destino === 'observacao') {
        return ['Destino: observação na unidade.' + tempoObservacao(ctx, hip, v), 'Reavaliar ' + vigiar + ' durante a observação; solicitar transferência se houver piora'];
      }
      return [aDefinir(v)];
    }
    // semFeitos: na Central de Leitos o que foi feito tem campo próprio
    function plano(ctx, hip, semFeitos) {
      var T = new Texto(), f = feitos(ctx), total = volumeTotal(f), etapas = f.filter(function (x) { return x.cat === 'volume'; }).length;
      if (f.length && !semFeitos) T.por('Realizado: ' + f.map(function (x) { return x.texto; }).join('; ') + (etapas > 1 ? '; volume total ' + (total === null ? VAZIO : total) + ' mL' : ''),'Conferir dose, volume e horário do que foi feito');
      // Conteúdo pediátrico ainda não existe: não se escreve plano de adulto
      if (menor(ctx)) return T.por('Conduta: ' + VAZIO, 'Menor de 18 anos: escrever o plano pela referência pediátrica');
      var l = lista(usar('plano', [], ctx, hip, u)).filter(Boolean);
      // Saturação ou glicemia baixa sem conduta registrada: o plano diz (regra do comum.js)
      if (RR.comumPlano) { l = lista(RR.comumPlano(ctx, ID, l)).concat(l); }
      if (!l.length) l = ['Completar a anamnese e o exame e reavaliar'];
      l.concat(fechamento(ctx, hip)).forEach(function (s, i) { T.por((i || semFeitos ? '' : 'Plano: ') + (i || semFeitos ? s : minuscula(s)), SUGERIDO); });
      return T;
    }

    function soap(ctx, conclusao) {
      var c = obj(conclusao), hip = c.principal || null, labs = resultados(ctx, true);
      var S = historia(ctx, hip), O = exameFisico(ctx, hip), A = avaliacao(ctx, c, hip), P = plano(ctx, hip);
      if (labs.length) O.por('Exames: ' + labs.join(', '));
      return {
        texto: ['S: ' + S.texto(), 'O: ' + O.texto(), 'A: ' + A.texto(), 'P: ' + P.texto()].join('\n\n'),
        pendentes: S.pendentes.concat(O.pendentes, A.pendentes, P.pendentes)
      };
    }

    // ---------- resumo da emergência (encaminhamento e Central de Leitos) ----------
    function resumoEmergencia(ctx) {
      var f = feitos(ctx), de = function (re) { return f.filter(function (x) { return re.test(x.cat); }); };
      var textos = function (l) { return l.map(function (x) { return x.texto; }).join('; '); };
      var m = momentos(ctx), baixa = m.filter(function (x) { return sinais(x).hipotenso; })[0], tempo = tempoInicio(ctx) || inicioRespondido(ctx), L = [];
      L.push(['Início do quadro', (tempo || 'tempo não informado') + ', hora ' + VAZIO + (baixa ? '; primeira PA baixa registrada às ' + (limpar(baixa.hora) || VAZIO) : '')]);

      var vol = de(/^volume$/), total = volumeTotal(vol);
      L.push(['Volume infundido', vol.length ? 'total ' + (total === null ? VAZIO : total) + ' mL (' + textos(vol) + ')' : 'sem registro no app']);

      var pas = m.filter(function (x) { return sinais(x).pas !== null; }), pa = function (x) { var s = sinais(x); return 'PA ' + v0(s.pas) + ' x ' + v0(s.pad) + ' mmHg às ' + (limpar(x.hora) || VAZIO); };
      var perf = alteradoAntes(ctx, 'perfusao') ? { normal: '; perfusão antes alterada, normal na reavaliação', alterado: '; perfusão ainda alterada' }[achado(ctx, 'perfusao')] || '' : '';
      L.push(['Resposta', pas.length > 1 ? 'de ' + pa(pas[0]) + ' para ' + pa(pas[pas.length - 1]) + perf : 'sem reavaliação registrada']);

      var vaso = de(/^(vasopressor|inotropico)$/).concat(de(/^adrenalina$/).filter(function (x) { return / em infusão/.test(x.texto); }));
      L.push(['Vasopressor em curso', vaso.length ? textos(vaso) : 'sem registro no app']);
      var atb = de(/^antibiotico$/);
      L.push(['Antimicrobiano', atb.length ? textos(atb) : 'sem registro no app']);
      var ac = de(/^acesso$/), di = de(/^diurese$/), dr = resposta(ctx, 'diurese_baixa');
      L.push(['Acesso venoso', ac.length ? textos(ac) : 'local e calibre ' + VAZIO]);
      L.push(['Diurese', (dr === 'sim' ? 'referida como reduzida; ' : dr === 'nao' ? 'sem redução referida; ' : '') + (di.length ? textos(di) : 'volume ' + VAZIO + ' mL')]);
      return L.map(function (x) { return x[0] + ': ' + x[1]; });
    }
    var NO_RESUMO = /^(volume|vasopressor|inotropico|antibiotico|acesso|diurese)$/;
    // O resumo entra na transferência e sempre que houve hipotensão, volume ou vasopressor
    function precisaResumo(ctx, d) {
      return usar('resumo', d === 'transferencia', ctx, d, u) || u.houveHipotensao(ctx) || feitos(ctx).some(function (x) { return /^(volume|vasopressor|inotropico)$/.test(x.cat); });
    }
    // Urgência pelo destino e pelos sinais de alarme; "eletiva" só com alta e sem alarme
    function urgencia(d, c, sugerida) {
      if (d === 'transferencia') return 'emergência, transferência imediata';
      if (d === 'observacao') return 'urgência, conforme a evolução na observação';
      if (d === 'a_definir') return 'urgência, destino ainda a definir';
      return lista(c.redflags).length ? 'urgência, há sinal de alarme registrado' : sugerida || 'eletiva';
    }

    // ---------- receita e orientações ----------
    function avisoDestino(ctx, hip) {
      var v = verDestino(ctx, hip);
      if (v.destino === 'alta') return '';
      if (v.destino === 'transferencia') return 'O destino é transferência: não entregar receita para casa.';
      return 'Para depois da observação: não entregar antes de o médico liberar.' + (v.destino === 'a_definir' ? ' ' + frase(aDefinir(v)) : '');
    }
    var receita = obj(cfg.receita);
    Object.keys(receita).forEach(function (hip) {
      receita[hip] = lista(receita[hip]).map(function (item) {
        var proprio = item.evitarSe;
        return Object.assign({}, item, { evitarSe: function (ctx) { return [avisoDestino(ctx, hip), chamar(proprio, ctx)].filter(Boolean).join(' ') || null; } });
      });
    });
    var orientacoes = obj(cfg.orientacoes);
    function semReceita(ctx, conclusao) {
      if (menor(ctx)) return 'Menor de 18 anos: receita de adulto não é preenchida.';
      return usar('semReceita', '', ctx, obj(conclusao).principal || null, u) || '';
    }
    function orientacoesDe(ctx, conclusao) {
      var hip = obj(conclusao).principal || null, d = verDestino(ctx, hip).destino;
      if (d === 'transferencia') return lista(orientacoes.transferencia || ['Você vai para um hospital com mais recursos.']).slice();
      var l = lista(orientacoes[hip] || orientacoes.geral).slice();
      l = lista(usar('ajustarOrientacoes', l, ctx, hip, u, l));
      return d === 'alta' ? l : ['Estas orientações são para depois da observação, quando o médico liberar.'].concat(l);
    }

    // ---------- atestado ----------
    // Sugestão de dias: regra do app, o médico decide. Nada na transferência nem em menor de 18 anos.
    function diasSugeridos(ctx, conclusao) {
      var hip = obj(conclusao).principal || null;
      if (!hip || menor(ctx) || verDestino(ctx, hip).destino === 'transferencia') return null;
      var s = obj(obj(queixa().atestado)[hip]), n = num(s.dias);
      return n !== null && n > 0 && n % 1 === 0 ? { dias: n, porque: limpar(s.porque) } : null;
    }
    function atestado(ctx, conclusao, op) {
      op = obj(op);
      var d = num(op.dias);
      if (d === null) d = num(obj(diasSugeridos(ctx, conclusao)).dias);
      var h = hipotese(obj(conclusao).principal, ctx), base = obj(RR.documentos.base);
      var nome = typeof base.nomePaciente === 'function' ? base.nomePaciente(ctx) : VAZIO;
      var dias = d !== null && d > 0 && d % 1 === 0 ? d + (EXTENSO[d] ? ' (' + EXTENSO[d] + ')' : '') + (d === 1 ? ' dia' : ' dias') : VAZIO + ' dias';
      var t = 'Atesto que ' + nome + ' foi ' + porSexo(ctx, 'atendido', 'atendida', 'atendido(a)') + ' nesta unidade em ' + hoje() + ' e necessita de ' + dias + ' de afastamento de suas atividades, a partir desta data.';
      if (op.comCid === true) {
        var do_ = porSexo(ctx, 'do', 'da', 'do(a)');
        t += '\n\nCID-10: ' + (h ? h.cid : VAZIO) + ' – diagnóstico informado a pedido e com a concordância ' + do_ + ' paciente (Resolução CFM 2.381/2024, art. 5º).' +
          '\n\nAssinatura ' + do_ + ' paciente: ______________________________';
      }
      return t;
    }

    // ---------- encaminhamento: só o que foi marcado ----------
    function encaminhamento(ctx, conclusao, op) {
      op = obj(op);
      var hip = obj(conclusao).principal || null, h = hipotese(hip, ctx), d = verDestino(ctx, hip).destino, labs = resultados(ctx), f = feitos(ctx);
      var e = obj(usar('encaminhar', {}, ctx, hip, d, u)), emerg = precisaResumo(ctx, d);
      var outros = f.filter(function (x) { return !emerg || !NO_RESUMO.test(x.cat); }).map(function (x) { return x.texto; });
      return [
        'Para: ' + (limpar(op.destino) || e.para || (d === 'transferencia' ? 'Hospital de referência' : VAZIO)),
        'Urgência: ' + frase(urgencia(d, obj(conclusao), e.urgencia)),
        'Hipótese diagnóstica: ' + linhaHipotese(h),
        'Motivo do encaminhamento: ' + frase(limpar(op.motivo) || e.motivo || 'avaliação e seguimento'),
        'Paciente ' + porSexo(ctx, 'atendido', 'atendida', 'atendido(a)') + ' nesta unidade em ' + hoje() + '.',
        'Resumo do quadro: ' + historia(ctx, hip, true).texto(),
        'Exame físico: ' + exameFisico(ctx, hip, true).texto()
      ].concat(labs.length ? ['Exames: ' + frase(labs.join('; '))] : [], emerg ? [resumoEmergencia(ctx).join('\n')] : [], [
        (emerg ? 'Outras medidas realizadas: ' : 'O que foi feito: ') + (outros.length ? frase(outros.join('; ')) : 'sem registro no app')
      ]).join('\n\n');
    }

    // ---------- pedido de exames ----------
    function nomeExame(n) {
      n = limpar(n);
      return n.replace(/,\s*(?:somente )?se est[áa]vel.*$/i, '').replace(/[,;]?\s*\(?se houver\b[^,;]*$/i, '').replace(/,?\s*(ambulatorial|no plantão|de rotina)$/i, '');
    }
    // conclusao é o terceiro argumento, opcional: sem ela, a indicação usa só os dados marcados
    function pedidoExames(ctx, ids, conclusao) {
      ids = lista(ids);
      var ref = lista(obj(RR.exames[ID]).pedir), p = parte(ctx, 'pac'), hip = obj(conclusao).principal || null, tempo = tempoInicio(ctx);
      var linhas = ids.map(function (id) { return nomeExame(obj(porId(ref, id)).nome || String(id).replace(/_/g, ' ')); }).filter(function (n, i, t) { return n && t.indexOf(n) === i; });
      return 'Solicito:\n' + (linhas.length ? linhas.join('\n') : VAZIO) + '\n\nIndicação clínica: ' +
        (usar('indicacao', '', ctx, hip, ids, u) || (hip ? 'suspeita de ' + minuscula(hipotese(hip).nome) : semPonto(queixa().nome) || VAZIO)) + (tempo ? '; início: ' + tempo : '') + '.' +
        (p.gestante === true && p.sexo !== 'M' ? '\nPaciente gestante.' : '');
    }

    // ---------- Central de Leitos: MODELO EVOLUÇÃO CLM ----------
    function clm(ctx, conclusao) {
      var c = obj(conclusao), hip = c.principal || null, h = hipotese(hip, ctx), d = verDestino(ctx, hip).destino, pend = [], linhas = [];
      var x = obj(usar('central', {}, ctx, hip, d, u)), f = feitos(ctx), labs = resultados(ctx);
      var morbido = contexto(ctx, 'comorbidade').concat(contexto(ctx, 'evento'));
      if (parte(ctx, 'c').alergia_conhecida === true) morbido.push('alergia conhecida, substância ' + VAZIO);
      var emerg = precisaResumo(ctx, d);
      var outros = f.filter(function (y) { return !emerg || !NO_RESUMO.test(y.cat); }).map(function (y) { return y.texto; });
      var medidasFeitas = (emerg ? resumoEmergencia(ctx).slice(1) : []).concat(outros.length ? [(emerg ? 'Outras: ' : '') + outros.join('; ')] : []).join('. ');

      function campo(rotulo, valor, motivo) {
        var l = rotulo + ': ' + (valor || VAZIO);
        linhas.push(l);
        if (motivo) pend.push({ trecho: l, motivo: motivo });
      }
      function bloco(rotulo, T) { linhas.push(rotulo + ': ' + T.texto()); pend = pend.concat(T.pendentes); }

      campo('Tempo de permanência na unidade/data internação', '', 'Preencher');
      campo('Tipo de vaga solicitada', x.vaga, 'Sugestão, conferir');
      campo('Tipo de leito solicitado', x.leito, 'Sugestão, conferir');
      campo('Motivo da inserção na Central de Leitos', linhaHipotese(h) + '. Necessidade: ' + (x.recurso || VAZIO), 'Conferir o recurso necessário');
      campo('Histórico mórbido pregresso/em caso de criança e RN', morbido.join(', ') || 'não informado', !morbido.length || /___/.test(morbido.join('')) ? 'Nada marcado ou incompleto' : null);
      var rem = contexto(ctx, 'remedio');
      campo('Medicações contínuas', rem.join(', ') || 'não informado', rem.length ? null : 'Nada marcado');
      campo('Internamento recente/vínculo hospitalar/acompanhamento ambulatorial', x.internamento || 'não informado', 'Perguntar e completar');
      campo('Medidas terapêuticas instituídas', medidasFeitas || 'sem registro no app', 'Conferir dose, volume e horário do que foi feito');
      bloco('Anamnese com evolução dos sintomas', historia(ctx, hip));
      bloco('Exame físico devidamente detalhado', exameFisico(ctx, hip));
      campo('Exames complementares disponíveis', labs.join('; ') || 'sem resultado registrado', labs.length ? null : 'Nenhum resultado registrado');
      bloco('Hipóteses diagnósticas', avaliacao(ctx, c, hip));
      bloco('Plano terapêutico', plano(ctx, hip, true));
      return { texto: linhas.join('\n'), pendentes: pend };
    }

    return {
      soap: soap,
      receita: receita,
      semReceita: semReceita,
      orientacoes: orientacoes,
      orientacoesDe: orientacoesDe,
      avisoDestino: function (ctx, conclusao) { return avisoDestino(ctx, obj(conclusao).principal || null); },
      atestado: atestado,
      diasSugeridos: diasSugeridos,
      encaminhamento: encaminhamento,
      clm: clm,
      pedidoExames: pedidoExames
    };
  }

  // lerFeitos também serve aos capítulos com documento próprio, para medidas feitas em outro capítulo
  RR.documentosMotor = { criar: criar, lerFeitos: lerFeitos, med: med };
})();
