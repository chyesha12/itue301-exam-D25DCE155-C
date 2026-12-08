
export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel
}) {
  const statusColors = {
    booked: "#2563eb",
    "in-transit": "#d97706",
    "out-for-delivery": "#7c3aed",
    delivered: "#16a34a",
    cancelled: "#dc2626"
  };

  return (
    <div className="parcel-card">
      <div className="parcel-top">
        <h3>{trackingId}</h3>
        {serviceType === "express" && <span className="express">EXPRESS</span>}
      </div>

      <p><b>Destination:</b> {destinationCity}</p>
      <p><b>Weight:</b> {weightKg} kg</p>
      <p><b>Service:</b> {serviceType}</p>
      <p><b>Charge:</b> ₹{charge}</p>

      <p>
        <b>Status:</b>{" "}
        <span style={{ color: statusColors[status] || "#333" }}>
          {status}
        </span>
      </p>

      {status === "booked" && (
        <button className="cancel-btn" onClick={() => onCancel(trackingId)}>
          Cancel Parcel
        </button>
      )}
    </div>
  );
}
