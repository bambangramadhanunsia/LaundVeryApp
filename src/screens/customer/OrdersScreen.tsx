/* eslint-disable @typescript-eslint/no-shadow */
import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import {
  colors,
  ORDER_STATUS_LABEL,
  ORDER_STATUS_STYLE,
  OrderStatus,
  radius,
  spacing,
  typography,
} from '../../constants';
import { useResponsive } from '../../utils/responsive';
import { getMyOrders, Order } from '../../services/order';
import AppIcon from '../../components/AppIcon';

type CustomerStackParamList = {
  OrderDetail: {
    orderId: string;
  };
};

const OrdersScreen = () => {
  const { screenPadding, contentMaxWidth } = useResponsive();
  const navigation =
    useNavigation<NativeStackNavigationProp<CustomerStackParamList>>();

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadOrders = async () => {
    try {
      setError('');
      const data = await getMyOrders();
      setOrders(data);
    } catch (error) {
      console.error('GET ORDERS ERROR:', error);
      setError('Pesanan gagal dimuat.');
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

  const formatPrice = (price: number) => {
    return `Rp${new Intl.NumberFormat('id-ID').format(price)}`;
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[
        styles.content,
        { paddingHorizontal: screenPadding },
      ]}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
      }
      showsVerticalScrollIndicator={false}
    >
      <View style={[styles.inner, { maxWidth: contentMaxWidth }]}>
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <Text style={styles.eyebrow}>LAUNDRY KAMU</Text>
            <Text style={styles.title}>Pesanan</Text>
            <Text style={styles.subtitle}>
              Pantau semua pesanan laundry kamu
            </Text>
          </View>

          <View style={styles.orderCount}>
            <AppIcon
              name="package-variant-closed"
              size={18}
              color={colors.white}
            />
            <Text style={styles.orderCountText}>{orders.length}</Text>
          </View>
        </View>

        {loading ? (
          <View style={styles.center}>
            <ActivityIndicator />
          </View>
        ) : error ? (
          <View style={styles.center}>
            <View style={styles.stateIcon}>
              <AppIcon
                name="alert-circle-outline"
                size={32}
                color={colors.error}
              />
            </View>

            <Text style={styles.error}>{error}</Text>

            <Pressable style={styles.retryButton} onPress={loadOrders}>
              <Text style={styles.retryText}>Coba Lagi</Text>
            </Pressable>
          </View>
        ) : orders.length === 0 ? (
          <View style={styles.empty}>
            <Image
              source={require('../../assets/images/laundry-rafiki.png')}
              style={styles.emptyImage}
              resizeMode="contain"
            />

            <Text style={styles.emptyTitle}>Belum ada pesanan</Text>

            <Text style={styles.emptyDescription}>
              Pesanan laundry kamu akan muncul di sini.
            </Text>
          </View>
        ) : (
          <View style={styles.list}>
            {orders.map(order => {
              const status = order.status as OrderStatus;

              const statusStyle = ORDER_STATUS_STYLE[status];

              return (
                <Pressable
                  key={order.id}
                  style={({ pressed }) => [
                    styles.card,
                    pressed && styles.cardPressed,
                  ]}
                  onPress={() =>
                    navigation.navigate('OrderDetail', {
                      orderId: order.id,
                    })
                  }
                >
                  <View style={styles.cardHeader}>
                    <View style={styles.serviceIcon}>
                      <AppIcon
                        name="washing-machine"
                        size={26}
                        color={colors.primary}
                      />
                    </View>

                    <View style={styles.serviceInfo}>
                      <Text style={styles.serviceName} numberOfLines={1}>
                        {order.service_name}
                      </Text>

                      <Text style={styles.orderId}>
                        #{order.id.slice(0, 8).toUpperCase()}
                      </Text>
                    </View>

                    <View
                      style={[
                        styles.status,
                        {
                          backgroundColor: statusStyle.background,
                        },
                      ]}
                    >
                      <View
                        style={[
                          styles.statusDot,
                          {
                            backgroundColor: statusStyle.dot,
                          },
                        ]}
                      />

                      <Text
                        style={[
                          styles.statusText,
                          {
                            color: statusStyle.text,
                          },
                        ]}
                      >
                        {ORDER_STATUS_LABEL[status] || order.status}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.divider} />

                  <View style={styles.infoGrid}>
                    <View style={styles.infoItem}>
                      <View style={styles.infoIcon}>
                        <AppIcon
                          name="scale"
                          size={18}
                          color={colors.primary}
                        />
                      </View>

                      <View style={styles.infoContent}>
                        <Text style={styles.label}>Estimasi berat</Text>
                        <Text style={styles.value}>
                          {order.estimated_weight} kg
                        </Text>
                      </View>
                    </View>

                    <View style={styles.infoItem}>
                      <View style={styles.infoIcon}>
                        <AppIcon name="cash" size={18} color={colors.primary} />
                      </View>

                      <View style={styles.infoContent}>
                        <Text style={styles.label}>Estimasi total</Text>
                        <Text style={styles.price}>
                          {formatPrice(order.estimated_price)}
                        </Text>
                      </View>
                    </View>
                  </View>

                  <View style={styles.cardFooter}>
                    <View style={styles.pickupInfo}>
                      <View style={styles.pickupIcon}>
                        <AppIcon
                          name="calendar-outline"
                          size={17}
                          color={colors.primary}
                        />
                      </View>

                      <View>
                        <Text style={styles.label}>Pickup</Text>
                        <Text style={styles.pickupDate}>
                          {formatDate(order.pickup_time)}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.chevron}>
                      <AppIcon
                        name="chevron-right"
                        size={22}
                        color={colors.primary}
                      />
                    </View>
                  </View>
                </Pressable>
              );
            })}
          </View>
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
    marginBottom: spacing.xl,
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
  title: {
    marginTop: spacing.xs,
    fontSize: typography.title,
    fontWeight: '700',
    color: colors.text,
  },
  subtitle: {
    marginTop: spacing.xs,
    fontSize: typography.bodySmall,
    color: colors.textSecondary,
  },
  orderCount: {
    minWidth: 48,
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
    marginLeft: spacing.md,
  },
  orderCountText: {
    fontSize: typography.bodySmall,
    fontWeight: '700',
    color: colors.white,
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
  cardPressed: {
    opacity: 0.75,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  serviceIcon: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary + '15',
  },
  serviceInfo: {
    flex: 1,
  },
  serviceName: {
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
    maxWidth: 135,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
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
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.lg,
  },
  infoGrid: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  infoItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  infoIcon: {
    width: 34,
    height: 34,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  infoContent: {
    flex: 1,
  },
  label: {
    fontSize: typography.caption,
    color: colors.textSecondary,
  },
  value: {
    marginTop: spacing.xs,
    fontSize: typography.bodySmall,
    fontWeight: '600',
    color: colors.text,
  },
  price: {
    marginTop: spacing.xs,
    fontSize: typography.bodySmall,
    fontWeight: '700',
    color: colors.primary,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.lg,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  pickupInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  pickupIcon: {
    width: 34,
    height: 34,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  pickupDate: {
    marginTop: spacing.xs,
    fontSize: typography.bodySmall,
    fontWeight: '600',
    color: colors.text,
  },
  chevron: {
    width: 34,
    height: 34,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  center: {
    minHeight: 300,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stateIcon: {
    width: 64,
    height: 64,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.error + '12',
    marginBottom: spacing.md,
  },
  error: {
    marginBottom: spacing.md,
    fontSize: typography.bodySmall,
    color: colors.error,
    textAlign: 'center',
  },
  retryButton: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
  },
  retryText: {
    fontSize: typography.bodySmall,
    fontWeight: '600',
    color: colors.white,
  },
  empty: {
    minHeight: 440,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  emptyImage: {
    width: 240,
    height: 190,
    marginBottom: spacing.lg,
  },
  emptyTitle: {
    fontSize: typography.heading,
    fontWeight: '700',
    color: colors.text,
    textAlign: 'center',
  },
  emptyDescription: {
    maxWidth: 300,
    marginTop: spacing.sm,
    fontSize: typography.bodySmall,
    lineHeight: 20,
    color: colors.textSecondary,
    textAlign: 'center',
  },
});

export default OrdersScreen;
