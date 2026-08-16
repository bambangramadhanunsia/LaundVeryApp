import { supabase } from '../lib/supabase';

export type LaundryService = {
  id: string;
  name: string;
  description: string | null;
  price_per_kg: number;
  is_active: boolean;
};

export const getServices = async (): Promise<LaundryService[]> => {
  const { data, error } = await supabase
    .from('services')
    .select(
      'id, name, description, price_per_kg, is_active',
    )
    .eq('is_active', true)
    .order('created_at', {
      ascending: true,
    });

  if (error) {
    throw error;
  }

  return data ?? [];
};