# Korean food shop

Online shop for a Korean food company in Mongolia. Buyers sign up, order, and pay by нэхэмжлэх (invoice). Staff check the bank and close each invoice on the staff page. The shop is in Mongolian, Korean and English; the staff page is in Mongolian and English.

## Run it on your computer

Install [Node.js](https://nodejs.org) 22.13 or newer. Nothing else is needed. In this folder:

```
npm run staff:add -- you@example.com "Your name"
npm start
```

The first command asks for a password for the staff page. Then open:

- Shop: http://localhost:3000
- Staff page: http://localhost:3000/staff

Everything is saved in `data/shop.db`. To start again with an empty shop, stop it and delete the `data` folder. Run the tests with `npm test`.

## Files

| File | What it holds |
| --- | --- |
| `server/settings.js` | **Prices, delivery fee, bank account, seller name and contact. Change them here.** |
| `public/*.html` | The shop, one file for each page: `index` (home), `products`, `product`, `about`, `history`, `location`, `delivery` (delivery, payment, returns), `guide`, `company`, `cart`, `signup`, `signin`, `account`, `checkout`, `payment`, `order`, `track` |
| `public/pages/*.js` | What each page does, one file for each page |
| `public/parts.js` | Pieces that several pages share: header, footer, product card, basket panel, invoice, icons |
| `public/shop.js` | What every page shares: basket, sign-in, language |
| `public/texts.js`, `products.js`, `shop.css` | Texts in three languages, the products, the look |
| `public/staff.html`, `staff.css`, `staff.js` | The staff page |
| `public/runtime.js` | Small helper that draws the screens. Rarely needs changing |
| `server/app.js` | Accounts, orders and closing invoices |
| `server/google.js` | "Continue with Google" |
| `server/node.js`, `sqlite.js` | Runs the shop on an ordinary computer or server |
| `server/cloudflare.js`, `wrangler.jsonc` | Runs the same shop on Cloudflare |
| `index.html`, `.nojekyll` | Only for the GitHub Pages preview: they make its link open `public/`. That preview has no server, so prices, sign-up and orders do not work there |
| `migrations/` | The database tables. To change them, add a new numbered file |

To add a product, add it to `products` in `server/settings.js` and, with the same `id`, to `public/products.js`.

To add a page, copy `public/guide.html` and `public/pages/guide.js`, give them a new name, and add the page to `main` or `help` in `public/shop.js` if it belongs in the menu. Its address is the file's name without `.html`. Keep links relative (`products`, not `/products`), because the GitHub Pages preview is in a subfolder.

## How an order moves

`awaiting` → `paid` → `sent` → `delivered`, or `awaiting` → `cancelled`.

- The server gives every order its own number, such as `KA-270101-001`. It is also the invoice number and the text the buyer writes on the bank transfer.
- Staff type the amount that arrived. If it differs from the total, they must write why.
- Closing can be undone, with a reason, until the order goes to delivery. Every step is kept with the time and the person's name.

## Continue with Google

Buyers can sign up and sign in with one press. A new buyer then gives only a phone number and says whether they buy for a company. The button stays hidden until the server has the two values below.

1. Open [Google Auth Platform](https://console.cloud.google.com/auth/overview), make a project, and fill in the app name and e-mail. Choose **External** as the audience.
2. Under **Clients**, create a client of type **Web application**. Add these under **Authorized redirect URIs**, exactly as written:
   - `https://kamt.mn/api/google/back` (the shop's real address, and a second line with `www.` if that opens the shop too)
   - `http://localhost:3000/api/google/back` (to try it on your computer)
3. Give the server the client ID and client secret as `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`. **Never put the secret in this repository.**
   - Your computer or an ordinary server: two lines in a file named `.env` in this folder, such as `GOOGLE_CLIENT_ID=...`. Git ignores that file.
   - Cloudflare: `npx wrangler secret put GOOGLE_CLIENT_ID`, then the same for `GOOGLE_CLIENT_SECRET`.
4. Before opening the shop, press **Publish app** under **Audience**. Google shows the shop's name and logo only after it has checked them, which needs a home page and a privacy policy on the shop's own domain.

If a Google address already has an account here, the two are joined and the old password stops working, because the shop never checked who made that account. Google does not work inside the Facebook and Instagram apps' own browser, so there the shop asks people to open Chrome or Safari, and the e-mail form still works.

## Put it online

The code is the same in both places.

**An ordinary server, such as Cloud.mn.** Run `npm start` as a service behind a web server that provides HTTPS (Caddy or nginx), with `TRUST_PROXY=1`. The web server must pass on `Host`, `X-Forwarded-For` and `X-Forwarded-Proto`. Set up a daily backup of `data/`.

**Cloudflare.** Needs the paid Workers plan ($5 a month): the free plan allows 10 ms of computing per request, and storing passwords safely takes longer.

```
npx wrangler d1 create korean-food-shop        # put the id it prints into wrangler.jsonc
npx wrangler d1 migrations apply korean-food-shop --remote
npm run -s staff:add -- you@example.com "Your name" --sql > staff.sql
npx wrangler d1 execute korean-food-shop --remote --file staff.sql
npx wrangler deploy
```

Delete `staff.sql` afterwards.

## Not ready yet

- **Placeholders:** the 25 000 ₮ price is an example (set `examplePrices` to `false` once it is real). Delivery fee, return terms, bank account, address, opening hours, phone and e-mail are blank. So are K-AMT's own dates in the timeline (`hist` in `public/texts.js`). The product pictures wait for the client.
- **QPay, Ebarimt and sending orders to the delivery company** are not connected. QPay shows as "coming soon", and staff mark delivery by hand.
- **E-mail:** the shop sends none, so there is no "forgot password" and no check that an address is real, except for people who use Google.
