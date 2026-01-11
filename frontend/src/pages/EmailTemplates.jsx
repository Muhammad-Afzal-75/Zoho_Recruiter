import React, { useState, useEffect, useContext, useRef } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { Search, HelpCircle, Plus, ChevronDown, FolderPlus, Trash2, Settings2 } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import { useSelector, useDispatch } from 'react-redux';
import { fetchTemplates, deleteTemplate } from '../redux/emailTemplateSlice';
import { fetchJobTemplates, deleteJobTemplate } from '../redux/jobTemplateSlice';

const Templates = () => {
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();
    const { orgId } = useParams();
    const dispatch = useDispatch();

    const { templates: emailTemplates, loading: emailLoading } = useSelector(state => state.emailTemplates);
    const { templates: jobTemplates, loading: jobLoading } = useSelector(state => state.jobTemplates);

    const [activeTab, setActiveTab] = useState('Email Templates');
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedModule, setSelectedModule] = useState('All Modules');
    const [showModuleDropdown, setShowModuleDropdown] = useState(false);
    const dropdownRef = useRef(null);

    const modules = [
        'All Modules', 'Job Openings', 'Candidates', 'Applications',
        'Interviews', 'Clients', 'Contacts', 'Reviews', 'Submissions'
    ];

    const [expandedSections, setExpandedSections] = useState({
        'General': false,
        'Users and Control': false,
        'Customization': true,
        'Portal Setup': false,
        'Career Website': false,
        'Job Board Hub': false,
        'Marketplace': false,
        'Data Administration': false,
        'Developer Space': false,
        'Telephony': false,
        'Compliance': false,
        'Zia': false
    });

    useEffect(() => {
        if (orgId) {
            dispatch(fetchTemplates(orgId));
            dispatch(fetchJobTemplates(orgId));
        }
    }, [dispatch, orgId]);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setShowModuleDropdown(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const toggleSection = (cat) => {
        setExpandedSections(prev => ({ ...prev, [cat]: !prev[cat] }));
    };

    const handleDelete = (id, type) => {
        if (window.confirm('Are you sure you want to delete this template?')) {
            if (type === 'Email') {
                dispatch(deleteTemplate(id));
            } else {
                dispatch(deleteJobTemplate(id));
            }
        }
    };

    const getFilteredTemplates = () => {
        const baseTemplates = activeTab === 'Email Templates' ? emailTemplates : jobTemplates;
        return baseTemplates.filter(t => {
            const matchesSearch = (t.templateName || t.name || '').toLowerCase().includes(searchQuery.toLowerCase());
            const matchesModule = selectedModule === 'All Modules' || t.recordType === selectedModule;
            return matchesSearch && matchesModule;
        });
    };

    const filteredTemplates = getFilteredTemplates();

    return (
        <div className="flex bg-[#f3f7f9] h-[calc(100vh-50px)] overflow-hidden font-['Outfit'] p-5 gap-5">
            <style dangerouslySetInnerHTML={{
                __html: `
                .zoho-scrollbar::-webkit-scrollbar { width: 6px; height: 6px; }
                .zoho-scrollbar::-webkit-scrollbar-track { background: transparent; }
                .zoho-scrollbar::-webkit-scrollbar-thumb { background: #94a3b8; border-radius: 10px; }
                .zoho-scrollbar::-webkit-scrollbar-thumb:hover { background: #64748b; }
                
                .module-dropdown-scrollbar::-webkit-scrollbar { width: 7px; }
                .module-dropdown-scrollbar::-webkit-scrollbar-track { background: transparent; }
                .module-dropdown-scrollbar::-webkit-scrollbar-thumb { background: #9b9b9b; border-radius: 10px; border: 2px solid white; }
            `}} />

            {/* Sidebar Card */}
            <div className="w-[280px] bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col overflow-hidden">
                <div className="p-6 pb-4">
                    <h1 className="text-[20px] font-bold text-slate-800 mb-4">Setup</h1>
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                        <input
                            type="text"
                            placeholder="Search"
                            className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded text-[13px] outline-none focus:border-blue-400 bg-slate-50/50"
                        />
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto zoho-scrollbar px-2 pb-10">
                    {['General', 'Users and Control', 'Customization', 'Portal Setup', 'Career Website', 'Job Board Hub', 'Marketplace', 'Data Administration', 'Developer Space', 'Telephony', 'Compliance', 'Zia'].map((cat) => (
                        <div key={cat} className="mb-1">
                            <div
                                className="flex items-center gap-2 px-4 py-2 text-[14px] font-bold text-slate-900 cursor-pointer hover:bg-slate-50 transition-colors rounded-lg"
                                onClick={() => toggleSection(cat)}
                            >
                                <span className={`text-[10px] text-slate-400 transition-transform ${expandedSections[cat] ? '' : '-rotate-90'}`}>▼</span>
                                {cat}
                            </div>
                            {expandedSections[cat] && cat === 'Customization' && (
                                <div className="ml-4 border-l-2 border-slate-100 mt-1">
                                    {[
                                        { name: 'Modules', path: `/${orgId}/modules` },
                                        { name: 'Templates', path: `/${orgId}/settings/templates` },
                                        { name: 'Hiring Pipeline', path: '#' },
                                        { name: 'Customize Home page', path: '#' }
                                    ].map(link => (
                                        <div
                                            key={link.name}
                                            className={`pl-6 pr-4 py-2 text-[13px] cursor-pointer transition-colors ${link.name === 'Templates' ? 'text-blue-500 font-bold bg-blue-50/50 border-r-4 border-blue-500' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded-r-lg'}`}
                                            onClick={() => link.path !== '#' && navigate(link.path)}
                                        >
                                            {link.name}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>

            {/* Main Content Card */}
            <div className="flex-1 bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col overflow-hidden">
                <div className="border-b border-slate-100 px-8 flex-shrink-0">
                    <div className="flex gap-10">
                        {['Email Templates', 'Job Templates'].map(tab => (
                            <div
                                key={tab}
                                className={`py-4 text-[13px] font-bold cursor-pointer transition-all ${activeTab === tab ? 'text-blue-500 border-b-2 border-blue-500' : 'text-slate-500 border-b-2 border-transparent hover:text-slate-800'}`}
                                onClick={() => setActiveTab(tab)}
                            >
                                {tab}
                            </div>
                        ))}
                    </div>
                </div>

                <div className="px-8 py-5 flex-shrink-0">
                    <div className="flex justify-between items-center mb-2">
                        <h2 className="text-[18px] font-bold text-slate-800">{activeTab}</h2>
                        <div className="flex items-center gap-1.5 text-[12px] text-slate-400 cursor-pointer hover:text-slate-600">
                            <HelpCircle size={16} /> <span className="underline">Help</span>
                        </div>
                    </div>
                    <p className="text-[13px] text-slate-500 mb-6">
                        {activeTab === 'Email Templates'
                            ? 'Below is the list of Email templates in various folders. You can use these templates for personalized mass mailing and Work flow alerts.'
                            : 'Manage your job description templates to quickly create job openings with pre-defined content.'}
                    </p>

                    <div className="flex justify-between items-center">
                        <div className="flex items-center gap-4">
                            <div className="flex items-center gap-2">
                                <span className="text-[13px] text-slate-600">List of {activeTab}:</span>

                                {/* Module Dropdown Filter */}
                                <div className="relative" ref={dropdownRef}>
                                    <button
                                        onClick={() => setShowModuleDropdown(!showModuleDropdown)}
                                        className={`flex items-center gap-2 px-3 py-1.5 border rounded text-[13px] transition-all min-w-[140px] justify-between ${showModuleDropdown ? 'border-blue-500 ring-2 ring-blue-100' : 'border-slate-300 hover:border-slate-400'}`}
                                    >
                                        {selectedModule} <ChevronDown size={14} className={`text-slate-500 transition-transform ${showModuleDropdown ? 'rotate-180' : ''}`} />
                                    </button>

                                    {showModuleDropdown && (
                                        <div className="absolute top-full left-0 mt-1 w-[180px] bg-white border border-blue-400 rounded shadow-lg z-50 overflow-hidden">
                                            <div className="max-h-[220px] overflow-y-auto module-dropdown-scrollbar py-1">
                                                {modules.map(mod => (
                                                    <div
                                                        key={mod}
                                                        className={`px-4 py-2 text-[13px] cursor-pointer transition-colors ${selectedModule === mod ? 'bg-blue-50 text-blue-600 font-medium' : 'text-slate-700 hover:bg-slate-50'}`}
                                                        onClick={() => {
                                                            setSelectedModule(mod);
                                                            setShowModuleDropdown(false);
                                                        }}
                                                    >
                                                        {mod}
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                                <input
                                    type="text"
                                    placeholder="Search"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="w-[280px] pl-9 pr-3 py-1.5 border border-slate-300 rounded text-[13px] outline-none focus:border-blue-400 transition-all font-['Outfit']"
                                />
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <button
                                onClick={() => activeTab === 'Email Templates' ? navigate(`/${orgId}/settings/templates/new`) : navigate(`/${orgId}/settings/job-templates/new`)}
                                className="px-5 py-2 bg-blue-500 border border-blue-500 rounded text-[13px] font-bold text-white hover:bg-blue-600 flex items-center gap-1.5 shadow-sm transition-all"
                            >
                                <Plus size={16} /> New Template
                            </button>
                            {activeTab === 'Email Templates' && (
                                <button className="px-5 py-2 bg-white border border-slate-300 rounded text-[13px] font-bold text-slate-600 hover:bg-slate-50 shadow-sm flex items-center gap-1.5 transition-all">
                                    <FolderPlus size={16} /> New Template Folder
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto zoho-scrollbar px-8 pb-10">
                    <h3 className="text-[15px] font-bold text-slate-800 mb-3 ml-1">Public {activeTab}</h3>
                    <div className="border border-slate-200 rounded-lg overflow-hidden shadow-sm bg-white">
                        <table className="w-full border-collapse">
                            <thead>
                                <tr className="bg-slate-50/50 border-b border-slate-200 text-left">
                                    <th className="px-6 py-3.5 text-[13px] font-bold text-slate-900">Name</th>
                                    {activeTab === 'Email Templates' ? (
                                        <>
                                            <th className="px-6 py-3.5 text-[13px] font-bold text-slate-900">Subject</th>
                                            <th className="px-6 py-3.5 text-[13px] font-bold text-slate-900">Module/Type</th>
                                            <th className="px-6 py-3.5 text-[13px] font-bold text-slate-900">From Address</th>
                                        </>
                                    ) : (
                                        <>
                                            <th className="px-6 py-3.5 text-[13px] font-bold text-slate-900">Industry</th>
                                            <th className="px-6 py-3.5 text-[13px] font-bold text-slate-900">Last Modified</th>
                                        </>
                                    )}
                                    <th className="px-6 py-3.5 text-[13px] font-bold text-slate-900 w-[100px]">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {(activeTab === 'Email Templates' ? emailLoading : jobLoading) ? (
                                    <tr><td colSpan="5" className="px-6 py-10 text-center text-slate-500 italic">Loading...</td></tr>
                                ) : filteredTemplates.length === 0 ? (
                                    <tr><td colSpan="5" className="px-6 py-10 text-center text-slate-500 italic">No templates found for "{selectedModule}".</td></tr>
                                ) : filteredTemplates.map((t) => (
                                    <tr key={t._id} className="hover:bg-blue-50/30 group/tr transition-colors">
                                        <td className="px-6 py-4">
                                            <Link
                                                to={`/${orgId}/settings/${activeTab === 'Email Templates' ? 'templates' : 'job-templates'}/edit/${t._id}`}
                                                className="text-[14px] text-blue-500 hover:underline font-medium"
                                            >
                                                {t.templateName || t.name}
                                            </Link>
                                        </td>
                                        {activeTab === 'Email Templates' ? (
                                            <>
                                                <td className="px-6 py-4 text-[14px] text-slate-600 truncate max-w-[300px]">{t.subject}</td>
                                                <td className="px-6 py-4 text-[14px] text-slate-600">{t.recordType}</td>
                                                <td className="px-6 py-4 text-[14px] text-slate-600">{t.from === 'user_email' ? user?.email : t.from}</td>
                                            </>
                                        ) : (
                                            <>
                                                <td className="px-6 py-4 text-[14px] text-slate-600">{t.industry || '-None-'}</td>
                                                <td className="px-6 py-4 text-[14px] text-slate-600">{new Date(t.updatedAt).toLocaleDateString()}</td>
                                            </>
                                        )}
                                        <td className="px-6 py-4 flex gap-3 opacity-0 group-hover/tr:opacity-100 transition-opacity">
                                            <Trash2
                                                size={16}
                                                className="text-red-400 hover:text-red-600 cursor-pointer"
                                                onClick={() => handleDelete(t._id, activeTab === 'Email Templates' ? 'Email' : 'Job')}
                                            />
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Templates;
