"use client";

import { Distribution, SimulationConfig } from "@/lib/simulation";

interface ConfigPanelProps {
  config: SimulationConfig;
  onChange: (config: SimulationConfig) => void;
  onRun: () => void;
  isRunning: boolean;
}

export default function ConfigPanel({
  config,
  onChange,
  onRun,
  isRunning,
}: ConfigPanelProps) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">
        Simulation Parameters
      </h2>

      <div className="space-y-5">
        {/* Number of bidders */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Number of Bidders
          </label>
          <div className="flex items-center gap-3">
            <input
              type="range"
              min={2}
              max={10}
              value={config.numBidders}
              onChange={(e) =>
                onChange({ ...config, numBidders: parseInt(e.target.value) })
              }
              className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
            />
            <span className="text-sm font-mono text-gray-900 w-6 text-right">
              {config.numBidders}
            </span>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            n = {config.numBidders} independent bidders with private valuations
          </p>
        </div>

        {/* Distribution */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Valuation Distribution
          </label>
          <div className="flex gap-2">
            {(["uniform", "normal"] as Distribution[]).map((dist) => (
              <button
                key={dist}
                onClick={() => onChange({ ...config, distribution: dist })}
                className={`flex-1 px-3 py-2 text-sm rounded-md border transition-colors ${
                  config.distribution === dist
                    ? "bg-blue-600 text-white border-blue-600"
                    : "bg-white text-gray-700 border-gray-300 hover:border-gray-400"
                }`}
              >
                {dist === "uniform" ? "Uniform [0, 1]" : "Normal (0.5, 0.15)"}
              </button>
            ))}
          </div>
          <p className="text-xs text-gray-500 mt-1">
            {config.distribution === "uniform"
              ? "i.i.d. draws from U[0,1] — the canonical setting for Revenue Equivalence"
              : "i.i.d. draws from N(0.5, 0.15), truncated to [0,1] — RET still applies"}
          </p>
        </div>

        {/* Simulation rounds */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Simulation Rounds
          </label>
          <select
            value={config.rounds}
            onChange={(e) =>
              onChange({ ...config, rounds: parseInt(e.target.value) })
            }
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            {[100, 500, 1000, 2000, 5000, 10000].map((r) => (
              <option key={r} value={r}>
                {r.toLocaleString()} rounds
              </option>
            ))}
          </select>
          <p className="text-xs text-gray-500 mt-1">
            Higher rounds reduce Monte Carlo variance — 1,000+ recommended
          </p>
        </div>

        {/* Run button */}
        <button
          onClick={onRun}
          disabled={isRunning}
          className={`w-full py-2.5 px-4 rounded-md text-sm font-medium transition-colors ${
            isRunning
              ? "bg-gray-300 text-gray-500 cursor-not-allowed"
              : "bg-blue-600 text-white hover:bg-blue-700 active:bg-blue-800"
          }`}
        >
          {isRunning ? "Running Simulation..." : "Run Simulation"}
        </button>
      </div>
    </div>
  );
}
