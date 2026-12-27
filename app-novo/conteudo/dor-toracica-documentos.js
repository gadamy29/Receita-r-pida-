window.RR = window.RR || {}; RR.queixas = RR.queixas || {}; RR.exames = RR.exames || {}; RR.documentos = RR.documentos || {};

/*
  Documentos da queixa "dor torácica" (adulto). Só a config; o texto é montado por documentos-motor.js.

  - Nome, CID, frases, destino, escores e dias de atestado vêm de dor-toracica.js, lidos na hora. O que está aqui é reserva.
  - ECG, troponina e radiografia respondidos na conversa saem nos exames, não na história.
  - Dúvida cardíaca em aberto: o texto diz o que falta. Nunca escreve que a causa cardíaca foi excluída.
  - Hora, lado, pressão de cada braço e critério de reperfusão que a tela não registra saem em branco (___), destacados.
  - Receita para casa: só refluxo, parede, zóster, dor inespecífica e pneumonia com alta. Ansiedade e angina estável saem só com orientações.
  - Toda receita está "a conferir". As doses são as de dor-toracica.js ou as já usadas em dor-abdominal-documentos.js e no app antigo.
    Quantidade e dias de analgésico são escolha do app. evitarSe devolve texto quando o item não deve sair marcado.
  - Antimicrobiano em 2 vias, com nome, idade e sexo, validade de 10 dias: RDC Anvisa 471/2021, arts. 6º e 7º.
    https://www.normasbrasil.com.br/norma/resolucao-471-2021_409766.html
    Alterada pela RDC 973/2025, que remete o prazo a instrução normativa. Texto consolidado não conferido.
    https://www.normasbrasil.com.br/norma/resolucao-973-2025_477177.html
*/
(function () {
  'use strict';

  if (!RR.documentosMotor) return;

  var ID = 'dor-toracica', VAZIO = '___';
  var CASA = ['angina_estavel', 'refluxo_espasmo', 'musculoesqueletica', 'herpes_zoster', 'ansiedade', 'inespecifica'];
  var AGUDAS = ['iam_supra', 'disseccao', 'tep', 'pneumotorax', 'rotura_esofago', 'taquiarritmia'];
  function em(v, l) { return l.indexOf(v) >= 0; }
  function emCasa(hip) { return em(hip, CASA); }

  // ---------- leitura do ctx ----------
  function parte(ctx, k) { return (ctx && ctx[k]) || {}; }
  function num(x) {
    if (x === null || x === undefined || x === '') return null;
    var n = Number(String(x).replace(',', '.'));
    return isFinite(n) ? n : null;
  }
  function br(x) { return String(x).replace('.', ','); }
  function tem(ctx, id) { return parte(ctx, 'c')[id] === true; }
  function algum(ctx, ids) { return ids.some(function (id) { return tem(ctx, id); }); }
  function op(ctx, id) { return parte(ctx, 'r')[id] || ''; }
  // Resposta "sim" agora ou em avaliação anterior
  function sim(ctx, id) {
    return op(ctx, id) === 'sim' || ((ctx && ctx.medidas) || []).some(function (m) { return parte(m, 'r')[id] === 'sim'; });
  }
  function sv(ctx, k) { return num(parte(ctx, 'sv')[k]); }
  function idade(ctx) { return num(parte(ctx, 'pac').idade); }
  function idoso(ctx) { var i = idade(ctx); return i !== null && i >= 65; }
  function homem(ctx) { return parte(ctx, 'pac').sexo === 'M'; }
  function gestante(ctx) { return parte(ctx, 'pac').gestante === true && !homem(ctx); }
  function amamenta(ctx) { return parte(ctx, 'pac').amamentando === true && !homem(ctx); }
  function juntar(l) { l = l.filter(Boolean); return l.length ? l.join(' ') : null; }
  function semPonto(s) { return String(s || '').replace(/[.\s]+$/, ''); }
  function ponto(s) { return semPonto(s) + '.'; }

  // ---------- leitura da queixa ----------
  function queixa() { return RR.queixas[ID] || {}; }
  function achar(campo, id) {
    var l = queixa()[campo];
    return (Array.isArray(l) ? l : []).filter(function (x) { return x && x.id === id; })[0] || null;
  }
  function aplica(ctx, id) {
    var p = achar('perguntas', id);
    if (!p) return false;
    try { return typeof p.se !== 'function' || !!p.se(ctx); } catch (e) { return false; }
  }
  function alerta(ctx, id) {
    var f = achar('redflags', id);
    try { return !!(f && f.quando(ctx)); } catch (e) { return false; }
  }
  function escore(nome, ctx) {
    try { return typeof queixa()[nome] === 'function' ? queixa()[nome](ctx) : null; } catch (e) { return null; }
  }
  function ecgLido(ctx) { return em(op(ctx, 'ecg_resultado'), ['normal', 'supra', 'infra_t', 'bre_novo', 'taquiarritmia', 'alterado_antigo']); }
  function temSupra(ctx) { return op(ctx, 'ecg_resultado') === 'supra' || (op(ctx, 'ecg_repetido') === 'mudou' && op(ctx, 'ecg_mudou_supra') === 'sim'); }
  function tropoPositiva(ctx) { return op(ctx, 'troponina_1') === 'positiva' || op(ctx, 'troponina_2') === 'positiva'; }
  function tropoLida(ctx, id) { return em(op(ctx, id), ['negativa', 'positiva']); }

  // ---------- o que ainda falta ----------
  function nomeTropo(ctx, id, nome) {
    if (op(ctx, id) === 'nao_tenho') return nome + ', não disponível nesta unidade';
    return nome;
  }
  function pendencias(ctx, hip) {
    var cardio = [], outras = [], lab = parte(ctx, 'lab');
    if (!ecgLido(ctx)) cardio.push('ECG de 12 derivações');
    if (!em(hip, AGUDAS)) {
      if (ecgLido(ctx) && aplica(ctx, 'ecg_repetido') && !em(op(ctx, 'ecg_repetido'), ['normal', 'mudou'])) cardio.push('ECG repetido');
      if (!tropoPositiva(ctx)) {
        if (aplica(ctx, 'troponina_1') && !tropoLida(ctx, 'troponina_1')) {
          cardio.push(num(lab.troponina) !== null || num(lab.troponina_teste) !== null ? 'interpretar a troponina já registrada' : nomeTropo(ctx, 'troponina_1', 'troponina seriada'));
        } else if (aplica(ctx, 'troponina_2') && !tropoLida(ctx, 'troponina_2')) cardio.push(nomeTropo(ctx, 'troponina_2', 'segunda troponina'));
      }
      if (alerta(ctx, 'rf_heart')) cardio.push('avaliação cardiológica, por HEART de 4 pontos ou mais');
    }
    if (alerta(ctx, 'rf_vd_aberto')) outras.push('V3R e V4R');
    if (alerta(ctx, 'rf_aorta_aberta')) outras.push('pulso e pressão nos dois braços, pela possibilidade de dissecção');
    if (alerta(ctx, 'rf_tep_aberto')) outras.push('investigação de embolia pulmonar (compressão das veias das pernas, D-dímero ou angiotomografia)');
    return { cardio: cardio, outras: outras };
  }
  function frasesPendentes(ctx, hip) {
    var p = pendencias(ctx, hip), l = [];
    if (p.cardio.length) l.push((em(hip, ['iam_supra', 'sca_sem_supra']) ? 'Investigação cardíaca em andamento' : 'Causa cardíaca ainda não excluída') + '. Falta: ' + p.cardio.join('; ') + '.');
    if (p.outras.length) l.push('Também em aberto: ' + p.outras.join('; ') + '.');
    return l;
  }

  // ---------- motivos para evitar cada remédio ----------
  var ALERGIA = 'Alergia conhecida: conferir a substância antes de marcar.';
  function alergia(ctx) { return tem(ctx, 'alergia_conhecida') ? ALERGIA : ''; }
  // Filtros do capítulo abdominal, mais os deste capítulo
  function contraAine(ctx) {
    var l = [];
    function se(cond, t) { if (cond) l.push(t); }
    se(gestante(ctx), 'gestante');
    se(sim(ctx, 'atraso_menstrual') && !homem(ctx) && op(ctx, 'teste_gravidez') !== 'negativo', 'atraso menstrual sem teste de gravidez');
    se(amamenta(ctx), 'amamentação, que pede decisão médica');
    se(tem(ctx, 'drc'), 'doença renal');
    se(tem(ctx, 'rim_unico'), 'rim único');
    se(tem(ctx, 'ulcera_previa'), 'úlcera prévia');
    se(tem(ctx, 'sangramento_ativo') || sim(ctx, 'sangra_agora') || sim(ctx, 'sangramento_digestivo'), 'sangramento');
    se(tem(ctx, 'cardiopatia'), 'doença coronária');
    se(tem(ctx, 'insuf_cardiaca'), 'insuficiência cardíaca');
    se(tem(ctx, 'avc_previo'), 'AVC prévio');
    se(tem(ctx, 'has'), 'hipertensão');
    se(tem(ctx, 'anticoagulante'), 'anticoagulante');
    se(tem(ctx, 'antiagregante'), 'AAS ou clopidogrel');
    se(algum(ctx, ['alergia_aas', 'alergia_aine']) || sim(ctx, 'tem_alergia_aas'), 'alergia a AAS ou anti-inflamatório');
    se(algum(ctx, ['dpoc_asma', 'asma']), 'asma ou DPOC, pelo risco de broncoespasmo');
    se(algum(ctx, ['ieca_bra', 'ieca', 'bra', 'diuretico']), 'IECA, BRA ou diurético, pelo risco para o rim');
    se(algum(ctx, ['litio_metotrexato', 'litio', 'metotrexato']), 'lítio ou metotrexato, que podem se acumular');
    se(algum(ctx, ['isrs', 'antidepressivo']), 'antidepressivo que aumenta o risco de sangramento');
    se(tem(ctx, 'corticoide_cronico'), 'corticoide');
    se(tem(ctx, 'aine_cronico'), 'já usa anti-inflamatório');
    se(tem(ctx, 'betabloqueador'), 'betabloqueador, cujo efeito o anti-inflamatório reduz');
    se(idoso(ctx), '65 anos ou mais');
    return l;
  }
  function evitaAine(ctx) {
    var l = contraAine(ctx);
    return juntar([l.length ? 'Evitar anti-inflamatório: ' + l.join(', ') + '.' : '', alergia(ctx)]);
  }
  function evitaDipirona(ctx) {
    var p = sv(ctx, 'pas');
    return juntar([
      gestante(ctx) ? 'Gestante: a bula contraindica na gravidez.' : '',
      amamenta(ctx) ? 'Amamentando: a bula pede para não amamentar durante o uso e por 48 horas depois.' : '',
      p !== null && p < 100 ? 'Pressão baixa: a dipirona pode baixar mais.' : '',
      algum(ctx, ['g6pd', 'porfiria', 'doenca_medula']) ? 'Deficiência de G6PD, porfiria ou doença da medula óssea: contraindicada.' : '',
      algum(ctx, ['dpoc_asma', 'asma', 'alergia_aas', 'alergia_aine']) || sim(ctx, 'tem_alergia_aas') ? 'Asma ou alergia a AAS: confirmar que nunca teve reação a analgésico antes de marcar.' : '',
      alergia(ctx)
    ]);
  }
  function evitaParacetamol(ctx) {
    return juntar([tem(ctx, 'alcool') ? 'Uso de álcool: risco para o fígado, definir a dose.' : '', alergia(ctx)]);
  }
  function evitaAmoxiclav(ctx) {
    return juntar([alergia(ctx) ? 'Alergia conhecida: se for a penicilina ou cefalosporina, não usar.' : '', tem(ctx, 'drc') ? 'Doença renal: calcular o clearance e ajustar antes.' : '']);
  }
  function evitaAzitro(ctx) {
    return juntar([
      tem(ctx, 'alergia_conhecida') ? 'Marcar só depois de confirmar que a alergia é a penicilina, e não a macrolídeo.' : 'Usar só um antimicrobiano. Alternativa para quem tem alergia a penicilina.',
      algum(ctx, ['cardiopatia', 'insuf_cardiaca', 'fibrilacao_atrial', 'qt_longo']) ? 'Cardiopatia: medir o QT no ECG antes.' : '',
      tem(ctx, 'anticoagulante') ? 'Anticoagulante: com varfarina, o INR pode subir.' : ''
    ]);
  }
  function evitaAciclovir(ctx) {
    var i = idade(ctx);
    return juntar([
      tem(ctx, 'imunossupressao') ? 'Imunossuprimido: discutir antiviral EV com a referência.' : '',
      op(ctx, 'lesao_72h') === 'nao' && i !== null && i < 50 ? 'Mais de 72 horas e menos de 50 anos: rende pouco. O médico decide pela dor e por bolhas novas.' : '',
      tem(ctx, 'drc') || idoso(ctx) ? (tem(ctx, 'drc') ? 'Doença renal' : '65 anos ou mais') + ': conferir a função renal antes. Esquema de ajuste não confirmado.' : '',
      gestante(ctx) ? 'Gestante: decidir com o obstetra.' : '', alergia(ctx)
    ]);
  }

  // ---------- fontes ----------
  var F = {
    dipirona: 'Bula dipirona monoidratada (consulta em 2026): https://www.drogaraia.com.br/bulas/dipirona-monoidratada',
    paracetamol: 'Bula paracetamol 750 mg (consulta em 2026): https://bula.com.br/original/paracetamol-comprimido-750-mg',
    ibuprofeno: 'Bula ibuprofeno 600 mg (consulta em 2026): https://bula.com.br/original/ibuprofeno-comprimido-600-mg',
    omeprazol: 'Bula omeprazol (consulta em 2026): https://www.drogaraia.com.br/bulas/omeprazol',
    maalox: 'Bula Maalox suspensão (consulta em 2026): https://drconsulta.com/conteudo/maalox-suspensao-oral-bula/',
    msdDispepsia: 'Manual MSD, dispepsia, 2026: https://www.msdmanuals.com/pt/profissional/gastroenterologia/sintomas-dos-dist%C3%BArbios-gastrointestinais/dispepsia',
    sbpt: 'SBPT, pneumonia adquirida na comunidade, 2018: https://pmc.ncbi.nlm.nih.gov/articles/PMC6467584',
    zoster: 'Segunda Opinião Formativa, BVS Atenção Primária, herpes-zóster (ano não confirmado): https://aps-repo.bvs.br/aps/qual-o-tratamento-e-que-exames-solicitar-para-pacientes-de-herpes-zoster-2/',
    msdZoster: 'Manual MSD, herpes-zóster (ano não confirmado): https://www.msdmanuals.com/pt/profissional/doenças-infecciosas/herpes-vírus/herpes-zóster',
    antigo: 'Posologia do app antigo, 01-medicamentos.js'
  };
  function fontes() { return Array.prototype.map.call(arguments, function (k) { return F[k]; }).join(' | '); }

  // ---------- receita ----------
  var VOLTE = ' Se a dor não melhorar, piorar ou mudar de jeito, volte ao pronto atendimento em vez de aumentar o remédio.';
  var JA_AINE = 'O anti-inflamatório já está marcado: acrescentar só se a dor pedir.';
  function ate(d) { return d === 1 ? 'por no máximo 1 dia' : 'por até ' + d + ' dias'; }
  // comAine: só sai marcado quando o anti-inflamatório não pode ser usado
  function dipirona(dias, comAine, motivo) {
    return {
      id: 'dipirona', nome: 'Dipirona monoidratada', apresentacao: '1 g, comprimido', quantidade: 4 * dias + ' comprimidos',
      posologia: 'Tomar 1 comprimido a cada 6 horas, só se tiver ' + (motivo || 'dor') + ', ' + ate(dias) + '. Não tomar mais de 4 comprimidos por dia.' + VOLTE,
      conferir: true, marcado: true,
      evitarSe: function (ctx) { return juntar([evitaDipirona(ctx), comAine && !evitaAine(ctx) ? JA_AINE : '']); },
      atencao: 'Perguntar sobre alergia a dipirona, deficiência de G6PD, porfiria e doença da medula óssea: contraindicam.', fonte: fontes('dipirona', 'antigo')
    };
  }
  function paracetamol(dias, comAine, motivo) {
    return {
      id: 'paracetamol', nome: 'Paracetamol', apresentacao: '750 mg, comprimido', quantidade: 4 * dias + ' comprimidos',
      posologia: 'Tomar 1 comprimido a cada 6 horas, só se tiver ' + (motivo || 'dor') + ', ' + ate(dias) + '. Não tomar mais de 4 comprimidos por dia nem junto com outro remédio que tenha paracetamol.' + VOLTE,
      conferir: true, marcado: true,
      evitarSe: function (ctx) {
        return juntar([evitaParacetamol(ctx), comAine && !evitaAine(ctx) ? JA_AINE : !evitaDipirona(ctx) ? 'A dipirona já está marcada: usar só um dos dois.' : '']);
      },
      atencao: 'Em uso de varfarina ou com doença do fígado: a bula pede avaliação médica.', fonte: fontes('paracetamol', 'antigo')
    };
  }

  var receita = {
    musculoesqueletica: [
      {
        id: 'ibuprofeno', nome: 'Ibuprofeno', apresentacao: '600 mg, comprimido', quantidade: '9 comprimidos',
        posologia: 'Tomar 1 comprimido a cada 8 horas, depois de comer, só enquanto tiver dor, por até 3 dias. Não tomar junto com outro anti-inflamatório.' + VOLTE,
        conferir: true, marcado: true, evitarSe: evitaAine,
        atencao: 'Perguntar sobre gravidez, asma ou alergia com AAS, IECA, BRA, diurético, lítio, metotrexato e antidepressivo (ISRS). Não usar com desidratação ou suspeita de dengue.',
        fonte: fontes('ibuprofeno', 'antigo')
      },
      dipirona(3, true), paracetamol(3, true)
    ],
    refluxo_espasmo: [
      {
        id: 'omeprazol', nome: 'Omeprazol', apresentacao: '20 mg, cápsula', quantidade: '28 cápsulas',
        posologia: 'Tomar 1 cápsula pela manhã, em jejum, 30 minutos antes do café, por 28 dias. Engolir inteira, sem abrir nem mastigar.',
        conferir: true, marcado: true,
        evitarSe: function (ctx) {
          return juntar([tem(ctx, 'antiagregante') ? 'Se usa clopidogrel: preferir outro da classe (não confirmado). Se usa só AAS, pode marcar.' : '',
            gestante(ctx) ? 'Gestante: a bula pede decisão médica antes de usar.' : '', alergia(ctx)]);
        },
        atencao: 'O alívio com o remédio não prova que a dor era do esôfago.', fonte: fontes('omeprazol', 'msdDispepsia', 'antigo')
      },
      {
        id: 'antiacido', nome: 'Hidróxido de alumínio + hidróxido de magnésio', apresentacao: 'suspensão oral', quantidade: '1 frasco',
        posologia: 'Tomar 10 mL 1 hora depois das refeições e ao deitar, só se tiver queimação, por até 14 dias. Tomar pelo menos 2 horas longe de outros remédios.',
        conferir: true, marcado: false,
        evitarSe: function (ctx) { return juntar([tem(ctx, 'drc') ? 'Doença renal: evitar alumínio e magnésio.' : '', gestante(ctx) ? 'Gestante: decisão médica.' : '', alergia(ctx)]); },
        nota: 'Opcional, para alívio nos primeiros dias.', atencao: 'A dose é da bula do Maalox: a concentração muda com a marca, conferir.', fonte: fontes('maalox', 'antigo')
      }
    ],
    herpes_zoster: [
      {
        id: 'aciclovir', nome: 'Aciclovir', apresentacao: '400 mg, comprimido', quantidade: '70 comprimidos',
        posologia: 'Tomar 2 comprimidos (800 mg) 5 vezes ao dia, a cada 4 horas, sem precisar acordar de madrugada, por 7 dias. Comece hoje. Beba água ao longo do dia.',
        conferir: true, marcado: true, evitarSe: evitaAciclovir,
        nota: 'O maior ganho é nas primeiras 72 horas das bolhas.', fonte: fontes('zoster', 'msdZoster', 'antigo')
      },
      dipirona(3), paracetamol(3)
    ],
    pneumonia: [
      {
        id: 'amoxiclav', nome: 'Amoxicilina + clavulanato de potássio', apresentacao: '875 mg + 125 mg, comprimido', quantidade: '15 comprimidos',
        posologia: 'Tomar 1 comprimido a cada 8 horas, no início da refeição ou com um lanche, por 5 dias. Tome até o fim, mesmo que melhore antes. Volte em 2 a 3 dias para reavaliação.',
        conferir: true, marcado: true, antimicrobiano: true, vias: 2, evitarSe: evitaAmoxiclav,
        nota: 'Só com alta liberada. Receita em 2 vias, com idade e sexo.',
        atencao: 'As fontes divergem: a SBPT usa de 8 em 8 horas; a bula e o app antigo, de 12 em 12. Não usar se já teve icterícia com este remédio.', fonte: fontes('sbpt', 'antigo')
      },
      {
        id: 'azitromicina', nome: 'Azitromicina', apresentacao: '500 mg, comprimido', quantidade: '5 comprimidos',
        posologia: 'Tomar 1 comprimido 1 vez ao dia, por 5 dias. Tome até o fim, mesmo que melhore antes. Volte em 2 dias para reavaliação.',
        conferir: true, marcado: false, antimicrobiano: true, vias: 2, evitarSe: evitaAzitro,
        nota: 'Alternativa na alergia a penicilina. Receita em 2 vias, com idade e sexo.',
        atencao: 'Perguntar sobre QT longo e remédio que prolonga o QT. O app antigo usa 3 dias nas infecções respiratórias em geral.', fonte: fontes('sbpt', 'antigo')
      },
      dipirona(3, false, 'dor ou febre'), paracetamol(3, false, 'dor ou febre')
    ],
    inespecifica: [dipirona(1), paracetamol(1)]
  };

  // ---------- hipóteses (reserva) e diferenciais ----------
  function h(nome, cid, dd) { return { nome: nome, cid: cid, dd: dd }; }
  var hipoteses = {
    iam_supra: h('Infarto com supra de ST', 'I21.9', 'dissecção de aorta, pericardite, repolarização precoce'),
    sca_sem_supra: h('Infarto sem supra ou angina instável', 'I21.4 (angina instável: I20.0)', 'embolia pulmonar, dissecção de aorta, miocardite'),
    disseccao: h('Dissecção de aorta', 'I71.0', 'infarto, embolia pulmonar, pericardite'),
    tep: h('Embolia pulmonar', 'I26.9', 'pneumonia, pneumotórax, síndrome coronariana aguda'),
    pneumotorax: h('Pneumotórax', 'J93.9', 'embolia pulmonar, bolha de enfisema, dor da parede torácica'),
    rotura_esofago: h('Rotura do esôfago', 'K22.3', 'infarto, úlcera perfurada, pancreatite'),
    taquiarritmia: h('Taquiarritmia com dor', 'R00.0 (a confirmar)', 'síndrome coronariana aguda, embolia pulmonar, distúrbio do potássio'),
    pericardite: h('Pericardite ou miocardite', 'I30.9', 'infarto, embolia pulmonar, dor da parede torácica'),
    pneumonia: h('Pneumonia', 'J18.9', 'embolia pulmonar com infarto pulmonar, derrame pleural, tuberculose'),
    angina_estavel: h('Angina estável', 'I20.8', 'angina instável, espasmo do esôfago'),
    refluxo_espasmo: h('Refluxo ou espasmo do esôfago', 'K21.9', 'síndrome coronariana aguda, doença ulcerosa, cólica biliar'),
    musculoesqueletica: h('Dor da parede do tórax', 'M94.0', 'síndrome coronariana aguda, embolia pulmonar, herpes-zóster sem lesão'),
    herpes_zoster: h('Herpes-zóster', 'B02.9', 'dermatite de contato, herpes simples'),
    ansiedade: h('Crise de ansiedade', 'F41.0', 'embolia pulmonar, arritmia, hipertireoidismo'),
    inespecifica: h('Dor torácica de baixo risco, sem causa definida', 'R07.4', 'angina de início recente, dor da parede torácica, refluxo')
  };

  // Sem imagem na unidade, a doença que só a tomografia fecha sai como suspeita
  function ajustar(ctx, hip) {
    var p;
    switch (hip) {
      case 'iam_supra':
        return op(ctx, 'parede_inferior') === 'sim' ? { nome: 'Infarto com supra de ST em parede inferior' + (op(ctx, 'v3r_v4r') === 'supra' ? ', com ventrículo direito acometido' : ''), cid: 'I21.1', cidOpcoes: '' } : {};
      case 'sca_sem_supra':
        if (tropoPositiva(ctx)) return { nome: 'Infarto sem supra de ST', cid: 'I21.4', cidOpcoes: '' };
        if (op(ctx, 'troponina_2') === 'negativa') return { nome: 'Suspeita de angina instável', cid: 'I20.0', cidOpcoes: 'I20.0 (angina instável); I21.4 se a troponina subir' };
        return { nome: 'Síndrome coronariana aguda sem supra de ST, a definir entre infarto e angina instável' };
      case 'disseccao': return { nome: 'Suspeita de dissecção de aorta' };
      case 'tep': return { nome: 'Suspeita de embolia pulmonar' };
      case 'rotura_esofago': return { nome: 'Suspeita de rotura do esôfago' };
      case 'pneumotorax': return alerta(ctx, 'rf_hipertensivo') ? { nome: 'Pneumotórax hipertensivo', cid: 'J93.0', cidOpcoes: '' } : {};
      case 'pericardite': return tropoPositiva(ctx) ? { nome: 'Pericardite com provável acometimento do miocárdio', cid: 'I40.9', cidOpcoes: 'I40.9 (miocardite); I30.9 (pericardite)' } : {};
      case 'inespecifica':
        p = pendencias(ctx, hip);
        return p.cardio.length || p.outras.length ? { nome: 'Dor torácica a esclarecer, investigação incompleta' } : {};
      default: return {};
    }
  }
  function nomeHip(ctx, hip) {
    var q = achar('hipoteses', hip), n = semPonto(ajustar(ctx, hip).nome || (q && q.nome) || (hipoteses[hip] || {}).nome || '');
    return n.charAt(0).toLowerCase() + n.slice(1);
  }

  // ---------- nomes das perguntas, para "Não informado" ----------
  var frases = {};
  [['ecg_resultado', 'resultado do ECG'], ['supra_difuso', 'distribuição do supra'], ['sgarbossa', 'critério de Sgarbossa'], ['parede_inferior', 'parede do supra'], ['v3r_v4r', 'V3R e V4R'],
    ['inicio', 'forma de início'], ['tipo', 'tipo da dor'], ['irradia', 'irradiação'], ['dor_agora', 'dor no momento'], ['esforco', 'relação com esforço'], ['duracao', 'duração da dor'],
    ['episodio_previo', 'episódio anterior semelhante'], ['mudou_padrao', 'mudança do padrão da dor'], ['sudorese', 'sudorese'], ['dispneia', 'dispneia'], ['piora_respirar', 'piora ao respirar'],
    ['piora_posicao', 'alívio ao sentar para a frente'], ['piora_palpar', 'dor à palpação referida'], ['sincope', 'síncope'], ['febre_tosse', 'febre com tosse'], ['deficit_neuro', 'déficit neurológico'],
    ['vomito', 'vômitos'], ['vomito_antes', 'vômito antes da dor'], ['hemoptise', 'hemoptise'], ['ansiedade_gatilho', 'relação com ansiedade'], ['ecg_repetido', 'ECG repetido'], ['ecg_mudou_supra', 'tipo de mudança no ECG'],
    ['troponina_1', 'primeira troponina'], ['troponina_2', 'segunda troponina'], ['rx_torax', 'radiografia de tórax'], ['glasgow_habitual', 'nível de consciência habitual'], ['sangra_agora', 'sangramento ativo'],
    ['usou_sildenafila', 'uso de inibidor de PDE5 em 48 horas'], ['ate_12h', 'início há menos de 12 horas'], ['tempo_icp', 'tempo até a angioplastia'], ['trombolitico', 'trombolítico na unidade'],
    ['ci_hemorragia', 'hemorragia intracraniana prévia'], ['ci_avc6m', 'AVC em 6 meses'], ['ci_snc', 'lesão do sistema nervoso central'], ['ci_trauma', 'cirurgia ou trauma de crânio no último mês'],
    ['ci_digestivo', 'sangramento digestivo em 30 dias'], ['ci_coagulopatia', 'distúrbio de coagulação'], ['ci_puncao', 'punção não compressível em 24 horas'], ['lesao_72h', 'tempo das lesões de pele'],
    ['palpitacao', 'palpitações'], ['dor_panturrilha', 'dor ou edema em uma perna'], ['dor_controlada', 'controle da dor']
  ].forEach(function (x) { frases[x[0]] = { rotulo: x[1] }; });

  // ---------- exame ----------
  function normalBase(id) { return ((RR.documentos.base || {}).exameNormal || {})[id] || ''; }
  // Item da queixa que não se aplica ao caso fica fora do motor: estes ids trazem o normal do sistema, destacado
  var BASICO = { neuro_basico: 'neurologico', abdome_basico: 'abdome', mmii_basico: 'mmii' };
  // Achado essencial nunca é presumido. O entorno só entra em quadro de casa, sem alteração de sinal vital.
  function exameTipico(ctx, hip, id, u) {
    var s = u.sinais(ctx), real = BASICO[id], item;
    if (!emCasa(hip) || u.destino(ctx, hip) === 'transferencia' || s.hipotenso || s.rebaixado || s.febril || s.respiratorio) return null;
    if (real) {
      item = achar('exame', real);
      if (u.achadoPior(ctx, real) || !item) return null;
      try { if (typeof item.se !== 'function' || item.se(ctx)) return null; } catch (e) { return null; }
      if (real === 'neurologico' && sim(ctx, 'deficit_neuro')) return null;
      if (real === 'mmii' && (sim(ctx, 'dor_panturrilha') || tem(ctx, 'insuf_cardiaca'))) return null;
      if (real === 'abdome' && sim(ctx, 'vomito')) return null;
      return normalBase(real) || null;
    }
    return em(id, ['mucosas', 'otoscopia', 'cadeias_cervicais']) ? undefined : null;
  }
  function faltaExame(ctx, u) {
    var l = queixa().exame;
    return !Array.isArray(l) || l.some(function (x) {
      if (!x || !x.essencial || u.achado(ctx, x.id)) return false;
      try { return typeof x.se !== 'function' || !!x.se(ctx); } catch (e) { return true; }
    });
  }

  // ---------- medidas feitas ----------
  // Só sai dose quando o passo traz um valor único logo depois do nome
  function doseDe(t, nome) {
    var m = t.match(new RegExp(nome + ' (\\d[\\d,]*) ?(mg|g)\\b', 'i'));
    return m ? m[1] + ' ' + m[2] : VAZIO;
  }
  function remedio(nome, via) { return function (t) { return nome + ' ' + via + ', dose ' + doseDe(t, nome); }; }
  function fixo(s) { return function () { return s; }; }
  function enoxaparina(t) {
    var sc = t.match(/(\d[\d,]*) mg SC/i), bolus = /30 mg EV em bolus/i.test(t);
    return 'enoxaparina ' + (bolus ? '30 mg EV em bolus e ' : '') + (sc ? sc[1] + ' mg' : 'dose ' + VAZIO) + ' SC';
  }
  function alteplase(t) {
    var m = t.match(/bolus; depois (\d[\d,]*) mg em 30 min; depois (\d[\d,]*) mg em 60 min/i);
    return 'trombólise com alteplase EV, ' + (m ? '15 mg em bolus, ' + m[1] + ' mg em 30 min e ' + m[2] + ' mg em 60 min' : 'dose ' + VAZIO);
  }
  // Passos deste capítulo que o motor leria errado ou sem o nome do remédio. "preparar" troca o id por dado_<id>.
  var MEDIDAS = {
    clopidogrel: ['antiagregante', remedio('clopidogrel', 'VO')],
    icp: ['transferencia', fixo('transferência para angioplastia acionada')],
    trombolise: ['trombolise', function (t) { return 'trombólise com tenecteplase EV em bolus, dose ' + doseDe(t, 'tenecteplase'); }],
    trombolise_alteplase: ['trombolise', alteplase],
    ecg_pos: ['ecg', fixo('ECG de controle após o trombolítico')],
    enoxaparina: ['heparina', enoxaparina],
    enoxaparina_lise: ['heparina', enoxaparina],
    enoxaparina_combinar: ['combinado', fixo('anticoagulação combinada com o hospital de destino')],
    clopidogrel_combinar: ['combinado', fixo('segundo antiagregante combinado com o hospital de destino')],
    nitrato: ['nitrato', fixo('dinitrato de isossorbida 5 mg sublingual, número de doses ' + VAZIO)],
    morfina: ['analgesia', fixo('morfina EV, dose total ' + VAZIO + ' mg')],
    morfina_aorta: ['analgesia', fixo('morfina EV, dose total ' + VAZIO + ' mg')],
    cocaina: ['sedativo', fixo('benzodiazepínico EV, nome e dose ' + VAZIO)],
    troponina: ['troponina', fixo('troponina coletada')],
    tropo_peri: ['troponina', fixo('troponina coletada')],
    fc_pa: ['fc_pa', fixo('controle de frequência e pressão, medicamento e dose ' + VAZIO)],
    pos_op: ['combinado', fixo('anticoagulação discutida com o cirurgião')],
    pressao_baixa: ['combinado', fixo('trombólise para embolia discutida com a referência')],
    dipirona: ['analgesia', remedio('dipirona', 'EV')],
    paracetamol: ['analgesia', remedio('paracetamol', 'VO')],
    aine: ['aine', remedio('ibuprofeno', 'VO')],
    suporte_pneu: ['acesso', fixo('monitorização e acesso venoso, local e calibre ' + VAZIO)],
    imagem: ['imagem', fixo('imagem de tórax realizada')],
    jejum: ['jejum', fixo('jejum absoluto, monitorização e acesso venoso, local e calibre ' + VAZIO)],
    antibiotico: ['antibiotico', function (t) {
      return /ceftriaxona/i.test(t) ? 'ceftriaxona EV, dose ' + doseDe(t, 'ceftriaxona') + ', e metronidazol EV, dose ' + doseDe(t, 'metronidazol') : 'antimicrobiano EV, nome e dose ' + VAZIO;
    }],
    internar_atb: ['antibiotico', function (t) {
      return /ceftriaxona \d/i.test(t) ? 'ceftriaxona EV, dose ' + doseDe(t, 'ceftriaxona') + '; macrolídeo associado, nome e dose ' + VAZIO : 'antimicrobiano EV, nome e dose ' + VAZIO;
    }],
    amoxiclav: ['antibiotico', fixo('primeira dose de amoxicilina com clavulanato 875/125 mg VO')],
    azitromicina: ['antibiotico', remedio('azitromicina', 'VO')],
    instavel: ['cardioversao', fixo('cardioversão elétrica sincronizada, energia ' + VAZIO + ' J')],
    qrs: ['outro', fixo('QRS avaliado no ECG, largura ' + VAZIO)],
    ecg_ref: ['combinado', fixo('ECG enviado para a referência')],
    colchicina: ['combinado', fixo('colchicina discutida com a cardiologia')],
    us: ['outro', fixo('pesquisa de derrame pericárdico ao ultrassom')],
    saturacao: ['outro', fixo('saturação medida em ar ambiente')],
    aas_casa: ['outro', fixo('AAS em dose baixa orientado para uso diário')],
    ibp: ['protetor', remedio('omeprazol', 'VO')],
    aciclovir: ['antiviral', remedio('aciclovir', 'VO')],
    zoster_imuno: ['combinado', fixo('antiviral EV discutido com a referência')],
    habitos: ['outro', fixo('medidas para refluxo orientadas')],
    contagio: ['outro', fixo('cobertura das lesões e cuidado com o contágio orientados')],
    respirar: ['outro', fixo('respiração lenta orientada, em ambiente calmo')],
    repetir: ['outro', fixo('sinais vitais repetidos')],
    explicar: ['outro', fixo('orientações dadas ao paciente')],
    encaminhar: ['outro', fixo('encaminhamento para cardiologia')],
    consulta: ['outro', fixo('encaminhamento para consulta, com cópia do ECG')]
  };
  // O padrão casa com o começo do id trocado, antes de qualquer padrão do motor
  var feitos = Object.keys(MEDIDAS).map(function (id) { return [MEDIDAS[id][0], new RegExp('^dado ' + id.replace(/_/g, ' ') + '$'), MEDIDAS[id][1]]; });
  function renomear(l) {
    return (Array.isArray(l) ? l : []).map(function (f) {
      var daqui = f && typeof f === 'object' && (!f.queixa || f.queixa === ID) && Object.prototype.hasOwnProperty.call(MEDIDAS, f.id);
      return daqui ? Object.assign({}, f, { id: 'dado_' + f.id }) : f;
    });
  }
  function lidos(ctx, cat) {
    return RR.documentosMotor.lerFeitos(ctx, ID, null, feitos).filter(function (x) { return x.cat === cat; });
  }

  // ---------- dados próprios de cada suspeita ----------
  function horaDoEcg(ctx) {
    // A hora do primeiro ECG só vale se foi ele que mostrou o supra
    var f = op(ctx, 'ecg_resultado') !== 'supra' ? null : ((ctx && ctx.feitos) || []).filter(function (x) { return x && x.id === 'ecg' && x.hora; })[0];
    return f ? f.hora : VAZIO;
  }
  function crb65(ctx) {
    var i = idade(ctx), fr = sv(ctx, 'fr'), pas = sv(ctx, 'pas'), pad = sv(ctx, 'pad'), g = sv(ctx, 'glasgow');
    if (i === null || fr === null || pas === null || pad === null || g === null) return null;
    return (g < 15 && op(ctx, 'glasgow_habitual') !== 'sim' ? 1 : 0) + (fr >= 30 ? 1 : 0) + (pas < 90 || pad <= 60 ? 1 : 0) + (i >= 65 ? 1 : 0);
  }
  // Devolve [frase, motivo da pendência ou null]
  function dados(ctx, hip) {
    var l = [], lise, x, dor;
    function por(t, motivo) { l.push([ponto(t), /___/.test(t) ? motivo || 'Preencher' : null]); }
    if (hip === 'iam_supra') {
      por('Tempos do infarto: início da dor às ' + VAZIO + '; ECG com supra às ' + horaDoEcg(ctx), 'Preencher os horários');
      lise = lidos(ctx, 'trombolise');
      if (lise.length) {
        dor = op(ctx, 'dor_controlada');
        por(lise.map(function (y) { return y.texto.charAt(0).toUpperCase() + y.texto.slice(1); }).join('; '), 'Conferir dose e hora');
        por('Critérios de reperfusão, 60 a 90 min após o trombolítico: queda do supra ' + VAZIO + '%; dor ' + (dor === 'sim' ? 'controlada' : dor === 'nao' ? 'persistente' : VAZIO) + '; arritmia de reperfusão ' + VAZIO, 'Preencher com o ECG de controle');
      } else por('Trombólise: sem registro no app');
    }
    if (hip === 'sca_sem_supra') por('Início da dor às ' + VAZIO + '; coletas de troponina às ' + VAZIO, 'Preencher os horários');
    if (hip === 'disseccao') {
      por('PA no braço direito ' + VAZIO + ' x ' + VAZIO + ' mmHg; PA no braço esquerdo ' + VAZIO + ' x ' + VAZIO + ' mmHg', 'Medir e escrever a pressão dos dois braços');
      x = escore('addrs', ctx);
      if (x) por('ADD-RS: ' + x.pontos + ' de 3');
      dor = lidos(ctx, 'aas').concat(lidos(ctx, 'antiagregante'), lidos(ctx, 'heparina'), lidos(ctx, 'trombolise'));
      por(dor.length ? 'Atenção: recebeu antitrombótico nesta unidade: ' + dor.map(function (y) { return y.texto; }).join('; ') : 'Antitrombótico nesta unidade: sem registro no app');
    }
    if (hip === 'pneumotorax') por('Lado acometido: ' + VAZIO, 'Escrever o lado');
    if (hip === 'rotura_esofago') por('Horário do vômito: ' + VAZIO + '; início da dor às ' + VAZIO, 'Preencher os horários');
    if (hip === 'taquiarritmia') por('Ritmo no ECG: QRS ' + VAZIO + ', intervalo RR ' + VAZIO, 'Descrever: estreito, largo, regular, irregular');
    if (hip === 'pneumonia') { x = crb65(ctx); if (x !== null) por('CRB-65: ' + x); }
    if (hip === 'tep' || (!em(hip, ['iam_supra', 'disseccao', 'pneumotorax', 'herpes_zoster', 'rotura_esofago']) && ['dispneia', 'piora_respirar', 'sincope', 'hemoptise'].some(function (k) { return op(ctx, k) === 'sim'; }))) {
      x = escore('wells', ctx);
      if (x) {
        por('Wells para embolia pulmonar: ' + br(x.pontos) + (x.pontos > 4 ? ', embolia provável' : ', embolia pouco provável') + (x.itens && x.itens.length ? ' (' + x.itens.join(', ') + ')' : ''));
        if (hip !== 'tep' && escore('perc', ctx) === true) por('PERC sem item positivo entre os dados registrados');
      }
    }
    if (ecgLido(ctx) && em(hip, ['sca_sem_supra', 'refluxo_espasmo', 'musculoesqueletica', 'ansiedade', 'inespecifica'])) {
      x = escore('heart', ctx);
      if (x) por(x.completo ? 'HEART: ' + x.pontos + (x.pontos === 1 ? ' ponto' : ' pontos') : 'HEART parcial: ' + x.pontos + (x.pontos === 1 ? ' ponto' : ' pontos') + ' até aqui, sem ' + x.falta.join(', '));
    }
    return l;
  }

  // ---------- plano ----------
  function semAine(ctx) { var l = contraAine(ctx); return l.length ? 'Sem anti-inflamatório: ' + l.join(', ') : ''; }
  // Mesmo passo que a tela mostra: a trava do capítulo decide.
  function liberado(ctx, hip, id) {
    var c = ((RR.queixas[ID] || {}).condutas || {})[hip], p = c && (c.passos || []).filter(function (x) { return x && x.id === id; })[0];
    return !!p && (!p.se || !!p.se(ctx));
  }
  function plano(ctx, hip, u) {
    var fez = function (c) { return u.fez(ctx, c); }, transf = u.destino(ctx, hip) === 'transferencia', p = pendencias(ctx, hip), l;
    var ecg = !ecgLido(ctx) ? 'ECG de 12 derivações agora' : '';
    var acesso = fez('acesso') ? '' : 'Acesso venoso';
    var monitor = 'Monitorização com desfibrilador ao lado';
    var anticoag = tem(ctx, 'anticoagulante') ? 'Em uso de anticoagulante: registrar nome e hora da última dose e informar ao hospital de destino' : '';
    var barraAas = algum(ctx, ['alergia_aas']) || sim(ctx, 'tem_alergia_aas') ? 'alergia' : tem(ctx, 'sangramento_ativo') || sim(ctx, 'sangra_agora') ? 'sangramento' : '';
    var aas = fez('aas') ? 'AAS já administrado; informar o horário' : barraAas ? 'Sem AAS por ' + barraAas + '; antiagregação a combinar com a referência' : liberado(ctx, hip, 'aas') ? 'AAS mastigado, dose de ataque' : 'AAS depois de conferir dissecção, sangramento e alergia';
    var dor = fez('analgesia') ? 'Reavaliar a dor após a analgesia' : 'Analgesia';
    var atb = fez('antibiotico') ? 'Antimicrobiano já iniciado; manter os horários' : tem(ctx, 'alergia_conhecida') ? 'Antimicrobiano a combinar com o hospital de destino; há alergia conhecida, conferir a substância' : 'Primeira dose do antimicrobiano EV antes da saída';
    var enoxa = fez('heparina') ? 'Anticoagulante já administrado; informar dose e horário' : anticoag ? '' : 'Anticoagulação depois de conferir dissecção, sangramento e função renal';

    if (emCasa(hip) && !transf) {
      switch (hip) {
        case 'musculoesqueletica': l = [semAine(ctx) || 'Anti-inflamatório por até 3 dias', semAine(ctx) ? 'Analgésico simples' : '', 'Calor local e evitar o movimento que provoca a dor por alguns dias']; break;
        case 'refluxo_espasmo': l = ['Inibidor da bomba de prótons por 4 semanas', 'Não deitar logo após comer; cabeceira elevada; rever anti-inflamatório em uso', 'Reavaliação na UBS ao fim do tratamento']; break;
        case 'herpes_zoster':
          l = [evitaAciclovir(ctx) ? 'Antiviral a definir, conforme tempo das lesões, idade, função renal e imunidade' : 'Aciclovir por 7 dias', 'Analgésico simples', 'Manter as lesões cobertas até secar; evitar contato com gestante, recém-nascido e imunossuprimido']; break;
        case 'ansiedade': l = ['Ambiente calmo e respiração lenta', 'Repetir frequência cardíaca, frequência respiratória e saturação depois de acalmar', 'Perguntar sobre segurança em casa e ideia de se machucar', 'Acompanhamento na UBS']; break;
        case 'angina_estavel':
          l = [algum(ctx, ['alergia_aas', 'sangramento_ativo', 'anticoagulante']) ? 'Antiagregação a decidir com a cardiologia' : tem(ctx, 'antiagregante') ? 'Manter o antiagregante em uso' : 'AAS em dose baixa, a prescrever pelo médico se não houver contraindicação', 'Cardiologia ambulatorial, com cópia do ECG', 'Tratar pressão, diabetes, colesterol e tabagismo, se presentes']; break;
        default: l = ['Explicar que a causa da dor ainda não está definida', 'Analgésico simples por 1 dia', 'Consulta em até 1 semana, com cópia do ECG'];
      }
      if (tem(ctx, 'cocaina')) l.push('Uso de cocaína: observar por 6 a 12 horas, com ECG e troponina repetidos');
      if (p.cardio.length || p.outras.length) l.unshift('Antes da saída, completar: ' + p.cardio.concat(p.outras).join('; '));
      if (faltaExame(ctx, u)) l.push('Completar o exame físico essencial antes de liberar');
      return l;
    }

    switch (hip) {
      case 'iam_supra':
        l = [fez('trombolise') ? 'ECG 60 a 90 min após o trombolítico; queda do supra menor que 50%, dor persistente ou instabilidade: angioplastia de resgate' :
          op(ctx, 'tempo_icp') === 'ate_120' ? 'Angioplastia primária, com saída imediata' :
            liberado(ctx, hip, 'trombolise') ? 'Trombolítico indicado agora, lista de contraindicações conferida' : op(ctx, 'trombolitico') === 'tenho' && op(ctx, 'ate_12h') === 'sim' ? 'Trombolítico assim que a lista de contraindicações estiver conferida' : 'Reperfusão no serviço mais próximo que a ofereça, sem atraso'];
        if (fez('trombolise')) l.push('Transferir mesmo com sinais de reperfusão, para cateterismo entre 2 e 24 h', 'Cefaleia intensa, vômitos ou confusão: pensar em sangramento intracraniano');
        l.push(op(ctx, 'v3r_v4r') === 'supra' ? 'Ventrículo direito acometido: sem nitrato, morfina ou diurético' : op(ctx, 'v3r_v4r') === 'normal' || op(ctx, 'parede_inferior') === 'nao' ? '' : 'V3R e V4R antes de nitrato ou morfina',
          aas, monitor, acesso, 'Não aguardar troponina ou radiografia', 'Sem anti-inflamatório', anticoag);
        return l;
      case 'sca_sem_supra':
        return [ecg || 'ECG a cada 10 a 20 min enquanto houver dor, com V7 a V9', aas, enoxa, anticoag, tropoPositiva(ctx) ? '' : 'Troponina seriada, aqui ou na referência', monitor, acesso, 'Sem trombolítico na ausência de supra', 'Sem anti-inflamatório',
          'Dor refratária, choque, arritmia grave ou congestão: avisar a referência como muito alto risco'];
      case 'disseccao':
        return ['Angiotomografia e cirurgia cardiovascular, sem esperar exame nesta unidade', 'Não administrar AAS, clopidogrel, anticoagulante ou trombolítico', fez('analgesia') ? 'Reavaliar a dor e manter a analgesia' : 'Analgesia titulada, se a pressão permitir',
          'Alvos enquanto a perfusão for boa: PAS de 100 a 120 mmHg e FC de 60 a 80 bpm; medicamento a combinar com a referência', 'Medir a PA no braço de maior pressão', acesso ? 'Dois acessos venosos' : '', 'Jejum', monitor, anticoag];
      case 'tep':
        return [enoxa, anticoag, 'Angiotomografia no destino', 'Oxigênio se SpO2 abaixo de 90%', u.houveHipotensao(ctx) ? 'Hipotensão registrada: embolia de alto risco, discutir trombólise com a referência' : 'Se houver hipotensão, discutir trombólise com a referência', 'Evitar volume em excesso', monitor, acesso];
      case 'pneumotorax':
        return [alerta(ctx, 'rf_hipertensivo') && !fez('descompressao') ? 'Descompressão imediata, sem aguardar radiografia' : '', fez('drenagem') ? 'Manter o selo de água abaixo do tórax, sem pinçar o dreno' : fez('descompressao') ? 'Drenagem de tórax em seguida à descompressão' : 'Indicação de dreno conforme sintomas, saturação e doença pulmonar',
          'Não ventilar com pressão positiva sem drenar', dor, monitor, acesso];
      case 'rotura_esofago':
        return ['Cirurgia de emergência e tomografia no destino', fez('jejum') ? 'Manter jejum absoluto' : 'Jejum absoluto, inclusive de medicamentos', atb, 'Sem sonda ou endoscopia às cegas', dor, fez('jejum') ? '' : acesso];
      case 'taquiarritmia':
        return [fez('cardioversao') ? 'Repetir o ECG após a reversão' : 'Hipotensão, confusão ou congestão: cardioversão elétrica sincronizada', 'Conduta conforme largura e regularidade do QRS', 'ECG depois da reversão, para procurar isquemia', 'Potássio e troponina, se disponíveis', monitor, acesso, anticoag];
      case 'pericardite':
        return [temSupra(ctx) ? 'Segunda opinião do ECG antes de fechar o diagnóstico' : '', p.cardio.length ? 'Completar: ' + p.cardio.join('; ') : '', semAine(ctx) || 'Anti-inflamatório, com duração a definir com a cardiologia', 'Colchicina a definir com a cardiologia',
          u.achado(ctx, 'us_coracao') ? '' : 'Ultrassom para pesquisar derrame pericárdico', 'Sem anticoagulante e sem trombolítico', 'Restrição de exercício até liberação pela cardiologia'];
      case 'pneumonia':
        if (transf) return [atb, 'Oxigênio se necessário, com saturação vigiada', acesso, 'Radiografia de tórax, se não atrasar a saída', dor];
        return [ecg, u.destino(ctx, hip) === 'alta' || liberado(ctx, hip, 'amoxiclav') || liberado(ctx, hip, 'azitromicina') ? 'Antimicrobiano por boca por 5 dias, conforme receita' : 'Decidir a internação hoje; se houver indicação, primeira dose do antimicrobiano EV antes da saída', 'Antitérmico e analgésico simples', 'Reavaliação em 48 a 72 h; sem melhora, radiografia e pesquisa de derrame pleural',
          p.cardio.length || p.outras.length ? 'Completar: ' + p.cardio.concat(p.outras).join('; ') : '', faltaExame(ctx, u) ? 'Completar o exame físico essencial antes de liberar' : ''];
      default:
        return [ecg, hip ? 'Rever a hipótese: há sinal de alarme que este diagnóstico não explica' : 'Completar as perguntas essenciais e o exame para definir a hipótese',
          p.cardio.length || p.outras.length ? 'Completar: ' + p.cardio.concat(p.outras).join('; ') : '', monitor, acesso, anticoag];
    }
  }

  // ---------- encaminhamento e Central ----------
  function d(para, leito, rec) { return { para: para, leito: leito, rec: rec }; }
  var UCO = 'unidade coronariana ou UTI adulto', UTI = 'UTI adulto', CLI = 'enfermaria clínica adulto', MON = 'leito monitorizado adulto';
  var DESTINO = {
    iam_supra: d('Cardiologia de emergência, com hemodinâmica', UCO, 'reperfusão coronariana, hemodinâmica e terapia intensiva'),
    sca_sem_supra: d('Cardiologia de emergência', 'leito monitorizado adulto, de preferência em unidade coronariana', 'cardiologia, troponina seriada e cateterismo'),
    disseccao: d('Cirurgia cardiovascular de emergência', UTI, 'angiotomografia de aorta, cirurgia cardiovascular e terapia intensiva'),
    tep: d('Clínica médica ou terapia intensiva', 'leito monitorizado adulto, avaliar UTI', 'angiotomografia de tórax, anticoagulação e monitorização'),
    pneumotorax: d('Cirurgia torácica ou cirurgia geral de emergência', 'enfermaria cirúrgica adulto', 'imagem de tórax, drenagem torácica e observação'),
    rotura_esofago: d('Cirurgia torácica ou cirurgia geral de emergência', UTI, 'tomografia, cirurgia de emergência e terapia intensiva'),
    taquiarritmia: d('Cardiologia de emergência', MON, 'cardiologia, monitorização e investigação da arritmia'),
    pericardite: d('Cardiologia', MON, 'cardiologia, ecocardiograma e troponina seriada'),
    pneumonia: d('Clínica médica', CLI, 'antimicrobiano venoso, imagem de tórax, laboratório e oxigênio')
  };
  var PADRAO = d('Clínica médica ou cardiologia de emergência', MON, 'troponina seriada, imagem de tórax e avaliação cardiológica');

  function encaminhar(ctx, hip, destino, u) {
    var ubs = 'Unidade Básica de Saúde', x = DESTINO[hip] || PADRAO, hipotensao = u.houveHipotensao(ctx) ? ', com hipotensão registrada' : '', nome = hip ? nomeHip(ctx, hip) : '';
    if (destino === 'a_definir' || (destino === 'observacao' && emCasa(hip))) {
      return { para: '', motivo: 'dor torácica' + hipotensao + (nome ? '; hipótese atual: ' + nome : '; causa ainda não definida') + (destino === 'observacao' ? '; em observação nesta unidade' : '; avaliação ainda incompleta') };
    }
    if (destino !== 'alta') {
      return { para: x.para, motivo: (hip && !emCasa(hip) ? nome : 'dor torácica com sinal de alarme' + (nome ? ', hipótese inicial: ' + nome : '')) + hipotensao + '; necessita de ' + x.rec + (destino === 'transferencia' ? ', não disponível nesta unidade' : '') };
    }
    switch (hip) {
      case 'angina_estavel': return { para: 'Cardiologia ambulatorial', urgencia: 'prioritária', motivo: 'dor torácica aos esforços, com padrão referido como inalterado; estratificação de risco, investigação de doença coronária e ajuste do tratamento' };
      case 'pneumonia': return { para: ubs, urgencia: 'prioritária, em 48 a 72 h', motivo: 'pneumonia em tratamento por boca; reavaliar a resposta e a saturação' };
      case 'refluxo_espasmo': return { para: ubs, urgencia: 'eletiva', motivo: 'dor torácica com características de refluxo; reavaliar após 4 semanas de tratamento e rever o risco cardiovascular' };
      case 'musculoesqueletica': return { para: ubs, urgencia: 'eletiva', motivo: 'dor da parede torácica; reavaliar se persistir e rever o risco cardiovascular' };
      case 'herpes_zoster': return { para: ubs, urgencia: 'eletiva', motivo: 'herpes-zóster torácico; acompanhar a cicatrização e a dor, pelo risco de neuralgia' };
      case 'ansiedade': return { para: ubs + ', com cuidado em saúde mental', urgencia: 'prioritária', motivo: 'crise de ansiedade com dor torácica; acompanhamento e tratamento' };
      default: return { para: ubs + ' ou cardiologia ambulatorial', urgencia: 'prioritária, em até 1 semana', motivo: 'dor torácica sem causa definida' + (nome && hip !== 'inespecifica' ? '; hipótese: ' + nome : '') + '; rever sintomas, comparar o ECG e avaliar o risco cardiovascular' };
    }
  }
  function central(ctx, hip, destino) {
    if (destino === 'alta' || destino === 'a_definir' || (destino === 'observacao' && emCasa(hip))) return {};
    var x = DESTINO[hip] || PADRAO, hiper = hip === 'pneumotorax' && alerta(ctx, 'rf_hipertensivo');
    return { vaga: destino === 'transferencia' ? 'emergência' : 'urgência', leito: hiper ? UTI : x.leito, recurso: x.rec, internamento: '' };
  }

  function indicacao(ctx, hip, ids, u) {
    var tipos = { aperto: 'em aperto', pontada: 'em pontada', rasgando: 'com sensação de rasgo', queimacao: 'em queimação' }, l = ['dor torácica' + (tipos[op(ctx, 'tipo')] ? ' ' + tipos[op(ctx, 'tipo')] : '')];
    var ecgs = { supra: 'ECG com supra de ST', infra_t: 'ECG com alteração isquêmica de ST-T', bre_novo: 'ECG com bloqueio de ramo esquerdo', taquiarritmia: 'ECG com taquiarritmia', normal: 'primeiro ECG sem alterações agudas' };
    if (op(ctx, 'inicio') === 'subito') l.push('início súbito');
    if (ecgs[op(ctx, 'ecg_resultado')]) l.push(ecgs[op(ctx, 'ecg_resultado')]);
    if (tropoPositiva(ctx)) l.push('troponina positiva');
    if (u.houveHipotensao(ctx)) l.push('hipotensão');
    [['esforco', 'relação com esforço'], ['sudorese', 'sudorese'], ['dispneia', 'dispneia'], ['piora_respirar', 'piora ao respirar'], ['sincope', 'síncope'], ['febre_tosse', 'febre com tosse'], ['hemoptise', 'hemoptise'], ['vomito_antes', 'vômito vigoroso antes da dor'], ['deficit_neuro', 'déficit neurológico']]
      .forEach(function (x) { if (sim(ctx, x[0])) l.push(x[1]); });
    [['pulsos_pa_bracos', 'assimetria de pulso ou pressão entre os braços'], ['mmii', 'edema assimétrico de membro inferior'], ['murmurio_unilateral', 'murmúrio abolido em um hemitórax']]
      .forEach(function (x) { if (u.achadoPior(ctx, x[0]) === 'alterado') l.push(x[1]); });
    if (hip && hip !== 'inespecifica') l.push('hipótese: ' + nomeHip(ctx, hip));
    return l.join('; ');
  }

  // ---------- orientações ----------
  var ALARME = 'Ligue 192 na hora se tiver aperto no peito que não passa ou volta em repouso, dor que vai para o braço, a mandíbula ou as costas, falta de ar, suor frio, desmaio ou fraqueza de um lado do corpo.';
  var orientacoes = {
    geral: ['Ainda não há receita para casa. Aguarde a reavaliação do médico.', 'Avise a equipe na hora se a dor voltar, aumentar ou se tiver falta de ar.'],
    transferencia: ['Você vai para um hospital com mais recursos. Não há receita para casa.', 'Não coma nem beba até ser avaliado, a não ser que o médico libere.', 'Fique em repouso e avise na hora se a dor voltar ou aumentar.', 'Leve a lista dos remédios que usa, com a dose e o horário da última tomada.'],
    musculoesqueletica: [
      'A dor vem da parede do peito, onde a costela se junta ao osso, ou do músculo. Pode durar algumas semanas e doer ao se mexer.',
      'Use calor local e evite carregar peso enquanto doer.',
      'Volte se a dor mudar de jeito, aparecer no esforço, vier com febre ou não melhorar em 1 semana.', ALARME
    ],
    refluxo_espasmo: [
      'Espere de 2 a 3 horas depois de comer para deitar e deixe a cabeceira da cama mais alta.',
      'Não tome anti-inflamatório por conta própria.',
      'O remédio leva alguns dias para fazer efeito. Marque consulta na unidade de saúde ao terminar.',
      'Procure atendimento se tiver dificuldade para engolir, emagrecer sem querer, vomitar sangue ou tiver fezes pretas.',
      'Se a queimação aparecer no esforço, não trate como refluxo: volte.', ALARME
    ],
    herpes_zoster: [
      'As bolhas são do vírus da catapora, que estava parado no nervo.',
      'Mantenha as lesões limpas e cobertas até secarem. Não estoure as bolhas.',
      'Até secar, evite contato com gestante, bebê e pessoa com imunidade baixa.',
      'Volte se surgirem bolhas em outras partes do corpo, no rosto ou perto do olho, ou se tiver febre alta, confusão ou pus.',
      'Se a dor continuar depois que a pele fechar, marque consulta: existe tratamento próprio.', ALARME
    ],
    ansiedade: [
      'A dor e o aperto que você sentiu são reais. Na crise, a respiração rápida causa formigamento e aperto no peito.',
      'Quando começar, sente-se e respire devagar, soltando o ar mais lentamente do que puxa.',
      'Marque consulta na unidade de saúde: ansiedade tem tratamento.',
      'Se pensar em se machucar, procure atendimento na hora ou ligue 188 (CVV), a qualquer hora.', ALARME
    ],
    angina_estavel: [
      'A dor aparece quando o coração precisa de mais sangue. Pare o esforço assim que ela começar.',
      'Marque a consulta com o cardiologista e leve o ECG de hoje.',
      'Não faça exercício forte até ser avaliado. Não fume.',
      'Ligue 192 se a dor vier em repouso, com menos esforço que antes, mais forte, ou durar mais de 20 minutos.', ALARME
    ],
    pneumonia: [
      'Tome o antibiótico até o fim, mesmo que melhore antes.',
      'Volte para reavaliação em 2 a 3 dias, mesmo se estiver melhor.',
      'Descanse e beba água ao longo do dia.',
      'Volte na hora se tiver mais falta de ar, lábios roxos, confusão, sangue no escarro, se vomitar o remédio ou se a febre continuar depois de 3 dias.', ALARME
    ],
    inespecifica: [
      'Hoje não encontramos sinal de gravidade, mas a causa da dor ainda não está definida.',
      'Marque consulta em até 1 semana e leve o ECG de hoje.',
      'Evite esforço forte até a consulta.',
      'Se a dor voltar, venha na hora: o ECG feito durante a dor ajuda a achar a causa.', ALARME
    ]
  };
  var PRIMEIRA_DOSE = { aine: ['ibuprofeno', 'ibuprofeno', 8], dipirona: ['dipirona', 'dipirona', 6], paracetamol: ['paracetamol', 'paracetamol', 6] };
  function ajustarOrientacoes(ctx, hip, u, l) {
    var p = pendencias(ctx, hip);
    // Só se diz que não há sinal de gravidade com alta definida e investigação completa
    if (hip === 'inespecifica' && (u.destino(ctx, hip) !== 'alta' || p.cardio.length || p.outras.length)) l[0] = 'A causa da sua dor ainda não está definida e faltam exames para concluir.';
    if (algum(ctx, ['insuf_cardiaca', 'drc'])) l = l.map(function (t) { return t.replace('Descanse e beba água ao longo do dia.', 'Descanse. Beba líquidos na quantidade que o médico definir, por causa da sua doença do coração ou dos rins.'); });
    if (tem(ctx, 'cocaina')) l.push('Cocaína e crack podem causar infarto mesmo em pessoa jovem. Não use. A unidade de saúde pode ajudar a parar.');
    if (tem(ctx, 'tabagismo') && hip !== 'angina_estavel') l.push('Parar de fumar reduz o risco de infarto. Peça ajuda na unidade de saúde.');
    ((ctx && ctx.feitos) || []).forEach(function (f) {
      var x = f && PRIMEIRA_DOSE[String(f.id || '').replace(/^dado_/, '')];
      if (!x || (Array.isArray(ctx.receitaMarcada) && ctx.receitaMarcada.indexOf(x[0]) < 0)) return;
      if (!receita[hip] || !receita[hip].some(function (i) { return i.id === x[0]; })) return;
      l.unshift('Você recebeu ' + x[1] + ' na unidade às ' + (f.hora || VAZIO) + '. Tome o próximo comprimido só ' + x[2] + ' horas depois.');
    });
    return l;
  }

  // ---------- ECG, troponina e radiografia da conversa nos exames ----------
  var RESPONDIDOS = [
    ['ecg_resultado', 'ECG', { normal: 'sem alterações agudas', supra: 'com supradesnivelamento de ST', infra_t: 'com alteração isquêmica de ST-T, sem supra', bre_novo: 'com bloqueio de ramo esquerdo novo ou presumidamente novo', taquiarritmia: 'com taquiarritmia', alterado_antigo: 'alterado, sem mudança em relação ao anterior' }],
    ['ecg_repetido', 'ECG repetido', { normal: 'sem mudança em relação ao primeiro', mudou: 'com alteração dinâmica' }],
    ['v3r_v4r', 'V3R e V4R', { supra: 'com supradesnivelamento', normal: 'sem supradesnivelamento' }],
    ['troponina_1', 'Primeira troponina', { negativa: 'negativa', positiva: 'positiva' }],
    ['troponina_2', 'Segunda troponina', { negativa: 'negativa', positiva: 'positiva' }],
    ['rx_torax', 'Radiografia de tórax', { normal: 'sem alterações', pneumotorax: 'com pneumotórax', consolidacao: 'com consolidação', mediastino: 'com alteração do mediastino' }]
  ];
  // Detalhes de sim ou não que completam a linha do ECG
  var DETALHES = [
    ['supra_difuso', { sim: ', difuso, sem imagem em espelho', nao: ', localizado em um território' }],
    ['parede_inferior', { sim: ', em parede inferior', nao: ', fora da parede inferior' }],
    ['sgarbossa', { sim: ', com critério de Sgarbossa', nao: ', sem critério de Sgarbossa' }]
  ];
  function soapDe(id, v) {
    var p = achar('perguntas', id), o;
    if (!p) return '';
    o = p.opcoes ? p.opcoes.filter(function (y) { return y && y.id === v; })[0] : p[v];
    return semPonto(o && o.soap);
  }
  // Resposta que ficou de um traçado já corrigido não entra no texto
  function limparAntigas(r) {
    var x = Object.assign({}, r), supra = x.ecg_resultado === 'supra' || (x.ecg_repetido === 'mudou' && x.ecg_mudou_supra === 'sim');
    if (!supra) ['supra_difuso', 'parede_inferior', 'v3r_v4r'].forEach(function (k) { delete x[k]; });
    if (x.parede_inferior !== 'sim') delete x.v3r_v4r;
    if (x.ecg_resultado !== 'bre_novo') delete x.sgarbossa;
    if (x.ecg_repetido !== 'mudou') delete x.ecg_mudou_supra;
    // Troponina positiva nunca some do texto
    if (x.troponina_1 !== 'negativa' && x.troponina_2 !== 'positiva') delete x.troponina_2;
    return x;
  }
  // Põe o trecho antes de uma marca do texto; sem a marca, vai para o fim
  function antesDe(t, marca, extra) {
    var i = t.indexOf(marca);
    return i < 0 ? t + extra : t.slice(0, i) + extra + t.slice(i);
  }

  function preparar(f, tipo) {
    return function (ctx, conclusao, opcoes) {
      ctx = ctx || {};
      var c = Object.assign({}, conclusao), hip = c.principal || null, r = limparAntigas(parte(ctx, 'r')), lab = Object.assign({}, parte(ctx, 'lab')), tirar = [], alvo, novo, res, semRemedio, meus, faltas;
      if (tem(ctx, 'alergia_aas')) r.alergia_aas_marcada = 'sim';   // só para a linha de alergias
      RESPONDIDOS.forEach(function (x) {
        var v = r[x[0]];
        if (!x[2][v]) return;
        lab[x[1]] = x[2][v];
        tirar.push(soapDe(x[0], v));
      });
      if (r.ecg_mudou_supra && lab['ECG repetido']) {
        lab['ECG repetido'] = r.ecg_mudou_supra === 'sim' ? 'com surgimento de supradesnivelamento de ST' : 'com alteração dinâmica, sem supradesnivelamento';
        tirar.push(soapDe('ecg_mudou_supra', r.ecg_mudou_supra));
      }
      DETALHES.forEach(function (x) {
        alvo = x[0] === 'sgarbossa' || r.ecg_resultado === 'supra' ? 'ECG' : 'ECG repetido';
        if (!x[1][r[x[0]]] || !lab[alvo]) return;
        lab[alvo] += x[1][r[x[0]]];
        tirar.push(soapDe(x[0], r[x[0]]));
      });
      if (num(lab.troponina_teste) !== null) {
        lab['Troponina qualitativa'] = num(lab.troponina_teste) > 0 ? 'positiva' : 'negativa';
        delete lab.troponina_teste;
      }
      novo = Object.assign({}, ctx, { r: r, lab: lab, feitos: renomear(ctx.feitos) });

      // Diferencial precisa caber no caso; "baixo risco" não é diferencial
      c.ranking = (Array.isArray(c.ranking) ? c.ranking : []).filter(function (x) {
        var q = x && achar('hipoteses', x.id);
        if (!q || x.id === 'inespecifica') return false;
        try { return typeof q.cabe !== 'function' || !!q.cabe(novo); } catch (e) { return true; }
      });
      // Pergunta em aberto não é sinal de alarme: sai na linha do que falta. O desmaio continua como alarme.
      c.redflags = (Array.isArray(c.redflags) ? c.redflags : []).filter(function (x) {
        var id = typeof x === 'string' ? x : x && x.id, q = achar('redflags', id);
        return !(q && q.duvida && id !== 'rf_sincope');
      });

      semRemedio = !['analgesia', 'aine', 'nitrato', 'trombolise'].some(function (k) { return lidos(novo, k).length; });
      function limpo(t) {
        tirar.forEach(function (s) { if (s) t = t.replace(s + '. ', ''); });
        t = t.replace('Sem dor no momento da avaliação no momento;', 'Sem dor no momento da avaliação;');
        return semRemedio ? t.replace(/(Dor (?:controlada|persistente)) após tratamento/g, '$1') : t;
      }

      res = f(novo, c, opcoes);
      meus = dados(novo, hip);
      faltas = frasesPendentes(novo, hip);
      if (typeof res === 'string') {
        meus = meus.map(function (x) { return x[0]; }).concat(faltas);
        return meus.length ? antesDe(limpo(res), '\n\nExame físico: ', '\n\nDados do caso: ' + meus.join(' ')) : limpo(res);
      }
      res = { texto: limpo(res.texto), pendentes: (res.pendentes || []).map(function (p) { return Object.assign({}, p, { trecho: limpo(p.trecho) }); }) };
      meus.forEach(function (x) {
        res.texto = antesDe(res.texto, tipo === 'clm' ? '\nExame físico devidamente detalhado: ' : '\n\nA: ', ' ' + x[0]);
        if (x[1]) res.pendentes.push({ trecho: x[0], motivo: x[1] });
      });
      faltas.forEach(function (t) {
        res.texto = antesDe(res.texto, tipo === 'clm' ? '\nPlano terapêutico: ' : '\n\nP: ', ' ' + t);
        res.pendentes.push({ trecho: t, motivo: 'Investigação em aberto: completar ou combinar com a referência' });
      });
      return res;
    };
  }

  // Não pede de novo o que já tem resultado, e troca o nome explicativo da tela pelo nome do exame
  var NOME_PEDIDO = { d_dimero_ausente: 'D-dímero', angiotomografia: 'Angiotomografia de tórax', troponina_fora: 'Troponina seriada', gasometria: 'Gasometria arterial', repetir_ecg: 'ECG de 12 derivações, repetido' };
  function pedidoSemRepetir(f) {
    return function (ctx, ids, conclusao) {
      var lab = parte(ctx, 'lab'), e = parte(ctx, 'e');
      var temLab = num(lab.troponina) !== null || num(lab.troponina_teste) !== null;
      var feito = {
        ecg: ecgLido(ctx), repetir_ecg: em(op(ctx, 'ecg_repetido'), ['normal', 'mudou']), derivacoes_direitas: em(op(ctx, 'v3r_v4r'), ['supra', 'normal']),
        troponina: tropoLida(ctx, 'troponina_1') || temLab, troponina_segunda: tropoLida(ctx, 'troponina_2'), rx_torax: em(op(ctx, 'rx_torax'), ['normal', 'pneumotorax', 'consolidacao', 'mediastino']),
        glicemia_capilar: sv(ctx, 'hgt') !== null, us_veias: !!e.us_vv_mmii, us_aorta: !!e.us_aorta, us_coracao_pulmao: !!e.us_pulmao && !!e.us_coracao
      };
      var l = (Array.isArray(ids) ? ids : []).filter(function (id) { return feito[id] !== true && !/^np_/.test(id); }).map(function (id) { return NOME_PEDIDO[id] || id; });
      return f(ctx, l, conclusao);
    };
  }

  // ---------- típico: só pergunta que não é essencial ----------
  var CALMO = { palpitacao: 'nao', dor_panturrilha: 'nao' };
  function resposta(u, ctx, id) { return u.resposta(ctx, id); }

  var doc = RR.documentos[ID] = RR.documentosMotor.criar(ID, {
    hipoteses: hipoteses,
    semHipotese: 'Dor torácica a esclarecer',
    consulta: function () { return 'dor torácica'; },
    frases: frases,
    sintomas: { dor_agora: 'dor torácica', dispneia: 'dispneia', sudorese: 'sudorese', palpitacao: 'palpitações', sincope: 'síncope' },
    tipico: {
      musculoesqueletica: CALMO, refluxo_espasmo: CALMO, herpes_zoster: CALMO, angina_estavel: CALMO, inespecifica: CALMO,
      pneumonia: { dor_panturrilha: 'nao' }, ansiedade: { palpitacao: 'sim', dor_panturrilha: 'nao' }, taquiarritmia: { palpitacao: 'sim' }
    },
    contradizTipico: function (ctx, hip, id, valor, u) {
      if (id === 'palpitacao' && valor === 'nao') return op(ctx, 'ecg_resultado') === 'taquiarritmia' || sv(ctx, 'fc') === null || sv(ctx, 'fc') > 100;
      if (id === 'dor_panturrilha') return u.achadoPior(ctx, 'mmii') === 'alterado' || u.achadoPior(ctx, 'us_vv_mmii') === 'alterado' || tem(ctx, 'tev_previo');
      return false;
    },
    ajustarHipotese: function (ctx, hip) { return ajustar(ctx, hip); },
    alergias: { alergia_aas_marcada: { sim: 'AAS ou anti-inflamatório' } },
    conflitos: [
      { r: ['febre_tosse'], quando: function (ctx, u) { return resposta(u, ctx, 'febre_tosse') === 'nao' && u.houveFebre(ctx); }, motivo: 'negou febre com tosse, mas a temperatura medida está elevada' },
      { r: ['piora_palpar'], e: ['parede_toracica'], quando: function (ctx, u) { var a = resposta(u, ctx, 'piora_palpar'), b = u.achado(ctx, 'parede_toracica'); return (a === 'sim' && b === 'normal') || (a === 'nao' && b === 'alterado'); }, motivo: 'a dor à palpação difere entre a conversa e o exame' },
      { r: ['dor_panturrilha'], e: ['mmii'], quando: function (ctx, u) { return resposta(u, ctx, 'dor_panturrilha') === 'nao' && u.achado(ctx, 'mmii') === 'alterado'; }, motivo: 'negou dor ou edema na perna, mas o exame está alterado' },
      { r: ['deficit_neuro'], e: ['neurologico'], quando: function (ctx, u) { return resposta(u, ctx, 'deficit_neuro') === 'nao' && u.achado(ctx, 'neurologico') === 'alterado'; }, motivo: 'negou déficit, mas o exame neurológico está alterado' },
      { r: ['sangra_agora'], quando: function (ctx, u) { return resposta(u, ctx, 'sangra_agora') === 'nao' && tem(ctx, 'sangramento_ativo'); }, motivo: 'negou sangramento, mas há sangramento ativo marcado' },
      { r: ['usou_sildenafila'], quando: function (ctx, u) { return resposta(u, ctx, 'usou_sildenafila') === 'nao' && tem(ctx, 'sildenafila'); }, motivo: 'negou remédio para ereção, mas ele está marcado' },
      { e: ['ausculta_pulmonar'], quando: function (ctx, u) { return u.achado(ctx, 'ausculta_pulmonar') === 'normal' && u.achado(ctx, 'murmurio_unilateral') === 'alterado'; }, motivo: 'ausculta normal com murmúrio abolido de um lado' }
    ],
    sistemas: {
      'Neurológico': ['neurologico', 'neuro_basico'],
      ACV: ['ausculta_cardiaca', 'sopro_aortico', 'atrito', 'perfusao', 'pulsos_pa_bracos', 'jugulares'],
      AR: ['ausculta_pulmonar', 'murmurio_unilateral', 'percussao'],
      Abdome: ['abdome', 'abdome_basico'],
      Oroscopia: ['mucosas'],
      Pele: ['pele_torax'],
      MMII: ['mmii', 'mmii_basico'],
      'Tórax': ['parede_toracica', 'enfisema_subcutaneo']
    },
    exameExtra: ['mucosas', 'neuro_basico', 'abdome_basico', 'mmii_basico'],
    exameIndependente: true,
    exameTipico: exameTipico,
    exameGravidade: ['estado_geral', 'perfusao', 'pulsos_pa_bracos', 'jugulares', 'ausculta_pulmonar'],
    rotulos: {
      estado_geral: 'estado geral', perfusao: 'enchimento capilar', pulsos_pa_bracos: 'pulso e pressão nos dois braços', jugulares: 'jugulares', ausculta_cardiaca: 'ausculta cardíaca', sopro_aortico: 'pesquisa de sopro diastólico aórtico',
      atrito: 'pesquisa de atrito pericárdico', ausculta_pulmonar: 'ausculta pulmonar', murmurio_unilateral: 'comparação do murmúrio entre os lados', percussao: 'percussão do tórax', parede_toracica: 'palpação da parede torácica', pele_torax: 'pele do tórax',
      mmii: 'membros inferiores', enfisema_subcutaneo: 'pesquisa de enfisema subcutâneo', neurologico: 'exame neurológico', abdome: 'abdome', mucosas: 'oroscopia', otoscopia: 'otoscopia', cadeias_cervicais: 'cadeias cervicais',
      us_pulmao: 'ultrassom da pleura', us_coracao: 'ultrassom do pericárdio', us_vd: 'ultrassom do ventrículo direito', us_vv_mmii: 'ultrassom das veias das pernas', us_aorta: 'ultrassom da aorta',
      Idade: 'idade', Sexo: 'sexo'
    },
    plano: plano,
    vigiar: 'dor, ECG, PA, frequência cardíaca e saturação',
    retorno: function (ctx, hip) {
      var comum = 'dor em repouso ou que não passa, dispneia, sudorese fria ou síncope';
      switch (hip) {
        case 'pneumonia': return 'Retorno em 48 a 72 h, ou imediato se houver piora da dispneia, confusão, hemoptise, vômitos ou febre persistente';
        case 'angina_estavel': return 'Retorno imediato se houver dor em repouso, com menos esforço que o habitual, por mais de 20 minutos, dispneia ou síncope';
        case 'herpes_zoster': return 'Retornar se houver lesões em outras regiões ou perto do olho, febre alta, confusão ou infecção da pele; imediato se houver ' + comum;
        case 'inespecifica': return 'Consulta em até 1 semana; retorno imediato, com novo ECG, se a dor voltar ou se houver dispneia, sudorese fria ou síncope';
        default: return 'Retorno imediato se houver ' + comum;
      }
    },
    feitos: feitos,
    episodio: { cocaina: 'Refere uso de cocaína ou crack', sangramento_ativo: 'Sangramento ativo registrado' },
    // Transferência estável não leva o resumo de choque; ele volta se houve hipotensão, volume ou vasopressor
    resumo: function () { return false; },
    receita: receita,
    semReceita: function (ctx, hip, u) {
      var destino;
      if (!hip) return 'Sem receita para casa: a hipótese ainda não foi definida.';
      destino = u.destino(ctx, hip);
      if (destino === 'transferencia') return 'Sem receita para casa: o destino é transferência.';
      if (hip === 'pneumonia') return destino === 'alta' ? '' : 'Sem receita para casa por enquanto: só se a alta for liberada.';
      return emCasa(hip) ? '' : 'Sem receita para casa: esta hipótese precisa de avaliação no hospital.';
    },
    orientacoes: orientacoes,
    ajustarOrientacoes: ajustarOrientacoes,
    encaminhar: encaminhar,
    indicacao: indicacao,
    central: central
  });
  doc.soap = preparar(doc.soap, 'soap');
  doc.clm = preparar(doc.clm, 'clm');
  doc.encaminhamento = preparar(doc.encaminhamento, 'encaminhamento');
  doc.pedidoExames = pedidoSemRepetir(doc.pedidoExames);
})();
