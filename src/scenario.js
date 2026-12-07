// CHW Navigator — all story content lives here. Edit freely, then run `npm test`.
//
// The student plays Rosa, a community health worker, for one week with Darnell.
// Every choice is tagged with one CHW Core Consensus (C3) role and moves three meters.
// Scenes with a `wish` pause the story to ask what would have helped (the idea harvest).
// Program names, prices and routes are illustrative.

export const TITLE = 'CHW Navigator';
export const SUBTITLE = 'Be the community health worker. Then design what comes next.';

export const CHW = {
  name: 'Rosa',
  summary: 'Rosa is a community health worker with the Prairie Bridge CHW Program. She grew up in Peoria County, speaks English and Spanish, and carries a caseload of 55 clients across Peoria and two rural counties.',
};

export const CLIENT = {
  name: 'Darnell Vance',
  summary: '54, warehouse worker, discharged from a Peoria emergency department two days ago with new type 2 diabetes on insulin and high blood pressure. Uninsured for at least 60 days. No car. About $45 a month to spend on health.',
};

// CHW Core Consensus (C3) Project roles
export const ROLES = {
  outreach:   { label: 'Outreach', color: '#2552aa' },
  mediation:  { label: 'Cultural mediation', color: '#1f8fa8' },
  education:  { label: 'Health education', color: '#00a071' },
  navigation: { label: 'Care coordination & navigation', color: '#001e62' },
  coaching:   { label: 'Coaching & social support', color: '#4c6291' },
  advocacy:   { label: 'Advocacy', color: '#d50032' },
  capacity:   { label: 'Capacity building', color: '#ccb100' },
  direct:     { label: 'Direct services', color: '#7383a9' },
  assessment: { label: 'Assessment', color: '#6b4c9a' },
  research:   { label: 'Evaluation & research', color: '#b5443b' },
};

export const METERS = {
  trust:     { label: 'Darnell’s trust', start: 20, help: 'Does Darnell believe you are on his side?' },
  stability: { label: 'Darnell’s stability', start: 12, help: 'Meds, food, follow-up, and coverage in place' },
  energy:    { label: 'Rosa’s energy', start: 100, help: 'Your time and stamina this week (55 other clients)' },
};

// Pillars of the CHW of the Future conceptual model (labels match the Kumu map exactly)
export const PILLARS = [
  { id: 'fin', label: 'Sustainable financing', color: '#1F5F8B' },
  { id: 'wf',  label: 'Workforce development', color: '#64A70B' },
  { id: 'dig', label: 'Digital enablement', color: '#7A4E8C' },
  { id: 'int', label: 'Clinical–community integration', color: '#C8781E' },
  { id: 'evi', label: 'Evidence & innovation', color: '#2A8C8C' },
  { id: 'wild', label: 'Wildcard', color: '#6E6259' },
];
export const HORIZONS = [
  { id: 'now', label: 'Could exist now' },
  { id: 'near', label: '1–3 years' },
  { id: 'moon', label: 'Moonshot (3+ years)' },
];
export const TECH_TAGS = ['AI', 'VR / AR / simulation', 'App or software', 'Device or sensor', 'Data or records', 'Policy or payment', 'Training', 'People or process'];

export const START = 's1';

