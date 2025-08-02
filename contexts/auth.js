// import { createContext, useContext, useState } from "react";

// const AuthContext = createContext();

// export const AuthProvider = ({ children }) => {
//   const [user, setUser] = useState();

//   const setAuth = (authUser) => {
//     setUser(authUser);
//   };

//   const setUserData = (userData) => {
//     setUser({ ...userData });
//   };

//   return (
//     <AuthContext.Provider value={{ user, setAuth, setUserData }}>
//       {children}
//     </AuthContext.Provider>
//   );
// };

// export const useAuth = () => useContext(AuthContext);

// new File

import { createContext, useContext, useState } from "react";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(); // full user profile from users table
  const [authUser, setAuthUser] = useState(); // supabase auth user (email, id, etc.)

  const setAuth = (authData) => {
    setAuthUser(authData);
  };

  const setUserData = (userData) => {
    setUser(userData);
  };

  return (
    <AuthContext.Provider value={{ authUser, user, setAuth, setUserData }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
