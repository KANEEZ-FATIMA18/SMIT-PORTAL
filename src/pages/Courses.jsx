import { X, Search, Loader2, Filter, MapPin, Clock, Star, ArrowRight } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import toast from 'react-hot-toast';

export default function Courses() {
  const { user } = useSelector(state => state.auth);
  const categories = ['All Categories', 'Blockchain', 'Designing', 'Development', 'Entrepreneurship', 'Language', 'Networking', 'Vocational Training Courses'];
  const [activeCategory, setActiveCategory] = useState('All Categories');

  const [courses, setCourses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchCourses = async () => {
      const { data, error } = await supabase.from('courses').select('*');
      if (data) setCourses(data);
      setIsLoading(false);
    };
    fetchCourses();
  }, []);

  const [search, setSearch] = useState('');
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Application form state
  const [appFormData, setAppFormData] = useState({
    country: 'Pakistan',
    city: 'Karachi',
    campus: 'Gulshan Campus',
    fullName: '',
    fatherName: '',
    email: '',
    phone: '',
    cnic: '',
    dateOfBirth: '',
    qualification: 'Matric',
    computerProficiency: 'Beginner',
    termsAccepted: false
  });

  const filteredCourses = courses.filter(course => {
    const matchSearch = course.title.toLowerCase().includes(search.toLowerCase());
    const matchCategory = activeCategory === 'All Categories' || course.category === activeCategory;
    return matchSearch && matchCategory;
  });

  const handleApply = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const applicationData = {
        student_id: null,
        student_name: appFormData.fullName,
        student_email: appFormData.email,
        student_phone: appFormData.phone,
        student_cnic: appFormData.cnic,
        father_name: appFormData.fatherName,
        course_id: selectedCourse.id,
        country: appFormData.country,
        city: appFormData.city,
        campus: appFormData.campus,
        qualification: appFormData.qualification,
        computer_proficiency: appFormData.computerProficiency,
        date_of_birth: appFormData.dateOfBirth || null,
        status: 'Pending'
      };

      const { data, error } = await supabase
        .from('course_applications')
        .insert([applicationData])
        .select();

      if (error) throw error;

      toast.success('Application submitted successfully! Admin will review your application.');
      setSelectedCourse(null);
      setAppFormData({
        country: 'Pakistan',
        city: 'Karachi',
        campus: 'Gulshan Campus',
        fullName: '',
        fatherName: '',
        email: '',
        phone: '',
        cnic: '',
        dateOfBirth: '',
        qualification: 'Matric',
        computerProficiency: 'Beginner',
        termsAccepted: false
      });
    } catch (err) {
      console.error('Application error:', err);
      toast.error(err.message || 'Failed to submit application');
    }

    setIsSubmitting(false);
  };

  return (
    <div>
      {/* Modern Header */}
      <div className="relative bg-gradient-to-br from-smit-blue via-smit-blue-dark to-smit-navy py-16 px-6 overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1920&q=80')] bg-cover bg-center opacity-10" />
        <div className="absolute inset-0 bg-gradient-to-t from-smit-navy/80 to-transparent" />
        
        <div className="max-w-7xl mx-auto relative">
          <div className="flex items-center gap-2 text-white/60 text-sm mb-4">
            <Link to="/" className="hover:text-white transition-colors">🏠</Link>
            <span>/</span>
            <span className="text-white font-medium">Courses</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-display font-black text-white mb-4">Explore Our Courses</h1>
          <p className="text-white/70 text-lg max-w-2xl">Discover world-class IT training programs designed to transform your career</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Left Sidebar */}
          <aside className="w-full lg:w-80 shrink-0 space-y-6">
            <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm sticky top-24">
              <div className="flex items-center gap-2 text-smit-blue font-display font-bold text-lg mb-6">
                <Filter size={18} />
                Filters
              </div>

              <div className="text-sm text-gray-500 mb-6 font-medium">{filteredCourses.length} Courses Found</div>

              {/* Search */}
              <div className="mb-6">
                <label className="text-sm font-semibold text-gray-700 mb-3 block">Search Courses</label>
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search by course name..."
                    className="input-field pl-11 py-3 text-sm rounded-xl"
                  />
                </div>
              </div>

              {/* Category List */}
              <div>
                <label className="text-sm font-semibold text-gray-700 mb-4 block">Course Categories</label>
                <div className="space-y-2">
                  <button
                    onClick={() => setActiveCategory('All Categories')}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-left transition-all ${
                      activeCategory === 'All Categories'
                        ? 'bg-gradient-to-r from-smit-blue to-smit-blue-dark text-white shadow-lg shadow-blue-500/25'
                        : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <span className="text-lg">🔥</span>
                    Admissions Open
                  </button>
                  {categories.filter(c => c !== 'All Categories').map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setActiveCategory(cat)}
                      className={`w-full text-left px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                        activeCategory === cat
                          ? 'bg-gradient-to-r from-smit-blue to-smit-blue-dark text-white shadow-lg shadow-blue-500/25'
                          : 'text-gray-600 hover:bg-gray-50'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </aside>

          {/* Right Content */}
          <div className="flex-1">
            <div className="flex items-center justify-between mb-8">
              <h2 className="font-display font-bold text-2xl text-gray-900">All Courses</h2>
              <span className="text-sm text-gray-500 font-medium">Showing {filteredCourses.length} of {courses.length} courses</span>
            </div>

            {/* Cards Grid */}
            <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {isLoading ? (
                <div className="col-span-full py-20 flex justify-center"><Loader2 className="animate-spin text-smit-blue" size={40} /></div>
              ) : filteredCourses.length > 0 ? (
                filteredCourses.map(course => (
                  <div key={course.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden group hover:shadow-2xl transition-all duration-500 flex flex-col h-full">
                    <div className="relative h-48 overflow-hidden bg-gray-100">
                      {course.isOpen ? (
                        <div className="absolute top-4 right-4 bg-gradient-to-r from-orange-500 to-red-500 text-white text-[10px] font-bold uppercase tracking-wider py-1.5 px-3 rounded-full shadow-lg z-10 animate-pulse">
                          Admissions Open
                        </div>
                      ) : (
                        <div className="absolute top-4 right-4 bg-gray-600 text-white text-[10px] font-bold uppercase tracking-wider py-1.5 px-3 rounded-full shadow z-10">
                          Closed
                        </div>
                      )}
                      <img
                        src={course.image_url || 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=600&q=80'}
                        alt={course.title}
                        className={`w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ${!course.isOpen ? 'grayscale opacity-70' : ''}`}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                    <div className="p-6 flex flex-col flex-grow">
                      <div className="text-[10px] font-black text-smit-blue uppercase tracking-widest mb-2">{course.category}</div>
                      <h3 className="font-display font-bold text-lg text-gray-900 mb-3 leading-snug group-hover:text-smit-blue transition-colors">
                        {course.title}
                      </h3>
                      <div className="flex items-center gap-4 text-xs text-gray-400 mb-4">
                        <span className="flex items-center gap-1.5"><Clock size={14} /> {course.duration}</span>
                        <span className="flex items-center gap-1.5"><MapPin size={14} /> {course.location || 'All Campuses'}</span>
                      </div>
                      <p className="text-gray-500 text-xs line-clamp-2 mb-6 leading-relaxed flex-grow">
                        {course.description}
                      </p>
                      <div className="mt-auto">
                        {course.isOpen ? (
                          <button onClick={() => setSelectedCourse(course)} className="w-full bg-gradient-to-r from-smit-blue to-smit-blue-dark text-white font-bold py-3.5 rounded-xl text-sm hover:shadow-lg hover:shadow-blue-500/30 transition-all">
                            Enroll Now
                          </button>
                        ) : (
                          <button disabled className="w-full bg-gray-100 text-gray-400 font-semibold py-3.5 rounded-xl text-sm cursor-not-allowed">
                            Admissions Closed
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="col-span-full py-16 text-center bg-gray-50 rounded-2xl border border-dashed border-gray-300">
                  <p className="font-bold text-gray-600 mb-1">No Courses Available</p>
                  <p className="text-gray-400 text-sm">Please check back later or try a different filter.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ====== ADMISSION FORM POPUP ====== */}
      {selectedCourse && (
        <div className="fixed inset-0 z-[100] flex items-start justify-center p-4 pt-10 overflow-y-auto">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setSelectedCourse(null)} />

          <div className="relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl animate-in zoom-in-95 duration-200 my-10">
            {/* Modern Header */}
            <div className="bg-gradient-to-r from-smit-blue to-smit-blue-dark rounded-t-3xl p-8 relative">
              <button onClick={() => setSelectedCourse(null)} className="absolute top-4 right-4 text-white/70 hover:text-white transition bg-white/10 p-2 rounded-full">
                <X size={20} />
              </button>
              <div className="flex items-center gap-2 text-white/60 text-sm mb-3">
                <span>🏠</span> / <span className="text-white">Enroll Now</span>
              </div>
              <h2 className="text-2xl md:text-3xl font-display font-bold text-white">Registration Form</h2>
              <p className="text-white/70 mt-2 text-sm">
                Start your journey towards excellence. Fill out the form to apply for <strong className="text-white">{selectedCourse.title}</strong>.
              </p>
            </div>

            <form onSubmit={handleApply} className="p-8 space-y-8">
              {/* Section: Location & Course Details */}
              <div>
                <h3 className="font-display font-bold text-lg text-smit-blue flex items-center gap-3 mb-6">
                  <span className="w-8 h-8 bg-gradient-to-br from-smit-blue to-smit-blue-dark text-white rounded-xl flex items-center justify-center text-sm shadow-lg">1</span>
                  Location & Course Details
                </h3>
                <div className="grid sm:grid-cols-2 gap-5">
                  <div>
                    <label className="text-sm font-semibold text-gray-700 block mb-2">Select Country *</label>
                    <select
                      value={appFormData.country}
                      onChange={e => setAppFormData({ ...appFormData, country: e.target.value })}
                      className="input-field rounded-xl"
                    >
                      <option>Pakistan</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-gray-700 block mb-2">Select City *</label>
                    <select
                      value={appFormData.city}
                      onChange={e => setAppFormData({ ...appFormData, city: e.target.value })}
                      className="input-field rounded-xl"
                    >
                      <option>Karachi</option>
                      <option>Lahore</option>
                      <option>Islamabad</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-gray-700 block mb-2">Select Course *</label>
                    <input type="text" className="input-field bg-gray-50 rounded-xl" value={selectedCourse.title} readOnly />
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-gray-700 block mb-2">Select Campus</label>
                    <select
                      value={appFormData.campus}
                      onChange={e => setAppFormData({ ...appFormData, campus: e.target.value })}
                      className="input-field rounded-xl"
                    >
                      <option>Gulshan Campus</option>
                      <option>Bahadurabad Campus</option>
                      <option>Numaish Campus</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Section: Personal Information */}
              <div>
                <h3 className="font-display font-bold text-lg text-smit-blue flex items-center gap-3 mb-6">
                  <span className="w-8 h-8 bg-gradient-to-br from-smit-blue to-smit-blue-dark text-white rounded-xl flex items-center justify-center text-sm shadow-lg">2</span>
                  Personal Information
                </h3>
                <div className="grid sm:grid-cols-2 gap-5">
                  <div>
                    <label className="text-sm font-semibold text-gray-700 block mb-2">Full Name *</label>
                    <input
                      required
                      type="text"
                      value={appFormData.fullName}
                      onChange={e => setAppFormData({ ...appFormData, fullName: e.target.value })}
                      className="input-field rounded-xl"
                      placeholder="Enter your full name"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-gray-700 block mb-2">Father Name *</label>
                    <input
                      required
                      type="text"
                      value={appFormData.fatherName}
                      onChange={e => setAppFormData({ ...appFormData, fatherName: e.target.value })}
                      className="input-field rounded-xl"
                      placeholder="Enter father's name"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-gray-700 block mb-2">Email *</label>
                    <input
                      required
                      type="email"
                      value={appFormData.email}
                      onChange={e => setAppFormData({ ...appFormData, email: e.target.value })}
                      className="input-field rounded-xl"
                      placeholder="your@email.com"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-gray-700 block mb-2">Phone *</label>
                    <input
                      required
                      type="text"
                      value={appFormData.phone}
                      onChange={e => setAppFormData({ ...appFormData, phone: e.target.value })}
                      className="input-field rounded-xl"
                      placeholder="0300-0000000"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-gray-700 block mb-2">CNIC / B-Form Number *</label>
                    <input
                      required
                      type="text"
                      value={appFormData.cnic}
                      onChange={e => setAppFormData({ ...appFormData, cnic: e.target.value })}
                      className="input-field rounded-xl"
                      placeholder="00000-0000000-0"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-gray-700 block mb-2">Date of Birth</label>
                    <input
                      type="date"
                      value={appFormData.dateOfBirth}
                      onChange={e => setAppFormData({ ...appFormData, dateOfBirth: e.target.value })}
                      className="input-field rounded-xl"
                    />
                  </div>
                </div>
              </div>

              {/* Section: Education */}
              <div>
                <h3 className="font-display font-bold text-lg text-smit-blue flex items-center gap-3 mb-6">
                  <span className="w-8 h-8 bg-gradient-to-br from-smit-blue to-smit-blue-dark text-white rounded-xl flex items-center justify-center text-sm shadow-lg">3</span>
                  Education & Technical Details
                </h3>
                <div className="grid sm:grid-cols-2 gap-5">
                  <div>
                    <label className="text-sm font-semibold text-gray-700 block mb-2">Highest Qualification *</label>
                    <select
                      value={appFormData.qualification}
                      onChange={e => setAppFormData({ ...appFormData, qualification: e.target.value })}
                      className="input-field rounded-xl"
                    >
                      <option>Matric</option>
                      <option>Intermediate</option>
                      <option>Undergraduate</option>
                      <option>Postgraduate</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-gray-700 block mb-2">Computer Proficiency *</label>
                    <select
                      value={appFormData.computerProficiency}
                      onChange={e => setAppFormData({ ...appFormData, computerProficiency: e.target.value })}
                      className="input-field rounded-xl"
                    >
                      <option>Beginner</option>
                      <option>Intermediate</option>
                      <option>Advanced</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Terms */}
              <div className="bg-gray-50 border border-gray-200 rounded-2xl p-6 space-y-3">
                <h4 className="font-display font-bold text-sm text-gray-800">Terms and Conditions</h4>
                <label className="flex items-start gap-3 text-sm text-gray-600">
                  <input
                    type="checkbox"
                    required
                    checked={appFormData.termsAccepted}
                    onChange={e => setAppFormData({ ...appFormData, termsAccepted: e.target.checked })}
                    className="mt-1 accent-smit-blue w-5 h-5"
                  />
                  I hereby solemnly declare that all information provided is true and accurate to the best of my knowledge.
                </label>
              </div>

              <div className="flex flex-col-reverse sm:flex-row justify-end gap-4 pt-4">
                <button type="button" onClick={() => setSelectedCourse(null)} className="px-8 py-3.5 rounded-xl font-semibold text-gray-500 hover:bg-gray-100 transition-colors">
                  Cancel
                </button>
                <button type="submit" disabled={isSubmitting} className="bg-gradient-to-r from-smit-blue to-smit-blue-dark text-white px-10 py-3.5 rounded-xl text-base font-bold flex items-center justify-center gap-2 hover:shadow-lg hover:shadow-blue-500/30 transition-all">
                  {isSubmitting ? <Loader2 size={20} className="animate-spin" /> : 'Submit Application'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
