import * as React from 'react'
import { Heading, Hr, Text } from '@react-email/components'
import { BrandLayout, styles } from './brand'
import type { TemplateEntry } from './registry'

interface ApplicationReviewingProps {
  full_name?: string
  detail?: string
}

function ApplicationReviewing({ full_name, detail }: ApplicationReviewingProps) {
  const first = full_name ? full_name.trim().split(' ')[0] : ''
  return (
    <BrandLayout preview="Your application to Brew Model Management is being reviewed">
      <Text style={styles.eyebrow}>Application update</Text>
      <Heading style={styles.h1}>We're reviewing your application</Heading>
      <Text style={styles.text}>{first ? `Hi ${first},` : 'Hi there,'}</Text>
      <Text style={styles.text}>
        Thank you for applying to Brew Model Management. Our team has started going through your
        application and photos, and we wanted you to know it's in good hands.
      </Text>
      {detail ? <Text style={styles.text}>{detail}</Text> : null}
      <Text style={styles.text}>
        Reviews can take a little while, so there's nothing you need to do right now. We'll email
        you again as soon as there's a decision or a next step.
      </Text>
      <Text style={{ ...styles.text, marginTop: '28px' }}>
        Warm regards,
        <br />
        The Brew Model Management team
      </Text>
      <Hr style={styles.hr} />
      <Text style={styles.footer}>
        Brew Model Management, Accra · Cape Town · Johannesburg
      </Text>
    </BrandLayout>
  )
}

export const template = {
  component: ApplicationReviewing,
  displayName: 'Application under review',
  subject: 'Your Brew Model Management application is being reviewed',
  previewData: { full_name: 'Houda K.' },
} satisfies TemplateEntry
