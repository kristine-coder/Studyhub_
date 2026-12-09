function sendEmail({ to, subject, text }) {
  // Console stub until SMTP is configured
  if (!process.env.SMTP_URL) {
    console.log(`[email stub] to=${to} subject=${subject}\n${text}`);
    return Promise.resolve({ stubbed: true });
  }
  console.log(`[email] SMTP configured but not implemented; would send to ${to}: ${subject}`);
  return Promise.resolve({ stubbed: true });
}

module.exports = { sendEmail };
