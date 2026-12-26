window.RR = window.RR || {}; RR.queixas = RR.queixas || {}; RR.exames = RR.exames || {}; RR.documentos = RR.documentos || {};

/*
  Documentos da queixa "dor abdominal" (adulto). Só a config; o texto é montado por documentos-motor.js.

  - Nome, CID, frases, destino e dias de atestado vêm de dor-abdominal.js, lidos na hora. O que está aqui é reserva.
  - CID de reserva: a conferir pelo médico.
  - Toda receita está "a conferir". A posologia parte do app antigo (01-medicamentos.js e 04-medicamentos-ampliacoes.js) e foi
    comparada com a bula ou a diretriz citada em cada item. O número de dias e a quantidade são escolha do app quando a fonte não define.
  - evitarSe devolve texto quando o item não deve sair marcado. O médico ainda pode marcar.
  - Regra do app, sem fonte específica: evitar AINE e escopolamina a partir de 65 anos; analgésico só por 1 dia na dor inespecífica;
    reavaliação em 12 a 24 h (o protocolo do Einstein, 2024, fala em reavaliação precoce, até 48 h, na dúvida diagnóstica).
  - Antimicrobiano em 2 vias, com nome, idade e sexo do paciente, validade de 10 dias: RDC Anvisa 471/2021, arts. 6º e 7º.
    https://www.normasbrasil.com.br/norma/resolucao-471-2021_409766.html
    Ela foi alterada pela RDC 973/2025, que remete o prazo de validade a instrução normativa. Texto consolidado não conferido.
    https://www.normasbrasil.com.br/norma/resolucao-973-2025_477177.html
*/
(function () {
  'use strict';

  if (!RR.documentosMotor) return;

  var ID = 'dor-abdominal', VAZIO = '___';
  var CASA = ['dispepsia', 'gastroenterite', 'constipacao', 'cistite', 'colica_biliar', 'colica_renal', 'inespecifica'];
  function emCasa(hip) { return CASA.indexOf(hip) >= 0; }

  // ---------- leitura do ctx (evitarSe recebe só o ctx) ----------
  function parte(ctx, k) { return (ctx && ctx[k]) || {}; }
  function num(x) {
    if (x === null || x === undefined || x === '') return null;
    var n = Number(String(x).replace(',', '.'));
    return isFinite(n) ? n : null;
  }
  function tem(ctx, id) { return parte(ctx, 'c')[id] === true; }
  // Resposta "sim" agora ou em avaliação anterior
  function sim(ctx, id) {
    return parte(ctx, 'r')[id] === 'sim' || ((ctx && ctx.medidas) || []).some(function (m) { return parte(m, 'r')[id] === 'sim'; });
  }
  function idade(ctx) { return num(parte(ctx, 'pac').idade); }
  function idoso(ctx) { var i = idade(ctx); return i !== null && i >= 65; }
  function homem(ctx) { return parte(ctx, 'pac').sexo === 'M'; }
  function gestante(ctx) { return parte(ctx, 'pac').gestante === true && !homem(ctx); }
  // Atraso menstrual sem teste vale como possível gestação
  function prenhe(ctx) { return gestante(ctx) || (!homem(ctx) && sim(ctx, 'atraso_menstrual')); }
  function amamenta(ctx) { return parte(ctx, 'pac').amamentando === true && !homem(ctx); }
  function paBaixa(ctx) { var p = num(parte(ctx, 'sv').pas); return p !== null && p < 100; }
  function febre(ctx) { var t = num(parte(ctx, 'sv').tax); return sim(ctx, 'febre') || (t !== null && t >= 37.8); }
  // Cockcroft-Gault (1976). Só com idade, sexo, peso e creatinina informados.
  function clearance(ctx) {
    var i = idade(ctx), p = num(parte(ctx, 'pac').peso), c = num(parte(ctx, 'lab').creatinina), s = parte(ctx, 'pac').sexo;
    return i === null || !p || !c || c <= 0 || !s ? null : (140 - i) * p * (s === 'F' ? 0.85 : 1) / (72 * c);
  }
  function juntar(l) { l = l.filter(Boolean); return l.length ? l.join(' ') : null; }

  var ALERGIA = 'Alergia conhecida: conferir a substância antes de marcar.';
  function alergia(ctx) { return tem(ctx, 'alergia_conhecida') ? ALERGIA : ''; }
  function textoPrenhe(ctx) { return gestante(ctx) ? 'Gestante' : 'Atraso menstrual sem teste de gravidez'; }

  // ---------- motivos para evitar cada classe ----------
  function contraAine(ctx) {
    var l = [];
    if (prenhe(ctx)) l.push(gestante(ctx) ? 'gestante' : 'atraso menstrual sem teste de gravidez');
    if (tem(ctx, 'drc')) l.push('doença renal');
    if (tem(ctx, 'ulcera_previa')) l.push('úlcera prévia');
    if (sim(ctx, 'sangramento_digestivo')) l.push('sangramento digestivo');
    if (tem(ctx, 'anticoagulante')) l.push('anticoagulante');
    if (tem(ctx, 'corticoide_cronico')) l.push('corticoide');
    if (tem(ctx, 'aine_cronico')) l.push('já usa anti-inflamatório');
    if (tem(ctx, 'cardiopatia')) l.push('cardiopatia');
    if (idoso(ctx)) l.push('65 anos ou mais');
    if (tem(ctx, 'betabloqueador')) l.push('betabloqueador, cujo efeito o anti-inflamatório reduz');
    return l;
  }
  function evitaAine(ctx) {
    var l = contraAine(ctx);
    return juntar([l.length ? 'Evitar anti-inflamatório: ' + l.join(', ') + '.' : '', alergia(ctx)]);
  }
  function evitaDipirona(ctx) {
    return juntar([
      prenhe(ctx) ? textoPrenhe(ctx) + ': a bula contraindica na gravidez.' : '',
      amamenta(ctx) ? 'Amamentando: a bula pede para não amamentar durante o uso e por 48 horas depois.' : '',
      paBaixa(ctx) ? 'Pressão baixa: a dipirona pode baixar mais.' : '',
      alergia(ctx)
    ]);
  }
  function evitaParacetamol(ctx) {
    return juntar([tem(ctx, 'alcool') ? 'Uso de álcool: risco para o fígado, definir a dose.' : '', alergia(ctx)]);
  }
  function evitaEscopolamina(ctx) {
    return juntar([
      sim(ctx, 'parou_fezes_gases') ? 'Parou de eliminar fezes e gases: contraindicada na obstrução.' : '',
      tem(ctx, 'fibrilacao_atrial') || tem(ctx, 'cardiopatia') ? 'Arritmia ou cardiopatia: pode acelerar o coração.' : '',
      idoso(ctx) ? '65 anos ou mais: risco de confusão e retenção de urina.' : '',
      prenhe(ctx) || amamenta(ctx) ? (prenhe(ctx) ? textoPrenhe(ctx) : 'Amamentando') + ': a bula prefere evitar.' : '',
      alergia(ctx)
    ]);
  }

  // ---------- antimicrobiano da cistite: um só sai marcado ----------
  function evitaComumCistite(ctx) {
    return [
      homem(ctx) ? 'Homem: não é cistite simples. Colher urocultura, pensar em próstata e definir outro esquema.' : '',
      febre(ctx) || parte(ctx, 'e').giordano === 'alterado' ? 'Febre ou Giordano positivo: pensar em pielonefrite, que este remédio não trata.' : '',
      alergia(ctx)
    ];
  }
  function evitaNitro(ctx) {
    var cl = clearance(ctx), rim = '';
    if (cl !== null && cl < 60) rim = 'Clearance estimado de ' + Math.round(cl) + ' mL/min: a bula contraindica abaixo de 60.';
    else if (cl === null && (tem(ctx, 'drc') || idoso(ctx))) rim = (tem(ctx, 'drc') ? 'Doença renal' : '65 anos ou mais') + ': calcular o clearance antes (peso e creatinina). A bula contraindica abaixo de 60 mL/min.';
    return juntar(evitaComumCistite(ctx).concat([
      rim,
      prenhe(ctx) ? textoPrenhe(ctx) + ': preferir fosfomicina. Não usar no fim da gestação.' : '',
      amamenta(ctx) ? 'Amamentando: segurança não estabelecida na bula. Preferir fosfomicina.' : ''
    ]));
  }
  function evitaFosfo(ctx) {
    var cl = clearance(ctx);
    return juntar(evitaComumCistite(ctx).concat([
      cl !== null && cl < 10 ? 'Clearance abaixo de 10 mL/min: contraindicada.' : '',
      evitaNitro(ctx) ? '' : 'Usar só um antimicrobiano. Neste paciente a nitrofurantoína já está marcada; trocar se preferir dose única.'
    ]));
  }
  function evitaCefalexina(ctx) {
    return juntar(evitaComumCistite(ctx).concat([
      gestante(ctx) ? 'Usar só um antimicrobiano. Alternativa se não houver fosfomicina.' : 'Alternativa prevista só para gestante.',
      tem(ctx, 'drc') ? 'Doença renal: ajustar a dose.' : ''
    ]));
  }

  // ---------- fontes ----------
  var F = {
    dipirona: 'Bula dipirona monoidratada (consulta em 2026): https://www.drogaraia.com.br/bulas/dipirona-monoidratada',
    paracetamol: 'Bula paracetamol 750 mg (consulta em 2026): https://bula.com.br/original/paracetamol-comprimido-750-mg',
    ibuprofeno: 'Bula ibuprofeno 600 mg (consulta em 2026): https://bula.com.br/original/ibuprofeno-comprimido-600-mg',
    escopolamina: 'Bula Buscopan profissional (consulta em 2026): https://www.bulas.med.br/bula/buscopan-profissional',
    ondansetrona: 'Bula ondansetrona orodispersível (consulta em 2026): https://bula.com.br/cloridrato-de-ondansetrona-prati-donaduzzi',
    omeprazol: 'Bula omeprazol (consulta em 2026): https://www.drogaraia.com.br/bulas/omeprazol',
    msdDispepsia: 'Manual MSD, dispepsia, abril de 2026: https://www.msdmanuals.com/pt/profissional/gastroenterologia/sintomas-dos-dist%C3%BArbios-gastrointestinais/dispepsia',
    planoA: 'Manejo da diarreia, Plano A, cartaz da Secretaria de Saúde de Goiás (ano não confirmado): https://goias.gov.br/saude/wp-content/uploads/sites/34/2013/08/cartaz-do-manejo-de-paciente-com-diarreia-aguda-fb3.pdf',
    macrogol: 'Bula Muvinlax (consulta em 2026): https://www.drogaraia.com.br/bulas/muvinlax',
    aga: 'AGA e ACG, constipação crônica, 2023: https://pmc.ncbi.nlm.nih.gov/articles/PMC10542656/',
    itu: 'SBI, FEBRASGO, SBU e SBPC/ML, infecção urinária na mulher, 2020: https://scielo.br/j/bjid/a/8b9yNJmrRfD6f3JF5hBrFjs/?lang=en',
    febrasgo: 'FEBRASGO, fluxograma de infecção urinária na gestação, 2023: https://www.febrasgo.org.br/fluxopdf/assets/pdf/Infeccao-urinaria.pdf',
    nitro: 'Bula Macrodantina profissional (consulta em 2026): https://www.bulas.med.br/bula/macrodantina-profissional',
    fosfo: 'Bula Monuril (consulta em 2026): https://www.drogaraia.com.br/bulas/monuril',
    cochrane: 'Cochrane, AINE na cólica biliar, 2016: https://www.cochrane.org/evidence/CD006390_non-steroid-anti-inflammatory-drugs-biliary-colic',
    eau: 'EAU, urolitíase, 2026: https://d56bochluxqnz.cloudfront.net/documents/pocket-guidelines/EAU-Pocket-on-Urolithiasis-2026.pdf',
    einstein: 'Hospital Israelita Albert Einstein, dor abdominal aguda em adultos, 2024: https://medicalsuite.einstein.br/pratica-medica/Pathways/Dor-Abdominal-Aguda-em-Adultos.pdf',
    antigo: 'Posologia do app antigo, 01-medicamentos.js'
  };
  function fontes() { return Array.prototype.map.call(arguments, function (k) { return F[k]; }).join(' | '); }

  // ---------- receita ----------
  var VOLTE = ' Se a dor não melhorar, piorar ou mudar de lugar, volte ao pronto atendimento em vez de aumentar o remédio.';
  function ate(d) { return d === 1 ? 'por no máximo 1 dia' : 'por até ' + d + ' dias'; }

  function dipirona(dias, fonte) {
    return {
      id: 'dipirona', nome: 'Dipirona monoidratada', apresentacao: '1 g, comprimido', quantidade: 4 * dias + ' comprimidos',
      posologia: 'Tomar 1 comprimido a cada 6 horas, só se tiver dor, ' + ate(dias) + '. Não tomar mais de 4 comprimidos por dia.' + VOLTE,
      conferir: true, marcado: true, evitarSe: evitaDipirona, fonte: fontes('dipirona', 'antigo') + (fonte ? ' | ' + F[fonte] : '')
    };
  }
  // alterna: só sai marcado quando a dipirona não pode ser usada
  function paracetamol(dias, alterna, motivo) {
    return {
      id: 'paracetamol', nome: 'Paracetamol', apresentacao: '750 mg, comprimido', quantidade: 4 * dias + ' comprimidos',
      posologia: 'Tomar 1 comprimido a cada 6 horas, só se tiver ' + (motivo || 'dor') + ', ' + ate(dias) + '. Não tomar mais de 4 comprimidos por dia nem junto com outro remédio que tenha paracetamol.' + VOLTE,
      conferir: true, marcado: true,
      evitarSe: function (ctx) { return juntar([evitaParacetamol(ctx), alterna && !evitaDipirona(ctx) ? 'A dipirona já está marcada: usar só um dos dois.' : '']); },
      atencao: 'Em uso de varfarina ou com doença do fígado: a bula pede avaliação médica.',
      fonte: fontes('paracetamol', 'antigo')
    };
  }
  function ibuprofeno(fonte) {
    return {
      id: 'ibuprofeno', nome: 'Ibuprofeno', apresentacao: '600 mg, comprimido', quantidade: '9 comprimidos',
      posologia: 'Tomar 1 comprimido a cada 8 horas, depois de comer, só enquanto tiver dor, por até 3 dias. Não tomar junto com outro anti-inflamatório.' + VOLTE,
      conferir: true, marcado: true, evitarSe: evitaAine,
      atencao: 'Perguntar sobre asma com AAS ou anti-inflamatório. Não usar se estiver desidratado ou com suspeita de dengue. Amamentação: a bula pede uso criterioso.',
      fonte: fontes('ibuprofeno', fonte, 'antigo')
    };
  }
  function escopolamina(dias) {
    return {
      id: 'escopolamina', nome: 'Butilbrometo de escopolamina', apresentacao: '10 mg, comprimido', quantidade: 6 * dias + ' comprimidos',
      posologia: 'Tomar 1 a 2 comprimidos a cada 8 horas, só se tiver cólica, ' + ate(dias) + '.' + VOLTE,
      conferir: true, marcado: false, evitarSe: evitaEscopolamina,
      nota: 'Opcional, só na dor em cólica.', atencao: 'Perguntar sobre glaucoma de ângulo fechado, retenção de urina, miastenia e megacólon.',
      fonte: fontes('escopolamina', 'antigo')
    };
  }

  var receita = {
    dispepsia: [
      {
        id: 'omeprazol', nome: 'Omeprazol', apresentacao: '20 mg, cápsula', quantidade: '28 cápsulas',
        posologia: 'Tomar 1 cápsula pela manhã, em jejum, 30 minutos antes do café, por 28 dias. Engolir inteira, sem abrir nem mastigar.',
        conferir: true, marcado: true,
        evitarSe: function (ctx) { return juntar([prenhe(ctx) ? textoPrenhe(ctx) + ': a bula pede decisão médica antes de usar.' : '', alergia(ctx)]); },
        atencao: 'A bula aberta não traz dose para dispepsia. A dose vem do app antigo e o tempo, de 4 a 8 semanas, do Manual MSD.',
        fonte: fontes('omeprazol', 'msdDispepsia', 'antigo')
      },
      {
        id: 'antiacido', nome: 'Hidróxido de alumínio + hidróxido de magnésio', apresentacao: 'suspensão oral', quantidade: '1 frasco',
        posologia: 'Tomar 10 mL 1 hora depois das refeições e ao deitar, só se tiver queimação. Tomar pelo menos 2 horas longe de outros remédios.',
        conferir: true, marcado: false,
        evitarSe: function (ctx) { return juntar([tem(ctx, 'drc') ? 'Doença renal: evitar alumínio e magnésio.' : '', prenhe(ctx) ? textoPrenhe(ctx) + ': decisão médica.' : '', alergia(ctx)]); },
        nota: 'Opcional, para alívio nos primeiros dias.', atencao: 'Dose não confirmada em bula: a concentração muda com a marca.',
        fonte: F.antigo + ' (fonte externa não confirmada)'
      }
    ],
    gastroenterite: [
      {
        id: 'sro', nome: 'Sais para reidratação oral', apresentacao: 'envelope de 27,9 g, pó para solução oral', quantidade: '5 envelopes',
        posologia: 'Dissolver 1 envelope em 1 litro de água filtrada ou fervida, já fria. Beber aos poucos, a quantidade que aceitar, depois de cada evacuação líquida ou vômito. Depois de 24 horas, jogar fora o que sobrar e preparar outro.',
        conferir: true, marcado: true,
        evitarSe: function (ctx) { return tem(ctx, 'drc') || tem(ctx, 'cardiopatia') ? 'Doença renal ou cardiopatia: definir a quantidade por dia, pelo sódio e pelo potássio.' : null; },
        atencao: 'O volume de água muda com a marca: conferir no envelope. O de 27,9 g é para 1 litro.',
        fonte: fontes('planoA', 'antigo')
      },
      paracetamol(3, false, 'dor ou febre'),
      {
        id: 'ondansetrona', nome: 'Ondansetrona', apresentacao: '8 mg, comprimido que dissolve na boca', quantidade: '6 comprimidos',
        posologia: 'Colocar 1 comprimido sobre a língua e deixar dissolver, a cada 8 horas, só se tiver náusea ou vômito, por até 2 dias. Se continuar vomitando, volte ao pronto atendimento.',
        conferir: true, marcado: false,
        evitarSe: function (ctx) {
          var ig = num(parte(ctx, 'pac').igSemanas);
          return juntar([
            prenhe(ctx) && (ig === null || ig < 14) ? textoPrenhe(ctx) + ': a bula recomenda não usar no primeiro trimestre.' : '',
            tem(ctx, 'cardiopatia') || tem(ctx, 'fibrilacao_atrial') ? 'Cardiopatia ou arritmia: fazer ECG antes, pelo risco de prolongar o QT.' : '',
            sim(ctx, 'parou_fezes_gases') ? 'Parou de eliminar fezes e gases: pode mascarar obstrução.' : '',
            amamenta(ctx) ? 'Amamentando: a bula pede cautela.' : '', alergia(ctx)
          ]);
        },
        nota: 'Opcional, se o vômito atrapalha a hidratação. O cartaz do Plano A orienta não usar antiemético.',
        fonte: fontes('ondansetrona', 'planoA', 'antigo')
      }
    ],
    constipacao: [
      {
        id: 'macrogol', nome: 'Macrogol 3350 com eletrólitos', apresentacao: '14 g, envelope, pó para solução oral', quantidade: '20 envelopes',
        posologia: 'Dissolver 1 envelope em 1 copo com 125 mL de água e tomar 1 vez ao dia, por 10 dias. Se não evacuar em 2 dias, passar para 1 envelope 2 vezes ao dia. O efeito leva de 1 a 2 dias.',
        conferir: true, marcado: true,
        evitarSe: function (ctx) {
          return juntar([sim(ctx, 'parou_fezes_gases') ? 'Parou de eliminar fezes e gases: afastar obstrução antes. A bula contraindica.' : '',
            sim(ctx, 'vomito') ? 'Vômito: afastar obstrução antes de laxante.' : '', prenhe(ctx) ? textoPrenhe(ctx) + ': a bula pede decisão médica.' : '', alergia(ctx)]);
        },
        atencao: 'A bula contraindica na dor abdominal de causa desconhecida: usar só com o diagnóstico de constipação firmado.',
        fonte: fontes('macrogol', 'aga')
      },
      {
        id: 'bisacodil', nome: 'Bisacodil', apresentacao: '5 mg, comprimido', quantidade: '5 comprimidos',
        posologia: 'Tomar 1 comprimido à noite, só se não evacuar com o macrogol, por até 5 dias. Engolir inteiro.',
        conferir: true, marcado: false,
        evitarSe: function (ctx) {
          return juntar([sim(ctx, 'parou_fezes_gases') || sim(ctx, 'vomito') ? 'Vômito ou parada de fezes e gases: afastar obstrução antes.' : '',
            prenhe(ctx) || amamenta(ctx) ? (prenhe(ctx) ? textoPrenhe(ctx) : 'Amamentando') + ': decisão médica.' : '', alergia(ctx)]);
        },
        nota: 'Opcional, como resgate.', fonte: F.aga + ' | Posologia do app antigo, 04-medicamentos-ampliacoes.js'
      }
    ],
    cistite: [
      {
        id: 'nitrofurantoina', nome: 'Nitrofurantoína', apresentacao: '100 mg, cápsula', quantidade: '20 cápsulas',
        posologia: 'Tomar 1 cápsula a cada 6 horas, junto com alimento, por 5 dias. Tome até o fim, mesmo que melhore antes. Se não melhorar em 2 a 3 dias, volte.',
        conferir: true, marcado: true, antimicrobiano: true, vias: 2, evitarSe: evitaNitro,
        nota: 'Primeira linha. Receita em 2 vias, com idade e sexo.',
        atencao: 'A diretriz brasileira usa 5 dias; a bula, 7 a 10 dias. O corte renal é da bula (60 mL/min); o app antigo usava 30.',
        fonte: fontes('itu', 'nitro', 'antigo')
      },
      {
        id: 'fosfomicina', nome: 'Fosfomicina trometamol', apresentacao: 'granulado, envelope de 8 g (equivale a 3 g de fosfomicina)', quantidade: '1 envelope',
        posologia: 'Tomar 1 vez só. Dissolver o envelope em meio copo de água (50 a 75 mL) e beber na hora, à noite, de estômago vazio, depois de urinar e antes de deitar. Se não melhorar em 2 a 3 dias, volte.',
        conferir: true, marcado: true, antimicrobiano: true, vias: 2, evitarSe: evitaFosfo,
        nota: 'Primeira linha, dose única. Sai marcada quando a nitrofurantoína não serve. Receita em 2 vias, com idade e sexo.',
        atencao: 'Doença renal: confirmar que não faz hemodiálise e que o clearance é de 10 mL/min ou mais. Gestante: a FEBRASGO prefere a dose única; a bula diz que ela em geral não é adequada na gestação. Não tomar junto com metoclopramida.',
        fonte: fontes('itu', 'febrasgo', 'fosfo')
      },
      {
        id: 'cefalexina', nome: 'Cefalexina', apresentacao: '500 mg, cápsula', quantidade: '28 cápsulas',
        posologia: 'Tomar 1 cápsula a cada 6 horas, por 7 dias. Tome até o fim, mesmo que melhore antes. Se não melhorar em 2 a 3 dias, volte.',
        conferir: true, marcado: false, antimicrobiano: true, vias: 2, evitarSe: evitaCefalexina,
        nota: 'Alternativa na gestante. Receita em 2 vias, com idade e sexo.',
        atencao: 'A diretriz de 2020 aceita como alternativa, com mais chance de falha. Não usar em alergia a cefalosporina ou reação grave a penicilina.',
        fonte: fontes('febrasgo', 'itu')
      }
    ],
    colica_biliar: [ibuprofeno('cochrane'), dipirona(3), paracetamol(3, true), escopolamina(3)],
    colica_renal: [
      ibuprofeno('eau'), dipirona(3), paracetamol(3, true),
      {
        id: 'tansulosina', nome: 'Tansulosina', apresentacao: '0,4 mg, cápsula de liberação prolongada', quantidade: '28 cápsulas',
        posologia: 'Tomar 1 cápsula 1 vez ao dia, depois do jantar, até eliminar a pedra, por no máximo 28 dias. Levante devagar: pode dar tontura.',
        conferir: true, marcado: false,
        evitarSe: function (ctx) {
          return juntar([paBaixa(ctx) ? 'Pressão baixa.' : '', sim(ctx, 'sincope') ? 'Desmaio neste quadro.' : '', idoso(ctx) ? '65 anos ou mais: risco de queda por tontura.' : '',
            prenhe(ctx) || amamenta(ctx) ? (prenhe(ctx) ? textoPrenhe(ctx) : 'Amamentando') + ': não usar sem urologista.' : '',
            tem(ctx, 'betabloqueador') || tem(ctx, 'has') ? 'Remédio para pressão: pode somar e causar tontura.' : '', alergia(ctx)]);
        },
        nota: 'Só com pedra no ureter distal, maior que 5 mm, vista em imagem. Uso fora da bula.',
        atencao: 'A EAU aponta benefício entre 5 e 10 mm, com estudos contraditórios.', fonte: fontes('eau', 'antigo')
      }
    ],
    inespecifica: [dipirona(1, 'einstein'), paracetamol(1, true), escopolamina(1)]
  };

  // ---------- hipóteses (reserva) ----------
  var hipoteses = {
    apendicite: { nome: 'Apendicite aguda', cid: 'K35.9', dd: 'gastroenterite, cólica renal, causa ginecológica' },
    colica_biliar: { nome: 'Cólica biliar', cid: 'K80.2', dd: 'colecistite aguda, dispepsia, pancreatite' },
    colecistite: { nome: 'Colecistite aguda', cid: 'K81.0', dd: 'cólica biliar, colangite, pancreatite' },
    colangite: { nome: 'Colangite aguda', cid: 'K83.0', dd: 'colecistite aguda, hepatite, pancreatite' },
    pancreatite: { nome: 'Pancreatite aguda', cid: 'K85', dd: 'úlcera perfurada, colecistite aguda, infarto inferior' },
    dispepsia: { nome: 'Dispepsia', cid: 'K30', dd: 'cólica biliar, doença ulcerosa, infarto inferior' },
    perfuracao: { nome: 'Perfuração de víscera oca', cid: 'K27.5 (úlcera péptica); K63.1 (intestino)', dd: 'pancreatite, isquemia mesentérica' },
    obstrucao: { nome: 'Obstrução intestinal', cid: 'K56.6', dd: 'constipação, hérnia encarcerada, isquemia mesentérica' },
    hernia_encarcerada: { nome: 'Hérnia encarcerada', cid: 'K46.0', dd: 'obstrução intestinal, torção testicular' },
    diverticulite: { nome: 'Diverticulite aguda', cid: 'K57.9', dd: 'cólica renal, constipação, apendicite' },
    gastroenterite: { nome: 'Gastroenterite aguda', cid: 'A09', dd: 'apendicite em fase inicial, obstrução intestinal' },
    constipacao: { nome: 'Constipação intestinal', cid: 'K59.0', dd: 'obstrução intestinal, diverticulite' },
    isquemia_mesenterica: { nome: 'Isquemia mesentérica aguda', cid: 'K55.0', dd: 'pancreatite, aneurisma roto, obstrução intestinal' },
    aneurisma: { nome: 'Aneurisma de aorta abdominal sintomático', cid: 'I71.4 (roto: I71.3)', dd: 'cólica renal, pancreatite, isquemia mesentérica' },
    colica_renal: { nome: 'Cólica renal', cid: 'N23', dd: 'pielonefrite, apendicite, aneurisma de aorta' },
    pielonefrite: { nome: 'Pielonefrite aguda', cid: 'N10', dd: 'cólica renal com infecção, apendicite' },
    cistite: { nome: 'Cistite aguda', cid: 'N30.0', dd: 'pielonefrite, uretrite, vaginite' },
    ectopica: { nome: 'Suspeita de gestação ectópica', cid: 'O00.9', dd: 'abortamento, torção de anexo, apendicite' },
    anexial: { nome: 'Causa anexial aguda (torção ou cisto roto)', cid: 'N83.5 (torção); N83.2 (cisto)', dd: 'gestação ectópica, apendicite, doença inflamatória pélvica' },
    dip: { nome: 'Doença inflamatória pélvica', cid: 'N73.9', dd: 'gestação ectópica, apendicite, torção de anexo' },
    torcao_testicular: { nome: 'Torção testicular', cid: 'N44', dd: 'orquiepididimite, hérnia encarcerada, cólica renal' },
    iam_inferior: { nome: 'Infarto agudo do miocárdio de parede inferior', cid: 'I21.1', dd: 'dispepsia, pancreatite, dissecção de aorta' },
    cetoacidose: { nome: 'Cetoacidose diabética', cid: 'E14.1 (tipo 1: E10.1; tipo 2: E11.1)', dd: 'gastroenterite, pancreatite, sepse' },
    inespecifica: { nome: 'Dor abdominal inespecífica, sem sinal de alarme', cid: 'R10.4', dd: 'apendicite em fase inicial, gastroenterite, causa urinária' }
  };

  // ---------- frases (reserva) ----------
  function fr(rotulo, s, n) { return { rotulo: rotulo, sim: s, nao: n }; }
  var frases = {
    inicio: { rotulo: 'forma de início', subito: 'Dor de início súbito', horas: 'Dor iniciada há horas, de forma progressiva', dias: 'Dor há dias' },
    tipo: { rotulo: 'tipo da dor', colica: 'Dor em cólica', continua: 'Dor contínua', queimacao: 'Dor em queimação', rasgando: 'Dor lancinante, como se rasgasse' },
    migrou: fr('migração da dor', 'Refere migração da dor', 'Nega migração da dor'),
    vomito: fr('vômitos', 'Refere vômitos', 'Nega vômitos'),
    diarreia: fr('diarreia', 'Refere diarreia', 'Nega diarreia'),
    parou_fezes_gases: fr('eliminação de fezes e gases', 'Refere parada de eliminação de fezes e gases', 'Mantém eliminação de fezes e gases'),
    febre: fr('febre', 'Refere febre', 'Nega febre'),
    ictericia: fr('icterícia ou colúria', 'Refere icterícia ou colúria', 'Nega icterícia e colúria'),
    irradia_dorso: fr('irradiação para o dorso', 'Refere irradiação para o dorso', 'Nega irradiação para o dorso'),
    gordura: fr('relação com alimento gorduroso', 'Dor desencadeada por alimento gorduroso', 'Nega relação com alimento gorduroso'),
    disuria: fr('disúria', 'Refere disúria', 'Nega disúria'),
    hematuria: fr('hematúria', 'Refere hematúria', 'Nega hematúria'),
    atraso_menstrual: fr('atraso menstrual', 'Refere atraso menstrual', 'Nega atraso menstrual'),
    corrimento: fr('corrimento vaginal', 'Refere corrimento vaginal', 'Nega corrimento vaginal'),
    sangramento_vaginal: fr('sangramento vaginal', 'Refere sangramento vaginal', 'Nega sangramento vaginal'),
    sangramento_digestivo: fr('sangramento digestivo', 'Refere sangramento digestivo', 'Nega hematêmese, melena e sangue nas fezes'),
    sincope: fr('síncope', 'Refere síncope', 'Nega síncope'),
    dor_toracica: fr('dor torácica', 'Refere dor torácica', 'Nega dor torácica'),
    dor_testicular: fr('dor testicular', 'Refere dor testicular', 'Nega dor testicular'),
    episodio_previo: fr('episódio anterior semelhante', 'Refere episódio anterior semelhante', 'Nega episódio anterior semelhante'),
    melhora_evacuar: fr('melhora ao evacuar', 'Refere melhora da dor ao evacuar', 'Nega melhora da dor ao evacuar'),
    perda_apetite: fr('perda de apetite', 'Refere perda de apetite', 'Nega perda de apetite')
  };

  var REGIOES = {
    epigastrio: 'epigástrio', hcd: 'hipocôndrio direito', hce: 'hipocôndrio esquerdo', periumbilical: 'região periumbilical', flanco_d: 'flanco direito', flanco_e: 'flanco esquerdo',
    fid: 'fossa ilíaca direita', fie: 'fossa ilíaca esquerda', hipogastrio: 'hipogástrio'
  };
  function eLista(l) { return l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' e ' + l[l.length - 1]; }
  // "dor em fossa ilíaca direita", "dor abdominal difusa" ou, sem o mapa, "dor abdominal"
  function dor(ctx, u) {
    var ids = u.locais(ctx), l = ids.map(function (id) { return REGIOES[id]; }).filter(Boolean);
    if (ids.indexOf('difusa') >= 0) return 'dor abdominal difusa' + (l.length ? ', também em ' + eLista(l) : '');
    return l.length ? 'dor em ' + eLista(l) : 'dor abdominal';
  }

  // ---------- exame ----------
  function itemExame(id) {
    var l = (RR.queixas[ID] || {}).exame;
    return (Array.isArray(l) ? l : []).filter(function (x) { return x && x.id === id; })[0] || null;
  }
  // Sinal de peritônio, palpação e manobra nunca são presumidos. Só o entorno, e só em quadro de casa sem alteração de sinal vital.
  function exameTipico(ctx, hip, id, u) {
    var s = u.sinais(ctx), alt = function (l) { return l.some(function (k) { return u.achadoPior(ctx, k) === 'alterado'; }); }, item = itemExame(id);
    if (!emCasa(hip) || u.destino(ctx, hip) === 'transferencia' || s.hipotenso || s.rebaixado || s.febril || s.respiratorio || (item && item.essencial)) return null;
    var perda = sim(ctx, 'vomito') || sim(ctx, 'diarreia'), peritonio = alt(['defesa', 'blumberg', 'massa_pulsatil', 'hernias']);
    switch (id) {
      case 'inspecao': return peritonio || tem(ctx, 'cirurgia_abdominal') || tem(ctx, 'hernia') || sim(ctx, 'parou_fezes_gases') ? null : 'Abdome sem distensão, cicatrizes ou abaulamentos à inspeção';
      case 'ausculta_abdome': return peritonio || sim(ctx, 'parou_fezes_gases') ? null : 'Ruídos hidroaéreos ' + (hip === 'gastroenterite' ? 'aumentados' : 'presentes') + ' à ausculta';
      case 'percussao': return peritonio || alt(['inspecao']) ? null : 'Timpanismo habitual à percussão';
      case 'estado_geral': return perda || sim(ctx, 'ictericia') || sim(ctx, 'sangramento_digestivo') || alt(['perfusao', 'mucosas']) ? null : undefined;
      case 'mucosas': case 'perfusao': return perda ? null : undefined;
      case 'pele': return sim(ctx, 'ictericia') ? null : undefined;
      case 'neurologico': case 'mmii': case 'ausculta_pulmonar': case 'ausculta_cardiaca': case 'otoscopia': case 'cadeias_cervicais': return undefined;
      default: return null;
    }
  }
  function faltaExame(ctx, u) {
    var l = (RR.queixas[ID] || {}).exame;
    return !Array.isArray(l) || l.some(function (x) {
      if (!x || !x.essencial || u.achado(ctx, x.id)) return false;
      try { return typeof x.se !== 'function' || !!x.se(ctx); } catch (e) { return true; }
    });
  }

  // ---------- plano ----------
  function pedeHcg(ctx) {
    var i = idade(ctx), lab = parte(ctx, 'lab');
    return parte(ctx, 'pac').sexo === 'F' && !gestante(ctx) && (i === null || (i >= 10 && i <= 55)) && !['beta_hcg', 'bhcg'].some(function (k) { return lab[k] !== undefined && lab[k] !== null && lab[k] !== ''; });
  }
  function semAine(ctx) { var l = contraAine(ctx); return l.length ? 'Sem anti-inflamatório: ' + l.join(', ') : ''; }

  function plano(ctx, hip, u) {
    var fez = function (c) { return u.fez(ctx, c); }, l;
    var ecg = fez('ecg') ? '' : 'ECG de 12 derivações', hcg = pedeHcg(ctx) && !fez('hcg') ? 'Teste de gravidez (beta-hCG) antes de definir a saída' : '';
    var jejum = fez('jejum') ? 'Manter jejum' : 'Jejum', acesso = fez('acesso') ? '' : 'Acesso venoso e hidratação conforme a perfusão';
    var analgesia = fez('analgesia') ? 'Reavaliar a dor e repetir o exame do abdome após a analgesia' : 'Analgesia sem esperar a avaliação do cirurgião, com novo exame do abdome depois';
    var atb = fez('antibiotico') ? 'Antimicrobiano já iniciado; manter os horários' : tem(ctx, 'alergia_conhecida') ? 'Antimicrobiano a combinar com o hospital de destino; há alergia conhecida, conferir a substância' : 'Antimicrobiano a combinar com o hospital de destino, sem atrasar se a saída demorar';
    var anticoag = tem(ctx, 'anticoagulante') ? 'Em uso de anticoagulante: registrar nome e hora da última dose e informar ao hospital de destino' : '';

    if (emCasa(hip) && u.destino(ctx, hip) !== 'transferencia') {
      analgesia = 'Analgesia, com novo exame do abdome antes da saída';
      switch (hip) {
        case 'dispepsia':
          l = [(idade(ctx) !== null && idade(ctx) >= 40) || tem(ctx, 'cardiopatia') || tem(ctx, 'diabetes') || sim(ctx, 'dor_toracica') ? ecg && ecg + ', para afastar infarto de parede inferior' : '',
            'Inibidor da bomba de prótons por 4 semanas', tem(ctx, 'aine_cronico') ? 'Suspender o anti-inflamatório ou rever a indicação' : 'Evitar anti-inflamatório',
            idade(ctx) > 60 ? 'Encaminhar para endoscopia, por sintoma novo após os 60 anos' : 'Endoscopia se não melhorar ou se surgir sinal de alarme'];
          break;
        case 'gastroenterite':
          l = ['Reidratação oral após cada evacuação líquida; via venosa só se não tolerar', sim(ctx, 'sangramento_digestivo') ? 'Sangue nas fezes: antimicrobiano só se houver comprometimento do estado geral, a definir' : 'Sem indicação de antimicrobiano', 'Sem antidiarreico; manter a alimentação habitual'];
          break;
        case 'constipacao':
          l = ['Laxante osmótico', 'Mais água e fibras, se não houver restrição de líquidos', 'Rever remédios que prendem o intestino'];
          break;
        case 'cistite':
          l = [homem(ctx) ? 'Infecção urinária em homem: urocultura antes do antimicrobiano e avaliação da próstata' : 'Antimicrobiano oral, conforme receita',
            !homem(ctx) && (gestante(ctx) || tem(ctx, 'drc') || tem(ctx, 'diabetes') || tem(ctx, 'imunossupressao')) ? 'Colher urocultura antes da primeira dose' : '',
            gestante(ctx) ? 'Urocultura de controle 7 dias após o fim do tratamento, no pré-natal' : ''];
          break;
        case 'colica_biliar':
          l = [analgesia, semAine(ctx), 'Evitar alimento gorduroso', 'Ultrassom de abdome e avaliação eletiva da cirurgia geral pela UBS'];
          break;
        case 'colica_renal':
          l = [analgesia, semAine(ctx), 'Exame de urina e creatinina, se disponíveis', 'Febre, anúria ou rim único: urologia de emergência', 'Imagem e seguimento pela UBS ou urologia'];
          break;
        default:
          l = ['Sem sinal de alarme identificado e sem causa definida até o momento', analgesia, 'Reavaliação em 12 a 24 h, com novo exame do abdome, mesmo se melhorar', 'Sem antimicrobiano, por não haver diagnóstico que o indique'];
      }
      l.push(hip === 'gastroenterite' ? '' : hcg, faltaExame(ctx, u) ? 'Completar o exame físico essencial antes de liberar' : '');
      return l;
    }

    switch (hip) {
      case 'iam_inferior':
        return [ecg || 'Repetir o ECG se a dor persistir', 'Derivações direitas (V3R e V4R) para ventrículo direito', 'Monitorização com desfibrilador à mão', fez('acesso') ? '' : 'Acesso venoso',
          fez('aas') ? 'AAS já administrado; informar o horário' : 'AAS após afastar sangramento e dissecção', 'Sem anti-inflamatório; sem nitrato se houver hipotensão ou ventrículo direito acometido', 'Combinar a reperfusão com o hospital de destino sem atraso', anticoag];
      case 'cetoacidose':
        return [acesso, 'Cristaloide EV em etapas, com reavaliação', 'Potássio antes da insulina', 'Glicemia seriada; cetona e exame de urina se disponíveis', 'Procurar o fator desencadeante; repetir o exame do abdome após a hidratação'];
      case 'ectopica':
        return [hcg ? 'Beta-hCG sem atrasar a transferência' : '', 'Dois acessos venosos calibrosos', jejum, 'Vigiar PA, frequência cardíaca e dor', 'Avaliação ginecológica de emergência', 'Tipagem sanguínea e fator Rh', anticoag];
      case 'aneurisma':
        return ['Cirurgia vascular de emergência, sem esperar exame nesta unidade', 'Dois acessos venosos calibrosos', 'Volume só o necessário para manter consciência e perfusão', jejum, analgesia, anticoag];
      case 'isquemia_mesenterica':
        return ['Angiotomografia e cirurgia no destino, sem atrasar a saída', jejum, acesso, analgesia, atb, ecg, anticoag || 'Anticoagulação a combinar com o hospital de destino'];
      case 'perfuracao':
        return ['Cirurgia de emergência', jejum, acesso, atb, analgesia, 'Radiografia de tórax em pé, se não atrasar a saída', 'Sem anti-inflamatório', anticoag];
      case 'obstrucao': case 'hernia_encarcerada':
        return [jejum, fez('sonda') ? 'Manter a sonda nasogástrica aberta e registrar o débito' : 'Sonda nasogástrica aberta se houver vômito ou distensão', acesso, analgesia,
          hip === 'hernia_encarcerada' ? 'Não forçar a redução se houver sinal de sofrimento da alça' : 'Sem laxante e sem procinético', 'Avaliação cirúrgica de emergência', anticoag];
      case 'torcao_testicular':
        return ['Avaliação urológica de emergência; não atrasar por ultrassom', jejum, analgesia, fez('acesso') ? '' : 'Acesso venoso'];
      case 'anexial':
        return [hcg, jejum, acesso, analgesia, 'Avaliação ginecológica de emergência, com ultrassom', anticoag];
      case 'dip':
        return [hcg, analgesia, atb, 'Avaliação ginecológica, com ultrassom para afastar abscesso', 'Orientar tratamento da parceria sexual'];
      case 'pielonefrite':
        return [hcg, acesso, analgesia, 'Urocultura antes do antimicrobiano, sem atrasar a primeira dose', atb, 'Imagem no destino para afastar obstrução, se houver cólica ou falta de resposta'];
      case 'pancreatite':
        return [jejum, acesso, analgesia, 'Amilase ou lipase, função renal, cálcio e glicemia', ecg, 'Sem antimicrobiano de rotina'];
      case 'apendicite': case 'colecistite': case 'colangite': case 'diverticulite':
        return [hcg, jejum, acesso, analgesia, atb, hip === 'colangite' ? 'Drenagem da via biliar no destino, com urgência' : 'Avaliação da cirurgia geral e imagem no destino', anticoag];
      case 'colica_renal':
        return [acesso, analgesia, semAine(ctx), febre(ctx) ? 'Cólica renal com febre: possível rim obstruído e infectado; desobstrução de urgência no destino' : 'Imagem e avaliação da urologia no destino', febre(ctx) ? atb : '', hcg];
      default:
        return [hcg, jejum, acesso, analgesia, ecg, hip ? 'Investigação e avaliação da cirurgia geral no destino, por sinal de alarme' : 'Completar as perguntas essenciais e o exame do abdome para definir a hipótese', anticoag];
    }
  }

  // ---------- encaminhamento e Central ----------
  function d(para, leito, rec) { return { para: para, leito: leito, rec: rec }; }
  var CIR = 'Cirurgia geral de emergência', ENF = 'enfermaria cirúrgica adulto', GIN = 'Ginecologia e obstetrícia de emergência', LGIN = 'enfermaria de ginecologia e obstetrícia', UTI = 'UTI adulto', CLI = 'enfermaria clínica adulto';
  var DESTINO = {
    apendicite: d(CIR, ENF, 'cirurgia geral, laboratório e imagem'),
    colecistite: d(CIR, ENF, 'cirurgia geral, laboratório e ultrassom'),
    colangite: d(CIR, UTI, 'drenagem da via biliar, cirurgia geral e terapia intensiva'),
    pancreatite: d('Clínica médica ou cirurgia geral', 'leito monitorizado adulto, avaliar UTI', 'laboratório seriado, imagem e monitorização'),
    perfuracao: d(CIR, UTI, 'laparotomia de emergência e terapia intensiva'),
    obstrucao: d(CIR, ENF, 'cirurgia geral e tomografia'),
    hernia_encarcerada: d(CIR, ENF, 'cirurgia de emergência'),
    diverticulite: d(CIR, ENF, 'tomografia e cirurgia geral'),
    isquemia_mesenterica: d('Cirurgia vascular e cirurgia geral de emergência', UTI, 'angiotomografia, cirurgia vascular e terapia intensiva'),
    aneurisma: d('Cirurgia vascular de emergência', UTI, 'cirurgia vascular, hemocomponentes e terapia intensiva'),
    pielonefrite: d('Clínica médica', CLI, 'antimicrobiano venoso, urocultura e imagem das vias urinárias'),
    ectopica: d(GIN, LGIN, 'ultrassom transvaginal, cirurgia ginecológica e hemocomponentes'),
    anexial: d(GIN, LGIN, 'ultrassom com avaliação dos anexos e cirurgia ginecológica'),
    dip: d(GIN, LGIN, 'ultrassom, antimicrobiano venoso e ginecologia'),
    torcao_testicular: d('Urologia de emergência', ENF, 'exploração cirúrgica imediata do testículo'),
    iam_inferior: d('Cardiologia de emergência, com hemodinâmica', 'unidade coronariana ou UTI adulto', 'reperfusão, hemodinâmica e terapia intensiva'),
    cetoacidose: d('Clínica médica ou terapia intensiva', UTI, 'insulina em bomba, laboratório seriado e terapia intensiva'),
    colica_renal: d('Urologia de emergência', ENF, 'urologia e imagem das vias urinárias'),
    colica_biliar: d(CIR, ENF, 'cirurgia geral, laboratório e ultrassom'),
    cistite: d('Clínica médica', CLI, 'laboratório, urocultura e antimicrobiano venoso'),
    gastroenterite: d('Clínica médica', CLI, 'hidratação venosa, laboratório e observação prolongada')
  };
  var PADRAO = d(CIR, 'leito de observação adulto', 'cirurgia geral, laboratório e imagem');

  function nomeHip(hip) {
    var l = (RR.queixas[ID] || {}).hipoteses, h = (Array.isArray(l) ? l : []).filter(function (x) { return x && x.id === hip; })[0] || hipoteses[hip], n = String((h && h.nome) || '').replace(/[.\s]+$/, '');
    return n.charAt(0).toLowerCase() + n.slice(1);
  }
  function motivoGrave(ctx, hip, u, destino) {
    var x = DESTINO[hip] || PADRAO, n = nomeHip(hip).replace(/^suspeita de /, ''), base;
    if (!hip) base = dor(ctx, u) + ', causa a esclarecer';
    else if (hip === 'inespecifica') base = dor(ctx, u) + ', com sinal de alarme e sem causa definida';
    else if (hip === 'colica_renal' && febre(ctx)) base = 'cólica renal com febre, possível obstrução com infecção';
    else if (emCasa(hip)) base = n + (destino === 'transferencia' ? ', com sinal de alarme ou sem controle dos sintomas' : ', em observação');
    else base = 'suspeita de ' + n;
    return base + (u.houveHipotensao(ctx) ? ', com hipotensão registrada' : '') + '; necessita de ' + x.rec + (destino === 'transferencia' ? ', não disponível nesta unidade' : '');
  }
  function encaminhar(ctx, hip, destino, u) {
    var ubs = 'Unidade Básica de Saúde', x = DESTINO[hip] || PADRAO;
    if (destino !== 'alta') return { para: x.para, motivo: motivoGrave(ctx, hip, u, destino) };
    switch (hip) {
      case 'colica_biliar': return { para: ubs + ', com pedido de avaliação da cirurgia geral', urgencia: 'eletiva', motivo: 'cólica biliar com dor controlada' + (u.achadoPior(ctx, 'murphy') === 'normal' && !febre(ctx) ? ', sem febre registrada e com Murphy negativo' : '') + '; ultrassom de abdome e avaliação de colecistectomia eletiva' };
      case 'colica_renal': return { para: ubs + ' ou urologia ambulatorial', urgencia: gestante(ctx) || tem(ctx, 'drc') ? 'prioritária' : 'eletiva', motivo: 'cólica renal com dor controlada; imagem das vias urinárias, função renal, seguimento do cálculo e prevenção de novas crises' };
      case 'dispepsia': return { para: ubs, urgencia: idade(ctx) > 60 ? 'prioritária, para endoscopia' : 'eletiva', motivo: 'dispepsia; ' + (idade(ctx) > 60 ? 'endoscopia digestiva alta, por sintoma após os 60 anos' : 'reavaliar após 4 semanas de tratamento e pesquisar Helicobacter pylori') + (tem(ctx, 'aine_cronico') ? '; rever o uso de anti-inflamatório' : '') };
      case 'cistite': return { para: gestante(ctx) ? 'Pré-natal na ' + ubs : ubs, urgencia: gestante(ctx) || homem(ctx) ? 'prioritária' : 'eletiva', motivo: gestante(ctx) ? 'cistite na gestação, tratada; urocultura de controle 7 dias após o fim do tratamento' : homem(ctx) ? 'infecção urinária em homem; urocultura e avaliação da próstata' : 'cistite tratada; reavaliar se os sintomas persistirem ou voltarem' };
      case 'constipacao': return { para: ubs, urgencia: idade(ctx) >= 50 ? 'prioritária, se a mudança do hábito for recente' : 'eletiva', motivo: 'constipação intestinal; ajuste do tratamento e investigação se houver mudança recente do hábito, perda de peso ou sangue nas fezes' };
      case 'gastroenterite': return { para: ubs, urgencia: 'eletiva', motivo: 'gastroenterite aguda, sem sinal de alarme registrado; reavaliar hidratação se não melhorar em 2 dias' };
      case 'inespecifica': return { para: 'Esta unidade ou ' + ubs, urgencia: 'reavaliação em 12 a 24 h', motivo: dor(ctx, u) + ', sem sinal de alarme registrado e sem causa definida; repetir o exame do abdome' };
      default: return { para: ubs, urgencia: 'prioritária', motivo: hip ? nomeHip(hip) + '; seguimento' : dor(ctx, u) + '; seguimento' };
    }
  }
  function central(ctx, hip, destino) {
    if (destino === 'alta') return {};
    var x = DESTINO[hip] || PADRAO;
    return { vaga: destino === 'transferencia' ? 'emergência' : 'urgência', leito: x.leito, recurso: x.rec, internamento: '' };
  }

  function indicacao(ctx, hip, ids, u) {
    var l = [dor(ctx, u)], por = function (id, t) { if (sim(ctx, id)) l.push(t); };
    if (u.houveHipotensao(ctx)) l.push('hipotensão');
    if (u.houveFebre(ctx)) l.push('febre'); else por('febre', 'febre referida');
    [['migrou', 'migração da dor'], ['vomito', 'vômitos'], ['diarreia', 'diarreia'], ['parou_fezes_gases', 'parada de fezes e gases'], ['ictericia', 'icterícia ou colúria'], ['irradia_dorso', 'irradiação para o dorso'], ['disuria', 'disúria'],
      ['hematuria', 'hematúria'], ['atraso_menstrual', 'atraso menstrual'], ['sangramento_vaginal', 'sangramento vaginal'], ['sangramento_digestivo', 'sangramento digestivo'], ['sincope', 'síncope'], ['dor_toracica', 'dor torácica']].forEach(function (x) { por(x[0], x[1]); });
    [['defesa', 'defesa abdominal'], ['blumberg', 'Blumberg positivo'], ['murphy', 'Murphy positivo'], ['giordano', 'Giordano positivo']].forEach(function (x) { if (u.achadoPior(ctx, x[0]) === 'alterado') l.push(x[1]); });
    if (hip && hip !== 'inespecifica') l.push('hipótese: ' + nomeHip(hip));
    return l.join('; ');
  }

  // ---------- orientações ----------
  var ALARME = 'Volte na hora ou ligue 192 se tiver desmaio, barriga dura, dor forte que não passa, vômito com sangue ou fezes pretas.';
  var orientacoes = {
    geral: ['Ainda não há receita para casa. Aguarde a reavaliação do médico.', ALARME],
    transferencia: ['Você vai para um hospital com mais recursos. Não há receita para casa.', 'Não coma nem beba até ser avaliado, a não ser que o médico libere.', 'Leve a lista dos remédios que usa, com a dose e o horário da última tomada.'],
    dispepsia: [
      'Coma porções menores e evite álcool, cigarro e o alimento que piora a queimação.',
      'Não tome anti-inflamatório por conta própria.',
      'Marque consulta na unidade de saúde ao terminar o remédio, ou antes se não melhorar.',
      'Procure atendimento se emagrecer sem querer, tiver dificuldade para engolir ou vômitos repetidos.',
      'Ligue 192 se a dor vier com aperto no peito, falta de ar ou suor frio.', ALARME
    ],
    gastroenterite: [
      'Beba líquidos aos poucos, várias vezes ao dia. Evite refrigerante e não adoce chá ou suco.',
      'Mantenha a alimentação de costume. Não tome remédio para prender o intestino.',
      'Lave as mãos depois de usar o banheiro e antes de comer.',
      'Volte se não melhorar em 2 dias, se vomitar tudo o que bebe, tiver muita sede, urinar pouco ou tiver sangue nas fezes.',
      'Volte também se a dor ficar parada em um ponto, principalmente embaixo, do lado direito.', ALARME
    ],
    constipacao: [
      'Beba água ao longo do dia e coma frutas, verduras e grãos integrais.',
      'Vá ao banheiro quando sentir vontade, sem adiar. Caminhar ajuda.',
      'Volte na hora se parar de soltar gases, se a barriga inchar, se vomitar ou se tiver febre.',
      'Marque consulta na unidade de saúde se o intestino mudou há pouco tempo, se emagreceu ou se viu sangue nas fezes.', ALARME
    ],
    cistite: [
      'Beba água durante o dia e não segure a urina.',
      'Volte na hora se tiver febre, calafrio, dor nas costas ou vômito: a infecção pode ter chegado ao rim.',
      'Volte se não melhorar em 2 a 3 dias de tratamento ou se os sintomas voltarem.'
    ],
    colica_biliar: [
      'Evite comida gordurosa até a consulta.',
      'Leve o encaminhamento à unidade de saúde para fazer o ultrassom e falar com o cirurgião.',
      'Volte na hora se a dor durar mais de algumas horas, se tiver febre, calafrio, olhos amarelos ou urina escura.', ALARME
    ],
    colica_renal: [
      'Beba água normalmente, sem forçar durante a dor.',
      'Urine em um recipiente ou coador e guarde a pedra, se sair.',
      'Volte na hora se tiver febre ou calafrio, se parar de urinar ou se a dor não passar com o remédio.',
      'Leve o encaminhamento à unidade de saúde para fazer o exame de imagem, mesmo que a dor passe.', ALARME
    ],
    inespecifica: [
      'Hoje não encontramos sinal de gravidade, mas a causa da dor ainda não está definida. Algumas doenças só aparecem nas horas seguintes.',
      'Volte para reavaliação em 12 a 24 horas, mesmo se estiver melhor.',
      'Coma leve e beba líquidos aos poucos.',
      'Volte na hora se a dor aumentar, mudar de lugar ou ficar parada em um ponto, principalmente embaixo, do lado direito.',
      'Volte na hora se tiver febre, vômitos, olhos amarelos, barriga inchada ou se parar de evacuar e soltar gases.', ALARME
    ]
  };
  function ajustarOrientacoes(ctx, hip, u, l) {
    // Só se afirma que não há gravidade com alta definida e exame essencial completo
    if (hip === 'inespecifica' && (u.destino(ctx, hip) !== 'alta' || faltaExame(ctx, u))) l[0] = 'A causa da sua dor ainda não está definida. Algumas doenças só aparecem nas horas seguintes.';
    if (tem(ctx, 'cardiopatia') || tem(ctx, 'drc')) l = l.map(function (t) { return /^Beba |beba líquidos/.test(t) ? 'Beba líquidos na quantidade que o médico definir, por causa da sua doença do coração ou dos rins.' : t; });
    if (prenhe(ctx)) l.push(gestante(ctx) ? 'Gestante: volte na hora se tiver sangramento, perda de líquido, contração ou se o bebê mexer menos.' : 'Faça o teste de gravidez. Volte na hora se tiver sangramento ou dor forte embaixo da barriga.');
    return l;
  }

  // ---------- medidas próprias, para o "Realizado" ----------
  function medida(nomes, generico) {
    return function (t) {
      var baixo = t.toLowerCase(), l = nomes.filter(function (n) { return baixo.indexOf(n) >= 0; });
      var via = /\b(EV|IV|endovenos[ao]|intravenos[ao])\b/i.test(t) ? 'EV' : /\bIM\b|intramuscular/i.test(t) ? 'IM' : /\bVO\b|via oral/i.test(t) ? 'VO' : '';
      return l.length === 1 ? RR.documentosMotor.med(l[0], via)(t) : generico + ', medicamento e dose ' + VAZIO;
    };
  }
  var feitos = [
    ['analgesia', /analg[ée]s|tratar a dor|dipirona|paracetamol|cetoprofeno|tenoxicam|cetorolaco|ibuprofeno|morfina|tramadol|escopolamina|anti-inflamat/i,
      medida(['dipirona', 'paracetamol', 'cetoprofeno', 'tenoxicam', 'cetorolaco', 'ibuprofeno', 'morfina', 'tramadol', 'escopolamina'], 'analgesia')],
    ['antiemetico', /antiem[ée]tic|ondansetrona|metoclopramida|bromoprida|n[áa]usea/i, medida(['ondansetrona', 'metoclopramida', 'bromoprida'], 'antiemético')],
    ['protetor', /omeprazol|pantoprazol|bomba de pr[óo]tons/i, medida(['omeprazol', 'pantoprazol'], 'inibidor da bomba de prótons')],
    ['jejum', /jejum/i, function () { return 'jejum'; }],
    ['sonda', /nasog[áa]stric|\bsng\b/i, function () { return 'sonda nasogástrica, débito ' + VAZIO + ' mL'; }],
    ['hcg', /beta-?\s?hcg|teste de gravidez/i, function () { return 'teste de gravidez, resultado ' + VAZIO; }]
  ];

  RR.documentos[ID] = RR.documentosMotor.criar(ID, {
    hipoteses: hipoteses,
    semHipotese: 'Dor abdominal a esclarecer',
    consulta: function (ctx, hip, u) { return dor(ctx, u); },
    frases: frases,
    sintomas: { vomito: 'vômitos', febre: 'febre', sincope: 'síncope', parou_fezes_gases: 'parada de fezes e gases', sangramento_digestivo: 'sangramento digestivo', sangramento_vaginal: 'sangramento vaginal', dor_toracica: 'dor torácica' },
    // Só entra se a pergunta não for essencial e não tiver sido respondida; sai destacado
    tipico: {
      gastroenterite: { diarreia: 'sim' }, cistite: { disuria: 'sim' }, colica_biliar: { gordura: 'sim' }, constipacao: { melhora_evacuar: 'sim' },
      apendicite: { perda_apetite: 'sim' }
    },
    ajustarHipotese: function (ctx, hip) {
      if (!gestante(ctx)) return null;
      return hip === 'cistite' ? { nome: 'Cistite aguda na gestação', cid: 'O23.1', cidOpcoes: 'O23.1 (infecção da bexiga na gravidez)' } :
        hip === 'pielonefrite' ? { nome: 'Pielonefrite aguda na gestação', cid: 'O23.0', cidOpcoes: 'O23.0 (infecção do rim na gravidez)' } : null;
    },
    conflitos: [
      { r: ['febre'], quando: function (ctx, u) { return u.resposta(ctx, 'febre') === 'nao' && u.houveFebre(ctx); }, motivo: 'negou febre, mas a temperatura medida está elevada' },
      { r: ['diarreia', 'parou_fezes_gases'], quando: function (ctx, u) { return u.resposta(ctx, 'diarreia') === 'sim' && u.resposta(ctx, 'parou_fezes_gases') === 'sim'; }, motivo: 'diarreia e parada de fezes ao mesmo tempo' },
      { r: ['sangramento_digestivo'], e: ['toque_retal'], quando: function (ctx, u) { return u.resposta(ctx, 'sangramento_digestivo') === 'nao' && u.achado(ctx, 'toque_retal') === 'alterado'; }, motivo: 'negou sangramento digestivo, mas o toque retal está alterado' },
      { e: ['palpacao'], quando: function (ctx, u) { return u.achado(ctx, 'palpacao') === 'normal' && ['defesa', 'blumberg', 'murphy', 'rovsing', 'massa_pulsatil'].some(function (id) { return u.achado(ctx, id) === 'alterado'; }); }, motivo: 'palpação normal com sinal alterado no abdome' }
    ],
    sistemas: {
      Abdome: ['inspecao', 'ausculta_abdome', 'percussao', 'palpacao', 'defesa', 'blumberg', 'murphy', 'rovsing', 'psoas', 'obturador', 'massa_pulsatil', 'hernias', 'toque_retal', 'abdome'],
      'Geniturinário': ['giordano', 'testiculos']
    },
    exameExtra: ['percussao', 'neurologico', 'pele', 'mmii'],
    exameIndependente: true,
    exameTipico: exameTipico,
    exameGravidade: ['estado_geral', 'perfusao', 'percussao', 'palpacao', 'defesa'],
    rotulos: {
      estado_geral: 'estado geral', perfusao: 'enchimento capilar e pulsos', inspecao: 'inspeção do abdome', ausculta_abdome: 'ausculta do abdome', percussao: 'percussão do abdome', palpacao: 'palpação do abdome', defesa: 'defesa abdominal',
      blumberg: 'sinal de Blumberg', murphy: 'sinal de Murphy', rovsing: 'sinal de Rovsing', psoas: 'sinal do psoas', obturador: 'sinal do obturador', giordano: 'sinal de Giordano', massa_pulsatil: 'pesquisa de massa pulsátil', hernias: 'orifícios herniários',
      toque_retal: 'toque retal', testiculos: 'exame dos testículos', mucosas: 'mucosas', ausculta_pulmonar: 'ausculta pulmonar', ausculta_cardiaca: 'ausculta cardíaca', neurologico: 'exame neurológico', pele: 'pele', mmii: 'membros inferiores',
      otoscopia: 'otoscopia', cadeias_cervicais: 'cadeias cervicais', local: 'localização da dor',
      us_vesicula: 'ultrassom da vesícula', us_rim: 'ultrassom dos rins', us_apendice: 'ultrassom do apêndice', us_aorta: 'ultrassom da aorta', us_liquido_livre: 'pesquisa de líquido livre', us_utero: 'ultrassom do útero'
    },
    plano: plano,
    vigiar: 'dor, abdome, PA, frequência cardíaca e temperatura',
    retorno: function (ctx, hip) {
      return hip === 'inespecifica' ? 'Retorno em 12 a 24 h para novo exame, ou imediato se houver dor intensa, localizada ou migratória, febre, vômitos, síncope, distensão ou parada de fezes e gases' :
        hip === 'cistite' ? 'Retornar se houver febre, calafrio, dor lombar, vômitos ou falta de melhora em 2 a 3 dias' :
        'Retornar imediatamente se houver dor intensa ou persistente, febre, vômitos repetidos, icterícia, síncope, sangramento, distensão ou parada de fezes e gases';
    },
    feitos: feitos,
    // Transferência estável não leva o resumo de choque; ele volta se houve hipotensão, volume ou vasopressor
    resumo: function () { return false; },
    receita: receita,
    semReceita: function (ctx, hip, u) {
      if (!hip) return 'Sem receita para casa: a hipótese ainda não foi definida.';
      if (u.destino(ctx, hip) === 'transferencia') return 'Sem receita para casa: o destino é transferência.';
      return emCasa(hip) ? '' : 'Sem receita para casa: esta hipótese precisa de avaliação no hospital.';
    },
    orientacoes: orientacoes,
    ajustarOrientacoes: ajustarOrientacoes,
    encaminhar: encaminhar,
    indicacao: indicacao,
    central: central
  });
})();
