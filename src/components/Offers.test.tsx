import assert from 'node:assert/strict'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { ClientProof } from './ClientProof'
import { initialReviews } from '../seed/reviews'
import { FactoryWalkthrough } from './FactoryWalkthrough'
import { CatPlayground } from './CatPlayground'
import { makeCat, makePettingHand } from '../lib/catScene'
import { Box3, Mesh, PerspectiveCamera, Texture, Vector3 } from 'three'
import { createMarmaladeMotion } from '../lib/marmalade'
import { ContactOptions } from './ContactOptions'
import { WhatsAppLink, defaultMessage, engineeringMessage, factoryMessage } from './WhatsAppLink'
import { RequestPreview } from './RequestPreview'
import { offerContent, offerDefaults, positioning, roleTitle } from '../lib/positioning'
import PageTransition from '../app/(frontend)/template'
import { conversionEvent } from '../lib/conversion'

assert.deepEqual(conversionEvent('mailto:a@example.com?body=private'), { event: 'contact_click', method: 'email' })
assert.deepEqual(conversionEvent('https://wa.me/123?text=private'), { event: 'contact_click', method: 'whatsapp' })
assert.deepEqual(conversionEvent('#contact'), { event: 'project_cta' })
assert.equal(conversionEvent('/unrelated'), undefined)

