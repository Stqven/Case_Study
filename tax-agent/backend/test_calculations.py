"""
Test the Tax Calculation Engine directly (no server needed)
Run: python test_calculations.py
"""

import sys
sys.path.insert(0, '.')
from main import calculate_progressive_tax, TAX_BRACKETS, STANDARD_DEDUCTIONS, FilingStatus

def run_test(label, gross, filing_status, withheld, std_ded=True):
    brackets = TAX_BRACKETS[filing_status]
    std = STANDARD_DEDUCTIONS[filing_status]
    taxable = max(0, gross - std)
    tax, marginal, breakdown = calculate_progressive_tax(taxable, brackets)
    balance = tax - withheld
    print(f"\n{'='*50}")
    print(f"  {label}")
    print(f"  Filing: {filing_status.value}")
    print(f"  Gross Income:     ${gross:>10,.2f}")
    print(f"  Standard Ded:    -${std:>10,.2f}")
    print(f"  Taxable Income:   ${taxable:>10,.2f}")
    print(f"  Income Tax:       ${tax:>10,.2f}")
    print(f"  Marginal Rate:    {marginal*100:.0f}%")
    print(f"  Withheld:        -${withheld:>10,.2f}")
    if balance > 0:
        print(f"  TAX OWED:         ${balance:>10,.2f}")
    else:
        print(f"  REFUND DUE:       ${abs(balance):>10,.2f}")

# Test cases
run_test("Entry-level, single",       45_000,  FilingStatus.single,                    4_200)
run_test("Mid-career, single",        85_000,  FilingStatus.single,                    12_000)
run_test("High income, single",      250_000,  FilingStatus.single,                    58_000)
run_test("Married, dual income",     140_000,  FilingStatus.married_filing_jointly,    18_000)
run_test("Head of household",         62_000,  FilingStatus.head_of_household,          7_500)
run_test("Over-withheld (refund)",    55_000,  FilingStatus.single,                    10_000)

print("\n✅ All test calculations complete.")
