// src/modules/pdf/dto/create-pdf.dto.ts
import { IsInt, IsString } from 'class-validator';

export class CreatePdfDto {
  @IsString()
  pdf: string;

  @IsInt()
  id_examen: number;
}
