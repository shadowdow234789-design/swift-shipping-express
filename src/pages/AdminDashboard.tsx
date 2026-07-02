import { useState, useEffect } from "react";
import { trpc } from "@providers/trpc";
import { Toaster, toast } from "sonner";

// Frontend file validation constants
const MAX_IMAGE_SIZE = 10 * 1024 * 1024; // 10 MB
const MAX_VIDEO_SIZE = 50 * 1024 * 1024; // 50 MB
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const ALLOWED_VIDEO_TYPES = ['video/mp4', 'video/webm'];

const validateFile = (file: File): { valid: boolean; error?: string } => {
  const isImage = ALLOWED_IMAGE_TYPES.includes(file.type);
  const isVideo = ALLOWED_VIDEO_TYPES.includes(file.type);

  if (!isImage && !isVideo) {
    return { valid: false, error: 'Invalid file type. Only JPEG, PNG, WebP images and MP4, WebM videos are allowed.' };
  }

  if (isImage && file.size > MAX_IMAGE_SIZE) {
    return { valid: false, error: 'Image size must be less than 10 MB.' };
  }

  if (isVideo && file.size > MAX_VIDEO_SIZE) {
    return { valid: false, error: 'Video size must be less than 50 MB.' };
  }

  return { valid: true };
};

const statusLabels: Record<string, string> = {
  PICKUP_SCHEDULED: "Pickup Scheduled",
  AT_WAREHOUSE: "At Warehouse",
  IN_TRANSIT: "In Transit",
  OUT_FOR_DELIVERY: "Out for Delivery",
  DELIVERED: "Delivered",
  RETURNED_TO_SENDER: "Returned to Sender",
  FAILED_DELIVERY: "Failed Delivery",
  CANCELED: "Canceled",
};

const statusColors: Record<string, string> = {
  PICKUP_SCHEDULED: "#6366f1",
  AT_WAREHOUSE: "#059669",
  IN_TRANSIT: "#f59e0b",
  OUT_FOR_DELIVERY: "#3b82f6",
  DELIVERED: "#10b981",
  RETURNED_TO_SENDER: "Returned to Sender",
  FAILED_DELIVERY: "#f97316",
  CANCELED: "#6b7280",
};

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<"list" | "create" | "details">("list");
  const [selectedConsignmentId, setSelectedConsignmentId] = useState<number | null>(null);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [shareableLink, setShareableLink] = useState<string | null>(null);
  const [shareableLinkCopied, setShareableLinkCopied] = useState(false);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);
  
  const listQuery = trpc.consignment.list.useQuery();
  const createMutation = trpc.consignment.create.useMutation();
  const uploadMediaMutation = trpc.consignment.uploadMedia.useMutation();
  const [createForm, setCreateForm] = useState({
    origin: "",
    destination: "",
    weight: "",
    dimensions: "",
    serviceType: "OCEAN_FREIGHT" as const,
    status: "PICKUP_SCHEDULED" as const,
    customerName: "",
    customerEmail: "",
    customerPhone: "",
    specialInstructions: "",
    trackingCode: "",
    shipmentDate: "",
    receivingDate: "",
  });



