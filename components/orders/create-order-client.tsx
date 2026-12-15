'use client'

import Image from "next/image"
import { useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import {
  Search,
  Plus,
  Minus,
  Trash2,
  ShoppingCart,
  UserPlus,
  User,
  Phone,
  MapPin,
  Percent,
  Truck,
  X,
  Save,
  Check,
  ChevronDown,
} from 'lucide-react'
import { PageShell, PageHeading } from '@/components/page-shell'
import { SidebarTrigger } from '@/components/ui/sidebar'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  ToggleGroup,
  ToggleGroupItem,
} from '@/components/ui/toggle-group'
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyDescription,
} from '@/components/ui/empty'


interface CartLine {
  product: any
  quantity: number
  price: number
  itemDiscountType: 'amount' | 'percent'
  itemDiscountValue: number | string
}

type CreateOrderClientProps = {
  mode?: string
  orderId?: string
}

export function CreateOrderClient({
  mode,
  orderId,
}: CreateOrderClientProps) {

  const router = useRouter()

  const [paymentMethod, setPaymentMethod] =
  useState('COD')

const [shippingProvider, setShippingProvider] =
  useState('GHN')

const [shippingMethod, setShippingMethod] =
  useState('standard')

const [paidAmount, setPaidAmount] =
  useState(0)

  const [search, setSearch] = useState('')
  const [selectedProduct, setSelectedProduct] =
    useState('all')

  const [stockFilter, setStockFilter] =
  useState('all')
  const [category, setCategory] = useState('all')
  const [cart, setCart] = useState<CartLine[]>([])
  const [productsData, setProductsData] = useState<any[]>([])
  const [customersData, setCustomersData] = useState<any[]>([])
  const [customer, setCustomer] = useState<any>(null)
  const [customerSearch, setCustomerSearch] = useState('')
  const [customerCode, setCustomerCode] =
  useState('')

  
  

 const [customerName, setCustomerName] =
  useState('')


const [customerTitle, setCustomerTitle] =
  useState<'Anh' | 'Chị'>('Anh')

const [customerSource, setCustomerSource] =
  useState('Website')

const [customerNote, setCustomerNote] =
  useState('')

const [createdOrderCode, setCreatedOrderCode] =
  useState('')

const [createdOrderDate, setCreatedOrderDate] =
  useState('')

  const isEdit = mode === 'edit'

const isDuplicate =
  mode === 'duplicate'


  useEffect(() => {
  if (!orderId) return

  loadOrder(orderId)
}, [orderId])

  useEffect(() => {
  console.log({
    mode,
    orderId,
    isEdit,
    isDuplicate,
  })
}, [])

const [customerPhone, setCustomerPhone] =
  useState('')

// Existing customer detected by phone; the customer code is filled automatically.
const [existingPhoneCustomer, setExistingPhoneCustomer] =
  useState<any>(null)
const [existingCustomerPurchaseTotal, setExistingCustomerPurchaseTotal] =
  useState<number | null>(null)
const [existingCustomerOrderCount, setExistingCustomerOrderCount] =
  useState(0)
const [phoneLookupLoading, setPhoneLookupLoading] =
  useState(false)

const [customerAddress, setCustomerAddress] =
  useState('')

  
  // =========================
  // ADDRESS
  // =========================
  const [provinces, setProvinces] = useState<any[]>([])
  const [districts, setDistricts] = useState<any[]>([])
  const [wards, setWards] = useState<any[]>([])

  const [selectedProvince, setSelectedProvince] = useState('')
  const [provinceOpen, setProvinceOpen] = useState(false)
  const [provinceSearch, setProvinceSearch] = useState('')
  const [selectedDistrict, setSelectedDistrict] = useState('')
  const [districtOpen, setDistrictOpen] = useState(false)
  const [districtSearch, setDistrictSearch] = useState('')
  const [selectedWard, setSelectedWard] = useState('')
  // Phân biệt rõ: đang tải / tải thành công nhưng không có phường / lỗi tải.
  const [wardLoadStatus, setWardLoadStatus] = useState<'idle' | 'loading' | 'loaded' | 'error'>('idle')
  const [wardOpen, setWardOpen] = useState(false)
  const [wardSearch, setWardSearch] = useState('')
  const [streetAddress, setStreetAddress] = useState('')
  const [addressLoading, setAddressLoading] = useState(false)

const [discountType, setDiscountType] = useState<'percent' | 'amount'>('amount')

const [discountValue, setDiscountValue] = useState(0)


// Không tự sinh lại mã KH khi đang nhập mã để tra cứu.
 // Mã khách hàng mới được tạo khi lưu đơn hàng.

const [shippingFee, setShippingFee] =
  useState(0)

  

  // Load Vietnam address hierarchy
  useEffect(() => {
    const loadProvinces = async () => {
      try {
        setAddressLoading(true)
        const res = await fetch(
          'https://provinces.open-api.vn/api/v1/?depth=1'
        )
        if (!res.ok) throw new Error('Không thể tải tỉnh/thành phố')
        setProvinces((await res.json()) || [])
      } catch (error) {
        console.error('LOAD PROVINCES ERROR', error)
        toast.error('Không tải được danh sách tỉnh/thành phố')
      } finally {
        setAddressLoading(false)
      }
    }

    loadProvinces()
  }, [])

  useEffect(() => {
    if (!selectedProvince) {
      setDistricts([])
      setWards([])
      setSelectedDistrict('')
      setSelectedWard('')
      return
    }

    const loadDistricts = async () => {
      try {
        setAddressLoading(true)
        const res = await fetch(
          `https://provinces.open-api.vn/api/v1/p/${selectedProvince}?depth=2`
        )
        if (!res.ok) throw new Error('Không thể tải quận/huyện')
        const data = await res.json()
        const nextDistricts = data?.districts || []
        setDistricts(nextDistricts)
        setWards([])
        setSelectedDistrict((current) =>
          nextDistricts.some((item: any) => String(item.code) === String(current)) ? current : ''
        )
        setSelectedWard('')
      } catch (error) {
        console.error('LOAD DISTRICTS ERROR', error)
        toast.error('Không tải được danh sách quận/huyện')
      } finally {
        setAddressLoading(false)
      }
    }

    loadDistricts()
  }, [selectedProvince])

  useEffect(() => {
    if (!selectedDistrict) {
      setWards([])
      setSelectedWard('')
      setWardLoadStatus('idle')
      return
    }

    let cancelled = false

    const loadWards = async () => {
      setWardLoadStatus('loading')

      try {
        setAddressLoading(true)
        const res = await fetch(
          `https://provinces.open-api.vn/api/v1/d/${selectedDistrict}?depth=2`
        )
        if (!res.ok) throw new Error('Không thể tải phường/xã')

        const data = await res.json()
        const nextWards = Array.isArray(data?.wards) ? data.wards : []

        if (cancelled) return

        setWards(nextWards)
        setSelectedWard((current) =>
          nextWards.some((item: any) => String(item.code) === String(current)) ? current : ''
        )
        // 'loaded' + wards.length === 0 nghĩa là khu vực này không có phường/xã trong API.
        setWardLoadStatus('loaded')
      } catch (error) {
        if (cancelled) return
        console.error('LOAD WARDS ERROR', error)
        setWards([])
        setSelectedWard('')
        setWardLoadStatus('error')
        toast.error('Không tải được danh sách phường/xã')
      } finally {
        if (!cancelled) setAddressLoading(false)
      }
    }

    loadWards()

    return () => {
      cancelled = true
    }
  }, [selectedDistrict])

  useEffect(() => {
    const provinceName =
      provinces.find((item) => String(item.code) === String(selectedProvince))?.name || ''

    const districtName =
      districts.find((item) => String(item.code) === String(selectedDistrict))?.name || ''

    const wardName =
      wards.find((item) => String(item.code) === String(selectedWard))?.name || ''

    setCustomerAddress(
      [streetAddress.trim(), wardName, districtName, provinceName]
        .filter(Boolean)
        .join(', ')
    )
  }, [
    streetAddress,
    selectedProvince,
    selectedDistrict,
    selectedWard,
    provinces,
    districts,
    wards,
  ])

  const [orderNote, setOrderNote] = useState('')
  const [showAllProducts, setShowAllProducts] =
    useState(false)
  const [showPrint, setShowPrint] =
    useState(false)

  const [showConfirm, setShowConfirm] =
  useState(false)

  const filteredProducts = productsData.filter((p) => {

  const matchSearch =
    !search ||
    p.name?.toLowerCase().includes(
      search.toLowerCase()
    ) ||
    p.sku?.toLowerCase().includes(
      search.toLowerCase()
    )

  const matchProduct =
    selectedProduct === 'all' ||
    p.name === selectedProduct

  const matchStock =
    stockFilter === 'all'
      ? true
      : stockFilter === 'active'
      ? Number(p.stock_quantity) > 5
      : stockFilter === 'low'
      ? Number(p.stock_quantity) > 0 &&
        Number(p.stock_quantity) <= 5
      : Number(p.stock_quantity) <= 0

  return (
    matchSearch &&
    matchProduct &&
    matchStock
  )
})


// Ưu tiên 5 thành phố trực thuộc Trung ương lên đầu danh sách.
// Giữ nguyên mã tỉnh từ API để việc tải quận/huyện/phường/xã không bị ảnh hưởng.
const PRIORITY_CITY_NAMES = [
  'Hồ Chí Minh',
  'Hà Nội',
  'Đà Nẵng',
  'Hải Phòng',
  'Cần Thơ',
]

const getProvinceDisplayName = (name: string) =>
  String(name || '').replace(/^Thành phố\s+/i, 'TP ')

const sortedProvinces = [...provinces].sort((a, b) => {
  const getPriority = (name: string) => {
    const normalized = String(name || '').replace(/^Thành phố\s+/i, '').trim()
    const index = PRIORITY_CITY_NAMES.findIndex(
      (city) => city.toLocaleLowerCase('vi') === normalized.toLocaleLowerCase('vi')
    )
    return index === -1 ? PRIORITY_CITY_NAMES.length : index
  }

  const priorityA = getPriority(a.name)
  const priorityB = getPriority(b.name)
  if (priorityA !== priorityB) return priorityA - priorityB
  return String(a.name || '').localeCompare(String(b.name || ''), 'vi')
})


// Ưu tiên khu vực đô thị trước trong các dropdown cấp quận/huyện và phường/xã.
// Mã code gốc của API được giữ nguyên để không ảnh hưởng giá trị lưu xuống Supabase.
const normalizeAddressLabel = (value: string) =>
  String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('vi')
    .trim()

const getDistrictPriority = (name: string) => {
  const value = normalizeAddressLabel(name)
  if (/^(quan|q\.?)(\s|$)/.test(value)) return 0
  if (/^(thanh pho|tp\.?)(\s|$)/.test(value)) return 1
  if (/^thi xa(\s|$)/.test(value)) return 2
  if (/^huyen(\s|$)/.test(value)) return 3
  return 4
}

const sortedDistricts = [...districts].sort((a, b) => {
  const priorityDiff = getDistrictPriority(a.name) - getDistrictPriority(b.name)
  if (priorityDiff !== 0) return priorityDiff
  return String(a.name || '').localeCompare(String(b.name || ''), 'vi')
})

const getWardPriority = (name: string) => {
  const value = normalizeAddressLabel(name)
  if (/^phuong(\s|$)/.test(value)) return 0
  if (/^thi tran(\s|$)/.test(value)) return 1
  if (/^xa(\s|$)/.test(value)) return 2
  return 3
}

const sortedWards = [...wards].sort((a, b) => {
  const priorityDiff = getWardPriority(a.name) - getWardPriority(b.name)
  if (priorityDiff !== 0) return priorityDiff
  return String(a.name || '').localeCompare(String(b.name || ''), 'vi')
})

const normalizedProvinceSearch = provinceSearch
  .toLowerCase()
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')

const filteredProvinces = sortedProvinces.filter((province) =>
  getProvinceDisplayName(province.name)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .includes(normalizedProvinceSearch)
)

const normalizeDropdownSearch = (value: string) => normalizeAddressLabel(value)
const filteredDistricts = sortedDistricts.filter((district) =>
  normalizeDropdownSearch(district.name).includes(normalizeDropdownSearch(districtSearch))
)
const filteredWards = sortedWards.filter((ward) =>
  normalizeDropdownSearch(ward.name).includes(normalizeDropdownSearch(wardSearch))
)

useEffect(() => {

  loadData()

  if (orderId) {
    loadOrder(orderId)
  }

}, [orderId])
  const displayedProducts = filteredProducts

  const loadData = async () => {
    const { data: products } = await supabase
      .from('products')
      .select('*')
      .order('sku')

    console.log(products)

    const { data: customers } = await supabase
      .from('customers')
      .select('*')
      .order('full_name')

    setProductsData(products || [])
    setCustomersData(customers || [])
  }

const loadOrder = async (id: string) => {

  const { data, error } = await supabase
    .from('orders')
    .select(`
      *,
      customers(*),
      order_items(*)
    `)
    .eq('id', id)
    .single()

  if (error || !data) return

  console.log('LOAD ORDER', data)

  //=========================
  // CUSTOMER
  //=========================
  setCustomer(data.customers || null)
  setCustomerName(data.customers?.full_name || '')
  setCustomerTitle(data.customers?.customer_title === 'Chị' ? 'Chị' : 'Anh')
  setCustomerSource(data.customers?.customer_source || 'Website')
  setCustomerNote(data.customers?.customer_note || '')
  setCustomerPhone(data.customers?.phone || '')
  setCustomerAddress(data.customers?.address || '')
  setStreetAddress(data.customers?.address || '')
  setCustomerCode(data.customers?.customer_display_code || '')
  setCreatedOrderCode(data.order_code || '')
  setCreatedOrderDate(data.created_at ? new Date(data.created_at).toLocaleDateString('vi-VN') : '')

  //=========================
  // PAYMENT
  //=========================

  setShippingFee(data.shipping_fee || 0)

  setPaymentMethod(data.payment_method || 'COD')

  setPaidAmount(data.paid_amount || 0)

  setShippingProvider(
    data.shipping_provider || 'GHN'
  )

  setShippingMethod(
    data.shipping_method || 'standard'
  )

  // orders.discount lưu tổng giảm giá (giảm từng sản phẩm + giảm toàn đơn).
  // Trừ phần giảm từng sản phẩm đã được lưu ở order_items để tránh cộng trùng khi sửa đơn.
  const savedProductDiscount = (data.order_items || []).reduce(
    (sum: number, item: any) => sum + Number(item.discount_amount || 0),
    0,
  )
  setDiscountValue(Math.max(0, Number(data.discount || 0) - savedProductDiscount))

  setDiscountType('amount')

  //=========================
  // CART
  //=========================

  const lines =
    (data.order_items || []).map((item: any) => ({

      product: {
        id: item.product_id,
        name: item.product_name,
        sku: item.sku,
        color: item.color,
        image_url: item.image_url || '',
        stock_quantity: 9999,
      },

      quantity: item.quantity,

      // Giá gốc trước giảm; tương thích đơn cũ chưa có dữ liệu giảm giá.
      price: Number(item.original_unit_price ?? item.sale_price ?? 0),
      itemDiscountType: item.item_discount_type === 'percent' ? 'percent' : 'amount',
      itemDiscountValue: Number(item.item_discount_value ?? 0),

    }))

  setCart(lines)
}

  const matchedCustomers = useMemo(
    () =>
      customerSearch
        ? customersData
          .filter(
            (c) =>
              c.full_name
                .toLowerCase()
                .includes(customerSearch.toLowerCase()) ||
              c.phone.includes(customerSearch),
          )
          .slice(0, 4)
        : [],
    [customerSearch, customersData],
  )


  const addToCart = (p: any) => {

  if ((p.stock_quantity || 0) <= 0) {
    toast.error(
      'Sản phẩm đã hết hàng. Vui lòng nhập thêm hàng.'
    )
    return
  }

  setCart((prev) => {

    const existing = prev.find(
      (l) => l.product.id === p.id
    )

    if (existing) {

      if (
        existing.quantity >=
        p.stock_quantity
      ) {
        toast.error(
          'Vui lòng nhập thêm hàng'
        )

        return prev
      }

      return prev.map((l) =>
        l.product.id === p.id
          ? {
              ...l,
              quantity: l.quantity + 1,
            }
          : l
      )
    }

    return [
      ...prev,
      {
        product: p,
        quantity: 1,
        price: p.sale_price,
        itemDiscountType: 'amount',
        itemDiscountValue: 0,
      },
    ]
  })
}

    const updateQty = (id: string, delta: number) =>
      setCart((prev) =>
        prev
          .map((l) =>
            l.product.id === id
              ? { ...l, quantity: Math.max(0, l.quantity + delta) }
              : l,
          )
          .filter((l) => l.quantity > 0),
      )

    const updatePrice = (id: string, price: number) =>
      setCart((prev) =>
        prev.map((l) => (l.product.id === id ? { ...l, price } : l)),
      )

    const updateItemDiscount = (
      id: string,
      patch: Partial<Pick<CartLine, 'itemDiscountType' | 'itemDiscountValue'>>,
    ) => setCart((prev) => prev.map((line) =>
      line.product.id === id ? { ...line, ...patch } : line
    ))

    const getItemDiscount = (line: CartLine) => {
      const gross = Math.max(0, Number(line.price || 0) * line.quantity)
      const raw = line.itemDiscountType === 'percent'
        ? gross * Math.min(100, Math.max(0, Number(line.itemDiscountValue || 0))) / 100
        : Number(line.itemDiscountValue || 0) * line.quantity
      return Math.min(gross, Math.max(0, Math.round(raw)))
    }

    const getItemNetTotal = (line: CartLine) =>
      Math.max(0, line.price * line.quantity - getItemDiscount(line))

    const removeLine = (id: string) =>
      setCart((prev) => prev.filter((l) => l.product.id !== id))

   const subtotal = cart.reduce(
  (s, l) => s + l.price * l.quantity,
  0
)

const productDiscountTotal = cart.reduce(
  (sum, line) => sum + getItemDiscount(line),
  0
)

// Dùng để ghi rõ tỷ lệ giảm trên hóa đơn khi các sản phẩm cùng áp dụng một mức %. 
const discountedPercentLines = cart.filter(
  (line) => getItemDiscount(line) > 0 && line.itemDiscountType === 'percent'
)
const productDiscountPercentages = Array.from(new Set(
  discountedPercentLines.map((line) => Math.min(100, Math.max(0, Number(line.itemDiscountValue || 0))))
))
const productDiscountLabel =
  productDiscountTotal > 0 && discountedPercentLines.length === cart.filter((line) => getItemDiscount(line) > 0).length && productDiscountPercentages.length === 1
    ? `Giảm giá sản phẩm (${productDiscountPercentages[0]}%)`
    : 'Giảm giá sản phẩm'

const afterProductDiscount = Math.max(0, subtotal - productDiscountTotal)

const discountAmount =
  discountType === 'percent'
    ? Math.round(afterProductDiscount * Math.min(100, Math.max(0, discountValue)) / 100)
    : Math.min(afterProductDiscount, Math.max(0, discountValue))

const totalDiscountAmount = productDiscountTotal + discountAmount

const total = Math.max(0, afterProductDiscount - discountAmount) + shippingFee

    const normalizeVietnamPhone = (value: string) => {
  let digits = String(value || '').replace(/\D/g, '')
  if (digits.startsWith('84')) digits = `0${digits.slice(2)}`
  return digits
}

const findExistingCustomerByPhone = async (phone: string) => {
  const normalizedPhone = normalizeVietnamPhone(phone)
  if (normalizedPhone.length < 9) return null

  // Query by the last 4 digits, then compare normalized full phone suffixes in code.
  // This also handles phone values stored with spaces, dashes, or +84 prefixes.
  const suffix = normalizedPhone.slice(-9)
  const searchDigits = normalizedPhone.slice(-4)
  const { data, error } = await supabase
    .from('customers')
    .select('id, customer_code, customer_display_code, full_name, phone, customer_title, customer_source, customer_note, address')
    .ilike('phone', `%${searchDigits}%`)
    .limit(50)

  if (error) {
    console.error('CHECK EXISTING CUSTOMER PHONE ERROR', error)
    toast.error('Không thể kiểm tra số điện thoại trong danh sách khách hàng')
    return null
  }

  const matches = (data || []).filter((item: any) => {
    const savedPhone = normalizeVietnamPhone(item.phone || '')
    return savedPhone.length >= 9 && savedPhone.slice(-9) === suffix
  })

  if (matches.length > 1) {
    toast.error('Có nhiều hồ sơ trùng số điện thoại. Vui lòng kiểm tra dữ liệu khách hàng trước khi tạo đơn.')
    return { duplicate: true, ambiguous: true, customer: null }
  }

  return matches.length === 1
    ? { duplicate: true, ambiguous: false, customer: matches[0] }
    : null
}

// Đồng bộ địa chỉ khách hàng cũ vào đúng 3 dropdown tỉnh/quận/phường.
// Địa chỉ cũ thường lưu dạng chuỗi: số nhà, phường, quận, tỉnh/thành phố.
const applyExistingCustomerAddress = async (rawAddress: string) => {
  const address = String(rawAddress || '').trim()
  if (!address) return false

  const normalizePart = (value: string) => String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/^(thanh pho|tp\.?|tinh|quan|q\.?|huyen|h\.?|thi xa|phuong|p\.?|xa|thi tran)\s*/i, '')
    .replace(/[^a-z0-9]/g, '')

  const parts = address.split(',').map((part) => part.trim()).filter(Boolean)
  if (!parts.length) return false

  // Một số hồ sơ cũ dùng địa giới hành chính trước khi thay đổi (quận/phường cũ).
  // Nếu API hiện tại không còn mã tương ứng, giữ nguyên TOÀN BỘ địa chỉ đã lưu,
  // không cắt còn số nhà và không bắt nhân viên chọn lại dropdown.
  const keepLegacyAddressAsText = () => {
    setSelectedProvince('')
    setSelectedDistrict('')
    setSelectedWard('')
    setDistricts([])
    setWards([])
    setStreetAddress(address)
    return false
  }

  let provinceList = provinces
  if (!provinceList.length) {
    const provinceResponse = await fetch('https://provinces.open-api.vn/api/v1/?depth=1')
    if (!provinceResponse.ok) return false
    provinceList = await provinceResponse.json()
    setProvinces(provinceList || [])
  }

  const findPart = (items: any[], part: string) => {
    const target = normalizePart(part)
    if (!target) return null
    return items.find((item) => {
      const candidate = normalizePart(item.name)
      return candidate === target || candidate.includes(target) || target.includes(candidate)
    }) || null
  }

  // Xác định theo tên hành chính ở cuối chuỗi, không dựa vào vị trí cố định.
  const provincePart = [...parts].reverse().find((part) =>
    /^(thành phố|tp\.?|tỉnh)\s*/i.test(part) ||
    provinceList.some((item: any) => normalizePart(item.name) === normalizePart(part))
  )
  const matchedProvince = provincePart ? findPart(provinceList, provincePart) : null
  if (!matchedProvince) {
    // Giữ nguyên địa chỉ cũ nếu tỉnh/thành không khớp danh mục API hiện tại.
    return keepLegacyAddressAsText()
  }

  setSelectedProvince(String(matchedProvince.code))
  const districtResponse = await fetch(`https://provinces.open-api.vn/api/v1/p/${matchedProvince.code}?depth=2`)
  if (!districtResponse.ok) return false
  const districtData = await districtResponse.json()
  const nextDistricts = districtData?.districts || []
  setDistricts(nextDistricts)

  const districtPart = [...parts].reverse().find((part) =>
    /^(quận|q\.?|huyện|h\.?|thị xã|thành phố|tp\.?)\s*/i.test(part) ||
    nextDistricts.some((item: any) => normalizePart(item.name) === normalizePart(part))
  )
  const matchedDistrict = districtPart ? findPart(nextDistricts, districtPart) : null
  if (!matchedDistrict) {
    // API có thể không còn quận/huyện cũ; lưu/hiển thị nguyên văn địa chỉ KH.
    return keepLegacyAddressAsText()
  }

  setSelectedDistrict(String(matchedDistrict.code))
  const wardResponse = await fetch(`https://provinces.open-api.vn/api/v1/d/${matchedDistrict.code}?depth=2`)
  if (!wardResponse.ok) return false
  const wardData = await wardResponse.json()
  const nextWards = wardData?.wards || []
  setWards(nextWards)

  const wardPart = [...parts].reverse().find((part) =>
    /^(phường|p\.?|xã|thị trấn)\s*/i.test(part) ||
    nextWards.some((item: any) => normalizePart(item.name) === normalizePart(part))
  )
  const matchedWard = wardPart ? findPart(nextWards, wardPart) : null

  if (!matchedWard) {
    // Không để địa chỉ bị rút gọn còn số nhà khi thiếu phường/xã trong API.
    return keepLegacyAddressAsText()
  }

  setSelectedWard(String(matchedWard.code))
  setStreetAddress(parts[0] || '')
  return true
}

