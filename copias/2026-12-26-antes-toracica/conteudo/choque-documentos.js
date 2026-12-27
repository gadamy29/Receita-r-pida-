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
  - Alvo de PAM no trauma craniano (80 mmHg ou mais) e na lesão medular (75 a 80 ou mais): diretriz europeia de trauma 2023
    e Global Spine J 2024, conforme relatorios/2026-12-26-choque-revisao.md (D2 e D25).
  - Dengue: Ministério da Saúde, fluxograma do manejo clínico (ano não informado no arquivo): grupo C interna por no mínimo 48 h,
    com reavaliação clínica em 1 h e laboratorial em 2 h; grupo D, expansão imediata. Notificar todo caso suspeito.
    https://www.gov.br/saude/pt-br/composicao/svsa/coes/arboviroses/publicacoes/fluxograma-do-manejo-clinico-da-dengue.pdf
    O fluxograma não trata de AAS e AINE. Essa proibição vem de choque.js e do app antigo, que citam o Ministério da Saúde (a conferir).
  - Dissecção: medir PA e pulsos nos membros, cirurgia e tomografia no destino, não usar vasodilatador isolado: Manual MSD, dez/2024.
    https://www.msdmanuals.com/pt/profissional/cardiologia/doen%C3%A7as-da-aorta-e-seus-ramos/dissec%C3%A7%C3%A3o-da-aorta
    "Sem AAS, anticoagulante e trombolítico" vem da revisão (R10); a página do MSD não fala disso.
