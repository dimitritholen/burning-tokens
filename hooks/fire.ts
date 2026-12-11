import {
  clamp, dot, exp, floor, fract, max, min, mix, picture, pow, range, shader, size, smoothstep, time, values,
  vec3, vec4,
} from 'claude-code/shader'

// level: 0 = off, 1 = wild fire. The app eases the value in smoothly itself.
const v = values({ level: [0, 1] })

function hash(p0: vec3): number {
  let p = vec3(fract(p0 * vec3(0.1031, 0.103, 0.0973)))
  p = vec3(p + dot(p, vec3(p.yxz + 33.33)))
  return fract((p.x + p.y) * p.z)
}

function noise(p: vec3): number {
  const i = vec3(floor(p))
  let f = vec3(fract(p))
  f = vec3(f * f * (3 - 2 * f))
  const a = mix(hash(i), hash(vec3(i + vec3(1, 0, 0))), f.x)
  const b = mix(hash(vec3(i + vec3(0, 1, 0))), hash(vec3(i + vec3(1, 1, 0))), f.x)
  const c = mix(hash(vec3(i + vec3(0, 0, 1))), hash(vec3(i + vec3(1, 0, 1))), f.x)
  const d = mix(hash(vec3(i + vec3(0, 1, 1))), hash(vec3(i + vec3(1, 1, 1))), f.x)
  return mix(mix(a, b, f.y), mix(c, d, f.y), f.z)
}

function fbm(p0: vec3): number {
  let p = p0
  let a = 0.5
  let s = 0
  for (const _ of range(4)) {
    s += a * noise(p)
    p = vec3(p * 2.03 + vec3(11.3, 4.1, 7.7))
    a *= 0.52
  }
  return s / 0.9
}

// Flame height as a fraction of the window height
function heightCurve(l: number): number {
  let h = mix(0, 0.04, smoothstep(0, 0.25, l))
  h = mix(h, 0.14, smoothstep(0.25, 0.5, l))
  h = mix(h, 0.36, smoothstep(0.5, 0.75, l))
  h = mix(h, 0.62, smoothstep(0.75, 0.9, l))
  return mix(h, 0.88, smoothstep(0.9, 1, l))
}

export default shader({
  fps: 30,
  passes: [
    picture(p => {
      const night = vec3(0.027, 0.024, 0.039)
      const l = v.level
      const on = smoothstep(0, 0.06, l)
      const H = max(heightCurve(l), 0.0005)
      const S = max(H, 0.1) * 0.5
      const turb = mix(0.15, 0.75, smoothstep(0.5, 1, l))
      const t = time * 0.5
      const phase = t * 1.1

      const x = (p.uv.x - 0.5) * (size.x / size.y)
      const y = p.uv.y
      const qx0 = x / S
      const qy = y / S
      const rel = clamp(y / H, 0, 1)

      const w1 = vec3(qx0, qy - phase * 0.8, t * 0.2 + 5)
      const warp = (noise(w1) * 0.62 + noise(vec3(w1 * 2.1 + 3.3)) * 0.38 - 0.5) * turb * rel
      const qx = qx0 + warp * 4
      const tongue = noise(vec3(qx * 0.8, t * 0.6, 0))
      const gust = noise(vec3(qx * 0.23, t * 0.35, 9))
      const hx = H * (0.5 + 0.75 * tongue + 0.45 * gust)
      const yy = y / hx
      const n = fbm(vec3(qx * 1.6, qy * 0.8 - phase, t * 0.3))
      const rough = 0.5 + 0.9 * min(yy, 1)
      const val = (1 - yy) * 0.93 + (n - 0.5) * rough
      const i = pow(clamp(val, 0, 1), 1.3) * on

      let col = vec3(mix(vec3(0), vec3(0.5, 0.03, 0), smoothstep(0, 0.22, i)))
      col = vec3(mix(col, vec3(1, 0.33, 0.02), smoothstep(0.22, 0.48, i)))
      col = vec3(mix(col, vec3(1, 0.74, 0.2), smoothstep(0.48, 0.78, i)))
      col = vec3(mix(col, vec3(1, 0.93, 0.62), smoothstep(0.8, 1, i)))

      // Glowing bed at the bottom and warm glow above the flames
      const bed = smoothstep(0.022, 0, y) * (0.55 + 0.45 * noise(vec3(x * 40, t, 2))) * smoothstep(0, 0.12, l)
      col = vec3(col + vec3(1, 0.32, 0.05) * bed * 0.8)
      const glow = exp(-y / (H * 1.3 + 0.03)) * on * (0.1 + 0.16 * l)
      col = vec3(col + vec3(1, 0.36, 0.08) * glow * (1 - clamp(i, 0, 1)))

      col = vec3(max(min(col, 1), night))
      return vec4(col, 1)
    }),
  ],
})
