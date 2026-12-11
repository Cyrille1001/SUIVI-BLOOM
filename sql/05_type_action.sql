-- Bloom : « Action à mener » = appel ou visite (à exécuter une seule fois sur une base déjà en service)
alter table visites add column if not exists type_action text not null default 'visite' check (type_action in ('appel','visite'));
notify pgrst, 'reload schema';
