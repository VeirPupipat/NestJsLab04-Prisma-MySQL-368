import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type {
  CreateMenuInput,
  GetMenusQuery,
  UpdateMenuInput,
} from './schemas/menu.schema.js';

@Injectable()
export class MenusService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: GetMenusQuery) {
    const where: Prisma.MenuWhereInput = {};

    if (query.category) {
      where.category = query.category;
    }

    if (query.maxPrice !== undefined) {
      where.price = { lte: query.maxPrice };
    }

    const total = await this.prisma.menu.count({ where });
    const totalPages = total === 0 ? 0 : Math.ceil(total / query.limit);
    const skip = (query.page - 1) * query.limit;

    const data = await this.prisma.menu.findMany({
      where,
      orderBy: { id: 'asc' },
      skip,
      take: query.limit,
    });

    return {
      data,
      meta: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages,
      },
    };
  }

  async findOne(id: number) {
    const item = await this.prisma.menu.findUnique({ where: { id } });
    if (!item) {
      throw new NotFoundException(`ไม่พบรายการอาหารรหัส ${id}`);
    }
    return item;
  }

  async create(dto: CreateMenuInput) {
    try {
      return await this.prisma.menu.create({
        data: {
          name: dto.name,
          sku: dto.sku,
          category: dto.category,
          price: dto.price,
          spicyLevel: dto.spicyLevel,
        },
      });
    } catch (error) {
      throw this.toHttpError(error, `ไม่พบรายการอาหารรหัส ${dto.sku}`);
    }
  }

  async update(id: number, dto: UpdateMenuInput) {
    const item = await this.findOne(id);
    const nextCategory = dto.category ?? item.category;
    const nextSpicyLevel = dto.spicyLevel ?? item.spicyLevel;

    if (
      (nextCategory === 'drink' || nextCategory === 'dessert') &&
      nextSpicyLevel !== 0
    ) {
      throw new BadRequestException({
        statusCode: 400,
        message: 'Validation failed',
        errors: [
          {
            field: 'spicyLevel',
            message: 'spicyLevel must be 0 when category is drink or dessert',
          },
        ],
      });
    }

    try {
      return await this.prisma.menu.update({
        where: { id },
        data: {
          ...(dto.name !== undefined && { name: dto.name }),
          ...(dto.sku !== undefined && { sku: dto.sku }),
          ...(dto.category !== undefined && { category: dto.category }),
          ...(dto.price !== undefined && { price: dto.price }),
          ...(dto.spicyLevel !== undefined && { spicyLevel: dto.spicyLevel }),
        },
      });
    } catch (error) {
      throw this.toHttpError(error, `ไม่พบรายการอาหารรหัส ${id}`);
    }
  }

  async remove(id: number): Promise<void> {
    try {
      await this.prisma.menu.delete({ where: { id } });
    } catch (error) {
      throw this.toHttpError(error, `ไม่พบรายการอาหารรหัส ${id}`);
    }
  }

  private toHttpError(error: unknown, notFoundMessage: string): unknown {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2002'
    ) {
      return new ConflictException({
        statusCode: 409,
        message: 'ข้อมูลซ้ำกับที่มีอยู่แล้ว',
        errors: [{ field: 'sku', message: 'SKU นี้ถูกใช้งานแล้ว' }],
      });
    }

    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2025'
    ) {
      return new NotFoundException({
        statusCode: 404,
        message: notFoundMessage,
      });
    }

    return error;
  }
}
