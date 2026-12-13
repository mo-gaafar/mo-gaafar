import { Icon } from '../../components/Icon'
import Link from 'next/link'
import { getPayloadClient, mediaUrl } from '../../lib/payload'
import { jsonLd, siteUrl } from '../../lib/seo'
import { ContactOptions } from '../../components/ContactOptions'
import { ClientProof } from '../../components/ClientProof'
import { CatPlayground } from '../../components/CatPlayground'
import { NewsletterSignup } from '../../components/NewsletterSignup'
import { HeroPostcards } from '../../components/HeroPostcards'
import { engineeringPath, positioning } from '../../lib/positioning'
import { engineeringMessage } from '../../components/WhatsAppLink'
import { RequestPreview } from '../../components/RequestPreview'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const payload = await getPayloadClient()
  const [settings, caseStudies, reviews, posts] = await Promise.all([
    payload.findGlobal({ slug: 'site-settings' }),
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
  const { role, description } = positioning(settings)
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
                itemOffered: { '@type': 'Service', '@id': `${siteUrl()}${engineeringPath}#service`, name: 'Forward-deployed AI engineering', url: `${siteUrl()}${engineeringPath}` },
              },
              description,
              image: new URL(portrait, siteUrl()).href,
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
            <p className="hero-kicker">AI engineering for operations teams</p>
            <p className="hero-name">Hi, I’m {name}.</p>
            <h1>
              Internal tools.
              <span className="accent">Pilot-ready MVPs.</span>
            </h1>
            <p className="hero-lede">
              I’m a senior forward-deployed engineer. I work alongside your team to turn inboxes
              and spreadsheets into internal tools, test AI agents on real tasks and ship improvements in short cycles.
            </p>
            <div className="hero-actions">
              <Link className="btn btn-primary" href={engineeringPath}>
                Explore the pilot <Icon name="arrowOutward" />
              </Link>
              <a className="btn btn-secondary" href="#offers">
                See all services <Icon name="arrowDown" />
              </a>
            </div>
          </div>
          <aside className="hero-visual" aria-label="Portrait and a little about me">
            <div className="hero-portrait">
              <img src={portrait} width={480} height={540} fetchPriority="high" alt={name} />
            </div>
          </aside>
        </div>
        <HeroPostcards />
      </header>
      <ClientProof reviews={reviews} />
      <section className="section" id="offers">
        <div className="section-head">
          <p className="eyebrow">Ways to work together</p>
          <h2>What could your team stop doing by hand?</h2>
        </div>
        <Link className="featured-offer reveal" href={engineeringPath}>
          <div>
            <span className="offer-label">For operations teams</span>
            <h3>Forward-deployed AI engineering</h3>
            <p>
              Show me one repetitive workflow. I’ll build the first working version with the
              people who run it, then use their feedback to get it ready for a pilot.
            </p>
            <span className="offer-link">Try the workflow example <Icon name="arrowOutward" /></span>
          </div>
          <RequestPreview />
        </Link>
        <div className="other-services">
          <article>
            <h3>AI software factory for agencies</h3>
            <p>
              Connect client requests, planning, development, automated tests and maintenance.
            </p>
            <Link className="text-link" href="/offers/ai-software-factory">
              Explore agency delivery <Icon name="arrowOutward" />
            </Link>
          </article>
          <article>
            <h3>Workflow automation</h3>
            <p>
              Already have the right tools? I can automate routing, reminders and approvals between them.
            </p>
            <a className="text-link" href="#contact">
              Discuss your workflow <Icon name="arrowOutward" />
            </a>
          </article>
        </div>
      </section>
      {caseStudies.length > 0 && (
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
          <h2>What would you like to make work?</h2>
          <p className="lead">
            Tell me who does the work today, where they get stuck and what you’d like to test first.
          </p>
        </div>
        <ContactOptions email={settings.email} message={engineeringMessage} />
      </section>
    </>
  )
}
