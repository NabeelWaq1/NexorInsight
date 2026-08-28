'use client';

import React from 'react';
import { motion, Variants } from 'framer-motion';
import { ConstellationSymbol } from './ConstellationSymbol';

interface WelcomeScreenProps {
  onBeginConversation: () => void;
}

// Container animation for staggering children
const containerVariants: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
    },
  },
};

// Item animation for fade up
const itemVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } },
};

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onBeginConversation }) => {
  return (
    <motion.div 
      className="w-full max-w-[580px] md:max-w-[660px] lg:max-w-[720px] mx-auto px-6 sm:px-10 lg:px-12 pt-1 sm:pt-2 md:pt-3 pb-6 md:pb-8 text-left relative font-['Bricolage_Grotesque',sans-serif]"
      variants={containerVariants}
      initial="hidden"
      animate="show"
    >
      {/* Background node lines SVG */}
      <ConstellationSymbol className="absolute top-0 right-0 w-full h-[600px] lg:h-[700px] opacity-[0.4] z-0 pointer-events-none" />

      {/* HERO */}
      <motion.div variants={itemVariants} className="pt-2 sm:pt-4 lg:pt-6 pb-[22px] max-w-[540px] md:max-w-[600px] lg:max-w-[660px] relative z-10">
        <h1 className="text-[#0B4A46] text-3xl sm:text-[40px] lg:text-[48px] font-normal font-['Instrument_Serif',serif] mb-[10px] leading-[1.1] tracking-[-0.2px]">
          Welcome to Nexor Insight
        </h1>
        <p className="text-[#0B4A46] text-sm sm:text-[15px] lg:text-[16.5px] opacity-85 font-['Instrument_Sans',sans-serif]">
          A different way of listening to people at work.
        </p>
      </motion.div>

      {/* WHAT THIS IS */}
      <motion.div variants={itemVariants} className="flex pt-[24px] relative z-10">
        <div className="w-[20px] shrink-0 relative">
          <div className="absolute left-[9px] top-[4px] bottom-0 w-[1px] bg-[#0B4A46]/20"></div>
          <div className="absolute left-[5px] top-0 w-[9px] h-[9px] rounded-full bg-[#FFD600]"></div>
        </div>
        <div className="flex-1 max-w-[500px] md:max-w-[580px] lg:max-w-[640px] pb-[28px]">
          <div className="text-[#0B4A46] text-[11px] lg:text-[12px] font-semibold tracking-[1.3px] mb-[10px] font-['Bricolage_Grotesque',sans-serif] uppercase">
            WHAT THIS IS
          </div>
          <p className="text-[#0B4A46] text-[14.5px] lg:text-[15.5px] leading-[1.75] lg:leading-[1.8] opacity-[0.92] font-['Instrument_Sans',sans-serif] mb-[12px]">
            Nexor Insight helps organisations understand something that traditional surveys often struggle to capture: how people actually experience their own motivation, engagement and ability to contribute.
          </p>
          <p className="text-[#0B4A46] text-[14.5px] lg:text-[15.5px] leading-[1.75] lg:leading-[1.8] opacity-[0.92] font-['Instrument_Sans',sans-serif]">
            Instead of asking you to rate predefined statements, we invite you into a short qualitative conversation built around eight open questions.
          </p>
        </div>
      </motion.div>

      {/* HOW IT WORKS */}
      <motion.div variants={itemVariants} className="flex relative z-10">
        <div className="w-[20px] shrink-0 relative">
          <div className="absolute left-[9px] top-0 bottom-0 w-[1px] bg-[#0B4A46]/20"></div>
          <div className="absolute left-[5px] top-0 w-[9px] h-[9px] rounded-full bg-[#FFD600]"></div>
        </div>
        <div className="flex-1 max-w-[500px] md:max-w-[580px] lg:max-w-[640px] pb-[28px]">
          <div className="text-[#0B4A46] text-[11px] lg:text-[12px] font-semibold tracking-[1.3px] mb-[10px] font-['Bricolage_Grotesque',sans-serif] uppercase">
            HOW IT WORKS
          </div>
          <div className="flex gap-[11px] mb-[14px] items-start">
            <i className="ti ti-keyboard text-[#0B4A46] text-[18px] lg:text-[20px] mt-[2px] shrink-0" aria-hidden="true"></i>
            <p className="text-[#0B4A46] text-[14.5px] lg:text-[15.5px] leading-[1.75] lg:leading-[1.8] opacity-[0.92] font-['Instrument_Sans',sans-serif] m-0">
              You can respond in your own words, in the language you feel most comfortable using. You can type your answers or, if you prefer, simply speak them.
            </p>
          </div>
          <div className="flex gap-[11px] mb-[14px] items-start">
            <i className="ti ti-message-circle text-[#0B4A46] text-[18px] lg:text-[20px] mt-[2px] shrink-0" aria-hidden="true"></i>
            <p className="text-[#0B4A46] text-[14.5px] lg:text-[15.5px] leading-[1.75] lg:leading-[1.8] opacity-[0.92] font-['Instrument_Sans',sans-serif] m-0">
              As you respond, the AI may occasionally ask a short follow-up question, giving you an opportunity to clarify or reflect a little further on something you have said.
            </p>
          </div>
        </div>
      </motion.div>

      {/* Standalone Aside Line */}
      <motion.div variants={itemVariants} className="pl-[20px] text-[#0B4A46] text-[14px] lg:text-[15px] opacity-75 font-['Instrument_Sans',sans-serif] mb-[26px] relative z-10">
        There are no right or wrong answers.
      </motion.div>

      {/* Pull Quote */}
      <motion.div variants={itemVariants} className="pt-[10px] pb-[40px] text-center relative z-10">
        <p className="text-[#0B4A46] text-2xl sm:text-[28px] lg:text-[32px] font-normal italic leading-[1.4] max-w-[420px] md:max-w-[480px] lg:max-w-[540px] mx-auto font-['Instrument_Serif',serif] tracking-normal">
          What matters is your experience.
        </p>
      </motion.div>

      {/* WHY THIS MATTERS */}
      <motion.div variants={itemVariants} className="flex relative z-10">
        <div className="w-[20px] shrink-0 relative">
          <div className="absolute left-[9px] top-0 bottom-0 w-[1px] bg-[#0B4A46]/20"></div>
          <div className="absolute left-[5px] top-0 w-[9px] h-[9px] rounded-full bg-[#FFD600]"></div>
        </div>
        <div className="flex-1 max-w-[500px] md:max-w-[580px] lg:max-w-[640px] pb-[28px]">
          <div className="text-[#0B4A46] text-[11px] lg:text-[12px] font-semibold tracking-[1.3px] mb-[10px] font-['Bricolage_Grotesque',sans-serif] uppercase">
            WHY THIS MATTERS
          </div>
          <p className="text-[#0B4A46] text-[14.5px] lg:text-[15.5px] leading-[1.75] lg:leading-[1.8] opacity-[0.92] font-['Instrument_Sans',sans-serif]">
            Your responses become part of a wider analysis that helps create a deeper understanding of what supports motivation, engagement and contribution within the organisation.
          </p>
        </div>
      </motion.div>

      {/* BEFORE YOU BEGIN */}
      <motion.div variants={itemVariants} className="flex relative z-10">
        <div className="w-[20px] shrink-0 relative">
          <div className="absolute left-[9px] top-0 bottom-0 w-[1px] bg-[#0B4A46]/20"></div>
          <div className="absolute left-[5px] top-0 w-[9px] h-[9px] rounded-full bg-[#FFD600]"></div>
        </div>
        <div className="flex-1 max-w-[500px] md:max-w-[580px] lg:max-w-[640px] pb-[28px]">
          <div className="text-[#0B4A46] text-[11px] lg:text-[12px] font-semibold tracking-[1.3px] mb-[10px] font-['Bricolage_Grotesque',sans-serif] uppercase">
            BEFORE YOU BEGIN
          </div>
          <p className="text-[#0B4A46] text-[14.5px] lg:text-[15.5px] leading-[1.75] lg:leading-[1.8] opacity-[0.92] font-['Instrument_Sans',sans-serif] mb-[12px]">
            Take your time. You do not need to formulate perfect answers.
          </p>
          <p className="text-[#0B4A46] text-[14.5px] leading-[1.75] lg:leading-[1.8] opacity-[0.92] font-['Instrument_Sans',sans-serif] mb-[12px]">
            Write as much or as little as feels relevant — or simply speak your response if that feels more natural.
          </p>
          <p className="text-[#0B4A46] text-[14.5px] lg:text-[15.5px] leading-[1.75] lg:leading-[1.8] opacity-[0.92] font-['Instrument_Sans',sans-serif] mb-[12px]">
            We are interested in what is true for you: what gives you energy, what affects your motivation, and what helps you contribute at your best.
          </p>
          <p className="text-[#0B4A46] text-[14.5px] lg:text-[15.5px] leading-[1.75] lg:leading-[1.8] opacity-[0.92] font-['Instrument_Sans',sans-serif]">
            Your reflections matter.
          </p>
        </div>
      </motion.div>

      {/* CTA ROW */}
      <motion.div variants={itemVariants} className="flex relative z-10">
        <div className="w-[20px] shrink-0 relative">
          <div className="absolute left-[9px] top-0 h-[20px] w-[1px] bg-[#0B4A46]/20"></div>
          <div className="absolute left-[5px] top-0 w-[9px] h-[9px] rounded-full bg-[#FFD600]"></div>
        </div>
        <div className="flex-1 max-w-[500px] md:max-w-[580px] lg:max-w-[640px] pb-[14px]">
          <motion.button
            type="button"
            onClick={onBeginConversation}
            whileHover={{ scale: 1.04, boxShadow: '0px 5px 15px rgba(0,0,0,0.1)' }}
            whileTap={{ scale: 0.96 }}
            className="bg-[#FFD600] hover:bg-[#ffde33] text-[#00514B] border-none rounded-[24px] px-[28px] lg:px-[34px] py-[13px] lg:py-[15px] text-[13.5px] lg:text-[14.5px] font-semibold tracking-[0.2px] cursor-pointer font-['Bricolage_Grotesque',sans-serif] transition-colors shadow-md focus:outline-none focus:ring-2 focus:ring-[#FFD600] focus:ring-offset-2 focus:ring-offset-[#0B4A46]"
          >
            Begin conversation &rarr;
          </motion.button>
        </div>
      </motion.div>

      {/* CLOSING LINE */}
      <motion.div variants={itemVariants} className="pl-[20px] pb-[40px] text-[#0B4A46] text-[13px] lg:text-[14px] opacity-50 font-['Instrument_Sans',sans-serif] relative z-10">
        Welcome to Nexor Insight.
      </motion.div>
    </motion.div>
  );
};
