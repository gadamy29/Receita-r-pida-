window.RR = window.RR || {}; RR.queixas = RR.queixas || {}; RR.exames = RR.exames || {}; RR.documentos = RR.documentos || {};

/*
  Base comum dos documentos: unidades, médico, exame físico normal e montagem para impressão.

  Origem dos dados: unidades de app-antigo/05-app.js (UNI_PADRAO); médico de app-antigo/14-layout-sexo-acesso.js.
  Campo vazio no app antigo continua vazio aqui (ex.: telefone do PAM). Nada foi completado por suposição.

  Norma consultada em 26/12/2026: Resolução CFM 2.381/2024 (revogou a 1.658/2002).
  Art. 2º: nome e CRM do médico, RQE se houver, nome do paciente e CPF se houver, data, assinatura,
  contato e endereço profissional. https://www.legisweb.com.br/legislacao/?id=461136

  Nome e CPF do paciente entram só no texto gerado. Este arquivo não grava nada.
*/
(function () {
  'use strict';

  var VAZIO = '___';

  var unidades = [
    {
      id: 'upa', nome: 'UPA 24h Orestes Golanovski', cidade: 'Canoinhas', uf: 'SC',
      linhas: [
        'Secretaria Municipal de Saúde de Canoinhas',
        'UPA 24h Orestes Golanovski',
        'Rua João da Cruz Kreiling, nº 1010, Jardim Esperança – Centro',
        'Canoinhas – SC',
        'Telefone: (47) 3622-2520'
      ]
    },
    {
      id: 'pam', nome: 'PAM – Pronto Atendimento Municipal', cidade: 'Rio Negro', uf: 'PR',
      linhas: [
        'Prefeitura Municipal de Rio Negro – Secretaria Municipal de Saúde',
        'PAM – Pronto Atendimento Municipal',
        'Rua Carlos Hugo Palmquist, nº 245, Estação Nova',
        'Rio Negro – PR, CEP 83880-000'
      ]
    },
    {
      id: 'sl', nome: 'Hospital São Lucas', cidade: 'Major Vieira', uf: 'SC',
      linhas: [
        'Prefeitura Municipal de Major Vieira',
        'Hospital São Lucas',
        'Praça Ercília Gadotti, nº 1.333',
        'Major Vieira – SC, CEP 89480-000',
        'Telefone: (47) 3655-1113. E-mail: hospital@majorvieira.sc.gov.br'
      ]
    }
  ];

  var medico = { nome: 'Dr. Gabriel Lenzi Adamy', crm: 'CRM-SC 41322' };

  // Frases de exame normal. Não citam Glasgow, temperatura nem frequência: isso vem dos sinais vitais.
  var exameNormal = {
    estado_geral: 'Bom estado geral, lúcido, orientado, corado, hidratado, acianótico, anictérico',
    neurologico: 'Pupilas isocóricas e fotorreagentes, força preservada nos quatro membros, sem sinais meníngeos ou déficit focal',
    ausculta_cardiaca: 'Bulhas rítmicas e normofonéticas em dois tempos, sem sopros',
    perfusao: 'Pulsos periféricos palpáveis e simétricos, tempo de enchimento capilar menor que 3 segundos',
    ausculta_pulmonar: 'Murmúrio vesicular presente bilateralmente, sem ruídos adventícios, sem esforço respiratório',
    abdome: 'Plano, flácido, ruídos hidroaéreos presentes, indolor à palpação, sem massas ou visceromegalias, sem irritação peritoneal',
    via_aerea: 'Sem edema de língua, úvula ou palato, sem estridor',
    mucosas: 'Mucosas íntegras, orofaringe sem hiperemia ou exsudato',
    otoscopia: 'Condutos auditivos livres, membranas timpânicas íntegras e translúcidas bilateralmente',
    cadeias_cervicais: 'Sem linfonodomegalias palpáveis',
    pele: 'Sem lesões ou exantema',
    mmii: 'Sem edema, panturrilhas livres, pulsos pediosos palpáveis'
  };

  function dois(n) { return (n < 10 ? '0' : '') + n; }
  function dataHoje() {
    var d = new Date();
    return dois(d.getDate()) + '/' + dois(d.getMonth() + 1) + '/' + d.getFullYear();
  }

  function unidadeDe(ctx) {
    var u = ctx && ctx.unidade, i;
    if (!u) return null;
    var id = typeof u === 'string' ? u : u.id;
    for (i = 0; i < unidades.length; i++) if (unidades[i].id === id) return unidades[i];
    return typeof u === 'object' ? { id: u.id, nome: u.nome || VAZIO, cidade: u.cidade || '', uf: u.uf || '', linhas: u.linhas || [u.nome, u.cidade].filter(Boolean) } : null;
  }

  function nomePaciente(ctx) {
    var n = ctx && ctx.pac && ctx.pac.nome;
    return n && String(n).trim() ? String(n).trim() : VAZIO;
  }

  function cabecalho(ctx) {
    var u = unidadeDe(ctx);
    return u ? u.linhas.join('\n') : 'Unidade: ' + VAZIO;
  }

  function rodape(ctx) {
    var u = unidadeDe(ctx);
    var cidade = u && u.cidade ? u.cidade + (u.uf ? ' – ' + u.uf : '') : VAZIO;
    return cidade + ', ' + dataHoje() + '\n\n\n______________________________\n' + medico.nome + '\n' + medico.crm;
  }

  function folha(ctx, titulo, corpo) {
    return [
      cabecalho(ctx),
      titulo,
      'Paciente: ' + nomePaciente(ctx) + '\nCPF: ' + VAZIO,
      corpo,
      rodape(ctx)
    ].join('\n\n');
  }

  function itensReceita(doc, conclusao, itens) {
    var h = conclusao && conclusao.principal;
    var lista = (h && doc && doc.receita && doc.receita[h]) || [];
    if (!Array.isArray(itens)) return lista.filter(function (i) { return i.marcado; });
    return itens.map(function (x) {
      if (x && typeof x === 'object') return x;
      return lista.filter(function (i) { return i.id === x; })[0] || null;
    }).filter(Boolean);
  }

  /*
    montar(tipo, ctx, conclusao, itens) devolve texto simples pronto para imprimir ou copiar.
    tipo             itens
    'soap', 'clm'    não usa. Devolve só o texto, sem cabeçalho (vai para o prontuário ou a Central de Leitos)
    'receita'        lista de itens ou de ids; sem lista, usa os que têm marcado: true
    'orientacoes'    não usa
    'atestado'       {dias, comCid}
    'encaminhamento' {destino, motivo}
    'exames'         lista de ids
    ctx.queixa é opcional; sem ele, usa 'reacao-alergica'.
  */
  function montar(tipo, ctx, conclusao, itens) {
    ctx = ctx || {};
    conclusao = conclusao || {};
    var doc = RR.documentos[ctx.queixa || 'reacao-alergica'];
    if (!doc) return '';
    var h = conclusao.principal || null;

    if (tipo === 'soap') return doc.soap(ctx, conclusao).texto;
    if (tipo === 'clm') return doc.clm(ctx, conclusao).texto;
    if (tipo === 'atestado') return folha(ctx, 'ATESTADO MÉDICO', doc.atestado(ctx, conclusao, itens || {}));
    if (tipo === 'encaminhamento') return folha(ctx, 'ENCAMINHAMENTO', doc.encaminhamento(ctx, conclusao, itens || {}));
    if (tipo === 'exames' || tipo === 'pedidoExames') return folha(ctx, 'PEDIDO DE EXAMES', doc.pedidoExames(ctx, itens, conclusao));

    if (tipo === 'orientacoes') {
      var o = typeof doc.orientacoesDe === 'function' ? doc.orientacoesDe(ctx, conclusao) : (h && doc.orientacoes[h]) || doc.orientacoes.geral || [];
      return folha(ctx, 'ORIENTAÇÕES AO PACIENTE', o.join('\n'));
    }

    if (tipo === 'receita') {
      if (h === 'purpura_febril') return 'Sem receita para casa: suspeita de doença meningocócica ou sepse, o destino é transferência de emergência.';
      if (h === 'farmacodermia_grave') return 'Sem receita para casa: suspeita de farmacodermia grave, o destino é transferência.';
      // Capítulos feitos com documentos-motor.js: aviso sem receita ou, sem remédio, só as orientações
      var doMotor = typeof doc.semReceita === 'function', semRec = doMotor ? doc.semReceita(ctx, conclusao) : '';
      if (semRec) return semRec;
      var lista = itensReceita(doc, conclusao, itens);
      if (doMotor && !lista.length) return montar('orientacoes', ctx, conclusao);
      if (!lista.length) return folha(ctx, 'RECEITUÁRIO', 'Nenhum medicamento selecionado.');
      var aviso = typeof doc.avisoDestino === 'function' ? doc.avisoDestino(ctx, conclusao) : '';
      return folha(ctx, 'RECEITUÁRIO', (aviso ? aviso + '\n\n' : '') + 'Uso oral\n\n' + lista.map(function (i, n) {
        return (n + 1) + '. ' + i.nome + ' ' + i.apresentacao + ' – ' + i.quantidade + '\n' + i.posologia;
      }).join('\n\n'));
    }
    return '';
  }

  RR.documentos.base = {
    unidades: unidades,
    medico: medico,
    exameNormal: exameNormal,
    unidadeDe: unidadeDe,
    nomePaciente: nomePaciente,
    dataHoje: dataHoje,
    montar: montar
  };
})();
