import { supabase } from '../lib/supabase';

export const getMyProfile = async () => {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error('User belum login.');
  }

  const { data, error } = await supabase
    .from('profiles')
    .select('id, name, phone, role')
    .eq('id', user.id)
    .single();

  if (error) {
    throw error;
  }

  return data;
};