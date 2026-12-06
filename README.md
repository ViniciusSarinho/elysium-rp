# Atlas de Elysium

Mapa 3D interativo da ilha de Elysium, cenário de RP no universo de Boku no Hero Academia. Navegue do Pacífico até a ilha, entre nas vilas, desça pelas sete camadas do Érebo, leia a lore no Códex e veja os estilos de espada em páginas de mangá.

## Como abrir

O site é estático (HTML, CSS e JavaScript, sem build). Ele precisa ser servido por HTTP, não aberto direto do disco:

```
python -m http.server 5178
```

Depois abra `http://localhost:5178`.

## Publicar no Firebase Hosting

1. Instale o Node.js LTS e depois a CLI: `npm install -g firebase-tools`
2. Entre na sua conta: `firebase login`
3. Na pasta do projeto, escolha o projeto do Firebase: `firebase use --add`
4. Publique: `firebase deploy --only hosting`

O `firebase.json` já aponta a pasta raiz como site público e ignora os arquivos que não fazem parte dele.

## Estrutura

| Arquivo | O que faz |
| --- | --- |
| `index.html` | Interface: barra do topo, placa do lugar, relógio, painéis, Códex, mapa, mangá |
| `css/atlas.css` | Identidade visual "laca e latão", texturas de papel e fibra, mangá, responsivo |
| `js/lore.js` | Todo o texto da lore: lugares, história, escolas de espada, regras |
| `js/core.js` | Motor: cena 3D, câmera, texturas procedurais, rótulos, navegação |
| `js/world.js` | Pacífico, ilha, muralhas, ilhotas, Talassa |
| `js/places.js` | Nova Arcádia, Conclave, Academia Amaranto, vilas, santuário |
| `js/deep.js` | Elevador, Érebo e suas sete camadas |
| `js/culture.js` | Rua das Lâminas (mangá dos estilos) e Arena dos Giros (jogável) |
| `js/codex.js` | Códex com busca, texto integral e mapa de lugares |
| `js/main.js` | Inicialização, atalhos e botões globais |

## Atalhos

- `/` busca, `C` Códex, `M` mapa, `V` modo vista, `Esc` fecha
- No mangá: clique na página ou use as setas para avançar e voltar
