import * as THREE from 'three'
import type { makeCat } from './catScene'

const { smoothstep: smooth, clamp, damp } = THREE.MathUtils
const tau = Math.PI * 2
const shortest = (angle: number) => Math.atan2(Math.sin(angle), Math.cos(angle))

// Paint in local coordinates so the tabby markings follow the curved silhouette.
export function tabbyCoat(part: 'head' | 'body') {
  const geometry = new THREE.SphereGeometry(1, 120, 72)
  const vertices = geometry.getAttribute('position')
  const colors = new THREE.BufferAttribute(new Float32Array(vertices.count * 3), 3)
  const ginger = new THREE.Color('#f48c39')
  const cream = new THREE.Color('#ffedcc')
  const cinnamon = new THREE.Color('#a74a20')
  const color = new THREE.Color()
  for (let i = 0; i < vertices.count; i++) {
    const x = Math.abs(vertices.getX(i))
    const y = vertices.getY(i)
    const z = vertices.getZ(i)
    color.copy(ginger)
    if (part === 'body') {
      const arc = z + .14 * (1 - y) + .04 * Math.sin(6 * y)
      const stripe = Math.min(Math.abs(arc + .45), Math.abs(arc), Math.abs(arc - .45))
      const width = .12 * smooth(y, -.32 + .15 * Math.cos(7 * arc), .62)
      color.lerp(cinnamon, (1 - smooth(stripe, width, width + .045)) * smooth(y, -.28, .04))
      color.lerp(cream, smooth(.45 * z - y, .49, .72))
    } else {
      const brow = Math.min(x, Math.abs(x - .32 - .15 * (y - .5)))
      const taper = .082 * smooth(y, .39 + x * .26, .8)
      const cheeks = Math.abs(y + .12 - .13 * x)
      const cheekBand = Math.min(cheeks, Math.abs(cheeks - .18))
      const face = (1 - smooth(brow, taper, taper + .035)) * smooth(y, .4, .58)
      const side = (1 - smooth(cheekBand, .027, .067)) * smooth(x, .64, .89)
      color.lerp(cinnamon, Math.max(face, side))
      color.lerp(cream, smooth(-y - .3 * x + .21 * z, .29, .41))
    }
    colors.setXYZ(i, color.r, color.g, color.b)
  }
  geometry.setAttribute('color', colors)
  return new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .88 }))
}

export function tabbyEar(side: number, fur: THREE.Material, pink: THREE.Material) {
  const ear = new THREE.Group()
  ear.position.set(side * .39, .38, 0)
  ear.rotation.y = side * .24
  const outline = new THREE.Shape()
  outline.moveTo(-.205, 0)
  outline.quadraticCurveTo(-.28, .06, -.05, .37)
  outline.quadraticCurveTo(0, .45, .05, .37)
  outline.quadraticCurveTo(.28, .06, .205, 0)
  outline.closePath()
  const shape = new THREE.ExtrudeGeometry(outline, {
    depth: .08, bevelSize: .035, bevelThickness: .06, bevelSegments: 4, curveSegments: 6,
  })
  const outer = new THREE.Mesh(shape, fur)
  outer.position.z = -.055
  const inner = new THREE.Mesh(shape, pink)
  inner.scale.set(.64, .68, .25)
  inner.position.set(0, .052, .06)
  ear.add(outer, inner)
  return ear
}

type Rig = ReturnType<typeof makeCat>

