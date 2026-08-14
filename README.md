# WeMakeApps

Site estático de <https://www.wemakeapps.pt/>.

## Versões de CSS e JavaScript

Os parâmetros `?v=` dos ficheiros CSS e JavaScript são derivados automaticamente
do conteúdo de cada ficheiro. Assim, uma alteração ao conteúdo produz uma versão
nova e força o browser a descarregar o recurso atualizado.

O hook de pre-commit executa `scripts/version-assets.py` sempre que um CSS ou JS é
incluído num commit e adiciona ao commit os HTML atualizados. Para ativar os hooks
nesta cópia do repositório:

```sh
git config core.hooksPath .githooks
```

Também é possível executar a atualização manualmente:

```sh
python3 scripts/version-assets.py
```
