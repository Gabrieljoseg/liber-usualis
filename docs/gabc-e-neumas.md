# GABC e neumas — referência para um app que ajuda a cantar

> Documento de referência (estudo, 2026-12-28) para o Liber Usualis digital:
> especificação oficial do GABC (projeto Gregorio), notação quadrada de
> Solesmes, levantamento empírico dos 20.587 arquivos `.gabc` locais do
> GregoBase (`data/gregobase/by-id/`) e implicações práticas para áudio
> (Tone.js) e renderização interativa (exsurge).
>
> **Como ler os números:** tudo o que está marcado como “corpus” foi contado
> por script Python sobre os 20.587 arquivos locais (método na §8.1).
> Classificações de neuma por contorno são heurísticas de leitura do código,
> não uma análise musicológica nota a nota — os limites estão ditos onde
> importam (pressus, salicus, trigon).

## Fontes

- Gregorio Project, *GABC Notation* — página principal (cabeçalhos,
  fundamentos, alturas, neumas de uma nota, neumas complexos, virga, barras,
  estilo de texto): <https://gregorio-project.github.io/gabc/index.html>
- Gregorio Project, *GABC Notation — Advanced notation* (liquescentes,
  *initio debilis*, sinais rítmicos, alterações, espaços, polifonia, tradução,
  texto acima da pauta, sinais corais, elisão, código verbatim):
  <https://gregorio-project.github.io/gabc/details.html>
- Gregorio Project, *Summary of GABC* (folha-resumo em PDF: claves, barras,
  formas, anexos, neumas complexos, marcação de texto):
  <https://gregorio-project.github.io/gabc/summary-gabc.pdf>
- Gregorio Project, tutorial GABC (ex.: Kyrie XVII passo a passo):
  <https://gregorio-project.github.io/tutorial/tutorial-gabc-01.html> e
  <https://gregorio-project.github.io/tutorial/tutorial-gabc-02.html>
- *Liber Usualis* (Solesmes/Desclée, 1961), prefácio da Edição Vaticana e
  *Rules for Interpretation* — tabela dos neumas e regras de execução
  (podatus lê-se de baixo para cima; a haste oblíqua do porrectus vale duas
  notas; bemol vale para a palavra inteira e até à primeira barra, mesmo a
  de quarto; etc.).
- Solesmes, regras do *Liber Hymnarius* (1983) sobre valores das notas,
  episemas, repercussão (stropha/trigon) e *punctum mora*.
- exsurge (Fr. Matthew Spencer; manutenção de Benjamin Bloomfield) —
  renderizador JavaScript de GABC para SVG:
  <https://github.com/frmatthew/exsurge>
- Código local deste repositório: `liber.js` (renderização atual),
  `util.js` (contexto exsurge, regex de tons do jgabc e o motor de
  reprodução já existente com Tone.js), `js/Tone.min.js`, `js/tones.js`.
- Corpus local: GregoBase (open data CC0), dump sincronizado em
  2026-12-27 — 20.587 arquivos em `data/gregobase/by-id/<id>.gabc`.

> Nota de acesso: as páginas oficiais foram lidas via resultados de busca
> indexados (a abertura direta das duas páginas falhou nesta sessão); os
> trechos citados da especificação vêm desses resultados e da folha-resumo,
> e foram cruzados com o comportamento do exsurge/jgabc local e com o corpus.

---

## 1. O que é o GABC, em uma frase

GABC é uma notação em texto ASCII puro que descreve uma partitura de canto
gregoriano em notação quadrada: cabeçalho de metadados, `%%`, e depois o
texto cantado com, entre parênteses após cada sílaba, os códigos das notas
daquela sílaba. Foi criada por um monge da abadia de Sainte-Madeleine du
Barroux e desenvolvida por Élie Roux e outros monges da mesma abadia, no
âmbito do projeto Gregorio (que a compila para GregorioTeX/TeX). O nome é
uma referência à notação ABC da música moderna.

Consequência para o app: **o GABC não é uma lista de notas com duração** —
é uma descrição da *escrita* (formas, agrupamentos, sinais editoriais).
Altura absoluta, duração e articulação têm de ser *derivadas* (§10), e parte
da interpretação é convencional/ambígua por natureza (ritmo livre de
Solesmes, semiologia). Um app “amigável para cantar” deve apresentar essa
derivação como ajuda de estudo, não como verdade métrica.

## 2. Anatomia de um arquivo `.gabc`

```gabc
% https://gregobase.net/chant/2435
name: Salve Regina (simple tone);
office-part: Antiphona;
mode: 5;
annotation: Ant.;
annotation: 5.;
book: The Liber Usualis, 1961, p. 279;
transcriber: Andrew Hinkley;
%%
(c4) SAl(c)ve,(e) Re(g')gí(h)na,(g.) *() ma(h)ter(j') mi(i)se(h)ri(g)cór(h')di(g)ae :(g.) (;) …
```

- Linhas começadas por `%` são comentários (no corpus, a 1.ª linha costuma
  ser o URL do canto no GregoBase).
- **Cabeçalho**: linhas `chave: valor;` até à linha `%%`. Só `name` é
  obrigatório na especificação. Valor em várias linhas: omitir o `;` da
  primeira linha e terminar com `;;`.
- **Corpo**: sequência de sílabas. Cada sílaba é `texto(códigos)`. A clave
  inicial é um “grupo” sem texto: `(c4)`. Barras também são grupos sem
  texto (ou com pontuação): `(,)`, `(;)`, `(:)`, `(::)`. Espaços separam
  palavras; a divisão silábica do texto é a do transcritor (o hífen de
  divisão, quando aparece, é do texto, não do código musical).
- Maiúsculas no início (`SAl`, `KY`, `RO`) marcam a inicial e a sílaba de
  entrada; o renderizador faz a capitular a partir da primeira letra.
- Acentos no texto (`gí`, `cór`, `æ`) indicam a sílaba tônica latina e a
  grafia da fonte — preciosos para o corista, irrelevantes para a altura.

## 3. Cabeçalhos

### 3.1 Especificação oficial

Com significado especial para o Gregorio:

| Cabeçalho | Significado |
|---|---|
| `name` | Nome/incipit da peça (obrigatório). |
| `gabc-copyright` | Licença do arquivo GABC (ex.: `CC0-1.0 by …`). |
| `score-copyright` | Copyright da partitura-fonte (ex.: Solesmes). |
| `author` | Autor, se conhecido. |
| `language` | Língua do texto. |
| `oriscus-orientation` | `legacy`: orientação do oriscus isolado tem de ser manual (`o0`/`o1`). |
| `mode` | Modo, normalmente 1–8; vira numeral romano acima da inicial, salvo se houver `annotation`. |
| `mode-modifier` | Modificador do modo (ex.: transposição). |
| `mode-differentia` | Differentia (terminação salmódica) da antífona. |
| `annotation` | Texto acima da inicial; até duas linhas (ex.: `Ant.` / `5.`). |
| `commentary` | Texto acima da pauta, alinhado à direita (fonte, referência bíblica, século). |
| `staff-lines` | Nº de linhas da pauta (2–5; o normal é 4). |
| `nabc-lines` | Nº de linhas de neumas adiastemáticos (St. Gall/Laon) em notação NABC, separados por `\|` dentro dos parênteses. |

Sugeridos, sem significado especial para o Gregorio: `office-part`
(antiphona, hymnus, introitus, graduale, tractus, offertorium, communio,
kyrie, gloria, credo, sanctus, agnus dei…), `occasion` (ocasião litúrgica),
`meter` (hinos métricos), `arranger`, `date`, `manuscript`,
`manuscript-reference`, `manuscript-storage-place`, `book` (livro de onde
se transcreveu), `transcriber`, `transcription-date`, `user-notes`.

