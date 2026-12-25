-- COOPACT Tickets. Pegar completo en Supabase > SQL Editor > Run (una sola vez, proyecto nuevo).

create table public.areas (id uuid primary key default gen_random_uuid(), nombre text not null unique check (length(trim(nombre)) between 1 and 80), activo boolean not null default true);
create table public.sedes (id uuid primary key default gen_random_uuid(), nombre text not null unique check (length(trim(nombre)) between 1 and 80), activo boolean not null default true);
create table public.ajustes (id int primary key default 1 check (id = 1), horas_alta int not null default 4 check (horas_alta between 1 and 720), horas_media int not null default 24 check (horas_media between 1 and 720), horas_baja int not null default 72 check (horas_baja between 1 and 720));

create table public.perfiles (
  id uuid primary key references auth.users on delete cascade,
  nombre text not null check (length(trim(nombre)) between 1 and 80), email text not null,
  area_id uuid not null references public.areas, sede_id uuid not null references public.sedes,
  lugar text not null default '' check (length(lugar) <= 80),
  rol text not null default 'usuario' check (rol in ('usuario','tecnico','admin')),
  activo boolean not null default true, created_at timestamptz not null default now());

create table public.tickets (
  id uuid primary key default gen_random_uuid(), numero bigint generated always as identity unique,
  titulo text not null check (length(trim(titulo)) between 1 and 120), descripcion text not null default '' check (length(descripcion) <= 3000),
  categoria text not null check (length(categoria) <= 40), urgencia text not null check (urgencia in ('baja','media','alta')),
  estado text not null default 'nuevo' check (estado in ('nuevo','proceso','solucionado','cerrado')),
  autor_id uuid not null default auth.uid() references public.perfiles, area_id uuid not null references public.areas, sede_id uuid not null references public.sedes,
  lugar text not null default '' check (length(lugar) <= 80), asignado_id uuid references public.perfiles,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(), vence_at timestamptz not null, resuelto_at timestamptz,
  calificacion int check (calificacion between 1 and 5), comentario_cal text check (length(comentario_cal) <= 500));
create index on public.tickets (autor_id); create index on public.tickets (estado); create index on public.tickets (asignado_id);

create table public.mensajes (
  id uuid primary key default gen_random_uuid(), ticket_id uuid not null references public.tickets on delete cascade,
  autor_id uuid default auth.uid() references public.perfiles, tipo text not null default 'texto' check (tipo in ('texto','nota','evento')),
  texto text not null default '' check (length(texto) <= 3000), created_at timestamptz not null default clock_timestamp());
create index on public.mensajes (ticket_id, created_at);

create table public.adjuntos (
  id uuid primary key default gen_random_uuid(), ticket_id uuid not null references public.tickets on delete cascade,
  mensaje_id uuid references public.mensajes on delete cascade, autor_id uuid not null default auth.uid() references public.perfiles,
  tipo text not null check (tipo in ('foto','audio')), path text not null unique, created_at timestamptz not null default now());
create index on public.adjuntos (ticket_id);

-- ---------- Quién es quién ----------
create function public.es_activo() returns boolean language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.perfiles where id = auth.uid() and activo) $$;
create function public.es_soporte() returns boolean language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.perfiles where id = auth.uid() and activo and rol in ('tecnico','admin')) $$;
create function public.es_admin() returns boolean language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.perfiles where id = auth.uid() and activo and rol = 'admin') $$;
create function public.puede_ver_ticket(p_id uuid) returns boolean language sql stable security definer set search_path = '' as
$$ select public.es_activo() and exists (select 1 from public.tickets where id = p_id and (autor_id = auth.uid() or public.es_soporte())) $$;
create function public.limite(desde timestamptz, u text) returns timestamptz language sql stable security definer set search_path = '' as
$$ select desde + make_interval(hours => case u when 'alta' then horas_alta when 'media' then horas_media else horas_baja end) from public.ajustes where id = 1 $$;

-- ---------- Automático ----------
-- Al registrarse se crea el perfil como trabajador y entra directo. El administrador puede quitarle el acceso.
create function public.crear_perfil() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  -- Las cuentas creadas en el panel de Supabase no traen estos datos: se usan valores iniciales.
  insert into public.perfiles (id, nombre, email, area_id, sede_id, lugar)
  values (new.id,
    left(coalesce(nullif(trim(new.raw_user_meta_data->>'nombre'), ''), split_part(new.email, '@', 1)), 80), new.email,
    coalesce(nullif(new.raw_user_meta_data->>'area_id', '')::uuid, (select id from public.areas where activo order by nombre = 'Sistemas' desc, nombre limit 1)),
    coalesce(nullif(new.raw_user_meta_data->>'sede_id', '')::uuid, (select id from public.sedes where activo order by nombre limit 1)),
    left(coalesce(new.raw_user_meta_data->>'lugar', ''), 80));
  return new;
