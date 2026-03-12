"""
AI Tax Return Agent - FastAPI Backend
GreenGrowth CPAs Case Study
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, validator
from typing import Optional
from enum import Enum
import math

app = FastAPI(
    title="AI Tax Return Agent API",
    description="Backend for GreenGrowth CPAs AI Tax Return Agent prototype",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, restrict to your app's origin
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── Enums ────────────────────────────────────────────────────────────────────

class FilingStatus(str, Enum):
    single = "single"
    married_filing_jointly = "married_filing_jointly"
    married_filing_separately = "married_filing_separately"
    head_of_household = "head_of_household"
    qualifying_widow = "qualifying_widow"

# ─── Models ───────────────────────────────────────────────────────────────────

class TaxInput(BaseModel):
    # Filer info
    first_name: str = Field(..., min_length=1, max_length=50)
    last_name: str = Field(..., min_length=1, max_length=50)
    ssn_last4: str = Field(..., min_length=4, max_length=4, pattern=r"^\d{4}$")
    tax_year: int = Field(default=2024, ge=2020, le=2025)
    filing_status: FilingStatus

    # Income
    wages_salary: float = Field(..., ge=0, description="W-2 wages and salary")
    interest_income: float = Field(default=0.0, ge=0)
    dividend_income: float = Field(default=0.0, ge=0)
    capital_gains: float = Field(default=0.0)
    other_income: float = Field(default=0.0, ge=0)

    # Deductions
    use_standard_deduction: bool = Field(default=True)
    itemized_deductions: float = Field(default=0.0, ge=0)
    student_loan_interest: float = Field(default=0.0, ge=0, le=2500)
    retirement_contributions: float = Field(default=0.0, ge=0)

    # Credits
    dependents: int = Field(default=0, ge=0, le=10)
    child_tax_credit_eligible: bool = Field(default=False)
    earned_income_credit_eligible: bool = Field(default=False)

    # Withholding
    federal_tax_withheld: float = Field(default=0.0, ge=0)
    state_tax_withheld: float = Field(default=0.0, ge=0)

    @validator("ssn_last4")
    def validate_ssn(cls, v):
        if not v.isdigit():
            raise ValueError("SSN last 4 must be digits only")
        return v

    @validator("itemized_deductions")
    def validate_itemized(cls, v, values):
        if v > 0 and values.get("use_standard_deduction"):
            raise ValueError("Cannot have itemized deductions when using standard deduction")
        return v


class TaxBracket(BaseModel):
    min_income: float
    max_income: Optional[float]
    rate: float


class TaxResult(BaseModel):
    # Input summary
    filer_name: str
    filing_status: str
    tax_year: int

    # Income
    gross_income: float
    adjustments: float
    adjusted_gross_income: float
    deduction_type: str
    deduction_amount: float
    taxable_income: float

    # Tax computation
    income_tax: float
    marginal_rate: float
    effective_rate: float
    child_tax_credit: float
    earned_income_credit: float
    total_credits: float
    total_tax: float

    # Withholding & refund
    federal_tax_withheld: float
    tax_owed: float
    refund_due: float
    balance: float  # positive = owe, negative = refund

    # Brackets breakdown
    bracket_breakdown: list[dict]

    # Form data (mock 1040 fields)
    form_1040: dict


# ─── Tax Calculation Engine ───────────────────────────────────────────────────

# 2024 Tax Brackets
TAX_BRACKETS = {
    FilingStatus.single: [
        {"min": 0,       "max": 11600,   "rate": 0.10},
        {"min": 11600,   "max": 47150,   "rate": 0.12},
        {"min": 47150,   "max": 100525,  "rate": 0.22},
        {"min": 100525,  "max": 191950,  "rate": 0.24},
        {"min": 191950,  "max": 243725,  "rate": 0.32},
        {"min": 243725,  "max": 609350,  "rate": 0.35},
        {"min": 609350,  "max": None,    "rate": 0.37},
    ],
    FilingStatus.married_filing_jointly: [
        {"min": 0,       "max": 23200,   "rate": 0.10},
        {"min": 23200,   "max": 94300,   "rate": 0.12},
        {"min": 94300,   "max": 201050,  "rate": 0.22},
        {"min": 201050,  "max": 383900,  "rate": 0.24},
        {"min": 383900,  "max": 487450,  "rate": 0.32},
        {"min": 487450,  "max": 731200,  "rate": 0.35},
        {"min": 731200,  "max": None,    "rate": 0.37},
    ],
    FilingStatus.married_filing_separately: [
        {"min": 0,       "max": 11600,   "rate": 0.10},
        {"min": 11600,   "max": 47150,   "rate": 0.12},
        {"min": 47150,   "max": 100525,  "rate": 0.22},
        {"min": 100525,  "max": 191950,  "rate": 0.24},
        {"min": 191950,  "max": 243725,  "rate": 0.32},
        {"min": 243725,  "max": 365600,  "rate": 0.35},
        {"min": 365600,  "max": None,    "rate": 0.37},
    ],
    FilingStatus.head_of_household: [
        {"min": 0,       "max": 16550,   "rate": 0.10},
        {"min": 16550,   "max": 63100,   "rate": 0.12},
        {"min": 63100,   "max": 100500,  "rate": 0.22},
        {"min": 100500,  "max": 191950,  "rate": 0.24},
        {"min": 191950,  "max": 243700,  "rate": 0.32},
        {"min": 243700,  "max": 609350,  "rate": 0.35},
        {"min": 609350,  "max": None,    "rate": 0.37},
    ],
    FilingStatus.qualifying_widow: [
        {"min": 0,       "max": 23200,   "rate": 0.10},
        {"min": 23200,   "max": 94300,   "rate": 0.12},
        {"min": 94300,   "max": 201050,  "rate": 0.22},
        {"min": 201050,  "max": 383900,  "rate": 0.24},
        {"min": 383900,  "max": 487450,  "rate": 0.32},
        {"min": 487450,  "max": 731200,  "rate": 0.35},
        {"min": 731200,  "max": None,    "rate": 0.37},
    ],
}

# 2024 Standard Deductions
STANDARD_DEDUCTIONS = {
    FilingStatus.single: 14600,
    FilingStatus.married_filing_jointly: 29200,
    FilingStatus.married_filing_separately: 14600,
    FilingStatus.head_of_household: 21900,
    FilingStatus.qualifying_widow: 29200,
}


def calculate_progressive_tax(taxable_income: float, brackets: list[dict]) -> tuple[float, float, list[dict]]:
    """Calculate progressive tax. Returns (total_tax, marginal_rate, bracket_breakdown)."""
    total_tax = 0.0
    marginal_rate = 0.0
    breakdown = []

    for bracket in brackets:
        if taxable_income <= 0:
            break

        b_min = bracket["min"]
        b_max = bracket["max"]
        rate = bracket["rate"]

        if taxable_income <= b_min:
            break

        income_in_bracket = min(taxable_income, b_max) - b_min if b_max else taxable_income - b_min
        income_in_bracket = max(0, income_in_bracket)

        tax_in_bracket = income_in_bracket * rate
        total_tax += tax_in_bracket
        marginal_rate = rate

        if income_in_bracket > 0:
            breakdown.append({
                "rate": f"{int(rate * 100)}%",
                "income_in_bracket": round(income_in_bracket, 2),
                "tax": round(tax_in_bracket, 2),
                "range": f"${b_min:,.0f} – {'∞' if not b_max else f'${b_max:,.0f}'}"
            })

    return round(total_tax, 2), marginal_rate, breakdown


def calculate_child_tax_credit(data: TaxInput, agi: float) -> float:
    """Calculate child tax credit (simplified 2024 rules)."""
    if not data.child_tax_credit_eligible or data.dependents == 0:
        return 0.0

    credit_per_child = 2000.0
    base_credit = min(data.dependents, 3) * credit_per_child  # simplified cap

    # Phase-out thresholds
    phase_out = {
        FilingStatus.married_filing_jointly: 400000,
        FilingStatus.married_filing_separately: 200000,
    }.get(data.filing_status, 200000)

    if agi > phase_out:
        reduction = math.ceil((agi - phase_out) / 2500) * 50
        base_credit = max(0, base_credit - reduction)

    return round(base_credit, 2)


def calculate_earned_income_credit(data: TaxInput, agi: float) -> float:
    """Simplified EITC calculation."""
    if not data.earned_income_credit_eligible:
        return 0.0

    # Very simplified EITC table (2024)
    eitc_table = {
        0: {"max_credit": 632,   "phase_out_start": 10330,  "phase_out_end": 17640},
        1: {"max_credit": 4213,  "phase_out_start": 22720,  "phase_out_end": 46560},
        2: {"max_credit": 6960,  "phase_out_start": 22720,  "phase_out_end": 52918},
        3: {"max_credit": 7830,  "phase_out_start": 22720,  "phase_out_end": 56838},
    }

    num_children = min(data.dependents, 3)
    table = eitc_table[num_children]

    if agi >= table["phase_out_end"]:
        return 0.0
    if agi <= table["phase_out_start"]:
        return table["max_credit"]

    # Linear phase-out
    phase_out_range = table["phase_out_end"] - table["phase_out_start"]
    reduction = ((agi - table["phase_out_start"]) / phase_out_range) * table["max_credit"]
    return round(max(0, table["max_credit"] - reduction), 2)


# ─── Routes ───────────────────────────────────────────────────────────────────

@app.get("/")
def root():
    return {"message": "AI Tax Return Agent API", "version": "1.0.0", "status": "operational"}


@app.get("/health")
def health():
    return {"status": "healthy"}


@app.get("/tax-brackets/{filing_status}")
def get_tax_brackets(filing_status: FilingStatus):
    """Return the tax brackets for a given filing status."""
    brackets = TAX_BRACKETS.get(filing_status)
    if not brackets:
        raise HTTPException(status_code=404, detail="Filing status not found")
    return {
        "filing_status": filing_status,
        "standard_deduction": STANDARD_DEDUCTIONS[filing_status],
        "brackets": brackets
    }


@app.post("/calculate-tax", response_model=TaxResult)
def calculate_tax(data: TaxInput):
    """
    Main tax calculation endpoint.
    Accepts user input and returns a full tax return result.
    """

    # 1. Gross Income
    gross_income = (
        data.wages_salary
        + data.interest_income
        + data.dividend_income
        + max(0, data.capital_gains)  # losses limited
        + data.other_income
    )

    # 2. Adjustments (above-the-line deductions)
    adjustments = data.student_loan_interest + data.retirement_contributions
    agi = max(0, gross_income - adjustments)

    # 3. Deductions
    standard_ded = STANDARD_DEDUCTIONS[data.filing_status]
    if data.use_standard_deduction:
        deduction_amount = standard_ded
        deduction_type = "Standard Deduction"
    else:
        deduction_amount = max(data.itemized_deductions, standard_ded)
        deduction_type = "Itemized Deductions" if data.itemized_deductions > standard_ded else "Standard Deduction (higher than itemized)"

    taxable_income = max(0, agi - deduction_amount)

    # 4. Tax Calculation
    brackets = TAX_BRACKETS[data.filing_status]
    income_tax, marginal_rate, bracket_breakdown = calculate_progressive_tax(taxable_income, brackets)

    # 5. Credits
    child_credit = calculate_child_tax_credit(data, agi)
    eitc = calculate_earned_income_credit(data, agi)
    total_credits = child_credit + eitc

    # 6. Total Tax
    total_tax = max(0, income_tax - total_credits)

    # 7. Effective Rate
    effective_rate = (total_tax / gross_income) if gross_income > 0 else 0

    # 8. Refund or Owed
    balance = total_tax - data.federal_tax_withheld  # positive = owe, negative = refund
    tax_owed = max(0, balance)
    refund_due = max(0, -balance)

    # 9. Build Form 1040 mock fields
    form_1040 = {
        "line_1a_wages": round(data.wages_salary, 2),
        "line_2b_ordinary_dividends": round(data.dividend_income, 2),
        "line_2b_interest": round(data.interest_income, 2),
        "line_7_capital_gains": round(data.capital_gains, 2),
        "line_8_other_income": round(data.other_income, 2),
        "line_9_total_income": round(gross_income, 2),
        "line_10_adjustments": round(adjustments, 2),
        "line_11_agi": round(agi, 2),
        "line_12_standard_deduction": round(deduction_amount, 2),
        "line_15_taxable_income": round(taxable_income, 2),
        "line_16_tax": round(income_tax, 2),
        "line_19_child_tax_credit": round(child_credit, 2),
        "line_27_eitc": round(eitc, 2),
        "line_24_total_tax": round(total_tax, 2),
        "line_25a_withholding": round(data.federal_tax_withheld, 2),
        "line_35a_refund": round(refund_due, 2),
        "line_37_amount_owed": round(tax_owed, 2),
    }

    return TaxResult(
        filer_name=f"{data.first_name} {data.last_name}",
        filing_status=data.filing_status.value.replace("_", " ").title(),
        tax_year=data.tax_year,
        gross_income=round(gross_income, 2),
        adjustments=round(adjustments, 2),
        adjusted_gross_income=round(agi, 2),
        deduction_type=deduction_type,
        deduction_amount=round(deduction_amount, 2),
        taxable_income=round(taxable_income, 2),
        income_tax=round(income_tax, 2),
        marginal_rate=marginal_rate,
        effective_rate=round(effective_rate, 4),
        child_tax_credit=round(child_credit, 2),
        earned_income_credit=round(eitc, 2),
        total_credits=round(total_credits, 2),
        total_tax=round(total_tax, 2),
        federal_tax_withheld=round(data.federal_tax_withheld, 2),
        tax_owed=round(tax_owed, 2),
        refund_due=round(refund_due, 2),
        balance=round(balance, 2),
        bracket_breakdown=bracket_breakdown,
        form_1040=form_1040,
    )


@app.post("/validate-input")
def validate_input(data: TaxInput):
    """Validate user input without running the full calculation."""
    warnings = []

    if data.wages_salary > 1_000_000:
        warnings.append("High income detected — consider consulting a tax professional.")
    if data.retirement_contributions > 23000:
        warnings.append("401(k) contribution limit is $23,000 for 2024.")
    if data.student_loan_interest > 2500:
        warnings.append("Student loan interest deduction is capped at $2,500.")

    return {"valid": True, "warnings": warnings}
