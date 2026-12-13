-- Run once as postgres. The single existing non-anonymous Auth account must
-- match BURN_OWNER_USER_ID. Abort instead of choosing among multiple accounts.
begin;
do $migration$
declare
  owner_id uuid;
  verified text;
  target text;
  rule text;
begin
  select id into strict owner_id from auth.users
    where not is_anonymous and deleted_at is null;
  verified := format(
    $rule$((select auth.uid()) = %L::uuid and (select auth.jwt()->>'aal') = 'aal2')$rule$,
    owner_id
  );

  -- Restrictive policies narrow existing grants without granting new access.
  foreach target in array array['public.categories', 'public.tags', 'public.post_tags',
                                 'public.posts', 'public.diaries', 'storage.objects']
  loop
    rule := verified;
    if target = 'storage.objects' then
      rule := format($rule$(bucket_id not in ('blog-images', 'gallery') or %s)$rule$, verified);
    end if;
    execute format('create policy admin_mfa_insert on %s as restrictive for insert
                    to anon, authenticated with check (%s)', target, rule);
    execute format('create policy admin_mfa_update on %s as restrictive for update
                    to anon, authenticated using (%s) with check (%s)', target, rule, rule);
    execute format('create policy admin_mfa_delete on %s as restrictive for delete
                    to anon, authenticated using (%s)', target, rule);
  end loop;

  execute format('create policy admin_mfa_drafts on public.posts as restrictive for select
                  to anon, authenticated using (status = ''published'' or %s)', verified);
  execute format('create policy admin_mfa_runs on public.translation_runs as restrictive for select
                  to anon, authenticated using (%s)', verified);
  execute format('create policy admin_mfa_comments on public.comments as restrictive for delete
                  to anon, authenticated using (%s)', verified);
end
$migration$;

create policy admin_mfa_translations on public.post_translations as restrictive
  for select to anon, authenticated using (
    exists (select 1 from public.posts where posts.id = post_translations.post_id)
  );

-- Lab reads and signed uploads are authorized by the server only.
create policy private_admin_labs on storage.objects as restrictive
  for all to anon, authenticated using (bucket_id <> 'admin-labs')
  with check (bucket_id <> 'admin-labs');

-- Anonymous deletion goes through the token check in /api/comments.
revoke select on public.comments from anon, authenticated;
grant select (id, post_id, author_name, content, created_at)
  on public.comments to anon, authenticated;
commit;
