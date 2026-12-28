import { FIELD_NAMES, FIELD_TYPES, formatLabel } from '../constants/copy'
import { VALIDATION_MESSAGES, VALIDATION_RULES } from '../constants/validation'

export type FieldErrors = Record<string, string>

export function validateUsername(raw: string): string | null {
  const value = raw.trim()
  if (!value) {
    return VALIDATION_MESSAGES.usernameRequired
  }
  if (
    value.length < VALIDATION_RULES.usernameMinLength ||
    value.length > VALIDATION_RULES.usernameMaxLength
  ) {
    return VALIDATION_MESSAGES.usernameLength
  }
  if (!VALIDATION_RULES.usernamePattern.test(value)) {
    return VALIDATION_MESSAGES.usernameFormat
  }
  return null
}

export function validateEmail(raw: string): string | null {
  const value = raw.trim()
  if (!value) {
    return VALIDATION_MESSAGES.emailRequired
  }
  if (value.length > VALIDATION_RULES.emailMaxLength) {
    return VALIDATION_MESSAGES.emailLength
  }
  if (!VALIDATION_RULES.emailPattern.test(value)) {
    return VALIDATION_MESSAGES.emailInvalid
  }
  return null
}

export function validateNewPassword(raw: string): string | null {
  if (!raw) {
    return VALIDATION_MESSAGES.passwordRequired
  }
  if (raw.length < VALIDATION_RULES.passwordMinLength) {
    return VALIDATION_MESSAGES.passwordLength
  }
  if (
    !VALIDATION_RULES.uppercasePattern.test(raw) ||
    !VALIDATION_RULES.lowercasePattern.test(raw) ||
    !VALIDATION_RULES.digitPattern.test(raw) ||
    !VALIDATION_RULES.symbolPattern.test(raw)
  ) {
    return VALIDATION_MESSAGES.passwordComplexity
  }
  return null
}

export function validateLoginPassword(raw: string): string | null {
  return raw ? null : VALIDATION_MESSAGES.passwordRequired
}

export function validateResetToken(raw: string): string | null {
  const value = raw.trim()
  if (!value) {
    return VALIDATION_MESSAGES.tokenRequired
  }
  if (!VALIDATION_RULES.otpPattern.test(value)) {
    return VALIDATION_MESSAGES.tokenLength
  }
  return null
}

const OPTIONAL_FIELDS = new Set<string>([
  FIELD_NAMES.parentId,
  FIELD_NAMES.warehouseId,
  FIELD_NAMES.effectiveTo,
])

export const isFieldRequired = (key: string) => !OPTIONAL_FIELDS.has(key)
const GUID_FIELDS = new Set<string>([
  FIELD_NAMES.productId,
  FIELD_NAMES.siteId,
  FIELD_NAMES.warehouseId,
  FIELD_NAMES.parentId,
  FIELD_NAMES.reference,
  FIELD_NAMES.supplierId,
  FIELD_NAMES.customerId,
  FIELD_NAMES.sourceSiteId,
  FIELD_NAMES.destinationSiteId,
  FIELD_NAMES.referenceId,
])

export function validateOperationFields(
  fields: Record<string, string>,
  form: FormData,
): FieldErrors {
  const errors: FieldErrors = {}

  for (const [key, type] of Object.entries(fields)) {
    const raw = String(form.get(key) ?? '').trim()
    const fieldLabel = formatLabel(key)

    if (!raw) {
      if (!OPTIONAL_FIELDS.has(key)) {
        errors[key] = VALIDATION_MESSAGES.fieldRequired(fieldLabel)
      }
      continue
    }

    if (GUID_FIELDS.has(key) && !VALIDATION_RULES.guidPattern.test(raw)) {
      errors[key] = VALIDATION_MESSAGES.invalidGuid(fieldLabel)
      continue
    }

    if (key === FIELD_NAMES.contactEmail || key === FIELD_NAMES.email) {
      const message = validateEmail(raw)
      if (message) {
        errors[key] = message
      }
    }
    if (key === FIELD_NAMES.destinationSiteId && raw === form.get(FIELD_NAMES.sourceSiteId)) {
      errors[key] = VALIDATION_MESSAGES.sameSite
    }
    if (type === FIELD_TYPES.number) {
      const numeric = Number(raw)
      const integerFields: readonly string[] = [
        FIELD_NAMES.countedQuantity,
        FIELD_NAMES.quantity,
        FIELD_NAMES.safety,
        FIELD_NAMES.reorder,
        FIELD_NAMES.maximum,
        FIELD_NAMES.leadTimeDays,
      ]
      if (
        !Number.isFinite(numeric) ||
        (integerFields.includes(key) &&
          (!Number.isInteger(numeric) || numeric > VALIDATION_RULES.maxQuantity)) ||
        (key === FIELD_NAMES.leadTimeDays && numeric > VALIDATION_RULES.maxLeadDays)
      ) {
        errors[key] = VALIDATION_MESSAGES.invalidNumber(fieldLabel)
      } else if (key === FIELD_NAMES.quantity && numeric <= 0) {
        errors[key] = VALIDATION_MESSAGES.positiveNumber(fieldLabel)
      } else if (numeric < 0) {
        errors[key] = VALIDATION_MESSAGES.nonNegativeNumber(fieldLabel)
      }
    }
  }

  if (
    FIELD_NAMES.safety in fields &&
    FIELD_NAMES.reorder in fields &&
    FIELD_NAMES.maximum in fields &&
    !errors[FIELD_NAMES.safety] &&
    !errors[FIELD_NAMES.reorder] &&
    !errors[FIELD_NAMES.maximum]
  ) {
    const safety = Number(form.get(FIELD_NAMES.safety))
    const reorder = Number(form.get(FIELD_NAMES.reorder))
    const maximum = Number(form.get(FIELD_NAMES.maximum))
    if (safety > reorder || reorder > maximum) {
      errors[FIELD_NAMES.reorder] = VALIDATION_MESSAGES.thresholdOrdering
    }
  }

  return errors
}
