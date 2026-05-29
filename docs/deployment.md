# Deployment Notes

## GitHub

```bash
git init
git add .
git commit -m "Initial gratitude site"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/thank-you-haonan.git
git push -u origin main
```

## Vercel

Import the GitHub repository into Vercel.

Settings:

- Framework preset: Vite
- Build command: `npm run build`
- Output directory: `dist`
- Install command: `npm install`

## Updating the site

Push changes to GitHub. Vercel will automatically build and publish the latest version.
