# Receita Rápida

App pessoal de um médico emergencista que atende em UPAs e hospitais pequenos do Brasil, muitas vezes como único médico do plantão. Não será vendido nem usado por outras pessoas.

## Ideia central

Um professor ao lado do médico durante o atendimento. Ele conduz o raciocínio, avisa o que faltou perguntar, explica o porquê e entrega os documentos prontos. Com o tempo, o médico aprende a andar sozinho.

O app não é um bulário nem uma lista de doenças. Toda informação aparece dentro do contexto daquele paciente.

## Objetivos, em ordem de prioridade

1. Não deixar passar o paciente de risco.
2. Não alarmar nem indicar internamento em quadro que pode ir para casa.
3. Ganhar tempo: resolver quase tudo por clique, em uma só tela.
4. Ensinar o porquê de cada pergunta, manobra, exame e remédio.

## Fluxo do atendimento

1. Escolher a cidade ou unidade (os documentos saem com o nome dela).
2. Escolher adulto ou pediátrico. Informar idade, sexo, comorbidades, eventos prévios e remédios em uso.
3. Registrar os sinais vitais, que já sugerem causas (ex.: SIRS, desidratação).
4. Escolher a queixa, em pastas por sistema e com termos médicos (ex.: cefaleia).
5. Fazer as perguntas dirigidas, que se adaptam às respostas e vão da mais abrangente à mais específica.
6. Fazer o exame físico direcionado, com manobras menos comuns quando mudarem a conduta.
7. Ver as principais hipóteses, os red flags e os escores calculados na hora.
8. Ver os exames a pedir, com o motivo, e interpretar os resultados.
9. Definir a conduta: alta com critérios, observação ou transferência.
10. Imprimir só o necessário: SOAP, receita para casa, atestado, encaminhamento, pedido de exame.

A medicação interna é prescrita no sistema de cada hospital. O app faz a receita externa.

## Regras do raciocínio clínico

- Partir sempre da queixa, nunca de um diagnóstico pronto.
- Cada pergunta pede uma única resposta e traz o porquê: qual hipótese muda, e para que lado, com sim e com não.
- Explicar o mecanismo (fisiopatologia e anatomia) em linguagem simples. Não usar regra decorada do tipo "dói ao comer é estômago".
- Fazer pesar idade, sexo, epidemiologia, comorbidades, eventos prévios e remédios em uso. Exemplo: bradicardia em quem usa betabloqueador; ou taquicardia ausente no choque pelo mesmo motivo.
- Avisar quando faltar uma pergunta ou um dado que mude a conduta.
- Descartar primeiro o que é grave, em tom calmo, de colega para colega.
- Estratificar o risco antes de sugerir internamento ou conduta agressiva.
- Considerar a realidade local: poucos recursos, sem todos os exames.

## Fontes

- Base: Tratado de Medicina de Emergência da ABRAMEDE (2025) e os materiais que o médico enviar.
- Complemento: sociedades brasileiras, Ministério da Saúde, Anvisa, sociedades internacionais da área e artigos de alta qualidade.
- Toda dose, corte de escore e conduta traz fonte e ano.
- Nunca inventar dose, número ou referência. Sem fonte, escrever "não confirmado".
- Se o livro e a diretriz divergirem, registrar os dois e avisar o médico.
- Ao receber um material, incluir todas as doenças que estão nele.

## Skills healthcare-* e segurança das doses

As skills `healthcare-*` servem só como referência técnica, adaptadas ao Brasil e à LGPD.

1. Remédio sem regra de dose cadastrada aparece como "dose não verificada", nunca como dose válida.
2. Dose máxima por tomada e dose máxima por dia são separadas, cada uma com seu próprio valor.
3. Alerta que bloqueia a tela, só para risco grave. O resto é discreto, sem tom alarmista.
4. Doses e condutas só com fonte citada (diretriz ou sociedade), nunca tiradas dos exemplos das skills.

## Estado atual

