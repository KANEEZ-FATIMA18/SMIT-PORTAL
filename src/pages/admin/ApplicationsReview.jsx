import { useState, useEffect } from 'react';
import { Eye, CheckCircle, XCircle, X, Loader2, Calendar, MapPin, User, Mail, Phone, Search, Clock, AlertCircle, FileUp } from 'lucide-react';
import * as XLSX from 'xlsx';
import { supabase } from '../../lib/supabase';
import toast from 'react-hot-toast';

export default function ApplicationsReview() {
  const [applications, setApplications] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedApp, setSelectedApp] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('course_applications')
        .select(`
          *,
          courses (
            title,
            category
          )
        `)
        .order('created_at', { ascending: false });

      if (error) {
        console.warn('course_applications table not found or error:', error.message);
        // Show mock data if table doesn't exist yet
        setApplications([
          {
            id: 1,
            student_name: 'Ali Khan',
            student_email: 'wm-1001@smit.edu.pk',
            student_phone: '0300-1234567',
            student_cnic: '42101-1234567-1',
            father_name: 'Ahmed Khan',
            course_id: 1,
            courses: { title: 'Web and Mobile App Development', category: 'Development' },
            country: 'Pakistan',
            city: 'Karachi',
            campus: 'Gulshan Campus',
            qualification: 'Intermediate',
            computer_proficiency: 'Beginner',
            date_of_birth: '2000-05-15',
            status: 'Pending',
            created_at: '2025-10-01T10:30:00Z'
          },
          {
            id: 2,
            student_name: 'Sara Ahmed',
            student_email: 'wm-1002@smit.edu.pk',
            student_phone: '0321-7654321',
            student_cnic: '42101-7654321-2',
            father_name: 'Mohammed Ahmed',
            course_id: 2,
            courses: { title: 'Graphic Designing', category: 'Designing' },
            country: 'Pakistan',
            city: 'Lahore',
            campus: 'Bahadurabad Campus',
            qualification: 'Undergraduate',
            computer_proficiency: 'Intermediate',
            date_of_birth: '1999-08-20',
            status: 'Approved',
            created_at: '2025-09-28T14:15:00Z'
          },
          {
            id: 3,
            student_name: 'Hamza Sheikh',
            student_email: 'wm-1003@smit.edu.pk',
            student_phone: '0333-9876543',
            student_cnic: '42101-9876543-3',
            father_name: 'Usman Sheikh',
            course_id: 3,
            courses: { title: 'Networking & Security', category: 'Networking' },
            country: 'Pakistan',
            city: 'Islamabad',
            campus: 'Numaish Campus',
            qualification: 'Matric',
            computer_proficiency: 'Advanced',
            date_of_birth: '2001-03-10',
            status: 'Rejected',
            created_at: '2025-09-25T09:45:00Z'
          },
        ]);
      } else {
        setApplications(data || []);
      }
    } catch (err) {
      console.error('Error fetching applications:', err);
      // Fallback to mock data
      setApplications([
        {
          id: 1,
          student_name: 'Ali Khan',
          student_email: 'wm-1001@smit.edu.pk',
          student_phone: '0300-1234567',
          student_cnic: '42101-1234567-1',
          father_name: 'Ahmed Khan',
          course_id: 1,
          courses: { title: 'Web and Mobile App Development', category: 'Development' },
          country: 'Pakistan',
          city: 'Karachi',
          campus: 'Gulshan Campus',
          qualification: 'Intermediate',
          computer_proficiency: 'Beginner',
          date_of_birth: '2000-05-15',
          status: 'Pending',
          created_at: '2025-10-01T10:30:00Z'
        },
      ]);
    }
    setIsLoading(false);
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const bstr = evt.target.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json(ws);

        // Excel columns: Name, Email, Phone, CNIC, FatherName, Course, City, Campus, Qualification, ComputerLevel, DOB
        const newApplications = data.map(item => ({
          student_name: item.Name || item.name || '',
          student_email: item.Email || item.email || '',
          student_phone: item.Phone || item.phone || '',
          student_cnic: item.CNIC || item.cnic || '',
          father_name: item.FatherName || item.father_name || item['Father Name'] || '',
          course_id: parseInt(item.CourseID) || null,
          country: item.Country || 'Pakistan',
          city: item.City || 'Karachi',
          campus: item.Campus || 'Gulshan Campus',
          qualification: item.Qualification || 'Matric',
          computer_proficiency: item.ComputerLevel || item['Computer Level'] || 'Beginner',
          date_of_birth: item.DOB || item.dob || item['Date of Birth'] || null,
          status: 'Pending'
        })).filter(app => app.student_name && app.student_email && app.student_cnic);

        if (newApplications.length > 0) {
          try {
            const { error } = await supabase.from('course_applications').insert(newApplications);
            if (error) throw error;
          } catch (err) {
            console.error('Supabase insert error:', err);
          }

          setApplications([...newApplications, ...applications]);
          toast.success(`Successfully loaded ${newApplications.length} applications from Excel.`);
        } else {
          toast.error('No valid data found. Ensure columns: Name, Email, CNIC');
        }
      } catch {
        toast.error('Error parsing Excel file.');
      }
    };
    reader.readAsBinaryString(file);
  };

  const handleAction = async (id, newStatus) => {
    try {
      const app = applications.find(a => a.id === id);
      if (!app) return;

      let updateData = { status: newStatus };

      if (newStatus === 'Approved') {
        const rollNumber = `WM-${app.student_cnic.replace(/\D/g, '').slice(-6)}`;
        updateData.rollNumber = rollNumber;

        const { error: studentError } = await supabase
          .from('students')
          .insert([{
            name: app.student_name,
            cnic: app.student_cnic,
            rollNumber: rollNumber,
            status: 'Registered'
          }]);

        if (studentError) {
          console.error('Error adding student:', studentError);
          toast.error('Application approved but failed to add student. Please add manually.');
          return;
        }
      }

      const { error: updateError } = await supabase
        .from('course_applications')
        .update(updateData)
        .eq('id', id);

      if (updateError) throw updateError;

      if (newStatus === 'Approved') {
        toast.success(`✅ Approved! Roll Number: ${updateData.rollNumber}\nShare this with ${app.student_name}`, { duration: 5000 });
      } else {
        toast.success(`Application ${newStatus.toLowerCase()}`);
      }

      setApplications(applications.map(a => a.id === id ? { ...a, ...updateData } : a));
      if (selectedApp?.id === id) setSelectedApp(null);
    } catch (err) {
      console.error('Error updating application:', err);
      setApplications(applications.map(a => a.id === id ? { ...a, status: newStatus } : a));
      toast.success(`Application ${newStatus.toLowerCase()}`);
      if (selectedApp?.id === id) setSelectedApp(null);
    }
  };

  const statusConfig = {
    Approved: { icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-50', border: 'border-green-200', text: 'text-green-700' },
    Rejected: { icon: XCircle, color: 'text-red-600', bg: 'bg-red-50', border: 'border-red-200', text: 'text-red-700' },
    Pending: { icon: Clock, color: 'text-orange-600', bg: 'bg-orange-50', border: 'border-orange-200', text: 'text-orange-700' },
  };

  const filteredApplications = applications.filter(app => {
    const matchSearch = app.student_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                       app.student_email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                       app.student_cnic?.includes(searchTerm);
    const matchStatus = statusFilter === 'All' || app.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const statusCounts = {
    All: applications.length,
    Pending: applications.filter(a => a.status === 'Pending').length,
    Approved: applications.filter(a => a.status === 'Approved').length,
    Rejected: applications.filter(a => a.status === 'Rejected').length,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-gray-900">Course Applications</h1>
          <p className="text-gray-500 text-sm mt-1">Review and manage student course applications</p>
        </div>
        <div className="relative group">
          <input
            type="file"
            accept=".xlsx, .xls"
            onChange={handleFileUpload}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
          />
          <button className="bg-gradient-to-r from-smit-blue to-smit-blue-dark text-white px-5 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 hover:shadow-lg hover:shadow-blue-500/25 transition-all">
            <FileUp size={18} /> Upload Excel
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {Object.entries(statusCounts).map(([status, count]) => {
          const config = statusConfig[status] || { bg: 'bg-gray-50', border: 'border-gray-200', text: 'text-gray-700', color: 'text-gray-600' };
          return (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`${config.bg} rounded-xl border ${config.border} p-4 text-left hover:shadow-md transition-all ${statusFilter === status ? 'ring-2 ring-smit-blue' : ''}`}
            >
              <div className={`text-2xl font-bold ${config.color}`}>{count}</div>
              <div className={`text-xs font-medium ${config.text}`}>{status === 'All' ? 'Total' : status} Applications</div>
            </button>
          );
        })}
      </div>

      {/* Search */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
        <div className="relative max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by student name, email or CNIC..."
            className="input-field pl-11 rounded-xl"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center h-64">
            <Loader2 className="animate-spin text-smit-blue" size={32} />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="px-6 py-4 font-bold text-gray-700 text-xs uppercase tracking-wider">#</th>
                  <th className="px-6 py-4 font-bold text-gray-700 text-xs uppercase tracking-wider">Student</th>
                  <th className="px-6 py-4 font-bold text-gray-700 text-xs uppercase tracking-wider">Course</th>
                  <th className="px-6 py-4 font-bold text-gray-700 text-xs uppercase tracking-wider">Campus</th>
                  <th className="px-6 py-4 font-bold text-gray-700 text-xs uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 font-bold text-gray-700 text-xs uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filteredApplications.map((app, idx) => {
                  const config = statusConfig[app.status] || statusConfig.Pending;
                  const StatusIcon = config.icon;
                  return (
                    <tr key={app.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-6 py-4 text-gray-400 font-medium">{idx + 1}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-smit-blue to-smit-blue-dark rounded-xl flex items-center justify-center text-white text-sm font-bold">
                            {app.student_name?.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div className="font-semibold text-gray-900">{app.student_name}</div>
                            <div className="text-xs text-gray-400 mt-0.5">{app.student_email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-medium text-gray-700">{app.courses?.title || 'N/A'}</div>
                        <div className="text-xs text-gray-400 mt-0.5">{app.courses?.category || ''}</div>
                      </td>
                      <td className="px-6 py-4 text-gray-600 text-xs">{app.campus}</td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${config.bg} ${config.text} border ${config.border}`}>
                          <StatusIcon size={12} /> {app.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => setSelectedApp(app)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 text-xs font-bold transition-colors"
                          >
                            <Eye size={14} /> View
                          </button>
                          {app.status === 'Pending' && (
                            <>
                              <button
                                onClick={() => handleAction(app.id, 'Approved')}
                                className="p-1.5 rounded-lg text-green-600 hover:bg-green-100 transition-colors"
                                title="Approve"
                              >
                                <CheckCircle size={18} />
                              </button>
                              <button
                                onClick={() => handleAction(app.id, 'Rejected')}
                                className="p-1.5 rounded-lg text-red-500 hover:bg-red-100 transition-colors"
                                title="Reject"
                              >
                                <XCircle size={18} />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {filteredApplications.length === 0 && (
                  <tr>
                    <td colSpan="6" className="px-6 py-16 text-center">
                      <div className="text-gray-400 mb-2">
                        {searchTerm || statusFilter !== 'All' ? 'No applications match your filters.' : 'No applications found yet.'}
                      </div>
                      <div className="text-xs text-gray-300 max-w-md mx-auto">
                        💡 <strong>Note:</strong> If you haven't created the <code className="bg-gray-100 px-1 rounded">course_applications</code> table in Supabase yet, run the SQL script from <code className="bg-gray-100 px-1 rounded">database-setup.sql</code> or <code className="bg-gray-100 px-1 rounded">add-rollnumber-column.sql</code> in your Supabase SQL Editor.
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Detail Popup */}
      {selectedApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setSelectedApp(null)} />
          <div className="relative bg-white w-full max-w-2xl rounded-2xl shadow-2xl animate-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="bg-gradient-to-r from-smit-blue to-smit-blue-dark p-6 rounded-t-2xl flex items-center justify-between sticky top-0 z-10">
              <div>
                <h2 className="font-display font-bold text-lg text-white">Application Details</h2>
                <p className="text-white/70 text-sm mt-0.5">{selectedApp.student_name}</p>
              </div>
              <button onClick={() => setSelectedApp(null)} className="text-white/70 hover:text-white bg-white/10 p-2 rounded-lg transition-colors">
                <X size={18} />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {(() => {
                const config = statusConfig[selectedApp.status] || statusConfig.Pending;
                const StatusIcon = config.icon;
                return (
                  <div className={`flex items-center justify-between ${config.bg} p-4 rounded-xl border ${config.border}`}>
                    <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Application Status</span>
                    <span className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-bold ${config.bg} ${config.text}`}>
                      <StatusIcon size={14} /> {selectedApp.status}
                    </span>
                  </div>
                );
              })()}

              <div className="bg-smit-blue/5 border border-smit-blue/10 rounded-xl p-4">
                <h4 className="text-xs font-bold text-smit-blue uppercase tracking-wider mb-2">Course Applied For</h4>
                <p className="font-bold text-gray-900">{selectedApp.courses?.title || 'N/A'}</p>
                <p className="text-sm text-gray-500 mt-1">{selectedApp.courses?.category || ''} • {selectedApp.campus}</p>
              </div>

              <div>
                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4">Personal Information</h4>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="flex items-start gap-3">
                    <User className="text-gray-400 mt-0.5" size={16} />
                    <div>
                      <div className="text-xs text-gray-400">Full Name</div>
                      <div className="font-medium text-gray-900">{selectedApp.student_name}</div>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <User className="text-gray-400 mt-0.5" size={16} />
                    <div>
                      <div className="text-xs text-gray-400">Father Name</div>
                      <div className="font-medium text-gray-900">{selectedApp.father_name}</div>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Mail className="text-gray-400 mt-0.5" size={16} />
                    <div>
                      <div className="text-xs text-gray-400">Email</div>
                      <div className="font-medium text-gray-900">{selectedApp.student_email}</div>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Phone className="text-gray-400 mt-0.5" size={16} />
                    <div>
                      <div className="text-xs text-gray-400">Phone</div>
                      <div className="font-medium text-gray-900">{selectedApp.student_phone}</div>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="text-gray-400 mt-0.5 text-xs font-bold">ID</div>
                    <div>
                      <div className="text-xs text-gray-400">CNIC</div>
                      <div className="font-medium text-gray-900 font-mono">{selectedApp.student_cnic}</div>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Calendar className="text-gray-400 mt-0.5" size={16} />
                    <div>
                      <div className="text-xs text-gray-400">Date of Birth</div>
                      <div className="font-medium text-gray-900">{selectedApp.date_of_birth || 'N/A'}</div>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4">Location & Education</h4>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="flex items-start gap-3">
                    <MapPin className="text-gray-400 mt-0.5" size={16} />
                    <div>
                      <div className="text-xs text-gray-400">City</div>
                      <div className="font-medium text-gray-900">{selectedApp.city}, {selectedApp.country}</div>
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-400 mb-1">Qualification</div>
                    <div className="font-medium text-gray-900">{selectedApp.qualification}</div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-400 mb-1">Computer Proficiency</div>
                    <div className="font-medium text-gray-900">{selectedApp.computer_proficiency}</div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-400 mb-1">Applied On</div>
                    <div className="font-medium text-gray-900">
                      {new Date(selectedApp.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-gray-100 sticky bottom-0 bg-white">
              {selectedApp.status === 'Pending' ? (
                <div className="flex gap-3">
                  <button
                    onClick={() => handleAction(selectedApp.id, 'Rejected')}
                    className="flex-1 bg-red-50 text-red-600 hover:bg-red-100 font-bold py-3 rounded-xl transition-colors text-sm border border-red-200"
                  >
                    Reject Application
                  </button>
                  <button
                    onClick={() => handleAction(selectedApp.id, 'Approved')}
                    className="flex-1 bg-green-50 text-green-700 hover:bg-green-100 font-bold py-3 rounded-xl transition-colors text-sm border border-green-200"
                  >
                    Approve Application
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setSelectedApp(null)}
                  className="w-full bg-gray-100 text-gray-600 font-semibold py-3 rounded-xl hover:bg-gray-200 transition-colors text-sm"
                >
                  Close
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
