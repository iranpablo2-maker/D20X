# Pendências de publicação, histórico e proteção de dados — 01/12/2026

## Cloudflare Pages
- Conferir no painel Workers & Pages, projeto D20X, se a implantação de produção usa a branch main e o commit esperado. Abrir /deploy-check.json (identificador estático 2026-12-01-compliance-check-1). O marcador não confirma isoladamente a versão do Firebase.
- Inventariar implantações de produção e preview anteriores, verificar os arquivos e remover somente as versões afetadas, depois de confirmar a versão atual. Não excluir o projeto nem a implantação ativa.
- O acesso externo ao domínio não foi possível nesta sessão. Não houve alteração no painel.

## GitHub
- A imagem anteriormente identificada em assets/ameacas/sobrevivendo-ao-horror/amigo-imaginario.png não foi localizada nas pontas das cinco branches consultadas, mas foi confirmada no commit histórico 1325f1e53fa7c582f5e50c5ab00864b6604c4ad1 em revisão anterior. Isso não é uma auditoria de todas as imagens.
- Antes de reescrever o histórico, obter cópia privada autorizada, inventariar objetos e caminhos afetados em todas as refs, preservar o estado atual das branches legítimas e comparar árvores antes/depois. Não usar exclusão genérica de imagens, pois há recursos originais e o selo permitido.
- A reescrita deve ser realizada com acesso Git completo, verificando refs, tags, PRs e cópias públicas. A sessão atual não dispõe desse acesso. Nenhuma branch ou commit foi excluído.

## Privacidade
- Os testes de regras do Firestore usam contas fictícias e projeto demo-d20x-privacy, com emulador local. Com Node 22+ e Java compatível com o emulador, executar `npm install --prefix tests/privacy` e `npm test --prefix tests/privacy` na raiz. Os testes não foram executados nesta sessão.
- Depois dos testes, revisar as regras atualmente implantadas no projeto Firebase correto; publicar somente após validar os fluxos de campanha, importação, compartilhamento e isolamento de dados. Não excluir dados reais durante testes.
- O responsável deve definir um canal institucional privado de atendimento, confirmar identidade do controlador e responsabilidades, bases legais por finalidade, retenção, transferências, medidas de proteção de menores e processo de exclusão. Não publicar contato pessoal sem autorização nem inventar dados.
- Referências: https://www.gov.br/anpd/pt-br/assuntos/titular-de-dados/direito-dos-titulares e https://developers.cloudflare.com/pages/configuration/git-integration/.

## Estado
As três pendências permanecem abertas até validação efetiva. Não constitui certificação jurídica. Não foram modificados os catálogos, as fichas, as campanhas ou as automações.
