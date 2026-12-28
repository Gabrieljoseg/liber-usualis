# Liber Usualis digital

Versão interativa e aprimorada do Liber Usualis, construída a partir de um
clone limpo do [jgabc / Chant Tools](https://github.com/bbloomf/jgabc)
(upstream 1.19.5) e de **todos os arquivos GABC do GregoBase**.

> Nota sobre o GitHub: o GitHub permite só um fork por conta e já existe
> `Gabrieljoseg/jgabc`. Este projeto nasceu local, pronto para virar um
> repositório novo (ex.: `liber-usualis`) com `upstream` apontando para
> `bbloomf/jgabc`; nenhum push foi feito.

## Como rodar

```sh
python3 -m http.server 8000
# abrir http://127.0.0.1:8000/liber.html
```

## Sincronizar todos os cantos do GregoBase

```sh
python3 tools/sync-gregobase.py          # usa cache se já baixou
python3 tools/sync-gregobase.py --force  # baixa os dumps noturnos de novo
python3 tools/complete-catalogue.py      # religa o catálogo em português
```

O sincronizador usa o open data oficial de
<https://gregobase.net/downloads/> (transcrições em domínio público, CC0):
o JSON com todos os registros e o ZIP com todos os `.gabc` por fonte.
Resultado em `data/gregobase/`:

| | |
|---|---|
| Cantos no dump (2026-12-27) | 20.994 |
| Cantos com arquivo GABC local (`by-id/<id>.gabc`) | **20.587** |
| Arquivos `.gabc` por fonte (`by-source/`, com repetições entre livros) | **24.485** |
| Cantos da fonte *The Liber Usualis* 1961 no índice | 2.672 (2.655 com arquivo) |
| Arquivos na pasta da fonte Liber Usualis | 2.820 |

Os dumps e os `.gabc` baixados (~200 MB) ficam fora do git
(`.gitignore`); no repositório ficam o código, `data/gregobase/index.json`,
`data/gregobase/manifest.json` e o script que reproduz o download completo.
Na interface, cada canto aberto tem **Baixar .gabc** (arquivo local) e
**Baixar do GregoBase** (API oficial `gregobase.net/api/chants/<id>/gabc`,
com CORS liberado; cantos em vários elementos são remontados).

## O livro e como ele mapeia para o app

Fonte estudada: *The Liber Usualis with Introduction and Rubrics in
English* (Solesmes/Desclée, 1961), cópia pública do Internet Archive
(item `TheLiberUsualis1961`, 2.340 páginas; PDF guardado fora do
repositório, em `../liber-usualis-fontes/`). Estrutura do livro
(páginas impressas) → onde vive no app:

| Parte do Liber Usualis | No app |
|---|---|
| Ordinary of the Mass (p. 1), Prefácios (p. 8) | Propers Tool / busca GregoBase (`pr`) |
| Ordinary Chants of the Mass = Kyriale (p. 11) | cartão Kyriale → GregoBase uso `ky`; ordinário no Propers |
| Ordinary Chants of the Office, tons de salmo (p. 111) | Psalm Tone Tool |
| Proper of the Time (p. 317) | Propers Tool (calendário) |
| Common of Saints (p. 1111), votivas (p. 1273) | Propers Tool |
| Proper of the Saints (p. 1303) | Propers Tool |
| Burial Service / Ofício e Missas dos Mortos (p. 1763) | busca GregoBase + Propers |
| Apêndices I–II (p. 1832, 1*) | catálogo de cantos adicionais |
| Alphabetical Table de incipits | busca em todo o GregoBase (`liber.html#gregobase`) |

O livro funciona por **remissivas**: cada dia combina Próprio, Comum e
Ordinário por referências de página. No digital, isso vira link e busca,
sem duplicar peças — por isso o acervo é um arquivo canônico por canto
(`by-id/`) mais o índice com fontes e páginas, incluindo a página de cada
canto no próprio Liber Usualis quando ele consta lá.

## Catálogo em português

`cantos-adicionais.js`: 253 entradas em 23 seções (Santíssimo, Virgem
Maria, tempos litúrgicos, apêndice), a partir do índice de um livro de
cantos. Estado após `tools/complete-catalogue.py`
(relatório completo em `data/catalogue-report.json`):

- 123 entradas pedem um slug GABC: **31 já têm arquivo** em `gabc/`
  (2 originais + 29 ligadas sem ambiguidade ao GregoBase);
- **29 ambíguas** (vários candidatos distintos ou variante ambrosiana —
  não ligadas automaticamente, candidatos listados no relatório);
- **63 não encontradas** por incipit exato (muitas do apêndice em
  português e variantes ambrosianas; sugestões de grafia no relatório);
- 79 entradas com link direto ao GregoBase já têm id conhecido e abrem
  a partitura local pelo arquivo canônico.

## Testes

```sh
node tests/test-liber.js   # lógica do catálogo/busca/download (stub de DOM)
bun test                   # suíte upstream: 211 pass / 9 fail (igual ao original puro)
```

## Próximos passos

1. Desambiguar manualmente os 29 ambíguos e revisar as 63 não
   encontradas (transcrever o apêndice em português e as variantes
   ambrosianas a partir do livro de origem).
2. Abrir já no próprio do dia (calendário tradicional) na página do Liber.
3. Estrutura navegável por partes com a ordem/páginas da fonte Liber
   Usualis do GregoBase (reconstruir o livro na ordem impressa).
4. Impressão/PDF do canto e do dia (reaproveitar o Quick PDF upstream).
5. Publicar como repositório novo no GitHub e GitHub Pages.

## Créditos e licenças

- Base: jgabc / Chant Tools, de Benjamin Bloomfield e contribuidores.
- Cantos: [GregoBase](https://gregobase.net/), transcrições CC0
  (domínio público); transcritores creditados no cabeçalho de cada GABC.
- Renderização: exsurge.
