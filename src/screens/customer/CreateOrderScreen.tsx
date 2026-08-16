import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  DateTimePickerAndroid,
} from '@react-native-community/datetimepicker';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { colors, radius, spacing, typography } from '../../constants';
import { useResponsive } from '../../utils/responsive';
import { getServices, LaundryService } from '../../services/service';
import { Address, getMyAddresses } from '../../services/address';
import { createOrder } from '../../services/order';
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
};

type Props = NativeStackScreenProps<CustomerStackParamList, 'CreateOrder'>;

const CreateOrderScreen = ({ navigation, route }: Props) => {
  const { screenPadding, contentMaxWidth } = useResponsive();

  const [services, setServices] = useState<LaundryService[]>([]);
  const [addresses, setAddresses] = useState<Address[]>([]);

  const [serviceId, setServiceId] = useState(route.params?.serviceId ?? '');

  const [addressId, setAddressId] = useState(route.params?.addressId ?? '');

  const [weight, setWeight] = useState('');
  const [pickupTime, setPickupTime] = useState<Date>(
    new Date(Date.now() + 60 * 60 * 1000),
  );

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadData = async () => {
      try {
        const [serviceData, addressData] = await Promise.all([
          getServices(),
          getMyAddresses(),
        ]);

        setServices(serviceData);
        setAddresses(addressData);
      } catch (error) {
        console.error('CREATE ORDER DATA ERROR:', error);

        setError('Data pesanan gagal dimuat.');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  useEffect(() => {
    if (route.params?.serviceId) {
      setServiceId(route.params.serviceId);
    }

    if (route.params?.addressId) {
      setAddressId(route.params.addressId);
    }
  }, [route.params?.serviceId, route.params?.addressId]);

  const selectedService = useMemo(
    () => services.find(service => service.id === serviceId),
    [services, serviceId],
  );

  const selectedAddress = useMemo(
    () => addresses.find(address => address.id === addressId),
    [addresses, addressId],
  );

  const estimatedWeight = Number(weight);

  const estimatedPrice =
    selectedService && estimatedWeight > 0
      ? selectedService.price_per_kg * estimatedWeight
      : 0;

  const showDatePicker = () => {
    if (Platform.OS === 'android') {
      DateTimePickerAndroid.open({
        value: pickupTime,
        mode: 'date',
        is24Hour: true,
        minimumDate: new Date(),
        onValueChange: (_event, selectedDate) => {
          if (!selectedDate) {
            return;
          }

          const current = pickupTime;

          selectedDate.setHours(current.getHours(), current.getMinutes(), 0, 0);

          setPickupTime(selectedDate);
        },
      });

      return;
    }
  };

  const showTimePicker = () => {
    if (Platform.OS === 'android') {
      DateTimePickerAndroid.open({
        value: pickupTime,
        mode: 'time',
        is24Hour: true,
        onValueChange: (_event, selectedDate) => {
          if (!selectedDate) {
            return;
          }

          const current = pickupTime;

          current.setHours(
            selectedDate.getHours(),
            selectedDate.getMinutes(),
            0,
            0,
          );

          setPickupTime(new Date(current));
        },
      });
    }
  };

  const handleSubmit = async () => {
    if (!serviceId) {
      setError('Pilih layanan terlebih dahulu.');
      return;
    }

    if (!addressId) {
      setError('Pilih alamat terlebih dahulu.');
      return;
    }

    if (!estimatedWeight || estimatedWeight <= 0) {
      setError('Masukkan estimasi berat yang valid.');
      return;
    }

    try {
      setSubmitting(true);
      setError('');

      const order = await createOrder({
        serviceId,
        addressId,
        estimatedWeight,
        pickupTime: pickupTime.toISOString(),
      });

      navigation.navigate('CustomerTabs', {
        screen: 'Orders',
      });

      console.log('ORDER CREATED:', order.id);
    } catch (error) {
      console.error('CREATE ORDER ERROR:', error);

      setError(
        error instanceof Error ? error.message : 'Pesanan gagal dibuat.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={[
          styles.content,
          {
            paddingHorizontal: screenPadding,
          },
        ]}
        keyboardShouldPersistTaps="handled"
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
                name="washing-machine"
                size={28}
                color={colors.primary}
              />
            </View>

            <View style={styles.headerContent}>
              <Text style={styles.eyebrow}>LAUNDRY</Text>

              <Text style={styles.title}>Buat Pesanan</Text>

              <Text style={styles.subtitle}>
                Isi detail laundry yang ingin kamu pesan
              </Text>
            </View>
          </View>

          <Text style={styles.sectionTitle}>Pilih Layanan</Text>

          <View style={styles.list}>
            {services.map(service => {
              const selected = service.id === serviceId;

              return (
                <Pressable
                  key={service.id}
                  style={[styles.card, selected && styles.cardSelected]}
                  onPress={() => setServiceId(service.id)}
                >
                  <View
                    style={[
                      styles.serviceIcon,
                      selected && styles.serviceIconSelected,
                    ]}
                  >
                    <AppIcon
                      name="washing-machine"
                      size={26}
                      color={selected ? colors.white : colors.primary}
                    />
                  </View>

                  <View style={styles.serviceContent}>
                    <View style={styles.serviceHeader}>
                      <Text style={styles.cardTitle}>{service.name}</Text>

                      {selected ? (
                        <View style={styles.selectedIcon}>
                          <AppIcon
                            name="check"
                            size={16}
                            color={colors.primary}
                          />
                        </View>
                      ) : null}
                    </View>

                    <Text style={styles.cardDescription}>
                      {service.description}
                    </Text>

                    <Text style={styles.price}>
                      Rp
                      {new Intl.NumberFormat('id-ID').format(
                        service.price_per_kg,
                      )}
                      <Text style={styles.priceUnit}> /kg</Text>
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </View>

          <Text style={styles.sectionTitle}>Alamat Pickup</Text>

          <Pressable
            style={[
              styles.selectionCard,
              selectedAddress && styles.selectionCardSelected,
            ]}
            onPress={() =>
              navigation.navigate('SelectAddress', {
                serviceId,
              })
            }
          >
            <View style={styles.selectionIcon}>
              <AppIcon
                name={
                  selectedAddress ? 'map-marker' : 'map-marker-plus-outline'
                }
                size={24}
                color={colors.primary}
              />
            </View>

            {selectedAddress ? (
              <View style={styles.selectionContent}>
                <Text style={styles.selectionLabel}>
                  {selectedAddress.label}
                </Text>

                <Text style={styles.cardDescription} numberOfLines={2}>
                  {selectedAddress.address}
                </Text>
              </View>
            ) : (
              <View style={styles.selectionContent}>
                <Text style={styles.selectText}>Pilih alamat</Text>

                <Text style={styles.selectionHint}>
                  Tentukan lokasi pickup laundry
                </Text>
              </View>
            )}

            <AppIcon name="chevron-right" size={22} color={colors.textMuted} />
          </Pressable>

          <Text style={styles.sectionTitle}>Estimasi Berat</Text>

          <View style={styles.weightCard}>
            <View style={styles.fieldIcon}>
              <AppIcon name="scale" size={22} color={colors.primary} />
            </View>

            <TextInput
              style={styles.weightInput}
              value={weight}
              onChangeText={setWeight}
              placeholder="0"
              placeholderTextColor={colors.textMuted}
              keyboardType="decimal-pad"
            />

            <Text style={styles.kg}>kg</Text>
          </View>

          <Text style={styles.sectionTitle}>Jadwal Pickup</Text>

          <View style={styles.pickupRow}>
            <Pressable style={styles.pickupButton} onPress={showDatePicker}>
              <View style={styles.pickupIcon}>
                <AppIcon
                  name="calendar-outline"
                  size={22}
                  color={colors.primary}
                />
              </View>

              <View style={styles.pickupContent}>
                <Text style={styles.pickupLabel}>Tanggal</Text>

                <Text style={styles.pickupValue}>
                  {pickupTime.toLocaleDateString('id-ID')}
                </Text>
              </View>
            </Pressable>

            <Pressable style={styles.pickupButton} onPress={showTimePicker}>
              <View style={styles.pickupIcon}>
                <AppIcon
                  name="clock-outline"
                  size={22}
                  color={colors.primary}
                />
              </View>

              <View style={styles.pickupContent}>
                <Text style={styles.pickupLabel}>Waktu</Text>

                <Text style={styles.pickupValue}>
                  {pickupTime.toLocaleTimeString('id-ID', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </Text>
              </View>
            </Pressable>
          </View>

          <View style={styles.summary}>
            <View style={styles.summaryHeader}>
              <View style={styles.summaryIcon}>
                <AppIcon
                  name="receipt-text-outline"
                  size={22}
                  color={colors.primary}
                />
              </View>

              <View>
                <Text style={styles.summaryTitle}>Perkiraan Total</Text>

                <Text style={styles.summarySubtitle}>
                  Berdasarkan estimasi berat
                </Text>
              </View>
            </View>

            <Text style={styles.summaryPrice}>
              Rp
              {new Intl.NumberFormat('id-ID').format(estimatedPrice)}
            </Text>

            <View style={styles.summaryNoteBox}>
              <AppIcon
                name="information-outline"
                size={18}
                color={colors.textSecondary}
              />

              <Text style={styles.summaryNote}>
                Harga final akan ditentukan setelah laundry ditimbang oleh
                admin.
              </Text>
            </View>
          </View>

          {error ? (
            <View style={styles.errorBox}>
              <AppIcon
                name="alert-circle-outline"
                size={20}
                color={colors.error}
              />

              <Text style={styles.error}>{error}</Text>
            </View>
          ) : null}

          <Pressable
            style={[styles.submitButton, submitting && styles.buttonDisabled]}
            onPress={handleSubmit}
            disabled={submitting}
          >
            {submitting ? (
              <ActivityIndicator color={colors.white} />
            ) : (
              <>
                <AppIcon
                  name="plus-circle-outline"
                  size={21}
                  color={colors.white}
                />

                <Text style={styles.submitText}>Buat Pesanan</Text>
              </>
            )}
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flexGrow: 1,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xxxl,
  },
  inner: {
    width: '100%',
    alignSelf: 'center',
  },
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.lg,
    marginTop: 10,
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
  sectionTitle: {
    marginTop: spacing.xl,
    marginBottom: spacing.md,
    fontSize: typography.subheading,
    fontWeight: '700',
    color: colors.text,
  },
  list: {
    gap: spacing.md,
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
  cardSelected: {
    borderColor: colors.primary,
    backgroundColor: '#EFF6FF',
  },
  serviceIcon: {
    width: 52,
    height: 52,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary + '15',
    marginRight: spacing.md,
  },
  serviceIconSelected: {
    backgroundColor: colors.primary,
  },
  serviceContent: {
    flex: 1,
  },
  serviceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardTitle: {
    flex: 1,
    fontSize: typography.body,
    fontWeight: '700',
    color: colors.text,
  },
  selectedIcon: {
    width: 26,
    height: 26,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.white,
    marginLeft: spacing.sm,
  },
  cardDescription: {
    marginTop: spacing.xs,
    fontSize: typography.bodySmall,
    lineHeight: 18,
    color: colors.textSecondary,
  },
  price: {
    marginTop: spacing.sm,
    fontSize: typography.body,
    fontWeight: '700',
    color: colors.primary,
  },
  priceUnit: {
    fontWeight: '400',
    color: colors.textSecondary,
  },
  selectionCard: {
    minHeight: 78,
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  selectionCardSelected: {
    borderColor: colors.primary,
  },
  selectionIcon: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary + '15',
    marginRight: spacing.md,
  },
  selectionContent: {
    flex: 1,
  },
  selectionLabel: {
    fontSize: typography.body,
    fontWeight: '700',
    color: colors.text,
  },
  selectionHint: {
    marginTop: spacing.xs,
    fontSize: typography.caption,
    color: colors.textMuted,
  },
  selectText: {
    fontSize: typography.body,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  weightCard: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  fieldIcon: {
    width: 38,
    height: 38,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary + '12',
    marginRight: spacing.sm,
  },
  weightInput: {
    flex: 1,
    height: 56,
    paddingHorizontal: spacing.sm,
    color: colors.text,
    fontSize: typography.body,
  },
  kg: {
    fontSize: typography.body,
    fontWeight: '600',
    color: colors.textSecondary,
    paddingHorizontal: spacing.sm,
  },
  pickupRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  pickupButton: {
    flex: 1,
    minHeight: 82,
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  pickupIcon: {
    width: 38,
    height: 38,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary + '12',
    marginRight: spacing.sm,
  },
  pickupContent: {
    flex: 1,
  },
  pickupLabel: {
    fontSize: typography.caption,
    color: colors.textMuted,
  },
  pickupValue: {
    marginTop: spacing.xs,
    fontSize: typography.bodySmall,
    fontWeight: '600',
    color: colors.text,
  },
  summary: {
    marginTop: spacing.xl,
    padding: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  summaryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  summaryIcon: {
    width: 42,
    height: 42,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary + '12',
    marginRight: spacing.sm,
  },
  summaryTitle: {
    fontSize: typography.bodySmall,
    fontWeight: '700',
    color: colors.text,
  },
  summarySubtitle: {
    marginTop: spacing.xs,
    fontSize: typography.caption,
    color: colors.textMuted,
  },
  summaryPrice: {
    marginTop: spacing.md,
    fontSize: typography.title,
    fontWeight: '700',
    color: colors.primary,
  },
  summaryNoteBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    marginTop: spacing.md,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.background,
  },
  summaryNote: {
    flex: 1,
    fontSize: typography.caption,
    lineHeight: 18,
    color: colors.textMuted,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    marginTop: spacing.lg,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.error + '10',
  },
  error: {
    flex: 1,
    fontSize: typography.bodySmall,
    lineHeight: 20,
    color: colors.error,
  },
  submitButton: {
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    marginTop: spacing.xl,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
  },
  submitText: {
    fontSize: typography.body,
    fontWeight: '600',
    color: colors.white,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
});

export default CreateOrderScreen;
