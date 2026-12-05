
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  MapPin,
  Plus,
  Pencil,
  Trash2,
  Star,
  ArrowLeft,
  Loader2,
  X,
} from 'lucide-react'

const API_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api'


interface Address {
  id: string
  label: string | null
  type: 'HOME' | 'WORK' | 'OTHER'
  recipientName: string
  recipientPhone: string
  streetAddress: string
  landmark: string | null
  barangayId: string | null
  barangay: {
    id: string
    name: string
    municipalityId: string
    municipality: {
      id: string
      name: string
      province: string
    }
  } | null
  isDefault: boolean
}

interface Municipality {
  id: string
  name: string
  province: string
}

interface Barangay {
  id: string
  name: string
}


interface AddressForm {
  label: string
  type: 'HOME' | 'WORK' | 'OTHER'
  recipientName: string
  recipientPhone: string
  streetAddress: string
  municipalityId: string
  barangayId: string
  landmark: string
  isDefault: boolean
}

const emptyForm: AddressForm = {
  label: 'Home',
  type: 'HOME',
  recipientName: '',
  recipientPhone: '',
  streetAddress: '',
  municipalityId: '',
barangayId: '',
  landmark: '',
  isDefault: false,
}

export default function MyAddressesPage() {
  const [addresses, setAddresses] = useState<Address[]>([])
  const [form, setForm] = useState<AddressForm>(emptyForm)
  const [municipalities, setMunicipalities] = useState<Municipality[]>([])
  const [barangays, setBarangays] = useState<Barangay[]>([])
  const [loadingBarangays, setLoadingBarangays] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formOpen, setFormOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const token = localStorage.getItem('bayandrop_token')

  async function request(
    endpoint: string,
    options: RequestInit = {},
  ) {
    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
        ...options.headers,
      },
    })

    const result = await response.json()

    if (!response.ok) {
      throw new Error(result.message || 'Something went wrong')
    }

    return result
  }

  async function loadAddresses() {
    try {
      setLoading(true)
      setError('')

      const result = await request('/addresses')
      setAddresses(result.data.addresses)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to load addresses',
      )
    } finally {
      setLoading(false)
    }
  }

  async function loadMunicipalities() {
  try {
    const result = await request('/locations/municipalities')
    setMunicipalities(result.data.municipalities)
  } catch (err) {
    setError(
      err instanceof Error ? err.message : 'Unable to load municipalities',
    )
  }
}

async function loadBarangays(municipalityId: string) {
  try {
    setLoadingBarangays(true)
    setBarangays([])

    const result = await request(
      `/locations/municipalities/${municipalityId}/barangays`,
    )

    setBarangays(result.data.barangays)
  } catch (err) {
    setError(
      err instanceof Error ? err.message : 'Unable to load barangays',
    )
  } finally {
    setLoadingBarangays(false)
  }
}

useEffect(() => {
  void loadAddresses()
  void loadMunicipalities()
}, [])

function openAddForm() {
  setEditingId(null)

  const defaultMunicipalityId = municipalities[0]?.id || ''

  setForm({
    ...emptyForm,
    municipalityId: defaultMunicipalityId,
    barangayId: '',
    isDefault: addresses.length === 0,
  })

  setBarangays([])

  if (defaultMunicipalityId) {
    void loadBarangays(defaultMunicipalityId)
  }

  setFormOpen(true)
  setError('')
  setMessage('')
}

