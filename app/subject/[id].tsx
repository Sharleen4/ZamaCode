import React, { useEffect, useState } from 'react'
import { View, Text, StyleSheet, Pressable, ScrollView, ActivityIndicator } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { colors, radius, shadow } from '../../theme/colors'
import { useAuthStore } from '../../store/useAuthStore'
import { useSubjectStore } from '../../store/useSubjectStore'
import { DAILY_FREE_MATHS_LIMIT } from '../../firebase/curriculum'
import {
  getDailyFreeQuestions, getQuestionsUsedToday, consumeFreeQuestion, FreeQuestion,
} from '../../firebase/freeQuestions'
import { LockedOverlay } from '../../components/LockedOverlay'

export default function SubjectScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const router = useRouter()
  const profile = useAuthStore((s) => s.profile)
  const planStatus = useAuthStore((s) => s.planStatus)
  const { subjects, setMathsUsed } = useSubjectStore()

  const subject = subjects.find((s) => s.id === id)
  const isPremium = planStatus === 'active'
  const isMaths = id === 'mathematics'
  const isEnglish = id === 'english'

  const [questions, setQuestions] = useState<FreeQuestion[]>([])
  const [used, setUsed] = useState(0)
  const [loading, setLoading] = useState(false)
  const [current, setCurrent] = useState(0)

  // Free-plan: load the daily 5 Maths questions + how many used today.
  useEffect(() => {
    if (isPremium || !isMaths || !profile) return
    setLoading(true)
    Promise.all([
      getDailyFreeQuestions(profile.grade ?? 'Grade 5'),
      getQuestionsUsedToday(profile.uid),
    ])
      .then(([qs, u]) => {
        setQuestions(qs)
        setUsed(u)
        setMathsUsed(u)
        setCurrent(u)
      })
      .finally(() => setLoading(false))
  }, [id, isPremium])

  // Locked subject on free plan (anything but English + Maths).
  const locked = !isPremium && !isEnglish && !isMaths
  if (locked) {
    return (
      <SafeAreaView style={styles.safe}>
        <BackBar title={subject?.name ?? 'Subject'} onBack={() => router.back()} />
        <View style={styles.lockedWrap}>
          <LockedOverlay onSubscribe={() => router.push('/(auth)/activate')} />
        </View>
      </SafeAreaView>
    )
  }

  const reachedLimit = !isPremium && isMaths && used >= DAILY_FREE_MATHS_LIMIT

  async function answerQuestion() {
    if (isPremium) return // unlimited
    const remaining = await consumeFreeQuestion(profile!.uid)
    if (remaining === null) {
      setUsed(DAILY_FREE_MATHS_LIMIT)
      return
    }
    const newUsed = DAILY_FREE_MATHS_LIMIT - remaining
    setUsed(newUsed)
    setMathsUsed(newUsed)
    setCurrent((c) => Math.min(c + 1, questions.length - 1))
  }

  return (
    <SafeAreaView style={styles.safe}>
      <BackBar title={subject?.name ?? 'Subject'} onBack={() => router.back()} />
      <ScrollView contentContainerStyle={styles.content}>
        {!isPremium && isMaths ? (
          <View style={styles.counterPill}>
            <Ionicons name="flash" size={14} color={colors.orange} />
            <Text style={styles.counterText}>
              {used}/{DAILY_FREE_MATHS_LIMIT} free questions used today
            </Text>
          </View>
        ) : null}

        {loading ? (
          <ActivityIndicator color={colors.navy} style={{ marginTop: 40 }} />
        ) : reachedLimit ? (
          <View style={[styles.card, shadow.card]}>
            <Ionicons name="time-outline" size={40} color={colors.orange} />
            <Text style={styles.limitTitle}>You've used your 5 free questions for today</Text>
            <Text style={styles.limitSub}>
              Come back tomorrow for 5 new questions, or subscribe for unlimited practice.
            </Text>
            <Pressable style={styles.cta} onPress={() => router.push('/(auth)/activate')}>
              <Text style={styles.ctaText}>Subscribe for unlimited</Text>
            </Pressable>
          </View>
        ) : isMaths && questions.length > 0 ? (
          <View style={[styles.card, shadow.card]}>
            <Text style={styles.qTopic}>{questions[current]?.topic}</Text>
            <Text style={styles.qText}>{questions[current]?.questionText}</Text>
            {questions[current]?.options.map((opt, i) => (
              <Pressable key={i} style={styles.option} onPress={answerQuestion}>
                <Text style={styles.optionText}>{opt}</Text>
              </Pressable>
            ))}
          </View>
        ) : (
          // English (free, full) or any premium subject — content placeholder.
          <View style={[styles.card, shadow.card]}>
            <Text style={styles.qTopic}>{subject?.name}</Text>
            <Text style={styles.limitSub}>
              {isPremium
                ? 'Full notes, unlimited questions, quizzes and exam tips are available.'
                : 'Full English content for your grade is available on the free plan.'}
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  )
}

function BackBar({ title, onBack }: { title: string; onBack: () => void }) {
  return (
    <View style={styles.backBar}>
      <Pressable onPress={onBack} style={styles.backBtn}>
        <Ionicons name="chevron-back" size={24} color={colors.text} />
      </Pressable>
      <Text style={styles.backTitle}>{title}</Text>
      <View style={{ width: 40 }} />
    </View>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  backBar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 12,
  },
  backBtn: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: colors.white,
    alignItems: 'center', justifyContent: 'center',
  },
  backTitle: { fontSize: 18, fontWeight: '700', color: colors.text },
  content: { padding: 20 },
  lockedWrap: { flex: 1, justifyContent: 'center', padding: 24 },
  counterPill: {
    flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start',
    backgroundColor: colors.white, paddingHorizontal: 12, paddingVertical: 8,
    borderRadius: radius.pill, marginBottom: 16,
  },
  counterText: { fontSize: 12, color: colors.text, fontWeight: '600' },
  card: { backgroundColor: colors.white, borderRadius: radius.card, padding: 20, alignItems: 'center' },
  qTopic: { fontSize: 13, color: colors.subtext, fontWeight: '600', marginBottom: 8, alignSelf: 'flex-start' },
  qText: { fontSize: 18, fontWeight: '700', color: colors.text, marginBottom: 20, alignSelf: 'flex-start' },
  option: {
    width: '100%', backgroundColor: colors.bg, borderRadius: radius.md,
    padding: 16, marginBottom: 10,
  },
  optionText: { fontSize: 15, color: colors.text },
  limitTitle: { fontSize: 18, fontWeight: '700', color: colors.text, textAlign: 'center', marginTop: 12 },
  limitSub: { fontSize: 14, color: colors.subtext, textAlign: 'center', marginTop: 8, lineHeight: 21 },
  cta: {
    backgroundColor: colors.orange, paddingHorizontal: 28, paddingVertical: 14,
    borderRadius: radius.pill, marginTop: 20,
  },
  ctaText: { color: colors.white, fontWeight: '700' },
})
