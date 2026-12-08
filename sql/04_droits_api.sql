-- Bloom : droits d'accès de l'API (à exécuter APRÈS schema.sql, 02_roles.sql et 03_caisse.sql)
-- Depuis 2026, Supabase n'ouvre plus automatiquement les nouvelles tables à l'API : sans ces droits,
-- l'application ne peut pas lire le profil de l'utilisateur et le déconnecte juste après la connexion.
-- Seuls les comptes connectés (authenticated) reçoivent des droits ; la sécurité ligne par ligne (RLS) reste en place.
grant usage on schema public to authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;
grant execute on all functions in schema public to authenticated;

-- Pour les tables, séquences et fonctions créées plus tard
alter default privileges in schema public grant select, insert, update, delete on tables to authenticated;
alter default privileges in schema public grant usage, select on sequences to authenticated;
alter default privileges in schema public grant execute on functions to authenticated;
