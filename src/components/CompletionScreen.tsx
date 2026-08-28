'use client';

import React from 'react';
import { ContentDictionary } from '../content/types';

interface CompletionScreenProps {
  content: ContentDictionary;
}

export const CompletionScreen: React.FC<CompletionScreenProps> = ({ content }) => {
  return (
    <div className="w-full max-w-xl mx-auto px-6 py-16 sm:py-24 text-center my-auto space-y-6">
      <div className="w-16 h-16 rounded-full bg-[#FFD600] text-[#0B4A46] flex items-center justify-center mx-auto mb-6 shadow-md">
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
        </svg>
      </div>

      <span className="text-xs uppercase tracking-widest font-['Bricolage_Grotesque',sans-serif] text-[#0B4A46] font-bold block">
        {content.subtitle}
      </span>

      <h1 className="text-3xl sm:text-4xl lg:text-5xl font-normal font-['Instrument_Serif',serif] text-[#0B4A46] leading-tight">
        {content.completion.heading}
      </h1>

      <p className="text-base sm:text-lg text-[#0B4A46] leading-relaxed max-w-md mx-auto font-light">
        {content.completion.message}
      </p>
    </div>
  );
};
