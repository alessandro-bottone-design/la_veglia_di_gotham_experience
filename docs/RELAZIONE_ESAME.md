# La Veglia di Gotham Experience

**Relazione di progetto UI/UX**

Alessandro Bottone

## Il progetto

La Veglia di Gotham Experience è un prototipo web desktop che accompagna un visitatore dalla Batcaverna alla presentazione di una statua di Batman. Il percorso unisce esplorazione, enigmi e presentazione del prodotto. La conclusione propone un ordine dimostrativo con un prezzo di 12.900 € e trasporto incluso.

L’obiettivo progettuale è creare un’esperienza di presentazione coinvolgente e, allo stesso tempo, permettere al visitatore di capire dove si trova, cosa deve fare e come procedere. Il progetto è accademico e il checkout simula un ordine nel browser. [Dossier di progetto](DOCUMENTAZIONE_PROGETTO.md) · [Guida all’esperienza](ESPERIENZA.md)

## Destinatario e ipotesi

Il progetto usa **Marco, 34 anni**, come persona ipotetica. È un collezionista appassionato di DC, interessato a osservare forma e finitura di un oggetto da collezione e a trovare un riepilogo chiaro dei costi. Questa persona orienta le scelte del prototipo e rappresenta un’ipotesi progettuale. [Dossier di progetto](DOCUMENTAZIONE_PROGETTO.md)

Il timer introduce una pressione temporale nella missione. La sequenza che porta dalla sfida alla statua prova a dare valore narrativo alla scoperta, mentre gli indicatori di avanzamento mostrano quanto manca al completamento. Le tre card dello showreel portano l’attenzione sui dettagli della presentazione prima del riepilogo del prezzo. Gli effetti di queste scelte sul comportamento degli utenti sono ipotesi da verificare con ricerca e test con partecipanti.

## Il percorso utente

1. **Ingresso**. La home presenta il key visual viola della Batcaverna, il titolo e il pulsante «Entra nella Batcaverna». I loghi nella navbar riportano alla home.
2. **Racconto**. L’utente gira la carta del Joker, legge il messaggio e accetta la sfida.
3. **Tutorial**. Quattro passaggi spiegano il tempo disponibile, gli enigmi, gli indizi e l’esplorazione.
4. **Missione**. L’utente cerca cinque carte in tre aree della Batcaverna e risolve i relativi enigmi. Il timer parte da un minuto e l’interfaccia mostra il numero di indizi raccolti. Una risposta errata può essere riprovata.
5. **Esito e reveal**. Con la quinta carta raccolta compare la vittoria. «Scopri la statua» avvia un reveal di otto secondi. Se il tempo scade, la schermata di sconfitta permette di riprovare.
6. **Showreel**. Dopo il reveal, lo scroll attraversa la sequenza della statua. Tre card accompagnano la visione e il finale propone il preordine. L’indirizzo `/#statua` apre direttamente questa parte.
7. **Ordine simulato**. Il checkout presenta dati personali, spedizione, metodo di pagamento e riepilogo. I campi sono facoltativi e mantengono i valori digitati durante il passaggio tra le tappe. La conferma mostra un ordine dimostrativo. [Guida all’esperienza](ESPERIENZA.md)

Il timer si sospende durante i caricamenti, la pausa e i video tra le aree. I comandi da tastiera consentono di raggiungere gli indizi e interagire con le schermate. Il pulsante audio gestisce la riproduzione sonora. [Guida all’esperienza](ESPERIENZA.md)

## Design System

Il sistema visivo usa quattro colori primitivi condivisi da interfaccia e componenti.

| Colore | Valore | Impiego principale |
| --- | --- | --- |
| Nero | `#010013` | Fondi e superfici scure |
| Bianco | `#FAF9F6` | Testi e contorni neutri |
| Giallo | `#FFD700` | Azioni principali e feedback positivo |
| Viola | `#A64DFF` | Elementi del Joker, azioni secondarie ed errore |

