
import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { AppState, DEFAULT_STATE, Subject, WeeklyConfig, WeeklyExamSchedule } from './types';
import { EXAM_DATABASE, GENERAL_SUBJECTS, SOURCE_MAP, DAY_NAMES, SUBJECT_TEMPLATES } from './constants';

// --- Icons ---
const Icons = {
  Trash: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>,
  User: () => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,
  Calendar: () => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/></svg>,
  Book: () => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>,
  Plus: () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>,
  Save: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>,
  Eye: () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>,
  Refresh: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/></svg>,
  Check: () => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>,
  Copy: () => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>,
  Sparkles: () => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg>,
  Download: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>,
  Upload: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/></svg>,
  Briefcase: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="14" x="2" y="7" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>
};

// --- Reusable UI Components ---

const InputGroup: React.FC<{ label: string; icon?: React.ReactNode; children: React.ReactNode }> = ({ label, icon, children }) => (
  <div className="mb-4">
    <label className="block text-sm font-medium text-gray-700 mb-1.5 flex items-center gap-2">
      {icon && <span className="text-primary-500">{icon}</span>}
      {label}
    </label>
    <div className="relative">
      {children}
    </div>
  </div>
);

const StyledInput = (props: React.InputHTMLAttributes<HTMLInputElement>) => (
  <input 
    {...props} 
    className={`w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl focus:border-primary-500 focus:ring-2 focus:ring-primary-100 focus:outline-none transition-all duration-200 placeholder-gray-400 text-gray-800 ${props.className}`} 
  />
);

const StyledSelect = (props: React.SelectHTMLAttributes<HTMLSelectElement>) => (
  <select 
    {...props} 
    className={`w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl focus:border-primary-500 focus:ring-2 focus:ring-primary-100 focus:outline-none transition-all duration-200 text-gray-800 appearance-none bg-[url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22292.4%22%20height%3D%22292.4%22%3E%3Cpath%20fill%3D%22%236b7280%22%20d%3D%22M287%2069.4a17.6%2017.6%200%200%200-13-5.4H18.4c-5%200-9.3%201.8-12.9%205.4A17.6%2017.6%200%200%200%200%2082.2c0%205%201.8%209.3%205.4%2012.9l128%20127.9c3.6%203.6%207.8%205.4%2012.8%205.4s9.2-1.8%2012.8-5.4L287%2095c3.5-3.5%205.4-7.8%205.4-12.8%200-5-1.9-9.2-5.5-12.8z%22%2F%3E%3C%2Fsvg%3E')] bg-[length:12px] bg-[right_1rem_center] bg-no-repeat ${props.className}`} 
  />
);

const Card: React.FC<{ title?: React.ReactNode; action?: React.ReactNode; children: React.ReactNode; className?: string }> = ({ title, action, children, className }) => (
  <div className={`bg-white rounded-2xl shadow-card border border-gray-100 overflow-hidden ${className}`}>
    {(title || action) && (
      <div className="px-6 py-4 border-b border-gray-50 flex justify-between items-center bg-gray-50/50">
        {title && <h3 className="font-bold text-lg text-gray-800 flex items-center gap-2">{title}</h3>}
        {action && <div>{action}</div>}
      </div>
    )}
    <div className="p-6">
      {children}
    </div>
  </div>
);

// --- Subject Component ---

