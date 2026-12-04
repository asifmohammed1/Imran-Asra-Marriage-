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
  hijriDate?: string;
  venueName: string;
  venueAddress: string;
  primaryVenueNote?: string;
  useGoogleMap: boolean;
  primaryMapTitle: string;
  googleMapLink: string;
  useSecondaryMap?: boolean;
  secondaryMapTitle?: string;
  secondaryVenueName?: string;
  secondaryMapAddress?: string;
  secondaryMapDate?: string;
  secondaryMapTime?: string;
  secondaryMapTimeText?: string;
  secondaryVenueNote?: string;
  secondaryMapLink?: string;
  useMusic: boolean;
  musicUrl: string;
  youtubeVideoId?: string;
  fallbackYoutubeVideoId?: string;
  songTitle?: string;
  unboxStyle: 'envelope';
  coverImage?: string;
  welcomeImage: ToggleableField;
  inviteTitle: ToggleableField;
  inviteSubtitle?: ToggleableField;
  inviteBody?: ToggleableField;
  inviteParagraph: ToggleableField;
  welcomeMessage: ToggleableField;
  quoteText?: string;
  quoteAttribution?: string;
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
  orderItemId: 'imran-asra-emerald-noir',
  scratchCardShape: 'rectangle',
  groomName: 'Imran',
  brideName: 'Asra',
  groomNameSuffix: 'Mohammad Imran Nazeer · S/o Mohammad Samdhani Sahab',
  brideNameSuffix: 'Mohammad Asra · D/o Mrs. & Mr. Mohammad Ankushavali',
  eventType: 'Insha Allah Nikah',
  eventDate: '2026-12-20',
  eventTime: '11:00 AM',
  hijriDate: '10th Rajjabul-Murajjab 1448 Hijri',
  venueName: 'G.M.R. Gardens',
  venueAddress: 'Bhupalpally Road, Parkal, Dist. Hanamkonda',
  primaryVenueNote: '10th Rajjabul-Murajjab 1448 Hijri · Lunch Follows',
  useGoogleMap: true,
  primaryMapTitle: 'Insha Allah Nikah',
  googleMapLink:
    'https://www.google.com/maps/search/?api=1&query=G.M.R.+Gardens+Bhupalpally+Road+Parkal+Hanamkonda',
  useSecondaryMap: true,
  secondaryMapTitle: 'Valima Dinner',
  secondaryVenueName: 'N.V.R. Gardens Function Hall',
  secondaryMapAddress: 'Padmavathi Colony, Thimmapur, Mancherial',
  secondaryMapDate: '2026-12-21',
  secondaryMapTime: '08:00 PM',
  secondaryVenueNote: '11th Rajjabul-Murajjab 1448 Hijri · Dinner Follows',
  secondaryMapLink:
    'https://www.google.com/maps/search/?api=1&query=N.V.R.+Gardens+Function+Hall+Padmavathi+Colony+Thimmapur+Mancherial',
  useMusic: true,
  musicUrl: '',
  youtubeVideoId: 'Wm4KBCU7AXs',
  fallbackYoutubeVideoId: 'z_e1d5_VVfw',
  songTitle: 'Ramayana: Mangal Rang',
  unboxStyle: 'envelope',
  coverImage: '/src/assets/images/nikah_card_cover_1796379751715.jpg',
  welcomeImage: {
    active: true,
    value: '/src/assets/images/nikah_cover_hero_1796379748940.jpg',
  },
  inviteTitle: {
    active: true,
    value: 'In the name of Allah, the Most Beneficent & the Most Merciful',
  },
  welcomeMessage: {
    active: true,
    value:
      'Mrs. & Mr. Mohammad Samdhani Sahab & Mrs. & Mr. Mohammad Ankushavali solicit your gracious presence on the auspicious occasion of the Marriage Ceremony',
  },
  inviteParagraph: {
    active: true,
    value: 'Of Mohammad Imran Nazeer with Mohammad Asra',
  },
  quoteText:
    'And among His Signs is this, that He created for you mates from among yourselves, so that you may dwell in tranquility with them, and He has put love and mercy between your (hearts), verily in that are signs for those who reflect.',
  quoteAttribution: 'The Holy Qur’an (30:21)',
  countdownTitle: {
    active: true,
    value: 'Counting down to forever',
  },
  preWeddingTitle: 'Pre-Wedding Ceremony',
  preWeddingEvents: {
    active: true,
    items: [
      {
        title: 'Manja',
        date: '2026-12-19',
        time: '07:00 PM',
        venue: 'Mancherial',
        message: 'On Saturday, 19th December 2026 at 7:00 PM · Traditional Festive Attire',
      },
    ],
  },
  programTimeline: {
    active: true,
    items: [
      { time: '07:00 PM', timeText: 'Sat, 19 Dec · 07:00 PM', event: 'Manja Ceremony (Mancherial)' },
      { time: '11:00 AM', timeText: 'Sun, 20 Dec · 11:00 AM', event: 'Insha Allah Nikah' },
      { time: '01:00 PM', timeText: 'Sun, 20 Dec · Lunch Follows', event: 'Nikah Lunch Feast' },
      { time: '08:00 PM', timeText: 'Mon, 21 Dec · 08:00 PM', event: 'Valima Dinner' },
      { time: '09:00 PM', timeText: 'Mon, 21 Dec · Dinner Follows', event: 'Dinner & Blessings' },
    ],
  },
  slideshow: {
    active: true,
    links: [
      '/src/assets/images/nikah_card_cover_1796379751715.jpg',
      '/src/assets/images/couple_gallery_one_1796371364509.jpg',
      '/src/assets/images/couple_gallery_two_1796371365181.jpg',
      '/src/assets/images/couple_gallery_three_1796371365915.jpg',
      '/src/assets/images/couple_gallery_four_1796371366224.jpg',
    ],
  },
  dressCode: {
    active: true,
    value: 'Traditional & Festive Formal Attire is graciously welcomed.',
  },
  transportation: {
    active: true,
    value:
      'Manja Venue: Mancherial.\nNikah Venue: G.M.R. Gardens, Bhupalpally Road, Parkal, Dist. Hanamkonda.\nValima Venue: N.V.R. Gardens Function Hall, Padmavathi Colony, Thimmapur, Mancherial.',
  },
  accommodation: {
    active: false,
    value: '',
  },
  giftMessage: {
    active: true,
    value:
      'Your gracious presence and heartfelt duas are our greatest gift as we begin our blessed journey together.',
  },
  closingMessage: {
    active: true,
    value: 'With Best Compliments From: Near & Dear.',
  },
  revealTitle: 'Special Date Reveal',
  ceremonyTitle: 'Insha Allah Nikah',
  guestName: 'Distinguished Guest',
  heroStyle: 'classic',
  rsvpCount: 12,
  showRsvp: true,
  isBrandingRemoved: false,
};
