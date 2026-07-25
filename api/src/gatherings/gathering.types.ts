export type RsvpStatus = 'going' | 'maybe' | 'declined';

export interface Gathering {
  id: string;
  title: string;
  hostName: string;
  location: string;
  startsAt: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface Rsvp {
  id: string;
  gatheringId: string;
  guestName: string;
  status: RsvpStatus;
  message: string;
  createdAt: string;
}

export interface GatheringWithStats extends Gathering {
  rsvpCounts: Record<RsvpStatus, number>;
}
