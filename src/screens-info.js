// What each screen is, who uses it, and what to try on it.
export const ROLES = {
  operator: { label: 'Truck operator', who: 'Harpreet Singh · Singh Roadlines, Ludhiana · 3 trucks' },
  shipper: { label: 'Shipper', who: 'Shree Ganesh Polymers, Kanpur' },
  agent: { label: 'Agent', who: 'Mohan Transport Co., Ludhiana · 42 trucks' },
  lender: { label: 'Lending partner', who: 'Partner NBFC (placeholder)' },
  public: { label: 'Public site', who: 'Anyone' },
};

export const SCREENS = {
  Onboard: { code: 'M1', role: 'operator', title: 'WhatsApp onboarding and consent', what: 'The operator joins on WhatsApp in Hindi, Punjabi or English and agrees, source by source, to let Bharosa read his FASTag trips, Vahan and Sarathi records.', tryThis: 'Tap "Allow" to give consent.' },
  Main: { code: 'M2', role: 'operator', title: 'Operator home: the Bharosa record (P1)', what: 'His record is built from government data, not reviews. It shows what he can do with it today: return loads, pay at delivery and a credit line.', tryThis: 'Open the trucks and tiles. They change as you play the story.' },
  Record: { code: 'M3', role: 'operator', title: 'Full record and consent controls', what: 'What the record is made of, his strongest lanes, and the consent switch. The record belongs to the operator.', tryThis: 'Tap "Withdraw consent", then open the shipper\'s view of his profile.' },
  Trip: { code: 'M4', role: 'operator', title: 'Live trip and ETA-risk alert (P4)', what: 'FASTag crossings show the truck running about 2 hours late. The AI suggests a fix, but nothing is sent until the operator approves it.', tryThis: 'Tap "Send request". The shipper replies in a few seconds.' },
  ReturnLoads: { code: 'M5', role: 'operator', title: 'Return-load offers (P3)', what: 'Loads at his drop point are offered before he unloads, ranked by his own lanes and the shipper\'s record.', tryThis: 'Book the Nagpur → Ludhiana load, or send a counter offer.' },
  PayPOD: { code: 'M6', role: 'operator', title: 'Paid at delivery (P2)', what: 'Once the consignee e-signs the POD, a lending partner pays the operator the same day. The shipper still pays on his usual 45-day terms.', tryThis: 'If it says it is waiting, open the shipper\'s phone and e-sign the delivery.' },
  Payments: { code: 'M7', role: 'operator', title: 'Payments and credit line', what: 'The pay-at-delivery limit grows with the record. Repayment comes from the shipper, not the operator.', tryThis: 'Compare before and after the POD is e-signed.' },
  Agent: { code: 'M8', role: 'agent', title: 'Agent desk: co-broker and exceptions', what: 'The transport-nagar agent stays in the loop. He earns a share on direct bookings and a fee for every exception he resolves.', tryThis: 'Take the detention case, or find a relay truck.' },
  ShipperMobile: { code: 'M9', role: 'shipper', title: 'Shipper: book on phone', what: 'A shipper books a verified operator from his phone and sees the proof before he books.', tryThis: 'Tap "Book direct" on Singh Roadlines.' },
  ShipperTrack: { code: 'M10', role: 'shipper', title: 'Shipper: confirm delivery', what: 'The consignee checks the delivery and e-signs. That signature is what releases the operator\'s payment.', tryThis: 'Tap "E-sign delivery".' },
  Landing: { code: 'L1', role: 'public', title: 'Landing page', what: 'The public page for every side of the market.', tryThis: 'Pick a side to enter its view.' },
  Shipper: { code: 'L2', role: 'shipper', title: 'Shipper: book a verified operator', what: 'Operators are ranked by their on-time record on similar lanes, then by price. "Verified" has three clear levels.', tryThis: 'Book Singh Roadlines directly, then check the agent console.' },
  ShipperDash: { code: 'L3', role: 'shipper', title: 'Shipper: my shipments', what: 'Every shipment, on-time rate by operator, and the decisions the AI raised.', tryThis: 'Approve the 6 PM slot, or open BH-20418 to sign its POD.' },
  OperatorProfile: { code: 'L4', role: 'shipper', title: 'Operator profile (shipper view)', what: 'The proof behind "Verified": trips by month, a verification log, and what the record does not claim.', tryThis: 'Withdraw consent on the operator\'s phone, then come back here.' },
  AgentWeb: { code: 'L5', role: 'agent', title: 'Agent console', what: 'The agent\'s network now pays him two ways: a co-broker share and exception fees. He carries no advance float any more.', tryThis: 'Take a case and watch the counts change.' },
  LenderWeb: { code: 'L6', role: 'lender', title: 'Lending partner: pay-at-delivery book', what: 'Each payout is backed by a signed POD and a FASTag-matched trip. The release rules follow the operator\'s record.', tryThis: 'Review the Level 1 payout from Bhatia Logistics.' },
};

export const ROLE_SCREENS = {
  operator: ['Onboard', 'Main', 'Record', 'Trip', 'ReturnLoads', 'PayPOD', 'Payments'],
  shipper: ['Shipper', 'ShipperDash', 'OperatorProfile', 'ShipperMobile', 'ShipperTrack'],
  agent: ['Agent', 'AgentWeb'],
  lender: ['LenderWeb'],
  public: ['Landing'],
};

// The guided story. done() reads the shared demo state.
export const STORY = [
  { id: 'consent', title: 'Give consent on WhatsApp', how: 'Operator → tap "Allow"', go: 'Onboard', done: s => s.onboarded },
  { id: 'book', title: 'A shipper books him directly', how: 'Shipper → "Book direct" on Singh Roadlines', go: 'Shipper', done: s => !!s.bookedDirect },
  { id: 'eta', title: 'Fix an ETA risk before it costs the slot', how: 'Operator → live trip → "Send request"', go: 'Trip', done: s => s.etaRequest === 'approved' },
  { id: 'pod', title: 'E-sign the POD, get paid at delivery', how: 'Shipper\'s phone → "E-sign delivery"', go: 'ShipperTrack', done: s => s.podSigned },
  { id: 'return', title: 'Book a return load before unloading', how: 'Operator → "Book this load"', go: 'ReturnLoads', done: s => s.loadBooked },
  { id: 'agent', title: 'The agent resolves an exception', how: 'Agent → "Take case"', go: 'Agent', done: s => s.caseTaken },
  { id: 'withdraw', title: 'Withdraw consent: the record pauses', how: 'Operator → record → "Withdraw consent"', go: 'Record', done: s => s.consentWithdrawnOnce },
];
