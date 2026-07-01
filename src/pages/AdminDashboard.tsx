import { useState, useEffect } from "react";
import { trpc } from "@providers/trpc";
import { Toaster, toast } from "sonner";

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

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<"list" | "create" | "details">("list");
  const [selectedConsignmentId, setSelectedConsignmentId] = useState<number | null>(null);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);
  
  const listQuery = trpc.consignment.list.useQuery();
  const createMutation = trpc.consignment.create.useMutation();
  const [createForm, setCreateForm] = useState({
    origin: "",
    destination: "",
    weight: "",
    dimensions: "",
    serviceType: "OCEAN_FREIGHT" as const,
    customerName: "",
    customerEmail: "",
    customerPhone: "",
    specialInstructions: "",
    trackingCode: "",
    shipmentDate: "",
    receivingDate: "",
  });

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate(createForm, {
      onSuccess: (data) => {
        toast.success(`Consignment created! Tracking code: ${data.trackingCode}`);
        setCreateForm({
          origin: "",
          destination: "",
          weight: "",
          dimensions: "",
          serviceType: "OCEAN_FREIGHT",
          customerName: "",
          customerEmail: "",
          customerPhone: "",
          specialInstructions: "",
          trackingCode: "",
          shipmentDate: "",
          receivingDate: "",
        });
        setActiveTab("list");
        listQuery.refetch();
      },
      onError: (error) => {
        toast.error(`Failed to create consignment: ${error.message}`);
      },
    });
  };

  return (
    <div style={{ 
      minHeight: "100vh", 
      paddingTop: "120px", 
      paddingLeft: "24px", 
      paddingRight: "24px",
      paddingBottom: "80px",
      background: "radial-gradient(circle at top left, rgba(0, 180, 255, 0.08) 0%, transparent 50%), radial-gradient(circle at bottom right, rgba(120, 0, 255, 0.05) 0%, transparent 50%), linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)"
    }}>
      <Toaster position="top-right" />
      <div style={{ maxWidth: "1400px", margin: "0 auto" }}>
        <h1 style={{ 
          fontSize: "36px", 
          fontWeight: 400, 
          marginBottom: "32px",
          letterSpacing: "-0.03em",
          textShadow: "0 0 10px rgba(0, 180, 255, 0.4)"
        }}>
          Admin Dashboard
        </h1>

        <div style={{ 
          display: "flex", 
          gap: "8px", 
          marginBottom: "24px",
          borderBottom: "1px solid rgba(0, 150, 255, 0.2)",
          paddingBottom: "12px"
        }}>
          <button
            onClick={() => setActiveTab("list")}
            style={{
              padding: "10px 20px",
              border: activeTab === "list" ? "1px solid rgba(0, 150, 255, 0.5)" : "1px solid transparent",
              backgroundColor: activeTab === "list" ? "rgba(0, 0, 0, 0.85)" : "transparent",
              color: activeTab === "list" ? "#fff" : "#000",
              fontSize: "13px",
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              cursor: "pointer",
              borderRadius: "8px",
              backdropFilter: activeTab === "list" ? "blur(12px)" : "none",
              boxShadow: activeTab === "list" ? "0 4px 20px rgba(0, 150, 255, 0.2)" : "none",
              transition: "all 0.3s ease"
            }}
          >
            Consignments
          </button>
          <button
            onClick={() => setActiveTab("create")}
            style={{
              padding: "10px 20px",
              border: activeTab === "create" ? "1px solid rgba(0, 150, 255, 0.5)" : "1px solid transparent",
              backgroundColor: activeTab === "create" ? "rgba(0, 0, 0, 0.85)" : "transparent",
              color: activeTab === "create" ? "#fff" : "#000",
              fontSize: "13px",
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              cursor: "pointer",
              borderRadius: "8px",
              backdropFilter: activeTab === "create" ? "blur(12px)" : "none",
              boxShadow: activeTab === "create" ? "0 4px 20px rgba(0, 150, 255, 0.2)" : "none",
              transition: "all 0.3s ease"
            }}
          >
            Create Consignment
          </button>
        </div>

        {activeTab === "list" && (
          <div style={{ 
            background: "rgba(255, 255, 255, 0.75)", 
            border: "1px solid rgba(0, 150, 255, 0.25)", 
            borderRadius: "16px",
            padding: "32px",
            backdropFilter: "blur(24px)",
            boxShadow: "0 8px 32px rgba(0, 150, 255, 0.12), 0 0 20px rgba(0, 180, 255, 0.08), inset 0 0 20px rgba(255, 255, 255, 0.05)"
          }}>
            <h2 style={{ fontSize: "20px", marginBottom: "20px" }}>All Consignments</h2>
            {listQuery.isLoading && <p>Loading consignments...</p>}
            {listQuery.error && <p style={{ color: "red" }}>Error: {listQuery.error.message}</p>}
            {!listQuery.isLoading && !listQuery.data?.length && <p>No consignments yet. Create your first one!</p>}
            {listQuery.data?.map((consignment) => (
              <div 
                key={consignment.id}
                style={{
                  padding: "20px",
                  marginBottom: "12px",
                  borderBottom: "1px solid rgba(0, 150, 255, 0.15)",
                  display: "flex",
                  flexDirection: isMobile ? "column" : "row",
                  justifyContent: "space-between",
                  alignItems: isMobile ? "flex-start" : "center",
                  gap: "12px",
                  cursor: "pointer",
                  transition: "all 0.3s ease",
                  borderRadius: "12px"
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = "rgba(0, 150, 255, 0.08)";
                  e.currentTarget.style.boxShadow = "0 4px 16px rgba(0, 150, 255, 0.15)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = "transparent";
                  e.currentTarget.style.boxShadow = "none";
                }}
                onClick={() => {
                  setSelectedConsignmentId(consignment.id);
                  setActiveTab("details");
                }}
              >
                <div>
                  <p style={{ fontWeight: 500, fontSize: "16px" }}>
                    {consignment.trackingCode}
                  </p>
                  <p style={{ fontSize: "14px", color: "#666", marginTop: "4px" }}>
                    {consignment.origin} → {consignment.destination}
                  </p>
                  <p style={{ fontSize: "12px", color: "#999", marginTop: "2px" }}>
                    {consignment.customerName}
                  </p>
                </div>
                <div style={{ textAlign: isMobile ? "left" : "right" }}>
                  <span style={{
                    display: "inline-block",
                    padding: "6px 16px",
                    fontSize: "12px",
                    textTransform: "uppercase",
                    letterSpacing: "0.1em",
                    border: "1px solid rgba(0, 150, 255, 0.3)",
                    backgroundColor: "rgba(0, 0, 0, 0.85)",
                    color: "#fff",
                    borderRadius: "20px",
                    boxShadow: "0 0 10px rgba(0, 150, 255, 0.2)"
                  }}>
                    {statusLabels[consignment.status]}
                  </span>
                  <p style={{ fontSize: "13px", color: "#666", marginTop: "8px" }}>
                    {new Date(consignment.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === "create" && (
          <div style={{ 
            background: "rgba(255, 255, 255, 0.75)", 
            border: "1px solid rgba(0, 150, 255, 0.25)", 
            borderRadius: "16px",
            padding: "32px",
            backdropFilter: "blur(24px)",
            boxShadow: "0 8px 32px rgba(0, 150, 255, 0.12), 0 0 20px rgba(0, 180, 255, 0.08), inset 0 0 20px rgba(255, 255, 255, 0.05)"
          }}>
            <h2 style={{ fontSize: "24px", marginBottom: "24px" }}>Create New Consignment</h2>
            <form onSubmit={handleCreateSubmit} style={{ display: "flex", flexDirection: "column", gap: "16px", maxWidth: "600px" }}>
              <div>
                <label style={{ display: "block", fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "6px" }}>
                  Tracking Code (Optional - auto-generated if empty)
                </label>
                <input
                  type="text"
                  value={createForm.trackingCode}
                  onChange={(e) => setCreateForm({ ...createForm, trackingCode: e.target.value })}
                  placeholder="e.g., SWIFT-12345"
                  style={{
                    width: "100%",
                    padding: "12px",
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
              </div>
              
              <div>
                <label style={{ display: "block", fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "6px" }}>
                  Origin
                </label>
                <input
                  type="text"
                  required
                  value={createForm.origin}
                  onChange={(e) => setCreateForm({ ...createForm, origin: e.target.value })}
                  placeholder="e.g., New York, NY"
                  style={{
                    width: "100%",
                    padding: "12px",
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
              </div>
              
              <div>
                <label style={{ display: "block", fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "6px" }}>
                  Destination
                </label>
                <input
                  type="text"
                  required
                  value={createForm.destination}
                  onChange={(e) => setCreateForm({ ...createForm, destination: e.target.value })}
                  placeholder="e.g., London, UK"
                  style={{
                    width: "100%",
                    padding: "12px",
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
              </div>
              
              <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: "16px" }}>
                <div>
                  <label style={{ display: "block", fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "6px" }}>
                    Shipment Date (Optional)
                  </label>
                  <input
                    type="datetime-local"
                    value={createForm.shipmentDate}
                    onChange={(e) => setCreateForm({ ...createForm, shipmentDate: e.target.value })}
                    style={{
                      width: "100%",
                      padding: "12px",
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
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "6px" }}>
                    Receiving Date (Optional)
                  </label>
                  <input
                    type="datetime-local"
                    value={createForm.receivingDate}
                    onChange={(e) => setCreateForm({ ...createForm, receivingDate: e.target.value })}
                    style={{
                      width: "100%",
                      padding: "12px",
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
                </div>
              </div>
              
              <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: "16px" }}>
                <div>
                  <label style={{ display: "block", fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "6px" }}>
                    Weight
                  </label>
                  <input
                    type="text"
                    required
                    value={createForm.weight}
                    onChange={(e) => setCreateForm({ ...createForm, weight: e.target.value })}
                    placeholder="e.g., 500 kg"
                    style={{
                      width: "100%",
                      padding: "12px",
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
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "6px" }}>
                    Dimensions (Optional)
                  </label>
                  <input
                    type="text"
                    value={createForm.dimensions}
                    onChange={(e) => setCreateForm({ ...createForm, dimensions: e.target.value })}
                    placeholder="e.g., 100x50x30 cm"
                    style={{
                      width: "100%",
                      padding: "12px",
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
                </div>
              </div>
              
              <div>
                <label style={{ display: "block", fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "6px" }}>
                  Service Type
                </label>
                <select
                  value={createForm.serviceType}
                  onChange={(e) => setCreateForm({ ...createForm, serviceType: e.target.value as any })}
                  style={{
                    width: "100%",
                    padding: "12px",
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
                >
                  <option value="OCEAN_FREIGHT">Ocean Freight</option>
                  <option value="AIR_FREIGHT">Air Freight</option>
                  <option value="GROUND_TRANSPORT">Ground Transport</option>
                  <option value="WAREHOUSING">Warehousing</option>
                  <option value="CUSTOMS_BROKERAGE">Customs Brokerage</option>
                  <option value="EXPRESS_COURIER">Express Courier</option>
                </select>
              </div>
              
              <div>
                <label style={{ display: "block", fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "6px" }}>
                  Customer Name
                </label>
                <input
                  type="text"
                  required
                  value={createForm.customerName}
                  onChange={(e) => setCreateForm({ ...createForm, customerName: e.target.value })}
                  placeholder="e.g., John Smith"
                  style={{
                    width: "100%",
                    padding: "12px",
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
              </div>
              
              <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: "16px" }}>
                <div>
                  <label style={{ display: "block", fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "6px" }}>
                    Customer Email (Optional)
                  </label>
                  <input
                    type="email"
                    value={createForm.customerEmail}
                    onChange={(e) => setCreateForm({ ...createForm, customerEmail: e.target.value })}
                    placeholder="e.g., john@example.com"
                    style={{
                      width: "100%",
                      padding: "12px",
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
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "6px" }}>
                    Customer Phone (Optional)
                  </label>
                  <input
                    type="tel"
                    value={createForm.customerPhone}
                    onChange={(e) => setCreateForm({ ...createForm, customerPhone: e.target.value })}
                    placeholder="e.g., +1 234 567 8900"
                    style={{
                      width: "100%",
                      padding: "12px",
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
                </div>
              </div>
              
              <div>
                <label style={{ display: "block", fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "6px" }}>
                  Special Instructions (Optional)
                </label>
                <textarea
                  value={createForm.specialInstructions}
                  onChange={(e) => setCreateForm({ ...createForm, specialInstructions: e.target.value })}
                  rows={4}
                  placeholder="Any special handling instructions..."
                  style={{
                    width: "100%",
                    padding: "12px",
                    border: "1px solid rgba(0, 150, 255, 0.3)",
                    backgroundColor: "rgba(255, 255, 255, 0.5)",
                    borderRadius: "8px",
                    fontSize: "16px",
                    resize: "vertical",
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
              </div>
              
              <button
                type="submit"
                disabled={createMutation.isPending}
                style={{
                  marginTop: "8px",
                  padding: "14px",
                  border: "1px solid rgba(0, 150, 255, 0.5)",
                  backgroundColor: "rgba(0, 0, 0, 0.85)",
                  color: "#fff",
                  fontSize: "13px",
                  textTransform: "uppercase",
                  letterSpacing: "0.1em",
                  cursor: "pointer",
                  opacity: createMutation.isPending ? 0.7 : 1,
                  borderRadius: "8px",
                  backdropFilter: "blur(12px)",
                  boxShadow: "0 4px 20px rgba(0, 150, 255, 0.2)",
                  transition: "all 0.3s ease"
                }}
              >
                {createMutation.isPending ? "Creating..." : "Create Consignment"}
              </button>
            </form>
          </div>
        )}

        {activeTab === "details" && selectedConsignmentId && (
          <ConsignmentDetails 
            id={selectedConsignmentId} 
            onBack={() => setActiveTab("list")} 
            onUpdate={() => listQuery.refetch()}
          />
        )}
      </div>
    </div>
  );
}

function ConsignmentDetails({ id, onBack, onUpdate }: { id: number; onBack: () => void; onUpdate: () => void }) {
  const getQuery = trpc.consignment.get.useQuery({ id });
  const updateStatusMutation = trpc.consignment.updateStatus.useMutation();
  const updateConsignmentMutation = trpc.consignment.update.useMutation();
  const [isEditing, setIsEditing] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);
  const [statusForm, setStatusForm] = useState({
    status: "IN_TRANSIT" as const,
    location: "",
    description: "",
  });
  const [editForm, setEditForm] = useState<any>({});

  // Initialize edit form when data loads
  if (getQuery.data?.consignment && !editForm.id) {
    setEditForm({
      id: getQuery.data.consignment.id,
      trackingCode: getQuery.data.consignment.trackingCode,
      origin: getQuery.data.consignment.origin,
      destination: getQuery.data.consignment.destination,
      weight: getQuery.data.consignment.weight || "",
      dimensions: getQuery.data.consignment.dimensions || "",
      serviceType: getQuery.data.consignment.serviceType,
      customerName: getQuery.data.consignment.customerName,
      customerEmail: getQuery.data.consignment.customerEmail || "",
      customerPhone: getQuery.data.consignment.customerPhone || "",
      specialInstructions: getQuery.data.consignment.specialInstructions || "",
      shipmentDate: getQuery.data.consignment.shipmentDate ? new Date(getQuery.data.consignment.shipmentDate).toISOString().slice(0, 16) : "",
      receivingDate: getQuery.data.consignment.receivingDate ? new Date(getQuery.data.consignment.receivingDate).toISOString().slice(0, 16) : "",
      status: getQuery.data.consignment.status,
    });
  }

  const handleStatusUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    updateStatusMutation.mutate({ id, ...statusForm }, {
      onSuccess: () => {
        toast.success("Status updated successfully!");
        getQuery.refetch();
      },
      onError: (error) => {
        toast.error(`Failed to update status: ${error.message}`);
      },
    });
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateConsignmentMutation.mutate(editForm, {
      onSuccess: () => {
        toast.success("Consignment updated successfully!");
        setIsEditing(false);
        getQuery.refetch();
        onUpdate();
      },
      onError: (error) => {
        toast.error(`Failed to update consignment: ${error.message}`);
      },
    });
  };

  if (getQuery.isLoading) return <div style={{ padding: "120px 24px", textAlign: "center" }}>Loading consignment...</div>;
  if (getQuery.error) return <div style={{ padding: "120px 24px", textAlign: "center", color: "red" }}>Error: {getQuery.error.message}</div>;
  if (!getQuery.data?.consignment) return <div style={{ padding: "120px 24px", textAlign: "center" }}>Consignment not found</div>;

  const { consignment, updates } = getQuery.data;

  return (
    <div style={{ 
      background: "rgba(255, 255, 255, 0.75)", 
      border: "1px solid rgba(0, 150, 255, 0.25)", 
      borderRadius: "16px",
      padding: "32px",
      backdropFilter: "blur(24px)",
      boxShadow: "0 8px 32px rgba(0, 150, 255, 0.12), 0 0 20px rgba(0, 180, 255, 0.08), inset 0 0 20px rgba(255, 255, 255, 0.05)"
    }}>
      <button 
        onClick={onBack}
        style={{
          fontSize: "13px",
          textTransform: "uppercase",
          letterSpacing: "0.1em",
          border: "none",
          backgroundColor: "transparent",
          cursor: "pointer",
          marginBottom: "24px",
          display: "flex",
          alignItems: "center",
          gap: "4px"
        }}
      >
        ← Back to List
      </button>
      
      <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "2fr 1fr", gap: "32px" }}>
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
            <h2 style={{ fontSize: "28px", margin: 0 }}>
              {consignment.trackingCode}
            </h2>
            <button
              onClick={() => setIsEditing(!isEditing)}
              style={{
                padding: "8px 16px",
                border: "1px solid rgba(0, 150, 255, 0.5)",
                backgroundColor: isEditing ? "transparent" : "rgba(0, 0, 0, 0.85)",
                color: isEditing ? "#000" : "#fff",
                fontSize: "12px",
                textTransform: "uppercase",
                letterSpacing: "0.1em",
                cursor: "pointer",
                borderRadius: "8px",
                backdropFilter: "blur(12px)",
                boxShadow: isEditing ? "none" : "0 4px 20px rgba(0, 150, 255, 0.2)",
                transition: "all 0.3s ease"
              }}
            >
              {isEditing ? "Cancel" : "Edit"}
            </button>
          </div>

          {isEditing ? (
            <form onSubmit={handleEditSubmit} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              <div>
                <label style={{ display: "block", fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "6px" }}>
                  Tracking Code
                </label>
                <input
                  type="text"
                  value={editForm.trackingCode}
                  onChange={(e) => setEditForm({ ...editForm, trackingCode: e.target.value })}
                  style={{ 
                    width: "100%", 
                    padding: "12px", 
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
              </div>
              
              <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: "16px" }}>
                <div>
                  <label style={{ display: "block", fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "6px" }}>
                    Origin
                  </label>
                  <input
                    type="text"
                    value={editForm.origin}
                    onChange={(e) => setEditForm({ ...editForm, origin: e.target.value })}
                    style={{ 
                      width: "100%", 
                      padding: "12px", 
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
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "6px" }}>
                    Destination
                  </label>
                  <input
                    type="text"
                    value={editForm.destination}
                    onChange={(e) => setEditForm({ ...editForm, destination: e.target.value })}
                    style={{ 
                      width: "100%", 
                      padding: "12px", 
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
                </div>
              </div>
              
              <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: "16px" }}>
                <div>
                  <label style={{ display: "block", fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "6px" }}>
                    Shipment Date
                  </label>
                  <input
                    type="datetime-local"
                    value={editForm.shipmentDate}
                    onChange={(e) => setEditForm({ ...editForm, shipmentDate: e.target.value })}
                    style={{ 
                      width: "100%", 
                      padding: "12px", 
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
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "6px" }}>
                    Receiving Date
                  </label>
                  <input
                    type="datetime-local"
                    value={editForm.receivingDate}
                    onChange={(e) => setEditForm({ ...editForm, receivingDate: e.target.value })}
                    style={{ 
                      width: "100%", 
                      padding: "12px", 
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
                </div>
              </div>
              
              <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: "16px" }}>
                <div>
                  <label style={{ display: "block", fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "6px" }}>
                    Weight
                  </label>
                  <input
                    type="text"
                    value={editForm.weight}
                    onChange={(e) => setEditForm({ ...editForm, weight: e.target.value })}
                    style={{ 
                      width: "100%", 
                      padding: "12px", 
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
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "6px" }}>
                    Service Type
                  </label>
                  <select
                    value={editForm.serviceType}
                    onChange={(e) => setEditForm({ ...editForm, serviceType: e.target.value as any })}
                    style={{ 
                      width: "100%", 
                      padding: "12px", 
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
                  >
                    <option value="OCEAN_FREIGHT">Ocean Freight</option>
                    <option value="AIR_FREIGHT">Air Freight</option>
                    <option value="GROUND_TRANSPORT">Ground Transport</option>
                    <option value="WAREHOUSING">Warehousing</option>
                    <option value="CUSTOMS_BROKERAGE">Customs Brokerage</option>
                    <option value="EXPRESS_COURIER">Express Courier</option>
                  </select>
                </div>
              </div>
              
              <div>
                <label style={{ display: "block", fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "6px" }}>
                  Special Instructions
                </label>
                <textarea
                  value={editForm.specialInstructions}
                  onChange={(e) => setEditForm({ ...editForm, specialInstructions: e.target.value })}
                  rows={3}
                  style={{ 
                    width: "100%", 
                    padding: "12px", 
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
              </div>
              
              <button
                type="submit"
                disabled={updateConsignmentMutation.isPending}
                style={{
                  padding: "12px",
                  border: "1px solid rgba(0, 150, 255, 0.5)",
                  backgroundColor: "rgba(0, 0, 0, 0.85)",
                  color: "#fff",
                  fontSize: "13px",
                  textTransform: "uppercase",
                  letterSpacing: "0.1em",
                  cursor: "pointer",
                  opacity: updateConsignmentMutation.isPending ? 0.7 : 1,
                  borderRadius: "8px",
                  backdropFilter: "blur(12px)",
                  boxShadow: "0 4px 20px rgba(0, 150, 255, 0.2)",
                  transition: "all 0.3s ease"
                }}
              >
                {updateConsignmentMutation.isPending ? "Saving..." : "Save Changes"}
              </button>
            </form>
          ) : (
            <>
              <p style={{ fontSize: "14px", color: "#666", marginBottom: "24px" }}>
                {consignment.origin} → {consignment.destination}
              </p>

              <div style={{ marginBottom: "32px" }}>
                <h3 style={{ fontSize: "16px", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "16px" }}>
                  Status Timeline
                </h3>
                {updates.length === 0 ? (
                  <p style={{ color: "#999" }}>No status updates yet</p>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                    {updates.map((update, index) => (
                      <div key={update.id} style={{ display: "flex", gap: "16px" }}>
                        <div style={{ 
                          width: "12px", 
                          height: "12px", 
                          borderRadius: "50%", 
                          backgroundColor: index === updates.length - 1 ? "#007bff" : "#999", 
                          marginTop: "4px",
                          flexShrink: 0
                        }} />
                        <div>
                          <p style={{ fontWeight: 500 }}>
                            {statusLabels[update.status]}
                          </p>
                          {update.location && (
                            <p style={{ fontSize: "14px", color: "#666", marginTop: "4px" }}>{update.location}</p>
                          )}
                          {update.description && (
                            <p style={{ fontSize: "14px", color: "#444", marginTop: "4px" }}>{update.description}</p>
                          )}
                          <p style={{ fontSize: "12px", color: "#999", marginTop: "8px" }}>
                            {new Date(update.createdAt).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div style={{ borderTop: "1px solid rgba(0, 150, 255, 0.2)", paddingTop: "24px" }}>
                <h3 style={{ fontSize: "16px", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "16px" }}>
                  Update Status
                </h3>
                <form onSubmit={handleStatusUpdate} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                  <select
                    value={statusForm.status}
                    onChange={(e) => setStatusForm({ ...statusForm, status: e.target.value as any })}
                    style={{ 
                      padding: "12px", 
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
                  >
                    <option value="PICKUP_SCHEDULED">Pickup Scheduled</option>
                    <option value="PICKED_UP">Picked Up</option>
                    <option value="IN_TRANSIT">In Transit</option>
                    <option value="OUT_FOR_DELIVERY">Out for Delivery</option>
                    <option value="DELIVERED">Delivered</option>
                    <option value="FAILED_ATTEMPT">Failed Attempt</option>
                    <option value="RETURNED">Returned</option>
                    <option value="CANCELED">Canceled</option>
                  </select>
                  <input
                    type="text"
                    placeholder="Location (Optional)"
                    value={statusForm.location}
                    onChange={(e) => setStatusForm({ ...statusForm, location: e.target.value })}
                    style={{ 
                      padding: "12px", 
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
                  <textarea
                    placeholder="Description (Optional)"
                    value={statusForm.description}
                    onChange={(e) => setStatusForm({ ...statusForm, description: e.target.value })}
                    rows={3}
                    style={{ 
                      padding: "12px", 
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
                    disabled={updateStatusMutation.isPending}
                    style={{
                      padding: "12px",
                      border: "1px solid rgba(0, 150, 255, 0.5)",
                      backgroundColor: "rgba(0, 0, 0, 0.85)",
                      color: "#fff",
                      fontSize: "13px",
                      textTransform: "uppercase",
                      letterSpacing: "0.1em",
                      cursor: "pointer",
                      opacity: updateStatusMutation.isPending ? 0.7 : 1,
                      borderRadius: "8px",
                      backdropFilter: "blur(12px)",
                      boxShadow: "0 4px 20px rgba(0, 150, 255, 0.2)",
                      transition: "all 0.3s ease"
                    }}
                  >
                    {updateStatusMutation.isPending ? "Updating..." : "Update Status"}
                  </button>
                </form>
              </div>
            </>
          )}
        </div>

        <div>
          <div style={{ 
            border: "1px solid rgba(0, 150, 255, 0.2)", 
            padding: "20px",
            borderRadius: "12px",
            background: "rgba(255, 255, 255, 0.5)",
            backdropFilter: "blur(16px)",
            position: "sticky",
            top: "120px"
          }}>
            <h3 style={{ fontSize: "16px", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "16px" }}>
              Consignment Details
            </h3>
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              <div>
                <p style={{ fontSize: "12px", color: "#999", textTransform: "uppercase" }}>Status</p>
                <p style={{ fontWeight: 500 }}>{statusLabels[consignment.status]}</p>
              </div>
              <div>
                <p style={{ fontSize: "12px", color: "#999", textTransform: "uppercase" }}>Service Type</p>
                <p>{consignment.serviceType.replace(/_/g, " ")}</p>
              </div>
              <div>
                <p style={{ fontSize: "12px", color: "#999", textTransform: "uppercase" }}>Weight</p>
                <p>{consignment.weight}</p>
              </div>
              {consignment.dimensions && (
                <div>
                  <p style={{ fontSize: "12px", color: "#999", textTransform: "uppercase" }}>Dimensions</p>
                  <p>{consignment.dimensions}</p>
                </div>
              )}
              {consignment.shipmentDate && (
                <div>
                  <p style={{ fontSize: "12px", color: "#999", textTransform: "uppercase" }}>Shipment Date</p>
                  <p>{new Date(consignment.shipmentDate).toLocaleString()}</p>
                </div>
              )}
              {consignment.receivingDate && (
                <div>
                  <p style={{ fontSize: "12px", color: "#999", textTransform: "uppercase" }}>Receiving Date</p>
                  <p>{new Date(consignment.receivingDate).toLocaleString()}</p>
                </div>
              )}
              <div>
                <p style={{ fontSize: "12px", color: "#999", textTransform: "uppercase" }}>Customer</p>
                <p>{consignment.customerName}</p>
                {consignment.customerEmail && (
                  <p style={{ fontSize: "14px", color: "#666" }}>{consignment.customerEmail}</p>
                )}
                {consignment.customerPhone && (
                  <p style={{ fontSize: "14px", color: "#666" }}>{consignment.customerPhone}</p>
                )}
              </div>
              {consignment.specialInstructions && (
                <div>
                  <p style={{ fontSize: "12px", color: "#999", textTransform: "uppercase" }}>Special Instructions</p>
                  <p style={{ fontSize: "14px" }}>{consignment.specialInstructions}</p>
                </div>
              )}
              <div style={{ borderTop: "1px solid rgba(0, 150, 255, 0.2)", paddingTop: "12px", marginTop: "8px" }}>
                <p style={{ fontSize: "12px", color: "#999", textTransform: "uppercase" }}>Tracking Link</p>
                <p style={{ fontSize: "13px", wordBreak: "break-all", background: "rgba(0, 150, 255, 0.05)", padding: "8px", borderRadius: "8px", border: "1px solid rgba(0, 150, 255, 0.15)" }}>
                  {window.location.origin}/track/{consignment.trackingCode}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
