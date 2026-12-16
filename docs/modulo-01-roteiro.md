# Módulo 1 — Apresentação, cortesia e primeiros contatos profissionais

Primeiro incremento do currículo de 1.800 palavras. Meta indicativa: 120 palavras únicas e cerca de 20 lições; a quantidade é flexível. A trilha abaixo é uma proposta de produção, não conteúdo publicado integralmente. A primeira sequência nova utiliza IDs 54–57 e preserva os 11 IDs legados de M1 (1, 50, 2, 51, 3, 52, 16, 4, 8, 25, 53). Não renumerar; mapear cada adaptação, preservar progresso e deduplicar palavras com outros módulos.

| Ordem proposta | Objetivo comunicativo | Construção a praticar |
|---|---|---|
| 1 — piloto ID 54 | Pedir ajuda e agradecer no setor de lavadoras | 我/你, 请, 帮, 可以, 吗, 不客气 |
| 2 — ID 55 | Apresentar-se e conhecer colega | 我/您, 是, 叫, 呢 |
| 3 — ID 56 | Pedir licença e permissão para passar | 请, 借过, 可以 |
| 4 — ID 57 | Perguntar nome e sobrenome de maneira formal | 姓, 请问, 怎么称呼 |
| 5 | Conversar de forma informal com colega novo | 名字, 什么, 的 |
| 6 | Identificar pessoas, cargos e responsável | 他/她, 主管, 工程师 |
| 7 | Falar de origem e nacionalidade | 哪, 国, 人 |
| 8 | Perguntar se fala chinês e explicar que aprende | 会, 说, 学, 中文 |
| 9 | Perguntar como está e se está ocupado/cansado | 很, 不, 忙, 累 |
| 10 | Conversar sobre o dia, turno e trabalho | 今天, 工作, 同事 |
| 11 | Oferecer apoio e informar necessidades | 需要, 要, 也 |
| 12 | Combinar almoço com colega | 去, 吃饭, 一起 |
| 13 | Identificar lavadora, fábrica e setor | 这/那, 洗衣机, 工厂, 车间 |
| 14 | Localizar laboratório e peças | 在, 哪里, 这里, 实验室 |
| 15 | Perguntar nome/modelo da peça | 零件, 名称, 型号 |
| 16 | Confirmar quantidade e capacidade em kg | 多少, 件, 个; capacidades de 12 a 19 kg |
| 17 | Solicitar amostras para teste com educação | 想, 给, 样品, 测试 |
| 18 | Perguntar sobre problema, defeito e reparo | 有, 问题, 检查, 维修 |
| 19 | Encaminhar e confirmar destino e responsável | 送, 到, 交, 确认 |
| 20 | Pedir repetição, esclarecer e informar status | 听, 懂, 再, 慢, 完成, 了 |

## Números e grandezas no primeiro módulo
Acrescentar microlições antes da aula de capacidade (ordem originalmente 16):
- Números de 0 a 10 em duas aulas, 11–20 e dezenas depois; perguntar quantidade e repetir/confirmar informação.
- Capacidade de lavadoras de 12 a 19 kg, classificadores e quantidades. Não confundir capacidade nominal com peso de uma peça.
- Introdução lexical a tensão (电压), corrente (电流), potência (功率) e unidades, com perguntas de identificação, leitura de valores e confirmação. Sem instruções operacionais de medição. Aprofundar vocabulário e situações de teste nos módulos profissionais posteriores.
A quantidade total de aulas de M1 cresce conforme necessário; o objetivo de 120 palavras é indicativo e não justifica comprimir vocabulário em uma aula. Contar unidades lexicais distintas, não ocorrências/revisões.

## Critérios de produção
Cada aula deverá carregar 3–5 alvos por Gramática, dois blocos de exercícios (identificação, áudio, montagem e V/F áudio-texto), escrita de 2–3 caracteres conforme complexidade, e minihistória com dois papéis. Meta média 6 palavras novas + 2 revisadas; piloto com 10 alvos dentro do limite aprovado. Revisar termos técnicos antes de publicar; introduzir pré-requisitos no contexto em vez de assumir domínio dos módulos anteriores.

## Implementação do piloto
- Fonte: src/module1_pilot.json, src/integrate_module1.py e src/module1_pilot.js; build oficial src/build_app.py integra no index.html gerado, sem editar diretamente o produto final.
- Primeira lição inserida antes das anteriores, com ID novo 54 e chaves p1/p2/pw/pd. Lições e progresso antigos permanecem, com conclusão da etapa de diálogo registrando a nova lição e inserindo suas palavras na revisão. A revisão tem sua própria função de avaliação separada.
- Tradução contextual sob toque; decomposição verificada dos compostos no piloto e pinyin abaixo do Hanzi. Áudio usa acervo existente ou síntese do dispositivo; se indisponível pode pular sem pontuação. Diálogo autoguiado, não reconhecimento automático.
- Escrita utiliza os dados existentes para 我 e 你, animação e quiz do Hanzi Writer. A verificação de traços no arquivo foi feita, mas não houve teste manual com dedo.
- Gramáticas têm 5 questões pontuáveis cada, incluindo 2 comparações V/F equilibradas. Sem repetição indefinida. A duração é estimada, não medida com aprendizes.
- Validação: build concluído, testes Python do conteúdo/integração e testes JS da estrutura e marcação passaram, scripts gerados aprovados em node --check. Não foi possível iniciar Chromium local; áudio real, comportamento visual/mobile, sincronização Firebase, escrita interativa e tempo devem ser validados antes da publicação. Não substituir os arquivos de áudio/traços de produção pelos recursos parciais locais de teste.

Próximo incremento: revisar visual e áudio do piloto, adaptar as primeiras lições legadas e expandir por lotes, mantendo o roteiro ajustável.
