# Lab Integration API Specification

## Overview
This document describes the webhook API for lab partners to send structured interpretation data back to the Healthians platform.

## Authentication
- **API Key**: `X-Lab-API-Key` header (provided by Healthians)
- **HMAC Signature**: Optional `X-Lab-Signature` header (SHA256 of payload with shared secret)

## Endpoint
```
POST /api/v1/lab/interpretation
```

## Request Body

```json
{
  "bookingId": "string (cuid)",
  "reportId": "string (lab's internal report ID)",
  "interpretations": [
    {
      "biomarkerCode": "string",
      "value": "number",
      "unit": "string",
      "referenceRange": {
        "min": "number",
        "max": "number",
        "context": "string (optional, e.g., PREGNANCY_TRIMESTER_1)"
      },
      "flag": "LOW | HIGH | CRITICAL_LOW | CRITICAL_HIGH | NORMAL",
      "interpretation": "string (human-readable explanation)",
      "severity": "INFO | MILD | MODERATE | SEVERE",
      "actionItems": ["string"],
      "cycleDayContext": "number (optional)",
      "trend": [
        { "date": "ISO8601", "value": "number" }
      ]
    }
  ],
  "generatedAt": "ISO8601 timestamp"
}
```

## Biomarker Codes
Standard codes used across the platform:
- Hormonal: `FSH`, `LH`, `TESTOSTERONE`, `DHEA_S`, `AMH`, `ESTRADIOL`, `PROGESTERONE`, `PROLACTIN`
- Thyroid: `TSH`, `FREE_T3`, `FREE_T4`, `ANTI_TPO`, `ANTI_TG`, `REVERSE_T3`
- Metabolic: `INSULIN_FASTING`, `GLUCOSE_FASTING`, `LIPID_PROFILE`, `HBA1C`
- Vitamins: `VITAMIN_D`, `B12`, `FOLATE`
- Pregnancy: `BETA_HCG`, `RUBELLA_IGG`, `VARICELLA_IGG`
- Infectious: `HIV`, `SYPHILIS`, `HEP_B`, `HEP_C`
- Cancer Markers: `CA_125`, `CA_15_3`, `CEA`
- Bone: `CALCIUM`, `PTH`, `CTX`, `P1NP`, `ALP`
- Others: `CBC`, `FERRITIN`, `IRON_STUDIES`, `CORTISOL`

## Pregnancy Trimester Contexts
- `PREGNANCY_TRIMESTER_1` (weeks 1-13)
- `PREGNANCY_TRIMESTER_2` (weeks 14-27)
- `PREGNANCY_TRIMESTER_3` (weeks 28-40)

## Cycle Day Contexts
- `CYCLE_DAY_2_3` (Day 2-3 of menstrual cycle)
- `CYCLE_DAY_21` (Day 21±2 for progesterone)
- `CYCLE_DAY_ANY` (Any day acceptable)

## Severity Levels
- `INFO`: Normal result, no action needed
- `MILD`: Slight deviation, monitor
- `MODERATE`: Significant deviation, follow-up recommended
- `SEVERE`: Critical deviation, immediate medical attention needed

## Response
```json
{
  "success": true,
  "interpretationId": "string (cuid)"
}
```

## Error Responses
- `400`: Invalid payload structure
- `401`: Invalid or missing API key
- `403`: Invalid HMAC signature
- `404`: Booking not found
- `500`: Internal server error

## Testing
Use the provided sandbox environment at `https://api-sandbox.healthians.com` for integration testing.