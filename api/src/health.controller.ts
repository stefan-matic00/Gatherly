import { Controller, Get } from '@nestjs/common';

@Controller()
export class HealthController {
  @Get()
  root() {
    return {
      service: 'Gatherly',
      version: '1.0.0',
      health: '/health',
    };
  }

  @Get('health')
  health() {
    return {
      status: 'ok',
      service: 'Gatherly',
    };
  }
}
