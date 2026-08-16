/* eslint-disable @typescript-eslint/no-shadow */
import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  colors,
  ORDER_STATUS_LABEL,
  ORDER_STATUS_STYLE,
  radius,
  spacing,
  typography,
  OrderStatus,
} from '../../constants';
import { useResponsive } from '../../utils/responsive';
import {
  customerCompleteOrder,
  customerPayOrder,
  getOrderById,
  getOrderStatusHistory,
  Order,
  OrderStatusHistory,
} from '../../services/order';
import AppIcon from '../../components/AppIcon';

type CustomerStackParamList = {
  CustomerTabs: undefined;
  SelectAddress: {
    serviceId: string;
  };
  AddAddress: undefined;
  CreateOrder: {
    serviceId?: string;
    addressId?: string;
  };
  OrderDetail: {
    orderId: string;
  };
};

type Props = NativeStackScreenProps<CustomerStackParamList, 'OrderDetail'>;

const STATUS_ORDER: OrderStatus[] = [
  'PENDING',
  'PICKUP',
  'RECEIVED',
  'WAITING_PAYMENT',
  'PAID',
  'PROCESSING',
  'READY',
  'DELIVERING',
  'COMPLETED',
];

const STATUS_ICONS: Record<OrderStatus, string> = {
  PENDING: 'clock-outline',
  PICKUP: 'truck-outline',
  RECEIVED: 'package-variant-closed',
  WAITING_PAYMENT: 'cash-clock',
  PAID: 'cash-check',
  PROCESSING: 'washing-machine',
  READY: 'check-circle-outline',
  DELIVERING: 'truck-delivery-outline',
  COMPLETED: 'check-circle',
};

