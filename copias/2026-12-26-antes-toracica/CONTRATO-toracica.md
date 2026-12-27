# Capítulo 4: dor torácica (adulto)

Vale o `CONTRATO-capitulos.md`. Id `dor-toracica`, `sistema:'Cardiovascular'`, `nome:'Dor torácica'`, `comum:true`. Arquivos: `conteudo/dor-toracica.js` (conteudo-clinico), `-exames.js` (exames), `-documentos.js` (documentos).

## Realidade
UPA/hospital pequeno, um médico. ECG existe. Troponina: às vezes (qualitativa ou quantitativa; contexto do app: `recurso_troponina` como pergunta com opcoes `negativa`, `positiva`, `nao_tenho`). Sem D-dímero, sem hemodinâmica, sem tomografia, sem heparina EV; enoxaparina/HNF SC existem. Trombolítico: talvez (pergunta `trombolitico` opcoes `tenho`, `nao_tenho`, só no supra). RX: talvez. Ultrassom convexo e linear.

## Hipóteses, IDs fixos
`iam_supra`, `sca_sem_supra` (infarto sem supra ou angina instável), `disseccao`, `tep`, `pneumotorax`, `rotura_esofago`, `pericardite` (com miocardite), `pneumonia`, `taquiarritmia`, `angina_estavel`, `refluxo_espasmo`, `musculoesqueletica`, `herpes_zoster`, `ansiedade`, `inespecifica` (baixo risco, sem causa definida).

## IDs garantidos
- contexto: `has`, `diabetes`, `dislipidemia`, `tabagismo`, `cardiopatia` (infarto, stent ou cirurgia prévia), `historia_familiar`, `insuf_cardiaca`, `drc`, `tev_previo`, `cancer_ativo`, `imobilizacao_cirurgia`, `estrogenio`, `aorta_conhecida`, `dpoc_asma`, `avc_previo`, `sangramento_ativo`, `cirurgia_recente`, `anticoagulante`, `antiagregante`, `betabloqueador`, `sildenafila`, `cocaina`, `ulcera_previa`, `alergia_conhecida`, `alergia_aas`
- perguntas: `inicio` (opcoes `subito`, `minutos_horas`, `dias`), `duracao` (`segundos`, `minutos`, `mais_20min`, `horas_dias`), `tipo` (`aperto`, `pontada`, `rasgando`, `queimacao`), `dor_agora`, `irradia` (`braco_mandibula`, `dorso`, `nao`), `esforco`, `piora_respirar`, `piora_posicao`, `piora_palpar`, `sudorese`, `vomito`, `dispneia`, `sincope`, `palpitacao`, `febre_tosse`, `hemoptise`, `deficit_neuro`, `dor_panturrilha`, `vomito_antes`, `episodio_previo`, `mudou_padrao`, `ansiedade_gatilho`, `ecg_resultado` (`normal`, `supra`, `infra_t`, `bre_novo`, `taquiarritmia`, `alterado_antigo`, `nao_feito`), `ecg_repetido` (`normal`, `mudou`, `nao_feito`), `troponina_1` e `troponina_2` (`negativa`, `positiva`, `nao_tenho`), `parede_inferior`, `v3r_v4r` (`supra`, `normal`, `nao_feito`), `trombolitico`, `tempo_icp` (`ate_120`, `mais_120`), `dor_controlada`
- exame: `estado_geral`, `perfusao`, `pulsos_pa_bracos` (alterado = diferença de pulso ou PAS maior que 20 mmHg), `jugulares`, `ausculta_cardiaca`, `ausculta_pulmonar`, `parede_toracica`, `pele_torax`, `mmii`, `enfisema_subcutaneo`, `abdome`, `neurologico`; ultrassom `us_pulmao`, `us_coracao`, `us_vv_mmii`, `us_aorta`

## Raciocínio
1. ECG em 10 minutos é o primeiro passo, antes da conversa longa: `ecg_resultado` é a primeira pergunta.
2. Separar: vai matar agora (infarto, dissecção, TEP, pneumotórax hipertensivo, rotura do esôfago), pode esperar, e vai para casa.
3. Escores calculados sozinhos e explicados: HEART (com troponina; sem ela, dizer que está incompleto), Wells e PERC (sem D-dímero: dizer o que muda), risco de dissecção (ADD-RS). Ids `formal_...`.
4. Baixo risco com dor típica de parede, zóster, ansiedade: casa, com receita e retorno. Dor reprodutível não afasta infarto sozinha.
5. Dissecção: nada de AAS, anticoagulante ou trombolítico; controlar dor, FC e PA com o que houver.
6. Infarto inferior: V3R/V4R; sem nitrato e sem morfina se VD. Supra: tempo até angioplastia decide trombólise; lista de contraindicações por clique.
