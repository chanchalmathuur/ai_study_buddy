import { NavLink } from 'react-router-dom';

const nav = [
  { to: '/dashboard', label: 'Dashboard', icon: '📊' },
  { to: '/pdf-tools', label: 'PDF Tools', icon: '📄' },
  { to: '/flashcards', label: 'Flashcards', icon: '🎴' },
  { to: '/quizzes', label: 'Quizzes', icon: '📝' },
  { to: '/study-plan', label: 'Study Plan', icon: '📚' },
  { to: '/doubt-solver', label: 'Doubt Solver', icon: '💡' },
  { to: '/settings', label: 'Settings', icon: '⚙️' },
];

export default function Sidebar() {
  return (
    <aside className="w-64 bg-[#1e3a5f] min-h-screen flex flex-col text-white">
      {/* Profile Section */}
      <div className="p-6 border-b border-blue-700">
        <div className="flex flex-col items-center">
          <div className="w-16 h-16 rounded-full bg-blue-600 flex items-center justify-center mb-3 text-2xl font-bold">
            U
          </div>
          <h3 className="font-semibold text-lg">User Name</h3>
          <p className="text-blue-300 text-sm">user@example.com</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2">
        {nav.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) => 
              `flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                isActive 
                  ? 'bg-blue-500 text-white shadow-lg' 
                  : 'text-blue-100 hover:bg-blue-700 hover:text-white'
              }`
            }
          >
            <span className="text-xl">{item.icon}</span>
            <span className="font-medium">{item.label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Logout Section */}
      <div className="p-4 border-t border-blue-700">
        <button className="flex items-center gap-3 px-4 py-3 rounded-lg text-blue-100 hover:bg-blue-700 hover:text-white w-full transition-all">
          <span className="text-xl">🚪</span>
          <span className="font-medium">Logout</span>
        </button>
      </div>
    </aside>
  );
}


