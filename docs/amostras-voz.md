# Auditoria voluntária de voz

Objetivo: investigar falsos erros, resultados inconclusivos, problemas de microfone e reconhecimento de palavras com amostras reais fornecidas pelo próprio usuário. Os dados de voz são pessoais: nunca incluir gravações, transcrições ou arquivos de diagnóstico no GitHub, no histórico do projeto, no Firebase ou em relatórios compartilhados.

## Coleta
- O estudante grava uma frase, palavra ou exercício de fala. Depois da gravação, pode exportar voluntariamente a amostra de diagnóstico e anexá-la em uma conversa privada com a equipe. Sem exportação automática ou envio remoto.
- Gravar somente a própria voz, em local sem conversas de terceiros e sem informações identificáveis ou dados internos da empresa. A pessoa decide quais amostras compartilhar; o arquivo baixado pode ser apagado pelo usuário.
- Para investigação, solicitar três grupos de amostras: frase que acredita ter pronunciado corretamente mas recebeu indicação de revisão; uma tentativa em que reconhece dificuldade; frase cuja análise ficou inconclusiva. Repetir em ritmo normal e, se necessário, mais devagar, sem mudar a frase.
- Se houver reconhecimento de texto pelo navegador, ele é opcional e constitui tentativa de captura separada; não tratar a transcrição como se pertencesse ao áudio local original. O navegador pode enviar esse áudio ao respectivo serviço, conforme consentimento na interface.

## Fluxo dos agentes
1. Coordenador recebe as amostras que o usuário anexou e aciona `pronuncia` para inspecionar conteúdo, tom e ambiguidades linguísticas; `desenvolvedor_hanzi` para medir duração, sinal, recorte e comportamento do pipeline; `pesquisador_historico_hanzi` para localizar regras e regressões anteriores sem copiar gravações.
2. Comparar a frase esperada com a análise do sistema, qualidade de registro e, quando houver evidência auditiva confiável, fala efetiva. Rotular separadamente divergência lexical, evidência tonal, falha técnica e inconclusivo. Não inferir erro de pronúncia a partir de reconhecimento textual falho, nem atribuir precisão humana a métricas automáticas.
3. Separar amostras em desenvolvimento e validação; não calibrar limiares apenas para que uma gravação aprovada passe. Usar controles positivos e negativos, fala com sandhi e tom neutro, diferentes ritmos e nível de ruído. Não prometer taxa de acerto sem dados suficientes.
4. Registrar somente testes sintéticos, alterações de critérios e resultados agregados sem identificação no repositório; manter amostras particulares fora dele. Acionar agentes sob demanda, não presumir coleta contínua em segundo plano.
5. Propor correção, executar regressões e solicitar nova validação real antes de declarar diagnóstico de voz confiável.

## Formato técnico
O botão **Baixar amostra (JSON)** gera `hanzi-amostra-*.json` com schema `hanzi-voice-audit/1`. Contém o alvo (Hanzi, pinyin e tons), fonte da captura, duração, filtro de ruído, áudio WAV PCM 16 bits mono 16 kHz antes do ganho, métricas de sinal, curva tonal e indicações por sílaba. Não contém identificação de conta, dispositivo ou transcrição do reconhecimento do navegador. O áudio local exportado é reamostrado; não é o fluxo originalmente capturado do dispositivo.

Para inspeção de uma amostra fornecida voluntariamente: `python tests/inspect_voice_sample.py /caminho/privado/amostra.json`. Para extrair o WAV localmente, acrescentar `--wav /caminho/privado/amostra.wav`. O script valida o cabeçalho e a contagem de amostras e compara métricas de sinal; não julga a pronúncia.
