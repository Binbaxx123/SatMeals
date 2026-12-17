import React from 'react';
import { SatsMealProvider, useSatsMeal } from './context/SatsMealContext';
import { EntryGatePage } from './components/EntryGatePage';
import { AuthPage } from './components/AuthPage';
import { LandingPage } from './components/LandingPage';
import { SponsorPortal } from './components/SponsorPortal';
import { StudentPortal } from './components/StudentPortal';
import { VendorPortal } from './components/VendorPortal';
import { AdminPortal } from './components/AdminPortal';

const SatsMealRouter: React.FC = () => {
  const { view, session } = useSatsMeal();

  if (view === 'entry') {
    return <EntryGatePage />;
  }

  if (view === 'auth') {
    return <AuthPage />;
  }

  if (view === 'landing') {
    return <LandingPage />;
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
      return <EntryGatePage />;
  }
};

export default function App() {
  return (
    <SatsMealProvider>
      <SatsMealRouter />
    </SatsMealProvider>
  );
}
