export interface NormalizedChatResponse {
  answer: string;
  usedFallback: boolean;
}

const CHAT_FALLBACK =
  'Maaf, saya belum bisa menyusun jawaban. Silakan coba pertanyaan lain.';

export function normalizeChatResponse(value: unknown): NormalizedChatResponse {
  if (
    typeof value !== 'string' ||
    value.trim().length === 0 ||
    value.length > 4000
  ) {
    return { answer: CHAT_FALLBACK, usedFallback: true };
  }

  return { answer: value.trim(), usedFallback: false };
}
