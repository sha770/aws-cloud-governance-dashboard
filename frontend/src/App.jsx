import { useEffect, useRef, useState } from 'react';
import Sidebar from './components/Sidebar.jsx';
import Topbar from './components/Topbar.jsx';
import Overview from './pages/Overview.jsx';
import Governance from './pages/Governance.jsx';
import { getDemoSnapshot, refreshDemoSnapshot } from './data/mockData.js';

const PAGES = {
  overview: {
    title: 'Overview',
    subtitle: 'AWS resource inventory and governance health at a glance',
    Component: Overview,
  },
  governance: {
    title: 'Governance & Automation',
    subtitle: 'Findings, security group exposure and scheduled scanning',
    Component: Governance,
  },
};

export default function App() {
  const [page, setPage] = useState('overview');
  // Later: replace with a fetch() to the Flask API and keep the same shape.
  const [data, setData] = useState(() => getDemoSnapshot());
  const [refreshing, setRefreshing] = useState(false);
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  const refresh = () => {
    if (refreshing) return;
    setRefreshing(true);
    timer.current = setTimeout(() => {
      setData((prev) => refreshDemoSnapshot(prev));
      setRefreshing(false);
    }, 1200);
  };

  const { title, subtitle, Component } = PAGES[page];

  return (
    <div className="app">
      <Sidebar page={page} onNavigate={setPage} account={data.account} />
      <div className="workspace">
        <Topbar title={title} subtitle={subtitle} lastScan={data.scanInfo.lastScan} refreshing={refreshing} onRefresh={refresh} />
        <main className={refreshing ? 'is-refreshing' : ''}>
          <div className="demo-banner">
            Demo mode: all figures are simulated sample data, not read from AWS.
          </div>
          <Component data={data} />
        </main>
      </div>
    </div>
  );
}
