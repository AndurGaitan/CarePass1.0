import React, { useState, createContext, useContext } from 'react';
import { UserRole } from '../types';
interface UserContextType {
  userName: string | null;
  role: UserRole | null;
  login: (email: string) => void;
  setRole: (role: UserRole) => void;
  logout: () => void;
}
const UserContext = createContext<UserContextType | undefined>(undefined);
export function UserProvider({
  children
}: {
  children: ReactNode;
}) {
  const [userName, setUserName] = useState<string | null>(null);
  const [role, setRoleState] = useState<UserRole | null>(null);
  const login = (email: string) => {
    const name = email.split('@')[0];
    const formattedName = name.charAt(0).toUpperCase() + name.slice(1);
    setUserName(formattedName);
  };
  const setRole = (selectedRole: UserRole) => {
    setRoleState(selectedRole);
  };
  const logout = () => {
    setUserName(null);
    setRoleState(null);
  };
  return <UserContext.Provider value={{
    userName,
    role,
    login,
    setRole,
    logout
  }}>
      {children}
    </UserContext.Provider>;
}
export function useUser() {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
}