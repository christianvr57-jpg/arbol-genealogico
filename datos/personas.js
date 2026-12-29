/* Cada persona aparece una sola vez. Cómo añadir a alguien: mira LEEME.txt.
   estado: "documento" | "familia" | "probable" | "sin" */
window.PERSONAS = [
  { id: "christian", nombre: "Christian", apellido1: "Varela", apellido2: "Rodríguez", sexo: "h",
    padre: "alberto", madre: "nieves", vive: true, estado: "familia", fuente: "christian" },

  /* Padres */
  { id: "alberto", nombre: "Alberto", apellido1: "Varela", apellido2: "Rey", sexo: "h",
    padre: "pedro", madre: "matilde", parentesco: { estado: "documento", fuente: "esquela-pedro" },
    vive: true, estado: "familia", fuente: "christian" },
  { id: "nieves", nombre: "María Nieves", apellido1: "Rodríguez", apellido2: "Gómez", sexo: "m",
    padre: "marcelino", madre: "carmen", vive: true, estado: "familia", fuente: "christian" },

  /* Abuelos */
  { id: "pedro", nombre: "Pedro", apellido1: "Varela", apellido2: "Casco", sexo: "h",
    vive: false, estado: "documento", fuente: "esquela-pedro",
    nacimiento: { fecha: "1928", aprox: true, entre: "1928 o 1929", estado: "documento", fuente: "esquela-pedro" },
    origen: { lugar: "lema", estado: "familia", fuente: "christian" },
    muerte: { fecha: "2021-05-29", entierro: "lema", estado: "documento", fuente: "esquela-pedro" } },
  { id: "matilde", nombre: "Matilde", apellido1: "Rey", apellido2: "Varela", sexo: "m",
    vive: false, estado: "documento", fuente: "esquela-pedro",
    origen: { lugar: "lema", estado: "familia", fuente: "christian" },
    muerte: { fecha: "2006", aprox: true, estado: "familia", fuente: "christian" } },
  { id: "marcelino", nombre: "Marcelino", apellido1: "Rodríguez", apellido2: "Collazo", sexo: "h",
    vive: false, estado: "documento", fuente: "esquela-carmen",
    origen: { lugar: "leiloio", detalle: "A Pedrosa, 10", estado: "familia", fuente: "christian" },
    muerte: { fecha: "2001", aprox: true, estado: "familia", fuente: "christian" },
    historia: { texto: "Lo encontraron debajo de un tractor.", estado: "familia", fuente: "christian" } },
  { id: "carmen", nombre: "Carmen", apellido1: "Gómez", apellido2: "Novo", sexo: "m",
    vive: false, estado: "documento", fuente: "esquela-carmen",
    nacimiento: { fecha: "1933", aprox: true, entre: "1933 o 1934", estado: "documento", fuente: "esquela-carmen" },
    origen: { lugar: "leiloio", detalle: "A Pedrosa, 10", estado: "familia", fuente: "christian" },
    muerte: { fecha: "2015-05-17", entierro: "leiloio", estado: "documento", fuente: "esquela-carmen" } },

  /* Hermanos de Pedro. Como no se sabe quiénes eran sus padres, se unen con «hermanoDe» */
  { id: "ramon-casco", nombre: "Ramón", apellido1: "Varela", apellido2: "Casco", sexo: "h", hermanoDe: "pedro",
    vive: false, estado: "documento", fuente: "esquela-pedro" },
  { id: "alberto-casco", nombre: "Alberto", apellido1: "Varela", apellido2: "Casco", sexo: "h", hermanoDe: "pedro",
    vive: false, estado: "documento", fuente: "esquela-alberto",
    nacimiento: { fecha: "1930", aprox: true, entre: "1929 o 1930", estado: "documento", fuente: "esquela-alberto" },
    muerte: { fecha: "2010-12-09", entierro: "lema", estado: "documento", fuente: "esquela-alberto" } },
  { id: "manuel-casco", nombre: "Manuel", apellido1: "Varela", apellido2: "Casco", sexo: "h", hermanoDe: "pedro",
    vive: false, estado: "documento", fuente: "esquela-pedro" },
  { id: "dolores-casco", nombre: "Dolores", apellido1: "Varela", apellido2: "Casco", sexo: "m", hermanoDe: "pedro",
    conocidoComo: "Lola", vive: true, estado: "documento", fuente: "esquela-pedro" },
  { id: "otilia-casco", nombre: "Otilia", apellido1: "Varela", apellido2: "Casco", sexo: "m", hermanoDe: "pedro",
    vive: true, estado: "documento", fuente: "esquela-pedro" },

  /* Hermanos de Matilde */
  { id: "jesusa-rey", nombre: "Jesusa", apellido1: "Rey", apellido2: "Varela", sexo: "m", hermanoDe: "matilde",
    vive: false, estado: "documento", fuente: "esquela-bienvenido" },
  { id: "manuel-rey", nombre: "Manuel", apellido1: "Rey", apellido2: "Varela", sexo: "h", hermanoDe: "matilde",
    vive: false, estado: "documento", fuente: "esquela-bienvenido" },
  { id: "bienvenido-rey", nombre: "Bienvenido Antonio", apellido1: "Rey", apellido2: "Varela", sexo: "h", hermanoDe: "matilde",
    vive: false, estado: "documento", fuente: "esquela-bienvenido",
    nacimiento: { fecha: "1940", aprox: true, entre: "1940 o 1941", estado: "documento", fuente: "esquela-bienvenido" },
    muerte: { fecha: "2017-07-07", entierro: "lema", estado: "documento", fuente: "esquela-bienvenido" } },

  /* Familia de mi padre: tíos y primos */
  { id: "manuel", nombre: "Manuel", apellido1: "Varela", apellido2: "Rey", sexo: "h",
    padre: "pedro", madre: "matilde", parentesco: { estado: "documento", fuente: "esquela-pedro" }, vive: true, estado: "familia", fuente: "christian" },
  { id: "carmen-rama", nombre: "Carmen", apellido1: "Rama", apellido2: "", sexo: "m",
    vive: true, estado: "familia", fuente: "christian" },
  { id: "sara", nombre: "Sara", apellido1: "Varela", apellido2: "Rama", sexo: "m",
    padre: "manuel", madre: "carmen-rama", vive: true, estado: "familia", fuente: "christian" },
  { id: "manuel-rama", nombre: "Manuel", apellido1: "Varela", apellido2: "Rama", sexo: "h",
    padre: "manuel", madre: "carmen-rama", vive: true, estado: "familia", fuente: "christian" },
  { id: "bienvenido", nombre: "Bienvenido", apellido1: "Varela", apellido2: "Rey", sexo: "h",
    padre: "pedro", madre: "matilde", vive: true, estado: "documento", fuente: "esquela-pedro" },
  { id: "fina", nombre: "Josefina", apellido1: "Suárez", apellido2: "", sexo: "m", conocidoComo: "Fina",
    vive: true, estado: "documento", fuente: "esquela-pedro" },
  { id: "cristina", nombre: "Cristina", apellido1: "Varela", apellido2: "", sexo: "m",
    padre: "bienvenido", madre: "fina", vive: true, estado: "familia", fuente: "christian" },

  /* Familia de mi madre: tíos y primos */
  { id: "ester", nombre: "Ester", apellido1: "Rodríguez", apellido2: "Gómez", sexo: "m",
    padre: "marcelino", madre: "carmen", vive: true, estado: "familia", fuente: "christian" },
  { id: "julio", nombre: "Julio", apellido1: "Trigo", apellido2: "", sexo: "h",
    vive: true, estado: "familia", fuente: "christian" },
  { id: "tania", nombre: "Tania", apellido1: "Trigo", apellido2: "Rodríguez", sexo: "m",
    padre: "julio", madre: "ester", vive: true, estado: "familia", fuente: "christian" },
  { id: "mari-carmen", nombre: "Mari Carmen", apellido1: "Rodríguez", apellido2: "Gómez", sexo: "m",
    padre: "marcelino", madre: "carmen", vive: true, estado: "familia", fuente: "christian" },
  { id: "pepe", nombre: "Pepe", apellido1: "Rodríguez", apellido2: "", sexo: "h",
    vive: true, estado: "familia", fuente: "christian" },
  { id: "ruben", nombre: "Rubén", apellido1: "Rodríguez", apellido2: "Rodríguez", sexo: "h",
    padre: "pepe", madre: "mari-carmen", vive: true, estado: "familia", fuente: "christian" }
];

/* Parejas. «fecha» y «lugar» de la boda se dejan vacíos si no se saben. */
window.PAREJAS = [
  { a: "alberto", b: "nieves", fecha: "", lugar: "", estado: "familia", fuente: "christian" },
  { a: "pedro", b: "matilde", fecha: "", lugar: "", estado: "documento", fuente: "esquela-pedro" },
  { a: "marcelino", b: "carmen", fecha: "", lugar: "", estado: "documento", fuente: "esquela-carmen" },
  { a: "manuel", b: "carmen-rama", fecha: "", lugar: "", estado: "familia", fuente: "christian" },
  { a: "bienvenido", b: "fina", fecha: "", lugar: "", estado: "familia", fuente: "christian" },
  { a: "julio", b: "ester", fecha: "", lugar: "", estado: "familia", fuente: "christian" },
  { a: "pepe", b: "mari-carmen", fecha: "", lugar: "", estado: "familia", fuente: "christian" }
];
