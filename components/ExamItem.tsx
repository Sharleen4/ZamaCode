import React from 'react'
import { View, Text, StyleSheet } from 'react-native'
import { colors, radius, shadow } from '../theme/colors'

interface Props {
  day: string        // "17"
  month: string      // "May"
  title: string      // "Math Test"
  instructor: string // "Dr. Anna Lesli"
  color?: string     // date badge color
}

export function ExamItem({ day, month, title, instructor, color = colors.orange }: Props) {
  return (
    <View style={[styles.row, shadow.card]}>
      <View style={[styles.dateBadge, { backgroundColor: color }]}>
        <Text style={styles.day}>{day}</Text>
        <Text style={styles.month}>{month}</Text>
      </View>
      <View style={styles.info}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.instructor}>Instructor · {instructor}</Text>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: radius.card,
    padding: 12,
    marginBottom: 12,
  },
  dateBadge: {
    width: 56, height: 56, borderRadius: 16,
    alignItems: 'center', justifyContent: 'center',
    marginRight: 14,
  },
  day: { color: colors.white, fontSize: 18, fontWeight: '700' },
  month: { color: colors.white, fontSize: 12 },
  info: { flex: 1 },
  title: { fontSize: 16, fontWeight: '700', color: colors.text },
  instructor: { fontSize: 13, color: colors.subtext, marginTop: 2 },
})
