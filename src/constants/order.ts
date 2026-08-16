export const ORDER_STATUS = {
  PENDING: 'PENDING',
  PICKUP: 'PICKUP',
  RECEIVED: 'RECEIVED',
  WAITING_PAYMENT: 'WAITING_PAYMENT',
  PAID: 'PAID',
  PROCESSING: 'PROCESSING',
  READY: 'READY',
  DELIVERING: 'DELIVERING',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
} as const;

export type OrderStatus =
  typeof ORDER_STATUS[keyof typeof ORDER_STATUS];

export const ORDER_STATUS_LABEL: Record<
  OrderStatus,
  string
> = {
  PENDING: 'Pesanan Dibuat',
  PICKUP: 'Sedang Dijemput',
  RECEIVED: 'Diterima Laundry',
  WAITING_PAYMENT: 'Menunggu Pembayaran',
  PAID: 'Pembayaran Berhasil',
  PROCESSING: 'Sedang Diproses',
  READY: 'Siap Diantar',
  DELIVERING: 'Sedang Diantar',
  COMPLETED: 'Selesai',
  CANCELLED: 'Dibatalkan',
};

export const ORDER_STATUS_STYLE = {
  PENDING: {
    background: '#FFF7ED',
    text: '#C2410C',
    dot: '#F97316',
  },
  PICKUP: {
    background: '#EFF6FF',
    text: '#1D4ED8',
    dot: '#3B82F6',
  },
  RECEIVED: {
    background: '#F0FDFA',
    text: '#0F766E',
    dot: '#14B8A6',
  },
  WAITING_PAYMENT: {
    background: '#FEFCE8',
    text: '#A16207',
    dot: '#EAB308',
  },
  PAID: {
    background: '#F0FDF4',
    text: '#15803D',
    dot: '#22C55E',
  },
  PROCESSING: {
    background: '#EFF6FF',
    text: '#1D4ED8',
    dot: '#3B82F6',
  },
  READY: {
    background: '#F0FDF4',
    text: '#15803D',
    dot: '#22C55E',
  },
  DELIVERING: {
    background: '#FAF5FF',
    text: '#7E22CE',
    dot: '#A855F7',
  },
  COMPLETED: {
    background: '#F0FDF4',
    text: '#15803D',
    dot: '#22C55E',
  },
  CANCELLED: {
    background: '#FEF2F2',
    text: '#B91C1C',
    dot: '#EF4444',
  },
} as const;