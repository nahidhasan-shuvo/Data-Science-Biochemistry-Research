import React, { useState } from "react";
import { auth } from "../firebase";
import { signInWithEmailAndPassword, signOut } from "firebase/auth";
import { X, ShieldAlert, LogOut, Camera, Edit3, Trash2 } from "lucide-react";

// 1. Facebook-Style Admin Login Modal
export function AdminLoginModal({ isOpen, onClose, onLoginSuccess }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      if (onLoginSuccess) onLoginSuccess();
      onClose();
    } catch (err) {
      console.error("Firebase Login Error:", err.code, err.message);
      if (
        err.code === "auth/invalid-credential" ||
        err.code === "auth/wrong-password" ||
        err.code === "auth/user-not-found"
      ) {
        setError(`Invalid email or password! (${err.code})`);
      } else if (err.code === "auth/operation-not-allowed") {
        setError("Email/Password sign-in is disabled in Firebase Console!");
      } else if (err.code === "auth/too-many-requests") {
        setError("Too many failed attempts. Please wait a bit and try again.");
      } else {
        setError(err.code ? `Login failed: ${err.code}` : "Invalid email or password!");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 9999999, background: "rgba(0,0,0,0.65)", backdropFilter: "blur(6px)", display: "grid", placeItems: "center", padding: "20px" }}>
      <div style={{ background: "#ffffff", borderRadius: "20px", padding: "34px", width: "100%", maxWidth: "390px", position: "relative", boxShadow: "0 20px 40px rgba(0,0,0,0.2)" }}>
        <button onClick={onClose} style={{ position: "absolute", top: "16px", right: "16px", background: "none", border: "none", cursor: "pointer", color: "#666" }}><X size={20}/></button>
        <div style={{ textAlign: "center", marginBottom: "20px" }}>
          <ShieldAlert size={42} color="#2f5a3d" style={{ marginBottom: "6px" }} />
          <h3 style={{ margin: "0 0 4px", fontSize: "19px", fontWeight: "800", color: "#162e1e" }}>Admin Live Mode</h3>
          <p style={{ margin: 0, fontSize: "12px", color: "#666" }}>Sign in to enable live inline editing controls</p>
        </div>

        {error && <div style={{ background: "#fee2e2", color: "#b91c1c", padding: "8px 12px", borderRadius: "8px", fontSize: "12px", marginBottom: "14px", textAlign: "center" }}>{error}</div>}

        <form onSubmit={handleLogin} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          <div>
            <label style={{ fontSize: "12px", fontWeight: "750", display: "block", marginBottom: "4px" }}>Email Address</label>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="admin@example.com" style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid #ccc", outline: "none", boxSizing: "border-box" }} />
          </div>
          <div>
            <label style={{ fontSize: "12px", fontWeight: "750", display: "block", marginBottom: "4px" }}>Password</label>
            <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid #ccc", outline: "none", boxSizing: "border-box" }} />
          </div>
          <button type="submit" disabled={loading} style={{ padding: "11px", borderRadius: "8px", background: "#245032", color: "#fff", border: "none", fontWeight: "800", cursor: "pointer", marginTop: "6px" }}>
            {loading ? "Authenticating..." : "Login & Enable Edit Mode"}
          </button>
        </form>
      </div>
    </div>
  );
}

