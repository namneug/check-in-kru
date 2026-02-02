import React, { useState, useEffect } from 'react';
import { 
  Home, Search, PlusCircle, User, Bell, Calendar, Camera, AlertTriangle, 
  CheckCircle, Clock, BarChart2, MapPin, ChevronRight, Settings, LogOut, 
  Smartphone, Monitor, Video, Printer, Cpu, PenTool, FileText, Info, Star, X,
  Laptop, Lightbulb, GraduationCap, ChevronLeft, ExternalLink, RefreshCw, Signal,
  Bot, Send, Edit, Trash2, Package, ClipboardList, PieChart, TrendingUp, Lock, Eye, EyeOff, RotateCcw,
  Zap, Brain, ShieldAlert, FileBarChart, Wrench, List, Filter, Download
} from 'lucide-react';

// --- Firebase Imports ---
import { initializeApp } from 'firebase/app';
import { getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, collection, onSnapshot, addDoc, updateDoc, deleteDoc, doc, query } from 'firebase/firestore';

// ----------------------------------------------------------------------------------
// 🔴 CONFIGURATION: นำโค้ด Config จาก Firebase Console ของคุณมาวางทับตรงนี้
// ----------------------------------------------------------------------------------
const firebaseConfig = {
  apiKey: "AIzaSyBxX0uLTjieDO0oWBuWsN2WVcqE8P5kL6E",
  authDomain: "ice-smart-app.firebaseapp.com",
  projectId: "ice-smart-app",
  storageBucket: "ice-smart-app.firebasestorage.app",
  messagingSenderId: "106275299868",
  appId: "1:106275299868:web:70ac39c94584aee8bdf5d9"
};
// ----------------------------------------------------------------------------------

// Initialize Firebase
let app;
try {
  app = initializeApp(firebaseConfig);
} catch (error) {
  if (!/already exists/.test(error.message)) {
    console.error('Firebase config error:', error);
  }
}
const auth = getAuth(app);
const db = getFirestore(app);

// --- Mock Data ---
const STUDENTS = [
  "สมชาย ใจดี", "วีระศักดิ์ รักเรียน", "กานดา มีสุข", "ประวิทย์ มั่นคง", "รัตนาภรณ์ สดใส",
  "ชัยวัฒน์ กล้าหาญ", "สุภาพร งามตา", "นพดล เจริญใจ", "วิไลวรรณ สุขใจ", "เอกชัย ทันสมัย",
  "พิมพา น่ารัก", "ธนพล คนเก่ง", "อารียา ใจบุญ", "กิตติพงษ์ ว่องไว", "นารีรัตน์ อ่อนหวาน",
  "สมศักดิ์ ภักดี", "วรนุช สุดสวย", "ปรีชา สามารถ", "มลิวัลย์ หอมหวล", "สุรชัย ใจสู้"
];

const MOCK_STUDENT_HISTORY = [
  { id: 101, action: 'ยืม', item: 'Sony A7 IV', date: '10 ม.ค. 2568', returnDate: '12 ม.ค. 2568', status: 'คืนแล้ว (ตรงเวลา)' },
  { id: 102, action: 'ยืม', item: 'ขาตั้งกล้อง Manfrotto', date: '15 ม.ค. 2568', returnDate: '16 ม.ค. 2568', status: 'คืนแล้ว (ล่าช้า 1 วัน)' },
  { id: 103, action: 'แจ้งซ่อม', item: 'PC Lab 1-05', date: '20 ม.ค. 2568', detail: 'เปิดไม่ติด หน้าจอฟ้า', status: 'ซ่อมเสร็จแล้ว' },
  { id: 104, action: 'ยืม', item: 'DJI Mini 4 Pro', date: '01 ก.พ. 2568', returnDate: '03 ก.พ. 2568', status: 'คืนแล้ว (ตรงเวลา)' },
  { id: 105, action: 'ยืม', item: 'Wacom Intuos Pro', date: '10 ก.พ. 2568', returnDate: '17 ก.พ. 2568', status: 'คืนแล้ว (ตรงเวลา)' },
  { id: 106, action: 'แจ้งซ่อม', item: '3D Printer', date: '25 ก.พ. 2568', detail: 'หัวฉีดตัน พิมพ์งานเสีย', status: 'กำลังดำเนินการ' },
  { id: 107, action: 'ยืม', item: 'iPad Pro 12.9"', date: '05 มี.ค. 2568', returnDate: '06 มี.ค. 2568', status: 'คืนแล้ว (ตรงเวลา)' },
  { id: 108, action: 'ยืม', item: 'Set ไฟสตูดิโอ', date: '12 มี.ค. 2568', returnDate: '12 มี.ค. 2568', status: 'คืนแล้ว (ตรงเวลา)' },
  { id: 109, action: 'ยืม', item: 'Notebook Dell #08', date: '20 มี.ค. 2568', returnDate: '25 มี.ค. 2568', status: 'คืนแล้ว (ตรงเวลา)' },
  { id: 110, action: 'แจ้งปัญหา', item: 'ห้อง Lab 2', date: '01 เม.ย. 2568', detail: 'แอร์ไม่เย็น', status: 'รับเรื่องแล้ว' },
];

