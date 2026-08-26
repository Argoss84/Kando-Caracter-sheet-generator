import { Body, Controller, Get, Post, Query, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../iam/auth/jwt-auth.guard';
import { Roles } from '../iam/auth/roles.decorator';
import { RolesGuard } from '../iam/auth/roles.guard';
import { I18nService } from './i18n.service';

@Controller('i18n')
@UseGuards(JwtAuthGuard)
export class I18nController {
  constructor(private readonly i18n: I18nService) {}

  @Get('locales')
  list() {
    return this.i18n.listLocales();
  }

  @Post('locales')
  @UseGuards(RolesGuard)
  @Roles('RULE_ADMIN', 'SUPER_ADMIN')
  create(@Req() req: { user: { userId: string } }, @Body() body: { code: string; label: string; enabled?: boolean }) {
    return this.i18n.createLocale(req.user.userId, body);
  }

  @Post('translations/import')
  @UseGuards(RolesGuard)
  @Roles('RULE_ADMIN', 'SUPER_ADMIN')
  import(
    @Req() req: { user: { userId: string } },
    @Body()
    body: {
      locale: string;
      ui?: Record<string, string>;
      catalog?: Array<{ entryCode: string; label: string; description?: string }>;
    },
  ) {
    return this.i18n.importTranslations(req.user.userId, body);
  }

  @Get('ui')
  ui(@Query('locale') locale = 'fr') {
    return this.i18n.uiBundle(locale);
  }
}
