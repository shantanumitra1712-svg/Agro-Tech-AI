import { useEffect, useState } from "react";
import { Activity, ImagePlus, LoaderCircle, ShieldAlert, UploadCloud } from "lucide-react";
import Notice from "../components/Notice.jsx";
import PageHeader from "../components/PageHeader.jsx";
import { api } from "../lib/api.js";

export default function DiseasePage() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!file) {
      setPreview("");
      return undefined;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  async function checkAvailability() {
    setLoading(true);
    setMessage("");
    try {
      await api("/disease", { method: "POST", body: JSON.stringify({ filename: file?.name }) });
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <PageHeader eyebrow="CROP HEALTH" title="A closer look at crop health." description="The photo preview works locally, but image diagnosis is not available until a model service is connected." />
      <div className="disease-layout">
        <section className="card upload-card">
          <div className="card-heading"><div><p className="eyebrow">IMAGE CHECK</p><h2>Add a leaf photo</h2></div><span className="soft-icon"><Activity size={20} /></span></div>
          <label className={`upload-zone${preview ? " upload-zone-filled" : ""}`} htmlFor="crop-photo">
            {preview ? <img src={preview} alt="Local preview of the selected crop leaf photo" /> : <><span className="upload-icon"><UploadCloud size={25} /></span><strong>Choose a crop photo</strong><small>Image stays in your browser in this demo.</small></>}
          </label>
          <input id="crop-photo" className="sr-only" type="file" accept="image/*" onChange={(event) => { setFile(event.target.files?.[0] || null); setMessage(""); }} />
          {file && <p className="selected-file"><ImagePlus size={16} /> {file.name}</p>}
          <button className="button button-primary button-full" type="button" disabled={!file || loading} onClick={checkAvailability}>
            {loading ? <LoaderCircle className="spin" size={18} /> : <Activity size={18} />} Check detection service
          </button>
          {message && <Notice kind="error">{message}</Notice>}
          <p className="input-hint">This button checks whether a detector is configured. The photo itself is not sent to the backend.</p>
        </section>
        <aside className="card disease-availability">
          <span className="disease-icon"><ShieldAlert size={23} /></span><p className="eyebrow">INTEGRATION STATUS</p><h2>No detection model connected</h2>
          <p>This prototype does not have trained MobileNetV2 weights or an inference service. It will not classify your photo or invent a disease result.</p>
          <div className="integration-check"><span className="integration-dot unavailable" /> Disease model <strong>Not configured</strong></div>
          <div className="integration-check"><span className="integration-dot unavailable" /> FastAPI inference <strong>Not configured</strong></div>
          <p className="next-step">When you connect a verified model, results should be treated as a screening aid and confirmed by a local agricultural expert.</p>
        </aside>
      </div>
    </>
  );
}
