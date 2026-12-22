// Your Supabase project. Both values are made to be public: the database rules protect the data.
// Never put a "secret" or "service_role" key in this app.
// While these are empty, the app runs without login and keeps scores on the phone only.
export const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL || '';
export const SUPABASE_KEY = process.env.EXPO_PUBLIC_SUPABASE_KEY || '';
