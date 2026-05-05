/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { SportsAcademyProvider, useAcademy } from './SportsAcademyContext';
import { ResponsiveLayout } from './ResponsiveLayout';
import { AdminDashboard } from './dashboards/AdminDashboard';
import { CoachDashboard } from './dashboards/CoachDashboard';
import { AttendanceTracker } from './AttendanceTracker';
import { StudentManagement } from './StudentManagement';
import { PaymentSystem } from './PaymentSystem';
import { SportsManagement } from './SportsManagement';
import { EventsAndTournaments } from './EventsAndTournaments';
import { ProfilePage } from './ProfilePage';

function AcademyApp() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const { currentUser } = useAcademy();

  const renderDashboard = () => {
    switch (currentUser?.role) {
      case 'admin': return <AdminDashboard setActiveTab={setActiveTab} />;
      case 'coach': return <CoachDashboard setActiveTab={setActiveTab} />;
      default: return <div className="p-8 text-center text-slate-500">Please switch a role to continue.</div>;
    }
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return renderDashboard();
      case 'students':
        return <StudentManagement />;
      case 'attendance':
        return <AttendanceTracker />;
      case 'sports':
        return <SportsManagement setActiveTab={setActiveTab} />;
      case 'payments':
        return <PaymentSystem />;
      case 'events':
        return <EventsAndTournaments />;
      case 'profile':
        return <ProfilePage />;
      default:
        return renderDashboard();
    }
  };

  return (
    <ResponsiveLayout activeTab={activeTab} setActiveTab={setActiveTab}>
      {renderContent()}
    </ResponsiveLayout>
  );
}

export default function App() {
  return (
    <SportsAcademyProvider>
      <AcademyApp />
    </SportsAcademyProvider>
  );
}
