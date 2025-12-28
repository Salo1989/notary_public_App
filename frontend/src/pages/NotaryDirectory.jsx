import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

export default function NotaryDirectory() {
  const [notaries, setNotaries] = useState([]);

  useEffect(() => {
    fetch("http://localhost:5000/api/notaries")
      .then((res) => res.json())
      .then(setNotaries);
  }, []);

  return (
    <div className="container mt-5">
      <h2 className="mb-4">Available Notaries</h2>

      {notaries.length === 0 ? (
        <p>No notaries available.</p>
      ) : (
        <div className="row">
          {notaries.map((n) => (
            <div className="col-md-4 mb-3" key={n.username}>
              <div className="card h-100">
                <div className="card-body">
                  <h5 className="card-title">{n.name}</h5>

                  <Link
  to={`/notary/${n.username}`}
  className="btn btn-outline-primary me-2"
>
  View Profile
</Link>

<Link
  to={`/book/${n.username}`}
  className="btn btn-primary"
>
  Book Now
</Link>

                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
