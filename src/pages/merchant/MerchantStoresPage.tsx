import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from 'react'
import {
  Store,
  Plus,
  MapPin,
  Phone,
  Clock,
  CheckCircle2,
  AlertCircle,
  Loader2,
  RefreshCw,
  X,
  Pencil,
  ImagePlus,
  Upload,
  Building2,
  Ban,
  Search,
} from 'lucide-react'
import { apiRequest, getAssetUrl } from '../../services/api'
import { useToast } from '../../components/ui/ToastProvider'

interface MerchantStore {
  id: string
  merchantId: string
  name: string
  slug: string
  logo: string | null
  coverImage: string | null
  description: string | null
  phone: string | null
  address: string
  latitude: number | null
  longitude: number | null
  status: 'PENDING' | 'ACTIVE' | 'INACTIVE' | 'SUSPENDED'
  createdAt: string
}

interface StoresResponse {
  success: boolean
  data: {
    stores: MerchantStore[]
  }
}

interface CreateStoreResponse {
  success: boolean
  message: string
  data: {
    store: MerchantStore
  }
}

interface PSGCProvince {
  code: string
  name: string
  region: string
}

interface PSGCMunicipality {
  code: string
  name: string
  type: string
  province: string
  region: string
}

interface PSGCBarangay {
  code: string
  name: string
  province: string
  city_municipality: string
  region: string
}

interface PSGCResponse<T> {
  success: boolean
  data: {
    [key: string]: T[]
  }
}

const initialForm = {
  name: '',
  description: '',
  phone: '',
}

const statusStyles: Record<MerchantStore['status'], string> = {
  PENDING: 'bg-amber-50 text-amber-700 ring-amber-200',
  ACTIVE: 'bg-blue-50 text-blue-700 ring-blue-200',
  INACTIVE: 'bg-gray-100 text-gray-600 ring-gray-200',
  SUSPENDED: 'bg-red-50 text-red-700 ring-red-200',
}

const inputClass =
  'w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-[#102A4C] outline-none transition placeholder:text-gray-400 focus:border-[#2878E5] focus:ring-4 focus:ring-blue-50'

