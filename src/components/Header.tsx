
import React, { useState } from 'react';
import { Bell, MapPin } from 'lucide-react';
import { useUser } from '@/contexts/UserContext';
import { useNavigate } from 'react-router-dom';
import NotificationSystem, { Notification } from '@/components/NotificationSystem';

const Header = () => {
  const { user, role, isDemo } = useUser();
  const navigate = useNavigate();
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([
    {
      id: '1',
      title: 'Welcome to SnappyEats!',
      message: 'Enjoy quick and delicious meals at your fingertips',
      type: 'system',
      timestamp: Date.now() - 3600000,
      read: false
    },
    {
      id: '2',
      title: '20% Off Today!',
      message: 'Get 20% off your first order from any restaurant',
      type: 'promotion',
      timestamp: Date.now() - 7200000,
      read: false
    }
  ]);

  // Get user name from metadata or fall back to email
  const userName = user?.user_metadata?.name || user?.email?.split('@')[0] || 'there';
  const firstName = userName.split(' ')[0];
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Morning' : hour < 17 ? 'Afternoon' : 'Evening';

  const handleProfileClick = () => {
    if (role === 'student') {
      navigate('/profile');
    }
  };

  const handleNotificationClick = () => {
    setShowNotifications(!showNotifications);
  };

  const handleMarkNotificationAsRead = (id: string) => {
    setNotifications(prev =>
      prev.map(notification =>
        notification.id === id ? { ...notification, read: true } : notification
      )
    );
  };

  const handleDismissNotification = (id: string) => {
    setNotifications(prev => prev.filter(notification => notification.id !== id));
  };

  // Don't render header for vendors - they have their own dashboard layout
  if (role === 'vendor') {
    return null;
  }

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <>
      <header className="fixed top-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-paper/95 backdrop-blur-sm border-b-2 border-ink z-50 md:border-x-2">
        <div className="px-4 h-16 flex items-center justify-between">
          <div className="min-w-0">
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <MapPin className="w-3.5 h-3.5" />
              <span>On campus</span>
              {isDemo && (
                <span className="ml-1.5 rounded-full border-[1.5px] border-ink bg-butter px-1.5 py-px text-[10px] font-bold uppercase tracking-wider text-ink">
                  Demo
                </span>
              )}
            </div>
            <h1 className="truncate text-lg font-extrabold leading-tight">
              {greeting}, {firstName}
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Notifications"
              className="relative w-10 h-10 rounded-full border-2 border-ink bg-card flex items-center justify-center hover:bg-butter/60"
              onClick={handleNotificationClick}
            >
              <Bell className="w-[18px] h-[18px]" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 bg-tomato border-2 border-ink rounded-full text-[10px] font-bold text-white flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>

            <button
              type="button"
              aria-label="Profile"
              className="w-10 h-10 rounded-full border-2 border-ink bg-lilac font-display font-extrabold text-sm flex items-center justify-center"
              onClick={handleProfileClick}
            >
              {firstName.charAt(0).toUpperCase()}
            </button>
          </div>
        </div>
      </header>

      {/* Single Notification System - Positioned to float */}
      {showNotifications && (
        <div className="fixed top-20 right-4 z-50">
          <NotificationSystem
            notifications={notifications}
            onMarkAsRead={handleMarkNotificationAsRead}
            onDismiss={handleDismissNotification}
          />
        </div>
      )}
    </>
  );
};

export default Header;
