# Auditoria de fechamento — Módulo 1 (17/12/2026)

## Escopo e resultados
26 lições novas (IDs 54–79); 137 unidades lexicais distintas, 52 blocos gramaticais, 260 exercícios, 104 comparações verdadeiro/falso, 56 práticas de escrita (32 caracteres distintos), 26 histórias A/B (113 falas). As 11 lições anteriores são mantidas como revisão opcional. Os tempos são estimados.

| Verificação | Resultado |
|---|---|
| Conteúdo, referências, progressão de vocabulário, decomposições, classificação lexical cumulativa | Testes passaram |
| Gabaritos de identificação, escuta, montagem e V/F | Testes passaram; opções incorretas e corretas exercitadas |
| V/F e escuta distinguíveis pelo pinyin contextual | Testes passaram; isso não substitui ouvir o áudio real |
| Máquina de estados da resposta, repetição e falha do áudio | Testes com DOM simulado passaram |
| Dados de escrita | 32/32 caracteres presentes no strokes.json real da branch; asset não alterado |
| Tons e reconhecimento lexical | Sinais sintéticos e reconhecimento simulado passaram; casos de números, valores diferentes, permissão/rede/cancelamento |
| Desbloqueio do próximo módulo e revisões anteriores | Teste de lógica passou, IDs preservados |
| Build e sintaxe JavaScript | Passaram |
| Microfone/voz humana, reprodução auditiva, dispositivo móvel, escrita por toque, sincronização real Firebase | Pendentes; Chromium local sem binário funcional, áudio local era fixture vazio e a leitura integral do áudio de produção falhou por tamanho/transporte |

## Bugs corrigidos
1. Reproduzir áudio depois de responder podia reabilitar alternativas e registrar a resposta novamente. Travamento por questão e proteção contra duplo clique, inclusive montagem/skip.
2. Áudio interrompido podia deixar promessa pendente ou iniciar uma síntese atrasada ao trocar atividade. Cancelamento resolve tentativa e preserva geração da reprodução. Se não houver voz mandarim selecionável ou gravação disponível, não habilitar a questão auditiva; oferecer pular sem nota.
3. Transcrição de números como algarismos podia divergir dos Hanzi apesar de comunicar o mesmo valor. Equivalência limitada a contextos numéricos claros; números realmente diferentes e decimais distintos não são tratados como iguais. Não considerar equivalência reconhecimento dos tons.
4. Resposta atrasada de escuta/ASR, animação antiga de escrita e carregamento da sessão poderiam afetar tela posterior. Guardas de sessão, geração e elemento conectado.
5. As antigas lições obrigatórias poderiam bloquear a conclusão da nova trilha ou exigir conteúdo duplicado. Agora são revisões opcionais, com IDs e progresso antigos preservados.
6. Prática de diálogo passou a permitir ouvir o modelo na própria área de gravação e exibir pinyin na indicação tonal. Feedback V/F explicita o gabarito.

## Comandos
Execute na raiz: `python -m unittest discover -s tests -v`, `node tests/test_pilot_flow.js`, `node tests/test_module1_exercises.js`, `node tests/test_module1_navigation.js`, `node tests/test_audio_playback.js`, `node tests/test_speech_assessment.js`. Build: `cd src && python build_app.py`. Verificar os scripts do HTML gerado com node --check. O teste de handlers usa DOM e serviços de voz simulados, não navegador real.

## Aceitação humana
Testar Android/desktop com falante de mandarim: ouvir e comparar questões V/F, especialmente números e negação; praticar ambos os personagens, usar gravação e reconhecimento (permissão dada/negada e sem internet), falar frases certas e erradas, checar números, tons e casos inconclusivos. Confirmar áudio e traços, layout e progresso ao recarregar. A publicação principal não é feita por esta auditoria. Nenhum motor de reconhecimento disponível permite concluir precisão de voz real a partir de simulação.
