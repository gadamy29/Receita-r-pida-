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

## Lições do capítulo 4
13. A pergunta que libera um remédio tem de aparecer sempre que o remédio pode aparecer (nada de "falta X" sem lugar para responder). Marcar `sempre: true` nas que não podem ser puladas no grave.
14. Ordem no grave: primeiro o que libera o tratamento que não espera, depois o resto.
15. Alergia e contraindicação respondidas na conversa valem igual ao chip, na tela e na receita.
16. Texto do documento igual à conduta da tela: usar a trava do próprio passo (`liberado(ctx, hip, id)` em `dor-toracica-documentos.js`).
17. Todo caminho de alta exige vitais medidos (PAS, PAD, FC, FR, SpO2, Tax). Dado ausente nunca vale normal.
18. Exame pedido tem motivo que combina com a hipótese. Benigno claro não pede bateria de exames.
19. Doença renal marcada: mostrar o ajuste no lugar da dose, não como nota.

## Lista completa de diagnósticos (pedido do médico em 27/12/2026)
Cada queixa tem, além das hipóteses que conduzem o raciocínio, a lista de todos os outros diagnósticos possíveis no adulto. Arquivo `conteudo/<id>-diagnosticos.js`:
`RR.queixas['<id>'].outros = [ { sistema:'Cardiovascular', itens:[ { id, nome, gravidade:'grave'|'moderada'|'leve', pista, porque, confirma, conduta, quando:function (ctx) {...} } ] } ]`
- `pista`: o que na história ou no exame faz pensar nele. `confirma`: o exame que fecha, dizendo se só existe na referência. `conduta`: o primeiro passo e o destino, sem dose (dose só na hipótese principal, com fonte).
- `quando(ctx)`: opcional, só com ids que já existem no capítulo; acende a pista quando o caso combina. Dado ausente nunca acende. Nunca lidera nem muda o destino sozinho.
- Não repetir hipótese que já está no capítulo. Raro entra, sem alarme. Texto curto: no máximo 160 caracteres por campo.
- Tela: seção fechada "Outros diagnósticos possíveis" na Conclusão; os que acenderam aparecem primeiro.

## Lições do capítulo 5
20. `refazer` e `refazerExame` na queixa: ids que só valem para aquele momento e são perguntados de novo depois de uma nova medida.
21. "Não" a uma pergunta só nega o que foi perguntado: a frase do SOAP não pode afirmar outra coisa.
22. "Melhorou com o tratamento?" só aparece depois de tratar (passo marcado, medida nova ou exame feito).
23. Red flag de crise grave que não transfere leva `guarda = true` para não ser esquecida quando os vitais melhoram.
24. Laboratório digitado também barra a alta. Observação diz qual dado impede.
25. Dois achados diferentes não dividem a mesma manobra se mudam remédios diferentes.

## Lições da cefaleia
- O motivo do exame pode ser função de `ctx`: escrever o motivo da doença daquele paciente.
- Exame com `paraCasa: true` sai marcado no pedido na alta.
- Pergunta que depende da referência entra em `antesDeConcluir`, depois do exame físico.
- O texto do paciente muda junto com a receita (com e sem antibiótico).
- O SOAP só nega o que foi perguntado.
- Saturação e glicemia baixas já vêm do `comum.js`.

## Lições da febre
- Hipótese grave que pode ir para casa com tratamento feito: `destino` devolve `casa: true`.
- A primeira dose na unidade entra em `faltaParaAlta`. Ao procurar em `feitos`, aceitar o id com o prefixo `dado_`.
- Um foco ou uma tosse não pode desligar a dengue, a leptospirose ou a maculosa.
- Alergia grave precisa de alternativa escrita, não só "combinar com a referência".
- Pergunta que separa sepse de dengue leva `sempre: true`.
- O que o exame físico já mostra não é perguntado de novo no roteiro longo.
- Passo de soro leva `volume: true` e `mlDose`.
- O papel do paciente não pode levar a parar remédio de uso contínuo.
