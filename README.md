# GenX LMS

React + Vite website with a Supabase backend (login, database, security rules). Nothing else to run.

## Set up from scratch (10 minutes)
1. **New Supabase project:** https://supabase.com -> New project. Save the database password. Wait until it finishes starting.
2. **Database:** open **SQL Editor** -> **New query** -> paste ALL of `supabase/setup.sql` -> **Run**. It should say *Success*. Run it only once per project.
3. **Turn off email confirmation** (so sign-up works instantly): **Authentication -> Sign In / Providers -> Email** -> switch **Confirm email** off -> Save.
4. **Connect the app:** **Project Settings -> API Keys**. Copy the **Project URL** and the **publishable (anon)** key. Create a file named `.env` next to `package.json`:
   ```env
   VITE_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
   VITE_SUPABASE_ANON_KEY=your-publishable-key
   ```
   Never use the `secret` / `service_role` key.
5. **Run:** `npm install` (first time only), then `npm run dev`. Open http://localhost:5173.
6. **Your Admin account:** click *Create an account* and sign up. **The first account ever created becomes the Admin automatically.** Then log in on the **Admin** tab.
7. **Add people:** Admin -> **Users** -> **Add student or teacher** (full name, email, department, password).
8. **Teacher:** log in on the Teacher tab -> **Create Course** (set department and semester) -> **Create Quiz**.
9. **Student:** log in on the Student tab -> **Semester Catalog** -> pick department and semester -> **Enroll** -> **Quizzes**.

If you change `.env`, stop and restart `npm run dev`.

## Passwords
Saved in the database (Supabase Auth) as a one-way hash, never as readable text. Nobody, including the Admin, can view them.

## Security
Row-level security protects every table. Quiz answers sit in a table students cannot read, and scoring runs inside the database. Students can only see their own data; teachers only their own courses and quizzes.

## Not included yet
Assessments with grading, AI assistant / study plan, file uploads, progress charts.
