// Restaurant Information
export const restaurantInfo = {
  name: "L'Osteria di Frate Tac",
  subtitle: "Braceria · Pizzeria · Arrosticini",
  address: "Str. Vecchia della Madonna, 14, 65125 Pescara PE, Italia",
  phone: "+39 085 212 0580",
  phoneLink: "tel:+390852120580",
  rating: 4.1,
  reviewCount: 1700,
  hours: {
    default: "16:00 - 00:00",
    monday: "19:30 - 00:00"
  },
  social: {
    instagram: "https://www.instagram.com/osteria_frate_tac/",
    facebook: "https://www.facebook.com/osteriafratetac"
  },
  googleMapsUrl: "https://www.google.com/maps/dir/?api=1&destination=Str.+Vecchia+della+Madonna,+14,+65125+Pescara+PE,+Italia",
  googleMapsEmbed: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2915.1234567890123!2d14.2!3d42.45!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zNDLCsDI3JzAwLjAiTiAxNMKwMTInMDAuMCJF!5e0!3m2!1sit!2sit!4v1234567890123"
};

// Menu Categories with items
export const menuData = {
  antipasti: {
    name: "Gli Antipasti",
    items: [
      { name: "Prosciutto tagliato a coltello", description: "Formaggio e fritteline per 2 persone", price: "10,00" },
      { name: "Tagliere \"Frate Tac\"", description: "Per 2 persone - salumi, formaggi misti, fritteline e antipasti caldi", price: "15,00" },
      { name: "Antipasto \"Frate Tac\"", description: "Per 2/3 persone", price: "20,00" },
      { name: "\"Frate Tac\"", description: "Prosciutto, coppie, supplì, verdure grigliate, polentina fritta, formaggio, tramezzini", price: "12,00" },
      { name: "Fritteline con crudo, mortadella", description: "", price: "6,00" },
      { name: "Fritteline", description: "", price: "3,00" },
      { name: "Patatine \"Frate Tac\"", description: "", price: "3,50" },
      { name: "Olive ascolane", description: "6 pezzi", price: "4,00" },
      { name: "Crocchette \"Frate Tac\"", description: "2 pezzi", price: "2,00" },
      { name: "Supplì \"Frate Tac\"", description: "2 pezzi", price: "3,00" },
      { name: "Focaccia Bruschetta", description: "Sottaceto, provola, pancetta grigliata, stracciatella, pomodoro", price: "10,00" }
    ]
  },
  contorni: {
    name: "I Contorni",
    items: [
      { name: "Insalata mista / verde", description: "", price: "3,00" },
      { name: "Verdure di stagione", description: "", price: "3,50" },
      { name: "Verdure grigliate", description: "", price: "3,50" },
      { name: "Patate al forno", description: "", price: "3,00" }
    ]
  },
  crudiCarne: {
    name: "Crudi di Carne \"Frate Tac\"",
    items: [
      { name: "Tartare punta di coltello", description: "200 gr.", price: "15,00" },
      { name: "Tartare punta di coltello", description: "Con burrata di bufala, crema di grana e granella di pistacchio (200 gr.)", price: "23,00" },
      { name: "Carpaccio di Black Angus", description: "", price: "13,00" },
      { name: "Crudo di terra", description: "Tartare e carpacci misti per 1/2 persone", price: "25,00" }
    ]
  },
  hamburger: {
    name: "Il nostro HAMBURGER",
    items: [
      { name: "Hamburger \"Frate Tac\"", description: "Angus Grain feed a punta di coltello con patata al forno", price: "15,00" }
    ]
  },
  arrosti: {
    name: "I nostri Arrosti",
    items: [
      { name: "Medaglione di \"Angus Grain Feed\"", description: "Min. 400 gr.", price: "30,00" },
      { name: "Medaglione di \"Sashi Finlandia\"", description: "Min. 400 gr.", price: "36,00" },
      { name: "Costata / T-Bone", description: "Min. 800 gr.", price: "50,00" },
      { name: "Filetto di scottona", description: "Min. 300 gr.", price: "20,00" }
    ]
  },
  tagliate: {
    name: "Le nostre Tagliate 100% naturali",
    items: [
      { name: "Tagliata di Angus", description: "Circa 350 gr. con rosmarino, patate, yogurt, erba cipollina", price: "20,00" },
      { name: "Tagliata di Angus", description: "Circa 350 gr. con crema di pistacchio, granella di pistacchio", price: "23,00" },
      { name: "Tagliata di Angus", description: "Circa 350 gr. con germe di grano, erba cipollina, granella di pistacchio", price: "25,00" }
    ]
  },
  arrosticini: {
    name: "Arrosticini \"Frate Tac\"",
    items: [
      { name: "Arrosticini fatti a mano", description: "Min. 5 pezzi", price: "1,20/pz" },
      { name: "Arrosticini di fegato", description: "Min. 5 pezzi", price: "1,10/pz" }
    ]
  },
  pizze: {
    name: "Le Nostre Pizze",
    items: [
      { name: "Margherita", description: "Pomodoro, fior di latte, olio evo", price: "6,00" },
      { name: "Marinara", description: "Pomodoro, aglio, origano, olio evo", price: "4,00" },
      { name: "4 Formaggi", description: "Indivia, gorgonzola, provola, fior di latte, olio evo", price: "8,00" },
      { name: "Boscaiola", description: "Fior di latte, speck, tartufo, panna, olio evo", price: "9,00" },
      { name: "Bufala", description: "Bufala, pomodoro, basilico, olio evo", price: "8,00" },
      { name: "Napoletana", description: "Pomodoro, fior di latte, acciughe, capperi, olio evo", price: "8,00" },
      { name: "Diavola", description: "Pomodoro, fior di latte, salamino, olio evo", price: "8,00" },
      { name: "Wurstel e Patatine", description: "Fior di latte, wurstel, patatine, olio evo", price: "8,00" },
      { name: "Capricciosa", description: "Pomodoro, fior di latte, olive nere, carciofi, cotta, funghi champignon, olio evo", price: "8,00" },
      { name: "Patate e Salsiccia", description: "Fior di latte, patate, salsiccia, olio evo", price: "8,00" },
      { name: "Vegetariana", description: "Fior di latte, verdure di stagione, olio evo", price: "9,00" },
      { name: "Regina Margherita", description: "Bufala, pomodorini, basilico, olio evo", price: "9,00" }
    ]
  },
  calzoni: {
    name: "Calzoni",
    items: [
      { name: "Fra Bee", description: "Mozzarella, p. cotto, funghi, fiore di zucca, olio evo", price: "8,00" },
      { name: "Fra Be Be", description: "Sottile croccante, funghi, fiore di zucca, olio evo", price: "9,00" }
    ]
  },
  pizzeFrate: {
    name: "Pizze del Frate",
    items: [
      { name: "Fra Rufo", description: "Mozzarella, pomodoro, parmigiano, basilico, olio evo", price: "11,00" },
      { name: "Fra Ghiaccio", description: "Mozzarella, p. cotto, funghi, burrata, zucchine, trifolati di bufala, p. grana, olio evo", price: "11,00" },
      { name: "Fra Cashimir", description: "Mozzarella, p. cotto, funghi, olive, grana, scamorza affumicata, olio evo", price: "11,00" },
      { name: "Fra Simone", description: "Mozzarella, p. cotto, crema di ganoche, hamburger di Angus, pomodoro, p. grana, basilico, olio evo", price: "14,00" },
      { name: "Fra Tarvis", description: "Mozzarella, patatine, pomodoro giallo, melanzane, scamorza, burrata, p. grana, olio evo", price: "12,00" },
      { name: "Fritto-Tac", description: "Patatine, scamorza, polpettine di manzo, yogurt, grana, olio evo", price: "11,00" },
      { name: "Fra Ussaro", description: "Mozzarella, prosciutto di Parma, bocconcini, cialda di grana, arrabbiata", price: "12,50" }
    ]
  },
  dolci: {
    name: "I Dolci",
    items: [
      { name: "Sorbetto al Limone", description: "", price: "3,00" },
      { name: "Tiramisù", description: "", price: "4,00" },
      { name: "Panna cotta cioccolato, caramello", description: "", price: "5,00" },
      { name: "Panna cotta frutti di bosco freschi", description: "", price: "5,00" },
      { name: "Torta di ricotta di bufala e pera", description: "", price: "5,00" },
      { name: "Sfogliatelli", description: "", price: "5,00" }
    ]
  },
  bevande: {
    name: "Le Bevande",
    items: [
      { name: "Acqua liscia/frizzante 1 Lt", description: "", price: "2,00" },
      { name: "Coca Cola in vetro 0.33 Lt", description: "", price: "2,50" },
      { name: "Fanta 0.33 Lt", description: "", price: "2,50" },
      { name: "Sprite lattina", description: "", price: "2,50" },
      { name: "Coca Cola 1 Lt", description: "", price: "4,50" }
    ]
  },
  birre: {
    name: "Le nostre Birre",
    items: [
      { name: "Auerbrau Pils Bio", description: "Birra tedesca con delicata luppolatura amara e note aromatiche fini", price: "3,50 (0.33Lt) / 5,00 (0.50Lt)" },
      { name: "Riegele Keller", description: "Colore ambrato con note di caramello", price: "3,50 (0.33Lt) / 5,00 (0.50Lt)" },
      { name: "Riegele Bayerisch Ale", description: "Colore dorato con note di luppolo floreale", price: "4,00 (0.33Lt) / 11,00 (1Lt)" },
      { name: "Ciney Brune", description: "Birra belga scura con aroma di malto torrefatto", price: "4,50 (0.33Lt) / 13,00 (1Lt)" }
    ]
  }
};

