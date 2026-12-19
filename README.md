# Portfolio de Luiz Felipe

Portfólio em React + Vite + TypeScript + Tailwind CSS, criado com uma direção visual escura, editorial e roxa.

## Rodar localmente

```bash
pnpm install
pnpm dev
```

## Gerar build de produção

```bash
pnpm build
```

A pasta final será `dist/`.

## Publicar na Vercel

1. Envie os arquivos deste projeto para a raiz do repositório GitHub.
2. Importe o repositório na Vercel.
3. Framework preset: **Vite**.
4. Build command: `pnpm build`.
5. Output directory: `dist`.

O arquivo `vercel.json` já inclui o redirecionamento necessário para que
as rotas internas do React Router funcionem ao abrir ou atualizar uma URL.

## Analytics gratuito de contatos

O portfólio registra eventos em um projeto gratuito do Supabase, sem depender dos Custom Events pagos da Vercel.

Eventos registrados:

- `contact_click`: WhatsApp, e-mail, agendamento, LinkedIn e Instagram.
- `cta_click`: CTAs principais da home.
- `project_open`: abertura de cases.

Cada evento salva apenas:

- tipo do evento;
- destino;
- área da página;
- rota atual;
- domínio de referência, quando existir;
- data e hora.

O tracking não grava nome, mensagem, e-mail do visitante ou outros dados pessoais enviados pelo usuário.

### 1. Criar a tabela no Supabase

Crie um projeto gratuito no Supabase e abra o **SQL Editor**. Execute o conteúdo de:

```text
supabase/portfolio_events.sql
```

A tabela usa Row Level Security: visitantes podem apenas inserir eventos. A chave pública não recebe permissão para ler, editar ou apagar os registros.

### 2. Configurar as variáveis

No Supabase, copie a **Project URL** e a **Publishable key**.

Localmente, crie `.env.local` a partir de `.env.example`:

```env
VITE_SUPABASE_URL=https://SEU-PROJETO.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_SUA_CHAVE_PUBLICA
```

Na Vercel, adicione as mesmas duas variáveis em **Project Settings > Environment Variables** e faça um novo deploy.

### 3. Ver os cliques

Os registros aparecem na tabela `portfolio_events` dentro do Supabase.

Consultas prontas para analisar contatos, cases e eventos dos últimos 30 dias estão em:

```text
supabase/analytics_queries.sql
```

## Conteúdo

Os cases ficam em:

`src/data/portfolio.ts`

Você pode editar título, resumo, tags, conteúdo e ordem sem mexer na estrutura das páginas.

## Contatos usados

- E-mail: `luiz.felipesantos11@gmail.com`
- LinkedIn: `https://www.linkedin.com/in/luiz-felipe-me/`
- Instagram: `https://www.instagram.com/luiz.felipedesign`

## Observação

Alguns cases estão sinalizados como NDA e foram escritos de forma intencionalmente genérica para evitar expor detalhes internos.

## Visitantes únicos

No Supabase, abra `portfolio_visitantes` para ver hoje, ontem, 7 e 30 dias. A consulta
`portfolio_visitantes_por_dia` mostra cada dia com registros. O fuso é o de São Paulo.
Cada período inclui o dia atual, exceto ontem. Um mesmo navegador conta uma vez no período,
mesmo que volte em vários dias. Os dados começam com a publicação do contador.

O contador usa a autorização de análise de navegação. A função `record_portfolio_visit`
recebe apenas um UUID aleatório salvo no navegador. A tabela privada retém uma linha por
navegador por dia. Recusar remove o identificador local. Limpar o armazenamento, trocar
de aparelho ou usar outro navegador pode gerar uma nova contagem. A chave do site não
permite ler o histórico. Os cliques e pedidos de orçamento continuam separados.

Para excluir este navegador do contador de visitantes, abra a página com
`?ignorar_visitas=1` uma vez. Para voltar a contar, use `?ignorar_visitas=0`.
A preferência vale para o mesmo navegador e domínio. Não afeta a medição de cliques.

Esquema do contador em `supabase/portfolio_visitantes.sql`. Execute uma vez em um banco
novo. Teste o cliente com `node --test tests/visitors.test.mjs` em Node 24.
