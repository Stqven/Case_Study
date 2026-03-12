import { useNavigate } from 'react-router-dom';
import { useForm } from '../utils/FormContext';
import {
  StepHeader,
  CurrencyField,
  ToggleRow,
  Button,
  Card,
  SectionTitle,
  Container,
  ScrollArea,
  Divider
} from '../components/UI';

export default function DeductionsScreen() {
  const navigate = useNavigate();
  const { formData, updateForm } = useForm();

  return (
    <Container>
      <ScrollArea>
        <StepHeader
          step={3}
          total={5}
          title="Deductions"
          subtitle="Lower your taxable income"
        />

        <Card>
          <SectionTitle title="Standard vs Itemized" icon="⚖️" />
          <ToggleRow
            label="Use Standard Deduction"
            value={formData.use_standard_deduction}
            onChange={v => updateForm({ use_standard_deduction: v })}
            hint="Recommended for most taxpayers ($14,600+)"
          />

          {!formData.use_standard_deduction && (
            <div className="mt-2 animate-in fade-in slide-in-from-top-2 duration-300">
              <Divider />
              <CurrencyField
                label="Total Itemized Deductions"
                value={formData.itemized_deductions}
                onChange={v => updateForm({ itemized_deductions: v })}
                hint="Mortgage interest, state taxes, charity, etc."
              />
            </div>
          )}
        </Card>

        <Card>
          <SectionTitle title="Adjustments" icon="🔧" />
          <CurrencyField
            label="Student Loan Interest"
            value={formData.student_loan_interest}
            onChange={v => updateForm({ student_loan_interest: v })}
            hint="Capped at $2,500"
          />
          <CurrencyField
            label="Retirement Contributions"
            value={formData.retirement_contributions}
            onChange={v => updateForm({ retirement_contributions: v })}
            hint="Traditional IRA or 401(k)"
          />
        </Card>

        <Button title="Continue to Credits →" onClick={() => navigate('/credits')} />
        <Button title="Back" onClick={() => navigate('/income')} variant="ghost" className="mt-1" />
      </ScrollArea>
    </Container>
  );
}
