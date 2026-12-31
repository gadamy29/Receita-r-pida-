# Revisão do capítulo de choque (26/12/2026)

Feita sobre o rascunho, antes das correções. Fontes lidas por extração automática. Tratado da ABRAMEDE não consultado.

## Risco: falta de alarme (R)
- R1. Alta em `hipotensao_sem_choque` só via se o dado existia, não se era normal. Barrar com `perfusao`, `extremidades`, `livedo`, `neurologico`, `abdome`, `toque_retal`, `estado_geral` alterados, ou FC <50 ou >110, FR >22, SpO2 <94, Tax <36 ou >=38 (cortes: regra do app, médico define).
- R2. Infecção + enchimento capilar lento (perfusao alterada) com PA normal tem de fechar `sepse()`.
- R3. Quem melhorou perde da conduta só volume e vasopressor. Tratamento da causa (antibiótico, hidrocortisona, dreno, ECG, anticoagulação, reperfusão) fica até ser marcado "feito".
- R4. Separar "tem febre?" (`febre_infeccao` fica como febre ou calafrio) de "tem foco ou sintoma de infecção?" (nova `suspeita_infeccao`). Focos abrem também com Tax >=38 ou <36, e em idoso, imunossuprimido ou cirrótico com confusão ou hipotensão. Febre "não" não descarta sepse.
- R5. PAS habitual: cobrar em `faltam` se `has` ou idade >=65 com PAS <110. Idoso + PAS <110 + 1 sinal de má perfusão = suspeita de choque.
- R6. `dor_costas` ("Tem dor nas costas ou no flanco?") e `pulsacao_abdominal` abrem para >=50 anos com hipotensão, síncope ou dor abdominal. >60 anos + dor súbita, mesmo com PA normal: atenção e us_aorta.
- R7. Infarto de VD: usar `pulmaoCongesto` (ausculta ou linhas B), não a jugular. `rf_vd` e `rf_congestao` não podem se contradizer. Com supra, AAS e reperfusão aparecem também na conduta de arritmia.
- R8. `supra_st` abre com hipotensão ou síncope em >=50 anos ou diabético, mesmo sem dor.
- R9. Antes de anticoagular por TEP: `us_derrame` normal, ou `bulhas_abafadas` e `pulso_paradoxal` normais; se faltar, pedir isso.
- R10. Anticoagulação exige "não" explícito para sangramento, melena e trauma, e anticoagulante em uso desmarcado ou esclarecido. Nova pergunta `dor_rasga` ("A dor foi súbita, que rasga, ou vai para as costas?"). Nova hipótese `disseccao` (dissecção de aorta), com conduta própria: sem AAS, sem anticoagulante, sem fibrinolítico; transferir.
- R11. Trauma + Glasgow <15 sem resposta em `trauma_cranio` = tratar como TCE. Tranexâmico só com `trauma_3h` = sim.
- R12. Nova red flag "ectópica não afastada": mulher de 12 a 55 anos (sexo F) com dor abdominal, síncope ou hipotensão, sem beta-hCG negativo e com atraso não respondido.
- R13/R14. Dengue: nova pergunta `dengue_alarme`; conduta de grupo C (internar, 48 h, volume do MS) e com dengue "sim" a hipovolemia lidera, com sepse como alerta paralelo.
- R15. Bradicardia com síncope é instável. ECG obrigatório para alta em toda síncope (cobrar em `faltam`).
- R16. Após `excesso_remedio` "sim": `excesso_cardiaco` ("Foi betabloqueador ou bloqueador de cálcio?"), mesmo que o remédio não seja dele.
- R18. Sepse com crepitação bilateral e jugular vazia: 250 mL e reavaliar, vasopressor cedo; sem mensagem dupla.

## Risco: excesso
- R17. Pneumotórax hipertensivo exige timpanismo ou deslizamento ausente. Nova pergunta/exame `percussao` (timpânico / maciço). Maciço: hemotórax ou derrame.
- R19. Taquicardia >=150 com `onda_p` sem resposta: "faça ECG: há onda P?", não cardioversão. FA na sepse: os dois blocos visíveis.
- R20. Remédio a mais sem repercussão: sem red flag de insulina, sem "transferir sempre". Monitorar por tempo conforme o remédio. Separar "tomou a mais" de "trocou ou começou".
- R21. `hipovolemico` e `medicamentoso` podem dar alta se nunca houve choque nem hipotensão e nada falta. Sem volume dado ainda: "tratar e reavaliar". Em quem vive com PAS <90: `pa_em_pe` altera só por queda de 20/10 ou sintoma.
- R22. Passos de volume com `volume:true` e `mlDose`. Perguntas fixas: reduzir quando um critério já fechou.
- Menores: jugular não examinada não vale como vazia; febre não exclui TEP; pneumotórax com SpO2 baixa e PA normal gera atenção; gestante sem idade gestacional não vira ectópica direto; `corticoide_cronico` = "usa ou usou nos últimos meses".

