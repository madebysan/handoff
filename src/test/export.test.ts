import { beforeEach, describe, expect, it, vi } from 'vitest'
import { initialState, type InterviewState } from '../context/InterviewContext'
import { translations } from '../i18n/translations'
import { generateMarkdown } from '../lib/markdown-generator'
import { generatePDF } from '../lib/pdf-generator'

const saved = vi.hoisted(() => ({ pdf: '' }))

// Run the real jsPDF, but keep the finished file in memory instead of downloading it.
vi.mock('jspdf', async (importOriginal) => {
  const { jsPDF } = await importOriginal<typeof import('jspdf')>()
  return {
    default: function (options: ConstructorParameters<typeof jsPDF>[0]) {
      const doc = new jsPDF(options)
      doc.save = (() => { saved.pdf = doc.output() }) as unknown as typeof doc.save
      return doc
    },
  }
})

async function pdfTexts(state: InterviewState, t = translations.en): Promise<string[]> {
  await generatePDF(state, t)
  return [...saved.pdf.matchAll(/\((.*)\) Tj/g)].map(match => match[1])
}

function markers(section: object, notCollected: string[]): Record<string, string> {
  return Object.fromEntries(
    Object.keys(section).filter(key => !notCollected.includes(key)).map(key => [key, `marker-${key}`]),
  )
}

// The interview has no input for these two keys.
const digitalMarkers = markers(initialState.digital, ['crypto', 'loyaltyPrograms'])
const businessMarkers = markers(initialState.business, ['hasBusiness'])

function withBusiness(fields: Partial<InterviewState['business']>): InterviewState {
  return { ...initialState, business: { ...initialState.business, hasBusiness: 'Yes', ...fields } }
}

beforeEach(() => { saved.pdf = '' })

describe.each(['en', 'es'] as const)('exports in %s', (locale) => {
  const t = translations[locale]

  it('includes every digital and business answer in both files', async () => {
    const state = {
      ...withBusiness(businessMarkers),
      digital: { ...initialState.digital, ...digitalMarkers },
    }
    const pdf = await pdfTexts(state, t)
    const markdown = generateMarkdown(state, t)
    const expected = [...Object.values(digitalMarkers), ...Object.values(businessMarkers)]

    expect(expected).toHaveLength(17)
    expect(expected.filter(marker => !pdf.includes(marker))).toEqual([])
    expect(expected.filter(marker => !markdown.split(/\s/).includes(marker))).toEqual([])
    expect(pdf).toContain(t.document.labels.deviceAccess.toUpperCase())
  })

  it.each([
    ['name', { businessName: 'Acme Design' }],
    ['entity type', { entityType: 'LLC' }],
  ])('includes a business with only its %s', async (_, fields) => {
    const state = withBusiness(fields)
    const pdf = await pdfTexts(state, t)
    const [value] = Object.values(fields)

    expect(pdf).toContain(value)
    // Once in the contents list, once as the section heading.
    expect(pdf.filter(text => text === t.sections.business.title)).toHaveLength(2)
    expect(generateMarkdown(state, t)).toContain(value)
  })

  it('does not list a business section that has no answers', async () => {
    const state = withBusiness({})

    expect(await pdfTexts(state, t)).not.toContain(t.sections.business.title)
    expect(generateMarkdown(state, t)).not.toContain(t.sections.business.title)
  })
})
