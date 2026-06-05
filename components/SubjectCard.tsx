import React from 'react'
import { View, Text, StyleSheet, Pressable, ViewStyle } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { colors, radius, shadow } from '../theme/colors'
import { LockedOverlay } from './LockedOverlay'

interface Props {
  title: string
  icon: string
  color: string
  subtitle?: string          // e.g. teacher name or "10 Quizzes"
  locked?: boolean
  badge?: string             // e.g. "3/5 today"
  onPress?: () => void
  style?: ViewStyle
}

export function SubjectCard({
  title, icon, color, subtitle, locked, badge, onPress, style,
}: Props) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.card, { backgroundColor: color }, shadow.card, style]}
    >
      <View style={styles.topRow}>
        <View style={styles.iconCircle}>
          <Ionicons name={icon as any} size={22} color={colors.white} />
        </View>
        <Ionicons name="bookmark-outline" size={18} color="rgba(255,255,255,0.7)" />
      </View>

      <View style={styles.bottom}>
        <Text style={styles.title} numberOfLines={2}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>

      {badge ? (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{badge}</Text>
        </View>
      ) : null}

      {locked ? <LockedOverlay compact /> : null}
    </Pressable>
  )
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minHeight: 150,
    borderRadius: radius.card,
    padding: 16,
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  iconCircle: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center', justifyContent: 'center',
  },
  bottom: { marginTop: 12 },
  title: { color: colors.white, fontSize: 18, fontWeight: '700' },
  subtitle: { color: 'rgba(255,255,255,0.85)', fontSize: 12, marginTop: 4 },
  badge: {
    position: 'absolute', top: 14, right: 40,
    backgroundColor: 'rgba(0,0,0,0.25)',
    paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10,
  },
  badgeText: { color: colors.white, fontSize: 11, fontWeight: '600' },
})
