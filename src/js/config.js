export const config = {
  supabase: {
    url: import.meta.env.VITE_SUPABASE_URL,
    anonKey: import.meta.env.VITE_SUPABASE_ANON_KEY
  },
  genesys: {
    apiSecret: import.meta.env.GENESYS_API_SECRET
  }
};

export function validateConfig() {
  const errors = [];

  if (!config.supabase.url) {
    errors.push('VITE_SUPABASE_URL is missing');
  }

  if (!config.supabase.anonKey) {
    errors.push('VITE_SUPABASE_ANON_KEY is missing');
  }

  if (errors.length > 0) {
    console.error('=== CONFIGURATION ERROR ===');
    console.error('Missing environment variables:');
    errors.forEach(error => console.error(`  - ${error}`));
    console.error('');
    console.error('Please ensure your .env file contains:');
    console.error('  VITE_SUPABASE_URL=your_supabase_url');
    console.error('  VITE_SUPABASE_ANON_KEY=your_supabase_anon_key');
    console.error('');
    console.error('After adding these variables, restart the dev server.');
    console.error('===========================');

    return false;
  }

  console.log('✅ Configuration loaded successfully');
  return true;
}
