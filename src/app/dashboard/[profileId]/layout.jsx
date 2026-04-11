'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { DashboardProvider, useDashboard } from '@/lib/DashboardContext';
import LoadingScreen from '@/components/LoadingScreen';

function DashboardLayoutContent({ children }) {
  const pathname = usePathname();
  const { profileId, isLoading } = useDashboard();

  if (isLoading) {
    return <LoadingScreen message="Loading your dashboard..." />;
  }

  const navItems = [
    { href: `/dashboard/${profileId}/analysis`, label: 'Analytics', icon: '📊' },
    { href: `/dashboard/${profileId}/profile-builder`, label: 'Profile Builder', icon: '👤' },
    { href: `/dashboard/${profileId}/networking`, label: 'Networking', icon: '⛓️‍💥'},
    // { href: `/dashboard/${profileId}/post-gen`, label: 'Post Generation', icon: '✍️' },
  ];

  return (
    <div className="flex min-h-screen" style={{ backgroundColor: '#F4F2EE' }}>
      {/* Sidebar Navigation */}
      <nav
        className="dashboard-nav"
        style={{
          width: '14rem',
          height: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          backgroundColor: 'white',
          borderTopRightRadius: '10px',
          borderBottomRightRadius: '10px',
          padding: '1rem',
          boxSizing: 'border-box',
          gap: '1rem',
          position: 'fixed',
        }}
      >
        <h3 style={{ fontSize: '2rem', margin: '1rem 0' }}>
          <span style={{ color: 'black', fontWeight: 'normal' }}>Lip</span>
          <span style={{ color: '#F4287B', fontWeight: 'bold' }}>In</span>
        </h3>

        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={pathname === item.href ? 'active' : ''}
          >
            <span style={{ fontSize: '1.2rem' }}>{item.icon}</span>
            <p style={{ margin: 0 }}>{item.label}</p>
          </Link>
        ))}
      </nav>

      {/* Main Content */}
      <div style={{ width: '100%', marginLeft: '16rem', padding: '1rem' }}>
        {children}
      </div>
    </div>
  );
}

export default function DashboardLayout({ children }) {
  return (
    <DashboardProvider>
      <DashboardLayoutContent>{children}</DashboardLayoutContent>
    </DashboardProvider>
  );
}
