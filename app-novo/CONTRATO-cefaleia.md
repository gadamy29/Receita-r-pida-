# Capítulo 6: cefaleia (adulto)

Vale o `CONTRATO-capitulos.md`. Id `cefaleia`, `sistema:'Neurológico'`, `nome:'Cefaleia'`, `comum:true`. Arquivos `conteudo/cefaleia.js`, `cefaleia-diagnosticos.js`, `cefaleia-exames.js`, `cefaleia-documentos.js`.

## Realidade
Sem tomografia, sem punção lombar de rotina (pergunta `puncao`: `tenho`, `nao_tenho`), sem fundoscopia confiável. Existem glicemia, PA, dipirona, anti-inflamatório, metoclopramida, dexametasona, ceftriaxona. Triptano raramente.

## Hipóteses, IDs fixos
`hsa` (hemorragia subaracnóidea), `avc` (isquêmico ou hemorrágico), `meningite` (com encefalite), `hipertensao_intracraniana` (tumor, abscesso, hidrocefalia), `trombose_venosa` (seio venoso cerebral), `disseccao_cervical`, `arterite_temporal`, `glaucoma_agudo`, `intoxicacao_co`, `emergencia_hipertensiva` (encefalopatia; PA alta sozinha não explica cefaleia), `pre_eclampsia`, `trauma_craniano`, `enxaqueca`, `tensional`, `salvas`, `sinusite`, `virose_dengue` (cefaleia com febre sem sinal meníngeo; dengue tem capítulo próprio depois: aqui prova do laço e sinais de alarme), `abuso_analgesico`, `neuralgia`, `inespecifica`.

## IDs garantidos
- contexto: `enxaqueca_previa`, `has`, `diabetes`, `cancer_ativo`, `imunossupressao`, `hiv`, `anticoagulante`, `antiagregante`, `estrogenio`, `puerperio`, `tev_previo`, `aneurisma_familia`, `avc_previo`, `epilepsia`, `cardiopatia`, `drc`, `ulcera_previa`, `asma`, `tabagismo`, `cocaina`, `alergia_conhecida`, `alergia_aas`, `corticoide_cronico`, `glaucoma`
- perguntas: `inicio` (`trovoada` menos de 1 min até o pico, `horas`, `dias`, `semanas`), `pior_da_vida`, `padrao_mudou`, `episodio_previo`, `local` (`um_lado`, `dois_lados`, `testa_face`, `nuca`, `olho`), `tipo` (`pulsatil`, `aperto`, `pontada_choque`), `intensidade` (`leve`, `moderada`, `forte`), `vomito`, `luz_som`, `aura`, `esforco_sexo`, `sincope`, `convulsao`, `confusao`, `fraqueza_fala` (déficit focal), `visao_perda`, `visao_dupla`, `febre`, `trauma`, `trauma_perda_consciencia`, `piora_deitado`, `acorda_noite`, `dor_pescoco`, `mandibula_couro`, `olho_vermelho`, `lacrimeja`, `secrecao_nasal`, `fumaca_gas`, `analgesico_dias` (`menos_10`, `10_ou_mais`), `ergot_triptano_24h`, `dor_retro_orbital_mialgia`, `sangramento`, `puncao`, `dor_controlada`, `glasgow_habitual`
- exame: `estado_geral`, `consciencia`, `rigidez_nuca`, `forca_face_fala`, `pupilas`, `movimento_olhos`, `campo_visual`, `marcha_equilibrio`, `petequias`, `prova_laco`, `arteria_temporal`, `olho_exame`, `seios_face`, `musculatura_cervical`, `couro_cabeludo`, `perfusao`

## Raciocínio
1. Primeiro: primária (enxaqueca, tensional, salvas) ou secundária. Usar SNNOOP10, um item por pergunta, com o porquê.
2. Trovoada: hemorragia até prova em contrário. Ottawa SAH só para alerta, Glasgow 15, pico em menos de 1 hora: `formal_ottawa`. Um "sim" pede tomografia na referência.
3. Febre com cefaleia: rigidez de nuca, confusão, petéquias. Ausência de rigidez não afasta. Antibiótico e dexametasona não esperam tomografia nem punção (fonte).
4. Déficit focal: horário do último momento bem, glicemia, transferência para janela de trombólise. NÃO dar AAS antes da imagem.
5. PA alta com dor: tratar a dor e medir de novo. Só é emergência com confusão, déficit, visão ou convulsão.
6. 50 anos ou mais com dor nova: arterite temporal; perda de visão pede corticoide sem esperar biópsia (fonte e dose).
7. Trauma: regra canadense de TC (`formal_tc_canadense`), anticoagulante, idade 65.
8. Casa com receita: enxaqueca que respondeu, tensional, sinusite viral ou bacteriana com critério, virose sem alarme, abuso de analgésico. Sem opioide. Ensinar limite de dias de analgésico.
9. Gestante e puérpera: pré-eclâmpsia, trombose venosa; remédios permitidos.
10. Alta só com exame neurológico normal registrado e dor controlada.
