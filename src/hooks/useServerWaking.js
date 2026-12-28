import { useSyncExternalStore } from 'react'
import { hasSlowRequest, subscribeSlowRequests } from '@/utils/slowRequests'

/**
 * `true` enquanto alguma chamada à API está demorando além do limite, o que
 * costuma significar que o servidor estava "dormindo" e está acordando.
 */
export function useServerWaking() {
  return useSyncExternalStore(subscribeSlowRequests, hasSlowRequest)
}