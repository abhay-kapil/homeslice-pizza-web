/* =================================================================
   HomeSlice Pizza · Prototipo académico
   data.js — Recursos locales, catálogo completo en español y reglas
   de disponibilidad. No contiene lógica de interfaz (ver app.js).
   ================================================================= */

const HS_DATA = (() => {
  'use strict';

  /* ---------------------------------------------------------------
     1. Recursos locales (106 fotografías + logotipo)
     Las rutas se guardan con su nombre de archivo exacto; app.js
     las codifica con encodeURI() al asignarlas a <img>.
     --------------------------------------------------------------- */
  const ASSETS = {
    logo: 'assets/logo/logo.png',

    hero: {
      H01: 'assets/hero/Deep Dish(1).png',      // Hero principal
      H02_CH: 'assets/hero/Deep dish.png',      // Tarjeta comparativa Chicago Deep Dish
      H02_NY: 'assets/menu/Pizza.png',          // Tarjeta comparativa New York Style
      H03: 'assets/hero/Aesthetic(1).png',      // Invitados / filosofía
      H04: 'assets/hero/Friends.png',           // Invitados / filosofía
      H05: 'assets/hero/Chicago pizza.png',     // Preparación artesanal
      H06: 'assets/hero/Aesthetic.png',         // Ambiente y experiencias
      H07: 'assets/hero/Chicago cdmx.png',      // Ambiente y experiencias
      H08: 'assets/hero/Aesthetic_.png'         // Ambiente y experiencias
    },

    menu: {
      P02_CH: 'assets/menu/Pizza peperonni.png',
      P02_NY: 'assets/menu/Pizza.png',
      P05_CH: 'assets/menu/Meaty Loaded.jpg',
      P06_NY: 'assets/menu/New york pizza.png',
      E06: 'assets/menu/Boneless.png',
      S03: 'assets/menu/HomeSlice salad.png',
      T03: 'assets/menu/Pasta.png',
      B07: 'assets/menu/Michelada (Beer).png',
      K01: 'assets/menu/Coctail.png',
      K02: 'assets/menu/Coctail 2.png',
      R01: 'assets/menu/Breakfast 3.png',
      R02: 'assets/menu/Breakfast 2.png',
      R03: 'assets/menu/Avocado toast.png',
      R04: 'assets/menu/Breakfast bts.png',

      /* Pizzas (cada foto corresponde a un solo estilo) */
      P01_CH: 'assets/menu/The Original Pull.jpg',
      P03_NY: 'assets/menu/Xtreme Supreme.jpg',
      P04_NY: 'assets/menu/Cheesy Legend.jpg',
      P06_CH: 'assets/menu/Basil Bomb.jpg',
      P07_CH: 'assets/menu/Signature Hot Honey.jpg',
      P08_NY: 'assets/menu/La Chilanga.jpg',
      P09_NY: 'assets/menu/La Nonna.jpg',
      P10_NY: 'assets/menu/The Goat.jpg',
      P11_CH: 'assets/menu/Sticky BBQ.jpg',
      /* Entradas */
      E01: 'assets/menu/Hot Honey Whipped Ricotta.jpg',
      E02: 'assets/menu/NYC Arancini.jpg',
      E03: 'assets/menu/Bacon Wrapped Dates.jpg',
      E04: 'assets/menu/Famous Mozzarella Sticks.jpg',
      E05: 'assets/menu/Jalapeno Poppers.jpg',
      /* Ensaladas */
      S01: 'assets/menu/Ensalada Seafood.jpg',
      S02: 'assets/menu/Ensalada Goat Cheese.jpg',
      S04: 'assets/menu/Ensalada Carbonara.jpg',
      /* Pasta */
      T01: 'assets/menu/Spaghetti al Pesto.jpg',
      T02: 'assets/menu/Penne Arrabiata.jpg',
      T04: 'assets/menu/Fettuccine Vodka.jpg',
      T05: 'assets/menu/Fettuccine Cinque Formaggi.jpg',
      T06: 'assets/menu/Lasagna Bolognesa.jpg',
      /* Postres */
      D01: 'assets/menu/Deep in Apples.jpg',
      D02: 'assets/menu/Tiramisu.jpg',
      D03: 'assets/menu/Lava Cake.jpg',
      D04: 'assets/menu/Panna Cotta.jpg',
      D05: 'assets/menu/Carrot Cake.jpg',
      D06: 'assets/menu/Affogato.jpg',
      /* Café */
      C01: 'assets/menu/Americano.jpg',
      C02: 'assets/menu/Latte.jpg',
      C03: 'assets/menu/Mocha.jpg',
      C04: 'assets/menu/Espresso.jpg',
      C05: 'assets/menu/Cappuccino.jpg',
      C06: 'assets/menu/Te Gourmet.jpg',
      /* Malteadas */
      M01: 'assets/menu/Malteada de Vainilla.jpg',
      M02: 'assets/menu/Malteada de Chocolate.jpg',
      M03: 'assets/menu/Malteada Oreo.jpg',
      M04: 'assets/menu/Malteada Horchata Matcha.jpg',
      M05: 'assets/menu/Malteada Stout.jpg',
      M06: 'assets/menu/Malteada Carajillo.jpg',
      /* Bebidas */
      B01: 'assets/menu/Arnold Palmer.jpg',
      B02: 'assets/menu/Refresco.jpg',
      B03: 'assets/menu/Agua Ciel.jpg',
      B04: 'assets/menu/San Pellegrino Sabores.jpg',
      B05: 'assets/menu/San Pellegrino.jpg',
      B06: 'assets/menu/Limonada.jpg',
      B08: 'assets/menu/Cerveza Cero.jpg',
      B09: 'assets/menu/Litros de Cerveza.jpg',
      /* Vinos */
      V01: 'assets/menu/Copa de vino tinto.jpg',
      V02: 'assets/menu/Copa de vino blanco.jpg',
      V03: 'assets/menu/Copa de vino rosado.jpg',
      V05: 'assets/menu/Botella de vino tinto.jpg',
      V06: 'assets/menu/Botella de vino blanco.jpg',
      V07: 'assets/menu/Botella de vino rosado.jpg',
      V08: 'assets/menu/Botella de vino espumoso.jpg',
      V09: 'assets/menu/Botella de vino tinto reserva.jpg',
      /* Coctelería */
      K03: 'assets/menu/Aperol Bloom.jpg',
      K04: 'assets/menu/Cosmic Tonic.jpg',
      K05: 'assets/menu/Golden Cleanse.jpg',
      /* Cerveza artesanal */
      A01: 'assets/menu/Artesanal IPA.jpg',
      A02: 'assets/menu/Artesanal Pale Ale.jpg',
      A03: 'assets/menu/Artesanal Stout.jpg',
      A04: 'assets/menu/Artesanal Porter.jpg',
      A06: 'assets/menu/Artesanal Pilsner.jpg',
      A08: 'assets/menu/Artesanal Weizen.jpg',
      A09: 'assets/menu/Artesanal Witbier.jpg',
      A10: 'assets/menu/Artesanal Saison.jpg',
      A11: 'assets/menu/Artesanal Sour.jpg',
      A12: 'assets/menu/Artesanal Brown Ale.jpg',
      A13: 'assets/menu/Artesanal Red Ale.jpg',
      A14: 'assets/menu/Artesanal Golden Ale.jpg',
      A15: 'assets/menu/Artesanal Imperial Stout.jpg',
      A16: 'assets/menu/Artesanal Hazy IPA.jpg',
      A17: 'assets/menu/Artesanal Bock.jpg',
      /* Brunch */
      R05: 'assets/menu/Chilaquiles Xilaango.jpg',
      R06: 'assets/menu/Chilaquiles HomeSlice.jpg',
      R07: 'assets/menu/Pane Dolce.jpg',
      R08: 'assets/menu/Jugo de Naranja.jpg',
      R09: 'assets/menu/Machiato.jpg',
      R10: 'assets/menu/Mimosa.jpg',

      /* Segunda entrega */
      A05: 'assets/menu/Artesanal Lager.jpg',
      A07: 'assets/menu/Artesanal Amber Ale.jpg',
      V04: 'assets/menu/Copa de vino espumoso.jpg'
    }
  };

  /* Lista de todos los archivos fotográficos (el logotipo va aparte) */
  const PHOTO_FILES = [
    'assets/hero/Deep Dish(1).png',
    'assets/hero/Deep dish.png',
    'assets/hero/Aesthetic(1).png',
    'assets/hero/Friends.png',
    'assets/hero/Chicago pizza.png',
    'assets/hero/Aesthetic.png',
    'assets/hero/Chicago cdmx.png',
    'assets/hero/Aesthetic_.png',
    'assets/menu/Pizza.png',
    'assets/menu/Pizza peperonni.png',
    'assets/menu/Chicago food.png',
    'assets/menu/New york pizza.png',
    'assets/menu/Boneless.png',
    'assets/menu/HomeSlice salad.png',
    'assets/menu/Pasta.png',
    'assets/menu/Michelada (Beer).png',
    'assets/menu/Coctail.png',
    'assets/menu/Coctail 2.png',
    'assets/menu/Breakfast 3.png',
    'assets/menu/Breakfast 2.png',
    'assets/menu/Avocado toast.png',
    'assets/menu/Breakfast bts.png',
    'assets/menu/The Original Pull.jpg',
    'assets/menu/Xtreme Supreme.jpg',
    'assets/menu/Cheesy Legend.jpg',
    'assets/menu/Basil Bomb.jpg',
    'assets/menu/Signature Hot Honey.jpg',
    'assets/menu/La Chilanga.jpg',
    'assets/menu/La Nonna.jpg',
    'assets/menu/The Goat.jpg',
    'assets/menu/Sticky BBQ.jpg',
    'assets/menu/Hot Honey Whipped Ricotta.jpg',
    'assets/menu/NYC Arancini.jpg',
    'assets/menu/Bacon Wrapped Dates.jpg',
    'assets/menu/Famous Mozzarella Sticks.jpg',
    'assets/menu/Jalapeno Poppers.jpg',
    'assets/menu/Ensalada Seafood.jpg',
    'assets/menu/Ensalada Goat Cheese.jpg',
    'assets/menu/Ensalada Carbonara.jpg',
    'assets/menu/Spaghetti al Pesto.jpg',
    'assets/menu/Penne Arrabiata.jpg',
    'assets/menu/Fettuccine Vodka.jpg',
    'assets/menu/Fettuccine Cinque Formaggi.jpg',
    'assets/menu/Lasagna Bolognesa.jpg',
    'assets/menu/Deep in Apples.jpg',
    'assets/menu/Tiramisu.jpg',
    'assets/menu/Lava Cake.jpg',
    'assets/menu/Panna Cotta.jpg',
    'assets/menu/Carrot Cake.jpg',
    'assets/menu/Affogato.jpg',
    'assets/menu/Americano.jpg',
    'assets/menu/Latte.jpg',
    'assets/menu/Mocha.jpg',
    'assets/menu/Espresso.jpg',
    'assets/menu/Cappuccino.jpg',
    'assets/menu/Te Gourmet.jpg',
    'assets/menu/Malteada de Vainilla.jpg',
    'assets/menu/Malteada de Chocolate.jpg',
    'assets/menu/Malteada Oreo.jpg',
    'assets/menu/Malteada Horchata Matcha.jpg',
    'assets/menu/Malteada Stout.jpg',
    'assets/menu/Malteada Carajillo.jpg',
    'assets/menu/Arnold Palmer.jpg',
    'assets/menu/Refresco.jpg',
    'assets/menu/Agua Ciel.jpg',
    'assets/menu/San Pellegrino Sabores.jpg',
    'assets/menu/San Pellegrino.jpg',
    'assets/menu/Limonada.jpg',
    'assets/menu/Cerveza Cero.jpg',
    'assets/menu/Litros de Cerveza.jpg',
    'assets/menu/Copa de vino tinto.jpg',
    'assets/menu/Copa de vino blanco.jpg',
    'assets/menu/Copa de vino rosado.jpg',
    'assets/menu/Botella de vino tinto.jpg',
    'assets/menu/Botella de vino blanco.jpg',
    'assets/menu/Botella de vino rosado.jpg',
    'assets/menu/Botella de vino espumoso.jpg',
    'assets/menu/Botella de vino tinto reserva.jpg',
    'assets/menu/Aperol Bloom.jpg',
    'assets/menu/Cosmic Tonic.jpg',
    'assets/menu/Golden Cleanse.jpg',
    'assets/menu/Artesanal IPA.jpg',
    'assets/menu/Artesanal Pale Ale.jpg',
    'assets/menu/Artesanal Stout.jpg',
    'assets/menu/Artesanal Porter.jpg',
    'assets/menu/Artesanal Pilsner.jpg',
    'assets/menu/Artesanal Weizen.jpg',
    'assets/menu/Artesanal Witbier.jpg',
    'assets/menu/Artesanal Saison.jpg',
    'assets/menu/Artesanal Sour.jpg',
    'assets/menu/Artesanal Brown Ale.jpg',
    'assets/menu/Artesanal Red Ale.jpg',
    'assets/menu/Artesanal Golden Ale.jpg',
    'assets/menu/Artesanal Imperial Stout.jpg',
    'assets/menu/Artesanal Hazy IPA.jpg',
    'assets/menu/Artesanal Bock.jpg',
    'assets/menu/Chilaquiles Xilaango.jpg',
    'assets/menu/Chilaquiles HomeSlice.jpg',
    'assets/menu/Pane Dolce.jpg',
    'assets/menu/Jugo de Naranja.jpg',
    'assets/menu/Machiato.jpg',
    'assets/menu/Mimosa.jpg',
    'assets/menu/Meaty Loaded.jpg',
    'assets/menu/Artesanal Lager.jpg',
    'assets/menu/Artesanal Amber Ale.jpg',
    'assets/menu/Copa de vino espumoso.jpg'
  ];

  /* ---------------------------------------------------------------
     2. Restaurante
     --------------------------------------------------------------- */
  const RESTAURANT = {
    name: 'HomeSlice Pizza',
    address: 'Calle Tlacoquemécatl 215, Col. Del Valle Sur, 03100, Benito Juárez, CDMX',
    addressShort: 'Calle Tlacoquemécatl 215, Col. Del Valle Sur',
    phone: '55 8956 7767',
    phoneHref: 'tel:+525589567767',
    founded: 2019,
    /* Cierre por día de la semana (0 = domingo). Todos abren a las 14:00. */
    hours: {
      open: '14:00',
      close: { 0: '20:00', 1: '21:00', 2: '21:00', 3: '21:00', 4: '21:00', 5: '22:00', 6: '22:00' }
    }
  };

  /* ---------------------------------------------------------------
     3. Constantes de la demostración
     --------------------------------------------------------------- */
  const DEMO = {
    orderId: 'HS001',
    eventId: 'EV001',
    maxQty: 20,
    maxPartySize: 6,
    minEventSize: 20,
    maxEventSize: 200
  };

  /* ---------------------------------------------------------------
     4. Categorías del menú (pestañas de P02)
     --------------------------------------------------------------- */
  const CATEGORIES = [
    { id: 'todos', label: 'Todos' },
    { id: 'deep-dish', label: 'Pizzas Deep Dish' },
    { id: 'new-york', label: 'Pizzas New York' },
    { id: 'arma', label: 'Arma tu pizza' },
    { id: 'entradas', label: 'Entradas' },
    { id: 'ensaladas', label: 'Ensaladas' },
    { id: 'pasta', label: 'Pasta' },
    { id: 'postres', label: 'Postres' },
    { id: 'cafe', label: 'Café y Malteadas' },
    { id: 'bebidas', label: 'Bebidas y Cervezas' },
    { id: 'cocteleria', label: 'Coctelería' },
    { id: 'brunch', label: 'Brunch' }
  ];

  /* ---------------------------------------------------------------
     5. Estilos y tamaños de pizza
     Chicago: 15 / 30 cm · New York: 26 / 50 cm.
     El precio depende del tamaño (chica / grande), no del estilo.
     --------------------------------------------------------------- */
  const PIZZA_STYLES = {
    CH: {
      id: 'CH',
      label: 'Chicago · Deep Dish',
      short: 'Chicago',
      category: 'deep-dish',
      sizes: { chica: 15, grande: 30 },
      bakeMinutes: 45
    },
    NY: {
      id: 'NY',
      label: 'New York Style',
      short: 'New York',
      category: 'new-york',
      sizes: { chica: 26, grande: 50 },
      bakeMinutes: null
    }
  };

  const SIZE_LABELS = { chica: 'Chica', grande: 'Grande' };

  /* ---------------------------------------------------------------
     6. Toppings adicionales
     --------------------------------------------------------------- */
  const TOPPING_PRICES = {
    estandar: { chica: 20, grande: 44 },
    premium: { chica: 40, grande: 89 }
  };

  const TOPPINGS = {
    estandar: [
      { id: 'pepperoni', name: 'Pepperoni' },
      { id: 'tocino', name: 'Tocino' },
      { id: 'salchicha-italiana', name: 'Salchicha italiana' },
      { id: 'pimiento-verde', name: 'Pimiento verde' },
      { id: 'jalapeno', name: 'Jalapeño' },
      { id: 'cebolla-morada', name: 'Cebolla morada' },
      { id: 'cebolla-blanca', name: 'Cebolla blanca' },
      { id: 'aceitunas-negras', name: 'Aceitunas negras' },
      { id: 'ajo', name: 'Ajo' },
      { id: 'champinones', name: 'Champiñones' },
      { id: 'pina', name: 'Piña' },
      { id: 'espinaca', name: 'Espinaca' },
      { id: 'tomates-cherry', name: 'Tomates cherry' },
      { id: 'albahaca', name: 'Albahaca' },
      { id: 'mozzarella', name: 'Mozzarella' },
      { id: 'cheddar', name: 'Cheddar' },
      { id: 'parmesano', name: 'Parmesano' }
    ],
    premium: [
      { id: 'pollo-parrilla', name: 'Pollo a la parrilla' },
      { id: 'tiras-pollo', name: 'Tiras de pollo' },
      { id: 'queso-azul', name: 'Queso azul' },
      { id: 'carne-pastor', name: 'Carne al pastor' },
      { id: 'camarones-parrilla', name: 'Camarones a la parrilla' },
      { id: 'queso-cabra', name: 'Queso de cabra' }
    ]
  };

  /* ---------------------------------------------------------------
     7. Reglas de disponibilidad
     · demo     → «Disponible en demo»: se puede agregar al carrito. Aplica a
                  pizzas, entradas, ensaladas, pasta, postres, café, malteadas
                  y bebidas sin alcohol.
     · browse   → «Solo consulta en restaurante»: bebidas con alcohol,
                  coctelería y brunch (lista de abajo).
     · pending  → «Disponibilidad online por confirmar»: solo «Arma tu pizza»,
                  cuyo precio base lo confirma el restaurante.
     Las opciones con alcohol de un platillo (p. ej. Affogato versión
     carajillo) llevan alcohol: true y tampoco se ordenan en línea.
     --------------------------------------------------------------- */
  const BROWSE_ONLY_IDS = [
    'B07', 'B09', 'M05', 'M06',
    'V01', 'V02', 'V03', 'V04', 'V05', 'V06', 'V07', 'V08', 'V09',
    'K01', 'K02', 'K03', 'K04', 'K05',
    'A01', 'A02', 'A03', 'A04', 'A05', 'A06', 'A07', 'A08', 'A09',
    'A10', 'A11', 'A12', 'A13', 'A14', 'A15', 'A16', 'A17',
    'R01', 'R02', 'R03', 'R04', 'R05', 'R06', 'R07', 'R08', 'R09', 'R10'
  ];

  const STATUS_LABELS = {
    demo: 'Disponible en demo',
    pending: 'Disponibilidad online por confirmar',
    browse: 'Solo consulta en restaurante'
  };

  /* ---------------------------------------------------------------
     8. Filtros alimentarios confirmados
     --------------------------------------------------------------- */
  const DIET = {
    vegetariano: ['E01', 'E02', 'E04', 'E05', 'E06', 'S02', 'T01', 'P04', 'P06'],
    picante: ['E01', 'E05', 'E06', 'T02', 'T04', 'P07', 'P11'],
    ninos: ['E04', 'P01', 'P02']
  };

  const DIET_LABELS = {
    vegetariano: 'Vegetariano',
    picante: 'Picante',
    ninos: 'Para niños'
  };

  /* Extras compartidos */
  const EXTRA_PAN = { id: 'pan-pizza', label: 'Extra pan de pizza', price: 35 };
  const EXTRA_PROTEINA = { id: 'proteina', label: 'Agregar proteína', price: 89 };

  /* ---------------------------------------------------------------
     9. Catálogo completo
     type: 'pizza' | 'arma' | 'item'
     Pizzas: prices.chica / prices.grande · photos.CH / photos.NY
     Ingredientes en null = por confirmar con el restaurante.
     --------------------------------------------------------------- */
  const RAW_PRODUCTS = [
    /* ---------- Pizzas (Chicago 15/30 cm · New York 26/50 cm) ---------- */
    /* P01, P03–P05 y P07–P11 usan la misma foto en ambos estilos (decisión del cliente);
       app.js la rotula como «fotografía de referencia» en el detalle. */
    {
      id: 'P01', type: 'pizza', name: 'The Original Pull',
      desc: 'La clásica de la casa, con ese queso que se estira en cada rebanada.',
      ingredients: null,
      prices: { chica: 130, grande: 440 }, photos: { CH: ASSETS.menu.P01_CH, NY: ASSETS.menu.P01_CH }
    },
    {
      id: 'P02', type: 'pizza', name: 'Pepperoni Lovers',
      desc: 'Pepperoni en abundancia sobre mozzarella fundida y salsa de tomate hecha en casa. La favorita para compartir.',
      ingredients: 'Masa artesanal, salsa de tomate de la casa, mozzarella y pepperoni.',
      prices: { chica: 170, grande: 503 },
      photos: { CH: ASSETS.menu.P02_CH, NY: ASSETS.menu.P02_NY }
    },
    {
      id: 'P03', type: 'pizza', name: 'Xtreme Supreme',
      desc: 'Nuestra pizza más cargada, con una mezcla generosa de carnes y vegetales.',
      ingredients: null,
      prices: { chica: 188, grande: 575 }, photos: { CH: ASSETS.menu.P03_NY, NY: ASSETS.menu.P03_NY }
    },
    {
      id: 'P04', type: 'pizza', name: 'Cheesy Legend',
      desc: 'Para fans del queso: una pizza vegetariana con queso fundido de orilla a orilla.',
      ingredients: null,
      prices: { chica: 179, grande: 530 }, photos: { CH: ASSETS.menu.P04_NY, NY: ASSETS.menu.P04_NY },
      extras: [{ id: 'dedos-queso', label: '5 dedos de queso', price: 90 }]
    },
    {
      id: 'P05', type: 'pizza', name: 'Meaty Loaded',
      desc: 'Cargada de carnes, para llegar con hambre y salir contento.',
      ingredients: null,
      prices: { chica: 188, grande: 575 },
      photos: { CH: ASSETS.menu.P05_CH, NY: ASSETS.menu.P05_CH }
    },
    {
      id: 'P06', type: 'pizza', name: 'Basil Bomb',
      desc: 'Vegetariana, con la albahaca como protagonista y el sabor fresco del tomate.',
      ingredients: null,
      prices: { chica: 188, grande: 575 },
      photos: { CH: ASSETS.menu.P06_CH, NY: ASSETS.menu.P06_NY }
    },
    {
      id: 'P07', type: 'pizza', name: 'Signature Hot Honey',
      desc: 'La firma de la casa: el contraste entre lo dulce de la miel y un toque picante.',
      ingredients: null,
      prices: { chica: 188, grande: 575 }, photos: { CH: ASSETS.menu.P07_CH, NY: ASSETS.menu.P07_CH }
    },
    {
      id: 'P08', type: 'pizza', name: 'La Chilanga',
      desc: 'Un guiño a la Ciudad de México en formato pizza, con sabores bien chilangos.',
      ingredients: null,
      prices: { chica: 188, grande: 575 }, photos: { CH: ASSETS.menu.P08_NY, NY: ASSETS.menu.P08_NY }
    },
    {
      id: 'P09', type: 'pizza', name: 'La Nonna',
      desc: 'Inspirada en la cocina de la abuela italiana: sabores clásicos y reconfortantes.',
      ingredients: null,
      prices: { chica: 192, grande: 620 }, photos: { CH: ASSETS.menu.P09_NY, NY: ASSETS.menu.P09_NY }
    },
    {
      id: 'P10', type: 'pizza', name: 'The GOAT',
      desc: 'Una de las consentidas de la casa, a la altura de su nombre.',
      ingredients: null,
      prices: { chica: 179, grande: 530 }, photos: { CH: ASSETS.menu.P10_NY, NY: ASSETS.menu.P10_NY }
    },
    {
      id: 'P11', type: 'pizza', name: 'Sticky BBQ',
      desc: 'Salsa BBQ pegajosa con un toque picante, de las que se quedan en los dedos.',
      ingredients: null,
      prices: { chica: 197, grande: 638 }, photos: { CH: ASSETS.menu.P11_CH, NY: ASSETS.menu.P11_CH }
    },

    /* ---------- Arma tu pizza ---------- */
    {
      id: 'ARMA', type: 'arma', category: 'arma', name: 'Arma tu pizza',
      desc: 'Elige estilo, tamaño y tus toppings favoritos. Te mostramos el costo de los toppings al instante; el precio base lo confirma el restaurante.',
      ingredients: 'Tú decides: estilo Chicago o New York, tamaño y toppings estándar o premium.',
      photos: { CH: ASSETS.hero.H05 }
    },

    /* ---------- Entradas ---------- */
    {
      id: 'E01', type: 'item', category: 'entradas', name: 'Hot Honey Whipped Ricotta', price: 206, photo: ASSETS.menu.E01,
      desc: 'Ricotta batida con miel picante, para untar y compartir.',
      ingredients: 'Ricotta batida y miel picante.'
    },
    {
      id: 'E02', type: 'item', category: 'entradas', name: 'NYC Arancini', price: 206, photo: ASSETS.menu.E02,
      desc: 'Croquetas de arroz doradas con corazón de queso, al estilo de Nueva York.',
      ingredients: null
    },
    {
      id: 'E03', type: 'item', category: 'entradas', name: 'Bacon Wrapped Dates', price: 206, photo: ASSETS.menu.E03,
      desc: 'Dátiles envueltos en tocino: el punto exacto entre dulce y salado.',
      ingredients: 'Dátiles y tocino.'
    },
    {
      id: 'E04', type: 'item', category: 'entradas', name: 'Famous Mozzarella Sticks', price: 206, photo: ASSETS.menu.E04,
      desc: 'Bastones de mozzarella empanizados, crujientes por fuera y elásticos por dentro.',
      ingredients: null,
      extras: [{ id: 'bufalo-queso-azul', label: 'Versión búfalo y queso azul', price: 30 }]
    },
    {
      id: 'E05', type: 'item', category: 'entradas', name: 'Jalapeño Poppers', price: 206, photo: ASSETS.menu.E05,
      desc: 'Jalapeños rellenos de queso, empanizados y dorados.',
      ingredients: null
    },
    {
      id: 'E06', type: 'item', category: 'entradas', name: 'Cauliflower Wings', price: 206,
      desc: 'Coliflor crujiente al estilo alitas, bañada en salsa picante.',
      ingredients: null,
      photo: ASSETS.menu.E06
    },

    /* ---------- Ensaladas ---------- */
    {
      id: 'S01', type: 'item', category: 'ensaladas', name: 'Ensalada Seafood', price: 206, photo: ASSETS.menu.S01,
      desc: 'Ensalada fresca con mariscos, ligera y llena de sabor.',
      ingredients: null
    },
    {
      id: 'S02', type: 'item', category: 'ensaladas', name: 'Ensalada Goat Cheese', price: 206, photo: ASSETS.menu.S02,
      desc: 'Hojas verdes frescas con queso de cabra.',
      ingredients: null
    },
    {
      id: 'S03', type: 'item', category: 'ensaladas', name: 'Ensalada Homeslice', price: 206,
      desc: 'La ensalada de la casa, fresca y abundante para acompañar tu pizza.',
      ingredients: null,
      photo: ASSETS.menu.S03
    },
    {
      id: 'S04', type: 'item', category: 'ensaladas', name: 'Ensalada Carbonara', price: 206, photo: ASSETS.menu.S04,
      desc: 'Una ensalada inspirada en los sabores de la carbonara clásica.',
      ingredients: null
    },

    /* ---------- Pasta ---------- */
    {
      id: 'T01', type: 'item', category: 'pasta', name: 'Spaghetti al Pesto', price: 215, photo: ASSETS.menu.T01,
      desc: 'Spaghetti con pesto de albahaca. Agrégale proteína si vienes con hambre.',
      ingredients: null,
      extras: [EXTRA_PROTEINA, EXTRA_PAN]
    },
    {
      id: 'T02', type: 'item', category: 'pasta', name: 'Penne Arrabiata', price: 215, photo: ASSETS.menu.T02,
      desc: 'Penne en salsa de tomate con un toque picante.',
      ingredients: null,
      extras: [EXTRA_PROTEINA, EXTRA_PAN]
    },
    {
      id: 'T03', type: 'item', category: 'pasta', name: 'Spaghetti Bolognese', price: 242,
      desc: 'Spaghetti con salsa boloñesa de cocción lenta.',
      ingredients: null,
      photo: ASSETS.menu.T03,
      extras: [EXTRA_PAN]
    },
    {
      id: 'T04', type: 'item', category: 'pasta', name: 'Fettuccine Vodka', price: 260, photo: ASSETS.menu.T04,
      desc: 'Fettuccine en salsa cremosa de tomate y vodka, con un toque picante.',
      ingredients: null,
      extras: [EXTRA_PAN]
    },
    {
      id: 'T05', type: 'item', category: 'pasta', name: 'Fettuccine Cinque Formaggi', price: 260, photo: ASSETS.menu.T05,
      desc: 'Fettuccine en salsa cremosa de cinco quesos.',
      ingredients: null,
      extras: [{ id: 'bufalo', label: 'Versión búfalo', price: 10 }, EXTRA_PAN]
    },
    {
      id: 'T06', type: 'item', category: 'pasta', name: 'Lasagna Bolognesa', price: 260, photo: ASSETS.menu.T06,
      desc: 'Lasagna horneada con salsa boloñesa. Tiempo de cocción aproximado: 20 min.',
      ingredients: null,
      extras: [EXTRA_PAN]
    },

    /* ---------- Postres ---------- */
    {
      id: 'D01', type: 'item', category: 'postres', name: 'Deep in Apples', price: 100, photo: ASSETS.menu.D01,
      desc: 'Postre horneado de manzana, a la manera deep dish.',
      ingredients: null
    },
    {
      id: 'D02', type: 'item', category: 'postres', name: 'Tiramisu', price: 100, photo: ASSETS.menu.D02,
      desc: 'El clásico italiano de café y mascarpone.',
      ingredients: null
    },
    {
      id: 'D03', type: 'item', category: 'postres', name: 'Lava Cake', price: 100, photo: ASSETS.menu.D03,
      desc: 'Pastel de chocolate con centro fundido.',
      ingredients: null
    },
    {
      id: 'D04', type: 'item', category: 'postres', name: 'Panna Cotta', price: 100, photo: ASSETS.menu.D04,
      desc: 'Postre italiano cremoso y delicado.',
      ingredients: null
    },
    {
      id: 'D05', type: 'item', category: 'postres', name: 'Carrot Cake', price: 120, photo: ASSETS.menu.D05,
      desc: 'Pastel de zanahoria especiado con betún de queso crema.',
      ingredients: null
    },
    {
      id: 'D06', type: 'item', category: 'postres', name: 'Affogato', price: 90, photo: ASSETS.menu.D06,
      desc: 'Helado bañado con espresso recién hecho.',
      ingredients: null,
      extras: [{ id: 'carajillo', label: 'Versión carajillo', price: 30, alcohol: true }]
    },

    /* ---------- Café ---------- */
    { id: 'C01', type: 'item', category: 'cafe', group: 'Café', name: 'Americano', price: 45, photo: ASSETS.menu.C01, desc: 'Café americano recién preparado.', ingredients: null },
    { id: 'C02', type: 'item', category: 'cafe', group: 'Café', name: 'Latte', price: 55, photo: ASSETS.menu.C02, desc: 'Espresso con leche vaporizada.', ingredients: null },
    { id: 'C03', type: 'item', category: 'cafe', group: 'Café', name: 'Mocha', price: 55, photo: ASSETS.menu.C03, desc: 'Espresso, chocolate y leche vaporizada.', ingredients: null },
    {
      id: 'C04', type: 'item', category: 'cafe', group: 'Café', name: 'Espresso', price: 30, photo: ASSETS.menu.C04,
      desc: 'Un shot de espresso intenso.', ingredients: null,
      extras: [{ id: 'doble', label: 'Espresso doble', price: 20 }]
    },
    { id: 'C05', type: 'item', category: 'cafe', group: 'Café', name: 'Cappuccino', price: 55, photo: ASSETS.menu.C05, desc: 'Espresso con leche y abundante espuma.', ingredients: null },
    { id: 'C06', type: 'item', category: 'cafe', group: 'Café', name: 'Té Gourmet', price: 45, photo: ASSETS.menu.C06, desc: 'Infusión de té. Pregunta por las variedades disponibles.', ingredients: null },

    /* ---------- Malteadas ---------- */
    { id: 'M01', type: 'item', category: 'cafe', group: 'Malteadas', name: 'Malteada de Vainilla', price: 143, photo: ASSETS.menu.M01, desc: 'Malteada cremosa de vainilla.', ingredients: null },
    { id: 'M02', type: 'item', category: 'cafe', group: 'Malteadas', name: 'Malteada de Chocolate', price: 143, photo: ASSETS.menu.M02, desc: 'Malteada cremosa de chocolate.', ingredients: null },
    { id: 'M03', type: 'item', category: 'cafe', group: 'Malteadas', name: 'Malteada Oreo', price: 143, photo: ASSETS.menu.M03, desc: 'Malteada cremosa con galleta Oreo.', ingredients: null },
    { id: 'M04', type: 'item', category: 'cafe', group: 'Malteadas', name: 'Malteada Horchata Matcha', price: 170, photo: ASSETS.menu.M04, desc: 'La dulzura de la horchata con el carácter del matcha.', ingredients: null },
    { id: 'M05', type: 'item', category: 'cafe', group: 'Malteadas', name: 'Malteada Stout', price: 170, photo: ASSETS.menu.M05, desc: 'Malteada con cerveza stout. Contiene alcohol.', ingredients: null },
    { id: 'M06', type: 'item', category: 'cafe', group: 'Malteadas', name: 'Malteada Carajillo', price: 170, photo: ASSETS.menu.M06, desc: 'Malteada inspirada en el carajillo. Contiene alcohol.', ingredients: null },

    /* ---------- Bebidas ---------- */
    { id: 'B01', type: 'item', category: 'bebidas', group: 'Bebidas', name: 'Arnold Palmer', price: 62, photo: ASSETS.menu.B01, desc: 'Mitad té helado, mitad limonada. Refrescante y clásico.', ingredients: 'Té helado y limonada.' },
    { id: 'B02', type: 'item', category: 'bebidas', group: 'Bebidas', name: 'Refresco', price: 62, photo: ASSETS.menu.B02, desc: 'Pregunta por los sabores disponibles.', ingredients: null },
    { id: 'B03', type: 'item', category: 'bebidas', group: 'Bebidas', name: 'Agua Ciel', price: 35, photo: ASSETS.menu.B03, desc: 'Agua natural embotellada.', ingredients: null },
    { id: 'B04', type: 'item', category: 'bebidas', group: 'Bebidas', name: 'San Pellegrino Sabores', price: 80, photo: ASSETS.menu.B04, desc: 'Bebida italiana con gas en sabores frutales.', ingredients: null },
    {
      id: 'B05', type: 'item', category: 'bebidas', group: 'Bebidas', name: 'San Pellegrino', price: 80, photo: ASSETS.menu.B05,
      desc: 'Agua mineral italiana en dos presentaciones.', ingredients: null,
      variants: [{ id: 'chica', label: 'Botella chica', price: 80 }, { id: 'grande', label: 'Botella grande', price: 152 }]
    },
    { id: 'B06', type: 'item', category: 'bebidas', group: 'Bebidas', name: 'Limonada o Naranjada', price: 62, photo: ASSETS.menu.B06, desc: 'Natural o mineral, como más te guste.', ingredients: null },
    { id: 'B07', type: 'item', category: 'bebidas', group: 'Cerveza', name: 'Cerveza Nacional', price: 62, desc: 'Cerveza mexicana; pídela sola o preparada como michelada.', ingredients: null, photo: ASSETS.menu.B07 },
    { id: 'B08', type: 'item', category: 'bebidas', group: 'Cerveza', name: 'Cerveza Cero', price: 62, photo: ASSETS.menu.B08, desc: 'Cerveza sin alcohol.', ingredients: null },
    { id: 'B09', type: 'item', category: 'bebidas', group: 'Cerveza', name: 'Litros de Cerveza', price: 125, photo: ASSETS.menu.B09, desc: 'Un litro de cerveza para compartir en la mesa.', ingredients: null },

    /* ---------- Vinos ($125–$1,000) ---------- */
    { id: 'V01', type: 'item', category: 'bebidas', group: 'Vinos', name: 'Copa de vino tinto', price: 125, photo: ASSETS.menu.V01, desc: 'Pregunta por la etiqueta disponible en el restaurante.', ingredients: null },
    { id: 'V02', type: 'item', category: 'bebidas', group: 'Vinos', name: 'Copa de vino blanco', price: 125, photo: ASSETS.menu.V02, desc: 'Pregunta por la etiqueta disponible en el restaurante.', ingredients: null },
    { id: 'V03', type: 'item', category: 'bebidas', group: 'Vinos', name: 'Copa de vino rosado', price: 125, photo: ASSETS.menu.V03, desc: 'Pregunta por la etiqueta disponible en el restaurante.', ingredients: null },
    { id: 'V04', type: 'item', category: 'bebidas', group: 'Vinos', name: 'Copa de vino espumoso', price: 150, photo: ASSETS.menu.V04, desc: 'Pregunta por la etiqueta disponible en el restaurante.', ingredients: null },
    { id: 'V05', type: 'item', category: 'bebidas', group: 'Vinos', name: 'Botella de vino tinto', price: 550, photo: ASSETS.menu.V05, desc: 'Ideal para compartir con pizza. Pregunta por las etiquetas disponibles.', ingredients: null },
    { id: 'V06', type: 'item', category: 'bebidas', group: 'Vinos', name: 'Botella de vino blanco', price: 520, photo: ASSETS.menu.V06, desc: 'Pregunta por las etiquetas disponibles en el restaurante.', ingredients: null },
    { id: 'V07', type: 'item', category: 'bebidas', group: 'Vinos', name: 'Botella de vino rosado', price: 520, photo: ASSETS.menu.V07, desc: 'Pregunta por las etiquetas disponibles en el restaurante.', ingredients: null },
    { id: 'V08', type: 'item', category: 'bebidas', group: 'Vinos', name: 'Botella de vino espumoso', price: 750, photo: ASSETS.menu.V08, desc: 'Para celebrar en grande. Pregunta por las etiquetas disponibles.', ingredients: null },
    { id: 'V09', type: 'item', category: 'bebidas', group: 'Vinos', name: 'Botella de vino tinto reserva', price: 1000, photo: ASSETS.menu.V09, desc: 'Nuestra selección especial. Pregunta por la etiqueta disponible.', ingredients: null },

    /* ---------- Coctelería ---------- */
    { id: 'K01', type: 'item', category: 'cocteleria', group: 'Cocteles', name: 'Rosy Glow', price: 170, desc: 'Coctel de la casa, de tono rosado y notas frutales.', ingredients: null, photo: ASSETS.menu.K01 },
    { id: 'K02', type: 'item', category: 'cocteleria', group: 'Cocteles', name: 'Golden Buzz', price: 170, desc: 'Coctel dorado de la casa, brillante y refrescante.', ingredients: null, photo: ASSETS.menu.K02 },
    { id: 'K03', type: 'item', category: 'cocteleria', group: 'Cocteles', name: 'Aperol Bloom', price: 170, photo: ASSETS.menu.K03, desc: 'Coctel ligero y burbujeante a base de Aperol.', ingredients: null },
    { id: 'K04', type: 'item', category: 'cocteleria', group: 'Cocteles', name: 'Cosmic Tonic', price: 80, photo: ASSETS.menu.K04, desc: 'Bebida refrescante con agua tónica.', ingredients: null },
    { id: 'K05', type: 'item', category: 'cocteleria', group: 'Cocteles', name: 'Golden Cleanse', price: 80, photo: ASSETS.menu.K05, desc: 'Bebida dorada y ligera para refrescarte.', ingredients: null },

    /* ---------- Cerveza artesanal (precio de referencia $170) ---------- */
    { id: 'A01', type: 'item', category: 'bebidas', group: 'Cerveza artesanal', name: 'IPA artesanal', price: 170, photo: ASSETS.menu.A01, priceNote: 'Precio de referencia', desc: 'Lupulada y aromática, con amargor marcado.', ingredients: null },
    { id: 'A02', type: 'item', category: 'bebidas', group: 'Cerveza artesanal', name: 'Pale Ale artesanal', price: 170, photo: ASSETS.menu.A02, priceNote: 'Precio de referencia', desc: 'Equilibrada, ligera y fácil de tomar.', ingredients: null },
    { id: 'A03', type: 'item', category: 'bebidas', group: 'Cerveza artesanal', name: 'Stout artesanal', price: 170, photo: ASSETS.menu.A03, priceNote: 'Precio de referencia', desc: 'Oscura, con notas de café tostado y chocolate.', ingredients: null },
    { id: 'A04', type: 'item', category: 'bebidas', group: 'Cerveza artesanal', name: 'Porter artesanal', price: 170, photo: ASSETS.menu.A04, priceNote: 'Precio de referencia', desc: 'Maltosa y oscura, con toques de caramelo.', ingredients: null },
    { id: 'A05', type: 'item', category: 'bebidas', group: 'Cerveza artesanal', name: 'Lager artesanal', price: 170, photo: ASSETS.menu.A05, priceNote: 'Precio de referencia', desc: 'Limpia, refrescante y ligera.', ingredients: null },
    { id: 'A06', type: 'item', category: 'bebidas', group: 'Cerveza artesanal', name: 'Pilsner artesanal', price: 170, photo: ASSETS.menu.A06, priceNote: 'Precio de referencia', desc: 'Dorada, crujiente y de final seco.', ingredients: null },
    { id: 'A07', type: 'item', category: 'bebidas', group: 'Cerveza artesanal', name: 'Amber Ale artesanal', price: 170, photo: ASSETS.menu.A07, priceNote: 'Precio de referencia', desc: 'Color ámbar, con notas de caramelo y malta.', ingredients: null },
    { id: 'A08', type: 'item', category: 'bebidas', group: 'Cerveza artesanal', name: 'Weizen artesanal', price: 170, photo: ASSETS.menu.A08, priceNote: 'Precio de referencia', desc: 'Cerveza de trigo, suave y con notas frutales.', ingredients: null },
    { id: 'A09', type: 'item', category: 'bebidas', group: 'Cerveza artesanal', name: 'Witbier artesanal', price: 170, photo: ASSETS.menu.A09, priceNote: 'Precio de referencia', desc: 'De trigo, con cáscara de naranja y especias suaves.', ingredients: null },
    { id: 'A10', type: 'item', category: 'bebidas', group: 'Cerveza artesanal', name: 'Saison artesanal', price: 170, photo: ASSETS.menu.A10, priceNote: 'Precio de referencia', desc: 'Estilo de granja belga, seco y especiado.', ingredients: null },
    { id: 'A11', type: 'item', category: 'bebidas', group: 'Cerveza artesanal', name: 'Sour artesanal', price: 170, photo: ASSETS.menu.A11, priceNote: 'Precio de referencia', desc: 'Ácida y refrescante, de carácter frutal.', ingredients: null },
    { id: 'A12', type: 'item', category: 'bebidas', group: 'Cerveza artesanal', name: 'Brown Ale artesanal', price: 170, photo: ASSETS.menu.A12, priceNote: 'Precio de referencia', desc: 'Maltosa, con notas de nuez y pan tostado.', ingredients: null },
    { id: 'A13', type: 'item', category: 'bebidas', group: 'Cerveza artesanal', name: 'Red Ale artesanal', price: 170, photo: ASSETS.menu.A13, priceNote: 'Precio de referencia', desc: 'Rojiza y maltosa, de amargor moderado.', ingredients: null },
    { id: 'A14', type: 'item', category: 'bebidas', group: 'Cerveza artesanal', name: 'Golden Ale artesanal', price: 170, photo: ASSETS.menu.A14, priceNote: 'Precio de referencia', desc: 'Dorada, ligera y aromática.', ingredients: null },
    { id: 'A15', type: 'item', category: 'bebidas', group: 'Cerveza artesanal', name: 'Imperial Stout artesanal', price: 170, photo: ASSETS.menu.A15, priceNote: 'Precio de referencia', desc: 'Intensa y robusta, con más cuerpo y graduación.', ingredients: null },
    { id: 'A16', type: 'item', category: 'bebidas', group: 'Cerveza artesanal', name: 'Hazy IPA artesanal', price: 170, photo: ASSETS.menu.A16, priceNote: 'Precio de referencia', desc: 'Turbia y jugosa, con aroma tropical.', ingredients: null },
    { id: 'A17', type: 'item', category: 'bebidas', group: 'Cerveza artesanal', name: 'Bock artesanal', price: 170, photo: ASSETS.menu.A17, priceNote: 'Precio de referencia', desc: 'Maltosa y con cuerpo, de tradición alemana.', ingredients: null },

    /* ---------- Brunch ---------- */
    { id: 'R01', type: 'item', category: 'brunch', name: 'Rise & Shine', price: 150, desc: 'Un desayuno completo para empezar el día con energía.', ingredients: null, photo: ASSETS.menu.R01 },
    { id: 'R02', type: 'item', category: 'brunch', name: 'Loaded Skillet', price: 150, desc: 'Sartén caliente cargada de ingredientes de desayuno.', ingredients: null, photo: ASSETS.menu.R02 },
    { id: 'R03', type: 'item', category: 'brunch', name: 'Avocado Toast', price: 125, desc: 'Pan tostado con aguacate.', ingredients: null, photo: ASSETS.menu.R03 },
    { id: 'R04', type: 'item', category: 'brunch', name: 'The Melt', price: 150, desc: 'Sándwich caliente con queso fundido.', ingredients: null, photo: ASSETS.menu.R04 },
    { id: 'R05', type: 'item', category: 'brunch', name: 'Chilaquiles Xilaango', price: 100, photo: ASSETS.menu.R05, desc: 'Chilaquiles en una de las versiones de la casa.', ingredients: null },
    { id: 'R06', type: 'item', category: 'brunch', name: 'Chilaquiles Homeslice', price: 100, photo: ASSETS.menu.R06, desc: 'Los chilaquiles insignia de HomeSlice.', ingredients: null },
    { id: 'R07', type: 'item', category: 'brunch', name: 'Pane Dolce', price: 125, photo: ASSETS.menu.R07, desc: 'Pan dulce de inspiración italiana.', ingredients: null },
    { id: 'R08', type: 'item', category: 'brunch', name: 'Jugo de Naranja', price: 50, photo: ASSETS.menu.R08, desc: 'Jugo de naranja para acompañar tu brunch.', ingredients: null },
    { id: 'R09', type: 'item', category: 'brunch', name: 'Machiato', price: 30, photo: ASSETS.menu.R09, desc: 'Espresso con un toque de leche.', ingredients: null },
    {
      id: 'R10', type: 'item', category: 'brunch', name: 'Mimosa', price: 100, photo: ASSETS.menu.R10,
      desc: 'Vino espumoso con jugo de naranja.', ingredients: null,
      variants: [{ id: 'copa', label: 'Copa', price: 100 }, { id: 'bottomless', label: 'Bottomless', price: 250 }]
    }
  ];

  /* ---------------------------------------------------------------
     10. Normalización: estado, etiquetas y valores por defecto
     --------------------------------------------------------------- */
  const statusFor = (p) => {
    if (BROWSE_ONLY_IDS.includes(p.id)) return 'browse';
    if (p.type === 'arma') return 'pending';
    return 'demo';
  };

  const tagsFor = (id) => Object.keys(DIET).filter((key) => DIET[key].includes(id));

  const PRODUCTS = RAW_PRODUCTS.map((p) => Object.freeze({
    ...p,
    category: p.type === 'pizza' ? 'pizza' : p.category,
    group: p.group || null,
    status: statusFor(p),
    tags: tagsFor(p.id),
    extras: Object.freeze(p.extras ? p.extras.map((x) => ({ ...x })) : []),
    variants: p.variants ? Object.freeze(p.variants.map((v) => ({ ...v }))) : null,
    photo: p.photo || null,
    photos: p.photos || null,
    priceNote: p.priceNote || null
  }));

  /* Venta cruzada del carrito: «Hazlo comida completa» */
  const CROSS_SELL = ['E04', 'B01', 'D05'];

  /* Comprobaciones de integridad (solo consola, no afectan la interfaz) */
  const ids = new Set(PRODUCTS.map((p) => p.id));
  [...BROWSE_ONLY_IDS, ...CROSS_SELL, ...Object.values(DIET).flat()].forEach((id) => {
    if (!ids.has(id)) console.warn(`[HomeSlice] ID de producto inexistente en reglas: ${id}`);
  });
  if (new Set(PHOTO_FILES).size !== PHOTO_FILES.length) console.warn('[HomeSlice] Hay rutas de fotografía repetidas en PHOTO_FILES.');
  [...Object.values(ASSETS.hero), ...Object.values(ASSETS.menu)].forEach((path) => {
    if (!PHOTO_FILES.includes(path)) console.warn(`[HomeSlice] Fotografía sin registrar en PHOTO_FILES: ${path}`);
  });

  const deepFreeze = (obj) => {
    Object.values(obj).forEach((v) => { if (v && typeof v === 'object') deepFreeze(v); });
    return Object.freeze(obj);
  };

  return deepFreeze({
    ASSETS,
    PHOTO_FILES,
    RESTAURANT,
    DEMO,
    CATEGORIES,
    PIZZA_STYLES,
    SIZE_LABELS,
    TOPPINGS,
    TOPPING_PRICES,
    STATUS_LABELS,
    DIET,
    DIET_LABELS,
    PRODUCTS,
    CROSS_SELL
  });
})();

window.HS_DATA = HS_DATA;
