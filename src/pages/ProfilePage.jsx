import { useEffect, useState } from "react";
import { BadgeCheck, LoaderCircle, Save, UserRound } from "lucide-react";
import Notice from "../components/Notice.jsx";
import PageHeader from "../components/PageHeader.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { firebaseConfigured, getFirestoreClient } from "../lib/firebase.js";

const blankProfile = { name: "", location: "", farmSize: "", mainCrops: "" };

function readLocalProfile() {
  try { return { ...blankProfile, ...JSON.parse(localStorage.getItem("agrotech-profile") || "{}") }; } catch { return blankProfile; }
}

export default function ProfilePage() {
  const { user, configured } = useAuth();
  const [profile, setProfile] = useState(readLocalProfile);
  const [loading, setLoading] = useState(Boolean(user && firebaseConfigured));
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    if (!user || !firebaseConfigured) {
      setProfile(readLocalProfile());
      setLoading(false);
      return undefined;
    }
    let active = true;
    setLoading(true);
    Promise.all([getFirestoreClient(), import("firebase/firestore")])
      .then(([db, firestore]) => firestore.getDoc(firestore.doc(db, "farmers", user.uid)))
      .then((snapshot) => {
        if (active && snapshot.exists()) setProfile({ ...blankProfile, ...snapshot.data() });
      })
      .catch((error) => { if (active) setNotice({ kind: "error", text: `Could not load your Firestore profile: ${error.message}` }); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [user]);

  async function save(event) {
    event.preventDefault();
    setSaving(true);
    setNotice(null);
    try {
      if (user && firebaseConfigured) {
        const [db, firestore] = await Promise.all([getFirestoreClient(), import("firebase/firestore")]);
        await firestore.setDoc(firestore.doc(db, "farmers", user.uid), {
          ...profile,
          updatedAt: firestore.serverTimestamp(),
        }, { merge: true });
        setNotice({ kind: "success", text: "Profile saved to your Firebase Firestore account." });
      } else {
        localStorage.setItem("agrotech-profile", JSON.stringify(profile));
        setNotice({ kind: "success", text: "Profile saved on this device only. It is not a signed-in account." });
      }
    } catch (error) {
      setNotice({ kind: "error", text: `Could not save your profile: ${error.message}` });
    } finally {
      setSaving(false);
    }
  }

  function update(event) {
    setProfile((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  return (
    <>
      <PageHeader eyebrow="FARMER PROFILE" title="Your farm, your profile." description="Add a few details to make your workspace feel like yours." />
      <div className="profile-layout">
        <section className="card profile-card">
          <div className="profile-card-title"><span className="profile-avatar"><UserRound size={24} /></span><div><h2>Farm details</h2><p>{user ? user.email : "Guest profile · saved on this device"}</p></div></div>
          {!configured && <Notice kind="info">Firebase is not configured. This profile is stored only in this browser and is not an authenticated account.</Notice>}
          {notice && <Notice kind={notice.kind}>{notice.text}</Notice>}
          {loading ? <div className="loading-panel"><LoaderCircle className="spin" size={20} /> Loading profile…</div> : (
            <form className="profile-form" onSubmit={save}>
              <label htmlFor="farmer-name">Your name</label><input id="farmer-name" name="name" value={profile.name} onChange={update} placeholder="e.g. Maya" autoComplete="name" />
              <label htmlFor="farm-location">Farm location</label><input id="farm-location" name="location" value={profile.location} onChange={update} placeholder="Village, district, region" />
              <div className="form-grid">
                <label htmlFor="farm-size">Farm size <span className="optional">optional</span><input id="farm-size" name="farmSize" value={profile.farmSize} onChange={update} placeholder="e.g. 2 acres" /></label>
                <label htmlFor="main-crops">Main crops <span className="optional">optional</span><input id="main-crops" name="mainCrops" value={profile.mainCrops} onChange={update} placeholder="e.g. rice, lentils" /></label>
              </div>
              <button className="button button-primary" type="submit" disabled={saving}>{saving ? <LoaderCircle className="spin" size={18} /> : <Save size={18} />} Save profile</button>
            </form>
          )}
        </section>
        <aside className="card account-status">
          <span className="account-status-icon"><BadgeCheck size={23} /></span><p className="eyebrow">ACCOUNT STATUS</p>
          <h2>{user ? "Firebase account connected" : "Exploring as a guest"}</h2>
          <p>{user ? "You are signed in with Firebase Authentication. Profile details are stored in Firestore." : "You can use the tools without signing in. Guest profile details remain in this browser."}</p>
          {!user && configured && <p className="account-link">Want to use an account? <a href="/login">Sign in</a></p>}
        </aside>
      </div>
    </>
  );
}