## Doses (D)
- D1. Tranexâmico: só com menos de 3 h confirmado (CRASH-2 2011).
- D2. Déficit motor após trauma: sem pressão permissiva; PAM 75 a 80 ou mais (Europeia 2023; Global Spine J 2024).
- D3. TEP: quem já usa anticoagulante, "nome e hora da última dose antes de aplicar; discutir com a referência" (bula Versa 2026).
- D4. Adrenalina na bradicardia: preparo com RÓTULO, uma só conforme a bomba, igual ao capítulo 1 (10 mcg/mL com bomba; 1 mcg/mL em gotas). 2 a 10 mcg/min = 12 a 60 mL/h em 10 mcg/mL. Em gotas de 1 mcg/mL só até 2 a 4 mcg/min (40 a 80 gotas/min). Dopamina só com bomba.
- D5. Noradrenalina em gotas (4 mcg/mL): teto por peso = 0,15 x peso x 5, máximo 75 gotas/min (38, 53, 75 para 50, 70, 100 kg). Faixa da bula só como divergência.
- D6. Meningite: ceftriaxona 2 g 12/12 h; ampicilina 2 g 4/4 h se >50 anos, imunossuprimido, gestante ou cirrótico; dexametasona 10 mg 6/6 h antes ou junto; vancomicina conforme protocolo (Einstein 2023).
- D7. Insulina em dose alta: só com bomba, peso e orientação do CIATox; glicose e potássio: não confirmado.
- D8. Cálcio é para bloqueador de cálcio, não para betabloqueador (AHA 2023).
- D9. Enoxaparina no supra: tetos de 100 mg (<75 anos) e 75 mg (>=75) nas 2 primeiras doses; clearance <30: 1 mg/kg a cada 24 h; clopidogrel sem ataque no idoso >75; não dar com sangramento, anticoagulante, dengue ou suspeita de dissecção (SBC 2015).
- D10. Amiodarona: diluir em SG 5%; não em hipotensão grave (cardioverter), bradicardia ou bloqueio; gestante só em exceção (bula Hipolabor).
- D11. Adenosina: não na asma nem em QRS largo instável (AHA 2025).
- D12. Ceftriaxona e gluconato de cálcio nunca na mesma linha com Ringer/ceftriaxona: outro acesso ou lavar; 2 g em pelo menos 30 min (bula Eurofarma).
- D13. Claritromicina: 250 mL em 60 min ou mais, nunca bolus; cuidado com verapamil, diltiazem, anlodipino, sinvastatina, QT longo; metade se clearance <30 (bula Klaricid).
- D14. Tamponamento: 100 a 200 mL em 10 min (Rev Cardiovasc Med 2022).
- D15. V4R: 1 mm em V4R isolado ou 0,5 mm em 2 derivações direitas; igual nos 2 arquivos.
- D16. Trombólise no TEP: listar contraindicações absolutas (ESC 2019).
- D17. Hipercalemia: gluconato de cálcio 10% 30 mL EV lento em 10 min, com ECG (MHRA 2023).
- D18. Hipoglicemia: dose de glicose EV com fonte.
- D19. Dengue: após os 20 mL/kg, seguir o MS (10 mL/kg/h na 2ª hora); alta com melhora clínica e plaquetas subindo.
- D20. Tranexâmico no TCE isolado até 3 h, Glasgow 9 a 15 (CRASH-3 2019): opção, médico decide.
- D21. Dobutamina: não misturar com hidrocortisona, bicarbonato, heparina; betabloqueador reduz efeito; não na miocardiopatia hipertrófica obstrutiva.
- D22. Noradrenalina: bula só em SG 5%, NHS e HC-UFTM aceitam SF; IMAO e tricíclico.
- D23. Atropina 1 mg = 2 ampolas de 0,5 mg ou 4 de 0,25 mg.
- D24. Fontes trocadas: queimadura (usar `queimadura`), enchimento a cada 30 min (não é do ANDROMEDA-2).
- D25. Plano do SOAP na hemorragia muda com TCE ou lesão medular.

