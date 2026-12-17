# TechStore Manager

**WibeIT Development · Projeto 02 · v1.0.0**

Sistema demonstrativo de gestão comercial para uma loja fictícia de eletrônicos. Centraliza o catálogo, o controle de estoque, as vendas e os indicadores gerenciais em uma interface responsiva em português.

> Projeto de portfólio. A TechStore é fictícia. Não há autenticação, backend, emissão fiscal, integração bancária ou processamento real de pagamentos. Utilize somente dados de demonstração.

## Visão geral

| Módulo | Funcionalidades |
| --- | --- |
| Dashboard | Faturamento do mês, vendas, produtos cadastrados, alertas de estoque, gráfico diário, ranking e últimas transações |
| Produtos | Cadastro, edição, pesquisa por nome/código, filtro por categoria e exclusão protegida pelo histórico |
| Estoque | Entradas, saídas, consulta de saldo, alertas, histórico e filtros |
| Vendas | Carrinho, quantidades, subtotais, pagamento, confirmação, baixa automática e histórico detalhado |
| Relatórios | Períodos personalizados, comparação, gráficos, faturamento, ranking, pagamentos, estoque e oito exportações CSV |
| Configurações | Backup e restauração JSON, validação de integridade e recuperação de dados locais |

## Stack

React 19 · JavaScript (ES Modules) · Vite 6 · React Router DOM 7 · CSS · Lucide React · Recharts 2 · Context API · LocalStorage · Node.js Test Runner.

## Executar localmente

Pré-requisitos: Node.js 22.x (preferencialmente a versão de manutenção mais recente da linha 22), npm e acesso ao registro npm para instalar dependências.

```bash
npm install
npm run dev
```

Abra o endereço informado no terminal (normalmente `http://localhost:5173`). Se já utiliza uma versão anterior, preserve a mesma origem do navegador para acessar os dados existentes.

```bash
npm test        # testes automatizados
npm run build   # saída de produção em dist/
npm run preview # teste local da compilação
npm run check   # testes + compilação
```

O pacote contém intervalos de versões das dependências originais. A geração de `package-lock.json` depende da instalação bem-sucedida; após a primeira instalação, versione o lockfile e utilize `npm ci` nas próximas instalações reproduzíveis.

## Demonstração

Ao abrir a aplicação pela primeira vez em uma origem sem dados, são gerados quatro produtos, oito vendas fictícias (cinco no mês corrente e três no intervalo comparativo imediatamente anterior) e onze movimentações. Os saldos iniciais já refletem todas as baixas. Os dados são salvos localmente na primeira abertura, não recriados a cada visita. A data segue o calendário local do navegador. Em dias iniciais do mês, várias vendas demonstrativas podem ocorrer no mesmo dia.

Roteiro sugerido:

1. Consulte o faturamento, ranking e alertas no Dashboard.
2. Cadastre um produto de teste em Produtos.
3. Registre uma entrada de mercadoria em Estoque.
4. Adicione produtos ao carrinho em Vendas e confirme com pagamento simulado.
5. Confira os novos saldos, movimentações e indicadores financeiros.
6. Selecione um período em Relatórios e exporte um CSV.
7. Exporte um backup em Configurações e verifique a prévia de restauração.

## Arquitetura

```text
src/
  components/   # elementos reutilizáveis: modais, tabelas, indicadores, toast
  contexts/     # estado global e persistência das operações
  data/         # base demonstrativa dinâmica e fixtures legadas
  hooks/        # acesso ao estado compartilhado
  layouts/      # estrutura e navegação
  pages/        # seis páginas operacionais
  services/     # leitura e gravação no navegador
  styles/       # tokens e estilos compartilhados
  utils/        # regras de produtos, estoque, vendas, relatórios e backup
public/         # favicon
tests/         # testes unitários e integração das regras de negócio
docs/          # documentação, estudo de caso e checklist de publicação
```

**Fluxo de gravação:** interface → Context API → regra de negócio → validação → LocalStorage → atualização dos módulos. Vendas, saldos e movimentações são persistidos juntos em uma única gravação. Uma falha de validação ou persistência impede a publicação do novo estado. Isso não equivale às garantias transacionais de um banco de dados multiusuário.

### Regras principais

- Código de produto único; preço positivo com até duas casas decimais; quantidades inteiras não negativas.
- Produto com venda ou movimentação não pode ser excluído. O saldo não pode ser editado diretamente após o cadastro.
- Estoque baixo significa quantidade menor ou igual ao mínimo. Saídas acima do saldo são bloqueadas.
- Uma venda só é confirmada com carrinho válido e forma de pagamento selecionada; valores são calculados em centavos inteiros. Preços e identificação dos itens vendidos são preservados no histórico.
- A comparação financeira usa dois períodos de mesma duração. A posição de estoque é atual, não histórica. O valor potencial de estoque é calculado pelo preço de venda, não pelo custo ou lucro.
- CSV em UTF-8 com BOM, ponto e vírgula, vírgula decimal e proteção de campos textuais contra fórmulas.
- Backup JSON versionado, limite de importação de 10 MB, validação de relacionamentos e confirmação antes de substituir os registros.

## Dados e compatibilidade

Chave LocalStorage: `techstore-manager:v1`. Formato de backup: `techstore-manager`, `schemaVersion: 1`.

A v1.0.0 conserva os registros válidos das versões anteriores, inclusive vendas legadas datadas em dezembro de 2026. Essas vendas não são reprocessadas. A nova base dinâmica é utilizada somente quando a chave não existe. Ao editar um produto de uma venda legada, os rótulos ainda ausentes são preservados com as informações disponíveis antes da edição; isso não reconstrói alterações históricas anteriores.

O armazenamento é específico do protocolo, host, porta, navegador e perfil. O site publicado não acessa os dados do localhost: use a exportação e restauração JSON se desejar transferir dados **fictícios**. Não limpe os dados do navegador sem backup. Evite múltiplas abas gravando ao mesmo tempo; a detecção de alterações externas é uma proteção de melhor esforço, não um bloqueio transacional.

## Deploy na Vercel

O repositório inclui `vercel.json` para Vite e roteamento SPA. Importe o projeto na Vercel após enviar os arquivos ao GitHub. Selecione Vite, Node.js 22.x, `npm install` (ou `npm ci` após versionar o lockfile), `npm run build` e diretório `dist`. Não são necessárias variáveis de ambiente ou credenciais para a aplicação.

Consulte [o guia de publicação](docs/DEPLOY.md). O deploy não foi realizado nesta entrega; não há URL pública configurada.

## Qualidade e testes

A suíte contém 69 testes automatizados, incluindo os 61 cenários da v0.6.0 e oito testes adicionais de release. A execução foi concluída com sucesso em Node.js 22.16.0. Consulte [a validação da release](docs/VALIDACAO.md) para resultados e pendências. A instalação de dependências não foi concluída por falha de DNS no npm; o build real e os testes no navegador continuam necessários antes da publicação.

## Documentação

- [Estudo de caso para o portfólio](docs/ESTUDO-DE-CASO.md)
- [Guia de deploy e publicação](docs/DEPLOY.md)
- [Checklist e validação da release](docs/VALIDACAO.md)
- [Histórico de versões](CHANGELOG.md)

## Créditos e escopo

Projeto conceitual da **WibeIT Development** para demonstrar a criação de sistemas empresariais. A identidade TechStore Manager é fictícia. Não são apresentados resultados comerciais de clientes reais. Nenhuma licença de distribuição foi definida nesta entrega; estabeleça a licença apropriada antes de disponibilizar o código publicamente.
