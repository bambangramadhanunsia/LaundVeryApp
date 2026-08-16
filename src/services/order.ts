import { supabase } from '../lib/supabase';

export type CreateOrderParams = {
  serviceId: string;
  addressId: string;
  estimatedWeight: number;
  pickupTime: string;
};

export type Order = {
  id: string;
  customer_id: string;
  assigned_courier_id: string | null;
  service_id: string;
  service_name: string;
  service_price_per_kg: number;
  address_id: string;
  pickup_address: string;
  estimated_weight: number;
  price_per_kg: number;
  estimated_price: number;
  actual_weight: number | null;
  final_price: number | null;
  pickup_time: string;
  status: string;
  payment_status: string;
  created_at: string;
  updated_at: string;
};

export type OrderStatusHistory = {
  id: string;
  order_id: string;
  status: string;
  changed_by: string | null;
  created_at: string;
};

export type Courier = {
  id: string;
  name: string;
  phone: string | null;
  role: string;
};

export const createOrder = async (
  params: CreateOrderParams,
): Promise<Order> => {
  const { data, error } = await supabase.rpc(
    'create_order',
    {
      p_service_id: params.serviceId,
      p_address_id: params.addressId,
      p_estimated_weight: params.estimatedWeight,
      p_pickup_time: params.pickupTime,
    },
  );

  if (error) {
    throw error;
  }

  return data;
};

export const getMyOrders = async (): Promise<Order[]> => {
  const { data, error } = await supabase
    .from('orders')
    .select(
      `
    id,
    customer_id,
    assigned_courier_id,
    service_id,
    service_name,
    service_price_per_kg,
    address_id,
    pickup_address,
    estimated_weight,
    price_per_kg,
    estimated_price,
    actual_weight,
    final_price,
    pickup_time,
    status,
    payment_status,
    created_at,
    updated_at
    `,
    )
    .order('created_at', {
      ascending: false,
    });

  if (error) {
    throw error;
  }

  return data ?? [];
};

export const getOrderById = async (
  orderId: string,
): Promise<Order> => {
  const { data, error } = await supabase
    .from('orders')
    .select(
      `
    id,
    customer_id,
    assigned_courier_id,
    service_id,
    service_name,
    service_price_per_kg,
    address_id,
    pickup_address,
    estimated_weight,
    price_per_kg,
    estimated_price,
    actual_weight,
    final_price,
    pickup_time,
    status,
    payment_status,
    created_at,
    updated_at
    `,
    )
    .eq('id', orderId)
    .single();

  if (error) {
    throw error;
  }

  return data;
};

export const getOrderStatusHistory = async (
  orderId: string,
): Promise<OrderStatusHistory[]> => {
  const { data, error } = await supabase
    .from('order_status_history')
    .select(
      `
      id,
      order_id,
      status,
      changed_by,
      created_at
      `,
    )
    .eq('order_id', orderId)
    .order('created_at', {
      ascending: true,
    });

  if (error) {
    throw error;
  }

  return data ?? [];
};

export const courierStartPickup = async (
  orderId: string,
): Promise<Order> => {
  const { data, error } = await supabase.rpc(
    'courier_start_pickup',
    {
      p_order_id: orderId,
    },
  );

  if (error) {
    throw error;
  }

  return data;
};

export const courierMarkReceived = async (
  orderId: string,
): Promise<Order> => {
  const { data, error } = await supabase.rpc(
    'courier_mark_received',
    {
      p_order_id: orderId,
    },
  );

  if (error) {
    throw error;
  }

  return data;
};

export const getCourierOrders = async (): Promise<Order[]> => {
  const { data, error } = await supabase.rpc(
    'get_courier_orders',
  );

  if (error) {
    throw error;
  }

  return data ?? [];
};

export const getAvailableCouriers =
  async (): Promise<Courier[]> => {
    const { data, error } = await supabase.rpc(
      'get_available_couriers',
    );

    if (error) {
      throw error;
    }

    return data ?? [];
  };

export const assignCourier = async (
  orderId: string,
  courierId: string,
): Promise<Order> => {
  const { data, error } = await supabase.rpc(
    'assign_courier',
    {
      p_order_id: orderId,
      p_courier_id: courierId,
    },
  );

  if (error) {
    throw error;
  }

  return data;
};

export const getAdminOrders = async (): Promise<Order[]> => {
  const { data, error } = await supabase.rpc(
    'get_admin_orders',
  );

  if (error) {
    throw error;
  }

  return data ?? [];
};

export const adminWeighOrder = async (
  orderId: string,
  actualWeight: number,
): Promise<Order> => {
  const { data, error } = await supabase.rpc(
    'admin_weigh_order',
    {
      p_order_id: orderId,
      p_actual_weight: actualWeight,
    },
  );

  if (error) {
    throw error;
  }

  return data;
};

export const employeeMarkReady = async (
  orderId: string,
): Promise<Order> => {
  const { data, error } = await supabase.rpc(
    'employee_mark_ready',
    {
      p_order_id: orderId,
    },
  );

  if (error) {
    throw error;
  }

  return data;
};

export const getEmployeeOrders = async (): Promise<
  Order[]
> => {
  const { data, error } = await supabase.rpc(
    'get_employee_orders',
  );

  if (error) {
    throw error;
  }

  return data ?? [];
};

export const getCourierDeliveryOrders =
  async (): Promise<Order[]> => {
    const { data, error } = await supabase.rpc(
      'get_courier_delivery_orders',
    );

    if (error) {
      throw error;
    }

    return data ?? [];
  };

export const courierStartDelivery = async (
  orderId: string,
): Promise<Order> => {
  const { data, error } = await supabase.rpc(
    'courier_start_delivery',
    {
      p_order_id: orderId,
    },
  );

  if (error) {
    throw error;
  }

  return data;
};

export const customerPayOrder = async (
  orderId: string,
): Promise<Order> => {
  const { data, error } = await supabase.rpc(
    'customer_pay_order',
    {
      p_order_id: orderId,
    },
  );

  if (error) {
    throw error;
  }

  return data;
};

export const employeeStartProcessing =
  async (
    orderId: string,
  ): Promise<Order> => {
    const { data, error } =
      await supabase.rpc(
        'employee_start_processing',
        {
          p_order_id: orderId,
        },
      );

    if (error) {
      throw error;
    }

    return data;
  };

export const customerCompleteOrder = async (
  orderId: string,
): Promise<Order> => {
  const { data, error } =
    await supabase.rpc(
      'customer_complete_order',
      {
        p_order_id: orderId,
      },
    );

  if (error) {
    throw error;
  }

  return data;
};