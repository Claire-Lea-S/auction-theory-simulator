# Auction Theory Simulator

An interactive Monte Carlo simulation of four canonical auction formats, built to demonstrate the **Revenue Equivalence Theorem** from mechanism design theory.

This project accompanies a Master's thesis on **Auction Theory and Performance-Based Pricing** (Technical University of Munich).

## What It Does

The simulator runs configurable Monte Carlo experiments across four auction formats under the **Independent Private Values (IPV)** model:

| Auction Format | Winner Pays | Dominant Strategy |
|---|---|---|
| **English (Ascending)** | Second-highest valuation | Stay in until price = valuation |
| **Dutch (Descending)** | Winning bid (shaded) | Bid v(n-1)/n |
| **First-Price Sealed-Bid** | Winning bid (shaded) | Bid v(n-1)/n |
| **Vickrey (Second-Price)** | Second-highest bid | Bid truthfully (bid = valuation) |

Users can configure:
- **Number of bidders** (2 to 10)
- **Valuation distribution** (Uniform[0,1] or Normal(0.5, 0.15))
- **Simulation rounds** (100 to 10,000)

The simulator produces:
- A **revenue comparison chart** across all four formats
- **Efficiency metrics** (% of auctions won by the highest-value bidder)
- **Deviation from theoretical predictions** for the uniform case
- Brief explanations of each format and its equilibrium strategy

## The Theory

The **Revenue Equivalence Theorem** (Myerson 1981; Riley & Samuelson 1981) states that under risk-neutral bidders with i.i.d. private valuations, all standard auction formats that allocate the item to the highest bidder yield the same expected revenue:

```
E[Revenue] = E[Second-highest order statistic]
           = (n - 1) / (n + 1)    for Uniform[0, 1]
```

This simulator demonstrates this result empirically. With sufficient rounds (1,000+), all four auction formats converge to the theoretical prediction.

### Key Concepts Demonstrated

- **Bid shading** in first-price auctions: rational bidders bid below their true valuation
- **Truthful bidding** as a dominant strategy in Vickrey and English auctions
- **Strategic equivalence** between English/Vickrey and Dutch/First-Price formats
- **Monte Carlo convergence**: variance decreases proportionally to 1/sqrt(rounds)

## Tech Stack

- **Next.js 14** (App Router)
- **TypeScript**
- **Tailwind CSS**
- **Chart.js** via react-chartjs-2

## Getting Started

```bash
# Clone the repository
git clone https://github.com/Claire-Lea-S/auction-theory-simulator.git
cd auction-theory-simulator

# Install dependencies
npm install

# Run the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
src/
├── app/
│   ├── globals.css          # Tailwind directives and CSS variables
│   ├── layout.tsx           # Root layout with metadata
│   └── page.tsx             # Main simulator page
├── components/
│   ├── AuctionExplainer.tsx # Accordion with auction format descriptions
│   ├── ConfigPanel.tsx      # Parameter configuration UI
│   ├── ResultsTable.tsx     # Numerical results with efficiency metrics
│   └── RevenueChart.tsx     # Bar chart comparing revenues
└── lib/
    └── simulation.ts        # Monte Carlo simulation engine
```

## References

- Myerson, R. B. (1981). *Optimal Auction Design*. Mathematics of Operations Research, 6(1), 58-73.
- Riley, J. G., & Samuelson, W. F. (1981). *Optimal Auctions*. American Economic Review, 71(3), 381-392.
- Vickrey, W. (1961). *Counterspeculation, Auctions, and Competitive Sealed Tenders*. Journal of Finance, 16(1), 8-37.
- Krishna, V. (2010). *Auction Theory* (2nd ed.). Academic Press.

## License

MIT
