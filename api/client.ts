import Config from '../constants/config';
import axios from 'axios';

const apiClient = axios.create({
  baseURL: Config.API_BASE_URL,
  timeout: Config.API_TIMEOUT,
});

export default apiClient;