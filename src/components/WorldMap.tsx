'use client'

import { useState, useCallback, useMemo, useRef } from 'react'
import Link from 'next/link'
import type { Route } from 'next'
import { useRouter } from 'next/navigation'
import { wineRegister, type RegisteredWineRegion } from '@/lib/wine-register'
import { normalizeWineName } from '@/lib/wine-names'
import { ComposableMap, Geographies, Geography, Marker } from 'react-simple-maps'
import type { WineRegion, WineCountry } from '@/types'
import { geoRotation } from 'd3-geo'
import styles from './WorldMap.module.css'

const GEO_URL = 'https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json'

const COUNTRY_ZOOM: Record<string, { zoom: number; center: [number, number] }> = {
  FR: { zoom: 7,  center: [2.0,   46.5]  },
  IT: { zoom: 7,  center: [12.0,  42.8]  },
  ES: { zoom: 7,  center: [-3.5,  40.2]  },
  DE: { zoom: 8,  center: [10.5,  51.0]  },
  PT: { zoom: 7,  center: [-8.0,  39.5]  },
  AT: { zoom: 10, center: [14.5,  47.5]  },
  GR: { zoom: 8,  center: [22.5,  38.5]  },
  HU: { zoom: 10, center: [19.5,  47.2]  },
  LB: { zoom: 11, center: [35.9,  33.8]  },
  GE: { zoom: 9,  center: [44.5,  42.0]  },
  AR: { zoom: 6,  center: [-68.5,-33.5]  },
  CL: { zoom: 7,  center: [-71.0,-35.0]  },
  ZA: { zoom: 7,  center: [20.5, -33.8]  },
  AU: { zoom: 5,  center: [138.5,-34.5]  },
  NZ: { zoom: 6,  center: [171.5,-43.0]  },
  US: { zoom: 5,  center: [-108.0, 40.0] },
  GB: { zoom: 7,  center: [-1.5,   52.5]  },
  JP: { zoom: 6,  center: [138.5,  36.5]  },
  PS: { zoom: 9,  center: [35.2,   31.7]  },
  MX: { zoom: 6,  center: [-104.0, 27.0]  },
  RO: { zoom: 7,  center: [25.0,   45.9]  },
  CA: { zoom: 5,  center: [-119.5, 49.8]  },
  IL: { zoom: 7,  center: [35.0,   32.5]  },
  HR: { zoom: 7,  center: [15.5,   45.5]  },
  UY: { zoom: 6,  center: [-56.5, -33.5]  },
  SI: { zoom: 10, center: [14.9,   46.0]  },
  TR: { zoom: 6,  center: [35.0,   39.0]  },
  CN: { zoom: 4,  center: [103.5,  35.0]  },
}

interface Props {
  regions: WineRegion[]
  countries: WineCountry[]
  selectedRegionId: string | null
  onSelectRegion: (region: WineRegion) => void
}

