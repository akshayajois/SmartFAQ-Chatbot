import natural from 'natural';
import { FAQ_DATASET, type FaqCategory, type FaqItem } from './faqs.ts';

const tokenizer = new natural.WordTokenizer();
const stemmer = natural.PorterStemmer;

// Combine Natural's standard English stopwords with conversational filler terms
// while preserving short domain-meaningful terms such as "it", "ai", "id".
const PRESERVED_TERMS = new Set(['ai', 'id', 'it', 'gpa', 'lms', 'fee', 'fees', 'faq', 'phd', 'mba', 'bca', 'mca', 'bsc', 'msc']);
const EXTRA_STOPWORDS = new Set([
  'please', 'could', 'would', 'should', 'can', 'may', 'might', 'must',
  'tell', 'give', 'know', 'want', 'need', 'help', 'let', 'get', 'got',
  'hi', 'hello', 'hey', 'greetings', 'thanks', 'thank', 'okay', 'ok',
  'info', 'information', 'details', 'detail', 'explain', 'question',
  'much', 'many', 'also', 'just', 'like', 'really', 'still', 'even',
  'there', 'here', 'this', 'that', 'these', 'those', 'what', 'which',
  'who', 'whom', 'whose', 'when', 'where', 'why', 'how', 'does', 'did',
  'do', 'is', 'are', 'was', 'were', 'be', 'been', 'being', 'have', 'has',
  'had', 'for', 'from', 'with', 'about', 'into', 'over', 'after', 'before',
  'your', 'my', 'our', 'their', 'me', 'us', 'you', 'we', 'they', 'them',
  'the', 'a', 'an', 'and', 'or', 'but', 'if', 'of', 'at', 'by', 'to', 'in', 'on',
]);

const STOPWORDS = new Set([
  ...natural.stopwords.filter((word) => !PRESERVED_TERMS.has(word.toLowerCase())),
  ...EXTRA_STOPWORDS,
]);

// Lightweight domain normalization so common abbreviations map cleanly before stemming
const SYNONYM_MAP: Record<string, string> = {
  fees: 'fee',
  tuitions: 'tuition',
  cost: 'fee',
  costs: 'fee',
  price: 'fee',
  prices: 'fee',
  admit: 'admission',
  admits: 'admission',
  admissions: 'admission',
  enroll: 'admission',
  enrollment: 'admission',
  applying: 'apply',
  exams: 'exam',
  examinations: 'exam',
  examination: 'exam',
  tests: 'exam',
  finals: 'exam',
  professors: 'faculty',
  professor: 'faculty',
  teachers: 'faculty',
  teacher: 'faculty',
  instructors: 'faculty',
  programs: 'course',
  program: 'course',
  courses: 'course',
  majors: 'course',
  degrees: 'course',
  jobs: 'placement',
  job: 'placement',
  placements: 'placement',
  hiring: 'placement',
  recruiting: 'placement',
  scholarships: 'scholarship',
  stipend: 'scholarship',
  waiver: 'scholarship',
  timings: 'timing',
  hours: 'timing',
  hour: 'timing',
  open: 'timing',
  opens: 'timing',
  closes: 'timing',
  location: 'address',
  locate: 'address',
  located: 'address',
  phone: 'contact',
  number: 'contact',
  email: 'contact',
  call: 'contact',
  reach: 'contact',
  remote: 'online',
  virtual: 'online',
  recorded: 'record',
  recording: 'record',
  recordings: 'record',
  installments: 'installment',
  emi: 'installment',
  salary: 'package',
  salaries: 'package',
  ctc: 'package',
  btech: 'btech',
  mtech: 'mtech',
  cgpa: 'gpa',
};

export interface PreprocessedText {
  normalized: string;
  tokens: string[];
  filteredTokens: string[];
  stemmedTokens: string[];
}

export interface MatchCandidate {
  id: string;
  category: FaqCategory;
  question: string;
  similarity: number;
}

