import { createContext, useContext, useMemo, useState } from "react";

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [user, setUser] = useState({ name: "Ananya", phone: "+91 98765 43210", role: "passenger" });
  const [wallet, setWallet] = useState(842);
  const [guardian, setGuardian] = useState(true);
  const [selectedRide, setSelectedRide] = useState(null);
  const [pickup, setPickup] = useState({ label: "Current location · Indiranagar", coord: [12.9784, 77.6408] });
  const [destination, setDestination] = useState(null);
  const [activeRide, setActiveRide] = useState(null); // server ride object

  const value = useMemo(
    () => ({
      user, setUser,
      wallet, setWallet,
      guardian, setGuardian,
      selectedRide, setSelectedRide,
      pickup, setPickup,
      destination, setDestination,
      activeRide, setActiveRide,
    }),
    [user, wallet, guardian, selectedRide, pickup, destination, activeRide]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
};
