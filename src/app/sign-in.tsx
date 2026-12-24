import { useEffect, useState } from 'react';
import { useRouter } from 'expo-router';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { NavButton } from '@/components/nav-button';
import { LabeledTextInput } from '@/components/labeled-text-input';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useSession } from '@/hooks/use-session';
import { useTheme } from '@/hooks/use-theme';
import { signInWithEmailPassword } from '@/utils/auth';

type Status = 'idle' | 'submitting';

export default function SignInScreen() {
  const insets = useSafeAreaInsets();
  const theme = useTheme();
  const router = useRouter();
  const { session, isAdmin, isCheckingAdmin, signOut } = useSession();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  // Navigate once the admin check lands in context, not when the sign-in call
  // resolves — until then the Stack.Protected guard still blocks
  // admin-vehicles. A valid account that isn't in public.admins is signed
  // straight back out.
  useEffect(() => {
    if (!session || isCheckingAdmin) {
      return;
    }
    if (isAdmin) {
      router.replace('/admin-vehicles');
    } else {
      signOut().then(() => setErrorMessage('This account doesn’t have admin access.'));
    }
  }, [session, isAdmin, isCheckingAdmin, router, signOut]);

  const onSubmit = async () => {
    setStatus('submitting');
    setErrorMessage(null);
    const outcome = await signInWithEmailPassword(email.trim(), password);
    setStatus('idle');
    if (outcome.status === 'not-configured') {
      setErrorMessage('Sign-in isn’t set up for this app yet.');
    } else if (outcome.status === 'error') {
      setErrorMessage(outcome.message);
    }
  };

  const canSubmit = Boolean(email.trim() && password);
  const isSubmitting = status === 'submitting';
  const submit = () => {
    if (canSubmit && !isSubmitting) {
      onSubmit();
    }
  };

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        style={[styles.flex, { backgroundColor: theme.background }]}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.contentContainer,
          { paddingTop: insets.top + Spacing.three, paddingBottom: insets.bottom + Spacing.five },
        ]}>
        <View style={styles.column}>
          <NavButton label="← Back to calculator" href="/" />

          <ThemedView type="surface" style={[styles.card, { borderColor: theme.border }]}>
            <View style={styles.header}>
              <View style={[styles.badge, { backgroundColor: theme.accentBackground }]}>
                <ThemedText type="smallBold" themeColor="accent">
                  ADMIN
                </ThemedText>
              </View>
              <ThemedText type="title" style={styles.title}>
                Sign in
              </ThemedText>
              <ThemedText type="small" themeColor="textSecondary" style={styles.subtitle}>
                Manage vehicle calibration records. The calculator and history don’t need an account.
              </ThemedText>
            </View>

            <View style={styles.fields}>
              <LabeledTextInput
                label="Email"
                value={email}
                onChangeText={setEmail}
                placeholder="you@company.com"
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                textContentType="username"
                returnKeyType="next"
              />
              <LabeledTextInput
                label="Password"
                value={password}
                onChangeText={setPassword}
                autoCapitalize="none"
                secureTextEntry={!isPasswordVisible}
                autoComplete="current-password"
                textContentType="password"
                returnKeyType="go"
                onSubmitEditing={submit}
                accessory={
                  <Pressable
                    onPress={() => setIsPasswordVisible((visible) => !visible)}
                    hitSlop={Spacing.two}
                    accessibilityRole="button"
                    accessibilityLabel={isPasswordVisible ? 'Hide password' : 'Show password'}>
                    <ThemedText type="smallBold" themeColor="accent">
                      {isPasswordVisible ? 'Hide' : 'Show'}
                    </ThemedText>
                  </Pressable>
                }
              />
            </View>

            {errorMessage ? (
              <View style={[styles.errorBanner, { backgroundColor: theme.negativeBackground }]}>
                <ThemedText type="small" themeColor="negative">
                  {errorMessage}
                </ThemedText>
              </View>
            ) : null}

            <Pressable
              onPress={submit}
              disabled={isSubmitting || !canSubmit}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.button,
                { backgroundColor: theme.accent },
                !canSubmit && styles.buttonDisabled,
                (pressed || isSubmitting) && styles.buttonPressed,
              ]}>
              {isSubmitting ? <ActivityIndicator color="#FFFFFF" size="small" /> : null}
              <ThemedText type="smallBold" style={styles.buttonText}>
                {isSubmitting ? 'Signing in…' : 'Sign in'}
              </ThemedText>
            </Pressable>
          </ThemedView>

          <ThemedText type="small" themeColor="textSecondary" style={styles.footnote}>
            Admin accounts are set up by your administrator.
          </ThemedText>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  // Centres the form on wide screens and lifts it off the top on phones.
  contentContainer: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.three,
  },
  column: {
    width: '100%',
    maxWidth: 420,
    gap: Spacing.three,
  },
  card: {
    borderWidth: 1,
    borderRadius: Spacing.three,
    padding: Spacing.four,
    gap: Spacing.four,
    boxShadow: '0 8px 24px rgba(16, 24, 40, 0.08)',
  },
  header: {
    gap: Spacing.two,
    alignItems: 'flex-start',
  },
  badge: {
    borderRadius: Spacing.five,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.half,
  },
  title: {
    fontSize: 28,
    lineHeight: 34,
  },
  subtitle: {
    lineHeight: 20,
  },
  fields: {
    gap: Spacing.three,
  },
  errorBanner: {
    borderRadius: Spacing.two,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  button: {
    flexDirection: 'row',
    gap: Spacing.two,
    borderRadius: Spacing.two,
    paddingVertical: Spacing.three,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonDisabled: {
    opacity: 0.45,
  },
  buttonPressed: {
    opacity: 0.7,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
  },
  footnote: {
    textAlign: 'center',
  },
});
