/* Tre Cieli - dati della skin (mondi, sezioni, testi d'esempio). Codice di Skylark. Tutti i diritti riservati.
   I contenuti d'esempio (stelle, legami, varchi, incrinature, notizie) si possono sostituire dal riquadro homepage di ForumFree. */
(function () {
'use strict';
const U = (id, w = 900, h) => `https://images.unsplash.com/photo-${id}?w=${w}${h ? '&h=' + h : ''}&q=62&auto=format&fit=crop`;
const CL = { ataraxia: 'cA', midgard: 'cM', iphraxia: 'cI', soglia: 'cS' };

/* i tre cieli */
const W = {
 ataraxia: { n: 'Ataraxia', land: 'Prythian, le Sette Corti e le terre mortali', tag: 'le sette corti', img: '1726711340790-ccaa3ae7e0c9',
  lo: 'Sette corti, sette stagioni del potere e un Muro che separa chi vive per sempre da chi muore. Ad Ataraxia le stelle sono così basse che sembra di poterle toccare, e c’è chi giura che rispondano.',
  sky: 'Stelle basse e luminose, aurore nelle notti di festa. Quando una cade, a Velaris qualcuno esprime un desiderio.',
  who: 'Fae Supremi, fae minori, guerrieri alati, umani oltre il Muro e i Fatti: umani rifatti immortali.',
  seek: 'Patti magici, intrighi di corte, balli sotto il solstizio e amori che le corti non perdonano.',
  secs: ['65123166', '65123167', '65123168', '65123169', '65123170', '65123171', '65123172', '65123173'] },
 midgard: { n: 'Midgard', land: 'Lunathion, la Città della Luna Crescente', tag: 'la luna crescente', img: '1558584402-61820fd81dec',
  lo: 'Una città di neon, angeli e lupi, dove la magia si paga in luce e tutto ha un prezzo. A Lunathion la luna crescente non tramonta mai del tutto, e le porte sotto la città sono sigillate. Quasi tutte.',
  sky: 'Una falce di luna sempre accesa e insegne rosse riflesse sulle nuvole basse. Quando piove, la pioggia ha il colore dei neon.',
  who: 'Fae, mutaforma, angeli, streghe, umani e ciò che a volte risale dal sottosuolo.',
  seek: 'Indagini, debiti, legioni, notti che finiscono male e amori che finiscono peggio.',
  secs: ['65123174', '65123175', '65123176', '65123177', '65123178'] },
 iphraxia: { n: 'Iphraxia', land: 'Erilea, regni di ferro, vetro e fuoco', tag: 'ferro, vetro e fuoco', img: '1579515272228-47115b24824c',
  lo: 'Regni di ferro, vetro e fuoco. Un impero che ha messo la magia in catene, un Nord che non ha mai smesso di aspettare la sua corona, e streghe che volano dove nessun re osa guardare.',
  sky: 'Fuochi di veglia sulle torri e, sopra le foreste del Nord, stelle che si tingono di verde.',
  who: 'Umani, fae, mezzosangue, streghe, assassini e re senza trono.',
  seek: 'Corone da riprendere, magia proibita, giuramenti di sangue e locande dove nessuno fa domande.',
  secs: ['65123179', '65123180', '65123181', '65123182', '65123183'] }
};

/* le sezioni del forum (gli id veri di ForumFree) */
const S = {
 '65116514': { n: 'Presentazioni', w: 'soglia', d: 'Chi c’è dietro al personaggio: presentati alla community.', img: '1500412830877-c77d92c33203', q: 'Ogni storia comincia con un nome sussurrato.' },
 '65116515': { n: 'Bacheca', w: 'soglia', d: 'Annunci dello staff, novità e assenze.', img: '1643970118347-e11ad4d48a51', q: 'Le voci dello staff, portate dal vento tra i mondi.' },
 '65116516': { n: 'Alleanze e partner', w: 'soglia', d: 'Affiliazioni, gemellaggi e pubblicità.', img: '1617800161096-81981e027982', q: 'Ponti gettati verso altri cieli.' },
 '65116527': { n: 'Schede approvate', w: 'soglia', d: 'I personaggi in gioco, riconosciuti dal velo.', img: '1603032966995-00c987a1eb0c', q: 'Coloro che il velo ha riconosciuto.' },
 '65116528': { n: 'Schede in revisione', w: 'soglia', d: 'Le schede in attesa del sigillo.', img: '1689710214853-c65cf042345e', q: 'Inchiostro ancora fresco, in attesa di sigillo.' },
 '65116529': { n: 'Prestavolti', w: 'soglia', d: 'Prenota il volto del tuo personaggio prima di scrivere la scheda.', img: '1610489740082-8e71e9e1d9ff', q: 'Un volto da prestare a un’anima nuova.' },
 '65123165': { n: 'Richieste e legami', w: 'soglia', d: 'Cerchi un amante, un nemico, un fratello perduto? Chiedi qui.', pl: 'Romantici, familiari, amicizie, rivalità', img: '1678624351417-2bd583ac87e2', q: 'Fili rossi in cerca dell’altro capo.' },
 '65123166': { n: 'Corte della Notte', w: 'ataraxia', d: 'La più settentrionale delle corti solari: stelle, ombre e una città che nasconde la propria luce.', pl: 'Velaris, Città Scavata, Illyria, Monti Ramiel', img: '1698678518432-bac8d6ef5746', q: 'Sotto stelle che non dormono mai.' },
 '65123167': { n: 'Corte del Giorno', w: 'ataraxia', d: 'Cupole d’oro e biblioteche senza fine: la corte del sapere.', pl: 'La Città del Sole, le Biblioteche, la Baia Dorata', img: '1571834870678-24294e1ecf72', q: 'Ogni libro custodisce una luce.' },
 '65123168': { n: 'Corte dell’Alba', w: 'ataraxia', d: 'Guaritori, inventori e torri affacciate sull’aurora.', pl: 'Le Torri dell’Aurora, le Officine, il Porto', img: '1722521090736-a2dc3d250252', q: 'Dove la notte si arrende, qualcuno veglia.' },
 '65123169': { n: 'Corte d’Inverno', w: 'ataraxia', d: 'Neve eterna, lupi e silenzi lunghi.', pl: 'La Fortezza di Ghiaccio, i Fiordi, il Passo', img: '1704642039606-4c19b14b7149', q: 'Il freddo conserva ciò che il cuore dimentica.' },
 '65123170': { n: 'Corte d’Autunno', w: 'ataraxia', d: 'Foreste di rosso e oro, casate antiche e pericolose.', pl: 'La Rocca, i Boschi Rossi, il Fiume', img: '1656835272616-0837a9e56f61', q: 'Foglie rosse, promesse antiche.' },
 '65123171': { n: 'Corte dell’Estate', w: 'ataraxia', d: 'Un trono di corallo su una città di mare.', pl: 'Adriata, le Isole, il Mercato del Sale', img: '1760159201329-521cd85a5bf9', q: 'Il sale ricorda ogni naufragio.' },
 '65123172': { n: 'Corte della Primavera', w: 'ataraxia', d: 'Giardini senza fine e una corte che porta ancora le sue cicatrici.', pl: 'Il Maniero, i Roseti, il Confine', img: '1501059520966-c59141726d6c', q: 'Anche le rose più belle hanno le spine.' },
 '65123173': { n: 'Terre mortali', w: 'ataraxia', d: 'Oltre il Muro: villaggi, mercanti e regine umane.', pl: 'I Villaggi, il Continente, il Muro', img: '1761693011559-81861e97688e', q: 'Oltre il Muro, la vita è breve e feroce.' },
 '65123174': { n: 'Città Vecchia', w: 'midgard', d: 'Vicoli, locali notturni e corrieri che non fanno domande.', pl: 'Le Porte, i Locali, i Magazzini', img: '1593193260007-9b6f5083b9e4', q: 'Neon, vicoli e segreti a buon mercato.' },
 '65123175': { n: 'Cinque Rose', w: 'midgard', d: 'Ville di fae e streghe dietro cancelli fioriti.', pl: 'Le Ville, i Giardini, il Viale', img: '1597913201593-522ed9bc1731', q: 'Dietro i cancelli fioriti, il potere sussurra.' },
 '65123176': { n: 'Mercato della Carne', w: 'midgard', d: 'Tutto ha un prezzo, se sai a chi chiedere.', pl: 'I Banchi, le Fosse, i Bassifondi', img: '1446052377488-d40ee7263458', q: 'Qui tutto si vende, anche la verità.' },
 '65123177': { n: 'Bosco della Luna', w: 'midgard', d: 'Il quartiere dei lupi e dei mutaforma.', pl: 'Le Tane, il Parco, le Torri', img: '1544008009-d2389e57b0e1', q: 'Ululati sotto la luna crescente.' },
 '65123178': { n: 'Oltre Lunathion', w: 'midgard', d: 'Valbara, Pangera e il resto di Midgard.', pl: 'Valbara, Pangera, le Rovine', img: '1617154219393-1a84be367f57', q: 'Il mondo è più grande delle sue mura.' },
 '65123179': { n: 'Adarlan', w: 'iphraxia', d: 'Un impero di ferro e un castello di vetro.', pl: 'Rifthold, il Castello di Vetro, i Bassifondi', img: '1643447727844-1e2e31544237', q: 'Vetro che scintilla, ferro che stringe.' },
 '65123180': { n: 'Terrasen', w: 'iphraxia', d: 'Il Nord selvaggio: foreste antiche e una corona da riprendere.', pl: 'Orynth, Oakwald, le Staghorn', img: '1446729444801-31245ddba81a', q: 'Il Nord ricorda, e attende.' },
 '65123181': { n: 'Wendlyn', w: 'iphraxia', d: 'Oltre il mare, dove le fae non hanno mai smesso di regnare.', pl: 'Doranelle, Varese, i Monti Cambrian', img: '1601037140588-3137faf39d52', q: 'Oltre il mare, l’antico sangue fae.' },
 '65123182': { n: 'Eyllwe e il Sud', w: 'iphraxia', d: 'Fiumi, giungle e regni del Sud.', pl: 'Banjali, il Deserto Rosso, il Continente Meridionale', img: '1782773397230-57a253d0e227', q: 'Fiumi d’oro e regni del Sud.' },
 '65123183': { n: 'Terre delle Streghe', w: 'iphraxia', d: 'Clan, montagne e il volo delle viverne.', pl: 'Il Passo Ferian, le Desolazioni, Morath', img: '1605470881237-8688cdfa7e38', q: 'Ali di viverna in un cielo di ferro.' },
 '65123184': { n: 'I Varchi', w: 'soglia', d: 'Giocate tra i mondi: chi attraversa, chi accoglie, chi resta dall’altra parte.', pl: 'Due cieli, una fessura', img: '1559833656-6c2256504176', q: 'Un passo, e il cielo cambia colore.' },
 '65123185': { n: 'Eventi di trama', w: 'soglia', d: 'Le notti in cui il velo si assottiglia: eventi guidati dallo staff.', pl: 'Tutti e tre i cieli', img: '1471279242033-069fff896a57', q: 'Le notti in cui il velo si assottiglia.' },
 '65123186': { n: 'Chiacchiere', w: 'soglia', d: 'Tutto ciò che non è gioco.', img: '1629596596897-5be5b7445d1b', q: 'Una tazza di tè tra un mondo e l’altro.' },
 '65123187': { n: 'Giochi e contest', w: 'soglia', d: 'Sfide, sondaggi e premi.', img: '1630415011135-217fc996f1ed', q: 'Sfide, sorrisi e premi.' },
 '65123188': { n: 'Giocate concluse', w: 'soglia', d: 'L’archivio delle storie finite.', img: '1759731501981-bfbb0f7797dd', q: 'Storie chiuse, custodite per sempre.' }
};

/* le stelle (personaggi d'esempio, tutti originali) */
const CH = {
 elowen: { n: 'Elowen Vael', ep: 'la Fatta di Velaris', w: 'ataraxia', s: '65123166', r: 'Fae Suprema · Fatta', img: '1636075204407-b60d5ee00d44', p: 'Skylark', x: 190, y: 250, m: 7, msg: 214,
  bio: 'Nata umana oltre il Muro, rifatta fae da una magia che nessuno le ha chiesto il permesso di usare.' },
 kaeryn: { n: 'Kaeryn Ashveil', ep: 'ali di cenere', w: 'ataraxia', s: '65123166', r: 'Guerriero alato', img: '1589304380370-2f7f69da78b5', p: 'Corvo', x: 262, y: 120, m: 5, msg: 96,
  bio: 'Addestra le reclute sui Monti Ramiel e non ha mai perso un duello. Tranne quelli che contano.' },
 caspian: { n: 'Caspian Thornvale', ep: 'l’erede delle foglie rosse', w: 'ataraxia', s: '65123170', r: 'Fae Supremo', img: '1745957014356-a1e867ea303b', p: 'Vesper', x: 118, y: 410, m: 5, msg: 77,
  bio: 'Terzo figlio di una casata che conta i figli come pedine. Sorride sempre, soprattutto quando mente.' },
 selene: { n: 'Selene Arcieri', ep: 'la stella caduta', w: 'midgard', s: '65123174', r: 'Nata dalle stelle · mezza fae', img: '1720389757972-5fdd2fdf723c', p: 'Skylark', x: 470, y: 238, m: 7, msg: 158,
  bio: 'Corriera della Città Vecchia, legge i tarocchi per arrotondare. La luce le sale sotto la pelle quando ha paura.' },
 ilian: { n: 'Ilian Vesper', ep: 'l’angelo che vende', w: 'midgard', s: '65123176', r: 'Angelo senza legione', img: '1787045196044-a21278b7e503', p: 'Moth', x: 590, y: 130, m: 5, msg: 63,
  bio: 'Ha venduto le piume una a una al Mercato della Carne. Gli restano le ali e pochi scrupoli.' },
 dante: { n: 'Dante Morrow', ep: 'il lupo senza branco', w: 'midgard', s: '65123177', r: 'Mutaforma · lupo', img: '1612537550127-24232ea565aa', p: 'Nox', x: 540, y: 400, m: 5, msg: 88,
  bio: 'Cacciato dal branco del Bosco della Luna per una colpa che non ha commesso. O quasi.' },
 isolde: { n: 'Isolde Varenne', ep: 'l’ultima fiamma', w: 'iphraxia', s: '65123180', r: 'Erede del fuoco · mezza fae', img: '1636005811079-ea1b09d86e5a', p: 'Skylark', x: 800, y: 246, m: 7, msg: 131,
  bio: 'Ultima di una casata del Nord che tutti credono estinta. Il fuoco le obbedisce, il resto meno.' },
 corvin: { n: 'Corvin Hale', ep: 'il coltello di Rifthold', w: 'iphraxia', s: '65123179', r: 'Assassino', img: '1578176603894-57973e38890f', p: 'Nox', x: 868, y: 402, m: 5, msg: 74,
  bio: 'Il miglior assassino di Rifthold, secondo lui. Il secondo migliore, secondo tutti gli altri.' },
 ysolde: { n: 'Ysolde Crowmere', ep: 'la strega dalle ali di ferro', w: 'iphraxia', s: '65123183', r: 'Strega', img: '1648333675371-8fe250de4d33', p: 'Vesper', x: 905, y: 140, m: 5, msg: 52,
  bio: 'Cavaliera di viverne di un clan che non perdona. Ha cent’anni e ne dimostra venti, finché non sorride.' }
};
const BONDS = [
 ['elowen', 'caspian', 'rivali', 'Debito di sangue'], ['elowen', 'kaeryn', 'alleati', 'Maestro d’armi'], ['elowen', 'selene', 'varco', 'La stella caduta'],
 ['selene', 'dante', 'amore', 'Un amore che non si dice'], ['selene', 'ilian', 'debito', 'Gli deve un favore'], ['dante', 'ilian', 'rivali', 'Vecchi conti'],
 ['isolde', 'corvin', 'alleati', 'Lama e fiamma'], ['isolde', 'ysolde', 'debito', 'Una promessa di sangue'], ['corvin', 'ysolde', 'rivali', 'Si sono già incontrati'],
 ['caspian', 'isolde', 'varco', 'Foglie rosse sul Nord'], ['ilian', 'corvin', 'varco', 'Vetro e neon'], ['kaeryn', 'caspian', 'rivali', 'Non si sopportano']
];
const BOND_LBL = { amore: 'Amore', alleati: 'Alleanza', rivali: 'Rivalità', debito: 'Debito', varco: 'Oltre il velo' };

/* ultimi messaggi per sezione */
const LAST = {
 '65123166': ['Una stella caduta a Velaris', 'kaeryn', '12 min'], '65123168': ['Prima dell’alba', 'kaeryn', '2 giorni'], '65123170': ['Il banchetto delle foglie rosse', 'caspian', '3 ore'],
 '65123174': ['La Torre, capovolta', 'selene', '1 ora'], '65123176': ['Tutto ha un prezzo', 'ilian', '2 ore'], '65123177': ['Ululati sotto la falce', 'dante', 'ieri'],
 '65123179': ['Il coltello e il vetro', 'corvin', '40 min'], '65123180': ['Cenere su Orynth', 'isolde', '5 ore'], '65123183': ['Ali di ferro', 'ysolde', 'ieri'],
 '65123184': ['Foglie rosse sul Nord', 'caspian', '6 ore'], '65123185': ['La notte dell’Incrinatura', 'ysolde', '3 ore']
};
const cnt = id => { const n = +id.slice(-3); return { g: n % 7 + 1, m: (n % 7 + 1) * 23 + n % 41 }; };

/* i varchi: dove i cieli si toccano */
const VARCHI = [
 { at: [218, 252], t: 'Una stella caduta a Velaris', d: 'Ataraxia e Midgard · aperto tre notti fa', who: ['elowen', 'selene', 'kaeryn'], go: '#giocata' },
 { at: [382, 252], t: 'Vetro e neon', d: 'Midgard e Iphraxia · aperto ieri', who: ['ilian', 'corvin'], go: '#sezione/65123184' },
 { at: [300, 398], t: 'Foglie rosse sul Nord', d: 'Ataraxia e Iphraxia · aperto sei notti fa', who: ['caspian', 'isolde'], go: '#sezione/65123184' },
 { at: [300, 300], t: 'La notte dell’Incrinatura', d: 'Evento di trama · tutti e tre i cieli · guidato dallo staff', who: [], go: '#sezione/65123185', c: 1 }
];
const INCR = [
 'I · La notte dell’Incrinatura. Il velo si spezza nello stesso istante in tutti e tre i cieli, e per un’ora nessuna stella è al suo posto.',
 'II · Il fiume di Velaris si ferma per un minuto intero. Nella Città Vecchia, nello stesso minuto, tutte le insegne si spengono.',
 'III · Una stella cade su Velaris dal cielo di Midgard. Si chiama Selene, e ha perso una scarpa.',
 'IV · Non ancora. Lo staff lo scriverà con voi.', 'V · Non ancora.', 'VI · Non ancora.', 'VII · Quando il velo arriverà qui, qualcosa attraverserà per sempre.'
];

/* le porte del fuori gioco */
const DOORS = [
 ['65116514', 'Presentazioni', 'Chi c’è dietro alla stella.', 'quill', '48 messaggi · 2 ore fa'],
 ['65116515', 'Bacheca', 'Annunci, novità e assenze.', 'scroll', '12 messaggi · ieri'],
 ['65116527', 'Schedario', 'Le stelle riconosciute dal velo.', 'book', '9 schede · oggi', 'e le schede in revisione'],
 ['65116529', 'Prestavolti', 'Prenota un volto prima della scheda.', 'mask', '31 volti · 4 ore fa'],
 ['65123165', 'Richieste e legami', 'Amanti, nemici, fratelli perduti.', 'knot', '22 messaggi · 1 ora fa'],
 ['65116516', 'Alleanze', 'Ponti gettati verso altri cieli.', 'link', '6 messaggi · 3 giorni'],
 ['65123186', 'Chiacchiere', 'Tutto ciò che non è gioco.', 'cup', '130 messaggi · 5 min', 'e i giochi e contest'],
 ['65123188', 'Archivio', 'Le storie finite, custodite.', 'candle', '4 giocate · la scorsa settimana']
];
const ICON = {
 quill: '<path d="M19.5 3.5C13 4.5 9 9.5 7 16l-2 4.5 3.2-2.2C14.5 16 18.6 11 19.5 3.5z"/><path d="M8.5 15.5 14 10"/>',
 scroll: '<path d="M7 4h10.5a2 2 0 0 1 0 4H7z"/><path d="M7 4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h9.5a2 2 0 0 0 2-2V8"/><path d="M9 12h6M9 15h4"/>',
 book: '<path d="M5 5.5A2.5 2.5 0 0 1 7.5 3H19v15H7.5A2.5 2.5 0 0 0 5 20.5z"/><path d="M5 20.5V5.5"/><path d="M12 7.2l.6 1.6 1.6.6-1.6.6-.6 1.6-.6-1.6-1.6-.6 1.6-.6z" fill="currentColor"/>',
 mask: '<path d="M4 6.5c3-1.2 5.5-1 8 .8 2.5-1.8 5-2 8-.8 0 6.5-3.2 11-8 13-4.8-2-8-6.5-8-13z"/><path d="M8 11.2c.8-.6 1.8-.6 2.6 0M13.4 11.2c.8-.6 1.8-.6 2.6 0"/>',
 knot: '<circle cx="9" cy="12" r="5"/><circle cx="15" cy="12" r="5"/>',
 link: '<path d="M10.5 13.5 13.5 10.5"/><path d="M9 15.5l-1.6 1.6a3 3 0 0 1-4.2-4.2L6.8 9.3"/><path d="M15 8.5l1.6-1.6a3 3 0 0 1 4.2 4.2l-3.6 3.6"/>',
 cup: '<path d="M5 10h11v4.5A4.5 4.5 0 0 1 11.5 19h-2A4.5 4.5 0 0 1 5 14.5z"/><path d="M16 11h1.5a2 2 0 0 1 0 4H16"/><path d="M8.5 3.5c0 1.8 1.5 1.8 1.5 3.6M12 3.5c0 1.8 1.5 1.8 1.5 3.6"/>',
 candle: '<path d="M10 10h4v10h-4z"/><path d="M12 10V8.2"/><path d="M12 3c1.6 1.7 1.6 3.4 0 4.6-1.6-1.2-1.6-2.9 0-4.6z"/><path d="M7 20.5h10"/>'
};
const FEED = [['kaeryn', 'Una stella caduta a Velaris', 'Corte della Notte', '12 min', '#giocata'], ['corvin', 'Il coltello e il vetro', 'Adarlan', '40 min'], ['selene', 'La Torre, capovolta', 'Città Vecchia', '1 ora'],
 ['caspian', 'Il banchetto delle foglie rosse', 'Corte d’Autunno', '3 ore'], ['ysolde', 'La notte dell’Incrinatura', 'Eventi di trama', '3 ore'], ['isolde', 'Cenere su Orynth', 'Terrasen', '5 ore']];
const TONIGHT = { ataraxia: ['Stelle limpide', 'Una scia luminosa sopra Velaris: qualcuno l’ha vista cadere nel fiume.'], midgard: ['Pioggia rossa', 'Blackout nella Città Vecchia. I corrieri non rispondono.'], iphraxia: ['Fuochi di veglia', 'Sulle torri di Orynth ardono di verde. Nessuno sa perché.'] };

/* la giocata d'esempio */
const TOPIC = {
 s: '65123166', w: 'ataraxia', t: 'Una stella caduta a <em>Velaris</em>', sub: 'Una notte di luna nuova, una fessura nel cielo e qualcuno che non doveva esserci.',
 luogo: 'Velaris, la riva del fiume', quando: 'Notte di luna nuova', order: ['elowen', 'selene', 'kaeryn'], now: 'elowen',
 posts: [
  { c: 'elowen', n: 1, at: '14 dic, 22:41', loc: 'La terrazza sopra il fiume, poi la riva',
   p: ['Le stelle sopra Velaris non cadono. Elowen lo sapeva come si sanno le cose imparate tardi, a prezzo di tutto il resto: da quando si era risvegliata fae, il cielo di quella città era l’unica cosa che non le avesse mai mentito.',
    'Eppure una stella stava cadendo.',
    'La vide dalla terrazza, una scia bianca che piegava verso il fiume invece di spegnersi, e per un istante il mondo intero sembrò trattenere il respiro: le luci delle case si abbassarono, l’acqua smise di correre. Poi il cielo si aprì. Non c’era altro modo per dirlo. Una fessura sottile, dritta come un taglio di lama, e dall’altra parte un bagliore rosso che non apparteneva a nessuna delle sette corti.',
    'Elowen scese le scale di corsa, il mantello ancora slacciato. <span class="dl">— Se è un incubo,</span> mormorò, <span class="dl">— almeno è nuovo.</span>'] },
  { c: 'selene', n: 2, at: '15 dic, 09:12',
   p: ['Il pavimento era fatto di stelle. Questa fu la prima cosa che Selene pensò, e la seconda fu che aveva perso una scarpa.',
    'Si tirò su a sedere in mezzo all’acqua bassa, i capelli incollati al viso, la carta dei tarocchi ancora stretta tra le dita. La Torre. Ovviamente. Dietro di lei, sospesa a mezz’aria, la fessura da cui era caduta si stava richiudendo come una ferita, e attraverso il taglio vedeva ancora le insegne rosse della Città Vecchia, la pioggia, il furgone del corriere che la stava aspettando.',
    '<span class="dl">— Okay,</span> disse alla notte. <span class="dl">— Okay. Qualcuno mi spiega dove sono?</span>',
    'La luce le saliva sotto la pelle, piano, come faceva sempre quando aveva paura. Solo che stavolta il cielo sopra di lei rispose, e diventò più luminoso.'] },
  { c: 'kaeryn', n: 3, at: '16 dic, 18:57',
   p: ['Kaeryn atterrò sulla riva con le ali ancora aperte e la spada già in mano, perché era così che atterrava sempre.',
    'Davanti a lui c’erano due donne: una la conosceva fin troppo bene, l’altra brillava. Letteralmente. <span class="dl">— Elowen.</span> Non staccò gli occhi dalla straniera. <span class="dl">— Dimmi che hai visto anche tu il cielo spaccarsi.</span>',
    '<span class="dl">— L’ho visto.</span>',
    '<span class="dl">— E dimmi che lei non è venuta da lì.</span>',
    'Il silenzio di Elowen fu una risposta sufficiente. Sopra di loro, dove la fessura si era chiusa, restava una cicatrice di luce rossa che le stelle di Velaris sembravano evitare.'] }
 ]
};

/* titoli di giocate d'esempio per le sezioni */
const POOL = {
 ataraxia: [['Prima dell’alba', 'Un addestramento che nessuno ha autorizzato.'], ['Il prezzo di un patto', 'Tre favori, un nome vero, nessuna via d’uscita.'], ['Danze sotto il solstizio', 'La notte più lunga dell’anno, e le maschere cadono.'], ['Lettere mai spedite', 'Chiusa · finita male, come previsto.']],
 midgard: [['La Torre, capovolta', 'Una lettura dei tarocchi che non doveva uscire così.'], ['Neon e cenere', 'Un incendio al Mercato, e nessun testimone.'], ['Tutto ha un prezzo', 'Una piuma d’angelo, venduta due volte.'], ['Il corriere non risponde', 'Chiusa · il pacco è arrivato. Il corriere no.']],
 iphraxia: [['Il coltello e il vetro', 'Un contratto nel castello di vetro.'], ['Cenere su Orynth', 'Le torri ardono di verde, e qualcuno sa perché.'], ['Ali di ferro', 'Una viverna ferita in un fienile del Nord.'], ['Il ballo del re', 'Chiusa · la musica è finita prima del sangue.']],
 soglia: [['Benvenuti tra i tre cieli', 'Leggete prima di attraversare.'], ['Regolamento', 'Poche regole, scritte con cura.'], ['Domande e risposte', 'Chiedete pure: lo staff risponde.'], ['Archivio annunci', 'Le novità passate.']]
};

window.TC_DATA = { U, CL, W, S, CH, BONDS, BOND_LBL, LAST, VARCHI, INCR, DOORS, ICON, FEED, TONIGHT, TOPIC, POOL };
})();
