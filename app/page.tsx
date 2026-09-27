"use client";

import { useState } from "react";
import Navbar from "./navbar";

type Vehicle = {
  id: number;
  name: string;
  type: string;
  year: number;
  selfDrivePrice: number;
  withDriverPrice: string;
  color: string;
  status: string;
  includedKm?: number;
  extraKmPrice?: number;
  image: string;
};

export default function Home() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([
    {
      id: 1,
      name: "Suzuki WagonR 44s FZ",
      type: "Car",
      year: 2015,
      selfDrivePrice: 8000,
      withDriverPrice: "Price depends on distance + fuel",
      color: "Blue",
      status: "Available",
      includedKm: 300,
      extraKmPrice: 30,
      image: "/vehicles/wagonr-blue.jpg",
    },
    {
      id: 2,
      name: "Suzuki WagonR 44s FZ",
      type: "Car",
      year: 2015,
      selfDrivePrice: 8000,
      withDriverPrice: "Price depends on distance + fuel",
      color: "Purple",
      status: "Available",
      includedKm: 300,
      extraKmPrice: 30,
      image: "/vehicles/wagonr-purple.jpg",
    },
    {
      id: 3,
      name: "Suzuki WagonR 44s Stingray J Style",
      type: "Car",
      year: 2016,
      selfDrivePrice: 8000,
      withDriverPrice: "Price depends on distance + fuel",
      color: "White",
      status: "Available",
      includedKm: 300,
      extraKmPrice: 30,
      image: "/vehicles/wagonr-white.jpg",
    },
    {
      id: 4,
      name: "Suzuki WagonR 44s FZ",
      type: "Car",
      year: 2018,
      selfDrivePrice: 8000,
      withDriverPrice: "Price depends on distance + fuel",
      color: "Black",
      status: "Available",
      includedKm: 300,
      extraKmPrice: 30,
      image: "/vehicles/wagonr-black.jpg",
    },
    {
      id: 5,
      name: "Suzuki Every DA17",
      type: "Van",
      year: 2018,
      selfDrivePrice: 8000,
      withDriverPrice: "Price depends on distance + fuel",
      color: "White",
      status: "Available",
      includedKm: 300,
      extraKmPrice: 30,
      image: "/vehicles/suzuki-every-white.jpg",
    },
    {
      id: 6,
      name: "Toyota Hiace Super GL",
      type: "Van",
      year: 2000,
      selfDrivePrice: 0,
      withDriverPrice: "Rs. 90 / km (Driver + Fuel)",
      color: "White",
      status: "Available",
      image: "/vehicles/toyota-hiace-super-gl.jpg",
    },
  ]);

  const [selectedVehicle, setSelectedVehicle] =
    useState<Vehicle | null>(null);

  const [showAddForm, setShowAddForm] = useState(false);

  const [editingVehicle, setEditingVehicle] =
    useState<Vehicle | null>(null);

  const [newVehicle, setNewVehicle] = useState({
    name: "",
    type: "Car",
    year: 2025,
    color: "",
    selfDrive: "Available",
    withDriverPrice: "",
    status: "Available",
    image: "",
  });

  // =========================
  // ADD VEHICLE
  // =========================

  const handleAddVehicle = () => {
    if (!newVehicle.name || !newVehicle.color) {
      alert("Please enter vehicle name and colour.");
      return;
    }

    const newId =
      vehicles.length > 0
        ? Math.max(...vehicles.map((vehicle) => vehicle.id)) + 1
        : 1;

    const vehicleToAdd: Vehicle = {
      id: newId,
      name: newVehicle.name,
      type: newVehicle.type,
      year: Number(newVehicle.year),
      selfDrivePrice:
        newVehicle.selfDrive === "Available" ? 8000 : 0,
      withDriverPrice:
        newVehicle.withDriverPrice ||
        "Price depends on distance + fuel",
      color: newVehicle.color,
      status: newVehicle.status,
      includedKm:
        newVehicle.selfDrive === "Available" ? 300 : undefined,
      extraKmPrice:
        newVehicle.selfDrive === "Available" ? 30 : undefined,
      image:
        newVehicle.image || "/vehicles/wagonr-blue.jpg",
    };

    setVehicles([...vehicles, vehicleToAdd]);

    setNewVehicle({
      name: "",
      type: "Car",
      year: 2025,
      color: "",
      selfDrive: "Available",
      withDriverPrice: "",
      status: "Available",
      image: "",
    });

    setShowAddForm(false);

    alert("Vehicle added successfully!");
  };

  // =========================
  // EDIT VEHICLE
  // =========================

  const handleEditVehicle = () => {
    if (!editingVehicle) return;

    if (!editingVehicle.name || !editingVehicle.color) {
      alert("Please enter vehicle name and colour.");
      return;
    }

    const updatedVehicles = vehicles.map((vehicle) =>
      vehicle.id === editingVehicle.id
        ? {
            ...editingVehicle,
            selfDrivePrice:
              editingVehicle.selfDrivePrice > 0 ? 8000 : 0,
            includedKm:
              editingVehicle.selfDrivePrice > 0
                ? 300
                : undefined,
            extraKmPrice:
              editingVehicle.selfDrivePrice > 0
                ? 30
                : undefined,
          }
        : vehicle
    );

    setVehicles(updatedVehicles);
    setEditingVehicle(null);

    alert("Vehicle updated successfully!");
  };

  // =========================
  // DELETE VEHICLE
  // =========================

  const handleDeleteVehicle = (id: number) => {
    const vehicle = vehicles.find(
      (vehicle) => vehicle.id === id
    );

    if (!vehicle) return;

    const confirmDelete = window.confirm(
      `Are you sure you want to delete ${vehicle.name}?`
    );

    if (!confirmDelete) return;

    setVehicles(
      vehicles.filter((vehicle) => vehicle.id !== id)
    );

    alert("Vehicle deleted successfully!");
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "#f7f7f7",
      }}
    >
      <Navbar />

      <main
        style={{
          maxWidth: "1200px",
          margin: "0 auto",
          padding: "30px 20px 50px",
        }}
      >
        {/* =========================
            HEADER
        ========================= */}

        <div
          style={{
            backgroundColor: "white",
            padding: "25px",
            borderRadius: "10px",
            marginBottom: "25px",
            border: "1px solid #e1e1e1",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "20px",
              flexWrap: "wrap",
            }}
          >
            <div>
              <h1
                style={{
                  margin: "0 0 8px 0",
                  fontSize: "30px",
                  color: "#222",
                }}
              >
                HR CABS
              </h1>

              <p
                style={{
                  margin: 0,
                  color: "#666",
                  fontSize: "15px",
                }}
              >
                SAFE. RELIABLE. ON TIME.
              </p>

              <p
                style={{
                  marginTop: "12px",
                  marginBottom: 0,
                  color: "#777",
                  fontSize: "14px",
                }}
              >
                Vehicle Management System
              </p>
            </div>

            {/* ADD VEHICLE */}

            <button
              onClick={() => setShowAddForm(true)}
              style={{
                padding: "11px 20px",
                backgroundColor: "#f97316",
                color: "white",
                border: "1px solid #f97316",
                borderRadius: "6px",
                cursor: "pointer",
                fontSize: "15px",
                fontWeight: "600",
                minWidth: "145px",
                transition: "0.2s",
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.backgroundColor =
                  "#ea580c";
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.backgroundColor =
                  "#f97316";
              }}
            >
              + Add Vehicle
            </button>
          </div>
        </div>

        {/* =========================
            ADD VEHICLE FORM
        ========================= */}

        {showAddForm && (
          <div
            style={{
              backgroundColor: "white",
              padding: "25px",
              borderRadius: "10px",
              marginBottom: "25px",
              border: "1px solid #e1e1e1",
            }}
          >
            <h2
              style={{
                marginTop: 0,
                marginBottom: "20px",
                color: "#222",
                fontSize: "22px",
              }}
            >
              Add New Vehicle
            </h2>

            <div
              style={{
                display: "grid",
                gridTemplateColumns:
                  "repeat(auto-fit, minmax(250px, 1fr))",
                gap: "16px",
              }}
            >
              {/* VEHICLE NAME */}

              <div>
                <label
                  style={{
                    display: "block",
                    marginBottom: "6px",
                    fontWeight: "600",
                    fontSize: "14px",
                  }}
                >
                  Vehicle Name
                </label>

                <input
                  type="text"
                  value={newVehicle.name}
                  onChange={(e) =>
                    setNewVehicle({
                      ...newVehicle,
                      name: e.target.value,
                    })
                  }
                  placeholder="Enter vehicle name"
                  style={{
                    width: "100%",
                    padding: "10px",
                    border: "1px solid #ccc",
                    borderRadius: "5px",
                    boxSizing: "border-box",
                  }}
                />
              </div>

              {/* VEHICLE TYPE */}

              <div>
                <label
                  style={{
                    display: "block",
                    marginBottom: "6px",
                    fontWeight: "600",
                    fontSize: "14px",
                  }}
                >
                  Vehicle Type
                </label>

                <select
                  value={newVehicle.type}
                  onChange={(e) =>
                    setNewVehicle({
                      ...newVehicle,
                      type: e.target.value,
                    })
                  }
                  style={{
                    width: "100%",
                    padding: "10px",
                    border: "1px solid #ccc",
                    borderRadius: "5px",
                    boxSizing: "border-box",
                  }}
                >
                  <option value="Car">Car</option>
                  <option value="Van">Van</option>
                </select>
              </div>

              {/* YEAR */}

              <div>
                <label
                  style={{
                    display: "block",
                    marginBottom: "6px",
                    fontWeight: "600",
                    fontSize: "14px",
                  }}
                >
                  Year
                </label>

                <input
                  type="number"
                  value={newVehicle.year}
                  onChange={(e) =>
                    setNewVehicle({
                      ...newVehicle,
                      year: Number(e.target.value),
                    })
                  }
                  style={{
                    width: "100%",
                    padding: "10px",
                    border: "1px solid #ccc",
                    borderRadius: "5px",
                    boxSizing: "border-box",
                  }}
                />
              </div>

              {/* COLOUR */}

              <div>
                <label
                  style={{
                    display: "block",
                    marginBottom: "6px",
                    fontWeight: "600",
                    fontSize: "14px",
                  }}
                >
                  Colour
                </label>

                <input
                  type="text"
                  value={newVehicle.color}
                  onChange={(e) =>
                    setNewVehicle({
                      ...newVehicle,
                      color: e.target.value,
                    })
                  }
                  placeholder="e.g. Blue"
                  style={{
                    width: "100%",
                    padding: "10px",
                    border: "1px solid #ccc",
                    borderRadius: "5px",
                    boxSizing: "border-box",
                  }}
                />
              </div>

              {/* SELF DRIVE */}

              <div>
                <label
                  style={{
                    display: "block",
                    marginBottom: "6px",
                    fontWeight: "600",
                    fontSize: "14px",
                  }}
                >
                  Self Drive
                </label>

                <select
                  value={newVehicle.selfDrive}
                  onChange={(e) =>
                    setNewVehicle({
                      ...newVehicle,
                      selfDrive: e.target.value,
                    })
                  }
                  style={{
                    width: "100%",
                    padding: "10px",
                    border: "1px solid #ccc",
                    borderRadius: "5px",
                    boxSizing: "border-box",
                  }}
                >
                  <option value="Available">
                    Available - Rs. 8,000/day
                  </option>

                  <option value="Not Available">
                    Not Available
                  </option>
                </select>
              </div>

              {/* DRIVER + FUEL */}

              <div>
                <label
                  style={{
                    display: "block",
                    marginBottom: "6px",
                    fontWeight: "600",
                    fontSize: "14px",
                  }}
                >
                  With Driver + Fuel
                </label>

                <input
                  type="text"
                  value={newVehicle.withDriverPrice}
                  onChange={(e) =>
                    setNewVehicle({
                      ...newVehicle,
                      withDriverPrice: e.target.value,
                    })
                  }
                  placeholder="Price depends on distance + fuel"
                  style={{
                    width: "100%",
                    padding: "10px",
                    border: "1px solid #ccc",
                    borderRadius: "5px",
                    boxSizing: "border-box",
                  }}
                />
              </div>

              {/* STATUS */}

              <div>
                <label
                  style={{
                    display: "block",
                    marginBottom: "6px",
                    fontWeight: "600",
                    fontSize: "14px",
                  }}
                >
                  Status
                </label>

                <select
                  value={newVehicle.status}
                  onChange={(e) =>
                    setNewVehicle({
                      ...newVehicle,
                      status: e.target.value,
                    })
                  }
                  style={{
                    width: "100%",
                    padding: "10px",
                    border: "1px solid #ccc",
                    borderRadius: "5px",
                    boxSizing: "border-box",
                  }}
                >
                  <option value="Available">Available</option>
                  <option value="Unavailable">
                    Unavailable
                  </option>
                </select>
              </div>

              {/* PHOTO */}

              <div>
                <label
                  style={{
                    display: "block",
                    marginBottom: "6px",
                    fontWeight: "600",
                    fontSize: "14px",
                  }}
                >
                  Photo Path
                </label>

                <input
                  type="text"
                  value={newVehicle.image}
                  onChange={(e) =>
                    setNewVehicle({
                      ...newVehicle,
                      image: e.target.value,
                    })
                  }
                  placeholder="/vehicles/example.jpg"
                  style={{
                    width: "100%",
                    padding: "10px",
                    border: "1px solid #ccc",
                    borderRadius: "5px",
                    boxSizing: "border-box",
                  }}
                />
              </div>
            </div>

            {/* FORM BUTTONS */}

            <div
              style={{
                display: "flex",
                gap: "10px",
                marginTop: "25px",
              }}
            >
              <button
                onClick={handleAddVehicle}
                style={{
                  padding: "10px 22px",
                  backgroundColor: "#f97316",
                  color: "white",
                  border: "1px solid #f97316",
                  borderRadius: "6px",
                  cursor: "pointer",
                  fontWeight: "600",
                  fontSize: "14px",
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.backgroundColor =
                    "#ea580c";
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.backgroundColor =
                    "#f97316";
                }}
              >
                Save Vehicle
              </button>

              <button
                onClick={() => setShowAddForm(false)}
                style={{
                  padding: "10px 22px",
                  backgroundColor: "white",
                  color: "#f97316",
                  border: "1px solid #f97316",
                  borderRadius: "6px",
                  cursor: "pointer",
                  fontWeight: "600",
                  fontSize: "14px",
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.backgroundColor =
                    "#fff7ed";
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.backgroundColor =
                    "white";
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* =========================
            VEHICLE COUNT
        ========================= */}

        <div
          style={{
            marginBottom: "18px",
            color: "#555",
            fontSize: "14px",
          }}
        >
          Total Vehicles: <strong>{vehicles.length}</strong>
        </div>

        {/* =========================
            VEHICLE CARDS
        ========================= */}

        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(auto-fit, minmax(280px, 1fr))",
            gap: "20px",
          }}
        >
          {vehicles.map((vehicle) => (
            <div
              key={vehicle.id}
              style={{
                backgroundColor: "white",
                border: "1px solid #ddd",
                borderRadius: "10px",
                overflow: "hidden",
                boxShadow:
                  "0 2px 6px rgba(0,0,0,0.06)",
              }}
            >
              {/* IMAGE */}

              <div
                style={{
                  width: "100%",
                  height: "200px",
                  backgroundColor: "#eee",
                }}
              >
                <img
                  src={vehicle.image}
                  alt={vehicle.name}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                  }}
                />
              </div>

              {/* CONTENT */}

              <div style={{ padding: "18px" }}>
                <h2
                  style={{
                    margin: "0 0 8px 0",
                    fontSize: "19px",
                    color: "#222",
                  }}
                >
                  {vehicle.name}
                </h2>

                <p
                  style={{
                    margin: "4px 0",
                    color: "#555",
                    fontSize: "14px",
                  }}
                >
                  <strong>Type:</strong> {vehicle.type}
                </p>

                <p
                  style={{
                    margin: "4px 0",
                    color: "#555",
                    fontSize: "14px",
                  }}
                >
                  <strong>Year:</strong> {vehicle.year}
                </p>

                <p
                  style={{
                    margin: "4px 0",
                    color: "#555",
                    fontSize: "14px",
                  }}
                >
                  <strong>Colour:</strong> {vehicle.color}
                </p>

                <p
                  style={{
                    margin: "4px 0",
                    color: "#555",
                    fontSize: "14px",
                  }}
                >
                  <strong>Status:</strong> {vehicle.status}
                </p>

                <hr
                  style={{
                    border: "none",
                    borderTop: "1px solid #eee",
                    margin: "14px 0",
                  }}
                />

                <p
                  style={{
                    margin: "6px 0",
                    fontSize: "14px",
                    color: "#333",
                  }}
                >
                  <strong>Self Drive:</strong>{" "}
                  {vehicle.selfDrivePrice === 0
                    ? "Not Available"
                    : `Rs. ${vehicle.selfDrivePrice.toLocaleString()}/day`}
                </p>

                <p
                  style={{
                    margin: "6px 0",
                    fontSize: "14px",
                    color: "#333",
                  }}
                >
                  <strong>Driver + Fuel:</strong>{" "}
                  {vehicle.withDriverPrice}
                </p>

                {vehicle.selfDrivePrice > 0 &&
                  vehicle.includedKm &&
                  vehicle.extraKmPrice && (
                    <>
                      <p
                        style={{
                          margin: "6px 0",
                          fontSize: "14px",
                          color: "#333",
                        }}
                      >
                        <strong>Included Distance:</strong>{" "}
                        {vehicle.includedKm} km/day
                      </p>

                      <p
                        style={{
                          margin: "6px 0",
                          fontSize: "14px",
                          color: "#333",
                        }}
                      >
                        <strong>Extra Distance:</strong> Rs.{" "}
                        {vehicle.extraKmPrice}/km
                      </p>
                    </>
                  )}

                {/* =========================
                    CRUD BUTTONS
                ========================= */}

                <div
                  style={{
                    display: "flex",
                    gap: "8px",
                    marginTop: "18px",
                  }}
                >
                  {/* VIEW */}

                  <button
                    onClick={() =>
                      setSelectedVehicle(vehicle)
                    }
                    style={{
                      flex: 1,
                      padding: "10px 8px",
                      backgroundColor: "#f97316",
                      color: "white",
                      border: "1px solid #f97316",
                      borderRadius: "6px",
                      cursor: "pointer",
                      fontSize: "13px",
                      fontWeight: "600",
                    }}
                    onMouseOver={(e) => {
                      e.currentTarget.style.backgroundColor =
                        "#ea580c";
                    }}
                    onMouseOut={(e) => {
                      e.currentTarget.style.backgroundColor =
                        "#f97316";
                    }}
                  >
                    View
                  </button>

                  {/* EDIT */}

                  <button
                    onClick={() =>
                      setEditingVehicle(vehicle)
                    }
                    style={{
                      flex: 1,
                      padding: "10px 8px",
                      backgroundColor: "#f97316",
                      color: "white",
                      border: "1px solid #f97316",
                      borderRadius: "6px",
                      cursor: "pointer",
                      fontSize: "13px",
                      fontWeight: "600",
                    }}
                    onMouseOver={(e) => {
                      e.currentTarget.style.backgroundColor =
                        "#ea580c";
                    }}
                    onMouseOut={(e) => {
                      e.currentTarget.style.backgroundColor =
                        "#f97316";
                    }}
                  >
                    Edit
                  </button>

                  {/* DELETE */}

                  <button
                    onClick={() =>
                      handleDeleteVehicle(vehicle.id)
                    }
                    style={{
                      flex: 1,
                      padding: "10px 8px",
                      backgroundColor: "#f97316",
                      color: "white",
                      border: "1px solid #f97316",
                      borderRadius: "6px",
                      cursor: "pointer",
                      fontSize: "13px",
                      fontWeight: "600",
                    }}
                    onMouseOver={(e) => {
                      e.currentTarget.style.backgroundColor =
                        "#ea580c";
                    }}
                    onMouseOut={(e) => {
                      e.currentTarget.style.backgroundColor =
                        "#f97316";
                    }}
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* =========================
          VIEW DETAILS MODAL
      ========================= */}

      {selectedVehicle && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(0,0,0,0.65)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "20px",
            zIndex: 1000,
          }}
        >
          <div
            style={{
              backgroundColor: "white",
              width: "100%",
              maxWidth: "550px",
              maxHeight: "90vh",
              overflowY: "auto",
              borderRadius: "10px",
              padding: "25px",
              boxSizing: "border-box",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "20px",
              }}
            >
              <h2
                style={{
                  margin: 0,
                  fontSize: "22px",
                  color: "#222",
                }}
              >
                Vehicle Details
              </h2>

              <button
                onClick={() => setSelectedVehicle(null)}
                style={{
                  width: "35px",
                  height: "35px",
                  borderRadius: "6px",
                  border: "1px solid #f97316",
                  backgroundColor: "#f97316",
                  color: "white",
                  cursor: "pointer",
                  fontSize: "20px",
                  fontWeight: "600",
                }}
              >
                ×
              </button>
            </div>

            <img
              src={selectedVehicle.image}
              alt={selectedVehicle.name}
              style={{
                width: "100%",
                height: "260px",
                objectFit: "cover",
                borderRadius: "8px",
                marginBottom: "20px",
              }}
            />

            <h3
              style={{
                marginBottom: "15px",
                fontSize: "20px",
              }}
            >
              {selectedVehicle.name}
            </h3>

            <div
              style={{
                display: "grid",
                gap: "10px",
                fontSize: "14px",
              }}
            >
              <p style={{ margin: 0 }}>
                <strong>Vehicle ID:</strong>{" "}
                {selectedVehicle.id}
              </p>

              <p style={{ margin: 0 }}>
                <strong>Type:</strong>{" "}
                {selectedVehicle.type}
              </p>

              <p style={{ margin: 0 }}>
                <strong>Year:</strong>{" "}
                {selectedVehicle.year}
              </p>

              <p style={{ margin: 0 }}>
                <strong>Colour:</strong>{" "}
                {selectedVehicle.color}
              </p>

              <p style={{ margin: 0 }}>
                <strong>Status:</strong>{" "}
                {selectedVehicle.status}
              </p>

              <p style={{ margin: 0 }}>
                <strong>Self Drive:</strong>{" "}
                {selectedVehicle.selfDrivePrice === 0
                  ? "Not Available"
                  : `Rs. ${selectedVehicle.selfDrivePrice.toLocaleString()}/day`}
              </p>

              <p style={{ margin: 0 }}>
                <strong>Driver + Fuel:</strong>{" "}
                {selectedVehicle.withDriverPrice}
              </p>

              {selectedVehicle.selfDrivePrice > 0 &&
                selectedVehicle.includedKm &&
                selectedVehicle.extraKmPrice && (
                  <>
                    <p style={{ margin: 0 }}>
                      <strong>Included Distance:</strong>{" "}
                      {selectedVehicle.includedKm} km/day
                    </p>

                    <p style={{ margin: 0 }}>
                      <strong>Extra Distance:</strong> Rs.{" "}
                      {selectedVehicle.extraKmPrice}/km
                    </p>
                  </>
                )}
            </div>

            <button
              onClick={() => setSelectedVehicle(null)}
              style={{
                width: "100%",
                marginTop: "25px",
                padding: "11px",
                backgroundColor: "#f97316",
                color: "white",
                border: "1px solid #f97316",
                borderRadius: "6px",
                cursor: "pointer",
                fontSize: "14px",
                fontWeight: "600",
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.backgroundColor =
                  "#ea580c";
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.backgroundColor =
                  "#f97316";
              }}
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* =========================
          EDIT VEHICLE MODAL
      ========================= */}

      {editingVehicle && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(0,0,0,0.65)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "20px",
            zIndex: 1000,
          }}
        >
          <div
            style={{
              backgroundColor: "white",
              width: "100%",
              maxWidth: "650px",
              maxHeight: "90vh",
              overflowY: "auto",
              borderRadius: "10px",
              padding: "25px",
              boxSizing: "border-box",
            }}
          >
            <h2
              style={{
                marginTop: 0,
                marginBottom: "20px",
                color: "#222",
              }}
            >
              Edit Vehicle
            </h2>

            <div
              style={{
                display: "grid",
                gridTemplateColumns:
                  "repeat(auto-fit, minmax(250px, 1fr))",
                gap: "16px",
              }}
            >
              {/* NAME */}

              <div>
                <label
                  style={{
                    display: "block",
                    marginBottom: "6px",
                    fontWeight: "600",
                    fontSize: "14px",
                  }}
                >
                  Vehicle Name
                </label>

                <input
                  type="text"
                  value={editingVehicle.name}
                  onChange={(e) =>
                    setEditingVehicle({
                      ...editingVehicle,
                      name: e.target.value,
                    })
                  }
                  style={{
                    width: "100%",
                    padding: "10px",
                    border: "1px solid #ccc",
                    borderRadius: "5px",
                    boxSizing: "border-box",
                  }}
                />
              </div>

              {/* TYPE */}

              <div>
                <label
                  style={{
                    display: "block",
                    marginBottom: "6px",
                    fontWeight: "600",
                    fontSize: "14px",
                  }}
                >
                  Vehicle Type
                </label>

                <select
                  value={editingVehicle.type}
                  onChange={(e) =>
                    setEditingVehicle({
                      ...editingVehicle,
                      type: e.target.value,
                    })
                  }
                  style={{
                    width: "100%",
                    padding: "10px",
                    border: "1px solid #ccc",
                    borderRadius: "5px",
                    boxSizing: "border-box",
                  }}
                >
                  <option value="Car">Car</option>
                  <option value="Van">Van</option>
                </select>
              </div>

              {/* YEAR */}

              <div>
                <label
                  style={{
                    display: "block",
                    marginBottom: "6px",
                    fontWeight: "600",
                    fontSize: "14px",
                  }}
                >
                  Year
                </label>

                <input
                  type="number"
                  value={editingVehicle.year}
                  onChange={(e) =>
                    setEditingVehicle({
                      ...editingVehicle,
                      year: Number(e.target.value),
                    })
                  }
                  style={{
                    width: "100%",
                    padding: "10px",
                    border: "1px solid #ccc",
                    borderRadius: "5px",
                    boxSizing: "border-box",
                  }}
                />
              </div>

              {/* COLOUR */}

              <div>
                <label
                  style={{
                    display: "block",
                    marginBottom: "6px",
                    fontWeight: "600",
                    fontSize: "14px",
                  }}
                >
                  Colour
                </label>

                <input
                  type="text"
                  value={editingVehicle.color}
                  onChange={(e) =>
                    setEditingVehicle({
                      ...editingVehicle,
                      color: e.target.value,
                    })
                  }
                  style={{
                    width: "100%",
                    padding: "10px",
                    border: "1px solid #ccc",
                    borderRadius: "5px",
                    boxSizing: "border-box",
                  }}
                />
              </div>

              {/* SELF DRIVE */}

              <div>
                <label
                  style={{
                    display: "block",
                    marginBottom: "6px",
                    fontWeight: "600",
                    fontSize: "14px",
                  }}
                >
                  Self Drive
                </label>

                <select
                  value={
                    editingVehicle.selfDrivePrice > 0
                      ? "Available"
                      : "Not Available"
                  }
                  onChange={(e) =>
                    setEditingVehicle({
                      ...editingVehicle,
                      selfDrivePrice:
                        e.target.value === "Available"
                          ? 8000
                          : 0,
                    })
                  }
                  style={{
                    width: "100%",
                    padding: "10px",
                    border: "1px solid #ccc",
                    borderRadius: "5px",
                    boxSizing: "border-box",
                  }}
                >
                  <option value="Available">
                    Available - Rs. 8,000/day
                  </option>

                  <option value="Not Available">
                    Not Available
                  </option>
                </select>
              </div>

              {/* DRIVER + FUEL */}

              <div>
                <label
                  style={{
                    display: "block",
                    marginBottom: "6px",
                    fontWeight: "600",
                    fontSize: "14px",
                  }}
                >
                  With Driver + Fuel
                </label>

                <input
                  type="text"
                  value={editingVehicle.withDriverPrice}
                  onChange={(e) =>
                    setEditingVehicle({
                      ...editingVehicle,
                      withDriverPrice: e.target.value,
                    })
                  }
                  style={{
                    width: "100%",
                    padding: "10px",
                    border: "1px solid #ccc",
                    borderRadius: "5px",
                    boxSizing: "border-box",
                  }}
                />
              </div>

              {/* STATUS */}

              <div>
                <label
                  style={{
                    display: "block",
                    marginBottom: "6px",
                    fontWeight: "600",
                    fontSize: "14px",
                  }}
                >
                  Status
                </label>

                <select
                  value={editingVehicle.status}
                  onChange={(e) =>
                    setEditingVehicle({
                      ...editingVehicle,
                      status: e.target.value,
                    })
                  }
                  style={{
                    width: "100%",
                    padding: "10px",
                    border: "1px solid #ccc",
                    borderRadius: "5px",
                    boxSizing: "border-box",
                  }}
                >
                  <option value="Available">Available</option>
                  <option value="Unavailable">
                    Unavailable
                  </option>
                </select>
              </div>

              {/* PHOTO */}

              <div>
                <label
                  style={{
                    display: "block",
                    marginBottom: "6px",
                    fontWeight: "600",
                    fontSize: "14px",
                  }}
                >
                  Photo Path
                </label>

                <input
                  type="text"
                  value={editingVehicle.image}
                  onChange={(e) =>
                    setEditingVehicle({
                      ...editingVehicle,
                      image: e.target.value,
                    })
                  }
                  placeholder="/vehicles/example.jpg"
                  style={{
                    width: "100%",
                    padding: "10px",
                    border: "1px solid #ccc",
                    borderRadius: "5px",
                    boxSizing: "border-box",
                  }}
                />
              </div>
            </div>

            {/* EDIT BUTTONS */}

            <div
              style={{
                display: "flex",
                gap: "10px",
                marginTop: "25px",
              }}
            >
              <button
                onClick={handleEditVehicle}
                style={{
                  padding: "10px 22px",
                  backgroundColor: "#f97316",
                  color: "white",
                  border: "1px solid #f97316",
                  borderRadius: "6px",
                  cursor: "pointer",
                  fontWeight: "600",
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.backgroundColor =
                    "#ea580c";
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.backgroundColor =
                    "#f97316";
                }}
              >
                Save Changes
              </button>

              <button
                onClick={() => setEditingVehicle(null)}
                style={{
                  padding: "10px 22px",
                  backgroundColor: "white",
                  color: "#f97316",
                  border: "1px solid #f97316",
                  borderRadius: "6px",
                  cursor: "pointer",
                  fontWeight: "600",
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.backgroundColor =
                    "#fff7ed";
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.backgroundColor =
                    "white";
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}