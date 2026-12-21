import {
  Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Query,
} from '@nestjs/common';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe.js';
import { BooksService } from './books.service.js';
import {
  bookIdSchema, createBookSchema, getBooksQuerySchema,
  searchBooksQuerySchema, updateBookSchema,
  type BookIdInput, type CreateBookInput, type GetBooksQuery,
  type SearchBooksQuery, type UpdateBookInput,
} from './schemas/book.schema.js';
 
@Controller({ path: 'books', version: '1' })
export class BooksController {
  constructor(private readonly booksService: BooksService) {}
 
  @Get()
  findAll(@Query(new ZodValidationPipe(getBooksQuerySchema)) query: GetBooksQuery) {
    return this.booksService.findAll(query);
  }
 
  @Get('search')
  async search(
    @Query(new ZodValidationPipe(searchBooksQuerySchema)) { q }: SearchBooksQuery,
  ) {
    return { data: await this.booksService.search(q) };
  }
 
  @Get(':id')
  findOne(@Param(new ZodValidationPipe(bookIdSchema)) { id }: BookIdInput) {
    return this.booksService.findOne(id);
  }
@Post()
  create(@Body(new ZodValidationPipe(createBookSchema)) dto: CreateBookInput) {
    return this.booksService.create(dto);
  }
 
  @Patch(':id')
  update(
    @Param(new ZodValidationPipe(bookIdSchema)) { id }: BookIdInput,
    @Body(new ZodValidationPipe(updateBookSchema)) dto: UpdateBookInput,
  ) {
    return this.booksService.update(id, dto);
  }
 
  @Delete(':id')
  @HttpCode(204)
  async remove(
    @Param(new ZodValidationPipe(bookIdSchema)) { id }: BookIdInput,
  ): Promise<void> {
    await this.booksService.remove(id);
  }
}