// 2. Facebook-Style Top Floating Management Bar
export function AdminFloatingBar({ user, onLogout }) {
  if (!user) return null;

  const handleSignOut = () => {
    try {
      signOut(auth);
      if (onLogout) onLogout();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div style={{ position: "fixed", top: "86px", right: "24px", zIndex: 999999, background: "#132318", color: "#fff", padding: "8px 18px", borderRadius: "999px", display: "flex", alignItems: "center", gap: "12px", boxShadow: "0 10px 30px rgba(0,0,0,0.35)", border: "1.5px solid #54e380" }}>
      <span style={{ display: "inline-flex", alignItems: "center", gap: "6px", fontSize: "12px", fontWeight: "750", color: "#4eed88" }}>
        <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#4eed88", display: "inline-block", boxShadow: "0 0 8px #4eed88" }}></span>
        Edit Mode On ({user?.email || "Admin"})
      </span>
      <span style={{ color: "rgba(255,255,255,0.3)" }}>|</span>
      <button onClick={handleSignOut} style={{ background: "none", border: "none", color: "#ff8787", fontWeight: "750", fontSize: "11.5px", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "4px" }}>
        <LogOut size={12} /> Log Out
      </button>
    </div>
  );
}

// 3. Live Inline Edit Modal
export function InlineEditModal({ isOpen, title, fields, initialData, onSave, onClose }) {
  const [formData, setFormData] = useState(initialData || {});

  if (!isOpen) return null;

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 9999999, background: "rgba(0,0,0,0.5)", backdropFilter: "blur(5px)", display: "grid", placeItems: "center", padding: "20px" }}>
      <div style={{ background: "#fff", borderRadius: "18px", padding: "26px", width: "100%", maxWidth: "440px", position: "relative", boxShadow: "0 16px 36px rgba(0,0,0,0.18)" }}>
        <button onClick={onClose} style={{ position: "absolute", top: "14px", right: "14px", background: "none", border: "none", cursor: "pointer", color: "#666" }}><X size={18}/></button>
        <h3 style={{ margin: "0 0 16px", fontSize: "16px", fontWeight: "800", color: "#1a3321" }}>✏️ {title}</h3>

        <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginBottom: "18px" }}>
          {fields && fields.map((f) => (
            <div key={f.key}>
              <label style={{ fontSize: "11.5px", fontWeight: "700", color: "#444", display: "block", marginBottom: "3px" }}>{f.label}</label>
              <input
                type={f.type || "text"}
                value={formData[f.key] ?? ""}
                onChange={(e) => setFormData({ ...formData, [f.key]: e.target.value })}
                style={{ width: "100%", padding: "8px 10px", borderRadius: "8px", border: "1px solid #ccc", fontSize: "13px", boxSizing: "border-box" }}
              />
            </div>
          ))}
        </div>

        <button onClick={() => { if (onSave) onSave(formData); onClose(); }} style={{ width: "100%", padding: "10px", borderRadius: "8px", background: "#245032", color: "#fff", border: "none", fontWeight: "750", fontSize: "13px", cursor: "pointer" }}>
          Save Changes ✓
        </button>
      </div>
    </div>
  );
}

// 4. Publication Upload Modal
export function PublicationUploadModal({ isOpen, onClose, onSave }) {
  const [pub, setPub] = useState({ title: "", journal: "", year: "2026", tag: "Plant genomics", href: "" });

  if (!isOpen) return null;

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 9999999, background: "rgba(0,0,0,0.5)", backdropFilter: "blur(5px)", display: "grid", placeItems: "center", padding: "20px" }}>
      <div style={{ background: "#fff", borderRadius: "18px", padding: "26px", width: "100%", maxWidth: "480px", position: "relative", boxShadow: "0 16px 36px rgba(0,0,0,0.18)" }}>
        <button onClick={onClose} style={{ position: "absolute", top: "14px", right: "14px", background: "none", border: "none", cursor: "pointer", color: "#666" }}><X size={18}/></button>
        <h3 style={{ margin: "0 0 16px", fontSize: "17px", fontWeight: "800", color: "#1a3321" }}>📚 Add New Publication</h3>

        <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginBottom: "18px" }}>
          <div>
            <label style={{ fontSize: "11.5px", fontWeight: "700", display: "block", marginBottom: "3px" }}>Paper Title *</label>
            <input type="text" placeholder="e.g., Genome-wide analysis of RNAi..." value={pub.title} onChange={(e) => setPub({ ...pub, title: e.target.value })} style={{ width: "100%", padding: "8px 10px", borderRadius: "8px", border: "1px solid #ccc", boxSizing: "border-box", fontSize: "13px" }} />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
            <div>
              <label style={{ fontSize: "11.5px", fontWeight: "700", display: "block", marginBottom: "3px" }}>Journal Name *</label>
              <input type="text" placeholder="e.g., BMC Genomic Data" value={pub.journal} onChange={(e) => setPub({ ...pub, journal: e.target.value })} style={{ width: "100%", padding: "8px 10px", borderRadius: "8px", border: "1px solid #ccc", boxSizing: "border-box", fontSize: "13px" }} />
            </div>
            <div>
              <label style={{ fontSize: "11.5px", fontWeight: "700", display: "block", marginBottom: "3px" }}>Publication Year *</label>
              <input type="text" placeholder="2026" value={pub.year} onChange={(e) => setPub({ ...pub, year: e.target.value })} style={{ width: "100%", padding: "8px 10px", borderRadius: "8px", border: "1px solid #ccc", boxSizing: "border-box", fontSize: "13px" }} />
            </div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
            <div>
              <label style={{ fontSize: "11.5px", fontWeight: "700", display: "block", marginBottom: "3px" }}>Tag / Research Field</label>
              <input type="text" placeholder="Plant genomics" value={pub.tag} onChange={(e) => setPub({ ...pub, tag: e.target.value })} style={{ width: "100%", padding: "8px 10px", borderRadius: "8px", border: "1px solid #ccc", boxSizing: "border-box", fontSize: "13px" }} />
            </div>
            <div>
              <label style={{ fontSize: "11.5px", fontWeight: "700", display: "block", marginBottom: "3px" }}>DOI / Paper Link *</label>
              <input type="url" placeholder="https://doi.org/..." value={pub.href} onChange={(e) => setPub({ ...pub, href: e.target.value })} style={{ width: "100%", padding: "8px 10px", borderRadius: "8px", border: "1px solid #ccc", boxSizing: "border-box", fontSize: "13px" }} />
            </div>
          </div>
        </div>

        <button onClick={() => { if (!pub.title || !pub.journal) return alert("Please provide both Title and Journal name!"); onSave(pub); onClose(); }} style={{ width: "100%", padding: "10px", borderRadius: "8px", background: "#245032", color: "#fff", border: "none", fontWeight: "750", fontSize: "13px", cursor: "pointer" }}>
          Publish Paper Live ✓
        </button>
      </div>
    </div>
  );
}