const loadExistingCustomerPurchaseSummary = async (customerId: string) => {
  const { data, error } = await supabase
    .from('orders')
    .select('total_amount, status')
    .eq('customer_id', customerId)

  if (error) {
    console.error('LOAD CUSTOMER PURCHASE SUMMARY ERROR', error)
    setExistingCustomerPurchaseTotal(null)
    setExistingCustomerOrderCount(0)
    return
  }

  // Chỉ tính các đơn không bị hủy; không cộng đơn hiện tại đang tạo.
  const validOrders = (data || []).filter((order: any) => {
    const status = String(order.status || '').toLowerCase()
    return !['cancelled', 'canceled', 'cancel', 'đã hủy', 'da_huy'].includes(status)
  })

  setExistingCustomerPurchaseTotal(
    validOrders.reduce(
      (sum: number, order: any) => sum + Number(order.total_amount || 0),
      0
    )
  )
  setExistingCustomerOrderCount(validOrders.length)
}

const checkCustomerPhone = async (phone: string) => {
  const normalizedPhone = normalizeVietnamPhone(phone)
  if (normalizedPhone.length < 9) {
    setExistingPhoneCustomer(null)
    setExistingCustomerPurchaseTotal(null)
    setExistingCustomerOrderCount(0)
    return null
  }

  setPhoneLookupLoading(true)
  try {
    const result = await findExistingCustomerByPhone(phone)

    if (result?.ambiguous) {
      setExistingPhoneCustomer(null)
        return null
    }

    const found = result?.customer || null
    setExistingPhoneCustomer(found)

    if (found) {
      await loadExistingCustomerPurchaseSummary(found.id)
      const fullCode = found.customer_display_code || found.customer_code || ''
      // Tự điền mã KH vào ô Mã KH; admin không cần nhập lại.
      setCustomerCode(fullCode)
      setCustomerName(found.full_name || '')
      setCustomerTitle(found.customer_title === 'Chị' ? 'Chị' : 'Anh')
      setCustomerSource(found.customer_source || 'Website')
      setCustomerNote(found.customer_note || '')
      setCustomer(found)
      await applyExistingCustomerAddress(found.address || '')
      toast.success(`Đã tìm thấy khách hàng ${found.full_name || 'Chưa có tên'} · Mã KH: ${fullCode || 'Chưa có mã'}. Thông tin khách hàng đã được tự động truy xuất và điền vào biểu mẫu.`)
    }

    return found
  } finally {
    setPhoneLookupLoading(false)
  }
}

