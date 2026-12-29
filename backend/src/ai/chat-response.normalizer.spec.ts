import { normalizeChatResponse } from './chat-response.normalizer.js';

describe('normalizeChatResponse', () => {
  it('trims a non-empty assistant response', () => {
    expect(normalizeChatResponse('  Jawaban singkat.  ')).toEqual({
      answer: 'Jawaban singkat.',
      usedFallback: false,
    });
  });

  it.each([null, 42, '', '  ', 'x'.repeat(4001)])(
    'replaces invalid assistant output with a safe fallback',
    (value) => {
      const result = normalizeChatResponse(value);

      expect(result.usedFallback).toBe(true);
      expect(result.answer).toContain('Maaf');
    },
  );
});
