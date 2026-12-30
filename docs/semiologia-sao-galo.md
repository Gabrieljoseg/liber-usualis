# Semiologia de São Galo no JGABC — estudo e desenho da feature

> Estudo de 2026-12-30, a pedido de Gabriel, sobre a camada de notação
> adiastemática de São Galo (St. Gallen) sobre a notação quadrada do
> Liber Usualis digital. **Referência editorial principal, por decisão
> de Gabriel: o *Graduale Triplex* (Solesmes, 1979).** Este documento
> não implementa nada; ele mede o corpus local, verifica fontes e
> licenças, e desenha dados, renderização, UX e fases verificáveis.
> Nenhum neuma é inventado: sem fonte transcrita, a camada não aparece.

## 0. Resumo executivo

1. **O modelo é o *Graduale Triplex*.** Ele imprime três escritas
   alinhadas sílaba a sílaba: no meio, a notação quadrada do *Graduale
   Romanum* (alturas exatas); **acima da pauta, em preto, os neumas de
   Laon 239**; **abaixo da pauta, em vermelho, os neumas da família de
   São Galo** (Einsiedeln 121, Cod. Sang. 359, 339 e outros, conforme o
   canto). É esse desenho — quadrada no centro, camada antiga ligável
   ao lado, sigla do manuscrito visível — que a feature deve imitar,
   e não uma invenção de interface.
   - *Nota de correção:* a instrução inicial deste estudo trazia as
     posições invertidas (São Galo acima/vermelho, Laon abaixo/preto).
     As fontes conferidas dizem o contrário — Laon preto **acima**,
     São Galo vermelho **abaixo** — e é isso que este documento segue.
     Se Gabriel preferir São Galo acima por legibilidade no celular,
     isso é uma decisão de UX consciente, não o modelo do Triplex, e
     deve ser rotulada como tal na interface.
2. **Os dados já existem em parte.** Dos 20.587 arquivos locais do
   GregoBase (`data/gregobase/by-id/`), **331 (1,61%) têm
   `nabc-lines: 1`** — transcrição NABC (a linguagem do Gregorio para
   neumas adiastemáticos) sílaba a sílaba. Destes, **159 ids únicos
   são variantes nomeadas “triplex”** no GregoBase (160 arquivos em
   `data/gregobase/by-source/`, um id repetido), ou seja, transcritos
   tendo o Triplex como referência; e 137 citam explicitamente o
   antifonário de Hartker (Cod. Sang. 390/391) no cabeçalho.
3. **O renderizador já sabe desenhar NABC; falta a fonte de glifos.**
   O `exsurge.min.js` do repositório já contém parser, layout e
   desenho SVG de NABC (módulo `Exsurge.Nabc.ts`, visível no
   source-map), com `ctxt.nabcFonts`, `ctxt.nabcVisibility`
   (`visible`/`invisible`/`phantom`), `ctxt.nabcAlignment` e classes
   SVG `nabc nabc-1`/`nabc-2`. Mas `nabcFonts` nasce vazio — “with
   none, NABC isn't drawn” — e nenhum arquivo de glifos
   (`nabc-gregall`/`nabc-gresgmodern`) está no repositório. Sem
   glifos, a camada simplesmente não é desenhada.
4. **Há um bug de caminho a corrigir antes de qualquer desenho:** a
   Propers Tool remove o cabeçalho do GABC antes de chamar
   `createMappingsFromSource` (`propers.js`, `updateExsurge`), logo o
   exsurge nunca vê `nabc-lines` e pode ler o `|` do NABC como haste
   de *punctum inclinatum*. A Transcription Tool passa o arquivo
   inteiro (cabeçalho incluído), mas sem fonte de glifos também não
   desenha. Ligar a feature = preservar o cabeçalho (ou ao menos
   `nabc-lines`) + fornecer os glifos + interruptor na interface.
5. **Canto-modelo do protótipo: *Ad te levavi*** (intróito do I
   Domingo do Advento, GregoBase **18853**, variante “triplex”, 74 de
   102 grupos com NABC) — repertório do Triplex, canto conhecido,
   tamanho manejável. Segundo modelo, para o ofício e com fonte
   manuscrita explícita no cabeçalho: ***O Adonai*** (GregoBase
   **8306**, Cod. Sang. 390, p. 40; 54 de 69 grupos com NABC).
6. **Direitos, em uma frase:** os neumas medievais são domínio
   público; a transcrição, a seleção e a editoração do Triplex são
   obra protegida da Abadia de Solesmes. Não copiar páginas/imagens
   do Triplex para o repositório público. O caminho legítimo é
   transcrever/conferir a partir dos manuscritos-fonte que o próprio
   Triplex indica (fac-símiles no e-codices, imagens em geral
   CC BY-NC 3.0 ou Public Domain Mark, conforme a biblioteca),
   usando o Triplex como conferência e citando a fonte por canto.

## 1. O que a notação de São Galo ensina que a quadrada não mostra

A notação quadrada (séc. XII em diante, fixada pela Edição Vaticana)
diz **que alturas** cantar e como agrupá-las em neumas, mas achatou
quase tudo o que dizia **como** cantar: peso, impulso, articulação,
ligação com a consoante seguinte. Os neumas adiastemáticos de São
Galo (séc. X, escritos *in campo aperto*, sem pauta) fazem o inverso:
não fixam alturas exatas — pressupõem a melodia sabida de cor —, mas
registram com precisão o gesto: onde a voz pousa, onde corre, onde
repercute, onde se funde na consoante. É essa a intuição da
semiologia de Dom Eugène Cardine: cada forma neumática é um sinal
com valor rítmico-expressivo próprio, não apenas um contorno.

Concretamente, a camada de São Galo acrescenta cinco coisas que a
quadrada do Liber não mostra (ou mostra só pela interpretação
editorial de Solesmes, episemas e ictus de Mocquereau):

### 1.1 Ritmo e peso relativo (não métrica)

- **Virga × tractulus/punctum.** Uma sílaba com uma só nota pode vir
  escrita como *virga* (`vi`, haste) ou *tractulus* (`ta`, traço
  horizontal). Na quadrada, ambas viram o mesmo quadrado. Em São
  Galo, a escolha não é decorativa: a virga tende a marcar nota de
  apoio/chegada; o tractulus, nota mais leve, de passagem ou de
  recitação. No corpus local, `vi` e `ta` são os dois descritores
  mais frequentes (ver §4) — ou seja, a distinção atravessa quase
  cada sílaba.
