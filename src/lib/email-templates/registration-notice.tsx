import * as React from 'react'
import { Heading, Text } from '@react-email/components'
import { ADMIN_EMAIL, BrandLayout, styles } from './brand'
import type { TemplateEntry } from './registry'

interface RegistrationNoticeProps {
  full_name?: string
  email?: string
  registered_at?: string
}

function Row({ title, text }: { title: string; text?: string | undefined }) {
  return (
    <>
      <Text style={styles.label}>{title}</Text>
      <Text style={styles.value}>{text || '—'}</Text>
    </>
  )
}

function RegistrationNotice(props: RegistrationNoticeProps) {
  return (
    <BrandLayout preview={`New account registration — ${props.full_name || props.email || 'model'}`}>
      <Text style={styles.eyebrow}>Admin notice</Text>
      <Heading style={styles.h1}>New model registration</Heading>
      <Row title="Name" text={props.full_name} />
      <Row title="Email" text={props.email} />
      <Row title="Registered" text={props.registered_at} />
      <Text style={styles.text}>
        The model must verify their email before signing in. Once verified, link their account to a
        model profile from the admin dashboard.
      </Text>
    </BrandLayout>
  )
}

export const template = {
  component: RegistrationNotice,
  displayName: 'New registration notice (admin)',
  subject: (data: Record<string, any>) =>
    `New model registration — ${data['full_name'] || data['email'] || 'Website'}`,
  to: ADMIN_EMAIL,
  previewData: {
    full_name: 'Houda K.',
    email: 'houda@example.com',
    registered_at: '31 August 2026',
  },
} satisfies TemplateEntry