const OrderDetailScreen = ({ route }: Props) => {
  const { screenPadding, contentMaxWidth } = useResponsive();

  const [order, setOrder] = useState<Order | null>(null);
  const [history, setHistory] = useState<OrderStatusHistory[]>([]);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [completionLoading, setCompletionLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadOrder = async () => {
    try {
      setError('');

      const [orderData, historyData] = await Promise.all([
        getOrderById(route.params.orderId),
        getOrderStatusHistory(route.params.orderId),
      ]);

      setOrder(orderData);
      setHistory(historyData);
    } catch (error) {
      console.error('GET ORDER DETAIL ERROR:', error);

      setError('Detail pesanan gagal dimuat.');
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadOrder();
    }, [route.params.orderId]),
  );

  const handleRefresh = async () => {
    setRefreshing(true);

    try {
      await loadOrder();
    } finally {
      setRefreshing(false);
    }
  };

  const handlePayment = async () => {
    if (!order) {
      return;
    }

    try {
      setPaymentLoading(true);
      setError('');

      await customerPayOrder(order.id);
      await loadOrder();
    } catch (error) {
      console.error('PAYMENT ERROR:', error);

      setError(error instanceof Error ? error.message : 'Pembayaran gagal.');
    } finally {
      setPaymentLoading(false);
    }
  };

  const handleCompleteOrder = async () => {
    if (!order) {
      return;
    }

    try {
      setCompletionLoading(true);
      setError('');

      await customerCompleteOrder(order.id);

      await loadOrder();
    } catch (error) {
      console.error('COMPLETE ORDER ERROR:', error);

      setError(
        error instanceof Error ? error.message : 'Pesanan gagal diselesaikan.',
      );
    } finally {
      setCompletionLoading(false);
    }
  };

  const formatPrice = (price: number | null) => {
    if (price === null) {
      return '-';
    }

    return `Rp${new Intl.NumberFormat('id-ID').format(price)}`;
  };

  const formatDateTime = (date: string) => {
    return new Date(date).toLocaleString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const historyStatuses = new Set(history.map(item => item.status));

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator />
      </View>
    );
  }

  if (error || !order) {
    return (
      <View style={styles.center}>
        <View style={styles.errorIcon}>
          <AppIcon name="alert-circle-outline" size={32} color={colors.error} />
        </View>

        <Text style={styles.error}>{error || 'Pesanan tidak ditemukan.'}</Text>
      </View>
    );
  }

  const currentStatus = order.status as OrderStatus;

  const currentStatusStyle = ORDER_STATUS_STYLE[currentStatus];

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[
        styles.content,
        {
          paddingHorizontal: screenPadding,
        },
      ]}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
      }
      showsVerticalScrollIndicator={false}
    >
      <View
        style={[
          styles.inner,
          {
            maxWidth: contentMaxWidth,
          },
        ]}
      >
        <View style={styles.header}>
          <View style={styles.headerIcon}>
            <AppIcon name="washing-machine" size={28} color={colors.primary} />
          </View>

          <View style={styles.headerContent}>
            <Text style={styles.eyebrow}>DETAIL PESANAN</Text>

            <Text style={styles.serviceName}>{order.service_name}</Text>

            <Text style={styles.orderId}>
              #{order.id.slice(0, 8).toUpperCase()}
            </Text>
          </View>

          <View
            style={[
              styles.statusBadge,
              {
                backgroundColor: currentStatusStyle.background,
              },
            ]}
          >
            <View
              style={[
                styles.statusDot,
                {
                  backgroundColor: currentStatusStyle.dot,
                },
              ]}
            />

            <Text
              style={[
                styles.statusText,
                {
                  color: currentStatusStyle.text,
                },
              ]}
            >
              {ORDER_STATUS_LABEL[currentStatus] || order.status}
            </Text>
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.cardTitleIcon}>
              <AppIcon
                name="receipt-text-outline"
                size={20}
                color={colors.primary}
              />
            </View>

            <Text style={styles.cardTitle}>Detail Pesanan</Text>
          </View>

          <View style={styles.detailList}>
            <View style={styles.detailRow}>
              <View style={styles.detailIcon}>
                <AppIcon
                  name="washing-machine"
                  size={18}
                  color={colors.primary}
                />
              </View>

              <Text style={styles.label}>Layanan</Text>

              <Text style={styles.value}>{order.service_name}</Text>
            </View>

            <View style={styles.detailRow}>
              <View style={styles.detailIcon}>
                <AppIcon name="cash" size={18} color={colors.primary} />
              </View>

              <Text style={styles.label}>Harga / kg</Text>

              <Text style={styles.value}>
                {formatPrice(order.service_price_per_kg)}
              </Text>
            </View>

            <View style={styles.detailRow}>
              <View style={styles.detailIcon}>
                <AppIcon name="scale" size={18} color={colors.primary} />
              </View>

              <Text style={styles.label}>Estimasi berat</Text>

              <Text style={styles.value}>{order.estimated_weight} kg</Text>
            </View>

            <View style={styles.detailRow}>
              <View style={styles.detailIcon}>
                <AppIcon
                  name="calculator-variant-outline"
                  size={18}
                  color={colors.primary}
                />
              </View>

              <Text style={styles.label}>Estimasi total</Text>

              <Text style={styles.price}>
                {formatPrice(order.estimated_price)}
              </Text>
            </View>

            <View style={styles.detailRow}>
              <View style={styles.detailIcon}>
                <AppIcon
                  name="scale-balance"
                  size={18}
                  color={colors.primary}
                />
              </View>

              <Text style={styles.label}>Berat aktual</Text>

              <Text style={styles.value}>
                {order.actual_weight !== null
                  ? `${order.actual_weight} kg`
                  : 'Menunggu penimbangan'}
              </Text>
            </View>

            <View style={styles.detailRow}>
              <View style={styles.detailIcon}>
                <AppIcon
                  name="cash-multiple"
                  size={18}
                  color={colors.primary}
                />
              </View>

              <Text style={styles.label}>Harga final</Text>

              <Text style={styles.price}>
                {order.final_price !== null
                  ? formatPrice(order.final_price)
                  : 'Menunggu penimbangan'}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.cardTitleIcon}>
              <AppIcon
                name="map-marker-outline"
                size={20}
                color={colors.primary}
              />
            </View>

            <Text style={styles.cardTitle}>Pickup</Text>
          </View>

          <View style={styles.addressBox}>
            <AppIcon name="map-marker" size={20} color={colors.primary} />

            <Text style={styles.address}>{order.pickup_address}</Text>
          </View>

          <View style={styles.pickupTimeBox}>
            <AppIcon
              name="calendar-clock-outline"
              size={19}
              color={colors.primary}
            />

            <Text style={styles.pickupTime}>
              {formatDateTime(order.pickup_time)}
            </Text>
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.cardTitleIcon}>
              <AppIcon
                name="timeline-clock-outline"
                size={20}
                color={colors.primary}
              />
            </View>

            <Text style={styles.cardTitle}>Status Pesanan</Text>
          </View>

          <View style={styles.timeline}>
            {STATUS_ORDER.map((status, index) => {
              const completed = historyStatuses.has(status);

              const current = currentStatus === status;

              const isLast = index === STATUS_ORDER.length - 1;

              const statusConfig = ORDER_STATUS_STYLE[status];

              return (
                <View key={status} style={styles.timelineItem}>
                  <View style={styles.timelineIndicator}>
                    <View
                      style={[
                        styles.timelineIcon,
                        completed && {
                          backgroundColor: statusConfig.background,
                        },
                        current && {
                          borderColor: statusConfig.dot,
                          borderWidth: 2,
                        },
                      ]}
                    >
                      <AppIcon
                        name={STATUS_ICONS[status]}
                        size={16}
                        color={
                          completed || current
                            ? statusConfig.text
                            : colors.textMuted
                        }
                      />
                    </View>
                  </View>

                  {!isLast ? (
                    <View
                      style={[
                        styles.line,
                        completed && {
                          backgroundColor: statusConfig.dot,
                        },
                      ]}
                    />
                  ) : null}

                  <View style={styles.timelineContent}>
                    <Text
                      style={[
                        styles.timelineTitle,
                        (completed || current) && styles.timelineTitleActive,
                      ]}
                    >
                      {ORDER_STATUS_LABEL[status]}
                    </Text>

                    {current ? (
                      <Text
                        style={[
                          styles.currentText,
                          {
                            color: statusConfig.text,
                          },
                        ]}
                      >
                        Status saat ini
                      </Text>
                    ) : null}
                  </View>
                </View>
              );
            })}
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.cardTitleIcon}>
              <AppIcon
                name="credit-card-outline"
                size={20}
                color={colors.primary}
              />
            </View>

            <Text style={styles.cardTitle}>Pembayaran</Text>
          </View>

          <View style={styles.paymentTotal}>
            <View>
              <Text style={styles.label}>Total pembayaran</Text>

              <Text style={styles.paymentPrice}>
                {formatPrice(order.final_price)}
              </Text>
            </View>

            <View
              style={[
                styles.paymentStatus,
                {
                  backgroundColor:
                    order.payment_status === 'PAID'
                      ? ORDER_STATUS_STYLE.PAID.background
                      : ORDER_STATUS_STYLE.WAITING_PAYMENT.background,
                },
              ]}
            >
              <AppIcon
                name={
                  order.payment_status === 'PAID'
                    ? 'check-circle-outline'
                    : 'clock-outline'
                }
                size={16}
                color={
                  order.payment_status === 'PAID'
                    ? ORDER_STATUS_STYLE.PAID.text
                    : ORDER_STATUS_STYLE.WAITING_PAYMENT.text
                }
              />

              <Text
                style={[
                  styles.paymentStatusText,
                  {
                    color:
                      order.payment_status === 'PAID'
                        ? ORDER_STATUS_STYLE.PAID.text
                        : ORDER_STATUS_STYLE.WAITING_PAYMENT.text,
                  },
                ]}
              >
                {order.payment_status === 'PAID' ? 'Lunas' : 'Belum Dibayar'}
              </Text>
            </View>
          </View>

          {order.status === 'WAITING_PAYMENT' &&
          order.payment_status !== 'PAID' ? (
            <>
              <View style={styles.paymentNoteBox}>
                <AppIcon
                  name="information-outline"
                  size={19}
                  color={ORDER_STATUS_STYLE.WAITING_PAYMENT.text}
                />

                <Text style={styles.paymentNote}>
                  Harga akhir sudah ditentukan berdasarkan hasil penimbangan
                  laundry.
                </Text>
              </View>

              <Pressable
                style={[
                  styles.paymentButton,
                  paymentLoading && styles.paymentButtonDisabled,
                ]}
                onPress={handlePayment}
                disabled={paymentLoading}
              >
                {paymentLoading ? (
                  <ActivityIndicator color={colors.white} />
                ) : (
                  <>
                    <AppIcon
                      name="credit-card-check-outline"
                      size={20}
                      color={colors.white}
                    />

                    <Text style={styles.paymentButtonText}>Bayar Sekarang</Text>
                  </>
                )}
              </Pressable>
            </>
          ) : null}

          {order.status === 'PAID' && order.payment_status === 'PAID' ? (
            <View style={styles.paidBox}>
              <AppIcon
                name="check-circle"
                size={22}
                color={ORDER_STATUS_STYLE.PAID.text}
              />

              <Text style={styles.paidText}>
                Pembayaran berhasil. Pesanan menunggu diproses oleh karyawan.
              </Text>
            </View>
          ) : null}
        </View>

        {order.status === 'DELIVERING' ? (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <View style={styles.cardTitleIcon}>
                <AppIcon
                  name="truck-delivery-outline"
                  size={20}
                  color={colors.primary}
                />
              </View>

              <Text style={styles.cardTitle}>Konfirmasi Penerimaan</Text>
            </View>

            <Text style={styles.completionNote}>
              Pastikan laundry sudah kamu terima sebelum menyelesaikan pesanan.
            </Text>

            <Pressable
              style={[
                styles.completeButton,
                completionLoading && styles.completeButtonDisabled,
              ]}
              onPress={handleCompleteOrder}
              disabled={completionLoading}
            >
              {completionLoading ? (
                <ActivityIndicator color={colors.white} />
              ) : (
                <>
                  <AppIcon
                    name="check-circle-outline"
                    size={20}
                    color={colors.white}
                  />

                  <Text style={styles.completeButtonText}>
                    Laundry Sudah Diterima
                  </Text>
                </>
              )}
            </Pressable>
          </View>
        ) : null}

        {order.status === 'COMPLETED' ? (
          <View style={styles.completedCard}>
            <View style={styles.completedIcon}>
              <AppIcon
                name="check-circle"
                size={34}
                color={ORDER_STATUS_STYLE.COMPLETED.text}
              />
            </View>

            <Text style={styles.completedTitle}>Pesanan Selesai</Text>

            <Text style={styles.completedText}>
              Laundry sudah diterima. Terima kasih telah menggunakan LaundVery.
            </Text>
          </View>
        ) : null}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingTop: spacing.lg,
    paddingBottom: spacing.xxxl,
  },
  inner: {
    width: '100%',
    alignSelf: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  headerIcon: {
    width: 54,
    height: 54,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary + '15',
    marginRight: spacing.md,
  },
  headerContent: {
    flex: 1,
  },
  eyebrow: {
    fontSize: typography.caption,
    fontWeight: '700',
    letterSpacing: 0.6,
    color: colors.primary,
  },
  serviceName: {
    marginTop: spacing.xs,
    fontSize: typography.title,
    fontWeight: '700',
    color: colors.text,
  },
  orderId: {
    marginTop: spacing.xs,
    fontSize: typography.caption,
    color: colors.textMuted,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    maxWidth: 130,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    marginLeft: spacing.sm,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: radius.pill,
    marginRight: spacing.xs,
  },
  statusText: {
    fontSize: typography.caption,
    fontWeight: '600',
    textAlign: 'center',
  },
  card: {
    padding: spacing.lg,
    marginBottom: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  cardTitleIcon: {
    width: 36,
    height: 36,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary + '12',
    marginRight: spacing.sm,
  },
  cardTitle: {
    flex: 1,
    fontSize: typography.subheading,
    fontWeight: '700',
    color: colors.text,
  },
  detailList: {
    gap: spacing.md,
  },
  detailRow: {
    minHeight: 40,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  detailIcon: {
    width: 34,
    height: 34,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  label: {
    flex: 1,
    fontSize: typography.bodySmall,
    color: colors.textSecondary,
  },
  value: {
    flex: 1,
    fontSize: typography.bodySmall,
    fontWeight: '600',
    color: colors.text,
    textAlign: 'right',
  },
  price: {
    flex: 1,
    fontSize: typography.bodySmall,
    fontWeight: '700',
    color: colors.primary,
    textAlign: 'right',
  },
  addressBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.background,
  },
  address: {
    flex: 1,
    fontSize: typography.body,
    lineHeight: 22,
    color: colors.text,
  },
  pickupTimeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  pickupTime: {
    flex: 1,
    fontSize: typography.bodySmall,
    color: colors.textSecondary,
  },
  timeline: {
    paddingTop: spacing.sm,
  },
  timelineItem: {
    minHeight: 68,
    position: 'relative',
    flexDirection: 'row',
  },
  timelineIndicator: {
    width: 40,
    alignItems: 'center',
  },
  timelineIcon: {
    width: 32,
    height: 32,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  line: {
    position: 'absolute',
    left: 19,
    top: 32,
    bottom: 0,
    width: 2,
    backgroundColor: colors.border,
  },
  timelineContent: {
    flex: 1,
    marginLeft: spacing.md,
    paddingTop: spacing.xs,
  },
  timelineTitle: {
    fontSize: typography.bodySmall,
    color: colors.textMuted,
  },
  timelineTitleActive: {
    fontWeight: '600',
    color: colors.text,
  },
  currentText: {
    marginTop: spacing.xs,
    fontSize: typography.caption,
    fontWeight: '600',
  },
  paymentTotal: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    paddingBottom: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  paymentPrice: {
    marginTop: spacing.xs,
    fontSize: typography.heading,
    fontWeight: '700',
    color: colors.primary,
  },
  paymentStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
  },
  paymentStatusText: {
    fontSize: typography.caption,
    fontWeight: '600',
  },
  paymentNoteBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    marginTop: spacing.lg,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: ORDER_STATUS_STYLE.WAITING_PAYMENT.background,
  },
  paymentNote: {
    flex: 1,
    fontSize: typography.bodySmall,
    lineHeight: 20,
    color: ORDER_STATUS_STYLE.WAITING_PAYMENT.text,
  },
  paymentButton: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    marginTop: spacing.lg,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
  },
  paymentButtonText: {
    fontSize: typography.body,
    fontWeight: '600',
    color: colors.white,
  },
  paymentButtonDisabled: {
    opacity: 0.5,
  },
  paidBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    marginTop: spacing.lg,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: ORDER_STATUS_STYLE.PAID.background,
  },
  paidText: {
    flex: 1,
    fontSize: typography.bodySmall,
    fontWeight: '600',
    lineHeight: 20,
    color: ORDER_STATUS_STYLE.PAID.text,
  },
  completionNote: {
    fontSize: typography.bodySmall,
    lineHeight: 20,
    color: colors.textSecondary,
  },
  completeButton: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    marginTop: spacing.lg,
    borderRadius: radius.md,
    backgroundColor: ORDER_STATUS_STYLE.DELIVERING.dot,
  },
  completeButtonText: {
    fontSize: typography.body,
    fontWeight: '600',
    color: colors.white,
  },
  completeButtonDisabled: {
    opacity: 0.5,
  },
  completedCard: {
    alignItems: 'center',
    padding: spacing.xl,
    marginBottom: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: ORDER_STATUS_STYLE.COMPLETED.dot,
    backgroundColor: ORDER_STATUS_STYLE.COMPLETED.background,
  },
  completedIcon: {
    width: 68,
    height: 68,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.white,
  },
  completedTitle: {
    marginTop: spacing.md,
    fontSize: typography.subheading,
    fontWeight: '700',
    color: ORDER_STATUS_STYLE.COMPLETED.text,
  },
  completedText: {
    maxWidth: 300,
    marginTop: spacing.sm,
    fontSize: typography.bodySmall,
    lineHeight: 20,
    textAlign: 'center',
    color: colors.textSecondary,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    backgroundColor: colors.background,
  },
  errorIcon: {
    width: 64,
    height: 64,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.error + '12',
    marginBottom: spacing.md,
  },
  error: {
    fontSize: typography.bodySmall,
    color: colors.error,
    textAlign: 'center',
  },
});

export default OrderDetailScreen;
