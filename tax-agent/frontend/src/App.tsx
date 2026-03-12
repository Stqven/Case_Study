import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import WelcomeScreen from './screens/WelcomeScreen';
import PersonalInfoScreen from './screens/PersonalInfoScreen';
import IncomeScreen from './screens/IncomeScreen';
import DeductionsScreen from './screens/DeductionsScreen';
import WithholdingScreen from './screens/WithholdingScreen';
import ResultsScreen from './screens/ResultsScreen';
import Form1040Screen from './screens/Form1040Screen';
import CreditsScreen from './screens/CreditsScreen';

function App() {
    return (
        <BrowserRouter>
            <div className="min-h-screen bg-background">
                <Routes>
                    <Route path="/" element={<WelcomeScreen />} />
                    <Route path="/personal-info" element={<PersonalInfoScreen />} />
                    <Route path="/income" element={<IncomeScreen />} />
                    <Route path="/deductions" element={<DeductionsScreen />} />
                    <Route path="/credits" element={<CreditsScreen />} />
                    <Route path="/withholding" element={<WithholdingScreen />} />
                    <Route path="/results" element={<ResultsScreen />} />
                    <Route path="/form1040" element={<Form1040Screen />} />
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </div>
        </BrowserRouter>
    );
}

export default App;
