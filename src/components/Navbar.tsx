import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { Logo } from './Logo';

export type AppView = 'home' | 'chat';

interface NavbarProps {
  activeView: AppView;
  onNavigateHome: (sectionId?: string) => void;
  onStartChat: () => void;
}

const NAV_LINKS: Array<{ label: string; sectionId: string }> = [
  { label: 'Home', sectionId: 'top' },
  { label: 'Features', sectionId: 'features' },
  { label: 'How It Works', sectionId: 'how-it-works' },
  { label: 'FAQ Library', sectionId: 'faq-library' },
];

export function Navbar({ activeView, onNavigateHome, onStartChat }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = (sectionId: string) => {
    setMobileOpen(false);
    onNavigateHome(sectionId);
  };

  const handleChatClick = () => {
    setMobileOpen(false);
    onStartChat();
  };

  return (
    <header className="sticky top-0 z-40 h-16 w-full border-b border-[#D8E6DC]/90 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-full max-w-[1200px] items-center justify-between gap-8 px-5 sm:px-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleLinkClick('top')}
          className="cursor-pointer whitespace-nowrap shrink-0 rounded-md transition-opacity hover:opacity-85"
          aria-label="SmartFAQ home"
        >
          <Logo />
        </button>

        {/* Zone 2: Clean Typography Navigation Links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#3C5649]" aria-label="Primary navigation">
          {NAV_LINKS.map((link) => {
            const isHomeActive = activeView === 'home' && link.sectionId === 'top';
            return (
              <button
                key={link.label}
                type="button"
                onClick={() => handleLinkClick(link.sectionId)}
                className={`cursor-pointer whitespace-nowrap shrink-0 border-b-2 py-1 transition-colors duration-150 ${
                  isHomeActive
                    ? 'border-[#113D2C] text-[#10261D]'
                    : 'border-transparent hover:border-[#BBD3C2] hover:text-[#10261D]'
                }`}
              >
                {link.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={handleChatClick}
            className={`hidden sm:inline-flex cursor-pointer items-center justify-center whitespace-nowrap shrink-0 rounded-lg px-4 py-2 text-sm font-semibold transition-colors duration-150 ${
              activeView === 'chat'
                ? 'bg-[#EAF3EC] text-[#113D2C] ring-1 ring-[#BBD3C2]'
                : 'bg-[#113D2C] text-white hover:bg-[#0B261B]'
            }`}
          >
            {activeView === 'chat' ? 'Chatbot Open' : 'Start Chatting'}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((open) => !open)}
            className="inline-flex md:hidden cursor-pointer h-10 w-10 items-center justify-center rounded-lg border border-[#D8E6DC] text-[#10261D] transition-colors hover:bg-[#F6FAF7]"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-b border-[#D8E6DC] bg-white px-5 py-4 shadow-sm animate-fade-in">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {NAV_LINKS.map((link) => (
              <button
                key={link.label}
                type="button"
                onClick={() => handleLinkClick(link.sectionId)}
                className="cursor-pointer rounded-lg px-3 py-2.5 text-left text-sm font-medium text-[#10261D] transition-colors hover:bg-[#F6FAF7]"
              >
                {link.label}
              </button>
            ))}
            <button
              type="button"
              onClick={handleChatClick}
              className="mt-2 cursor-pointer rounded-lg bg-[#113D2C] px-4 py-2.5 text-center text-sm font-semibold text-white transition-colors hover:bg-[#0B261B]"
            >
              Start Chatting
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
