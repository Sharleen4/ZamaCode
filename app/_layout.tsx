import { Stack, useRouter, useSegments } from 'expo-router'
import { useEffect, useState } from 'react'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import 'react-native-reanimated'

import { useAuthStore } from '../store/useAuthStore'

export {
  // Catch any errors thrown by the Layout component.
  ErrorBoundary,
} from 'expo-router'

export const unstable_settings = {
  initialRouteName: '(auth)',
}

export default function RootLayout() {
  const hydrate = useAuthStore((s) => s.hydrate)
  const hydrated = useAuthStore((s) => s.hydrated)
  const profile = useAuthStore((s) => s.profile)
  const segments = useSegments()
  const router = useRouter()
  const [ready, setReady] = useState(false)

  // Load cached plan/expiry on first launch, then re-check expiry on the device clock.
  useEffect(() => {
    hydrate().finally(() => setReady(true))
  }, [])

  // Redirect between auth and app based on login state.
  useEffect(() => {
    if (!ready || !hydrated) return
    const inAuth = segments[0] === '(auth)'
    if (!profile && !inAuth) {
      router.replace('/(auth)/login')
    } else if (profile && inAuth) {
      router.replace('/(tabs)')
    }
  }, [ready, hydrated, profile, segments])

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(auth)" />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="subject/[id]" options={{ presentation: 'card' }} />
          <Stack.Screen name="modal" options={{ presentation: 'modal' }} />
        </Stack>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  )
}
