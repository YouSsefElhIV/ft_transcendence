// import { useState, createContext } from 'react'
// import './App.css'
// import LoginCard from './components/AuthComponents/LoginCard'
// import RegisterCard from './components/AuthComponents/RegisterCard'
// import ForgotPasswordCard from './components/AuthComponents/ForgotPasswordCard'
// import NewPasswordCard from './components/AuthComponents/NewPasswordCard'
// import VerifyEmail from './components/AuthComponents/VerifyEmail'
// import LevelInit from './components/AuthComponents/LevelInit'

// import Game from './components/gameComponents/game'

// import { BrowserRouter, Routes, Route } from 'react-router-dom'
// import Layout from './components/AuthComponents/Layout'
// import ErrorPage from './components/ui-components/ErrorPage'
// import HomePage from './components/ui-components/HomePage'

// import GlobalRoute from './components/AuthComponents/GlobalRoute'
// import PublicRoute from './components/AuthComponents/PublicRoute'
// import ProtectedRoute, { ProtectedRouteWithoutBar } from './components/AuthComponents/ProtectedRoute'
// import SetupRoute from './components/AuthComponents/SetupRoute'
// import NewUsername from './components/ui-components/NewUsername'
// import LoginRoute from './components/AuthComponents/LoginRoute'

// import AdminPanel from './components/admin-dashboard/AdminPanel'

// import Contact from './components/FooterComponents/Contact'
// import TermsOfService from './components/FooterComponents/TermsOfService'
// import Privacy from './components/FooterComponents/Privacy'



// // --------------------------[ Loding skeleton ]---------------------------------

// import 'react-loading-skeleton/dist/skeleton.css'
// import { Notification } from './WebSocket/notification'
// import { Toaster } from 'sonner'
// import Leaderboard from './components/LeaderboardComponents/Leaderboard'
// import Profile from './components/ProfileComponents/Profile'
// import MatchmakingListener from './WebSocket/matchMaking'
// import Setting from './components/SettingsComponents/Setting'
// import ChatPage from './components/Chat/chat'
// import FooterWrapper from './components/FooterComponents/FooterWrapper'


// // --------------------------[ End loding skeleton ]-----------------------------


// export const ErrorContext = createContext()
// export const AuthContext = createContext()

// function App() {

//   const [errorTitle, setErrorTitle] = useState()
//   const [errorMessage, setErrorMessage] = useState()
//   const [successMessage, setSuccessMessage] = useState("")
//   const [email, setEmail] = useState("")
//   const [setup, setSetup] = useState()
//   const [authenticated, setAuthenticated] = useState()
//   const [ loading, setLoading ] = useState(false) // for now.
//   const [ otpTimer, setOtpTimer ] = useState(0)
//   const [ reseting, setReseting ] = useState()
//   const [ twoFa, setTwoFa ] = useState()
//   const [ role, setRole ] = useState("")
//   const [ username, setUsername ] = useState("")
//   const [ image, setImage ] = useState(null)

//   return (
//     <>
//       <BrowserRouter>

//         <Toaster theme="dark" />
//         <Notification />
//         <MatchmakingListener/>
//         <AuthContext.Provider value={{ authenticated, setAuthenticated, setup, setSetup, loading, setLoading, otpTimer, setOtpTimer, reseting, setReseting, twoFa, setTwoFa, role, setRole, username, setUsername, image, setImage }}>
//           <ErrorContext.Provider value={{ errorTitle, setErrorTitle, errorMessage, setErrorMessage, successMessage, setSuccessMessage }}>
//             <Routes>

//               <Route element={<GlobalRoute />}>
//                 <Route element={<Layout />}  >

//                   {/* this would check if the user is not authenticated   */}

