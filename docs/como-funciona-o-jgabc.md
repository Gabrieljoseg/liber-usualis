# Como funciona o JGABC (Chant Tools) — mapa profundo

Estudo da noite de 2026-12-30, sobre o projeto em
`~/workspace/projects/liber-usualis` (clone do `bbloomf/jgabc` 1.19.5 +
camada Liber). Diretriz do Gabriel que organiza tudo: **o aplicativo é o
Chant Tools melhorado, reutilizando o que já está pronto; nada de
renderizador paralelo** — foi um renderizador paralelo nosso que gerou
partituras invisíveis (SVG com tamanho `-Infinity`, por faltar a etapa
`layoutChantLines` que a Propers Tool faz).

## 1. As ferramentas

| Página | O que faz | Arquivos |
|---|---|---|
| `liber.html` | Porta de entrada fina em português: **Cantos do dia**, partes do Liber, catálogo do Gabriel, busca em todo o GregoBase. Não renderiza partitura. | `liber.js`, `folha-do-dia.js`, `cantos-adicionais.js` |
| `propers.html` | **Propers Tool**: monta e renderiza a missa do dia peça após peça (próprio + ordinário + leituras), áudio, clique na nota, Quick PDF, link compartilhável. É a folha do dia. | `propers.js` (~4.965 linhas), `propersdata.js`, `ordinarydata.js`, `lectiones.js`, `liber-neumas.js` |
| `transcriber.html` | GABC Transcription Tool: edita GABC e renderiza/toca; aceita o canto no hash — é para onde a busca/catálogo mandam um canto avulso. | `transcriber.html.js`, `util.js`, `exsurge.min.js` |
| `psalmtone.html` | Psalm Tone Tool: aplica tom de salmo a texto apontado; motor da salmodia assistida. | `psalmtone.js`, `psalmtone.html.js` |
| `readings.html` | Readings Tool: leituras cantadas (tons de epístola/evangelho etc.). | `readings.js`, `lectiones.js` |
| `faq.html`, `gabc-files.html`, `legacy.html` | Ajuda, lista de arquivos GABC, versão antiga. | — |
| `index.html` | Redireciona para `liber.html`. | — |

Bibliotecas compartilhadas: `exsurge.min.js` (renderização em notação
quadrada), `util.js` (~1.791 linhas: áudio, clique, barras de
ferramentas da nota, PDF), `js/Tone.min.js` + `js/tones.js` (síntese),
`jquery.min.js`, `css/bootstrap.min.css`, `style.css`, `theme.css` +
`js/theme.js` (modo escuro), fontes em `fonts/` (Crimson Text etc.).

## 2. Dados — medido em 2026-12-30

Contagens obtidas carregando os arquivos de dados em Node e contando em
disco (método reproduzível; não são estimativas de memória):

| Conjunto | Medido |
|---|---|
| Chaves do Próprio do Tempo (`sundayKeys` + `ultimaeDominicaePostPentecosten`) | 139 + 5 |
| Chaves de santos (`saintKeys`) | 300 |
| Outras missas (`otherKeys`: votivas, comum, Mortos…) | 43 |
| Entradas de `proprium` (dia → peças, com `ref` de remissiva) | 632 |
| Cantos distintos referenciados pelo proprium (IDs) | 1.007 |
| Missas do Kyriale (`massOrdinary`) | 21 (XVIII + ad libitum) |
| Peças ad libitum (`ordinaryAdLib`) | aspersão 6, Kyrie 11, Glória 4, Credo 8, prefácio 3, Sanctus 3, Agnus 2, Benedicamus 1, Ite 1 |
| Leituras (`lectiones`) | 461 dias |
| Arquivos `.gabc` no repositório (`gabc/`) | 1.654 |
| Catálogo em português do Gabriel (`cantos-adicionais.js`) | 253 cantos, 23 seções |
| Corpus GregoBase local (`data/gregobase/by-id/`, fora do git) | 20.587 cantos com GABC (~206 MB com o conjunto por fonte) |
| Arquivos do corpus com `nabc-lines` (São Galo transcrito) | 331 |

Leitura: **o JGABC já contém basicamente o próprio da missa do Liber**
(tempo, santos, comum, Kyriale, leituras) e o GregoBase local contém
praticamente todo o repertório cantado que falta (antífonas do ofício,
hinos, responsórios). O que falta para “Liber Usualis completo” é sobretudo
**organização e navegação** (ofício montado, apêndices, rubricas,
comemorações), não matéria-prima. Ver `docs/plano-liber-final.md`.

## 3. Pipeline de renderização (exsurge)

1. O GABC (cabeçalho + corpo) é analisado em *mappings* sílaba a sílaba.
2. `new exsurge.ChantScore(ctxt, mappings, useDropCap)` cria a partitura;
   anotação (“Intr. II”, de `office-part` + `mode`) e referência
   (`commentary: Ps 8: 3, 2`) vêm do cabeçalho — `propers.js:makeAnnotation`
   (~linha 2933) e `makeAnnotationArrayFromHeader` (~175).
