export type EventMode = 'Presencial' | 'Virtual' | 'Híbrido';

export interface LeadEvent {
  slug: string;
  title: string;
  date: string;
  startTime?: string;
  endTime?: string;
  mode: EventMode;
  location: string;
  excerpt: string;
  registrationUrl?: string;
  imageSrc?: string;
  imageAlt?: string;
  pillarSlugs?: string[];
  status: 'upcoming' | 'past';
  isDemo?: boolean;
}

export interface NewsArticle {
  slug: string;
  title: string;
  excerpt: string;
  publishedAt: string;
  author: string;
  category: string;
  body: string[];
  imageSrc?: string;
  imageAlt?: string;
  isDemo?: boolean;
}

export interface ImpactMetric {
  label: string;
  value: string;
  isDemo?: boolean;
}

export interface Partner {
  name: string;
  url?: string;
  isDemo?: boolean;
}

export type PillarIcon = 'briefcase' | 'network' | 'academy' | 'women' | 'community' | 'megaphone';

export interface Pillar {
  slug: string;
  name: string;
  summary: string;
  icon: PillarIcon;
  order: number;
  active: boolean;
}

export type MemberPositionType =
  'president' | 'vice-president' | 'chief-of-staff' | 'director' | 'member';

export interface Member {
  slug: string;
  name: string;
  positionType: MemberPositionType;
  pillarSlug?: string;
  roleLabel?: string;
  term: string;
  active: boolean;
  order: number;
  bio?: string;
  imageSrc?: string;
  linkedinUrl?: string;
  isDemo?: boolean;
}

export interface PressMention {
  title: string;
  outlet: string;
  publishedAt: string;
  url: string;
  excerpt?: string;
  isDemo?: boolean;
}
