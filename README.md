# VYRO website
Plain HTML, CSS and JavaScript. No dependencies, npm or build step: this folder is the production site.

## Run in Android Termux
    pkg update && pkg install python unzip
    termux-setup-storage
    cd ~ && unzip ~/storage/downloads/vyro-website.zip
    cd vyro && python -m http.server 8000
Open http://localhost:8000 in the phone browser. Stop with Ctrl+C.
- "No such file": check the ZIP name with `ls ~/storage/downloads`.
- "Address already in use": use port 8080.
- "Products could not load": open the localhost address, not the file itself. After editing, check the JSON commas.

## Publish on GitHub Pages
1. Create a repository and push the contents of `vyro` (including `.github`) to the `main` branch.
2. Settings > Pages > Source: GitHub Actions.
3. Run the Deploy workflow from the Actions tab if it ran before step 2.
Paths are relative, so a `/repository-name/` address works. The workflow writes the sitemap for a standard github.io address; edit it for a custom domain.

    pkg install git
    cd ~/vyro && git init -b main && git add . && git commit -m "VYRO site"
    git remote add origin https://github.com/YOUR-NAME/YOUR-REPO.git
    git push -u origin main
Git asks for your username and a personal access token. Never save the token in these files.

## Edit the shop
- `js/config.js`: WhatsApp number, delivery charge, price limit, hero title and image, announcement, return policy.
- `data/products.json`: one block per product. Copy a block to add (unique `id`), delete to remove.
  - Selling price is calculated: originalPrice x (100 - discount) / 100. It must be a whole number up to maxPrice, with discount 30 to 70, or the product is hidden.
  - `inStock`: true/false. `stock`: a number, or null if unknown (then `maxQty` applies per order). The limit is per browser, not live inventory.
  - `tags`: "new", "featured", "best". `added`: higher is newer.
  - `images`: put photos in `images/` (4:5 shape, under 150 KB) and list their paths.
- Page text is in `js/app.js` (`info`).
Commit and push to publish.