end $$;
create trigger al_registrarse after insert on auth.users for each row execute function public.crear_perfil();

create function public.cuidar_perfil() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is not null and (new.rol, new.activo) is distinct from (old.rol, old.activo) and (not public.es_admin() or old.id = auth.uid()) then
    raise exception 'No tienes permiso para cambiar accesos.';
  end if;
  return new;
end $$;
create trigger cuidar_perfil before update on public.perfiles for each row execute function public.cuidar_perfil();

create function public.preparar_ticket() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    select area_id, sede_id into new.area_id, new.sede_id from public.perfiles where id = new.autor_id;
    new.vence_at := public.limite(now(), new.urgencia);
    return new;
  end if;
  new.updated_at := clock_timestamp();
  if new.asignado_id is distinct from old.asignado_id and new.asignado_id is not null
     and not exists (select 1 from public.perfiles where id = new.asignado_id and activo and rol in ('tecnico','admin')) then
    raise exception 'Esa persona no es de soporte.';
  end if;
  if new.urgencia <> old.urgencia then new.vence_at := public.limite(old.created_at, new.urgencia); end if;
  if new.estado <> old.estado then
    if new.estado in ('solucionado','cerrado') then new.resuelto_at := coalesce(old.resuelto_at, now());
    elsif old.estado in ('solucionado','cerrado') then
      new.resuelto_at := null; new.calificacion := null; new.comentario_cal := null; new.vence_at := public.limite(now(), new.urgencia);
    end if;
  end if;
  return new;
end $$;
create trigger preparar_ticket before insert or update on public.tickets for each row execute function public.preparar_ticket();

create function public.anotar_ticket() returns trigger language plpgsql security definer set search_path = '' as $$
declare quien uuid := auth.uid();
begin
  if tg_op = 'INSERT' then
    insert into public.mensajes (ticket_id, autor_id, tipo, texto) values (new.id, new.autor_id, 'evento', 'Ticket enviado');
    return null;
  end if;
  if new.asignado_id is distinct from old.asignado_id then
    insert into public.mensajes (ticket_id, autor_id, tipo, texto) values (new.id, quien, 'evento', coalesce((select nombre || ' está a cargo' from public.perfiles where id = new.asignado_id), 'Quedó sin persona a cargo'));
  end if;
  if new.urgencia <> old.urgencia then
    insert into public.mensajes (ticket_id, autor_id, tipo, texto) values (new.id, quien, 'evento', 'Urgencia: ' || case new.urgencia when 'alta' then 'Urgente' when 'media' then 'Importante' else 'Puede esperar' end);
  end if;
  if new.estado <> old.estado then
    insert into public.mensajes (ticket_id, autor_id, tipo, texto) values (new.id, quien, 'evento',
      case when new.estado = 'cerrado' and new.calificacion is not null then 'Confirmó que ya funciona'
        else 'Cambió a: ' || case new.estado when 'nuevo' then 'Enviado' when 'proceso' then 'En atención' when 'solucionado' then 'Solucionado' else 'Cerrado' end end);
  end if;
  return null;
end $$;
create trigger anotar_ticket after insert or update on public.tickets for each row execute function public.anotar_ticket();

create function public.avisar_mensaje() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.tipo = 'texto' then update public.tickets set updated_at = now() where id = new.ticket_id; end if;
  return null;
end $$;
create trigger avisar_mensaje after insert on public.mensajes for each row execute function public.avisar_mensaje();

-- ---------- Acciones de quien envió el ticket ----------
create function public.confirmar_ticket(p_id uuid, p_calificacion int, p_comentario text default null) returns void language plpgsql security definer set search_path = '' as $$
begin
  update public.tickets set estado = 'cerrado', calificacion = p_calificacion, comentario_cal = p_comentario
  where id = p_id and autor_id = auth.uid() and estado = 'solucionado' and public.es_activo();
  if not found then raise exception 'Este ticket ya cambió. Míralo otra vez.'; end if;
end $$;
create function public.reabrir_ticket(p_id uuid) returns void language plpgsql security definer set search_path = '' as $$
begin
  update public.tickets set estado = 'proceso' where id = p_id and autor_id = auth.uid() and estado = 'solucionado' and public.es_activo();
  if not found then raise exception 'Este ticket ya cambió. Míralo otra vez.'; end if;
  insert into public.mensajes (ticket_id, autor_id, tipo, texto) values (p_id, auth.uid(), 'evento', 'Avisó que todavía no funciona');
end $$;

-- ---------- Permisos ----------
alter table public.areas enable row level security; alter table public.sedes enable row level security; alter table public.ajustes enable row level security;
alter table public.perfiles enable row level security; alter table public.tickets enable row level security; alter table public.mensajes enable row level security; alter table public.adjuntos enable row level security;

