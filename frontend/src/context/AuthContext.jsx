import React, { createContext, useState, useEffect } from 'react';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [loading, setLoading] = useState(true);
    const [user, setUser] = useState(null);


    useEffect(() => {
        checkAuthStatus();
    }, []);

    const checkAuthStatus = async () => {
        try {

            const response = await fetch('http://localhost:5000/api/auth/profile', {
                credentials: 'include'
            });

            if (response.ok) {
                const data = await response.json();
                const userData = {
                    _id: data.user?._id || data._id,
                    name: data.user?.name || data.name || 'User',
                    email: data.user?.email || data.email || 'user@example.com',
                    hiringAs: data.user?.hiringAs || data.hiringAs || null,
                    phoneNumber: data.user?.phoneNumber || data.phoneNumber || '',
                    bio: data.user?.bio || data.bio || '',
                    location: data.user?.location || data.location || '',
                    designation: data.user?.designation || data.designation || '',
                    orgId: data.user?.orgId || data.orgId || '',
                };
                setUser(userData);
                setIsAuthenticated(true);
            } else {
                setIsAuthenticated(false);
                setUser(null);
            }
        } catch (error) {
            console.error('Auth check error:', error);
            setIsAuthenticated(false);
            setUser(null);
        } finally {
            setLoading(false);
        }
    };

    const login = (userData) => {
        if (userData) {
            setUser({
                name: userData.name || 'User',
                email: userData.email || 'user@example.com',
                hiringAs: userData.hiringAs || null,
                orgId: userData.orgId || '',
            });
        }
        setIsAuthenticated(true);
    };

    const logout = async () => {
        try {
            await fetch('http://localhost:5000/api/auth/logout', {
                method: 'POST',
                credentials: 'include'
            });
        } catch (error) {
            console.error('Logout error:', error);
        }
        setIsAuthenticated(false);
        setUser(null);
    };

    const updateProfile = async (profileData) => {
        try {
            const response = await fetch('http://localhost:5000/api/auth/profile', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                credentials: 'include',
                body: JSON.stringify(profileData),
            });

            if (response.ok) {
                const data = await response.json();
                setUser(prev => ({ ...prev, ...data }));
                return { success: true, data };
            } else {
                const error = await response.json();
                return { success: false, error: error.message };
            }
        } catch (error) {
            console.error('Update profile error:', error);
            return { success: false, error: error.message };
        }
    };

    return (
        <AuthContext.Provider value={{ isAuthenticated, loading, user, login, logout, checkAuthStatus, updateProfile }}>
            {children}
        </AuthContext.Provider>
    );
};
