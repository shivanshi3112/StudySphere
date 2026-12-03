
// StudySphere - Supabase Configuration

const SUPABASE_URL = "https://sxrmhkfwpsqlbsffbxms.supabase.co";

const SUPABASE_ANON_KEY = "sb_publishable_rzFwSohpqjRZ8RohdK1OCA_lPHWO-4s";

// Initialize Supabase
const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_ANON_KEY
);
