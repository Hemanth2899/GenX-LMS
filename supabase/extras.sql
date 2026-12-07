-- GenX LMS extras: assessments + grading, course file uploads.
-- Run ONCE in Supabase -> SQL Editor, AFTER setup.sql. (Do not run setup.sql again.)

-- ---------- assessments & submissions ----------
create table public.assessments (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  title text not null,
  description text,
  due_date date,
  total_marks int not null default 100 check (total_marks > 0),
  created_at timestamptz not null default now()
);
create table public.submissions (
  id uuid primary key default gen_random_uuid(),
  assessment_id uuid not null references public.assessments(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  content text not null,
  submitted_at timestamptz not null default now(),
  marks int,
  feedback text,
  graded_at timestamptz,
  unique (assessment_id, student_id)
);
create table public.course_files (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  name text not null,
  path text not null unique,
  size_bytes bigint,
  uploaded_by uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.assessments enable row level security;
alter table public.submissions enable row level security;
alter table public.course_files enable row level security;

create policy "read assessments" on public.assessments for select to authenticated
  using (public.owns_course(course_id) or public.my_role() = 'admin' or public.is_enrolled(course_id));
create policy "teacher creates assessment" on public.assessments for insert to authenticated
  with check (public.owns_course(course_id));
create policy "owner updates assessment" on public.assessments for update to authenticated
  using (public.owns_course(course_id) or public.my_role() = 'admin')
  with check (public.owns_course(course_id) or public.my_role() = 'admin');
create policy "owner deletes assessment" on public.assessments for delete to authenticated
  using (public.owns_course(course_id) or public.my_role() = 'admin');

create policy "read submissions" on public.submissions for select to authenticated using (
  student_id = auth.uid() or public.my_role() = 'admin'
  or exists (select 1 from public.assessments a where a.id = assessment_id and public.owns_course(a.course_id)));
create policy "student submits" on public.submissions for insert to authenticated with check (
  student_id = auth.uid() and marks is null
  and exists (select 1 from public.assessments a where a.id = assessment_id and public.is_enrolled(a.course_id)));
-- A student may resubmit only until it has been graded, and can never set marks.
create policy "student resubmits" on public.submissions for update to authenticated
  using (student_id = auth.uid() and marks is null) with check (student_id = auth.uid() and marks is null);

-- Grading goes through this function so only the course teacher can set marks.
create function public.grade_submission(p_submission_id uuid, p_marks int, p_feedback text)
returns void language plpgsql security definer set search_path = public as $$
declare v_total int;
begin
  select a.total_marks into v_total
    from public.submissions s join public.assessments a on a.id = s.assessment_id
   where s.id = p_submission_id and (public.owns_course(a.course_id) or public.my_role() = 'admin');
  if v_total is null then raise exception 'Submission not found, or it is not yours to grade'; end if;
  if p_marks is null or p_marks < 0 or p_marks > v_total then raise exception 'Marks must be between 0 and %', v_total; end if;
  update public.submissions set marks = p_marks, feedback = nullif(trim(p_feedback), ''), graded_at = now()
   where id = p_submission_id;
end $$;
revoke all on function public.grade_submission(uuid, int, text) from public, anon;
grant execute on function public.grade_submission(uuid, int, text) to authenticated;

-- ---------- course files ----------
create policy "read course files" on public.course_files for select to authenticated
  using (public.owns_course(course_id) or public.my_role() = 'admin' or public.is_enrolled(course_id));
create policy "teacher adds course file" on public.course_files for insert to authenticated
  with check (public.owns_course(course_id) and uploaded_by = auth.uid());
create policy "owner deletes course file" on public.course_files for delete to authenticated
  using (public.owns_course(course_id) or public.my_role() = 'admin');

-- Private storage bucket (10 MB per file). Files live under <course id>/<file name>.
insert into storage.buckets (id, name, public, file_size_limit)
values ('course-files', 'course-files', false, 10485760) on conflict (id) do nothing;

create policy "course files: read" on storage.objects for select to authenticated using (
  bucket_id = 'course-files' and exists (select 1 from public.courses c
    where c.id::text = (storage.foldername(name))[1]
      and (c.teacher_id = auth.uid() or public.my_role() = 'admin' or public.is_enrolled(c.id))));
create policy "course files: upload" on storage.objects for insert to authenticated with check (
  bucket_id = 'course-files' and exists (select 1 from public.courses c
    where c.id::text = (storage.foldername(name))[1] and c.teacher_id = auth.uid()));
create policy "course files: delete" on storage.objects for delete to authenticated using (
  bucket_id = 'course-files' and exists (select 1 from public.courses c
    where c.id::text = (storage.foldername(name))[1] and (c.teacher_id = auth.uid() or public.my_role() = 'admin')));
