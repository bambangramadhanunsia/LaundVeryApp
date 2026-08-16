import { useState } from 'react';
import {
  ActivityIndicator,
  Image,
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
import { register } from '../../services/auth';
import AppIcon from '../../components/AppIcon';

type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;

const RegisterScreen = ({ navigation }: Props) => {
  const { screenPadding, contentMaxWidth } = useResponsive();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleRegister = async () => {
    if (!name.trim() || !phone.trim() || !email.trim() || !password) {
      setError('Semua field wajib diisi.');
      return;
    }

    if (password.length < 6) {
      setError('Password minimal 6 karakter.');
      return;
    }

    try {
      setLoading(true);
      setError('');

      const data = await register(
        name.trim(),
        email.trim(),
        password,
        phone.trim(),
      );

      if (!data.session) {
        setError('Registrasi berhasil. Silakan login dengan akun yang dibuat.');
      }
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Registrasi gagal.');
    } finally {
      setLoading(false);
    }
  };

  const isSuccess = error.includes('Registrasi berhasil');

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
            styles.form,
            {
              maxWidth: contentMaxWidth,
            },
          ]}
        >
          <View style={styles.hero}>
            <Image
              source={require('../../assets/images/laundry-pana.png')}
              style={styles.heroImage}
              resizeMode="contain"
            />
          </View>

          <View style={styles.brand}>
            <Text style={styles.brandName}>LaundVery</Text>

            <Text style={styles.tagline}>Mulai laundry jadi lebih mudah.</Text>
          </View>

          <View style={styles.formHeader}>
            <Text style={styles.title}>Buat Akun</Text>

            <Text style={styles.subtitle}>
              Daftar untuk mulai menggunakan LaundVery.
            </Text>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Nama</Text>

            <View style={styles.inputContainer}>
              <AppIcon
                name="account-outline"
                size={20}
                color={colors.textSecondary}
              />

              <TextInput
                style={styles.input}
                placeholder="Masukkan nama"
                placeholderTextColor={colors.textMuted}
                value={name}
                onChangeText={setName}
                autoCapitalize="words"
                editable={!loading}
              />
            </View>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Nomor HP</Text>

            <View style={styles.inputContainer}>
              <AppIcon
                name="phone-outline"
                size={20}
                color={colors.textSecondary}
              />

              <TextInput
                style={styles.input}
                placeholder="Masukkan nomor HP"
                placeholderTextColor={colors.textMuted}
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
                editable={!loading}
              />
            </View>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Email</Text>

            <View style={styles.inputContainer}>
              <AppIcon
                name="email-outline"
                size={20}
                color={colors.textSecondary}
              />

              <TextInput
                style={styles.input}
                placeholder="Masukkan email"
                placeholderTextColor={colors.textMuted}
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="email-address"
                editable={!loading}
              />
            </View>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Password</Text>

            <View style={styles.inputContainer}>
              <AppIcon
                name="lock-outline"
                size={20}
                color={colors.textSecondary}
              />

              <TextInput
                style={styles.input}
                placeholder="Minimal 6 karakter"
                placeholderTextColor={colors.textMuted}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                editable={!loading}
              />

              <Pressable
                onPress={() => setShowPassword(value => !value)}
                disabled={loading}
                hitSlop={8}
              >
                <AppIcon
                  name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={20}
                  color={colors.textSecondary}
                />
              </Pressable>
            </View>
          </View>

          {error ? (
            <View style={[styles.messageBox, isSuccess && styles.successBox]}>
              <AppIcon
                name={
                  isSuccess ? 'check-circle-outline' : 'alert-circle-outline'
                }
                size={20}
                color={isSuccess ? colors.primary : colors.error}
              />

              <Text style={[styles.message, isSuccess && styles.successText]}>
                {error}
              </Text>
            </View>
          ) : null}

          <Pressable
            style={({ pressed }) => [
              styles.button,
              pressed && styles.buttonPressed,
              loading && styles.buttonDisabled,
            ]}
            onPress={handleRegister}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color={colors.white} />
            ) : (
              <>
                <AppIcon
                  name="account-plus-outline"
                  size={21}
                  color={colors.white}
                />

                <Text style={styles.buttonText}>Daftar</Text>
              </>
            )}
          </Pressable>

          <View style={styles.loginContainer}>
            <Text style={styles.loginText}>Sudah punya akun?</Text>

            <Pressable
              onPress={() => navigation.navigate('Login')}
              disabled={loading}
            >
              <Text style={styles.loginLink}>Masuk sekarang</Text>
            </Pressable>
          </View>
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
    justifyContent: 'center',
    paddingBottom: spacing.lg,
  },
  form: {
    width: '100%',
    alignSelf: 'center',
  },
  hero: {
    alignItems: 'center',
  },
  heroImage: {
    width: 150,
    height: 115,
  },
  brand: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  brandName: {
    fontSize: typography.heading,
    fontWeight: '700',
    color: colors.text,
  },
  tagline: {
    marginTop: spacing.xs,
    fontSize: typography.bodySmall,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  formHeader: {
    marginBottom: spacing.lg,
  },
  title: {
    fontSize: typography.title,
    fontWeight: '700',
    color: colors.text,
  },
  subtitle: {
    marginTop: spacing.xs,
    fontSize: typography.bodySmall,
    lineHeight: 20,
    color: colors.textSecondary,
  },
  field: {
    marginBottom: spacing.md,
  },
  label: {
    marginBottom: spacing.xs,
    fontSize: typography.bodySmall,
    fontWeight: '600',
    color: colors.text,
  },
  inputContainer: {
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  input: {
    flex: 1,
    height: 52,
    marginLeft: spacing.sm,
    paddingHorizontal: spacing.xs,
    color: colors.text,
    fontSize: typography.body,
  },
  messageBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    marginTop: spacing.xs,
    marginBottom: spacing.md,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.error + '10',
  },
  successBox: {
    backgroundColor: colors.primary + '10',
  },
  message: {
    flex: 1,
    fontSize: typography.bodySmall,
    lineHeight: 20,
    color: colors.error,
  },
  successText: {
    color: colors.primary,
  },
  button: {
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    marginTop: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
  },
  buttonPressed: {
    opacity: 0.7,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    fontSize: typography.body,
    fontWeight: '600',
    color: colors.white,
  },
  loginContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.xs,
    marginTop: spacing.xl,
  },
  loginText: {
    fontSize: typography.bodySmall,
    color: colors.textSecondary,
  },
  loginLink: {
    fontSize: typography.bodySmall,
    fontWeight: '700',
    color: colors.primary,
  },
});

export default RegisterScreen;
