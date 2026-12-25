// Veste grafica del generatore.
// Questo è l'unico file da toccare quando l'identità visiva definitiva sarà scelta:
// colori, font, nome e disegni arrivano tutti da qui.

export const theme = {
  brand: {
    name: 'con_testo',
    handle: '@contesto___',
    tagline: 'mindset cap collection',
    logo: null, // percorso di un PNG trasparente: se presente sostituisce la firma scritta a mano
  },

  // Famiglie caricate da Google Fonts (vedi index.html). Cambiando qui va aggiornato anche il <link>.
  fonts: {
    hand: 'Caveat', // scritte a mano, frasi, firma
    serif: 'Playfair Display', // titoli in corsivo, come i ricami serif
    letters: 'Fredoka', // lettere multicolore, come i ricami colorati
    stamp: 'VT323', // datario da macchina analogica
  },

  // Tavolozze per i fondi pastello: fondo, inchiostro dei disegni, accento, colore del cappellino d'esempio.
  palettes: [
    { id: 'cielo', name: 'Cielo', bg: '#cfdff5', ink: '#2b4a9c', accent: '#d9a92b', cap: '#4f74c4' },
    { id: 'elettrico', name: 'Elettrico', bg: '#a3b8f3', ink: '#2443c4', accent: '#f0c93a', cap: '#1d1d22' },
    { id: 'salvia', name: 'Salvia', bg: '#d5dfb2', ink: '#4c5f2a', accent: '#c07f5c', cap: '#2f5d3a' },
    { id: 'rosa', name: 'Rosa', bg: '#f6cfe0', ink: '#a8296a', accent: '#e8a31c', cap: '#e0559b' },
    { id: 'burro', name: 'Burro', bg: '#f6e7b4', ink: '#8a5a12', accent: '#d9482f', cap: '#c9633f' },
    { id: 'lilla', name: 'Lilla', bg: '#ddd3f3', ink: '#5a3fa0', accent: '#ee8a4b', cap: '#7b5cc4' },
  ],

  // Colori dei fili per le lettere multicolore.
  letterColors: ['#f0483e', '#f6a623', '#f7d740', '#3fb56b', '#4f8df5', '#ec5fae', '#a274e8'],

  // Cianotipia: blu di Prussia, mezzitoni e carta.
  cyano: { deep: '#16304f', mid: '#2f5f8f', light: '#7fa9c9', paper: '#efe6cc' },

  // Famiglie di disegni a mano. I nomi rimandano alle funzioni in doodles.js.
  doodleSets: {
    cielo: { name: 'Cielo', items: ['cloud', 'star', 'sparkle', 'burst', 'star', 'sparkle'] },
    musica: { name: 'Musica', items: ['note', 'notes', 'vinyl', 'cassette', 'sparkle', 'squiggle', 'burst'] },
    fuoco: { name: 'Fuoco', items: ['flame', 'comet', 'bolt', 'sparkle', 'squiggle', 'burst'] },
    cuore: { name: 'Cuore', items: ['heart', 'flower', 'sparkle', 'star', 'spiral', 'burst'] },
  },

};
