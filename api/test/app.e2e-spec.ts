import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';

describe('Gatherly API (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('/health (GET)', () => {
    return request(app.getHttpServer())
      .get('/health')
      .expect(200)
      .expect((res) => {
        expect(res.body.status).toBe('ok');
        expect(res.body.service).toBe('Gatherly');
      });
  });

  it('/api/gatherings (GET) returns seeded data', () => {
    return request(app.getHttpServer())
      .get('/api/gatherings')
      .expect(200)
      .expect((res) => {
        expect(Array.isArray(res.body)).toBe(true);
        expect(res.body.length).toBeGreaterThan(0);
      });
  });

  it('creates a gathering and RSVP', async () => {
    const created = await request(app.getHttpServer())
      .post('/api/gatherings')
      .send({
        title: 'Studio listening night',
        hostName: 'Noah',
        location: 'East loft',
        startsAt: new Date(Date.now() + 86400000 * 4).toISOString(),
        notes: 'Bring vinyl if you want.',
      })
      .expect(201);

    const id = created.body.id as string;

    await request(app.getHttpServer())
      .post(`/api/gatherings/${id}/rsvps`)
      .send({
        guestName: 'Avery',
        status: 'going',
        message: 'I’ll bring snacks.',
      })
      .expect(201);

    const listed = await request(app.getHttpServer())
      .get(`/api/gatherings/${id}/rsvps`)
      .expect(200);

    expect(listed.body).toHaveLength(1);
    expect(listed.body[0].guestName).toBe('Avery');
  });
});
