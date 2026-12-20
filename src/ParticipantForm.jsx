import React, { useEffect, useMemo, useState } from 'react';

const EMPTY_STATUS = { loading: false, success: '', error: '' };
const LONG_TEXT = new Set(['notes', 'comments', 'allergies', 'dietary_restrictions', 'favorite_foods', 'food_dislikes', 'additional_notes', 'ingredient_needs', 'equipment_needs', 'proposed_dish']);

const MEAL_ICONS = {
  breakfast: <><path d="M5 9h11v5a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4V9Z" /><path d="M16 10h1.5a2.5 2.5 0 0 1 0 5H16" /><path d="M8 3v3M11 3v3M14 3v3" /></>,
  lunch: <><circle cx="12" cy="12" r="4" /><path d="M12 3v2M12 19v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M3 12h2M19 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>,
  dinner: <path d="M16.5 13.5A6.5 6.5 0 0 1 10 4.2 7 7 0 1 0 19.8 14a6.4 6.4 0 0 1-3.3-.5Z" />,
};

function inputType(type) {
  if (type === 'email') return 'email';
  if (type === 'phone_number') return 'tel';
  if (type === 'number') return 'number';
  if (type === 'date') return 'date';
  return 'text';
}

function mealKind(option) {
  const text = String(option).toLowerCase();
  if (text.includes('breakfast')) return 'breakfast';
  if (text.includes('lunch')) return 'lunch';
  if (text.includes('dinner')) return 'dinner';
  return '';
}

function MealIcon({ option }) {
  const kind = mealKind(option);
  if (!kind) return null;
  return <svg aria-hidden="true" className="meal-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{MEAL_ICONS[kind]}</svg>;
}

function Field({ field, value, onChange, disabled, participants, participantsState }) {
  const id = `field-${field.name}`;
  const describedBy = field.required ? `${id}-required` : undefined;

  if (field.source === 'directory') {
    const options = participants || [];
    return <div className="form-field">
      <label htmlFor={id}>{field.label}{field.required ? ' *' : ''}</label>
      <select id={id} name={field.name} value={value || ''} onChange={(event) => onChange(field.name, event.target.value)} disabled={disabled || participantsState !== 'ready' || options.length === 0} required={field.required}>
        <option value="">{participantsState === 'loading' ? 'Loading names…' : 'Choose your name'}</option>
        {options.map((option) => <option key={option} value={option}>{option}</option>)}
      </select>
      {participantsState === 'error' && <p className="form-error">The directory could not be loaded right now.</p>}
      {participantsState === 'ready' && options.length === 0 && <p className="form-help">Your name needs to be in the group directory before you can sign up.</p>}
    </div>;
  }

  if (field.type === 'checkbox') {
    return <label className="form-check" htmlFor={id}>
      <input id={id} name={field.name} type="checkbox" checked={Boolean(value)} onChange={(event) => onChange(field.name, event.target.checked)} disabled={disabled} required={field.required} />
      <span>{field.label}{field.required ? ' *' : ''}</span>
    </label>;
  }

  if (field.type === 'select') {
    return <div className="form-field">
      <label htmlFor={id}>{field.label}{field.required ? ' *' : ''}</label>
      <select id={id} name={field.name} value={value || ''} onChange={(event) => onChange(field.name, event.target.value)} disabled={disabled} required={field.required}>
        <option value="">Choose one</option>
        {(field.options || []).map((option) => <option key={option} value={option}>{option}</option>)}
      </select>
    </div>;
  }

  if (field.type === 'multi_select' && field.single) {
    const selected = Array.isArray(value) ? value[0] || '' : value || '';
    return <fieldset className="form-field form-multi">
      <legend>{field.label}{field.required ? ' *' : ''}</legend>
      <p className="form-help">Choose one meal. To cook another meal, sign up again.</p>
      {(field.options || []).map((option) => {
        const optionId = `${id}-${option.replace(/\s+/g, '-').toLowerCase()}`;
        return <label className="form-check" htmlFor={optionId} key={option}>
          <input
            id={optionId}
            type="radio"
            name={field.name}
            checked={selected === option}
            disabled={disabled}
            onChange={() => onChange(field.name, [option])}
          />
          <MealIcon option={option} />
          <span>{option}</span>
        </label>;
      })}
    </fieldset>;
  }

  if (field.type === 'multi_select') {
    const selected = Array.isArray(value) ? value : [];
    return <fieldset className="form-field form-multi">
      <legend>{field.label}{field.required ? ' *' : ''}</legend>
      {(field.options || []).map((option) => {
        const optionId = `${id}-${option.replace(/\s+/g, '-').toLowerCase()}`;
        return <label className="form-check" htmlFor={optionId} key={option}>
          <input
            id={optionId}
            type="checkbox"
            checked={selected.includes(option)}
            disabled={disabled}
            onChange={(event) => onChange(field.name, event.target.checked ? [...selected, option] : selected.filter((item) => item !== option))}
          />
          <span>{option}</span>
        </label>;
      })}
    </fieldset>;
  }

  if (field.type === 'rich_text' && LONG_TEXT.has(field.name)) {
    return <div className="form-field">
      <label htmlFor={id}>{field.label}{field.required ? ' *' : ''}</label>
      <textarea id={id} name={field.name} rows={4} value={value || ''} onChange={(event) => onChange(field.name, event.target.value)} disabled={disabled} required={field.required} aria-describedby={describedBy} />
    </div>;
  }

  return <div className="form-field">
    <label htmlFor={id}>{field.label}{field.required ? ' *' : ''}</label>
    <input
      id={id}
      name={field.name}
      type={inputType(field.type)}
      value={value || ''}
      min={field.type === 'number' ? 1 : undefined}
      max={field.type === 'number' ? 10 : undefined}
      onChange={(event) => onChange(field.name, event.target.value)}
      disabled={disabled}
      required={field.required}
      autoComplete={field.name === 'first_name' ? 'given-name' : field.name === 'last_name' ? 'family-name' : field.type === 'email' ? 'email' : field.type === 'phone_number' ? 'tel' : 'off'}
      aria-describedby={describedBy}
    />
  </div>;
}

