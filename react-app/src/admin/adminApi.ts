import axios from 'axios'

const adminApi = axios.create({ timeout: 15_000 })

adminApi.interceptors.request.use(config => {
  try {
    const user = JSON.parse(localStorage.getItem('adminUser') ?? 'null')
    if (user?.token) config.headers.Authorization = `Bearer ${user.token}`
  } catch { /* */ }
  return config
})

export default adminApi
