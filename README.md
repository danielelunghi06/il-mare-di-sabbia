# Il mare di sabbia

Gioco d'azione ed esplorazione in terza persona, in un deserto con giorno e notte. La natura è realistica, la tecnologia è disegnata come in un anime cyberpunk. Si gioca nel browser, da tablet, computer e telefono.

Versione attuale: undicesima beta. Dentro il gioco adesso c'è la storia: un'introduzione girata nei luoghi veri, l'accampamento della tribù, una città senza nome con le rovine della nostra epoca, alberi innestati di rame, i Ceduti che non vedono e danno la caccia ascoltando i passi, palazzi riaccesi che tornano abitati, sedici cose da trovare. Ci sono anche gli scorpioni nuovi con le armi cibernetiche e una mappa con la freccia che porta dagli animali.

Il gioco si regola da solo sul dispositivo: se i fotogrammi non arrivano in tempo disegna una scena un po' più piccola e la riporta con cura alla misura dello schermo, poi torna nitido appena può. In fondo al menu di pausa si legge quanto è stato fluido.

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
* `js/vivo.js`, `js/scorpione.js`, `js/scorpione_armi.js`, `js/vetrina.js` scorpioni nuovi e la vetrina per guardarli
* `js/mappa.js` mappa e freccia
* `js/viva.js`, `js/crescita.js`, `js/esotiche.js` piante, rampicanti, alberi innestati
* `js/epoche.js`, `js/rovine.js`, `js/muta.js`, `js/aspetto.js`, `js/pittura.js` la città di una volta, la nave, la biblioteca, il cerchio della muta, luna e muri, pittura a mano
* `js/tribu.js`, `js/avamposti.js`, `js/stracci.js` la tribù, i campi ai piedi dei palazzi riaccesi, i vestiti del ragazzo
* `js/ceduti_corpo.js`, `js/ceduti.js`, `js/branco.js` i Ceduti: corpo, ferro, comportamento
* `js/racconto.js`, `js/prologo.js`, `js/voce.js` testi, introduzione, suoni della storia
* `js/game.js` regole, comandi, telecamera, schermate, salvataggio, nitidezza
* `js/storia.js` attacca la storia al gioco, si carica per ultimo

## Materiali di altri

* three.js r128, licenza MIT (`lib/three-LICENSE.txt`)
* Carattere Chakra Petch, licenza OFL (`font/chakra-petch-LICENSE.txt`)
* Grana della roccia: ambientCG Rock023, CC0

La trama della sabbia (`data/sabbia.jpg`) è nostra: nasce da una simulazione del vento sui granelli. Sono nostre anche corazza, foglie, cortecce e il segno del virus.
