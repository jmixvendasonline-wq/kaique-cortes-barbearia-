# Kaique Cortes — site com pedido de horário

Site estático da barbearia Kaique Cortes (Extrema/MG), feito pela Ztrix Studio.
Estado atual: **prévia para aprovação**. Há itens a confirmar com o cliente antes de publicar de vez (lista interna da Ztrix Studio).

## O que mudou na versão 2 (11/12/2026)

- **Entrada no iPhone corrigida.** Causa encontrada reproduzindo no WebKit (motor
  do Safari): o nome de um serviço estava sem quebra de linha no celular e
  alargava a página para 423 px numa tela de 390. O iOS não corta esse excesso
  como o Chrome, então a página inteira ficava deslocada e com letras cortadas.
  Além disso, a entrada era mais alta que a área visível do Safari (664 px), e o
  botão fixo caía em cima do nome.
- **Nome sempre inteiro.** No celular, KAIQUE fica acima da cabeça e CORTES à
  frente do peito; nenhuma letra é coberta. O tamanho é medido no aparelho com a
  fonte que estiver em uso, então cabe mesmo se a fonte não carregar.
- **Sem dependências externas.** Fontes e GSAP agora são arquivos do próprio site.
- **Agendamento logo depois da entrada**, com serviços em cartões com foto, grupos
  recolhíveis, atalho de próximos dias, e barra fixa com resumo e botão Continuar.
- **Ordem nova:** entrada, agendamento, serviços, galeria, sobre, localização.
- Tabela de preços com pontilhado, subtítulos em serifa itálica, nome em contorno
  no rodapé, botões sem estado "preso" depois do toque.

## O que tem no repositório

```
index.html           página única
css/site.css         estilos (tokens de cor e fonte no topo)
js/config.js         DADOS DA BARBEARIA: telefone, serviços, preços, horários
js/main.js           abertura, scroll, menu, galeria, status aberto/fechado
js/booking.js        pedido de horário em 5 etapas + mensagem do WhatsApp
js/vendor/           GSAP e ScrollTrigger (cópia local)
assets/              fotos e recortes em WebP (camadas independentes)
assets/fonts/        Anton, Manrope e Playfair Display (cópia local, OFL)
.vercelignore        mantém o README fora do site publicado
```

O site fica na raiz do repositório: a Vercel publica direto, sem build
(Framework Preset "Other", sem comando de build, sem pasta de saída).
A página leva `<meta name="robots" content="noindex">` enquanto for prévia.

## Rodar no computador

Não há build. Qualquer servidor estático serve:

```
python3 -m http.server 8080      # ou: npx serve .
```

Abra `http://localhost:8080`. Abrir o `index.html` direto do disco também funciona.

## Trocar dados

Tudo o que é dado comercial está em `js/config.js`: telefone, WhatsApp,
Instagram, link da agenda oficial, expediente por dia e a lista de serviços
(nome, duração em minutos, preço). A tabela de serviços, o calendário, os
horários do agendamento, o status "aberto agora" e a tabela de horários são
gerados a partir desse arquivo.

Os três serviços em destaque (Corte, Barba, Cabelo e barba) têm título e
descrição no `index.html`; preço e duração deles vêm do `config.js`.

## Trocar imagens

Substitua o arquivo em `assets/` mantendo o mesmo nome:

| Arquivo | Uso | Formato ideal |
|---|---|---|
| `hero-homem.webp` / `hero-homem-m.webp` | personagem do hero (fundo transparente) | 971×1500 / 582×900, WebP com alfa |
| `hero-ambiente.webp` / `-m.webp` | fundo do hero (desfocado e escuro) | 1920×1328 / 900×1400 |
| `tool-*.webp` | ferramentas flutuantes (fundo transparente) | até 1000 px no maior lado |
| `servico-*.webp` | fotos dos serviços | 1100×1375 |
| `galeria-*.webp` | galeria | 900×1200 (retrato) ou 1300×900 (paisagem) |
| `sobre-cadeira.webp`, `final-navalha.webp` | seção sobre e encerramento | 1100×1400 / 1900×970 |

Com as fotos reais do Kaique, o recorte de fundo e o tratamento de cor seguem
o mesmo processo usado aqui (recorte por segmentação, luz de contorno âmbar,
gradação quente).

## Como o agendamento funciona

Modalidade A do briefing (prévia comercial com WhatsApp):

1. Serviço (um ou mais; o combo substitui corte e barba avulsos; os três
   principais aparecem como cartões com foto)
2. Data (atalho com os próximos 8 dias de atendimento + calendário; segunda e
   domingo bloqueados; até 120 dias)
3. Horário de preferência (grade de 20 min dentro do expediente; hoje só mostra
   horários com 30 min de antecedência)
4. Nome e WhatsApp
5. Revisão e envio: abre `wa.me` com a mensagem pronta

O site **não consulta nem reserva vagas**. A interface diz isso nas etapas 3 e 5
e na comanda. Para vagas em tempo real há o atalho para a agenda oficial
(MinhaAgenda), que exige login do cliente e não oferece integração pública.
O rascunho do pedido fica só no navegador do visitante (sessionStorage).

## Publicar

É um site estático. Na Vercel: "Add New… → Project", importe este repositório e
confirme (preset "Other", sem build). Cada push na branch `main` publica de novo.
Em qualquer outra hospedagem, envie os arquivos da raiz (menos o `README.md`).

Antes de publicar de vez: confirme os dados com o cliente, troque as imagens
ilustrativas, remova a linha "Prévia para aprovação" do rodapé e a meta `robots`
do `index.html`, e aponte o domínio. No site hospedado, o mapa do Google entra
sozinho no lugar da placa ilustrada assim que carrega.

