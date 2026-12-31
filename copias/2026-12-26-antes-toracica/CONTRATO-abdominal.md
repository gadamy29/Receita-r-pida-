# Modo professor + capítulo 3: dor abdominal (adulto)

Valem o `CONTRATO.md` e as lições do `CONTRATO-choque.md`. O médico achou a tela carregada e confusa. Ele quer um professor que pega na mão: UMA coisa por vez, com o porquê, e no fim os documentos prontos. Fila grande: rapidez vale tanto quanto ensino.

## Arquivos

| Arquivo | Agente |
|---|---|
| index.html, estilo.css, app.js | programador |
| conteudo/dor-abdominal.js | conteudo-clinico |
| conteudo/dor-abdominal-exames.js | exames |
| conteudo/dor-abdominal-documentos.js (e documentos-motor.js, se preciso) | documentos |

Id da queixa: `dor-abdominal`, `sistema:'Gastrointestinal'`, `nome:'Dor abdominal'`. Não editar os arquivos de alergia e choque.

## Novidades do formato

- Pergunta pode ter `opcoes: [{id, rotulo, texto, efeitos, soap}]` no lugar de sim/não; escolha única; `ctx.r[id] = idDaOpcao`. `rotulo` com até 28 caracteres.
- Primeira pergunta: mapa do corpo. `queixa.mapa = {pergunta, porque, regioes:[{id, rotulo, ensina, efeitos, soap}]}`; `ctx.local = [ids]` (uma ou mais). Regiões fixas: `epigastrio`, `hcd`, `hce`, `periumbilical`, `flanco_d`, `flanco_e`, `fid`, `fie`, `hipogastrio`, `difusa`. `ensina` = que órgão mora ali e por que dói ali, em 1 frase.
- Toda resposta tem `texto`: a fala do professor depois da resposta, 1 a 2 frases, dizendo o que mudou e por quê. Tom de colega experiente, sem jargão desnecessário, sem frase decorada.
- `queixa.atestado = {[hip]: {dias, porque}}`: sugestão de dias, regra do app, o médico decide.
- `queixa.perguntasMax = 12` no caso comum.

## Hipóteses, IDs fixos

`apendicite`, `colica_biliar`, `colecistite`, `colangite`, `pancreatite`, `dispepsia`, `perfuracao`, `obstrucao`, `hernia_encarcerada`, `diverticulite`, `gastroenterite`, `constipacao`, `isquemia_mesenterica`, `aneurisma`, `colica_renal`, `pielonefrite`, `cistite`, `ectopica`, `anexial` (torção ou cisto roto), `dip`, `torcao_testicular`, `iam_inferior`, `cetoacidose`, `inespecifica` (dor sem sinal de alarme e sem causa definida: casa com reavaliação em 12 a 24 h).

## IDs garantidos

- contexto: `has`, `diabetes`, `cardiopatia`, `drc`, `imunossupressao`, `cirurgia_abdominal`, `litiase_biliar`, `litiase_renal`, `ulcera_previa`, `fibrilacao_atrial`, `anticoagulante`, `aine_cronico`, `corticoide_cronico`, `betabloqueador`, `alcool`, `hernia`, `diu`, `alergia_conhecida`
- perguntas: `inicio` (opcoes: subito, horas, dias), `tipo` (opcoes: colica, continua, queimacao, rasgando), `migrou`, `vomito`, `diarreia`, `parou_fezes_gases`, `febre`, `ictericia`, `irradia_dorso`, `gordura`, `disuria`, `hematuria`, `atraso_menstrual`, `corrimento`, `sangramento_vaginal`, `sangramento_digestivo`, `sincope`, `dor_toracica`, `dor_testicular`, `episodio_previo`, `melhora_evacuar`, `perda_apetite`
- exame: `estado_geral`, `perfusao`, `inspecao`, `ausculta_abdome`, `palpacao`, `defesa`, `blumberg`, `murphy`, `rovsing`, `psoas`, `obturador`, `giordano`, `massa_pulsatil`, `hernias`, `toque_retal`, `testiculos`, `mucosas`, `ausculta_pulmonar`, `ausculta_cardiaca`, e ultrassom `us_vesicula`, `us_rim`, `us_apendice`, `us_aorta`, `us_liquido_livre`, `us_utero`

## Destinos

Vão para casa com receita quando não há alarme: `dispepsia`, `gastroenterite`, `constipacao`, `cistite`, `colica_biliar` e `colica_renal` com dor controlada, `inespecifica`. Os cirúrgicos e graves transferem (a unidade não tem cirurgião nem tomografia).

## Tela (modo professor, padrão nos 3 capítulos)

Etapas: 1 Paciente (idade, sexo, vitais, "toma algum remédio?" e "tem alguma doença?" em chips), 2 Conversa (mapa, depois uma pergunta por vez), 3 Exame (uma manobra por vez, com desenho ou "como fazer" curto), 4 Conclusão (o que eu acho e por quê, em 3 linhas; o que fazer; documentos). Navegação livre entre etapas. Ao lado, só "O que estou pensando": até 3 hipóteses com barra e uma linha. Faixa vermelha só no grave, com um passo por vez. Tudo o mais (listas completas, fontes, exames) atrás de "Ver tudo". Quem tem pressa pode pular para a conclusão a qualquer momento; o app diz o que ficou faltando.