- **Episema** (modificador `-` no NABC): um tracinho acrescentado ao
  neuma que pede alongamento/tenuto daquela nota ou grupo —
  `cl-` (clivis episemática: as duas notas pousam), `vi-`, `ta-`.
  A quadrada de Solesmes também tem episema horizontal, mas é sinal
  editorial moderno; o episema de São Galo é o testemunho medieval,
  e nem sempre coincide com o de Solesmes.
- **Formas “quadradas” × “redondas” do mesmo neuma** (ex.: *pes
  quadratus* × *pes rotundus*): para Cardine, a forma mais angulosa/
  apoiada indica valores mais plenos (tempo silábico normal ou
  aumentado) e a forma redonda/fluida, valores diminuídos. É a base
  da leitura semiológica de que notas dentro de um neuma são em
  geral mais leves que a nota isolada de uma sílaba, e de que a
  última nota do grupo tende a recuperar peso.
- **Letras significativas de tempo:** `c` (*celeriter*, depressa),
  `t` (*tenete*, segurar), `m` (*mediocriter*, moderadamente),
  `x` (*expectare*, esperar) etc. (§1.4). São instruções de andamento
  local que a quadrada perdeu por completo.

Exemplo local — *Scientes* (9907, antífona do I Domingo do Advento,
Cod. Sang. 390, p. 7): `Sci(fe|cl)en(d|ta>)tes(f|vs) qui(d|ta)a(dc|cl)
ho(d|vi)ra(de|pe) est(e|ta)`. Na quadrada é uma linha quase silábica
e monótona; em São Galo, *ho-* recebe `vi` (apoio: “hora”), as
sílabas de recitação recebem `ta`, e *Sci-* e *-a* descem em `cl`.
O fraseado está escrito; na quadrada, ele teria de ser adivinhado.

### 1.2 Articulação e agrupamento (quebra neumática)

- **Como o melisma se reparte.** Na quadrada, um melisma longo é uma
  cadeia de quadrados e losangos; onde um gesto termina e outro
  começa é inferência. Em São Galo, a escrita separa os elementos
  (no NABC: espaços `/`, `//` e a quebra neumática, modificador `G`
  e formas como `clG`, `toG`), mostrando as “respirações internas”
  do melisma — onde o cantor relança sem rearticular a sílaba.
- **Repercussão × fusão.** *Stropha/distropha/tristropha* (`st`,
  `ds`, `ts`), *bivirga/trivirga* (`bv`, `tv`) e *trigonus* (`tg`)
  mandam repercutir levemente a mesma altura; *pressus* (`pr`, `pi`)
  manda o contrário: pressionar/fundir duas notas do mesmo grau num
  só som apoiado. A quadrada distingue parte disso (stropha vira
  sinal próprio), mas pressus e trigon, por exemplo, ficam quase
  ilegíveis só pelo código quadrado (cf. `docs/gabc-e-neumas.md`
  §7.5). Em São Galo são formas distintas e frequentes: no corpus,
  `ts` aparece em 107 arquivos, `bv` em 95, `pr` em 85, `tg` em 59.
- **Quilisma e oriscus no contexto.** O *quilisma* (`ql`, `qi`) e o
  *oriscus* (`or`) já existem na quadrada, mas São Galo mostra o
  entorno: *pes quassus* (`pq`, oriscus que “empurra” para a virga),
  *salicus* (`sa`, apoio na nota do meio), *virga strata* (`vs`).
  Isso decide onde está o apoio de uma subida — informação que o
  ictus editorial de Solesmes às vezes coloca em outro lugar.

### 1.3 Liquescência (a nota que se funde na consoante)

Quando a sílaba termina em consoante líquida ou nasal (*l, m, n, r*)
ou ditongo, São Galo escreve formas liquescentes: a última nota
“derrete” na consoante. No NABC: `>` liquescência aumentativa,
`~` diminutiva (ex.: `cl>` *ancus*, `pe~`/`pe>` *epiphonus*,
`ta>`, `vi>`). A quadrada conserva parte disso (nota pequena `~`,
formas `<`/`>`), mas a camada antiga mostra também *qual* é a
liquescência e onde ela cai dentro do grupo — por exemplo em
*O Adonai* (8306): `Is(g|vihj)rael,(f|vihh)` e
`in(ec~|vi>lsi4) brá(e|vi)chi(f|vihj)o` — o `vi>` sobre o *in-* de
*in brachio* avisa que a nota se funde no *n* antes do *br-*.
Para o corista, isso é dicção: não destacar a nota liquescente como
se fosse uma nota “a sério”.

### 1.4 Letras significativas (*litterae significativae*)

Letrinhas junto ao neuma (no NABC, `ls` + abreviatura + posição
1–9 ao redor do neuma) com instruções de execução. As mais comuns
no corpus local (contagem aproximada, §4): `lsc` *celeriter*
(depressa, ~1.018 ocorrências), `lst` *tenete* (segurar, ~275),
`lsi` *iusum* (para baixo, ~216), `lss` *sursum* (para cima, ~194),
`lse` *equaliter* (no mesmo grau, ~191), `lsm` *mediocriter* (~115),
`lsl` *levare* (levantar, ~83), `lsx` *expectare* (esperar, ~69).
Há ainda `lsa`/`lsal` (*altius*), `lsd` (*deprimatur*), `lsf`
(*frendor*, com força/garganta conforme a leitura), `lsg` (*gutture*),
`lsp` (*parvum*, pouco), `lsv` (*valde*, muito) e combinações
(`lstb` *tenete bene*, `lsst` *sursum tenere*…).

Duas famílias de sentido: **tempo/peso** (`c`, `t`, `m`, `x`) e
**melodia** (`s`/`l` para cima, `i`/`d` para baixo, `e` igual) —
estas últimas preciosas porque corrigem a ambiguidade adiastemática
justamente onde o salto é inesperado. Exemplo clássico citado na
literatura: no ofertório *Illumina* (Einsiedeln 121), a mesma figura
bivirga+climacus recebe `l` (*levate*: a segunda nota é mais alta do
que parece) num lugar e `e` (*equaliter*: a primeira nota do
climacus é a mesma da bivirga) em outro. Nada disso sobrevive na
quadrada.