## testador, rodada 1 (T)
- T1. "Feito" em 22 passos apagava SOAP, encaminhamento e CLM (`documentos-motor.js`, `achou[2]`).
- T2. Alta com achado alterado: jugulares, ausculta, pele, mucosas e todo ultrassom alterado (VE, derrame, VD, cava, linhas B, deslizamento, FAST, aorta, veia) têm de barrar alta. Regra: QUALQUER exame alterado barra, salvo `pa_em_pe` já tratado e mucosas secas com vitais normais (soro oral).
- T3. Glicemia >300 ou <70 e PAS >=180 ou PAD >=110: não alta automática (cortes: regra do app).
- T4. Infarto de VD com FC <50: conduta com atropina 2º, volume de 250 mL com pulmão limpo, AAS e reperfusão; antitrombótico depois. SOAP, encaminhamento e CLM citam infarto.
- T5. Murmúrio abolido + SpO2 baixa ou jugular cheia sem percussão: faixa do topo manda percutir (critério `percutir_app` > pneumotorax_hipertensivo, passo 1 "Percutir agora, com a agulha na mão"; agulha só com timpanismo).
- T6. Choque sem pista de causa: nova hipótese `choque_a_esclarecer` (R57.9), critério próprio, passos: monitor/acesso/glicemia, ECG já (sobretudo FC >=150), 250 a 500 mL em etapa com reavaliação, responder às perguntas essenciais e ultrassom, vasopressor se persistir, transferir. Sepse só com infecção ou suspeita respondida, ou Tax alterada.
- T7. Infecção sem disfunção: nova hipótese `infeccao_sem_sepse` (A49.9 a confirmar), tratamento conforme foco (aponta que o capítulo do foco ainda será feito), critérios de alta e retorno, sem volume de 30 mL/kg.
- T8/T9. `hipotensao_sem_choque` só lidera se houve hipotensão, PA em pé alterada, síncope ou queixa de pressão baixa. Vômito/diarreia sem gravidade lidera `hipovolemico` (alta com soro oral). Excesso de remédio sem repercussão lidera `medicamentoso` com suspender, monitorar, ECG. Orientação "sua pressão ficou baixa" só se ficou.
- T10/T12. Urgência do encaminhamento vem de `destino()` e red flags: transferência = emergência; observação = urgência, conforme evolução; eletiva só com alta e sem red flag.
- T11. Ectópica e aneurisma citados no motivo e no plano; tipagem no pedido; dor lombar citada.
- T13. Dengue: red flag própria `rf_dengue_choque`; `rf_sepse_antibiotico` some se a dengue é a principal e não há outro foco.
- T14/T1. "Realizado" só de passo que é ação; passos de alerta ou raciocínio (`ritmo_causa`, "não dar") têm `acao:false` e não mostram "Feito?".
- T15. Volume e vasopressor do outro capítulo entram no SOAP. Critério grave já atingido continua ao trocar de capítulo.
- T16. Choque anafilático: 12 h.
- T17. No "A" do SOAP, a red flag usa frase com os achados presentes (`soap(ctx)` na red flag), não o rótulo genérico.
- T18. Motivo do encaminhamento reflete a resposta ao volume.
- T19. Plano de arritmia só do tipo presente (bradi ou taqui).
- T20. PAD >= PAS e Glasgow não inteiro: recusar com aviso.
- T21/T22. Faixa sem corte (dose em até 45 caracteres); "sintomático(a)" pelo sexo; total do volume no SOAP.
- Perguntas: com critério grave fechado, as demais viram "opcionais" recolhidas, para não passar de 14.

## Situação final (26/12/2026)
- Falhas do testador corrigidas e casos refeitos. Sorteios na versão final: nenhuma alta com red flag, hipotensão, volume ou vasopressor; nenhum antitrombótico com sangramento ou dissecção; nenhuma cardioversão sem ECG lido.
- NÃO liberado para uso com paciente: falta o médico conferir doses e decidir os pontos abaixo.

### Decisões do médico
1. Ceftriaxona 2 g EV como padrão na sepse sem foco definido.
2. Noradrenalina em gotas, sem bomba (4 mcg/mL, teto por peso): manter como ponte?
3. Infecção sem disfunção: alta com foco definido e tudo normal; idoso, imunossuprimido, hepatopata e gestante em observação.
4. Jovem com PAS baixa habitual: alta, mas a tela pede "Retirar alerta" antes.
5. Hipotensão bem perfundida sem explicação: observação.
6. Cortes que barram alta: FC <50 ou >110, FR >22, SpO2 <94, Tax >=38, glicemia <70 ou >300, PAS >=180.
7. Tranexâmico no TCE isolado até 3 h; insulina em dose alta com CIATox; CIDs I21.9, O00.9, I71.3, T50.9, A49.9.
8. HDA: alvo de PAM perto de 65, sem pressão permissiva (regra do app).

### Ainda aberto
- Séptico com 15 perguntas e ITU simples com 21 (meta: 14).
- Antibiótico por foco na infecção simples depende dos próximos capítulos.
- Não testado: impressora real, computador do hospital, horários diferentes entre etapas.
