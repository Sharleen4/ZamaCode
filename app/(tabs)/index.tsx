import React, { useEffect } from 'react'
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useRouter } from 'expo-router'
import { Header } from '../../components/Header'
import { SubjectCard } from '../../components/SubjectCard'
import { colors, radius } from '../../theme/colors'
import { useAuthStore } from '../../store/useAuthStore'
import { useSubjectStore, isSubjectLocked } from '../../store/useSubjectStore'
import { DAILY_FREE_MATHS_LIMIT } from '../../firebase/curriculum'

const TABS = ['Forum', 'Add. classes', 'Lessons']

export default function HomeScreen() {
  const router = useRouter()
  const profile = useAuthStore((s) => s.profile)
  const planStatus = useAuthStore((s) => s.planStatus)
  const { subjects, mathsUsedToday, loadForGrade } = useSubjectStore()

  useEffect(() => {
    loadForGrade(profile?.grade ?? 'Grade 5')
  }, [profile?.grade])

  const name = profile?.name ?? 'Anna Lane!'
  const featured = subjects.slice(0, 4)

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Header name={name} hasNotification />

        {/* Forum / Add. classes / Lessons pills */}
        <View style={styles.tabRow}>
          {TABS.map((t, i) => (
            <Pressable
              key={t}
              style={[styles.tab, i === TABS.length - 1 && styles.tabActive]}
            >
              <Text style={[styles.tabText, i === TABS.length - 1 && styles.tabTextActive]}>
                {t}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Subject grid */}
        <View style={styles.grid}>
          {featured.map((subject, i) => {
            const locked = isSubjectLocked(subject)
            const isMaths = subject.id === 'mathematics'
            const badge =
              !locked && isMaths && planStatus === 'free'
                ? `${mathsUsedToday}/${DAILY_FREE_MATHS_LIMIT} today`
                : undefined
            return (
              <View key={subject.id} style={styles.cell}>
                <SubjectCard
                  title={subject.name}
                  icon={subject.icon}
                  color={colors.cards[i % colors.cards.length]}
                  subtitle={locked ? undefined : 'Tap to start'}
                  locked={locked}
                  badge={badge}
                  onPress={() =>
                    router.push(locked ? '/subjects' : `/subject/${subject.id}`)
                  }
                />
              </View>
            )
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 20, paddingBottom: 110 },
  tabRow: { flexDirection: 'row', gap: 10, marginBottom: 20 },
  tab: {
    paddingHorizontal: 18, paddingVertical: 10,
    borderRadius: radius.pill, backgroundColor: colors.white,
  },
  tabActive: { backgroundColor: colors.navy },
  tabText: { color: colors.subtext, fontWeight: '600', fontSize: 13 },
  tabTextActive: { color: colors.white },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 14 },
  cell: { width: '47%', flexGrow: 1 },
})