export interface ChatMatchResult {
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
  debug: {
    originalQuery: string;
    tokens: string[];
    filteredTokens: string[];
    stemmedTokens: string[];
    topMatches: MatchCandidate[];
  };
}

export const DEFAULT_SIMILARITY_THRESHOLD = parseThresholdEnv(
  process.env.SIMILARITY_THRESHOLD,
  0.22
);

function parseThresholdEnv(raw: string | undefined, fallback: number): number {
  if (!raw) return fallback;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || parsed < 0 || parsed > 1) return fallback;
  return parsed;
}

/**
 * Cleans, tokenizes, removes stopwords, normalizes domain synonyms, and applies Porter stemming.
 */
export function preprocessText(input: string): PreprocessedText {
  const normalized = input
    .toLowerCase()
    .replace(/['’]s\b/g, '')
    .replace(/b\.tech/g, 'btech')
    .replace(/m\.tech/g, 'mtech')
    .replace(/b\.sc/g, 'bsc')
    .replace(/m\.sc/g, 'msc')
    .replace(/ph\.d/g, 'phd')
    .replace(/24\/7/g, 'emergency')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const rawTokens = tokenizer.tokenize(normalized) ?? [];
  const tokens = rawTokens.filter((token) => token.length > 0);

  const filteredTokens = tokens.filter((token) => {
    if (PRESERVED_TERMS.has(token)) return true;
    if (token.length < 2) return false;
    return !STOPWORDS.has(token);
  });

  const stemmedTokens = filteredTokens.map((token) => {
    const mapped = SYNONYM_MAP[token] ?? token;
    return stemmer.stem(mapped);
  });

  return {
    normalized,
    tokens,
    filteredTokens,
    stemmedTokens,
  };
}

interface IndexedDocument {
  faq: FaqItem;
  stemmedTokens: string[];
  tfIdfVector: Map<string, number>;
  magnitude: number;
}

class SmartFaqEngine {
  private readonly tfidf: natural.TfIdf;
  private readonly idfMap: Map<string, number>;
  private readonly documents: IndexedDocument[];

  constructor(faqs: FaqItem[]) {
    this.tfidf = new natural.TfIdf();
    this.idfMap = new Map<string, number>();

    const tokenizedDocs = faqs.map((faq) => {
      // Combine the question (weighted higher by duplication), category, and curated keywords
      const documentText = [
        faq.question,
        faq.question,
        faq.category,
        faq.keywords.join(' '),
      ].join(' ');
      const processed = preprocessText(documentText);
      return { faq, stemmedTokens: processed.stemmedTokens };
    });

    // Register every stemmed document inside Natural's TfIdf corpus
    tokenizedDocs.forEach((doc) => {
      this.tfidf.addDocument(doc.stemmedTokens);
    });

    // Cache vocabulary IDF weights directly from Natural's TfIdf instance
    const vocabulary = new Set<string>();
    tokenizedDocs.forEach((doc) => {
      doc.stemmedTokens.forEach((term) => vocabulary.add(term));
    });
    vocabulary.forEach((term) => {
      this.idfMap.set(term, this.tfidf.idf(term));
    });

    // Build L2-normalized TF-IDF vectors for every FAQ document
    this.documents = tokenizedDocs.map((doc) => {
      const vector = this.buildTfIdfVector(doc.stemmedTokens);
      const magnitude = this.computeMagnitude(vector);
      return {
        faq: doc.faq,
        stemmedTokens: doc.stemmedTokens,
        tfIdfVector: vector,
        magnitude,
      };
    });
  }

  private buildTfIdfVector(terms: string[]): Map<string, number> {
    const termCounts = new Map<string, number>();
    for (const term of terms) {
      termCounts.set(term, (termCounts.get(term) ?? 0) + 1);
    }

    const vector = new Map<string, number>();
    const totalTerms = terms.length || 1;

    termCounts.forEach((count, term) => {
      const idf = this.idfMap.get(term);
      if (idf === undefined) return;
      // Sublinear/normalized term frequency multiplied by corpus IDF
      const tf = count / totalTerms;
      vector.set(term, tf * idf);
    });

    return vector;
  }

  private computeMagnitude(vector: Map<string, number>): number {
    let sumSq = 0;
    vector.forEach((weight) => {
      sumSq += weight * weight;
    });
    return Math.sqrt(sumSq);
  }

  private cosineSimilarity(
    vecA: Map<string, number>,
    magA: number,
    vecB: Map<string, number>,
    magB: number
  ): number {
    if (magA === 0 || magB === 0) return 0;

    let dot = 0;
    const [smaller, larger] = vecA.size <= vecB.size ? [vecA, vecB] : [vecB, vecA];
    smaller.forEach((weight, term) => {
      const otherWeight = larger.get(term);
      if (otherWeight !== undefined) {
        dot += weight * otherWeight;
      }
    });

    return dot / (magA * magB);
  }

  public match(query: string, customThreshold?: number): ChatMatchResult {
    const threshold =
      customThreshold !== undefined &&
      Number.isFinite(customThreshold) &&
      customThreshold >= 0.05 &&
      customThreshold <= 0.95
        ? Number(customThreshold.toFixed(2))
        : DEFAULT_SIMILARITY_THRESHOLD;

    const processed = preprocessText(query);
    const queryVector = this.buildTfIdfVector(processed.stemmedTokens);
    const queryMagnitude = this.computeMagnitude(queryVector);

    const scored = this.documents
      .map((doc) => {
        const score = this.cosineSimilarity(
          queryVector,
          queryMagnitude,
          doc.tfIdfVector,
          doc.magnitude
        );
        return {
          faq: doc.faq,
          similarity: Number(score.toFixed(4)),
        };
      })
      .sort((a, b) => b.similarity - a.similarity);

    const topMatches: MatchCandidate[] = scored.slice(0, 3).map((item) => ({
      id: item.faq.id,
      category: item.faq.category,
      question: item.faq.question,
      similarity: item.similarity,
    }));

    const best = scored[0];
    const isMatched =
      processed.stemmedTokens.length > 0 &&
      best !== undefined &&
      best.similarity >= threshold;

    if (isMatched) {
      // Suggest 2 other relevant FAQs from top matches (excluding the matched one)
      const suggestions = scored
        .slice(1, 4)
        .filter((item) => item.similarity > 0.08)
        .slice(0, 2)
        .map((item) => ({
          id: item.faq.id,
          category: item.faq.category,
          question: item.faq.question,
          similarity: item.similarity,
        }));

      return {
        matched: true,
        answer: best.faq.answer,
        similarity: best.similarity,
        threshold,
        faq: {
          id: best.faq.id,
          category: best.faq.category,
          question: best.faq.question,
        },
        suggestions,
        debug: {
          originalQuery: query,
          tokens: processed.tokens,
          filteredTokens: processed.filteredTokens,
          stemmedTokens: processed.stemmedTokens,
          topMatches,
        },
      };
    }

    const fallbackSuggestions =
      topMatches.filter((m) => m.similarity > 0.05).length > 0
        ? topMatches.filter((m) => m.similarity > 0.05)
        : FAQ_DATASET.filter((faq) =>
            ['adm-1', 'fee-1', 'sch-1'].includes(faq.id)
          ).map((faq) => ({
            id: faq.id,
            category: faq.category,
            question: faq.question,
            similarity: 0,
          }));

    return {
      matched: false,
      answer:
        "I couldn't find a confident match for that question in Greenfield Institute's FAQ dataset. Try rephrasing with keywords about admissions, courses, fees, scholarships, exams, faculty, placements, timings, online classes, or contact info—or choose one of the suggestions below.",
      similarity: best ? best.similarity : 0,
      threshold,
      faq: null,
      suggestions: fallbackSuggestions,
      debug: {
        originalQuery: query,
        tokens: processed.tokens,
        filteredTokens: processed.filteredTokens,
        stemmedTokens: processed.stemmedTokens,
        topMatches,
      },
    };
  }
}

export const faqEngine = new SmartFaqEngine(FAQ_DATASET);
