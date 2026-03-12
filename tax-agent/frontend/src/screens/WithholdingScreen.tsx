import { useState } from 'react';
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

export default function WithholdingScreen() {
  const navigate = useNavigate();
  const { formData, updateForm } = useForm();
  const [loading, setLoading] = useState(false);

  const handleCalculate = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:8000/calculate-tax', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!response.ok) throw new Error('Calculation failed');
      const result = await response.json();
      navigate('/results', { state: { result } });
    } catch (error) {
      console.error(error);
      alert('Could not connect to the tax engine. Make sure the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container>
      <ScrollArea>
        <StepHeader
          step={5}
          total={5}
          title="Withholding"
          subtitle="Taxes already paid throughout the year"
        />

        <Card>
          <SectionTitle title="Federal & State" icon="🏦" />
          <CurrencyField
            label="Federal Income Tax Withheld"
            value={formData.federal_tax_withheld}
            onChange={v => updateForm({ federal_tax_withheld: v })}
            hint="Found on your W-2 (Box 2) or 1099s"
          />
          <CurrencyField
            label="State Income Tax Withheld"
            value={formData.state_tax_withheld}
            onChange={v => updateForm({ state_tax_withheld: v })}
            hint="Found on your W-2 (Box 17)"
          />
        </Card>

        <div className="mt-4">
          <Button
            title={loading ? "Calculating..." : "Calculate My Taxes →"}
            onClick={handleCalculate}
            loading={loading}
          />
          <Button title="Back" onClick={() => navigate('/credits')} variant="ghost" className="mt-1" />
        </div>
      </ScrollArea>
    </Container>
  );
}
