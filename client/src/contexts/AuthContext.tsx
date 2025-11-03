import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import axios from 'axios';
import Cookies from 'js-cookie';

interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: 'user' | 'admin' | 'underwriter';
  phone?: string;
  createdAt?: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (userData: any) => Promise<void>;
  logout: () => void;
  isLoading: boolean;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const initializeAuth = async () => {
      console.log('🔄 Initializing authentication...');
      const savedToken = Cookies.get('authToken');
      console.log('📦 Saved token found:', savedToken ? 'Yes' : 'No');
      
      if (savedToken) {
        try {
          axios.defaults.headers.common['Authorization'] = `Bearer ${savedToken}`;
          
          // Get user profile
          const response = await axios.get('/api/auth/profile');
          console.log('✅ User profile loaded:', response.data);
          
          setToken(savedToken);
          setUser(response.data);
        } catch (error) {
          console.error('❌ Failed to restore authentication:', error);
          Cookies.remove('authToken');
          delete axios.defaults.headers.common['Authorization'];
          setToken(null);
          setUser(null);
        }
      } else {
        console.log('ℹ️ No saved token, user needs to login');
      }
      
      setIsLoading(false);
      console.log('✅ Auth initialization complete');
    };

    initializeAuth();
  }, []);

  const login = async (email: string, password: string): Promise<void> => {
    try {
      console.log('🔐 Attempting login for:', email);
      const response = await axios.post('/api/auth/login', { email, password });
      const { token: newToken, user: userData } = response.data;

      // Set token first
      Cookies.set('authToken', newToken, { expires: 1, sameSite: 'strict' });
      axios.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
      
      // Then update state
      setToken(newToken);
      setUser(userData);
      
      console.log('✅ Login successful!');
      console.log('👤 User:', userData);
      console.log('🔑 Token saved to cookie');
    } catch (error: any) {
      console.error('❌ Login error:', error);
      // Preserve the full error response for handling in components
      const enhancedError = new Error(error.response?.data?.message || 'Login failed');
      (enhancedError as any).response = error.response;
      throw enhancedError;
    }
  };

  const register = async (userData: any): Promise<void> => {
    try {
      console.log('📝 Attempting registration for:', userData.email);
      const response = await axios.post('/api/auth/register', userData);
      
      // Auto-login after registration
      if (response.data.token) {
        const { token: newToken, user: newUser } = response.data;
        
        Cookies.set('authToken', newToken, { expires: 1, sameSite: 'strict' });
        axios.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
        
        setToken(newToken);
        setUser(newUser);
        
        console.log('✅ Registration & auto-login successful!');
      }
    } catch (error: any) {
      console.error('❌ Registration error:', error);
      throw new Error(error.response?.data?.message || 'Registration failed');
    }
  };

  const logout = (): void => {
    console.log('👋 Logging out...');
    setUser(null);
    setToken(null);
    Cookies.remove('authToken');
    delete axios.defaults.headers.common['Authorization'];
    
    // Call logout endpoint for audit logging
    axios.post('/api/auth/logout').catch(console.error);
    console.log('✅ Logout complete');
  };

  const value: AuthContextType = {
    user,
    token,
    login,
    register,
    logout,
    isLoading,
    isAuthenticated: !!user && !!token,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};