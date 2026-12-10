# 100 Students: Who Studies in Korea

An interactive scrollytelling data visualization exploring the 307,464 international students enrolled in South Korean higher education in April 2026 — who they are, where they come from, what they study, and where they live.

## Project Structure

```text
.
├── index.html          # Main HTML entry point (GitHub Pages ready)
├── favicon.svg         # Lightweight SVG favicon
├── css/
│   └── styles.css      # Responsive light-paper risograph stylesheet
├── js/
│   ├── data.js         # Datasets (incl. all 389 host campuses), narrative steps, and KOSTAT map paths
│   ├── globe-data.js   # 191-country & world landmass dataset for the interactive 3D Earth globe
│   └── app.js          # Interactive charts, maps, 3D globe, 389-campus lollipop graph, scroll sync & animations
├── .gitignore          # Ignores OS, local editor, and raw Excel data files
├── .nojekyll           # Disables Jekyll processing on GitHub Pages
└── README.md
```

## Running Locally

Because the scripts use standard relative paths without build steps or module bundlers, you can preview the project either way:

- Open `index.html` directly in a browser, or
- Start a quick local server:
  ```bash
  python3 -m http.server 8000
  ```
  and open `http://localhost:8000`.

## Deploying on GitHub Pages

1. Push this folder to a GitHub repository (removing any old backup `.html` files if no longer needed).
2. In your repository, go to **Settings → Pages**.
3. Under **Build and deployment**, select **Deploy from a branch**, choose `main` and `/ (root)`, and click **Save**.
4. GitHub Pages will publish `index.html` automatically at `https://<your-username>.github.io/<repo-name>/`.

## Data Sources

- Ministry of Education & KEDI / KESS annual international student statistics (1999–2026, as of April 1 each year), including official 2026 country, continent, university, funding, provincial, degree-level, and gender tables
- September 2026 policy shift from press reports of the Ministry release (Korea Herald, Seoulz)
- Province boundaries from Statistics Korea (KOSTAT, 2018), simplified for display
