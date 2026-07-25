import { Test, TestingModule } from '@nestjs/testing';
import { GatheringsService } from './gatherings.service';

describe('GatheringsService', () => {
  let service: GatheringsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [GatheringsService],
    }).compile();

    service = module.get(GatheringsService);
  });

  it('lists seeded gatherings', () => {
    const all = service.findAll();
    expect(all.length).toBeGreaterThanOrEqual(2);
    expect(all[0]).toHaveProperty('rsvpCounts');
  });

  it('creates a gathering and accepts an RSVP', () => {
    const created = service.create({
      title: 'Weeknight tea',
      hostName: 'Riley',
      location: 'Studio kitchen',
      startsAt: new Date(Date.now() + 86400000).toISOString(),
      notes: 'Herbal only',
    });

    const rsvp = service.addRsvp(created.id, {
      guestName: 'Casey',
      status: 'going',
      message: 'On my way after work',
    });

    expect(rsvp.gatheringId).toBe(created.id);
    expect(service.findOne(created.id).rsvpCounts.going).toBe(1);
  });

  it('removes a gathering and its RSVPs', () => {
    const created = service.create({
      title: 'Temporary meetup',
      hostName: 'Lee',
      location: 'Park bench',
      startsAt: new Date(Date.now() + 172800000).toISOString(),
    });
    service.addRsvp(created.id, {
      guestName: 'Pat',
      status: 'maybe',
    });

    service.remove(created.id);
    expect(() => service.findOne(created.id)).toThrow();
  });
});
