# FrameForge AI

Explore YouTube thumbnail styles, colour palettes and layouts in a responsive design workspace.

**[Open the live demo](https://frameforge-ai-zeta.vercel.app)** · [Browse sample thumbnails](https://frameforge-ai-zeta.vercel.app/community)

## Features

- Enter a video title and optional design prompt.
- Choose from five styles, eight colour palettes and three aspect ratios.
- Preview and download six original 1280 × 720 sample thumbnails.
- Sign in with email to access private thumbnail history when the database is connected.

The gallery and generator controls are available without signing in. Live Gemini generation is disabled. Samples are static designs.

## Tech stack

| Layer | Technologies |
| --- | --- |
| Frontend | React, TypeScript, Vite, Tailwind CSS, Motion, React Router |
| API | Node.js, Express, Vercel Functions, express-session, bcrypt |
| Database | Mongoose, MongoDB Community locally, MongoDB Atlas in production |
| Optional integrations | Google Gemini, Cloudinary, Google OAuth |

## Screenshots

![Sample gallery](docs/community.png)

<details>
<summary>Home and generator</summary>

![FrameForge AI home](docs/home.png)
![Thumbnail generator](docs/generate.png)
</details>

## Local installation

Install Git, Node.js 24 LTS and MongoDB Community Server. Start MongoDB on port 27017, then run these commands in PowerShell.

```powershell
git clone https://github.com/Siddhartha03112004/frameforge-ai.git
Set-Location frameforge-ai
npm ci --prefix server
npm ci --prefix client
Copy-Item server/.env.example server/.env
Copy-Item client/.env.example client/.env
```

Generate a local session secret and start both servers.

```powershell
node -e "const f=require('fs'),p='server/.env';f.writeFileSync(p,f.readFileSync(p,'utf8').replace(/^SESSION_SECRET=\r?$/m,'SESSION_SECRET='+require('crypto').randomBytes(48).toString('hex')))"
npm run dev
```

Open [localhost:5173](http://localhost:5173). The API runs on port 3000 and uses the local `frameforge_ai` database. No cloud credentials are required.
