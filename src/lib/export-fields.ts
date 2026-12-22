import type { InterviewState } from '../context/InterviewContext'
import type { Translation } from '../i18n/translations'

// Fields shared by the PDF and Markdown exports, in document order.

type LabelKey = keyof Translation['document']['labels']

interface ExportField<Section> {
  key: keyof Section
  label: LabelKey
}

export const DIGITAL_FIELDS: ExportField<InterviewState['digital']>[] = [
  { key: 'deviceAccess', label: 'deviceAccess' },
  { key: 'emailAccounts', label: 'emailAccounts' },
  { key: 'passwordManager', label: 'passwordManager' },
  { key: 'twoFactorAuth', label: 'twoFactorAuth' },
  { key: 'socialMediaWishes', label: 'socialMedia' },
  { key: 'cloudStorage', label: 'cloudStorage' },
  { key: 'subscriptions', label: 'subscriptions' },
  { key: 'domainNames', label: 'domains' },
  { key: 'digitalPurchases', label: 'digitalPurchases' },
  { key: 'otherDigital', label: 'otherDigital' },
]

// The business name and entity type are laid out separately by each export.
export const BUSINESS_FIELDS: ExportField<InterviewState['business']>[] = [
  { key: 'keyContacts', label: 'keyContacts' },
  { key: 'operatingAgreementLocation', label: 'operatingAgreement' },
  { key: 'bankAccountAccess', label: 'bankAccess' },
  { key: 'successionPlan', label: 'successionPlan' },
  { key: 'otherBusinessNotes', label: 'otherBusinessNotes' },
]

export function hasDigitalData(digital: InterviewState['digital']): boolean {
  return DIGITAL_FIELDS.some(f => digital[f.key]?.trim())
}

export function hasBusinessData(business: InterviewState['business']): boolean {
  return business.hasBusiness === 'Yes' &&
    Object.entries(business).some(([key, value]) => key !== 'hasBusiness' && value.trim())
}
