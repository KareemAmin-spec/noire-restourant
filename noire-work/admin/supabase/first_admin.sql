-- 1) Create the admin's Auth user from Supabase Dashboard > Authentication > Users.
-- 2) Copy that user's UUID (not their email) and replace the placeholder below.
-- 3) Run this in SQL Editor. Never expose service_role keys or passwords in the website.
insert into public.admin_users (user_id)
values ('PASTE_AUTH_USER_UUID_HERE'::uuid)
on conflict (user_id) do nothing;
