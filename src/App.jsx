import React from 'react';
import { AppProvider, PAGE_IDS, useApp } from './context/AppContext';
import { AppShell } from './components/layout/AppShell';
import { OverviewPage } from './pages/OverviewPage';
import { CapacityPage } from './pages/CapacityPage';
import { WorkforcePage } from './pages/WorkforcePage';
import { SpendingPage } from './pages/SpendingPage';
import { SupplyWastePage } from './pages/SupplyWastePage';
import { DecisionSupportPage } from './pages/DecisionSupportPage';
import { SettingsPage } from './pages/SettingsPage';
import {
  AdjustSupplyModal,
  AllocateSupplyModal,
  LogSupplyLotModal,
} from './components/modals/SupplyModals';

function PageContent() {
  const { activePage } = useApp();

  switch (activePage) {
    case PAGE_IDS.CAPACITY:
      return <CapacityPage />;
    case PAGE_IDS.WORKFORCE:
      return <WorkforcePage />;
    case PAGE_IDS.SPENDING:
      return <SpendingPage />;
    case PAGE_IDS.SUPPLY:
      return <SupplyWastePage />;
    case PAGE_IDS.DECISION:
      return <DecisionSupportPage />;
    case PAGE_IDS.SETTINGS:
      return <SettingsPage />;
    case PAGE_IDS.OVERVIEW:
    default:
      return <OverviewPage />;
  }
}

export default function App() {
  return (
    <AppProvider>
      <AppShell>
        <PageContent />
      </AppShell>
      <LogSupplyLotModal />
      <AdjustSupplyModal />
      <AllocateSupplyModal />
    </AppProvider>
  );
}
