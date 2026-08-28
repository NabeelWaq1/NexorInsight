'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Language } from '../content/types';

interface HeaderProps {
  currentLang?: Language;
  onLanguageChange?: (lang: Language) => void;
  showLangSelector?: boolean;
  isAdminPage?: boolean;
  onBeginConversation?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentLang = 'en',
  onLanguageChange,
  showLangSelector = false,
  isAdminPage = false,
  onBeginConversation,
}) => {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header 
      className={`w-full py-4 px-6 sm:px-10 sticky top-0 z-50 transition-colors duration-300 ${
        isScrolled 
          ? 'bg-[#186A64] border-b border-[#1A7C75] shadow-md' 
          : 'bg-[#0B4A46] border-b border-[#15635E]'
      }`}
    >
      <div className="max-w-3xl mx-auto flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Link href="/" className="flex items-center space-x-2 group focus:outline-none">
            <img
              src="/nexorlogotype_transparent.png"
              alt="Nexor"
              className="h-10 sm:h-12 w-auto object-contain"
            />
          </Link>
        </div>

        {!isAdminPage && showLangSelector && onLanguageChange && (
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <label htmlFor="header-lang-select" className="sr-only">
                Language
              </label>
              <select
                id="header-lang-select"
                value={currentLang}
                onChange={(e) => onLanguageChange(e.target.value as Language)}
                className="bg-[#083835] text-xs text-[#F5F1E7] border border-[#186A64] rounded-md px-2.5 py-1.5 focus:outline-none focus:border-[#FFD600] cursor-pointer"
              >
                <option value="en" className="bg-[#083835] text-[#F5F1E7]">English</option>
                <option value="sv" className="bg-[#083835] text-[#F5F1E7]">Svenska (Swedish)</option>
                <option value="ar" className="bg-[#083835] text-[#F5F1E7]">العربية (Arabic)</option>
                <option value="so" className="bg-[#083835] text-[#F5F1E7]">Soomaali (Somali)</option>
                <option value="fa" className="bg-[#083835] text-[#F5F1E7]">فارسی (Persian/Dari)</option>
                <option value="ku" className="bg-[#083835] text-[#F5F1E7]">کوردی (Kurdish)</option>
                <option value="pl" className="bg-[#083835] text-[#F5F1E7]">Polski (Polish)</option>
                <option value="fi" className="bg-[#083835] text-[#F5F1E7]">Suomi (Finnish)</option>
                <option value="other" className="bg-[#083835] text-[#F5F1E7]">Other language</option>
              </select>
            </div>
          </div>
        )}

        {onBeginConversation && (
          <button
            type="button"
            onClick={onBeginConversation}
            className="hidden sm:inline-flex bg-[#FFD600] hover:bg-[#ffde33] text-[#00514B] border-none rounded-full px-5 py-2 text-xs font-bold tracking-wider cursor-pointer font-['Bricolage_Grotesque',sans-serif] transition-colors uppercase shadow-sm focus:outline-none focus:ring-2 focus:ring-[#FFD600] focus:ring-offset-2 focus:ring-offset-[#0B4A46]"
          >
            Begin Conversation &rarr;
          </button>
        )}
      </div>
    </header>
  );
};
