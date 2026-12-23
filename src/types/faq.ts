export type FaqCategory =
  | 'Admissions'
  | 'Courses'
  | 'Fees'
  | 'Scholarships'
  | 'Examinations'
  | 'Faculty'
  | 'Placements'
  | 'College Timings'
  | 'Online Classes'
  | 'Contact Information';

export interface FaqItem {
  id: string;
  category: FaqCategory;
  question: string;
  answer: string;
}

export interface FaqsResponse {
  count: number;
  totalCount: number;
  categories: FaqCategory[];
  similarityThreshold: number;
  faqs: FaqItem[];
}

export interface MatchCandidate {
  id: string;
  category: FaqCategory;
  question: string;
  similarity: number;
}

export interface ChatMatchDebug {
  originalQuery: string;
  tokens: string[];
  filteredTokens: string[];
  stemmedTokens: string[];
  topMatches: MatchCandidate[];
}

export interface ChatMatchResponse {
  matched: boolean;
  answer: string;
  similarity: number;
  threshold: number;
  faq: {
    id: string;
    category: FaqCategory;
    question: string;
  } | null;
  suggestions: MatchCandidate[];
  debug: ChatMatchDebug;
  timestamp: string;
}

export interface HealthResponse {
  status: string;
  service: string;
  faqCount: number;
  categoryCount: number;
  similarityThreshold: number;
  timestamp: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'bot';
  text: string;
  timestamp: string;
  match?: ChatMatchResponse;
  isError?: boolean;
  retryQuestion?: string;
}

export interface ChatSession {
  id: string;
  title: string;
  updatedAt: string;
  messages: ChatMessage[];
}
