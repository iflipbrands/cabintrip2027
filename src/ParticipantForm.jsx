import React, { useMemo, useState } from 'react';

const EMPTY_STATUS = { loading: false, success: '', error: '' };
const LONG_TEXT = new Set(['notes', 'comments', 'allergies', 'dietary_restrictions', 'favorite_foods', 'food_dislikes', 'additional_notes', 'ingredient_needs', 'equipment_needs']);

function inputType(type) {
  if (type === 'email') return 'email';
  if (type === 'phone_number') return 'tel';
  if (type === 'number') return 'number';
  if (type === 'date') return 'date';
  return 'text';
}

function Field({ field, value, onChange, disabled }) {
  const id = `field-${field.name}`;
  const describedBy = field.required ? `${id}-required` : undefined;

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
  const initial = useMemo(() => Object.fromEntries(fields.map((field) => [field.name, field.type === 'checkbox' ? false : field.type === 'multi_select' ? [] : ''])), [fields]);
  const [values, setValues] = useState(initial);
  const [website, setWebsite] = useState('');
  const [status, setStatus] = useState(EMPTY_STATUS);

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
    {fields.map((field) => <Field key={field.name} field={field} value={values[field.name]} onChange={update} disabled={status.loading} />)}
    <div className="hp-field" aria-hidden="true">
      <label htmlFor={`${kind}-website`}>Website</label>
      <input id={`${kind}-website`} name="website" type="text" tabIndex={-1} autoComplete="off" value={website} onChange={(event) => setWebsite(event.target.value)} />
    </div>
    <button className="button button--dark" type="submit" disabled={status.loading}>{status.loading ? 'Saving…' : 'Submit'}</button>
    <div className="form-status" role="status" aria-live="polite">
      {status.success && <p className="form-success">{status.success}</p>}
      {status.error && <p className="form-error">{status.error}</p>}
    </div>
  </form>;
}
