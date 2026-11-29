# Privacidade — etapa 2

- Removido o campo opcional de idade do perfil (não era uma verificação etária); o código descarta o campo em perfis locais e sincronizados durante uso posterior. Não elimina backups ou registros de contas inativas.
- Link de direitos e privacidade no perfil.
- Aviso de compartilhamento responsável antes da geração de links de Homebrew.
- Regras de leitura dos links: somente usuários autenticados; links inativos somente para o titular. O cliente aguarda o estado de autenticação e informa quando é necessário entrar.

## Publicação e testes necessários
- Publicar a versão de firestore.rules no projeto Firebase correto; o deploy de Pages não atualiza regras do Firestore.
- Testar conta A/conta B, link ativo/inativo, visitante sem login, restauração de sessão e sincronização de perfil com idade antiga em ambiente de teste.
- Não executar exclusões de dados reais sem solicitação e fluxo de autenticação apropriado.
- Ainda pendentes: identificação do controlador e canal privado, política de retenção, bases legais, fornecedores e transferência, exclusão de conta e de registros compartilhados, avaliação de proteção de menores e confirmação de autorização de catálogos. Não declarar conformidade integral.
