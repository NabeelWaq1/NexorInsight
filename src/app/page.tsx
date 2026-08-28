'use client';

import React, { useState } from 'react';
import { Header } from '../components/Header';
import { WelcomeScreen } from '../components/WelcomeScreen';
import { IntakeScreen } from '../components/IntakeScreen';
import { QuestionScreen } from '../components/QuestionScreen';
import { CompletionScreen } from '../components/CompletionScreen';
import { getContent, Language, ContentDictionary } from '../content';

type ScreenState = 'welcome' | 'intake' | 'question' | 'completion';

interface ParticipantData {
  participantId: string;
  organization: string;
}

export default function Home() {
  const [screen, setScreen] = useState<ScreenState>('welcome');
  const [language, setLanguage] = useState<Language>('en');
  const [translatedContent, setTranslatedContent] = useState<ContentDictionary | null>(null);
  const [isTranslatingOtherLang, setIsTranslatingOtherLang] = useState(false);
  const [translationNotice, setTranslationNotice] = useState<string | null>(null);
  const [isOtherLangConfirmed, setIsOtherLangConfirmed] = useState(false);

  const [participant, setParticipant] = useState<ParticipantData | null>(null);
  const [interviewId, setInterviewId] = useState<string | null>(null);
  const [resumeNotice, setResumeNotice] = useState<string | null>(null);

  const [questionIndex, setQuestionIndex] = useState<number>(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});

  const handleLanguageChange = (newLang: Language) => {
    setLanguage(newLang);
    setTranslatedContent(null);
    setTranslationNotice(null);
    setIsOtherLangConfirmed(newLang !== 'other');
  };

  const handleConfirmOtherLanguage = async (languageName: string) => {
    setIsTranslatingOtherLang(true);
    setTranslationNotice(null);

    try {
      const res = await fetch(`/api/translate?lang=${encodeURIComponent(languageName)}`);
      const data = await res.json();

      if (data && data.content && data.supported) {
        setTranslatedContent(data.content);
        setTranslationNotice(null);
        setIsOtherLangConfirmed(true);
      } else {
        setTranslatedContent(getContent('en'));
        setTranslationNotice(
          data?.notice || "This language isn't fully supported yet — continuing in English"
        );
        setIsOtherLangConfirmed(true);
      }
    } catch (err) {
      console.error('[Page] Failed to fetch translation:', err);
      setTranslatedContent(getContent('en'));
      setTranslationNotice("This language isn't fully supported yet — continuing in English");
      setIsOtherLangConfirmed(true);
    } finally {
      setIsTranslatingOtherLang(false);
    }
  };

  const content = translatedContent || getContent(language);
  const totalQuestions = content.questions.length;
  const currentQuestion = content.questions[questionIndex];

  const handleBeginIntake = async (data: { name: string; organization: string }): Promise<{ success: boolean; error?: string }> => {
    try {
      const res = await fetch('/api/supabase/interview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'create',
          participant_id: data.name,
          organization: data.organization,
          language: language,
        }),
      });
      const json = await res.json();

      if (!json.success || !json.interview_id) {
        return {
          success: false,
          error: json.error || 'This participant number has already been used. Please check your number and try again.',
        };
      }

      if (json.isResumed) {
        setInterviewId(json.interview_id);
        setParticipant({
          participantId: json.participant_id || data.name,
          organization: json.organization || data.organization,
        });
        if (json.language && json.language !== language) {
          setLanguage(json.language as Language);
        }
        setQuestionIndex(json.resumeQuestionIndex ?? 0);
        setResumeNotice(json.resumeMessage || 'Welcome back — continuing where you left off.');
        setScreen('question');
        return { success: true };
      }

      setInterviewId(json.interview_id);
      setParticipant({
        participantId: json.participant_id || data.name,
        organization: data.organization,
      });
      setQuestionIndex(0);
      setResumeNotice(null);
      setScreen('question');
      return { success: true };
    } catch (err: any) {
      console.error('[Page] Failed to create/resume interview row:', err);
      return {
        success: false,
        error: 'An unexpected error occurred. Please try again.',
      };
    }
  };

  const handleAnswerChange = (value: string) => {
    if (!currentQuestion) return;
    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: value,
    }));
  };

  const handleNext = () => {
    setResumeNotice(null);
    if (questionIndex < totalQuestions - 1) {
      setQuestionIndex((prev) => prev + 1);
    }
  };

  const handleSubmit = async () => {
    setResumeNotice(null);
    if (interviewId) {
      try {
        await fetch('/api/supabase/interview', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'complete',
            interview_id: interviewId,
          }),
        });
      } catch (err) {
        console.error('[Page] Failed to complete interview row:', err);
      }
    }

    setScreen('completion');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F2EFE8] text-[#0B4A46]">
      <Header
        currentLang={language}
        onLanguageChange={handleLanguageChange}
        showLangSelector={false}
        onBeginConversation={screen === 'welcome' ? () => setScreen('intake') : undefined}
      />

      <main className="flex-1 flex flex-col justify-center py-4 sm:py-8">
        {screen === 'welcome' && (
          <WelcomeScreen onBeginConversation={() => setScreen('intake')} />
        )}

        {screen === 'intake' && (
          <IntakeScreen
            content={content}
            selectedLanguage={language}
            onLanguageChange={handleLanguageChange}
            onBegin={handleBeginIntake}
            onConfirmOtherLanguage={handleConfirmOtherLanguage}
            isTranslatingOtherLang={isTranslatingOtherLang}
            translationNotice={translationNotice}
            isOtherLangConfirmed={isOtherLangConfirmed}
          />
        )}

        {screen === 'question' && currentQuestion && (
          <QuestionScreen
            content={content}
            question={currentQuestion}
            questionIndex={questionIndex}
            totalQuestions={totalQuestions}
            answer={answers[currentQuestion.id] || ''}
            onAnswerChange={handleAnswerChange}
            onNext={handleNext}
            onSubmit={handleSubmit}
            language={language}
            interviewId={interviewId}
            organization={participant?.organization}
            resumeNotice={resumeNotice}
          />
        )}

        {screen === 'completion' && (
          <CompletionScreen content={content} />
        )}
      </main>

      {participant && screen === 'question' && (
        <footer className="py-6 px-6 border-t border-[#0B4A46]/20 text-center text-xs text-[#0B4A46]/70">
          <div className="max-w-3xl mx-auto flex items-center justify-center">
            <span className="font-mono text-[#0B4A46] font-semibold">
              Participant: {participant.participantId || 'Anonymous'} ({participant.organization || 'N/A'})
            </span>
          </div>
        </footer>
      )}
    </div>
  );
}
