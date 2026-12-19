import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Review } from './entities/review.entity';

@Injectable()
export class ReviewsService {
  constructor(
    @InjectRepository(Review)
    private readonly reviewRepository: Repository<Review>,
  ) {}

  async findAll(): Promise<Review[]> {
    // newest first
    return this.reviewRepository.find({
      order: { id: 'DESC' },
    });
  }

  async create(name: string, rating: number, comment: string): Promise<Review> {
    const cleanName = (name ?? '').trim();
    const cleanComment = (comment ?? '').trim();

    if (!cleanName || cleanName.length > 40) {
      throw new BadRequestException(
        'Please enter your name (up to 40 characters)',
      );
    }
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      throw new BadRequestException('Rating must be a whole number from 1 to 5');
    }
    if (!cleanComment || cleanComment.length > 300) {
      throw new BadRequestException(
        'Please write a review (up to 300 characters)',
      );
    }

    const review = this.reviewRepository.create({
      name: cleanName,
      rating,
      comment: cleanComment,
    });

    return this.reviewRepository.save(review);
  }
}
