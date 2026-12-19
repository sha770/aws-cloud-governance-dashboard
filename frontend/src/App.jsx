import { useEffect, useRef, useState } from 'react';
import Sidebar from './components/Sidebar.jsx';
import Topbar from './components/Topbar.jsx';
import Overview from './pages/Overview.jsx';
import Governance from './pages/Governance.jsx';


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
 const [data, setData] = useState(null);
const [loading, setLoading] = useState(true);
const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const scanInProgress = useRef(false);

  // Load the latest dashboard snapshot on startup.
useEffect(() => {
  let cancelled = false;
  const controller = new AbortController();

  const sleep = (ms) =>
    new Promise((resolve) => setTimeout(resolve, ms));

  async function loadDashboard() {
    if (scanInProgress.current) return;

    setLoading(true);
    setError(null);

    try {
      // First, try loading the saved AWS snapshot.
      let response = await fetch('/api/dashboard', {
        signal: controller.signal,
      });

      if (response.status === 404) {
        // No saved snapshot. Trigger an initial AWS scan.
        scanInProgress.current = true;

        if (!cancelled) {
          setRefreshing(true);
        }

        try {
          response = await fetch('/api/scan', {
            method: 'POST',
            signal: controller.signal,
          });

          // Another scan may already be running.
          // Wait for it to finish and retrieve its snapshot.
          if (response.status === 409) {
            let snapshotFound = false;

            for (let attempt = 0; attempt < 30; attempt++) {
              await sleep(2000);

              if (cancelled) return;

              const retryResponse = await fetch('/api/dashboard', {
                signal: controller.signal,
              });

              if (retryResponse.ok) {
                response = retryResponse;
                snapshotFound = true;
                break;
              }

              if (retryResponse.status !== 404) {
                throw new Error(
                  `Dashboard request failed: ${retryResponse.status}`
                );
              }
            }

            if (!snapshotFound) {
              throw new Error('Scan is still running. Please reload later.');
            }
          }
        } finally {
          scanInProgress.current = false;

          if (!cancelled) {
            setRefreshing(false);
          }
        }
      }

      if (!response.ok) {
        throw new Error(`Dashboard request failed: ${response.status}`);
      }

      const dashboardData = await response.json();

      if (!cancelled) {
        setData(dashboardData);
        setError(null);
      }

    } catch (err) {
      if (!cancelled && err.name !== 'AbortError') {
        console.error('Failed to load dashboard:', err);
        setError('Unable to load AWS dashboard data.');
      }

    } finally {
      if (!cancelled) {
        setLoading(false);
      }
    }
  }

  loadDashboard();

  return () => {
    cancelled = true;
    controller.abort();
  };
}, []);
  // Trigger a fresh AWS governance scan.
  const refresh = async () => {
    if (scanInProgress.current) return;

    scanInProgress.current = true;
    setRefreshing(true);

    try {
      const response = await fetch('/api/scan', {
        method: 'POST',
      });

      if (!response.ok) {
        throw new Error('Governance scan failed');
      }

      const updatedData = await response.json();

      setData(updatedData);

    } catch (error) {
      console.error('Refresh failed:', error);

    } finally {
      scanInProgress.current = false;
      setRefreshing(false);
    }
  };

  const { title, subtitle, Component } = PAGES[page];
  if (loading) {
  return (
    <div className="app">
      <main style={{ padding: '40px' }} role="status">
        <h2>Loading CloudGuard...</h2>
        <p>Fetching AWS governance data...</p>
      </main>
    </div>
  );
}

if (error && !data) {
  return (
    <div className="app">
      <main style={{ padding: '40px' }} role="alert">
        <h2>Unable to load CloudGuard</h2>
        <p>{error}</p>
      </main>
    </div>
  );
}

  return (
    <div className="app">
      <Sidebar
        page={page}
        onNavigate={setPage}
        account={data.account}
      />

      <div className="workspace">
        <Topbar
          title={title}
          subtitle={subtitle}
          lastScan={data.scanInfo.lastScan}
          refreshing={refreshing}
          onRefresh={refresh}
        />

        <main className={refreshing ? 'is-refreshing' : ''}>
          {/*<div className="demo-banner">
            Demo mode: all figures are simulated sample data, not read from AWS.
          </div>*/}

          <Component data={data} />
        </main>
      </div>
    </div>
  );
}