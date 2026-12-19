import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NewsletterSubscriber } from './entities/newsletter-subscriber.entity';

@Injectable()
export class NewsletterService {
  constructor(
    @InjectRepository(NewsletterSubscriber)
    private readonly subscriberRepository: Repository<NewsletterSubscriber>,
  ) {}

  async subscribe(email: string) {
    const clean = (email ?? '').trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
      throw new BadRequestException('Please enter a valid email address');
    }

    const existing = await this.subscriberRepository.findOne({
      where: { email: clean },
    });

    if (existing) {
      return {
        message: 'You are already part of the Bloom Club 🌸',
      };
    }

    const subscriber = this.subscriberRepository.create({ email: clean });
    await this.subscriberRepository.save(subscriber);

    return {
      message: 'Welcome to the Bloom Club! Use code BLOOM10 for 10% off.',
    };
  }

  async findAll(): Promise<NewsletterSubscriber[]> {
    return this.subscriberRepository.find({
      order: { subscribedAt: 'DESC' },
    });
  }
}
