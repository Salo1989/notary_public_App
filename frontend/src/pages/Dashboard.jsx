import { useEffect, useState } from "react";

export default function Dashboard() {
  const [bookings, setBookings] = useState([]);

  async function loadBookings() {
    const response = await fetch("http://localhost:5000/api/bookings", {
      credentials: "include",
    });

    if (response.status === 401) {
      window.location.href = "/login";
      return;
    }

    const data = await response.json();
    setBookings(data);
  }

  useEffect(() => {
    loadBookings();
  }, []);

  async function updateStatus(id, status) {
    await fetch(`http://localhost:5000/api/bookings/${id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({ status }),
    });

    loadBookings();
  }

  return (
    <div className="container mt-5">
      <h2 className="mb-4">Notary Dashboard</h2>

      {bookings.length === 0 ? (
        <p>No bookings yet.</p>
      ) : (
        <table className="table table-bordered">
          <thead className="table-light">
            <tr>
              <th>Client</th>
              <th>Phone</th>
              <th>Service</th>
              <th>Price</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((b) => (
              <tr key={b.id}>
                <td>{b.name}</td>
                <td>{b.phone}</td>
                <td>{b.service}</td>
                <td>${b.price}</td>
                <td>
                  <span className="badge bg-primary">{b.status}</span>
                </td>
                <td>
                  {b.status !== "Contacted" && (
                    <button
                      className="btn btn-sm btn-outline-warning me-2"
                      onClick={() => updateStatus(b.id, "Contacted")}
                    >
                      Mark Contacted
                    </button>
                  )}

                  {b.status !== "Completed" && (
                    <button
                      className="btn btn-sm btn-outline-success"
                      onClick={() => updateStatus(b.id, "Completed")}
                    >
                      Mark Completed
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
