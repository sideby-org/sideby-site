import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import { homePath, languageForPath, languages } from './locales'

// Each language has a document URL. Resolve it before creating the 3D scene text.
export const language = languageForPath(window.location.pathname)
export const home = homePath(language.code)

void i18n.use(initReactI18next).init({
  lng: language.code,
  fallbackLng: 'en',
  resources: Object.fromEntries(languages.map(({ code, translation }) => [code, { translation }])),
  initAsync: false,
  interpolation: { escapeValue: false },
})

export const t = i18n.getFixedT(language.code)
