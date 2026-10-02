
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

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
  const router = useRouter();

  // Search and filter states
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("Available");

  // Search button
  const [searchText, setSearchText] = useState("");

  // Pass selected vehicle ID to booking module
  const handleBookVehicle = (vehicleId: number) => {
    router.push(`/customer/booking?vehicleId=${vehicleId}`);
  };

  // Search button action
  const handleSearch = () => {
    setSearchText(search.trim());
  };

  // Clear button action
  const handleClear = () => {
    setSearch("");
    setSearchText("");
    setTypeFilter("All");
    setStatusFilter("Available");
  };

  const vehicles: Vehicle[] = [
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
  ];

  // Filter vehicles
  const filteredVehicles = vehicles.filter((vehicle) => {
    const matchesSearch = vehicle.name
      .toLowerCase()
      .includes(searchText.toLowerCase());

    const matchesType =
      typeFilter === "All" ||
      vehicle.type === typeFilter;

    const matchesStatus =
      statusFilter === "All" ||
      vehicle.status === statusFilter;

    return (
      matchesSearch &&
      matchesType &&
      matchesStatus
    );
  });

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "#f7f7f7",
        fontFamily: "Arial, sans-serif",
      }}
    >
      {/* NAVBAR */}

      <nav
        style={{
          backgroundColor: "#ffffff",
          borderBottom: "1px solid #e1e1e1",
          padding: "15px 20px",
        }}
      >
        <div
          style={{
            maxWidth: "1200px",
            margin: "0 auto",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div
            style={{
              fontSize: "22px",
              fontWeight: "bold",
              color: "#f97316",
            }}
          >
            HR CABS
          </div>

          <div
            style={{
              fontSize: "14px",
              color: "#555",
            }}
          >
            Customer
          </div>
        </div>
      </nav>

      <main
        style={{
          maxWidth: "1200px",
          margin: "0 auto",
          padding: "30px 20px 50px",
        }}
      >
        {/* HEADER */}

        <div
          style={{
            backgroundColor: "white",
            padding: "25px",
            borderRadius: "10px",
            marginBottom: "25px",
            border: "1px solid #e1e1e1",
          }}
        >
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
            Customer Vehicle Management
          </p>
        </div>

        {/* AVAILABLE VEHICLES */}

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
              margin: "0 0 8px 0",
              fontSize: "22px",
              color: "#222",
            }}
          >
            Available Vehicles
          </h2>

          <p
            style={{
              margin: 0,
              color: "#777",
              fontSize: "14px",
            }}
          >
            Search and filter vehicles before making a booking.
          </p>
        </div>

        {/* SEARCH AND FILTER */}

        <div
          style={{
            backgroundColor: "white",
            padding: "20px",
            borderRadius: "10px",
            marginBottom: "20px",
            border: "1px solid #e1e1e1",
          }}
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns:
                "2fr 1fr 1fr auto auto",
              gap: "15px",
              alignItems: "end",
            }}
          >
            {/* SEARCH */}

            <div>
              <label
                style={{
                  display: "block",
                  marginBottom: "7px",
                  fontSize: "14px",
                  fontWeight: "bold",
                  color: "#333",
                }}
              >
                Search Vehicle
              </label>

              <input
                type="text"
                placeholder="Search by vehicle name..."
                value={search}
                onChange={(e) =>
                  setSearch(e.target.value)
                }
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    handleSearch();
                  }
                }}
                style={{
                  width: "100%",
                  padding: "10px",
                  border: "1px solid #ccc",
                  borderRadius: "6px",
                  fontSize: "14px",
                  boxSizing: "border-box",
                }}
              />
            </div>

            {/* TYPE FILTER */}

            <div>
              <label
                style={{
                  display: "block",
                  marginBottom: "7px",
                  fontSize: "14px",
                  fontWeight: "bold",
                  color: "#333",
                }}
              >
                Vehicle Type
              </label>

              <select
                value={typeFilter}
                onChange={(e) =>
                  setTypeFilter(e.target.value)
                }
                style={{
                  width: "100%",
                  padding: "10px",
                  border: "1px solid #ccc",
                  borderRadius: "6px",
                  fontSize: "14px",
                  backgroundColor: "white",
                }}
              >
                <option value="All">
                  All Types
                </option>

                <option value="Car">
                  Car
                </option>

                <option value="Van">
                  Van
                </option>
              </select>
            </div>

            {/* AVAILABILITY FILTER */}

            <div>
              <label
                style={{
                  display: "block",
                  marginBottom: "7px",
                  fontSize: "14px",
                  fontWeight: "bold",
                  color: "#333",
                }}
              >
                Availability
              </label>

              <select
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value)
                }
                style={{
                  width: "100%",
                  padding: "10px",
                  border: "1px solid #ccc",
                  borderRadius: "6px",
                  fontSize: "14px",
                  backgroundColor: "white",
                }}
              >
                <option value="Available">
                  Available
                </option>

                <option value="All">
                  All Vehicles
                </option>

                <option value="Booked">
                  Booked
                </option>
              </select>
            </div>

            {/* SEARCH BUTTON */}

            <button
              onClick={handleSearch}
              style={{
                padding: "10px 18px",
                backgroundColor: "#f97316",
                color: "white",
                border: "1px solid #f97316",
                borderRadius: "6px",
                cursor: "pointer",
                fontSize: "14px",
                fontWeight: "600",
                whiteSpace: "nowrap",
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
              🔍 Search
            </button>

            {/* CLEAR BUTTON */}

            <button
              onClick={handleClear}
              style={{
                padding: "10px 18px",
                backgroundColor: "#666",
                color: "white",
                border: "1px solid #666",
                borderRadius: "6px",
                cursor: "pointer",
                fontSize: "14px",
                fontWeight: "600",
                whiteSpace: "nowrap",
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.backgroundColor =
                  "#444";
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.backgroundColor =
                  "#666";
              }}
            >
              Clear
            </button>
          </div>
        </div>

        {/* VEHICLE COUNT */}

        <div
          style={{
            marginBottom: "18px",
            color: "#555",
            fontSize: "14px",
          }}
        >
          Vehicles Found:{" "}
          <strong>
            {filteredVehicles.length}
          </strong>
        </div>

        {/* NO RESULTS */}

        {filteredVehicles.length === 0 && (
          <div
            style={{
              backgroundColor: "white",
              padding: "30px",
              textAlign: "center",
              borderRadius: "10px",
              border: "1px solid #e1e1e1",
              color: "#777",
              marginBottom: "20px",
            }}
          >
            No vehicles found.
          </div>
        )}

        {/* VEHICLE CARDS */}

        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(auto-fit, minmax(280px, 1fr))",
            gap: "20px",
          }}
        >
          {filteredVehicles.map((vehicle) => (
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
              {/* VEHICLE IMAGE */}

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

              {/* VEHICLE DETAILS */}

              <div
                style={{
                  padding: "18px",
                }}
              >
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
                  <strong>
                    Vehicle ID:
                  </strong>{" "}
                  {vehicle.id}
                </p>

                <p
                  style={{
                    margin: "4px 0",
                    color: "#555",
                    fontSize: "14px",
                  }}
                >
                  <strong>Type:</strong>{" "}
                  {vehicle.type}
                </p>

                <p
                  style={{
                    margin: "4px 0",
                    color: "#555",
                    fontSize: "14px",
                  }}
                >
                  <strong>Year:</strong>{" "}
                  {vehicle.year}
                </p>

                <p
                  style={{
                    margin: "4px 0",
                    color: "#555",
                    fontSize: "14px",
                  }}
                >
                  <strong>Colour:</strong>{" "}
                  {vehicle.color}
                </p>

                <p
                  style={{
                    margin: "4px 0",
                    color: "#555",
                    fontSize: "14px",
                  }}
                >
                  <strong>Status:</strong>{" "}
                  <span
                    style={{
                      color:
                        vehicle.status ===
                        "Available"
                          ? "#16a34a"
                          : "#dc2626",
                      fontWeight: "bold",
                    }}
                  >
                    {vehicle.status}
                  </span>
                </p>

                <hr
                  style={{
                    border: "none",
                    borderTop:
                      "1px solid #eee",
                    margin: "14px 0",
                  }}
                />

                {/* SELF DRIVE */}

                <p
                  style={{
                    margin: "6px 0",
                    fontSize: "14px",
                    color: "#333",
                  }}
                >
                  <strong>
                    Self Drive:
                  </strong>{" "}
                  {vehicle.selfDrivePrice === 0
                    ? "Not Available"
                    : `Rs. ${vehicle.selfDrivePrice.toLocaleString()}/day`}
                </p>

                {/* DRIVER + FUEL */}

                <p
                  style={{
                    margin: "6px 0",
                    fontSize: "14px",
                    color: "#333",
                  }}
                >
                  <strong>
                    Driver + Fuel:
                  </strong>{" "}
                  {vehicle.withDriverPrice}
                </p>

                {/* INCLUDED KM */}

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
                        <strong>
                          Included Distance:
                        </strong>{" "}
                        {vehicle.includedKm}{" "}
                        km/day
                      </p>

                      <p
                        style={{
                          margin: "6px 0",
                          fontSize: "14px",
                          color: "#333",
                        }}
                      >
                        <strong>
                          Extra Distance:
                        </strong>{" "}
                        Rs.{" "}
                        {vehicle.extraKmPrice}
                        /km
                      </p>
                    </>
                  )}

                {/* BOOK VEHICLE */}

                <button
                  onClick={() =>
                    handleBookVehicle(
                      vehicle.id
                    )
                  }
                  disabled={
                    vehicle.status !==
                    "Available"
                  }
                  style={{
                    width: "100%",
                    marginTop: "18px",
                    padding: "11px",
                    backgroundColor:
                      vehicle.status ===
                      "Available"
                        ? "#f97316"
                        : "#999",
                    color: "white",
                    border:
                      vehicle.status ===
                      "Available"
                        ? "1px solid #f97316"
                        : "1px solid #999",
                    borderRadius: "6px",
                    cursor:
                      vehicle.status ===
                      "Available"
                        ? "pointer"
                        : "not-allowed",
                    fontSize: "14px",
                    fontWeight: "600",
                  }}
                  onMouseOver={(e) => {
                    if (
                      vehicle.status ===
                      "Available"
                    ) {
                      e.currentTarget.style.backgroundColor =
                        "#ea580c";
                    }
                  }}
                  onMouseOut={(e) => {
                    if (
                      vehicle.status ===
                      "Available"
                    ) {
                      e.currentTarget.style.backgroundColor =
                        "#f97316";
                    }
                  }}
                >
                  Book Vehicle
                </button>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}

