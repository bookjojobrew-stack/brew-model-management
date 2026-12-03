import * as React from 'react'
import { Heading, Hr, Text } from '@react-email/components'
import { BrandLayout, styles } from './brand'
import type { TemplateEntry } from './registry'

interface ApplicationShortlistedProps {
  full_name?: string
  detail?: string
}

function ApplicationShortlisted({ full_name, detail }: ApplicationShortlistedProps) {
  const first = full_name ? full_name.trim().split(' ')[0] : ''
  return (
    <BrandLayout preview="Good news, you've been shortlisted at Brew Model Management">
      <Text style={styles.eyebrow}>Application update</Text>
      <Heading style={styles.h1}>{first ? `Good news, ${first}` : 'Good news'}</Heading>
      <Text style={styles.text}>{first ? `Hi ${first},` : 'Hi there,'}</Text>
      <Text style={styles.text}>
        You've been shortlisted. After looking through your application, our team would like to
        take a closer look at you for representation with Brew Model Management.
      </Text>
      {detail ? <Text style={styles.text}>{detail}</Text> : null}
      <Text style={styles.text}>
        This isn't a final decision yet. We may reach out for more photos, a short chat or a
        meeting, so please keep an eye on your email and phone.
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
  component: ApplicationShortlisted,
  displayName: 'Application shortlisted',
  subject: "You've been shortlisted at Brew Model Management",
  previewData: { full_name: 'Houda K.' },
} satisfies TemplateEntry
