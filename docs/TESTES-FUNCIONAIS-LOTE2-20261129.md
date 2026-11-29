# Testes funcionais — lote 2

Base da ficha: 6f0d6ae6b33a9a99ff6233fd6d4eda9b33cb8290 (blob). Correção: f753b93988d256bf8ca7eeb2065d1644f7845c20.

## Problemas corrigidos

- Histórico limitado a 40 registros: a comparação de comprimento não detectava novas rolagens quando o histórico estava cheio. Agora a ficha compara a identidade da entrada mais recente, preservando a execução do dano secundário e o registro do total.
- Ataque Especial: a validação da expressão cadastrada precede o consumo do bônus no caminho de ataques da ficha. Expressões inválidas não gastam o bônus preparado. O validador comum também rejeita contagens zero e valores fora dos limites existentes.

## Resultados

44 verificações isoladas aprovadas: 16 de aplicação, seleção, consumo e proteção do bônus do Ataque Especial (incluindo Luta, Pontaria e Guerreiro); 8 de validação de expressões; 4 de dano com histórico cheio e dano secundário; 5 de concessão e expiração de recursos temporários; 11 de ativação, custo, cancelamento, reembolso, NEX e PE insuficiente. Os testes executaram funções reais extraídas da ficha, com estado e dependências simuladas; não foram testes de navegador. Os cenários de recursos temporários não abrangem consumo intercalado, nem todos os poderes. A validação de combate não cobre todos os caminhos de itens equipados, nem todas as automatizações.

## Pendências

Testes de Defesa e demais habilidades, fluxos de itens equipados, rolagens integradas ao Tabletop, navegador e mobile, login e sincronização, implantação Cloudflare, conferência dos 79 efeitos e revisão de permissões autorais. Não foram alteradas descrições de material de terceiros neste lote.
