# Histórico da equipe Hanzi

## 16/12/2026 — criação da equipe
- Sete especialistas e um coordenador definidos em `.codex/agents/`.
- Metodologia centralizada e instruções de projeto adicionadas.
- Nenhuma alteração funcional do aplicativo nesta etapa.
- Próximo passo sugerido: auditoria dos módulos atuais e seleção de uma aula piloto para testar as quatro partes e o componente de palavras interativas, reaproveitando áudio e escrita existentes.

## 16/12/2026 — refinamento após auditoria
- Auditoria estática da base: 53 lições, 11 módulos, 440 entradas de glossário; identificadas lacunas na metodologia e duplicação da função grade.
- Usuário priorizou módulo dedicado a partículas e construções, com aplicação transversal nas aulas, comunicação cotidiana/profissional desde o início e vocabulário de peças, defeitos, reparo, pedidos, testes e encaminhamento.
- Metodologia atualizada para v1.1; nenhuma alteração funcional nesta etapa. Próximo passo: corrigir fundamentos e preparar aula piloto com as novas prioridades.

## 16/12/2026 — meta curricular de 1.800 palavras
- Usuário estabeleceu 1.800 palavras para a primeira grande versão e quantidade de lições flexível por módulo.
- Coordenador consolidou plano de 18 módulos (11 existentes, referência de partículas e 6 especializados/adicionais), 300 lições de conteúdo estimadas mais complementares e 4 marcos de progressão. Cotas indicativas, não rígidas.
- Metodologia v1.2 e plano curricular registrados; nenhuma alteração funcional. Próximo passo: correções fundamentais, aula piloto e inventário lexical para expansão por lotes.

## 16/12/2026 — eixo de lavadoras de roupas
- Usuário informou contexto de trabalho na Midea, Pouso Alegre (MG), com lavadoras de 12 a 19 kg.
- Integrado eixo de produto, componentes, fabricação, funcionamento/ciclo, qualidade, testes e encaminhamento aos módulos existentes; meta de 1.800 e cotas mantidas. Metodologia v1.3; plano curricular v1.1. Terminologia e processos específicos dependem de validação. Apenas documentação alterada, não conteúdo funcional do app.

## 16/12/2026 — primeiro incremento Módulo 1 (branch de desenvolvimento)
- Roteiro de 20 objetivos, piloto ID 54 — Pedir ajuda e agradecer, duas Gramáticas, escrita e diálogo de dois papéis.
- Corrigida colisão de funções grade e comparação por identidade de objetos na navegação entre etapas; integração preserva IDs legados.
- Build, verificações sintáticas e testes de dados/estrutura aprovados. Testes visuais, áudio real, escrita interativa e progresso em dispositivo permanecem pendentes; sem publicação em main.

## 2026-12-16 — Correção da prática oral
Auditoria dos especialistas de linguística e técnica; integração pelo coordenador: separar transcrição lexical da análise tonal local, eliminar notas e penalidades não confiáveis, tratar sandhi e qualidade do sinal de forma conservadora, disponibilizar prática por fala no diálogo piloto. Ver [auditoria de áudio](auditoria-audio.md). Testes sintéticos e simulados não substituem validação com voz real no celular. Alterações restritas à branch piloto.

## 2026-12-16 — sequência inicial M1 (IDs 55–57)
- Currículo, linguística e técnica criaram as aulas de apresentação pessoal, licença para passar e nome/sobrenome formal; o coordenador revisou e integrou. Cada uma tem duas Gramáticas com quatro tipos de exercícios, 2–3 caracteres de escrita e diálogo A/B com verificação oral opcional.
- O integrador agora aceita vários arquivos de aulas, mantendo os IDs legados. Nomes de exemplo não entram na contagem lexical; palavras de revisão não contam como novas no planejamento. A consulta de palavras usa a definição da aula atual; explicações gramaticais também usam hanzi/pinyin interativos.
- Planejada introdução adicional de números, capacidade de lavadoras e grandezas elétricas antes de aprofundamento profissional. Não é conteúdo de aula implementado neste lote.
- Permanecem pendentes testes com voz/microfone real e uso mobile; tempos são estimados. Não houve merge na main.

## 17/12/2026 — Fechamento do conteúdo M1
- Três especialistas produziram as lições 58–77; coordenação revisou e acrescentou 78–79 (componentes e pedido da chefia para teste). Trilha com 26 lições e 137 unidades lexicais distintas, 260 questões; 11 lições legadas preservadas como revisões opcionais.
- Corrigidos replay/dupla avaliação, cancelamento de áudio, equivalência numérica restrita na transcrição, eventos atrasados e desbloqueio; gabarito V/F explícito. Ver [auditoria de M1](auditoria-modulo-01.md).
- Testes automatizados não substituem escuta e voz humana; validação móvel/real pendente, sem merge na main.

## 17/12/2026 — QA de layout e responsividade
- Criado o perfil `qa_layout_hanzi` para revisão de interface, acessibilidade e regressões visualmente perceptíveis, com prioridade a celulares Android.
- Usuário relatou barra inferior cobrindo parte do material de consulta e a imagem também indicou pontuação isolada. Critérios permanentes de aceite definidos em [QA de layout](qa-layout.md); testes e correções devem distinguir validação automatizada de uso em aparelho real.
- Implementada a separação entre área rolável e navegação/ações, adaptação da sessão à altura da viewport, ajuste de foco/scroll e agrupamento de pontuação final com a palavra anterior. Build PWA atualizado; conteúdo curricular e dados de áudio/traços do repositório serão preservados na integração.
- Testes existentes de áudio, 260 exercícios, navegação, fala simulada e dados passaram. Criado teste geométrico reproduzível de browser; execução local bloqueada pela ausência do binário Chromium. Conferência em aparelho Android e teste real de microfone continuam pendentes.

