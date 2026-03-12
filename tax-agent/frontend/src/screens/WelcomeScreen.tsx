import { useNavigate } from 'react-router-dom';
import { Button } from '../components/UI';

export default function WelcomeScreen() {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col min-h-screen bg-primary px-8">
      <div className="flex-1 flex flex-col items-center justify-center pt-10">
        <div className="w-[72px] h-[72px] bg-white/15 rounded-[20px] flex items-center justify-center mb-3">
          <span className="text-4xl">🌱</span>
        </div>
        <p className="text-[13px] text-white/70 tracking-[2px] uppercase mb-2">GreenGrowth CPAs</p>
        <h1 className="text-[38px] font-extrabold text-white text-center leading-[44px] mb-4">
          AI Tax Return<br />Agent
        </h1>
        <p className="text-base text-white/75 text-center leading-6">
          File your federal taxes in minutes.<br />Free, accurate, and secure.
        </p>
      </div>

      <div className="flex flex-col gap-3 pb-6">
        {[
          { icon: '🔒', text: 'Your data stays on your device' },
          { icon: '⚡', text: 'Instant tax calculations' },
          { icon: '📋', text: 'Generates a mock 1040 form' },
        ].map(({ icon, text }) => (
          <div key={text} className="flex items-center bg-white/12 rounded-xl py-3 px-4 gap-3">
            <span className="text-xl">{icon}</span>
            <span className="text-sm text-white font-medium">{text}</span>
          </div>
        ))}
      </div>

      <div className="pb-8">
        <Button
          title="Start My 2024 Tax Return →"
          onClick={() => navigate('/personal-info')}
          className="bg-white text-primary hover:bg-white/90"
        />
        <p className="text-[11px] text-white/50 text-center mt-3 leading-4">
          Prototype only — not for actual IRS filing.<br />
          Tax Year 2024 brackets and rules.
        </p>
      </div>
    </div>
  );
}
