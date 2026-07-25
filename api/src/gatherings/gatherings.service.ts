import { Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { CreateGatheringDto, CreateRsvpDto, UpdateGatheringDto } from './dto';
import {
  Gathering,
  GatheringWithStats,
  Rsvp,
  RsvpStatus,
} from './gathering.types';

@Injectable()
export class GatheringsService {
  private readonly gatherings = new Map<string, Gathering>();
  private readonly rsvps = new Map<string, Rsvp>();

  constructor() {
    this.seed();
  }

  findAll(): GatheringWithStats[] {
    return [...this.gatherings.values()]
      .sort(
        (a, b) =>
          new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime(),
      )
      .map((g) => this.withStats(g));
  }

  findOne(id: string): GatheringWithStats {
    const gathering = this.gatherings.get(id);
    if (!gathering) {
      throw new NotFoundException(`Gathering ${id} not found`);
    }
    return this.withStats(gathering);
  }

  create(dto: CreateGatheringDto): GatheringWithStats {
    const now = new Date().toISOString();
    const gathering: Gathering = {
      id: randomUUID(),
      title: dto.title.trim(),
      hostName: dto.hostName.trim(),
      location: dto.location.trim(),
      startsAt: new Date(dto.startsAt).toISOString(),
      notes: (dto.notes ?? '').trim(),
      createdAt: now,
      updatedAt: now,
    };
    this.gatherings.set(gathering.id, gathering);
    return this.withStats(gathering);
  }

  update(id: string, dto: UpdateGatheringDto): GatheringWithStats {
    const existing = this.gatherings.get(id);
    if (!existing) {
      throw new NotFoundException(`Gathering ${id} not found`);
    }

    const updated: Gathering = {
      ...existing,
      title: dto.title?.trim() ?? existing.title,
      hostName: dto.hostName?.trim() ?? existing.hostName,
      location: dto.location?.trim() ?? existing.location,
      startsAt: dto.startsAt
        ? new Date(dto.startsAt).toISOString()
        : existing.startsAt,
      notes: dto.notes !== undefined ? dto.notes.trim() : existing.notes,
      updatedAt: new Date().toISOString(),
    };

    this.gatherings.set(id, updated);
    return this.withStats(updated);
  }

  remove(id: string): void {
    if (!this.gatherings.delete(id)) {
      throw new NotFoundException(`Gathering ${id} not found`);
    }
    for (const [rsvpId, rsvp] of this.rsvps) {
      if (rsvp.gatheringId === id) {
        this.rsvps.delete(rsvpId);
      }
    }
  }

  listRsvps(gatheringId: string): Rsvp[] {
    this.findOne(gatheringId);
    return [...this.rsvps.values()]
      .filter((r) => r.gatheringId === gatheringId)
      .sort(
        (a, b) =>
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
      );
  }

  addRsvp(gatheringId: string, dto: CreateRsvpDto): Rsvp {
    this.findOne(gatheringId);
    const rsvp: Rsvp = {
      id: randomUUID(),
      gatheringId,
      guestName: dto.guestName.trim(),
      status: dto.status,
      message: (dto.message ?? '').trim(),
      createdAt: new Date().toISOString(),
    };
    this.rsvps.set(rsvp.id, rsvp);
    return rsvp;
  }

  private withStats(gathering: Gathering): GatheringWithStats {
    const counts: Record<RsvpStatus, number> = {
      going: 0,
      maybe: 0,
      declined: 0,
    };
    for (const rsvp of this.rsvps.values()) {
      if (rsvp.gatheringId === gathering.id) {
        counts[rsvp.status] += 1;
      }
    }
    return { ...gathering, rsvpCounts: counts };
  }

  private seed(): void {
    const rooftop = this.create({
      title: 'Rooftop supper',
      hostName: 'Maya',
      location: 'Cedar & Vine rooftop',
      startsAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 5).toISOString(),
      notes: 'Bring a bottle or a side. Sunset starts around 7:40.',
    });
    this.addRsvp(rooftop.id, {
      guestName: 'Jordan',
      status: 'going',
      message: 'I’ll bring focaccia.',
    });
    this.addRsvp(rooftop.id, {
      guestName: 'Sam',
      status: 'maybe',
      message: 'Depends on the train.',
    });

    this.create({
      title: 'Sunday trail picnic',
      hostName: 'Alex',
      location: 'Riverside meadow',
      startsAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 12).toISOString(),
      notes: 'Blankets welcome. Easy 20-minute walk from the lot.',
    });
  }
}