### 1.5 O que São Galo **não** ensina (honestidade da camada)

- **Alturas exatas e intervalos:** adiastemático por definição. A
  camada antiga não substitui a pauta; ela a comenta. Divergências
  entre o contorno antigo e a melodia quadrada existem (a quadrada
  é de outra época e tradição) e devem ser mostradas como
  divergência, não “corrigidas” em silêncio.
- **Duração métrica:** semiologia não é mensuralismo. Os sinais
  indicam relações de peso (diminuído/normal/aumentado), não
  proporções fixas 1:2. A interface não deve transformar episema ou
  letra `t` em número de milissegundos nem em batida.
- **Interpretação fechada:** Cardine é uma leitura, contestada em
  pontos (mensuralistas, por exemplo, leem Laon de modo proporcional).
  A explicação ao toque deve dizer “na leitura semiológica…” onde
  houver disputa, e distinguir fato gráfico (“há um episema aqui”)
  de interpretação (“segure um pouco”).

## 2. O modelo: *Graduale Triplex* (Solesmes, 1979)

### 2.1 O que é

O *Graduale Triplex seu Graduale Romanum Pauli Pp. VI cura
recognitum et rhythmicis signis a Solesmensibus monachis ornatum,
neumis Laudunensibus (Cod. 239) et Sangallensibus (Codicum
San Gallensis 359 et Einsiedlensis 121) nunc auctum* (Abbaye
Saint-Pierre de Solesmes, 1979) é o *Graduale Romanum* de 1974
(notação quadrada com sinais rítmicos de Solesmes) acrescido de duas
camadas adiastemáticas alinhadas sílaba a sílaba:

- **acima da pauta, em preto:** Laon, Bibliothèque municipale 239
  (família de Metz/Laon);
- **abaixo da pauta, em vermelho:** família de São Galo —
  principalmente Einsiedeln 121 e Cod. Sang. 359, com recurso a
  outros manuscritos sangalenses conforme o canto (339, 376,
  390/391…).

A transcrição dos neumas antigos é de **Marie-Claire Billecocq e
Rupert Fischer**; o empreendimento é filho da semiologia de Dom
Eugène Cardine (que já anotara um *Graduel neumé* com neumas de São
Galo sobre a edição de 1908). Dizer “ed. Fischer/Cardine” é aceitável
como abreviação, mas a atribuição precisa é Billecocq–Fischer, sob a
escola de Cardine.

### 2.2 Convenções a imitar

1. **Três camadas, uma sílaba de cada vez.** O alinhamento é
   silábico: cada grupo quadrado tem, acima e abaixo, o(s) neuma(s)
   antigos da mesma sílaba. É exatamente o que o NABC já codifica
   (`sílaba(gabc|nabc)`) e o que o exsurge já alinha por
   *notation/mapping*.
2. **Cor como código de camada.** Preto = Laon (acima), vermelho =
   São Galo (abaixo), preto na pauta = quadrada. No app: São Galo em
   vermelho de rubrica (respeitando tema claro/escuro e contraste),
   Laon — quando existir — em cor neutra acima. Cor nunca é o único
   código: cada camada tem nome e sigla legíveis (acessibilidade).
3. **Sigla do manuscrito por canto.** O Triplex indica, para cada
   peça, de que manuscrito vem cada camada. Siglas usuais:
   `L` = Laon 239; `C` = Cod. Sang. 359 (*Cantatorium*);
   `E` = Einsiedeln 121; `G` = Cod. Sang. 339; `SG` = Cod. Sang. 376;
   `H` = Hartker, Cod. Sang. 390/391. No app, a sigla vira selo junto
   ao título (“São Galo · E — Einsiedeln 121”) e entra na explicação
   ao toque. Sem sigla conhecida, diz-se “fonte não indicada na
   transcrição” — não se chuta.
4. **Tabela de neumas como chave de leitura.** O Triplex e a
   semiologia pressupõem a tabela de sinais (a de Cardine, base do
   NABC). No app, isso vira a legenda viva/toque-explica (§6.3), não
   uma página separada que ninguém abre.
5. **Sinais rítmicos de Solesmes podem recuar.** O próprio Triplex
   omitiu alguns sinais rítmicos onde eles se confundiriam com
   neumas/letras antigas. No app, ligar São Galo pode esmaecer
   ictus/episemas editoriais (opção), para não misturar duas
   interpretações rítmicas na mesma tela sem dizer.
6. **Repertório:** o Triplex cobre o próprio da missa (intróitos,
   graduais, aleluias, tractos, ofertórios, comunhões) do calendário
   de 1974 — não o ofício inteiro nem o Kyriale completo. Para o
   ofício, a referência análoga é o Hartker (390/391) e o
   *Antiphonale Monasticum* (2005–2007), que também imprime neumas
   de São Galo em parte dos cantos. A feature deve declarar essa
   cobertura em vez de prometer “São Galo em tudo”.

### 2.3 Direitos do Triplex — a distinção que importa

- **Domínio público:** os neumas medievais em si, as melodias e os
  textos litúrgicos antigos; os manuscritos do séc. X.
- **Obra protegida:** a transcrição paleográfica, a seleção dos
  manuscritos por canto, o alinhamento, a grafia dos neumas
  redesenhados e a editoração do Triplex (1979) são trabalho
  intelectual de Billecocq/Fischer e da Abadia de Solesmes. O
  estatuto exato varia por jurisdição (há debate sobre edições
  científicas de obras antigas; na Alemanha, por exemplo, discute-se
  prazo de 25 anos para edições científicas), e o próprio meio do
  canto gregoriano trata o Triplex como “copyright status uncertain”
  em alguns catálogos — ou seja: **não é material livre para copiar**.
- **Regra para o projeto:** nada de páginas, imagens ou redesenhos
  do Triplex no repositório público; PDF do Triplex, se Gabriel o
  tiver para estudo, fica fora do git e não é redistribuído. O
  Triplex entra como (a) modelo de apresentação, (b) fonte de
  conferência e (c) citação bibliográfica por canto (“cf. Graduale
  Triplex, p. N”) — nunca como fonte copiada.
