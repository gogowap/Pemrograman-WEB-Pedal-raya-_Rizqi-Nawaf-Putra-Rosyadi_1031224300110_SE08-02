import { Transform } from 'class-transformer';
import { IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

export class CreateRouteDraftDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString({ message: 'Deskripsi rute harus berupa teks' })
  @IsNotEmpty({ message: 'Deskripsi rute wajib diisi' })
  @MinLength(10, { message: 'Deskripsi rute minimal 10 karakter' })
  @MaxLength(1000, { message: 'Deskripsi rute maksimal 1000 karakter' })
  prompt: string;
}
