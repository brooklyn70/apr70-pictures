/**
 * The three houses link to their OWN websites (Marco's ruling, 2026-12-07).
 *
 * The address of each house is a setting per environment, read at RUNTIME
 * (process.env, not import.meta.env, which is baked at build):
 *
 *   SITE_URL_212   SITE_URL_310   SITE_URL_NRC
 *
 * Staging sets them to the staging names (NAS `.env`, passed through by
 * docker-compose.yml). When a variable is not set, the live name is used.
 * The variable names are the ones the division sites use (`lib/site.ts` on
 * `feat/division-sites`); when that branch merges, this file can read
 * `SITE_URLS` from there.
 */

export type HouseKey = '212' | '310' | 'nrc'

const LIVE_URLS: Record<HouseKey, string> = {
  '212': 'https://212pictures.com',
  '310': 'https://310pictures.com',
  nrc: 'https://newrenaissancecinema.com',
}

const ENV_NAMES: Record<HouseKey, string> = {
  '212': 'SITE_URL_212',
  '310': 'SITE_URL_310',
  nrc: 'SITE_URL_NRC',
}

/** Which house a lockup name stands for, matched on its stable token. */
export function houseKeyFor(name: string): HouseKey | null {
  if (name.includes('212')) return '212'
  if (name.includes('310')) return '310'
  if (/renaissance/i.test(name) || /\bNRC\b/.test(name)) return 'nrc'
  return null
}

/** Origin of a house's own website in this environment, no trailing slash. */
export function houseUrl(key: HouseKey): string {
  const raw = typeof process !== 'undefined' ? process.env[ENV_NAMES[key]] : undefined
  const set = raw?.trim().replace(/\/+$/, '')
  return set && /^https?:\/\//.test(set) ? set : LIVE_URLS[key]
}

/** The address as a visitor reads it: host only, no scheme, no "www.". */
export function houseHost(key: HouseKey): string {
  return new URL(houseUrl(key)).host.replace(/^www\./, '')
}
