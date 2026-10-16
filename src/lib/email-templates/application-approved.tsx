import * as React from 'react'
import { Button, Heading, Hr, Text } from '@react-email/components'
import { BrandLayout, SITE_URL, styles } from './brand'
import type { TemplateEntry } from './registry'

interface ApplicationApprovedProps {
  full_name?: string
  detail?: string
}

function ApplicationApproved({ full_name, detail }: ApplicationApprovedProps) {
  return (
    <BrandLayout preview="Your application to Brew Model Management has been approved">
      <Text style={styles.eyebrow}>Application approved</Text>
      <Heading style={styles.h1}>
        {full_name ? `Congratulations ${full_name.split(' ')[0]}` : 'Congratulations'}
      </Heading>
      <Text style={styles.text}>
        Your application to join Brew Model Management has been approved. Welcome to the board.
      </Text>
      {detail ? <Text style={styles.text}>{detail}</Text> : null}
      <Text style={styles.text}>
        Sign in to your model portal to see your profile, messages from the agency, upcoming
        castings and shoot dates.
      </Text>
      <Button style={styles.button} href={`${SITE_URL}/dashboard`}>
        Open your model portal
      </Button>
      <Hr style={styles.hr} />
      <Text style={styles.footer}>
        Brew Model Management, Accra · Cape Town · Johannesburg
      </Text>
    </BrandLayout>
  )
}

export const template = {
  component: ApplicationApproved,
  displayName: 'Application approved',
  subject: 'Your application to Brew Model Management has been approved',
  previewData: { full_name: 'Houda K.', detail: 'Our scouting team will be in touch about your first casting.' },
} satisfies TemplateEntry
