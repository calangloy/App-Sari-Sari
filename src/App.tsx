/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback } from 'react';
import { onAuthStateChanged, User, signOut } from 'firebase/auth';
import { auth, db } from './lib/firebase';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShoppingCart, 
  Package, 
  BarChart3, 
  Users, 
  Truck, 
  Settings,
  Menu,
  X,
  CreditCard,
  History,
  LayoutDashboard,
  LogOut,
  Loader2,
  ShieldCheck,
  ShieldAlert,
  Copy,
  Check,
  ExternalLink,
  RefreshCw
} from 'lucide-react';
import { cn, formatCurrency, toDateValue } from './lib/utils';
import { startOfDay } from 'date-fns';
import {
  useCollection,
  setGlobalStoreId,
  getDemoUser,
  addDemoRoleListener,
  exitDemoMode,
  resetDemoData,
  isDemoMode,
} from './lib/db';
import firebaseConfig from '../firebase-applet-config.json';
import firestoreRulesText from '../firestore.rules?raw';

import { LoginView } from './components/LoginView';
import { DashboardView } from './components/DashboardView';
import { POSView } from './components/POSView';
import { InventoryView } from './components/InventoryView';
import { AuditLogView } from './components/AuditLogView';
import { SuppliersView } from './components/SuppliersView';
import { SettingsView } from './components/SettingsView';
import { AdminManagementView } from './components/AdminManagementView';
import { SalesView } from './components/SalesView';
import { SystemUser } from './types';

