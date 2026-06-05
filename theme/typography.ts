import { StyleSheet } from 'react-native'
import { colors } from './colors'

export const typography = StyleSheet.create({
  h1: { fontSize: 28, fontWeight: '700', color: colors.text },
  h2: { fontSize: 22, fontWeight: '700', color: colors.text },
  h3: { fontSize: 18, fontWeight: '600', color: colors.text },
  body: { fontSize: 14, fontWeight: '400', color: colors.text },
  caption: { fontSize: 12, fontWeight: '400', color: colors.subtext },
  label: { fontSize: 13, fontWeight: '600', color: colors.subtext },
})
