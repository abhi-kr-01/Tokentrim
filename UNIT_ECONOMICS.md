# Unit economics
All inputs are assumptions to test, not data.

## Value of one customer
- List-price API spend: $5,000 a month
- Meterline sells at 20% off, so revenue is $4,000 a month, or $48,000 a year
- Gross margin on revenue: 15%, so $600 a month
- Average life: 18 months
- **Lifetime gross profit: $600 × 18 = $10,800**

## Acquisition cost
Cash spend is zero, so cost is time at $20 an hour plus $100 of sales time per call. With 5% of reports booking a call and 20% of calls paying, 1% of reports become customers.

CAC = (channel time + reports × 5% × $100) ÷ (reports × 1%)

| Channel | Time cost | Reports | Customers | CAC |
|---|---|---|---|---|
| Show HN and Product Hunt | $200 | 200 | 2.0 | $600 |
| Communities | $300 | 100 | 1.0 | $800 |
| Newsletters | $160 | 50 | 0.5 | $820 |
| Meterline traffic report | $400 | 80 | 0.8 | $1,000 |

Each is well below $10,800 of gross profit.

## Conversion needed to break even
Each HN report costs $1 of time ($200 ÷ 200) plus $5 of expected call cost, so $6. Break-even needs report-to-customer conversion of $6 ÷ $10,800 = **0.056%**. At a 5% call rate, that is about 1.1% of calls becoming customers.

## $1M ARR in 18 months
- Active customers needed: $1,000,000 ÷ $48,000 = **21**
- With an 18-month average life, some leave on the way, so plan to win about 30
- At 1% conversion: 30 ÷ 0.01 = **3,000 reports**, about 170 a month

For this to hold:
1. Those reports come mostly from teams with real spend. Hobby users do not count.
2. Customers average at least $5,000 of list spend. At $1,000, we would need five times as many.
3. 1% of reports really do become customers.
4. Routed and discounted traffic keeps quality, or churn breaks the 18-month life.
5. Margin stays near 15%. At 5%, lifetime profit falls to $3,600.

The riskiest assumption is the mix of users, because free calculators attract small workloads. Spend band on the lead form is how we would check it.
