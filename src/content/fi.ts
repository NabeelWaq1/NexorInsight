import { ContentDictionary } from './types';
import { enContent } from './en';

export const fiContent: ContentDictionary = {
  ...enContent,
  completion: {
    ...enContent.completion,
    message: "Kiitos. Vastauksesi on nyt tallennettu laadulliseen organisaatioanalyysiin.",
  },
  questions: [
    {
      id: 1,
      text: "Missä tilanteissa tunnet olevasi tyytyväisin työelämässäsi?",
      placeholder: enContent.questions[0].placeholder,
    },
    {
      id: 2,
      text: "Missä työtilanteissa pidät suunnittelua tärkeänä?",
      placeholder: enContent.questions[1].placeholder,
    },
    {
      id: 3,
      text: "Missä tilanteissa tunnet olevasi turhautunein työelämässäsi?",
      placeholder: enContent.questions[2].placeholder,
    },
    {
      id: 4,
      text: "Missä tilanteissa tunnet olevasi välinpitämätön työelämässäsi?",
      placeholder: enContent.questions[3].placeholder,
    },
    {
      id: 5,
      text: "Missä tilanteissa tunnet olevasi estynyt tai kohtaat vastustusta työelämässäsi?",
      placeholder: enContent.questions[4].placeholder,
    },
    {
      id: 6,
      text: "Missä tilanteissa tunnet olevasi hyödyllisin työelämässäsi?",
      placeholder: enContent.questions[5].placeholder,
    },
    {
      id: 7,
      text: "Onko jotain, mikä huolestuttaa sinua työssäsi? Kerro siitä.",
      placeholder: enContent.questions[6].placeholder,
    },
    {
      id: 8,
      text: "Onko jotain, mikä tekee sinut aidosti onnelliseksi työpäivän aikana? Kerro siitä.",
      placeholder: enContent.questions[7].placeholder,
    }
  ],
  followUpQuestions: [
    "Voitko antaa konkreettisen esimerkin siitä, milloin tämä tulee näkyväksi?",
    "Miten tämä vaikuttaa jokapäiväiseen työhön?",
    "Mitä seurauksia tällä on yhteistyölle, luottamukselle tai päätöksenteolle?",
    "Kuka tai mikä kärsii tästä eniten?",
    "Mitä jonkun pitäisi ymmärtää nähdäkseen tämän selkeämmin?",
    "Onko tämä pääasiassa yksilö-, tiimi-, johto- vai järjestelmätason kuvio?"
  ]
};
