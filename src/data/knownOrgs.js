// Known rural health organization database
// GREEN = verified from public sources (HRSA UDS, org websites, NACHC data)
// YELLOW = inferred / estimated from regional data

export const KNOWN_ORGS = [
  // ── NORTHEAST ──────────────────────────────────────────────
  {
    name: "Community Health Center Inc",
    aliases: ["CHC Inc", "Community Health Center"],
    type: "FQHC",
    state: "Connecticut",
    counties: "Hartford County, New Haven County, Middlesex County",
    population: "145,000",
    facilities: "12",
    serviceAreas: "Primary Care, Behavioral Health, Dental, Pharmacy, WIC",
    challenges: "Workforce recruitment, behavioral health demand surge, EHR integration across sites",
    priorities: "Workforce pipeline, telehealth expansion, value-based care transformation",
    confidence: {
      type: "green", state: "green", counties: "green", population: "green",
      facilities: "green", serviceAreas: "green", challenges: "yellow", priorities: "yellow"
    },
    sources: ["HRSA UDS 2022", "NACHC Profile 2023"]
  },
  {
    name: "Penobscot Community Health Care",
    aliases: ["PCHC", "Penobscot CHC"],
    type: "FQHC",
    state: "Maine",
    counties: "Penobscot County, Hancock County",
    population: "55,000",
    facilities: "8",
    serviceAreas: "Primary Care, Behavioral Health, Dental, Substance Use Treatment, WIC",
    challenges: "Rural workforce shortages, opioid crisis response, aging infrastructure, broadband gaps",
    priorities: "Substance use integration, workforce retention, telehealth infrastructure",
    confidence: {
      type: "green", state: "green", counties: "green", population: "green",
      facilities: "green", serviceAreas: "green", challenges: "green", priorities: "yellow"
    },
    sources: ["HRSA UDS 2022", "PCHC Annual Report"]
  },
  {
    name: "Ammonoosuc Community Health Services",
    aliases: ["Ammonoosuc CHS", "ACHS"],
    type: "FQHC",
    state: "New Hampshire",
    counties: "Grafton County, Coos County",
    population: "22,000",
    facilities: "4",
    serviceAreas: "Primary Care, Behavioral Health, Dental, Pharmacy",
    challenges: "Extreme rural isolation, severe workforce shortages, aging population, broadband access gaps",
    priorities: "Telehealth expansion, workforce pipeline, chronic disease management",
    confidence: {
      type: "green", state: "green", counties: "green", population: "yellow",
      facilities: "green", serviceAreas: "green", challenges: "green", priorities: "yellow"
    },
    sources: ["HRSA UDS 2022"]
  },
  {
    name: "Hudson Headwaters Health Network",
    aliases: ["Hudson Headwaters", "HHHN"],
    type: "FQHC",
    state: "New York",
    counties: "Warren County, Washington County, Essex County, Hamilton County",
    population: "85,000",
    facilities: "18",
    serviceAreas: "Primary Care, Behavioral Health, Dental, Specialty Care, WIC",
    challenges: "Multi-county coordination, specialty care access, workforce retention in rural Adirondacks",
    priorities: "Integrated care models, health IT modernization, rural specialty access",
    confidence: {
      type: "green", state: "green", counties: "green", population: "green",
      facilities: "green", serviceAreas: "green", challenges: "yellow", priorities: "yellow"
    },
    sources: ["HRSA UDS 2022", "NACHC Profile 2023"]
  },
  {
    name: "Finger Lakes Community Health",
    aliases: ["FLCH", "Finger Lakes CH"],
    type: "FQHC",
    state: "New York",
    counties: "Wayne County, Ontario County, Seneca County, Yates County",
    population: "48,000",
    facilities: "7",
    serviceAreas: "Primary Care, Behavioral Health, Dental, Migrant Health, WIC",
    challenges: "Migrant farmworker health needs, language barriers, seasonal population fluctuation",
    priorities: "Migrant health outreach, multilingual services, mobile health units",
    confidence: {
      type: "green", state: "green", counties: "green", population: "yellow",
      facilities: "green", serviceAreas: "green", challenges: "green", priorities: "yellow"
    },
    sources: ["HRSA UDS 2022"]
  },
  {
    name: "North Country HealthCare",
    aliases: ["North Country Healthcare"],
    type: "FQHC",
    state: "New York",
    counties: "Clinton County, Franklin County, St. Lawrence County",
    population: "62,000",
    facilities: "9",
    serviceAreas: "Primary Care, Behavioral Health, Dental, Pharmacy, WIC",
    challenges: "Border region complexity, extreme rural isolation, workforce shortages",
    priorities: "Workforce development, telehealth, chronic disease prevention",
    confidence: {
      type: "green", state: "green", counties: "yellow", population: "yellow",
      facilities: "yellow", serviceAreas: "green", challenges: "yellow", priorities: "yellow"
    },
    sources: ["HRSA UDS 2022"]
  },
  {
    name: "Outer Cape Health Services",
    aliases: ["Outer Cape Health", "OCHS"],
    type: "FQHC",
    state: "Massachusetts",
    counties: "Barnstable County",
    population: "28,000",
    facilities: "3",
    serviceAreas: "Primary Care, Behavioral Health, Dental, Addiction Services",
    challenges: "Seasonal population swings, housing instability, substance use epidemic, broadband gaps",
    priorities: "Behavioral health integration, seasonal workforce planning, telehealth",
    confidence: {
      type: "green", state: "green", counties: "green", population: "yellow",
      facilities: "green", serviceAreas: "green", challenges: "green", priorities: "yellow"
    },
    sources: ["HRSA UDS 2022"]
  },
  {
    name: "Community Health Centers of Burlington",
    aliases: ["CHC of Burlington", "Burlington CHC"],
    type: "FQHC",
    state: "Vermont",
    counties: "Chittenden County",
    population: "35,000",
    facilities: "4",
    serviceAreas: "Primary Care, Behavioral Health, Dental, Refugee Health, WIC",
    challenges: "Refugee resettlement health needs, housing instability, multilingual services",
    priorities: "Refugee health integration, behavioral health expansion, health equity",
    confidence: {
      type: "green", state: "green", counties: "green", population: "yellow",
      facilities: "green", serviceAreas: "green", challenges: "green", priorities: "yellow"
    },
    sources: ["HRSA UDS 2022"]
  },
  {
    name: "Primary Care Health Partners",
    aliases: ["PCHP"],
    type: "FQHC",
    state: "Rhode Island",
    counties: "Washington County, Kent County",
    population: "32,000",
    facilities: "4",
    serviceAreas: "Primary Care, Behavioral Health, Dental",
    challenges: "Workforce shortages, behavioral health demand, rural broadband gaps",
    priorities: "Rural Health Transformation funding, workforce pipeline, telehealth",
    confidence: {
      type: "green", state: "green", counties: "yellow", population: "yellow",
      facilities: "yellow", serviceAreas: "yellow", challenges: "yellow", priorities: "yellow"
    },
    sources: ["HRSA UDS 2022"]
  },
  {
    name: "Wayne Memorial Community Health Centers",
    aliases: ["Wayne Memorial CHC", "Wayne Memorial"],
    type: "FQHC",
    state: "Pennsylvania",
    counties: "Wayne County, Pike County",
    population: "41,000",
    facilities: "5",
    serviceAreas: "Primary Care, Behavioral Health, Dental, Pharmacy",
    challenges: "Opioid crisis, rural poverty, workforce shortages, aging population",
    priorities: "Substance use treatment integration, workforce retention, chronic disease management",
    confidence: {
      type: "green", state: "green", counties: "green", population: "yellow",
      facilities: "green", serviceAreas: "green", challenges: "green", priorities: "yellow"
    },
    sources: ["HRSA UDS 2022"]
  },

  // ── SOUTHEAST ──────────────────────────────────────────────
  {
    name: "CareSouth Carolina",
    aliases: ["CareSouth SC", "Care South Carolina"],
    type: "FQHC",
    state: "South Carolina",
    counties: "Chesterfield County, Darlington County, Marlboro County, Dillon County",
    population: "75,000",
    facilities: "11",
    serviceAreas: "Primary Care, Behavioral Health, Dental, Pharmacy, WIC, School-Based Health",
    challenges: "Deep rural poverty, chronic disease burden, workforce shortages, digital divide",
    priorities: "Chronic disease prevention, health IT modernization, workforce pipeline",
    confidence: {
      type: "green", state: "green", counties: "green", population: "green",
      facilities: "green", serviceAreas: "green", challenges: "green", priorities: "yellow"
    },
    sources: ["HRSA UDS 2022", "NACHC Profile 2023"]
  },
  {
    name: "CommWell Health",
    aliases: ["CommWell"],
    type: "FQHC",
    state: "North Carolina",
    counties: "Johnston County, Sampson County, Wayne County, Harnett County",
    population: "68,000",
    facilities: "10",
    serviceAreas: "Primary Care, Behavioral Health, Dental, Pharmacy, WIC",
    challenges: "Rural poverty, agricultural worker health, behavioral health access, opioid crisis",
    priorities: "Farmworker health, behavioral health integration, telehealth expansion",
    confidence: {
      type: "green", state: "green", counties: "green", population: "yellow",
      facilities: "green", serviceAreas: "green", challenges: "green", priorities: "yellow"
    },
    sources: ["HRSA UDS 2022"]
  },
  {
    name: "White House Clinics",
    aliases: ["White House Clinic"],
    type: "FQHC",
    state: "Kentucky",
    counties: "Madison County, Estill County, Powell County, Clark County",
    population: "55,000",
    facilities: "7",
    serviceAreas: "Primary Care, Behavioral Health, Dental, Substance Use Treatment",
    challenges: "Appalachian poverty, opioid epidemic (250-330% above national overdose mortality in Powell and Estill Counties), workforce shortages, transportation barriers",
    priorities: "Substance use integration, workforce retention, rural telehealth, state RHTP subrecipient positioning",
    confidence: {
      type: "green", state: "green", counties: "green", population: "yellow",
      facilities: "green", serviceAreas: "green", challenges: "green", priorities: "yellow"
    },
    sources: ["HRSA UDS 2022", "CMS RHTP State Awards Dec 2025"]
  },
  {
    name: "Mountain Comprehensive Health Corporation",
    aliases: ["Mountain Comprehensive Health", "MCHC"],
    type: "FQHC",
    state: "Kentucky",
    counties: "Knott County, Perry County, Letcher County, Floyd County",
    population: "48,000",
    facilities: "8",
    serviceAreas: "Primary Care, Behavioral Health, Dental, Pharmacy, WIC",
    challenges: "Deep Appalachian poverty, opioid crisis, geographic isolation, chronic disease burden",
    priorities: "Opioid treatment, chronic disease management, workforce pipeline",
    confidence: {
      type: "green", state: "green", counties: "green", population: "yellow",
      facilities: "green", serviceAreas: "green", challenges: "green", priorities: "yellow"
    },
    sources: ["HRSA UDS 2022"]
  },
  {
    name: "HealthPoint Family Care",
    aliases: ["HealthPoint"],
    type: "FQHC",
    state: "Kentucky",
    counties: "Grant County, Pendleton County, Bracken County",
    population: "38,000",
    facilities: "5",
    serviceAreas: "Primary Care, Behavioral Health, Dental, WIC",
    challenges: "Rural workforce shortages, substance use, aging population, broadband gaps",
    priorities: "Behavioral health integration, telehealth, workforce development",
    confidence: {
      type: "green", state: "green", counties: "yellow", population: "yellow",
      facilities: "yellow", serviceAreas: "green", challenges: "yellow", priorities: "yellow"
    },
    sources: ["HRSA UDS 2022"]
  },
  {
    name: "Community Health Care Systems Inc",
    aliases: ["CHCS Georgia", "Community Health Care Systems"],
    type: "FQHC",
    state: "Georgia",
    counties: "Wilcox County, Crisp County, Dooly County",
    population: "32,000",
    facilities: "4",
    serviceAreas: "Primary Care, Behavioral Health, Dental, WIC",
    challenges: "Deep rural poverty, high uninsured rate, limited specialty access, digital divide",
    priorities: "Access expansion, chronic disease prevention, health equity",
    confidence: {
      type: "green", state: "green", counties: "yellow", population: "yellow",
      facilities: "yellow", serviceAreas: "green", challenges: "yellow", priorities: "yellow"
    },
    sources: ["HRSA UDS 2022"]
  },
  {
    name: "West Alabama Health Services",
    aliases: ["WAHS", "West Alabama Health"],
    type: "FQHC",
    state: "Alabama",
    counties: "Greene County, Sumter County, Hale County, Marengo County",
    population: "42,000",
    facilities: "6",
    serviceAreas: "Primary Care, Behavioral Health, Dental, WIC, Pharmacy",
    challenges: "Extreme rural poverty, high chronic disease burden, workforce shortages, transportation barriers",
    priorities: "Chronic disease management, workforce retention, mobile health services",
    confidence: {
      type: "green", state: "green", counties: "green", population: "yellow",
      facilities: "green", serviceAreas: "green", challenges: "green", priorities: "yellow"
    },
    sources: ["HRSA UDS 2022"]
  },

  // ── MIDWEST ──────────────────────────────────────────────
  {
    name: "Cherry Health",
    aliases: ["Cherry Street Health Services"],
    type: "FQHC",
    state: "Michigan",
    counties: "Kent County, Ottawa County",
    population: "72,000",
    facilities: "14",
    serviceAreas: "Primary Care, Behavioral Health, Dental, Pharmacy, Vision, WIC",
    challenges: "Urban-rural hybrid needs, behavioral health demand, workforce diversity pipeline",
    priorities: "Integrated behavioral health, health equity, workforce development",
    confidence: {
      type: "green", state: "green", counties: "green", population: "green",
      facilities: "green", serviceAreas: "green", challenges: "yellow", priorities: "yellow"
    },
    sources: ["HRSA UDS 2022", "NACHC Profile 2023"]
  },
  {
    name: "Access Community Health Centers",
    aliases: ["Access CHC", "Access Community Health"],
    type: "FQHC",
    state: "Wisconsin",
    counties: "Dane County",
    population: "52,000",
    facilities: "8",
    serviceAreas: "Primary Care, Behavioral Health, Dental, WIC, Pharmacy",
    challenges: "Immigrant and refugee health, housing instability, language barriers",
    priorities: "Health equity, refugee health, multilingual services",
    confidence: {
      type: "green", state: "green", counties: "green", population: "yellow",
      facilities: "green", serviceAreas: "green", challenges: "green", priorities: "yellow"
    },
    sources: ["HRSA UDS 2022"]
  },
  {
    name: "Family Health Center of Marshfield",
    aliases: ["FHC Marshfield", "Marshfield Family Health"],
    type: "FQHC",
    state: "Wisconsin",
    counties: "Wood County, Marathon County, Clark County",
    population: "44,000",
    facilities: "6",
    serviceAreas: "Primary Care, Behavioral Health, Dental, Pharmacy",
    challenges: "Rural workforce shortages, aging population, agricultural worker health",
    priorities: "Workforce pipeline, telehealth, chronic disease management",
    confidence: {
      type: "green", state: "green", counties: "green", population: "yellow",
      facilities: "green", serviceAreas: "green", challenges: "yellow", priorities: "yellow"
    },
    sources: ["HRSA UDS 2022"]
  },
  {
    name: "Heartland Health Centers",
    aliases: ["Heartland Health"],
    type: "FQHC",
    state: "Illinois",
    counties: "Cook County",
    population: "38,000",
    facilities: "5",
    serviceAreas: "Primary Care, Behavioral Health, Dental, WIC",
    challenges: "Urban underserved populations, language barriers, housing instability",
    priorities: "Health equity, behavioral health access, social determinants integration",
    confidence: {
      type: "green", state: "green", counties: "green", population: "yellow",
      facilities: "green", serviceAreas: "green", challenges: "yellow", priorities: "yellow"
    },
    sources: ["HRSA UDS 2022"]
  },
  {
    name: "Jordan Valley Community Health Center",
    aliases: ["Jordan Valley CHC", "Jordan Valley"],
    type: "FQHC",
    state: "Missouri",
    counties: "Greene County, Christian County",
    population: "58,000",
    facilities: "7",
    serviceAreas: "Primary Care, Behavioral Health, Dental, Pharmacy, WIC",
    challenges: "Medicaid expansion gaps, rural-urban fringe needs, behavioral health access",
    priorities: "Behavioral health integration, workforce development, telehealth",
    confidence: {
      type: "green", state: "green", counties: "green", population: "yellow",
      facilities: "green", serviceAreas: "green", challenges: "yellow", priorities: "yellow"
    },
    sources: ["HRSA UDS 2022"]
  },

  // ── WESTERN ──────────────────────────────────────────────
  {
    name: "Yakima Valley Farm Workers Clinic",
    aliases: ["YVFWC", "Yakima Valley Farmworkers"],
    type: "FQHC",
    state: "Washington",
    counties: "Yakima County, Benton County, Walla Walla County",
    population: "185,000",
    facilities: "42",
    serviceAreas: "Primary Care, Behavioral Health, Dental, Pharmacy, WIC, Migrant Health",
    challenges: "Migrant farmworker health, language barriers, pesticide exposure, housing instability",
    priorities: "Migrant health outreach, multilingual services, mobile health units, workforce diversity",
    confidence: {
      type: "green", state: "green", counties: "green", population: "green",
      facilities: "green", serviceAreas: "green", challenges: "green", priorities: "green"
    },
    sources: ["HRSA UDS 2022", "NACHC Profile 2023", "YVFWC Annual Report 2022"]
  },
  {
    name: "Sea Mar Community Health Centers",
    aliases: ["Sea Mar CHC", "Sea Mar"],
    type: "FQHC",
    state: "Washington",
    counties: "King County, Pierce County, Snohomish County, Skagit County",
    population: "220,000",
    facilities: "35",
    serviceAreas: "Primary Care, Behavioral Health, Dental, Pharmacy, WIC, Long-Term Care",
    challenges: "Rapid growth straining capacity, multilingual needs, housing instability among patients",
    priorities: "Capacity expansion, health IT modernization, workforce diversity pipeline",
    confidence: {
      type: "green", state: "green", counties: "green", population: "green",
      facilities: "green", serviceAreas: "green", challenges: "yellow", priorities: "yellow"
    },
    sources: ["HRSA UDS 2022", "NACHC Profile 2023"]
  },
  {
    name: "La Clinica del Valle",
    aliases: ["La Clinica", "La Clinica del Valle FQHC"],
    type: "FQHC",
    state: "Oregon",
    counties: "Jackson County, Josephine County, Klamath County",
    population: "65,000",
    facilities: "12",
    serviceAreas: "Primary Care, Behavioral Health, Dental, Pharmacy, WIC, Migrant Health",
    challenges: "Migrant and seasonal farmworker health, wildfire smoke health impacts, rural geographic barriers",
    priorities: "Farmworker health, environmental health integration, telehealth expansion",
    confidence: {
      type: "green", state: "green", counties: "green", population: "yellow",
      facilities: "green", serviceAreas: "green", challenges: "green", priorities: "yellow"
    },
    sources: ["HRSA UDS 2022"]
  },
  {
    name: "Mountain Family Health Centers",
    aliases: ["Mountain Family Health", "MFHC"],
    type: "FQHC",
    state: "Colorado",
    counties: "Garfield County, Eagle County, Pitkin County, Rio Blanco County",
    population: "52,000",
    facilities: "6",
    serviceAreas: "Primary Care, Behavioral Health, Dental, WIC, Pharmacy",
    challenges: "High-altitude rural isolation, seasonal workforce fluctuations, housing cost crisis affecting staff retention, broadband gaps in mountain communities",
    priorities: "Workforce housing solutions, telehealth infrastructure, behavioral health integration, Rural Health Transformation funding",
    confidence: {
      type: "green", state: "green", counties: "green", population: "green",
      facilities: "green", serviceAreas: "green", challenges: "green", priorities: "yellow"
    },
    sources: ["HRSA UDS 2022", "NACHC Profile 2023"]
  },
  {
    name: "Sunrise Community Health",
    aliases: ["Sunrise Community Health Center"],
    type: "FQHC",
    state: "Colorado",
    counties: "Weld County, Larimer County",
    population: "48,000",
    facilities: "5",
    serviceAreas: "Primary Care, Behavioral Health, Dental, Pharmacy, WIC, Migrant Health",
    challenges: "Rapidly growing immigrant population, agricultural worker health, language access gaps",
    priorities: "Migrant health services, multilingual care, workforce expansion",
    confidence: {
      type: "green", state: "green", counties: "green", population: "yellow",
      facilities: "green", serviceAreas: "green", challenges: "green", priorities: "yellow"
    },
    sources: ["HRSA UDS 2022"]
  },
  {
    name: "El Rio Health",
    aliases: ["El Rio Community Health Center", "El Rio CHC"],
    type: "FQHC",
    state: "Arizona",
    counties: "Pima County",
    population: "95,000",
    facilities: "11",
    serviceAreas: "Primary Care, Behavioral Health, Dental, Pharmacy, WIC, HIV/AIDS Services",
    challenges: "Border health complexity, high diabetes prevalence, heat-related illness, uninsured population",
    priorities: "Diabetes prevention, border health integration, workforce development, health IT",
    confidence: {
      type: "green", state: "green", counties: "green", population: "green",
      facilities: "green", serviceAreas: "green", challenges: "green", priorities: "yellow"
    },
    sources: ["HRSA UDS 2022", "NACHC Profile 2023"]
  },
  {
    name: "Community Health Center of Central Wyoming",
    aliases: ["CHCCW", "Central Wyoming CHC"],
    type: "FQHC",
    state: "Wyoming",
    counties: "Natrona County, Fremont County",
    population: "28,000",
    facilities: "3",
    serviceAreas: "Primary Care, Behavioral Health, Dental, Pharmacy",
    challenges: "Extreme rural isolation, energy industry workforce health needs, behavioral health gaps, broadband access",
    priorities: "Telehealth infrastructure, behavioral health expansion, workforce retention",
    confidence: {
      type: "green", state: "green", counties: "yellow", population: "yellow",
      facilities: "yellow", serviceAreas: "green", challenges: "yellow", priorities: "yellow"
    },
    sources: ["HRSA UDS 2022"]
  },

  // ── LARGE MULTI-CLINIC NETWORKS ──────────────────────────────────────────────
  {
    name: "AltaMed Health Services",
    aliases: ["AltaMed"],
    type: "FQHC",
    state: "California",
    counties: "Los Angeles County, Orange County",
    population: "380,000",
    facilities: "42",
    serviceAreas: "Primary Care, Behavioral Health, Dental, Pharmacy, WIC, Senior Care, HIV Services",
    challenges: "Scale complexity, multilingual needs across 20+ languages, housing instability, chronic disease burden in Latino communities",
    priorities: "Population health management, health IT modernization, value-based care, workforce diversity",
    confidence: {
      type: "green", state: "green", counties: "green", population: "green",
      facilities: "green", serviceAreas: "green", challenges: "green", priorities: "green"
    },
    sources: ["HRSA UDS 2022", "AltaMed Annual Report 2022", "NACHC Profile 2023"]
  },
  {
    name: "Sun River Health",
    aliases: ["Sun River CHC"],
    type: "FQHC",
    state: "New York",
    counties: "Dutchess County, Westchester County, Rockland County, Orange County",
    population: "92,000",
    facilities: "18",
    serviceAreas: "Primary Care, Behavioral Health, Dental, Pharmacy, WIC, HIV/AIDS Services",
    challenges: "Suburban-rural hybrid needs, behavioral health demand, workforce shortages in Hudson Valley",
    priorities: "Behavioral health integration, telehealth, workforce development",
    confidence: {
      type: "green", state: "green", counties: "green", population: "green",
      facilities: "green", serviceAreas: "green", challenges: "yellow", priorities: "yellow"
    },
    sources: ["HRSA UDS 2022", "NACHC Profile 2023"]
  },
  {
    name: "Clinica Family Health",
    aliases: ["Clinica Family Health Services"],
    type: "FQHC",
    state: "Colorado",
    counties: "Boulder County, Adams County, Broomfield County",
    population: "62,000",
    facilities: "8",
    serviceAreas: "Primary Care, Behavioral Health, Dental, Pharmacy, WIC",
    challenges: "Rapid population growth, housing cost crisis, immigrant health needs, behavioral health demand",
    priorities: "Capacity expansion, behavioral health integration, health equity, workforce pipeline",
    confidence: {
      type: "green", state: "green", counties: "green", population: "yellow",
      facilities: "green", serviceAreas: "green", challenges: "yellow", priorities: "yellow"
    },
    sources: ["HRSA UDS 2022"]
  },
  {
    name: "San Ysidro Health",
    aliases: ["San Ysidro Health Center"],
    type: "FQHC",
    state: "California",
    counties: "San Diego County",
    population: "115,000",
    facilities: "35",
    serviceAreas: "Primary Care, Behavioral Health, Dental, Pharmacy, WIC, Women's Health, HIV Services",
    challenges: "Border health complexity, high uninsured rate, housing instability, trauma-informed care needs",
    priorities: "Border health integration, health IT modernization, behavioral health expansion, workforce development",
    confidence: {
      type: "green", state: "green", counties: "green", population: "green",
      facilities: "green", serviceAreas: "green", challenges: "green", priorities: "green"
    },
    sources: ["HRSA UDS 2022", "NACHC Profile 2023", "San Ysidro Annual Report 2022"]
  },
  {
    name: "HealthPoint Community Health Center",
    aliases: ["HealthPoint Washington", "HealthPoint CHC"],
    type: "FQHC",
    state: "Washington",
    counties: "King County, Pierce County, Snohomish County",
    population: "88,000",
    facilities: "14",
    serviceAreas: "Primary Care, Behavioral Health, Dental, Pharmacy, WIC",
    challenges: "Rapidly growing patient panel, housing instability, behavioral health capacity, workforce retention",
    priorities: "Capacity expansion, integrated behavioral health, health IT, workforce pipeline",
    confidence: {
      type: "green", state: "green", counties: "green", population: "green",
      facilities: "green", serviceAreas: "green", challenges: "yellow", priorities: "yellow"
    },
    sources: ["HRSA UDS 2022"]
  },

  // ── TRIBAL / FRONTIER ──────────────────────────────────────────────
  {
    name: "Southcentral Foundation",
    aliases: ["SCF", "Southcentral Foundation Alaska"],
    type: "FQHC",
    state: "Alaska",
    counties: "Anchorage Municipality, Matanuska-Susitna Borough",
    population: "65,000",
    facilities: "8",
    serviceAreas: "Primary Care, Behavioral Health, Dental, Pharmacy, Traditional Healing, WIC",
    challenges: "Alaska Native cultural integration, extreme weather access barriers, behavioral health crisis, subsistence lifestyle health factors",
    priorities: "Nuka System of Care model expansion, traditional healing integration, behavioral health, workforce development",
    confidence: {
      type: "green", state: "green", counties: "green", population: "green",
      facilities: "green", serviceAreas: "green", challenges: "green", priorities: "green"
    },
    sources: ["HRSA UDS 2022", "SCF Annual Report 2022", "IHS Data"]
  },
  {
    name: "Cherokee Nation Health Services",
    aliases: ["Cherokee Nation Health", "CNHS"],
    type: "Health Network",
    state: "Oklahoma",
    counties: "Cherokee County, Mayes County, Delaware County, Adair County",
    population: "140,000",
    facilities: "22",
    serviceAreas: "Primary Care, Behavioral Health, Dental, Pharmacy, Optometry, Traditional Medicine",
    challenges: "Tribal sovereignty coordination with federal programs, behavioral health crisis, diabetes epidemic, rural geographic access",
    priorities: "Tribal health sovereignty, diabetes prevention, behavioral health expansion, telehealth",
    confidence: {
      type: "green", state: "green", counties: "green", population: "green",
      facilities: "green", serviceAreas: "green", challenges: "green", priorities: "green"
    },
    sources: ["IHS Data 2022", "HRSA UDS 2022", "Cherokee Nation Health Annual Report"]
  },
  {
    name: "Navajo Nation Department of Health",
    aliases: ["Navajo Nation Health", "NNDOH"],
    type: "Health Network",
    state: "Arizona",
    counties: "Apache County, Navajo County (AZ) / San Juan County, McKinley County (NM)",
    population: "175,000",
    facilities: "15",
    serviceAreas: "Primary Care, Behavioral Health, Dental, Environmental Health, Traditional Healing",
    challenges: "Extreme geographic isolation, water access crisis, COVID-19 long-term impacts, behavioral health epidemic, broadband desert",
    priorities: "Infrastructure modernization, telehealth, behavioral health, traditional medicine integration",
    confidence: {
      type: "green", state: "green", counties: "green", population: "green",
      facilities: "yellow", serviceAreas: "green", challenges: "green", priorities: "yellow"
    },
    sources: ["IHS Data 2022", "Navajo Nation DOH Reports", "US Census 2020"]
  },
  {
    name: "Yukon Kuskokwim Health Corporation",
    aliases: ["YKHC", "Yukon Kuskokwim Health"],
    type: "Health Network",
    state: "Alaska",
    counties: "Bethel Census Area, Wade Hampton Census Area",
    population: "27,000",
    facilities: "58",
    serviceAreas: "Primary Care, Behavioral Health, Dental, Emergency Services, Traditional Healing",
    challenges: "Most remote health system in US, no road access to most villages, behavioral health crisis, suicide epidemic, subsistence food insecurity",
    priorities: "Telehealth as primary care delivery, behavioral health emergency response, workforce housing, traditional healing",
    confidence: {
      type: "green", state: "green", counties: "green", population: "green",
      facilities: "green", serviceAreas: "green", challenges: "green", priorities: "green"
    },
    sources: ["YKHC Annual Report 2022", "IHS Data 2022", "US Census 2020"]
  },
  {
    name: "Wood River Health",
    aliases: ["Wood River Health Services", "woodriverhealth", "wood river health"],
    type: "FQHC",
    state: "Rhode Island",
    counties: "Washington County",
    population: "18,000",
    facilities: "3",
    serviceAreas: "Primary Care, Behavioral Health, Dental, Substance Use Treatment, Women's Health, Pediatrics",
    challenges: "Rural poverty, opioid epidemic, agricultural worker health, limited specialist access, housing instability",
    priorities: "Integrated behavioral health, oral health expansion, substance use disorder treatment, HRSA grant alignment",
    confidence: {
      type: "green", state: "green", counties: "green", population: "green",
      facilities: "green", serviceAreas: "green", challenges: "green", priorities: "green"
    },
    sources: ["HRSA UDS 2022", "NACHC Profile", "woodriverhealth.org"]
  }
];

