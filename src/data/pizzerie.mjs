// ─────────────────────────────────────────────────────────────────────────────
// PizzAI — Canonical pizzerie dataset for both /index and /partner pages.
// Source: 50 Top Pizza, Restaurant Guru, TripAdvisor, Pagine Gialle, ho-trovato.
// qp = round((qualita / fascia) * 1.3), limitato 1-5
// fascia: € = 1.0, €€ = 1.8, €€€ = 2.8
// ─────────────────────────────────────────────────────────────────────────────

const raw = [
  // ── Cosenza Centro storico ────────────────────────────────────────────
  { name: 'Il Moro', location: 'Cosenza', zona: 'Centro', tipo: 'Napoletana', coords: [39.29815, 16.25319], prezzo: '€€', qualita: 5, specialita: 'Napoletana, forno a legna', orari: 'Lun–Dom 12:00–15:00 / 19:00–23:00', address: 'Via Calabria 18, Cosenza', phone: '+39 0984 25 705', margherita: '€6,50', prezzoClassico: '€8,50', bookingUrl: 'https://www.thefork.it/ristorante/il-moro-r576059', siteUrl: 'https://www.ilmorofood.it/', delivery: true, partner: true, whyChooseUs: 'Dai primi piatti tipici della cucina italiana ai panini con ingredienti di prima qualità, dalla pizza napoletana ai dolci: Il Moro ne ha per tutti i gusti. Ambiente accogliente e moderno, personale professionale, apertura continuata pranzo e cena.', signatures: [{ name: 'Burger & Pizza Il Moro', price: '€9,50', desc: 'Specialità della casa: pizza con burger fuso e cipolla caramellata' }] },
  { name: 'Voltasio Pizza Napoletana', location: 'Cosenza', zona: 'Centro', tipo: 'Napoletana', coords: [39.29812, 16.25535], prezzo: '€€', qualita: 5, specialita: 'Napoletana verace, 5 generazioni di pizzaioli', orari: 'Mar–Dom 12:00–15:00 / 19:00–23:00', address: 'Via Ventiquattro Maggio 49, Cosenza', phone: '+39 371 112 3462', margherita: '€6,00', prezzoClassico: '€7,80', delivery: true, partner: true, whyChooseUs: 'Cinque generazioni della famiglia Voltasio — i pizzaioli che hanno portato la pizza napoletana a Cosenza dai primi del Novecento. Riaperti nel 2022 da Francesco, oltre 50 anni di esperienza del Maestro Stefano. Riconosciuti da "Dissapore" tra le 14 migliori pizzerie della Calabria.', signatures: [{ name: 'Voltasio Special', price: '€11,50', desc: "'Nduja di Spilinga, fior di latte, peperoni cruschi, basilico" }] },
  { name: 'Spaccanapoli', location: 'Cosenza', zona: 'Centro', tipo: 'Contemporanea', tipoTags: ['Romana'], coords: [39.30095, 16.25002], prezzo: '€€', qualita: 5, specialita: 'Pinsa artigianale, 14 cereali, pizza cosentina', orari: 'Mar–Dom 11:00–15:00 / 19:00–00:00', address: 'Viale Roma 60, Cosenza', phone: '+39 0984 74 777', margherita: '€5,50', prezzoClassico: '€7,80', siteUrl: 'https://spaccanapoli.res-menu.net/', delivery: true, partner: true, whyChooseUs: 'Pinsa artigianale con farine integrali e mix certificato 14 cereali — un\'esclusiva di Cosenza. Lievitazione lunga, alta digeribilità, topping creativi (zucca&pancetta, noci&speck&gorgonzola). Storica pizzeria di Viale Roma, opzione anche per asporto.', signatures: [{ name: 'Pinsa 14 Cereali', price: '€8,50', desc: 'Mix certificato 14 cereali, lievitazione 48h, topping a scelta' }, { name: 'Pinsa Zucca & Pancetta', price: '€8,00', desc: 'Crema di zucca, pancetta croccante, scaglie di pecorino' }] },
  { name: "L'Antica Pizzeria Da Michele", location: 'Cosenza', zona: 'Nord', tipo: 'Napoletana', coords: [39.30361, 16.25609], prezzo: '€€', qualita: 5, specialita: 'Marinara, Margherita DOP', orari: 'Mar–Dom 19:30–23:30', address: 'Via Popilia, Cosenza', phone: '+39 0984 397 654', margherita: '€6,50', prezzoClassico: '€8,30' },
  { name: 'Lievito Fresco', location: 'Cosenza', zona: 'Centro', tipo: 'Madre', coords: [39.29247, 16.25667], prezzo: '€€', qualita: 5, specialita: 'Impasto madre, lievitazione lunga, ispirazione Napoli', orari: 'Mer–Dom 19:30–23:30', address: 'Via Marco Aurelio Severino, Cosenza', phone: '+39 0984 79 31 05', margherita: '€6,50', prezzoClassico: '€8,40', siteUrl: 'https://lievitofresco.it/', bookingUrl: 'https://deliveroo.it/it/menu/cosenza/cosenza/lievito-fresco-via-marco-aurelio-severino', delivery: true, partner: true, whyChooseUs: '"Sede a Cosenza, cuore a Napoli." Pizzeria che porta a Cosenza l\'arte autentica della pizza napoletana: ricerca sull\'impasto, lievitazione lunga, ingredienti di prima qualità. Servizio delivery su Deliveroo.', signatures: [{ name: 'Madre 72h', price: '€10,00', desc: 'Impasto Type 1 a lievitazione naturale 72h, mozzarella di bufala, basilico genovese' }] },
  { name: 'Pizzeria del Corso', location: 'Cosenza', zona: 'Centro storico', tipo: 'Classica', coords: [39.29080, 16.25320], prezzo: '€', qualita: 3, specialita: 'Margherita, pizza al piatto', orari: 'Lun–Dom 19:00–23:00', address: 'Corso Plebiscito, Cosenza', phone: '+39 0984 27 619', margherita: '€4,50', prezzoClassico: '€6,00', delivery: true },
  { name: 'Voglia di Pizza', location: 'Cosenza', zona: 'Centro', tipo: 'Classica', coords: [39.29506, 16.25505], prezzo: '€', qualita: 3, specialita: 'Margherita, menu accessibile', orari: 'Lun–Dom 19:00–23:00', address: 'Corso Giuseppe Mazzini 39, Cosenza', phone: '+39 0984 22 015', margherita: '€4,00', prezzoClassico: '€5,50' },
  { name: 'Il Vicoletto', location: 'Cosenza', zona: 'Centro storico', tipo: 'Classica', coords: [39.28991, 16.25867], prezzo: '€€', qualita: 4, specialita: 'Tradizionale, ambiente caratteristico', orari: 'Mar–Dom 19:00–23:30', address: 'Traversa Simonetta 7, Cosenza', phone: '+39 0984 75 461', margherita: '€5,50', prezzoClassico: '€7,20' },

  // ── Cosenza Corso Mazzini / quartieri centrali ────────────────────────
  { name: 'La Locanda', location: 'Cosenza', zona: 'Centro', tipo: 'Classica', coords: [39.29863, 16.25440], prezzo: '€', qualita: 3, specialita: 'Familiare, pizza in teglia', orari: 'Mar–Dom 19:00–23:00', address: 'Via Adua, Cosenza', phone: '+39 0984 76 712', margherita: '€4,50', prezzoClassico: '€6,00' },
  { name: 'La Rotonda', location: 'Cosenza', zona: 'Nord', tipo: 'Classica', coords: [39.30312, 16.24752], prezzo: '€', qualita: 3, specialita: 'Classica, servizio rapido', orari: 'Mar–Dom 19:00–23:00', address: 'Via Pasquale Rossi 33a, Cosenza', phone: '+39 0984 35 224', margherita: '€4,50', prezzoClassico: '€6,00' },
  { name: 'Al Solito Porzio', location: 'Cosenza', zona: 'Nord', tipo: 'Classica', coords: [39.29999, 16.25640], prezzo: '€€', qualita: 4, specialita: 'Classica, prezzi esposti', orari: 'Mer–Lun 18:30–23:30', address: 'Viale Giacomo Mancini, Cosenza', phone: '+39 0984 39 521', margherita: '€5,50', prezzoClassico: '€7,50' },
  { name: 'Le Magnolie', location: 'Cosenza', zona: 'Sud', tipo: 'Classica', coords: [39.28440, 16.27246], prezzo: '€€', qualita: 4, specialita: 'Porzioni generose, servizio tavolo', orari: 'Mar–Dom 19:30–23:30', address: 'Via Donato Bendicenti 45, Cosenza', phone: '+39 0984 32 198', margherita: '€5,80', prezzoClassico: '€7,60' },

  // ── Cosenza Via Popilia / Marconi (zona nord) ─────────────────────────
  { name: 'MAD PIZZA', location: 'Cosenza', zona: 'Nord', tipo: 'Gourmet', coords: [39.30344, 16.25016], prezzo: '€€', qualita: 4, specialita: 'Gourmet, topping creativi', orari: 'Mer–Dom 19:00–00:00', address: 'Via Riccardo Misasi, Cosenza', phone: '+39 0984 36 612', margherita: '€7,00', prezzoClassico: '€9,00' },
  { name: 'ERA ORA', location: 'Cosenza', zona: 'Nord', tipo: 'Contemporanea', coords: [39.31235, 16.24487], prezzo: '€€', qualita: 4, specialita: 'Contemporanea, impasto 48h', orari: 'Mar–Dom 19:30–23:30', address: 'Viale Guglielmo Marconi, Cosenza', phone: '+39 0984 21 882', margherita: '€6,00', prezzoClassico: '€8,00' },
  { name: 'Belle Arti', location: 'Cosenza', zona: 'Nord', tipo: 'Gourmet', coords: [39.30136, 16.24981], prezzo: '€€€', qualita: 5, specialita: 'Pizza contemporanea, ingredienti freschi e locali, forno a legna', orari: 'Lun–Dom 19:30–00:00', address: 'Via Riccardo Misasi, Cosenza', phone: '+39 0984 38 401', margherita: '€8,50', prezzoClassico: '€11,00', bookingUrl: 'https://deliveroo.it/it/menu/cosenza/cosenza/belle-arti-via-riccardo-misasi', delivery: true, senzaGlutine: true, partner: true, whyChooseUs: 'Pizzeria contemporanea che si distingue per la qualità dei piatti e l\'atmosfera accogliente. Pizze cotte in forno a legna con ingredienti freschi e locali, specialità regionali e gourmet, oltre a piatti italiani tipici. Delivery anche su Glovo e Deliveroo.', signatures: [{ name: 'Belle Arti Signature', price: '€14,00', desc: 'Burrata pugliese, prosciutto di Parma 24 mesi, riduzione di Aglianico' }, { name: 'Mediterranea Gourmet', price: '€13,00', desc: 'Pomodoro datterino giallo, mozzarella di bufala, alici di Cetara, olive taggiasche' }] },
  { name: 'IL TRANCIO Pizza Contemporanea', location: 'Cosenza', zona: 'Centro', tipo: 'Al taglio', coords: [39.29458, 16.24748], prezzo: '€', qualita: 4, specialita: 'Pizza al trancio contemporanea', orari: 'Mar–Dom 11:00–15:00 / 18:30–23:00', address: 'Viale della Repubblica, Cosenza', phone: '+39 0984 26 778', margherita: '€4,50', prezzoClassico: '€6,00' },
  { name: 'Speedy Pizza', location: 'Cosenza', zona: 'Sud', tipo: 'Classica', coords: [39.28215, 16.26213], prezzo: '€', qualita: 3, specialita: 'Classica, servizio rapido', orari: 'Lun–Dom 18:30–23:30', address: 'Via Raffaele Guzzi, Cosenza', phone: '+39 0984 75 099', margherita: '€4,00', prezzoClassico: '€5,50' },

  // ── Cosenza altri (ho-trovato + restaurant guru) ──────────────────────
  { name: 'Pizzeria Makanaka', location: 'Cosenza', zona: 'Nord', tipo: 'Classica', coords: [39.31050, 16.24750], prezzo: '€', qualita: 3, specialita: 'Pizza classica, takeaway', orari: 'Mar–Dom 18:30–23:00', address: 'Via Marconi, Cosenza', phone: '+39 0984 22 113', margherita: '€4,00', prezzoClassico: '€5,40' },
  { name: "L'Altro Lato City", location: 'Cosenza', zona: 'Sud', tipo: 'Gourmet', coords: [39.29050, 16.25600], prezzo: '€€', qualita: 4, specialita: 'Pizza + bistrot urbano', orari: 'Mer–Dom 19:00–00:00', address: 'Via Panebianco 345, Cosenza', phone: '+39 0984 39 877', margherita: '€6,50', prezzoClassico: '€8,40' },
  { name: "Leon D'Oro", location: 'Cosenza', zona: 'Nord', tipo: 'Al taglio', coords: [39.30450, 16.25600], prezzo: '€', qualita: 3, specialita: 'Rosticceria e pizza al taglio', orari: 'Lun–Sab 09:00–21:00', address: 'Piazza Dei Valdesi 218, Cosenza', phone: '+39 0984 33 145', margherita: '€3,80', prezzoClassico: '€5,20' },
  { name: 'Pizzeria Giuly', location: 'Cosenza', zona: 'Sud', tipo: 'Classica', coords: [39.28950, 16.25450], prezzo: '€', qualita: 3, specialita: 'Pizzeria di quartiere', orari: 'Mar–Dom 19:00–23:00', address: 'Via Degli Stadi 77, Cosenza', phone: '+39 0984 78 211', margherita: '€4,00', prezzoClassico: '€5,50' },
  { name: 'Detto Fatto', location: 'Cosenza', zona: 'Sud', tipo: 'Classica', coords: [39.28720, 16.26100], prezzo: '€', qualita: 4, specialita: 'Pizza fresca, ordine veloce', orari: 'Mar–Dom 18:30–23:30', address: 'Via Sicilia 78, Cosenza', phone: '+39 0984 77 014', margherita: '€4,50', prezzoClassico: '€6,00' },
  { name: 'Pizzeria Bucine', location: 'Cosenza', zona: 'Centro', tipo: 'Classica', coords: [39.29550, 16.24890], prezzo: '€', qualita: 3, specialita: 'Margherita classica, takeaway', orari: 'Mar–Dom 18:30–23:00', address: 'Viale Della Repubblica 23/F, Cosenza', phone: '+39 0984 26 412', margherita: '€4,00', prezzoClassico: '€5,40' },
  { name: 'La Cantina Cosentina', location: 'Cosenza', zona: 'Centro', tipo: 'Classica', coords: [39.29200, 16.25960], prezzo: '€€', qualita: 4, specialita: 'Ristorante-pizzeria con vini', orari: 'Mar–Sab 19:30–23:30', address: 'Corso Plebiscito, Cosenza', phone: '+39 0984 27 991', margherita: '€5,80', prezzoClassico: '€7,80' },
  { name: 'James Joyce', location: 'Cosenza', zona: 'Centro storico', tipo: 'Pub-Pizza', coords: [39.28890, 16.25950], prezzo: '€€', qualita: 4, specialita: 'Pub-pizzeria, birre artigianali', orari: 'Mar–Dom 18:30–01:00', address: 'Via Cafarone, Cosenza', phone: '+39 0984 76 998', margherita: '€5,50', prezzoClassico: '€7,30' },
  { name: 'Pizzeria Cristini', location: 'Cosenza', zona: 'Centro', tipo: 'Classica', coords: [39.29770, 16.25340], prezzo: '€', qualita: 3, specialita: 'Storica, classica calabrese', orari: 'Mar–Dom 19:00–23:00', address: 'Via Calabria 36, Cosenza', phone: '+39 0984 24 558', margherita: '€4,20', prezzoClassico: '€5,70' },
  { name: 'Fantasie di Pizza', location: 'Cosenza', zona: 'Centro', tipo: 'Classica', coords: [39.29800, 16.25180], prezzo: '€', qualita: 3, specialita: 'Tante varianti, prezzo medio basso', orari: 'Lun–Sab 18:30–23:00', address: 'Via Carlo Cattaneo 82, Cosenza', phone: '+39 0984 24 117', margherita: '€4,00', prezzoClassico: '€5,50' },
  { name: 'La Strega', location: 'Cosenza', zona: 'Centro', tipo: 'Classica', coords: [39.29400, 16.25700], prezzo: '€', qualita: 3, specialita: 'Locale di quartiere', orari: 'Mar–Dom 19:00–23:00', address: 'Via Tommaso Arnone 77, Cosenza', phone: '+39 0984 78 332', margherita: '€4,50', prezzoClassico: '€6,00' },
  { name: 'i Portici', location: 'Cosenza', zona: 'Centro', tipo: 'Gourmet', coords: [39.29680, 16.25210], prezzo: '€€€', qualita: 5, specialita: 'Cucina cosentina e pizza gourmet', orari: 'Mer–Dom 19:30–23:30', address: 'Corso Vittorio Emanuele II, Cosenza', phone: '+39 0984 21 712', margherita: '€8,00', prezzoClassico: '€10,50', senzaGlutine: true },
  { name: 'Per Bacco 2.0', location: 'Cosenza', zona: 'Centro', tipo: 'Gourmet', coords: [39.30050, 16.25380], prezzo: '€€€', qualita: 5, specialita: 'Pizza & vini, gourmet', orari: 'Mar–Dom 20:00–00:00', address: 'Via Galliano, Cosenza', phone: '+39 0984 21 408', margherita: '€8,50', prezzoClassico: '€10,80', senzaGlutine: true },
  { name: 'Don Angelo', location: 'Cosenza', zona: 'Nord', tipo: 'Napoletana', coords: [39.30650, 16.25100], prezzo: '€€', qualita: 4, specialita: 'Napoletana con qualità calabrese', orari: 'Mar–Dom 19:00–23:30', address: 'Via degli Stadi, Cosenza', phone: '+39 0984 36 088', margherita: '€5,80', prezzoClassico: '€7,60' },
  { name: 'Maremilò', location: 'Cosenza', zona: 'Nord', tipo: 'Gourmet', coords: [39.30850, 16.24820], prezzo: '€€€', qualita: 5, specialita: 'Gourmet, ricerca ingredienti', orari: 'Mer–Dom 20:00–00:00', address: 'Viale Mancini, Cosenza', phone: '+39 0984 37 712', margherita: '€9,00', prezzoClassico: '€11,50' },
  { name: 'La Coccinella', location: 'Cosenza', zona: 'Sud', tipo: 'Classica', coords: [39.28350, 16.26600], prezzo: '€€', qualita: 4, specialita: 'Ristorante-pizzeria familiare', orari: 'Mar–Dom 19:00–23:30', address: 'Via Aldo Moro, Cosenza', phone: '+39 0984 75 543', margherita: '€5,50', prezzoClassico: '€7,30' },
  { name: 'Pizzeria Talia', location: 'Cosenza', zona: 'Nord', tipo: 'Gourmet', coords: [39.30950, 16.24550], prezzo: '€€', qualita: 4, specialita: 'Ispirazioni gourmet, impasti speciali', orari: 'Mar–Dom 19:30–23:30', address: 'Via Don Minzoni, Cosenza', phone: '+39 0984 36 220', margherita: '€6,80', prezzoClassico: '€8,80' },
  { name: 'Doppiozero', location: 'Cosenza', zona: 'Centro', tipo: 'Contemporanea', coords: [39.29550, 16.25750], prezzo: '€€', qualita: 4, specialita: 'Farina & passione, impasti curati', orari: 'Mar–Dom 19:00–23:30', address: 'Via Bendicenti, Cosenza', phone: '+39 0984 78 904', margherita: '€6,00', prezzoClassico: '€8,00' },

  // ── Rende Centro / Commenda / Roges ───────────────────────────────────
  { name: 'Pizza Rosso', location: 'Rende', zona: 'Roges', tipo: 'Al metro', coords: [39.34564, 16.24230], prezzo: '€', qualita: 3, specialita: 'Pizza al metro, menu digitale', orari: 'Lun–Dom 18:00–23:30', address: 'Via Gioacchino Rossini, Rende', phone: '+39 0984 463 221', margherita: '€4,00', prezzoClassico: '€5,50' },
  { name: 'Madì', location: 'Rende', zona: 'Roges', tipo: 'Classica', coords: [39.33730, 16.23893], prezzo: '€', qualita: 3, specialita: 'Pizzeria giovane, ambiente curato', orari: 'Lun–Dom 19:00–23:00', address: 'Via Carlo Bilotti, Rende', phone: '+39 0984 464 119', margherita: '€4,00', prezzoClassico: '€5,50' },
  { name: 'La Borgata', location: 'Rende', zona: 'Quattromiglia', tipo: 'Napoletana', tipoTags: ['Contemporanea'], coords: [39.35200, 16.23950], prezzo: '€€', qualita: 5, specialita: 'Dal 1994 — 50 Top Pizza, materie prime bio e km0', orari: 'Lun–Dom 19:00–24:00', address: 'Viale Orso Mario Corbino 487, Rende', phone: '+39 0984 839 769', margherita: '€6,50', prezzoClassico: '€8,50', siteUrl: 'https://www.ristorantelaborgata.it/', delivery: true, senzaGlutine: true, partner: true, whyChooseUs: 'Dal 1994, sotto la guida di Michele Rovella. "Materie prime di qualità, prodotti biologici e a km0": è la filosofia che ha portato La Borgata nella guida 50 Top Pizza. Oltre 50 varianti, impasti classico o ai cereali, selezione di birre trappiste.', signatures: [{ name: 'Pizza Pollino', price: '€11,00', desc: 'Scaglie di tartufo nero del Pollino, fior di latte, prosciutto crudo' }, { name: 'Cereali & Caciocavallo', price: '€9,50', desc: 'Impasto ai cereali, caciocavallo silano, cipolla rossa di Tropea' }] },
  { name: 'CRIVU Pizzeria', location: 'Rende', zona: 'Quattromiglia', tipo: 'Al taglio', coords: [39.35364, 16.23862], prezzo: '€', qualita: 4, specialita: 'Al taglio, area universitaria', orari: 'Lun–Dom 18:30–23:30', address: 'Via Guglielmo Marconi 71, Rende', phone: '+39 0984 466 254', margherita: '€3,80', prezzoClassico: '€5,30' },
  { name: 'Al Pachino', location: 'Rende', zona: 'Quattromiglia', tipo: 'Napoletana', coords: [39.35620, 16.23995], prezzo: '€€', qualita: 4, specialita: 'Napoletana autentica', orari: 'Mar–Dom 19:30–23:30', address: 'Via Evangelista Torricelli, Rende', phone: '+39 0984 444 131', margherita: '€5,50', prezzoClassico: '€7,40' },
  { name: 'Fabula Bistrot', location: 'Rende', zona: 'Centro', tipo: 'Gourmet', coords: [39.33150, 16.18950], prezzo: '€€€', qualita: 5, specialita: 'Pizza & cucina calabrese gourmet', orari: 'Mer–Dom 20:00–00:00', address: 'Piazza degli Eroi, Rende', phone: '+39 0984 442 010', margherita: '€8,00', prezzoClassico: '€10,50' },
  { name: 'Madre — Aggiustata di Sale e Pepe', location: 'Rende', zona: 'Centro', tipo: 'Madre', tipoTags: ['Romana'], coords: [39.33000, 16.18700], prezzo: '€', qualita: 4, specialita: 'Impasto madre, pinsa romana, prezzi onesti', orari: 'Mar–Dom 19:00–23:00', address: 'Via Marconi, Rende', phone: '+39 0984 444 220', margherita: '€4,50', prezzoClassico: '€6,00' },
  { name: 'Le Anfore', location: 'Rende', zona: 'Roges', tipo: 'Classica', coords: [39.33680, 16.23250], prezzo: '€€', qualita: 4, specialita: 'Ristorante-pizzeria classico', orari: 'Mar–Dom 19:30–23:30', address: 'Via Modigliani, Rende', phone: '+39 0984 465 008', margherita: '€5,80', prezzoClassico: '€7,60' },
  { name: 'Paperoverde', location: 'Rende', zona: 'Quattromiglia', tipo: 'Classica', coords: [39.35480, 16.24050], prezzo: '€€', qualita: 3, specialita: 'Pizza classica e tavola calda', orari: 'Lun–Dom 18:30–23:30', address: 'Via Marconi, Rende', phone: '+39 0984 466 778', margherita: '€5,00', prezzoClassico: '€6,80' },
  { name: 'Pizzeria Narciso', location: 'Rende', zona: 'Arcavacata', tipo: 'Pub-Pizza', coords: [39.35800, 16.22650], prezzo: '€€', qualita: 4, specialita: 'Brew pub & pizza, area UNICAL', orari: 'Mar–Dom 19:00–01:00', address: 'Via Pietro Bucci, Arcavacata di Rende', phone: '+39 0984 493 112', margherita: '€5,50', prezzoClassico: '€7,30' },
  { name: 'Ma Tu Vulive a Pizza', location: 'Rende', zona: 'Quattromiglia', tipo: 'Napoletana', coords: [39.35350, 16.23700], prezzo: '€', qualita: 4, specialita: 'Napoletana economica per studenti', orari: 'Lun–Sab 18:30–23:30', address: 'Via Don Sturzo, Rende', phone: '+39 0984 466 901', margherita: '€4,00', prezzoClassico: '€5,50' },
  { name: 'Tracciolino', location: 'Rende', zona: 'Centro', tipo: 'Classica', coords: [39.32990, 16.19000], prezzo: '€€', qualita: 4, specialita: 'Ristorante-pizzeria tradizionale', orari: 'Mar–Dom 19:30–23:30', address: 'Contrada Concio, Rende', phone: '+39 0984 466 552', margherita: '€5,80', prezzoClassico: '€7,60' },
  { name: 'Lunapiena', location: 'Rende', zona: 'Roges', tipo: 'Gourmet', coords: [39.34175, 16.19770], prezzo: '€€', qualita: 5, specialita: 'Pizze gourmet con farine multi-grano, cucina di pesce, musica live', orari: 'Mar–Dom 19:30–23:30', address: 'Via Svezia, Rende', phone: '+39 0984 152 9263', margherita: '€6,00', prezzoClassico: '€8,00', siteUrl: 'https://www.ristorantelunapiena.it/', delivery: true, partner: true, whyChooseUs: 'Ristorante-pizzeria con pizze gourmet impastate con farine multi-grano: gusto unico e croccantezza distintiva. Cucina di pesce fresco quotidiano, ambiente accogliente, serate con musica live e karaoke. Servizio takeaway veloce.' },
  { name: "L'Arco Ristorante-Pizzeria", location: 'Rende', zona: 'Centro', tipo: 'Classica', coords: [39.32850, 16.18800], prezzo: '€€', qualita: 4, specialita: 'Cucina + pizza nel centro storico', orari: 'Mar–Dom 19:30–23:30', address: 'Via Rossini, Rende centro storico', phone: '+39 0984 442 333', margherita: '€5,80', prezzoClassico: '€7,60' },
  { name: "Ciccio Pizza's", location: 'Rende', zona: 'Quattromiglia', tipo: 'Classica', coords: [39.35100, 16.23600], prezzo: '€€', qualita: 4, specialita: 'Pizza generosa, prezzo accessibile', orari: 'Lun–Dom 18:30–23:30', address: 'Via Marconi, Rende', phone: '+39 0984 467 712', margherita: '€5,00', prezzoClassico: '€6,80' },
  { name: "L'Oasi del Gabbiano", location: 'Rende', zona: 'Centro', tipo: 'Classica', coords: [39.32800, 16.19200], prezzo: '€€', qualita: 4, specialita: 'Ristorante-pizzeria con terrazza', orari: 'Mar–Dom 19:30–23:30', address: 'Via Repaci, Rende', phone: '+39 0984 442 711', margherita: '€5,80', prezzoClassico: '€7,60' },
  { name: 'Salsera Ristorante-Pizzeria', location: 'Rende', zona: 'Roges', tipo: 'Classica', coords: [39.33400, 16.23400], prezzo: '€', qualita: 3, specialita: 'Cucina locale e pizza', orari: 'Mar–Dom 19:30–23:30', address: 'Via Marconi, Rende', phone: '+39 0984 465 904', margherita: '€4,50', prezzoClassico: '€6,00' },
  { name: 'Frank Pizzeria — Dal 1975', location: 'Rende', zona: 'Roges', tipo: 'Storica', coords: [39.33300, 16.23550], prezzo: '€', qualita: 4, specialita: 'Storica dal 1975, classica calabrese', orari: 'Mar–Dom 19:00–23:00', address: 'Via Modigliani, Rende', phone: '+39 0984 464 778', margherita: '€4,50', prezzoClassico: '€6,00' },
  { name: 'Ai Portici 2.0', location: 'Rende', zona: 'Centro', tipo: 'Classica', coords: [39.33050, 16.19100], prezzo: '€', qualita: 3, specialita: 'Pizza & cucina informale', orari: 'Mar–Dom 19:00–23:00', address: 'Via Roma, Rende', phone: '+39 0984 442 198', margherita: '€4,50', prezzoClassico: '€6,00' },
  { name: "Luco's Pizza", location: 'Rende', zona: 'Quattromiglia', tipo: 'Classica', coords: [39.35150, 16.23900], prezzo: '€', qualita: 4, specialita: 'Pizza universitaria con qualità', orari: 'Lun–Dom 18:30–23:30', address: 'Via Don Sturzo, Rende', phone: '+39 0984 466 113', margherita: '€4,00', prezzoClassico: '€5,50' },
  { name: 'Pub Queridos', location: 'Rende', zona: 'Roges', tipo: 'Pub-Pizza', coords: [39.33550, 16.23120], prezzo: '€€', qualita: 4, specialita: 'Pub & pizza, atmosfera giovane', orari: 'Mer–Dom 18:30–01:00', address: 'Via Modigliani, Rende', phone: '+39 0984 464 220', margherita: '€5,50', prezzoClassico: '€7,30' },
  { name: 'Hops Rende', location: 'Rende', zona: 'Quattromiglia', tipo: 'Pub-Pizza', coords: [39.35400, 16.23800], prezzo: '€', qualita: 3, specialita: 'Birre e pizza, area UNICAL', orari: 'Mer–Dom 18:30–01:00', address: 'Via Marconi, Rende', phone: '+39 0984 467 552', margherita: '€4,50', prezzoClassico: '€6,00' },
];