export function createMarmaladeMotion(
  { cat, head, body, ears, legs, tail, eyes, lids }: Rig,
  hand: THREE.Group, camera: THREE.Camera, shadow: THREE.Texture,
) {
  const up = new THREE.Vector3(0, 1, 0)
  const target = new THREE.Vector3()
  const offset = new THREE.Vector3()
  const feet = legs.map(leg => {
    const [shin, paw] = leg.children
    const home = leg.position.clone()
    home.y = .14
    home.z += .06
    const shade = new THREE.Mesh(new THREE.PlaneGeometry(.66, .76),
      new THREE.MeshBasicMaterial({ map: shadow, transparent: true, depthWrite: false }))
    shade.rotation.x = -Math.PI / 2
    cat.add(shade)
    return { leg, shin, paw, shade, home, planted: home.clone(), from: home.clone(), to: home.clone(), swing: 1 }
  })
  let time = 0
  let lap = 0
  let stroke = 4
  let inspect = 0
  let inspectAngle = 0
  let gaze = 0
  const heading = () => Math.atan2(camera.position.x - cat.position.x, camera.position.z - cat.position.z)

  // Keep the supporting paws fixed on the rug. Only move a paw during its swing.
  function step(dt: number, moving: boolean, reset: boolean) {
    feet.forEach((foot, i) => {
      const { leg, shin, paw, home, planted, from, to, shade } = foot
      target.copy(home).applyAxisAngle(up, cat.rotation.y).add(cat.position)
      offset.subVectors(target, planted)
      const reach = offset.length()
      if (reset) {
        planted.copy(target)
        foot.swing = 1
      } else if (foot.swing >= 1 && reach > (moving ? .16 : .012)) {
        // A four-beat walk, with the hind paw leading on each side.
        const phase = (time * 1.65 + [0, .75, .5, .25][i]) % 1
        if (phase < .22 || reach > .3 || !moving) {
          foot.swing = 0
          from.copy(planted)
          to.copy(target)
          if (moving) to.addScaledVector(offset, .15 / reach)
        }
      }
      if (foot.swing < 1) {
        foot.swing = Math.min(1, foot.swing + dt / .21)
        planted.lerpVectors(from, to, smooth(foot.swing, 0, 1))
      }
      const lift = .115 * Math.sin(Math.PI * foot.swing)
      offset.subVectors(planted, cat.position).applyAxisAngle(up, -cat.rotation.y)
      shade.position.set(offset.x, .009, offset.z)
      shade.material.opacity = 1 - lift * 5
      paw.position.copy(offset).sub(leg.position)
      paw.position.y += lift
      paw.rotation.x = -.9 * lift
      // Bridge hip and ankle while the paw stays level.
      offset.copy(paw.position)
      offset.z -= .05
      shin.position.copy(offset).multiplyScalar(.48)
      shin.scale.y = .1 + offset.length() / 2
      shin.quaternion.setFromUnitVectors(up, offset.normalize().negate())
    })
  }

  function update(dt: number, reset = false) {
    time += dt
    stroke = Math.min(4, stroke + dt)
    inspect = Math.max(0, inspect - dt)
    const pet = smooth(stroke, 0, .55) * (1 - smooth(stroke, 2.86, 3.64))
    const contact = smooth(stroke, .54, .93) * (1 - smooth(stroke, 2.56, 2.94))
    const sweep = Math.sin((stroke - .9) * tau * 1.08)
    // Slow down as the cat comes around to face the visitor.
    const walking = (1 - pet) * (1 - smooth(inspect, 0, .45))
    lap = (lap + dt * walking) % 9.6
    const speed = walking * smooth(lap, .72, 1.34) * (1 - smooth(lap, 8.86, 9.48))
    // Integral of smoothstep. Travel covers one complete oval between the two rests.
    const ramp = (t: number) => t * t * t * (1 - .5 * t)
    const travel = lap < 1.34 ? .62 * ramp(clamp((lap - .72) / .62, 0, 1))
      : lap < 8.86 ? lap - 1.03 : 8.14 - .62 * ramp(clamp((9.48 - lap) / .62, 0, 1))
    const angle = 1.52 + tau * travel / 8.14
    cat.position.set(.66 * Math.sin(angle), 0, -.33 * Math.cos(angle))
    const path = Math.atan2(.66 * Math.cos(angle), .33 * Math.sin(angle))
    const looking = inspect > 0 ? inspectAngle : path
    const desired = looking + shortest(heading() - looking) * pet
    const turn = shortest(desired - cat.rotation.y)
    cat.rotation.y += reset ? turn : clamp(turn, -dt * 5.2, dt * 5.2)
    step(dt, speed > .12 || Math.abs(turn) > .05, reset)

    const breath = Math.sin(time * 2.6)
    const bob = .018 * speed * Math.sin(time * tau * 3.3)
    body.scale.y = .57 + .012 * breath
    body.position.y = .85 + bob + .008 * breath
    head.position.y = 1.4 + bob + .012 * breath + contact * (.04 + .025 * sweep)
    gaze = damp(gaze, clamp(shortest(heading() - cat.rotation.y), -.4, .4), 5, dt)
    head.rotation.y = (gaze + .08 * Math.sin(time * 1.8)) * (1 - pet)
    head.rotation.z = .045 * Math.sin(time * 1.3) - contact * (.13 + .045 * sweep)
    head.rotation.x = -.095 * contact - .025 * breath
    tail.rotation.z = -.26 + .34 * Math.sin(time * 2) + .11 * Math.sin(time * 4.5) * pet
    tail.rotation.x = -.11 + .13 * Math.sin(time * 1.65)
    ears.forEach((ear, i) => {
      const twitch = Math.max(0, Math.cos(time * 1.87 + i * .51)) ** 44
      ear.rotation.z = (i ? -1 : 1) * (.33 + twitch * .18 + .24 * contact)
      ear.rotation.x = -.1 * contact
    })
    const blink = smooth(Math.abs((time + 1.5) % 4.2 - 2.1), .01, .145)
    lids.visible = contact > .68
    for (const eye of eyes) {
      eye.visible = !lids.visible
      eye.scale.y = Math.max(.035, blink * (1 - smooth(contact, 0, .69)))
    }

    // Reach in from offstage and lift away along the same arc, at constant scale.
    const reach = smooth(stroke, .2, .92) * (1 - smooth(stroke, 2.57, 3.28))
    hand.visible = reach > 0
    if (hand.visible) {
      head.getWorldPosition(hand.position)
      offset.set(.12 + .085 * sweep + (1 - reach) * 3.4, .708 + (1 - reach) * 1.42,
        .03 + .15 * sweep).applyAxisAngle(up, heading())
      hand.position.add(offset)
      hand.rotation.set(0, heading(), .075 + .025 * sweep + (1 - reach) * .16, 'YXZ')
    }
  }
  update(0, true)
  return {
    update,
    pet(paused: boolean) {
      inspect = 0
      if (paused) {
        stroke = hand.visible ? 4 : 1.2
        update(0, true)
      } else if (stroke >= 2.95) stroke = 0
      else if (stroke > 1.85) stroke -= 1 / 1.08
    },
    turn(paused: boolean) {
      inspectAngle = (inspect ? inspectAngle : cat.rotation.y) + Math.PI / 4
      inspect = 1.85
      stroke = 4
      if (paused) update(0, true)
    },
  }
}
