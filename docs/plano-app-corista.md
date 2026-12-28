# Plano do app do corista — Liber Usualis amigável para cantar

Plano de produto e de implementação para transformar o Liber Usualis
digital atual num aplicativo que ajuda o corista de canto gregoriano a
**cantar** — preparar, ensaiar e cantar na missa e no ofício — e não
apenas a encontrar e baixar partituras.

Base deste plano (leia antes de discutir fases):

- [`logica-do-liber.md`](logica-do-liber.md) — leitura completa e
  sistemática do Liber Usualis 1961/62 (2.340 páginas extraídas e
  analisadas): o livro como sistema de uso, remissivas, Kyriale,
  calendário/classes, salmodia, fluxos de missa e ofício, e 20
  requisitos priorizados para o app (§20).
- [`gabc-e-neumas.md`](gabc-e-neumas.md) — especificação GABC oficial
  cruzada com o levantamento empírico dos 20.587 arquivos do GregoBase
  local: tabela de neumas e sinais, frequências reais, como converter
  GABC em áudio e como destacar nota/sílaba com o exsurge.

---

## 1. Para quem é, e o que “amigável” significa aqui

### 1.1 Pessoas

| Pessoa | Situação típica | O que precisa do app |
|---|---|---|
| **Corista** (iniciante ou experiente) | Canta no coro da missa cantada/solene e nas vésperas; nem sempre lê notação quadrada com fluência | Saber o que cantar hoje, na ordem; ouvir antes; ver a partitura grande e limpa durante a celebração; não se perder nas remissivas |
| **Cantor / entoador** | Entoa antífonas, Kyrie, salmos; dá a nota ao coro | Nota inicial e entonação certas, euouae/tom do salmo, onde o coro entra (\*) |
| **Mestre de coro** | Prepara o domingo: escolhe missa do Kyriale, Credo, cantos ad libitum, alturas; ensaia o coro | Montar a fila do dia uma vez, compartilhar com o coro, imprimir folheto, reutilizar modelos |
| **Estudante solitário** | Aprende canto gregoriano em casa, sem coro | Tutorial de neumas no ponto de uso, áudio lento, repetir trecho, tradução |

O app é **um só**, com modos — não quatro apps. O mesmo canto aparece
no ensaio com todas as ajudas e na celebração só com a partitura.

### 1.2 Princípios (derivados do livro, não de moda de interface)

1. **O dia é uma fila compilada, não uma biblioteca.** O Liber é um
   compilador impresso: peça canônica uma vez + ≈4.970 remissivas. O
   corista não deve fazer o trabalho do compilador: o app monta a
   sequência do dia (próprio + comum + ordinário) já resolvida, na
   ordem de canto, com a origem de cada peça visível.
2. **Cantar é o verbo principal.** Toda tela responde a uma de três
   perguntas: *o que canto hoje? como soa? onde estou agora?* Busca e
   download são meios, não fins.
3. **Altura relativa, ritmo livre.** Sem altura absoluta de concerto e
   sem compasso: nota inicial escolhida pelo cantor, transposição
   livre, áudio como *modelo de estudo* ajustável (regras solesmianas
   por defeito), nunca como metrônomo.
4. **A rubrica no ponto de uso.** Quem entoa, onde o coro entra, o que
   se omite hoje e por quê — em linguagem curta junto à peça, como o
   vermelho do livro, não escondido num manual.
5. **Ensinar dentro da partitura.** Tocar num neuma explica como se
   canta (tabela de `gabc-e-neumas.md` §7); o tutorial é a própria
   peça que a pessoa está tentando cantar.
6. **Funciona na igreja.** Offline, tela grande e legível à distância
   da estante, avanço sem olhar, sem rede durante a celebração.
7. **Cobertura declarada.** Dizer o que cobre do escopo do Liber e o
   que não cobre (matinas, saltério integral, calendários locais) —
   sem prometer “ofício completo” entregando um recorte.

