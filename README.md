# BLUE STAR ERP — MVP online

## O que esta versão já faz
- Login por email e palavra-passe via Supabase Auth.
- Dados persistentes na base PostgreSQL Supabase.
- Cadastro e consulta de clientes.
- Registo e consulta de vendas/serviços.
- Registo e consulta de despesas.
- Resumo de vendas, despesas e diferença líquida.
- Interface adaptada a computador e telemóvel.

## O que ainda NÃO está incluído
Encomendas e fluxo de produção, stock, fornecedores, salários, gestão de utilizadores/perfis dentro da aplicação, relatórios fiscais moçambicanos, emissão fiscal, backups automatizados e reconciliação bancária. Esta versão não deve ser usada como substituto da contabilidade oficial nem para apuramento fiscal sem validação profissional.

## 1. Criar a base de dados
1. Criar uma conta/projecto em https://supabase.com.
2. No painel do projecto, abrir SQL Editor.
3. Executar todo o conteúdo de `supabase/schema.sql`.
4. Em Project Settings / API, copiar o Project URL e a chave publicável (publishable key; em projectos antigos pode aparecer como anon key).
5. Nunca colocar a `secret key` ou `service_role` no navegador.

Documentação: https://supabase.com/docs/reference/javascript/installing e https://supabase.com/docs/guides/database/postgres/row-level-security

## 2. Criar o primeiro utilizador
1. No Supabase, abrir Authentication / Users.
2. Adicionar o utilizador administrador com o email e palavra-passe escolhidos.
3. Confirmar que o email está validado/confirmado no painel.
4. Utilizar essas credenciais no BLUE STAR ERP.

Para criar outros utilizadores, adicioná-los em Authentication / Users no painel Supabase. Todos os utilizadores autenticados deste MVP têm acesso de leitura e escrita aos três módulos de dados. Perfis e permissões diferenciadas ainda serão implementados.

## 3. Executar localmente
Abrir `index.html` num navegador moderno. Na primeira abertura, inserir Project URL e publishable key. A configuração fica guardada apenas nesse navegador.

Para testes locais, pode também servir a pasta com um servidor estático, por exemplo:
`python -m http.server 8000`
e abrir `http://localhost:8000`.

## 4. Publicar na internet
Pode publicar os ficheiros `index.html`, `style.css`, `app.js` numa plataforma de alojamento estático, por exemplo Vercel, ou num repositório Git ligado ao serviço. Depois abrir o endereço publicado e configurar o URL/chave pública do Supabase no ecrã inicial.

Guia oficial: https://vercel.com/docs/deployments

## Segurança e operação
- A base de dados está protegida por RLS e exige utilizador autenticado.
- Este MVP assume uma única empresa: qualquer utilizador autenticado no projecto pode gerir os registos. Convide apenas funcionários autorizados.
- Use palavra-passe forte e não partilhe contas.
- Configure e teste backups no painel Supabase antes de inserir dados críticos.
- Não introduza dados pessoais excessivos nem dados fiscais sensíveis até a política de acesso e cópias de segurança ser revista.
- Faça primeiro testes com dados fictícios.
