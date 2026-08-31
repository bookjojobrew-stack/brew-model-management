import * as React from 'react'
import { Button, Heading, Hr, Text } from '@react-email/components'
import { ADMIN_EMAIL, BrandLayout, styles } from './brand'
import type { TemplateEntry } from './registry'

interface RegistrationApprovalProps {
  full_name?: string
  email?: string
  registered_at?: string
  approve_url?: string
  reject_url?: string
  admin_url?: string
}

function Row({ title, text }: { title: string; text?: string | undefined }) {
  return (
    <>
      <Text style={styles.label}>{title}</Text>
      <Text style={styles.value}>{text || '—'}</Text>
    </>
  )
}

function RegistrationApproval(props: RegistrationApprovalProps) {
  return (
    <BrandLayout preview={`Approval needed — ${props.full_name || props.email || 'new account'}`}>
      <Text style={styles.eyebrow}>Pending account</Text>
      <Heading style={styles.h1}>Approve or reject this registration</Heading>
      <Row title="Name" text={props.full_name} />
      <Row title="Email" text={props.email} />
      <Row title="Requested" text={props.registered_at} />
      <Text style={styles.text}>
        No verification email has been sent yet. Approving sends the applicant a verification link;
        rejecting sends a polite notice and removes their access.
      </Text>
      {props.approve_url ? (
        <Button href={props.approve_url} style={styles.button}>
          Approve account
        </Button>
      ) : null}
      {props.reject_url ? (
        <Text style={{ ...styles.text, marginTop: '18px' }}>
          <a href={props.reject_url} style={styles.link}>
            Reject this registration
          </a>
        </Text>
      ) : null}
      <Hr style={styles.hr} />
      <Text style={styles.footer}>
        You can also review every pending account in the admin dashboard
        {props.admin_url ? (
          <>
            {' '}
            at{' '}
            <a href={props.admin_url} style={styles.link}>
              {props.admin_url}
            </a>
          </>
        ) : null}
        .
      </Text>
    </BrandLayout>
  )
}

export const template = {
  component: RegistrationApproval,
  displayName: 'Account approval request (admin)',
  subject: (data: Record<string, any>) =>
    `Approval needed — ${data['full_name'] || data['email'] || 'new account'}`,
  to: ADMIN_EMAIL,
  previewData: {
    full_name: 'Ama Mensah',
    email: 'ama@example.com',
    registered_at: new Date().toUTCString(),
    approve_url: 'https://brewmodels.com/api/public/account-decision?token=demo&action=approve',
    reject_url: 'https://brewmodels.com/api/public/account-decision?token=demo&action=reject',
    admin_url: 'https://brewmodels.com/admin',
  },
} satisfies TemplateEntry
