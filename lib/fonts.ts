import localFont from 'next/font/local';

/** Whyte Inktrap — the site's typeface (self-hosted from /public/fonts). */
export const WhyteInktrap = localFont({
  src: [
    {
      path: '../public/fonts/whyte-inktrap/WhyteInktrap-Thin.woff2',
      weight: '100',
      style: 'normal',
    },
    {
      path: '../public/fonts/whyte-inktrap/WhyteInktrap-ExtraLight.woff2',
      weight: '200',
      style: 'normal',
    },
    {
      path: '../public/fonts/whyte-inktrap/WhyteInktrap-Light.woff2',
      weight: '300',
      style: 'normal',
    },
    {
      path: '../public/fonts/whyte-inktrap/WhyteInktrap-Regular.woff2',
      weight: '400',
      style: 'normal',
    },
    {
      path: '../public/fonts/whyte-inktrap/WhyteInktrap-Italic.woff2',
      weight: '400',
      style: 'italic',
    },
    {
      path: '../public/fonts/whyte-inktrap/WhyteInktrap-Medium.woff2',
      weight: '500',
      style: 'normal',
    },
    {
      path: '../public/fonts/whyte-inktrap/WhyteInktrap-MediumItalic.woff2',
      weight: '500',
      style: 'italic',
    },
    {
      path: '../public/fonts/whyte-inktrap/WhyteInktrap-Bold.woff2',
      weight: '700',
      style: 'normal',
    },
    {
      path: '../public/fonts/whyte-inktrap/WhyteInktrap-BoldItalic.woff2',
      weight: '700',
      style: 'italic',
    },
    {
      path: '../public/fonts/whyte-inktrap/WhyteInktrap-Black.woff2',
      weight: '900',
      style: 'normal',
    },
  ],
  variable: '--font-whyteinktrap',
  display: 'swap',
  // The files report a far too small ascent (hhea 393 / descent 95 per 1000
  // units, while capitals are 700 tall). Chrome and Safari on macOS, Linux
  // and Android trust it, so letters sit above their line box and text
  // inputs cut the tops off. Use the font's own Windows metrics instead
  // (usWin 812 / 188), which is what Windows browsers already show.
  declarations: [
    { prop: 'ascent-override', value: '81.2%' },
    { prop: 'descent-override', value: '18.8%' },
    { prop: 'line-gap-override', value: '0%' },
  ],
  // Next's automatic fallback copies the bad metrics; the one in
  // styles/globals.css matches the corrected ones.
  adjustFontFallback: false,
  fallback: ['Whyte Inktrap Fallback'],
});
