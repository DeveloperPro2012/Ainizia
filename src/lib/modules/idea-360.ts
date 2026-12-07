import type { ModuleDef, Option, Question, Section, Text } from "./types.ts";

// Modulo 1: Idea a 360 gradi. Le domande sono in forma impersonale, senza "tu" ne "Lei".
// Ogni domanda ha la sua spiegazione; nelle domande a scelta ogni risposta ha la sua.

const T = (it: string, en: string): Text => ({ it, en });
const O = (value: string, label: Text, help: Text): Option => ({ value, label, help });

const PRO_WARNING = T(
  "Ainizia non dà consulenza legale. Per regole, licenze e autorizzazioni consultare un professionista.",
  "Ainizia does not give legal advice. For rules, licences and permits, consult a professional.",
);

// ---------- A. L'idea ----------
const A: Question[] = [
  {
    id: "a1",
    kind: "text",
    label: T("Qual è l'idea, descritta in una o due frasi?", "What is the idea, described in one or two sentences?"),
    help: T(
      "Una descrizione breve, come se la si spiegasse a un conoscente. Non serve essere precisi: si potrà migliorare dopo. Esempio: «Un servizio che porta la spesa a casa degli anziani del quartiere, ordinabile per telefono.»",
      "A short description, as if explaining the idea to an acquaintance. It does not need to be precise: it can be improved later. Example: “A service that delivers groceries to elderly people in the neighbourhood, ordered by phone.”",
    ),
  },
  {
    id: "a2",
    kind: "text",
    label: T("Come è nata?", "How did it come about?"),
    help: T(
      "Il fatto o il momento da cui è partita l'idea: un problema incontrato, un lavoro svolto, un'osservazione. Serve a capire cosa la motiva. Esempio: «Dopo aver aiutato un parente a ordinare online, è emerso che molte persone non sanno farlo da sole.»",
      "The event or moment the idea started from: a problem met, a job done, an observation. It helps to understand what drives it. Example: “After helping a relative order online, it became clear that many people cannot do it alone.”",
    ),
  },
  {
    id: "a3",
    kind: "single",
    label: T("Che tipo di attività è?", "What kind of business is it?"),
    help: T(
      "Il tipo di attività aiuta a scegliere le domande e i consigli più adatti. In caso di dubbio, scegliere la voce più vicina. Esempio: una pasticceria con vendita online è un negozio.",
      "The type of business helps to choose the most suitable questions and advice. When in doubt, choose the closest option. Example: a bakery with online sales is a shop.",
    ),
    options: [
      O("shop", T("Negozio", "Shop"), T("Si vendono prodotti, di persona o online. Esempio: un negozio di piante o di abbigliamento.", "Products are sold, in person or online. Example: a plant shop or a clothing shop.")),
      O("venue", T("Ristorante o locale", "Restaurant or venue"), T("Si offrono cibo, bevande o un luogo in cui stare. Esempio: un ristorante, un bar, una sala per eventi.", "Food, drinks or a place to be are offered. Example: a restaurant, a bar, an event room.")),
      O("service", T("Servizio", "Service"), T("Si vende il proprio lavoro o quello di altri, non un oggetto. Esempio: ripetizioni, consulenza, pulizie, grafica.", "Work is sold, not an object. Example: tutoring, consulting, cleaning, graphic design.")),
      O("digital", T("Prodotto o software digitale", "Digital product or software"), T("Qualcosa che esiste solo su schermo. Esempio: un'app, un sito con abbonamento, un corso online.", "Something that exists only on screen. Example: an app, a subscription site, an online course.")),
      O("other", T("Altro", "Other"), T("Nessuna delle voci precedenti descrive bene l'attività. Si potrà spiegare meglio nelle altre risposte.", "None of the previous options describes the business well. It can be explained in the other answers.")),
    ],
  },
  {
    id: "a4",
    kind: "text",
    label: T("Perché proprio adesso? Cosa è cambiato che rende l'idea sensata oggi?", "Why now? What has changed that makes the idea make sense today?"),
    help: T(
      "Un cambiamento recente può rendere possibile ciò che prima non lo era: una nuova abitudine, una nuova regola, uno strumento prima costoso. Se non c'è nessun cambiamento, è una risposta valida. Esempio: «Le prenotazioni online sono ormai normali anche tra le persone più anziane.»",
      "A recent change can make possible what was not before: a new habit, a new rule, a tool that used to be expensive. If nothing has changed, that is a valid answer. Example: “Online booking is now normal even among older people.”",
    ),
  },
  {
    id: "a5",
    kind: "single",
    label: T("A che punto è?", "How far along is it?"),
    help: T(
      "Dice a che punto si trova l'idea oggi. Nessuna risposta è migliore delle altre: serve solo a scegliere cosa fare dopo. Esempio: chi ha già un prototipo può passare presto alle prove con i clienti.",
      "It says where the idea stands today. No answer is better than the others: it only helps to choose what to do next. Example: someone with a prototype can move soon to tests with customers.",
    ),
    options: [
      O("idea", T("Solo un'idea", "Just an idea"), T("Esiste solo nella testa o su un foglio. Non è un difetto: quasi tutto parte da qui.", "It exists only in the mind or on paper. This is not a flaw: almost everything starts here.")),
      O("talked", T("Ho già parlato con possibili clienti", "Already talked to possible customers"), T("Ci sono state conversazioni con persone che potrebbero comprare. Anche poche contano, se ricordate bene.", "There have been conversations with people who might buy. Even a few count, if remembered well.")),
      O("prototype", T("Ho già un prototipo", "Already have a prototype"), T("Esiste una prima versione, anche rozza, che si può mostrare o provare. Esempio: una bozza del sito o un campione del prodotto.", "A first version exists, even a rough one, that can be shown or tried. Example: a draft of the site or a product sample.")),
      O("live", T("È già attiva", "Already running"), T("L'attività esiste e ha già dei clienti, anche pochi.", "The business exists and already has customers, even a few.")),
    ],
  },
];

