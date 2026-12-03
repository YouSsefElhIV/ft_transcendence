
import { SquarePen, User, Check, EyeClosed, Eye, CircleUserRound, Loader } from "lucide-react";
import { useState, useEffect, useContext } from "react";
import { validateUsername } from "../functions/errorFunc";
import api from "../AuthComponents/axiosInstance";
import { toast } from "sonner";
import { AuthContext } from "../../contexts/AuthContext";
import { useUserStore } from "../../store/userStore";

export default function ProfileSettings() {

    const { provider, setUsername:setContextUsername } = useContext(AuthContext);

    const [username, setUsername] = useState(".");
    const [bio, setBio] = useState(".");

    const [newUsername, setNewUsername] = useState(username);
    const [emptyUsername, setEmptyUsername] = useState("");
    const [newBio, setNewBio] = useState(bio);
    const [ timer, setTimer ] = useState()
    
    const [ image, setImage ] = useState(null)
    const [ imageError, setImageError ] = useState("")

    const [ show, setShow ] = useState(false)

    const [ password, setPassword ] = useState("")
    const [ loading, setLoading ] = useState(false)

    useEffect(() => {

        const getProfileDate = async () => {
            try {
                const response = await api.get("/settings/profile-data");

                setUsername(response?.data?.username);
                setNewUsername(response?.data?.username);

                setBio(response?.data?.bio);
                setNewBio(response?.data?.bio);

                setEmptyUsername("");

            } catch (e) {
                toast.error("Failed to get the profile data, please try again later");
            }
        };

        getProfileDate();

    }, []);



    const updateBio = async () => {

        try{
            const response = await api.post("/settings/update-bio",
                {
                    bio: newBio
                })
            setBio(newBio)
            toast.success("Bio has been updated")

        }catch(e){
            toast.error("Failed to update the bio");
        }

    };

    const updateUsername = async () => {

        const updateUsername = document.getElementById("updateUsername")
        const passwordInput = document.getElementById("currInput")
    
        try{
            const response = await api.post("/settings/update-username",
                {
                    username: newUsername,
                    password
                })


            setUsername(newUsername)
            setContextUsername(newUsername)
            useUserStore.setState({ username: newUsername})
            toast.success("Username has been updated")

        }catch(e){
            if (e?.response?.data === "Wrong password")
                toast.error("Wrong password")
            else if (e?.response?.status === 409)
                toast.error("Username already used")
            else if (e?.response?.data.includes("You can't change your username until"))
                toast.error(e?.response?.data.split('T')[0])
            else
                toast.error("Failed to update the username")
        }
        passwordInput.value = ""
        updateUsername.close()
    };

    const updateUsernameForOauth2 = async () => {

    
        try{
            const response = await api.post("/settings/oauth2-update-username",
                {
                    username: newUsername
                })

            setUsername(newUsername)
            setContextUsername(newUsername)
            useUserStore.setState({ username: newUsername})
            toast.success("Username has been updated")

        }catch(e){
            if (e?.response?.data === "Wrong password")
                toast.error("Wrong password")
            else if (e?.response?.status === 409)
                toast.error("Username already used")
            else if (e?.response?.data.includes("You can't change your username until"))
                toast.error(e?.response?.data.split('T')[0])
            else
                toast.error("Failed to update the username")
        }
    };

    const updateUsernameDialogue = () => {
        if (provider === "2CHESS"){
            const dialog = document.getElementById("updateUsername")
            dialog.showModal();
        }
        else{
            updateUsernameForOauth2()
        }
    }

    const validateImage = (file) => {

        const updatePicture = document.getElementById("updatePicture")
        
        updatePicture.disabled = true

        if (file === null){
            updatePicture.disabled = true
        }
        else if (file.size > (5 * 1024 * 1024)){
            setImageError("invalid image: image should be max 5MB")
        }
        else if (file.type !== "image/jpeg" && file.type !== "image/png"){
            setImageError("invalid image: image should be .png or .jpeg or jpg")
        }
        else{
            setImageError("")
            updatePicture.disabled = false
        }
    }

    const updateImage = async () => {

        if (image === null)
            return;
        try{
            setLoading(true)
            const imageData = new FormData()

            imageData.append("image", image)
            const response = await api.post("/settings/update-image", imageData)

            toast.success("Picture has been updated");
            setImage(null)
            
        }catch(e){
            toast.error("Picture failed to update");
        }finally{
            setLoading(false)
        }
    }

    return (
        <div className="w-full space-y-6">

            <dialog id='updateUsername'className='bg-primary mx-auto p-4 rounded-xl border-[1px] border-border_color shadow-2xl backdrop:bg-black/70 max-w-[40%]'>
                <div className='flex justify-center items-center flex-col'>
                    <h1 className={`text-text_primary font-semibold mb:2 flex justify-start text-[clamp(8px,1vw,12px)] ml-1`}>Please enter your password</h1>
                    <div className='w-[85%] border-[1px] border-border_color m-2'></div>
                    <div className='relative mb-3'>
                        <input id="currInput" placeholder="password" type={show ? "text" : "password"} onChange={(e) => {setPassword(e.currentTarget.value)}}
                        className={`mt-1.5 w-full rounded-sm border bg-[#171735] px-3 py-2.5 text-[12px] text-[#F5F5F5] outline-none
                        placeholder:text-[#777b9b] focus:border-[#997E25] transition-all duration-200 ease-in-out border-border_color `}/>
                        {!show && <EyeClosed color="#F5F5F5" className='absolute right-2 lg:right-5 top-7 -translate-y-1/2 lg:h-[35%] h-[25%]' onClick={()=> setShow(!show)}/>}
                        {show && <Eye color="#F5F5F5" className='absolute right-2 lg:right-5 top-7 -translate-y-1/2 h-[35%]' onClick={()=> setShow(!show)}/>}
                    </div>
                    <div className='flex flex-row justify-end gap-2 w-full'>
                        <button className='flex items-center justify-center hover:brightness-125 border-[1px] border-border_color p-1 lg:p-2 text-[clamp(8px,1vw,12px)] rounded-lg lg:rounded-xl text-text_primary' onClick={() => {const updateUsername = document.getElementById("updateUsername");updateUsername.close()}}>Cancel</button>
                        <button disabled={password.length === 0} 
                            className='flex items-center justify-center hover:brightness-125 border-[1px] p-1 lg:p-2 text-[clamp(8px,1vw,12px)] rounded-lg lg:rounded-xl bg-success_card_bg border-success_border text-success_text' onClick={() => updateUsername()}>Confirm</button>
                    </div>
                </div>
            </dialog>
                    {/* ------------- start of the profile pic */}
            <div className="rounded-md border border-border_color bg-[#16233e85] p-5 sm:p-6 m-4">

                <div className="mb-5 flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#997E25]/15">
                        <CircleUserRound size={18} className="text-[#FFC300]" />
                    </div>

                    <div>
                        <h3 className="sm:text-[14px] text-[10px]  font-semibold text-text_primary">
                            Update profile picture
                        </h3>
                        <p className="mt-1 sm:text-[11px] text-[9px] text-text_secondary">
                            Update the profile picture on your profile
                        </p>
                    </div>
                </div>

                <div className="space-y-2">
                    <input type="file" onChange={(e) => { setImage(e.target.files[0]); validateImage(e.target.files[0]) }} accept="image/png, image/jpeg, image/jpg"
                        className="w-full rounded-lg border border-border_color bg-[#10182B] px-4 py-3 sm:text-sm text-[10px] text-text_primary outline-none transition-colors placeholder:text-[#777b9b] focus:border-[#997E25]"/>
                    { imageError && <label className="text-error_text text-[8px]"> { imageError } </label>}
                </div>

                <div className="mt-5 flex justify-end">
                    {
                        loading === true ? 
                        <button
                            disabled={true}
                            className="flex text-[clamp(6px,1vw,10px)] text-text_primary font-bold border-[1px] border-border_color 
                            bg-light_golden p-2 rounded-md m-2 hover:opacity-80 hover:text-primary disabled:opacity-50 disabled:cursor-not-allowed gap-1 disabled:text-text_primary"
                        >
                            <Loader size={14} />
                            loading...
                        </button>                        
                        :
                        <button
                            id="updatePicture"
                            onClick={() => updateImage()}
                            disabled={image === null || imageError.length > 0}
                            className="flex text-[clamp(6px,1vw,10px)] text-text_primary font-bold border-[1px] border-border_color 
                            bg-light_golden p-2 rounded-md m-2 hover:opacity-80 hover:text-primary disabled:opacity-50 disabled:cursor-not-allowed gap-1 disabled:text-text_primary"
                        >
                            <Check size={14} />
                            Update picture
                        </button>
                    }
                </div>

            </div>
                        {/* ------------- end of the profile pic */}

            <div className="rounded-md border border-border_color bg-[#16233e85] p-5 sm:p-6 m-4">

                <div className="mb-5 flex items-center gap-3">
                    
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#997E25]/15">
                        <User size={18} className="text-[#FFC300]" />
                    </div>

                    <div>
                        <h3 className="sm:text-[14px] text-[10px] font-semibold text-text_primary"> Change username </h3>
                        <p className="mt-1 sm:text-[11px] text-[9px] text-text_secondary"> Update the username displayed on your profile.</p>
                    </div>
                </div>

                <div className="space-y-2">
                    <label className="text-[12px] font-medium text-text_secondary"> Username </label>

                    <input
                        value={newUsername} placeholder="Enter a username" type="text" onChange={(e) => {
                            setNewUsername(e.currentTarget.value);
                            validateUsername(e.currentTarget.value, setEmptyUsername);
                        }}
                        className={`w-full rounded-lg border bg-[#10182B] px-4 py-3 sm:text-sm text-[10px] text-text_primary outline-none transition-colors
                        placeholder:text-[#777b9b] focus:border-[#997E25]
                        ${emptyUsername ? "border-red-800" : "border-border_color"}`}/>

                    {emptyUsername && ( <p className="text-[12px] text-error_text"> {emptyUsername} </p> )}
                </div>

                <div className="mt-5 flex justify-end">
                    <button onClick={updateUsernameDialogue} disabled={ newUsername === username || emptyUsername !== "" }
                        className="flex text-[clamp(6px,1vw,10px)] text-text_primary font-bold border-[1px] border-border_color 
                        bg-light_golden p-2 rounded-md m-2 hover:opacity-80 hover:text-primary disabled:opacity-50 disabled:cursor-not-allowed gap-1 disabled:text-text_primary">
                        <Check size={14} />
                        Update username
                    </button>
                </div>

            </div>

            <div className="rounded-md border border-border_color bg-[#16233e85] p-5 sm:p-6 m-4">

                <div className="mb-5 flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#997E25]/15">
                        <SquarePen size={18} className="text-[#FFC300]" />
                    </div>

                    <div>
                        <h3 className="sm:text-[14px] text-[10px] font-semibold text-text_primary">
                            Update bio
                        </h3>
                        <p className="mt-1 sm:text-[11px] text-[9px] text-text_secondary">
                            Tell other players a little about yourself.
                        </p>
                    </div>
                </div>

                <div className="space-y-2">
                    <div className="flex items-center justify-between">
                        <label className="text-[12px] font-medium text-text_secondary">
                            Bio
                        </label>

                        <span className="text-[11px] font-medium text-text_secondary">
                            {newBio.length}/20
                        </span>
                    </div>

                    <input value={newBio} placeholder="Write something about yourself..." type="text" maxLength={20}
                        onChange={(e) => setNewBio(e.currentTarget.value)}
                        className="w-full rounded-lg border border-border_color bg-[#10182B] px-4 py-3 text-sm text-text_primary outline-none transition-colors placeholder:text-[#777b9b] focus:border-[#997E25]"/>
                </div>

                <div className="mt-5 flex justify-end">
                    <button
                        onClick={updateBio}
                        disabled={newBio === bio}
                        className="flex text-[clamp(6px,1vw,10px)] text-text_primary font-bold border-[1px] border-border_color 
                        bg-light_golden p-2 rounded-md m-2 hover:opacity-80 hover:text-primary disabled:opacity-50 disabled:cursor-not-allowed gap-1 disabled:text-text_primary"
                    >
                        <Check size={14} />
                        Update bio
                    </button>
                </div>

            </div>

        </div>
    );
}