// 5. Direct File Browse Notice Upload Modal
export function NoticeUploadModal({ isOpen, onClose, onSave }) {
  const [notice, setNotice] = useState({ title: "", category: "Academic", fileData: "", fileName: "", driveUrl: "" });

  if (!isOpen) return null;

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 9999999, background: "rgba(0,0,0,0.5)", backdropFilter: "blur(5px)", display: "grid", placeItems: "center", padding: "20px" }}>
      <div style={{ background: "#fff", borderRadius: "18px", padding: "26px", width: "100%", maxWidth: "460px", position: "relative", boxShadow: "0 16px 36px rgba(0,0,0,0.18)" }}>
        <button onClick={onClose} style={{ position: "absolute", top: "14px", right: "14px", background: "none", border: "none", cursor: "pointer", color: "#666" }}><X size={18}/></button>
        <h3 style={{ margin: "0 0 16px", fontSize: "17px", fontWeight: "800", color: "#1a3321" }}>📄 Upload New Notice</h3>

        <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginBottom: "18px" }}>
          <div>
            <label style={{ fontSize: "11.5px", fontWeight: "750", display: "block", marginBottom: "3px" }}>Notice Title *</label>
            <input type="text" placeholder="e.g., Spring 2026 Examination Schedule" value={notice.title} onChange={(e) => setNotice({ ...notice, title: e.target.value })} style={{ width: "100%", padding: "8px 10px", borderRadius: "8px", border: "1px solid #ccc", boxSizing: "border-box", fontSize: "13px" }} />
          </div>

          <div>
            <label style={{ fontSize: "11.5px", fontWeight: "750", display: "block", marginBottom: "3px" }}>Category</label>
            <select value={notice.category} onChange={(e) => setNotice({ ...notice, category: e.target.value })} style={{ width: "100%", padding: "8px 10px", borderRadius: "8px", border: "1px solid #ccc", boxSizing: "border-box", fontSize: "13px" }}>
              <option>Academic</option>
              <option>Workshop</option>
              <option>Research</option>
              <option>Circular</option>
            </select>
          </div>

          <div style={{ padding: "12px", background: "#f8fbf7", border: "1.5px dashed #245032", borderRadius: "10px", textAlign: "center" }}>
            <label style={{ fontSize: "12px", fontWeight: "bold", color: "#245032", display: "block", marginBottom: "4px" }}>
              📁 Browse File / PDF from Device
            </label>
            <input
              type="file"
              accept=".pdf,.docx,.xlsx,.png,.jpg"
              onChange={(e) => {
                const file = e.target.files[0];
                if (file) {
                  const reader = new FileReader();
                  reader.onloadend = () => {
                    setNotice({ ...notice, fileData: reader.result, fileName: file.name });
                  };
                  reader.readAsDataURL(file);
                }
              }}
              style={{ fontSize: "12px" }}
            />
            {notice.fileName && <small style={{ display: "block", color: "#166534", marginTop: "4px" }}>Selected: {notice.fileName}</small>}
          </div>

          <div style={{ textAlign: "center", fontSize: "11px", color: "#888" }}>— OR —</div>

          <div>
            <label style={{ fontSize: "11.5px", fontWeight: "750", display: "block", marginBottom: "3px" }}>Google Drive / Web PDF Link</label>
            <input type="url" placeholder="https://drive.google.com/..." value={notice.driveUrl} onChange={(e) => setNotice({ ...notice, driveUrl: e.target.value })} style={{ width: "100%", padding: "8px 10px", borderRadius: "8px", border: "1px solid #ccc", boxSizing: "border-box", fontSize: "13px" }} />
          </div>
        </div>

        <button onClick={() => {
          if (!notice.title) return alert("Please provide a title!");
          const finalFile = notice.fileData || notice.driveUrl;
          if (!finalFile) return alert("Please select a file or provide a valid link!");
          onSave({
            title: notice.title,
            category: notice.category,
            file: finalFile,
            date: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
          });
          onClose();
        }} style={{ width: "100%", padding: "10px", borderRadius: "8px", background: "#245032", color: "#fff", border: "none", fontWeight: "750", fontSize: "13px", cursor: "pointer" }}>
          Publish Notice Live ✓
        </button>
      </div>
    </div>
  );
}

