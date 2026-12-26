# Capítulo 2: hipotensão ou má perfusão (choque), só adulto

Vale todo o `CONTRATO.md`. Aqui está só o que é próprio deste capítulo e as lições do primeiro.

## Arquivos

| Arquivo | Agente |
|---|---|
| conteudo/choque.js | conteudo-clinico |
| conteudo/choque-exames.js | exames |
| conteudo/documentos-motor.js e conteudo/choque-documentos.js | documentos |
| index.html, estilo.css, app.js | programador |

Id da queixa: `choque`. `sistema:'Paciente grave'`, `nome:'Hipotensão ou má perfusão'`. Não mexer nos arquivos `reacao-alergica*`.
`documentos-motor.js`: motor genérico para todos os capítulos daqui em diante, `RR.documentosMotor.criar(idQueixa, config)` devolve o objeto de `RR.documentos[id]` (soap, receita, orientacoesDe, atestado, encaminhamento, clm, pedidoExames, avisoDestino) lendo frases, condutas e destino da própria queixa. O arquivo do capítulo só traz a config (frases típicas por hipótese, planos, receitas).

## Raciocínio

A entrada é o paciente hipotenso, mal perfundido, prostrado ou com lipotimia, nunca "choque séptico" pronto. Três perguntas em sequência: (1) está em choque ou só com PA baixa? (2) qual mecanismo: falta volume, falta bomba, vaso aberto ou obstrução? (3) o que não pode esperar?
PA normal não exclui choque; PA baixa isolada, assintomática e habitual não é choque.

Hipóteses, IDs fixos: `septico`, `hemorragico`, `hipovolemico` (desidratação, vômito, diarreia, queimadura), `cardiogenico`, `arritmia` (bradi ou taquiarritmia instável), `tep`, `tamponamento`, `pneumotorax_hipertensivo`, `anafilatico` (manda abrir o capítulo de reação alérgica), `neurogenico`, `adrenal`, `medicamentoso` (betabloqueador, bloqueador de cálcio, anti-hipertensivo, sedativo), `hipotensao_sem_choque` (habitual, postural leve, vasovagal resolvido: pode ir para casa).

IDs garantidos para os outros arquivos:
- contexto: `cardiopatia`, `has`, `diabetes`, `drc`, `hepatopatia`, `imunossupressao`, `corticoide_cronico`, `cancer_ativo`, `cirurgia_recente`, `tev_previo`, `betabloqueador`, `bloqueador_calcio`, `anti_hipertensivo`, `diuretico`, `anticoagulante`, `antiagregante_aine`, `alergia_conhecida`, `transporte_longe`
- perguntas: `febre_infeccao`, `sangramento_visivel`, `melena_hematemese`, `trauma_recente`, `vomito_diarreia`, `dor_toracica`, `dispneia`, `dor_abdominal`, `sincope`, `exposicao_alergeno`, `parou_corticoide`, `excesso_remedio`, `pa_habitual_baixa`, `sintoma_agora`, `atraso_menstrual`, `diurese_baixa`
- exame: `estado_geral`, `perfusao`, `extremidades`, `livedo`, `jugulares`, `ausculta_pulmonar`, `ausculta_cardiaca`, `abdome`, `toque_retal`, `pele`, `mucosas`, `neurologico`, `mmii`, `elevacao_pernas`
- ultrassom (grupo no exame, `sistema:'Ultrassom à beira do leito'`): `us_coracao`, `us_veia_cava`, `us_pulmao`, `us_abdome_fast`, `us_vv_mmii`. A unidade tem transdutor convexo e linear, sem setorial. Ausente = não feito, nunca normal.

## Realidade

Sem lactato, gasometria, D-dímero. Heparina só subcutânea. Bomba de infusão talvez. Um médico só; transferência pode demorar horas. Sempre dizer o substituto: enchimento capilar, livedo, diurese, consciência, resposta ao volume.

## Lições do capítulo 1 (obrigatórias)

1. Ausente nunca vale "não" nem "normal". Regra que exclui algo exige "não" explícito.
2. Quem melhorou não deixa de ter tido choque: destino e tempo usam o PIOR momento (`ctx.medidas` inclui sv, e, r). Se o paciente melhorou, a conduta não manda repetir o que já não precisa.
3. `destino(ctx, id)` é a única fonte do destino; red flag nunca convive com alta; faltou vital = `a_definir`. `destino(ctx, null)` também responde. PAS menor que 90 em algum momento, vasopressor ou volume dado: nunca alta automática, exceto regra explícita de PA habitual baixa sem sintoma e bem perfundido.
4. Uma red flag que muda o diagnóstico precisa de hipótese e conduta próprias.
5. Duas concentrações do mesmo remédio nunca aparecem juntas. Depende de bomba? `se(ctx)` com `ctx.recurso.bomba`; sem resposta, só pedir para informar. Todo preparo traz RÓTULO com concentração.
6. Toda dose por peso tem teto e trata peso ausente ("informe o peso").
7. Achado no SOAP nunca vem com "ou". O texto "Realizado" é curto e só com o que foi marcado.
8. Essencial sem resposta sai como "Não informado", não como "Nega".
9. Exame "não pedir" some quando uma red flag pede o exame.
10. Passos que vão na faixa do topo (os 4 primeiros) têm `doseCurta` ou texto de até 45 caracteres.
11. Escolhas do app sem fonte são ditas como tal ("regra do app"). Fonte citada tem de dizer o que o texto atribui.
12. Critérios formais têm id iniciado por `formal_`; regras próprias, não.
13. Alerta sem exagero: hipotenso que só tomou anti-hipertensivo demais e está bem não é sepse.
14. Perguntas: cerca de 12 a 14 no caso comum; as demais condicionais.
