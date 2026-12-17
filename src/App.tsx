import React from 'react';
import { SatsMealProvider, useSatsMeal } from './context/SatsMealContext';
import { LandingPage } from './components/LandingPage';
import { DemoLoginPage } from './components/DemoLoginPage';
import { SponsorPortal } from './components/SponsorPortal';
import { StudentPortal } from './components/StudentPortal';
import { VendorPortal } from './components/VendorPortal';
import { AdminPortal } from './components/AdminPortal';

const SatsMealRouter: React.FC = () => {
  const { view, session } = useSatsMeal();

  if (view === 'landing') {
    return <LandingPage />;
  }

  if (view === 'login') {
    return <DemoLoginPage />;
  }

  switch (session.role) {
    case 'sponsor':
      return <SponsorPortal />;
    case 'student':
      return <StudentPortal />;
    case 'vendor':
      return <VendorPortal />;
    case 'admin':
      return <AdminPortal />;
    default:
      return <LandingPage />;
  }
};

export default function App() {
  return (
    <SatsMealProvider>
      <SatsMealRouter />
    </SatsMealProvider>
  );
}