assert.equal(positioning(null).role, roleTitle)
assert.equal(offerContent({ pilotTitle: 'An edited title' }).pilotTitle, 'An edited title')
assert.equal(offerContent({ pilotTitle: ' ' }).pilotTitle, offerDefaults.pilotTitle)
assert.match(renderToStaticMarkup(<ContactOptions email="a@example.com" message="A&B?" />), /body=A%26B%3F/)
assert.equal(positioning({ roleTitle: 'My updated role' }).role, 'My updated role')
assert.doesNotMatch(renderToStaticMarkup(<RequestPreview />), /<button/)
const demo = renderToStaticMarkup(<RequestPreview interactive />)
assert.equal((demo.match(/aria-pressed=/g) ?? []).length, 3)
assert.match(demo, /New request/)
for (const message of [defaultMessage, engineeringMessage, factoryMessage, 'A&B? "quotes" + café']) {
  const link = renderToStaticMarkup(<WhatsAppLink message={message} />)
  const href = link.match(/href="([^"]+)"/)![1]
  const url = new URL(href)
  assert.equal(url.origin, 'https://wa.me')
  assert.equal(url.pathname, '/393514277009')
  assert.equal(url.searchParams.get('text'), message)
  assert.match(link, /<svg/)
}
const contact = renderToStaticMarkup(<ContactOptions email="hello@example.com" />)
assert.equal((contact.match(/https:\/\/wa.me\//g) ?? []).length, 1)
assert.match(contact, /mailto:hello@example.com/)
assert.match(contact, /<details class="contact-number"><summary>Show phone number<\/summary>/)
assert.doesNotMatch(contact, /<details[^>]*\bopen\b/)
assert.doesNotMatch(renderToStaticMarkup(<ContactOptions />), /mailto:/)
const noScriptPage = renderToStaticMarkup(
  <PageTransition>
    <h2 className="reveal">Visible without JavaScript</h2>
  </PageTransition>,
)
assert.doesNotMatch(noScriptPage, /data-reveal=|hidden/)

const walkthrough = renderToStaticMarkup(<FactoryWalkthrough />)
for (const match of walkthrough.matchAll(/href="#([^"]+)"/g)) {
  assert.ok(
    walkthrough.includes(`id="${match[1]}"`),
    'Each lifecycle link must reach a rendered stage',
  )
}
assert.match(walkthrough, /automated tests, quality checks and security scans/)
assert.match(walkthrough, /updates pass through testing and the agreed approval gates/)
const reviewFixtures = initialReviews.map((review, id) => ({ ...review, id, rating: 5, createdAt: '', updatedAt: '' }))
const proof = renderToStaticMarkup(<ClientProof reviews={reviewFixtures} />)
assert.match(proof, /Happy clients/)
assert.match(proof, /Good work is a collaboration/)
assert.doesNotMatch(proof, /Upwork|Top Rated Plus|Job Success|total jobs/)
for (const author of ['Edogrado', 'Evan', 'Dan', 'Samsung']) assert.ok(proof.includes(author))
assert.match(proof, /France/)
assert.equal((proof.match(/class="review-stars"/g) ?? []).length, 4)
assert.equal((proof.match(/data-testid="StarRoundedIcon"/g) ?? []).length, 20)
assert.equal((proof.match(/data-country="US"/g) ?? []).length, 2)
assert.equal((proof.match(/data-country="KE"/g) ?? []).length, 1)
assert.equal((proof.match(/data-country="FR"/g) ?? []).length, 1)
assert.match(proof, /aria-label="Next reviews"/)
assert.match(proof, /id="review-track" tabindex="0"/)
assert.equal(renderToStaticMarkup(<ClientProof reviews={[]} />), '')
assert.doesNotMatch(renderToStaticMarkup(<ClientProof reviews={[{ ...reviewFixtures[0], rating: null }]} />), /review-stars/)
const residentCat = renderToStaticMarkup(<CatPlayground />)
assert.match(residentCat, /<canvas/)
assert.doesNotMatch(residentCat, /Meet the 3D cat/)
assert.match(residentCat, /aria-expanded="false" aria-controls="cat-history"/)
assert.match(residentCat, /id="cat-history" hidden/)
assert.match(residentCat, /Currently GPT-6.3 Astra High/)
assert.match(residentCat, /GPT-6.2 Astra/)
assert.equal((residentCat.match(/aria-pressed="true"/g) ?? []).length, 1)
assert.match(residentCat, /2026-12-11.*2026-12-13/)

for (const version of [1, 2] as const) {
  const early = makeCat(version)
  assert.equal(early.lids.children.length, 0)
  assert.equal(early.legs[0].children.length, version === 1 ? 1 : 2)
  assert.ok(!Array.isArray((early.tail.children[0] as Mesh).material))
}

const rig = makeCat()
const { cat, legs, eyes, head, lids } = rig
assert.equal(lids.visible, false)
const hand = makePettingHand()
head.add(hand)
hand.position.set(.13, .715, .025)
hand.rotation.z = .075
cat.updateMatrixWorld()
const palmBounds = new Box3().setFromObject(hand, true)
assert.ok(palmBounds.min.y > 1.86 && palmBounds.min.y < 2, 'The fingertips reach the crown above the eyes')
head.remove(hand)
assert.equal(legs.length, 4)
assert.ok(legs.every(leg => leg.children.length === 2), 'Each paw moves with its leg')
assert.equal(eyes.length, 2)
assert.ok(eyes.every(eye => eye.children.length === 3), 'A blink moves the iris, pupil and catchlight together')
const bounds = new Box3().setFromObject(cat)
assert.ok(
  !bounds.isEmpty() && bounds.min.y >= -0.01 && bounds.max.y < 3,
  'Cat geometry must stay on the floor and inside the camera framing',
)
const camera = new PerspectiveCamera()
camera.position.set(1.15, 2.25, 5.25)
const motion = createMarmaladeMotion(rig, hand, camera, new Texture())
const previous = new Vector3()
const paw = new Vector3()
let planted = 0
for (let frame = 0; frame < 360; frame++) {
  motion.update(1 / 30)
  legs[0].children[1].getWorldPosition(paw)
  assert.ok(paw.y >= .139 && paw.y < .26)
  if (paw.distanceTo(previous) < .0001) planted++
  previous.copy(paw)
}
assert.ok(planted > 120, 'A supporting paw holds its ground while the cat moves')
motion.turn(false)
const yaw = cat.rotation.y
motion.update(1 / 30)
assert.ok(Math.abs(cat.rotation.y - yaw) < .2)
motion.pet(false)
for (let frame = 0; frame < 40; frame++) motion.update(1 / 30)
assert.ok(hand.visible && lids.visible && hand.scale.x === 1)
for (let frame = 0; frame < 90; frame++) motion.update(1 / 30)
assert.ok(!hand.visible && !lids.visible)
for (const model of [cat, hand]) model.traverse((object) => {
  if (!(object instanceof Mesh)) return
  const vertices = object.geometry.getAttribute('position')
  for (const coordinate of vertices.array) assert.ok(Number.isFinite(coordinate))
  object.geometry.dispose()
  for (const material of Array.isArray(object.material) ? object.material : [object.material])
    material.dispose()
})
console.log(
  'Offer navigation, honest proof labels, automatically mounted cat and finite 3D geometry passed.',
)
