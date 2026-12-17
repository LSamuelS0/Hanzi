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
