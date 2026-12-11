# Thread Drop — storefront concept

A static, multi-page demo store. No build step and no backend; the bag is saved in the browser (localStorage).

Run it from this folder:

    python3 -m http.server 5173
    # then open http://localhost:5173

Pages
- index.html     — home: 0–100 logo loader, three-model poster hero, scroll story, testimonials, product rail, lookbook, hoodie split
- shop.html      — all products; ?c=tee or ?c=hoodie; animated filter / sort / grid size, quick add
- product.html   — ?p=<handle>; gallery + zoom + lightbox, size picker, add to bag, size guide
- checkout.html  — demo checkout (nothing is sent or charged); code DROP10 = 10% off

Code
- assets/js/data.js   — product catalogue (edit prices, images, stock here)
- assets/js/core.js   — nav, bag icon + drop-into-bag animation, bag drawer, page transitions, smooth scroll
- assets/js/*.js      — one script per page
- assets/css/base.css — brand tokens (primary #142DA6) and shared components

Placeholders: free-shipping threshold (Rs. 2,999), Express price, size-guide numbers,
Instagram link and the Friday 8 PM drop countdown are made up for the demo.
