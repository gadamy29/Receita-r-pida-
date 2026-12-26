# Contrato entre os agentes (app-novo)

Site estático, sem servidor, sem framework e sem IA. JavaScript comum (sem import/export), carregado por <script>. Funciona abrindo o index.html direto. Tudo em português do Brasil.

## Quem escreve o quê

| Arquivo | Agente |
|---|---|
| index.html, estilo.css, app.js | programador |
| conteudo/reacao-alergica.js | conteudo-clinico |
| conteudo/reacao-alergica-exames.js | exames |
| conteudo/documentos-base.js e conteudo/reacao-alergica-documentos.js | documentos |
| relatorios/ (na raiz do repositório) | relatórios dos revisores |

Ninguém edita o arquivo do outro. Todo arquivo de conteúdo começa com:
`window.RR = window.RR || {}; RR.queixas = RR.queixas || {}; RR.exames = RR.exames || {}; RR.documentos = RR.documentos || {};`

Ordem de carga: conteudo/reacao-alergica.js, -exames.js, documentos-base.js, -documentos.js, app.js.

## Estado do atendimento (ctx), mantido pelo app.js

```js
ctx = {
  unidade: {id, nome, cidade},
  modo: 'adulto',                       // 'pediatrico' existe na tela, mas bloqueado: aguarda material do médico
  pac: { nome:'', idade:null, sexo:null /* 'F'|'M' */, peso:null, gestante:false },
  sv: { pas:null, pad:null, fc:null, fr:null, spo2:null, tax:null, glasgow:null, hgt:null }, // número ou null. null = NÃO MEDIDO
  tempo: null,                          // id de uma opção de queixa.tempos
  c: { [idContexto]: true },            // comorbidades, eventos prévios, remédios em uso marcados
  r: { [idPergunta]: 'sim'|'nao' },     // ausente = não respondida
  e: { [idExameFisico]: 'normal'|'alterado' }, // ausente = não examinado
  lab: { [idExame]: valor }
}
```
Regra de ouro: ausente/null nunca é normal, nunca é "não". Toda função recebe ctx e tem de tolerar campos vazios sem lançar erro.

## RR.queixas['reacao-alergica']

```js
{
  id, sistema:'Imunoalérgico', nome,
  visao: 'texto curto',                 // o que pode ser, do grave ao comum
  tempos: [{id, rotulo, porque, efeitos:{hip:+n}}],
  hipoteses: [{id, nome, cid, gravidade:'grave'|'moderada'|'leve', resumo, mecanismo, aFavor:[..], contra:[..], enganos:'com o que confunde'}],
  contexto: [{id, grupo:'comorbidade'|'remedio'|'evento', rotulo, porque, efeitos:{hip:+n}}],
  sinais(ctx) -> [{id, nivel:'grave'|'atencao'|'info', texto, porque, efeitos}],
  perguntas: [{
    id, texto,                          // UMA resposta só, cabe em sim/não
    se(ctx) -> bool,                    // opcional: quando aparece
    essencial: true|false,              // muda conduta: o app cobra se faltar
    porque,                             // mecanismo em linguagem simples
    sim:{ texto, efeitos:{hip:+/-n}, soap }, // texto = o que muda; soap = frase para a história
    nao:{ texto, efeitos, soap }
  }],
  exame: [{id, sistema, manobra, como, se(ctx)?, essencial, porque,
           normal:{soap, efeitos}, alterado:{texto, soap, efeitos}}],
  // Critérios formais vencem a pontuação
  criterios: [{id, hipotese, titulo, quando(ctx)->bool, explicacao(ctx)->string, fonte}],
  redflags: [{id, quando(ctx)->bool, texto, acao, fonte}],
  condutas: { [idHipotese]: {
      destino:'alta'|'observacao'|'transferencia', destinoTexto,
      passos:[{ordem, texto, dose(ctx)->string|null, porque, fonte, conferir:true}],
      seNaoResponder:[{...igual}], evitar:[{texto, porque, fonte}],
      criteriosAlta:[..], observacao:{tempo(ctx)->string, porque, fonte}, transferirSe:[..]
  }},
  fontes: { [idFonte]: {texto, ano, url} }
}
```
Efeitos: inteiros de -3 a +3 (1 fraco, 2 moderado, 3 forte). São apoio didático, não probabilidade.

IDs de hipótese, fixos para todos: `anafilaxia`, `urticaria_aguda`, `angioedema_histaminergico`, `angioedema_bradicinina`, `farmacodermia_grave`, `reacao_local_picada`, `crise_asma`, `vasovagal`.

