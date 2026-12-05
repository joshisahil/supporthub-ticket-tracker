import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  RefreshCw,
  Save,
  Trash2,
  Clock,
  Ticket,
} from "lucide-react";

import api from "../api/axios";

function TicketDetails() {
  const { ticketId } = useParams();
  const navigate = useNavigate();

  const [ticket, setTicket] = useState(null);
  const [history, setHistory] = useState([]);

  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Fetch ticket details and status history
  const fetchTicketDetails = async () => {
    try {
      setLoading(true);
      setError("");

      const [ticketResponse, historyResponse] = await Promise.all([
        api.get(`/tickets/${ticketId}`),
        api.get(`/tickets/${ticketId}/history`),
      ]);

      setTicket(ticketResponse.data);
      setStatus(ticketResponse.data.status);
      setPriority(ticketResponse.data.priority);
      setHistory(historyResponse.data);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to load ticket details."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTicketDetails();
  }, [ticketId]);

  // Update ticket
  const handleUpdate = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      await api.put(`/tickets/${ticketId}`, {
        status,
        priority,
      });

      setSuccess("Ticket updated successfully!");

      await fetchTicketDetails();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to update ticket."
      );
    } finally {
      setSaving(false);
    }
  };

  // Delete ticket
  const handleDelete = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this ticket? This action cannot be undone."
    );

    if (!confirmed) return;

    try {
      setDeleting(true);
      setError("");

      await api.delete(`/tickets/${ticketId}`);

      navigate("/tickets", {
        state: {
          success: "Ticket deleted successfully!",
        },
      });
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to delete ticket."
      );
      setDeleting(false);
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (loading) {
    return (
      <div className="loading-screen">
        Loading ticket details...
      </div>
    );
  }

  if (!ticket) {
    return (
      <div className="form-page">
        <div className="form-container">
          <div className="error-message">
            {error || "Ticket not found."}
          </div>

          <Link to="/tickets" className="back-link">
            <ArrowLeft size={18} />
            Back to Tickets
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="ticket-details-page">
      <header className="dashboard-header">
        <div>
          <h1>SupportHub</h1>
          <p>Ticket Management System</p>
        </div>

        <Link to="/tickets" className="back-link">
          <ArrowLeft size={18} />
          All Tickets
        </Link>
      </header>

      <main className="ticket-details-content">
        <div className="ticket-details-heading">
          <div>
            <h2>Ticket #{ticket.id}</h2>
            <p>View and manage your support request.</p>
          </div>

          <button
            className="refresh-button"
            onClick={fetchTicketDetails}
            disabled={loading}
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        {success && (
          <div className="success-message">
            {success}
          </div>
        )}

        <div className="ticket-details-grid">
          {/* Ticket Information */}
          <section className="details-panel">
            <div className="panel-heading">
              <Ticket size={20} />
              <h3>Ticket Information</h3>
            </div>

            <div className="ticket-information">
              <div className="detail-item">
                <span>Title</span>
                <strong>{ticket.title}</strong>
              </div>

              <div className="detail-item">
                <span>Description</span>
                <p>{ticket.description}</p>
              </div>

              <div className="detail-item">
                <span>Category</span>
                <strong>{ticket.category}</strong>
              </div>

              <div className="detail-item">
                <span>Created At</span>
                <strong>{formatDate(ticket.created_at)}</strong>
              </div>

              <div className="detail-item">
                <span>Current Status</span>
                <span className={`status-badge ${ticket.status}`}>
                  {ticket.status.replace("_", " ")}
                </span>
              </div>

              <div className="detail-item">
                <span>Current Priority</span>
                <span className={`priority-badge ${ticket.priority}`}>
                  {ticket.priority}
                </span>
              </div>
            </div>
          </section>

          {/* Update Ticket */}
          <section className="details-panel">
            <div className="panel-heading">
              <Save size={20} />
              <h3>Update Ticket</h3>
            </div>

            <form onSubmit={handleUpdate}>
              <div className="form-group">
                <label>Ticket Status</label>

                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  required
                >
                  <option value="open">Open</option>
                  <option value="in_progress">In Progress</option>
                  <option value="resolved">Resolved</option>
                  <option value="closed">Closed</option>
                </select>
              </div>

              <div className="form-group">
                <label>Ticket Priority</label>

                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  required
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={saving}
              >
                <Save size={17} />
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </form>

            <button
              className="delete-ticket-button"
              onClick={handleDelete}
              disabled={deleting}
            >
              <Trash2 size={17} />
              {deleting ? "Deleting..." : "Delete Ticket"}
            </button>
          </section>
        </div>

        {/* Status History */}
        <section className="details-panel history-panel">
          <div className="panel-heading">
            <Clock size={20} />
            <h3>Status History</h3>
          </div>

          {history.length === 0 ? (
            <p className="empty-history">
              No status changes recorded yet.
            </p>
          ) : (
            <div className="history-list">
              {history.map((item) => (
                <div className="history-item" key={item.id}>
                  <div className="history-marker"></div>

                  <div className="history-information">
                    <strong>
                      {item.old_status
                        ? `${item.old_status.replace("_", " ")} → ${item.new_status.replace("_", " ")}`
                        : `Ticket created with status: ${item.new_status}`}
                    </strong>

                    <span>
                      {formatDate(item.changed_at)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default TicketDetails;