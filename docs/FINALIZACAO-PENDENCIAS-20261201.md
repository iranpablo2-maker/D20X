# Pendências de publicação, histórico e proteção de dados — 01/12/2026

## Cloudflare Pages
- Conferir no painel Workers & Pages, projeto D20X, se a implantação de produção usa a branch main e o commit esperado. Abrir /deploy-check.json (identificador estático 2026-12-01-compliance-check-1). O marcador não confirma isoladamente a versão do Firebase.
- Inventariar implantações de produção e preview anteriores, verificar os arquivos e remover somente as versões afetadas, depois de confirmar a versão atual. Não excluir o projeto nem a implantação ativa.
- A captura do painel fornecida pelo responsável confirmou a implantação de produção bem-sucedida do commit 358a93a na branch main. O acesso externo direto não foi possível e as implantações antigas não foram removidas nesta sessão.

## GitHub
- A imagem anteriormente identificada em assets/ameacas/sobrevivendo-ao-horror/amigo-imaginario.png não foi localizada nas pontas das cinco branches consultadas, mas foi confirmada no commit histórico 1325f1e53fa7c582f5e50c5ab00864b6604c4ad1 em revisão anterior. Isso não é uma auditoria de todas as imagens.
- Antes de reescrever o histórico, obter cópia privada autorizada, inventariar objetos e caminhos afetados em todas as refs, preservar o estado atual das branches legítimas e comparar árvores antes/depois. Não usar exclusão genérica de imagens, pois há recursos originais e o selo permitido.
- A auditoria somente leitura no GitHub Actions registrou 7 objetos candidatos de livros/arquivos compactados, 218 objetos de imagens no diretório de ameaças e 2 objetos associados ao caminho histórico conhecido (https://github.com/iranpablo2-maker/D20X/actions/runs/46697426798). São candidatos, não infrações confirmadas. A reescrita deve ser realizada com acesso Git completo, verificando refs, tags, PRs e cópias públicas. A sessão atual não dispõe desse acesso. Nenhuma branch ou commit foi excluído.

## Privacidade
- Os testes de regras do Firestore usam contas fictícias e projeto demo-d20x-privacy, com emulador local. Com Node 22+ e Java compatível com o emulador, executar `npm install --prefix tests/privacy` e `npm test --prefix tests/privacy` na raiz. Os testes foram executados no GitHub Actions em 01/12/2026: 5 aprovados, 0 falhas, em emulador local com dados fictícios. Execução: https://github.com/iranpablo2-maker/D20X/actions/runs/46618320621 . Não comprova as regras implantadas em produção.
- Depois dos testes, revisar as regras atualmente implantadas no projeto Firebase correto; publicar somente após validar os fluxos de campanha, importação, compartilhamento e isolamento de dados. Não excluir dados reais durante testes.
- O responsável deve definir um canal institucional privado de atendimento, confirmar identidade do controlador e responsabilidades, bases legais por finalidade, retenção, transferências, medidas de proteção de menores e processo de exclusão. Não publicar contato pessoal sem autorização nem inventar dados.
- Referências: https://www.gov.br/anpd/pt-br/assuntos/titular-de-dados/direito-dos-titulares e https://developers.cloudflare.com/pages/configuration/git-integration/.

## Resultado da limpeza direcionada
- Execução manual pelo responsável, concluída com sucesso: https://github.com/iranpablo2-maker/D20X/actions/runs/46702951664 . Foram processados 2.899 commits e atualizadas cinco branches. A comparação das árvores de arquivos antes/depois foi idêntica. A branch main passou para b829dfb15aa27168b69a6a0c7bd7bb5486eacfa2.
- A retirada abrange quatro caminhos definidos, não todos os candidatos do inventário. Referências antigas de PR, caches, forks, outros objetos e implantações externas continuam sujeitos à revisão. Não se afirma eliminação integral.
- A conexão administrativa com Cloudflare e Firebase ainda não está disponível nesta sessão. O teste em emulador não comprova a configuração de produção.

## Estado
As três pendências permanecem abertas até validação efetiva. Não constitui certificação jurídica. Não foram modificados os catálogos, as fichas, as campanhas ou as automações.
