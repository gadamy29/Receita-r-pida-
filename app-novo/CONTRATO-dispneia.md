# Capítulo 5: dispneia (adulto)

Vale o `CONTRATO-capitulos.md`. Id `dispneia`, `sistema:'Respiratório'`, `nome:'Dispneia'`, `comum:true`. Arquivos `conteudo/dispneia.js`, `-exames.js`, `-documentos.js`.

## Realidade
Um médico. Oxigênio, máscara com reservatório, nebulização e inalador com espaçador existem. RX e troponina talvez. Sem gasometria, sem peptídeo natriurético, sem D-dímero. VNI: pergunta `vni` (`tenho`, `nao_tenho`). Heparina só SC. Ultrassom convexo e linear (linhas B, derrame, deslizamento).

## Hipóteses, IDs fixos
`crise_asma`, `dpoc_exacerbada`, `edema_pulmao` (edema agudo, inclusive hipertensivo), `ic_descompensada` (congesto sem edema agudo), `pneumonia`, `virose_respiratoria` (influenza ou covid sem gravidade; com SpO2 baixa vira síndrome respiratória aguda grave), `tep`, `pneumotorax`, `derrame_pleural`, `sca_equivalente` (infarto que se apresenta com falta de ar), `obstrucao_alta` (corpo estranho, estridor, edema de glote; anafilaxia manda abrir o capítulo de reação alérgica), `acidose` (cetoacidose, renal, sepse: respira fundo com pulmão limpo), `anemia`, `intoxicacao_co`, `arritmia`, `ansiedade`, `inespecifica`.

## IDs garantidos
- contexto: `asma`, `dpoc`, `insuf_cardiaca`, `cardiopatia`, `has`, `diabetes`, `drc`, `dialise`, `tabagismo`, `tev_previo`, `cancer_ativo`, `imobilizacao_cirurgia`, `puerperio`, `estrogenio`, `imunossupressao`, `avc_previo`, `anticoagulante`, `betabloqueador`, `gliflozina`, `corticoide_cronico`, `glaucoma`, `prostata`, `uti_por_asma`, `oxigenio_casa`, `vacina_gripe`, `alergia_conhecida`, `alergia_aas`, `sildenafila`
- perguntas: `inicio` (`subito`, `horas`, `dias`, `semanas`), `fala` (`frases`, `palavras`, `nao_fala`), `estridor`, `alergia_agora`, `engasgo`, `chiado`, `tosse_secrecao`, `secrecao_purulenta`, `febre`, `dor_toracica`, `piora_deitado`, `acorda_noite`, `inchaco_pernas`, `parou_remedio`, `hemoptise`, `dor_respirar`, `sincope`, `palpitacao`, `gatilho_ansiedade`, `sangramento`, `fumaca_gas`, `contato_gripe`, `resposta_bombinha`, `melhorou_tratamento`, `ecg_resultado` (`normal`, `isquemia`, `arritmia`, `nao_feito`), `rx_torax` (`normal`, `consolidacao`, `congestao`, `derrame`, `pneumotorax`, `nao_tenho`), `vni`, `usou_sildenafila`, `glasgow_habitual`
- exame: `estado_geral`, `musculatura_acessoria`, `perfusao`, `cianose`, `ausculta_sibilos`, `ausculta_crepitacao`, `murmurio_unilateral`, `percussao`, `torax_silencioso`, `jugulares`, `ausculta_cardiaca`, `mmii`, `edema_mmii`, `mucosas_palidas`, `via_aerea`, `enfisema_subcutaneo`, `neurologico`; ultrassom `us_linhas_b`, `us_derrame`, `us_deslizamento`, `us_vv_mmii`, `us_coracao`

## Raciocínio
1. Primeiro: está em insuficiência respiratória? (fala, musculatura, SpO2, consciência). Se sim, tratar enquanto pergunta. O chiado, o estertor e o pulmão limpo dividem o caminho.
2. Pulmão limpo com falta de ar: embolia, acidose, anemia, infarto, ansiedade por último. Tórax silencioso é grave, não melhora.
3. SpO2 alvo por perfil: 88 a 92% no DPOC com risco de reter gás carbônico; 92 ou 94 a 98% nos demais, conforme a fonte.
4. Nem todo chiado é asma: idoso com edema pulmonar chia.
5. Gravidade calculada sozinha: crise de asma (GINA/SBPT), CRB-65, Wells. Ids `formal_...`.
6. Edema agudo hipertensivo: posição, VNI se houver, nitrato, furosemida; travas de PA, sildenafila e estenose aórtica.
7. Casa com receita: asma leve ou moderada que respondeu, DPOC leve que respondeu, virose sem sinal de alarme, pneumonia CRB-65 zero, IC leve congestão discreta só se critérios claros, ansiedade. Receita da asma sempre com corticoide inalatório ou plano de controle e técnica do espaçador.
8. Alta só com SpO2 em ar ambiente medida DEPOIS do tratamento e, na asma/DPOC, tempo mínimo após o último broncodilatador (fonte).
