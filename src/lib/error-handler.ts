import { supabase } from './supabase';
import { OperationType, SupabaseErrorInfo } from '../types';

export function handleSupabaseError(error: unknown, operationType: OperationType, table: string | null) {
  const user = supabase.auth.getUser();
  const errInfo: SupabaseErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: null,
      email: null,
    },
    operationType,
    table
  }
  user.then(u => {
    errInfo.authInfo.userId = u.data?.user?.id ?? null;
    errInfo.authInfo.email = u.data?.user?.email ?? null;
    console.error('Supabase Error: ', JSON.stringify(errInfo, null, 2));
  });
  throw new Error(JSON.stringify(errInfo));
}