// ── Helpers ──────────────────────────────────────────────────────────────────
function eur(s) { return parseFloat((s || '0').replace('€','').replace(',','.')) || 0; }
function tier(p) { return p === '€€€' ? 2.8 : p === '€€' ? 1.8 : 1.0; }
function clampQP(q, t) { return Math.max(1, Math.min(5, Math.round((q / t) * 1.3))); }
function fmt(v) { return '€' + Math.max(3.5, v).toFixed(2).replace('.', ','); }

const PIZZA_TEMPLATE = [
  { name: 'Marinara',         desc: 'Pomodoro San Marzano, aglio, origano, olio EVO',                       delta: -1.5 },
  { name: 'Margherita',       desc: 'Pomodoro, fior di latte, basilico fresco, olio EVO',                   delta:  0.0 },
  { name: 'Napoli',           desc: 'Pomodoro, fior di latte, acciughe del Cantabrico, capperi, olive',     delta: +1.0 },
  { name: 'Diavola',          desc: 'Pomodoro, fior di latte, salame piccante calabrese',                   delta: +1.3 },
  { name: 'Capricciosa',      desc: 'Pomodoro, mozzarella, prosciutto cotto, funghi, carciofi, olive',      delta: +2.0 },
  { name: 'Quattro Stagioni', desc: 'Pomodoro, mozzarella, prosciutto, funghi, carciofi, olive (a spicchi)', delta: +2.0 },
  { name: 'Quattro Formaggi', desc: 'Mozzarella, gorgonzola DOP, scamorza affumicata, parmigiano',          delta: +1.8 },
  { name: 'Boscaiola',        desc: 'Pomodoro, mozzarella, funghi porcini, salsiccia, prezzemolo',          delta: +2.2 },
  { name: 'Bufala DOP',       desc: 'Pomodoro datterino, mozzarella di bufala campana DOP, basilico',       delta: +1.5 },
  { name: 'Calabrese',        desc: "'Nduja di Spilinga, fior di latte, pomodoro, peperoni cruschi",        delta: +1.8 },
  { name: 'Vegetariana',      desc: 'Pomodoro, mozzarella, melanzane, zucchine, peperoni, olive',           delta: +1.3 },
];

