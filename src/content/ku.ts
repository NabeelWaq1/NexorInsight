import { ContentDictionary } from './types';
import { enContent } from './en';

export const kuContent: ContentDictionary = {
  ...enContent,
  completion: {
    ...enContent.completion,
    message: "Spas. Bersivên te niha ji bo analîza kalîtatîf a rêxistinî hatin tomarkirin.",
  },
  questions: [
    {
      id: 1,
      text: "Tu di kîjan rewşan de herî zêde di jiyana xebatê de razî dibî?",
      placeholder: enContent.questions[0].placeholder,
    },
    {
      id: 2,
      text: "Di kîjan rewşên xebatê de tu plansaziyê wek girîng dibînî?",
      placeholder: enContent.questions[1].placeholder,
    },
    {
      id: 3,
      text: "Tu di kîjan rewşan de herî zêde di jiyana xebatê de aciz dibî?",
      placeholder: enContent.questions[2].placeholder,
    },
    {
      id: 4,
      text: "Tu di kîjan rewşan de di jiyana xebatê de bêalî dibî?",
      placeholder: enContent.questions[3].placeholder,
    },
    {
      id: 5,
      text: "Tu di kîjan rewşan de asteng an berxwedan di jiyana xebatê de dijî?",
      placeholder: enContent.questions[4].placeholder,
    },
    {
      id: 6,
      text: "Tu di kîjan rewşan de herî zêde di jiyana xebatê de xwe kêrhatî hîs dikî?",
      placeholder: enContent.questions[5].placeholder,
    },
    {
      id: 7,
      text: "Tiştek heye ku li ser xebata te te xemgîn dike? Ji kerema xwe li ser bipeyive.",
      placeholder: enContent.questions[6].placeholder,
    },
    {
      id: 8,
      text: "Tiştek heye ku di dema rojeke xebatê de bi rastî te kêfxweş dike? Ji kerema xwe li ser bipeyive.",
      placeholder: enContent.questions[7].placeholder,
    }
  ],
  followUpQuestions: [
    "Tu dikarî nimûneyek konkret bidî ku kengê ev tişt xuya dibe?",
    "Ev çawa bandorê li xebata rojane dike?",
    "Ev çi encaman li ser hevkarî, baweri, an biryardan çêdike?",
    "Kî an çi herî zêde ji vê tiştî bandor dibîne?",
    "Kesek çi hewce ye fêm bike da ku vê tiştî bi zelalî bibîne?",
    "Gelo ev bi giranî nimûneyek takekesî, tîmê, rêveberiyê, an pergalê ye?"
  ]
};