export default function ParticipantForm({ kind, schema, notionHref }) {
  const fields = schema?.fields || [];
  const needsDirectory = fields.some((field) => field.source === 'directory');
  const initial = useMemo(() => Object.fromEntries(fields.map((field) => [field.name, field.type === 'checkbox' ? false : field.type === 'multi_select' ? [] : ''])), [fields]);
  const [values, setValues] = useState(initial);
  const [website, setWebsite] = useState('');
  const [status, setStatus] = useState(EMPTY_STATUS);
  const [participants, setParticipants] = useState([]);
  const [participantsState, setParticipantsState] = useState(needsDirectory ? 'loading' : 'ready');

  useEffect(() => {
    setValues(initial);
  }, [initial]);

  useEffect(() => {
    if (!needsDirectory) return undefined;
    let cancelled = false;
    setParticipantsState('loading');
    fetch('/api/notion/participants')
      .then((response) => response.json().then((body) => ({ ok: response.ok, body })))
      .then(({ ok, body }) => {
        if (cancelled) return;
        if (!ok) throw new Error(body.error || 'Unable to load the directory right now.');
        setParticipants(Array.isArray(body.participants) ? body.participants : []);
        setParticipantsState('ready');
      })
      .catch(() => {
        if (!cancelled) {
          setParticipants([]);
          setParticipantsState('error');
        }
      });
    return () => { cancelled = true; };
  }, [needsDirectory]);

  function update(name, value) {
    setValues((current) => ({ ...current, [name]: value }));
  }

  async function onSubmit(event) {
    event.preventDefault();
    const missing = fields.find((field) => {
      if (!field.required) return false;
      const value = values[field.name];
      if (field.type === 'checkbox') return value !== true;
      if (field.type === 'multi_select') return !Array.isArray(value) || value.length === 0;
      return value === '' || value === undefined;
    });
    if (missing) {
      setStatus({ loading: false, success: '', error: `Please complete ${missing.label}.` });
      return;
    }
    const badEmail = fields.find((field) => field.type === 'email' && values[field.name] && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values[field.name]));
    if (badEmail) {
      setStatus({ loading: false, success: '', error: 'Enter a valid email address.' });
      return;
    }

    setStatus({ loading: true, success: '', error: '' });
    try {
      const payloadFields = {};
      for (const field of fields) {
        const value = values[field.name];
        if (field.type === 'checkbox') payloadFields[field.name] = Boolean(value);
        else if (field.type === 'number' && value !== '') payloadFields[field.name] = Number(value);
        else if (field.type === 'multi_select') payloadFields[field.name] = value;
        else if (value !== '') payloadFields[field.name] = value;
      }
      if (!payloadFields.name) {
        payloadFields.name = [payloadFields.first_name, payloadFields.last_name].filter(Boolean).join(' ') || payloadFields.public_nickname || '';
      }

      const response = await fetch('/api/notion/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kind, fields: payloadFields, website }),
      });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(body.error || 'Unable to save the response right now.');
      setValues(initial);
      setWebsite('');
      setStatus({ loading: false, success: 'Thank you. Your response was saved.', error: '' });
    } catch (error) {
      setStatus({ loading: false, success: '', error: error.message || 'Unable to save the response right now.' });
    }
  }

  return <form className="participant-form" onSubmit={onSubmit} noValidate>
    <p className="form-help">Required fields are marked with an asterisk. You can also <a href={notionHref} target="_blank" rel="noreferrer">open the original Notion page</a>.</p>
    {fields.map((field) => <Field key={field.name} field={field} value={values[field.name]} onChange={update} disabled={status.loading} participants={participants} participantsState={participantsState} />)}
    <div className="hp-field" aria-hidden="true">
      <label htmlFor={`${kind}-website`}>Website</label>
      <input id={`${kind}-website`} name="website" type="text" tabIndex={-1} autoComplete="off" value={website} onChange={(event) => setWebsite(event.target.value)} />
    </div>
    <button className="button button--dark" type="submit" disabled={status.loading || (needsDirectory && (participantsState !== 'ready' || participants.length === 0))}>{status.loading ? 'Saving…' : 'Submit'}</button>
    <div className="form-status" role="status" aria-live="polite">
      {status.success && <p className="form-success">{status.success}</p>}
      {status.error && <p className="form-error">{status.error}</p>}
    </div>
  </form>;
}
