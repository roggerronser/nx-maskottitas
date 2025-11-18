import { Controller, Get, Post, Body, Param, Put, Delete } from '@nestjs/common';
import { PdfService } from './pdf.service';
import { Pdf } from '@prisma/client';
import { CreatePdfDto } from './dto/create-pdf.dto';
import { UpdatePdfDto } from './dto/update-pdf.dto';

@Controller('pdf')
export class PdfController {
  constructor(private readonly pdfService: PdfService) {}

  @Get('examen/:id')
  getByExamen(@Param('id') id: string): Promise<Pdf[]> {
    return this.pdfService.getByExamen(+id);
  }

  @Get()
  getAll(): Promise<Pdf[]> {
    return this.pdfService.getAll();
  }

  @Get(':id')
  getById(@Param('id') id: string): Promise<Pdf> {
    return this.pdfService.getById(+id);
  }

  @Post()
  create(@Body() data: CreatePdfDto): Promise<Pdf> {
    return this.pdfService.create(data);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() data: UpdatePdfDto): Promise<Pdf> {
    return this.pdfService.update(+id, data);
  }

  @Delete(':id')
  delete(@Param('id') id: string): Promise<Pdf> {
    return this.pdfService.delete(+id);
  }
}