### 3.2 O que o corpus realmente usa

O GregoBase exporta um subconjunto enxuto — **só 9 chaves distintas** nos
20.587 arquivos:

| Cabeçalho | Arquivos | % |
|---|---:|---:|
| `name` | 20.587 | 100,0 |
| `office-part` | 20.583 | 100,0 |
| `annotation` | 19.870 | 96,5 (37.486 ocorrências — em geral 2 linhas) |
| `mode` | 19.330 | 93,9 |
| `transcriber` | 17.051 | 82,8 (310 transcritores distintos) |
| `book` | 16.671 | 81,0 |
| `mode-differentia` | 7.033 | 34,2 |
| `commentary` | 3.069 | 14,9 |
| `nabc-lines` | 331 | 1,6 |

- **Modos**: 8 (4.331), 1 (4.164), 2 (2.232), 7 (2.221), 4 (2.115),
  6 (1.488), 3 (1.464), 5 (1.192) e 123 valores não numéricos raros
  (`e`, `d`, `p`, `c`, `i` — modos especiais/peregrinos e afins).
- **`office-part`**: Antiphona 9.639 (46,8%), Hymnus 1.969, Responsorium
  1.861, Communio 1.000, Introitus 997, Alleluia 984, Offertorium 866,
  Responsorium breve 686, Graduale 566, Toni Communes 423, Kyriale 351,
  Tractus 252, Varia 223, Canticum 138, Psalmus 131, Sequentia 114,
  Lectio 114, Praefationes 101 e cauda longa.
- **`annotation`** típica: `Ant.`, `Hymn.`, `Resp.`, `Intr.`, `Comm.`,
  `Offert.`, `Grad.`, `R. br.`, `Tract.` na 1.ª linha; modo/differentia na
  2.ª (`1.`, `8 g.`, `1 f.`, `7 a.`…).
- **`book`** (prefixo antes da vírgula): Graduale Romanum 2.770,
  Antiphonarium O.P. 1.894, Antiphonale Monasticum 1.731, **The Liber
  Usualis 1.554**, Liber antiphonarius 1.446, Nocturnale Romanum 1.420,
  Graduale O.P. 998, Liber Hymnarius 451… Ou seja: o corpus é muito mais
  amplo que o Liber Usualis — o app não deve assumir que todo canto é
  “do Liber”.
- **`mode-differentia`**: `g` 1.462, `a` 1.173, `f` 683, `G` 589, `c` 489,
  `d` 469… (a letra indica a nota final da differentia).
- **`commentary`** no corpus é sobretudo século/fonte (`X. s.`, `XI. s.`,
  `1519 Sarum Antiphonale`) ou referência bíblica — não é rubrica de
  execução.

**Implicação:** para busca/filtro o app tem, de forma fiável: incipit,
uso litúrgico, modo (+differentia), livro/página e transcritor. Não tem
ocasião litúrgica estruturada nem língua — isso vive no índice do
GregoBase (`data/gregobase/index.json`), não no `.gabc`.

## 4. Alturas e claves — o coração da leitura

### 4.1 Letras `a`–`m`: posição na pauta, não nota

Na especificação, cada posição da pauta de 4 linhas tem uma letra fixa,
**independentemente da clave**: 13 posições, `a` (mais grave) a `m` (mais
aguda). Para âmbitos maiores, muda-se a clave. Minúscula = *punctum
quadratum* (quadrado); maiúscula `A`–`M` = *punctum inclinatum* (losango,
o “rombo” dos climacus).

| Letra | Posição | Letra | Posição |
|---|---|---|---|
| `a` | abaixo da 1.ª linha (2 graus abaixo) | `h` | espaço entre 3.ª e 4.ª linhas |
| `b` | espaço abaixo da 1.ª linha | `i` | **4.ª linha** |
| `c` | **1.ª linha** | `j` | espaço acima da 4.ª linha |
| `d` | espaço entre 1.ª e 2.ª | `k` | linha suplementar acima |
| `e` | **2.ª linha** | `l` | espaço acima dessa |
| `f` | espaço entre 2.ª e 3.ª | `m` | 2.ª linha suplementar acima |
| `g` | **3.ª linha** | | |

Frequência no corpus (letras de altura, incluindo maiúsculas):
`h` 600.771, `g` 500.427, `f` 461.209, `i` 269.081, `j` 206.981,
`e` 246.501, `d` 159.126, `c` 51.216, `k` 45.424, `l` 11.610, `a` 4.138,
`b` 1.845, `m` 661. Maiúsculas (inclinata): 215.461 no total
(`G` 48.610, `F` 45.792, `H` 36.146, `E` 33.455, `D` 18.860, `I` 18.419…),
em 11.369 arquivos (55,2%). A melodia gregoriana vive, portanto, no meio
da pauta (`d`–`j` = 88% das alturas).

### 4.2 Claves `c`/`f`, linha e bemol na clave

- `(c3)`, `(c4)`, `(c2)`, `(c1)`: clave de **dó** na linha indicada
  (linhas contam de baixo para cima). `(f3)`, `(f4)`, `(f2)`: clave de
  **fá**. `(cb3)`, `(cb4)`, `(cb2)`: clave de dó **com si bemol** na clave
  (todo si é bemol salvo natural explícito). Clave dupla do tipo
  `(c2@c4)` existe na especificação, mas não aparece no corpus.
- A clave só fixa onde estão os semitons (mi–fá, si–dó): o canto não tem
  altura absoluta nem “tonalidade” — transpõe-se à vontade para a voz do
  coro. É por isso que um app pode (e deve) deixar o corista escolher a
  altura de partida.
- Mudança de clave a meio do canto: novo grupo `(c3)` etc. No corpus,
  1.061 arquivos têm mais de um token de clave e **418 (2,0%) mudam
  efetivamente de clave**; 54 arquivos não têm clave nenhuma (fragmentos/
  tons). Atenção à oitava ao passar de clave de dó para fá e vice-versa
  (§10.3).

Primeira clave do corpus:

| Clave | Arquivos | % | | Clave | Arquivos | % |
|---|---:|---:|---|---|---:|---:|
| `c4` | 12.869 | 62,5 | | `c2` | 396 | 1,9 |
| `c3` | 4.958 | 24,1 | | `cb4` | 176 | 0,9 |
| `f3` | 2.019 | 9,8 | | `cb3` | 93 | 0,5 |
| | | | | `f4`/`f2`/`cb2` | 22 | 0,1 |

Ou seja: **três claves (`c4`, `c3`, `f3`) cobrem 96,4% do repertório** —
um tutorial de leitura pode começar só por elas.

### 4.3 Tabela de conversão letra → nota (para cantar/tocar)

Dó = C, Ré = D, Mi = E, Fá = F, Sol = G, Lá = A, Si = B.

| Letra | `c4` (dó=`i`) | `c3` (dó=`g`) | `c2` (dó=`e`) | `f3` (fá=`g`) | `f4` (fá=`i`) |
|---|---|---|---|---|---|
| `a` | Si | Ré | Fá | Sol | Mi |
| `b` | Dó | Mi | Sol | Lá | Fá |
| `c` | Ré | Fá | Lá | Si | Sol |
| `d` | Mi | Sol | Si | Dó | Lá |
| `e` | Fá | Lá | Dó | Ré | Si |
| `f` | Sol | Si | Ré | Mi | Dó |
| `g` | Lá | Dó | Mi | Fá | Ré |
| `h` | Si | Ré | Fá | Sol | Mi |
| `i` | Dó′ | Mi′ | Sol | Lá | Fá |
| `j` | Ré′ | Fá′ | Lá | Si | Sol |
| `k` | Mi′ | Sol′ | Si | Dó′ | Lá |
| `l` | Fá′ | Lá′ | Dó′ | Ré′ | Si |
| `m` | Sol′ | Si′ | Ré′ | Mi′ | Dó′ |