// clamp helper is in engine.js; effects are deltas.
export const SCENES = {
  s1: {
    day: 'Monday, 8:05 a.m.', title: 'The referral',
    text: [
      'Your phone buzzes with a referral from the emergency department: “54M, new insulin, BP 172/100, uninsured. Missed two follow-up calls. Please engage.”',
      'That is all you have: two lines and a phone number. Darnell works second shift at a warehouse and doesn’t answer unknown numbers.',
    ],
    wish: { id: 'w1', barrier: 'Finding and reaching a new client with almost no information', prompt: 'You have a two-line referral and a phone number. What would have helped you find, understand, and reach Darnell?' },
    choices: [
      { id: 'call', role: 'outreach', label: 'Call again now and leave a warm voicemail in your own words.', fx: { trust: 5, energy: -3 }, then: 's2',
        result: 'He doesn’t pick up, but at 11:40 he calls back. Your voicemail said your first name and “I’m not a bill collector.” That worked.' },
      { id: 'drive', role: 'outreach', label: 'Drive to his address before his shift and knock.', fx: { trust: -5, energy: -12 }, then: 's1b',
        result: 'Forty minutes round trip. A neighbor watches you from the porch.' },
      { id: 'ednurse', role: 'navigation', label: 'Call the ED nurse who wrote the referral to learn more first.', fx: { stability: 5, energy: -5 }, then: 's2',
        result: 'The nurse tells you he left before the insulin teaching was finished and seemed worried about missing work. You call him with that in mind, and he answers on the second try.' },
    ],
  },
  s1b: {
    day: 'Monday, 9:30 a.m.', title: 'Nobody home',
    text: ['No one answers. The neighbor says, “If you’re from the hospital, he already told them he can’t pay.” Showing up unannounced at a stranger’s door can feel like surveillance, even when you mean well.'],
    choices: [
      { id: 'note', role: 'mediation', label: 'Leave a handwritten note: who you are, that it’s free, your cell number.', fx: { trust: 8, energy: -2 }, then: 's2',
        result: 'He texts that evening: “U the lady from the note?”' },
      { id: 'neighbor', role: 'mediation', label: 'Explain to the neighbor that you’re a community health worker, not a bill collector, and ask them to pass it on.', fx: { trust: 4, energy: -3 }, then: 's2',
        result: 'The neighbor softens. Word of mouth is how trust travels here. Darnell calls the next morning.' },
    ],
  },
  s2: {
    day: 'Monday, afternoon', title: 'First contact',
    text: ['Darnell is guarded. “Another bill? I already told the hospital I can’t pay. And I can’t miss work again.”'],
    choices: [
      { id: 'whatmatters', role: 'assessment', label: 'Ask what matters most to him right now.', fx: { trust: 12, stability: 3, energy: -4 }, then: 's3',
        result: '“Keeping my job. My daughter’s in community college and I help with her books.” Now you know what any plan has to protect.' },
      { id: 'meds', role: 'education', label: 'Go straight to the insulin: “Are you taking it the way they showed you?”', fx: { trust: -3, stability: 4, energy: -3 }, then: 's3',
        result: 'He gets short with you. “They didn’t really show me.” Useful information, but the conversation feels like a quiz.' },
      { id: 'explain', role: 'mediation', label: 'Explain who you are: from his community, no cost, no judgment, no paperwork today.', fx: { trust: 10, energy: -3 }, then: 's3',
        result: 'His tone shifts. He agrees to a home visit Wednesday morning before his shift.' },
    ],
  },
  s3: {
    day: 'Wednesday, 9:00 a.m.', title: 'The kitchen table',
    text: [
      'Darnell’s insulin pens are in a cupboard next to the stove. His pills are in a grocery bag: one bottle is from a pharmacy across town, and two are his late wife’s. He has no blood pressure cuff.',
      'You have 45 minutes, one bar of signal, and a paper intake form.',
    ],
    wish: { id: 'w2', barrier: 'Understanding medicines and health status in the home, with no clinician present and weak signal', prompt: 'You’re at the kitchen table with a bag of pill bottles, a paper form, and one bar of signal. What would have let you see, understand, or fix more in this visit?' },
    choices: [
      { id: 'teachback', role: 'education', label: 'Teach insulin storage and dosing using teach-back, and move the pens away from the stove.', fx: { stability: 12, trust: 5, energy: -6 }, then: 's4',
        result: 'He explains it back in his own words. The warm pens may have lost strength, so you flag that for the clinic.' },
      { id: 'photo', role: 'navigation', label: 'Photograph every bottle and send the photos to the clinic’s pharmacist for review.', fx: { stability: 10, energy: -8 }, then: 's4',
        result: 'The pharmacist calls back two hours later: two of the bottles are his wife’s old blood pressure pills, which he’s been taking “just in case.” A dangerous mix-up is caught.' },
      { id: 'screen', role: 'assessment', label: 'Do the full social-needs screening first.', fx: { trust: 4, stability: 0, energy: -7 }, then: 's4',
        result: 'You learn that food is short at the end of each month and that the bus doesn’t match his shift. The pill bag goes back in the cupboard.' },
    ],
  },
  s4: {
    day: 'Wednesday, 11:00 a.m.', title: 'The cost of insulin',
    text: ['Darnell’s insulin will cost more than his whole monthly budget at retail. He has no coverage for at least 60 days. “I’ll just take it every other day,” he says.'],
    choices: [
      { id: 'fqhc', role: 'navigation', label: 'Get him established as a patient at the community health center, where discounted (340B) pricing and a sliding fee apply.', fx: { stability: 14, energy: -6 }, then: 's5',
        result: 'His first appointment is in eight days, and the health center’s pharmacy price fits his budget.' },
      { id: 'medicaid', role: 'navigation', label: 'Start a Medicaid application right now, at the kitchen table.', fx: { stability: 5, trust: 3, energy: -14 }, then: 's4b',
        result: 'The form is long and he doesn’t have his pay stubs with him.' },
      { id: 'advocate', role: 'advocacy', label: 'Call the hospital’s financial counselor and press for a charity-care discount and a bridge supply of insulin.', fx: { stability: 10, trust: 6, energy: -9 }, then: 's5',
        result: 'After two transfers you get a 30-day bridge supply. Darnell hears you fight for him on speakerphone.' },
    ],
  },
  s4b: {
    day: 'Wednesday, noon', title: 'Paperwork',
    text: ['The application stalls on proof of income. Your next client is 35 miles away and expecting you at 1:00.'],
    wish: { id: 'w3', barrier: 'Benefits paperwork and documentation eating into visit time', prompt: 'You’re stuck between a half-finished application and a client 35 miles away. What would have made this paperwork faster, or unnecessary?' },
    choices: [
      { id: 'finish', role: 'navigation', label: 'Stay and finish. Photograph the documents when he gets them.', fx: { stability: 8, energy: -10 }, then: 's5',
        result: 'You’re 40 minutes late to your next client, who has already left for a ride to dialysis.' },
      { id: 'coachapp', role: 'coaching', label: 'Coach Darnell to finish it himself and schedule a 10-minute check-in call.', fx: { stability: 1, trust: 5, energy: -3 }, then: 's5',
        result: 'He finishes it two days later, proud that he did it himself.' },
    ],
  },
  s5: {
    day: 'Thursday', title: 'The shift',
    text: ['Darnell texts: “They moved me to day shift next week. My clinic appointment is Tuesday at 10. If I miss work again I’m done.”'],
    choices: [
      { id: 'reschedule', role: 'navigation', label: 'Call the clinic and move the appointment to an evening or telehealth slot.', fx: { stability: 7, energy: -5 }, then: 's6',
        result: 'The only evening slot is three weeks out, so you book a telehealth intake for Tuesday at 6 p.m. instead.' },
      { id: 'coachboss', role: 'coaching', label: 'Help Darnell practice how to ask his supervisor for two hours off.', fx: { trust: 8, stability: 6, energy: -4 }, then: 's6',
        result: 'His supervisor says yes. Darnell says it’s the first time he’s asked for anything at work.' },
      { id: 'letter', role: 'advocacy', label: 'Ask the clinic for a work letter and offer to talk with his employer.', fx: { stability: 3, trust: 2, energy: -6 }, then: 's6',
        result: 'The letter helps. Darnell is uneasy about the clinic contacting his employer, so you let him decide whether to use it.' },
    ],
  },
  s6: {
    day: 'Friday', title: 'End of the month',
    text: [
      'It’s the 27th. Darnell has white bread, ramen, and two cans of soup. The nearest grocery store is 4 miles away. The food pantry is open Tuesdays from 2 to 4, during his new shift.',
    ],
    wish: { id: 'w4', barrier: 'Food insecurity and distance: help exists but doesn’t fit the client’s life', prompt: 'The pantry is open when Darnell works and the store is 4 miles away. What would have connected him to healthy food?' },
    choices: [
      { id: 'deliver', role: 'direct', label: 'Pick up a pantry box yourself and drop it off.', fx: { stability: 5, trust: 6, energy: -12 }, then: 's7',
        result: 'It helps this week. It isn’t sustainable across 55 clients.' },
      { id: 'church', role: 'capacity', label: 'Connect him with a church volunteer driver network you helped organize.', fx: { stability: 10, trust: 4, energy: -5 }, then: 's7',
        result: 'A neighbor from his church now picks up his box every other Tuesday. The help lasts beyond your visits.' },
      { id: 'snap', role: 'navigation', label: 'Help him apply for SNAP and coach him on diabetes-friendly shopping on a budget.', fx: { stability: 4, trust: 3, energy: -8 }, then: 's7',
        result: 'Benefits will take a few weeks. He starts reading labels.' },
    ],
  },
  s7: {
    day: 'Friday, 6:40 p.m.', title: 'Rosa’s week',
    text: [
      'You still have 14 visit notes to write. Your mileage log is two days behind. Earlier, a visit with another client turned frightening when a relative was intoxicated and shouting. Your supervisor is 50 miles away.',
    ],
    wish: { id: 'w5', barrier: 'CHW workload, documentation burden, safety, and isolation', prompt: 'It’s Friday night: 14 notes, a frightening visit, and a supervisor 50 miles away. What would keep you safe, supported, and in this job?' },
    choices: [
      { id: 'late', role: 'research', label: 'Stay late and finish every note. Documentation is how the program proves its value.', fx: { energy: -18 }, then: 's8',
        result: 'You finish at 9:15 p.m. The records are complete. You skip dinner with your kids.' },
      { id: 'debrief', role: 'coaching', label: 'Call your supervisor to debrief the frightening visit, and finish the notes Monday.', fx: { energy: 8 }, then: 's8',
        result: 'Twenty minutes on the phone. You feel heard, and she adjusts your caseload next week.' },
      { id: 'skip', role: 'outreach', label: 'Skip the notes and add two more visits next week to catch up on the waitlist.', fx: { energy: -10, stability: 2 }, then: 's8',
        result: 'More people get seen, but the notes stay missing. That will matter.' },
    ],
  },
  s8: {
    day: 'Two weeks later', title: 'Prove it',
    text: ['Your program manager calls: “The grant ends in six months. The managed care plan wants evidence that CHWs reduce ED visits before they’ll pay for us. What do we have?”'],
    wish: { id: 'w6', barrier: 'Showing the value of CHW work to keep the program funded', prompt: 'Your program has six months to prove its value. What would make the impact of your work visible, without adding to your workload?' },
    choices: [
      { id: 'story', role: 'research', label: 'Write up Darnell’s story, with his permission, as a case study.', fx: { trust: 3, energy: -5 }, then: 's9',
        result: 'The story moves people. The plan’s medical director asks, “How many Darnells are there?”' },
      { id: 'hand', role: 'research', label: 'Pull ED visits and blood pressure readings for all 55 clients by hand from the records.', fx: { energy: -15 }, then: 's9',
        result: 'It takes most of a week, and the numbers are incomplete wherever notes are missing.' },
      { id: 'advocate2', role: 'advocacy', label: 'Join the statewide CHW association’s push for the Medicaid CHW benefit.', fx: { energy: -6 }, then: 's9',
        result: 'You testify at a listening session. Policy moves slowly, but your voice is on the record.' },
    ],
  },
  s9: {
    day: 'Day 30', title: 'Check-in',
    text: ['You sit with Darnell 30 days after his discharge.'],
    choices: [
      { id: 'finish', role: 'coaching', label: 'Review his goals together and plan the next month.', fx: { trust: 4 }, then: 'END',
        result: 'He has a plan, and you have his trust.' },
    ],
  },
};

export const ENDINGS = [
  { id: 'thriving', when: (m) => m.trust >= 55 && m.stability >= 52 && m.energy > 25, title: 'Darnell is still home, and you’re still here',
    body: 'His blood pressure is coming down, his insulin is stored correctly, and he calls you before small problems become big ones. You made it through the week too.' },
  { id: 'burnout', when: (m) => m.energy <= 25, title: 'Darnell is doing better. You’re running on empty.',
    body: 'Your work held him together, but at a cost no CHW can keep paying. This is how good CHWs leave the field.' },
  { id: 'fragile', when: (m) => m.stability < 38, title: 'Back in the ED',
    body: 'On day 26 Darnell returned to the emergency department with very high blood sugar. Some barriers were simply bigger than one CHW.' },
  { id: 'holding', when: () => true, title: 'Holding on',
    body: 'Darnell is home but fragile: one missed shift or one empty fridge away from a setback. You’ve built enough trust to keep working on it.' },
];

export const DEBRIEF = [
  'CHWs are trusted because they come from the community, and that trust is the intervention.',
  'Every week, CHWs trade their own time and energy against their clients’ stability.',
  'Many of the hardest barriers you met were system barriers, not patient barriers.',
];