const SubjectCard: React.FC<{
  subject: Subject;
  index: number;
  onUpdate: (id: string, field: keyof Subject, value: any) => void;
  onRemove: (id: string) => void;
  onUpdateWeek: (subjectId: string, weekIndex: number, type: 'classDays' | 'forcedDays', day: string, checked: boolean) => void;
}> = ({ subject, index, onUpdate, onRemove, onUpdateWeek }) => {
  const isGeneral = useMemo(() => GENERAL_SUBJECTS.some(g => subject.name.includes(g)), [subject.name]);
  
  const sourceOptions = useMemo(() => {
    const key = Object.keys(SOURCE_MAP).find(k => subject.name.includes(k)) || "default";
    return SOURCE_MAP[key];
  }, [subject.name]);

  return (
    <div className="group bg-white rounded-2xl shadow-card border border-gray-100 hover:shadow-soft transition-all duration-300 mb-6 overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 bg-gradient-to-r from-gray-50 to-white border-b border-gray-100 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-primary-100 text-primary-600 flex items-center justify-center font-bold text-sm">
            {index + 1}
          </div>
          <h3 className="font-bold text-lg text-gray-800">{subject.name || `درس ${index + 1}`}</h3>
        </div>
        <button 
          onClick={() => onRemove(subject.id)}
          className="text-gray-400 hover:text-red-500 hover:bg-red-50 p-2 rounded-lg transition-colors"
          title="حذف درس"
        >
          <Icons.Trash />
        </button>
      </div>

      <div className="p-6">
        {/* Main Inputs Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 mb-6">
          <div className="md:col-span-3">
            <InputGroup label="نام درس" icon={<Icons.Book />}>
              <StyledInput
                list={`list_${subject.id}`}
                value={subject.name}
                onChange={(e) => onUpdate(subject.id, 'name', e.target.value)}
                placeholder="انتخاب یا تایپ..."
              />
              <datalist id={`list_${subject.id}`}>
                 <option value="زیست شناسی" />
                 <option value="فیزیک" />
                 <option value="شیمی" />
                 <option value="ریاضیات" />
                 <option value="زمین شناسی" />
                 <option value="ادبیات فارسی" />
                 <option value="عربی" />
                 <option value="دین و زندگی" />
                 <option value="زبان انگلیسی" />
              </datalist>
            </InputGroup>
          </div>
          <div className="md:col-span-5">
            <InputGroup label="بودجه‌بندی (مبحث)" icon={<Icons.Sparkles />}>
              <StyledInput
                value={subject.topic}
                onChange={(e) => onUpdate(subject.id, 'topic', e.target.value)}
                className="bg-gray-50 text-gray-600"
                placeholder="خودکار پر می‌شود..."
              />
            </InputGroup>
          </div>
          <div className="md:col-span-4">
            <InputGroup label="منبع مطالعه">
              <StyledSelect
                value={subject.source}
                onChange={(e) => onUpdate(subject.id, 'source', e.target.value)}
              >
                 {sourceOptions.map((opt, i) => <option key={i} value={opt}>{opt}</option>)}
                 <option value="سایر">سایر</option>
              </StyledSelect>
            </InputGroup>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 mb-8">
           <div className="bg-blue-50/50 p-4 rounded-xl border border-blue-100">
             <label className="text-xs font-bold text-blue-800 mb-1 block">
               {isGeneral ? "تعداد تمرین (تشریحی)" : "تعداد تست"}
             </label>
             <input 
                type="number"
                value={subject.totalTests}
                onChange={(e) => onUpdate(subject.id, 'totalTests', parseInt(e.target.value) || 0)}
                className="w-full bg-transparent text-xl font-bold text-blue-600 outline-none"
             />
           </div>
           <div className="bg-indigo-50/50 p-4 rounded-xl border border-indigo-100">
             <label className="text-xs font-bold text-indigo-800 mb-1 block">پارت آموزشی (کل)</label>
             <input 
                type="number"
                value={subject.totalLearnParts}
                onChange={(e) => onUpdate(subject.id, 'totalLearnParts', parseInt(e.target.value) || 0)}
                className="w-full bg-transparent text-xl font-bold text-indigo-600 outline-none"
             />
           </div>
           <div className="bg-purple-50/50 p-4 rounded-xl border border-purple-100">
             <label className="text-xs font-bold text-purple-800 mb-1 block">پارت کلاس (هفتگی)</label>
             <input 
                type="number" 
                value={subject.classPartCount}
                onChange={(e) => onUpdate(subject.id, 'classPartCount', parseInt(e.target.value) || 0)}
                className="w-full bg-transparent text-xl font-bold text-purple-600 outline-none"
             />
           </div>
        </div>

        {/* Weekly Settings */}
        <div className="border-t border-gray-100 pt-6">
          <label className="flex items-center gap-2 text-sm font-bold text-gray-700 mb-4">
            <Icons.Calendar />
            زمان‌بندی هفتگی
          </label>
          <div className="space-y-4">
            {subject.weeklySettings.map((week, wIdx) => (
               <div key={wIdx} className="flex flex-col md:flex-row gap-4 p-4 rounded-xl bg-gray-50 border border-gray-100">
                  <div className="w-16 flex-shrink-0 flex items-center justify-center border-l border-gray-200 ml-2">
                    <span className="text-xs font-bold text-gray-500 bg-white px-2 py-1 rounded shadow-sm">هفته {week.week}</span>
                  </div>
                  
                  <div className="flex-1">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Class Days */}
                      <div>
                        <span className="text-xs font-semibold text-primary-600 block mb-2">روزهای کلاس</span>
                        <div className="flex flex-wrap gap-1.5">
                          {DAY_NAMES.map(day => (
                            <label key={`c_${day}`} className="cursor-pointer">
                              <input 
                                type="checkbox" 
                                className="hidden pill-checkbox"
                                checked={week.classDays.includes(day)}
                                onChange={(e) => onUpdateWeek(subject.id, wIdx, 'classDays', day, e.target.checked)}
                              />
                              <div className="px-3 py-1 text-xs border border-gray-200 rounded-full text-gray-500 bg-white hover:bg-gray-100 transition-all select-none">
                                {day}
                              </div>
                            </label>
                          ))}
                        </div>
                      </div>
                      
                      {/* Forced Days */}
                      <div>
                        <span className="text-xs font-semibold text-amber-600 block mb-2">روزهای اجباری (مرور/تست)</span>
                        <div className="flex flex-wrap gap-1.5">
                          {DAY_NAMES.map(day => (
                            <label key={`f_${day}`} className="cursor-pointer">
                              <input 
                                type="checkbox" 
                                className="hidden pill-checkbox-accent"
                                checked={week.forcedDays.includes(day)}
                                onChange={(e) => onUpdateWeek(subject.id, wIdx, 'forcedDays', day, e.target.checked)}
                              />
                              <div className="px-3 py-1 text-xs border border-gray-200 rounded-full text-gray-500 bg-white hover:bg-gray-100 transition-all select-none">
                                {day}
                              </div>
                            </label>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
               </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// --- Main App Component ---

export default function App() {
  const [state, setState] = useState<AppState>(DEFAULT_STATE);
  const [showOutput, setShowOutput] = useState(false);
  const [generatedPrompt, setGeneratedPrompt] = useState("");
  const [lastSavedDisplay, setLastSavedDisplay] = useState<string>("");
  const [newSubjectName, setNewSubjectName] = useState("زیست شناسی");
  const [savedProfiles, setSavedProfiles] = useState<Record<string, AppState>>({});

  // Helper to find topic
  const getExamTopic = useCallback((examId: string, grade: string, subjectName: string) => {
    if (examId === 'none') return '';
    const exams = EXAM_DATABASE[grade];
    if (!exams) return '';
    const exam = exams.find(e => e.id === examId);
    if (!exam) return '';

    const foundKey = Object.keys(exam.topics).find(key => subjectName.includes(key));
    return foundKey ? exam.topics[foundKey] : '';
  }, []);

  // --- Auto-Save & Profile Logic ---
  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem('consultantPlanDraft_v3');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Migration support for old save format (partsPerDay -> weeklyCapacities)
        if (parsed.partsPerDay && !parsed.weeklyCapacities) {
           parsed.weeklyCapacities = Array.from({ length: parsed.numWeeks || 2 }, () => parsed.partsPerDay);
           delete parsed.partsPerDay;
        }
        setState(prev => ({ ...prev, ...parsed }));
        if (parsed.lastSaved) setLastSavedDisplay(parsed.lastSaved);
      } catch (e) {
        console.error("Failed to load save", e);
      }
    }
    const savedProfs = localStorage.getItem('consultantProfiles');
    if(savedProfs) {
      try {
        setSavedProfiles(JSON.parse(savedProfs));
      } catch (e) {}
    }
  }, []);

  useEffect(() => {
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    saveTimeoutRef.current = setTimeout(() => {
      const timestamp = new Date().toLocaleTimeString('fa-IR');
      const toSave = { ...state, lastSaved: timestamp };
      localStorage.setItem('consultantPlanDraft_v3', JSON.stringify(toSave));
      setLastSavedDisplay(timestamp);
    }, 1500);
    return () => {
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    };
  }, [state]);

  const saveCurrentProfile = () => {
    const name = prompt("نام پروفایل را وارد کنید (مثلاً: دوازدهم تجربی - علی):", state.studentName || "پروفایل جدید");
    if (!name) return;
    const newProfiles = { ...savedProfiles, [name]: state };
    setSavedProfiles(newProfiles);
    localStorage.setItem('consultantProfiles', JSON.stringify(newProfiles));
    alert("پروفایل با موفقیت ذخیره شد!");
  };

  const loadProfile = (profileName: string) => {
    if (!profileName) return;
    if (savedProfiles[profileName]) {
       if (confirm(`آیا مطمئن هستید که می‌خواهید پروفایل "${profileName}" را بارگذاری کنید؟`)) {
         setState(savedProfiles[profileName]);
       }
    }
  };

  const loadTemplate = (type: 'specialized' | 'full') => {
    if (!confirm("آیا از جایگزینی لیست دروس فعلی با لیست پیش‌فرض مطمئن هستید؟")) return;
    const template = SUBJECT_TEMPLATES[type];
    const newSubjects: Subject[] = template.map(name => {
      const isGeneral = GENERAL_SUBJECTS.some(g => name.includes(g));
      return {
        id: Math.random().toString(36).substr(2, 9),
        name,
        base: state.educationBase,
        source: 'کتاب درسی',
        topic: getExamTopic(state.selectedExamId, state.educationBase, name),
        totalTests: isGeneral ? 20 : state.numWeeks * 80, 
        totalLearnParts: 5,
        classPartCount: 0,
        weeklySettings: Array.from({ length: state.numWeeks }, (_, i) => ({ week: i + 1, classDays: [], forcedDays: [] }))
      };
    });
    setState(prev => ({ ...prev, subjects: newSubjects }));
  };


  // --- Smart Triggers ---
  useEffect(() => {
    const exams = EXAM_DATABASE[state.educationBase] || [];
    const isValid = exams.find(e => e.id === state.selectedExamId);
    
    if (!isValid && state.selectedExamId !== 'none') {
      setState(s => ({ ...s, selectedExamId: 'none' }));
    } else if (state.selectedExamId !== 'none') {
      setState(prev => {
        const updatedSubjects = prev.subjects.map(sub => ({
           ...sub,
           topic: getExamTopic(prev.selectedExamId, prev.educationBase, sub.name) || sub.topic
        }));
        return { ...prev, subjects: updatedSubjects };
      });
    }
  }, [state.educationBase, state.selectedExamId, getExamTopic]);

  const handleExamChange = (newExamId: string) => {
    setState(prev => {
      const updatedSubjects = prev.subjects.map(sub => ({
        ...sub,
        topic: getExamTopic(newExamId, prev.educationBase, sub.name) || sub.topic
      }));
      return { ...prev, selectedExamId: newExamId, subjects: updatedSubjects };
    });
  };

  const handleBaseChange = (newBase: string) => {
     setState(prev => ({ ...prev, educationBase: newBase }));
  };

  const handleWeeksChange = (weeks: number) => {
    const validWeeks = Math.max(1, Math.min(12, weeks));
    setState(prev => {
      const newSchedules = [...prev.examSchedules];
      const newCapacities = [...prev.weeklyCapacities];

      if (validWeeks > newSchedules.length) {
         for (let i = newSchedules.length; i < validWeeks; i++) {
           newSchedules.push({ week: i + 1, examDay: '', reviewDay: '' });
           // Copy the previous week's capacity for the new week
           const lastWeekCap = newCapacities[i-1] ? [...newCapacities[i-1]] : [4,4,4,4,4,6,6];
           newCapacities.push(lastWeekCap);
         }
      } else {
         newSchedules.splice(validWeeks);
         newCapacities.splice(validWeeks);
      }

      const newSubjects = prev.subjects.map(sub => {
         const newSettings = [...sub.weeklySettings];
         if (validWeeks > newSettings.length) {
            for (let i = newSettings.length; i < validWeeks; i++) {
               newSettings.push({ week: i + 1, classDays: [], forcedDays: [] });
            }
         } else {
            newSettings.splice(validWeeks);
         }
         
         const isGeneral = GENERAL_SUBJECTS.some(g => sub.name.includes(g));
         const newTests = !isGeneral ? validWeeks * 80 : sub.totalTests;

         return { ...sub, weeklySettings: newSettings, totalTests: newTests };
      });
      return { ...prev, numWeeks: validWeeks, examSchedules: newSchedules, weeklyCapacities: newCapacities, subjects: newSubjects };
    });
  };

  const addSubject = () => {
    if (!newSubjectName.trim()) return;
    setState(prev => {
      const isGeneral = GENERAL_SUBJECTS.some(g => newSubjectName.includes(g));
      const newSub: Subject = {
        id: Date.now().toString(),
        name: newSubjectName,
        base: prev.educationBase,
        source: 'کتاب درسی',
        topic: getExamTopic(prev.selectedExamId, prev.educationBase, newSubjectName),
        totalTests: isGeneral ? 20 : prev.numWeeks * 80,
        totalLearnParts: 5,
        classPartCount: 0,
        weeklySettings: Array.from({ length: prev.numWeeks }, (_, i) => ({ week: i + 1, classDays: [], forcedDays: [] }))
      };
      return { ...prev, subjects: [...prev.subjects, newSub] };
    });
    // set to a default after add, or keep? Let's reset to first option
    setNewSubjectName("زیست شناسی");
  };

  const updateSubject = (id: string, field: keyof Subject, value: any) => {
    setState(prev => {
      const updated = prev.subjects.map(s => {
        if (s.id !== id) return s;
        const updatedSub = { ...s, [field]: value };
        if (field === 'name') {
           const autoTopic = getExamTopic(prev.selectedExamId, prev.educationBase, value as string);
           if (autoTopic) updatedSub.topic = autoTopic;
        }
        return updatedSub;
      });
      return { ...prev, subjects: updated };
    });
  };

  const updateSubjectWeek = (subjectId: string, weekIndex: number, type: 'classDays' | 'forcedDays', day: string, checked: boolean) => {
     setState(prev => {
       return {
         ...prev,
         subjects: prev.subjects.map(sub => {
           if (sub.id !== subjectId) return sub;
           const newWeeks = [...sub.weeklySettings];
           const currentDays = newWeeks[weekIndex][type];
           if (checked && !currentDays.includes(day)) {
             newWeeks[weekIndex] = { ...newWeeks[weekIndex], [type]: [...currentDays, day] };
           } else if (!checked && currentDays.includes(day)) {
             newWeeks[weekIndex] = { ...newWeeks[weekIndex], [type]: currentDays.filter(d => d !== day) };
           }
           return { ...sub, weeklySettings: newWeeks };
         })
       };
     });
  };

  const removeSubject = (id: string) => {
    setState(prev => ({ ...prev, subjects: prev.subjects.filter(s => s.id !== id) }));
  };

  const resetData = () => {
    if (confirm('آیا مطمئن هستید؟ تمام اطلاعات پاک خواهد شد.')) {
      setState(DEFAULT_STATE);
      localStorage.removeItem('consultantPlanDraft_v3');
      setLastSavedDisplay("");
    }
  };

  const generateOutput = () => {
    const json = JSON.stringify(state, null, 4);
    const examName = EXAM_DATABASE[state.educationBase]?.find(e => e.id === state.selectedExamId)?.label || "آزمون خاصی انتخاب نشده";
    
    const prompt = `
شما مشاور ارشد تحصیلی هستید. لطفاً بر اساس فایل JSON زیر یک برنامه مطالعاتی جامع برای ${state.numWeeks} هفته در قالب جدول Markdown طراحی کنید.

**نکات مهم:**
- آزمون هدف: ${examName} (اگر انتخاب شده باشد، اولویت با مباحث آن است).
- برای هر درس، مبحث (Topic) دقیقاً ذکر شده است، لطفاً برنامه را روی همین مبحث متمرکز کنید.
- تعداد تست‌ها (${state.subjects.filter(s => !GENERAL_SUBJECTS.some(g => s.name.includes(g))).reduce((acc, curr) => acc + curr.totalTests, 0)} مجموع) را در طول هفته پخش کنید.
- برای دروس عمومی (ادبیات، دینی، عربی، زبان) به جای تست، تمرین تشریحی یا ساعت مطالعه در نظر بگیرید.
- روزهای کلاس و اجباری رعایت شود.
- ظرفیت مطالعه روزانه هر هفته در فیلد weeklyCapacities مشخص شده است. لطفاً دقیقاً مطابق آن پارت‌چینی کنید.

\`\`\`json
${json}
\`\`\`
    `;
    setGeneratedPrompt(prompt);
    setShowOutput(true);
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedPrompt);
    alert('کد کپی شد!');
  };

  const currentExams = EXAM_DATABASE[state.educationBase] || [];

  return (
    <div className="min-h-screen font-sans text-gray-800 bg-gray-50/50 pb-24" dir="rtl">
      
      {/* Top Navbar */}
      <nav className="bg-white/80 backdrop-blur-md sticky top-0 z-30 border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 md:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center text-white">
              <Icons.Sparkles />
            </div>
            <h1 className="text-xl font-black text-gray-800 tracking-tight">
              Kanoon<span className="text-primary-600">Planner</span>
            </h1>
          </div>
          <div className="flex items-center gap-4">
             {lastSavedDisplay && (
               <span className="text-xs font-mono text-gray-400 hidden sm:inline-block">
                 ذخیره خودکار: {lastSavedDisplay}
               </span>
             )}
             <button 
               onClick={resetData} 
               className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-all"
               title="شروع مجدد"
             >
               <Icons.Refresh />
             </button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto p-4 md:p-8 space-y-8">

        {/* Hero Section / Profile */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <Card title="۱. مدیریت پروفایل و مشخصات" className="overflow-visible">
               <div className="mb-6 p-4 bg-gray-50 rounded-xl border border-gray-100 flex flex-col md:flex-row gap-4 items-end md:items-center justify-between">
                  <div className="w-full md:w-auto flex-1">
                    <label className="text-xs font-bold text-gray-500 block mb-2">بارگذاری پروفایل سریع (پیش‌فرض)</label>
                    <div className="flex gap-2">
                      <button onClick={() => loadTemplate('specialized')} className="flex-1 px-4 py-2 bg-white border border-gray-200 text-gray-700 text-sm rounded-lg hover:border-primary-500 hover:text-primary-600 transition-all shadow-sm">
                        ۴ درس تخصصی
                      </button>
                      <button onClick={() => loadTemplate('full')} className="flex-1 px-4 py-2 bg-white border border-gray-200 text-gray-700 text-sm rounded-lg hover:border-secondary-500 hover:text-secondary-600 transition-all shadow-sm">
                        ۹ درس کامل (با عمومی)
                      </button>
                    </div>
                  </div>
                  <div className="w-full md:w-auto border-l border-gray-200 pl-4 hidden md:block h-10"></div>
                  <div className="w-full md:w-1/3">
                    <label className="text-xs font-bold text-gray-500 block mb-2">پروفایل‌های ذخیره شده</label>
                    <div className="flex gap-2">
                       <StyledSelect 
                         onChange={(e) => loadProfile(e.target.value)} 
                         value=""
                         className="py-2 text-sm"
                       >
                         <option value="">انتخاب کنید...</option>
                         {Object.keys(savedProfiles).map(name => (
                           <option key={name} value={name}>{name}</option>
                         ))}
                       </StyledSelect>
                       <button onClick={saveCurrentProfile} className="p-2 bg-indigo-100 text-indigo-700 rounded-lg hover:bg-indigo-200 transition-colors" title="ذخیره وضعیت فعلی">
                         <Icons.Save />
                       </button>
                    </div>
                  </div>
               </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-gray-100 pt-6">
                <InputGroup label="نام دانش‌آموز" icon={<Icons.User />}>
                  <StyledInput 
                    value={state.studentName} 
                    onChange={e => setState(s => ({...s, studentName: e.target.value}))}
                    placeholder="مثال: علی رضایی"
                  />
                </InputGroup>
                <InputGroup label="نام مشاور">
                  <StyledInput 
                    value={state.consultantName} 
                    onChange={e => setState(s => ({...s, consultantName: e.target.value}))}
                  />
                </InputGroup>
                <InputGroup label="پایه تحصیلی">
                   <StyledSelect 
                     value={state.educationBase} 
                     onChange={e => handleBaseChange(e.target.value)}
                   >
                     <option value="12">دوازدهم تجربی</option>
                     <option value="11">یازدهم تجربی</option>
                     <option value="10">دهم تجربی</option>
                   </StyledSelect>
                </InputGroup>
                <InputGroup label="طول برنامه (هفته)">
                   <StyledInput 
                     type="number" min="1" max="12"
                     value={state.numWeeks} 
                     onChange={e => handleWeeksChange(parseInt(e.target.value) || 1)}
                   />
                </InputGroup>
              </div>

              {/* Exam Selector Banner */}
              <div className="mt-6 bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-100 p-5 rounded-xl flex flex-col md:flex-row gap-4 items-center">
                 <div className="flex-1 w-full">
                    <label className="block text-amber-800 font-bold mb-2 flex items-center gap-2">
                       <Icons.Calendar />
                       انتخاب آزمون قلم‌چی
                    </label>
                    <div className="relative">
                      <StyledSelect 
                        value={state.selectedExamId}
                        onChange={(e) => handleExamChange(e.target.value)}
                        className="border-amber-200 focus:border-amber-500 focus:ring-amber-200"
                      >
                        <option value="none">-- برنامه شخصی (بدون آزمون) --</option>
                        {currentExams.map(exam => (
                          <option key={exam.id} value={exam.id}>{exam.label}</option>
                        ))}
                      </StyledSelect>
                    </div>
                 </div>
                 <div className="text-xs text-amber-700/80 md:w-1/3 leading-relaxed">
                   با انتخاب آزمون، مباحث درس‌ها به صورت هوشمند طبق بودجه‌بندی کانون تنظیم می‌شود.
                 </div>
              </div>
            </Card>

            <Card title="۲. ظرفیت و تقویم">
               <div className="mb-8">
                 <label className="text-sm font-bold text-gray-700 mb-3 block">ظرفیت مطالعه روزانه (تعداد پارت):</label>
                 <div className="space-y-4">
                  {state.weeklyCapacities.map((weekCaps, weekIdx) => (
                    <div key={weekIdx} className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
                      <div className="text-xs font-bold text-primary-600 mb-2">هفته {weekIdx + 1}</div>
                      <div className="grid grid-cols-7 gap-2">
                       {DAY_NAMES.map((day, i) => (
                         <div key={i} className="flex flex-col items-center">
                           <span className="text-[10px] text-gray-400 mb-1">{day}</span>
                           <input 
                             type="number" 
                             value={weekCaps[i]}
                             onChange={(e) => {
                               const newCaps = [...state.weeklyCapacities];
                               const newWeekCaps = [...newCaps[weekIdx]];
                               newWeekCaps[i] = parseInt(e.target.value) || 0;
                               newCaps[weekIdx] = newWeekCaps;
                               setState(s => ({...s, weeklyCapacities: newCaps}));
                             }}
                             className="w-full text-center p-2 rounded-lg bg-white border border-gray-200 text-gray-800 focus:border-primary-500 focus:ring-2 focus:ring-primary-100 outline-none font-bold shadow-sm transition-all"
                           />
                         </div>
                       ))}
                      </div>
                    </div>
                  ))}
                 </div>
               </div>

               <div className="border-t border-gray-100 pt-6">
                  <div className="space-y-3">
                    {state.examSchedules.map((sch, i) => (
                      <div key={i} className="flex flex-col sm:flex-row gap-3 items-center bg-gray-50/80 p-3 rounded-xl border border-gray-100">
                         <span className="font-bold text-primary-700 text-sm whitespace-nowrap px-2">هفته {sch.week}</span>
                         <div className="flex-1 grid grid-cols-2 gap-3 w-full">
                           <StyledSelect 
                              value={sch.examDay}
                              onChange={(e) => {
                                const newSch = [...state.examSchedules];
                                newSch[i].examDay = e.target.value;
                                setState(s => ({...s, examSchedules: newSch}));
                              }}
                              className="py-2 text-sm"
                           >
                             <option value="">روز آزمون...</option>
                             {DAY_NAMES.map(d => <option key={d} value={d}>{d}</option>)}
                           </StyledSelect>
                           <StyledSelect 
                              value={sch.reviewDay}
                              onChange={(e) => {
                                const newSch = [...state.examSchedules];
                                newSch[i].reviewDay = e.target.value;
                                setState(s => ({...s, examSchedules: newSch}));
                              }}
                              className="py-2 text-sm"
                           >
                             <option value="">روز مرور...</option>
                             {DAY_NAMES.map(d => <option key={d} value={d}>{d}</option>)}
                           </StyledSelect>
                         </div>
                      </div>
                    ))}
                  </div>
               </div>
            </Card>
          </div>

          <div className="lg:col-span-1">
             <div className="sticky top-24 space-y-6">
                <Card title="یادداشت مشاور" className="h-full">
                   <textarea 
                     value={state.consultantNotes}
                     onChange={(e) => setState(s => ({...s, consultantNotes: e.target.value}))}
                     className="w-full h-48 p-4 bg-yellow-50/50 border border-yellow-100 rounded-xl focus:ring-2 focus:ring-yellow-200 focus:border-yellow-400 outline-none resize-none text-sm leading-relaxed"
                     placeholder="نکات خاص برای هوش مصنوعی..."
                   ></textarea>
                </Card>
             </div>
          </div>
        </div>

        {/* Subjects Section */}
        <div className="pt-4">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-black text-gray-800 flex items-center gap-2">
              <span className="w-2 h-8 bg-secondary-500 rounded-full inline-block"></span>
              ۳. دروس و منابع
            </h2>
            <div className="text-sm text-gray-500 font-medium bg-white px-4 py-2 rounded-full border border-gray-100 shadow-sm">
               تعداد دروس: {state.subjects.length}
            </div>
          </div>
          
          <div className="space-y-6">
            {state.subjects.length === 0 && (
              <div className="text-center py-16 bg-white border-2 border-dashed border-gray-200 rounded-2xl text-gray-400">
                <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-300">
                  <Icons.Book />
                </div>
                هنوز درسی اضافه نشده است.
              </div>
            )}
            {state.subjects.map((sub, idx) => (
              <SubjectCard 
                key={sub.id} 
                subject={sub} 
                index={idx} 
                onUpdate={updateSubject} 
                onRemove={removeSubject}
                onUpdateWeek={updateSubjectWeek}
              />
            ))}
          </div>

          {/* Add Subject Section - Bottom */}
          <div className="mt-8">
            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 flex flex-col md:flex-row items-end gap-4">
               <div className="flex-1 w-full">
                  <label className="block text-sm font-bold text-gray-700 mb-2">افزودن درس جدید</label>
                  <div className="relative">
                    <StyledSelect 
                       value={newSubjectName}
                       onChange={(e) => setNewSubjectName(e.target.value)}
                       className="w-full"
                    >
                        {SUBJECT_TEMPLATES.full.map(s => <option key={s} value={s}>{s}</option>)}
                        <option value="سایر">سایر (تایپ دستی)</option>
                    </StyledSelect>
                  </div>
                  {newSubjectName === "سایر" && (
                     <div className="mt-2">
                        <StyledInput 
                           placeholder="نام درس را وارد کنید..."
                           onChange={(e) => setNewSubjectName(e.target.value)}
                           className="bg-gray-50"
                        />
                     </div>
                  )}
               </div>
               <button 
                  onClick={addSubject}
                  className="w-full md:w-auto px-8 py-3 bg-secondary-500 hover:bg-secondary-600 text-white font-bold rounded-xl shadow-lg shadow-secondary-200 transition-all active:scale-95 flex items-center justify-center gap-2"
               >
                  <Icons.Plus />
                  افزودن به لیست
               </button>
            </div>
          </div>
          
          {/* Generate Button - Moved to Bottom */}
          <div className="mt-12 mb-16">
            <div className="bg-gradient-to-br from-indigo-600 to-purple-700 rounded-2xl p-8 text-white shadow-xl shadow-indigo-200 text-center">
               <h3 className="font-bold text-2xl mb-3">برنامه شما آماده است؟</h3>
               <p className="text-indigo-100 text-lg mb-8 opacity-90">
                 با کلیک روی دکمه زیر، هوش مصنوعی برنامه مطالعاتی دقیق شما را بر اساس اطلاعات بالا می‌سازد.
               </p>
               <button 
                 onClick={generateOutput}
                 className="w-full max-w-xl mx-auto bg-white text-indigo-600 font-black text-lg py-4 rounded-xl shadow-2xl hover:bg-gray-50 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-3"
               >
                 <Icons.Sparkles />
                 ساخت برنامه و کپی کد
               </button>
            </div>
          </div>

        </div>
      </div>

      {/* Output Modal */}
      {showOutput && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
           <div className="bg-white w-full max-w-4xl h-[85vh] rounded-2xl flex flex-col overflow-hidden shadow-2xl">
              <div className="p-5 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                 <h3 className="font-bold text-lg text-gray-800 flex items-center gap-2">
                   <Icons.Sparkles />
                   پرامپت نهایی
                 </h3>
                 <button onClick={() => setShowOutput(false)} className="text-gray-400 hover:text-red-500 transition-colors text-2xl leading-none">&times;</button>
              </div>
              <div className="flex-1 relative bg-gray-900">
                 <textarea 
                  readOnly 
                  value={generatedPrompt} 
                  className="w-full h-full p-6 font-mono text-sm bg-transparent text-gray-300 resize-none outline-none leading-relaxed"
                  dir="ltr"
                 ></textarea>
              </div>
              <div className="p-5 border-t border-gray-100 bg-white flex justify-end gap-3">
                 <button onClick={() => setShowOutput(false)} className="px-6 py-2.5 text-gray-600 hover:bg-gray-100 rounded-xl font-medium transition-colors">بستن</button>
                 <button onClick={copyToClipboard} className="px-8 py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-xl font-bold shadow-lg shadow-primary-200 flex items-center gap-2 transition-all active:scale-95">
                   <Icons.Copy />
                   کپی در حافظه
                 </button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
}