const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate email format if provided
    if (createForm.customerEmail) {
      const emailRegex = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
      if (!emailRegex.test(createForm.customerEmail)) {
        toast.error('Invalid email address format.');
        return;
      }
    }

    // Validate files before upload
    for (const file of selectedFiles) {
      const validation = validateFile(file);
      if (!validation.valid) {
        toast.error(`File "${file.name}": ${validation.error}`);
        return;
      }
    }

    // Map optional empty fields to undefined
      const sanitizedForm = {
        ...createForm,
        customerEmail: createForm.customerEmail || undefined,
        customerPhone: createForm.customerPhone || undefined,
        shipmentDate: createForm.shipmentDate || undefined,
        receivingDate: createForm.receivingDate || undefined,
      };

    createMutation.mutate(sanitizedForm, {
      onSuccess: async (data) => {
        // Upload selected media files via real /api/upload endpoint
        if (selectedFiles.length > 0) {
          for (const file of selectedFiles) {
            try {
              toast.loading(`Uploading ${file.name}...`, { id: `upload-${file.name}` });
              const formData = new FormData();
              formData.append('file', file);
              const response = await fetch('/api/upload', { method: 'POST', body: formData });
              if (!response.ok) {
                const errData = await response.json();
                throw new Error(errData.error || 'Upload failed');
              }
              const result = await response.json();
              await uploadMediaMutation.mutateAsync({
                consignmentId: data.id,
                url: result.url,
                mediaType: result.mediaType,
                caption: '',
              });
              toast.success(`${file.name} uploaded successfully!`, { id: `upload-${file.name}` });
            } catch (err: any) {
              toast.error(`Failed to upload ${file.name}: ${err.message}`, { id: `upload-${file.name}` });
            }
          }
          setSelectedFiles([]);
        }

        // Show shareable link modal
        const link = data.shareableLink && data.shareableLink.startsWith('http')
          ? data.shareableLink
          : `${window.location.origin}/track/${data.trackingCode}`;
        setShareableLink(link);


        // Reset form fields
        setCreateForm({
          origin: '',
          destination: '',
          weight: '',
          dimensions: '',
          serviceType: 'OCEAN_FREIGHT',
          status: 'PICKUP_SCHEDULED',
          customerName: '',
          customerEmail: '',
          customerPhone: '',
          specialInstructions: '',
          trackingCode: '',
          shipmentDate: '',
          receivingDate: '',
        });
        setActiveTab('list');
        listQuery.refetch();
      },
      onError: (error) => {
        toast.error(`Failed to create consignment: ${error.message}`);
      },
    });
  };