Em `cb3`/`cb4` lê-se como `c3`/`c4` com **si bemol** por defeito.

Verificação com cantos conhecidos do corpus:

- *Dies irae* (id 1198, `c4`): `DI(f)es(e) i(f)rae,(d)` = Sol–Fá–Sol–Mi ✓
- *Salve Regina* simples (id 2435, `c4`): `SAl(c)ve,(e) Re(g')gí(h)na,(g.)`
  = Ré–Fá–Lá–Si–Lá, final em Ré ✓ (modo 5 transposto na escrita)
- *Adoro te devote* (id 3020, `cb3`): `AD(d)ó(f')ro(h)` = Lá–Dó–Mi ✓
- *Sanctus XVIII* (id 298, `c3`): `SAn(g)ctus,(gf..)` = Dó–Si♭?/Si–Lá…
  (sem bemol na clave: Si natural na escrita; a execução tradicional
  trata-o no contexto do modo — exemplo de ambiguidade, §10.4)

Fórmula geral (índices diatônicos): posição da letra `p` (`a`=0 … `m`=12);
a clave de dó na linha `N` põe o dó na posição `2N`; a de fá põe o fá
(grau diatônico 3) na posição `2N`. Grau da nota =
`p − 2N + (0 se clave de dó, 3 se clave de fá)`, módulo 7 com oitava.

## 5. Texto, sílabas e marcação

O corpo mistura texto cantado e códigos. O que aparece no corpus:

| Marcação | Exemplo | Significado | Corpus |
|---|---|---|---:|
| `<sp>V/</sp>` | versículo ℣ | sinais especiais da fonte Versiculum: `V/` ℣, `R/` ℟, `A/` antífona, `+` cruz, `*` asterisco, `'ae`/`'oe` æ/œ acentuados | 24.635 occ., 6.037 arq. (29,3%) |
| `<i>…</i>` | `<i>ij.</i>`, `<i>Ps.</i>` | itálico: rubricas, repetições, indicações | 9.982 occ., 3.039 arq. |
| `<b>…</b>`, `<sc>…</sc>`, `<c>…</c>`, `<ul>…</ul>`, `<tt>…</tt>` | | negrito, versalete, cor (rubrica), sublinhado, mono | `b` 1.558; `sc` 964; `c` 1.880 occ. |
| `<eu>…</eu>` | `<eu>E u o u a e.</eu>(egff)` | *euouae* — vogais da differentia salmódica no fim da antífona | 4.994 occ., 2.363 arq. (11,5%) |
| `<e>…</e>` | `cla<e>ra</e>(gh)` | elisão: sílaba sem notas, cantada rapidamente com a vizinha (desde Gregorio 4.1) | 1.914 occ., 452 arq. |
| `<alt>…</alt>` / `[alt:…]` | `<alt>Chorus :</alt>` | texto acima da pauta (quem canta, letras de ensaio, rubrica) | `alt` 766 + `[alt:` 112 occ. |
| `[cs:…]` | `e[cs:t]g` | sinal coral acima/abaixo da nota (letras significativas modernas) | 114 occ., 13 arq. |
| `[tradução]` no texto | `sílaba[tradução](notas)` | 2.ª linha de texto (tradução) sob a sílaba; `[/]` fecha o âmbito de centragem | ~1.171 occ., 43 arq. |
| `<v>…</v>` | `<v>\grecross</v>` | código TeX verbatim (cruzes, símbolos) | 8.637 occ., 2.807 arq. |
| `{ia}`, `{…}` | `lú(g){ia}.(g.)` | texto sem notas próprias / elisão gráfica do melisma final (*allelu-ia*) | `{ia}` 1.765 occ.; chaves 5.260 occ. |
| `*`, `**` no texto | `*(,)`, `**(,)` | ponto de entrada do coro / divisão de versículo (asterisco do Liber) | `*` 17.375 occ., 11.967 arq. (58,1%) |
| `*()` | `na,(g.) *() ma(h)ter` | asterisco com grupo vazio — idem, sem barra | `()` 7.317 occ., 5.119 arq. |
| números de verso | `2. Qui…`, `<i>ij.</i>`, `<i>iij.</i>` | estrofes de hino/sequência; repete-se 2×/3× (Kyrie, Agnus) | — |
| `<clear>`, `<nlba>` | | extensões GregoBase/exsurge (limpar estado; *no line break after*) — não são núcleo Gregorio | 507 / 378 occ. |

Para o corista, os três sinais textuais que mudam o *que se canta* são:
`*`/`**` (onde o coro entra), `<sp>V/</sp>`/`<sp>R/</sp>` (versículo/
resposta — quem canta o quê) e `<i>ij.</i>` (repetição). Um app amigável
deve destacá-los em vez de os deixar como pontuação miúda.

## 6. Sinais da pauta (para além das notas)

### 6.1 Barras de separação (*divisiones*)

Barras são grupos próprios: `jus(g) (::) Di(g)`. Indicam fraseado e
respiração, **não** compasso.

| Código | Nome | Execução (Solesmes) | Corpus (grupo exato) |
|---|---|---|---:|
| `` (`` ` ``) `` / `(,)` | *divisio minima* (barra de quarto, vírgula) | respiração breve facultativa, sem parar o ritmo; em princípio não se respira senão por necessidade | `(,)` 55.456 occ., 14.271 arq.; `` (`) `` 1.102 occ. |
| `(;)` | *divisio minor* (barra de meio) | pausa curta, respiração normal | 60.841 occ., 17.394 arq. |
| `(:)` | *divisio maior* (barra inteira) | pausa maior, fim de frase | 25.960 occ., 9.972 arq. |
| `(::)` | *divisio finalis* (barra dupla) | fim da peça/secção; pausa longa | 64.382 occ., 20.227 arq. (98,3%) |
| `(;1)`–`(;6)` | variantes de altura da barra | mesma função da barra de meio, desenho editorial (ex.: hinos) | `;3` 2.236, `;1` 1.469, `;4` 1.447, `;6` 653, `;5` 35, `;2` 11 occ. |
| `(,_)`, `(,0)` | variantes raras da mínima | — | 5 / 1 occ. |

Barras também aparecem “embutidas” no fim de um grupo de notas
(`d.:`, `::` após nota): ~5.700 ocorrências — o parser não pode assumir
que barra é sempre grupo isolado.

### 6.2 Custos (guia) e quebras de linha

O **custos** é o sinalzinho no fim da linha que antecipa a altura da
primeira nota da linha seguinte. Na escrita impressa ele é gerado pelo
compositor; no GABC:

- `g+` — custos explícito dentro da pauta, após a nota (917 occ., 323 arq.).
- `(z)` — quebra de linha justificada; `(Z)` — não justificada;
  `(z-)`/`(Z-)` suprimem o custos automático. No corpus: `(z)` 117 occ.,
  `(Z)` 551 occ. — ou seja, **o GregoBase quase nunca fixa quebras**: a
  paginação é do renderizador.
- `(z0)`, `(z0::c3)` — custos automático / mudança de clave com custos
  (709 occ., 367 arq.), típico antes de `<sp>V/</sp>` com clave nova.

Para áudio: custos e quebras **não se cantam**; servem só para não perder
a altura na mudança de linha/clave.

### 6.3 Alterações: bemol, natural, sustenido

