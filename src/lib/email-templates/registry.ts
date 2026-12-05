import type { ComponentType } from 'react'

export interface TemplateEntry {
  component: ComponentType<any>
  subject: string | ((data: Record<string, any>) => string)
  displayName?: string
  previewData?: Record<string, any>
  /** Fixed recipient, overrides caller-provided recipientEmail when set. */
  to?: string
}

import { template as contactNotification } from './contact-notification'
import { template as applicationNotification } from './application-notification'
import { template as bookingNotification } from './booking-notification'
import { template as registrationNotice } from './registration-notice'
import { template as modelWelcome } from './model-welcome'
import { template as registrationApproval } from './registration-approval'
import { template as accountApproved } from './account-approved'
import { template as accountRejected } from './account-rejected'
import { template as dashboardUpdate } from './dashboard-update'
import { template as applicationApproved } from './application-approved'
import { template as applicationApprovedGhana } from './application-approved-ghana'
import { template as applicationRejected } from './application-rejected'
import { template as applicationReceived } from './application-received'
import { template as applicationReviewing } from './application-reviewing'
import { template as applicationShortlisted } from './application-shortlisted'
import { template as scoutApproved } from './scout-approved'

/**
 * Template registry, maps template names to their React Email components.
 */
export const TEMPLATES: Record<string, TemplateEntry> = {
  'contact-notification': contactNotification,
  'application-notification': applicationNotification,
  'booking-notification': bookingNotification,
  'registration-notice': registrationNotice,
  'model-welcome': modelWelcome,
  'registration-approval': registrationApproval,
  'account-approved': accountApproved,
  'account-rejected': accountRejected,
  'dashboard-update': dashboardUpdate,
  'application-approved': applicationApproved,
  'application-approved-ghana': applicationApprovedGhana,
  'application-rejected': applicationRejected,
  'application-received': applicationReceived,
  'application-reviewing': applicationReviewing,
  'application-shortlisted': applicationShortlisted,
  'scout-approved': scoutApproved,
}