- **Caminho legítimo de produção de dados:** transcrever os neumas
  dos manuscritos-fonte indicados (fac-símiles públicos, §3),
  conferir pelo Triplex quando disponível, e registrar por canto:
  manuscrito, fólio/página, transcritor, data e licença da
  transcrição. É mais lento que copiar o Triplex — e é o que torna
  a camada publicável sem sombra.
- **Situação das transcrições NABC já existentes no GregoBase:**
  o GregoBase trata suas partituras GABC como CC0 (discussão pública
  do projeto; as imagens-fonte, não). As variantes “triplex” locais
  (159 ids) foram transcritas por colaboradores (sobretudo Marek
  Klein) tendo o Triplex como referência. Usá-las como estão é a
  prática corrente do ecossistema, mas, para a feature, cada canto
  exibido deve ganhar proveniência explícita (manuscrito-fonte +
  “transcrição GregoBase, variante triplex, conferida/não conferida
  no manuscrito”). Antes de destacar um canto como “conferido”,
  conferir no fac-símile. Isso protege o projeto e ensina o usuário.

## 3. Fontes manuscritas e licenças

| Fonte | O que é | Data | Uso na feature | Acesso/licença das imagens |
|---|---|---|---|---|
| **Einsiedeln 121** (Stiftsbibliothek, Codex 121(1151)) | Gradual completo mais antigo com neumas + sequências de Notker; sigla `E` no Triplex | c. 960–970 | Fonte principal de São Galo para o próprio da missa | e-codices (DOI 10.5076/e-codices-sbe-0121); imagens conforme a biblioteca: em geral CC BY-NC 3.0 ou Public Domain Mark — verificar por manuscrito |
| **Cod. Sang. 359** (Stiftsbibliothek St. Gallen) | *Cantatorium*: cantos solistas da missa (graduais, aleluias, tractos); sigla `C` | c. 922–926 | Fonte mais antiga; melismas solistas | e-codices; idem |
| **Cod. Sang. 339** | Calendário, gradual (neumas provavelmente de Hartker) e sacramentário; sigla `G` | c. 980–1000 | Complemento sangalense do gradual | e-codices; idem |
| **Cod. Sang. 390/391** (Hartker) | Antifonário do ofício, inverno (390) e verão (391), escrito por Hartker; sigla `H` | c. 990–1000 | Fonte principal para antífonas/responsórios do ofício; já é a fonte citada por 137 arquivos locais | e-codices (390: DOI 10.5076/e-codices-csg-0390); idem |
| **Laon 239** (Bibl. municipale) | Gradual da família de Metz; camada preta acima da pauta no Triplex; sigla `L` | séc. X | Segunda camada (fase posterior); notação mais “mensural” na leitura de alguns | Fac-símiles públicos (Gallica e outros); verificar licença por repositório |
| **Cod. Sang. 376** e outros | Gradual/kyriale/tropario; sigla `SG` | séc. XI | Complemento ocasional | e-codices; idem |

Sobre o **e-codices** (Virtual Manuscript Library of Switzerland):
os termos de uso dizem que o uso não comercial das imagens é livre
em princípio; algumas bibliotecas liberaram tudo (Public Domain
Mark, uso sem restrições, inclusive comercial) e outras adotaram
**CC BY-NC 3.0** (uso não comercial com citação da fonte, no formato
“Local, biblioteca, cota, página (www.e-codices.ch)”); uso comercial
ou republicação exige permissão prévia escrita da biblioteca
detentora. Metadados em geral CC BY 3.0; via OAI, livres. As imagens
são servidas também por IIIF (Image + Presentation API), o que
permite, numa fase futura, mostrar o recorte do fac-símile ao lado
da transcrição — **desde que** respeitada a licença daquela
biblioteca e com a citação no formato pedido. IIIF é mecanismo de
entrega, não licença: a licença é a declarada por manuscrito.

Consequência prática: transcrever neumas olhando o fac-símile é
estudo/uso não comercial com citação — caminho limpo. Embutir
imagens do fac-símile no app público exige checar a licença daquele
manuscrito específico e, se for CC BY-NC, manter o app claramente
não comercial nesse uso e citar a fonte em cada imagem.

## 4. Medição do corpus local (2026-12-30)

Método: leitura direta dos 20.587 arquivos `data/gregobase/by-id/*.gabc`
(cabeçalho até `%%`, grupos entre parênteses no corpo), mais os nomes
de variante em `data/gregobase/by-source/`. Contagens reproduzíveis
com `grep -l "nabc-lines"` e script de leitura; nenhum arquivo foi
executado.

### 4.1 Quantos têm NABC

- **331 de 20.587 arquivos (1,61%)** contêm `nabc-lines: 1;`
  (todos com valor `1`: uma linha de NABC; nenhum com 2 linhas).
- Todos os 331 têm de fato trechos `(gabc|nabc)` no corpo:
  **13.804 grupos** (sílabas/elementos) com `|`.
- **159 ids únicos** são variantes “triplex” (160 arquivos em
  `by-source`, id 17998 repetido em duas fontes); todos têm NABC.
  São o núcleo do próprio da missa transcrito com referência ao
  Triplex.
- **137 arquivos** citam Cod. Sang. 390 (109) ou 391 (28) no campo
  `book:`; 166 não têm campo `book:` (a fonte manuscrita não está no
  cabeçalho — lacuna de proveniência a preencher, §5.2).
- 4 arquivos têm `%%` duplicado no corpo (10542, 11680, 15539,
  18406) — defeito de exportação a tratar no parser/validação, não
  na interface.

Por uso litúrgico (`office-part`): Antiphona 142, Communio 35,
Offertorium 34, Graduale 33, Introitus 33, Alleluia 27, Versus 13,
Responsorium 9, Tractus 3, Canticum 2. Ou seja: **162 cantos do
próprio da missa** (o repertório do Triplex) e **151 do ofício**
(antífonas/responsórios, território Hartker), mais versos e cânticos.

Transcritores mais frequentes: Marek Klein (140), Jakob Moussong
(61), sem transcritor (60), Jakub Jelínek (20), Matthias Bry (20).
A concentração em poucos transcritores é boa para consistência e
ruim para cobertura: expandir a camada é trabalho de transcrição,
não de código.

