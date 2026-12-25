# con_testo app

Piattaforma di con_testo, brand di cappellini ricamati e stampati a mano.

## Crea contenuti (`studio/`)

Sezione che compone post e storie per i social a partire da un formato, una foto e poche parole.
È una pagina statica senza passaggi di compilazione: si apre servendo la cartella, per esempio

```
python3 -m http.server --directory studio
```

Le foto vengono lavorate nel browser e non lasciano il dispositivo.

### Formati

| Formato | Misura | Cosa fa |
| --- | --- | --- |
| Cappellino su pastello | 1080×1350 | Scontorna il cappellino, accorda il fondo al suo colore, aggiunge disegni a mano e frase |
| Ritratto analogico | 1080×1350 | Dà alla foto grana, toni caldi, infiltrazione di luce e datario |
| Nuovo drop | 1080×1920 | Annuncio in formato storia su fondo a cianotipia |
| Frase a lettere colorate | 1080×1080 | Frase scritta come i ricami multicolore |
| Stampa a cianotipia | 1080×1350 | Trasforma una foto in una stampa blu su carta |

### Dove si cambia cosa

- `studio/js/theme.js`: veste grafica (nome, font, tavolozze, colori dei fili, famiglie di disegni). È l'unico file da aggiornare quando l'identità visiva sarà definitiva.
- `studio/js/voice.js`: tono dei testi. In `examples` vanno i post scritti dal brand, come riferimento di stile.
- `studio/js/formats.js`: i formati. Aggiungendo una voce all'elenco `formats`, l'interfaccia la mostra da sola.
- `studio/js/doodles.js`: i disegni a mano.
- `studio/js/image.js`: scontorno, resa da pellicola, cianotipia.
- `studio/js/copy.js`: testo del post. `writeCaption` è il punto in cui collegare un modello di scrittura.
