export default function Help() {
  return (
    <div className="panel" style={{ marginTop: '2rem' }}>
      <h1>Getting started</h1>
      <p>StudyHub keeps courses, deadlines and group work in one place.</p>
      <ol>
        <li>Create an account and log in.</li>
        <li>Add your courses and deadlines.</li>
        <li>Create a study group and invite teammates with the invite token.</li>
        <li>Add tasks, enter availability, schedule meetings, and keep shared notes.</li>
      </ol>
      <h2>Groups and tasks</h2>
      <p>
        Open a group to create tasks with a title, optional description, due date and person responsible.
        Past due dates need confirmation before saving.
      </p>
      <h2>Meetings</h2>
      <p>
        Enter your free times under Availability. In a group, StudyHub suggests times when everyone (or most
        members) are free.
      </p>
    </div>
  );
}
