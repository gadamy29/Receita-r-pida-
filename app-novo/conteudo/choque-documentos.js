window.RR = window.RR || {}; RR.queixas = RR.queixas || {}; RR.exames = RR.exames || {}; RR.documentos = RR.documentos || {};

/*
  Documentos da queixa "hipotensão ou má perfusão" (adulto). Só a config; o texto é montado por documentos-motor.js.

  - Nenhuma dose aqui: dose, preparo e fonte ficam em choque.js. O plano é sugestão e sai destacado para o médico confirmar.
  - Nome, CID, frases, critérios e destino vêm de choque.js. O que está aqui é reserva.
  - CID de reserva, a conferir pelo médico.
  - Orientações de hipotensão sem choque (líquidos, levantar devagar, limitar álcool, rever anti-hipertensivo):
    Manual MSD, versão para profissionais, "Hipotensão ortostática", atualização de ago/2024.
    https://www.msdmanuals.com/pt/profissional/cardiologia/sintomas-de-doen%C3%A7as-cardiovasculares/hipotens%C3%A3o-ortost%C3%A1tica
    O limite de líquido em cardiopatia, doença renal ou do fígado e a lista de retorno são regra do app, sem fonte específica.
*/
(function () {
  'use strict';

  if (!RR.documentosMotor) return;

  var SEM = 'hipotensao_sem_choque';
  var ANTI = ['anti_hipertensivo', 'betabloqueador', 'bloqueador_calcio', 'diuretico'];
  function usaAnti(ctx, u) { return ANTI.some(function (id) { return u.marcado(ctx, id); }); }
  function altera(ctx, u, ids) { return ids.some(function (id) { return u.achadoPior(ctx, id) === 'alterado'; }); }

  var hipoteses = {
    septico: { nome: 'Choque séptico', cid: 'A41.9', dd: 'choque hipovolêmico, crise adrenal, choque cardiogênico' },
    hemorragico: { nome: 'Choque hemorrágico', cid: 'R57.1', dd: 'choque hipovolêmico por desidratação, choque séptico' },
    hipovolemico: { nome: 'Choque hipovolêmico', cid: 'R57.1', dd: 'hemorragia oculta, choque séptico, crise adrenal' },
    cardiogenico: { nome: 'Choque cardiogênico', cid: 'R57.0', dd: 'tromboembolismo pulmonar, tamponamento cardíaco, arritmia' },
    arritmia: { nome: 'Arritmia com instabilidade', cid: 'I49.9', dd: 'choque cardiogênico, intoxicação por medicamento, distúrbio do potássio' },
    tep: { nome: 'Tromboembolismo pulmonar com instabilidade', cid: 'I26.9', dd: 'choque cardiogênico, tamponamento cardíaco, pneumotórax hipertensivo' },
    tamponamento: { nome: 'Tamponamento cardíaco', cid: 'I31.9', dd: 'tromboembolismo pulmonar, choque cardiogênico, pneumotórax hipertensivo' },
    pneumotorax_hipertensivo: { nome: 'Pneumotórax hipertensivo', cid: 'J93.0 (traumático: S27.0)', dd: 'tamponamento cardíaco, hemotórax, tromboembolismo pulmonar' },
    anafilatico: { nome: 'Choque anafilático', cid: 'T78.2', dd: 'choque séptico, reação vasovagal, crise de asma' },
    neurogenico: { nome: 'Choque neurogênico', cid: 'R57.8', dd: 'choque hemorrágico associado ao trauma' },
    adrenal: { nome: 'Crise adrenal', cid: 'E27.2', dd: 'choque séptico, choque hipovolêmico' },
    medicamentoso: { nome: 'Hipotensão por medicamento', cid: 'I95.2', dd: 'choque cardiogênico, arritmia, choque séptico' },
    hipotensao_sem_choque: { nome: 'Hipotensão sem sinais de choque', cid: 'I95.9', dd: 'desidratação, efeito de medicamento, infecção em fase inicial' }
  };

  // Reserva para quando choque.js não trouxer a frase, e nome curto para "Não informado"
  var frases = {
    sintoma_agora: { rotulo: 'sintomas no momento', sim: 'Refere sintomas no momento da avaliação', nao: 'Sem sintomas no momento da avaliação' },
    pa_habitual_baixa: { rotulo: 'pressão habitual', sim: 'Refere pressão habitualmente baixa', nao: 'Nega pressão habitualmente baixa' },
    febre_infeccao: { rotulo: 'febre ou sinais de infecção', sim: 'Refere febre ou sintomas de infecção', nao: 'Nega febre e sintomas de infecção' },
    sangramento_visivel: { rotulo: 'sangramento visível', sim: 'Refere sangramento visível', nao: 'Nega sangramento visível' },
    melena_hematemese: { rotulo: 'melena ou hematêmese', sim: 'Refere sangramento digestivo', nao: 'Nega melena e hematêmese' },
    trauma_recente: { rotulo: 'trauma recente', sim: 'Refere trauma recente', nao: 'Nega trauma recente' },
    vomito_diarreia: { rotulo: 'vômitos ou diarreia', sim: 'Refere perdas gastrointestinais', nao: 'Nega vômitos e diarreia' },
    dor_toracica: { rotulo: 'dor torácica', sim: 'Refere dor torácica', nao: 'Nega dor torácica' },
    dispneia: { rotulo: 'dispneia', sim: 'Refere dispneia', nao: 'Nega dispneia' },
    dor_abdominal: { rotulo: 'dor abdominal', sim: 'Refere dor abdominal', nao: 'Nega dor abdominal' },
    sincope: { rotulo: 'síncope', sim: 'Refere síncope', nao: 'Nega síncope' },
    exposicao_alergeno: { rotulo: 'exposição a alérgeno', sim: 'Refere exposição a possível alérgeno antes do quadro', nao: 'Nega exposição a alérgeno' },
    parou_corticoide: { rotulo: 'interrupção de corticoide', sim: 'Refere interrupção recente de corticoide', nao: 'Nega interrupção de corticoide' },
    excesso_remedio: { rotulo: 'dose de medicamento acima da habitual', sim: 'Refere uso de medicamento acima da dose habitual', nao: 'Nega uso de medicamento acima da dose habitual' },
    atraso_menstrual: { rotulo: 'atraso menstrual', sim: 'Refere atraso menstrual', nao: 'Nega atraso menstrual' },
    diurese_baixa: { rotulo: 'diurese', sim: 'Refere redução da diurese', nao: 'Nega redução da diurese' }
  };

  // Não presumidos se a hipótese não for a hipotensão sem choque, nem depois de reavaliação
  var GRAVIDADE = ['estado_geral', 'neurologico', 'perfusao', 'ausculta_cardiaca', 'ausculta_pulmonar', 'pele', 'mucosas'];

  function exameTipico(ctx, hip, id, u) {
    var s = u.sinais(ctx), sim = function (k) { return u.houveSim(ctx, k); };
    if (id === 'perfusao') return null;   // é o que separa choque de PA baixa: tem de ser examinada
    if (GRAVIDADE.indexOf(id) >= 0) {
      if (hip !== SEM || s.rebaixado || s.febril || s.respiratorio) return null;
      if ((id === 'mucosas' || id === 'estado_geral') && sim('vomito_diarreia')) return null;
      if (id === 'estado_geral' && (sim('sintoma_agora') || sim('melena_hematemese') || sim('sangramento_visivel') || altera(ctx, u, ['mucosas', 'neurologico', 'pele']))) return null;
      if (id === 'neurologico' && sim('trauma_recente')) return null;
      if (id === 'ausculta_pulmonar' && sim('dispneia')) return null;
      return undefined;
    }
    if (id === 'abdome') {
      return !hip || ['septico', 'hemorragico', 'hipovolemico', 'adrenal'].indexOf(hip) >= 0 ||
        ['dor_abdominal', 'vomito_diarreia', 'melena_hematemese', 'trauma_recente', 'atraso_menstrual'].some(sim) ? null : undefined;
    }
    if (id === 'mmii') return !hip || ['tep', 'cardiogenico', 'septico'].indexOf(hip) >= 0 || sim('trauma_recente') || u.achado(ctx, 'us_vv_mmii') === 'alterado' ? null : undefined;
    return undefined;
  }

  // Sem dose. Não manda repetir o que já foi feito nem o que a melhora dispensou.
  function plano(ctx, hip, u) {
    var fez = function (c) { return u.fez(ctx, c); }, melhor = u.melhorou(ctx), alergia = u.marcado(ctx, 'alergia_conhecida');
    var esquerdo = u.ladoEsquerdo(ctx), l = [];
    var acesso = fez('acesso') ? '' : 'Acesso venoso calibroso, de preferência dois';
    var volume = melhor ? 'Sem necessidade de novo volume no momento; repetir só se a má perfusão voltar' :
      fez('volume') ? 'Novo volume só se persistir má perfusão e a etapa anterior tiver sido bem tolerada' : 'Cristaloide EV em etapas, com reavaliação da ausculta e da perfusão a cada uma';
    var vaso = fez('vasopressor') ? 'Ajustar o vasopressor pela PA e pela perfusão e vigiar o local da infusão' :
      melhor ? '' : 'Vasopressor se a hipotensão persistir, sem esperar acesso central';
    var ecg = fez('ecg') ? '' : 'ECG de 12 derivações';

    switch (hip) {
      case 'septico':
        l = [fez('antibiotico') ? 'Antimicrobiano já iniciado; manter os horários das próximas doses' :
          'Antimicrobiano de amplo espectro sem atraso, sem esperar exames' + (alergia ? '; há alergia conhecida, conferir a substância antes de escolher' : ', após perguntar sobre alergia'),
        acesso, volume, vaso, 'Procurar e controlar o foco da infecção'];
        if (u.marcado(ctx, 'corticoide_cronico') || u.houveSim(ctx, 'parou_corticoide')) l.push(fez('corticoide') ? '' : 'Uso de corticoide: tratar também a possível crise adrenal');
        break;
      case 'hemorragico':
        l = [fez('hemostasia') ? 'Manter o controle do sangramento e reavaliar o local' : 'Controlar o sangramento acessível', acesso,
          melhor ? volume : 'Volume em pequenas etapas, só o necessário para manter a perfusão, até haver hemocomponente',
          'Controle definitivo do sangramento no hospital de destino, sem atrasar a saída', 'Evitar hipotermia'];
        if (u.marcado(ctx, 'anticoagulante')) l.push('Em uso de anticoagulante: suspender e discutir reversão com o hospital de destino');
        if (u.marcado(ctx, 'antiagregante_aine')) l.push('Suspender AINE; discutir o antiagregante com o hospital de destino');
        if (u.houveSim(ctx, 'atraso_menstrual')) l.push('Atraso menstrual com hipotensão: suspeita de gestação ectópica, com avaliação ginecológica de emergência e beta-hCG sem atrasar a transferência');
        break;
      case 'hipovolemico':
        l = [acesso, melhor ? volume : fez('volume') ? 'Seguir a reposição conforme perfusão e diurese' : volume, 'Dosar eletrólitos e função renal', 'Tratar a causa da perda e excluir sangramento oculto'];
        break;
      case 'cardiogenico':
        l = [ecg, 'Evitar volume em bolus se houver congestão pulmonar', fez('inotropico') ? 'Ajustar o inotrópico pela perfusão e vigiar arritmia' : '', vaso,
          'Oxigênio se houver hipoxemia', 'Discutir reperfusão imediata com o hospital de destino se o ECG sugerir infarto'];
        break;
      case 'arritmia':
        l = [ecg, fez('cardioversao') || fez('marcapasso') || fez('atropina') || fez('antiarritmico') ? 'Repetir o ECG e vigiar recorrência da arritmia' :
          'Tratar o ritmo conforme o ECG: taquiarritmia instável com cardioversão sincronizada; bradicardia instável com atropina e marca-passo transcutâneo',
        'Procurar isquemia, distúrbio do potássio e efeito de medicamento'];
        break;
      case 'tep':
        l = [ecg, 'Evitar volume em excesso, pelo risco de dilatar mais o ventrículo direito', vaso,
          fez('trombolise') ? 'Vigiar sangramento após a trombólise' : 'Discutir trombólise com o hospital de destino e checar contraindicações',
          fez('heparina') ? 'Manter a anticoagulação já iniciada' : 'Anticoagulação se não houver contraindicação', 'Oxigênio se houver hipoxemia'];
        break;
      case 'tamponamento':
        l = [fez('pericardio') ? 'Vigiar recidiva do derrame e da hipotensão' : 'Drenagem do pericárdio com urgência, no local mais próximo com recurso',
          'Evitar diurético e, se possível, ventilação com pressão positiva', melhor ? '' : 'Volume em etapa pequena, só como ponte'];
        break;
      case 'pneumotorax_hipertensivo':
        l = fez('drenagem') ? ['Manter o dreno em selo d\'água e reavaliar a ausculta'] : fez('descompressao') ? ['Drenagem de tórax em seguida à descompressão', 'Vigiar recidiva até o dreno estar funcionando'] :
          ['Descompressão torácica imediata, sem esperar radiografia, seguida de drenagem'];
        l.push('Evitar ventilação com pressão positiva antes da drenagem, se possível');
        break;
      case 'anafilatico':
        l = [fez('adrenalina') ? (melhor ? 'Manter adrenalina IM pronta para recorrência' : 'Reavaliar a resposta e repetir a adrenalina IM se persistir o choque') : 'Adrenalina intramuscular na face anterolateral da coxa como primeira medida',
          (esquerdo ? 'Decúbito lateral esquerdo' : 'Decúbito com pernas elevadas') + ', sem ficar em pé', acesso, volume];
        break;
      case 'neurogenico':
        l = [fez('coluna') ? 'Manter a restrição de movimento da coluna' : 'Restrição de movimento da coluna', 'Excluir hemorragia antes de atribuir a hipotensão à lesão medular', acesso, volume, vaso, 'Vigiar bradicardia, padrão respiratório e temperatura'];
        break;
      case 'adrenal':
        l = [fez('corticoide') ? 'Manter a hidrocortisona nos horários' : 'Hidrocortisona EV sem esperar a dosagem de cortisol', acesso, volume, 'Controlar glicemia, sódio e potássio', 'Procurar infecção como fator desencadeante'];
        break;
      case 'medicamentoso':
        l = ['Suspender o medicamento suspeito e registrar nome, dose e horário da última tomada', ecg, 'Contatar o centro de informação toxicológica (CIATox)', 'Controlar glicemia e potássio',
          fez('antidoto') || fez('glucagon') || fez('calcio') ? 'Vigiar o retorno dos sintomas após o antídoto' : 'Antídoto conforme o medicamento envolvido', vaso];
        break;
      case SEM:
        return [u.achado(ctx, 'perfusao') === 'normal' ? '' : 'Confirmar que a perfusão está normal antes de liberar',
          'Medir a PA em decúbito e em pé', 'Hidratação oral, se não houver restrição de líquidos',
          usaAnti(ctx, u) ? 'Revisar o anti-hipertensivo com o médico que acompanha; definir hoje se alguma dose deve ser adiada' : 'Seguimento na unidade de saúde',
          u.houveSim(ctx, 'sincope') ? ecg : ''];
      default:
        l = ['Definir se há choque pela perfusão, consciência e diurese, mesmo com PA normal', acesso, ecg, 'Glicemia capilar', 'Procurar perda de volume, infecção, causa cardíaca e obstrução'];
    }
    if (hip && hip !== 'medicamentoso' && usaAnti(ctx, u)) l.push('Não administrar os anti-hipertensivos de uso contínuo até estabilizar');
    if (esquerdo && hip !== 'anafilatico') l.push('Manter em decúbito lateral esquerdo');
    if (esquerdo) l.push('Solicitar avaliação obstétrica');
    return l;
  }

  var RECURSO = {
    septico: 'terapia intensiva, vasopressor em bomba e controle do foco',
    hemorragico: 'hemocomponentes e controle definitivo do sangramento (cirurgia, endoscopia)',
    hipovolemico: 'monitorização contínua, laboratório e investigação da causa',
    cardiogenico: 'terapia intensiva cardiológica, ecocardiograma e hemodinâmica',
    arritmia: 'monitorização contínua, cardiologia e marca-passo se indicado',
    tep: 'terapia intensiva, angiotomografia e reperfusão',
    tamponamento: 'ecocardiograma e drenagem do pericárdio',
    pneumotorax_hipertensivo: 'cirurgia torácica ou geral e terapia intensiva',
    anafilatico: 'terapia intensiva e observação prolongada',
    neurogenico: 'tomografia, neurocirurgia ou ortopedia e terapia intensiva',
    adrenal: 'terapia intensiva, laboratório seriado e endocrinologia',
    medicamentoso: 'terapia intensiva e suporte toxicológico'
  };

  function encaminhar(ctx, hip, destino, u) {
    if (hip === SEM && destino !== 'transferencia') {
      return { para: 'Unidade Básica de Saúde ou médico que acompanha', emergencia: false, urgencia: usaAnti(ctx, u) ? 'prioritária, para revisar a medicação' : 'eletiva',
        motivo: usaAnti(ctx, u) ? 'episódio de hipotensão em uso de anti-hipertensivo; revisar doses e horários e controlar a PA' : 'episódio de hipotensão sem sinais de choque; controle da PA e investigação da causa' };
    }
    if (!hip && destino !== 'transferencia') return { emergencia: false, urgencia: 'a definir após completar a avaliação', motivo: 'hipotensão ou má perfusão a esclarecer' };
    return { para: 'Hospital de referência' + (RECURSO[hip] && /terapia intensiva/.test(RECURSO[hip]) ? ' com UTI' : ''), emergencia: true, urgencia: 'emergência, transferência imediata',
      motivo: (hip === SEM ? 'hipotensão com sinal de alarme' : hip ? 'instabilidade hemodinâmica' : 'hipotensão ou má perfusão de causa não definida') + '; necessita de ' + (RECURSO[hip] || 'monitorização contínua e investigação não disponíveis nesta unidade') };
  }

  function indicacao(ctx, hip, ids, u) {
    var l = [], sim = function (k, t) { if (u.houveSim(ctx, k)) l.push(t); };
    l.push(u.houveHipotensao(ctx) ? 'hipotensão' : altera(ctx, u, ['perfusao', 'livedo', 'extremidades']) ? 'má perfusão' : 'avaliação de hipotensão ou má perfusão');
    if (u.houveFebre(ctx)) l.push('febre'); else sim('febre_infeccao', 'suspeita de infecção');
    sim('sangramento_visivel', 'sangramento'); sim('melena_hematemese', 'sangramento digestivo'); sim('trauma_recente', 'trauma recente');
    sim('vomito_diarreia', 'perdas gastrointestinais'); sim('dor_toracica', 'dor torácica'); sim('dispneia', 'dispneia');
    sim('dor_abdominal', 'dor abdominal'); sim('sincope', 'síncope'); sim('atraso_menstrual', 'atraso menstrual'); sim('diurese_baixa', 'diurese reduzida');
    var q = (RR.queixas.choque || {}).hipoteses, h = (Array.isArray(q) ? q : []).filter(function (x) { return x && x.id === hip; })[0] || hipoteses[hip];
    if (h && hip !== SEM) l.push('hipótese: ' + String(h.nome).charAt(0).toLowerCase() + String(h.nome).slice(1));
    return l.join('; ');
  }

  var ALARME = 'Volte na hora ou ligue 192 se tiver desmaio, confusão, falta de ar, dor no peito, pele fria e suada ou fraqueza que não passa ao deitar.';
  var ALARME2 = 'Volte também se tiver febre, sangramento, fezes pretas, vômitos ou diarreia que não param, dor forte na barriga ou se urinar muito pouco.';

  RR.documentos.choque = RR.documentosMotor.criar('choque', {
    hipoteses: hipoteses,
    semHipotese: 'Hipotensão ou má perfusão a esclarecer',
    consulta: function (ctx, hip, u) {
      return u.houveHipotensao(ctx) ? 'hipotensão' : altera(ctx, u, ['perfusao', 'livedo', 'extremidades']) ? 'sinais de má perfusão' : 'suspeita de hipotensão ou má perfusão';
    },
    frases: frases,
    sintomas: { sintoma_agora: 'sintomas de baixo fluxo', dor_toracica: 'dor torácica', dispneia: 'dispneia', dor_abdominal: 'dor abdominal', sangramento_visivel: 'sangramento visível', sincope: 'síncope', diurese_baixa: 'redução da diurese' },
    // Só entra se a pergunta não for essencial em choque.js
    tipico: {
      septico: { febre_infeccao: 'sim' },
      hipovolemico: { vomito_diarreia: 'sim' },
      anafilatico: { exposicao_alergeno: 'sim' },
      neurogenico: { trauma_recente: 'sim' }
    },
    contradizTipico: function (ctx, hip, id, valor, u) {
      // Hipovolemia por queimadura ou outra perda já registrada: não presumir vômito ou diarreia
      return id === 'vomito_diarreia' && u.achadoPior(ctx, 'pele') === 'alterado';
    },
    conflitos: [
      { e: ['perfusao'], quando: function (ctx, u) { return u.achado(ctx, 'perfusao') === 'normal' && (u.achado(ctx, 'livedo') === 'alterado' || u.achado(ctx, 'extremidades') === 'alterado'); }, motivo: 'perfusão normal com livedo ou extremidades alteradas' },
      { r: ['febre_infeccao'], quando: function (ctx, u) { return u.resposta(ctx, 'febre_infeccao') === 'nao' && u.houveFebre(ctx); }, motivo: 'negou febre, mas a temperatura medida está elevada' },
      { r: ['melena_hematemese'], e: ['toque_retal'], quando: function (ctx, u) { return u.resposta(ctx, 'melena_hematemese') === 'nao' && u.achado(ctx, 'toque_retal') === 'alterado'; }, motivo: 'negou sangramento digestivo, mas o toque retal está alterado' },
      { r: ['sintoma_agora'], e: ['neurologico'], quando: function (ctx, u) { return u.resposta(ctx, 'sintoma_agora') === 'nao' && (u.achado(ctx, 'neurologico') === 'alterado' || u.sinais(ctx).rebaixado); }, motivo: 'sem sintomas referidos, mas o exame neurológico ou o Glasgow está alterado' },
      { r: ['dor_abdominal'], e: ['abdome'], quando: function (ctx, u) { return u.resposta(ctx, 'dor_abdominal') === 'nao' && u.achado(ctx, 'abdome') === 'alterado'; }, motivo: 'negou dor abdominal, mas o abdome está alterado' }
    ],
    exameTipico: exameTipico,
    exameGravidade: GRAVIDADE,
    episodio: { transporte_longe: 'Transporte demorado até o hospital de referência' },
    rotulos: {
      estado_geral: 'estado geral', perfusao: 'enchimento capilar e pulsos', extremidades: 'extremidades', livedo: 'livedo', jugulares: 'jugulares', ausculta_pulmonar: 'ausculta pulmonar',
      ausculta_cardiaca: 'ausculta cardíaca', abdome: 'abdome', toque_retal: 'toque retal', pele: 'pele', mucosas: 'mucosas e orofaringe', neurologico: 'exame neurológico', mmii: 'membros inferiores',
      elevacao_pernas: 'elevação passiva das pernas', us_coracao: 'ultrassom do coração', us_veia_cava: 'ultrassom da veia cava', us_pulmao: 'ultrassom do pulmão', us_abdome_fast: 'FAST', us_vv_mmii: 'ultrassom venoso de membros inferiores'
    },
    plano: plano,
    vigiar: 'PA, enchimento capilar, consciência e diurese',
    retorno: 'Retornar imediatamente se houver desmaio, confusão, falta de ar, dor torácica, febre, sangramento, vômitos ou diarreia persistentes ou redução da urina',
    receita: {},
    semReceita: function (ctx, hip) {
      if (hip === SEM) return '';
      return hip ? 'Sem receita para casa: suspeita de choque ou de causa grave de hipotensão. O tratamento é na unidade e no hospital de destino.' :
        'Sem receita para casa: a hipótese ainda não foi definida.';
    },
    orientacoes: {
      geral: ['Ainda não há receita para casa. Aguarde a reavaliação do médico.', ALARME, ALARME2],
      transferencia: ['Você vai para um hospital com mais recursos. Não há receita para casa.', 'Leve a lista dos remédios que usa, com a dose e o horário da última tomada.'],
      hipotensao_sem_choque: [
        'Sua pressão está baixa, mas a avaliação não mostrou sinais de gravidade.',
        'Levante devagar: sente na beira da cama por alguns minutos antes de ficar em pé.',
        'Se sentir tontura, sente ou deite na hora e eleve as pernas.',
        'Evite bebida alcoólica e ficar muito tempo em pé parado.',
        'Não dirija enquanto tiver tontura.',
        ALARME, ALARME2
      ]
    },
    ajustarOrientacoes: function (ctx, hip, u, l) {
      if (hip !== SEM) return [l.length && /^Ainda/.test(l[0]) ? l[0] : 'Não há receita para casa. Aguarde a decisão do médico.', ALARME, ALARME2];
      if (u.ladoEsquerdo(ctx)) l = l.map(function (t) { return t.replace('sente ou deite na hora e eleve as pernas', 'sente ou deite do lado esquerdo na hora'); });
      var limita = ['cardiopatia', 'drc', 'hepatopatia'].some(function (id) { return u.marcado(ctx, id); });
      var meio = [limita ? 'Beba líquidos dentro do limite que o seu médico já orientou. Não aumente por conta própria.' :
        'Beba água várias vezes ao dia. Se você tem doença do coração, dos rins ou do fígado, respeite o limite que o seu médico orientou.'];
      if (usaAnti(ctx, u)) {
        meio.push('Pergunte ao médico, antes de sair, se deve tomar hoje o remédio da pressão. Não pare nem mude a dose por conta própria.');
        meio.push('Marque consulta com o médico que acompanha a sua pressão para rever a dose. Leve a lista dos remédios e as medidas da pressão.');
      } else meio.push('Marque consulta na unidade de saúde para medir a pressão de novo.');
      return l.slice(0, 1).concat(meio, l.slice(1));
    },
    encaminhar: encaminhar,
    indicacao: indicacao,
    central: function (ctx, hip, destino, u) {
      var emerg = encaminhar(ctx, hip, destino, u).emergencia;
      return {
        vaga: emerg ? 'emergência' : '',
        leito: !emerg ? '' : /terapia intensiva/.test(RECURSO[hip] || '') ? 'UTI adulto' : 'leito monitorizado adulto, avaliar UTI',
        recurso: RECURSO[hip] || (emerg ? 'monitorização contínua e investigação' : ''),
        internamento: u.marcado(ctx, 'cirurgia_recente') ? 'cirurgia recente, hospital e data ___' : ''
      };
    }
  });
})();