Anti-requisitos (de `logica-do-liber.md` §20.5): não achatar o dia em
lista de páginas/PDFs; não fixar altura nem compasso; não esconder a
classe/tempo que justificam cada escolha; não tratar comemorações e
omissões como detalhe.

---

## 2. Auditoria do app atual (ponto de vista do corista)

Estado em 2026-12-28: `liber.html`/`liber.js` (118 + 364 linhas) +
ferramentas herdadas do jgabc (`propers.html`, `psalmtone.html`,
`readings.html`, `transcriber.html`), publicado em
`gabrieljoseg.github.io/liber-usualis`.

### 2.1 O que já ajuda

- **Catálogo em português** (253 cantos, 23 seções) com busca sem
  acento — a porta de entrada certa para o repertório local.
- **Busca em todo o GregoBase** por incipit, com filtro por uso
  litúrgico e índice fatiado (6 partes de ~1 MB) que carrega sob
  demanda; qualquer canto abre com partitura exsurge, fontes/página no
  Liber e download do `.gabc` (local ou API do GregoBase, com fallback
  de partitura pela API no site publicado).
- **Partes como no livro** (Kyriale, Próprio do Tempo, Santos/Comum,
  Hinos, Tons de salmo, Todo o GregoBase) — o mapa mental certo.
- **Propers Tool** herdada já resolve calendário + sequência do próprio
  da missa e carrega Tone.js; **Psalm Tone Tool** já aplica tons a
  textos. O motor de áudio (`util.js`: `playScore`, durações
  solesmianas, `getPlaybackPitches()`, destaque `.active`
  sincronizado) **já existe no repositório** — só está inativo na
  página do Liber, que não carrega jQuery/Tone/`tones.js`.
- Modo escuro, responsivo, impressão básica da peça aberta.

### 2.2 O que atrapalha ou falta para cantar

| Problema | Efeito no corista |
|---|---|
| Não há “hoje”: nada abre no dia litúrgico nem monta a fila da missa/ofício | O corista continua fazendo o trabalho das remissivas à mão |
| Sem áudio na página do Liber (motor existe, não está ligado) | Não dá para ouvir a melodia nem a nota inicial onde o canto abre |
| Partitura pequena, dentro de uma página de busca longa; detalhe acima das listas, com rolagem | Ilegível na estante; impossível usar durante a celebração |
| Sem modo celebração (sequência, avanço, voltar à antífona) | Cada peça é uma busca nova; o “virar de página” virou rolar tela |
| Jargão de desenvolvedor na cara do usuário (“20.587 cantos com GABC local”, caixa de sincronização com comando de terminal) | Assusta quem só quer cantar; sincronização é tarefa de manutenção, não do corista |
| Ferramentas em inglês, separadas, sem fio condutor (Propers/Psalm Tone/Readings/Transcriber) | O corista não sabe qual abrir; o próprio do dia fica escondido numa ferramenta “de especialista” |
| Sem transposição, sem nota inicial, sem euouae aplicado, sem salmo cadenciado a partir da antífona | O cantor não consegue entoar nem ligar antífona→salmo→antífona |
| Sem tradução, sem pronúncia/acento, sem explicação de neuma ao toque | Iniciante não aprende lendo; depende de alguém ao lado |
| Sem favoritos/listas do coro, sem folheto imprimível do dia | Mestre de coro não prepara nem compartilha |
| Sem PWA/offline; no site, os `.gabc` locais não existem (fallback API cobre a partitura, mas exige rede) | Na igreja, sem rede, o app morre |
| Busca só por incipit; sem busca por data/festa nem por página impressa do Liber | Quem usa o livro físico não conversa com o app (“p. 1225”) |

Conclusão da auditoria: o app atual é um **bom índice com partitura**.
Falta a camada que o livro físico tem e o índice não: **o dia compilado
e a ajuda para cantar**. É isso que as fases abaixo constroem, nesta
ordem.

---

