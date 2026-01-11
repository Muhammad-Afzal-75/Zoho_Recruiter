import React, { useState, useEffect, useContext, useRef } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import {
    Search, HelpCircle, Plus, ChevronDown,
    Filter, MoreHorizontal, Printer, ArrowUpDown,
    Ban, Flame, Binoculars, ChevronLeft, ChevronRight,
    Edit3, Download, List, Layout
} from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import { useSelector, useDispatch } from 'react-redux';
import { fetchJobOpenings } from '../redux/jobOpeningSlice';

const JobOpenings = () => {
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();
    const { orgId } = useParams();
    const dispatch = useDispatch();
    const { jobOpenings, loading } = useSelector(state => state.jobOpening);

    const [viewDropdown, setViewDropdown] = useState(false);
    const dropdownRef = useRef(null);

    useEffect(() => {
        if (orgId) {
            dispatch(fetchJobOpenings(orgId));
        }
    }, [dispatch, orgId]);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setViewDropdown(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const formatDate = (dateString) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        return `${date.getDate().toString().padStart(2, '0')}/${(date.getMonth() + 1).toString().padStart(2, '0')}/${date.getFullYear()}`;
    };

    return (
        <div className="flex flex-col h-[calc(100vh-50px)] bg-white font-['Outfit'] overflow-hidden">
            <style dangerouslySetInnerHTML={{
                __html: `
                .zoho-scrollbar::-webkit-scrollbar { width: 6px; height: 6px; }
                .zoho-scrollbar::-webkit-scrollbar-track { background: transparent; }
                .zoho-scrollbar::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
                .zoho-scrollbar::-webkit-scrollbar-thumb:hover { background: #94a3b8; }
            `}} />

            {/* Top Toolbar */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 bg-[#f9fbfc]">
                <div className="flex items-center gap-4">
                    <button className="p-2 hover:bg-slate-100 rounded text-slate-500 border border-slate-200 bg-white">
                        <Filter size={16} />
                    </button>

                    <div className="relative" ref={dropdownRef}>
                        <div
                            className="flex items-center gap-2 cursor-pointer hover:bg-slate-100 px-3 py-1.5 rounded"
                            onClick={() => setViewDropdown(!viewDropdown)}
                        >
                            <span className="text-[15px] font-bold text-slate-800">My Job Openings</span>
                            <ChevronDown size={14} className="text-slate-400" />
                            <Edit3 size={14} className="text-blue-500 ml-1" />
                            <div className="w-4 h-4 rounded-full border border-slate-300 flex items-center justify-center ml-1">
                                <Plus size={10} className="text-slate-400" />
                            </div>
                        </div>

                        {viewDropdown && (
                            <div className="absolute top-full left-0 mt-1 w-[220px] bg-white border border-slate-200 rounded shadow-lg z-50 py-2">
                                <div className="px-4 py-2 text-[13px] font-bold text-slate-400 uppercase">Custom Views</div>
                                <div className="px-4 py-2 text-[13px] hover:bg-blue-50 cursor-pointer text-blue-600 font-medium bg-blue-50/30">My Job Openings</div>
                                <div className="px-4 py-2 text-[13px] hover:bg-blue-50 cursor-pointer">All Job Openings</div>
                                <div className="px-4 py-2 text-[13px] hover:bg-blue-50 cursor-pointer">In-progress Job Openings</div>
                            </div>
                        )}
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <div className="flex items-center border border-slate-200 rounded overflow-hidden">
                        <button
                            onClick={() => navigate(`/${orgId}/job-openings/new`)}
                            className="bg-white hover:bg-slate-50 p-2 text-slate-600 border-r border-slate-200"
                        >
                            <Plus size={18} />
                        </button>
                        <button className="flex items-center gap-2 px-3 py-1.5 bg-white hover:bg-slate-50 text-[13px] font-medium text-slate-600">
                            Import <ChevronDown size={14} />
                        </button>
                    </div>

                    <button className="p-2 hover:bg-slate-100 rounded text-slate-500 border border-slate-200 bg-white">
                        <MoreHorizontal size={18} />
                    </button>

                    <button className="p-2 hover:bg-slate-100 rounded text-slate-500 border border-slate-200 bg-white ml-2">
                        <Printer size={18} />
                    </button>

                    <button className="p-2 hover:bg-slate-100 rounded text-slate-500 border border-slate-200 bg-white">
                        <ArrowUpDown size={18} />
                    </button>

                    <HelpCircle size={20} className="text-slate-300 ml-2 cursor-pointer hover:text-slate-500" />
                </div>
            </div>

            {/* Table Header Controls */}
            <div className="flex items-center gap-6 px-4 py-2.5 border-b border-slate-100 bg-white text-slate-400">
                <Layout size={18} className="cursor-pointer hover:text-slate-600" />
                <input type="checkbox" className="w-4 h-4 rounded border-slate-300" />
            </div>

            {/* Table Body */}
            <div className="flex-1 overflow-auto zoho-scrollbar">
                <table className="w-full border-collapse">
                    <thead className="sticky top-0 bg-white z-10 border-b border-slate-200 shadow-[0_1px_4px_rgba(0,0,0,0.02)]">
                        <tr className="text-left">
                            <th className="w-[120px] px-4 py-3"></th>
                            <th className="px-4 py-3 text-[11px] font-bold text-slate-500 uppercase tracking-wider">Job Opening Id</th>
                            <th className="px-4 py-3 text-[11px] font-bold text-slate-500 uppercase tracking-wider">Posting Title</th>
                            <th className="px-4 py-3 text-[11px] font-bold text-slate-500 uppercase tracking-wider">Target Date</th>
                            <th className="px-4 py-3 text-[11px] font-bold text-slate-500 uppercase tracking-wider">Job Opening Status</th>
                            <th className="px-4 py-3 text-[11px] font-bold text-slate-500 uppercase tracking-wider">City</th>
                            <th className="px-4 py-3 text-[11px] font-bold text-slate-500 uppercase tracking-wider">Client Name</th>
                            <th className="px-4 py-3 text-[11px] font-bold text-slate-500 uppercase tracking-wider">Assigned Recruiter(s)</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {loading ? (
                            <tr>
                                <td colSpan="8" className="px-4 py-20 text-center text-slate-400 italic">Loading records...</td>
                            </tr>
                        ) : (!Array.isArray(jobOpenings) || jobOpenings.length === 0) ? (
                            <tr>
                                <td colSpan="8" className="px-4 py-20 text-center text-slate-400 italic font-medium">
                                    No Job Openings found. <Link to={`/${orgId}/job-openings/new`} className="text-blue-500 hover:underline">Click here to create one</Link>
                                </td>
                            </tr>
                        ) : (
                            jobOpenings.map((job, index) => (
                                <tr key={job._id || index} className="hover:bg-blue-50/40 group transition-colors">
                                    <td className="px-4 py-3 flex items-center gap-4">
                                        <input type="checkbox" className="w-4 h-4 rounded border-slate-300" />
                                        <Ban size={16} className="text-red-400 cursor-pointer hover:text-red-600" />
                                        <Flame size={16} className="text-slate-300 cursor-pointer hover:text-orange-400" />
                                        <Binoculars size={16} className="text-slate-400 cursor-pointer hover:text-slate-600" />
                                    </td>
                                    <td className="px-4 py-3 text-[13px] text-slate-700 font-medium">{job.jobOpeningId}</td>
                                    <td className="px-4 py-3">
                                        <Link to={`#`} className="text-[13px] text-blue-600 hover:underline">
                                            {job.postingTitle}
                                        </Link>
                                    </td>
                                    <td className="px-4 py-3 text-[13px] text-slate-600">{formatDate(job.targetDate)}</td>
                                    <td className="px-4 py-3">
                                        <span className={`text-[13px] ${job.jobOpeningStatus === 'In-progress' ? 'text-blue-600' : 'text-slate-500'}`}>
                                            {job.jobOpeningStatus}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 text-[13px] text-slate-600">{job.city || '-'}</td>
                                    <td className="px-4 py-3">
                                        <Link to={`#`} className="text-[13px] text-blue-600 hover:underline">
                                            {job.clientName || '-'}
                                        </Link>
                                    </td>
                                    <td className="px-4 py-3 text-[13px] text-slate-600">{job.assignedRecruiters || '-'}</td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Pagination Footer */}
            <div className="px-6 py-3 border-t border-slate-100 bg-[#f9fbfc] flex items-center justify-between">
                <div className="text-[13px] text-slate-600 font-medium">
                    Total Count: <span className="text-slate-800 font-bold">{jobOpenings.length}</span>
                </div>

                <div className="flex items-center gap-6">
                    <div className="flex items-center gap-2">
                        <div className="relative">
                            <button className="flex items-center gap-2 px-3 py-1 bg-white border border-slate-200 rounded text-[13px] text-slate-700 hover:border-slate-300">
                                10 Records per page <ChevronDown size={14} className="text-slate-400" />
                            </button>
                        </div>
                    </div>

                    <div className="flex items-center gap-4 text-slate-400">
                        <ChevronLeft size={20} className="cursor-not-allowed" />
                        <span className="text-[13px] text-slate-600">
                            <span className="text-slate-900 font-bold">1</span> to <span className="text-slate-900 font-bold">{jobOpenings.length}</span>
                        </span>
                        <ChevronRight size={20} className="cursor-not-allowed" />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default JobOpenings;