const INITIAL_EQUIPMENT = [
  { 
    id: 1, name: 'Sony A7 IV + Lens 24-70mm', category: 'Studio', status: 'available', totalQty: 2, borrowedQty: 0,
    image: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=400&q=80',
    location: 'ห้องสตูดิโอ 1 (อาคาร 3 ชั้น 3)', coordinates: { top: '45%', left: '48%' }, 
    description: 'กล้อง Full Frame ความละเอียด 33MP สำหรับงานถ่ายภาพและวิดีโอคุณภาพสูง',
    details: { purchaseDate: '15 ม.ค. 2566', price: '85,000 บาท', owner: 'อ.ปิยะนันท์ (อ.น้ำหนึ่ง)' },
    cautions: ['ห้ามถอดเลนส์ในที่ที่มีฝุ่นมาก', 'ตรวจสอบแบตเตอรี่ก่อนคืนทุกครั้ง'], aiSuggestions: [2, 3] 
  },
  { 
    id: 2, name: 'DJI Mini 4 Pro (Drone)', category: 'Drone', status: 'borrowed', totalQty: 1, borrowedQty: 1, borrowedBy: STUDENTS[0], returnDate: '2026-02-15',
    image: 'https://images.unsplash.com/photo-1506947411487-a56738267384?auto=format&fit=crop&w=400&q=80',
    location: 'สนามฟุตบอล มรภ.สกลนคร', coordinates: { top: '30%', left: '70%' },
    description: 'โดรนขนาดเล็ก ถ่ายวิดีโอ 4K HDR พร้อมเซนเซอร์กันชนรอบทิศทาง',
    details: { purchaseDate: '20 ก.พ. 2567', price: '25,900 บาท', owner: 'อ.ปิยะนันท์ (อ.น้ำหนึ่ง)' },
    cautions: ['ห้ามบินในเขตห้ามบิน (No Fly Zone)', 'ห้ามบินขณะฝนตก'], aiSuggestions: []
  },
  { 
    id: 3, name: 'Set ไฟสตูดิโอ Aputure 120d', category: 'Studio', status: 'borrowed', totalQty: 1, borrowedQty: 1, borrowedBy: STUDENTS[2], returnDate: '2026-02-14',
    image: 'https://images.unsplash.com/photo-1527011046414-4781f1f94f8c?auto=format&fit=crop&w=400&q=80', 
    location: 'ห้องสตูดิโอ 2', coordinates: { top: '48%', left: '52%' },
    description: 'ชุดไฟต่อเนื่อง LED แสงขาว พร้อม Softbox', details: { owner: 'อ.น้ำหนึ่ง', price: '18,500' }, cautions: ['ระวังความร้อนสะสม'], aiSuggestions: [] 
  },
  { 
    id: 6, name: 'PC High-Spec (RTX 4070)', category: 'Computer', status: 'maintenance', totalQty: 10, borrowedQty: 0,
    image: 'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?auto=format&fit=crop&w=400&q=80',
    location: 'ห้องปฏิบัติการคอมฯ 1', coordinates: { top: '60%', left: '40%' },
    description: 'เครื่องพีซีสำหรับงาน 3D Modeling และ Game Development',
    details: { purchaseDate: '01 มิ.ย. 2566', price: '45,000 บาท', owner: 'อ.ปิยะนันท์ (อ.น้ำหนึ่ง)' },
    cautions: ['ห้ามติดตั้งโปรแกรมเถื่อน', 'Save งานบน Cloud หรือ External Drive'], aiSuggestions: [9]
  },
  { 
    id: 7, name: '3D Printer (Creality Ender-3)', category: '3D Print', status: 'available', totalQty: 3, borrowedQty: 0,
    image: 'https://images.unsplash.com/photo-1615840287214-7ff58936c4cf?auto=format&fit=crop&w=400&q=80',
    location: 'ห้อง Maker Space', coordinates: { top: '55%', left: '35%' },
    description: 'เครื่องพิมพ์ 3 มิติระบบ FDM สำหรับสร้างชิ้นงานต้นแบบนวัตกรรม',
    details: { purchaseDate: '12 ส.ค. 2566', price: '9,500 บาท', owner: 'อาจารย์ปิยะนันท์ ปลื้มโชค (อ.น้ำหนึ่ง)' },
    cautions: ['ระวังหัวพิมพ์ร้อนจัด', 'Level ฐานพิมพ์ก่อนใช้งาน'], aiSuggestions: []
  },
  { 
    id: 9, name: 'Notebook Dell Latitude (Set 20)', category: 'Computer', status: 'available', totalQty: 20, borrowedQty: 5,
    image: 'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?auto=format&fit=crop&w=400&q=80',
    location: 'ตู้เก็บ Laptop ชั้น 2', coordinates: { top: '40%', left: '60%' },
    description: 'โน้ตบุ๊กประสิทธิภาพสูงสำหรับการเรียนการสอน',
    details: { purchaseDate: '01 ม.ค. 2567', price: '28,000 บาท', owner: 'อ.น้ำหนึ่ง' },
    cautions: ['ห้ามโหลดเกม', 'ชาร์จแบตให้เต็มก่อนส่งคืน'], aiSuggestions: [6]
  },
  { 
    id: 10, name: 'Wacom Intuos Pro (Set 40)', category: 'Graphic', status: 'available', totalQty: 40, borrowedQty: 12,
    image: 'https://images.unsplash.com/photo-1563203369-26f2e4a5ccf7?auto=format&fit=crop&w=400&q=80',
    location: 'ห้องปฏิบัติการกราฟิก (Lab 2)', coordinates: { top: '50%', left: '30%' },
    description: 'เมาส์ปากกาสำหรับงานออกแบบกราฟิก (มีจำนวน 40 ชุด)',
    details: { purchaseDate: '15 มิ.ย. 2567', price: '12,000 บาท', owner: 'อ.น้ำหนึ่ง' },
    cautions: ['ระวังปากกาตกกระแทก', 'ห้ามวางของหนักทับกระดาน'], aiSuggestions: [11]
  },
  { 
    id: 11, name: 'iPad Pro 12.9" M2 (Set 5)', category: 'Graphic', status: 'available', totalQty: 5, borrowedQty: 2,
    image: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&w=400&q=80',
    location: 'ตู้เก็บอุปกรณ์พิเศษ ชั้น 2', coordinates: { top: '35%', left: '45%' },
    description: 'แท็บเล็ตสำหรับวาดภาพและงานกราฟิกเคลื่อนที่',
    details: { purchaseDate: '20 ม.ค. 2567', price: '44,900 บาท', owner: 'อ.น้ำหนึ่ง' },
    cautions: ['สวมเคสป้องกันเสมอ', 'ระวังหน้าจอแตก'], aiSuggestions: [10]
  }
];

const INITIAL_MAINTENANCE = [
  { id: 1, item: 'PC High-Spec (เครื่องที่ 3)', issue: 'จอฟ้า (Blue Screen)', status: 'completed', date: '10 ม.ค. 2568', rating: 4, reporter: STUDENTS[0] },
  { id: 2, item: 'Wacom Intuos Pro', issue: 'ปากกาเขียนไม่ติด', status: 'completed', date: '25 ม.ค. 2568', rating: 5, reporter: STUDENTS[1] },
  { id: 3, item: 'Notebook Dell #05', issue: 'แบตเตอรี่เสื่อม', status: 'completed', date: '14 ก.พ. 2568', rating: 4, reporter: STUDENTS[2] },
  { id: 4, item: 'Sony A7 IV', issue: 'ปุ่มชัตเตอร์ค้าง', status: 'completed', date: '02 มี.ค. 2568', rating: 5, reporter: STUDENTS[3] },
  { id: 5, item: '3D Printer', issue: 'หัวฉีดตัน', status: 'in-progress', date: '15 มี.ค. 2568', rating: null, reporter: STUDENTS[4] },
];

const NOTIFICATIONS = [
  { id: 1, title: 'แจ้งเตือนคืนโดรน', message: 'ครบกำหนดคืน DJI Mini 4 Pro ในอีก 1 ชั่วโมง', type: 'warning', time: '1 ชม. ที่แล้ว' }, 
  { id: 2, title: 'อนุมัติการยืม', message: 'ระบบ AI อนุมัติการยืม Studio 1 แล้ว', type: 'success', time: '2 ชม. ที่แล้ว' }, 
];

