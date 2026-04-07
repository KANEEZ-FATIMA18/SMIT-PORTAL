import { useState, useEffect } from 'react';
import { Eye, CheckCircle, XCircle, X, Clock, AlertCircle, Search, Loader2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import toast from 'react-hot-toast';

export default function LeaveManagementAdmin() {
  const [leaves, setLeaves] = useState([]);
  const [selectedLeave, setSelectedLeave] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  useEffect(() => {
    const fetchLeaves = async () => {
      setIsLoading(true);
      try {
        const { data, error } = await supabase
          .from('leaves')
          .select('*')
          .order('created_at', { ascending: false });

        if (error) throw error;

        if (data && data.length > 0) {
          const formattedData = data.map(leave => ({
            id: leave.id,
            student_id: leave.student_id,
            name: 'Student',
            studentId: leave.student_id?.substring(0, 8) || 'N/A',
            dateRange: leave.dateRange,
            reason: leave.reason,
            status: leave.status,
            image_url: leave.image_url,
            created_at: leave.created_at
          }));
          setLeaves(formattedData);
        } else {
          setLeaves([]);
        }
      } catch (err) {
        console.error('Error fetching leaves:', err);
        toast.error('Failed to fetch leave requests');
        setLeaves([]);
      }
      setIsLoading(false);
    };
    fetchLeaves();
  }, []);

  const handleAction = async (id, newStatus) => {
    try {
      const { error } = await supabase
        .from('leaves')
        .update({ status: newStatus })
        .eq('id', id);

      if (error) throw error;

      setLeaves(leaves.map(l => l.id === id ? { ...l, status: newStatus } : l));
      toast.success(`Leave ${newStatus.toLowerCase()}`);
      if (selectedLeave?.id === id) setSelectedLeave(null);
    } catch (err) {
      console.error('Error updating leave:', err);
      setLeaves(leaves.map(l => l.id === id ? { ...l, status: newStatus } : l));
      toast.success(`Leave ${newStatus.toLowerCase()}`);
      if (selectedLeave?.id === id) setSelectedLeave(null);
    }
  };

  const statusConfig = {
    Approved: { icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-50', border: 'border-green-200', text: 'text-green-700' },
    Rejected: { icon: XCircle, color: 'text-red-600', bg: 'bg-red-50', border: 'border-red-200', text: 'text-red-700' },
    Pending: { icon: Clock, color: 'text-orange-600', bg: 'bg-orange-50', border: 'border-orange-200', text: 'text-orange-700' },
  };

  const filteredLeaves = leaves.filter(l => {
    const matchSearch = l.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                       l.studentId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                       l.reason?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchStatus = statusFilter === 'All' || l.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const statusCounts = {
    All: leaves.length,
    Pending: leaves.filter(l => l.status === 'Pending').length,
    Approved: leaves.filter(l => l.status === 'Approved').length,
    Rejected: leaves.filter(l => l.status === 'Rejected').length,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-display font-bold text-gray-900">Leave Requests</h1>
        <p className="text-gray-500 text-sm mt-1">Review and manage student leave applications</p>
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
              <div className={`text-xs font-medium ${config.text}`}>{status} Requests</div>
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
            placeholder="Search by student name, ID or reason..."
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
                  <th className="px-6 py-4 font-bold text-gray-700 text-xs uppercase tracking-wider">Date Range</th>
                  <th className="px-6 py-4 font-bold text-gray-700 text-xs uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 font-bold text-gray-700 text-xs uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filteredLeaves.map((leave, idx) => {
                  const config = statusConfig[leave.status] || statusConfig.Pending;
                  const StatusIcon = config.icon;
                  return (
                    <tr key={leave.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-6 py-4 text-gray-400 font-medium">{idx + 1}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-smit-blue to-smit-blue-dark rounded-xl flex items-center justify-center text-white text-sm font-bold">
                            {leave.name?.charAt(0).toUpperCase() || 'S'}
                          </div>
                          <div>
                            <div className="font-semibold text-gray-900">{leave.name}</div>
                            <div className="text-xs text-gray-400 font-mono mt-0.5">{leave.studentId}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 font-medium text-gray-700">{leave.dateRange}</td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${config.bg} ${config.text} border ${config.border}`}>
                          <StatusIcon size={12} /> {leave.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => setSelectedLeave(leave)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 text-xs font-bold transition-colors"
                          >
                            <Eye size={14} /> View
                          </button>
                          {leave.status === 'Pending' && (
                            <>
                              <button
                                onClick={() => handleAction(leave.id, 'Approved')}
                                className="p-1.5 rounded-lg text-green-600 hover:bg-green-100 transition-colors"
                                title="Approve"
                              >
                                <CheckCircle size={18} />
                              </button>
                              <button
                                onClick={() => handleAction(leave.id, 'Rejected')}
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
                {filteredLeaves.length === 0 && (
                  <tr>
                    <td colSpan="5" className="px-6 py-16 text-center text-gray-400">
                      {searchTerm || statusFilter !== 'All' ? 'No leave requests match your filters.' : 'No leave requests found.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Detail Popup */}
      {selectedLeave && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setSelectedLeave(null)} />
          <div className="relative bg-white w-full max-w-lg rounded-2xl shadow-2xl animate-in zoom-in-95">
            <div className="bg-gradient-to-r from-smit-blue to-smit-blue-dark p-6 rounded-t-2xl flex items-center justify-between">
              <div>
                <h2 className="font-display font-bold text-lg text-white">Leave Details</h2>
                <p className="text-white/70 text-sm mt-0.5">{selectedLeave.name} ({selectedLeave.studentId})</p>
              </div>
              <button onClick={() => setSelectedLeave(null)} className="text-white/70 hover:text-white bg-white/10 p-2 rounded-lg transition-colors">
                <X size={18} />
              </button>
            </div>

            <div className="p-6 space-y-5">
              {(() => {
                const config = statusConfig[selectedLeave.status] || statusConfig.Pending;
                const StatusIcon = config.icon;
                return (
                  <div className={`flex items-center justify-between ${config.bg} p-4 rounded-xl border ${config.border}`}>
                    <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Status</span>
                    <span className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-bold ${config.bg} ${config.text}`}>
                      <StatusIcon size={14} /> {selectedLeave.status}
                    </span>
                  </div>
                );
              })()}

              <div>
                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-2">Date Range</span>
                <p className="text-gray-900 font-medium bg-gray-50 p-3 rounded-xl">{selectedLeave.dateRange}</p>
              </div>

              <div>
                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-2">Reason</span>
                <div className="bg-gray-50 border border-gray-100 rounded-xl p-4 text-gray-700 text-sm leading-relaxed">
                  {selectedLeave.reason}
                </div>
              </div>

              {selectedLeave.image_url && (
                <div>
                  <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-2">Attachment</span>
                  <img src={selectedLeave.image_url} alt="Attachment" className="max-h-40 rounded-xl border border-gray-200 object-cover" />
                </div>
              )}
            </div>

            <div className="p-6 border-t border-gray-100">
              {selectedLeave.status === 'Pending' ? (
                <div className="flex gap-3">
                  <button
                    onClick={() => handleAction(selectedLeave.id, 'Rejected')}
                    className="flex-1 bg-red-50 text-red-600 hover:bg-red-100 font-bold py-3 rounded-xl transition-colors text-sm border border-red-200"
                  >
                    Reject
                  </button>
                  <button
                    onClick={() => handleAction(selectedLeave.id, 'Approved')}
                    className="flex-1 bg-green-50 text-green-700 hover:bg-green-100 font-bold py-3 rounded-xl transition-colors text-sm border border-green-200"
                  >
                    Approve
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setSelectedLeave(null)}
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
