import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import test from 'node:test'
import { TOPICS, validate } from '../src/contact.ts'

const directory = new URL('../src/locales/', import.meta.url)
const readLocale = file => JSON.parse(readFileSync(new URL(file, directory), 'utf8'))
const english = readLocale('en.json')

function checkCopy(reference, translation, path) {
  if (typeof reference === 'string') {
    assert.ok(typeof translation === 'string' && translation.trim(), path)
    const tokens = text => text.match(/{{[^}]+}}|<\/?policy>/g) ?? []
    assert.deepEqual(tokens(translation), tokens(reference), path)
    return
  }
  assert.deepEqual(Object.keys(translation).sort(), Object.keys(reference).sort(), path)
  for (const key of Object.keys(reference)) checkCopy(reference[key], translation[key], `${path}.${key}`)
}

for (const file of readdirSync(directory).filter(name => name.endsWith('.json'))) {
  test(`${file} covers every string, interpolation and enquiry topic`, () => {
    const copy = readLocale(file)
    checkCopy(english, copy, file)
    for (const topic of TOPICS) assert.ok(copy.topics[topic], topic)
    const errors = validate({ name: '', email: 'invalid', message: '', consent: false, topic: '', company: '' })
    for (const key of Object.values(errors)) assert.ok(copy.errors[key.slice('errors.'.length)], key)
  })
}
