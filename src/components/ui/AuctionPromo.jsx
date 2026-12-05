import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, RotateCcw } from "lucide-react";
import "./AuctionPromo.css";

const bids = [
  { team: "RCB", price: "15.00" },
  { team: "CSK", price: "16.00" },
  { team: "RCB", price: "17.00" },
  { team: "MI", price: "18.00" },
  { team: "RCB", price: "19.00" },
  { team: "MI", price: "20.00" },
  { team: "RCB", price: "21.00" },
  { team: "CSK", price: "22.00" },
  { team: "RCB", price: "23.00" },
  { team: "MI", price: "24.00" },
  { team: "RCB", price: "24.50" },
];

export default function AuctionPromo() {
  const reducedMotion = useReducedMotion();
  const [step, setStep] = useState(0);
  const sold = reducedMotion || step === bids.length;
  const bidIndex = sold ? bids.length - 1 : step;
  const bid = bids[bidIndex];

  useEffect(() => {
    if (sold) return;
    const timer = window.setTimeout(() => setStep(step + 1), step === bids.length - 1 ? 1500 : 950);
    return () => window.clearTimeout(timer);
  }, [step, sold]);

  return (
    <section aria-label="CrickAuction game promotion" className="auction-promo grid px-4 py-3 text-white sm:grid-cols-[1.15fr_1fr] sm:items-center sm:px-6 md:px-10">
      <div className="pb-3 sm:pb-0 sm:pr-6">
        <a href="https://crickauction.in" target="_blank" rel="noopener noreferrer"
          className="group inline-flex items-center gap-2 rounded-sm text-sm font-semibold tracking-tight hover:underline focus-visible:outline focus-visible:outline-offset-2">
          <span aria-hidden="true" className="auction-ball" /> CrickAuction
          <ArrowUpRight size={13} aria-hidden="true" className="text-gray-400 group-hover:text-white" />
        </a>
        <h2 className="mt-1 max-w-sm text-balance text-xl font-semibold leading-tight tracking-tight md:text-2xl">
          Want to play the IPL auction <span className="font-editorial text-[1.12em] font-normal italic text-[#c2dbd0]">with your friends?</span>
        </h2>
      </div>

      <div className="min-w-0 border-t border-white/15 pt-2 sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0 md:pl-8">
        <div className="grid grid-cols-[auto_1fr_auto] items-center gap-2 md:gap-3">
          <div aria-hidden="true" className="auction-jersey"><span>18</span></div>
          <div className="min-w-0">
            <p className="font-tech text-[10px] uppercase tracking-widest text-gray-400">Auction preview</p>
            <h3 className="text-base font-bold leading-tight">Virat Kohli</h3>
          </div>
            <p className="text-right">
              <span className="block font-tech text-[10px] uppercase tracking-widest text-gray-400">{sold ? "Winning bid" : "Current bid"}</span>
              <motion.strong key={bidIndex} initial={reducedMotion ? false : { y: 4, opacity: 0.5 }}
                animate={{ y: 0, opacity: 1 }} className="block font-tech text-sm tabular-nums text-[#9bdec4] sm:text-base">
                ₹{bid.price} Cr
              </motion.strong>
            </p>
        </div>
        <div className="mt-1 flex min-h-8 items-center justify-between gap-2">
          {sold ? (
            <motion.span initial={reducedMotion ? false : { scale: 1.18, rotate: -4, opacity: 0 }}
              animate={{ scale: 1, rotate: 0, opacity: 1 }}
              className="rounded-sm border border-red-500/60 bg-red-950 px-2 py-0.5 font-tech text-xs font-bold uppercase tracking-wider text-red-300">
              Sold to {bid.team}
            </motion.span>
          ) : (
            <span className="font-tech text-xs text-gray-200">{bid.team} leads{bidIndex > 0 && <span className="text-gray-400"> · outbids {bids[bidIndex - 1].team}</span>}</span>
          )}
          {sold && !reducedMotion && (
            <button type="button" onClick={() => setStep(0)} aria-label="Replay bidding war"
              className="flex min-h-8 items-center gap-1.5 rounded px-1 text-xs text-gray-300 hover:text-white focus-visible:outline">
              <RotateCcw size={13} aria-hidden="true" /> Replay
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
