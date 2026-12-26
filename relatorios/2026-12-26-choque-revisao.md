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
