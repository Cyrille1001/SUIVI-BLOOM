-- Bloom : onglet « Départements » (à exécuter une seule fois sur une base déjà en service, après 02_roles.sql)
create table if not exists departements(
  id uuid primary key default gen_random_uuid(), nom text not null unique, responsable text, created_at timestamptz default now());
insert into departements(nom) select * from (values ('ADN'),('Chantre'),('Portier (service d''accueil)'),('Évangélisation'),('Gestion de culte'),('Caissier(e)'),('Cellule d''appel')) v(n) where not exists (select 1 from departements);
alter table membres add column if not exists departement_id uuid references departements(id) on delete set null;

alter table departements enable row level security;
drop policy if exists "lire_departements" on departements;
drop policy if exists "ajouter_departements" on departements;
drop policy if exists "modifier_departements" on departements;
drop policy if exists "supprimer_departements" on departements;
create policy "lire_departements" on departements for select to authenticated using (is_active());
create policy "ajouter_departements" on departements for insert to authenticated with check (is_active());
create policy "modifier_departements" on departements for update to authenticated using (is_active()) with check (is_active());
create policy "supprimer_departements" on departements for delete to authenticated using (is_resp());

grant select, insert, update, delete on departements to authenticated;
notify pgrst, 'reload schema';
