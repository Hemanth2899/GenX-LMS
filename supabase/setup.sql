-- GenX LMS - COMPLETE database setup. Paste this ENTIRE file into Supabase -> SQL Editor -> Run (once, on a new project).
create extension if not exists pgcrypto;

-- ---------- tables ----------
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null,
  role text not null default 'student' check (role in ('student','teacher','admin')),
  department text check (department in ('CSE','AIML','ECE','EEE','ME','CIVIL')),
  created_at timestamptz not null default now()
);
create table public.courses (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  code text not null unique,
  description text,
  department text not null check (department in ('CSE','AIML','ECE','EEE','ME','CIVIL')),
  semester int not null check (semester between 1 and 8),
  status text not null default 'published' check (status in ('draft','published')),
  created_at timestamptz not null default now()
);
create table public.enrollments (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (course_id, student_id)
);
create table public.quizzes (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  title text not null,
  duration_minutes int not null default 30 check (duration_minutes > 0),
  status text not null default 'published' check (status in ('draft','published','closed')),
  created_at timestamptz not null default now()
);
create table public.quiz_questions (
  id uuid primary key default gen_random_uuid(),
  quiz_id uuid not null references public.quizzes(id) on delete cascade,
  prompt text not null,
  options jsonb not null check (jsonb_typeof(options) = 'array' and jsonb_array_length(options) >= 2),
  marks int not null default 1 check (marks > 0)
);
-- Correct answers live in their own table that students can never read.
create table public.quiz_answers (
  question_id uuid primary key references public.quiz_questions(id) on delete cascade,
  correct_index int not null check (correct_index >= 0)
);
create table public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  quiz_id uuid not null references public.quizzes(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  score int not null,
  total int not null,
  submitted_at timestamptz not null default now(),
  unique (quiz_id, student_id)
);

-- ---------- helper functions (security definer = no RLS recursion) ----------
create function public.my_role() returns text language sql stable security definer set search_path = public as
$$ select role from public.profiles where id = auth.uid() $$;
create function public.owns_course(c uuid) returns boolean language sql stable security definer set search_path = public as
$$ select exists (select 1 from public.courses where id = c and teacher_id = auth.uid()) $$;
create function public.is_enrolled(c uuid) returns boolean language sql stable security definer set search_path = public as
$$ select exists (select 1 from public.enrollments where course_id = c and student_id = auth.uid()) $$;

-- ---------- profile is created automatically at sign-up ----------
-- The FIRST account ever created becomes the Admin. Everyone after that starts as a Student.
create function public.handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
declare v_role text := 'student';
begin
  if not exists (select 1 from public.profiles) then v_role := 'admin'; end if;
  insert into public.profiles (id, full_name, email, role, department)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data->>'full_name'), ''), 'GenX User'),
    new.email,
    v_role,
    case when new.raw_user_meta_data->>'department' in ('CSE','AIML','ECE','EEE','ME','CIVIL')
         then new.raw_user_meta_data->>'department' end
  );
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- row level security ----------
alter table public.profiles enable row level security;
alter table public.courses enable row level security;
alter table public.enrollments enable row level security;
alter table public.quizzes enable row level security;
alter table public.quiz_questions enable row level security;
alter table public.quiz_answers enable row level security;
alter table public.quiz_attempts enable row level security;

create policy "read profiles" on public.profiles for select to authenticated using (
  id = auth.uid() or role = 'teacher' or public.my_role() = 'admin'
  or exists (select 1 from public.enrollments e join public.courses c on c.id = e.course_id
             where e.student_id = profiles.id and c.teacher_id = auth.uid()));
create policy "admin updates profiles" on public.profiles for update to authenticated
  using (public.my_role() = 'admin') with check (public.my_role() = 'admin');

create policy "read courses" on public.courses for select to authenticated
  using (status = 'published' or teacher_id = auth.uid() or public.my_role() = 'admin');
