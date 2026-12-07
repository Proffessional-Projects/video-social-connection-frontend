import { REACT_QUERY_KEYS } from '@/api/queryKeys'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { addCard, deleteCard, getCards, setDefaultCard } from './services'
import type { AddCardRequest } from './types'

/**
 * Hook to fetch user's saved cards
 */
export const useCards = () => {
  return useQuery({
    queryKey: [REACT_QUERY_KEYS.STRIPE_CARDS],
    queryFn: getCards
  })
}

/**
 * Hook to add a new card
 */
export const useAddCard = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: AddCardRequest) => addCard(data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [REACT_QUERY_KEYS.STRIPE_CARDS]
      })
    }
  })
}

/**
 * Hook to delete a card
 */
export const useDeleteCard = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (cardId: string) => deleteCard(cardId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [REACT_QUERY_KEYS.STRIPE_CARDS]
      })
    }
  })
}

/**
 * Hook to set a card as default
 */
export const useSetDefaultCard = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (cardId: string) => setDefaultCard(cardId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [REACT_QUERY_KEYS.STRIPE_CARDS]
      })
    }
  })
}
