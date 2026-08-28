import { ContentDictionary } from './types';
import { enContent } from './en';

export const plContent: ContentDictionary = {
  ...enContent,
  completion: {
    ...enContent.completion,
    message: "Dziękujemy. Twoje odpowiedzi zostały zapisane do jakościowej analizy organizacyjnej.",
  },
  questions: [
    {
      id: 1,
      text: "W jakich sytuacjach czujesz się najbardziej usatysfakcjonowany/a w swoim życiu zawodowym?",
      placeholder: enContent.questions[0].placeholder,
    },
    {
      id: 2,
      text: "W jakich sytuacjach zawodowych uważasz, że planowanie jest ważne?",
      placeholder: enContent.questions[1].placeholder,
    },
    {
      id: 3,
      text: "W jakich sytuacjach czujesz się najbardziej sfrustrowany/a w swoim życiu zawodowym?",
      placeholder: enContent.questions[2].placeholder,
    },
    {
      id: 4,
      text: "W jakich sytuacjach czujesz się obojętny/a w swoim życiu zawodowym?",
      placeholder: enContent.questions[3].placeholder,
    },
    {
      id: 5,
      text: "W jakich sytuacjach czujesz się utrudniony/a lub napotykasz opór w swoim życiu zawodowym?",
      placeholder: enContent.questions[4].placeholder,
    },
    {
      id: 6,
      text: "W jakich sytuacjach czujesz się najbardziej przydatny/a w swoim życiu zawodowym?",
      placeholder: enContent.questions[5].placeholder,
    },
    {
      id: 7,
      text: "Czy jest coś, co martwi cię w związku z pracą? Proszę, opowiedz o tym.",
      placeholder: enContent.questions[6].placeholder,
    },
    {
      id: 8,
      text: "Czy jest coś, co naprawdę cieszy cię w ciągu dnia pracy? Proszę, opowiedz o tym.",
      placeholder: enContent.questions[7].placeholder,
    }
  ],
  followUpQuestions: [
    "Czy możesz podać konkretny przykład, kiedy to staje się widoczne?",
    "Jak to wpływa na codzienną pracę?",
    "Jakie konsekwencje ma to dla współpracy, zaufania lub podejmowania decyzji?",
    "Kto lub co jest tym najbardziej dotknięte?",
    "Co ktoś musiałby zrozumieć, aby zobaczyć to wyraźniej?",
    "Czy jest to głównie wzorzec indywidualny, zespołowy, przywódczy czy systemowy?"
  ]
};
