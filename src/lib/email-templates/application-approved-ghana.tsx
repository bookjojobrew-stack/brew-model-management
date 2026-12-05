import * as React from 'react'
import { Heading, Hr, Link, Text } from '@react-email/components'
import { BrandLayout, SITE_URL, ADMIN_EMAIL, styles } from './brand'
import type { TemplateEntry } from './registry'

interface ApplicationApprovedGhanaProps {
  full_name?: string
  detail?: string
}

function ApplicationApprovedGhana({ full_name, detail }: ApplicationApprovedGhanaProps) {
  const first = full_name ? full_name.trim().split(' ')[0] : ''
  return (
    <BrandLayout preview="Congratulations, your application to Brew Models has been successful">
      <Heading style={styles.h1}>Congratulations!</Heading>
      <Text style={styles.text}>{first ? `Hi ${first},` : 'Hi there,'}</Text>
      <Text style={styles.text}>
        Congratulations, your application has been successful! We're thrilled to welcome you into
        the Brew Models family. We loved what we saw and can't wait to start this journey with you.
      </Text>
      <Text style={styles.text}>
        Just one practical note before we dive in: there's a one-time registration fee of GHS600,
        which covers the admin and paperwork side of getting you fully set up in our system, things
        like your portfolio processing and comp card production.
      </Text>
      <Text style={styles.text}>Let us know if you agree to the terms by replying to this email.</Text>
      {detail ? <Text style={styles.text}>{detail}</Text> : null}
      <Text style={styles.text}>
        We'll follow up shortly with the full agreement and next steps so you know exactly what to
        expect. In the meantime, welcome aboard!
      </Text>
      <Text style={{ ...styles.text, marginTop: '28px' }}>
        Brew Models Team
      </Text>
      <Hr style={styles.hr} />
      <Text style={styles.footer}>
        Brew Models<br />
        Email: <Link href={`mailto:${ADMIN_EMAIL}`} style={styles.link}>{ADMIN_EMAIL}</Link><br />
        Phone: +233 53 557 7736<br />
        Web: <Link href={SITE_URL} style={styles.link}>brewmodels.com</Link><br />
        Accra · Cape Town · Johannesburg
      </Text>
    </BrandLayout>
  )
}

export const template = {
  component: ApplicationApprovedGhana,
  displayName: 'Application approved (Ghana, with fee)',
  subject: 'Congratulations! Your Application is Successful',
  previewData: { full_name: 'Houda K.' },
} satisfies TemplateEntry
