import { getBalance } from '@/api/billing'
import { useAuthStore } from '@/stores/auth'
import { useQuery } from '@tanstack/vue-query'
import { storeToRefs } from 'pinia'
import { computed } from 'vue'

export function useBalance() {
  const auth = useAuthStore()
  const { authStatus } = storeToRefs(auth)

  const { data, error, refetch } = useQuery({
    queryKey: ['balance'],
    queryFn: getBalance,
    enabled: computed(() => authStatus.value.is_logged_in),
    staleTime: 30000,
    gcTime: 5 * 60 * 1000,
    refetchOnWindowFocus: true,
    refetchOnMount: true,
  })

  return {
    balance: computed(() => data.value?.balance || '0.00'),
    error,
    refreshBalance: refetch,
  }
}
