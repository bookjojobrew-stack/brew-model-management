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
    <BrandLayout preview="You're approved as a Brew scout, your scout portal is ready">
      <Text style={styles.eyebrow}>Scout programme</Text>
      <Heading style={styles.h1}>{first ? `Welcome aboard, ${first}!` : 'Welcome aboard!'}</Heading>
      <Text style={styles.text}>
        Your application to scout for Brew Model Management has been approved. We're excited to
        have you helping us find the next new faces.
      </Text>
      <Text style={styles.text}>
        Your scout portal shows upcoming castings, confirmed bookings and a calendar. Create your
        login using this same email address, it links to your scout profile automatically.
      </Text>
      <Button style={styles.button} href={`${SITE_URL}/auth?mode=signup&next=/scout`}>
        Open my scout portal
      </Button>
      <Text style={{ ...styles.text, marginTop: '28px' }}>
        The Brew Model Management team
      </Text>
      <Hr style={styles.hr} />
      <Text style={styles.footer}>Brew Model Management, Accra · Cape Town · Johannesburg</Text>
    </BrandLayout>
  )
}

export const template = {
  component: ScoutApproved,
  displayName: 'Scout approved',
  subject: "You're approved as a Brew Model Management scout",
  previewData: { full_name: 'Kofi Mensah' },
} satisfies TemplateEntry
