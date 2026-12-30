# Plano: do JGABC ao Liber Usualis completo, reaproveitando o existente

Pedido do Gabriel (2026-12-30): o JGABC já contém basicamente muitos
cantos gregorianos e textos; aumentar o projeto até uma configuração
final de Liber Usualis **reaproveitando o que já existe, sem fazer do
zero**, reorganizando a renderização e acrescentando uma opção
“Cantos do dia” que renderiza todos os cantos do dia. Semiologia de
São Galo entra como feature própria (ver `docs/semiologia-sao-galo.md`,
baseada no Graduale Triplex como referência editorial).

Base medida: `docs/como-funciona-o-jgabc.md` (632 entradas de proprium,
1.007 cantos do próprio referenciados, 300 santos, 21 missas do Kyriale,
461 dias de leituras, 1.654 GABC no repo, 20.587 no GregoBase local,
253 do catálogo em português). Lógica do livro: `docs/logica-do-liber.md`.
Plano do corista: `docs/plano-app-corista.md`.

## 1. O que o Liber tem e onde já está no JGABC

| Parte do Liber (1961) | Estado no JGABC | Lacuna |
|---|---|---|
| Ordinário + Kyriale I–XVIII, Credos | ✅ `ordinarydata.js` (21 missas, ad libitum) | Escolha guiada por classe/tempo já feita em `folha-do-dia.js`; falta expor ad libitum na entrada |
| Próprio do Tempo (missa) | ✅ `propersdata.js` (139+5 chaves) | Têmporas, vigílias e ferias com precedência completa |
| Próprio dos Santos + Comum | ✅ 300 santos, 43 outras missas | Comemorações montadas (não só avisadas), calendário local |
| Leituras cantadas | ✅ `lectiones.js` (461) + Readings Tool | Ligar leitura do dia na folha |
| Tons de salmo / euouae | ✅ Psalm Tone Tool | Aplicar automaticamente a partir da antífona do dia |
| Ofício (laudes, vésperas, completas) | ⚠️ matéria-prima no GregoBase local (antífonas, hinos, responsórios), sem montagem | **Maior lacuna**: montar o ofício do dia como a Propers monta a missa |
| Hinos e cantos adicionais | ⚠️ catálogo do Gabriel (253) + GregoBase | 29 ambíguos + 63 não encontrados do catálogo, sem chute |
| Mortos, procissões, Tríduo | ⚠️ peças existem (otherKeys/GregoBase) | Montagem em sequência e rubricas |
| Apêndices (tons, salmos, ladainhas) | ⚠️ parcial | Índice navegável por parte do livro |
| Rubricas em português | ❌ | Traduzir as rubricas do dia a partir de `docs/logica-do-liber.md` |
| Semiologia de São Galo | ❌ (331 cantos com NABC no corpus local) | Camada NABC ligável — `docs/semiologia-sao-galo.md` |

## 2. A lógica do livro traduzida em dados/navegação

O Liber impresso é um compilador: peça canônica uma vez + ~4.970
remissivas; cada dia monta-se de três camadas (próprio, comum,
ordinário/tons). No JGABC isso já é dado: `proprium[chave]` com `ref`
(remissiva), `massOrdinary` (ordinário), `lectiones` (leituras). O plano
não inventa um segundo modelo:

1. **Peça canônica**: ID do GregoBase/GABC no repo; nunca duplicar canto.
2. **Dia compilado**: `folha-do-dia.js` traduz data 1962 → chave +
   Kyriale + omissões; a Propers Tool compila e renderiza. Estender a
   tradução: precedência completa, comemorações como peças (coleta
   cantada quando houver), oitavas, têmporas, vigílias, ferias.
3. **Navegação por parte do livro**: a entrada (`liber.html`) já tem os
   cartões Kyriale/Tempo/Santos/Hinos/Tons/GregoBase; cada cartão deve
   cair na ferramenta que já faz aquilo (Propers, Psalm Tone, Readings,
   Transcription), pré-configurada — nunca numa lista paralela.
4. **Euouae → salmodia**: da antífona do dia, extrair modo/diferença e
   abrir o Psalm Tone já apontado; o salmo por tom do Liber (pp. 128–218)
   é o modelo.

## 3. “Cantos do dia” — feito nesta noite

Item de primeira classe na navegação de todas as ferramentas e seção na
entrada, em português: ontem/hoje/amanhã + data, título do dia com
tempo/classe/Kyriale/Glória/Credo e avisos de comemoração honestos, e o
botão abre a missa renderizada em sequência na Propers Tool configurada
(notas clicáveis/áudio pelo mecanismo existente). Verificado em Chrome
headless celular em 30 dez (VI Oitava), domingo comum, Natal e Cinzas.

## 4. Fases verificáveis (cada uma dentro das ferramentas)

- **Fase A — Precedência e comemorações** (`folha-do-dia.js` + testes):
  tabela de precedência 1962 completa o bastante para o ano inteiro;
  comemoração montada quando houver peça; critério: 365 dias de um ano
  sem “sem próprio conhecido” e sem aviso de esqueleto nos dias comuns.
- **Fase B — Ofício do dia**: nova tradução data → antífonas/hino/
  responsório de laudes/vesperas/completas a partir do GregoBase local,
  renderizado pelo mesmo caminho exsurge da Propers (reutilizar
  `makeChantContextForSel`/layout, não um renderizador novo); salmodia
  pelo Psalm Tone com euouae da antífona. Critério: completas de um
  domingo renderizadas e clicáveis no celular.
- **Fase C — Catálogo do Gabriel fechado**: resolver os 29 ambíguos com
  escolha dele e transcrever/buscar os 63 restantes; cada canto abre na
  Transcription Tool. Critério: 123/123 slugs com partitura ou decisão
  registrada.
- **Fase D — Semiologia de São Galo (NABC)**: camada ligável acima da
  pauta, modelo Graduale Triplex, só onde houver fonte transcrita;
  protótipo num canto-modelo e depois expansão por repertório
  (próprio da missa primeiro). Ver documento próprio.
- **Fase E — Mortos, procissões, Tríduo, apêndices**: montagens em
  sequência reutilizando Propers/Readings; índice por página do Liber.
- **Fase F — Corista**: modo celebração/ensaio, PWA offline, folheto
  imprimível do dia (Quick PDF já existe), acessibilidade — conforme
  `docs/plano-app-corista.md`, sempre dentro das ferramentas.

## 5. Regras que não se quebram

- Nada de renderizador paralelo; quem renderiza é exsurge pelo caminho
  da Propers/Transcription (`performLayout` + `layoutChantLines`).
- Sem inventar canto, neuma ou rubrica: onde o dado não existe, a tela
  diz o que falta.
- Direitos: GregoBase CC0; Graduale Triplex é referência de estudo/
  conferência, sem copiar páginas/imagens (ver semiologia).
- Verificação visual em navegador headless real antes de entregar;
  testes de lógica para cada regra nova de calendário.