// Menu categories order for navigation
export const menuCategories = [
  { key: "antipasti", name: "Antipasti" },
  { key: "contorni", name: "Contorni" },
  { key: "crudiCarne", name: "Crudi di Carne" },
  { key: "hamburger", name: "Hamburger" },
  { key: "arrosti", name: "Arrosti" },
  { key: "tagliate", name: "Tagliate" },
  { key: "arrosticini", name: "Arrosticini" },
  { key: "pizze", name: "Pizze" },
  { key: "calzoni", name: "Calzoni" },
  { key: "pizzeFrate", name: "Pizze del Frate" },
  { key: "dolci", name: "Dolci" },
  { key: "bevande", name: "Bevande" },
  { key: "birre", name: "Birre" }
];

// Featured dishes for homepage
export const featuredDishes = [
  {
    name: "Arrosticini fatti a mano",
    description: "I nostri famosi arrosticini preparati artigianalmente",
    price: "1,20€/pz",
    image: "https://images.unsplash.com/photo-1720945977615-5f4b56ea21f7?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2NzZ8MHwxfHNlYXJjaHwzfHxtZWF0JTIwc2tld2VycyUyMGZpcmV8ZW58MHx8fHwxNzc1MjQ0Nzc2fDA&ixlib=rb-4.1.0&q=85&w=600"
  },
  {
    name: "Pizza Margherita",
    description: "Pomodoro, fior di latte, olio evo",
    price: "6,00€",
    image: "https://images.pexels.com/photos/29609013/pexels-photo-29609013.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940"
  },
  {
    name: "Tagliata di Angus",
    description: "350 gr. con crema di pistacchio",
    price: "23,00€",
    image: "https://images.unsplash.com/photo-1698750397798-bd69f455cf9c?crop=entropy&cs=srgb&fm=jpg&w=600&q=85"
  },
  {
    name: "Tiramisù",
    description: "Il classico dolce italiano",
    price: "4,00€",
    image: "https://images.pexels.com/photos/6147818/pexels-photo-6147818.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940"
  }
];

