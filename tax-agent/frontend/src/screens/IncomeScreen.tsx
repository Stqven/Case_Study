import { useNavigate } from 'react-router-dom';
import { useForm } from '../utils/FormContext';
import {
  StepHeader,
  CurrencyField,
  Button,
  Card,
  SectionTitle,
  Container,
  ScrollArea
} from '../components/UI';

export default function IncomeScreen() {
  const navigate = useNavigate();
  const { formData, updateForm } = useForm();

  const totalIncome =
    formData.wages_salary +
    formData.interest_income +
    formData.dividend_income +
    formData.capital_gains +
    formData.other_income;

  const fmt = (n: number) =>
    n.toLocaleString('en-US', { style: 'currency', currency: 'USD' });

  return (
    <Container>
      <ScrollArea>
        <StepHeader
          step={2}
          total={5}
          title="Income"
          subtitle="Enter all income sources for 2024"
        />

        <Card>
          <SectionTitle title="Earned Income" icon="💼" />
          <CurrencyField
            label="Wages, Salaries, Tips (W-2)"
            value={formData.wages_salary}
            onChange={v => updateForm({ wages_salary: v })}
            hint="Box 1 on your W-2"
          />
          <CurrencyField
            label="Other Income"
            value={formData.other_income}
            onChange={v => updateForm({ other_income: v })}
            hint="Freelance, side jobs, etc."
          />
        </Card>

        <Card>
          <SectionTitle title="Investment Income" icon="📈" />
          <CurrencyField
            label="Interest Income (1099-INT)"
            value={formData.interest_income}
            onChange={v => updateForm({ interest_income: v })}
          />
          <CurrencyField
            label="Ordinary Dividends (1099-DIV)"
            value={formData.dividend_income}
            onChange={v => updateForm({ dividend_income: v })}
          />
          <CurrencyField
            label="Capital Gains / (Losses)"
            value={formData.capital_gains}
            onChange={v => updateForm({ capital_gains: v })}
            hint="Net amount — negative for losses"
            allowNegative
          />
        </Card>

        {totalIncome > 0 && (
          <div className="bg-primary rounded-xl p-4 flex justify-between items-center mb-4">
            <span className="text-white/80 text-sm font-semibold">Total Gross Income</span>
            <span className="text-white text-xl font-extrabold">{fmt(totalIncome)}</span>
          </div>
        )}

        <Button title="Continue to Deductions →" onClick={() => navigate('/deductions')} />
        <Button title="Back" onClick={() => navigate('/personal-info')} variant="ghost" className="mt-1" />
      </ScrollArea>
    </Container>
  );
}
