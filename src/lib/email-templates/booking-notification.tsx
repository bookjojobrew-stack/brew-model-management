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

interface BookingNotificationProps {
  contact_person?: string
  company?: string
  email?: string
  phone?: string
  project_type?: string
  budget_range?: string
  shoot_date?: string
  shoot_location?: string
  preferred_model?: string
  description?: string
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
      <Text style={value}>{text || ', '}</Text>
    </>
  )
}

function BookingNotification(props: BookingNotificationProps) {
  return (
    <Html>
      <Head />
      <Preview>{`New booking enquiry from ${props.contact_person || 'client'}`}</Preview>
      <Body style={body}>
        <Container style={container}>
          <Text style={eyebrow}>Brew Model Management</Text>
          <Heading style={heading}>New booking enquiry</Heading>
          <Hr />
          <Section>
            <Row title="Contact" text={props.contact_person} />
            <Row title="Company" text={props.company} />
            <Row title="Email" text={props.email} />
            <Row title="Phone" text={props.phone} />
            <Row title="Project type" text={props.project_type} />
            <Row title="Budget range" text={props.budget_range} />
            <Row title="Shoot date" text={props.shoot_date} />
            <Row title="Shoot location" text={props.shoot_location} />
            <Row title="Model of interest" text={props.preferred_model} />
            <Row title="Project details" text={props.description} />
          </Section>
        </Container>
      </Body>
    </Html>
  )
}

export const template = {
  component: BookingNotification,
  displayName: 'Booking enquiry notification',
  subject: (data: Record<string, any>) =>
    `New booking enquiry, ${data['contact_person'] || 'Website'}`,
  to: 'brewmodelmanagement@gmail.com',
  previewData: {
    contact_person: 'Ama Mensah',
    company: 'Studio Nine',
    email: 'ama@example.com',
    phone: '+233 53 5577 736',
    project_type: 'Campaign',
    budget_range: '$5,000 - $10,000',
    shoot_date: '2026-10-02',
    shoot_location: 'Accra',
    preferred_model: 'houda',
    description: 'Two-day campaign shoot, one female model.',
  },
} satisfies TemplateEntry
