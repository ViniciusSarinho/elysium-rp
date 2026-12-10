# Música e narração dos Contos da Ilha

Os contos já tocam sozinhos: sem arquivos, o site gera uma música ambiente simples e lê o texto com a voz do navegador. Quando houver arquivos próprios, é só colocar nesta pasta e mudar o `manifest.json`.

## Onde colocar

```
audio/contos/manifest.json
audio/contos/<conto>/musica.mp3      (trilha em loop, 1 a 3 minutos)
audio/contos/<conto>/00.mp3, 01.mp3… (uma narração por trecho; 00 é o título)
```

Contos: `descoberta`, `amargo`, `baleias`. No `manifest.json`, troque `false` por `true` em `musica` ou `voz` de cada conto que já tiver arquivos. Pode ligar só a música e deixar a voz do navegador, ou o contrário.

Depois de colocar os arquivos, publique de novo (GitHub e Firebase).

## Como gerar

- **Música:** no Gemini (ou outra ferramenta de música com IA), use o pedido de cada conto abaixo. Peça instrumental, sem letra, e exporte em MP3.
- **Voz:** grave cada trecho separado com a voz que preferir (ferramenta de voz com IA ou gravação própria), em português do Brasil, e salve com o número do trecho. O conto toca o arquivo quando o leitor chega naquele trecho.

## A ilha que olhou de volta (`descoberta`)

**Pedido de música:** Orquestral delicado com toque japonês: koto, shakuhachi e cordas suaves no começo, crescendo para um coro e tímpanos quando a ilha sobe do mar; termina calmo, com piano e cordas, em tom de descoberta.

**Voz:** Narrador masculino maduro, voz grave e calma, ritmo lento, como um documentário antigo; um leve espanto nas falas do milagre.

| Arquivo | Texto |
|---|---|
| `descoberta/00.mp3` | A ilha que olhou de volta |
| `descoberta/01.mp3` | Primavera de 1837. Havia dois anos que o naturalista francês Étienne Elisíos vivia numa vila de pescadores na costa do Japão, desenhando tudo o que crescia ali. |
| `descoberta/02.mp3` | Naquela manhã o mar ficou quieto demais. Os pássaros calaram. A água começou a recuar da praia, devagar, como quem respira fundo antes de falar. |
| `descoberta/03.mp3` | E então, no horizonte, a terra subiu do mar. |
| `descoberta/04.mp3` | Montanhas, florestas, rios caindo em cascata. Uma ilha inteira, nascida em minutos, onde antes só havia água. |
| `descoberta/05.mp3` | Os pescadores largaram as redes. Um a um, ajoelharam-se na areia. Ninguém gritou. Era um milagre, e milagres se recebem em silêncio. |
| `descoberta/06.mp3` | Étienne não se ajoelhou. Abriu o caderno, desenhou o contorno da ilha nova e escreveu embaixo, com a mão tremendo: “Preciso ver.” |
| `descoberta/07.mp3` | Dias depois, partiu num veleiro com os poucos homens que aceitaram ir. Os pescadores ficaram na praia, olhando, até a vela sumir. |
| `descoberta/08.mp3` | A ilha o esperava coberta de névoa: verde, alta e silenciosa. Ele desceu sozinho no barco a remo, com o caderno, a bolsa e os óculos embaçados de sal. |
| `descoberta/09.mp3` | Durante semanas desenhou tudo: árvores que cresciam em espiral, bichos que mudavam de jeito de um mês para o outro, água que subia o morro nas noites de lua azul. |
| `descoberta/10.mp3` | Foi numa caverna, no fundo da ilha, que achou as pedras. Brilhavam como se respirassem. E ficavam mais claras quando ele chegava perto. |
| `descoberta/11.mp3` | Procurou outras por toda parte: nas praias, nas trilhas, nos campos. Só as encontrou ali, no escuro das cavernas. |
| `descoberta/12.mp3` | Na última página do caderno escreveu: “Não fui eu que achei esta ilha. Ela me deixou chegar.” Ele nunca voltou ao Japão. Ficou. |

## O Guardião Amargo (`amargo`)

**Pedido de música:** Sombrio e épico: cordas graves, taiko e coro masculino em surdina; tensão crescente na perseguição, explosão de percussão e metais na luta de três contra um; termina com um violoncelo solo, triste.

