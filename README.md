# Korean food shop

Online shop design for a Korean food company in Mongolia. The page is in Mongolian, with a switch to Korean and English.

## Open it

Download the repository and open `index.html` in a browser. There is nothing to install.

## Files

| File | What it holds |
| --- | --- |
| `index.html` | All the screens: home, products, product detail, basket, sign-up and sign-in, order form, payment, confirmation, order tracking, My account |
| `shop.css` | Colors, fonts and layout |
| `shop.js` | Products, prices, texts in three languages, basket and order steps |
| `runtime.js` | Small helper that draws the screens and updates them. Rarely needs changing |
| `images/` | Banner, dish and pack pictures |

To change a product, edit the list `P` near the top of `shop.js`. The price for every product is `PR`.

## Not real yet

This is the design only. Nothing is sent or saved, and reloading the page clears the basket, the account and the orders.

- Sign-up and passwords are a demo. The real site needs a server that stores accounts safely.
- Order numbers are made in the browser. The server must give each order its own number, because the client uses it to match bank transfers.
- Payment (invoice, QPay, bank transfer), Ebarimt and sending orders to the delivery company are not connected.
- The 25 000 ₮ price is an example. Delivery fee, bank account, phone and e-mail are blank.
- The shop name and logo are placeholders until the client confirms them.
- Pictures were made from the product labels. Original photos should replace them.
