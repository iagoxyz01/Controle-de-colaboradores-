# Gestor de Colaboradores — LDMT 1

Protótipo estático de gestão dos colaboradores das unidades Aracaju e Itabaiana, desenvolvido com **HTML, CSS e JavaScript puros**, sem Node.js, React ou instalação de dependências.

## Abrir o site

Abra `index.html` em qualquer navegador, ou ative **GitHub Pages** para hospedagem.

**Como ativar o GitHub Pages:** entre em **Settings → Pages → Build and deployment → Deploy from a branch**, selecione a branch `main` e a pasta `/ (root)`, depois clique em **Save**. A URL esperada, caso a publicação seja autorizada, será `https://iagoxyz01.github.io/Controle-de-colaboradores-/`.

> **Atenção:** o repositório foi encontrado como **privado**. A disponibilidade do GitHub Pages em repositórios privados depende do plano da conta. Se for necessário torná-lo público, verifique antes com a empresa e **não publique dados pessoais reais de colaboradores**.

## Funcionalidades

- Indicadores com 75 colaboradores fictícios, divididos em duas unidades e quatro equipes.
- Distribuições por unidade, equipe, localidade e cargo.
- Pesquisa por nome, matrícula, sigla, cargo, localidade e equipe, inclusive termos separados por `; `.
- Filtros por unidade, equipe, cidade, cargo e situação.
- Tabela e cartões, ficha, cadastro, edição e transferência entre equipes.
- Revisão e confirmação antes de gravar, detecção de matrícula duplicada, inativação e exclusão.
- Histórico de alterações local.
- Importação e exportação de arquivos CSV compatíveis com Excel.

## Arquitetura e privacidade

O protótipo começa com dados fictícios para respeitar a privacidade. Informações inseridas pelo usuário ficam **apenas no localStorage do navegador**. Assim, não há sincronização entre dispositivos, login real, servidor, backups ou autorização de perfis corporativos.

O código é exclusivamente estático. Não publique dados de funcionários, CPF, telefones, e-mails pessoais ou informações administrativas confidenciais em repositórios públicos. Para uso real, implante autenticação, controle de acesso e armazenamento corporativo aprovado.

## Arquivos

- `index.html` — estrutura das telas
- `style.css` — layout responsivo
- `app.js` — painel, filtros, cadastro, auditoria e CSV

## Observação sobre importação

Para importar, exporte a planilha do Excel em CSV UTF-8 com campos como `nome;matricula;unidade;equipe;localidade;cargo;sigla;email_empresa`. Revise a prévia antes de confirmar. Registros com matrícula existente não são substituídos.
