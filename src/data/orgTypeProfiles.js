// orgTypeProfiles.js
// Research-backed challenges and strategic priorities by organization type
// Sources: HRSA, NACHC, Rural Health Information Hub, AHA, CMS 2024

export const ORG_TYPE_PROFILES = {
  "FQHC": {
    label: "Federally Qualified Health Center",
    shortLabel: "FQHC",
    color: "#2dd4bf",
    description: "Safety-net outpatient clinics under HRSA Health Center Program Section 330",
    challengeSets: [
      {
        id: "fqhc-workforce",
        label: "Workforce & Staffing",
        source: "NACHC 2024 Chartbook",
        challenges: "Chronic primary care provider shortages, high clinical staff turnover rates, difficulty recruiting specialists to rural service areas, reliance on locum tenens providers, inadequate compensation competitiveness with urban health systems"
      },
      {
        id: "fqhc-behavioral",
        label: "Behavioral Health Integration",
        source: "HRSA BPHC 2024",
        challenges: "Unmet behavioral health and substance use disorder demand exceeding current capacity, limited co-location of mental health services, opioid epidemic straining clinical resources, inadequate psychiatric prescriber availability, stigma barriers to treatment engagement"
      },
      {
        id: "fqhc-financial",
        label: "Financial Sustainability",
        source: "HRSA UDS 2023",
        challenges: "Medicaid reimbursement rates below cost of care, high uncompensated care burden from uninsured patients, grant funding uncertainty, revenue cycle complexity under prospective payment system (PPS), rising operational costs outpacing reimbursement growth"
      },
      {
        id: "fqhc-access",
        label: "Access & Care Gaps",
        source: "Rural Health Information Hub 2024",
        challenges: "Transportation barriers preventing appointment attendance, extended appointment wait times, limited after-hours and urgent care capacity, digital divide limiting telehealth adoption among older and low-income patients, language and cultural barriers for migrant and underserved populations"
      },
      {
        id: "fqhc-compliance",
        label: "Regulatory & Compliance",
        source: "HRSA Program Requirements",
        challenges: "Patient board governance requirements consuming leadership bandwidth, 340B program compliance complexity, UDS reporting burden, Health Center Program condition requirements, PCMH transformation demands on small clinical teams"
      }
    ],
    prioritySets: [
      {
        id: "fqhc-p-telehealth",
        label: "Telehealth Expansion",
        source: "HRSA 2024 — 98.53% of health centers now use telemedicine",
        priorities: "Expand telebehavioral health services aligned with CMS reimbursement changes, integrate telehealth for chronic disease management, pursue HRSA Telehealth Network Grant Program funding, develop hybrid care delivery models"
      },
      {
        id: "fqhc-p-workforce",
        label: "Workforce Pipeline",
        source: "NHSC & HRSA Priority 2024",
        priorities: "Leverage NHSC scholarship and loan repayment programs to recruit providers, build clinical training partnerships with regional health systems, develop community health worker workforce, implement retention incentive programs"
      },
      {
        id: "fqhc-p-integration",
        label: "Integrated Care Models",
        source: "NACHC 2024 Chartbook",
        priorities: "Fully integrate behavioral health into primary care workflow, co-locate oral health and primary care, expand PCMH model certification, pursue Section 330 Service Area Competition funding for expanded service delivery"
      },
      {
        id: "fqhc-p-federal",
        label: "Federal Funding Alignment",
        source: "HRSA Grant Programs 2024",
        priorities: "Maximize 340B drug pricing program savings, pursue HRSA Health Center Quality Improvement awards, align with CMS Value-Based Care initiatives, apply for HRSA Capital Development grants for facility expansion"
      },
      {
        id: "fqhc-p-sdoh",
        label: "Social Determinants of Health",
        source: "CMS SDOH Initiative 2024",
        priorities: "Implement SDOH screening and referral workflows, develop community partnership networks for housing and food insecurity, pursue CMS Accountable Health Communities funding, integrate enabling services for transportation and childcare"
      }
    ]
  },

  "Rural Hospital": {
    label: "Rural Hospital",
    shortLabel: "Rural Hospital",
    color: "#f43f5e",
    description: "Inpatient and emergency facilities serving rural communities under CMS rural health designations",
    challengeSets: [
      {
        id: "rh-financial",
        label: "Financial Viability",
        source: "AHA Rural Analysis 2024 / Definitive HC 2024",
        challenges: "Operating margin pressure from Medicare and Medicaid underpayment, high debt-to-equity ratios (avg 3.35 in 2024 vs 1.59 in 2018), closure risk without supplemental funding, revenue shortfalls from low patient volume, site-neutral payment policy threats"
      },
      {
        id: "rh-workforce",
        label: "Clinical Workforce Crisis",
        source: "HRSA HPSA Designations 2024",
        challenges: "Physician and nursing shortages across all specialties, emergency medicine coverage gaps, inability to offer competitive compensation, difficulty housing and retaining clinical staff in rural areas, aging workforce without succession pipeline"
      },
      {
        id: "rh-services",
        label: "Service Line Sustainability",
        source: "Rural Hospital Strategic Plan 2024",
        challenges: "Labor and delivery service closures due to low volume and high liability, loss of surgical and specialty services, limited ICU capacity, inability to sustain 24/7 emergency coverage, EMS coordination challenges across large geographic service areas"
      },
      {
        id: "rh-payer",
        label: "Payer Mix & Reimbursement",
        source: "CMS Rural Health 2024",
        challenges: "Disproportionately high Medicare and Medicaid payer mix with low commercial insurance rates, uncompensated care from uninsured rural residents, Medicare Advantage penetration reducing reimbursement, challenge transitioning to value-based payment models"
      },
      {
        id: "rh-quality",
        label: "Quality & Compliance",
        source: "HRSA MBQIP Program 2024",
        challenges: "Limited infrastructure for quality reporting compared to urban peers, small patient volumes making quality metrics statistically unreliable, difficulty meeting CMS quality improvement program benchmarks, electronic health record optimization gaps"
      }
    ],
    prioritySets: [
      {
        id: "rh-p-stabilize",
        label: "Financial Stabilization",
        source: "FORHP Flex Program FY2024-2028",
        priorities: "Pursue Medicare Rural Hospital Flexibility (Flex) Program funding, explore Rural Emergency Hospital (REH) designation where appropriate, optimize cost-based reimbursement under CAH rules, develop regional referral partnerships to increase patient volume"
      },
      {
        id: "rh-p-telehealth",
        label: "Telehealth & Virtual Care",
        source: "CMS CHART Model / HHSC 2024",
        priorities: "Deploy telemedicine for specialist coverage and emergency triage, pursue CMS Community Health Access and Rural Transformation (CHART) Model funding, expand stroke and behavioral health telehealth protocols, reduce unnecessary patient transfers"
      },
      {
        id: "rh-p-workforce",
        label: "Workforce Resilience",
        source: "HRSA Workforce Programs 2024",
        priorities: "Apply for NHSC loan repayment and HRSA Rural Health workforce grants, develop regional clinical training programs, partner with nursing schools for rural clinical placements, implement team-based care models to extend physician capacity"
      },
      {
        id: "rh-p-integration",
        label: "Care Integration & Networks",
        source: "HRSA Rural Health Network Development",
        priorities: "Build regional health network partnerships for shared services and referrals, pursue HRSA Rural Health Network Development Planning grants, explore hospital-FQHC collaboration models, develop post-acute and skilled nursing partnerships"
      },
      {
        id: "rh-p-quality",
        label: "Quality Improvement",
        source: "HRSA MBQIP 2024",
        priorities: "Implement MBQIP quality measurement reporting, pursue value-based care transformation with CMS APM models, optimize EHR for clinical decision support, develop community health needs assessment to drive strategic investment"
      }
    ]
  },

  "CAH": {
    label: "Critical Access Hospital",
    shortLabel: "CAH",
    color: "#fb923c",
    description: "25-bed or fewer rural hospitals qualifying for CMS cost-based reimbursement under the Flex Program",
    challengeSets: [
      {
        id: "cah-financial",
        label: "Financial Fragility",
        source: "NC Rural Health Research Program June 2024",
        challenges: "Total margins ranging from -20.5% to 28.0% in 2022-2023, 373 of 1,165 CAHs reporting debt-to-equity above 0.5 in 2024, high fixed operating costs relative to low patient volumes, cost-based reimbursement complexity, inability to achieve economies of scale"
      },
      {
        id: "cah-services",
        label: "Limited Service Capacity",
        source: "CAHMPAS Data 2021 / FORHP 2024",
        challenges: "25-bed inpatient limit restricting capacity during surge periods, loss of labor and delivery and swing bed services, inability to sustain specialty coverage, reliance on emergency transfers for complex cases, EMS coordination challenges in large rural service areas"
      },
      {
        id: "cah-workforce",
        label: "Provider Shortages",
        source: "HRSA HPSA Designations 2024",
        challenges: "Primary care HPSA designation across service area, emergency medicine provider coverage gaps, no on-call specialist availability, nursing shortages forcing agency staffing at premium rates, inability to recruit and retain providers without housing and community amenities"
      },
      {
        id: "cah-quality",
        label: "Quality Reporting Gaps",
        source: "HRSA MBQIP / CMS 2024",
        challenges: "Small patient volumes creating statistically unreliable quality metrics, limited staff resources for MBQIP quality reporting, difficulty benchmarking against peer hospitals, EHR data quality challenges, lagging value-based care transition readiness"
      },
      {
        id: "cah-telehealth",
        label: "Connectivity & Technology",
        source: "FCC Broadband Data 2024",
        challenges: "Inadequate broadband infrastructure limiting telehealth deployment, outdated HIT systems without interoperability, limited IT support staff, cybersecurity vulnerabilities in legacy systems, patient digital literacy barriers"
      }
    ],
    prioritySets: [
      {
        id: "cah-p-flex",
        label: "Flex Program Alignment",
        source: "FORHP Flex Program FY2024-2028",
        priorities: "Maximize Medicare Rural Hospital Flexibility (Flex) Program cooperative agreement funding, align with state Flex Program strategic goals for FY2024-2028, pursue Flex EMS supplemental funding for rural emergency services, participate in TASC technical assistance programs"
      },
      {
        id: "cah-p-telehealth",
        label: "Telehealth Infrastructure",
        source: "HHSC Rural Hospital Strategic Plan 2024",
        priorities: "Implement Hub-and-Spoke telehealth model for specialist access, pursue FCC Healthcare Connect Fund for broadband connectivity, deploy tele-stroke and tele-behavioral health protocols, apply for USDA Distance Learning and Telemedicine grants"
      },
      {
        id: "cah-p-rhc",
        label: "RHC Integration",
        source: "CAHMPAS 2021 — 64.3% of CAHs manage RHCs",
        priorities: "Develop or strengthen CAH-based Rural Health Clinic network, leverage RHC co-location for primary care capacity, optimize CAH-RHC billing alignment, pursue State Flex Program support for RHC quality improvement"
      },
      {
        id: "cah-p-network",
        label: "Regional Network Development",
        source: "HRSA Rural Health Network Grants 2024",
        priorities: "Form rural health network for shared services and administrative functions, pursue HRSA Rural Health Network Development grants, develop regional referral agreements with urban tertiary centers, explore CAH-FQHC partnership models for comprehensive coverage"
      },
      {
        id: "cah-p-quality",
        label: "MBQIP Quality Program",
        source: "HRSA MBQIP 2024",
        priorities: "Enroll in and fully implement MBQIP quality reporting, use data benchmarking for targeted quality improvement, develop patient safety protocols for small-volume surgical services, pursue CMS Rural Health Quality initiative alignment"
      }
    ]
  },

  "Rural Clinic": {
    label: "Rural Health Clinic",
    shortLabel: "RHC",
    color: "#34d399",
    description: "Medicare/Medicaid certified outpatient clinics in rural HPSAs and MUAs under CMS RHC Program",
    challengeSets: [
      {
        id: "rhc-vbc",
        label: "Value-Based Care Transition",
        source: "National Advisory Committee on Rural Health Oct 2024",
        challenges: "Significantly lagging behind FQHCs and CAHs in value-based care transition, lack of administrative capacity to manage quality reporting programs, unprepared to take on risk under new payment models, not seen as attractive ACO partners, limited technical assistance support compared to FQHCs"
      },
      {
        id: "rhc-workforce",
        label: "Midlevel Provider Requirements",
        source: "CMS RHC Program Requirements",
        challenges: "Requirement to have midlevel provider (PA or NP) for 50% of operating hours creating staffing complexity, difficulty maintaining coverage continuity, physician supervision requirements limiting provider autonomy, rural provider recruitment and retention challenges"
      },
      {
        id: "rhc-billing",
        label: "Billing & Reimbursement",
        source: "MedPAC 2024",
        challenges: "All-inclusive rate (AIR) payment complexity, national statutory payment limit applying to provider-based RHCs, not eligible for SDOH Risk Assessment additional CMS payment as of 2024, limited revenue diversification options compared to FQHCs, telehealth billing restrictions"
      },
      {
        id: "rhc-governance",
        label: "Administrative Capacity",
        source: "National Advisory Committee Report 2024",
        challenges: "Limited administrative infrastructure for compliance management, less technical assistance support than FQHC counterparts, difficulty navigating evolving CMS regulations, small staff size requiring individuals to manage multiple compliance functions"
      }
    ],
    prioritySets: [
      {
        id: "rhc-p-quality",
        label: "Quality Reporting Readiness",
        source: "NACRHHS Policy Brief Oct 2024",
        priorities: "Build infrastructure for CMS quality reporting programs, seek HRSA technical assistance for value-based care transition, develop capacity for Medicare Shared Savings Program participation, establish baseline quality metrics and improvement targets"
      },
      {
        id: "rhc-p-telehealth",
        label: "Telehealth Billing Expansion",
        source: "MedPAC Sep 2025 — PFS-equivalent telehealth rates through Dec 2026",
        priorities: "Maximize new CMS telehealth billing at PFS-equivalent rates through December 2026, deploy telehealth for behavioral health and chronic disease management, pursue USDA Distance Learning and Telemedicine grants for infrastructure"
      },
      {
        id: "rhc-p-network",
        label: "Network & Partnership",
        source: "HRSA Rural Health Network Development",
        priorities: "Join regional rural health network for shared administrative services and quality support, explore CAH-based RHC model for operational stability, develop referral partnerships with regional FQHCs and hospitals, pursue HRSA Rural Health Care Services Outreach grants"
      },
      {
        id: "rhc-p-fqhc",
        label: "FQHC Look-Alike Pathway",
        source: "HRSA Health Center Program",
        priorities: "Evaluate FQHC look-alike designation to access 340B drug pricing and enhanced Medicare reimbursement, assess board governance readiness for HRSA Health Center Program requirements, explore New Access Point grant application pathway"
      }
    ]
  },

  "Health Network": {
    label: "Rural Health Network",
    shortLabel: "Health Network",
    color: "#a78bfa",
    description: "Multi-organization rural health networks integrating hospitals, clinics, and community providers",
    challengeSets: [
      {
        id: "hn-coordination",
        label: "Care Coordination Complexity",
        source: "HRSA Rural Health Network Guide 2019",
        challenges: "Coordinating care delivery across multiple facility types and governance structures, aligning disparate EHR systems for patient data sharing, managing competing organizational priorities among network members, sustaining collaborative relationships across historically independent providers"
      },
      {
        id: "hn-financial",
        label: "Shared Financial Sustainability",
        source: "HRSA Rural Health Network Development Program",
        challenges: "Developing equitable cost-sharing models across network members, grant dependency for coordination infrastructure, variable financial health among member organizations, difficulty demonstrating ROI for network participation to member boards"
      },
      {
        id: "hn-workforce",
        label: "Shared Workforce Strategies",
        source: "HRSA Workforce Programs 2024",
        challenges: "Coordinating workforce across multiple organizations and service areas, competing recruitment interests among network members, developing shared on-call and coverage models, building interoperable credentialing and privileging systems"
      }
    ],
    prioritySets: [
      {
        id: "hn-p-network",
        label: "Network Development Grants",
        source: "HRSA Rural Health Network Development 2024",
        priorities: "Pursue HRSA Rural Health Network Development Planning and Implementation grants, build shared services infrastructure for administrative and clinical functions, develop network-wide quality improvement programs, establish regional health information exchange"
      },
      {
        id: "hn-p-integration",
        label: "Integrated Care Delivery",
        source: "HRSA Rural Collaboration Guide",
        priorities: "Implement network-wide PCMH model transformation, develop shared specialist coverage models, build care transitions protocols across member facilities, pursue CMS Accountable Care Organization participation as a network"
      },
      {
        id: "hn-p-federal",
        label: "Federal Program Alignment",
        source: "HRSA Grant Programs 2024",
        priorities: "Coordinate federal grant applications across network members, pursue HRSA Rural Health Care Services Outreach grants, align with USDA rural development programs, develop shared federal compliance infrastructure"
      }
    ]
  }
};

// Map form select values to profile keys
export const ORG_TYPE_MAP = {
  "FQHC": "FQHC",
  "Rural Hospital": "Rural Hospital",
  "CAH": "CAH",
  "Rural Clinic": "Rural Clinic",
  "Health Network": "Health Network"
};

export function getProfile(orgType) {
  return ORG_TYPE_PROFILES[ORG_TYPE_MAP[orgType]] || null;
}
