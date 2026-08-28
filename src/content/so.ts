import { ContentDictionary } from './types';
import { enContent } from './en';

export const soContent: ContentDictionary = {
  ...enContent,
  completion: {
    ...enContent.completion,
    message: "Waad ku mahadsan tahay. Jawaabahaaga hadda waxaa lagu keydiyay falanqaynta tayada leh ee ururka.",
  },
  questions: [
    {
      id: 1,
      text: "Xaaladaha noocee ah ayaad ugu qanacsan tahay nolosha shaqadaada?",
      placeholder: enContent.questions[0].placeholder,
    },
    {
      id: 2,
      text: "Xaaladaha shaqo ee noocee ah ayaad u aragtaa in qorshaynta ay muhiim tahay?",
      placeholder: enContent.questions[1].placeholder,
    },
    {
      id: 3,
      text: "Xaaladaha noocee ah ayaad ugu niyad jabsan tahay nolosha shaqadaada?",
      placeholder: enContent.questions[2].placeholder,
    },
    {
      id: 4,
      text: "Xaaladaha noocee ah ayaad dan u yeelan waydaa nolosha shaqadaada?",
      placeholder: enContent.questions[3].placeholder,
    },
    {
      id: 5,
      text: "Xaaladaha noocee ah ayaad dhib ku qabsataa ama caqabado ka kulantaa nolosha shaqadaada?",
      placeholder: enContent.questions[4].placeholder,
    },
    {
      id: 6,
      text: "Xaaladaha noocee ah ayaad ugu faa'iidada badan tahay nolosha shaqadaada?",
      placeholder: enContent.questions[5].placeholder,
    },
    {
      id: 7,
      text: "Ma jiraa wax ku khusaya shaqadaada oo ku welwelinaya? Fadlan ii sheeg.",
      placeholder: enContent.questions[6].placeholder,
    },
    {
      id: 8,
      text: "Ma jiraa wax kaa dhigaya mid runtii ku faraxsan inta lagu jiro maalinta shaqada? Fadlan ii sheeg.",
      placeholder: enContent.questions[7].placeholder,
    }
  ],
  followUpQuestions: [
    "Ma bixin kartaa tusaale dhab ah oo tilmaamaya markay tani muuqato?",
    "Sidee tani u saameysaa shaqada maalinlaha ah?",
    "Waa maxay cawaaqibka ay tani ku yeelato iskaashiga, kalsoonida, ama go'aan qaadashada?",
    "Yaa ama waa maxay wax ugu badan ee ay tani saameyso?",
    "Waa maxay waxa qof u baahan yahay inuu fahmo si uu tan ugu si cad u arko?",
    "Miyaa tani inta badan tahay qofka, kooxda, hoggaanka, ama nidaamka guud?"
  ]
};
