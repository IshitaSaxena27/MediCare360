import React from "react";
import { useEffect, useState } from "react";
import {
    Activity, HeartPulse, LayoutDashboard, UserRound,
    Pill, Apple, Moon, Droplets, Database, FileChartColumn,
    Search, Plus, RefreshCw, ChevronRight, Menu,
    CircleCheck, AlertCircle, Sparkles, Clock3, ChevronDown, LogOut, Droplet, Info
} from "lucide-react";

import {
    getProfile, saveProfile, getReadings, addReading,
    getMedications, addMedication, getDatasets,
    getDatasetPreview, getDatasetAnalytics, searchFoods, register, login, setSession, clearSession,
    getWaterIntake, saveWaterIntake, getNutritionRecommendations
} from "./services/api";

import {
    ResponsiveContainer, LineChart, Line,
    CartesianGrid, XAxis, YAxis, Tooltip, BarChart, Bar
} from "recharts";

import "./App.css";

const navigation = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "My Profile", icon: UserRound },
    { name: "Health Tracking", icon: Activity },
    { name: "Medications", icon: Pill },
    { name: "Nutrition", icon: Apple },
    { name: "Sleep & Lifestyle", icon: Moon },
        { name: "Reports", icon: FileChartColumn }
];

function localDateKey() {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,"0")}-${String(now.getDate()).padStart(2,"0")}`;
}

function MainApp({ account, onLogout }) {
    const [page, setPage] = useState("Dashboard");
    const [profile, setProfile] = useState(null);
    const [readings, setReadings] = useState([]);
    const [medications, setMedications] = useState([]);
    const [water, setWater] = useState({ day: localDateKey(), glasses: 0, target_glasses: 8 });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [profileMenuOpen, setProfileMenuOpen] = useState(false);

    async function refresh() {
        try {
            setError("");
            const [p, r, m, w] = await Promise.all([
                getProfile(), getReadings(), getMedications(), getWaterIntake(localDateKey())
            ]);
            setProfile(p); setReadings(r); setMedications(m); setWater(w);
        } catch (e) { setError(e.message); }
        finally { setLoading(false); }
    }

    async function updateWater(nextGlasses, nextTarget = water.target_glasses) {
        try {
            const saved = await saveWaterIntake({
                day: localDateKey(),
                glasses: Math.max(0, Math.min(40, nextGlasses)),
                target_glasses: Math.max(1, Math.min(20, nextTarget))
            });
            setWater(saved);
        } catch (e) { setError(e.message); }
    }

    useEffect(() => { refresh(); }, []);
    const latestWeight = readings.find(r => r.reading_type.toLowerCase() === "weight");

    return (
        <div className="app-shell">
            <aside className="sidebar">
                <div className="brand"><div className="brand-logo"><HeartPulse size={27}/></div><div><h2>MediCare<span>360</span></h2><p>HEALTH MANAGEMENT</p></div></div>
                <div className="side-label">WORKSPACE</div>
                <nav className="navigation">
                    {navigation.map(item => {
                        const Icon = item.icon;
                        return <button key={item.name} className={page===item.name?"nav-link active":"nav-link"} onClick={()=>setPage(item.name)}>
                            <Icon size={19}/><span>{item.name}</span>{page===item.name&&<ChevronRight size={15}/>}
                        </button>;
                    })}
                </nav>
                <div className="sidebar-footer"><div className="support-card"><Sparkles size={20}/><strong>Your health matters.</strong><p>Build healthier routines with organised health records.</p></div><div className="version">MEDICARE360 · VERSION 2.1</div></div>
            </aside>
            <main className="main-area">
                <header className="topbar">
                    <div><p className="crumb">Workspace / {page}</p><h1>{page}</h1></div>
                    <div className="topbar-actions">
                        <button className="refresh-button" onClick={refresh} title="Refresh records"><RefreshCw size={17}/></button>
                        <div className="profile-menu-wrap">
                            <button className="profile-trigger" onClick={()=>setProfileMenuOpen(v=>!v)} aria-expanded={profileMenuOpen}>
                                <span className="user-avatar">{(profile?.name||account?.name||"U").charAt(0).toUpperCase()}</span>
                                <span className="profile-trigger-copy"><strong>{profile?.name||account?.name||"My account"}</strong><small>{account?.email||"Personal account"}</small></span>
                                <ChevronDown size={16}/>
                            </button>
                            {profileMenuOpen&&<div className="profile-dropdown">
                                <button onClick={()=>{setPage("My Profile");setProfileMenuOpen(false);}}><UserRound size={16}/> Go to your profile</button>
                                <button className="logout-option" onClick={onLogout}><LogOut size={16}/> Logout</button>
                            </div>}
                        </div>
                    </div>
                </header>
                {error&&<div className="error-message"><AlertCircle size={18}/>{error}</div>}
                {loading?<div className="loading-screen"><HeartPulse size={35}/><p>Loading your health workspace...</p></div>:<div className="page-content">
                    {page==="Dashboard"&&<Dashboard profile={profile} readings={readings} medications={medications} latestWeight={latestWeight} water={water} onWaterChange={updateWater} onNavigate={setPage}/>}
                    {page==="My Profile"&&<ProfilePage profile={profile} onSaved={refresh}/>}
                    {page==="Health Tracking"&&<HealthPage readings={readings} profile={profile} onSaved={refresh}/>}
                    {page==="Medications"&&<MedicationPage medications={medications} onSaved={refresh}/>}
                    {page==="Nutrition"&&<NutritionPage profile={profile}/>}
                    {page==="Sleep & Lifestyle"&&<SleepPage readings={readings} age={profile?.age} onSaved={refresh}/>}
                    {page==="Reports"&&<ReportsPage profile={profile} readings={readings} medications={medications}/>}
                </div>}
                <footer className="app-footer">MediCare360 © 2026 · Personal Healthcare Management System</footer>
            </main>
        </div>
    );
}

function Dashboard({ profile, readings, medications, latestWeight, water, onWaterChange, onNavigate }) {
    const chartData = [...readings].filter(r=>r.reading_type.toLowerCase()==="weight").slice(0,10).reverse().map((r,i)=>({day:`Entry ${i+1}`,weight:r.value}));
    return <>
        <section className="hero"><div><span className="hero-tag">YOUR PERSONAL HEALTHSPACE</span><h2>Hello, {profile?.name||"there"}! <span>✦</span></h2><p>Stay informed, organised and connected with your health journey.</p><button onClick={()=>onNavigate("My Profile")}>View health profile <ChevronRight size={16}/></button></div><div className="hero-art"><HeartPulse size={83} strokeWidth={1.2}/><div className="hero-orbit"></div></div></section>
        <div className="section-heading"><div><h3>Your health at a glance</h3><p>A quick overview of your saved information</p></div><span className="live-label"><i/> Personal workspace</span></div>
        <div className="stats-grid">
            <Stat icon={<Pill/>} label="Medications" value={medications.length} note="Saved medicines" color="violet"/>
            <Stat icon={<Activity/>} label="Health records" value={readings.length} note="Personal measurements" color="blue"/>
            <Stat icon={<HeartPulse/>} label="Latest weight" value={latestWeight?`${latestWeight.value} kg`:"--"} note="Latest recorded entry" color="rose"/>
            <Stat icon={<Moon/>} label="Sleep logs" value={readings.filter(r=>r.reading_type==="sleep_hours").length} note="Personal sleep entries" color="green"/>
        </div>
        <div className="dashboard-grid">
            <section className="panel"><PanelTitle title="Weight history" subtitle="Your saved weight measurements"/>
                {chartData.length>1?<div className="chart-box"><ResponsiveContainer width="100%" height={240}><LineChart data={chartData}><CartesianGrid strokeDasharray="3 3" vertical={false}/><XAxis dataKey="day" tick={{fontSize:11}}/><YAxis domain={["auto","auto"]} tick={{fontSize:11}}/><Tooltip/><Line type="monotone" dataKey="weight" stroke="#0b9c88" strokeWidth={3} dot={{r:4}}/></LineChart></ResponsiveContainer></div>:<Empty text="Add at least two weight readings to see your trend chart."/>}
                <button className="text-action" onClick={()=>onNavigate("Health Tracking")}>Open health tracking <ChevronRight size={15}/></button>
            </section>
            <WaterCard water={water} onChange={onWaterChange}/>
            <section className="panel"><PanelTitle title="Quick access" subtitle="Your healthcare modules"/>
                <QuickLink icon={<UserRound/>} title="Personal profile" desc="Manage health information" onClick={()=>onNavigate("My Profile")}/>
                <QuickLink icon={<Pill/>} title="Medication manager" desc="View prescribed schedules" onClick={()=>onNavigate("Medications")}/>
                <QuickLink icon={<Apple/>} title="Nutrition explorer" desc="Get food ideas from your profile" onClick={()=>onNavigate("Nutrition")}/>
                <QuickLink icon={<Moon/>} title="Sleep & lifestyle" desc="Track your sleep routine" onClick={()=>onNavigate("Sleep & Lifestyle")}/>
            </section>
        </div>
    </>;
}

function WaterCard({ water, onChange }) {
    const glasses=water?.glasses||0, target=water?.target_glasses||8;
    const progress=Math.min(100,Math.round(glasses/target*100));
    return <section className="panel water-card">
        <PanelTitle title="Daily water tracker" subtitle="One glass is counted as approximately 250 ml"/>
        <div className="water-total"><Droplet size={28}/><strong>{glasses}</strong><span>/ {target} glasses</span></div>
        <div className="water-progress"><span style={{width:`${progress}%`}}/></div>
        <p className="water-caption">{glasses>=target?"Your chosen daily goal is complete.":`${target-glasses} glasses left to reach your chosen goal.`}</p>
        <div className="water-actions"><button className="secondary-button" onClick={()=>onChange(glasses-1,target)} disabled={glasses===0}>−</button><button className="primary-button" onClick={()=>onChange(glasses+1,target)}><Droplet size={15}/> Add a glass</button></div>
        <label className="target-select">Daily goal<select value={target} onChange={e=>onChange(glasses,Number(e.target.value))}>{[6,7,8,9,10,11,12].map(n=><option key={n} value={n}>{n} glasses</option>)}</select></label>
        <p className="disclaimer">This is a personal tracking goal, not a medical hydration prescription. Your needs may differ.</p>
    </section>;
}

function Stat({ icon, label, value, note, color }) {
    return (
        <div className="stat-card">
            <div className={`stat-icon ${color}`}>{icon}</div>
            <p>{label}</p>
            <h2>{value}</h2>
            <small>{note}</small>
        </div>
    );
}

function PanelTitle({ title, subtitle }) {
    return (
        <div className="panel-title">
            <div>
                <h3>{title}</h3>
                <p>{subtitle}</p>
            </div>
        </div>
    );
}

function Empty({ text }) {
    return <div className="empty-state">{text}</div>;
}

function QuickLink({ icon, title, desc, onClick }) {
    return (
        <button className="quick-link" onClick={onClick}>
            <span className="quick-icon">{icon}</span>
            <span className="quick-copy">
                <strong>{title}</strong>
                <small>{desc}</small>
            </span>
            <ChevronRight size={17}/>
        </button>
    );
}

function ProfilePage({ profile, onSaved }) {
    const [form, setForm] = useState({
        name: profile?.name || "",
        age: profile?.age ?? "",
        height: profile?.height ?? "",
        weight: profile?.weight ?? "",
        gender: profile?.gender || "",
        conditions: profile?.conditions || "",
        allergies: profile?.allergies || ""
    });

    const update = (key, value) =>
        setForm(old => ({ ...old, [key]: value }));

    const bmi = Number(form.height) > 0 && Number(form.weight) > 0
        ? (Number(form.weight) / ((Number(form.height) / 100) ** 2)).toFixed(1)
        : "--";
    const bmiNumber = bmi === "--" ? null : Number(bmi);
    const bmiLabel = bmiNumber === null ? "Add height and weight to calculate BMI"
        : Number(form.age) < 18 ? "BMI interpretation for people under 18 is age-specific"
        : bmiNumber < 18.5 ? "Below the commonly used adult reference range"
        : bmiNumber < 25 ? "Within the commonly used adult reference range"
        : bmiNumber < 30 ? "Above the commonly used adult reference range"
        : "Higher adult BMI range";

    async function submit(e) {
        e.preventDefault();

        try {
            await saveProfile({
                ...form,
                age: form.age === "" ? null : Number(form.age),
                height: form.height === "" ? null : Number(form.height),
                weight: form.weight === "" ? null : Number(form.weight)
            });

            alert("Profile saved successfully.");
            onSaved();
        } catch (error) {
            alert(error.message);
        }
    }

    return (
        <section className="panel form-panel">
            <PanelTitle title="Personal health profile" subtitle="Maintain your personal health information"/>
            <div className="bmi-card">
                <div>
                    <span>ESTIMATED BODY MASS INDEX</span>
                    <h2>{bmi}</h2>
                    <p>{bmiLabel}</p>
                </div>
                <HeartPulse size={38}/>
            </div>
            <form className="form-grid" onSubmit={submit}>
                <Field label="Full name">
                    <input required value={form.name} onChange={e => update("name", e.target.value)}/>
                </Field>
                <Field label="Age">
                    <input type="number" min="1" max="120" value={form.age} onChange={e => update("age", e.target.value)}/>
                </Field>
                <Field label="Gender (optional)">
                    <select value={form.gender} onChange={e => update("gender", e.target.value)}>
                        <option value="">Prefer not to say</option>
                        <option>Female</option>
                        <option>Male</option>
                        <option>Other</option>
                    </select>
                </Field>
                <Field label="Height (cm)">
                    <input type="number" min="1" value={form.height} onChange={e => update("height", e.target.value)}/>
                </Field>
                <Field label="Weight (kg)">
                    <input type="number" min="1" step="0.1" value={form.weight} onChange={e => update("weight", e.target.value)}/>
                </Field>
                <Field label="Medical conditions">
                    <input value={form.conditions} onChange={e => update("conditions", e.target.value)} placeholder="Optional"/>
                </Field>
                <Field label="Known allergies">
                    <input value={form.allergies} onChange={e => update("allergies", e.target.value)} placeholder="Optional"/>
                </Field>
                <button className="primary-button" type="submit">Save profile</button>
            </form>
            <p className="disclaimer">BMI is a screening calculation, not a diagnosis. This profile is for organisation and tracking, not a replacement for professional medical care.</p>
        </section>
    );
}

function Field({ label, children }) {
    return (
        <label className="field">
            <span>{label}</span>
            {children}
        </label>
    );
}

function readingInsight(reading, profile) {
    const type=(reading.reading_type||"").toLowerCase();
    const value=Number(reading.value);
    if(type==="blood pressure") {
        const dia=Number(reading.secondary_value);
        if(!Number.isFinite(dia)) return {label:"Needs diastolic value",detail:"Record both systolic and diastolic values (for example, 120 / 80 mmHg).",tone:"neutral"};
        if(value>=180||dia>=120) return {label:"Very high reading",detail:"Repeat after resting and seek urgent medical advice if it remains this high or you have symptoms.",tone:"high"};
        if(value>=140||dia>=90) return {label:"Above reference range",detail:"This is in a high blood-pressure range. Recheck correctly and discuss repeated readings with a clinician.",tone:"high"};
        if(value>=130||dia>=80) return {label:"Above ideal range",detail:"This falls in an elevated blood-pressure category. Track repeat readings and discuss them with a clinician.",tone:"moderate"};
        if(value>=120&&dia<80) return {label:"Elevated systolic value",detail:"Systolic value is above the commonly used normal threshold. Keep monitoring.",tone:"moderate"};
        return {label:"Within common adult reference",detail:"This single reading is within the commonly used adult reference category; trends matter.",tone:"good"};
    }
    if(type==="blood glucose") {
        const context=(reading.context||"").toLowerCase();
        if(context==="fasting") {
            if(value<70) return {label:"Below reference range",detail:"A fasting value below 70 mg/dL can be low. Follow your clinician's advice, especially if you use glucose-lowering medicine.",tone:"high"};
            if(value<100) return {label:"Within common fasting range",detail:"This is within the commonly used fasting reference range for adults.",tone:"good"};
            if(value<126) return {label:"Above fasting reference",detail:"This is above the usual fasting range. A single reading cannot diagnose a condition; discuss repeat tests with a clinician.",tone:"moderate"};
            return {label:"High fasting value",detail:"A fasting value in this range needs clinical confirmation and follow-up; one reading is not a diagnosis.",tone:"high"};
        }
        if(context==="2h_after_meal") {
            if(value<140) return {label:"Within common 2-hour reference",detail:"This is below the commonly used 2-hour post-meal reference threshold.",tone:"good"};
            if(value<200) return {label:"Above common 2-hour reference",detail:"Discuss this result and your testing plan with a healthcare professional.",tone:"moderate"};
            return {label:"High post-meal value",detail:"This result needs clinical review; a single reading is not a diagnosis.",tone:"high"};
        }
        return {label:"Context required",detail:"Random glucose varies with meals and timing. Record the context and discuss unexpected values with a clinician.",tone:"neutral"};
    }
    if(type==="heart rate") {
        if(value<60) return {label:"Below common adult resting range",detail:"A resting heart rate below 60 may be normal for some people, including trained athletes; consider symptoms and personal baseline.",tone:"moderate"};
        if(value<=100) return {label:"Within common adult resting range",detail:"The usual adult resting reference is about 60–100 bpm. Activity, stress and medicines can affect it.",tone:"good"};
        return {label:"Above common adult resting range",detail:"Recheck after resting. Repeated high readings or symptoms should be discussed with a clinician.",tone:"moderate"};
    }
    if(type==="spo2") {
        if(value>=95) return {label:"Within common reference",detail:"Many healthy adults at sea level are around 95–100%; personal baselines and altitude matter.",tone:"good"};
        return {label:"Below common reference",detail:"Recheck with a correctly placed device. Seek medical advice promptly if low readings persist or you feel unwell.",tone:"high"};
    }
    if(type==="temperature") {
        if(value>=36.1&&value<=37.2) return {label:"Within typical range",detail:"Body temperature varies by person, time of day and measurement method.",tone:"good"};
        if(value>37.2) return {label:"Above typical range",detail:"Recheck using the same method and consider symptoms; seek clinical advice if concerned.",tone:"moderate"};
        return {label:"Below typical range",detail:"Recheck and consider the measurement method and symptoms.",tone:"moderate"};
    }
    if(type==="weight") {
        const bmi=profile?.height&&profile?.height>0?value/((profile.height/100)**2):null;
        return {label:"Personal trend measurement",detail:bmi?`At your saved height, this corresponds to an estimated BMI of ${bmi.toFixed(1)}. BMI is a screening measure, not a diagnosis.`:"There is no single normal weight for everyone. Save your height in My Profile to calculate BMI.",tone:"neutral"};
    }
    return {label:"Saved reading",detail:"Compare repeated readings and discuss concerns with your healthcare professional.",tone:"neutral"};
}

function HealthPage({ readings, profile, onSaved }) {
    const [type,setType]=useState("Weight");
    const [value,setValue]=useState("");
    const [diastolic,setDiastolic]=useState("");
    const [context,setContext]=useState("fasting");
    const [notes,setNotes]=useState("");
    const [chartType,setChartType]=useState("Weight");
    const [selected,setSelected]=useState(null);

    const unitMap={"Weight":"kg","Blood Glucose":"mg/dL","Heart Rate":"bpm","SpO2":"%","Temperature":"°C","Blood Pressure":"mmHg"};
    const chartRows=[...readings].filter(r=>r.reading_type===chartType).slice().reverse().map((r,i)=>({
        date:new Date(r.created_at+"Z").toLocaleDateString(),
        primary:Number(r.value),
        secondary:r.secondary_value==null?null:Number(r.secondary_value),
        index:i+1
    }));

    async function submit(e) {
        e.preventDefault();
        if(type==="Blood Pressure"&&!diastolic) return alert("Please enter the diastolic value too.");
        try {
            const saved = await addReading({
                reading_type:type,
                value:Number(value),
                secondary_value:type==="Blood Pressure"?Number(diastolic):null,
                unit:unitMap[type],
                context:type==="Blood Glucose"?context:"",
                notes
            });
            setSelected(saved);
            setChartType(type);
            setValue("");setDiastolic("");setNotes("");
            await onSaved();
        } catch(error) { alert(error.message); }
    }

    const selectedInsight=selected?readingInsight(selected,profile):null;
    return <section className="panel">
        <PanelTitle title="Vital sign monitoring" subtitle="Save measurements and review your personal trends"/>
        <form className="form-grid" onSubmit={submit}>
            <Field label="Measurement"><select value={type} onChange={e=>setType(e.target.value)}>
                {["Weight","Blood Glucose","Heart Rate","SpO2","Temperature","Blood Pressure"].map(x=><option key={x}>{x}</option>)}
            </select></Field>
            <Field label={type==="Blood Pressure"?"Systolic value":`Value (${unitMap[type]})`}><input required type="number" min="0" step="any" value={value} onChange={e=>setValue(e.target.value)}/></Field>
            {type==="Blood Pressure"&&<Field label="Diastolic value (mmHg)"><input required type="number" min="0" step="any" value={diastolic} onChange={e=>setDiastolic(e.target.value)}/></Field>}
            {type==="Blood Glucose"&&<Field label="Reading context"><select value={context} onChange={e=>setContext(e.target.value)}><option value="fasting">Fasting</option><option value="2h_after_meal">2 hours after meal</option><option value="random">Random / other time</option></select></Field>}
            <Field label="Notes (optional)"><input value={notes} onChange={e=>setNotes(e.target.value)} placeholder="Optional context"/></Field>
            <button className="primary-button" type="submit"><Plus size={17}/> Save reading</button>
        </form>

        <div className="insight-note"><Info size={16}/><span>Reference ranges are general educational guides for adults, not a diagnosis. Age, pregnancy, activity, medicines and personal medical history can change interpretation.</span></div>

        <section className="chart-panel">
            <div className="chart-heading"><div><h3>Your reading trend</h3><p>Choose a measurement to view saved history</p></div>
                <select value={chartType} onChange={e=>setChartType(e.target.value)}>{["Weight","Blood Glucose","Heart Rate","SpO2","Temperature","Blood Pressure"].map(x=><option key={x}>{x}</option>)}</select>
            </div>
            {chartRows.length>1?<div className="chart-box"><ResponsiveContainer width="100%" height={230}><LineChart data={chartRows}><CartesianGrid strokeDasharray="3 3" vertical={false}/><XAxis dataKey="index" tick={{fontSize:10}}/><YAxis domain={["auto","auto"]} tick={{fontSize:10}}/><Tooltip labelFormatter={v=>`Entry ${v}`}/><Line type="monotone" dataKey="primary" name={chartType==="Blood Pressure"?"Systolic":"Value"} stroke="#0b9c88" strokeWidth={3} dot={{r:4}} activeDot={{r:6}}/>{chartType==="Blood Pressure"&&<Line type="monotone" dataKey="secondary" name="Diastolic" stroke="#7b83d8" strokeWidth={2} dot={{r:3}} connectNulls/>}</LineChart></ResponsiveContainer></div>:<Empty text={chartRows.length===1?"Add one more reading of this type to see a trend graph.":"Save readings to see your personal trend graph."}/>}
        </section>

        <div className="table-wrap"><table><thead><tr><th>Measurement</th><th>Value</th><th>Context</th><th>Recorded</th><th>Review</th></tr></thead>
            <tbody>{readings.map(r=><tr key={r.id} className="clickable-row" onClick={()=>setSelected(r)}>
                <td>{r.reading_type}</td><td>{r.reading_type==="Blood Pressure"?`${r.value}/${r.secondary_value??"—"} mmHg`:`${r.value} ${r.unit||""}`}</td>
                <td>{r.context==="fasting"?"Fasting":r.context==="2h_after_meal"?"2h after meal":r.context||"—"}</td>
                <td>{new Date(r.created_at+"Z").toLocaleString()}</td><td><button className="text-action compact-action" onClick={e=>{e.stopPropagation();setSelected(r);}}>View insight</button></td>
            </tr>)}</tbody></table>{!readings.length&&<Empty text="No personal readings saved yet."/>}</div>

        {selected&&<div className="reading-insight-card">
            <div className="insight-card-heading"><div><span>READING REVIEW</span><h3>{selected.reading_type==="Blood Pressure"?`${selected.value}/${selected.secondary_value} mmHg`:`${selected.value} ${selected.unit||""}`}</h3></div>
                <button className="text-action" onClick={()=>setSelected(null)}>Close</button></div>
            <span className={`reading-status ${selectedInsight.tone}`}>{selectedInsight.label}</span>
            <p>{selectedInsight.detail}</p>
            <small>{new Date(selected.created_at+"Z").toLocaleString()}</small>
        </div>}
    </section>;
}

function MedicationPage({ medications, onSaved }) {
    const [name, setName] = useState("");
    const [dosage, setDosage] = useState("");
    const [schedule, setSchedule] = useState("");

    async function submit(e) {
        e.preventDefault();
        try {
            await addMedication({ name, dosage, schedule });
            setName("");
            setDosage("");
            setSchedule("");
            onSaved();
        } catch (error) {
            alert(error.message);
        }
    }

    return (
        <section className="panel">
            <PanelTitle title="Medication manager" subtitle="Organise medication schedules provided by your healthcare professional"/>
            <form className="form-grid" onSubmit={submit}>
                <Field label="Medicine name"><input required value={name} onChange={e => setName(e.target.value)}/></Field>
                <Field label="Prescribed dosage"><input required value={dosage} onChange={e => setDosage(e.target.value)} placeholder="As prescribed"/></Field>
                <Field label="Schedule"><input required value={schedule} onChange={e => setSchedule(e.target.value)} placeholder="e.g. 8:00 AM"/></Field>
                <button className="primary-button"><Plus size={17}/> Add medicine</button>
            </form>
            <div className="medication-list">
                {medications.map(m => (
                    <div className="medication-item" key={m.id}>
                        <div className="med-icon"><Pill size={21}/></div>
                        <div><strong>{m.name}</strong><small>{m.dosage}</small></div>
                        <span><Clock3 size={14}/> {m.schedule}</span>
                    </div>
                ))}
                {!medications.length && <Empty text="No medications saved yet."/>}
            </div>
            <p className="disclaimer">Only enter medicines and schedules provided by a qualified healthcare professional. This module records schedules; it does not prescribe medicines or adjust doses.</p>
        </section>
    );
}

function NutritionPage({ profile }) {
    const [query,setQuery]=useState("");
    const [results,setResults]=useState([]);
    const [recommendations,setRecommendations]=useState(null);
    const [busy,setBusy]=useState(false);
    const [loadingRecommendations,setLoadingRecommendations]=useState(true);

    useEffect(()=>{
        getNutritionRecommendations().then(setRecommendations).catch(e=>console.error(e)).finally(()=>setLoadingRecommendations(false));
    },[]);

    async function search(e) {
        e.preventDefault();if(!query.trim())return;setBusy(true);
        try{setResults(await searchFoods(query));}catch(error){alert(error.message);}finally{setBusy(false);}
    }

    return <div className="nutrition-layout">
        <section className="panel">
            <PanelTitle title="Your nutrition insights" subtitle="Food ideas informed by your saved profile and the included food dataset"/>
            {loadingRecommendations?<div className="empty-state">Preparing your suggestions...</div>:recommendations?.needs_profile?
                <div className="info-banner"><Info size={20}/><div><strong>Complete your health profile first</strong><p>Add your age, height, weight and any relevant health conditions to receive more relevant food ideas.</p></div></div>:
                <>
                    <div className="nutrition-profile-strip">
                        <div><small>ESTIMATED BMI</small><strong>{recommendations?.bmi??"—"}</strong></div>
                        <div><small>PROFILE INDICATOR</small><strong>{recommendations?.bmi_category||"—"}</strong></div>
                        <div><small>RECORDED CONDITIONS</small><strong>{recommendations?.conditions?.length?recommendations.conditions.join(", "):"None listed"}</strong></div>
                    </div>
                    <div className="guidance-list">{(recommendations?.guidance||[]).map((g,i)=><div key={i}><span>{i+1}</span><p>{g}</p></div>)}</div>
                    <h3 className="subsection-title">Food ideas from your dataset</h3><p className="nutrition-focus">{recommendations?.recommendation_focus}</p>
                    <div className="recommended-food-grid">{(recommendations?.foods||[]).map((f,i)=><div className="recommended-food" key={`${f.food_name}-${i}`}>
                        <div className="food-symbol"><Apple size={19}/></div><div><strong>{f.food_name}</strong><small>{f.serving||f.family||"Dataset food"}</small><div className="food-details"><span>{f.calories??"—"} kcal</span><span>{f.protein_g??"—"} g protein</span></div></div>
                    </div>)}</div>
                    <p className="disclaimer">{recommendations?.disclaimer}</p>
                </>}
        </section>
        <section className="panel">
            <PanelTitle title="Explore foods" subtitle="Search dishes and ingredients when you want to check a specific item"/>
            <form className="search-bar" onSubmit={search}><Search size={19}/><input placeholder="Search a food or dish..." value={query} onChange={e=>setQuery(e.target.value)}/><button className="primary-button" disabled={busy}>{busy?"Searching...":"Search"}</button></form>
            <div className="food-results">{results.map((r,i)=><div className="food-result" key={`${r.dataset}-${i}`}><div className="food-symbol"><Apple size={20}/></div><div className="food-info"><strong>{r.food_name}</strong><small>Source: {r.dataset==="indian_food"?"Indian Food Dataset":"Nutrients Dataset"}</small><div className="food-details">{Object.entries(r.details).slice(0,7).map(([k,v])=><span key={k}>{k}: {String(v??"—")}</span>)}</div></div></div>)}{!results.length&&<Empty text="Search for a food to view the available nutrient information."/>}</div>
            <p className="disclaimer">Nutrition values depend on serving size and preparation. The dataset does not provide every nutrient (including sodium for all foods), so it cannot determine whether a food is suitable for a medical condition.</p>
        </section>
    </div>;
}

function DatasetPage({ datasets }) {
    const [selected, setSelected] = useState("");
    const [preview, setPreview] = useState(null);
    const [analytics, setAnalytics] = useState([]);
    const [busy, setBusy] = useState(false);

    async function openDataset(key) {
        setSelected(key);
        setBusy(true);
        setPreview(null);
        setAnalytics([]);

        try {
            const [p, a] = await Promise.all([
                getDatasetPreview(key),
                getDatasetAnalytics(key)
            ]);
            setPreview(p);
            setAnalytics(a);
        } catch (error) {
            alert(error.message);
        } finally {
            setBusy(false);
        }
    }

    return (
        <div className="dataset-page">
            <section className="panel">
                <PanelTitle title="Dataset library" subtitle="Explore your downloaded research datasets"/>
                <div className="dataset-grid">
                    {datasets.map(d => (
                        <button
                            key={d.key}
                            disabled={!d.available}
                            className={`dataset-card ${selected === d.key ? "selected" : ""}`}
                            onClick={() => openDataset(d.key)}
                        >
                            <div className="dataset-card-top">
                                <Database size={22}/>
                                <span className={d.available ? "available-badge" : "missing-badge"}>
                                    {d.available ? "Available" : "Missing"}
                                </span>
                            </div>
                            <strong>{d.name}</strong>
                            <p>{d.description}</p>
                            <div className="dataset-meta">
                                <span>{d.rows.toLocaleString()} rows</span>
                                <span>{d.columns} columns</span>
                            </div>
                        </button>
                    ))}
                </div>
            </section>

            {busy && <div className="empty-state">Loading dataset...</div>}

            {preview && (
                <>
                    <section className="panel">
                        <PanelTitle title={preview.name} subtitle={`${preview.total_rows.toLocaleString()} records · ${preview.columns.length} columns`}/>
                        <div className="table-wrap">
                            <table>
                                <thead><tr>{preview.columns.map(c => <th key={c}>{c}</th>)}</tr></thead>
                                <tbody>
                                    {preview.records.map((row,i) => (
                                        <tr key={i}>{preview.columns.map(c => <td key={c}>{String(row[c] ?? "—")}</td>)}</tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </section>
                    <section className="panel">
                        <PanelTitle title="Numeric data overview" subtitle="Descriptive statistics calculated from this CSV"/>
                        <div className="table-wrap">
                            <table>
                                <thead><tr><th>Column</th><th>Count</th><th>Average</th><th>Minimum</th><th>Maximum</th></tr></thead>
                                <tbody>
                                    {analytics.map(a => (
                                        <tr key={a.column}>
                                            <td>{a.column}</td><td>{a.count}</td>
                                            <td>{a.average}</td><td>{a.minimum}</td><td>{a.maximum}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </section>
                </>
            )}
        </div>
    );
}

function SleepPage({ readings, age, onSaved }) {
    const [hours,setHours]=useState("");
    const [busy,setBusy]=useState(false);
    const logs=readings.filter(r=>r.reading_type==="sleep_hours").slice(0,14).reverse();
    const avg=logs.length?(logs.reduce((a,r)=>a+r.value,0)/logs.length):null;
    const target=age==null?{min:7,max:9,label:"7–9 hours for most adults"}:age>=18?{min:7,max:9,label:"7–9 hours for most adults"}:age>=13?{min:8,max:10,label:"8–10 hours for teenagers"}:age>=6?{min:9,max:12,label:"9–12 hours for school-age children"}:age>=3?{min:10,max:13,label:"10–13 hours for preschool-age children"}:{min:11,max:14,label:"11–14 hours for toddlers"};
    let sleepMessage="Save a few records to compare your average with the general recommendation.";
    if(avg!==null) sleepMessage=avg<target.min?`Your average is ${(target.min-avg).toFixed(1)} hour(s) below the lower end of the general recommendation.`:avg>target.max?`Your average is ${(avg-target.max).toFixed(1)} hour(s) above the general recommendation.`:"Your average is within the general recommended duration range.";
    async function save(e){e.preventDefault();setBusy(true);try{await addReading({reading_type:"sleep_hours",value:Number(hours),unit:"hours",notes:"User-reported sleep duration"});setHours("");await onSaved();}catch(err){alert(err.message)}finally{setBusy(false)}}
    return <section className="panel">
        <PanelTitle title="My sleep tracker" subtitle="Record your sleep and review your recent routine"/>
        <div className="sleep-summary-grid">
            <div className="sleep-summary-card"><small>YOUR RECENT AVERAGE</small><strong>{avg===null?"—":`${avg.toFixed(1)} h`}</strong><span>{logs.length} recent record(s)</span></div>
            <div className="sleep-summary-card"><small>GENERAL RECOMMENDATION</small><strong>{target.min}–{target.max} h</strong><span>{target.label}</span></div>
        </div>
        <div className="info-banner"><Moon size={20}/><div><strong>{avg===null?"Start tracking your sleep":sleepMessage}</strong><p>Sleep needs vary by age and individual circumstances. This comparison is a general guide, not a diagnosis.</p></div></div>
        <form className="form-grid" onSubmit={save}><Field label="Hours slept last night"><input type="number" min="0" max="24" step="0.25" required value={hours} onChange={e=>setHours(e.target.value)} placeholder="e.g. 7.5"/></Field><button className="primary-button" disabled={busy}>{busy?"Saving...":"Save sleep record"}</button></form>
        <h3 className="subsection-title">Your sleep trend</h3>
        {logs.length>1?<div className="chart-box"><ResponsiveContainer width="100%" height={220}><LineChart data={logs.map((r,i)=>({entry:i+1,hours:r.value}))}><CartesianGrid strokeDasharray="3 3" vertical={false}/><XAxis dataKey="entry"/><YAxis domain={[0,"auto"]}/><Tooltip/><Line type="monotone" dataKey="hours" name="Hours slept" stroke="#7b83d8" strokeWidth={3} dot={{r:4}}/></LineChart></ResponsiveContainer></div>:<Empty text="Add at least two sleep records to see your trend graph."/>}
        <h3 className="subsection-title">Recent sleep records</h3>
        {logs.slice().reverse().map(r=><div className="medication-item" key={r.id}><div className="med-icon"><Moon size={20}/></div><div><strong>{r.value} hours</strong><small>{new Date(r.created_at+"Z").toLocaleString()}</small></div><span className={`reading-status ${r.value<target.min?"moderate":r.value>target.max?"neutral":"good"}`}>{r.value<target.min?"Below guide":r.value>target.max?"Above guide":"Within guide"}</span></div>)}
        {!logs.length&&<Empty text="No sleep records yet. Add your first entry above."/>}
    </section>;
}

function ReportsPage({ profile, readings, medications, datasets }) {
    function downloadReport() {
        const report = {
            generated_at: new Date().toISOString(),
            notice: "Personal records only. Not a medical diagnosis.",
            profile,
            readings,
            medications,
        };

        const blob = new Blob(
            [JSON.stringify(report, null, 2)],
            { type: "application/json" }
        );

        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "medicare360-report.json";
        a.click();
        URL.revokeObjectURL(url);
    }

    return (
        <section className="panel">
            <PanelTitle title="Health reports" subtitle="Export a summary of your saved personal records"/>
            <div className="report-summary">
                <div><strong>{readings.length}</strong><span>Personal readings</span></div>
                <div><strong>{medications.length}</strong><span>Medications</span></div>
            </div>
            <button className="primary-button" onClick={downloadReport}>
                <FileChartColumn size={17}/> Export report (JSON)
            </button>
            <p className="disclaimer">This initial export is JSON. PDF reports will be added in the reporting stage. Protect exported health information.</p>
        </section>
    );
}

function App() {
 const [account,setAccount]=useState(()=>{try{return JSON.parse(localStorage.getItem("mc_user"))}catch{return null}});
 const [mode,setMode]=useState("login"); const [name,setName]=useState(""); const [email,setEmail]=useState(""); const [password,setPassword]=useState(""); const [busy,setBusy]=useState(false); const [error,setError]=useState("");
 async function submit(e){e.preventDefault();setBusy(true);setError("");try{const result=mode==="register"?await register({name,email,password}):await login({email,password});setSession(result);setAccount(result.user);}catch(err){setError(err.message)}finally{setBusy(false)}}
 function logout(){clearSession();setAccount(null);setMode("login");}
 if(!account)return <div className="auth-screen"><div className="auth-card"><div className="auth-brand"><HeartPulse size={34}/><div><h1>MediCare<span>360</span></h1><p>YOUR PERSONAL HEALTH COMPANION</p></div></div><h2>{mode==="register"?"Create your account":"Welcome back"}</h2><p className="auth-sub">{mode==="register"?"Register to start your personal health journey.":"Log in to access your personal health dashboard."}</p>{error&&<div className="error-message">{error}</div>}<form onSubmit={submit}>{mode==="register"&&<label>Full name<input required minLength="2" value={name} onChange={e=>setName(e.target.value)} placeholder="Your name"/></label>}<label>Email address<input required type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"/></label><label>Password<input required minLength="8" type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="At least 8 characters"/></label><button className="primary-button" disabled={busy}>{busy?"Please wait...":mode==="register"?"Create account":"Login"}</button></form><p className="auth-switch">{mode==="register"?"Already registered?":"New to MediCare360?"} <button onClick={()=>{setMode(mode==="register"?"login":"register");setError("")}}>{mode==="register"?"Login":"Create an account"}</button></p><small className="auth-note">Your health information is private to your account. This app provides wellness tracking, not medical diagnosis.</small></div></div>;
 return <MainApp account={account} onLogout={logout}/>;
}

export default App;
