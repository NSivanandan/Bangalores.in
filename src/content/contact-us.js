(() => {
  const form = document.getElementById('bv-contact-form');
  if (!form) return;
  const errorBox = document.getElementById('cf-error');
  const fields = ['cf-name', 'cf-email', 'cf-message'].map(id => document.getElementById(id));
  const showError = msg => {
    errorBox.textContent = msg;
    errorBox.hidden = !msg;
  };
  fields.forEach(el => el.addEventListener('input', () => {
    el.removeAttribute('aria-invalid');
    if (!errorBox.hidden) showError('');
  }));
  form.addEventListener('submit', e => {
    e.preventDefault();
    const [name, email, message] = fields;
    const topic = document.getElementById('cf-topic').value;
    for (const el of fields) el.removeAttribute('aria-invalid');
    if (!name.value.trim()) { name.setAttribute('aria-invalid', 'true'); showError('Please enter your name.'); name.focus(); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
      email.setAttribute('aria-invalid', 'true'); showError('Please enter a valid email address.'); email.focus(); return;
    }
    if (message.value.trim().length < 10) {
      message.setAttribute('aria-invalid', 'true'); showError('Please write at least 10 characters in your message.'); message.focus(); return;
    }
    showError('');
    const subject = encodeURIComponent(`[Bangalore Vibe · ${topic}] Message from ${name.value.trim()}`);
    const body = encodeURIComponent(`${message.value.trim()}\n\n— ${name.value.trim()}\n${email.value.trim()}`);
    window.bvToast?.('Opening your email app…');
    window.location.href = `mailto:contact@bangalores.in?subject=${subject}&body=${body}`;
  });
})();
