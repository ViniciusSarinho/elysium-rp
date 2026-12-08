/* =================== PESSOAS DA ACADEMIA AMARANTO ===================
   Alunos e professores que aparecem dentro do Salão da Academia. Cada um ganha uma figura 3D, uma ficha no painel
   e uma ficha em mangá. Para trocar ou acrescentar alguém, edite ou copie um bloco abaixo.
   papel:  'aluno' | 'professor'
   grau:   Semente, Raiz, Caule, Ramo, Copa, Flor, Fruto (professores podem deixar vazio)
   de:     a escola ou arte do personagem (shiokaze, salle, destreza, montante, kazekiri, neido, cadetes). Define a figura do mangá.
   tecnica: técnica da Via Marcial mostrada na ficha em mangá (ichigeki, fleche, compas, raiz, muralha...)
   ap:     aparência da figura 3D: cabelo (cor), estilo ('curto','longo','rabo','espetado','coque','raspado'), pele, roupa, calca,
           altura (1 = normal), arma ('katana','rapieira','espada','lanca','montante'), pose ('cruzado','cintura','livre')
   livros: ids dos livros da Estante das Histórias em que aparece */
EL.CAST=[
 {id:'ren',nome:'Ren Amagi',kana:'天城 蓮',papel:'aluno',grau:'Caule',de:'shiokaze',idade:16,matilha:'Matilha da Maré Baixa (com Iara e Bento)',tecnica:'ichigeki',
  dom:['Leitura de Ondas','Sente vibrações no chão e na água num raio de alguns metros: passos, respiração, o peso de alguém mudando de perna. Na Shiokaze isso virou o jeito de saber quando cortar.'],
  frase:'Ela nunca me viu sacar.',
  perfil:'Impaciente, risonho, sempre o primeiro a se oferecer. Aprendeu na marra que a pressa é o que o adversário estuda. Cuida da katana com mais carinho do que cuida do próprio quarto.',
  historia:'Filho de pescadores da costa leste, chegou à Academia achando que o dom servia só para achar cardume. Subiu ao Grau Caule e recebeu a primeira lâmina; passou quatro meses sem sacá-la, por ordem da mestra Sayo, até o dia da garra-espelho na Camada I.',
  rel:[['Sayo Kurose','A mestra. Ele ainda não sabe se ela perdeu na poça de propósito.'],['Iara Moraes','Da mesma matilha. Ela ri quando ele fala demais, e ele fala demais.'],['Bento','O melhor amigo, que conta a história da garra cada vez maior.']],
  ap:{cabelo:'#1a1a22',estilo:'espetado',pele:'#e2b48c',roupa:'#1f2a4a',calca:'#1f2a4a',arma:'katana',pose:'livre'},livros:['mare-espera']},
 {id:'iara',nome:'Iara Moraes',kana:'イアラ',papel:'aluno',grau:'Raiz',de:'neido',idade:13,matilha:'Matilha da Maré Baixa (com Ren e Bento)',tecnica:'mare',
  dom:['Ar Parado','Quando se concentra, o ar em volta dela para: folhas, poeira, chuva, som. Por meio segundo, nada se mexe no espaço entre ela e o outro. Os Ouvintes ainda estudam até onde isso vai.'],
  frase:'Fui eu?',
  perfil:'Calada, teimosa, contadora de passos. Gosta do som do tatame e de marchar com o tambor, não com o menino da frente. Tem medo do próprio dom e por isso treina mais do que todo mundo.',
  historia:'Chegou como Semente sem saber o que o dom fazia. Passou pelo Neidō, pela ordem unida dos Cadetes e por uma noite inteira no Pavilhão da Escuta, onde parou o vento do lago inteiro. Ganhou o cordão marrom da Raiz na prova do fim do ano.',
  rel:[['Dona Celeste','A orientadora que amarrou o cordão branco no pulso dela.'],['Ren Amagi','Acha ele barulhento. Senta do lado dele mesmo assim.']],
  ap:{cabelo:'#3a2418',estilo:'rabo',pele:'#b97a52',roupa:'#f4eef0',calca:'#2a2f3f',pose:'cruzado',altura:.92},livros:['sete-cordoes']},
 {id:'bento',nome:'Bento Albuquerque',kana:'ベント',papel:'aluno',grau:'Caule',de:'cadetes',idade:16,matilha:'Matilha da Maré Baixa (com Ren e Iara)',tecnica:'muralha',
  dom:['Pele de Casco','Depois de levar um golpe, a pele dele endurece por alguns segundos, como casco de tartaruga. Quanto mais forte o golpe, mais dura e mais curta.'],
  frase:'Sim, senhor! Quer dizer, sim, Ren.',
  perfil:'Bate continência para tudo, até para a cantina. Leal, forte, péssimo em mentir e ótimo em contar histórias exageradas. A lança dos Cadetes é a única coisa que ele não larga.',
  historia:'Entrou no Corpo de Cadetes porque o pai era sargento da guarda de Arcádia. Segura a frente da matilha na muralha; na Camada I aguentou duas investidas da garra-espelho antes de ela aprender onde a lança ia estar.',
  rel:[['Sargento Duarte','O instrutor que ele mais teme e mais admira.'],['Ren Amagi','O amigo que ele defende mesmo quando o Ren está errado.']],
  ap:{cabelo:'#2a1a12',estilo:'raspado',pele:'#8a5a3a',roupa:'#4a5240',calca:'#2f3428',arma:'lanca',pose:'livre',altura:1.08},livros:['mare-espera']},
 {id:'aurelie',nome:'Aurélie Vasseur',kana:'オーレリー',papel:'aluno',grau:'Ramo',de:'salle',idade:17,matilha:'Matilha do Compasso (com Tomás)',tecnica:'fleche',
  dom:['Linha Reta','Por um instante, nada desvia o corpo dela da linha que escolheu: nem vento, nem empurrão, nem a lâmina de outra pessoa. Depois disso, ela precisa parar para respirar.'],
  frase:'Dois pontos, uma reta.',
  perfil:'Precisa, orgulhosa e pontual até o segundo. Treina sozinha antes de todo mundo. Odeia empatar. Por baixo da pose, é a primeira a ajudar um calouro a segurar o florete direito.',
  historia:'Neta de esgrimistas franceses que vieram com a Salle Elisíos. Chegou à semifinal do Torneio das Matilhas do Grau Ramo e empatou com Tomás Brandão; desde então divide com ele a mesma matilha, por ordem da orientadora.',
  rel:[['Tomás Brandão','O rival. Agora o colega de matilha. Ela vai na frente; ele vai em volta.']],
  ap:{cabelo:'#e8d29a',estilo:'coque',pele:'#f0d2bc',roupa:'#f4eef0',calca:'#1f2a4a',arma:'rapieira',pose:'cintura'},livros:['florete-compasso']},
 {id:'tomas',nome:'Tomás Brandão',kana:'トマス',papel:'aluno',grau:'Ramo',de:'destreza',idade:17,matilha:'Matilha do Compasso (com Aurélie)',tecnica:'compas',
  dom:['Bússola','Sabe sempre onde está cada pessoa num círculo de dez metros, sem olhar. É por isso que nunca anda em linha reta: ele já sabe onde todo mundo vai estar.'],
  frase:'Quem anda em linha reta já disse para onde vai.',
  perfil:'Tranquilo, irônico, olha mais pela janela do que para quem fala com ele. Desenha círculos no caderno durante as aulas. Leva a sério só duas coisas: a geometria e os amigos.',
  historia:'Cresceu nas oficinas da Ala das Máquinas, onde o pai conserta turbinas. Entrou no Círculo da Destreza porque gostou de um mestre que media tudo com compasso. Empatou com Aurélie no torneio e virou o "em volta" da matilha nova.',
  rel:[['Aurélie Vasseur','A rival que ele nunca admitiu que admira.']],
  ap:{cabelo:'#4a2e1e',estilo:'curto',pele:'#c99068',roupa:'#1f2a4a',calca:'#2a2f3f',arma:'espada',pose:'cruzado'},livros:['florete-compasso']},
 {id:'sayo',nome:'Sayo Kurose',kana:'黒瀬 小夜',papel:'professor',cargo:'Mestra da Shiokaze-ryū',de:'shiokaze',idade:58,tecnica:'hikishio',
  dom:['Desconhecido','Ninguém nunca viu. Há quem diga que ela não tem dom nenhum; há quem diga que é por isso que a água da poça não treme.'],
  frase:'A onda não tem pressa. Ela só chega.',
  perfil:'Fala pouco, nunca corre e sempre aparece onde precisa. Ensina mais com o silêncio do que com o bokken. Toma chá de frente para o mar às cinco da manhã, faça chuva ou faça sol.',
  historia:'Formou-se na própria Shiokaze e passou vinte anos caçando em Érebo antes de voltar para ensinar. Tem uma cicatriz no antebraço que ela diz ser de uma onda.',
  rel:[['Ren Amagi','O aluno mais impaciente que ela já teve. O preferido, embora ela nunca vá dizer.']],
  ap:{cabelo:'#c9c9cc',estilo:'coque',pele:'#e8c4a0',roupa:'#1e2433',calca:'#14161e',arma:'katana',pose:'livre'},livros:['mare-espera']},
 {id:'celeste',nome:'Celeste Arantes',kana:'セレステ',papel:'professor',cargo:'Orientadora das Sementes',de:'neido',idade:49,tecnica:'raiz',
  dom:['Semente Aberta','Encostando a mão no pulso de alguém, sente o formato do dom dele, mesmo antes de despertar. É ela quem diz a cada calouro onde ele deve começar.'],
  frase:'Branco não é cor de quem não sabe nada.',
  perfil:'Carinhosa e firme, chamada de Dona Celeste por todo mundo. Sabe o nome de cada Semente no primeiro dia. Guarda um pote de balas de amaranto na mesa para quem chora depois da prova.',
  historia:'Foi aluna da primeira turma que passou pelo Bosque Vivo. Orienta as Sementes há quinze anos e ainda caminha a Alameda junto com os calouros no dia da Semente.',
  rel:[['Iara Moraes','A Semente cujo dom ela não conseguiu ler por inteiro. Isso nunca tinha acontecido.']],
  ap:{cabelo:'#5a3a2a',estilo:'longo',pele:'#d8a880',roupa:'#6f9a6a',calca:'#3b3046',pose:'livre'},livros:['sete-cordoes']},
 {id:'duarte',nome:'Sargento Duarte',kana:'ドゥアルテ',papel:'professor',cargo:'Instrutor do Corpo de Cadetes',de:'cadetes',idade:44,tecnica:'bastao',
  dom:['Compasso','O coração dele bate no ritmo que ele quer, e quem marcha perto acaba seguindo. Em batalha, uma matilha inteira respira junto com ele.'],
  frase:'Não é sobre o pé. É sobre confiar que o do lado vai estar lá.',
  perfil:'Não grita: espera. Conhece cada aluno pelo jeito de pisar. Por trás do bigode severo, é quem organiza a festa de fim de ano dos Cadetes.',
  historia:'Serviu na guarda de Arcádia e nas escoltas das expedições a Érebo. Voltou para a Academia depois de perder a matilha numa descida à Camada III; desde então ensina que ninguém marcha sozinho.',
  rel:[['Bento Albuquerque','Filho de um velho companheiro de guarda. Exige dele o dobro.']],
  ap:{cabelo:'#2a2420',estilo:'raspado',pele:'#c4946a',roupa:'#4a5240',calca:'#2f3428',pose:'cintura',altura:1.06},livros:['sete-cordoes']}
];
/* ficha em mangá de cada pessoa, montada com o mesmo leitor dos livros */
EL.openFicha=id=>{const c=(EL.CAST||[]).find(x=>x.id===id);if(!c)return;const sc=EL.SCHOOLS.concat(EL.ARTS||[]).find(s=>s.id===c.de)||{name:'',color:'#8a2f5c'};
 const pap=c.papel==='professor'?(c.cargo||'Professor'):'Grau '+c.grau+' · '+sc.name;
 const rel=(c.rel||[]).map(r=>`<dt>${r[0]}</dt><dd>${r[1]}</dd>`).join('');
 const outros=EL.CAST.filter(o=>o!==c).map(o=>`<button type="button" data-ch="${o.id}"><i style="background:${(EL.SCHOOLS.concat(EL.ARTS||[]).find(s=>s.id===o.de)||{}).color||'#888'}"></i>${o.nome}</button>`).join('');
 EL.openBook({id:'ficha-'+c.id,t:c.nome,k:c.kana||'人',serie:'Pessoas da Academia · '+(c.papel==='professor'?'Professores':'Alunos'),sub:pap,sin:c.perfil,ala:'Arquivo da Academia',cota:'ficha de '+(c.papel==='professor'?'professor':'aluno'),de:c.de,color:sc.color,no:c.papel==='professor'?'Prof.':'Aluno',
  pages:[
   {h:'Quem é',L:['a b / a c','1fr 1.25fr','1fr 1fr'],pn:[
    {a:'a',pose:'retrato',cam:'face',inv:0,fala:c.frase},
    {a:'b',txt:`<p class="eb">${pap}${c.idade?' · '+c.idade+' anos':''}</p><h2>${c.dom[0]}</h2><p>${c.dom[1]}</p>${c.matilha?`<p class="mute">${c.matilha}</p>`:''}`},
    {a:'c',dark:1,txt:`<p class="eb">História</p><p>${c.historia}</p>`}]},
   {h:'Em ação',L:['a b / a c','1.45fr 1fr','1fr 1fr'],pn:[
    {a:'a',cena:c.tecnica,tag:c.nome.split(' ')[0],cap:c.dom[0]},
    {a:'b',cena:c.tecnica,q:'impacto'},
    {a:'c',txt:`<p class="eb">Relações</p><dl class="tr">${rel}</dl>`}]}],
  fimDe:c.de,fim:`<p>“${c.frase}”</p>`,outros});
};
