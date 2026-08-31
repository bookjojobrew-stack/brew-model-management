import * as React from 'react'
import {
  Body,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Preview,
  Section,
  Text,
} from '@react-email/components'
import type { TemplateEntry } from './registry'

interface ApplicationNotificationProps {
  full_name?: string
  email?: string
  phone?: string
  city?: string
  height?: string
  bust?: string
  waist?: string
  hips?: string
  shoe?: string
  instagram?: string
  experience?: string
}

const body = { backgroundColor: '#ffffff', fontFamily: 'Helvetica, Arial, sans-serif' }
const container = { margin: '0 auto', padding: '32px 24px', maxWidth: '560px' }
const eyebrow = {
  fontSize: '11px',
  letterSpacing: '0.18em',
  textTransform: 'uppercase' as const,
  color: '#777777',
  margin: '0 0 8px',
}
const heading = { fontSize: '22px', color: '#000000', margin: '0 0 24px' }
const label = {
  fontSize: '11px',
  letterSpacing: '0.14em',
  textTransform: 'uppercase' as const,
  color: '#888888',
  margin: '0',
}
const value = { fontSize: '15px', color: '#111111', margin: '2px 0 16px' }

function Row({ title, text }: { title: string; text?: string | undefined }) {
  return (
    <>
      <Text style={label}>{title}</Text>
      <Text style={value}>{text || '—'}</Text>
    </>
  )
}

function ApplicationNotification(props: ApplicationNotificationProps) {
  return (
    <Html>
      <Head />
      <Preview>{`New model application from ${props.full_name || 'applicant'}`}</Preview>
      <Body style={body}>
        <Container style={container}>
          <Text style={eyebrow}>Brew Model Management</Text>
          <Heading style={heading}>New model application</Heading>
          <Hr />
          <Section>
            <Row title="Name" text={props.full_name} />
            <Row title="Email" text={props.email} />
            <Row title="Phone" text={props.phone} />
            <Row title="City" text={props.city} />
            <Row title="Height" text={props.height} />
            <Row title="Bust / chest" text={props.bust} />
            <Row title="Waist" text={props.waist} />
            <Row title="Hips" text={props.hips} />
            <Row title="Shoe" text={props.shoe} />
            <Row title="Instagram" text={props.instagram} />
            <Row title="Experience" text={props.experience} />
          </Section>
        </Container>
      </Body>
    </Html>
  )
}

export const template = {
  component: ApplicationNotification,
  displayName: 'Model application notification',
  subject: (data: Record<string, any>) =>
    `New model application — ${data['full_name'] || 'Website'}`,
  to: 'brewmodelmanagement@gmail.com',
  previewData: {
    full_name: 'Houda K.',
    email: 'houda@example.com',
    phone: '+233 53 55777 36',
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
