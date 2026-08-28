# The Clinical Research Shop

A static storefront for selling clinical-trial document templates (protocols,
SOPs, monitoring plans, trackers), with Stripe Checkout for payment and a
Netlify Function for secure, time-limited file delivery.

No build step required for the frontend — it's plain HTML/CSS/JS. The only
moving parts that need Node are the two Netlify Functions (`create-checkout`,
`verify-download`, `download`).

## What's in here

```
index.html               The main storefront page
terms.html               Terms of Use (linked from the footer)
privacy.html             Privacy Policy (linked from the footer)
css/style.css            Styles
js/products-data.js       Product + sticker catalog shown to visitors (display only)
js/main.js                Rendering, filtering, modal, checkout flow
js/hero-bg.js              Animated network background in the hero section
data/products.json        Same catalog as products-data.js, kept as an
                           easy-to-edit source — regenerate products-data.js
                           from it if you edit this instead
netlify/functions/
  _shared/catalog.js       SERVER-SIDE prices — this is what Stripe actually
                            charges. Keep in sync with products-data.js.
  create-checkout.js       Creates a Stripe Checkout session
  verify-download.js       Confirms payment, issues a 24-hour download token
  download.js               Serves the purchased file for a valid token
scripts/upload-file.js     One-off script to upload a real file for a product
netlify.toml               Netlify build/functions config
package.json                Dependencies for the functions (stripe, blobs)
.env.example                 List of environment variables you need to set
```

## 1. Set up Stripe (~10 minutes)

1. Create an account at stripe.com if you haven't.
2. In the Stripe dashboard, toggle to **Test mode** first (top right) — build
   and test the whole flow with test cards before going live.
3. Go to **Developers -> API keys** and copy the **Secret key** (starts with
   `sk_test_...`).
4. You'll add this as an environment variable in Netlify (step 3 below) —
   never put it directly in any file that gets committed to git.

## 2. Push this to GitHub (recommended over drag-and-drop)

Drag-and-drop deploys work for a first look, but you'll want git so future
changes and function updates deploy automatically.

```bash
cd clinical-trials-store
git init
git add .
git commit -m "Initial site"
```

Create an empty repo on GitHub, then:

```bash
git remote add origin <your-repo-url>
git branch -M main
git push -u origin main
```

## 3. Deploy on Netlify

1. Netlify dashboard -> **Add new site -> Import an existing project**.
2. Connect the GitHub repo you just pushed.
3. Build settings: leave **Build command** blank, **Publish directory** as
   `.` (Netlify will read these from `netlify.toml` anyway).
4. Before the first deploy finishes mattering, go to **Site configuration ->
   Environment variables** and add:
   - `STRIPE_SECRET_KEY` = your `sk_test_...` key from step 1
5. Deploy. Netlify will install `stripe` and `@netlify/blobs` automatically
   from `package.json` when it builds the functions.

## 4. Connect your domain

**Site configuration -> Domain management -> Add a domain** -> enter your
purchased domain. Netlify will show you 1-2 DNS records to add at your
registrar (Namecheap, Cloudflare, etc.) — usually an A record or CNAME.
Propagation is usually under an hour, sometimes up to 24.

## 5. Test the full flow before going live

1. Visit your Netlify URL (or domain once connected).
2. Click a product -> **Buy & download**.
3. Use a Stripe test card: `4242 4242 4242 4242`, any future expiry, any CVC.
4. You should land back on the site with a "Payment confirmed" banner and a
   download link. Since no real files are uploaded yet, it'll download a
   placeholder `.txt` explaining that — this confirms the whole pipeline
   (Stripe -> verification -> token -> file serving) works end to end.

## 6. Uploading real product files (replacing placeholders)

Each product's file lives in Netlify Blobs, keyed by its document ID (e.g.
`CRS-PLN-001`). To upload a real file:

1. Get your **Site ID**: Site configuration -> General -> Site details.
2. Get a **personal access token**: click your avatar -> User settings ->
   Applications -> Personal access tokens -> New token.
3. Run:
   ```bash
   NETLIFY_SITE_ID=your-site-id \
   NETLIFY_AUTH_TOKEN=your-token \
   node scripts/upload-file.js CRS-PLN-001 ./real-files/vendor-oversight-plan.docx
   ```
4. Repeat for each product ID in `netlify/functions/_shared/catalog.js`.

Once a file is uploaded for a product ID, `download.js` will serve that real
file instead of the placeholder automatically — no redeploy needed.

## 7. Set up the Contact form (Netlify Forms)

The Contact section on the homepage uses Netlify's built-in form handling —
no server code needed. Once you deploy, Netlify automatically detects the
`<form data-netlify="true">` in `index.html` and starts collecting
submissions, but **you still need to turn on email notifications**:

1. Netlify dashboard -> your site -> **Forms** tab. You should see a "contact"
   form listed after your first deploy (and after someone submits it once,
   or after a redeploy if it doesn't show immediately).
2. Click into it -> **Settings and usage** -> **Form notifications** ->
   **Add notification** -> **Email notification** -> enter the email
   address you want submissions sent to.
3. Test it by submitting the form yourself once it's live.

Netlify's free tier includes a limited number of form submissions per month
— check their current limits if you expect high volume.

## 8. Go live

Once test purchases work end to end:

1. Flip Stripe out of **Test mode** in its dashboard.
2. Get your **live** secret key (`sk_live_...`) from Developers -> API keys.
3. Replace `STRIPE_SECRET_KEY` in Netlify's environment variables with the
   live key, and trigger a redeploy.
4. Make a small real purchase yourself to confirm everything works, then
   refund it from the Stripe dashboard.

## Adding, removing, or repricing products

- **Display info** (name, description, what's included): edit
  `js/products-data.js` (and `data/products.json` if you want to keep them
  matching).
- **Price actually charged**: edit `netlify/functions/_shared/catalog.js`.
  This file — not the frontend — is what Stripe uses, so a mismatch here
  just means the price shown and the price charged differ; keep both in sync
  by hand.
- Product IDs must match across both files, and a file must be uploaded
  (step 6) under that same ID for the real document to be delivered.
- Stickers work the same way as documents — they're a separate `STICKERS`
  array in `js/products-data.js` and separate entries in `catalog.js`, but
  go through the same checkout and download pipeline. The actual sticker
  graphics (PNGs bundled into a `.zip`) aren't designed yet — the sticker
  section is otherwise fully functional and ready for real artwork once
  you have it.

## Known limits worth knowing about

- Netlify Functions cap request/response size, so this setup is best for
  documents up to a few MB (typical Word/Excel/PDF templates are well under
  this). If you later sell large files (video, big datasets), you'd want to
  move file storage to something like S3 with presigned URLs instead.
- Download links are valid for 30 days after purchase. If a customer needs a
  resend later, there's no self-serve mechanism yet — you'd look up their
  Stripe payment and manually run `scripts/upload-file.js`-style access, or
  we can add a "resend" flow later if that comes up often.
