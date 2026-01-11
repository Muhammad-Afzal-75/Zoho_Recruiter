import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import CreateJobOpening from './pages/CreateJobOpening';
import Setup from './pages/Setup';
import Modules from './pages/Modules';
import EditLayout from './pages/EditLayout';
import EmailTemplates from './pages/EmailTemplates';
import EditEmailTemplate from './pages/EditEmailTemplate';
import EditJobTemplate from './pages/EditJobTemplate';
import JobOpenings from './pages/JobOpenings';
import MainLayout from './components/MainLayout';
import './App.css';

function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />

          {/* Protected Routes with Fixed Navbar */}
          <Route path="/:orgId" element={<MainLayout />}>
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="create-job" element={<CreateJobOpening />} />
            <Route path="job-openings" element={<JobOpenings />} />
            <Route path="job-openings/new" element={<CreateJobOpening />} />
            <Route path="job-openings/edit/:id" element={<CreateJobOpening />} />
            <Route path="candidates" element={<div className="p-8"><h1>Candidates</h1></div>} />
            <Route path="interviews" element={<div className="p-8"><h1>Interviews</h1></div>} />
            <Route path="clients" element={<div className="p-8"><h1>Clients</h1></div>} />
            <Route path="contacts" element={<div className="p-8"><h1>Contacts</h1></div>} />
            <Route path="setup" element={<Setup />} />
            <Route path="modules" element={<Modules />} />
            <Route path="edit-layout" element={<EditLayout />} />
            <Route path="settings/templates" element={<EmailTemplates />} />
            <Route path="settings/templates/new" element={<EditEmailTemplate />} />
            <Route path="settings/templates/edit/:id" element={<EditEmailTemplate />} />
            <Route path="settings/job-templates/new" element={<EditJobTemplate />} />
            <Route path="settings/job-templates/edit/:id" element={<EditJobTemplate />} />
          </Route>

          <Route path="/dashboard" element={<Navigate to="/login" replace />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;