3. **Layout em duas etapas** (`propers.js` ~3140): `score.performLayout(ctxt)`
   e depois `score.layoutChantLines(ctxt, largura)`. Pular a segunda foi
   exatamente o defeito da nossa folha paralela: SVG com geometria
   `-Infinity`, invisível. Quem renderiza é sempre este caminho.
4. O SVG resultante guarda `svg.source` = a partitura; cada neuma é um
   `<use source-index="N">` cujo elemento do DOM carrega `element.source`
   (objeto `Note` com `.neume`, `.pitch`, `.svgNode`). É esse mapa que
   permite clicar numa nota e saber altura, sílaba e grupo GABC
   (`Neumas.grupoDoIndice`, `neumas.js`).

## 4. Áudio e clique na nota

- `util.js:getPlaybackPitchData(score)` (~830) resolve as alturas que
  soam; `score.defaultStartPitch` é a altura inicial sugerida pelo âmbito
  e ajustável (transposição) — `calculateDefaultStartPitch` e a barra da
  nota em `util.js` ~1564–1624.
- Reprodução com destaque sincronizado de nota/sílaba e durações
  solesmianas vive em `util.js` (`playScore`); o som é Tone.js
  (`js/tones.js`), destravado no gesto do usuário (`Tone.start()` +
  unmute), pensando no iPhone.
- Toque: `window.findChantElementNear(svg, pageX, pageY)` (`util.js:1460`)
  acha a nota mais próxima do dedo; a Propers Tool cancela se o dedo
  rolar mais de ~10px (`propers.js` ~4923) — rolar a página nunca dispara
  nota.
- Nossa camada `liber-neumas.js` pendura a explicação do neuma nesse
  mesmo clique (`use[source-index]`), sem renderizar nada.

## 5. Estado, hash, PDF, tema

- Cada ferramenta guarda o estado no hash e o link é compartilhável:
  Propers usa `#saint=Dec28#ordinary=15`, `#sunday=Pent12#ordinary=11`,
  `#tempus=Quad` (`propers.js:parseHash` ~171); a entrada usa
  `#hoje/AAAA-MM-DD` e `#cantos-do-dia`.
- `folha-do-dia.js` é lógica pura (sem DOM): traduz a data no calendário
  de 1962 para a chave/Kyriale que a Propers entende (`linkPropers`),
  título e resumo em português (`tituloPortugues`, `resumoPortugues`),
  com precedência simplificada declarada nos avisos e a correção dos dias
  na Oitava do Natal (29–31 dez = *Puer natus*, santo só como comemoração).
- Quick PDF gera o folheto no navegador a partir das peças mostradas
  (`propers.html#lnkPdfQuick`, lógica em `propers.js` ~786).
- Tema escuro: `theme.css` + `js/theme.js`, botão `.dark-mode-toggle` em
  todas as ferramentas.

## 6. Testes e deploy

- `node tests/test-liber.js` — lógica da entrada, folha do dia (datas
  conhecidas, Oitava, Cinzas), neumas, catálogo e busca GregoBase com
  stub de DOM. Passa.
- Suíte do upstream: baseline conhecido **211 pass / 9 fail** (falhas
  pré-existentes do jgabc, não regressões nossas).
- Verificação visual: Chrome headless real, viewport de celular
  (390×844), geometria SVG finita/positiva, contagem de partituras e
  notas clicáveis, clique testado. Em 2026-12-30: entrada mostra
  “30 de dezembro — VI die infra Octavam Nativitatis”; a Propers abre com
  10 partituras / 1.430 notas (30 dez), 10/1.949 (domingo comum),
  10/1.742 (Natal), 9/1.409 (Cinzas, sem Glória, com trato).
- Deploy: GitHub Pages via Actions (`.github/workflows/static.yml`) a cada
  push na `master` de `Gabrieljoseg/liber-usualis`; os 20.587 `.gabc`
  ficam locais (fora do git) e o site busca o canto na API do GregoBase
  quando o arquivo não está no repositório.

## 7. Onde mexer para cada coisa

- Missa do dia / calendário 1962 → `folha-do-dia.js` (tradução) +
  `propersdata.js`/`ordinarydata.js` (dados) + `propers.js` (montagem).
- Explicação de neuma → `neumas.js` + `liber-neumas.js`.
- Catálogo em português → `cantos-adicionais.js`.
- Busca GregoBase → `liber.js` + `data/gregobase/index.json` fatiado.
- Salmodia → `psalmtone.js`; leituras → `readings.js`/`lectiones.js`.
- Semiologia de São Galo → ver `docs/semiologia-sao-galo.md` (NABC).
