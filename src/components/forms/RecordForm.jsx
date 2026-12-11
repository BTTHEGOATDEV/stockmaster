import { useEffect, useState } from 'react';
import Button from '../common/Button.jsx';

const inputClass = 'mt-1.5 w-full border border-ink-700 bg-ink-950 px-3 py-2.5 text-xs text-paper outline-none placeholder:text-muted focus:border-lime-400 focus:ring-2 focus:ring-lime-400/20';

function FormField({ field, value, onChange }) {
  const id = `record-${field.key}`;
  const fieldClass = field.wide ? 'sm:col-span-2' : '';
  if (field.type === 'checkboxes') {
    return <fieldset className={fieldClass}><legend className="text-[10px] font-semibold uppercase tracking-wide text-muted">{field.label}</legend><div className="mt-2 grid gap-2 sm:grid-cols-2">{field.options.map((option) => { const key = option.value ?? option; const label = option.label ?? option; const checked = (value ?? []).includes(key); return <label key={key} className="flex items-center gap-2 border border-ink-800 bg-ink-950 px-3 py-2 text-[10px] text-paper-2"><input type="checkbox" checked={checked} onChange={(event) => onChange(field.key, event.target.checked ? [...(value ?? []), key] : value.filter((item) => item !== key))} className="accent-lime-400" />{label}</label>; })}</div></fieldset>;
  }
  return (
    <div className={fieldClass}>
      <label htmlFor={id} className="block text-[10px] font-semibold uppercase tracking-[0.09em] text-muted">{field.label}{field.required && <span className="ml-1 text-red-300">*</span>}</label>
      {field.type === 'textarea' ? (
        <textarea id={id} value={value ?? ''} onChange={(event) => onChange(field.key, event.target.value)} required={field.required} maxLength={field.maxLength ?? 3000} rows={field.rows ?? 3} placeholder={field.placeholder} className={`${inputClass} resize-y`} />
      ) : field.type === 'select' ? (
        <select id={id} value={value ?? ''} onChange={(event) => onChange(field.key, event.target.value)} required={field.required} className={inputClass}>
          {field.placeholder && <option value="">{field.placeholder}</option>}
          {(field.options ?? []).map((option) => <option key={option.value ?? option} value={option.value ?? option}>{option.label ?? option}</option>)}
        </select>
      ) : (
        <input id={id} type={field.type ?? 'text'} value={value ?? ''} onChange={(event) => onChange(field.key, event.target.value)} required={field.required} min={field.min} max={field.max} step={field.step ?? (field.type === 'number' ? '1' : undefined)} maxLength={field.maxLength} placeholder={field.placeholder} className={inputClass} />
      )}
      {field.hint && <p className="mt-1 text-[9px] leading-4 text-muted">{field.hint}</p>}
    </div>
  );
}

export default function RecordForm({ fields, initialValues, onSubmit, onCancel, submitLabel = 'Save record', onError, children }) {
  const [values, setValues] = useState(initialValues);
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState('');
  useEffect(() => {
    setValues(initialValues);
    setFormError('');
  }, [initialValues]);
  const change = (key, value) => {
    setValues((current) => ({ ...current, [key]: value }));
    setFormError('');
  };
  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    try {
      const result = await onSubmit(values);
      if (result && !result.ok) {
        setFormError(result.error);
        if (onError) onError(result.error);
      } else {
        setFormError('');
      }
    } finally {
      setBusy(false);
    }
  };
  return (
    <form onSubmit={submit} className="space-y-4">
      {formError && <p role="alert" className="border border-red-300/25 bg-red-300/10 px-3 py-2.5 text-xs text-red-200">{formError}</p>}
      <div className="grid gap-4 sm:grid-cols-2">
        {fields.map((field) => <FormField key={field.key} field={field} value={values[field.key]} onChange={change} />)}
        {children}
      </div>
      <div className="flex flex-col-reverse gap-2 border-t border-ink-800 pt-4 sm:flex-row sm:justify-end">
        {onCancel && <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>}
        <Button type="submit" disabled={busy}>{busy ? 'Saving…' : submitLabel}</Button>
      </div>
    </form>
  );
}
