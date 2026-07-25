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
  rsvpCounts: Record<RsvpStatus, number>;
}

export interface Rsvp {
  id: string;
  gatheringId: string;
  guestName: string;
  status: RsvpStatus;
  message: string;
  createdAt: string;
}
