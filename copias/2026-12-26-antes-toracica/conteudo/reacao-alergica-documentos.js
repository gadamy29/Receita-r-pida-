window.RR = window.RR || {}; RR.queixas = RR.queixas || {}; RR.exames = RR.exames || {}; RR.documentos = RR.documentos || {};

/*
  Documentos da queixa "reação alérgica" (adulto).

  Regras do texto:
  - Resposta marcada vence o texto típico. O típico só entra no que ficou sem resposta, sempre listado em "pendentes".
  - Quando outro dado marcado (sinal vital, exame, pergunta) briga com o típico, o típico sai e fica ___.
  - Só aparece como feito o que o médico marcou. O resto é plano.
  - Dispneia, voz/garganta e síncope sem resposta saem como "não informado", nunca como negativa.
  - ctx.feitos [{id, texto, hora, adrenalina}] entra como medida já realizada, com dose e horário.
  - O destino vem só de RR.queixas[id].destino(ctx, hipotese). Quem recebeu adrenalina não sai com texto de alta.

  Atestado: Resolução CFM 2.381/2024, em vigor, revogou a 1.658/2002. Art. 5º, §3º: diagnóstico no atestado
  só por justa causa, dever legal ou pedido do paciente ou representante. §4º: no pedido do paciente, a
  concordância fica expressa no atestado e registrada no prontuário.
  https://www.legisweb.com.br/legislacao/?id=461136
  A Resolução CFM 2.382/2024 (uso obrigatório do Atesta CFM) consta como suspensa por decisão judicial
  (processo 1087770-91.2024.4.01.3400) no PDF do próprio CFM, consultado em 26/12/2026.
  https://sistemas.cfm.org.br/normas/arquivos/resolucoes/BR/2024/2382_2024.pdf

  Autoinjetor de adrenalina: sem registro na Anvisa em dez/2026; acesso por importação com prescrição.
  https://istoedinheiro.com.br/nao-existe-autoinjetor-de-adrenalina-no-brasil-alerta-entidade-apos-apreensao-de-produto (abr/2026)
  https://brasilemfolhas.com.br/2026/12/casos-de-anafilaxia-no-brasil-crescem-107-em-nove-anos/ (dez/2026)

  Nome do paciente não é lido nem salvo aqui; quem coloca é documentos-base.js, na hora de montar.
*/
(function () {
  'use strict';

  var ID = 'reacao-alergica';
  var VAZIO = '___';

  // ---------- utilidades ----------
  function obj(x) { return x && typeof x === 'object' ? x : {}; }
  function parte(ctx, k) { return obj(obj(ctx)[k]); }
  function queixa() { return obj(RR.queixas[ID]); }
  function lista(x) { return Array.isArray(x) ? x : []; }
  function num(x) {
    if (x === null || x === undefined || x === '') return null;
    var n = Number(String(x).replace(',', '.'));
    return isFinite(n) ? n : null;
  }
  function br(x) { return String(x).replace('.', ','); }
  function porId(l, id) {
    l = lista(l);
    for (var i = 0; i < l.length; i++) if (l[i] && l[i].id === id) return l[i];
    return null;
  }
  function chamar(f, ctx) {
    try { return typeof f === 'function' ? f(ctx) : null; } catch (e) { return null; }
  }
  function limpar(s) { return String(s === null || s === undefined ? '' : s).replace(/[*#\r\n]+/g, ' ').replace(/\s+/g, ' ').trim(); }
  function frase(s) {
    s = limpar(s).replace(/[.;,\s]+$/, '');
    return s ? s.charAt(0).toUpperCase() + s.slice(1) + '.' : '';
  }
  // Tira o rótulo do sistema quando a frase do conteúdo já vier com ele ("Pele: ...")
  function semRotulo(s) {
    return limpar(s).replace(/^(estado geral|geral|neurol[óo]gico|neuro|acv|cardiovascular|ar|respirat[óo]rio|abdome|oroscopia|otoscopia|cadeias cervicais|pele|mmii|membros inferiores|via a[ée]rea|mucosas|perfus[ãa]o)\s*:\s*/i, '')
      .replace(/^(pele|abdome)\s+/i, '').replace(/^./, function (x) { return x.toUpperCase(); });
  }

  // Junta frases e guarda as que ainda precisam de confirmação
  function Texto() {
    this.partes = [];
    this.pendentes = [];
  }
  Texto.prototype.por = function (s, motivo) {
    s = frase(s);
    if (!s) return this;
    this.partes.push(s);
    if (motivo) this.pendentes.push({ trecho: s, motivo: motivo });
    return this;
  };
  Texto.prototype.texto = function () { return this.partes.join(' '); };

  // ---------- dados de cada hipótese ----------
  var HIP = {
    anafilaxia: { nome: 'Anafilaxia', cid: 'T78.2', destino: 'observacao', dd: 'urticária aguda, angioedema, crise de asma, reação vasovagal' },
    urticaria_aguda: { nome: 'Urticária aguda', cid: 'L50.9', destino: 'alta', dd: 'anafilaxia, farmacodermia, reação local a picada' },
    angioedema_histaminergico: { nome: 'Angioedema histaminérgico', cid: 'T78.3', destino: 'alta', dd: 'anafilaxia, angioedema por bradicinina' },
    angioedema_bradicinina: { nome: 'Angioedema por bradicinina', cid: 'T78.3', destino: 'observacao', dd: 'angioedema histaminérgico, anafilaxia' },
    farmacodermia_grave: { nome: 'Farmacodermia grave', cid: 'L27.0', destino: 'transferencia', dd: 'exantema medicamentoso simples, urticária aguda, exantema infeccioso' },
    reacao_local_picada: { nome: 'Reação local a picada de inseto', cid: 'T63.4', destino: 'alta', dd: 'celulite, anafilaxia, urticária aguda' },
    crise_asma: { nome: 'Crise de asma', cid: 'J45.9', destino: 'observacao', dd: 'anafilaxia com broncoespasmo' },
    vasovagal: { nome: 'Reação vasovagal', cid: 'R55', destino: 'alta', dd: 'anafilaxia, síncope cardíaca' },
    purpura_febril: { nome: 'Púrpura febril: suspeita de doença meningocócica ou sepse', cid: 'A39.2 (a confirmar)', destino: 'transferencia', dd: 'sepse de outro foco, vasculite, farmacodermia' }
  };
  function hipotese(id) {
    if (!id) return null;
    var h = porId(queixa().hipoteses, id) || {}, f = HIP[id] || {};
    var cid = limpar(h.cid || f.cid), codigos = cid.match(/[A-Z]\d{2}(?:\.\d)?/g) || [];
    // Com mais de um código no conteúdo, o documento usa o primeiro e pede conferência
    return { id: id, nome: limpar(h.nome || f.nome || id), cid: codigos[0] || VAZIO, cidOpcoes: codigos.length > 1 || /confirmar/i.test(cid) ? cid : '', dd: f.dd || '' };
  }
  function temRedflag(c) { return lista(obj(c).redflags).length > 0; }

  // ---------- paciente e momentos do atendimento ----------
  function porSexo(ctx, m, f, semSexo) {
    var s = parte(ctx, 'pac').sexo;
    return s === 'F' ? f : s === 'M' ? m : semSexo;
  }
  // Gestante com 20 semanas ou mais, ou sem idade gestacional: lado esquerdo, para não comprimir a veia cava
  function ladoEsquerdo(ctx) {
    var p = parte(ctx, 'pac'), ig = num(p.igSemanas);
    return p.gestante === true && p.sexo !== 'M' && (ig === null || ig >= 20);
  }
  function medidas(ctx) { return lista(obj(ctx).medidas).filter(function (m) { return m && typeof m === 'object'; }); }
  // Contextos do atendimento, um por avaliação: os anteriores e o atual
  function momentos(ctx) {
    return medidas(ctx).map(function (m) {
      return Object.assign({}, obj(ctx), { sv: Object.assign({}, obj(m.sv), { pasHabitual: num(obj(m.sv).pasHabitual) === null ? parte(ctx, 'sv').pasHabitual : m.sv.pasHabitual }), e: obj(m.e), r: m.r || parte(ctx, 'r') });
    }).concat([obj(ctx)]);
  }
  // Hora da primeira avaliação anterior em que a resposta foi "sim"; '' se não houve
  function simAntes(ctx, id) {
    var m = medidas(ctx).filter(function (x) { return obj(x.r)[id] === 'sim'; })[0];
    return m ? limpar(m.hora) || VAZIO : '';
  }
  function houveSim(ctx, id) { return resposta(ctx, id) === 'sim' || !!simAntes(ctx, id); }
  // Regra da queixa (critério ou red flag) verdadeira agora ou em avaliação anterior
  function regraVale(ctx, grupo, id) {
    var x = porId(queixa()[grupo], id);
    return !!x && momentos(ctx).some(function (y) { return !!chamar(x.quando, y); });
  }
  function temPurpura(ctx) { return regraVale(ctx, 'redflags', 'rf_purpura'); }
  function temDress(ctx) { return passoVale(ctx, 'farmacodermia_grave', 'dress_exames'); }
  // DRESS sem ferida em mucosa nem pele solta
  function soDress(ctx) {
    return temDress(ctx) && !houveSim(ctx, 'febre_bolhas_mucosa') && achadoPior(ctx, 'nikolsky') !== 'alterado' && achadoPior(ctx, 'mucosas') !== 'alterado';
  }
  function alteradoAntes(ctx, id) { return medidas(ctx).some(function (m) { return obj(m.e)[id] === 'alterado'; }); }
  function achadoPior(ctx, id) { return alteradoAntes(ctx, id) ? 'alterado' : achado(ctx, id); }
  function houveHipotensao(ctx) { return momentos(ctx).some(function (x) { return sinais(x).hipotenso; }); }

  // Critério de anafilaxia com todos os sinais de reflexo vagal (a regra é do passo "vagal_deitar" da queixa)
  function quadroVagal(ctx, hip) {
    if (hip !== 'anafilaxia' || recebeuAdrenalina(ctx)) return false;
    return passoVale(ctx, hip, 'vagal_deitar') || vagalResolvido(ctx, hip);
  }
  function vagalResolvido(ctx, hip) { return passoVale(ctx, hip, 'vagal_resolvido'); }
  function adrenalinaPrevia(ctx, hip) { return hip === 'anafilaxia' && resposta(ctx, 'ja_usou_adrenalina') === 'sim'; }
  function semGravidadeAgora(ctx, hip) { return adrenalinaPrevia(ctx, hip) && passoVale(ctx, hip, 'nao_repetir_adrenalina'); }

  // Hipótese como sai nos documentos
  function hipoteseDoc(ctx, id) {
    var h = hipotese(id);
    if (!h) return null;
    if (quadroVagal(ctx, id)) {
      h.nome = (houveHipotensao(ctx) ? 'Hipotensão' : 'Síncope') + ' após procedimento' + (vagalResolvido(ctx, id) ? ', já revertida' : '') + ', com quadro sugestivo de síncope vasovagal; anafilaxia não descartada';
      h.cid = 'R55';
      h.cidOpcoes = 'R55 (síncope) ou T78.2 (anafilaxia)';
      h.dd = 'anafilaxia, arritmia, hipoglicemia';
      h.vagal = true;
    } else if (adrenalinaPrevia(ctx, id)) {
      var pele = resposta(ctx, 'placas_pele') === 'sim' || resposta(ctx, 'prurido') === 'sim' || achado(ctx, 'pele') === 'alterado';
      h.nome = 'Quadro tratado como anafilaxia, com adrenalina antes desta avaliação' + (!semGravidadeAgora(ctx, id) ? '' :
        pele ? ', sem sinais de gravidade no momento' : ', ' + porSexo(ctx, 'assintomático', 'assintomática', 'assintomático(a)') + ' no momento');
      h.previa = true;
    } else if (id === 'farmacodermia_grave' && soDress(ctx)) {
      h.nome = 'Suspeita de DRESS (reação a medicamento, com febre)';
      h.cid = 'L27.0';
      h.cidOpcoes = 'L27.0 (erupção por medicamento); não confirmado para DRESS';
    }
    return h;
  }

  // Adrenalina neste episódio: resposta do paciente ou passo marcado como feito
  function ehAdrenalina(f) {
    f = typeof f === 'string' ? { texto: f } : obj(f);
    if (typeof f.adrenalina === 'boolean') return f.adrenalina || /^adrenalina_/.test(String(f.id || ''));
    if (/^adrenalina_/.test(String(f.id || ''))) return true;
    return !f.id && /adrenalina (im|ev)\b/i.test(String(f.texto || ''));
  }
  function recebeuAdrenalina(ctx) {
    return resposta(ctx, 'ja_usou_adrenalina') === 'sim' || lista(obj(ctx).feitos).some(ehAdrenalina);
  }

  var NOMES = {
    pas: 'pressão arterial', fc: 'frequência cardíaca', fr: 'frequência respiratória', spo2: 'saturação',
    pele: 'exame da pele', ausculta_pulmonar: 'ausculta pulmonar', via_aerea: 'exame da via aérea'
  };
  function nomeDado(id) { return NOMES[id] || obj(FRASES[id]).rotulo || limpar(id).replace(/_/g, ' '); }

  // Fonte única do destino: destino(ctx, id) da queixa. O cálculo daqui é só reserva, se ela faltar ou falhar.
  function verDestino(ctx, id, c) {
    var q = queixa(), r = null;
    try { r = typeof q.destino === 'function' ? q.destino(ctx, id) : null; } catch (e) { r = null; }
    r = obj(r);
    var d = r.destino, faltam = lista(r.faltam);
    if (['alta', 'observacao', 'transferencia', 'a_definir'].indexOf(d) < 0) {
      d = id ? obj(obj(q.condutas)[id]).destino || obj(HIP[id]).destino || 'a_definir' : 'a_definir';
      var s = sinais(ctx);
      faltam = ['pas', 'fc', 'fr', 'spo2'].filter(function (k) { return s[k] === null; })
        .concat(SEM_PRESUMIR.filter(function (k) { return !resposta(ctx, k); }))
        .concat(['pele', 'ausculta_pulmonar', 'via_aerea'].filter(function (k) { return !achado(ctx, k); }));
      if (d === 'alta' && temRedflag(c)) d = 'observacao';
      if (d === 'alta' && faltam.length) d = 'a_definir';
    }
    // Quem recebeu adrenalina não sai com texto de alta antes da observação
    if (d === 'alta' && recebeuAdrenalina(ctx)) d = 'observacao';
    return { destino: d, texto: limpar(r.texto), faltam: faltam.map(nomeDado), motivos: lista(r.motivos).map(limpar).filter(Boolean) };
  }

  // ---------- S ----------
  var FRASES = {
    placas_pele: { rotulo: 'placas na pele', sim: 'Refere placas eritematosas e elevadas na pele', nao: 'Nega placas na pele' },
    prurido: { rotulo: 'prurido', sim: 'Refere prurido', nao: 'Nega prurido' },
    inchaco_face: { rotulo: 'inchaço de face', sim: 'Refere edema de face, lábios ou língua', nao: 'Nega edema de face, lábios ou língua' },
    dispneia: { rotulo: 'dispneia', sim: 'Refere dispneia', nao: 'Nega dispneia' },
    voz_garganta: { rotulo: 'alteração da voz, estridor ou dor ao engolir', sim: 'Refere alteração da voz, estridor ou dor ao engolir', nao: 'Nega alteração da voz, estridor ou dor ao engolir' },
    sincope: { rotulo: 'síncope', sim: 'Refere síncope ou quase síncope', nao: 'Nega síncope' },
    vomito_colica: { rotulo: 'vômitos ou cólica abdominal', sim: 'Refere vômitos ou cólica abdominal', nao: 'Nega vômitos ou cólica abdominal' },
    febre_bolhas_mucosa: { rotulo: 'bolhas ou feridas em mucosas', sim: 'Refere bolhas ou feridas em mucosas', nao: 'Nega bolhas ou feridas em mucosas' },
    gatilho_alimento: { rotulo: 'alimento suspeito', sim: 'Relaciona o início à ingestão de alimento', nao: 'Nega relação com alimento' },
    gatilho_medicamento: { rotulo: 'medicamento suspeito', sim: 'Relaciona o início ao uso de medicamento', nao: 'Nega relação com medicamento' },
    gatilho_picada: { rotulo: 'picada', sim: 'Relaciona o início a picada de inseto', nao: 'Nega picada de inseto' },
    ja_usou_adrenalina: { rotulo: 'uso prévio de adrenalina', sim: 'Já recebeu adrenalina neste episódio', nao: 'Não recebeu adrenalina antes da avaliação' }
  };
  var ORDEM = ['placas_pele', 'prurido', 'inchaco_face', 'dispneia', 'voz_garganta', 'sincope', 'vomito_colica',
    'febre_bolhas_mucosa', 'gatilho_alimento', 'gatilho_medicamento', 'gatilho_picada', 'ja_usou_adrenalina'];

  // Essenciais de gravidade: sem resposta, saem sempre como "não informado", nunca como negativa
  var SEM_PRESUMIR = ['dispneia', 'voz_garganta', 'sincope'];

  // Quadro típico. O que não está aqui não é presumido e sai como "não informado".
  var TIPICO = {
    anafilaxia: { placas_pele: 'sim', prurido: 'sim', febre_bolhas_mucosa: 'nao' },
    urticaria_aguda: { placas_pele: 'sim', prurido: 'sim', inchaco_face: 'nao', vomito_colica: 'nao', febre_bolhas_mucosa: 'nao' },
    angioedema_histaminergico: { inchaco_face: 'sim', vomito_colica: 'nao', febre_bolhas_mucosa: 'nao' },
    angioedema_bradicinina: { placas_pele: 'nao', prurido: 'nao', inchaco_face: 'sim', febre_bolhas_mucosa: 'nao' },
    farmacodermia_grave: { febre_bolhas_mucosa: 'sim' },
    reacao_local_picada: { placas_pele: 'nao', inchaco_face: 'nao', vomito_colica: 'nao', febre_bolhas_mucosa: 'nao', gatilho_picada: 'sim' },
    crise_asma: { placas_pele: 'nao', prurido: 'nao', inchaco_face: 'nao', vomito_colica: 'nao', febre_bolhas_mucosa: 'nao' },
    vasovagal: { placas_pele: 'nao', prurido: 'nao', inchaco_face: 'nao', febre_bolhas_mucosa: 'nao' }
  };

  function resposta(ctx, id) {
    var v = parte(ctx, 'r')[id];
    return v === 'sim' || v === 'nao' ? v : null;
  }
  function achado(ctx, id) {
    var v = parte(ctx, 'e')[id];
    return v === 'normal' || v === 'alterado' ? v : null;
  }
  function sinais(ctx) {
    var s = parte(ctx, 'sv'), o = {};
    ['pas', 'pad', 'fc', 'fr', 'spo2', 'tax', 'glasgow', 'hgt'].forEach(function (k) { o[k] = num(s[k]); });
    o.pasHabitual = num(s.pasHabitual);
    o.hipotenso = o.pas !== null && (o.pas < 90 || (o.pasHabitual !== null && o.pasHabitual > 0 && o.pas < 0.7 * o.pasHabitual));
    o.respiratorio = (o.spo2 !== null && o.spo2 < 94) || (o.fr !== null && o.fr > 20);
    o.rebaixado = o.glasgow !== null && o.glasgow < 15;
    o.febril = o.tax !== null && o.tax >= 37.8;
    return o;
  }

  // Resposta típica, só se nada marcado a contradiz
  function tipica(ctx, hip, id) {
    var t = obj(TIPICO[hip])[id] || null;
    if (!t || SEM_PRESUMIR.indexOf(id) >= 0) return null;
    if (t === 'nao' && simAntes(ctx, id)) return null;
    if (id === 'febre_bolhas_mucosa' && t === 'sim' && temDress(ctx)) return null;
    var pele = achadoPior(ctx, 'pele'), via = achadoPior(ctx, 'via_aerea');
    if (id === 'placas_pele' && ((pele === 'normal' && t === 'sim') || (pele === 'alterado' && t === 'nao'))) return null;
    if (id === 'prurido' && t === 'sim' && resposta(ctx, 'placas_pele') === 'nao') return null;
    if (id === 'prurido' && t === 'nao' && resposta(ctx, 'placas_pele') === 'sim') return null;
    if (id === 'inchaco_face' && t === 'nao' && via === 'alterado') return null;
    if (id === 'vomito_colica' && t === 'nao' && achadoPior(ctx, 'abdome') === 'alterado') return null;
    if (id === 'febre_bolhas_mucosa') {
      if (t === 'nao' && (momentos(ctx).some(function (x) { return sinais(x).febril; }) || achadoPior(ctx, 'mucosas') === 'alterado')) return null;
      if (t === 'sim' && achado(ctx, 'mucosas') === 'normal') return null;
    }
    if (id.indexOf('gatilho_') === 0) {
      var outro = ['gatilho_alimento', 'gatilho_medicamento', 'gatilho_picada'].some(function (g) {
        return g !== id && resposta(ctx, g) === 'sim';
      });
      if (outro) return null;
    }
    return t;
  }

  function fraseResposta(id, v) {
    var q = obj(porId(queixa().perguntas, id));
    return limpar(obj(q[v]).soap) || obj(FRASES[id])[v] || '';
  }

  function identificacao(ctx) {
    var p = parte(ctx, 'pac'), idade = num(p.idade), sexo = p.sexo;
    var t = 'Paciente';
    if (sexo === 'F') t += ' do sexo feminino';
    if (sexo === 'M') t += ' do sexo masculino';
    t += ', ' + (idade === null ? VAZIO : br(idade)) + ' anos';
    if (p.gestante === true && sexo !== 'M') t += ', gestante' + (num(p.igSemanas) !== null ? ' de ' + br(num(p.igSemanas)) + ' semanas' : '');
    if (p.amamentando === true && sexo !== 'M') t += ', em amamentação';
    return t;
  }

  // Dados do episódio, que não são comorbidade, evento prévio nem remédio de uso contínuo
  var DO_EPISODIO = {
    aine_recente: 'Uso de AINE ou AAS nas últimas 24 horas',
    absorcao_prolongada: 'Medicamento suspeito é de liberação prolongada',
    acesso_dificil: 'Retorno ao serviço dificultado (noite, sem companhia ou longe de socorro)'
  };
  function contexto(ctx, grupo) {
    var c = parte(ctx, 'c');
    return lista(queixa().contexto).filter(function (x) {
      return x && c[x.id] === true && x.grupo === grupo && x.id !== 'alergia_conhecida' && !DO_EPISODIO[x.id];
    }).map(function (x) { return limpar(x.rotulo); }).filter(Boolean);
  }
  // Pergunta que não se aplica a este paciente não entra como falta nem como negativa
  function aplicavel(ctx, q) {
    if (!q || typeof q.se !== 'function') return true;
    try { return !!q.se(ctx); } catch (e) { return true; }
  }

  function tempoInicio(ctx) {
    var t = limpar(obj(porId(queixa().tempos, obj(ctx).tempo)).rotulo);
    return t.charAt(0).toLowerCase() + t.slice(1);
  }

  // Sintomas que podem mudar entre uma avaliação e outra
  var SINTOMAS = {
    placas_pele: 'placas na pele', prurido: 'prurido', inchaco_face: 'edema de face, lábios ou língua', edema_lingua: 'edema de língua ou de cavidade oral',
    dispneia: 'dispneia', voz_garganta: 'alteração da voz, estridor ou dor ao engolir', aperto_garganta: 'aperto na garganta',
    sincope: 'síncope ou pré-síncope', vomito_colica: 'vômitos ou cólica abdominal', febre_bolhas_mucosa: 'bolhas ou feridas em mucosas'
  };
  // Negou agora, mas tinha referido antes: a história guarda os dois momentos
  function fraseHistoria(ctx, id, r) {
    var t = fraseResposta(id, r), hora = r === 'nao' && SINTOMAS[id] ? simAntes(ctx, id) : '';
    return hora ? t.replace(/[.\s]+$/, '') + ' no momento; sintoma presente na avaliação das ' + hora : t;
  }
  var CONSULTA = { purpura_febril: 'manchas na pele', farmacodermia_grave: 'suspeita de reação a medicamento' };

  // confirmado = true: só o que foi marcado, sem texto típico (encaminhamento)
  function historia(ctx, hip, confirmado) {
    var T = new Texto(), falta = [];
    var tempo = tempoInicio(ctx);
    T.por(identificacao(ctx) + ', procura atendimento por ' + (CONSULTA[hip] || 'suspeita de reação alérgica'));
    if (tempo) T.por('Tempo de início: ' + tempo);
    else T.por('Tempo de início: ' + VAZIO, 'Completar o tempo de início');

    ORDEM.forEach(function (id) {
      var r = resposta(ctx, id);
      if (r) { T.por(fraseHistoria(ctx, id, r)); return; }
      if (confirmado || !aplicavel(ctx, porId(queixa().perguntas, id))) return;
      var t = tipica(ctx, hip, id);
      if (t) T.por(FRASES[id][t], 'Quadro típico, ainda não perguntado');
      else falta.push(FRASES[id].rotulo);
    });
    lista(queixa().perguntas).forEach(function (q) {
      if (!q || ORDEM.indexOf(q.id) >= 0) return;
      var r = resposta(ctx, q.id);
      if (r) T.por(fraseHistoria(ctx, q.id, r));
      else if (!confirmado && q.essencial && aplicavel(ctx, q)) {
        var tx = limpar(q.texto).replace(/\?$/, '');
        falta.push('se ' + tx.charAt(0).toLowerCase() + tx.slice(1));
      }
    });
    Object.keys(DO_EPISODIO).forEach(function (id) { if (parte(ctx, 'c')[id] === true) T.por(DO_EPISODIO[id]); });
    if (falta.length) T.por('Não informado: ' + falta.join(', '), 'Perguntar ou apagar');

    [['Comorbidades', 'comorbidade'], ['Eventos prévios', 'evento'], ['Medicações em uso', 'remedio']].forEach(function (g) {
      var l = contexto(ctx, g[1]);
      if (l.length) T.por(g[0] + ': ' + l.join(', '));
      else if (!confirmado) T.por(g[0] + ': ' + VAZIO, 'Nada marcado. Ausência de marcação não é negativa');
    });
    if (parte(ctx, 'c').alergia_conhecida === true) T.por('Alergias: conhecida a ' + VAZIO, 'Escrever a substância');
    else if (!confirmado) T.por('Alergias: ' + VAZIO, 'Perguntar alergias');
    return T;
  }

  // ---------- O ----------
  var SISTEMAS = [
    { rotulo: 'Estado geral', ids: ['estado_geral'], re: /geral/i },
    { rotulo: 'Neurológico', ids: ['neurologico'], re: /neuro/i },
    { rotulo: 'ACV', ids: ['ausculta_cardiaca', 'perfusao'], re: /card|acv|circula|perfus|hemodin/i },
    { rotulo: 'AR', ids: ['ausculta_pulmonar'], re: /pulm|respirat|^ar$/i },
    { rotulo: 'Abdome', ids: ['abdome'], re: /abd|gastro|digest/i },
    { rotulo: 'Oroscopia e via aérea', ids: ['via_aerea', 'mucosas'], re: /oro|via a|mucos|boca|garganta/i },
    { rotulo: 'Otoscopia', ids: ['otoscopia'], re: /oto|ouvido/i },
    { rotulo: 'Cadeias cervicais', ids: ['cadeias_cervicais'], re: /cervic|linf|pesco/i },
    { rotulo: 'Pele', ids: ['pele', 'pele_local'], re: /pele|cut|derm/i },
    { rotulo: 'MMII', ids: ['mmii'], re: /mmii|membro|extrem/i }
  ];
  function normalDe(id) { return obj(obj(RR.documentos.base).exameNormal)[id] || VAZIO; }

  // Achado típico do que não foi examinado. null = não presumir
  function exameTipico(ctx, hip, id) {
    var s = sinais(ctx), r = function (k) { return resposta(ctx, k); };
    var normal = normalDe(id);
    if (hip === 'purpura_febril' && ['estado_geral', 'neurologico', 'perfusao', 'mucosas', 'pele'].indexOf(id) >= 0) return null;
    // Depois de uma reavaliação, o que não foi reexaminado e define gravidade fica em branco
    if (medidas(ctx).length && ['estado_geral', 'neurologico', 'perfusao', 'ausculta_pulmonar', 'via_aerea', 'mucosas', 'pele'].indexOf(id) >= 0) return null;
    switch (id) {
      case 'estado_geral':
        return hip === 'anafilaxia' || hip === 'farmacodermia_grave' || s.hipotenso || s.respiratorio || s.rebaixado || s.febril ? null : normal;
      case 'neurologico':
        return s.rebaixado ? null : normal;
      case 'perfusao':
        return hip === 'anafilaxia' || s.hipotenso || (r('sincope') === 'sim' && hip !== 'vasovagal') ? null : normal;
      case 'ausculta_pulmonar':
        if (hip === 'crise_asma') return r('dispneia') === 'nao' ? null : 'Murmúrio vesicular presente, com sibilos expiratórios difusos';
        return hip === 'anafilaxia' || s.respiratorio || r('dispneia') === 'sim' ? null : normal;
      case 'abdome':
        return r('vomito_colica') === 'sim' ? null : normal;
      case 'via_aerea':
        return hip === 'anafilaxia' || hip === 'angioedema_bradicinina' || hip === 'angioedema_histaminergico' ||
          ['inchaco_face', 'edema_lingua', 'voz_garganta', 'aperto_garganta', 'picada_boca'].some(function (k) { return r(k) === 'sim'; }) ? null : normal;
      case 'mucosas':
        return hip === 'farmacodermia_grave' || r('febre_bolhas_mucosa') === 'sim' ? null : normal;
      case 'pele':
        if (hip === 'farmacodermia_grave' || r('febre_bolhas_mucosa') === 'sim') return null;
        if (r('placas_longe') === 'nao') return 'Eritema e edema no local da picada, em ' + VAZIO + ', sem secreção ou flutuação';
        if (r('placas_pele') === 'sim') return 'Placas eritematosas e elevadas em ' + VAZIO + ', sem bolhas ou descolamento';
        if ((hip === 'anafilaxia' || hip === 'urticaria_aguda') && r('placas_pele') !== 'nao') return 'Placas eritematosas e elevadas em ' + VAZIO + ', sem bolhas ou descolamento';
        if (hip === 'reacao_local_picada' && r('gatilho_picada') !== 'nao') return 'Eritema e edema no local da picada, em ' + VAZIO + ', sem secreção ou flutuação';
        if (r('gatilho_picada') === 'sim') return null;
        if (hip === 'angioedema_histaminergico' || hip === 'angioedema_bradicinina') {
          return r('inchaco_face') === 'nao' ? null : 'Edema em ' + VAZIO + (r('placas_pele') === 'nao' || hip === 'angioedema_bradicinina' ? ', sem placas urticariformes' : '');
        }
        return r('inchaco_face') === 'sim' ? null : normal;
      default:
        return normal;
    }
  }

  function linhaSinais(ctx) {
    var s = sinais(ctx), peso = num(parte(ctx, 'pac').peso);
    var v = function (x) { return x === null ? VAZIO : br(x); };
    return 'Sinais vitais: PA ' + v(s.pas) + ' x ' + v(s.pad) + ' mmHg' + (s.pasHabitual !== null ? ' (PAS habitual ' + v(s.pasHabitual) + ')' : '') + ', FC ' + v(s.fc) + ' bpm, FR ' + v(s.fr) +
      ' irpm, SpO2 ' + v(s.spo2) + '%, temperatura ' + v(s.tax) + ' °C, Glasgow ' + v(s.glasgow) +
      ', glicemia capilar ' + v(s.hgt) + ' mg/dL, peso ' + v(peso) + ' kg';
  }

  // Avaliação anterior em uma frase: o que foi medido, o que estava alterado e o sintoma que hoje não está mais marcado
  function avaliacaoAnterior(ctx, m) {
    var s = sinais({ sv: m.sv }), v = [], e = obj(m.e);
    if (s.pas !== null || s.pad !== null) v.push('PA ' + (s.pas === null ? VAZIO : br(s.pas)) + ' x ' + (s.pad === null ? VAZIO : br(s.pad)) + ' mmHg');
    [['fc', 'FC ', ' bpm'], ['fr', 'FR ', ' irpm'], ['spo2', 'SpO2 ', '%'], ['tax', 'temperatura ', ' °C'], ['glasgow', 'Glasgow ', ''], ['hgt', 'glicemia capilar ', ' mg/dL']].forEach(function (x) {
      if (s[x[0]] !== null) v.push(x[1] + br(s[x[0]]) + x[2]);
    });
    var alt = lista(queixa().exame).filter(function (x) { return x && e[x.id] === 'alterado'; }).map(function (x) {
      return limpar(obj(x.alterado).soap || x.manobra + ' com alteração').replace(/[.;\s]+$/, '');
    });
    var sint = Object.keys(SINTOMAS).filter(function (id) { return obj(m.r)[id] === 'sim' && resposta(ctx, id) !== 'sim'; }).map(function (id) { return SINTOMAS[id]; });
    var texto = [v.join(', '), alt.length ? 'Achados alterados: ' + alt.join('; ') : '', sint.length ? 'Sintomas referidos nessa avaliação: ' + sint.join('; ') : ''].filter(Boolean).join('. ');
    return texto || 'sem dados registrados';
  }

  // Exame normal que briga com a resposta "sim": vale a resposta, e o médico confirma.
  // Com reavaliação registrada não há conflito: o sintoma pode ter resolvido.
  function conflito(ctx, id, texto) {
    if (id !== 'via_aerea' || medidas(ctx).length) return null;
    var tira = [], poe = [];
    if (resposta(ctx, 'edema_lingua') === 'sim') { tira.push('l[íi]ngua'); poe.push('Edema de língua ou de cavidade oral'); }
    if (resposta(ctx, 'voz_garganta') === 'sim') { tira.push('voz', 'deglut', 'estridor'); poe.push('Alteração da voz, estridor ou dor ao engolir'); }
    if (!tira.length) return null;
    var re = new RegExp(tira.join('|'), 'i');
    var resto = limpar(texto).replace(/[.;\s]+$/, '').split(', ').filter(function (p) { return !re.test(p); }).join(', ');
    if (resto) poe.push(resto.charAt(0).toUpperCase() + resto.slice(1));
    return poe.join('. ');
  }

  function exameFisico(ctx, hip, confirmado) {
    var T = new Texto(), conhecidos = [], extras = {};
    SISTEMAS.forEach(function (x) { conhecidos = conhecidos.concat(x.ids); extras[x.rotulo] = []; });
    extras.Outros = [];

    lista(queixa().exame).forEach(function (m) {
      if (!m || conhecidos.indexOf(m.id) >= 0) return;
      var a = achado(ctx, m.id), t = a && semRotulo(obj(m[a]).soap);
      if (!t) return;
      var nomeSistema = limpar(m.sistema);
      var alvo = SISTEMAS.filter(function (x) { return x.re.test(nomeSistema); })[0];
      extras[alvo ? alvo.rotulo : 'Outros'].push({ t: t, alterado: a === 'alterado' });
    });

    // Reavaliação aberta e não preenchida não vira frase no exame
    var anteriores = medidas(ctx).filter(function (m) {
      var v = obj(m.sv), e = obj(m.e);
      return ['pas', 'pad', 'fc', 'fr', 'spo2', 'tax', 'glasgow', 'hgt'].some(function (k) { return num(v[k]) !== null; }) ||
        Object.keys(e).some(function (k) { return e[k] === 'alterado'; });
    }), linha = linhaSinais(ctx);
    anteriores.forEach(function (m, i) {
      T.por((i ? 'Reavaliação' : 'Avaliação inicial') + ' (' + (limpar(m.hora) || VAZIO) + '): ' + avaliacaoAnterior(ctx, m));
    });
    if (anteriores.length) linha = 'Reavaliação (' + (limpar(obj(ctx).hora) || VAZIO) + '): ' + linha.replace(/^Sinais vitais: /, '');
    T.por(linha, /___/.test(linha) && !confirmado ? 'Há sinal vital não medido ou hora em branco' : null);

    SISTEMAS.forEach(function (x) {
      var ex = extras[x.rotulo], feitos = [], presumidos = [], conflitos = [], falta = false;
      var brigou = ex.some(function (e) { return e.alterado; });
      x.ids.forEach(function (id) {
        var a = achado(ctx, id);
        if (a) {
          var m = obj(porId(queixa().exame, id));
          var tx = semRotulo(obj(m[a]).soap) || (a === 'normal' ? normalDe(id) : 'alterado, descrever: ' + VAZIO);
          var cf = a === 'normal' ? conflito(ctx, id, tx) : null;
          if (cf) conflitos.push(cf);
          else if (id === 'pele' && a === 'normal' && resposta(ctx, 'placas_pele') === 'sim' && resposta(ctx, 'placas_longe') !== 'nao' && !medidas(ctx).length) conflitos.push(tx);
          else if (id === 'pele' && a === 'alterado' && resposta(ctx, 'gatilho_picada') === 'sim' && resposta(ctx, 'placas_longe') === 'nao') conflitos.push(tx);
          else feitos.push(tx);
          return;
        }
        if (id === 'pele_local') return;   // sem exame, só aparece se houve picada (abaixo)
        var t = brigou || alteradoAntes(ctx, id) ? null : exameTipico(ctx, hip, id);
        if (t && id === 'pele' && achado(ctx, 'pele_local') && /local da picada/.test(t)) t = null;
        if (t) presumidos.push(t); else falta = true;
      });
      ex.forEach(function (e) { feitos.push(e.t); });
      feitos = feitos.map(function (t) { return t.replace(/[.;\s]+$/, ''); });

      // O rótulo do sistema aparece uma vez só; cada trecho pendente fica em frase própria
      var rotulo = x.rotulo + ': ', usado = false;
      var por = function (t, motivo) { T.por(usado ? t : rotulo + t, motivo); usado = true; };
      if (feitos.length) por(feitos.join('. '));
      conflitos.forEach(function (t) { por(t.replace(/[.;\s]+$/, ''), 'Respostas em conflito: a história e o exame não combinam'); });
      if (confirmado) return;
      // O item "pele" da queixa não registra a lesão em volta da picada
      if (x.rotulo === 'Pele' && !achado(ctx, 'pele_local') && resposta(ctx, 'gatilho_picada') === 'sim' && !/local da picada/.test(presumidos.join(' '))) {
        por('Local da picada: ' + VAZIO, 'Descrever a lesão no local da picada');
      }
      if (presumidos.length) por(presumidos.join('. '), 'Achado típico, ainda não examinado');
      if (falta) por(usado ? 'Restante a descrever: ' + VAZIO + ' (' + x.rotulo + ')' : VAZIO, 'Examinar e descrever');
    });
    if (extras.Outros.length) T.por('Outros achados: ' + extras.Outros.map(function (e) { return e.t.replace(/[.;\s]+$/, ''); }).join('. '));
    return T;
  }

  // ---------- A ----------
  function avaliacao(ctx, c, hip) {
    var T = new Texto(), h = hipoteseDoc(ctx, hip);
    var rank = lista(c.ranking).filter(function (x) { return x && x.id && x.id !== hip && x.pontos > 0; }).slice(0, 3)
      .map(function (x) { return hipotese(x.id).nome; });
    if (h) {
      T.por('Hipótese principal: ' + h.nome + ' (CID ' + h.cid + ')', h.cidOpcoes ? 'Conferir o CID. Opções: ' + h.cidOpcoes : null);
      if (c.criterio && c.criterio.titulo && c.criterio.id !== 'adrenalina_previa') {
        T.por('Critério preenchido' + (c.criterio.agora === false ? ' na avaliação das ' + (limpar(c.criterio.hora) || VAZIO) + ', ausente na atual' : '') + ': ' + c.criterio.titulo);
      }
      T.por('Diagnósticos diferenciais: ' + (rank.length && !h.vagal ? rank.join(', ') : h.dd || VAZIO), 'Conferir os diferenciais');
    } else {
      T.por('Suspeita de reação alérgica, hipótese principal a definir: ' + VAZIO + ' (CID ' + VAZIO + ')', 'Definir a hipótese e o CID');
      T.por('Diagnósticos diferenciais: ' + (rank.length ? rank.join(', ') : VAZIO), 'Conferir os diferenciais');
    }
    var agora = [], antes = [];
    lista(c.redflags).forEach(function (x) {
      var id = typeof x === 'string' ? x : obj(x).id, regra = obj(porId(queixa().redflags, id));
      var t = limpar(typeof x === 'string' ? regra.texto : obj(x).texto).replace(/[.\s]+$/, '');
      if (!t) return;
      // Sinal só da avaliação anterior não sai como atual
      var passado = typeof obj(x).agora === 'boolean' ? !x.agora : medidas(ctx).length > 0 && typeof regra.quando === 'function' && !chamar(regra.quando, ctx);
      if (passado) antes.push(t + (limpar(obj(x).hora) ? ' (' + limpar(x.hora) + ')' : '')); else agora.push(t);
    });
    if (agora.length) T.por('Sinais de alarme presentes: ' + agora.join('; '));
    if (antes.length) T.por('Sinais de alarme em avaliação anterior, ausentes na atual: ' + antes.join('; '));
    return T;
  }

  // ---------- P ----------
  // O passo marcado traz a instrução inteira. No prontuário entra só o que foi feito.
  // Dose que varia ou não foi registrada fica ___ para o médico completar.
  var CURTAS = [
    [/^informe se há bomba/i, ''],
    [/^sem sinais agora/i, 'adrenalina IM deixada pronta, sem aplicação'],
    [/^reflexo vagal já revertido/i, 'pele, voz, ausculta e pressão em pé reavaliadas'],
    [/^antibiótico agora/i, 'antibiótico, nome, via e dose ' + VAZIO],
    [/^acionar a transferência/i, 'transferência de emergência acionada'],
    [/^se houver choque/i, 'acesso venoso e cristaloide EV, volume ' + VAZIO],
    [/^precaução por gotículas/i, 'precaução por gotículas instituída'],
    [/^notificar/i, 'vigilância epidemiológica notificada'],
    [/^alergia grave/i, 'antibiótico alternativo discutido com o hospital de destino'],
    [/^sem sintomas agora/i, 'sem nova dose de adrenalina, por ausência de sinais de gravidade'],
    [/^já recebeu adrenalina/i, 'pressão, SpO2, voz e ausculta reavaliadas após a adrenalina'],
    [/^adrenalina inalatória/i, 'adrenalina inalatória, dose ' + VAZIO],
    [/^afastar anafilaxia/i, 'sinais de anafilaxia pesquisados'],
    [/^afastar o gatilho|^suspender o gatilho/i, 'gatilho suspeito afastado'],
    [/^oxigênio/i, 'oxigênio suplementar, fluxo ' + VAZIO],
    [/^dois acessos/i, 'acesso venoso e cristaloide EV, volume ' + VAZIO],
    [/^mais volume/i, 'cristaloide EV adicional, volume ' + VAZIO],
    [/^salbutamol/i, 'salbutamol inalatório, dose ' + VAZIO],
    [/^ipratrópio/i, 'ipratrópio inalatório, dose ' + VAZIO],
    [/^(anti-histamínico|se for só lábio)/i, 'anti-histamínico VO, nome e dose ' + VAZIO],
    [/^aumentar a dose do anti-histamínico/i, 'anti-histamínico com dose aumentada para ' + VAZIO],
    [/^glucagon/i, 'glucagon EV, dose ' + VAZIO],
    [/^(corticoide|hidrocortisona)/i, 'corticoide, nome, via e dose ' + VAZIO],
    [/^sulfato de magnésio/i, 'sulfato de magnésio EV, dose ' + VAZIO],
    [/^se houver icatibanto/i, 'icatibanto SC, dose ' + VAZIO],
    [/^inibidor de c1/i, 'inibidor de C1 EV, dose ' + VAZIO],
    [/^plasma/i, 'plasma fresco congelado, volume ' + VAZIO],
    [/^ácido tranexâmico/i, 'ácido tranexâmico EV, dose ' + VAZIO],
    [/^reavaliar pa/i, 'sinais vitais, voz e ausculta reavaliados'],
    [/^confirmar que é só pele/i, 'sinais vitais, voz, ausculta e abdome conferidos'],
    [/^confirmar que não há sintoma longe/i, 'sintomas à distância da picada pesquisados'],
    [/^examinar língua/i, 'língua, úvula, voz e deglutição examinadas'],
    [/^rever o mecanismo/i, 'mecanismo do angioedema revisto'],
    [/^via aérea primeiro/i, 'monitorização e material de via aérea à beira do leito'],
    [/^suspender ieca/i, 'IECA ou BRA suspenso'],
    [/^suspender todo medicamento/i, 'medicamentos suspeitos suspensos'],
    [/^estimar a área/i, 'área descolada estimada em ' + VAZIO + '%'],
    [/^cobrir as áreas/i, 'curativo não aderente nas áreas sem pele'],
    [/^analgesia/i, 'analgesia, medicamento e dose ' + VAZIO],
    [/^repor volume/i, 'reposição de volume, ' + VAZIO + ' mL'],
    [/^examinar os olhos/i, 'olhos examinados e avaliação oftalmológica solicitada'],
    [/^suspeita de dress/i, 'exames para DRESS solicitados'],
    [/^compressa fria/i, 'compressa fria e elevação do membro'],
    [/^glicemia capilar e ecg/i, 'glicemia capilar e ECG realizados'],
    [/^procurar placas/i, 'placas, edema e sibilos pesquisados']
  ];
  function fraseCurta(ctx, t) {
    if (/^(deitar|quadro com todos os sinais de reflexo vagal)/i.test(t)) {
      return (ladoEsquerdo(ctx) ? 'decúbito lateral esquerdo' : 'decúbito com pernas elevadas') + (/remed|medir a press/i.test(t) ? ' e pressão medida de novo' : '');
    }
    for (var i = 0; i < CURTAS.length; i++) if (CURTAS[i][0].test(t)) return CURTAS[i][1];
    // Passo sem frase própria: só a primeira oração, sem dose nem explicação
    var s = t.split(/\. | \(|: |; /)[0].replace(/[.\s]+$/, '');
    return s ? s.charAt(0).toLowerCase() + s.slice(1) : '';
  }
  function deOutroCapitulo(o) {
    if (o.queixa) return o.queixa !== ID;
    return !!o.hipotese && !obj(queixa().condutas)[o.hipotese];
  }
  function feitos(ctx) {
    var l = lista(obj(ctx).feitos).map(function (x) {
      var o = obj(x), t = limpar(typeof x === 'string' ? x : o.texto).replace(/[.\s]+$/, ''), hora = limpar(o.hora), id = String(o.id || '');
      if (/^adrenalina_ev/.test(id)) {
        var preparo = /gotejamento/.test(id) ? '1 mcg/mL' : /bomba/.test(id) ? '10 mcg/mL' : VAZIO;
        return 'adrenalina EV em infusão, às ' + (hora || VAZIO) + ' (preparo ' + preparo + ')';
      }
      if (ehAdrenalina(x)) {
        var dose = t.match(/\d+(?:,\d+)? mg IM\b/);
        return 'adrenalina ' + (dose ? dose[0] : 'IM, dose ' + VAZIO) + ', às ' + (hora || VAZIO);
      }
      // Medida feita em outro capítulo (volume, vasopressor): quem lê é o motor
      if (deOutroCapitulo(o) && RR.documentosMotor && typeof RR.documentosMotor.lerFeitos === 'function') {
        var lido = RR.documentosMotor.lerFeitos({ feitos: [o], pac: parte(ctx, 'pac'), sv: parte(ctx, 'sv'), c: parte(ctx, 'c'), r: parte(ctx, 'r'), e: parte(ctx, 'e') }, o.queixa)[0];
        return lido ? lido.texto : '';
      }
      var curta = typeof x === 'string' ? t : fraseCurta(ctx, t);
      return curta && hora ? curta + ', às ' + hora : curta;
    }).filter(Boolean);
    if (resposta(ctx, 'ja_usou_adrenalina') === 'sim') {
      l.unshift('adrenalina antes desta avaliação' + (resposta(ctx, 'duas_doses') === 'sim' ? ', mais de uma dose' : '') + ', dose e horário ' + VAZIO);
    }
    return l;
  }
  // O passo da conduta com este id se aplica a este paciente?
  function passoVale(ctx, hip, id) {
    var p = porId(obj(obj(queixa().condutas)[hip]).passos, id);
    return !!p && typeof p.se === 'function' && chamar(p.se, ctx) === true;
  }
  // Antibiótico da púrpura febril, sempre como plano. Nome e dose vêm da conduta, nunca daqui.
  function antibioticoPurpura(ctx) {
    var id = 'antibiotico_purpura';
    if (lista(obj(ctx).feitos).some(function (f) { return obj(f).id === id; })) return 'antibiótico já iniciado; manter vigilância da pressão, perfusão e consciência';
    var dose = limpar(chamar(obj(porId(obj(obj(queixa().condutas).purpura_febril).passos, id)).dose, ctx)).split(';')[0].replace(/[.\s]+$/, '');
    var alergia = parte(ctx, 'c').alergia_conhecida === true;
    return 'antibiótico imediato, sem esperar exame nem atrasar a transferência' +
      (alergia ? '; há alergia conhecida, conferir a substância antes de escolher' : dose ? ' (' + dose + '), após afastar alergia grave a cefalosporina ou penicilina' : ', após afastar alergia grave a cefalosporina ou penicilina');
  }
  function planoDe(ctx, hip) {
    var l = planoBase(ctx, hip);
    if (hip === 'purpura_febril' && regraVale(ctx, 'criterios', 'purpura_febril_junto')) {
      l.push('Há também critério de anafilaxia: ' + (recebeuAdrenalina(ctx) ? 'reavaliar a resposta à adrenalina já recebida' : 'adrenalina intramuscular primeiro, sem atrasar o antibiótico'));
    } else if (hip && hip !== 'purpura_febril' && temPurpura(ctx)) {
      l.push('Púrpura com febre ou mau estado geral: ' + antibioticoPurpura(ctx));
    }
    // Muitas ferroadas: o risco é também do veneno (rim, músculo, hemólise)
    if (houveSim(ctx, 'muitas_picadas')) {
      if (hip === 'reacao_local_picada') l = ['Plano: observação e hidratação venosa conforme diurese, pelo risco de efeito tóxico do veneno após múltiplas ferroadas', 'Compressa fria e sintomáticos no local'];
      else l = l.concat(['Hidratação venosa conforme diurese, pelo risco de efeito tóxico do veneno após múltiplas ferroadas']);
      l.push('Solicitar hemograma, ureia, creatinina, potássio, CK e exame de urina; acompanhar diurese e cor da urina');
    }
    if (ladoEsquerdo(ctx) && ['urticaria_aguda', 'reacao_local_picada'].indexOf(hip) < 0) l = l.concat(['Solicitar avaliação obstétrica']);
    return l;
  }
  function planoBase(ctx, hip) {
    var recebeu = recebeuAdrenalina(ctx), esquerdo = ladoEsquerdo(ctx);
    var reavaliar = 'Plano: reavaliar a resposta à adrenalina e repetir por via intramuscular se persistir problema de via aérea, respiração ou circulação';
    switch (hip) {
      case 'anafilaxia':
        if (vagalResolvido(ctx, hip) && !recebeu) {
          return ['Plano: sem adrenalina no momento; manter pronta para uso intramuscular se surgir sinal novo',
            'Glicemia capilar e eletrocardiograma', 'Reexaminar pele, voz e ausculta e medir a pressão em pé'];
        }
        if (quadroVagal(ctx, hip)) {
          return ['Plano: ' + (esquerdo ? 'decúbito lateral esquerdo' : 'decúbito com pernas elevadas') + ' e nova medida da pressão, com adrenalina pronta; aplicar por via intramuscular se a hipotensão persistir ou surgir sinal novo',
            'Glicemia capilar e eletrocardiograma', 'Reexaminar pele, voz e ausculta durante a permanência'];
        }
        return [semGravidadeAgora(ctx, hip) ?
          'Plano: não repetir a adrenalina no momento; manter pronta para uso intramuscular se os sintomas voltarem' :
          recebeu ? reavaliar : passoVale(ctx, hip, 'sem_sinais_agora') ?
          'Plano: sem sinais de gravidade no momento; adrenalina IM disponível, aplicar se recorrer' :
          'Plano: adrenalina intramuscular na face anterolateral da coxa como primeira medida',
        (esquerdo ? 'Manter em decúbito lateral esquerdo' : 'Manter em decúbito com pernas elevadas') + ', ou semissentado se a dispneia for o principal, com monitorização',
        'Encaminhar ao alergista depois da resolução'];
      case 'urticaria_aguda':
        return ['Plano: anti-histamínico H1 de segunda geração e afastar o gatilho suspeito', 'Corticoide por curto período só se o quadro for intenso'];
      case 'angioedema_histaminergico':
        return [recebeu ? reavaliar : passoVale(ctx, hip, 'adrenalina_im_angioedema') ?
          'Plano: há sinal além da face, tratar como anafilaxia, com adrenalina intramuscular' :
          'Plano: anti-histamínico H1 de segunda geração e afastar o gatilho suspeito',
        'Reexaminar língua, voz e respiração durante a permanência'
        ].concat(parte(ctx, 'c').ieca_bra === true ? ['Suspender o IECA ou BRA em uso até esclarecer o mecanismo'] : []);
      case 'angioedema_bradicinina':
        return ['Plano: vigiar a via aérea e protegê-la cedo se houver progressão',
          'Na dúvida com anafilaxia, adrenalina IM sem atrasar a via aérea; não esperar resposta a anti-histamínico ou corticoide',
          parte(ctx, 'c').ieca_bra === true ? 'Suspender o IECA ou BRA em uso e definir substituto de outra classe' : 'Verificar uso de IECA ou BRA e suspender se confirmado',
          'Encaminhar para investigação'];
      case 'farmacodermia_grave':
        return ['Plano: suspender o medicamento suspeito e não reexpor; listar os iniciados nas últimas 8 semanas, com datas']
          .concat(temDress(ctx) ? ['Solicitar hemograma com diferencial, transaminases, bilirrubinas, creatinina e exame de urina, pela suspeita de DRESS'] : [])
          .concat(soDress(ctx) ? ['Sintomáticos conforme a queixa; o tratamento principal é a retirada do medicamento'] : ['Proteger a pele e as mucosas, hidratar conforme a avaliação e tratar a dor']);
      case 'purpura_febril':
        return ['Plano: ' + antibioticoPurpura(ctx),
          'Se houver choque, acesso venoso calibroso e cristaloide em bolus, com reavaliação a cada etapa',
          'Precaução por gotículas para o paciente e a equipe',
          'Notificar a vigilância epidemiológica em até 24 h e listar os contatos próximos',
          'Avisar o hospital de destino da suspeita'];
      case 'reacao_local_picada':
        return ['Plano: compressa fria e anti-histamínico H1 de segunda geração se houver prurido', 'Sem indicação de antibiótico na ausência de sinais de infecção'];
      case 'crise_asma':
        return ['Plano: tratar a crise de asma conforme a gravidade e reavaliar a resposta', 'Se surgirem placas, edema ou hipotensão, tratar como anafilaxia'];
      case 'vasovagal':
        return ['Plano: manter em ' + (esquerdo ? 'decúbito lateral esquerdo' : 'decúbito com pernas elevadas') + ' até a recuperação', 'Eletrocardiograma se houve síncope'];
      default:
        return ['Plano: completar a anamnese e o exame e reavaliar', 'Conduta: ' + VAZIO];
    }
  }
  // Do texto explicativo da conduta, só o tempo vai para o prontuário
  function tempoObservacao(ctx, hip) {
    var tempo = obj(obj(obj(queixa().condutas)[hip]).observacao).tempo;
    // Primeiro a conduta da hipótese; depois o texto do destino, que cobre os casos sem hipótese ou com risco extra
    var fontes = [limpar(typeof tempo === 'string' ? tempo : chamar(tempo, ctx)), verDestino(ctx, hip, null).texto];
    for (var i = 0; i < fontes.length; i++) {
      var t = fontes[i];
      var m = t.match(/pelo menos \d+ h|\d+ a \d+ h/i) || t.match(/reavaliar em \d+ h/i) || t.match(/até (ficar em pé|recuperar)[^.]*/i);
      if (m) return m[0].charAt(0).toLowerCase() + m[0].slice(1) + (/^pelo menos/i.test(m[0]) && /resolu/i.test(t) ? ', contadas da resolução dos sintomas' : '');
    }
    return 'até esclarecer o achado que impede a liberação, sem tempo mínimo definido na conduta';
  }
  function fechamento(ctx, c, hip) {
    var v = verDestino(ctx, hip, c), d = v.destino;
    if (d === 'alta') return ['Destino: alta com orientações por escrito', 'Retornar imediatamente se houver falta de ar, inchaço de língua ou garganta, alteração da voz, desmaio, vômitos repetidos, febre, bolhas ou feridas na boca'];
    if (d === 'transferencia') return ['Destino: solicitar transferência para hospital de referência', 'Manter monitorização e reavaliações até a saída'];
    if (d === 'observacao') {
      return ['Destino: observação na unidade. Tempo previsto: ' + tempoObservacao(ctx, hip),
        'Reavaliar sinais vitais, voz e ausculta durante a observação; solicitar transferência se houver piora ou recidiva'];
    }
    return [aDefinir(v)];
  }
  function aDefinir(v) {
    var extra = v.texto && !/^destino a definir/i.test(v.texto) ? v.texto.replace(/[.\s]+$/, '') : '';
    return 'Destino a definir: ' + (v.faltam.length ? 'faltam ' + v.faltam.join(', ') : 'reavaliar') + (extra ? '. ' + extra : '');
  }
  function plano(ctx, c, hip) {
    var T = new Texto(), f = feitos(ctx);
    if (f.length) T.por('Realizado: ' + f.join('; '), /___/.test(f.join(' ')) ? 'Completar dose e horário' : null);
    planoDe(ctx, hip).concat(fechamento(ctx, c, hip)).forEach(function (s) { T.por(s, 'Conduta sugerida, ainda não confirmada'); });
    return T;
  }

  // Menor de 18 anos: conteúdo pediátrico ainda não existe, então não se escreve plano de adulto
  function planoIdade(ctx, c, hip) {
    var P = plano(ctx, c, hip), i = parte(ctx, 'pac').idade;
    if (typeof i !== 'number' || i >= 18) return P;
    var N = new Texto();
    P.partes.forEach(function (s) { if (s.indexOf('Realizado: ') === 0) N.por(s); });
    N.por('Conduta: ' + VAZIO + '.', 'Menor de 18 anos: escrever o plano pela referência pediátrica');
    return N;
  }
  function soap(ctx, conclusao) {
    var c = obj(conclusao), hip = c.principal || null;
    var S = historia(ctx, hip), O = exameFisico(ctx, hip), A = avaliacao(ctx, c, hip), P = planoIdade(ctx, c, hip);
    var labs = resultados(ctx, true);
    if (labs.length) O.por('Exames: ' + labs.join(', '));
    return {
      texto: ['S: ' + S.texto(), 'O: ' + O.texto(), 'A: ' + A.texto(), 'P: ' + P.texto()].join('\n\n'),
      pendentes: S.pendentes.concat(O.pendentes, A.pendentes, P.pendentes)
    };
  }

  // ---------- receita para casa ----------
  /*
    Doses: as que já estavam em app-antigo/01-medicamentos.js, conferidas com as bulas abaixo.
    Todas com conferir: true. Campos extras: "nota" (quando usar) e "atencao" (ajuste que o app não detecta).
  */
  var FONTE = {
    lora: 'Bula loratadina 10 mg, Aché (ano não confirmado): https://www.ache.com.br/wp-content/uploads/application/pdf/loratadina-comprimidos-2.pdf',
    gina: 'GINA 2025, guia resumido: https://ginasthma.org/wp-content/uploads/2025/11/GINA-Summary-Guide-2025-WEB_FINAL-WMS.pdf',
    ceti: 'Bula Zyrtec, GSK, 2025: https://br.gsk.com/media/8272/zyrtec.pdf',
    fexo: 'Bula cloridrato de fexofenadina (ano não confirmado): https://www.drogasil.com.br/bulas/cloridrato-de-fexofenadina',
    pred: 'Bula prednisona profissional, Eurofarma (arquivo de 2016): https://cdn.eurofarma.com.br/wp-content/uploads/2016/09/Bula_Prednisona_Profissional.pdf',
    urt: 'EAACI/GA2LEN/EDF/WAO, urticária, revisão 2013, publicada em 2014: https://corporate.thermofisher.com/diagnostic-education/dam/clinical/documents/EAACI-Guidelines-Urticaria.pdf',
    msd: 'Manual MSD, angioedema (ano não confirmado): https://www.msdmanuals.com/pt/profissional/alergia-e-imunologia/distúrbios-alérgicos-autoimunes-e-outras-reações-de-hipersensibilidade/angioedema',
    picada: 'Practice parameter, insetos, 2016: https://corporate.thermofisher.com/diagnostic-education/dam/clinical/documents/Practice-Parameter-Stinging-Insect.pdf',
    rcuk: 'Whyte AF e cols., resumo da diretriz RCUK 2021, Clin Med 2022: https://pmc.ncbi.nlm.nih.gov/articles/PMC9345203'
  };

  function avisos(ctx, l) {
    if (parte(ctx, 'c').alergia_conhecida === true) l.push('Alergia conhecida: conferir se não é a este remédio.');
    if (resposta(ctx, 'febre_bolhas_mucosa') === 'sim') l.push('Bolha ou ferida em mucosa marcada: afastar farmacodermia grave antes da alta.');
    l = l.filter(Boolean);
    return l.length ? l.join(' ') : null;
  }
  function gestante(ctx) { return parte(ctx, 'pac').gestante === true; }
  function lactante(ctx) { return parte(ctx, 'pac').amamentando === true; }
  var SETE_DIAS = 'Duração de 7 dias: não confirmada nas fontes abertas.';

  function loratadina(marcado, fonte, nota) {
    return {
      id: 'loratadina', nome: 'Loratadina', apresentacao: '10 mg, comprimido', quantidade: '7 comprimidos',
      posologia: 'Tomar 1 comprimido por dia, no mesmo horário, por 7 dias. Não tomar mais de 1 comprimido por dia.',
      conferir: true, marcado: marcado, nota: nota || '',
      atencao: 'Doença do fígado: começar com 10 mg em dias alternados. Doença dos rins: as bulas divergem. Claritin e Aché reduzem para dias alternados; a do profissional (bulas.med.br) não pede ajuste. ' + SETE_DIAS,
      evitarSe: function (ctx) {
        return avisos(ctx, [gestante(ctx) && 'Gestante: a bula recomenda evitar por precaução; a diretriz de urticária de 2014 prefere a loratadina entre as de segunda geração. Decidir com a paciente.',
          lactante(ctx) && 'Amamentando: a bula manda suspender o remédio ou a amamentação; a diretriz EAACI de 2014 aconselha anti-histamínico de segunda geração na lactação. Decidir com a paciente.']);
      },
      fonte: FONTE.lora + ' | Claritin: https://www.drogasil.com.br/bulas/claritin | Bula do profissional: https://www.bulas.med.br/bula/loratadina-comprimido-10-mg-profissional | Gestação e lactação: ' + FONTE.urt + (fonte === FONTE.urt ? '' : ' | ' + fonte)
    };
  }
  function cetirizina(fonte) {
    return {
      id: 'cetirizina', nome: 'Cetirizina', apresentacao: '10 mg, comprimido', quantidade: '7 comprimidos',
      posologia: 'Tomar 1 comprimido por dia, no mesmo horário, por 7 dias. Pode dar sono: se isso acontecer, não dirija.',
      conferir: true, marcado: false, nota: 'Alternativa à loratadina. Não usar as duas juntas.',
      atencao: 'Não usar o comprimido de 10 mg se ClCr abaixo de 50 mL/min. ClCr de 30 a 49: 5 mg por dia. Abaixo de 30: 5 mg em dias alternados. Doença renal terminal ou diálise: contraindicada. ' + SETE_DIAS,
      evitarSe: function (ctx) {
        return avisos(ctx, [gestante(ctx) && 'Gestante: a bula pede cautela e orientação médica.',
          lactante(ctx) && 'Amamentando: passa para o leite e a bula só aceita com orientação médica; a diretriz EAACI de 2014 aconselha anti-histamínico de segunda geração na lactação.']);
      },
      fonte: FONTE.ceti + ' | ' + fonte
    };
  }
  function fexofenadina(fonte) {
    return {
      id: 'fexofenadina', nome: 'Fexofenadina', apresentacao: '180 mg, comprimido', quantidade: '7 comprimidos',
      posologia: 'Tomar 1 comprimido por dia, com água, por 7 dias. Não tomar com suco de fruta. Se usar antiácido, esperar 2 horas.',
      conferir: true, marcado: false, nota: 'Alternativa à loratadina. Não usar as duas juntas.', atencao: SETE_DIAS,
      evitarSe: function (ctx) {
        return avisos(ctx, [(gestante(ctx) || lactante(ctx)) && 'Gestante ou amamentando: a bula informa que não há estudos. Preferir outra opção.']);
      },
      fonte: FONTE.fexo + ' | ' + fonte
    };
  }
  function prednisona(fonte, nota, extra) {
    return {
      id: 'prednisona', nome: 'Prednisona', apresentacao: '20 mg, comprimido', quantidade: '10 comprimidos',
      posologia: 'Tomar 2 comprimidos de uma vez, pela manhã, depois do café, por 5 dias.',
      conferir: true, marcado: false, nota: nota,
      atencao: 'Diabetes, pressão alta, úlcera, glaucoma ou infecção em atividade: pesar o risco. Pode subir a glicose e a pressão.',
      evitarSe: function (ctx) {
        var c = parte(ctx, 'c');
        return avisos(ctx, [
          extra && extra(ctx),
          gestante(ctx) && 'Gestante: só se o benefício superar o risco.',
          lactante(ctx) && 'Amamentando: passa para o leite. Pesar o benefício.',
          c.anticoagulante === true && 'Anticoagulante: a prednisona pode alterar o efeito da varfarina. Controlar o INR.',
          c.aine_recente === true && 'Anti-inflamatório recente: a associação aumenta o risco de úlcera.'
        ]);
      },
      fonte: FONTE.pred + ' | ' + fonte + ' | Esquema de 40 mg por 5 dias: app-antigo/01-medicamentos.js'
    };
  }

  var receita = {
    urticaria_aguda: [
      loratadina(true, FONTE.urt), cetirizina(FONTE.urt), fexofenadina(FONTE.urt),
      prednisona(FONTE.urt, 'Só se o quadro for intenso. A diretriz fala em 20 a 50 mg por dia, por até 10 dias, com evidência fraca.')
    ],
    angioedema_histaminergico: [
      loratadina(true, FONTE.msd), cetirizina(FONTE.msd), fexofenadina(FONTE.msd),
      prednisona(FONTE.msd, 'Só nas reações mais intensas. A fonte cita 30 a 40 mg uma vez ao dia.', function (ctx) {
        return parte(ctx, 'c').ieca_bra === true ? 'Usa IECA ou BRA: se o mecanismo for bradicinina, corticoide e anti-histamínico não resolvem.' : null;
      })
    ],
    reacao_local_picada: [
      loratadina(true, FONTE.picada, 'Se houver coceira.'), cetirizina(FONTE.picada), fexofenadina(FONTE.picada),
      prednisona(FONTE.picada, 'Só na reação local extensa. A fonte não dá dose nem duração e diz que faltam estudos controlados.')
    ],
    anafilaxia: [
      loratadina(true, FONTE.rcuk, 'Só depois da observação e com o quadro resolvido, para a coceira ou as placas que restaram. Não previne nova anafilaxia.'),
      cetirizina(FONTE.rcuk), fexofenadina(FONTE.rcuk),
      prednisona(FONTE.rcuk, 'Não é rotina depois da anafilaxia. Considerar se houve asma mal controlada junto.', function (ctx) {
        return parte(ctx, 'c').asma === true ? null : 'Asma não marcada: sem indicação de rotina.';
      })
    ],
    angioedema_bradicinina: [],
    farmacodermia_grave: [],
    purpura_febril: [],
    crise_asma: [
      prednisona(FONTE.gina, 'Falta a medicação inalatória: esta receita sozinha não trata a asma. Prescrever junto o inalador com corticoide. A GINA cita prednisolona 40 a 50 mg pela manhã, por 5 a 7 dias.', function (ctx) {
        return parte(ctx, 'c').aine_recente === true || resposta(ctx, 'aine_minutos') === 'sim' ?
          'Usou AINE ou AAS: não prescrever anti-inflamatório. Se a asma piorou depois dele, evitar toda a classe.' : null;
      })
    ],
    vasovagal: []
  };

  // Sem alta definida, a receita para casa traz o aviso e o app não a deixa marcada sozinha
  function avisoDestino(ctx, hip, c) {
    var v = verDestino(ctx, hip, c);
    if (v.destino === 'alta') return '';
    if (v.destino === 'transferencia') return 'O destino é transferência: não entregar receita para casa.';
    return 'Para depois da observação: não entregar antes de o médico liberar.' + (v.destino === 'a_definir' ? ' ' + frase(aDefinir(v)) : '');
  }
  Object.keys(receita).forEach(function (hip) {
    receita[hip].forEach(function (item) {
      var proprio = item.evitarSe;
      item.evitarSe = function (ctx) {
        return [avisoDestino(ctx, hip), proprio(ctx)].filter(Boolean).join(' ') || null;
      };
    });
  });

  // ---------- orientações ao paciente ----------
  var ALARME = 'Volte na hora ou ligue 192 se tiver falta de ar, chiado, inchaço na língua ou na garganta, voz diferente, dificuldade para engolir, desmaio, tontura forte ou vômitos repetidos.';
  var PELE_ALARME = 'Volte também se aparecer febre, bolhas, pele que solta, feridas na boca, nos olhos ou nos genitais.';
  var LEVAR = 'Leve a lista dos remédios que você usou nas últimas semanas, com o nome e a data em que começou cada um.';
  var orientacoes = {
    geral: [ALARME, PELE_ALARME],
    urticaria_aguda: [
      'As placas podem sumir de um lugar e aparecer em outro. Isso é esperado.',
      'Evite o alimento ou o remédio que você suspeita ter causado a reação, até ser avaliado.',
      'Evite anti-inflamatórios sem orientação, porque podem piorar as placas.',
      ALARME, PELE_ALARME
    ],
    angioedema_histaminergico: [
      'Evite o alimento ou o remédio suspeito até ser avaliado pelo alergista.',
      'Se você toma remédio para pressão terminado em "pril" (como captopril ou enalapril) ou em "sartana" (como losartana ou valsartana), avise o médico antes de ir embora.',
      ALARME
    ],
    reacao_local_picada: [
      'Coloque compressa fria no local, com um pano entre o gelo e a pele, e evite coçar.',
      'O inchaço no local da picada costuma ser da própria reação e não precisa de antibiótico.',
      'Volte se surgir febre, calafrios, pus ou se a vermelhidão continuar aumentando.',
      ALARME
    ],
    anafilaxia: [
      'Você teve uma reação alérgica grave. Ela pode voltar nas próximas horas ou dias, mesmo sem novo contato com a causa.',
      'Se possível, tenha companhia ao voltar para casa e saiba onde fica o serviço de urgência mais próximo.',
      'Evite totalmente a causa suspeita e avise sobre essa reação em todo atendimento de saúde.',
      'O antialérgico alivia a coceira, mas não trata a anafilaxia. Se os sintomas voltarem, não espere ele fazer efeito.',
      'Marque consulta com o alergista.',
      'No Brasil não há caneta de adrenalina com registro na Anvisa (dezembro de 2026). O acesso é por importação, com receita médica. Converse com o alergista e não compre de vendedor sem autorização.',
      ALARME
    ],
    angioedema_bradicinina: [
      // Bernstein 2017: https://pmc.ncbi.nlm.nih.gov/articles/PMC5389952
      'Não tome remédio para pressão terminado em "pril" (como captopril, enalapril ou ramipril) nem em "sartana" (como losartana ou valsartana), até o médico reavaliar.',
      'O inchaço pode voltar até semanas depois de parar o remédio.',
      'Não fique sem tratamento da pressão: use o substituto indicado pelo médico e meça a pressão na unidade de saúde.',
      'Antialérgico não costuma resolver esse tipo de inchaço. Se ele voltar, procure atendimento em vez de esperar o remédio agir.',
      'Marque a consulta de encaminhamento e avise sobre essa reação em todo atendimento.',
      ALARME
    ],
    farmacodermia_grave: [
      'Não use o remédio suspeito até o médico liberar.',
      LEVAR
    ],
    purpura_febril: [
      'Seu quadro precisa de tratamento no hospital agora.',
      'Use máscara até a equipe do hospital liberar.',
      'Informe à equipe quem mora com você e quem teve contato próximo. Essas pessoas podem precisar de remédio preventivo.'
    ],
    crise_asma: [
      'Se a crise começou depois de anti-inflamatório ou AAS, não use esses remédios de novo e avise em todo atendimento.',
      'Use a medicação da asma como foi orientado e não pare por conta própria.',
      'Volte se a falta de ar piorar, se não conseguir falar frases inteiras ou se o alívio da bombinha durar pouco.',
      ALARME
    ],
    vasovagal: [
      'Se sentir que vai desmaiar, deite e eleve as pernas.',
      'Beba água e levante devagar.',
      'Volte se desmaiar durante esforço, se tiver dor no peito, palpitação ou se os desmaios se repetirem.',
      ALARME
    ]
  };

  // Orientações com a primeira linha conforme o destino
  function orientacoesDe(ctx, conclusao) {
    var c = obj(conclusao), hip = c.principal || null, d = verDestino(ctx, hip, c).destino;
    if (hip === 'purpura_febril' || temPurpura(ctx)) return orientacoes.purpura_febril.slice();
    if (d === 'transferencia') return ['Você vai para um hospital com mais recursos.', LEVAR];

    var vagal = quadroVagal(ctx, hip);
    var l = lista(orientacoes[vagal ? 'vasovagal' : hip] || orientacoes.geral).slice();
    if (vagal) l.unshift('A causa mais provável do desmaio foi um reflexo do corpo ao procedimento, mas a reação alérgica ainda não foi descartada.');
    else if (adrenalinaPrevia(ctx, hip)) l[0] = 'Você recebeu adrenalina por suspeita de reação alérgica grave. Os sintomas podem voltar nas próximas horas ou dias, mesmo sem novo contato com a causa.';
    if (ladoEsquerdo(ctx)) l = l.map(function (t) { return t.replace('deite e eleve as pernas', 'deite do lado esquerdo'); });
    if (houveSim(ctx, 'muitas_picadas')) l.push('Volte se a urina ficar escura ou diminuir, ou se tiver dor muscular forte.');
    // Só fala do antialérgico da receita se ele foi mesmo marcado
    var marcada = lista(obj(ctx).receitaMarcada);
    if (['loratadina', 'cetirizina', 'fexofenadina'].some(function (id) { return marcada.indexOf(id) >= 0; })) {
      l.unshift('Tome o antialérgico todos os dias, pelo tempo da receita.');
    }
    return d === 'alta' ? l : ['Estas orientações são para depois da observação, quando o médico liberar.'].concat(l);
  }

  // ---------- atestado ----------
  var EXTENSO = ['zero', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'onze', 'doze', 'treze', 'quatorze', 'quinze'];
  function atestado(ctx, conclusao, op) {
    op = obj(op);
    var d = num(op.dias), h = hipoteseDoc(ctx, obj(conclusao).principal), base = obj(RR.documentos.base);
    var nome = typeof base.nomePaciente === 'function' ? base.nomePaciente(ctx) : VAZIO;
    var hoje = typeof base.dataHoje === 'function' ? base.dataHoje() : VAZIO;
    var dias = d !== null && d > 0 && d % 1 === 0 ? d + (EXTENSO[d] ? ' (' + EXTENSO[d] + ')' : '') + (d === 1 ? ' dia' : ' dias') : VAZIO + ' dias';
    var t = 'Atesto que ' + nome + ' foi ' + porSexo(ctx, 'atendido', 'atendida', 'atendido(a)') + ' nesta unidade em ' + hoje + ' e necessita de ' + dias +
      ' de afastamento de suas atividades, a partir desta data.';
    if (op.comCid === true) {
      t += '\n\nCID-10: ' + (h ? String(h.cid).split(' ')[0] : VAZIO) + '. Diagnóstico informado a pedido e com a concordância ' + porSexo(ctx, 'do', 'da', 'do(a)') + ' paciente (Resolução CFM 2.381/2024, art. 5º).' +
        '\n\nAssinatura ' + porSexo(ctx, 'do', 'da', 'do(a)') + ' paciente: ______________________________';
    }
    return t;
  }

  // ---------- encaminhamento: só o que foi marcado, sem texto típico ----------
  function encaminhamento(ctx, conclusao, op) {
    op = obj(op);
    var c = obj(conclusao), hip = c.principal || null, h = hipoteseDoc(ctx, hip), d = verDestino(ctx, hip, c).destino, f = feitos(ctx);
    var base = obj(RR.documentos.base), labs = resultados(ctx);
    var para = limpar(op.destino) || (d !== 'transferencia' ? 'Alergia e Imunologia' :
      'Hospital de referência' + (hip === 'purpura_febril' || temPurpura(ctx) ? ' com UTI' : hip === 'farmacodermia_grave' && !soDress(ctx) ? ' com UTI e dermatologia' : ''));
    var purpura = hip === 'purpura_febril' || temPurpura(ctx);
    var motivo = limpar(op.motivo) || (purpura ? 'púrpura com febre ou mau estado geral, com suspeita de doença meningocócica ou sepse; necessita de terapia intensiva e precaução por gotículas' : '') || ({
      anafilaxia: 'investigar a causa, orientar prevenção e plano de emergência',
      angioedema_bradicinina: 'investigar angioedema e definir medicações a evitar',
      farmacodermia_grave: 'suspeita de farmacodermia grave, com necessidade de recursos não disponíveis nesta unidade',
      reacao_local_picada: 'avaliar reação a picada de inseto',
      vasovagal: 'avaliar se houve reação alérgica associada'
    }[hip] || 'investigar a causa da reação alérgica');
    var urgencia = purpura ? 'emergência, transferência imediata' : d === 'transferencia' ? 'imediata, com transferência' :
      hip === 'anafilaxia' || hip === 'angioedema_bradicinina' ? 'prioritária' : h ? 'eletiva' : VAZIO;
    return [
      'Para: ' + para,
      'Hipótese diagnóstica: ' + (h ? h.nome : VAZIO),
      'Paciente ' + porSexo(ctx, 'atendido', 'atendida', 'atendido(a)') + ' nesta unidade em ' + (typeof base.dataHoje === 'function' ? base.dataHoje() : VAZIO) + '.',
      'Resumo do quadro: ' + historia(ctx, hip, true).texto(),
      'Exame físico: ' + exameFisico(ctx, hip, true).texto()
    ].concat(labs.length ? ['Exames: ' + frase(labs.join('; '))] : [], [
      'O que foi feito: ' + (f.length ? frase(f.join('; ')) : VAZIO),
      'Motivo do encaminhamento: ' + frase(motivo),
      'Urgência: ' + frase(urgencia)
    ]).join('\n\n');
  }

  // ---------- exames ----------
  var SIGLAS = {
    hemoglobina: 'Hb', hematocrito: 'Ht', leucocitos: 'Leuco', eosinofilos: 'Eos', plaquetas: 'Plaq', creatinina: 'Cr', ureia: 'Ur',
    sodio: 'Na', potassio: 'K', glicemia: 'Glicemia', tgo: 'TGO', tgp: 'TGP', pcr: 'PCR', troponina: 'Troponina', ck: 'CK'
  };
  // curto = true: sigla e valor, para o SOAP
  function resultados(ctx, curto) {
    var lab = parte(ctx, 'lab'), ref = lista(obj(RR.exames[ID]).interpretar), ordem = Object.keys(SIGLAS);
    var ids = ordem.filter(function (id) { return id in lab; }).concat(Object.keys(lab).filter(function (id) { return !SIGLAS[id]; }));
    return ids.map(function (id) {
      var v = lab[id], x = obj(porId(ref, id));
      if (v === null || v === undefined || v === '' || typeof v === 'object') return '';
      if (typeof v === 'boolean') v = v ? 'alterado' : 'normal';
      if (curto) return (SIGLAS[id] || limpar(x.nome || id)) + ' ' + br(limpar(v));
      return limpar(x.nome || id) + ' ' + br(limpar(v)) + (x.unidade ? ' ' + limpar(x.unidade) : '');
    }).filter(Boolean);
  }
  // O nome no app traz lembretes ao médico ("se houver", "ambulatorial"); no pedido vai só o exame
  function nomeExame(n) {
    n = limpar(n);
    if (/^ecg\b/i.test(n)) return 'ECG de 12 derivações';
    return n.replace(/[,;]?\s*se houver\b[^,;]*$/i, '').replace(/,?\s*(ambulatorial|no plantão|na urticária simples|de rotina)$/i, '');
  }
  function indicacao(ctx, ids) {
    var l = [], pediu = function (re) { return ids.some(function (id) { return re.test(String(id)); }); };
    if (temPurpura(ctx) || pediu(/purpura/)) {
      l.push(momentos(ctx).some(function (x) { return sinais(x).febril; }) ? 'febre e púrpura' : 'púrpura');
    }
    if (houveSim(ctx, 'muitas_picadas')) l.push('múltiplas picadas de inseto');
    if (temDress(ctx) || houveSim(ctx, 'febre_bolhas_mucosa') || pediu(/farmacodermia/)) l.push('suspeita de farmacodermia');
    return l.length ? l.join('; ') : 'suspeita de reação alérgica';
  }
  function pedidoExames(ctx, ids) {
    ids = lista(ids);
    var ref = lista(obj(RR.exames[ID]).pedir), p = parte(ctx, 'pac');
    var linhas = ids.map(function (id) { return nomeExame(obj(porId(ref, id)).nome || id); })
      .filter(function (n, i, todos) { return n && todos.indexOf(n) === i; });
    var tempo = tempoInicio(ctx);
    return 'Solicito:\n' + (linhas.length ? linhas.join('\n') : VAZIO) +
      '\n\nIndicação clínica: ' + indicacao(ctx, ids) + (tempo ? ', início: ' + tempo : '') + '.' +
      (p.gestante === true && p.sexo !== 'M' ? '\nPaciente gestante.' : '');
  }

  // ---------- Central de Leitos: MODELO EVOLUÇÃO CLM ----------
  function clm(ctx, conclusao) {
    var c = obj(conclusao), hip = c.principal || null, h = hipoteseDoc(ctx, hip), pend = [], linhas = [];
    var S = historia(ctx, hip), O = exameFisico(ctx, hip), A = avaliacao(ctx, c, hip), P = planoIdade(ctx, c, hip);
    var f = feitos(ctx), labs = resultados(ctx);
    var morbido = contexto(ctx, 'comorbidade').concat(contexto(ctx, 'evento')), remedios = contexto(ctx, 'remedio');
    if (parte(ctx, 'c').alergia_conhecida === true) morbido.push('alergia conhecida a ' + VAZIO);

    function campo(rotulo, valor, motivo) {
      var l = rotulo + ': ' + (valor || VAZIO);
      linhas.push(l);
      if (motivo && (!valor || /___/.test(valor))) pend.push({ trecho: l, motivo: motivo });
    }
    function bloco(rotulo, T) {
      linhas.push(rotulo + ': ' + T.texto());
      pend = pend.concat(T.pendentes);
    }
    campo('Tempo de permanência na unidade/data internação', '', 'Preencher');
    campo('Tipo de vaga solicitada', '', 'Preencher');
    campo('Tipo de leito solicitado', '', 'Preencher');
    campo('Motivo da inserção na Central de Leitos', h ? h.nome + ' (CID ' + h.cid + '), necessidade: ' + VAZIO : '', 'Completar o recurso necessário');
    campo('Histórico mórbido pregresso/em caso de criança e RN', morbido.join(', '), 'Nada marcado ou incompleto');
    campo('Medicações contínuas', remedios.join(', '), 'Nada marcado');
    campo('Internamento recente/vínculo hospitalar/acompanhamento ambulatorial', '', 'Preencher');
    campo('Medidas terapêuticas instituídas', f.join('; '), 'Só entra o que foi marcado como feito');
    bloco('Anamnese com evolução dos sintomas', S);
    bloco('Exame físico devidamente detalhado', O);
    campo('Exames complementares disponíveis', labs.join('; '), 'Nenhum resultado registrado');
    bloco('Hipóteses diagnósticas', A);
    // O que já foi feito está em "Medidas terapêuticas instituídas"; aqui fica só o plano
    var soPlano = new Texto();
    P.partes.forEach(function (s) {
      if (s.indexOf('Realizado: ') === 0) return;
      soPlano.por(s.replace(/^Plano: /, ''), 'Conduta sugerida, ainda não confirmada');
    });
    bloco('Plano terapêutico', soPlano);
    return { texto: linhas.join('\n'), pendentes: pend };
  }

  RR.documentos[ID] = {
    soap: soap,
    receita: receita,
    orientacoes: orientacoes,
    orientacoesDe: orientacoesDe,
    avisoDestino: function (ctx, conclusao) { return avisoDestino(ctx, obj(conclusao).principal || null, conclusao); },
    atestado: atestado,
    encaminhamento: encaminhamento,
    clm: clm,
    pedidoExames: pedidoExames
  };
})();
