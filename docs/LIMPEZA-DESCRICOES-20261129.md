# Limpeza de descrições redundantes — 29/11/2026

Base: 81acbf75b865692cbc2c3da85edf3a22092d239e.

- Removidos 37 valores de descrição redundantes dos registros de equipamento do Livro Básico v1.3 em `d20x-complementos-itens.js` e 23 valores redundantes de itens especiais de referência v1.2 em `d20x-itens-amaldicoados-basico.js`.
- Os 60 registros têm resumo canônico não vazio no resolvedor `d20x-descricoes-completas.js`, carregado antes do catálogo e editor no HTML principal. O resolvedor prioriza o resumo pelo nome, seção e fonte exata.
- Validação estática: JSON reprocessado, 37 e 23 registros mantidos; comparação dos campos não textuais confirmou igualdade. Nenhum campo de regras, estatística, fonte ou função foi alterado. Os campos vazios são preenchidos pelo resolvedor já existente. Não houve teste em navegador.
- A revisão anterior já registrava 181 entradas redundantes retiradas de outros mapas. Não somar como total de itens distintos.
- Árvore atual tinha 133 entradas e nenhum PDF/ZIP identificado. Isso não certifica a ausência de textos protegidos. Outros campos mistos, suplementos, imagens, permissões, histórico Git e caches permanecem por revisar. A limpeza não reescreve histórico nem comprova conformidade jurídica. Publicação Cloudflare não testada.
