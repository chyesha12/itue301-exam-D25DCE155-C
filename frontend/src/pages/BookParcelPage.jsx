
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";

const API = import.meta.env.VITE_API_URL;

export default function BookParcelPage() {
  const { token } = useAuth();

  const [hubs, setHubs] = useState([]);
  const [originHubId, setOriginHubId] = useState("");
  const [destinationCity, setDestinationCity] = useState("");
  const [weightKg, setWeightKg] = useState(1);
  const [serviceType, setServiceType] = useState("standard");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`${API}/hubs`)
      .then((res) => res.json())
      .then((data) => {
        const activeHubs = (data.hubs || []).filter(
          (hub) => hub.isOperational
        );
        setHubs(activeHubs);
        if (activeHubs.length) setOriginHubId(activeHubs[0]._id);
      })
      .catch(() => setError("Unable to load hubs."));
  }, []);

  const charge =
    Math.round((50 + 20 * Number(weightKg)) *
    (serviceType === "express" ? 1.5 : 1));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    try {
      const response = await fetch(`${API}/parcels`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          originHubId,
          destinationCity,
          weightKg: Number(weightKg),
          serviceType
        })
      });

      const data = await response.json();

      if (response.status === 401) {
        localStorage.clear();
        window.location.href = "/";
        return;
      }

      if (!response.ok) throw new Error(data.message || "Booking failed");

      setMessage(`Parcel booked! Tracking ID: ${data.parcel.trackingId}`);
      setDestinationCity("");
      setWeightKg(1);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="page-container">
      <form className="form-card" onSubmit={handleSubmit}>
        <h2>Book a Parcel</h2>

        <label>Origin Hub</label>
        <select
          value={originHubId}
          onChange={(e) => setOriginHubId(e.target.value)}
          required
        >
          {hubs.map((hub) => (
            <option key={hub._id} value={hub._id}>
              {hub.name} - {hub.city}
            </option>
          ))}
        </select>

        <label>Destination City</label>
        <input
          value={destinationCity}
          onChange={(e) => setDestinationCity(e.target.value)}
          placeholder="Enter destination city"
          required
        />

        <label>Weight (kg)</label>
        <input
          type="number"
          min="0.1"
          max="30"
          step="0.1"
          value={weightKg}
          onChange={(e) => setWeightKg(e.target.value)}
          required
        />

        <label>Service Type</label>
        <select
          value={serviceType}
          onChange={(e) => setServiceType(e.target.value)}
        >
          <option value="standard">Standard</option>
          <option value="express">Express</option>
        </select>

        <h3>Estimated Charge: ₹{charge}</h3>

        {message && <p className="success">{message}</p>}
        {error && <p className="error">{error}</p>}

        <button type="submit" disabled={!originHubId}>Book Parcel</button>
      </form>
    </div>
  );
}
