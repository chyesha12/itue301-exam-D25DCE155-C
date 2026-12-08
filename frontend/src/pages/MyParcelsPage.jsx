
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import ParcelCard from "../components/ParcelCard";

const API = import.meta.env.VITE_API_URL;

export default function MyParcelsPage() {
 const { token } = useAuth();
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");

  const loadParcels = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API}/parcels/my`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.status === 401) {
        localStorage.clear();
navigate("/");
return;
      }

      const data = await response.json();
      if (!response.ok) throw new Error(data.message);

      setParcels(data.parcels || []);
    } catch {
      setError("Unable to load your parcels. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [token, navigate]);

  useEffect(() => {
    loadParcels();
  }, [loadParcels]);

  const cancelParcel = async (trackingId) => {
    const parcel = parcels.find((p) => p.trackingId === trackingId);
    if (!parcel) return;

    if (!window.confirm("Are you sure you want to cancel this parcel?")) return;

    try {
      const response = await fetch(`${API}/parcels/${parcel._id}/cancel`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` }
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Cancellation failed");

      setParcels((current) =>
        current.map((p) =>
          p._id === parcel._id ? { ...p, status: "cancelled" } : p
        )
      );
    } catch (err) {
      setError(err.message);
    }
  };

  const filteredParcels = parcels.filter(
    (parcel) => filter === "all" || parcel.status === filter
  );

  return (
    <div className="page-container">
      <h2>My Parcels</h2>

      <select value={filter} onChange={(e) => setFilter(e.target.value)}>
        <option value="all">All Parcels</option>
        <option value="booked">Booked</option>
        <option value="in-transit">In Transit</option>
        <option value="out-for-delivery">Out for Delivery</option>
        <option value="delivered">Delivered</option>
        <option value="cancelled">Cancelled</option>
      </select>

      {loading && <p>Loading parcels...</p>}
      {error && <p className="error">{error}</p>}

      {!loading && !error && filteredParcels.length === 0 && (
        <p>No parcels found.</p>
      )}

      <div className="parcel-grid">
        {filteredParcels.map((parcel) => (
          <ParcelCard
            key={parcel._id}
            trackingId={parcel.trackingId}
            destinationCity={parcel.destinationCity}
            weightKg={parcel.weightKg}
            serviceType={parcel.serviceType}
            status={parcel.status}
            charge={parcel.charge}
            onCancel={cancelParcel}
          />
        ))}
      </div>
    </div>
  );
}
