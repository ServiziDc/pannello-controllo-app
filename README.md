# Controllo App - Gama Service

v1.0.0

Pannello per accendere e spegnere le app Gama senza toccare GitHub.
Lo stato vive su Firestore (progetto `gama-service`, collezione `app_stato`):
tu sposti un interruttore, l'app si blocca per tutti entro un minuto.

Pannello online: https://servizidc.github.io/pannello-controllo-app/

---

## Installazione, una volta sola

### 1. Pubblica questa cartella

Crea su GitHub il repo `ServiziDc/pannello-controllo-app`, metti dentro questi
file e lancia `PUBBLICA-SU-GITHUB.bat`. Poi attiva GitHub Pages (Settings >
Pages > branch `main`, cartella `/`).

Aggiungi anche le due icone `icon-192.png` e `icon-512.png`: puoi copiarle da
un'altra app, servono solo per l'icona sul telefono.

### 2. Aggiungi le regole Firestore

Nella console Firebase del progetto `gama-service`, in Firestore > Regole,
incolla il blocco che trovi in `firestore.rules` **dentro** le regole che ci
sono gia', senza cancellare le altre. Poi "Pubblica".

La lettura e' libera di proposito: ogni app deve poter sapere se e' accesa
prima ancora che qualcuno faccia login. L'unico dato pubblico e' acceso/spento
e il testo dell'avviso.

### 3. Metti il controllo dentro ogni app

In ogni app, nel file `index.html`, come **primo** script dentro `<head>`:

```html
<script src="https://servizidc.github.io/pannello-controllo-app/blocco-app.js?v=1"
        data-app="promemoria"></script>
```

Cambia solo `data-app` con l'id dell'app. Gli id sono questi:

| App | data-app |
|---|---|
| Paw Fornitori | `paw-fornitori` |
| Scadenziario Clienti | `paw-clienti` |
| Sicurezza Clienti | `sicurezza-clienti` |
| Gestione Ore | `gestione-ore` |
| Presenze Gama | `presenze-gama` |
| Planning Operai | `planning-operai` |
| Riepilogo Stipendi | `riepilogo-stipendi` |
| Operai e Corsi | `operai-corsi` |
| Appuntamenti Operaio | `appuntamenti-operaio` |
| Gestionale Cantiere | `gestionale-cantiere` |
| Fatture Cantieri | `fatture-cantieri` |
| Consuntivi Excel | `consuntivi-excel` |
| Archivio Word | `archivio-word` |
| Telecom Dussmann | `telecom-dussmann` |
| Dati Aziendali | `dati-aziendali` |
| Dati Bancari Gabriele | `dati-bancari` |
| Note Gama Service | `note-gama` |
| Promemoria | `promemoria` |
| Gama Launcher | `gama-launcher` |
| Launcher Gabriele | `launcher-gabriele` |

Dopo aver aggiunto lo script a un'app, ricordati di alzare la versione della
cache nel suo `sw.js`, altrimenti il telefono continua a usare la copia vecchia.

Per le app con piu' pagine (per esempio Gestione Ore: `admin.html`,
`operaio.html`, `carburante.html`) lo script va messo in ognuna.

### 4. Aggiungi l'icona al Gama Launcher

Nel launcher aggiungi https://servizidc.github.io/pannello-controllo-app/
cosi' lo hai sempre sottomano.

---

## Come si usa

- **Interruttore su una riga**: spegne o accende quella singola app.
- **Spegni gruppo**: spegne tutto un blocco in un colpo, per esempio tutte le PAW.
- **Spegni tutte**: blocca ogni app Gama.
- **Messaggio di blocco**: il testo che legge chi apre un'app spenta, per esempio
  "Manutenzione in corso, riprova dopo le 15". Vale per tutte.

Chi ha l'app gia' aperta viene bloccato entro un minuto, senza dover ricaricare.
Allo stesso modo, quando riaccendi, l'app si sblocca da sola.

## Cose da sapere

- **Se manca la rete l'app resta aperta.** E' una scelta: meglio un'app accesa
  per sbaglio che tutti gli operai bloccati per un problema di collegamento.
- **Il blocco non e' una protezione dei dati.** Serve a tenere fuori gli operai
  durante una manutenzione, non a fermare qualcuno che sa aprire la console del
  browser. La sicurezza vera resta nelle regole Firestore di ogni app.
- **Un'app senza il suo documento in `app_stato` e' considerata accesa.** Non devi
  creare niente a mano: il documento nasce la prima volta che tocchi il suo
  interruttore.
- **Accesso al pannello**: account `amministrazione@gama-service.com`, lo stesso
  delle altre app. Le regole Firestore lasciano scrivere solo a quella email.
