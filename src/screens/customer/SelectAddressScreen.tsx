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
import { colors, radius, spacing, typography } from '../../constants';
import { useResponsive } from '../../utils/responsive';
import { Address, getMyAddresses } from '../../services/address';
import AppIcon from '../../components/AppIcon';

type CustomerStackParamList = {
  CustomerTabs: undefined;
  AddAddress: undefined;
  SelectAddress: {
    serviceId: string;
  };
  CreateOrder: {
    serviceId: string;
    addressId?: string;
  };
};

type Props = NativeStackScreenProps<CustomerStackParamList, 'SelectAddress'>;

const SelectAddressScreen = ({ navigation, route }: Props) => {
  const { serviceId } = route.params;
  const { screenPadding, contentMaxWidth } = useResponsive();

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadAddresses = async () => {
    try {
      setError('');

      const data = await getMyAddresses();

      setAddresses(data);
    } catch (error) {
      console.error('GET ADDRESSES ERROR:', error);

      setError('Alamat gagal dimuat.');
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadAddresses();
    }, []),
  );

  const handleRefresh = async () => {
    setRefreshing(true);

    try {
      await loadAddresses();
    } finally {
      setRefreshing(false);
    }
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
        <View style={styles.header}>
          <View style={styles.headerIcon}>
            <AppIcon
              name="map-marker-outline"
              size={28}
              color={colors.primary}
            />
          </View>

          <View style={styles.headerContent}>
            <Text style={styles.eyebrow}>PICKUP</Text>

            <Text style={styles.title}>Pilih Alamat</Text>

            <Text style={styles.subtitle}>
              Tentukan lokasi untuk pengambilan laundry
            </Text>
          </View>
        </View>

        <Pressable
          style={({ pressed }) => [styles.addButton, pressed && styles.pressed]}
          onPress={() => navigation.navigate('AddAddress')}
        >
          <View style={styles.addButtonIcon}>
            <AppIcon name="plus" size={20} color={colors.white} />
          </View>

          <Text style={styles.addButtonText}>Tambah Alamat</Text>

          <AppIcon name="chevron-right" size={20} color={colors.white} />
        </Pressable>

        {loading ? (
          <View style={styles.center}>
            <ActivityIndicator />
          </View>
        ) : error ? (
          <View style={styles.stateCard}>
            <View style={styles.errorIcon}>
              <AppIcon
                name="alert-circle-outline"
                size={30}
                color={colors.error}
              />
            </View>

            <Text style={styles.stateTitle}>Gagal Memuat Alamat</Text>

            <Text style={styles.stateDescription}>{error}</Text>

            <Pressable style={styles.retryButton} onPress={loadAddresses}>
              <AppIcon name="refresh" size={18} color={colors.white} />

              <Text style={styles.retryText}>Coba Lagi</Text>
            </Pressable>
          </View>
        ) : addresses.length === 0 ? (
          <View style={styles.stateCard}>
            <View style={styles.emptyIcon}>
              <AppIcon
                name="map-marker-plus-outline"
                size={34}
                color={colors.primary}
              />
            </View>

            <Text style={styles.stateTitle}>Belum Ada Alamat</Text>

            <Text style={styles.stateDescription}>
              Tambahkan alamat untuk melanjutkan pesanan laundry.
            </Text>

            <Pressable
              style={styles.emptyButton}
              onPress={() => navigation.navigate('AddAddress')}
            >
              <AppIcon name="plus" size={19} color={colors.white} />

              <Text style={styles.emptyButtonText}>Tambah Alamat</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.list}>
            <Text style={styles.sectionLabel}>Alamat Tersimpan</Text>

            {addresses.map(address => (
              <Pressable
                key={address.id}
                style={({ pressed }) => [
                  styles.card,
                  pressed && styles.pressed,
                ]}
                onPress={() =>
                  navigation.navigate('CreateOrder', {
                    serviceId,
                    addressId: address.id,
                  })
                }
              >
                <View style={styles.addressIcon}>
                  <AppIcon name="map-marker" size={23} color={colors.primary} />
                </View>

                <View style={styles.addressContent}>
                  <View style={styles.addressHeader}>
                    <Text style={styles.label} numberOfLines={1}>
                      {address.label}
                    </Text>

                    <View style={styles.savedBadge}>
                      <AppIcon name="check" size={13} color={colors.primary} />

                      <Text style={styles.savedBadgeText}>Tersimpan</Text>
                    </View>
                  </View>

                  <Text style={styles.address} numberOfLines={3}>
                    {address.address}
                  </Text>
                </View>

                <View style={styles.chevron}>
                  <AppIcon
                    name="chevron-right"
                    size={21}
                    color={colors.primary}
                  />
                </View>
              </Pressable>
            ))}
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
  addButton: {
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.primary,
    marginBottom: spacing.xl,
  },
  addButtonIcon: {
    width: 34,
    height: 34,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.white + '20',
    marginRight: spacing.sm,
  },
  addButtonText: {
    flex: 1,
    fontSize: typography.body,
    fontWeight: '600',
    color: colors.white,
  },
  list: {
    gap: spacing.md,
  },
  sectionLabel: {
    marginBottom: spacing.xs,
    fontSize: typography.bodySmall,
    fontWeight: '700',
    color: colors.text,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  addressIcon: {
    width: 46,
    height: 46,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary + '12',
    marginRight: spacing.md,
  },
  addressContent: {
    flex: 1,
  },
  addressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  label: {
    flex: 1,
    fontSize: typography.body,
    fontWeight: '700',
    color: colors.text,
  },
  savedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.xs,
    paddingVertical: 3,
    borderRadius: radius.pill,
    backgroundColor: colors.primary + '10',
  },
  savedBadgeText: {
    fontSize: 10,
    fontWeight: '600',
    color: colors.primary,
  },
  address: {
    marginTop: spacing.sm,
    fontSize: typography.bodySmall,
    lineHeight: 20,
    color: colors.textSecondary,
  },
  chevron: {
    width: 34,
    height: 34,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
    marginLeft: spacing.sm,
  },
  center: {
    minHeight: 260,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stateCard: {
    alignItems: 'center',
    padding: spacing.xxl,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  emptyIcon: {
    width: 72,
    height: 72,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary + '12',
    marginBottom: spacing.md,
  },
  errorIcon: {
    width: 72,
    height: 72,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.error + '12',
    marginBottom: spacing.md,
  },
  stateTitle: {
    fontSize: typography.subheading,
    fontWeight: '700',
    color: colors.text,
    textAlign: 'center',
  },
  stateDescription: {
    maxWidth: 300,
    marginTop: spacing.sm,
    fontSize: typography.bodySmall,
    lineHeight: 20,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  retryButton: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    marginTop: spacing.lg,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
  },
  retryText: {
    fontSize: typography.bodySmall,
    fontWeight: '600',
    color: colors.white,
  },
  emptyButton: {
    minHeight: 46,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    marginTop: spacing.lg,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
  },
  emptyButtonText: {
    fontSize: typography.bodySmall,
    fontWeight: '600',
    color: colors.white,
  },
  pressed: {
    opacity: 0.7,
  },
});

export default SelectAddressScreen;
