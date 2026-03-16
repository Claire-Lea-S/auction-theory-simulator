"use client";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Bar } from "react-chartjs-2";
import { FullSimulationResult, theoreticalRevenue } from "@/lib/simulation";

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

interface RevenueChartProps {
  result: FullSimulationResult;
}

export default function RevenueChart({ result }: RevenueChartProps) {
  const { english, dutch, firstPrice, vickrey, config } = result;
  const theoretical = theoreticalRevenue(config.numBidders);

  const labels = [
    "English\n(Ascending)",
    "Dutch\n(Descending)",
    "First-Price\nSealed-Bid",
    "Vickrey\n(Second-Price)",
  ];

  const revenues = [
    english.averageRevenue,
    dutch.averageRevenue,
    firstPrice.averageRevenue,
    vickrey.averageRevenue,
  ];

  const data = {
    labels,
    datasets: [
      {
        label: "Simulated Avg. Revenue",
        data: revenues,
        backgroundColor: [
          "rgba(37, 99, 235, 0.8)",
          "rgba(220, 38, 38, 0.8)",
          "rgba(245, 158, 11, 0.8)",
          "rgba(16, 185, 129, 0.8)",
        ],
        borderColor: [
          "rgb(37, 99, 235)",
          "rgb(220, 38, 38)",
          "rgb(245, 158, 11)",
          "rgb(16, 185, 129)",
        ],
        borderWidth: 1.5,
        borderRadius: 4,
      },
      {
        label: config.distribution === "uniform"
          ? `Theoretical E[Revenue] = ${theoretical.toFixed(4)}`
          : "Theoretical (uniform baseline)",
        data: [theoretical, theoretical, theoretical, theoretical],
        backgroundColor: "rgba(107, 114, 128, 0.15)",
        borderColor: "rgba(107, 114, 128, 0.6)",
        borderWidth: 1.5,
        borderDash: [5, 5],
        borderRadius: 4,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "top" as const,
        labels: {
          font: { size: 12, family: "Inter, system-ui, sans-serif" },
          usePointStyle: true,
          pointStyle: "rectRounded",
        },
      },
      title: {
        display: true,
        text: `Average Revenue Comparison (n = ${config.numBidders} bidders, ${config.rounds.toLocaleString()} rounds)`,
        font: { size: 14, weight: "bold" as const, family: "Inter, system-ui, sans-serif" },
        color: "#1a1a2e",
        padding: { bottom: 16 },
      },
      tooltip: {
        callbacks: {
          label: function(this: unknown, tooltipItem: { dataset: { label?: string }; parsed: { y: number | null } }) {
            return `${tooltipItem.dataset.label}: ${(tooltipItem.parsed.y ?? 0).toFixed(4)}`;
          },
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 1,
        title: {
          display: true,
          text: "Average Revenue",
          font: { size: 12, family: "Inter, system-ui, sans-serif" },
        },
        grid: { color: "rgba(0,0,0,0.06)" },
      },
      x: {
        grid: { display: false },
        ticks: {
          font: { size: 11, family: "Inter, system-ui, sans-serif" },
        },
      },
    },
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
      <div className="h-[360px]">
        <Bar data={data} options={options} />
      </div>
      {config.distribution === "uniform" && (
        <p className="text-xs text-gray-500 mt-4 text-center">
          Revenue Equivalence Theorem predicts E[Revenue] = (n&minus;1)/(n+1) ={" "}
          <span className="font-mono">{theoretical.toFixed(4)}</span> for all
          four formats under i.i.d. Uniform[0,1] valuations with risk-neutral
          bidders.
        </p>
      )}
    </div>
  );
}
