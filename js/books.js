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
EL.BOOKS=[];
