import * as React from 'react'
import { Button, Heading, Text } from '@react-email/components'
import { BrandLayout, styles } from './brand'

interface SignupEmailProps {
  siteName: string
  siteUrl: string
  recipient: string
  confirmationUrl: string
}

export const SignupEmail = ({ siteName, recipient, confirmationUrl }: SignupEmailProps) => (
  <BrandLayout preview={`Verify your email for ${siteName}`}>
    <Text style={styles.eyebrow}>Welcome to Brew</Text>
    <Heading style={styles.h1}>Verify your email</Heading>
    <Text style={styles.text}>
      Thanks for creating an account with {siteName}. Confirm {recipient} to activate your model
      account and access your dashboard.
    </Text>
    <Button style={styles.button} href={confirmationUrl}>
      Verify my email
    </Button>
    <Text style={{ ...styles.text, margin: '28px 0 0', fontSize: '13px', color: '#777777' }}>
      Or paste this link into your browser:
      <br />
      {confirmationUrl}
    </Text>
    <Text style={styles.footer}>
      If you didn’t create this account, you can safely ignore this email.
      <br />
      Brew Model Management, Accra · Cape Town · Johannesburg
    </Text>
  </BrandLayout>
)

export default SignupEmail
