"use client";

import { FullSimulationResult, theoreticalRevenue } from "@/lib/simulation";

interface ResultsTableProps {
  result: FullSimulationResult;
}

export default function ResultsTable({ result }: ResultsTableProps) {
  const { english, dutch, firstPrice, vickrey, config } = result;
  const theoretical = theoreticalRevenue(config.numBidders);
  const outputs = [english, dutch, firstPrice, vickrey];

  const colors = [
    "border-blue-600",
    "border-red-600",
    "border-amber-500",
    "border-emerald-500",
  ];

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">
        Simulation Results
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {outputs.map((o, i) => {
          const deviation = ((o.averageRevenue - theoretical) / theoretical) * 100;
          return (
            <div
              key={o.auctionType}
              className={`border-l-4 ${colors[i]} rounded-r-lg bg-gray-50 p-4`}
            >
              <h3 className="text-sm font-semibold text-gray-900">
                {o.auctionType}
              </h3>
              <div className="mt-2 space-y-1.5">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Avg. Revenue</span>
                  <span className="font-mono text-gray-900">
                    {o.averageRevenue.toFixed(4)}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Efficiency</span>
                  <span className="font-mono text-gray-900">
                    {(o.efficiency * 100).toFixed(1)}%
                  </span>
                </div>
                {config.distribution === "uniform" && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">vs. Theoretical</span>
                    <span
                      className={`font-mono ${
                        Math.abs(deviation) < 2
                          ? "text-emerald-600"
                          : "text-amber-600"
                      }`}
                    >
                      {deviation >= 0 ? "+" : ""}
                      {deviation.toFixed(2)}%
                    </span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {config.distribution === "uniform" && (
        <div className="mt-4 p-3 bg-blue-50 border border-blue-100 rounded-md">
          <p className="text-xs text-blue-800">
            <span className="font-semibold">Revenue Equivalence Check:</span>{" "}
            Theoretical E[Revenue] = (n&minus;1)/(n+1) ={" "}
            <span className="font-mono">{theoretical.toFixed(4)}</span>.
            All four formats should converge to this value as the number of
            simulation rounds increases. Small deviations are due to Monte Carlo
            sampling noise.
          </p>
        </div>
      )}
    </div>
  );
}
