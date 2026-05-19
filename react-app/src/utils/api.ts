import axios from 'axios'

const api = axios.create({
  timeout: 10_000,
})

export default api
