import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CategoriesService } from '../categories/categories.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { Product, ProductColor } from './entities/product.entity';

export interface SerializedProduct {
  id: number;
  name: string;
  description: string;
  categoryId: string;
  category: string;
  price: number;
  oldPrice?: number;
  rating: number;
  reviewCount: number;
  badge?: string;
  emoji: string;
  color: ProductColor;
}

@Injectable()
export class ProductsService {
  private readonly logger = new Logger('RequestFlow:Service');

  constructor(
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
    private readonly categoriesService: CategoriesService,
  ) {}

  async findAll(
    category?: string,
    search?: string,
    sort?: string,
    maxPrice?: number,
  ): Promise<SerializedProduct[]> {
    this.logger.log(
      `[Stage 5: Controller & Service] Executing ProductsService.findAll(category="${category}", search="${search}", sort="${sort}", maxPrice=${maxPrice})`,
    );

    const qb = this.productRepository
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.categoryEntity', 'category');

    if (category && category !== 'all') {
      qb.andWhere('product.categoryId = :category', { category });
    }

    if (maxPrice !== undefined && !Number.isNaN(maxPrice)) {
      qb.andWhere('product.price <= :maxPrice', { maxPrice });
    }

    if (search && search.trim()) {
      const term = `%${search.trim()}%`;
      qb.andWhere(
        '(product.name ILIKE :term OR product.description ILIKE :term OR category.name ILIKE :term)',
        { term },
      );
    }

    if (sort === 'price-asc') {
      qb.orderBy('product.price', 'ASC').addOrderBy('product.id', 'ASC');
    } else if (sort === 'price-desc') {
      qb.orderBy('product.price', 'DESC').addOrderBy('product.id', 'ASC');
    } else if (sort === 'rating') {
      qb.orderBy('product.rating', 'DESC').addOrderBy('product.id', 'ASC');
    } else {
      qb.orderBy('product.id', 'ASC');
    }

    const products = await qb.getMany();
    return products.map((p) => this.serialize(p));
  }

  async findOne(id: number): Promise<SerializedProduct> {
    this.logger.log(
      `[Stage 5: Controller & Service] Executing ProductsService.findOne(id=${id})`,
    );
    const product = await this.findEntityOrFail(id);
    return this.serialize(product);
  }

  async findEntityOrFail(id: number): Promise<Product> {
    const product = await this.productRepository.findOne({
      where: { id },
      relations: { categoryEntity: true },
    });
    if (!product) {
      throw new NotFoundException(`Product ${id} was not found`);
    }
    return product;
  }

  async create(dto: CreateProductDto): Promise<SerializedProduct> {
    this.logger.log(
      `[Stage 5: Controller & Service] Executing ProductsService.create(name="${dto.name}")`,
    );
    const category = await this.categoriesService.findOne(dto.categoryId);

    const product = this.productRepository.create({
      name: dto.name,
      description: dto.description,
      categoryId: category.id,
      categoryEntity: category,
      price: dto.price,
      oldPrice: dto.oldPrice ?? null,
      rating: dto.rating ?? 5.0,
      reviewCount: dto.reviewCount ?? 0,
      badge: dto.badge ?? null,
      emoji: dto.emoji,
      color: dto.color,
    });

    const saved = await this.productRepository.save(product);
    saved.categoryEntity = category;
    return this.serialize(saved);
  }

  async update(id: number, dto: UpdateProductDto): Promise<SerializedProduct> {
    this.logger.log(
      `[Stage 5: Controller & Service] Executing ProductsService.update(id=${id})`,
    );
    const product = await this.findEntityOrFail(id);

    if (dto.categoryId !== undefined) {
      const category = await this.categoriesService.findOne(dto.categoryId);
      product.categoryId = category.id;
      product.categoryEntity = category;
    }

    if (dto.name !== undefined) product.name = dto.name;
    if (dto.description !== undefined) product.description = dto.description;
    if (dto.price !== undefined) product.price = dto.price;
    if (dto.oldPrice !== undefined) product.oldPrice = dto.oldPrice;
    if (dto.rating !== undefined) product.rating = dto.rating;
    if (dto.reviewCount !== undefined) product.reviewCount = dto.reviewCount;
    if (dto.badge !== undefined) product.badge = dto.badge;
    if (dto.emoji !== undefined) product.emoji = dto.emoji;
    if (dto.color !== undefined) product.color = dto.color;

    const saved = await this.productRepository.save(product);
    return this.serialize(saved);
  }

  async remove(id: number): Promise<{ removed: SerializedProduct }> {
    this.logger.log(
      `[Stage 5: Controller & Service] Executing ProductsService.remove(id=${id})`,
    );
    const product = await this.findEntityOrFail(id);
    const serialized = this.serialize(product);
    await this.productRepository.remove(product);
    return { removed: serialized };
  }

  private serialize(product: Product): SerializedProduct {
    const base: SerializedProduct = {
      id: product.id,
      name: product.name,
      description: product.description,
      categoryId: product.categoryId,
      category: product.categoryEntity?.name ?? product.categoryId,
      price: Number(product.price),
      rating: Number(product.rating),
      reviewCount: product.reviewCount,
      emoji: product.emoji,
      color: product.color,
    };

    if (product.oldPrice !== null && product.oldPrice !== undefined) {
      base.oldPrice = Number(product.oldPrice);
    }
    if (product.badge) {
      base.badge = product.badge;
    }

    return base;
  }
}
