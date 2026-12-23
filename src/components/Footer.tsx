import { Logo } from './Logo';

interface FooterProps {
  onNavigateHome: (sectionId?: string) => void;
  onStartChat: () => void;
}

export function Footer({ onNavigateHome, onStartChat }: FooterProps) {
  return (
    <footer className="border-t border-[#D8E6DC] bg-[#F6FAF7]">
      <div className="mx-auto max-w-[1200px] px-5 py-14 sm:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <Logo />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#3C5649]">
              An educational FAQ assistant built for Greenfield Institute of Technology &amp; Sciences.
              Every reply is retrieved directly from our verified dataset using Natural NLP preprocessing,
              TF-IDF vectorization, and cosine similarity.
            </p>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-sm font-semibold text-[#10261D]">Navigation</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#3C5649]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateHome('top')}
                  className="cursor-pointer transition-colors hover:text-[#113D2C]"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateHome('features')}
                  className="cursor-pointer transition-colors hover:text-[#113D2C]"
                >
                  Features
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateHome('how-it-works')}
                  className="cursor-pointer transition-colors hover:text-[#113D2C]"
                >
                  How It Works
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateHome('faq-library')}
                  className="cursor-pointer transition-colors hover:text-[#113D2C]"
                >
                  FAQ Library
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onStartChat}
                  className="cursor-pointer font-medium text-[#113D2C] transition-colors hover:underline"
                >
                  Open Chatbot
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h3 className="text-sm font-semibold text-[#10261D]">Greenfield Institute</h3>
            <address className="mt-4 space-y-2 text-sm not-italic text-[#3C5649]">
              <p>420 Oakridge Avenue, Academic Park</p>
              <p>Portland, OR 97205</p>
              <p className="pt-1 tabular-nums">Phone: (555) 234-8800</p>
              <p>Email: info@greenfield.edu</p>
            </address>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-[#D8E6DC] pt-6 text-xs text-[#5A7366] sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} SmartFAQ · Greenfield Institute of Technology &amp; Sciences</p>
          <p>Built for CodeAlpha Artificial Intelligence Internship — Task 2: Chatbot for FAQs</p>
        </div>
      </div>
    </footer>
  );
}
