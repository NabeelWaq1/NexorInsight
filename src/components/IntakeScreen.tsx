'use client';

import React, { useState } from 'react';
import { ContentDictionary, Language } from '../content/types';

interface IntakeScreenProps {
  content: ContentDictionary;
  selectedLanguage: Language;
  onLanguageChange?: (lang: Language) => void;
  onBegin: (participantData: { name: string; organization: string }) => Promise<{ success: boolean; error?: string } | void> | void;
  onConfirmOtherLanguage?: (languageName: string) => Promise<void>;
  isTranslatingOtherLang?: boolean;
  translationNotice?: string | null;
  isOtherLangConfirmed?: boolean;
}

export const IntakeScreen: React.FC<IntakeScreenProps> = ({
  content,
  selectedLanguage,
  onLanguageChange,
  onBegin,
  onConfirmOtherLanguage,
  isTranslatingOtherLang = false,
  translationNotice = null,
  isOtherLangConfirmed = false,
}) => {
  const [participantNumber, setParticipantNumber] = useState('');
  const [organization, setOrganization] = useState('');
  const [typedLanguage, setTypedLanguage] = useState('');
  const [participantIdError, setParticipantIdError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isFormValid = participantNumber.trim().length > 0 && organization.trim().length > 0;
  const isOtherPending = selectedLanguage === 'other' && !isOtherLangConfirmed;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFormValid || isOtherPending || isSubmitting) {
      return;
    }
    setParticipantIdError(null);
    setIsSubmitting(true);
    try {
      const res = await onBegin({ name: participantNumber.trim(), organization: organization.trim() });
      if (res && !res.success) {
        setParticipantIdError(res.error || 'This participant number has already been used. Please check your number and try again.');
      }
    } catch {
      setParticipantIdError('An error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmLangClick = async () => {
    if (onConfirmOtherLanguage && typedLanguage.trim()) {
      await onConfirmOtherLanguage(typedLanguage.trim());
    }
  };

  return (
    <div className="w-full max-w-xl mx-auto px-6 py-12 sm:py-16">
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Language Selector Dropdown */}
        <div>
          <label
            htmlFor="intake-lang-select"
            className="block text-xs font-bold uppercase tracking-wider font-['Bricolage_Grotesque',sans-serif] text-[#0B4A46] mb-2"
          >
            Language
          </label>
          <select
            id="intake-lang-select"
            value={selectedLanguage}
            onChange={(e) => onLanguageChange && onLanguageChange(e.target.value as Language)}
            className="w-full bg-white text-sm font-['Instrument_Sans',sans-serif] text-[#0B4A46] border border-[#0B4A46]/20 rounded-xl px-4 py-3.5 focus:outline-none focus:ring-2 focus:ring-[#FFD600] cursor-pointer"
          >
            <option value="en" className="bg-white text-[#0B4A46]">English</option>
            <option value="sv" className="bg-white text-[#0B4A46]">Svenska (Swedish)</option>
            <option value="ar" className="bg-white text-[#0B4A46]">العربية (Arabic)</option>
            <option value="so" className="bg-white text-[#0B4A46]">Soomaali (Somali)</option>
            <option value="fa" className="bg-white text-[#0B4A46]">فارسی (Persian/Dari)</option>
            <option value="ku" className="bg-white text-[#0B4A46]">کوردی (Kurdish)</option>
            <option value="pl" className="bg-white text-[#0B4A46]">Polski (Polish)</option>
            <option value="fi" className="bg-white text-[#0B4A46]">Suomi (Finnish)</option>
            <option value="other" className="bg-white text-[#0B4A46]">Other language</option>
          </select>
        </div>
        <div className="space-y-3">
          <div className="space-y-1.5">
            <h3 className="text-xs font-bold uppercase tracking-wider font-['Bricolage_Grotesque',sans-serif] text-[#0B4A46]">
              Your participant number
            </h3>
            <p className="text-xs sm:text-sm font-['Instrument_Sans',sans-serif] text-[#0B4A46] leading-relaxed font-light">
              You have been given a unique Nexor participant number. This number allows your responses to be connected to the Nexor process without the AI needing your name or other personal details. Enter your participant number below to begin.
            </p>
          </div>
          <label
            htmlFor="participant-number-input"
            className="sr-only"
          >
            Your Participant Number
          </label>
          <input
            id="participant-number-input"
            type="text"
            required
            value={participantNumber}
            onChange={(e) => {
              setParticipantNumber(e.target.value);
              if (participantIdError) setParticipantIdError(null);
            }}
            placeholder="Enter your participant number."
            className="w-full bg-white border border-[#0B4A46]/20 rounded-xl px-4 py-3.5 text-base font-['Instrument_Sans',sans-serif] text-[#0B4A46] placeholder-[#00514B]/60 focus:outline-none focus:ring-2 focus:ring-[#FFD600] transition-all shadow-xs"
          />
          {participantIdError && (
            <p className="mt-2 text-xs font-semibold text-[#0B4A46] bg-white border border-[#FFD600] px-3.5 py-2.5 rounded-lg flex items-center gap-2">
              <span>⚠️</span> {participantIdError}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="participant-org"
            className="block text-xs font-bold uppercase tracking-wider font-['Bricolage_Grotesque',sans-serif] text-[#0B4A46] mb-2"
          >
            Organization
          </label>
          <input
            id="participant-org"
            type="text"
            required
            value={organization}
            onChange={(e) => setOrganization(e.target.value)}
            placeholder="Enter your organization name."
            className="w-full bg-white border border-[#0B4A46]/20 rounded-xl px-4 py-3.5 text-base font-['Instrument_Sans',sans-serif] text-[#0B4A46] placeholder-[#00514B]/60 focus:outline-none focus:ring-2 focus:ring-[#FFD600] transition-all shadow-xs"
          />
        </div>

        {/* Other Language Input Step */}
        {selectedLanguage === 'other' && (
          <div className="bg-white border border-[#0B4A46]/20 rounded-xl p-5 shadow-xs space-y-3">
            <label
              htmlFor="other-language-name"
              className="block text-xs font-bold uppercase tracking-wider font-['Bricolage_Grotesque',sans-serif] text-[#0B4A46]"
            >
              Specify Your Language
            </label>
            <p className="text-xs font-['Instrument_Sans',sans-serif] text-[#0B4A46]">
              Please type your language (e.g. German, Portuguese, French, Japanese...) before beginning:
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                id="other-language-name"
                type="text"
                value={typedLanguage}
                onChange={(e) => setTypedLanguage(e.target.value)}
                placeholder="e.g. German, Portuguese, French, Japanese..."
                className="flex-1 bg-white border border-[#0B4A46]/20 rounded-lg px-4 py-2.5 text-sm font-['Instrument_Sans',sans-serif] text-[#0B4A46] focus:outline-none focus:ring-2 focus:ring-[#FFD600]"
              />
              <button
                type="button"
                id="confirm-language-btn"
                onClick={handleConfirmLangClick}
                disabled={!typedLanguage.trim() || isTranslatingOtherLang}
                className="px-5 py-2.5 bg-[#FCD600] hover:bg-[#E5C200] text-[#00514B] text-xs font-bold uppercase tracking-wider font-['Bricolage_Grotesque',sans-serif] rounded-lg disabled:opacity-50 transition-colors cursor-pointer"
              >
                {isTranslatingOtherLang ? 'Translating...' : 'Confirm Language'}
              </button>
            </div>

            {translationNotice && (
              <div className="mt-2 text-xs font-['Instrument_Sans',sans-serif] text-[#0B4A46] bg-[#FFD600]/20 p-3 rounded-lg border border-[#0B4A46]/20">
                ⚠️ {translationNotice}
              </div>
            )}
          </div>
        )}

        <div className="pt-4">
          <button
            type="submit"
            disabled={!isFormValid || isOtherPending || isSubmitting}
            className="w-full sm:w-auto px-8 py-3.5 bg-[#FCD600] hover:bg-[#E5C200] text-[#00514B] font-bold text-sm uppercase tracking-wider rounded-xl transition-all focus:outline-none focus:ring-2 focus:ring-[#FFD600] focus:ring-offset-2 focus:ring-offset-[#0B4A46] cursor-pointer disabled:opacity-50 shadow-md"
          >
            {isSubmitting ? 'CHECKING...' : 'CONTINUE \u2192'}
          </button>
          {isOtherPending && (
            <p className="mt-2 text-xs font-['Instrument_Sans',sans-serif] text-[#0B4A46]">
              * Please confirm your language above before clicking Continue.
            </p>
          )}
        </div>
      </form>
    </div>
  );
};
