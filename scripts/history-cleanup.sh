#!/usr/bin/env bash
set -euo pipefail
# Somente caminhos com retirada já registrada. Nenhum padrão abrangente.
paths=(
  'NEX_20_imagens_organizadas.zip'
  'NEX_Fevereiro_Formas_10_Fotos.zip'
  'NEX_Arquivos_Secretos_39_Fotos.zip'
  'assets/ameacas/sobrevivendo-ao-horror/amigo-imaginario.png'
)
: "${RUNNER_TEMP:?}" "${GITHUB_REPOSITORY:?}" "${GH_TOKEN:?}"
remote="https://github.com/${GITHUB_REPOSITORY}.git"
gh auth setup-git
work="$(mktemp -d "$RUNNER_TEMP/d20x-clean.XXXXXX")"
trap 'rm -rf -- "$work"' EXIT
git clone --mirror "$remote" "$work/repo.git"
cd "$work/repo.git"
# Não altere tags sem análise própria.
if [[ -n "$(git for-each-ref refs/tags)" ]]; then
  echo 'Há tags; interrompendo para revisão individual.' >&2
  exit 1
fi
git for-each-ref --format='%(refname) %(objectname)' refs/heads > "$work/before"
test -s "$work/before"
while read -r ref sha; do
  for path in "${paths[@]}"; do
    if git cat-file -e "$sha:$path" 2>/dev/null; then
      echo "Arquivo candidato presente no estado atual de $ref; operação interrompida." >&2
      exit 1
    fi
  done
  printf '%s %s\n' "$ref" "$(git rev-parse "$sha^{tree}")"
done < "$work/before" > "$work/trees-before"
args=()
for path in "${paths[@]}"; do args+=(--path "$path"); done
git filter-repo --force --invert-paths "${args[@]}"
git for-each-ref --format='%(refname)' refs/heads | while read -r ref; do
  printf '%s %s\n' "$ref" "$(git rev-parse "$ref^{tree}")"
done > "$work/trees-after"
diff -u "$work/trees-before" "$work/trees-after"
# Confirmar que os quatro caminhos desapareceram dos commits alcançáveis pelas branches.
for path in "${paths[@]}"; do
  if [[ -n "$(git log --branches --format=%H -- "$path")" ]]; then
    echo 'Caminho ainda presente no histórico das branches.' >&2
    exit 1
  fi
done
echo 'Verificação: todas as árvores atuais permanecem idênticas; quatro caminhos removidos na simulação.'
if [[ "${APPLY:-false}" != true ]]; then
  echo 'SIMULAÇÃO: nenhum envio ao GitHub.'
  exit 0
fi
# Rejeitar qualquer alteração concorrente; usar leases explícitos e envio atômico.
git ls-remote --heads "$remote" | awk '{print $2" "$1}' | sort > "$work/remote-now"
sort "$work/before" > "$work/before-sorted"
diff -u "$work/before-sorted" "$work/remote-now"
leases=()
specs=()
while read -r ref sha; do
  leases+=("--force-with-lease=$ref:$sha")
  specs+=("$ref:$ref")
done < "$work/before"
git push --atomic "${leases[@]}" "$remote" "${specs[@]}"
echo 'Branches atualizadas. Referências de PR, caches, forks e implantações antigas exigem revisão separada.'