// ---------- B. Il problema ----------
const B: Question[] = [
  {
    id: "b1",
    kind: "text",
    label: T("Qual è il problema che l'idea vuole risolvere?", "What problem does the idea want to solve?"),
    help: T(
      "Il problema di chi comprerebbe, descritto dal suo punto di vista, non la soluzione. Esempio: «Chi ha più di 75 anni fatica a portare la spesa fino a casa.»",
      "The problem of the person who would buy, described from their point of view, not the solution. Example: “People over 75 struggle to carry their shopping home.”",
    ),
  },
  {
    id: "b2",
    kind: "text",
    label: T("Chi ha questo problema?", "Who has this problem?"),
    help: T(
      "Le persone o le aziende che lo vivono davvero. Più è preciso, meglio è. Esempio: «Persone anziane che vivono sole in città senza auto.»",
      "The people or companies that really live with it. The more precise, the better. Example: “Elderly people living alone in a city without a car.”",
    ),
  },
  {
    id: "b3",
    kind: "single",
    label: T("Quanto è sentito?", "How strongly is it felt?"),
    help: T(
      "Quanto pesa il problema per chi lo ha. Un problema urgente spinge a pagare; un fastidio spesso viene sopportato. È una stima, non un giudizio. Esempio: perdere ogni mese una giornata di lavoro è un ostacolo importante.",
      "How heavy the problem is for those who have it. An urgent problem pushes people to pay; an annoyance is often put up with. It is an estimate, not a verdict. Example: losing a working day every month is a major obstacle.",
    ),
    options: [
      O("annoyance", T("Un fastidio", "An annoyance"), T("Dà noia ma si convive senza grandi danni. Esempio: dover cercare un'informazione in più siti.", "It is bothersome but people live with it without much harm. Example: having to search for information on several sites.")),
      O("obstacle", T("Un ostacolo importante", "A major obstacle"), T("Fa perdere tempo o denaro con regolarità. Esempio: compilare a mano ogni mese le stesse pratiche.", "It costs time or money regularly. Example: filling in the same paperwork by hand every month.")),
      O("urgent", T("Un problema urgente", "An urgent problem"), T("Va risolto presto, altrimenti ci sono danni seri. Esempio: una scadenza che blocca l'attività.", "It needs fixing soon, otherwise serious harm follows. Example: a deadline that stops the business.")),
    ],
  },
  {
    id: "b4",
    kind: "text",
    label: T("Come lo si risolve oggi, senza questa idea?", "How is it solved today, without this idea?"),
    help: T(
      "Ogni problema ha già qualche rimedio, anche scomodo: un altro servizio, un parente, un foglio di calcolo, niente. Esempio: «Si chiede aiuto ai vicini o si rinuncia a uscire.»",
      "Every problem already has some remedy, even an awkward one: another service, a relative, a spreadsheet, nothing. Example: “Neighbours are asked for help, or people stay home.”",
    ),
  },
  {
    id: "b5",
    kind: "text",
    label: T("Cosa costa non risolverlo: tempo, soldi, stress?", "What does it cost not to solve it: time, money, stress?"),
    help: T(
      "Il prezzo che si paga per lasciare le cose come stanno. Se possibile, con numeri approssimativi. Esempio: «Circa due ore a settimana e qualche discussione in famiglia.»",
      "The price paid for leaving things as they are. If possible, with rough numbers. Example: “About two hours a week and the odd argument in the family.”",
    ),
  },
  {
    id: "b6",
    kind: "number",
    withText: true,
    userEvidence: true,
    topic: "problem",
    unit: T("persone", "people"),
    visibleIf: { question: "a5", isNot: ["idea"] },
    label: T("Se ne è già parlato con delle persone? Quante e cosa hanno detto?", "Has it been discussed with people already? How many, and what did they say?"),
    help: T(
      "Nel campo numerico, con quante persone si è parlato del problema o dell'idea. Nel testo, cosa hanno detto davvero, anche le critiche. Le conversazioni dirette contano come «dato dell'utente». Esempio: 8 persone; «Cinque hanno detto che pagherebbero, tre non ne vedono il bisogno.»",
      "In the number field, how many people the problem or idea was discussed with. In the text, what they really said, including criticism. Direct conversations count as “user data”. Example: 8 people; “Five said they would pay, three see no need.”",
    ),
  },
];