- Escrevem-se como uma “nota falsa” que ocupa espaço: letra da posição +
  `x` (bemol), `y` (natural) ou `#` (sustenido). Ex.: `(ixj)` = si bemol
  antes do dó′ (`j`) em clave `c4`; `(gxg)` = lá bemol→lá. **Não** é
  prefixo da nota seguinte: `ix` é o sinal na posição `i`.
- Âmbito (Edição Vaticana): o bemol vale **para a palavra inteira e até à
  primeira barra** que se segue, mesmo a de quarto; na prática moderna,
  para a mesma altura dentro da frase/palavra. O natural cancela um bemol
  anterior ou o da clave `cb`. `x?`/`y?` = alteração entre parênteses
  (editorial) — 2 ocorrências cada no corpus.
- Corpus: bemol `x` **22.335 occ. em 6.664 arq. (32,4%)** — posições
  `i` 17.162 (si em `c4`), `g` 3.566, `k` 932, `e` 381…; natural `y`
  1.194 occ., 726 arq.; sustenido `#` 283 occ., 46 arq. (repertório
  tardio/mensural — fora do gregoriano clássico, onde só há bemol).
  Somando a clave `cb` (271 arquivos), cerca de um terço do repertório
  tem si bemol em algum ponto: **ignorar alterações desafina um terço
  dos cantos**.

### 6.4 Sinais rítmicos de Solesmes (episemas e ponto)

São sinais *editoriais* de Solesmes (Dom Mocquereau), não medievais; a
semiologia moderna discute-os, mas são o que o Liber Usualis imprime e o
que o corpus transcreve. Escrevem-se **depois** da forma da nota
(`hv.` e não `h.v`; `ghg~.`).

| Código | Sinal | Significado para cantar | Corpus |
|---|---|---|---:|
| `.` | *punctum mora* (ponto de aumento) | nota vale o dobro; tempo interpretativo no fim de inciso | 106.606 occ., 9.876 arq. (48,0%) |
| `..` | mora dupla | fim de frase/peça; alongamento maior | 10.320 occ., 4.658 arq. (22,6%) |
| `.0` / `.1` | mora com posição forçada | desenho | 1.938 / 1.384 occ. |
| `'` | episema vertical = **ictus** | ponto de apoio rítmico (chegada/partida do gesto), **não** acento forte nem alongamento necessário | 79.938 occ., 7.835 arq. (38,1%) |
| `'0` / `'1` | ictus forçado abaixo/acima | desenho (`'1` 268 occ.; `'0` 5) | |
| `_` | episema horizontal | alongamento expressivo/tenuto; dentro de neuma, repõe o valor silábico normal da nota | 49.809 occ., 7.616 arq. (37,0%) |
| `_0`/`_1` | episema forçada abaixo/acima | desenho | 427 / 178 occ. |
| `_2` | episema curta não ligada à vizinha | desenho | 298 occ. |
| `_3`/`_4`/`_5` | episema curta alinhada esq./centro/dir. | desenho | 116 / 36 / 65 occ. |
| `__`, `___` | episema estendida às notas anteriores do grupo | um só traço sobre 2–3 notas | 2.405 / 1.538 occ. |

Regras de valor (Solesmes): a nota isolada de uma sílaba tem o valor
silábico fundamental; dentro de um neuma de várias notas cada nota é um
pouco mais leve (valor diminuído), e a última tende a recuperar o valor
silábico; episema horizontal numa nota isolada aumenta-lhe o valor,
dentro de neuma repõe o valor normal; o ponto de mora duplica. O ictus
cai, em regra, na primeira nota do neuma, nas notas longas (mora, primeira
do pressus, nota antes do oriscus/quilisma, 2.ª nota do salicus de
Solesmes) — mas só uma minoria vem marcada com `'`; o resto é inferência
do regente. **Para o app: ictus marcado ≠ acento; não o transforme em
batida de metrónomo.**

### 6.5 Agrupamento e espaços dentro da sílaba

Dentro dos parênteses, a sequência de letras é lida como um ou mais
neumas sobre a mesma sílaba. Os separadores dizem como agrupar:

| Código | Nome | Efeito | Corpus |
|---|---|---|---:|
| (nada) | ligação | notas ligadas num só neuma (as hastes/ligações são calculadas) | — |
| `!` | fronteira sem espaço | separa neumas sem abrir espaço (ex.: `fg!hv`) | 72.192 occ., 10.133 arq. (49,2%) |
| `/` | corte neumático | espaço mínimo entre elementos do melisma | 137.352 occ., 9.188 arq. (44,6%) |
| `//` | corte neumático grande | espaço maior, articulação mais clara | 25.353 occ., 3.550 arq. (17,2%) |
| `///`+ | cortes ainda maiores | | 1.465 occ. |
| `/0`, `/[fator]` | meio-espaço / espaço escalado | ajuste fino de desenho | 278 / 588 occ. |
| espaço | espaço de glifo/silábico dentro do grupo | separa elementos com respiro de um punctum | 4.427 occ., 1.200 arq. |
| `@` antes do grupo | suprime virga automática | desenho/articulação | 1.289 occ., 457 arq. |
| `{fr}hr` | polifonia (notas em chaves primeiro) | duas vozes — raríssimo no corpus gregoriano | — |

Estes separadores são a melhor pista automática de **fronteira de neuma
dentro do melisma** — e portanto de onde o corista pode “respirar”
mentalmente e onde o destaque visual deve avançar.

### 6.6 Instruções entre colchetes (extensões do corpus)

`[oh:h]` 6.422 occ. (2.015 arq.), `[ll:1]` 3.064, `[uh:l]` 2.054,
`[hl:1]` 389, `[oll:…]`, `[ull:…]`, `[ob:…]`/`[ocb:…]` (chaves de
agrupamento), `[cs:…]`, `[alt:…]`. São instruções de desenho do
ecossistema GregoBase/exsurge (alturas de linha/episema, linhas
suplementares, chaves), **não** do núcleo da especificação Gregorio.
Para áudio e para leitura: ignorar o conteúdo, preservar no arquivo,
nunca as mostrar ao corista como se fossem música.


## 7. Tabela completa dos neumas

Princípio geral: **um neuma = as notas de uma sílaba cantadas numa só
emissão**. Na notação quadrada, notas ascendentes empilham-se (lê-se a de
baixo primeiro), descendentes escrevem-se da esquerda para a direita,
muitas vezes como losangos (*puncta inclinata*). No GABC, em regra,
**basta escrever as letras das alturas por ordem** — Gregorio/exsurge
calculam ligações e hastes. As letras-sufixo (`v V s w o O ~ < > q r +`)
só forçam formas especiais. Frequências: classificação por contorno dos
1.644.109 elementos (separados por `/`, `!` ou espaço) do corpus (§8);
formas especiais contadas pelo código.

### 7.1 Notas isoladas e formas de uma nota

