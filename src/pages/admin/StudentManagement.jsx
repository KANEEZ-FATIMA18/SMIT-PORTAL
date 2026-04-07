import { useState, useEffect } from 'react';
import { FileUp, Search, UserCheck, Users, Loader2 } from 'lucide-react';
import * as XLSX from 'xlsx';
import { supabase } from '../../lib/supabase';
import toast from 'react-hot-toast';

export default function StudentManagement() {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchStudents = async () => {
      setIsLoading(true);
      try {
        const { data, error } = await supabase.from('students').select('*').order('created_at', { ascending: false });
        if (!error && data) setStudents(data);
        else throw new Error();
      } catch {
        setStudents([
          { cnic: '42101-1234567-1', rollNumber: 'WM-1001', name: 'Ali Khan', status: 'Registered' },
          { cnic: '42101-7654321-2', rollNumber: 'WM-1002', name: 'Sara Ahmed', status: 'Pending' },
          { cnic: '42101-9876543-3', rollNumber: 'WM-1003', name: 'Hamza Sheikh', status: 'Registered' },
        ]);
      }
      setIsLoading(false);
    };
    fetchStudents();
  }, []);

  const handleFileUpload = (e) => {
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

        const newStudents = data.map(item => ({
          name: item.Name || item.name || '',
          rollNumber: item.RollNumber || item.rollNumber || item.Roll_Number || '',
          cnic: item.CNIC || item.cnic || item.Cnic || '',
          status: 'Pending'
        })).filter(s => s.name && s.rollNumber && s.cnic);

        if (newStudents.length > 0) {
          try {
            const { error } = await supabase.from('students').insert(newStudents);
            if (error) throw error;
          } catch (err) {
            console.error('Supabase insert error:', err);
          }

          setStudents([...newStudents, ...students]);
          toast.success(`Successfully loaded ${newStudents.length} students from Excel.`);
        } else {
          toast.error('No valid data found. Ensure columns: Name, RollNumber, CNIC');
        }
      } catch {
        toast.error('Error parsing Excel file.');
      }
    };
    reader.readAsBinaryString(file);
  };

  const filteredStudents = students.filter(s =>
    s.cnic?.toLowerCase().includes(search.toLowerCase()) ||
    s.rollNumber?.toLowerCase().includes(search.toLowerCase()) ||
    s.name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-gray-900">Student Management</h1>
          <p className="text-gray-500 text-sm mt-1">Upload Excel to add students in bulk. Only added students can sign up.</p>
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
        <div className="bg-white rounded-xl border border-gray-100 p-4">
          <div className="text-2xl font-bold text-gray-900">{students.length}</div>
          <div className="text-xs text-gray-500 font-medium">Total Students</div>
        </div>
        <div className="bg-green-50 rounded-xl border border-green-100 p-4">
          <div className="text-2xl font-bold text-green-700">{students.filter(s => s.status === 'Registered').length}</div>
          <div className="text-xs text-green-600 font-medium">Registered</div>
        </div>
        <div className="bg-orange-50 rounded-xl border border-orange-100 p-4">
          <div className="text-2xl font-bold text-orange-700">{students.filter(s => s.status === 'Pending').length}</div>
          <div className="text-xs text-orange-600 font-medium">Pending</div>
        </div>
        <div className="bg-blue-50 rounded-xl border border-blue-100 p-4">
          <div className="text-2xl font-bold text-blue-700">{new Set(students.map(s => s.cnic?.substring(0, 5))).size}</div>
          <div className="text-xs text-blue-600 font-medium">Areas</div>
        </div>
      </div>

      {/* Search */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
        <div className="relative max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by CNIC, Roll Number or Name..."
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
                  <th className="px-6 py-4 font-bold text-gray-700 text-xs uppercase tracking-wider">Roll Number</th>
                  <th className="px-6 py-4 font-bold text-gray-700 text-xs uppercase tracking-wider">Name</th>
                  <th className="px-6 py-4 font-bold text-gray-700 text-xs uppercase tracking-wider">CNIC</th>
                  <th className="px-6 py-4 font-bold text-gray-700 text-xs uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filteredStudents.map((st, i) => (
                  <tr key={i} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4 text-gray-400 font-medium">{i + 1}</td>
                    <td className="px-6 py-4 font-mono text-gray-600 font-medium">{st.rollNumber}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-gradient-to-br from-smit-blue to-smit-blue-dark rounded-lg flex items-center justify-center text-white text-xs font-bold">
                          {st.name?.charAt(0).toUpperCase()}
                        </div>
                        <span className="font-semibold text-gray-900">{st.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-mono text-gray-500">{st.cnic}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                        st.status === 'Registered' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'
                      }`}>
                        {st.status === 'Registered' && <UserCheck size={12} />}
                        {st.status}
                      </span>
                    </td>
                  </tr>
                ))}
                {filteredStudents.length === 0 && (
                  <tr>
                    <td colSpan="5" className="px-6 py-16 text-center text-gray-400">
                      {search ? 'No students match your search.' : 'No students found. Upload an Excel file to get started.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