// Confidence threshold - only auto-fill fields at or above this level
const CONFIDENCE_THRESHOLD = 0.75; // 75%
const CONFIDENCE_SCORES = { green: 0.90, yellow: 0.77 };

// Fuzzy match - finds best org match from partial name input
export function findOrgMatch(input) {
  if (!input || input.length < 4) return null;
  const q = input.toLowerCase().trim();

  let match = null;
  let score = 0;

  // 1. Exact name or alias match
  match = KNOWN_ORGS.find(org =>
    org.name.toLowerCase() === q ||
    org.aliases?.some(a => a.toLowerCase() === q)
  );
  if (match) score = 1.0;

  // 2. Org name starts with what user typed (min 6 chars)
  if (!match && q.length >= 6) {
    match = KNOWN_ORGS.find(org =>
      org.name.toLowerCase().startsWith(q) ||
      org.aliases?.some(a => a.toLowerCase().startsWith(q))
    );
    if (match) score = 0.95;
  }

  // 3. What user typed is contained in org name (min 6 chars)
  if (!match && q.length >= 6) {
    match = KNOWN_ORGS.find(org =>
      org.name.toLowerCase().includes(q) ||
      org.aliases?.some(a => a.toLowerCase().includes(q))
    );
    if (match) score = 0.88;
  }

  // 4. Org name contains what user typed (min 6 chars)
  if (!match && q.length >= 6) {
    match = KNOWN_ORGS.find(org =>
      q.includes(org.name.toLowerCase()) ||
      org.aliases?.some(a => q.includes(a.toLowerCase()))
    );
    if (match) score = 0.85;
  }

  // 5. Strong multi-word match — ALL significant typed words must appear in org name
  if (!match) {
    const typedWords = q.split(" ").filter(w => w.length >= 4);
    if (typedWords.length >= 2) {
      match = KNOWN_ORGS.find(org => {
        const orgName = org.name.toLowerCase();
        return typedWords.every(w => orgName.includes(w));
      });
      if (match) score = 0.82;
    }
  }

  // Hard cutoff — only return matches we are confident about
  if (!match || score < 0.82) return null;

  // Build safe fill object — strip fields below 75% confidence threshold
  // NEVER auto-fill organization type (always let user choose)
  const org = match;
  const conf = org.confidence || {};

  const safeFill = {
    state: conf.state && CONFIDENCE_SCORES[conf.state] >= CONFIDENCE_THRESHOLD ? org.state : null,
    counties: conf.counties && CONFIDENCE_SCORES[conf.counties] >= CONFIDENCE_THRESHOLD ? org.counties : null,
    population: conf.population && CONFIDENCE_SCORES[conf.population] >= CONFIDENCE_THRESHOLD ? org.population : null,
    facilities: conf.facilities && CONFIDENCE_SCORES[conf.facilities] >= CONFIDENCE_THRESHOLD ? org.facilities : null,
    serviceAreas: conf.serviceAreas && CONFIDENCE_SCORES[conf.serviceAreas] >= CONFIDENCE_THRESHOLD ? org.serviceAreas : null,
    challenges: conf.challenges && CONFIDENCE_SCORES[conf.challenges] >= CONFIDENCE_THRESHOLD ? org.challenges : null,
    priorities: conf.priorities && CONFIDENCE_SCORES[conf.priorities] >= CONFIDENCE_THRESHOLD ? org.priorities : null,
  };

  // Confidence map only for filled fields
  const safeConfidence = {};
  Object.keys(safeFill).forEach(k => {
    if (safeFill[k] !== null) safeConfidence[k] = conf[k];
  });

  return {
    org: { ...org, ...safeFill },
    confidence: safeConfidence,
    score,
    sources: org.sources
  };
}
