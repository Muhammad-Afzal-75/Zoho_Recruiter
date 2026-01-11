import React, { useState, useContext } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
    ChevronLeft, ChevronDown, ChevronRight, HelpCircle, Settings, Trash2, GripVertical,
    Type, AlignLeft, Mail, Phone, List, ListPlus, Calendar,
    Clock, Hash, Binary, DollarSign, Percent, Calculator,
    CheckSquare, Link as LinkIcon, FunctionSquare, Search,
    X, AlertCircle, Info, Lock, Plus
} from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import { updateLayout, addFieldToLayout, removeFieldFromLayout } from '../redux/jobOpeningSlice';

const fieldTypes = [
    { name: 'Single Line', icon: <Type size={14} /> },
    { name: 'Multi-Line', icon: <AlignLeft size={14} /> },
    { name: 'Email', icon: <Mail size={14} /> },
    { name: 'Phone', icon: <Phone size={14} /> },
    { name: 'Pick List', icon: <List size={14} /> },
    { name: 'Multi-Select', icon: <ListPlus size={14} /> },
    { name: 'Date', icon: <Calendar size={14} /> },
    { name: 'Date/Time', icon: <Clock size={14} /> },
    { name: 'Number', icon: <Hash size={14} /> },
    { name: 'Auto-Number', icon: <Binary size={14} /> },
    { name: 'Currency', icon: <DollarSign size={14} /> },
    { name: 'Decimal', icon: <Binary size={14} /> },
    { name: 'Percent', icon: <Percent size={14} /> },
    { name: 'Long Integer', icon: <Hash size={14} /> },
    { name: 'Checkbox', icon: <CheckSquare size={14} /> },
    { name: 'URL', icon: <LinkIcon size={14} /> },
    { name: 'Formula', icon: <FunctionSquare size={14} /> },
    { name: 'Lookup', icon: <Search size={14} /> }
];

