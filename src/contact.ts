export const TOPICS = [
  'Bring Sideby to my neighbourhood',
  'Partnerships & local organisations',
  'Press',
  'Something else',
] as const

export type Values = { name: string; email: string; topic: string; message: string; consent: boolean; company: string }
export type Errors = Partial<Record<keyof Values, string>>

function validAddress(address: string) {
  const [local, domain, extra] = address.split('@')
  if (!domain || extra !== undefined || address.length > 254 || local.length > 64) return false
  const atom = /^[a-z0-9!#$%&'*+/=?^_`{|}~-]+$/i
  const label = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i
  return local.split('.').every(part => atom.test(part)) && domain.includes('.') && domain.split('.').every(part => label.test(part))
}

export function validate(v: Values): Errors {
  const e: Errors = {}
  if (!v.name.trim()) e.name = 'errors.nameRequired'
  else if (v.name.trim().length > 100) e.name = 'errors.nameLong'
  else if (/[\r\n]/.test(v.name)) e.name = 'errors.nameLine'
  if (!v.email.trim()) e.email = 'errors.emailRequired'
  else if (!validAddress(v.email.trim())) e.email = 'errors.emailInvalid'
  if (!TOPICS.some(topic => topic === v.topic)) e.topic = 'errors.topic'
  if (v.message.trim().length < 10) e.message = 'errors.short'
  else if (v.message.length > 3000) e.message = 'errors.long'
  if (v.consent !== true) e.consent = 'errors.consent'
  if (v.company !== '') e.company = 'errors.company'
  return e
}

export async function sendEnquiry(endpoint: string, values: Values) {
  const response = await fetch(endpoint, {
    method: 'POST',
    credentials: 'omit',
    redirect: 'error',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(values),
    signal: AbortSignal.timeout(15000),
  })
  if (response.status !== 202) throw new Error('Submission not accepted')
}