revoke all on public.areas, public.sedes, public.ajustes, public.perfiles, public.tickets, public.mensajes, public.adjuntos from anon, authenticated;
grant select on public.areas, public.sedes to anon, authenticated;
grant insert (nombre), update (nombre, activo) on public.areas, public.sedes to authenticated;
grant select, update (horas_alta, horas_media, horas_baja) on public.ajustes to authenticated;
grant select, update (nombre, area_id, sede_id, lugar, rol, activo) on public.perfiles to authenticated;
grant select, insert (titulo, descripcion, categoria, urgencia, lugar), update (estado, asignado_id, urgencia) on public.tickets to authenticated;
grant select, insert (ticket_id, tipo, texto) on public.mensajes to authenticated;
grant select, insert (ticket_id, mensaje_id, tipo, path) on public.adjuntos to authenticated;
revoke execute on all functions in schema public from public, anon;
grant execute on function public.es_activo(), public.es_soporte(), public.es_admin(), public.puede_ver_ticket(uuid), public.confirmar_ticket(uuid, int, text), public.reabrir_ticket(uuid) to authenticated;
revoke execute on function public.limite(timestamptz, text), public.crear_perfil(), public.cuidar_perfil(), public.preparar_ticket(), public.anotar_ticket(), public.avisar_mensaje() from authenticated;

create policy ver on public.areas for select to anon, authenticated using (true);
create policy crear on public.areas for insert to authenticated with check (public.es_admin());
create policy cambiar on public.areas for update to authenticated using (public.es_admin()) with check (public.es_admin());
create policy ver on public.sedes for select to anon, authenticated using (true);
create policy crear on public.sedes for insert to authenticated with check (public.es_admin());
create policy cambiar on public.sedes for update to authenticated using (public.es_admin()) with check (public.es_admin());
create policy ver on public.ajustes for select to authenticated using (public.es_activo());
create policy cambiar on public.ajustes for update to authenticated using (public.es_admin()) with check (public.es_admin());
-- Un trabajador ve su perfil y los nombres del equipo de soporte; soporte ve a todos.
create policy ver on public.perfiles for select to authenticated using (id = (select auth.uid()) or (select public.es_soporte()) or (rol <> 'usuario' and (select public.es_activo())));
create policy cambiar on public.perfiles for update to authenticated using ((id = (select auth.uid()) and (select public.es_activo())) or (select public.es_admin())) with check (id = (select auth.uid()) or (select public.es_admin()));
create policy ver on public.tickets for select to authenticated using ((select public.es_soporte()) or (autor_id = (select auth.uid()) and (select public.es_activo())));
create policy crear on public.tickets for insert to authenticated with check (autor_id = (select auth.uid()) and (select public.es_activo()));
create policy cambiar on public.tickets for update to authenticated using ((select public.es_soporte())) with check ((select public.es_soporte()));
create policy ver on public.mensajes for select to authenticated using (public.puede_ver_ticket(ticket_id) and (tipo <> 'nota' or (select public.es_soporte())));
create policy crear on public.mensajes for insert to authenticated with check (autor_id = (select auth.uid()) and public.puede_ver_ticket(ticket_id) and (tipo = 'texto' or (tipo = 'nota' and (select public.es_soporte()))));
create policy ver on public.adjuntos for select to authenticated using (public.puede_ver_ticket(ticket_id));
create policy crear on public.adjuntos for insert to authenticated with check (autor_id = (select auth.uid()) and public.puede_ver_ticket(ticket_id) and path like ticket_id::text || '/%');

-- ---------- Fotos y audios (privados, máximo 10 MB) ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('adjuntos', 'adjuntos', false, 10485760, array['image/jpeg','audio/webm','audio/mp4','audio/ogg']);
create policy "ver adjuntos" on storage.objects for select to authenticated using (bucket_id = 'adjuntos' and public.puede_ver_ticket(((storage.foldername(name))[1])::uuid));
create policy "subir adjuntos" on storage.objects for insert to authenticated with check (bucket_id = 'adjuntos' and public.puede_ver_ticket(((storage.foldername(name))[1])::uuid));

-- ---------- Actualización en vivo ----------
alter publication supabase_realtime add table public.tickets, public.mensajes;

-- ---------- Datos iniciales (se cambian luego en Ajustes) ----------
insert into public.ajustes default values;
insert into public.areas (nombre) values ('Caja y Operaciones'),('Créditos'),('Cobranzas'),('Atención al Socio'),('Contabilidad'),('Recursos Humanos'),('Gerencia'),('Sistemas');
insert into public.sedes (nombre) values ('Oficina Principal Tocache');
