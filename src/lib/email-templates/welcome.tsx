import React from 'react'
import {
  Body,
  Button,
  Column,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Img,
  Preview,
  Row,
  Section,
  Text,
} from '@react-email/components'
import type { TemplateEntry } from './registry'
import { SCORE_BANDS } from '@/services/score/thresholds'
import scanCharacter from '@/assets/mascot-bottle.png.asset.json'
import scoreCharacter from '@/assets/mascot-carrot.png.asset.json'
import understandCharacter from '@/assets/mascot-apple.png.asset.json'

const SITE_URL = 'https://tryslainte.com'

const absolute = (url: string) => (url.startsWith('http') ? url : `${SITE_URL}${url}`)

const STEPS = [
  {
    image: absolute(scanCharacter.url),
    title: 'Scan',
    body: 'Point your camera at any barcode, or type it in by hand.',
  },
  {
    image: absolute(scoreCharacter.url),
    title: 'Score',
    body: 'Get a score out of 100 built from nutrition, additives and how processed it is.',
  },
  {
    image: absolute(understandCharacter.url),
    title: 'Understand',
    body: 'See in plain words what lifted the score and what pulled it down.',
  },
]

interface Props {
  name?: string
}

const WelcomeEmail = ({ name }: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Scan your first product and see what is really in it.</Preview>
    <Body style={main}>
      <Container style={container}>
        <Text style={wordmark}>sl&aacute;inte</Text>

        <Section style={card}>
        <Text style={eyebrow}>Welcome</Text>
        <Heading style={heading}>
          {name ? `Welcome to Sláinte, ${name}` : 'Welcome to Sláinte'}
        </Heading>
        <Text style={lead}>
          Your account is ready. Sláinte reads the label so you do not have to: scan a barcode, get a
          score out of 100, and understand exactly why it landed there.
        </Text>
        </Section>

        <Section style={{ marginTop: '32px' }}>
          {STEPS.map((step) => (
            <Row key={step.title} style={stepRow}>
              <Column style={stepImageCell}>
                <Img src={step.image} alt="" width="56" height="56" style={stepImage} />
              </Column>
              <Column>
                <Text style={stepTitle}>{step.title}</Text>
                <Text style={stepBody}>{step.body}</Text>
              </Column>
            </Row>
          ))}
        </Section>

        <Section style={{ marginTop: '36px', textAlign: 'center' }}>
          <Button href={`${SITE_URL}/scan`} style={cta}>
            Scan your first product
          </Button>
        </Section>

        <Hr style={rule} />

        <Section style={card}>
        <Heading as="h2" style={subheading}>
          What the score means
        </Heading>
        <Section style={{ marginTop: '12px' }}>
          {SCORE_BANDS.map((band) => (
            <Row key={band.band} style={bandRow}>
              <Column style={bandNameCell}>
                <Text style={bandName}>{band.band}</Text>
                <Text style={bandRange}>{band.range}</Text>
              </Column>
              <Column>
                <Text style={bandVerdict}>{band.verdict}</Text>
              </Column>
            </Row>
          ))}
        </Section>
        <Text style={note}>
          If a product does not have reliable label data, Sláinte shows no score at all rather than a
          guess.
        </Text>
        </Section>

        <Hr style={rule} />

        <Text style={footerNote}>
          Scanning, scores and ingredient breakdowns are free with your account, and always will be.
          Membership is optional and only there if you want to support the work.
        </Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: WelcomeEmail,
  subject: 'Welcome to Sláinte',
  displayName: 'Welcome email',
  previewData: { name: 'Dylan' },
} satisfies TemplateEntry

const main = {
  backgroundColor: '#ffffff',
  fontFamily:
    "-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif",
  color: '#1c3329',
}

const container = {
  maxWidth: '560px',
  margin: '0 auto',
  padding: '32px 28px 40px',
}

const wordmark = {
  fontSize: '30px',
  fontWeight: 800,
  letterSpacing: '-0.5px',
  color: '#1f4d3a',
  margin: '0 0 28px',
}

const heading = {
  fontSize: '28px',
  lineHeight: '1.2',
  fontWeight: 800,
  color: '#1f4d3a',
  margin: '0',
}

const lead = {
  fontSize: '16px',
  lineHeight: '1.6',
  color: '#4b5f56',
  margin: '18px 0 0',
}

const stepRow = { marginBottom: '18px' }

const stepImageCell = { width: '76px', verticalAlign: 'top' as const }

const stepImage = { display: 'block' as const }

const stepTitle = {
  fontSize: '16px',
  fontWeight: 700,
  color: '#1f4d3a',
  margin: '0 0 4px',
}

const stepBody = {
  fontSize: '15px',
  lineHeight: '1.55',
  color: '#4b5f56',
  margin: '0',
}

const cta = {
  backgroundColor: '#1f4d3a',
  color: '#ffffff',
  fontSize: '16px',
  fontWeight: 700,
  borderRadius: '999px',
  padding: '16px 34px',
  textDecoration: 'none' as const,
  display: 'inline-block' as const,
}

const card = { border: '1px solid #e4ebe6', borderRadius: '24px', padding: '26px 22px', backgroundColor: '#f6f9f7', marginTop: '28px' }
const eyebrow = { fontSize: '12px', fontWeight: 700, letterSpacing: '1.5px', textTransform: 'uppercase' as const, color: '#3f8a63', margin: '0 0 8px' }

const rule = { borderColor: '#e4ebe6', margin: '36px 0 0' }

const subheading = {
  fontSize: '20px',
  fontWeight: 800,
  color: '#1f4d3a',
  margin: '0',
}

const bandRow = { marginBottom: '12px' }

const bandNameCell = { width: '170px', verticalAlign: 'top' as const }

const bandName = {
  fontSize: '15px',
  fontWeight: 700,
  color: '#1f4d3a',
  margin: '0',
}

const bandRange = {
  fontSize: '13px',
  color: '#77887f',
  margin: '2px 0 0',
}

const bandVerdict = {
  fontSize: '15px',
  lineHeight: '1.5',
  color: '#4b5f56',
  margin: '0',
}

const note = {
  fontSize: '14px',
  lineHeight: '1.6',
  color: '#77887f',
  margin: '18px 0 0',
}

const footerNote = {
  fontSize: '14px',
  lineHeight: '1.6',
  color: '#77887f',
  margin: '24px 0 0',
}
