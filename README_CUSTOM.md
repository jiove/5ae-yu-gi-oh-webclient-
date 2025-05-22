# Carte custom

Per aggiungere/aggiornare carte custom:

1. Metti l'immagine (400×400 su canvas 421×614 bianco) in `5ae_clean/` e lancia
   ```bash
   pnpm process-images
   ```
   Le immagini processate finiscono in `public/images/custom/<code>.jpg`.

2. Per lo script Lua, crea `ignisdata/scripts/official/c<code>.lua`.

3. Assicurati che il record sia presente in `custom.cdb` (o `cards.cdb`).

4. Avvia l'app; la carta verrà caricata. 