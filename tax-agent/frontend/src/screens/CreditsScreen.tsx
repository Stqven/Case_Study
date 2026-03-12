import { useNavigate } from 'react-router-dom';
import { useForm } from '../utils/FormContext';
import {
  StepHeader,
  ToggleRow,
  Button,
  Card,
  SectionTitle,
  Container,
  ScrollArea
} from '../components/UI';

export default function CreditsScreen() {
  const navigate = useNavigate();
  const { formData, updateForm } = useForm();

  return (
    <Container>
      <ScrollArea>
        <StepHeader
          step={4}
          total={5}
          title="Tax Credits"
          subtitle="Directly reduce the tax you owe"
        />

        <Card>
          <SectionTitle title="Family Credits" icon="👶" />
          <ToggleRow
            label="Child Tax Credit Eligible"
            value={formData.child_tax_credit_eligible}
            onChange={v => updateForm({ child_tax_credit_eligible: v })}
            hint="For children under 17 with a valid SSN"
          />
        </Card>

        <Card>
          <SectionTitle title="Income Credits" icon="📉" />
          <ToggleRow
            label="Earned Income Credit (EIC)"
            value={formData.earned_income_credit_eligible}
            onChange={v => updateForm({ earned_income_credit_eligible: v })}
            hint="Determined based on income and children"
          />
        </Card>

        <Button title="Continue to Withholding →" onClick={() => navigate('/withholding')} />
        <Button title="Back" onClick={() => navigate('/deductions')} variant="ghost" className="mt-1" />
      </ScrollArea>
    </Container>
  );
}
