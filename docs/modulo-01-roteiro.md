# Módulo 1 — Apresentação, cortesia e primeiros contatos profissionais

Conteúdo integral do novo formato: 26 lições (IDs 54–79), 137 unidades lexicais únicas, excluindo nomes próprios de contexto e descontando revisões. Meta indicativa de 120 superada. Os 11 IDs legados de M1 permanecem como revisões opcionais, sem renumerar nem apagar o progresso. A conclusão das 26 novas lições libera o módulo seguinte; o acervo anterior não bloqueia a progressão.

| Ordem / ID | Objetivo | Novas | Revisadas |
|---|---|---:|---:|
| 01 / 54 | Pedir ajuda e agradecer | 10 | 0 |
| 02 / 55 | Apresentar-se e conhecer um colega | 5 | 3 |
| 03 / 56 | Pedir licença para passar | 4 | 5 |
| 04 / 57 | Perguntar nome e sobrenome com respeito | 5 | 3 |
| 05 / 58 | Conversar com um colega novo | 5 | 5 |
| 06 / 59 | Pessoas, cargos e responsáveis | 5 | 5 |
| 07 / 60 | De onde você é? | 5 | 5 |
| 08 / 61 | Falar idiomas e aprender mandarim | 7 | 3 |
| 09 / 62 | Como você está: ocupado ou cansado? | 6 | 4 |
| 10 / 63 | Hoje, trabalho e turno | 5 | 5 |
| 11 / 64 | Oferecer apoio e indicar necessidades | 4 | 5 |
| 12 / 65 | Combinar almoço com um colega | 6 | 4 |
| 13 / 66 | Identificar lavadora, fábrica e setor | 6 | 4 |
| 14 / 67 | Localizar laboratório e peças | 6 | 4 |
| 15 / 68 | Perguntar nome e modelo da peça | 5 | 5 |
| 16 / 69 | Ler números de zero a cinco | 9 | 1 |
| 17 / 70 | Ler números de seis a dez | 7 | 3 |
| 18 / 71 | Formar números de 11 a 20 e dezenas | 0 | 10 |
| 19 / 72 | Quantidade de peças e capacidade das lavadoras | 4 | 6 |
| 20 / 73 | Solicitar amostras para teste | 5 | 5 |
| 21 / 74 | Identificar problemas e necessidade de reparo | 5 | 5 |
| 22 / 75 | Encaminhar peças e identificar o responsável | 4 | 6 |
| 23 / 76 | Pedir repetição, esclarecer e informar status | 7 | 3 |
| 24 / 77 | Reconhecer tensão, corrente, potência e unidades | 6 | 4 |
| 25 / 78 | Identificar componentes de lavadoras | 4 | 6 |
| 26 / 79 | Informar o que a chefia precisa para teste | 2 | 8 |

## Números e grandezas
As lições 69–71 praticam dígitos, códigos, números compostos 11–20 e dezenas; a lição 72 aplica o padrão às lavadoras de 12–19 kg. A lição 77 introduz tensão, corrente, potência e unidades volt/ampere/watt por cartões fictícios, sem procedimentos operacionais. As lições 78 e 79 acrescentam identificação de componentes e comunicação de necessidades da chefia para teste. Os termos de componentes são genéricos, não nomes internos homologados da Midea.

## Critérios de produção
Cada aula deverá carregar 3–5 alvos por Gramática, dois blocos de exercícios (identificação, áudio, montagem e V/F áudio-texto), escrita de 2–3 caracteres conforme complexidade, e minihistória com dois papéis. Meta média 6 palavras novas + 2 revisadas; piloto com 10 alvos dentro do limite aprovado. Revisar termos técnicos antes de publicar; introduzir pré-requisitos no contexto em vez de assumir domínio dos módulos anteriores.

## Implementação e validação
- Cada lição tem os quatro blocos previstos; 52 Gramáticas, 260 questões (52 identificação, 52 escuta, 52 montagem e 104 V/F), 56 práticas de caracteres e 26 diálogos com 113 falas.
- Os dados estão em src/module1_pilot.json e src/module1_lesson55.json–79.json; o integrador preserva IDs, nomes contextuais e revisão. O motor compartilhado de etapas e reconhecimento é o mesmo para todas.
- Conferidos os gabaritos por texto e pinyin, incluindo ausência de alternativas homófonas no conjunto testado. Testes de handlers com DOM simulado para todas as alternativas, montagem, repetição do áudio, falha de escuta e eventos atrasados. Os 32 caracteres distintos escolhidos constam no JSON de traços de produção (667 caracteres).
- O reconhecimento lexical e a análise local de F0 são independentes. A gravação real, a qualidade do áudio de referência, a escrita por toque e o fluxo visual no celular permanecem pendentes de validação humana. Duração 2–5 min/parte é estimativa.
- O build não substitui os recursos de áudio/traços de produção pelos fixtures locais parciais. Ver [auditoria de fechamento](auditoria-modulo-01.md).