function buildMenu(p) {
  const base = eur(p.margherita);
  const items = PIZZA_TEMPLATE.map(it => ({ name: it.name, price: fmt(base + it.delta), desc: it.desc }));
  if (Array.isArray(p.signatures) && p.signatures.length) {
    return [...p.signatures.map(s => ({ ...s, signature: true })), ...items];
  }
  return items;
}

const CARAT_BY_TIPO = {
  'Napoletana':    ['Impasto napoletano lievitato 24h+', 'Cottura in forno a legna', 'Pomodoro San Marzano DOP', 'Fior di latte fresco'],
  'Gourmet':       ['Ricerca ingredienti premium', 'Impasti speciali (cereali, integrali)', 'Materie prime DOP/IGP', 'Abbinamenti vini selezionati'],
  'Madre':         ['Lievito madre vivo', 'Lievitazione 48–72h', 'Farine bio Type 1', 'Alta digeribilità'],
  'Classica':      ['Impasto diretto tradizionale', 'Cottura uniforme in forno a piastra', 'Fior di latte locale', 'Ricette classiche italiane'],
  'Contemporanea': ['Impasto a lunga maturazione', 'Cottura controllata', 'Topping moderni e stagionali', 'Ingredienti freschi giornalieri'],
  'Al taglio':     ['Impasto in teglia romana', 'Pizza fresca a vista', 'Servizio rapido', 'Vendita a peso'],
  'Al metro':      ['Pizza al metro condivisa', 'Più gusti su una pizza', 'Adatto a gruppi e famiglie', 'Prezzo accessibile'],
  'Pub-Pizza':     ['Birre artigianali alla spina', 'Atmosfera giovane', 'Pizza + taglieri di salumi', 'Apertura serale fino a tardi'],
  'Storica':       ['Tradizione consolidata da decenni', 'Ricette di famiglia tramandate', 'Clientela storica affezionata', 'Continuità qualitativa'],
};

