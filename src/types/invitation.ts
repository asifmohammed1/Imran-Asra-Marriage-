export interface ToggleableField {
  active: boolean;
  value: string;
  showOnHero?: boolean;
}

export interface PreWeddingEventItem {
  title: string;
  date: string;
  time: string;
  timeText?: string;
  venue: string;
  message?: string;
}

export interface TimelineItem {
  time: string;
  timeText?: string;
  event: string;
}

export interface InvitationData {
  templateSlug: string;
  orderItemId: string;
  scratchCardShape: 'rectangle' | 'circle' | 'heart';
  groomName: string;
  brideName: string;
  groomNameSuffix?: string;
  brideNameSuffix?: string;
  swapNames?: boolean;
  eventType?: string;
  eventDate: string;
  eventTime: string;
  venueName: string;
  venueAddress: string;
  useGoogleMap: boolean;
  primaryMapTitle: string;
  googleMapLink: string;
  useSecondaryMap?: boolean;
  secondaryMapTitle?: string;
  secondaryMapAddress?: string;
  secondaryMapDate?: string;
  secondaryMapTime?: string;
  secondaryMapTimeText?: string;
  secondaryMapLink?: string;
  useMusic: boolean;
  musicUrl: string;
  unboxStyle: 'envelope';
  welcomeImage: ToggleableField;
  inviteTitle: ToggleableField;
  inviteSubtitle?: ToggleableField;
  inviteBody?: ToggleableField;
  inviteParagraph: ToggleableField;
  welcomeMessage: ToggleableField;
  countdownTitle: ToggleableField;
  preWeddingTitle?: string;
  preWeddingEvents: {
    active: boolean;
    items: PreWeddingEventItem[];
  };
  programTimeline: {
    active: boolean;
    items: TimelineItem[];
  };
  slideshow: {
    active: boolean;
    links: string[];
  };
  dressCode: ToggleableField;
  transportation: ToggleableField;
  accommodation: ToggleableField;
  giftMessage: ToggleableField;
  closingMessage: ToggleableField;
  revealTitle?: string;
  ceremonyTitle?: string;
  guestName?: string;
  heroStyle: string;
  rsvpCount: number;
  showRsvp?: boolean;
  isBrandingRemoved?: boolean;
}

export const DEMO_INVITATION_DATA: InvitationData = {
  templateSlug: 'emerald-noir',
  orderItemId: 'demo-emerald-noir',
  scratchCardShape: 'rectangle',
  groomName: 'Jameson',
  brideName: 'Eleanor',
  eventType: 'Wedding',
  eventDate: '2027-01-04',
  eventTime: '08:00 PM',
  venueName: 'Hotel Sahara Star',
  venueAddress: 'Opp. Domestic Airport, Vile Parle East, Mumbai, India',
  useGoogleMap: true,
  primaryMapTitle: 'The Venue',
  googleMapLink: 'https://maps.google.com/?q=Hotel+Sahara+Star+Mumbai',
  useMusic: true,
  musicUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
  unboxStyle: 'envelope',
  welcomeImage: {
    active: true,
    value: '/src/assets/images/hero_wedding_welcome_1796371363463.jpg',
  },
  inviteTitle: {
    active: true,
    value: 'Together with our families',
  },
  inviteParagraph: {
    active: true,
    value: 'We invite you to celebrate our union as we begin our life together.',
  },
  welcomeMessage: {
    active: true,
    value: 'Welcome to our special day',
  },
  countdownTitle: {
    active: true,
    value: 'Counting down to forever',
  },
  preWeddingTitle: 'Pre-Wedding Events',
  preWeddingEvents: {
    active: true,
    items: [
      {
        title: 'Engagement Party',
        date: '2024-11-20',
        time: '07:00 PM',
        venue: 'The Rooftop Lounge',
        message: 'Casual attire',
      },
      {
        title: 'Rehearsal Dinner',
        date: '2024-12-23',
        time: '07:30 PM',
        venue: 'Bistro 101',
        message: 'Semi-formal',
      },
    ],
  },
  programTimeline: {
    active: true,
    items: [
      { time: '06:00 PM', event: 'Arrival & Drinks' },
      { time: '06:30 PM', event: 'Wedding Ceremony' },
      { time: '07:30 PM', event: 'Cocktail Hour' },
      { time: '08:30 PM', event: 'Dinner & Speeches' },
      { time: '10:00 PM', event: 'Dancing & Celebration' },
    ],
  },
  slideshow: {
    active: true,
    links: [
      '/src/assets/images/couple_gallery_one_1796371364509.jpg',
      '/src/assets/images/couple_gallery_two_1796371365181.jpg',
      '/src/assets/images/couple_gallery_three_1796371365915.jpg',
      '/src/assets/images/couple_gallery_four_1796371366224.jpg',
    ],
  },
  dressCode: {
    active: true,
    value: 'Black-Tie Optional: Formal attire is suggested.',
  },
  transportation: {
    active: true,
    value: 'Shuttle services will be provided from the main hotel.',
  },
  accommodation: {
    active: true,
    value: "Rooms are blocked at the Grand Plaza Hotel under 'Jameson-Eleanor Wedding'.",
  },
  giftMessage: {
    active: true,
    value:
      'Your presence is our greatest gift. Should you wish to give, a contribution to our honeymoon fund would be appreciated.',
  },
  closingMessage: {
    active: true,
    value: "We can't wait to see you there!",
  },
  revealTitle: 'Special Date Reveal',
  ceremonyTitle: 'The Wedding Ceremony',
  guestName: 'Distinguished Guest',
  heroStyle: 'classic',
  rsvpCount: 12,
  showRsvp: true,
  isBrandingRemoved: false,
};
