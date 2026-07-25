import { Module } from '@nestjs/common';
import { GatheringsController } from './gatherings.controller';
import { GatheringsService } from './gatherings.service';

@Module({
  controllers: [GatheringsController],
  providers: [GatheringsService],
})
export class GatheringsModule {}
