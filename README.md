# Bharosa: working prototype

Prod-A-Thon, ProdExpo 6.0 (PMTech Club, IIM Calcutta) · Team HighXSociety, IIM Sambalpur

**Live:** https://bharosa-highxsociety.vercel.app

Bharosa gives a small fleet owner a trust record he owns, built with his consent from FASTag, Vahan and Sarathi data. Shippers book him directly, a lending partner pays him at delivery, and the record finds him return loads. The local agent stays in the loop as a co-broker and exception desk.

**Every name and number in this prototype is demo data.** Figures marked "Illustrative" are Round 2 hypotheses.

## What works
- 16 screens (10 phone, 6 laptop) for four roles: truck operator, shipper, agent, lending partner
- A guided 7-step story that ticks off as you go
- One shared demo state across roles, for example:
  - the shipper e-signs the POD, then the operator is paid and the lender's queue updates
  - the shipper books directly, then the agent's co-broker share goes up
  - the operator withdraws consent, then the shipper sees his record paused
- "Reset demo" returns every role to the start
- Works on phones: open the link and the phone screens fill the screen

## Run locally
```
npm install
npm run dev
```

## Deploy on Vercel
Framework preset: **Vite**. Build command `npm run build`. Output directory `dist`. No environment variables needed.

## Stack
Vite with plain JavaScript. No backend. Demo state is kept in the browser's localStorage.
