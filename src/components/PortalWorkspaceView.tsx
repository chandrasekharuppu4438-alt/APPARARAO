import {
  Award,
  Crown,
  GitBranch,
  LogOut,
  RefreshCw,
  ShieldCheck,
  Table2,
  UserPlus,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  DEFAULT_PERFORMANCE_TARGETS,
  DEFAULT_PROMOTION_RULES,
  DESIGNATION_ORDER_DESC,
  DESIGNATIONS,
  generateSampleOrganization,
  type DesignationCode,
  type EmployeeRecord,
} from '../data/promotionCommissionPolicy';
import {
  approveAndPayAllocation,
  createOrUpdateSaleRecord,
  decidePromotionApplication,
  generateCommissionForSale,
  loadAdminPortalDataset,
  loadMyEmployeeByEmail,
  requestEmployeeRegistration,
  saveEmployeeByAdmin,
  savePerformanceTarget,
  savePromotionRules,
  seedSampleOrganizationData,
  submitPromotionApplication,
  updateSaleStage,
  type PortalDataset,
} from '../lib/portalService';
import { useFirebase } from './FirebaseProvider';
import { AdminManagementTab } from './portal/AdminManagementTab';
import { CommissionTablesPanel } from './portal/CommissionTablesPanel';
import { EmployeeGrowthTab } from './portal/EmployeeGrowthTab';
import { OrgPromotionTree } from './portal/OrgPromotionTree';
import { PortalAuthGate } from './portal/PortalAuthGate';

type PortalTab = 'growth' | 'tree' | 'tables' | 'admin';

