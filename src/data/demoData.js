export const DEMO_ORG = {
  name: "Wood River Health",
  type: "FQHC",
  state: "Rhode Island",
  counties: "Washington County",
  population: "30,000",
  facilities: "3",
  serviceAreas: "Primary Care, Behavioral Health, Dental, WIC",
  challenges: "Workforce shortages, behavioral health demand surge, aging infrastructure, telehealth gaps",
  priorities: "Rural Health Transformation funding alignment, workforce pipeline, digital modernization"
};

export const DEMO_LANDSCAPE = {
  summary: "Washington County, Rhode Island presents a high-need rural health environment with primary care provider density 39% below state average, elevated behavioral health burden, and growing chronic disease prevalence among an aging population.",
  keyFindings: [
    "Primary care provider density 68.2 per 100k vs. state average 112.4 — HRSA HPSA Data 2023",
    "Preventable hospitalization rate 48.2 per 100k vs. state average 42.1 — AHRQ PQI 2022",
    "18.4% of rural households lack broadband access, limiting telehealth reach — FCC 2023"
  ],
  healthIndicators: [
    { metric: "Uninsured Rate", value: 6.2, state_avg: 4.8, unit: "%", source: "ACS 2022", direction: "worse" },
    { metric: "Adult Obesity", value: 29.1, state_avg: 27.4, unit: "%", source: "CHR 2023", direction: "worse" },
    { metric: "Mental Health Poor Days", value: 4.8, state_avg: 4.2, unit: "days/mo", source: "BRFSS 2023", direction: "worse" },
    { metric: "Preventable Hospitalizations", value: 48.2, state_avg: 42.1, unit: "per 100k", source: "AHRQ 2022", direction: "worse" },
    { metric: "Primary Care Access", value: 71, state_avg: 84, unit: "%", source: "HRSA UDS 2022", direction: "worse" }
  ]
};

export const DEMO_GAPS = [
  {
    domain: "Primary Care Access",
    severity: 78,
    currentState: "68.2 primary care providers per 100k vs. state average 112.4",
    evidence: "HRSA designates portions of Washington County as HPSAs. Patients face 3-6 week wait times.",
    impact: "Preventable ED visits 14.5% above state average.",
    source: "HRSA HPSA Data 2023",
    dataStatus: "VERIFIED"
  },
  {
    domain: "Behavioral Health",
    severity: 85,
    currentState: "22.1 behavioral health providers per 100k vs. need benchmark of 50+",
    evidence: "Mental health poor days 4.8/month vs. 4.2 state average. Opioid ED visits up 31% 2019-2022.",
    impact: "Unmet behavioral health need drives ER utilization and reduces workforce productivity.",
    source: "BRFSS / County Health Rankings 2023",
    dataStatus: "VERIFIED"
  },
  {
    domain: "Preventive Care",
    severity: 62,
    currentState: "Preventive screening rates lag state averages across key measures",
    evidence: "Preventable hospitalization rate 48.2 per 100k. Diabetes prevalence 11.2% vs. 9.8% state.",
    impact: "Higher downstream acute care costs. Chronic disease burden accelerating.",
    source: "AHRQ Prevention Quality Indicators 2022",
    dataStatus: "VERIFIED"
  },
  {
    domain: "Healthcare Workforce",
    severity: 80,
    currentState: "Vacancy rates for RNs and behavioral health staff estimated 18-22% regionally",
    evidence: "Rural hospitals nationally report 20%+ nursing vacancy. RI rural areas underserved by training pipelines.",
    impact: "Service capacity constrained. Expansion plans stalled.",
    source: "AHA Rural Health Survey 2023",
    dataStatus: "VERIFIED"
  },
  {
    domain: "Digital Infrastructure",
    severity: 55,
    currentState: "18.4% of Washington County rural households lack broadband access",
    evidence: "EHR interoperability incomplete across referral network.",
    impact: "Limits telehealth reach to highest-need patients.",
    source: "FCC Broadband Data 2023",
    dataStatus: "VERIFIED"
  }
];

