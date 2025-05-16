import { useState } from "react";
import { Link } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import NotificationModal from "@/components/shared/NotificationModal";

export default function Header() {
  const { user, logout } = useAuth();
  const [isNotificationModalOpen, setIsNotificationModalOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  const toggleNotificationModal = () => {
    setIsNotificationModalOpen(prev => !prev);
  };

  const toggleUserMenu = () => {
    setIsUserMenuOpen(prev => !prev);
  };

  const handleLogout = () => {
    logout();
    setIsUserMenuOpen(false);
  };

  // Function to get user initials
  const getUserInitials = () => {
    if (!user?.name) return "U";
    const names = user.name.split(" ");
    if (names.length >= 2) {
      return `${names[0].charAt(0)}${names[1].charAt(0)}`;
    }
    return names[0].charAt(0);
  };

  return (
    <header className="bg-white border-b border-neutral-200 shadow-sm">
      <div className="container mx-auto px-4 py-3 flex justify-between items-center">
        <div className="flex items-center">
          <Link href="/dashboard">
            <a className="text-primary-dark font-heading font-bold text-xl mr-2">
              WhatsApp<span className="text-primary">Cloud</span>
            </a>
          </Link>
        </div>
        <div className="flex items-center gap-4">
          <button 
            onClick={toggleNotificationModal}
            className="text-neutral-600 hover:text-neutral-800 relative"
          >
            <i className="far fa-bell text-lg"></i>
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-4 w-4 flex items-center justify-center">
              3
            </span>
          </button>
          
          <div className="relative">
            <button 
              onClick={toggleUserMenu}
              className="flex items-center gap-2"
            >
              <div className="h-8 w-8 rounded-full bg-primary-dark text-white flex items-center justify-center">
                <span className="text-sm font-medium">{getUserInitials()}</span>
              </div>
              <span className="text-sm font-medium text-neutral-700 hidden md:inline-block">
                {user?.name || "User"}
              </span>
              <i className="fas fa-chevron-down text-xs text-neutral-500"></i>
            </button>
            
            {isUserMenuOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-10 border border-neutral-200">
                <Link href="/settings/profile">
                  <a className="block px-4 py-2 text-sm text-neutral-700 hover:bg-neutral-100">
                    Profile Settings
                  </a>
                </Link>
                <Link href="/settings/api">
                  <a className="block px-4 py-2 text-sm text-neutral-700 hover:bg-neutral-100">
                    API Configuration
                  </a>
                </Link>
                <div className="border-t border-neutral-200 my-1"></div>
                <button
                  onClick={handleLogout}
                  className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-neutral-100"
                >
                  Sign Out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
      
      {/* Notification Modal */}
      <NotificationModal 
        isOpen={isNotificationModalOpen} 
        onClose={() => setIsNotificationModalOpen(false)} 
      />
    </header>
  );
}
