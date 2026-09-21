import * as React from 'react'
import { Heading, Hr, Text } from '@react-email/components'
import { BrandLayout, styles } from './brand'
import type { TemplateEntry } from './registry'

interface AccountRejectedProps {
  full_name?: string
}

function AccountRejected(props: AccountRejectedProps) {
  return (
    <BrandLayout preview="An update on your Brew Model Management registration">
      <Text style={styles.eyebrow}>Registration update</Text>
      <Heading style={styles.h1}>Thank you for your interest</Heading>
      <Text style={styles.text}>
        {props.full_name ? `Dear ${props.full_name},` : 'Hello,'}
      </Text>
      <Text style={styles.text}>
        Thank you for registering with Brew Model Management. After review, we are not able to open a
        dashboard account for you at this time.
      </Text>
      <Text style={styles.text}>
        Our board changes with each season, and we genuinely welcome you to apply again through the
        Become a Model form in future.
      </Text>
      <Hr style={styles.hr} />
      <Text style={styles.footer}>Brew Model Management · Accra · Cape Town · Johannesburg</Text>
    </BrandLayout>
  )
}

export const template = {
  component: AccountRejected,
  displayName: 'Account rejected (applicant)',
  subject: 'An update on your Brew Model Management registration',
  previewData: { full_name: 'Ama Mensah' },
} satisfies TemplateEntry