### 4.2 O que os descritores dizem

Descritores-base mais frequentes (início de token NABC; contagem
aproximada por tokenização em `/`, `` ` ``, `!`): `vi` virga 4.535
(330 arquivos), `ta` tractulus 3.121 (330), `cl` clivis 2.876 (291),
`pe` pes/podatus 2.051 (301), `to` torculus 1.312 (202), `ci`
climacus 554 (129), `po` porrectus 491 (145), `ql` quilisma 345
(144), `ts` tristropha 280 (107), `ds` distropha 267 (87), `sa`
salicus 262 (117), `pi` pressus minor 211 (76), `bv` bivirga 209
(95), `pr` pressus maior 195 (85), `tg` trigonus 170 (59), `tr`
torculus resupinus 128 (73), `pq` pes quassus 90 (54), `vs` virga
strata 88 (58), `pf` pes flexus 87 (52), `or` oriscus 58 (41).
Não aparecem `pv`, `oc`, `ni` (Laon/raros) — o corpus é São Galo,
não Laon.

Modificadores: `-` episema 3.774 ocorrências, `S` modificação da
forma 1.552, `>` liquescência aumentativa 777, `~` diminutiva 441,
`G` quebra de agrupamento 354, `M` modificação melódica 148,
`<` 19. Letras significativas: ~2.340 ocorrências `ls…`, com `lsc`
celeriter dominando (~1.018) — sinal de que a camada, onde existe,
é rica justamente no que a quadrada não tem.

Leitura: a cobertura é estreita (1,61%) mas profunda onde existe —
não são neumas decorativos em meia dúzia de sílabas; são
transcrições sílaba a sílaba com episemas, liquescências e letras.

### 4.3 Candidatos a canto-modelo

| Id GregoBase | Canto | Uso | Grupos com NABC | Fonte indicada | Por que serve |
|---:|---|---|---|---|---|
| **18853** | *Ad te levavi* | Introitus, modo 8 | 74/102 | variante “triplex” | **Modelo principal:** I Domingo do Advento, repertório do Triplex, conhecido, melismas moderados |
| **8306** | *O Adonai* | Antiphona, modo 2 | 54/69 | Cod. Sang. 390, p. 40 (cabeçalho) | **Modelo do ofício:** antífona do Ó, fonte Hartker explícita, liquescências e letras visíveis |
| 9907 | *Scientes* | Antiphona, modo 3 | 46/48 | Cod. Sang. 390, p. 7 | Curto e quase todo coberto; ótimo para testar alinhamento e toque-explica |
| 15174 | *Vidi aquam* | Antiphona, modo 8 | 50/61 | variante “solesmes_st_gallen”; cabeçalho só diz “X. s.” | Conhecidíssimo (aspersão pascal); proveniência fraca — bom caso de teste do selo “fonte não indicada” |
| 16264 | *Viderunt omnes* | Graduale, modo 5 | 63/82 | variante “triplex” | Melisma solista do Natal; testa quebra neumática e grupos longos |
| 14738 | *Factus est adiutor* | Antiphona, modo 1 | 24/30 | Cod. Sang. 390, p. 151 | Mínimo viável: 12 sílabas cantadas; ideal para o primeiro teste visual em tela de celular (atenção: corpo duplicado no arquivo) |

Critério de escolha do modelo: repertório do Triplex (para a
conferência fazer sentido), canto que Gabriel e um coro conhecem,
NABC denso, e tamanho que caiba numa tela sem rolagem infinita.
*Ad te levavi* ganha nos quatro; *O Adonai* é o par do ofício.

## 5. Formato de dados no projeto

### 5.1 Onde guardar: no próprio GABC, sem formato novo

A decisão central é **não inventar formato**: o NABC já mora dentro
do `.gabc`, sílaba a sílaba, e o exsurge já o lê. O que falta é
proveniência e controle de exibição, não uma segunda partitura.

```gabc
name: Ad te levavi;
office-part: Introitus;
mode: 8;
nabc-lines: 1;
%%
(c4) AD(gd~|cl~) te(f|pe) le(gh|pe)vá(h|vi)vi(g|ta) *(,) …
```

- Arquivos do corpus: continuam em `data/gregobase/by-id/<id>.gabc`
  (fora do git publicado, com fallback pela API do GregoBase, como
  hoje). Nada muda no sincronizador além de não descartar
  `nabc-lines` nem os trechos `|…`.
- Transcrições próprias futuras (feitas dos manuscritos, §2.3):
  arquivos `.gabc` versionados no repositório, um por canto, em
  `data/semiologia/<slug>.gabc`, com cabeçalho completo de
  proveniência (abaixo). São poucos e preciosos; cabem no git e no
  site publicado, ao contrário dos 20.587 do corpus.
- Índice de cobertura: um JSON pequeno gerado a partir do corpus
  (`id → {nabc: true, variante, fonte, sigla}`), para a interface
  saber, sem baixar o canto, se o interruptor “São Galo” aparece.
  Gerado por script de manutenção, não editado à mão.

### 5.2 Proveniência por canto (o que o cabeçalho deve dizer)

Campos GABC já previstos pela especificação e que devemos preencher
nas transcrições próprias e, quando conferido, anotar no índice para
as do GregoBase: `manuscript`, `manuscript-reference` (fólio/página),
`manuscript-storage-place`, `transcriber`, `transcription-date`,
`gabc-copyright` (licença da transcrição, ex.: CC0 ou CC BY),
`book` (edição de conferência, ex.: “cf. Graduale Triplex, p. 15” —
citação, não cópia). Exemplo-alvo:

```gabc
name: Ad te levavi;
office-part: Introitus;
mode: 8;
manuscript: Einsiedeln, Stiftsbibliothek, Codex 121(1151);
manuscript-reference: p. …;
transcriber: …;
gabc-copyright: CC0-1.0;
nabc-lines: 1;
%%
```

Enquanto a conferência no manuscrito não for feita, o índice marca
`conferido: false` e a interface diz “transcrição GregoBase
(variante triplex), ainda não conferida no manuscrito”. Honestidade
de proveniência é parte da feature, não rodapé.

### 5.3 Ligação ao canto do dia e à Transcription Tool

- **Transcription Tool** (`transcriber.html`): já recebe o GABC
  inteiro no hash e já passa o cabeçalho ao exsurge. É o lugar do
  protótipo: ligar glifos + interruptor aqui prova a camada sem
  tocar na folha do dia.
- **Propers Tool / folha do dia** (`propers.html`, `folha-do-dia.js`):
  hoje remove o cabeçalho antes de renderizar. Correção necessária:
  preservar ao menos `nabc-lines` (reintroduzir um cabeçalho mínimo
  `nabc-lines: N;\n%%\n` antes do corpo, ou passar o arquivo inteiro
  e deixar o exsurge ler o cabeçalho, como a Transcription faz).
  Sem isso, cantos do dia com NABC podem renderizar errado mesmo
  com a camada desligada — corrigir é pré-requisito, não enfeite.
- **Catálogo em português / busca** (`liber.js`): selo “São Galo”
  nos cantos com NABC (pelo índice de cobertura), para o corista
  descobrir onde a camada existe antes de abrir.

### 5.4 Alinhamento sílaba a sílaba

Não é preciso alinhar nada à mão: o alinhamento já está codificado
no par `(gabc|nabc)` de cada sílaba e o exsurge já o transforma em
*mappings* (palavras → sílabas → notações), com `source-index` em
cada glifo e sílaba do SVG. A camada nova se pendura nisso:

- cada notação exsurge guarda suas strings NABC
  (`ChantNotationElement.nabc`) e, com fonte de glifos, ganha
  `nabcNeumes[0]` (acima) e/ou `[1]` (abaixo);
- o toque numa nota/sílaba já resolve `source-index → grupo GABC`
  (`liber-neumas.js` + `neumas.js`); o mesmo grupo contém o trecho
  NABC após o `|`, que o toque-explica passa a ler (§6.3);
- melismas com vários elementos (`(gabc1|nabc1/gabc2|nabc2)` e
  variantes com `/` dentro do NABC) já são tratados pelo parser do
  exsurge, que mascara o NABC preservando comprimentos — os
  `source-index` continuam válidos.

Cuidados: grupos com `|` mas sem NABC útil (barras, claves, `*()`),
arquivos com `%%` duplicado (4 casos) e sílabas com texto em chaves
(`{ia}`) precisam de teste no corpus inteiro, não só no modelo.

## 6. Renderização e UX

### 6.1 Fonte de glifos: usar a do exsurge/Gregorio, não desenhar SVG próprio

Três rotas possíveis, em ordem de preferência:

1. **Bundle de glifos do exsurge-ts** (`nabc-gregall` /
   `nabc-gresgmodern`): o próprio código local documenta o caminho —
   “import them from exsurge-ts/nabc-gregall … (or with a script tag,
   dist/nabc-gregall.min.js …, which makes
   exsurgeNabcGregall.gregall)”. São os caminhos SVG dos glifos
   convertidos das fontes do Gregorio, prontos para
   `ctxt.nabcFonts = [exsurgeNabcGregall.gregall]`. O pacote
   exsurge-ts existe no npm (versão 2.8.7 vista em índice de
   pacotes, licença MIT **AND** OFL-1.1 — o OFL é justamente a parte
   dos glifos). **Verificar antes de embutir:** baixar o pacote,
   conferir que `dist/nabc-gregall.min.js` existe na versão
   correspondente ao `exsurge.min.js` do repositório, tamanho do
   arquivo e texto da licença OFL que o acompanha. Nesta sessão, a
   existência do subpath foi confirmada pela documentação no
   próprio bundle local e pelo índice do pacote, mas o arquivo de
   glifos em si não foi baixado nem inspecionado — é o primeiro passo
   da implementação, não um fato consumado.
2. **Fontes do Gregorio** (`gregall.ttf`, `gresgmodern.ttf`,
   `grelaon.ttf`, distribuídas no CTAN/TeX Live, fontes-fonte `.sfd`
   incluídas): são as fontes originais dos glifos NABC. O projeto
   Gregorio é GPLv3; as fontes são SIL Open Font License 1.1 (é o
   que o exsurge declara ao não embuti-las: “converted from
   Gregorio's fonts, which are under the SIL Open Font License, so
   they aren't in exsurge's bundle”). Converter `.ttf` → caminhos
   SVG no formato `NabcFont` é trabalho que o exsurge-ts já fez;
   refazê-lo só se a rota 1 falhar. Embutir a fonte como webfont e
   desenhar texto não serve diretamente: os glifos NABC são nomeados
   por descritor (`cl-`, `toS2`…), não são caracteres Unicode.
3. **SVG próprio desenhado à mão:** rejeitado. São centenas de
   glifos compostos (base × modificadores × variantes × letras);
   desenhar de novo seria pior, mais lento e paleograficamente
   infiel. A fidelidade vem de usar os glifos derivados dos
   manuscritos (o `gregall` foi desenhado a partir de Cantatorium,
   Hartker, Einsiedeln 121, Cod. Sang. 339 e Bamberg lit. 6; o
   `gresgmodern` é a versão “moderna”, mais regular, na linhagem do
   trabalho de Bellaigues).

**Escolha de fonte:** começar com **`gregall`** (formas antigas,
fiéis aos manuscritos — combina com a referência ao Triplex) e
oferecer `gresgmodern` como alternativa de legibilidade se o teste
em celular mostrar que o gregall “some” em tamanho pequeno. As duas
têm a mesma cobertura de descritores em princípio; conferir
glifos faltantes no corpus (o exsurge desenha “ERR” onde não lê —
ERR visível em produção é defeito, deve ser capturado em teste).

**Licença ao embutir (OFL-1.1):** pode usar, embutir e redistribuir
com o app, inclusive comercialmente, desde que: a licença acompanhe
o arquivo de glifos, os glifos não sejam vendidos sozinhos, e versões
modificadas não usem o nome reservado da fonte. Na prática:
`fonts/nabc-gregall.min.js` + `fonts/OFL-gregall.txt` + crédito na
página “Sobre/dados”. O código do app não vira OFL por embutir a
fonte; a fonte não vira GPL/MIT por estar no app.

### 6.2 Posição e cor (modelo Triplex × padrão Gregorio)

- Padrão Gregorio/exsurge: linha NABC 1 **acima** da pauta, linha 2
  **abaixo**. Nossos arquivos têm 1 linha — desenhariam acima.
- Modelo Triplex: São Galo **abaixo, em vermelho**; Laon acima, em
  preto. Para imitar o Triplex com dados de 1 linha, há duas vias:
  (a) transformar na entrada para 2 linhas com a primeira vazia
  (`nabc-lines: 2`, `(gabc||nabc)`) — truque frágil, mexe em
  `source-index`; ou (b) **preferível:** pequena opção no contexto
  exsurge local (“linha única abaixo”) ou, sem tocar no exsurge,
  aceitar São Galo acima na v1 e rotular com clareza, deixando a
  posição Triplex para quando houver Laon (aí as duas camadas
  ocupam seus lugares naturais). Decisão de Gabriel; o documento
  recomenda (b) com registro explícito, porque mexer em índices
  põe em risco o toque-explica e o destaque sincronizado que já
  funcionam.
- Cor: classe SVG já existe (`nabc nabc-1`/`nabc-2`). CSS:
  `.nabc-1/.nabc-2` em vermelho de rubrica (`--rubric-color`, já
  usado no tema) quando for São Galo, com variante para tema escuro
  e contraste mínimo conferido. Se a cor do glifo vier de atributo
  `fill` do exsurge e não de CSS, verificar no SVG gerado antes de
  prometer — teste visual obrigatório (§7).

### 6.3 UX: ligar/desligar e tocar-explica

- **Interruptor “Neumas de São Galo”** junto aos controles da peça,
  visível **só** quando o canto tem NABC (índice de cobertura);
  sem NABC, nenhum interruptor, nenhum espaço vazio, nenhuma
  promessa. Estado guardado por usuário (localStorage), desligado
  por padrão na celebração, lembrado no ensaio.
- Ligar/desligar usa `ctxt.nabcVisibility = ["visible"|"invisible"]`
  + re-layout (a pauta ganha/perde a faixa dos neumas; ancorar a
  rolagem na sílaba corrente, nunca em pixel absoluto). A opção
  `phantom` (reserva o espaço sem desenhar) serve para comparar
  sem a partitura “pular” — útil no ensaio, opcional na v1.
- **Selo de fonte** ao lado do interruptor: “São Galo · E
  (Einsiedeln 121)” ou “São Galo · transcrição GregoBase (variante
  triplex), não conferida no manuscrito”. Tocar no selo abre a
  proveniência completa e a citação do Triplex/manuscrito.
- **Tocar-explica:** tocar numa sílaba/neuma antigo (ou na nota
  quadrada correspondente) mostra, na faixa que já existe
  (`liber-neumas.js`): nome do neuma de São Galo, o que ele pede
  (“clivis episemática — as duas notas pousam; não corra para a
  sílaba seguinte”), letras significativas presentes traduzidas
  (“`c` celeriter — depressa”), liquescência (“funde-se no *n* de
  *in*”) e a sigla da fonte. Isso exige um dicionário
  descritor→explicação em português (`semiologia.js`, irmão do
  `neumas.js`), cobrindo primeiro os descritores que cobrem 95%
  das ocorrências (§4.2) e degradando com honestidade (“forma
  composta de São Galo — ver tabela”) no resto.
- **Legenda de 30 segundos** na primeira vez que liga: três linhas
  (“vermelho = São Galo, séc. X; não diz alturas, diz como cantar;
  toque num neuma para explicação”) + link “como ler” com a tabela
  resumida. Nada de tutorial longo antes de cantar.
- **Áudio:** a camada **não** muda o áudio na v1. Transformar
  episema/letra em duração é interpretação semiológica que merece
  fase própria e rotulagem (“modelo semiológico”), para não
  misturar com o modelo solesmiano atual sem dizer.

## 7. Fases verificáveis

Cada fase entrega algo conferível sozinha; nenhuma fase gera neuma
sem fonte.

**Fase S0 — Não quebrar o que tem NABC (pré-requisito).**
Preservar `nabc-lines` no caminho da Propers Tool; teste automatizado
que renderiza os 331 arquivos com NABC (camada desligada) e confere
que as alturas quadradas são as mesmas com e sem o trecho `|nabc`.
*Pronto quando:* 331/331 renderizam sem erro e sem nota fantasma;
*Ad te levavi* e *O Adonai* conferidos visualmente em celular.

**Fase S1 — Protótipo no canto-modelo (Transcription Tool).**
Obter `nabc-gregall` (rota §6.1.1), conferir licença/tamanho,
embutir com OFL, `ctxt.nabcFonts` ligado, interruptor visível só
com NABC. *Pronto quando:* *Ad te levavi* (18853) e *O Adonai*
(8306) mostram São Galo alinhado sílaba a sílaba em tela de celular
(verificação visual em navegador real, não só teste), sem nenhum
“ERR”, e desligar devolve a partitura atual idêntica.

**Fase S2 — Toque-explica e selo de fonte.**
Dicionário em português dos descritores/modificadores/letras;
selo de proveniência; legenda de primeira vez. *Pronto quando:*
tocar em 20 sílabas sorteadas dos dois modelos explica neuma,
episema/liquescência/letra presentes sem inventar os ausentes;
cobertura do dicionário ≥95% das ocorrências do corpus medida por
script.

**Fase S3 — Folha do dia e catálogo.**
Interruptor na Propers Tool/folha do dia, selo “São Galo” na busca
e no catálogo em português, índice de cobertura gerado. *Pronto
quando:* um domingo cujo próprio tenha canto com NABC (ex.: I
Domingo do Advento, *Ad te levavi*) mostra a camada na fila do dia;
cantos sem NABC não mostram interruptor.

**Fase S4 — Proveniência conferida e expansão.**
Conferir os modelos e depois os 159 “triplex” nos fac-símiles
(e-codices) por amostragem e, aos poucos, canto a canto; preencher
sigla/fólio no índice; transcrever cantos novos dos manuscritos
(começando pelos do próprio que faltam e são cantados com
frequência), cada um com cabeçalho completo (§5.2). *Pronto quando:*
modelos marcados “conferido” com fólio citado; fila de transcrição
priorizada publicada em `docs/`.

**Fase S5 — Laon (segunda camada, modelo Triplex completo).**
Transcrições NABC de Laon 239 (família Metz, fonte `grelaon`) como
linha 2/acima, preto; São Galo desce para baixo/vermelho se ainda
não estiver. *Pronto quando:* um canto com as duas camadas
conferidas reproduz o desenho do Triplex (Laon preto acima, São
Galo vermelho abaixo) sem copiar o Triplex.

## 8. Protótipo: caminho exato para implementação imediata

**É viável já, sem transcrever nada novo**, porque canto transcrito
e motor de desenho existem; falta o arquivo de glifos e a ligação.

1. **Canto:** `data/gregobase/by-id/18853.gabc` (*Ad te levavi*,
   variante triplex) e, como segundo teste,
   `data/gregobase/by-id/8306.gabc` (*O Adonai*, Cod. Sang. 390
   p. 40). Abrir pela Transcription Tool (hash com o GABC inteiro),
   que já preserva o cabeçalho.
2. **Glifos:** obter o pacote exsurge-ts na versão correspondente
   ao `exsurge.min.js` do repositório e extrair
   `dist/nabc-gregall.min.js` (global `exsurgeNabcGregall.gregall`)
   para `fonts/` (ou `js/`), junto do texto OFL-1.1 e do crédito.
   Conferir tamanho (se for grande, carregar sob demanda só quando
   o canto tem NABC e o interruptor é ligado pela primeira vez —
   a igreja sem rede agradece: cache junto da peça preparada).
   Se o subpath não existir na versão publicada, cair para a rota
   §6.1.2 (converter `gregall.ttf` do CTAN) — não desenhar SVG à mão.
3. **Ligação (Transcription primeiro):** carregar o script de
   glifos; em `makeExsurgeChantContext()` (`util.js`) ou no ponto
   de criação do contexto da ferramenta, fazer
   `ctxt.nabcFonts = [window.exsurgeNabcGregall.gregall]` e
   controlar `ctxt.nabcVisibility` pelo interruptor, com re-layout.
   CSS para `.nabc` em vermelho de rubrica, conferido no SVG real.
4. **Verificação:** navegador real, tela de celular, os dois
   modelos; conferir alinhamento sílaba a sílaba contra o GABC,
   ausência de “ERR”, ligar/desligar sem perder a sílaba corrente,
   tema escuro legível. Só então Propers/folha do dia (Fase S3),
   depois de corrigir a remoção do cabeçalho (Fase S0).

**O que falta, dito sem rodeio:** (a) o arquivo de glifos ainda não
está no repositório nem foi inspecionado nesta sessão — sua
existência é documentada pelo bundle local e pelo índice do pacote,
mas tamanho/versão/licença anexa precisam de conferência na hora de
embutir; (b) proveniência fina dos 159 “triplex” (sigla e fólio por
canto) não está nos cabeçalhos locais — sem ela, o selo diz
“variante triplex, não conferida”, o que é honesto mas provisório;
(c) Laon não tem transcrições no corpus (0 arquivos com descritores
de Laon) — a segunda camada do Triplex é trabalho futuro de
transcrição a partir de Laon 239, não um interruptor.

**Primeira fonte a transcrever, se for para expandir:** o próprio
da missa a partir de **Einsiedeln 121** (sigla `E`, fac-símile no
e-codices), conferindo pelo Triplex e citando fólio — começando
pelos cantos mais cantados que hoje não têm NABC. Para o ofício,
**Hartker 390/391** (`H`), na mesma disciplina.

## 9. Fontes consultadas

Locais: corpus `data/gregobase/by-id/` e `by-source/` (medição da
§4); `exsurge.min.js` + source-map (módulo NABC, `nabcFonts`,
`nabcVisibility`, classes `nabc-1/2`); `propers.js`,
`transcriber.html.js`, `util.js`, `liber-neumas.js`, `neumas.js`;
`docs/gabc-e-neumas.md`, `docs/plano-app-corista.md`.

Web (acesso em 2026-12-30):

- Gregorio Project — site e licença GPLv3; fontes NABC no CTAN
  (`gregall.ttf`, `gresgmodern.ttf`, `grelaon.ttf` e fontes `.sfd`):
  <https://gregorio-project.github.io/> ·
  <https://ctan.math.illinois.edu/support/gregoriotex/fonts/truetype/>
- *NABC language for Gregorio* (descritores, modificadores, letras
  significativas): <https://ctan.math.illinois.edu/support/gregoriotex/doc/GregorioNabcRef.pdf>
- Pacote exsurge-ts (índice; licença MIT AND OFL-1.1):
  <https://getsafety.com/packages/npm/exsurge-ts>
- *Graduale Triplex*: estrutura, camadas e editores —
  <https://earlymusicmuse.com/medieval-chant/> ·
  <https://www.chantacademy.com/post/lexicon> ·
  <https://boethius.mus.cam.ac.uk/reconstruction/reading-neumes> ·
  siglas dos manuscritos:
  <https://forum.musicasacra.com/forum/discussion/6160/original-scans-codex-neume-manuscript-triplex-gall-laon-links/p1>
- Direitos e debate sobre o Triplex/Solesmes:
  <https://forum.musicasacra.com/forum/discussion/comment/137631> ·
  <https://archive.ccwatershed.org/media/pdfs/23/12/06/16-02-25_0.pdf> ·
  <https://www.cantatorium.com/>
- Manuscritos no e-codices (359, 339, 390/391, Einsiedeln 121) e
  termos de uso/licenças de imagem:
  <https://e-codices.ch/en/list/subproject/stgall_music> ·
  <https://www.e-codices.unifr.ch/en/searchresult/list/one/csg/0390> ·
  <https://www.e-codices.unifr.ch/en/searchresult/list/one/sbe/0121> ·
  <https://www.e-codices.ch/en/about/terms>
- GregoBase (dados abertos/CC0 das partituras, imagens fora):
  <https://github.com/gregorio-project/GregoBase> ·
  <https://gregobase.discourse.group/t/bulk-download-or-git-interface/37>
- Semiologia (Cardine, letras, episema, valores):
  <https://www.academia.edu/34395110/The_Rhythm_of_Gregorian_Chant_An_Analysis_and_an_Empirical_Investigation> ·
  <https://www.cantatorium.com/semiology>