// ---------- C. Il cliente ----------
const C: Question[] = [
  {
    id: "c1",
    kind: "text",
    topic: "customer",
    label: T("Chi è il cliente tipico: età, lavoro, situazione?", "Who is the typical customer: age, job, situation?"),
    help: T(
      "Una descrizione di una persona concreta, non di «tutti». Esempio: «Donna tra 65 e 80 anni, pensionata, vive sola, usa lo smartphone solo per chiamare.»",
      "A description of a concrete person, not “everyone”. Example: “Woman aged 65 to 80, retired, lives alone, uses a smartphone only for calls.”",
    ),
  },
  {
    id: "c2",
    kind: "text",
    topic: "customer",
    label: T("Dove si trova: una zona precisa, tutta Italia, online?", "Where is the customer: a specific area, all of Italy, online?"),
    help: T(
      "Il luogo dove si trovano i clienti. Una zona piccola è più facile da raggiungere all'inizio. Esempio: «Due quartieri di una sola città.»",
      "The place where the customers are. A small area is easier to reach at the start. Example: “Two neighbourhoods of a single city.”",
    ),
  },
  {
    id: "c3",
    kind: "multi",
    label: T("Dove cerca oggi soluzioni a questo problema?", "Where does the customer look today for solutions to this problem?"),
    help: T(
      "I luoghi dove il cliente va a cercare aiuto. Si possono scegliere più voci. Serve a capire dove farsi trovare. Esempio: Google e passaparola.",
      "The places where the customer goes to look for help. More than one option can be chosen. It helps to understand where to be found. Example: Google and word of mouth.",
    ),
    options: [
      O("google", T("Google", "Google"), T("Si cerca sul web con un motore di ricerca. Esempio: «consegna spesa anziani».", "The customer searches the web with a search engine. Example: “grocery delivery for elderly”.")),
      O("social", T("Social", "Social media"), T("Si chiedono consigli o si guardano pagine e gruppi sui social. Esempio: un gruppo di quartiere.", "The customer asks for advice or follows pages and groups on social media. Example: a neighbourhood group.")),
      O("wordofmouth", T("Passaparola", "Word of mouth"), T("Ci si affida a amici, parenti e conoscenti. Esempio: «Chi conosce una persona fidata?»", "The customer relies on friends, relatives and acquaintances. Example: “Does anyone know someone reliable?”")),
      O("stores", T("Negozi", "Shops"), T("Si va di persona in un negozio o in un ufficio. Esempio: chiedere in farmacia.", "The customer goes in person to a shop or office. Example: asking at the pharmacy.")),
      O("other", T("Altro", "Other"), T("Un canale non elencato: riviste, associazioni, enti pubblici.", "A channel not listed: magazines, associations, public bodies.")),
    ],
  },
  {
    id: "c4",
    kind: "single",
    topic: "customer",
    label: T("Quanto spende già per risolverlo?", "How much does the customer already spend to solve it?"),
    help: T(
      "Chi già spende per il problema è più disposto a pagare una soluzione migliore. È una stima da verificare, non un dato. Esempio: «Poco» se ci si affida a un servizio da pochi euro al mese.",
      "Someone who already spends on the problem is more willing to pay for a better solution. It is an estimate to verify, not a fact. Example: “Little” if a service of a few euros a month is used.",
    ),
    options: [
      O("nothing", T("Niente", "Nothing"), T("Oggi non si paga nulla: il problema si sopporta o si risolve da soli.", "Nothing is paid today: the problem is put up with or solved alone.")),
      O("little", T("Poco", "Little"), T("Qualche spesa occasionale. Esempio: qualche euro al mese o una cifra una tantum.", "Some occasional spending. Example: a few euros a month or a one-off amount.")),
      O("much", T("Molto", "A lot"), T("Una spesa regolare e importante per il budget di quella persona o azienda.", "A regular and significant expense for that person's or company's budget.")),
    ],
  },
  {
    id: "c5",
    kind: "single",
    label: T("Chi decide l'acquisto: la stessa persona che usa il prodotto o un'altra?", "Who decides the purchase: the same person who uses the product, or someone else?"),
    help: T(
      "A volte chi usa e chi paga sono persone diverse. Esempio: un'app per anziani può essere acquistata dai figli.",
      "Sometimes the user and the buyer are different people. Example: an app for elderly people may be bought by their children.",
    ),
    options: [
      O("same", T("La stessa persona", "The same person"), T("Chi usa il prodotto sceglie e paga. Il messaggio va rivolto a quella persona.", "The user chooses and pays. The message should speak to that person.")),
      O("other", T("Un'altra persona", "Someone else"), T("Chi paga non è chi usa. Esempio: i figli per i genitori, l'azienda per i dipendenti.", "The buyer is not the user. Example: children for their parents, a company for its employees.")),
      O("both", T("Dipende dai casi", "It depends"), T("Succedono entrambe le cose, a seconda del cliente.", "Both happen, depending on the customer.")),
    ],
  },
  {
    id: "c6",
    kind: "single",
    label: T("I clienti sono privati, aziende o entrambi?", "Are the customers individuals, companies or both?"),
    help: T(
      "Vendere a privati e a aziende richiede modi e tempi diversi. Per i privati decide una persona in fretta; per le aziende spesso più persone, con più tempo. Esempio: un negozio di quartiere vende ai privati, un gestionale vende alle aziende.",
      "Selling to individuals and to companies needs different methods and timing. For individuals one person decides quickly; for companies often several people decide, over more time. Example: a local shop sells to individuals, management software sells to companies.",
    ),
    options: [
      O("private", T("Privati", "Individuals"), T("Persone che comprano per sé o per la famiglia.", "People buying for themselves or their family.")),
      O("business", T("Aziende", "Companies"), T("Imprese, negozi o professionisti che comprano per il lavoro.", "Businesses, shops or professionals buying for work.")),
      O("both", T("Entrambi", "Both"), T("Si vende sia a privati sia a aziende.", "Sales go to both individuals and companies.")),
    ],
  },
];

