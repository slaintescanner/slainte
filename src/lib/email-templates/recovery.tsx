import * as React from 'react'
import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Preview,
  Section,
  Text,
} from '@react-email/components'

interface RecoveryEmailProps {
  siteName: string
  confirmationUrl: string
}


export const RecoveryEmail = ({ confirmationUrl }: RecoveryEmailProps) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Pick a new password for your Sláinte account.</Preview>
    <Body style={main}>
      <Container style={container}>
        <Text style={wordmark}>sl&aacute;inte</Text>

        <Section style={card}>
          <Text style={eyebrow}>Password reset</Text>
          <Heading style={heading}>Let&rsquo;s get you back in</Heading>
          <Text style={lead}>
            Someone, hopefully you, asked to reset the password on your Sláinte account. Tap the
            button below and you can choose a new one in a few seconds.
          </Text>
          <Section style={{ marginTop: '26px', textAlign: 'center' }}>
            <Button href={confirmationUrl} style={cta}>
              Choose a new password
            </Button>
          </Section>
          <Text style={small}>For your safety, this link only works once and expires after an hour.</Text>
        </Section>

        <Hr style={rule} />


        <Section style={notice}>
          <Text style={noticeTitle}>Didn&rsquo;t ask for this?</Text>
          <Text style={noticeBody}>
            You can ignore this email. Your password stays the same and nobody can change it
            without this link.
          </Text>
        </Section>

        <Text style={footerNote}>Sláinte · Know what you&rsquo;re eating · tryslainte.com</Text>
      </Container>
    </Body>
  </Html>
)

export default RecoveryEmail

const green = '#1f4d3a'
const main = {
  backgroundColor: '#ffffff',
  fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif",
  color: '#1c3329',
}
const container = { maxWidth: '560px', margin: '0 auto', padding: '32px 24px 40px' }
const wordmark = { fontSize: '30px', fontWeight: 800, letterSpacing: '-0.5px', color: green, margin: '0 0 24px' }
const card = { border: '1px solid #e4ebe6', borderRadius: '24px', padding: '28px 24px', backgroundColor: '#f6f9f7' }
const eyebrow = { fontSize: '12px', fontWeight: 700, letterSpacing: '1.5px', textTransform: 'uppercase' as const, color: '#3f8a63', margin: '0 0 8px' }
const heading = { fontSize: '26px', lineHeight: '1.2', fontWeight: 800, color: green, margin: '0' }
const lead = { fontSize: '16px', lineHeight: '1.6', color: '#4b5f56', margin: '14px 0 0' }
const cta = { backgroundColor: green, color: '#ffffff', fontSize: '16px', fontWeight: 700, borderRadius: '999px', padding: '16px 32px', textDecoration: 'none' as const, display: 'inline-block' as const }
const small = { fontSize: '13px', color: '#77887f', textAlign: 'center' as const, margin: '16px 0 0' }
const stepRow = { marginBottom: '16px' }
const stepImageCell = { width: '70px', verticalAlign: 'top' as const }
const stepTitle = { fontSize: '16px', fontWeight: 700, color: green, margin: '0 0 4px' }
const stepBody = { fontSize: '15px', lineHeight: '1.55', color: '#4b5f56', margin: '0' }
const rule = { borderColor: '#e4ebe6', margin: '28px 0 0' }
const notice = { marginTop: '22px', borderLeft: '4px solid #e0a43a', paddingLeft: '14px' }
const noticeTitle = { fontSize: '15px', fontWeight: 700, color: green, margin: '0 0 4px' }
const noticeBody = { fontSize: '14px', lineHeight: '1.6', color: '#4b5f56', margin: '0' }
const footerNote = { fontSize: '13px', color: '#77887f', margin: '28px 0 0' }