export default function MerchantStoresPage() {
  const [stores, setStores] = useState<MerchantStore[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  const [modalOpen, setModalOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [search, setSearch] = useState('')

  const [form, setForm] = useState(initialForm)
  const [provinces, setProvinces] = useState<PSGCProvince[]>([])
const [municipalities, setMunicipalities] = useState<PSGCMunicipality[]>([])
const [barangays, setBarangays] = useState<PSGCBarangay[]>([])

const [selectedProvince, setSelectedProvince] = useState('')
const [selectedMunicipality, setSelectedMunicipality] = useState('')
const [selectedBarangay, setSelectedBarangay] = useState('')
const [streetAddress, setStreetAddress] = useState('')
const [landmark, setLandmark] = useState('')
const [permitNumber, setPermitNumber] = useState('')
const [newStorePermit, setNewStorePermit] = useState<File | null>(null)
const [createdStorePendingPermit, setCreatedStorePendingPermit] =
  useState<MerchantStore | null>(null)

const [loadingProvinces, setLoadingProvinces] = useState(false)
const [loadingMunicipalities, setLoadingMunicipalities] = useState(false)
const [loadingBarangays, setLoadingBarangays] = useState(false)
  const [createLocation, setCreateLocation] = useState({
    latitude: null as number | null,
    longitude: null as number | null,
  })

  const [gettingCreateLocation, setGettingCreateLocation] = useState(false)
  const [newStoreLogo, setNewStoreLogo] = useState<File | null>(null)
  const [newStoreCover, setNewStoreCover] = useState<File | null>(null)
  const [gettingLocation, setGettingLocation] = useState(false)
  const { toast } = useToast()
  const [editingStore, setEditingStore] =
    useState<MerchantStore | null>(null)

  const [editForm, setEditForm] = useState({
  description: '',
  phone: '',
  address: '',
  latitude: null as number | null,
  longitude: null as number | null,
})

  const [savingEdit, setSavingEdit] = useState(false)

  const [uploadingImage, setUploadingImage] = useState<
    'logo' | 'coverImage' | null
  >(null)

  const loadStores = useCallback(async (showLoader = true) => {
    if (showLoader) setLoading(true)
    else setRefreshing(true)

    setError('')

    try {
      const response = await apiRequest<StoresResponse>(
        '/merchant/stores',
      )

      setStores(response.data.stores)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to load your stores.',
      )
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  useEffect(() => {
    void loadStores()
  }, [loadStores])
  
  useEffect(() => {
  let cancelled = false

  async function loadProvinces() {
    setLoadingProvinces(true)

    try {
      const response = await apiRequest<PSGCResponse<PSGCProvince>>(
        '/locations/provinces',
      )

      if (!cancelled) {
        setProvinces(response.data.provinces ?? [])
      }
    } catch (err) {
      if (!cancelled) {
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load provinces.',
        )
      }
    } finally {
      if (!cancelled) {
        setLoadingProvinces(false)
      }
    }
  }

  void loadProvinces()

  return () => {
    cancelled = true
  }
}, [])

useEffect(() => {
  let cancelled = false

  setMunicipalities([])
  setBarangays([])
  setSelectedMunicipality('')
  setSelectedBarangay('')

  if (!selectedProvince) return

  async function loadMunicipalities() {
    setLoadingMunicipalities(true)

    try {
      const response = await apiRequest<
        PSGCResponse<PSGCMunicipality>
      >(`/locations/provinces/${selectedProvince}/municipalities`)

      if (!cancelled) {
        setMunicipalities(response.data.municipalities ?? [])
      }
    } catch (err) {
      if (!cancelled) {
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load municipalities.',
        )
      }
    } finally {
      if (!cancelled) {
        setLoadingMunicipalities(false)
      }
    }
  }

  void loadMunicipalities()

  return () => {
    cancelled = true
  }
}, [selectedProvince])

useEffect(() => {
  let cancelled = false

  setBarangays([])
  setSelectedBarangay('')

  if (!selectedMunicipality) return

  async function loadBarangays() {
    setLoadingBarangays(true)

    try {
      const response = await apiRequest<
        PSGCResponse<PSGCBarangay>
      >(`/locations/municipalities/${selectedMunicipality}/barangays`)

      if (!cancelled) {
        setBarangays(response.data.barangays ?? [])
      }
    } catch (err) {
      if (!cancelled) {
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load barangays.',
        )
      }
    } finally {
      if (!cancelled) {
        setLoadingBarangays(false)
      }
    }
  }

  void loadBarangays()

  return () => {
    cancelled = true
  }
}, [selectedMunicipality])

  function updateField(
    field: keyof typeof initialForm,
    value: string,
  ) {
    setForm((current) => ({ ...current, [field]: value }))
  }

  
async function handleCreateStore(e: FormEvent<HTMLFormElement>) {
  e.preventDefault()
  setError('')
  setSuccess('')

  const validateImage = (file: File | null) => {
    if (!file) return true

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Only JPG, PNG, and WebP images are allowed.')
      return false
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('Image size must not exceed 5 MB.')
      return false
    }

    return true
  }

  if (!validateImage(newStoreLogo) || !validateImage(newStoreCover)) {
    return
  }

 if (!newStorePermit) {
  toast.warning(
    'Please upload your business permit document.',
    'Business Permit Required',
  )
  return
}

  if (
    !createdStorePendingPermit &&
    (!selectedProvince ||
      !selectedMunicipality ||
      !selectedBarangay ||
      !streetAddress.trim() ||
      !permitNumber.trim())
  ) {
    setError('Please complete all required store and location fields.')
    return
  }

  setSubmitting(true)

  try {
    let targetStore = createdStorePendingPermit
    let createMessage = ''

    // Create the Store only once.
    // If permit upload previously failed, reuse the existing Store.
    if (!targetStore) {
      const response = await apiRequest<CreateStoreResponse>(
        '/merchant/stores',
        {
          method: 'POST',
          body: JSON.stringify({
            name: form.name.trim(),
            description: form.description.trim(),
            phone: form.phone.trim(),
            provinceCode: selectedProvince,
            municipalityCode: selectedMunicipality,
            barangayCode: selectedBarangay,
            streetAddress: streetAddress.trim(),
            landmark: landmark.trim(),
            permitNumber: permitNumber.trim(),
            latitude: createLocation.latitude,
            longitude: createLocation.longitude,
          }),
        },
      )

      targetStore = response.data.store
      createMessage = response.message || 'Store application created.'

      setCreatedStorePendingPermit(targetStore)
      setStores((current) => [
        targetStore!,
        ...current.filter((store) => store.id !== targetStore!.id),
      ])
    }

    // Upload the required business permit.
    const permitData = new FormData()
    permitData.append('document', newStorePermit)

    await apiRequest(
      `/merchant/stores/${targetStore.id}/permit`,
      {
        method: 'POST',
        body: permitData,
      },
    )

    // Permit upload succeeded. Clear the retry state.
    setCreatedStorePendingPermit(null)

    // Upload optional store images.
    const uploads: Promise<unknown>[] = []

    if (newStoreLogo) {
      const logoData = new FormData()
      logoData.append('image', newStoreLogo)

      uploads.push(
        apiRequest(
          `/merchant/stores/${targetStore.id}/logo`,
          {
            method: 'POST',
            body: logoData,
          },
        ),
      )
    }

    if (newStoreCover) {
      const coverData = new FormData()
      coverData.append('image', newStoreCover)

      uploads.push(
        apiRequest(
          `/merchant/stores/${targetStore.id}/coverImage`,
          {
            method: 'POST',
            body: coverData,
          },
        ),
      )
    }

    const uploadResults = await Promise.allSettled(uploads)

    const failedUploads = uploadResults.filter(
      (result) => result.status === 'rejected',
    ).length

    // Reset the form after the required permit has uploaded.
    setForm(initialForm)
    setSelectedProvince('')
    setSelectedMunicipality('')
    setSelectedBarangay('')
    setStreetAddress('')
    setLandmark('')
    setPermitNumber('')
    setNewStorePermit(null)
    setNewStoreLogo(null)
    setNewStoreCover(null)

    setCreateLocation({
      latitude: null,
      longitude: null,
    })

    setModalOpen(false)

    if (failedUploads > 0) {
      setSuccess(
        'Store application and business permit submitted. However, one or more optional images could not be uploaded.',
      )
      setError('You can upload the missing images from Store Management.')
    } else {
      setSuccess(
        createMessage
          ? `${createMessage} Business permit uploaded successfully.`
          : 'Business permit uploaded successfully.',
      )
    }

    await loadStores(false)
  } catch (err) {
    setError(
      err instanceof Error
        ? err.message
        : 'Unable to complete store application.',
    )
  } finally {
    setSubmitting(false)
  }
}

  function openEditStore(store: MerchantStore) {
    setEditingStore(store)
  setEditForm({
    description: store.description || '',
    phone: store.phone || '',
    address: store.address || '',
    latitude: store.latitude ?? null,
    longitude: store.longitude ?? null,
  })

    setError('')
    setSuccess('')
  }

  async function handleUpdateStore(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()

    if (!editingStore) return

    setError('')
    setSuccess('')
    setSavingEdit(true)

    try {
      await apiRequest(
        `/merchant/stores/${editingStore.id}`,
        {
          method: 'PATCH',
          body: JSON.stringify({
            description: editForm.description.trim(),
            phone: editForm.phone.trim(),
            address: editForm.address.trim(),
            latitude: editForm.latitude,
            longitude: editForm.longitude,
          }),
        },
      )

      setEditingStore(null)
      setSuccess('Store details updated successfully.')

      await loadStores(false)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to update store.',
      )
    } finally {
      setSavingEdit(false)
    }
  }

  function handleGetCreateLocation() {
  if (!navigator.geolocation) {
    setError('Geolocation is not supported by this browser.')
    return
  }

  setGettingCreateLocation(true)
  setError('')

  navigator.geolocation.getCurrentPosition(
    (position) => {
      setCreateLocation({
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      })

      setGettingCreateLocation(false)
    },
    (error) => {
      setGettingCreateLocation(false)

      setError(
        error.code === error.PERMISSION_DENIED
          ? 'Location permission denied. Please allow location access.'
          : 'Unable to get your current location. Please try again.',
      )
    },
    {
      enableHighAccuracy: true,
      timeout: 15000,
      maximumAge: 0,
    },
  )
}

  async function handleStoreImageUpload(
    store: MerchantStore,
    imageType: 'logo' | 'coverImage',
    file: File,
  ) {
    setError('')
    setSuccess('')

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Only JPG, PNG, and WebP images are allowed.')
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('Image size must not exceed 5 MB.')
      return
    }

    setUploadingImage(imageType)

    try {
      const formData = new FormData()
      formData.append('image', file)

      await apiRequest(
        `/merchant/stores/${store.id}/${imageType}`,
        {
          method: 'POST',
          body: formData,
        },
      )

      setSuccess(
        imageType === 'logo'
          ? 'Store logo uploaded successfully.'
          : 'Store cover image uploaded successfully.',
      )

      await loadStores(false)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to upload store image.',
      )
    } finally {
      setUploadingImage(null)
    }
  }

  const activeCount = stores.filter(
    (store) => store.status === 'ACTIVE',
  ).length

  const pendingCount = stores.filter(
    (store) => store.status === 'PENDING',
  ).length

  const inactiveCount = stores.filter(
    (store) =>
      store.status === 'INACTIVE' || store.status === 'SUSPENDED',
  ).length

  const filteredStores = stores.filter((store) => {
    const query = search.toLowerCase().trim()

    if (!query) return true

    return (
      store.name.toLowerCase().includes(query) ||
      store.address.toLowerCase().includes(query) ||
      (store.phone || '').toLowerCase().includes(query) ||
      store.status.toLowerCase().includes(query)
    )
  })

  function handleGetCurrentLocation() {
  if (!navigator.geolocation) {
    setError('Geolocation is not supported by this browser.')
    return
  }

  setGettingLocation(true)
  setError('')

  navigator.geolocation.getCurrentPosition(
    (position) => {
      setEditForm((current) => ({
        ...current,
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      }))

      setGettingLocation(false)
      setSuccess('Store GPS location captured successfully.')
    },
    (error) => {
      setGettingLocation(false)

      setError(
        error.code === error.PERMISSION_DENIED
          ? 'Location permission denied. Please allow location access.'
          : 'Unable to get your current location. Please try again.',
      )
    },
    {
      enableHighAccuracy: true,
      timeout: 15000,
      maximumAge: 0,
    },
  )
}

  return (
    <div className="min-h-screen bg-[#F5F8FC]">
      <div className="mx-auto max-w-[1500px] px-4 py-6 sm:px-6 lg:px-8">

        {/* Page Header */}
        <div className="mb-7 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-[#2878E5]">
              <span>MOVO GO</span>
              <span className="text-gray-300">/</span>
              <span>Merchant Workspace</span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-[#102A4C] sm:text-3xl">
              My Stores
            </h1>

            <p className="mt-1.5 text-sm text-gray-500">
              Manage your business locations and store information.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void loadStores(false)}
              disabled={refreshing || loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-[#102A4C] shadow-sm transition hover:bg-gray-50 disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={refreshing ? 'animate-spin' : ''}
              />
              Refresh
            </button>

            <button
              type="button"
              onClick={() => {
                setError('')
                setSuccess('')
                setModalOpen(true)
              }}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2878E5] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1D65C4]"
            >
              <Plus size={18} />
              Create Store
            </button>
          </div>
        </div>

        {/* Notifications */}
        {success && (
          <div className="mb-5 flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-800">
            <CheckCircle2 size={19} className="mt-0.5 shrink-0" />
            <p>{success}</p>
            <button
              type="button"
              onClick={() => setSuccess('')}
              className="ml-auto text-blue-500 hover:text-blue-800"
              aria-label="Dismiss success message"
            >
              <X size={17} />
            </button>
          </div>
        )}

        {error && (
          <div className="mb-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={19} className="mt-0.5 shrink-0" />
            <p>{error}</p>
            <button
              type="button"
              onClick={() => setError('')}
              className="ml-auto text-red-500 hover:text-red-800"
              aria-label="Dismiss error message"
            >
              <X size={17} />
            </button>
          </div>
        )}

        {/* Summary Cards */}
        <div className="mb-6 grid grid-cols-2 gap-4 xl:grid-cols-4">
          <SummaryCard
            label="Total Stores"
            value={stores.length}
            icon={Building2}
            accent="blue"
            description="All registered stores"
          />

          <SummaryCard
            label="Active Stores"
            value={activeCount}
            icon={CheckCircle2}
            accent="blue"
            description="Approved and active"
          />

          <SummaryCard
            label="Pending Approval"
            value={pendingCount}
            icon={Clock}
            accent="orange"
            description="Awaiting admin review"
          />

          <SummaryCard
            label="Inactive Stores"
            value={inactiveCount}
            icon={Ban}
            accent="gray"
            description="Inactive or suspended"
          />
        </div>

        {/* Store Management Table */}
        <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">

          <div className="flex flex-col justify-between gap-4 border-b border-gray-100 p-5 sm:flex-row sm:items-center sm:px-6">
            <div>
              <h2 className="text-lg font-bold text-[#102A4C]">
                Store Management
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                {filteredStores.length} of {stores.length} stores displayed
              </p>
            </div>

            <div className="relative w-full sm:max-w-xs">
              <Search
                size={17}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search store, address..."
                className="w-full rounded-xl border border-gray-200 bg-[#F8FAFD] py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-[#2878E5] focus:ring-4 focus:ring-blue-50"
              />
            </div>
          </div>

          {loading ? (
            <div className="flex min-h-72 items-center justify-center">
              <div className="text-center">
                <Loader2
                  className="mx-auto mb-3 animate-spin text-[#2878E5]"
                  size={32}
                />
                <p className="text-sm text-gray-500">
                  Loading your stores...
                </p>
              </div>
            </div>
          ) : stores.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50">
                <Store size={30} className="text-[#2878E5]" />
              </div>

              <h3 className="text-lg font-bold text-[#102A4C]">
                No stores yet
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
                Create your first store to start building your business on
                MOVO GO.
              </p>

              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#2878E5] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#1D65C4]"
              >
                <Plus size={18} />
                Create Your First Store
              </button>
            </div>
          ) : filteredStores.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <Search size={30} className="mx-auto mb-3 text-gray-300" />
              <h3 className="font-semibold text-[#102A4C]">
                No matching stores
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                Try another store name, address, or status.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1050px] text-left">
                <thead>
                  <tr className="border-b border-gray-100 bg-[#F8FAFD]">
                    <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-gray-500">
                      Store
                    </th>
                    <th className="px-5 py-4 text-[11px] font-bold uppercase tracking-wider text-gray-500">
                      Contact
                    </th>
                    <th className="px-5 py-4 text-[11px] font-bold uppercase tracking-wider text-gray-500">
                      Address
                    </th>
                    <th className="px-5 py-4 text-[11px] font-bold uppercase tracking-wider text-gray-500">
                      Created
                    </th>
                    <th className="px-5 py-4 text-[11px] font-bold uppercase tracking-wider text-gray-500">
                      Status
                    </th>
                    <th className="px-6 py-4 text-right text-[11px] font-bold uppercase tracking-wider text-gray-500">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {filteredStores.map((store) => (
                    <tr
                      key={store.id}
                      className="transition hover:bg-[#F8FAFD]"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-gray-100 bg-blue-50">
                            {store.logo ? (
                              <img
                                src={getAssetUrl(store.logo)}
                                alt={`${store.name} logo`}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <Store size={22} className="text-[#2878E5]" />
                            )}
                          </div>

                          <div className="min-w-0 max-w-[220px]">
                            <p className="truncate text-sm font-bold text-[#102A4C]">
                              {store.name}
                            </p>
                            <p className="mt-1 truncate text-xs text-gray-400">
                              {store.slug}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        {store.phone ? (
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <Phone size={14} className="shrink-0 text-gray-400" />
                            {store.phone}
                          </div>
                        ) : (
                          <span className="text-xs text-gray-400">
                            Not provided
                          </span>
                        )}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex max-w-[230px] items-start gap-2">
                          <MapPin
                            size={15}
                            className="mt-0.5 shrink-0 text-gray-400"
                          />
                          <span className="line-clamp-2 text-sm text-gray-600">
                            {store.address}
                          </span>
                        </div>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4">
                        <p className="text-sm font-medium text-gray-700">
                          {new Date(store.createdAt).toLocaleDateString()}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-[11px] font-bold ring-1 ring-inset ${statusStyles[store.status]}`}
                        >
                          <span className="h-1.5 w-1.5 rounded-full bg-current" />
                          {store.status}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => openEditStore(store)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-[#102A4C] transition hover:border-[#2878E5] hover:bg-blue-50 hover:text-[#2878E5]"
                          >
                            <Pencil size={14} />
                            Edit
                          </button>

                          <div className="flex items-center gap-1">
                            <label
                              title="Upload store logo"
                              className={`flex cursor-pointer items-center justify-center rounded-lg border border-gray-200 p-2 text-gray-500 transition hover:border-[#2878E5] hover:bg-blue-50 hover:text-[#2878E5] ${
                                uploadingImage !== null
                                  ? 'pointer-events-none opacity-40'
                                  : ''
                              }`}
                            >
                              <ImagePlus size={16} />
                              <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                className="hidden"
                                disabled={uploadingImage !== null}
                                onChange={(e) => {
                                  const file = e.target.files?.[0]
                                  if (file) {
                                    void handleStoreImageUpload(
                                      store,
                                      'logo',
                                      file,
                                    )
                                  }
                                  e.target.value = ''
                                }}
                              />
                            </label>

                            <label
                              title="Upload store cover"
                              className={`flex cursor-pointer items-center justify-center rounded-lg border border-gray-200 p-2 text-gray-500 transition hover:border-[#2878E5] hover:bg-blue-50 hover:text-[#2878E5] ${
                                uploadingImage !== null
                                  ? 'pointer-events-none opacity-40'
                                  : ''
                              }`}
                            >
                              <Upload size={16} />
                              <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                className="hidden"
                                disabled={uploadingImage !== null}
                                onChange={(e) => {
                                  const file = e.target.files?.[0]
                                  if (file) {
                                    void handleStoreImageUpload(
                                      store,
                                      'coverImage',
                                      file,
                                    )
                                  }
                                  e.target.value = ''
                                }}
                              />
                            </label>
                          </div>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {!loading && stores.length > 0 && (
            <div className="flex flex-col justify-between gap-2 border-t border-gray-100 bg-[#F8FAFD] px-5 py-3 text-xs text-gray-500 sm:flex-row sm:items-center sm:px-6">
              <span>
                Showing {filteredStores.length} of {stores.length} stores
              </span>
              <span>Store management · MOVO GO Merchant Center</span>
            </div>
          )}
        </section>
      </div>

      {/* Create Store Modal */}
      {modalOpen && (
        <Modal
          title="Create New Store"
          description="Submit your business information for admin approval."
          onClose={() => setModalOpen(false)}
          closeDisabled={submitting}
        >
          <form onSubmit={handleCreateStore} className="space-y-4 p-6">
            <FormField label="Store Name">
              <input
                value={form.name}
                onChange={(e) => updateField('name', e.target.value)}
                required
                minLength={2}
                maxLength={100}
                placeholder="e.g. Ragay Fresh Market"
                className={inputClass}
              />
            </FormField>

            <FormField label="Store Description (Optional)">
              <textarea
                value={form.description}
                onChange={(e) =>
                  updateField('description', e.target.value)
                }
                maxLength={1000}
                rows={3}
                placeholder="Tell customers about your store..."
                className={inputClass}
              />
            </FormField>

            <FormField label="Store Phone (Optional)">
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => updateField('phone', e.target.value)}
                minLength={10}
                maxLength={20}
                placeholder="09XXXXXXXXX"
                className={inputClass}
              />
            </FormField>

            <FormField label="Province">
            <select
              value={selectedProvince}
              onChange={(e) => setSelectedProvince(e.target.value)}
              required
              className={inputClass}
            >
              <option value="">
                {loadingProvinces ? 'Loading provinces...' : 'Select Province'}
              </option>
              {provinces.map((province) => (
                <option key={province.code} value={province.code}>
                  {province.name}
                </option>
              ))}
            </select>
          </FormField>

          <FormField label="Municipality / City">
            <select
              value={selectedMunicipality}
              onChange={(e) => setSelectedMunicipality(e.target.value)}
              required
              disabled={!selectedProvince || loadingMunicipalities}
              className={inputClass}
            >
              <option value="">
                {loadingMunicipalities
                  ? 'Loading municipalities...'
                  : 'Select Municipality / City'}
              </option>
              {municipalities.map((municipality) => (
                <option key={municipality.code} value={municipality.code}>
                  {municipality.name}
                </option>
              ))}
            </select>
          </FormField>

          <FormField label="Barangay">
            <select
              value={selectedBarangay}
              onChange={(e) => setSelectedBarangay(e.target.value)}
              required
              disabled={!selectedMunicipality || loadingBarangays}
              className={inputClass}
            >
              <option value="">
                {loadingBarangays ? 'Loading barangays...' : 'Select Barangay'}
              </option>
              {barangays.map((barangay) => (
                <option key={barangay.code} value={barangay.code}>
                  {barangay.name}
                </option>
              ))}
            </select>
          </FormField>

          <FormField label="Street Address">
            <input
              type="text"
              value={streetAddress}
              onChange={(e) => setStreetAddress(e.target.value)}
              required
              minLength={3}
              maxLength={255}
              placeholder="House No., Street, Purok or Sitio"
              className={inputClass}
            />
          </FormField>

          <FormField label="Landmark (Optional)">
            <input
              type="text"
              value={landmark}
              onChange={(e) => setLandmark(e.target.value)}
              maxLength={255}
              placeholder="Near school, church, market, etc."
              className={inputClass}
            />
          </FormField>

          <div className="border-t border-gray-100 pt-5">
            <h3 className="mb-4 text-sm font-bold text-[#102A4C]">
              Business Permit Information
            </h3>

            <FormField label="Business Permit Number">
              <input
                type="text"
                value={permitNumber}
                onChange={(e) => setPermitNumber(e.target.value)}
                required
                maxLength={100}
                placeholder="Enter your business permit number"
                className={inputClass}
              />
            </FormField>
            <div className="mt-4">
            <label className="mb-2 block text-sm font-semibold text-[#102A4C]">
              Business Permit Document
              <span className="ml-1 text-red-500">*</span>
            </label>

            <label className="flex min-h-32 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-200 bg-[#F8FAFD] p-4 text-center transition hover:border-[#2878E5] hover:bg-blue-50">
              {newStorePermit ? (
                <>
                  <CheckCircle2 size={27} className="mb-2 text-blue-600" />
                  <span className="text-sm font-semibold text-[#102A4C]">
                    {newStorePermit.name}
                  </span>
                  <span className="mt-1 text-xs text-gray-400">
                    Click to change document
                  </span>
                </>
              ) : (
                <>
                  <Upload size={27} className="mb-2 text-[#2878E5]" />
                  <span className="text-sm font-semibold text-[#102A4C]">
                    Upload Business Permit
                  </span>
                  <span className="mt-1 text-xs text-gray-400">
                    PDF, JPG, PNG or WebP · Maximum 10 MB
                  </span>
                </>
              )}

              <input
                type="file"
                accept="application/pdf,image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0]

                  if (!file) return

                  const allowedTypes = [
                    'application/pdf',
                    'image/jpeg',
                    'image/png',
                    'image/webp',
                  ]

                  if (!allowedTypes.includes(file.type)) {
                    setError('Only PDF, JPG, PNG, and WebP documents are allowed.')
                    setNewStorePermit(null)
                  } else if (file.size > 10 * 1024 * 1024) {
                    setError('Business permit document must not exceed 10 MB.')
                    setNewStorePermit(null)
                  } else {
                    setError('')
                    setNewStorePermit(file)
                  }

                  e.target.value = ''
                }}
              />
            </label>

            <p className="mt-2 text-xs text-gray-500">
              Upload a clear and readable copy of your store's business permit.
              This document will only be accessible to authorized administrators.
            </p>
          </div>
          </div>

          <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-4 space-y-4">
            <div>
              <h3 className="text-sm font-bold text-[#102A4C]">
                Store GPS Location
              </h3>
              <p className="mt-1 text-xs text-gray-500">
                Set your exact store location so riders can navigate directly to your store.
              </p>
            </div>

            <button
              type="button"
              onClick={handleGetCreateLocation}
              disabled={gettingCreateLocation}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#102A4C] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#183D68] disabled:opacity-60"
            >
              {gettingCreateLocation ? (
                <Loader2 size={17} className="animate-spin" />
              ) : (
                <MapPin size={17} />
              )}

              {gettingCreateLocation
                ? 'Getting Location...'
                : 'Use My Current Location'}
            </button>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <FormField label="Latitude">
                <input
                  type="number"
                  step="any"
                  value={createLocation.latitude ?? ''}
                  onChange={(e) =>
                    setCreateLocation((current) => ({
                      ...current,
                      latitude:
                        e.target.value === '' ? null : Number(e.target.value),
                    }))
                  }
                  placeholder="Latitude"
                  className={inputClass}
                />
              </FormField>

              <FormField label="Longitude">
                <input
                  type="number"
                  step="any"
                  value={createLocation.longitude ?? ''}
                  onChange={(e) =>
                    setCreateLocation((current) => ({
                      ...current,
                      longitude:
                        e.target.value === '' ? null : Number(e.target.value),
                    }))
                  }
                  placeholder="Longitude"
                  className={inputClass}
                />
              </FormField>
            </div>

            <p className="text-xs text-gray-500">
              {createLocation.latitude !== null &&
              createLocation.longitude !== null
                ? 'GPS coordinates captured successfully.'
                : 'No GPS coordinates set. You can capture or enter them manually.'}
            </p>
          </div>


            {/* Store Images */}
            <div className="grid grid-cols-1 gap-4 border-t border-gray-100 pt-5 sm:grid-cols-2">
              {/* Store Logo */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#102A4C]">
                  Store Logo
                </label>

                <label className="flex min-h-32 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-200 bg-[#F8FAFD] p-4 text-center transition hover:border-[#2878E5] hover:bg-blue-50">
                  {newStoreLogo ? (
                    <>
                      <CheckCircle2 size={25} className="mb-2 text-blue-600" />
                      <span className="text-sm font-semibold text-[#102A4C]">
                        {newStoreLogo.name}
                      </span>
                      <span className="mt-1 text-xs text-gray-400">
                        Click to change logo
                      </span>
                    </>
                  ) : (
                    <>
                      <ImagePlus size={27} className="mb-2 text-[#2878E5]" />
                      <span className="text-sm font-semibold text-[#102A4C]">
                        Upload Logo
                      </span>
                      <span className="mt-1 text-xs text-gray-400">
                        JPG, PNG or WebP · Max 5 MB
                      </span>
                    </>
                  )}

                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0]

                      if (file) {
                        if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
                          setError('Only JPG, PNG, and WebP images are allowed.')
                        } else if (file.size > 5 * 1024 * 1024) {
                          setError('Image size must not exceed 5 MB.')
                        } else {
                          setError('')
                          setNewStoreLogo(file)
                        }
                      }

                      e.target.value = ''
                    }}
                  />
                </label>
              </div>

              {/* Store Cover */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#102A4C]">
                  Store Cover
                </label>

                <label className="flex min-h-32 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-200 bg-[#F8FAFD] p-4 text-center transition hover:border-[#2878E5] hover:bg-blue-50">
                  {newStoreCover ? (
                    <>
                      <CheckCircle2 size={25} className="mb-2 text-blue-600" />
                      <span className="text-sm font-semibold text-[#102A4C]">
                        {newStoreCover.name}
                      </span>
                      <span className="mt-1 text-xs text-gray-400">
                        Click to change cover
                      </span>
                    </>
                  ) : (
                    <>
                      <ImagePlus size={27} className="mb-2 text-[#2878E5]" />
                      <span className="text-sm font-semibold text-[#102A4C]">
                        Upload Store Cover
                      </span>
                      <span className="mt-1 text-xs text-gray-400">
                        JPG, PNG or WebP · Max 5 MB
                      </span>
                    </>
                  )}

                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0]

                      if (file) {
                        if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
                          setError('Only JPG, PNG, and WebP images are allowed.')
                        } else if (file.size > 5 * 1024 * 1024) {
                          setError('Image size must not exceed 5 MB.')
                        } else {
                          setError('')
                          setNewStoreCover(file)
                        }
                      }

                      e.target.value = ''
                    }}
                  />
                </label>
              </div>
            </div>


            <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                disabled={submitting}
                className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2878E5] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#1D65C4] disabled:opacity-60"
              >
                {submitting && (
                  <Loader2 size={17} className="animate-spin" />
                )}
                {submitting ? 'Submitting...' : 'Submit Store Application'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Edit Store Modal */}
      {editingStore && (
        <Modal
          title="Edit Store Details"
          description={`Update information for ${editingStore.name}.`}
          onClose={() => setEditingStore(null)}
          closeDisabled={savingEdit}
        >
          <form onSubmit={handleUpdateStore} className="space-y-4 p-6">
            <FormField label="Store Description">
              <textarea
                value={editForm.description}
                onChange={(e) =>
                  setEditForm((current) => ({
                    ...current,
                    description: e.target.value,
                  }))
                }
                maxLength={1000}
                rows={3}
                placeholder="Tell customers about your store..."
                className={inputClass}
              />
            </FormField>

            <FormField label="Store Phone">
              <input
                type="tel"
                value={editForm.phone}
                onChange={(e) =>
                  setEditForm((current) => ({
                    ...current,
                    phone: e.target.value,
                  }))
                }
                minLength={10}
                maxLength={20}
                placeholder="09XXXXXXXXX"
                className={inputClass}
              />
            </FormField>

            <FormField label="Store Address">
              <textarea
                value={editForm.address}
                onChange={(e) =>
                  setEditForm((current) => ({
                    ...current,
                    address: e.target.value,
                  }))
                }
                required
                minLength={5}
                maxLength={255}
                rows={2}
                placeholder="Street, Barangay, Municipality, Province"
                className={inputClass}
              />
            </FormField>

            <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-4 space-y-4">
            <div>
              <h3 className="text-sm font-bold text-[#102A4C]">
                Store GPS Location
              </h3>
              <p className="mt-1 text-xs text-gray-500">
                Set your exact store location so riders can navigate directly to your store.
              </p>
            </div>

            <button
              type="button"
              onClick={handleGetCurrentLocation}
              disabled={gettingLocation}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#102A4C] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#183D68] disabled:opacity-60"
            >
              {gettingLocation ? (
                <Loader2 size={17} className="animate-spin" />
              ) : (
                <MapPin size={17} />
              )}

              {gettingLocation
                ? 'Getting Location...'
                : 'Use My Current Location'}
            </button>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <FormField label="Latitude">
                <input
                  type="number"
                  step="any"
                  value={editForm.latitude ?? ''}
                  onChange={(e) =>
                    setEditForm((current) => ({
                      ...current,
                      latitude:
                        e.target.value === '' ? null : Number(e.target.value),
                    }))
                  }
                  placeholder="e.g. 13.8185"
                  className={inputClass}
                />
              </FormField>

              <FormField label="Longitude">
                <input
                  type="number"
                  step="any"
                  value={editForm.longitude ?? ''}
                  onChange={(e) =>
                    setEditForm((current) => ({
                      ...current,
                      longitude:
                        e.target.value === '' ? null : Number(e.target.value),
                    }))
                  }
                  placeholder="e.g. 122.7920"
                  className={inputClass}
                />
              </FormField>
            </div>

            <p className="text-xs text-gray-500">
              {editForm.latitude !== null && editForm.longitude !== null
                ? 'GPS coordinates are set.'
                : 'No GPS coordinates set. You can capture or enter them manually.'}
            </p>
          </div>


          {/* Store Logo Upload */}
          <div className="border-t border-gray-100 pt-5">
            <label className="mb-3 block text-sm font-semibold text-[#102A4C]">
              Store Logo
            </label>

            <div className="flex flex-col gap-4 rounded-xl border border-gray-200 bg-[#F8FAFD] p-4 sm:flex-row sm:items-center">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-gray-200 bg-white">
                {editingStore.logo ? (
                  <img
                    src={getAssetUrl(editingStore.logo)}
                    alt={`${editingStore.name} logo`}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Store size={30} className="text-[#2878E5]" />
                )}
              </div>

              <div className="flex-1">
                <p className="text-sm font-semibold text-[#102A4C]">
                  Upload store logo
                </p>
                <p className="mt-1 text-xs text-gray-500">
                  JPG, PNG or WebP. Maximum file size: 5 MB.
                </p>

                <label
                  className={`mt-3 inline-flex cursor-pointer items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-xs font-semibold text-[#2878E5] transition hover:border-[#2878E5] hover:bg-blue-50 ${
                    uploadingImage !== null
                      ? 'pointer-events-none opacity-50'
                      : ''
                  }`}
                >
                  {uploadingImage === 'logo' ? (
                    <Loader2 size={15} className="animate-spin" />
                  ) : (
                    <ImagePlus size={15} />
                  )}

                  {uploadingImage === 'logo' ? 'Uploading...' : 'Change Logo'}
                  <input
                    type="file"
                    accept="application/pdf,image/jpeg,image/png,image/webp"
                    className="hidden"
                    disabled={uploadingImage !== null}
                    onChange={(e) => {
                      const file = e.target.files?.[0]

                      if (file) {
                        void handleStoreImageUpload(
                          editingStore,
                          'logo',
                          file,
                        )
                      }

                      e.target.value = ''
                    }}
                  />
                </label>
              </div>
            </div>
          </div>

            <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setEditingStore(null)}
                disabled={savingEdit}
                className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={savingEdit}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2878E5] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#1D65C4] disabled:opacity-60"
              >
                {savingEdit && (
                  <Loader2 size={17} className="animate-spin" />
                )}
                {savingEdit ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}

function SummaryCard({
  label,
  value,
  icon: Icon,
  accent,
  description,
}: {
  label: string
  value: number
  icon: typeof Store
  accent: 'blue' | 'orange' | 'gray'
  description: string
}) {
  const styles = {
    blue: {
      icon: 'bg-blue-50 text-[#2878E5]',
      border: 'border-l-[#2878E5]',
    },
    orange: {
      icon: 'bg-orange-50 text-[#FF9F43]',
      border: 'border-l-[#FF9F43]',
    },
    gray: {
      icon: 'bg-gray-100 text-gray-500',
      border: 'border-l-gray-400',
    },
  }

  return (
    <div
      className={`rounded-2xl border border-gray-200 border-l-4 ${styles[accent].border} bg-white p-4 shadow-sm sm:p-5`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-gray-500 sm:text-sm">
            {label}
          </p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-[#102A4C] sm:text-3xl">
            {value}
          </p>
          <p className="mt-1 text-[11px] text-gray-400 sm:text-xs">
            {description}
          </p>
        </div>

        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${styles[accent].icon}`}
        >
          <Icon size={19} />
        </div>
      </div>
    </div>
  )
}

function FormField({
  label,
  children,
}: {
  label: string
  children: ReactNode
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-semibold text-[#102A4C]">
        {label}
      </label>
      {children}
    </div>
  )
}

function Modal({
  title,
  description,
  onClose,
  closeDisabled,
  children,
}: {
  title: string
  description: string
  onClose: () => void
  closeDisabled: boolean
  children: ReactNode
}) {
  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center overflow-y-auto bg-[#102A4C]/50 p-4 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !closeDisabled) {
          onClose()
        }
      }}
    >
      <div className="my-auto w-full max-w-xl overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-gray-100 px-6 py-5">
          <div>
            <div className="mb-1 flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-[#2878E5]">
              <Store size={13} />
              MOVO GO Merchant Center
            </div>

            <h2 className="text-xl font-bold text-[#102A4C]">
              {title}
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              {description}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={closeDisabled}
            className="rounded-xl p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 disabled:opacity-50"
            aria-label="Close form"
          >
            <X size={21} />
          </button>
        </div>

        {children}
      </div>
    </div>
  )
}
