// src/modules/pdf/dto/update-pdf.dto.ts
import { PartialType } from '@nestjs/mapped-types';
import { CreatePdfDto } from './create-pdf.dto';

export class UpdatePdfDto extends PartialType(CreatePdfDto) {}
