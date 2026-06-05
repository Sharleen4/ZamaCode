import React, { useState } from 'react'
import {
  View, Text, StyleSheet, TextInput, Pressable, ActivityIndicator, KeyboardAvoidingView, Platform,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useRouter } from 'expo-router'
import { colors, radius } from '../../theme/colors'
import { signIn, Role } from '../../firebase/auth'
import { useAuthStore } from '../../store/useAuthStore'
import { checkSubscriptionStatus } from '../../firebase/subscriptions'

export default function LoginScreen() {
  const router = useRouter()
  const setProfile = useAuthStore((s) => s.setProfile)
  const setPlan = useAuthStore((s) => s.setPlan)

  const [role, setRole] = useState<Role>('parent')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleLogin() {
    setError(null)
    setLoading(true)
    try {
      const profile = await signIn(email.trim(), password)
      setProfile(profile)
      const ownerId = profile.role === 'parent' ? profile.uid : profile.parentId ?? profile.uid
      const status = await checkSubscriptionStatus(ownerId)
      setPlan(status)
      router.replace('/(tabs)')
    } catch (e: any) {
      setError(e?.message ?? 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.container}
      >
        <View style={styles.brand}>
          <Text style={styles.logo}>ZamaCode</Text>
          <Text style={styles.tagline}>Heritage-Based learning, anywhere.</Text>
        </View>

        {/* Role selector */}
        <View style={styles.roleRow}>
          {(['parent', 'learner'] as Role[]).map((r) => (
            <Pressable
              key={r}
              style={[styles.roleBtn, role === r && styles.roleActive]}
              onPress={() => setRole(r)}
            >
              <Text style={[styles.roleText, role === r && styles.roleTextActive]}>
                {r === 'parent' ? 'Parent' : 'Learner'}
              </Text>
            </Pressable>
          ))}
        </View>

        <TextInput
          placeholder="Email"
          placeholderTextColor={colors.subtext}
          autoCapitalize="none"
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
          style={styles.input}
        />
        <TextInput
          placeholder="Password"
          placeholderTextColor={colors.subtext}
          secureTextEntry
          value={password}
          onChangeText={setPassword}
          style={styles.input}
        />

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Pressable style={styles.primary} onPress={handleLogin} disabled={loading}>
          {loading ? (
            <ActivityIndicator color={colors.white} />
          ) : (
            <Text style={styles.primaryText}>Log in</Text>
          )}
        </Pressable>

        <Pressable onPress={() => router.push('/(auth)/activate')}>
          <Text style={styles.link}>Have an activation code? Enter it here</Text>
        </Pressable>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  container: { flex: 1, padding: 24, justifyContent: 'center' },
  brand: { alignItems: 'center', marginBottom: 40 },
  logo: { fontSize: 34, fontWeight: '800', color: colors.navy },
  tagline: { fontSize: 14, color: colors.subtext, marginTop: 6 },
  roleRow: {
    flexDirection: 'row', backgroundColor: colors.white,
    borderRadius: radius.pill, padding: 4, marginBottom: 20,
  },
  roleBtn: { flex: 1, paddingVertical: 12, borderRadius: radius.pill, alignItems: 'center' },
  roleActive: { backgroundColor: colors.navy },
  roleText: { color: colors.subtext, fontWeight: '600' },
  roleTextActive: { color: colors.white },
  input: {
    backgroundColor: colors.white, borderRadius: radius.md,
    paddingHorizontal: 16, height: 52, marginBottom: 14, color: colors.text,
  },
  error: { color: colors.red, marginBottom: 12, fontSize: 13 },
  primary: {
    backgroundColor: colors.orange, height: 52, borderRadius: radius.pill,
    alignItems: 'center', justifyContent: 'center', marginTop: 6,
  },
  primaryText: { color: colors.white, fontWeight: '700', fontSize: 16 },
  link: { color: colors.navy, textAlign: 'center', marginTop: 20, fontWeight: '600' },
})