## 3. Modelo conceitual (dados antes de telas)

Três objetos centrais, fiéis à lógica do livro:

1. **Peça canônica** — um canto, uma vez: incipit, função litúrgica
   (introitus, antiphona, hymnus…), modo e differentia, página impressa
   no Liber (endereço canônico), id do GregoBase, GABC, texto latino,
   tradução (quando houver). Referenciada por muitos dias; nunca
   duplicada por dia.
2. **Dia litúrgico compilado** — programa ordenado de itens: função,
   peça ou molde, quem canta (cantor/coro/todos), rubrica curta,
   alternativas (Kyriale dentro da faixa da classe, ad libitum),
   origem da camada (próprio/comum/ordinário). Gerado por: calendário
   1962 (Páscoa calculada, classes I–III/feriais, tempos, ocorrência/
   concorrência, comemorações) + escolhas do mestre de coro.
3. **Molde com parâmetros** — tom de salmo (modo+diferência), tons
   comuns (oração, Evangelho, prefácio, Benedicamus), antífona com
   nome do santo, aleluia pascal por modo. O app *aplica* o molde ao
   texto do dia, como os salmos por tom das pp. 128–218 fazem no papel.

Camada rubrical **declarada e configurável**: corpo do livro ×
fascículo de mudanças de 1960 × calendário local/diocesano. O app diz
qual está seguindo; não mistura em silêncio.

O que já temos de dados: índice completo do GregoBase (20.994 cantos,
20.587 com GABC; metadados fiáveis: incipit, uso, modo/differentia,
livro/página), catálogo em português, `gregorian-propers.js` e
`gregorian-saints.js` da Propers Tool (calendário e próprios já
codificados pelo jgabc), tons em `psalmtone.html`/`js/tones.js`.
O que falta: ligação peça↔dia para ofício (vésperas/laudes/completas),
tabela Kyriale×classe/tempo como dados, traduções, e o mapeamento
completo página impressa↔peça (hoje parcial: só 1.554 cantos do índice
citam o Liber Usualis como fonte).

---

## 4. Fases

Cada fase entrega algo usável sozinha, com escopo verificável. A ordem
é por valor para o corista, não por facilidade técnica — exceto a
Fase 0, que destrava as outras.

### Fase 0 — Ligar o que já existe: áudio e partitura que se lê

**Objetivo:** qualquer canto aberto pode ser ouvido e lido de verdade.

- Carregar Tone.js/`tones.js` na página do Liber e ligar o motor de
  `util.js` ao `score` já renderizado: tocar/pausar, tempo ajustável,
  destaque sincronizado de nota e sílaba, rolar para a linha corrente.
- Nota inicial audível (antes de tocar) e transposição por semitom e
  por grau, com altura de partida sugerida pelo âmbito do canto.
- Partitura grande: zoom da pauta (re-render por largura, ancorado em
  nota/sílaba, nunca em posição absoluta), contraste, modo escuro
  conferido na partitura.
- Tocar numa nota: ouvir a nota, ver nome (dó/ré… em português),
  nome do neuma e “tocar daqui”. Tocar num sinal (ictus, episema,
  mora, quilisma, liquescente, custos, barra): explicação curta de
  como se canta (frases de `gabc-e-neumas.md` §7.6).
- Esconder o jargão: estatísticas e caixa de sincronização saem da
  página principal para uma página “Sobre/dados”.

**Dados:** nenhum novo. **Riscos:** destaque no SVG via `<use>`
compartilhado (já tratado em `util.js`, incl. porrectus em duas
metades); áudio em iOS exige gesto do usuário (botão resolve).
**Verificação:** abrir 10 cantos de modos/usos variados (incl. um com
mudança de clave e um com quilisma), tocar, transpor, clicar notas;
teste automatizado do pipeline GABC→notas contra o corpus (amostra com
alturas conferidas à mão: Dies irae, Salve Regina, Adoro te devote).

