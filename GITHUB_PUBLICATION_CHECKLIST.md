# AgentSphere — GitHub Publication Checklist

## Repository readiness

- [x] Repository structure reviewed
- [x] Source code and project configuration are present
- [x] MIT License exists at `LICENSE`
- [x] `README.md` includes project overview, features, architecture, screenshots, setup instructions, and license information
- [x] Dependencies and build output are excluded from Git
- [x] Demo media and video folders are excluded from Git
- [x] Environment and deployment metadata are excluded from Git
- [x] Release notes for v1.0.0 are available
- [ ] Push changes to `main`
- [ ] Create GitHub tag and release `v1.0.0`
- [ ] Verify the README renders correctly on GitHub
- [ ] Verify the public repository contains no local or secret files

## Files and folders to upload

Upload the project source and documentation:

- `src/`
- `public/`, including `public/.well-known/agent.json` and `public/.well-known/did.json`
- `UI Images/` only for the five named README screenshots
- `ARCHITECTURE.md`
- `CONTRIBUTING.md`
- `DEMO_SCRIPT.md`
- `DEVPOST.md`
- `DEVPOST_SUBMISSION.md`
- `FEATURES.md`
- `QUICKSTART.md`
- `RELEASE_NOTES_v1.0.0.md`
- `GITHUB_RELEASE_v1.0.0.md`
- `GITHUB_PUBLICATION_CHECKLIST.md`
- `SCREENSHOT_CHECKLIST.md`
- `VIDEO_PRODUCTION_PLAN.md`
- `README.md`
- `LICENSE`
- `index.html`
- `package.json`
- `package-lock.json`
- `vite.config.ts`
- `tailwind.config.js`
- `postcss.config.js`
- `tsconfig.json`
- `tsconfig.app.json`
- `tsconfig.node.json`
- `vercel.json`
- `.gitignore`

## Files and folders to exclude

Do not upload or track:

- `.git/`
- `node_modules/`
- `dist/`
- `UI Videos/`
- `AgentSphere*Final*Demo_Video/`
- `*.mp4`, `*.mov`, `*.avi`, `*.webm`
- `.vercel/`
- `.env`, `.env.*`, or any other `.env*` file
- Editor and operating-system metadata such as `.vscode/`, `.idea/`, `.DS_Store`, and `Thumbs.db`
- Build output, logs, coverage reports, and temporary local files
- `UI Images/Screenshot 2026-11-19 124817.png` because it is a non-README local screenshot

Keep `.env.example` only if it contains variable names and placeholder values, never real secrets.

## Pre-publish verification

```bash
npm install
npm run lint
npm run build
npm run preview
```

Confirm that no secrets exist in source files, public assets, Git history, or configuration files before pushing.
