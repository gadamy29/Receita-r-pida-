# Regras para todo capítulo novo (a partir do 4)

Valem `CONTRATO.md` (formato), as lições do `CONTRATO-choque.md` e o formato do `CONTRATO-abdominal.md` (`opcoes`, `texto` do professor, `atestado`). Autorização geral do médico em 26/12/2026: seguir os capítulos sem perguntar. Toda dose continua "a conferir" até ele aprovar.

## Campos da queixa que a tela lê
`comum`, `perguntasMax: 12`, `semHipotese` (id da hipótese benigna sem causa definida), `antesDeConcluir(ctx)` (ids que travam a conclusão), `destino(ctx, id)`, `atestado`, `sintomasAtuais`; hipótese pode ter `sexo` e `cabe(ctx)`. `mapa` só existe para o abdome; nos demais, o local é pergunta com `opcoes`.

## Lições do capítulo 3
1. Hipótese só lidera pela pontuação com 3 pontos ou mais. Dê pontos ao que é típico; não distribua 1 ponto a tudo.
2. Exame que muda a conduta (ECG, teste de gravidez, glicemia) trava a conclusão até ter resultado, e o próximo passo é fazê-lo.
3. "Ainda não fiz" não é "normal". Um único exame normal não libera quando a fonte manda repetir.
4. Grave com quadro atípico (idoso, diabético, mulher, quem já teve doença parecida) tem de ser pego: teste mentalmente cada hipótese grave sem o sinal clássico.
5. Simples vai para casa: teste cada hipótese benigna com exame normal até a alta e com receita.
6. Remédio perigoso (insulina, trombolítico, anticoagulante, betabloqueador, nitrato) só aparece com o dado que o libera respondido; `se(ctx)` checa contraindicação e alergia. Sem o dado, o passo diz o que falta.
7. O documento lê a resposta da conversa, não só `lab`. Exame já feito não é pedido de novo. Só um antimicrobiano marcado.
8. Diferencial do documento precisa de 2 pontos e caber no sexo.
9. Dose de opioide, sedativo, vasoativo: com fonte ou "não confirmado".
10. Escrita: frase curta, colega para colega, sem alarme. Nada de "ou" em achado do SOAP.
11. Não abrir fontes demais: diretriz brasileira principal, uma internacional e as bulas necessárias.
12. Arquivo novo precisa executar: ES5 simples, sem import; conferir vírgulas e parênteses. Tamanho alvo do conteúdo: até 120 KB.