// ---------- D. La soluzione ----------
const D: Question[] = [
  {
    id: "d1",
    kind: "text",
    label: T("Cosa si offre, in concreto?", "What is offered, concretely?"),
    help: T(
      "Cosa riceve il cliente, in modo pratico. Esempio: «Una consegna a domicilio due volte a settimana, con una telefonata per ordinare.»",
      "What the customer receives, in practical terms. Example: “A home delivery twice a week, with a phone call to order.”",
    ),
  },
  {
    id: "d2",
    kind: "text",
    label: T("In cosa è diverso da ciò che esiste già?", "How is it different from what already exists?"),
    help: T(
      "La differenza che un cliente noterebbe. Se non ce ne sono, è utile dirlo. Esempio: «Si ordina a voce, senza app, e la consegna la fa sempre la stessa persona.»",
      "The difference a customer would notice. If there is none, it helps to say so. Example: “Orders are placed by voice, without an app, and delivery is always by the same person.”",
    ),
  },
  {
    id: "d3",
    kind: "text",
    label: T("Qual è la versione più semplice che avrebbe già valore per un cliente?", "What is the simplest version that would already have value for a customer?"),
    help: T(
      "La versione minima, da fare per prima. Meglio poco e fatto bene. Esempio: «Una sola consegna alla settimana, in un solo quartiere.»",
      "The minimum version, to do first. Better a little done well. Example: “One delivery a week, in one neighbourhood only.”",
    ),
  },
  {
    id: "d4",
    kind: "text",
    label: T("Cosa non si farà, almeno all'inizio?", "What will not be done, at least at the start?"),
    help: T(
      "Le cose lasciate fuori di proposito per restare semplici. Esempio: «Niente app, niente consegne di sera, niente altri quartieri.»",
      "Things left out on purpose to stay simple. Example: “No app, no evening deliveries, no other neighbourhoods.”",
    ),
  },
  {
    id: "d5",
    kind: "multi",
    label: T("Come il cliente ottiene il risultato: di persona, online, per consegna, in abbonamento?", "How does the customer get the result: in person, online, by delivery, by subscription?"),
    help: T(
      "Il modo in cui il servizio arriva al cliente. Si possono scegliere più voci. Esempio: consegna a domicilio e abbonamento.",
      "The way the service reaches the customer. More than one option can be chosen. Example: home delivery and subscription.",
    ),
    options: [
      O("inperson", T("Di persona", "In person"), T("Il cliente e chi offre il servizio si incontrano. Esempio: una lezione in studio.", "Customer and provider meet. Example: a lesson in an office.")),
      O("online", T("Online", "Online"), T("Tutto avviene a distanza, su schermo. Esempio: una videochiamata o un sito.", "Everything happens remotely, on screen. Example: a video call or a website.")),
      O("delivery", T("Per consegna", "By delivery"), T("Qualcosa viene portato o spedito al cliente. Esempio: un pacco o una consegna a casa.", "Something is brought or shipped to the customer. Example: a parcel or a home delivery.")),
      O("subscription", T("In abbonamento", "By subscription"), T("Il cliente paga a intervalli regolari per continuare a usare il servizio.", "The customer pays at regular intervals to keep using the service.")),
    ],
  },
];

