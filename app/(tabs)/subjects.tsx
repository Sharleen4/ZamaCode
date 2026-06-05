import React, { useEffect } from 'react'
import { View, Text, StyleSheet, ScrollView, TextInput, Pressable } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import { useRouter } from 'expo-router'
import { Header } from '../../components/Header'
import { SubjectCard } from '../../components/SubjectCard'
import { colors, radius, shadow } from '../../theme/colors'
import { useAuthStore } from '../../store/useAuthStore'
import { useSubjectStore, isSubjectLocked } from '../../store/useSubjectStore'

const HOMEWORK = [
  { id: 'music', name: 'Music', icon: 'musical-notes', due: '19 May', color: colors.orange },
  { id: 'math', name: 'Math', icon: 'calculator', due: '29 May', color: colors.navy },
  { id: 'geo', name: 'Geography', icon: 'globe', due: '25 May', color: colors.lime },
]

export default function SubjectsScreen() {
  const router = useRouter()
  const profile = useAuthStore((s) => s.profile)
  const { subjects, loadForGrade } = useSubjectStore()

  useEffect(() => {
    loadForGrade(profile?.grade ?? 'Grade 5')
  }, [profile?.grade])

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Header name={profile?.name ?? 'Anna Lane!'} hasNotification />

        {/* Search + filter */}
        <View style={styles.searchRow}>
          <View style={styles.search}>
            <Ionicons name="search-outline" size={18} color={colors.subtext} />
            <TextInput
              placeholder="Search"
              placeholderTextColor={colors.subtext}
              style={styles.searchInput}
            />
          </View>
          <Pressable style={styles.filterBtn}>
            <Ionicons name="options-outline" size={20} color={colors.white} />
          </Pressable>
        </View>

        {/* Subjects */}
        <SectionHeader title="Subjects" />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.hScroll}>
          {subjects.map((subject, i) => (
            <View key={subject.id} style={styles.hCard}>
              <SubjectCard
                title={subject.name}
                icon={subject.icon}
                color={colors.cards[i % colors.cards.length]}
                subtitle="10 Quizzes"
                locked={isSubjectLocked(subject)}
                onPress={() => router.push(`/subject/${subject.id}`)}
              />
            </View>
          ))}
        </ScrollView>

        {/* Homework */}
        <SectionHeader title="Homework" />
        <View style={styles.homeworkRow}>
          {HOMEWORK.map((h) => (
            <View key={h.id} style={[styles.hwCard, shadow.card]}>
              <View style={[styles.hwIcon, { backgroundColor: h.color }]}>
                <Ionicons name={h.icon as any} size={18} color={colors.white} />
              </View>
              <Text style={styles.hwName}>{h.name}</Text>
              <Text style={styles.hwDue}>{h.due}</Text>
            </View>
          ))}
        </View>

        {/* Tests */}
        <SectionHeader title="Tests" />
        <Pressable style={[styles.testRow, shadow.card]}>
          <View style={[styles.hwIcon, { backgroundColor: colors.red }]}>
            <Ionicons name="calculator" size={18} color={colors.white} />
          </View>
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={styles.hwName}>Math Test April</Text>
            <Text style={styles.hwDue}>Math · 12 Quizzes</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={colors.subtext} />
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  )
}

function SectionHeader({ title }: { title: string }) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <Text style={styles.seeAll}>See all</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 20, paddingBottom: 110 },
  searchRow: { flexDirection: 'row', gap: 10, marginBottom: 8 },
  search: {
    flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: colors.white, borderRadius: radius.pill,
    paddingHorizontal: 16, height: 48,
  },
  searchInput: { flex: 1, color: colors.text },
  filterBtn: {
    width: 48, height: 48, borderRadius: radius.md,
    backgroundColor: colors.navy, alignItems: 'center', justifyContent: 'center',
  },
  sectionHeader: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginTop: 24, marginBottom: 12,
  },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: colors.text },
  seeAll: { fontSize: 13, color: colors.navy, fontWeight: '600' },
  hScroll: { marginHorizontal: -4 },
  hCard: { width: 150, height: 170, marginHorizontal: 4 },
  homeworkRow: { flexDirection: 'row', gap: 12 },
  hwCard: {
    flex: 1, backgroundColor: colors.white, borderRadius: radius.card,
    padding: 14, alignItems: 'flex-start',
  },
  hwIcon: {
    width: 36, height: 36, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center', marginBottom: 10,
  },
  hwName: { fontSize: 14, fontWeight: '700', color: colors.text },
  hwDue: { fontSize: 12, color: colors.subtext, marginTop: 2 },
  testRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: colors.white, borderRadius: radius.card, padding: 14,
  },
})
