/**
 * What a visitor typed to Pixo → what they probably want. No network, no model: a Persian-aware normaliser and a keyword table
 * (the table is Persian on purpose; a new language brings its own). The typed text is never sent anywhere.
 */
export type IntentId =
  | 'what'
  | 'image'
  | 'video'
  | 'subtitle'
  | 'price'
  | 'discount'
  | 'free'
  | 'signup'
  | 'login'
  | 'pay'
  | 'models'
  | 'support'
  | 'demo'
  | 'quiz'

/** Keywords per intent. Matched as substrings of the normalised text, so "زیرنویسش" still finds "زیرنویس". */
const KEYWORDS: Record<IntentId, string[]> = {
  subtitle: ['زیرنویس', 'کپشن', 'ترجمه', 'subtitle', 'caption', 'صدا به متن', 'متن ویدیو', 'متن فیلم'],
  discount: ['تخفیف', 'ارزون', 'ارزان', 'حراج', 'کد تخفیف', 'off'],
  free: ['رایگان', 'مجانی', 'هدیه', 'شارژ اولیه', 'توکن', 'free', 'بدون پول', 'بی پول'],
  quiz: ['کدوم', 'پیشنهاد', 'کمکم کن', 'کمک کن', 'مناسب', 'انتخاب کنم', 'فرق', 'توصیه'],
  price: ['قیمت', 'چنده', 'چقدر', 'هزینه', 'تعرفه', 'نرخ', 'پلن', 'اشتراک', 'بخرم', 'خرید', 'price', 'plan', 'پول'],
  signup: ['ثبت نام', 'ثبتنام', 'عضویت', 'عضو شم', 'عضو بشم', 'حساب بسازم', 'اکانت', 'signup', 'sign up', 'شروع'],
  login: ['ورود', 'لاگین', 'login', 'وارد شم', 'وارد بشم'],
  pay: ['پرداخت', 'درگاه', 'امن', 'کارت بانکی', 'زرین', 'شاپرک', 'پول بدم'],
  models: ['مدل', 'هوش مصنوعی', 'فلوکس', 'veo', 'gpt', 'کلینگ', 'نانو بنانا', 'midjourney', 'میدجرنی'],
  support: ['پشتیبانی', 'تماس', 'مشکل', 'سوال دارم', 'سؤال دارم', 'ایمیل', 'support', 'شکایت'],
  demo: ['نمونه', 'نشون بده', 'نشونم بده', 'نشان بده', 'دمو', 'مثال', 'ببینم'],
  video: ['ویدیو', 'ویدئو', 'فیلم', 'کلیپ', 'انیمیشن', 'ریلز', 'video', 'ریل'],
  image: ['عکس', 'تصویر', 'طراحی', 'لوگو', 'پوستر', 'image', 'نقاشی', 'بنر'],
  what: ['چی بلدی', 'چه کاری', 'چیکار', 'چکار', 'قابلیت', 'امکانات', 'کارت چیه', 'کی هستی', 'تو کی', 'سلام', 'درود', 'hi', 'hello'],
}

/** Order breaks ties: the more specific, more valuable intent first. */
const ORDER: IntentId[] = [
  'subtitle',
  'discount',
  'quiz',
  'free',
  'pay',
  'price',
  'signup',
  'login',
  'support',
  'models',
  'demo',
  'video',
  'image',
  'what',
]

/** A named product ("زیرنویس") says more than a generic word ("قیمت", "چنده"), so "قیمت زیرنویس چنده" is about subtitles. */
const WEIGHT: Partial<Record<IntentId, number>> = { subtitle: 3, models: 3, image: 2, video: 2, discount: 2 }

const PERSIAN_DIGITS = '۰۱۲۳۴۵۶۷۸۹'
const ARABIC_DIGITS = '٠١٢٣٤٥٦٧٨٩'

/** Same letters, one spelling: Arabic ی/ک, no diacritics, ZWNJ as a space, Latin digits, no punctuation. */
export function normalizeText(input: string): string {
  return ` ${input
    .toLowerCase()
    .replace(/[يى]/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/[ۀة]/g, 'ه')
    .replace(/[ً-ٰٟـ]/g, '')
    .replace(/[‌‏‎]/g, ' ')
    .replace(/[۰-۹]/g, (d) => String(PERSIAN_DIGITS.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String(ARABIC_DIGITS.indexOf(d)))
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()} `
}

/** The intent with the most keyword hits (ties: ORDER), or null when nothing matches. */
export function matchIntent(input: string): IntentId | null {
  const text = normalizeText(input)
  if (text.trim().length < 2) return null
  let best: IntentId | null = null
  let bestScore = 0
  for (const id of ORDER) {
    const hits = KEYWORDS[id].filter((word) => text.includes(normalizeText(word).trim())).length
    const score = hits * (WEIGHT[id] ?? 1)
    if (score > bestScore) {
      best = id
      bestScore = score
    }
  }
  return best
}
