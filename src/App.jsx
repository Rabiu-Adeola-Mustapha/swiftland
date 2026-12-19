import { useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import { biodata, fields } from './data/biodata.js';
import Photo from './components/Photo.jsx';

const fresh = () => ({ screen: 'form', data: {}, draft: {}, photo: null, shot: null, errors: {}, saved: false });

function AppBar({ onLogout = null }) {
  return <div className="app-top"><span className="logo">Biodata</span>{onLogout && <button className="btn small" onClick={onLogout}>Log out</button>}</div>;
}
AppBar.propTypes = { onLogout: PropTypes.func };

function Stepper({ step }) {
  return <div className="steps" aria-label={`Step ${step} of 3`}>{['1 Details', '2 Photo', '3 Review'].map((label, i) => <span key={label} className={i < step ? 'on' : ''}>{label}</span>)}</div>;
}
Stepper.propTypes = { step: PropTypes.number.isRequired };

function InfoRows({ data }) {
  return <dl className="info-list">{fields.map(({ key, label }) => <div key={key}><dt>{label}</dt><dd>{data[key] || 'Not entered'}</dd></div>)}</dl>;
}
InfoRows.propTypes = { data: PropTypes.object.isRequired };

function Field({ definition, value, error, onChange, prefix }) {
  const { key, label, type } = definition;
  const id = `${prefix}${key}`;
  const common = { id, name: key, value: value || '', onChange, 'aria-invalid': Boolean(error), 'aria-describedby': error ? `${id}-error` : undefined };
  let control;
  if (type === 'select') control = <select {...common}><option value="">Select</option><option>Female</option><option>Male</option></select>;
  else if (type === 'textarea') control = <textarea {...common} maxLength="250" />;
  else control = <input {...common} type={type} maxLength={key === 'first' || key === 'last' ? 50 : 100} />;
  return <label className={`${key === 'address' ? 'wide ' : ''}${error ? 'invalid' : ''}`} htmlFor={id}>{label}{control}{error && <span className="err" id={`${id}-error`}>{error}</span>}</label>;
}
Field.propTypes = { definition: PropTypes.object.isRequired, value: PropTypes.string, error: PropTypes.string, onChange: PropTypes.func.isRequired, prefix: PropTypes.string.isRequired };

function FieldsForm({ data, errors, onChange, prefix }) {
  return <div className="grid">{fields.map((definition) => <Field key={definition.key} definition={definition} value={data[definition.key]} error={errors[definition.key]} onChange={onChange} prefix={prefix} />)}</div>;
}
FieldsForm.propTypes = { data: PropTypes.object.isRequired, errors: PropTypes.object.isRequired, onChange: PropTypes.func.isRequired, prefix: PropTypes.string.isRequired };

function LivePrototype({ state, setState }) {
  const streamRef = useRef(null);
  const videoRef = useRef(null);
  const fileRef = useRef(null);
  const patchState = (patch) => setState((old) => ({ ...old, ...patch }));
  const stopCamera = () => { streamRef.current?.getTracks().forEach((track) => track.stop()); streamRef.current = null; };
  useEffect(() => () => stopCamera(), []);
  useEffect(() => { if (state.screen !== 'camera') stopCamera(); }, [state.screen]);
  useEffect(() => { if (videoRef.current && streamRef.current) videoRef.current.srcObject = streamRef.current; }, [state.screen]);
  const show = (screen, patch = {}) => patchState({ screen, notice: '', toast: '', ...patch });
  const updateField = (key, value) => patchState({ draft: { ...state.draft, [key]: value } });
  const readDraft = () => {
    const form = document.getElementById('live-details');
    return Object.fromEntries(fields.map(({ key }) => [key, form?.elements[key]?.value.trim() || '']));
  };
  const validate = (data) => {
    const errors = {};
    fields.forEach(({ key, label }) => { if (!data[key]) errors[key] = `Enter your ${label.toLowerCase()}`; });
    if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) errors.email = 'Enter a valid email address';
    if (data.phone && !/^\+?\d{7,15}$/.test(data.phone.replace(/[\s-]/g, ''))) errors.phone = 'Enter 7 to 15 digits';
    if (data.dob && new Date(data.dob) > new Date()) errors.dob = 'Date of birth cannot be in the future';
    return errors;
  };
  const allowCamera = async () => {
    if (state.screen === 'edit') patchState({ draft: readDraft(), from: 'edit' });
    else if (state.screen === 'review') patchState({ from: 'review' });
    else if (state.screen === 'permission' && !state.from) patchState({ from: 'form' });
    stopCamera();
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error('Camera unavailable');
      streamRef.current = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
      show('camera');
    } catch { show('blocked'); }
  };
  const submitDetails = (event) => {
    event.preventDefault(); const data = readDraft(); const errors = validate(data); patchState({ errors, draft: data });
    if (state.screen !== 'edit' && !Object.keys(errors).length) patchState({ data });
    if (state.screen === 'edit') { if (!Object.keys(errors).length) persist(data, state.photo, 'Changes saved.'); }
    else if (!Object.keys(errors).length) { show(state.photo ? 'review' : 'permission', { data, from: 'form' }); }
  };
  const handleUpload = (event) => {
    const file = event.target.files?.[0]; if (!file) return;
    if (!/^image\/(jpeg|png)$/.test(file.type) || file.size > 2 * 1024 * 1024) return patchState({ uploadError: 'Choose a JPEG or PNG up to 2 MB.' });
    const reader = new FileReader(); reader.onload = () => show('preview', { shot: reader.result, uploadError: '' }); reader.readAsDataURL(file);
  };
  const persist = (data, photo, message) => {
    try {
      localStorage.setItem('biodata-profile', JSON.stringify({ data, photo }));
      show('profile', { saved: true, data, draft: data, photo, toast: message, from: null, storageError: '' });
    } catch {
      patchState({ storageError: 'Could not save to this browser. Check available storage and try again.' });
    }
  };
  const actions = {
    back: () => show(state.screen === 'permission' ? 'form' : state.from || 'permission'),
    sample: () => show('form', { draft: { ...biodata }, data: { ...biodata }, errors: {} }),
    useSample: () => show('preview', { shot: 'sample' }),
    usePhoto: () => show(state.from === 'edit' ? 'edit' : 'review', { photo: state.shot, draft: state.draft }),
    retake: () => { patchState({ from: state.screen === 'edit' ? 'edit' : state.screen === 'review' ? 'review' : 'permission' }); allowCamera(); },
    shoot: () => {
      const video = videoRef.current;
      if (!video?.videoWidth) return;
      const side = Math.min(video.videoWidth, video.videoHeight); const canvas = document.createElement('canvas'); canvas.width = canvas.height = 480;
      const context = canvas.getContext('2d'); context.translate(480, 0); context.scale(-1, 1); context.drawImage(video, (video.videoWidth - side) / 2, (video.videoHeight - side) / 2, side, side, 0, 0, 480, 480);
      show('preview', { shot: canvas.toDataURL('image/jpeg', 0.85) });
    },
    save: () => persist(state.data, state.photo, 'Biodata saved.'),
    edit: () => show('edit', { draft: { ...state.data }, errors: {}, backup: state.photo }),
    cancel: () => show('profile', { photo: state.backup || state.photo, draft: state.data, errors: {} }),
    logout: () => { stopCamera(); patchState({ previous: state.screen, confirmLogout: true }); },
    stay: () => patchState({ confirmLogout: false }),
    confirmLogout: () => { const keep = state.saved ? { saved: true, data: state.data, photo: state.photo } : {}; setState({ ...fresh(), ...keep, notice: 'You have logged out.' }); },
  };
  const go = (key) => actions[key]?.();
  const appBar = <AppBar />;
  const renderStep = <Stepper step={state.screen === 'form' ? 1 : state.screen === 'review' ? 3 : 2} />;
  let content;
  if (state.screen === 'form' || state.screen === 'edit') content = <>{appBar}<form id="live-details" className="pad" onSubmit={submitDetails} noValidate>{state.screen === 'form' && <>{renderStep}<h3>Your biodata</h3><p className="sub">All fields are required.</p>{Object.keys(state.errors).length > 0 && <div className="alert" role="alert">Fix the highlighted fields to continue.</div>}</>} {state.screen === 'edit' && <><h3>Edit profile</h3><div className="photo-row"><div className="avatar"><Photo source={state.photo} empty={!state.photo} /></div><button type="button" className="btn small" onClick={() => { patchState({ from: 'edit' }); allowCamera(); }}>Retake photo</button></div></>}<FieldsForm data={state.draft} errors={state.errors} onChange={(e) => updateField(e.target.name, e.target.value)} prefix="live-" />{state.screen === 'form' ? <><button className="btn primary">Continue to photo</button><button type="button" className="btn link" onClick={() => go('sample')}>Fill sample data</button></> : <div className="row"><button type="button" className="btn" onClick={() => go('cancel')}>Cancel</button><button className="btn primary">Save changes</button></div>}</form></>;
  else if (state.screen === 'permission') content = <>{appBar}<div className="pad">{renderStep}<h3>Take your profile photo</h3><div className="cam"><p>Camera is off</p></div><div className="alert info">Your browser will ask for permission. The camera is used only to take this photo.</div><button className="btn primary" onClick={allowCamera}>Allow camera access</button><button className="btn link" onClick={() => go('back')}>Back</button></div></>;
  else if (state.screen === 'blocked') content = <>{appBar}<div className="pad">{renderStep}<h3>Camera is unavailable</h3><div className="alert" role="alert">Access was blocked or no camera was found. Allow the camera in your browser&apos;s site settings, then try again.</div><button className="btn primary" onClick={allowCamera}>Try again</button><label htmlFor="live-upload">Or upload a photo<input ref={fileRef} id="live-upload" type="file" accept="image/jpeg,image/png" onChange={handleUpload} /></label>{state.uploadError && <span className="err">{state.uploadError}</span>}<button className="btn" onClick={() => go('useSample')}>Use placeholder photo</button><button className="btn link" onClick={() => go('back')}>Back</button></div></>;
  else if (state.screen === 'camera') content = <>{appBar}<div className="pad">{renderStep}<h3>Centre your face</h3><div className="cam"><video ref={videoRef} autoPlay playsInline muted /><div className="guide" /></div><p className="sub center">Face the light and keep your head inside the outline.</p><button className="shutter" onClick={() => go('shoot')} aria-label="Capture photo" /><button className="btn link" onClick={() => go('back')}>Cancel</button></div></>;
  else if (state.screen === 'preview') content = <>{appBar}<div className="pad">{renderStep}<h3>Check your photo</h3><div className="cam"><Photo source={state.shot} /></div><div className="row"><button className="btn" onClick={allowCamera}>Retake</button><button className="btn primary" onClick={() => go('usePhoto')}>Use this photo</button></div></div></>;
  else if (state.screen === 'review') content = <>{appBar}<div className="pad">{renderStep}<h3>Review and save</h3><div className="photo-row"><div className="avatar"><Photo source={state.photo} /></div><button className="btn small" onClick={() => { patchState({ from: 'review' }); allowCamera(); }}>Change photo</button></div><InfoRows data={state.data} /><div className="row"><button className="btn" onClick={() => show('form')}>Edit details</button><button className="btn primary" onClick={() => go('save')}>Save biodata</button></div></div></>;
  else content = <>{appBar}<div className="pad">{state.toast && <div className="alert ok" role="status">{state.toast}</div>}<h3>My profile</h3><div className="profile"><div className="avatar"><Photo source={state.photo} /></div><InfoRows data={state.data} /></div><button className="btn primary" onClick={() => go('edit')}>Edit profile</button></div>{state.confirmLogout && <div className="scrim"><div className="modal" role="dialog" aria-modal="true" aria-labelledby="logout-title"><h3 id="logout-title">Log out?</h3><span>Unsaved changes will be lost.</span><div className="row"><button className="btn" onClick={() => go('stay')}>Stay signed in</button><button className="btn primary" onClick={() => go('confirmLogout')}>Log out</button></div></div></div>}</>;
  return <main className="app-shell"><div className="app-intro"><span className="logo">Biodata</span><h1>Your profile, all in one place.</h1><p>Create and update your biodata on this device.</p><p className="storage-note">Your saved details and photo are stored in this browser on this device.</p></div><section className="app-panel" aria-label="Biodata profile">{state.storageError && <div className="alert" role="alert">{state.storageError}</div>}{content}</section></main>;
}
LivePrototype.propTypes = { state: PropTypes.object.isRequired, setState: PropTypes.func.isRequired };

export default function App() {
  const [state, setState] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('biodata-profile') || 'null');
      return saved?.data && saved?.photo ? { ...fresh(), ...saved, draft: saved.data, screen: 'profile', saved: true } : fresh();
    } catch { return fresh(); }
  });
  return <LivePrototype state={state} setState={setState} />;
}
