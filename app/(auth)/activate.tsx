import React, { useState } from 'react'
import {
  View, Text, StyleSheet, TextInput, Pressable, ActivityIndicator,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import { useRouter } from 'expo-router'
import * as Application from 'expo-application'
import { colors, radius } from '../../theme/colors'
import { activateCode } from '../../firebase/subscriptions'
import { useAuthStore } from '../../store/useAuthStore'

const REASONS: Record<string, string> = {
  invalid_code: 'That code was not found. Check it and try again.',
  already_used: 'This code is already linked to another device.',
  expired_code: 'This code has expired.',
}

// Stable per-install device id (falls back to a random id on web).
function getDeviceId(): string {
  return (
    Application.getAndroidId?.() ||
    Application.applicationId ||
    'web-' + Math.random().toString(36).slice(2)
  )
}

export default function ActivateScreen() {
  const router = useRouter()
  const profile = useAuthStore((s) => s.profile)
  const setPlan = useAuthStore((s) => s.setPlan)

  const [code, setCode] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleActivate() {
    setError(null)
    if (!profile) {
      setError('Please log in first.')
      return
    }
    setLoading(true)
    try {
      const ownerId = profile.role === 'parent' ? profile.uid : profile.parentId ?? profile.uid
      const res = await activateCode(code.trim().toUpperCase(), ownerId, getDeviceId())
      if (res.ok) {
        setPlan('active', res.expiryDate.toISOString())
        router.replace('/(tabs)')
      } else {
        setError(REASONS[res.reason] ?? 'Activation failed.')
      }
    } catch (e: any) {
      setError(e?.message ?? 'Activation failed.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <Pressable style={styles.back} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={24} color={colors.text} />
        </Pressable>

        <View style={styles.iconCircle}>
          <Ionicons name="key" size={32} color={colors.white} />
        </View>

        <Text style={styles.title}>Enter activation code</Text>
        <Text style={styles.subtitle}>
          Unlock all subjects, quizzes, progress reports, and study plans.
        </Text>

        <TextInput
          placeholder="ZAMA-XXXX-XXXX"
          placeholderTextColor={colors.subtext}
          autoCapitalize="characters"
          value={code}
          onChangeText={setCode}
          style={styles.input}
        />

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Pressable style={styles.primary} onPress={handleActivate} disabled={loading}>
          {loading ? (
            <ActivityIndicator color={colors.white} />
          ) : (
            <Text style={styles.primaryText}>Activate</Text>
          )}
        </Pressable>
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  container: { flex: 1, padding: 24, justifyContent: 'center' },
  back: { position: 'absolute', top: 16, left: 16 },
  iconCircle: {
    width: 72, height: 72, borderRadius: 36, backgroundColor: colors.navy,
    alignItems: 'center', justifyContent: 'center', alignSelf: 'center', marginBottom: 24,
  },
  title: { fontSize: 24, fontWeight: '700', color: colors.text, textAlign: 'center' },
  subtitle: {
    fontSize: 14, color: colors.subtext, textAlign: 'center',
    marginTop: 8, marginBottom: 28, lineHeight: 20,
  },
  input: {
    backgroundColor: colors.white, borderRadius: radius.md, height: 56,
    paddingHorizontal: 16, fontSize: 18, letterSpacing: 2,
    textAlign: 'center', color: colors.text, marginBottom: 16,
  },
  error: { color: colors.red, marginBottom: 12, fontSize: 13, textAlign: 'center' },
  primary: {
    backgroundColor: colors.orange, height: 52, borderRadius: radius.pill,
    alignItems: 'center', justifyContent: 'center',
  },
  primaryText: { color: colors.white, fontWeight: '700', fontSize: 16 },
})
