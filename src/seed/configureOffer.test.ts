import assert from 'node:assert/strict'
import { getPayload } from 'payload'
import config from '../payload.config'
import { configureOffer } from './configureOffer'
import { importPortrait } from './importPortrait'
import { offerDefaults } from '../lib/positioning'

const database = new URL(process.env.DATABASE_URL!)
assert.equal(database.hostname, '127.0.0.1')
assert.equal(database.port, '55439')
const payload = await getPayload({ config })
try {
  const home = await payload.findGlobal({ slug: 'home' })
  assert.equal(home.pilotSeoTitle, offerDefaults.pilotSeoTitle)
  const { profileImage } = await payload.findGlobal({ slug: 'site-settings' })
  assert.ok(profileImage && typeof profileImage === 'object')
  assert.equal(profileImage.filename, 'mohamed-gaafar.png')
  assert.ok(profileImage.sizes?.thumbnail?.url)
  try {
    await payload.updateGlobal({ slug: 'home', data: { pilotAction: 'An editor change' } })
    await payload.updateGlobal({ slug: 'site-settings', data: { profileImage: null } })
    await configureOffer(payload)
    await importPortrait(payload)
    assert.equal((await payload.findGlobal({ slug: 'home' })).pilotAction, 'An editor change')
    assert.equal((await payload.findGlobal({ slug: 'site-settings' })).profileImage, null)
  } finally {
    await payload.updateGlobal({ slug: 'home', data: { pilotAction: home.pilotAction } })
    await payload.updateGlobal({ slug: 'site-settings', data: { profileImage: profileImage.id } })
  }
  console.log('CMS migration, portrait upload, thumbnails and saved changes passed.')
} finally {
  await payload.destroy()
}
process.exit(0)
