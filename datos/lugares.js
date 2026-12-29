/* tipo «referencia»: solo sirve para orientarse en el mapa, no cuenta como pueblo de la familia.
   En «que» se pueden enlazar personas: [[clave|como se lee]] */
window.LUGARES = [
  { id: "lema", nombre: "Lema", de: "Carballo, A Coruña", lat: 43.28339, lon: -8.66741, ramas: ["r1", "r2"],
    que: "De aquí eran [[pedro|Pedro]] y [[matilde|Matilde]], los abuelos paternos. En la parroquia, San Cristovo de Lema, enterraron a [[alberto-casco|Alberto]] en 2010, a [[bienvenido-rey|Bienvenido Antonio]] en 2017 y a [[pedro|Pedro]] en 2021.",
    fotos: [
      { archivo: "fotos/pueblos/lema-iglesia.jpg", pie: "La iglesia de San Cristovo", autor: "Estevoaei", licencia: "CC BY-SA 4.0" },
      { archivo: "fotos/pueblos/lema-igrexario.jpg", pie: "O Igrexario, el lugar junto a la iglesia", autor: "Estevoaei", licencia: "CC BY-SA 4.0" },
      { archivo: "fotos/pueblos/lema-castrillon.jpg", pie: "Vista de Castrillón", autor: "Estevoaei", licencia: "CC BY-SA 4.0" },
      { archivo: "fotos/pueblos/lema-baldaio.jpg", pie: "La laguna de Baldaio", autor: "Estevoaei", licencia: "CC BY-SA 4.0" }
    ] },
  { id: "leiloio", nombre: "Leiloio", de: "Malpica de Bergantiños, A Coruña", lat: 43.2705, lon: -8.7634, ramas: ["r3", "r4"],
    que: "[[marcelino|Marcelino]] y [[carmen|Carmen]], los abuelos maternos, eran de una casa de A Pedrosa, la número 10. A [[carmen|Carmen]] la enterraron en 2015 en la parroquia, Santa María de Leiloio.",
    fotos: [
      { archivo: "fotos/pueblos/leiloio-iglesia.jpg", pie: "La iglesia de Santa María", autor: "Estevoaei", licencia: "CC BY-SA 4.0" },
      { archivo: "fotos/pueblos/leiloio-feira-nova.jpg", pie: "Casas en A Feira Nova", autor: "Estevoaei", licencia: "CC BY-SA 4.0" },
      { archivo: "fotos/pueblos/leiloio-horreo.jpg", pie: "Un hórreo en A Feira Nova", autor: "Estevoaei", licencia: "CC BY-SA 4.0" },
      { archivo: "fotos/pueblos/leiloio-cruceiro.jpg", pie: "El cruceiro de A Raxeira", autor: "Estevoaei", licencia: "CC BY-SA 4.0" }
    ] },
  { id: "carballo", nombre: "Carballo", tipo: "referencia", lat: 43.21667, lon: -8.68333 },
  { id: "malpica", nombre: "Malpica", tipo: "referencia", lat: 43.29836, lon: -8.82462 }
];
