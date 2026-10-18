import axios from 'axios'
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../App';
import { useContext } from 'react';

// const nav = useNavigate();

const api = axios.create({
    // baseURL: '/',
    baseURL: 'http://localhost:8080/', // in prodaction replace it with /
    withCredentials: true,
})

// api.interceptors.request.use(response => {
//     console.log("_________REQ/Working________")
//     console.log(response)
//     return response
// })

api.interceptors.response.use(response => { return response },
    async error => {
        console.log("___________RES________")
        console.log(error);
        console.log(error?.status);
        console.log("i am coming from... " + error.config.url)
        if (error.status === 401 && !error.config.url.includes("/login") &&
            !error.config.url.includes("/register") && !error.config.url.includes("/refresh")
            && !error.config.url.includes("/forgot") && !error.config.url.includes("otp-status")
            && !error.config.url.includes("/reset") && !error.config.url.includes("/verify-reset")){
            console.log(error)
            try{
                console.log("REFRESHING....")
                await api.post("/refresh")
                console.log("NOW TRYING THE OLD SHIT....")
                return api(error.config)
                
            }catch(e){
                console.log("FAILED TO REFRESH....")
                console.log(e)
                console.log("OOOOOOOOOOOOOOOOLLLLLLLLLLLLLLLLDDDDDDDDDDD URL == " + e.config.url)
            }
        }
        console.log("___________RES________")
        return Promise.reject(error)
    }
)

export default api;