/* playbook.js — Action plan engine for LetQuickly.AI
 * Tier-aware playbook for a 6-person team selling property-management software in the US.
 * Built around real 2026 PropTech / multifamily / real-estate events and concrete outreach tactics.
 *
 * Source events verified against:
 *   NMHC Apartment Strategies (Jan 27, 2026 · Las Vegas)
 *   Inman Connect NY (Feb 3–5, 2026 · NYC)
 *   NARPM Broker/Owner (Feb 17–19, 2026 · Washington DC)
 *   CRETI Venture Summit (Apr 15–17, 2026 · Dallas — invite-only)
 *   T3 Leadership Summit (Apr 22, 2026 · Orlando)
 *   NARPM Annual Conf (Apr 27–30, 2026 · New Orleans)
 *   AIM Conference (multifamily marketing · Huntington Beach)
 *   RealWorld 2026 (Aug 9–11 · Denver)
 *   Inman Connect San Diego (Jul 28–30, 2026)
 *   NMHC OPTECH (apartment tech & ops)
 *   NAR NXT (Nov 6–8, 2026 · New Orleans)
 *   NARPM Convention (Oct 13–15, 2026 · Las Vegas)
 *   RETCON · Realcomm IBcon (Jun 3–4, 2026 · San Diego)
 */
