create table profile(id int primary key default 1 check(id=1),name text,role text default 'AI & Workflow Automation Engineer',headline text,bio text,status text default 'Ready to Deploy',resume_url text,github text,linkedin text,youtube text,twitter text,email text);
insert into profile(name,headline,bio,email) values('Your Name','I build AI agents and workflows that run your business.','Edit this bio from /admin.','you@example.com');
create table projects(id uuid primary key default gen_random_uuid(),title text not null,category text default 'AI Agents',summary text,impact text,flow_trigger text,flow_logic text,flow_output text,tech text[] default '{}',live_url text,github_url text,image_url text,created_at timestamptz default now());
create table experience(id uuid primary key default gen_random_uuid(),title text not null,company text,location text,start_date text,end_date text,bullets text[] default '{}',sort_order int default 0);
create table education(id uuid primary key default gen_random_uuid(),degree text not null,institution text,year text,highlights text[] default '{}',sort_order int default 0);
create table messages(id uuid primary key default gen_random_uuid(),name text not null,email text not null,message text not null,status text default 'unread' check(status in('unread','read','archived')),created_at timestamptz default now());

do $$ declare t text; begin
foreach t in array array['profile','projects','experience','education'] loop
 execute format('alter table %I enable row level security',t);
 execute format('create policy "public read" on %I for select using(true)',t);
 execute format('create policy "admin insert" on %I for insert to authenticated with check(true)',t);
 execute format('create policy "admin update" on %I for update to authenticated using(true) with check(true)',t);
 execute format('create policy "admin delete" on %I for delete to authenticated using(true)',t);
end loop; end $$;

alter table messages enable row level security;
create policy "anyone can send" on messages for insert to anon,authenticated with check(char_length(message)<5000);
create policy "admin read" on messages for select to authenticated using(true);
create policy "admin update" on messages for update to authenticated using(true) with check(true);
create policy "admin delete" on messages for delete to authenticated using(true);

insert into storage.buckets(id,name,public) values('project-images','project-images',true) on conflict do nothing;
create policy "public view images" on storage.objects for select using(bucket_id='project-images');
create policy "admin upload images" on storage.objects for insert to authenticated with check(bucket_id='project-images');
create policy "admin update images" on storage.objects for update to authenticated using(bucket_id='project-images');
create policy "admin delete images" on storage.objects for delete to authenticated using(bucket_id='project-images');

alter publication supabase_realtime add table profile,projects,experience,education;
