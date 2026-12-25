// Testo che accompagna il post. Nasce dalle frasi modello in voice.js, combinate a caso.
// `writeCaption` è il punto in cui collegare in futuro un modello di scrittura
// che impari dagli esempi raccolti in `voice.examples`.

import { voice } from './voice.js';
import { makeRng } from './util.js';

export function writeCaption(formatId, S, seed) {
  const rng = makeRng(seed + 101);
  const nome = S.nome.trim() || 'Nuovo cappellino';
  const parts = [];
  if (S.frase.trim() && formatId !== 'frase') parts.push(S.frase.trim());
  const opener = rng.pick(voice.openers[formatId] ?? voice.openers.prodotto).replace('{nome}', nome);
  const facts = S.dettagli.map((d) => voice.details[d]).filter(Boolean).map((v) => rng.pick(v));
  const body = [opener, ...facts].filter(Boolean).join(' ');
  if (body) parts.push(body);
  if (formatId === 'drop' && S.data.trim()) parts.push(`Fuori ${S.data.trim()}.`);
  if (formatId === 'prodotto' || formatId === 'drop') parts.push(rng.pick(voice.closers));
  if (!parts.length) parts.push(S.frase.trim());
  return `${parts.filter(Boolean).join('\n')}\n\n${voice.hashtags.join(' ')}`;
}