function openEditForm(address: Address) {
  const municipalityId = address.barangay?.municipalityId || ''

  setEditingId(address.id)

  setForm({
    label: address.label || '',
    type: address.type,
    recipientName: address.recipientName,
    recipientPhone: address.recipientPhone,
    streetAddress: address.streetAddress,
    landmark: address.landmark || '',
    municipalityId,
    barangayId: address.barangayId || '',
    isDefault: address.isDefault,
  })

  setBarangays([])

  if (municipalityId) {
    void loadBarangays(municipalityId)
  }

  setFormOpen(true)
  setError('')
  setMessage('')
}

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setSaving(true)
    setError('')
    setMessage('')

    try {
      const endpoint = editingId
        ? `/addresses/${editingId}`
        : '/addresses'

      const method = editingId ? 'PUT' : 'POST'

      await request(endpoint, {
        method,
        body: JSON.stringify({
        ...form,
        barangayId: form.barangayId || null,
        label: form.label || undefined,
        landmark: form.landmark || undefined,
        }),
      })

      setFormOpen(false)
      setEditingId(null)
      setForm(emptyForm)
      setMessage(
        editingId
          ? 'Address updated successfully.'
          : 'Address added successfully.',
      )

      await loadAddresses()
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to save address',
      )
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm('Are you sure you want to delete this address?')) {
      return
    }

    try {
      setError('')
      await request(`/addresses/${id}`, { method: 'DELETE' })
      setMessage('Address deleted successfully.')
      await loadAddresses()
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to delete address',
      )
    }
  }

  async function handleSetDefault(id: string) {
    try {
      setError('')
      await request(`/addresses/${id}/default`, {
        method: 'PATCH',
      })
      setMessage('Default address updated successfully.')
      await loadAddresses()
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to update default address',
      )
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-5xl px-4 py-10">
        <Link
          to="/account"
          className="inline-flex items-center gap-2 text-sm font-medium text-blue-700 hover:underline"
        >
          <ArrowLeft size={16} />
          Back to My Account
        </Link>

        <div className="mt-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              My Addresses
            </h1>
            <p className="mt-2 text-gray-500">
              Manage your delivery addresses.
            </p>
          </div>

          <button
            onClick={openAddForm}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-700 px-5 py-3 font-semibold text-white hover:bg-blue-800"
          >
            <Plus size={18} />
            Add Address
          </button>
        </div>

        {message && (
          <div className="mt-6 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
            {message}
          </div>
        )}

        {error && (
          <div className="mt-6 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {formOpen && (
          <section className="mt-8 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">
                {editingId ? 'Edit Address' : 'Add New Address'}
              </h2>

              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Address Label
                  </label>
                  <input
                    value={form.label}
                    onChange={(e) =>
                      setForm({ ...form, label: e.target.value })
                    }
                    placeholder="Home, Office, etc."
                    maxLength={50}
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Address Type
                  </label>
                  <select
                    value={form.type}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        type: e.target.value as AddressForm['type'],
                      })
                    }
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
                  >
                    <option value="HOME">Home</option>
                    <option value="WORK">Work</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
  <div>
    <label className="mb-2 block text-sm font-medium text-gray-700">
      Municipality
    </label>

    <select
      value={form.municipalityId}
      onChange={(e) => {
        const municipalityId = e.target.value

        setForm((current) => ({
          ...current,
          municipalityId,
          barangayId: '',
        }))

        if (municipalityId) {
          void loadBarangays(municipalityId)
        } else {
          setBarangays([])
        }
      }}
      required
      className="w-full rounded-lg border border-gray-300 px-4 py-3"
    >
      <option value="">Select Municipality</option>

      {municipalities.map((municipality) => (
        <option key={municipality.id} value={municipality.id}>
          {municipality.name}, {municipality.province}
        </option>
      ))}
    </select>
  </div>

  <div>
    <label className="mb-2 block text-sm font-medium text-gray-700">
      Barangay
    </label>

    <select
      value={form.barangayId}
      onChange={(e) =>
        setForm((current) => ({
          ...current,
          barangayId: e.target.value,
        }))
      }
      required
      disabled={!form.municipalityId || loadingBarangays}
      className="w-full rounded-lg border border-gray-300 px-4 py-3 disabled:bg-gray-100"
    >
      <option value="">
        {loadingBarangays ? 'Loading barangays...' : 'Select Barangay'}
      </option>

      {barangays.map((barangay) => (
        <option key={barangay.id} value={barangay.id}>
          {barangay.name}
        </option>
      ))}
    </select>
  </div>