## Tecnologia e licenças

- HTML, CSS e JavaScript sem framework e sem etapa de build. Para uma página
  única de comércio local isso dá o menor peso e a hospedagem mais simples.
- **GSAP 3.12.5 + ScrollTrigger** (cópia local em `js/vendor/`): abertura e parallax. Licença padrão
  "no charge" da GreenSock, que cobre sites de acesso gratuito. Confira os termos
  atuais em gsap.com/licensing ao atualizar a versão.
- **Scroll nativo.** Sem Lenis nem sequestro de rolagem: o parallax é `scrub`
  sobre o scroll do navegador.
- **Fontes** (licença OFL, cópia local em `assets/fonts/`): Anton, Manrope,
  Playfair Display.
- **Fotos**: Unsplash (licença Unsplash, uso comercial permitido, sem exigência
  de crédito). IDs em "Origem das imagens". A licença não cobre direito de
  imagem das pessoas retratadas nem marcas visíveis: por isso todas estão
  marcadas como ilustrativas e devem ser trocadas pelas fotos da barbearia.
- Three.js/WebGL não foi usado: a composição fotográfica em camadas ficou
  melhor e muito mais leve que modelos 3D genéricos (seção 11 do briefing).

## Origem das imagens

Todas de `https://images.unsplash.com/photo-<ID>`:

| Arquivo | ID Unsplash |
|---|---|
| hero-homem | 1577744168855-0391d2ed2b3a |
| hero-ambiente | 1592647420148-bfcc177e2117 |
| tool-tesoura, tool-tesoura-desbaste | 1596362601603-b74f6ef166e4 |
| tool-navalha-madeira | 1630869789997-ca4188f40718 |
| sobre-cadeira | 1775494165568-42c0fbb4c782 |
| final-navalha | 1739302493888-6f96cbc37105 |
| servico-corte | 1648221122323-572c13a31663 |
| servico-barba | 1517832606299-7ae9b720a186 |
| servico-combo | 1701891123509-e983d6c45259 |
| galeria-g2 | 1629189784191-9afdcbcb0398 |
| galeria-g3 | 1568339434343-2a640a1a9946 |
| galeria-g5 | 1578390432942-d323db577792 |
| galeria-g6 | 1456327102063-fb5054efe647 |
| galeria-g7 | 1695662917617-a1bfc0e2fbed |
| galeria-g8 | 1618049049816-43a00d5b0c3d |
| galeria-g9 | 1562004760-aceed7bb0fe3 |
| galeria-real | foto enviada pela Ztrix (recorte do painel "4") |

## Testes realizados

Automatizados com Playwright em 11/12/2026, em dois motores:

- **WebKit (motor do Safari)** com perfis de iPhone SE (320×568), iPhone 13
  (390×664) e iPhone 14 Pro Max (430×740), e Safari de desktop (1280×720):
  nome inteiro e sem letra coberta, botão de agendar na primeira tela, largura
  da página igual à da tela em todas as seções, fluxo de agendamento completo.
- **Chromium** em 390, 768 e 1440 px: 26 verificações do fluxo em desktop e em
  celular, todas aprovadas (atalho "Agendar corte", soma de serviços, regra do
  combo, dias fechados bloqueados, bloqueio sem horário, validação e máscara de
  telefone, mensagem do WhatsApp, observação tratada como texto, voltar sem
  perder dados, rascunho preservado, barra de resumo, menu, galeria, ampliação,
  scroll de ida e volta).

WebKit no Linux não é o Safari do iOS: reproduz o motor de layout, mas não a
barra de endereço, o teclado nem o visualizador do app. Falta o teste no
aparelho. Também não testado: leitor de tela e Lighthouse.

## Skills e ferramentas usadas

- Skill **frontend-design** (direção de arte, tipografia, autocrítica por captura).
- Skill **brainstorming** (lida; o processo com aprovação por etapas foi
  substituído pelo pipeline do master prompt, com as decisões declaradas).
- Skill **systematic-debugging** (reproduzir o problema do iPhone antes de corrigir).
- Playwright com Chromium e WebKit (inspeção visual, testes de fluxo, vídeos).
- rembg (modelo isnet-general-use) para recorte de fundo; OpenCV e Pillow para
  gradação, luz de contorno e exportação; ffmpeg para os vídeos.

Não disponíveis neste ambiente, portanto **não usadas**: TasteSkill, UI UX Pro
Max, Design Motion Principles, skills dedicadas de GSAP/Three.js/WebGL e
qualquer gerador de imagens.

## Limitações restantes

1. O modelo do hero e as fotos de serviços/galeria são de banco de imagens.
2. Sem pincel de barbear e sem máquina no hero: não encontrei fotos livres que
   dessem recorte limpo e sem marca visível. Entram com fotos próprias.
3. Agendamento sem disponibilidade real (ver acima).
4. A única foto real tem baixa resolução (~320 px de origem).
5. Sem painel administrativo: só faz sentido na modalidade de agenda própria,
   que duplicaria a MinhaAgenda que a barbearia já usa.
6. Performance não foi medida em aparelho real nem em Lighthouse. Peso medido
   do primeiro carregamento, sem compressão: ~0,77 MB em desktop e ~0,75 MB em
   celular (imagens ~0,45 MB; JS com GSAP 0,15 MB; fontes 0,08 MB; CSS 0,06 MB).
   As demais fotos carregam sob demanda ao rolar.
