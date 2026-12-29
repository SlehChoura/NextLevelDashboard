import type { PortfolioAgent } from "./agentPortfolio"

export interface Star {
  agent: PortfolioAgent
  x: number
  y: number
  /** Rayon de l'agent, proportionnel (en surface) à ses missions. */
  r: number
  /** Rayon occupé, orbite des makers comprise. */
  reach: number
  /** Emplacement du nom, choisi pour ne recouvrir ni un astre ni un autre nom (agents nommés seulement). */
  label?: { x: number; y: number; anchor: "start" | "middle" | "end" }
}

export interface StarLink {
  from: Star
  to: Star
  /** « makers » : des personnes travaillent sur les deux agents ; « theme » : même sujet cyber. */
  kind: "makers" | "theme"
}

const MARGIN = 6
/** Taille des noms, dans un cadre de 460 unités de haut. */
export const LABEL_SIZE = 13

function radiusOf(missions: number, scale: number): number {
  return (8 + Math.sqrt(missions) * 7.6) * scale
}

/**
 * Place les agents dans un cadre `width` × `height`, sans hasard (le même portefeuille donne toujours
 * la même figure) : départ en spirale depuis le centre, puis quelques passes qui rapprochent les agents
 * liés et écartent ceux qui se touchent.
 */
export function layoutConstellation(agents: PortfolioAgent[], width: number, height: number, labels = 0): { stars: Star[]; links: StarLink[] } {
  const scale = Math.min(width, height) / 460
  const stars: Star[] = agents.map((agent, i) => {
    const r = radiusOf(agent.missions, scale)
    const angle = i * 2.39996 - 0.6
    const distance = Math.sqrt((i + 0.35) / Math.max(1, agents.length)) * 0.46
    return {
      agent,
      r,
      reach: r + (agent.makers.length > 0 ? 13 : 5) * scale,
      x: width / 2 + Math.cos(angle) * distance * width,
      y: height / 2 + Math.sin(angle) * distance * height,
    }
  })

  const links: StarLink[] = []
  for (let i = 0; i < stars.length; i++) {
    for (let j = i + 1; j < stars.length; j++) {
      const [a, b] = [stars[i].agent, stars[j].agent]
      if (a.makers.some((m) => b.makers.includes(m))) links.push({ from: stars[i], to: stars[j], kind: "makers" })
      else if (a.theme === b.theme && a.profile && b.profile) links.push({ from: stars[i], to: stars[j], kind: "theme" })
    }
  }

  for (let pass = 0; pass < 400; pass++) {
    const pull = 0.02 * (1 - pass / 400)
    for (const { from, to } of links) {
      const dx = to.x - from.x
      const dy = to.y - from.y
      from.x += dx * pull
      from.y += dy * pull
      to.x -= dx * pull
      to.y -= dy * pull
    }
    for (let i = 0; i < stars.length; i++) {
      for (let j = i + 1; j < stars.length; j++) {
        const [a, b] = [stars[i], stars[j]]
        const dx = b.x - a.x || 0.01
        const dy = b.y - a.y || 0.01
        const distance = Math.hypot(dx, dy)
        const overlap = a.reach + b.reach + 26 * scale - distance
        if (overlap <= 0) continue
        const push = overlap / 2 / distance
        a.x -= dx * push
        a.y -= dy * push
        b.x += dx * push
        b.y += dy * push
      }
    }
    for (const s of stars) {
      s.x = Math.min(width - s.reach - MARGIN, Math.max(s.reach + MARGIN, s.x))
      s.y = Math.min(height - s.reach - MARGIN, Math.max(s.reach + MARGIN, s.y))
    }
  }

  spread(stars, width, height, labels > 0 ? 20 * scale : 0)
  placeLabels(stars, Math.min(labels, stars.length), width, height, scale)
  return { stars, links }
}

/** Étire la figure jusqu'aux bords du cadre (`bottom` : place gardée pour un nom sous l'astre le plus bas). */
function spread(stars: Star[], width: number, height: number, bottom: number) {
  const stretch = (axis: "x" | "y", size: number) => {
    const low = Math.min(...stars.map((s) => s[axis] - s.reach))
    const high = Math.max(...stars.map((s) => s[axis] + s.reach))
    // Étirer éloigne les astres sans jamais les rapprocher : un facteur inférieur à 1 est ignoré.
    const factor = Math.max(1, (size - 2 * MARGIN) / Math.max(1, high - low))
    for (const s of stars) {
      const position = MARGIN + (s[axis] - low) * factor
      s[axis] = Math.min(size - s.reach - MARGIN, Math.max(s.reach + MARGIN, position))
    }
  }
  if (stars.length < 2) return
  stretch("x", width)
  stretch("y", height - bottom)
}

interface Box {
  left: number
  right: number
  top: number
  bottom: number
}

const overlapArea = (a: Box, b: Box) =>
  Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top))

/** Pour chaque agent nommé : sous, sur, à droite ou à gauche de l'astre, là où le nom gêne le moins. */
function placeLabels(stars: Star[], count: number, width: number, height: number, scale: number) {
  const font = LABEL_SIZE * scale
  const starBoxes: Box[] = stars.map((s) => ({ left: s.x - s.reach, right: s.x + s.reach, top: s.y - s.reach, bottom: s.y + s.reach }))
  const placed: Box[] = []
  for (const star of stars.slice(0, count)) {
    if (star.agent.missions === 0) continue
    const w = star.agent.name.length * font * 0.6
    const gap = star.reach + 5 * scale
    const options: { label: NonNullable<Star["label"]>; box: Box }[] = [
      { label: { x: star.x, y: star.y + gap + font * 0.8, anchor: "middle" }, box: { left: star.x - w / 2, right: star.x + w / 2, top: star.y + gap, bottom: star.y + gap + font * 1.2 } },
      { label: { x: star.x, y: star.y - gap, anchor: "middle" }, box: { left: star.x - w / 2, right: star.x + w / 2, top: star.y - gap - font * 1.2, bottom: star.y - gap } },
      { label: { x: star.x + gap, y: star.y + font * 0.35, anchor: "start" }, box: { left: star.x + gap, right: star.x + gap + w, top: star.y - font * 0.6, bottom: star.y + font * 0.6 } },
      { label: { x: star.x - gap, y: star.y + font * 0.35, anchor: "end" }, box: { left: star.x - gap - w, right: star.x - gap, top: star.y - font * 0.6, bottom: star.y + font * 0.6 } },
    ]
    const cost = (box: Box) => {
      const outside = Math.max(0, -box.left) + Math.max(0, box.right - width) + Math.max(0, -box.top) + Math.max(0, box.bottom - height)
      return outside * 1000 + [...starBoxes, ...placed].reduce((sum, other) => sum + overlapArea(box, other), 0)
    }
    const best = options.reduce((a, b) => (cost(b.box) < cost(a.box) ? b : a))
    star.label = best.label
    placed.push(best.box)
  }
}
