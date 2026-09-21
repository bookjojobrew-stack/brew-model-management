import * as React from 'react'
import { Button, Heading, Hr, Text } from '@react-email/components'
import { BrandLayout, SITE_URL, styles } from './brand'
import type { TemplateEntry } from './registry'

interface ModelWelcomeProps {
  full_name?: string
}

const bullet = { fontSize: '15px', lineHeight: '1.6', color: '#333333', margin: '0 0 10px' }

function ModelWelcome({ full_name }: ModelWelcomeProps) {
  return (
    <BrandLayout preview="Your Brew account is verified, sign in to your dashboard">
      <Text style={styles.eyebrow}>Account verified</Text>
      <Heading style={styles.h1}>You’re in{full_name ? `, ${full_name.split(' ')[0]}` : ''}</Heading>
      <Text style={styles.text}>
        Your email is confirmed and your Brew Model Management account is now active.
      </Text>
      <Button style={styles.button} href={`${SITE_URL}/auth`}>
        Sign in to your dashboard
      </Button>
      <Hr style={styles.hr} />
      <Text style={styles.eyebrow}>What you can do now</Text>
      <Text style={bullet}>· View your upcoming shoots and confirmed jobs</Text>
      <Text style={bullet}>· Track completed work and total earnings</Text>
      <Text style={bullet}>· Follow the payment status of every job</Text>
      <Text style={bullet}>· Keep your details and payout information current</Text>
      <Text style={styles.footer}>
        A member of the Brew team will link your profile to the board shortly.
        <br />
        Brew Model Management, Accra · Cape Town · Johannesburg
      </Text>
    </BrandLayout>
  )
}

export const template = {
  component: ModelWelcome,
  displayName: 'Model welcome (after verification)',
  subject: 'Your Brew account is verified',
  previewData: { full_name: 'Houda K.' },
} satisfies TemplateEntry
