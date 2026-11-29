# Auditoria geral — D20X, 29/11/2026

Escopo: branch main, revisão do estado após 8a7f67f7784cf5d584830b216d7e92cc05d2fb02. Licença comunitária versão 1.0 de 28/06/2026 (https://ordemparanormal.com.br/licenca). A avaliação não constitui parecer jurídico. Conforme escopo solicitado, a questão de IA não foi avaliada; não se pode concluir conformidade integral.

## Evidências
- A árvore main examinada tinha 118 arquivos, nenhum PDF/ZIP/RAR/EPUB/7Z. Módulos de retratos/atlas examinados têm tamanho mínimo, sem comprovação de que todo histórico ou todas as imagens estejam livres de material protegido.
- Selo branco e aviso de conteúdo sensível presentes no menu e apresentação do sistema. Adicionado selo e aviso nas páginas independentes de ameaças; visual e proporção ainda precisam ser testados em telas reais.
- Páginas de campanhas receberam acesso à informação de privacidade. Atualizadas versões dos scripts de conta e compartilhamento para refletir mudanças anteriores. Adicionada revalidação das páginas legais e de ameaças.
- O HTML principal ainda carrega d20x-account-sync.js, que contém rotinas de Firestore e sincronização; comentários sobre salvamento exclusivamente local não comprovam operação exclusivamente local. É necessário verificar fluxos em execução.
- Regras de links de Homebrew atualizadas no repositório, publicação no Firebase não verificada.
- O arquivo de privacidade admite ausência de canal privado confirmado, identificação do controlador, retenção, bases legais e fluxo de eliminação remota validado. Não inventar contato nem realizar exclusões de dados de usuários sem procedimento autorizado.
- As referências dos suplementos, habilidades, rituais e equipamentos foram organizadas; a maior parte das descrições não foi comparada com originais. Os 61 textos narrativos separados de ameaças foram suspensos na árvore atual, mas campos mistos e histórico permanecem por revisar.

## Prioridades antes de declarar regularização
1. Publicar identificação do responsável e contato privado de atendimento; definir bases legais, retenção, direitos e proteção de crianças e adolescentes (LGPD e normas aplicáveis). Verificar fornecedores e restrição de compartilhamento de dados da licença. https://www.gov.br/anpd/pt-br/assuntos/titular-de-dados/direito-dos-titulares
2. Confirmar permissões de distribuição de catálogos, em especial conteúdo de suplementos exclusivos. Referência não concede licença. Separar regras e expressão protegida; suspender a distribuição pública de conteúdo protegido sem autorização/base suficiente. Lei 9.610/1998, arts. 8 e 29: https://www.planalto.gov.br/ccivil_03/leis/l9610.htm
3. Testar regras Firestore, fluxos de sessão, acesso entre contas, revogação de compartilhamento e procedimentos de exclusão, em ambiente de teste. Não declarar que os dados são apenas locais.
4. Conferir selo oficial, proporções, contraste, identidade gráfica, termos de terceiros e histórico integral. Conferir também a licença dos recursos de terceiros usados no código.
5. Testar a versão publicada, desktop e mobile, fichas, automações e Tabletop. O acesso externo ao domínio pelo verificador não foi possível nesta sessão. Nenhuma configuração de Firebase/Cloudflare foi alterada.

Conclusão: estrutura de VTT compatível com categoria de conteúdo gratuita prevista na licença; conformidade jurídica não comprovada. Não publicar como projeto autorizado ou aprovado pelos titulares.
