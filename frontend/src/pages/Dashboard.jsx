import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Ticket,
  Clock,
  CheckCircle,
  AlertCircle,
  Plus,
  LogOut,
  RefreshCw,
} from "lucide-react";

import api from "../api/axios";
import { useAuth } from "../context/useAuth";

function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    total_tickets: 0,
    open_tickets: 0,
    in_progress_tickets: 0,
    resolved_tickets: 0,
    closed_tickets: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchStats = async () => {
    try {
      setError("");
      const response = await api.get("/dashboard/stats");
      setStats(response.data);
    } catch (err) {
      setError(
        err.response?.data?.detail || "Unable to load dashboard statistics."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const cards = [
    {
      title: "Total Tickets",
      value: stats.total_tickets,
      icon: Ticket,
      className: "total-card",
    },
    {
      title: "Open Tickets",
      value: stats.open_tickets,
      icon: AlertCircle,
      className: "open-card",
    },
    {
      title: "In Progress",
      value: stats.in_progress_tickets,
      icon: Clock,
      className: "progress-card",
    },
    {
      title: "Resolved",
      value: stats.resolved_tickets,
      icon: CheckCircle,
      className: "resolved-card",
    },
  ];

  return (
    <div className="dashboard-page">
      <header className="dashboard-header">
        <div>
          <h1>SupportHub</h1>
          <p>Ticket Management System</p>
        </div>

        <div className="header-actions">
          <span className="welcome-user">
            Welcome, {user?.name || "User"}
          </span>

          <button className="logout-button" onClick={handleLogout}>
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </header>

      <main className="dashboard-content">
        <div className="dashboard-heading">
          <div>
            <h2>Dashboard</h2>
            <p>Overview of your support tickets</p>
          </div>

          <div className="dashboard-actions">
            <button
              className="refresh-button"
              onClick={fetchStats}
              disabled={loading}
            >
              <RefreshCw size={16} />
              Refresh
            </button>

            <Link to="/tickets/create" className="create-ticket-button">
              <Plus size={18} />
              Create Ticket
            </Link>
          </div>
        </div>

        {error && <div className="error-message">{error}</div>}

        {loading ? (
          <p className="loading-message">Loading dashboard...</p>
        ) : (
          <>
            <div className="stats-grid">
              {cards.map((card) => {
                const Icon = card.icon;

                return (
                  <div className={`stat-card ${card.className}`} key={card.title}>
                    <div className="stat-card-info">
                      <p>{card.title}</p>
                      <h3>{card.value}</h3>
                    </div>

                    <div className="stat-icon">
                      <Icon size={25} />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="dashboard-bottom">
              <div className="dashboard-panel">
                <h3>Ticket Summary</h3>

                <div className="summary-row">
                  <span>Open</span>
                  <strong>{stats.open_tickets}</strong>
                </div>

                <div className="summary-row">
                  <span>In Progress</span>
                  <strong>{stats.in_progress_tickets}</strong>
                </div>

                <div className="summary-row">
                  <span>Resolved</span>
                  <strong>{stats.resolved_tickets}</strong>
                </div>

                <div className="summary-row">
                  <span>Closed</span>
                  <strong>{stats.closed_tickets}</strong>
                </div>
              </div>

              <div className="dashboard-panel quick-actions">
                <h3>Quick Actions</h3>

                <Link to="/tickets/create">
                  <Plus size={18} />
                  Create New Ticket
                </Link>

                <Link to="/tickets">
                  <Ticket size={18} />
                  View All Tickets
                </Link>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}

export default Dashboard;