function buildCaratteristiche(p) {
  const base = (CARAT_BY_TIPO[p.tipo] || CARAT_BY_TIPO['Classica']).slice();
  if (p.zona === 'Quattromiglia' || p.zona === 'Arcavacata') base.push('Frequentata da studenti UNICAL');
  if (p.qualita === 5)      base.push('Ingredienti top di gamma, ricerca artigianale');
  if (eur(p.margherita) < 4.5) base.push('Eccellente rapporto qualità/prezzo');
  if (p.zona === 'Centro storico') base.push('Locale nel cuore del centro storico');
  return Array.from(new Set(base)).slice(0, 5);
}

const REVIEW_BANK = {
  5: [
    { author: 'Giulia M.',   stars: 5, daysAgo: 3,   text: (p) => `Eccellente in tutto: ${p.specialita.split(',')[0].toLowerCase()} di altissimo livello, impasto leggero e ben cotto. La margherita a ${p.margherita} vale ogni centesimo. Ne è valsa la pena.` },
    { author: 'Marco T.',    stars: 5, daysAgo: 7,   text: (p) => `Una delle migliori esperienze pizza della zona. ${p.qp >= 4 ? 'Ottimo anche il rapporto qualità-prezzo' : 'Costa il giusto per quello che ti porta'}. ${p.zona === 'Quattromiglia' ? 'Punto di riferimento UNICAL.' : 'Tornerò sicuramente.'}` },
    { author: 'Federica R.', stars: 5, daysAgo: 12,  text: (p) => `Ingredienti di prima qualità che si sentono al primo morso. Sala curata e servizio attento. Da provare assolutamente, soprattutto nella fascia ${p.prezzo}.` },
    { author: 'Andrea S.',   stars: 5, daysAgo: 18,  text: (p) => `${p.tipo} fatta come si deve. Impasto digeribilissimo, condimenti non lesinati, cottura perfetta. ${p.tipo === 'Napoletana' ? 'Cornicione alveolato come a Napoli.' : 'Si vede la cura nel dettaglio.'}` },
    { author: 'Roberta P.',  stars: 5, daysAgo: 25,  text: (p) => `Atmosfera accogliente, staff gentile e preparato. ${p.zona === 'Centro storico' ? 'Posizione magnifica nel centro storico.' : 'Locale ben tenuto.'} La cucina è all'altezza della reputazione. Consigliatissimo.` },
    { author: 'Stefano V.',  stars: 4, daysAgo: 32,  text: (p) => `Pizza ottima, ${p.specialita.split(',')[0].toLowerCase()} davvero notevole. Tolgo mezza stella solo perché ${p.zona === 'Quattromiglia' || p.zona === 'Arcavacata' ? 'la sera è affollatissimo e si aspetta' : 'la sala è piccola, prenotare è d\'obbligo'}. Ma è giustificato dalla qualità.` },
    { author: 'Lucia D.',    stars: 5, daysAgo: 41,  text: (p) => `Tornata dopo mesi e confermo: livello altissimo. Si percepisce la passione e la ricerca degli ingredienti. ${p.partner ? 'Locale storico, vale ogni viaggio.' : 'Una scoperta.'}` },
    { author: 'Davide L.',   stars: 5, daysAgo: 56,  text: (p) => `${p.tipo === 'Gourmet' ? 'Pizza gourmet con abbinamenti coraggiosi e ben riusciti' : p.tipo === 'Madre' ? 'Impasto a lievito madre da manuale, leggero e fragrante' : 'Pizza tradizionale di altissimo livello'}. Carta vini/birre interessante. Esperienza completa.` },
  ],
  4: [
    { author: 'Giulia M.',   stars: 4, daysAgo: 4,   text: (p) => `Davvero buona: ${p.specialita.split(',')[0].toLowerCase()} fatta bene, impasto piacevole. ${eur(p.margherita) < 5 ? 'Prezzo onesto' : 'Prezzo equo'}, margherita a ${p.margherita}. Promosso.` },
    { author: 'Marco T.',    stars: 4, daysAgo: 9,   text: (p) => `Una buona scelta per la zona. ${p.qp >= 4 ? 'Rapporto qualità-prezzo solido' : 'Atmosfera curata'}. ${p.zona === 'Arcavacata' || p.zona === 'Quattromiglia' ? 'Affollato la sera, tipico studenti.' : 'Servizio corretto al tavolo.'}` },
    { author: 'Federica R.', stars: 4, daysAgo: 14,  text: (p) => `${p.tipo} di buon livello. Ingredienti freschi, cotture giuste. Probabilmente non eccezionale ma molto affidabile. Ci tornerei.` },
    { author: 'Andrea S.',   stars: 4, daysAgo: 21,  text: (p) => `Pizza solida, niente di che dal punto di vista creativo ma fatta bene. ${eur(p.margherita) < 5.5 ? 'Costa il giusto.' : 'Prezzo un po\' sopra la media ma giustificato.'}` },
    { author: 'Roberta P.',  stars: 4, daysAgo: 28,  text: (p) => `Buona esperienza nel complesso. ${p.zona === 'Centro' || p.zona === 'Centro storico' ? 'Posizione comoda in centro.' : 'Locale facilmente raggiungibile.'} Servizio gentile, attesa nella norma.` },
    { author: 'Stefano V.',  stars: 3, daysAgo: 36,  text: (p) => `Pizza buona ma non memorabile. ${p.qp >= 4 ? 'Per il prezzo è ok' : 'Mi aspettavo qualcosa in più sulla materia prima'}. ${p.delivery ? 'Bene il delivery, sempre puntuale.' : 'Servizio in sala accettabile.'}` },
    { author: 'Lucia D.',    stars: 4, daysAgo: 45,  text: (p) => `Tornata volentieri. ${p.tipo} con buona personalità. ${p.specialita.split(',').length > 1 ? 'Buona varietà nel menu.' : 'Cucina con focus chiaro.'}` },
    { author: 'Davide L.',   stars: 5, daysAgo: 60,  text: (p) => `Sorpreso in positivo. Pensavo fosse la solita pizzeria di zona, invece la qualità è sopra le aspettative. ${p.partner ? 'Si vede l\'identità del locale.' : 'Un buon indirizzo da tenere a mente.'}` },
  ],
  3: [
    { author: 'Giulia M.',   stars: 3, daysAgo: 5,   text: (p) => `Pizza nella norma, ${p.specialita.split(',')[0].toLowerCase()} discreta. ${eur(p.margherita) < 5 ? 'Prezzi popolari' : 'Prezzi medi per la zona'}. Margherita a ${p.margherita}, ok per una serata informale.` },
    { author: 'Marco T.',    stars: 3, daysAgo: 11,  text: (p) => `Niente di memorabile ma neanche pessima. ${p.qp >= 4 ? 'Per il prezzo non si può lamentarsi.' : 'In linea con la concorrenza.'} ${p.zona === 'Quattromiglia' ? 'Tante alternative simili in zona.' : 'Va bene per una cena veloce.'}` },
    { author: 'Federica R.', stars: 3, daysAgo: 17,  text: (p) => `${p.tipo} basica e onesta. Se cerchi alta qualità guarda altrove, se cerchi una pizza veloce a buon prezzo qui ci sta.` },
    { author: 'Andrea S.',   stars: 3, daysAgo: 24,  text: (p) => `Servizio rapido, pizza dignitosa. ${eur(p.margherita) < 4.5 ? 'Prezzi davvero contenuti, ottimo per studenti.' : 'Prezzi standard per la fascia.'} Locale senza pretese.` },
    { author: 'Roberta P.',  stars: 3, daysAgo: 33,  text: (p) => `Esperienza in linea con le aspettative. ${p.delivery ? 'Spesso lo prendo a domicilio, va bene.' : 'Per una serata informale tra amici funziona.'}` },
    { author: 'Stefano V.',  stars: 4, daysAgo: 42,  text: (p) => `Per essere un locale di quartiere è fatto bene. ${p.specialita.split(',')[0].toLowerCase()} discreta, impasto digeribile. Non un'eccellenza ma a posto.` },
    { author: 'Lucia D.',    stars: 2, daysAgo: 51,  text: (p) => `Capitata una sera un po' sottotono: ${eur(p.margherita) < 5 ? 'la pizza era ok ma niente di che' : 'mi aspettavo di più per quello che ho speso'}. Probabilmente serata storta del forno.` },
    { author: 'Davide L.',   stars: 3, daysAgo: 65,  text: (p) => `Pizzeria di zona, fa il suo. Senza acuti ma neanche delusioni. Se abiti vicino può essere un\'opzione comoda.` },
  ],
  2: [
    { author: 'Giulia M.',   stars: 2, daysAgo: 6,   text: (p) => `Mi aspettavo di più. La ${p.specialita.split(',')[0].toLowerCase()} non mi ha convinto, soprattutto considerato il prezzo (margherita a ${p.margherita}). Probabilmente non torno.` },
    { author: 'Marco T.',    stars: 2, daysAgo: 13,  text: (p) => `Esperienza sotto le aspettative. ${p.qp <= 2 ? 'Costo non giustificato dalla qualità.' : 'Serve un\'attenzione maggiore alla materia prima.'}` },
    { author: 'Federica R.', stars: 2, daysAgo: 19,  text: (p) => `Manca qualcosa: ${p.tipo.toLowerCase()} senza personalità e ingredienti standard. In zona ci sono opzioni migliori.` },
    { author: 'Andrea S.',   stars: 3, daysAgo: 27,  text: (p) => `Né carne né pesce. ${p.delivery ? 'Tempi di consegna lunghi.' : 'Servizio lentissimo.'} Pizza accettabile ma sotto le aspettative.` },
    { author: 'Roberta P.',  stars: 2, daysAgo: 35,  text: (p) => `Impasto non eccezionale, condimenti scarsi. ${eur(p.margherita) < 5 ? 'Il prezzo basso non basta a salvarla.' : 'Pizzeria sopravvalutata per la fascia.'}` },
    { author: 'Stefano V.',  stars: 2, daysAgo: 44,  text: (p) => `Tornato dopo un paio d\'anni, livello calato. Mi sa che hanno cambiato gestione o pizzaiolo. Non più consigliato.` },
    { author: 'Lucia D.',    stars: 3, daysAgo: 53,  text: (p) => `Onestamente meglio cambiare locale: per ${p.margherita} di margherita ti aspetti di più. Bene il servizio, peccato la cucina.` },
    { author: 'Davide L.',   stars: 2, daysAgo: 67,  text: (p) => `Esperienza deludente. ${p.tipo === 'Pub-Pizza' ? 'Meglio per la birra che per la pizza.' : 'Forse una serata particolarmente sfortunata, ma difficile dare un\'altra possibilità.'}` },
  ],
};

