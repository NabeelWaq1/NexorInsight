import { ContentDictionary } from './types';
import { enContent } from './en';

export const faContent: ContentDictionary = {
  ...enContent,
  completion: {
    ...enContent.completion,
    message: "متشکریم. پاسخ‌های شما اکنون برای تحلیل کیفی سازمانی ذخیره شده است.",
  },
  questions: [
    {
      id: 1,
      text: "در چه موقعیت‌هایی بیشترین رضایت را در زندگی کاری خود احساس می‌کنید؟",
      placeholder: enContent.questions[0].placeholder,
    },
    {
      id: 2,
      text: "در چه موقعیت‌های کاری برنامه‌ریزی را مهم می‌دانید؟",
      placeholder: enContent.questions[1].placeholder,
    },
    {
      id: 3,
      text: "در چه موقعیت‌هایی بیشترین ناامیدی را در زندگی کاری خود احساس می‌کنید؟",
      placeholder: enContent.questions[2].placeholder,
    },
    {
      id: 4,
      text: "در چه موقعیت‌هایی نسبت به زندگی کاری خود بی‌تفاوت می‌شوید؟",
      placeholder: enContent.questions[3].placeholder,
    },
    {
      id: 5,
      text: "در چه موقعیت‌هایی احساس مانع یا مقاومت در زندگی کاری خود می‌کنید؟",
      placeholder: enContent.questions[4].placeholder,
    },
    {
      id: 6,
      text: "در چه موقعیت‌هایی بیشترین احساس مفید بودن را در زندگی کاری خود دارید؟",
      placeholder: enContent.questions[5].placeholder,
    },
    {
      id: 7,
      text: "آیا چیزی درباره کارتان شما را نگران می‌کند؟ لطفاً درباره آن بگویید.",
      placeholder: enContent.questions[6].placeholder,
    },
    {
      id: 8,
      text: "آیا چیزی وجود دارد که واقعاً در طول روز کاری شما را خوشحال کند؟ لطفاً درباره آن بگویید.",
      placeholder: enContent.questions[7].placeholder,
    }
  ],
  followUpQuestions: [
    "آیا می‌توانید یک مثال ملموس از زمانی که این موضوع آشکار می‌شود ارائه دهید؟",
    "این موضوع چگونه بر کار روزمره تأثیر می‌گذارد؟",
    "این چه پیامدهایی برای همکاری، اعتماد یا تصمیم‌گیری دارد؟",
    "چه کسی یا چه چیزی بیشترین تأثیر را از این می‌پذیرد؟",
    "یک نفر برای دیدن روشن‌تر این موضوع باید چه چیزی را درک کند؟",
    "آیا این عمدتاً یک الگوی فردی، تیمی، رهبری، یا در سطح سیستم است؟"
  ]
};
