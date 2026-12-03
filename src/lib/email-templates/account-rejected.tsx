import * as React from 'react'
import { Heading, Hr, Link, Text } from '@react-email/components'
import { BrandLayout, SITE_URL, ADMIN_EMAIL, styles } from './brand'
import type { TemplateEntry } from './registry'

interface ApplicationRejectedProps {
  full_name?: string
  detail?: string
}

function ApplicationRejected({ full_name, detail }: ApplicationRejectedProps) {
  const first = full_name ? full_name.trim().split(' ')[0] : ''
  return (
    <BrandLayout preview="An update on your application to Brew Models">
      <Heading style={styles.h1}>Your application</Heading>
      <Text style={styles.text}>{first ? `Hi ${first},` : 'Hi there,'}</Text>
      <Text style={styles.text}>
        Thank you for applying to Brew Models and for sending us your profile. We reviewed it, and
        we won't be taking your application further at this time.
      </Text>
      <Text style={styles.text}>
        This comes down to the current needs of our clients, including the looks and measurements
        they're booking for. It isn't a comment on your talent or your potential. You're welcome to
        apply again in the future, and keeping your photos and details current will help if you do.
      </Text>
      {detail ? <Text style={styles.text}>{detail}</Text> : null}
      <Text style={{ ...styles.text, marginTop: '28px' }}>
        Best wishes,
        <br />
        Brew Models Team
      </Text>
      <Hr style={styles.hr} />
      <Text style={styles.footer}>
        Brew Models<br />
        Email: <Link href={`mailto:${ADMIN_EMAIL}`} style={styles.link}>{ADMIN_EMAIL}</Link><br />
        Ghana: +233 53 557 7736<br />
        South Africa: +27 79 020 6474<br />
        Web: <Link href={SITE_URL} style={styles.link}>brewmodels.com</Link><br />
        Accra · Cape Town · Johannesburg
      </Text>
    </BrandLayout>
  )
}

export const template = {
  component: ApplicationRejected,
  displayName: 'Application rejected',
  subject: 'An update on your Brew Models application',
  previewData: { full_name: 'Houda K.' },
} satisfies TemplateEntry
