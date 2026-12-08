/* =================== ESTANTE DAS HISTÓRIAS · livros da Grande Biblioteca ===================
   Cada livro abre no mesmo leitor do mangá. Para escrever um livro novo, copie um dos blocos abaixo.
   Livro:  {id, t (título), k (kana), serie, sub, sin (sinopse), ala, cota, de (escola da capa), color, pages:[...], fim (html), fimDe}
   Página: {h (cabeçalho), L:[áreas, colunas, linhas], pn:[quadros]}
   Quadro de texto:  {a:'a', txt:`<p>...</p>`, dark:1}
   Quadro de cena:   {a:'b', cena:'ichigeki', de:'shiokaze', q:'golpe'|'impacto'|'cima', solo:1 (sem o rival), cap:'legenda', fala:'balão', lado:'d', tag:'título'}
                     cena = qualquer técnica da Via Marcial (ichigeki, hikishio, uzu, riposte, fleche, coule, compas, atajo, conclusion,
                     zornhau, mordhau, halbschwert, kawatta, kaeshi, tsumuji, mare, raiz, espinho, bastao, muralha, desarme)
   Quadro de pose:   {a:'c', pose:'retrato'|'treino'|'saudacao'|'arma', de:'salle', cam:'bust'|'face'|'solo'|'low'|...}
   de = escola do personagem: shiokaze, salle, destreza, montante, kazekiri, neido, cadetes */
