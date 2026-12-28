# Liber Usualis digital

Um Liber Usualis interativo no navegador, a partir do
[jgabc (Chant Tools)](https://github.com/bbloomf/jgabc) e de todos os
arquivos GABC do [GregoBase](https://gregobase.net/) (open data, CC0).

- **Partes do livro**: Kyriale, Próprio do Tempo, Próprio dos Santos e
  Comum, hinos e cantos adicionais em português, tons de salmo.
- **Todos os cantos**: 20.587 cantos do GregoBase com GABC local,
  buscáveis por incipit e uso litúrgico, com partitura em notação
  quadrada (exsurge) e download do `.gabc` — do acervo local ou direto
  da API do GregoBase.
- **Catálogo em português**: 253 cantos em 23 seções.

## Rodar localmente

```sh
python3 tools/sync-gregobase.py   # baixa todos os GABC do GregoBase (~200 MB em disco)
python3 -m http.server 8000
# http://127.0.0.1:8000/liber.html
```

Detalhes, estrutura do livro, números e próximos passos: [LIBER.md](LIBER.md).