| Neuma | Forma quadrada | GABC | Como se canta | Corpus |
|---|---|---|---|---:|
| **Punctum** (*punctum quadratum*) | quadrado | `g` | nota normal, valor silábico; nem acentuada nem cortada | elemento de 1 nota sem marca: 976.981 (59,4% dos elementos) |
| **Virga** | quadrado com haste vertical (à direita; à esquerda na forma antiga) | `gv` (haste dir.), `gV` (esq.); muitas hastes são automáticas e não se escrevem | mesmo valor do punctum; a haste marca apoio/ictus dentro do grupo, não duração maior | `v` explícito 83.911 occ., 10.829 arq. (52,6%); `V` 1.403 occ. |
| **Punctum inclinatum** (rombo/losango) | losango | `G` (maiúscula); `G0` desc., `G1` asc., `G2` uníssono forçam o glifo | nota de passagem, sobretudo em descidas (climacus); leve, ligada às vizinhas | 215.461 occ.; isolado 4.703 elementos |
| **Stropha / apostropha** | vírgula/“c” pequeno | `gs`; `gss`, `gsss` | repercussão leve da mesma nota (ver strophicus) | `s` 5.453 occ., 780 arq. |
| **Oriscus** | nota ondulada, “graciosa” | `go` (aponta p/ a nota seguinte), `gO` (invertido), `go0`/`go1`, `gO1` forçam direção | nota leve, sem força, de chegada/partida; a nota anterior alonga-se um pouco | `o` 8.796 occ., 2.543 arq.; `O` 2.936 occ.; `o1` 1.319, `O1` 2.852 occ. |
| **Quilisma** | nota dentada/serrilhada | `gw` (maiúsc. `gW` = forma quadrada, 15 occ.) | só em subida, entre duas notas (ger. a um 3.ª); leve e rápido, a nota anterior alonga-se (ictus); não é trinado moderno | `w` 34.823 occ., 7.515 arq. (36,5%) |
| **Punctum liquescente diminutivo** | nota pequena | `g~` | nota final “fundida” na consoante seguinte (líquida/nasal: *l, m, n, r*); mais curta e suave | `~` 27.698 occ., 9.965 arq. (48,4%) |
| **Liquescente aumentativo** | nota com cauda | `g<` ascendente, `g>` descendente | idem, forma crescente de Solesmes; funde-se na sílaba seguinte | `<` 738 occ.; `>` 10.166 occ., 4.154 arq. (20,2%) |
| **Initio debilis** | nota pequena inicial | `-g` (hífen antes) | começo fraco, quase uma apojatura da nota seguinte | 2.376 occ., 818 arq. (4,0%) |
| **Punctum cavum / linea** | quadrado vazado / com linha | `gr`, `gR`, `gr0`; `gr1`–`gr5` semicírculos e afins | formas editoriais raras (nota oca de referência, semicírculo) | `r` 842 occ.; `r1` 237; `R` 6 occ. |
| **Custos na pauta** | guia pequeno | `g+` | não se canta; antecipa a altura seguinte | 917 occ., 323 arq. |

### 7.2 Neumas de duas notas

| Neuma | Forma | GABC (exemplos) | Como se canta | Corpus (contorno) |
|---|---|---|---|---:|
| **Podatus / pes** | dois quadrados empilhados | `fg`, `dh`, `fgv` | sobe; **lê-se a nota de baixo primeiro**, uma sílaba só; salto grande pede mais “viagem”, grau conjunto é leve | 200.842 elementos (12,2%) |
| **Clivis / flexa** | dois quadrados descendo p/ a direita, ligados | `gf`, `hg`, `ivHG` (com inclinata) | desce, esquerda→direita, sem rearticular a sílaba | 188.471 (11,5%) |
| **Epiphonus** | podatus com nota final pequena | `fg~`, `gh~` | podatus liquescente: a 2.ª nota funde-se na consoante seguinte | liquescente final ascendente: 9.881 elementos, 4.998 arq. |
| **Cephalicus** | clivis com nota final pequena | `hg~`, `fe~` | clivis liquescente, idem | liquescente final descendente: 16.379 elementos, 8.211 arq. (inclui ancus) |
| **Bipunctum / bivirga** | dois puncta/virgae no mesmo grau | `gg`, `gvgv`, `gvv` | **repercute**: duas notas iguais não se fundem numa só (regra de Solesmes), salvo pressus | 2 notas em uníssono: 13.585 elementos; `vv` explícito 1.688 occ. |
| **Distropha** | duas strophae no mesmo grau | `gss`, `gsgs` | repercussão leve, como um grupeto contido; última nota alonga um pouco | `ss` 1.155 occ., 445 arq. |
| **Pes quassus** | oriscus + virga subindo | `gohv`, `gOhv` | oriscus leve que “empurra” para a virga apoiada | padrão `o/O`+virga asc.: ~39 occ. |
| **Virga strata** | virga + oriscus no mesmo grau | `gvgo`, `gO…` | base do pressus (ver §7.5) | padrão estrito raro no código; ver pressus |

### 7.3 Neumas de três notas

| Neuma | Forma | GABC | Como se canta | Corpus |
|---|---|---|---|---:|
| **Torculus** | sobe e desce (meio mais alto) | `fgf`, `ghg`, `hji` | arco numa sílaba; a nota do meio é o cume, sem acento brusco | 56.384 elementos (3,4%) |
| **Porrectus** | haste oblíqua descendente + quadrado | `gfg`, `efe`, `ded` (nota do meio mais baixa que as pontas) | a haste oblíqua vale **duas notas** (topo e base); depois sobe à 3.ª — é o neuma que mais confunde principiantes | 14.132 (0,9%) |
| **Scandicus** | três subindo (empilhados/ligados) | `fgh`, `ghi`, com quilisma `f!gwh` | subida contínua; com quilisma no meio é o *scandicus* clássico dos melismas | 3 ascendentes (scandicus+salicus): 5.348 (0,3%) |
| **Salicus** | três subindo, 2.ª nota apoiada | forma Solesmes: `fh'i` (ictus na 2.ª); forma antiga: `giOk` (oriscus na 2.ª) | a nota do meio recebe apoio e **alongamento** (a 1.ª é leve e “lança” para ela); o motor local tem opção “Solesmes length for salicus” | candidatos: ictus na 2.ª de 3 ascendentes 2.281 occ.; oriscus na 2.ª 3.152 occ. (sobrepostos, heurística) |
| **Climacus** | virga/punctum + losangos descendo | `hvGF`, `ihg`→`iHG`, `jIHG` | descida em losangos leves, contando cada um; o 1.º apoia, os restantes deslizam | 22.520 (1,4%); com ≥2 inclinata após nota: 28.803 occ. |
| **Ancus** | climacus liquescente | `hvGF~`, `hg~` com inclinata | climacus que se funde na consoante seguinte | liquescente com inclinata: 1.283 elementos, 927 arq. |
| **Tristropha** | três strophae no mesmo grau | `gsss` | três repercussões leves, última um pouco mais longa | `sss` 246 occ., 144 arq. |
| **Trivirga** | três virgae no mesmo grau | `gvvv` | repercussão apoiada (raro) | `vvv` 30 occ., 18 arq. |
| **Trigon** | três notas com repercussão/inclinata em grau repetido e descida | ex. `ggF`, sequências de inclinata | repercute as notas iguais (como a stropha); forma semiológica, pouco legível só pelo código | heurística fraca: `ggF`-tipo 46 occ.; 3 inclinata seguidas 10.898 occ. (maioria é climacus, não trigon) — **não contar trigon por regex** |
| **Torculus/porrectus liquescente, com quilisma** | variantes com `~`/`w` | `ghg~`, `gwihg` (torculus com quilisma), `ewge>` | combinam as regras acima | `w` entre notas: 31.644 occ. |

### 7.4 Neumas compostos (quatro ou mais notas, melismas)

Na prática, melismas longos são **cadeias** de neumas simples separados
por `/`, `!` ou espaço dentro da mesma sílaba. Nomes clássicos dos
compostos mais frequentes:

