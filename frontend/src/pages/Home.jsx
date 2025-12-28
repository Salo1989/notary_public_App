import { Link } from "react-router-dom";

export default function Home() {
  return (
    <div className="container mt-5 text-center">
      <h1 className="mb-3">Mobile Notary Booking</h1>

      <p className="lead mb-4">
        Book a trusted mobile notary in minutes.  
        Notaries manage bookings, clients book instantly.
      </p>

      <div className="d-flex justify-content-center gap-3">
        <Link to="/login" className="btn btn-primary btn-lg">
          Notary Login
        </Link>

        <Link to="/signup" className="btn btn-outline-secondary btn-lg">
          Create Notary Account
        </Link>
      </div>

      <hr className="my-5" />

      <p className="text-muted">
        Looking to book a notary? Ask them for their booking link.
      </p>
    </div>
  );
}
