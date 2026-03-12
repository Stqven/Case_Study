# 🌱 AI Tax Return Agent — GreenGrowth CPAs
**Case Study Prototype** | React Native (TypeScript) + FastAPI

---

## Architecture Overview

```
tax-agent/
├── backend/                   # FastAPI Python server
│   ├── main.py                # API routes + tax calculation engine
│   ├── requirements.txt       # Python dependencies
│   ├── test_standalone.py     # Unit tests (no server needed)
│   └── test_calculations.py  # Integration tests
│
└── frontend/                  # React Native (Expo) TypeScript app
    ├── App.tsx                # Root component + FormProvider
    ├── package.json
    ├── tsconfig.json
    └── src/
        ├── types/index.ts     # Shared TypeScript types
        ├── utils/
        │   ├── api.ts         # API service layer
        │   └── FormContext.tsx# Multi-step form state (React Context)
        ├── components/
        │   └── UI.tsx         # Reusable design system components
        ├── navigation/
        │   └── AppNavigator.tsx
        └── screens/
            ├── WelcomeScreen.tsx
            ├── PersonalInfoScreen.tsx   # Step 1
            ├── IncomeScreen.tsx         # Step 2
            ├── DeductionsScreen.tsx     # Step 3
            ├── CreditsScreen.tsx        # Step 4
            ├── WithholdingScreen.tsx    # Step 5 + Submit
            ├── ResultsScreen.tsx        # Tax results + bracket breakdown
            └── Form1040Screen.tsx       # Mock 1040 form
```

---

## Quick Start

### 1. Backend (FastAPI)

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

API docs available at: http://localhost:8000/docs

#### Key Endpoints
| Method | Path | Description |
|--------|------|-------------|
| GET | `/` | API health info |
| GET | `/health` | Health check |
| GET | `/tax-brackets/{filing_status}` | Get 2024 tax brackets |
| POST | `/validate-input` | Validate form input |
| POST | `/calculate-tax` | Full tax calculation |

### 2. Frontend (React Native / Expo)

```bash
cd frontend
npm install
npx run dev
```



### Run Tax Logic Tests (no server required)

```bash
cd backend
python test_standalone.py
python test_calculations.py

```

---

## Tax Calculation Engine

### 2024 IRS Tax Brackets (Single Filer)
| Rate | Income Range |
|------|-------------|
| 10% | $0 – $11,600 |
| 12% | $11,601 – $47,150 |
| 22% | $47,151 – $100,525 |
| 24% | $100,526 – $191,950 |
| 32% | $191,951 – $243,725 |
| 35% | $243,726 – $609,350 |
| 37% | Over $609,350 |

All five filing statuses supported with their respective brackets and standard deductions.

### Calculation Flow
```
Gross Income
  – Above-the-line Adjustments (student loan interest, retirement contributions)
= Adjusted Gross Income (AGI)
  – Standard or Itemized Deduction
= Taxable Income
  → Progressive tax via brackets
  – Tax Credits (Child Tax Credit, EITC)
= Total Tax
  – Federal Tax Withheld
= Refund Due (or Amount Owed)
```

---

## User Flow (5 Steps)

1. **Personal Info** — Name, SSN last 4, filing status
2. **Income** — W-2 wages, interest, dividends, capital gains, other
3. **Deductions** — Standard vs. itemized, student loan interest, retirement contributions
4. **Credits** — Dependents, Child Tax Credit, EITC
5. **Withholding** — Federal/state withheld → Submit → Results

---


## Limitations & Future Enhancements

**Current Limitations:**
- Federal tax only (no state tax calculation)

**Potential Enhancements:**
- W-2 / 1099 PDF import via OCR
- AI chat assistant for tax questions


---

## Sample Test Results (tests that I ran in order to make sure it was working)

```
Entry-level single ($45k income):
  Taxable Income: $30,400  |  Tax: $3,416  |  Refund: $784

Mid-career single ($85k):
  Taxable Income: $70,400  |  Tax: $10,541  |  Refund: $1,459

High income single ($250k):
  Taxable Income: $235,400  |  Tax: $53,014  |  Refund: $4,985

Married filing jointly ($140k):
  Taxable Income: $110,800  |  Tax: $14,482  |  Refund: $3,518
```

---