### Fase 1 — “Hoje”: a folha do dia (missa)

**Objetivo:** abrir o app e ver a missa de hoje montada, na ordem de
canto, sem remissiva nenhuma para resolver.

- Calendário litúrgico 1962 como motor (reaproveitar e auditar o da
  Propers Tool): data → tempo, classe, festa/feria, comemorações,
  omissões (Gloria, Credo, aleluia/tractus) com a razão visível.
- Fila da missa cantada: asperges (domingo), intróito com salmo e
  Gloria Patri, Kyrie, Gloria, gradual, aleluia/tractus, Credo,
  ofertório, Sanctus, Agnus Dei, comunhão com salmo, Benedicamus/Ite —
  cada item com peça resolvida, quem canta, rubrica curta e página do
  Liber.
- Escolhas do mestre de coro dentro das regras: missa do Kyriale na
  faixa da classe/tempo (tabela de `logica-do-liber.md` §9), Credo
  I–VI, combinações e ad libitum (com a exceção das feriais), alturas
  iniciais por peça. Modelo salvo por classe/tempo (“domingo comum”,
  “festa de I classe”, “feria de Quaresma”…) e reutilizável.
- Navegação por data (ontem/hoje/amanhã, escolher data, próxima festa)
  e busca por data/festa e por página impressa.
- Compartilhar a fila (link com as escolhas codificadas) e imprimir
  folheto do dia (ordem, incipits, páginas, alturas; partituras em
  sequência como opção).

**Dados:** Kyriale×classe como tabela; ligação próprio do dia→ids do
GregoBase (a Propers Tool já tem muito disso em
`gregorian-propers.js`/`gregorian-saints.js` — auditar cobertura e
completar os buracos declarando-os). **Riscos:** calendário local
diverge do geral (mitigação: camada configurável e cobertura
declarada); peças do dia sem GABC no GregoBase (mitigação: mostrar
incipit + página do Liber e marcar “sem partitura digital ainda”,
nunca inventar melodia).
**Verificação:** conferir a fila de 12 dias representativos contra o
Liber impresso (domingo comum, festa I classe, feria de Quaresma,
Páscoa, Natal, um santo do Comum, um do Próprio, Mortos, vigília,
rogativas, Corpus Christi, um dia com comemoração) — peça a peça,
página a página.

### Fase 2 — Modo celebração e modo ensaio

**Objetivo:** dois modos de uso honestos, em vez de uma página que
tenta servir aos dois.

- **Modo celebração:** tela limpa, só a peça atual em pauta grande,
  próxima peça indicada discretamente, avanço/voltar por toque nas
  bordas, gesto ou tecla (pedal Bluetooth como teclado), retorno em um
  toque à antífona repetida, marcadores persistentes (Kyriale, Credo,
  prefácio, Magnificat, antífona mariana) — as fitas do livro.
  Sem busca, sem estatísticas, sem distrações; tela sempre acesa
  (Wake Lock) durante a celebração.
- **Modo ensaio:** a mesma fila com todas as ajudas da Fase 0 mais:
  repetir frase (entre barras), repetir trecho marcado, lento com
  contagem de ictus opcional, esqueleto melódico (1ª nota de cada
  sílaba), sílaba a sílaba manual, drone/ison na finalis, marcar
  respirações (guardadas por peça), favoritos e listas do coro
  (“repertório da schola”, “Semana Santa”), progresso por peça
  (não vista / ensaiando / firme) — local, sem conta.
- Tradução do texto latino ao lado/abaixo (quando houver fonte
  confiável; começar pelos textos do ordinário e do catálogo em
  português) e sílabas tônicas marcadas; ajuda de pronúncia romana
  por regra.

**Dados:** traduções (fonte a decidir — ver §6); estado local do
usuário (localStorage/IndexedDB). **Riscos:** Wake Lock e gestos
variam por navegador (degradar sem quebrar); tradução errada é pior
que nenhuma (só publicar com fonte conferida).
**Verificação:** teste de uso real simulado: cantar uma missa inteira
só pelo modo celebração num celular, sem rede; ensaiar um gradual
desconhecido só com as ajudas e conferir contra gravação de referência.