</div>

              <div className="grid gap-5 sm:grid-cols-2">
                
                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Recipient Name
                  </label>
                  <input
                    required
                    minLength={2}
                    maxLength={100}
                    value={form.recipientName}
                    onChange={(e) =>
                      setForm({ ...form, recipientName: e.target.value })
                    }
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Mobile Number
                  </label>
                  <input
                    required
                    type="tel"
                    minLength={10}
                    maxLength={20}
                    value={form.recipientPhone}
                    onChange={(e) =>
                      setForm({ ...form, recipientPhone: e.target.value })
                    }
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Complete Street Address
                </label>
                <textarea
                  required
                  minLength={5}
                  maxLength={255}
                  rows={3}
                  value={form.streetAddress}
                  onChange={(e) =>
                    setForm({ ...form, streetAddress: e.target.value })
                  }
                  placeholder="House number, street, purok, barangay, municipality..."
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Landmark (Optional)
                </label>
                <input
                  value={form.landmark}
                  onChange={(e) =>
                    setForm({ ...form, landmark: e.target.value })
                  }
                  maxLength={255}
                  placeholder="Near school, church, barangay hall..."
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
                />
              </div>

              <label className="flex items-center gap-3 text-sm text-gray-700">
                <input
                  type="checkbox"
                  checked={form.isDefault}
                  onChange={(e) =>
                    setForm({ ...form, isDefault: e.target.checked })
                  }
                  className="h-4 w-4"
                />
                Set as my default delivery address
              </label>

              <div className="flex flex-wrap gap-3">
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-5 py-3 font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
                >
                  {saving && <Loader2 size={18} className="animate-spin" />}
                  {saving ? 'Saving...' : 'Save Address'}
                </button>

                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="rounded-lg border border-gray-300 px-5 py-3 font-medium text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
              </div>
            </form>
          </section>
        )}

        <section className="mt-8">
          {loading ? (
            <div className="flex items-center justify-center gap-2 py-16 text-gray-500">
              <Loader2 size={20} className="animate-spin" />
              Loading addresses...
            </div>
          ) : addresses.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
              <MapPin size={42} className="mx-auto text-gray-400" />
              <h2 className="mt-4 text-lg font-bold text-gray-900">
                No saved addresses yet
              </h2>
              <p className="mt-2 text-sm text-gray-500">
                Add your first delivery address to get started.
              </p>
              <button
                onClick={openAddForm}
                className="mt-6 rounded-lg bg-blue-700 px-5 py-3 font-semibold text-white hover:bg-blue-800"
              >
                Add Your First Address
              </button>
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2">
              {addresses.map((address) => (
                <article
                  key={address.id}
                  className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
                        <MapPin size={22} />
                      </div>
                      <div>
                        <h3 className="font-bold text-gray-900">
                          {address.label || address.type}
                        </h3>
                        <p className="text-xs text-gray-500">
                          {address.type}
                        </p>
                      </div>
                    </div>

                    {address.isDefault && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                        <Star size={13} />
                        Default
                      </span>
                    )}
                  </div>

               <div className="mt-5 space-y-1 text-sm">
                    <p className="font-semibold text-gray-900">
                        {address.recipientName}
                    </p>

                    <p className="text-gray-600">
                        {address.recipientPhone}
                    </p>

                    <p className="pt-2 text-gray-700">
                        {address.streetAddress}
                    </p>

                    {address.barangay && (
                        <p className="text-gray-500">
                        {address.barangay.name}, {address.barangay.municipality.name},{' '}
                        {address.barangay.municipality.province}
                        </p>
                    )}

                    {address.landmark && (
                        <p className="text-gray-500">
                        Landmark: {address.landmark}
                        </p>
                    )}
                    </div>
                  <div className="mt-6 flex flex-wrap gap-2 border-t border-gray-100 pt-4">
                    <button
                      onClick={() => openEditForm(address)}
                      className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium hover:bg-gray-50"
                    >
                      <Pencil size={15} />
                      Edit
                    </button>

                    {!address.isDefault && (
                      <button
                        onClick={() => handleSetDefault(address.id)}
                        className="inline-flex items-center gap-2 rounded-lg border border-blue-200 px-3 py-2 text-sm font-medium text-blue-700 hover:bg-blue-50"
                      >
                        <Star size={15} />
                        Set Default
                      </button>
                    )}

                    <button
                      onClick={() => handleDelete(address.id)}
                      className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
                    >
                      <Trash2 size={15} />
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
