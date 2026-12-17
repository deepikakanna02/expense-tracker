import { Link } from 'react-router-dom';
import AuthLayout from './AuthLayout';

export default function NotFound() {
  return (
    <AuthLayout title="Nothing" italic="here." blurb="That page does not exist, or it moved.">
      <div className="k-auth-card">
        <h2>Page not found</h2>
        <p className="k-sub">Head back to your overview.</p>
        <Link to="/app" className="k-btn k-btn-light k-press" style={{ width: '100%' }}>
          Go to Kosh
        </Link>
      </div>
    </AuthLayout>
  );
}
