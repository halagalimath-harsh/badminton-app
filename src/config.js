// Your Supabase project. Both values are made to be public: the database rules protect the data.
// Never put a "secret" or "service_role" key in this app.
// If these are empty, the app runs without login and keeps scores on the phone only.
const off = process.env.EXPO_PUBLIC_PHONE_ONLY === '1'; // used by tests
export const SUPABASE_URL = off ? '' : process.env.EXPO_PUBLIC_SUPABASE_URL || 'https://zpvmjurkmavqrwifuirm.supabase.co';
export const SUPABASE_KEY = off ? '' : process.env.EXPO_PUBLIC_SUPABASE_KEY || 'sb_publishable_kMPPbMyfhOqOQ_VglmPNVg_vz-o6PsT';
