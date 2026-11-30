# sosabv.com

The website of SOSA BV, the poker consultancy of Misha van de Kar. It is one static page in plain HTML, CSS and JavaScript, with no build step, no cookies and no third party requests. It is hosted on GitHub Pages at https://www.sosabv.com.

```
index.html          the page
css/style.css       all styles
js/main.js          email links, header, intro, scroll reveals, text scramble
assets/brand/       logo, club mark, favicons, share image
assets/fonts/       Sora and JetBrains Mono (self hosted, OFL licence)
assets/img/         photo (see below)
CNAME               custom domain for GitHub Pages
```

## Preview locally

From this folder, run

```
python3 -m http.server 8000
```

and open http://localhost:8000. The page uses root paths such as `/css/style.css`, so open it through the server rather than as a file.

## Deploy

GitHub Pages publishes the `main` branch from the repository root, so pushing to `main` updates the site within a minute or two. Keep the `CNAME` file: it holds the custom domain.

DNS for sosabv.com (at GoDaddy): four `A` records for `@` pointing to `185.199.108.153`, `185.199.109.153`, `185.199.110.153` and `185.199.111.153`, and a `CNAME` record for `www` pointing to `bpplatform.github.io`. Enforce HTTPS in the repository's Pages settings once the DNS check passes.

## Common changes

**Email address.** Change the `MAIL` line at the top of `js/main.js`. Also update the `<noscript>` link in the contact section of `index.html`, which is only shown when JavaScript is off.

**Replacing the photo.** Save the new grayscale 4:5 photo (512 × 641) over `assets/img/misha.jpg`, then recreate the WebP version with

```
cwebp -q 85 assets/img/misha.jpg -o assets/img/misha.webp
```

If the new photo has a different size, update the `width` and `height` on the `<img>` in the About section of `index.html` so the layout does not shift while it loads. Original camera files named `IMG_*` in `assets/img/` are ignored by git and never published.
