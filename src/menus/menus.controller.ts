import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe.js';
import {
  createMenuSchema,
  type CreateMenuInput,
  getMenusQuerySchema,
  type GetMenusQuery,
  updateMenuSchema,
  type UpdateMenuInput,
} from './schemas/menu.schema.js';
import { MenusService } from './menus.service.js';

@Controller('v1/menus')
export class MenusController {
  constructor(private readonly menusService: MenusService) {}

  @Get()
  findAll(
    @Query(new ZodValidationPipe(getMenusQuerySchema))
    query: GetMenusQuery,
  ) {
    return this.menusService.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.menusService.findOne(id);
  }

  @Post()
  @HttpCode(201)
  create(
    @Body(new ZodValidationPipe(createMenuSchema))
    body: CreateMenuInput,
  ) {
    return this.menusService.create(body);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body(new ZodValidationPipe(updateMenuSchema))
    body: UpdateMenuInput,
  ) {
    return this.menusService.update(id, body);
  }

  @Delete(':id')
  @HttpCode(204)
  async remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    await this.menusService.remove(id);
  }
}