## 18/12/2026 — Aprofundamento pedagógico e prática oral
- Usuário aprovou reorganizar M1 começando por cumprimentos, perguntas e apresentações; acrescentar exercícios de voz em cada Gramática e etapa oral final com dois desafios sem legenda, velocidades de áudio, revisão dos erros, relatórios por exercício e quatro sinais sonoros.
- Currículo: lição 80 inédita (cumprimentos), 27 lições novas no M1, 141 unidades lexicais distintas, 861 questões objetivas e 281 oportunidades de fala (54 sem legenda). Contagens automáticas do fluxo antes de revisões. Ordem pedagógica explícita, IDs legados intactos. Progressão e dados de áudio/traços preservados.
- Técnica: ritmo de reprodução 0,8/1/1,2×; efeitos locais e mudo persistente; reconhecimento lexical e indícios acústicos separados, sem pontuação artificial. Coordenação: cinco etapas, itens por palavra, lacunas, montagem por áudio, retentativas limitadas e resumos de desempenho. Escolha de resposta natural curada na lição 80; ampliar este formato e variantes de retentativa após validação.
- Novo perfil pesquisador_historico_hanzi: consultas paralelas somente leitura, evidência/versão e incertezas explícitas. QA de layout: novos testes de fluxo e geometria para sete dimensões.
- Testes de conteúdo e lógica de perguntas, áudio simulado, retentativas, relatório e reconhecimento simulado aprovados. Execução visual local bloqueada por binário Chromium ausente. Validação oral, duração e layout real no Android ainda necessárias. Sem publicação até autorização aplicável.

## 18/12/2026 — Publicação aprovada e diagnóstico voluntário de fala
- Usuário autorizou publicar na main oficial e solicitou amostras para os agentes investigarem reconhecimento de voz.
- Diretriz: exportação explícita de tentativa de voz local, sem envio automático nem gravações pessoais no repositório; procedimento de auditoria em [amostras de voz](amostras-voz.md). A equipe somente poderá analisar amostras efetivamente compartilhadas pelo aluno.


## 19/12/2026 — Piloto separado de vozes e refinamento pedagógico
- Usuário aprovou a média de cinco palavras novas bem aprendidas por Gramática, introdução individual com explicação e exemplos antes de fixação, fala em cada ciclo de fixação e barra de progresso superior. Essas alterações no fluxo didático principal permanecem pendentes de implementação.
- Agente de pronúncia identificou concatenação de palavras/sílabas (com pausas fixas e possível mistura de locutores), fallback variável do navegador e ausência de atribuição consistente de vozes aos personagens. Priorizar frases inteiras e corrigir fallback do tom neutro.
- Usuário autorizou publicação do piloto de comparação. `voice-pilot.html` apresenta cinco cumprimentos, pinyin, traduções sob toque, controles de velocidade e deteção explícita das vozes Xiaoxiao/Yunxi quando expostas pelo navegador. Vozes alternativas ficam identificadas e não são apresentadas como neurais aprovadas. Não há MP3 pré-gerados: a API Azure exige autenticação. Galeria oficial disponível para comparação.
- QA de layout revisou estaticamente; corrigidos agrupamento de pontuação, alvos de toque, timeout e estados. Sintaxe e lógica com DOM/síntese simulados aprovados; navegador Chromium local ausente, portanto geometria no celular e escuta real pendentes. Sem alteração de `index.html` gerado, PWA, progresso ou áudios didáticos atuais.

## 19/12/2026 — Narradores automáticos
- Usuário dispensou seleção manual de narradores: sorteio independente de 50% para cada voz feminina/masculina por reprodução, inclusive repetições de uma frase, quando ambas estiverem disponíveis.
- Piloto: um botão Ouvir, um Parar, diagnóstico da disponibilidade e fallback automático explícito. Testes simulados dos limites 0,5, repetição da mesma frase com locutores diferentes, velocidades e fallbacks aprovados; QA estático do delta aprovado. A escuta real e os MP3 fixos ainda dependem de acesso a dois locutores naturais. Não alterado o fluxo de áudio das aulas existentes.

## 19/12/2026 — Versão v49 do aplicativo principal: palavra por palavra
- Usuário mostrou que a tela coletiva seguia ativa; confirmado que as publicações anteriores eram do piloto de voz. Corrigidas as 27 lições do Módulo 1: apresentação individual, identificação, escuta de significado e fala antes da próxima palavra; regra e exercícios de frases após todos os ciclos. Exemplos com termos ainda não ensinados identificados como modelo. Barra superior continua indicando o progresso, com semântica acessível. Preservados IDs, dados, progresso, escrita, diálogo e revisão.
- Narração do M1: sorteio 50/50 quando as duas vozes neurais-alvo estão disponíveis no dispositivo, papéis coerentes no diálogo; caso contrário, preserva o áudio anterior. MP3 de frases inteiras e validação auditiva real ainda pendentes.
- Build oficial executado com `python build_app.py`; reconstrução de referência reproduziu byte a byte o índice anterior antes da edição; v49 incrementa SW. Testes gerados, fluxo e exercícios aprovados: 27 lições, 861 questões, 549 oportunidades de fala (54 sem legenda), 270 exercícios originais validados. Verificação visual em múltiplas resoluções e microfone real pendentes.