// 6. Official Downloads Upload Modal (Certificates, Result Sheets, Notices, Forms)
export function DownloadUploadModal({ isOpen, onClose, onSave }) {
  const [item, setItem] = useState({
    title: "",
    category: "Certificate",
    reference: "",
    fileData: "",
    fileName: "",
    driveUrl: ""
  });
  const [saving, setSaving] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async () => {
    if (!item.title.trim()) return alert("Please enter a document title!");
    const finalFile = item.fileData || item.driveUrl.trim();
    if (!finalFile) return alert("Please select a file from your device or enter a Google Drive / Web link!");

    setSaving(true);
    try {
      await onSave({
        title: item.title.trim(),
        category: item.category,
        reference: item.reference.trim(),
        file: finalFile,
        fileName: item.fileName || item.title.trim(),
        date: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
        createdAt: Date.now()
      });
      setItem({ title: "", category: "Certificate", reference: "", fileData: "", fileName: "", driveUrl: "" });
      onClose();
    } catch (err) {
      alert("Upload failed: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 9999999, background: "rgba(0,0,0,0.55)", backdropFilter: "blur(5px)", display: "grid", placeItems: "center", padding: "20px" }}>
      <div style={{ background: "#fff", borderRadius: "18px", padding: "26px", width: "100%", maxWidth: "480px", position: "relative", boxShadow: "0 16px 36px rgba(0,0,0,0.18)", maxHeight: "90vh", overflowY: "auto" }}>
        <button onClick={onClose} style={{ position: "absolute", top: "14px", right: "14px", background: "none", border: "none", cursor: "pointer", color: "#666" }}><X size={18}/></button>
        <h3 style={{ margin: "0 0 16px", fontSize: "17px", fontWeight: "800", color: "#1a3321" }}>📥 Upload to Official Downloads</h3>

        <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginBottom: "18px" }}>
          <div>
            <label style={{ fontSize: "11.5px", fontWeight: "750", display: "block", marginBottom: "3px" }}>Document Title *</label>
            <input type="text" placeholder="e.g., IBAI Batch-04 Certificate / Spring Result Sheet" value={item.title} onChange={(e) => setItem({ ...item, title: e.target.value })} style={{ width: "100%", padding: "8px 10px", borderRadius: "8px", border: "1px solid #ccc", boxSizing: "border-box", fontSize: "13px" }} />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
            <div>
              <label style={{ fontSize: "11.5px", fontWeight: "750", display: "block", marginBottom: "3px" }}>Category *</label>
              <select value={item.category} onChange={(e) => setItem({ ...item, category: e.target.value })} style={{ width: "100%", padding: "8px 10px", borderRadius: "8px", border: "1px solid #ccc", boxSizing: "border-box", fontSize: "13px" }}>
                <option>Certificate</option>
                <option>Result Sheet</option>
                <option>Notice</option>
                <option>Form / Circular</option>
                <option>Syllabus / Materials</option>
                <option>Other</option>
              </select>
            </div>
            <div>
              <label style={{ fontSize: "11.5px", fontWeight: "750", display: "block", marginBottom: "3px" }}>Batch / Ref No. (Optional)</label>
              <input type="text" placeholder="e.g., Batch-04 / Memo-12" value={item.reference} onChange={(e) => setItem({ ...item, reference: e.target.value })} style={{ width: "100%", padding: "8px 10px", borderRadius: "8px", border: "1px solid #ccc", boxSizing: "border-box", fontSize: "13px" }} />
            </div>
          </div>

          <div style={{ padding: "12px", background: "#f0f7ff", border: "1.5px dashed #2563eb", borderRadius: "10px", textAlign: "center" }}>
            <label style={{ fontSize: "12px", fontWeight: "bold", color: "#1e40af", display: "block", marginBottom: "4px" }}>
              📁 Browse PDF, Certificate, Result Sheet (Max 750 KB)
            </label>
            <input
              type="file"
              accept=".pdf,.doc,.docx,.xls,.xlsx,.csv,.png,.jpg,.jpeg,.zip"
              onChange={(e) => {
                const file = e.target.files[0];
                if (file) {
                  if (file.size > 750 * 1024) {
                    alert("File size exceeds 750 KB! For larger files, please upload to Google Drive and paste the link below.");
                    e.target.value = "";
                    return;
                  }
                  const reader = new FileReader();
                  reader.onloadend = () => {
                    setItem({ ...item, fileData: reader.result, fileName: file.name });
                  };
                  reader.readAsDataURL(file);
                }
              }}
              style={{ fontSize: "12px" }}
            />
            {item.fileName && <small style={{ display: "block", color: "#166534", marginTop: "4px" }}>Selected: {item.fileName}</small>}
          </div>

          <div style={{ textAlign: "center", fontSize: "11px", color: "#888" }}>— OR —</div>

          <div>
            <label style={{ fontSize: "11.5px", fontWeight: "750", display: "block", marginBottom: "3px" }}>Google Drive / Web Download Link (For Large Files)</label>
            <input type="url" placeholder="https://drive.google.com/..." value={item.driveUrl} onChange={(e) => setItem({ ...item, driveUrl: e.target.value })} style={{ width: "100%", padding: "8px 10px", borderRadius: "8px", border: "1px solid #ccc", boxSizing: "border-box", fontSize: "13px" }} />
          </div>
        </div>

        <button onClick={handleSubmit} disabled={saving} style={{ width: "100%", padding: "10px", borderRadius: "8px", background: "#2563eb", color: "#fff", border: "none", fontWeight: "750", fontSize: "13px", cursor: "pointer" }}>
          {saving ? "Publishing..." : "Publish to Downloads Center ✓"}
        </button>
      </div>
    </div>
  );
}

