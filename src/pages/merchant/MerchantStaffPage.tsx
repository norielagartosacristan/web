import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  Users,
  Store,
  RefreshCw,
  Loader2,
  AlertCircle,
  Plus,
  X,
  Send,
} from "lucide-react";
import { apiRequest } from "../../services/api";
import { useToast } from "../../components/ui/ToastProvider";

const permissionGroups = [
  {
    title: "Orders",
    permissions: [
      { key: "ORDERS_VIEW", label: "View orders" },
      { key: "ORDERS_ACCEPT", label: "Accept orders" },
      { key: "ORDERS_REJECT", label: "Reject pending orders" },
      { key: "ORDERS_UPDATE_STATUS", label: "Update order status" },
      { key: "ORDERS_CANCEL", label: "Cancel orders" },
    ],
  },
  {
    title: "Products",
    permissions: [
      { key: "PRODUCTS_VIEW", label: "View products" },
      { key: "PRODUCTS_CREATE", label: "Create products" },
      { key: "PRODUCTS_UPDATE", label: "Update products" },
      { key: "PRODUCTS_DELETE", label: "Delete products" },
    ],
  },
  {
    title: "Inventory",
    permissions: [
      { key: "INVENTORY_VIEW", label: "View inventory" },
      { key: "INVENTORY_MANAGE", label: "Manage inventory" },
    ],
  },
  {
    title: "Reports",
    permissions: [{ key: "REPORTS_VIEW", label: "View reports" }],
  },
] as const;

type PermissionKey =
  (typeof permissionGroups)[number]["permissions"][number]["key"];

type AccountType = "NEW" | "EXISTING";

interface MerchantStore {
  id: string;
  name: string;
  address: string;
  status: "PENDING" | "ACTIVE" | "INACTIVE" | "SUSPENDED";
}

interface StoresResponse {
  success: boolean;
  data: {
    stores: MerchantStore[];
  };
}

interface StaffMember {
  id: string;
  userId: string;
  storeId: string;
  status: string;
  user: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string | null;
    status: string;
  };
  permissions: string[];

  invitations?: {
    sentAt: string | null;
    expiresAt: string;
    acceptedAt: string | null;
    revokedAt: string | null;
  }[];

  createdAt: string;
}

interface StaffResponse {
  success: boolean;
  data: {
    staff: StaffMember[];
    total: number;
  };
}

interface CreateStaffResponse {
  success: boolean;
  message: string;
  data: {
    staff: StaffMember;
    accountType: AccountType;
    invitation: {
      status: "SENT" | "FAILED";
      expiresAt: string;
    } | null;
  };
}

const emptyForm = {
  firstName: "",
  lastName: "",
  phone: "",
  email: "",
};

