# Validação da release v1.0.0

## Evidências automatizadas

Ambiente: Node.js 22.16.0, npm 10.9.2. Testes executados no fuso padrão do ambiente e com `TZ=America/Sao_Paulo`.

| Suíte | Aprovados |
|---|---:|
| Produtos | 4/4 |
| Estoque | 10/10 |
| Vendas | 13/13 |
| Relatórios | 16/16 |
| Backup e integridade | 18/18 |
| Release e base demonstrativa | 8/8 |
| **Total** | **69/69** |

Análise estática: 40 arquivos JS/JSX, incluindo os testes e a configuração Vite; 129 importações/exportações relativas resolvidas. Nenhum erro sintático encontrado pelo parser TypeScript. Isso não valida os exports de dependências externas nem substitui o build.

Limitação: `npm install` falhou com `EAI_AGAIN registry.npmjs.org`, e `npm run build` retornou `vite: not found` porque a instalação não foi concluída. Não foi possível gerar lockfile, verificar vulnerabilidades das dependências instaladas, executar testes de navegador, verificar o Excel ou homologar o deploy. A release de código está empacotada; publicação e homologação permanecem pendentes.

## Homologação antes da publicação

- [ ] Executar `npm install`, `npm test`, `npm run build` e `npm run preview`.
- [ ] Revisar as versões efetivamente instaladas e executar `npm audit` (avaliar os resultados antes de atualizar dependências).
- [ ] Abrir a aplicação em um navegador com armazenamento novo; verificar os oito registros de vendas e onze movimentações demonstrativos.
- [ ] Recarregar a página e conferir que a base não é gerada novamente.
- [ ] Testar atualização de uma origem com registros da v0.6.0; confirmar que os dados existentes permanecem.
- [ ] Cadastrar, editar, pesquisar, filtrar e excluir um produto sem histórico; testar bloqueio de código duplicado.
- [ ] Registrar entrada e saída, testar saldo insuficiente e proteção de exclusão.
- [ ] Registrar uma venda com dois produtos e confirmar faturamento, saldo e histórico; testar carrinho inválido.
- [ ] Conferir comparativos, rankings, filtros e exportar os oito relatórios; abrir CSV no Excel em português.
- [ ] Exportar backup, cancelar restauração, restaurar backup válido e rejeitar arquivo inválido.
- [ ] Testar alteração entre abas e recuperação de armazenamento inválido, sem perda silenciosa dos dados.
- [ ] Conferir navegação por teclado, foco, modais, contraste, leitores de tela e movimento reduzido.
- [ ] Conferir desktop, tablet e celular (por exemplo, 1440, 768 e 375 px de largura), console e rolagem.
- [ ] Na prévia Vercel, testar rotas diretas, recarregamentos, arquivos estáticos, favicon e rota inexistente.
- [ ] Capturar imagens reais para o portfólio, revisar texto comercial e inserir URL pública.

Não há certificação WCAG, auditoria de segurança ou homologação comercial nesta entrega. O sistema é uma demonstração local, não um ERP de produção.
