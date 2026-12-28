/* Segurança que vale para qualquer queixa: saturação baixa e glicemia baixa sempre têm conduta.
   Entra depois dos capítulos e só completa o que o capítulo não trata. Capítulos com regra própria ficam de fora. */
window.RR = window.RR || {};
(function () {
  'use strict';
  var FORA = { oxigenio: ['choque', 'reacao-alergica', 'dispneia'], glicose: ['choque', 'reacao-alergica'] };
  var ACAO = 'Acordado e engole: 15 g de açúcar por boca. Confuso ou não engole: glicose 50%, 50 a 100 mL EV; sem veia, glucagon 1 mg IM. Repita em 15 minutos e examine de novo.';
  function n(ctx, k) { var v = ctx && ctx.sv ? ctx.sv[k] : null; return typeof v === 'number' && isFinite(v) ? v : null; }
  function dpoc(ctx) { return !!(ctx && ctx.c && ctx.c.dpoc); }   // no DPOC, 88 a 92% é o alvo, não alarme
  function satBaixa(ctx) { var s = n(ctx, 'spo2'); return s !== null && s < (dpoc(ctx) ? 88 : 94); }
  function satGrave(ctx) { var s = n(ctx, 'spo2'); return s !== null && s < (dpoc(ctx) ? 85 : 90); }
  function hipo(ctx) { var g = n(ctx, 'hgt'); return g !== null && g < 70; }
  function visivel(p, ctx) { try { return !p.se || !!p.se(ctx); } catch (e) { return false; } }
  // Só aparece se nenhum outro passo visível já faz o mesmo.
  function semOutro(passos, eu, re, quando) {
    return function (ctx) { return quando(ctx) && !passos.some(function (p) { return p && p !== eu && re.test(String(p.id)) && visivel(p, ctx); }); };
  }
  Object.keys(RR.queixas || {}).forEach(function (id) {
    var q = RR.queixas[id];
    if (!q || !q.condutas || !Array.isArray(q.redflags)) { return; }
    var ox = FORA.oxigenio.indexOf(id) < 0, gl = FORA.glicose.indexOf(id) < 0;
    q.fontes = q.fontes || {};
    q.fontes.comum_o2 = { texto: 'Alvo de saturação: British Thoracic Society, oxigênio em adultos (lida em parte no capítulo de dispneia)', ano: 2017, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5531304' };
    q.fontes.comum_hipo = { texto: 'Manual MSD, versão profissional: hipoglicemia (glicose 50%, 50 a 100 mL EV)', ano: 'não confirmado', url: 'https://www.msdmanuals.com/pt/profissional/endocrinologia/diabetes-melito-e-hipoglicemia/hipoglicemia' };
    q.fontes.comum_regra = { texto: 'Regra do app, sem fonte aberta', ano: 'não confirmado', url: '' };
    Object.keys(q.condutas).forEach(function (h) {
      var passos = q.condutas[h].passos;
      if (!Array.isArray(passos)) { return; }
      if (gl) {
        var g = { ordem: -2, id: 'glicose_comum', texto: 'Glicemia baixa: corrigir agora e examinar de novo.', doseCurta: function () { return 'Glicemia baixa: açúcar por boca ou glicose 50% EV'; },
          dose: function () { return 'Acordado e engolindo bem: 15 g de açúcar por boca (1 colher de sopa em água, ou suco). Confuso ou sem engolir: glicose 50%, 50 a 100 mL EV em bolus, em veia calibrosa. Sem veia: glucagon 1 mg IM, se houver. Repetir a glicemia em 15 minutos.'; },
          porque: 'O cérebro vive de açúcar. A falta dele imita AVC, ansiedade e quase tudo.', fonte: 'comum_hipo', conferir: true };
        g.se = semOutro(passos, g, /hipoglic|glicose/, hipo); passos.unshift(g);
      }
      if (ox) {
        var o = { ordem: -1, id: 'oxigenio_comum', texto: 'Saturação baixa: oxigênio agora e procurar a causa.', doseCurta: function () { return 'Oxigênio: alvo de 94 a 98% (DPOC: 88 a 92%)'; },
          dose: function () { return 'Titular pelo oxímetro: 94 a 98%. Em DPOC, obesidade grave ou doença neuromuscular: 88 a 92%, com cateter nasal ou Venturi, porque pode reter gás carbônico. Máscara com reservatório só abaixo de 85% sem esse risco, ou em estado crítico.'; },
          porque: 'Esta queixa sozinha não baixa a saturação. Confira o oxímetro, ausculte e abra o capítulo de dispneia.', fonte: 'comum_o2', conferir: true };
        o.se = semOutro(passos, o, /oxig|^o2/, satBaixa); passos.unshift(o);
      }
    });
    function tem(f) { return q.redflags.some(function (x) { return x.id === f; }); }
    if (ox) {
      q.redflags.push({ id: 'rf_spo2_comum', quando: function (ctx) { return satGrave(ctx); }, texto: 'Saturação muito baixa.', acao: 'Oxigênio agora, alvo de 94 a 98% (DPOC: 88 a 92%). Procure a causa: abra o capítulo de dispneia.', fonte: 'comum_regra', duvida: true, guarda: true });
    }
    if (gl) {
      var ex = q.redflags.filter(function (x) { return x.id === 'rf_hipoglicemia'; })[0];
      if (ex) { ex.faixa = true; ex.acao = ACAO; }
      else { q.redflags.push({ id: 'rf_hipoglicemia', quando: hipo, texto: 'Glicemia baixa.', acao: ACAO, fonte: 'comum_hipo', duvida: true, faixa: true }); }
    }
  });
  // DPOC muda o alvo de oxigênio: o capítulo que não pergunta ganha o botão.
  Object.keys(RR.queixas || {}).forEach(function (id) {
    var q = RR.queixas[id];
    if (!q || !Array.isArray(q.contexto) || FORA.oxigenio.indexOf(id) >= 0 || q.contexto.some(function (x) { return x.id === 'dpoc'; })) { return; }
    var tem = q.contexto.some(function (x) { return x.id === 'dpoc_asma'; });
    q.contexto.push({ id: 'dpoc', grupo: 'comorbidade', rotulo: tem ? 'DPOC com saturação habitual baixa' : 'DPOC', porque: 'O alvo de saturação dele é de 88 a 92%.', efeitos: {} });
  });
  // Para o plano do SOAP: só fala do que ainda não foi feito nem está escrito.
  RR.comumPlano = function (ctx, id, plano) {
    var L = [], texto = (plano || []).join(' '), feitos = ((ctx && ctx.feitos) || []).map(function (f) { return String((f && f.id) || '') + ' ' + String((f && f.texto) || ''); }).join(' ');
    if (FORA.oxigenio.indexOf(id) < 0 && satBaixa(ctx) && !/oxig/i.test(texto + ' ' + feitos)) { L.push('Oxigênio suplementar, alvo de ' + (dpoc(ctx) ? '88 a 92%' : '94 a 98%') + ', e investigar a causa da hipoxemia'); }
    if (FORA.glicose.indexOf(id) < 0 && hipo(ctx) && !/glic/i.test(texto + ' ' + feitos)) { L.push('Corrigir a glicemia agora e repetir em 15 minutos'); }
    return L;
  };
})();
