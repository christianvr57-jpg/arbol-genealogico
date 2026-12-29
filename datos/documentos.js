/* Con imagen: archivo: "documentos/nombre.jpg" y marca: [izquierda, arriba, ancho, alto] en % para el recuadro amarillo.
   Sin imagen: deja archivo vacío y escribe el texto; lo que vaya entre == y == sale en amarillo.
   Ejemplo:
   { id: "partida-pedro", titulo: "Partida de nacimiento", fecha: "1928", personas: ["pedro"], rama: "r1",
     archivo: "documentos/partida-pedro.jpg", marca: [10, 42, 80, 6], texto: "",
     que: "Qué es el documento", deDonde: "Registro Civil de Carballo" } */
window.DOCUMENTOS = [
  { id: "esquela-alberto", titulo: "Esquela de Alberto Varela Casco", fecha: "2010-12-09", rama: "r1", archivo: "",
    personas: ["alberto-casco", "pedro", "matilde", "dolores-casco", "otilia-casco", "manuel-casco", "francisca", "lola-lista", "tila-lista", "tonio-lista", "loli", "omar", "noe", "ramona", "jose-rama", "jesus-garda", "manuel-lista", "natalia-canedo"],
    texto: "Alberto Varela Casco, viudo de [[francisca|Francisca Lista Ponte]].\nMurió el 9 de diciembre de 2010, con 80 años.\nHijos: [[lola-lista|Lola]], [[tila-lista|Tila]] y [[tonio-lista|Tonio]] Varela Lista. Nuera: [[loli|Loli Fernández Díaz]]. Nietos: [[omar|Omar]] y [[noe|Noé]].\n==Hermanos: [[pedro|Pedro]], viudo de [[matilde|Matilde Rey]]; [[dolores-casco|Lola]] y [[otilia-casco|Otilia]] Varela Casco.==\nSu hermano [[manuel-casco|Manuel]] ya había muerto: nombra a su viuda, [[ramona|Ramona Borges]].\nOtros cuñados: [[jose-rama|José Rama]], [[jesus-garda|Jesús Garda]], [[manuel-lista|Manuel Lista]] y [[natalia-canedo|Natalia Canedo]].\nFuneral y entierro en San Cristovo de Lema.",
    que: "Ficha con los datos de la esquela. Demuestra que Alberto era hermano de Pedro y que Matilde ya había muerto en 2010.",
    deDonde: "Tanatorios Grupo Bergantiños, Carballo" },
  { id: "esquela-carmen", titulo: "Esquela de Carmen Gómez Novo", fecha: "2015-05-17", rama: "r4", archivo: "",
    personas: ["carmen", "marcelino"],
    texto: "==Carmen Gómez Novo, viuda de Marcelino Rodríguez Collazo.==\nMurió el 17 de mayo de 2015, con 81 años.\nFuneral y entierro el 18 de mayo en Santa María de Leiloio.",
    que: "Ficha con los datos de la esquela. Da el segundo apellido de Marcelino.",
    deDonde: "Pompas Fúnebres San Antonio, Carballo" },
  { id: "esquela-bienvenido", titulo: "Esquela de Bienvenido Antonio Rey Varela", fecha: "2017-07-07", rama: "r2", archivo: "",
    personas: ["bienvenido-rey", "matilde", "jesusa-rey", "manuel-rey", "pedro", "bienvenido", "leonardo", "carmen-nion", "alberto", "manuel", "matilde-sobrina", "maria-carmen-sobrina", "fina", "nieves", "carmen-rama", "victor", "jose-manuel"],
    texto: "Bienvenido Antonio Rey Varela.\nMurió el 7 de julio de 2017, con 76 años.\n==Hermanos: [[matilde|Matilde]], [[jesusa-rey|Jesusa]] y [[manuel-rey|Manuel]] Rey Varela==, que ya habían muerto.\n==Cuñados: [[pedro|Pedro Varela]]==, [[leonardo|Leonardo Pacoret]], que ya había muerto, y [[carmen-nion|Carmen Nión]].\nSobrino y ahijado: [[bienvenido|Bienvenido]]. Otros sobrinos: [[alberto|Alberto]], [[manuel|Manuel]], [[matilde-sobrina|Matilde]] y [[maria-carmen-sobrina|María del Carmen]].\nSobrinos políticos: [[fina|Josefina]], [[nieves|Nieves]], [[carmen-rama|María del Carmen]], [[victor|Víctor]] y [[jose-manuel|José Manuel]].\nFuneral y entierro en San Cristovo de Lema.",
    que: "Ficha con los datos de la esquela. Da los dos apellidos de Matilde y los nombres de sus hermanos.",
    deDonde: "Tanatorios Grupo Bergantiños, Carballo" },
  { id: "esquela-pedro", titulo: "Esquela de Pedro Varela Casco", fecha: "2021-05-29", rama: "r1", archivo: "",
    personas: ["pedro", "matilde", "alberto", "manuel", "bienvenido", "nieves", "carmen-rama", "fina", "christian", "sara", "manuel-rama", "cristina", "jose-pareja", "julieta", "ramon-casco", "alberto-casco", "manuel-casco", "dolores-casco", "otilia-casco"],
    texto: "==Pedro Varela Casco, viudo de Matilde Rey Varela.==\nMurió el 29 de mayo de 2021, con 92 años.\n==Hijos: [[alberto|Alberto]], [[manuel|Manuel]] y [[bienvenido|Bienvenido]] Varela Rey.==\nNueras: [[nieves|Nieves Rodríguez]], [[carmen-rama|María del Carmen Rama]] y [[fina|Josefina Suárez]].\nNietos: [[christian|Christian]], [[sara|Sara]], [[manuel-rama|Manuel]] y [[cristina|Cristina]]. Nieto político: [[jose-pareja|Jose]]. Bisnieta: [[julieta|Julieta]].\nHermanos: [[ramon-casco|Ramón]], [[alberto-casco|Alberto]] y [[manuel-casco|Manuel]], que ya habían muerto; [[dolores-casco|Dolores]] y [[otilia-casco|Otilia]].\nFuneral y entierro el 30 de mayo en San Cristovo de Lema.",
    que: "Ficha con los datos de la esquela. Une a Pedro con sus hijos, sus nietos y sus hermanos.",
    deDonde: "Tanatorios Grupo Bergantiños, Carballo" },
  { id: "esquela-manuel-gomez", titulo: "Esquela de Manuel Gómez Novo", fecha: "2022-02-10", rama: "r4", archivo: "",
    personas: ["manuel-gomez", "teresa-ures", "jose-gomez", "teresa-gomez"],
    texto: "==Manuel Gómez Novo, viudo de [[teresa-ures|Teresa Ures Longueira]].==\\nMurió el 10 de febrero de 2022, con 93 años.\\nHijos: [[jose-gomez|José]] y [[teresa-gomez|María Teresa]] Gómez Ures.\\nFuneral y entierro el 12 de febrero en Santa María de Leiloio.",
    que: "Ficha con los datos de la esquela. Tiene los mismos apellidos y la misma parroquia que Carmen, pero no dice cómo se llaman sus hermanos: el parentesco es solo probable.",
    deDonde: "Tanatorios Grupo Bergantiños, Carballo" }
];
