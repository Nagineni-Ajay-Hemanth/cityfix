const SUPABASE_URL = 'https://xwobtgopfcknzrrupslr.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inh3b2J0Z29wZmNrbnpycnVwc2xyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzA1NTA1ODAsImV4cCI6MjA4NjEyNjU4MH0.MXYyV6tSXLiyfs9yOE-2yfC8QtTArJVTA4F2M5_zn0Y';

const _supabase = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Export for use in other files if using modules, but for simple script tags:
window.supabaseClient = _supabase;
