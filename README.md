# FREE LUNCH — Parallel GitHub Actions Cloud Renderer

This repo renders the **free-lunch-cafe-kit** Remotion + Three.js project into a smooth **true 30 fps MP4** using **8 parallel free GitHub Actions runners** (unlimited free minutes on a public GitHub repo).

## How to run (works from phone or PC)

1. Go to [github.com/new](https://github.com/new) and create a **Public** repository.
2. Upload the contents of this zip (`code/`, `.github/`, `README.md`) to your repository root (keep the `.github/workflows/render-free-lunch.yml` path intact).
3. Open the **Actions** tab → click **Render FREE LUNCH (30 fps)** → click **Run workflow**.
   - Choose **`Preview`** (`540×960`, faster) or **`Video`** (`1080×1920`, Full HD).
4. When all 8 chunks and the `stitch` job finish (green check), scroll to **Artifacts** at the bottom of the workflow run and download **`free-lunch-30fps-mp4`**.
