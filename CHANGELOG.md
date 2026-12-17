# Changelog — TechStore Manager

As versões abaixo registram a evolução do protótipo. A v1.0.0 é a candidata final de portfólio, pendente de homologação visual e publicação.

## [1.0.0]
- Configuração Vercel e fallback de rotas SPA, cabeçalhos HTTP básicos, favicon SVG e metadados sociais.
- Nova base demonstrativa com datas relativas à primeira abertura, vendas e movimentações consistentes; preservação do formato de armazenamento e dos registros existentes.
- Persistência inicial da base e verificação do estado do armazenamento antes de restaurar, inclusive no modo de recuperação.
- Preservação de rótulos de produtos em vendas legadas antes de edição do catálogo.
- README, estudo de caso, guia de deploy e checklist de homologação.
- Oito novos testes, total de 69; dependências e build pendentes de validação devido a falha DNS.

## [0.6.0]
- Refinamento visual, acessibilidade, responsividade, tokens CSS e componentes compartilhados.
- Toasts, configurações, backup/restauração JSON e validação de integridade.
- Detecção de alterações externas no armazenamento e recuperação de dados inválidos.
- 61 testes.

## [0.5.0]
- Relatórios por período, comparação, gráficos, ranking, análise por pagamento e estoque atual.
- Oito exportações CSV em formato brasileiro, com tratamento de caracteres e fórmulas.
- 43 testes.

## [0.4.0]
- Carrinho, formas de pagamento simuladas, histórico e detalhes de vendas.
- Baixa automática de estoque, movimentações vinculadas, precisão monetária e indicadores mensais.
- 27 testes.

## [0.3.0]
- Entradas e saídas de estoque, validações de saldo, motivos, histórico e filtros.
- Persistência conjunta do saldo e das movimentações.
- 14 testes.

## [0.2.0]
- Cadastro, edição, exclusão protegida, pesquisa e filtros de produtos.
- Context API e LocalStorage compartilhados com o dashboard.
- 4 testes.

## [0.1.0]
- Estrutura React + Vite, identidade corporativa, menu lateral, rotas e dashboard demonstrativo.
