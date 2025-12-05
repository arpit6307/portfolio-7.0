import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../firebase'; // हमने src/firebase.js में auth एक्सपोर्ट किया था

// 1. Context बनाएं
const AuthContext = createContext();

// 2. इसे आसानी से एक्सेस करने के लिए कस्टम हुक
export const useAuth = () => {
  return useContext(AuthContext);
};

// 3. Provider कंपोनेंट
export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Firebase auth state change listener
    const unsubscribe = onAuthStateChanged(auth, user => {
      setCurrentUser(user);
      setLoading(false); // जब हमें यूजर मिल जाए (या न मिले), लोडिंग खत्म करें
    });

    return unsubscribe; // Cleanup function
  }, []);

  const value = {
    currentUser,
    loading // हम लोडिंग स्थिति को भी एक्सपोर्ट करते हैं
  };

  // जब तक लोडिंग चल रही है, कुछ भी रेंडर न करें
  if (loading) {
      return (
          <div className="text-center p-5">
              <h1>Loading Auth...</h1>
          </div>
      );
  }

  return (
    <AuthContext.Provider value={value}>
      {/* केवल तब रेंडर करें जब लोडिंग पूरी हो जाए */}
      {!loading && children} 
    </AuthContext.Provider>
  );
};