export function PortalWorkspaceView() {
  const { authReady, user, isAdmin, signInError, signInWithGoogle, signOut } = useFirebase();
  const [activeTab, setActiveTab] = useState<PortalTab>('growth');
  const [publicPreview, setPublicPreview] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [dataset, setDataset] = useState<PortalDataset>({
    employees: [],
    rules: DEFAULT_PROMOTION_RULES,
    targets: DEFAULT_PERFORMANCE_TARGETS,
    sales: [],
    applications: [],
    transactions: [],
    allocations: [],
    unallocatedLedger: [],
    auditLogs: [],
    notifications: [],
  });
  const [myEmployee, setMyEmployee] = useState<EmployeeRecord | null>(null);
  const [previewDesig, setPreviewDesig] = useState<DesignationCode | null>(null);

  // Onboarding request form for signed-in users with no employee profile yet
  const [reqName, setReqName] = useState('');
  const [reqPhone, setReqPhone] = useState('');
  const [reqBusy, setReqBusy] = useState(false);
  const [reqMsg, setReqMsg] = useState<string | null>(null);

  const sampleOrg = useMemo(() => generateSampleOrganization(), []);

  const refreshData = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setLoadError(null);
    try {
      if (isAdmin) {
        const data = await loadAdminPortalDataset();
        setDataset(data);
        const own = data.employees.find(
          (e) =>
            e.email.toLowerCase() === (user.email || '').toLowerCase() ||
            e.authUid === user.uid
        );
        setMyEmployee(own ?? null);
      } else {
        const emp = await loadMyEmployeeByEmail(
          (user.email || '').toLowerCase(),
          user.uid
        );
        setMyEmployee(emp);
      }
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Unable to load portal records.');
    } finally {
      setLoading(false);
    }
  }, [user, isAdmin]);

  useEffect(() => {
    if (authReady && user) {
      setReqName(user.displayName || '');
      void refreshData();
    }
  }, [authReady, user, refreshData]);

  // Effective employee record for Employee Growth tab:
  // - Regular employee sees strictly their own verified Firestore profile.
  // - Verified Super Admin can preview any of the 9 ranks using either live or sample records.
  const effectiveEmployees = dataset.employees.length > 0 ? dataset.employees : isAdmin ? sampleOrg.employees : [];
  const activePreviewEmployee = useMemo<EmployeeRecord | null>(() => {
    if (previewDesig && isAdmin) {
      return (
        effectiveEmployees.find((e) => e.designation === previewDesig) ??
        sampleOrg.employees.find((e) => e.designation === previewDesig) ??
        null
      );
    }
    if (myEmployee) return myEmployee;
    if (isAdmin) {
      return (
        effectiveEmployees.find((e) => e.designation === 'CC') ??
        effectiveEmployees.find((e) => e.employeeId === 'ARV-MM-001') ??
        effectiveEmployees[0] ??
        null
      );
    }
    return null;
  }, [previewDesig, isAdmin, effectiveEmployees, myEmployee, sampleOrg.employees]);

  // Signed-out view (or public policy preview)
  if (!authReady) {
    return (
      <div className="py-24 text-center text-sm text-slate-500">
        Checking sign-in status…
      </div>
    );
  }

  if (!user && !publicPreview) {
    return (
      <div className="bg-[#F4F7FA] min-h-[75vh]">
        <PortalAuthGate
          signInError={signInError}
          onGoogleSignIn={signInWithGoogle}
          onOpenPublicTables={() => {
            setPublicPreview(true);
            setActiveTab('tables');
          }}
        />
      </div>
    );
  }

  if (!user && publicPreview) {
    return (
      <div className="bg-[#F4F7FA] min-h-[75vh] py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-slate-200 rounded-2xl p-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-amber-700">
                Policy Reference Preview
              </p>
              <h1 className="font-display text-xl font-bold text-[#0B2545]">
                Official Promotion Hierarchy &amp; Commission Tables
              </h1>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveTab('tables')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                  activeTab === 'tables' ? 'bg-[#0B2545] text-white' : 'bg-slate-100 text-slate-700'
                }`}
              >
                Commission Tables
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('tree')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                  activeTab === 'tree' ? 'bg-[#0B2545] text-white' : 'bg-slate-100 text-slate-700'
                }`}
              >
                Sample 9-Rank Pyramid
              </button>
              <button
                type="button"
                onClick={() => setPublicPreview(false)}
                className="px-3.5 py-1.5 rounded-lg bg-[#0284C7] text-white text-xs font-semibold"
              >
                Back to Sign In
              </button>
            </div>
          </div>

          {activeTab === 'tree' ? (
            <OrgPromotionTree
              employees={sampleOrg.employees}
              rules={DEFAULT_PROMOTION_RULES}
              targets={DEFAULT_PERFORMANCE_TARGETS}
            />
          ) : (
            <CommissionTablesPanel />
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#F4F7FA] min-h-[80vh] py-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
        {/* Signed-In Header Strip */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-4 shadow-sm">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-[#0B2545] text-amber-400 flex items-center justify-center shrink-0">
              <Crown className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display font-bold text-lg text-[#0B2545] truncate">
                  AJA Career &amp; Commission Portal
                </h1>
                {isAdmin && (
                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300 inline-flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3" /> Super Admin &amp; Finance
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 truncate">
                Signed in as <strong className="text-slate-700">{user?.email}</strong>
                {myEmployee && (
                  <span>
                    {' '}
                    · {myEmployee.employeeId} ({DESIGNATIONS[myEmployee.designation].code} · {myEmployee.status})
                  </span>
                )}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isAdmin && (
              <label className="inline-flex items-center gap-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5">
                <span className="text-slate-500 font-semibold">Preview Rank:</span>
                <select
                  value={previewDesig ?? ''}
                  onChange={(e) => {
                    const v = e.target.value as DesignationCode | '';
                    setPreviewDesig(v || null);
                    if (v) setActiveTab('growth');
                  }}
                  className="bg-transparent font-bold text-[#0B2545] focus:outline-none"
                >
                  <option value="">Default</option>
                  {DESIGNATION_ORDER_DESC.map((c) => (
                    <option key={c} value={c}>
                      {c} — {DESIGNATIONS[c].shortTitle}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <button
              type="button"
              onClick={() => void refreshData()}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            <button
              type="button"
              onClick={() => void signOut()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'growth', label: 'My Career Growth', icon: Award, show: true },
              { id: 'tree', label: '9-Rank Pyramid & Tree', icon: GitBranch, show: true },
              { id: 'tables', label: 'Commission Tables', icon: Table2, show: true },
              { id: 'admin', label: 'Admin, Approvals & Finance', icon: ShieldCheck, show: isAdmin },
            ] as const
          )
            .filter((t) => t.show)
            .map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${
                    activeTab === t.id
                      ? 'bg-[#0284C7] text-white shadow-sm'
                      : 'bg-white text-slate-700 border border-slate-200 hover:border-[#0284C7]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {t.label}
                </button>
              );
            })}
        </div>

        {loadError && (
          <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 text-xs text-amber-900">
            <strong>Note:</strong> {loadError}
          </div>
        )}

        {/* Onboarding Request Card for Authenticated Non-Admin Without Employee Record */}
        {!isAdmin && !myEmployee && activeTab === 'growth' && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 max-w-xl mx-auto space-y-4">
            <div className="flex items-center gap-2 text-[#0B2545]">
              <UserPlus className="w-5 h-5 text-[#0284C7]" />
              <h2 className="font-display font-bold text-xl">Request Employee Access</h2>
            </div>
            <p className="text-xs text-slate-600">
              Your email (<strong>{user?.email}</strong>) is not yet linked to an active employee ID.
              Submit a request below—Super Admin will verify your designation and reporting manager.
              New requests always start at <strong>MM (Pending)</strong>.
            </p>
            <div className="space-y-3 text-xs">
              <label className="block space-y-1">
                <span className="font-semibold text-slate-700">Full Name</span>
                <input
                  value={reqName}
                  onChange={(e) => setReqName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </label>
              <label className="block space-y-1">
                <span className="font-semibold text-slate-700">Phone Number</span>
                <input
                  value={reqPhone}
                  onChange={(e) => setReqPhone(e.target.value)}
                  placeholder="+91 9XXXXXXXXX"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </label>
              {reqMsg && <p className="text-emerald-700 font-semibold">{reqMsg}</p>}
              <button
                type="button"
                disabled={reqBusy || !reqName.trim()}
                onClick={async () => {
                  if (!user) return;
                  setReqBusy(true);
                  try {
                    const created = await requestEmployeeRegistration({
                      authUid: user.uid,
                      email: user.email || '',
                      name: reqName,
                      phone: reqPhone,
                    });
                    setMyEmployee(created);
                    setReqMsg(`Request submitted (${created.employeeId}). Pending Admin activation.`);
                  } catch (err) {
                    setReqMsg(err instanceof Error ? err.message : 'Submission failed.');
                  } finally {
                    setReqBusy(false);
                  }
                }}
                className="w-full py-2.5 rounded-xl bg-[#0B2545] hover:bg-[#0284C7] text-white font-semibold"
              >
                {reqBusy ? 'Submitting…' : 'Submit Employee Registration Request'}
              </button>
            </div>
          </div>
        )}

        {/* Active Tab Content */}
        {activeTab === 'growth' && activePreviewEmployee && (
          <div className="space-y-3">
            {isAdmin && dataset.employees.length === 0 && (
              <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-2.5 text-xs text-amber-900">
                <strong>Preview Mode:</strong> Showing sample hierarchy data until you add employees or click <em>Seed Sample 9-Rank Tree</em> inside the Admin tab.
              </div>
            )}
            <EmployeeGrowthTab
              employee={activePreviewEmployee}
              allEmployees={effectiveEmployees}
              rules={dataset.rules}
              targets={dataset.targets}
              applications={dataset.applications}
              allocations={dataset.allocations}
              notifications={dataset.notifications}
              canSubmitApplication={dataset.employees.some(
                (e) => e.employeeId === activePreviewEmployee.employeeId
              )}
              onSubmitApplication={async (nextDesig, eligibleCount, requiredCount) => {
                await submitPromotionApplication(
                  activePreviewEmployee,
                  nextDesig,
                  eligibleCount,
                  requiredCount
                );
                await refreshData();
              }}
            />
          </div>
        )}

        {activeTab === 'tree' && (
          <OrgPromotionTree
            employees={effectiveEmployees.length > 0 ? effectiveEmployees : sampleOrg.employees}
            rules={dataset.rules}
            targets={dataset.targets}
          />
        )}

        {activeTab === 'tables' && <CommissionTablesPanel />}

        {activeTab === 'admin' && isAdmin && (
          <AdminManagementTab
            dataset={dataset}
            actorEmail={user?.email || 'admin'}
            onSaveEmployee={async (emp, prevMgr) => {
              await saveEmployeeByAdmin(emp, user?.email || 'admin', prevMgr);
              await refreshData();
            }}
            onSeedSample={async () => {
              await seedSampleOrganizationData(user?.email || 'admin');
              await refreshData();
            }}
            onSaveRules={async (rules) => {
              await savePromotionRules(rules, user?.email || 'admin');
              await refreshData();
            }}
            onSaveTarget={async (target) => {
              await savePerformanceTarget(target, user?.email || 'admin');
              await refreshData();
            }}
            onCreateSale={async (sale) => {
              await createOrUpdateSaleRecord(sale, user?.email || 'admin');
              await refreshData();
            }}
            onUpdateSaleStage={async (saleId, stage) => {
              await updateSaleStage(saleId, stage, user?.email || 'admin');
              await refreshData();
            }}
            onGenerateCommission={async (sale) => {
              await generateCommissionForSale(sale, dataset.employees, user?.email || 'admin');
              await refreshData();
            }}
            onApproveOrPay={async (allocId, tx, action, paymentRef) => {
              const alloc = dataset.allocations.find((a) => a.id === allocId);
              if (!alloc) throw new Error('Allocation not found.');
              await approveAndPayAllocation(alloc, tx, action, paymentRef, user?.email || 'admin');
              await refreshData();
            }}
            onDecideApplication={async (app, decision, note) => {
              await decidePromotionApplication(app, decision, note, user?.email || 'admin');
              await refreshData();
            }}
          />
        )}
      </div>
    </div>
  );
}
