export type Language = 'en' | 'sv' | 'ar' | 'so' | 'fa' | 'ku' | 'pl' | 'fi' | 'other';

export interface QuestionItem {
  id: number;
  text: string;
  placeholder: string;
}

export interface ContentDictionary {
  title: string;
  subtitle: string;
  intake: {
    heading: string;
    description: string;
    nameLabel: string;
    namePlaceholder: string;
    orgLabel: string;
    orgPlaceholder: string;
    langLabel: string;
    beginButton: string;
  };
  questionScreen: {
    questionLabelPrefix: string;
    questionLabelOf: string;
    micTooltip: string;
    prevButton: string;
    nextButton: string;
    submitButton: string;
    evaluatingText: string;
    followUpLabel: string;
    followUpPlaceholder: string;
  };
  completion: {
    heading: string;
    message: string;
    restartButton: string;
  };
  admin: {
    title: string;
    subtitle: string;
    emailLabel: string;
    emailPlaceholder: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    loginButton: string;
    backToInterview: string;
    notice: string;
  };
  questions: QuestionItem[];
  followUpQuestions: string[];
}