Space Grotesk, visualizzato in maiuscolo, caratterizza titoli, indicatori e controlli. Poppins è impiegato nei testi descrittivi. Il sistema comprende pulsanti, icone, timer, campi, card e stati di interazione. La navbar è trasparente e resta sovrapposta alle scene. Il confronto tra le 21 sezioni Figma e i componenti web è documentato nella verifica del Design System. [Token CSS](../src/styles/base.css) · [Verifica Design System](figma/verifica-design-system.md) · [Figma](https://www.figma.com/design/HNqMZbAGUnygNJu9kVJzOc/la_veglia_di_gotham_experience_design_system?node-id=0-1)

Il segnaposto dei campi usa un’opacità del 30%, mentre il valore digitato è visualizzato al 100%. Le etichette restano visibili durante la compilazione. Feedback e indicatori accompagnano le azioni nella missione e nel checkout. [Stili del checkout](../src/styles/checkout.css)

## Realizzazione tecnica

Il sito usa React e TypeScript con Vite. La navigazione è governata da un reducer che distingue le fasi dell’esperienza, l’esito della missione e l’ordine dimostrativo. I componenti condivisi e i fogli CSS separati mantengono gli elementi del Design System riutilizzabili tra le schermate. [Stato dell’esperienza](../src/lib/experience.ts) · [Sviluppo e manutenzione](SVILUPPO.md)

La missione utilizza Three.js e React Three Fiber. I panorami equirettangolari della Batcaverna sono proiettati all’interno di una sfera osservata con una camera prospettica. Le carte sono collocate nella scena e possono essere raggiunte con mouse o tastiera. Per i dispositivi touch il sito presenta un avviso su una vista statica. In caso di problemi con WebGL, la missione offre un percorso di recupero. [Scena della missione](../src/features/mission/GamificationScreen.tsx) · [Fondale](../src/components/layout/BatcaveBackdrop.tsx)

Il reveal usa un filmato di otto secondi realizzato dai primi 200 fotogrammi della sequenza. Lo showreel usa i fotogrammi WebP dal 0201 al 1000, disegnati su un canvas in relazione allo scroll. Il passaggio attende la fine del video e la disponibilità dell’immagine successiva. Se la riproduzione o il caricamento non riescono, l’interfaccia offre controlli di ripresa o riprova. Con movimento ridotto il reveal resta previsto dopo la vittoria e la presentazione mostra il fotogramma finale statico. [Reveal](../src/features/showreel/StatueReveal.tsx) · [Sequenza a scorrimento](../src/features/showreel/scrollSequence.ts)

Il checkout è gestito nello stato della schermata. La conferma simula un’attesa di quattro secondi e l’ordine in memoria contiene quantità e totale. L’utente può completare il percorso anche lasciando vuoti i campi. [Checkout](../src/features/checkout/CheckoutScreen.tsx) · [Stato dell’esperienza](../src/lib/experience.ts)

## Verifiche e limiti

La suite del progetto include controlli TypeScript ed ESLint, test unitari sulle transizioni di stato e test Playwright per Chromium, Firefox e WebKit. I test browser coprono il percorso, i componenti, l’uso da tastiera, scenari touch, movimento ridotto, errori dei media e controlli di accessibilità con axe su schermate selezionate. Gli esiti di una specifica esecuzione vanno letti nei report relativi a quella versione. [Guida ai test](SVILUPPO.md) · [Test browser](../tests/browser)

L’esperienza completa è progettata per desktop. Il checkout è un prototipo dimostrativo e il prezzo presentato appartiene alla simulazione. Le ipotesi sulla persona e sugli effetti delle scelte di attenzione richiedono una verifica con utenti reali. I controlli automatici di accessibilità coprono gli scenari configurati nella suite e devono essere affiancati da una valutazione con persone e tecnologie assistive.

## Materiali e pubblicazione

Il repository contiene codice, media web, test e documentazione. La libreria Figma conserva i riferimenti visuali e il progetto usa asset di produzione per panorami, animazioni e presentazione della statua. La procedura di rilascio collega una versione verificata su GitHub a una candidata Vercel, controllata prima della promozione sul dominio pubblico. [Repository](https://github.com/alessandro-bottone-design/la_veglia_di_gotham_experience) · [Design System Figma](https://www.figma.com/design/HNqMZbAGUnygNJu9kVJzOc/la_veglia_di_gotham_experience_design_system?node-id=0-1) · [Procedura di rilascio](PUBBLICAZIONE.md)
