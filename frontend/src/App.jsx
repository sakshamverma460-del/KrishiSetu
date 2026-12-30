import React, { useState } from 'react';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { AuthProvider } from './context/AuthContext';
import { Navbar } from './components/Navbar';
// TODO: import remaining pages/components (LandingPage, FarmerDashboard,
// CentreDashboard, AdminDashboard, modals, etc.) as used in your project.

function AppContent() {
  const [activeTab, setActiveTab] = useState('landing');
  const { lang, t } = useLanguage();

  // TODO: paste the rest of your AppContent logic and JSX return here
  // (conditional rendering between landing / farmer / centre / admin views).

  return (
    <div>
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />
      {/* TODO: render active page based on activeTab */}
    </div>
  );
}

function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </LanguageProvider>
  );
}

export default App;
