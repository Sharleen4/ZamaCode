import React from 'react'
import { View, Text, StyleSheet, Pressable } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { colors, radius } from '../theme/colors'

interface Props {
  // compact = small lock badge for cards; full = message + CTA for screens
  compact?: boolean
  onSubscribe?: () => void
}

const MESSAGE =
  'Subscribe to unlock full revision, quizzes, progress reports, and all subjects.'

export function LockedOverlay({ compact, onSubscribe }: Props) {
  if (compact) {
    return (
      <View style={styles.compactFill}>
        <View style={styles.lockBadge}>
          <Ionicons name="lock-closed" size={18} color={colors.white} />
        </View>
      </View>
    )
  }

  return (
    <View style={styles.full}>
      <View style={styles.lockBadgeLarge}>
        <Ionicons name="lock-closed" size={28} color={colors.white} />
      </View>
      <Text style={styles.message}>{MESSAGE}</Text>
      <Pressable style={styles.cta} onPress={onSubscribe}>
        <Text style={styles.ctaText}>Subscribe Now</Text>
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  compactFill: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(13,27,42,0.45)',
    borderRadius: radius.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lockBadge: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.35)',
    alignItems: 'center', justifyContent: 'center',
  },
  full: {
    alignItems: 'center',
    padding: 24,
    backgroundColor: colors.white,
    borderRadius: radius.card,
  },
  lockBadgeLarge: {
    width: 64, height: 64, borderRadius: 32,
    backgroundColor: colors.navy,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 16,
  },
  message: {
    textAlign: 'center', color: colors.text, fontSize: 15,
    lineHeight: 22, marginBottom: 20,
  },
  cta: {
    backgroundColor: colors.orange,
    paddingHorizontal: 32, paddingVertical: 14,
    borderRadius: radius.pill,
  },
  ctaText: { color: colors.white, fontWeight: '700', fontSize: 15 },
})
