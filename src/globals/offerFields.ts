import type { Field } from 'payload'
import { offerDefaults } from '../lib/positioning'

function copy(name: keyof typeof offerDefaults, label: string, maxLength = 500): Field {
  const options = { name, label, maxLength, defaultValue: offerDefaults[name], required: true }
  return maxLength > 120 ? { ...options, type: 'textarea' } : { ...options, type: 'text' }
}

export const offerFields: Field[] = [
  { type: 'collapsible', label: 'Homepage card and offer introduction', fields: [
    copy('pilotAudience', 'Audience', 70),
    { type: 'row', fields: [
      copy('pilotTitle', 'Offer headline', 40),
      copy('pilotAccent', 'Highlighted line', 40),
    ] },
    copy('pilotSummary', 'Homepage card'),
    copy('pilotIntro', 'Offer introduction'),
    copy('pilotAction', 'Contact button', 36),
    copy('pilotCaption', 'Interactive example caption'),
  ] },
  { type: 'collapsible', label: 'Delivery and proof', fields: [
    copy('pilotProcess', 'Process heading', 90),
    copy('pilotScope', 'Scope and success criteria'),
    copy('pilotBuild', 'Working software'),
    copy('pilotHandover', 'Handover and rollout'),
    copy('pilotReviewer', 'Featured testimonial author (exact name)', 100),
    copy('pilotCase', 'Case study slug', 120),
  ] },
  { type: 'collapsible', label: 'Frequently asked questions', fields: [
    copy('pilotQuestionOne', 'Question 1', 120), copy('pilotAnswerOne', 'Answer 1'),
    copy('pilotQuestionTwo', 'Question 2', 120), copy('pilotAnswerTwo', 'Answer 2'),
    copy('pilotQuestionThree', 'Question 3', 120), copy('pilotAnswerThree', 'Answer 3'),
    copy('pilotQuestionFour', 'Question 4', 120), copy('pilotAnswerFour', 'Answer 4'),
  ] },
  { type: 'collapsible', label: 'Contact and search previews', fields: [
    copy('pilotContact', 'Contact heading', 110),
    copy('pilotPrompt', 'Brief instructions'),
    copy('pilotMessage', 'Prefilled WhatsApp and email message'),
    copy('pilotSeoTitle', 'Page title before your name', 65),
    copy('pilotDescription', 'Search and social description', 180),
  ] },
]
