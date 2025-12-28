function Signup() {
  return (
    <div className="container mt-5" style={{ maxWidth: "400px" }}>
      <h3 className="text-center mb-4">Create Notary Account</h3>

      <input
        type="email"
        className="form-control mb-3"
        placeholder="Email"
      />

      <input
        type="password"
        className="form-control mb-3"
        placeholder="Password"
      />

      <button className="btn btn-success w-100">
        Sign Up
      </button>

      <p className="text-center mt-3">
        Already have an account? <a href="/">Login</a>
      </p>
    </div>
  );
}

export default Signup;
