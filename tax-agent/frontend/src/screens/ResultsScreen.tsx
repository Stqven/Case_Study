import { useLocation, useNavigate } from 'react-router-dom';
import { useForm } from '../utils/FormContext';
import {
  Card,
  SectionTitle,
  ResultRow,
  Divider,
  Button,
  Container,
  ScrollArea
} from '../components/UI';

const fmt = (n: number) =>
  Math.abs(n).toLocaleString('en-US', { style: 'currency', currency: 'USD' });

const pct = (n: number) => `${(n * 100).toFixed(1)}%`;

export default function ResultsScreen() {
  const navigate = useNavigate();
  const location = useLocation();
  const { result } = location.state || {};
  const { resetForm } = useForm();

  if (!result) {
    return (
      <Container className="justify-center items-center">
        <h1 className="text-xl font-bold mb-4">No results found</h1>
        <Button title="Go Home" onClick={() => navigate('/')} />
      </Container>
    );
  }

  const isRefund = result.balance <= 0;

  return (
    <Container>
      <ScrollArea className="pb-12">
        {/* Hero Banner */}
        <div className={cn(
          "rounded-2xl p-6 flex flex-col items-center mb-4 text-white text-center",
          isRefund ? "bg-refund" : "bg-owed"
        )}>
          <span className="text-sm opacity-80 font-semibold mb-2">
            {isRefund ? '🎉 Estimated Refund' : '⚠️ Estimated Tax Due'}
          </span>
          <span className="text-[44px] font-extrabold leading-tight mb-1.5">
            {fmt(isRefund ? result.refund_due : result.tax_owed)}
          </span>
          <span className="text-sm opacity-70">
            {result.filer_name} · {result.filing_status} · {result.tax_year}
          </span>
        </div>

        {/* Rates */}
        <div className="flex gap-3 mb-3">
          <div className="flex-1 bg-card rounded-xl p-3.5 flex flex-col items-center shadow-sm border border-black/5">
            <span className="text-[12px] text-text-muted mb-1 font-medium">Effective Rate</span>
            <span className="text-2xl font-extrabold text-primary">{pct(result.effective_rate)}</span>
          </div>
          <div className="flex-1 bg-card rounded-xl p-3.5 flex flex-col items-center shadow-sm border border-black/5">
            <span className="text-[12px] text-text-muted mb-1 font-medium">Marginal Rate</span>
            <span className="text-2xl font-extrabold text-primary">{pct(result.marginal_rate)}</span>
          </div>
        </div>

        {/* Income Summary */}
        <Card>
          <SectionTitle title="Income Summary" icon="💰" />
          <ResultRow label="Gross Income" value={fmt(result.gross_income)} />
          {result.adjustments > 0 && (
            <ResultRow label="Adjustments (above-the-line)" value={`- ${fmt(result.adjustments)}`} indent />
          )}
          <ResultRow label="Adjusted Gross Income" value={fmt(result.adjusted_gross_income)} bold />
          <Divider />
          <ResultRow label={result.deduction_type} value={`- ${fmt(result.deduction_amount)}`} indent />
          <ResultRow label="Taxable Income" value={fmt(result.taxable_income)} bold />
        </Card>

        {/* Tax Calculation */}
        <Card>
          <SectionTitle title="Tax Calculation" icon="🧮" />
          <ResultRow label="Income Tax" value={fmt(result.income_tax)} />
          {result.child_tax_credit > 0 && (
            <ResultRow label="Child Tax Credit" value={`- ${fmt(result.child_tax_credit)}`} indent />
          )}
          {result.earned_income_credit > 0 && (
            <ResultRow label="Earned Income Credit" value={`- ${fmt(result.earned_income_credit)}`} indent />
          )}
          <Divider />
          <ResultRow label="Total Tax After Credits" value={fmt(result.total_tax)} bold />
          <ResultRow
            label="Federal Tax Withheld"
            value={`- ${fmt(result.federal_tax_withheld)}`}
            indent
          />
          <Divider />
          <ResultRow
            label={isRefund ? 'Refund Due' : 'Amount Owed'}
            value={fmt(isRefund ? result.refund_due : result.tax_owed)}
            bold
            accent
          />
        </Card>

        {/* Bracket Breakdown */}
        {result.bracket_breakdown.length > 0 && (
          <Card>
            <SectionTitle title="Bracket Breakdown" icon="📊" />
            {result.bracket_breakdown.map((b: any, i: number) => (
              <div key={i} className="flex justify-between items-center py-2 border-b border-border last:border-0">
                <div className="flex items-center gap-2.5 flex-1">
                  <div className="rounded-md px-2 py-0.5 text-[12px] font-bold" style={{ backgroundColor: getBracketColor(b.rate) }}>
                    {b.rate}
                  </div>
                  <span className="text-[11px] text-text-muted flex-1">{b.range}</span>
                </div>
                <div className="flex flex-col items-end">
                  <span className="text-[12px] text-text-muted">{fmt(b.income_in_bracket)}</span>
                  <span className="text-[13px] font-bold text-text">{fmt(b.tax)}</span>
                </div>
              </div>
            ))}
          </Card>
        )}

        {/* Actions */}
        <div className="mt-4">
          <Button
            title="View Mock Form 1040 →"
            onClick={() => navigate('/form1040', { state: { result } })}
          />
          <Button
            title="Start New Return"
            onClick={() => {
              resetForm();
              navigate('/');
            }}
            variant="outline"
            className="mt-2"
          />
        </div>
      </ScrollArea>
    </Container>
  );
}

function getBracketColor(rate: string): string {
  const colors: Record<string, string> = {
    '10%': '#D5DBDB',
    '12%': '#AED6F1',
    '22%': '#85C1E9',
    '24%': '#5DADE2',
    '32%': '#2E86C1',
    '35%': '#1A5276',
    '37%': '#154360',
  };
  return colors[rate] ?? '#1A5276';
}

// Helper to use cn in this file since it's not exported from UI.tsx
function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
