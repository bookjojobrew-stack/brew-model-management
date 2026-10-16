import * as React from 'react'
import { Heading, Hr, Text } from '@react-email/components'
import { BrandLayout, styles } from './brand'
import type { TemplateEntry } from './registry'

interface ApplicationReceivedProps {
  full_name?: string
}

function ApplicationReceived({ full_name }: ApplicationReceivedProps) {
  return (
    <BrandLayout preview="We have received your application to Brew Model Management">
      <Text style={styles.eyebrow}>Application received</Text>
      <Heading style={styles.h1}>
        {full_name ? `Thank you ${full_name.split(' ')[0]}` : 'Thank you'}
      </Heading>
      <Text style={styles.text}>
        Your application and digitals have reached Brew Model Management. Our scouting team
        reviews every submission personally.
      </Text>
      <Text style={styles.text}>
        We will email you as soon as a decision has been made on your application.
      </Text>
      <Hr style={styles.hr} />
      <Text style={styles.footer}>
        Brew Model Management, Accra · Cape Town · Johannesburg
      </Text>
    </BrandLayout>
  )
}

export const template = {
  component: ApplicationReceived,
  displayName: 'Application received',
  subject: 'We received your application to Brew Model Management',
  previewData: { full_name: 'Houda K.' },
} satisfies TemplateEntry
