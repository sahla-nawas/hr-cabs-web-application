export default function Navbar() {
  return (
    <nav
      style={{
        backgroundColor: "#222",
        padding: "15px 30px",
        color: "white",
      }}
    >
      <div
        style={{
          maxWidth: "1100px",
          margin: "0 auto",
          display: "flex",
          justifyContent: "space-between",
        }}
      >
        <strong>HR CABS</strong>

        <div>
          <a href="/" style={{ color: "white", marginRight: "20px" }}>
            Home
          </a>

          <a href="/vehicles/1" style={{ color: "white" }}>
            Vehicles
          </a>
        </div>
      </div>
    </nav>
  );
}