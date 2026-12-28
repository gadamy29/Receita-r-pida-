# Cefaleia: revisão do rascunho (27/12/2026)

Rascunho. Todas as doses continuam "a conferir" até o médico aprovar.

## O que tem
- 20 hipóteses com conduta e 80 diagnósticos na lista completa.
- Exames, SOAP, receita, atestado, encaminhamento, Central de Leitos e pedido de exame.
- Conferido por: calibrador-risco (13 correções), revisor-doses (16 correções) e testador (10 pacientes fictícios e 80 sorteados).
- Depois das correções, os 10 pacientes foram repetidos na tela, com o destino esperado e sem erro.

## Corrigido depois do testador
1. Saturação baixa e glicemia baixa agora têm alarme e conduta em cefaleia, dor abdominal, dor torácica e dispneia (arquivo novo `conteudo/comum.js`). Antes só impediam a alta.
2. Sinusite há mais de 10 dias: orientação e retorno agora combinam com o antibiótico.
3. Pergunta da imagem do crânio aparece depois do exame físico. Com data marcada, a receita traz o lembrete.
4. VHS e PCR já saem no pedido na alta de quem tem dor nova depois dos 50 anos.
5. Motivo de cada exame conforme a doença do paciente.
6. Anti-inflamatório na veia só aparece com idade e pressão informadas.
7. HGT abaixo de 10 é recusado (pega valor digitado em mmol/L).
8. O SOAP não escreve mais "nega aura" sem a pergunta ter sido feita.

## Decisões do médico
1. Alta com PA que chegou a 180x120 ou mais, se a dor passou e a nova medida baixou?
2. 65 anos ou mais com dor nova: segurar até combinar a tomografia? (hoje: sim)
3. Trauma leve em quem tem 65 anos ou mais, ou usa AAS: tomografia para todos? (hoje: sim)
4. Meningite acima de 50 anos: somar ampicilina? (hoje: sim)
5. Gestante com 160x110: sulfato já nesse valor? (hoje: sim) Convulsionando: ataque sem esperar FR e reflexo? (hoje: sim)
6. Triptano vetado com 65 anos ou mais, ou PA de 140x90 ou mais? (hoje: sim)
7. Limite de menos de 10 dias por mês de analgésico para todos? (hoje: sim)
8. Dengue: hematócrito de corte 50 (homem) e 44 (mulher)?
9. Febre alta, dor forte e vômito, antes de examinar a nuca: já avisar meningite no topo? (hoje: só depois da nuca)
10. A reavaliação pede vários campos. Encurtar?

## Não confirmado em fonte
Carbamazepina na neuralgia; oxigênio 15 L/min na cefaleia em salvas; dexametasona 10 mg na enxaqueca; metoclopramida (infusão, rim, dias); cetoprofeno (fonte não reaberta); vancomicina; meta e droga da PA na encefalopatia; soro nasal; fonte da janela de 4h30; repetir glicemia em 15 min; retorno em 3 dias na sinusite. CIDs E16.2, O22.5, O87.3, O15.0 e O15.2 precisam de conferência.

## Limites conhecidos
- Parte das fontes foi lida só em trechos.
- `comum.js` foi escrito depois da revisão de doses. Repete a dose de glicose já revisada, mas o revisor não o leu.
- O plano do SOAP não cita o oxigênio enquanto o passo não é marcado como feito.
- Impressão no aparelho não testada.
- Pediatria fora, à espera do material.
