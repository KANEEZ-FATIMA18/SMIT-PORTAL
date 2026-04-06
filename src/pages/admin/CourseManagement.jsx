import { useState, useEffect } from 'react';
import { Plus, Edit2, X, Loader2, Trash2, UploadCloud, Image as ImageIcon } from 'lucide-react';
import toast from 'react-hot-toast';
import { supabase } from '../../lib/supabase';

export default function CourseManagement() {
  const [courses, setCourses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [isUploading, setIsUploading] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    isOpen: true,
    category: 'Development',
    image_url: '',
    duration: ''
  });

  const categories = ['Development', 'Designing', 'Networking', 'Blockchain', 'Vocational Training Courses'];

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    setIsLoading(true);
    const { data, error } = await supabase.from('courses').select('*').order('created_at', { ascending: false });
    if (error) {
      toast.error('Failed to fetch courses');
    } else {
      setCourses(data || []);
    }
    setIsLoading(false);
  };

  const handleEdit = (course) => {
    setEditingCourse(course);
    setFormData({
      title: course.title,
      description: course.description,
      isOpen: course.isOpen,
      category: course.category,
      image_url: course.image_url || '',
      duration: course.duration
    });
    setImagePreview(course.image_url || null);
    setImageFile(null);
    setIsModalOpen(true);
  };

  const handleAdd = () => {
    setEditingCourse(null);
    setFormData({
      title: '',
      description: '',
      isOpen: true,
      category: 'Development',
      image_url: '',
      duration: ''
    });
    setImagePreview(null);
    setImageFile(null);
    setIsModalOpen(true);
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this course?')) return;
    
    setIsDeleting(true);
    const { error } = await supabase.from('courses').delete().eq('id', id);
    if (error) {
      toast.error('Error deleting course');
    } else {
      toast.success('Course deleted');
      fetchCourses();
    }
    setIsDeleting(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setIsUploading(true);

    try {
      let imageUrl = formData.image_url;

      // Upload image if new file selected
      if (imageFile) {
        const fileExt = imageFile.name.split('.').pop();
        const fileName = `courses/${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExt}`;
        
        const { error: uploadError } = await supabase.storage
          .from('Images')
          .upload(fileName, imageFile);

        if (uploadError) throw uploadError;

        const { data } = supabase.storage.from('Images').getPublicUrl(fileName);
        imageUrl = data.publicUrl;
      }

      const courseData = {
        title: formData.title,
        description: formData.description,
        isOpen: formData.isOpen,
        category: formData.category,
        image_url: imageUrl,
        duration: formData.duration
      };

      if (editingCourse) {
        const { error } = await supabase
          .from('courses')
          .update(courseData)
          .eq('id', editingCourse.id);
        if (error) throw error;
        toast.success('Course updated successfully');
      } else {
        const { error } = await supabase
          .from('courses')
          .insert([courseData]);
        if (error) throw error;
        toast.success('New course added');
      }
      setIsModalOpen(false);
      setImageFile(null);
      setImagePreview(null);
      fetchCourses();
    } catch (err) {
      toast.error(err.message || 'Operation failed');
    } finally {
      setIsLoading(false);
      setIsUploading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-gray-200 pb-6">
        <div>
          <h1 className="text-2xl font-display font-bold text-gray-900">Course Management</h1>
          <p className="text-gray-500 text-sm mt-1">Manage all SMI-T educational programs</p>
        </div>
        <button onClick={handleAdd} className="mt-4 sm:mt-0 btn-smit px-5 py-2.5 text-sm flex items-center gap-2">
          <Plus size={18} /> Add New Course
        </button>
      </div>

      {/* Table */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden min-h-[400px]">
        {isLoading && !isModalOpen ? (
          <div className="flex items-center justify-center h-64">
            <Loader2 className="animate-spin text-smit-blue" size={32} />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-4 font-bold text-gray-700 text-xs uppercase tracking-wider">Course</th>
                  <th className="px-6 py-4 font-bold text-gray-700 text-xs uppercase tracking-wider">Category</th>
                  <th className="px-6 py-4 font-bold text-gray-700 text-xs uppercase tracking-wider">Duration</th>
                  <th className="px-6 py-4 font-bold text-gray-700 text-xs uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 font-bold text-gray-700 text-xs uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {courses.length > 0 ? (
                  courses.map((course) => (
                    <tr key={course.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <img src={course.image_url || 'https://via.placeholder.com/40'} className="w-10 h-10 rounded-lg object-cover bg-gray-100" />
                          <div>
                            <div className="font-semibold text-gray-900 line-clamp-1">{course.title}</div>
                            <div className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">ID: {course.id}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-gray-600 font-medium">{course.category}</td>
                      <td className="px-6 py-4 text-gray-600">{course.duration}</td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                          course.isOpen
                            ? 'bg-green-100 text-green-700'
                            : 'bg-red-100 text-red-700'
                        }`}>
                          {course.isOpen ? 'Open' : 'Closed'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button onClick={() => handleEdit(course)} className="p-2 rounded-lg bg-smit-blue/10 text-smit-blue hover:bg-smit-blue hover:text-white transition-colors">
                            <Edit2 size={14} />
                          </button>
                          <button onClick={() => handleDelete(course.id)} className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-600 hover:text-white transition-colors">
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="px-6 py-20 text-center text-gray-400">
                      No courses found. Build your first course now!
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Edit/Add Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-10 overflow-y-auto">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => !isLoading && setIsModalOpen(false)} />
          <div className="relative bg-white w-full max-w-2xl rounded-2xl shadow-2xl animate-in zoom-in-95 overflow-hidden my-8">
            <div className="flex items-center justify-between p-6 border-b border-gray-200 bg-gray-50/50 sticky top-0 z-10">
              <h2 className="font-display font-bold text-lg text-gray-900">
                {editingCourse ? 'Edit Program Excellence' : 'Register New Program'}
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-700 bg-white p-2 rounded-lg border border-gray-200 transition-colors">
                <X size={18} />
              </button>
            </div>

            <div className="overflow-y-auto max-h-[calc(90vh-120px)]">
              <form onSubmit={handleSubmit} className="p-8 grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-2">Course Title *</label>
                <input required type="text" value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} className="input-field" placeholder="e.g. Web and Mobile App Development" />
              </div>

              <div className="md:col-span-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-2">Description *</label>
                <textarea required rows="3" value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} className="input-field py-3" placeholder="Brief program overview..." />
              </div>

              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-2">Category *</label>
                <select value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })} className="input-field">
                  {categories.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-2">Duration *</label>
                <input required type="text" value={formData.duration} onChange={e => setFormData({ ...formData, duration: e.target.value })} className="input-field" placeholder="e.g. 6 Months" />
              </div>

              <div className="md:col-span-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-2">
                  Banner Image {editingCourse ? '(Leave empty to keep current)' : '*'}
                </label>
                <div className="space-y-3">
                  {/* Image Preview */}
                  {imagePreview && (
                    <div className="relative w-full h-48 rounded-xl overflow-hidden border-2 border-gray-200">
                      <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => { setImagePreview(null); setImageFile(null); }}
                        className="absolute top-2 right-2 bg-red-500 text-white p-1.5 rounded-lg hover:bg-red-600 transition-colors"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  )}

                  {/* Upload Area */}
                  <div className="relative border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-smit-blue transition-colors cursor-pointer bg-gray-50 group">
                    <input
                      type="file"
                      onChange={handleImageChange}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      accept="image/*"
                    />
                    <ImageIcon className="mx-auto text-gray-400 group-hover:text-smit-blue transition-colors" size={32} />
                    <div className="mt-2 text-sm font-medium text-gray-600 group-hover:text-smit-blue">
                      {imageFile ? imageFile.name : 'Click to upload course banner'}
                    </div>
                    <div className="text-xs text-gray-400 mt-1">PNG, JPG, WEBP (Max 5MB)</div>
                  </div>
                </div>
              </div>

              <div className="md:col-span-2 flex items-center gap-3 bg-gray-50 p-4 rounded-xl border border-gray-100">
                <input type="checkbox" id="isOpen" checked={formData.isOpen} onChange={e => setFormData({ ...formData, isOpen: e.target.checked })} className="w-5 h-5 accent-smit-blue rounded border-gray-300" />
                <label htmlFor="isOpen" className="text-sm font-bold text-gray-700 cursor-pointer">Set as "Admissions Open"</label>
              </div>

              <div className="md:col-span-2 flex justify-end gap-3 pt-6 border-t border-gray-100 mt-2 sticky bottom-0 bg-white pb-2">
                <button type="button" disabled={isLoading} onClick={() => setIsModalOpen(false)} className="px-6 py-2.5 rounded-xl font-bold text-gray-500 hover:bg-gray-100 transition-all text-sm uppercase tracking-widest">Cancel</button>
                <button type="submit" disabled={isLoading || isUploading} className="btn-smit px-8 py-2.5 text-sm flex items-center justify-center gap-2">
                  {isLoading || isUploading ? <Loader2 className="animate-spin" size={18} /> : (editingCourse ? 'UPDATE PROGRAM' : 'CREATE PROGRAM')}
                </button>
              </div>
            </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