**Voz:** Narrador masculino grave, dramático, com pausas longas; nas falas dos ladrões, tom de mentira, mais baixo e rápido.

| Arquivo | Texto |
|---|---|
| `amargo/00.mp3` | O Guardião Amargo |
| `amargo/01.mp3` | Antes das três chamas que ardem hoje na Praça dos Sete Assentos, eram quatro os Guardiões. O do sétimo assento era chamado de Anômalo. |
| `amargo/02.mp3` | Não por ser estranho, mas por ser único. Corpo forte e ágil, a energia anômala correndo nele como em ninguém. Sozinho, seus ataques desfaziam exércitos. |
| `amargo/03.mp3` | A ilha começou a receber gente de fora. Só entrava quem provasse ser capaz de suportá-la. Alguns homens provaram. |
| `amargo/04.mp3` | Eram ladrões. Talentosos, pacientes, educados. Queriam as pedras que vinham das ruínas. |
| `amargo/05.mp3` | Naquela noite, o Anômalo os viu saindo da caverna. Os sacos brilhavam. |
| `amargo/06.mp3` | A traição. A ousadia de ferir a ilha. A raiva subiu nele como uma maré negra. |
| `amargo/07.mp3` | Com a lança em punho, ele os caçou. Um por um. |
| `amargo/08.mp3` | Os homens fugiram pela mata. Atrás deles vinha uma ameaça gigante e, atrás dela, uma energia enorme, como uma segunda sombra. |
| `amargo/09.mp3` | Os outros Guardiões ouviram o estrondo. Mas foram os ladrões que eles encontraram primeiro. |
| `amargo/10.mp3` | — Ele enlouqueceu — mentiram. — Nos atacou sem motivo. Os Guardiões acreditaram. Foram protegê-los, e tentar acalmar o amigo. |
| `amargo/11.mp3` | Nada funcionou. A raiva era imensa. Três contra um, a luta rasgou a noite. |
| `amargo/12.mp3` | O Anômalo caiu, gravemente ferido. |
| `amargo/13.mp3` | Fugiu levando consigo as pedras que havia na superfície, para as cavernas do mundo oco. Assim ninguém mais conheceria de verdade as pedras da ilha. |
| `amargo/14.mp3` | O sétimo assento foi raspado a cinzel. Há quem diga que ele ainda está lá embaixo, nas camadas do Érebo, guardando o que levou. |

## Ninguém nada sozinho (`baleias`)

**Pedido de música:** Canção de ninar: caixinha de música, harpa, flauta suave e sons de oceano e de canto de baleia ao fundo; calma do começo ao fim, com um momento mais caloroso quando a família vira para Nami.

**Voz:** Narradora feminina idosa, carinhosa e lenta, como uma avó contando história na fogueira; voz mais leve nas falas dos golfinhos.

| Arquivo | Texto |
|---|---|
| `baleias/00.mp3` | Ninguém nada sozinho |
| `baleias/01.mp3` | Na praia de Shiohama, quando as crianças não querem dormir, a vó do cais conta a história da pequena Nami. |
| `baleias/02.mp3` | Numa noite de tempestade, uma baleia pequenina se perdeu da mãe. Quando o mar acalmou, ela estava sozinha num azul grande demais. |
| `baleias/03.mp3` | Quem a achou primeiro foi a Velha Tartaruga. — Eu sou lenta — disse —, mas sei o caminho. Vem comigo. |
| `baleias/04.mp3` | No meio do caminho chegaram os golfinhos, rindo e pulando. — A gente é rápido! A gente leva recado! E foram na frente, avisando o mar inteiro. |
| `baleias/05.mp3` | O recado chegou à família das baleias grandes. Nenhuma delas era mãe da Nami. Mesmo assim, todas viraram para ela. |
| `baleias/06.mp3` | — Aqui ninguém nada sozinho — disse a baleia mais velha. E puseram Nami no meio, onde a água é mais quentinha. |
| `baleias/07.mp3` | Nami cresceu. E um dia, quando um golfinho pequeno apareceu perdido, foi ela quem virou primeiro. |
| `baleias/08.mp3` | — Família é quem vira para você quando você está perdido — termina a vó. — Por isso, nesta ilha, ninguém fica sozinho. E as crianças dormem ouvindo as baleias respirando lá fora. |
