# Pesquisa do histórico — Caderno de Hanzi

**Responsável:** `pesquisador_historico_hanzi` (perfil em `.codex/agents/pesquisador_historico_hanzi.toml`).

## Objetivo

Reduzir o tempo gasto pelo coordenador procurando informações enquanto implementa ou revisa o aplicativo. O pesquisador atua em paralelo, somente quando convocado, e devolve evidências concisas. A criação do perfil não mantém um processo permanente em segundo plano: o coordenador deve acioná-lo quando houver uma questão concreta.

## Quando acionar

- Recuperar um requisito, aprovação, regra pedagógica ou decisão técnica anterior.
- Confirmar números de palavras, lições, exercícios, identificadores, duração e escopo.
- Verificar qual versão contém uma correção ou se um defeito já foi relatado.
- Localizar funções, testes ou documentação sem interromper o agente que implementa.
- Resolver divergência entre documentos e decisões recentes, ou entre branches.
- Conferir o estado remoto e evidências de build/publicação sem modificar o projeto.

## Fontes prioritárias

| Fonte | Uso |
|---|---|
| Pedido explícito mais recente do usuário disponível na sessão | Prioridade para regras e objetivos aprovados. |
| `AGENTS.md` e `docs/metodologia.md` | Regras de engenharia e ensino; conferir versão. |
| `docs/historico-agentes.md` | Cronologia, decisões, pendências e resultados declarados. |
| `docs/plano-curricular-1800.md`, `docs/modulo-01-roteiro.md` | Metas e sequência projetadas; não confundir com implementação. |
| `docs/auditoria-*.md`, `docs/qa-layout.md`, `tests/` | Evidências, critérios, escopo e limitações dos testes. |
| `src/` e histórico Git/GitHub autorizado | Implementação efetiva, versão do código, mudanças e identificadores estáveis. |
| Execução de implantação identificada | Evidência de que a revisão chegou à versão oficial, distinta de apenas estar na branch principal. |

Consulte a fonte primária mais próxima do fato. Em documentos discordantes, cite os dois, identifique a data/versão e separe **o pedido vigente** do **estado implementado**. Se o histórico Git local não estiver disponível, consulte o conector autorizado ou informe essa limitação. Não leia segredos nem dados de alunos.

## Contrato de delegação

O coordenador informa a pergunta, escopo (módulo, período, branch/versão, se conhecidos), prioridade e prazo. Exemplo: “Qual ID foi usado para o primeiro piloto e como o histórico garante que o progresso não será perdido ao inserir cumprimentos na primeira posição?”

O pesquisador devolve:

- **Pergunta:** contexto mínimo.
- **Resultado:** resposta direta, valor/unidade e população ou versão medida.
- **Status:** proposta, aprovado, implementado, testado, publicado, ou não confirmado.
- **Evidências:** caminhos e linhas, data, branch/commit ou URL verificável; apenas os trechos necessários.
- **Conflitos/pendências:** o que diverge ou o que não foi possível comprovar.
- **Implicação:** recomendação curta ao coordenador, separada do fato.

O pesquisador não cria uma segunda implementação, não altera arquivos e não publica. Ao concluir, devolve o resultado imediatamente; o coordenador integra a decisão e registra a mudança relevante no histórico. O acesso a histórico e ferramentas depende da sessão; indisponibilidade deve ser declarada.
