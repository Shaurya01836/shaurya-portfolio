export const crickAuctionBlog = {
  id: "my-own-ipl-auction-simulator",
  title: "From an Instagram Reel to 500K+ Monthly Visits: The Crick Auction Story",
  subtitle:
    "A personal journey of building, breaking, scaling, and improving a real-time multiplayer cricket auction simulator.",
  category: "Project Showcase",
  tags: [
    "React",
    "Cloudflare Workers",
    "Durable Objects",
    "WebSockets",
    "Firebase",
    "D1",
  ],
  techStack: [
    "React",
    "Cloudflare Workers",
    "Durable Objects",
    "WebSockets",
    "Firebase",
    "D1",
  ],
  thumbnailUrl:
    "https://res.cloudinary.com/drl6ky9as/image/upload/v1794418982/93_1x_shots_so_o6b1so.png",
  githubUrl: "https://github.com/Shaurya01836/ipl-auction",
  liveDemoUrl: "https://crickauction.in/",
  createdAt: "2026-11-11T17:43:13.113Z",
  updatedAt: "2026-12-06T00:00:00.000Z",
  role: "Solo Developer",
  projectHighlights: [
    {
      value: "500K+",
      label: "Visits in the last 30 days",
      period: "Latest 30-day window (Dec 2026)",
    },
    {
      value: "2M+",
      label: "Page views in the last 30 days",
      period: "Latest 30-day window (Dec 2026)",
    },
    {
      value: "50+",
      label: "GitHub stars",
      period: "Open-source repository",
    },
    {
      value: "40.2%",
      label: "Fewer writes in controlled benchmark",
      period: "117-lot mini-auction benchmark",
    },
    {
      value: "70+",
      label: "Active auction rooms milestone",
      period: "Observed concurrent rooms",
    },
    {
      value: "96%",
      label: "Audience from India",
      period: "September analytics",
    },
  ],
  comparisons: {
    "write-benchmark": {
      title: "Controlled Mini-Auction Write Benchmark",
      beforeLabel: "Before Optimization",
      beforeValue: 2109,
      beforeDisplay: "2,109 measured writes",
      afterLabel: "After Optimization",
      afterValue: 1261,
      afterDisplay: "1,261 measured writes",
      improvementLabel: "40.2% Reduction",
      savedLabel: "848 writes saved across a complete 117-lot mini-auction",
      context:
        "Measured across a complete 117-lot mini-auction simulation. Both runs produced identical auction outcomes, final squads, and remaining team budgets.",
      note: "These figures represent combined measured state and alarm writes from a controlled benchmark, not a measured reduction across all production traffic.",
    },
  },
  content: `Every project starts somewhere. For **Crick Auction**, it started with a random Instagram reel.

I came across a reel showing how you could run an IPL-style player auction with friends. Curious, I opened the site to try it out—only to run into broken logins and a frustrating user experience. Instead of dropping the idea, I searched Google for alternatives, found another simulator that actually worked, and played a few rounds with my friends.

We had a great time, which got me thinking: *what if I built my own version with the features I wished existed?* That weekend thought turned into Crick Auction.

## 1. It Started With an Instagram Reel

When I decided to build my own IPL auction simulator, the goal was straightforward: make a game my friends and I would genuinely enjoy playing together. The first site I had tried couldn't even get me past login, and while the second simulator was fun, I kept noticing small gaps—features I wanted in the bidding flow, clearer squad tracking, and a smoother room experience. Instead of waiting for someone else to build them, I opened my editor and started building my own version from scratch.

## 2. Building My First Multiplayer Game

At that point, I had never built a real-time multiplayer application. Synchronizing bids, timers, and team purses across multiple browsers at once was completely new territory for me.

To move fast, I skipped building a custom backend and reached for **Firebase Cloud Firestore** on the free tier. My friends and I jumped into our first full auction—and it didn't even finish. Halfway through, we exhausted the daily read and write quotas and the game ground to a halt.

<callout type="lesson" title="Database fit matters early">
Choosing a technology isn't just about how fast you can wire up a prototype. It's about whether its pricing and update model match your actual read/write pattern.
</callout>

Digging deeper into Firebase, I switched the live auction state to **Firebase Realtime Database (RTDB)**. RTDB was a much better fit for frequent, low-latency updates. My friends and I could finally complete full auctions.

It wasn't bug-free—race conditions still crept in when someone placed a last-second bid, occasionally selling a player before other teams got a fair chance to counter—but it was playable. I kept polishing the UI, fixing edge cases, and adding features.

### Real-Time Sync vs. Turn-Based Bids

One of the hardest parts early on was realizing that a live cricket auction isn't just a chat app. Every client needs to agree on the exact millisecond a timer expires, who holds the highest bid, and whether a purse deduction is valid—all while multiple players mash the bid button at once.

## 3. When Real Users Started Showing Up

While tweaking the game, I checked my analytics and noticed something unexpected: strangers were finding the site and playing every day. It was a small trickle at first, yet seeing people I didn't know spin up rooms on something I built felt great.

Eventually, I shifted my focus to other projects and stepped back from active development. Months later, a friend suggested we play another auction. I opened the site, excited to jump back in—and immediately hit a wall.

**Firebase RTDB's free Spark plan only includes 10 GB of monthly downloads**, and organic daily players had quietly burned through it.

Around the same time, someone independently made an Instagram reel promoting Crick Auction for free. I hadn't asked anyone to market it or run any ads, but the reel triggered a wave of traffic I wasn't prepared for. By September, the numbers had climbed far beyond anything I expected:

- **99.8K page views**
- **16.5K visitors** and **24.2K visits**
- **7 minutes and 8 seconds** average visit duration
- **34% bounce rate**
- **96% of the audience from India**

Around that same period, I opened the dashboard and saw **more than 70 active auction rooms** running simultaneously for the first time. Watching a side project built for a few friends turn into dozens of concurrent live rooms was surreal—and my free-tier setup was creaking under the weight.

## 4. The Free-Tier Survival Phase

Keeping a live multiplayer game online on $0/month quickly turned into a game of whack-a-mole.

Firebase RTDB's free plan didn't just cap monthly downloads at 10 GB; it also capped each database at **100 simultaneous connections**. As traffic grew, I started sharding rooms across multiple free Firebase projects. At the peak of this phase, I was juggling **seven separate Firebase RTDB projects**, giving me a theoretical ceiling of roughly 700 simultaneous connections—though never guaranteed concurrent capacity.

That workaround came with an ugly edge case: if a player refreshed their browser while their assigned Firebase project was at its connection limit, they could get locked out of their own auction while their friends kept playing.

<callout type="note" title="Online vs. reliable">
Keeping a website online and making sure it provides a reliable multiplayer experience are two very different problems.
</callout>

To take pressure off Firebase, I moved lobby and database operations to **Supabase**. That helped briefly, until traffic pushed me past Supabase's egress limits and into grace periods across two separate accounts. Then **Vercel Edge Requests** hit their cap, forcing me to migrate frontend hosting to Firebase Hosting. Even my analytics service hit its free usage ceiling.

I was spending more time rotating accounts and nursing quotas than improving the actual game.

## 5. Making the Project Sustainable

During this stretch, I introduced **Solo Auction**—a mode where a single player competes against bots, running **100% locally on the user's device** with zero multiplayer backend overhead.

Solo Auction solved two problems at once: players without a group could jump in anytime, and live server load dropped dramatically. At one point, roughly **80% of completed auctions were Solo Auctions**.

Meanwhile, I applied for **Google AdSense** so the project could start paying for its own infrastructure. My first application was rejected, which was discouraging while fighting quota fires, but after cleaning things up and reapplying, Crick Auction was approved. For the first time, the site was generating revenue—small, but enough to give me confidence to leave free-tier survival mode behind.

## 6. Moving to Cloudflare

By November, I needed a real architecture rather than another workaround. I asked for advice on X, aiming to support 100–900 concurrent users across 20–100 active rooms without race conditions or reconnect lockouts. Several developers pointed me toward **Cloudflare**.

I started incrementally with **Cloudflare Workers and D1** for general backend and database tasks. Once I compared how **Cloudflare Durable Objects** worked against Firebase and Supabase for my workload, the fit clicked immediately.

Instead of synchronizing shared JSON trees across seven Firebase projects, each auction room could live inside its own **Durable Object**—a single-threaded, stateful actor with WebSockets, in-memory state, alarms, and SQLite storage. Bids are serialized per room at the source, eliminating the last-second bidding race conditions that plagued the RTDB setup.

<diagram name="evolution"></diagram>

I implemented the Durable Objects + WebSockets migration, tested room creation and bidding late one night, deployed it to production on Cloudflare's free plan, and went to sleep.

By the next morning, I woke up to a flood of messages from players saying online auctions were broken. **Overnight traffic had blown past Cloudflare's free-tier daily Durable Object limits.** Fortunately, AdSense revenue was already coming in, so I upgraded to Cloudflare's **$5/month Workers Paid plan**. Online auctions came right back up—and once the Cloudflare setup stabilized, **80–90% of online auctions were being completed in full**, a massive shift from the early days when players got locked out or auctions stalled mid-way.

<diagram name="architecture"></diagram>

<callout type="decision" title="Why room-scoped Durable Objects fit better">
Treating each auction room as an isolated Durable Object eliminated cross-room contention, serialized concurrent bids cleanly, and aligned infrastructure cost directly with active rooms rather than broadcast fan-out.
</callout>

## 7. Learning to Engineer for Scale

Moving to a paid plan didn't mean unlimited resources. The $5/month plan includes base allowances, and usage beyond those allowances is billed separately. When I looked closely at Durable Object metrics, one number stood out: **SQL row writes**.

### Hardening Persistence and Alarms

Every bid, timer extension, bot move, and chat message could trigger storage writes. Across thousands of auctions, small inefficiencies compound fast. I audited the room lifecycle and tightened five areas:

- **Room state caching and persistence:** Kept active state in memory and avoided flushing unchanged fields on every tick.
- **Redundant alarm scheduling:** Stopped rescheduling Durable Object alarms on unrelated actions like chat messages, while preserving alarm recovery across retries and restarts.
- **Directory synchronization:** Reduced unnecessary room-list updates to D1.
- **Repeat joins and snapshots:** Prevented clients already in a room from triggering duplicate join writes, and only joined after the initial room snapshot when appropriate.
- **Regression testing:** Added automated tests around bidding, timers, and completion before shipping optimizations so write reductions wouldn't break gameplay.

<comparison id="write-benchmark"></comparison>

Around the same time, players told me they didn't want bots filling empty seats in **public** online rooms—they wanted human-only competition. Removing bots from public rooms gave players what they asked for while also cutting bot-driven bids, timers, and storage writes. Bots remained available locally in Solo Auction.

## 8. The Million-Write Mistake

Just as write volume was trending down, I shipped a bug that generated roughly **one million database writes overnight**.

<callout type="incident" title="Duplicate player ID loop">
A player list collision caused an auction progression loop that repeatedly updated state and scheduled alarms until caught.
</callout>

The progression logic used player IDs to locate the current player's position in the auction order. When duplicate player IDs appeared in the list, the lookup resolved to the wrong index, trapping affected rooms in a progression loop that kept writing state and scheduling alarms.

The fix was straightforward: track the **actual array index position** in the auction order rather than searching by player ID. I also added regression tests covering duplicate IDs—specifically the \`p_1201\` collision—and end-to-end auction completion across modes.

### Post-Incident Guardrails

That incident also forced me to ask another question: *what happens when a group of friends starts an auction and closes their tabs halfway through?* Unattended rooms were still ticking through timers and consuming background writes for nobody. I added **automatic pausing for unattended auctions**, preserving the room if players return while stopping wasted background work. Alongside backend fixes, I kept shipping player-facing polish like an unread chat badge so the game itself kept getting better.

## 9. Where Crick Auction Stands Today

Ahead of the **IPL 2027 auction**, I updated Crick Auction with the official player list and auction sets, along with squad poster sharing. A simple promotional post I shared on X reached roughly **16,000 views** at the time of writing.

In the latest 30-day window, Crick Auction crossed **500K+ visits** and **2M+ page views**, and the open-source repository passed **50 GitHub stars**.

Looking back, I thought the hardest part of Crick Auction would be figuring out WebSockets and real-time state. It wasn't. Building the first version took days; learning how to keep it reliable, debug production incidents at scale, listen to players, and respect infrastructure economics took months. You learn plenty by shipping a side project—but you learn a completely different set of lessons when half a million monthly visits depend on it.

**Explore Crick Auction:**

- Play live: [crickauction.in](https://crickauction.in/)
- Source code: [github.com/Shaurya01836/ipl-auction](https://github.com/Shaurya01836/ipl-auction)
`,
};
