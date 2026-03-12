import React, { createContext, useContext, useState, ReactNode } from 'react';
import { TaxInput, FilingStatus } from '../types';

const DEFAULT_FORM: TaxInput = {
  first_name: '',
  last_name: '',
  ssn_last4: '',
  tax_year: 2024,
  filing_status: 'single' as FilingStatus,

  wages_salary: 0,
  interest_income: 0,
  dividend_income: 0,
  capital_gains: 0,
  other_income: 0,

  use_standard_deduction: true,
  itemized_deductions: 0,
  student_loan_interest: 0,
  retirement_contributions: 0,

  dependents: 0,
  child_tax_credit_eligible: false,
  earned_income_credit_eligible: false,

  federal_tax_withheld: 0,
  state_tax_withheld: 0,
};

interface FormContextType {
  formData: TaxInput;
  updateForm: (fields: Partial<TaxInput>) => void;
  resetForm: () => void;
}

const FormContext = createContext<FormContextType | undefined>(undefined);

export function FormProvider({ children }: { children: ReactNode }) {
  const [formData, setFormData] = useState<TaxInput>(DEFAULT_FORM);

  const updateForm = (fields: Partial<TaxInput>) => {
    setFormData(prev => ({ ...prev, ...fields }));
  };

  const resetForm = () => setFormData(DEFAULT_FORM);

  return (
    <FormContext.Provider value={{ formData, updateForm, resetForm }}>
      {children}
    </FormContext.Provider>
  );
}

export function useForm() {
  const ctx = useContext(FormContext);
  if (!ctx) throw new Error('useForm must be used within FormProvider');
  return ctx;
}
