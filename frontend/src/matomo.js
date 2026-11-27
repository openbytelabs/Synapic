import VueMatomo from 'vue-matomo'

const MATOMO_HOST = 'https://matomo.yigitkabak.tr'
const MATOMO_SITE_ID = 1

function paq(action) {
  window._paq = window._paq || []
  window._paq.push(action)
}

export function installMatomo(app, router) {
  app.use(VueMatomo, {
    host: MATOMO_HOST,
    siteId: MATOMO_SITE_ID,
    enableLinkTracking: true,
    trackInitialView: false
  })

  let initialNavigationTracked = false

  function trackPage(to, from) {
    const path = to.path || '/'
    paq(['setCustomUrl', window.location.origin + path])
    if (from && from.path) paq(['setReferrerUrl', window.location.origin + from.path])
    paq(['setDocumentTitle', to.meta?.title || document.title])
    paq(['trackPageView'])
  }

  router.afterEach((to, from, failure) => {
    if (failure) return
    initialNavigationTracked = true
    trackPage(to, from)
  })

  router.isReady().then(() => {
    if (!initialNavigationTracked) trackPage(router.currentRoute.value)
  })
}

export function trackEvent(category, action, name, value) {
  const event = ['trackEvent', category, action]
  if (name !== undefined) event.push(name)
  if (value !== undefined) event.push(value)
  paq(event)
}

export function trackSearchPageEntry(hasQuery) {
  trackEvent('Search', 'page_entry', hasQuery ? 'with_query' : 'no_query')
}

export function trackHomeEntry() {
  trackEvent('Home', 'page_entry')
}

export function trackSearchPerformed(keyword, resultsCount) {
  if (!keyword) return
  const count = Number(resultsCount) > 0 ? Number(resultsCount) : 0
  paq(['trackSiteSearch', keyword, 'web', count])
  trackEvent('Search', 'performed', count > 0 ? 'with_results' : 'no_results', count)
}