//                       {/* <Route element={ <PublicRoute/> }> */}
//                         <Route path="/login" element={<LoginCard />} />
//                         <Route path="/register" element={<RegisterCard email={email} setEmail={setEmail} />} />
//                         <Route path="/forgot" element={<ForgotPasswordCard/>} />
//                         <Route path="/forgot/verify" element={<VerifyEmail  title="Check your E-mail" type="forgot" email={email} />}/>
//                         <Route path="/register/verify" element={<VerifyEmail  title="Confirm your E-mail" type="register" email={email} />}/>
//                         <Route path="/oauth2/register/" element={<NewUsername />} />
//                       {/* </Route> */}

//                         {/* <Route element={ <SetupRoute/> }> */}
//                           <Route path="/register/setup" element={<LevelInit />}/>
//                         {/* </Route> */}
//                           <Route path="/reset" element={<NewPasswordCard />}/>
//                         {/* <Route element={ <LoginRoute/ > }> */}
//                           <Route path="/login/verify" element={<VerifyEmail  title="Check your E-mail" type="login" email={email} />}/>
//                         {/* </Route> */}
//                 </Route>


//                   {/* <Route element={ <ProtectedRoute/> }> */}
//                     <Route path="/admin-dashboard" element={<AdminPanel />}/>
//                     <Route path="/home" element={<HomePage />}/>
//                     <Route path="/settings" element={<Setting />}/>
//                     <Route path="/leaderboard" element={<Leaderboard />}/>
//                     <Route path="/players/:username" element={<Profile />}/>
//                       <Route path='/game/:gameType/:gameId' element={<Game />} />
//                       <Route path='/chat' element={<ChatPage/>} />
//                   {/* </Route> */}
//                   {/* <Route element={<ProtectedRouteWithoutBar/>}> */}

//                   {/* </Route> */}
//                     {/* <Route element={ <FooterWrapper /> } > */}
//                       <Route path="/contact" element={<Contact />}/>
//                       <Route path="/terms-of-service" element={<TermsOfService />}/>
//                       <Route path="/privacy-policy" element={<Privacy />}/>
//                     {/* </Route> */}



//                 <Route path="*" element={<ErrorPage />} />

//               </Route>
//             </Routes>
//         </ErrorContext.Provider>
//       </AuthContext.Provider>

//       </BrowserRouter>
//     </>
//   );
// }


// export default App











import { useState, createContext } from 'react'
import './App.css'
import LoginCard from './components/AuthComponents/LoginCard'
import RegisterCard from './components/AuthComponents/RegisterCard'
import ForgotPasswordCard from './components/AuthComponents/ForgotPasswordCard'
import NewPasswordCard from './components/AuthComponents/NewPasswordCard'
import VerifyEmail from './components/AuthComponents/VerifyEmail'
import LevelInit from './components/AuthComponents/LevelInit'

import Game from './components/gameComponents/game'

import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Layout from './components/AuthComponents/Layout'
import ErrorPage from './components/ui-components/ErrorPage'
import HomePage from './components/ui-components/HomePage'

import GlobalRoute from './components/AuthComponents/GlobalRoute'
import PublicRoute from './components/AuthComponents/PublicRoute'
import ProtectedRoute, { ProtectedRouteWithoutBar } from './components/AuthComponents/ProtectedRoute'
import SetupRoute from './components/AuthComponents/SetupRoute'
import NewUsername from './components/ui-components/NewUsername'
import LoginRoute from './components/AuthComponents/LoginRoute'

import AdminPanel from './components/admin-dashboard/AdminPanel'

import Contact from './components/FooterComponents/Contact'
import TermsOfService from './components/FooterComponents/TermsOfService'
import Privacy from './components/FooterComponents/Privacy'



// --------------------------[ Loding skeleton ]---------------------------------

