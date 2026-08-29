'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ContentDictionary, QuestionItem, Language } from '../content/types';
import { BackgroundConstellations } from './BackgroundConstellations';

interface QuestionScreenProps {
  content: ContentDictionary;
  question: QuestionItem;
  questionIndex: number;
  totalQuestions: number;
  answer: string;
  onAnswerChange: (value: string) => void;
  onNext: () => void;
  onSubmit: () => void;
  language: Language;
  interviewId?: string | null;
  organization?: string;
  resumeNotice?: string | null;
}

export const QuestionScreen: React.FC<QuestionScreenProps> = ({
  content,
  question,
  questionIndex,
  totalQuestions,
  answer,
  onAnswerChange,
  onNext,
  onSubmit,
  language,
  interviewId,
  organization,
  resumeNotice,
}) => {
  const isLast = questionIndex === totalQuestions - 1;
  const isRTL = ['ar', 'fa', 'ku'].includes(language);
  const dir = isRTL ? 'rtl' : 'ltr';

  const [isEvaluating, setIsEvaluating] = useState(false);
  const [followUpQuestion, setFollowUpQuestion] = useState<string | null>(null);
  const [followUpInput, setFollowUpInput] = useState('');
  const [mainAnswerText, setMainAnswerText] = useState(answer);
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [usedMic, setUsedMic] = useState(false);
  const [evalResult, setEvalResult] = useState<{
    sufficient: boolean;
    detectedLevel: string;
  } | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  const mediaRecorderRef = React.useRef<MediaRecorder | null>(null);
  const audioChunksRef = React.useRef<Blob[]>([]);

  // Reset local states whenever question changes
  useEffect(() => {
    setFollowUpQuestion(null);
    setFollowUpInput('');
    setMainAnswerText(answer);
    setIsRecording(false);
    setIsTranscribing(false);
    setUsedMic(false);
    setEvalResult(null);
    setValidationError(null);
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
  }, [question.id]);

  const defaultPlaceholder = 'Type your answer here...';

  const saveResponseToSupabase = async (params: {
    followUpQ?: string | null;
    followUpAns?: string | null;
    isSufficient: boolean;
    detectedLevel?: string;
  }) => {
    if (!interviewId) return;

    try {
      await fetch('/api/supabase/response', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          interview_id: interviewId,
          organization: organization || 'N/A',
          question_id: question.id,
          main_question: question.text,
          original_answer: mainAnswerText,
          followup_question: params.followUpQ || null,
          followup_answer: params.followUpAns || null,
          sufficient: params.isSufficient,
          detected_level: params.detectedLevel || 'sufficient',
          response_method: usedMic ? 'voice' : 'text',
          detected_language: language,
        }),
      });
    } catch (err) {
      console.error('[QuestionScreen] Failed to save response to Supabase:', err);
    }
  };

  const handleMainAnswerChange = (val: string) => {
    if (validationError) {
      setValidationError(null);
    }
    if (followUpQuestion) {
      setFollowUpInput(val);
    } else {
      setMainAnswerText(val);
      onAnswerChange(val);
    }
  };

  const handleMicClick = async () => {
    if (isTranscribing) return;

    if (isRecording) {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
      return;
    }

    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        console.warn('MediaRecorder API not supported in this browser.');
        return;
      }

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        stream.getTracks().forEach((track) => track.stop());
        setIsRecording(false);

        if (audioChunksRef.current.length === 0) return;

        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        setIsTranscribing(true);

        try {
          const formData = new FormData();
          formData.append('file', audioBlob, 'speech.webm');

          const res = await fetch('/api/transcribe', {
            method: 'POST',
            body: formData,
          });

          if (res.ok) {
            const data = await res.json();
            if (data.text) {
              setUsedMic(true);
              const currentText = followUpQuestion ? followUpInput : mainAnswerText;
              const newText = currentText ? `${currentText.trim()} ${data.text.trim()}` : data.text.trim();
              handleMainAnswerChange(newText);
            }
          } else {
            console.warn('[QuestionScreen] Transcription failed with status:', res.status);
          }
        } catch (err) {
          console.error('[QuestionScreen] Transcription error:', err);
        } finally {
          setIsTranscribing(false);
        }
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      console.warn('[QuestionScreen] Microphone permission denied or failed:', err);
      setIsRecording(false);
      setIsTranscribing(false);
    }
  };

  const handleAdvance = async () => {
    setValidationError(null);

    const currentInput = followUpQuestion ? followUpInput : mainAnswerText;
    if (!currentInput.trim()) {
      setValidationError('Please enter a response before continuing');
      return;
    }

    const textToEvaluate = followUpQuestion
      ? `${mainAnswerText}\n\n[Follow-up]: ${followUpInput.trim()}`
      : mainAnswerText;

    setIsEvaluating(true);
    try {
      const res = await fetch('/api/eval', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          questionNumber: question.id,
          questionText: question.text,
          participantAnswer: textToEvaluate,
          language,
        }),
      });

      const result = await res.json();
      setEvalResult({
        sufficient: result.sufficient,
        detectedLevel: result.detectedLevel || 'unclear',
      });

      if (!result.sufficient) {
        if (followUpQuestion) {
          // If they already answered a follow up, but it's STILL insufficient (e.g., they just typed "yes").
          // Client requested to accept whatever they provide for the follow up and move on.
          const currentFollowUpInput = followUpInput;
          const currentFollowUpQuestion = followUpQuestion;
          
          setFollowUpInput('');
          onAnswerChange(textToEvaluate);

          await saveResponseToSupabase({
            followUpQ: currentFollowUpQuestion,
            followUpAns: currentFollowUpInput,
            isSufficient: false,
            detectedLevel: result.detectedLevel,
          });

          if (isLast) {
            onSubmit();
          } else {
            onNext();
          }
          return;
        }

        const resolvedFollowUp =
          typeof result.followUpIndex === 'number' &&
          result.followUpIndex >= 0 &&
          content.followUpQuestions[result.followUpIndex]
            ? content.followUpQuestions[result.followUpIndex]
            : result.followUpQuestion;

        if (resolvedFollowUp) {
          setValidationError(null);
          setFollowUpQuestion(resolvedFollowUp);
          setFollowUpInput(''); // Ensure textarea opens completely EMPTY for follow-up
        } else {
          // No resolved follow up, move on
          await saveResponseToSupabase({
            followUpQ: null,
            followUpAns: null,
            isSufficient: false,
            detectedLevel: result.detectedLevel,
          });
          if (isLast) {
            onSubmit();
          } else {
            onNext();
          }
        }
      } else {
        // Sufficient!
        const currentFollowUpInput = followUpInput;
        const currentFollowUpQuestion = followUpQuestion;

        if (followUpQuestion) {
          setFollowUpInput('');
          onAnswerChange(textToEvaluate);
        }

        await saveResponseToSupabase({
          followUpQ: currentFollowUpQuestion,
          followUpAns: currentFollowUpInput,
          isSufficient: true,
          detectedLevel: result.detectedLevel,
        });

        if (isLast) {
          onSubmit();
        } else {
          onNext();
        }
      }
    } catch {
      // On error, let them pass
      const currentFollowUpInput = followUpInput;
      const currentFollowUpQuestion = followUpQuestion;
      
      if (followUpQuestion) {
        setFollowUpInput('');
        onAnswerChange(textToEvaluate);
      }

      await saveResponseToSupabase({
        followUpQ: currentFollowUpQuestion,
        followUpAns: currentFollowUpInput,
        isSufficient: !followUpQuestion,
        detectedLevel: 'unclear',
      });

      if (isLast) {
        onSubmit();
      } else {
        onNext();
      }
    } finally {
      setIsEvaluating(false);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto px-6 py-10 sm:py-14 flex-1 flex flex-col justify-between relative overflow-hidden lg:overflow-visible">
      <BackgroundConstellations />
      <div className="relative z-10 flex-1 flex flex-col justify-between w-full">
        <AnimatePresence mode="wait">
        {isEvaluating ? (
          <motion.div
            key="ai-thinking"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="flex-1 flex flex-col items-center justify-center animate-pulse min-h-[300px]"
          >
            <div className="flex items-end text-[#0B4A46]">
              <span className="font-['Instrument_Serif',serif] text-2xl sm:text-3xl mr-3">Analyzing response</span>
              <div className="flex space-x-1.5 pb-[6px] sm:pb-[8px]">
                {[0, 1, 2].map((i) => (
                  <motion.span
                    key={i}
                    className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-[#0B4A46]"
                    animate={{ y: [0, -8, 0] }}
                    transition={{
                      duration: 0.6,
                      repeat: Infinity,
                      ease: "easeInOut",
                      delay: i * 0.15
                    }}
                  />
                ))}
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key={`${question.id}-${followUpQuestion ? 'followup' : 'main'}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="flex-1 flex flex-col justify-start"
          >
        {/* Calm resume notification banner */}
        {resumeNotice && (
          <div className="mb-6 bg-white border border-[#0B4A46]/20 rounded-xl px-4 py-3 text-xs font-['Instrument_Sans',sans-serif] text-[#0B4A46] font-medium flex items-center gap-2 shadow-xs">
            <span>ℹ️</span> {resumeNotice}
          </div>
        )}
        {/* Step indicator */}
        <div className="mb-6 flex items-center justify-between">
          <span className="text-xs uppercase tracking-widest font-['Bricolage_Grotesque',sans-serif] text-[#0B4A46] font-bold">
            {content.questionScreen.questionLabelPrefix} {questionIndex + 1} {content.questionScreen.questionLabelOf} {totalQuestions}
          </span>
          {isEvaluating && (
            <span className="text-xs font-['Instrument_Sans',sans-serif] text-[#0B4A46] font-medium animate-pulse">
              {content.questionScreen.evaluatingText}
            </span>
          )}
        </div>

        {/* Main question vs Follow-up presentation */}
        {!followUpQuestion ? (
          <h2
            dir={dir}
            className="text-2xl sm:text-3xl md:text-[2rem] font-normal font-['Instrument_Serif',serif] tracking-tight text-[#0B4A46] leading-snug sm:leading-relaxed mb-8 not-italic"
          >
            {question.text}
          </h2>
        ) : (
          <div className="mb-8">
            <p dir={dir} className="text-sm font-['Instrument_Sans',sans-serif] text-[#0B4A46]/80 mb-3 leading-relaxed">
              <span className="font-semibold text-[#0B4A46]">Initial Response:</span> &ldquo;{mainAnswerText}&rdquo;
            </p>
            <div className="bg-white border-l-4 border-[#FFD600] border-t border-r border-b border-[#0B4A46]/20 rounded-r-xl p-5 shadow-xs">
              <span className="block text-xs uppercase tracking-wider text-[#0B4A46] font-bold mb-1">
                {content.questionScreen.followUpLabel}
              </span>
              <h2
                dir={dir}
                className="text-xl sm:text-2xl font-normal font-['Instrument_Serif',serif] text-[#0B4A46] leading-snug not-italic"
              >
                {followUpQuestion}
              </h2>
            </div>
          </div>
        )}

        {/* Textarea: Completely empty on follow-up, light background with deep green text */}
        <div className="relative w-full flex-1 min-h-[220px] sm:min-h-[260px] flex flex-col">
          <textarea
            id={`question-input-${question.id}`}
            dir={dir}
            value={followUpQuestion ? followUpInput : mainAnswerText}
            onChange={(e) => handleMainAnswerChange(e.target.value)}
            placeholder={defaultPlaceholder}
            rows={8}
            className="w-full flex-1 bg-white border border-[#0B4A46]/20 rounded-xl p-4 sm:p-5 text-base font-['Instrument_Sans',sans-serif] text-[#0B4A46] placeholder-[#00514B]/60 focus:outline-none focus:ring-2 focus:ring-[#FFD600] resize-none leading-relaxed transition-all shadow-xs"
          />

          <div className="absolute bottom-3 right-3 flex items-center space-x-2">
            <button
              type="button"
              onClick={handleMicClick}
              disabled={isTranscribing}
              title={
                isRecording
                  ? 'Recording in progress... Click to stop'
                  : isTranscribing
                  ? 'Transcribing audio...'
                  : content.questionScreen.micTooltip
              }
              aria-label={
                isRecording
                  ? 'Stop recording'
                  : isTranscribing
                  ? 'Transcribing audio'
                  : content.questionScreen.micTooltip
              }
              className={`p-2.5 rounded-full transition-all cursor-pointer flex items-center justify-center ${
                isRecording
                  ? 'bg-red-600 text-white animate-pulse shadow-md ring-2 ring-red-400'
                  : isTranscribing
                  ? 'bg-white text-[#0B4A46] cursor-wait border border-[#0B4A46]/20'
                  : 'text-[#0B4A46] bg-white hover:bg-[#FFD600]/20 border border-[#0B4A46]/20'
              }`}
            >
              {isTranscribing ? (
                <svg className="w-4 h-4 animate-spin text-[#0B4A46]" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
                </svg>
              ) : isRecording ? (
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <rect x="6" y="6" width="12" height="12" rx="2" />
                </svg>
              ) : (
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.8}
                    d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
                  />
                </svg>
              )}
            </button>
          </div>
        </div>

        {validationError && (
          <p className="mt-3 text-xs font-semibold text-[#0B4A46] bg-white border border-[#FFD600] px-3.5 py-2.5 rounded-lg flex items-center gap-2">
            <span>⚠️</span> {validationError}
          </p>
        )}
      </motion.div>
        )}
      </AnimatePresence>

      {/* Action Button Footer */}
      <div className={`mt-8 pt-6 border-t border-[#0B4A46]/20 flex items-center justify-end ${isEvaluating ? 'opacity-0 pointer-events-none' : 'opacity-100 transition-opacity duration-300'}`}>
        <button
          type="button"
          onClick={handleAdvance}
          disabled={isEvaluating}
          className="px-8 py-3.5 bg-[#FCD600] hover:bg-[#E5C200] text-[#00514B] font-bold text-sm uppercase tracking-wider rounded-xl transition-all focus:outline-none focus:ring-2 focus:ring-[#FFD600] focus:ring-offset-2 focus:ring-offset-[#0B4A46] cursor-pointer ml-auto disabled:opacity-50 flex items-center space-x-2 shadow-md"
        >
          <span>
            {isLast ? content.questionScreen.submitButton : content.questionScreen.nextButton}
          </span>
          <span>{isLast ? '✓' : '→'}</span>
        </button>
      </div>
      </div>
    </div>
  );
};
