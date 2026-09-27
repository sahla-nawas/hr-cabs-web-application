export default function VehicleDetails() {
  return (
    <main
      style={{
        minHeight: "100vh",
        backgroundColor: "#f5f7fa",
        padding: "40px",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <div
        style={{
          maxWidth: "800px",
          margin: "0 auto",
          backgroundColor: "white",
          padding: "30px",
          borderRadius: "12px",
        }}
      >
        <h1>Vehicle Details</h1>

        <h2>WagonR</h2>

        <p>
          <strong>Type:</strong> Car
        </p>

        <p>
          <strong>Colour:</strong> Blue
        </p>

        <p>
          <strong>Rental Price:</strong> Rs. 8,000 / day
        </p>

        <p>
          <strong>Status:</strong> Available
        </p>

        <button
          style={{
            padding: "10px 20px",
            backgroundColor: "#222",
            color: "white",
            border: "none",
            borderRadius: "6px",
          }}
        >
          Book Vehicle
        </button>
      </div>
    </main>
  );
}