import type { PostgrestError } from '@supabase/supabase-js';

/**
 * True when a query failed because a table doesn't exist yet,
 * which usually means a migration hasn't been run.
 */
export function isMissingTable(error: PostgrestError | null): boolean {
  return error?.code === 'PGRST205' || error?.code === '42P01';
}

export const RUN_MIGRATIONS_MESSAGE =
  'The database is missing a table. Run the latest migration in Supabase (see supabase/migrations).';
