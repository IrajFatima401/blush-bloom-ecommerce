import {
  PipeTransform,
  Injectable,
  BadRequestException,
  Logger,
} from '@nestjs/common';

@Injectable()
export class PositiveIdPipe implements PipeTransform<string, number> {
  private readonly logger = new Logger('RequestFlow:Pipe');

  transform(value: string): number {
    this.logger.log(`[Stage 4: Pipe] Validating route parameter ID: "${value}"`);

    // Strictly validate positive integer digits only: e.g. '1', '42', no '0', no negatives, no decimals, no characters
    if (!/^[1-9]\d*$/.test(String(value).trim())) {
      this.logger.warn(`[Stage 4: Pipe] Rejected invalid ID: "${value}" - must be a positive integer`);
      throw new BadRequestException('ID must be a positive integer (e.g. 1, 2, 3...)');
    }

    const numericId = Number(value);
    if (!Number.isSafeInteger(numericId)) {
      this.logger.warn(`[Stage 4: Pipe] ID "${value}" exceeds safe integer limits`);
      throw new BadRequestException('ID exceeds safe integer range');
    }

    this.logger.log(`[Stage 4: Pipe] Successfully transformed ID to number: ${numericId}`);
    return numericId;
  }
}
