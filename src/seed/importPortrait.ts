import path from 'node:path'
import { existsSync, statSync } from 'node:fs'
import { sql } from '@payloadcms/db-postgres'
import type { Payload } from 'payload'

// One-time import through Payload so the storage adapter, focal point and sizes all apply.
export async function importPortrait(payload: Payload) {
  await payload.db.drizzle.transaction(async db => {
    await db.execute(sql`SELECT pg_advisory_xact_lock(20261213, 2)`)
    const done = await db.execute(sql`SELECT id FROM payload_migrations WHERE name = '20261213_linkedin_portrait'`)
    const filename = 'mohamed-gaafar.png'
    const filePath = path.join(process.cwd(), 'src', 'seed', filename)
    if (done.rows.length) {
      // Older local-disk deployments retained the media row but lost the upload on redeploy.
      // Rebuild only this missing seed file, never reassign a cleared or replaced profile.
      const directory = payload.collections.media.config.upload.staticDir || path.join(process.cwd(), 'media')
      if (process.env.S3_BUCKET || existsSync(path.join(directory, filename))) return
      const { profileImage } = await payload.findGlobal({ slug: 'site-settings', depth: 1 })
      if (profileImage && typeof profileImage === 'object' && profileImage.filename === filename &&
          profileImage.filesize === statSync(filePath).size) {
        await payload.update({ collection: 'media', id: profileImage.id, filePath, data: {}, overwriteExistingFiles: true })
      }
      return
    }
    const settings = await payload.findGlobal({ slug: 'site-settings', depth: 0 })
    if (!settings.id) return
    if (!settings.profileImage) {
      const existing = await payload.find({ collection: 'media', where: { filename: { equals: filename } }, limit: 1 })
      const photo = existing.docs[0] ?? await payload.create({
        collection: 'media',
        filePath,
        data: { alt: 'Mohamed Gaafar' },
      })
      await payload.updateGlobal({ slug: 'site-settings', data: { profileImage: photo.id } })
    }
    await db.execute(sql`INSERT INTO payload_migrations (name, batch) VALUES ('20261213_linkedin_portrait', 5)`)
  })
}