// ---------- E. Mercato e concorrenza ----------
const E: Question[] = [
  {
    id: "e1",
    kind: "text",
    topic: "competition",
    label: T("Chi offre già qualcosa di simile? Anche nomi approssimativi.", "Who already offers something similar? Rough names are fine."),
    help: T(
      "Aziende, negozi o app che il cliente potrebbe scegliere al posto dell'idea. Anche soluzioni indirette contano. Non si inventino nomi: se non se ne conoscono, scrivere «Non lo so». Esempio: «Un supermercato con consegna a domicilio, il negozio di quartiere.»",
      "Companies, shops or apps the customer might choose instead of the idea. Indirect solutions count too. Names should not be invented: if none are known, answer “I don't know”. Example: “A supermarket with home delivery, the local shop.”",
    ),
  },
  {
    id: "e2",
    kind: "text",
    topic: "competition",
    label: T("Perché un cliente dovrebbe scegliere questa idea e non le alternative?", "Why should a customer choose this idea and not the alternatives?"),
    help: T(
      "Il motivo di scelta secondo chi ha l'idea. Resta un'ipotesi finché non lo confermano i clienti. Esempio: «Perché la consegna è fatta sempre dalla stessa persona di cui ci si fida.»",
      "The reason to choose, according to whoever has the idea. It remains a hypothesis until customers confirm it. Example: “Because delivery is always by the same trusted person.”",
    ),
  },
  {
    id: "e3",
    kind: "number-source",
    withText: true,
    topic: "market",
    unit: T("clienti o euro", "customers or euros"),
    label: T("Quanto è grande il mercato, secondo l'utente?", "How big is the market, according to the user?"),
    help: T(
      "Una stima di quanti potenziali clienti ci sono, o di quanto spendono in totale. Nel testo, specificare cosa indica il numero. Se c'è un link a una fonte, inserirlo: senza fonte il numero resta un'ipotesi non verificata. Dati inventati non servono: meglio «Non lo so». Esempio: 12000, «anziani soli nella città»; fonte: pagina di un istituto di statistica.",
      "An estimate of how many potential customers there are, or how much they spend in total. In the text, say what the number refers to. If there is a link to a source, enter it: without a source the number remains an unverified hypothesis. Invented data is of no use: “I don't know” is better. Example: 12000, “elderly people living alone in the city”; source: a statistics institute page.",
    ),
  },
  {
    id: "e4",
    kind: "text",
    warning: PRO_WARNING,
    label: T("Ci sono regole, licenze o autorizzazioni da conoscere?", "Are there rules, licences or permits to know about?"),
    help: T(
      "Alcune attività richiedono permessi, iscrizioni o rispettano regole particolari (cibo, salute, finanza, minori). Scrivere ciò che si sa. Se non se ne sa nulla, rispondere «Non lo so»: sarà segnalato come cosa da verificare. Esempio: «Per vendere cibo serve un'autorizzazione sanitaria.»",
      "Some businesses need permits, registrations or follow special rules (food, health, finance, minors). Write what is known. If nothing is known, answer “I don't know”: it will be flagged as something to check. Example: “Selling food requires a health authorisation.”",
    ),
  },
];

