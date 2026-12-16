#!/usr/bin/env node
/** Pixo's keyword matcher: `node --no-warnings scripts/test-intent.mjs` (Node 24 runs the TypeScript directly). */
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { matchIntent, normalizeText } from '../src/lib/intent.ts'

test('normalises Arabic letters, digits, ZWNJ and punctuation', () => {
  assert.equal(normalizeText('  زيرنويس‌ها؟! ٣ ۴ '), ' زیرنویس ها 3 4 ')
})

const cases = {
  'قیمت زیرنویس چنده؟': 'subtitle',
  'زیرنویسش چطوره': 'subtitle',
  'قیمت‌ها چقدره': 'price',
  'تخفیف دارید؟': 'discount',
  'رایگان می‌شه؟': 'free',
  'توکن هدیه چیه': 'free',
  'کدوم پلن بهتره': 'quiz',
  'کمکم کن انتخاب کنم': 'quiz',
  'ثبت‌نام چطوریه': 'signup',
  'می‌خوام وارد شم': 'login',
  'پرداخت امنه؟': 'pay',
  'چه مدل هایی دارید': 'models',
  'پشتیبانی دارید': 'support',
  'یه نمونه نشونم بده': 'demo',
  'ویدیو می‌خوام': 'video',
  'عکس بسازم': 'image',
  'سلام': 'what',
  'چی بلدی': 'what',
}

for (const [text, intent] of Object.entries(cases)) {
  test(`"${text}" → ${intent}`, () => assert.equal(matchIntent(text), intent))
}

test('nothing recognisable → null', () => {
  assert.equal(matchIntent('اااا'), null)
  assert.equal(matchIntent('x'), null)
  assert.equal(matchIntent(''), null)
})
