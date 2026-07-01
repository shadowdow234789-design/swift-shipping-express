import { useState, useEffect } from "react";
import { trpc } from "@providers/trpc";
import { useParams } from "react-router-dom";

const statusLabels: Record<string, string> = {
  PICKUP_SCHEDULED: "Pickup Scheduled",
  PICKED_UP: "Picked Up",
  IN_TRANSIT: "In Transit",
  OUT_FOR_DELIVERY: "Out for Delivery",
  DELIVERED: "Delivered",
  FAILED_ATTEMPT: "Failed Attempt",
  RETURNED: "Returned",
  CANCELED: "Canceled",
};

const statusColors: Record<string, string> = {
  PICKUP_SCHEDULED: "#666",
  PICKED_UP: "#f59e0b",
  IN_TRANSIT: "#3b82f6",
  OUT_FOR_DELIVERY: "#8b5cf6",
  DELIVERED: "#10b981",
  FAILED_ATTEMPT: "#ef4444",
  RETURNED: "#6b7280",
  CANCELED: "#64748b",
};

export default function TrackConsignment() {
  const { trackingCode } = useParams<{ trackingCode?: string }>();
  const [inputCode, setInputCode] = useState(trackingCode || "");
  const [searchCode, setSearchCode] = useState(trackingCode || "");
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);
  
  const trackQuery = trpc.consignment.track.useQuery(
    { trackingCode: searchCode },
    { enabled: !!searchCode }
  );

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputCode.trim()) {
      setSearchCode(inputCode.trim().toUpperCase());
      window.history.replaceState(null, "", `/track/${inputCode.trim().toUpperCase()}`);
    }
  };

  return (
    <div style={{ 
      minHeight: "100vh", 
      paddingTop: "140px", 
      paddingLeft: "24px", 
      paddingRight: "24px",
      paddingBottom: "80px",
      background: "radial-gradient(circle at top left, rgba(0, 180, 255, 0.08) 0%, transparent 50%), radial-gradient(circle at bottom right, rgba(120, 0, 255, 0.05) 0%, transparent 50%), linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)"
    }}>
      <div style={{ maxWidth: "900px", margin: "0 auto" }}>
        <h1 style={{ 
          fontSize: "36px", 
          fontWeight: 400, 
          marginBottom: "32px",
          textAlign: "center",
          letterSpacing: "-0.03em",
          textShadow: "0 0 10px rgba(0, 180, 255, 0.4)"
        }}>
          Track Your Consignment
        </h1>

        <div style={{ 
          background: "rgba(255, 255, 255, 0.75)", 
          border: "1px solid rgba(0, 150, 255, 0.25)", 
          borderRadius: "16px",
          padding: "32px",
          marginBottom: "32px",
          backdropFilter: "blur(24px)",
          boxShadow: "0 8px 32px rgba(0, 150, 255, 0.12), 0 0 20px rgba(0, 180, 255, 0.08), inset 0 0 20px rgba(255, 255, 255, 0.05)"
        }}>
          <form onSubmit={handleSearch} style={{ display: "flex", flexDirection: isMobile ? "column" : "row", gap: "12px" }}>
            <input
              type="text"
              placeholder="Enter tracking code"
              value={inputCode}
              onChange={(e) => setInputCode(e.target.value)}
              style={{
                flex: 1,
                padding: "14px",
                border: "1px solid rgba(0, 150, 255, 0.3)",
                backgroundColor: "rgba(255, 255, 255, 0.5)",
                borderRadius: "8px",
                fontSize: "16px",
                backdropFilter: "blur(8px)",
                outline: "none",
                transition: "all 0.3s ease"
              }}
              onFocus={(e) => {
                e.target.style.borderColor = "rgba(0, 150, 255, 0.6)";
                e.target.style.boxShadow = "0 0 0 3px rgba(0, 150, 255, 0.15)";
              }}
              onBlur={(e) => {
                e.target.style.borderColor = "rgba(0, 150, 255, 0.3)";
                e.target.style.boxShadow = "none";
              }}
            />
            <button
              type="submit"
              style={{
                padding: "14px 32px",
                border: "1px solid rgba(0, 150, 255, 0.5)",
                backgroundColor: "rgba(0, 0, 0, 0.85)",
                color: "#fff",
                fontSize: "13px",
                textTransform: "uppercase",
                letterSpacing: "0.1em",
                cursor: "pointer",
                borderRadius: "8px",
                backdropFilter: "blur(12px)",
                boxShadow: "0 4px 20px rgba(0, 150, 255, 0.2)",
                transition: "all 0.3s ease"
              }}
            >
              Track
            </button>
          </form>
        </div>

        {trackQuery.isLoading && (
          <div style={{ textAlign: "center", padding: "40px" }}>
            <p>Loading...</p>
          </div>
        )}

        {trackQuery.isError && (
          <div style={{ 
            background: "rgba(255, 255, 255, 0.75)", 
            border: "1px solid rgba(0, 150, 255, 0.25)", 
            borderRadius: "16px",
            padding: "32px",
            textAlign: "center",
            backdropFilter: "blur(24px)",
            boxShadow: "0 8px 32px rgba(0, 150, 255, 0.12), 0 0 20px rgba(0, 180, 255, 0.08), inset 0 0 20px rgba(255, 255, 255, 0.05)"
          }}>
            <p>Error tracking consignment. Please try again.</p>
          </div>
        )}

        {trackQuery.data === null && searchCode && !trackQuery.isLoading && (
          <div style={{ 
            background: "rgba(255, 255, 255, 0.75)", 
            border: "1px solid rgba(0, 150, 255, 0.25)", 
            borderRadius: "16px",
            padding: "32px",
            textAlign: "center",
            backdropFilter: "blur(24px)",
            boxShadow: "0 8px 32px rgba(0, 150, 255, 0.12), 0 0 20px rgba(0, 180, 255, 0.08), inset 0 0 20px rgba(255, 255, 255, 0.05)"
          }}>
            <p style={{ fontSize: "18px" }}>No consignment found with tracking code: {searchCode}</p>
          </div>
        )}

        {trackQuery.data && (
          <div style={{ 
            background: "rgba(255, 255, 255, 0.75)", 
            border: "1px solid rgba(0, 150, 255, 0.25)", 
            borderRadius: "16px",
            padding: "32px",
            backdropFilter: "blur(24px)",
            boxShadow: "0 8px 32px rgba(0, 150, 255, 0.12), 0 0 20px rgba(0, 180, 255, 0.08), inset 0 0 20px rgba(255, 255, 255, 0.05)"
          }}>
            <div style={{ 
              display: "flex", 
              justifyContent: "space-between", 
              alignItems: "flex-start", 
              marginBottom: "32px",
              paddingBottom: "24px",
              borderBottom: "1px solid rgba(0, 150, 255, 0.2)"
            }}>
              <div>
                <p style={{ fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.1em", color: "#999", marginBottom: "4px" }}>
                  Tracking Code
                </p>
                <p style={{ fontSize: "28px", fontWeight: 500, letterSpacing: "-0.02em" }}>
                  {trackQuery.data.consignment.trackingCode}
                </p>
              </div>
              <div style={{ textAlign: "right" }}>
                <p style={{ fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.1em", color: "#999", marginBottom: "8px" }}>
                  Current Status
                </p>
                <span style={{
                  display: "inline-block",
                  padding: "8px 16px",
                  backgroundColor: statusColors[trackQuery.data.consignment.status],
                  color: "#fff",
                  fontSize: "13px",
                  textTransform: "uppercase",
                  letterSpacing: "0.1em",
                  borderRadius: "20px",
                  boxShadow: "0 0 10px rgba(0, 180, 255, 0.3)"
                }}>
                  {statusLabels[trackQuery.data.consignment.status]}
                </span>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "24px", marginBottom: "40px" }}>
              <div>
                <p style={{ fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.1em", color: "#999" }}>
                  Origin
                </p>
                <p style={{ fontSize: "16px", marginTop: "4px" }}>
                  {trackQuery.data.consignment.origin}
                </p>
              </div>
              <div>
                <p style={{ fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.1em", color: "#999" }}>
                  Destination
                </p>
                <p style={{ fontSize: "16px", marginTop: "4px" }}>
                  {trackQuery.data.consignment.destination}
                </p>
              </div>
              <div>
                <p style={{ fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.1em", color: "#999" }}>
                  Service Type
                </p>
                <p style={{ fontSize: "16px", marginTop: "4px" }}>
                  {trackQuery.data.consignment.serviceType.replace(/_/g, " ")}
                </p>
              </div>
              <div>
                <p style={{ fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.1em", color: "#999" }}>
                  Created
                </p>
                <p style={{ fontSize: "16px", marginTop: "4px" }}>
                  {new Date(trackQuery.data.consignment.createdAt).toLocaleDateString()}
                </p>
              </div>
              {trackQuery.data.consignment.shipmentDate && (
                <div>
                  <p style={{ fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.1em", color: "#999" }}>
                    Shipment Date
                  </p>
                  <p style={{ fontSize: "16px", marginTop: "4px" }}>
                    {new Date(trackQuery.data.consignment.shipmentDate).toLocaleString()}
                  </p>
                </div>
              )}
              {trackQuery.data.consignment.receivingDate && (
                <div>
                  <p style={{ fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.1em", color: "#999" }}>
                    Receiving Date
                  </p>
                  <p style={{ fontSize: "16px", marginTop: "4px" }}>
                    {new Date(trackQuery.data.consignment.receivingDate).toLocaleString()}
                  </p>
                </div>
              )}
            </div>

            <h2 style={{ 
              fontSize: "20px", 
              textTransform: "uppercase", 
              letterSpacing: "0.1em", 
              marginBottom: "24px"
            }}>
              Status Updates
            </h2>
            <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
              {trackQuery.data.updates.slice().reverse().map((update, index) => (
                <div 
                  key={update.id} 
                  style={{ 
                    display: "flex", 
                    gap: "20px",
                    opacity: index === 0 ? 1 : 0.7
                  }}
                >
                  <div style={{ flexShrink: 0, display: "flex", flexDirection: "column", alignItems: "center" }}>
                    <div style={{
                      width: "16px",
                      height: "16px",
                      borderRadius: "50%",
                      backgroundColor: index === 0 ? statusColors[update.status] : "#999",
                      border: index === 0 ? "3px solid rgba(0, 150, 255, 0.5)" : "none",
                      boxShadow: index === 0 ? "0 0 15px rgba(0, 180, 255, 0.4)" : "none"
                    }} />
                    {index < trackQuery.data.updates.length - 1 && (
                      <div style={{ width: "2px", flex: 1, backgroundColor: "rgba(0, 150, 255, 0.2)", marginTop: "8px" }} />
                    )}
                  </div>
                  <div style={{ flex: 1, paddingBottom: "24px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                      <div>
                        <p style={{ fontSize: "16px", fontWeight: 500 }}>
                          {statusLabels[update.status]}
                        </p>
                        {update.location && (
                          <p style={{ fontSize: "14px", color: "#666", marginTop: "4px" }}>
                            {update.location}
                          </p>
                        )}
                        {update.description && (
                          <p style={{ fontSize: "14px", color: "#444", marginTop: "8px" }}>
                            {update.description}
                          </p>
                        )}
                      </div>
                      <p style={{ fontSize: "13px", color: "#999", whiteSpace: "nowrap" }}>
                        {new Date(update.createdAt).toLocaleString()}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
