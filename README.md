# GenX LMS

A learning management system with three roles: **Student**, **Teacher** and **Admin**. Built with React, Vite and Supabase.

**Live site:** https://genx-lms.netlify.app

## Features

**Students**
- Browse the Semester Catalog by department and semester, and enroll in courses
- Take quizzes, with instant scores and grades
- Submit assessments and see marks and feedback
- Download course files
- Study assistant and personalised study plan, built from your own quiz scores and deadlines
- Progress charts

**Teachers**
- Create courses, quizzes and assessments
- Grade student submissions with marks and feedback
- Upload course materials (up to 10 MB per file)
- Analytics for quiz and assessment averages

**Admins**
- Add student and teacher accounts
- Change user roles
- View and manage all courses

## Tech stack

- React 18 + Vite
- React Router (hash routing)
- Supabase: Auth, PostgreSQL with Row Level Security, Storage

## Security

- Passwords are stored as one-way hashes, never as plain text
- Row Level Security protects every table
- Quiz answers are kept in a table students cannot read, and scoring runs inside the database
- The first account created becomes the Admin; everyone after starts as a Student

## Setup

1. Create a free project at [supabase.com](https://supabase.com).
2. In the **SQL Editor**, run `supabase/setup.sql`, then `supabase/extras.sql`. Run each only once.
3. Create a `.env` file next to `package.json`:
   ```
   VITE_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
   VITE_SUPABASE_ANON_KEY=your-publishable-key
   ```
   Use the publishable key only. Never use the `secret` or `service_role` key.
4. Install and run:
   ```
   npm install
   npm run dev
   ```
5. Open http://localhost:5173 and sign up. The first account becomes the Admin.

## Deploy

```
npm run build
```

Upload the `dist` folder to Netlify, then add the site address in Supabase under **Authentication → URL Configuration**.

## Project structure

```
src/          React app (pages, components, services)
supabase/     Database setup (setup.sql, extras.sql)
```
