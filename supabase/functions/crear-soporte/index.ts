// Registra personal de soporte. Solo la puede usar un administrador activo.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { registrar } from './registrar.js';

const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false, autoRefreshToken: false } });

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  let r = { estado: 500, cuerpo: { error: 'No se pudo registrar. Prueba otra vez.' } as Record<string, unknown> };
  try {
    const token = (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '');
    r = await registrar(sb, token, await req.json().catch(() => ({})));
  } catch (e) { console.error('crear-soporte', e); }
  return new Response(JSON.stringify(r.cuerpo), { status: r.estado, headers: { ...cors, 'Content-Type': 'application/json' } });
});