export default function WorldMap({ regions, countries, selectedRegionId, onSelectRegion }: Props) {
  const router = useRouter()
  const [level, setLevel]                   = useState<'world' | 'country'>('world')
  const [activeCountry, setActiveCountry]   = useState<WineCountry | null>(null)
  const [rotation, setRotation]             = useState<[number, number, number]>([-10, -15, 0])
  const [globeScale, setGlobeScale]         = useState(1)
  const dragRef = useRef<{ x: number; y: number; rotation: [number, number, number] } | null>(null)
  const pinchRef = useRef<{ distance: number; scale: number } | null>(null)
  const [hoveredCountry, setHoveredCountry] = useState<WineCountry | null>(null)
  const [hoveredRegion, setHoveredRegion]   = useState<WineRegion | null>(null)
  const [hoveredRegistered, setHoveredRegistered] = useState<RegisteredWineRegion | null>(null)

  const rotateCoordinates = useMemo(() => geoRotation(rotation), [rotation])
  const isVisible = useCallback((coordinates: [number, number]) => {
    const [longitude, latitude] = rotateCoordinates(coordinates)
    return Math.cos(latitude * Math.PI / 180) * Math.cos(longitude * Math.PI / 180) >= 0
  }, [rotateCoordinates])

  const mappedCountries = useMemo(() => countries.map(country => {
    const existing = regions.filter(r => r.countryCode === country.code)
    const additional = wineRegister.filter(r => r.countryCode === country.code && r.coordinates && !existing.some(e => normalizeWineName(e.region) === normalizeWineName(r.name)))
    return { ...country, regionCount: existing.length + additional.length }
  }), [countries, regions])

  const countryRegions = activeCountry
    ? regions.filter(r => r.countryCode === activeCountry.code)
    : []
  const registeredMapRegions = activeCountry ? wineRegister.filter(r =>
    r.countryCode === activeCountry.code && r.coordinates &&
    !countryRegions.some(existing => normalizeWineName(existing.region) === normalizeWineName(r.name))
  ) : []

  const worldPinR  = 5
  const regionPinR = (sel: boolean) => sel ? 6 : 4.5

  const goToCountry = useCallback((country: WineCountry) => {
    setActiveCountry(country)
    setLevel('country')
    const cfg = COUNTRY_ZOOM[country.code] ?? {
      zoom: 6,
      center: [country.coordinates.lng, country.coordinates.lat] as [number, number],
    }
    setRotation([-cfg.center[0], -cfg.center[1], 0])
    setGlobeScale(Math.max(1, Math.min(2.1, cfg.zoom / 4)))
  }, [])

  const goBack = useCallback(() => {
    setLevel('world')
    setActiveCountry(null)
    setGlobeScale(1)
    setRotation([-10, -15, 0])
    setHoveredCountry(null)
    setHoveredRegion(null)
    setHoveredRegistered(null)
  }, [])

  const zoomBy = useCallback((factor: number) => setGlobeScale(value => Math.max(0.8, Math.min(2.8, value * factor))), [])
  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    if ((event.target as Element).closest('.rsm-marker')) return
    event.currentTarget.setPointerCapture(event.pointerId)
    dragRef.current = { x: event.clientX, y: event.clientY, rotation }
  }
  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current) return
    const bounds = event.currentTarget.getBoundingClientRect()
    const dx = event.clientX - dragRef.current.x
    const dy = event.clientY - dragRef.current.y
    setRotation([dragRef.current.rotation[0] + dx * 180 / Math.max(bounds.width, 1), Math.max(-85, Math.min(85, dragRef.current.rotation[1] - dy * 180 / Math.max(bounds.height, 1))), 0])
  }
  const handleWheel = (event: React.WheelEvent<HTMLDivElement>) => {
    event.preventDefault()
    zoomBy(event.deltaY < 0 ? 1.08 : 0.92)
  }
  const handleTouchStart = (event: React.TouchEvent<HTMLDivElement>) => {
    if (event.touches.length === 2) {
      const [a, b] = Array.from(event.touches)
      pinchRef.current = { distance: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), scale: globeScale }
      dragRef.current = null
    }
  }
  const handleTouchMove = (event: React.TouchEvent<HTMLDivElement>) => {
    if (event.touches.length !== 2 || !pinchRef.current) return
    event.preventDefault()
    const [a, b] = Array.from(event.touches)
    const distance = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)
    setGlobeScale(Math.max(0.8, Math.min(2.8, pinchRef.current.scale * distance / pinchRef.current.distance)))
  }

  // Decide what to show in the HTML tooltip bar
  const tooltipCountry = hoveredCountry
  const tooltipRegion  = hoveredRegion

  return (
    <div className={styles.wrapper}>
      <div className={styles.atmosphere} />

      {/* ── TOP BAR: breadcrumb + hint in one row ── */}
      <div className={styles.topBar}>
        <div className={styles.breadcrumb}>
          {level === 'world' ? (
            <span className={styles.crumbInactive}>World Atlas</span>
          ) : (
            <>
              <button className={styles.backBtn} onClick={goBack}>← World</button>
              <span className={styles.crumbSep}>›</span>
              <span className={styles.crumbActive}>{activeCountry?.name}</span>
            </>
          )}
        </div>
        <div className={styles.hint}>
          {level === 'world'
            ? 'Tap a country pin to explore'
            : 'Tap a region to explore its wines'}
        </div>
      </div>

      {/* ── HTML TOOLTIP — shown on hover/tap, never in SVG ── */}
      {(tooltipCountry || tooltipRegion || hoveredRegistered) && (
        <div className={styles.tooltip}>
          {tooltipCountry && (
            <>
              <span className={styles.tooltipName}>{tooltipCountry.name}</span>
              <span className={styles.tooltipMeta}>
                {tooltipCountry.regionCount} region{tooltipCountry.regionCount !== 1 ? 's' : ''}
              </span>
            </>
          )}
          {tooltipRegion && (
            <>
              <span className={styles.tooltipName}>{tooltipRegion.region}</span>
              <span className={styles.tooltipMeta}>
                {tooltipRegion.appellations.length} appellation{tooltipRegion.appellations.length !== 1 ? 's' : ''} · tap to explore
              </span>
            </>
          )}
          {hoveredRegistered && <>
            <span className={styles.tooltipName}>{hoveredRegistered.name}</span>
            <span className={styles.tooltipMeta}>{hoveredRegistered.designation} · tap to explore</span>
          </>}
        </div>
      )}

      <div className={styles.globeViewport} onPointerDown={handlePointerDown} onPointerMove={handlePointerMove} onPointerUp={() => { dragRef.current = null }} onPointerCancel={() => { dragRef.current = null }} onWheel={handleWheel} onTouchStart={handleTouchStart} onTouchMove={handleTouchMove} onTouchEnd={event => { if (event.touches.length < 2) pinchRef.current = null }}>
      <ComposableMap projection="geoOrthographic" projectionConfig={{ scale: 190 * globeScale, rotate: rotation }} style={{ width: '100%', height: '100%', touchAction: 'none' }}>
          <circle cx="50%" cy="50%" r={190 * globeScale} fill="var(--bg-page)" />
          <Geographies geography={GEO_URL}>
            {({ geographies }: { geographies: any[] }) =>
              geographies.map((geo: any) => (
                <Geography
                  key={geo.rsmKey}
                  geography={geo}
                  fill="#161209"
                  stroke="#2A1F10"
                  strokeWidth={0.3}
                  style={{
                    default: { outline: 'none' },
                    hover:   { outline: 'none', fill: '#1E1810' },
                    pressed: { outline: 'none' },
                  }}
                />
              ))
            }
          </Geographies>

          {/* WORLD: country pins */}
          {level === 'world' && mappedCountries.filter(c => isVisible([c.coordinates.lng, c.coordinates.lat])).map(c => {
            const h = hoveredCountry?.code === c.code
            const r = worldPinR
            return (
              <Marker
                key={c.code}
                coordinates={[c.coordinates.lng, c.coordinates.lat]}
                onClick={() => { setHoveredCountry(c); goToCountry(c) }}
                onMouseEnter={() => setHoveredCountry(c)}
                onMouseLeave={() => setHoveredCountry(null)}
              >
                <g style={{ cursor: 'pointer' }}>
                  {/* outer glow ring */}
                  <circle r={r * 2.4} fill="transparent" stroke={c.color} strokeWidth={0.8} opacity={h ? 0.4 : 0.18} />
                  {/* main dot */}
                  <circle
                    r={h ? r * 1.35 : r}
                    fill={c.color}
                    stroke="#F5E6C8"
                    strokeWidth={h ? 1.4 : 0.8}
                    style={{ transition: 'r 0.15s ease', filter: h ? `drop-shadow(0 0 5px ${c.color}cc)` : 'none' }}
                  />
                  {/* region count number */}
                  <text
                    textAnchor="middle"
                    y={r * 0.4}
                    style={{ fontFamily: 'Cinzel,serif', fontSize: `${r * 1.0}px`, fill: '#fff', fontWeight: 800, pointerEvents: 'none' }}
                  >
                    {c.regionCount}
                  </text>
                  {/* country name: hover only on world view — prevents clutter */}
                  {h && (
                    <text
                      textAnchor="middle"
                      y={-(r * 1.35 + 5)}
                      style={{
                        fontFamily: 'Cinzel,serif',
                        fontSize: '6px',
                        fill: '#F5E6C8',
                        fontWeight: 700,
                        pointerEvents: 'none',
                        letterSpacing: '0.4px',
                        paintOrder: 'stroke',
                        stroke: 'rgba(6,3,1,0.95)',
                        strokeWidth: '3px',
                        strokeLinejoin: 'round' as const,
                      }}
                    >
                      {c.name}
                    </text>
                  )}
                </g>
              </Marker>
            )
          })}

          {/* COUNTRY: region pins */}
          {level === 'country' && registeredMapRegions.filter(region => isVisible([region.coordinates!.lng, region.coordinates!.lat])).map(region => (
            <Marker key={region.id} coordinates={[region.coordinates!.lng, region.coordinates!.lat]}>
              <g role="link" tabIndex={0} aria-label={`${region.name} — official wine region`} style={{ cursor: 'pointer' }}
                onClick={() => router.push(`/regions/${region.id}` as Route)}
                onMouseEnter={() => { setHoveredCountry(null); setHoveredRegion(null); setHoveredRegistered(region) }}
                onMouseLeave={() => setHoveredRegistered(null)}
                onFocus={() => { setHoveredCountry(null); setHoveredRegion(null); setHoveredRegistered(region) }}
                onBlur={() => setHoveredRegistered(null)}
                onKeyDown={event => { if (event.key === 'Enter') router.push(`/regions/${region.id}` as Route) }}>
                <title>{region.name}</title>
                <circle r={5} fill={activeCountry?.color || '#8B2020'} stroke="#F5E6C8" strokeWidth={0.8} />
              </g>
            </Marker>
          ))}
          {level === 'country' && countryRegions.filter(reg => isVisible([reg.coordinates.lng, reg.coordinates.lat])).map(reg => {
            const h   = hoveredRegion?.id === reg.id
            const sel = selectedRegionId === reg.id
            const pr  = regionPinR(sel)
            return (
              <Marker
                key={reg.id}
                coordinates={[reg.coordinates.lng, reg.coordinates.lat]}
                onClick={() => { setHoveredRegion(reg); onSelectRegion(reg) }}
                onMouseEnter={() => setHoveredRegion(reg)}
                onMouseLeave={() => setHoveredRegion(null)}
              >
                <g style={{ cursor: 'pointer' }}>
                  {/* pulse ring */}
                  <circle r={pr * (sel ? 3 : 2.2)} fill="transparent" stroke={reg.color} strokeWidth={sel ? 1.2 : 0.7} opacity={sel ? 0.45 : h ? 0.3 : 0.2} />
                  {/* dot */}
                  <circle
                    r={h ? pr * 1.3 : pr}
                    fill={reg.color}
                    stroke="#F5E6C8"
                    strokeWidth={sel ? 1.8 : h ? 1.2 : 0.7}
                    style={{ transition: 'r 0.15s ease', filter: (h || sel) ? `drop-shadow(0 0 5px ${reg.color}cc)` : 'none' }}
                  />
                  {/* label only on hover or selected — never permanently, prevents overlap on dense maps */}
                  {(h || sel) && (
                    <text
                      textAnchor="middle"
                      y={-(pr * 1.4 + 5)}
                      style={{
                        fontFamily: 'Cinzel,serif',
                        fontSize: '7px',
                        fill: '#F5E6C8',
                        fontWeight: 700,
                        pointerEvents: 'none',
                        letterSpacing: '0.3px',
                        paintOrder: 'stroke',
                        stroke: 'rgba(6,3,1,0.95)',
                        strokeWidth: '3px',
                        strokeLinejoin: 'round' as const,
                      }}
                    >
                      {reg.region}
                    </text>
                  )}
                </g>
              </Marker>
            )
          })}
      </ComposableMap>
      </div>

      {/* ── FOOTER ── */}
      <div className={styles.footer}>
        {level === 'world' && <>{countries.length} mapped countries{' · '}<Link href="/appellations">Browse all regions & appellations</Link></>}
        {level === 'country' && activeCountry && <>
          {countryRegions.length + registeredMapRegions.length} mapped regions in {activeCountry.name}{' · '}
          <Link href={`/appellations?country=${activeCountry.code}`}>Browse all regions</Link>
        </>}
      </div>

      <div className={styles.globeHint}>Drag to rotate <span aria-hidden="true">·</span> Scroll or pinch to zoom</div>
    </div>
  )
}
