import { IsInt, Max, Min, IsOptional, IsString, MaxLength } from 'class-validator';
import { Type } from 'class-transformer';

export class UpdateCartItemDto {
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(10)
  quantity: number;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  edition?: string;
}
