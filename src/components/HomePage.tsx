import { useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  MessageSquare,
  Search,
} from 'lucide-react';
import type { FaqCategory, FaqItem } from '../types/faq';

interface HomePageProps {
  faqs: FaqItem[];
  categories: FaqCategory[];
  similarityThreshold: number;
  isLoadingFaqs: boolean;
  faqsError: string | null;
  onStartChat: (prefillQuestion?: string) => void;
  onRetryFaqs: () => void;
}

const HOW_IT_WORKS_STEPS = [
  {
    number: '01',
    title: 'Ask in Plain Language',
    description:
      'Type any student or parent question about admissions, tuition, scholarships, exams, placements, or campus timings.',
    sampleLabel: 'Input',
    sampleValue: '"Can I pay my college fees in installments?"',
  },
  {
    number: '02',
    title: 'Preprocess with Natural NLP',
    description:
      'The backend lowercases and cleans text, tokenizes words, removes filler stop words, normalizes synonyms, and applies Porter stemming.',
    sampleLabel: 'Stems',
    sampleValue: '["pai", "fee", "instal"]',
  },
  {
    number: '03',
    title: 'TF-IDF & Cosine Scoring',
    description:
      'Both your question and all verified FAQs are mapped into TF-IDF vectors to measure directional cosine similarity.',
    sampleLabel: 'Top Score',
    sampleValue: '0.8417 cosine similarity (threshold ≥ 0.22)',
  },
  {
    number: '04',
    title: 'Verified Answer Returned',
    description:
      'If the top FAQ crosses the similarity threshold, its exact predefined answer is returned—otherwise, a helpful fallback suggests related topics.',
    sampleLabel: 'Matched FAQ',
    sampleValue: 'Fees · Installment payment options',
  },
];

const QUICK_STARTERS = [
  'How can I apply for admission?',
  'What is the annual tuition fee?',
  'What scholarships are available?',
  'What is the placement record?',
];

