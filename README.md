# StockFlow — Présentation DevOps

Diaporama React + Framer Motion (27 diapositives, en français) pour la soutenance du projet StockFlow.

## Lancer

```powershell
npm install
npm run dev        # http://localhost:5180
```

Navigation : `←` `→` (ou espace), `O` sommaire, `F` plein écran, clic sur une capture pour zoomer.
Sur tablette et téléphone, chaque diapositive défile verticalement et un glissement horizontal passe à la suivante.
Chaque diapositive a son ancre (`#1` … `#27`).

## Déployer (Vercel)

Le dépôt est prêt pour Vercel (`vercel.json`) :

1. Sur vercel.com, **Add New → Project** et importer `salahchouiref/stock_flow_presentation`.
2. Framework : **Vite** (détecté automatiquement). Build `npm run build`, sortie `dist`.
3. **Deploy**. Chaque push sur `main` redéploie la présentation.

Build local : `npm run build` (dossier `dist/` statique, chemins relatifs).

## Répartition de la parole

| Ordre | Membre | Diapositives |
|---|---|---|
| 1 | Salaheddine Chouiref | 3–5 : contexte, Scrum/Jira, backlog |
| 2 | Salaheddine Benchraa | 6–9 : feuille de route, sprint 1, workflow et graphe Git |
| 3 | Wissal Elmesaadi | 10–11 : tests, GitHub Actions |
| 4 | Anass Elghanjaoui | 12–13 : Docker, livraison continue blitz.cloud |
| 5 | Wissal Elmesaadi | 14–16 : vue d'ensemble sprint 3, SonarQube, scénario qualité |
| 6 | Salaheddine Chouiref | 17–19 : Kubernetes, scénario HPA, self-healing |
| 7 | Anass Elghanjaoui | 20–23 : Actuator, Prometheus, PromQL, scénario de panne |
| 8 | Salaheddine Benchraa | 24–25 : Grafana, alerting |
| — | Toute l'équipe | 1–2, 26–27 : couverture, sommaire, bilan, liens |

## Données et captures

- `src/data/jira.json` : export Jira (`../docs/Jira.csv`, 05/12/2026).
- `src/data/prs.json` : PR fusionnées dans `main` (`git log --first-parent --merges`).
- `src/data/*.txt` : sorties kubectl réelles des scénarios du 18/12/2026.
- `public/shots/` : captures prises le 18/12 avec `scripts/capture.mjs` (Edge headless) ;
  les captures SonarQube, le graphique HPA et le schéma du pipeline viennent des preuves de l'équipe.
- `captures-supplementaires/` : autres captures non utilisées dans le diaporama.