| Composto | Estrutura | GABC típico | Corpus |
|---|---|---|---:|
| **Torculus resupinus** | torculus + nota que volta a subir | `ghgh`, `hjih` | dentro dos 54.054 elementos de 4 notas (3,3%) |
| **Porrectus flexus** | porrectus + descida final | `gfge`, `efed` (contorno desce–sobe–desce) | idem |
| **Pes subpunctis** | podatus + puncta/inclinata descendo | `fgfE`, `dhgf` | idem; exsurge tem classe `PesSubpunctis` |
| **Scandicus flexus / subpunctis** | subida + descida | `fghg`, `ghihg` | idem |
| **Climacus resupinus** | climacus + volta a subir | `hvGFg`, `ihgh` | idem |
| **Pes/clivis/torculus strophicus** | neuma + stropha(e) final(is) | `fgs`, `hgs`, `ghgs` | nota+`s` após subida/descida: 2.791 occ. |
| **Melisma longo** | cadeia com cortes | `h!iwjki'jvH'G//h!iwjh` (Rorate, id 79) | elementos de 5+ notas: 54.224 (3,3%); sílaba com ≥5 notas: 93.730 grupos (6,4%); máximo num grupo: 118 notas |

Distribuição de notas por elemento: 1 nota 1.009.144 (61,4%),
2 notas 402.898 (24,5%), 3 notas 123.789 (7,5%), 4 notas 54.054 (3,3%),
5+ notas 54.224 (3,3%). Por sílaba (grupo entre parênteses):
1 nota 64,2%, 2 notas 21,2%, 3 notas 5,5%, 4 notas 2,7%, ≥5 notas 6,4%
(média 1,88 notas/sílaba). **Leitura prática:** o repertório é
predominantemente silábico/neumático leve; melisma florido é a exceção
concentrada em Alleluia, Gradual, Tracto e Ofertório.

### 7.5 Pressus e strophicus — os dois casos que o código não diz sozinho

- **Pressus**: neuma composto em que uma nota é “pressionada” contra
  outra do **mesmo grau** no elemento seguinte (virga strata + punctum,
  ou pes + oriscus + punctum), formando um som longo único com apoio na
  primeira parte. No GABC moderno ele **não tem código próprio**: aparece
  como uníssono através de fronteira de neuma, muitas vezes com oriscus
  (`…gO g…`, `…hvGF'E…` conforme a fonte). Por isso não há contagem
  fiável por regex; o motor de reprodução local (`util.js`, função
  `getPressus`) detecta-o por regra: última nota de um neuma e primeira
  do seguinte no mesmo grau, sem mora, sem letra nova no segundo, e
  funde as durações. Para cantar: **não rearticular** — é o oposto da
  repercussão da stropha.
- **Strophicus** (distropha/tristropha, pes/clivis/torculus strophicus):
  repercussão leve do mesmo grau, antepassado do grupeto/trilo, mas
  executado **no mesmo grau, sem nota auxiliar**. Última nota um pouco
  alongada. Código `s` após cada nota (ou `ss`/`sss` após uma só):
  5.453 occ. em 780 arquivos — concentrado em repertório antigo/
  semiológico; a maioria dos cantos do Liber nem o usa.

### 7.6 Como se canta um neuma, em regras de bolso (para o tutorial do app)

1. Uma sílaba, uma emissão: não rearticular consoante dentro do neuma.
2. Empilhado sobe de baixo para cima (podatus); losangos descem da
   esquerda para a direita (climacus); a haste oblíqua do porrectus são
   duas notas.
3. Notas iguais seguidas repercutem-se (bipunctum, stropha, trigon),
   **exceto** pressus e notas fundidas por mora/liquescência.
4. Quilisma e oriscus são leves; quem alonga é a nota **antes** deles.
5. Liquescente funde-se na consoante líquida/nasal seguinte — não é uma
   nota “a sério” a destacar.
6. Ictus (`'`) é apoio do gesto, não acento; episema horizontal (`_`) é
   tenuto/alongamento; ponto (`.`) duplica.
7. Barras respiram por graus: `,` quase nada, `;` pausa curta, `:`
   frase, `::` fim. O fraseado segue o texto latino e o seu acento.

## 8. Levantamento empírico do corpus

### 8.1 Método

Script Python (temporário, fora do repositório) sobre os 20.587 arquivos
`data/gregobase/by-id/*.gabc`: separação cabeçalho/corpo por `%%`;
cabeçalhos por linha `chave: valor;`; grupos musicais por
`\(([^()]*)\)`; contagens de códigos dentro dos grupos (com remoção das
instruções `[...]`); notas aproximadas = letras `a`–`m`/`A`–`M` menos
portadoras de alteração (`ix`, `gy`, `f#`); elementos = grupo dividido por
`/`, `!` ou espaço; classificação de neuma pelo contorno (subidas/
descidas/uníssono) das alturas do elemento. Limites: parênteses aninhados
e NABC (`nabc-lines`, 331 arq.) não são parseados em profundidade;
pressus/salicus/trigon são heurísticos (§7.5); barras embutidas contadas
à parte.

### 8.2 Tamanho e densidade

| Medida | Valor |
|---|---|
| Arquivos analisados | 20.587 |
| Tamanho total | 17,49 MB; média 850 bytes; mediana 665; p90 1.483; p99 3.223; máximo 31.838 |
| Grupos `(…)` no total | 1.707.786 (média 83,0/arquivo) |
| Grupos com notas (sílabas cantadas) | 1.462.504 |
| Notas aproximadas | **2.750.528** (média 133,6/arquivo) |
| Palavras do corpo | média 50,0; mediana 34 |

Um canto típico é, portanto, um arquivo de <1 KB com ~80 sílabas e ~130
notas — leve para carregar, parsear e tocar no telemóvel; o custo do app
está no índice/busca, não no canto individual.

### 8.3 Códigos mais frequentes (ocorrências / arquivos)

| Código | Significado | Occ. | Arq. | % arq. |
|---|---|---:|---:|---:|
| `/` | corte neumático | 137.352 | 9.188 | 44,6 |
| `.` | punctum mora | 106.606 | 9.876 | 48,0 |
| `v` | virga explícita | 83.911 | 10.829 | 52,6 |
| `'` | ictus | 79.938 | 7.835 | 38,1 |
| `!` | fronteira sem espaço | 72.192 | 10.133 | 49,2 |
| `_` | episema horizontal | 49.809 | 7.616 | 37,0 |
| `w` | quilisma | 34.823 | 7.515 | 36,5 |
| `~` | liquescente diminutivo | 27.698 | 9.965 | 48,4 |
| `//` | corte grande | 25.353 | 3.550 | 17,2 |
| `x` | bemol | 22.335 | 6.664 | 32,4 |
| `..` | mora dupla | 10.320 | 4.658 | 22,6 |
| `>` | liquescente desc. aumentativo | 10.166 | 4.154 | 20,2 |
| `o` | oriscus | 8.796 | 2.543 | 12,4 |
| `s` | stropha | 5.453 | 780 | 3,8 |
| `O` | oriscus invertido | 2.936 | 921 | 4,5 |
| `-nota` | initio debilis | 2.376 | 818 | 4,0 |
| `V` | virga à esquerda | 1.403 | 310 | 1,5 |
| `@` | suprime virga | 1.289 | 457 | 2,2 |
| `y` | natural | 1.194 | 726 | 3,5 |
| `+` | custos na pauta | 917 | 323 | 1,6 |
| `r` | punctum cavum | 842 | 213 | 1,0 |
| `<` | liquescente asc. aumentativo | 738 | 442 | 2,1 |
| `#` | sustenido | 283 | 46 | 0,2 |
| `q` | pes quadratum | 147 | 90 | 0,4 |

Leitura: metade dos cantos usa virga explícita, mora, liquescente e
fronteira `!`; um terço usa quilisma, episemas e bemol. Um parser que
trate bem os 12 primeiros códigos cobre a esmagadora maioria do
repertório; a cauda (`q`, `r`, `#`, `W`) pode degradar graciosamente.

## 9. Exemplos reais do corpus (incipits conhecidos)

