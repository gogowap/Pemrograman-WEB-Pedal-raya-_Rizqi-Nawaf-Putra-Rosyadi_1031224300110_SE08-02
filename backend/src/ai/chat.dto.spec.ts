import 'reflect-metadata';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { ChatDto } from './dto/chat.dto.js';

describe('ChatDto', () => {
  it('rejects empty questions and oversized history', async () => {
    const dto = plainToInstance(ChatDto, {
      question: '   ',
      history: Array.from({ length: 9 }, () => ({
        role: 'user',
        content: 'Pertanyaan lama',
      })),
    });

    const errors = await validate(dto);

    expect(errors.map((error) => error.property)).toContain('question');
    expect(errors.map((error) => error.property)).toContain('history');
  });

  it('accepts a short question with valid conversation history', async () => {
    const dto = plainToInstance(ChatDto, {
      question: 'Halo',
      history: [{ role: 'assistant', content: 'Hai!' }],
    });

    await expect(validate(dto)).resolves.toHaveLength(0);
  });
});
