import { useState } from 'react';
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
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { colors, radius, spacing, typography } from '../../constants';
import { useResponsive } from '../../utils/responsive';
import { createAddress } from '../../services/address';
import AppIcon from '../../components/AppIcon';

type CustomerStackParamList = {
  CustomerTabs: undefined;
  AddAddress: undefined;
};

type Props = NativeStackScreenProps<CustomerStackParamList, 'AddAddress'>;

const AddAddressScreen = ({ navigation }: Props) => {
  const { screenPadding, contentMaxWidth } = useResponsive();

  const [label, setLabel] = useState('');
  const [address, setAddress] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSave = async () => {
    if (!label.trim() || !address.trim()) {
      setError('Label dan alamat wajib diisi.');
      return;
    }

    try {
      setLoading(true);
      setError('');

      await createAddress(label.trim(), address.trim());

      navigation.goBack();
    } catch (error) {
      console.error('CREATE ADDRESS ERROR:', error);

      setError(
        error instanceof Error ? error.message : 'Alamat gagal disimpan.',
      );
    } finally {
      setLoading(false);
    }
  };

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
                name="map-marker-plus-outline"
                size={28}
                color={colors.primary}
              />
            </View>

            <View style={styles.headerContent}>
              <Text style={styles.eyebrow}>PICKUP</Text>

              <Text style={styles.title}>Tambah Alamat</Text>

              <Text style={styles.subtitle}>
                Simpan lokasi untuk memudahkan pickup laundry
              </Text>
            </View>
          </View>

          <View style={styles.formCard}>
            <View style={styles.formGroup}>
              <View style={styles.labelRow}>
                <View style={styles.labelIcon}>
                  <AppIcon
                    name="label-outline"
                    size={17}
                    color={colors.primary}
                  />
                </View>

                <Text style={styles.label}>Label</Text>
              </View>

              <TextInput
                style={styles.input}
                placeholder="Contoh: Rumah"
                placeholderTextColor={colors.textMuted}
                value={label}
                onChangeText={setLabel}
                editable={!loading}
                autoCapitalize="words"
              />

              <Text style={styles.hint}>Contoh: Rumah, Kantor, Apartemen</Text>
            </View>

            <View style={styles.formGroup}>
              <View style={styles.labelRow}>
                <View style={styles.labelIcon}>
                  <AppIcon
                    name="map-marker-outline"
                    size={17}
                    color={colors.primary}
                  />
                </View>

                <Text style={styles.label}>Alamat Lengkap</Text>
              </View>

              <TextInput
                style={[styles.input, styles.addressInput]}
                placeholder="Masukkan alamat lengkap"
                placeholderTextColor={colors.textMuted}
                value={address}
                onChangeText={setAddress}
                multiline
                textAlignVertical="top"
                editable={!loading}
              />

              <Text style={styles.hint}>
                Pastikan alamat mudah ditemukan oleh kurir.
              </Text>
            </View>
          </View>

          {error ? (
            <View style={styles.errorBox}>
              <View style={styles.errorIcon}>
                <AppIcon
                  name="alert-circle-outline"
                  size={20}
                  color={colors.error}
                />
              </View>

              <Text style={styles.error}>{error}</Text>
            </View>
          ) : null}

          <Pressable
            style={({ pressed }) => [
              styles.button,
              pressed && styles.pressed,
              loading && styles.disabled,
            ]}
            onPress={handleSave}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color={colors.white} />
            ) : (
              <>
                <AppIcon
                  name="content-save-outline"
                  size={21}
                  color={colors.white}
                />

                <Text style={styles.buttonText}>Simpan Alamat</Text>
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
    lineHeight: 19,
    color: colors.textSecondary,
  },
  formCard: {
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  formGroup: {
    marginBottom: spacing.xl,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  labelIcon: {
    width: 32,
    height: 32,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary + '12',
    marginRight: spacing.sm,
  },
  label: {
    fontSize: typography.bodySmall,
    fontWeight: '700',
    color: colors.text,
  },
  input: {
    width: '100%',
    minHeight: 52,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    color: colors.text,
    backgroundColor: colors.background,
    fontSize: typography.body,
  },
  addressInput: {
    minHeight: 130,
    paddingTop: spacing.md,
  },
  hint: {
    marginTop: spacing.xs,
    fontSize: typography.caption,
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
  errorIcon: {
    width: 28,
    height: 28,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.error + '12',
  },
  error: {
    flex: 1,
    paddingTop: spacing.xs,
    fontSize: typography.bodySmall,
    lineHeight: 20,
    color: colors.error,
  },
  button: {
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    marginTop: spacing.lg,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
  },
  buttonText: {
    fontSize: typography.body,
    fontWeight: '600',
    color: colors.white,
  },
  disabled: {
    opacity: 0.6,
  },
  pressed: {
    opacity: 0.7,
  },
});

export default AddAddressScreen;