export function HomePage({
  faqs,
  categories,
  similarityThreshold,
  isLoadingFaqs,
  faqsError,
  onStartChat,
  onRetryFaqs,
}: HomePageProps) {
  const [selectedCategory, setSelectedCategory] = useState<'All' | FaqCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedFaqId, setExpandedFaqId] = useState<string | null>(null);
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [atriumImgFailed, setAtriumImgFailed] = useState(false);

  const filteredFaqs = faqs.filter((faq) => {
    const matchesCategory = selectedCategory === 'All' || faq.category === selectedCategory;
    const trimmed = searchQuery.trim().toLowerCase();
    const matchesSearch =
      trimmed.length === 0 ||
      faq.question.toLowerCase().includes(trimmed) ||
      faq.answer.toLowerCase().includes(trimmed) ||
      faq.category.toLowerCase().includes(trimmed);
    return matchesCategory && matchesSearch;
  });

  const visibleFaqs =
    selectedCategory === 'All' && searchQuery.trim().length === 0
      ? filteredFaqs.slice(0, 8)
      : filteredFaqs;

  const scrollToLibrary = () => {
    const el = document.getElementById('faq-library');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <main id="top" className="bg-white">
      {/* Hero Section */}
      <section className="mx-auto max-w-[1200px] px-5 pt-10 pb-14 sm:px-8 lg:pt-16 lg:pb-18">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Content */}
          <div className="flex flex-col justify-center lg:col-span-6">
            <p className="text-sm font-medium text-[#236B4F]">
              Greenfield Institute of Technology &amp; Sciences
            </p>

            <h1
              className="mt-4 font-display text-[clamp(2.35rem,4.4vw,3.65rem)] font-bold leading-[1.08] tracking-tight text-[#10261D]"
              style={{ textWrap: 'balance' }}
            >
              Get Answers Instantly with SmartFAQ
            </h1>

            <p className="mt-5 max-w-[54ch] text-base leading-relaxed text-[#3C5649] sm:text-[17px]">
              An intelligent campus FAQ assistant powered by Natural NLP preprocessing,
              TF-IDF vectorization, and cosine similarity matching. Every response comes
              straight from verified institutional records—fast, transparent, and accurate.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={() => onStartChat()}
                className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#113D2C] px-6 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#0B261B] whitespace-nowrap shrink-0"
              >
                <MessageSquare className="h-4 w-4" />
                Start Chatting
              </button>

              <button
                type="button"
                onClick={scrollToLibrary}
                className="inline-flex cursor-pointer items-center gap-1.5 border-b border-[#BBD3C2] pb-0.5 text-sm font-medium text-[#113D2C] transition-colors hover:border-[#113D2C] whitespace-nowrap shrink-0"
              >
                Browse FAQ Library
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="mt-9 border-t border-[#D8E6DC] pt-5">
              <p className="text-xs font-medium text-[#5A7366]">Try a common question</p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {QUICK_STARTERS.map((starter) => (
                  <button
                    key={starter}
                    type="button"
                    onClick={() => onStartChat(starter)}
                    className="cursor-pointer rounded-lg border border-[#D8E6DC] bg-[#F6FAF7] px-3 py-1.5 text-left text-xs font-medium text-[#10261D] transition-colors hover:border-[#236B4F] hover:bg-[#EAF3EC]"
                  >
                    {starter}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Architectural Image */}
          <div className="lg:col-span-6">
            <div className="relative h-full min-h-[300px] overflow-hidden rounded-2xl bg-[#EAF3EC] shadow-sm sm:min-h-[360px]">
              {!heroImgFailed ? (
                <img
                  src="/src/assets/images/hero_campus_library_1798035410161.jpg"
                  alt="Greenfield Institute modern white and glass campus library surrounded by green trees and lawns"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="h-full w-full object-cover aspect-[4/3] lg:aspect-auto"
                />
              ) : (
                <div className="flex h-full min-h-[320px] flex-col items-center justify-center bg-gradient-to-br from-[#EAF3EC] via-[#F6FAF7] to-[#D8E6DC] p-8 text-center">
                  <MessageSquare className="h-10 w-10 text-[#113D2C]" />
                  <p className="mt-3 font-display text-lg font-semibold text-[#10261D]">
                    Greenfield Campus Knowledge Base
                  </p>
                  <p className="mt-1 text-sm text-[#3C5649]">
                    Instant answers across admissions, fees, courses, and student life.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Full-Width Key Facts Strip */}
        <div className="mt-12 grid grid-cols-2 gap-6 border-y border-[#D8E6DC] py-6 sm:grid-cols-4">
          <div>
            <p className="font-display text-2xl font-bold text-[#113D2C] tabular-nums">
              {faqs.length > 0 ? faqs.length : 40}
            </p>
            <p className="mt-1 text-xs font-medium text-[#5A7366]">Verified FAQ entries</p>
          </div>
          <div>
            <p className="font-display text-2xl font-bold text-[#113D2C] tabular-nums">
              {categories.length > 0 ? categories.length : 10}
            </p>
            <p className="mt-1 text-xs font-medium text-[#5A7366]">Campus departments</p>
          </div>
          <div>
            <p className="font-display text-2xl font-bold text-[#113D2C] tabular-nums">
              {Math.round(similarityThreshold * 100)}%
            </p>
            <p className="mt-1 text-xs font-medium text-[#5A7366]">Default match threshold</p>
          </div>
          <div>
            <p className="font-display text-2xl font-bold text-[#113D2C]">TF-IDF</p>
            <p className="mt-1 text-xs font-medium text-[#5A7366]">Cosine similarity engine</p>
          </div>
        </div>
      </section>

      {/* Features Section — Asymmetric Editorial Bento */}
      <section id="features" className="border-t border-[#D8E6DC] bg-[#F6FAF7] py-16 sm:py-20">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
          <div className="max-w-2xl">
            <h2 className="font-display text-[clamp(1.75rem,3vw,2.35rem)] font-bold tracking-tight text-[#10261D]">
              Designed for reliable, verifiable answers
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#3C5649]">
              Instead of guessing with a generative model, SmartFAQ matches every student question
              directly against curated institutional policies using classic Natural Language Processing.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Wide Primary Feature */}
            <div className="flex flex-col justify-between rounded-2xl border border-[#D8E6DC] bg-white p-7 lg:col-span-7">
              <div>
                <p className="text-xs font-medium text-[#236B4F]">Core NLP Retrieval</p>
                <h3 className="mt-2 font-display text-xl font-bold text-[#10261D]">
                  TF-IDF Vectorization &amp; Cosine Similarity
                </h3>
                <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-[#3C5649]">
                  On startup, the Express backend preprocesses all 40 FAQ documents with the
                  Natural library, builds corpus IDF weights, and caches normalized TF-IDF vectors.
                  Incoming queries are scored in milliseconds by comparing vector angles.
                </p>
              </div>

              {/* Clean Illustrative Score Comparison */}
              <div className="mt-7 space-y-3 border-t border-[#D8E6DC] pt-5">
                <div>
                  <div className="flex items-center justify-between text-xs text-[#3C5649]">
                    <span className="truncate pr-3 font-medium text-[#10261D]">
                      Can I pay my college fees in installments?
                    </span>
                    <span className="font-mono font-medium text-[#113D2C] tabular-nums shrink-0">
                      0.84
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#EAF3EC]">
                    <div className="h-full rounded-full bg-[#113D2C]" style={{ width: '84%' }} />
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between text-xs text-[#5A7366]">
                    <span className="truncate pr-3">What is the annual tuition fee structure?</span>
                    <span className="font-mono tabular-nums shrink-0">0.41</span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#EAF3EC]">
                    <div className="h-full rounded-full bg-[#87B398]" style={{ width: '41%' }} />
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between text-xs text-[#5A7366]">
                    <span className="truncate pr-3">What payment methods are accepted?</span>
                    <span className="font-mono tabular-nums shrink-0">0.29</span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#EAF3EC]">
                    <div className="h-full rounded-full bg-[#BBD3C2]" style={{ width: '29%' }} />
                  </div>
                </div>
              </div>
            </div>

            {/* Right Feature Card */}
            <div className="flex flex-col justify-between rounded-2xl border border-[#D8E6DC] bg-[#113D2C] p-7 text-white lg:col-span-5">
              <div>
                <p className="text-xs font-medium text-[#BBD3C2]">Quality Safeguard</p>
                <h3 className="mt-2 font-display text-xl font-bold tracking-tight">
                  Configurable Similarity Threshold
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#D8E6DC]">
                  Adjust the minimum cosine similarity score via environment configuration or right
                  inside the chatbot sidebar. Off-topic questions safely trigger a friendly fallback
                  instead of returning a misleading answer.
                </p>
              </div>
              <div className="mt-8 border-t border-white/15 pt-5">
                <p className="font-mono text-xs text-[#BBD3C2]">
                  Default threshold: {similarityThreshold.toFixed(2)}
                </p>
                <p className="mt-1.5 text-sm text-[#EAF3EC]">
                  &ldquo;Try rephrasing with keywords about admissions, fees, scholarships, or exams.&rdquo;
                </p>
              </div>
            </div>

            {/* Bottom Row: Editorial Campus Image + Secondary Features */}
            <div className="overflow-hidden rounded-2xl border border-[#D8E6DC] bg-[#EAF3EC] lg:col-span-5">
              {!atriumImgFailed ? (
                <img
                  src="/src/assets/images/campus_study_hub_1798035409580.jpg"
                  alt="Students studying inside the sunlit Greenfield Institute atrium lined with tall windows and indoor plants"
                  referrerPolicy="no-referrer"
                  onError={() => setAtriumImgFailed(true)}
                  className="h-full min-h-[220px] w-full object-cover aspect-[16/9] lg:aspect-auto"
                />
              ) : (
                <div className="flex h-full min-h-[220px] items-center justify-center bg-[#EAF3EC] p-6 text-center text-sm font-medium text-[#113D2C]">
                  Greenfield Student Center &amp; Study Commons
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:col-span-7">
              <div className="rounded-2xl border border-[#D8E6DC] bg-white p-6">
                <p className="text-xs font-medium text-[#236B4F]">Complete Coverage</p>
                <h3 className="mt-2 font-display text-lg font-bold text-[#10261D]">
                  10 Campus Topic Areas
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#3C5649]">
                  Covers admissions, courses, tuition fees, scholarships, exams, faculty,
                  placements, campus timings, online classes, and department contacts.
                </p>
              </div>

              <div className="rounded-2xl border border-[#D8E6DC] bg-white p-6">
                <p className="text-xs font-medium text-[#236B4F]">Transparent Matching</p>
                <h3 className="mt-2 font-display text-lg font-bold text-[#10261D]">
                  Inspectable NLP Pipeline
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#3C5649]">
                  Every chatbot reply includes an optional match inspector showing tokenized words,
                  Porter stems, similarity score, and top candidate questions.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="border-t border-[#D8E6DC] bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-xl">
              <h2 className="font-display text-[clamp(1.75rem,3vw,2.35rem)] font-bold tracking-tight text-[#10261D]">
                How SmartFAQ answers your question
              </h2>
              <p className="mt-3 text-base text-[#3C5649]">
                Four deterministic NLP steps turn a casual question into the closest verified FAQ.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onStartChat('Can I pay my college fees in installments?')}
              className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-semibold text-[#113D2C] hover:underline whitespace-nowrap shrink-0"
            >
              Test this example live
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
            {HOW_IT_WORKS_STEPS.map((step) => (
              <div key={step.number} className="flex flex-col border-t border-[#113D2C]/20 pt-5">
                <span className="font-mono text-sm font-medium text-[#236B4F] tabular-nums">
                  {step.number}
                </span>
                <h3 className="mt-3 font-display text-lg font-bold text-[#10261D]">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#3C5649]">{step.description}</p>
                <div className="mt-5 rounded-lg bg-[#F6FAF7] px-3.5 py-2.5 text-xs">
                  <span className="font-medium text-[#5A7366]">{step.sampleLabel}: </span>
                  <span className="font-mono text-[#10261D] break-words">{step.sampleValue}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Searchable FAQ Library Section */}
      <section id="faq-library" className="border-t border-[#D8E6DC] bg-[#F6FAF7] py-16 sm:py-20">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-xl">
              <h2 className="font-display text-[clamp(1.75rem,3vw,2.35rem)] font-bold tracking-tight text-[#10261D]">
                Explore the FAQ dataset
              </h2>
              <p className="mt-2.5 text-base text-[#3C5649]">
                Browse all {faqs.length || 40} predefined questions by department or search for a topic.
                Select any question to ask it directly in the chatbot.
              </p>
            </div>

            <div className="relative w-full lg:w-80">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#5A7366]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search admissions, fees, hostel..."
                aria-label="Search FAQs"
                className="w-full rounded-lg border border-[#D8E6DC] bg-white py-2.5 pr-4 pl-10 text-sm text-[#10261D] placeholder:text-[#5A7366] transition-colors focus:border-[#236B4F] focus:outline-none"
              />
            </div>
          </div>

          {/* Interactive Category Filter Buttons */}
          <div
            className="mt-8 flex flex-wrap gap-2"
            role="group"
            aria-label="Filter FAQs by category"
          >
            {(['All', ...categories] as Array<'All' | FaqCategory>).map((cat) => {
              const isActive = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(cat);
                    setExpandedFaqId(null);
                  }}
                  className={`cursor-pointer rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-[#113D2C] text-white'
                      : 'border border-[#D8E6DC] bg-white text-[#3C5649] hover:border-[#236B4F] hover:text-[#10261D]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* Results Area */}
          <div className="mt-7">
            {isLoadingFaqs ? (
              <div className="rounded-xl border border-[#D8E6DC] bg-white p-8 text-center text-sm text-[#5A7366]">
                Loading verified FAQ dataset...
              </div>
            ) : faqsError ? (
              <div className="rounded-xl border border-red-200 bg-white p-8 text-center">
                <p className="text-sm text-red-700">{faqsError}</p>
                <button
                  type="button"
                  onClick={onRetryFaqs}
                  className="mt-3 cursor-pointer rounded-lg bg-[#113D2C] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0B261B]"
                >
                  Retry loading FAQs
                </button>
              </div>
            ) : visibleFaqs.length === 0 ? (
              <div className="rounded-xl border border-[#D8E6DC] bg-white p-8 text-center">
                <p className="text-sm text-[#3C5649]">
                  No FAQs matched &ldquo;{searchQuery}&rdquo;. Try another keyword or open the chatbot.
                </p>
                <button
                  type="button"
                  onClick={() => onStartChat(searchQuery)}
                  className="mt-4 cursor-pointer rounded-lg bg-[#113D2C] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0B261B]"
                >
                  Ask SmartFAQ directly
                </button>
              </div>
            ) : (
              <div className="divide-y divide-[#D8E6DC] overflow-hidden rounded-2xl border border-[#D8E6DC] bg-white">
                {visibleFaqs.map((faq) => {
                  const isOpen = expandedFaqId === faq.id;
                  return (
                    <div key={faq.id} className="transition-colors hover:bg-[#F6FAF7]/60">
                      <button
                        type="button"
                        onClick={() => setExpandedFaqId(isOpen ? null : faq.id)}
                        className="flex w-full cursor-pointer items-start justify-between gap-4 px-5 py-4 text-left sm:px-6"
                        aria-expanded={isOpen}
                      >
                        <div className="min-w-0 flex-1">
                          <span className="text-xs font-medium text-[#236B4F]">{faq.category}</span>
                          <p className="mt-0.5 text-sm font-semibold text-[#10261D] sm:text-[15px]">
                            {faq.question}
                          </p>
                        </div>
                        <span className="mt-1 shrink-0 text-[#5A7366]">
                          {isOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                        </span>
                      </button>

                      {isOpen && (
                        <div className="px-5 pb-5 sm:px-6 animate-fade-in">
                          <p className="max-w-3xl text-sm leading-relaxed text-[#3C5649]">
                            {faq.answer}
                          </p>
                          <button
                            type="button"
                            onClick={() => onStartChat(faq.question)}
                            className="mt-3 inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-[#113D2C] hover:underline"
                          >
                            Test this in SmartFAQ Chatbot
                            <ArrowRight className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {selectedCategory === 'All' &&
              searchQuery.trim().length === 0 &&
              faqs.length > 8 && (
                <div className="mt-5 flex items-center justify-between text-xs text-[#5A7366]">
                  <p className="tabular-nums">
                    Showing 8 of {faqs.length} FAQs. Select a department tab above to inspect all entries.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSelectedCategory('Admissions')}
                    className="cursor-pointer font-medium text-[#113D2C] hover:underline"
                  >
                    Filter by category
                  </button>
                </div>
              )}
          </div>
        </div>
      </section>

      {/* Closing CTA Section */}
      <section className="border-t border-[#D8E6DC] bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
          <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-[#113D2C] px-7 py-10 text-white sm:flex-row sm:items-center sm:px-10 sm:py-12">
            <div className="max-w-xl">
              <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
                Ready to test SmartFAQ?
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#D8E6DC] sm:text-base">
                Open the interactive chatbot to ask questions in your own words, inspect TF-IDF
                tokens, and adjust the cosine similarity threshold in real time.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onStartChat()}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-white px-6 py-3 text-sm font-semibold text-[#113D2C] transition-colors hover:bg-[#EAF3EC] whitespace-nowrap shrink-0"
            >
              Start Chatting
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
