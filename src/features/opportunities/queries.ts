import 'server-only';
import { getCurrentUser } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import type { Opportunity } from '@/types';

/** All open notifications and job postings in the shared feed. */
export async function getOpenOpportunities(): Promise<Opportunity[]> {
  await getCurrentUser();
  const supabase = await createClient();
  const { data, error } = await supabase.from('opportunities').select('*').eq('status', 'open');
  if (error) throw new Error(`Couldn't load opportunities: ${error.message}`);
  return data ?? [];
}
