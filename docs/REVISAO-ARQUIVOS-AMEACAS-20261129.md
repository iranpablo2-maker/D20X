# Inventário estrutural das ameaças dos Arquivos Secretos

Base: 877e2c1dfb5747dfdc200cff3fffbf14de2bb53f. Conferência dos quatro módulos de dados em 29/11/2026, sem reprodução de descrições de terceiros.

| Módulo | Perfis | Efeitos com texto | Ações sem efeito textual |
| --- | ---: | ---: | ---: |
| d20x-ameacas-complemento.js (apenas Arquivos Secretos) | 49 | 127 | 58 |
| d20x-arquivos-ameacas-faltantes.js | 24 | 54 | 26 |
| d20x-ameacas-julho.js | 9 | 67 | 1 |
| d20x-ameacas-setembro.js | 8 | 47 | 20 |
| Total | 90 | 295 | 105 |

Os quatro conjuntos contêm 90 chaves distintas de origem e nome, sem duplicação entre módulos. Todos têm página de referência e dados essenciais de ficha ou indicação de variante. As 105 ações sem campo effect preenchido têm teste, dano ou descrição cadastrados; nenhum efeito adicional foi inferido. Não foram encontrados nomes vazios ou repetidos dentro de uma mesma lista de ações ou habilidades, nem habilidades sem effect. Dois perfis têm nome presente na lista de exclusão do catálogo; um deles é acessível como forma alternativa. Os 295 efeitos incluem 9 associados a esses dois perfis. Formas embutidas diretamente no HTML, fichas personalizadas e outros módulos não integram a contagem.

Correções realizadas: deduplicação dos registros de julho no catálogo e na ficha, por nome e origem, em conformidade com o filtro dos outros conjuntos; inclusão explícita dos módulos de julho e setembro na função hasCoreStats, com resolução por chave completa. Essa função auxiliar não possui chamada localizada no HTML atual, portanto a correção é preventiva. Nenhuma descrição ou estatística de jogo foi modificada.

Limitações: inventário estrutural, não revisão textual individual nem conferência com as publicações. Não estabelece autorização de redistribuição, fidelidade integral das mecânicas ou conformidade autoral. Testes de navegador, integrações e publicação no Cloudflare ainda não verificados. Próxima etapa: confirmar permissões e avaliar individualmente os 295 textos, substituindo material não autorizado por conteúdo próprio permitido ou referência bibliográfica, e verificar as formas alternativas e os seis itens com dados pendentes.
