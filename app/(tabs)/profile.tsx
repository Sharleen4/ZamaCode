import React from 'react'
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import { useRouter } from 'expo-router'
import { colors, radius, shadow } from '../../theme/colors'
import { useAuthStore } from '../../store/useAuthStore'
import { signOut } from '../../firebase/auth'

export default function ProfileScreen() {
  const router = useRouter()
  const { profile, planStatus, expiryDate, reset } = useAuthStore()

  const isPremium = planStatus === 'active'
  const expiryLabel = expiryDate
    ? new Date(expiryDate).toLocaleDateString(undefined, {
        day: 'numeric', month: 'long', year: 'numeric',
      })
    : null

  async function handleSignOut() {
    await signOut()
    reset()
    router.replace('/(auth)/login')
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.heading}>Profile</Text>

        {/* Avatar + name */}
        <View style={styles.profileBlock}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {(profile?.name ?? 'A').charAt(0).toUpperCase()}
            </Text>
          </View>
          <Text style={styles.name}>{profile?.name ?? 'Anna Lane'}</Text>
          <Text style={styles.email}>{profile?.email ?? 'anna@example.com'}</Text>
          {profile?.grade ? <Text style={styles.grade}>{profile.grade}</Text> : null}
        </View>

        {/* Subscription card */}
        <View style={[styles.planCard, shadow.card, { backgroundColor: isPremium ? colors.navy : colors.white }]}>
          <View style={styles.planRow}>
            <Ionicons
              name={isPremium ? 'star' : 'lock-open-outline'}
              size={22}
              color={isPremium ? colors.orange : colors.navy}
            />
            <Text style={[styles.planTitle, isPremium && { color: colors.white }]}>
              {isPremium ? 'Premium Plan' : 'Free Plan'}
            </Text>
          </View>
          {isPremium && expiryLabel ? (
            <Text style={styles.planSub}>Active until {expiryLabel}</Text>
          ) : (
            <Text style={[styles.planSub, { color: colors.subtext }]}>
              English unlocked · 5 Maths questions/day
            </Text>
          )}
        </View>

        {/* Renewal message when expired/free */}
        {!isPremium ? (
          <View style={styles.renewal}>
            <Text style={styles.renewalText}>
              Your subscription has ended. Renew to unlock all subjects, quizzes,
              progress reports, and study plans. Your progress is safely saved.
            </Text>
            <Pressable
              style={styles.cta}
              onPress={() => router.push('/(auth)/activate')}
            >
              <Text style={styles.ctaText}>Renew / Enter Code</Text>
            </Pressable>
          </View>
        ) : null}

        <Pressable style={styles.signOut} onPress={handleSignOut}>
          <Ionicons name="log-out-outline" size={20} color={colors.red} />
          <Text style={styles.signOutText}>Sign out</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 20, paddingBottom: 110 },
  heading: { fontSize: 26, fontWeight: '700', color: colors.text, marginBottom: 20 },
  profileBlock: { alignItems: 'center', marginBottom: 24 },
  avatar: {
    width: 84, height: 84, borderRadius: 42, backgroundColor: colors.navy,
    alignItems: 'center', justifyContent: 'center', marginBottom: 12,
  },
  avatarText: { color: colors.white, fontSize: 32, fontWeight: '700' },
  name: { fontSize: 20, fontWeight: '700', color: colors.text },
  email: { fontSize: 14, color: colors.subtext, marginTop: 2 },
  grade: {
    marginTop: 8, backgroundColor: colors.lime, color: colors.white,
    paddingHorizontal: 12, paddingVertical: 4, borderRadius: radius.pill,
    fontSize: 12, fontWeight: '600', overflow: 'hidden',
  },
  planCard: { borderRadius: radius.card, padding: 20, marginBottom: 16 },
  planRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  planTitle: { fontSize: 18, fontWeight: '700', color: colors.text },
  planSub: { marginTop: 8, color: 'rgba(255,255,255,0.85)', fontSize: 13 },
  renewal: {
    backgroundColor: colors.white, borderRadius: radius.card,
    padding: 20, marginBottom: 16,
  },
  renewalText: { color: colors.text, fontSize: 14, lineHeight: 21, marginBottom: 16 },
  cta: {
    backgroundColor: colors.orange, paddingVertical: 14,
    borderRadius: radius.pill, alignItems: 'center',
  },
  ctaText: { color: colors.white, fontWeight: '700', fontSize: 15 },
  signOut: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, paddingVertical: 14,
  },
  signOutText: { color: colors.red, fontWeight: '600', fontSize: 15 },
})
