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

interface ContactNotificationProps {
  name?: string
  email?: string
  category?: string
  message?: string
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

function ContactNotification({
  name = ', ',
  email = ', ',
  category = ', ',
  message = ', ',
}: ContactNotificationProps) {
  return (
    <Html>
      <Head />
      <Preview>{`New contact message from ${name}`}</Preview>
      <Body style={body}>
        <Container style={container}>
          <Text style={eyebrow}>Brew Model Management</Text>
          <Heading style={heading}>New contact message</Heading>
          <Hr />
          <Section>
            <Text style={label}>Name</Text>
            <Text style={value}>{name}</Text>
            <Text style={label}>Email</Text>
            <Text style={value}>{email}</Text>
            <Text style={label}>Enquiry type</Text>
            <Text style={value}>{category}</Text>
            <Text style={label}>Message</Text>
            <Text style={value}>{message}</Text>
          </Section>
        </Container>
      </Body>
    </Html>
  )
}

export const template = {
  component: ContactNotification,
  displayName: 'Contact form notification',
  subject: (data: Record<string, any>) =>
    `New contact message, ${data['name'] || 'Website'}`,
  to: 'brewmodelmanagement@gmail.com',
  previewData: {
    name: 'Ama Mensah',
    email: 'ama@example.com',
    category: 'Bookings',
    message: 'We would like to discuss a campaign shoot in Accra next month.',
  },
} satisfies TemplateEntry
