import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";

export default function PublicBooking() {

  const { username } = useParams();

  const [notary, setNotary] = useState(null);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [service, setService] = useState("");
  const [afterHours, setAfterHours] = useState(false);

  const basePrice = 50;
  const afterHoursFee = afterHours ? 25 : 0;
  const total = service ? basePrice + afterHoursFee : 0;

  // 🔍 Load notary info by username
  useEffect(() => {
    fetch(`http://localhost:5000/api/notary/${username}`)
      .then((res) => {
        if (!res.ok) throw new Error("Notary not found");
        return res.json();
      })
      .then(setNotary)
      .catch(() => setError("Notary not found"));
  }, [username]);

  async function handleSubmit(e) {
    e.preventDefault();

    if (!name || !phone || !service) {
      setError("Please fill all required fields");
      return;
    }

    const bookingData = {
      username,
      name,
      phone,
      service,
      afterHours,
      price: total,
    };

    try {
      const res = await fetch("http://localhost:5000/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bookingData),
      });

      if (!res.ok) throw new Error("Failed");

      setSubmitted(true);
    } catch {
      setError("Failed to submit booking");
    }
  }

  if (error) {
    return (
      <div className="container mt-5">
        <h4 className="text-danger">{error}</h4>
      </div>
    );
  }

  if (!notary) {
    return (
      <div className="container mt-5">
        <p>Loading notary...</p>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="container mt-5" style={{ maxWidth: "500px" }}>
        <h3>Request Sent ✅</h3>
        <p>
          Thank you <strong>{name}</strong>.  
          {notary.name} will contact you shortly.
        </p>
      </div>
    );
  }

  return (
    <div className="container mt-5" style={{ maxWidth: "500px" }}>
      <h3 className="mb-3">
        Book a Notary — {notary.name}
      </h3>

      <form onSubmit={handleSubmit}>
        <input
          className="form-control mb-3"
          placeholder="Your Full Name *"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <input
          className="form-control mb-3"
          placeholder="Phone Number *"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />

        <select
          className="form-select mb-3"
          value={service}
          onChange={(e) => setService(e.target.value)}
        >
          <option value="">Select Service *</option>
          <option value="ack">Acknowledgment</option>
          <option value="jurat">Jurat</option>
          <option value="loan">Loan Signing</option>
        </select>

        <div className="form-check mb-3">
          <input
            type="checkbox"
            className="form-check-input"
            checked={afterHours}
            onChange={() => setAfterHours(!afterHours)}
          />
          <label className="form-check-label">
            After-hours appointment (+$25)
          </label>
        </div>

        {service && (
          <h5 className="mb-3">
            Total Price: <strong>${total}</strong>
          </h5>
        )}

        <button className="btn btn-primary w-100">
          Request Appointment
        </button>
      </form>
    </div>
  );
}
