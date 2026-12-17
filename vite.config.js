/* global process */
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// Check if local-only admin portal files exist on disk
const hasAdminPortal = fs.existsSync(path.resolve(__dirname, 'src/pages/Admin.jsx'))

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const shareId = env.UMAMI_SHARE_ID || 'UyzK9wHBN84hUbvy'

  return {
    plugins: [
      react(),
      {
        name: 'api-stats-local-dev',
        configureServer(server) {
          server.middlewares.use('/api/stats', async (req, res) => {
            res.setHeader('Content-Type', 'application/json')
            res.setHeader('Access-Control-Allow-Origin', '*')

            try {
              const shareRes = await fetch(
                `https://cloud.umami.is/analytics/us/api/share/${shareId}`,
                { headers: { Accept: 'application/json' } }
              )
              if (!shareRes.ok) throw new Error('Share fetch failed')
              const shareData = await shareRes.json()

              const headers = {
                'x-umami-share-token': shareData.token,
                'x-umami-share-context': shareData.shareId,
                Accept: 'application/json',
              }

              const now = Date.now()
              const sevenDaysAgo = now - 7 * 24 * 60 * 60 * 1000

              const [sevenDayRes, allTimeRes, activeRes, pageviewsRes] =
                await Promise.allSettled([
                  fetch(
                    `https://cloud.umami.is/analytics/us/api/websites/${shareData.websiteId}/stats?startAt=${sevenDaysAgo}&endAt=${now}`,
                    { headers }
                  ),
                  fetch(
                    `https://cloud.umami.is/analytics/us/api/websites/${shareData.websiteId}/stats?startAt=0&endAt=${now}`,
                    { headers }
                  ),
                  fetch(
                    `https://cloud.umami.is/analytics/us/api/websites/${shareData.websiteId}/active`,
                    { headers }
                  ),
                  fetch(
                    `https://cloud.umami.is/analytics/us/api/websites/${shareData.websiteId}/pageviews?startAt=${sevenDaysAgo}&endAt=${now}&unit=day`,
                    { headers }
                  ),
                ])

              let sevenDaysViews = 0
              let sevenDaysVisitors = 0
              let totalViews = 0
              let totalVisitors = 0
              let active = 1
              let dailyViews = []

              if (sevenDayRes.status === 'fulfilled' && sevenDayRes.value.ok) {
                const data = await sevenDayRes.value.json()
                sevenDaysViews = data.pageviews?.value ?? data.pageviews ?? 0
                sevenDaysVisitors = data.visitors?.value ?? data.visitors ?? 0
              }

              if (allTimeRes.status === 'fulfilled' && allTimeRes.value.ok) {
                const data = await allTimeRes.value.json()
                totalViews = data.pageviews?.value ?? data.pageviews ?? 0
                totalVisitors = data.visitors?.value ?? data.visitors ?? 0
              }

              if (activeRes.status === 'fulfilled' && activeRes.value.ok) {
                const data = await activeRes.value.json()
                active = data.visitors ?? data.x ?? 1
              }

              if (pageviewsRes.status === 'fulfilled' && pageviewsRes.value.ok) {
                const data = await pageviewsRes.value.json()
                dailyViews = data.pageviews || []
              }

              return res.end(
                JSON.stringify({
                  configured: true,
                  sevenDaysViews,
                  sevenDaysVisitors,
                  totalViews,
                  totalVisitors,
                  active,
                  dailyViews,
                  shareId,
                  isLocalDev: true,
                })
              )
            } catch (err) {
              return res.end(
                JSON.stringify({
                  configured: false,
                  sevenDaysViews: null,
                  sevenDaysVisitors: null,
                  totalViews: null,
                  totalVisitors: null,
                  active: null,
                  dailyViews: [],
                  error: err.message,
                })
              )
            }
          })
        },
      },
      {
        name: 'prerender-seo-routes',
        closeBundle() {
          const distDir = path.resolve(__dirname, 'dist')
          const templatePath = path.join(distDir, 'index.html')
          if (!fs.existsSync(templatePath)) return
          const baseHtml = fs.readFileSync(templatePath, 'utf8')
          const SITE = 'https://www.ershaurya.dev'

          const routes = [
            {
              path: '/',
              title: 'Shaurya Upadhyay (ershaurya) | Software Engineer & Developer Portfolio',
              description:
                'Official portfolio of Shaurya Upadhyay (ershaurya), Software Engineer & Full Stack Developer building scalable systems with React.js & Java. Explore projects, code, and technical achievements at ershaurya.dev.',
              bodyHtml: `
                <main style="max-width:860px;margin:0 auto;padding:2rem;font-family:system-ui,sans-serif;">
                  <h1>Shaurya Upadhyay (ershaurya) — Software Engineer &amp; Full Stack Developer</h1>
                  <p>Official portfolio of Shaurya Upadhyay, a Software Engineer in Jaipur, India specializing in React.js, Java, Spring Boot, REST APIs, PostgreSQL, Cloudflare Workers, and real-time multiplayer systems.</p>
                  <h2>Featured Work &amp; Engineering Case Studies</h2>
                  <ul>
                    <li><a href="/blogs/my-own-ipl-auction-simulator">From an Instagram Reel to 500K+ Monthly Visits: The Crick Auction Story</a> — Scaling a real-time multiplayer IPL auction simulator from Firebase to Cloudflare Durable Objects and WebSockets.</li>
                    <li><a href="/blogs">Engineering Blog &amp; Technical Articles</a> — Architecture breakdowns, benchmarks, and lessons learned.</li>
                  </ul>
                  <nav aria-label="Site links">
                    <a href="/blogs">Blogs</a> ·
                    <a href="/legal/privacy">Privacy Policy</a> ·
                    <a href="/legal/terms">Terms of Use</a> ·
                    <a href="/llms.txt">llms.txt</a> ·
                    <a href="/agents.md">agents.md</a>
                  </nav>
                </main>
              `,
            },
            {
              path: '/blogs',
              title: 'Engineering Blog & Case Studies | Shaurya Upadhyay',
              description:
                'Technical articles, architecture breakdowns, and engineering case studies on React, Cloudflare Durable Objects, Java, and real-time systems by Shaurya Upadhyay.',
              bodyHtml: `
                <main style="max-width:860px;margin:0 auto;padding:2rem;font-family:system-ui,sans-serif;">
                  <h1>Engineering Blog &amp; Case Studies</h1>
                  <p>Tutorials, architecture breakdowns, and engineering notes by Shaurya Upadhyay on React.js, Java, Spring Boot, Cloudflare Workers, Durable Objects, and real-time systems.</p>
                  <article>
                    <h2><a href="/blogs/my-own-ipl-auction-simulator">From an Instagram Reel to 500K+ Monthly Visits: The Crick Auction Story</a></h2>
                    <p>A personal journey of building, breaking, scaling, and improving a real-time multiplayer cricket auction simulator using React, Cloudflare Workers, Durable Objects, and WebSockets.</p>
                  </article>
                  <nav><a href="/">Home</a> · <a href="/legal/privacy">Privacy</a> · <a href="/legal/terms">Terms</a></nav>
                </main>
              `,
            },
            {
              path: '/blogs/my-own-ipl-auction-simulator',
              title: 'From an Instagram Reel to 500K+ Monthly Visits: The Crick Auction Story | Shaurya Upadhyay',
              description:
                'A personal journey of building, breaking, scaling, and improving a real-time multiplayer cricket auction simulator with React, Cloudflare Workers, Durable Objects, and WebSockets.',
              bodyHtml: `
                <article style="max-width:860px;margin:0 auto;padding:2rem;font-family:system-ui,sans-serif;">
                  <h1>From an Instagram Reel to 500K+ Monthly Visits: The Crick Auction Story</h1>
                  <p>A personal journey of building, breaking, scaling, and improving a real-time multiplayer cricket auction simulator. Written by Shaurya Upadhyay.</p>
                  <h2>Highlights &amp; Architecture</h2>
                  <p>Crick Auction grew from a weekend prototype on Cloud Firestore and Firebase Realtime Database to seven sharded Firebase projects, Supabase, and finally Cloudflare Workers, D1, Durable Objects, and WebSockets—serving 500K+ visits and 2M+ page views in 30 days, with a 40.2% write reduction in controlled mini-auction benchmarks.</p>
                  <nav><a href="/blogs">All Articles</a> · <a href="/">Portfolio Home</a> · <a href="https://crickauction.in/">Play Crick Auction</a> · <a href="https://github.com/Shaurya01836/ipl-auction">GitHub</a></nav>
                </article>
              `,
            },
            {
              path: '/legal/privacy',
              title: 'Privacy Policy | Shaurya Upadhyay (ershaurya.dev)',
              description:
                'Privacy policy explaining how data, analytics, and contact submissions are handled, stored, and protected on ershaurya.dev.',
              bodyHtml: `
                <main style="max-width:860px;margin:0 auto;padding:2rem;font-family:system-ui,sans-serif;">
                  <h1>Privacy Policy</h1>
                  <p>This Privacy Policy explains how ershaurya.dev (operated by Shaurya Upadhyay) handles analytics, contact form submissions, and browser storage. No personal data is sold or shared with third-party advertisers.</p>
                  <nav><a href="/">Home</a> · <a href="/blogs">Blogs</a> · <a href="/legal/terms">Terms of Use</a></nav>
                </main>
              `,
            },
            {
              path: '/legal/terms',
              title: 'Terms of Use | Shaurya Upadhyay (ershaurya.dev)',
              description:
                'Terms of use, open-source licensing, and acceptable use guidelines for Shaurya Upadhyay\'s portfolio at ershaurya.dev.',
              bodyHtml: `
                <main style="max-width:860px;margin:0 auto;padding:2rem;font-family:system-ui,sans-serif;">
                  <h1>Terms of Use</h1>
                  <p>Terms of use and open-source licensing guidelines for ershaurya.dev, operated by Shaurya Upadhyay. Linked open-source repositories remain governed by their respective licenses.</p>
                  <nav><a href="/">Home</a> · <a href="/blogs">Blogs</a> · <a href="/legal/privacy">Privacy Policy</a></nav>
                </main>
              `,
            },
          ]

          for (const r of routes) {
            const url = `${SITE}${r.path}`
            let html = baseHtml
              .replace(/<title>[\s\S]*?<\/title>/, `<title>${r.title}</title>`)
              .replace(/<meta name="title" content="[^"]*"\s*\/>/, `<meta name="title" content="${r.title}" />`)
              .replace(/<meta name="description" content="[^"]*"\s*\/>/, `<meta name="description" content="${r.description}" />`)
              .replace(/<link rel="canonical" href="[^"]*"\s*\/>/, `<link rel="canonical" href="${url}" />`)
              .replace(/<meta property="og:url" content="[^"]*"\s*\/>/, `<meta property="og:url" content="${url}" />`)
              .replace(/<meta property="og:title" content="[^"]*"\s*\/>/, `<meta property="og:title" content="${r.title}" />`)
              .replace(/<meta property="og:description" content="[^"]*"\s*\/>/, `<meta property="og:description" content="${r.description}" />`)
              .replace(/<meta name="twitter:url" content="[^"]*"\s*\/>/, `<meta name="twitter:url" content="${url}" />`)
              .replace(/<meta name="twitter:title" content="[^"]*"\s*\/>/, `<meta name="twitter:title" content="${r.title}" />`)
              .replace(/<meta name="twitter:description" content="[^"]*"\s*\/>/, `<meta name="twitter:description" content="${r.description}" />`)
              .replace('<div id="root"></div>', `<div id="root">${r.bodyHtml.trim()}</div>`)

            const outFile =
              r.path === '/'
                ? path.join(distDir, 'index.html')
                : path.join(distDir, r.path.replace(/^\//, ''), 'index.html')
            fs.mkdirSync(path.dirname(outFile), { recursive: true })
            fs.writeFileSync(outFile, html, 'utf8')
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, 'src'),
        '@admin-portal': hasAdminPortal
          ? path.resolve(__dirname, 'src/pages/Admin.jsx')
          : path.resolve(__dirname, 'src/pages/NotFound.jsx'),
      },
    },
  }
})
