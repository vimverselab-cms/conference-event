/* ==========================================================================
   NEXUS SUMMIT — EVENT DATA
   Edit speakers, sessions, tickets, sponsors and venue details here.
   Anything visual that changes per event belongs in this file, not in HTML.
   ========================================================================== */

const DATA = (function () {
  "use strict";

  const portrait = (id, w, h) =>
    "https://images.unsplash.com/photo-" + id + "?auto=format&fit=crop&crop=faces&w=" + w + "&h=" + h + "&q=80";

  const scene = (id, w, h) =>
    "https://images.unsplash.com/photo-" + id + "?auto=format&fit=crop&w=" + w + "&h=" + h + "&q=80";

  const event = {
    name: "Nexus Summit 2026",
    edition: "4th edition",
    tagline: "Where South Asia builds what comes next.",
    startDate: "2026-12-18T09:15:00+06:00",
    endDate: "2026-12-19T17:30:00+06:00",
    city: "Dhaka",
    country: "Bangladesh",
    timezone: "Asia/Dhaka",
    days: [
      { n: 1, date: "2026-12-18", label: "Friday, 18 December" },
      { n: 2, date: "2026-12-19", label: "Saturday, 19 December" }
    ],
    capacity: 2400,
    venue: {
      name: "Bangabandhu International Conference Center",
      short: "BICC",
      address: "Agargaon, Sher-e-Bangla Nagar, Dhaka 1207",
      mapQuery: "Bangabandhu International Conference Center, Dhaka",
      image: scene("1587825140708-dfaf72ae4b04", 1400, 900),
      imageAlt: "The main auditorium at the summit venue, seen from the back of the hall",
      gettingThere: [
        { icon: "train-front", title: "By metro", text: "MRT Line 6 to Agargaon, then a 7-minute walk east through the north gate." },
        { icon: "car", title: "By car or CNG", text: "Enter from Rokeya Sarani. Drop-off is at Gate 2; ride-sharing pickup is at Gate 4." },
        { icon: "square-parking", title: "Parking", text: "Limited paid parking on site. We recommend metro or ride-sharing during peak hours." }
      ],
      hotels: [
        { name: "The Westin Dhaka", distance: "4.2 km", rate: "From ৳18,500", note: "Summit shuttle at 8:00 am" },
        { name: "Hotel Sarina", distance: "3.1 km", rate: "From ৳9,800", note: "10% off with the Nexus code" },
        { name: "Pan Pacific Sonargaon", distance: "5.8 km", rate: "From ৳14,200", note: "Walk to the MRT in 6 minutes" }
      ]
    }
  };

  const tracks = [
    {
      key: "ai",
      name: "AI & Data",
      color: "var(--track-ai)",
      blurb: "Models, evaluation, data infrastructure and the realities of shipping intelligence."
    },
    {
      key: "product",
      name: "Product & Design",
      color: "var(--track-product)",
      blurb: "Research, systems thinking, storytelling and interfaces people actually want."
    },
    {
      key: "build",
      name: "Build & Scale",
      color: "var(--track-build)",
      blurb: "Architecture, payments, hiring and the unglamorous work of making things last."
    }
  ];

  const speakers = [
    {
      id: "ayesha-rahman",
      name: "Ayesha Rahman",
      role: "Chief AI Officer",
      company: "Meghna AI",
      track: "AI & Data",
      photo: portrait("1580489944761-15a19d654956", 900, 1100),
      photoSmall: portrait("1580489944761-15a19d654956", 400, 500),
      bio: "Ayesha leads the team building Meghna AI's Bangla-first language models, used by banks, hospitals and three government services. She spent nine years in speech research before deciding that the most interesting problems were waiting at home in Dhaka.",
      topics: ["Bangla LLMs", "Applied AI", "Responsible deployment"],
      socials: { linkedin: "https://www.linkedin.com/", x: "https://x.com/", site: "https://nexussummit.com/" }
    },
    {
      id: "tanvir-hossain",
      name: "Tanvir Hossain",
      role: "Co-founder & CEO",
      company: "Bazaar OS",
      track: "Build & Scale",
      photo: portrait("1507003211169-0a1dd7228f2d", 900, 1100),
      photoSmall: portrait("1507003211169-0a1dd7228f2d", 400, 500),
      bio: "Tanvir built Bazaar OS from a single room in Mohammadpur into the operating system for 14,000 neighbourhood shops. He writes about the boring parts of company building — pricing, collections and saying no.",
      topics: ["Retail tech", "Company building", "Hiring"],
      socials: { linkedin: "https://www.linkedin.com/", x: "https://x.com/", site: "https://nexussummit.com/" }
    },
    {
      id: "rafiul-karim",
      name: "Rafiul Karim",
      role: "Chief Technology Officer",
      company: "Taka Cloud",
      track: "Build & Scale",
      photo: portrait("1500648767791-00dcc994a43e", 900, 1100),
      photoSmall: portrait("1500648767791-00dcc994a43e", 400, 500),
      bio: "Rafiul runs payments infrastructure that clears more than ৳2,000 crore a year. His team's rule is simple: no migration without a rollback plan, and no dashboard without an owner.",
      topics: ["Payments", "Reliability", "Platform engineering"],
      socials: { linkedin: "https://www.linkedin.com/", x: "https://x.com/", site: "https://nexussummit.com/" }
    },
    {
      id: "nusrat-jahan",
      name: "Nusrat Jahan",
      role: "Head of Design",
      company: "Bazaar OS",
      track: "Product & Design",
      photo: portrait("1573496359142-b8d87734a5a2", 900, 1100),
      photoSmall: portrait("1573496359142-b8d87734a5a2", 400, 500),
      bio: "Nusrat leads design for products used by shopkeepers who have never owned a laptop. She is stubborn about contrast ratios, field research and removing one more tap from every flow.",
      topics: ["Design systems", "Accessibility", "Field research"],
      socials: { linkedin: "https://www.linkedin.com/", x: "https://x.com/", site: "https://nexussummit.com/" }
    },
    {
      id: "farah-chowdhury",
      name: "Farah Chowdhury",
      role: "Product Lead",
      company: "Kagoj",
      track: "Product & Design",
      photo: portrait("1494790108377-be9c29b29330", 900, 1100),
      photoSmall: portrait("1494790108377-be9c29b29330", 400, 500),
      bio: "Farah turned Kagoj from a document scanner into the reading app used in 6,000 classrooms. She cares about the sentence before the feature, and has the sticky-note wall to prove it.",
      topics: ["Product storytelling", "Edtech", "Roadmaps"],
      socials: { linkedin: "https://www.linkedin.com/", x: "https://x.com/", site: "https://nexussummit.com/" }
    },
    {
      id: "imran-sheikh",
      name: "Imran Sheikh",
      role: "Principal Engineer",
      company: "Padma Systems",
      track: "Build & Scale",
      photo: portrait("1560250097-0b93528c311a", 900, 1100),
      photoSmall: portrait("1560250097-0b93528c311a", 400, 500),
      bio: "Imran has spent 16 years making databases behave at unreasonable scale. At Padma Systems he keeps a logistics platform running through Eid traffic, floods and the occasional fibre cut.",
      topics: ["Postgres", "Observability", "Distributed systems"],
      socials: { linkedin: "https://www.linkedin.com/", x: "https://x.com/", site: "https://nexussummit.com/" }
    },
    {
      id: "sadia-islam",
      name: "Sadia Islam",
      role: "Director of Data",
      company: "Sheba Learning",
      track: "AI & Data",
      photo: portrait("1531123897727-8f129e1688ce", 900, 1100),
      photoSmall: portrait("1531123897727-8f129e1688ce", 400, 500),
      bio: "Sadia built the data platform behind Sheba Learning's adaptive lessons, now used by 800,000 students. She is an unapologetic advocate for small, boring datasets that are actually clean.",
      topics: ["Data platforms", "Personalisation", "Trust & safety"],
      socials: { linkedin: "https://www.linkedin.com/", x: "https://x.com/", site: "https://nexussummit.com/" }
    },
    {
      id: "arif-mahmud",
      name: "Arif Mahmud",
      role: "Founder",
      company: "Rickshaw Robotics",
      track: "Build & Scale",
      photo: portrait("1492562080023-ab3db95bfbce", 900, 1100),
      photoSmall: portrait("1492562080023-ab3db95bfbce", 400, 500),
      bio: "Arif's team builds low-cost delivery robots for Dhaka's narrow lanes, assembled in a workshop in Tejgaon. He believes hardware in Bangladesh should be repaired, not replaced.",
      topics: ["Robotics", "Last-mile logistics", "Hardware"],
      socials: { linkedin: "https://www.linkedin.com/", x: "https://x.com/", site: "https://nexussummit.com/" }
    },
    {
      id: "zainab-ali",
      name: "Zainab Ali",
      role: "Staff Product Designer",
      company: "ByteBond",
      track: "Product & Design",
      photo: portrait("1544005313-94ddf0286df2", 900, 1100),
      photoSmall: portrait("1544005313-94ddf0286df2", 400, 500),
      bio: "Zainab designs interfaces for products that people use once and then forget, which she considers the highest compliment. She runs ByteBond's internal design critique and teaches motion design on Fridays.",
      topics: ["Interface craft", "Motion", "Design critique"],
      socials: { linkedin: "https://www.linkedin.com/", x: "https://x.com/", site: "https://nexussummit.com/" }
    },
    {
      id: "priya-menon",
      name: "Priya Menon",
      role: "Partner",
      company: "Monsoon Ventures",
      track: "Build & Scale",
      photo: portrait("1534528741775-53994a69daeb", 900, 1100),
      photoSmall: portrait("1534528741775-53994a69daeb", 400, 500),
      bio: "Priya invests in early-stage founders across South Asia and has sat on both sides of the diligence table. She is known for asking the question every founder avoids until the third meeting.",
      topics: ["Fundraising", "Go-to-market", "Founder health"],
      socials: { linkedin: "https://www.linkedin.com/", x: "https://x.com/", site: "https://nexussummit.com/" }
    },
    {
      id: "mahir-ahmed",
      name: "Mahir Ahmed",
      role: "Head of Growth",
      company: "Dhaka Foundry",
      track: "Build & Scale",
      photo: portrait("1519085360753-af0119f7cbe7", 900, 1100),
      photoSmall: portrait("1519085360753-af0119f7cbe7", 400, 500),
      bio: "Mahir grew Dhaka Foundry from 3,000 to 400,000 paying users without a single performance-marketing hire. He collects failed experiments the way other people collect stamps.",
      topics: ["Growth loops", "Retention", "Pricing"],
      socials: { linkedin: "https://www.linkedin.com/", x: "https://x.com/", site: "https://nexussummit.com/" }
    },
    {
      id: "elif-yilmaz",
      name: "Elif Yilmaz",
      role: "AI Researcher",
      company: "ByteBond",
      track: "AI & Data",
      photo: portrait("1524504388940-b1c1722653e1", 900, 1100),
      photoSmall: portrait("1524504388940-b1c1722653e1", 400, 500),
      bio: "Elif works on evaluation and retrieval at ByteBond, with a soft spot for languages that the big labs keep postponing. She co-maintains an open benchmark for South Asian languages and writes a very good newsletter.",
      topics: ["Evaluation", "Retrieval", "Multilingual models"],
      socials: { linkedin: "https://www.linkedin.com/", x: "https://x.com/", site: "https://nexussummit.com/" }
    }
  ];

  const speakersById = {};
  speakers.forEach(function (speaker) { speakersById[speaker.id] = speaker; });
  const sid = function (name) { return speakersById[name] ? name : name; };

  const sessions = [
    /* ------------------------------- DAY ONE ------------------------------ */
    {
      id: "d1-01", day: 1, start: "08:30", end: "09:15",
      title: "Doors, coffee & badge pickup", track: "", room: "North Foyer", type: "Break",
      speakerIds: [],
      description: "Collect your badge, grab a flat white and find your people. The Expo floor and quiet room open at the same time."
    },
    {
      id: "d1-02", day: 1, start: "09:15", end: "10:00",
      title: "The Next Decade Is Being Written in Bangla", track: "AI & Data", room: "Grand Hall", type: "Keynote",
      speakerIds: [sid("ayesha-rahman")],
      description: "Ayesha opens the summit with a case for building language technology from the inside out — why 240 million speakers should not be an afterthought, and what changes when the data, the team and the evaluation all live here."
    },
    {
      id: "d1-03", day: 1, start: "10:00", end: "10:20",
      title: "From Dhaka to the World: A Fireside", track: "Product & Design", room: "Grand Hall", type: "Panel",
      speakerIds: [sid("tanvir-hossain"), sid("priya-menon")],
      description: "Tanvir and Priya talk honestly about expansion: when to chase a global market, when to go deeper in your own, and what investors misunderstand about unit economics in Bangladesh."
    },
    {
      id: "d1-04", day: 1, start: "10:20", end: "10:35",
      title: "Coffee & the hallway track", track: "", room: "North Foyer", type: "Break",
      speakerIds: [],
      description: "Fifteen minutes, one refill, one conversation that might change your quarter."
    },
    {
      id: "d1-05", day: 1, start: "10:35", end: "11:15",
      title: "Agents That Actually Ship", track: "AI & Data", room: "Grand Hall", type: "Talk",
      speakerIds: [sid("rafiul-karim")],
      description: "Rafiul walks through the three agents in production at Taka Cloud, the guardrails around them, and the unglamorous logging that keeps a support bot from inventing a refund policy."
    },
    {
      id: "d1-06", day: 1, start: "10:35", end: "11:15",
      title: "Design Systems for a Billion Screens", track: "Product & Design", room: "Studio A", type: "Talk",
      speakerIds: [sid("nusrat-jahan")],
      description: "A practical tour of the decisions behind Bazaar OS's component library: how a four-person design team serves 14,000 shops, what they deleted, and why the contrast checker is in CI."
    },
    {
      id: "d1-07", day: 1, start: "10:35", end: "11:15",
      title: "Scaling Payments Beyond the Metro", track: "Build & Scale", room: "Studio B", type: "Talk",
      speakerIds: [sid("mahir-ahmed")],
      description: "What changes when your customer is a shop in Kurigram with one bar of signal? Mahir shares the growth loops, agent networks and fallback flows that took Dhaka Foundry beyond Dhaka."
    },
    {
      id: "d1-08", day: 1, start: "11:25", end: "12:05",
      title: "Small Models, Big Wins", track: "AI & Data", room: "Grand Hall", type: "Talk",
      speakerIds: [sid("elif-yilmaz")],
      description: "Elif makes the case for distilled, fine-tuned models on local hardware: lower latency, predictable cost, and a much easier conversation with your legal team. Includes the benchmarks that convinced her."
    },
    {
      id: "d1-09", day: 1, start: "11:25", end: "12:05",
      title: "The Craft of Product Storytelling", track: "Product & Design", room: "Studio A", type: "Workshop",
      speakerIds: [sid("farah-chowdhury")],
      description: "Bring a feature you are struggling to explain. Farah runs a hands-on session on narrative structure, demo craft and the one-sentence test. Limited to 40 seats."
    },
    {
      id: "d1-10", day: 1, start: "11:25", end: "12:05",
      title: "Postgres at 40 Million Rows", track: "Build & Scale", room: "Studio B", type: "Talk",
      speakerIds: [sid("imran-sheikh")],
      description: "No new database required. Imran covers partitioning, index design, connection pooling and the query that brought down Padma's logistics platform for eleven minutes in 2025."
    },
    {
      id: "d1-11", day: 1, start: "12:05", end: "13:15",
      title: "Lunch & networking", track: "", room: "Sky Lounge", type: "Break",
      speakerIds: [],
      description: "Lunch is served on the Sky Lounge terrace. Hosted tables by track — look for the coloured flags."
    },
    {
      id: "d1-12", day: 1, start: "13:15", end: "13:55",
      title: "Building Trust in AI Products", track: "AI & Data", room: "Grand Hall", type: "Panel",
      speakerIds: [sid("sadia-islam"), sid("ayesha-rahman"), sid("priya-menon")],
      description: "Three perspectives on the same question: what earns a user's trust when the product is probabilistic? Consent, failure modes, disclosure and the commercial cost of getting it wrong."
    },
    {
      id: "d1-13", day: 1, start: "13:15", end: "13:55",
      title: "From Figma to Production in a Day", track: "Product & Design", room: "Studio A", type: "Workshop",
      speakerIds: [sid("zainab-ali")],
      description: "A live build of a real component, from variables to a tested, accessible React implementation. Bring a laptop; the repo is shared at the start."
    },
    {
      id: "d1-14", day: 1, start: "13:15", end: "13:55",
      title: "Hiring Your First 20 Engineers", track: "Build & Scale", room: "Studio B", type: "Talk",
      speakerIds: [sid("tanvir-hossain")],
      description: "Tanvir shares Bazaar OS's hiring scorecard, the take-home they stopped using, and how they cut time-to-offer from 38 days to 11 without lowering the bar."
    },
    {
      id: "d1-15", day: 1, start: "14:05", end: "14:45",
      title: "Multimodal Products in the Wild", track: "AI & Data", room: "Grand Hall", type: "Talk",
      speakerIds: [sid("elif-yilmaz")],
      description: "Screenshots, voice notes, prescriptions, soil photos. Elif demonstrates four multimodal workflows that shipped, the failure cases nobody demos, and how to instrument them."
    },
    {
      id: "d1-16", day: 1, start: "14:05", end: "14:45",
      title: "Observability for Teams of Ten", track: "Build & Scale", room: "Studio B", type: "Talk",
      speakerIds: [sid("imran-sheikh"), sid("rafiul-karim")],
      description: "You do not need a platform team to know what is broken. Two engineers compare their stacks, their alert budgets and the dashboards they actually look at on a Sunday."
    },
    {
      id: "d1-17", day: 1, start: "14:55", end: "15:25",
      title: "The Five-Minute Demo: Six Startups, One Stage", track: "Build & Scale", room: "Grand Hall", type: "Panel",
      speakerIds: [sid("mahir-ahmed"), sid("tanvir-hossain")],
      description: "Six early-stage teams get five minutes and one rule: demo the product, not the deck. A panel of operators gives feedback on the spot."
    },
    {
      id: "d1-18", day: 1, start: "15:40", end: "16:20",
      title: "Accessibility Is a Growth Strategy", track: "Product & Design", room: "Studio A", type: "Talk",
      speakerIds: [sid("nusrat-jahan")],
      description: "Nusrat shows how keyboard support, Bangla screen-reader labels and larger tap targets moved retention for Bazaar OS — and why the business case came after the ethics, not instead of it."
    },
    {
      id: "d1-19", day: 1, start: "15:40", end: "16:20",
      title: "Evaluation-Driven AI Development", track: "AI & Data", room: "Grand Hall", type: "Workshop",
      speakerIds: [sid("rafiul-karim"), sid("elif-yilmaz")],
      description: "Build a small eval set on paper, then wire it into a scoring loop. A practical session for teams who are shipping prompts without a way to know if the last change helped."
    },
    {
      id: "d1-20", day: 1, start: "16:30", end: "17:10",
      title: "Closing Keynote: What We Owe the Next Builder", track: "AI & Data", room: "Grand Hall", type: "Keynote",
      speakerIds: [sid("priya-menon")],
      description: "Priya closes day one with a provocation: the next decade of South Asian technology will be shaped less by capital than by the quality of the first ten engineers in each company."
    },
    {
      id: "d1-21", day: 1, start: "17:10", end: "18:30",
      title: "Rooftop mixer, hosted by Monsoon Ventures", track: "", room: "Sky Lounge", type: "Break",
      speakerIds: [],
      description: "Live set, chaat and a proper sunset over Agargaon. Your badge is your entry; the rooftop is two floors up."
    },

    /* ------------------------------- DAY TWO ------------------------------ */
    {
      id: "d2-01", day: 2, start: "09:00", end: "09:30",
      title: "Coffee & day-two kickoff", track: "", room: "North Foyer", type: "Break",
      speakerIds: [],
      description: "Doors open with breakfast. The quiet room and nursing room are open all day on level 2."
    },
    {
      id: "d2-02", day: 2, start: "09:30", end: "10:10",
      title: "The Interface After the App", track: "Product & Design", room: "Grand Hall", type: "Keynote",
      speakerIds: [sid("nusrat-jahan")],
      description: "If software is moving into conversation, cameras and ambient surfaces, what happens to the screen? Nusrat sketches a design practice that survives the next platform shift."
    },
    {
      id: "d2-03", day: 2, start: "10:20", end: "11:00",
      title: "Retrieval, Reranked", track: "AI & Data", room: "Grand Hall", type: "Talk",
      speakerIds: [sid("elif-yilmaz"), sid("rafiul-karim")],
      description: "A tour of the retrieval stack behind a working support assistant: chunking, hybrid search, rerankers, and the two weeks they wasted on embeddings before checking the source PDFs."
    },
    {
      id: "d2-04", day: 2, start: "10:20", end: "11:00",
      title: "Zero to Series A in Dhaka", track: "Build & Scale", room: "Studio B", type: "Panel",
      speakerIds: [sid("tanvir-hossain"), sid("priya-menon"), sid("mahir-ahmed")],
      description: "What the money actually looks like at each stage, what diligence really checks, and the metrics that travel across borders. Bring your questions; the room usually has better ones."
    },
    {
      id: "d2-05", day: 2, start: "10:20", end: "11:00",
      title: "Designing With, Not For", track: "Product & Design", room: "Studio A", type: "Workshop",
      speakerIds: [sid("farah-chowdhury"), sid("zainab-ali")],
      description: "A field-research simulation in pairs: write a discussion guide, run a 12-minute interview, then turn one quote into a testable interface decision."
    },
    {
      id: "d2-06", day: 2, start: "11:10", end: "11:50",
      title: "Edge Cases at the Edge", track: "Build & Scale", room: "Studio B", type: "Talk",
      speakerIds: [sid("imran-sheikh")],
      description: "Offline-first sync, conflict resolution and the cost of assuming connectivity. Imran shares the patterns Padma uses across 240 field offices with intermittent networks."
    },
    {
      id: "d2-07", day: 2, start: "11:10", end: "11:50",
      title: "Voice Interfaces in Bangla", track: "AI & Data", room: "Grand Hall", type: "Talk",
      speakerIds: [sid("elif-yilmaz")],
      description: "What it takes to make a voice product understand dialect, code-switching and a noisy bus. A demo-heavy session with real failure logs and a realistic accuracy bar."
    },
    {
      id: "d2-08", day: 2, start: "11:10", end: "11:50",
      title: "Portfolio Reviews, Live", track: "Product & Design", room: "Studio A", type: "Workshop",
      speakerIds: [sid("zainab-ali")],
      description: "Six portfolios, reviewed kindly and specifically in front of the room. Submit yours at the desk by 9:30; listeners welcome."
    },
    {
      id: "d2-09", day: 2, start: "11:50", end: "13:00",
      title: "Lunch & track meetups", track: "", room: "Sky Lounge", type: "Break",
      speakerIds: [],
      description: "Grab lunch, then find the table for your track. The AI meetup is on the terrace, product by the north windows, build at the long table."
    },
    {
      id: "d2-10", day: 2, start: "13:00", end: "13:40",
      title: "Founder Fireside: Profit Over Hype", track: "Build & Scale", room: "Grand Hall", type: "Panel",
      speakerIds: [sid("tanvir-hossain"), sid("priya-menon")],
      description: "A candid conversation about burn, pricing discipline and the deals that look good in a press release but terrible in a board deck."
    },
    {
      id: "d2-11", day: 2, start: "13:00", end: "13:40",
      title: "GPU Poor, Product Rich", track: "AI & Data", room: "Studio B", type: "Talk",
      speakerIds: [sid("rafiul-karim")],
      description: "How a team without a dedicated GPU cluster shipped three AI features in a quarter. Caching, routing, smaller models and the one place they decided to pay for scale."
    },
    {
      id: "d2-12", day: 2, start: "13:00", end: "13:40",
      title: "The Design Ops Playbook", track: "Product & Design", room: "Studio A", type: "Talk",
      speakerIds: [sid("nusrat-jahan")],
      description: "Critique rituals, token governance, contribution rules and the spreadsheet that keeps a 40-person product org aligned. Templates shared at the end."
    },
    {
      id: "d2-13", day: 2, start: "13:50", end: "14:30",
      title: "Robotics for the Last Mile", track: "Build & Scale", room: "Studio B", type: "Talk",
      speakerIds: [sid("arif-mahmud")],
      description: "Arif brings a robot and the receipts: unit cost, repair rate, and what eight months of piloting in Mirpur taught his team about pavements, rain and security guards."
    },
    {
      id: "d2-14", day: 2, start: "13:50", end: "14:30",
      title: "Personalisation Without Creep", track: "AI & Data", room: "Grand Hall", type: "Talk",
      speakerIds: [sid("sadia-islam")],
      description: "Sadia explains how Sheba Learning recommends the next lesson without profiling children: cohort signals, opt-outs that actually work, and the line they will not cross."
    },
    {
      id: "d2-15", day: 2, start: "13:50", end: "14:30",
      title: "Motion That Means Something", track: "Product & Design", room: "Studio A", type: "Workshop",
      speakerIds: [sid("zainab-ali")],
      description: "Animation as information, not decoration. Build three micro-interactions in code and learn when to leave the transition out entirely."
    },
    {
      id: "d2-16", day: 2, start: "14:40", end: "15:20",
      title: "Open Source, Local Impact", track: "Build & Scale", room: "Studio B", type: "Panel",
      speakerIds: [sid("imran-sheikh"), sid("arif-mahmud"), sid("mahir-ahmed")],
      description: "Maintainers and founders on why local open source is underfunded, what companies owe the libraries they depend on, and how to start a project that outlives your team."
    },
    {
      id: "d2-17", day: 2, start: "15:30", end: "16:15",
      title: "Closing Keynote: Build for the Country You Have", track: "AI & Data", room: "Grand Hall", type: "Keynote",
      speakerIds: [sid("ayesha-rahman")],
      description: "Ayesha closes Nexus 2026 with a practical optimism: stop waiting for the perfect market, infrastructure or talent pool. Build for the constraints you have, and make the constraints a feature."
    },
    {
      id: "d2-18", day: 2, start: "16:15", end: "17:30",
      title: "Closing party & awards", track: "", room: "Sky Lounge", type: "Break",
      speakerIds: [],
      description: "Music, biryani and the first-ever Nexus Builder Awards. Stay for the last light over Dhaka."
    }
  ];

  sessions.forEach(function (session) {
    session.speakerIds = session.speakerIds.filter(function (id) { return !!speakersById[id]; });
  });

  speakers.forEach(function (speaker) {
    speaker.sessions = sessions
      .filter(function (session) { return session.speakerIds.indexOf(speaker.id) !== -1; })
      .map(function (session) { return session.id; });
    speaker.sessionCount = speaker.sessions.length;
  });

  const tickets = [
    {
      id: "early-bird",
      code: "EB",
      name: "Early Bird",
      tagline: "The first 500 believers. Then the price moves.",
      price: 4800,
      earlyBirdPrice: 3800,
      earlyBirdEnds: "2026-11-30T23:59:59+06:00",
      seats: 500,
      seatsLeft: 38,
      groupSize: 1,
      featured: false,
      perks: [
        "All keynotes, talks and panels",
        "Both days + lunch and unlimited chai",
        "Digital pass and My Agenda access",
        "Session recordings for 30 days",
        "Nexus sticker pack"
      ],
      note: "Same access as Regular, for people who book early."
    },
    {
      id: "regular",
      code: "RG",
      name: "Regular Pass",
      tagline: "The full summit, without the front-row premium.",
      price: 6500,
      earlyBirdPrice: 5400,
      earlyBirdEnds: "2026-11-30T23:59:59+06:00",
      seats: 900,
      seatsLeft: 486,
      groupSize: 1,
      featured: false,
      perks: [
        "Everything in Early Bird",
        "Workshop priority booking",
        "Networking mixer entry",
        "Nexus tote and programme guide",
        "30-day session recordings"
      ],
      note: "Most attendees choose this one."
    },
    {
      id: "vip",
      code: "VIP",
      name: "VIP Pass",
      tagline: "Front row, speaker dinner, and a quieter room.",
      price: 15000,
      earlyBirdPrice: 12500,
      earlyBirdEnds: "2026-11-30T23:59:59+06:00",
      seats: 200,
      seatsLeft: 41,
      groupSize: 1,
      featured: true,
      perks: [
        "Reserved front-row seating",
        "Speaker dinner invitation",
        "VIP lounge with concierge",
        "Fast-track badge pickup",
        "All recordings and slide decks",
        "Signed book from the keynote"
      ],
      note: "Includes the speaker dinner on 18 December."
    },
    {
      id: "student",
      code: "ST",
      name: "Student Pass",
      tagline: "Full access at half the price. Bring your ID.",
      price: 2500,
      earlyBirdPrice: 1900,
      earlyBirdEnds: "2026-11-30T23:59:59+06:00",
      seats: 300,
      seatsLeft: 112,
      groupSize: 1,
      featured: false,
      perks: [
        "Both days of keynotes and talks",
        "Lunch, chai and snacks",
        "Student networking hour",
        "Digital pass and My Agenda",
        "Career corner access"
      ],
      note: "Valid student ID required at check-in."
    },
    {
      id: "group",
      code: "G5",
      name: "Group of 5",
      tagline: "One invoice, five passes, a table with your name on it.",
      price: 28000,
      earlyBirdPrice: 24000,
      earlyBirdEnds: "2026-11-30T23:59:59+06:00",
      seats: 250,
      seatsLeft: 165,
      groupSize: 5,
      featured: false,
      perks: [
        "Five full-access passes",
        "Save ৳4,500 against Regular",
        "Reserved team table for five",
        "Team name on the partner wall",
        "One invoice and one contact",
        "Priority workshop slots"
      ],
      note: "Five attendees per bundle. Add one attendee form per person."
    }
  ];

  const sponsors = [
    { name: "Taka Cloud", tier: "Platinum", line: "Payments infrastructure" },
    { name: "Meghna AI", tier: "Platinum", line: "Language intelligence" },
    { name: "Bazaar OS", tier: "Gold", line: "Retail operating system" },
    { name: "Padma Systems", tier: "Gold", line: "Logistics platform" },
    { name: "Kagoj", tier: "Gold", line: "Reading, reimagined" },
    { name: "ByteBond", tier: "Gold", line: "Applied AI studio" },
    { name: "Rickshaw Robotics", tier: "Silver", line: "Last-mile hardware" },
    { name: "Sheba Learning", tier: "Silver", line: "Learning at scale" },
    { name: "Dhaka Foundry", tier: "Silver", line: "Product studio" },
    { name: "Monsoon Ventures", tier: "Silver", line: "Early-stage capital" },
    { name: "Lighthouse Health", tier: "Silver", line: "Care coordination" },
    { name: "Chittagong Studio", tier: "Silver", line: "Brand and film" }
  ];

  const gallery = [
    {
      image: scene("1505373877841-8d25f7d46678", 1200, 900),
      alt: "A speaker on the main stage at last year's summit with a large presentation screen behind them",
      caption: "Opening keynote, 2025",
      meta: "Grand Hall · 2,300 seats"
    },
    {
      image: scene("1528605248644-14dd04022da1", 900, 900),
      alt: "Attendees talking over lunch at a long shared table",
      caption: "The hallway track",
      meta: "Where the real meetings happen"
    },
    {
      image: scene("1531482615713-2afd69097998", 900, 1100),
      alt: "Two people working on laptops together during a workshop session",
      caption: "Workshops in Studio A",
      meta: "40 seats, laptops open"
    },
    {
      image: scene("1517457373958-b7bdd4587205", 1200, 900),
      alt: "Crowd gathered under warm string lights at an evening networking event",
      caption: "Rooftop mixer, day one",
      meta: "Sky Lounge · 17:10"
    },
    {
      image: scene("1505236858219-8359eb29e329", 900, 1100),
      alt: "Confetti falling over a cheering audience at the closing party",
      caption: "Closing party",
      meta: "Nexus 2025"
    },
    {
      image: scene("1531058020387-3be344556be6", 1200, 800),
      alt: "A full auditorium listening to a talk from the back of the room",
      caption: "A full house",
      meta: "Day two, 2025"
    }
  ];

  const testimonials = [
    {
      quote: "I came for the AI track and left with two hires and a design partner. Nexus is the only event in Dhaka where the room is actually building things.",
      name: "Rezaul Karim",
      role: "Engineering Manager, Sheba Learning",
      avatar: portrait("1552058544-f2b08422138a", 200, 200),
      avatarAlt: "Portrait of Rezaul Karim"
    },
    {
      quote: "The workshops are small enough to ask a stupid question and specific enough that the answer is useful on Monday morning.",
      name: "Maliha Sultana",
      role: "Product Designer, Dhaka Foundry",
      avatar: portrait("1517841905240-472988babdf9", 200, 200),
      avatarAlt: "Portrait of Maliha Sultana"
    },
    {
      quote: "We got our first enterprise lead at the rooftop mixer. I have been back every year since.",
      name: "Fahim Abrar",
      role: "Co-founder, Lighthouse Health",
      avatar: portrait("1506794778202-cad84cf45f1d", 200, 200),
      avatarAlt: "Portrait of Fahim Abrar"
    },
    {
      quote: "Two days, three tracks, and not one panel that felt like a press release. It is the most honest conference I have attended in South Asia.",
      name: "Sharmeen Akter",
      role: "Data Scientist, Taka Cloud",
      avatar: portrait("1519345182560-3f2917c472ef", 200, 200),
      avatarAlt: "Portrait of Sharmeen Akter"
    }
  ];

  const hotels = event.venue.hotels;

  const faq = [
    {
      q: "How does ticket payment work?",
      a: "Choose your tickets, fill in one attendee form per pass, then send the total manually by bKash, Nagad, Rocket or bank transfer. Paste the transaction ID in the form and send the registration on WhatsApp. Our team verifies it by hand, usually within 24 hours."
    },
    {
      q: "Can I transfer my ticket to someone else?",
      a: "Yes. Transfers are free until 48 hours before the doors open. Message us on WhatsApp with your reference ID and the new attendee's name, email and phone number. After that window, bring the new attendee to the registration desk with your printed pass."
    },
    {
      q: "Are meals and refreshments included?",
      a: "Every pass includes lunch on both days, unlimited chai and coffee, and snacks at the afternoon break. Halal, vegetarian and vegan options are available — tell us your dietary preference in the attendee form."
    },
    {
      q: "Will the sessions be recorded?",
      a: "Keynotes and main-stage talks are recorded and shared with Early Bird, Regular, VIP and Group pass holders for 30 days after the event. Workshops are not recorded, by request of the facilitators."
    },
    {
      q: "What is the refund policy?",
      a: "Full refund until 30 days before the event, 50% until 7 days before, and no refunds in the final 7 days. You can always transfer your pass instead. Read the full policy on our refund and transfer page."
    },
    {
      q: "Is the venue accessible?",
      a: "Yes. BICC has step-free access from Gate 2, accessible toilets on every level, reserved seating and a quiet room on level 2. Tell us what you need in the attendee form or on WhatsApp and we will arrange it."
    },
    {
      q: "Can I attend just one day?",
      a: "Tickets cover both days, and we do not sell single-day passes. Many attendees come for one day and pass the second day to a colleague — transfers are free until 48 hours before the event."
    },
    {
      q: "Do you offer group or student discounts?",
      a: "The Group of 5 bundle saves ৳4,500 against five Regular passes. Students pay ৳2,500 (or ৳1,900 during early bird) with a valid student ID. For groups larger than 20, message us on WhatsApp for a custom invoice."
    }
  ];

  const contentSessions = sessions.filter(function (session) { return session.type !== "Break"; }).length;

  const stats = [
    { value: speakers.length, suffix: "", label: "Speakers", sub: "from 6 countries" },
    { value: contentSessions, suffix: "", label: "Sessions", sub: "across 3 tracks" },
    { value: 2400, suffix: "+", label: "Attendees", sub: "expected on site" },
    { value: tracks.length, suffix: "", label: "Tracks", sub: "AI, product, build" }
  ];

  return {
    event: event,
    tracks: tracks,
    speakers: speakers,
    sessions: sessions,
    tickets: tickets,
    sponsors: sponsors,
    gallery: gallery,
    testimonials: testimonials,
    hotels: hotels,
    faq: faq,
    stats: stats
  };
})();

window.DATA = DATA;
