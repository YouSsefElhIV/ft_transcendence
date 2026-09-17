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



function NewUsername(){
    const [username, setUsername] = useState("");
    const [emptyUsername, setEmptyUsername] = useState("")
    const {setErrorTitle, setErrorMessage } = useContext(ErrorContext)
    const { loading, setLoading, setAuthenticated, setSetup } = useContext(AuthContext)
    const nav = useNavigate()
    const [timer, setTimer] = useState(null)

    const errorFunc = (title, msg) => {
                setErrorTitle(title)
                setErrorMessage(msg)
                clearTimeout(timer);
                setTimer(setTimeout(() => {
                    setErrorTitle("");
                    setErrorMessage("");
                  }, 3000))
                }

    const validateUsername = (x) => {
        if (x.length === 0){
            setEmptyUsername("Field should not be empty")
        }
        else if (x.length < 3 || x.length > 20){
            setEmptyUsername("Username length must be between 3-20")
        }
        else if (!(/^[\w]+-$/.test(x))){
            setEmptyUsername("Username must only contains letter, number or underscore")
        }
        else if (!((x[0] >= 'a' && x[0] <= 'z') || (x[0] >= 'A' && x[0] <= 'Z'))){
            setEmptyUsername("Username must start with a letter")
        }
        else
            setEmptyUsername("")
    }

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
                    errorFunc("Invalid username", "The username choosen is already used, please enter another one")
                }
                else if (e.response?.status === 401){
                    errorFunc("Invalid request", "Please try again")
                    nav("/login")
                }
                else{
                    errorFunc("Server unavailable", "Something went wrong Please try again later.")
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
                <Input empty={emptyUsername.length > 0} placeholder="Username" type="text" onChange={(e) =>{ setUsername(e.currentTarget.value),validateUsername(e.currentTarget.value)}} ></Input>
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