- **Direção atual (28/12/2026), aprovada pelo médico: o app é o `app-simples`.** Ele achou o `app-novo` complicado ("está viajando muito") e quer algo direto como o PS Zerado, mas guiado por raciocínio clínico. O `app-novo` fica guardado só como fonte de conteúdo e doses.
- Em 28/12/2026 o médico disse que a primeira versão não estava boa (visual, perguntas, página da conduta e poucas áreas). Refeito: tela inicial por áreas (paciente grave, neurologia, cardiologia, respiratório, abdômen, infecciosos, trauma, membros superiores, lombar, membros inferiores), busca e calculadora de drogas em bomba. A versão anterior está em `copias/app-simples-v1`.
- Regras do `app-simples`: sexo e idade primeiro; depois uma pergunta por vez, com o porquê e com o que a resposta muda no raciocínio (`RR.ef`); no máximo cerca de 10 toques. Resultado em uma página: fazer agora, exames, reavaliar e decidir, documentos. Remédio sempre em caixa (nome, dose, preparo, tempo, atenção, fonte). O que ele marca como feito entra no SOAP. Formato explicado no alto do `base.js`. Próxima pergunta com `@` leva a outra queixa. Sem equipe de agentes para cada queixa.
- Prontas no `app-simples`: 68 queixas de adulto e 35 de criança, a calculadora de bomba e sete documentos (SOAP, receita, encaminhamento, pedido de exames, atestado, plano de segurança, laudo de internação psiquiátrica), com escolha da unidade. Tudo rascunho. Revisão, doses sem fonte e decisões do médico em `relatorios/2026-12-28-app-simples-revisao.md`. Pediatria pronta como rascunho em 29/12/2026.
- Dor torácica ampliada em 28/12/2026 com os artigos que ele enviou (Quinta Definição de Infarto 2026, troponina, HEART). Pendências no fim do relatório de revisão.
- Dor torácica ajustada de novo em 29/12/2026 pela diretriz brasileira de 2025: ADD-RS com D-dímero, troponina única ou de 0 a 3 horas, perfuração de esôfago.
- Dor na face (`face.js`) e Pós-parada (`pospcr.js`) são queixas novas de 29/12/2026. Pneumonia, na dispneia, segue a ATS 2025.
- Cólica renal virou queixa própria em 28/12/2026 (`rim.js`), com os artigos que ele enviou: STONE revisado, ultrassom à beira do leito, rim obstruído com infecção, gestante e rim único. Pendências no fim do relatório de revisão.
- Infecção urinária virou queixa própria em 28/12/2026 (`itu.js`), com as diretrizes que ele enviou (consenso brasileiro 2020, EAU 2026, IDSA 2025). Dor abdominal, febre, lombar e cólica renal levam a ela. Pendências no fim do relatório de revisão.
- Lesão renal aguda e Potássio alto são queixas novas de 28/12/2026 (`renal.js`), com os artigos que ele enviou. A KDIGO 2026 usada é rascunho de consulta pública: conferir quando sair a versão final. Pendências no fim do relatório de revisão.
- Pancreatite aguda virou queixa própria em 29/12/2026 (`pancreas.js`), com as diretrizes, artigos e tabelas do Guia TdC que ele enviou: escore diagnóstico (Jin), BISAP, triglicérides, colangite e complicações. Dor abdominal leva a ela. Pendências no fim do relatório de revisão.
- Risco de suicídio é queixa nova de 29/12/2026 (`mental.js`), na área nova Saúde mental, com as tabelas e artigos que ele enviou: também cobre agitação e confusão. Resultado com `pla:1` mostra o plano de segurança e com `lau:1`, o laudo. Só adulto. Pendências no fim do relatório de revisão.
- Em 29/12/2026, com tabelas e listas de artigos que ele enviou: refeitas dispneia, desmaio, intubação, sepse, sangramento digestivo e AVC (inclui hemorrágico e sangramento após trombolítico); novas Sedação e cetamina (`restante.js`), Agitação (`mental.js`), Embolia pulmonar (`tep.js`) e Choque (`choque.js`, com lactato alto e extravasamento de noradrenalina). Dispneia e dor torácica levam à embolia. Divergências e decisões no fim do relatório de revisão.
- Em 29/12/2026, segunda leva de fotos: queixas novas `derrame.js`, `meningite.js`, `civd.js`, `sedvm.js` e `icard.js`; ampliadas dor na face, reação alérgica (com urticária), lesão renal (hepatorrenal), PCR, azul de metileno na sepse e no choque, tontura (STANDING), infecção urinária com sonda e convulsão (estado de mal em etapas). `qx` pode ser função das respostas. Divergências no fim do relatório de revisão.
- Em 29/12/2026, a pedido dele: versão para computador (a partir de 1000 px: menu à esquerda, duas colunas, teclas S, N, números e Esc); história do paciente com perguntas dirigidas (`historia.js`, só reconhece palavras, sem inteligência artificial); exame por sistemas no SOAP (`exame.js`); documentos em folha com logotipo, endereço, data e assinatura, incluindo atestado de acompanhante (`locais.js` e tela "Local e logotipo"); painel "Em observação", guardado só no aparelho (`rr-obs`), por número e leito. O código da tela saiu do `index.html` para o `app.js`. `python3 montar.py` gera `app-simples-unico/index.html`, arquivo único que abre no computador e imprime; rodar sempre que mudar o `app-simples`. Cabeçalho das três unidades (nome, endereço, telefone, cores e logotipo) copiado do app antigo dele em 29/12/2026, em `locais.js`; a folha segue o modelo do app antigo.
- Dor neuropática e herpes-zóster é queixa nova de 29/12/2026 (`neurop.js`): DN4, mapa do corpo, zóster, Guillain-Barré e raiz do pescoço. Remédio controlado também marca 2 vias na receita. Pendências no fim do relatório de revisão.
- Miastenia e fraqueza que cansa é queixa nova de 29/12/2026 (`miast.js`). Cefaleia ampliada no mesmo dia: Ottawa, tomografia em 6 horas, punção, trombose venosa, dissecção, pressão alta e baixa no crânio e excesso de analgésico.
- Cirrose com confusão (`hepat.js`) e Sinusite (`sinusite.js`) são queixas novas de 29/12/2026. A sinusite saiu de Ouvido e nariz, que agora leva a ela; segue a diretriz de 2025 (esperar com retorno antes do antibiótico).
- Pele vermelha e quente é queixa nova de 29/12/2026 (`pele.js`): fasciite, imitadores, exposição, Dundee, ALT-70 e abscesso; febre e membros inferiores levam a ela. No mesmo dia: asma refeita pela GINA 2026 (quatro níveis e risco de asma fatal, em `dispneia.js`) e cistite com o estudo SCOUT.
- Sangue na urina (`hemat.js`) e Dor no ombro sem trauma (`ombro.js`) são queixas novas de 29/12/2026. No mesmo dia: prostatite aguda e crônica em `itu.js`; artrose do joelho e túnel do carpo (CTS-6) em `membros.js`.
- Fibrilação atrial é queixa nova de 29/12/2026 (`fa.js`), com o CHA2DS2-VA somado pela idade; Taquiarritmia leva a ela. Condição de linha ou remédio agora aceita função `(respostas, paciente)=>`, e `ex` também recebe as respostas. No mesmo dia: troponina ultrassensível por aparelho na dor torácica e causas de insuficiência cardíaca (definição de 2026).
- DPOC, em `dispneia.js`, refeito em 29/12/2026: gravidade de Roma, antibiótico só com pus, PCR, magnésio e manutenção (GOLD 2026). Frequência na fibrilação atrial segue a tabela que ele enviou.
- Ventilador e SDRA é queixa nova de 29/12/2026 (`sdra.js`): pergunta a altura e calcula o volume; PEEP por FiO2, prona e ECMO.
- Criança é área nova de 29/12/2026, com os livros que ele enviou (PALS 2026, Nelson 2026, SBP, SOPERJ, HCFMUSP, ABRAMEDE 2018). Base em `ped.js` (`RR.pad`, `ped:1`, idade em meses `S.c.m`, peso exato `S.pk`, doses como `(peso, paciente)=>`, resultados comuns em `RR.RP`); queixas em `ped-grave.js`, `ped-resp.js`, `ped-inf.js`, `ped-abd.js`, `ped-pele.js` e `ped-olho.js`. Nunca misturar com o adulto. Condição de remédio pode ser lista. Divergências e decisões no fim do relatório de revisão.
- Em 30/12/2026, com mais livros que ele enviou: `ped-mais.js` (8 queixas de criança), `RR.lab` em `ped.js` (exames normais por idade, mostrados junto dos exames), `olho.js` (Olho do adulto refeito, saiu do `restante.js`), `fraqueza.js` (queixa nova) e trauma, trauma de crânio e queimadura pelo ATLS 11. Fontes novas em `RR.F`: uspm, abm, atls, ofu, thal, harr, sir, ntp, labp. Livro de medicina funcional não é fonte do app. Decisões no fim do relatório de revisão.
- Em 30/12/2026, terceira leva: Intubação refeita em `restante.js` com o Manual de Via Aérea HC-FMUSP 2023 (pergunta nova sobre a condição do paciente e resultado de acidose grave); convulsão com manutenção e lamotrigina interrompida; fontes novas em `RR.F`: via, ros, lbe, fac. Divergências no fim do relatório de revisão.
- Em 30/12/2026, toxicologia: `peco.js` (animais peçonhentos, adulto `peco` e criança `pecop`, mesmas ampolas) e Intoxicação ampliada em `restante.js` (metanol, monóxido, lítio, AAS, serotoninérgica, distonia, antídotos). Fonte nova em `RR.F`: sbt.
- Em 30/12/2026, quarta leva: `geral.js` com 11 queixas de adulto (`hiperglic`, `sodio`, `vaginal`, `parto`, `ist`, `coceira`, `icter`, `anemia`, `ansia`, `anal`, `uro`) e área nova `mulher` (Mulher e gestante). Fontes novas em `RR.F`: amb, cmdt, cecil, camp, dt, sind. Divergências e doses sem fonte no fim do relatório de revisão.
- Em 30/12/2026, a pedido dele: botão "Direto na doença" na tela inicial, para diagnóstico já certo, sem as perguntas (862 doenças, adulto e criança; também na busca). Dados em `direta.js` (`fora`, `perg`, `nome`, `juntos`, `com`); tela no `app.js` (`S.dir`, `S.da`). Resultado novo entra na lista sozinho; se só fizer sentido como resposta das perguntas, pôr em `fora`; se a dose usa resposta, pôr a pergunta em `perg`. Risco de suicídio fica só com perguntas.
- Em 30/12/2026, a pedido dele: os agentes revisaram o app inteiro, um por vez (doses, risco, exames, documentos, testador). Correções e decisões em `relatorios/2026-12-30-revisao-dos-agentes.md`. Arquivo novo `papel.js`: tudo o que muda entre a tela e o papel (nome do exame no pedido, `np` hipótese no documento, queixa no SOAP, item opcional da receita quando o texto tem "Riscar" ou "Só se", regex de controlado e antibiótico) e a pergunta de febre abaixo de 3 meses (`f3`) nas queixas de criança. Paciente novo zera tudo (`novoP`). Segunda rodada à tarde, com os cinco agentes; decisões e o que falta no fim do mesmo relatório. Marcar Gestante tira dipirona e anti-inflamatório (`tem`, no `app.js`).
- Em 31/12/2026: ao abrir outra queixa, "Direto na doença" ou a bomba, a faixa "É o mesmo paciente de antes?" (`S.ult`, `S.ant`, `mesmoP`, no `app.js`) traz de volta sexo, idade, peso, alergias e história. Sem o toque em "Sim", vale paciente novo: nenhum dado passa sozinho.
- Em 31/12/2026: peso do adulto começa em branco (`S.p` 0); sem ele, `emBranco` põe `___` no número que depende do peso e a tela pede o peso (`pedido1`). Nunca supor peso. Fonte com "sem fonte" em `RR.F` mostra "Dose não verificada". Testes em `testes/` (ver `LEIA-ME.md`): rodar a cada mudança. O que falta das regras de dose está em `relatorios/2026-12-31-regras-de-dose.md`.
- Em 01/01/2027: Ventilador e SDRA em "Direto na doença" pede altura (`perg`) e sexo (`sxDir`, no `app.js`); sem um dos dois, o volume fica `___`. Nunca supor altura nem sexo.
- Calculadora de bomba (28/12/2026, pedido dele com fotos do PS Zerado): lista que abre no lugar, soluções em botões, "Personalizada" (mL da ampola e de soro), preparo, concentração, troca min/h, ajuste pela dose. A solução escolhida fica guardada no aparelho e a noradrenalina das condutas segue ela. Dados em `bomba.js`. São duas telas: drogas vasoativas e sedação contínua (propofol, fentanil, dexmedetomidina, midazolam, cetamina, morfina).
- Desde 31/12/2026 tudo fica junto na ramificação principal (`main`): app antigo, `app-simples`, `app-novo`, cópias, relatórios e a ferramenta de estudo CPS. O `app-simples` ainda é rascunho.
- Ordem: abordagem inicial do paciente grave; depois sinais e sintomas; depois pacientes em observação, documentos e aba de medicamentos.
- Valores do livro entram como estão, marcados "a conferir". Só perdem a marca depois que o revisor-doses conferir e o médico aprovar.
- A pasta `app-antigo` guarda a versão de 23/12/2026, copiada do Google Drive. Serve só para consulta e reaproveitamento: não editar.
- Faltam no `app-antigo` quatro arquivos que o `index.html` chama: `48-intubado-vni-doses.js`, `49-cardiologia-revisao.js`, `50-gastro-trauma-revisao.js` e `51-sedacao-anestesico-altitude.js`. Não recriar por suposição; pedir ao médico.
- Histórico do `app-novo` (primeira tentativa, guardada só como fonte; as linhas abaixo sobre capítulos, contratos e modo professor valem só para ela): fica na pasta `app-novo`, começado do zero em 26/12/2026 por decisão do médico. As peças seguem o `app-novo/CONTRATO.md` e o contrato do capítulo.
- Capítulo 1, reação alérgica: rascunho pronto, decisões do médico pendentes em `relatorios/`. Capítulo 2, choque (`choque*.js`): rascunho pronto, feito com diretrizes, sociedades brasileiras e artigos, com decisões pendentes no relatório. Novos capítulos usam o `documentos-motor.js` e as lições do `CONTRATO-choque.md`.
- Capítulo 3, dor abdominal (`dor-abdominal*.js`): rascunho pronto, decisões pendentes em `relatorios/2026-12-26-dor-abdominal-revisao.md`.
- Capítulo 4, dor torácica (`dor-toracica*.js`): rascunho pronto, decisões pendentes em `relatorios/2026-12-26-dor-toracica-revisao.md`. Capítulos novos seguem o `app-novo/CONTRATO-capitulos.md`.
- Capítulo 5, dispneia (`dispneia*.js`): rascunho pronto, pendências em `relatorios/2026-12-27-dispneia-revisao.md`.
- Capítulo 6, cefaleia (`cefaleia*.js`): rascunho pronto, pendências em `relatorios/2026-12-27-cefaleia-revisao.md`.
- Capítulo 7, febre e dengue (`febre*.js`): rascunho pronto, pendências em `relatorios/2026-12-28-febre-revisao.md`.
- `conteudo/comum.js` acrescenta a todas as queixas o alarme e a conduta de saturação baixa e glicemia baixa. Capítulo novo entra nele sozinho; se já tiver passo próprio, o comum não repete.
- Pedido do médico em 27/12/2026: um agente por vez, o próximo só começa quando o anterior termina; e cada queixa traz todos os diagnósticos possíveis (`conteudo/<id>-diagnosticos.js`, formato no `CONTRATO-capitulos.md`).
- Em 26/12/2026 o médico autorizou seguir os próximos capítulos sem pedir autorização a cada passo. Ordem: diarreia e vômito, depois as demais queixas. As doses continuam "a conferir" até ele aprovar, e quem publica é ele.
- Tela padrão do `app-novo`: modo professor, uma pergunta por vez em quatro etapas (Paciente, Conversa, Exame, Conclusão). "Ver tudo" abre a visão completa. Regras em `app-novo/CONTRATO-abdominal.md`; o capítulo pode definir `antesDeConcluir`, `semHipotese`, `comum`, e a hipótese pode definir `cabe` e `sexo`.
- Conteúdo pediátrico só com material próprio de criança. Não adaptar dose de adulto para criança.

