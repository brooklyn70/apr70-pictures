/* APR 70 (Pilot 1725, Marco yes 2026-12-04): GraphQL is OFF.
 * No site uses it (REST and the local API only). Payload 3.84 GRAPHQL_POST ignores
 * `graphQL.disable`, so this route answers 404 itself; the edge nginx also returns 403.
 * To turn it back on, restore the Payload-generated file:
 *   git show 776974c:"cms/src/app/(payload)/api/graphql/route.ts"
 */
const off = () => new Response('Not Found', { status: 404 })

export const GET = off
export const POST = off
export const OPTIONS = off
