# HomeSlice Pizza · Ordering and reservations prototype

An academic web prototype for **HomeSlice Pizza**, an independent artisan pizzeria in Del Valle Sur, Mexico City, that serves Chicago Deep Dish and New York Style pizza. You can browse the full menu, build a pizza, order, and book a table. The site is written in Mexican Spanish.

### 👉 [Open the live site](https://abhay-kapil.github.io/homeslice-pizza-web/)

![Home page of HomeSlice Pizza](docs/screenshots/01-inicio.jpg)

> **This is a prototype.** Nothing is charged, there are no card fields and no sign-up, and nothing is sent to a server or to the restaurant. Orders and reservations are saved only in your own browser.

---

## Try it in two minutes

1. **Play with the pizza.** On the home page, scroll to *Tu rebanada. A tu manera.* and tap a few toppings. They drop onto the pizza and the price updates. Press **Arma tu pizza** to open the builder with the same toppings already selected.
2. **Order a pizza.** Go to [Menú › Pizzas Deep Dish](https://abhay-kapil.github.io/homeslice-pizza-web/#menu?cat=deep-dish) and open **Pepperoni Lovers**. Keep *Chicago · 15 cm*, add **Champiñones**, set the quantity to **2** and add it to the cart ($380 MXN).
3. **Add a starter.** In [Entradas](https://abhay-kapil.github.io/homeslice-pizza-web/#menu?cat=entradas), add **Famous Mozzarella Sticks** ($206 MXN).
4. **Check out.** Open the cart (the subtotal is **$586 MXN**) and press *Continuar pedido*. Fill in a name, a 10-digit phone number and an email, choose *Pago al recoger*, tick the review box and confirm.
5. **See the receipt.** You get the demo receipt **Pedido #HS001**.
6. **Book a table.** In [Reservaciones](https://abhay-kapil.github.io/homeslice-pizza-web/#reservaciones) you can request a table for up to 6 people, look at past events, or ask for a quote for a private event of 20 people or more.

**What you can order:** every pizza, starter, salad, pasta and dessert, plus coffee, shakes and soft drinks (50 items). Drinks with alcohol, cocktails and brunch are labelled *Solo consulta en restaurante* (in-restaurant only). You can read about them, but they can't go in the cart. *Arma tu pizza* shows the cost of your toppings, but its base price is confirmed by the restaurant, so it can't be ordered online either.

---

## Screens

### Pizza playground
Tap toppings to see them land on the pizza. The button carries your choice into the pizza builder.

![Interactive pizza with toppings](docs/screenshots/02-arma-tu-pizza.jpg)

### Menu
Search, 11 categories, and filters for vegetarian, spicy and kids. Each item is labelled orderable or restaurant-only. You can also choose delivery, pickup or browse-only mode.

![Menu with Deep Dish pizzas](docs/screenshots/03-menu.jpg)

### Product page
For pizzas, choose Chicago (15 or 30 cm) or New York (26 or 50 cm), a size, and from 17 standard and 6 premium toppings. Other dishes offer their own extras, such as added protein for pasta, and San Pellegrino lets you pick a bottle size. The price updates with every change.

![Pepperoni Lovers product page](docs/screenshots/04-producto.jpg)

### Cart
Change quantities, edit a line, remove it with *Deshacer* (undo), and see suggestions to complete the meal.

![Cart with a $586 MXN subtotal](docs/screenshots/05-carrito.jpg)

### Simulated checkout and receipt
The form checks every field and lists any errors at the top. Payment options are simulated, and the receipt can be printed.

<p align="center"><img src="docs/screenshots/06-comprobante.jpg" alt="Demo receipt #HS001" width="420"></p>

### Reservations, experiences and private events
Only times within opening hours can be booked, and on the current day times that have already passed are blocked.

![Reservations page](docs/screenshots/07-reservaciones.jpg)

### On a phone
Every screen adapts from 320 px phones to large desktops.

![Three screens on a phone](docs/screenshots/08-movil.jpg)

---

## What's inside

| | |
|---|---|
| **Screens** | Home, Menu, Product, Cart, Checkout, Confirmation, Reservations |
| **Catalog** | 96 items in 11 categories (50 orderable online), 106 photos, prices in MXN |
| **Pizzas** | 11 recipes in two styles, plus build-your-own |
| **Home page** | Live "open now" label in Mexico City time, scroll-driven text band, 3D photo tilt, pizza playground, parallax |
| **Accessibility** | WCAG AA contrast, full keyboard use, skip link, visible focus, screen-reader announcements, Escape closes dialogs, motion turns off when the device asks for reduced motion |
| **Data** | Saved in the browser (`localStorage`); it can be cleared from *Aviso de privacidad del prototipo* in the footer |

### Built with
Plain **HTML, CSS and JavaScript**. There are no frameworks, no build step and no backend. The typefaces are Barlow Condensed and Inter.

### Pages (URLs)
| Screen | Address |
|---|---|
| Home | `#inicio` |
| Menu | `#menu` (for example `#menu?cat=new-york`) |
| Product | `#producto?id=P02` |
| Build your pizza | `#producto?id=ARMA` |
| Cart | `#carrito` |
| Checkout | `#checkout` |
| Confirmation | `#confirmacion` |
| Reservations | `#reservaciones` |

### Files
```
index.html          every screen, dialog and template
styles.css          colours, type, components, layouts and home page effects
data.js             menu, prices, toppings, opening hours and photo paths
app.js              navigation, menu, cart, checkout, reservations and effects
assets/hero/        restaurant and ambience photos
assets/menu/        dish and drink photos
assets/logo/        logo
docs/screenshots/   images used in this README
```

### Run it on your computer
Download the repository (**Code › Download ZIP**), unzip it and open `index.html` in your browser.

---

## About HomeSlice Pizza

Calle Tlacoquemécatl 215, Col. Del Valle Sur, 03100, Benito Juárez, CDMX · Tel. 55 8956 7767

| | |
|---|---|
| Monday to Thursday | 14:00–21:00 |
| Friday and Saturday | 14:00–22:00 |
| Sunday | 14:00–20:00 |

Academic project by **Abhay Kapil**. This is not the official website of HomeSlice Pizza. Prices and availability are for reference only, and photos are used for academic purposes.
