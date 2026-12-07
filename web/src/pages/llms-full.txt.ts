import type { APIRoute } from 'astro'
import { fetchV9SlateProjects, fetchV9Project, fetchV9Page } from '../lib/payload'
import { plainText } from '../lib/v9/inline'
import { NAP, SITE_URL, canonical, countWord, creativeWorkType } from '../lib/v9/site'

/**
 * /llms-full.txt — the expanded machine-readable dossier: identity, methods
 * (the disclosure ledger), and every public property in full (metaLine,
 * logline, provenance, prose, request policy). Built live from Payload.
 */
export const GET: APIRoute = async () => {
  const [{ slate }, { page: methods }] = await Promise.all([
    fetchV9SlateProjects(),
    fetchV9Page('v9-methods'),
  ])

  const lines: string[] = [
    `# ${NAP.name} · full text`,
    '',
    `> ${NAP.description}`,
    '',
    `- Studio: ${NAP.name}, ${NAP.locality}, ${NAP.region}, ${NAP.country} (founded ${NAP.foundingYear})`,
    `- Writer-producer: ${NAP.founder}`,
    `- Divisions: ${NAP.divisions.join('; ')}`,
    `- Contact: ${NAP.email}`,
    `- Site: ${SITE_URL}`,
    '',
  ]

  // The divisions, verbatim from the public strip (v10: divisions are
  // public pages; the machine surface carries exactly the public sentences).
  // Since v20 the strip lives on the Slate page (Home carried it before).
  const [home, slatePage] = await Promise.all([fetchV9Page('v9-home'), fetchV9Page('v9-slate')])
  const strip = [...(home.page?.sections ?? []), ...(slatePage.page?.sections ?? [])].find(
    (s) => s.blockType === 'divisionStrip',
  )
  if (strip && 'divisions' in strip && strip.divisions?.length) {
    lines.push('## Divisions', '')
    const hrefs: Record<string, string> = {
      '(212) Pictures': '/212',
      '(310) Pictures': '/310',
      'New Renaissance Cinema': '/nrc',
    }
    for (const d of strip.divisions) {
      if (!d.name) continue
      const href = hrefs[d.name]
      lines.push(`- **${plainText(d.name)}**${href ? ` (${canonical(href)})` : ''}: ${plainText(d.blurb)}`)
    }
    lines.push('')
  }

  // The disclosure ledger, verbatim from /methods.
  const ledger = (methods?.sections ?? []).find((s) => s.blockType === 'ledger')
  if (ledger && 'rows' in ledger && ledger.rows?.length) {
    lines.push('## Methods · the disclosure ledger', '')
    for (const row of ledger.rows) {
      if (!row.term && !row.definition) continue
      lines.push(`- **${plainText(row.term)}**: ${plainText(row.definition)}`)
    }
    lines.push('')
  }

  // The count comes from the public slate itself (publicSlate=true), never a literal.
  lines.push(`## The slate · ${countWord(slate.length)} public properties`, '')

  for (const item of slate) {
    const { project } = await fetchV9Project(item.slug)
    const p = project ?? null
    lines.push(`### ${item.title}`, '')
    lines.push(`- URL: ${canonical(`/work/${item.slug}`)}`)
    const meta = plainText(p?.metaLine ?? item.metaLine)
    if (meta) lines.push(`- Format: ${meta} (schema.org type: ${creativeWorkType(meta)})`)
    const log = plainText(p?.logline ?? item.logline)
    if (log) lines.push(`- Logline: ${log}`)
    const prov = plainText(p?.provenance ?? item.provenance)
    if (prov) lines.push(`- Provenance: ${prov}`)
    const prose = plainText(p?.bodyProse)
    if (prose) lines.push('', prose)
    const request = plainText(p?.requestBody)
    if (request) lines.push('', `Materials: ${request}`)
    lines.push('')
  }

  lines.push(
    '## Working with the studio',
    '',
    `Scripts, synopses, and episode grids are shared privately with producers, representatives, and financiers. Requests go to ${NAP.email}.`,
    '',
  )

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  })
}
