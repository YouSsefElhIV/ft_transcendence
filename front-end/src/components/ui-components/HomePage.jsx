import { useState, useEffect } from "react";
import axios  from "axios";
import { useNavigate } from "react-router-dom";


export default function HomePage(props){
    const [data, setData] = useState(null)
    const nav = useNavigate();
    
    // const refreshToken = async () => {
    //   try {
    //     const response = await axios.post(
    //       "http://localhost:8080/login",
    //       {
    //         withCredentials: true,
    //       }
    //     );

    //     console.log("Status:", response.status);
    //     console.log(response.data);
    //     setData(response.data);
    //   } catch (err) {
    //     if (axios.isAxiosError(err)) {
    //       console.error("Status:", err.response?.status);
    //       console.error("Response:", err.response?.data);
    //     } else {
    //       console.error(err);
    //     }
    //   }
    // };

    useEffect (() => {const login = async () => {
      try {
        const response = await axios.get(
          "http://localhost:8080/",
          {
            withCredentials: true,
          }
        );

        console.log("Status:", response.status);
        console.log(response.data);
        setData(response.data);
      } catch (err) {
        if (axios.isAxiosError(err)) {
          console.error("Status:", err.response?.status);
          console.error("Response:", err.response?.data);
        //   if (!refreshToken())
            nav("/login")
        } else {
          console.error(err);

        }
      }
    };
    login(); } , [])
    
    return (
        <div className="bg-red-800 text-[50px] font-bold text-[#ffffff]">
            {data}
        </div>
    );
}