"use client";

import { useState } from "react";

interface AuctionFormat {
  name: string;
  description: string;
  optimalStrategy: string;
  color: string;
}

const FORMATS: AuctionFormat[] = [
  {
    name: "English (Ascending)",
    description:
      "The auctioneer starts at a low price and incrementally raises it. Bidders drop out as the price exceeds their willingness to pay. The last remaining bidder wins and pays the price at which the second-to-last bidder dropped out.",
    optimalStrategy:
      "Stay in the auction until the price reaches your private valuation — then drop out. This truthful strategy is weakly dominant: it guarantees the best outcome regardless of what other bidders do. The winner pays the second-highest valuation.",
    color: "border-blue-600 bg-blue-50",
  },
  {
    name: "Dutch (Descending)",
    description:
      "The auctioneer starts at a high price and gradually lowers it. The first bidder to accept the current price wins and pays that amount. There is no opportunity to observe others' bids before committing.",
    optimalStrategy:
      "Strategically equivalent to the First-Price Sealed-Bid auction. The optimal bid involves shading below your true valuation: b(v) = v(n\u22121)/n for uniform valuations. Bidding your true value guarantees zero surplus.",
    color: "border-red-600 bg-red-50",
  },
  {
    name: "First-Price Sealed-Bid",
    description:
      "Each bidder simultaneously submits a single sealed bid without knowledge of others' bids. The highest bidder wins and pays their own bid. This is the standard format for government procurement and many real-world auctions.",
    optimalStrategy:
      "Bid below your true valuation (bid-shading). In Bayesian Nash Equilibrium with n bidders and uniform valuations: b(v) = v(n\u22121)/n. The trade-off: bidding higher increases the probability of winning but reduces the surplus conditional on winning.",
    color: "border-amber-500 bg-amber-50",
  },
  {
    name: "Vickrey (Second-Price Sealed-Bid)",
    description:
      "Each bidder submits a sealed bid. The highest bidder wins but pays only the second-highest bid. Proposed by William Vickrey (1961), who later received the Nobel Prize in Economics (1996) for this and related work.",
    optimalStrategy:
      "Truthful bidding (bid = valuation) is a weakly dominant strategy. Since the winner pays the second-highest bid rather than their own, there is no incentive to shade. This makes the Vickrey auction strategy-proof and efficient.",
    color: "border-emerald-500 bg-emerald-50",
  },
];

export default function AuctionExplainer() {
  const [expanded, setExpanded] = useState<number | null>(null);

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">
        Auction Formats & Optimal Strategies
      </h2>

      <div className="space-y-3">
        {FORMATS.map((fmt, i) => (
          <div
            key={fmt.name}
            className={`border-l-4 rounded-r-lg transition-colors ${
              expanded === i ? fmt.color : "border-gray-200 bg-gray-50"
            }`}
          >
            <button
              onClick={() => setExpanded(expanded === i ? null : i)}
              className="w-full text-left px-4 py-3 flex justify-between items-center"
            >
              <span className="text-sm font-semibold text-gray-900">
                {fmt.name}
              </span>
              <svg
                className={`w-4 h-4 text-gray-400 transition-transform ${
                  expanded === i ? "rotate-180" : ""
                }`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </button>
            {expanded === i && (
              <div className="px-4 pb-4 space-y-2">
                <p className="text-sm text-gray-700">{fmt.description}</p>
                <div className="mt-2">
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
                    Optimal Strategy
                  </p>
                  <p className="text-sm text-gray-700">
                    {fmt.optimalStrategy}
                  </p>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