// ---------- F. Modello economico ----------
const F: Question[] = [
  {
    id: "f1",
    kind: "multi",
    label: T("Come guadagna l'attività?", "How does the business make money?"),
    help: T(
      "Il modo in cui entrano i soldi. Si possono scegliere più voci. Esempio: vendita singola e abbonamento.",
      "The way money comes in. More than one option can be chosen. Example: one-off sale and subscription.",
    ),
    options: [
      O("oneoff", T("Vendita singola", "One-off sale"), T("Il cliente paga una volta per ogni acquisto. Esempio: un prodotto o una prestazione.", "The customer pays once per purchase. Example: a product or a job.")),
      O("subscription", T("Abbonamento", "Subscription"), T("Il cliente paga a intervalli regolari. Esempio: una quota mensile.", "The customer pays at regular intervals. Example: a monthly fee.")),
      O("commission", T("Commissione", "Commission"), T("Si trattiene una parte di una vendita fatta da altri. Esempio: il 10% di ogni prenotazione.", "A share of a sale made by others is kept. Example: 10% of every booking.")),
      O("ads", T("Pubblicità", "Advertising"), T("Altri pagano per essere mostrati agli utenti. Richiede molti utenti per rendere.", "Others pay to be shown to users. It needs many users to pay off.")),
      O("ondemand", T("Servizio su richiesta", "On-demand service"), T("Il lavoro viene fatto e pagato quando il cliente lo chiede. Esempio: un preventivo per ogni lavoro.", "Work is done and paid for when the customer asks. Example: a quote for each job.")),
    ],
  },
  {
    id: "f2",
    kind: "number-source",
    withText: true,
    topic: "price",
    unit: T("€", "€"),
    label: T("Quale prezzo si ipotizza e perché?", "What price is assumed, and why?"),
    help: T(
      "Nel campo numerico, il prezzo in euro per ogni vendita o per ogni mese. Nel testo, il motivo della scelta. Se il prezzo deriva da un confronto con altri, inserire il link. Resta un'ipotesi finché i clienti non lo confermano. Esempio: 25; «In linea con altri servizi simili della zona.»",
      "In the number field, the price in euros per sale or per month. In the text, the reason for the choice. If the price comes from a comparison with others, enter the link. It remains a hypothesis until customers confirm it. Example: 25; “In line with other similar services in the area.”",
    ),
  },
  {
    id: "f3",
    kind: "text",
    label: T("Quali sono i costi principali?", "What are the main costs?"),
    help: T(
      "Le spese più grandi per far funzionare l'attività: strumenti, materiali, persone, spazi, pubblicità. Esempio: «Carburante, un furgone in affitto, il tempo di due persone.»",
      "The largest expenses to run the business: tools, materials, people, premises, advertising. Example: “Fuel, a rented van, the time of two people.”",
    ),
  },
  {
    id: "f4",
    kind: "number",
    topic: "price",
    unit: T("clienti", "customers"),
    visibleIf: { question: "f3", answered: true },
    label: T("Quanti clienti servirebbero per coprire i costi?", "How many customers would be needed to cover the costs?"),
    help: T(
      "Un calcolo semplice: i costi del periodo divisi per il guadagno medio per cliente. Un numero approssimativo basta. Esempio: costi 600 € al mese, guadagno 20 € a cliente: 30 clienti.",
      "A simple calculation: the costs of the period divided by the average earnings per customer. A rough number is enough. Example: costs €600 a month, earnings €20 per customer: 30 customers.",
    ),
  },
  {
    id: "f5",
    kind: "single",
    topic: "price",
    label: T("In quanto tempo si spera di arrivare ai primi guadagni?", "How soon is the first income hoped for?"),
    help: T(
      "È una speranza, non una previsione. Aiuta a capire quanto budget e pazienza servono. Esempio: se i costi fissi sono alti, 3 mesi sono poco realistici.",
      "It is a hope, not a forecast. It helps to understand how much budget and patience are needed. Example: if fixed costs are high, 3 months is not very realistic.",
    ),
    options: [
      O("3m", T("Entro 3 mesi", "Within 3 months"), T("Servono clienti presto. Adatto a servizi semplici da vendere subito.", "Customers are needed soon. Suited to simple services that can be sold right away.")),
      O("6m", T("Entro 6 mesi", "Within 6 months"), T("Il tempo per preparare e trovare i primi clienti.", "Time to prepare and find the first customers.")),
      O("12m", T("Entro 12 mesi", "Within 12 months"), T("Serve pazienza e un budget che regga un anno.", "Patience is needed, and a budget that lasts a year.")),
      O("longer", T("Oltre 12 mesi", "More than 12 months"), T("Un progetto lungo, in cui i primi guadagni arrivano tardi.", "A long project, in which the first income comes late.")),
    ],
  },
];

