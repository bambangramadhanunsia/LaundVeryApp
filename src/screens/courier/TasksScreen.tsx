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
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { colors, radius, spacing, typography } from '../../constants';
import { useResponsive } from '../../utils/responsive';
import {
  courierMarkReceived,
  courierStartDelivery,
  courierStartPickup,
  getCourierDeliveryOrders,
  getCourierOrders,
  Order,
} from '../../services/order';
import LogoutButton from '../../components/LogoutButton';
import AppIcon from '../../components/AppIcon';
import { useAuth } from '../../context/AuthContext';

const TasksScreen = () => {
  const { profile } = useAuth();
  const { screenPadding, contentMaxWidth } = useResponsive();

  const [pickupOrders, setPickupOrders] = useState<Order[]>([]);
  const [deliveryOrders, setDeliveryOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [processingId, setProcessingId] = useState('');
  const [error, setError] = useState('');

  const loadOrders = async () => {
    try {
      setError('');

      const [pickupData, deliveryData] = await Promise.all([
        getCourierOrders(),
        getCourierDeliveryOrders(),
      ]);

      setPickupOrders(pickupData);
      setDeliveryOrders(deliveryData);
    } catch (error) {
      console.error('GET COURIER ORDERS ERROR:', error);

      setError(
        error instanceof Error ? error.message : 'Pesanan gagal dimuat.',
      );
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadOrders();
    }, []),
  );

  const handleRefresh = async () => {
    setRefreshing(true);

    try {
      await loadOrders();
    } finally {
      setRefreshing(false);
    }
  };

  const handleStartPickup = async (orderId: string) => {
    try {
      setProcessingId(orderId);
      setError('');

      await courierStartPickup(orderId);
      await loadOrders();
    } catch (error) {
      console.error('START PICKUP ERROR:', error);

      setError(
        error instanceof Error ? error.message : 'Pickup gagal dimulai.',
      );
    } finally {
      setProcessingId('');
    }
  };

  const handleReceived = async (orderId: string) => {
    try {
      setProcessingId(orderId);
      setError('');

      await courierMarkReceived(orderId);
      await loadOrders();
    } catch (error) {
      console.error('MARK RECEIVED ERROR:', error);

      setError(
        error instanceof Error ? error.message : 'Status gagal diperbarui.',
      );
    } finally {
      setProcessingId('');
    }
  };

  const handleStartDelivery = async (orderId: string) => {
    try {
      setProcessingId(orderId);
      setError('');

      await courierStartDelivery(orderId);
      await loadOrders();
    } catch (error) {
      console.error('START DELIVERY ERROR:', error);

      setError(
        error instanceof Error ? error.message : 'Pengantaran gagal dimulai.',
      );
    } finally {
      setProcessingId('');
    }
  };

  const formatPrice = (value: number) =>
    `Rp${new Intl.NumberFormat('id-ID').format(value)}`;

  const renderOrderInfo = (order: Order, includeEstimatedWeight = false) => (
    <>
      {includeEstimatedWeight ? (
        <View style={styles.info}>
          <View style={styles.infoLabel}>
            <AppIcon name="scale" size={18} color={colors.textSecondary} />

            <Text style={styles.label}>Estimasi berat</Text>
          </View>

          <Text style={styles.value}>{order.estimated_weight} kg</Text>
        </View>
      ) : (
        <View style={styles.info}>
          <View style={styles.infoLabel}>
            <AppIcon name="scale" size={18} color={colors.textSecondary} />

            <Text style={styles.label}>Berat aktual</Text>
          </View>

          <Text style={styles.value}>
            {order.actual_weight !== null ? `${order.actual_weight} kg` : '-'}
          </Text>
        </View>
      )}

      {!includeEstimatedWeight ? (
        <View style={styles.info}>
          <View style={styles.infoLabel}>
            <AppIcon name="cash" size={18} color={colors.textSecondary} />

            <Text style={styles.label}>Harga final</Text>
          </View>

          <Text style={styles.price}>
            {order.final_price !== null ? formatPrice(order.final_price) : '-'}
          </Text>
        </View>
      ) : (
        <View style={styles.info}>
          <View style={styles.infoLabel}>
            <AppIcon
              name="clock-outline"
              size={18}
              color={colors.textSecondary}
            />

            <Text style={styles.label}>Jadwal pickup</Text>
          </View>

          <Text style={styles.value}>
            {new Date(order.pickup_time).toLocaleString('id-ID')}
          </Text>
        </View>
      )}

      <View style={styles.info}>
        <View style={styles.infoLabel}>
          <AppIcon
            name="map-marker-outline"
            size={18}
            color={colors.textSecondary}
          />

          <Text style={styles.label}>Alamat</Text>
        </View>

        <Text style={styles.address}>{order.pickup_address}</Text>
      </View>
    </>
  );

  const renderPickupCard = (order: Order) => {
    const processing = processingId === order.id;

    const isPending = order.status === 'PENDING';

    return (
      <View key={order.id} style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.headerInfo}>
            <Text style={styles.service}>{order.service_name}</Text>

            <Text style={styles.orderId}>
              #{order.id.slice(0, 8).toUpperCase()}
            </Text>
          </View>

          <View style={isPending ? styles.pendingStatus : styles.pickupStatus}>
            <View
              style={[
                styles.statusDot,
                isPending ? styles.pendingDot : styles.pickupDot,
              ]}
            />

            <Text
              style={
                isPending ? styles.pendingStatusText : styles.pickupStatusText
              }
            >
              {isPending ? 'PENDING' : 'PICKUP'}
            </Text>
          </View>
        </View>

        <View style={styles.divider} />

        {renderOrderInfo(order, true)}

        <Pressable
          style={[styles.button, processing && styles.disabled]}
          onPress={() =>
            isPending ? handleStartPickup(order.id) : handleReceived(order.id)
          }
          disabled={processing}
        >
          {processing ? (
            <ActivityIndicator color={colors.white} />
          ) : (
            <>
              <AppIcon
                name={isPending ? 'truck-outline' : 'package-check'}
                size={20}
                color={colors.white}
              />

              <Text style={styles.buttonText}>
                {isPending ? 'Mulai Pickup' : 'Laundry Diterima'}
              </Text>
            </>
          )}
        </Pressable>
      </View>
    );
  };

  const renderDeliveryCard = (order: Order) => {
    const processing = processingId === order.id;

    return (
      <View key={order.id} style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.headerInfo}>
            <Text style={styles.service}>{order.service_name}</Text>

            <Text style={styles.orderId}>
              #{order.id.slice(0, 8).toUpperCase()}
            </Text>
          </View>

          <View style={styles.readyStatus}>
            <View style={[styles.statusDot, styles.readyDot]} />

            <Text style={styles.readyStatusText}>READY</Text>
          </View>
        </View>

        <View style={styles.divider} />

        {renderOrderInfo(order)}

        <Pressable
          style={[styles.button, processing && styles.disabled]}
          onPress={() => handleStartDelivery(order.id)}
          disabled={processing}
        >
          {processing ? (
            <ActivityIndicator color={colors.white} />
          ) : (
            <>
              <AppIcon
                name="truck-delivery-outline"
                size={20}
                color={colors.white}
              />

              <Text style={styles.buttonText}>Mulai Antar</Text>
            </>
          )}
        </Pressable>
      </View>
    );
  };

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
        <View style={styles.pageHeader}>
          <View style={styles.headerContent}>
            <View style={styles.headerIcon}>
              <AppIcon name="motorbike" size={23} color={colors.primary} />
            </View>

            <View style={styles.headerText}>
              <Text style={styles.title}>Tugas Kurir</Text>

              <Text style={styles.subtitle}>Halo, {profile?.name || 'Kurir'} · Kelola pickup dan pengantaran</Text>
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
                size={23}
                color={colors.error}
              />
            </View>

            <Text style={styles.errorTitle}>Terjadi Kesalahan</Text>

            <Text style={styles.error}>{error}</Text>

            <Pressable style={styles.retryButton} onPress={loadOrders}>
              <AppIcon name="refresh" size={18} color={colors.white} />

              <Text style={styles.retryText}>Coba Lagi</Text>
            </Pressable>
          </View>
        ) : (
          <>
            <View style={styles.summary}>
              <View style={[styles.summaryCard, styles.pickupSummary]}>
                <View style={[styles.summaryIcon, styles.pickupSummaryIcon]}>
                  <AppIcon name="truck-outline" size={21} color="#F97316" />
                </View>

                <Text style={styles.summaryValue}>{pickupOrders.length}</Text>

                <Text style={styles.summaryLabel}>Pickup</Text>
              </View>

              <View style={[styles.summaryCard, styles.deliverySummary]}>
                <View style={[styles.summaryIcon, styles.deliverySummaryIcon]}>
                  <AppIcon
                    name="truck-delivery-outline"
                    size={21}
                    color="#16A34A"
                  />
                </View>

                <Text style={styles.summaryValue}>{deliveryOrders.length}</Text>

                <Text style={styles.summaryLabel}>Pengantaran</Text>
              </View>
            </View>

            <View style={styles.sectionHeader}>
              <View style={styles.sectionIcon}>
                <AppIcon name="truck-outline" size={20} color="#F97316" />
              </View>

              <View style={styles.sectionText}>
                <Text style={styles.sectionTitle}>Pickup</Text>

                <Text style={styles.sectionSubtitle}>
                  Jemput laundry dari customer
                </Text>
              </View>

              <View style={styles.sectionCount}>
                <Text style={styles.sectionCountText}>
                  {pickupOrders.length}
                </Text>
              </View>
            </View>

            {pickupOrders.length === 0 ? (
              <View style={styles.emptyCard}>
                <View style={styles.emptyIcon}>
                  <AppIcon
                    name="truck-check-outline"
                    size={27}
                    color="#F97316"
                  />
                </View>

                <Text style={styles.emptyTitle}>Tidak ada pickup</Text>

                <Text style={styles.emptyText}>
                  Belum ada pesanan yang perlu dijemput.
                </Text>
              </View>
            ) : (
              <View style={styles.list}>
                {pickupOrders.map(renderPickupCard)}
              </View>
            )}

            <View style={[styles.sectionHeader, styles.deliverySection]}>
              <View style={[styles.sectionIcon, styles.deliverySectionIcon]}>
                <AppIcon
                  name="truck-delivery-outline"
                  size={20}
                  color="#16A34A"
                />
              </View>

              <View style={styles.sectionText}>
                <Text style={styles.sectionTitle}>Pengantaran</Text>

                <Text style={styles.sectionSubtitle}>
                  Antar laundry ke customer
                </Text>
              </View>

              <View style={[styles.sectionCount, styles.deliveryCount]}>
                <Text
                  style={[styles.sectionCountText, styles.deliveryCountText]}
                >
                  {deliveryOrders.length}
                </Text>
              </View>
            </View>

            {deliveryOrders.length === 0 ? (
              <View style={styles.emptyCard}>
                <View style={[styles.emptyIcon, styles.deliveryEmptyIcon]}>
                  <AppIcon
                    name="truck-check-outline"
                    size={27}
                    color="#16A34A"
                  />
                </View>

                <Text style={styles.emptyTitle}>Tidak ada pengantaran</Text>

                <Text style={styles.emptyText}>
                  Belum ada laundry yang siap diantar.
                </Text>
              </View>
            ) : (
              <View style={styles.list}>
                {deliveryOrders.map(renderDeliveryCard)}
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
    paddingTop: spacing.xl,
    paddingBottom: spacing.xxxl,
  },
  inner: {
    width: '100%',
    alignSelf: 'center',
  },
  pageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    marginBottom: spacing.xl,
  },
  headerContent: {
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
    minHeight: 112,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  pickupSummary: {
    borderColor: '#FED7AA',
    backgroundColor: '#FFF7ED',
  },
  deliverySummary: {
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
  pickupSummaryIcon: {
    backgroundColor: '#FFEDD5',
  },
  deliverySummaryIcon: {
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
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.xxl,
    marginBottom: spacing.md,
  },
  deliverySection: {
    marginTop: spacing.xxl,
  },
  sectionIcon: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    backgroundColor: '#FFF7ED',
    borderWidth: 1,
    borderColor: '#FED7AA',
  },
  deliverySectionIcon: {
    backgroundColor: '#F0FDF4',
    borderColor: '#BBF7D0',
  },
  sectionText: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: typography.subheading,
    fontWeight: '700',
    color: colors.text,
  },
  sectionSubtitle: {
    marginTop: 2,
    fontSize: typography.caption,
    color: colors.textSecondary,
  },
  sectionCount: {
    minWidth: 32,
    height: 32,
    paddingHorizontal: spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    backgroundColor: '#FFF7ED',
  },
  sectionCountText: {
    fontSize: typography.bodySmall,
    fontWeight: '700',
    color: '#C2410C',
  },
  deliveryCount: {
    backgroundColor: '#F0FDF4',
  },
  deliveryCountText: {
    color: '#15803D',
  },
  list: {
    gap: spacing.md,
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
  headerInfo: {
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
  pendingStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    backgroundColor: '#FFF7ED',
  },
  pickupStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    backgroundColor: '#EFF6FF',
  },
  readyStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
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
  pickupDot: {
    backgroundColor: '#3B82F6',
  },
  readyDot: {
    backgroundColor: '#22C55E',
  },
  pendingStatusText: {
    fontSize: typography.caption,
    fontWeight: '700',
    color: '#C2410C',
  },
  pickupStatusText: {
    fontSize: typography.caption,
    fontWeight: '700',
    color: '#1D4ED8',
  },
  readyStatusText: {
    fontSize: typography.caption,
    fontWeight: '700',
    color: '#15803D',
  },
  divider: {
    height: 1,
    marginVertical: spacing.lg,
    backgroundColor: colors.border,
  },
  info: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.md,
    marginTop: spacing.md,
  },
  infoLabel: {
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
  price: {
    flex: 1,
    fontSize: typography.bodySmall,
    fontWeight: '700',
    color: colors.primary,
    textAlign: 'right',
  },
  address: {
    flex: 1,
    fontSize: typography.bodySmall,
    lineHeight: 20,
    color: colors.text,
    textAlign: 'right',
  },
  button: {
    minHeight: 52,
    marginTop: spacing.xl,
    borderRadius: radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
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
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
  },
  emptyIcon: {
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    backgroundColor: '#FFF7ED',
    marginBottom: spacing.md,
  },
  deliveryEmptyIcon: {
    backgroundColor: '#F0FDF4',
  },
  emptyTitle: {
    fontSize: typography.body,
    fontWeight: '600',
    color: colors.text,
    textAlign: 'center',
  },
  emptyText: {
    marginTop: spacing.sm,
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
    width: 50,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    backgroundColor: '#FEE2E2',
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

export default TasksScreen;
