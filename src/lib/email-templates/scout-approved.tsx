import * as React from 'react'
import { Button, Heading, Hr, Text } from '@react-email/components'
import { BrandLayout, SITE_URL, styles } from './brand'
import type { TemplateEntry } from './registry'

interface ScoutApprovedProps {
  full_name?: string
}

function ScoutApproved({ full_name }: ScoutApprovedProps) {
  const first = full_name ? full_name.trim().split(' ')[0] : ''
  return (
    <BrandLayout preview="Welcome to the Brew scout programme, your agreement and portal are ready">
      <Text style={styles.eyebrow}>Official scout programme</Text>
      <Heading style={styles.h1}>{first ? `Congratulations, ${first}!` : 'Congratulations!'}</Heading>
      <Text style={styles.text}>{first ? `Hi ${first},` : 'Hi there,'}</Text>
      <Text style={styles.text}>
        We're delighted to tell you that you've been approved as an official scout for Brew Model
        Management. Welcome to the family! The team loved your application, and we can't wait to
        discover the next new faces across Ghana and South Africa with you.
      </Text>
      <Text style={styles.text}>
        You now have your own space in the Brew scout portal. It's where you'll review, sign and
        download your scout agreement, and see upcoming castings in Accra, Cape Town and
        Johannesburg, confirmed bookings and the agency calendar, all in one place.
      </Text>
      <Text style={styles.text}>
        Tap the button below and sign in with this email address to set up your account. It only
        takes a minute, and it links to your scout profile automatically.
      </Text>
      <Text style={styles.text}>
        Your scout agreement will be waiting in the portal. There's no rush, read it in your own
        time. Once signed, you can download a copy for your records whenever you like.
      </Text>
      <Button style={styles.button} href={`${SITE_URL}/auth`}>
        Set up my scout account
      </Button>
      <Text style={{ ...styles.text, marginTop: '28px' }}>
        With excitement,
        <br />
        The whole Brew Model Management team
      </Text>
      <Hr style={styles.hr} />
      <Text style={styles.footer}>
        Brew Model Management, Accra · Cape Town · Johannesburg · info@brewmodels.com
      </Text>
    </BrandLayout>
  )
}

export const template = {
  component: ScoutApproved,
  displayName: 'Scout approved',
  subject: "Congratulations, you're now a Brew Model Management scout",
  previewData: { full_name: 'Kofi Mensah' },
} satisfies TemplateEntry
