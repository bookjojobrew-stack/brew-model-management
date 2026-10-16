import * as React from 'react'
import { Heading, Hr, Text } from '@react-email/components'
import { BrandLayout, styles } from './brand'
import type { TemplateEntry } from './registry'

interface ApplicationRejectedProps {
  full_name?: string
  detail?: string
}

function ApplicationRejected({ full_name, detail }: ApplicationRejectedProps) {
  return (
    <BrandLayout preview="An update on your application to Brew Model Management">
      <Text style={styles.eyebrow}>Application update</Text>
      <Heading style={styles.h1}>
        {full_name ? `Hi ${full_name.split(' ')[0]}` : 'Hi there'}
      </Heading>
      <Text style={styles.text}>
        Thank you for applying to Brew Model Management. After careful review, we are not able to
        offer you representation at this time.
      </Text>
      {detail ? <Text style={styles.text}>{detail}</Text> : null}
      <Text style={styles.text}>
        Our boards change with every season, and you are welcome to apply again in the future with
        updated digitals.
      </Text>
      <Hr style={styles.hr} />
      <Text style={styles.footer}>
        Brew Model Management, Accra · Cape Town · Johannesburg
      </Text>
    </BrandLayout>
  )
}

export const template = {
  component: ApplicationRejected,
  displayName: 'Application rejected',
  subject: 'An update on your application to Brew Model Management',
  previewData: { full_name: 'Houda K.', detail: '' },
} satisfies TemplateEntry
