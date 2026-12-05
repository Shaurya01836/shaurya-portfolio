import PropTypes from "prop-types";

/**
 * Reusable wrapper for responsive technical diagrams with caption & theme-aware SVG styling.
 */
export const ArchitectureDiagram = ({ title, caption, children }) => {
  return (
    <figure className="my-8 border border-[var(--line)] bg-[var(--surface)]">
      {title && (
        <div className="px-4 py-2.5 border-b border-[var(--line)] bg-black/[0.02] dark:bg-white/[0.02] flex items-center justify-between">
          <span className="font-tech text-[11px] uppercase tracking-widest text-gray-600 dark:text-[#71717A]">
            {title}
          </span>
        </div>
      )}
      <div className="p-4 sm:p-6 overflow-x-auto custom-scrollbar">{children}</div>
      {caption && (
        <figcaption className="px-4 py-2.5 border-t border-[var(--line)] font-tech text-[11px] text-gray-500 dark:text-[#71717A] leading-relaxed">
          {caption}
        </figcaption>
      )}
    </figure>
  );
};

ArchitectureDiagram.propTypes = {
  title: PropTypes.string,
  caption: PropTypes.string,
  children: PropTypes.node.isRequired,
};

/**
 * Infrastructure Evolution Diagram:
 * Cloud Firestore -> Firebase RTDB -> Multiple Firebase Projects & Supabase -> Cloudflare Workers & D1 -> Durable Objects & WebSockets
 */
export const InfrastructureEvolutionDiagram = () => {
  const stages = [
    { step: "01", name: "Cloud Firestore", sub: "Quota exhausted" },
    { step: "02", name: "Firebase RTDB", sub: "10 GB / 100-conn cap" },
    { step: "03", name: "7× Firebase + Supabase", sub: "Hybrid free-tier survival" },
    { step: "04", name: "Cloudflare Workers + D1", sub: "Backend & DB migration" },
    { step: "05", name: "Durable Objects + WS", sub: "Per-room state & alarms", accent: true },
  ];

  return (
    <ArchitectureDiagram
      title="Infrastructure Evolution"
      caption="Progression from initial Firebase prototype to room-scoped Cloudflare Durable Objects and WebSockets."
    >
      <svg
        viewBox="0 0 860 130"
        role="img"
        aria-label="Infrastructure evolution from Cloud Firestore to Firebase RTDB, multiple Firebase projects and Supabase, Cloudflare Workers and D1, and finally Durable Objects and WebSockets"
        className="w-full min-w-[680px] h-auto block"
      >
        <defs>
          <marker
            id="evo-arrow"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 8 5 L 0 9 z" fill="var(--text-muted)" />
          </marker>
        </defs>

        {stages.map((s, i) => {
          const x = i * 174;
          const boxW = 152;
          const boxH = 88;
          const y = 20;
          const stroke = s.accent ? "#CDBDFF" : "var(--line)";
          const strokeWidth = s.accent ? "1.5" : "1";

          return (
            <g key={s.step}>
              <rect
                x={x}
                y={y}
                width={boxW}
                height={boxH}
                fill="var(--bg-primary)"
                stroke={stroke}
                strokeWidth={strokeWidth}
              />
              <text
                x={x + 12}
                y={y + 22}
                fontSize="10"
                fontFamily="JetBrains Mono, monospace"
                fill={s.accent ? "var(--accent-text)" : "var(--text-muted)"}
                fontWeight="600"
              >
                {s.step}
              </text>
              <text
                x={x + 12}
                y={y + 46}
                fontSize="11.5"
                fontFamily="Hanken Grotesk, sans-serif"
                fill="var(--text-primary)"
                fontWeight="600"
              >
                {s.name}
              </text>
              <text
                x={x + 12}
                y={y + 66}
                fontSize="10"
                fontFamily="JetBrains Mono, monospace"
                fill="var(--text-muted)"
              >
                {s.sub}
              </text>

              {i < stages.length - 1 && (
                <line
                  x1={x + boxW + 2}
                  y1={y + boxH / 2}
                  x2={x + boxW + 19}
                  y2={y + boxH / 2}
                  stroke="var(--text-muted)"
                  strokeWidth="1.2"
                  markerEnd="url(#evo-arrow)"
                />
              )}
            </g>
          );
        })}
      </svg>
    </ArchitectureDiagram>
  );
};

