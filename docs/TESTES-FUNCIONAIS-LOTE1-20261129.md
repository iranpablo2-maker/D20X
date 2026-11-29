# Testes funcionais — lote 1

Base: 0f8872bb0c3542634bd4b22c2fd6885b61974c78.

## Rolador

Testado o interpretador real, extraído do módulo d20x-roll-popup.js, com execução JavaScript isolada. Antes das correções: 569 de 574 expressões de teste/dano com notação de dados passaram; cinco falharam. Depois: 574 de 574 aceitas pelo parser, sem alteração dos dados de origem.

| Módulo | Expressões aceitas |
|---|---:|
| d20x-ameacas-complemento.js | 180 |
| d20x-arquivos-ameacas-faltantes.js | 52 |
| d20x-ameacas-julho.js | 49 |
| d20x-ameacas-setembro.js | 40 |
| d20x-ameacas-livro-basico.js | 55 |
| d20x-ameacas-basico-completo.js | 70 |
| d20x-sah-ameacas-faltantes.js | 64 |
| d20x-ameacas-realidade-basico.js | 64 |
| Total | 574 |

Corrigido suporte a d3, conjunção de dano combinado com tipo de dano explícito, sinal de menos tipográfico e múltiplos modificadores adjacentes. Alternativas ambíguas permanecem rejeitadas. O botão da ficha usa o parser real e diferencia explicitamente teste de dano. Oito casos positivos, seis negativos e seis testes de cálculo com aleatoriedade determinística e DOM simulado passaram, incluindo seleção maior/menor, crítico e soma de dados de dano.

## Inventário

Corrigida a inconsistência da estrutura enviada à validação final: o campo tier precisa estar em nexInfo e a categoria do item deve ser informada tanto na prévia quanto na inclusão. Doze verificações passaram, usando as funções reais de carga extraídas do index.html com dependências de bônus simuladas e verificações estruturais: capacidade, patente, carga zero, carga cheia, limites de categoria, modo mundano, mochila, 40 registros com categoria/espaços e formato da chamada do catálogo. Não foram simuladas todas as combinações de poderes, nem a interface.

Os 83 registros de referência bibliográfica mantêm arrays de páginas com números positivos ou vazios quando não localizados. Oito módulos de ameaças e catálogo de equipamentos passaram na compilação sintática isolada. Atualizado cache nas páginas de ameaças e no index.html, inclusive do cadastro dos seis equipamentos.

## Limitações

Aceitação de expressões pelo parser não significa fidelidade à publicação, nem comprova a execução de cada botão em navegador. Não houve teste ponta a ponta no navegador, login, sincronização multiplayer, dispositivos móveis, automatizações individuais de habilidades ou confirmação do deploy Cloudflare. A revisão dos 79 resumos ainda sem parâmetros conferidos permanece pendente. Próxima etapa: testes da ficha principal, combate, habilidades e integração com Tabletop; continuar a conferência das mecânicas e referências sem reproduzir textos das publicações.

Commits principais: a7c1d80140236d78e81aa589370ee66aadf2df96, f2a3ec905eddab8be8df8bdf4f3da2dbf18364d7, ba9dea520e735c2af46c43e4ed6f1fe0c326f569, ceb4aeff6a21123d9137910bd0ef2948267474c6, 655f0d697a253a78a308d2c134b16c10785c8baa.
