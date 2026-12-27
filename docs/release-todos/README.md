# Future release evaluations

Each item is a separate decision, not a promise to implement. Current launch pages use existing verified content; deferred routes retain a useful status page and are excluded from discovery. Previous layouts remain in Git history at `76b04d0`.

- [ ] [Transparency](transparency.md): Should this portal maintain budget and infrastructure records, or link to official publications only?
- [ ] [Legislative](legislative.md): Would a maintained legislative index help residents more than links to official records?
- [ ] [Ordinances](ordinances.md): Can we provide a reliable ordinance register with original documents?
- [ ] [Resolutions](resolutions.md): Is there a reliable public resolution collection worth indexing?
- [ ] [FAQ](faq.md): Which questions still need answers beyond the existing service guides?
- [ ] [Privacy](privacy.md): Do planned features require additional privacy practices and review?
- [ ] [Terms](terms.md): Do contributions or new features require fuller terms?
- [ ] [Accessibility](accessibility.md): What accessibility work should be prioritized after launch?
- [ ] [News](news.md): Should we curate news on-site or keep community updates on Facebook?
- [ ] [Homepage](homepage.md): Would additional homepage contacts help beyond the current directory?
- [ ] [Sitemap](sitemap.md): Which future sections have enough reviewed content to be discoverable?
- [ ] [Offline](offline.md): Should we support offline access to any city information?
- [ ] [Error 403](error-403.md): Does access-denied behavior need more guidance on the chosen host?
- [ ] [Error 404](error-404.md): Would search or popular destinations improve missing-page recovery?
- [ ] [Error 500](error-500.md): Does the static host use this page, or provide its own upstream error?
- [ ] [Shared Navigation](shared-navigation.md): Which additional resources or community channels can we maintain?
- [ ] [Statistics](statistics.md): Should we add new indicators or keep the current sourced tables?

## Hosting release check

- [ ] Configure HTTP to HTTPS redirection at Cloudflare or GitHub Pages and verify the apex and www domains. HTTPS currently works, but HTTP was returning 200 during the launch review. This requires a hosting settings change; repository HTML cannot enforce it.
- [ ] Verify a real unknown URL returns the custom 404 page and HTTP 404.