const EditLayout = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { user } = useContext(AuthContext);
    const layout = useSelector((state) => state.jobOpening.initialLayout);

    const [draggedField, setDraggedField] = useState(null);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [fieldToDelete, setFieldToDelete] = useState(null);
    const [showAlert, setShowAlert] = useState(null);
    const [showModuleDropdown, setShowModuleDropdown] = useState(false);
    const [activeTab, setActiveTab] = useState('Layout');
    const [isRemoteJob, setIsRemoteJob] = useState(true);

    const modules = [
        'Job Openings', 'Candidates', 'Applications', 'Interviews',
        'Clients', 'Contacts', 'Reviews', 'Submissions'
    ];

    // Drag from Sidebar
    const handleSidebarDragStart = (e, fieldType) => {
        setDraggedField({ isNew: true, type: fieldType });
        e.dataTransfer.setData('field-type', fieldType.name);
    };

    // Drag within Canvas
    const handleDragStart = (e, field, sectionIndex, fieldIndex) => {
        setDraggedField({ field, sectionIndex, fieldIndex, isNew: false });
        e.dataTransfer.setData('text/plain', '');
    };

    const handleDrop = (e, targetSectionIndex, targetFieldIndex) => {
        e.preventDefault();
        if (!draggedField) return;

        const newLayout = JSON.parse(JSON.stringify(layout));

        if (draggedField.isNew) {
            // Logic for dropping NEW field from sidebar
            const fieldType = draggedField.type;
            const newFieldId = `${fieldType.name.toLowerCase().replace(/\s/g, '-')}-${Date.now()}`;
            const newField = {
                id: newFieldId,
                label: `New ${fieldType.name}`,
                type: fieldType.name,
                required: false
            };
            newLayout[targetSectionIndex].fields.splice(targetFieldIndex, 0, newField);
        } else {
            // Logic for moving EXISTING field
            const { sectionIndex, fieldIndex } = draggedField;
            const [movedField] = newLayout[sectionIndex].fields.splice(fieldIndex, 1);
            newLayout[targetSectionIndex].fields.splice(targetFieldIndex, 0, movedField);
        }

        dispatch(updateLayout(newLayout));
        setDraggedField(null);
    };

    const handleDragOver = (e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'copy';
    };

    const handleRemoveField = (field, sectionId) => {
        if (field.required) {
            setShowAlert("System-defined required fields cannot be removed from the layout.");
            setTimeout(() => setShowAlert(null), 3000);
            return;
        }
        setFieldToDelete({ field, sectionId });
        setShowDeleteConfirm(true);
    };

    const confirmDelete = () => {
        if (fieldToDelete) {
            dispatch(removeFieldFromLayout({
                sectionId: fieldToDelete.sectionId,
                fieldId: fieldToDelete.field.id
            }));
        }
        setShowDeleteConfirm(false);
        setFieldToDelete(null);
    };

    return (
        <div className="flex flex-col h-[calc(100vh-50px)] bg-[#f3f7f9] font-['Outfit'] overflow-hidden">
            <style dangerouslySetInnerHTML={{
                __html: `
                .zoho-scrollbar::-webkit-scrollbar { width: 6px; height: 6px; }
                .zoho-scrollbar::-webkit-scrollbar-track { background: transparent; }
                .zoho-scrollbar::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
                .zoho-scrollbar::-webkit-scrollbar-thumb:hover { background: #94a3b8; }
                
                .grab-cursor { cursor: grab; }
                .grab-cursor:active { cursor: grabbing; }

                /* Custom shadow for the sticky header when scrolled */
                .header-shadow { box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.05), 0 2px 4px -2px rgb(0 0 0 / 0.05); }
            `}} />

            {/* Main Upper Fixed Header */}
            <div className="bg-white border-b border-slate-200 z-[110] flex-shrink-0">
                <div className="flex items-center px-6 py-2.5 border-b border-slate-100">
                    <div className="flex items-center gap-4">
                        <ChevronLeft
                            size={18}
                            className="cursor-pointer text-slate-600 hover:text-slate-900"
                            onClick={() => navigate(-1)}
                        />
                        <span
                            className="text-[17px] font-bold text-slate-900 cursor-pointer"
                            onClick={() => navigate(`/${user?.orgId}/modules`)}
                        >
                            Modules
                        </span>

                        <div className="relative">
                            <div
                                className="flex items-center gap-2 px-3 py-0.5 border border-slate-300 rounded bg-white cursor-pointer hover:bg-slate-50 transition-colors h-[28px]"
                                onClick={() => setShowModuleDropdown(!showModuleDropdown)}
                            >
                                <span className="text-[13px] font-bold text-slate-800">Job Openings</span>
                                <ChevronDown size={14} className={`text-slate-500 transition-transform ${showModuleDropdown ? 'rotate-180' : ''}`} />
                            </div>

                            {showModuleDropdown && (
                                <div className="absolute top-full left-0 mt-1 w-[200px] bg-white border border-slate-200 rounded shadow-xl py-1.5 z-[200]">
                                    {modules.map((m, idx) => (
                                        <div
                                            key={idx}
                                            className="px-4 py-2 text-[14px] text-slate-900 font-bold hover:bg-blue-50 hover:text-blue-600 cursor-pointer"
                                            onClick={() => setShowModuleDropdown(false)}
                                        >
                                            {m}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="flex justify-between items-center px-8 border-b border-slate-100">
                    <div className="flex gap-8">
                        {['Layout', 'Fields', 'Tabular', 'Tags', 'Skill Set'].map(tab => (
                            <div
                                key={tab}
                                className={`py-2.5 text-[13px] font-bold cursor-pointer border-b-2 transition-all ${activeTab === tab ? 'text-blue-500 border-blue-500' : 'text-slate-500 border-transparent hover:text-slate-800'}`}
                                onClick={() => setActiveTab(tab)}
                            >
                                {tab}
                            </div>
                        ))}
                    </div>
                    <div className="flex items-center gap-1 text-[12px] text-slate-400 cursor-pointer hover:text-slate-600 font-bold">
                        <HelpCircle size={14} /> Help
                    </div>
                </div>
            </div>

            {/* Core Body Container */}
            <div className="flex-1 flex overflow-hidden p-4 gap-4">

                {/* 1. LEFT SIDEBAR - Field Picker */}
                <aside className="w-[250px] flex-shrink-0 flex flex-col overflow-hidden bg-white rounded-xl border border-slate-200 shadow-sm">
                    <div className="p-3.5 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
                        <span className="text-[13px] font-bold text-slate-900">New Fields</span>
                        <ChevronDown size={14} className="text-slate-400" />
                    </div>

                    <div className="flex-1 overflow-y-auto zoho-scrollbar">
                        <div className="grid grid-cols-2 divide-x divide-y divide-slate-100 border-b border-slate-100 bg-white">
                            {fieldTypes.map((type, idx) => (
                                <div
                                    key={idx}
                                    className="p-3 flex items-center gap-2 text-[12px] text-slate-600 hover:bg-slate-50 hover:text-blue-500 cursor-grab active:cursor-grabbing transition-colors group"
                                    draggable
                                    onDragStart={(e) => handleSidebarDragStart(e, type)}
                                >
                                    <span className="text-slate-400 group-hover:text-blue-400">{type.icon}</span>
                                    <span className="truncate font-medium">{type.name}</span>
                                </div>
                            ))}
                        </div>

                        <div className="bg-slate-50/30">
                            <div className="p-3 border-b border-slate-200 text-center text-[11px] font-bold text-slate-500 uppercase tracking-widest bg-slate-50 cursor-pointer">NEW SECTION</div>
                            <div className="p-3.5 border-b border-slate-100 flex justify-between items-center text-[12px] text-slate-700 font-bold hover:bg-slate-100 cursor-pointer px-4">
                                Unused Fields <ChevronRight size={14} className="text-slate-400" />
                            </div>
                            <div className="p-3.5 border-b border-slate-100 flex justify-between items-center text-[12px] text-slate-700 font-bold hover:bg-slate-100 cursor-pointer px-4">
                                Unused Tabular <ChevronRight size={14} className="text-slate-400" />
                            </div>
                        </div>
                    </div>
                </aside>

                {/* 2. MAIN CANVAS AREA */}
                <main className="flex-1 flex flex-col bg-white rounded-xl border border-slate-200 shadow-sm relative overflow-hidden">

                    {/* Fixed Inner Header (Edit Layout) */}
                    <div className="sticky top-0 z-[100] bg-white px-8 py-3 border-b border-slate-100 flex items-center justify-between shadow-sm">
                        <div className="flex items-center gap-2.5">
                            <span className="text-[14px] font-bold text-slate-900">Edit Layout</span>
                            <Settings size={14} className="text-slate-400 cursor-pointer hover:text-slate-600 transition-colors" />
                        </div>
                    </div>

                    {/* Scrollable Layout Content */}
                    <div className="flex-1 overflow-y-auto zoho-scrollbar p-6 pb-[100px]">
                        <div className="max-w-[1150px] mx-auto flex flex-col gap-6">
                            {layout.map((section, sIdx) => (
                                <section key={section.id} className="flex flex-col gap-3 relative">
                                    <div className="flex justify-between items-center border-b border-slate-100 pb-1">
                                        <h3 className="text-[13px] font-bold text-[#4c6a92]">{section.title}</h3>

                                        {section.id === 'section-address-info' && (
                                            <div className="flex items-center gap-2">
                                                <span className="text-[12px] font-bold text-slate-600">Remote Job</span>
                                                <div
                                                    className={`w-7 h-4 rounded-full relative cursor-pointer transition-colors duration-200 ${isRemoteJob ? 'bg-green-500' : 'bg-slate-300'}`}
                                                    onClick={() => setIsRemoteJob(!isRemoteJob)}
                                                >
                                                    <div className={`absolute top-0.5 w-[12px] h-[12px] bg-white rounded-full transition-all duration-200 ${isRemoteJob ? 'right-0.5' : 'left-0.5'}`}></div>
                                                </div>
                                                <Info size={12} className="text-slate-300" />
                                            </div>
                                        )}
                                    </div>

                                    {/* Droppable Grid */}
                                    <div className="grid grid-cols-2 gap-x-6 gap-y-1.5">
                                        {section.fields.map((field, fIdx) => (
                                            <div
                                                key={field.id}
                                                className="group/field relative flex items-center gap-2 p-1 rounded transition-all hover:bg-blue-50/20 grab-cursor"
                                                draggable
                                                onDragStart={(e) => handleDragStart(e, field, sIdx, fIdx)}
                                                onDragOver={handleDragOver}
                                                onDrop={(e) => handleDrop(e, sIdx, fIdx)}
                                            >
                                                {/* Label Section */}
                                                <div className="w-[160px] text-right pr-2 flex-shrink-0">
                                                    <span className="text-[12px] font-bold text-[#6a7c92] leading-tight">
                                                        {field.label} {field.required && <span className="text-red-500 font-bold">*</span>}
                                                    </span>
                                                </div>

                                                {/* Input Display Area */}
                                                <div className="flex-1 relative max-w-[280px]">
                                                    <div className="w-full h-[28px] border border-slate-200 rounded-sm bg-white px-2.5 flex items-center justify-between group-hover/field:border-blue-400 transition-colors shadow-sm">
                                                        <span className="text-[12px] text-slate-400 font-normal">
                                                            {field.id === 'jobOpeningId' ? 'Auto-Number' : field.type}
                                                        </span>
                                                        <div className="flex items-center gap-1 opacity-30">
                                                            {(field.readOnly || field.id === 'jobOpeningId') && <Lock size={10} className="text-slate-500" />}
                                                            {field.type === 'Pick List' && <ChevronDown size={12} className="text-slate-600" />}
                                                        </div>
                                                    </div>

                                                    {/* Alert for Auto-Number */}
                                                    {field.id === 'jobOpeningId' && (
                                                        <div className="mt-0.5 text-[9px] text-amber-700 flex items-center gap-1 font-bold absolute left-0 -bottom-3 white-space-nowrap">
                                                            <AlertCircle size={9} /> Hidden during creation
                                                        </div>
                                                    )}
                                                </div>

                                                {/* Toolbar Icons - Now Flex-aligned to prevent clipping */}
                                                <div className="flex items-center gap-1.5 opacity-0 group-hover/field:opacity-100 transition-opacity min-w-[50px]">
                                                    <GripVertical size={12} className="text-slate-300" />
                                                    <Settings size={12} className="text-slate-400 cursor-pointer hover:text-blue-500" />
                                                    {!field.required && (
                                                        <Trash2
                                                            size={12}
                                                            className="text-slate-400 cursor-pointer hover:text-red-500"
                                                            onClick={(e) => { e.stopPropagation(); handleRemoveField(field, section.id); }}
                                                        />
                                                    )}
                                                </div>
                                            </div>
                                        ))}

                                        {/* Drag/Drop Placeholder Zone */}
                                        <div
                                            className="col-span-2 h-[35px] border-2 border-dashed border-slate-100 rounded-lg flex items-center justify-center hover:border-blue-200 hover:bg-blue-50/10 transition-all cursor-pointer group/drop"
                                            onDragOver={handleDragOver}
                                            onDrop={(e) => handleDrop(e, sIdx, section.fields.length)}
                                        >
                                            <span className="text-[9px] font-bold text-slate-300 tracking-widest uppercase">Drop here to add to section</span>
                                        </div>
                                    </div>

                                    <div className="h-px bg-slate-100 w-full mt-1"></div>
                                </section>
                            ))}
                        </div>
                    </div>

                    {/* FIXED BOTTOM FOOTER - Inside the card, fixed at bottom */}
                    <div className="absolute bottom-0 left-0 right-0 bg-white/95 backdrop-blur-sm border-t border-slate-200 p-3 flex items-center justify-center gap-3 z-[60] shadow-[0_-5px_10px_rgba(0,0,0,0.02)]">
                        <button
                            className="px-6 py-1 bg-white border border-slate-300 rounded text-[12px] font-bold text-slate-700 hover:bg-slate-50 transition-all h-[32px] min-w-[100px]"
                            onClick={() => navigate(-1)}
                        >
                            Cancel
                        </button>
                        <button
                            className="px-6 py-1 bg-[#d7eeff] border border-[#d7eeff] rounded text-[12px] font-bold text-[#5a87b5] hover:bg-[#c2e4ff] transition-all h-[32px] min-w-[120px]"
                            onClick={() => navigate(-1)}
                        >
                            Save Layout
                        </button>
                    </div>
                </main>
            </div>

            {/* Remove Confirmation Modal */}
            {showDeleteConfirm && (
                <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-[2000] p-4 backdrop-blur-[1px]">
                    <div className="bg-white w-full max-w-[420px] rounded-xl p-8 shadow-2xl animate-in fade-in zoom-in duration-150">
                        <div className="flex items-center gap-3 mb-5">
                            <AlertCircle size={22} className="text-red-500 font-bold" />
                            <h3 className="text-[17px] font-bold text-slate-900">Remove Field - "{fieldToDelete?.field?.label}"</h3>
                        </div>
                        <div className="text-slate-600 text-[14px] leading-relaxed mb-8">
                            <p>Are you sure you want to remove the field <span className="font-bold">"{fieldToDelete?.field?.label}"</span>? It will be moved to the <span className="font-bold text-blue-600">Unused Fields</span> section.</p>
                        </div>
                        <div className="flex gap-3 justify-end pt-4 border-t border-slate-100">
                            <button
                                className="px-6 py-2 bg-red-500 text-white rounded font-bold text-[13px] hover:bg-red-600 transition-all shadow-lg shadow-red-100"
                                onClick={confirmDelete}
                            >
                                Remove
                            </button>
                            <button
                                className="px-6 py-2 bg-slate-100 text-slate-700 rounded font-bold text-[13px] hover:bg-slate-200 transition-all border border-slate-200"
                                onClick={() => setShowDeleteConfirm(false)}
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default EditLayout;