// ---------- G. La persona e le risorse ----------
const G: Question[] = [
  {
    id: "g1",
    kind: "text",
    label: T("Quali competenze utili sono già presenti?", "Which useful skills are already present?"),
    help: T(
      "Ciò che si sa già fare e serve all'idea: esperienza nel settore, un mestiere, strumenti digitali. Esempio: «Dieci anni di lavoro in un negozio di alimentari.»",
      "What is already known and useful for the idea: experience in the field, a trade, digital tools. Example: “Ten years working in a grocery shop.”",
    ),
  },
  {
    id: "g2",
    kind: "text",
    label: T("Quali mancano?", "Which are missing?"),
    help: T(
      "Le competenze che servono e non ci sono ancora: si può impararle, delegarle o cercare un socio. Esempio: «Contabilità e uso dei social.»",
      "The skills needed that are not there yet: they can be learned, delegated, or covered by a partner. Example: “Bookkeeping and use of social media.”",
    ),
  },
  {
    id: "g3",
    kind: "single",
    label: T("Quanto tempo a settimana è disponibile?", "How much time per week is available?"),
    help: T(
      "Il tempo che si può dedicare davvero, non quello sperato. Cambia ciò che è realistico fare. Esempio: con 5 ore a settimana conviene partire da una cosa sola.",
      "The time that can really be devoted, not the hoped-for amount. It changes what is realistic. Example: with 5 hours a week it is better to start with one thing only.",
    ),
    options: [
      O("lt5", T("Meno di 5 ore", "Under 5 hours"), T("Un impegno leggero, ad esempio la sera o nel fine settimana.", "A light commitment, for example evenings or weekends.")),
      O("5to15", T("Da 5 a 15 ore", "5 to 15 hours"), T("Un secondo lavoro leggero, accanto ad altri impegni.", "A light second job alongside other commitments.")),
      O("15to30", T("Da 15 a 30 ore", "15 to 30 hours"), T("Un impegno importante, quasi a tempo pieno.", "A significant commitment, close to full time.")),
      O("gt30", T("Oltre 30 ore", "Over 30 hours"), T("Un impegno a tempo pieno.", "A full-time commitment.")),
    ],
  },
  {
    id: "g4",
    kind: "single",
    label: T("Quale budget iniziale è disponibile?", "What starting budget is available?"),
    help: T(
      "I soldi che si possono investire senza mettere a rischio le spese di casa. Non è un giudizio: molte idee partono con poco. Esempio: un sito semplice e un dominio costano poche decine di euro.",
      "The money that can be invested without risking household expenses. It is not a verdict: many ideas start with little. Example: a simple site and a domain cost a few tens of euros.",
    ),
    options: [
      O("none", T("Nessuno", "None"), T("Si parte senza spendere. Si possono usare strumenti gratuiti.", "Starting without spending. Free tools can be used.")),
      O("lt500", T("Fino a 500 €", "Up to €500"), T("Un piccolo budget per strumenti e prime prove.", "A small budget for tools and first tests.")),
      O("500to5000", T("Da 500 a 5.000 €", "€500 to €5,000"), T("Un budget che permette un primo prototipo e qualche prova di vendita.", "A budget that allows a first prototype and some sales tests.")),
      O("gt5000", T("Oltre 5.000 €", "Over €5,000"), T("Un budget più ampio, da gestire con attenzione.", "A larger budget, to be managed carefully.")),
    ],
  },
  {
    id: "g5",
    kind: "text",
    label: T("Ci sono aiuti (soci, familiari) o vincoli (lavoro, impegni)?", "Is there help (partners, relatives) or constraints (job, commitments)?"),
    help: T(
      "Chi può dare una mano e cosa limita il tempo o le scelte. Esempio: «Un familiare aiuta con le consegne; un lavoro a tempo pieno limita i giorni disponibili.»",
      "Who can help and what limits time or choices. Example: “A relative helps with deliveries; a full-time job limits the days available.”",
    ),
  },
];

