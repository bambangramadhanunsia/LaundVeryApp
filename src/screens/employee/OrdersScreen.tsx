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
  employeeMarkReady,
  employeeStartProcessing,
  getEmployeeOrders,
  Order,
} from '../../services/order';
import LogoutButton from '../../components/LogoutButton';
import AppIcon from '../../components/AppIcon';
import { useAuth } from '../../context/AuthContext';

const OrdersScreen = () => {
  const { profile } = useAuth();
  const { screenPadding, contentMaxWidth } = useResponsive();

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [processingId, setProcessingId] = useState('');
  const [error, setError] = useState('');

  const waitingOrders = orders.filter(order => order.status === 'PAID');

  const processingOrders = orders.filter(
    order => order.status === 'PROCESSING',
  );

  const loadOrders = async () => {
    try {
      setError('');

      const data = await getEmployeeOrders();

      setOrders(data);
    } catch (error) {
      console.error('GET EMPLOYEE ORDERS ERROR:', error);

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

  const handleStartProcessing = async (orderId: string) => {
    try {
      setProcessingId(orderId);
      setError('');

      await employeeStartProcessing(orderId);

      await loadOrders();
    } catch (error) {
      console.error('START PROCESSING ERROR:', error);

      setError(
        error instanceof Error ? error.message : 'Proses gagal dimulai.',
      );
    } finally {
      setProcessingId('');
    }
  };

  const handleReady = async (orderId: string) => {
    try {
      setProcessingId(orderId);
      setError('');

      await employeeMarkReady(orderId);

      await loadOrders();
    } catch (error) {
      console.error('MARK READY ERROR:', error);

      setError(
        error instanceof Error ? error.message : 'Status gagal diperbarui.',
      );
    } finally {
      setProcessingId('');
    }
  };

  const renderOrderCard = (order: Order, action: 'start' | 'ready') => {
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

          <View
            style={action === 'start' ? styles.waitingStatus : styles.status}
          >
            <Text
              style={
                action === 'start'
                  ? styles.waitingStatusText
                  : styles.statusText
              }
            >
              {action === 'start' ? 'PAID' : 'PROCESSING'}
            </Text>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.infoRow}>
          <View style={styles.infoLabelContainer}>
            <AppIcon name="scale" size={18} color={colors.textSecondary} />

            <Text style={styles.label}>Berat aktual</Text>
          </View>

          <Text style={styles.value}>{order.actual_weight} kg</Text>
        </View>

        <View style={styles.infoRow}>
          <View style={styles.infoLabelContainer}>
            <AppIcon name="cash" size={18} color={colors.textSecondary} />

            <Text style={styles.label}>Harga final</Text>
          </View>

          <Text style={styles.price}>
            Rp
            {new Intl.NumberFormat('id-ID').format(order.final_price ?? 0)}
          </Text>
        </View>

        {action === 'start' ? (
          <Pressable
            style={[styles.button, processing && styles.disabled]}
            onPress={() => handleStartProcessing(order.id)}
            disabled={processing}
          >
            {processing ? (
              <ActivityIndicator color={colors.white} />
            ) : (
              <>
                <AppIcon
                  name="play-circle-outline"
                  size={19}
                  color={colors.white}
                />

                <Text style={styles.buttonText}>Mulai Proses</Text>
              </>
            )}
          </Pressable>
        ) : (
          <Pressable
            style={[styles.button, processing && styles.disabled]}
            onPress={() => handleReady(order.id)}
            disabled={processing}
          >
            {processing ? (
              <ActivityIndicator color={colors.white} />
            ) : (
              <>
                <AppIcon
                  name="check-circle-outline"
                  size={19}
                  color={colors.white}
                />

                <Text style={styles.buttonText}>Laundry Selesai</Text>
              </>
            )}
          </Pressable>
        )}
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
              <AppIcon
                name="washing-machine"
                size={23}
                color={colors.primary}
              />
            </View>

            <View style={styles.headerText}>
              <Text style={styles.title}>Proses Laundry</Text>

              <Text style={styles.subtitle}>Halo, {profile?.name || 'Karyawan'} · Kelola proses laundry</Text>
            </View>
          </View>

          <LogoutButton />
        </View>

        {loading ? (
          <View style={styles.center}>
            <ActivityIndicator />
          </View>
        ) : error ? (
          <View style={styles.errorContainer}>
            <View style={styles.errorIcon}>
              <AppIcon
                name="alert-circle-outline"
                size={22}
                color={colors.error}
              />
            </View>

            <Text style={styles.error}>{error}</Text>
          </View>
        ) : (
          <>
            <View style={styles.sectionHeader}>
              <View>
                <Text style={styles.sectionTitle}>Menunggu Diproses</Text>

                <Text style={styles.sectionSubtitle}>
                  Laundry yang sudah dibayar
                </Text>
              </View>

              <View style={styles.countBadge}>
                <Text style={styles.countText}>{waitingOrders.length}</Text>
              </View>
            </View>

            {waitingOrders.length === 0 ? (
              <View style={styles.emptyCard}>
                <View style={styles.emptyIcon}>
                  <AppIcon
                    name="washing-machine-off"
                    size={26}
                    color={colors.textMuted}
                  />
                </View>

                <Text style={styles.emptyTitle}>Tidak ada laundry</Text>

                <Text style={styles.emptyText}>
                  Belum ada laundry yang sudah dibayar dan menunggu diproses.
                </Text>
              </View>
            ) : (
              <View style={styles.list}>
                {waitingOrders.map(order => renderOrderCard(order, 'start'))}
              </View>
            )}

            <View style={styles.sectionHeader}>
              <View>
                <Text style={styles.sectionTitle}>Sedang Diproses</Text>

                <Text style={styles.sectionSubtitle}>
                  Laundry yang sedang dikerjakan
                </Text>
              </View>

              <View style={styles.processingCountBadge}>
                <Text style={styles.processingCountText}>
                  {processingOrders.length}
                </Text>
              </View>
            </View>

            {processingOrders.length === 0 ? (
              <View style={styles.emptyCard}>
                <View style={styles.emptyIcon}>
                  <AppIcon
                    name="progress-clock"
                    size={26}
                    color={colors.textMuted}
                  />
                </View>

                <Text style={styles.emptyTitle}>Tidak ada laundry</Text>

                <Text style={styles.emptyText}>
                  Belum ada laundry yang sedang diproses.
                </Text>
              </View>
            ) : (
              <View style={styles.list}>
                {processingOrders.map(order => renderOrderCard(order, 'ready'))}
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
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    marginTop: spacing.xl,
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontSize: typography.subheading,
    fontWeight: '700',
    color: colors.text,
  },
  sectionSubtitle: {
    marginTop: 3,
    fontSize: typography.caption,
    color: colors.textSecondary,
  },
  countBadge: {
    minWidth: 32,
    height: 32,
    paddingHorizontal: spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    backgroundColor: colors.primary + '12',
  },
  countText: {
    fontSize: typography.bodySmall,
    fontWeight: '700',
    color: colors.primary,
  },
  processingCountBadge: {
    minWidth: 32,
    height: 32,
    paddingHorizontal: spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    backgroundColor: '#DBEAFE',
  },
  processingCountText: {
    fontSize: typography.bodySmall,
    fontWeight: '700',
    color: '#1D4ED8',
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
  status: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    backgroundColor: '#DBEAFE',
  },
  statusText: {
    fontSize: typography.caption,
    fontWeight: '600',
    color: '#1D4ED8',
  },
  waitingStatus: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    backgroundColor: '#DCFCE7',
  },
  waitingStatusText: {
    fontSize: typography.caption,
    fontWeight: '600',
    color: '#166534',
  },
  divider: {
    height: 1,
    marginVertical: spacing.lg,
    backgroundColor: colors.border,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    marginTop: spacing.md,
  },
  infoLabelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  label: {
    fontSize: typography.bodySmall,
    color: colors.textSecondary,
  },
  value: {
    fontSize: typography.bodySmall,
    fontWeight: '600',
    color: colors.text,
  },
  price: {
    fontSize: typography.bodySmall,
    fontWeight: '700',
    color: colors.primary,
  },
  button: {
    minHeight: 50,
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
  center: {
    minHeight: 240,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorContainer: {
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
  },
  errorIcon: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    backgroundColor: '#FEE2E2',
    marginBottom: spacing.md,
  },
  error: {
    fontSize: typography.bodySmall,
    color: colors.error,
    textAlign: 'center',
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
    width: 52,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    backgroundColor: colors.background,
    marginBottom: spacing.md,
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
});

export default OrdersScreen;
