# Temperature Converter

Small vanilla HTML/CSS/JS app that converts temperatures between Celsius, Fahrenheit, and Kelvin.

Usage
- Open [index.html](index.html) in a browser.
- Enter a numeric temperature, choose the input unit, then click "Convert".
- The page displays conversions to all three units and shows validation or absolute-zero warnings.

Run locally (optional):
```bash
python -m http.server 8000
# then open http://localhost:8000
```

Deploy to GitHub Pages (live):

1. Create a new GitHub repository and copy the remote URL.
2. From this project folder, run:

```bash
git init
git add .
git commit -m "Initial commit: temperature converter"
git branch -M main
git remote add origin <REMOTE_URL>
git push -u origin main
```

3. The included GitHub Actions workflow (`.github/workflows/deploy.yml`) will automatically deploy the site to GitHub Pages when `main` is pushed. The site will be available at `https://<your-username>.github.io/<repo-name>/`.

Notes:
- Ensure the default branch on GitHub remains `main` (or adjust the workflow branch). 
- If you prefer another host (Netlify, Vercel), connect the repo there instead; those services auto-deploy from the repository too.
