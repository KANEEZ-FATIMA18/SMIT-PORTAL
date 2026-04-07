import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, CheckCircle, Monitor, TrendingUp, DollarSign, Rocket, Award, Handshake, Play, ExternalLink, Loader2, Users, GraduationCap, Globe, Star, BookOpen, FileText, ShieldCheck } from 'lucide-react';
import { supabase } from '../lib/supabase';

export default function Home() {
  const [activeTab, setActiveTab] = useState('Admissions Open');
  const tabs = ['Admissions Open', 'Development', 'Designing', 'Networking', 'Vocational Training Courses'];

  const [courses, setCourses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchCourses = async () => {
      const { data } = await supabase.from('courses').select('*');
      if (data) setCourses(data);
      setIsLoading(false);
    };
    fetchCourses();
  }, []);

  const filteredCourses = courses.filter(c => activeTab === 'Admissions Open' ? c.isOpen : c.category === activeTab);

  const features = [
    { icon: Monitor, title: 'Student Admissions', sub: 'Apply for courses online', color: 'from-blue-500 to-blue-600' },
    { icon: BookOpen, title: 'Course Listings', sub: 'Browse available programs', color: 'from-green-500 to-green-600' },
    { icon: FileText, title: 'Leave Management', sub: 'Submit & track requests', color: 'from-purple-500 to-purple-600' },
    { icon: ShieldCheck, title: 'Role-Based Access', sub: 'Student & Admin portals', color: 'from-orange-500 to-orange-600' },
    { icon: Award, title: 'Excel Upload', sub: 'Bulk student management', color: 'from-teal-500 to-teal-600' },
    { icon: Handshake, title: 'Application Review', sub: 'Admin approval system', color: 'from-pink-500 to-pink-600' },
  ];

  const socialPosts = [
    {
      id: 1,
      image: 'https://media.licdn.com/dms/image/v2/D4D22AQHEtaZVwWp28w/feedshare-shrink_800/B4DZj8ZAZNH0Ag-/0/1756581077133?e=2147483647&v=beta&t=qMbEdtEspHUBGvrMPfwNtpSrNsBfaL7iEbG2k2kcF_o',
      title: 'SMIT Entrance Exam 2026 - Registrations Open',
      content: 'Are you ready to step into the future of IT? Apply online for the SMIT Entrance Exam 2026 and secure your spot in Pakistan\'s largest free IT training program. Visit www.saylanimit.com to register now!',
      likes: '2.4K',
      comments: '142',
      platform: 'Facebook'
    },
    {
      id: 2,
      image: 'https://media.licdn.com/dms/image/v2/D4D22AQGM0iwE9PWbPA/feedshare-shrink_800/feedshare-shrink_800/0/1732281902954?e=2147483647&v=beta&t=5-Hzqyzqlr9Y5hrXTTq87Ci0syIxmqZcAX3RCqukGjM',
      title: 'New Batch Registration - Web & Mobile App Development',
      content: 'Alhamdulillah! SMIT has successfully completed registration for the new Batch of Web and Mobile App Development. Congratulations to all selected candidates! Orientation classes will begin soon.',
      likes: '3.1K',
      comments: '256',
      platform: 'Facebook'
    },
    {
      id: 3,
      image: 'https://i.ytimg.com/vi/JOnC2yRKZ1E/hqdefault.jpg',
      title: 'Student Success Stories - Building Pakistan\'s Tech Future',
      content: 'Our students are now working at top tech companies worldwide and launching successful freelancing careers. Join SMIT and transform your life through IT education. Admissions are open for all campuses!',
      likes: '1.8K',
      comments: '98',
      platform: 'Facebook'
    },
  ];

  return (
    <div className="overflow-hidden">
      {/* ========== HERO SECTION ========== */}
      <section className="relative bg-white pt-24 pb-20 md:pt-32 md:pb-32 overflow-hidden">
        {/* Clean Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-white to-green-50" />
        <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-blue-100/30 to-transparent" />
        <div className="absolute -bottom-32 -left-32 w-96 h-96 bg-green-100/30 rounded-full blur-3xl" />

        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white px-6 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider mb-8 shadow-lg shadow-blue-500/25">
              <Sparkles size={14} /> SMIT Connect Portal 2026
            </div>

            {/* Main Heading */}
            <h1 className="text-4xl sm:text-5xl md:text-7xl font-display font-black text-gray-900 leading-[1.05] tracking-tight mb-8">
              Student Admissions &<br />
              <span className="bg-gradient-to-r from-smit-blue to-smit-green bg-clip-text text-transparent">Leave Management</span>
            </h1>

            {/* Subheading */}
            <p className="text-gray-600 text-lg md:text-xl mb-12 max-w-2xl mx-auto font-medium leading-relaxed">
              A web-based platform for managing student admissions, course listings, and leave requests with role-based access for Students and Admins.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-20">
              <Link to="/login" className="w-full sm:w-auto px-10 py-5 text-sm sm:text-base flex items-center justify-center gap-3 text-white font-bold tracking-wider uppercase shadow-2xl shadow-blue-500/30 hover:shadow-blue-500/50 hover:-translate-y-1 transition-all duration-300 bg-gradient-to-r from-smit-blue to-smit-blue-dark rounded-xl">
                STUDENT LOGIN / SIGNUP <ArrowRight size={20} />
              </Link>
              <Link to="/courses" className="w-full sm:w-auto px-10 py-5 text-sm sm:text-base flex items-center justify-center gap-3 font-bold tracking-wider uppercase bg-white text-smit-blue border-2 border-smit-blue rounded-xl hover:bg-smit-blue hover:text-white transition-all duration-300 shadow-lg hover:shadow-xl hover:-translate-y-1">
                BROWSE COURSES
              </Link>
            </div>

            {/* Feature Highlights */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 max-w-5xl mx-auto px-4 lg:px-0">
              {[
                { icon: Users, label: 'Student Portal', desc: 'Apply & track' },
                { icon: ShieldCheck, label: 'Admin Panel', desc: 'Manage all' },
                { icon: FileText, label: 'Leave System', desc: 'Submit requests' },
                { icon: BookOpen, label: 'Course Mgmt', desc: 'Add & edit' },
              ].map((item, i) => {
                const Icon = item.icon;
                return (
                  <div key={i} className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300 group hover:-translate-y-1">
                    <div className="w-12 h-12 bg-gradient-to-br from-smit-blue to-smit-blue-dark rounded-xl flex items-center justify-center text-white mx-auto mb-3 group-hover:scale-110 transition-transform">
                      <Icon size={24} />
                    </div>
                    <div className="font-bold text-gray-900 text-sm">{item.label}</div>
                    <div className="text-xs text-gray-500 mt-1">{item.desc}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ========== STATS SECTION ========== */}
      <section className="relative -mt-16 sm:-mt-20 z-20 px-6">
        <div className="container mx-auto max-w-6xl">
          <div className="bg-white rounded-3xl p-10 md:p-16 shadow-2xl border border-gray-100 flex flex-col md:flex-row items-center justify-between gap-12">
            {[
              { label: 'Total Courses', value: courses.length.toString() || '40+', icon: BookOpen },
              { label: 'Registered Students', value: '1,240+', icon: Users },
              { label: 'Pending Applications', value: '12', icon: FileText },
              { label: 'Active Admins', value: '5+', icon: ShieldCheck },
            ].map((stat, i) => {
              const Icon = stat.icon;
              return (
                <div key={i} className="text-center group flex-1 w-full">
                  <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center text-white mx-auto mb-4 group-hover:scale-110 transition-transform duration-300 shadow-lg shadow-blue-500/25">
                    <Icon size={28} />
                  </div>
                  <div className="text-4xl md:text-5xl font-display font-black bg-gradient-to-r from-smit-blue to-smit-green bg-clip-text text-transparent mb-2 tracking-tight">{stat.value}</div>
                  <div className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">{stat.label}</div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ========== FEATURES SECTION ========== */}
      <section className="bg-gray-50 pt-32 pb-24">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-3xl mx-auto mb-20">
            <span className="inline-block bg-smit-blue text-white text-xs font-bold uppercase tracking-widest px-5 py-2 rounded-full mb-5">System Features</span>
            <h2 className="text-3xl md:text-5xl font-display font-black text-gray-900 leading-tight">
              Complete <span className="bg-gradient-to-r from-smit-blue to-smit-green bg-clip-text text-transparent">Management System</span>
            </h2>
            <p className="text-gray-600 mt-4 text-lg">Everything you need to manage admissions, courses, and leave requests efficiently.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 sm:gap-10">
            {features.map((f, i) => {
              const Icon = f.icon;
              return (
                <div key={i} className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 hover:shadow-2xl transition-all duration-500 group hover:-translate-y-2">
                  <div className={`w-16 h-16 mb-6 bg-gradient-to-br ${f.color} rounded-2xl flex items-center justify-center text-white group-hover:scale-110 transition-transform duration-300 shadow-lg`}>
                    <Icon size={30} />
                  </div>
                  <h4 className="font-display font-black text-xl text-gray-900 mb-2">{f.title}</h4>
                  <p className="text-gray-500 font-medium leading-relaxed">{f.sub}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ========== COURSES SECTION ========== */}
      <section className="bg-gray-50 py-24 md:py-32">
        <div className="max-w-7xl mx-auto px-6">
          {/* Section Header */}
          <div className="text-center mb-12">
            <h2 className="text-4xl md:text-5xl font-display font-black text-gray-900">
              Browse Our <span className="text-smit-blue">Top Courses</span>
            </h2>
          </div>

          {/* Category Tabs */}
          <div className="flex flex-wrap justify-center gap-3 mb-16">
            {tabs.map((tab) => (
              <button key={tab} onClick={() => setActiveTab(tab)}
                className={`px-6 py-3 rounded-xl text-sm font-bold whitespace-nowrap transition-all tracking-wide flex items-center gap-2 ${
                  activeTab === tab
                    ? 'bg-smit-blue text-white shadow-lg shadow-blue-500/25'
                    : 'bg-white text-gray-500 hover:bg-gray-100 border border-gray-200'
                }`}
              >
                {tab === 'Admissions Open' && <Sparkles size={16} />}
                {tab}
              </button>
            ))}
          </div>

          {/* Courses Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {isLoading ? (
              <div className="col-span-full py-20 flex justify-center"><Loader2 className="animate-spin text-smit-blue" size={40} /></div>
            ) : filteredCourses.length > 0 ? (
              filteredCourses.map(course => (
                <div key={course.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-xl transition-all duration-300 group flex flex-col">
                  {/* Course Image */}
                  <div className="relative aspect-[16/10] overflow-hidden bg-gray-100">
                    {course.isOpen && (
                      <div className="absolute top-4 right-4 z-10">
                        <div className="relative">
                          <div className="bg-red-600 text-white text-[10px] font-black uppercase tracking-wider py-1 px-3 rounded-sm">
                            Admission
                          </div>
                          <div className="bg-yellow-400 text-red-700 text-[10px] font-black uppercase tracking-wider py-0.5 px-3 -mt-1 ml-4 rounded-sm">
                            Open
                          </div>
                        </div>
                      </div>
                    )}
                    <img src={course.image_url || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=600&q=80'} alt={course.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  </div>

                  {/* Course Content */}
                  <div className="p-6 flex flex-col flex-grow">
                    <h3 className="font-display font-bold text-lg text-gray-900 mb-2 leading-snug group-hover:text-smit-blue transition-colors">
                      {course.title}
                    </h3>
                    <p className="text-gray-500 text-sm mb-6 line-clamp-2 leading-relaxed flex-grow">
                      {course.description}
                    </p>

                    {/* Footer: Enroll Button + Duration */}
                    <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                      <Link to="/courses" className="bg-smit-blue hover:bg-smit-blue-dark text-white px-6 py-2.5 rounded-full text-sm font-bold transition-all">
                        Enroll Now
                      </Link>
                      <div className="text-right">
                        <div className="text-xs text-gray-400 font-medium">Duration</div>
                        <div className="text-gray-900 font-bold text-sm">{course.duration}</div>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-full py-16 text-center bg-white rounded-2xl border border-dashed border-gray-300">
                <p className="font-bold text-gray-500">No courses are available right now.</p>
                <p className="text-sm text-gray-400 mt-1">Admin will add new courses soon.</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ========== HOW IT WORKS ========== */}
      <section className="bg-gray-50 py-24 md:py-32">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="inline-block bg-smit-blue text-white text-xs font-bold uppercase tracking-widest px-5 py-2 rounded-full mb-5">How It Works</span>
            <h2 className="text-3xl md:text-5xl font-display font-black text-gray-900">
              Simple <span className="bg-gradient-to-r from-smit-blue to-smit-green bg-clip-text text-transparent">3-Step Process</span>
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { step: '01', title: 'Apply Online', desc: 'Browse courses and submit your application through the enrollment form.', icon: BookOpen },
              { step: '02', title: 'Admin Review', desc: 'Admin reviews your application and approves it if eligible.', icon: ShieldCheck },
              { step: '03', title: 'Start Learning', desc: 'Once approved, signup with your CNIC & Roll Number to access the student portal.', icon: GraduationCap },
            ].map((item, i) => {
              const Icon = item.icon;
              return (
                <div key={i} className="relative bg-white rounded-3xl p-8 shadow-sm border border-gray-100 hover:shadow-xl transition-all duration-300">
                  <div className="absolute -top-4 -left-4 w-12 h-12 bg-gradient-to-br from-smit-blue to-smit-blue-dark rounded-xl flex items-center justify-center text-white font-black text-sm shadow-lg">
                    {item.step}
                  </div>
                  <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center text-smit-blue mb-6 mt-4">
                    <Icon size={32} />
                  </div>
                  <h3 className="font-display font-bold text-xl text-gray-900 mb-3">{item.title}</h3>
                  <p className="text-gray-500 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ========== LATEST UPDATES / NEWS SECTION ========== */}
      <section className="bg-gray-50 py-24 md:py-32">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-16">
            <div>
              <span className="inline-block bg-smit-blue text-white text-xs font-bold uppercase tracking-widest px-5 py-2 rounded-full mb-5">Latest Updates</span>
              <h2 className="text-3xl md:text-5xl font-display font-black text-gray-900">
                 News & <span className="bg-gradient-to-r from-smit-blue to-smit-green bg-clip-text text-transparent">Announcements</span>
              </h2>
              <p className="text-gray-600 mt-4 text-lg max-w-2xl">Stay updated with the latest developments, new course launches, and student success stories from SMIT.</p>
            </div>
            <a href="https://www.facebook.com/saylani.smit" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-smit-blue font-bold hover:underline shrink-0">
              View All on Facebook <ExternalLink size={18} />
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {socialPosts.map((post, i) => (
              <div key={post.id} className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-xl transition-all duration-500 group flex flex-col">
                {/* Image Section */}
                <div className="relative aspect-[4/3] overflow-hidden">
                  <img src={post.image} alt={post.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                  <div className="absolute top-4 left-4">
                    <span className="bg-white/90 backdrop-blur-sm text-smit-blue text-[10px] font-bold uppercase tracking-wider px-3 py-1.5 rounded-full shadow-sm">
                      {post.platform}
                    </span>
                  </div>
                </div>

                {/* Content Section */}
                <div className="p-6 flex flex-col flex-grow">
                  {/* Date & Meta */}
                  <div className="flex items-center gap-2 text-xs text-gray-400 mb-3">
                    <span className="font-medium text-smit-blue">SMIT Official</span>
                    <span>•</span>
                    <span>{i === 0 ? '2 days ago' : i === 1 ? '5 days ago' : '1 week ago'}</span>
                  </div>

                  {/* Title */}
                  <h4 className="font-display font-bold text-lg text-gray-900 mb-3 leading-snug group-hover:text-smit-blue transition-colors">
                    {post.title}
                  </h4>

                  {/* Description */}
                  <p className="text-gray-600 text-sm leading-relaxed mb-6 flex-grow line-clamp-3">
                    {post.content}
                  </p>

                  {/* Footer Actions */}
                  <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                    <div className="flex items-center gap-4 text-xs text-gray-500">
                      <span className="flex items-center gap-1.5 hover:text-smit-blue transition-colors cursor-pointer">
                        <Star size={14} className="text-smit-blue fill-current" /> {post.likes}
                      </span>
                      <span className="flex items-center gap-1.5 hover:text-smit-blue transition-colors cursor-pointer">
                        💬 {post.comments}
                      </span>
                    </div>
                    <button className="text-smit-blue hover:text-smit-blue-dark transition-colors">
                      <ExternalLink size={18} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========== FINAL CTA ========== */}
      <section className="bg-gradient-to-br from-smit-navy via-smit-blue-dark to-smit-navy py-24 md:py-32 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-full h-full bg-gradient-to-l from-smit-blue/20 to-transparent" />
        <div className="absolute -bottom-32 -left-32 w-96 h-96 bg-smit-green/10 rounded-full blur-3xl" />

        <div className="max-w-7xl mx-auto px-6 text-center relative z-10">
          <h2 className="text-3xl md:text-6xl font-display font-black text-white mb-8 tracking-tight">
            Ready to Get <br className="hidden sm:block" />
            <span className="bg-gradient-to-r from-smit-green to-green-400 bg-clip-text text-transparent">Started?</span>
          </h2>
          <p className="text-blue-200/80 text-lg md:text-xl mb-12 max-w-2xl mx-auto font-medium leading-relaxed">
            Apply for courses, manage leave requests, and track your progress. Admin approval required for enrollment.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
            <Link to="/login" className="w-full sm:w-auto px-12 py-5 text-base font-black tracking-wider uppercase hover:shadow-green-500/40 shadow-2xl transition-all bg-gradient-to-r from-smit-green to-green-500 text-white rounded-xl hover:-translate-y-1">
              Student Login / Signup
            </Link>
            <Link to="/courses" className="w-full sm:w-auto px-12 py-5 rounded-xl text-base font-black tracking-wider uppercase border-2 border-white/30 text-white hover:bg-white/10 transition-all">
              Browse Courses
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
