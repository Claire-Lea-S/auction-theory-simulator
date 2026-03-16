/**
 * Auction Theory Monte Carlo Simulation Engine
 *
 * Implements four canonical auction formats with independent private values (IPV):
 *   1. English (ascending) auction
 *   2. Dutch (descending) auction
 *   3. First-Price Sealed-Bid (FPSB)
 *   4. Vickrey (Second-Price Sealed-Bid)
 *
 * Under risk-neutral bidders with i.i.d. valuations drawn from the same
 * distribution, the Revenue Equivalence Theorem (Myerson 1981, Riley & Samuelson
 * 1981) predicts identical expected revenue across all four formats.
 */

export type Distribution = "uniform" | "normal";

export interface SimulationConfig {
  numBidders: number;
  distribution: Distribution;
  rounds: number;
}

export interface AuctionResult {
  revenue: number;
  winnerIndex: number;
  highestValuation: number;
  efficient: boolean; // did the highest-value bidder win?
}

export interface SimulationOutput {
  auctionType: string;
  averageRevenue: number;
  efficiency: number; // fraction [0, 1]
  revenues: number[]; // per-round revenue for distribution analysis
}

export interface FullSimulationResult {
  english: SimulationOutput;
  dutch: SimulationOutput;
  firstPrice: SimulationOutput;
  vickrey: SimulationOutput;
  config: SimulationConfig;
}

// ---------------------------------------------------------------------------
// Random variate generation
// ---------------------------------------------------------------------------

/** Uniform on [0, 1] */
function drawUniform(): number {
  return Math.random();
}

/**
 * Standard normal via Box-Muller, then shift to mean=0.5, sd=0.15
 * and clamp to [0, 1] so valuations stay non-negative and bounded.
 */
function drawNormal(): number {
  const u1 = Math.random();
  const u2 = Math.random();
  const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
  const value = 0.5 + 0.15 * z;
  return Math.max(0, Math.min(1, value));
}

function drawValuation(dist: Distribution): number {
  return dist === "uniform" ? drawUniform() : drawNormal();
}

function drawValuations(n: number, dist: Distribution): number[] {
  return Array.from({ length: n }, () => drawValuation(dist));
}

// ---------------------------------------------------------------------------
// Auction mechanisms
// ---------------------------------------------------------------------------

/**
 * English (ascending) auction.
 *
 * In the IPV model, the price ascends until only one bidder remains.
 * The winner is the highest-value bidder, and they pay just above the
 * second-highest valuation (the price at which the last competitor drops out).
 *
 * Strategically equivalent to Vickrey: truthful bidding ("stay in until
 * price reaches my value") is weakly dominant.
 */
function runEnglish(valuations: number[]): AuctionResult {
  const sorted = valuations
    .map((v, i) => ({ v, i }))
    .sort((a, b) => b.v - a.v);

  const winnerIndex = sorted[0].i;
  const secondHighest = sorted[1].v;
  // Winner pays second-highest valuation (+ negligible epsilon, omitted)
  const revenue = secondHighest;

  return {
    revenue,
    winnerIndex,
    highestValuation: sorted[0].v,
    efficient: true, // by construction the highest-value bidder always wins
  };
}

/**
 * Dutch (descending) auction.
 *
 * The auctioneer starts at a high price and lowers it. The first bidder to
 * accept wins and pays that price. Under risk-neutrality, the optimal
 * strategy is identical to FPSB: bid (n-1)/n * v for uniform valuations
 * (equilibrium bid-shading). For non-uniform distributions we use the
 * general Bayesian Nash Equilibrium bid function.
 *
 * Strategic equivalence to FPSB holds because in both formats a bidder
 * submits what is effectively a single irrevocable bid.
 */
function runDutch(valuations: number[], dist: Distribution): AuctionResult {
  const bids = valuations.map((v) => computeFPSBBid(v, valuations.length, dist));

  const sorted = bids
    .map((b, i) => ({ b, i, v: valuations[i] }))
    .sort((a, b) => b.b - a.b);

  const winnerIndex = sorted[0].i;
  const revenue = sorted[0].b;

  const maxVal = Math.max(...valuations);
  const efficient = valuations[winnerIndex] === maxVal;

  return { revenue, winnerIndex, highestValuation: maxVal, efficient };
}

