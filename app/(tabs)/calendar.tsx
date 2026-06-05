import React, { useState } from 'react'
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import { Header } from '../../components/Header'
import { ExamItem } from '../../components/ExamItem'
import { colors, radius } from '../../theme/colors'
import { useAuthStore } from '../../store/useAuthStore'

const WEEKDAYS = ['Mon', 'Tue', 'Today', 'Thu', 'Fri', 'Sat', 'Sun']
const TODAY = 1
// Days that have events: day -> count badge
const EVENTS: Record<number, number> = { 7: 2, 17: 2, 29: 0 }

const EXAMS = [
  { day: '17', month: 'May', title: 'Math Test', instructor: 'Dr. Anna Lesli', color: colors.orange },
  { day: '17', month: 'May', title: 'History Test', instructor: 'Dr. Kate Adams', color: colors.red },
]

export default function CalendarScreen() {
  const profile = useAuthStore((s) => s.profile)
  const [selected, setSelected] = useState(29)

  // Build a simple month grid (31 days, starting layout to match mockup).
  const days = Array.from({ length: 31 }, (_, i) => i + 1)

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Header name={profile?.name ?? 'Anna Lane!'} hasNotification />

        {/* Month nav */}
        <View style={styles.monthRow}>
          <Pressable><Ionicons name="chevron-back" size={20} color={colors.text} /></Pressable>
          <Text style={styles.month}>May</Text>
          <Pressable><Ionicons name="chevron-forward" size={20} color={colors.text} /></Pressable>
        </View>

        {/* Weekday header */}
        <View style={styles.weekRow}>
          {WEEKDAYS.map((w) => (
            <Text key={w} style={[styles.weekday, w === 'Today' && styles.weekdayToday]}>
              {w}
            </Text>
          ))}
        </View>

        {/* Day grid */}
        <View style={styles.grid}>
          {days.map((d) => {
            const isToday = d === TODAY
            const isSelected = d === selected
            const eventCount = EVENTS[d]
            const hasEvent = eventCount !== undefined
            return (
              <Pressable
                key={d}
                style={styles.dayCell}
                onPress={() => setSelected(d)}
              >
                <View
                  style={[
                    styles.dayInner,
                    isToday && styles.dayToday,
                    isSelected && styles.daySelected,
                    hasEvent && !isToday && !isSelected && styles.dayEvent,
                  ]}
                >
                  <Text
                    style={[
                      styles.dayText,
                      (isToday || isSelected) && styles.dayTextActive,
                    ]}
                  >
                    {d}
                  </Text>
                </View>
                {eventCount ? (
                  <View style={styles.eventBadge}>
                    <Text style={styles.eventBadgeText}>+{eventCount}</Text>
                  </View>
                ) : null}
              </Pressable>
            )
          })}
        </View>

        {/* Upcoming exams */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Upcoming exams</Text>
          <Text style={styles.seeAll}>See all</Text>
        </View>
        {EXAMS.map((e, i) => (
          <ExamItem key={i} {...e} />
        ))}
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 20, paddingBottom: 110 },
  monthRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 24, marginBottom: 16,
  },
  month: { fontSize: 18, fontWeight: '700', color: colors.text },
  weekRow: { flexDirection: 'row', marginBottom: 8 },
  weekday: { flex: 1, textAlign: 'center', fontSize: 12, color: colors.subtext },
  weekdayToday: { color: colors.orange, fontWeight: '700' },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  dayCell: { width: `${100 / 7}%`, alignItems: 'center', paddingVertical: 4 },
  dayInner: {
    width: 38, height: 38, borderRadius: 19,
    alignItems: 'center', justifyContent: 'center',
  },
  dayToday: { backgroundColor: colors.orange },
  daySelected: { backgroundColor: colors.navy },
  dayEvent: { backgroundColor: 'rgba(0,53,128,0.12)' },
  dayText: { fontSize: 14, color: colors.text },
  dayTextActive: { color: colors.white, fontWeight: '700' },
  eventBadge: {
    position: 'absolute', top: 0, right: 14,
    backgroundColor: colors.red, borderRadius: 8,
    paddingHorizontal: 4, minWidth: 16, alignItems: 'center',
  },
  eventBadgeText: { color: colors.white, fontSize: 9, fontWeight: '700' },
  sectionHeader: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginTop: 24, marginBottom: 12,
  },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: colors.text },
  seeAll: { fontSize: 13, color: colors.navy, fontWeight: '600' },
})
