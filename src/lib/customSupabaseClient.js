import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://ioivhbpwvzzqjbwgeuov.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlvaXZoYnB3dnp6cWpid2dldW92Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjcwODE5NDAsImV4cCI6MjA4MjY1Nzk0MH0.QfxWBW1DzjIEgxqpwsiKYXpMOKtkKk9WHMJmr4yeyT8';

const customSupabaseClient = createClient(supabaseUrl, supabaseAnonKey);

export default customSupabaseClient;

export { 
    customSupabaseClient,
    customSupabaseClient as supabase,
};
