-- Run this in the Supabase SQL editor (Dashboard -> SQL Editor -> New query).
--
-- Lets signed-in admins delete vehicle records from the admin screen, under
-- the same rule as adding and editing them (see 0005_admins.sql). Without a
-- delete policy, row level security makes every delete match zero rows.
-- History records are separate and are not affected.

grant delete on public.vehicles to authenticated;

drop policy if exists "admin delete" on public.vehicles;

create policy "admin delete" on public.vehicles
  for delete to authenticated
  using (exists (select 1 from public.admins where user_id = auth.uid()));
