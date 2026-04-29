import { Transform } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import {
  ArrayMaxSize,
  ArrayNotEmpty,
  IsArray,
  IsNotEmpty,
  IsString,
  MaxLength,
} from 'class-validator';

function normalizeKeywords(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean);
  }

  if (typeof value === 'string') {
    return value
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
  }

  return value;
}

export class GenerateSeoDto {
  @ApiProperty({
    example: 'Кроссовки Nike Air Max',
    maxLength: 120,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  product_name: string;

  @ApiProperty({
    example: 'Обувь',
    maxLength: 80,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  category: string;

  @ApiProperty({
    example: ['кроссовки', 'nike', 'мужская обувь'],
    oneOf: [
      { type: 'array', items: { type: 'string' } },
      { type: 'string', example: 'кроссовки, nike, мужская обувь' },
    ],
  })
  @Transform(({ value }) => normalizeKeywords(value))
  @IsArray()
  @ArrayNotEmpty()
  @ArrayMaxSize(20)
  @IsString({ each: true })
  @MaxLength(60, { each: true })
  keywords: string[];
}
