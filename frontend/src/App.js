import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "sonner";
import { AppProvider } from "@/context/AppContext";
import MobileFrame from "@/components/MobileFrame";
import RequireAuth from "@/components/RequireAuth";
import Splash from "@/screens/Splash";
import Onboarding from "@/screens/Onboarding";
import Login from "@/screens/Login";
import Register from "@/screens/Register";
import ForgotPassword from "@/screens/ForgotPassword";
import OtpVerify from "@/screens/OtpVerify";
import RoleSelection from "@/screens/RoleSelection";
import PassengerHome from "@/screens/PassengerHome";
import DriverHome from "@/screens/DriverHome";
import DriverRide from "@/screens/DriverRide";
import DriverOnboarding from "@/screens/DriverOnboarding";
import DriverReport from "@/screens/DriverReport";
import RideBooking from "@/screens/RideBooking";
import SearchingDriver from "@/screens/SearchingDriver";
import DriverAssigned from "@/screens/DriverAssigned";
import RideTracking from "@/screens/RideTracking";
import RideCompleted from "@/screens/RideCompleted";
import Wallet from "@/screens/Wallet";
import Notifications from "@/screens/Notifications";
import Profile from "@/screens/Profile";
import EmergencyContacts from "@/screens/EmergencyContacts";
import SafetyCenter from "@/screens/SafetyCenter";
import Sos from "@/screens/Sos";
import RideHistory from "@/screens/RideHistory";
import Settings from "@/screens/Settings";
import Help from "@/screens/Help";
import About from "@/screens/About";
import ShareRide from "@/screens/ShareRide";
import Chat from "@/screens/Chat";
import "@/App.css";

function App() {
  return (
    <AppProvider>
      <Toaster
        position="top-center"
        toastOptions={{
          style: { background: "#0A1128", color: "#fff", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 16 },
        }}
      />
      <BrowserRouter>
        <Routes>
          {/* Public share route — no mobile frame, works on any device */}
          <Route path="/share/:token" element={<ShareRide />} />

          <Route element={<MobileFrame />}>
            {/* Public — reachable without a token */}
            <Route path="/" element={<Splash />} />
            <Route path="/onboarding" element={<Onboarding />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot" element={<ForgotPassword />} />
            <Route path="/otp" element={<OtpVerify />} />

            {/* Protected — requires shaki_access_token, else redirect to /login */}
            <Route element={<RequireAuth />}>
              <Route path="/role" element={<RoleSelection />} />

              <Route path="/home" element={<PassengerHome />} />
              <Route path="/driver" element={<DriverHome />} />
              <Route path="/driver/onboarding" element={<DriverOnboarding />} />
              <Route path="/driver/report" element={<DriverReport />} />
              <Route path="/driver/ride/:id" element={<DriverRide />} />

              <Route path="/rides" element={<RideHistory />} />
              <Route path="/rides/book" element={<RideBooking />} />
              <Route path="/rides/searching" element={<SearchingDriver />} />
              <Route path="/rides/assigned" element={<DriverAssigned />} />
              <Route path="/rides/tracking" element={<RideTracking />} />
              <Route path="/rides/complete" element={<RideCompleted />} />
              <Route path="/rides/:id/chat" element={<Chat />} />

              <Route path="/wallet" element={<Wallet />} />
              <Route path="/notifications" element={<Notifications />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/contacts" element={<EmergencyContacts />} />
              <Route path="/safety" element={<SafetyCenter />} />
              <Route path="/sos" element={<Sos />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/help" element={<Help />} />
              <Route path="/about" element={<About />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;