import type { LeadEvent, NewsArticle, Partner, Pillar, Member } from '@/models/content';
import { events } from '@/data/events';
import { members } from '@/data/members';
import { news } from '@/data/news';
import { partners } from '@/data/partners';
import { pillars } from '@/data/pillars';

export interface ContentRepository {
  listEvents(): Promise<LeadEvent[]>;
  listMembers(): Promise<Member[]>;
  listNews(): Promise<NewsArticle[]>;
  listPartners(): Promise<Partner[]>;
  listPillars(): Promise<Pillar[]>;
}

export const localContentRepository: ContentRepository = {
  async listEvents() {
    return [...events];
  },
  async listMembers() {
    return [...members];
  },
  async listNews() {
    return [...news];
  },
  async listPartners() {
    return [...partners];
  },
  async listPillars() {
    return [...pillars];
  },
};

// Fase 6: reemplazar esta asignación por un adaptador CMS sin cambiar los componentes.
export const contentRepository = localContentRepository;
