import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  ArrowLeft,
  Search,
  Plus,
  RefreshCw,
  Eye,
  Ticket,
} from "lucide-react";

import api from "../api/axios";

function TicketList() {
  const location = useLocation();

  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(
    location.state?.success || ""
  );

  const [filters, setFilters] = useState({
    search: "",
    status_filter: "",
    priority_filter: "",
    category_filter: "",
  });

  const fetchTickets = async () => {
    try {
      setLoading(true);
      setError("");

      const params = {};

      Object.entries(filters).forEach(([key, value]) => {
        if (value.trim()) {
          params[key] = value.trim();
        }
      });

      const response = await api.get("/tickets", { params });

      setTickets(response.data);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to load tickets. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, [
    filters.search,
    filters.status_filter,
    filters.priority_filter,
    filters.category_filter,
  ]);

  const handleChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value,
    });
  };

  const handleReset = () => {
    setFilters({
      search: "",
      status_filter: "",
      priority_filter: "",
      category_filter: "",
    });
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="ticket-list-page">
      <header className="dashboard-header">
        <div>
          <h1>SupportHub</h1>
          <p>Ticket Management System</p>
        </div>

        <Link to="/tickets/create" className="create-ticket-button">
          <Plus size={18} />
          Create Ticket
        </Link>
      </header>

      <main className="ticket-list-content">
        <Link to="/dashboard" className="back-link">
          <ArrowLeft size={18} />
          Back to Dashboard
        </Link>

        <div className="ticket-list-heading">
          <div>
            <h2>All Tickets</h2>
            <p>Manage and track your support requests.</p>
          </div>

          <button
            className="refresh-button"
            onClick={fetchTickets}
            disabled={loading}
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        {success && (
          <div className="success-message">
            {success}
          </div>
        )}

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        <div className="ticket-filters">
          <div className="search-box">
            <Search size={18} />

            <input
              type="text"
              name="search"
              placeholder="Search tickets..."
              value={filters.search}
              onChange={handleChange}
            />
          </div>

          <select
            name="status_filter"
            value={filters.status_filter}
            onChange={handleChange}
          >
            <option value="">All Statuses</option>
            <option value="open">Open</option>
            <option value="in_progress">In Progress</option>
            <option value="resolved">Resolved</option>
            <option value="closed">Closed</option>
          </select>

          <select
            name="priority_filter"
            value={filters.priority_filter}
            onChange={handleChange}
          >
            <option value="">All Priorities</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>

          <select
            name="category_filter"
            value={filters.category_filter}
            onChange={handleChange}
          >
            <option value="">All Categories</option>
            <option value="Technical Support">Technical Support</option>
            <option value="Billing">Billing</option>
            <option value="Account">Account</option>
            <option value="General">General</option>
            <option value="Other">Other</option>
          </select>

          <button
            className="reset-filter-button"
            onClick={handleReset}
          >
            Reset
          </button>
        </div>

        <div className="ticket-list-summary">
          <Ticket size={18} />
          <span>
            {tickets.length} ticket(s) found
          </span>
        </div>

        {loading ? (
          <p className="loading-message">
            Loading tickets...
          </p>
        ) : tickets.length === 0 ? (
          <div className="empty-state">
            <Ticket size={40} />
            <h3>No tickets found</h3>
            <p>Try changing your filters or create a new ticket.</p>

            <Link
              to="/tickets/create"
              className="create-ticket-button"
            >
              <Plus size={18} />
              Create Ticket
            </Link>
          </div>
        ) : (
          <div className="ticket-table-container">
            <table className="ticket-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Ticket</th>
                  <th>Category</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {tickets.map((ticket) => (
                  <tr key={ticket.id}>
                    <td>#{ticket.id}</td>

                    <td>
                      <strong>{ticket.title}</strong>
                    </td>

                    <td>{ticket.category}</td>

                    <td>
                      <span className={`priority-badge ${ticket.priority}`}>
                        {ticket.priority}
                      </span>
                    </td>

                    <td>
                      <span className={`status-badge ${ticket.status}`}>
                        {ticket.status.replace("_", " ")}
                      </span>
                    </td>

                    <td>
                      {formatDate(ticket.created_at)}
                    </td>

                    <td>
                      <Link
                        to={`/tickets/${ticket.id}`}
                        className="view-ticket-button"
                      >
                        <Eye size={16} />
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}

export default TicketList;