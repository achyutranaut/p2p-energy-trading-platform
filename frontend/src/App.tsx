import { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { OverviewView }    from './views/OverviewView';
import { MarketplaceView } from './views/MarketplaceView';
import { ForecastView }    from './views/ForecastView';
import { WalletView }      from './views/WalletView';
import { CarbonView }      from './views/CarbonView';
import { AdminView }       from './views/AdminView';
import { OrderBook }       from './components/OrderBook';
import { TradePanel }      from './components/TradePanel';
import { CommunityMap }    from './components/CommunityMap';
import { MyEnergyView }    from './views/MyEnergyView';
import { useAuth } from './hooks/useAuth';
import { useSocket } from './hooks/useSocket';

type View =
  | 'overview' | 'marketplace' | 'orderbook' | 'myenergy'
  | 'trades' | 'forecast' | 'community' | 'carbon'
  | 'wallet' | 'analytics' | 'admin';

export default function App() {
  useAuth();
  useSocket();
  const [activeView, setActiveView] = useState<View>('overview');

  const renderView = () => {
    switch (activeView) {
      case 'overview':    return <OverviewView />;
      case 'marketplace': return <MarketplaceView />;
      case 'myenergy':    return <MyEnergyView />;
      case 'orderbook':   return (
        <div style={{ display: 'flex', height: '100%' }}>
          <div style={{ width: 320, borderRight: '1px solid var(--border)' }}>
            <OrderBook />
          </div>
          <div style={{ width: 260, borderRight: '1px solid var(--border)' }}>
            <TradePanel />
          </div>
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-tertiary)', fontSize: 12 }}>
            Select a price to auto-fill the order form.
          </div>
        </div>
      );
      case 'forecast':    return <ForecastView />;
      case 'carbon':      return <CarbonView />;
      case 'community':   return (
        <div style={{ height: '100%', display: 'flex' }}>
          <div style={{ width: 400, borderRight: '1px solid var(--border)' }}>
            <CommunityMap />
          </div>
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-tertiary)', fontSize: 12 }}>
            Select a community to see its 3D network.
          </div>
        </div>
      );
      case 'wallet':      return <WalletView />;
      case 'admin':       return <AdminView />;

      // Placeholder views for remaining nav items
      default:
        return (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', flexDirection: 'column', gap: 8 }}>
            <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', textTransform: 'capitalize' }}>{activeView}</span>
            <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>This section connects to the live backend.</span>
          </div>
        );
    }
  };

  return (
    <div
      style={{
        display: 'flex',
        height: '100vh',
        background: 'var(--bg)',
        overflow: 'hidden',
      }}
    >
      {/* Left Navigation Rail */}
      <Sidebar activeView={activeView} onNavigate={(v) => setActiveView(v as View)} />

      {/* Main Area */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minWidth: 0 }}>
        {/* Top Header */}
        <Header />

        {/* Content Area */}
        <main style={{ flex: 1, overflow: 'hidden' }}>
          {renderView()}
        </main>
      </div>
    </div>
  );
}
