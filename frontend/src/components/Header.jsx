import React, { useState, useRef, useEffect } from 'react';
import {
  Activity,
  Layers,
  UserCheck,
  TrendingUp,
  ShieldCheck,
  Bell,
  PlusCircle,
  User,
  AlertTriangle,
  CheckCircle2,
  FileText,
  LogOut,
  ChevronDown,
  Briefcase,
  Scale,
  RefreshCw,
  MapPin,
  ClipboardList
} from 'lucide-react';

export default function Header({
  activeTab,
  setActiveTab,
  currentUser,
  onLogout,
  onSwitchRole,
  onOpenLoginPortal,
  notifications = [],
  onNotificationRead,
  onOpenNewLeadModal
}) {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const userMenuRef = useRef(null);
  const notifRef = useRef(null);
  const unreadCount = notifications.filter(n => !n.is_read).length;

  const tabs = [
    { id: 'dashboard', label: 'Overview & Forecasts', icon: Activity },
    { id: 'capture', label: 'Lead Capture', icon: PlusCircle },
    { id: 'queue', label: 'Lead Queue', icon: UserCheck },
    { id: 'pipeline', label: 'Opportunities & AI Copilot', icon: TrendingUp },
    { id: 'tenders', label: 'Tenders & Formulary', icon: ClipboardList },
    { id: 'compliance', label: 'Compliance', icon: ShieldCheck }
  ];

  // Role badge styling
  const getRoleBadge = () => {
    switch (currentUser?.role) {
      case 'Sales Manager':
        return { bg: 'bg-blue-100', text: 'text-blue-800', border: 'border-blue-200' };
      case 'Sales Rep':
        return { bg: 'bg-emerald-100', text: 'text-emerald-800', border: 'border-emerald-200' };
      case 'Compliance Officer':
        return { bg: 'bg-purple-100', text: 'text-purple-800', border: 'border-purple-200' };
      default:
        return { bg: 'bg-slate-100', text: 'text-slate-700', border: 'border-slate-200' };
    }
  };

  const roleBadge = getRoleBadge();

  // Close menus on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) setShowUserMenu(false);
      if (notifRef.current && !notifRef.current.contains(e.target)) setShowNotifications(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-xs">
      {/* Top utility bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* Logo & Platform Name */}
          <div className="flex items-center space-x-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-700 flex items-center justify-center text-white shadow-md">
              <Activity className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-bold text-xl tracking-tight text-slate-900">VitaQual AI</span>
                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
                  Enterprise
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium">Life Sciences Intelligence</p>
            </div>
          </div>

          {/* Right utility actions */}
          <div className="flex items-center space-x-2 sm:space-x-3">

            {/* Quick Intake Button */}
            <button
              onClick={onOpenNewLeadModal}
              className="inline-flex items-center px-3.5 py-2 border border-transparent text-xs font-bold rounded-lg shadow-sm text-white bg-emerald-600 hover:bg-emerald-700 focus:outline-none transition-colors"
            >
              <PlusCircle className="h-4 w-4 mr-1.5" />
              Capture Lead
            </button>

            {/* Notifications Popover */}
            <div className="relative" ref={notifRef}>
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg relative transition-colors"
                title="Notifications & Alerts"
              >
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white ring-2 ring-white">
                    {unreadCount}
                  </span>
                )}
              </button>

              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-xl shadow-xl border border-slate-200 py-2 z-50">
                  <div className="px-4 py-2 border-b border-slate-100 flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-800 uppercase tracking-wider">Operational Alerts</span>
                    <span className="text-xs text-slate-400">{unreadCount} unread</span>
                  </div>
                  <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                    {notifications.length === 0 ? (
                      <div className="px-4 py-6 text-center text-xs text-slate-400">
                        No recent alerts or notifications
                      </div>
                    ) : (
                      notifications.map(n => (
                        <div
                          key={n.id}
                          onClick={() => onNotificationRead && onNotificationRead(n.id)}
                          className={`p-3 text-xs hover:bg-slate-50 cursor-pointer transition-colors ${!n.is_read ? 'bg-emerald-50/40' : ''}`}
                        >
                          <div className="flex items-start space-x-2">
                            {n.notification_type === 'stalled_alert' && (
                              <AlertTriangle className="h-4 w-4 text-amber-500 flex-shrink-0 mt-0.5" />
                            )}
                            {n.notification_type === 'high_priority_lead' && (
                              <CheckCircle2 className="h-4 w-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                            )}
                            {n.notification_type === 'assignment' && (
                              <UserCheck className="h-4 w-4 text-blue-600 flex-shrink-0 mt-0.5" />
                            )}
                            {n.notification_type === 'compliance_flag' && (
                              <ShieldCheck className="h-4 w-4 text-indigo-600 flex-shrink-0 mt-0.5" />
                            )}
                            <div className="flex-1">
                              <p className="font-semibold text-slate-800">{n.title}</p>
                              <p className="text-slate-600 mt-0.5 line-clamp-2">{n.message}</p>
                              <span className="text-[10px] text-slate-400 mt-1 inline-block">
                                {new Date(n.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Role-Based User Profile Badge & Dropdown */}
            <div className="relative" ref={userMenuRef}>
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="flex items-center space-x-2.5 bg-slate-50 hover:bg-slate-100 p-1.5 pl-3 pr-2.5 rounded-xl border border-slate-200 transition-colors"
              >
                <div className="text-right hidden sm:block">
                  <div className="text-xs font-bold text-slate-800 leading-tight">{currentUser?.name || 'Dr. S. K. Mehta'}</div>
                  <div className="flex items-center justify-end space-x-1 mt-0.5">
                    <span className={`inline-flex items-center px-1.5 py-0.2 rounded text-[10px] font-semibold border ${roleBadge.bg} ${roleBadge.text} ${roleBadge.border}`}>
                      {currentUser?.role || 'Sales Manager'}
                    </span>
                    <span className="text-[10px] text-slate-400 truncate max-w-[100px]">{currentUser?.territory?.split(' ')[0]}</span>
                  </div>
                </div>
                <div className={`h-8 w-8 rounded-lg flex items-center justify-center text-white text-xs font-bold shadow-xs ${currentUser?.role === 'Sales Manager'
                    ? 'bg-blue-600'
                    : currentUser?.role === 'Compliance Officer'
                      ? 'bg-purple-600'
                      : 'bg-emerald-600'
                  }`}>
                  {currentUser?.avatar || currentUser?.name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || 'SM'}
                </div>
                <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
              </button>

              {showUserMenu && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-slate-200 py-2 z-50">
                  {/* Current User Info */}
                  <div className="px-4 py-3 border-b border-slate-100 bg-slate-50/50">
                    <p className="text-xs font-bold text-slate-900">{currentUser?.name}</p>
                    <p className="text-[11px] text-slate-500">{currentUser?.title}</p>
                    <div className="flex items-center space-x-2 mt-1.5">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold border ${roleBadge.bg} ${roleBadge.text} ${roleBadge.border}`}>
                        {currentUser?.role}
                      </span>
                      <span className="text-[10px] text-slate-500 flex items-center">
                        <MapPin className="h-3 w-3 mr-0.5 text-slate-400" />
                        {currentUser?.territory}
                      </span>
                    </div>
                  </div>

                  {/* Switch Account / Open Portal */}
                  <div className="px-3 py-2 border-b border-slate-100">
                    <button
                      onClick={() => {
                        setShowUserMenu(false);
                        onOpenLoginPortal();
                      }}
                      className="w-full flex items-center justify-between p-2 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold transition-colors"
                    >
                      <div className="flex items-center space-x-2">
                        <RefreshCw className="h-3.5 w-3.5 text-slate-500" />
                        <span>Switch Account / Sign In</span>
                      </div>
                      <ChevronDown className="h-3 w-3 -rotate-90 text-slate-400" />
                    </button>
                  </div>

                  {/* Logout Button */}
                  <div className="px-3 py-1.5">
                    <button
                      onClick={() => {
                        setShowUserMenu(false);
                        onLogout();
                      }}
                      className="w-full flex items-center space-x-2 p-2 rounded-lg text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      <span>Sign Out from Session</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

          </div>
        </div>

        {/* Tab navigation bar - exactly the 5 requested tabs */}
        <nav className="flex space-x-1 sm:space-x-4 border-t border-slate-100 overflow-x-auto py-2">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center px-3 py-1.5 text-xs sm:text-sm font-medium rounded-lg whitespace-nowrap transition-colors ${isActive
                    ? 'bg-slate-900 text-white shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
              >
                <Icon className={`h-4 w-4 mr-2 ${isActive ? 'text-emerald-400' : 'text-slate-400'}`} />
                {tab.label}
              </button>
            );
          })}
        </nav>

      </div>
    </header>
  );
}
