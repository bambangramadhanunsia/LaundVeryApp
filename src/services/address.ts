import { supabase } from '../lib/supabase';

export type Address = {
  id: string;
  user_id: string;
  label: string;
  address: string;
  created_at: string;
  updated_at: string;
};

export const getMyAddresses = async (): Promise<Address[]> => {
  const { data, error } = await supabase
    .from('addresses')
    .select(
      'id, user_id, label, address, created_at, updated_at',
    )
    .order('created_at', {
      ascending: false,
    });

  if (error) {
    throw error;
  }

  return data ?? [];
};

export const createAddress = async (
  label: string,
  address: string,
): Promise<Address> => {
  const { data, error } = await supabase
    .from('addresses')
    .insert({
      user_id: (await supabase.auth.getUser()).data.user?.id,
      label,
      address,
    })
    .select(
      'id, user_id, label, address, created_at, updated_at',
    )
    .single();

  if (error) {
    throw error;
  }

  return data;
};