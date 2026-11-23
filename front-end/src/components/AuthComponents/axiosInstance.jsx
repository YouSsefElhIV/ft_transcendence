import axios from 'axios'
import { useNavigate } from 'react-router-dom';
import { useContext } from 'react';

// const nav = useNavigate();

const api = axios.create({
    // baseURL: '/',
    // baseURL: 'http://localhost:8080/api', // in prodaction replace it with /
    baseURL: `${window.location.protocol}//${window.location.host}/api`,
    withCredentials: true,
})

api.interceptors.response.use(response => { return response },
    async error => {

        const failSafe = error?.config

        if (error?.response?.status === 401 && failSafe && !failSafe.retryRequest && !error.config?.url.includes("/login") &&
            !error.config?.url.includes("/register") && !error.config?.url.includes("/refresh")
            && !error.config?.url.includes("/forgot") && !error.config?.url.includes("otp-status")
            && !error.config?.url.includes("/reset") && !error.config?.url.includes("/verify-reset")
            && !error.config?.url.includes("/reset") && !error.config?.url.includes("/oauth/register")){
            try{

                failSafe.retryRequest = true;
                
                await api.post("/refresh")
                return api(error.config)

            }catch(e){
                toast.error(e);
                return Promise.reject(e)
            }
        }
        return Promise.reject(error)
    }
)

export default api;