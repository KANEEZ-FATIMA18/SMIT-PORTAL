import { useState } from 'react';
import { Search, CheckCircle, XCircle, Clock, Loader2, Copy, Check } from 'lucide-react';
import { supabase } from '../lib/supabase';
import toast from 'react-hot-toast';

export default function CheckApplication() {
  const [searchType, setSearchType] = useState('cnic');
  const [searchValue, setSearchValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [application, setApplication] = useState(null);
  const [copied, setCopied] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchValue.trim()) {
      toast.error('Please enter your CNIC or Email');
      return;
    }

    setIsLoading(true);
    setApplication(null);

    try {
      const column = searchType === 'cnic' ? 'student_cnic' : 'student_email';
      
      const { data, error } = await supabase
        .from('course_applications')
        .select(`
          *,
          courses (
            title,
            category
          )
        `)
        .eq(column, searchValue.trim())
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

      if (error && error.code !== 'PGRST116') {
        throw error;
      }

      if (data) {
        // Generate roll number if not in database (for existing approved applications)
        if (data.status === 'Approved' && !data.rollNumber) {
          const digitsOnly = data.student_cnic.replace(/\D/g, '');
          data.rollNumber = `WM-${digitsOnly.slice(-6)}`;
        }
        setApplication(data);
      } else {
        toast.error('No application found with this ' + (searchType === 'cnic' ? 'CNIC' : 'Email'));
      }
    } catch (err) {
      console.error('Search error:', err);
      toast.error('Failed to search. Please try again.');
    }

    setIsLoading(false);
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success('Roll Number copied!');
    setTimeout(() => setCopied(false), 2000);
  };

  const statusConfig = {
    Pending: {
      icon: Clock,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50',
      borderColor: 'border-orange-200',
      message: 'Your application is under review. Admin will process it soon.',
      nextStep: 'Please wait for admin approval. You will receive your Roll Number once approved.'
    },
    Approved: {
      icon: CheckCircle,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
      borderColor: 'border-green-200',
      message: 'Congratulations! Your application has been approved.',
      nextStep: 'You can now sign up using your CNIC and Roll Number.'
    },
    Rejected: {
      icon: XCircle,
      color: 'text-red-600',
      bgColor: 'bg-red-50',
      borderColor: 'border-red-200',
      message: 'Unfortunately, your application was not approved.',
      nextStep: 'Please contact admin for more details or apply again.'
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F8FC] py-12 px-6">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="font-display font-black text-4xl text-smit-blue tracking-tight mb-2">
            SM<span className="text-smit-green">i</span>T
          </div>
          <h1 className="text-3xl font-display font-bold text-gray-900 mt-6">Check Application Status</h1>
          <p className="text-gray-500 mt-2">Enter your CNIC or Email to view your application status</p>
        </div>

        {/* Search Form */}
        <div className="bg-white border border-gray-200 rounded-2xl shadow-xl p-8 mb-8">
          <form onSubmit={handleSearch} className="space-y-6">
            {/* Search Type Toggle */}
            <div className="flex gap-2 p-1 bg-gray-100 rounded-xl">
              <button
                type="button"
                onClick={() => { setSearchType('cnic'); setApplication(null); }}
                className={`flex-1 py-3 rounded-lg text-sm font-bold transition-all ${
                  searchType === 'cnic'
                    ? 'bg-white text-smit-blue shadow-sm'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                Search by CNIC
              </button>
              <button
                type="button"
                onClick={() => { setSearchType('email'); setApplication(null); }}
                className={`flex-1 py-3 rounded-lg text-sm font-bold transition-all ${
                  searchType === 'email'
                    ? 'bg-white text-smit-blue shadow-sm'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                Search by Email
              </button>
            </div>

            {/* Input Field */}
            <div>
              <label className="text-sm font-semibold text-gray-700 block mb-2">
                {searchType === 'cnic' ? 'CNIC Number' : 'Email Address'}
              </label>
              <input
                type={searchType === 'email' ? 'email' : 'text'}
                value={searchValue}
                onChange={e => setSearchValue(e.target.value)}
                placeholder={searchType === 'cnic' ? 'e.g. 42101-1234567-1' : 'e.g. student@email.com'}
                className="input-field"
                required
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full btn-smit py-4 text-base flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <Loader2 className="animate-spin" size={20} />
                  Searching...
                </>
              ) : (
                <>
                  <Search size={20} />
                  Check Status
                </>
              )}
            </button>
          </form>
        </div>

        {/* Results */}
        {application && (
          <div className="bg-white border border-gray-200 rounded-2xl shadow-xl overflow-hidden animate-in zoom-in-95">
            {/* Status Header */}
            {(() => {
              const config = statusConfig[application.status] || statusConfig.Pending;
              const StatusIcon = config.icon;
              
              return (
                <div className={`${config.bgColor} ${config.borderColor} border-b p-6`}>
                  <div className="flex items-center gap-4">
                    <div className={`w-16 h-16 ${config.bgColor} rounded-2xl flex items-center justify-center ${config.color}`}>
                      <StatusIcon size={32} />
                    </div>
                    <div className="flex-1">
                      <h2 className="text-2xl font-display font-bold text-gray-900">
                        Application {application.status}
                      </h2>
                      <p className="text-gray-600 mt-1">{config.message}</p>
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* Application Details */}
            <div className="p-6 space-y-6">
              {/* Student Info */}
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Student Name</div>
                  <div className="font-semibold text-gray-900">{application.student_name}</div>
                </div>
                <div>
                  <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Father Name</div>
                  <div className="font-semibold text-gray-900">{application.father_name}</div>
                </div>
                <div>
                  <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">CNIC</div>
                  <div className="font-mono text-gray-900">{application.student_cnic}</div>
                </div>
                <div>
                  <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Email</div>
                  <div className="text-gray-900">{application.student_email}</div>
                </div>
              </div>

              {/* Course Info */}
              <div className="bg-smit-blue/5 border border-smit-blue/10 rounded-xl p-4">
                <div className="text-xs font-bold text-smit-blue uppercase tracking-wider mb-2">Applied Course</div>
                <div className="font-bold text-gray-900 text-lg">{application.courses?.title || 'N/A'}</div>
                <div className="text-sm text-gray-500 mt-1">{application.courses?.category || ''} • {application.campus}</div>
              </div>

              {/* Roll Number (If Approved) */}
              {application.status === 'Approved' && (
                <div className="bg-green-50 border-2 border-green-200 rounded-xl p-6">
                  <div className="flex items-center justify-between mb-3">
                    <div className="text-xs font-bold text-green-700 uppercase tracking-wider">Your Roll Number</div>
                    <button
                      onClick={() => copyToClipboard(application.rollNumber)}
                      className="flex items-center gap-1 text-green-700 hover:text-green-800 text-sm font-bold"
                    >
                      {copied ? <Check size={16} /> : <Copy size={16} />}
                      {copied ? 'Copied!' : 'Copy'}
                    </button>
                  </div>
                  <div className="text-3xl font-black text-green-700 font-mono tracking-wider">
                    {application.rollNumber}
                  </div>
                  <p className="text-sm text-green-600 mt-3">
                    ✅ Use this Roll Number with your CNIC to sign up and login.
                  </p>
                </div>
              )}

              {/* Next Steps */}
              <div className="bg-gray-50 border border-gray-200 rounded-xl p-5">
                <h4 className="font-bold text-gray-900 mb-2">Next Steps:</h4>
                <p className="text-sm text-gray-600">
                  {application.status === 'Approved' 
                    ? `Go to Login page and sign up using your CNIC (${application.student_cnic}) and Roll Number (${application.rollNumber}). After signup, you can login and access your student dashboard.`
                    : application.status === 'Pending'
                    ? 'Your application is being reviewed by admin. Please check back later or wait for notification.'
                    : 'Contact admin office for more information or submit a new application.'
                  }
                </p>
              </div>

              {/* Applied Date */}
              <div className="text-center text-xs text-gray-400">
                Applied on {new Date(application.created_at).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </div>
            </div>
          </div>
        )}

        {/* Help Text */}
        {!application && !isLoading && (
          <div className="text-center text-sm text-gray-400 mt-8">
            <p>After admin approval, you will receive a Roll Number.</p>
            <p className="mt-1">Use CNIC + Roll Number to sign up and login.</p>
          </div>
        )}
      </div>
    </div>
  );
}
