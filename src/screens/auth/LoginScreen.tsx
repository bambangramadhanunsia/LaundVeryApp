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
import { login } from '../../services/auth';
import AppIcon from '../../components/AppIcon';

type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

const LoginScreen = ({ navigation }: Props) => {
  const { screenPadding, contentMaxWidth } = useResponsive();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      setError('Email dan password wajib diisi.');
      return;
    }

    try {
      setLoading(true);
      setError('');

      await login(email.trim(), password);
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Login gagal.');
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
            styles.form,
            {
              maxWidth: contentMaxWidth,
            },
          ]}
        >
          <View style={styles.hero}>
            <Image
              source={require('../../assets/images/laundry-rafiki.png')}
              style={styles.heroImage}
              resizeMode="contain"
            />
          </View>

          <View style={styles.brand}>
            <Text style={styles.brandName}>LaundVery</Text>

            <Text style={styles.tagline}>Laundry jadi lebih mudah.</Text>
          </View>

          <View style={styles.formHeader}>
            <Text style={styles.title}>Selamat Datang</Text>

            <Text style={styles.subtitle}>
              Masuk ke akun kamu untuk melanjutkan.
            </Text>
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
                placeholder="Masukkan password"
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
            style={({ pressed }) => [
              styles.button,
              pressed && styles.buttonPressed,
              loading && styles.buttonDisabled,
            ]}
            onPress={handleLogin}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color={colors.white} />
            ) : (
              <>
                <AppIcon name="login" size={21} color={colors.white} />

                <Text style={styles.buttonText}>Masuk</Text>
              </>
            )}
          </Pressable>

          <View style={styles.registerContainer}>
            <Text style={styles.registerText}>Belum punya akun?</Text>

            <Pressable
              onPress={() => navigation.navigate('Register')}
              disabled={loading}
            >
              <Text style={styles.registerLink}>Daftar sekarang</Text>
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
    paddingVertical: spacing.xl,
  },
  form: {
    width: '100%',
    alignSelf: 'center',
  },
  hero: {
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  heroImage: {
    width: 155,
    height: 125,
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
  errorBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    marginTop: spacing.xs,
    marginBottom: spacing.md,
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
  registerContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.xs,
    marginTop: spacing.xl,
  },
  registerText: {
    fontSize: typography.bodySmall,
    color: colors.textSecondary,
  },
  registerLink: {
    fontSize: typography.bodySmall,
    fontWeight: '700',
    color: colors.primary,
  },
});

export default LoginScreen;
