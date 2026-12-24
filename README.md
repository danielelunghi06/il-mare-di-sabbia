# Il mare di sabbia

Gioco d'azione ed esplorazione in terza persona, in un deserto con giorno e notte. La natura è realistica, la tecnologia è disegnata come in un anime cyberpunk. Si gioca nel browser, da tablet, computer e telefono.

Versione attuale: decima beta. Grafica rifatta: luce del giorno e foschia nuove, sabbia con increspature e creste che il vento sfalda, ombre di contatto, fasci di luce nella polvere, palazzi con materiali diversi, insegne e usura, acqua della grotta con riflesso vero, sassi, arbusti, ossa e rottami, volto del protagonista scolpito, notte con stelle nitide. Dal menu di pausa si sceglie tra grafica alta e media. Il gioco si riprende da solo se il dispositivo gli toglie la scheda grafica, non si blocca più con un salvataggio rovinato, e tutti i nuclei e i pezzi si possono raggiungere.

## Provarlo sul proprio computer

Il gioco carica file dalla cartella `data`, quindi serve un piccolo server locale:

```
python3 -m http.server 8000
```

Poi si apre `http://localhost:8000`.

## Com'è diviso il codice

Tutto è scritto a mano e si carica così com'è, senza passaggi di costruzione.

* `js/base.js` matematica, terreno, luce comune, costruttori di forme
* `js/disegno.js` il disegno della tecnologia: materiali, inchiostro, usura
* `js/world.js` dune, cielo, ombre, tracce, polvere
* `js/rocce.js`, `js/acqua.js` montagne, grotte e lo specchio d'acqua
* `js/palazzi.js` gli undici palazzi e quello che contengono
* `js/dettagli.js` sassi, arbusti, ossa, rottami, trombe di sabbia
* `js/resa.js`, `js/aria.js` fotogramma finale, ombre di contatto, fasci di luce
* `js/hero.js`, `js/tavola.js`, `js/beasts.js`, `js/armi.js`, `js/sound.js` protagonista, tavola, animali, armeria, suoni
* `js/game.js` regole, comandi, telecamera, schermate, salvataggio

## Materiali di altri

* three.js r128, licenza MIT (`lib/three-LICENSE.txt`)
* Carattere Chakra Petch, licenza OFL (`font/chakra-petch-LICENSE.txt`)
* Grana della roccia: ambientCG Rock023, CC0

La trama della sabbia (`data/sabbia.jpg`) è nostra: nasce da una simulazione del vento sui granelli.
