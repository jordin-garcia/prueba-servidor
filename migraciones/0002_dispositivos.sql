alter table visitas
  add column moviles bigint not null default 0,
  add column escritorio bigint not null default 0;
