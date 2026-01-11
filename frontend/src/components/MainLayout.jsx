import React, { useContext } from 'react';
import { Outlet, Navigate, useParams } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import Navbar from './Navbar';

const MainLayout = () => {
    const { isAuthenticated, loading } = useContext(AuthContext);
    const { orgId } = useParams();

    if (loading) {
        return <div className="flex items-center justify-center h-screen">Loading...</div>;
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    return (
        <div className="flex flex-col min-h-screen">
            {/* Navbar scrolls with the page */}
            <Navbar />

            {/* Page Content */}
            <main className="flex-1 bg-gray-50 pt-[50px]">
                <Outlet />
            </main>
        </div>
    );
};

export default MainLayout;
