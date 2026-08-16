/* eslint-disable @typescript-eslint/no-shadow */
/* eslint-disable no-catch-shadow */
import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { colors, radius, spacing, typography } from '../../constants';
import { useResponsive } from '../../utils/responsive';
import {
  adminWeighOrder,
  assignCourier,
  Courier,
  getAdminOrders,
  getAvailableCouriers,
  Order,
} from '../../services/order';
import LogoutButton from '../../components/LogoutButton';
import AppIcon from '../../components/AppIcon';
import { useAuth } from '../../context/AuthContext';

const DashboardScreen = () => {
  const { profile } = useAuth();
  const { screenPadding, contentMaxWidth } = useResponsive();

  const [orders, setOrders] = useState<Order[]>([]);
  const [receivedOrders, setReceivedOrders] = useState<Order[]>([]);
  const [actualWeights, setActualWeights] = useState<Record<string, string>>(
    {},
  );
  const [couriers, setCouriers] = useState<Courier[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [processingId, setProcessingId] = useState('');
  const [error, setError] = useState('');

  const loadData = async () => {
    try {
      setError('');

      const [orderData, courierData] = await Promise.all([
        getAdminOrders(),
        getAvailableCouriers(),
      ]);

      const pendingOrders = orderData.filter(
        order => order.status === 'PENDING' && !order.assigned_courier_id,
      );

      const receivedOrderData = orderData.filter(
        order => order.status === 'RECEIVED',
      );

      setOrders(pendingOrders);
      setReceivedOrders(receivedOrderData);
      setCouriers(courierData);
    } catch (error) {
      console.error('GET ADMIN DATA ERROR:', error);

      setError(
        error instanceof Error ? error.message : 'Data admin gagal dimuat.',
      );
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, []),
  );

  const handleRefresh = async () => {
    setRefreshing(true);

    try {
      await loadData();
    } finally {
      setRefreshing(false);
    }
  };

  const handleAssign = async (orderId: string, courierId: string) => {
    try {
      setProcessingId(orderId);
      setError('');

      await assignCourier(orderId, courierId);

      await loadData();
    } catch (error) {
      console.error('ASSIGN COURIER ERROR:', error);

      setError(
        error instanceof Error ? error.message : 'Courier gagal ditugaskan.',
      );
    } finally {
      setProcessingId('');
    }
  };

  const handleWeigh = async (orderId: string) => {
    const weight = Number(actualWeights[orderId]);

    if (!weight || weight <= 0) {
      setError('Masukkan berat aktual yang valid.');
      return;
    }

    try {
      setProcessingId(orderId);
      setError('');

      await adminWeighOrder(orderId, weight);

      setActualWeights(current => {
        const next = { ...current };
        delete next[orderId];
        return next;
      });

      await loadData();
    } catch (error) {
      console.error('WEIGH ORDER ERROR:', error);

      setError(error instanceof Error ? error.message : 'Penimbangan gagal.');
    } finally {
      setProcessingId('');
    }
  };

  const formatPrice = (value: number) =>
    new Intl.NumberFormat('id-ID').format(value);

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
          <View style={styles.headerInfo}>
            <View style={styles.headerIcon}>
              <AppIcon
                name="view-dashboard-outline"
                size={23}
                color={colors.primary}
              />
            </View>

            <View style={styles.headerText}>
              <Text style={styles.title}>Dashboard Admin</Text>

              <Text style={styles.subtitle}>
                Halo, {profile?.name || 'Admin'} · Kelola operasional laundry
              </Text>
            </View>
          </View>

          <LogoutButton />
        </View>

        {loading ? (
          <View style={styles.center}>
            <ActivityIndicator color={colors.primary} />
          </View>
        ) : error ? (
          <View style={styles.errorContainer}>
            <View style={styles.errorIcon}>
              <AppIcon
                name="alert-circle-outline"
                size={24}
                color={colors.error}
              />
            </View>

            <Text style={styles.errorTitle}>Terjadi Kesalahan</Text>

            <Text style={styles.error}>{error}</Text>

            <Pressable style={styles.retryButton} onPress={loadData}>
              <AppIcon name="refresh" size={18} color={colors.white} />

              <Text style={styles.retryText}>Coba Lagi</Text>
            </Pressable>
          </View>
        ) : (
          <>
            <View style={styles.summary}>
              <View style={[styles.summaryCard, styles.summaryOrange]}>
                <View style={[styles.summaryIcon, styles.summaryOrangeIcon]}>
                  <AppIcon name="truck-outline" size={21} color="#F97316" />
                </View>

                <Text style={styles.summaryValue}>{orders.length}</Text>

                <Text style={styles.summaryLabel}>Assignment</Text>
              </View>

              <View style={[styles.summaryCard, styles.summaryYellow]}>
                <View style={[styles.summaryIcon, styles.summaryYellowIcon]}>
                  <AppIcon name="scale-balance" size={21} color="#CA8A04" />
                </View>

                <Text style={styles.summaryValue}>{receivedOrders.length}</Text>

                <Text style={styles.summaryLabel}>Menunggu Timbang</Text>
              </View>

              <View style={[styles.summaryCard, styles.summaryGreen]}>
                <View style={[styles.summaryIcon, styles.summaryGreenIcon]}>
                  <AppIcon name="motorbike" size={21} color="#16A34A" />
                </View>

                <Text style={styles.summaryValue}>{couriers.length}</Text>

                <Text style={styles.summaryLabel}>Kurir Tersedia</Text>
              </View>
            </View>

            <View style={styles.sectionHeaderRow}>
              <View style={styles.sectionIcon}>
                <AppIcon
                  name="truck-delivery-outline"
                  size={20}
                  color="#F97316"
                />
              </View>

              <View>
                <Text style={styles.sectionHeader}>Menunggu Assignment</Text>

                <Text style={styles.sectionSubtitle}>
                  Tugaskan kurir untuk order baru.
                </Text>
              </View>
            </View>

            {orders.length === 0 ? (
              <View style={styles.emptyCard}>
                <View style={[styles.emptyIcon, styles.emptyOrange]}>
                  <AppIcon
                    name="check-circle-outline"
                    size={28}
                    color="#F97316"
                  />
                </View>

                <Text style={styles.emptyTitle}>
                  Semua order sudah ditangani
                </Text>

                <Text style={styles.emptyText}>
                  Tidak ada order yang menunggu assignment courier.
                </Text>
              </View>
            ) : (
              <View style={styles.list}>
                {orders.map(order => {
                  const processing = processingId === order.id;

                  return (
                    <View key={order.id} style={styles.card}>
                      <View style={styles.cardHeader}>
                        <View style={styles.cardHeaderInfo}>
                          <Text style={styles.service}>
                            {order.service_name}
                          </Text>

                          <Text style={styles.orderId}>
                            #{order.id.slice(0, 8).toUpperCase()}
                          </Text>
                        </View>

                        <View style={[styles.statusBadge, styles.pendingBadge]}>
                          <View style={[styles.statusDot, styles.pendingDot]} />

                          <Text style={[styles.statusText, styles.pendingText]}>
                            PENDING
                          </Text>
                        </View>
                      </View>

                      <View style={styles.info}>
                        <View style={styles.infoLeft}>
                          <AppIcon
                            name="account-outline"
                            size={17}
                            color={colors.textSecondary}
                          />

                          <Text style={styles.label}>Customer</Text>
                        </View>

                        <Text style={styles.value}>
                          {order.customer_id.slice(0, 8)}
                        </Text>
                      </View>

                      <View style={styles.info}>
                        <View style={styles.infoLeft}>
                          <AppIcon
                            name="scale"
                            size={17}
                            color={colors.textSecondary}
                          />

                          <Text style={styles.label}>Estimasi</Text>
                        </View>

                        <Text style={styles.value}>
                          {order.estimated_weight} kg
                        </Text>
                      </View>

                      <View style={styles.info}>
                        <View style={styles.infoLeft}>
                          <AppIcon
                            name="clock-outline"
                            size={17}
                            color={colors.textSecondary}
                          />

                          <Text style={styles.label}>Pickup</Text>
                        </View>

                        <Text style={styles.value}>
                          {new Date(order.pickup_time).toLocaleString('id-ID')}
                        </Text>
                      </View>

                      <View style={styles.divider} />

                      <Text style={styles.actionTitle}>Pilih Kurir</Text>

                      {couriers.length === 0 ? (
                        <View style={styles.noCourierBox}>
                          <AppIcon
                            name="truck-remove-outline"
                            size={20}
                            color={colors.textSecondary}
                          />

                          <Text style={styles.noCourier}>
                            Belum ada kurir tersedia.
                          </Text>
                        </View>
                      ) : (
                        <View style={styles.courierList}>
                          {couriers.map(courier => (
                            <Pressable
                              key={courier.id}
                              style={[
                                styles.courierButton,
                                processing && styles.disabled,
                              ]}
                              onPress={() => handleAssign(order.id, courier.id)}
                              disabled={processing}
                            >
                              <View style={styles.courierAvatar}>
                                <AppIcon
                                  name="motorbike"
                                  size={20}
                                  color={colors.primary}
                                />
                              </View>

                              <View style={styles.courierInfo}>
                                <Text style={styles.courierName}>
                                  {courier.name}
                                </Text>

                                {courier.phone ? (
                                  <Text style={styles.courierPhone}>
                                    {courier.phone}
                                  </Text>
                                ) : null}
                              </View>

                              <View style={styles.assignButton}>
                                <Text style={styles.assignText}>Assign</Text>

                                <AppIcon
                                  name="chevron-right"
                                  size={18}
                                  color={colors.primary}
                                />
                              </View>
                            </Pressable>
                          ))}
                        </View>
                      )}
                    </View>
                  );
                })}
              </View>
            )}

            <View style={[styles.sectionHeaderRow, styles.secondSection]}>
              <View style={styles.sectionIcon}>
                <AppIcon name="scale-balance" size={20} color="#CA8A04" />
              </View>

              <View>
                <Text style={styles.sectionHeader}>Menunggu Timbang</Text>

                <Text style={styles.sectionSubtitle}>
                  Masukkan berat aktual laundry.
                </Text>
              </View>
            </View>

            {receivedOrders.length === 0 ? (
              <View style={styles.emptyCard}>
                <View style={[styles.emptyIcon, styles.emptyGreen]}>
                  <AppIcon name="scale-balance" size={28} color="#16A34A" />
                </View>

                <Text style={styles.emptyTitle}>Belum ada laundry</Text>

                <Text style={styles.emptyText}>
                  Belum ada laundry yang menunggu penimbangan.
                </Text>
              </View>
            ) : (
              <View style={styles.list}>
                {receivedOrders.map(order => {
                  const processing = processingId === order.id;

                  return (
                    <View key={order.id} style={styles.card}>
                      <View style={styles.cardHeader}>
                        <View style={styles.cardHeaderInfo}>
                          <Text style={styles.service}>
                            {order.service_name}
                          </Text>

                          <Text style={styles.orderId}>
                            #{order.id.slice(0, 8).toUpperCase()}
                          </Text>
                        </View>

                        <View
                          style={[styles.statusBadge, styles.receivedBadge]}
                        >
                          <View
                            style={[styles.statusDot, styles.receivedDot]}
                          />

                          <Text
                            style={[styles.statusText, styles.receivedText]}
                          >
                            RECEIVED
                          </Text>
                        </View>
                      </View>

                      <View style={styles.info}>
                        <View style={styles.infoLeft}>
                          <AppIcon
                            name="scale"
                            size={17}
                            color={colors.textSecondary}
                          />

                          <Text style={styles.label}>Estimasi berat</Text>
                        </View>

                        <Text style={styles.value}>
                          {order.estimated_weight} kg
                        </Text>
                      </View>

                      <View style={styles.info}>
                        <View style={styles.infoLeft}>
                          <AppIcon
                            name="cash"
                            size={17}
                            color={colors.textSecondary}
                          />

                          <Text style={styles.label}>Harga / kg</Text>
                        </View>

                        <Text style={styles.value}>
                          Rp {formatPrice(order.service_price_per_kg)}
                        </Text>
                      </View>

                      <View style={styles.divider} />

                      <Text style={styles.actionTitle}>Berat Aktual</Text>

                      <View style={styles.weightRow}>
                        <View style={styles.weightInputContainer}>
                          <AppIcon
                            name="scale-balance"
                            size={19}
                            color={colors.textSecondary}
                          />

                          <TextInput
                            style={styles.weightInput}
                            value={actualWeights[order.id] ?? ''}
                            onChangeText={value =>
                              setActualWeights(current => ({
                                ...current,
                                [order.id]: value,
                              }))
                            }
                            placeholder="Contoh: 6.2"
                            placeholderTextColor={colors.textMuted}
                            keyboardType="decimal-pad"
                            editable={!processing}
                          />

                          <Text style={styles.kg}>kg</Text>
                        </View>
                      </View>

                      <Pressable
                        style={[styles.button, processing && styles.disabled]}
                        onPress={() => handleWeigh(order.id)}
                        disabled={processing}
                      >
                        {processing ? (
                          <ActivityIndicator color={colors.white} />
                        ) : (
                          <>
                            <AppIcon
                              name="content-save-check-outline"
                              size={20}
                              color={colors.white}
                            />

                            <Text style={styles.buttonText}>
                              Simpan Timbangan
                            </Text>
                          </>
                        )}
                      </Pressable>
                    </View>
                  );
                })}
              </View>
            )}
          </>
        )}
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
    justifyContent: 'space-between',
    gap: spacing.md,
    marginBottom: spacing.xl,
    marginTop: 10,
  },
  headerInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  headerIcon: {
    width: 46,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    backgroundColor: colors.primary + '12',
  },
  headerText: {
    flex: 1,
  },
  title: {
    fontSize: typography.subheading,
    fontWeight: '700',
    color: colors.text,
  },
  subtitle: {
    marginTop: 2,
    fontSize: typography.caption,
    color: colors.textSecondary,
  },
  summary: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  summaryCard: {
    flex: 1,
    minHeight: 118,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  summaryOrange: {
    borderColor: '#FED7AA',
    backgroundColor: '#FFF7ED',
  },
  summaryYellow: {
    borderColor: '#FEF08A',
    backgroundColor: '#FEFCE8',
  },
  summaryGreen: {
    borderColor: '#BBF7D0',
    backgroundColor: '#F0FDF4',
  },
  summaryIcon: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.sm,
  },
  summaryOrangeIcon: {
    backgroundColor: '#FFEDD5',
  },
  summaryYellowIcon: {
    backgroundColor: '#FEF9C3',
  },
  summaryGreenIcon: {
    backgroundColor: '#DCFCE7',
  },
  summaryValue: {
    marginTop: spacing.sm,
    fontSize: typography.heading,
    fontWeight: '700',
    color: colors.text,
  },
  summaryLabel: {
    marginTop: 2,
    fontSize: typography.caption,
    color: colors.textSecondary,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.xl,
    marginBottom: spacing.md,
  },
  secondSection: {
    marginTop: spacing.xxl,
  },
  sectionIcon: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sectionHeader: {
    fontSize: typography.subheading,
    fontWeight: '700',
    color: colors.text,
  },
  sectionSubtitle: {
    marginTop: 2,
    fontSize: typography.caption,
    color: colors.textSecondary,
  },
  list: {
    gap: spacing.lg,
  },
  card: {
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  cardHeaderInfo: {
    flex: 1,
  },
  service: {
    fontSize: typography.subheading,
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
    gap: 5,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
  },
  pendingBadge: {
    backgroundColor: '#FFF7ED',
  },
  receivedBadge: {
    backgroundColor: '#F0FDF4',
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  pendingDot: {
    backgroundColor: '#F97316',
  },
  receivedDot: {
    backgroundColor: '#22C55E',
  },
  statusText: {
    fontSize: typography.caption,
    fontWeight: '700',
  },
  pendingText: {
    color: '#C2410C',
  },
  receivedText: {
    color: '#15803D',
  },
  info: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    marginTop: spacing.md,
  },
  infoLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  label: {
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
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginTop: spacing.xl,
  },
  actionTitle: {
    marginTop: spacing.lg,
    marginBottom: spacing.md,
    fontSize: typography.body,
    fontWeight: '700',
    color: colors.text,
  },
  courierList: {
    gap: spacing.sm,
  },
  courierButton: {
    minHeight: 60,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
  },
  courierAvatar: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    backgroundColor: colors.primary + '12',
  },
  courierInfo: {
    flex: 1,
  },
  courierName: {
    fontSize: typography.bodySmall,
    fontWeight: '600',
    color: colors.text,
  },
  courierPhone: {
    marginTop: 2,
    fontSize: typography.caption,
    color: colors.textSecondary,
  },
  assignButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  assignText: {
    fontSize: typography.bodySmall,
    fontWeight: '700',
    color: colors.primary,
  },
  noCourierBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.background,
  },
  noCourier: {
    fontSize: typography.bodySmall,
    color: colors.textSecondary,
  },
  weightRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  weightInputContainer: {
    flex: 1,
    height: 54,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.background,
  },
  weightInput: {
    flex: 1,
    height: 52,
    marginLeft: spacing.sm,
    paddingHorizontal: spacing.xs,
    color: colors.text,
    fontSize: typography.body,
  },
  kg: {
    fontSize: typography.bodySmall,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  button: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    marginTop: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
  },
  buttonText: {
    fontSize: typography.body,
    fontWeight: '600',
    color: colors.white,
  },
  disabled: {
    opacity: 0.5,
  },
  emptyCard: {
    padding: spacing.xl,
    alignItems: 'center',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  emptyIcon: {
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.xl,
  },
  emptyOrange: {
    backgroundColor: '#FFF7ED',
  },
  emptyGreen: {
    backgroundColor: '#F0FDF4',
  },
  emptyTitle: {
    marginTop: spacing.md,
    fontSize: typography.body,
    fontWeight: '600',
    color: colors.text,
    textAlign: 'center',
  },
  emptyText: {
    marginTop: spacing.xs,
    fontSize: typography.bodySmall,
    lineHeight: 20,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  center: {
    minHeight: 240,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorContainer: {
    alignItems: 'center',
    padding: spacing.xl,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  errorIcon: {
    width: 52,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.xl,
    backgroundColor: colors.error + '10',
  },
  errorTitle: {
    marginTop: spacing.md,
    fontSize: typography.body,
    fontWeight: '700',
    color: colors.text,
  },
  error: {
    marginTop: spacing.xs,
    fontSize: typography.bodySmall,
    lineHeight: 20,
    color: colors.error,
    textAlign: 'center',
  },
  retryButton: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    marginTop: spacing.lg,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
  },
  retryText: {
    fontSize: typography.bodySmall,
    fontWeight: '600',
    color: colors.white,
  },
});

export default DashboardScreen;
