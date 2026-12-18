# Controle de qualidade visual — Caderno de Hanzi

Responsável: `qa_layout_hanzi`. O coordenador deve solicitar a revisão quando houver mudança na interface, novos exercícios, conteúdo que possa alterar a dimensão de cartões ou ajustes de navegação. Este documento é o critério de aceite; não é um relatório de testes já executados.

## Regras obrigatórias
- Menu, barras de avanço e feedback, rodapés e cabeçalhos não podem cobrir texto, hanzi, pinyin, tradução, botão ou campo. Deve ser possível chegar ao último elemento e acioná-lo sem deslocamento horizontal.
- Preferir reservas reais de espaço e áreas roláveis independentes a barras sobrepostas à página. Considerar tamanho real, quebras de texto, área segura do dispositivo, altura dinâmica da viewport e teclado virtual.
- Hanzi/pinyin ficam no mesmo bloco; a pontuação deve acompanhar sua palavra adjacente. Preservar tradução clicável, leitura, áudio e ordem dos traços.
- Controles legíveis, com alvo de toque preferencial de 44 × 44 px; foco visível, contraste adequado e textos sem cortes. Não reduzir o tamanho do hanzi para mascarar problemas de espaço.
- Popover/detalhe deve abrir dentro da área visível, permitir fechamento e não deixar controles essenciais inacessíveis. Modal intencional é exceção temporária, não uma sobreposição permanente.
- Preservar tema, identidade visual, autenticação, progresso, biblioteca de áudio e PWA.

## Matriz de revisão
| Cenário | Verificação |
|---|---|
| 320, 360, 390, 412 px | Telas pequenas, rolagem vertical e controles nas extremidades |
| 768 px e desktop | Centralização e ausência de elementos esticados/deslocados |
| Paisagem, altura curta e teclado aberto | Campos, botões, barras e feedback continuam acessíveis |
| Tema claro/escuro, texto ampliado | Contraste, reflow, botões largos e pinyin legível |
| Mapa e material de consulta | Chegar ao fim; expandir traduções e abrir definição de palavra; menu não cobre conteúdo |
| Gramática 1/2 | Identificação, escuta, montagem, verdadeiro/falso; feedback correto/incorreto, avançar e voltar |
| Escrita | Grade, traços, instruções e ações de repetição |
| Diálogo | Áudio, ambos os personagens, microfone, resultado e mensagens longas |
| Revisão, cartões, práticas e palavras | Navegação, filtros, popovers, teclado e última ação da página |
| Conta e ajustes | Modal, formulário, fechar, mudança de tamanho |

## Evidências e aprovação
Relatar reproduções, larguras e alturas testadas, tema, resultados e pendências reais. Para regressões, preferir verificações geométricas de retângulos, scroll máximo, hit-test e capturas, além dos testes existentes de dados/fluxo. Se o teste não aconteceu em aparelho real, dizer isso. Sobreposição que oculta ou impede interação é impeditiva de publicação; correção deve ser reavaliada. Publicação continua sujeita à autorização aplicável.

## Regressões obrigatórias dos novos exercícios

- **Sumário por exercício:** cada item de resultado é legível por inteiro, inclusive frases longas, explicações de erro e notas, em cartões/lista com rolagem natural. Os estados corretos, incorretos e não avaliados não dependem apenas da cor. O último item e as ações para revisar/avançar/retornar têm hit-test livre de sobreposições do rodapé.
- **Revisão e retentativa:** abrir uma sessão com pelo menos uma resposta incorreta; verificar transição para revisão, nova tentativa e sumário. Não duplicar barras de avanço nem manter referências visuais/legendas da questão anterior.
- **Velocidade do áudio:** verificar todos os botões de velocidade em conjunto com reprodução, tradução e status. Quebrar em múltiplas linhas quando necessário, nunca sobrepor, cortar ou forçar rolagem horizontal. A velocidade e o estado da reprodução são visíveis e acessíveis, sem dependência exclusiva de cor; use `aria-pressed` apenas se a interface persistir uma seleção, não em botões de reprodução imediata; preferir alvos de toque de 44 × 44 px.
- **Voz/escuta sem legenda:** não mostrar texto da resposta, hanzi, pinyin ou tradução antes da revelação no exercício que os oculta. Não deixar caixas vazias reservando espaço desnecessário. Microfone, reprodução, acesso à avaliação, mensagem de indisponibilidade e alternativa para avançar precisam continuar visíveis e operáveis. Testar novamente depois da revelação e com resultado de voz longo.
- **Espaço disponível:** os novos cartões devem usar `min-width:0`, `max-width:100%`, `box-sizing:border-box` quando necessário, listas e grupos de botões com quebra natural, sem altura fixa e sem esconder conteúdo via reticências. Sumário, revisão e voz integram o fluxo de `#sesBody`; o rodapé permanece fora da área rolável. Em tela baixa (paisagem/teclado), a sessão inteira pode rolar, sem sobreposição.

### Exportação voluntária de amostra de voz

- A opção de exportar só fica acionável quando há uma amostra local válida. Não iniciar gravação, download, envio ou compartilhamento automaticamente ao mostrar um resultado ou concluir o exercício.
- Explicar em texto curto que a geração do arquivo é voluntária e local. O aluno deve poder ignorá-la, continuar a prática e voltar sem obstáculos. Não usar modal bloqueante nem pedir permissão de microfone novamente para exportar a amostra já gravada.
- Adicionar controles no fluxo natural de resultados da gravação, com quebra de linha, alvo de toque de 44 × 44 px, status legível e feedback inline acessível. Nome de arquivo e mensagens extensas devem quebrar linha, sem rolagem horizontal.
- Verificar estado antes/depois da gravação, sucesso/falha, retorno à sessão e repetição da gravação. Confirmar acesso ao controle mesmo no final de um resultado longo e quando a altura do viewport diminui. Em Android/iOS real, verificar o diálogo nativo de download/compartilhamento, cancelamento e retorno à sessão, sem perda inesperada de progresso.

### Teste automático e revisão em aparelho

Após regenerar `index.html` com `cd src && python build_app.py`, executar `node tests/test_layout_browser.js` na raiz. Dependências: Playwright e Chromium instalados ou `CHROMIUM_PATH` apontando para um Chromium disponível. O teste usa sete viewports, temas claro/escuro, hit-test em múltiplos pontos, limites da área rolável, revisão e sumário, botões de velocidade e voz sem legenda. O áudio usado para viabilizar o fluxo automatizado é simulado; não valida a reprodução real nem o microfone. Confirmar ainda no Android/iOS real, em especial a redução de altura pelo teclado e as permissões de áudio/microfone.