import 'react-loading-skeleton/dist/skeleton.css'
import { Notification } from './WebSocket/notification'
import { Toaster } from 'sonner'
import Leaderboard from './components/LeaderboardComponents/Leaderboard'
import Profile from './components/ProfileComponents/Profile'
import MatchmakingListener from './WebSocket/matchMaking'
import Setting from './components/SettingsComponents/Setting'
import ChatPage from './components/Chat/chat'
import FooterWrapper from './components/FooterComponents/FooterWrapper'
import { WebsocketProvider } from './WebSocket/websocketContext'


// --------------------------[ End loding skeleton ]-----------------------------


export const ErrorContext = createContext()
export const AuthContext = createContext()

function App() {

  const [errorTitle, setErrorTitle] = useState()
  const [errorMessage, setErrorMessage] = useState()
  const [successMessage, setSuccessMessage] = useState("")
  const [email, setEmail] = useState("")
  const [setup, setSetup] = useState()
  const [authenticated, setAuthenticated] = useState()
  const [loading, setLoading] = useState(false) // for now.
  const [otpTimer, setOtpTimer] = useState(0)
  const [reseting, setReseting] = useState()
  const [twoFa, setTwoFa] = useState()
  const [role, setRole] = useState("")
  const [username, setUsername] = useState("")
  const [image, setImage] = useState(null)

  return (
    <>
      <BrowserRouter>

        <Toaster theme="dark" />
        <AuthContext.Provider value={{ authenticated, setAuthenticated, setup, setSetup, loading, setLoading, otpTimer, setOtpTimer, reseting, setReseting, twoFa, setTwoFa, role, setRole, username, setUsername, image, setImage }}>
          <ErrorContext.Provider value={{ errorTitle, setErrorTitle, errorMessage, setErrorMessage, successMessage, setSuccessMessage }}>


            <WebsocketProvider enabled={authenticated == true}>
              <Notification/>
              <MatchmakingListener/>
              <Routes>

                <Route element={<GlobalRoute />}>
                  <Route element={<Layout />}  >

                    {/* this would check if the user is not authenticated   */}

                    <Route element={<PublicRoute />}>
                      <Route path="/login" element={<LoginCard />} />
                      <Route path="/register" element={<RegisterCard email={email} setEmail={setEmail} />} />
                      <Route path="/forgot" element={<ForgotPasswordCard />} />
                      <Route path="/forgot/verify" element={<VerifyEmail title="Check your E-mail" type="forgot" email={email} />} />
                      <Route path="/register/verify" element={<VerifyEmail title="Confirm your E-mail" type="register" email={email} />} />
                      <Route path="/oauth2/register/" element={<NewUsername />} />
                    </Route>

                    <Route element={<SetupRoute />}>
                      <Route path="/register/setup" element={<LevelInit />} />
                    </Route>
                    <Route path="/reset" element={<NewPasswordCard />} />
                    <Route element={<LoginRoute />}>
                      <Route path="/login/verify" element={<VerifyEmail title="Check your E-mail" type="login" email={email} />} />
                    </Route>
                  </Route>


                  <Route element={<ProtectedRoute />}>
                    <Route path="/admin-dashboard" element={<AdminPanel />} />
                    <Route path="/home" element={<HomePage />} />
                    <Route path="/settings" element={<Setting />} />
                    <Route path="/leaderboard" element={<Leaderboard />} />
                    <Route path="/players/:username" element={<Profile />} />
                    <Route path='/game/:gameType/:gameId' element={<Game />} />
                    <Route path='/chat' element={<ChatPage />} />
                  </Route>
                  <Route element={<ProtectedRouteWithoutBar />}>

                  </Route>
                  <Route element={<FooterWrapper />} >
                    <Route path="/contact" element={<Contact />} />
                    <Route path="/terms-of-service" element={<TermsOfService />} />
                    <Route path="/privacy-policy" element={<Privacy />} />
                  </Route>



                  <Route path="*" element={<ErrorPage />} />

                </Route>
              </Routes>
            </WebsocketProvider>
          </ErrorContext.Provider>
        </AuthContext.Provider>

      </BrowserRouter>
    </>
  );
}


export default App