export default function MerchantStaffPage() {
  const { toast } = useToast();

  const [stores, setStores] = useState<MerchantStore[]>([]);
  const [selectedStoreId, setSelectedStoreId] = useState("");
  const [staff, setStaff] = useState<StaffMember[]>([]);

  const [loadingStores, setLoadingStores] = useState(true);
  const [loadingStaff, setLoadingStaff] = useState(false);
  const [error, setError] = useState("");

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [accountType, setAccountType] = useState<AccountType>("NEW");
  const [form, setForm] = useState(emptyForm);
  const [selectedPermissions, setSelectedPermissions] = useState<
    PermissionKey[]
  >([]);
  const [resendingStaffId, setResendingStaffId] = useState<string | null>(null);

  const loadStores = useCallback(async () => {
    setLoadingStores(true);
    setError("");

    try {
      const response = await apiRequest<StoresResponse>("/merchant/stores");

      const activeStores = response.data.stores.filter(
        (store) => store.status === "ACTIVE",
      );

      setStores(activeStores);

      setSelectedStoreId((current) => {
        if (activeStores.some((store) => store.id === current)) {
          return current;
        }

        return activeStores[0]?.id ?? "";
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Unable to load stores.";

      setError(message);
      toast.error(message);
    } finally {
      setLoadingStores(false);
    }
  }, [toast]);

  const loadStaff = useCallback(
    async (storeId: string) => {
      if (!storeId) {
        setStaff([]);
        return;
      }

      setLoadingStaff(true);
      setError("");

      try {
        const response = await apiRequest<StaffResponse>(
          `/merchant/stores/${storeId}/staff`,
        );

        setStaff(
          Array.isArray(response.data?.staff) ? response.data.staff : [],
        );
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Unable to load store staff.";

        setError(message);
        toast.error(message);
      } finally {
        setLoadingStaff(false);
      }
    },
    [toast],
  );

  useEffect(() => {
    void loadStores();
  }, [loadStores]);

  useEffect(() => {
    void loadStaff(selectedStoreId);
  }, [selectedStoreId, loadStaff]);

  const selectedStore = stores.find((store) => store.id === selectedStoreId);

  function closeAddModal() {
    if (submitting) return;

    setAddModalOpen(false);
    setForm(emptyForm);
    setSelectedPermissions([]);
    setAccountType("NEW");
  }

  function togglePermission(permission: PermissionKey) {
    setSelectedPermissions((current) =>
      current.includes(permission)
        ? current.filter((item) => item !== permission)
        : [...current, permission],
    );
  }

  async function handleCreateStaff(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!selectedStoreId) {
      toast.warning("Please select an active store first.");
      return;
    }

    setSubmitting(true);

    try {
      const payload =
        accountType === "NEW"
          ? {
              accountType: "NEW" as const,
              firstName: form.firstName.trim(),
              lastName: form.lastName.trim(),
              phone: form.phone.trim(),
              email: form.email.trim(),
              permissions: selectedPermissions,
            }
          : {
              accountType: "EXISTING" as const,
              phone: form.phone.trim(),
              permissions: selectedPermissions,
            };

      const response = await apiRequest<CreateStaffResponse>(
        `/merchant/stores/${selectedStoreId}/staff`,
        {
          method: "POST",
          body: JSON.stringify(payload),
        },
      );

      setAddModalOpen(false);
      setForm(emptyForm);
      setSelectedPermissions([]);
      setAccountType("NEW");

      await loadStaff(selectedStoreId);

      toast.success(response.message || "Staff member added successfully.");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Unable to add staff member.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleResendInvitation(member: StaffMember) {
    if (!selectedStoreId) return;

    setResendingStaffId(member.id);

    try {
      const response = await apiRequest<{
        success: boolean;
        message: string;
        data: {
          status: "SENT" | "FAILED";
          expiresAt: string;
        };
      }>(
        `/merchant/stores/${selectedStoreId}/staff/${member.id}/invitation/resend`,
        {
          method: "POST",
        },
      );

      if (response.data.status === "SENT") {
        toast.success("Invitation email sent successfully.");
      } else {
        toast.error("Unable to send invitation email. Please try again.");
      }

      await loadStaff(selectedStoreId);
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Unable to resend staff invitation.",
      );
    } finally {
      setResendingStaffId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <Users className="text-[#2878E5]" size={25} />
            <h1 className="text-2xl font-bold text-[#102A4C]">
              Staff Management
            </h1>
          </div>

          <p className="mt-1 text-sm text-gray-500">
            Manage staff members and their access to your stores.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              void loadStores();
              if (selectedStoreId) void loadStaff(selectedStoreId);
            }}
            disabled={loadingStores || loadingStaff}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-[#102A4C] shadow-sm transition hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loadingStores || loadingStaff ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
            type="button"
            onClick={() => setAddModalOpen(true)}
            disabled={!selectedStoreId || loadingStores}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2878E5] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus size={17} />
            Add Staff
          </button>
        </div>
      </div>

      <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
        <label
          htmlFor="staff-store"
          className="mb-2 block text-sm font-semibold text-[#102A4C]"
        >
          Select Store
        </label>

        {loadingStores ? (
          <div className="flex items-center gap-2 py-3 text-sm text-gray-500">
            <Loader2 size={17} className="animate-spin" />
            Loading your stores...
          </div>
        ) : stores.length === 0 ? (
          <div className="rounded-xl bg-amber-50 p-4 text-sm text-amber-800">
            <div className="flex items-center gap-2 font-semibold">
              <AlertCircle size={18} />
              No active stores available
            </div>
            <p className="mt-1">
              You need an approved and active store before managing staff.
            </p>
          </div>
        ) : (
          <select
            id="staff-store"
            value={selectedStoreId}
            onChange={(event) => setSelectedStoreId(event.target.value)}
            className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-[#102A4C] outline-none focus:border-[#2878E5] focus:ring-4 focus:ring-blue-50 sm:max-w-xl"
          >
            {stores.map((store) => (
              <option key={store.id} value={store.id}>
                {store.name}
              </option>
            ))}
          </select>
        )}

        {selectedStore && (
          <div className="mt-3 flex items-start gap-2 text-xs text-gray-500">
            <Store size={15} className="mt-0.5 shrink-0" />
            {selectedStore.address}
          </div>
        )}
      </section>

      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
          <div>
            <h2 className="font-bold text-[#102A4C]">Store Staff</h2>
            <p className="mt-1 text-xs text-gray-500">
              {staff.length} staff member(s)
            </p>
          </div>
        </div>

        {loadingStaff ? (
          <div className="flex items-center justify-center gap-2 px-5 py-14 text-sm text-gray-500">
            <Loader2 size={19} className="animate-spin" />
            Loading staff members...
          </div>
        ) : error ? (
          <div className="px-5 py-12 text-center text-sm text-red-600">
            {error}
          </div>
        ) : !selectedStoreId ? (
          <div className="px-5 py-14 text-center text-sm text-gray-500">
            Select an active store to view its staff.
          </div>
        ) : staff.length === 0 ? (
          <div className="px-5 py-14 text-center">
            <Users size={35} className="mx-auto mb-3 text-gray-300" />
            <h3 className="font-semibold text-[#102A4C]">
              No staff members yet
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              Staff members assigned to this store will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left text-sm">
              <thead className="bg-[#F8FAFD] text-xs text-gray-500">
                <tr>
                  <th className="px-5 py-3 font-semibold">Staff Member</th>
                  <th className="px-5 py-3 font-semibold">Phone</th>
                  <th className="px-5 py-3 font-semibold">Permissions</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold">Invitation</th>
                  <th className="px-5 py-3 font-semibold">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {staff.map((member) => (
                  <tr key={member.id}>
                    <td className="px-5 py-4">
                      <p className="font-semibold text-[#102A4C]">
                        {member.user.firstName} {member.user.lastName}
                      </p>
                      <p className="mt-1 text-xs text-gray-400">
                        {member.user.email || "No email"}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      {member.user.phone}
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      {member.permissions.length} assigned
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          member.status === "ACTIVE"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {member.status}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      {(() => {
                        const invitation = member.invitations?.[0];

                        if (invitation?.acceptedAt) {
                          return (
                            <span className="text-xs font-semibold text-emerald-700">
                              Accepted
                            </span>
                          );
                        }

                        if (member.user.status === "ACTIVE") {
                          return (
                            <span className="text-xs font-semibold text-gray-500">
                              Existing Account
                            </span>
                          );
                        }

                        if (invitation?.sentAt) {
                          return (
                            <span className="text-xs font-semibold text-blue-700">
                              Invitation Sent
                            </span>
                          );
                        }

                        if (invitation?.revokedAt) {
                          return (
                            <span className="text-xs font-semibold text-gray-500">
                              Revoked
                            </span>
                          );
                        }

                        return (
                          <span className="text-xs font-semibold text-amber-700">
                            Pending
                          </span>
                        );
                      })()}
                    </td>

                    <td className="px-5 py-4">
                      {member.user.status === "INACTIVE" &&
                        member.status === "ACTIVE" && (
                          <button
                            type="button"
                            onClick={() => handleResendInvitation(member)}
                            disabled={resendingStaffId === member.id}
                            className="inline-flex items-center gap-2 rounded-lg border border-[#2878E5] px-3 py-2 text-xs font-semibold text-[#2878E5] transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {resendingStaffId === member.id ? (
                              <>
                                <Loader2 size={14} className="animate-spin" />
                                Sending...
                              </>
                            ) : (
                              <>
                                <Send size={14} />
                                Resend Invitation
                              </>
                            )}
                          </button>
                        )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {addModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4">
          <div className="my-8 w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-100 px-6 py-5">
              <div>
                <h2 className="text-lg font-bold text-[#102A4C]">
                  Add Store Staff
                </h2>
                <p className="mt-1 text-xs text-gray-500">
                  {selectedStore?.name}
                </p>
              </div>

              <button
                type="button"
                onClick={closeAddModal}
                disabled={submitting}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateStaff}>
              <div className="max-h-[65vh] space-y-6 overflow-y-auto p-6">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#102A4C]">
                    Account Type
                  </label>

                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setAccountType("NEW");
                        setForm(emptyForm);
                      }}
                      className={`rounded-xl border p-4 text-left transition ${
                        accountType === "NEW"
                          ? "border-[#2878E5] bg-blue-50 ring-2 ring-blue-100"
                          : "border-gray-200 hover:bg-gray-50"
                      }`}
                    >
                      <p className="text-sm font-bold text-[#102A4C]">
                        New Account
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        Create a new staff login.
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setAccountType("EXISTING");
                        setForm(emptyForm);
                      }}
                      className={`rounded-xl border p-4 text-left transition ${
                        accountType === "EXISTING"
                          ? "border-[#2878E5] bg-blue-50 ring-2 ring-blue-100"
                          : "border-gray-200 hover:bg-gray-50"
                      }`}
                    >
                      <p className="text-sm font-bold text-[#102A4C]">
                        Existing Customer
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        Assign a registered customer.
                      </p>
                    </button>
                  </div>
                </div>

                {accountType === "NEW" && (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-sm font-medium text-gray-700">
                        First Name
                      </label>
                      <input
                        required
                        minLength={2}
                        maxLength={50}
                        value={form.firstName}
                        onChange={(event) =>
                          setForm((current) => ({
                            ...current,
                            firstName: event.target.value,
                          }))
                        }
                        className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#2878E5] focus:ring-4 focus:ring-blue-50"
                        placeholder="First name"
                      />
                    </div>

                    <div>
                      <label className="mb-1.5 block text-sm font-medium text-gray-700">
                        Last Name
                      </label>
                      <input
                        required
                        minLength={2}
                        maxLength={50}
                        value={form.lastName}
                        onChange={(event) =>
                          setForm((current) => ({
                            ...current,
                            lastName: event.target.value,
                          }))
                        }
                        className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#2878E5] focus:ring-4 focus:ring-blue-50"
                        placeholder="Last name"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="mb-1.5 block text-sm font-medium text-gray-700">
                        Email Address
                      </label>
                      <input
                        type="email"
                        required
                        value={form.email}
                        onChange={(event) =>
                          setForm((current) => ({
                            ...current,
                            email: event.target.value,
                          }))
                        }
                        className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#2878E5] focus:ring-4 focus:ring-blue-50"
                        placeholder="staff@example.com"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    {accountType === "NEW"
                      ? "Staff Phone Number"
                      : "Existing Customer Phone Number"}
                  </label>
                  <input
                    type="tel"
                    required
                    minLength={10}
                    maxLength={20}
                    value={form.phone}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        phone: event.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#2878E5] focus:ring-4 focus:ring-blue-50"
                    placeholder="09XXXXXXXXX"
                  />

                  {accountType === "EXISTING" && (
                    <p className="mt-2 text-xs text-gray-500">
                      The customer's existing password and account details will
                      not be changed.
                    </p>
                  )}
                </div>

                <div>
                  <div className="mb-3">
                    <h3 className="text-sm font-bold text-[#102A4C]">
                      Staff Permissions
                    </h3>
                    <p className="mt-1 text-xs text-gray-500">
                      Select the features this staff member can access.
                    </p>
                  </div>

                  <div className="space-y-4">
                    {permissionGroups.map((group) => (
                      <div
                        key={group.title}
                        className="rounded-xl border border-gray-100 p-4"
                      >
                        <h4 className="mb-3 text-sm font-bold text-[#102A4C]">
                          {group.title}
                        </h4>

                        <div className="grid gap-3 sm:grid-cols-2">
                          {group.permissions.map((permission) => (
                            <label
                              key={permission.key}
                              className="flex cursor-pointer items-center gap-2.5 text-sm text-gray-600"
                            >
                              <input
                                type="checkbox"
                                checked={selectedPermissions.includes(
                                  permission.key,
                                )}
                                onChange={() =>
                                  togglePermission(permission.key)
                                }
                                className="h-4 w-4 rounded border-gray-300 text-[#2878E5] focus:ring-[#2878E5]"
                              />
                              {permission.label}
                            </label>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>

                  <p className="mt-3 text-xs text-gray-500">
                    {selectedPermissions.length} permission(s) selected.
                  </p>
                </div>
              </div>

              <div className="flex flex-col-reverse justify-end gap-3 border-t border-gray-100 bg-[#F8FAFD] px-6 py-4 sm:flex-row">
                <button
                  type="button"
                  onClick={closeAddModal}
                  disabled={submitting}
                  className="rounded-xl border border-gray-200 bg-white px-5 py-2.5 text-sm font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={submitting || !selectedStoreId}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2878E5] px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {submitting ? (
                    <>
                      <Loader2 size={17} className="animate-spin" />
                      Creating...
                    </>
                  ) : (
                    <>
                      <Plus size={17} />
                      Add Staff
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
