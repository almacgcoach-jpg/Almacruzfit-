/* Alma Cruz — conexión con la base de datos.
   Se rellena con los datos de Supabase > Project Settings > API.
   La "anon public key" es pública por diseño: la seguridad la ponen las reglas de la base de datos.
   Mientras esté vacío, la web y el panel funcionan en MODO DEMO (los datos se guardan solo en este navegador). */
window.AC_CONFIG = {
  supabaseUrl: 'https://pdzfmivspudcsehmfwbk.supabase.co',
  supabaseKey: 'sb_publishable_aCCGPEBwO4LFHUYZkFllmw_zG7zotfi'
};
