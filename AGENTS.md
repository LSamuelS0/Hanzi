# Caderno de Hanzi — instruções do projeto

Objetivo: ajudar iniciantes brasileiros a conversar, compreender e responder em mandarim no cotidiano e no trabalho, especialmente na indústria e qualidade. Leia [metodologia](docs/metodologia.md) antes de criar aulas ou exercícios. O padrão aprovado pelo usuário tem precedência sobre exemplos antigos incompatíveis.

## Equipe
O agente principal da sessão atua como coordenador. As dez definições em `.codex/agents/` são perfis utilizáveis no Codex; o coordenador personalizado pode também ser consultado como assessor:
- professor_mandarim — currículo e gramática.
- conversacao — diálogos cotidianos.
- mandarim_profissional — comunicação industrial.
- pronuncia — pinyin, tons e áudio.
- especialista_hanzi — segmentação e escrita.
- especialista_aprendizagem — exercícios e revisão.
- desenvolvedor_hanzi — implementação e testes.
- coordenador_hanzi — planejamento e revisão.
- pesquisador_historico_hanzi — busca decisões, valores e evidências históricas em paralelo, somente leitura; consulte [protocolo](docs/historico-consulta.md).
- qa_layout_hanzi — qualidade visual, responsividade e acessibilidade; revisa qualquer mudança de interface ou conteúdo que possa afetar layout.

Delegue explicitamente apenas aos especialistas pertinentes quando a tarefa se beneficiar de trabalho paralelo; normalmente 1–3 por vez, sem delegação recursiva. Delimite saídas e arquivos, evite duas escritas concorrentes no mesmo arquivo, espere os resultados antes da integração. Para tarefas pequenas, resolva diretamente. Use resumos curtos, sem copiar grandes arquivos ou dados de áudio para o contexto. Não configure modelos fixos sem necessidade; herde a escolha da sessão.

## Regras de engenharia
- Leia `src/README.md`; **não edite o index.html gerado diretamente**.
- Fontes: `src/curriculum.py`, `modules.py`, `grammar.py`, `registro.py`, `scenes.py`, `stories.py`, `data.py`. Interface: `src/app.tpl.html`. Conteúdo derivado: `src/ctest.json`. Reutilize áudio, traços e Hanzi Writer.
- Preserve IDs, progresso, PWA, identidade visual, autenticação, créditos e licenças. Não leia nem exponha segredos. Evite mudanças fora do escopo.
- Quando alterar conteúdo, regenere e valide conforme o pipeline de `src/README.md`; quando publicar build, rode `python build_app.py` dentro de src. Não declare sucesso de build/teste não executado.
- Revisão: confira metodologia, dados linguísticos, funcionamento, mobile e regressões; registre decisões relevantes em `docs/historico-agentes.md`. Para alterações de interface, exercícios ou conteúdo que possam alterar dimensões visuais, envolva `qa_layout_hanzi` e aplique os critérios de [QA de layout](docs/qa-layout.md). Sobreposição que prejudique leitura ou interação impede a recomendação de publicação.
- Não publique nem faça push sem autorização aplicável. Para mudanças grandes, proponha primeiro uma aula piloto e preserve o funcionamento atual.