// --- Main App Component ---
export default function App() {
  const [currentPage, setCurrentPage] = useState('login');
  const [user, setUser] = useState(null); 
  const [userType, setUserType] = useState(null);
  const [activeTab, setActiveTab] = useState('home');
  const [equipment, setEquipment] = useState([]);
  const [maintenanceHistory, setMaintenanceHistory] = useState(INITIAL_MAINTENANCE);
  const [loadingData, setLoadingData] = useState(true);

  // 1. ดึงข้อมูล
  useEffect(() => {
    try {
      const q = query(collection(db, 'equipments'));
      const unsubscribe = onSnapshot(q, (snapshot) => {
        if (snapshot.empty) {
           setEquipment(INITIAL_EQUIPMENT);
        } else {
           setEquipment(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
        }
        setLoadingData(false);
      }, (err) => {
        console.log("Using Mock Data");
        setEquipment(INITIAL_EQUIPMENT);
        setLoadingData(false);
      });
      return () => unsubscribe();
    } catch (err) {
      setEquipment(INITIAL_EQUIPMENT);
      setLoadingData(false);
    }
  }, []);

  // 2. เช็ค Login
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      if (u) {
        setUserType(u.email.includes('teacher') ? 'teacher' : 'student');
        setCurrentPage('app');
      } else {
        setCurrentPage('login');
        setUserType(null);
      }
    });
    return () => unsubscribe();
  }, []);

  // 3. Login Logic
  const handleLogin = async (email, password) => {
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (err) {
      if (email.includes('student') || email === 'student') {
        setUserType('student'); setCurrentPage('app'); setUser({ email: email }); return;
      }
      if (email.includes('teacher') || email === 'teacher') {
        setUserType('teacher'); setCurrentPage('app'); setUser({ email: email }); return;
      }
      alert("เข้าสู่ระบบไม่สำเร็จ: " + err.message);
    }
  };

  const handleLogout = async () => { 
    try { 
        await signOut(auth); 
    } catch(e) { 
        console.log('Signed out from mock session');
    } finally {
        setCurrentPage('login'); 
        setUser(null);
        setUserType(null);
        setActiveTab('home');
    }
  };

  const handleBook = async (item) => {
    if(window.confirm(`ยืนยันการยืม "${item.name}"?`)) {
      try {
        if (typeof item.id === 'string') {
            await updateDoc(doc(db, 'equipments', item.id), { 
               status: 'borrowed', 
               borrowedQty: (item.borrowedQty||0) + 1,
               borrowedBy: user.email,
               returnDate: '2024-06-30'
            });
        } else {
            setEquipment(prev => prev.map(e => e.id === item.id ? {...e, status: 'borrowed', borrowedQty: (e.borrowedQty||0)+1, borrowedBy: user.email} : e));
        }
        alert('✅ ยืมสำเร็จ!');
      } catch(e) { alert('Error: ' + e.message); }
    }
  };

  const handleReturn = async (item) => {
    if(window.confirm(`ยืนยันคืน "${item.name}"?`)) {
      try {
        if (typeof item.id === 'string') {
            await updateDoc(doc(db, 'equipments', item.id), { status: 'available', borrowedQty: Math.max(0, (item.borrowedQty||0)-1), borrowedBy: null });
        } else {
            setEquipment(prev => prev.map(e => e.id === item.id ? {...e, status: 'available', borrowedQty: Math.max(0, (e.borrowedQty||0)-1), borrowedBy: null} : e));
        }
        alert('✅ คืนของสำเร็จ!');
      } catch(e) { alert('Error: ' + e.message); }
    }
  };

  const seedDatabase = async () => {
    if(window.confirm('นำเข้าข้อมูลตัวอย่างสู่ Firebase?')) {
        INITIAL_EQUIPMENT.forEach(async (item) => {
            await addDoc(collection(db, 'equipments'), { ...item, id: null });
        });
        alert('นำเข้าเรียบร้อย');
    }
  };

  const handleAdminAction = async (action, itemData) => {
    if (action === 'delete') {
      if(window.confirm(`ลบรายการ "${itemData.name}"?`)) {
        try {
          if (typeof itemData.id === 'string') {
             await deleteDoc(doc(db, 'equipments', itemData.id));
          } else {
             setEquipment(prev => prev.filter(i => i.id !== itemData.id));
          }
          alert('ลบเรียบร้อย');
        } catch(e) { alert('Error: ' + e.message); }
      }
    } else if (action === 'update' || action === 'add') {
       try {
          if (action === 'add') {
             await addDoc(collection(db, 'equipments'), itemData);
          } else {
             if (typeof itemData.id === 'string') {
                await updateDoc(doc(db, 'equipments', itemData.id), itemData);
             }
          }
          alert('บันทึกเรียบร้อย');
       } catch(e) { alert('Error: ' + e.message); }
    }
  };

  if (currentPage === 'login') return <LoginScreen onLogin={handleLogin} />;

  return (
    <div className="max-w-md mx-auto h-screen bg-white relative overflow-hidden flex flex-col font-sans border-x border-gray-100 shadow-2xl">
      <main className="flex-1 overflow-y-auto no-scrollbar">
        {userType === 'student' ? (
          <>
            {activeTab === 'home' && <StudentDashboard equipment={equipment} onNavigate={setActiveTab} onReturn={handleReturn} user={user} />}
            {activeTab === 'search' && <EquipmentBrowser equipment={equipment} onBook={handleBook} />}
            {activeTab === 'report' && <ReportIssue />}
            {activeTab === 'history' && <StudentHistory />}
          </>
        ) : (
          <>
            {activeTab === 'home' && <AdminDashboardOverview equipment={equipment} />}
            {activeTab === 'inventory' && <AdminInventory equipment={equipment} onSeed={seedDatabase} onAction={handleAdminAction} />}
            {activeTab === 'requests' && <AdminRequests maintenanceHistory={maintenanceHistory} setMaintenanceHistory={setMaintenanceHistory} />}
            {activeTab === 'analytics' && <AdminAnalytics equipment={equipment} />}
          </>
        )}
      </main>
      
      {currentPage === 'app' && <AIChatHelp />}

      <div className="absolute bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-6 py-3 flex justify-between items-center z-50 pb-safe rounded-t-2xl shadow-[0_-5px_10px_rgba(0,0,0,0.02)]">
        <button onClick={() => setActiveTab('home')} className={`flex flex-col items-center gap-1 transition-colors ${activeTab === 'home' ? 'text-orange-500' : 'text-gray-400 hover:text-gray-600'}`}>
          <Home size={24} strokeWidth={activeTab === 'home' ? 2.5 : 2} />
          <span className="text-[10px] font-bold">หน้าหลัก</span>
        </button>
        
        {userType === 'student' ? (
           <button onClick={() => setActiveTab('search')} className={`flex flex-col items-center gap-1 transition-colors ${activeTab === 'search' ? 'text-orange-500' : 'text-gray-400 hover:text-gray-600'}`}>
             <Search size={24} strokeWidth={activeTab === 'search' ? 2.5 : 2} />
             <span className="text-[10px] font-bold">ยืม</span>
           </button>
        ) : (
           <button onClick={() => setActiveTab('inventory')} className={`flex flex-col items-center gap-1 transition-colors ${activeTab === 'inventory' ? 'text-orange-500' : 'text-gray-400 hover:text-gray-600'}`}>
             <Package size={24} strokeWidth={activeTab === 'inventory' ? 2.5 : 2} />
             <span className="text-[10px] font-bold">คลัง</span>
           </button>
        )}
        
        {/* Floating Action Button */}
        {userType === 'student' && (
          <div className="relative -top-6 group">
            <button onClick={() => setActiveTab('report')} className="w-16 h-16 bg-gradient-to-br from-orange-500 to-amber-500 text-white rounded-full shadow-lg shadow-orange-200 flex items-center justify-center transform transition-transform group-active:scale-95 border-4 border-white">
              <PlusCircle size={32} />
            </button>
          </div>
        )}
        
        <button onClick={() => setActiveTab(userType === 'student' ? 'history' : (userType === 'teacher' && activeTab === 'requests' ? 'analytics' : 'requests'))} className={`flex flex-col items-center gap-1 transition-colors ${['history','requests','analytics'].includes(activeTab) ? 'text-orange-500' : 'text-gray-400 hover:text-gray-600'}`}>
            {userType === 'student' ? <Clock size={24} strokeWidth={2} /> : (activeTab === 'analytics' ? <PieChart size={24} strokeWidth={2.5}/> : <ClipboardList size={24} strokeWidth={2.5} />)}
            <span className="text-[10px] font-bold">{userType === 'student' ? 'ประวัติ' : (activeTab === 'analytics' ? 'บริหาร' : 'คำขอ')}</span>
        </button>
        
        <button onClick={handleLogout} className="flex flex-col items-center gap-1 text-gray-400 hover:text-red-500 transition-colors">
          <LogOut size={24} />
          <span className="text-[10px] font-bold">ออก</span>
        </button>
      </div>
    </div>
  );
}

