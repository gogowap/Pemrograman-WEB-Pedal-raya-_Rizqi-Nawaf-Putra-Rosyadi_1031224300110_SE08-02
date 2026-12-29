import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
  ValidateNested,
} from 'class-validator';

export class ChatMessageDto {
  @IsIn(['user', 'assistant'], {
    message: 'Peran pesan hanya boleh user atau assistant',
  })
  role: 'user' | 'assistant';

  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString({ message: 'Isi pesan harus berupa teks' })
  @IsNotEmpty({ message: 'Isi pesan wajib diisi' })
  @MaxLength(1000, { message: 'Isi pesan maksimal 1000 karakter' })
  content: string;
}

export class ChatDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString({ message: 'Pertanyaan harus berupa teks' })
  @IsNotEmpty({ message: 'Pertanyaan wajib diisi' })
  @MaxLength(2000, { message: 'Pertanyaan maksimal 2000 karakter' })
  @MinLength(1, { message: 'Pertanyaan wajib diisi' })
  question: string;

  @IsOptional()
  @IsArray({ message: 'Riwayat percakapan harus berupa daftar pesan' })
  @ArrayMaxSize(8, { message: 'Riwayat percakapan maksimal 8 pesan' })
  @ValidateNested({ each: true })
  @Type(() => ChatMessageDto)
  history?: ChatMessageDto[];
}