// Tự động kiểm tra ngay khi admin nhập đủ số điện thoại hợp lệ.
// Debounce ngắn để tránh gọi Supabase ở từng phím bấm.
useEffect(() => {
  const digits = normalizeVietnamPhone(customerPhone)

  setExistingPhoneCustomer(null)
  setExistingCustomerPurchaseTotal(null)
  setExistingCustomerOrderCount(0)

  if (digits.length < 9) {
    setPhoneLookupLoading(false)
    return
  }

  const timer = setTimeout(() => {
    void checkCustomerPhone(customerPhone)
  }, 400)

  return () => clearTimeout(timer)
}, [customerPhone])

    const findCustomer = async (keyword: string) => {
  const rawKeyword = keyword.trim()

  if (!rawKeyword) return

  const compactKeyword = rawKeyword.replace(/\\s+/g, '').toUpperCase()
  const candidates = [...new Set([rawKeyword, compactKeyword])]

  console.log('SEARCH CUSTOMER:', rawKeyword)

  let matchedCustomer: any = null

  // 1. Ưu tiên tìm mã KH chính xác, không dùng contains/ilike với ký tự %.
  for (const code of candidates) {
    const { data: byDisplayCode, error: displayCodeError } = await supabase
      .from('customers')
      .select('*')
      .ilike('customer_display_code', code)
      .maybeSingle()

    if (displayCodeError) {
      console.error('CUSTOMER DISPLAY CODE SEARCH ERROR', displayCodeError)
      toast.error('Không thể tra cứu mã khách hàng')
      return
    }

    if (byDisplayCode) {
      matchedCustomer = byDisplayCode
      break
    }

    const { data: byCustomerCode, error: customerCodeError } = await supabase
      .from('customers')
      .select('*')
      .ilike('customer_code', code)
      .maybeSingle()

    if (customerCodeError) {
      console.error('CUSTOMER CODE SEARCH ERROR', customerCodeError)
      toast.error('Không thể tra cứu mã khách hàng')
      return
    }

    if (byCustomerCode) {
      matchedCustomer = byCustomerCode
      break
    }
  }

  // 2. Hỗ trợ mã rút gọn: 2 chữ đầu + 4 số cuối, ví dụ UT9179.
  // Mã lưu trong database có thể có tiền tố/ngày ở phía trước.
  if (!matchedCustomer) {
    const shortCustomerCode = rawKeyword.replace(/\s+/g, '').toUpperCase()

    if (/^[A-Z]{2}\d{4}$/.test(shortCustomerCode)) {
      const { data: displayMatches, error: displayError } = await supabase
        .from('customers')
        .select('*')
        .ilike('customer_display_code', `%${shortCustomerCode}`)
        .limit(2)

      if (displayError) {
        console.error('CUSTOMER SHORT DISPLAY CODE SEARCH ERROR', displayError)
        toast.error('Không thể tra cứu mã khách hàng')
        return
      }

      let shortCodeMatches = displayMatches || []

      if (shortCodeMatches.length === 0) {
        const { data: codeMatches, error: codeError } = await supabase
          .from('customers')
          .select('*')
          .ilike('customer_code', `%${shortCustomerCode}`)
          .limit(2)

        if (codeError) {
          console.error('CUSTOMER SHORT CODE SEARCH ERROR', codeError)
          toast.error('Không thể tra cứu mã khách hàng')
          return
        }

        shortCodeMatches = codeMatches || []
      }

      if (shortCodeMatches.length > 1) {
        toast.warning('Mã rút gọn trùng với nhiều khách hàng. Vui lòng kiểm tra lại 2 chữ đầu và 4 số cuối.')
        return
      }

      matchedCustomer = shortCodeMatches[0] || null
    }
  }

  // 3. Vẫn hỗ trợ tra cứu chỉ bằng đúng 4 số cuối điện thoại.
  if (!matchedCustomer && /^\d{4}$/.test(rawKeyword)) {
    const digits = rawKeyword
    const { data: phoneMatches, error: phoneError } = await supabase
      .from('customers')
      .select('*')
      .ilike('phone', `%${digits}`)
      .limit(2)

    if (phoneError) {
      console.error('CUSTOMER PHONE SEARCH ERROR', phoneError)
      toast.error('Không thể tra cứu số điện thoại')
      return
    }

    if ((phoneMatches || []).length > 1) {
      toast.warning('Có nhiều khách hàng trùng 4 số cuối. Hãy nhập 2 chữ đầu + 4 số cuối mã KH, ví dụ UT9179.')
      return
    }

    matchedCustomer = phoneMatches?.[0] || null
  }

  if (!matchedCustomer) {
    toast.error('Không tìm thấy khách hàng khớp chính xác. Vui lòng kiểm tra lại mã KH hoặc 4 số cuối SĐT.')
    return
  }

  // Tất cả thông tin bên dưới được lấy từ cùng một bản ghi khách hàng.
  setCustomer(matchedCustomer)
  setCustomerCode(
    matchedCustomer.customer_display_code ||
    matchedCustomer.customer_code ||
    rawKeyword
  )
  setCustomerTitle(
    matchedCustomer.customer_title === 'Chị' ? 'Chị' : 'Anh'
  )
  setCustomerSource(matchedCustomer.customer_source || 'Website')
  setCustomerNote(matchedCustomer.customer_note || '')
  setCustomerName(matchedCustomer.full_name || '')
  setCustomerPhone(matchedCustomer.phone || '')
  await applyExistingCustomerAddress(matchedCustomer.address || '')

  toast.success(`Đã tìm thấy khách hàng: ${matchedCustomer.full_name || 'Không có tên'}`)
}


    // Khách mới phải chọn đủ dropdown. Khách cũ đã xác thực bằng SĐT
    // được dùng nguyên địa chỉ đã lưu dù dữ liệu cũ thiếu quận/phường trong dropdown.
    const validateDeliveryAddress = (knownExistingCustomer?: any) => {
      const currentPhone = normalizeVietnamPhone(customerPhone)
      const candidate = knownExistingCustomer || existingPhoneCustomer
      const savedPhone = normalizeVietnamPhone(candidate?.phone || '')
      const isVerifiedExistingCustomer = Boolean(
        candidate?.id &&
        String(candidate?.address || '').trim().length > 0 &&
        currentPhone.length >= 9 &&
        savedPhone.length >= 9 &&
        currentPhone.slice(-9) === savedPhone.slice(-9)
      )

      if (isVerifiedExistingCustomer) return true

      const missing: string[] = []
      if (!selectedProvince) missing.push('Tỉnh / Thành phố')
      if (!selectedDistrict) missing.push('Quận / Huyện')

      // Chỉ bắt buộc chọn phường/xã khi API tải thành công và có danh sách.
      // Nếu đang tải hoặc tải lỗi thì không được coi là khu vực không có phường.
      if (selectedDistrict && wardLoadStatus !== 'loaded') {
        toast.error(
          wardLoadStatus === 'error'
            ? 'Không tải được danh sách phường/xã. Vui lòng thử lại.'
            : 'Vui lòng chờ tải xong danh sách phường/xã.'
        )
        return false
      }

      if (wardLoadStatus === 'loaded' && wards.length > 0 && !selectedWard) {
        missing.push('Phường / Xã')
      }

      if (missing.length > 0) {
        toast.error(`Vui lòng chọn đầy đủ: ${missing.join(', ')}`)
        return false
      }

      return true
    }

    const openOrderConfirmation = () => {
      if (!validateDeliveryAddress(existingPhoneCustomer)) return
      setShowConfirm(true)
    }

    const updateOrder = async () => {
      if (!validateDeliveryAddress(existingPhoneCustomer)) return
      if (!orderId) {
        toast.error('Không tìm thấy mã đơn hàng')
        return
      }

      if (!cart.length) {
        toast.error('Vui lòng thêm sản phẩm')
        return
      }

      try {
        const { data: currentOrder, error: currentOrderError } =
          await supabase
            .from('orders')
            .select('id, order_code, customer_id, created_at')
            .eq('id', orderId)
            .single()

        if (currentOrderError || !currentOrder) {
          toast.error(
            currentOrderError?.message || 'Không tìm thấy đơn hàng'
          )
          return
        }

        if (currentOrder.customer_id) {
          const { error: customerError } = await supabase
            .from('customers')
            .update({
              customer_title: customerTitle,
              customer_source: customerSource,
              customer_note: customerNote,
              full_name: customerName,
              phone: customerPhone,
              address: customerAddress,
            })
            .eq('id', currentOrder.customer_id)

          if (customerError) {
            console.error('CUSTOMER UPDATE ERROR', customerError)
            toast.error(customerError.message)
            return
          }
        }

        const paid = Number(paidAmount || 0)
        const remaining = Math.max(Number(total || 0) - paid, 0)

        const { error: orderError } = await supabase
          .from('orders')
          .update({
            customer_name: customerName,
            subtotal,
            discount: totalDiscountAmount,
            shipping_fee: shippingFee,
            total_amount: total,
            paid_amount: paid,
            remaining_amount: remaining,
            payment_status:
              paid === 0
                ? 'unpaid'
                : paid >= total
                ? 'paid'
                : 'partial',
            payment_method: paymentMethod,
            shipping_provider: shippingProvider,
            shipping_method: shippingMethod,
          })
          .eq('id', orderId)

        if (orderError) {
          toast.error(orderError.message)
          return
        }

        const { error: deleteItemsError } = await supabase
          .from('order_items')
          .delete()
          .eq('order_id', orderId)

        if (deleteItemsError) {
          toast.error(deleteItemsError.message)
          return
        }

        const { error: itemError } = await supabase
          .from('order_items')
          .insert(
            cart.map((item) => ({
              customer_name: customerName,
              order_id: orderId,
              product_id: item.product.id,
              sku: item.product.sku,
              product_name: item.product.name,
              color: item.product.color,
              quantity: item.quantity,
              // sale_price/subtotal là giá trị sau giảm; giữ riêng giá gốc và mức giảm.
              sale_price: getItemNetTotal(item) / item.quantity,
              subtotal: getItemNetTotal(item),
              original_unit_price: Number(item.price || 0),
              item_discount_type: item.itemDiscountType || 'amount',
              item_discount_value: Number(item.itemDiscountValue || 0),
              discount_amount: getItemDiscount(item),
            }))
          )

        if (itemError) {
          toast.error(itemError.message)
          return
        }

        setCreatedOrderCode(currentOrder.order_code || '')
        setCreatedOrderDate(
          currentOrder.created_at
            ? new Date(currentOrder.created_at).toLocaleDateString('vi-VN')
            : new Date().toLocaleDateString('vi-VN')
        )

        toast.success('Cập nhật đơn hàng thành công')
        setShowPrint(true)
      } catch (error: any) {
        console.error('UPDATE ORDER ERROR', error)
        toast.error(error?.message || 'Không thể cập nhật đơn hàng')
      }
    }


    const createOrder = async () => {

      console.log('CREATE ORDER')

      if (!cart.length) {
        toast.error('Vui lòng thêm sản phẩm')
        return
      }

      const normalizedCurrentPhone = normalizeVietnamPhone(customerPhone)
      let matchedExistingPhoneCustomer = existingPhoneCustomer

      if (normalizedCurrentPhone.length >= 9) {
        const savedPhone = normalizeVietnamPhone(matchedExistingPhoneCustomer?.phone || '')

        // Kiểm tra lại khi lưu để tránh tạo trùng khách hàng nếu tra cứu trực tiếp chưa kịp hoàn tất.
        if (!matchedExistingPhoneCustomer || savedPhone.slice(-9) !== normalizedCurrentPhone.slice(-9)) {
          const lookup = await findExistingCustomerByPhone(customerPhone)
          if (lookup?.ambiguous) {
            toast.error('Có nhiều khách hàng trùng số điện thoại. Vui lòng kiểm tra danh sách khách hàng.')
            return
          }

          matchedExistingPhoneCustomer = lookup?.customer || null
          if (matchedExistingPhoneCustomer) {
            setExistingPhoneCustomer(matchedExistingPhoneCustomer)
            await loadExistingCustomerPurchaseSummary(matchedExistingPhoneCustomer.id)
            const matchedCode = matchedExistingPhoneCustomer.customer_display_code || matchedExistingPhoneCustomer.customer_code || ''
            setCustomerCode(matchedCode)
            setCustomerName(matchedExistingPhoneCustomer.full_name || '')
            setCustomerTitle(matchedExistingPhoneCustomer.customer_title === 'Chị' ? 'Chị' : 'Anh')
            setCustomerSource(matchedExistingPhoneCustomer.customer_source || 'Website')
            setCustomerNote(matchedExistingPhoneCustomer.customer_note || '')
            await applyExistingCustomerAddress(matchedExistingPhoneCustomer.address || '')
          }
        }
      }

      // Luôn đồng bộ lại địa chỉ của khách cũ trước khi validate, kể cả khi tra cứu SĐT đã hoàn tất từ trước.
      if (matchedExistingPhoneCustomer?.address) {
        await applyExistingCustomerAddress(matchedExistingPhoneCustomer.address)
      }

      // Chỉ khách cũ đã khớp SĐT và có địa chỉ lưu sẵn mới được bỏ qua dropdown.
      // Lưu nguyên văn địa chỉ cũ để không bị mất quận/phường do dữ liệu dropdown thiếu.
      if (!validateDeliveryAddress(matchedExistingPhoneCustomer)) return
      const isSameVerifiedExistingCustomer = Boolean(
        matchedExistingPhoneCustomer?.id &&
        normalizedCurrentPhone.length >= 9 &&
        normalizeVietnamPhone(matchedExistingPhoneCustomer.phone || '').slice(-9) === normalizedCurrentPhone.slice(-9) &&
        String(matchedExistingPhoneCustomer.address || '').trim()
      )
      // Khách cũ: dùng nguyên văn địa chỉ trong hồ sơ, kể cả địa chỉ thuộc
      // hệ quận/phường cũ không còn trong danh mục dropdown hiện tại.
      const deliveryAddressToSave = isSameVerifiedExistingCustomer
        ? String(matchedExistingPhoneCustomer.address).trim()
        : customerAddress

const now = new Date()

const yy = String(now.getFullYear()).slice(-2)
const mm = String(now.getMonth() + 1).padStart(2, '0')
const dd = String(now.getDate()).padStart(2, '0')

const totalK = Math.round(total / 1000)

const serial = Date.now().toString().slice(-4)

const orderCode = `DHOL-${yy}${mm}${dd}-${totalK}-${serial}`

let customerId: string | null = null

      let existingCustomer = matchedExistingPhoneCustomer

      if (!existingCustomer) {
        const { data: phoneLookupCustomer, error: phoneLookupError } = await supabase
          .from('customers')
          .select('*')
          .eq('phone', customerPhone)
          .maybeSingle()

        if (phoneLookupError) {
          console.error('CUSTOMER PHONE LOOKUP ERROR', phoneLookupError)
          toast.error('Không thể kiểm tra khách hàng theo số điện thoại')
          return
        }

        existingCustomer = phoneLookupCustomer
      }

      if (existingCustomer) {
        customerId =
          existingCustomer.id

        const { error: customerUpdateError } =
          await supabase
            .from('customers')
            .update({
              customer_title: customerTitle,
              customer_source: customerSource,
              customer_note: customerNote,
              full_name: customerName,
              address: deliveryAddressToSave,
            })
            .eq('id', existingCustomer.id)

        if (customerUpdateError) {
          console.error('CUSTOMER UPDATE ERROR', customerUpdateError)
        }
      } else {
       
        const lastName =
  customerName
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .split(' ')
    .pop()
    ?.substring(0, 2)
    .toUpperCase() || 'KH'

const last4Phone =
  customerPhone
    .replace(/\D/g, '')
    .slice(-4)

const now = new Date()

const dd =
  String(now.getDate())
    .padStart(2, '0')

const mm =
  String(now.getMonth() + 1)
    .padStart(2, '0')

const customerCode =
`KH${dd}${mm}${lastName}${last4Phone}`     
        const {
          data: newCustomer,
          error: customerError,
        } = await supabase
          .from('customers')
          .insert([
            {
  customer_code: customerCode,

  customer_display_code: customerCode,

  full_name: customerName,

  customer_title: customerTitle,

  customer_source: customerSource,

  customer_note: customerNote,

  phone: customerPhone,

  address: deliveryAddressToSave,

  total_orders: 1,

  total_spent: total,
},
          ])
          .select()
          .single()

        console.log('customerError', customerError)
        console.log('newCustomer', newCustomer)

        if (customerError) {
          alert(customerError.message)
          return
        }

        if (!newCustomer) {
          alert('newCustomer = null')
          return
        }

        customerId = newCustomer.id
      }


      console.log('ORDER VALUES', {
  total,
  paidAmount,
  remaining:
    Math.max(
      total - paidAmount,
      0
    )
})
const paid =
  Number(paidAmount || 0)

const remaining =
  Math.max(
    Number(total || 0) - paid,
    0
  )

console.log({
  paid,
  remaining,
  total
})

const {
  data: orderData,
  error,
} = await supabase
  .from('orders')
  .insert([
    {
      order_code: orderCode,

      customer_id: customerId,

      customer_name: customerName,

      subtotal: subtotal,

      discount: totalDiscountAmount,

      shipping_fee: shippingFee,

      total_amount: total,

      paid_amount: paid,

      remaining_amount: remaining,

      payment_status:
        paid === 0
          ? 'unpaid'
          : paid >= total
          ? 'paid'
          : 'partial',

      status: 'pending',

      payment_method:
        paymentMethod,

      shipping_provider:
        shippingProvider,

      shipping_method:
        shippingMethod,
    },
  ])

        .select()
        .single()

      if (error) {
        console.log(error)
        alert(error.message)
        toast.error(error.message)
        return
      }

      const { error: itemError } =
        await supabase
          .from('order_items')
          .insert(
            cart.map((item) => ({
  customer_name: customerName,
  order_id: orderData.id,

  product_id: item.product.id,

  sku:
  item.product.sku,

product_name:
  item.product.name,

  color:
    item.product.color,

  quantity:
    item.quantity,

  // sale_price/subtotal là giá trị sau giảm; giữ riêng giá gốc và mức giảm.
  sale_price:
    getItemNetTotal(item) / item.quantity,

  subtotal:
    getItemNetTotal(item),

  original_unit_price:
    Number(item.price || 0),

  item_discount_type:
    item.itemDiscountType || 'amount',

  item_discount_value:
    Number(item.itemDiscountValue || 0),

  discount_amount:
    getItemDiscount(item),
}))
          )

      console.log('itemError', itemError)
      console.log('orderData', orderData)
      console.log('cart', cart)

      for (const item of cart) {

        const newStock =
          (item.product.stock_quantity || 0) -
          item.quantity

        const { error: stockError } =
          await supabase
            .from('products')
            .update({
              stock_quantity: newStock,
            })
            .eq('id', item.product.id)

        if (stockError) {
          console.error(stockError)
          continue
        }

        console.log(
          'CREATE SALE LOG',
          orderCode,
          item.sku
        )

        const { error: logError } =
          await supabase
            .from('inventory_transactions')
            .insert({
              product_id: item.product.id,
              sku: item.product.sku,
              transaction_type: 'SALE',
              quantity: item.quantity,
              stock_after: newStock,
              reference_type: 'ORDER',
              reference_id: orderCode,
              created_by: 'ADMIN',
              note: `Bán hàng - Đơn ${orderCode}`,
            })

        console.log(
          'SALE CREATED',
          orderCode
        )

        if (logError) {
          console.error('LOG ERROR', logError)
          alert(JSON.stringify(logError))
        } else {
          console.log(
            'SALE LOG CREATED',
            orderCode
          )
        }
      }

      setCreatedOrderCode(orderCode)
      setCreatedOrderDate(now.toLocaleDateString('vi-VN'))

      toast.success(
        'Tạo đơn hàng thành công'
      )

      setShowPrint(true)

    }

    return (

  <PageShell title="Tạo đơn hàng mới">

    <div className="create-order-page grid min-w-0 gap-4 lg:grid-cols-12 lg:gap-5" style={{ fontFamily: 'Arial, Helvetica, sans-serif' }}>

          {/* LEFT PANEL */}

<div className="create-order-left flex min-w-0 flex-col gap-4 lg:col-span-7">

            <div >

              <div className="mb-3 flex w-full items-center gap-2 sm:mb-4 sm:gap-3">

  {/* TÌM KIẾM */}
  <div className="relative min-w-0 flex-1">

    {/* Mobile: dùng vị trí icon tìm kiếm làm nút mở menu điều hướng */}
    <SidebarTrigger
      className="absolute left-1 top-1/2 z-10 size-9 -translate-y-1/2 rounded-lg text-slate-400 hover:bg-slate-800 sm:hidden"
      aria-label="Mở menu điều hướng"
    />

    {/* Desktop: giữ icon tìm kiếm */}
    <Search
      size={16}
      className="absolute left-3 top-1/2 hidden -translate-y-1/2 text-slate-400 sm:block"
    />

    <input
      placeholder="Tìm SKU hoặc tên sản phẩm..."
      value={search}
      onChange={(e) =>
        setSearch(e.target.value)
      }
      className="
        h-11
        w-full
        rounded-xl
        border
        border-slate-700
        bg-slate-900
        py-2.5
        pl-11
        pr-3
        text-sm
        text-white
        outline-none
        placeholder:text-slate-500
        focus:border-cyan-500
        focus:ring-1
        focus:ring-cyan-500/30
        sm:h-12
        sm:pl-11
      "
    />

  </div>

  {/* TẤT CẢ SẢN PHẨM */}
  <select
    value={selectedProduct}
    onChange={(e) =>
      setSelectedProduct(e.target.value)
    }
    className="
      h-11
      w-[110px]
      shrink-0
      rounded-xl
      border
      border-slate-700
      bg-slate-900
      px-2.5
      text-[12px]
      font-medium
      text-white
      outline-none
      focus:border-cyan-500
      sm:h-12
      sm:w-64
      sm:px-3
      sm:text-sm
    "
  >
    <option value="all">
      Tất cả SP
    </option>

    {[
      ...new Set(
        productsData.map(
          (x) => x.name
        )
      ),
    ].map((name) => (
      <option
        key={name}
        value={name}
      >
        {name}
      </option>
    ))}
  </select>

</div>

              <div className="create-order-stock-toolbar mb-2 flex items-center justify-between gap-2 sm:mb-4 sm:flex-row">

                <span className="create-order-product-count rounded-full bg-slate-800 px-2 py-0.5 text-[10px] text-slate-300 sm:px-3 sm:py-1 sm:text-sm">
                  {productsData.length} sản phẩm
                </span>

               <div className="create-order-stock-filters flex max-w-full gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">

  <button
    onClick={() => setStockFilter('all')}
    className={`min-h-9 rounded-full px-3 py-1.5 text-[10px] font-medium sm:px-4 sm:py-2 sm:text-sm ${
      stockFilter === 'all'
        ? 'bg-cyan-500 text-white'
        : 'bg-slate-800 text-slate-300'
    }`}
  >
    Tất cả
  </button>

  <button
    onClick={() => setStockFilter('active')}
    className={`min-h-9 rounded-full px-3 py-1.5 text-[10px] font-medium sm:px-4 sm:py-2 sm:text-sm ${
      stockFilter === 'active'
        ? 'bg-green-500 text-white'
        : 'bg-slate-800 text-slate-300'
    }`}
  >
    Còn hàng
  </button>

  <button
    onClick={() => setStockFilter('low')}
    className={`min-h-9 rounded-full px-3 py-1.5 text-[10px] font-medium sm:px-4 sm:py-2 sm:text-sm ${
      stockFilter === 'low'
        ? 'bg-yellow-500 text-black'
        : 'bg-slate-800 text-slate-300'
    }`}
  >
    Sắp hết
  </button>

  <button
    onClick={() => setStockFilter('out')}
    className={`min-h-9 rounded-full px-3 py-1.5 text-[10px] font-medium sm:px-4 sm:py-2 sm:text-sm ${
      stockFilter === 'out'
        ? 'bg-red-500 text-white'
        : 'bg-slate-800 text-slate-300'
    }`}
  >
    Hết hàng
  </button>

</div>


              </div>

            </div>

       <div
  className="
    -mt-2
    h-[260px] min-h-0 max-h-[260px]
    overflow-y-auto
    sm:h-[300px]
    sm:max-h-[300px]
    lg:h-[300px]
    lg:max-h-[300px]
    rounded-md
    border
    border-slate-800
    custom-scroll
    create-order-product-list
  "
>

  <div
    className="
      sticky
      top-0
      z-10
      hidden
      sm:grid
      grid-cols-12
      border-b
      border-slate-700
      bg-slate-950
      px-4
      py-3
      text-xs
      font-bold
      uppercase
      tracking-wide
      text-slate-400
    "
  >
    <div className="col-span-5">
      Sản phẩm
    </div>

    <div className="col-span-3 text-center">
      Giá tiền
    </div>

    <div className="col-span-2 text-center">
      SL
    </div>

    <div className="col-span-2 text-center">
      Thêm SP
    </div>
  </div>

   {(showAllProducts
      ? displayedProducts
      : displayedProducts.slice(0, 4)
    ).map((item) => (

  <div
    key={item.id}
    className="
      create-order-product-row
      grid
      grid-cols-[minmax(0,1fr)_auto]
      items-center
      gap-2
      border-b
      border-slate-800
      px-2.5
      py-2
      hover:bg-slate-900/40
      sm:grid-cols-12
      sm:gap-0
      sm:px-4
      sm:py-2.5
    "
  >
    {/* PRODUCT */}
    <div className="create-order-product-info min-w-0 flex items-center gap-2.5 sm:col-span-5 sm:gap-4">
      <img
        src={item.image_url || '/placeholder-product.png'}
        className="
          h-10
          w-10
          shrink-0
          rounded-lg
          object-cover
          sm:h-14
          sm:w-14
        "
        alt=""
      />

      <div className="min-w-0">
        <div className="break-words text-[12px] font-semibold leading-4 sm:text-base sm:leading-5">
          {getBaseProductName(item.name)}
        </div>

        <div className="mt-1">
          {Number(item.stock_quantity) > 5 && (
            <span className="inline-flex rounded-full bg-green-500/15 px-1.5 py-0.5 text-[9px] text-green-400 sm:px-2 sm:py-1 sm:text-[10px]">
              Còn hàng
            </span>
          )}

          {Number(item.stock_quantity) > 0 &&
            Number(item.stock_quantity) <= 5 && (
              <span className="inline-flex rounded-full bg-yellow-500/15 px-1.5 py-0.5 text-[9px] text-yellow-400 sm:px-2 sm:py-1 sm:text-[10px]">
                Sắp hết
              </span>
            )}

          {Number(item.stock_quantity) <= 0 && (
            <span className="inline-flex rounded-full bg-red-500/15 px-1.5 py-0.5 text-[9px] text-red-400 sm:px-2 sm:py-1 sm:text-[10px]">
              Hết hàng
            </span>
          )}
        </div>

        <div className="mt-0.5 truncate text-[8px] leading-3 text-slate-500 sm:text-sm sm:text-slate-400">
          {item.sku}
        </div>
      </div>
    </div>

    {/* MOBILE: price + actions stay together with guaranteed spacing.
        DESKTOP: wrapper becomes grid contents so the desktop columns remain. */}
    <div className="create-order-product-actions flex shrink-0 items-center justify-end gap-1.5 sm:contents">
      {/* PRICE */}
      <div
        className="
          create-order-product-price
          min-w-[78px]
          whitespace-nowrap
          text-right
          text-[11px]
          font-extrabold
          leading-5
          text-cyan-400
          sm:col-span-3
          sm:min-w-0
          sm:pl-0
          sm:text-center
          sm:text-[12px]
        "
      >
        {Number(item.sale_price).toLocaleString('vi-VN')} đ
      </div>

      {/* STOCK - desktop only */}
      <div className="hidden sm:col-span-2 sm:flex sm:items-center sm:justify-center">
        <span
          className="
            rounded-full
            border
            border-cyan-500/40
            bg-cyan-500/20
            px-2
            py-0.5
            text-[10px]
            font-bold
            text-cyan-300
          "
        >
          {item.stock_quantity}
        </span>
      </div>

      {/* ACTIONS */}
      <div className="flex w-full shrink-0 items-center justify-end gap-1.5 sm:col-span-2 sm:justify-end">
        {/* NHẬP KHO NHANH */}
        {Number(item.stock_quantity) <= 5 ? (
          <button
            type="button"
            onClick={() => {
              router.push(
                `/kho-hang/nhap-kho?productId=${encodeURIComponent(
                  item.id
                )}&sku=${encodeURIComponent(item.sku || '')}`
              )
            }}
            className="
              create-order-stock-add
              flex
              h-9
              min-w-[42px]
              shrink-0
              items-center
              justify-center
              rounded-lg
              border
              border-yellow-500/40
              bg-yellow-500/10
              px-2
              text-[9px]
              font-bold
              text-yellow-400
              transition
              hover:bg-yellow-500/20
              active:scale-95
              sm:h-8
              sm:min-w-0
              sm:px-2
              sm:text-[10px]
            "
            title="Nhập kho nhanh"
            aria-label={`Nhập kho ${item.name || item.sku || ''}`}
          >
            <span className="sm:hidden">Nhập</span>
            <span className="hidden sm:inline">Nhập kho</span>
          </button>
        ) : (
          <span
            aria-hidden="true"
            className="hidden h-8 min-w-[68px] shrink-0 sm:block"
          />
        )}

        {/* THÊM SẢN PHẨM */}
        <button
          type="button"
          onClick={() => addToCart(item)}
          disabled={Number(item.stock_quantity) <= 0}
          className="
            create-order-add-button
            flex
            h-9
            w-9
            shrink-0
            items-center
            justify-center
            rounded-lg
            bg-cyan-500
            text-base
            font-bold
            text-white
            transition
            hover:bg-cyan-400
            active:scale-95
            disabled:cursor-not-allowed
            disabled:opacity-40
            sm:h-9
            sm:w-9
            sm:rounded-lg
            sm:text-sm
          "
          title="Thêm vào giỏ"
          aria-label={`Thêm ${item.name || item.sku || ''} vào giỏ`}
        >
          +
        </button>
      </div>
    </div>
  </div>
))}
</div>


{/* MOBILE PRODUCT LIST TOGGLE */}
<div className="flex h-7 items-center justify-center sm:hidden">
  {displayedProducts.length > 4 && (
    <button
      type="button"
      onClick={() => setShowAllProducts((prev) => !prev)}
      className="px-3 py-0.5 text-[10px] font-medium text-cyan-400 hover:text-cyan-300"
    >
      {showAllProducts
        ? 'Thu gọn sản phẩm ↑'
        : `Xem thêm ${displayedProducts.length - 4} sản phẩm ↓`}
    </button>
  )}
</div>

{/* CART */}

<div
 className="
create-order-cart
mt-2
rounded-xl
border
border-slate-800
bg-slate-900/50
p-2
sm:mt-3
sm:p-3
"
>

  <div className="mb-2 flex items-center justify-between gap-2 sm:mb-4 sm:flex-row">

  <h2 className="text-sm font-bold sm:text-xl">
    Giỏ hàng (
    {cart.reduce(
      (s, item) => s + item.quantity,
      0
    )}
    )
  </h2>

  {cart.length > 0 && (
    <button
      onClick={() => setCart([])}
      className="
        rounded-md
        border
        border-red-500/40
        px-2
        py-1
        whitespace-nowrap
        text-[9px]
        sm:px-3
        sm:py-2
        sm:text-sm
        text-red-400
        hover:bg-red-500/10
      "
    >
      <span className="inline-flex items-center justify-center gap-1.5">
        <Trash2 size={13} strokeWidth={1.8} />
        <span>Xóa tất cả</span>
      </span>
    </button>
  )}

</div>

  {cart.length === 0 ? (

    <div className="text-center text-slate-500">
      Chưa có sản phẩm
    </div>

  ) : (

    <div className="space-y-1 sm:space-y-3">

      {cart.map((item) => (
        <div key={item.product.id} className="co-cart-item">
          <img
            src={item.product.image_url || '/placeholder-product.png'}
            className="co-cart-image"
            alt={item.product.name || 'Sản phẩm'}
          />

          <div className="co-cart-info">
            <div className="co-cart-product-copy">
              <div className="co-cart-name">
                {getBaseProductName(item.product.name)}
              </div>
              <div className="co-cart-sku">
                {item.product.sku}
                {item.product.color ? ` · ${item.product.color}` : ''}
              </div>
            </div>

            <div className="co-cart-discount">
              <label htmlFor={`discount-${item.product.id}`}>Giảm SP:</label>
              <input
                id={`discount-${item.product.id}`}
                type="number"
                inputMode="decimal"
                min="0"
                max={item.itemDiscountType === 'percent' ? 100 : undefined}
                value={item.itemDiscountValue}
                onChange={(e) => updateItemDiscount(item.product.id, {
                  itemDiscountValue: e.target.value,
                })}
                onBlur={() => updateItemDiscount(item.product.id, {
                  itemDiscountValue: Math.max(
                    0,
                    item.itemDiscountType === 'percent'
                      ? Math.min(100, Number(item.itemDiscountValue) || 0)
                      : Number(item.itemDiscountValue) || 0,
                  ),
                })}
                aria-label={`Mức giảm giá ${item.product.name}`}
              />
              <select
                value={item.itemDiscountType}
                onChange={(e) => updateItemDiscount(item.product.id, {
                  itemDiscountType: e.target.value as 'amount' | 'percent',
                })}
                aria-label={`Loại giảm giá ${item.product.name}`}
              >
                <option value="amount">VND / SP</option>
                <option value="percent">%</option>
              </select>
            </div>

            {getItemDiscount(item) > 0 && (
              <div className="co-cart-saving">
                Tiết kiệm {(getItemDiscount(item) / Math.max(1, item.quantity)).toLocaleString('vi-VN')} đ / sản phẩm
              </div>
            )}
          </div>

          <div className="co-cart-actions">
            <div className="co-cart-price">
              {(Number(item.product.original_price || 0) > Number(item.price || 0) || getItemDiscount(item) > 0) && (
                <span className="co-cart-original-price">
                  {(Number(item.product.original_price || 0) > Number(item.price || 0)
                    ? Number(item.product.original_price)
                    : Number(item.price || 0)
                  ).toLocaleString('vi-VN')} đ
                </span>
              )}
              <strong>
                {(getItemNetTotal(item) / Math.max(1, item.quantity)).toLocaleString('vi-VN')} đ
              </strong>
            </div>

            <div className="co-cart-action-row">
              <div className="co-cart-quantity">
                <button type="button" onClick={() => updateQty(item.product.id, -1)} aria-label="Giảm số lượng">−</button>
                <span>{item.quantity}</span>
                <button type="button" onClick={() => updateQty(item.product.id, 1)} aria-label="Tăng số lượng">+</button>
              </div>

              <button
                type="button"
                onClick={() => removeLine(item.product.id)}
                aria-label="Xóa sản phẩm"
                className="co-cart-remove"
              >
                <Trash2 size={17} />
              </button>
            </div>
          </div>
        </div>
      ))}

      <div className="mt-1.5 border-t border-slate-700 pt-1.5 sm:mt-2 sm:pt-2">

        <div className="flex justify-between text-sm font-semibold sm:mt-2 sm:text-[17px]">
          <span>Tạm tính</span>
          <span>{subtotal.toLocaleString('vi-VN')} đ</span>
        </div>

        {productDiscountTotal > 0 && (
          <div className="mt-1 flex justify-between text-xs text-green-400">
            <span>Giảm giá sản phẩm</span>
            <span>−{productDiscountTotal.toLocaleString('vi-VN')} đ</span>
          </div>
        )}

        <div className="mt-1 flex justify-between text-sm font-bold text-green-400 sm:mt-2">
          <span>Tổng</span>
          <span>
            {total.toLocaleString('vi-VN')} đ
          </span>
        </div>

      </div>

    </div>

  )}

</div>

</div>

{/* RIGHT SIDEBAR */}

<div className="create-order-right min-w-0 scroll-mt-4 border-t border-slate-800 pt-4 lg:col-span-5 lg:border-0 lg:pt-0">

  <div
    className="
      create-order-customer
      rounded-xl
      border
      border-slate-800
      bg-slate-900
      p-2
      sm:p-5
      lg:p-6
      lg:sticky
      lg:top-4
      shadow-lg
    "
    style={{ fontFamily: 'Arial, Helvetica, sans-serif' }}
  >

  <div className="space-y-2 sm:space-y-4">
              <h2 className="mb-2 text-sm font-bold sm:mb-3 sm:text-xl">
  Thông Tin Khách hàng
</h2>

  <div className="relative">

  <input
    placeholder="Mã KH (tự động điền khi tìm thấy SĐT)"
    value={customerCode}
    onChange={(e) => {
      setCustomerCode(e.target.value)
    }}
    onBlur={() =>
      findCustomer(customerCode)
    }
    className="
      h-9
      w-full
      rounded-md
      border
      border-cyan-700
      bg-slate-900
      px-2.5
      py-1.5
      text-sm
      leading-none
      text-cyan-400
      sm:h-11
      sm:px-3
      sm:py-2
      font-semibold
      placeholder:text-cyan-500/70
    "
  />

</div>

{customerCode && (

  <div
    className="
      mt-2
      inline-flex
      rounded-full
      bg-cyan-500/20
      px-3
      py-1
      text-xs
      font-semibold
      text-cyan-400
    "
  >
    {customerCode}
  </div>

)}

<div className="mt-3 grid grid-cols-[104px_1fr] gap-2">
  <div>
    <label className="mb-1 block text-[11px] font-medium text-slate-400">
      Danh xưng
    </label>

    <div className="grid grid-cols-2 gap-1.5">
      {(['Anh', 'Chị'] as const).map((title) => (
        <button
          key={title}
          type="button"
          onClick={() => setCustomerTitle(title)}
          className={`
            h-9
            rounded-lg
            border
            text-sm
            font-bold
            transition
            active:scale-95
            ${
              customerTitle === title
                ? 'border-cyan-400 bg-cyan-500/15 text-cyan-300'
                : 'border-slate-700 bg-slate-900 text-slate-400 hover:border-slate-600'
            }
          `}
          aria-pressed={customerTitle === title}
        >
          {title}
        </button>
      ))}
    </div>
  </div>

  <div className="relative">
    <label className="mb-1 block text-[11px] font-medium text-slate-400">
      Tên khách hàng
    </label>
    <User
      size={15}
      className="absolute left-4 top-[39px] -translate-y-1/2 text-slate-400"
    />
    <input
      placeholder="Tên khách hàng"
      value={customerName}
      onChange={(e) => setCustomerName(e.target.value.toUpperCase())}
      className="uppercase h-9 w-full rounded-lg border border-slate-700 bg-slate-900 py-1.5 pl-12 pr-4 text-sm outline-none focus:border-cyan-500 sm:h-11 sm:py-3"
    />
  </div>
</div>

             <div className="relative">

  <Phone
    size={15}
    className="
      absolute
      left-4
      top-1/2
      -translate-y-1/2
      text-slate-400
    "
  />

  <input
    placeholder="Số điện thoại"
    value={customerPhone}
    onChange={(e) => {
      setCustomerPhone(e.target.value)
    }}
    className="
      mt-1.5
      w-full
      rounded-md
      border
      border-slate-700
      bg-slate-900
      h-9
      py-1.5
      pl-10
      pr-3
      text-sm
      sm:mt-2
      sm:h-11
      sm:py-2.5
      sm:pl-12
      sm:pr-4
      sm:text-sm
    "
  />

</div>

{phoneLookupLoading && (
  <p className="mt-2 text-xs text-cyan-400">Đang kiểm tra số điện thoại...</p>
)}

{existingPhoneCustomer && (
  <div className="mt-2 space-y-2 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3">
    <div className="flex items-start gap-2">
      <Phone size={15} className="mt-0.5 shrink-0 text-amber-400" />
      <div className="min-w-0">
        <p className="text-xs font-bold text-amber-300">Số điện thoại đã được tạo</p>
        <p className="mt-1 text-xs text-slate-200">
          Khách hàng: <strong>{existingPhoneCustomer.full_name || 'Chưa có tên'}</strong>
        </p>
        <p className="text-xs text-slate-300">
          Mã KH: <strong className="text-cyan-300">{existingPhoneCustomer.customer_display_code || existingPhoneCustomer.customer_code || 'Chưa có mã'}</strong>
        </p>
        <p className="mt-1 text-xs text-slate-200">
          Đã mua hàng: <strong className="text-emerald-300">
            {existingCustomerPurchaseTotal === null
              ? 'Đang truy xuất...'
              : `${existingCustomerPurchaseTotal.toLocaleString('vi-VN')} ₫`}
          </strong>
          {existingCustomerPurchaseTotal !== null && (
            <span className="ml-1 text-slate-400">
              ({existingCustomerOrderCount} đơn)
            </span>
          )}
        </p>
      </div>
    </div>
  </div>
)}

<div className="mt-3">
  <label className="mb-1 block text-[11px] font-medium text-slate-400">
    Nguồn khách hàng
  </label>

  <div className="grid grid-cols-4 gap-1.5">
    {[
      { value: 'Facebook', label: 'FB' },
      { value: 'IG', label: 'IG' },
      { value: 'Zalo', label: 'Zalo' },
      { value: 'Website', label: 'Website' },
    ].map((source) => (
      <button
        key={source.value}
        type="button"
        onClick={() => setCustomerSource(source.value)}
        className={`
          h-9
          rounded-lg
          border
          px-1
          text-[11px]
          font-semibold
          transition
          active:scale-95
          ${
            customerSource === source.value
              ? 'border-cyan-400 bg-cyan-500/15 text-cyan-300'
              : 'border-slate-700 bg-slate-900 text-slate-400 hover:border-slate-600'
          }
        `}
        aria-pressed={customerSource === source.value}
      >
        {source.label}
      </button>
    ))}
  </div>
</div>

<div className="mt-3 mb-3">
  <label className="mb-1 block text-[11px] font-medium text-slate-400">Take note</label>
  <textarea
    value={customerNote}
    onChange={(e) => setCustomerNote(e.target.value)}
    placeholder="Ghi chú về khách hàng..."
    rows={2}
    className="w-full resize-none rounded-md border border-slate-700 bg-slate-900 px-3 py-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-cyan-500"
  />
</div>

              {/* ADDRESS */}

              <div className="mb-3 space-y-1.5 sm:mb-5 sm:space-y-2.5">

                <div className="flex items-center gap-2">
                  <MapPin size={15} className="text-cyan-400" />
                  <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                    Địa chỉ giao hàng
                  </span>

                  {addressLoading && (
                    <span className="text-[10px] text-slate-500">
                      Đang tải...
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">

                  <div className="relative">
  <button
    type="button"
    onClick={() => {
      setProvinceOpen((open) => !open)
      setProvinceSearch('')
    }}
    className="flex h-9 w-full items-center justify-between rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-left text-xs text-white outline-none transition hover:border-slate-600 focus:border-cyan-500 sm:h-11 sm:px-3 sm:py-3 sm:text-sm"
  >
    <span className={selectedProvince ? 'text-white' : 'text-slate-400'}>
      {provinces.find(
        (province) =>
          String(province.code) === String(selectedProvince)
      )?.name ? getProvinceDisplayName(provinces.find((province) => String(province.code) === String(selectedProvince))?.name || '') : 'Tỉnh / TP'}
    </span>

    <ChevronDown
      size={16}
      className={`shrink-0 text-slate-400 transition-transform ${
        provinceOpen ? 'rotate-180' : ''
      }`}
    />
  </button>

  {provinceOpen && (
    <div className="absolute left-0 top-[calc(100%+6px)] z-50 w-full overflow-hidden rounded-xl border border-slate-700 bg-slate-950 shadow-2xl">
      <div className="border-b border-slate-800 p-2">
        <div className="relative">
          <Search
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
          />
          <input
            autoFocus
            value={provinceSearch}
            onChange={(e) => setProvinceSearch(e.target.value)}
            placeholder="Tìm nhanh tỉnh / thành phố..."
            className="min-h-9 w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 pl-8 text-xs sm:min-h-10 sm:px-3 sm:pl-9 sm:text-sm text-white outline-none focus:border-cyan-500"
          />
        </div>
      </div>

      <div className="max-h-60 overflow-y-auto p-1">
        {filteredProvinces.length === 0 ? (
          <div className="px-3 py-4 text-center text-sm text-slate-500">
            Không tìm thấy tỉnh / thành phố
          </div>
        ) : (
          filteredProvinces.map((province) => (
            <button
              key={province.code}
              type="button"
              onClick={() => {
                setSelectedProvince(String(province.code))
                setDistrictOpen(false)
                setWardOpen(false)
                setProvinceOpen(false)
                setProvinceSearch('')
              }}
              className={`w-full rounded-lg px-3 py-2.5 text-left text-sm transition hover:bg-slate-800 ${
                String(province.code) === String(selectedProvince)
                  ? 'bg-cyan-500/10 text-cyan-400'
                  : 'text-slate-200'
              }`}
            >
              {getProvinceDisplayName(province.name)}
            </button>
          ))
        )}
      </div>
    </div>
  )}
</div>

                  {/* District searchable dropdown: đô thị ưu tiên, hiển thị khoảng 6 dòng */}
                  <div className="relative min-w-0">
                    <button
                      type="button"
                      disabled={!selectedProvince}
                      onClick={() => {
                        setDistrictOpen((open) => !open)
                        setDistrictSearch('')
                        setWardOpen(false)
                      }}
                      className="flex h-9 w-full items-center justify-between rounded-md border border-slate-700 bg-slate-900 px-2.5 text-left text-xs text-white outline-none transition hover:border-slate-600 focus:border-cyan-500 disabled:cursor-not-allowed disabled:opacity-40 sm:h-11 sm:px-3 sm:text-sm"
                    >
                      <span className={selectedDistrict ? 'truncate text-white' : 'truncate text-slate-400'}>
                        {districts.find((item) => String(item.code) === String(selectedDistrict))?.name || 'Quận / Huyện'}
                      </span>
                      <ChevronDown size={15} className={`ml-2 shrink-0 text-slate-400 transition-transform ${districtOpen ? 'rotate-180' : ''}`} />
                    </button>
                    {districtOpen && (
                      <div className="absolute left-0 top-[calc(100%+5px)] z-[60] w-full min-w-[190px] overflow-hidden rounded-xl border border-slate-700 bg-slate-950 shadow-2xl">
                        <div className="border-b border-slate-800 p-2">
                          <div className="relative">
                            <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-500" />
                            <input autoFocus value={districtSearch} onChange={(e) => setDistrictSearch(e.target.value)} placeholder="Tìm nhanh quận / huyện..." className="h-9 w-full rounded-lg border border-slate-700 bg-slate-900 pl-8 pr-2 text-xs text-white outline-none placeholder:text-slate-500 focus:border-cyan-500" />
                          </div>
                        </div>
                        <div className="max-h-[216px] overflow-y-auto p-1">
                          {filteredDistricts.length ? filteredDistricts.map((district) => (
                            <button key={district.code} type="button" onClick={() => { setSelectedDistrict(String(district.code)); setDistrictOpen(false); setDistrictSearch('') }} className={`w-full rounded-lg px-3 py-2.5 text-left text-xs transition hover:bg-slate-800 sm:text-sm ${String(district.code) === String(selectedDistrict) ? 'bg-cyan-500/10 text-cyan-400' : 'text-slate-200'}`}>
                              {district.name}
                            </button>
                          )) : <p className="px-3 py-4 text-center text-xs text-slate-500">Không tìm thấy quận / huyện</p>}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Ward searchable dropdown: phường ưu tiên trước xã, hiển thị khoảng 6 dòng */}
                  <div className="relative min-w-0">
                    <button
                      type="button"
                      disabled={!selectedDistrict}
                      onClick={() => {
                        setWardOpen((open) => !open)
                        setWardSearch('')
                        setDistrictOpen(false)
                      }}
                      className="flex h-9 w-full items-center justify-between rounded-md border border-slate-700 bg-slate-900 px-2.5 text-left text-xs text-white outline-none transition hover:border-slate-600 focus:border-cyan-500 disabled:cursor-not-allowed disabled:opacity-40 sm:h-11 sm:px-3 sm:text-sm"
                    >
                      <span className={selectedWard ? 'truncate text-white' : 'truncate text-slate-400'}>
                        {wards.find((item) => String(item.code) === String(selectedWard))?.name || 'Phường / Xã'}
                      </span>
                      <ChevronDown size={15} className={`ml-2 shrink-0 text-slate-400 transition-transform ${wardOpen ? 'rotate-180' : ''}`} />
                    </button>
                    {wardOpen && (
                      <div className="absolute right-0 top-[calc(100%+5px)] z-[60] w-full min-w-[190px] overflow-hidden rounded-xl border border-slate-700 bg-slate-950 shadow-2xl">
                        <div className="border-b border-slate-800 p-2">
                          <div className="relative">
                            <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-500" />
                            <input autoFocus value={wardSearch} onChange={(e) => setWardSearch(e.target.value)} placeholder="Tìm nhanh phường / xã..." className="h-9 w-full rounded-lg border border-slate-700 bg-slate-900 pl-8 pr-2 text-xs text-white outline-none placeholder:text-slate-500 focus:border-cyan-500" />
                          </div>
                        </div>
                        <div className="max-h-[216px] overflow-y-auto p-1">
                          {filteredWards.length ? filteredWards.map((ward) => (
                            <button key={ward.code} type="button" onClick={() => { setSelectedWard(String(ward.code)); setWardOpen(false); setWardSearch('') }} className={`w-full rounded-lg px-3 py-2.5 text-left text-xs transition hover:bg-slate-800 sm:text-sm ${String(ward.code) === String(selectedWard) ? 'bg-cyan-500/10 text-cyan-400' : 'text-slate-200'}`}>
                              {ward.name}
                            </button>
                          )) : <p className="px-3 py-4 text-center text-xs text-slate-500">Không tìm thấy phường / xã</p>}
                        </div>
                      </div>
                    )}
                  </div>

                </div>

                <input
                  placeholder="Số nhà, tên đường / căn hộ"
                  value={streetAddress}
                  onChange={(e) => setStreetAddress(e.target.value.toUpperCase())}
                  className="uppercase h-9 w-full rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white placeholder:text-slate-500 outline-none transition focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/30 sm:h-11 sm:px-3 sm:py-3 sm:text-sm"
                />

                {customerAddress && (
                  <div className="rounded-md border border-slate-800 bg-slate-950/70 px-2.5 py-1.5 text-[10px] leading-4 sm:px-3 sm:py-2 sm:text-[11px] sm:leading-5 text-slate-400">
                    <span className="mr-1 font-medium text-slate-500">
                      Địa chỉ đầy đủ:
                    </span>
                    {customerAddress}
                  </div>
                )}

              </div>

</div>

{/* PAYMENT */}

<div
  className="create-order-payment border-0 bg-transparent p-0"
  style={{ fontFamily: 'Arial, Helvetica, sans-serif' }}
>
  
  <div className="space-y-1.5 sm:space-y-2">

    <h2 className="mb-1.5 text-sm font-semibold sm:mb-2 sm:text-lg">
  Thanh toán
</h2>

    {/* Giảm giá */}

   <div>

  <label className="text-xs text-slate-400">
    Giảm giá đơn hàng
  </label>

  <div className="mt-1 flex gap-2">

    <input
      type="number"
      value={discountValue}
      onChange={(e) =>
        setDiscountValue(Number(e.target.value))
      }
      placeholder="0"
      className="
        flex-1
        h-9
        rounded-md
        border
        border-slate-700
        bg-slate-900
        px-2.5
        py-1.5
        text-sm
        sm:h-11
        sm:px-3
        sm:py-2
      "
    />

    <select
      value={discountType}
      onChange={(e) =>
        setDiscountType(
          e.target.value as 'amount' | 'percent'
        )
      }
      className="
        h-9
        w-20
        rounded-md
        border
        border-slate-700
        bg-slate-900
        px-2
        py-1.5
        text-sm
        sm:h-11
        sm:w-24
        sm:px-3
        sm:py-2
      "
    >
      <option value="amount">VND / SP</option>
      <option value="percent">%</option>
    </select>

  </div>

</div>
    {/* Ship */}

    <div>
      <label className="text-xs text-slate-400">
        Phí ship
      </label>

      <input
        type="number"
        value={shippingFee}
        onChange={(e) =>
          setShippingFee(Number(e.target.value))
        }
        className="mt-0.5 h-9 w-full rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-sm sm:mt-1 sm:h-11 sm:px-3 sm:py-2.5 sm:text-sm"
      />
    </div>

    {/* Thanh toán */}

    <div>
      <label className="text-xs text-slate-400">
        Phương thức thanh toán
      </label>

      <div className="mt-1 grid grid-cols-2 gap-1.5 sm:grid-cols-4">
        {[
         
          { value: 'bank', label: 'Chuyển khoản' },
          { value: 'cod', label: 'COD' },
        
        ].map((method) => (
          <button
            key={method.value}
            type="button"
            onClick={() => setPaymentMethod(method.value)}
            className={`
              h-9
              rounded-lg
              border
              px-2
              text-[11px]
              font-semibold
              transition
              active:scale-[0.98]
              sm:h-11
              sm:text-xs
              ${
                paymentMethod === method.value
                  ? 'border-cyan-400 bg-cyan-500/10 text-cyan-300'
                  : 'border-slate-700 bg-slate-900 text-slate-400 hover:border-slate-600 hover:text-slate-200'
              }
            `}
            aria-pressed={paymentMethod === method.value}
          >
            {method.label}
          </button>
        ))}
      </div>
    </div>

    {/* ĐVVC */}

    <div>
      <label className="text-xs text-slate-400">
        Đơn vị vận chuyển
      </label>

      <div className="mt-1 grid grid-cols-2 gap-1.5 sm:grid-cols-4">
        {[
          { value: 'GHN', label: 'GHN' },
          { value: 'GHTK', label: 'Ahamove' },
          { value: 'J&T', label: 'Grab' },
          { value: 'Viettel', label: 'Viettel' },
          
        ].map((provider) => (
          <button
            key={provider.value}
            type="button"
            onClick={() => setShippingProvider(provider.value)}
            className={`
              h-9
              rounded-lg
              border
              px-2
              text-[11px]
              font-semibold
              transition
              active:scale-[0.98]
              sm:h-11
              sm:text-xs
              ${
                shippingProvider === provider.value
                  ? 'border-cyan-400 bg-cyan-500/10 text-cyan-300'
                  : 'border-slate-700 bg-slate-900 text-slate-400 hover:border-slate-600 hover:text-slate-200'
              }
            `}
            aria-pressed={shippingProvider === provider.value}
          >
            {provider.label}
          </button>
        ))}
      </div>
    </div>

    {/* HÌNH THỨC VẬN CHUYỂN */}

    <div className="mt-3">
      <label className="text-xs text-slate-400">
        Hình thức vận chuyển
      </label>

      <div className="mt-1 grid grid-cols-2 gap-1.5">
        {[
          { value: 'standard', label: 'GH Tiêu Chuẩn' },
          { value: 'express', label: 'Giao Hỏa Tốc' },
        ].map((method) => (
          <button
            key={method.value}
            type="button"
            onClick={() => setShippingMethod(method.value)}
            className={`
              h-9
              rounded-lg
              border
              px-2
              text-[11px]
              font-semibold
              transition
              active:scale-[0.98]
              sm:h-11
              sm:text-xs
              ${
                shippingMethod === method.value
                  ? 'border-cyan-400 bg-cyan-500/10 text-cyan-300'
                  : 'border-slate-700 bg-slate-900 text-slate-400 hover:border-slate-600 hover:text-slate-200'
              }
            `}
            aria-pressed={shippingMethod === method.value}
          >
            {method.label}
          </button>
        ))}
      </div>
    </div>

    {/* Đã thu */}
    
  <label className="text-xs text-slate-400">
    Đã thu trước
  </label>

  <input
    type="number"
    value={paidAmount}
    onChange={(e) =>
      setPaidAmount(Number(e.target.value))
    }
    className="mt-1 h-9 w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-1.5 text-sm sm:h-11 sm:py-2.5"
  />
</div>

{/* TOTAL */}

<div className="create-order-total-summary mt-3 border-t border-slate-700/70 pt-3 sm:mt-5 sm:pt-4">
  <div className="flex justify-between">
    <span>Tạm tính</span>
    <span>
      {subtotal.toLocaleString('vi-VN')} đ
    </span>
  </div>

  {productDiscountTotal > 0 && (
    <div className="mt-1.5 flex justify-between text-sm text-green-400 sm:mt-3">
      <span>{productDiscountLabel}</span>
      <span>−{productDiscountTotal.toLocaleString('vi-VN')} đ</span>
    </div>
  )}

  <div className="mt-1.5 flex justify-between text-sm sm:mt-3">
    <span>Giảm giá đơn hàng</span>
    <span>{discountAmount.toLocaleString('vi-VN')} đ</span>
  </div>

  <div className="mt-1.5 flex justify-between text-sm sm:mt-3">
    <span>Phí ship</span>
    <span>
      {shippingFee.toLocaleString('vi-VN')} đ
    </span>
  </div>

  <div className="my-2 border-t border-slate-700 sm:my-4" />

  <div className="flex justify-between text-green-400 text-1xl font-bold">
    <span>Thành Tiền</span>
    <span>
      {total.toLocaleString('vi-VN')} đ
    </span>
  </div>

  <div className="flex justify-between text-blue-400 text-1xl font-bold">
    <span>Còn Lại</span>
    <span>
      {Math.max(total - paidAmount, 0).toLocaleString('vi-VN')} đ
    </span>
  </div>

  <button
    onClick={openOrderConfirmation}
    className="
      mt-3
      w-full
      rounded-md
      bg-cyan-500
      py-3
      text-base
      sm:mt-6
      sm:py-4
      sm:text-lg
      font-bold
      text-white
      hidden sm:block
    "
  >
    Xác nhận tạo đơn
  </button>

</div>

</div>

</div>

       </div>

        {/* Mobile sticky checkout summary: giữ node ổn định để tránh React insertBefore khi mở/đóng hóa đơn */}
        <div
          className={`create-order-mobile-checkout fixed inset-x-0 bottom-0 z-[80] bg-slate-950 px-4 pt-3 sm:hidden ${showPrint ? 'hidden' : ''}`}
          aria-hidden={showPrint}
          style={{ paddingBottom: 'calc(12px + env(safe-area-inset-bottom))' }}
        >
          <div className="mx-auto flex max-w-xl items-center gap-3">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                <ShoppingCart size={13} />
                <span>{cart.reduce((sum, item) => sum + item.quantity, 0)} sản phẩm</span>
              </div>
              <div className="mt-0.5 truncate text-base font-extrabold tracking-tight text-emerald-400">
                {total.toLocaleString('vi-VN')} đ
              </div>
              <div className="text-[10px] text-slate-500">
                Còn lại: {Math.max(total - paidAmount, 0).toLocaleString('vi-VN')} đ
              </div>
            </div>
            <button
              type="button"
              onClick={openOrderConfirmation}
              disabled={cart.length === 0}
              className="flex h-12 shrink-0 items-center justify-center gap-2 rounded-lg bg-cyan-500 px-5 text-sm font-bold text-white transition hover:bg-cyan-400 active:scale-[.98] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Xác nhận đơn
              <Check size={16} />
            </button>
          </div>
        </div>

        <style>{`
          /* Clean, consistent order form styling */
          .create-order-page,
          .create-order-page * {
            font-family: Arial, Helvetica, sans-serif !important;
            box-sizing: border-box;
          }
          .create-order-page { color: #e2e8f0; }
          .create-order-cart,
          .create-order-customer {
            border: 1px solid rgba(100,116,139,.24) !important;
            border-radius: 14px !important;
            background: #0d1728 !important;
            box-shadow: none !important;
          }
          .create-order-customer { padding: 20px !important; }
          /* Payment is a section inside the customer panel, not another card. */
          .create-order-payment {
            border: 0 !important;
            border-radius: 0 !important;
            background: transparent !important;
            box-shadow: none !important;
            padding: 0 !important;
          }
          .create-order-customer h2,
          .create-order-payment h2,
          .create-order-cart h2 {
            color: #f1f5f9;
            font-weight: 700 !important;
            letter-spacing: 0 !important;
          }
          .create-order-customer h2 {
            margin: 0 0 16px !important;
            padding: 0 0 12px !important;
            border-bottom: 1px solid rgba(100,116,139,.22);
          }
          .create-order-payment h2 {
            margin: 18px 0 12px !important;
            padding: 0 !important;
            border: 0 !important;
          }
          .create-order-page input,
          .create-order-page select,
          .create-order-page textarea {
            border-color: rgba(100,116,139,.34) !important;
            background-color: #111d30 !important;
            box-shadow: none !important;
          }
          .create-order-page input:focus,
          .create-order-page select:focus,
          .create-order-page textarea:focus {
            border-color: #06b6d4 !important;
            outline: none !important;
          }
          .create-order-total-summary {
            border: 0 !important;
            border-radius: 0 !important;
            background: transparent !important;
            box-shadow: none !important;
            padding: 0 !important;
          }
          .create-order-cart-row,
          .create-order-product-row {
            box-shadow: none !important;
          }
          @media (max-width: 639px) {
            .create-order-stock-toolbar {
              display: flex !important;
              align-items: center !important;
              justify-content: space-between !important;
              gap: 6px !important;
              margin: 0 0 8px !important;
              min-width: 0 !important;
            }

            .create-order-product-count {
              flex: 0 0 auto !important;
              padding: 4px 7px !important;
              border: 1px solid rgba(100, 116, 139, .22);
              font-size: 9px !important;
              line-height: 1 !important;
              white-space: nowrap !important;
            }

            .create-order-stock-filters {
              flex: 1 1 auto !important;
              display: flex !important;
              justify-content: flex-end !important;
              gap: 5px !important;
              min-width: 0 !important;
              overflow-x: auto !important;
              padding: 0 0 2px !important;
              scrollbar-width: none !important;
            }

            .create-order-stock-filters::-webkit-scrollbar {
              display: none !important;
            }

            .create-order-stock-filters button {
              flex: 0 0 auto !important;
              min-height: 29px !important;
              height: 29px !important;
              padding: 0 9px !important;
              border-radius: 999px !important;
              font-size: 9px !important;
              line-height: 1 !important;
              font-weight: 650 !important;
              white-space: nowrap !important;
              letter-spacing: -.1px;
            }

            .create-order-page { display:flex !important; flex-direction:column !important; gap:14px !important; padding-bottom:calc(112px + env(safe-area-inset-bottom)) !important; }
            .create-order-left,.create-order-right { display:flex !important; flex-direction:column !important; gap:14px !important; width:100% !important; min-width:0 !important; }
            .create-order-left > div:first-child { display:flex; flex-direction:column; gap:10px; }
            .create-order-left > div:first-child > div:first-child { display:grid !important; grid-template-columns:minmax(0,1fr) 112px !important; gap:8px !important; margin-bottom:0 !important; }
            .create-order-left input,.create-order-left select,.create-order-right input,.create-order-right select,.create-order-right textarea { min-height:42px; border-radius:11px !important; font-size:13px !important; }

            .create-order-left > div:first-child {
              gap: 7px !important;
            }

            .create-order-left > div:first-child > div:first-child {
              grid-template-columns: minmax(0, 1fr) 96px !important;
              gap: 6px !important;
            }

            .create-order-left > div:first-child input,
            .create-order-left > div:first-child select {
              height: 36px !important;
              min-height: 36px !important;
              padding-top: 0 !important;
              padding-bottom: 0 !important;
              border-radius: 10px !important;
              font-size: 11px !important;
            }

            .create-order-stock-toolbar {
              gap: 5px !important;
              margin-bottom: 6px !important;
            }

            .create-order-product-count {
              padding: 3px 6px !important;
              font-size: 8px !important;
            }

            .create-order-stock-filters {
              gap: 4px !important;
            }

            .create-order-stock-filters button {
              height: 27px !important;
              min-height: 27px !important;
              padding: 0 8px !important;
              font-size: 8px !important;
            }

            .create-order-product-list { height:auto !important; min-height:0 !important; max-height:330px !important; overflow-y:auto !important; padding:7px !important; border-radius:16px !important; border:1px solid rgba(71,85,105,.55) !important; background:linear-gradient(160deg,rgba(15,23,42,.92),rgba(7,13,25,.96)); }
            .create-order-product-row { display:grid !important; grid-template-columns:minmax(0,1fr) auto !important; align-items:center !important; gap:8px !important; min-height:76px !important; margin:0 0 7px !important; padding:10px !important; border:1px solid rgba(71,85,105,.42) !important; border-radius:13px !important; background:rgba(15,23,42,.82) !important; }
            .create-order-product-row:last-child { margin-bottom:0 !important; }
            .create-order-product-info { min-width:0 !important; gap:10px !important; }
            .create-order-product-info img { width:48px !important; height:48px !important; border-radius:11px !important; border:1px solid rgba(148,163,184,.16); }
            .create-order-product-info > div { min-width:0 !important; }
            .create-order-product-info > div > div:first-child { display:-webkit-box; overflow:hidden; -webkit-box-orient:vertical; -webkit-line-clamp:2; font-size:12px !important; line-height:1.35 !important; }
            .create-order-product-price { min-width:0 !important; grid-column:2 !important; grid-row:1 !important; align-self:start !important; padding-top:2px !important; font-size:12px !important; font-weight:800 !important; text-align:right !important; }
            .create-order-product-actions { grid-column:2 !important; grid-row:1 !important; align-self:end !important; width:auto !important; gap:7px !important; }
            .create-order-product-actions button {
              min-height:29px !important;
              min-width:29px !important;
              width:29px !important;
              height:29px !important;
              padding:0 !important;
              border-radius:9px !important;
            }

            .create-order-product-actions .create-order-stock-add {
              width:auto !important;
              min-width:34px !important;
              height:26px !important;
              min-height:26px !important;
              padding:0 7px !important;
              border-radius:8px !important;
              font-size:9px !important;
              line-height:1 !important;
            }

            .create-order-product-actions .create-order-add-button {
              width:29px !important;
              min-width:29px !important;
              height:29px !important;
              min-height:29px !important;
              font-size:14px !important;
              border-radius:9px !important;
            }

            .create-order-cart,.create-order-customer { width:100% !important; border-radius:13px !important; padding:9px !important; border:1px solid rgba(100,116,139,.22) !important; background:#0d1728 !important; box-shadow:none !important; }
            .create-order-payment { width:100% !important; margin:0 !important; padding:0 !important; border:0 !important; border-radius:0 !important; background:transparent !important; box-shadow:none !important; }
            .create-order-cart h2,.create-order-customer h2,.create-order-payment h2 { font-size:15px !important; line-height:1.3 !important; letter-spacing:-.2px; }

            .create-order-cart-row { display:grid !important; grid-template-columns:46px minmax(0,1fr) auto !important; grid-template-areas:"image info price" "image quantity remove" !important; align-items:center !important; column-gap:9px !important; row-gap:7px !important; min-width:0 !important; padding:10px !important; border:1px solid rgba(71,85,105,.5) !important; border-radius:13px !important; background:rgba(2,6,23,.34) !important; }
            .create-order-cart-image { grid-area:image !important; width:46px !important; height:46px !important; border-radius:11px !important; }
            .create-order-cart-info { grid-area:info !important; min-width:0 !important; align-self:end !important; }
            .create-order-cart-info > div:first-child { display:-webkit-box; overflow:hidden; -webkit-box-orient:vertical; -webkit-line-clamp:2; font-size:12px !important; line-height:1.35 !important; }
            .create-order-cart-info > div:last-child { font-size:9px !important; line-height:1.2 !important; }
            .create-order-cart-price { grid-area:price !important; align-self:end !important; font-size:12px !important; font-weight:800 !important; text-align:right !important; }
            .create-order-cart-quantity { grid-area:quantity !important; justify-self:start !important; gap:5px !important; }
            .create-order-cart-quantity button {
              width:24px !important;
              height:24px !important;
              min-width:24px !important;
              min-height:24px !important;
              border-radius:7px !important;
              padding:0 !important;
              font-size:11px !important;
            }
            .create-order-cart-remove {
              width:24px !important;
              height:24px !important;
              min-width:24px !important;
              min-height:24px !important;
              border-radius:7px !important;
              padding:0 !important;
              font-size:10px !important;
              line-height:1 !important;
            }
            .create-order-cart-quantity span { min-width:18px !important; font-size:10px !important; }
            .create-order-cart > div:first-child button {
              min-height:25px !important;
              height:25px !important;
              padding:0 8px !important;
              border-radius:8px !important;
              font-size:9px !important;
            }
            .create-order-cart > div:first-child button svg {
              width:11px !important;
              height:11px !important;
            }
            /* Cart row: keep the two real JSX rows in normal flow.
               The previous grid-area rules targeted class names that are not
               present in this markup and caused product details to overlap. */
            .create-order-cart-row {
              display:flex !important;
              flex-direction:column !important;
              align-items:stretch !important;
              gap:9px !important;
              min-width:0 !important;
              padding:10px !important;
              border:1px solid rgba(71,85,105,.5) !important;
              border-radius:13px !important;
              background:rgba(2,6,23,.34) !important;
            }
            .create-order-cart-row > div:first-child {
              display:flex !important;
              align-items:center !important;
              gap:9px !important;
              width:100% !important;
              min-width:0 !important;
            }
            .create-order-cart-row > div:first-child img {
              width:46px !important;
              height:46px !important;
              flex:0 0 46px !important;
              border-radius:10px !important;
            }
            .create-order-cart-row > div:first-child > div:nth-child(2) {
              flex:1 1 auto !important;
              min-width:0 !important;
            }
            .create-order-cart-row > div:first-child > div:nth-child(2) > div:first-child {
              display:-webkit-box !important;
              overflow:hidden !important;
              -webkit-box-orient:vertical !important;
              -webkit-line-clamp:2 !important;
              font-size:12px !important;
              line-height:1.35 !important;
            }
            .create-order-cart-row > div:first-child > div:nth-child(2) > div:last-child {
              font-size:9px !important;
              line-height:1.2 !important;
            }
            .create-order-cart-row > div:first-child > div:nth-child(3) {
              flex:0 0 auto !important;
              text-align:right !important;
              white-space:nowrap !important;
            }
            .create-order-cart-row > div:nth-child(2) {
              display:flex !important;
              flex-direction:column !important;
              align-items:stretch !important;
              gap:8px !important;
              width:100% !important;
              margin:0 !important;
              padding:8px 0 0 !important;
              border-top:1px solid rgba(71,85,105,.45) !important;
            }
            .create-order-cart-row > div:nth-child(2) > div {
              display:flex !important;
              align-items:center !important;
              justify-content:space-between !important;
              width:100% !important;
              min-width:0 !important;
            }
            .create-order-cart-row input {
              width:82px !important;
              min-width:82px !important;
              height:34px !important;
              min-height:34px !important;
              text-align:center !important;
              border-radius:9px !important;
            }
            .create-order-cart-row select {
              width:118px !important;
              min-width:118px !important;
              height:34px !important;
              min-height:34px !important;
              border-radius:9px !important;
            }
            .create-order-cart-row > div:nth-child(2) button {
              width:28px !important;
              height:28px !important;
              min-width:28px !important;
              min-height:28px !important;
              padding:0 !important;
            }
            .create-order-cart .border-t { margin-top:10px !important; padding-top:10px !important; border-color:rgba(71,85,105,.55) !important; }
            .create-order-cart .border-t > div { font-size:13px !important; line-height:1.5 !important; }
            .create-order-right { border-top:0 !important; padding-top:0 !important; }
            .create-order-customer { padding:8px !important; }
            .create-order-payment { padding:0 !important; border:0 !important; background:transparent !important; }
            .create-order-right { gap:8px !important; }
            .create-order-customer .space-y-2 > * + * { margin-top:10px !important; }
            .create-order-payment .space-y-1\.5 > * + * { margin-top:10px !important; }
            .create-order-page input,.create-order-page select,.create-order-page textarea { background:#111d30 !important; border-color:rgba(100,116,139,.32) !important; box-shadow:none !important; }
            .create-order-customer h2 { margin-bottom:10px !important; padding-bottom:8px !important; border-bottom:1px solid rgba(100,116,139,.18); }
            .create-order-payment h2 { margin:15px 0 9px !important; padding:0 !important; border:0 !important; }
            .create-order-right input,.create-order-right select,.create-order-right textarea { max-width:100% !important; }
            .create-order-right input:not([type="checkbox"]),.create-order-right textarea { width:100% !important; }
            .create-order-right .create-order-payment > .space-y-1\.5 > div > div.flex select { width:76px !important; flex:0 0 76px !important; }
            .create-order-right .create-order-payment > .space-y-1\.5 > div > div.flex input { min-width:0 !important; flex:1 1 auto !important; }
            .create-order-customer label,.create-order-payment label { display:block; margin-bottom:5px; font-size:11px !important; font-weight:600; color:#94a3b8 !important; }
            .create-order-customer textarea { min-height:76px; padding:10px 11px !important; }
            .create-order-customer button,.create-order-payment button { min-height:40px; border-radius:10px !important; }
            .create-order-customer .grid.grid-cols-4 { gap:6px !important; }
            .create-order-customer .grid.grid-cols-4 button { padding-left:4px !important; padding-right:4px !important; font-size:10px !important; }
            .create-order-payment .create-order-total-summary { width:100% !important; margin-top:10px !important; border:0 !important; border-radius:0 !important; background:transparent !important; padding:10px 0 0 !important; box-shadow:none !important; border-top:1px solid rgba(100,116,139,.18) !important; }
            .create-order-payment .create-order-total-summary button { min-height:48px !important; margin-top:13px !important; border-radius:10px !important; font-size:14px !important; }
            .create-order-page button { -webkit-tap-highlight-color:transparent; }
          }
        `}</style>

        <style>{`
          /* Cart layout rebuilt around the reference composition. */
          .create-order-cart,
          .create-order-cart * { box-sizing:border-box; }
          .create-order-cart .co-cart-item {
            display:grid;
            grid-template-columns:150px minmax(0,1fr) minmax(300px,360px);
            gap:28px;
            align-items:stretch;
            min-width:0;
            min-height:214px;
            padding:26px 30px;
            border:1px solid #293A4A;
            border-radius:22px;
            background:#101E2B;
          }
          .create-order-cart .co-cart-image {
            display:block;
            width:150px;
            height:150px;
            aspect-ratio:1 / 1;
            min-width:150px;
            align-self:center;
            object-fit:cover;
            border-radius:21px;
          }
          .create-order-cart .co-cart-info {
            display:flex;
            flex-direction:column;
            justify-content:space-between;
            gap:22px;
            min-width:0;
            align-self:stretch;
            padding:3px 0;
          }
          .create-order-cart .co-cart-product-copy { min-width:0; }
          .create-order-cart .co-cart-name {
            display:-webkit-box;
            overflow:hidden;
            color:#F5F7FA;
            font-size:clamp(18px, 1.45vw, 25px);
            line-height:1.25;
            font-weight:700;
            -webkit-box-orient:vertical;
            -webkit-line-clamp:2;
          }
          .create-order-cart .co-cart-sku { margin-top:9px; color:#91A0B2; font-size:16px; line-height:1.3; }
          .create-order-cart .co-cart-discount { display:flex; align-items:center; gap:12px; min-width:0; }
          .create-order-cart .co-cart-discount label { flex:0 0 auto; color:#91A0B2; font-size:17px; font-weight:600; white-space:nowrap; }
          .create-order-cart .co-cart-discount input,
          .create-order-cart .co-cart-discount select {
            height:60px;
            min-height:60px;
            border:1px solid #34485A;
            border-radius:15px;
            background:#132333;
            color:#F5F7FA;
            font:600 18px Arial,Helvetica,sans-serif;
          }
          .create-order-cart .co-cart-discount input { width:140px; min-width:0; padding:0 15px; }
          .create-order-cart .co-cart-discount select { width:160px; min-width:0; padding:0 13px; }
          .create-order-cart .co-cart-saving { color:#34D399; font-size:12px; line-height:1.3; }
          .create-order-cart .co-cart-actions {
            display:grid;
            grid-template-rows:auto 1fr;
            align-items:stretch;
            justify-items:stretch;
            gap:20px;
            min-width:0;
            height:100%;
            padding:3px 0;
          }
          .create-order-cart .co-cart-price { min-width:0; text-align:right; white-space:nowrap; }
          .create-order-cart .co-cart-price strong { display:block; color:#00D9F5; font-size:clamp(25px, 2.1vw, 34px); line-height:1.2; font-weight:800; }
          .create-order-cart .co-cart-original-price { display:block; margin-bottom:4px; color:#91A0B2; font-size:14px; text-decoration:line-through; }
          .create-order-cart .co-cart-action-row { display:flex; align-items:flex-end; justify-content:flex-end; gap:18px; min-width:0; }
          .create-order-cart .co-cart-quantity { display:flex; align-items:center; justify-content:center; width:max-content; height:54px; overflow:hidden; border:1px solid #34485A; border-radius:14px; background:#0B1724; }
          .create-order-cart .co-cart-quantity button { display:flex; align-items:center; justify-content:center; width:50px; height:54px; border:0; background:#263849; color:#F5F7FA; font-size:26px; font-weight:600; }
          .create-order-cart .co-cart-quantity button:hover { background:#34495B; }
          .create-order-cart .co-cart-quantity span { display:flex; align-items:center; justify-content:center; min-width:54px; padding:0 10px; color:#F5F7FA; font-size:19px; font-weight:700; font-variant-numeric:tabular-nums; }
          .create-order-cart .co-cart-remove { display:flex; flex:0 0 54px; align-items:center; justify-content:center; width:54px; height:54px; padding:0; border:0; border-radius:13px; background:#FF343F; color:white; }
          .create-order-cart .co-cart-remove:hover { background:#E92C37; }
          .create-order-cart .co-cart-remove svg { width:23px; height:23px; }
          @media (min-width:1200px) {
            /* Make the cart card span the full available width of the left column. */
            .create-order-left > .create-order-cart {
              display: block !important;
              width: 100% !important;
              max-width: none !important;
              min-width: 0 !important;
              align-self: stretch !important;
            }
            .create-order-left > .create-order-cart > div,
            .create-order-left > .create-order-cart .co-cart-item {
              width: 100% !important;
              max-width: none !important;
              min-width: 0 !important;
            }
            .create-order-cart .co-cart-item { grid-template-columns:150px minmax(0,1fr) 360px; }
          }
          @media (min-width:768px) and (max-width:1199px) {
            .create-order-cart .co-cart-item { grid-template-columns:105px minmax(0,1fr) minmax(210px,270px); gap:16px; min-height:170px; padding:18px; }
            .create-order-cart .co-cart-image { width:105px; height:105px; min-width:105px; border-radius:15px; }
            .create-order-cart .co-cart-info { gap:16px; }
            .create-order-cart .co-cart-name { font-size:17px; }
            .create-order-cart .co-cart-sku { margin-top:6px; font-size:12px; }
            .create-order-cart .co-cart-discount { flex-wrap:wrap; gap:8px; }
            .create-order-cart .co-cart-discount label { font-size:12px; }
            .create-order-cart .co-cart-discount input { width:105px; height:42px; min-height:42px; font-size:14px; }
            .create-order-cart .co-cart-discount select { width:120px; height:42px; min-height:42px; font-size:13px; }
            .create-order-cart .co-cart-actions { gap:16px; }
            .create-order-cart .co-cart-price strong { font-size:22px; }
            .create-order-cart .co-cart-action-row { gap:9px; }
            .create-order-cart .co-cart-quantity { height:40px; }
            .create-order-cart .co-cart-quantity button { width:36px; height:40px; font-size:19px; }
            .create-order-cart .co-cart-quantity span { min-width:34px; font-size:14px; }
            .create-order-cart .co-cart-remove { flex-basis:40px; width:40px; height:40px; }
            .create-order-cart .co-cart-remove svg { width:18px; height:18px; }
          }
          @media (max-width:767px) {
            /* Keep the current compact card composition; only tighten spacing. */
            .create-order-cart .co-cart-item {
              display:grid !important;
              grid-template-columns: max-content minmax(58px,1fr) 64px max-content 32px !important;
              grid-template-areas:
                "image copy copy copy copy"
                "price price price price price"
                "discount-label discount-input discount-type quantity remove"
                "saving saving saving saving saving";
              align-items:center;
              column-gap:4px;
              row-gap:7px;
              min-width:0;
              min-height:0;
              padding:10px;
              border-radius:14px;
            }
            .create-order-cart .co-cart-image {
              grid-area:image;
              width:66px;
              height:66px;
              min-width:66px;
              aspect-ratio:1/1;
              align-self:start;
              border-radius:11px;
            }
            .create-order-cart .co-cart-info,
            .create-order-cart .co-cart-actions,
            .create-order-cart .co-cart-action-row { display:contents !important; }
            .create-order-cart .co-cart-product-copy {
              grid-area:copy;
              min-width:0;
              align-self:center;
            }
            .create-order-cart .co-cart-name {
              display:-webkit-box;
              overflow:hidden;
              font-size:12px;
              line-height:1.25;
              -webkit-box-orient:vertical;
              -webkit-line-clamp:2;
            }
            .create-order-cart .co-cart-sku {
              margin-top:3px;
              overflow:hidden;
              color:#91A0B2;
              font-size:9px;
              line-height:1.2;
              text-overflow:ellipsis;
              white-space:nowrap;
            }
            .create-order-cart .co-cart-price {
              grid-area:price;
              display:flex;
              align-items:center;
              justify-content:flex-end;
              gap:5px;
              min-width:0;
              text-align:right;
              white-space:nowrap;
            }
            .create-order-cart .co-cart-price strong { font-size:14px; line-height:1.2; }
            .create-order-cart .co-cart-original-price { margin:0; font-size:8px; }
            .create-order-cart .co-cart-discount { display:contents !important; }
            .create-order-cart .co-cart-discount label {
              grid-area:discount-label;
              align-self:center;
              margin:0;
              color:#91A0B2;
              font-size:8px;
              line-height:1;
              white-space:nowrap;
            }
            .create-order-cart .co-cart-discount input {
              grid-area:discount-input;
              width:100%;
              min-width:0;
              height:36px;
              min-height:36px;
              padding:0 7px;
              border-radius:9px;
              font-size:11px;
            }
            .create-order-cart .co-cart-discount select {
              grid-area:discount-type;
              width:64px;
              min-width:0;
              height:36px;
              min-height:36px;
              padding:0 4px;
              border-radius:9px;
              font-size:9px;
            }
            .create-order-cart .co-cart-quantity {
              grid-area:quantity;
              display:flex;
              align-items:center;
              justify-self:stretch;
              width:100%;
              min-width:0;
              height:36px;
              overflow:hidden;
              border-radius:9px;
            }
            .create-order-cart .co-cart-quantity button {
              width:22px;
              min-width:22px;
              height:36px;
              flex:1 1 22px;
              padding:0;
              font-size:15px;
            }
            .create-order-cart .co-cart-quantity span {
              min-width:20px;
              padding:0 2px;
              font-size:11px;
            }
            .create-order-cart .co-cart-remove {
              grid-area:remove;
              display:flex;
              justify-self:end;
              flex:0 0 32px;
              width:32px;
              min-width:32px;
              height:36px;
              border-radius:9px;
            }
            .create-order-cart .co-cart-remove svg { width:15px; height:15px; }
            .create-order-cart .co-cart-saving {
              grid-area:saving;
              margin-top:-1px;
              color:#34D399;
              font-size:9px;
              line-height:1.2;
            }
          }
          @media (max-width:390px) {
            .create-order-cart .co-cart-item {
              grid-template-columns: max-content minmax(48px,1fr) 58px max-content 30px !important;
              column-gap:3px;
              row-gap:6px;
              padding:9px;
            }
            .create-order-cart .co-cart-image { width:64px; height:64px; min-width:64px; }
            .create-order-cart .co-cart-discount label { font-size:7px; }
            .create-order-cart .co-cart-discount select { width:58px; font-size:8px; }
            .create-order-cart .co-cart-quantity button { min-width:20px; }
            .create-order-cart .co-cart-quantity span { min-width:18px; }
            .create-order-cart .co-cart-remove { flex-basis:30px; width:30px; min-width:30px; }
            .create-order-cart .co-cart-price strong { font-size:13px; }
          }
        `}</style>

        {showConfirm && (

<div
  className="
    fixed
    inset-0
    z-[9999]
    flex
    items-center
    justify-center
    bg-black/70
    p-4
  "
>

 <div
  className="
      w-full
      max-w-[420px]
      rounded-2xl
      border
      border-slate-700
      bg-slate-950
      p-5
      shadow-2xl
"
>

    <h2 className="mb-2 text-center text-xl font-semibold">
      Xác nhận tạo đơn
    </h2>

    <p className="mb-5 text-center text-sm text-slate-400">
      Kiểm tra lại thông tin trước khi tạo đơn hàng
    </p>

              <p className="mb-6 text-center text-slate-300">
                Khách hàng:
                <span className="ml-2 font-semibold">
                  {customerName}
                </span>
              </p>

              <div className="flex max-w-full gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">

                <button
                  onClick={() =>
                    setShowConfirm(false)
                  }
                  className="
flex-1
rounded-md
border
border-slate-600
bg-slate-800
py-2.5
text-sm
font-medium
hover:bg-slate-700
"
                >
                  Hủy
                </button>

                <button

onClick={() => {

    setShowConfirm(false)

    if (isEdit) {

        updateOrder()

    } else {

        createOrder()

    }

}}
                  className="
flex-1
rounded-md
bg-cyan-500
py-2.5
text-sm
font-semibold
text-white
hover:bg-cyan-600
"
                >
                  Xác nhận
                </button>

              </div>

            </div>

          </div>

        )}

        {showPrint && (

          <div
            className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-black/70 p-2 sm:p-4"
            style={{ overscrollBehavior: 'none' }}
          >

    <div
  id="invoice-print"
  className="
    mx-auto
    flex
    min-h-0
    h-auto
    max-h-none
    w-full
    max-w-[210mm]
    flex-1
    flex-col
    overflow-hidden
    rounded-xl
    bg-white
    text-black
    shadow-2xl

  "
  style={{
    padding: "12mm",
    minHeight: 0,
    boxSizing: "border-box",
    fontFamily: "Arial, Helvetica, sans-serif",
    fontSize: "11px",
    lineHeight: "1.4",
  }}
>
  <div className="invoice-scroll min-h-0 flex-1 overflow-y-auto" style={{ WebkitOverflowScrolling: 'touch' }}>
    <div className="invoice-content px-4 py-5 sm:p-[12mm]">
{/* HEADER */}

<div className="invoice-header flex items-start justify-between border-b border-black pb-4">

  {/* LEFT */}

  <div className="flex-1">

    <h1
      className="text-[26px] font-bold tracking-[3px]"
      style={{
        fontFamily: "Arial, Helvetica, sans-serif",
      }}
    >
      OLIVE LIVING
    </h1>

    <div
      className="mt-3 text-[11px] leading-5 text-gray-700"
      style={{
        fontFamily: "Arial, Helvetica, sans-serif",
      }}
    >
      <div>Địa chỉ: KDC Khang Điền Bình Chánh, Đường Trịnh Quang Nghị, X. Phong Phú, H. Bình Chánh. HCM</div>

      <div>Hotline: +84 79 937 9179</div>

      <div>Email: support@olivelivingvn.com</div>

      <div>Website: Oliveliving.vn</div>
    </div>

  </div>

  {/* RIGHT */}

  <div className="ml-8 flex items-center justify-end">

    <Image
      src="/logo.png"
      alt="Olive Living"
      width={120}
      height={120}
      className="object-contain"
    />

  </div>

</div>



<div className="invoice-title py-5 text-center">

    <h2 className="text-[22px] font-bold">
        HÓA ĐƠN BÁN HÀNG
    </h2>

</div>

              
    
              {/* ORDER INFO */}

<div
  className="invoice-order-info mt-3 border-y border-gray-300 py-2.5 text-[11px] leading-5"
  style={{ fontFamily: 'Arial, Helvetica, sans-serif' }}
>
  <div>
    <strong>Mã đơn:</strong>{' '}
    <span style={{ fontFamily: '"Pixel Operator", "Pixeloid Sans", "Silkscreen", "Press Start 2P", "Courier New", monospace', fontSize: '10px', letterSpacing: '0.2px', color: '#111827' }}>
      {createdOrderCode || '-'}
    </span>
  </div>
  <div>
    <strong>Ngày:</strong>{' '}
    <span style={{ fontFamily: '"Pixel Operator", "Pixeloid Sans", "Silkscreen", "Press Start 2P", "Courier New", monospace', fontSize: '10px', letterSpacing: '0.2px', color: '#111827' }}>
      {createdOrderDate || '-'}
    </span>
  </div>
  <div>
    <strong>Mã KH:</strong>{' '}
    <span style={{ fontFamily: '"Pixel Operator", "Pixeloid Sans", "Silkscreen", "Press Start 2P", "Courier New", monospace', fontSize: '10px', letterSpacing: '0.2px', color: '#111827' }}>
      {customerCode || '-'}
    </span>
  </div>
</div>

{/* CUSTOMER INFO */}

<div
  className="invoice-customer mt-3 border-b border-gray-300 pb-3 text-[11px] leading-4"
  style={{ fontFamily: 'Arial, Helvetica, sans-serif' }}
>
  <div className="mb-1 border-b pb-1 font-bold">
    THÔNG TIN KHÁCH HÀNG
  </div>

  <div className="invoice-customer-grid grid grid-cols-2 gap-x-6 gap-y-1.5">
    <div><strong>Khách hàng:</strong> {customerTitle} {customerName || '-'}</div>
    <div><strong>SĐT:</strong> {customerPhone || '-'}</div>
    <div><strong>Nguồn:</strong> {customerSource || '-'}</div>
    <div><strong>ĐVVC:</strong> {shippingProvider || '-'}</div>
    <div><strong>Hình thức:</strong> {shippingMethod === 'express' ? 'Giao Hỏa Tốc' : 'GH Tiêu Chuẩn'}</div>
    <div><strong>Thanh toán:</strong> {paymentMethod || '-'}</div>
    <div><strong>Đã thanh toán:</strong> {paidAmount.toLocaleString('vi-VN')} đ</div>
    <div style={{ gridColumn: '1 / -1' }}><strong>Địa chỉ giao hàng:</strong> {customerAddress || '-'}</div>
    <div style={{ gridColumn: '1 / -1' }}><strong>Note:</strong> {customerNote || '-'}</div>
  </div>
</div>

{/* PRODUCTS */}

<table
  className="mt-3 w-full border-collapse text-[11px]"
  style={{ fontFamily: 'Arial, Helvetica, sans-serif', tableLayout: 'fixed' }}
>
  <thead>
    <tr className="border-b">
      <th className="py-1 text-left" style={{ width: '18%' }}>SKU</th>
      <th className="py-1 text-left" style={{ width: '29%' }}>Sản phẩm</th>
      <th className="py-1 text-center" style={{ width: '7%' }}>SL</th>
      <th className="py-1 text-right" style={{ width: '18%' }}>Đơn giá</th>
      <th className="py-1 text-right" style={{ width: '13%' }}>Giảm giá</th>
      <th className="py-1 text-right" style={{ width: '15%' }}>Thành tiền</th>
    </tr>
  </thead>
  <tbody>
    {cart.map((item) => {
      const lineDiscount = getItemDiscount(item)
      const originalUnitPrice = Number(item.price || 0)
      return (
        <tr key={item.product.id} className="border-b">
          <td className="py-[4px] pr-1 align-top">{item.product.sku}</td>
          <td className="py-[5px] pr-2 align-top" style={{ overflowWrap: 'anywhere', lineHeight: 1.45 }}>
            <div style={{ fontWeight: 600, color: '#111827' }}>{item.product.name}</div>
            {item.product.color && (
              <div
                className="mt-1 inline-flex items-center rounded px-1.5 py-0.5"
                style={{
                  backgroundColor: '#F3F4F6',
                  color: '#374151',
                  fontSize: '9px',
                  fontWeight: 600,
                  lineHeight: 1.3,
                  whiteSpace: 'normal',
                }}
              >
                Màu: {item.product.color}
              </div>
            )}
          </td>
          <td className="py-[4px] text-center align-top">{item.quantity}</td>
          <td className="py-[4px] text-right align-top whitespace-nowrap text-black">
            <span>{originalUnitPrice.toLocaleString('vi-VN')} đ</span>
          </td>
          <td className="py-[4px] text-right align-top whitespace-nowrap text-black">
            {lineDiscount > 0 ? (
              <span>−{lineDiscount.toLocaleString('vi-VN')} đ</span>
            ) : <span>—</span>}
          </td>
          <td className="py-[4px] text-right align-top font-semibold whitespace-nowrap">
            {getItemNetTotal(item).toLocaleString('vi-VN')} đ
          </td>
        </tr>
      )
    })}
  </tbody>
</table>



{/* TOTAL */}

<div className="invoice-payment-summary mt-3 ml-auto w-full max-w-[280px] border-t border-b border-gray-300 py-2.5 text-[11px]">

  <div className="invoice-payment-row flex justify-between text-[11px] font-semibold">
    <span>Tạm tính</span>
    <span>{subtotal.toLocaleString('vi-VN')} đ</span>
  </div>

  {productDiscountTotal > 0 && (
    <div className="invoice-payment-row flex justify-between text-[11px] font-normal">
      <span>{productDiscountLabel}</span>
      <span>−{productDiscountTotal.toLocaleString('vi-VN')} đ</span>
    </div>
  )}

  {discountAmount > 0 && (
    <div className="invoice-payment-row flex justify-between text-[11px] font-normal">
      <span>
        Giảm giá đơn hàng{discountType === 'percent' ? ` (${Math.min(100, Math.max(0, Number(discountValue || 0)))}%)` : ''}
      </span>
      <span>−{discountAmount.toLocaleString('vi-VN')} đ</span>
    </div>
  )}

 <div className="invoice-payment-row flex justify-between text-[11px] font-normal">
    <span>Phí ship</span>
    <span>{shippingFee.toLocaleString('vi-VN')} đ</span>
  </div>

 <div className="invoice-payment-row flex justify-between text-[11px] font-normal">
    <span>Đã Thanh Toán</span>
    <span>{paidAmount.toLocaleString('vi-VN')} đ</span>
  </div>

  <div className="invoice-payment-total mt-2 border-t border-black pt-2">

    <div
      className="invoice-grand-total mt-2 flex items-center justify-between gap-3 py-1 text-[13px] font-bold"
      style={{
        fontFamily: 'Arial, Helvetica, sans-serif',
        color: '#000000',
        background: 'transparent',
        letterSpacing: 'normal',
        fontVariantNumeric: 'normal',
        textTransform: 'none',
      }}
    >
      <span>THÀNH TIỀN</span>
      <span className="whitespace-nowrap">{total.toLocaleString('vi-VN')} đ</span>
    </div>

    <div
      className="invoice-balance mt-1 flex items-center justify-between gap-3 py-1 text-[13px] font-bold"
      style={{
        fontFamily: 'Arial, Helvetica, sans-serif',
        color: '#000000',
        background: 'transparent',
        letterSpacing: 'normal',
        fontVariantNumeric: 'normal',
        textTransform: 'none',
      }}
    >
      <span>CÒN LẠI</span>
      <span className="whitespace-nowrap">
        {Math.max(total - paidAmount, 0).toLocaleString('vi-VN')} đ
      </span>
    </div>

  </div>

</div>

          
          <div
  className="invoice-policy mt-3 border-b border-gray-300 pb-3 text-[11px] leading-4"
  style={{ fontFamily: 'Arial, Helvetica, sans-serif' }}
>
  <div className="mb-2 text-[11px] font-bold">
    CHÍNH SÁCH ĐỔI TRẢ
  </div>

  <p className="mb-1">
    <strong>Thời gian đổi trả:</strong> Trong vòng 15 ngày kể từ ngày ĐVVC xác nhận đơn hàng giao thành công.
  </p>

  <p className="mb-1 font-semibold">Hỗ trợ đổi:</p>
  <ul className="mb-2 ml-5 list-disc leading-5">
    <li>Lỗi sản xuất, lỗi kỹ thuật hoặc bể vỡ do vận chuyển.</li>
    <li>Sản phẩm chưa qua sử dụng, còn đầy đủ hộp, bao bì và phụ kiện.</li>
    <li>Khách hàng cung cấp hình ảnh/video khi phát hiện vấn đề.</li>
  </ul>

  <p className="mb-1 font-semibold">Không hỗ trợ đổi:</p>
  <ul className="mb-2 ml-5 list-disc leading-5">
    <li>Hư hỏng do sử dụng, lắp đặt hoặc bảo quản không đúng hướng dẫn.</li>
    <li>Bể, nứt, móp hoặc hao mòn do khách hàng.</li>
    <li>Thiếu hộp, bao bì hoặc phụ kiện làm ảnh hưởng việc kiểm tra và đổi hàng.</li>
  </ul>

  <div className="mt-2">
    <strong>Xem chi tiết chính sách:</strong>{' '}
    <a
      href="https://olivelivingvn.com/chinh-sach-doi-hang"
      target="_blank"
      rel="noreferrer"
      style={{
        color: '#4B5563',
        textDecoration: 'none',
        fontStyle: 'italic',
        fontWeight: 400,
      }}
    >
      Olivelivingvn.com/chinh-sach-doi-hang
    </a>
  </div>
</div>

              </div>
            </div>

            <div
              className="no-print z-10 flex w-full shrink-0 gap-2 border-t border-gray-200 bg-white p-2 sm:p-3"
              style={{ paddingBottom: "max(8px, env(safe-area-inset-bottom))" }}
            >
              <button
                onClick={() => window.print()}
                className="flex-1 rounded-lg bg-green-600 py-3 text-sm font-bold text-white sm:text-base"
              >
                🖨 In hóa đơn
              </button>

              <button
                onClick={() => setShowPrint(false)}
                className="flex-1 rounded-lg bg-gray-200 py-3 text-sm font-bold text-gray-900 sm:text-base"
              >
                Đóng
              </button>
            </div>

            <style>{`
              .invoice-scroll {
                scrollbar-width: none;
                -ms-overflow-style: none;
                overscroll-behavior: contain;
              }
              .invoice-scroll::-webkit-scrollbar { display: none; }

              @media (max-width: 639px) {
                /* MOBILE-FIRST CUSTOMER BILL */
                #invoice-print {
                  width: calc(100vw - 12px) !important;
                  max-width: 430px !important;
                  height: calc(100dvh - 12px) !important;
                  max-height: calc(100dvh - 12px) !important;
                  min-height: 0 !important;
                  padding: 0 !important;
                  border-radius: 14px !important;
                  font-family: Arial, Helvetica, sans-serif !important;
                  font-size: 10px !important;
                  line-height: 1.3 !important;
                }

                #invoice-print .invoice-scroll {
                  flex: 1 1 auto !important;
                  min-height: 0 !important;
                  overflow: hidden !important;
                  height: auto !important;
                }

                #invoice-print .invoice-content {
                  width: 100% !important;
                  box-sizing: border-box !important;
                  padding: 16px 16px 8px !important;
                  font-family: Arial, Helvetica, sans-serif !important;
                  font-size: 10px !important;
                  line-height: 1.3 !important;
                }

                /* HEADER: slightly larger and better balanced */
                #invoice-print .invoice-header {
                  padding-bottom: 8px !important;
                  align-items: flex-start !important;
                }

                #invoice-print .invoice-header h1 {
                  font-size: 21px !important;
                  line-height: 1 !important;
                  letter-spacing: 2px !important;
                  white-space: nowrap !important;
                }

                #invoice-print .invoice-header img {
                  width: 68px !important;
                  height: 68px !important;
                }

                #invoice-print .invoice-header .mt-3 {
                  margin-top: 7px !important;
                  font-size: 8px !important;
                  line-height: 1.45 !important;
                }

                #invoice-print .invoice-header .ml-8 {
                  margin-left: 10px !important;
                }

                /* TITLE */
                #invoice-print .invoice-title {
                  padding: 9px 0 8px !important;
                }

                #invoice-print .invoice-title h2 {
                  font-size: 18px !important;
                  line-height: 1.1 !important;
                  letter-spacing: .2px !important;
                }

                /* ORDER / CUSTOMER cards */
                #invoice-print .invoice-order-info,
                #invoice-print .invoice-customer {
                  margin-top: 7px !important;
                  padding: 7px 0 !important;
                  border-radius: 0 !important;
                  background: transparent !important;
                  font-size: 9px !important;
                  line-height: 1.35 !important;
                }

                #invoice-print .invoice-customer .mb-1 {
                  margin-bottom: 5px !important;
                  padding-bottom: 4px !important;
                  font-size: 9px !important;
                  letter-spacing: .2px !important;
                }

                #invoice-print .invoice-customer-grid {
                  grid-template-columns: 1fr 1fr !important;
                  column-gap: 12px !important;
                  row-gap: 3px !important;
                }

                /* Address gets full width so it never becomes a tall narrow column. */
                #invoice-print .invoice-customer-grid .invoice-address {
                  grid-column: 1 / -1 !important;
                  order: 2 !important;
                  margin-top: 2px !important;
                }

                /* PRODUCTS */
                #invoice-print .invoice-content table {
                  table-layout: fixed !important;
                  width: 100% !important;
                  margin-top: 9px !important;
                  font-size: 8.5px !important;
                }

                #invoice-print .invoice-content th,
                #invoice-print .invoice-content td {
                  padding: 4px 2px !important;
                  line-height: 1.2 !important;
                  overflow-wrap: anywhere !important;
                }

                #invoice-print .invoice-content th:nth-child(1),
                #invoice-print .invoice-content td:nth-child(1) { width: 18% !important; }
                #invoice-print .invoice-content th:nth-child(2),
                #invoice-print .invoice-content td:nth-child(2) { width: 29% !important; }
                #invoice-print .invoice-content th:nth-child(3),
                #invoice-print .invoice-content td:nth-child(3) { width: 7% !important; text-align: center !important; }
                #invoice-print .invoice-content th:nth-child(4),
                #invoice-print .invoice-content td:nth-child(4) { width: 18% !important; }
                #invoice-print .invoice-content th:nth-child(5),
                #invoice-print .invoice-content td:nth-child(5) { width: 13% !important; }
                #invoice-print .invoice-content th:nth-child(6),
                #invoice-print .invoice-content td:nth-child(6) { width: 15% !important; }

                /* PAYMENT SUMMARY — compact card, not a giant block */
                #invoice-print .invoice-payment-summary {
                  width: 58% !important;
                  max-width: 250px !important;
                  margin-top: 8px !important;
                  padding: 7px 0 !important;
                  border-radius: 0 !important;
                  background: transparent !important;
                  font-size: 9px !important;
                }

                #invoice-print .invoice-payment-row {
                  margin-top: 0 !important;
                  padding: 2px 0 !important;
                  line-height: 1.25 !important;
                }

                #invoice-print .invoice-payment-total {
                  margin-top: 5px !important;
                  padding-top: 5px !important;
                }

                #invoice-print .invoice-grand-total,
                #invoice-print .invoice-balance {
                  margin-top: 2px !important;
                  padding: 3px 0 !important;
                  border: 0 !important;
                  border-radius: 0 !important;
                  background: transparent !important;
                  color: #000000 !important;
                  font-family: Arial, Helvetica, sans-serif !important;
                  font-size: 11px !important;
                  font-style: normal !important;
                  font-weight: 700 !important;
                  letter-spacing: normal !important;
                  line-height: 1.25 !important;
                  text-shadow: none !important;
                  box-shadow: none !important;
                }

                #invoice-print .invoice-grand-total *,
                #invoice-print .invoice-balance * {
                  color: #000000 !important;
                  font-family: Arial, Helvetica, sans-serif !important;
                  font-style: normal !important;
                  font-weight: 700 !important;
                  letter-spacing: normal !important;
                  text-shadow: none !important;
                }

                /* POLICY — smaller and lighter so it doesn't dominate the bill */
                #invoice-print .invoice-policy {
                  margin-top: 9px !important;
                  padding: 8px 0 7px !important;
                  border-radius: 0 !important;
                  background: transparent !important;
                  font-size: 8.5px !important;
                  line-height: 1.3 !important;
                }

                #invoice-print .invoice-policy > div:first-child {
                  margin-bottom: 5px !important;
                  padding-bottom: 4px !important;
                  border-bottom: 0 !important;
                  font-size: 10px !important;
                  letter-spacing: .15px !important;
                }

                #invoice-print .invoice-policy p {
                  margin-bottom: 2px !important;
                }

                #invoice-print .invoice-policy ul {
                  margin: 2px 0 3px !important;
                  padding-left: 15px !important;
                  line-height: 1.3 !important;
                }

                #invoice-print .invoice-policy li {
                  margin: 0 !important;
                }

                #invoice-print .invoice-policy .mt-3 {
                  margin-top: 5px !important;
                  padding: 4px 0 0 !important;
                  font-size: 8px !important;
                  line-height: 1.25 !important;
                  border-left: 0 !important;
                }

                /* ACTION BAR — fixed footer inside modal, always visible */
                #invoice-print + .no-print {
                  flex: 0 0 auto !important;
                  padding: 7px 8px max(7px, env(safe-area-inset-bottom)) !important;
                  gap: 7px !important;
                }

                #invoice-print + .no-print button {
                  min-height: 44px !important;
                  padding: 8px 10px !important;
                  border-radius: 9px !important;
                  font-size: 12px !important;
                }
              }

              @media print {
                @page { size: A4 portrait; margin: 0; }
                html, body { margin: 0 !important; padding: 0 !important; background: #fff !important; overflow: visible !important; }
                body * { visibility: hidden; }
                #invoice-print, #invoice-print * { visibility: visible; }
                #invoice-print {
                  position: absolute !important;
                  left: 0 !important;
                  top: 0 !important;
                  width: 210mm !important;
                  height: 297mm !important;
                  max-width: none !important;
                  max-height: none !important;
                  min-height: 297mm !important;
                  overflow: visible !important;
                  display: block !important;
                  padding: 0 !important;
                  margin: 0 !important;
                  border-radius: 0 !important;
                  box-shadow: none !important;
                }
                #invoice-print .invoice-scroll { overflow: visible !important; height: auto !important; max-height: none !important; }
                #invoice-print .invoice-content { min-height: 297mm !important; padding: 12mm !important; }
                #invoice-print .no-print { display: none !important; }
              }
            `}</style>



          </div>
        </div>

        )}
    </div>


        {/* Desktop-only compact sizing: keep tablet/mobile layouts unchanged. */}
        <style>{`
          @media (min-width: 1200px) {
            .create-order-left {
              align-items: stretch;
              min-height: 0;
            }

            .create-order-cart {
              height: auto !important;
              min-height: 0 !important;
              align-self: start !important;
              padding: 12px !important;
            }

            .create-order-cart .co-cart-item {
              grid-template-columns: 88px minmax(0, 1fr) 220px !important;
              gap: 14px !important;
              min-height: 0 !important;
              padding: 12px 14px !important;
              border-radius: 15px !important;
            }

            .create-order-cart .co-cart-image {
              width: 88px !important;
              height: 88px !important;
              min-width: 88px !important;
              border-radius: 12px !important;
            }

            .create-order-cart .co-cart-info {
              gap: 12px !important;
              padding: 0 !important;
            }

            .create-order-cart .co-cart-name {
              font-size: 16px !important;
              line-height: 1.3 !important;
            }

            .create-order-cart .co-cart-sku {
              margin-top: 4px !important;
              font-size: 11px !important;
            }

            .create-order-cart .co-cart-discount {
              flex-wrap: nowrap !important;
              gap: 7px !important;
            }

            .create-order-cart .co-cart-discount label {
              font-size: 12px !important;
            }

            .create-order-cart .co-cart-discount input,
            .create-order-cart .co-cart-discount select {
              height: 36px !important;
              min-height: 36px !important;
              border-radius: 9px !important;
              font-size: 12px !important;
            }

            .create-order-cart .co-cart-discount input {
              width: 88px !important;
              padding: 0 9px !important;
            }

            .create-order-cart .co-cart-discount select {
              width: 104px !important;
              padding: 0 8px !important;
            }

            .create-order-cart .co-cart-actions {
              grid-template-rows: auto auto !important;
              align-content: space-between !important;
              gap: 10px !important;
              height: auto !important;
              padding: 0 !important;
            }

            .create-order-cart .co-cart-price strong {
              font-size: 22px !important;
              line-height: 1.25 !important;
            }

            .create-order-cart .co-cart-original-price {
              font-size: 11px !important;
            }

            .create-order-cart .co-cart-action-row {
              gap: 8px !important;
            }

            .create-order-cart .co-cart-quantity {
              height: 36px !important;
              border-radius: 9px !important;
            }

            .create-order-cart .co-cart-quantity button {
              width: 32px !important;
              height: 36px !important;
              font-size: 18px !important;
            }

            .create-order-cart .co-cart-quantity span {
              min-width: 34px !important;
              font-size: 13px !important;
            }

            .create-order-cart .co-cart-remove {
              flex-basis: 36px !important;
              width: 36px !important;
              height: 36px !important;
              border-radius: 9px !important;
            }

            .create-order-cart .co-cart-remove svg {
              width: 16px !important;
              height: 16px !important;
            }

            .create-order-cart .border-t {
              margin-top: 10px !important;
              padding-top: 9px !important;
            }
          }
        `}</style>

  </PageShell>
)
  }
function getBaseProductName(name: string = '') {
  return name
    .replace(/\s*[-–—]\s*(METAL|NON|RED|GREEN|BLUE|WHITE|BLACK|CHROME|GREY|GRAY|TEA|FRANCE).*$/i, '')
    .replace(/\s+(METAL|NON|RED|GREEN|BLUE|WHITE|BLACK|CHROME|GREY|GRAY|TEA|FRANCE)$/i, '')
    .replace(/\.{2,}$/g, '')
    .trim()
}
