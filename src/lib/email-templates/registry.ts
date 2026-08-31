import type { ComponentType } from 'react'

export interface TemplateEntry {
  component: ComponentType<any>
  subject: string | ((data: Record<string, any>) => string)
  displayName?: string
  previewData?: Record<string, any>
  /** Fixed recipient — overrides caller-provided recipientEmail when set. */
  to?: string
}

import { template as contactNotification } from './contact-notification'
import { template as applicationNotification } from './application-notification'
import { template as bookingNotification } from './booking-notification'
import { template as registrationNotice } from './registration-notice'
import { template as modelWelcome } from './model-welcome'

/**
 * Template registry — maps template names to their React Email components.
 */
export const TEMPLATES: Record<string, TemplateEntry> = {
  'contact-notification': contactNotification,
  'application-notification': applicationNotification,
  'booking-notification': bookingNotification,
  'registration-notice': registrationNotice,
  'model-welcome': modelWelcome,
}