create policy "teacher creates course" on public.courses for insert to authenticated
  with check (teacher_id = auth.uid() and public.my_role() = 'teacher');
create policy "owner or admin updates course" on public.courses for update to authenticated
  using (teacher_id = auth.uid() or public.my_role() = 'admin')
  with check (teacher_id = auth.uid() or public.my_role() = 'admin');
create policy "owner or admin deletes course" on public.courses for delete to authenticated
  using (teacher_id = auth.uid() or public.my_role() = 'admin');

create policy "read enrollments" on public.enrollments for select to authenticated
  using (student_id = auth.uid() or public.owns_course(course_id) or public.my_role() = 'admin');
create policy "student enrolls self" on public.enrollments for insert to authenticated with check (
  student_id = auth.uid() and public.my_role() = 'student'
  and exists (select 1 from public.courses c where c.id = course_id and c.status = 'published'));
create policy "student leaves course" on public.enrollments for delete to authenticated
  using (student_id = auth.uid() or public.my_role() = 'admin');

create policy "read quizzes" on public.quizzes for select to authenticated using (
  public.owns_course(course_id) or public.my_role() = 'admin'
  or (status in ('published','closed') and public.is_enrolled(course_id)));
create policy "owner updates quiz" on public.quizzes for update to authenticated
  using (public.owns_course(course_id) or public.my_role() = 'admin')
  with check (public.owns_course(course_id) or public.my_role() = 'admin');
create policy "owner deletes quiz" on public.quizzes for delete to authenticated
  using (public.owns_course(course_id) or public.my_role() = 'admin');

create policy "read questions" on public.quiz_questions for select to authenticated
  using (exists (select 1 from public.quizzes q where q.id = quiz_id));
create policy "owner reads answers" on public.quiz_answers for select to authenticated using (
  exists (select 1 from public.quiz_questions qq join public.quizzes q on q.id = qq.quiz_id
          where qq.id = question_id and (public.owns_course(q.course_id) or public.my_role() = 'admin')));
create policy "read attempts" on public.quiz_attempts for select to authenticated using (
  student_id = auth.uid() or public.my_role() = 'admin'
  or exists (select 1 from public.quizzes q where q.id = quiz_id and public.owns_course(q.course_id)));

-- ---------- quiz functions: the ONLY way to create quizzes / record scores ----------
create function public.create_quiz(p_course_id uuid, p_title text, p_duration int, p_questions jsonb)
returns uuid language plpgsql security definer set search_path = public as $$
declare v_quiz uuid; v_q jsonb; v_qid uuid; v_n int;
begin
  if not public.owns_course(p_course_id) then raise exception 'You can only create quizzes for your own courses'; end if;
  if coalesce(trim(p_title), '') = '' then raise exception 'Quiz title is required'; end if;
  if jsonb_typeof(p_questions) <> 'array' or jsonb_array_length(p_questions) = 0 then
    raise exception 'Add at least one question'; end if;
  insert into public.quizzes (course_id, title, duration_minutes)
  values (p_course_id, trim(p_title), greatest(coalesce(p_duration, 30), 1)) returning id into v_quiz;
  for v_q in select * from jsonb_array_elements(p_questions) loop
    v_n := jsonb_array_length(v_q->'options');
    if coalesce(trim(v_q->>'prompt'), '') = '' or v_n < 2 or (v_q->>'correct')::int not between 0 and v_n - 1 then
      raise exception 'Every question needs text, at least 2 options and a valid correct answer'; end if;
    insert into public.quiz_questions (quiz_id, prompt, options, marks)
    values (v_quiz, trim(v_q->>'prompt'), v_q->'options', greatest(coalesce((v_q->>'marks')::int, 1), 1))
    returning id into v_qid;
    insert into public.quiz_answers (question_id, correct_index) values (v_qid, (v_q->>'correct')::int);
  end loop;
  return v_quiz;
