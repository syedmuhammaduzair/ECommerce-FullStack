
import axios from 'axios'

export const BASE = (
  import.meta.env.VITE_API_URL || 'https://localhost:7043'
).replace(/\/+$/, '')

const api = axios.create({
  baseURL: `${BASE}/api`,
})

api.interceptors.request.use(config => {
  const user = JSON.parse(localStorage.getItem('user') || 'null')

  if (user) {
    config.headers.Authorization = `Bearer ${user.token}`
  }

  return config
})

api.interceptors.response.use(
  response => response,
  error => {
    if (
      error.response?.status === 401 &&
      !error.config?.url?.startsWith('/Auth')
    ) {
      localStorage.removeItem('user')
      window.location.assign('/login')
    }

    return Promise.reject(error)
  }
)

// Backend messages ko English me dikhane ke liye
const english = {
  'Email ya password ghalat hai.': 'Incorrect email or password.',
  'Account kuch der ke liye lock hai.': 'Your account is temporarily locked. Please try again later.',
  'Is category me products hain, delete nahi ho sakti.': 'This category has products and cannot be deleted.',
  'Category nahi mili.': 'Category not found.',
  'Ye category pehle se maujood hai.': 'This category already exists.',
  'Product nahi mila.': 'Product not found.',
  'Sirf jpg, png ya webp image allowed hai.': 'Only JPG, PNG or WEBP images are allowed.',
  'Image 2 MB se choti honi chahiye.': 'The image must be smaller than 2 MB.',
  'Order nahi mila.': 'Order not found.',
  'Is order ka status ab change nahi ho sakta.': 'The status of this order can no longer be changed.',
  'Order abhi kisi aur ne update kiya hai.': 'This order was just updated by someone else.',
  'Server error. Dobara koshish karein.': 'Server error. Please try again.',
  'Mobile number 03XXXXXXXXX format me likhein.': 'Enter the mobile number in 03XXXXXXXXX format.',
}

const translate = text =>
  english[text] ||
  text.replace(
    /^Product (\d+) available nahi ya stock kam hai\.$/,
    'Product $1 is unavailable or does not have enough stock.'
  )

export const errorText = error => {
  const data = error.response?.data

  if (data?.errors) {
    return Object.values(data.errors).flat().map(translate).join(' ')
  }

  return data?.message
    ? translate(data.message)
    : 'Unable to connect to the server. Please try again.'
}

export const imageUrl = path => (path ? BASE + path : null)

export const money = n => `Rs ${Number(n).toLocaleString('en-PK')}`

export const sizeList = s =>
  (s || '').split(',').map(x => x.trim()).filter(Boolean)

export default api
