import { Module } from '@nestjs/common';
import { GatheringsModule } from './gatherings/gatherings.module';
import { HealthController } from './health.controller';

@Module({
  imports: [GatheringsModule],
  controllers: [HealthController],
})
export class AppModule {}
