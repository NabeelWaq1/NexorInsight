import { ContentDictionary } from './types';
import { enContent } from './en';

export const svContent: ContentDictionary = {
  ...enContent,
  completion: {
    ...enContent.completion,
    message: "Tack. Dina svar har nu sparats för kvalitativ organisatorisk analys.",
  },
  questions: [
    {
      id: 1,
      text: "I vilka situationer känner du dig mest tillfredsställd i ditt arbetsliv?",
      placeholder: enContent.questions[0].placeholder,
    },
    {
      id: 2,
      text: "I vilka arbetssituationer anser du att planering är viktigt?",
      placeholder: enContent.questions[1].placeholder,
    },
    {
      id: 3,
      text: "I vilka situationer känner du dig mest frustrerad i ditt arbetsliv?",
      placeholder: enContent.questions[2].placeholder,
    },
    {
      id: 4,
      text: "I vilka situationer känner du dig likgiltig i ditt arbetsliv?",
      placeholder: enContent.questions[3].placeholder,
    },
    {
      id: 5,
      text: "I vilka situationer känner du dig hindrad eller möter motstånd i ditt arbetsliv?",
      placeholder: enContent.questions[4].placeholder,
    },
    {
      id: 6,
      text: "I vilka situationer känner du dig mest användbar i ditt arbetsliv?",
      placeholder: enContent.questions[5].placeholder,
    },
    {
      id: 7,
      text: "Finns det något som oroar dig kring ditt arbete? Berätta gärna om det.",
      placeholder: enContent.questions[6].placeholder,
    },
    {
      id: 8,
      text: "Finns det något som gör dig verkligt glad under arbetsdagen? Berätta gärna om det.",
      placeholder: enContent.questions[7].placeholder,
    }
  ],
  followUpQuestions: [
    "Kan du ge ett konkret exempel på när detta blir synligt?",
    "Hur påverkar detta det dagliga arbetet?",
    "Vilka konsekvenser får detta för samarbete, förtroende eller beslutsfattande?",
    "Vem eller vad påverkas mest av detta?",
    "Vad skulle någon behöva förstå för att se detta tydligare?",
    "Är detta främst ett mönster på individ-, team-, lednings- eller systemnivå?"
  ]
};
