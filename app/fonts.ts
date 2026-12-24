import localFont from 'next/font/local';

/**
 * The site's faces, kept in the project (app/fonts, all under the SIL Open Font
 * License) so a build never has to ask Google for them: on 2026-12-24 it got an
 * answer next/font could not read, and the deploy failed.
 *
 * Each face is three files, as Google splits them: plain Latin, loaded with the
 * page, and the accented rest (Modrić, Nguyễn), fetched only when a letter
 * needs it. fonts.css joins them into the one variable the pages use, the
 * accented files first: the Latin one brings its own stand-in font along.
 * next/font reads these calls as text, so every value is written out.
 */
const displayLatin = localFont({
  src: [{ path: './fonts/shoulders-latin.woff2', weight: '100 900' }],
  variable: '--display-latin',
  display: 'swap',
  declarations: [{ prop: 'unicode-range', value: 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD' }],
});
const displayExt = localFont({
  src: [{ path: './fonts/shoulders-latin-ext.woff2', weight: '100 900' }],
  variable: '--display-ext',
  display: 'swap',
  preload: false,
  adjustFontFallback: false,
  declarations: [{ prop: 'unicode-range', value: 'U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF' }],
});
const displayViet = localFont({
  src: [{ path: './fonts/shoulders-vietnamese.woff2', weight: '100 900' }],
  variable: '--display-viet',
  display: 'swap',
  preload: false,
  adjustFontFallback: false,
  declarations: [{ prop: 'unicode-range', value: 'U+0102-0103, U+0110-0111, U+0128-0129, U+0168-0169, U+01A0-01A1, U+01AF-01B0, U+0300-0301, U+0303-0304, U+0308-0309, U+0323, U+0329, U+1EA0-1EF9, U+20AB' }],
});
const textLatin = localFont({
  src: [{ path: './fonts/franklin-latin.woff2', weight: '400' }, { path: './fonts/franklin-latin.woff2', weight: '500' }, { path: './fonts/franklin-latin.woff2', weight: '600' }],
  variable: '--text-latin',
  display: 'swap',
  declarations: [{ prop: 'unicode-range', value: 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD' }],
});
const textExt = localFont({
  src: [{ path: './fonts/franklin-latin-ext.woff2', weight: '400' }, { path: './fonts/franklin-latin-ext.woff2', weight: '500' }, { path: './fonts/franklin-latin-ext.woff2', weight: '600' }],
  variable: '--text-ext',
  display: 'swap',
  preload: false,
  adjustFontFallback: false,
  declarations: [{ prop: 'unicode-range', value: 'U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF' }],
});
const textViet = localFont({
  src: [{ path: './fonts/franklin-vietnamese.woff2', weight: '400' }, { path: './fonts/franklin-vietnamese.woff2', weight: '500' }, { path: './fonts/franklin-vietnamese.woff2', weight: '600' }],
  variable: '--text-viet',
  display: 'swap',
  preload: false,
  adjustFontFallback: false,
  declarations: [{ prop: 'unicode-range', value: 'U+0102-0103, U+0110-0111, U+0128-0129, U+0168-0169, U+01A0-01A1, U+01AF-01B0, U+0300-0301, U+0303-0304, U+0308-0309, U+0323, U+0329, U+1EA0-1EF9, U+20AB' }],
});
const onestLatin = localFont({
  src: [{ path: './fonts/onest-latin.woff2', weight: '500' }, { path: './fonts/onest-latin.woff2', weight: '700' }, { path: './fonts/onest-latin.woff2', weight: '800' }],
  variable: '--onest-latin',
  display: 'swap',
  declarations: [{ prop: 'unicode-range', value: 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD' }],
});
const onestExt = localFont({
  src: [{ path: './fonts/onest-latin-ext.woff2', weight: '500' }, { path: './fonts/onest-latin-ext.woff2', weight: '700' }, { path: './fonts/onest-latin-ext.woff2', weight: '800' }],
  variable: '--onest-ext',
  display: 'swap',
  preload: false,
  adjustFontFallback: false,
  declarations: [{ prop: 'unicode-range', value: 'U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF' }],
});
const onestViet = localFont({
  src: [{ path: './fonts/onest-vietnamese.woff2', weight: '500' }, { path: './fonts/onest-vietnamese.woff2', weight: '700' }, { path: './fonts/onest-vietnamese.woff2', weight: '800' }],
  variable: '--onest-viet',
  display: 'swap',
  preload: false,
  adjustFontFallback: false,
  declarations: [{ prop: 'unicode-range', value: 'U+0102-0103, U+0110-0111, U+0128-0129, U+0168-0169, U+01A0-01A1, U+01AF-01B0, U+0300-0301, U+0303-0304, U+0308-0309, U+0323, U+0329, U+1EA0-1EF9, U+20AB' }],
});

/** Class names for the element whose text wears the face: they set --font-display and --font-text, and --font-onest. */
export const site = `font-site ${displayLatin.variable} ${displayExt.variable} ${displayViet.variable} ${textLatin.variable} ${textExt.variable} ${textViet.variable}`;
export const onest = `font-onest ${onestLatin.variable} ${onestExt.variable} ${onestViet.variable}`;
