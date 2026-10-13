import { useState, useEffect, useRef, useContext } from "react";
import axios  from "axios";
import GoldenButton from "./GoldenButton";
import api from '../AuthComponents/axiosInstance'
import { AuthContext } from "../../App";
import { useNavigate } from "react-router-dom";
import TopBar from "../admin-dashboard/TopBar";
import Footer from "../admin-dashboard/Footer";



export default function HomePage(){
    const [data, setData] = useState(null)
    const { setAuthenticated } = useContext(AuthContext)
    const nav = useNavigate()


    const logout = async () => {
      try{
        const response = await api.post("/logout")
        console.log(response.status)
        console.log(response.data)
        setAuthenticated(false)
      }catch(e){
        if (axios.isAxiosError()){
          console.log("Axios error: " + e)
        }else{
          console.log("another: " + e)
        }
      }
    }


    useEffect (() => { const login = async () => {
      try {
        const response = await api.get("/");

        setData(response?.data);

      } catch (err) {
        if (axios.isAxiosError(err)) {
          console.error("Status:", err.response?.status);
          console.error("Response:", err.response?.data);
        } else {
          console.error(err);

        }
      }
    };
    login(); } , [])

      return (
        <div className="h-screen w-full flex items-center flex-col">

            {data}
            <GoldenButton placeholder="logout" onClick={ () => logout() }></GoldenButton>

        </div>
    );
}