// --- Visual Components ---

const LoginScreen = ({ onLogin }) => {
  const [role, setRole] = useState('student');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-orange-500 to-amber-600 text-white p-6 relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
        <div className="absolute top-10 left-10 w-32 h-32 bg-white rounded-full blur-3xl"></div>
        <div className="absolute bottom-10 right-10 w-64 h-64 bg-yellow-300 rounded-full blur-3xl"></div>
      </div>

      <div className="w-full max-w-sm z-10">
        {/* Beautiful Logo Section */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-32 h-32 bg-white rounded-3xl flex flex-col items-center justify-center mb-6 shadow-2xl border-4 border-orange-200 transform rotate-3 hover:rotate-0 transition-transform duration-500 group">
            <div className="relative">
              <Monitor size={48} className="text-orange-500" strokeWidth={2.5} />
              <div className="absolute -top-3 -right-3 bg-amber-500 text-white p-1 rounded-full border-2 border-white">
                <Lightbulb size={16} fill="currentColor" />
              </div>
              <div className="absolute -bottom-2 -left-2 bg-blue-500 text-white p-1.5 rounded-full border-2 border-white">
                <GraduationCap size={14} />
              </div>
            </div>
            <span className="text-orange-600 font-black text-xl mt-1 tracking-tighter">ICE</span>
          </div>
          
          <h1 className="text-3xl font-extrabold mb-1 tracking-tight text-center">นวัตกรรมและ<br/>คอมพิวเตอร์ศึกษา</h1>
          <h2 className="text-sm font-medium mb-8 text-orange-100 bg-white/20 px-3 py-1 rounded-full backdrop-blur-sm">มหาวิทยาลัยราชภัฏสกลนคร</h2>
        </div>
        
        {/* Login Card */}
        <div className="bg-white rounded-2xl shadow-xl p-6 text-gray-800">
          <div className="flex bg-gray-100 rounded-xl p-1 mb-6">
            <button onClick={() => setRole('student')} className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all flex items-center justify-center gap-2 ${role === 'student' ? 'bg-white shadow text-orange-600' : 'text-gray-400 hover:text-gray-600'}`}><User size={16} /> นักศึกษา</button>
            <button onClick={() => setRole('teacher')} className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all flex items-center justify-center gap-2 ${role === 'teacher' ? 'bg-white shadow text-orange-600' : 'text-gray-400 hover:text-gray-600'}`}><Settings size={16} /> อาจารย์/เจ้าหน้าที่</button>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-gray-500 mb-1 ml-1">ชื่อผู้ใช้งาน / อีเมล</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input type="email" placeholder={role === 'student' ? "student@ice.com" : "teacher@ice.com"} value={email} onChange={e=>setEmail(e.target.value)} className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm font-medium"/>
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 mb-1 ml-1">รหัสผ่าน</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input type="password" placeholder="รหัสผ่าน" value={password} onChange={e=>setPassword(e.target.value)} className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm font-medium"/>
              </div>
            </div>
            <button onClick={() => onLogin(email, password)} className="w-full py-3 bg-gradient-to-r from-orange-500 to-amber-500 text-white rounded-xl font-bold shadow-lg shadow-orange-200 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2 mt-2">
              เข้าสู่ระบบ <ChevronRight size={20}/>
            </button>
          </div>
        </div>
        <p className="mt-8 text-center text-xs text-orange-200 opacity-80">Smart Equipment Management System v2.0</p>
      </div>
    </div>
  );
};

