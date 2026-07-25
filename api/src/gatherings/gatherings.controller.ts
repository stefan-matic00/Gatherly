import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { CreateGatheringDto, CreateRsvpDto, UpdateGatheringDto } from './dto';
import { GatheringsService } from './gatherings.service';

@Controller('api/gatherings')
export class GatheringsController {
  constructor(private readonly gatheringsService: GatheringsService) {}

  @Get()
  findAll() {
    return this.gatheringsService.findAll();
  }

  @Post()
  create(@Body() dto: CreateGatheringDto) {
    return this.gatheringsService.create(dto);
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.gatheringsService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateGatheringDto,
  ) {
    return this.gatheringsService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    this.gatheringsService.remove(id);
  }

  @Get(':id/rsvps')
  listRsvps(@Param('id', ParseUUIDPipe) id: string) {
    return this.gatheringsService.listRsvps(id);
  }

  @Post(':id/rsvps')
  addRsvp(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: CreateRsvpDto,
  ) {
    return this.gatheringsService.addRsvp(id, dto);
  }
}
