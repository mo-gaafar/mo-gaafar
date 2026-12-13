import { Icon } from '../../components/Icon'
import Link from 'next/link'
import Image from 'next/image'
import { getPayloadClient, mediaAlt, mediaUrl } from '../../lib/payload'
import { jsonLd, siteUrl } from '../../lib/seo'
import { ContactOptions } from '../../components/ContactOptions'
import { ClientProof } from '../../components/ClientProof'
import { CatPlayground } from '../../components/CatPlayground'
import { NewsletterSignup } from '../../components/NewsletterSignup'
import { HeroPostcards } from '../../components/HeroPostcards'
import { engineeringPath, homeDefaults, offerContent, positioning } from '../../lib/positioning'
import { RequestPreview } from '../../components/RequestPreview'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const payload = await getPayloadClient()
  const [settings, home, caseStudies, reviews, posts] = await Promise.all([
    payload.findGlobal({ slug: 'site-settings' }),
    payload.findGlobal({ slug: 'home', depth: 0 }),
    payload
      .find({
        collection: 'case-studies',
        where: { featured: { equals: true } },
        sort: 'order',
        limit: 3,
        depth: 1,
      })
      .then((r) => r.docs),
    payload.find({ collection: 'testimonials', where: { featured: { equals: true } }, sort: 'order', pagination: false, depth: 0 }).then((r) => r.docs),
    payload.find({
      collection: 'posts',
      where: { and: [{ archived: { not_equals: true } }, { date: { less_than_equal: new Date().toISOString() } }] },
      sort: '-date',
      limit: 3,
      depth: 0,
    }).then((r) => r.docs),
  ])
  const name = `${settings.firstName || 'Mohamed'} ${settings.lastName || 'Gaafar'}`
  const portrait = mediaUrl(settings.profileImage, '/img/mo.jpeg')!
  // Payload returns the CMS host in production. Its media route is also served by this app.
  const imageURL = new URL(portrait, siteUrl())
  const portraitSrc = imageURL.pathname.startsWith('/api/media/file/') ? imageURL.pathname : portrait
  const { role, description } = positioning(settings)
  const offer = offerContent(home)
  const service = `${offer.pilotTitle} ${offer.pilotAccent}`
  const [headline, ...accent] = (home.headline || homeDefaults.headline).trim().split(/\r?\n/)
  const actions = (home.ctas ?? []).filter(({ url }) => /^(?:\/(?![\/\\])|#|https:\/\/|mailto:|tel:)/i.test(url))
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd({
            '@context': 'https://schema.org',
            '@type': 'ProfilePage',
            url: siteUrl(),
            mainEntity: {
              '@type': 'Person',
              '@id': `${siteUrl()}/#person`,
              name,
              jobTitle: role,
              makesOffer: {
                '@type': 'Offer',
                itemOffered: { '@type': 'Service', '@id': `${siteUrl()}${engineeringPath}#service`, name: service, url: `${siteUrl()}${engineeringPath}` },
              },
              description,
              image: new URL(portraitSrc, siteUrl()).href,
              sameAs: settings.socials
                ?.filter((s) => s.url.startsWith('https://'))
                .map((s) => s.url),
            },
          }),
        }}
      />
      <header className="hero hub-hero" id="about">
        <div className="hero-grid">
          <div className="hero-copy">
            {home.kicker && <p className="hero-kicker">{home.kicker}</p>}
            <p className="hero-name">Hi, I’m {name}.</p>
            <h1>
              {headline}{accent.length > 0 && <> <span className="accent">{accent.join(' ')}</span></>}
            </h1>
            <p className="hero-lede">{home.lede || homeDefaults.lede}</p>
            <div className="hero-actions">
              {actions.map(({ url, label, style }) => (
                <Link key={url} className={style === 'link' ? 'text-link' : `btn btn-${style || 'primary'}`} href={url}>
                  {label} <Icon name={url.startsWith('#') ? 'arrowDown' : 'arrowOutward'} />
                </Link>
              ))}
              {!actions.length && <a className="btn btn-primary" href="#contact">{offer.pilotAction} <Icon name="arrowDown" /></a>}
            </div>
          </div>
          <aside className="hero-visual" aria-label="Portrait and a little about me">
            <div className="hero-portrait">
              <Image src={portraitSrc} width={800} height={800} priority sizes="(max-width: 880px) 110px, 430px"
                unoptimized={!portraitSrc.startsWith('/')} alt={mediaAlt(settings.profileImage, name)} />
            </div>
          </aside>
        </div>
        <HeroPostcards />
      </header>
      {home.visibility?.showTestimonials !== false && <ClientProof reviews={reviews} />}
      <section className="section" id="offers">
        <div className="section-head">
          <p className="eyebrow">Ways to work together</p>
          <h2>{home.servicesHeading || homeDefaults.servicesHeading}</h2>
          {home.servicesIntro && <p className="lead">{home.servicesIntro}</p>}
        </div>
        <Link className="featured-offer reveal" href={engineeringPath}>
          <div>
            <span className="offer-label">{offer.pilotAudience}</span>
            <h3>{service}</h3>
            <p>{offer.pilotSummary}</p>
            <span className="offer-link">Try the workflow example <Icon name="arrowOutward" /></span>
          </div>
          <RequestPreview />
        </Link>
        <div className="other-services">
          <article>
            <h3>Fractional CTO</h3>
            <p>I help founders decide what to build, evaluate vendors and set engineering priorities. Your team gets a technical roadmap and a partner for the hard decisions.</p>
            <a className="text-link" href="#contact">
              Discuss technical leadership <Icon name="arrowDown" />
            </a>
          </article>
          <article>
            <h3>AI software factory for agencies</h3>
            <p>
              Connect client requests, planning, development, automated tests and maintenance.
            </p>
            <Link className="text-link" href="/offers/ai-software-factory">
              Explore agency delivery <Icon name="arrowOutward" />
            </Link>
          </article>
        </div>
      </section>
      {home.visibility?.showCaseStudies !== false && caseStudies.length > 0 && (
        <section className="section" id="work">
          <div className="section-head">
            <p className="eyebrow">Selected work</p>
            <h2>AI tools in daily use</h2>
          </div>
          <div className="case-grid">
            {caseStudies.map((c) => (
              <article className="case reveal" key={c.id}>
                <div>
                  {c.role && (
                    <p className="role">
                      {c.role}
                      {c.client ? ` · ${c.client}` : ''}
                    </p>
                  )}
                  <h3>
                    <Link href={`/case-studies/${c.slug}`}>{c.title}</Link>
                  </h3>
                  <p className="muted">{c.summary}</p>
                </div>
                <Link className="text-link" href={`/case-studies/${c.slug}`}>
                  Read the case study <Icon name="arrowOutward" />
                </Link>
              </article>
            ))}
          </div>
        </section>
      )}
      <section className="section about-compact" id="background">
        <div className="section-head">
          <p className="eyebrow">A little more about me</p>
          <h2>
            Curious by nature.
            <br />
            Engineer by practice.
          </h2>
          <p className="lead">
            My work spans AI systems, software engineering and technical leadership. I care about
            what happens after the demo: a system people can understand, operate and improve.
          </p>
          <div className="hero-actions">
            <Link href="/resume" className="text-link">
              My background <Icon name="arrowOutward" />
            </Link>
            <Link href="/projects" className="text-link">
              Projects <Icon name="arrowOutward" />
            </Link>
            <Link href="/blog" className="text-link">
              Writing <Icon name="arrowOutward" />
            </Link>
          </div>
        </div>
        <CatPlayground />
      </section>
      <section className="section" id="writing" aria-labelledby="writing-heading">
        <div className="section-head">
          <p className="eyebrow">From my notebook</p>
          <h2 id="writing-heading">Ideas, experiments, and lessons learned.</h2>
          <p className="lead">Practical notes on AI, automation, and building useful software.</p>
        </div>
        <div className="writing-layout">
          <div>
            {posts.map((post) => (
              <article className="post-row reveal" key={post.id}>
                <p className="meta"><time dateTime={post.date}>{new Date(post.date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' })}</time></p>
                <h3><Link href={`/blog/${post.slug}`}>{post.title}</Link></h3>
                <p className="muted">{post.description}</p>
                <Link className="text-link" href={`/blog/${post.slug}`}>Read the article <Icon name="arrowOutward" /></Link>
              </article>
            ))}
            <Link className="text-link writing-all" href="/blog">Explore all writing <Icon name="arrowOutward" /></Link>
          </div>
          <NewsletterSignup newsletter={settings.newsletter} />
        </div>
      </section>
      <section className="section" id="contact">
        <div className="section-head">
          <p className="eyebrow">Let’s talk</p>
          <h2>What’s holding your team back?</h2>
          <p className="lead">{offer.pilotPrompt}</p>
        </div>
        <ContactOptions email={settings.email} message={offer.pilotMessage} />
      </section>
    </>
  )
}