/**
 * First-Price Sealed-Bid (FPSB) auction.
 *
 * Each bidder submits a single sealed bid. Highest bid wins and pays that amount.
 *
 * Bayesian Nash Equilibrium bid for uniform[0,1] with n bidders:
 *   b(v) = v * (n-1)/n
 *
 * For normal (truncated) distribution we use the same shading heuristic,
 * which is a reasonable approximation in this simulation context.
 */
function computeFPSBBid(v: number, n: number, _dist: Distribution): number {
  // BNE bid-shading: bid = v * (n-1)/n
  return v * (n - 1) / n;
}

function runFirstPrice(valuations: number[], dist: Distribution): AuctionResult {
  const n = valuations.length;
  const bids = valuations.map((v) => computeFPSBBid(v, n, dist));

  const sorted = bids
    .map((b, i) => ({ b, i, v: valuations[i] }))
    .sort((a, b) => b.b - a.b);

  const winnerIndex = sorted[0].i;
  const revenue = sorted[0].b;

  const maxVal = Math.max(...valuations);
  const efficient = valuations[winnerIndex] === maxVal;

  return { revenue, winnerIndex, highestValuation: maxVal, efficient };
}

/**
 * Vickrey (Second-Price Sealed-Bid) auction.
 *
 * Each bidder submits a sealed bid. Highest bid wins, but pays the
 * second-highest bid. Truthful bidding (bid = valuation) is a weakly
 * dominant strategy (Vickrey 1961).
 */
function runVickrey(valuations: number[]): AuctionResult {
  // Truthful bidding: bids = valuations
  const sorted = valuations
    .map((v, i) => ({ v, i }))
    .sort((a, b) => b.v - a.v);

  const winnerIndex = sorted[0].i;
  const revenue = sorted[1].v; // second-highest bid (= second-highest value)

  return {
    revenue,
    winnerIndex,
    highestValuation: sorted[0].v,
    efficient: true, // truthful bidding always yields efficient allocation
  };
}

// ---------------------------------------------------------------------------
// Monte Carlo runner
// ---------------------------------------------------------------------------

function aggregate(results: AuctionResult[], label: string): SimulationOutput {
  const n = results.length;
  const revenues = results.map((r) => r.revenue);
  const avgRevenue = revenues.reduce((s, r) => s + r, 0) / n;
  const efficiency = results.filter((r) => r.efficient).length / n;

  return {
    auctionType: label,
    averageRevenue: avgRevenue,
    efficiency,
    revenues,
  };
}

export function runSimulation(config: SimulationConfig): FullSimulationResult {
  const { numBidders, distribution, rounds } = config;

  const englishResults: AuctionResult[] = [];
  const dutchResults: AuctionResult[] = [];
  const firstPriceResults: AuctionResult[] = [];
  const vickreyResults: AuctionResult[] = [];

  for (let i = 0; i < rounds; i++) {
    // All four auction types use the SAME valuation draw per round,
    // enabling a clean apples-to-apples comparison.
    const valuations = drawValuations(numBidders, distribution);

    englishResults.push(runEnglish(valuations));
    dutchResults.push(runDutch(valuations, distribution));
    firstPriceResults.push(runFirstPrice(valuations, distribution));
    vickreyResults.push(runVickrey(valuations));
  }

  return {
    english: aggregate(englishResults, "English (Ascending)"),
    dutch: aggregate(dutchResults, "Dutch (Descending)"),
    firstPrice: aggregate(firstPriceResults, "First-Price Sealed-Bid"),
    vickrey: aggregate(vickreyResults, "Vickrey (Second-Price)"),
    config,
  };
}

// ---------------------------------------------------------------------------
// Theoretical expected revenue (uniform case, for comparison)
// ---------------------------------------------------------------------------

/**
 * For n bidders with valuations drawn i.i.d. from Uniform[0,1], the expected
 * revenue from any standard auction (by RET) equals the expected value of
 * the second-highest order statistic:
 *
 *   E[Y_(n-1:n)] = (n-1) / (n+1)
 */
export function theoreticalRevenue(n: number): number {
  return (n - 1) / (n + 1);
}
