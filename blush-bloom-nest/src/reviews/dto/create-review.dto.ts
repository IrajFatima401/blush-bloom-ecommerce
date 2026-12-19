import { IsString, IsNotEmpty, IsInt, Min, Max, MinLength } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateReviewDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(2, { message: 'Name must be at least 2 characters long' })
  name: string;

  @Type(() => Number)
  @IsInt()
  @Min(1, { message: 'Rating must be at least 1 star' })
  @Max(5, { message: 'Rating cannot exceed 5 stars' })
  rating: number;

  @IsString()
  @IsNotEmpty()
  @MinLength(3, { message: 'Comment must be at least 3 characters long' })
  comment: string;
}
