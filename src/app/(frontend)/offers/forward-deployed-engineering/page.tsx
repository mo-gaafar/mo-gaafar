import { cache } from 'react'
import Link from 'next/link'
import { ContactOptions } from '../../../../components/ContactOptions'
import { Icon } from '../../../../components/Icon'
import { RequestPreview } from '../../../../components/RequestPreview'
import { getPayloadClient } from '../../../../lib/payload'
import { engineeringPath, offerContent, positioning } from '../../../../lib/positioning'
import { jsonLd, pageMetadata, siteUrl } from '../../../../lib/seo'

export const dynamic = 'force-dynamic'

const getOffer = cache(async () => {
  const payload = await getPayloadClient()
  return offerContent(await payload.findGlobal({ slug: 'home', depth: 0 }))
})

export async function generateMetadata() {
  const offer = await getOffer()
  return pageMetadata(offer.pilotSeoTitle, offer.pilotDescription, engineeringPath)
}

export default async function EngineeringPage() {
  const payload = await getPayloadClient()
  const offer = await getOffer()
  const [settings, reviews, studies] = await Promise.all([
    payload.findGlobal({ slug: 'site-settings', depth: 0 }),
    payload.find({ collection: 'testimonials', where: { and: [
      { featured: { equals: true } }, { author: { equals: offer.pilotReviewer } },
    ] }, limit: 1, depth: 0 }),
    payload.find({ collection: 'case-studies', where: { slug: { equals: offer.pilotCase } }, limit: 1, depth: 0 }),
  ])
  const review = reviews.docs[0]
  const study = studies.docs[0]
  const name = `${settings.firstName || 'Mohamed'} ${settings.lastName || 'Gaafar'}`
  const url = siteUrl() + engineeringPath
  const stages = [
    ['Scope the problem', offer.pilotScope],
    ['Build and iterate', offer.pilotBuild],
    ['Decide on rollout', offer.pilotHandover],
  ]
  const questions = [
    [offer.pilotQuestionOne, offer.pilotAnswerOne],
    [offer.pilotQuestionTwo, offer.pilotAnswerTwo],
    [offer.pilotQuestionThree, offer.pilotAnswerThree],
    [offer.pilotQuestionFour, offer.pilotAnswerFour],
  ]
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd({
        '@context': 'https://schema.org', '@type': 'Service', '@id': url + '#service',
        name: `${offer.pilotTitle} ${offer.pilotAccent}`, url, mainEntityOfPage: url, description: offer.pilotDescription,
        serviceType: ['Internal tool development', 'AI workflow automation', 'MVP development'],
        audience: { '@type': 'BusinessAudience', audienceType: offer.pilotAudience },
        provider: { '@type': 'Person', '@id': siteUrl() + '/#person', name, jobTitle: positioning(settings).role, url: siteUrl() },
      }) }} />
      <header className="hero offer-hero engineering-hero">
        <Link className="breadcrumbs" href="/#offers"><Icon name="arrowBack" /> All services</Link>
        <div className="hero-grid">
          <div>
            <p className="hero-kicker">{offer.pilotAudience}</p>
            <h1>{offer.pilotTitle} <em>{offer.pilotAccent}</em></h1>
            <p className="hero-lede">{offer.pilotIntro}</p>
            <div className="hero-actions">
              <a className="btn btn-primary" href="#contact">{offer.pilotAction} <Icon name="arrowDown" /></a>
              <a className="text-link" href={study || review ? '#proof' : '#process'}>
                {study || review ? 'See client work' : 'How I work'} <Icon name="arrowDown" />
              </a>
            </div>
          </div>
          <figure>
            <RequestPreview interactive />
            <figcaption>{offer.pilotCaption}</figcaption>
          </figure>
        </div>
      </header>
      {(study || review) && <section className="section responsibility-grid" id="proof">
        {study && <div>
          <p className="eyebrow">{study.client || 'Selected work'}</p>
          <h2>{study.title}</h2>
          {study.headlineMetric && study.headlineMetricLabel && (
            <p className="metric"><strong>{study.headlineMetric}</strong> {study.headlineMetricLabel}</p>
          )}
          <p>{study.summary}</p>
          {/* Native navigation preserves the offer document when returning to #proof. */}
          <a className="text-link" href={`/case-studies/${study.slug}`}>
            Read the case study <Icon name="arrowOutward" />
          </a>
        </div>}
        {review && <figure className="quote">
          <figcaption>
            <p className="eyebrow">Client feedback</p>
            <strong>{review.author}</strong>{[review.role, review.location].filter(Boolean).map((text, i) => <span key={i}> · {text}</span>)}
          </figcaption>
          {typeof review.rating === 'number' && <div className="review-rating" aria-label={`Rated ${review.rating} out of 5`}>
            <span className="review-stars" aria-hidden="true">{Array.from({ length: Math.floor(review.rating) }, (_, index) => <Icon key={index} name="star" size={30} />)}</span>
          </div>}
          <blockquote>“{review.quote}”</blockquote>
        </figure>}
      </section>}
      <section className="section" id="process">
        <div className="section-head">
          <p className="eyebrow">From workflow to MVP</p>
          <h2>{offer.pilotProcess}</h2>
          <p className="lead">A pilot works best when you have a workflow owner, a decision-maker and a budget for implementation. Bring a few anonymized examples of the work.</p>
        </div>
        <div className="deliverable-grid">
          {stages.map(([label, text], i) => (
            <article key={label} className="service reveal">
              <span className="step-number">0{i + 1}</span><h3>{label}</h3><p>{text}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="section engineering-questions">
        <div className="section-head"><p className="eyebrow">Planning a pilot</p><h2>Common questions</h2></div>
        {questions.map(([question, answer], i) => <article key={i}><h3>{question}</h3><p>{answer}</p></article>)}
      </section>
      <section className="section" id="contact">
        <div className="section-head">
          <p className="eyebrow">Start a conversation</p>
          <h2>{offer.pilotContact}</h2>
          <p className="lead">{offer.pilotPrompt}</p>
        </div>
        <ContactOptions email={settings.email} message={offer.pilotMessage} />
      </section>
    </>
  )
}