type View = 'dashboard' | 'pos' | 'inventory' | 'sales' | 'activity' | 'suppliers' | 'settings' | 'admin';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [demoUser, setDemoUser] = useState<SystemUser | null>(() => getDemoUser());
  const [systemUser, setSystemUser] = useState<SystemUser | null>(() => getDemoUser());
  const [authLoading, setAuthLoading] = useState(() => !getDemoUser());
  const [permissionDenied, setPermissionDenied] = useState(false);
  const [copiedRules, setCopiedRules] = useState(false);

  const loadUserProfile = useCallback(async (authUser: User) => {
    setAuthLoading(true);
    setPermissionDenied(false);
    try {
      const userDocRef = doc(db, 'users', authUser.uid);
      const userDoc = await getDoc(userDocRef);
      let sUser: SystemUser | null = null;
      if (userDoc.exists()) {
        sUser = { id: userDoc.id, ...userDoc.data() } as SystemUser;

        // AUTO-RESTORE ROLE FOR OWNER:
        // If the database has incorrectly marked the owner as a cashier/admin but they are the primary owner of this store / account, restore their role to 'owner'
        const isSupremeEmail = authUser.email?.toLowerCase() === 'calangloy@gmail.com';
        const isPrimaryOwner = sUser.id === sUser.storeId || !sUser.storeId || isSupremeEmail;
        if (isPrimaryOwner && sUser.role !== 'owner') {
          sUser.role = 'owner';
          try {
            await setDoc(userDocRef, { role: 'owner' }, { merge: true });
          } catch (err) {
            console.error("Failed to automatically restore owner role in Firestore:", err);
          }
        }
      } else {
        // If user exists in Auth but not in Firestore, create a default profile
        const isSupreme = authUser.email?.toLowerCase() === 'calangloy@gmail.com' || authUser.providerData.some(p => p.providerId === 'google.com');
        const defaultUser = {
          name: authUser.displayName || (isSupreme ? 'Developer Admin' : 'Store Owner'),
          username: authUser.email ? authUser.email.split('@')[0] : 'owner',
          role: 'owner' as const,
          isSupreme,
        };
        try {
          await setDoc(userDocRef, {
            ...defaultUser,
            updatedAt: serverTimestamp()
          });
          sUser = { id: authUser.uid, ...defaultUser } as SystemUser;
        } catch (err) {
          console.error("Failed to auto-profile user", err);
        }
      }

      // Maintain supreme developer status
      const hasGoogleProvider = authUser.providerData.some(p => p.providerId === 'google.com') || authUser.email?.toLowerCase() === 'calangloy@gmail.com';
      if (hasGoogleProvider && sUser) {
        sUser.isSupreme = true;
        if (sUser.role !== 'owner') {
          sUser.role = 'owner';
          try {
            await setDoc(userDocRef, { role: 'owner' }, { merge: true });
          } catch (err) {
            console.error("Failed safety restore owner role:", err);
          }
        }
      }
      setSystemUser(sUser);
    } catch (err: any) {
      if (err?.code === 'permission-denied' || err?.message?.includes('Missing or insufficient permissions')) {
        setPermissionDenied(true);
      } else {
        console.error("Failed to load user profile:", err);
      }
      setSystemUser(null);
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    const syncDemo = () => {
      const dUser = getDemoUser();
      setDemoUser(dUser);
      if (dUser) {
        setSystemUser(dUser);
        setPermissionDenied(false);
        setGlobalStoreId(dUser.storeId || dUser.id);
        setAuthLoading(false);
      }
    };
    syncDemo();
    const unsubDemo = addDemoRoleListener(() => syncDemo());

    const unsubscribe = onAuthStateChanged(auth, async (authUser) => {
      setUser(authUser);
      const activeDemo = getDemoUser();
      if (activeDemo) {
        setSystemUser(activeDemo);
        setAuthLoading(false);
        return;
      }
      if (authUser) {
        await loadUserProfile(authUser);
      } else {
        setSystemUser(null);
        setPermissionDenied(false);
        setGlobalStoreId(null);
        setAuthLoading(false);
      }
    });
    return () => {
      unsubDemo();
      unsubscribe();
    };
  }, [loadUserProfile]);

  const handleLogout = async () => {
    if (isDemoMode()) {
      exitDemoMode();
      setDemoUser(null);
      setSystemUser(null);
      return;
    }
    try {
      await signOut(auth);
    } catch (error) {
      console.error('Logout failed', error);
    }
  };

  const handleCopyRules = async () => {
    try {
      await navigator.clipboard.writeText(firestoreRulesText);
      setCopiedRules(true);
      setTimeout(() => setCopiedRules(false), 2500);
    } catch (err) {
      console.error('Failed to copy rules', err);
    }
  };

  if (authLoading) {
    return (
      <div className="h-screen bg-slate-900 flex items-center justify-center">
        <Loader2 className="text-blue-500 animate-spin" size={48} />
      </div>
    );
  }

  if (!user && !demoUser) {
    return <LoginView onEnterDemo={() => setDemoUser(getDemoUser())} />;
  }

  if (permissionDenied) {
    const rulesUrl = `https://console.firebase.google.com/project/${firebaseConfig.projectId}/firestore/rules`;
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-6">
        <div className="w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-800">
          <div className="bg-slate-950 p-6 flex items-center gap-4 border-b border-slate-800">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center shrink-0">
              <ShieldAlert className="text-amber-400" size={26} />
            </div>
            <div>
              <h1 className="text-lg font-black text-white tracking-tight">Firestore Security Rules Update Required</h1>
              <p className="text-xs text-slate-400 mt-0.5">
                Signed in as <span className="text-slate-200 font-semibold">{user.email}</span> on project{' '}
                <span className="text-blue-400 font-mono">{firebaseConfig.projectId}</span>
              </p>
            </div>
          </div>

          <div className="p-6 space-y-5 text-sm text-slate-700">
            <p className="leading-relaxed">
              Firestore is denying authenticated read requests on <span className="font-mono font-bold text-slate-900">{firebaseConfig.projectId}</span>.
              This usually happens when Firebase Test Mode rules expire after 30 days or when the updated <span className="font-mono">firestore.rules</span> have not been published in your Firebase Console yet.
            </p>

            <ol className="list-decimal list-inside space-y-2 text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-2xl p-4">
              <li>Click <strong>Copy Firestore Rules</strong> below.</li>
              <li>
                Open{' '}
                <a
                  href={rulesUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 font-bold hover:underline inline-flex items-center gap-1"
                >
                  Firebase Console Firestore Rules <ExternalLink size={12} />
                </a>
                .
              </li>
              <li>Paste the copied rules into the editor and click <strong>Publish</strong>.</li>
              <li>Return here and click <strong>Retry Connection</strong>.</li>
            </ol>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                onClick={handleCopyRules}
                className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-colors"
              >
                {copiedRules ? <Check size={16} /> : <Copy size={16} />}
                <span>{copiedRules ? 'Rules Copied!' : 'Copy Firestore Rules'}</span>
              </button>

              <a
                href={rulesUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-colors"
              >
                <ExternalLink size={16} />
                <span>Open Firebase Console</span>
              </a>

              <button
                onClick={() => loadUserProfile(user)}
                className="flex items-center gap-2 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs uppercase tracking-wider rounded-xl transition-colors"
              >
                <RefreshCw size={16} />
                <span>Retry Connection</span>
              </button>

              <button
                onClick={handleLogout}
                className="ml-auto flex items-center gap-2 px-4 py-2.5 text-red-600 hover:bg-red-50 font-bold text-xs uppercase tracking-wider rounded-xl transition-colors"
              >
                <LogOut size={16} />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return <AuthenticatedApp systemUser={systemUser} handleLogout={handleLogout} />;
}

function AuthenticatedApp({
  systemUser,
  handleLogout,
}: {
  systemUser: SystemUser | null;
  handleLogout: () => Promise<void>;
}) {
  const [activeView, setActiveView] = useState<View>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [selectedStoreId, setSelectedStoreId] = useState<string>('');
  const [isOwnerCashierMode, setIsOwnerCashierMode] = useState(() => localStorage.getItem('isOwnerCashierMode') === 'true');

  const { data: sales } = useCollection<any>('sales');
  const { data: allUsers } = useCollection<SystemUser>('users');
  const allStores = allUsers.filter(u => u.role === 'owner');

  const [dailyTarget, setDailyTarget] = useState(() => Number(localStorage.getItem('dailyTarget')) || 5000);

  useEffect(() => {
    const handleStorage = () => {
      setDailyTarget(Number(localStorage.getItem('dailyTarget')) || 5000);
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  // Auto-switch to POS for cashiers or owner cashier mode
  useEffect(() => {
    if (systemUser?.role === 'cashier' || (systemUser?.role === 'owner' && isOwnerCashierMode)) {
      setActiveView('pos');
    }
  }, [systemUser, isOwnerCashierMode]);

  useEffect(() => {
    if (systemUser) {
      if (systemUser.isSupreme) {
        if (allStores.length > 0 && !selectedStoreId) {
          setSelectedStoreId(allStores[0].id);
          setGlobalStoreId(allStores[0].id);
        } else if (selectedStoreId) {
          setGlobalStoreId(selectedStoreId);
        }
      } else {
        const resolvedStoreId = systemUser.storeId || (systemUser.role === 'owner' ? systemUser.id : null);
        setGlobalStoreId(resolvedStoreId);
      }
    } else {
      setGlobalStoreId(null);
    }
  }, [systemUser, allStores.length, selectedStoreId]);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'pos', label: 'Point of Sale', icon: ShoppingCart },
    { id: 'inventory', label: 'Inventory', icon: Package },
    { id: 'activity', label: 'Activity Log', icon: History },
  ];

  if (systemUser?.role === 'owner' || systemUser?.role === 'admin') {
    navItems.push({ id: 'sales', label: 'Sales Reports', icon: BarChart3 });
    navItems.push({ id: 'suppliers', label: 'Suppliers', icon: Truck });
  }

  if (systemUser?.role === 'owner') {
    navItems.push({ id: 'admin', label: 'Team', icon: ShieldCheck });
  }

  const isCashier = systemUser?.role === 'cashier' || (systemUser?.role === 'owner' && isOwnerCashierMode);

  const totalRevenueToday = sales
    .filter(s => {
      const date = toDateValue(s.timestamp);
      return date >= startOfDay(new Date());
    })
    .reduce((sum, s) => sum + (s.total || 0), 0);

  const targetProgress = Math.min(100, (totalRevenueToday / dailyTarget) * 100);

  const canShowSidebar = !isCashier && isSidebarOpen;

  return (
    <div className={cn(
      "flex h-screen bg-slate-50 font-sans text-slate-800 overflow-hidden",
      isCashier && "bg-white"
    )}>
      {/* Sidebar Navigation */}
      {!isCashier && (
        <motion.aside 
          initial={false}
          animate={{ width: isSidebarOpen ? 256 : 80 }}
          className="bg-slate-900 text-white flex flex-col transition-all duration-300 ease-in-out z-20 no-print"
        >
          <div className="p-6 border-b border-slate-700 flex items-center justify-between">
            {isSidebarOpen && (
              <motion.h1 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-xl font-bold text-white flex items-center gap-2"
              >
                <span className="w-8 h-8 bg-blue-500 rounded flex items-center justify-center text-sm">SP</span>
                Sari-Sari Pro
              </motion.h1>
            )}
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 hover:bg-slate-800 rounded-lg transition-colors text-slate-400"
            >
              {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>

          <nav className="flex-1 p-4 space-y-1 mt-2">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveView(item.id as View)}
                className={cn(
                  "w-full flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all duration-200 group",
                  activeView === item.id 
                    ? "bg-blue-600 text-white shadow-lg shadow-blue-900/50" 
                    : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
                )}
              >
                <item.icon size={20} className={cn("shrink-0", activeView === item.id ? "text-white" : "text-slate-500 transition-colors group-hover:text-slate-300")} />
                {isSidebarOpen && (
                  <motion.span 
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="text-sm font-medium inline-block whitespace-nowrap"
                  >
                    {item.label}
                  </motion.span>
                )}
              </button>
            ))}
          </nav>

          {isSidebarOpen && (
            <div className="p-4 bg-slate-800 m-4 rounded-xl">
              <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold mb-2">Daily Target</p>
              <div className="w-full bg-slate-700 h-1.5 rounded-full mb-2 overflow-hidden">
                <div 
                  className={cn(
                    "h-full rounded-full transition-all duration-1000",
                    targetProgress >= 100 ? "bg-green-400" : "bg-blue-400"
                  )}
                  style={{ width: `${targetProgress}%` }}
                />
              </div>
              <p className="text-[10px] text-white font-bold tracking-tight">
                {formatCurrency(totalRevenueToday)} / {formatCurrency(dailyTarget)}
              </p>
            </div>
          )}

          <div className="p-4 border-t border-slate-700 space-y-2">
            {systemUser?.role === 'owner' && (
              <button
                onClick={() => {
                  localStorage.setItem('isOwnerCashierMode', 'true');
                  setIsOwnerCashierMode(true);
                  setActiveView('pos');
                }}
                className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all duration-200 group text-slate-400 hover:bg-slate-800 hover:text-slate-200"
                title="Switch to Cashier Mode"
              >
                <ShoppingCart size={20} className="shrink-0 text-slate-500 group-hover:text-slate-300" />
                {isSidebarOpen && <span className="text-sm">Cashier Mode</span>}
              </button>
            )}
            {(systemUser?.role === 'owner' || systemUser?.role === 'admin') && (
              <button
                onClick={() => setActiveView('settings')}
                className={cn(
                  "w-full flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all duration-200 group",
                  activeView === 'settings' 
                    ? "bg-blue-600 text-white" 
                    : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
                )}
              >
                <Settings size={20} className="shrink-0" />
                {isSidebarOpen && <span className="text-sm">Settings</span>}
              </button>
            )}
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all duration-200 group text-slate-400 hover:bg-red-900/20 hover:text-red-400"
            >
              <LogOut size={20} className="shrink-0" />
              {isSidebarOpen && <span className="text-sm">Logout</span>}
            </button>
          </div>
        </motion.aside>
      )}

      {/* Main Content Area */}
      <main className="flex-1 overflow-auto relative flex flex-col">
        {!isCashier && (
          <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 sticky top-0 z-10 no-print">
            <h2 className="text-lg font-bold text-slate-900 capitalize">
              {navItems.find(i => i.id === activeView)?.label || activeView}
            </h2>
            <div className="flex items-center gap-6">
              {isDemoMode() && (
                <button
                  onClick={resetDemoData}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 transition-colors whitespace-nowrap"
                  title="Restore sample demo products, suppliers, and sales"
                >
                  <RefreshCw size={14} />
                  <span>Reset Demo Data</span>
                </button>
              )}
              {systemUser?.isSupreme && allStores.length > 0 && (
                <div className="flex items-center gap-2 bg-blue-50 border border-blue-100 px-4 py-1.5 rounded-xl">
                  <span className="text-[10px] font-black uppercase text-blue-600 tracking-wider">Scoping Store:</span>
                  <select
                    value={selectedStoreId}
                    onChange={(e) => setSelectedStoreId(e.target.value)}
                    className="bg-transparent border-none text-xs font-black text-blue-800 uppercase focus:ring-0 p-0 cursor-pointer outline-none"
                  >
                    {allStores.map(store => (
                      <option key={store.id} value={store.id}>{store.name} (@{store.username})</option>
                    ))}
                  </select>
                </div>
              )}
              <div className="text-right hidden sm:block">
                <p className="text-sm font-bold text-slate-900 staff-name">{systemUser?.name || 'Maria Santos'}</p>
                <p className="text-xs text-slate-500 uppercase font-bold tracking-widest text-blue-500">
                  {systemUser?.isSupreme ? 'System Administrator' : (systemUser?.role || 'Store Manager')}
                </p>
              </div>
              <div className="w-10 h-10 bg-slate-100 rounded-full border-2 border-white shadow-sm flex items-center justify-center font-bold text-slate-400 uppercase">
                {systemUser?.name?.[0] || 'M'}
              </div>
            </div>
          </header>
        )}

        <div className={cn(
          "w-full",
          !isCashier ? "max-w-7xl mx-auto p-6 min-h-[calc(100vh-64px)]" : "h-screen"
        )}>
          <AnimatePresence mode="wait">
            <motion.div
              key={activeView}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className={cn(isCashier && "h-full")}
            >
              {activeView === 'dashboard' && <DashboardView user={systemUser} />}
              {activeView === 'pos' && (
                <POSView 
                  user={systemUser} 
                  onLogout={handleLogout} 
                  isOwnerCashierMode={isOwnerCashierMode && systemUser?.role === 'owner'}
                  onExitCashierMode={() => {
                    localStorage.setItem('isOwnerCashierMode', 'false');
                    setIsOwnerCashierMode(false);
                    setActiveView('dashboard');
                  }}
                />
              )}
              {activeView === 'inventory' && <InventoryView user={systemUser} />}
              {activeView === 'sales' && (systemUser?.role === 'owner' || systemUser?.role === 'admin') && <SalesView />}
              {activeView === 'activity' && <AuditLogView />}
              {activeView === 'suppliers' && (systemUser?.role === 'owner' || systemUser?.role === 'admin') && <SuppliersView user={systemUser} />}
              {activeView === 'settings' && (systemUser?.role === 'owner' || systemUser?.role === 'admin') && <SettingsView user={systemUser} />}
              {activeView === 'admin' && systemUser?.role === 'owner' && <AdminManagementView currentUser={systemUser} />}
              {/* Fallback for unauthorized access */}
              {((activeView === 'sales' || activeView === 'suppliers' || activeView === 'settings') && 
                systemUser?.role === 'cashier') || 
                (activeView === 'admin' && systemUser?.role !== 'owner') ? (
                <div className="flex flex-col items-center justify-center p-12 text-center">
                  <ShieldCheck className="text-red-500 mb-4" size={64} />
                  <h2 className="text-2xl font-bold text-slate-900">Restricted Access</h2>
                  <p className="text-slate-500 mt-2">You do not have permission to view this section.</p>
                </div>
              ) : null}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}

