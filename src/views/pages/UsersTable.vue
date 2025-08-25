<script setup>
import { ref, computed } from 'vue'
import {
  CTable,
  CTableHead,
  CTableBody,
  CTableRow,
  CTableHeaderCell,
  CTableDataCell,
  CBadge,
  CButton,
  CCollapse,
  CAvatar,
  CFormInput,
  CPagination,
  
} from '@coreui/vue'

// بيانات المستخدمين
const items = ref([
  {
    id: 1,
    name: 'Samppa Nori',
    avatar: '1.jpg',
    registered: '2021/03/01',
    role: 'Member',
    status: 'Active',
  },
  {
    id: 2,
    name: 'Estavan Lykos',
    avatar: '2.jpg',
    registered: '2020/12/05',
    role: 'Staff',
    status: 'Inactive',
  },
  {
    id: 3,
    name: 'Chetan Mohamed',
    avatar: '3.jpg',
    registered: '2022/07/15',
    role: 'Admin',
    status: 'Pending',
  },
  // أضف المزيد كما تريد
])

// حالة الفلترة على الاسم
const filterName = ref('')

// حالة الفرز: عمود والاتجاه (asc/desc)
const sortBy = ref('name') // الاسم افتراضياً
const sortDesc = ref(false)

// لتفاصيل الصف المفتوح
const details = ref([])


const currentPage = ref(1)
const itemsPerPage = 5


const filteredSortedItems = computed(() => {
  let filtered = items.value

  if (filterName.value.trim() !== '') {
    filtered = filtered.filter(item =>
      item.name.toLowerCase().includes(filterName.value.toLowerCase())
    )
  }

  filtered.sort((a, b) => {
    let sortA = a[sortBy.value]
    let sortB = b[sortBy.value]

    // لو العمود هو registered حوله لتاريخ
    if (sortBy.value === 'registered') {
      sortA = new Date(sortA)
      sortB = new Date(sortB)
    } else {
      // حولهم لنص صغير للمقارنة
      sortA = String(sortA).toLowerCase()
      sortB = String(sortB).toLowerCase()
    }

    if (sortA < sortB) return sortDesc.value ? 1 : -1
    if (sortA > sortB) return sortDesc.value ? -1 : 1
    return 0
  })

  return filtered
})

// بيانات الصفحة الحالية فقط
const pagedItems = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage
  return filteredSortedItems.value.slice(start, start + itemsPerPage)
})

const pageCount = computed(() =>
  Math.ceil(filteredSortedItems.value.length / itemsPerPage)
)

const toggleDetails = (id) => {
  if (details.value.includes(id)) {
    details.value = details.value.filter(i => i !== id)
  } else {
    details.value.push(id)
  }
}

const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

const getBadge = (status) => {
  switch (status) {
    case 'Active':
      return 'success'
    case 'Inactive':
      return 'secondary'
    case 'Pending':
      return 'warning'
    case 'Banned':
      return 'danger'
    default:
      return 'primary'
  }
}

const setSort = (column) => {
  if (sortBy.value === column) {
    sortDesc.value = !sortDesc.value
  } else {
    sortBy.value = column
    sortDesc.value = false
  }
}


const exportToCSV = () => {
  const headers = ['Name', 'Registered', 'Role', 'Status']
  const rows = filteredSortedItems.value.map(item => [
    item.name,
    formatDate(item.registered),
    item.role,
    item.status,
  ])

  let csvContent = 'data:text/csv;charset=utf-8,'
  csvContent += headers.join(',') + '\r\n'
  rows.forEach(row => {
    csvContent += row.map(field => `"${field}"`).join(',') + '\r\n'
  })

  const encodedUri = encodeURI(csvContent)
  const link = document.createElement('a')
  link.setAttribute('href', encodedUri)
  link.setAttribute('download', 'users_export.csv')
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}
</script>

<template>
  <div>
    <div class="d-flex justify-content-between align-items-center mb-3">
      <CFormInput
        v-model="filterName"
        placeholder="Filter by name"
        style="max-width: 250px;"
      />
      <CButton color="primary" @click="exportToCSV">Export CSV</CButton>
    </div>

    <CTable striped hover responsive>
      <CTableHead>
        <CTableRow>
          <CTableHeaderCell></CTableHeaderCell>
          <CTableHeaderCell @click="setSort('name')" style="cursor:pointer">
            Name
            <span v-if="sortBy === 'name'">{{ sortDesc ? '▼' : '▲' }}</span>
          </CTableHeaderCell>
          <CTableHeaderCell @click="setSort('registered')" style="cursor:pointer">
            Registered
            <span v-if="sortBy === 'registered'">{{ sortDesc ? '▼' : '▲' }}</span>
          </CTableHeaderCell>
          <CTableHeaderCell>Role</CTableHeaderCell>
          <CTableHeaderCell>Status</CTableHeaderCell>
          <CTableHeaderCell>Details</CTableHeaderCell>
        </CTableRow>
      </CTableHead>

      <CTableBody>
        <CTableRow v-for="item in pagedItems" :key="item.id">
          <CTableDataCell>
            <CAvatar :src="`/images/avatars/${item.avatar}`" />
          </CTableDataCell>
          <CTableDataCell>{{ item.name }}</CTableDataCell>
          <CTableDataCell>{{ formatDate(item.registered) }}</CTableDataCell>
          <CTableDataCell>{{ item.role }}</CTableDataCell>
          <CTableDataCell>
            <CBadge :color="getBadge(item.status)">{{ item.status }}</CBadge>
          </CTableDataCell>
          <CTableDataCell>
            <CButton size="sm" variant="outline" @click="toggleDetails(item.id)">
              {{ details.includes(item.id) ? 'Hide' : 'Show' }}
            </CButton>
          </CTableDataCell>
        </CTableRow>

        <CTableRow v-for="item in pagedItems" :key="'details-'+item.id">
          <CTableDataCell :colspan="6" class="p-0 border-0">
            <CCollapse :visible="details.includes(item.id)">
              <div class="p-3 bg-light">
                <h5>{{ item.name }}</h5>
                <p>User since: {{ formatDate(item.registered) }}</p>
                <CButton size="sm" color="info">User Settings</CButton>
                <CButton size="sm" color="danger" class="ms-1">Delete</CButton>
              </div>
            </CCollapse>
          </CTableDataCell>
        </CTableRow>
      </CTableBody>
    </CTable>

    <div class="d-flex justify-content-center mt-3">
      <CPagination
        v-model="currentPage"
        :pages="pageCount"
        alignment="center"
        size="sm"
      />
    </div>
  </div>
</template>