const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  const files = e.target.files;
  if (!files) return;
  
  // Validate files on selection
  const newFiles: File[] = [];
  for (const file of Array.from(files)) {
    const validation = validateFile(file);
    if (!validation.valid) {
      toast.error(`Skipping "${file.name}": ${validation.error}`);
    } else {
      newFiles.push(file);
    }
  }
  setSelectedFiles(newFiles);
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

      {/* ── Shareable Link Modal ─────────────────────────────────────────── */}
      {shareableLink && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 1000,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "rgba(0,0,0,0.55)",
            backdropFilter: "blur(6px)",
          }}
          onClick={() => { setShareableLink(null); setShareableLinkCopied(false); }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "linear-gradient(135deg, rgba(255,255,255,0.97) 0%, rgba(240,248,255,0.97) 100%)",
              border: "1px solid rgba(0,150,255,0.3)",
              borderRadius: "20px",
              padding: "40px",
              maxWidth: "520px",
              width: "90%",
              boxShadow: "0 20px 60px rgba(0,150,255,0.25), 0 0 40px rgba(0,180,255,0.1)",
              textAlign: "center",
            }}
          >
            <div style={{
              width: "56px", height: "56px", borderRadius: "50%",
              background: "linear-gradient(135deg, #00b4ff 0%, #7c3aed 100%)",
              display: "flex", alignItems: "center", justifyContent: "center",
              margin: "0 auto 20px", fontSize: "28px",
              boxShadow: "0 8px 24px rgba(0,180,255,0.4)"
            }}>✓</div>
            <h2 style={{ fontSize: "22px", fontWeight: 600, marginBottom: "8px", color: "#0f172a" }}>
              Consignment Created!
            </h2>
            <p style={{ fontSize: "14px", color: "#64748b", marginBottom: "24px" }}>
              Share this link with your customer so they can track their shipment:
            </p>
            <div style={{
              display: "flex", gap: "8px", alignItems: "center",
              background: "rgba(0,150,255,0.07)", borderRadius: "10px",
              border: "1px solid rgba(0,150,255,0.2)", padding: "12px 16px",
              marginBottom: "20px",
            }}>
              <span style={{ flex: 1, fontSize: "13px", color: "#1e40af", wordBreak: "break-all", textAlign: "left" }}>
                {shareableLink}
              </span>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(shareableLink);
                  setShareableLinkCopied(true);
                  setTimeout(() => setShareableLinkCopied(false), 2000);
                }}
                style={{
                  flexShrink: 0, padding: "8px 16px", borderRadius: "8px",
                  border: "none", cursor: "pointer", fontSize: "13px", fontWeight: 500,
                  background: shareableLinkCopied
                    ? "linear-gradient(135deg, #10b981, #059669)"
                    : "linear-gradient(135deg, #0096ff, #7c3aed)",
                  color: "#fff", transition: "all 0.3s ease",
                  boxShadow: "0 4px 12px rgba(0,150,255,0.3)"
                }}
              >
                {shareableLinkCopied ? "✓ Copied!" : "Copy"}
              </button>
            </div>
            <div style={{ display: "flex", gap: "12px", justifyContent: "center" }}>
              <a
                href={shareableLink}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  padding: "10px 24px", borderRadius: "8px", fontSize: "13px", fontWeight: 500,
                  background: "linear-gradient(135deg, #0096ff, #7c3aed)", color: "#fff",
                  textDecoration: "none", boxShadow: "0 4px 12px rgba(0,150,255,0.3)"
                }}
              >
                Open Tracking Page
              </a>
              <button
                onClick={() => { setShareableLink(null); setShareableLinkCopied(false); }}
                style={{
                  padding: "10px 24px", borderRadius: "8px", fontSize: "13px", fontWeight: 500,
                  background: "transparent", color: "#64748b", border: "1px solid #e2e8f0",
                  cursor: "pointer"
                }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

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
                <div style={{ marginTop: "8px" }}>
                  <label style={{ display: "block", fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "6px" }}>
                    Status
                  </label>
                  <select
                    value={createForm.status}
                    onChange={(e) => setCreateForm({ ...createForm, status: e.target.value as any })}
                    style={{
                      width: "100%",
                      padding: "12px",
                      border: "1px solid rgba(0, 150, 255, 0.3)",
                      backgroundColor: "rgba(255, 255, 255, 0.5)",
                      borderRadius: "8px",
                      fontSize: "16px",
                      backdropFilter: "blur(8px)",
                      outline: "none",
                      transition: "all 0.3s ease",
                    }}
                  >
                    <option value="PICKUP_SCHEDULED">Pickup Scheduled</option>
                    <option value="AT_WAREHOUSE">At Warehouse</option>
                    <option value="IN_TRANSIT">In Transit</option>
                    <option value="OUT_FOR_DELIVERY">Out for Delivery</option>
                    <option value="DELIVERED">Delivered</option>
                    <option value="RETURNED_TO_SENDER">Returned to Sender</option>
                    <option value="FAILED_DELIVERY">Failed Delivery</option>
                    <option value="CANCELED">Canceled</option>
                  </select>
                </div>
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
              ></textarea>
              <input
                type="file"
                accept="image/*,video/*"
                multiple
                onChange={handleFileChange}
                style={{
                  marginTop: "8px",
                  fontSize: "14px",
                }}
              />
              {selectedFiles.length > 0 && (
                <p style={{ fontSize: "12px", color: "#666", marginTop: "4px" }}>
                  {selectedFiles.length} file(s) selected
                </p>
              )}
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
  const uploadMediaMutation = trpc.consignment.uploadMedia.useMutation();
  const updateMediaMutation = trpc.consignment.updateMedia.useMutation();
  const deleteMediaMutation = trpc.consignment.deleteMedia.useMutation();
  const [isEditing, setIsEditing] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [uploading, setUploading] = useState(false);
  const [editingMediaId, setEditingMediaId] = useState<number | null>(null);
  const [editCaption, setEditCaption] = useState("");

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);
  const [statusForm, setStatusForm] = useState<{
    status: keyof typeof statusLabels;
    location: string;
    description: string;
  }>({
    status: "AT_WAREHOUSE",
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
    setStatusForm(prev => ({ ...prev, status: getQuery.data.consignment.status }));
  }

  const handleStatusUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    updateStatusMutation.mutate({ id, ...statusForm, status: statusForm.status as any }, {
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
    // Map optional empty fields to undefined
    const sanitizedEditForm = {
      ...editForm,
      customerEmail: editForm.customerEmail || undefined,
      customerPhone: editForm.customerPhone || undefined,
      shipmentDate: editForm.shipmentDate || undefined,
      receivingDate: editForm.receivingDate || undefined,
    };
    updateConsignmentMutation.mutate(sanitizedEditForm, {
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

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file
    const validation = validateFile(file);
    if (!validation.valid) {
      toast.error(validation.error);
      return;
    }

    setUploading(true);
    try {
      toast.loading(`Uploading ${file.name}...`, { id: "details-upload" });
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Failed to upload");
      }
      const result = await response.json();

      uploadMediaMutation.mutate(
        {
          consignmentId: id,
          url: result.url,
          mediaType: result.mediaType,
          caption: "",
        },
        {
          onSuccess: () => {
            toast.success("Media uploaded successfully!", { id: "details-upload" });
            getQuery.refetch();
          },
          onError: (err) => {
            toast.error(`Failed to attach media: ${err.message}`, { id: "details-upload" });
          },
        }
      );
    } catch (error: any) {
      toast.error(`Upload failed: ${error.message}`, { id: "details-upload" });
    } finally {
      setUploading(false);
    }
  };

  const handleUpdateMedia = (mediaId: number) => {
    updateMediaMutation.mutate(
      { id: mediaId, caption: editCaption },
      {
        onSuccess: () => {
          toast.success("Media updated!");
          setEditingMediaId(null);
          setEditCaption("");
          getQuery.refetch();
        },
        onError: (err) => {
          toast.error(`Failed: ${err.message}`);
        },
      }
    );
  };

  const handleDeleteMedia = (mediaId: number) => {
    deleteMediaMutation.mutate(
      { id: mediaId },
      {
        onSuccess: () => {
          toast.success("Media deleted!");
          getQuery.refetch();
        },
        onError: (err) => {
          toast.error(`Failed: ${err.message}`);
        },
      }
    );
  };

  if (getQuery.isLoading) return <div style={{ padding: "120px 24px", textAlign: "center" }}>Loading consignment...</div>;
  if (getQuery.error) return <div style={{ padding: "120px 24px", textAlign: "center", color: "red" }}>Error: {getQuery.error.message}</div>;
  if (!getQuery.data?.consignment) return <div style={{ padding: "120px 24px", textAlign: "center" }}>Consignment not found</div>;

  const { consignment, updates, media } = getQuery.data;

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
                  <label style={{ display: "block", fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "6px" }}>Weight</label>
                  <input
                    type="text"
                    value={editForm.weight}
                    onChange={(e) => setEditForm({ ...editForm, weight: e.target.value })}
                    placeholder="e.g., 500 kg"
                    style={{ width: "100%", padding: "12px", border: "1px solid rgba(0, 150, 255, 0.3)", backgroundColor: "rgba(255, 255, 255, 0.5)", borderRadius: "8px", fontSize: "15px", outline: "none" }}
                  />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "6px" }}>Dimensions</label>
                  <input
                    type="text"
                    value={editForm.dimensions}
                    onChange={(e) => setEditForm({ ...editForm, dimensions: e.target.value })}
                    placeholder="e.g., 100x50x30 cm"
                    style={{ width: "100%", padding: "12px", border: "1px solid rgba(0, 150, 255, 0.3)", backgroundColor: "rgba(255, 255, 255, 0.5)", borderRadius: "8px", fontSize: "15px", outline: "none" }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: "block", fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "6px" }}>Service Type</label>
                <select
                  value={editForm.serviceType}
                  onChange={(e) => setEditForm({ ...editForm, serviceType: e.target.value })}
                  style={{ width: "100%", padding: "12px", border: "1px solid rgba(0, 150, 255, 0.3)", backgroundColor: "rgba(255, 255, 255, 0.5)", borderRadius: "8px", fontSize: "15px", outline: "none" }}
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
                <label style={{ display: "block", fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "6px" }}>Customer Name</label>
                <input
                  type="text"
                  value={editForm.customerName}
                  onChange={(e) => setEditForm({ ...editForm, customerName: e.target.value })}
                  style={{ width: "100%", padding: "12px", border: "1px solid rgba(0, 150, 255, 0.3)", backgroundColor: "rgba(255, 255, 255, 0.5)", borderRadius: "8px", fontSize: "15px", outline: "none" }}
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: "16px" }}>
                <div>
                  <label style={{ display: "block", fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "6px" }}>Customer Email (Optional)</label>
                  <input
                    type="email"
                    value={editForm.customerEmail}
                    onChange={(e) => setEditForm({ ...editForm, customerEmail: e.target.value })}
                    style={{ width: "100%", padding: "12px", border: "1px solid rgba(0, 150, 255, 0.3)", backgroundColor: "rgba(255, 255, 255, 0.5)", borderRadius: "8px", fontSize: "15px", outline: "none" }}
                  />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "6px" }}>Customer Phone (Optional)</label>
                  <input
                    type="tel"
                    value={editForm.customerPhone}
                    onChange={(e) => setEditForm({ ...editForm, customerPhone: e.target.value })}
                    style={{ width: "100%", padding: "12px", border: "1px solid rgba(0, 150, 255, 0.3)", backgroundColor: "rgba(255, 255, 255, 0.5)", borderRadius: "8px", fontSize: "15px", outline: "none" }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: "block", fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "6px" }}>Special Instructions</label>
                <textarea
                  value={editForm.specialInstructions}
                  onChange={(e) => setEditForm({ ...editForm, specialInstructions: e.target.value })}
                  rows={3}
                  style={{ width: "100%", padding: "12px", border: "1px solid rgba(0, 150, 255, 0.3)", backgroundColor: "rgba(255, 255, 255, 0.5)", borderRadius: "8px", fontSize: "15px", outline: "none", resize: "vertical" }}
                />
              </div>

              <div>
                <label style={{ display: "block", fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "6px" }}>Status</label>
                <select
                  value={editForm.status}
                  onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                  style={{ width: "100%", padding: "12px", border: "1px solid rgba(0, 150, 255, 0.3)", backgroundColor: "rgba(255, 255, 255, 0.5)", borderRadius: "8px", fontSize: "15px", outline: "none" }}
                >
                  {Object.entries(statusLabels).map(([key, label]) => (
                    <option key={key} value={key}>{label}</option>
                  ))}
                </select>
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
            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: "24px" }}>
                <div>
                  <p style={{ fontSize: "12px", textTransform: "uppercase", color: "#666" }}>Status</p>
                  <span style={{
                    display: "inline-block",
                    padding: "6px 16px",
                    fontSize: "14px",
                    fontWeight: 500,
                    backgroundColor: statusColors[consignment.status] || "#333",
                    color: "#fff",
                    borderRadius: "20px",
                    marginTop: "4px"
                  }}>
                    {statusLabels[consignment.status]}
                  </span>
                </div>
                <div>
                  <p style={{ fontSize: "12px", textTransform: "uppercase", color: "#666" }}>Route</p>
                  <p style={{ margin: "4px 0 0" }}>{consignment.origin} → {consignment.destination}</p>
                </div>
                <div>
                  <p style={{ fontSize: "12px", textTransform: "uppercase", color: "#666" }}>Customer</p>
                  <p style={{ margin: "4px 0 0" }}>{consignment.customerName}</p>
                </div>
              </div>
              
              <h3 style={{ fontSize: "18px", marginTop: "32px", marginBottom: "16px" }}>Status Timeline</h3>
              <div style={{ position: "relative", paddingLeft: "24px" }}>
                {updates.map((update, index) => (
                  <div key={update.id} style={{ 
                    position: "relative", 
                    marginBottom: "24px", 
                    paddingLeft: "16px" 
                  }}>
                    <div style={{
                      position: "absolute",
                      left: "-24px",
                      top: "4px",
                      width: "12px",
                      height: "12px",
                      borderRadius: "50%",
                      backgroundColor: statusColors[update.status] || "#333",
                      border: "2px solid white",
                      boxShadow: "0 0 0 2px rgba(0,150,255,0.2)"
                    }} />
                    {index < updates.length - 1 && (
                      <div style={{
                        position: "absolute",
                        left: "-19px",
                        top: "18px",
                        width: "2px",
                        height: "calc(100% - 10px)",
                        backgroundColor: "#e2e8f0"
                      }} />
                    )}
                    <div style={{ 
                      background: "white", 
                      padding: "16px", 
                      borderRadius: "12px",
                      border: "1px solid rgba(0, 150, 255, 0.1)"
                    }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                        <p style={{ fontWeight: 500, margin: 0 }}>{statusLabels[update.status]}</p>
                        <span style={{ fontSize: "12px", color: "#999" }}>
                          {new Date(update.createdAt).toLocaleString()}
                        </span>
                      </div>
                      {update.location && (
                        <p style={{ fontSize: "14px", color: "#666", marginTop: "4px", marginBottom: "0" }}>
                          {update.location}
                        </p>
                      )}
                      {update.description && (
                        <p style={{ fontSize: "14px", color: "#666", marginTop: "4px", marginBottom: "0" }}>
                          {update.description}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
          <div style={{
            background: "rgba(0,0,0,0.02)",
            borderRadius: "12px",
            padding: "20px",
            border: "1px solid rgba(0, 150, 255, 0.1)"
          }}>
            <h3 style={{ fontSize: "16px", marginTop: "0", marginBottom: "16px" }}>Update Status</h3>
            <form onSubmit={handleStatusUpdate} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              <div>
                <label style={{ display: "block", fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "6px" }}>
                  New Status
                </label>
                <select
                  value={statusForm.status}
                  onChange={(e) => setStatusForm({ ...statusForm, status: e.target.value as any })}
                  style={{ 
                    width: "100%", 
                    padding: "10px", 
                    border: "1px solid rgba(0, 150, 255, 0.3)", 
                    backgroundColor: "white",
                    borderRadius: "8px",
                    fontSize: "14px",
                    outline: "none"
                  }}
                >
                  {Object.keys(statusLabels).map(key => (
                    <option key={key} value={key}>{statusLabels[key]}</option>
                  ))}
                </select>
              </div>
              <div>
                <label style={{ display: "block", fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "6px" }}>
                  Location (Optional)
                </label>
                <input
                  type="text"
                  value={statusForm.location}
                  onChange={(e) => setStatusForm({ ...statusForm, location: e.target.value })}
                  placeholder="e.g., Paris Hub"
                  style={{ 
                    width: "100%", 
                    padding: "10px", 
                    border: "1px solid rgba(0, 150, 255, 0.3)", 
                    backgroundColor: "white",
                    borderRadius: "8px",
                    fontSize: "14px",
                    outline: "none"
                  }}
                />
              </div>
              <div>
                <label style={{ display: "block", fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "6px" }}>
                  Notes (Optional)
                </label>
                <textarea
                  value={statusForm.description}
                  onChange={(e) => setStatusForm({ ...statusForm, description: e.target.value })}
                  rows={2}
                  placeholder="Additional details..."
                  style={{ 
                    width: "100%", 
                    padding: "10px", 
                    border: "1px solid rgba(0, 150, 255, 0.3)", 
                    backgroundColor: "white",
                    borderRadius: "8px",
                    fontSize: "14px",
                    resize: "none",
                    outline: "none"
                  }}
                />
              </div>
              <button
                type="submit"
                disabled={updateStatusMutation.isPending}
                style={{
                  padding: "10px",
                  border: "1px solid rgba(0, 150, 255, 0.5)",
                  backgroundColor: "rgba(0, 0, 0, 0.85)",
                  color: "#fff",
                  fontSize: "13px",
                  textTransform: "uppercase",
                  letterSpacing: "0.1em",
                  cursor: "pointer",
                  borderRadius: "8px",
                  backdropFilter: "blur(12px)",
                  transition: "all 0.3s ease"
                }}
              >
                {updateStatusMutation.isPending ? "Updating..." : "Update Status"}
              </button>
            </form>
          </div>

          <div style={{
            background: "rgba(0,0,0,0.02)",
            borderRadius: "12px",
            padding: "20px",
            border: "1px solid rgba(0, 150, 255, 0.1)"
          }}>
            <h3 style={{ fontSize: "16px", marginTop: "0", marginBottom: "16px" }}>Media</h3>
            <label style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              padding: "24px",
              border: "2px dashed rgba(0,150,255,0.3)",
              borderRadius: "12px",
              cursor: "pointer",
              transition: "all 0.3s ease",
              backgroundColor: "rgba(0,150,255,0.02)"
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = "rgba(0,150,255,0.6)";
              e.currentTarget.style.backgroundColor = "rgba(0,150,255,0.05)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = "rgba(0,150,255,0.3)";
              e.currentTarget.style.backgroundColor = "rgba(0,150,255,0.02)";
            }}
            >
              <span style={{ fontSize: "14px", color: "#333" }}>
                {uploading ? "Uploading..." : "Click to upload images or videos"}
              </span>
              <input
                type="file"
                accept="image/*,video/*"
                hidden
                onChange={handleFileUpload}
                disabled={uploading}
              />
            </label>

            <div style={{ marginTop: "16px", display: "flex", flexDirection: "column", gap: "12px" }}>
              {media.map((item) => (
                <div key={item.id} style={{
                  background: "white",
                  borderRadius: "10px",
                  overflow: "hidden",
                  border: "1px solid rgba(0,150,255,0.1)"
                }}>
                  {item.mediaType === "IMAGE" ? (
                    <img
                      src={item.url}
                      alt="Consignment media"
                      style={{ width: "100%", height: "160px", objectFit: "cover" }}
                      loading="lazy"
                    />
                  ) : (
                    <video
                      src={item.url}
                      style={{ width: "100%", height: "160px", objectFit: "cover" }}
                      controls
                    />
                  )}
                  <div style={{ padding: "12px" }}>
                    {editingMediaId === item.id ? (
                      <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                        <input
                          type="text"
                          value={editCaption}
                          onChange={(e) => setEditCaption(e.target.value)}
                          placeholder="Add a caption..."
                          style={{
                            width: "100%",
                            padding: "8px",
                            border: "1px solid rgba(0,150,255,0.3)",
                            borderRadius: "6px",
                            outline: "none"
                          }}
                        />
                        <div style={{ display: "flex", gap: "8px" }}>
                          <button
                            onClick={() => handleUpdateMedia(item.id)}
                            style={{ flex: 1, padding: "6px", fontSize: "12px" }}
                          >
                            Save
                          </button>
                          <button
                            onClick={() => setEditingMediaId(null)}
                            style={{ flex: 1, padding: "6px", fontSize: "12px" }}
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div>
                        <p style={{ fontSize: "13px", margin: "0 0 8px 0" }}>
                          {item.caption || "No caption"}
                        </p>
                        <div style={{ display: "flex", gap: "8px" }}>
                          <button
                            onClick={() => {
                              setEditingMediaId(item.id);
                              setEditCaption(item.caption || "");
                            }}
                            style={{
                              fontSize: "12px",
                              padding: "4px 8px",
                              border: "1px solid rgba(0,150,255,0.3)",
                              background: "transparent",
                              borderRadius: "4px",
                              cursor: "pointer"
                            }}
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDeleteMedia(item.id)}
                            style={{
                              fontSize: "12px",
                              padding: "4px 8px",
                              border: "1px solid rgba(255,0,0,0.3)",
                              color: "red",
                              background: "transparent",
                              borderRadius: "4px",
                              cursor: "pointer"
                            }}
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
