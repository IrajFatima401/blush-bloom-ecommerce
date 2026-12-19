import { Body, Controller, Get, Post } from '@nestjs/common';
import { NewsletterService } from './newsletter.service';
import { SubscribeNewsletterDto } from './dto/subscribe-newsletter.dto';
import { Public } from '../common/decorators/public.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';

@Controller('newsletter')
export class NewsletterController {
  constructor(private readonly newsletterService: NewsletterService) {}

  @Public()
  @Post('subscribe')
  subscribe(@Body() body: SubscribeNewsletterDto) {
    return this.newsletterService.subscribe(body.email);
  }

  @Roles(Role.ADMIN)
  @Get('subscribers')
  findAll() {
    return this.newsletterService.findAll();
  }
}
