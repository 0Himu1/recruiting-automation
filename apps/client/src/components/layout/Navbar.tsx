import { Link } from 'react-router-dom';

export const Navbar = () => {
  return (
    <nav className="bg-white border-b border-slate-200 shadow-sm">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="text-xl font-bold text-blue-600">RecruitingOS</Link>
        <div className="flex gap-4">
          {/* <Link to="/jobs" className="text-slate-600 hover:text-slate-900">Jobs</Link>
          <Link to="/candidates" className="text-slate-600 hover:text-slate-900">Candidates</Link> */}
        </div>
      </div>
    </nav>
  );
};