*/
(function () {
  'use strict';

  if (!RR.documentosMotor) return;

  var SEM = 'hipotensao_sem_choque';
  var ANTI = ['anti_hipertensivo', 'betabloqueador', 'bloqueador_calcio', 'diuretico'];
  function usaAnti(ctx, u) { return ANTI.some(function (id) { return u.marcado(ctx, id); }); }
  function altera(ctx, u, ids) { return ids.some(function (id) { return u.achadoPior(ctx, id) === 'alterado'; }); }
  function limitaLiquido(ctx, u) { return ['cardiopatia', 'drc', 'hepatopatia'].some(function (id) { return u.marcado(ctx, id); }); }
  function mafFluxo(ctx, u) { return u.houveHipotensao(ctx) || altera(ctx, u, ['perfusao', 'extremidades', 'livedo', 'neurologico']); }
  // Pergunta ou exame, conforme choque.js registrar o item
  function ecgLido(ctx, u) {
    return u.fez(ctx, 'ecg') || ['ecg_normal', 'supra_st', 'onda_p'].some(function (id) { return u.resposta(ctx, id) || u.achado(ctx, id); });
  }

  // Trauma craniano: marcado, ou trauma com Glasgow abaixo de 15 e pergunta sem resposta
  function tce(ctx, u) {
    return u.houveSim(ctx, 'trauma_cranio') || (u.houveSim(ctx, 'trauma_recente') && u.resposta(ctx, 'trauma_cranio') !== 'nao' &&
      u.momentos(ctx).some(function (m) { return u.sinais(m).rebaixado; }));
  }
  function medula(ctx, u) { return u.houveSim(ctx, 'deficit_motor'); }
  // '' = a pressão mais baixa pode ser aceita
  function alvoTrauma(ctx, u) {
    if (tce(ctx, u)) return 'Trauma craniano: não aceitar pressão baixa; manter PAM de 80 mmHg ou mais, com SF 0,9% e vasopressor se preciso';
    if (medula(ctx, u)) return 'Déficit motor após trauma: não aceitar pressão baixa; manter PAM de 75 a 80 mmHg ou mais, com volume e vasopressor se preciso';
    if (u.houveSim(ctx, 'trauma_recente') && (u.resposta(ctx, 'trauma_cranio') !== 'nao' || u.resposta(ctx, 'deficit_motor') !== 'nao')) {
      return 'Definir se há trauma craniano ou déficit motor; até lá, não aceitar pressão baixa como alvo';
    }
    return '';
  }

  // Dengue: 'D' choque, 'C' sinal de alarme, 'perguntar' alarme não pesquisado, 'sem_alarme', '' sem suspeita
  function dengue(ctx, u) {
    if (!u.houveSim(ctx, 'dengue_suspeita')) return '';
    var estreita = u.momentos(ctx).some(function (m) { var s = u.sinais(m); return s.pas !== null && s.pad !== null && s.pas - s.pad < 20; });
    if (u.houveHipotensao(ctx) || altera(ctx, u, ['perfusao', 'extremidades', 'livedo']) || estreita) return 'D';
    // Letargia é sinal de alarme no fluxograma
    if (u.houveSim(ctx, 'dengue_alarme') || altera(ctx, u, ['neurologico'])) return 'C';
    return u.resposta(ctx, 'dengue_alarme') === 'nao' ? 'sem_alarme' : 'perguntar';
  }
  // Hipovolemia ou efeito de remédio sem choque nem hipotensão em nenhum momento: pode ir para casa se a queixa liberar
  function leve(ctx, hip, u) {
    if (hip !== 'hipovolemico' && hip !== 'medicamentoso') return false;
    var d = u.destino(ctx, hip);
    return d === 'alta' || (d !== 'transferencia' && !mafFluxo(ctx, u) && !u.marcado(ctx, 'queimadura_extensa') && ['C', 'D'].indexOf(dengue(ctx, u)) < 0);
  }

  function infarto(ctx, u) { return u.houveSim(ctx, 'supra_st'); }
  function vd(ctx, u) { return u.houveSim(ctx, 'v4r') || (u.houveSim(ctx, 'supra_inferior') && u.resposta(ctx, 'v4r') !== 'nao'); }
  function ectopica(ctx, u) {
    var gravida = u.houveSim(ctx, 'atraso_menstrual') || (ctx.pac && ctx.pac.gestante === true && ctx.pac.sexo !== 'M' && !u.ladoEsquerdo(ctx));
    return gravida && (u.houveHipotensao(ctx) || u.houveSim(ctx, 'dor_abdominal') || u.houveSim(ctx, 'sincope') || altera(ctx, u, ['us_abdome_fast']));
  }
  function aneurisma(ctx, u) {
    var i = ctx.pac ? Number(ctx.pac.idade) : NaN;
    return altera(ctx, u, ['pulsacao_abdominal', 'us_aorta']) || (i > 60 && u.houveSim(ctx, 'dor_costas') && (mafFluxo(ctx, u) || u.houveSim(ctx, 'sincope')));
  }
  // Atual primeiro; se já corrigiu, vale a avaliação em que a arritmia apareceu
  function tipoArritmia(ctx, u) {
    var l = [ctx].concat(u.momentos(ctx));
    for (var i = 0; i < l.length; i++) {
      var f = u.sinais(l[i]).fc;
      if (f !== null && f < 50) return 'bradi';
      if (f !== null && (f >= 150 || (f >= 100 && u.resposta(l[i], 'onda_p') === 'nao'))) return 'taqui';
    }
    return '';
  }
  // Sem timpanismo nem deslizamento ausente, o lado mudo ainda pode ser sangue
  function faltaPercutir(ctx, u) { return !u.houveSim(ctx, 'timpanismo') && !altera(ctx, u, ['us_deslizamento']) && !u.fez(ctx, 'descompressao') && !u.fez(ctx, 'drenagem'); }
  // Nome conforme o paciente e causa associada. CID da causa: a conferir.
  function ajustarHipotese(ctx, hip, u) {
    var a = [];
    if ((hip === 'cardiogenico' || hip === 'arritmia') && infarto(ctx, u)) {
      a.push('infarto com supradesnivelamento de ST (CID I21.9)' + (u.houveSim(ctx, 'v4r') ? ', com acometimento do ventrículo direito' : vd(ctx, u) ? ', parede inferior, ventrículo direito a avaliar em V4R' : ''));
    }
    if (hip === 'hemorragico') {
      if (ectopica(ctx, u)) a.push('suspeita de gestação ectópica rota (CID O00.9)');
      if (aneurisma(ctx, u)) a.push('suspeita de aneurisma roto da aorta abdominal (CID I71.3)');
    }
    if (hip === 'pneumotorax_hipertensivo' && faltaPercutir(ctx, u)) {
      return { nome: 'Murmúrio abolido de um lado, com instabilidade: pneumotórax hipertensivo ou hemotórax a definir pela percussão', associados: a };
    }
    if (hip === 'infeccao_sem_sepse') {
      [['foco_urina', 'foco urinário provável'], ['foco_pulmao', 'foco pulmonar provável'], ['foco_pele', 'foco em pele provável'], ['foco_meninge', 'foco meníngeo a afastar']].forEach(function (f) { if (u.houveSim(ctx, f[0])) a.push(f[1]); });
    }
    if (hip === 'medicamentoso' && !u.houveHipotensao(ctx)) {
      return { nome: u.houveSim(ctx, 'excesso_remedio') ? 'Uso de medicamento acima da dose, sem hipotensão medida' : 'Possível efeito de medicamento, sem hipotensão medida', cid: 'T50.9', cidOpcoes: 'T50.9 (medicamento não especificado); trocar pelo CID do medicamento', associados: a };
    }
    return a.length ? { associados: a } : null;
  }
  // Situação hemodinâmica e resposta ao que já foi feito, para o motivo do encaminhamento
  function situacao(ctx, u) {
    var s = u.sinais(ctx), t = mafFluxo(ctx, u) ? 'instabilidade hemodinâmica' : 'risco de instabilidade hemodinâmica', reavaliado = (ctx.medidas || []).length > 0;
    if (u.fez(ctx, 'volume')) {
      t += !reavaliado || s.pas === null ? ', com resposta ao volume ainda não registrada' : u.melhorou(ctx) ? ', com melhora após volume' :
        s.hipotenso || u.achado(ctx, 'perfusao') === 'alterado' ? ', sem resposta adequada ao volume' : ', com PA recuperada após volume e perfusão a reavaliar';
    }
    if (u.fez(ctx, 'vasopressor')) t += ', em uso de vasopressor';
    return t;
  }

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
    disseccao: { nome: 'Dissecção de aorta', cid: 'I71.0', dd: 'infarto agudo do miocárdio, tromboembolismo pulmonar, tamponamento cardíaco' },
    choque_a_esclarecer: { nome: 'Choque de causa a esclarecer', cid: 'R57.9', dd: 'choque hemorrágico, choque séptico, choque cardiogênico, tromboembolismo pulmonar' },
    infeccao_sem_sepse: { nome: 'Infecção sem sinais de sepse', cid: 'A49.9 (a confirmar)', dd: 'sepse em fase inicial, dengue, tromboembolismo pulmonar' },
    hipotensao_sem_choque: { nome: 'Hipotensão sem sinais de choque', cid: 'I95.9', dd: 'desidratação, efeito de medicamento, infecção em fase inicial' }
  };

  // Reserva para quando choque.js não trouxer a frase, e nome curto para "Não informado"
  var frases = {
    sintoma_agora: { rotulo: 'sintomas no momento', sim: 'Refere sintomas no momento da avaliação', nao: 'Sem sintomas no momento da avaliação' },
    pa_habitual_baixa: { rotulo: 'pressão habitual', sim: 'Refere pressão habitualmente baixa', nao: 'Nega pressão habitualmente baixa' },
    febre_infeccao: { rotulo: 'febre', sim: 'Refere febre', nao: 'Nega febre' },
    suspeita_infeccao: { rotulo: 'sintoma ou foco de infecção', sim: 'Refere sintomas sugestivos de infecção', nao: 'Nega sintomas de foco infeccioso' },
    dor_rasga: { rotulo: 'dor súbita que rasga ou vai para as costas', sim: 'Refere dor súbita e lancinante', nao: 'Nega dor súbita e lancinante' },
    dengue_suspeita: { rotulo: 'suspeita de dengue', sim: 'Suspeita clínica de dengue', nao: 'Sem suspeita clínica de dengue' },
    dengue_alarme: { rotulo: 'sinais de alarme de dengue', sim: 'Presença de sinal de alarme de dengue', nao: 'Sem sinais de alarme de dengue' },
    excesso_cardiaco: { rotulo: 'se o excesso foi de betabloqueador ou bloqueador de cálcio', sim: 'Excesso de medicamento que age no coração', nao: 'Excesso não envolveu betabloqueador nem bloqueador de cálcio' },
    ecg_normal: { rotulo: 'resultado do ECG', sim: 'ECG sem alterações', nao: 'ECG com alteração' },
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
      return !hip || ['septico', 'hemorragico', 'hipovolemico', 'adrenal', 'disseccao'].indexOf(hip) >= 0 ||
        ['dor_abdominal', 'vomito_diarreia', 'melena_hematemese', 'trauma_recente', 'atraso_menstrual'].some(sim) ? null : undefined;
    }
    if (id === 'mmii') return !hip || ['tep', 'cardiogenico', 'septico', 'disseccao'].indexOf(hip) >= 0 || sim('trauma_recente') || u.achado(ctx, 'us_vv_mmii') === 'alterado' ? null : undefined;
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
    var ecg = ecgLido(ctx, u) ? '' : 'ECG de 12 derivações';
    var alvo = alvoTrauma(ctx, u), den = dengue(ctx, u), rasga = u.houveSim(ctx, 'dor_rasga');
    var semCoagulo = 'Dor súbita que rasga: não dar AAS, anticoagulante nem trombolítico até afastar dissecção de aorta';
    var planoBradi = fez('marcapasso') ? 'Manter o marca-passo e conferir a captura pelo pulso' : fez('atropina') || fez('adrenalina') ? 'Bradicardia: reavaliar a resposta e indicar marca-passo transcutâneo se persistir a instabilidade' :
      'Bradicardia instável: atropina e, sem resposta, marca-passo transcutâneo';
    // No infarto de ventrículo direito quem limita o volume é o pulmão
    var planoInfarto = !infarto(ctx, u) ? [] : [
      vd(ctx, u) ? 'Possível infarto de ventrículo direito: sem nitrato, morfina ou diurético; volume em etapa pequena só com pulmão limpo' : '',
      rasga ? semCoagulo : fez('aas') ? 'AAS já administrado; informar o horário ao hospital de destino' : 'AAS após afastar sangramento e dissecção',
      rasga ? '' : 'Combinar a reperfusão com o hospital de destino sem atraso; anticoagulante depois, em conjunto com ele'];
    var planoDengue = {
      D: ['Dengue com choque (grupo D): expansão com SF 0,9% sem esperar exame, com reavaliação a cada etapa', 'Após a resposta, seguir como grupo C, com internação por no mínimo 48 h'],
      C: ['Dengue com sinal de alarme (grupo C): internação por no mínimo 48 h e hidratação venosa', 'Reavaliação clínica em 1 h e laboratorial em 2 h, com hematócrito seriado', 'Solicitar hemograma, albumina e transaminases'],
      perguntar: ['Dengue suspeita: pesquisar sinais de alarme antes de definir a saída', 'Solicitar hemograma'],
      sem_alarme: ['Dengue sem sinal de alarme: hidratação oral, hemograma e reavaliação quando a febre ceder']
    }[den] || [];
    if (den) planoDengue = planoDengue.concat(['Sem AAS e sem anti-inflamatório', 'Notificar a suspeita de dengue']);

    if (leve(ctx, hip, u)) {
      if (hip === 'hipovolemico') {
        l = ['Reidratação oral; via venosa só se não tolerar líquidos'].concat(planoDengue, [
          u.houveSim(ctx, 'vomito_diarreia') ? 'Sem antidiarreico; manter a alimentação habitual' : 'Procurar e tratar a causa da perda',
          limitaLiquido(ctx, u) ? 'Definir a quantidade de líquido, por cardiopatia, doença renal ou do fígado' : '',
          usaAnti(ctx, u) ? 'Definir se anti-hipertensivo e diurético devem ser adiados enquanto durarem as perdas' : '']);
      } else {
        l = ['Registrar nome, dose e horário do medicamento e suspender ou adiar a próxima dose', ecg,
          u.houveSim(ctx, 'excesso_cardiaco') ? 'Excesso de betabloqueador ou bloqueador de cálcio: ECG e glicemia seriados e observação prolongada, mesmo sem sintomas' : 'Observar pelo tempo de ação do medicamento',
          u.houveSim(ctx, 'excesso_remedio') ? 'Discutir com o CIATox e perguntar se a ingestão foi intencional; se foi, avaliação de saúde mental antes da alta' : '',
          'Revisar a prescrição com o médico que acompanha'];
      }
      if (u.houveSim(ctx, 'sincope')) l.push(ecg);
      if (!u.essenciaisNormais(ctx)) l.push('Completar o exame físico essencial antes de liberar');
      return l.filter(function (s, i) { return s && l.indexOf(s) === i; });
    }

    switch (hip) {
      case 'septico':
        l = [fez('antibiotico') ? 'Antimicrobiano já iniciado; manter os horários das próximas doses' :
          'Antimicrobiano de amplo espectro sem atraso, sem esperar exames' + (u.resposta(ctx, 'alergia_betalactamico') === 'sim' ? ', sem betalactâmico, por reação grave prévia' : u.resposta(ctx, 'alergia_betalactamico') === 'nao' && !alergia ? '' : alergia ? '; há alergia conhecida, conferir a substância antes de escolher' : ', após perguntar sobre alergia'),
        acesso, volume, vaso, 'Procurar e controlar o foco da infecção'].concat(planoDengue);
        if (u.marcado(ctx, 'corticoide_cronico') || u.houveSim(ctx, 'parou_corticoide')) l.push(fez('corticoide') ? '' : 'Uso de corticoide: tratar também a possível crise adrenal');
        break;
      case 'hemorragico':
        l = [fez('hemostasia') ? 'Manter o controle do sangramento e reavaliar o local' : 'Controlar o sangramento acessível', acesso,
          alvo, melhor ? volume : alvo ? 'Volume em etapas até o alvo de pressão, e hemocomponente assim que houver' :
            u.houveSim(ctx, 'melena_hematemese') && !u.houveSim(ctx, 'trauma_recente') ? 'Volume em etapas, reavaliando a perfusão a cada uma, e hemocomponente cedo; sem aceitar pressão baixa como alvo' :
            'Volume em pequenas etapas, só o necessário para manter a perfusão, até haver hemocomponente',
          'Controle definitivo do sangramento no hospital de destino, sem atrasar a saída', 'Solicitar tipagem sanguínea e prova cruzada', 'Evitar hipotermia'];
        if (u.marcado(ctx, 'anticoagulante')) l.push('Em uso de anticoagulante: suspender e discutir reversão com o hospital de destino');
        if (u.marcado(ctx, 'antiagregante_aine')) l.push('Suspender AINE; discutir o antiagregante com o hospital de destino');
        if (ectopica(ctx, u)) l.push('Suspeita de gestação ectópica rota: avaliação ginecológica de emergência e beta-hCG, sem atrasar a transferência');
        if (aneurisma(ctx, u)) l.push('Suspeita de aneurisma roto da aorta abdominal: cirurgia vascular de emergência, sem esperar tomografia nesta unidade');
        break;
      case 'hipovolemico':
        l = planoDengue.concat([acesso, den === 'D' && !melhor && !fez('volume') ? '' : melhor ? volume : fez('volume') ? 'Seguir a reposição conforme perfusão e diurese' : volume, 'Dosar eletrólitos e função renal', 'Tratar a causa da perda e excluir sangramento oculto']);
        break;
      case 'cardiogenico':
        l = [ecg, tipoArritmia(ctx, u) === 'bradi' ? planoBradi : '', vd(ctx, u) ? '' : 'Evitar volume em bolus se houver congestão pulmonar', fez('inotropico') ? 'Ajustar o inotrópico pela perfusão e vigiar arritmia' : '', vaso,
          'Oxigênio se houver hipoxemia'].concat(planoInfarto.length ? planoInfarto : [rasga ? semCoagulo : 'Discutir reperfusão imediata com o hospital de destino se o ECG sugerir infarto']);
        break;
      case 'choque_a_esclarecer':
        l = [acesso, 'Monitorização e glicemia capilar', ecg, volume, vaso, 'Completar as perguntas essenciais e o ultrassom à beira do leito para definir o mecanismo', 'Procurar sangramento, infecção, arritmia, embolia, tamponamento e efeito de medicamento'];
        break;
      case 'infeccao_sem_sepse':
        l = [['foco_pulmao', 'foco_urina', 'foco_pele', 'foco_meninge'].some(function (id) { return u.houveSim(ctx, id); }) ? 'Tratar conforme o foco da infecção' : 'Definir o foco da infecção',
          'Antimicrobiano só se o foco indicar' + (u.resposta(ctx, 'alergia_betalactamico') === 'sim' ? ', sem betalactâmico, por reação grave prévia' : ''),
          'Hidratação por via oral, se não houver restrição de líquidos; sem indicação de expansão volêmica', 'Reavaliar PA, frequência respiratória, consciência e diurese antes de liberar'].concat(planoDengue);
        if (!u.essenciaisNormais(ctx)) l.push('Completar o exame essencial e esclarecer o que estiver alterado antes de liberar');
        return l;
      case 'disseccao':
        l = ['Sem AAS, sem anticoagulante e sem trombolítico', fez('aas') || fez('heparina') || fez('trombolise') ? 'Informar ao hospital de destino o antitrombótico já administrado, com dose e horário' : '',
          'Medir PA e pulsos nos dois braços', ecg, acesso, 'Tratar a dor',
          u.sinais(ctx).hipotenso ? 'Hipotensão na suspeita de dissecção: pensar em ruptura ou tamponamento; volume em etapas pequenas, só como ponte' :
            'Controle de frequência e pressão a combinar com o hospital de destino; não usar vasodilatador isolado',
          'Angiotomografia e avaliação cirúrgica no destino, sem atrasar a saída'];
        break;
      case 'arritmia':
        var tipo = tipoArritmia(ctx, u);
        l = [ecg, tipo === 'bradi' ? planoBradi : fez('cardioversao') || fez('antiarritmico') ? 'Repetir o ECG e vigiar recorrência da arritmia' :
          tipo === 'taqui' ? (u.resposta(ctx, 'onda_p') === 'nao' ? 'Taquiarritmia instável: cardioversão elétrica sincronizada' : 'Definir no ECG se há onda P antes de cada QRS; se for taquicardia sinusal, tratar a causa e não cardioverter') :
          'Definir o ritmo no ECG antes de tratar',
        'Procurar isquemia, distúrbio do potássio e efeito de medicamento'].concat(planoInfarto);
        break;
      case 'tep':
        l = [ecg, 'Evitar volume em excesso, pelo risco de dilatar mais o ventrículo direito', vaso,
          rasga ? semCoagulo : fez('trombolise') ? 'Vigiar sangramento após a trombólise' : 'Discutir trombólise com o hospital de destino e checar contraindicações',
          rasga ? '' : fez('heparina') ? 'Manter a anticoagulação já iniciada' : u.marcado(ctx, 'anticoagulante') ? 'Já usa anticoagulante: registrar nome e hora da última dose e discutir com o hospital de destino antes de nova dose' :
            'Anticoagulação após afastar sangramento, trauma, dissecção e derrame pericárdico', 'Oxigênio se houver hipoxemia'];
        break;
      case 'tamponamento':
        l = [fez('pericardio') ? 'Vigiar recidiva do derrame e da hipotensão' : 'Drenagem do pericárdio com urgência, no local mais próximo com recurso',
          'Evitar diurético e, se possível, ventilação com pressão positiva', melhor ? '' : 'Volume em etapa pequena, só como ponte'];
        break;
      case 'pneumotorax_hipertensivo':
        l = fez('drenagem') ? ['Manter o dreno em selo d\'água e reavaliar a ausculta'] : fez('descompressao') ? ['Drenagem de tórax em seguida à descompressão', 'Vigiar recidiva até o dreno estar funcionando'] :
          faltaPercutir(ctx, u) ? ['Percutir o tórax antes de puncionar: som timpânico indica descompressão imediata; som maciço sugere hemotórax ou derrame'] :
          ['Descompressão torácica imediata, sem esperar radiografia, seguida de drenagem'];
        l.push('Evitar ventilação com pressão positiva antes da drenagem, se possível');
        break;
      case 'anafilatico':
        l = [fez('adrenalina') ? (melhor ? 'Manter adrenalina IM pronta para recorrência' : 'Reavaliar a resposta e repetir a adrenalina IM se persistir o choque') : 'Adrenalina intramuscular na face anterolateral da coxa como primeira medida',
          (esquerdo ? 'Decúbito lateral esquerdo' : 'Decúbito com pernas elevadas') + ', sem ficar em pé', acesso, volume];
        break;
      case 'neurogenico':
        l = [fez('coluna') ? 'Manter a restrição de movimento da coluna' : 'Restrição de movimento da coluna', 'Excluir hemorragia antes de atribuir a hipotensão à lesão medular', alvo, acesso, volume, vaso, 'Vigiar bradicardia, padrão respiratório e temperatura'];
        break;
      case 'adrenal':
        l = [fez('corticoide') ? 'Manter a hidrocortisona nos horários' : 'Hidrocortisona EV sem esperar a dosagem de cortisol', acesso, volume, 'Controlar glicemia, sódio e potássio', 'Procurar infecção como fator desencadeante'];
        break;
      case 'medicamentoso':
        l = ['Suspender o medicamento suspeito e registrar nome, dose e horário da última tomada', ecg, 'Contatar o centro de informação toxicológica (CIATox)', 'Controlar glicemia e potássio',
          fez('antidoto') || fez('glucagon') || fez('calcio') ? 'Vigiar o retorno dos sintomas após o antídoto' : 'Antídoto conforme o medicamento envolvido', vaso,
          u.houveSim(ctx, 'excesso_remedio') ? 'Perguntar se a ingestão foi intencional' : ''];
        break;
      case SEM:
        return [u.essenciaisNormais(ctx) ? '' : 'Completar o exame essencial, com a perfusão, e esclarecer o que estiver alterado antes de liberar',
          'Medir a PA em decúbito e em pé', 'Hidratação oral, se não houver restrição de líquidos',
          usaAnti(ctx, u) ? 'Revisar o anti-hipertensivo com o médico que acompanha; definir hoje se alguma dose deve ser adiada' : 'Seguimento na unidade de saúde',
          u.houveSim(ctx, 'sincope') ? ecg : ''];
      default:
        l = ['Definir se há choque pela perfusão, consciência e diurese, mesmo com PA normal', acesso, ecg, 'Glicemia capilar', 'Procurar perda de volume, infecção, causa cardíaca e obstrução'];
    }
    if (alvo && hip !== 'hemorragico' && hip !== 'neurogenico') l.push(alvo);
    if (hip && hip !== 'medicamentoso' && usaAnti(ctx, u) && (hip !== 'disseccao' || u.sinais(ctx).hipotenso)) l.push('Não administrar os anti-hipertensivos de uso contínuo até estabilizar');
    // Na observação, o tempo já sai na linha do destino
    if (hip === 'anafilatico' && u.destino(ctx, hip) !== 'observacao') l.push('Observação por pelo menos 12 h após a resolução dos sintomas');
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
    medicamentoso: 'terapia intensiva e suporte toxicológico',
    disseccao: 'angiotomografia, cirurgia cardiovascular e terapia intensiva',
    choque_a_esclarecer: 'terapia intensiva, laboratório, imagem e definição da causa',
    infeccao_sem_sepse: 'leito clínico, investigação e tratamento do foco'
  };
  function recurso(ctx, hip, u) {
    if (hip === 'hipovolemico') {
      var d = dengue(ctx, u);
      if (d === 'D') return 'terapia intensiva, hematócrito seriado e hemocomponentes, por dengue com choque (grupo D)';
      if (d === 'C') return 'leito de internação por no mínimo 48 h, com hidratação venosa e hematócrito seriado, por dengue com sinal de alarme (grupo C)';
    }
    if (hip === 'hemorragico' && ectopica(ctx, u)) return 'cirurgia ginecológica de emergência e hemocomponentes';
    if (hip === 'hemorragico' && aneurisma(ctx, u)) return 'cirurgia vascular de emergência, hemocomponentes e terapia intensiva';
    if (hip === 'arritmia' && infarto(ctx, u)) return RECURSO.cardiogenico;
    if (hip === 'hemorragico' && tce(ctx, u)) return RECURSO.hemorragico + ', tomografia e neurocirurgia';
    if (hip === 'hemorragico' && medula(ctx, u)) return RECURSO.hemorragico + ', tomografia e avaliação da coluna';
    return RECURSO[hip] || '';
  }

  // A urgência sai do destino, no motor. A daqui só vale na alta sem sinal de alarme.
  function encaminhar(ctx, hip, destino, u) {
    var rec = recurso(ctx, hip, u), ubs = 'Unidade Básica de Saúde ou médico que acompanha', episodio = u.houveHipotensao(ctx) ? 'episódio de hipotensão' : 'suspeita de hipotensão, sem valor baixo registrado';
    if (destino !== 'transferencia' && (hip === SEM || !hip || hip === 'infeccao_sem_sepse' || leve(ctx, hip, u))) {
      var alta = destino === 'alta';
      return { para: alta ? ubs : '', urgencia: alta && (hip === 'medicamentoso' || usaAnti(ctx, u)) ? 'prioritária, para revisar a medicação' : 'eletiva',
        motivo: hip === 'medicamentoso' ? (u.houveSim(ctx, 'excesso_remedio') ? 'uso de medicamento acima da dose' : 'possível efeito de medicamento') + '; revisar doses e horários e controlar a PA' :
          hip === 'hipovolemico' ? 'perda de líquidos; reavaliar hidratação e PA' + (dengue(ctx, u) ? ', com suspeita de dengue' : '') :
          hip === 'infeccao_sem_sepse' ? 'infecção sem disfunção de órgão identificada; seguimento do foco' :
          !hip ? (alta ? 'seguimento da queixa que motivou o atendimento' : 'hipotensão ou má perfusão a esclarecer') :
          usaAnti(ctx, u) ? episodio + ', em uso de anti-hipertensivo; revisar doses e horários e controlar a PA' : episodio + (u.essenciaisNormais(ctx) ? ', sem sinais de choque' : '') + '; controle da PA e investigação da causa' };
    }
    var den = hip === 'hipovolemico' ? dengue(ctx, u) : '', nome = ajustarHipotese(ctx, hip, u) || {}, causa = (nome.associados || []).map(function (t) { return t.replace(/ \(CID [^)]*\)/, ''); }).join('; ');
    var base = hip === 'disseccao' ? 'suspeita de dissecção de aorta, sem AAS nem anticoagulante' : den === 'C' ? 'dengue com sinal de alarme' : den === 'D' ? 'dengue com choque' :
      hip === SEM ? 'hipotensão com sinal de alarme' : hip === 'choque_a_esclarecer' || !hip ? 'hipotensão ou má perfusão de causa não definida' : causa;
    return { para: destino === 'transferencia' ? 'Hospital de referência' + (hip === 'disseccao' ? ' com cirurgia cardiovascular' : '') + (/terapia intensiva/.test(rec) ? ' com UTI' : '') : '',
      motivo: (base ? base + '; ' : '') + situacao(ctx, u) + '; necessita de ' + (rec || 'monitorização contínua e investigação não disponíveis nesta unidade') };
  }

  function indicacao(ctx, hip, ids, u) {
    var l = [], sim = function (k, t) { if (u.houveSim(ctx, k)) l.push(t); };
    l.push(u.houveHipotensao(ctx) ? 'hipotensão' : altera(ctx, u, ['perfusao', 'livedo', 'extremidades']) ? 'má perfusão' : 'avaliação de hipotensão ou má perfusão');
    if (u.houveFebre(ctx)) l.push('febre'); else sim('febre_infeccao', 'febre referida');
    sim('suspeita_infeccao', 'suspeita de infecção'); sim('dor_rasga', 'dor súbita e lancinante');
    if (dengue(ctx, u)) l.push({ D: 'dengue com choque (grupo D)', C: 'dengue com sinal de alarme (grupo C)' }[dengue(ctx, u)] || 'suspeita de dengue');
    sim('sangramento_visivel', 'sangramento'); sim('melena_hematemese', 'sangramento digestivo'); sim('trauma_recente', 'trauma recente');
    sim('vomito_diarreia', 'perdas gastrointestinais'); sim('dor_toracica', 'dor torácica'); sim('dispneia', 'dispneia');
    sim('dor_abdominal', 'dor abdominal'); sim('dor_costas', 'dor lombar'); sim('sincope', 'síncope'); sim('atraso_menstrual', 'atraso menstrual'); sim('diurese_baixa', 'diurese reduzida');
    var q = (RR.queixas.choque || {}).hipoteses, h = (Array.isArray(q) ? q : []).filter(function (x) { return x && x.id === hip; })[0] || hipoteses[hip];
    var ajuste = ajustarHipotese(ctx, hip, u) || {}, nome = String(ajuste.nome || (h && h.nome) || '');
    if (nome && hip !== SEM) l.push('hipótese: ' + nome.charAt(0).toLowerCase() + nome.slice(1));
    (ajuste.associados || []).forEach(function (t) { l.push(t.replace(/ \(CID [^)]*\)/, '')); });
    return l.join('; ');
  }

  var ALARME = 'Volte na hora ou ligue 192 se tiver desmaio, confusão, falta de ar, dor no peito, pele fria e suada ou fraqueza que não passa ao deitar.';
  var ALARME2 = 'Volte também se tiver febre, sangramento, fezes pretas, vômitos ou diarreia que não param, dor forte na barriga ou se urinar muito pouco.';
  var DENGUE = ['Beba líquidos ao longo de todo o dia, inclusive depois que a febre baixar.', 'Não tome AAS, ibuprofeno, diclofenaco nem outro anti-inflamatório.',
    'Volte para reavaliação no dia em que a febre baixar: é nessa fase que a dengue pode piorar.',
    'Volte na hora se tiver dor forte na barriga, vômitos que não param, sangramento, tontura ao levantar, sonolência ou irritação.'];

  /*
    Sais de reidratação oral. Quantidade que aceitar após cada evacuação em maiores de 10 anos, e sem antidiarreico: cartaz do manejo
    da diarreia aguda (Plano A), Secretaria de Saúde de Goiás, ano não confirmado. Uso em 24 h: SES-SP, 2024.
    O volume de água muda com a marca (250 mL, 500 mL ou 1 litro). Envelope de 27,9 g em 1 litro: app-antigo, coerente com a bula do
    Hidraplex (13,95 g em 500 mL). Quantidade de 5 envelopes: app-antigo/05-app.js, sem fonte externa.
  */
  var SRO = {
    id: 'sro', nome: 'Sais para reidratação oral', apresentacao: 'envelope de 27,9 g, pó para solução oral', quantidade: '5 envelopes',
    posologia: 'Dissolver 1 envelope em 1 litro de água filtrada ou fervida, já fria. Beber aos poucos, a quantidade que aceitar, depois de cada evacuação líquida ou vômito. Depois de 24 horas, jogar fora o que sobrar e preparar outro.',
    conferir: true, marcado: true, nota: 'Só na perda por vômito ou diarreia, com o paciente aceitando líquidos.',
    atencao: 'O volume de água muda com a marca: conferir no envelope. O de 27,9 g é para 1 litro. Contém potássio: cautela na doença renal.'
  };

  RR.documentos.choque = RR.documentosMotor.criar('choque', {
    hipoteses: hipoteses,
    semHipotese: 'Hipotensão ou má perfusão a esclarecer',
    consulta: function (ctx, hip, u) {
      return u.houveHipotensao(ctx) ? 'hipotensão' : altera(ctx, u, ['perfusao', 'livedo', 'extremidades']) ? 'sinais de má perfusão' : 'suspeita de hipotensão ou má perfusão';
    },
    frases: frases,
    ajustarHipotese: ajustarHipotese,
    alergias: { alergia_betalactamico: { sim: 'reação grave prévia a betalactâmico', nao: 'nega reação grave a penicilina e cefalosporina' } },
    observacao: function (ctx, hip, u) {
      return hip === 'anafilatico' ? 'pelo menos 12 h, contadas da resolução dos sintomas' : hip === 'hipovolemico' && dengue(ctx, u) === 'C' ? 'mínimo de 48 h' : '';
    },
    sintomas: { sintoma_agora: 'sintomas de baixo fluxo', dor_toracica: 'dor torácica', dispneia: 'dispneia', dor_abdominal: 'dor abdominal', sangramento_visivel: 'sangramento visível', sincope: 'síncope', diurese_baixa: 'redução da diurese', dor_rasga: 'dor súbita e lancinante', dengue_alarme: 'sinal de alarme de dengue' },
    // Só entra se a pergunta não for essencial em choque.js
    tipico: {
      septico: { suspeita_infeccao: 'sim' },
      disseccao: { dor_rasga: 'sim' },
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
      elevacao_pernas: 'elevação passiva das pernas', us_coracao: 'ultrassom do coração', us_veia_cava: 'ultrassom da veia cava', us_pulmao: 'ultrassom do pulmão', us_abdome_fast: 'FAST', us_vv_mmii: 'ultrassom venoso de membros inferiores',
      percussao: 'percussão do tórax', timpanismo: 'timpanismo à percussão', pa_em_pe: 'pressão em pé', ecg_normal: 'ECG'
    },
    plano: plano,
    vigiar: 'PA, enchimento capilar, consciência e diurese',
    retorno: 'Retornar imediatamente se houver desmaio, confusão, falta de ar, dor torácica, febre, sangramento, vômitos ou diarreia persistentes ou redução da urina',
    receita: {
      hipovolemico: [Object.assign({}, SRO, {
        evitarSe: function (ctx) {
          var r = (ctx && ctx.r) || {}, c = (ctx && ctx.c) || {}, l = [];
          if (r.vomito_diarreia !== 'sim') l.push('Vômito ou diarreia não marcados: confirmar a indicação.');
          if (c.cardiopatia || c.drc || c.hepatopatia) l.push('Cardiopatia, doença renal ou do fígado: definir a quantidade por dia, pelo sódio e pelo potássio.');
          return l.join(' ') || null;
        },
        fonte: 'Plano A, cartaz da Secretaria de Saúde de Goiás (ano não confirmado): https://goias.gov.br/saude/wp-content/uploads/sites/34/2013/08/cartaz-do-manejo-de-paciente-com-diarreia-aguda-fb3.pdf | Validade de 24 h: SES-SP, 2024: https://portal.saude.sp.gov.br/resources/ses/perfil/gestor/assistencia-farmaceutica/medicamentos-das-unidades-farmacia-dose-certa/sais_reidratacao_set2024_final_atualizado.pdf | Preparo: bula Hidraplex, página de 2019: https://drconsulta.com/conteudo/hidraplex-bula/ | 5 envelopes: app-antigo/05-app.js'
      })]
    },
    semReceita: function (ctx, hip, u) {
      if (hip === SEM) return '';
      if (hip === 'hipovolemico' || hip === 'medicamentoso') {
        var d = u.destino(ctx, hip);
        if (d === 'alta') return hip === 'hipovolemico' && !u.houveSim(ctx, 'vomito_diarreia') ? 'Sem medicamento para casa. Entregar as orientações por escrito.' : '';
        if (d !== 'transferencia') return 'Sem receita para casa por enquanto: rever depois da observação, quando a alta estiver definida.';
      }
      if (hip === 'infeccao_sem_sepse') {
        return u.destino(ctx, hip) === 'transferencia' ? 'Sem receita para casa: o destino é transferência.' : 'O app ainda não tem receita por foco de infecção. Se houver alta, o médico escreve o tratamento e entrega as orientações.';
      }
      if (!hip && u.destino(ctx, null) === 'alta') return 'Sem medicamento sugerido. Entregar as orientações por escrito.';
      return hip ? 'Sem receita para casa: suspeita de choque ou de causa grave de hipotensão. O tratamento é na unidade e no hospital de destino.' :
        'Sem receita para casa: a hipótese ainda não foi definida.';
    },
    orientacoes: {
      geral: ['Ainda não há receita para casa. Aguarde a reavaliação do médico.', ALARME, ALARME2],
      transferencia: ['Você vai para um hospital com mais recursos. Não há receita para casa.', 'Leve a lista dos remédios que usa, com a dose e o horário da última tomada.'],
      hipovolemico: [
        'Você perdeu líquido e precisa repor.',
        'Levante devagar: sente na beira da cama por alguns minutos antes de ficar em pé.',
        ALARME, ALARME2
      ],
      medicamentoso: [
        'A causa mais provável da sua pressão baixa é um remédio.',
        'Tome os remédios só como o médico orientou hoje. Não tome dose em dobro para compensar.',
        'Levante devagar. Se sentir tontura, sente ou deite na hora.',
        'Não dirija enquanto tiver tontura ou sono.',
        'Marque consulta com o médico que acompanha você para rever os remédios. Leve a lista, com doses e horários.',
        'Volte na hora se tiver muito sono, pulso muito lento ou dificuldade para acordar.',
        ALARME, ALARME2
      ],
      infeccao_sem_sepse: [
        'Você tem sinais de infecção.',
        'Siga o tratamento que o médico escreveu e não pare antes do tempo.',
        'Volte na hora se tiver confusão, muito sono, falta de ar, pele fria ou manchada, manchas roxas ou se urinar muito pouco.',
        'Volte também se a febre continuar depois de 2 dias, se voltar depois de ter parado ou se você piorar.',
        ALARME
      ],
      hipotensao_sem_choque: [
        '',   // primeira frase conforme o que foi medido, em ajustarOrientacoes
        'Levante devagar: sente na beira da cama por alguns minutos antes de ficar em pé.',
        'Se sentir tontura, sente ou deite na hora e eleve as pernas.',
        'Evite bebida alcoólica e ficar muito tempo em pé parado.',
        'Não dirija enquanto tiver tontura.',
        ALARME, ALARME2
      ]
    },
    ajustarOrientacoes: function (ctx, hip, u, l) {
      // Só fala em pressão baixa se ela foi medida
      var baixou = u.houveHipotensao(ctx), mediu = u.momentos(ctx).some(function (m) { return u.sinais(m).pas !== null; });
      if (hip === SEM) {
        l[0] = !mediu ? 'Sua avaliação foi por suspeita de pressão baixa.' : baixou ? 'Sua pressão ficou baixa hoje.' : u.achadoPior(ctx, 'pa_em_pe') === 'alterado' ? 'Sua pressão caiu quando você ficou em pé.' :
          u.houveSim(ctx, 'sincope') ? 'Você teve um desmaio. A pressão não estava baixa quando foi medida aqui.' : 'Sua pressão não estava baixa quando foi medida aqui.';
      } else if (hip === 'medicamentoso' && !baixou) {
        l[0] = u.houveSim(ctx, 'excesso_remedio') ? 'Você tomou remédio acima da dose.' : 'Um remédio pode ter causado o que você sentiu.';
      } else if (!hip && u.destino(ctx, null) === 'alta') {
        l[0] = 'Siga as orientações do médico para a queixa que trouxe você aqui.';
      }
      // Só se afirma que não há gravidade com todos os exames essenciais respondidos normais e alta definida
      if (u.destino(ctx, hip) === 'alta' && u.essenciaisNormais(ctx)) l[0] = l[0].replace(/\.$/, '') + '. A avaliação não mostrou sinais de gravidade.';
      if (hip === 'medicamentoso') {
        return u.houveSim(ctx, 'excesso_remedio') ? l.concat(['Se tomou remédio a mais por querer se machucar, conte à equipe agora. O CVV atende pelo telefone 188, a qualquer hora.']) : l;
      }
      if (hip === 'hipovolemico') {
        var den = dengue(ctx, u), gastro = u.houveSim(ctx, 'vomito_diarreia');
        var perdas = [limitaLiquido(ctx, u) ? 'Beba líquidos na quantidade que o médico definir hoje, por causa da sua doença do coração, dos rins ou do fígado.' : 'Beba mais líquido que o habitual, aos poucos, várias vezes ao dia.'];
        if (gastro) {
          perdas.push('Evite refrigerante e não adoce chá ou suco.', 'Mantenha a alimentação de costume.', 'Não tome remédio para prender o intestino.', 'Lave as mãos depois de usar o banheiro e antes de comer.',
            'Volte se tiver muita sede, sangue nas fezes, vômitos repetidos, se urinar pouco ou se não melhorar em 2 dias.');
        }
        if (usaAnti(ctx, u)) perdas.push('Pergunte ao médico, antes de sair, se deve tomar hoje o remédio da pressão ou o diurético.');
        if (den) perdas = perdas.concat(limitaLiquido(ctx, u) ? DENGUE.slice(1) : DENGUE);
        return l.slice(0, 1).concat(perdas, l.slice(1));
      }
      if (hip === 'infeccao_sem_sepse') {
        return dengue(ctx, u) ? l.concat(limitaLiquido(ctx, u) ? DENGUE.slice(1) : DENGUE) : l;
      }
      if (!hip && u.destino(ctx, null) === 'alta') return l;
      if (hip !== SEM) return [l.length && /^Ainda/.test(l[0]) ? l[0] : 'Não há receita para casa. Aguarde a decisão do médico.', ALARME, ALARME2];
      if (u.ladoEsquerdo(ctx)) l = l.map(function (t) { return t.replace('sente ou deite na hora e eleve as pernas', 'sente ou deite do lado esquerdo na hora'); });
      var limita = limitaLiquido(ctx, u);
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
      var emerg = destino !== 'alta' && hip !== SEM && !leve(ctx, hip, u) || destino === 'transferencia', rec = recurso(ctx, hip, u);
      return {
        vaga: destino === 'transferencia' ? 'emergência' : emerg ? 'urgência' : '',
        leito: !emerg ? '' : /terapia intensiva/.test(rec) ? 'UTI adulto' : /48 h|leito clínico/.test(rec) ? 'enfermaria clínica adulto' : 'leito monitorizado adulto, avaliar UTI',
        recurso: (emerg && rec) || (emerg ? 'monitorização contínua e investigação' : ''),
        internamento: u.marcado(ctx, 'cirurgia_recente') ? 'cirurgia recente, hospital e data ___' : ''
      };
    }
  });
})();
