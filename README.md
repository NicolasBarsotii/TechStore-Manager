# TechStore Manager

**Sistema de gestão comercial | WibeIT Development — Projeto 02**

O TechStore Manager é uma aplicação web desenvolvida para simular a gestão comercial de uma loja de eletrônicos. O sistema centraliza o cadastro de produtos, o controle de estoque, o registro de vendas e a análise de desempenho em uma interface intuitiva e responsiva.

Desenvolvido como projeto de portfólio da **WibeIT**, demonstra a aplicação de regras de negócio, arquitetura modular, gerenciamento de estado e integração entre processos empresariais.

**Versão:** 1.0.0 | **Tipo:** projeto demonstrativo | **Idioma:** português (Brasil)

## Demonstração online

[![Acessar demonstração](https://img.shields.io/badge/Demonstração-Acessar%20projeto-2563EB?style=for-the-badge&logo=vercel&logoColor=white)](https://techstore-manager.vercel.app/)

**Acesse o sistema:** [https://techstore-manager.vercel.app/](https://techstore-manager.vercel.app/)

Explore os módulos do TechStore Manager diretamente pelo navegador, sem precisar instalar o projeto.

## Funcionalidades

| Módulo | Recursos |
| --- | --- |
| Dashboard | Faturamento mensal, indicadores, gráficos, produtos mais vendidos e últimas vendas. |
| Produtos | Cadastro, edição, exclusão protegida, pesquisa por nome ou código e filtros por categoria. |
| Estoque | Entradas, saídas, alertas de estoque baixo e histórico de movimentações. |
| Vendas | Carrinho, cálculo de valores, formas de pagamento simuladas, histórico e baixa automática de estoque. |
| Relatórios | Filtros por período, comparativos financeiros, rankings, gráficos e oito opções de exportação CSV. |
| Configurações | Backup e restauração JSON com validação de integridade e confirmação. |

## Tecnologias utilizadas

- **React 19 e JavaScript:** interface e lógica da aplicação.
- **Vite 6:** ambiente de desenvolvimento e build.
- **CSS:** estilização e responsividade.
- **React Router DOM 7:** navegação entre módulos.
- **Context API e LocalStorage:** estado global e persistência local.
- **Recharts e Lucide React:** gráficos e ícones.
- **Node.js Test Runner:** testes automatizados.

## Diferenciais técnicos

- Componentes reutilizáveis e arquitetura modular.
- Validação de produtos, quantidades, preços e disponibilidade de estoque.
- Registro de vendas, baixas e movimentações em uma única gravação local.
- Cálculos monetários em centavos inteiros e preservação dos preços históricos.
- Notificações Toast, navegação por teclado e interface responsiva.
- Base de dados fictícia gerada automaticamente na primeira utilização.

## Como executar o projeto

**Pré-requisitos:** Node.js 22.x e npm.

Após clonar ou baixar o repositório, abra a pasta do projeto no terminal:

```bash
npm install
npm run dev
```

Acesse o endereço informado pelo Vite, normalmente `http://localhost:5173`.

### Testes e produção

```bash
npm test
npm run build
npm run preview
```

A suíte da versão 1.0.0 registrou **69 testes automatizados aprovados**. O build e a homologação visual ainda precisam ser confirmados após a instalação das dependências, que foi bloqueada por uma falha de DNS durante a validação da release.

## Estrutura do projeto

```text
src/
├── components/   # Componentes reutilizáveis
├── contexts/     # Estado global
├── data/         # Dados demonstrativos
├── hooks/        # Hooks personalizados
├── layouts/      # Estrutura da interface
├── pages/        # Módulos do sistema
├── services/     # Persistência local
├── styles/       # Estilos globais
└── utils/        # Regras de negócio
public/           # Recursos públicos
tests/           # Testes automatizados
docs/            # Documentação
```

## Deploy

**Endereço público:** [techstore-manager.vercel.app](https://techstore-manager.vercel.app/)

O projeto inclui configuração para publicação na **Vercel**, com suporte às rotas SPA do React Router. O comando de build é `npm run build` e o diretório de saída é `dist`. Não são necessárias variáveis de ambiente.

## Documentação

- [Histórico de versões](CHANGELOG.md)
- [Estudo de caso](docs/ESTUDO-DE-CASO.md)
- [Guia de deploy](docs/DEPLOY.md)
- [Relatório de validação](docs/VALIDACAO.md)

## Sobre o projeto

A TechStore é uma empresa fictícia. Os dados ficam armazenados no navegador por meio do LocalStorage. A aplicação não possui backend, autenticação, emissão fiscal ou processamento real de pagamentos, e não deve ser utilizada como ERP de produção.

---

**Desenvolvido pela WibeIT Development.**

Tecnologia aplicada à criação de soluções digitais para empresas.
