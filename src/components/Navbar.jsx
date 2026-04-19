import { useState, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { ScanLine, Home, Upload, Clock, Menu, X, ChevronRight } from 'lucide-react';

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  // Close mobile menu on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  // Determine which flow is active for visual cues
  const isMedicalRoute = location.pathname.startsWith('/medical');
  const isStudentRoute = location.pathname.startsWith('/student');

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <NavLink to="/" className="navbar-brand">
          <span className="brand-icon">
            <ScanLine size={18} />
          </span>
          <span>ImgScanner</span>
          {(isStudentRoute || isMedicalRoute) && (
            <span className="navbar-breadcrumb">
              <ChevronRight size={14} />
              <span className={`navbar-breadcrumb-label ${isMedicalRoute ? 'medical' : ''}`}>
                {isMedicalRoute ? 'Medical' : 'Student'}
              </span>
            </span>
          )}
        </NavLink>

        <button
          className="navbar-mobile-toggle"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle navigation"
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>

        <ul className={`navbar-links ${mobileOpen ? 'open' : ''}`}>
          <li>
            <NavLink to="/" end>
              <Home size={16} />
              Home
            </NavLink>
          </li>
          <li>
            <NavLink to="/student/upload">
              <Upload size={16} />
              Student
            </NavLink>
          </li>
          <li>
            <NavLink to="/medical/upload">
              <Upload size={16} />
              Medical
            </NavLink>
          </li>
          <li>
            <NavLink to="/history">
              <Clock size={16} />
              History
            </NavLink>
          </li>
        </ul>
      </div>
    </nav>
  );
}
