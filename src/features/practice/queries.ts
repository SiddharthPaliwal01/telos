import 'server-only';
import { getCurrentUser } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import type { ErrorEntry, MockResult } from '@/types';

/** The user's mock results, oldest first (the order charts need). */
export async function getMocks(): Promise<MockResult[]> {
  const user = await getCurrentUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('mock_results')
    .select('*')
    .eq('user_id', user.id)
    .order('taken_on');
  if (error) throw new Error(`Couldn't load mocks: ${error.message}`);
  return data ?? [];
}

/** The user's error log, newest first. */
export async function getMistakes(): Promise<ErrorEntry[]> {
  const user = await getCurrentUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('error_log')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });
  if (error) throw new Error(`Couldn't load the error log: ${error.message}`);
  return data ?? [];
}
