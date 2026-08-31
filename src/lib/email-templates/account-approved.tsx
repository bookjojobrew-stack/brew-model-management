import * as React from 'react'
import { Button, Heading, Hr, Text } from '@react-email/components'
import { BrandLayout, styles } from './brand'
import type { TemplateEntry } from './registry'

interface AccountApprovedProps {
  full_name?: string
  verify_url?: string
}

function AccountApproved(props: AccountApprovedProps) {
  return (
    <BrandLayout preview="Your Brew account is approved — verify your email">
      <Text style={styles.eyebrow}>Account approved</Text>
      <Heading style={styles.h1}>Verify your email</Heading>
      <Text style={styles.text}>
        {props.full_name ? `${props.full_name}, ` : ''}your registration with Brew Model Management
        has been approved. Confirm your email address to activate your account.
      </Text>
      {props.verify_url ? (
        <Button href={props.verify_url} style={styles.button}>
          Verify my email
        </Button>
      ) : null}
      <Hr style={styles.hr} />
      <Text style={styles.footer}>
        This link expires in 24 hours. If you did not create an account, ignore this email.
      </Text>
    </BrandLayout>
  )
}

export const template = {
  component: AccountApproved,
  displayName: 'Account approved — verify email',
  subject: 'Your Brew account is approved — verify your email',
  previewData: {
    full_name: 'Ama Mensah',
    verify_url: 'https://brewmodels.com/auth',
  },
} satisfies TemplateEntry