// 7. Tools & Products Upload Modal (Websites, Products, Bioinformatics Tools, Software)
export function ToolUploadModal({ isOpen, onClose, onSave }) {
  const [tool, setTool] = useState({
    title: "",
    category: "Web Tool",
    badge: "",
    url: "",
    description: "",
    image: ""
  });
  const [saving, setSaving] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async () => {
    if (!tool.title.trim()) return alert("Please enter a tool or product title!");
    if (!tool.url.trim()) return alert("Please enter a valid website or product link!");

    setSaving(true);
    try {
      await onSave({
        title: tool.title.trim(),
        category: tool.category,
        badge: tool.badge.trim(),
        url: tool.url.trim(),
        description: tool.description.trim(),
        image: tool.image.trim(),
        date: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
        createdAt: Date.now()
      });
      setTool({ title: "", category: "Web Tool", badge: "", url: "", description: "", image: "" });
      onClose();
    } catch (err) {
      alert("Upload failed: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 9999999, background: "rgba(0,0,0,0.55)", backdropFilter: "blur(5px)", display: "grid", placeItems: "center", padding: "20px" }}>
      <div style={{ background: "#fff", borderRadius: "18px", padding: "26px", width: "100%", maxWidth: "480px", position: "relative", boxShadow: "0 16px 36px rgba(0,0,0,0.18)", maxHeight: "90vh", overflowY: "auto" }}>
        <button onClick={onClose} style={{ position: "absolute", top: "14px", right: "14px", background: "none", border: "none", cursor: "pointer", color: "#666" }}><X size={18}/></button>
        <h3 style={{ margin: "0 0 16px", fontSize: "17px", fontWeight: "800", color: "#1a3321" }}>🛠️ Add New Tool / Product</h3>

        <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginBottom: "18px" }}>
          <div>
            <label style={{ fontSize: "11.5px", fontWeight: "750", display: "block", marginBottom: "3px" }}>Tool / Product Title *</label>
            <input type="text" placeholder="e.g., Genome Sequence Analyzer / Lab Web App" value={tool.title} onChange={(e) => setTool({ ...tool, title: e.target.value })} style={{ width: "100%", padding: "8px 10px", borderRadius: "8px", border: "1px solid #ccc", boxSizing: "border-box", fontSize: "13px" }} />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
            <div>
              <label style={{ fontSize: "11.5px", fontWeight: "750", display: "block", marginBottom: "3px" }}>Category *</label>
              <select value={tool.category} onChange={(e) => setTool({ ...tool, category: e.target.value })} style={{ width: "100%", padding: "8px 10px", borderRadius: "8px", border: "1px solid #ccc", boxSizing: "border-box", fontSize: "13px" }}>
                <option>Web Tool</option>
                <option>Bioinformatics Tool</option>
                <option>Product</option>
                <option>Software / Script</option>
                <option>Database</option>
                <option>Other</option>
              </select>
            </div>
            <div>
              <label style={{ fontSize: "11.5px", fontWeight: "750", display: "block", marginBottom: "3px" }}>Tag / Badge (Optional)</label>
              <input type="text" placeholder="e.g., FREE / NEW / v1.0" value={tool.badge} onChange={(e) => setTool({ ...tool, badge: e.target.value })} style={{ width: "100%", padding: "8px 10px", borderRadius: "8px", border: "1px solid #ccc", boxSizing: "border-box", fontSize: "13px" }} />
            </div>
          </div>

          <div>
            <label style={{ fontSize: "11.5px", fontWeight: "750", display: "block", marginBottom: "3px" }}>Website / Product URL *</label>
            <input type="url" placeholder="https://example.com" value={tool.url} onChange={(e) => setTool({ ...tool, url: e.target.value })} style={{ width: "100%", padding: "8px 10px", borderRadius: "8px", border: "1px solid #ccc", boxSizing: "border-box", fontSize: "13px" }} />
          </div>

          <div>
            <label style={{ fontSize: "11.5px", fontWeight: "750", display: "block", marginBottom: "3px" }}>Short Description</label>
            <textarea rows="3" placeholder="Briefly describe what this tool or product does..." value={tool.description} onChange={(e) => setTool({ ...tool, description: e.target.value })} style={{ width: "100%", padding: "8px 10px", borderRadius: "8px", border: "1px solid #ccc", boxSizing: "border-box", fontSize: "13px" }} />
          </div>

          <div style={{ padding: "12px", background: "#f0fdf4", border: "1.5px dashed #16a34a", borderRadius: "10px", textAlign: "center" }}>
            <label style={{ fontSize: "12px", fontWeight: "bold", color: "#166534", display: "block", marginBottom: "4px" }}>
              📷 Upload Cover Image / Logo (Optional, Max 500 KB)
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files[0];
                if (file) {
                  if (file.size > 500 * 1024) {
                    alert("Image size exceeds 500 KB! Please choose a smaller image or paste an image URL below.");
                    e.target.value = "";
                    return;
                  }
                  const reader = new FileReader();
                  reader.onloadend = () => {
                    setTool({ ...tool, image: reader.result });
                  };
                  reader.readAsDataURL(file);
                }
              }}
              style={{ fontSize: "12px" }}
            />
          </div>
        </div>

        <button onClick={handleSubmit} disabled={saving} style={{ width: "100%", padding: "10px", borderRadius: "8px", background: "#166534", color: "#fff", border: "none", fontWeight: "750", fontSize: "13px", cursor: "pointer" }}>
          {saving ? "Publishing..." : "Publish to Tools Page ✓"}
        </button>
      </div>
    </div>
  );
}

export default function AdminPanel() { return null; }
