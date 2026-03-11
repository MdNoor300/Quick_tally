import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext';

const BottomNavigation = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: '🏠' },
    { name: 'Start', path: '/daily-input', icon: '🌅' },
    { name: 'Transact', path: '/transaction', icon: '💸' },
    { name: 'Reports', path: '/reports', icon: '📊' }
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t border-gray-200 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] pb-safe z-50">
      <div className="flex justify-around items-center h-16 max-w-md mx-auto px-2">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.name}
              to={item.path}
              className={`flex flex-col items-center justify-center w-full h-full text-[11px] font-medium transition-colors duration-200 ${
                isActive ? 'text-indigo-600' : 'text-gray-400 hover:text-gray-800'
              }`}
            >
              <span className={`text-2xl mb-1 ${isActive ? 'scale-110 drop-shadow-sm' : ''} transition-transform`}>
                {item.icon}
              </span>
              {item.name}
            </Link>
          );
        })}
        <button
          onClick={async () => {
            await logout();
            navigate('/');
          }}
          className="flex flex-col items-center justify-center w-full h-full text-[11px] font-medium text-gray-400 hover:text-rose-500 transition-colors duration-200"
        >
          <span className="text-2xl mb-1 transition-transform">
            🚪
          </span>
          Logout
        </button>
      </div>
    </div>
  );
};

export default BottomNavigation;
