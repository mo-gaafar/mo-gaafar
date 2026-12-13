import Link from 'next/link'
import { ContactOptions } from '../../../../components/ContactOptions'
import { Icon } from '../../../../components/Icon'
import { RequestPreview } from '../../../../components/RequestPreview'
import { engineeringMessage } from '../../../../components/WhatsAppLink'
import { getPayloadClient } from '../../../../lib/payload'
import { engineeringPath, positioning } from '../../../../lib/positioning'
import { jsonLd, pageMetadata, siteUrl } from '../../../../lib/seo'

export const dynamic = 'force-dynamic'
const title = 'Forward-Deployed AI Engineering for Internal Tools & MVPs'
const description = 'Work with Mohamed Gaafar, a senior forward-deployed engineer, to build internal tools, test AI agents and launch an MVP pilot with your operations team.'
export const metadata = pageMetadata(title, description, engineeringPath)

const stages = [
  ['Watch the work', 'Walk me through a routine request and one that went wrong. We pick a narrow task, a pilot group and a measure of success, such as time to first reply.'],
  ['Build a working slice', 'I connect one input to one useful outcome. Your team tests it with representative requests, flags mistakes and tries the next version in short cycles.'],
  ['Prepare the pilot', 'We test permissions, edge cases and the manual fallback. I set up monitoring and hand over the code, a runbook and the remaining product decisions.'],
]
const questions = [
  ['What does a forward-deployed engineer do?', 'A forward-deployed engineer works directly with the people who use the software. I observe their workflow, write and deploy the code, then change it based on what happens in use.'],
  ['When is an MVP ready for a pilot?', 'A small group can finish the core task end to end. We know how to measure the result, who handles exceptions and how to switch back if something breaks. A wider rollout depends on what the pilot shows.'],
  ['Where do AI agents fit?', 'An agent can interpret a free-form request, look up an order or draft a response. I use ordinary software for fixed rules like permission checks and keep a person in charge of consequential actions.'],
  ['What do we need to get started?', 'Bring a workflow owner, a few anonymized examples and a decision you want the pilot to inform. We can start with sample data before connecting a live system.'],
]

export default async function EngineeringPage() {
  const payload = await getPayloadClient()
  const [settings, reviews] = await Promise.all([
    payload.findGlobal({ slug: 'site-settings' }),
    payload.find({ collection: 'testimonials', where: { and: [
      { featured: { equals: true } }, { author: { equals: 'Edogrado' } },
    ] }, limit: 1, depth: 0 }),
  ])
  const review = reviews.docs[0]
  const name = `${settings.firstName || 'Mohamed'} ${settings.lastName || 'Gaafar'}`
  const url = siteUrl() + engineeringPath
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd({
        '@context': 'https://schema.org', '@type': 'Service', '@id': url + '#service',
        name: 'Forward-deployed AI engineering', url, description,
        serviceType: ['Internal tool development', 'AI workflow automation', 'MVP development'],
        audience: { '@type': 'BusinessAudience', audienceType: 'Operations teams' },
        provider: { '@type': 'Person', '@id': siteUrl() + '/#person', name, jobTitle: positioning(settings).role, url: siteUrl() },
      }) }} />
      <header className="hero offer-hero engineering-hero">
        <Link className="breadcrumbs" href="/#offers"><Icon name="arrowBack" /> All services</Link>
        <div className="hero-grid">
          <div>
            <p className="hero-kicker">For operations teams</p>
            <h1>Forward-deployed <em>AI engineering</em></h1>
            <p className="hero-lede">
              I’m {name}, a senior forward-deployed engineer. I work with your operators to
              build internal tools and test a minimum viable product (MVP) on one real workflow.
            </p>
            <div className="hero-actions">
              <a className="btn btn-primary" href="#contact">Scope a pilot <Icon name="arrowOutward" /></a>
              <a className="text-link" href="#process">How I work <Icon name="arrowDown" /></a>
            </div>
          </div>
          <figure>
            <RequestPreview interactive />
            <figcaption>Try the three steps to see how a dispatch team could handle a pickup change.</figcaption>
          </figure>
        </div>
      </header>
      <section className="section" id="process">
        <div className="section-head">
          <p className="eyebrow">From workflow to MVP</p>
          <h2>One task, tested with the people who do it.</h2>
          <p className="lead">
            Take the dispatch example. A request lands in a shared inbox. An AI agent finds the
            booking, checks available slots and drafts a reply. A dispatcher reviews it before
            anything goes out. If the booking is ambiguous, the tool routes it to a person.
          </p>
        </div>
        <div className="deliverable-grid">
          {stages.map(([label, text], i) => (
            <article key={label} className="service reveal">
              <span className="step-number">0{i + 1}</span><h3>{label}</h3><p>{text}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="section responsibility-grid">
        <div>
          <p className="eyebrow">Related work</p>
          <h2>From the inbox to a review queue</h2>
          <p>I built an email auditing system for the Sports Nutrition Association. It flags unanswered support requests and surfaces negative sentiment across thousands of threads.</p>
          <Link className="text-link" href="/case-studies/email-auditing-with-sentiment-analysis">
            Read the email auditing case study <Icon name="arrowOutward" />
          </Link>
        </div>
        {review && <figure className="quote">
          <blockquote>“{review.quote}”</blockquote>
          <figcaption>{[review.author, review.location, 'Clinic management MVP'].filter(Boolean).join(' · ')}</figcaption>
        </figure>}
      </section>
      <section className="section engineering-questions">
        <div className="section-head"><p className="eyebrow">Planning a pilot</p><h2>Common questions</h2></div>
        {questions.map(([question, answer]) => <article key={question}><h3>{question}</h3><p>{answer}</p></article>)}
      </section>
      <section className="section" id="contact">
        <div className="section-head">
          <p className="eyebrow">Start a conversation</p>
          <h2>What would you like to pilot?</h2>
          <p className="lead">Tell me who does the work, what they do by hand and what a better first version would change.</p>
        </div>
        <ContactOptions email={settings.email} message={engineeringMessage} />
      </section>
    </>
  )
}
