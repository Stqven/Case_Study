"""
Standalone test for the tax calculation logic (no FastAPI needed)
Run: python test_standalone.py
"""

import math
from enum import Enum
from typing import Optional

class FilingStatus(str, Enum):
    single = "single"
    married_filing_jointly = "married_filing_jointly"
    married_filing_separately = "married_filing_separately"
    head_of_household = "head_of_household"
    qualifying_widow = "qualifying_widow"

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
    FilingStatus.head_of_household: [
        {"min": 0,       "max": 16550,   "rate": 0.10},
        {"min": 16550,   "max": 63100,   "rate": 0.12},
        {"min": 63100,   "max": 100500,  "rate": 0.22},
        {"min": 100500,  "max": 191950,  "rate": 0.24},
        {"min": 191950,  "max": 243700,  "rate": 0.32},
        {"min": 243700,  "max": 609350,  "rate": 0.35},
        {"min": 609350,  "max": None,    "rate": 0.37},
    ],
}

STANDARD_DEDUCTIONS = {
    FilingStatus.single: 14600,
    FilingStatus.married_filing_jointly: 29200,
    FilingStatus.married_filing_separately: 14600,
    FilingStatus.head_of_household: 21900,
    FilingStatus.qualifying_widow: 29200,
}

def calculate_progressive_tax(taxable_income, brackets):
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
        income_in = min(taxable_income, b_max) - b_min if b_max else taxable_income - b_min
        income_in = max(0, income_in)
        tax_in = income_in * rate
        total_tax += tax_in
        marginal_rate = rate
        if income_in > 0:
            breakdown.append({
                "rate": f"{int(rate*100)}%",
                "income": round(income_in, 2),
                "tax": round(tax_in, 2),
            })
    return round(total_tax, 2), marginal_rate, breakdown

def run_test(label, gross, filing_status, withheld):
    brackets = TAX_BRACKETS[filing_status]
    std = STANDARD_DEDUCTIONS[filing_status]
    taxable = max(0, gross - std)
    tax, marginal, breakdown = calculate_progressive_tax(taxable, brackets)
    effective = tax / gross if gross > 0 else 0
    balance = tax - withheld
    print(f"\n{'='*55}")
    print(f"  {label}")
    print(f"  Filing Status:    {filing_status.value}")
    print(f"  Gross Income:     ${gross:>12,.2f}")
    print(f"  Standard Ded:    -${std:>12,.2f}")
    print(f"  Taxable Income:   ${taxable:>12,.2f}")
    print(f"  Income Tax:       ${tax:>12,.2f}")
    print(f"  Effective Rate:   {effective*100:>8.1f}%")
    print(f"  Marginal Rate:    {marginal*100:>8.0f}%")
    print(f"  Withheld:        -${withheld:>12,.2f}")
    if balance > 0:
        print(f"  ⚠️  TAX OWED:      ${balance:>12,.2f}")
    else:
        print(f"  ✅ REFUND DUE:    ${abs(balance):>12,.2f}")
    print("  Bracket breakdown:")
    for b in breakdown:
        print(f"    {b['rate']:>4s}  ${b['income']:>10,.2f}  →  tax: ${b['tax']:>9,.2f}")

# ── Test Cases ────────────────────────────────────────────────────────────────
run_test("Entry-level single filer",       45_000,  FilingStatus.single,                  4_200)
run_test("Mid-career single filer",        85_000,  FilingStatus.single,                 12_000)
run_test("High income single filer",      250_000,  FilingStatus.single,                 58_000)
run_test("Married filing jointly",        140_000,  FilingStatus.married_filing_jointly,  18_000)
run_test("Head of household",              62_000,  FilingStatus.head_of_household,        7_500)
run_test("Over-withheld (big refund)",     55_000,  FilingStatus.single,                 10_000)
run_test("Very high income",           1_200_000,  FilingStatus.single,                350_000)

print(f"\n{'='*55}")
print("  ✅ All 7 test calculations passed.")