/**
 * Conceptual Multiplayer Architecture Diagram (Cloudflare Workers + Durable Objects + D1)
 */
export const MultiplayerArchitectureDiagram = () => {
  return (
    <ArchitectureDiagram
      title="Conceptual Multiplayer Architecture"
      caption="Conceptual overview of the Cloudflare Workers, Durable Objects, WebSocket, SQLite, and D1 layout described in this case study."
    >
      <svg
        viewBox="0 0 820 280"
        role="img"
        aria-label="Conceptual multiplayer architecture showing React clients connecting via WebSockets through a Cloudflare Worker to an Auction Room Durable Object with room state, bid processing, timers and alarms, SQLite persistence, and D1 shared database operations"
        className="w-full min-w-[620px] h-auto block"
      >
        <defs>
          <marker
            id="arch-arrow"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 8 5 L 0 9 z" fill="var(--text-muted)" />
          </marker>
        </defs>

        {/* React Clients */}
        <rect
          x="16"
          y="85"
          width="150"
          height="110"
          fill="var(--bg-primary)"
          stroke="var(--line)"
          strokeWidth="1"
        />
        <text
          x="30"
          y="112"
          fontSize="10"
          fontFamily="JetBrains Mono, monospace"
          fill="var(--text-muted)"
        >
          CLIENTS
        </text>
        <text
          x="30"
          y="136"
          fontSize="13"
          fontFamily="Hanken Grotesk, sans-serif"
          fill="var(--text-primary)"
          fontWeight="600"
        >
          React Clients
        </text>
        <text
          x="30"
          y="158"
          fontSize="10"
          fontFamily="JetBrains Mono, monospace"
          fill="var(--text-muted)"
        >
          Live bidding UI
        </text>
        <text
          x="30"
          y="175"
          fontSize="10"
          fontFamily="JetBrains Mono, monospace"
          fill="var(--text-muted)"
        >
          Solo mode (local)
        </text>

        {/* WebSocket connection */}
        <line
          x1="168"
          y1="140"
          x2="232"
          y2="140"
          stroke="var(--text-muted)"
          strokeWidth="1.2"
          markerEnd="url(#arch-arrow)"
        />
        <text
          x="173"
          y="128"
          fontSize="9.5"
          fontFamily="JetBrains Mono, monospace"
          fill="var(--accent-text)"
        >
          WebSocket
        </text>

        {/* Cloudflare Worker */}
        <rect
          x="236"
          y="95"
          width="155"
          height="90"
          fill="var(--bg-primary)"
          stroke="var(--line)"
          strokeWidth="1"
        />
        <text
          x="250"
          y="120"
          fontSize="10"
          fontFamily="JetBrains Mono, monospace"
          fill="var(--text-muted)"
        >
          EDGE ENTRY
        </text>
        <text
          x="250"
          y="144"
          fontSize="13"
          fontFamily="Hanken Grotesk, sans-serif"
          fill="var(--text-primary)"
          fontWeight="600"
        >
          Cloudflare Worker
        </text>
        <text
          x="250"
          y="165"
          fontSize="10"
          fontFamily="JetBrains Mono, monospace"
          fill="var(--text-muted)"
        >
          Auth &amp; room routing
        </text>

        {/* Worker -> Durable Object */}
        <line
          x1="393"
          y1="126"
          x2="454"
          y2="126"
          stroke="var(--text-muted)"
          strokeWidth="1.2"
          markerEnd="url(#arch-arrow)"
        />

        {/* Worker -> D1 */}
        <path
          d="M 314 185 L 314 232 L 454 232"
          fill="none"
          stroke="var(--text-muted)"
          strokeWidth="1.2"
          markerEnd="url(#arch-arrow)"
        />

        {/* Auction Room Durable Object */}
        <rect
          x="458"
          y="18"
          width="344"
          height="176"
          fill="var(--bg-primary)"
          stroke="#CDBDFF"
          strokeWidth="1.5"
        />
        <text
          x="474"
          y="40"
          fontSize="10"
          fontFamily="JetBrains Mono, monospace"
          fill="var(--accent-text)"
          fontWeight="600"
        >
          AUCTION ROOM DURABLE OBJECT
        </text>

        {/* 4 inner sub-blocks */}
        <rect
          x="474"
          y="54"
          width="148"
          height="54"
          fill="var(--surface)"
          stroke="var(--line)"
          strokeWidth="1"
        />
        <text
          x="484"
          y="77"
          fontSize="11.5"
          fontFamily="Hanken Grotesk, sans-serif"
          fill="var(--text-primary)"
          fontWeight="600"
        >
          Room State
        </text>
        <text
          x="484"
          y="95"
          fontSize="9.5"
          fontFamily="JetBrains Mono, monospace"
          fill="var(--text-muted)"
        >
          In-memory cache
        </text>

        <rect
          x="638"
          y="54"
          width="148"
          height="54"
          fill="var(--surface)"
          stroke="var(--line)"
          strokeWidth="1"
        />
        <text
          x="648"
          y="77"
          fontSize="11.5"
          fontFamily="Hanken Grotesk, sans-serif"
          fill="var(--text-primary)"
          fontWeight="600"
        >
          Bid Processing
        </text>
        <text
          x="648"
          y="95"
          fontSize="9.5"
          fontFamily="JetBrains Mono, monospace"
          fill="var(--text-muted)"
        >
          Serialized per room
        </text>

        <rect
          x="474"
          y="122"
          width="148"
          height="54"
          fill="var(--surface)"
          stroke="var(--line)"
          strokeWidth="1"
        />
        <text
          x="484"
          y="145"
          fontSize="11.5"
          fontFamily="Hanken Grotesk, sans-serif"
          fill="var(--text-primary)"
          fontWeight="600"
        >
          Timers &amp; Alarms
        </text>
        <text
          x="484"
          y="163"
          fontSize="9.5"
          fontFamily="JetBrains Mono, monospace"
          fill="var(--text-muted)"
        >
          Deadlines &amp; auto-pause
        </text>

        <rect
          x="638"
          y="122"
          width="148"
          height="54"
          fill="var(--surface)"
          stroke="var(--line)"
          strokeWidth="1"
        />
        <text
          x="648"
          y="145"
          fontSize="11.5"
          fontFamily="Hanken Grotesk, sans-serif"
          fill="var(--text-primary)"
          fontWeight="600"
        >
          SQLite Persistence
        </text>
        <text
          x="648"
          y="163"
          fontSize="9.5"
          fontFamily="JetBrains Mono, monospace"
          fill="var(--text-muted)"
        >
          Batched state writes
        </text>

        {/* D1 Shared Operations */}
        <rect
          x="458"
          y="208"
          width="344"
          height="54"
          fill="var(--bg-primary)"
          stroke="var(--line)"
          strokeWidth="1"
        />
        <text
          x="474"
          y="231"
          fontSize="12"
          fontFamily="Hanken Grotesk, sans-serif"
          fill="var(--text-primary)"
          fontWeight="600"
        >
          Cloudflare D1
        </text>
        <text
          x="474"
          y="249"
          fontSize="10"
          fontFamily="JetBrains Mono, monospace"
          fill="var(--text-muted)"
        >
          Shared database operations &amp; room directory
        </text>
      </svg>
    </ArchitectureDiagram>
  );
};
