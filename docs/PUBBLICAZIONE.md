# Pubblicazione su GitHub e Vercel

[Indice del progetto](../README.md) · [Sviluppo e manutenzione](SVILUPPO.md)

Il rilascio parte dal commit integrato su GitHub e termina con la promozione sul dominio esistente. La configurazione disattiva i deploy Git automatici da `main`. [Repository](https://github.com/alessandro-bottone-design/la_veglia_di_gotham_experience) · [Dashboard Vercel](https://vercel.com/abd-esign1/la_veglia_di_gotham_experience) · [Configurazione del progetto](../vercel.json)

## 1. Pull request e merge su GitHub

1. Crea un branch da `main` e apri una PR. Includi codice, test, documentazione e asset web necessari. Tieni nel progetto locale i master di produzione, le credenziali e i file generati.
2. Esegui `npm run check`, `npm run build:ds-fixture` e `npm run test:e2e`. Attendi il completamento dei tre job Chromium, Firefox e WebKit sulla PR. [Workflow Quality and browser regression](../.github/workflows/quality.yml)
3. Integra la PR dopo la revisione e i controlli verdi. Registra lo SHA completo risultante dal merge e attendi la CI su quel commit.

## 2. Build candidata su Vercel

Apri un checkout pulito dello SHA integrato. Conferma che `git rev-parse HEAD` restituisca lo SHA del merge e che `git status --short` sia vuoto. In Vercel individua il deployment a cui è assegnato il dominio pubblico e annota il relativo ID per il ripristino.

Collega la copia al progetto Vercel esistente del team `abd-esign1`. La build installa con `npm ci`, esegue `npm run build` e serve `dist/`. [Collegamento Vercel CLI](https://vercel.com/docs/cli/link#project) · [Configurazione di build](../vercel.json)

```sh
vercel link --yes --project la_veglia_di_gotham_experience --scope abd-esign1
```

Al primo collegamento la CLI può aggiungere una voce a `.gitignore` e creare `.env.local`. Controlla `git diff -- .gitignore`. Se mostra solo una voce generata dal collegamento, ripristina il file con `git restore -- .gitignore`. Git e Vercel escludono `.env.local`. Conferma che `git status --short` sia vuoto prima del deploy.

```sh
vercel deploy --prod --skip-domain --meta "releaseCommit=$(git rev-parse HEAD)"
```

La candidata usa l’ambiente Production e ha un URL proprio. Il dominio pubblico resta sul deployment precedente fino alla promozione. Attendi lo stato `Ready` e registra l’ID o l’URL della candidata. Confronta il commit del deployment con lo SHA del merge. Se il deployment da CLI non mostra un commit Git, verifica il metadato `releaseCommit`. [Deploy Vercel e metadati](https://vercel.com/docs/cli/deploy#meta) · [Ispezione del deployment](https://vercel.com/docs/cli/inspect)

## 3. Verifiche e promozione

Verifica questi scenari sull’URL della candidata.

- La home restituisce HTTP `200`. **Entra nella Batcaverna** porta alla carta del Joker. Da lì raggiungi il tutorial e avvia la missione.
- Una pagina sconosciuta restituisce HTTP `404` e mostra **Torna alla home**.
- I JPG e i video delle tre aree, i due filmati di passaggio e alcuni WebP dello showreel si caricano. Il Batcomputer mantiene la prospettiva sferica e la navbar rimane trasparente. In missione verifica il timer, gli indizi, i passaggi e l’esito.
- `/#statua` mostra la sequenza a schermo intero. Le card seguono lo scroll e **Ordina la statua** apre `/#checkout`.
- Il checkout mostra i dati demo come segnaposto di campi facoltativi, PayPal preselezionato, l’alternativa carta e **12.900 €** con trasporto incluso. **Conferma l’ordine** apre `/#conferma` anche con i campi vuoti. Lo stesso indirizzo in una sessione nuova riconduce allo showreel.
- Su touch appare l’avviso con fondale statico. Con movimento ridotto i passaggi tra le aree avanzano direttamente. Dopo la vittoria **Scopri la statua** riproduce il reveal, poi compare il fotogramma finale dello showreel.

Dopo le verifiche promuovi lo stesso ID con `vercel promote <URL-o-ID-della-candidata>`. Controlla che il dominio punti al deployment promosso e ripeti sul sito pubblico apertura della home, risposta 404, caricamento dei media e conferma demo. Conserva nel resoconto il link alla PR, lo SHA, gli ID dei deployment e gli esiti. [Dominio pubblico](https://lavegliadigothamexperience.vercel.app/) · [Promozione di un deployment](https://vercel.com/docs/cli/promote)

## Ripristino

In caso di regressione bloccante dopo la promozione, usa `vercel rollback <URL-o-ID-del-deployment-precedente>` con l’ID registrato prima del rilascio. Verifica nuovamente l’assegnazione del dominio e ripeti i controlli essenziali. Correggi il codice in una PR successiva. [Rollback Vercel](https://vercel.com/docs/cli/rollback)
