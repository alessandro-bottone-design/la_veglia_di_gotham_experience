# Verifica del Design System · 29 novembre 2026

Confronto tra le 21 sezioni richieste e i componenti React in uso. Le misure indicate si riferiscono al componente Figma o alla verifica desktop del sito. [Design System Figma](https://www.figma.com/design/HNqMZbAGUnygNJu9kVJzOc/la_veglia_di_gotham_experience_design_system?node-id=0-1)

| Sezione Figma | Riferimenti verificati | Esito nel sito |
| --- | --- | --- |
| Colori primitivi `395:14601` | Campioni `395:14651` | I quattro valori CSS coincidono con `#FFD700`, `#A64DFF`, `#010013` e `#FAF9F6`. La fixture li mostra a 70 × 70 px. |
| Tipografia `395:14600` | Set `1:167` | La fixture verifica tutte le combinazioni delle due famiglie, dei due pesi e delle sei coppie corpo/interlinea. Le varianti condividono i ruoli CSS in uso sul sito. |
| Pulsanti testuali `395:14726` | Set `239:3234` | Confermate le tre altezze 35, 31 e 28 px e i due toni. La fixture verifica anche gli stati premuto, al passaggio del mouse e disabilitato per ogni combinazione. Lo stato disabilitato ha precedenza. |
| Set di icone `395:14680` | Set `22:265` | Le sei risorse locali corrispondono agli export. Le cinque icone quadrate occupano 30 × 30 px e l’icona audio disattivato 30 × 29 px. |
| Pulsanti icona `395:14694` | Set `11:314` | Confermato il controllo da 40 × 40 px. Aggiunta la variante premuta con bagliore, verificata in entrambi i toni con gli altri stati. |
| Timer `395:14730` | Set `239:3081` | Etichette in grassetto e spaziatura interna del riferimento nei browser che supportano `text-box-trim`. Verificate le quattro varianti e le larghezze di 313 e 207 px. |
| Navbar `395:14936` | Barra `395:14599`, loghi `264:1678`, avanzamento `395:14486` | Loghi senza bagliore come nel componente. Etichetta e contatore degli indizi in grassetto. Confermati overlay trasparente, barra di progresso 96 × 12 px e controlli visibili per fase. |
| Cursore `395:14842` | Set `478:1201` | Importati i quattro SVG Figma da 167 × 148 px e applicata la geometria di 59 × 40 px della sagoma. La fixture mostra le quattro versioni. Il puntatore interattivo usa la primaria. |
| Home `395:14861` | Blocco `239:3262`, titolo `239:3258`, istanza `402:2773` | Padding desktop del titolo di 20 px e distanza dal pulsante di 110 px. Verificati l’ancoraggio a destra, il key visual viola e l’adattamento della finestra stretta. |
| Storytelling `395:15070` | Fronte `389:10413`, retro `389:10412` | Bagliore viola sul fronte e retro composto dai tre ritagli dell’illustrazione. I master locali coincidono con gli export. Inset del monologo allineato al componente. |
| Tutorial `395:14910` | Set `389:8587` | Corpo Poppins 16/24 e padding dei blocchi allineati. Le tre varianti di navigazione sono usate nelle quattro tappe del sito. |
| Carte indizio `395:14849` | Set `241:3426`, risposte `239:3359`, feedback `14:108` | Spaziatura delle risposte di 15 px e bagliore giallo per la risposta corretta. Confermati dimensioni 300 × 426 px e stati delle risposte. |
| Pausa `395:14708` | Titolo `239:3266` | Applicato l’inset di 20 px al titolo viola. Il rientro del focus è verificato nel flusso della missione. |
| Vittoria e sconfitta `395:14864` | Set `302:1253`, titoli `236:2540` | Titoli giallo e viola con scala desktop 80/88. La composizione della missione include il timer già previsto per il relativo esito. |
| Salta transizione `395:14722` | Card `405:3222` | Applicato l’inset del controllo, con adattamento orizzontale nelle finestre strette. Il sito presenta il comando «Vai alla prossima area». |
| Showreel `395:14838` | Card `241:3517`, finale `357:3535` | Distanza fra titolo e descrizione della card a 60 px su desktop e scala 80/88 per il titolo finale. Restano gli adattamenti del pannello in base alla finestra e al contenuto. |
| Checkout `395:15069` | Card `395:14438`, campo `246:3963`, stati ausiliari `245:3948`, selettore `235:1590` | Le dimensioni di riferimento delle tre card coincidono. Aggiunti i testi di supporto giallo e viola in 12/16 grassetto con bagliore. Il controllo nativo di pagamento riprende l’indicatore da 25 px e viene verificato anche disabilitato. |
| Conferma `395:14652` | Card `243:3817` | Confermati raggio 25 px, contorno di 6 px, altezza minima 878 px e tipografia di etichette e dettagli. La griglia del sito accoglie i cinque dettagli ufficiali e il pulsante di ritorno. |
| Caricamento `395:14845` | Blocco `359:3826`, vettore `338:5675` | Verificati geometria del vettore, tratto giallo di 10 px e distanza di 80 px dal titolo. Blur dell’alone allineati all’export SVG. |
| Avviso mobile `395:14876` | Card `398:15103`, montaggio `402:2762` | Inset da 20 px per titolo e corpo. Card e loghi sono visibili sopra la prospettiva statica. |
| Errore 404 `395:14888` | Card `389:10393`, montaggio `401:976` | Confermati contorno viola di 3 px, raggio di 20 px e pulsante secondario. L’overlay rende visibili pannello e testo sopra la Batcaverna anche all’ingresso diretto. |

### Anteprima e verifica

- [Sito locale](http://127.0.0.1:3000/) e [fixture del Design System](http://127.0.0.1:3000/tests/fixtures/ds.html).
- `npm run check`, `npm run build:ds-fixture` e `npm run test:e2e` verificano rispettivamente build e controlli statici, build della fixture e regressioni su Chromium, Firefox e WebKit.
