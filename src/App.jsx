import React, { useState, useRef, useMemo } from 'react';
import {
  LayoutDashboard, Briefcase, Wallet, Library, CalendarRange, Plus, Search,
  Folder, FileText, Video, Clock, DollarSign, ChevronRight, ChevronLeft, ExternalLink,
  PlayCircle, Pause, X, Send, Play, Sun, Edit2, Link as LinkIcon,
  Trash2, Save, TrendingUp, BarChart3, Users, UserPlus, Calendar as CalendarIcon, Database
} from 'lucide-react';
import { useProjects, useAssets } from './hooks/useDatabase';

// --- UTILS ---
const formatCurrency = (amount) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
const formatTime = (seconds) => {
  if (!seconds) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
};

const getVideoSrc = (url) => {
  if (!url) return "";
  if (url.includes("drive.google.com")) {
    const idMatch = url.match(/\/d\/(.+?)\//);
    if (idMatch) return { type: 'drive', src: `https://drive.google.com/file/d/${idMatch[1]}/preview` };
  }
  return { type: 'direct', src: url };
};

const addDays = (date, days) => {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
};
const getDaysDiff = (start, end) => {
  const date1 = new Date(start);
  const date2 = new Date(end);
  return Math.ceil((date2 - date1) / (1000 * 60 * 60 * 24));
};

// --- MOCK DATA ---
const initialProjects = [
  {
    id: 1,
    name: "TVC Intro Summer 2024",
    client: "Vinamilk",
    type: "Company", 
    status: "Running",
    startDate: "2024-05-10",
    deadline: "2024-06-05",
    thumbnail: "linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)",
    data: [
       { id: 1, name: "Brief Yêu Cầu", link: "https://docs.google.com" }
    ],
    finance: { budget: 50000000, expenses: [{ id: 1, item: "Music License", cost: 1500000 }] },
    team: ["Nam Director", "Tuan Editor"],
    outputs: []
  },
  {
    id: 2,
    name: "Explainer Crypto App",
    client: "TechStart",
    type: "Freelance", 
    status: "Done",
    startDate: "2024-04-01",
    deadline: "2024-04-20",
    thumbnail: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
    data: [],
    finance: { budget: 25000000, expenses: [{ id: 1, item: "Voice Over", cost: 2000000 }, { id: 2, item: "Stock Footage", cost: 500000 }] },
    team: ["Huong 2D", "Minh Sound"],
    outputs: []
  }
];

const initialAssets = [
  { id: 1, title: "Animation Bootcamp", category: "Course", link: "https://schoolofmotion.com", tags: ["Animation"] },
  { id: 2, title: "Plugin List 2024", category: "Tools", link: "https://aescripts.com", tags: ["AE"] },
];

// --- COMPONENTS ---

const NewAssetModal = ({ onClose, onSave }) => {
  const [form, setForm] = useState({ title: "", category: "Resource", link: "", tags: "" });
  return (
    <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 animate-in fade-in">
      <div className="bg-zinc-900 border border-zinc-700 rounded-2xl w-full max-w-md p-6 shadow-2xl">
        <h3 className="text-xl font-bold text-white mb-4">Thêm Tài Nguyên Mới</h3>
        <div className="space-y-3">
           <input autoFocus className="w-full bg-zinc-950 border border-zinc-700 rounded p-2 text-white" placeholder="Tên tài nguyên..." value={form.title} onChange={e=>setForm({...form, title: e.target.value})} />
           <select className="w-full bg-zinc-950 border border-zinc-700 rounded p-2 text-white" value={form.category} onChange={e=>setForm({...form, category: e.target.value})}>
              <option value="Course">Khoá học (Course)</option>
              <option value="Tools">Công cụ (Tools/Plugin)</option>
              <option value="Research">Research/Inspiration</option>
              <option value="Resource">Tài nguyên (Stock/Sound)</option>
           </select>
           <input className="w-full bg-zinc-950 border border-zinc-700 rounded p-2 text-white" placeholder="Link (URL)..." value={form.link} onChange={e=>setForm({...form, link: e.target.value})} />
           <input className="w-full bg-zinc-950 border border-zinc-700 rounded p-2 text-white" placeholder="Tags (cách nhau dấu phẩy)..." value={form.tags} onChange={e=>setForm({...form, tags: e.target.value})} />
        </div>
        <div className="flex gap-3 mt-6 justify-end">
           <button onClick={onClose} className="px-4 py-2 text-zinc-400 hover:text-white">Hủy</button>
           <button onClick={() => onSave({...form, tags: form.tags.split(',').map(t=>t.trim())})} disabled={!form.title} className="px-4 py-2 bg-blue-600 text-white font-bold rounded hover:bg-blue-700 disabled:opacity-50">Lưu</button>
        </div>
      </div>
    </div>
  );
};

const ReviewPlayer = ({ videoUrl, versionTitle, initialComments, onClose }) => {
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const videoSource = useMemo(() => getVideoSrc(videoUrl), [videoUrl]);
  const togglePlay = () => { if (videoSource.type !== 'drive' && videoRef.current) { isPlaying ? videoRef.current.pause() : videoRef.current.play(); setIsPlaying(!isPlaying); } };

  return (
    <div className="fixed inset-0 z-50 bg-black/95 flex flex-col animate-in fade-in duration-200">
      <div className="h-14 border-b border-zinc-800 flex items-center justify-between px-6 bg-zinc-900">
        <h3 className="text-white font-bold">{versionTitle}</h3>
        <button onClick={onClose} className="p-2 rounded-full hover:bg-red-600/20 text-zinc-400 hover:text-red-500"><X size={20} /></button>
      </div>
      <div className="flex-1 flex overflow-hidden">
        <div className="flex-1 flex items-center justify-center bg-black relative p-4">
          <div className="relative w-full max-w-5xl aspect-video bg-zinc-900 rounded-lg overflow-hidden group border border-zinc-800">
            {videoSource.type === 'drive' ? <iframe src={videoSource.src} className="w-full h-full" allow="autoplay"></iframe> : 
              <>
                <video ref={videoRef} src={videoSource.src} className="w-full h-full object-contain" onTimeUpdate={() => videoRef.current && setCurrentTime(videoRef.current.currentTime)} onLoadedMetadata={() => videoRef.current && setDuration(videoRef.current.duration)} onClick={togglePlay}/>
                <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-black/90 to-transparent px-4 flex items-end pb-4 opacity-0 group-hover:opacity-100 transition-opacity">
                   <button onClick={togglePlay} className="text-white mr-4">{isPlaying ? <Pause size={24}/> : <Play size={24}/>}</button>
                   <span className="text-white text-sm font-mono ml-auto">{formatTime(currentTime)} / {formatTime(duration)}</span>
                </div>
              </>}
          </div>
        </div>
        <div className="w-80 bg-zinc-900 border-l border-zinc-800 p-4 flex items-center justify-center text-zinc-500 text-sm">Chức năng comment đang bảo trì</div>
      </div>
    </div>
  );
};

const DetailedTimeline = ({ projects }) => {
  const CELL_WIDTH = 40;
  const [viewStartDate, setViewStartDate] = useState(new Date()); 
  const daysToShow = 60;
  
  // Luôn bắt đầu từ ngày mùng 1 của tháng đang xem
  const displayStartDate = useMemo(() => { const d = new Date(viewStartDate); d.setDate(1); return d; }, [viewStartDate]);
  
  const calendarDays = useMemo(() => Array.from({ length: daysToShow }).map((_, i) => {
    const d = addDays(displayStartDate, i);
    return { day: d.getDate(), month: d.toLocaleString('default', { month: 'short' }), isMonthStart: d.getDate() === 1, isWeekend: d.getDay()===0||d.getDay()===6 };
  }), [displayStartDate]);
  
  const shiftMonth = (o) => { const d = new Date(viewStartDate); d.setMonth(d.getMonth() + o); setViewStartDate(d); };
  const jumpToToday = () => setViewStartDate(new Date());

  return (
    <div className="h-full flex flex-col bg-zinc-900 rounded-xl border border-zinc-800 overflow-hidden">
      <div className="p-4 border-b border-zinc-800 flex justify-between items-center bg-zinc-900 z-20">
         <div className="flex items-center gap-2"><CalendarRange size={20} className="text-orange-400"/><h3 className="font-bold text-zinc-100">Timeline</h3></div>
         <div className="flex items-center gap-3 bg-zinc-950 p-1 rounded-lg border border-zinc-800">
            <button onClick={jumpToToday} className="px-3 py-1 text-xs bg-zinc-800 hover:bg-zinc-700 rounded text-zinc-300 font-medium flex items-center gap-1"><CalendarIcon size={12}/> Hôm nay</button>
            <div className="w-px h-4 bg-zinc-800 mx-1"/>
            <button onClick={() => shiftMonth(-1)} className="p-1 hover:text-white text-zinc-400"><ChevronLeft size={20}/></button>
            <span className="text-sm font-bold min-w-[100px] text-center text-white">{displayStartDate.toLocaleString('default', { month: 'long', year: 'numeric' })}</span>
            <button onClick={() => shiftMonth(1)} className="p-1 hover:text-white text-zinc-400"><ChevronRight size={20}/></button>
         </div>
      </div>
      <div className="flex-1 overflow-auto relative custom-scrollbar bg-zinc-950/50">
         <div style={{ width: `${daysToShow * CELL_WIDTH}px`, minHeight: '100%' }} className="relative">
            <div className="sticky top-0 z-10 flex h-[50px] bg-zinc-900 border-b border-zinc-800">
               {calendarDays.map((d, i) => (
                 <div key={i} className={`flex-shrink-0 flex flex-col justify-end items-center pb-2 border-r border-zinc-800/50 relative ${d.isWeekend ? 'bg-zinc-900/50' : ''}`} style={{ width: CELL_WIDTH }}>
                    {(d.isMonthStart || i === 0) && <div className="absolute top-1 left-1 text-[10px] font-bold text-zinc-500 uppercase">{d.month}</div>}
                    <span className="text-xs font-medium text-zinc-400">{d.day}</span>
                 </div>
               ))}
            </div>
            <div className="pt-4 space-y-4 pl-2 relative z-0">
               {projects.map((p) => {
                 const startOffset = getDaysDiff(displayStartDate, new Date(p.startDate));
                 const duration = getDaysDiff(new Date(p.startDate), new Date(p.deadline));
                 if (startOffset + duration < 0 || startOffset > daysToShow) return null;
                 return (
                   <div key={p.id} className="relative h-[40px] w-full">
                      <div className={`absolute top-0 h-8 rounded-md shadow-md flex items-center px-3 overflow-hidden ${p.status === 'Done' ? 'bg-emerald-600' : p.status === 'Bidding' ? 'bg-purple-600' : 'bg-blue-600'}`} 
                           style={{ 
                               left: `${Math.max(0, startOffset * CELL_WIDTH)}px`, 
                               width: `${Math.max(40, duration * CELL_WIDTH)}px` 
                           }}>
                         <span className="text-xs font-bold text-white truncate sticky left-2">{p.name}</span>
                      </div>
                   </div>
                 );
               })}
            </div>
         </div>
      </div>
    </div>
  );
};

const NewProjectModal = ({ onClose, onSave }) => {
  const [formData, setFormData] = useState({ name: "", client: "", type: "Freelance", status: "Running", budget: 0, startDate: new Date().toISOString().split('T')[0], deadline: new Date().toISOString().split('T')[0] });
  return (
    <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 animate-in fade-in">
      <div className="bg-zinc-900 border border-zinc-700 rounded-2xl w-full max-w-lg p-6 shadow-2xl">
        <h3 className="text-xl font-bold text-white mb-4">Create New Project</h3>
        <div className="space-y-4">
          <div><label className="text-xs text-zinc-400 block mb-1">Project Name</label><input autoFocus className="w-full bg-zinc-950 border border-zinc-700 rounded p-2 text-white" value={formData.name} onChange={e=>setFormData({...formData, name: e.target.value})} /></div>
          <div className="grid grid-cols-2 gap-4">
             <div><label className="text-xs text-zinc-400 block mb-1">Client</label><input className="w-full bg-zinc-950 border border-zinc-700 rounded p-2 text-white" value={formData.client} onChange={e=>setFormData({...formData, client: e.target.value})} /></div>
             <div><label className="text-xs text-zinc-400 block mb-1">Budget (VNĐ)</label><input type="number" className="w-full bg-zinc-950 border border-zinc-700 rounded p-2 text-white" value={formData.budget} onChange={e=>setFormData({...formData, budget: Number(e.target.value)})} /></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
             <div><label className="text-xs text-zinc-400 block mb-1">Status</label><select className="w-full bg-zinc-950 border border-zinc-700 rounded p-2 text-white" value={formData.status} onChange={e=>setFormData({...formData, status: e.target.value})}><option value="Bidding">Đấu Thầu</option><option value="Running">Triển Khai</option><option value="Done">Hoàn Thành</option></select></div>
             <div><label className="text-xs text-zinc-400 block mb-1">Type</label><select className="w-full bg-zinc-950 border border-zinc-700 rounded p-2 text-white" value={formData.type} onChange={e=>setFormData({...formData, type: e.target.value})}><option value="Freelance">Freelance</option><option value="Company">Company</option></select></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
             <div><label className="text-xs text-zinc-400 block mb-1">Start Date</label><input type="date" className="w-full bg-zinc-950 border border-zinc-700 rounded p-2 text-white" value={formData.startDate} onChange={e=>setFormData({...formData, startDate: e.target.value})} /></div>
             <div><label className="text-xs text-zinc-400 block mb-1">Deadline</label><input type="date" className="w-full bg-zinc-950 border border-zinc-700 rounded p-2 text-white" value={formData.deadline} onChange={e=>setFormData({...formData, deadline: e.target.value})} /></div>
          </div>
        </div>
        <div className="flex gap-3 mt-6 justify-end">
           <button onClick={onClose} className="px-4 py-2 text-zinc-400 hover:text-white">Cancel</button>
           <button onClick={() => onSave(formData)} disabled={!formData.name} className="px-4 py-2 bg-orange-500 text-white font-bold rounded hover:bg-orange-600 disabled:opacity-50">Create Project</button>
        </div>
      </div>
    </div>
  );
};

// --- MAIN APP ---
export default function SunnyManager() {
  const [activeTab, setActiveTab] = useState('projects');
  const {
    projects,
    loading: projectsLoading,
    createProject,
    updateProject: dbUpdateProject,
    deleteProject: dbDeleteProject,
    addProjectData,
    deleteProjectData,
    addExpense,
    deleteExpense,
    addOutput,
    updateOutput
  } = useProjects();

  const {
    assets,
    loading: assetsLoading,
    createAsset,
    deleteAsset: dbDeleteAsset
  } = useAssets();

  const [selectedProject, setSelectedProject] = useState(null);
  const [statusFilter, setStatusFilter] = useState('All');
  const [reviewingOutput, setReviewingOutput] = useState(null);
  const [showNewProjectModal, setShowNewProjectModal] = useState(false);
  const [showNewAssetModal, setShowNewAssetModal] = useState(false);
  const [selectedFinanceYear, setSelectedFinanceYear] = useState(new Date().getFullYear());

  // --- FINANCE LOGIC ---
  const financeStats = useMemo(() => {
    let income = 0, expense = 0, potential = 0;
    const monthlyData = Array(12).fill(0); 
    const clientStats = {};

    projects.forEach(p => {
      const projectYear = new Date(p.deadline).getFullYear();
      if (projectYear !== selectedFinanceYear) return;

      const exp = p.finance.expenses.reduce((a,b)=>a+b.cost,0);
      const budget = p.finance.budget || 0;
      
      if(p.status === 'Done' || p.status === 'Running') { 
        income += budget; 
        expense += exp; 
        
        // Chart Data
        const monthIdx = new Date(p.deadline).getMonth();
        monthlyData[monthIdx] += budget;

        // Client Data
        if(!clientStats[p.client]) clientStats[p.client] = { revenue: 0, count: 0 };
        clientStats[p.client].revenue += budget;
        clientStats[p.client].count += 1;

      } else {
        potential += budget;
      }
    });
    return { income, expense, profit: income - expense, potential, monthlyData, clientStats };
  }, [projects, selectedFinanceYear]);

  // --- ACTIONS ---
  const handleCreateProject = async (data) => {
     try {
       await createProject(data);
       setShowNewProjectModal(false);
     } catch (err) {
       alert('Error creating project: ' + err.message);
     }
  };

  const handleDeleteProject = async (e, id) => {
    e.stopPropagation();
    if(window.confirm("Xóa dự án này? Hành động này không thể hoàn tác!")) {
       try {
         await dbDeleteProject(id);
         if(selectedProject?.id === id) setSelectedProject(null);
       } catch (err) {
         alert('Error deleting project: ' + err.message);
       }
    }
  };

  // Project Detail Updates
  const updateProject = async (pid, updates) => {
     try {
       await dbUpdateProject(pid, updates);
       if(selectedProject?.id === pid) {
         const updated = projects.find(p => p.id === pid);
         if (updated) setSelectedProject(updated);
       }
     } catch (err) {
       alert('Error updating project: ' + err.message);
     }
  };

  const handleStatusChange = (newStatus) => updateProject(selectedProject.id, { status: newStatus });

  const handleAddOutput = async () => {
    if(!selectedProject) return;
    const version = prompt("Tên version (VD: v1, Final...):", "v1");
    if(!version) return;
    try {
      await addOutput(selectedProject.id, {
        version,
        date: new Date().toISOString().split('T')[0],
        status: "Feedback",
        link: ""
      });
    } catch (err) {
      alert('Error adding output: ' + err.message);
    }
  };

  const handleUpdateLink = async (projectId, outputId, newLink) => {
    try {
      await updateOutput(outputId, { link: newLink });
    } catch (err) {
      alert('Error updating link: ' + err.message);
    }
  };

  const handleEditBudget = async () => {
    const newBudget = prompt("Nhập Ngân sách Mới (VNĐ):", selectedProject.finance.budget);
    if(newBudget !== null) {
       const budgetNum = parseInt(newBudget) || 0;
       await updateProject(selectedProject.id, { budget: budgetNum });
    }
  };

  const handleAddExpense = async () => {
    const item = prompt("Nội dung chi phí:");
    if(!item) return;
    const cost = parseInt(prompt("Số tiền (VNĐ):", "0"));
    if(isNaN(cost)) return;
    try {
      await addExpense(selectedProject.id, { item, cost });
    } catch (err) {
      alert('Error adding expense: ' + err.message);
    }
  };

  const handleDeleteExpense = async (expId) => {
    if(!window.confirm("Xóa khoản chi này?")) return;
    try {
      await deleteExpense(expId);
    } catch (err) {
      alert('Error deleting expense: ' + err.message);
    }
  };

  const handleAddData = async () => {
    const name = prompt("Mô tả nội dung (VD: Brief, Source...):");
    if(!name) return;
    const link = prompt("Link tài liệu (Drive/Docs...):");
    if(!link) return;
    try {
      await addProjectData(selectedProject.id, { name, link });
    } catch (err) {
      alert('Error adding data: ' + err.message);
    }
  };

  const handleDeleteData = async (dataId) => {
    if(!window.confirm("Xóa data này?")) return;
    try {
      await deleteProjectData(dataId);
    } catch (err) {
      alert('Error deleting data: ' + err.message);
    }
  };

  const handleAddTeam = async () => {
    const name = prompt("Tên & Vai trò:");
    if(!name) return;
    await updateProject(selectedProject.id, { team: [...(selectedProject.team || []), name] });
  };

  // Assets
  const handleAddAsset = async (data) => {
    try {
      await createAsset(data);
      setShowNewAssetModal(false);
    } catch (err) {
      alert('Error adding asset: ' + err.message);
    }
  };

  const handleDeleteAsset = async (id) => {
    if(!window.confirm("Xóa tài nguyên này?")) return;
    try {
      await dbDeleteAsset(id);
    } catch (err) {
      alert('Error deleting asset: ' + err.message);
    }
  };

  const NavBtn = ({ id, icon:Icon, label }) => (
    <button onClick={()=>{setActiveTab(id); setSelectedProject(null)}} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab===id && !selectedProject ? 'bg-orange-500 text-white' : 'text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100'}`}>
      <Icon size={20}/><span className="hidden lg:block font-medium">{label}</span>
    </button>
  );

  const filteredProjects = statusFilter === 'All' ? projects : projects.filter(p => p.status === statusFilter);

  if (projectsLoading && projects.length === 0) {
    return (
      <div className="flex h-screen items-center justify-center bg-zinc-950 text-white">
        <div className="text-center">
          <Database className="animate-pulse mx-auto mb-4" size={48} />
          <p>Loading data from Supabase...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-zinc-950 font-sans text-zinc-200 overflow-hidden selection:bg-orange-500/30">
      {showNewProjectModal && <NewProjectModal onClose={()=>setShowNewProjectModal(false)} onSave={handleCreateProject} />}
      {showNewAssetModal && <NewAssetModal onClose={()=>setShowNewAssetModal(false)} onSave={handleAddAsset} />}
      {reviewingOutput && <ReviewPlayer videoUrl={reviewingOutput.link} versionTitle={reviewingOutput.version} initialComments={reviewingOutput.comments} onClose={()=>setReviewingOutput(null)} />}

      <div className="w-16 lg:w-64 border-r border-zinc-900 flex flex-col bg-zinc-950 shrink-0 z-20">
         <div className="p-5 flex items-center gap-3">
            <div className="w-9 h-9 bg-gradient-to-br from-orange-500 to-yellow-500 rounded-xl flex items-center justify-center shadow-lg shadow-orange-500/20"><Sun className="text-white" size={20} strokeWidth={3} /></div>
            <span className="font-bold text-xl text-white hidden lg:block tracking-tight">Sunny<span className="font-light text-zinc-400">Mgr</span></span>
         </div>
         <nav className="px-2 space-y-1 flex-1"><NavBtn id="projects" icon={LayoutDashboard} label="Projects"/><NavBtn id="timeline" icon={CalendarRange} label="Timeline"/><NavBtn id="finance" icon={Wallet} label="Finance"/><NavBtn id="assets" icon={Library} label="Assets"/></nav>

         <div className="p-4 hidden lg:block">
            <div className="flex items-center gap-2 text-xs text-emerald-500 bg-emerald-500/10 p-2 rounded border border-emerald-500/20">
               <Database size={12}/> <span>Supabase Connected</span>
            </div>
         </div>
      </div>

      <div className="flex-1 flex flex-col overflow-hidden relative">
         <div className="flex-1 overflow-hidden p-4 lg:p-6">
            <div className="max-w-7xl mx-auto h-full">
              {selectedProject ? (
                <div className="h-full flex flex-col animate-in slide-in-from-right-4">
                   {/* HEADER & STATUS SWITCHER */}
                   <div className="flex items-center gap-4 mb-6 border-b border-zinc-800 pb-4 justify-between">
                     <div className="flex items-center gap-4">
                        <button onClick={()=>setSelectedProject(null)} className="p-2 rounded hover:bg-zinc-800 text-zinc-400"><ChevronRight className="rotate-180"/></button>
                        <div>
                           <h2 className="text-2xl font-bold text-white flex items-center gap-3">{selectedProject.name}</h2>
                           <p className="text-sm text-zinc-400">{selectedProject.client}</p>
                        </div>
                     </div>
                     <div className="flex bg-zinc-900 p-1 rounded-lg border border-zinc-800 gap-1">
                        {['Bidding', 'Running', 'Done'].map(s => (
                           <button key={s} onClick={()=>handleStatusChange(s)} className={`px-3 py-1.5 text-xs font-bold rounded uppercase transition-all ${selectedProject.status===s ? (s==='Done'?'bg-emerald-600 text-white':s==='Running'?'bg-blue-600 text-white':'bg-purple-600 text-white') : 'text-zinc-500 hover:text-zinc-300'}`}>
                             {s === 'Bidding' ? 'Đấu Thầu' : s === 'Running' ? 'Triển Khai' : 'Hoàn Thành'}
                           </button>
                        ))}
                     </div>
                   </div>
                   
                   <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pb-10 overflow-y-auto">
                      <div className="space-y-6">
                         {/* DATA & FINANCE */}
                         <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
                            <div className="flex justify-between items-center mb-3"><h3 className="text-zinc-100 font-semibold">Data & Finance</h3><button onClick={handleAddExpense} className="text-[10px] bg-zinc-800 hover:bg-zinc-700 px-2 py-1 rounded text-zinc-300 border border-zinc-700">+ Chi Phí</button></div>
                            <div className="mb-4 space-y-2">
                               <div className="flex justify-between items-center text-xs text-zinc-500 uppercase font-bold"><span>Tài Liệu (Brief/Link)</span><button onClick={handleAddData} className="hover:text-white text-[10px] border border-zinc-700 px-1 rounded">+ Add</button></div>
                               {selectedProject.data.map(d=>(
                                 <div key={d.id} className="flex items-center justify-between p-2 bg-zinc-950 border border-zinc-800 rounded text-sm group">
                                    <div className="flex items-center gap-2 text-zinc-300 overflow-hidden"><FileText size={14} className="shrink-0"/><span className="truncate">{d.name}</span></div>
                                    <div className="flex gap-1">
                                       {d.link && <a href={d.link} target="_blank" rel="noreferrer" className="p-1 hover:bg-zinc-800 rounded text-blue-400"><ExternalLink size={12}/></a>}
                                       <button onClick={()=>handleDeleteData(d.id)} className="p-1 hover:bg-zinc-800 rounded text-zinc-600 hover:text-red-500"><Trash2 size={12}/></button>
                                    </div>
                                 </div>
                               ))}
                            </div>
                            
                            <div className="border-t border-zinc-800 pt-3 space-y-2">
                               <div className="flex justify-between items-center text-sm group">
                                  <span className="text-zinc-400">Budget (Thu)</span>
                                  <div className="flex items-center gap-2">
                                     <span className="text-emerald-400 font-bold">{formatCurrency(selectedProject.finance.budget)}</span>
                                     <button onClick={handleEditBudget} className="opacity-0 group-hover:opacity-100 p-1 text-zinc-500 hover:text-white"><Edit2 size={12}/></button>
                                  </div>
                               </div>
                               {selectedProject.finance.expenses.map(exp => (
                                 <div key={exp.id} className="flex justify-between items-center text-sm group">
                                    <span className="text-zinc-500 flex items-center gap-1"><div className="w-1 h-1 bg-red-500 rounded-full"/> {exp.item}</span>
                                    <div className="flex items-center gap-2">
                                       <span className="text-red-400">-{formatCurrency(exp.cost)}</span>
                                       <button onClick={()=>handleDeleteExpense(exp.id)} className="opacity-0 group-hover:opacity-100 text-zinc-600 hover:text-red-500"><Trash2 size={12}/></button>
                                    </div>
                                 </div>
                               ))}
                               <div className="border-t border-zinc-800 pt-2 flex justify-between font-bold text-white"><span>Lợi nhuận</span><span>{formatCurrency(selectedProject.finance.budget - selectedProject.finance.expenses.reduce((a,b)=>a+b.cost,0))}</span></div>
                            </div>
                         </div>

                         {/* TEAM MEMBER CARD */}
                         <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
                             <div className="flex justify-between items-center mb-3"><h3 className="text-zinc-100 font-semibold flex items-center gap-2"><Users size={16}/> Team</h3><button onClick={handleAddTeam} className="text-zinc-500 hover:text-white"><UserPlus size={16}/></button></div>
                             <div className="space-y-2">
                               {(selectedProject.team || []).length > 0 ? (selectedProject.team || []).map((mem, idx) => (
                                 <div key={idx} className="flex items-center gap-2 text-sm text-zinc-300 bg-zinc-950 p-2 rounded border border-zinc-800"><div className="w-6 h-6 bg-blue-900 rounded-full flex items-center justify-center text-xs font-bold text-blue-300">{mem.charAt(0)}</div>{mem}</div>
                               )) : <p className="text-zinc-600 text-sm italic">Chưa có nhân sự.</p>}
                             </div>
                         </div>
                      </div>

                      <div className="lg:col-span-2 bg-zinc-900 border border-zinc-800 rounded-xl p-5">
                         <div className="flex justify-between mb-4"><h3 className="text-zinc-100 font-semibold">Outputs & Review</h3><button onClick={handleAddOutput} className="text-xs bg-zinc-800 hover:bg-zinc-700 px-3 py-1 rounded text-zinc-300 transition-colors">+ Add Output</button></div>
                         {selectedProject.outputs.map(out => (
                            <div key={out.id} className="p-4 rounded bg-zinc-950 border border-zinc-800 mb-3">
                               <div className="flex items-center justify-between mb-3">
                                  <div className="flex items-center gap-4"><div className="w-10 h-10 bg-zinc-800 rounded flex items-center justify-center text-zinc-500"><Video size={20}/></div><div><p className="font-bold text-zinc-200 text-sm">{out.version}</p><p className="text-xs text-zinc-500">{out.date}</p></div></div>
                                  {out.link && <button onClick={()=>setReviewingOutput(out)} className="flex items-center gap-2 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded"><PlayCircle size={14}/> Review</button>}
                               </div>
                               <div className="flex items-center gap-2 bg-zinc-900 p-2 rounded border border-zinc-800/50">
                                  <LinkIcon size={14} className="text-zinc-500"/>
                                  <div className="flex-1 flex justify-between items-center group">
                                     <span className="text-xs text-zinc-400 truncate max-w-[300px]">{out.link || "Paste Link here..."}</span>
                                     <button onClick={()=>{const newL = prompt("Enter Link:", out.link); if(newL) handleUpdateLink(selectedProject.id, out.id, newL)}} className="opacity-0 group-hover:opacity-100 text-xs text-zinc-500 hover:text-white px-2"><Edit2 size={12}/></button>
                                  </div>
                               </div>
                            </div>
                         ))}
                         {selectedProject.outputs.length === 0 && <p className="text-zinc-600 text-sm text-center py-4">Chưa có output nào.</p>}
                      </div>
                   </div>
                </div>
              ) : (
                <>
                  {activeTab === 'projects' && (
                     <div className="animate-in fade-in h-full flex flex-col">
                        <div className="flex justify-between items-center mb-6">
                           <h2 className="text-2xl font-bold text-white">All Projects</h2>
                           <button onClick={()=>setShowNewProjectModal(true)} className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 shadow-lg shadow-orange-900/20"><Plus size={18}/> New Project</button>
                        </div>
                        <div className="flex gap-1 border-b border-zinc-800 pb-1 mb-6 overflow-x-auto">
                              {[{id: 'All', label: 'Tất Cả'}, {id: 'Bidding', label: 'Đấu Thầu'}, {id: 'Running', label: 'Triển Khai'}, {id: 'Done', label: 'Hoàn Thành'}].map(tab => (
                                <button key={tab.id} onClick={()=>setStatusFilter(tab.id)} className={`px-4 py-2 text-sm font-medium rounded-t-lg border-b-2 transition-colors whitespace-nowrap ${statusFilter === tab.id ? 'border-orange-500 text-white bg-zinc-900' : 'border-transparent text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900/50'}`}>{tab.label}</button>
                              ))}
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pb-10 overflow-y-auto">
                           {filteredProjects.map(p => (
                              <div key={p.id} onClick={() => setSelectedProject(p)} className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden hover:border-zinc-600 cursor-pointer group transition-all hover:shadow-2xl hover:shadow-black/50 relative">
                                 <button onClick={(e) => handleDeleteProject(e, p.id)} className="absolute top-2 right-2 z-20 p-2 bg-black/50 hover:bg-red-600 text-white rounded-full opacity-0 group-hover:opacity-100 transition-all" title="Delete Project"><Trash2 size={14} /></button>
                                 <div className="h-36 relative p-4 flex flex-col justify-between" style={{background: p.thumbnail}}>
                                    <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-all"/>
                                    <span className="bg-black/40 backdrop-blur text-white text-[10px] px-2 py-1 rounded font-bold uppercase self-start border border-white/10 relative z-10">{p.type}</span>
                                 </div>
                                 <div className="p-4">
                                    <div className="flex justify-between items-start mb-2"><h3 className="font-bold text-white leading-tight">{p.name}</h3></div>
                                    <p className="text-xs text-zinc-500 mb-4">{p.client}</p>
                                    <div className="flex items-center justify-between pt-3 border-t border-zinc-800">
                                       <span className={`text-[10px] px-2 py-0.5 rounded border uppercase font-bold ${p.status==='Bidding'?'text-purple-400 border-purple-500/20 bg-purple-500/10':p.status==='Running'?'text-blue-400 border-blue-500/20 bg-blue-500/10':'text-emerald-400 border-emerald-500/20 bg-emerald-500/10'}`}>{p.status}</span>
                                       <div className="text-[10px] text-zinc-500 font-mono flex items-center gap-1"><Clock size={10}/> {p.deadline}</div>
                                    </div>
                                 </div>
                              </div>
                           ))}
                        </div>
                     </div>
                  )}
                  
                  {activeTab === 'timeline' && <DetailedTimeline projects={projects} />}
                  
                  {activeTab === 'finance' && (
                     <div className="animate-in fade-in h-full overflow-y-auto pb-10">
                        <h2 className="text-2xl font-bold text-white mb-6">Finance Dashboard</h2>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                           <div className="bg-zinc-900 p-6 rounded-2xl border border-zinc-800"><p className="text-zinc-400 mb-2 flex items-center gap-2"><Wallet size={18}/> Total Revenue ({selectedFinanceYear})</p><p className="text-3xl font-bold text-emerald-400">{formatCurrency(financeStats.income)}</p><p className="text-xs text-zinc-500 mt-1">Includes Running & Done</p></div>
                           <div className="bg-zinc-900 p-6 rounded-2xl border border-zinc-800"><p className="text-zinc-400 mb-2 flex items-center gap-2"><DollarSign size={18}/> Expenses ({selectedFinanceYear})</p><p className="text-3xl font-bold text-red-400">{formatCurrency(financeStats.expense)}</p></div>
                           <div className="bg-zinc-900 p-6 rounded-2xl border border-zinc-800 relative overflow-hidden">
                              <div className="absolute right-0 top-0 w-32 h-32 bg-orange-500/10 rounded-full blur-3xl pointer-events-none"/>
                              <p className="text-zinc-400 mb-2">Net Profit ({selectedFinanceYear})</p><p className="text-3xl font-bold text-white">{formatCurrency(financeStats.profit)}</p>
                              <p className="text-xs text-zinc-500 mt-2">Tiềm năng: {formatCurrency(financeStats.potential)}</p>
                           </div>
                        </div>

                        {/* CLIENT REVENUE TABLE (NEW) */}
                        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden mb-8">
                           <div className="p-6 border-b border-zinc-800"><h3 className="text-lg font-bold text-white flex items-center gap-2"><Users size={20} className="text-purple-500"/> Doanh Thu Theo Khách Hàng</h3></div>
                           <div className="overflow-x-auto">
                              <table className="w-full text-left text-sm text-zinc-400">
                                 <thead className="bg-zinc-950 text-zinc-500 uppercase font-bold text-xs"><tr><th className="px-6 py-4">Khách Hàng</th><th className="px-6 py-4">Số Dự Án</th><th className="px-6 py-4">Tổng Doanh Thu</th></tr></thead>
                                 <tbody className="divide-y divide-zinc-800">
                                    {Object.entries(financeStats.clientStats).map(([client, stats]) => (
                                       <tr key={client} className="hover:bg-zinc-800/50 transition-colors">
                                          <td className="px-6 py-4 font-medium text-white">{client}</td>
                                          <td className="px-6 py-4">{stats.count}</td>
                                          <td className="px-6 py-4 text-emerald-400 font-bold">{formatCurrency(stats.revenue)}</td>
                                       </tr>
                                    ))}
                                 </tbody>
                              </table>
                              {Object.keys(financeStats.clientStats).length === 0 && <div className="p-6 text-center text-zinc-600">Chưa có dữ liệu.</div>}
                           </div>
                        </div>

                        {/* CHART SECTION (FIXED) */}
                        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 mb-8">
                           <div className="flex justify-between items-center mb-6">
                             <h3 className="text-lg font-bold text-white flex items-center gap-2"><BarChart3 size={20} className="text-blue-500"/> Biểu Đồ Doanh Thu {selectedFinanceYear}</h3>
                             <div className="flex items-center bg-zinc-950 border border-zinc-800 rounded-lg p-1 gap-2">
                                <button onClick={()=>setSelectedFinanceYear(prev=>prev-1)} className="p-1 hover:text-white text-zinc-400"><ChevronLeft size={16}/></button>
                                <span className="text-sm font-bold text-white w-12 text-center">{selectedFinanceYear}</span>
                                <button onClick={()=>setSelectedFinanceYear(prev=>prev+1)} className="p-1 hover:text-white text-zinc-400"><ChevronRight size={16}/></button>
                             </div>
                           </div>
                           <div className="flex items-end justify-between h-40 gap-2">
                             {financeStats.monthlyData.map((val, i) => {
                               const maxVal = Math.max(...financeStats.monthlyData, 1); // Avoid div by zero
                               const heightPct = (val / maxVal) * 100;
                               return (
                                 <div key={i} className="flex-1 flex flex-col items-center gap-2 group relative h-full justify-end">
                                   <div className="w-full bg-zinc-800 rounded-t relative flex items-end overflow-hidden h-full">
                                      <div className="w-full bg-blue-600 group-hover:bg-blue-500 transition-all" style={{ height: `${heightPct}%` }}></div>
                                   </div>
                                   <span className="text-[10px] text-zinc-500">T{i+1}</span>
                                 </div>
                               )
                             })}
                           </div>
                        </div>
                     </div>
                  )}
                  {activeTab === 'assets' && (
                     <div className="animate-in fade-in h-full flex flex-col">
                        <div className="flex justify-between items-center mb-6">
                           <h2 className="text-2xl font-bold text-white">Assets Library</h2>
                           <button onClick={()=>setShowNewAssetModal(true)} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2"><Plus size={18}/> Add Asset</button>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pb-10 overflow-y-auto">
                           {assets.map(a => (
                              <div key={a.id} className="bg-zinc-900 p-4 rounded-xl border border-zinc-800 hover:border-zinc-600 group relative transition-all hover:-translate-y-1">
                                 <div className="absolute top-2 left-2 z-10"><button onClick={(e)=>{e.stopPropagation(); handleDeleteAsset(a.id)}} className="p-1.5 bg-black/40 text-zinc-500 hover:text-red-400 rounded opacity-0 group-hover:opacity-100 transition-opacity"><Trash2 size={14}/></button></div>
                                 <div className="flex justify-end items-start mb-2">
                                    {a.link && <a href={a.link} target="_blank" rel="noreferrer" className="p-1.5 bg-zinc-800 rounded text-zinc-400 hover:text-white hover:bg-blue-600 transition-colors"><ExternalLink size={16}/></a>}
                                 </div>
                                 <div className="mt-2">
                                    <h4 className="font-bold text-zinc-200 mb-1 truncate">{a.title}</h4>
                                    <span className="text-xs bg-zinc-800 px-2 py-0.5 rounded text-zinc-400 inline-block mb-2">{a.category}</span>
                                    <div className="flex flex-wrap gap-1">{a.tags.map(t=><span key={t} className="text-[10px] border border-zinc-700 px-1 rounded text-zinc-500">{t}</span>)}</div>
                                 </div>
                              </div>
                           ))}
                        </div>
                     </div>
                  )}
                </>
              )}
            </div>
         </div>
      </div>
    </div>
  );
}