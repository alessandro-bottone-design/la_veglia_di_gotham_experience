# Sviluppo e manutenzione

[Indice del progetto](../README.md) · [Guida all’esperienza](ESPERIENZA.md) · [Procedura di rilascio](PUBBLICAZIONE.md) · [Audit Design System](AUDIT_DESIGN_SYSTEM.md)

## Mappa del repository

| Percorso | Contenuto |
| --- | --- |
| [`src/main.tsx`](../src/main.tsx), [`src/App.tsx`](../src/App.tsx) | Ingresso React, pagina 404, compatibilità desktop, composizione e navigazione dell’esperienza. |
| [`src/features/`](../src/features) | Schermate per introduzione, missione, showreel, checkout e 404. |
| [`src/components/`](../src/components) | Elementi condivisi di layout e interfaccia, inclusi navbar, fondale della Batcaverna e componenti del Design System. |
| [`src/lib/`](../src/lib), [`src/hooks/`](../src/hooks) | Macchina a stati, audio, dati del prodotto e compatibilità del dispositivo. Il timer vive con la [missione](../src/features/mission/useMissionTimer.ts). |
| [`src/index.css`](../src/index.css), [`src/styles/`](../src/styles) | Ingresso CSS condiviso tra sito e fixture, con token, componenti, layout e stili delle schermate in fogli separati. |
| [`public/assets/`](../public/assets) | Media statici serviti agli URL `/assets/…`. |
| [`tests/`](../tests) | Test unitari, test Playwright e fixture del Design System. |
| [`scripts/`](../scripts) | Avvio della build locale su macOS e manutenzione dei fotogrammi statici delle panoramiche. |
| [`docs/`](.) | Guide, dossier, copy ufficiale, audit e inventario degli asset Figma. |
| [`.github/workflows/`](../.github/workflows), [`vercel.json`](../vercel.json) | Verifiche GitHub Actions e impostazioni di build e rilascio. |

`node_modules/`, `dist/`, `artifacts/`, `playwright-report/` e `test-results/` sono directory generate. Git esclude la configurazione locale `.vercel/` e i file `.env*`, con l’eccezione prevista per un eventuale `.env.example`. Il prototipo si avvia con le dipendenze del repository e gli asset pubblici.

## Architettura

- **Navigazione**. React e TypeScript gestiscono l’esperienza nel browser. Il [reducer](../src/lib/experience.ts) governa il passaggio da home a introduzione, tutorial, tre aree della missione, esito, showreel e checkout. Le destinazioni dirette sono `/`, `/#statua` e `/#checkout`. `/#conferma` richiede un ordine in memoria e altrimenti riporta a `/#statua`. [`404.html`](../404.html) è un ingresso separato della build Vite per gli URL inesistenti.
- **Scena 3D**. Three.js proietta le panoramiche all’interno di una sfera, con una camera prospettica. Il fondale decorativo usa un’inquadratura fissa e la missione usa React Three Fiber per la camera interattiva e le carte nello spazio. La navbar trasparente è sovrapposta alla scena. Le [regole di rendering](../AGENTS.md) valgono anche quando si modifica un fallback.
- **Media della missione**. I JPG equirettangolari di `textures/` mostrano subito la scena nella sfera. I video H.264 a 25 fps subentrano quando partono. Con movimento ridotto o riproduzione indisponibile resta la texture JPG. Il canvas aggiorna la proiezione durante movimento della camera, riproduzione del video o ridimensionamento. `BatCaverna_BatcomputerPerspective.jpg` è il fondale dell’avviso touch e dell’interfaccia senza WebGL. Se il rendering della missione non si avvia, il timer resta sospeso e il sito offre **Riprova** e **Scopri la statua**.
- **Reveal e showreel**. [`StatueReveal.tsx`](../src/features/showreel/StatueReveal.tsx) riproduce gli otto secondi dei fotogrammi `0001–0200` dopo la vittoria. [`scrollSequence.ts`](../src/features/showreel/scrollSequence.ts) disegna in ordine `0201–1000` in un canvas 2D con ritaglio centrato durante lo scroll. Il caricatore limita le richieste concorrenti a sei e conserva fino a 48 immagini. [`ShowreelScreen.tsx`](../src/features/showreel/ShowreelScreen.tsx) mantiene visibile il video finché termina e il canvas ha disegnato `0201`. Con movimento ridotto attende l’immagine statica `1000`. L’accesso diretto a `/#statua` apre la sequenza e può usare il fotogramma disponibile più vicino se manca quello richiesto.
- **Missione**. Il timer misura un minuto effettivo e si ferma durante caricamenti, pausa manuale e transizioni. Conta la raccolta delle carte fino all’atterraggio della quinta. Gli aiuti del Joker seguono soglie di 20, 30 e 40 secondi di ricerca della carta. La ricerca si sospende mentre un enigma è aperto o la missione è in pausa. La scena e il contenuto degli enigmi sono definiti in [`GamificationScreen.tsx`](../src/features/mission/GamificationScreen.tsx). [Timer](../src/features/mission/useMissionTimer.ts) · [Aiuti del Joker](../src/features/mission/useJokerHint.ts)
- **Audio**. [`audioManager.ts`](../src/lib/audioManager.ts) gestisce musica, effetti e risate spazializzate. Il [gestore della missione](../src/features/mission/JokerAudioManager.tsx) programma le risate durante le aree attive e le interrompe in pausa o in modalità silenziosa. Alla raccolta della quinta carta `stopLaughs()` arresta le risate attive e quelle ancora in caricamento. La musica e gli altri effetti seguono i controlli audio dell’esperienza.
- **Checkout**. I campi facoltativi usano segnaposto al 30% e valori digitati al 100%. Lo stato della schermata conserva i valori e il metodo di pagamento mentre si passa tra le tappe. Il checkout simula quattro secondi di elaborazione, previene invii ripetuti e annulla l’attesa quando si lascia la pagina. L’ordine in memoria contiene quantità e totale. Il flusso d’ordine avviene interamente nel browser. [`statue.ts`](../src/lib/statue.ts) fornisce prezzo, nome del prodotto e formattazione per riepilogo e conferma. Vercel Analytics è montato nell’ingresso React per il tracciamento del sito. [Ingresso React](../src/main.tsx) · [Checkout](../src/features/checkout/CheckoutScreen.tsx) · [Conferma](../src/features/checkout/ThankYouScreen.tsx)

