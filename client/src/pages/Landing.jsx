import { Link } from 'react-router-dom';
import { useAuth } from '../auth';

export default function Landing() {
  const { user } = useAuth();
  return (
    <section className="hero">
      <div className="hero-copy">
        <h1>StudyHub</h1>
        <p>
          Courses, deadlines, and group work in one place — so your team spends less time
          coordinating and more time learning.
        </p>
        <div className="cta-row">
          {user ? (
            <Link className="btn" to="/app">
              Open dashboard
            </Link>
          ) : (
            <>
              <Link className="btn" to="/register">
                Get started
              </Link>
              <Link className="btn secondary" to="/login">
                Log in
              </Link>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