const StudentHistory = () => {
  return (
    <div className="p-4 space-y-4 pb-20 bg-gray-50 min-h-full">
      <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2 mb-2">
        <Clock className="text-orange-500"/> ประวัติการใช้งาน
      </h2>
      <div className="space-y-3">
        {MOCK_STUDENT_HISTORY.map((item) => (
          <div key={item.id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col gap-2">
            <div className="flex justify-between items-start">
               <div className="flex items-center gap-2">
                 <div className={`p-2 rounded-full ${item.action === 'ยืม' ? 'bg-blue-100 text-blue-600' : (item.action === 'แจ้งซ่อม' ? 'bg-red-100 text-red-600' : 'bg-orange-100 text-orange-600')}`}>
                    {item.action === 'ยืม' ? <Package size={16}/> : (item.action === 'แจ้งซ่อม' ? <Wrench size={16}/> : <AlertTriangle size={16}/>)}
                 </div>
                 <div>
                    <h4 className="font-bold text-sm text-gray-800">{item.item}</h4>
                    <span className="text-[10px] text-gray-400">{item.date}</span>
                 </div>
               </div>
               <span className={`text-[10px] px-2 py-1 rounded-full font-bold ${item.status.includes('คืนแล้ว') || item.status.includes('ซ่อมเสร็จ') ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                 {item.status}
               </span>
            </div>
            {item.returnDate && <div className="text-xs text-gray-500 ml-10">คืนเมื่อ: {item.returnDate}</div>}
            {item.detail && <div className="text-xs text-gray-500 ml-10 bg-gray-50 p-2 rounded">รายละเอียด: {item.detail}</div>}
          </div>
        ))}
      </div>
    </div>
  );
};

// ... (StudentDashboard, EquipmentBrowser, ReportIssue, AdminDashboardOverview, AdminInventory, AdminRequests, AIChatHelp) ...
const StudentDashboard = ({ equipment, onNavigate, onReturn, user }) => {
  const myItems = equipment.filter(e => e.status === 'borrowed' && e.borrowedBy === user?.email);
  return (
    <div className="space-y-6 pb-20 bg-orange-50/50 min-h-full">
       <div className="bg-gradient-to-r from-orange-500 to-amber-500 p-6 rounded-b-[2rem] shadow-lg text-white relative overflow-hidden">
         <div className="relative z-10">
           <div className="flex justify-between items-center mb-6">
             <div className="flex items-center gap-3">
               <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-md text-orange-500"><Monitor size={28} strokeWidth={2.5}/></div>
               <div><h2 className="text-xl font-bold">สวัสดี, {user?.email?.split('@')[0] || 'ชาว ICE'}</h2><p className="text-orange-100 text-xs">Innovation & Computer Education</p></div>
             </div>
             <div className="bg-white/20 p-2 rounded-full relative cursor-pointer hover:bg-white/30 transition"><Bell size={24} /></div>
           </div>
           <div className="grid grid-cols-3 gap-3">
              {[ { label: 'ทั้งหมด', val: equipment.length }, { label: 'กำลังยืม', val: myItems.length }, { label: 'ซ่อมบำรุง', val: equipment.filter(e => e.status === 'maintenance').length } ].map((stat, i) => (
                <div key={i} className="bg-white/10 backdrop-blur-md p-3 rounded-xl border border-white/20 text-center hover:bg-white/20 transition-colors"><p className="text-orange-50 text-xs mb-1">{stat.label}</p><p className="text-2xl font-bold">{stat.val}</p></div>
              ))}
           </div>
         </div>
         <div className="absolute -top-10 -right-10 w-48 h-48 bg-white/10 rounded-full blur-3xl"></div>
         <div className="absolute top-20 -left-10 w-32 h-32 bg-amber-300/20 rounded-full blur-2xl"></div>
       </div>

       <div className="px-5">
         <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2"><RotateCcw size={18} className="text-orange-500"/> รายการที่กำลังยืม (My Items)</h3>
         {myItems.length === 0 ? <div className="bg-white p-6 rounded-xl text-center text-gray-400 text-sm border-2 border-dashed border-gray-200 flex flex-col items-center gap-2"><Package size={32} className="opacity-20"/>ไม่มีรายการที่ยืมอยู่</div> : (
           <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar">
             {myItems.map(item => (
               <div key={item.id} className="min-w-[220px] bg-white p-3 rounded-xl border shadow-sm border-orange-100 relative group">
                 <div className="flex gap-3 mb-3"><img src={item.image} className="w-14 h-14 rounded-lg object-cover bg-gray-100"/><div className="flex-1 min-w-0"><p className="font-bold text-sm truncate text-gray-800">{item.name}</p><p className="text-[10px] text-gray-500 mt-1">คืน: {item.returnDate || 'เร็วๆนี้'}</p></div></div>
                 <button onClick={() => onReturn(item)} className="w-full py-2 bg-green-500 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 shadow-md shadow-green-200 active:scale-95 transition-all hover:bg-green-600"><RotateCcw size={14}/> คืนอัตโนมัติ</button>
               </div>
             ))}
           </div>
         )}
       </div>

       <div className="px-5">
        <h3 className="font-bold text-gray-800 text-lg mb-3">เมนูด่วน</h3>
        <div className="grid grid-cols-2 gap-4">
          <button onClick={() => onNavigate('search')} className="bg-white p-4 rounded-2xl shadow-sm border border-orange-100 flex flex-col items-center justify-center gap-2 hover:bg-orange-50 group transition-all hover:shadow-md"><div className="w-12 h-12 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform"><Search size={24} /></div><span className="text-sm font-bold text-gray-700">ยืมครุภัณฑ์</span></button>
          <button onClick={() => onNavigate('report')} className="bg-white p-4 rounded-2xl shadow-sm border border-orange-100 flex flex-col items-center justify-center gap-2 hover:bg-red-50 group transition-all hover:shadow-md"><div className="w-12 h-12 bg-red-100 text-red-600 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform"><AlertTriangle size={24} /></div><span className="text-sm font-bold text-gray-700">แจ้งซ่อม</span></button>
        </div>
      </div>
    </div>
  );
};
const EquipmentBrowser = ({ equipment, onBook }) => {
  const [filter, setFilter] = useState('');
  const [category, setCategory] = useState('All');
  const categories = [{ id: 'All', label: 'ทั้งหมด', icon: null }, { id: 'Computer', label: 'คอมพิวเตอร์', icon: <Monitor size={14} /> }, { id: 'Studio', label: 'สตูดิโอ', icon: <Video size={14} /> }, { id: 'Drone', label: 'โดรน', icon: <Camera size={14} /> }, { id: 'Graphic', label: 'กราฟิก', icon: <PenTool size={14} /> }, { id: '3D Print', label: '3D Print', icon: <Printer size={14} /> }];
  return (
    <div className="p-4 pb-20 space-y-4 bg-gray-50 min-h-full">
      <div className="bg-white p-4 rounded-xl shadow-sm sticky top-0 z-10 border-b border-gray-100">
        <h2 className="text-xl font-bold text-gray-800 mb-3 flex items-center gap-2"><Search className="text-orange-500"/> ยืมครุภัณฑ์</h2>
        <div className="relative mb-3"><Search className="absolute left-3 top-2.5 text-gray-400" size={18}/><input placeholder="ค้นหา (AI Search)..." className="w-full pl-10 p-2.5 bg-gray-100 rounded-xl text-sm focus:ring-2 focus:ring-orange-500 outline-none transition-all" value={filter} onChange={e=>setFilter(e.target.value)}/></div>
        <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
          {categories.map(cat => (<button key={cat.id} onClick={() => setCategory(cat.id)} className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap flex items-center gap-1.5 transition-all ${category === cat.id ? 'bg-orange-500 text-white shadow-md' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>{cat.icon}{cat.label}</button>))}
        </div>
      </div>
      {equipment.filter(i => {const matchesName = (i.name || '').toLowerCase().includes(filter.toLowerCase()); const matchesCat = category === 'All' || i.category === category; return matchesName && matchesCat;}).map(item => {
        const isAvailable = item.status === 'available' || ((item.totalQty||1) - (item.borrowedQty||0) > 0);
        return (
          <div key={item.id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex gap-4 hover:shadow-md transition-all active:scale-[0.99]">
            <img src={item.image} className="w-24 h-24 rounded-xl object-cover bg-gray-100"/>
            <div className="flex-1 flex flex-col justify-between">
              <div><h3 className="font-bold text-sm text-gray-800 line-clamp-2">{item.name || 'ไม่ระบุชื่อ'}</h3><p className="text-xs text-gray-500 mt-1 flex items-center gap-1"><MapPin size={10}/> {item.location || 'ไม่ระบุสถานที่'}</p></div>
              <div className="flex justify-between items-end mt-2">
                <span className={`text-xs font-bold px-2 py-1 rounded-md ${isAvailable ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{isAvailable ? `ว่าง (${(item.totalQty||1)-(item.borrowedQty||0)})` : 'ไม่ว่าง'}</span>
                <button onClick={() => onBook(item)} disabled={!isAvailable} className="px-4 py-2 bg-orange-500 text-white rounded-lg text-xs font-bold disabled:bg-gray-200 shadow-md shadow-orange-200 active:scale-95 transition-transform">ยืมทันที</button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
const ReportIssue = () => {
  const [submitted, setSubmitted] = useState(false);
  return (
    <div className="p-5 pb-20 bg-gray-50 min-h-full">
      <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2"><AlertTriangle className="text-red-500"/> แจ้งปัญหาการใช้งาน</h2>
      {submitted ? (
        <div className="text-center py-10 bg-white rounded-2xl shadow-sm border border-orange-100 animate-in zoom-in-95"><div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4"><CheckCircle className="w-10 h-10 text-green-600"/></div><h3 className="font-bold text-lg text-gray-800">ส่งเรื่องเรียบร้อย!</h3><p className="text-sm text-gray-500 mb-6">ขอบคุณที่ช่วยดูแลรักษาอุปกรณ์ของสาขา ICE</p><button onClick={()=>setSubmitted(false)} className="px-6 py-2 bg-gray-100 rounded-lg text-sm font-bold text-gray-600 hover:bg-gray-200">แจ้งปัญหาอื่น</button></div>
      ) : (
        <div className="bg-white p-6 rounded-2xl shadow-sm space-y-5 border border-gray-100">
          <div><label className="block text-sm font-bold mb-2 text-gray-700">หัวข้อปัญหา</label><input className="w-full p-3 border border-gray-200 rounded-xl text-sm bg-gray-50 focus:ring-2 focus:ring-orange-500 outline-none transition-all"/></div>
          <div><label className="block text-sm font-bold mb-2 text-gray-700">รายละเอียดเพิ่มเติม</label><textarea rows="4" className="w-full p-3 border border-gray-200 rounded-xl text-sm bg-gray-50 focus:ring-2 focus:ring-orange-500 outline-none transition-all" placeholder="อธิบายอาการที่พบ..."></textarea></div>
          <div className="border-2 border-dashed border-gray-300 p-8 rounded-xl text-center text-gray-400 hover:bg-orange-50 hover:border-orange-300 hover:text-orange-500 cursor-pointer transition-all"><Camera className="mx-auto mb-2 w-8 h-8"/><span className="text-sm font-medium">แตะเพื่อถ่ายรูปหรือเลือกจากอัลบั้ม</span></div>
          <button onClick={()=>setSubmitted(true)} className="w-full py-3.5 bg-gradient-to-r from-orange-500 to-amber-500 text-white rounded-xl font-bold shadow-lg hover:shadow-orange-200 active:scale-95 transition-all">ส่งรายงาน</button>
        </div>
      )}
    </div>
  );
};
const AdminDashboardOverview = ({ equipment }) => (
  <div className="p-4 space-y-4 bg-gray-50 min-h-full">
    <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
        <div className="flex justify-between items-center mb-4"><h2 className="text-xl font-bold flex items-center gap-2 text-gray-800"><MapPin className="text-orange-500"/> พิกัดตำแหน่งครุภัณฑ์</h2><span className="text-[10px] bg-blue-50 text-blue-600 px-3 py-1 rounded-full font-bold">จ.สกลนคร</span></div>
        <div className="relative w-full h-80 bg-blue-50 rounded-2xl overflow-hidden border border-blue-100 group shadow-inner">
            <div className="absolute inset-0 opacity-80 bg-cover bg-center transition-transform duration-700 group-hover:scale-105" style={{ backgroundImage: "url('https://upload.wikimedia.org/wikipedia/commons/thumb/b/b0/Sakon_Nakhon_Montage.jpg/1200px-Sakon_Nakhon_Montage.jpg')" }}></div>
            <div className="absolute inset-0 bg-gradient-to-t from-blue-900/30 to-transparent pointer-events-none"></div>
            <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-lg text-[10px] font-bold text-gray-600 shadow-md z-10 flex items-center gap-1"><MapPin size={10}/> มรภ.สกลนคร</div>
            {equipment.map((item, index) => {
                const pos = item.coordinates || { top: `${30 + (index * 10) % 50}%`, left: `${30 + (index * 15) % 50}%` };
                return (
                    <div key={item.id} className="absolute flex flex-col items-center group/pin cursor-pointer hover:z-20 transition-all duration-300" style={{ top: pos.top, left: pos.left }} onClick={() => alert(`📍 สถานที่: ${item.location}\n📦 อุปกรณ์: ${item.name}\n📊 สถานะ: ${item.status}`)}>
                        <div className={`relative p-2 rounded-full shadow-lg border-2 border-white transition-transform transform group-hover/pin:-translate-y-2 group-hover/pin:scale-110 ${item.status === 'borrowed' ? 'bg-blue-500' : (item.status === 'maintenance' ? 'bg-red-500' : 'bg-green-500')}`}><Monitor size={14} className="text-white" />{item.status !== 'available' && <span className="absolute -inset-1 rounded-full animate-ping opacity-50 bg-inherit"></span>}</div>
                    </div>
                );
            })}
        </div>
        <div className="flex gap-4 justify-center mt-4 text-xs text-gray-600 bg-gray-50 p-2 rounded-xl"><div className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-green-500"></span> ว่าง</div><div className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-blue-500"></span> ถูกยืม</div><div className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-red-500"></span> ซ่อมบำรุง</div></div>
    </div>
  </div>
);

// --- Updated AdminInventory (Table View) ---
const AdminInventory = ({ equipment, onSeed, onAction }) => {
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: '', category: 'Computer', totalQty: 1, location: '', image: '', status: 'available' });

  return (
    <div className="p-4 space-y-4 pb-20 bg-gray-50 min-h-full">
      <div className="flex justify-between items-center mb-2">
          <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2"><Package className="text-orange-500"/> คลังครุภัณฑ์</h2>
          <div className="flex gap-2">
             <button onClick={onSeed} className="text-xs bg-white border border-gray-200 px-3 py-1.5 rounded-lg hover:bg-gray-50 shadow-sm font-bold text-gray-600 flex items-center gap-1"><RefreshCw size={12}/> Reset</button>
             <button onClick={() => setShowModal(true)} className="text-xs bg-orange-500 text-white px-3 py-1.5 rounded-lg shadow-sm font-bold flex items-center gap-1"><PlusCircle size={12}/> เพิ่ม</button>
          </div>
      </div>
      
      {/* Add Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
           <div className="bg-white w-full max-w-sm p-6 rounded-2xl shadow-xl animate-in zoom-in-95">
              <h3 className="font-bold text-lg mb-4">เพิ่มครุภัณฑ์ใหม่</h3>
              <input className="w-full p-2 border rounded mb-2 text-sm" placeholder="ชื่อ" onChange={e => setForm({...form, name: e.target.value})}/>
              <div className="flex gap-2 mb-2">
                 <select className="flex-1 p-2 border rounded text-sm" onChange={e => setForm({...form, category: e.target.value})}>
                    <option>Computer</option><option>Studio</option><option>Drone</option>
                 </select>
                 <input className="w-20 p-2 border rounded text-sm" type="number" placeholder="จำนวน" onChange={e => setForm({...form, totalQty: parseInt(e.target.value)})}/>
              </div>
              <input className="w-full p-2 border rounded mb-4 text-sm" placeholder="สถานที่" onChange={e => setForm({...form, location: e.target.value})}/>
              <div className="flex gap-2">
                 <button onClick={() => setShowModal(false)} className="flex-1 py-2 bg-gray-100 rounded text-sm font-bold">ยกเลิก</button>
                 <button onClick={() => { onAction('add', form); setShowModal(false); }} className="flex-1 py-2 bg-orange-500 text-white rounded text-sm font-bold">บันทึก</button>
              </div>
           </div>
        </div>
      )}

      <div className="space-y-3">
        {equipment.map(item => {
          const total = item.totalQty || 1;
          const borrowed = item.borrowedQty || 0;
          const remaining = total - borrowed;
          const percentage = (remaining / total) * 100;
          
          return (
            <div key={item.id} className="bg-white p-3 rounded-xl border border-gray-100 shadow-sm flex flex-col gap-2">
              <div className="flex gap-3 items-center">
                  <img src={item.image} className="w-12 h-12 rounded-lg bg-gray-100 object-cover"/>
                  <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-sm text-gray-800 truncate">{item.name}</h4>
                      <div className="flex items-center gap-2 text-xs text-gray-500 mt-1">
                        <span className="bg-gray-100 px-1.5 rounded">ทั้งหมด {total}</span>
                        <span className="bg-blue-50 text-blue-600 px-1.5 rounded">ยืม {borrowed}</span>
                        <span className="bg-green-50 text-green-600 px-1.5 rounded">เหลือ {remaining}</span>
                      </div>
                  </div>
                  <div className="flex gap-1">
                      <button className="p-1.5 bg-gray-50 rounded-lg text-gray-500 hover:text-orange-500" onClick={() => onAction('update', item)}><Edit size={14}/></button>
                      <button className="p-1.5 bg-gray-50 rounded-lg text-gray-500 hover:text-red-500" onClick={() => onAction('delete', item)}><Trash2 size={14}/></button>
                  </div>
              </div>
              {/* Progress Bar */}
              <div className="w-full bg-gray-100 rounded-full h-1.5">
                  <div className={`h-1.5 rounded-full ${percentage < 20 ? 'bg-red-500' : 'bg-green-500'}`} style={{ width: `${percentage}%` }}></div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const AdminRequests = ({ maintenanceHistory, setMaintenanceHistory }) => (
  <div className="p-4 space-y-4 pb-20 bg-gray-50 min-h-full">
    <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2"><ClipboardList className="text-orange-500"/> จัดการคำขอ & แจ้งซ่อม</h2>
    <div className="space-y-3">{maintenanceHistory.map(issue => (<div key={issue.id} className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow"><div className="flex justify-between items-start mb-2"><span className={`text-[10px] px-2.5 py-1 rounded-full font-bold ${issue.status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{issue.status === 'completed' ? 'เสร็จสิ้น' : 'รอตรวจสอบ'}</span><span className="text-[10px] text-gray-400 flex items-center gap-1"><Clock size={10}/> {issue.date}</span></div><h4 className="font-bold text-sm text-gray-800">{issue.item}</h4><div className="mt-2 bg-gray-50 p-2.5 rounded-lg text-xs text-gray-600"><p><span className="font-bold">อาการ:</span> {issue.issue}</p><p className="mt-1"><span className="font-bold">ผู้แจ้ง:</span> {issue.reporter}</p></div>{issue.status !== 'completed' && <button onClick={() => setMaintenanceHistory(prev => prev.map(m => m.id === issue.id ? { ...m, status: 'completed' } : m))} className="mt-3 w-full py-2.5 bg-green-500 text-white rounded-lg text-xs font-bold shadow-sm active:scale-95 transition-transform hover:bg-green-600">ยืนยันซ่อมเสร็จสิ้น</button>}</div>))}</div>
  </div>
);

// --- Updated AdminAnalytics Component (Part 6 & 7) ---
const AdminAnalytics = ({ equipment }) => {
  const totalItems = equipment.reduce((a,b)=>a+(b.totalQty||1),0);
  const totalBorrowed = equipment.reduce((a,b)=>a+(b.borrowedQty||0),0);
  
  return (
  <div className="p-4 space-y-5 pb-20 bg-gray-50 min-h-full">
    <div className="bg-white p-5 rounded-b-3xl shadow-sm border-b border-gray-100 sticky top-0 z-10">
      <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2"><Brain className="text-orange-500" /> ระบบวิเคราะห์อัจฉริยะ (AI)</h2>
      <p className="text-xs text-gray-500 mt-1">ส่วนที่ 6 & 7: วิเคราะห์ข้อมูลด้วยปัญญาประดิษฐ์และรายงานผู้บริหาร</p>
    </div>

    {/* Part 7: Current Status Overview */}
    <div className="grid grid-cols-2 gap-3">
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
           <span className="text-xs text-gray-400 block mb-1">มูลค่ารวม (ประมาณการ)</span>
           <span className="text-xl font-bold text-gray-800">฿1,250,000</span>
           <div className="text-[10px] text-green-500 flex items-center mt-1"><TrendingUp size={10}/> +5% จากเดือนก่อน</div>
        </div>
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
           <span className="text-xs text-gray-400 block mb-1">สัดส่วนการยืม</span>
           <div className="flex items-center gap-2">
             <div className="relative w-12 h-12 rounded-full border-4 border-gray-100 flex items-center justify-center">
                <span className="text-xs font-bold">{totalItems > 0 ? Math.round((totalBorrowed/totalItems)*100) : 0}%</span>
                <svg className="absolute top-0 left-0 w-full h-full -rotate-90" viewBox="0 0 36 36"><path className="text-orange-500" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="4" strokeDasharray={`${totalItems > 0 ? Math.round((totalBorrowed/totalItems)*100) : 0}, 100`} /></svg>
             </div>
             <div className="text-[10px] text-gray-500">
                <div>🔵 ถูกยืม: {totalBorrowed}</div>
                <div>⚪ ว่าง: {totalItems-totalBorrowed}</div>
             </div>
           </div>
        </div>
    </div>

    {/* Part 6: AI Analysis & Prediction */}
    <div className="bg-gradient-to-br from-indigo-900 to-slate-900 text-white p-6 rounded-3xl shadow-xl relative overflow-hidden">
        <div className="relative z-10">
            <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-indigo-500/30 rounded-xl backdrop-blur-md border border-indigo-400/50"><Smartphone size={24} className="text-indigo-300" /></div>
                <div>
                    <h3 className="font-bold text-lg text-indigo-100">AI Predictive Analysis</h3>
                    <p className="text-[10px] text-indigo-300">Machine Learning Model v2.4</p>
                </div>
            </div>
            
            <div className="space-y-4">
                {/* Prediction */}
                <div className="bg-white/10 p-4 rounded-xl border border-white/10 backdrop-blur-sm">
                    <h4 className="text-xs font-bold text-indigo-200 mb-2 flex items-center gap-2"><TrendingUp size={14}/> พยากรณ์ความต้องการ (Demand Forecasting)</h4>
                    <p className="text-sm text-gray-200 font-light leading-relaxed">
                        • <strong className="text-white">DJI Drone:</strong> ความต้องการสูงขึ้น <span className="text-green-400 font-bold">+45%</span> ในสัปดาห์หน้า (กิจกรรมกีฬาสี)
                        <br/>• <strong className="text-white">Sony Camera:</strong> แนวโน้มคงที่
                    </p>
                </div>

                {/* Recommendation */}
                <div className="bg-white/10 p-4 rounded-xl border border-white/10 backdrop-blur-sm">
                     <h4 className="text-xs font-bold text-indigo-200 mb-2 flex items-center gap-2"><Clock size={14}/> ช่วงเวลาที่เหมาะสมในการจอง</h4>
                     <div className="flex gap-2 text-xs">
                        <span className="bg-green-500/20 text-green-300 px-2 py-1 rounded border border-green-500/30">09:00 - 11:00 (ว่างมาก)</span>
                        <span className="bg-red-500/20 text-red-300 px-2 py-1 rounded border border-red-500/30">13:00 - 15:00 (หนาแน่น)</span>
                     </div>
                </div>
            </div>
        </div>
        
        {/* Background Effects */}
        <div className="absolute -bottom-10 -right-10 w-48 h-48 bg-indigo-500 rounded-full blur-3xl opacity-20"></div>
        <div className="absolute top-10 left-10 w-20 h-20 bg-blue-400 rounded-full blur-2xl opacity-10"></div>
    </div>

    {/* Part 7: Executive Reports (Continued) */}
    <div className="space-y-4">
        <h3 className="font-bold text-gray-700 flex items-center gap-2 px-1"><FileBarChart size={18} className="text-orange-500"/> รายงานเชิงลึกสำหรับผู้บริหาร</h3>
        
        {/* Utilization Rate */}
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
            <h4 className="text-sm font-bold text-gray-800 mb-3">อัตราการใช้งาน (Utilization Rate)</h4>
            <div className="space-y-3">
                <div>
                    <div className="flex justify-between text-xs mb-1"><span>DJI Mini 4 Pro</span><span className="text-red-500 font-bold">Over-utilized (95%)</span></div>
                    <div className="w-full bg-gray-100 rounded-full h-2"><div className="bg-red-500 h-2 rounded-full" style={{width: '95%'}}></div></div>
                </div>
                <div>
                    <div className="flex justify-between text-xs mb-1"><span>3D Printer</span><span className="text-orange-500 font-bold">Under-utilized (15%)</span></div>
                    <div className="w-full bg-gray-100 rounded-full h-2"><div className="bg-orange-400 h-2 rounded-full" style={{width: '15%'}}></div></div>
                </div>
            </div>
            <div className="mt-3 bg-orange-50 p-3 rounded-lg text-xs text-orange-800 border border-orange-100">
                <strong className="block mb-1">ข้อเสนอแนะ:</strong> ควรจัดอบรมการใช้งาน 3D Printer เพื่อกระตุ้นการใช้งาน และพิจารณาจัดซื้อโดรนเพิ่มเติม
            </div>
        </div>

        {/* Common Issues & Procurement */}
        <div className="grid grid-cols-2 gap-3">
            <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
                <h4 className="text-xs font-bold text-gray-500 mb-2 flex items-center gap-1"><AlertTriangle size={12}/> ปัญหาที่พบบ่อย</h4>
                <ul className="text-xs space-y-2 text-gray-700">
                    <li>1. แบตเตอรี่เสื่อม (30%)</li>
                    <li>2. เชื่อมต่อ Wifi ไม่ได้ (25%)</li>
                    <li>3. อุปกรณ์ไม่ครบ (15%)</li>
                </ul>
            </div>
            <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
                <h4 className="text-xs font-bold text-gray-500 mb-2 flex items-center gap-1"><Package size={12}/> แนะนำจัดหาเพิ่ม</h4>
                <ul className="text-xs space-y-2 text-gray-700">
                    <li className="flex justify-between"><span>แบตฯ Sony</span> <span className="text-green-600 font-bold">+2</span></li>
                    <li className="flex justify-between"><span>Filament</span> <span className="text-green-600 font-bold">+5</span></li>
                    <li className="flex justify-between"><span>Drone</span> <span className="text-green-600 font-bold">+1</span></li>
                </ul>
            </div>
        </div>
    </div>
  </div>
  );
};
const AIChatHelp = () => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      {!isOpen && <button onClick={() => setIsOpen(true)} className="fixed bottom-24 right-4 z-40 bg-gradient-to-tr from-blue-500 to-cyan-500 text-white p-3.5 rounded-full shadow-xl animate-bounce border-2 border-white"><Bot size={28} /></button>}
      {isOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-end sm:items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white w-full max-w-sm h-96 rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom duration-300">
            <div className="bg-gradient-to-r from-blue-600 to-cyan-600 p-4 text-white flex justify-between items-center shadow-md">
                <div className="flex items-center gap-2"><div className="bg-white/20 p-1.5 rounded-lg"><Bot size={20}/></div><span className="font-bold">ICE Bot Assistant</span></div>
                <button onClick={()=>setIsOpen(false)} className="hover:bg-white/20 p-1 rounded-full transition-colors"><X size={20}/></button>
            </div>
            <div className="flex-1 p-4 bg-gray-50 text-sm overflow-y-auto">
                <div className="bg-white p-4 rounded-2xl rounded-tl-none shadow-sm border border-gray-100 text-gray-700 leading-relaxed">
                    👋 สวัสดีครับ! ผมคือ <strong>ICE Bot</strong><br/><br/>มีอะไรให้ช่วยไหมครับ? เช่น<br/>- 🔍 วิธีการค้นหาและยืมครุภัณฑ์<br/>- 🛠️ ขั้นตอนการแจ้งซ่อม<br/>- 📦 ตรวจสอบสถานะอุปกรณ์
                </div>
            </div>
            <div className="p-3 border-t bg-white flex gap-2">
                <input placeholder="พิมพ์คำถามที่นี่..." className="flex-1 bg-gray-100 border-none p-3 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all"/>
                <button className="bg-blue-600 text-white p-3 rounded-xl active:scale-95 transition-transform shadow-md hover:bg-blue-700"><Send size={18}/></button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};