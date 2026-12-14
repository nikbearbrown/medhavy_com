export function analyticsPage({ path, host, hosts, routes, query = '', fragment = '', globalPrivacyControl = false, doNotTrack = false }) {
  if (globalPrivacyControl || doNotTrack || query || fragment || !hosts.includes(host)) return null
  const route = path !== '/' ? path.replace(/\/$/, '') : '/'
  const title = routes[route]
  if (typeof title !== 'string' || !Object.hasOwn(routes, route)) return null
  return { page_location: `https://${host}${route}`, page_title: title, page_referrer: '' }
}
