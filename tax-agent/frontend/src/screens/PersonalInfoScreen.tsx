import { useNavigate } from 'react-router-dom';
import { useForm } from '../utils/FormContext';
import {
  StepHeader,
  FormField,
  SelectGroup,
  Button,
  Card,
  SectionTitle,
  Container,
  ScrollArea
} from '../components/UI';

export default function PersonalInfoScreen() {
  const navigate = useNavigate();
  const { formData, updateForm } = useForm();

  const filingStatusOptions = [
    { value: 'single', label: 'Single' },
    { value: 'married_filing_jointly', label: 'Married Filing Jointly' },
    { value: 'married_filing_separately', label: 'Married Filing Separately' },
    { value: 'head_of_household', label: 'Head of Household' },
    { value: 'qualifying_widow', label: 'Qualifying Widow' },
  ];

  return (
    <Container>
      <ScrollArea>
        <StepHeader
          step={1}
          total={5}
          title="Personal Info"
          subtitle="Basic details for your tax return"
        />

        <Card>
          <SectionTitle title="Identity" icon="👤" />
          <div className="grid grid-cols-2 gap-4">
            <FormField
              label="First Name"
              value={formData.first_name}
              onChangeText={v => updateForm({ first_name: v })}
              placeholder="John"
            />
            <FormField
              label="Last Name"
              value={formData.last_name}
              onChangeText={v => updateForm({ last_name: v })}
              placeholder="Doe"
            />
          </div>
          <FormField
            label="SSN (Last 4 digits)"
            value={formData.ssn_last4}
            onChangeText={v => updateForm({ ssn_last4: v })}
            placeholder="1234"
            maxLength={4}
            hint="For identification purposes only"
          />
        </Card>

        <Card>
          <SectionTitle title="Filing Status" icon="💍" />
          <SelectGroup
            label="How will you file?"
            options={filingStatusOptions}
            value={formData.filing_status}
            onChange={v => updateForm({ filing_status: v as any })}
          />
        </Card>

        <Card>
          <SectionTitle title="Dependents" icon="👨‍👩‍👧‍👦" />
          <FormField
            label="Number of Dependents"
            value={String(formData.dependents)}
            onChangeText={v => updateForm({ dependents: parseInt(v) || 0 })}
            type="number"
            hint="Include children or others you support"
          />
        </Card>

        <Button title="Continue to Income →" onClick={() => navigate('/income')} />
        <Button title="Back" onClick={() => navigate('/')} variant="ghost" className="mt-1" />
      </ScrollArea>
    </Container>
  );
}
