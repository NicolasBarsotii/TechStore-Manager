# TechStore Manager | Estudo de caso

**WibeIT Development — Projeto 02**  
Categoria: desenvolvimento de sistemas · Segmento: varejo de eletrônicos · Natureza: projeto demonstrativo

## Contexto

A TechStore é uma loja fictícia de eletrônicos em São Paulo. No cenário proposto, a gestão de produtos, estoque e vendas era realizada em planilhas e registros manuais, dificultando a consulta de saldos, a visão financeira e a análise de desempenho.

## Desafio

Desenvolver uma solução simples e intuitiva que centralizasse as rotinas comerciais, reduzisse a necessidade de registros duplicados e demonstrasse como regras de negócio podem integrar a operação de uma pequena empresa.

## Solução desenvolvida

O TechStore Manager reúne catálogo de produtos, estoque, vendas e relatórios em uma interface corporativa. O dashboard apresenta indicadores derivados dos registros. As movimentações de estoque mantêm histórico e as vendas atualizam os saldos automaticamente, com validações que impedem operações acima da quantidade disponível. Relatórios com filtros e exportação CSV permitem analisar os dados e consultá-los em planilhas. A página de configurações complementa a experiência com backup e restauração.

## Diferenciais técnicos

- Estado compartilhado por Context API e persistência local.
- Regras de negócio separadas dos componentes visuais.
- Gravação conjunta de venda, baixa de estoque e histórico, sem publicar alterações parciais na interface.
- Cálculos monetários em centavos inteiros e registro dos preços históricos das vendas.
- Interface responsiva, componentes reutilizáveis, feedback de operações e recursos de acessibilidade.
- Suíte automatizada de regressão e integração das regras de negócio, com 69 testes aprovados na release.

## Resultado demonstrativo

A solução implementa os cinco módulos previstos e uma página complementar de configurações. Em uma base fictícia recém-criada, cinco vendas do mês geram R$ 7.618,30 de faturamento demonstrativo, com saldos e históricos coerentes. Esses valores ilustram a funcionalidade, não resultados de um cliente real. Não foram realizadas medições de economia de tempo, aumento de faturamento ou satisfação de usuários.

## Escopo e evolução futura

A aplicação utiliza React, JavaScript, CSS, Recharts e LocalStorage. É um protótipo de portfólio, sem autenticação, backend, pagamentos reais, emissão fiscal ou operação multiusuário. Uma implantação comercial exigiria API, banco transacional, autenticação, autorização, backups de servidor e testes de segurança, acessibilidade e integração.

## Texto comercial para o portfólio

**TechStore Manager — Gestão comercial integrada**

Desenvolvemos um sistema demonstrativo de gestão comercial para uma loja fictícia de eletrônicos, integrando cadastro de produtos, controle de estoque, registro de vendas e indicadores de desempenho. A solução combina uma interface intuitiva com regras de negócio que conectam as operações comerciais e administrativas, oferecendo uma visão centralizada das informações e relatórios exportáveis.

**Tecnologias:** React, JavaScript, Vite, CSS, Context API, Recharts e LocalStorage.

**Chamada para ação sugerida:** Conheça a demonstração do TechStore Manager e veja como a WibeIT pode desenvolver soluções digitais alinhadas aos processos da sua empresa.

Antes da publicação, inserir a URL real da demonstração e capturas de tela obtidas após homologação. Não apresentar maquetes como capturas nem inventar depoimentos ou métricas comerciais.