export const DEMO_INITIATIVES = [
  {
    id: 1,
    name: "Integrated Behavioral Health Hub",
    category: "Behavioral Health Access",
    problem: "Behavioral health provider density at 44% of national need benchmark",
    approach: "Embed licensed clinical social workers and psychiatric NPs at all 3 FQHC sites. Implement same-day warm handoffs from primary care.",
    outcome: "Target 40% reduction in unmet behavioral health visits within 24 months",
    federal_alignment: ["HRSA Behavioral Health Integration", "CMS Innovation Models", "SAMHSA Rural Grants"],
    priority: "HIGH",
    timeline: "0-18 months"
  },
  {
    id: 2,
    name: "Rural Workforce Pipeline Program",
    category: "Workforce Development",
    problem: "18-22% staff vacancy rate constraining patient capacity",
    approach: "Partner with URI and Brown University for clinical rotations. Launch loan forgiveness recruitment targeting rural-committed graduates.",
    outcome: "Fill 15+ clinical vacancies, grow CHW workforce by 8 FTEs over 3 years",
    federal_alignment: ["NHSC Loan Repayment", "HRSA Rural Health Workforce", "NURSE Corps"],
    priority: "HIGH",
    timeline: "6-24 months"
  },
  {
    id: 3,
    name: "Telehealth + Remote Monitoring Expansion",
    category: "Telehealth Expansion",
    problem: "18.4% rural broadband gap limits care access for highest-need patients",
    approach: "Deploy mobile hotspot lending. Launch remote patient monitoring for diabetes and hypertension.",
    outcome: "Expand telehealth reach to 2,500+ additional patients; reduce avoidable ED visits 12%",
    federal_alignment: ["FCC Healthcare Connect", "USDA Distance Learning & Telemedicine", "CMS Telehealth Flexibilities"],
    priority: "MEDIUM",
    timeline: "3-18 months"
  },
  {
    id: 4,
    name: "Chronic Disease Prevention Initiative",
    category: "Chronic Disease Prevention",
    problem: "Diabetes prevalence 14% above state average; preventable hospitalization rate elevated",
    approach: "Implement CDC-recognized Diabetes Prevention Program. Deploy CHWs in highest-burden census tracts.",
    outcome: "Reduce HbA1c above 9% by 20% in 2 years; enroll 300 patients in DPP annually",
    federal_alignment: ["CDC REACH Program", "CMS Preventive Services", "ACL Chronic Disease Self-Management"],
    priority: "HIGH",
    timeline: "3-12 months"
  },
  {
    id: 5,
    name: "Health IT Modernization",
    category: "Health IT Modernization",
    problem: "EHR fragmentation limits population health management and quality reporting",
    approach: "Implement FHIR-based data exchange with hospital partners. Build real-time quality dashboard for HEDIS measures.",
    outcome: "Achieve 90%+ care gap closure rate; reduce reporting burden 30%",
    federal_alignment: ["ONC Health IT Certification", "CMS Promoting Interoperability", "HRSA UDS+"],
    priority: "MEDIUM",
    timeline: "12-36 months"
  }
];

export const DEMO_METRICS = [
  { name: "Primary Care Utilization", baseline: 71, target: 85, unit: "%", method: "UDS Annual Report", source: "HRSA UDS 2022", domain: "Access" },
  { name: "Behavioral Health Access Rate", baseline: 38, target: 62, unit: "%", method: "FQHC internal tracking", source: "HRSA UDS 2022", domain: "Behavioral" },
  { name: "Preventive Screening Composite", baseline: 64, target: 80, unit: "%", method: "HEDIS measure set via EHR", source: "NCQA HEDIS 2022", domain: "Prevention" },
  { name: "Telehealth Visit Share", baseline: 12, target: 28, unit: "%", method: "Encounter data / billing codes", source: "CMS Claims", domain: "Technology" },
  { name: "Clinical FTE Vacancy Rate", baseline: 21, target: 8, unit: "%", method: "HR system quarterly review", source: "AHA Survey 2023", domain: "Workforce", inverse: true },
  { name: "Preventable ED Visits", baseline: 48.2, target: 38, unit: "per 100k", method: "AHRQ Prevention Quality Indicators", source: "AHRQ PQI 2022", domain: "Quality", inverse: true }
];

export const OPPORTUNITY_SCORE = {
  total: 74,
  interpretation: "HIGH OPPORTUNITY",
  components: [
    { name: "Access Gap Severity", score: 78, description: "High primary care shortage relative to state/national benchmarks" },
    { name: "Workforce Shortage", score: 80, description: "Above-average vacancy rates in critical clinical roles" },
    { name: "Preventive Care Gaps", score: 62, description: "Moderate gaps in screening and chronic disease management" },
    { name: "Technology Readiness", score: 55, description: "Broadband gaps and EHR fragmentation limit digital transformation" }
  ],
  summary: "Wood River Health operates in a high-need rural environment with significant gaps across access, workforce, and behavioral health — precisely the profile that federal Rural Health Transformation programs prioritize."
};