// Static reviews
export const reviews = [
  {
    id: 1,
    author: "Marco R.",
    rating: 5,
    text: "Arrosticini spettacolari! Ambiente rustico e accogliente, personale gentilissimo. Ci tornerò sicuramente.",
    date: "2 settimane fa"
  },
  {
    id: 2,
    author: "Giulia P.",
    rating: 5,
    text: "La tagliata di Angus era perfetta, cotta al punto giusto. Ottimo rapporto qualità-prezzo.",
    date: "1 mese fa"
  },
  {
    id: 3,
    author: "Francesco L.",
    rating: 4,
    text: "Pizza buonissima e croccante. Un po' di attesa ma ne vale assolutamente la pena.",
    date: "3 settimane fa"
  },
  {
    id: 4,
    author: "Anna M.",
    rating: 5,
    text: "Locale caratteristico con ottima carne. Gli antipasti misti sono da provare assolutamente!",
    date: "1 settimana fa"
  },
  {
    id: 5,
    author: "Roberto C.",
    rating: 4,
    text: "Ottima braceria, carne di qualità superiore. Consiglio la costata!",
    date: "2 mesi fa"
  },
  {
    id: 6,
    author: "Valentina S.",
    rating: 5,
    text: "Il tagliere Frate Tac è incredibile! Porzioni abbondanti e prodotti freschi.",
    date: "1 mese fa"
  },
  {
    id: 7,
    author: "Luca D.",
    rating: 4,
    text: "Birre artigianali ottime e atmosfera conviviale. Perfetto per una serata tra amici.",
    date: "3 settimane fa"
  },
  {
    id: 8,
    author: "Sara B.",
    rating: 5,
    text: "Finalmente un posto dove si mangia vera cucina abruzzese. Gli arrosticini sono i migliori di Pescara!",
    date: "2 settimane fa"
  }
];

// Why choose us points
export const whyChooseUs = [
  {
    title: "Cucina Autentica",
    description: "Ricette tradizionali abruzzesi preparate con ingredienti freschi e di qualità"
  },
  {
    title: "Ambiente Accogliente",
    description: "Atmosfera rustica e familiare, perfetta per ogni occasione"
  },
  {
    title: "Ottime Recensioni",
    description: "4.1 stelle su Google con oltre 1.700 recensioni positive"
  }
];

// Cover charge
export const coverCharge = "2,00";
