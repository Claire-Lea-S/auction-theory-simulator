"use client";

import { useState, useCallback } from "react";
import {
  SimulationConfig,
  FullSimulationResult,
  runSimulation,
} from "@/lib/simulation";
import ConfigPanel from "@/components/ConfigPanel";
import RevenueChart from "@/components/RevenueChart";
import ResultsTable from "@/components/ResultsTable";
import AuctionExplainer from "@/components/AuctionExplainer";

export default function Home() {
  const [config, setConfig] = useState<SimulationConfig>({
    numBidders: 5,
    distribution: "uniform",
    rounds: 1000,
  });

  const [result, setResult] = useState<FullSimulationResult | null>(null);
  const [isRunning, setIsRunning] = useState(false);

  const handleRun = useCallback(() => {
    setIsRunning(true);
    // Defer simulation to next tick so the UI updates before blocking
    setTimeout(() => {
      const res = runSimulation(config);
      setResult(res);
      setIsRunning(false);
    }, 50);
  }, [config]);

  return (
    <main className="min-h-screen py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <header className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">
            Auction Theory Simulator
          </h1>
          <p className="mt-2 text-sm text-gray-600 max-w-2xl">
            Monte Carlo simulation of four canonical auction formats under the
            independent private values model. Configure the parameters below and
            run the simulation to observe revenue equivalence in action.
          </p>
        </header>

        {/* Main layout: config + explainer on left, results on right */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left column */}
          <div className="lg:col-span-1 space-y-6">
            <ConfigPanel
              config={config}
              onChange={setConfig}
              onRun={handleRun}
              isRunning={isRunning}
            />
            <AuctionExplainer />
          </div>

          {/* Right column */}
          <div className="lg:col-span-2 space-y-6">
            {result ? (
              <>
                <RevenueChart result={result} />
                <ResultsTable result={result} />
              </>
            ) : (
              <div className="bg-white rounded-lg border border-gray-200 p-12 shadow-sm flex flex-col items-center justify-center text-center min-h-[400px]">
                <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
                  <svg
                    className="w-8 h-8 text-gray-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                    />
                  </svg>
                </div>
                <h3 className="text-base font-semibold text-gray-900 mb-1">
                  No Simulation Data
                </h3>
                <p className="text-sm text-gray-500 max-w-xs">
                  Configure the parameters on the left and click{" "}
                  <span className="font-medium text-gray-700">
                    Run Simulation
                  </span>{" "}
                  to generate results.
                </p>
              </div>
            )}

            {/* Theory note */}
            <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-gray-900 mb-3">
                Theoretical Background
              </h2>
              <div className="prose prose-sm text-gray-700 space-y-3">
                <p>
                  The <strong>Revenue Equivalence Theorem</strong> (Myerson
                  1981; Riley &amp; Samuelson 1981) is a cornerstone of auction
                  theory. It states that under certain conditions &mdash;
                  risk-neutral bidders, independent private values drawn from
                  the same distribution, and the item going to the highest
                  bidder &mdash; all standard auction formats yield the same
                  expected revenue to the seller.
                </p>
                <p>
                  For <em>n</em> bidders with valuations drawn i.i.d. from
                  Uniform[0, 1], the expected revenue equals the expected value
                  of the second-highest order statistic:
                </p>
                <p className="text-center font-mono text-base text-gray-900">
                  E[Revenue] = (n &minus; 1) / (n + 1)
                </p>
                <p>
                  This simulator demonstrates this result empirically. With
                  enough simulation rounds, all four auction formats converge
                  to the theoretical prediction. Small deviations are due to
                  Monte Carlo sampling variance, which decreases with
                  &radic;(rounds).
                </p>
                <p>
                  Note that <strong>efficiency</strong> (the probability that
                  the highest-value bidder wins) is 100% for English and
                  Vickrey auctions by construction &mdash; truthful bidding
                  is optimal in both. In First-Price and Dutch auctions,
                  bid-shading preserves the ranking of bids under symmetric
                  equilibrium, so efficiency should also approach 100%.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="mt-12 pt-6 border-t border-gray-200 text-center">
          <p className="text-xs text-gray-400">
            Built to accompany research on auction theory and performance-based
            pricing. Source code on{" "}
            <a
              href="https://github.com/Claire-Lea-S/auction-theory-simulator"
              className="text-blue-500 hover:text-blue-600 underline"
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub
            </a>
            .
          </p>
        </footer>
      </div>
    </main>
  );
}
