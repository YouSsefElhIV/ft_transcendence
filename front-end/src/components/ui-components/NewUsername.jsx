import { ArrowRight, LoaderCircle, User } from "lucide-react";
import Input from "./Input";
import MyLabel from "./MyLabel";
import ErrorComponent from "./ErrorComponent";
import { useContext, useState } from "react";
import { AuthContext, ErrorContext  } from '../../App'
import TopCard from "./TopCard";
import GoldenButton from "./GoldenButton";
import api from "../AuthComponents/axiosInstance";
import { useNavigate } from "react-router-dom";
import { errorFunc, validateUsername } from "../functions/errorFunc";



function NewUsername(){
    const [username, setUsername] = useState("");
    const [emptyUsername, setEmptyUsername] = useState("")
    const {setErrorTitle, setErrorMessage } = useContext(ErrorContext)
    const { loading, setLoading, setAuthenticated, setSetup } = useContext(AuthContext)
    const nav = useNavigate()
    const [timer, setTimer] = useState(null)

    const setNewUsername = async () => {
        if (username.length === 0)
            setEmptyUsername("Field should not be empty")
        else{
            try{
                setLoading(true)
                const response = await api.post("/oauth/register",
                    {
                        username: username
                    }
                )

                
                setAuthenticated(true)
                setSetup(false)
            
            }catch(e){
                console.log("its a damn error for some reasons... status == " + e?.response?.status)
                if (e.response?.status === 409){
                    setEmptyUsername("Username already used");
                    errorFunc("Invalid username", "The username choosen is already used, please enter another one", setErrorTitle, setErrorMessage, timer, setTimer)
                }
                else if (e.response?.status === 401){
                    errorFunc("Invalid request", "Please try again", setErrorTitle, setErrorMessage, timer, setTimer)
                    nav("/login")
                }
                else{
                    errorFunc("Server unavailable", "Something went wrong Please try again later.", setErrorTitle, setErrorMessage, timer, setTimer)
                }
    
            }finally{
                setLoading(false)
            }
        }
    }
    
    
    return (
        <>
            <TopCard title="Enter a username" subtitle="That username is already taken. Please choose a different one."/>
            
            <MyLabel text="Username"/>
            <div className='relative mt-1 w-full'>
                <Input empty={emptyUsername.length > 0} placeholder="Username" type="text" onChange={(e) =>{ setUsername(e.currentTarget.value),validateUsername(e.currentTarget.value, setEmptyUsername)}} ></Input>
                <User color="#F5F5F5" className='absolute left-7 lg:left-10 top-6 lg:top-7 -translate-y-1/2 h-[25%] lg:h-[35%]'/>
                {emptyUsername.length > 0 && <ErrorComponent text={emptyUsername} />}
            </div>
            <div className='flex justify-center mt-3 mb-5 lg:mb-16'>
                { loading ?
                  <GoldenButton loading="true" image={LoaderCircle} placeholder="Setting the username" ></GoldenButton>
                : <GoldenButton image={ArrowRight} placeholder="Set username" onClick={ () => setNewUsername() } ></GoldenButton>
                }
            </div>
        </>
    );
}

export default NewUsername;