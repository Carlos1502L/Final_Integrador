import { useState } from 'react';

export function useForm(initialValues) {
  const [form, setForm] = useState(initialValues);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const reset = (values) => {
    setForm(values || initialValues);
    setError('');
  };

  const submit = async (handler) => {
    setError('');
    setSaving(true);
    try {
      await handler(form);
    } catch (err) {
      setError(err.response?.data?.message || 'Ocurrio un error');
      throw err;
    } finally {
      setSaving(false);
    }
  };

  return { form, setForm, handleChange, error, setError, saving, setSaving, reset, submit };
}
