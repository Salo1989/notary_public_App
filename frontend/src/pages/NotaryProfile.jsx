import { useParams, Link } from "react-router-dom";
import { useEffect, useState } from "react";

export default function NotaryProfile() {
  const { username } = useParams();
  const [notary, setNotary] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`http://localhost:5000/api/notary/${username}`)
      .then((res) => {
        if (!res.ok) throw new Error("Notary not found");
        return res.json();
      })
      .then(setNotary)
      .catch(() => setError("Notary not found"));
  }, [username]);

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
        <p>Loading profile...</p>
      </div>
    );
  }

  return (
    <div className="container mt-5" style={{ maxWidth: "600px" }}>
      <div className="card">
        <div className="card-body text-center">
          <h2 className="card-title">{notary.name}</h2>
          <p className="text-muted">@{notary.username}</p>

          <p className="mt-3">
            Mobile notary services available.  
            Fast, professional, and reliable.
          </p>

          <Link
            to={`/book/${notary.username}`}
            className="btn btn-primary btn-lg mt-3"
          >
            Book Appointment
          </Link>
        </div>
      </div>
    </div>
  );
}