### Fase 3 — Ofício: vésperas, laudes, completas e salmodia assistida

**Objetivo:** o outro metade da vida do corista, onde o Liber mais
exige do sistema antífona–salmo.

- Fila do ofício por hora (vésperas primeiro — o ofício cantado mais
  comum —, depois laudes e completas; horas menores como modelo):
  antífonas com salmos, capítulo, hino, versículo, Magnificat/
  Benedictus/Nunc dimittis, orações, antífona mariana da estação.
- **Salmodia assistida:** dada a antífona (modo+diferência pelo
  euouae), gerar o salmo já cadenciado — entonação, tenor, flexa,
  mediação, terminação, acentos e preparatórias destacados —,
  alternância de versículos entre coros, retorno automático à
  antífona inteira. É o serviço das pp. 128–218 do livro, feito pelo
  app. Reaproveitar a Psalm Tone Tool como motor, com interface nova.
- Tons comuns do ofício e da missa como moldes aplicados (oração,
  Evangelho, prefácio, Benedicamus) com a nota de entonação.

**Dados:** próprio do ofício por dia (o buraco maior: antífonas e
hinos por festa — montar a partir do índice do GregoBase por uso +
estrutura do Liber, declarando cobertura); textos dos salmos com
acentuação. **Riscos:** cobertura do ofício é vasta; começar por
domingos e festas maiores e declarar o recorte.
**Verificação:** vésperas de um domingo e de uma festa conferidas
peça a peça contra o Liber; salmo gerado conferido contra o salmo por
tom impresso (pp. 128–218) para os 8 modos e diferenças comuns.

### Fase 4 — Offline, PWA e estante

**Objetivo:** o app mora no celular do corista e funciona na igreja.

- PWA instalável (manifest + service worker): app, índice fatiado e
  peças da fila do dia em cache; “preparar para domingo” baixa com
  antecedência tudo o que a fila precisa (partituras/GABC das peças),
  para o modo celebração não depender de rede nem da API.
- Pacotes por repertório (Kyriale completo, antífonas marianas,
  catálogo em português) para download seletivo — os 20.587 GABC não
  cabem nem precisam caber no celular de todo mundo.
- Acessibilidade: tamanhos de pauta e de texto, contraste alto,
  navegação por teclado, nomes de nota e explicações em português,
  alvos de toque grandes; teste com leitor de tela nas telas de busca
  e fila (a partitura em si é visual — oferecer texto e áudio como
  alternativa real).

**Dados:** estratégia de cache e versionamento do índice.
**Riscos:** limites de armazenamento do iOS; atualização de cache sem
quebrar a fila salva. **Verificação:** modo avião no celular, abrir a
fila de domingo preparada e cantar a missa inteira; instalar e
reabrir sem rede.

### Fase 5 — Módulos excepcionais e extensão

**Objetivo:** os dias que não são dias comuns, e o repertório local.

- Fluxos próprios: Semana Santa/Tríduo, Mortos e sepultamento,
  bênção do Santíssimo, procissões, apêndice de ocasiões — como
  roteiros guiados, não como dias do calendário comum.
- Fascículos: próprio diocesano/da ordem e repertório local como
  pacotes com endereço próprio, sem renumerar o corpo (modelo dos
  suplementos do livro); catálogo em português do Gabriel como
  primeiro fascículo exemplar, com os 29 ambíguos resolvidos e os 63
  não encontrados tratados (transcrever ou declarar ausência).
- Camada solesmiana separável (mostrar/ocultar episemas e ictus;
  estudo do agrupamento binário/ternário) e, a prazo, variantes de
  interpretação declaradas (semiologia) sem misturar com a vaticana.
