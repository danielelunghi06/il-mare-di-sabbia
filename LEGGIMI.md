# Strumenti di prova del Mare di sabbia

Servono a chi lavora sul gioco, non a chi gioca. Vivono nel ramo `strumenti`, fuori dal sito. Vogliono Python 3 con `playwright`, `opencv-python`, `numpy` e Google Chrome in `/usr/bin/google-chrome`. Il gioco si apre senza scheda grafica (SwiftShader): i tempi valgono solo come confronto.

1. `prove.py GIOCO [finale avvio piedi tavola salvataggio partita]`: prove da passare prima di pubblicare. `finale` gioca tutta la partita, dall'inizio alla porta.
2. `rosso.py GIOCO [nomi]`: prove da avversario (contesto grafico perso, salvataggi rovinati, dita, timer, incastri, rampe, file mancanti, audio, rotazione, uscita dall'app, mezz'ora di gioco).
3. `raggiungi.py GIOCO [palazzi]`: mappa dei passi possibili, dice se nuclei e pezzi si raggiungono. Con `SENZA=1` ignora gli ascensori.
4. `viste.py GIOCO CARTELLA [viste|altre|tutte]`: fotografie sempre uguali. `DPR=2` nitidezza dell'iPad, `MEDIA=1` grafica media, `TEMPI=1` tempi, `ZOOM=x,y,campo` ingrandisce un punto della foto (per esempio `ZOOM=230,190,12`). `caso0` fino a `caso23` sono posti a caso della mappa. Stampa chiamate di disegno e triangoli.
5. `affianca.py PRIMA DOPO USCITA`, `foglio.py CARTELLA USCITA [nomi]`, `consegna.py PRIMA DOPO USCITA vista=Titolo`: confronti e provini.
6. `seq.py`: fotogrammi in movimento. `stabile.py`: cerca sfarfallii con la telecamera ferma. `ombre.py`: rifare le carte delle ombre non deve cambiare l'immagine. `schermi.py`: titolo, gioco e pausa su iPad e telefono. `falde.py`: cappotto. `armi.py`: armeria.
7. `chiedi.py GIOCO "()=>..."`: apre il gioco fermo ed esegue una funzione. `impronta.js`: impronta di tutte le forme, per dimostrare che un taglio non cambia il mondo. `raccolta.js`: cammina contro ogni oggetto. `pesi.js`: cerca il posto più pesante del mondo, a regime e nei fotogrammi in cui si rifanno le ombre (limite 1.200.000 triangoli e 900 chiamate).
8. `morti.js GIOCO`: nomi mai usati. `eslint.config.js`, `prettier.json`: controllo e formato del codice.

I percorsi dentro gli script puntano a `/home/claude/strumenti`: copiare la cartella lì, oppure cambiarli.
