# Tre Cieli

Skin e script del forum **Tre Cieli** (acotarproject.forumfree.it), un GDR play by forum
nel Maasverse, con storia e personaggi originali. I tre mondi: **Ataraxia** (Prythian e le Sette Corti),
**Midgard** (Lunathion) e **Iphraxia** (Erilea e i suoi regni).

## File

| File | Cosa contiene | Dove viene caricato |
|---|---|---|
| `tc-boot.js` | Avvio: dati salvati, tema Notte/Giorno, ingresso riservato agli utenti registrati | Riquadro "in cima", per primo |
| `tc.css` | Tutta la grafica del forum (Notte e Giorno) | Riquadro "in cima", su tutte le pagine |
| `tc.js` | Tutti gli script (vedi sotto) | Riquadro "in cima", su tutte le pagine |
| `tc-home.css` | Grafica della homepage: arrivo con i tre archi e cruscotto (il velo, aggiornamenti, ultime attivita', guida, staff) | Riquadro "homepage" |
| `forumfree/` | Il codice da incollare nei riquadri di ForumFree e in "Colori e stili" | — |

`forumfree/colori-e-stili.css` e' una base di emergenza: vale solo se i file di GitHub
non arrivano e nelle pagine di errore, dove ForumFree non carica i riquadri HTML.

## Cosa fanno gli script

- **Barra in alto**: marchio, guide, Tocca a te, calendario delle giocate, utenti, ricerca
  (Ctrl K), il tuo account, tema Notte/Giorno; i menu si aprono in una finestra ad arco.
- **Il mio personaggio** (pannello a sinistra): ritratto, mondo, razza, corte o regno,
  dono e temperamento letti dalla scheda approvata.
- **Scorciatoie** (a destra): salti ai gruppi della homepage e pannello con tutti i
  personaggi dei tre cieli.
- **Homepage**: schede delle sezioni con foto, ultime attivita' con tagboard, registro dei
  mondi (visti di recente, ultimo personaggio, personaggi per mondo, gruppi), alleanze.
- **Sezioni**: testata ad arco con foto e titolo gotico, elenco delle discussioni.
- **Discussioni**: intestazione con il mondo, scheda del personaggio accanto a ogni post,
  testo di gioco come una pagina di romanzo, riepilogo della giocata, turni (Tocca a te),
  risposta veloce con "Scrivi come".
- **Schede**: lettura della scheda dai campi (Nome, Ritratto, Mondo, Corte o regno, Razza,
  Casata, Luogo di nascita, Eta', Dono, Temperamento, Citazione, Volto, Interpretato da) e
  dalle parti Aspetto, Carattere, Storia, Moodboard, Doni e poteri, Legami.
  Il sistema di gioco (statistiche) si aggiunge in una versione successiva.
- **Profilo, lista utenti, Messenger, utenti collegati**: rifatti nello stile del forum.

I mondi stanno in `tc.js`, nel blocco `VILL` (nome, colore, sezione di riferimento) e le
sezioni in `WG_CONFIG.sections` (colore, foto, citazione).

## Aggiornare

I file arrivano al forum tramite jsDelivr, sempre con una versione fissa
(per esempio `@v4` nell'indirizzo, cioe' la release "v4").
Una modifica qui diventa visibile sul forum solo quando si pubblica una nuova
release e si aggiorna quel numero nei riquadri "in cima" e "homepage" di ForumFree.

## Regole

- Solo codice: niente immagini o file pesanti in questo progetto.
- Niente password, chiavi o dati privati: il progetto e' pubblico.
- Le pubblicita' e i crediti di ForumFree non vengono toccati.
- Grafiche originali: i forum di riferimento sono solo ispirazione.
- Foto in bianco e nero da Unsplash (licenza Unsplash), caricate dal loro sito.

## Versioni

- **v1**: prima versione. Notte in nero fumo con lilla e rosa spina, Giorno in carta
  chiara; titoli in gotico; arrivo in homepage con tre archi; schede dei luoghi con foto.
- **v2**: titoli in UnifrakturMaguntia; ornamento a filigrana sopra i nomi dei gruppi.
- **v3**: motore completo del forum: barra in alto con menu ad arco, Tocca a te e
  calendario, pannello del personaggio, scorciatoie e pannello dei personaggi, ricerca,
  homepage con registro dei mondi e alleanze, testate delle sezioni, discussioni con
  scheda accanto ai post e testo di gioco come un romanzo, profilo, lista utenti e
  Messenger. Gruppi della homepage sotto una cupola con foto, filigrana e titolo gotico;
  ritratti ad arco con stelline; Notte e Giorno.
- **v4**: i mondi diventano Ataraxia, Midgard e Iphraxia (Prythian ed Erilea restano le terre
  dentro i mondi); archi in homepage con Midgard al centro; cruscotto compatto (il velo,
  aggiornamenti, ultime attivita', guida, staff con i ritratti, collegamenti rapidi); i gruppi di
  sezioni sotto una cupola senza foto, con filigrana e titolo gotico; ogni sezione ha di nuovo
  il suo colore, sottovoce; il fondatore compare come Amministrazione.
