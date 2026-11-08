


export const errorFunc = (title, msg, setErrorTitle, setErrorMessage, timer, setTimer) => {
            if (title)
                setErrorTitle(title)
            setErrorMessage(msg)
            clearTimeout(timer);
            setTimer(setTimeout(() => {
                if (title)
                    setErrorTitle("");
                setErrorMessage("");
              }, 4000))}

export const successFunc = (msg, setSuccessMessage, successTimer, setSuccessTimer) => {
            setSuccessMessage(msg)
            clearTimeout(successTimer);
            setSuccessTimer(setTimeout(() => {
                setSuccessMessage("");
              }, 4000))}

export const validateEmail = (x, setEmptyEmail) => {
    if (x.currentTarget.value.length === 0){
        setEmptyEmail("Field should not be empty")
    }
    else if (!x.currentTarget.validity.valid){
        setEmptyEmail("Email is not valid")
    }
    else
        setEmptyEmail("")
}

export const validatePassword = (x, setEmptyPassword) => {

    if (x.length === 0){
        setEmptyPassword("Field should not be empty")
    }
    else if (x.length < 8 || x.length > 64){
        setEmptyPassword("Password should be at least 8 chars and less than 64")
    }
    
    else if (!(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=?/]).*[a-zA-Z\d!@#$%^&*()_\-+=?/]+$/.test(x)))
        setEmptyPassword("Password should conatain at least one number, upper case, lower case and one symbol")


    // else if (!(/^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[!@#$%^*&()_+=?\/-])[A-Za-z\d!@#$%^&()_+=?\/-]+$/.test(x)))// what the fuck is this regex.....
    //     setEmptyPassword("Password should conatain at least one number, upper case, lower case and one symbol")
    
    
    else
        setEmptyPassword("")
}

export const validateUsername = (x, setEmptyUsername) => {
    if (x.length === 0){
        setEmptyUsername("Field should not be empty")
    }
    else if (x.length < 3 || x.length > 20){
        setEmptyUsername("Username length must be between 3-20")
    }
    else if (!(/^[a-zA-Z].*[a-zA-Z\d-_]+$/.test(x)))
            setEmptyUsername("Username must only contains letter, number or underscore")
    else if (!((x[0] >= 'a' && x[0] <= 'z') || (x[0] >= 'A' && x[0] <= 'Z'))){
        setEmptyUsername("Username must start with a letter")
    }
    else
        setEmptyUsername("")
}