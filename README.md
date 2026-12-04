# Threadline: clothing store for Morocco (React + Vite)

## Run it
```
npm ci
npm run dev        # open the printed localhost URL
npm run build      # production files go to /dist
```

GitHub Pages deployment is configured in `.github/workflows/pages.yml`. Set the repository's Pages source to **GitHub Actions** in Settings → Pages.

## What's inside
- 79 products, prices in Moroccan dirhams (MAD)
- Women / Men sections with dropdown menus, category chips, filters (price, size, sale, stock), sorting and search
- Product pages: photo gallery with zoom, colours that switch the photo, sizes and size guide, stock levels, reviews
- Wishlist, bag with free-delivery progress bar, checkout with **cash on delivery** or card, promo codes, order history
- About, Contact, FAQ pages; works on phones

## Make it yours
- `src/products.js`: products, prices, stock, promo codes, delivery prices (35 MAD, free from 500 MAD), cities.
- Photos are in `public/images/products/` (named `<product id>-<n>.jpg`). Replace a file with your own photo
  (same name, portrait 4:5 looks best) or change the `images` paths in `src/products.js`.
- `src/styles.css`: colours and fonts are at the top in `:root`.
- Store name: search for THREADLINE in `src/components/Header.jsx` and `Footer.jsx`.

Photos: Unsplash (free to use under the Unsplash License). Swap them for your own product photos before launch.

## Before selling for real
Orders are only saved in the shopper's browser and card payment is a demo. To receive orders you need a backend
(or a service like Shopify, YouCan or a Google Sheet/email integration) and, for cards, a payment provider such as CMI.
