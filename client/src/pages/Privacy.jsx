export default function Privacy() {
  return (
    <div className="panel" style={{ marginTop: '2rem' }}>
      <h1>Privacy notice</h1>
      <p>
        StudyHub stores only the data needed for accounts, courses, groups, tasks, meetings and notes.
        Passwords are stored as salted hashes. You can edit your profile or delete your account at any time
        from Settings.
      </p>
      <p>
        Email notifications can be switched off per type. We do not sell personal data. This student project
        aims to follow the GDPR principles of data minimisation and user control.
      </p>
    </div>
  );
}
