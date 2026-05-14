import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ResumeProvider } from './context/ResumeContext';
import Navbar from './components/Navbar';
import Landing from './pages/Landing';
import WizardLayout from './pages/WizardLayout';
import Step1 from './pages/Step1';
import Step2 from './pages/Step2';
import Step3 from './pages/Step3';
import Step4 from './pages/Step4';
import Results from './pages/Results';

function App() {
  return (
    <BrowserRouter>
      <ResumeProvider>
        <Navbar />
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/wizard" element={<WizardLayout />}>
            <Route index element={<Navigate to="/wizard/1" replace />} />
            <Route path="1" element={<Step1 />} />
            <Route path="2" element={<Step2 />} />
            <Route path="3" element={<Step3 />} />
            <Route path="4" element={<Step4 />} />
          </Route>
          <Route path="/results" element={<Results />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </ResumeProvider>
    </BrowserRouter>
  );
}

export default App;
