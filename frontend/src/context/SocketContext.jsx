import { createContext, useContext, useMemo } from "react";
import { socket } from "../services/socket";

const SocketContext = createContext({ socket });

export const SocketProvider = ({ children }) => {
  const value = useMemo(() => ({ socket }), []);
  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>;
};

export const useSocket = () => useContext(SocketContext);
