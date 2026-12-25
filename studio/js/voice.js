// Voce del brand per i testi dei post.
// Pubblico: musicisti indie e gente da festival. Tono asciutto, niente frasi
// ammiccanti, niente inviti insistiti all'acquisto, niente punti esclamativi.

export const voice = {
  // Qui vanno incollati i post scritti dalla sorella di Andrea, uno per voce,
  // come riferimento di stile. Finché l'elenco è vuoto valgono le frasi modello sotto.
  examples: [],

  openers: {
    prodotto: ['{nome}.', '{nome}, in collezione.', 'Nuovo: {nome}.'],
    ritratto: ['{nome}.', '{nome}, in giro.', '{nome}, indossato.'],
    drop: ['{nome}.', 'In arrivo: {nome}.'],
    frase: [''],
    cianotipia: ['Cianotipia.', 'Sole, carta, blu di Prussia.'],
  },

  details: {
    'ricamato a mano': ['Ricamato a mano.'],
    cianotipia: ['Stampa a cianotipia.'],
    upcycling: ['Materiali recuperati.'],
    'pezzo unico': ['Pezzo unico.', 'Ne esiste uno.'],
  },

  closers: ['Info in DM.', 'Per averlo: DM.'],

  hashtags: ['#contesto', '#mindsetcap'],
};
