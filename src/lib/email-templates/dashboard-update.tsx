import * as React from 'react'
import { Button, Heading, Hr, Text } from '@react-email/components'
import { BrandLayout, SITE_URL, styles } from './brand'
import type { TemplateEntry } from './registry'

interface DashboardUpdateProps {
  full_name?: string
  headline?: string
  detail?: string
}

function DashboardUpdate({ full_name, headline, detail }: DashboardUpdateProps) {
  return (
    <BrandLayout preview="Your Brew dashboard has been updated">
      <Text style={styles.eyebrow}>Dashboard update</Text>
      <Heading style={styles.h1}>
        {full_name ? `Hi ${full_name.split(' ')[0]}` : 'Hi there'}
      </Heading>
      <Text style={styles.text}>{headline ?? 'Your dashboard has new information.'}</Text>
      {detail ? <Text style={styles.text}>{detail}</Text> : null}
      <Button style={styles.button} href={`${SITE_URL}/dashboard`}>
        Open your dashboard
      </Button>
      <Hr style={styles.hr} />
      <Text style={styles.footer}>
        Brew Model Management, Accra · Cape Town · Johannesburg
      </Text>
    </BrandLayout>
  )
}

export const template = {
  component: DashboardUpdate,
  displayName: 'Model dashboard update',
  subject: 'Your Brew dashboard has been updated',
  previewData: {
    full_name: 'Houda K.',
    headline: 'A new job was added to your dashboard.',
    detail: 'Editorial shoot, 12 March 2026, Accra.',
  },
} satisfies TemplateEntry