// ---------- H. Rischi e obiettivi ----------
const H: Question[] = [
  {
    id: "h1",
    kind: "single",
    warning: T(
      "I dati personali hanno regole precise. Per la loro gestione consultare un professionista.",
      "Personal data is subject to specific rules. For handling it, consult a professional.",
    ),
    label: T("Verranno trattati dati personali dei clienti?", "Will customers' personal data be handled?"),
    help: T(
      "Sono dati personali nomi, email, telefoni, indirizzi, foto e qualsiasi informazione che identifica una persona. Anche un semplice modulo di contatto li raccoglie. Esempio: un modulo di prenotazione con nome e telefono.",
      "Personal data includes names, emails, phone numbers, addresses, photos and any information that identifies a person. Even a simple contact form collects them. Example: a booking form with name and phone number.",
    ),
    options: [
      O("yes", T("Sì", "Yes"), T("Si raccolgono o si conservano dati dei clienti. Servono regole di privacy e misure di sicurezza.", "Customer data is collected or stored. Privacy rules and security measures are needed.")),
      O("no", T("No", "No"), T("Nessun dato che identifichi una persona. Se in seguito qualcosa cambia, va riconsiderato.", "No data that identifies a person. If something changes later, it should be reconsidered.")),
    ],
  },
  {
    id: "h2",
    kind: "text",
    label: T("Cosa potrebbe far fallire l'idea?", "What could make the idea fail?"),
    help: T(
      "I rischi che si temono, anche se improbabili. Nominarli è il primo passo per ridurli. Esempio: «Pochi clienti disposti a pagare; costi di consegna troppo alti.»",
      "The risks that are feared, even unlikely ones. Naming them is the first step to reducing them. Example: “Few customers willing to pay; delivery costs too high.”",
    ),
  },
  {
    id: "h3",
    kind: "text",
    label: T("Cosa renderebbe l'idea difficile da copiare?", "What would make the idea hard to copy?"),
    help: T(
      "Ciò che un concorrente non può replicare facilmente: relazioni, esperienza, dati, una zona. Se non c'è nulla, è una risposta onesta. Esempio: «La fiducia costruita con i clienti del quartiere.»",
      "What a competitor cannot easily replicate: relationships, experience, data, a territory. If there is nothing, that is an honest answer. Example: “The trust built with the neighbourhood's customers.”",
    ),
  },
  {
    id: "h4",
    kind: "text",
    label: T("Come si misura il successo a 6 e a 12 mesi, in numeri?", "How is success measured at 6 and 12 months, in numbers?"),
    help: T(
      "Obiettivi che si possono contare. Sono obiettivi, non previsioni. Esempio: «A 6 mesi 20 clienti fissi; a 12 mesi 60 clienti e le spese coperte.»",
      "Goals that can be counted. They are goals, not forecasts. Example: “At 6 months 20 regular customers; at 12 months 60 customers and costs covered.”",
    ),
  },
  {
    id: "h5",
    kind: "text",
    label: T("Cosa si farebbe se l'idea non funzionasse?", "What would be done if the idea did not work?"),
    help: T(
      "Un piano B o un limite oltre il quale fermarsi. Esempio: «Se dopo sei mesi non ci sono 10 clienti, si cambia zona o si chiude.»",
      "A plan B, or a limit beyond which to stop. Example: “If there are not 10 customers after six months, change area or stop.”",
    ),
  },
];

const section = (id: string, title: Text, questions: Question[], free = false): Section => ({
  id,
  title,
  questions,
  ...(free ? { free: true } : {}),
});

export const IDEA_360: ModuleDef = {
  id: "idea",
  title: T("Idea a 360°", "Idea in the round"),
  sections: [
    section("a", T("A. L'idea", "A. The idea"), A, true),
    section("b", T("B. Il problema", "B. The problem"), B),
    section("c", T("C. Il cliente", "C. The customer"), C),
    section("d", T("D. La soluzione", "D. The solution"), D),
    section("e", T("E. Mercato e concorrenza", "E. Market and competition"), E),
    section("f", T("F. Modello economico", "F. Business model"), F),
    section("g", T("G. La persona e le risorse", "G. The person and resources"), G),
    section("h", T("H. Rischi e obiettivi", "H. Risks and goals"), H),
  ],
};
