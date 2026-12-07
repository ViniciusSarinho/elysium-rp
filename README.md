# Atlas de Elysium

Mapa 3D interativo da ilha de Elysium, cenário de RP no universo de Boku no Hero Academia. Navegue do Pacífico até a ilha, entre nas vilas, desça pelas sete camadas do Érebo, leia a lore no Códex e veja os estilos de espada em páginas de mangá.

Site no ar: **https://elysium-rp-2a407.web.app**

## Como abrir

O site é estático (HTML, CSS e JavaScript, sem build). Ele precisa ser servido por HTTP, não aberto direto do disco:

```
python -m http.server 5178
```

Depois abra `http://localhost:5178`.

## Publicar no Firebase Hosting

O projeto do Firebase é `elysium-rp-2a407` (já definido no `.firebaserc`).

1. Instale o Node.js LTS e a CLI: `npm install -g firebase-tools`
2. Entre na conta dona do projeto: `firebase login`
3. Publique: `firebase deploy --only hosting`

O `firebase.json` já aponta a pasta raiz como site público e ignora os arquivos que não fazem parte dele.

## Estrutura

| Arquivo | O que faz |
| --- | --- |
| `index.html` | Interface: barra do topo, placa do lugar, relógio, painéis, Códex, mapa, mangá |
| `css/atlas.css` | Identidade visual "laca e latão", texturas de papel e fibra, mangá, responsivo |
| `js/lore.js` | Todo o texto da lore: lugares, história, escolas de espada, regras, nações parceiras e as conversas à mesa |
| `js/core.js` | Motor: cena 3D, câmera, texturas procedurais, rótulos, navegação |
| `js/world.js` | Pacífico, ilha, muralha, vilas do anel médio, Poço Norte e Poço dos Mortos |
| `js/places.js` | Nova Arcádia e seus bairros, Conclave, Academia Amaranto, Vila da Raiz, Casa da família Fuujin e o Templo do Ciclo (com os ritos animados do Primeiro Sopro e do Chamado) |
| `js/fauna.js` | Criaturas de Érebo em 3D, pranchas em estilo mangá e avisos |
| `js/deep.js` | Ilhotas, Talassa (anéis das nações, portos e navios), Poço Central, Érebo, as sete camadas e a Torre de Pesquisa com seus oito laboratórios |
| `js/culture.js` | Salão das Lâminas da Academia (mangá dos estilos) e Arena dos Giros (jogável) |
| `js/codex.js` | Códex com busca, texto integral e mapa de lugares |
| `js/main.js` | Inicialização, atalhos e botões globais |

## Atalhos

- `/` busca, `C` Códex, `M` mapa, `V` modo vista, `Esc` fecha
- No mangá: clique na página ou use as setas para avançar e voltar
