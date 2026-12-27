# Morventic Remarketing Vercel deployment

Deploy only the `/frontend` root directory as a Vite React project. Use `npm run build` and output directory `dist`. Configure Vercel's SPA routing from `frontend/vercel.json`. The Node.js backend in `/backend` is designed for a persistent Node runtime with a durable filesystem and is NOT served by this frontend-only Vercel deployment. Until a production persistent API/database and environment variables are configured, admin login, live inquiries, uploads, and product management are not operational on Vercel. No SSL/custom domain or legal approval is implied.

Brand assets are derived from the client's MR visual reference, rendered as a newly drawn vector mark; final client approval and trademark screening remain pending.
