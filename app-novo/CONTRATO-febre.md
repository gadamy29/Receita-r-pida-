# Capítulo 7: febre e dengue (adulto)

Vale o `CONTRATO-capitulos.md`. Id `febre`, `sistema:'Infeccioso'`, `nome:'Febre e dengue'`, `comum:true`. Arquivos `conteudo/febre.js`, `febre-diagnosticos.js`, `febre-exames.js`, `febre-documentos.js`. Modelo de código: `conteudo/cefaleia.js`.

## Realidade
Um médico, UPA no planalto norte de Santa Catarina e no Paraná: dengue sazonal, leptospirose, hantavirose (rural, roedor), febre maculosa (carrapato), febre amarela (mata, macaco, vacina). Pode não haver lactato, gasometria nem D-dímero. Hemograma e urina às vezes demoram: pergunta `hemograma_hoje` (`tenho`, `demora`, `nao_tenho`). Teste rápido de dengue, covid e malária nem sempre existem. Existem ceftriaxona, dipirona, paracetamol, soro, doxiciclina por boca quando há.

## Hipóteses, IDs fixos
`sepse` (com ou sem choque; foco a definir), `meningite`, `dengue` (grupos A, B, C e D, com classe calculada), `chikungunya`, `influenza_covid` (síndrome gripal e SRAG), `virose_inespecifica`, `leptospirose`, `febre_maculosa`, `febre_amarela`, `malaria`, `hantavirose`, `neutropenia_febril`, `endocardite`, `pneumonia`, `pielonefrite` (com cistite só como diferencial), `erisipela_celulite` (com sinal de necrotizante), `faringoamigdalite` (com abscesso), `foco_abdominal` (colecistite, colangite, apendicite, DIP: remete ao capítulo), `infeccao_puerperal` (só mulher, puerpério ou pós-aborto), `sem_foco` (benigna sem causa definida: `semHipotese`).

## IDs garantidos
- contexto: `has`, `diabetes`, `drc`, `dialise`, `cardiopatia`, `dpoc`, `asma`, `hepatopatia`, `cancer_ativo`, `quimio_recente`, `imunossupressao`, `hiv`, `corticoide_cronico`, `esplenectomia`, `protese_valvar`, `droga_injetavel`, `cateter`, `puerperio`, `anticoagulante`, `antiagregante`, `betabloqueador`, `ulcera_previa`, `doenca_hematologica`, `alergia_conhecida`, `alergia_dipirona`, `alergia_aas`, `vacina_amarela` (já vacinado)
- perguntas: `inicio` (`ate_2_dias`, `de_3_a_7_dias`, `de_8_a_20_dias`, `mais_21_dias`), `febre_passou` (a febre baixou e ele piorou ou melhorou), `calafrio_forte`, `confusao`, `corpo_dolorido`, `dor_retro_orbital`, `dor_articular`, `cefaleia`, `exantema`, `tosse`, `falta_ar`, `coriza`, `dor_garganta`, `trismo_babando`, `disuria`, `dor_lombar`, `dor_abdominal`, `vomito`, `vomito_persistente`, `diarreia`, `sangramento`, `sangramento_grave`, `tontura_levantar`, `urina_pouca`, `ictericia_urina`, `panturrilha`, `enchente_rato`, `carrapato_mata`, `viagem_malaria`, `galpao_rato_silvestre`, `contato_doente`, `pele_vermelha`, `dor_despropor`, `corrimento_loquios`, `antibiotico_recente`, `alergia_betalactamico`, `bebe_bem`, `apoio_casa`, `hemograma_hoje`, `melhorou_tratamento`, `glasgow_habitual`
- exame: `estado_geral`, `consciencia`, `rigidez_nuca`, `perfusao`, `mucosas_hidratacao`, `prova_laco`, `petequias`, `exantema_exame`, `ictericia`, `orofaringe`, `ausculta_pulmonar`, `esforco_resp`, `ausculta_cardiaca`, `abdome`, `figado`, `giordano`, `pele_membros`, `panturrilha_exame`, `articulacoes`, `linfonodos`, `utero_loquios`
- `lab`: usar as chaves que já existem nos outros capítulos para hemograma, hematócrito, plaquetas, creatinina, bilirrubina, lactato, transaminases, urina. Uma chave nova só se não houver.

## Raciocínio
1. Primeiro: está grave? Perfusão, consciência, FR, PA. Sepse por disfunção; NEWS2 e qSOFA só como apoio, com o limite dito. Betabloqueador esconde a taquicardia; idoso, corticoide e imunossuprimido podem não ter febre.
2. Antibiótico: na primeira hora no choque ou sepse provável; em até 3 horas se só possível e sem choque (fonte e ano). Volume com reavaliação; na dengue, segue o protocolo da dengue.
3. Dengue: suspeita, sinais de alarme um a um, choque, sangramento, grupo A a D (`formal_dengue`), volume por peso, hematócrito, dia da doença. O perigo aparece quando a febre passa. Protocolo do Ministério da Saúde, fluxograma mais recente.
4. Exposição muda tudo: enchente e rato, carrapato e mata, macaco e vacina, viagem para região amazônica, galpão. Febre maculosa suspeita: doxiciclina sem esperar exame. Leptospirose: sinais de alerta e transferência.
5. Dengue não afastada: sem anti-inflamatório e sem AAS. Dipirona ou paracetamol, com alergia e fígado respondidos.
6. Neutropenia: quimioterapia recente com febre é emergência, mesmo bem. Antibiótico antes do resultado.
7. Pele: dor desproporcional, bolha, crepitação, cianose: necrotizante.
8. Foco com outro capítulo (abdome, cefaleia, dispneia, choque): dizer qual abrir.
9. Casa com receita: dengue A, virose, gripe sem risco (oseltamivir se há risco, dentro da janela), faringoamigdalite com critério (Centor/McIsaac), pielonefrite não complicada, erisipela leve, pneumonia com CRB-65 baixo.
10. `sem_foco`: não dar antibiótico "para garantir". Retorno marcado e o que faria voltar antes. Febre de 21 dias ou mais: investigação.
11. Notificação: dengue, chikungunya, leptospirose, maculosa, amarela, malária, hantavirose, meningite, SRAG. Dizer quando é imediata.
12. Gestante e puérpera: dengue grupo B no mínimo, doxiciclina só quando a fonte permite, sepse puerperal.
13. Alta só com vitais completos medidos, sem sinal de alarme, bebendo, com alguém em casa.
