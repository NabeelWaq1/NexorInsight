import { ContentDictionary } from './types';
import { enContent } from './en';

export const arContent: ContentDictionary = {
  ...enContent,
  completion: {
    ...enContent.completion,
    message: "شكراً لك. تم الآن حفظ إجاباتك لأغراض التحليل التنظيمي النوعي.",
  },
  questions: [
    {
      id: 1,
      text: "في أي المواقف تشعر بأكبر قدر من الرضا في حياتك المهنية؟",
      placeholder: enContent.questions[0].placeholder,
    },
    {
      id: 2,
      text: "في أي مواقف عمل تعتبر التخطيط مهماً؟",
      placeholder: enContent.questions[1].placeholder,
    },
    {
      id: 3,
      text: "في أي المواقف تشعر بأكبر قدر من الإحباط في حياتك المهنية؟",
      placeholder: enContent.questions[2].placeholder,
    },
    {
      id: 4,
      text: "في أي المواقف تشعر باللامبالاة في حياتك المهنية؟",
      placeholder: enContent.questions[3].placeholder,
    },
    {
      id: 5,
      text: "في أي المواقف تشعر بالعرقلة أو تواجه مقاومة في حياتك المهنية؟",
      placeholder: enContent.questions[4].placeholder,
    },
    {
      id: 6,
      text: "في أي المواقف تشعر بأنك الأكثر فائدة في حياتك المهنية؟",
      placeholder: enContent.questions[5].placeholder,
    },
    {
      id: 7,
      text: "هل هناك ما يقلقك بشأن عملك؟ يرجى إخباري عن ذلك.",
      placeholder: enContent.questions[6].placeholder,
    },
    {
      id: 8,
      text: "هل هناك ما يجعلك سعيداً حقاً خلال يوم العمل؟ يرجى إخباري عن ذلك.",
      placeholder: enContent.questions[7].placeholder,
    }
  ],
  neutralFollowUp: "Would you like to say a little more about that?"
};