## Equipe

| Agente | Quando usar |
|---|---|
| conteudo-clinico | Escrever ou ampliar queixas, perguntas, hipóteses e condutas |
| exames | Indicação e interpretação de laboratório, ECG e imagem |
| revisor-doses | Conferir doses, interações e contraindicações (só aponta) |
| calibrador-risco | Conferir red flags, critérios de alta e excesso de alarme (só aponta) |
| documentos | SOAP, receita, atestado, encaminhamento e pedido de exame |
| programador | Telas, cliques, cálculos e impressão |
| testador | Simular casos e procurar falhas (só aponta) |

### Ordem de trabalho para um capítulo

1. conteudo-clinico escreve e exames complementa.
2. revisor-doses e calibrador-risco conferem.
3. O médico lê os apontamentos e decide.
4. documentos e programador colocam no app.
5. testador simula casos antes de publicar.

Para ajuste pequeno de texto ou tela, não acionar a equipe toda.

## Limites

- Nenhuma mudança clínica entra no app sem aprovação do médico.
- Tarefa agendada só relata, não altera o app.
- Nenhum dado que identifique paciente nos arquivos. Usar só o número sequencial.
- Antes de mudança grande, fazer cópia do arquivo na pasta `copias`.
- Não publicar no Netlify. O médico publica.
- Ao terminar, listar só os arquivos modificados.

## Como falar com o médico

- Falar sempre em português do Brasil, em linguagem simples, mesmo quando o arquivo, a skill ou a fonte estiver em inglês.
- Ser direto e organizado, com os termos médicos usados no Brasil.
- Ele não é programador: explicar os passos técnicos de forma simples.
