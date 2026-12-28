# Capítulo 8: diarreia e vômito (adulto)

Vale o `CONTRATO-capitulos.md`, com as lições da febre. Id `diarreia`, `sistema:'Digestivo'`, `nome:'Diarreia e vômito'`, `comum:true`. Arquivos `conteudo/diarreia.js`, `diarreia-diagnosticos.js`, `diarreia-exames.js`, `diarreia-documentos.js`. Modelo de código: `conteudo/febre.js` (mais novo) e `conteudo/dor-abdominal.js` (barriga).

## Realidade
Um médico, unidade pequena. É a queixa mais comum e quase sempre benigna: o caso típico tem de sair em 25 a 35 cliques, com receita, atestado e orientação. Existem soro fisiológico, Ringer, soro de reidratação oral, dipirona, ondansetrona, metoclopramida, dimenidrinato, escopolamina, ceftriaxona, ciprofloxacino, azitromicina, metronidazol, glicemia capilar, ECG, às vezes gasometria e eletrólitos. Teste de Clostridioides, coprocultura e lactato quase nunca.

## Hipóteses, IDs fixos
`gastroenterite` (viral ou alimentar, sem alarme; `semHipotese`), `intoxicacao_alimentar` (toxina: poucas horas, vários doentes), `diarreia_inflamatoria` (sangue ou febre alta: Shigella, Campylobacter, Salmonella, amebíase), `colera_grave` (água de arroz, perda maciça), `clostridioides` (antibiótico recente), `diarreia_persistente` (14 dias ou mais: parasita, HIV, doença inflamatória, tireoide), `doenca_inflamatoria` (crise grave de colite), `hipovolemia` (desidratação grave ou choque), `sepse_abdominal`, `cetoacidose` (diabetes com vômito), `obstrucao_intestinal`, `abdome_cirurgico` (apendicite, colecistite, pancreatite, isquemia: remete ao capítulo de dor abdominal), `hemorragia_digestiva` (vômito com sangue, melena), `infarto_vomito` (coronária com vômito e suor, sobretudo idoso, mulher e diabético), `neurologico` (hipertensão intracraniana, AVC de cerebelo, meningite), `vertigem_periferica`, `hiperemese` (gravidez, também como causa não sabida), `intoxicacao` (medicamento, álcool, agrotóxico com síndrome colinérgica, digital, metformina, lítio), `insuf_adrenal` (corticoide parado), `disturbio_eletrolitico` (potássio e sódio por perda).

## IDs garantidos
- contexto: `has`, `diabetes`, `drc`, `dialise`, `cardiopatia`, `dpoc`, `hepatopatia`, `cancer_ativo`, `quimio_recente`, `imunossupressao`, `hiv`, `corticoide_cronico`, `doenca_inflamatoria_intestinal`, `cirurgia_abdominal`, `ulcera_previa`, `anticoagulante`, `antiagregante`, `betabloqueador`, `ieca_bra`, `diuretico`, `metformina`, `isglt2`, `insulina`, `digital`, `litio`, `anti_inflamatorio`, `qt_longo`, `doenca_neuro` (epilepsia ou Parkinson), `glaucoma_prostata`, `alergia_conhecida`, `alergia_dipirona`, `alergia_aas`, `puerperio`, `cateter`
- perguntas: `principal` (`so_diarreia`, `so_vomito`, `os_dois`), `inicio` (`ate_6h`, `ate_3_dias`, `de_4_a_13_dias`, `14_dias_ou_mais`), `evacuacoes` (`ate_5`, `de_6_a_10`, `mais_10`), `agua_de_arroz`, `sangue_fezes`, `fezes_pretas`, `vomito_sangue`, `vomito_verde`, `vomita_tudo`, `parou_gases`, `febre`, `calafrio_forte`, `dor_abdominal`, `dor_forte_continua`, `dor_num_ponto`, `tontura_levantar`, `urina_pouca`, `confusao`, `glasgow_habitual`, `dor_peito_suor`, `cefaleia_forte`, `tontura_gira`, `fraqueza_fala`, `outros_doentes`, `comida_suspeita`, `antibiotico_3_meses`, `internacao_recente`, `viagem_enchente`, `remedio_novo`, `veneno`, `alcool`, `parou_corticoide`, `atraso_menstrual`, `teste_gravidez` (mesmos valores dos outros capítulos), `fraqueza_caibra`, `perda_peso`, `suor_noite`, `alergia_betalactamico`, `alergia_analgesico`, `figado_doente`, `bebe_bem`, `apoio_casa`, `melhorou_tratamento`, `trabalha_alimentos`
- exame: `estado_geral`, `consciencia`, `mucosas_hidratacao`, `turgor`, `perfusao`, `abdome_dor`, `defesa`, `distensao`, `ruidos`, `hernia`, `cicatriz_abdome`, `giordano`, `ictericia`, `rigidez_nuca`, `nistagmo`, `marcha_equilibrio`, `forca_face_fala`, `halito_respiracao` (Kussmaul), `pupilas_saliva` (colinérgica), `ausculta_pulmonar`, `toque_retal`, `us_alcas`, `us_veia_cava`
- `lab`: usar as chaves que já existem (`creatinina`, `ureia`, `sodio`, `potassio`, `leucocitos`, `hematocrito`, `plaquetas`, `lactato`, `ph`, `bicarbonato`). Conferir o nome exato nos outros capítulos.

## Raciocínio
1. Vômito sem diarreia não é gastroenterite até prova em contrário: coração, cabeça, abdome, gravidez, glicemia, remédio. Isso é o coração do capítulo.
2. Diarreia com vômito, barriga mole, bebe e urina: casa. Sem exame, sem antibiótico.
3. Desidratação por sinais: planos A, B e C do Ministério da Saúde, com volume e tempo pelo peso, no adulto. Idoso, cardiopata e renal: etapa pequena com ausculta.
4. Dor forte e contínua, defesa, parou gases, vômito verde: dor abdominal. Idoso com dor maior que o exame e fibrilação atrial: isquemia.
5. Glicemia capilar em todo vômito com diabetes, isglt2 ou respiração funda. Cetoacidose com glicemia quase normal no isglt2.
6. ECG no vômito sem diarreia acima de 40 anos, no diabético, com dor no peito ou suor. Também antes de ondansetrona se QT longo ou potássio baixo.
7. Antibiótico só com critério: sangue com febre, sepse, imunossuprimido, cólera grave, viajante grave. Suspeita de Escherichia coli produtora de toxina (sangue sem febre): não dar. Clostridioides: parar o antibiótico, vancomicina por boca ou alternativa, isolamento.
8. Loperamida: não com sangue, febre alta ou Clostridioides. Probiótico, racecadotrila e outros: só com fonte.
9. Remédios que pioram a desidratação: diurético, ieca_bra, metformina, isglt2, anti-inflamatório, lítio, digital. Dizer o que pausar enquanto perde líquido e quando voltar.
10. Agrotóxico com saliva, pupila pequena e broncorreia: atropina e descontaminação, com fonte; telefone do centro de informação toxicológica só com fonte.
11. Gestante: teste antes; remédios permitidos; hiperemese com cetona, tiamina antes da glicose.
12. Notificação: cólera (imediata), surto alimentar, botulismo (diplopia, fraqueza descendente), hepatite A. Afastar quem manipula alimentos.
13. Alta: vitais completos, bebe sem vomitar, urinou, barriga sem defesa, alguém em casa. Sinais de retorno por escrito.
14. Roteiro curto: diarreia aquosa de até 3 dias, sem alarme, com vitais bons, pergunta só o que muda a conduta.