end $$;

create function public.submit_quiz(p_quiz_id uuid, p_answers jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_score int; v_total int;
begin
  if not exists (select 1 from public.quizzes q join public.enrollments e on e.course_id = q.course_id
                 where q.id = p_quiz_id and q.status = 'published' and e.student_id = auth.uid()) then
    raise exception 'You must be enrolled in this course and the quiz must be open'; end if;
  if exists (select 1 from public.quiz_attempts where quiz_id = p_quiz_id and student_id = auth.uid()) then
    raise exception 'You have already submitted this quiz'; end if;
  select coalesce(sum(qq.marks), 0),
         coalesce(sum(qq.marks) filter (where (p_answers->>qq.id::text) ~ '^[0-9]+$'
                                          and (p_answers->>qq.id::text)::int = a.correct_index), 0)
    into v_total, v_score
    from public.quiz_questions qq join public.quiz_answers a on a.question_id = qq.id
   where qq.quiz_id = p_quiz_id;
  if v_total = 0 then raise exception 'This quiz has no questions'; end if;
  insert into public.quiz_attempts (quiz_id, student_id, score, total) values (p_quiz_id, auth.uid(), v_score, v_total);
  return jsonb_build_object('score', v_score, 'total', v_total, 'percentage', round(100.0 * v_score / v_total, 1));
end $$;

revoke all on function public.create_quiz(uuid, text, int, jsonb) from public, anon;
revoke all on function public.submit_quiz(uuid, jsonb) from public, anon;
grant execute on function public.create_quiz(uuid, text, int, jsonb) to authenticated;
grant execute on function public.submit_quiz(uuid, jsonb) to authenticated;

-- ---------- admin / teacher can add users ----------
-- Lets an Admin add teachers/students/admins, and a Teacher add students.
-- Passwords are stored as bcrypt hashes by Supabase Auth (never as readable text).
create or replace function public.admin_create_user(
  p_email text, p_password text, p_full_name text, p_role text, p_department text)
returns uuid language plpgsql security definer set search_path = public, extensions as $$
declare
  v_id uuid := gen_random_uuid();
  v_email text := lower(trim(p_email));
  v_caller text := public.my_role();
begin
  if v_caller = 'admin' then null;
  elsif v_caller = 'teacher' and p_role = 'student' then null;
  else raise exception 'You are not allowed to add this type of user'; end if;
  if p_role not in ('student','teacher','admin') then raise exception 'Invalid role'; end if;
  if v_email !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' then raise exception 'Enter a valid email address'; end if;
  if length(coalesce(p_password, '')) < 8 then raise exception 'Password must be at least 8 characters'; end if;
  if coalesce(trim(p_full_name), '') = '' then raise exception 'Full name is required'; end if;
  if exists (select 1 from auth.users where lower(email) = v_email) then
    raise exception 'An account with this email already exists'; end if;

  insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
    confirmation_token, recovery_token, email_change_token_new, email_change,
    email_change_token_current, phone_change, phone_change_token, reauthentication_token)
  values ('00000000-0000-0000-0000-000000000000', v_id, 'authenticated', 'authenticated', v_email,
    crypt(p_password, gen_salt('bf')), now(),
    '{"provider":"email","providers":["email"]}',
    jsonb_build_object('full_name', trim(p_full_name), 'department', p_department), now(), now(),
    '', '', '', '', '', '', '', '');

  insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
  values (gen_random_uuid(), v_id, v_id::text,
    jsonb_build_object('sub', v_id::text, 'email', v_email, 'email_verified', true),
    'email', now(), now(), now());

  -- the signup trigger already created the profile (as student); set the real role
  update public.profiles set role = p_role where id = v_id;
  return v_id;
end $$;

revoke all on function public.admin_create_user(text, text, text, text, text) from public, anon;
grant execute on function public.admin_create_user(text, text, text, text, text) to authenticated;
