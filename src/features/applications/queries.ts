import 'server-only';
import fs from 'node:fs/promises';
import { getCurrentUser } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import type { Application } from '@/types';
import { LEGACY_DATA_FILE } from './legacy-import';

/** The signed-in user's applications, newest first. */
export async function getApplications(): Promise<Application[]> {
  const user = await getCurrentUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('applications')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });
  if (error) throw new Error(`Couldn't load applications: ${error.message}`);
  return data ?? [];
}

/** Personal edition: is there old Career Hub data next to this app to import? */
export async function hasLegacyData(): Promise<boolean> {
  try {
    await fs.access(LEGACY_DATA_FILE('opportunities.json'));
    return true;
  } catch {
    return false;
  }
}
