import React, { useState, useEffect, useRef, useContext } from 'react';
import { Link } from 'react-router-dom';
import { Search, Rocket, Bell, Settings, Grid, ChevronDown, Plus, LayoutGrid } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';

const Navbar = () => {
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const dropdownRef = useRef(null);
    const { user } = useContext(AuthContext);

    const toggleDropdown = () => {
        setIsDropdownOpen(!isDropdownOpen);
    };

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsDropdownOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    return (
        <nav className="fixed top-0 left-0 right-0 h-[50px] bg-[#1e293b] text-white flex justify-between items-center px-5 z-[2000] font-['Inter']">
            <div className="flex items-center gap-8">
                {/* Logo Section */}
                <div className="flex items-center gap-2 cursor-pointer">
                    <div className="w-6 h-6 rounded-full border-2 border-amber-400 flex items-center justify-center">
                        <div className="w-2.5 h-2.5 bg-amber-400 rounded-full"></div>
                    </div>
                    <span className="text-lg font-bold tracking-tight">Recruit</span>
                </div>

                {/* Nav Links */}
                <div className="flex items-center gap-6">
                    <Link to={`/${user?.orgId}/dashboard`} className="text-[13px] text-slate-300 hover:text-white transition-colors no-underline">Home</Link>
                    <Link to={`/${user?.orgId}/job-openings`} className="text-[13px] text-slate-300 hover:text-white transition-colors no-underline">Job Openings</Link>
                    <Link to={`/${user?.orgId}/candidates`} className="text-[13px] text-slate-300 hover:text-white transition-colors no-underline flex items-center gap-1">
                        Candidates <ChevronDown size={14} />
                    </Link>
                    <Link to={`/${user?.orgId}/interviews`} className="text-[13px] text-slate-300 hover:text-white transition-colors no-underline">Interviews</Link>
                    <Link to={`/${user?.orgId}/clients`} className="text-[13px] text-slate-300 hover:text-white transition-colors no-underline">Clients</Link>
                    <Link to={`/${user?.orgId}/contacts`} className="text-[13px] text-slate-300 hover:text-white transition-colors no-underline">Contacts</Link>
                    <div className="text-slate-300 hover:text-white cursor-pointer text-xl leading-none -mt-1">...</div>
                </div>
            </div>

            <div className="flex items-center gap-5">
                {/* Plus Button with Dropdown */}
                <div className="relative group/plus" ref={dropdownRef}>
                    <button
                        className={`w-7 h-7 flex items-center justify-center rounded transition-colors ${isDropdownOpen ? 'bg-blue-600' : 'bg-slate-700 hover:bg-slate-600'}`}
                        onClick={toggleDropdown}
                    >
                        <Plus size={18} />
                    </button>

                    {/* Tooltip */}
                    <div className="absolute top-10 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-[11px] py-1 px-2 rounded opacity-0 group-hover/plus:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50">
                        Create Menu
                    </div>

                    {/* Dropdown Menu */}
                    {isDropdownOpen && (
                        <div className="absolute top-10 right-0 w-48 bg-white rounded-md shadow-xl border border-slate-200 py-1.5 z-50 text-slate-800 animate-in fade-in slide-in-from-top-2 duration-150">
                            <Link to={`/${user?.orgId}/create-job`} className="block px-4 py-2 text-sm hover:bg-slate-50 no-underline text-slate-800" onClick={() => setIsDropdownOpen(false)}>Job Opening</Link>
                            <Link to="#" className="block px-4 py-2 text-sm hover:bg-slate-50 no-underline text-slate-800">Candidate</Link>
                            <Link to="#" className="block px-4 py-2 text-sm hover:bg-slate-50 no-underline text-slate-800">Interview</Link>
                            <Link to="#" className="block px-4 py-2 text-sm hover:bg-slate-50 no-underline text-slate-800">Client</Link>
                            <Link to="#" className="block px-4 py-2 text-sm hover:bg-slate-50 no-underline text-slate-800">Contact</Link>
                        </div>
                    )}
                </div>

                <Search size={18} className="text-slate-400 hover:text-white cursor-pointer transition-colors" />
                <Rocket size={18} className="text-slate-400 hover:text-white cursor-pointer transition-colors" />

                <div className="relative">
                    <Bell size={18} className="text-slate-400 hover:text-white cursor-pointer transition-colors" />
                    <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-[9px] font-bold rounded-full w-4 h-4 flex items-center justify-center border-2 border-[#1e293b]">3</span>
                </div>

                <Link to={`/${user?.orgId}/setup`}>
                    <Settings size={18} className="text-slate-400 hover:text-white cursor-pointer transition-colors" />
                </Link>

                <div className="w-7 h-7 bg-indigo-500 rounded-full flex items-center justify-center text-[11px] font-bold cursor-pointer border border-indigo-400 hover:bg-indigo-600 transition-colors">
                    {user?.name?.charAt(0).toUpperCase() || 'U'}
                </div>

                <LayoutGrid size={18} className="text-slate-400 hover:text-white cursor-pointer transition-colors" />
            </div>
        </nav>
    );
};

export default Navbar;
