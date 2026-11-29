# Guida all’esperienza

[Indice del progetto](../README.md) · [Dossier di progetto](DOCUMENTAZIONE_PROGETTO.md) · [Copy ufficiale](LA_VEGLIA_DI_GOTHAM_COPY_SITO.md)

## Accesso e comandi

Apri il sito in un browser desktop con mouse o tastiera. Smartphone, tablet e dispositivi con puntatore primario touch ricevono l’avviso **Apri il sito da computer** sopra una vista statica. Su desktop una finestra stretta può comunque mostrare il sito completo.

| Comando | Uso |
| --- | --- |
| Mouse | Nella missione, sposta il puntatore verso i bordi per ruotare la visuale. Cerca una carta nella scena e selezionala per aprire l’enigma. |
| Frecce | Nella missione orientano la camera con il focus sulla scena. Nel checkout **←** torna alla tappa precedente e **→** avanza quando il focus è fuori dai campi. |
| Tab e Maiusc + Tab | Spostano il focus. Durante la missione puoi raggiungere gli indizi e orientare la camera verso la carta con la tastiera. |
| Invio o Spazio | Attiva il controllo a fuoco. Nel checkout **Spazio** avanza quando il focus è sul titolo della tappa. |
| Esc | Chiude la carta di un enigma aperto. Nelle tre stanze della missione apre o chiude la pausa se l’evento non è già gestito dalla carta. |
| Rotella, trackpad o scorrimento da tastiera | Percorrono avanti o indietro lo showreel. |
| Pulsante audio | Attiva o silenzia musica ed effetti. L’audio può richiedere una prima interazione perché il browser ne consenta la riproduzione. |
| Loghi Sideshow e Batman | Riportano alla home e azzerano la missione corrente. Il collegamento è raggiungibile anche da tastiera. |

Il pulsante Pausa/Riprendi è disponibile nelle tre stanze della missione. Nei due passaggi scegli **Vai alla prossima area** per saltare il filmato. Con movimento ridotto i passaggi avanzano direttamente.

## Dalla carta del Joker alla statua

1. In home scegli **Entra nella Batcaverna**. Seleziona **Gira la carta** per rivelare il messaggio sul retro e premi **Accetta la sfida**.
2. Leggi le quattro schede del tutorial e poi premi **Inizia la missione**.
3. Cerca due carte al Batcomputer, una in Armeria e due al Batmobile. Seleziona una carta per leggere l’enigma al centro. Puoi riprovare dopo una risposta errata. Una risposta corretta fa arrivare la carta alla barra **INDIZI RACCOLTI**. Gli aiuti del Joker indicano la carta da cercare se la ricerca si prolunga.
4. Il timer parte da `01.00`. Il caricamento, la pausa manuale e i due filmati di passaggio sospendono il conto alla rovescia, che continua durante la conferma e il volo delle carte.
5. Quando atterra la quinta carta, le risate del Joker si interrompono e **Missione compiuta** mostra il **Tempo impiegato**. **Scopri la statua** avvia il reveal della statua. Se il timer raggiunge `00.00` prima dell’atterraggio, **Riprova la missione** riporta alla schermata iniziale.

Il reveal dura otto secondi. Lo scroll e il preordine si sbloccano alla fine del filmato, quando il primo fotogramma dello showreel è pronto. Per aprire direttamente lo showreel, usa `/#statua`.

## Showreel

Lo scroll pilota una sequenza di immagini. La superficie resta centrata a schermo intero dietro la navbar trasparente, mantenendo la stessa geometria fino al finale. Per riempire la finestra, la sequenza può essere ritagliata ai bordi. Le card si alternano a destra, sinistra e destra. Fino a 760 px si allineano in basso al centro.

| Contenuto | Entrata | Piena visibilità | Uscita |
| --- | --- | --- | --- |
| Presenza leggendaria | 3–7% | 7–24% | 24–29% |
| Materiali d’élite | 34–38% | 38–54% | 54–59% |
| Scultura di precisione | 65–69% | 69–84% | 84–89% |
| L’eredità è tua | 93–97% | 97–100% | — |

Le percentuali si riferiscono alla corsa di scroll dello showreel. Le dissolvenze si invertono risalendo e tra una card e l’altra si vede la sequenza. Ogni card assume una posa 3D fissa al passaggio del puntatore. **Ordina la statua** è disponibile nella navbar dello showreel. Nel finale **Preordina il cavaliere** diventa attivo quando il media è pronto e la dissolvenza è completa. Con movimento ridotto **Scopri la statua** avvia comunque il reveal, poi mostra il fotogramma finale statico. I testi delle tre card sono accessibili al lettore di schermo anche nella versione statica.

## Checkout dimostrativo

Da **Ordina la statua** o `/#checkout` si accede ai quattro passaggi dell’ordine dimostrativo. Usa i pulsanti a schermo oppure **←** e **→** per cambiare tappa quando il focus è fuori dai campi. **Spazio** avanza dal titolo della tappa.

1. **Dati personali** mostra esempi di telefono, nome, email, data di nascita e password come segnaposto dei campi compilabili.
2. **Dati di spedizione** propone regione, provincia, città, CAP e indirizzo di esempio nei segnaposto.
3. **Metodo di pagamento** propone **PayPal** come prima scelta. **Carta di credito o debito** mostra i campi intestatario, numero, scadenza e CVV. Password e CVV digitati sono mascherati.
4. In **Riepilogo** verifica il totale di **12.900 €**, con trasporto incluso, e premi **Conferma l’ordine**.

I campi sono facoltativi. I dati digitati e il metodo di pagamento rimangono nello stato della schermata durante il checkout e vengono persi lasciandola. Il browser simula l’elaborazione per quattro secondi e conserva quantità e totale nell’ordine demo. La conferma non invia un ordine né elabora un pagamento. La pagina `/#conferma` mostra il numero di esempio `ord-bw-4019`, una statua e la consegna **Da concordare**. Se apri o ricarichi `/#conferma` senza un ordine in memoria, torni allo showreel. **Torna alla home** chiude il percorso.

## Recupero

Se la missione non può inizializzare il rendering 3D, prova **Riprova** o passa alla presentazione della statua dal messaggio di recupero. Per il reveal, **Riproduci il reveal** riprende da un blocco dell’autoplay e **Riprova** ricarica il filmato in caso di errore. Se la prima immagine dello showreel rimane in attesa, dopo otto secondi compare **Riprova**. Durante il passaggio dal reveal allo showreel, l’ultimo fotogramma del video resta visibile in attesa dell’immagine. Da una pagina inesistente, **Torna alla home** riporta a `/`.