| Id GregoBase | Canto | Trecho GABC | O que ilustra |
|---:|---|---|---|
| 2435 | Salve Regina (simple tone), Ant., modo 5, Liber p. 279 | `(c4) SAl(c)ve,(e) Re(g')gí(h)na,(g.) *() ma(h)ter(j')…` | silábico, ictus, `*()` entrada do coro, mora |
| 2715 | Salve Regina (solene), modo 1, Liber p. 276 | `(c4) SAl(hhgh)ve,(d.) *(,) Re(hg)gí(fe/fgf)na,(e[ll:1]d..)` | melisma inicial, corte `/`, mora dupla, instrução `[ll:1]` |
| 1198 | Dies irae, Seq., modo 1 | `(c4) DI(f)es(e) i(f)rae,(d) di(e)es(c) il(d)la,(d.) (;)` | leitura direta Sol–Fá–Sol–Mi; barras de hino |
| 3020 | Adoro te devote, Hymn., modo 5 | `(cb3) AD(d)ó(f')ro(h) te(h') de(h)vó(hi)te,(h.) (,)` | clave com bemol `cb3`, podatus `hi` |
| 168 | Kyrie XVII C, modo 6 | `(c4) KY(f)ri(gfg)e(h.) * e(ixjvIH'GhvF'E)lé(ghg')i(g)son.(f.) <i>iij.</i>(::)` | bemol `ix`, climacus `IHG`, virga, repetição `iij.` |
| 298 | Sanctus XVIII | `(c3) SAn(g)ctus,(gf..) *(,) San(e')ctus(f) Dó(g')mi(g)nus…` | clave `c3`, mora dupla, silábico |
| 344 | Credo I, modo 4 | `(c4) CRe(g)do(e') in(f) u(d)num(e') De(g)um,(h.) (::) Pa(ixhi)trem…` | recitação, bemol `ix` antes de `hi` |
| 681 | Stabat Mater, Seq., modo 2 | `(f3) STa(f)bat(e) Ma(f)ter(fg) do(i)lo(h)ró(g)sa(f.) (;)` | clave de fá `f3` |
| 2923 | Veni Creator Spiritus, Hymn., modo 8 | `(c3) VE(e[alt:Hic genuflectitur.])ni(f) Cre(e[ll:1]d)á(e)tor(fe)…` | texto acima da pauta `[alt:…]` (genuflexão) |
| 36 | Te Deum (sec. mor. Rom.), modo 3 | `(c4) TE(e) De(gh)um(h) lau(hg)dá(h!iwj)mus :(ih..) *(;)` | quilisma `iwj`, fronteira `!`, entrada do coro |
| 79 | Rorate caeli, Intr., modo 1, Liber p. 353 | `(c4) RO(cd)rá(ixdh'!iv)te(h') (,) * cae(hjjh)li(h_g) dé(h!iwj)su(j.i!jwkjk)per,(kj..)` | melisma, episema `h_g`, quilisma, bemol |
| 1310 | Pange lingua… Corporis, Hymn., modo 3 | `(c4) PAn(e)ge(e') lin(f)gua(e[ll:1]d) glo(g')ri(g)ó(hj)si(j.) (,)` | hino silábico com ictus frequentes |
| 1086 | Victimae paschali, Seq., modo 1 | `(c4) VI(d)cti(c)mae(d) pa(f)schá(g)li(f) lau(e)des(d.) *(,)` | sequência, podatus/clivis simples |
| 2176 | Tantum ergo, Hymn., modo 3 | `(c4) TAn(e)tum(e') er(f)go(e[ll:1]d) Sa(g')cra(g)mén(hj)tum(j.) (,)` | idem, final de Pange lingua |
| 1 | Laudem Domini, Alleluia, modo 1 | `(c4) AL(dc~)le(c/e'gF'EC'd)lú(dc/fg!hvGF'g){ia}.(g.) (;) * <i>ij.</i>…` | cephalicus `dc~`, `{ia}`, melisma de Alleluia, `<sp>V/</sp>` no versículo |


## 10. De GABC a áudio: ajudar a cantar sem mentir sobre o ritmo

### 10.1 Pipeline recomendado

1. **Parsear por sílaba**, não por regex solta: texto + grupo de códigos,
   mantendo índice na fonte (para destaque sincronizado, §11).
2. **Estado corrente**: clave (`c`/`f`, linha, bemol na clave), alterações
   ativas (altura → bemol/natural, com âmbito palavra/barra), palavra e
   frase correntes.
3. **Extrair notas** de cada grupo: letras `a`–`m`/`A`–`M` por ordem,
   ignorando portadoras de alteração (`ix` não é nota), custos (`+`,
   `z0`), barras, instruções `[...]` e separadores (`/`, `!`, espaço —
   mas guardando-os como fronteiras de neuma).
4. **Altura diatônica** pela fórmula da §4.3; aplicar bemol da clave
   (`cb` → si♭) e alterações ativas; converter grau+oitava para MIDI/
   frequência com uma **altura de partida escolhida pelo utilizador**
   (transposição livre — o canto não tem altura absoluta).
5. **Durações relativas** (§10.2) e pausas das barras; agendar com
   Tone.js (`Tone.Synth` + `Tone.Transport`, como já faz `util.js`) ou
   WebAudio simples (`js/tones.js`, que até tem afinação pitagórica
   opcional via `localStorage['pyth']`/`?pythagorean`).
6. **Destacar** nota/sílaba corrente no SVG ao mesmo tempo (§11) e
   permitir tocar a partir de qualquer nota, repetir frase, abrandar.

### 10.2 Durações: o que já existe no repositório

`util.js` já traz um motor completo (`playScore`, `getNoteDuration`,
`getPressus`, `getIsSalicus`, `getIsApostropha`), usado nas ferramentas
do jgabc (Propers/Transcriber carregam `js/Tone.min.js` + `js/tones.js`
antes de `util.js`). Regras dele, em unidades de nota (1 = valor base;
tempo por defeito 165 BPM, unidade = semínima do Tone):

| Situação | Duração |
|---|---:|
| Nota normal | 1 |
| Com punctum mora (`.`) | 2 |
| Nota antes de mora dupla, de quilisma ou 2.ª nota do salicus (Solesmes) | 1,8 |
| Com episema horizontal | 1 + 0,9/n (n = notas episemadas vizinhas) |
| Barra inteira/dupla (`:`/`::`) | pausa de 2 (barra de meio: 1; vírgula: sem pausa) |
| Pressus / apostropha (uníssono fundido) | soma das durações, um só ataque |
| Ictus (`'`) isolado | sem efeito de duração (correto: é apoio, não acento) |

Isto é uma **interpretação de estudo** razoável e já testada no ecossistema
jgabc. Melhorias possíveis, por ordem de valor para o corista:
(a) respiração audível/opcional nas barras; (b) alongamento final de
frase mesmo sem mora; (c) liquescente mais curta e ligada à sílaba
seguinte; (d) *initio debilis* como apojatura curta; (e) modo “só a
primeira nota de cada sílaba” (esqueleto melódico) e modo “nota a nota
com nome” (dó–ré–mi falado/mostrado).

### 10.3 Armadilhas de altura

- **Mudança de clave dó↔fá**: a posição na pauta mantém-se, a oitava pode
  saltar se se aplicar a fórmula ingenuamente. O exsurge local já resolve
  isto: `score.getPlaybackPitches()` devolve a altura *cantada* de cada
  nota (a oitava vem do custos antes da mudança), e `util.js` usa-a em
  vez da altura escrita. **Reutilizar, não reimplementar.**
- **Bemol “longe” da nota**: em melismas o sinal pode vir muito antes da
  nota afetada (`ix` no início do grupo, nota vários graus depois).
  Âmbito: palavra/frase até à barra (§6.3) — implementar estado, não
  “próxima nota”.
