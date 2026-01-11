import React, { useContext, useState, useEffect, useRef, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams, Link } from 'react-router-dom';
import {
    ChevronDown, HelpCircle, Search, Plus, Eye, Rocket,
    Lock, User, Building2, Calculator, Info,
    RefreshCw, Printer, List, Layout, Mail, X, Check
} from 'lucide-react';
import { updateFormField, resetForm, applyTemplate, createJobOpening } from '../redux/jobOpeningSlice';
import { fetchJobTemplates } from '../redux/jobTemplateSlice';
import { fetchClients, createClient } from '../redux/clientSlice';
import { fetchContacts, createContact } from '../redux/contactSlice';
import { AuthContext } from '../context/AuthContext';
import JoditEditor from 'jodit-react';
import PhoneInput from 'react-phone-input-2';
import 'react-phone-input-2/lib/style.css';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const CreateJobOpening = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { orgId } = useParams();
    const { user } = useContext(AuthContext);
    const formData = useSelector((state) => state.jobOpening.jobOpeningData);
    const { loading } = useSelector((state) => state.jobOpening);
    const { templates: jobTemplates } = useSelector(state => state.jobTemplates);
    const { clients, loading: clientsLoading } = useSelector(state => state.clients);
    const { contacts, loading: contactsLoading } = useSelector(state => state.contacts);

    const [scrolled, setScrolled] = useState(false);
    const [showTemplateDropdown, setShowTemplateDropdown] = useState(false);
    const [templateSearch, setTemplateSearch] = useState('');
    const [error, setError] = useState('');
    const dropdownRef = useRef(null);

    // Client Lookup Modal States
    const [showLookup, setShowLookup] = useState(false);
    const [lookupSearch, setLookupSearch] = useState('');

    // Quick Create Client Modal States
    const [showQuickCreate, setShowQuickCreate] = useState(false);
    const [quickClientData, setQuickClientData] = useState({
        clientName: '',
        contactNumber: '',
        website: '',
        industry: ''
    });

    // Contact Lookup Modal States
    const [showContactLookup, setShowContactLookup] = useState(false);
    const [contactLookupSearch, setContactLookupSearch] = useState('');

    // Quick Create Contact Modal States
    const [showQuickContact, setShowQuickContact] = useState(false);
    const [quickContactData, setQuickContactData] = useState({
        salutation: '',
        firstName: '',
        lastName: '',
        clientName: '',
        email: '',
        workPhone: '',
        mobile: ''
    });

    const [isRemote, setIsRemote] = useState(false);

    const editorConfig = useMemo(() => ({
        readonly: false, height: 250, toolbarButtonSize: 'middle',
        buttons: ['bold', 'italic', 'underline', 'strikethrough', 'brush', 'paragraph', 'align', 'ul', 'ol', 'link', 'image', 'undo', 'redo'],
        showCharsCounter: false, showWordsCounter: false, showXPathInStatusbar: false,
        placeholder: 'Start typing...',
        style: { fontFamily: 'Verdana', fontSize: '13px' }
    }), []);

    useEffect(() => {
        if (orgId) {
            dispatch(fetchJobTemplates(orgId));
            dispatch(fetchClients(orgId));
            dispatch(fetchContacts(orgId));
        }
    }, [dispatch, orgId]);

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 5);
        window.addEventListener('scroll', handleScroll);
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) setShowTemplateDropdown(false);
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            window.removeEventListener('scroll', handleScroll);
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    useEffect(() => {
        const positions = Number(formData.numberOfPositions) || 0;
        const revPerPos = Number(formData.revenuePerPosition) || 0;
        const expected = positions * revPerPos;
        if (expected !== formData.expectedRevenue) {
            dispatch(updateFormField({ field: 'expectedRevenue', value: expected }));
        }
    }, [formData.numberOfPositions, formData.revenuePerPosition, dispatch, formData.expectedRevenue]);

    const handleSave = async (publish = false) => {
        const requiredFields = {
            postingTitle: 'Posting Title',
            clientName: 'Client Name'
        };

        const missing = Object.entries(requiredFields).find(([key]) => !formData[key]);
        if (missing) {
            toast.error(`${missing[1]} is required`, {
                position: "top-center",
                autoClose: 3000,
                hideProgressBar: false,
                closeOnClick: true,
                pauseOnHover: true,
                draggable: true,
                theme: "colored",
            });
            return;
        }

        const resultAction = await dispatch(createJobOpening({ ...formData, orgId, createdBy: user?._id, status: publish ? 'Published' : 'Draft', isRemote }));
        if (createJobOpening.fulfilled.match(resultAction)) {
            toast.success(`Job Opening ${publish ? 'Published' : 'Saved'} Successfully!`);
            dispatch(resetForm());
            setTimeout(() => navigate(`/${orgId}/job-openings`), 1500);
        } else if (createJobOpening.rejected.match(resultAction)) {
            toast.error(resultAction.payload || 'Failed to save job opening');
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        dispatch(updateFormField({ field: name, value }));
    };

    const handleQuickCreateSubmit = async () => {
        if (!quickClientData.clientName) {
            toast.error('Client Name is required');
            return;
        }
        const result = await dispatch(createClient({ ...quickClientData, orgId, createdBy: user?._id }));
        if (createClient.fulfilled.match(result)) {
            toast.success('Client Created Successfully!');
            dispatch(updateFormField({ field: 'clientName', value: result.payload.clientName }));
            setShowQuickCreate(false);
            setShowLookup(false);
            setQuickClientData({ clientName: '', contactNumber: '', website: '', industry: '' });
        } else {
            toast.error('Failed to create client');
        }
    };

    const handleQuickContactSubmit = async () => {
        if (!quickContactData.lastName) {
            toast.error('Last Name is required');
            return;
        }
        const result = await dispatch(createContact({ ...quickContactData, orgId, createdBy: user?._id }));
        if (createContact.fulfilled.match(result)) {
            toast.success('Contact Created Successfully!');
            const fullName = `${result.payload.firstName || ''} ${result.payload.lastName}`.trim();
            dispatch(updateFormField({ field: 'contactName', value: fullName }));
            setShowQuickContact(false);
            setShowContactLookup(false);
            setQuickContactData({ salutation: '', firstName: '', lastName: '', clientName: '', email: '', workPhone: '', mobile: '' });
        } else {
            toast.error('Failed to create contact');
        }
    };

    const filteredClients = clients.filter(c =>
        (c.clientName || '').toLowerCase().includes(lookupSearch.toLowerCase())
    );

    const filteredContacts = contacts.filter(c =>
        (c.firstName + ' ' + c.lastName).toLowerCase().includes(contactLookupSearch.toLowerCase()) ||
        (c.email || '').toLowerCase().includes(contactLookupSearch.toLowerCase()) ||
        (c.clientName || '').toLowerCase().includes(contactLookupSearch.toLowerCase())
    );

    const renderInput = (id, label, type = 'text', options = [], required = false, icon = null, readonly = false) => {
        const value = formData[id] || '';
        const isCurrency = id.match(/revenue|salary/i);

        return (
            <div className="grid grid-cols-[180px_1fr] items-center gap-4 mb-4">
                <label className="text-[13px] text-[#444] font-medium text-right pr-2">
                    {label} {required && <span className="text-red-500">*</span>}
                    {id === 'requiredSkills' && <Info size={12} className="inline ml-1 text-slate-400 cursor-help" />}
                </label>
                <div className="relative w-full group">
                    {type === 'select' ? (
                        <div className="relative">
                            <select
                                name={id} value={value} onChange={handleChange}
                                className="w-full pl-3 pr-10 py-1.5 border border-slate-300 rounded text-[13px] outline-none bg-white focus:border-blue-500 appearance-none text-[#333]"
                            >
                                <option value="">None</option>
                                {options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                            </select>
                            <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                        </div>
                    ) : (
                        <div className={`relative flex items-center ${readonly ? 'bg-slate-50' : 'bg-white'}`}>
                            {isCurrency && <span className="absolute left-3 text-slate-400 text-[13px] font-medium">$</span>}
                            <input
                                type={id.match(/number|positions|revenue/i) ? 'number' : 'text'}
                                name={id} value={value} onChange={handleChange} readOnly={readonly}
                                placeholder={id === 'targetDate' ? 'mm/dd/yyyy' : ''}
                                className={`w-full ${isCurrency ? 'pl-7' : 'px-3'} py-1.5 border ${readonly ? 'border-slate-200' : 'border-slate-300'} rounded text-[13px] outline-none focus:border-blue-500 text-[#333]`}
                            />
                            {id === 'clientName' ? (
                                <div
                                    onClick={() => setShowLookup(true)}
                                    className="absolute right-0 top-0 h-full w-[35px] flex items-center justify-center border-l border-slate-200 bg-slate-50/80 rounded-r cursor-pointer hover:bg-slate-100"
                                >
                                    <Building2 size={14} className="text-slate-500" />
                                </div>
                            ) : id === 'contactName' ? (
                                <div
                                    onClick={() => setShowContactLookup(true)}
                                    className="absolute right-0 top-0 h-full w-[35px] flex items-center justify-center border-l border-slate-200 bg-slate-50/80 rounded-r cursor-pointer hover:bg-slate-100"
                                >
                                    <Calculator size={14} className="text-slate-500" />
                                </div>
                            ) : icon ? (
                                <div className="absolute right-0 top-0 h-full w-[35px] flex items-center justify-center border-l border-slate-200 bg-slate-50/80 rounded-r cursor-pointer hover:bg-slate-100">
                                    {icon}
                                </div>
                            ) : null}
                            {readonly && id.match(/revenue/i) && (
                                <div className="absolute right-10 group/lock cursor-help flex items-center justify-center">
                                    <Lock size={12} className="text-slate-300" />
                                    <div className="absolute bottom-6 left-1/2 -translate-x-1/2 px-2 py-1 bg-black text-white text-[11px] rounded shadow-lg opacity-0 group-hover/lock:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-50">
                                        Read-only
                                        <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-black"></div>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        );
    };

    return (
        <div className="w-full bg-[#f3f7f9] min-h-screen font-['Outfit'] pb-20">
            {/* Client Lookup Modal */}
            {showLookup && !showQuickCreate && !showQuickContact && (
                <div className="fixed inset-0 z-[2000] flex items-start justify-center bg-black/30">
                    <div className="bg-white w-[900px] rounded-b-lg shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in slide-in-from-top-4 duration-200">
                        <div className="px-6 py-4 flex items-center justify-between border-b border-slate-100">
                            <div className="flex items-center gap-4 flex-1">
                                <span className="text-[14px] font-bold text-slate-700">Show:</span>
                                <div className="relative flex-1 max-w-[400px]">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                                    <input
                                        type="text" value={lookupSearch} onChange={(e) => setLookupSearch(e.target.value)}
                                        placeholder="Search" autoFocus
                                        className="w-full pl-10 pr-4 py-2 text-[14px] border-b-2 border-slate-200 outline-none focus:border-blue-500 transition-all font-medium"
                                    />
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <button
                                    onClick={() => setShowQuickCreate(true)}
                                    className="bg-[#0091ff] text-white px-5 py-2 rounded shadow-sm text-[13px] font-bold flex items-center gap-1.5 hover:bg-blue-600 transition-all"
                                >
                                    <Plus size={16} /> New Client
                                </button>
                                <X size={20} className="text-slate-400 cursor-pointer hover:text-slate-600" onClick={() => setShowLookup(false)} />
                            </div>
                        </div>
                        <div className="max-h-[500px] overflow-y-auto zoho-scrollbar">
                            <table className="w-full text-left">
                                <thead className="bg-[#f8fafc] sticky top-0 z-10">
                                    <tr className="border-b border-slate-100">
                                        <th className="w-12 px-6 py-3"></th>
                                        <th className="px-6 py-3 text-[13px] font-bold text-slate-700">Client Name</th>
                                        <th className="px-6 py-3 text-[13px] font-bold text-slate-700">Contact Number</th>
                                        <th className="px-6 py-3 text-[13px] font-bold text-slate-700">Client Owner</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredClients.length === 0 ? (
                                        <tr><td colSpan="4" className="px-6 py-10 text-center text-slate-400 italic">No clients found.</td></tr>
                                    ) : filteredClients.map(c => (
                                        <tr
                                            key={c._id}
                                            className="border-b border-slate-50 hover:bg-blue-50/50 cursor-pointer group transition-colors"
                                            onClick={() => {
                                                dispatch(updateFormField({ field: 'clientName', value: c.clientName }));
                                                setShowLookup(false);
                                            }}
                                        >
                                            <td className="px-6 py-3">
                                                <div className="w-5 h-5 rounded-full border-2 border-slate-200 flex items-center justify-center group-hover:border-blue-400 transition-colors">
                                                    {formData.clientName === c.clientName && <Check size={12} className="text-blue-500" />}
                                                </div>
                                            </td>
                                            <td className="px-6 py-3 text-[13px] font-medium text-blue-600 hover:underline">{c.clientName}</td>
                                            <td className="px-6 py-3 text-[13px] text-slate-500">{c.contactNumber || '-'}</td>
                                            <td className="px-6 py-3 text-[13px] text-slate-700 font-medium">M.Afzal</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <div className="p-4 border-t border-slate-100 flex justify-end gap-4 text-slate-400">
                            <ChevronDown size={18} className="rotate-90 cursor-not-allowed" />
                            <ChevronDown size={18} className="-rotate-90 cursor-not-allowed" />
                        </div>
                    </div>
                </div>
            )}

            {/* Contact Lookup Modal */}
            {showContactLookup && !showQuickCreate && !showQuickContact && (
                <div className="fixed inset-0 z-[2000] flex items-start justify-center bg-black/30">
                    <div className="bg-white w-[1000px] rounded-b-lg shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in slide-in-from-top-4 duration-200">
                        <div className="px-6 py-4 flex items-center justify-between border-b border-slate-100">
                            <div className="flex items-center gap-4 flex-1">
                                <span className="text-[14px] font-bold text-slate-700">Show:</span>
                                <div className="relative flex-1 max-w-[400px]">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                                    <input
                                        type="text" value={contactLookupSearch} onChange={(e) => setContactLookupSearch(e.target.value)}
                                        placeholder="Search" autoFocus
                                        className="w-full pl-10 pr-4 py-2 text-[14px] border-b-2 border-slate-200 outline-none focus:border-blue-500 transition-all font-medium"
                                    />
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <button
                                    onClick={() => setShowQuickContact(true)}
                                    className="bg-[#0091ff] text-white px-5 py-2 rounded shadow-sm text-[13px] font-bold flex items-center gap-1.5 hover:bg-blue-600 transition-all"
                                >
                                    <Plus size={16} /> New Contact
                                </button>
                                <X size={20} className="text-slate-400 cursor-pointer hover:text-slate-600" onClick={() => setShowContactLookup(false)} />
                            </div>
                        </div>
                        <div className="max-h-[500px] overflow-y-auto zoho-scrollbar">
                            <table className="w-full text-left">
                                <thead className="bg-[#f8fafc] sticky top-0 z-10">
                                    <tr className="border-b border-slate-100">
                                        <th className="w-12 px-6 py-3"></th>
                                        <th className="px-6 py-3 text-[13px] font-bold text-slate-700">Contact Name</th>
                                        <th className="px-6 py-3 text-[13px] font-bold text-slate-700">Email</th>
                                        <th className="px-6 py-3 text-[13px] font-bold text-slate-700">Job Title</th>
                                        <th className="px-6 py-3 text-[13px] font-bold text-slate-700">Work Phone</th>
                                        <th className="px-6 py-3 text-[13px] font-bold text-slate-700">Mobile</th>
                                        <th className="px-6 py-3 text-[13px] font-bold text-slate-700">Client Name</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredContacts.length === 0 ? (
                                        <tr><td colSpan="7" className="px-6 py-10 text-center text-slate-400 italic">No contacts found.</td></tr>
                                    ) : filteredContacts.map(c => {
                                        const fullName = `${c.firstName || ''} ${c.lastName}`.trim();
                                        return (
                                            <tr
                                                key={c._id}
                                                className="border-b border-slate-50 hover:bg-blue-50/50 cursor-pointer group transition-colors"
                                                onClick={() => {
                                                    dispatch(updateFormField({ field: 'contactName', value: fullName }));
                                                    setShowContactLookup(false);
                                                }}
                                            >
                                                <td className="px-6 py-3">
                                                    <div className="w-5 h-5 rounded-full border-2 border-slate-200 flex items-center justify-center group-hover:border-blue-400 transition-colors">
                                                        {formData.contactName === fullName && <Check size={12} className="text-blue-500" />}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-3 flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-[12px] font-bold">
                                                        {c.firstName?.[0] || c.lastName?.[0]}
                                                    </div>
                                                    <span className="text-[13px] font-medium text-blue-600 hover:underline">{fullName}</span>
                                                </td>
                                                <td className="px-6 py-3 text-[13px] text-blue-500 hover:underline">{c.email || '-'}</td>
                                                <td className="px-6 py-3 text-[13px] text-slate-500">{c.jobTitle || '-'}</td>
                                                <td className="px-6 py-3 text-[13px] text-slate-500">{c.workPhone || '-'}</td>
                                                <td className="px-6 py-3 text-[13px] text-slate-500">{c.mobile || '-'}</td>
                                                <td className="px-6 py-3 text-[13px] text-slate-500">{c.clientName || '-'}</td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                        <div className="p-4 border-t border-slate-100 flex justify-end gap-4 text-slate-400">
                            <ChevronDown size={18} className="rotate-90 cursor-not-allowed" />
                            <ChevronDown size={18} className="-rotate-90 cursor-not-allowed" />
                        </div>
                    </div>
                </div>
            )}

            {/* Quick Create Client Modal */}
            {showQuickCreate && (
                <div className="fixed inset-0 z-[3000] flex items-start justify-center bg-slate-900/40">
                    <div className="bg-white w-[550px] rounded-b-xl shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in slide-in-from-top-4 duration-200">
                        <div className="px-6 py-4 flex items-center justify-between border-b border-slate-100 bg-[#f8fafc]">
                            <h2 className="text-[17px] font-bold text-slate-800">Quick Create: Client</h2>
                            <X size={20} className="text-slate-400 cursor-pointer hover:text-slate-600" onClick={() => setShowQuickCreate(false)} />
                        </div>
                        <div className="p-10 space-y-6">
                            <div className="grid grid-cols-[140px_1fr] items-center gap-4">
                                <label className="text-[13px] font-bold text-slate-700 text-right">Client Name <span className="text-red-500 font-bold">*</span></label>
                                <input
                                    className="w-full px-4 py-2 border border-blue-400 rounded-md outline-none text-[14px] shadow-[0_0_0_2px_rgba(59,130,246,0.1)]"
                                    value={quickClientData.clientName} onChange={(e) => setQuickClientData({ ...quickClientData, clientName: e.target.value })}
                                    autoFocus
                                />
                            </div>
                            <div className="grid grid-cols-[140px_1fr] items-center gap-4">
                                <label className="text-[13px] font-bold text-slate-700 text-right">Contact Number</label>
                                <div className="zoho-phone-input">
                                    <PhoneInput
                                        country={'us'}
                                        enableSearch={true}
                                        value={quickClientData.contactNumber}
                                        onChange={phone => setQuickClientData({ ...quickClientData, contactNumber: phone })}
                                        inputStyle={{ width: '100%', height: '38px', borderRadius: '6px', fontSize: '14px', border: '1px solid #cbd5e1' }}
                                        buttonStyle={{ borderRadius: '6px 0 0 6px', border: '1px solid #cbd5e1', borderRight: 'none', background: '#f8fafc' }}
                                    />
                                </div>
                            </div>
                            <div className="grid grid-cols-[140px_1fr] items-center gap-4">
                                <label className="text-[13px] font-bold text-slate-700 text-right">Website</label>
                                <input
                                    className="w-full px-4 py-2 border border-slate-300 rounded-md outline-none text-[14px] focus:border-blue-400 transition-all"
                                    value={quickClientData.website} onChange={(e) => setQuickClientData({ ...quickClientData, website: e.target.value })}
                                />
                            </div>
                            <div className="grid grid-cols-[140px_1fr] items-center gap-4">
                                <label className="text-[13px] font-bold text-slate-700 text-right">Industry</label>
                                <div className="relative">
                                    <select
                                        className="w-full pl-4 pr-10 py-2 border border-slate-300 rounded-md outline-none text-[14px] appearance-none bg-white focus:border-blue-400 transition-all"
                                        value={quickClientData.industry} onChange={(e) => setQuickClientData({ ...quickClientData, industry: e.target.value })}
                                    >
                                        <option value="">-None-</option>
                                        <option value="IT">IT</option>
                                        <option value="Healthcare">Healthcare</option>
                                        <option value="Finance">Finance</option>
                                    </select>
                                    <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                                </div>
                            </div>
                            <div className="pt-6 flex justify-center gap-3">
                                <button className="px-8 py-2 bg-gradient-to-b from-white to-[#f7f9fb] border border-[#cfd7df] rounded text-[14px] font-bold text-[#444] shadow-sm hover:bg-slate-50 transition-all" onClick={() => setShowQuickCreate(false)}>Cancel</button>
                                <button className="px-6 py-2 border border-[#10b981] text-[#10b981] font-bold text-[14px] rounded hover:bg-[#10b981] hover:text-white transition-all">Save and Associate</button>
                                <button
                                    className="px-8 py-2 bg-[#0091ff] text-white font-bold text-[14px] rounded shadow-md hover:bg-blue-600 transition-all disabled:opacity-50"
                                    onClick={handleQuickCreateSubmit}
                                    disabled={!quickClientData.clientName}
                                >
                                    Save
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Quick Create Contact Modal */}
            {showQuickContact && (
                <div className="fixed inset-0 z-[3000] flex items-start justify-center bg-slate-900/40">
                    <div className="bg-white w-[600px] rounded-b-xl shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in slide-in-from-top-4 duration-200">
                        <div className="px-6 py-4 flex items-center justify-between border-b border-slate-100 bg-[#f8fafc]">
                            <h2 className="text-[17px] font-bold text-slate-800">Quick Create: Contact</h2>
                            <X size={20} className="text-slate-400 cursor-pointer hover:text-slate-600" onClick={() => setShowQuickContact(false)} />
                        </div>
                        <div className="p-8 space-y-5 max-h-[80vh] overflow-y-auto zoho-scrollbar">
                            {/* First Name with Salutation */}
                            <div className="grid grid-cols-[140px_1fr] items-center gap-4">
                                <label className="text-[13px] font-bold text-slate-700 text-right">First Name</label>
                                <div className="flex gap-2">
                                    <div className="relative w-32">
                                        <select
                                            className="w-full pl-3 pr-8 py-2 border border-slate-300 rounded-md outline-none text-[14px] appearance-none bg-white focus:border-blue-400"
                                            value={quickContactData.salutation} onChange={(e) => setQuickContactData({ ...quickContactData, salutation: e.target.value })}
                                        >
                                            <option value="">-None-</option>
                                            <option value="Mr.">Mr.</option>
                                            <option value="Mrs.">Mrs.</option>
                                            <option value="Ms.">Ms.</option>
                                            <option value="Dr.">Dr.</option>
                                        </select>
                                        <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                                    </div>
                                    <input
                                        className="flex-1 px-4 py-2 border border-slate-300 rounded-md outline-none text-[14px] focus:border-blue-400"
                                        placeholder="First Name"
                                        value={quickContactData.firstName} onChange={(e) => setQuickContactData({ ...quickContactData, firstName: e.target.value })}
                                    />
                                </div>
                            </div>
                            {/* Last Name */}
                            <div className="grid grid-cols-[140px_1fr] items-center gap-4">
                                <label className="text-[13px] font-bold text-slate-700 text-right">Last Name <span className="text-red-500 font-bold">*</span></label>
                                <input
                                    className="w-full px-4 py-2 border border-blue-400 rounded-md outline-none text-[14px] shadow-[0_0_0_2px_rgba(59,130,246,0.1)]"
                                    value={quickContactData.lastName} onChange={(e) => setQuickContactData({ ...quickContactData, lastName: e.target.value })}
                                />
                            </div>
                            {/* Client Name Lookup */}
                            <div className="grid grid-cols-[140px_1fr] items-center gap-4">
                                <label className="text-[13px] font-bold text-slate-700 text-right">Client Name:</label>
                                <div className="relative">
                                    <input
                                        className="w-full pl-4 pr-20 py-2 border border-slate-300 rounded-md outline-none text-[14px] focus:border-blue-400"
                                        value={quickContactData.clientName} readOnly
                                    />
                                    <div className="absolute right-0 top-0 h-full flex items-center pr-2 gap-2">
                                        <X size={14} className="text-slate-400 cursor-pointer hover:text-slate-600" onClick={() => setQuickContactData({ ...quickContactData, clientName: '' })} />
                                        <div
                                            onClick={() => setShowLookup(true)}
                                            className="h-full px-2 flex items-center bg-slate-50 border-l border-slate-200 cursor-pointer hover:bg-slate-100"
                                        >
                                            <Building2 size={16} className="text-slate-500" />
                                        </div>
                                    </div>
                                </div>
                            </div>
                            {/* Email */}
                            <div className="grid grid-cols-[140px_1fr] items-center gap-4">
                                <label className="text-[13px] font-bold text-slate-700 text-right">Email</label>
                                <input
                                    className="w-full px-4 py-2 border border-slate-300 rounded-md outline-none text-[14px] focus:border-blue-400"
                                    type="email"
                                    value={quickContactData.email} onChange={(e) => setQuickContactData({ ...quickContactData, email: e.target.value })}
                                />
                            </div>
                            {/* Work Phone */}
                            <div className="grid grid-cols-[140px_1fr] items-center gap-4">
                                <label className="text-[13px] font-bold text-slate-700 text-right">Work Phone</label>
                                <div className="zoho-phone-input">
                                    <PhoneInput
                                        country={'us'}
                                        enableSearch={true}
                                        value={quickContactData.workPhone}
                                        onChange={phone => setQuickContactData({ ...quickContactData, workPhone: phone })}
                                        inputStyle={{ width: '100%', height: '38px', borderRadius: '6px', fontSize: '14px', border: '1px solid #cbd5e1' }}
                                        buttonStyle={{ borderRadius: '6px 0 0 6px', border: '1px solid #cbd5e1', borderRight: 'none', background: '#f8fafc' }}
                                    />
                                </div>
                            </div>
                            {/* Mobile */}
                            <div className="grid grid-cols-[140px_1fr] items-center gap-4">
                                <label className="text-[13px] font-bold text-slate-700 text-right">Mobile</label>
                                <div className="zoho-phone-input">
                                    <PhoneInput
                                        country={'us'}
                                        enableSearch={true}
                                        value={quickContactData.mobile}
                                        onChange={phone => setQuickContactData({ ...quickContactData, mobile: phone })}
                                        inputStyle={{ width: '100%', height: '38px', borderRadius: '6px', fontSize: '14px', border: '1px solid #cbd5e1' }}
                                        buttonStyle={{ borderRadius: '6px 0 0 6px', border: '1px solid #cbd5e1', borderRight: 'none', background: '#f8fafc' }}
                                    />
                                </div>
                            </div>

                            {/* Modal Buttons */}
                            <div className="pt-6 flex justify-center gap-3">
                                <button className="px-8 py-2 bg-gradient-to-b from-white to-[#f7f9fb] border border-[#cfd7df] rounded text-[14px] font-bold text-[#444] shadow-sm hover:bg-slate-50 transition-all" onClick={() => setShowQuickContact(false)}>Cancel</button>
                                <button className="px-6 py-2 border border-[#10b981] text-[#10b981] font-bold text-[14px] rounded hover:bg-[#10b981] hover:text-white transition-all">Save and Associate</button>
                                <button
                                    className="px-8 py-2 bg-[#0091ff] text-white font-bold text-[14px] rounded shadow-md hover:bg-blue-600 transition-all disabled:opacity-50"
                                    onClick={handleQuickContactSubmit}
                                    disabled={!quickContactData.lastName}
                                >
                                    Save
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Form Header */}
            <header className={`sticky top-[50px] z-[500] px-6 py-2.5 flex justify-between items-center border-b transition-all duration-200 ${scrolled ? 'bg-white shadow-md border-slate-200' : 'bg-[#f3f7f9] border-transparent'}`}>
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                        <h1 className="text-[17px] font-bold text-slate-800">Create Job Opening</h1>
                        <span className="text-slate-300 text-lg">-</span>
                    </div>

                    <div className="relative" ref={dropdownRef}>
                        <div
                            className="flex items-center gap-1.5 text-slate-700 text-[13px] cursor-pointer bg-white px-3 py-1.5 border border-[#cfd7df] rounded shadow-[0_1px_2px_rgba(0,0,0,0.05)] hover:border-[#b0bac5] transition-all font-medium"
                            onClick={() => setShowTemplateDropdown(!showTemplateDropdown)}
                        >
                            <span>Choose a Job Template</span>
                            <ChevronDown size={14} className="text-slate-500" />
                        </div>
                        {showTemplateDropdown && (
                            <div className="absolute top-full left-0 mt-1 w-[220px] bg-white border border-blue-500 rounded-md shadow-xl z-[100] overflow-hidden animate-in fade-in zoom-in-95 duration-100">
                                <div className="p-2.5">
                                    <div className="relative">
                                        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                                        <input
                                            type="text" placeholder="Search" value={templateSearch}
                                            onChange={(e) => setTemplateSearch(e.target.value)}
                                            className="w-full pl-9 pr-3 py-1.5 border border-blue-400 rounded text-[14px] outline-none shadow-[0_0_0_2px_rgba(59,130,246,0.1)] font-medium"
                                            autoFocus
                                        />
                                    </div>
                                </div>
                                <div className="max-h-[220px] overflow-y-auto zoho-template-scrollbar">
                                    <div className="px-4 py-2 bg-[#e8f0fe] text-[#1e293b] text-[14px] font-medium border-b border-slate-100">
                                        Choose a Job Template
                                    </div>
                                    <div className="px-4 py-2 text-[14px] font-bold text-slate-800 bg-white">
                                        Public Job Templates
                                    </div>
                                    {jobTemplates.filter(t => (t.templateName || '').toLowerCase().includes(templateSearch.toLowerCase())).map(t => (
                                        <div key={t._id} className="px-4 py-2 hover:bg-slate-100 cursor-pointer group transition-colors" onClick={() => { dispatch(applyTemplate(t.content)); setShowTemplateDropdown(false); }}>
                                            <div className="text-[14px] font-bold text-slate-800">{t.templateName}</div>
                                            <div className="text-[13px] text-slate-400">-None-</div>
                                        </div>
                                    ))}
                                </div>
                                <div className="p-3 bg-white border-t border-slate-100 text-left">
                                    <Link to={`/${orgId}/settings/templates`} className="text-[#1069eb] text-[14px] font-medium hover:underline flex items-center gap-1.5 no-underline">
                                        <Plus size={16} /> Manage Job Templates
                                    </Link>
                                </div>
                            </div>
                        )}
                    </div>
                    <Link to={`/${orgId}/edit-layout`} className="text-blue-500 text-[13px] font-bold hover:underline no-underline decoration-sky-500/30">Edit Page Layout</Link>
                </div>

                <div className="flex items-center gap-2.5">
                    {error && <span className="text-red-500 text-[12px] font-medium mr-4">{error}</span>}
                    <button
                        onClick={() => navigate(-1)}
                        className="px-5 py-1.5 bg-gradient-to-b from-white to-[#f7f9fb] border border-[#cfd7df] rounded text-[13px] font-bold text-[#444] shadow-[0_1px_2px_rgba(0,0,0,0.05)] hover:border-[#b0bac5] active:translate-y-[1px] active:shadow-inner transition-all"
                    >
                        Cancel
                    </button>

                    <div className="flex shadow-[0_1px_3px_rgba(0,0,0,0.12)] rounded overflow-hidden group">
                        <button
                            onClick={() => handleSave(true)}
                            disabled={loading}
                            className="px-4 py-1.5 bg-gradient-to-b from-[#00a2ff] to-[#0081ff] text-white text-[13px] font-bold border-r border-white/20 hover:from-[#00b0ff] hover:to-[#0086ff] active:shadow-inner transition-all disabled:opacity-50"
                        >
                            Save and publish
                        </button>
                        <button className="px-2 py-1.5 bg-gradient-to-b from-[#00a2ff] to-[#0081ff] text-white hover:from-[#00b0ff] hover:to-[#0086ff] active:shadow-inner transition-all">
                            <ChevronDown size={14} />
                        </button>
                    </div>

                    <div className="flex shadow-[0_1px_3px_rgba(0,0,0,0.12)] rounded overflow-hidden group">
                        <button
                            onClick={() => handleSave(false)}
                            disabled={loading}
                            className="px-6 py-1.5 bg-gradient-to-b from-[#00a2ff] to-[#0081ff] text-white text-[13px] font-bold hover:from-[#00b0ff] hover:to-[#0086ff] active:shadow-inner transition-all disabled:opacity-50"
                        >
                            {loading ? 'Saving...' : 'Save'}
                        </button>
                        <button className="px-2 py-1.5 bg-gradient-to-b from-[#00a2ff] to-[#0081ff] text-white hover:from-[#00b0ff] hover:to-[#0086ff] border-l border-white/20 active:shadow-inner transition-all">
                            <ChevronDown size={14} />
                        </button>
                    </div>
                </div>
            </header>

            <div className="max-w-[1250px] mx-auto pt-6 pb-20 px-10">
                {/* 1. Job Opening Information */}
                <div className="mb-12">
                    <h2 className="text-[16px] font-bold text-[#1e293b] mb-6 border-b border-slate-200 pb-2">Job Opening Information</h2>
                    <div className="grid grid-cols-2 gap-x-16">
                        <div>
                            {renderInput('postingTitle', 'Posting Title', 'text', [], true)}
                            {renderInput('contactName', 'Contact Name')}
                            {renderInput('assignedRecruiters', 'Assigned Recruiter(s)')}
                            {renderInput('targetDate', 'Target Date')}
                            {renderInput('jobOpeningStatus', 'Job Opening Status', 'select', ['In-progress', 'On-hold', 'Filled', 'Inactive'])}
                            {renderInput('industry', 'Industry', 'select', ['IT', 'Healthcare', 'Finance', 'Manufacturing'])}
                            {renderInput('salary', 'Salary')}
                        </div>
                        <div>
                            {renderInput('clientName', 'Client Name', 'text', [], true)}
                            {renderInput('accountManager', 'Account Manager', 'select', ['M.Afzal', 'John Doe'])}
                            {renderInput('dateOpened', 'Date Opened')}
                            {renderInput('jobType', 'Job Type', 'select', ['Full time', 'Part time', 'Contract'])}
                            {renderInput('workExperience', 'Work Experience', 'select', ['Entry Level', '1-3 years', '3-5 years', '5+ years'])}
                            {renderInput('requiredSkills', 'Required Skills')}
                        </div>
                    </div>
                </div>

                {/* 2. Address Information */}
                <div className="mb-12">
                    <div className="flex items-center gap-4 mb-6 border-b border-slate-200 pb-2">
                        <h2 className="text-[16px] font-bold text-[#1e293b]">Address Information</h2>
                        <button className="text-[11px] text-blue-500 font-bold hover:underline no-underline mt-0.5" onClick={() => {
                            dispatch(updateFormField({ field: 'city', value: 'London' }));
                            dispatch(updateFormField({ field: 'country', value: 'UK' }));
                        }}>Use Client Address</button>
                        <label className="flex items-center gap-1.5 text-slate-600 cursor-pointer mt-0.5">
                            <input type="checkbox" checked={isRemote} onChange={(e) => setIsRemote(e.target.checked)} className="rounded text-blue-500 w-3.5 h-3.5" />
                            <span className="text-[11px] font-medium">Remote Job</span>
                            <Info size={10} className="text-slate-400" />
                        </label>
                    </div>
                    <div className="grid grid-cols-2 gap-x-16">
                        <div>
                            {renderInput('city', 'City')}
                            {renderInput('country', 'Country', 'select', ['Pakistan', 'USA', 'UK', 'Canada'])}
                        </div>
                        <div>
                            {renderInput('province', 'Province')}
                            {renderInput('postalCode', 'Postal Code')}
                        </div>
                    </div>
                </div>

                {/* 3. Forecast Details */}
                <div className="mb-12">
                    <h2 className="text-[16px] font-bold text-[#1e293b] mb-6 border-b border-slate-200 pb-2">Forecast Details</h2>
                    <div className="grid grid-cols-2 gap-x-16">
                        <div>
                            {renderInput('numberOfPositions', 'Number of Positions')}
                            {renderInput('expectedRevenue', 'Expected Revenue', 'number', [], false, null, true)}
                            {renderInput('missedRevenue', 'Missed Revenue', 'number', [], false, null, true)}
                        </div>
                        <div>
                            {renderInput('revenuePerPosition', 'Revenue per Position', 'number', [], false, <Calculator size={14} className="text-slate-500" />)}
                            {renderInput('actualRevenue', 'Actual Revenue', 'number', [], false, null, true)}
                        </div>
                    </div>
                </div>

                {/* 4. Description Information */}
                <div className="mb-10">
                    <div className="flex items-center justify-between mb-6 border-b border-slate-200 pb-2">
                        <h2 className="text-[16px] font-bold text-[#1e293b]">Description Information</h2>
                        <div className="flex items-center gap-4">
                            <button className="text-[11px] text-blue-500 font-bold hover:underline no-underline">Show Values</button>
                            <div className="h-3 w-[1px] bg-slate-300"></div>
                            <button className="text-[11px] text-blue-500 font-bold hover:underline no-underline flex items-center gap-1"><Eye size={12} /> Preview</button>
                            <button className="bg-[#0091ff] text-white px-3 py-1 rounded shadow-sm text-[11px] font-bold flex items-center gap-1.5 hover:bg-blue-600 transition-all">
                                <Rocket size={14} /> Zia Assist
                            </button>
                        </div>
                    </div>

                    <div className="border border-slate-200 rounded-[10px] p-8 bg-white shadow-sm">
                        <div className="space-y-10">
                            <div>
                                <div className="flex items-center gap-2 text-[13px] font-bold text-[#444] mb-2">Job Description <Info size={12} className="text-slate-400" /></div>
                                <div className="border border-slate-200 rounded overflow-hidden shadow-sm">
                                    <JoditEditor value={formData.jobDescription || ''} config={editorConfig} onBlur={(c) => dispatch(updateFormField({ field: 'jobDescription', value: c }))} />
                                </div>
                                <div className="text-[10px] text-slate-400 text-right mt-1">32,000 characters.</div>
                            </div>
                            <div>
                                <div className="flex items-center gap-2 text-[13px] font-bold text-[#444] mb-2">Requirements <Info size={12} className="text-slate-400" /></div>
                                <div className="border border-slate-200 rounded overflow-hidden shadow-sm">
                                    <JoditEditor value={formData.requirements || ''} config={editorConfig} onBlur={(c) => dispatch(updateFormField({ field: 'requirements', value: c }))} />
                                </div>
                            </div>
                            <div>
                                <div className="flex items-center gap-2 text-[13px] font-bold text-[#444] mb-2">Benefits <Info size={12} className="text-slate-400" /></div>
                                <div className="border border-slate-200 rounded overflow-hidden shadow-sm">
                                    <JoditEditor value={formData.benefits || ''} config={editorConfig} onBlur={(c) => dispatch(updateFormField({ field: 'benefits', value: c }))} />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* 5. Attachment Information */}
                <div>
                    <h2 className="text-[16px] font-bold text-[#1e293b] mb-6 border-b border-slate-200 pb-2">Attachment Information</h2>
                    <div className="space-y-4 max-w-2xl">
                        <div className="grid grid-cols-[180px_1fr] items-center gap-4">
                            <label className="text-[13px] text-[#444] font-medium text-right pr-2">Job Summary</label>
                            <button className="flex items-center gap-2 px-3 py-1.5 border border-slate-300 rounded text-[13px] bg-white hover:bg-slate-50 w-fit transition-colors">
                                Browse <ChevronDown size={14} className="text-slate-400" />
                            </button>
                        </div>
                        <div className="grid grid-cols-[180px_1fr] items-center gap-4">
                            <label className="text-[13px] text-[#444] font-medium text-right pr-2">Others</label>
                            <button className="flex items-center gap-2 px-3 py-1.5 border border-slate-300 rounded text-[13px] bg-white hover:bg-slate-50 w-fit transition-colors">
                                Browse <ChevronDown size={14} className="text-slate-400" />
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Smart Chat Bottom Bar */}
            <div className="fixed bottom-0 left-0 right-0 h-10 bg-[#f9fbfc] border-t border-slate-200 flex items-center justify-between px-4 z-[1000] shadow-[0_-1px_10px_rgba(0,0,0,0.03)]">
                <div className="flex items-center gap-6">
                    <button className="flex items-center gap-1.5 text-slate-400 hover:text-slate-600">
                        <div className="p-0.5 border border-slate-300 rounded"><Mail size={14} /></div>
                        <span className="text-[11px] font-bold uppercase tracking-widest">Chats</span>
                    </button>
                    <button className="flex items-center gap-1.5 text-slate-400 hover:text-slate-600">
                        <div className="p-0.5 border border-slate-300 rounded"><List size={14} /></div>
                        <span className="text-[11px] font-bold uppercase tracking-widest">Channels</span>
                    </button>
                    <button className="flex items-center gap-1.5 text-slate-400 hover:text-slate-600">
                        <div className="p-0.5 border border-slate-300 rounded"><Layout size={14} /></div>
                        <span className="text-[11px] font-bold uppercase tracking-widest">Contacts</span>
                    </button>
                    <div className="h-4 w-[1px] bg-slate-300 mx-2"></div>
                    <span className="text-[11px] text-slate-400 italic">Here is your Smart Chat (Ctrl+Space)</span>
                </div>
                <div className="flex items-center gap-4 text-slate-400">
                    <RefreshCw size={14} className="cursor-pointer hover:text-slate-600 transition-colors" />
                    <button className="flex items-center gap-1.5 px-2 py-0.5 border border-slate-300 rounded text-[11px] font-bold hover:bg-white transition-colors">
                        <HelpCircle size={14} /> Need Help
                    </button>
                    <Printer size={14} className="cursor-pointer hover:text-slate-600 transition-colors" />
                    <Search size={14} className="cursor-pointer hover:text-slate-600 transition-colors" />
                </div>
            </div>

            <style jsx>{`
                .zoho-phone-input .form-control {
                    width: 100% !important;
                    height: 38px !important;
                    border: 1px solid #cbd5e1 !important;
                    font-size: 14px !important;
                    font-family: inherit !important;
                }
                .zoho-phone-input .flag-dropdown {
                    background-color: #f8fafc !important;
                    border: 1px solid #cbd5e1 !important;
                    border-right: none !important;
                    border-radius: 6px 0 0 6px !important;
                }
                .zoho-phone-input .selected-flag:hover {
                    background-color: #f1f5f9 !important;
                }
                .zoho-scrollbar::-webkit-scrollbar {
                    width: 6px;
                }
                .zoho-scrollbar::-webkit-scrollbar-track {
                    background: #f1f5f9;
                }
                .zoho-scrollbar::-webkit-scrollbar-thumb {
                    background: #cbd5e1;
                    border-radius: 10px;
                }
                .zoho-template-scrollbar::-webkit-scrollbar {
                    width: 8px;
                }
                .zoho-template-scrollbar::-webkit-scrollbar-track {
                    background: #f1f1f1;
                }
                .zoho-template-scrollbar::-webkit-scrollbar-thumb {
                    background: #888;
                    border-radius: 4px;
                }
                .zoho-template-scrollbar::-webkit-scrollbar-thumb:hover {
                    background: #555;
                }
            `}</style>
            <ToastContainer />
        </div>
    );
};

export default CreateJobOpening;
