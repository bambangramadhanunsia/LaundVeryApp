import { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { colors, radius, spacing, typography } from '../../constants';
import { useResponsive } from '../../utils/responsive';
import { useAuth } from '../../context/AuthContext';
import { logout } from '../../services/auth';
import AppIcon from '../../components/AppIcon';

const ProfileScreen = () => {
  const { profile } = useAuth();
  const { screenPadding, contentMaxWidth } = useResponsive();

  const [loading, setLoading] = useState(false);

  const handleLogout = async () => {
    try {
      setLoading(true);
      await logout();
    } catch (error) {
      console.error('LOGOUT ERROR:', error);
    } finally {
      setLoading(false);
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
            <AppIcon name="account-outline" size={27} color={colors.primary} />
          </View>

          <View style={styles.headerContent}>
            <Text style={styles.eyebrow}>AKUN</Text>

            <Text style={styles.title}>Profil</Text>

            <Text style={styles.subtitle}>Kelola informasi akun kamu</Text>
          </View>
        </View>

        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <AppIcon name="account" size={34} color={colors.white} />
          </View>

          <Text style={styles.name}>{profile?.name || 'Customer'}</Text>

          <View style={styles.roleBadge}>
            <AppIcon
              name="account-check-outline"
              size={14}
              color={colors.primary}
            />

            <Text style={styles.role}>{profile?.role || 'CUSTOMER'}</Text>
          </View>
        </View>

        <View style={styles.infoCard}>
          <View style={styles.cardHeader}>
            <View style={styles.cardHeaderIcon}>
              <AppIcon
                name="card-account-details-outline"
                size={20}
                color={colors.primary}
              />
            </View>

            <Text style={styles.cardTitle}>Informasi Akun</Text>
          </View>

          <View style={styles.infoRow}>
            <View style={styles.infoIcon}>
              <AppIcon
                name="account-outline"
                size={19}
                color={colors.primary}
              />
            </View>

            <View style={styles.infoContent}>
              <Text style={styles.label}>Nama</Text>

              <Text style={styles.value}>{profile?.name || '-'}</Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.infoRow}>
            <View style={styles.infoIcon}>
              <AppIcon name="phone-outline" size={19} color={colors.primary} />
            </View>

            <View style={styles.infoContent}>
              <Text style={styles.label}>Nomor HP</Text>

              <Text style={styles.value}>{profile?.phone || '-'}</Text>
            </View>
          </View>
        </View>

        <View style={styles.logoutSection}>
          <Text style={styles.sectionLabel}>Akun</Text>

          <Pressable
            style={({ pressed }) => [
              styles.logoutButton,
              pressed && styles.logoutButtonPressed,
              loading && styles.logoutButtonDisabled,
            ]}
            onPress={handleLogout}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color={colors.error} />
            ) : (
              <>
                <View style={styles.logoutIcon}>
                  <AppIcon name="logout" size={20} color={colors.error} />
                </View>

                <Text style={styles.logoutText}>Keluar</Text>

                <AppIcon name="chevron-right" size={20} color={colors.error} />
              </>
            )}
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
  profileCard: {
    alignItems: 'center',
    padding: spacing.xxl,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  avatar: {
    width: 76,
    height: 76,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    marginBottom: spacing.md,
  },
  name: {
    fontSize: typography.heading,
    fontWeight: '700',
    color: colors.text,
  },
  roleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    backgroundColor: colors.primary + '12',
  },
  role: {
    fontSize: typography.caption,
    fontWeight: '600',
    color: colors.primary,
  },
  infoCard: {
    marginTop: spacing.lg,
    padding: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  cardHeaderIcon: {
    width: 36,
    height: 36,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary + '12',
    marginRight: spacing.sm,
  },
  cardTitle: {
    fontSize: typography.subheading,
    fontWeight: '700',
    color: colors.text,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  infoIcon: {
    width: 38,
    height: 38,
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
    color: colors.textMuted,
  },
  value: {
    marginTop: spacing.xs,
    fontSize: typography.body,
    fontWeight: '600',
    color: colors.text,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.lg,
  },
  logoutSection: {
    marginTop: spacing.xl,
  },
  sectionLabel: {
    marginBottom: spacing.sm,
    fontSize: typography.caption,
    fontWeight: '600',
    color: colors.textMuted,
  },
  logoutButton: {
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.error + '40',
    backgroundColor: colors.error + '08',
  },
  logoutButtonPressed: {
    opacity: 0.7,
  },
  logoutButtonDisabled: {
    opacity: 0.6,
  },
  logoutIcon: {
    width: 36,
    height: 36,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.error + '12',
    marginRight: spacing.sm,
  },
  logoutText: {
    flex: 1,
    fontSize: typography.body,
    fontWeight: '600',
    color: colors.error,
  },
});

export default ProfileScreen;
