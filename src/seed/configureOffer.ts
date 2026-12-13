import type { Payload } from 'payload'
import { sql } from '@payloadcms/db-postgres'
import { description, engineeringPath, homeDefaults, offerDefaults, roleTitle, siteTitle } from '../lib/positioning'

// Existing installations use schema push in development and additive upgrades in production.
export async function configureOffer(payload: Payload) {
  await payload.db.drizzle.transaction(async db => {
    await db.execute(sql`SELECT pg_advisory_xact_lock(20261213, 1)`)
    const done = await db.execute(sql`SELECT id FROM payload_migrations WHERE name = '20261213_engineering_offer'`)
    if (done.rows.length) return
    const columns = Object.entries(offerDefaults).map(([field, value]) => ({
      name: sql.identifier(field.replace(/[A-Z]/g, c => '_' + c.toLowerCase())), value,
    }))
    await db.execute(sql`ALTER TABLE home ${sql.join(columns.map(({name}) =>
      sql`ADD COLUMN IF NOT EXISTS ${name} varchar`), sql`, `)}`)
    await db.execute(sql`UPDATE home SET ${sql.join(columns.map(({name, value}) =>
      sql`${name} = coalesce(${name}, ${value})`), sql`, `)}`)

    // Replace only known seed values. A later restart must never reset an editor's changes.
    await db.execute(sql`UPDATE site_settings SET role_title = ${roleTitle}
      WHERE role_title IN ('AI Engineer & Fractional CTO','Senior Forward-Deployed Engineer')`)
    await db.execute(sql`UPDATE site_settings SET site_title = ${siteTitle}
      WHERE site_title IN ('Mohamed Gaafar — AI Engineer & Fractional CTO','Mohamed Gaafar — Senior Forward-Deployed Engineer')`)
    await db.execute(sql`UPDATE site_settings SET description = ${description}
      WHERE description IN ('AI engineer and fractional CTO. I build production RAG platforms, voice AI agents, and workflow automation, and run engineering for founders who need technical leadership without a full-time hire.',
        'Mohamed Gaafar is a senior forward-deployed engineer building internal tools, AI agents and pilot-ready MVPs with operations teams.')`)
    await db.execute(sql`UPDATE home SET kicker = ${homeDefaults.kicker}
      WHERE kicker IN ('Applied AI systems · Engineering leadership','AI engineering for operations teams')`)
    await db.execute(sql`UPDATE home SET headline = ${homeDefaults.headline}
      WHERE headline IN ('AI Engineer & Fractional CTO','Senior Forward-Deployed Engineer')`)
    await db.execute(sql`UPDATE home SET lede = ${homeDefaults.lede}
      WHERE lede IN ('I build AI systems that survive contact with production: enterprise RAG, voice agents, workflow automation. When a build needs more than code, I step in as fractional CTO and run architecture, hiring, and delivery.',
        'Mohamed Gaafar is a senior forward-deployed engineer building internal tools, AI agents and pilot-ready MVPs with operations teams.')`)
    await db.execute(sql`UPDATE home SET services_heading = ${homeDefaults.servicesHeading} WHERE services_heading = 'How I work'`)
    await db.execute(sql`UPDATE home SET services_intro = NULL WHERE services_intro = 'Most engagements take one of three shapes, from owning the whole engineering function to shipping a single well-defined build.'`)
    await db.execute(sql`UPDATE home_ctas SET label = 'Discuss your project', url = '#contact'
      WHERE label = 'Book a call' AND url = 'mailto:mohamed_gaafar@ieee.org' AND style = 'primary'`)
    await db.execute(sql`UPDATE home_ctas SET label = 'Explore AI pilots', url = ${engineeringPath}
      WHERE label = 'See case studies' AND url = '/#work' AND style = 'secondary'`)
    await db.execute(sql`INSERT INTO payload_migrations (name, batch) VALUES ('20261213_engineering_offer', 4)`)
  })
}
