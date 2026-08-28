import { Language, ContentDictionary } from './types';
import { enContent } from './en';
import { svContent } from './sv';
import { arContent } from './ar';
import { soContent } from './so';
import { faContent } from './fa';
import { kuContent } from './ku';
import { plContent } from './pl';
import { fiContent } from './fi';

export function getContent(lang: Language): ContentDictionary {
  switch (lang) {
    case 'sv':
      return svContent;
    case 'ar':
      return arContent;
    case 'so':
      return soContent;
    case 'fa':
      return faContent;
    case 'ku':
      return kuContent;
    case 'pl':
      return plContent;
    case 'fi':
      return fiContent;
    case 'other':
      // 'other' option falls back to English content
      // FUTURE ENHANCEMENT: Integrate dynamic translation / AI localized intake prompt
      return enContent;
    case 'en':
    default:
      return enContent;
  }
}

export * from './types';
export { enContent, svContent, arContent, soContent, faContent, kuContent, plContent, fiContent };
