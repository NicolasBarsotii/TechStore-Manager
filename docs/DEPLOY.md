# Publicação na Vercel

## 1. Homologação local

Use Node.js 22.x. No diretório que contém `package.json`:

```bash
npm install
npm test
npm run build
npm run preview
```

Valide o checklist em `VALIDACAO.md`. Versione o `package-lock.json` gerado por `npm install`. Não publique `node_modules`, `dist`, backups pessoais, credenciais ou `.vercel/`.

## 2. GitHub

Crie um repositório vazio em sua conta ou organização WibeIT, com a visibilidade desejada. Defina a licença antes de torná-lo público.

```bash
git init
git add .
git commit -m "release: TechStore Manager v1.0.0"
git branch -M main
git remote add origin <URL_DO_REPOSITORIO>
git push -u origin main
```

Substitua `<URL_DO_REPOSITORIO>` pela URL real. Se já utiliza um repositório, faça um commit da atualização nele em vez de reinicializar o histórico. Crie a tag `v1.0.0` após validar a compilação e os fluxos essenciais.

## 3. Vercel

No painel da Vercel, importe o repositório do GitHub como novo projeto e confirme a equipe e o repositório corretos.

| Campo | Valor |
|---|---|
| Framework Preset | Vite |
| Root Directory | diretório com package.json e vercel.json |
| Node.js Version | 22.x |
| Install Command | npm install (ou npm ci com lockfile versionado) |
| Build Command | npm run build |
| Output Directory | dist |
| Environment Variables | nenhuma |

O arquivo `vercel.json` já inclui o fallback para `index.html`, de modo que o React Router possa resolver URLs internas quando o navegador acessa ou recarrega uma rota diretamente. Consulte a [documentação oficial de Vite na Vercel](https://vercel.com/docs/frameworks/frontend/vite).

Crie uma implantação de prévia e valide `/`, `/produtos`, `/estoque`, `/vendas`, `/relatorios` e `/configuracoes`, inclusive recarregando cada URL. Teste também uma rota inexistente (a aplicação deve exibir sua tela de página não encontrada), o favicon e os recursos CSS/JS. Confirme que todos os fluxos funcionam em uma origem nova com dados demonstrativos. Aplique a publicação de produção somente depois dessa validação.

## 4. Publicação comercial

Depois de confirmar a URL pública, adicione-a ao README, ao portfólio e, se desejado, às propriedades `og:url`, `og:image` (com uma imagem pública real) e ao elemento `link rel="canonical"` de `index.html`. Esses campos dependentes de domínio não foram preenchidos com URLs fictícias.

Faça capturas reais do Dashboard, Produtos, Estoque, Vendas e Relatórios em desktop e mobile. Use apenas dados de demonstração. A implantação local e a pública têm armazenamentos separados; para transferir dados fictícios, use backup/restauração JSON.
