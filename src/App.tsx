import { useState, useEffect } from 'react';
import { ChatInterface } from './components/ChatInterface';
import { LoginScreen } from './components/LoginScreen';
import { DashboardView } from './components/DashboardView';
import { ReservationsView } from './components/ReservationsView';
import { SettingsView } from './components/SettingsView';
import { mockAuthService } from './services/mockAuthService';
import { Home, MessageSquare, Calendar, Settings } from 'lucide-react';

export type User = {
  id: string;
  name: string;
  email: string;
};

export type ViewType = 'dashboard' | 'chat' | 'reservations' | 'settings';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [currentView, setCurrentView] = useState<ViewType>('dashboard');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for existing session
    const savedUser = mockAuthService.getCurrentUser();
    if (savedUser) {
      setUser(savedUser);
    }
    setIsLoading(false);
  }, []);

  const handleLogin = (email: string, password: string) => {
    const authenticatedUser = mockAuthService.login(email, password);
    if (authenticatedUser) {
      setUser(authenticatedUser);
    }
  };

  const handleLogout = () => {
    mockAuthService.logout();
    setUser(null);
    setCurrentView('dashboard');
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-indigo-50 to-purple-50">
        <div className="animate-pulse">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  return (
    <div className="flex flex-col h-screen bg-gradient-to-br from-indigo-50 to-purple-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-4 py-3 shadow-sm">
        <div className="flex items-center justify-between max-w-md mx-auto">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center">
              <span className="text-white">A</span>
            </div>
            <div>
              <div>Aura</div>
              <div className="text-xs text-gray-500">Welcome, {user.name}</div>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="text-sm text-gray-600 hover:text-gray-900"
          >
            Logout
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-hidden">
        <div className="h-full max-w-md mx-auto">
          {currentView === 'dashboard' && (
            <DashboardView user={user} onNavigate={setCurrentView} />
          )}
          {currentView === 'chat' && <ChatInterface user={user} />}
          {currentView === 'reservations' && <ReservationsView user={user} />}
          {currentView === 'settings' && <SettingsView user={user} />}
        </div>
      </main>

      {/* Bottom Navigation */}
      <nav className="bg-white border-t border-gray-200 px-4 py-2 shadow-lg">
        <div className="flex justify-around max-w-md mx-auto">
          <button
            onClick={() => setCurrentView('dashboard')}
            className={`flex flex-col items-center gap-1 px-4 py-2 rounded-lg transition-colors ${
              currentView === 'dashboard'
                ? 'text-indigo-600 bg-indigo-50'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Home className="w-5 h-5" />
            <span className="text-xs">Home</span>
          </button>
          <button
            onClick={() => setCurrentView('chat')}
            className={`flex flex-col items-center gap-1 px-4 py-2 rounded-lg transition-colors ${
              currentView === 'chat'
                ? 'text-indigo-600 bg-indigo-50'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <MessageSquare className="w-5 h-5" />
            <span className="text-xs">Chat</span>
          </button>
          <button
            onClick={() => setCurrentView('reservations')}
            className={`flex flex-col items-center gap-1 px-4 py-2 rounded-lg transition-colors ${
              currentView === 'reservations'
                ? 'text-indigo-600 bg-indigo-50'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Calendar className="w-5 h-5" />
            <span className="text-xs">Bookings</span>
          </button>
          <button
            onClick={() => setCurrentView('settings')}
            className={`flex flex-col items-center gap-1 px-4 py-2 rounded-lg transition-colors ${
              currentView === 'settings'
                ? 'text-indigo-600 bg-indigo-50'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Settings className="w-5 h-5" />
            <span className="text-xs">Settings</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
