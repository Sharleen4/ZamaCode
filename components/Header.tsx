import React from 'react'
import { View, Text, StyleSheet, Pressable } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { colors } from '../theme/colors'

interface Props {
  name: string
  greeting?: string
  hasNotification?: boolean
}

export function Header({ name, greeting = 'Good morning,', hasNotification }: Props) {
  return (
    <View style={styles.row}>
      <View>
        <Text style={styles.greeting}>{greeting}</Text>
        <Text style={styles.name}>{name}</Text>
      </View>
      <View style={styles.icons}>
        <Pressable style={styles.iconBtn}>
          <Ionicons name="notifications-outline" size={22} color={colors.text} />
          {hasNotification ? <View style={styles.dot} /> : null}
        </Pressable>
        <Pressable style={styles.iconBtn}>
          <Ionicons name="search-outline" size={22} color={colors.text} />
        </Pressable>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  greeting: { fontSize: 15, color: colors.subtext },
  name: { fontSize: 26, fontWeight: '700', color: colors.text },
  icons: { flexDirection: 'row', gap: 10 },
  iconBtn: {
    width: 42, height: 42, borderRadius: 21,
    backgroundColor: colors.white,
    alignItems: 'center', justifyContent: 'center',
  },
  dot: {
    position: 'absolute', top: 10, right: 11,
    width: 8, height: 8, borderRadius: 4,
    backgroundColor: colors.red,
  },
})
