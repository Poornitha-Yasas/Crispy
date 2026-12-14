# Crispy — Artisan Chicken Burgers & Kitchen

A modern, responsive restaurant web application for **Crispy**, featuring interactive menu filtering, dish customization, a slide-out cart & checkout flow, table reservations, live operating hours, a kitchen journal, and optional local JSON persistence.

## Features

- **Interactive Menu & Search:** Filter 15 dishes across 6 categories (Pizza, Burger, Bread, Seafoods, Coffee, Chicken) with live keyword search and crisp SVG category icons.
- **Dish Customization & Cart Drawer:** Customize portions, spice levels, and kitchen notes; apply promo codes (`CRISPY10`, `WEEKEND20`); toggle delivery or self-pickup with automatic free delivery over $30.
- **Table Reservations:** Validated booking form with date/time slots aligned to store hours (automatically blocking Sunday closures), booking references, and cancellation support.
- **Live Store Hours & Kitchen Journal:** Real-time Open/Closed status badge, interactive recipe stories, Special Offers, FAQs, and My Orders & Bookings modal.
- **Zero-Dependency Local Server:** Works standalone by opening `index.html` (`localStorage`), or run `npm start` for a lightweight Node.js server with file-backed REST endpoints (`/api/orders`, `/api/reservations`, `/api/newsletter`).

## Project Structure

```text
Crispy/
├── index.html
├── favicon.svg
├── server.js
├── package.json
├── LICENSE
├── README.md
└── assets/
    ├── css/
    │   └── style.css
    ├── js/
    │   ├── data.js
    │   ├── store.js
    │   └── app.js
    └── images/
        ├── logo.svg
        ├── icon-*.svg
        ├── menu-*.png
        └── *.jpg
```

## Getting Started

### Option 1: Run with Local Server (Recommended)
```bash
npm start
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### Option 2: Open Directly
Open `index.html` directly in any modern browser — no build step required.

## Author

**Poornitha Yasas** — [GitHub](https://github.com/Poornitha-Yasas)

## License

This project is licensed under the [MIT License](./LICENSE).
