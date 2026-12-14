import en from './en.json'
import es from './es.json'
import ca from './ca.json'

export const languages = [
  { code: 'en', name: 'English', translation: en },
  { code: 'es', name: 'Español', translation: es },
  { code: 'ca', name: 'Català', translation: ca },
] as const satisfies readonly { code: string; name: string; translation: typeof en }[]

export function homePath(code: string) {
  return code === 'en' ? '/' : `/${code}/`
}

export function languageForPath(path: string) {
  const segment = path.split(/[/?#]/)[1]
  return languages.find(({ code }) => code === segment) ?? languages[0]
}
