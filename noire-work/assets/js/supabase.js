/* Public browser configuration only. Never place a service_role key here. */
(() => {
  const SUPABASE_URL = 'https://fgdwtrqiegqjlcughwvh.supabase.co';
  const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_MyyHROUgodcV9kr2EA3bqw_CMUrXoHB';
  if (!window.supabase?.createClient) {
    console.error('Supabase SDK did not load.');
    return;
  }
  window.noireSupabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
})();
