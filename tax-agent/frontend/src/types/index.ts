// Tax Agent Types

export type FilingStatus =
  | 'single'
  | 'married_filing_jointly'
  | 'married_filing_separately'
  | 'head_of_household'
  | 'qualifying_widow';

export const FILING_STATUS_LABELS: Record<FilingStatus, string> = {
  single: 'Single',
  married_filing_jointly: 'Married Filing Jointly',
  married_filing_separately: 'Married Filing Separately',
  head_of_household: 'Head of Household',
  qualifying_widow: 'Qualifying Widow(er)',
};

export interface TaxInput {
  first_name: string;
  last_name: string;
  ssn_last4: string;
  tax_year: number;
  filing_status: FilingStatus;

  wages_salary: number;
  interest_income: number;
  dividend_income: number;
  capital_gains: number;
  other_income: number;

  use_standard_deduction: boolean;
  itemized_deductions: number;
  student_loan_interest: number;
  retirement_contributions: number;

  dependents: number;
  child_tax_credit_eligible: boolean;
  earned_income_credit_eligible: boolean;

  federal_tax_withheld: number;
  state_tax_withheld: number;
}

export interface BracketBreakdown {
  rate: string;
  income_in_bracket: number;
  tax: number;
  range: string;
}

export interface TaxResult {
  filer_name: string;
  filing_status: string;
  tax_year: number;

  gross_income: number;
  adjustments: number;
  adjusted_gross_income: number;
  deduction_type: string;
  deduction_amount: number;
  taxable_income: number;

  income_tax: number;
  marginal_rate: number;
  effective_rate: number;
  child_tax_credit: number;
  earned_income_credit: number;
  total_credits: number;
  total_tax: number;

  federal_tax_withheld: number;
  tax_owed: number;
  refund_due: number;
  balance: number;

  bracket_breakdown: BracketBreakdown[];
  form_1040: Record<string, number>;
}

export interface ValidationResponse {
  valid: boolean;
  warnings: string[];
}

// Navigation types (not needed for web, keeping for reference or deleting if preferred)
// Using react-router-dom instead
