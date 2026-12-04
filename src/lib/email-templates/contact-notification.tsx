import React from 'react'
import { Body, Container, Head, Heading, Hr, Html, Preview, Section, Text } from '@react-email/components'
import type { TemplateEntry } from './registry'

interface Props {
  topic?: string
  productName?: string
  brand?: string
  message?: string
  email?: string
}

const ContactNotification = ({ topic, productName, brand, message, email }: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>{`New message: ${topic ?? 'Contact form'}`}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Text style={eyebrow}>Sláinte contact form</Text>
        <Heading style={h1}>{topic ?? 'New message'}</Heading>
        <Section style={card}>
          <Text style={label}>From</Text>
          <Text style={value}>{email ?? 'No email given'}</Text>
          {productName ? (
            <>
              <Text style={label}>Product</Text>
              <Text style={value}>{brand ? `${productName} (${brand})` : productName}</Text>
            </>
          ) : null}
          <Text style={label}>Message</Text>
          <Text style={{ ...value, whiteSpace: 'pre-wrap' }}>{message ?? ''}</Text>
        </Section>
        <Hr style={hr} />
        <Text style={foot}>Reply to this email to answer them directly.</Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: ContactNotification,
  subject: (d: Record<string, any>) => `Contact form: ${d['topic'] ?? 'New message'}`,
  displayName: 'Contact form notification',
  to: 'slaintescanner@gmail.com',
  previewData: {
    topic: 'Feedback',
    message: 'Very good app love the colours and information',
    email: 'someone@example.com',
  },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: 'Arial, sans-serif' }
const container = { padding: '24px 25px', maxWidth: '560px' }
const eyebrow = { color: '#4d8b31', fontSize: '12px', fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase' as const, margin: 0 }
const h1 = { color: '#1f3d2b', fontSize: '24px', margin: '8px 0 20px' }
const card = { backgroundColor: '#f6f7f2', borderRadius: '16px', padding: '16px 20px' }
const label = { color: '#6b7466', fontSize: '12px', fontWeight: 700, margin: '12px 0 2px' }
const value = { color: '#1f3d2b', fontSize: '15px', lineHeight: '22px', margin: 0 }
const hr = { borderColor: '#e5e7e0', margin: '24px 0 12px' }
const foot = { color: '#6b7466', fontSize: '13px' }
