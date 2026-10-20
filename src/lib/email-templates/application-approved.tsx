import * as React from 'react'
import { Button, Heading, Hr, Text } from '@react-email/components'
import { BrandLayout, SITE_URL, styles } from './brand'
import type { TemplateEntry } from './registry'

interface ApplicationApprovedProps {
  full_name?: string
  detail?: string
}

function ApplicationApproved({ full_name, detail }: ApplicationApprovedProps) {
  const first = full_name ? full_name.trim().split(' ')[0] : ''
  return (
    <BrandLayout preview="Welcome to Brew Model Management, your model portal is ready">
      <Text style={styles.eyebrow}>Welcome to the family</Text>
      <Heading style={styles.h1}>{first ? `Congratulations, ${first}!` : 'Congratulations!'}</Heading>
      <Text style={styles.text}>{first ? `Hi ${first},` : 'Hi there,'}</Text>
      <Text style={styles.text}>
        We're so happy to tell you that you've been accepted by Brew Model Management. Welcome to
        the family! Everyone on the team loved your application, and we can't wait to start this
        journey together.
      </Text>
      {detail ? <Text style={styles.text}>{detail}</Text> : null}
      <Text style={styles.text}>
        To get you started, you have your own space in the Brew model portal. It's where you'll
        review and sign your contract, complete your profile, and see your castings, bookings and
        messages from us, all in one place.
      </Text>
      <Text style={styles.text}>
        Tap the button below and sign in with this email address to set up your account. It only
        takes a minute.
      </Text>
      <Text style={styles.text}>
        Your contract will be waiting in the portal. There's no rush, read it in your own time, and
        if anything isn't clear, message us right there.
      </Text>
      <Button style={styles.button} href={`${SITE_URL}/auth`}>
        Set up my account
      </Button>
      <Text style={{ ...styles.text, marginTop: '28px' }}>
        With love and excitement,
        <br />
        The whole Brew Model Management team
      </Text>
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
  subject: "Congratulations, you've been accepted by Brew Model Management",
  previewData: { full_name: 'Houda K.', detail: 'Our scouting team will be in touch about your first casting.' },
} satisfies TemplateEntry
