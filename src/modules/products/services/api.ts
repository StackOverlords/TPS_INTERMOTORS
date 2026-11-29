import axios from 'axios';
axios.defaults.baseURL = environment.apiUrl;
import authSDK from '@/services/sdk-simple-auth';
import { environment } from '@/utils/environment';
import logger from '@/utils/logger';

interface ApiConstructor {
    url: string;
    method?: string;
    data?: any;
    params?: any;
    headers?: any;
}
export const apiConstructor = async ({
    url,
    method = "GET",
    data,
    params,
    headers
}: ApiConstructor) => {
    try {
        // getValidAccessToken renueva el token si está por vencer o vencido.
        // getAccessToken lo devolvía tal cual: con el token vencido las
        // peticiones daban 401 (p. ej. Tipo/Forma/Responsable en compras vacíos).
        const token = await authSDK.getValidAccessToken();
        const config = {
            url,
            method,
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`,
                ...headers
            },
            ...(data && method !== "GET" && method !== "DELETE" && { data }),
            ...(params && { params }) // Añadido manejo de params
        };
        const response = await axios(config);
        return response.data.data || response.data;
    } catch (error: any) {
        logger.error("API Error:", error);
        throw error.response?.data || error.message || 'Unknown error';
    }
}