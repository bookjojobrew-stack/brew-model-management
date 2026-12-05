import * as React from 'react'
import { Heading, Hr, Link, Text } from '@react-email/components'
import { BrandLayout, SITE_URL, ADMIN_EMAIL, styles } from './brand'
import type { TemplateEntry } from './registry'

interface ApplicationApprovedProps {
  full_name?: string
  detail?: string
}

function ApplicationApproved({ full_name, detail }: ApplicationApprovedProps) {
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
        There is no registration fee for models signing outside Ghana. We only earn commission
        from the paid work we book for you.
      </Text>
      {detail ? <Text style={styles.text}>{detail}</Text> : null}
      <Text style={styles.text}>
        We'll send the full written agreement and next steps shortly, so you know exactly what to
        expect. If you have any questions in the meantime, just reply to this email.
      </Text>
      <Text style={{ ...styles.text, marginTop: '28px' }}>
        Brew Models Team
      </Text>
      <Hr style={styles.hr} />
      <Text style={styles.footer}>
        Brew Models<br />
        Email: <Link href={`mailto:${ADMIN_EMAIL}`} style={styles.link}>{ADMIN_EMAIL}</Link><br />
        Web: <Link href={SITE_URL} style={styles.link}>brewmodels.com</Link><br />
        Accra · Cape Town · Johannesburg
      </Text>
    </BrandLayout>
  )
}

export const template = {
  component: ApplicationApproved,
  displayName: 'Application approved (no fee)',
  subject: 'Congratulations! Your Application is Successful',
  previewData: { full_name: 'Houda K.' },
} satisfies TemplateEntry
