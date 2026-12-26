# Portfolio (Next.js + Supabase)
## Setup
1. Create a project at supabase.com. Open **SQL Editor**, paste `supabase/schema.sql`, run.
2. **Authentication → Users → Add user**: create your admin email + password. Then **Authentication → Providers → Email**: turn **off "Allow new users to sign up"** so only you can ever be an admin (RLS trusts any authenticated user).
3. `cp .env.local.example .env.local` and fill in URL + anon key (Project Settings → API).
4. `npm install && npm run dev` → site at http://localhost:3000, admin at /admin.
5. In /admin → Profile, fill in your name, bio, socials, resume link.
## Deploy to Vercel
1. Push to GitHub. 2. vercel.com → Add New Project → import repo (Next.js is auto-detected).
3. Add env vars `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`. 4. Deploy.
5. Supabase → Authentication → URL Configuration: set Site URL to your Vercel domain.
