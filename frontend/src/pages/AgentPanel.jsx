
import { useState } from "react";
import { useAuth } from "../context/AuthContext";

const API = import.meta.env.VITE_API_URL;

export default function AgentPanel() {
  const { token } = useAuth();
  const [parcelId, setParcelId] = useState("");
  const [status, setStatus] = useState("in-transit");
  const [message, setMessage] = useState("");

  const updateStatus = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      const response = await fetch(`${API}/parcels/${parcelId}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.message || "Update failed");

      setMessage("Parcel status updated successfully!");
      setParcelId("");
    } catch (err) {
      setMessage(err.message);
    }
  };

  return (
    <div className="page-container">
      <form className="form-card" onSubmit={updateStatus}>
        <h2>Agent Panel</h2>
        <p>Update parcel delivery status.</p>

        <label>Parcel MongoDB ID</label>
        <input
          value={parcelId}
          onChange={(e) => setParcelId(e.target.value)}
          placeholder="Enter parcel _id"
          required
        />

        <label>Next Status</label>
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="in-transit">In Transit</option>
          <option value="out-for-delivery">Out for Delivery</option>
          <option value="delivered">Delivered</option>
        </select>

        {message && <p>{message}</p>}

        <button type="submit">Update Status</button>
      </form>
    </div>
  );
}
