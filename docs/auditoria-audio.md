# Auditoria de áudio e avaliação formativa — piloto M1

## Problemas encontrados
- O limiar de ruído podia descartar toda a voz contínua sem silêncio inicial.
- A implementação YIN começava a normalização no atraso mínimo, em vez de 1.
- A segmentação arbitrava divisões para igualar o número de caracteres e atribuía tons mesmo sem fronteiras confiáveis.
- A nota combinava classificação tonal e distância de uma referência montada com palavras isoladas; mesmo contornos iguais podiam receber nota baixa.
- A nota afetava estatísticas de escuta. A análise tonal não reconhecia o conteúdo lexical.

## Solução implementada
- Detector F0 com limiar limitado, normalização cumulativa YIN, faixa de 55–550 Hz, redução a 8 kHz e sem ganho artificial na análise. Clipping e voz insuficiente geram resultado inconclusivo.
- Segmentação conservadora: sem dividir artificialmente a voz. Em frases corridas, pode ficar inconclusiva mesmo com fala correta. Não há nota de pronúncia ou alteração das antigas estatísticas de escuta.
- Curvas compatíveis, para comparar, inconclusivas ou neutras. Terceiro tom baixo, sandhi de terceiro tom, 一 e 不 tratados de forma permissiva; não é uma avaliação fonética profissional. Pinyin inválido não vira tom neutro.
- Verificação lexical opcional SpeechRecognition, zh-CN, comparação textual normalizada e exibição da transcrição. Não mede tom ou fonemas. Pode confundir palavras homófonas, variantes de escrita ou sotaque; divergência nunca bloqueia.
- Capturas mutuamente exclusivas: aluno pode gravar localmente e depois repetir para verificar as palavras. Navegador pode enviar a segunda captura ao próprio serviço, mediante opção expressa. Sem persistência de áudio/transcrição dessa avaliação. APIs variam por navegador, dispositivo, conexão e permissões.
- Integrado à prática livre, etapas guiadas e diálogo piloto, nos dois papéis. Nenhuma nota obrigatória ou bloqueio. Navegação e reprodução cancelam a verificação lexical.

## Testes
Automáticos: `node tests/test_speech_assessment.js`, `node tests/test_pilot_flow.js`, `python -m unittest discover -s tests -v`, `cd src && python build_app.py`, sintaxe JS do HTML gerado. Os testes de pitch usam sinais sintéticos; o reconhecimento é simulado.

## Validação manual pendente
No Chrome Android e desktop e, quando disponível, Safari: abra a versão de teste, escolha uma frase curta e uma frase longa, grave em ambiente silencioso e no ambiente real; ouça sua gravação. Teste fala natural (não silabada), terceiro tom baixo, tons neutros, fala diferente, permissão negada, rede offline e mudança de etapa durante uma captura. Compare com um falante competente. Registre texto esperado, transcrição, resultado tonal e dispositivo, sem compartilhar gravações sem autorização. A aprovação é condicionada à validação real; não afirmar precisão ou reconhecimento fonético completo com este piloto.
