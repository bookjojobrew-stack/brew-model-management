import * as React from 'react'
import { Body, Container, Head, Html, Img, Preview, Section } from '@react-email/components'

export const SITE_URL = 'https://brewmodels.com'
export const LOGO_URL =
  'https://brewmodels.com/__l5e/assets-v1/fe4cd533-cedc-4b55-81b8-055e904b4c07/brew-logo.png'
export const ADMIN_EMAIL = 'brewmodelmanagement@gmail.com'

export const styles = {
  main: { backgroundColor: '#ffffff', fontFamily: 'Helvetica, Arial, sans-serif' },
  container: { margin: '0 auto', padding: '0 0 40px', maxWidth: '560px', width: '100%' },
  logoBand: { backgroundColor: '#000000', padding: '26px 24px', textAlign: 'center' as const },
  inner: { padding: '32px 24px 0' },
  eyebrow: {
    fontSize: '11px',
    letterSpacing: '0.2em',
    textTransform: 'uppercase' as const,
    color: '#8a8a8a',
    margin: '0 0 10px',
  },
  h1: {
    fontSize: '26px',
    lineHeight: '1.2',
    color: '#000000',
    fontWeight: 'normal' as const,
    margin: '0 0 20px',
  },
  text: { fontSize: '15px', lineHeight: '1.65', color: '#333333', margin: '0 0 18px' },
  button: {
    display: 'inline-block',
    backgroundColor: '#000000',
    color: '#ffffff',
    fontSize: '12px',
    letterSpacing: '0.2em',
    textTransform: 'uppercase' as const,
    padding: '16px 32px',
    textDecoration: 'none',
  },
  link: { color: '#000000', textDecoration: 'underline' },
  hr: { borderColor: '#e6e6e6', margin: '32px 0' },
  label: {
    fontSize: '11px',
    letterSpacing: '0.16em',
    textTransform: 'uppercase' as const,
    color: '#8a8a8a',
    margin: '0',
  },
  value: { fontSize: '15px', color: '#111111', margin: '2px 0 16px' },
  footer: { fontSize: '11px', lineHeight: '1.7', color: '#9a9a9a', margin: '32px 0 0' },
}

export function BrandLayout({
  preview,
  children,
}: {
  preview: string
  children: React.ReactNode
}) {
  return (
    <Html lang="en" dir="ltr">
      <Head />
      <Preview>{preview}</Preview>
      <Body style={styles.main}>
        <Container style={styles.container}>
          <Section style={styles.logoBand}>
            <Img
              src={LOGO_URL}
              alt="Brew Model Management"
              width="150"
              style={{ margin: '0 auto', display: 'block', maxWidth: '100%' }}
            />
          </Section>
          <Section style={styles.inner}>{children}</Section>
        </Container>
      </Body>
    </Html>
  )
}