### Asset e stili

| Directory sotto `public/assets/` | Contenuto e uso |
| --- | --- |
| `textures/` | Copertina `key-visual-viola.jpg` della home e media per Batcomputer, Armeria e Batmobile. Le sorgenti a 360° sono equirettangolari e richiedono proiezione sferica. |
| `videos/` | Due video di passaggio della missione e reveal della statua in MP4 e WebM con poster. |
| `showreel/` | Ottocento WebP della statua, da `0201.webp` a `1000.webp`. Il fotogramma finale è anche il poster per movimento ridotto. |
| `audio/` | Sigla e risata del Joker, usate dal gestore Web Audio per musica e feedback. |
| `ds/` e `fonts/` | Loghi, icone, carte, indicatori e font locali del Design System. |

L’ingresso CSS mantiene l’ordine della cascata. I token e il reset sono in `base.css`, i componenti condivisi in `design-system.css` e le regole di ogni schermata nel foglio corrispondente. I testi in Space Grotesk si presentano in maiuscolo tramite CSS. `responsive.css` raccoglie gli adattamenti trasversali. Gli attributi `data-figma-node` collegano il codice a un riferimento Figma. [Verifica delle 21 sezioni](figma/verifica-design-system.md) · [Audit storico](AUDIT_DESIGN_SYSTEM.md) · [Inventario degli asset esportati](figma/assets.json)

Per aggiornare il testo di una schermata usa il copy ufficiale per messaggi, metadati e nomi accessibili. La mappa del copy indica dove intervenire e quali contenuti sono composti a runtime. [Copy ufficiale](LA_VEGLIA_DI_GOTHAM_COPY_SITO.md) · [Mappa del copy](TESTI_SITO.md)

## Comandi e verifiche

GitHub Actions usa Node.js 24 e Playwright su Chromium, Firefox e WebKit. Per ripetere le verifiche da un checkout pulito, esegui questi comandi dalla radice del repository.

```sh
npm ci
npm run check
npm run build:ds-fixture
npx playwright install
npm run test:e2e
```

| Comando | Uso |
| --- | --- |
| `npm run dev` | Sviluppo su `http://127.0.0.1:3000`. |
| `npm run check` | TypeScript, ESLint, test unitari e build Vite. |
| `npm run build` e `npm run preview` | Build in `dist/` e anteprima HTTP su `http://127.0.0.1:4173`. |
| `npm run build:ds-fixture` | Build della pagina isolata per i test dei componenti in `artifacts/fixtures/ds/`. |
| `npx playwright install` | Installa i browser della versione Playwright fissata nel lockfile. In CI l’installazione include le dipendenze di sistema. |
| `npm run test:e2e` | Test di flusso e componenti. Esegui prima build del sito e della fixture. |
| `npm run test:e2e -- --project=chromium` | Esegue un solo motore per una verifica mirata. |

I test unitari coprono le transizioni di stato e i dati di prodotto. Playwright verifica i flussi desktop, il fallback touch, media mancanti o bloccati, recupero senza WebGL, audio, tastiera, movimento ridotto e accessibilità con axe su schermate selezionate. [Suite browser](../tests/browser)

Playwright avvia i server delle build sulle porte 4173 e 4300. Per puntare a un sito già disponibile, imposta `BASE_URL` con l’origine HTTP desiderata. La fixture resta in locale sulla porta 4300. Trovi i report in `artifacts/playwright-report/` e le evidenze dei fallimenti in `artifacts/test-results/`. GitHub Actions allega i rispettivi artefatti al workflow. [Configurazione Playwright](../playwright.config.ts) · [Workflow CI](../.github/workflows/quality.yml)

### Diagnostica rapida

- Se **la build aperta da Finder resta vuota**, avviala via HTTP con `npm run preview` o con il launcher macOS. [Strumenti di manutenzione](../scripts/README.md)
- Per un **percorso di sviluppo con `:` nel nome**, la configurazione rilassa il controllo del filesystem di Vite per quella copia locale. Il server di sviluppo è accessibile su `127.0.0.1`.
- Se **la missione non carica**, prova un browser desktop con WebGL 2 e accelerazione grafica. Controlla nel pannello Network che video e JPG della scena rispondano. Il caricamento e l’errore sospendono il timer.
- Se **lo showreel non parte**, verifica le richieste per `/assets/showreel/0201.webp` e i fotogrammi vicini. Con movimento ridotto controlla `/assets/showreel/1000.webp`. Se il primo fotogramma rimane in attesa oltre otto secondi, **Riprova** avvia nuove richieste. Verifica anche il salto a fine sequenza e il ritorno all’inizio.
- Se **i test non trovano la fixture**, esegui `npm run build:ds-fixture`. Controlla che le porte 4173 e 4300 siano libere e che i browser Playwright siano installati.
- Per **aggiornare i JPG**, `node scripts/extract-frame.mjs` rigenera le tre texture statiche e la vista prospettica del Batcomputer. Usa FFmpeg con il filtro `v360` e verifica la proiezione in gioco. [Strumenti di manutenzione](../scripts/README.md)
