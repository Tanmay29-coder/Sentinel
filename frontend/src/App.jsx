
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from "recharts";

import { useEffect, useState } from "react";

import {
  Activity,
  LayoutDashboard,
  Monitor,
  Globe,
  AlertTriangle,
  Settings,
  Bell,
  Search,
  Wifi,
  Cpu,
  HardDrive,
  MemoryStick
} from "lucide-react";

import "./App.css";

function App() {
  // Store registered PC data
  const [pcs, setPcs] = useState([]);
  // Store incident data
  const [incidents, setIncidents] = useState([]);

  // Store performance metrics for each PC
  const [pcMetrics, setPcMetrics] = useState({});

  // Store API loading and error status
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [metricHistory, setMetricHistory] = useState({});
  // Fetch incidents from backend
const fetchIncidents = async () => {
  try {
    const response = await fetch(
      "http://127.0.0.1:5000/api/incidents"
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Failed to fetch incidents");
    }

    setIncidents(result.data);

  } catch (err) {
    console.error("Incident fetching error:", err.message);
  }
};

  // Fetch PC information and performance metrics
  useEffect(() => {
  let metricsIntervalId;
  let historyIntervalId;

  // Fetch current performance metrics for an individual PC
  const fetchPCMetrics = async (pcId) => {
    try {
      const response = await fetch(
        `http://127.0.0.1:5000/api/pcs/${pcId}`
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Failed to fetch PC metrics"
        );
      }

      setPcMetrics((prevMetrics) => ({
        ...prevMetrics,
        [pcId]: result.data.latestMetric
      }));

    } catch (err) {
      console.error(
        "Metrics fetching error:",
        err.message
      );
    }
  };

  // Fetch historical performance metrics
  const fetchMetricHistory = async (pcId) => {
    try {
      const response = await fetch(
        `http://127.0.0.1:5000/api/pcs/${pcId}/metrics`
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Failed to fetch metric history"
        );
      }

      setMetricHistory((prevHistory) => ({
        ...prevHistory,
        [pcId]: result.data
      }));

    } catch (err) {
      console.error(
        "History fetching error:",
        err.message
      );
    }
  };

  // Fetch registered PCs
  const fetchPCs = async () => {
    try {
      const response = await fetch(
        "http://127.0.0.1:5000/api/pcs"
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Failed to fetch PCs"
        );
      }

      setPcs(result.data);

      // Refresh current metrics for all PCs
      const refreshCurrentMetrics = () => {
        result.data.forEach((pc) => {
          fetchPCMetrics(pc._id);
        });
      };

      // Refresh historical metrics for all PCs
      const refreshHistoricalMetrics = () => {
        result.data.forEach((pc) => {
          fetchMetricHistory(pc._id);
        });
      };

      // Fetch both immediately
      refreshCurrentMetrics();
      refreshHistoricalMetrics();

      // Refresh current metrics every 5 seconds
      metricsIntervalId = setInterval(
        refreshCurrentMetrics,
        5000
      );

      // Refresh historical metrics every 30 seconds
      historyIntervalId = setInterval(
        refreshHistoricalMetrics,
        30000
      );

    } catch (err) {
      setError(err.message);

    } finally {
      setLoading(false);
    }
  };

  // Start fetching PC information
  fetchPCs();

  // Fetch incidents when dashboard loads
  fetchIncidents();

  // Clean up intervals when component is removed
  return () => {
    clearInterval(metricsIntervalId);
    clearInterval(historyIntervalId);
  };

}, []);


  return (
    <div className="app">

      {/* Sidebar */}
      <aside className="sidebar">

        <div className="logo">
          <Activity size={28} />
          <h2>SENTINEL</h2>
        </div>

        <p className="menu-title">MENU</p>

        <nav>
          <a className="nav-item active" href="#">
            <LayoutDashboard size={19} />
            Dashboard
          </a>

          <a className="nav-item" href="#">
            <Monitor size={19} />
            PC Monitoring
          </a>

          <a className="nav-item" href="#">
            <Globe size={19} />
            Website Monitoring
          </a>

          <a className="nav-item" href="#">
            <AlertTriangle size={19} />
            Incidents
          </a>

          <a className="nav-item" href="#">
            <Settings size={19} />
            Settings
          </a>
        </nav>

        <div className="sidebar-footer">
          <div className="user-avatar">T</div>

          <div>
            <h4>Administrator</h4>
            <p>System Admin</p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">

        {/* Topbar */}
        <header className="topbar">

          <div className="search-box">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search anything..."
            />
          </div>

          <div className="topbar-right">
            <Bell size={20} />
            <div className="profile">T</div>
          </div>

        </header>

        {/* Dashboard */}
        <section className="dashboard">

          <div className="page-heading">
            <div>
              <h1>Dashboard</h1>
              <p>
                Welcome back! Here's your system overview.
              </p>
            </div>

            <div className="system-status">
              <span className="status-dot"></span>
              All Systems Operational
            </div>
          </div>

          {/* Overview Cards */}
          <div className="stats-grid">

            {/* Total PCs */}
            <div className="stat-card">
              <div className="stat-top">
                <span>Total PCs</span>
                <Monitor />
              </div>

              <h2>{pcs.length}</h2>
              <p>Registered devices</p>
            </div>

            {/* Online PCs */}
            <div className="stat-card">
              <div className="stat-top">
                <span>Online PCs</span>
                <Wifi />
              </div>

              <h2 className="green">
                {pcs.filter(
                  (pc) => pc.status === "online"
                ).length}
              </h2>

              <p>Currently connected</p>
            </div>

            {/* Website Monitors */}
            <div className="stat-card">
              <div className="stat-top">
                <span>Website Monitors</span>
                <Globe />
              </div>

              <h2>01</h2>
              <p>Configured monitors</p>
            </div>

            {/* Active Incidents */}
            <div className="stat-card">
              <div className="stat-top">
                <span>Active Incidents</span>
                <AlertTriangle />
              </div>

              <h2>
                {incidents.filter(
                  (incident) => incident.status === "open"
                ).length}
              </h2>
              <p>Requiring attention</p>
            </div>

          </div>

          {/* Total Incidents */}
            <div className="stat-card">
              <div className="stat-top">
                <span>Total Incidents</span>
                <AlertTriangle />
              </div>

              <h2>{incidents.length}</h2>
              <p>All recorded incidents</p>
            </div>

            {/* Resolved Incidents */}
              <div className="stat-card">
                <div className="stat-top">
                  <span>Resolved Incidents</span>
                  <Activity />
                </div>

                <h2>
                  {incidents.filter(
                    (incident) => incident.status === "resolved"
                  ).length}
                </h2>

                <p>Successfully resolved</p>
            </div>

            {/* Incident Management */}
            <div className="section-heading">
              <div>
                <h2>Recent Incidents</h2>
                <p>Track and manage system incidents.</p>
              </div>
            </div>

            <div className="incident-table-container">
              {incidents.length === 0 ? (
                <p>No incidents recorded yet.</p>
              ) : (
                <table className="incident-table">
                  <thead>
                    <tr>
                      <th>Incident</th>
                      <th>PC</th>
                      <th>Severity</th>
                      <th>Status</th>
                      <th>Date</th>
                    </tr>
                  </thead>

                  <tbody>
                    {incidents.map((incident) => (
                      <tr key={incident._id}>
                        <td>{incident.title}</td>

                        <td>
                          {incident.pc?.name || "Unknown PC"}
                        </td>

                        <td>
                          <span className={`severity-${incident.severity}`}>
                            {incident.severity}
                          </span>
                        </td>

                        <td>
                          <span className={`${incident.status}-badge`}>
                            {incident.status}
                          </span>
                        </td>

                        <td>
                          {new Date(incident.createdAt).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
            {/* PC Monitoring */}
            <div className="section-heading">
              <div>
                <h2>PC Monitoring</h2>
                <p>
                  Monitor your registered devices and resources.
                </p>
              </div>

              <button className="view-button">
                View All
              </button>
            </div>

          {/* PC Loading, Error and Data Display */}
          {loading ? (
            <p>Loading PCs...</p>

          ) : error ? (
            <p>Error: {error}</p>

          ) : pcs.length === 0 ? (
            <p>No PCs registered yet.</p>

          ) : (
            pcs.map((pc) => {
              const metrics = pcMetrics[pc._id];
              // Get historical metrics for this PC
              const history = metricHistory[pc._id] || [];

              // Prepare CPU and RAM data for graphs
              const chartData = history.map((item) => ({
                time: new Date(item.recordedAt).toLocaleTimeString(),
                cpu: item.cpuUsage,
                ram: item.ramUsage
              }));

              // Get current metric values
              const cpuUsage = metrics?.cpuUsage ?? 0;
              const ramUsage = metrics?.ramUsage ?? 0;
              const diskUsage = metrics?.disks?.[0]?.usage ?? 0;

              return (
                <div className="pc-card" key={pc._id}>

                  <div className="pc-header">

                    <div className="pc-info">
                      <div className="pc-icon">
                        <Monitor size={23} />
                      </div>

                      <div>
                        <h3>{pc.name}</h3>
                        <p>
                          {pc.hostname} · {pc.operatingSystem}
                        </p>
                      </div>
                    </div>

                    <span className={`${pc.status}-badge`}>
                      {pc.status}
                    </span>

                  </div>

                  {/* PC Performance Metrics */}
                  <div className="metrics-grid">

                    {/* CPU Usage */}
                    <div className="metric">
                      <div className="metric-title">
                        <Cpu size={18} />
                        CPU Usage
                      </div>

                      <h2>
                        {metrics?.cpuUsage ?? "--"}%
                      </h2>

                      <div className="progress-bar">
                        <div
                          className="progress-fill cpu-fill"
                          style={{
                            width: `${Math.min(100, Math.max(0, cpuUsage))}%`
                          }}
                        />
                      </div>
                    </div>

                    {/* RAM Usage */}
                    <div className="metric">
                      <div className="metric-title">
                        <MemoryStick size={18} />
                        RAM Usage
                      </div>

                      <h2>
                        {metrics?.ramUsage ?? "--"}%
                      </h2>

                      <div className="progress-bar">
                        <div
                          className="progress-fill ram-fill"
                          style={{
                            width: `${Math.min(100, Math.max(0, ramUsage))}%`
                          }}
                        />
                      </div>
                    </div>

                    {/* Disk Usage */}
                    <div className="metric">
                      <div className="metric-title">
                        <HardDrive size={18} />
                        Disk Usage
                      </div>

                      <h2>
                        {metrics?.disks?.[0]?.usage ?? "--"}%
                      </h2>

                      <div className="progress-bar">
                        <div
                          className="progress-fill disk-fill"
                          style={{
                            width: `${Math.min(100, Math.max(0, diskUsage))}%`
                          }}
                        />
                      </div>
                    </div>

                  </div>

                  {/* Historical Performance Graphs */}
                  <div className="charts-grid">

                    {/* CPU Usage Graph */}
                    <div className="chart-card">
                      <h3>CPU Usage History</h3>

                      <ResponsiveContainer width="100%" height={250}>
                        <LineChart data={chartData}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#273449" />

                          <XAxis dataKey="time" stroke="#94a3b8" />
                          <YAxis domain={[0, 100]} stroke="#94a3b8" />

                          <Tooltip />

                          <Line
                            type="monotone"
                            dataKey="cpu"
                            stroke="#60a5fa"
                            strokeWidth={2}
                            dot={false}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>

                    {/* RAM Usage Graph */}
                    <div className="chart-card">
                      <h3>RAM Usage History</h3>

                      <ResponsiveContainer width="100%" height={250}>
                        <LineChart data={chartData}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#273449" />

                          <XAxis dataKey="time" stroke="#94a3b8" />
                          <YAxis domain={[0, 100]} stroke="#94a3b8" />

                          <Tooltip />

                          <Line
                            type="monotone"
                            dataKey="ram"
                            stroke="#a78bfa"
                            strokeWidth={2}
                            dot={false}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>

                  </div>


                </div>
              );
            })
          )}

          {/* Website Monitoring */}
          <div className="section-heading">
            <div>
              <h2>Website Monitoring</h2>
              <p>Overview of monitored websites.</p>
            </div>
          </div>

          <div className="website-card">

            <div className="website-icon">
              <Globe size={22} />
            </div>

            <div className="website-info">
              <h3>Example Website</h3>
              <p>https://example.com</p>
            </div>

            <span className="online-badge">
              <span className="status-dot"></span>
              Active
            </span>

          </div>

        </section>

      </main>

    </div>
  );
}

export default App;
