# A lógica do Liber Usualis — documento de referência para o app do corista

> Estudo sistemático de *The Liber Usualis with Introduction and Rubrics in
> English* (beneditinos de Solesmes, Desclée, Tournai/Nova York, 1961;
> imprimatur de 7 fev. 1961), a partir do PDF local
> `~/workspace/projects/liber-usualis-fontes/liberusualis-1961.pdf`
> (2.340 páginas, OCR ABBYY) e do estudo anterior
> `~/workspace/projects/liber-usualis-fontes/ESTRUTURA-LIBER.md`.
> Aqui há apenas fatos estruturais, títulos, regras resumidas com palavras
> próprias e faixas de página — nenhum texto longo da obra é reproduzido.
>
> Convenção: **p.** = página impressa do livro; **PDF p.** = página do
> arquivo. Rubricas e instruções desta edição estão em inglês; o canto, em
> latim, em notação quadrada de quatro linhas com sinais rítmicos de
> Solesmes. Termos litúrgicos vão em português, com o título inglês do livro
> entre parênteses quando ajuda a localizar a seção.

## Sumário

1. [Método e cobertura](#1-método-e-cobertura)
2. [O que o livro é — e o que ele não é](#2-o-que-o-livro-é--e-o-que-ele-não-é)
3. [Mapa do livro: partes, páginas e função](#3-mapa-do-livro-partes-páginas-e-função)
4. [Paginação impressa × PDF](#4-paginação-impressa--pdf)
5. [A lógica de navegação: um livro de remissivas](#5-a-lógica-de-navegação-um-livro-de-remissivas)
6. [Como se acha o canto do dia: calendário, classes, ocorrência e concorrência](#6-como-se-acha-o-canto-do-dia-calendário-classes-ocorrência-e-concorrência)
7. [Regras de interpretação: como o livro manda cantar](#7-regras-de-interpretação-como-o-livro-manda-cantar)
8. [Ordinário da missa e prefácios (pp. 1–10B)](#8-ordinário-da-missa-e-prefácios-pp-110b)
9. [Kyriale: missas I–XVIII, Credos e cantos ad libitum (pp. 11–97)](#9-kyriale-missas-ixviii-credos-e-cantos-ad-libitum-pp-1197)
10. [Tons comuns da missa (pp. 98–110)](#10-tons-comuns-da-missa-pp-98110)
11. [Ordinário do ofício e tons de salmo (pp. 111–316)](#11-ordinário-do-ofício-e-tons-de-salmo-pp-111316)
12. [Próprio do Tempo (pp. 317–1110)](#12-próprio-do-tempo-pp-3171110)
13. [Comum dos Santos, votivas e orações ocasionais (pp. 1111–1302)](#13-comum-dos-santos-votivas-e-orações-ocasionais-pp-11111302)
14. [Próprio dos Santos (pp. 1303–1762)](#14-próprio-dos-santos-pp-13031762)
15. [Sepultamento, Ofício e Missas dos Mortos (pp. 1763–1831)](#15-sepultamento-ofício-e-missas-dos-mortos-pp-17631831)
16. [Apêndices, índices e suplementos (p. 1832 em diante)](#16-apêndices-índices-e-suplementos-p-1832-em-diante)
17. [Fluxo de uso I: a missa cantada, página a página](#17-fluxo-de-uso-i-a-missa-cantada-página-a-página)
18. [Fluxo de uso II: vésperas, laudes e completas](#18-fluxo-de-uso-ii-vésperas-laudes-e-completas)
19. [Papéis: celebrante, cantores, coro, mestre de coro](#19-papéis-celebrante-cantores-coro-mestre-de-coro)
20. [Implicações para o app do corista](#20-implicações-para-o-app-do-corista)

---

## 1. Método e cobertura

- Extração integral com `pdftotext -layout` de **todas as 2.340 páginas**
  do PDF para `~/workspace/projects/liber-usualis-fontes/texto-completo.txt`
  (fora do git; 4,9 MB; ≈5,0 milhões de caracteres; ≈576 mil palavras).
  A extração preserva os quebras de página (`\f`): 2.340 páginas de
  conteúdo + 1 registro final vazio; 2.333 páginas com texto substancial.
  As páginas praticamente vazias são capa/versos e divisórias
  (PDF pp. 2, 50, 110, 962, 2226, 2240, 2340).
- Análise sistemática por parte: cabeçalhos correntes e títulos de seção
  foram varridos em **todas** as faixas (front matter, regras, calendário,
  mudanças rubrical-calendáricas, ordinário, Kyriale, tons comuns, ofício,
  salmos de vésperas por tom, Próprio do Tempo, Comum, Próprio dos Santos,
  Mortos, apêndices, índices e suplementos), com leitura integral das
  partes teóricas e rubrical (prefácios, regras de interpretação, rubricas
  da missa e do ofício, mudanças de 1960) e leitura estrutural — títulos,
  rubricas, remissivas e ordem das peças — das partes de repertório.
- Contagens de verificação (OCR, portanto aproximadas): ≈4.970 ocorrências
  de remissiva do tipo “p. N”; a densidade é maior no Próprio dos Santos
  (≈2,8/página) e no Comum (≈1,9/página) e menor no Kyriale/ordinário
  (≈0,1/página), o que já revela onde o livro “aponta” e onde ele
  “imprime”. Marcadores de estrutura: “AT MASS” ≈244, “AT VESPERS” ≈184,
  “AT LAUDS” ≈117, “AT COMPLINE” ≈91, “Ant.” ≈1.800, “E u o u a e”
  ≈820 ocorrências.
- Limites: o OCR da notação musical é ruidoso (neumas viram símbolos);
  números de página citados vêm do sumário impresso e dos cabeçalhos
  correntes, conferidos nos inícios de seção. Onde o OCR é ambíguo
  (ex.: páginas inseridas 262¹–262⁹), o fato estrutural é registrado sem
  forçar o algarismo exato.

## 2. O que o livro é — e o que ele não é

O Liber Usualis é um **compêndio de uso diário** (*usualis* = “de uso
comum”), não um livro de coro monumental nem um missal completo. Ele funde,
num só volume portátil, o que antes exigia vários livros:

| Livro-fonte | O que o Liber toma dele |
|---|---|
| Gradual romano | Cantos próprios e ordinários da missa (intróito, gradual, aleluia/trato, ofertório, comunhão, Kyriale) |
| Antifonário | Antífonas, hinos, responsórios e salmodia do ofício |
| Missal | Ordinário da missa (texto), coletas/secretas/pós-comunhões, leituras, prefácios |
| Breviário | Capítulos, lições breves, versículos, orações do ofício (parcial) |
| Ritual / Pontifical | Sepultamento, bênção do Santíssimo, confirmação, ordenação, recepção de bispo etc. (apêndice) |

Escopo declarado na introdução (pp. vii–viii), em resumo:

1. Kyriale com cantos *ad libitum*;
2. missa dos domingos e festas (inclusive de rito duplo) do ano inteiro,
   com vésperas e completas dos mesmos dias;
3. prima, terça, sexta e noa dos domingos e festas de I e II classe;
4. matinas só de quatro festas (Natal, Páscoa, Pentecostes, Corpus
   Christi) e laudes das festas de I classe;
5. ladainhas: missa das Rogações, Têmporas, semanas da Páscoa e de
   Pentecostes; vigílias de Natal, Epifania e Pentecostes;
6. Quarta-feira de Cinzas, Tríduo sacro e dia de Páscoa;
7. principais missas votivas e Ofício dos Mortos;
8. no início, os tons comuns da missa e do ofício; no apêndice, cantos
   para ocasiões especiais.

Consequências práticas dessa seleção:

- **Não é o breviário inteiro**: matinas comuns, laudes feriais completas e
  o saltério semanal integral não estão aqui — só o que um coro paroquial/
  monástico canta com frequência. Quem reza o ofício completo precisa de
  outro livro ao lado; o Liber pressupõe isso.
- **Não é só partitura**: traz texto das orações e leituras da missa e
  rubricas em inglês, porque o corista precisa saber *quando* cantar, não
  só *o quê*. A rubrica é parte do sistema, não ornamento.
- **Texto musical oficial + camada interpretativa**: a melodia é a da
  edição vaticana (texto oficial); por cima dela, Solesmes acrescenta os
  sinais rítmicos (episemas verticais/horizontais, pontos de aumento,
  ictus), autorizados pela Congregação dos Ritos como ajuda de execução.
  Ou seja: há duas camadas distinguíveis — *notas* (vaticanas) e
  *fraseado* (solesmiano). Um app deve poder mostrar/ocultar a segunda.
- **Edição de transição rubrical**: o corpo do livro ainda usa a
  nomenclatura antiga (duplos, semiduplos, simples, oitavas), mas o front
  matter traz um fascículo de **“Changes in the Liber Usualis”**
  (pp. LI–cviii) que aplica o decreto *Rubricae Breviarii et Missalis
  Romani* (25 jul. 1960): classes I–III de festas, domingos I/II, férias
  I–IV, só três oitavas (Natal, Páscoa, Pentecostes), regras novas de
  comemorações, Credo, conclusão da missa e uso de instrumentos. O
  corista de 1961 lia o corpo do livro *através* desse fascículo — o
  livro é, ele mesmo, um sistema com “patch notes” na frente. Qualquer
  digitalização fiel precisa decidir e declarar qual camada rubrical
  segue (a impressa no corpo ou a corrigida pelo fascículo).

## 3. Mapa do livro: partes, páginas e função

Páginas impressas (sumário, pp. v–vi) e início correspondente no PDF.

| Parte | pp. impressas | PDF p. inicial | Função para o corista |
|---|---|---|---|
| Sumário (*Table of Contents*) | v–vi | 5 | Índice de partes |
| Introdução (*Introduction*) | vii–viii | 7 | Escopo do volume; método de Solesmes |
| Prefácio da edição vaticana (*Preface to the Vatican Edition*) | ix–xvi | 9 | Princípios; tabela de neumas; rubricas do canto da missa |
| Regras de interpretação (*Rules for Interpretation*) | xvii–xxxix | 17 | Notação, ritmo, salmodia, pronúncia (§7) |
| Tabela de festas móveis (*Table of Movable Feasts*) | XL | 40 | Achar Páscoa etc. por ano (1961 em diante: número áureo, letra dominical) |
| Calendário romano (*Roman Calendar*) | XLI–L | 41 | Festa fixa de cada dia + classe + página no Próprio dos Santos |
| Mudanças no Liber (*Changes in the Liber Usualis*) | LI–cviii | 51 | Rubricas de 1960 que corrigem o corpo do livro (§6) |
| Ordinário da missa (*The Ordinary of the Mass*) | 1–7 | 111 | Texto fixo da missa para acompanhar o celebrante |
| Prefácios próprios (*Proper Prefaces*) | 8–10B | 118 | Prefácio por tempo/festa (+ 4 para certas dioceses) |
| Cantos ordinários da missa — **Kyriale** | 11–97 | 123 | Asperges/Vidi aquam, tons do *Gloria Patri* do intróito, missas I–XVIII, Credos I–VI, *ad libitum*, aleluia pascal |
| Tons comuns da missa (*Common Tones of the Mass*) | 98–110 | 210 | Como cantar orações, lições, Evangelho, prefácio, *Pater noster*, *Ite* |
| Cantos ordinários do ofício (*Ordinary Chants of the Office*) | 111–316 | 224 | Tons comuns, tons de salmo, salmos de vésperas por tom, laudes de festas, horas dominicais, vésperas/completas de domingo, semana ferial |
| **Próprio do Tempo** (*Proper of the Time*) | 317–1110 | 463 | Ano litúrgico móvel: Advento → domingos depois de Pentecostes |
| Antífonas do tempo como comemoração | 1080–1110 | ≈1270 | Comemorar domingo/feria em festa de I classe |
| **Comum dos Santos** (*Common of Saints*) | 1111–1272 | 1301 | Modelos por categoria de santo + Dedicação + Nossa Senhora |
| Missas votivas (*Votive Masses*) | 1273–1298 | 1467 | Trindade, Anjos, S. José, Espírito Santo, paz, nupcial etc. |
| Orações ocasionais (*Occasional Prayers*) | 1299–1302 | ≈1499 | Coletas/secretas/pós-comunhões avulsas |
| **Próprio dos Santos** (*Proper of the Saints*) | 1303–1762 | 1503 | Festas fixas, jan.–dez. (começa em 29/30 nov.: ano litúrgico) |
| Serviço de sepultamento (*Burial Service*) | 1763–1771 | 2009 | Trasladação do corpo, responsórios, *In paradisum* |
| Ofício dos Mortos (*Office for the Dead*) | 1772–1805 | 2018 | Vésperas, matinas (3 noturnos), laudes |
| Missas dos Mortos (*Masses for the Dead*) | 1806–1817 | ≈2050 | *Requiem* e variantes |
| Orações e absolvições dos Mortos | 1818–1831 | ≈2060 | 5 absolvições solenes; sepultamento de crianças |
| Apêndice I | 1832–≈1882 | 2078 | *Te Deum*, *Veni Creator*, procissões, bênção do Santíssimo, hinos por devoção/tempo |
| Apêndice II | 1*–≈70* | 2127 | Quarenta Horas, trato em tom de salmo, Finados, salmos da Semana Santa (nova versão latina) |
| Tabela alfabética de incipits (*Alphabetical Table*) | ≈71*–95* | 2193 | Índice de peças por incipit + modo + página |
| Tabela alfabética de festas | 96*–100* | 2220 | Índice de festas + página |
| Suplemento p/ congregações religiosas | fascículos próprios | 2225 | Ex.: S. Joana d’Arc, N. Sra. Medianeira, Coração Eucarístico |
| Próprios das dioceses dos EUA | (1)–(77) | 2265 | Festas próprias americanas + índices próprios |

Leitura do mapa: o livro é organizado **do fixo para o variável e do
geral para o particular** — primeiro o que se canta sempre (ordinário,
tons), depois o que muda pelo ano móvel (Tempo), depois os modelos
(Comum), depois o calendário fixo (Santos), depois o excepcional
(Mortos, apêndices). É a ordem inversa da experiência do dia (que começa
pelo próprio do dia e só então busca o ordinário), e é exatamente por
isso que o uso real exige marcadores (§5.4).

## 4. Paginação impressa × PDF

- **Não há deslocamento constante.** Há páginas inseridas com numeração
  própria (10B; 262¹–262⁹, comemorações comuns; 279A–279V, horas menores
  feriais; 1122¹–1122⁵, Comum dos Santos Papas; 1277B, 1283a–c etc.) e
  suplementos que reiniciam a numeração (1*, (1)). Cada inserção aumenta o
  deslocamento PDF−impressa dali em diante:

| Âncora (impressa) | PDF p. | Deslocamento |
|---|---|---|
| Ordinário da missa, p. 1 | 111 | +110 |
| Kyriale, p. 11 | 123 | +112 |
| Tons comuns da missa, p. 98 | 210 | +112 |
| Ordinário do ofício, p. 111 | 224 | +113 |
| Salmos de vésperas, p. 128 | 240 | +112 |
| Vésperas de domingo, p. 250 | 362 | +112 |
| Semana ferial, p. 280 | 426 | +146 |
| Próprio do Tempo, p. 317 | 463 | +146 |
| Comum dos Santos, p. 1111 | 1301 | +190 |
| Votivas, p. 1273 | 1467 | +194 |
| Próprio dos Santos, p. 1303 | 1503 | +200 |
| Sepultamento, p. 1763 | 2009 | +246 |
| Apêndice I, p. 1832 | 2078 | +246 |

- As remissivas internas (“p. 1225”) usam **sempre a página impressa** —
  é o “endereço” canônico de cada peça. Um app deve guardar esse endereço
  como metadado (é como os coristas se referem às peças entre si e como o
  índice alfabético funciona), mesmo que a navegação interna seja por
  links.
- Cabeçalhos correntes trazem, em geral, nome da seção/dia de um lado e
  número impresso do outro: são o GPS do livro ao folhear.

## 5. A lógica de navegação: um livro de remissivas

### 5.1 O princípio: imprimir uma vez, apontar muitas

Nenhuma peça repetível é reimpressa sem necessidade. O dia litúrgico é
**montado** a partir de peças guardadas em lugares diferentes, ligadas por
remissivas. Tipos de remissiva encontrados (com a forma típica):

| Tipo | Forma no livro | Exemplo de uso |
|---|---|---|
| Peça inteira noutra página | “Ant. *In illa die*. p. 323” | Antífona da prima buscada nas vésperas do mesmo domingo |
| Salmo em tom dado | “Psalms. 1. *Benedictus Dominus*. 8. G. 191” | Salmo de vésperas: incipit + tom/diferência + página nos salmos por tom |
| Cântico em tom dado | “Cant. *Magnificat*. 1. f. p. 207, or 213” | Simples (p. 207) ou solene (p. 213) |
| “Como em…” | “All as on the Feast of the Blessed Trinity, p. 909, except…” | Missa votiva = festa correspondente menos exceções |
| “O resto do Comum” | Rubrica inicial do Próprio dos Santos | O que não é próprio do santo vem do Comum da categoria |
| Variante por tempo | “P. T.” (*Paschal Time*), “Out of P. T.” | Mesma peça com/sem aleluia, ou versão pascal |
| Alternativa *ad libitum* | “or…”, “Another Chant” | Escolha legítima do mestre de coro |
| Remissiva negativa | “is omitted”, “is not said” | O que *não* cantar hoje (Gloria no Advento, aleluia na Septuagésima…) |

A densidade confirma: o Próprio dos Santos é quase só remissiva
(≈2,8 “p. N”/página) porque a maioria das festas é montada do Comum; o
Kyriale quase não remete (≈0,1/página) porque é repertório-fonte.

### 5.2 As três camadas de cada celebração

Toda missa/ofício cantado combina três camadas, guardadas em três lugares:

1. **Próprio** (do Tempo ou do Santo): o que é só daquele dia —
   intróito, gradual, aleluia/trato, ofertório, comunhão; antífonas,
   capítulo, hino, versículo, antífona do *Magnificat/Benedictus*, oração.
2. **Comum** (dos Santos ou do ofício): o modelo da categoria quando o
   próprio não cobre tudo; e os salmos/horas no formato padrão.
3. **Ordinário + tons comuns**: o fixo — Kyrie/Gloria/Credo/Sanctus/
   Agnus/Ite (Kyriale), tom da oração, do Evangelho, do prefácio etc.

Montar o dia = resolver essas três camadas na ordem da celebração. É um
trabalho de **compilação**, feito antes (pelo mestre de coro, com o
calendário/oracional diocesano) e executado durante (pelo corista,
virando páginas).

### 5.3 Rubricas: o “código” em vermelho

- Rubrica (do latim *ruber*, vermelho) é instrução, não texto cantado:
  quem canta, quando, o que omitir, para onde virar. Nesta edição, em
  inglês e em tipo menor/vermelho; o texto cantado vai em preto, com
  acentos marcados nas sílabas tônicas (ajuda de pronúncia/fraseado).
- Sinais tipográficos que o corista lê sem pensar:
  - **\*** (asterisco): fim da entonação do cantor; o coro entra aí.
    **\*\***: coro inteiro retoma (ex.: fim do Kyrie dividido).
  - **℣. / ℟.** (*versiculus/responsum*): versículo e resposta —
    diálogo cantor↔coro ou celebrante↔coro.
  - **Ant., Intr., Grad., Offert., Comm.**: função da peça.
  - **Número romano/arábico antes da peça** (ex.: “Ant. 7. c2”,
    “8. G”): **modo** (1–8) + **diferência** (terminação do tom de
    salmo: letra/símbolo). É a chave que liga antífona ↔ salmo (§11.2).
  - **E u o u a e** no fim da antífona: as vogais da terminação do
    *Gloria Patri* (*sa**e**c**u**l**o**r**u**m. **A**m**e**n* →
    e-u-o-u-a-e) escritas sob as notas da cadência final do tom — mostra
    como o salmo termina para “encaixar” de volta na antífona.
  - **P. T. / T. P.**: tempo pascal; **Flex †**, **\*** no salmo: flexa e
    mediação (§7.6); negrito/itálico nos salmos por tom: sílabas de
    acento/preparatórias das cadências.
  - Barras divisórias (quarto, metade, inteira, dupla): pontuação
    rítmica/respiração e, nas peças alternadas, troca de coro (§7.4).

### 5.4 Marcadores, fitas e o “virar de página”

Um Liber de uso real tem várias fitas/marcadores simultâneos, porque a
celebração salta entre camadas. Numa missa dominical típica, os pontos
marcados são, no mínimo: (1) próprio do dia; (2) Kyriale escolhido;
(3) Credo; (4) prefácio do tempo; (5) tons comuns (*Ite*, respostas).
Numa festa de santo, soma-se (6) o Comum da categoria. Nas vésperas:
(1) próprio/comum do dia; (2) salmos por tom ou vésperas de domingo;
(3) *Magnificat* no tom; (4) comemorações; (5) antífona mariana final.
O corista experiente **prepara a sequência antes** e durante a celebração
só segue a fila de marcadores; o iniciante se perde justamente nos
saltos. Esta é, provavelmente, a maior dor que o app pode resolver (§20).

### 5.5 Índices: as duas portas de entrada

- **Por data**: tabela de festas móveis (p. XL) + calendário romano
  (pp. XLI–L, com classe e página) → Próprio do Tempo/Santos.
- **Por incipit**: tabela alfabética (PDF p. 2193) lista intróitos,
  graduais, versos de aleluia, tratos, ofertórios, comunhões, antífonas,
  hinos e salmos por primeiras palavras, com modo e página; tabela de
  festas (96*–100*) faz o mesmo por nome da festa. É a busca do livro —
  e a prova de que o incipit é o identificador natural de cada peça.


## 6. Como se acha o canto do dia: calendário, classes, ocorrência e concorrência

O livro não decide sozinho o que se celebra hoje: ele fornece as peças e
as regras; a decisão vem do **calendário** (universal + diocesano/da
ordem) aplicado às regras do fascículo de mudanças (pp. LI–cviii).
Resumo do sistema de 1960 tal como o fascículo o apresenta:

### 6.1 Classes (a “hierarquia” que resolve conflitos)

| Categoria | Classes | Exemplos / notas |
|---|---|---|
| Domingos | I e II | I: 4 do Advento, 4 da Quaresma + 2 da Paixão, Páscoa, *in albis*, Pentecostes. Domingo começa nas I vésperas de sábado |
| Festas | I, II, III | I começa nas I vésperas da véspera; II/III, de matinas a completas do dia (festas do Senhor II classe deslocando domingo ganham I vésperas) |
| Férias (dias de semana) | I–IV | I: Cinzas e Semana Santa; II: 17–23 dez., Têmporas do Advento/Quaresma/setembro; III: Quaresma/Paixão e Advento até 16 dez.; IV: as demais |
| Vigílias | I–III | I: Natal, Pentecostes; II: Ascensão, Assunção, S. João Batista, SS. Pedro e Paulo; III: S. Lourenço |
| Oitavas | I e II | Só Natal (II; dia oitavo, 1 jan., I), Páscoa e Pentecostes (I) |
| Comemorações | privilegiadas / ordinárias | Privilegiadas: domingo, dia I classe, dias da oitava de Natal, Têmporas de setembro, férias do Advento/Quaresma/Paixão, ladainhas maiores (na missa) |

Correspondência com a nomenclatura antiga impressa no corpo do livro:
duplo de I classe → I classe; duplo de II → II; duplo maior, duplo menor
e semiduplo → III; “simples” (desde 1955, comemoração) continua
comemoração. Algumas festas são rebaixadas a comemoração, outras sobem
de classe, algumas saem do calendário e três entram (Batismo do Senhor,
13 jan.; S. Gregório Barbarigo; S. Antônio Maria Claret) — lista completa
em pp. LXVII–LXVIII do fascículo.

### 6.2 Ocorrência e concorrência

- **Ocorrência**: dois ofícios caem no mesmo dia → o de maior classe
  vence; o outro é comemorado (se permitido) ou omitido/transferido.
  Exceções célebres: 8 dez. em domingo mantém a Imaculada Conceição no
  lugar do domingo; festas do Senhor I/II classe (Preciosíssimo Sangue,
  Transfiguração) deslocam domingo II classe sem comemoração dele;
  festas “de domingo” (Santo Nome, Sagrada Família, Trindade, Cristo Rei)
  substituem o domingo com todos os direitos.
- **Concorrência**: as II vésperas de hoje encontram as I vésperas de
  amanhã → vence a II vésperas do ofício de mesmo grau; o outro é
  comemorado. É por isso que sábado à tarde já pode ser “domingo” e que
  a véspera de festa I classe já canta a festa.
- **Comemorações**: número limitado por classe (I classe e missa cantada
  não conventual: 1 privilegiada; domingo II: 1, de festa II, salvo
  privilegiada; II classe: 1; III/IV: até 2; nunca mais de 3 orações).
  A comemoração do tempo vem primeiro; Pedro↔Paulo comemoram-se sempre
  mutuamente sob uma só conclusão. Para o coro, comemoração = antífona +
  versículo + oração inseridos em laudes/vésperas (e coleta/secretas/
  pós-comunhão na missa) — peças buscadas no próprio/comum do dia
  comemorado ou nas “comemorações comuns” (pp. 262¹–262⁹) e nas
  antífonas do tempo (p. 1080).

### 6.3 Tempos litúrgicos (fronteiras que mudam o canto)

| Tempo | Começo → fim (fascículo, pp. LV–LVI) | Efeitos típicos no canto |
|---|---|---|
| Advento | I vésperas do I domingo → noa da véspera de Natal | Sem Gloria (exceto festas); Kyriale XVII/XVIII; sem órgão/instrumentos (exceto III domingo e sustento do canto) |
| Natal (*tempus natalicium*) | I vésperas de Natal → 13 jan. (Natividade até noa de 5 jan.; Epifania daí a 13 jan.) | Prefácio de Natal/Epifania; oitava com regras próprias |
| Septuagésima | I vésperas da Septuagésima → completas da terça de Carnaval | Some o aleluia (entra *Laus tibi* no ofício; trato na missa); roxo, sem Gloria dominical |
| Quaresma | Matinas de Cinzas → missa da vigília pascal (exclusive); Paixão a partir das I vésperas do I domingo da Paixão | Trato, sem aleluia/Gloria dominical; Kyriale XVII/XVIII; Semana Santa/Tríduo com rito próprio |
| Tempo pascal | Missa da vigília pascal → noa do sábado depois de Pentecostes (Páscoa, Ascensão, oitava de Pentecostes) | Aleluia em tudo (inclusive acrescentado a antífonas/intróitos), *Vidi aquam*, Kyriale I, Gloria, sequências |
| *Per annum* | 14 jan. → noa do sábado antes da Septuagésima; I vésperas da Trindade → noa do sábado antes do Advento | Domingos depois da Epifania/Pentecostes; Kyriale XI dominical |

Regra de instrumentos (instrução de 1958, pp. cviii–cix): órgão e demais
instrumentos proibidos no Advento, Quaresma/Paixão (até o Gloria da
vigília pascal), Têmporas de setembro e Ofício/missas dos Mortos, com
exceções (festas de preceito, padroeiro, III Advento/IV Quaresma, sustento
do canto; silêncio absoluto no Tríduo, salvo exceções nomeadas). Para o
corista: nesses tempos, a nota inicial vem só da voz do cantor.

## 7. Regras de interpretação: como o livro manda cantar

Fontes: prefácio vaticano (pp. ix–xvi, incl. tabela de neumas e rubricas
da missa) e *Rules for Interpretation* (pp. xvii–xxxix), em nove seções.
Resumo operacional — o que muda a execução:

### 7.1 Notação (I–III)

- Pauta de **quatro linhas** (contadas de baixo para cima), linhas
  suplementares no máximo uma acima/abaixo. Duas claves móveis: **dó**
  (2ª, 3ª ou 4ª linha) e **fá** (3ª, raramente 4ª). A clave só posiciona
  a melodia na pauta; pode mudar no meio da peça.
- **Guia** (*custos*): sinal no fim da linha que antecipa a primeira nota
  da linha seguinte (e, numa mudança de clave, fixa a altura real).
  Para o corista, é o “aviso de virada” — o app deve preservar essa
  função ao quebrar linhas.
- Material melódico: escala diatônica de dó + **si bemol** como única
  alteração. O bemol vale para a palavra inteira e até a primeira barra
  (mesmo quarto de barra); volta ao natural em palavra nova, após barra
  ou com bequadro. Às vezes vem junto à clave e vale para a peça toda.
- **Altura relativa, não absoluta**: a notação não fixa o tom de
  concerto. Canta-se na altura cômoda para as vozes, o tamanho da igreja
  e o caráter da peça. Transpor à vista é habilidade normal (o livro
  recomenda solfejo tônico para isso). Consequência: quem dá a nota
  inicial escolhe a altura — decisão do cantor/mestre, não da página.

### 7.2 Modos (II)

- O número no início de cada peça (1–8) indica o **modo**: não é “tom”
  maior/menor, e sim qual nota funciona como final/tônica modal, com
  âmbito (autêntico/plagal) e intervalos característicos próprios, tudo
  com o mesmo material diatônico. Modos ímpares (1, 3, 5, 7) são
  autênticos; pares (2, 4, 6, 8), plagais dos anteriores.
- O modo governa: escolha do tom de salmo e da diferença (§11.2),
  cadências, nota de recitação e o “encaixe” antífona↔salmo. Ler o modo
  é ler o endereço harmônico da peça.

### 7.3 Neumas: nomes e valores (III–IV)

Notas isoladas: *punctum* (quadrado) e *virga* (com haste). Grupos:

| Família | Neumas |
|---|---|
| 2 notas | *podatus/pes* (sobe), *clivis/flexa* (desce), *epiphonus* e *cephalicus* (liquescentes) |
| 3 notas | *scandicus* (sobe), *salicus* (sobe com nota de apoio), *climacus* (desce), *torculus* (sobe-desce), *porrectus* (desce-sobe) |
| Compostos | *torculus/porrectus resupinus/flexus*, *pes/scandicus subpunctis*, *scandicus flexus*, *climacus resupinus*, *ancus* |
| Especiais | *strophicus* (notas repetidas suaves), *pressus* (repetidas com intensidade), *oriscus*, *quilisma* (nota “ondulante”, leve; a anterior alonga e enfatiza), *trigon*, *bivirga/tristropha* (nota dobrada/triplicada), notas liquescentes (meia-voz na passagem de sílaba: ditongos, encontros consonantais) |

Regras de leitura que afetam o canto: no *podatus*, a nota grave vem
antes da aguda; a linha grossa do *porrectus* vale duas notas (topo →
base); notas repetidas em aposição (*strophicus/pressus*) somam duração
proporcional ao número, fundindo-se numa só nota longa (no *pressus*, o
ictus cai na primeira); losangos descendentes do *climacus* são
subordinados à nota culminante e ligam-se a ela; cada neuma canta-se
como um só impulso vocal, e neumas vizinhos se distinguem por sílaba,
espaçamento ou barra — sem pausa dentro da palavra (“regra de ouro”:
nunca respirar nem alongar antes de sílaba nova da mesma palavra).

### 7.4 Pausas e respiração (V)

- Valor-base: a nota isolada vale a sílaba; sílaba ≈ colcheia. Melodia se
  divide em períodos, seções e frases; as últimas notas de cada divisão
  alongam e amaciam (sem novo impulso).
- Hierarquia de barras: **quarto de barra** (subdivisão rítmica, em geral
  sem respirar), **meia barra** (fim de seção: respira-se sem quebrar o
  movimento, encurtando um pouco a nota pontuada anterior), **barra
  inteira** (fim de período: pausa maior) e **barra dupla** (fim da peça
  ou de parte principal; nas peças alternadas, troca de coro). A
  **vírgula** permite respiração rapidíssima “roubada” do valor da nota
  anterior. Em peças melismáticas (graduais, aleluias, ofertórios),
  pode-se respirar entre barras, no fim de grupos melódicos pequenos e
  de preferência sobre nota longa — nunca quebrando palavra ou neuma.
- Asterisco no texto marca o fim da entonação e a entrada do coro; a
  pontuação rítmica ali (ponto/episema horizontal) diz se há pausa ou se
  entra direto.

### 7.5 Ritmo livre e ictus solesmiano (VI–VII)

- **Sem compasso**: não há barras de compasso nem tempo forte regular. O
  ritmo é livre — entrelaçamento de grupos binários e ternários, como a
  prosa latina que ele veste. A sílaba acentuada latina é o elemento
  ársico (leve, elevado); final e penúltima fraca são téticas (suaves).
  Da palavra nasce a frase; da frase, o período. Nas peças mais
  ornamentadas, o ritmo melódico ganha autonomia, sem perder a liberdade.
- **Ictus**: passo/apoio rítmico que cai a cada 2 ou 3 notas (nunca dois
  seguidos, salvo nota dobrada). Não é acento dinâmico: é sentido e
  insinuado pelo timbre, mais na mente que na voz; sua força varia com
  sílaba e posição melódica (crescendo suave ao subir, decrescendo ao
  descer, sem contrastes bruscos). O acento latino mantém o caráter leve
  mesmo quando coincide com o ictus.
- **Episema vertical**: sinal de Solesmes que marca o ictus quando a
  notação não o mostra. **Episema horizontal / ponto de aumento**:
  alonga a nota (em geral o dobro) e amacia o fim de frase.
- As três regras do ictus, em ordem de precedência:
  1. nota marcada com episema vertical;
  2. nota sustentada (*distropha, tristropha, bivirga, pressus, oriscus*,
     nota pontuada, nota antes do *quilisma*) — desloca o ictus do início
     do grupo para a primeira das notas dobradas;
  3. primeira nota de cada grupo/neuma (compostos se resolvem em grupos
     de 2–3; a *virga* conta como início de grupo).
  Se sobrarem mais de 3 notas entre ictus, insere-se ictus de subdivisão
  (4 = 2+2; 5 = 2+3 ou 3+2, conforme melodia/texto). Em passagens
  silábicas sem sinais: conta-se de trás para frente, de 2 em 2, a partir
  do último ictus certo — ou segue-se a melodia, preferindo fins de
  palavra e sílabas acentuadas e evitando penúltimas fracas.
- Uniformidade acima de gosto pessoal: mesmo quem discorda de uma
  aplicação deve seguir o agrupamento corrente, para o coro cantar como
  uma só voz; ninguém deve sobressair, arrastar nem apressar.

### 7.6 Salmodia (VIII)

Anatomia do tom de salmo (8 tons + *tonus peregrinus*):

| Parte | Função |
|---|---|
| **Entonação** (*intonation*) | Fórmula inicial (2–3 notas/grupos sobre as 2–3 primeiras sílabas, sem exceção) que liga a antífona à nota de recitação; cantada pelo cantor no 1º versículo (e a cada versículo nos cânticos *Benedictus/Magnificat/Nunc dimittis*) |
| **Tenor / dominante** | Nota de recitação do corpo do versículo; leitura cantada, com vida e sem pressa, sem cortes até a mediação |
| **Flexa** (†) | Se a primeira metade é longa, a voz “dobra” para nota inferior dobrada; pode respirar sem quebrar o movimento |
| **Mediação** | Cadência do meio do versículo (antes do \*) |
| **Terminação / cadência final** | Cadência do fim; quando há várias (diferências), quem escolhe é a antífona |

- Cadências de **um acento** ou de **dois acentos**; palavra
  proparoxítona pede nota extra (impressa vazada) antes do acento/clivis;
  sílabas preparatórias (1–3) antecedem o acento. Nos salmos por tom
  (pp. 128–218), negrito = sílaba do acento, itálico = preparatória, e a
  rubrica inicial resolve cada caso — o livro faz a “conta” pelo
  corista.
- Fórmulas **simples** (salmos) e **solenes** (cânticos, impressas com o
  *Magnificat*, pp. 207–218; uso ao menos nas festas I/II classe).
  Permissões solesmianas registradas: cadência solene dos modos 1 e 6
  tratável como de um acento com três preparatórias; no *tonus
  peregrinus*, nota extra facultativa na mediação.

### 7.7 Latim litúrgico: leitura e pronúncia (IX)

- Princípio: não se canta o que não se lê fluentemente nem se entende;
  ditado e fraseado mandam no ritmo. Acento tônico leve, arredondado e
  levemente alongado (vale uma nota, não duas); acento fraseológico
  agrupa palavras em torno da palavra importante. Nunca “comer” a
  penúltima fraca.
- Pronúncia romana (resumo): vogais puras e abertas, uma só qualidade por
  vogal (*a* como em “father”, *u* como “oo”); *ae/oe* = *e*; ditongos
  *au/eu* com vocalização na primeira vogal; vogais vizinhas em geral são
  sílabas separadas. Consoantes: *c/sc* antes de *e/i* palatais
  (*caelum, descendit*), *ch* = *k*, *g* antes de *e/i* suave, *gn*
  palatal (*Magnificat*), *h* mudo (exceto *mihi/nihil* = *miki/nikil*),
  *j/i* = *y* (*alleluia*), *ti* + vogal = *tsi* (*gratia*, exceto após
  *s/x/t*), *x* = *ks* (suave entre vogais), *xc* antes de *e/i* =
  *ksh* (*excelsis*), *z* = *dz*, consoantes dobradas soam dobradas,
  *r* levemente rolado sem deformar a vogal anterior.
- Para um coro brasileiro, o ponto crítico é trocar a pronúncia
  “italiana de ouvido” por regra explícita e uniforme — o livro insiste
  na uniformidade como valor em si.


## 8. Ordinário da missa e prefácios (pp. 1–10B)

- **Ordinário da missa** (pp. 1–7): texto fixo completo, do salmo
  *Iudica me* e Confiteor ao último Evangelho, com variantes assinaladas
  (missas dos Mortos; Paixão; oitavas no *Communicantes/Hanc igitur*).
  Não é partitura: é o roteiro para o corista saber em que ponto da missa
  está e o que responde (*Et cum spiritu tuo, Amen, Sed libera nos a
  malo* etc.). As partes cantadas do ordinário estão no Kyriale e nos
  tons comuns; aqui está o texto que as costura.
- **Prefácios próprios** (pp. 8–10): Natal/Corpus Christi, Epifania,
  Quaresma, Paixão/Santa Cruz, Páscoa, Ascensão, Pentecostes, Trindade
  (e domingos *per annum*), Sagrado Coração, Cristo Rei, Nossa Senhora,
  S. José, Apóstolos, Mortos. O prefácio da festa vale também na oitava,
  salvo prefácio próprio da festa ocorrente. Prefácios para certas
  dioceses (pp. 10–10B): Advento, Santíssimo Sacramento, Dedicação de
  igrejas, Todos os Santos/padroeiros.
- A escolha do prefácio é decisão do dia (tempo/festa), indicada por
  remissiva no próprio (“Preface of the Blessed Trinity, p. 9”); a
  melodia de cantá-lo está nos tons comuns (§10).

## 9. Kyriale: missas I–XVIII, Credos e cantos ad libitum (pp. 11–97)

### 9.1 Antes do Kyriale propriamente dito

- **Asperges** (p. 11): aspersão antes da missa dominical fora do tempo
  pascal (antífona modo 7 + salmo 50 + oração; sem *Gloria Patri* no I
  domingo da Paixão; omitido no Domingo de Ramos). **Vidi aquam**
  (p. 12): o mesmo rito no tempo pascal, da Páscoa a Pentecostes
  inclusive. O corista canta antífona–versículo–antífona enquanto o
  celebrante asperge; é a “porta de entrada” da missa cantada dominical.
- **Tons do ℣. *Gloria Patri* do intróito** (pp. 14–15): fórmulas da
  doxologia por modo/diferência, para fechar o versículo do salmo do
  intróito de modo a reentrar na antífona. É o equivalente, na missa, do
  euouae do ofício.

### 9.2 As dezoito missas

Cada “missa” do Kyriale é um conjunto Kyrie–Gloria–Sanctus–Agnus
(–*Ite/Benedicamus*) de mesmo caráter, ordenado por solenidade/tempo.
Páginas impressas de início (conferidas nos cabeçalhos):

| Missa | Uso indicado no livro | p. | Observações de uso |
|---|---|---|---|
| I | Tempo pascal | 16 | *Ite* com duplo aleluia na oitava da Páscoa |
| II | Festas de I classe (1) | 19 | Da vigília pascal ao sábado de Páscoa, *Ite* com aleluia |
| III | Festas de I classe (2) | 22 | |
| IV | Festas de II classe (1) | 25 | |
| V | Festas de II classe (2) | 28 | |
| VI | Festas de II classe (3) | 31 | |
| VII | Festas de II classe (4) | 34 | |
| VIII | Festas de II classe (5) | 37 | *De Angelis* — a mais conhecida/popular |
| IX | Festas de Nossa Senhora (1) | 40 | *Cum iubilo* |
| X | Festas de Nossa Senhora (2) | 43 | *Alme Pater* |
| XI | Domingos do ano | 46 | *Orbis factor* — o ordinário dominical padrão |
| XII | Festas de III classe (1) | 48 | |
| XIII | Festas de III classe (2) | 51 | |
| XIV | Festas de III classe (3) | 54 | *Jesu Redemptor* |
| XV | Comemorações | 56 | Fornece o *Ite* para XVI–XVIII e para missas sem aleluia |
| XVI | Férias do ano | 59 | Sem Gloria (ferial); *Ite* da XV |
| XVII | Domingos do Advento e da Quaresma | 60 | Sem Gloria; alternativa *ad libitum* XI, p. 86 |
| XVIII | Férias do Advento e da Quaresma | 62 | Sem Gloria; *Benedicamus* se segue procissão |

Regras de escolha e combinação:

- A classe/tempo do dia (§6) indica a faixa; dentro da faixa (ex.:
  II classe tem cinco conjuntos), a escolha é do mestre de coro,
  ponderando solenidade local, capacidade do coro e variedade.
- **O ordinário não é camisa de força** (rubrica ao fim dos Credos,
  p. 78, em resumo): cantos de uma missa podem combinar-se com os de
  outra — **exceto as missas feriais** — e cantos *ad libitum* podem
  entrar para maior solenidade. Ou seja: Kyrie de uma, Gloria de outra,
  Sanctus/Agnus de uma terceira é prática prevista, não abuso.
- **Gloria**: omitido nos domingos/férias do Advento, Septuagésima,
  Quaresma/Paixão (salvo festas) e nas missas feriais/de comemoração;
  por isso XVI–XVIII nem o trazem impresso.
- **Ite, missa est / Benedicamus Domino**: o tom segue o Kyrie da missa
  escolhida; XVI–XVIII tomam o da XV; havendo procissão depois da missa
  (ex.: Corpus Christi, Quinta-feira Santa), canta-se *Benedicamus* como
  na missa II (ou XVI), com exclusão dos demais; na oitava da Páscoa,
  *Ite* com duplo aleluia; nos Mortos, *Requiescant in pace* → *Amen*.
  O coro responde *Deo gratias* no mesmo tom.
- Alternância: Kyrie 3+3+3 entre cantores e coro (ou dois coros), com o
  último Kyrie dividido por \*/\*\*; Gloria e Credo entoados pelo
  celebrante e continuados pelo coro, inteiro ou alternado; Sanctus e
  Benedictus sem quebra quando gregorianos (silêncio da consagração ao
  *Pater noster*); Agnus 3 vezes, com entonação dos cantores ou
  alternância, fechando em coro inteiro.

### 9.3 Credos I–VI (pp. 64–78)

Seis melodias do *Credo* (I p. 64, II p. 66, III p. 68, IV p. 71, V p. 73,
VI p. 75), independentes da missa escolhida: combinam-se livremente com
qualquer conjunto (o III é o mais difundido). Quando se canta (fascículo,
pp. LXIV–LXV): todos os domingos, festas I classe, festas II classe do
Senhor e de Nossa Senhora, oitavas de Natal/Páscoa/Pentecostes, dias
natais de Apóstolos/Evangelistas, Cátedra de S. Pedro e S. Barnabé. Não
se canta: Quinta-feira Santa, vigília pascal, demais II classe, votivas
II classe, festas/votivas III–IV, por mera comemoração, Mortos.
Entonação do celebrante; coro entra em *Patrem omnipotentem*.

### 9.4 Cantos ad libitum (pp. 79–94) e aleluia pascal (pp. 95–97)

- *Chants ad libitum*: Kyries suplementares com tropos no título
  (I *Clemens Rector*, III *Rector cosmi pie*, VII *Splendor aeterne*,
  IX *O Pater excelse* etc.), Glorias (inclusive um para domingos do
  Advento/Quaresma, p. 86, e um “ambrosiano”, p. 91), Sanctus e Agnus
  avulsos. Função: solenidade extra e repertório de reserva sem quebrar
  a faixa de classe.
- *Method of singing Alleluia in Paschal Time* (pp. 95–97): como
  acrescentar aleluia, por modo (oito tons), ao intróito, ofertório e
  comunhão no tempo pascal quando a peça não o traz — regra gerativa,
  não peça nova.

## 10. Tons comuns da missa (pp. 98–110)

Fórmulas de recitativo cantado para as partes do celebrante/ministros
que o coro precisa acompanhar e responder:

| Bloco | Conteúdo | Uso |
|---|---|---|
| Tons das orações | Festal (domingos/festas), ferial, solene antigo *ad libitum*, com flexa, *metrum* e conclusão marcados | Coletas, secretas, pós-comunhões; respostas *Amen* |
| Tons das lições/profecia e epístola | Cadências de flexa, *metrum*, ponto final, interrogação | Leituras antes do Evangelho |
| Tom do Evangelho | Fórmula própria, com conclusão e interrogação | Diácono/celebrante; coro responde *Gloria tibi / Laus tibi* |
| Tons do prefácio | Ferial, festal/solemne e soleníssimo (*Per omnia saecula… Dominus vobiscum… Sursum corda…*) | Diálogo do prefácio até o Sanctus |
| *Pater noster*, *Pax Domini*, *Ite/Benedicamus* | Fórmulas e respostas | Fecho da missa |

Lógica: são **moldes melódicos aplicados a texto variável**, com
cadências ancoradas nos acentos finais das frases (flexa no meio,
*metrum* antes da conclusão). O corista não decora peças: reconhece a
cadência e entra na resposta no tom certo.

## 11. Ordinário do ofício e tons de salmo (pp. 111–316)

### 11.1 Tons comuns do ofício (pp. 112–127)

- Abertura das horas: *Deus in adiutorium* em tom festal (matinas,
  laudes, vésperas; terça antes de missa pontifical), simples (horas
  menores e completas) e solene facultativo nas vésperas de festas muito
  solenes. Da Septuagésima à Quarta-feira Santa, *Laus tibi Domine* no
  lugar do aleluia final.
- **Oito tons de salmo** (pp. 112–117): para cada tom, entonação, tenor/
  flexa, mediação e terminações (diferências) com seu número de acentos
  e sílabas preparatórias. Regras de entonação: cantor entoa o 1º
  versículo de cada salmo/divisão com *Gloria Patri* próprio; versículos
  seguintes começam no tenor; nos cânticos (*Benedictus, Magnificat,
  Nunc dimittis*), a entonação se repete a cada versículo; fórmulas
  solenes dos cânticos valem ao menos para festas I/II classe.
- Tons de versículos, absolvições e bênçãos, lições (ordinário e solene),
  capítulo, lição breve, orações e *Benedicamus Domino* por classe/tempo
  (pp. 118–127) — o *Benedicamus* do ofício tem tabela própria por
  solenidade, como o *Ite* da missa.

### 11.2 Antífona ↔ salmo: modo, diferença e euouae

O coração mecânico do ofício:

1. Cada antífona traz **modo** (1–8) e **diferência** (ex.: 7. c2,
   8. G, 1. f). A diferença é a cadência final do tom de salmo escolhida
   para que o fim do salmo/*Gloria Patri* reentre suavemente no início
   da antífona repetida.
2. O **euouae** impresso após a antífona mostra, em notas, essa cadência
   final (vogais de *saeculorum. Amen*). Lendo o euouae, o cantor sabe
   como o salmo vai terminar antes de começá-lo — e escolhe a altura
   inicial da antífona já pensando no tenor do salmo.
3. Estrutura de cada salmo do ofício: **antífona inteira** (entonada pelo
   cantor até o \*, coro completa) → **salmo** em versículos alternados
   entre os dois lados do coro, com *Gloria Patri* → **antífona inteira
   repetida**. Desde 1960, a antífona é sempre inteira antes e depois,
   em todas as horas (antes, em dias menores, era só entoada). No tempo
   pascal acrescenta-se aleluia à antífona se ela não o tem; da
   Septuagésima à vigília pascal, omite-se o aleluia final.
4. Se o salmo começa com as mesmas palavras da antífona, não se repetem:
   entra-se na palavra seguinte (salvo aleluia pascal a acrescentar).

### 11.3 Salmos de vésperas agrupados por tom (pp. 128–218)

A grande inovação prática destacada na introdução: os salmos mais usados
nas vésperas (109 *Dixit Dominus*, 110 *Confitebor*, 111 *Beatus vir*,
112 *Laudate pueri*, 113 *In exitu*, 114 *Credidi*, 116 *Laudate
Dominum*, 121 *Laetatus sum*, 125 *In convertendo*, 126 *Nisi Dominus*,
127 *Beati omnes*, 129 *De profundis*, 131 *Memento*, 137 *Confitebor
quoniam*, 138 *Domine probasti me*, 143 *Benedictus Dominus/Deus
canticum*, 144 *Exaltabo te*, 145 *Lauda anima* [no índice como
*Miserator/Fidelis Dominus*], 147 *Lauda Jerusalem*) e o *Magnificat*
(pp. 207–218, simples e solene) são impressos **em cada tom/diferência
em que podem ser cantados**, com entonação, flexa e cadências já
aplicadas ao texto (negrito = acento, itálico = preparatória). O corista
não precisa calcular cadência: acha “salmo × tom” e canta. Laudes e horas
menores não receberam o mesmo tratamento porque, diz a introdução, são
cantadas por coros mais experientes. Fecham a seção os salmos de
completas de sábado no tempo pascal (pp. 219–220).

### 11.4 Laudes de festas e horas dominicais (pp. 221–279)

- **Laudes de festas** (p. 221): esqueleto fixo (salmos 92, 99, 62, salmo
  variável, cântico dos três jovens, salmos 148–150 sob uma antífona,
  capítulo, hino, versículo, antífona do *Benedictus* pp. 222–223) no
  qual se encaixam as cinco antífonas do próprio/comum da festa.
- **Domingo: prima, terça, sexta, noa** (pp. 224–249): ordinário completo
  das horas menores dominicais, com variantes por tempo (Advento,
  Quaresma, tempo pascal, festas solenes), responsórios breves próprios
  de cada tempo e lições breves sazonais. Prima inclui, fora dos tempos
  assinalados, o símbolo atanasiano só na Trindade (fascículo).
- **Vésperas de domingo** (pp. 250–261): o modelo de vésperas do livro —
  abertura festal, 5 salmos (109–113) cada um com sua antífona (no tempo
  pascal, antífona única de aleluia para os cinco), capítulo, hino
  *Lucis creator*, versículo, antífona do *Magnificat* do domingo (vem
  do Próprio do Tempo), oração, comemorações/sufrágio. Salmos alternativos
  do tempo pascal são dados por remissiva aos salmos por tom.
- **Comemorações comuns dos santos** (pp. 262¹–262⁹): antífona/versículo
  prontos para comemorar mártir, confessor bispo/não bispo, virgem, santas
  mulheres etc. em I/II vésperas, quando o dia comemorado não traz os
  seus — peça de encaixe entre o próprio e o comum.
- **Completas de domingo** (pp. 262–279): o ofício mais “cantável” por
  leigos — lição breve, Confiteor, salmos 4/90/133 sob antífona, hino
  *Te lucis ante terminum*, capítulo, responsório breve *In manus tuas*,
  cântico *Nunc dimittis* com antífona *Salva nos*, oração, bênção e
  **antífona mariana final por tempo**: *Alma Redemptoris Mater*
  (Advento–Purificação, com versículos próprios no Advento e no Natal),
  *Ave Regina caelorum* (Purificação–Quarta-feira Santa), *Regina caeli*
  (tempo pascal), *Salve Regina* (Trindade–Advento), cada uma com
  versículo e oração (pp. 274–279). É o fecho diário do ofício (exceto
  Tríduo e Ofício dos Mortos).

### 11.5 Semana ferial e horas menores de festas não I classe (pp. 279A–316)

- Antífonas e salmos das horas menores para festas que não são de
  I classe, dia a dia (pp. 279A–279V, inserção posterior à paginação
  original — sinal de que a necessidade prática forçou o acréscimo).
- **Antífonas e salmos da semana para vésperas e completas**
  (pp. 280–316): segunda a sábado, cada dia com suas 5 antífonas/salmos
  de vésperas e salmos de completas. É o saltério semanal de vésperas —
  a base sobre a qual festas e tempos sobrepõem antífonas próprias
  mantendo, muitas vezes, os salmos da feria.


## 12. Próprio do Tempo (pp. 317–1110)

A maior seção do livro (≈838 páginas de PDF): o ano móvel, do sábado
antes do I domingo do Advento (I vésperas, p. 317) aos domingos depois
de Pentecostes e festas móveis do Senhor. Ordem interna:

Advento (domingos, férias, antífonas do Ó) → Natal (vigília, três missas,
oitava, domingo na oitava, Santo Nome, Epifania e oitava, Sagrada
Família, Batismo) → domingos depois da Epifania → Septuagésima,
Sexagésima, Quinquagésima → Cinzas e Quaresma (domingos, férias com
missa própria, Têmporas) → Paixão e Semana Santa (Ramos com bênção e
procissão, Quinta-feira Santa, Sexta-feira Santa, vigília pascal) →
Páscoa e oitava → domingos depois da Páscoa, Rogações, Ascensão →
Pentecostes e oitava → Trindade, Corpus Christi (matinas, procissão),
Sagrado Coração, Cristo Rei → domingos depois de Pentecostes (até
24–28, conforme a Páscoa; os que sobram/faltam se ajustam com os domingos
depois da Epifania) → antífonas do tempo como comemoração (p. 1080).

Anatomia de um dia no Próprio do Tempo (exemplo: I domingo do Advento,
pp. 317–326):

| Bloco | O que traz | Onde mais o corista vai |
|---|---|---|
| I vésperas (sábado) | Lista dos 5 salmos por incipit/tom/página; antífonas, capítulo, hino e versículo por remissiva às II vésperas; antífona do *Magnificat* impressa com euouae; oração | Salmos por tom (pp. 128–218); *Magnificat* p. 207 |
| Prima/terça (etc.) | Antífona por remissiva, salmos do domingo, responsório breve do tempo, hino do tempo impresso ou remetido | Horas dominicais pp. 224–249 |
| **Missa** | Intróito com versículo do salmo e *Gloria Patri* abreviado + euouae; rubrica de omissão do Gloria; coleta (+ coletas acrescentadas do tempo); epístola; gradual (cantores/coro assinalados); aleluia com versículo; Evangelho; rubrica do Credo; ofertório; secreta; remissiva do prefácio; comunhão; pós-comunhão | Kyriale XVII; Credo; prefácio p. 9; tons comuns |
| II vésperas | Antífonas e salmos, capítulo, hino, versículo, antífona do *Magnificat*, oração, comemorações | Idem I vésperas |

Observações estruturais:

- **Nem todo dia tem tudo**: domingos e festas maiores têm missa +
  vésperas (+ completas por remissiva; prima/terça quando relevante);
  férias da Quaresma têm missa própria completa; férias comuns remetem
  ao domingo anterior com oração própria. Matinas/laudes completas só
  nas quatro festas nomeadas e laudes de I classe — o resto é esqueleto
  + encaixes (§11.4).
- **Semana Santa é exceção em tudo**: ritos próprios longos (bênção de
  palmas e procissão, lava-pés, adoração da cruz, *Exsultet*, ladainhas,
  bênção da água batismal), omissões (Gloria só na Quinta e na vigília,
  sem *Ite* comum, sem antífona mariana, sem *Gloria Patri* em vários
  pontos, hinos omitidos da Quinta à noa do sábado de Páscoa), e peças
  únicas (impropérios, *Pange lingua* da procissão ao altar da reposição
  etc.). Para o app, é um módulo à parte, não “mais um domingo”.
- **Sequências** aparecem nos dias próprios (Páscoa, Pentecostes, Corpus
  Christi, Nossa Senhora das Dores, Mortos) entre aleluia/trato e
  Evangelho, cantadas alternadamente.
- As **antífonas do tempo como comemoração** (p. 1080) fecham a seção:
  quando uma festa I classe desloca domingo/feria privilegiada, é daqui
  que sai a antífona de comemoração em laudes/vésperas.

## 13. Comum dos Santos, votivas e orações ocasionais (pp. 1111–1302)

O Comum é uma **biblioteca de modelos por categoria**, cada um com
ofício (I/II vésperas, laudes por encaixe, horas menores) e uma ou mais
missas completas (intróito→comunhão, com variantes para tempo pascal e
para depois da Septuagésima: aleluia ↔ trato). Categorias, na ordem do
livro (inícios aproximados pelos cabeçalhos):

Apóstolos e Evangelistas (p. 1111; + versão tempo pascal) · Santos Papas
(pp. 1122¹–1122⁵, inserção) · Um Mártir (bispo / não bispo; missas I–II)
· Dois ou mais Mártires · Confessor Bispo · Doutores · Confessor não
Bispo (missas I–II) · Abades · Virgens (mártir / não mártir) · Santas
Mulheres (mártir / não mártir) · Dedicação de igreja (PDF p. 1435) ·
Festas de Nossa Senhora (vésperas e missa) · Sábados em honra de Nossa
Senhora (missas I–V por tempo).

Lógica de uso:

- A rubrica de abertura (p. 1111) e a do Próprio dos Santos (§14) formam
  um par: o que o próprio do santo não dá, toma-se do Comum da sua
  categoria; salmos de domingo valem em laudes/horas menores/completas
  para festas do Senhor, Nossa Senhora, anjos, S. João Batista, S. José,
  Apóstolos/Evangelistas e festas I/II classe; nas vésperas, salmos não
  indicados vêm do Comum.
- Dentro do Comum, as remissivas continuam: antífona da terça buscada nas
  laudes, capítulo buscado nas vésperas, aleluia buscado noutra categoria
  (ex.: *Tu es sacerdos*, p. 1183). O modelo também é montado.
- Textos com **N.** são moldes: o nome do santo entra no lugar do N.
  (orações, antífonas) — o corista canta o nome certo sobre a melodia
  do modelo.
- **Missas votivas** (p. 1273): Trindade, Anjos, S. José, Espírito Santo,
  Cristo Sumo e Eterno Sacerdote, Sagrado Coração, Nossa Senhora,
  pedir a paz, nupcial, propagação da fé etc. — em geral “tudo como na
  festa, exceto…” (leituras/orações próprias), com regras próprias de
  Gloria/Credo por classe da votiva.
- **Orações ocasionais** (p. 1299): coletas/secretas/pós-comunhões para
  intenções diversas, para acrescentar conforme as rubricas de número de
  orações (§6.2).

## 14. Próprio dos Santos (pp. 1303–1762)

- Festas fixas em ordem de calendário, começando em **29/30 de novembro**
  (início do ano litúrgico) e correndo janeiro→dezembro. Cada entrada
  traz classe/rito, e só o que é **próprio**: às vezes só as três orações
  da missa (comemorações menores), às vezes ofício e missa quase inteiros
  (festas I/II classe), quase sempre com remissivas ao Comum, aos salmos
  por tom e ao *Magnificat/Benedictus* no tom.
- Exemplo (S. André, 30 nov., pp. 1303–1308): I vésperas por remissiva às
  II (“salmos indicados nas II vésperas; antífonas, capítulo e hino como
  nas II vésperas”) + versículo e antífona do *Magnificat* próprios;
  prima/terça por remissiva; missa com intróito próprio e o resto
  remetido/impresso conforme o caso.
- É a seção de maior densidade de remissivas (≈2,8/página): na prática,
  cantar uma festa de santo é executar um **programa de saltos**
  Próprio→Comum→salmos por tom→Kyriale. O calendário romano
  (pp. XLI–L) é o índice de entrada: data → classe → página.
- Festas locais/diocesanas e de ordens religiosas **não** estão aqui
  (salvo suplementos): o livro pressupõe calendário próprio da diocese/
  ordem ao lado. Um app que prometa “o santo do dia” precisa declarar de
  qual calendário fala.

## 15. Sepultamento, Ofício e Missas dos Mortos (pp. 1763–1831)

- **Sepultamento** (p. 1763): traslado do corpo à igreja (salmo *Miserere*
  com antífona), responsório *Subvenite*, orações, *In paradisum* e
  *Chorus angelorum* na saída, *Benedictus* com antífona *Ego sum*.
  Rito processional: o coro canta andando, com versículos repetidos —
  lógica de procissão, não de estante.
- **Ofício dos Mortos** (p. 1772): vésperas, matinas de três noturnos
  (com lições de Jó e responsórios) e laudes. Particularidades: antífonas
  dobradas quando solene/no dia do sepultamento e aniversários; sem
  hinos; sem *Gloria Patri* (entra *Requiem aeternam*); sem antífona
  mariana final; salmos *in directum* em pontos assinalados; orações por
  categorias de defuntos (papa, bispo, sacerdote, irmãos/benfeitores…).
  É um dos poucos lugares com matinas completas no livro.
- **Missas dos Mortos** (p. 1806): *Requiem aeternam* (intróito),
  *Dies irae* (sequência), ofertório *Domine Jesu Christe*, *Lux
  aeterna* (comunhão), *Libera me* (absolvição junto ao féretro) e
  variantes por ocasião (dia do sepultamento, aniversário, Finados,
  missas quotidianas) e por defunto. Sem Gloria/Credo; Agnus com *dona
  eis requiem… sempiternam*; *Requiescant in pace* → *Amen*; sem bênção
  final quando segue absolvição. Orações diversas (p. 1818), cinco
  absolvições solenes (p. 1823) e sepultamento de crianças pequenas
  (p. 1825) fecham a seção.

## 16. Apêndices, índices e suplementos (p. 1832 em diante)

- **Apêndice I** (p. 1832): *Te Deum* (tom solene e simples), *Veni
  Creator* (invocação ao Espírito Santo), procissões para pedir chuva/
  bom tempo, sete salmos penitenciais, recepção solene de bispo, visita
  pastoral, confirmação, tonsura, ordenação de sacerdote, bênção dos
  santos óleos, **cantos para bênção do Santíssimo** (p. 1851: *O
  salutaris, Tantum ergo* e repertório eucarístico), cantos em honra de
  Nossa Senhora, pelo papa, do tempo de Natal, da Quaresma (*Stabat
  Mater*), do Sagrado Coração, ladainha de S. José etc. É o repertório
  de **ocasiões** — o que se canta quando não é nem missa nem ofício do
  dia.
- **Apêndice II** (1*–≈70*, paginação com asterisco): orações das
  Quarenta Horas (1*), trato em tom de salmo (8*), comemoração de todos
  os fiéis defuntos (10*), salmos da Semana Santa na nova versão latina
  (13* em diante).
- **Índices** (PDF pp. 2193–2224): tabela alfabética de incipits por
  função (intróitos, graduais, versos de aleluia, tratos, ofertórios,
  comunhões, antífonas, hinos, salmos, cantos de bênção) com modo e
  página; tabela alfabética de festas. São a prova impressa de que
  incipit + função + modo identificam uma peça.
- **Suplementos**: congregações religiosas (fascículos com paginação
  própria: S. Joana d’Arc, N. Sra. Medianeira de todas as graças,
  Coração Eucarístico de Jesus) e próprios das dioceses dos EUA
  (pp. (1)–(77), com índices próprios). Mostram o modelo de extensão do
  livro: fascículo novo, paginação nova, sem renumerar o corpo — o
  equivalente impresso de um plugin.

## 17. Fluxo de uso I: a missa cantada, página a página

Missa cantada (*Missa cantata*: celebrante canta suas partes, sem
ministros sagrados) e missa solene (*Missa solemnis*: com diácono/
subdiácono) usam **o mesmo repertório do coro**; muda quem canta
leituras/Evangelho, incensações e a solenidade (nº de cantores na
entonação: 1 em férias/simples, 2 em festas/domingos, 4 em festas
solenes, havendo). Missa rezada (*Missa lecta*) não é missa cantada: se
o celebrante não canta, não é *in cantu* (fascículo, p. LXII). Se por
falta de cantores/habilidade uma peça não pode ser cantada como está,
a única alternativa prevista é recitá-la *recto tono* ou em tom de
salmo, podendo acompanhar o órgão (rubricas da missa, X).

| Momento | Quem canta / o quê | Onde está no livro |
|---|---|---|
| Antes (domingo) | Asperges/Vidi aquam: antífona–versículo–antífona | Kyriale pp. 11–13 |
| Entrada do celebrante | **Intróito**: cantores entoam até \*, coro completa antífona; cantores o versículo até \* e o *Gloria Patri*, coro o resto; repete-se a antífona. Se a procissão é longa, mais versículos do salmo, antífona entre eles; ao chegar ao altar, interrompe-se no fim de um versículo, *Gloria Patri* e antífona | Próprio do dia (antífona + versículo); tom do *Gloria Patri* pp. 14–15 |
| Kyrie | 3+3+3 alternado cantores/coro ou dois coros; último dividido \*/\*\* | Kyriale da classe/tempo |
| Gloria (se houver) | Celebrante entoa; coro continua, inteiro ou alternado | Kyriale; omissão por tempo/classe |
| Coleta(s) | Celebrante no tom festal/ferial; coro *Amen*. Comemorações entram aqui | Próprio/Comum; tons pp. 98–102 |
| Epístola/lições | Subdiácono/leitor ou celebrante; coro escuta | Próprio; tons pp. 103–105 |
| **Gradual** | 1–2 cantores entoam até \*, coro conclui; 2 cantores o versículo, coro fecha após \* (ou forma responsorial: coro repete a 1ª parte) | Próprio do dia |
| **Aleluia** (ou **trato**) | Cantor(es) entoa, coro repete com o júbilo; versículo dos cantores, fecho do coro; repete-se aleluia (cantores) + júbilo (coro). Da Septuagésima: trato alternado. Tempo pascal: sem gradual, dois aleluias com versículos. Sequência, se houver, alternada | Próprio do dia; aleluia pascal pp. 95–97 |
| Evangelho | Diácono/celebrante; respostas do coro | Próprio; tom pp. 106–108 |
| Credo (se houver) | Celebrante entoa; coro continua | Credos I–VI; regra §9.3 |
| **Ofertório** | Cantores entoam como no intróito, coro completa; versículos antigos/salmo facultativos, sem passar da secreta | Próprio do dia |
| Prefácio → Sanctus | Diálogo celebrante/coro; Sanctus+Benedictus sem quebra; silêncio da consagração ao *Pater noster* | Prefácio pp. 8–10B; tons pp. 109–110; Kyriale |
| *Pater noster* → *Pax* | Celebrante; coro *Sed libera nos a malo*, *Et cum spiritu tuo* | Ordinário p. 6; tons comuns |
| Agnus Dei | 3 vezes, entonação dos cantores ou alternado; fecho em coro inteiro | Kyriale |
| **Comunhão** | Antífona entoada pelos cantores, coro completa, durante a comunhão do celebrante/fiéis; versículos do salmo se demora; *Gloria Patri* + antífona ao fim; peça latina adequada facultativa | Próprio do dia |
| Pós-comunhão → *Ite/Benedicamus* | Celebrante/diácono; coro *Deo gratias* no mesmo tom (Mortos: *Amen*) | Próprio; Kyriale/tons |

O que o corista vira de página, nessa ordem: próprio (intróito) →
Kyriale (Kyrie/Gloria) → próprio (coleta–gradual–aleluia) → Credo →
próprio (ofertório) → prefácio/tons → Kyriale (Sanctus/Agnus) → próprio
(comunhão) → Kyriale/tons (*Ite*). Cinco a sete saltos grandes, sempre
nos mesmos pontos: é uma coreografia aprendível — e automatizável.

## 18. Fluxo de uso II: vésperas, laudes e completas

### 18.1 Vésperas (o ofício cantado mais comum)

| Momento | O quê | Onde está |
|---|---|---|
| Abertura | *Deus in adiutorium* festal + *Gloria Patri* + aleluia (ou *Laus tibi* da Septuagésima à Quarta-feira Santa) | p. 250 (domingo) / tons p. 112 |
| 5 salmos | Cada um: antífona inteira (cantor entoa até \*) → salmo alternado entre coros, *Gloria Patri* → antífona inteira | Antífonas: próprio/comum/feria; salmos: vésperas de domingo pp. 250–257, semana pp. 280–316 ou salmos por tom pp. 128–206 |
| Capítulo | Leitura breve no tom do capítulo; *Deo gratias* | Próprio/comum; tom p. 123 |
| Hino | Do tempo/festa, alternado por estrofes entre coros; doxologia própria impressa (não muda por comemoração) | Próprio/comum/ordinário do ofício |
| Versículo | ℣./℟. (com aleluia no tempo pascal) | Próprio/comum |
| *Magnificat* | Antífona própria (entonada) → cântico com entonação repetida a cada versículo, tom simples ou solene → antífona repetida | Antífona: próprio/comum; cântico pp. 207–218 no tom/diferência da antífona |
| Oração + comemorações | Oração do dia; comemorações (antífona+versículo+oração) e sufrágio quando cabem | Próprio/comum; comemorações comuns pp. 262¹–262⁹; antífonas do tempo p. 1080 |
| Fecho | *Benedicamus Domino* no tom da classe/tempo → *Deo gratias*; *Fidelium animae* | Tons pp. 124–127 |

I vésperas (véspera de domingo/festa I classe) e II vésperas (tarde do
dia) têm, em geral, antífonas do *Magnificat* distintas e, às vezes,
capítulo/hino/versículo próprios; o resto costuma ser remetido de uma
para outra. Concorrência (§6.2) decide, no fim da tarde, de quem são as
vésperas e quem é apenas comemorado.

### 18.2 Laudes e completas

- **Laudes**: abertura como vésperas → 5 unidades de salmodia (salmos
  92, 99, 62, cântico/salmo variável, 148–150) com as antífonas da festa
  → capítulo, hino, versículo → *Benedictus* com antífona própria →
  oração, comemorações, *Benedicamus*. Esqueleto p. 221; antífonas do
  próprio/comum; *Benedictus* nos tons do *Magnificat* (pp. 207–218) e
  texto p. 223.
- **Completas**: lição breve → *Adiutorium nostrum* → Confiteor →
  *Converte nos* → *Deus in adiutorium* simples → salmos (domingo:
  4/90/133; semana: salmos da feria) sob antífona → hino *Te lucis* →
  capítulo, responsório breve *In manus tuas*, versículo → *Nunc
  dimittis* com antífona *Salva nos* → oração, bênção → antífona mariana
  do tempo com versículo e oração. Ordinário pp. 262–279; semana
  pp. 283–316. É o ofício de entrada para um coro iniciante: curto,
  repetitivo, quase todo no ordinário.

### 18.3 Horas menores

Prima/terça/sexta/noa seguem o mesmo molde enxuto: abertura simples →
hino → antífona + salmos (domingo/festa/feria conforme a classe) →
capítulo → responsório breve → versículo → oração → *Benedicamus*.
Terça é a hora que precede a missa conventual/solene (o *Deus in
adiutorium* festal antes de missa pontifical é o sinal dessa ligação).

## 19. Papéis: celebrante, cantores, coro, mestre de coro

| Papel | Responsabilidade no sistema |
|---|---|
| Celebrante (e ministros) | Entoa Gloria, Credo, prefácio, *Pater noster*, orações, *Ite*; canta leituras/Evangelho conforme o grau da missa. Suas entonações dão o tom das respostas do coro |
| Cantores (*cantores*, 1/2/4 conforme a solenidade) | Entoam intróito, gradual, aleluia, ofertório, comunhão, antífonas e salmos até o \*; cantam versículos; dão a **nota inicial** (altura escolhida, §7.1) e o andamento/fraseado |
| Coro (dois lados, *chorus* I/II) | Completa entonações, alterna versículos/estrofes, fecha em coro inteiro onde há \*\*; escuta-se mutuamente para cantar como uma voz |
| Mestre de coro / organista | Antes: resolve o calendário, escolhe Kyriale/Credo dentro da faixa, prepara a fila de marcadores, decide alturas e *ad libitum*. Durante: rege o fraseado (ictus), dá notas, sustenta sem cobrir (órgão só onde permitido, §6.3) |
| Corista | Segue a fila de peças, entra no \*, alterna quando é seu lado, repete antífonas, responde nos tons comuns. Sua competência central é **navegação + leitura de neumas + salmodia**, nesta ordem de urgência prática |


## 20. Implicações para o app do corista

Requisitos derivados da lógica do livro (não de gosto de interface).
Prioridade: P0 = sem isso o app não substitui o livro no coro;
P1 = diferencia; P2 = refinamento.

### 20.1 Modelo de dados (a lição central do Liber)

1. **Peça canônica única + remissivas como links** (P0). Cada canto
   existe uma vez (incipit + função + modo/diferência + página impressa
   do Liber como endereço) e é referenciado por muitos dias. Duplicar
   peça por dia recria o problema que o livro resolveu com remissivas.
2. **Dia litúrgico como programa compilado** (P0): lista ordenada de
   itens (função, peça ou molde, quem canta, rubrica, alternativas),
   gerada a partir de calendário + classe + tempo + ocorrência/
   concorrência + comemorações. O corista vê a **fila**, não o mapa.
3. **Três camadas explícitas** (P0): próprio, comum, ordinário/tons —
   com a origem de cada item visível (“veio do Comum dos Mártires”),
   porque é assim que o mestre de coro confere e corrige.
4. **Moldes com parâmetros** (P0): tom de salmo (modo+diferência),
   tons comuns (oração, Evangelho, prefácio, *Benedicamus*), antífona
   com N. (nome do santo), aleluia pascal por modo. O app deve
   *aplicar* o molde ao texto do dia, como os salmos por tom
   (pp. 128–218) fazem no papel.
5. **Calendário como motor, não como lista** (P0): festas móveis
   (cálculo da Páscoa, não tabela 1961–1983), classes I–III/feriais,
   tempos com fronteiras, ocorrência/concorrência, comemorações com
   limite e ordem, camada rubrical declarada (corpo do livro × fascículo
   de 1960 × calendário diocesano/local configurável).

### 20.2 Navegação durante a celebração

6. **Modo celebração** (P0): sequência linear de peças do dia (missa,
   vésperas, laudes, completas) com avanço simples, peça atual em
   destaque, próxima peça visível, e retorno instantâneo à antífona
   repetida (o “voltar” mais usado do ofício). Equivale às fitas do
   livro, sem virar 300 páginas.
7. **Marcadores persistentes** (P0): pontos fixos (Kyriale escolhido,
   Credo, prefácio, *Magnificat* no tom, antífona mariana) acessíveis
   em um toque de qualquer peça — os saltos grandes do §17/§18.
8. **Preparação do mestre de coro** (P0): escolher Kyriale dentro da
   faixa da classe, Credo, combinações e *ad libitum* (com a exceção
   das feriais), alturas iniciais por peça, e compartilhar a fila
   pronta com o coro. O livro pressupõe esse trabalho prévio; o app
   deve torná-lo explícito e reutilizável (modelos por classe/tempo).
9. **Rubrica no ponto de uso** (P0): quem entoa, onde o coro entra
   (\*/\*\*), o que se omite hoje e por quê (Gloria, aleluia, órgão),
   em linguagem curta junto à peça — não escondida num manual.
10. **Busca por incipit + função + modo** (P1): a tabela alfabética do
    livro como especificação; busca também por data/festa e por página
    impressa (“p. 1225”) para conversar com quem usa o livro físico.

### 20.3 Canto: altura, ritmo, salmodia, pronúncia

11. **Altura relativa com nota inicial** (P0): transpor a peça para a
    altura escolhida pelo cantor, tocar/dar a nota inicial e a
    entonação, e mostrar o tenor do salmo antes da antífona (função do
    euouae). Sem altura fixa de concerto.
12. **Camada solesmiana separável** (P1): mostrar/ocultar episemas e
    ictus sobre a melodia vaticana; modo de estudo com ictus destacado
    e agrupamento binário/ternário; respiração sugerida nas barras.
    Preservar o guia (*custos*) ao quebrar linhas na tela.
13. **Salmodia assistida** (P0): dado modo+diferência da antífona,
    gerar o salmo já cadenciado (entonação, flexa, mediação,
    terminação, acentos/preparatórias destacados), alternância de
    versículos entre coros, e o *Magnificat/Benedictus* simples/solene.
    É o serviço que as pp. 128–218 prestam no papel.
14. **Pronúncia e acento** (P1): sílabas tônicas marcadas (como no
    livro), ajuda de pronúncia romana por regra (§7.7) e leitura do
    texto antes da melodia — o livro manda ler fluentemente antes de
    cantar.
15. **Áudio de referência por peça/entonação** (P1): ouvir a entonação
    do cantor e a entrada do coro no \*, não só a peça inteira;
    andamento livre, sem metrônomo de compasso.

### 20.4 Repertório e extensão

16. **Cobertura declarada** (P0): dizer o que o app cobre do escopo do
    Liber (§2) e o que não cobre (matinas comuns, saltério integral,
    calendários locais) — sem prometer “o ofício completo” se entrega o
    recorte do Liber.
17. **Módulos excepcionais** (P1): Semana Santa/Tríduo, Mortos/
    sepultamento, bênção do Santíssimo, procissões e apêndice de
    ocasiões como fluxos próprios, não como dias comuns.
18. **Extensão por fascículos** (P2): próprios diocesanos/da ordem e
    repertório local como pacotes com paginação/endereço próprios, sem
    renumerar o corpo — o modelo dos suplementos do livro.
19. **Impressão da fila do dia** (P1): folha de coro (ordem das peças,
    incipits, páginas do Liber, alturas) para quem canta com o livro
    físico; PDF da peça e do dia.
20. **Acessibilidade de coro** (P0): leitura à distância da estante
    (tipografia grande, contraste, neumas legíveis), funcionamento
    offline na igreja, avanço sem olhar para a tela e sem rede durante
    a celebração.

### 20.5 O que não fazer (anti-requisitos aprendidos do livro)

- Não achatar o dia numa lista de PDFs/páginas: sem compilar
  próprio+comum+ordinário, o app só troca virar página por rolar tela.
- Não fixar altura absoluta nem compasso: viola a notação relativa e o
  ritmo livre que o livro ensina.
- Não esconder a classe/tempo que justificam cada escolha (Kyriale,
  Gloria, Credo, comemorações): o corista aprende o sistema vendo a
  razão, como nas rubricas.
- Não tratar comemoração, concorrência e omissões como detalhe: são o
  que diferencia um dia do outro na prática.
