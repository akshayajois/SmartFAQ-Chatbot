import { useCallback, useEffect, useState } from 'react';
import { fetchFaqs } from './api/smartFaqApi';
import { ChatbotPage } from './components/ChatbotPage';
import { Footer } from './components/Footer';
import { HomePage } from './components/HomePage';
import { Navbar, type AppView } from './components/Navbar';
import type { FaqCategory, FaqItem } from './types/faq';

export default function App() {
  const [activeView, setActiveView] = useState<AppView>(() =>
    window.location.hash === '#chat' ? 'chat' : 'home'
  );
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [categories, setCategories] = useState<FaqCategory[]>([]);
  const [similarityThreshold, setSimilarityThreshold] = useState<number>(0.22);
  const [isLoadingFaqs, setIsLoadingFaqs] = useState<boolean>(true);
  const [faqsError, setFaqsError] = useState<string | null>(null);
  const [initialChatQuestion, setInitialChatQuestion] = useState<string | null>(null);

  const loadFaqs = useCallback(async () => {
    setIsLoadingFaqs(true);
    setFaqsError(null);
    try {
      const data = await fetchFaqs();
      setFaqs(data.faqs);
      setCategories(data.categories);
      setSimilarityThreshold(data.similarityThreshold);
    } catch (error) {
      setFaqsError(
        error instanceof Error
          ? error.message
          : 'Could not load the FAQ dataset from the backend server.'
      );
    } finally {
      setIsLoadingFaqs(false);
    }
  }, []);

  useEffect(() => {
    void loadFaqs();
  }, [loadFaqs]);

  useEffect(() => {
    const handleHashChange = () => {
      setActiveView(window.location.hash === '#chat' ? 'chat' : 'home');
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const handleNavigateHome = (sectionId?: string) => {
    const wasChat = activeView === 'chat';
    setActiveView('home');

    if (sectionId && sectionId !== 'top') {
      window.history.replaceState(null, '', `#${sectionId}`);
      window.setTimeout(
        () => {
          document.getElementById(sectionId)?.scrollIntoView({
            behavior: 'smooth',
            block: 'start',
          });
        },
        wasChat ? 60 : 0
      );
    } else {
      window.history.replaceState(null, '', '#home');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleStartChat = (prefillQuestion?: string) => {
    if (prefillQuestion && prefillQuestion.trim().length > 0) {
      setInitialChatQuestion(prefillQuestion.trim());
    }
    setActiveView('chat');
    window.history.replaceState(null, '', '#chat');
    window.scrollTo({ top: 0 });
  };

  const handleConsumeInitialQuestion = useCallback(() => {
    setInitialChatQuestion(null);
  }, []);

  return (
    <div className="min-h-screen bg-white text-[#10261D]">
      <Navbar
        activeView={activeView}
        onNavigateHome={handleNavigateHome}
        onStartChat={() => handleStartChat()}
      />

      {activeView === 'home' ? (
        <>
          <HomePage
            faqs={faqs}
            categories={categories}
            similarityThreshold={similarityThreshold}
            isLoadingFaqs={isLoadingFaqs}
            faqsError={faqsError}
            onStartChat={handleStartChat}
            onRetryFaqs={() => void loadFaqs()}
          />
          <Footer
            onNavigateHome={handleNavigateHome}
            onStartChat={() => handleStartChat()}
          />
        </>
      ) : (
        <ChatbotPage
          faqs={faqs}
          categories={categories}
          defaultThreshold={similarityThreshold}
          initialQuestion={initialChatQuestion}
          onConsumeInitialQuestion={handleConsumeInitialQuestion}
        />
      )}
    </div>
  );
}
