import { ContentDictionary } from './types';

export const enContent: ContentDictionary = {
  title: "Nexor Interview Engine",
  subtitle: "Qualitative Research Instrument",
  intake: {
    heading: "Welcome",
    description: "Please fill in your details below to begin.",
    nameLabel: "Full Name",
    namePlaceholder: "e.g. Alex Morgan",
    orgLabel: "Organization / Department",
    orgPlaceholder: "e.g. Operations & Strategy",
    langLabel: "Interview Language",
    beginButton: "Begin Interview",
  },
  questionScreen: {
    questionLabelPrefix: "Question",
    questionLabelOf: "of",
    micTooltip: "Click to record voice input",
    prevButton: "Previous",
    nextButton: "Next",
    submitButton: "Submit Responses",
    evaluatingText: "Evaluating response completeness...",
    followUpLabel: "Follow-up Question",
    followUpPlaceholder: "Type your answer here...",
  },
  completion: {
    heading: "Interview Complete",
    message: "Thank you. Your responses have now been saved for qualitative organizational analysis.",
    restartButton: "Start New Session",
  },
  admin: {
    title: "Nexor Administration",
    subtitle: "Research Administrator Portal",
    emailLabel: "Administrator Email",
    emailPlaceholder: "admin@nexor.internal",
    passwordLabel: "Password",
    passwordPlaceholder: "••••••••••••",
    loginButton: "Sign In to Console",
    backToInterview: "Back to Research Engine",
    notice: "This is a placeholder administrative authentication portal for organizational reviewers.",
  },
  questions: [
    {
      id: 1,
      text: "In what situations do you feel most satisfied in your work life?",
      placeholder: "Type your answer here..."
    },
    {
      id: 2,
      text: "In what work situations do you consider planning to be important?",
      placeholder: "Type your answer here..."
    },
    {
      id: 3,
      text: "In what situations do you feel most frustrated in your work life?",
      placeholder: "Type your answer here..."
    },
    {
      id: 4,
      text: "In what situations do you feel indifferent in your work life?",
      placeholder: "Type your answer here..."
    },
    {
      id: 5,
      text: "In what situations do you feel hindered or encounter resistance in your work life?",
      placeholder: "Type your answer here..."
    },
    {
      id: 6,
      text: "In what situations do you feel most useful in your work life?",
      placeholder: "Type your answer here..."
    },
    {
      id: 7,
      text: "Is there anything that worries you about your work? Please tell me about it.",
      placeholder: "Type your answer here..."
    },
    {
      id: 8,
      text: "Is there anything that makes you truly happy during the workday? Please tell me about it.",
      placeholder: "Type your answer here..."
    }
  ],
  followUpQuestions: [
    "Can you give a concrete example of when this becomes visible?",
    "How does this affect everyday work?",
    "What consequences does this have for collaboration, trust, or decision-making?",
    "Who or what is most affected by this?",
    "What would someone need to understand in order to see this more clearly?",
    "Is this mainly an individual, team, leadership, or system-level pattern?"
  ]
};