- **Si natural implícito**: fontes diferentes tratam o si de forma
  diferente (cf. Sanctus XVIII, §4.3). Não “corrigir” automaticamente;
  no máximo assinalar.
- **Transposição por modo/final**: escolher a altura de partida pelo
  âmbito do canto (o `calculateDefaultStartPitch` local centra o âmbito
  em torno de sol acima do dó central) e deixar o utilizador subir/descer
  por semitom e por grau.

### 10.4 O que é genuinamente ambíguo (dizer ao utilizador)

- **Ritmo**: a notação quadrada não fixa durações além de mora/episema;
  Solesmes (ritmo livre, ictus de Mocquereau), semiologia (nuances dos
  manuscritos antigos) e mensuralismo (proporções 1:2) divergem. O áudio
  do app é um *modelo de estudo*, com tempo e regras ajustáveis.
- **Quilisma/oriscus/strophicus**: a execução histórica exata é
  conjectural; o prático é leveza + alongamento do vizinho (quilisma/
  oriscus) e repercussão no mesmo grau (strophicus).
- **Repetições e estrutura**: `<i>ij.</i>`, versos de hino numerados,
  antífona–salmo–antífona, *euouae* e differentia não estão “executados”
  no arquivo — o app pode oferecer “tocar com repetições” como opção,
  mas a forma litúrgica completa depende do dia/ofício.
- **Texto sob melisma**: `{ia}`, elisões `<e>` e vogais prolongadas
  pedem decisão de dicção que o código só sugere.

## 11. Renderização interativa por neuma/sílaba (exsurge)

### 11.1 O que o app já faz

`liber.js` renderiza cada canto assim (e só assim, por agora):

```js
var ctxt = makeExsurgeChantContext();          // util.js: fonte, cores, quebra ótima
ctxt.width = Math.max(320, detailScore.clientWidth || 900);
var mappings = exsurge.Gabc.createMappingsFromSource(ctxt, stripHeader(gabc));
var score = new exsurge.ChantScore(ctxt, mappings, true);
score.performLayout(ctxt);
detailScore.appendChild(score.createSvgNode(ctxt));
```

Nota: `liber.html` carrega `util.js` e `exsurge.min.js`, mas **não**
carrega `jquery.min.js`, `js/Tone.min.js` nem `js/tones.js` (ao contrário
de `propers.html`/`transcriber.html`). Por isso o motor de reprodução de
`util.js` está inativo na página do Liber (`playScore` vira função vazia
sem Tone). Ativar áudio ali é, em grande parte, carregar esses três
scripts e ligar um botão ao `score` já renderizado.

### 11.2 O que o exsurge expõe (verificado no código local)

- `exsurge.Gabc.createMappingsFromSource(ctxt, fonteSemCabeçalho)` →
  *mappings* (palavras/sílabas com notações e letras), a ponte entre
  fonte GABC e desenho.
- `new exsurge.ChantScore(ctxt, mappings, true)`, `score.performLayout(ctxt)`,
  `score.createSvgNode(ctxt)` → SVG; `score.notations` (lista plana de
  notações), `score.svg`.
- Cada notação/neuma: `notation.notes` (notas), `notation.lyrics`
  (sílabas), `notation.mapping`, `neume.hasLyrics()`, `neume.trailingSpace`;
  classes próprias (`exsurge.Torculus`, `exsurge.PesSubpunctis`,
  `exsurge.QuarterBar`, `HalfBar`, `FullBar`, `DoubleBar`…).
- Cada nota: `note.pitch` (`exsurge.Pitch`: `step`, `octave`, `toInt()`,
  `transpose()`), `note.shape` (`exsurge.NoteShape.Quilisma`…),
  `note.morae`, `note.episemata`, `note.ictus`, `note.isAccidental`,
  `note.neume`, `note.svgNode` (o `<use>` no SVG).
- `score.getPlaybackPitches()` → mapa nota → altura cantada (resolve
  clave/oitava/alterações) — a fonte certa para áudio e para mostrar
  “que nota é esta”.
- No SVG, cada glifo e cada sílaba trazem `source-index` (índice na fonte
  GABC) e os `<use>` têm `.source` apontando para o objeto nota/neuma —
  é assim que `util.js` implementa clique numa nota, menu de contexto,
  “tocar daqui”, nome da nota, âmbito e destaque `.active` sincronizado
  com a reprodução (incl. tratamento especial das duas metades do
  porrectus: classes `porrectus-left`/`porrectus-right`).

### 11.3 Desenho de interação recomendado (por cima disto)

1. **Tocar/pausar, tempo, altura de partida** — reutilizar `playScore`/
   `playPauseScore`/`stopScore`/`setTempo` de `util.js`; destacar nota
   (`.active` no `<use>`) e sílaba (texto) em simultâneo, com
   *scroll* suave para a linha corrente.
2. **Clicar numa nota** → ouvir a nota, ver nome (dó/ré/… + oitava),
   nome do neuma (classe exsurge ou classificação §7) e “tocar daqui”.
3. **Modos de estudo**: sílaba a sílaba (avançar manualmente), frase a
   frase (entre barras), esqueleto (1.ª nota de cada sílaba), lento com
   contagem de ictus opcional.
4. **Legenda viva**: ao passar/clicar, explicar o sinal (ictus, episema,
   mora, quilisma, liquescente, custos, barra) com a frase curta da §7.6
   — é aqui que o app vira “amigável” em vez de só “tocar MIDI”.
5. **Estrutura litúrgica**: destacar `*` (entrada do coro), ℣/℟,
   repetições `ij.` e o *euouae*; oferecer repetir a antífona após o
   salmo quando aplicável.
6. **Acessibilidade**: tamanho da pauta, contraste (o contexto local já
   usa `currentColor`/variáveis de tema), nomes de nota em português e
   em solfejo, teclado (espaço = tocar/pausar, setas = nota/frase).

Cuidados: o SVG do exsurge partilha glifos via `<use>` (o destaque tem de
ir para o `<use>`, não para o glifo partilhado); a quebra de linhas é
recalculada por largura (`ctxt.lineBreaking = 'optimal'`), logo índices
de linha não são estáveis entre ecrãs — ancorar sempre em nota/sílaba/
`source-index`, nunca em posição absoluta.

## 12. Resumo executivo para decisões do app

1. **Três claves e doze códigos** cobrem quase tudo: tutorial e parser
   devem otimizar para `c4`/`c3`/`f3`, punctum, podatus, clivis,
   torculus, climacus, mora, ictus, episema, quilisma, liquescente,
   bemol e barras.
2. **Áudio já existe** no ecossistema local (`util.js` + Tone.js +
   `getPlaybackPitches()`); falta ligá-lo na página do Liber e dar-lhe
   controlos amigáveis. Não reimplementar altura/oitava/alterações.
3. **Destaque sincronizado já é possível** via `note.svgNode` +
   `source-index` + `.active`; o porrectus precisa do tratamento de duas
   metades já presente.
4. **Não prometer ritmo “correto”**: apresentar durações como modelo de
   estudo ajustável (Solesmes por defeito), com as ambiguidades da §10.4
   ditas em linguagem simples.
5. **Metadados fiáveis** são incipit, uso, modo/differentia, livro/página
   e transcritor; ocasião litúrgica e forma completa (repetições, salmo)
   vivem fora do `.gabc`.
6. **Cauda longa graciosa**: NABC (331 arq.), sustenido, `q`/`r`,
   polifonia e instruções `[...]` devem degradar sem quebrar a leitura
   nem o áudio do resto do canto.