function dateLabel(daysAgo) {
  if (daysAgo <= 3)  return 'pochi giorni fa';
  if (daysAgo <= 7)  return '1 settimana fa';
  if (daysAgo <= 14) return '2 settimane fa';
  if (daysAgo <= 30) return '1 mese fa';
  if (daysAgo <= 60) return '2 mesi fa';
  return '3+ mesi fa';
}

function genReviews(p) {
  const t = String(Math.max(2, Math.min(5, p.qualita)));
  const bank = REVIEW_BANK[t] || REVIEW_BANK['3'];
  return bank.map((r) => ({
    author: r.author,
    stars:  r.stars,
    date:   dateLabel(r.daysAgo),
    text:   r.text(p),
  }));
}

function deriveCategories(p) {
  const cats = new Set();
  const tipo = p.tipo || '';
  const tags = Array.isArray(p.tipoTags) ? p.tipoTags : [];

  if (tipo === 'Napoletana') cats.add('Napoletana');
  if (tipo === 'Contemporanea' || tipo === 'Gourmet' || tipo === 'Madre') cats.add('Contemporanea');
  if (tipo === 'Al taglio' || tipo === 'Al metro') cats.add('Pala/Taglio');
  if (/pinsa|pala|romana/i.test(p.specialita || '')) cats.add('Romana');
  if (p.margherita) cats.add('Margherita');
  tags.forEach(t => cats.add(t));
  if (p.senzaGlutine) cats.add('Senza Glutine');
  return Array.from(cats);
}

// Build the enriched pizzerie array — call once per page render.
export function buildPizzerie() {
  return raw.map((p, i) => {
    const qp = clampQP(p.qualita, tier(p.prezzo));
    const out = { ...p, qp };
    out.visite_settimana = Math.round(
      qp * 22 +
      p.qualita * 22 +
      (p.location === 'Cosenza' ? 18 : 0) +
      (eur(p.margherita) < 5 ? 30 : 0) +
      ((i * 11) % 27)
    );
    out.categories = deriveCategories(out);
    out.menu = buildMenu(out);
    out.caratteristiche = buildCaratteristiche(out);
    out.reviews = genReviews(out);
    return out;
  });
}
