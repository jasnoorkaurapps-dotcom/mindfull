import { enIN } from './locales/en-IN'
import { hiIN } from './locales/hi-IN'
import { asIN } from './locales/as-IN'
import { taIN } from './locales/ta-IN'
import { teIN } from './locales/te-IN'
import { knIN } from './locales/kn-IN'
import { mlIN } from './locales/ml-IN'
import { bnIN } from './locales/bn-IN'
import { mrIN } from './locales/mr-IN'
import { guIN } from './locales/gu-IN'
import { paIN } from './locales/pa-IN'

export const LANGUAGES = [
  { code: 'en-IN', label: 'English', nativeLabel: 'English' },
  { code: 'hi-IN', label: 'Hindi', nativeLabel: '\u0939\u093F\u0928\u094D\u0926\u0940' },
  { code: 'as-IN', label: 'Assamese', nativeLabel: '\u0985\u09B8\u09AE\u09C0\u09AF\u09BC\u09BE' },
  { code: 'ta-IN', label: 'Tamil', nativeLabel: '\u0BA4\u0BAE\u0BBF\u0BB4\u0BCD' },
  { code: 'te-IN', label: 'Telugu', nativeLabel: '\u0C24\u0C46\u0C32\u0C41\u0C17\u0C41' },
  { code: 'kn-IN', label: 'Kannada', nativeLabel: '\u0C95\u0CA8\u0CCD\u0CA8\u0CA1' },
  { code: 'ml-IN', label: 'Malayalam', nativeLabel: '\u0D2E\u0D32\u0D2F\u0D3E\u0D33\u0D02' },
  { code: 'bn-IN', label: 'Bengali', nativeLabel: '\u09AC\u09BE\u0982\u09B2\u09BE' },
  { code: 'mr-IN', label: 'Marathi', nativeLabel: '\u092E\u0930\u093E\u0920\u0940' },
  { code: 'gu-IN', label: 'Gujarati', nativeLabel: '\u0A97\u0AC1\u0A9C\u0AB0\u0ABE\u0AA4\u0AC0' },
  { code: 'pa-IN', label: 'Punjabi', nativeLabel: '\u0A2A\u0A70\u0A1C\u0A3E\u0A2C\u0A40' },
] as const

export type LanguageCode = typeof LANGUAGES[number]['code']

export const DEFAULT_LANGUAGE: LanguageCode = 'en-IN'

export const translations: Record<LanguageCode, Record<string, unknown>> = {
  'en-IN': enIN,
  'hi-IN': hiIN,
  'as-IN': asIN,
  'ta-IN': taIN,
  'te-IN': teIN,
  'kn-IN': knIN,
  'ml-IN': mlIN,
  'bn-IN': bnIN,
  'mr-IN': mrIN,
  'gu-IN': guIN,
  'pa-IN': paIN,
}
