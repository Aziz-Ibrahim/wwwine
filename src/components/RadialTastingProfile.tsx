'use client'

import Image from 'next/image'
import type { AppellationWithRegion } from '@/lib/data'
import styles from '@/app/appellations/appellations.module.css'

const scaleLabels = {
  body: 'Body',
  tannins: 'Tannins',
  acidity: 'Acidity',
  sweetness: 'Sweetness',
  alcohol: 'Alcohol',
} as const

const scaleDescriptors = {
  body: ['Very Light', 'Light', 'Medium', 'Full', 'Very Full'],
  tannins: ['Silky', 'Soft', 'Medium', 'Firm', 'Grippy'],
  acidity: ['Low', 'Soft', 'Medium', 'Crisp', 'Electric'],
  sweetness: ['Bone Dry', 'Dry', 'Off-Dry', 'Sweet', 'Luscious'],
  alcohol: ['Low <11%', 'Moderate', 'Medium', 'High', 'Very High'],
} as const

const scalePositions: Record<keyof typeof scaleLabels, { x: number; y: number; align: 'start' | 'end' | 'center' }> = {
  acidity: { x: 50, y: 6, align: 'center' },
  alcohol: { x: 83, y: 28, align: 'start' },
  body: { x: 83, y: 72, align: 'start' },
  sweetness: { x: 17, y: 72, align: 'end' },
  tannins: { x: 17, y: 28, align: 'end' },
}

interface RadialTastingProfileProps {
  app: AppellationWithRegion
  wineColour: string
  appearance: string
  embedded?: boolean
}

export default function RadialTastingProfile({ app, wineColour, appearance, embedded = false }: RadialTastingProfileProps) {
  const scaleKeys = Object.keys(scaleLabels) as (keyof typeof scaleLabels)[]

  const connectionPaths = scaleKeys.map(key => {
    const pos = scalePositions[key]
    const dx = pos.x - 50
    const dy = pos.y - 50
    const distance = Math.hypot(dx, dy)
    const startX = 50 + (dx / distance) * 15
    const startY = 50 + (dy / distance) * 15
    const endX = pos.x
    const endY = pos.y
    return (
      <path
        key={key}
        d={`M${startX},${startY} L${endX},${endY}`}
        stroke={wineColour}
        strokeWidth="2"
        strokeDasharray="6,4"
        strokeLinecap="round"
        opacity="0.6"
        className={styles.radialConnection}
      />
    )
  })

  return (
    <section className={`${styles.section} ${styles.radialTastingSection}`} aria-labelledby="radial-tasting-title">
      <h2 id="radial-tasting-title" className={styles.visuallyHidden}>Tasting Profile</h2>
      
      <div 
        className={styles.radialContainer} 
        role="img"
        aria-label={`Radial tasting profile for ${app.name}. ${appearance} wine with ${scaleKeys.map(k => `${scaleLabels[k]}: ${scaleDescriptors[k][app.tastingProfile[k] - 1]}`).join(', ')}.`}
      >
        <svg className={styles.radialSvg} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {connectionPaths}
            <circle cx="50" cy="50" r="15" fill="none" stroke={wineColour} strokeWidth="0.7" strokeDasharray="1.5 2" opacity="0.35" />
        </svg>

        <div className={styles.radialCenter}>
          <div className={styles.radialGlassWrap}>
            <Image
              src={app.image}
              alt={`${app.name} wine colour in the glass`}
              fill
              sizes={embedded ? '(max-width: 768px) 100vw, 280px' : '(max-width: 768px) 100vw, 360px'}
              priority={!embedded}
              className={styles.radialGlassImage}
            />
          </div>
          <div className={styles.radialGlassLabel}>
            <span className={styles.radialGlassLabelText}>Typical colour</span>
            <strong className={styles.radialGlassLabelValue}>{appearance}</strong>
          </div>
        </div>

        <div className={styles.radialScales} role="list" aria-label="Tasting profile scales">
          {scaleKeys.map(key => {
            const value = app.tastingProfile[key]
            const pos = scalePositions[key]
            const descriptor = scaleDescriptors[key][value - 1]
            const fillWidth = `${((value - 1) / 4) * 100}%`
            
            return (
              <div
                key={key}
                className={styles.radialScaleCard}
                style={{
                  '--scale-x': `${pos.x}%`,
                  '--scale-y': `${pos.y}%`,
                  '--wine-colour': wineColour,
                  '--align': pos.align,
                } as React.CSSProperties}
                role="listitem"
              >
                <div className={styles.radialScaleHead}>
                  <span className={styles.radialScaleLabel}>
                    {scaleLabels[key]}
                    <span className={styles.radialScaleDescriptor}>{descriptor}</span>
                  </span>
                  <span className={styles.radialScaleValue}>{value}/5</span>
                </div>
                <div className={styles.radialScaleTrack}>
                  <div 
                    className={styles.radialScaleFill}
                    style={{ 
                      width: fillWidth,
                      background: `linear-gradient(90deg, ${wineColour}, ${adjustColour(wineColour, -25)})`
                    }} 
                  />
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

// Adjust hex colour brightness (positive = lighter, negative = darker)
function adjustColour(hex: string, amount: number): string {
  const num = parseInt(hex.replace('#', ''), 16)
  const r = Math.max(0, Math.min(255, (num >> 16) + amount))
  const g = Math.max(0, Math.min(255, ((num >> 8) & 0x00FF) + amount))
  const b = Math.max(0, Math.min(255, (num & 0x0000FF) + amount))
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`
}