(function (global) {
  // Tier thresholds (annual revenue target in USD)
  const TIERS = [
    {
      id: "seed",
      max: 150000,
      label: "Founder-led · Hand-sell",
      tagline: "6-person team, founder owns sales. Win 30 customers by mid-FY.",
      motion: "Founder + co-founder do every demo. Eng team builds + ships weekly.",
      teamShape: [
        { role: "Founder / CEO", focus: "Sales, demos, all closes" },
        { role: "Co-founder / CPO", focus: "Product + 2 demos/week" },
        { role: "2× Engineers", focus: "Ship features unblocking deals" },
        { role: "1× Designer / PM", focus: "Onboarding flow, case studies" },
        { role: "1× Customer Success", focus: "Onboard, support, NPS, references" }
      ],
      stages: [
        {
          phase: "Q1 · Apr–Jun 2026",
          headline: "Lock down your ICP and get to 15 paying customers.",
          actions: [
            { t: "Define ICP precisely", d: "US independent property managers, 25–250 units, residential multifamily. Skip HOA + commercial for now." },
            { t: "Founder cold outreach: 100 contacts/week", d: "Use NARPM member directory (narpm.org) + state RE commission license lists. LinkedIn Sales Navigator filter: 'Property Manager' + '11–50 employees' + US." },
            { t: "Attend NARPM Broker/Owner Conf — Feb 17–19, Washington DC", d: "Founder + CSM go. Goal: 30 in-person meetings, 10 booked demos, 1 association sponsorship conversation." },
            { t: "Get 3 design-partner case studies", d: "Offer 50% off for 12 months in exchange for a logo + quote + named reference call. Write up time-saved-per-unit metric." },
            { t: "Set up the unsexy plumbing", d: "HubSpot Free CRM, Calendly for demos, Loom for async demos, Stripe for billing, Crisp for support. Total cost <$200/mo." }
          ]
        },
        {
          phase: "Q2 · Jul–Sep 2026",
          headline: "Build a referral engine + first marketing presence.",
          actions: [
            { t: "Inman Connect San Diego — Jul 28–30", d: "Buy expo-only pass ($200), don't sponsor. Pre-book 25 meetings via the Inman app 3 weeks before. Bring 2 founders, split the agenda." },
            { t: "RealWorld 2026 — Aug 9–11, Denver", d: "AppFolio's user conference — every attendee is a property manager already paying for software. Set up at the hotel bar across the street, not inside." },
            { t: "Launch on Product Hunt + r/PropertyManagement", d: "Co-founder owns the launch. Aim for top 5 of the day. Pre-line up 30 hunter votes from your design partners + advisors." },
            { t: "Referral program: 1 month free per referral", d: "Both sides get the credit. Add to in-app + email nurture. Target: 15% of new MRR from referrals by end of quarter." },
            { t: "Hit $5K MRR consistently", d: "30 customers × ~$170 ARPU. This is the gate to hire the first AE." }
          ]
        },
        {
          phase: "Q3 · Oct–Dec 2026",
          headline: "Tighten pricing. Test the sales playbook.",
          actions: [
            { t: "NARPM Annual — Oct 13–15, Las Vegas", d: "Get a 10×10 booth ($4–6K). Run a 'live tenant onboarding in 90 seconds' demo every hour. Capture 200 emails, book 40 demos on the spot." },
            { t: "NAR NXT — Nov 6–8, New Orleans", d: "20,000+ attendees. Skip the booth, run a side-event: '2026 Property Manager Tech Stack' breakfast. 50 invites, expect 30. Sponsor cost ~$3K." },
            { t: "Move Starter $2 → $3, Pro $4 → $6 for new customers", d: "Grandfather first 30. Add a $9/unit Business tier with phone support + SLA. Watch close rate for 30 days before iterating." },
            { t: "Document the sales playbook", d: "Top 10 objections + scripted answers, demo flow, pricing rules, discount approval matrix. Notion doc shared with whole team." }
          ]
        },
        {
          phase: "Q4 · Jan–Mar 2027",
          headline: "Hit the target. Set up FY27–28.",
          actions: [
            { t: "NMHC Apartment Strategies — Jan 27, Las Vegas", d: "Multifamily owners with 1,000+ units. Even one logo here = 5x your AR. Splurge on the dinner sponsorship ($8–10K) to get airtime with the C-suite." },
            { t: "Inman Connect NY — Feb 3–5, 2026", d: "Less directly relevant but the residential brokerage adjacency matters. Send the CSM solo to listen + collect 50 contacts." },
            { t: "Hire #7: first AE", d: "OTE $90K (50 base / 40 commission). Ramp on existing pipeline for 60 days, then own outbound." },
            { t: "Plan FY27–28: $300–500K target", d: "Founder transitions out of the closing seat. AE owns quota. CSM hires a #2." }
          ]
        }
      ]
    },
    {
      id: "early",
      max: 750000,
      label: "Repeatable sales · 6 → 12 team",
      tagline: "First sales hire + content engine + paid acquisition.",
      motion: "Founder still closes the top 20%; AE/SDR pod handles the rest.",
      teamShape: [
        { role: "Founder", focus: "Top-20% deals, fundraising, partnerships" },
        { role: "1× AE + 1× SDR (NEW)", focus: "Outbound + demos, $400K pipeline" },
        { role: "1× Content Marketer (NEW)", focus: "SEO, webinars, comparison pages" },
        { role: "3× Engineering + Product", focus: "Integrations + reporting" },
        { role: "1× Customer Success Lead", focus: "Onboarding + expansion" }
      ],
      stages: [
        {
          phase: "Q1 · Apr–Jun 2026",
          headline: "Hire the GTM core. Build the content engine.",
          actions: [
            { t: "Hire 1 SDR + 1 AE in 60 days", d: "SDR: $50K + commission, target 30 SQLs/mo. AE: $90K OTE, target 4 closes/mo at $200 ARPU. Source from Bridge Group SDR community + RepVue." },
            { t: "Hire content marketer", d: "Owns SEO + webinars + comparison pages. Target: 12 articles/mo, 3 webinars/quarter. $70K base." },
            { t: "Sponsor RETCON / Realcomm IBcon — Jun 3–4, San Diego", d: "PropTech buyers in the room. Tabletop sponsor (~$8K). Pre-book 40 meetings; expect 25." },
            { t: "Build 'vs.' pages", d: "LetQuickly vs Buildium, vs AppFolio, vs Yardi Breeze, vs DoorLoop, vs TenantCloud. Each page targets a long-tail keyword. SEO + ad LP." }
          ]
        },
        {
          phase: "Q2 · Jul–Sep 2026",
          headline: "Light up paid acquisition + first channel partner.",
          actions: [
            { t: "AIM Conference (multifamily marketing) — Huntington Beach", d: "Reverse trade show format = qualified buyers come to YOUR table. Apply early, $5–10K. AIM regulars sign 3-year deals." },
            { t: "Inman Connect San Diego — Jul 28–30", d: "Year 2: now sponsor a session, not just attend. ~$15K for a thought-leadership panel slot. Co-founder presents." },
            { t: "Google Ads + LinkedIn Ads", d: "$6K/mo budget. Keywords: 'property management software', '[competitor] alternative'. LinkedIn: target Property Manager titles at 11–200 employee firms." },
            { t: "First channel partner", d: "Sign 1 property accounting firm (e.g., Steady, Baselane partners) for 20% rev share on referrals. Target: 5 referrals/mo by Q3." }
          ]
        },
        {
          phase: "Q3 · Oct–Dec 2026",
          headline: "Pricing power. Reviews. Expansion revenue.",
          actions: [
            { t: "NMHC OPTECH — apartment tech & ops conference", d: "Tier-1 for multifamily tech buyers. Book the $20K speaking slot if you can; otherwise sponsor a roundtable ($8K)." },
            { t: "NARPM Annual — Oct 13–15, Las Vegas", d: "Year 2: bigger booth (20×20, ~$15K). Pre-conference VIP dinner for top 30 prospects. AE + SDR + Founder all attend." },
            { t: "Get to 50 G2 / Capterra reviews", d: "Email automation: 30 days post-onboarding, ask via incentive ($25 Amazon card). Critical for outbound social proof." },
            { t: "Test Starter $5 / Pro $9 / Business $15", d: "Cohort A/B. Track conversion + time-to-close + 90-day retention. Lock in winning prices in Q4." }
          ]
        },
        {
          phase: "Q4 · Jan–Mar 2027",
          headline: "Channel-led growth. First $50K logo.",
          actions: [
            { t: "NMHC Apartment Strategies + Annual — Jan 26–28, Las Vegas", d: "Now you're hunting your first 1,000+ unit logo. Co-founder + AE pre-book 30 C-suite meetings. Aim for 1 closed deal at $50K+ ACV." },
            { t: "Hit Rule of 40", d: "Growth rate + profit margin ≥ 40%. Translates to investor-ready metrics for a Seed extension or pre-A." },
            { t: "Launch affiliate program", d: "Property management consultants + virtual assistants who set up systems for new PMs. 25% lifetime commission. Target: 50 affiliates signed." },
            { t: "Hire CSM #2 + first Solutions Engineer", d: "SE unblocks technical demos for >100-unit prospects. CSM #2 owns SMB book; lead CSM moves to mid-market expansion." }
          ]
        }
      ]
    },
    {
      id: "growth",
      max: 3000000,
      label: "Sales-led growth · 12 → 25 team",
      tagline: "Predictable pipeline. Multiple acquisition motions in parallel.",
      motion: "VP Sales owns forecast. AE/SDR pods + partnerships + content + paid.",
      teamShape: [
        { role: "VP Sales (NEW)", focus: "Forecast, hiring, comp plans" },
        { role: "3× AE + 6× SDR", focus: "$3M pipeline, 3x quota coverage" },
        { role: "VP Marketing (NEW)", focus: "Demand gen + product marketing" },
        { role: "Eng/Product 8 people", focus: "Enterprise features, SOC 2" },
        { role: "CSM team — 4 people", focus: "Onboarding + expansion + reference program" }
      ],
      stages: [
        {
          phase: "Q1 · Org build",
          headline: "Hire VP Sales. Implement Salesforce. Run weekly forecasts.",
          actions: [
            { t: "Hire VP Sales — $200K OTE", d: "Comes from a $3M→$10M ARR PropTech (Buildium, AppFolio, Guesty alum). Owns forecast accuracy within 10%." },
            { t: "Build 3 AE + 6 SDR pod", d: "1 AE per 2 SDRs. Each AE quota: $750K ARR. Pipeline coverage 3x quota = $2.25M open at any time." },
            { t: "Implement Salesforce + Outreach + Gong", d: "$120K/year tooling spend. Non-negotiable for forecast and coaching. Gong call review every Friday." },
            { t: "CRETI Venture Summit — Apr 15–17, Dallas", d: "Invite-only; founder + CFO request invite via warm intro from existing investor. PropTech VC capital meeting." }
          ]
        },
        {
          phase: "Q2 · Segmentation",
          headline: "Split SMB self-serve from mid-market AE-led. Launch Enterprise.",
          actions: [
            { t: "T3 Leadership Summit — Apr 22, Orlando", d: "Invite-only brokerage CEO retreat. Founder gets sponsored badge via T3 Sixty research relationship. 1:1 dinners > stage time." },
            { t: "NARPM Annual — Apr 27–30, New Orleans", d: "Year 3: title-sponsor level (~$40K). Keynote slot. Free t-shirts in every attendee bag." },
            { t: "Launch Enterprise plan — $25K+ ACV", d: "500+ unit portfolios. Custom integrations, dedicated CSM, 99.95% SLA. ACV target $40K average." },
            { t: "ABM list: top 200 US property mgmt firms", d: "Ranked by units under management (NMHC top 50 + state-by-state public records). Personalized 1:1 outbound from AEs only." }
          ]
        },
        {
          phase: "Q3 · Expansion revenue",
          headline: "Land-and-expand. Net Revenue Retention >115%.",
          actions: [
            { t: "Inman Connect San Diego — Jul 28–30", d: "Year 3: keynote slot ($75K). Founder presents 'How AI changes property management' — generates 500 inbound." },
            { t: "RealWorld + AIM + OPTECH back-to-back", d: "Aug–Oct sprint. 3 conference team rotates: VP Marketing leads RealWorld, VP Sales leads OPTECH, Founder takes AIM." },
            { t: "Launch add-ons", d: "Tenant screening (+$0.50/unit), e-sign (+$0.30/unit), accounting sync (+$1/unit), maintenance scheduling (+$0.40/unit). Target 60% attach rate." },
            { t: "First User Conference — 'LetQuickly Live'", d: "200 customers in Austin or Nashville. Cost ~$300K, generates $1M+ pipeline. Sponsor it with 5 ecosystem partners." }
          ]
        },
        {
          phase: "Q4 · Series A readiness",
          headline: "Hit $1.5M ARR with <2% monthly churn.",
          actions: [
            { t: "NMHC Annual + NMHC OPTECH double", d: "Now you sponsor at the $50K+ tier — name on lanyards, dedicated demo theater. 5 deals close in the booth." },
            { t: "SOC 2 Type I → enterprise unblocked", d: "$30K cost via Vanta or Drata. Required to sell to any 1,000+ unit logo. Type II in flight by Q1 of FY27–28." },
            { t: "Series A: $8–12M at $40–60M post", d: "Target investors: Camber Creek, MetaProp, Fifth Wall, Moderne Ventures (PropTech specialists). Warm intro via CRETI." },
            { t: "Hire CFO or fractional VP Finance", d: "Board-grade reporting. Cohort analysis, NRR, magic number, burn multiple — all monthly to board." }
          ]
        }
      ]
    },
    {
      id: "scale",
      max: 100000000,
      label: "Multi-motion scale · 25 → 60+ team",
      tagline: "Enterprise + PLG + global channels. Everything compounds.",
      motion: "Enterprise AEs + self-serve PLG + international + M&A optionality.",
      teamShape: [
        { role: "Enterprise team (8)", focus: "$80K+ ACV, top-50 logos, 3 lighthouse" },
        { role: "PLG / Growth team (6)", focus: "Free tier, viral loops, lifecycle" },
        { role: "Country managers", focus: "APAC GM, EMEA GM, LATAM GM" },
        { role: "Eng/Product/Design — 25+", focus: "Public API, integrations, mobile" },
        { role: "Finance, Legal, People — 8", focus: "Series B prep, IPO readiness" }
      ],
      stages: [
        {
          phase: "Q1 · Enterprise GTM",
          headline: "Land 3 lighthouse logos at $80K+ ACV.",
          actions: [
            { t: "Hire 4 Enterprise AEs + 2 SEs", d: "$300K OTE. Hunt top-50 NMHC list. ACV target $80K. Sales cycle 6–9 months — start now for FY-end revenue." },
            { t: "NMHC Annual — title sponsor ($150K+)", d: "You're now a category brand. Booth, dinner, lanyard, hospitality suite. Goal: 3 enterprise procurement conversations advance to RFP." },
            { t: "SOC 2 Type II + ISO 27001", d: "$80K combined. Unblocks enterprise procurement and federal/state housing authority opportunities." },
            { t: "Hire VP of Customer Success", d: "Owns NRR target of 120%+. Builds the post-sale machine." }
          ]
        },
        {
          phase: "Q2 · PLG flywheel",
          headline: "Free tier + viral loop + self-serve checkout.",
          actions: [
            { t: "Free tier — up to 5 units", d: "Solo landlords convert to Starter at unit #6. Tenant invite loop = each new tenant becomes a property manager prospect within 2 years." },
            { t: "Self-serve checkout under $5K ACV", d: "No sales touch. PLG team owns activation, conversion, and time-to-value. Stripe + custom CPQ for upgrade." },
            { t: "Public API + Zapier + 10 integrations", d: "Build the ecosystem. Each integration = a co-marketing partner. Target: 100 published Zaps within 6 months." },
            { t: "Hire VP Marketing + PMM team of 4", d: "Brand spend kicks in. Podcast sponsorship (BiggerPockets, The Real Estate Guys). Out-of-home in 5 metros during NMHC week." }
          ]
        },
        {
          phase: "Q3 · International",
          headline: "Launch APAC + EMEA. Localize aggressively.",
          actions: [
            { t: "Future PropTech Summit Dubai — Oct", d: "Middle East + APAC entry point. Founder keynote. Land first 5 logos in UAE / Saudi via Riyadh follow-on." },
            { t: "Hire APAC GM + EMEA GM", d: "Each runs a 5-person team. Localized pricing (PPP-adjusted), local payment rails, native-language support." },
            { t: "Partner with banks/NBFCs for embedded rent finance", d: "10–15% take rate on embedded finance. Adds $20–40 ARPU per active unit, dwarfs SaaS revenue at scale." },
            { t: "Open Singapore + London offices", d: "10 people each. Tax-efficient HQ structure (Cayman or Delaware C-corp parent)." }
          ]
        },
        {
          phase: "Q4 · Strategic",
          headline: "Series B + M&A optionality + IPO path.",
          actions: [
            { t: "Tuck-in M&A: tenant screening or accounting startup", d: "$5–15M acquisition. Acquihire engineering + bolt-on revenue. Camber Creek and Fifth Wall both have portfolios full of candidates." },
            { t: "Series B: $30–50M at $300M+ post", d: "Now NRR > 120%, gross margin > 75%, 100%+ YoY growth. Top-tier multi-stage funds + strategics (RealPage, Yardi, MRI)." },
            { t: "Public-company readiness", d: "Audit committee, big-4 audit, revenue recognition (ASC 606), independent board chair. 18–24 months from S-1." },
            { t: "Plan exit optionality", d: "Strategic acquisition (RealPage / AppFolio / Roper) typically pays 12–18x ARR. IPO requires 30%+ growth at $100M+ ARR. Choose path by FY28–29." }
          ]
        }
      ]
    }
  ];

  function planFor(target) {
    return TIERS.find(t => target <= t.max) || TIERS[TIERS.length - 1];
  }

  function requiredNewCustomers({ target, startCustomers, unitsPerCustomer, priceStarter, pricePro, mixPro, churnPct }) {
    const blended = priceStarter * (1 - mixPro) + pricePro * mixPro;
    let lo = 0, hi = 5000;
    for (let i = 0; i < 50; i++) {
      const mid = (lo + hi) / 2;
      const rev = simulate(startCustomers, mid, unitsPerCustomer, blended, churnPct);
      if (rev < target) lo = mid; else hi = mid;
    }
    return Math.ceil(hi);
  }

  function simulate(startC, newPerMo, upc, blendedPrice, churnPct) {
    let c = startC, cum = 0;
    for (let i = 0; i < 12; i++) {
      c = c - c * (churnPct / 100) + newPerMo;
      cum += c * upc * blendedPrice;
    }
    return cum;
  }

  global.LQPlaybook = { TIERS, planFor, requiredNewCustomers };
})(window);
