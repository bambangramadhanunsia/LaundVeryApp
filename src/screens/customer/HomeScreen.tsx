import { useCallback, useEffect, useState } from 'react';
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
import { colors, radius, spacing, typography } from '../../constants';
import { useResponsive } from '../../utils/responsive';
import { useAuth } from '../../context/AuthContext';
import { getServices, LaundryService } from '../../services/service';
import AppIcon from '../../components/AppIcon';

type CustomerStackParamList = {
  CreateOrder: undefined;
};

const HomeScreen = () => {
  const { profile } = useAuth();
  const { screenPadding, contentMaxWidth } = useResponsive();
  const navigation =
    useNavigation<NativeStackNavigationProp<CustomerStackParamList>>();

  const [services, setServices] = useState<LaundryService[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadServices = async () => {
    try {
      setError('');
      const data = await getServices();
      setServices(data);
    } catch (error) {
      console.error('SERVICES ERROR:', error);
      setError('Layanan gagal dimuat.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadServices();
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadServices();
    }, []),
  );

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await loadServices();
    } finally {
      setRefreshing(false);
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('id-ID').format(price);
  };

  const getServiceIcon = (name: string) => {
    const value = name.toLowerCase();

    if (value.includes('setrika')) {
      return 'iron-outline';
    }

    if (value.includes('cuci') || value.includes('laundry')) {
      return 'washing-machine';
    }

    return 'washing-machine';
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
          <View style={styles.headerText}>
            <Text style={styles.greeting}>
              Halo, {profile?.name || 'Customer'} 👋
            </Text>
            <Text style={styles.subtitle}>Mau laundry hari ini?</Text>
          </View>

          <Pressable
            style={({ pressed }) => [
              styles.profileCircle,
              pressed && styles.profileCirclePressed,
            ]}
            onPress={() => navigation.navigate('Profile')}
          >
            <AppIcon name="account" size={22} color={colors.white} />
          </Pressable>
        </View>

        <View style={styles.heroCard}>
          <View style={styles.heroTextContainer}>
            <Text style={styles.heroTitle}>Laundry lebih mudah</Text>
            <Text style={styles.heroSubtitle}>
              Kami jemput, cuci, dan antar kembali ke rumah.
            </Text>

            <Pressable
              style={styles.heroButton}
              onPress={() => navigation.navigate('CreateOrder')}
            >
              <Text style={styles.heroButtonText}>Buat Pesanan</Text>
              <AppIcon name="chevron-right" size={20} color={colors.primary} />
            </Pressable>
          </View>

          <Image
            source={require('../../assets/images/laundry-pana.png')}
            style={styles.heroImage}
            resizeMode="contain"
          />
        </View>

        <View style={styles.promoCard}>
          <View style={styles.promoContent}>
            <View style={styles.promoIcon}>
              <AppIcon
                name="truck-fast-outline"
                size={20}
                color={colors.primary}
              />
            </View>

            <View style={styles.promoText}>
              <Text style={styles.promoEyebrow}>KHUSUS UNTUK KAMU</Text>
              <Text style={styles.promoTitle}>Gratis antar-jemput</Text>
              <Text style={styles.promoSubtitle}>
                Praktis tanpa perlu keluar rumah.
              </Text>
            </View>
          </View>

          <Image
            source={require('../../assets/images/free-shipping-rafiki.png')}
            style={styles.promoImage}
            resizeMode="contain"
          />
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Layanan</Text>
          <Text style={styles.sectionSubtitle}>
            Pilih layanan laundry yang kamu butuhkan
          </Text>
        </View>

        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator />
          </View>
        ) : error ? (
          <View style={styles.emptyContainer}>
            <AppIcon
              name="alert-circle-outline"
              size={32}
              color={colors.error}
            />
            <Text style={styles.errorText}>{error}</Text>
            <Pressable style={styles.retryButton} onPress={loadServices}>
              <Text style={styles.retryText}>Coba Lagi</Text>
            </Pressable>
          </View>
        ) : services.length === 0 ? (
          <View style={styles.emptyContainer}>
            <AppIcon
              name="washing-machine-off"
              size={36}
              color={colors.textMuted}
            />
            <Text style={styles.emptyText}>Belum ada layanan tersedia.</Text>
          </View>
        ) : (
          <View style={styles.serviceList}>
            {services.map(service => (
              <Pressable
                key={service.id}
                style={({ pressed }) => [
                  styles.serviceCard,
                  pressed && styles.serviceCardPressed,
                ]}
              >
                <View style={styles.serviceIcon}>
                  <AppIcon
                    name={getServiceIcon(service.name)}
                    size={28}
                    color={colors.primary}
                  />
                </View>

                <View style={styles.serviceContent}>
                  <Text style={styles.serviceName}>{service.name}</Text>

                  {service.description ? (
                    <Text style={styles.serviceDescription} numberOfLines={2}>
                      {service.description}
                    </Text>
                  ) : null}

                  <View style={styles.serviceBottom}>
                    <Text style={styles.servicePrice}>
                      Rp{formatPrice(service.price_per_kg)}
                      <Text style={styles.serviceUnit}> /kg</Text>
                    </Text>

                    <View style={styles.serviceArrow}>
                      <AppIcon
                        name="chevron-right"
                        size={20}
                        color={colors.primary}
                      />
                    </View>
                  </View>
                </View>
              </Pressable>
            ))}
          </View>
        )}

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Pesanan Terakhir</Text>
          <Text style={styles.sectionSubtitle}>
            Pantau pesanan laundry kamu
          </Text>
        </View>

        <View style={styles.emptyOrderCard}>
          <View style={styles.emptyOrderIcon}>
            <AppIcon
              name="package-variant-closed"
              size={30}
              color={colors.primary}
            />
          </View>

          <Text style={styles.emptyOrderTitle}>Belum ada pesanan</Text>

          <Text style={styles.emptyOrderSubtitle}>
            Pesanan laundry kamu akan muncul di sini.
          </Text>

          <Pressable
            style={styles.emptyOrderButton}
            onPress={() => navigation.navigate('CreateOrder')}
          >
            <Text style={styles.emptyOrderButtonText}>Mulai Laundry</Text>
            <AppIcon name="chevron-right" size={18} color={colors.white} />
          </Pressable>
        </View>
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
    marginBottom: spacing.lg,
    marginTop: 5,
  },
  headerText: {
    flex: 1,
  },
  greeting: {
    fontSize: typography.title,
    fontWeight: '700',
    color: colors.text,
  },
  subtitle: {
    marginTop: spacing.xs,
    fontSize: typography.body,
    color: colors.textSecondary,
  },
  profileCircle: {
    width: 44,
    height: 44,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    marginLeft: spacing.md,
  },
  heroCard: {
    minHeight: 220,
    overflow: 'hidden',
    flexDirection: 'row',
    borderRadius: radius.lg,
    backgroundColor: colors.primary,
    marginBottom: spacing.lg,
    marginTop: 20,
  },
  heroTextContainer: {
    flex: 1,
    justifyContent: 'center',
    padding: spacing.lg,
    zIndex: 2,
  },
  heroTitle: {
    fontSize: typography.heading,
    fontWeight: '700',
    lineHeight: 28,
    color: colors.white,
  },
  heroSubtitle: {
    marginTop: spacing.sm,
    fontSize: typography.bodySmall,
    lineHeight: 20,
    color: colors.white,
    opacity: 0.9,
  },
  heroButton: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.white,
  },
  heroButtonText: {
    fontSize: typography.bodySmall,
    fontWeight: '700',
    color: colors.primary,
  },
  heroImage: {
    position: 'absolute',
    right: -45,
    bottom: -10,
    width: 210,
    height: 210,
    opacity: 0.9,
  },
  promoCard: {
    minHeight: 120,
    overflow: 'hidden',
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.xxl,
  },
  promoContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: spacing.lg,
    paddingVertical: spacing.lg,
    zIndex: 2,
  },
  promoIcon: {
    width: 38,
    height: 38,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary + '15',
    marginRight: spacing.sm,
  },
  promoText: {
    flex: 1,
  },
  promoEyebrow: {
    fontSize: typography.caption,
    fontWeight: '700',
    color: colors.primary,
    letterSpacing: 0.5,
  },
  promoTitle: {
    marginTop: spacing.xs,
    fontSize: typography.subheading,
    fontWeight: '700',
    color: colors.text,
  },
  promoSubtitle: {
    marginTop: spacing.xs,
    fontSize: typography.caption,
    color: colors.textSecondary,
  },
  promoImage: {
    width: 145,
    height: 120,
    marginRight: -8,
  },
  sectionHeader: {
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontSize: typography.heading,
    fontWeight: '700',
    color: colors.text,
  },
  sectionSubtitle: {
    marginTop: spacing.xs,
    fontSize: typography.caption,
    color: colors.textSecondary,
  },
  serviceList: {
    gap: spacing.md,
    marginBottom: spacing.xxl,
  },
  serviceCard: {
    minHeight: 112,
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  serviceCardPressed: {
    opacity: 0.75,
  },
  serviceIcon: {
    width: 58,
    height: 58,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
    backgroundColor: colors.primary + '15',
  },
  serviceContent: {
    flex: 1,
  },
  serviceName: {
    fontSize: typography.subheading,
    fontWeight: '700',
    color: colors.text,
  },
  serviceDescription: {
    marginTop: spacing.xs,
    fontSize: typography.caption,
    lineHeight: 17,
    color: colors.textSecondary,
  },
  serviceBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.sm,
  },
  servicePrice: {
    fontSize: typography.bodySmall,
    fontWeight: '700',
    color: colors.primary,
  },
  serviceUnit: {
    fontWeight: '400',
    color: colors.textSecondary,
  },
  serviceArrow: {
    width: 30,
    height: 30,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  loadingContainer: {
    minHeight: 120,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyContainer: {
    minHeight: 120,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xxl,
  },
  errorText: {
    marginTop: spacing.sm,
    marginBottom: spacing.md,
    fontSize: typography.bodySmall,
    color: colors.error,
  },
  retryButton: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
  },
  retryText: {
    color: colors.white,
    fontSize: typography.bodySmall,
    fontWeight: '600',
  },
  emptyText: {
    marginTop: spacing.sm,
    fontSize: typography.bodySmall,
    color: colors.textSecondary,
  },
  emptyOrderCard: {
    minHeight: 230,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    marginBottom: spacing.xxl,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  emptyOrderIcon: {
    width: 64,
    height: 64,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary + '15',
  },
  emptyOrderTitle: {
    marginTop: spacing.md,
    fontSize: typography.subheading,
    fontWeight: '700',
    color: colors.text,
  },
  emptyOrderSubtitle: {
    marginTop: spacing.xs,
    fontSize: typography.bodySmall,
    lineHeight: 20,
    textAlign: 'center',
    color: colors.textSecondary,
  },
  emptyOrderButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.lg,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
  },
  emptyOrderButtonText: {
    marginRight: spacing.xs,
    fontSize: typography.bodySmall,
    fontWeight: '700',
    color: colors.white,
  },
  profileCirclePressed: {
    opacity: 0.7,
  },
});

export default HomeScreen;