- Busca avançada: por função+modo, por contorno melódico simples,
  por página impressa; página de cada peça com “onde aparece no ano”.

**Verificação:** Tríduo conferido contra o Liber; fascículo local
instalado sem quebrar o calendário geral.

---

## 5. Telas e fluxos (resumo)

1. **Hoje** (abertura): data litúrgica, classe/tempo com a razão,
   fila da missa (e do ofício, quando houver), botão grande
   “Cantar” (modo celebração) e “Ensaiar”. É a tela inicial — não a
   busca.
2. **Fila do dia:** itens em ordem, cada um com função, incipit,
   quem canta, rubrica curta, página do Liber, origem da camada;
   escolhas do mestre editáveis no lugar.
3. **Peça (ensaio):** partitura grande, tocar/pausar, tempo, altura,
   nota inicial, repetir frase, tradução, toque no neuma explica.
4. **Peça (celebração):** só partitura e avanço; próxima peça
   discreta; marcadores.
5. **Biblioteca:** catálogo em português, busca em todo o GregoBase,
   partes do livro, favoritos/listas — o app atual, reorganizado e
   sem jargão, atrás de um item de menu.
6. **Aprender:** neumas e sinais (a tabela viva), modos, salmodia,
   pronúncia — sempre ligando de volta a peças reais para cantar.
7. **Sobre/dados:** cobertura declarada, fontes (GregoBase CC0,
   Liber 1961), sincronização e comandos para quem mantém.

Navegação em português, nomes litúrgicos em latim com tradução na
primeira ocorrência (“Intróito (antífona de entrada)”).

---

## 6. Decisões que são do Gabriel

1. **Camada rubrical padrão:** corpo do livro, fascículo de 1960, ou
   calendário local da sua comunidade? (O plano supõe 1962 com o
   fascículo aplicado e camada local configurável depois.)
2. **Traduções:** fonte aceitável para o texto latino (tradução
   própria do coro, fonte pública conferida) e prioridade (ordinário
   primeiro?).
3. **Áudio:** timbre de referência (órgão suave, voz sintetizada,
   piano) e se o drone/ison entra já na Fase 2.
4. **Escopo do ofício:** vésperas de domingos/festas primeiro está
   bem, ou completas (que muita schola canta toda semana) sobe na
   fila?
5. **Contas e compartilhamento:** fila compartilhada por link basta,
   ou o coro precisa de conta/sincronização entre aparelhos?
   (O plano supõe link + estado local, sem conta.)

---

## 7. Riscos transversais e como não mentir para o corista

- **Ritmo:** a notação não fixa durações além de mora/episema; o áudio
  é modelo de estudo ajustável, dito em linguagem simples na tela.
- **Peças sem GABC ou ambíguas:** mostrar incipit, página do Liber e
  ausência declarada; nunca gerar melodia por chute.
- **Calendário local:** declarar a camada e a cobertura; festa local
  não prevista não pode virar dia errado em silêncio.
- **Direitos:** GregoBase é CC0; o Liber 1961 é referência estrutural
  (títulos, páginas, regras parafraseadas), sem reproduzir o livro;
  traduções só com fonte lícita.
- **Manutenção:** índice e corpus se atualizam pelo sincronizador já
  existente; o app publicado não pode depender dos 206 MB locais.

## 8. Recomendação de primeira fase

Começar pela **Fase 0 + o esqueleto da Fase 1** (“Hoje” só com a fila
da missa de domingos e festas maiores, escolhas mínimas do Kyriale):
é o menor conjunto que muda a experiência de “índice com partitura”
para “o que canto hoje, e como soa”. A Fase 0 sozinha já vale a pena
(áudio e leitura), mas é a folha do dia que faz o corista voltar todo
domingo. Critério de pronto da primeira entrega: um corista abre o
celular no domingo de manhã, vê a missa do dia montada, ouve o
intróito e o Kyrie na altura do coro, e canta a missa inteira pelo
modo celebração sem tocar numa busca.