IDs que os outros arquivos podem usar com segurança (o conteudo-clinico é obrigado a criá-los com estes nomes):
- contexto: `asma`, `cardiopatia`, `mastocitose`, `atopia`, `betabloqueador`, `ieca_bra`, `aine_recente`, `anticoagulante`, `anafilaxia_previa`, `alergia_conhecida`, `angioedema_previo`
- perguntas: `placas_pele`, `prurido`, `inchaco_face`, `dispneia`, `voz_garganta`, `sincope`, `vomito_colica`, `gatilho_alimento`, `gatilho_medicamento`, `gatilho_picada`, `ja_usou_adrenalina`, `febre_bolhas_mucosa`
- exame: `estado_geral`, `pele`, `via_aerea`, `ausculta_pulmonar`, `perfusao`, `mucosas`, `ausculta_cardiaca`, `abdome`, `neurologico`

## RR.exames['reacao-alergica']

```js
{
  pedir: [{id, nome, se(ctx)->bool, prioridade:'pedir'|'considerar'|'nao_pedir', motivo, muda, seNormal, quando, semRecurso, fonte}],
  interpretar: [{id, nome, unidade, faixa(ctx)->{min,max}, passo, alto, baixo, falseia, critico:{abaixo, acima, fonte}, fonte}]
}
```

## RR.documentos

documentos-base.js cria `RR.documentos.base` com: `unidades` (lista {id,nome,cidade,uf,linhas:[]}, dados do app-antigo/05-app.js), `medico` (nome e CRM), `exameNormal` (frases por sistema) e `montar(tipo, ctx, conclusao, itens)`.
O arquivo da queixa cria `RR.documentos['reacao-alergica']`:
```js
{
  soap(ctx, conclusao) -> {texto, pendentes:[{trecho, motivo}]},   // trecho existe literalmente em texto; pendente = pré-preenchido e não confirmado
  receita: { [idHipotese]: [{id, nome, apresentacao, quantidade, posologia, conferir:true, evitarSe(ctx)->string|null, fonte, marcado:true|false}] },
  orientacoes: { [idHipotese]: [..] },                            // sinais de alarme e retorno
  atestado(ctx, conclusao, {dias, comCid}) -> string,
  encaminhamento(ctx, conclusao, {destino, motivo}) -> string,
  clm(ctx, conclusao) -> {texto, pendentes},
  pedidoExames(ctx, listaIds) -> string
}
```
conclusao = {principal:idHipotese|null, criterio:objeto|null, ranking:[{id, pontos}], faltam:[ids], redflags:[..]}

## Clínica

- Só adulto. Nada pediátrico neste capítulo.
- Toda dose com `fonte` e `conferir:true`. A tela mostra "a conferir".
- Realidade: sem lactato, gasometria, triptase, icatibanto, provavelmente sem bomba para tudo. Um médico só. Transferência pode demorar.
- Tom calmo, sem alarmismo. Quadro simples vai para casa.

## Acréscimos da rodada de correção

- `ctx.sv.pasHabitual` (número ou null), `ctx.pac.amamentando` (bool), `ctx.pac.igSemanas` (número ou null, só se gestante), `ctx.recurso = {bomba:'sim'|'nao'|null}`.
- `ctx.feitos`: [{hipotese, id, texto, hora, adrenalina:bool}], preenchido por "Marcar feito". Passo de adrenalina IM tem `adrenalina:true`.
- Passo de conduta pode ter `id` e `se(ctx)`; se devolver false, não aparece. Passo pode ter `doseCurta(ctx)` para a faixa do topo (ex.: "0,5 mg IM = 0,5 mL, sem diluir").
- `RR.queixas[id].destino(ctx, idHipotese) -> {destino:'alta'|'observacao'|'transferencia'|'a_definir', texto, motivos:[..], faltam:[..]}`. É a ÚNICA fonte do destino para a tela, o SOAP e os documentos.
- Perguntas novas: `outros_remedio_recente` não existe; usar as listadas em reacao-alergica.js.

## Reavaliação (rodada 2)

- `ctx.medidas = [{hora:'HH:MM', sv:{...}, e:{...}}]`: avaliações ANTERIORES (ordem cronológica). `ctx.sv` e `ctx.e` são sempre a atual. Vazio se não houve reavaliação.
- O app.js considera um critério ou red flag de gravidade atingido se `quando(ctx)` for verdadeiro AGORA ou em qualquer medida anterior (chama a função com `{...ctx, sv:m.sv, e:m.e}`). Quem melhorou não deixa de ter tido anafilaxia.
- Tempo de observação e destino usam o PIOR momento (atual ou anterior). A resposta ao tratamento usa o atual.
- SOAP: "O" traz a avaliação inicial com hora e a atual com hora.
- Mais de 2 doses de adrenalina IM com sinais ainda presentes = refratária: transferência.

## Rodada 3

- `ctx.medidas[i]` passa a ter também `r` (respostas) e `hora`. Avaliação anterior é chamada com `{...ctx, sv:m.sv, e:m.e, r:Object.assign({}, m.r)}`. `ctx.hora` = hora da avaliação atual.
- Qualquer mudança (vital, exame, resposta, chip) que apagaria um critério ou red flag grave é tratada como nova medida até o médico dizer "correção".
- Hipótese nova: `purpura_febril` (suspeita de doença meningocócica/sepse), gravidade grave, transferência.
