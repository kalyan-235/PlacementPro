import React,{useEffect,useMemo,useState}from'react';import{Routes,Route,Navigate,useNavigate,useLocation}from'react-router-dom';import{LayoutDashboard,Users,Building2,BriefcaseBusiness,ClipboardList,CalendarDays,Trophy,ChartNoAxesCombined,LogOut,GraduationCap,Search,Plus,RefreshCw,UserRound,Menu,X,ShieldCheck,Eye,EyeOff,Pencil,Trash2}from'lucide-react';import{ResponsiveContainer,BarChart,Bar,XAxis,YAxis,Tooltip,CartesianGrid,PieChart,Pie,Cell}from'recharts';import api from'./services/api';
import SkillPicker from './components/common/SkillPicker';
import RoundPicker from './components/common/RoundPicker';
const navs={admin:[['Overview','/dashboard',LayoutDashboard],['Users','/users',Users],['Students','/students',GraduationCap],['Branches','/branches',GraduationCap],['Companies','/companies',Building2],['Recruitment Drives','/drives',BriefcaseBusiness],['Applications','/applications',ClipboardList],['Interviews','/interviews',CalendarDays],['Results','/results',Trophy],['Reports','/reports',ChartNoAxesCombined]],officer:[['Overview','/dashboard',LayoutDashboard],['Students','/students',GraduationCap],['Companies','/companies',Building2],['Recruitment Drives','/drives',BriefcaseBusiness],['Applications','/applications',ClipboardList],['Interviews','/interviews',CalendarDays],['Results','/results',Trophy],['Reports','/reports',ChartNoAxesCombined]],recruiter:[['Overview','/dashboard',LayoutDashboard],['Company','/companies',Building2],['My Drives','/drives',BriefcaseBusiness],['Applicants','/applications',ClipboardList],['Interviews','/interviews',CalendarDays],['Results','/results',Trophy]],student:[['Overview','/dashboard',LayoutDashboard],['My Profile','/profile',UserRound],['Browse Drives','/drives',BriefcaseBusiness],['My Applications','/applications',ClipboardList],['Interviews','/interviews',CalendarDays],['My Results','/results',Trophy]]};
const titleMap={'/dashboard':'Overview','/users':'User Management','/students':'Student Management','/branches':'Branch Options','/companies':'Company Directory','/drives':'Recruitment Drives','/applications':'Applications','/interviews':'Interview Schedule','/results':'Placement Results','/reports':'Placement Analytics','/profile':'My Profile'};
function App() {
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('pp_user') || 'null'));
  const [menu, setMenu] = useState(false);
  const nav = useNavigate();
  const loc = useLocation();

  const logout = () => {
    localStorage.clear();
    setUser(null);
    nav('/login');
  };
  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('pp_token', data.token);
    localStorage.setItem('pp_user', JSON.stringify(data.user));
    setUser(data.user);
    nav('/dashboard');
  };

  useEffect(() => {
    if (!user && loc.pathname !== '/login' && loc.pathname !== '/register') nav('/login');
  }, [user]);

  if (!user) {
    return <Routes><Route path="/register" element={<Auth register/>}/><Route path="*" element={<Auth onLogin={login}/>}/></Routes>;
  }

  const items = navs[user.role] || navs.student;
  return (
    <div className="shell">
      <aside className={`sidebar ${menu ? 'show' : ''}`}>
        <div className="brand">
          <span className="brand-mark"><GraduationCap size={21}/></span>
          <span>Placement<span className="brand-accent">Pro</span></span>
          <button className="mobile-close" aria-label="Close navigation menu" onClick={() => setMenu(false)}><X/></button>
        </div>
        <div className="org-chip">
          <div className="org-avatar">{user.name?.[0]}</div>
          <div><b>{user.name}</b><small>{user.role === 'officer' ? 'Placement Officer' : user.role[0].toUpperCase() + user.role.slice(1)}</small></div>
          <ShieldCheck size={16}/>
        </div>
        <div className="sidebar-scroll">
          <div className="nav-label">WORKSPACE</div>
          <nav>
            {items.map(([label, path, Icon]) => (
              <button key={path} className={`nav-item ${loc.pathname === path ? 'active' : ''}`} onClick={() => { nav(path); setMenu(false); }}>
                <Icon size={18}/><span>{label}</span>
              </button>
            ))}
          </nav>
        </div>
        <div className="sidebar-bottom">
          <button className="nav-item logout" onClick={logout}><LogOut size={18}/><span>Sign out</span></button>
        </div>
      </aside>
      <main className="main">
        <header className="topbar">
          <button className="hamb" aria-label="Open navigation menu" onClick={() => setMenu(true)}><Menu/></button>
          <div className="crumb">PLACEMENTPRO <span>/</span> {titleMap[loc.pathname] || 'Workspace'}</div>
          <div className="top-right"><span className="live-dot"/> <span className="top-role">{user.role} workspace</span><div className="top-avatar">{user.name?.[0]}</div></div>
        </header>
        <div className="content">
          <div className="page-heading">
            <div><div className="eyebrow">CAMPUS RECRUITMENT PLATFORM</div><h1>{titleMap[loc.pathname] || 'Workspace'}</h1><p>Manage campus hiring activities from one connected workspace.</p></div>
            <div className="date-pill">Academic year · 2025–26</div>
          </div>
          <Routes>
            <Route path="/dashboard" element={<Dashboard user={user}/>}/>
            <Route path="/users" element={<UsersPage/>}/>
            <Route path="/students" element={<StudentsPage user={user}/>}/>
            <Route path="/branches" element={user.role==='admin'?<BranchesPage/>:<Navigate to="/dashboard" replace/>}/>
            <Route path="/companies" element={<CompaniesPage user={user}/>}/>
            <Route path="/drives" element={<DrivesPage user={user}/>}/>
            <Route path="/applications" element={<ApplicationsPage user={user}/>}/>
            <Route path="/interviews" element={<InterviewsPage user={user}/>}/>
            <Route path="/results" element={<ResultsPage user={user}/>}/>
            <Route path="/reports" element={<Reports/>}/>
            <Route path="/profile" element={<Profile/>}/>
            <Route path="*" element={<Navigate to="/dashboard"/>}/>
          </Routes>
        </div>
      </main>
    </div>
  );
}
function Auth({onLogin,register=false}){const[email,E]=useState(''),[password,P]=useState(''),[name,N]=useState(''),[err,S]=useState(''),[showPassword,V]=useState(false);const nav=useNavigate();async function submit(e){e.preventDefault();try{if(register){await api.post('/auth/register',{name,email,password});S('Account created. Please sign in.');}else await onLogin(email,password)}catch(x){S(x.response?.data?.message||'Unable to connect to API')}}return <div className="auth-page"><div className="auth-art"><div className="auth-logo"><GraduationCap/> Placement<span>Pro</span></div><div className="auth-message"><div className="eyebrow">THE CAMPUS HIRING HUB</div><h1>Talent meets<br/><em>opportunity.</em></h1><p>A connected workspace for students, placement teams and recruiters.</p><div className="auth-pyramid"><div className="py py1">PLACED TALENT</div><div className="py py2">INTERVIEWS & SHORTLISTS</div><div className="py py3">APPLICATIONS & ELIGIBILITY</div><div className="py py4">STUDENT COMMUNITY</div></div></div><small className="auth-foot">PLACEMENT MANAGEMENT · RECRUITMENT · RESULTS</small></div><div className="auth-form-wrap"><form className="auth-card" onSubmit={submit}><div className="eyebrow">WELCOME TO PLACEMENTPRO</div><h2>{register?'Create student account':'Sign in to your workspace'}</h2><p>{register?'Register to explore campus opportunities.':'Use your assigned account to continue.'}</p>{register&&<label>Full name<input value={name} onChange={e=>N(e.target.value)} required/></label>}<label>Email address<input type="email" value={email} onChange={e=>E(e.target.value)} required/></label><label>Password<div className="password-field"><input type={showPassword?'text':'password'} value={password} onChange={e=>P(e.target.value)} required/><button type="button" onClick={()=>V(v=>!v)} aria-label={showPassword?'Hide password':'Show password'}>{showPassword?<EyeOff size={18}/>:<Eye size={18}/>}</button></div></label>{err&&<div className="error">{err}</div>}<button className="primary full">{register?'Create account':'Sign in'} →</button><div className="auth-switch">{register?'Already registered?':'New student?'} <button type="button" onClick={()=>nav(register?'/login':'/register')}>{register?'Sign in':'Create account'}</button></div></form></div></div>}
function useLoad(url){const[data,setData]=useState(null),[error,setError]=useState(''),[busy,B]=useState(false),[tick,T]=useState(0);const refresh=()=>T(t=>t+1);useEffect(()=>{let live=true;if(!url){setData(null);setError('');B(false);return()=>{live=false}}B(true);api.get(url).then(r=>live&&setData(r.data)).catch(e=>live&&setError(e.response?.data?.message||'Could not load data')).finally(()=>live&&B(false));return()=>{live=false}},[url,tick]);return{data,error,busy,refresh}}
function Stat({label,value,sub,icon:Icon,tone='blue'}){return <div className={`stat-card ${tone}`}><div className="stat-top"><span>{label}</span><span className="stat-icon"><Icon size={18}/></span></div><strong>{value??'—'}</strong><small>{sub}</small></div>}
function Dashboard({user}){const{data,error,refresh}=useLoad('/dashboard');const role=user.role;const student=role==='student';const rec=role==='recruiter';const items=data?.recentDrives||[];return <><div className="welcome-row"><div><h2>Good day, {user.name?.split(' ')[0]} 👋</h2><p>{student?'Explore opportunities and keep your applications moving.':rec?'Here is the latest activity across your company drives.':'Here is your placement activity at a glance.'}</p></div><button className="ghost" onClick={refresh}><RefreshCw size={15}/> Refresh</button></div>{error&&<div className="error">{error}</div>}{student?<StudentDash data={data}/>:<><div className="stats-grid"><Stat label={rec?'My drives':'Total students'} value={rec?data?.drives:data?.students} sub={rec?'Recruitment drives':'Student profiles'} icon={Users}/><Stat label={rec?'Applications received':'Companies'} value={rec?data?.applications:data?.companies} sub="Across active recruitment" icon={Building2} tone="purple"/><Stat label="Recruitment drives" value={rec?data?.drives:data?.drives} sub="Published opportunities" icon={BriefcaseBusiness} tone="orange"/><Stat label="Selected candidates" value={data?.selected} sub="Recorded selections" icon={Trophy} tone="green"/></div><div className="dashboard-grid"><section className="panel chart-panel"><div className="panel-head"><div><h3>Recruitment funnel</h3><p>Candidate journey across hiring stages</p></div><span className="mini-tag">OVERVIEW</span></div><Funnel/></section><section className="panel"><div className="panel-head"><div><h3>Placement snapshot</h3><p>Current platform distribution</p></div></div><div className="chart-wrap"><ResponsiveContainer width="100%" height={220}><PieChart><Pie data={[{name:'Selected',value:data?.selected||0},{name:'Other applications',value:Math.max((data?.applications||0)-(data?.selected||0),0)}]} dataKey="value" innerRadius={62} outerRadius={85} paddingAngle={4}><Cell fill="#17a88a"/><Cell fill="#e5e9f2"/></Pie><Tooltip/></PieChart></ResponsiveContainer><div className="donut-center"><b>{data?.applications?Math.round((data.selected/data.applications)*100):0}%</b><small>Selected</small></div></div><div className="legend"><span><i className="dot green"/>Selected</span><span><i className="dot gray"/>In process / other</span></div></section></div><section className="panel table-panel"><div className="panel-head"><div><h3>Recent recruitment drives</h3><p>Latest opportunities on the platform</p></div><button className="text-btn" onClick={()=>location.href='/drives'}>View all →</button></div><DriveTable rows={items}/></section></>}</>}
function Funnel(){const{data,error}=useLoad('/analytics');const totals=data?.totals||{};const stages=Object.fromEntries((data?.pipeline||[]).map(item=>[item._id,item.count]));const applications=totals.applications||0;const values=[['Selected',stages.selected||totals.selected||0],['Interviews',stages.interview||totals.interviews||0],['Shortlisted',stages.shortlisted||0],['Applications',applications]];return <div className="funnel">{error&&<p className="error">{error}</p>}<div className="pyramid funnel-pyramid">{values.map(([label,count],index)=><div className={`pyr-layer l${index+1}`} key={label}><span>{label}</span><strong>{count}</strong></div>)}</div></div>}
function StudentDash({data}){return <><div className="stats-grid"><Stat label="Open opportunities" value={data?.openDrives??0} sub="Drives accepting applications" icon={BriefcaseBusiness}/><Stat label="My applications" value={data?.applications?.length??0} sub="Submitted applications" icon={ClipboardList} tone="purple"/><Stat label="Placed status" value={data?.profile?.placementStatus||'Not Placed'} sub="Current placement outcome" icon={Trophy} tone="green"/><Stat label="CGPA" value={data?.profile?.cgpa??'Add profile'} sub="Academic profile" icon={GraduationCap} tone="orange"/></div><div className="panel table-panel"><div className="panel-head"><div><h3>My recent applications</h3><p>Track your current application status</p></div></div><ApplicationTable rows={data?.applications||[]}/></div></>}
function Table({columns,rows,empty='No records found'}){return <div className="table-scroll"><table><thead><tr>{columns.map(c=><th key={c[0]}>{c[0]}</th>)}</tr></thead><tbody>{rows?.length?rows.map((row,i)=><tr key={row._id||i}>{columns.map(([label,fn],j)=><td key={label}>{fn(row)}</td>)}</tr>):<tr><td colSpan={columns.length} className="empty">{empty}</td></tr>}</tbody></table></div>}
function status(s){const value=String(s||'pending');const label=value==='rejected'?'Not selected':value.replaceAll('_',' ');return <span className={`status ${value.toLowerCase().replaceAll(' ','_')}`}>{label}</span>}
function DriveTable({rows=[]}){return <Table rows={rows} columns={[["Role",r=><b>{r.title}</b>],["Company",r=>r.company?.name||'—'],["Package",r=>r.packageLPA?`${r.packageLPA} LPA`:'—'],["Deadline",r=>r.deadline?new Date(r.deadline).toLocaleDateString():'—'],["Status",r=>status(r.status)]]}/>}
function ApplicationTable({rows=[]}){return <Table rows={rows} columns={[["Candidate",r=>r.student?.user?.name||'You'],["Company / Role",r=>r.drive?.title||'—'],["Applied",r=>new Date(r.createdAt).toLocaleDateString()],["Status",r=>status(r.status)]]}/>}
function DataPage({title,desc,endpoint,columns,formFields=[],canAdd=false,canEdit=false,canDelete=false,transform}) {
  const {data,error,busy,refresh}=useLoad(endpoint);
  const hasCompanyField=formFields.some(([, ,type])=>type==='company');
  const hasBranchField=formFields.some(([, ,type])=>type==='branch');
  const {data:companiesData,error:companiesError,busy:companiesBusy}=useLoad(hasCompanyField?'/companies':null);
  const {data:branchesData,error:branchesError,busy:branchesBusy}=useLoad(hasBranchField&&(canAdd||canEdit)?'/branches':null);
  const [open,O]=useState(false),[form,F]=useState({}),[editingId,E]=useState(null),[msg,M]=useState('');
  function startAdd(){E(null);F({});O(!open)}
  function startEdit(row){E(row._id||row.id);F(Object.fromEntries(formFields.map(([key])=>[key,row[key]??row.user?.[key]??''])));O(true)}
  async function save(e){e.preventDefault();try{const payload=transform?transform(form):form;if(editingId)await api.patch(`${endpoint}/${editingId}`,payload);else await api.post(endpoint,payload);F({});E(null);O(false);M(editingId?'Updated successfully':'Saved successfully');refresh()}catch(x){M(x.response?.data?.message||'Save failed')}}
  async function remove(row){if(!window.confirm(`Delete ${row.name||row.title||'this record'}?`))return;try{await api.delete(`${endpoint}/${row._id||row.id}`);M('Deleted successfully');refresh()}catch(x){M(x.response?.data?.message||'Delete failed')}}
  const actionColumn=["Actions",row=><div className="row-actions"><button type="button" className="icon-btn" title="Edit" onClick={()=>startEdit(row)}><Pencil size={14}/></button>{canDelete&&<button type="button" className="icon-btn danger" title="Delete" onClick={()=>remove(row)}><Trash2 size={14}/></button>}</div>];
  const tableColumns=canEdit||canDelete?[...columns,actionColumn]:columns;
  function renderField([key,label,type='text',placeholder='']) {
    const required=(!editingId&&['name','title','email','password'].includes(key))||(key==='company'&&String(form.role||'').toLowerCase()==='recruiter');
    const value=form[key]??'';
    if(type==='company')return <label key={key}>{label}<select value={value} onChange={event=>F({...form,[key]:event.target.value})} required={required}><option value="">{companiesBusy?'Loading companies...':'Select company'}</option>{(companiesData?.items||[]).map(company=><option key={company._id} value={company._id}>{company.name}</option>)}</select></label>;
    if(type==='branch') {
      const branches=branchesData?.items||[];
      const keepCurrent=value&&!branches.some(branch=>branch.name===value);
      return <label key={key}>{label}<select value={value} onChange={event=>F({...form,[key]:event.target.value})} required={required}><option value="">{branchesBusy?'Loading branches...':'Select branch'}</option>{keepCurrent&&<option value={value}>{value} (current)</option>}{branches.map(branch=><option key={branch._id} value={branch.name}>{branch.name}</option>)}</select></label>;
    }
    return <label key={key}>{label}<input type={type} placeholder={placeholder} value={value} onChange={event=>F({...form,[key]:type==='number'?Number(event.target.value):event.target.value})} required={required}/></label>;
  }
  return <section className="panel table-panel">
    <div className="panel-head"><div><h3>{title}</h3><p>{desc}</p></div><div className="actions"><button className="ghost" onClick={refresh}><RefreshCw size={15}/> Refresh</button>{canAdd&&<button className="primary" onClick={startAdd}><Plus size={16}/> Add new</button>}</div></div>
    {open&&<form className="inline-form" onSubmit={save}>{formFields.map(renderField)}<button className="primary">{editingId?'Save changes':'Save record'}</button><button type="button" className="ghost" onClick={()=>{O(false);E(null);F({})}}>Cancel</button></form>}
    {open&&companiesError&&hasCompanyField&&<p className="error">{companiesError}</p>}
    {open&&branchesError&&hasBranchField&&(canAdd||canEdit)&&<p className="error">{branchesError}</p>}
    {msg&&<p className="success-msg">{msg}</p>}{error&&<p className="error">{error}</p>}
    {busy?<p className="loading">Loading records…</p>:<Table rows={data?.items||[]} columns={tableColumns}/>}
  </section>
}
function UsersPage(){return <DataPage title="Platform users" desc="Staff accounts and role assignments." endpoint="/users" canAdd canEdit canDelete formFields={ [['name','Full name'],['email','Email','email'],['password','Password (8+ chars; leave blank to keep current)','password'],['role','Role (admin/officer/recruiter)'],['company','Company (required for recruiters)','company'],['status','Status (active/inactive)']] } transform={f=>({...f,role:String(f.role||'').toLowerCase(),password:f.password||undefined,company:String(f.role||'').toLowerCase()==='recruiter'?f.company||null:null})} columns={[["Name",r=><b>{r.name}</b>],["Email",r=>r.email],["Role",r=>status(r.role)],["Status",r=>status(r.status)]]}/>}
function StudentsPage({user}){const can=['admin','officer'].includes(user.role);return <DataPage title="Student directory" desc="Academic records used for drive eligibility checks." endpoint="/students" canAdd={can} canEdit={can} canDelete={can} formFields={ [['name','Student name'],['email','Email','email'],['password','Password (new accounts)','password'],['rollNo','Roll number'],['branch','Branch','branch'],['department','Department'],['cgpa','CGPA','number'],['graduationYear','Graduation year','number'],['activeBacklogs','Active backlogs','number'],['placementStatus','Placement status']] } columns={[["Student",r=><b>{r.user?.name||'—'}</b>],["Roll no.",r=>r.rollNo||'—'],["Branch",r=>r.branch||'—'],["CGPA",r=>r.cgpa??'—'],["Backlogs",r=>r.activeBacklogs??0],["Placement",r=>status(r.placementStatus)]]}/>}
function CompaniesPage({user}){const can=['admin','officer'].includes(user.role);return <DataPage title="Company directory" desc="Organizations participating in campus recruitment." endpoint="/companies" canAdd={can} canEdit={can} canDelete={can} formFields={ [['name','Company name'],['industry','Industry'],['website','Website'],['location','Location'],['contactEmail','Contact email','email'],['verified','Verified (true/false)']] } transform={f=>({...f,verified:String(f.verified).toLowerCase()==='true'})} columns={[["Company",r=><b>{r.name}</b>],["Industry",r=>r.industry||'—'],["Location",r=>r.location||'—'],["Contact",r=>r.contactEmail||'—'],["Verified",r=>status(r.verified?'Verified':'Pending')]]}/>}
function BranchesPage() {
  const {data,error,busy,refresh}=useLoad('/branches');
  const [name,setName]=useState('');
  const [message,setMessage]=useState('');

  async function addBranch(event) {
    event.preventDefault();
    try {
      await api.post('/branches',{name});
      setName('');
      setMessage('Branch added');
      refresh();
    } catch(error) {
      setMessage(error.response?.data?.message||'Could not add branch');
    }
  }

  async function removeBranch(branch) {
    if(!window.confirm(`Remove branch "${branch.name}"?`)) return;
    try {
      await api.delete(`/branches/${branch._id}`);
      setMessage('Branch removed');
      refresh();
    } catch(error) {
      setMessage(error.response?.data?.message||'Could not remove branch');
    }
  }

  return <section className="panel table-panel">
    <div className="panel-head"><div><h3>Branch options</h3><p>Manage the branch names available in student and drive forms.</p></div></div>
    <form className="inline-form" onSubmit={addBranch}>
      <label>Branch name<input required value={name} onChange={event=>setName(event.target.value)} placeholder="e.g. Computer Science"/></label>
      <button className="primary"><Plus size={15}/> Add branch</button>
    </form>
    <p className="branch-management-hint">Branches assigned to a student or drive cannot be removed.</p>
    {message&&<p className="success-msg">{message}</p>}
    {error&&<p className="error">{error}</p>}
    {busy?<p className="loading">Loading branches…</p>:<Table rows={data?.items||[]} columns={[
      ['Branch',row=><b>{row.name}</b>],
      ['Actions',row=><button className="icon-btn danger" onClick={()=>removeBranch(row)}>Remove</button>],
    ]}/>}
  </section>;
}
function getDriveEligibilityMessage(student,drive) {
  if(!student) return 'Complete your profile before applying.';
  const branches=drive.branches||[];
  const includesAllBranches=branches.some(branch=>String(branch).trim().toLowerCase()==='all branches');
  if(!includesAllBranches&&branches.length&&!branches.includes(student.branch)) return `Open to ${branches.join(', ')} only.`;
  if((student.cgpa||0)<(drive.minCGPA||0)) return `Minimum CGPA ${drive.minCGPA} required.`;
  if((student.activeBacklogs||0)>(drive.maxBacklogs??0)) return `Maximum ${drive.maxBacklogs} active backlogs allowed.`;
  if(drive.graduationYear&&Number(drive.graduationYear)!==Number(student.graduationYear)) return `Graduation year ${drive.graduationYear} required.`;
  const skills=new Set((student.skills||[]).map(skill=>String(skill||'').trim().toLowerCase()).filter(Boolean));
  const missingSkills=(drive.skills||[]).filter(skill=>String(skill||'').trim()).filter(skill=>!skills.has(String(skill).trim().toLowerCase()));
  if(missingSkills.length) return `Missing required skills: ${missingSkills.join(', ')}.`;
  return '';
}
function DrivesPage({user}) {
  const {data,error,refresh}=useLoad('/drives');
  const {data:companyData,error:companyError}=useLoad(['admin','officer'].includes(user.role)?'/companies':null);
  const {data:branchData,error:branchError}=useLoad(['admin','officer','recruiter'].includes(user.role)?'/branches':null);
  const {data:applicationData,refresh:refreshApplications}=useLoad(user.role==='student'?'/applications':null);
  const {data:studentData}=useLoad(user.role==='student'?'/dashboard':null);
  const [form,F]=useState({});
  const [open,O]=useState(false);
  const [editingId,E]=useState(null);
  const [msg,M]=useState('');
  const [branchMenu,B]=useState(false);
  const can=['admin','officer','recruiter'].includes(user.role);
  const branchOptions=(branchData?.items||[]).map(branch=>branch.name);
  const appliedDriveIds=new Set((applicationData?.items||[]).map(application=>String(application.drive?._id||application.drive)));

  function toggleBranch(branch) {
    const selected=Array.isArray(form.branches)?form.branches:[];
    F({...form,branches:selected.includes(branch)?selected.filter(item=>item!==branch):[...selected,branch]});
  }

  function startCreate() {
    E(null);
    F({branches:[],skills:[],minCGPA:7,maxBacklogs:0,graduationYear:2026,status:'open'});
    B(false);
    O(!open);
  }

  function startEdit(drive) {
    E(drive._id);
    F({
      company:drive.company?._id||drive.company||'',
      title:drive.title||'',
      branches:Array.isArray(drive.branches)?drive.branches:[],
      skills:Array.isArray(drive.skills)?drive.skills:[],
      minCGPA:drive.minCGPA??0,
      maxBacklogs:drive.maxBacklogs??0,
      graduationYear:drive.graduationYear||2026,
      packageLPA:drive.packageLPA||'',
      location:drive.location||'',
      deadline:drive.deadline?new Date(drive.deadline).toISOString().slice(0,10):'',
      description:drive.description||'',
      status:drive.status||'open',
    });
    B(false);
    O(true);
  }

  async function save(event) {
    event.preventDefault();
    try {
      const payload={
        ...form,
        branches:Array.isArray(form.branches)?form.branches:[],
        skills:Array.isArray(form.skills)?form.skills:[],
        company:form.company||undefined,
      };
      if(editingId) await api.patch(`/drives/${editingId}`,payload);
      else await api.post('/drives',payload);
      M(editingId?'Drive updated':'Drive created');
      E(null);
      O(false);
      refresh();
    } catch(error) {
      M(error.response?.data?.message||'Could not save drive');
    }
  }

  async function remove(id,title) {
    if(!window.confirm(`Delete drive "${title}"?`)) return;
    try {
      await api.delete(`/drives/${id}`);
      M('Drive deleted');
      refresh();
    } catch(error) {
      M(error.response?.data?.message||'Could not delete drive');
    }
  }

  async function apply(id) {
    try {
      await api.post('/applications',{drive:id});
      M('Application submitted successfully');
      refresh();
      refreshApplications();
    } catch(error) {
      M(error.response?.data?.message||'Application failed');
    }
  }

  return <section className="panel table-panel">
    <div className="panel-head">
      <div><h3>Recruitment opportunities</h3><p>{user.role==='student'?'Open drives matching your campus profile.':'Create and monitor recruitment drives.'}</p></div>
      <div className="actions">
        <button className="ghost" onClick={refresh}><RefreshCw size={15}/> Refresh</button>
        {can&&<button className="primary" onClick={startCreate}><Plus size={16}/> Create drive</button>}
      </div>
    </div>
    {open&&<form className="inline-form drive-form" onSubmit={save}>
      {user.role!=='recruiter'&&<label>Company<select value={form.company||''} onChange={event=>F({...form,company:event.target.value})} required><option value="">Select company</option>{(companyData?.items||[]).map(company=><option key={company._id} value={company._id}>{company.name}</option>)}</select></label>}
      <label>Job title<input required value={form.title||''} onChange={event=>F({...form,title:event.target.value})}/></label>
      <label className="branch-field">Eligible branches<div className="branch-select"><button type="button" className="branch-select-button" onClick={()=>B(value=>!value)}><span>{form.branches?.length?form.branches.join(', '):'Select departments'}</span><span>▾</span></button>{branchMenu&&<div className="branch-options">{branchOptions.map(branch=><label key={branch} className="branch-option"><input type="checkbox" checked={(form.branches||[]).includes(branch)} onChange={()=>toggleBranch(branch)}/><span>{branch}</span></label>)}</div>}</div></label>
      <div className="drive-skill-field"><span>Required skills</span><SkillPicker value={form.skills||[]} hint="Applicants must have all selected skills. Leave empty for no skill filter." onChange={skills=>F({...form,skills})}/></div>
      <label>Minimum CGPA<input type="number" step="0.1" value={form.minCGPA??7} onChange={event=>F({...form,minCGPA:Number(event.target.value)})}/></label>
      <label>Maximum backlogs<input type="number" value={form.maxBacklogs??0} onChange={event=>F({...form,maxBacklogs:Number(event.target.value)})}/></label>
      <label>Graduation year<input type="number" value={form.graduationYear||2026} onChange={event=>F({...form,graduationYear:Number(event.target.value)})}/></label>
      <label>Package (LPA)<input type="number" step="0.1" value={form.packageLPA||''} onChange={event=>F({...form,packageLPA:Number(event.target.value)})}/></label>
      <label>Location<input value={form.location||''} onChange={event=>F({...form,location:event.target.value})}/></label>
      <label>Deadline<input type="date" value={form.deadline||''} onChange={event=>F({...form,deadline:event.target.value})}/></label>
      <label>Status<select value={form.status||'open'} onChange={event=>F({...form,status:event.target.value})}><option value="open">Open</option><option value="draft">Draft</option><option value="closed">Closed</option></select></label>
      <label className="wide">Description<textarea value={form.description||''} onChange={event=>F({...form,description:event.target.value})}/></label>
      <button className="primary">{editingId?'Save changes':'Publish drive'}</button>
      <button type="button" className="ghost" onClick={()=>{O(false);E(null)}}>Cancel</button>
    </form>}
    {open&&companyError&&<p className="error">{companyError}</p>}
    {open&&branchError&&<p className="error">{branchError}</p>}
    {msg&&<p className="success-msg">{msg}</p>}
    {error&&<p className="error">{error}</p>}
    {user.role==='student'
      ? <div className="drive-cards">{(data?.items||[]).map(drive=>{
        const applied=appliedDriveIds.has(String(drive._id));
        const eligibilityMessage=getDriveEligibilityMessage(studentData?.profile,drive);
        return <div className="drive-card" key={drive._id}>
          <div className="drive-logo">{drive.company?.name?.[0]||'C'}</div>
          <div className="drive-meta">
            <h3>{drive.title}</h3>
            <p>{drive.company?.name} · {drive.location||'Location not specified'}</p>
            <div className="tags">
              <span>Min CGPA {drive.minCGPA}</span>
              <span>{drive.packageLPA||'—'} LPA</span>
              <span>{drive.branches?.join(', ')||'All branches'}</span>
              {!!drive.skills?.length&&<span>Skills: {drive.skills.join(', ')}</span>}
            </div>
            {eligibilityMessage&&<small className="drive-eligibility-message">{eligibilityMessage}</small>}
          </div>
          <button className="primary" disabled={applied||Boolean(eligibilityMessage)} onClick={()=>apply(drive._id)}>
            {applied?'Applied ✓':eligibilityMessage?'Not eligible':'Apply now'}
          </button>
        </div>;
      })}</div>
      : <Table rows={data?.items||[]} columns={[["Role",row=><b>{row.title}</b>],["Company",row=>row.company?.name||'—'],["Package",row=>row.packageLPA?`${row.packageLPA} LPA`:'—'],["Deadline",row=>row.deadline?new Date(row.deadline).toLocaleDateString():'—'],["Status",row=>status(row.status)],["Actions",row=>can?<div className="row-actions"><button className="icon-btn" title="Edit" onClick={()=>startEdit(row)}><Pencil size={14}/></button><button className="icon-btn danger" title="Delete" onClick={()=>remove(row._id,row.title)}><Trash2 size={14}/></button></div>:'—']]}/>}
  </section>;
}
function ApplicationsPage({user}){const{data,error,refresh}=useLoad('/applications');const[msg,M]=useState('');async function update(id,statusValue){try{await api.patch(`/applications/${id}`,{status:statusValue});M('Application updated');refresh()}catch(e){M(e.response?.data?.message||'Update failed')}}async function remove(id,name){if(!window.confirm(`Delete application for ${name||'this candidate'}?`))return;try{await api.delete(`/applications/${id}`);M('Application deleted');refresh()}catch(e){M(e.response?.data?.message||'Delete failed')}}const can=['admin','officer','recruiter'].includes(user.role),rows=data?.items||[];return <section className="panel table-panel"><div className="panel-head"><div><h3>{user.role==='student'?'My applications':'Candidate applications'}</h3><p>Review candidate progress through the recruitment pipeline.</p></div><button className="ghost" onClick={refresh}><RefreshCw size={15}/> Refresh</button></div>{msg&&<p className="success-msg">{msg}</p>}{error&&<p className="error">{error}</p>}<Table rows={rows} columns={[["Candidate",r=><b>{r.student?.user?.name||'You'}</b>],["Drive",r=>r.drive?.title||'—'],["Company",r=>r.drive?.company?.name||'—'],["Applied",r=>new Date(r.createdAt).toLocaleDateString()],["Status",r=>status(r.status)],["Update",r=>can?<select className="status-select" value={r.status} onChange={e=>update(r._id,e.target.value)}>{['applied','under_review','shortlisted','interview','selected','rejected','on_hold'].map(s=><option key={s}>{s}</option>)}</select>:'—'],["Actions",r=>can?<button className="icon-btn danger" title="Delete" onClick={()=>remove(r._id,r.student?.user?.name)}><Trash2 size={14}/></button>:'—']]}/></section>}
function InterviewsPage({user}){
 const{data,error,refresh}=useLoad('/interviews');
 const{data:apps}=useLoad('/applications');
 const[form,F]=useState({});
 const[open,O]=useState(false);
 const[editingId,E]=useState(null);
 const[msg,M]=useState('');
 const can=['admin','officer','recruiter'].includes(user.role);
 function startCreate(){E(null);F({mode:'online'});O(!open)}
 function startEdit(row){E(row._id);F({round:row.round||'',date:row.date?new Date(row.date).toISOString().slice(0,16):'',mode:row.mode||'online',meetingLink:row.meetingLink||'',venue:row.venue||'',status:row.status||'scheduled',feedback:row.feedback||''});O(true)}
 async function save(e){
  e.preventDefault();
  try{
   const payload={...form,date:new Date(form.date).toISOString()};
   if(editingId)await api.patch(`/interviews/${editingId}`,payload);
   else await api.post('/interviews',payload);
   O(false);E(null);M(editingId?'Interview updated':'Interview scheduled');refresh();
  }catch(x){M(x.response?.data?.message||'Could not save interview')}
 }
 async function setStatus(id,statusValue){
  try{await api.patch(`/interviews/${id}`,{status:statusValue});M(`Interview ${statusValue}`);refresh()}
  catch(x){M(x.response?.data?.message||'Could not update interview')}
 }
 async function remove(id){
  if(!window.confirm('Delete this interview?'))return;
  try{await api.delete(`/interviews/${id}`);M('Interview deleted');refresh()}
  catch(x){M(x.response?.data?.message||'Could not delete interview')}
 }
 return <section className="panel table-panel">
  <div className="panel-head"><div><h3>Interview calendar</h3><p>Schedule rounds, record feedback and update interview status.</p></div>{can&&<button className="primary" onClick={startCreate}><Plus size={16}/> Schedule interview</button>}</div>
  {open&&<form className="inline-form" onSubmit={save}>
   {!editingId&&<label>Application<select required value={form.application||''} onChange={e=>F({...form,application:e.target.value})}><option value="">Select application</option>{(apps?.items||[]).map(a=><option value={a._id} key={a._id}>{a.student?.user?.name} — {a.drive?.title}</option>)}</select></label>}
   <div className="drive-skill-field"><span>Round</span><RoundPicker value={form.round||''} options={(data?.items||[]).map(interview=>interview.round)} onChange={round=>F({...form,round})}/></div>
   <label>Date & time<input type="datetime-local" required value={form.date||''} onChange={e=>F({...form,date:e.target.value})}/></label>
   <label>Mode<select value={form.mode||'online'} onChange={e=>F({...form,mode:e.target.value})}><option value="online">Online</option><option value="offline">Offline</option></select></label>
   <label>Meeting link<input value={form.meetingLink||''} onChange={e=>F({...form,meetingLink:e.target.value})}/></label>
   <label>Venue<input value={form.venue||''} onChange={e=>F({...form,venue:e.target.value})}/></label>
   {editingId&&<label>Status<select value={form.status||'scheduled'} onChange={e=>F({...form,status:e.target.value})}><option value="scheduled">Scheduled</option><option value="completed">Completed</option><option value="cancelled">Cancelled</option></select></label>}
   <label className="wide">Feedback<textarea value={form.feedback||''} onChange={e=>F({...form,feedback:e.target.value})}/></label>
   <button className="primary">{editingId?'Save changes':'Schedule interview'}</button>
   <button type="button" className="ghost" onClick={()=>{O(false);E(null)}}>Close</button>
  </form>}
  {msg&&<p className="success-msg">{msg}</p>}{error&&<p className="error">{error}</p>}
  <Table rows={data?.items||[]} columns={[
   ["Candidate",r=>r.application?.student?.user?.name||'—'],
   ["Drive",r=>r.application?.drive?.title||'—'],
   ["Round",r=><b>{r.round}</b>],
   ["Date",r=>r.date?new Date(r.date).toLocaleString():'—'],
   ["Mode",r=>r.mode],
   ["Status",r=>status(r.status)],
   ["Feedback",r=>r.feedback||'—'],
   ["Actions",r=>can?<div className="row-actions"><button className="icon-btn" title="Edit" onClick={()=>startEdit(r)}><Pencil size={14}/></button><button className="icon-btn" title="Cancel" disabled={r.status==='cancelled'} onClick={()=>setStatus(r._id,'cancelled')}>Cancel</button><button className="icon-btn danger" title="Delete" onClick={()=>remove(r._id)}><Trash2 size={14}/></button></div>:'—']
  ]}/>
 </section>
}
function ResultsPage({user}) {
  const {data,error,refresh}=useLoad('/results');
  const {data:apps}=useLoad('/applications');
  const [form,F]=useState({});
  const [open,O]=useState(false);
  const [editingId,E]=useState(null);
  const [msg,M]=useState('');
  const [outcomeFilter,setOutcomeFilter]=useState('all');
  const can=['admin','officer','recruiter'].includes(user.role);
  const results=data?.items||[];
  const selectedCount=results.filter(result=>result.outcome==='selected').length;
  const visibleResults=outcomeFilter==='all'
    ? results
    : results.filter(result=>result.outcome===outcomeFilter);
  const emptyMessage=user.role==='recruiter'
    ? outcomeFilter==='selected'
      ? 'No selected applicants for your drives yet. Selected applications appear here automatically.'
      : "No results for your drives yet. Other recruiters' results are private."
    : 'No results found';

  function startCreate() {
    E(null);
    F({outcome:'selected'});
    O(!open);
  }

  function startEdit(result) {
    E(result._id);
    F({outcome:result.outcome||'selected',packageLPA:result.packageLPA||'',remarks:result.remarks||''});
    O(true);
  }

  async function save(event) {
    event.preventDefault();
    try {
      if(editingId) await api.patch(`/results/${editingId}`,form);
      else await api.post('/results',form);
      O(false);
      E(null);
      M(editingId?'Result updated':'Result saved');
      refresh();
    } catch(error) {
      M(error.response?.data?.message||'Could not save result');
    }
  }

  async function remove(id,name) {
    if(!window.confirm(`Delete result for ${name||'this student'}?`)) return;
    try {
      await api.delete(`/results/${id}`);
      M('Result deleted');
      refresh();
    } catch(error) {
      M(error.response?.data?.message||'Could not delete result');
    }
  }

  return <section className="panel table-panel">
    <div className="panel-head">
      <div><h3>Selection outcomes</h3><p>{selectedCount} selected student{selectedCount===1?'':'s'} · {user.role==='recruiter'?'Results are limited to your drives.':'Final decisions and placement outcomes.'}</p></div>
      <div className="actions">
        <select className="status-select" aria-label="Filter results by outcome" value={outcomeFilter} onChange={event=>setOutcomeFilter(event.target.value)}>
          <option value="all">All outcomes</option>
          <option value="selected">Selected</option>
          <option value="rejected">Not selected</option>
          <option value="on_hold">On hold</option>
        </select>
        <button className="ghost" onClick={refresh}><RefreshCw size={15}/> Refresh</button>
        {can&&<button className="primary" onClick={startCreate}><Plus size={16}/> Add result</button>}
      </div>
    </div>
    {open&&<form className="inline-form" onSubmit={save}>
      {!editingId&&<label>Application<select required value={form.application||''} onChange={event=>F({...form,application:event.target.value})}><option value="">Select application</option>{(apps?.items||[]).map(application=><option key={application._id} value={application._id}>{application.student?.user?.name} — {application.drive?.title}</option>)}</select></label>}
      <label>Outcome<select value={form.outcome||'selected'} onChange={event=>F({...form,outcome:event.target.value})}><option value="selected">Selected</option><option value="rejected">Not selected</option><option value="on_hold">On hold</option></select></label>
      <label>Package LPA<input type="number" step="0.1" value={form.packageLPA||''} onChange={event=>F({...form,packageLPA:Number(event.target.value)})}/></label>
      <label>Remarks<input value={form.remarks||''} onChange={event=>F({...form,remarks:event.target.value})}/></label>
      <button className="primary">{editingId?'Save changes':'Save result'}</button>
      <button type="button" className="ghost" onClick={()=>{O(false);E(null)}}>Cancel</button>
    </form>}
    {msg&&<p className="success-msg">{msg}</p>}
    {error&&<p className="error">{error}</p>}
    <Table rows={visibleResults} empty={emptyMessage} columns={[
      ['Student',result=>result.application?.student?.user?.name||'—'],
      ['Drive',result=>result.application?.drive?.title||'—'],
      ['Company',result=>result.application?.drive?.company?.name||'—'],
      ['Recruiter',result=>result.application?.drive?.createdBy?.name||'—'],
      ['Outcome',result=>status(result.outcome)],
      ['Package',result=>{
        const packageLPA=result.packageLPA??result.application?.drive?.packageLPA;
        return packageLPA!==undefined&&packageLPA!==null?`${packageLPA} LPA`:'—';
      }],
      ['Remarks',result=>result.remarks||'—'],
      ['Actions',result=>can?<div className="row-actions"><button className="icon-btn" title="Edit" onClick={()=>startEdit(result)}><Pencil size={14}/></button><button className="icon-btn danger" title="Delete" onClick={()=>remove(result._id,result.application?.student?.user?.name)}><Trash2 size={14}/></button></div>:'—'],
    ]}/>
  </section>;
}
function Reports(){const{data,error}=useLoad('/reports/placements');const chart=[{name:'Students',value:data?.students||0},{name:'Companies',value:data?.companies||0},{name:'Drives',value:data?.drives||0},{name:'Applications',value:data?.applications||0},{name:'Selected',value:data?.selected||0}];return <><div className="stats-grid"><Stat label="Students" value={data?.students} icon={Users}/><Stat label="Companies" value={data?.companies} icon={Building2} tone="purple"/><Stat label="Applications" value={data?.applications} icon={ClipboardList} tone="orange"/><Stat label="Placement rate" value={data?`${data.placementRate}%`:undefined} sub={`${data?.placed??0} students placed`} icon={Trophy} tone="green"/></div>{error&&<p className="error">{error}</p>}<div className="panel chart-panel"><div className="panel-head"><div><h3>Placement activity</h3><p>Live counts from the database</p></div></div><div className="chart-wrap large"><ResponsiveContainer width="100%" height={300}><BarChart data={chart}><CartesianGrid strokeDasharray="3 3" vertical={false}/><XAxis dataKey="name"/><YAxis allowDecimals={false}/><Tooltip/><Bar dataKey="value" radius={[7,7,0,0]} fill="#5478e8"/></BarChart></ResponsiveContainer></div><Funnel/></div></>}
function Profile() {
  const {data,error,refresh}=useLoad('/dashboard');
  const {data:branchData,error:branchError,busy:branchesBusy}=useLoad('/branches');
  const profile=data?.profile||{};
  const [form,F]=useState({});
  const [msg,M]=useState('');

  useEffect(()=>F({
    rollNo:profile.rollNo||'',
    department:profile.department||'',
    branch:profile.branch||'',
    graduationYear:profile.graduationYear||2026,
    cgpa:profile.cgpa||0,
    activeBacklogs:profile.activeBacklogs||0,
    skills:Array.isArray(profile.skills)?profile.skills:[],
  }),[data]);

  async function save(event) {
    event.preventDefault();
    try {
      const response=await api.patch('/students/me',{
        ...form,
        skills:Array.isArray(form.skills)?form.skills:[],
      });
      const saved=response.data.item;
      F({
        rollNo:saved.rollNo||'',
        department:saved.department||'',
        branch:saved.branch||'',
        graduationYear:saved.graduationYear||2026,
        cgpa:saved.cgpa||0,
        activeBacklogs:saved.activeBacklogs||0,
        skills:Array.isArray(saved.skills)?saved.skills:[],
      });
      M('Profile saved successfully');
      refresh();
    } catch(error) {
      M(error.response?.data?.message||'Update failed');
    }
  }

  return <section className="panel">
    <div className="panel-head"><div><h3>Academic profile</h3><p>Keep your details updated for accurate eligibility checks.</p></div></div>
    {error&&<p className="error">{error}</p>}
    {branchError&&<p className="error">{branchError}</p>}
    {msg&&<p className={msg.includes('failed')?'error':'success-msg'}>{msg}</p>}
    <form className="inline-form" onSubmit={save}>
      {[
        ['rollNo','Roll number','text'],
        ['department','Department','text'],
        ['graduationYear','Graduation year','number'],
        ['cgpa','CGPA','number'],
        ['activeBacklogs','Active backlogs','number'],
      ].map(([key,label,type])=><label key={key}>{label}<input type={type} value={form[key]??''} onChange={event=>F({...form,[key]:type==='number'?Number(event.target.value):event.target.value})}/></label>)}
      <label>Branch<select value={form.branch||''} onChange={event=>F({...form,branch:event.target.value})}>
        <option value="">{branchesBusy?'Loading branches...':'Select branch'}</option>
        {form.branch&&!(branchData?.items||[]).some(branch=>branch.name===form.branch)&&<option value={form.branch}>{form.branch} (current)</option>}
        {(branchData?.items||[]).map(branch=><option key={branch._id} value={branch.name}>{branch.name}</option>)}
      </select></label>
      <div className="drive-skill-field"><span>Skills</span><SkillPicker value={form.skills||[]} onChange={skills=>F({...form,skills})}/></div>
      <button className="primary">Save profile</button>
    </form>
  </section>;
}
export default App;