EL.BOOKS=[
/* ---------------------------------------------------------------- 1 */
{id:'mare-espera',t:'A Maré que Espera',k:'待つ潮',serie:'Contos da Via Marcial · vol. 1',sub:'Um corte só, e o ano inteiro para aprender a dá-lo',de:'shiokaze',color:'#2f5f9a',ala:'Ala dos Povos',cota:'VM-001',
 sin:'Ren Amagi recebe a primeira lâmina no dia em que sobe ao Grau Caule e quer mostrá-la ao mundo. A mestra Sayo Kurose manda-o ficar parado numa poça de maré até aprender a não fazer ondas. Meses depois, na borda da Camada I de Érebo, uma criatura que aprende os golpes de quem a caça decide quem tinha razão.',
 pages:[
 {h:'1 · O cordão verde',L:['a b / c b','1fr 1.25fr','1fr 1fr'],pn:[
  {a:'a',txt:`<p class="eb">Capítulo 1</p><h2>O cordão verde</h2><p>Ren Amagi subiu a Alameda dos Graus com o cordão verde do Caule amarrado no pulso e uma katana de treino embrulhada em pano. Tinha dezesseis anos e um sorriso que não cabia na Academia.</p><p>No pátio da Amaranteira, a matilha esperava por ele: Iara, do Neidō, de braços cruzados; Bento, dos Cadetes, que já batia continência para tudo.</p>`},
  {a:'b',pose:'retrato',de:'shiokaze',cam:'low',tag:'Ren Amagi',cap:'Grau Caule. Primeira lâmina.'},
  {a:'c',dark:1,txt:`<p>— Saca aí — pediu Bento. — Só uma vez.</p><p>Ren levou o polegar ao tsuba. Do outro lado do pátio, uma voz seca cortou o ar antes da lâmina:</p><p>— Se sacar, devolve.</p><p>Era Sayo Kurose, mestra da Shiokaze. Ninguém nunca a tinha visto correr.</p>`}]},
 {h:'2 · A poça de maré',L:['a a / b c','1fr 1fr','1.15fr 1fr'],pn:[
  {a:'a',pose:'treino',de:'shiokaze',tag:'Suburi na arrebentação',cap:'Mil cortes por dia, com água até a cintura.'},
  {a:'b',txt:`<p class="eb">Capítulo 2</p><h2>Não faça ondas</h2><p>Durante um mês, Ren não sacou. Cortava o ar na arrebentação às cinco da manhã e passava as tardes parado numa poça de maré, de frente para a mestra.</p><p>Perdia quem fizesse a água ondular primeiro. Ren perdeu trinta e uma vezes seguidas.</p>`},
  {a:'c',dark:1,txt:`<p>— A onda não tem pressa — disse Sayo, sem abrir os olhos. — Ela só chega.</p><p>— E se o outro não vier?</p><p>— Então ninguém se machuca hoje. Isso também é vencer.</p><p class="mute">Na trigésima segunda tarde, foi a água do lado dela que tremeu primeiro. Sayo sorriu. Ren nunca soube se foi de propósito.</p>`}]},
 {h:'3 · A vazante',L:['a b / a c','1.45fr 1fr','1fr 1fr'],pn:[
  {a:'a',cena:'hikishio',de:'shiokaze',tag:'Hikishio',cap:'Recuar como a maré vazante, e voltar com ela.'},
  {a:'b',txt:`<p class="eb">Capítulo 3</p><h2>O passo para trás</h2><p>O primeiro duelo de verdade foi contra um veterano do Montante, no pátio da Via Marcial. Ren quis atacar logo. A espada longa chegou antes.</p><p>Só sobreviveu ao segundo ataque porque o corpo lembrou da poça: deixou o peso ir para trás, como a água que volta ao mar, e o golpe passou a um palmo do peito.</p>`},
  {a:'c',cena:'hikishio',de:'shiokaze',q:'impacto',cap:'Quem recua bem não está fugindo.'}]},
 {h:'4 · Camada I',L:['a b','1fr 1.3fr','1fr'],pn:[
  {a:'a',dark:1,txt:`<p class="eb">Capítulo 4</p><h2>A garra-espelho</h2><p>Na primavera, a matilha desceu com um orientador até a borda da Camada I de Érebo, onde as raízes do Micélio brilham no escuro.</p><p>Lá vivia uma <b>garra-espelho</b>: uma criatura que não é forte nem rápida, mas observa. Cada golpe que recebe, ela aprende. No segundo, já sabe onde desviar. No terceiro, já sabe onde morder.</p><p>Bento segurou a primeira investida com a lança, como na muralha dos Cadetes. Segurou a segunda. Na terceira, a garra já sabia onde a ponta ia estar.</p>`},
  {a:'b',cena:'muralha',de:'cadetes',tag:'Bento',cap:'A primeira investida para na lança. A terceira, ela já conhece.'}]},
 {h:'5 · Um corte',L:['a b / a c / d d','1.55fr 1fr','1fr 1fr auto'],pn:[
  {a:'a',cena:'ichigeki',de:'shiokaze',solo:1,tag:'Ichigeki no Shio',cap:'O saque já é o corte.'},
  {a:'b',pose:'retrato',de:'shiokaze',cam:'face',inv:0,fala:'Ela nunca me viu sacar.'},
  {a:'c',cena:'ichigeki',de:'shiokaze',solo:1,q:'impacto'},
  {a:'d',dark:1,txt:`<p>Ren ficou parado. A garra rodeou a matilha, estudou Iara, estudou Bento, e só então se virou para o garoto que não tinha feito nada o dia inteiro. Não havia nada para aprender nele.</p><p>Quando ela saltou, a lâmina saiu da bainha pela primeira vez em quatro meses. Foi um corte só, de baixo para cima, e ela não teve tempo de aprender.</p>`}]},
 {h:'6 · Nōtō',L:['a b','1.2fr 1fr','1fr'],pn:[
  {a:'a',txt:`<p class="eb">Capítulo 6</p><h2>O embainhar</h2><p>De volta à Academia, Bento contou a história no refeitório três vezes, e em cada versão a garra era maior.</p><p>Ren foi até o dojo de frente para o mar. Sayo estava lá, como se não tivesse saído.</p><p>— Sacou — disse ela.</p><p>— Uma vez.</p><p>— Então pode ficar com ela.</p><p>Ele embainhou a katana devagar, até a bainha não fazer barulho nenhum.</p>`},
  {a:'b',pose:'saudacao',de:'shiokaze',tag:'Rei',cap:'Uma reverência para a mestra, outra para o mar.'}]}],
 fim:`<p>Na Shiokaze, contam essa história aos Sementes que chegam com pressa. Ninguém confirma se a garra-espelho era tão grande. Todo mundo confirma a poça.</p>`},
/* ---------------------------------------------------------------- 2 */
{id:'sete-cordoes',t:'Sete Cordões',k:'七つの紐',serie:'Contos da Academia · vol. 1',sub:'O primeiro ano de uma Semente',de:'neido',color:'#b5532e',ala:'Ala do Corpo',cota:'AC-007',fimDe:'neido',
 sin:'Iara Moraes chega à Academia Amaranto com um dom que ninguém consegue medir e um cordão branco na mão. Antes de tocar numa lâmina, toda Semente aprende o próprio corpo no Neidō, marcha em ordem unida com os Cadetes e passa uma noite inteira no Pavilhão da Escuta. Este é o ano dela, até a prova da Raiz.',
 pages:[
 {h:'1 · A caminhada branca',L:['a b / a c','1.3fr 1fr','1fr 1fr'],pn:[
  {a:'a',pose:'retrato',de:'neido',cam:'low',tag:'Iara Moraes',cap:'Grau Semente. Cordão branco.'},
  {a:'b',txt:`<p class="eb">Capítulo 1</p><h2>Em silêncio</h2><p>No dia da Semente, os calouros descem do maglev na Estação Amaranto e atravessam o Portão sem dizer uma palavra. A Alameda dos Graus tem duzentos passos. Iara contou todos.</p><p>No pátio, os sete pilares esperavam com os seus cordões: branco, marrom, verde, azul, prata, rosa e dourado.</p>`},
  {a:'c',dark:1,txt:`<p>— Branco não é cor de quem não sabe nada — disse a orientadora, Dona Celeste, amarrando o cordão no pulso dela. — É cor de quem ainda pode virar qualquer coisa.</p><p>Iara não sabia o que era o seu dom. Sabia só que, quando ficava com raiva, as folhas em volta dela paravam de se mexer.</p>`}]},
 {h:'2 · O dojo antes da espada',L:['a a / b c','1fr 1fr','1.2fr 1fr'],pn:[
  {a:'a',pose:'treino',de:'neido',tag:'Neidō',cap:'Ninguém segura uma lâmina antes de saber cair.'},
  {a:'b',txt:`<p class="eb">Capítulo 2</p><h2>Cair, levantar, cair</h2><p>As Sementes começam no Neidō. Três meses de quedas, base e respiração. Iara caiu tantas vezes que aprendeu a gostar do som do tatame.</p><p>Na roda de sexta-feira, enfrentou um garoto do dobro do tamanho dela. Não tentou empurrar. Deixou ele empurrar.</p>`},
  {a:'c',cena:'raiz',de:'neido',q:'impacto',cap:'Raiz: o chão é metade da força.'}]},
 {h:'3 · Ordem unida',L:['a b','1.3fr 1fr','1fr'],pn:[
  {a:'a',pose:'treino',de:'cadetes',tag:'Ordem unida',cap:'Quarenta passos iguais, ou ninguém sai do pátio.'},
  {a:'b',dark:1,txt:`<p class="eb">Capítulo 3</p><h2>Quarenta passos</h2><p>Às terças, as Sementes marcham com o Corpo de Cadetes. O sargento Duarte não grita. Ele espera. Se um pé sai do compasso, a fila inteira volta para o começo.</p><p>Na sexta volta, Iara percebeu que estava marchando no ritmo do menino da frente, e não no do tambor. Corrigiu. A fila chegou ao fim.</p><p>— Não é sobre o pé — disse Duarte. — É sobre confiar que o do lado vai estar lá.</p>`}]},
 {h:'4 · A Escuta',L:['a b / c b','1fr 1.2fr','1fr 1fr'],pn:[
  {a:'a',txt:`<p class="eb">Capítulo 4</p><h2>Uma noite inteira</h2><p>No meio do ano, toda Semente passa uma noite no Pavilhão da Escuta, sentada no deque sobre o lago, sem falar.</p><p>Às três da manhã, Iara ouviu o vento parar. Não em volta dela: no lago inteiro. Os Ouvintes abriram os olhos ao mesmo tempo.</p>`},
  {a:'b',pose:'retrato',de:'neido',cam:'face',inv:0,fala:'Fui eu?'},
  {a:'c',dark:1,txt:`<p>— Foi — respondeu o Ouvinte mais velho, sem se mexer. — Seu dom não para as folhas. Para o ar em volta delas.</p><p>— Isso serve pra quê?</p><p>— Ainda não sabemos. Por isso você está aqui.</p>`}]},
 {h:'5 · A prova da Raiz',L:['a b / a c / d d','1.55fr 1fr','1fr 1fr auto'],pn:[
  {a:'a',cena:'mare',de:'neido',tag:'Maré',cap:'Prova da Raiz: três rounds na roda, diante da Academia.'},
  {a:'b',cena:'bastao',de:'cadetes',q:'impacto',cap:'Os Cadetes guardam a roda.'},
  {a:'c',cena:'espinho',de:'neido',q:'cima'},
  {a:'d',txt:`<p>A prova não pede que a Semente vença. Pede que não desista e que não machuque ninguém de propósito. Iara perdeu o primeiro round, empatou o segundo e, no terceiro, quando a adversária avançou com tudo, deixou o ar parar entre as duas por meio segundo. Foi o bastante para sair do caminho e derrubá-la com uma maré.</p>`}]},
 {h:'6 · Marrom',L:['a b','1fr 1.2fr','1fr'],pn:[
  {a:'a',pose:'saudacao',de:'neido',tag:'Palma dupla',cap:'Obrigada, tatame.'},
  {a:'b',txt:`<p class="eb">Capítulo 6</p><h2>De volta pela Alameda</h2><p>Quem sobe de Grau volta pela mesma Alameda e é recebido no pátio pelos colegas. Iara desceu do Anfiteatro com o cordão marrom da Raiz no pulso, e alguém jogou pétalas de amaranto do alto da ponte de vidro.</p><p>Ela ainda não sabia para que servia o próprio dom. Mas agora sabia cair, sabia marchar e sabia ficar em silêncio. Faltavam só cinco cordões.</p>`}]}],
 fim:`<p>Os sete Graus: <b>Semente</b>, <b>Raiz</b>, <b>Caule</b>, <b>Ramo</b>, <b>Copa</b>, <b>Flor</b> e <b>Fruto</b>. A lâmina só chega no Caule. Até lá, o corpo vem primeiro.</p>`},
/* ---------------------------------------------------------------- 3 */
{id:'florete-compasso',t:'Florete e Compasso',k:'剣と円',serie:'Contos da Via Marcial · vol. 2',sub:'Uma rivalidade em linha reta e em círculo',de:'salle',color:'#4a5a6e',ala:'Ala dos Povos',cota:'VM-014',fimDe:'destreza',
 sin:'Aurélie Vasseur, da Salle Elisíos, acredita que a distância mais curta entre duas lâminas é a linha reta. Tomás Brandão, do Círculo da Destreza, acredita que quem anda em linha reta já perdeu. No Torneio das Matilhas do Grau Ramo, os dois vão descobrir que precisam um do outro antes de descobrir quem tem razão.',
 pages:[
 {h:'1 · A linha',L:['a b / a c','1.4fr 1fr','1fr 1fr'],pn:[
  {a:'a',cena:'fleche',de:'salle',tag:'Flèche',cap:'Aurélie Vasseur. Grau Ramo.'},
  {a:'b',txt:`<p class="eb">Capítulo 1</p><h2>A linha reta</h2><p>Aurélie treinava sozinha antes de todo mundo, na sala espelhada da Salle. Cem flèches por manhã, cada uma terminando exatamente no mesmo ponto do alvo.</p><p>— A esgrima é geometria simples — dizia ela. — Dois pontos, uma reta.</p>`},
  {a:'c',dark:1,txt:`<p>Do outro lado da Via Marcial, no círculo pintado no chão do Círculo da Destreza, alguém respondia sem saber:</p><p>— Quem anda em linha reta já disse para onde vai.</p>`}]},
 {h:'2 · O círculo',L:['a b','1fr 1.35fr','1fr'],pn:[
  {a:'a',txt:`<p class="eb">Capítulo 2</p><h2>O compasso</h2><p>Tomás Brandão não atacava. Andava. Em volta do adversário, sobre o círculo, passo a passo, até o ângulo ficar certo e a ponta da espada encontrar sozinha o caminho.</p><p>No primeiro encontro dos dois, na Quadra das Matilhas, Aurélie avançou três vezes e acertou o ar três vezes.</p><p>— Você está sempre onde eu acabei de estar — reclamou.</p><p>— Essa é a ideia.</p>`},
  {a:'b',cena:'compas',de:'destreza',tag:'Compás',cap:'Tomás Brandão. Grau Ramo.'}]},
 {h:'3 · Torneio',L:['a a / b c','1fr 1fr','1.15fr 1fr'],pn:[
  {a:'a',cena:'atajo',de:'destreza',tag:'Atajo',cap:'Semifinal. O Anfiteatro inteiro em silêncio.'},
  {a:'b',cena:'riposte',de:'salle',q:'impacto',cap:'Parada e resposta.'},
  {a:'c',dark:1,txt:`<p class="eb">Capítulo 3</p><p>O Torneio das Matilhas do Grau Ramo é por equipes, mas a semifinal virou só deles dois. O atajo de Tomás fechou a linha. A riposte de Aurélie reabriu.</p><p>Empate em quatro toques. O juiz chamou o último.</p>`}]},
 {h:'4 · O último toque',L:['a b / a c / d d','1.55fr 1fr','1fr 1fr auto'],pn:[
  {a:'a',cena:'conclusion',de:'destreza',tag:'Conclusión',cap:'O círculo se fecha.'},
  {a:'b',pose:'retrato',de:'salle',cam:'face',inv:0,fala:'De novo não.'},
  {a:'c',cena:'coule',de:'salle',q:'impacto',cap:'Coulé: deslizar pela lâmina.'},
  {a:'d',txt:`<p>Os dois tocaram ao mesmo tempo. A lâmina de Tomás chegou pelo lado, depois de uma volta inteira; a de Aurélie chegou em linha reta, deslizando pela dele. O painel do Anfiteatro mostrou duas luzes acesas.</p>`}]},
 {h:'5 · Dois pontos, um círculo',L:['a b','1.25fr 1fr','1fr'],pn:[
  {a:'a',dark:1,txt:`<p class="eb">Capítulo 5</p><h2>A matilha nova</h2><p>Depois do torneio, a orientadora das duas matilhas chamou os dois na sala dela, na Torre do Amaranto.</p><p>— Na Camada II, as criaturas andam em bando — disse. — Uma linha reta abre caminho. Um círculo protege quem fica atrás. Preciso dos dois na mesma matilha.</p><p>Aurélie olhou para Tomás. Tomás olhou para a janela.</p><p>— Eu vou na frente — disse ela.</p><p>— Eu sei — respondeu ele. — Eu vou em volta.</p>`},
  {a:'b',pose:'saudacao',de:'salle',tag:'Le salut',cap:'Saudação antes e depois. Sempre.'}]}],
 fim:`<p>Na Salle e na Destreza, ainda se discute quem venceu aquela semifinal. O placar oficial da Academia diz só: <i>empate, e uma matilha a mais</i>.</p>`}
];
