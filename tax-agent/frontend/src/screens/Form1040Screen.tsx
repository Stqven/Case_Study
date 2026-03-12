import { useLocation, useNavigate } from 'react-router-dom';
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
  n.toLocaleString('en-US', { style: 'currency', currency: 'USD' });

export default function Form1040Screen() {
  const navigate = useNavigate();
  const location = useLocation();
  const { result } = location.state || {};
  const f = result?.form_1040;

  if (!f) {
    return (
      <Container className="justify-center items-center">
        <h1 className="text-xl font-bold mb-4">Form data not found</h1>
        <Button title="Go Back" onClick={() => navigate(-1)} />
      </Container>
    );
  }

  return (
    <Container className="bg-white">
      <ScrollArea className="pb-10 pt-4 px-4">
        <div className="flex flex-row justify-between items-center mb-6 pt-2">
          <div className="flex flex-col">
            <span className="text-[20px] font-black text-black leading-tight">Form 1040</span>
            <span className="text-[12px] text-zinc-500 font-medium">U.S. Individual Income Tax Return</span>
          </div>
          <div className="bg-zinc-100 rounded-lg px-3 py-1.5 flex flex-col items-center border border-zinc-200">
            <span className="text-[14px] font-black text-black leading-tight">2024</span>
            <span className="text-[9px] text-zinc-500 font-bold uppercase tracking-wider">Tax Year</span>
          </div>
        </div>

        <div className="mb-6 bg-zinc-50 rounded-xl p-4 border border-zinc-200">
          <SectionTitle title="Filer Identification" icon="📄" />
          <div className="grid grid-cols-2 gap-x-6 gap-y-4">
            <div className="flex flex-col">
              <span className="text-[10px] text-zinc-400 font-bold uppercase mb-0.5">First Name</span>
              <span className="text-[15px] text-black font-semibold">{result.filer_name.split(' ')[0]}</span>
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] text-zinc-400 font-bold uppercase mb-0.5">Last Name</span>
              <span className="text-[15px] text-black font-semibold">{result.filer_name.split(' ')[1]}</span>
            </div>
            <div className="flex flex-col col-span-2">
              <span className="text-[10px] text-zinc-400 font-bold uppercase mb-0.5">Social Security Number</span>
              <span className="text-[15px] text-black font-mono font-semibold">***-**-{result.form_1040.ssn_last4 || '6789'}</span>
            </div>
            <div className="flex flex-col col-span-2">
              <span className="text-[10px] text-zinc-400 font-bold uppercase mb-0.5">Filing Status</span>
              <span className="text-[14px] text-black font-semibold">{result.filing_status}</span>
            </div>
          </div>
        </div>

        <Card className="border-zinc-300 p-0 overflow-hidden">
          <div className="bg-zinc-800 py-3 px-4 flex justify-between items-center">
            <span className="text-white text-[13px] font-bold uppercase tracking-wider">Income & Tax Lines</span>
            <span className="text-white/60 text-[10px] font-bold">ALL AMOUNTS IN USD</span>
          </div>

          <div className="px-4 py-2">
            <Line row="1a" label="Wages, salaries, tips" value={f.line_1a_wages} />
            <Line row="2b" label="Taxable interest" value={f.line_2b_interest} />
            <Line row="3b" label="Ordinary dividends" value={f.line_2b_ordinary_dividends} />
            <Line row="7" label="Capital gain or (loss)" value={f.line_7_capital_gains} />
            <Line row="8" label="Other income" value={f.line_8_other_income} />
            <Divider />
            <Line row="9" label="Total income" value={f.line_9_total_income} bold />
            <Line row="10" label="Adjustments to income" value={f.line_10_adjustments} />
            <Line row="11" label="Adjusted gross income" value={f.line_11_agi} bold />
            <Line row="12" label="Standard or itemized deduction" value={f.line_12_standard_deduction} />
            <Line row="15" label="Taxable income" value={f.line_15_taxable_income} bold />
            <Divider />
            <Line row="16" label="Tax (from tables)" value={f.line_16_tax} />
            <Line row="19" label="Child tax credit" value={f.line_19_child_tax_credit} />
            <Line row="24" label="Total tax" value={f.line_24_total_tax} bold />
            <Line row="25a" label="Federal income tax withheld" value={f.line_25a_withholding} />
            <Line row="27" label="Earned income credit (EIC)" value={f.line_27_eitc} />
            <Divider />
            {f.line_35a_refund > 0 ? (
              <Line row="35a" label="Amount you overpaid (REFUND)" value={f.line_35a_refund} bold highlight />
            ) : (
              <Line row="37" label="Amount you owe now" value={f.line_37_amount_owed} bold highlight />
            )}
          </div>
        </Card>

        <div className="mt-8 mb-4">
          <Button title="Back to Summary" onClick={() => navigate(-1)} variant="outline" />
        </div>
      </ScrollArea>
    </Container>
  );
}

function Line({ row, label, value, bold, highlight }: { row: string, label: string, value: number, bold?: boolean, highlight?: boolean }) {
  return (
    <div className={`flex flex-row justify-between items-center py-2.5 border-b border-zinc-100 last:border-0 ${highlight ? 'bg-zinc-50 -mx-4 px-4' : ''}`}>
      <div className="flex flex-row items-center flex-1 mr-4">
        <div className="w-8 flex justify-center">
          <span className="text-[10px] font-black text-zinc-400">{row}</span>
        </div>
        <span className={`text-[13px] ${bold ? 'font-bold text-black' : 'text-zinc-600'}`}>{label}</span>
      </div>
      <span className={`text-[14px] ${bold ? 'font-bold text-black' : 'text-zinc-800'} ${highlight ? 'text-primary' : ''}`}>
        {fmt(value)}
      </span>
    </div>
  );
}
