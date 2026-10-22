import * as React from 'react'
import { Button, Heading, Hr, Img, Link, Section, Text } from '@react-email/components'
import { ADMIN_EMAIL, BrandLayout, SITE_URL, styles } from './brand'
import type { TemplateEntry } from './registry'

interface ApplicationNotificationProps {
  guardian_full_name?: string
  guardian_email?: string
  guardian_phone?: string
  guardian_consent?: boolean
  full_name?: string
  email?: string
  phone?: string
  age?: string
  city?: string
  height?: string
  bust?: string
  waist?: string
  hips?: string
  shoe?: string
  instagram?: string
  tiktok?: string
  about?: string
  experience?: string
  headshot_url?: string
  fullbody_url?: string
  headshot_original_url?: string
  fullbody_original_url?: string
}

function Row({ title, text }: { title: string; text?: string | undefined }) {
  return (
    <>
      <Text style={styles.label}>{title}</Text>
      <Text style={styles.value}>{text || ', '}</Text>
    </>
  )
}

function LinkRow({ title, href }: { title: string; href?: string | undefined }) {
  const safe = href && /^https?:\/\//i.test(href) ? href : undefined
  return (
    <>
      <Text style={styles.label}>{title}</Text>
      <Text style={styles.value}>
        {safe ? (
          <Link href={safe} style={styles.link}>
            {safe}
          </Link>
        ) : (
          href || ', '
        )}
      </Text>
    </>
  )
}

function Photo({
  title,
  src,
  original,
}: {
  title: string
  src?: string | undefined
  original?: string | undefined
}) {
  return (
    <Section style={{ marginBottom: '28px' }}>
      <Text style={styles.label}>{title}</Text>
      {src ? (
        <>
          <Img
            src={src}
            alt={title}
            width="260"
            style={{ display: 'block', width: '100%', maxWidth: '260px', margin: '10px 0' }}
          />
          <Text style={{ ...styles.value, margin: '4px 0 0', fontSize: '13px' }}>
            <Link href={src} style={styles.link}>
              Open photo
            </Link>
            {original ? (
              <>
                {'  ·  '}
                <Link href={original} style={styles.link}>
                  Download original
                </Link>
              </>
            ) : null}
          </Text>
        </>
      ) : (
        <Text style={styles.value}>Not provided</Text>
      )}
    </Section>
  )
}

function ApplicationNotification(props: ApplicationNotificationProps) {
  return (
    <BrandLayout preview={`New model application from ${props.full_name || 'applicant'}`}>
      <Text style={styles.eyebrow}>Scouting</Text>
      <Heading style={styles.h1}>New model application</Heading>

      <Photo title="Headshot" src={props.headshot_url} original={props.headshot_original_url} />
      <Photo
        title="Full-length photo"
        src={props.fullbody_url}
        original={props.fullbody_original_url}
      />

      <Hr style={styles.hr} />

      <Row title="Name" text={props.full_name} />
      <Row title="Age" text={props.age} />
      <Row title="Email" text={props.email} />
      <Row title="Phone" text={props.phone} />
      {props.guardian_full_name && <>
        <Row title="Guardian full name" text={props.guardian_full_name} />
        <Row title="Guardian email" text={props.guardian_email} />
        <Row title="Guardian phone" text={props.guardian_phone} />
        <Row title="Guardian consent" text={props.guardian_consent ? 'Confirmed' : 'Not provided'} />
      </>}
      <Row title="City" text={props.city} />
      <Row title="Height" text={props.height} />
      <Row title="Bust / chest" text={props.bust} />
      <Row title="Waist" text={props.waist} />
      <Row title="Hips" text={props.hips} />
      <Row title="Shoe" text={props.shoe} />
      <LinkRow title="Instagram" href={props.instagram} />
      <LinkRow title="TikTok" href={props.tiktok} />
      <Row title="About me" text={props.about} />
      <Row title="Experience" text={props.experience} />

      <Button style={styles.button} href={`${SITE_URL}/admin`}>
        Review in admin
      </Button>
      <Text style={styles.footer}>
        Photo links expire in 7 days. The full application, including both photos, stays available in
        the admin dashboard.
      </Text>
    </BrandLayout>
  )
}

export const template = {
  component: ApplicationNotification,
  displayName: 'Model application notification',
  subject: (data: Record<string, any>) =>
    `New model application, ${data['full_name'] || 'Website'}`,
  to: ADMIN_EMAIL,
  previewData: {
    full_name: 'Houda K.',
    email: 'houda@example.com',
    phone: '+233 53 5577 736',
    age: '21',
    city: 'Accra',
    height: '178cm',
    bust: '82',
    waist: '61',
    hips: '89',
    shoe: '39',
    instagram: '@houda',
    experience: 'Editorial work in Accra and Lagos.',
  },
} satisfies TemplateEntry
