import { apiClient } from '@/shared/lib/apiClient.ts'
import type { FeedbackRequest } from '@/features/lab/types/feedback-types.ts'

export async function sendFeedback(data: FeedbackRequest): Promise<string> {
  const response = await apiClient.post<string>('lab/feedback', {
    strategy_id: data.id,
    is_useful: data.isUseful,
    feedback_text: data.feedbackText,
  })
  return response.data
}
