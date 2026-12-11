
/* =========================================
   MARS SPACE - MAIN JAVASCRIPT
   ========================================= */

const $ = id => document.getElementById(id);
const DB = {
  users: "marsUsers",
  groups: "marsGroups",
  courses: "marsCourses",
  courseProgress: "marsCourseProgress",
  homework: "marsHomework",
  submissions: "marsSubmissions",
  grades: "marsGrades",
  attendance: "marsAttendance",
  feedbacks: "marsFeedbacks",
  announcements: "marsAnnouncements",
  messages: "marsPrivateMessages",
  session: "marsSession"
};

function load(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

function save(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

let users = load(DB.users, []);
let groups = load(DB.groups, []);
let courses = load(DB.courses, []);
let courseProgress = load(DB.courseProgress, {});
let homework = load(DB.homework, []);
let submissions = load(DB.submissions, []);
let grades = load(DB.grades, []);
let attendance = load(DB.attendance, {});
let feedbacks = load(DB.feedbacks, []);
let announcements = load(DB.announcements, []);
let messages = load(DB.messages, {});
let currentUser = load(DB.session, null);
let activeChat = null;
let activeCourseLesson = {};

const ADMIN_EMAIL = "admin@mars.uz";
const ADMIN_PASSWORD = "MarsAdmin_2026#Uz";

const roleNames = {
  admin: "Administrator",
  teacher: "O‘qituvchi",
  student: "O‘quvchi",
  parent: "Ota-ona"
};

function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

function id() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function today() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
}

function persistAll() {
  save(DB.users, users);
  save(DB.groups, groups);
  save(DB.courses, courses);
  save(DB.courseProgress, courseProgress);
  save(DB.homework, homework);
  save(DB.submissions, submissions);
  save(DB.grades, grades);
  save(DB.attendance, attendance);
  save(DB.feedbacks, feedbacks);
  save(DB.announcements, announcements);
  save(DB.messages, messages);
}

/* =========================================
   DEMO ACCOUNTS AND INITIAL DATA
   ========================================= */

function initialize() {
  if (!groups.length) {
    groups = [
      { id:"G01", name:"Frontend Pro", teacher:"teacher1@mars.uz", days:"Dushanba / Chorshanba / Juma", time:"10:00", room:"301-xona" },
      { id:"G02", name:"Backend Start", teacher:"teacher2@mars.uz", days:"Seshanba / Payshanba / Shanba", time:"14:00", room:"302-xona" },
      { id:"G03", name:"Computer Science", teacher:"teacher3@mars.uz", days:"Dushanba / Chorshanba / Juma", time:"16:00", room:"303-xona" }
    ];
  }

  const demoTeachers = [
    { name:"Azizbek Karimov", email:"teacher1@mars.uz", password:"Teacher@123", role:"teacher", groupId:"G01" },
    { name:"Jasur Aliyev", email:"teacher2@mars.uz", password:"Teacher@123", role:"teacher", groupId:"G02" },
    { name:"Madina Sobirova", email:"teacher3@mars.uz", password:"Teacher@123", role:"teacher", groupId:"G03" }
  ];

  demoTeachers.forEach(t => {
    const found = users.find(u => u.email === t.email);
    if (!found) users.push(t);
    else Object.assign(found, t);
  });

  const names = [
    "Shohjahon Akbarshoh","Muhammad Ali","Abdulloh Karimov",
    "Sardor Rustamov","Javohir Akramov","Azizbek Olimov",
    "Diyorbek Xasanov","Islom Karimov","Samandar Aliyev",
    "Behruz Sobirov","Asadbek Rahimov","Shahzod Qodirov",
    "Miraziz Tursunov","Akmaljon Ergashev","Umidbek Nurmatov"
  ];

  names.forEach((name, i) => {
    const email = `student${i+1}@mars.uz`;
    if (!users.some(u => u.email === email)) {
      users.push({
        name,
        email,
        password:"Student@123",
        role:"student",
        groupId: i < 5 ? "G01" : i < 10 ? "G02" : "G03"
      });
    }
  });

  const admin = users.find(u => u.email === ADMIN_EMAIL);
  if (!admin) {
    users.push({
      name:"MARS Administrator",
      email:ADMIN_EMAIL,
      password:ADMIN_PASSWORD,
      role:"admin"
    });
  } else {
    Object.assign(admin, {
      name:"MARS Administrator",
      password:ADMIN_PASSWORD,
      role:"admin"
    });
  }

  if (!users.some(u => u.email === "parent1@mars.uz")) {
    users.push({
      name:"Akbarshoh Ota-onasi",
      email:"parent1@mars.uz",
      password:"Parent@123",
      role:"parent",
      childEmail:"student1@mars.uz",
      groupId:"G01",
      createdAt:new Date().toISOString()
    });
  }

  if (localStorage.getItem(DB.courses) === null) {
    courses = [
      {
        id:"C01",
        title:"Frontend Pro — Web Dasturlash",
        groupId:"G01",
        teacherEmail:"teacher1@mars.uz",
        months:2,
        totalDays:60,
        lessonCount:20,
        hoursPerLesson:2,
        days:"Dushanba / Chorshanba / Juma",
        time:"10:00",
        room:"301-xona",
        description:"HTML, CSS, Tailwind va JavaScript bo‘yicha bosqichma-bosqich amaliy kurs.",
        monthlyPlan:[
          { month:1, lessons:10, topic:"HTML5, CSS3, Flexbox, Grid va Responsive dizayn" },
          { month:2, lessons:10, topic:"JavaScript asoslari, DOM va amaliy loyiha yechish" }
        ],
        createdAt:new Date().toISOString()
      },
      {
        id:"C02",
        title:"Backend Start — Node.js & API",
        groupId:"G02",
        teacherEmail:"teacher2@mars.uz",
        months:2,
        totalDays:60,
        lessonCount:20,
        hoursPerLesson:2,
        days:"Seshanba / Payshanba / Shanba",
        time:"14:00",
        room:"302-xona",
        description:"Server tomoni dasturlash, ma’lumotlar bazasi va REST API yaratish.",
        monthlyPlan:[
          { month:1, lessons:10, topic:"Node.js, Express va routing asoslari" },
          { month:2, lessons:10, topic:"Ma’lumotlar bazasi, autentifikatsiya va deploy" }
        ],
        createdAt:new Date().toISOString()
      }
    ];
  }

  if (localStorage.getItem(DB.feedbacks) === null) {
    feedbacks = [
      {
        id:"F01",
        category:"teacher_to_student",
        fromEmail:"teacher1@mars.uz",
        fromName:"Azizbek Karimov",
        fromRole:"teacher",
        toEmail:"student1@mars.uz",
        toName:"Shohjahon Akbarshoh",
        toRole:"student",
        studentEmail:"student1@mars.uz",
        rating:5,
        text:"Darslarda faol qatnashmoqda, uy vazifalarini o‘z vaqtida va sifatli bajaryapti.",
        date:today(),
        createdAt:new Date().toISOString()
      },
      {
        id:"F02",
        category:"student_to_teacher",
        fromEmail:"student1@mars.uz",
        fromName:"Shohjahon Akbarshoh",
        fromRole:"student",
        toEmail:"teacher1@mars.uz",
        toName:"Azizbek Karimov",
        toRole:"teacher",
        studentEmail:"student1@mars.uz",
        rating:5,
        text:"Darslar juda tushunarli va qiziqarli o‘tmoqda, amaliy mashqlar ko‘p!",
        date:today(),
        createdAt:new Date().toISOString()
      }
    ];
  }

  persistAll();
}

initialize();

/* =========================================
   AUTHENTICATION
   ========================================= */

function showTab(tab) {
  $("loginForm").classList.toggle("hidden", tab !== "login");
  $("registerForm").classList.toggle("hidden", tab !== "register");
  $("loginTab").className = tab === "login" ? "btn" : "btn-secondary";
  $("registerTab").className = tab === "register" ? "btn" : "btn-secondary";
  $("authMessage").textContent = "";
}

$("loginForm").addEventListener("submit", e => {
  e.preventDefault();

  const email = $("loginEmail").value.trim().toLowerCase();
  const password = $("loginPassword").value;

  const user = users.find(u =>
    u.email.toLowerCase() === email && u.password === password
  );

  if (!user) {
    $("authMessage").textContent = "Login yoki parol noto‘g‘ri!";
    return;
  }

  currentUser = user;
  save(DB.session, currentUser);
  startApp();
});

$("regRole").addEventListener("change", () => {
  $("regChildEmail").classList.toggle("hidden", $("regRole").value !== "parent");
});

$("registerForm").addEventListener("submit", e => {
  e.preventDefault();

  const role = $("regRole").value === "parent" ? "parent" : "student";
  const name = $("regName").value.trim();
  const email = $("regEmail").value.trim().toLowerCase();
  const password = $("regPassword").value;
  const childInput = $("regChildEmail").value.trim().toLowerCase();

  if (!email || /\s/.test(email)) {
    $("authMessage").textContent = "Loginda bo‘sh joy (probel) bo‘lmasligi kerak!";
    return;
  }

  if (users.some(u => u.email.toLowerCase() === email)) {
    $("authMessage").textContent = "Bu login allaqachon ro‘yxatdan o‘tgan!";
    return;
  }

  let childEmail = "";
  let groupId = null;

  if (role === "parent" && childInput) {
    const child = users.find(u => u.role === "student" && u.email.toLowerCase() === childInput);
    if (!child) {
      $("authMessage").textContent = "Farzandingiz logini topilmadi! Bo‘sh qoldiring yoki to‘g‘ri login yozing.";
      return;
    }
    childEmail = child.email;
    groupId = child.groupId || null;
  }

  users.push({
    name,
    email,
    password,
    role,
    groupId,
    ...(role === "parent" ? { childEmail } : {}),
    createdAt:new Date().toISOString()
  });

  save(DB.users, users);
  $("registerForm").reset();
  $("regChildEmail").classList.add("hidden");
  showTab("login");
  $("authMessage").textContent = "Muvaffaqiyatli ro‘yxatdan o‘tdingiz. Endi kiring!";
});

/* =========================================
   APP START / NAVIGATION
   ========================================= */

function startApp() {
  if (!currentUser) return;

  currentUser = users.find(u => u.email === currentUser.email);

  if (!currentUser) {
    logout();
    return;
  }

  $("auth").classList.add("hidden");
  $("app").classList.remove("hidden");

  const name = currentUser.name;
  const first = name.charAt(0).toUpperCase();

  $("sideName").textContent = name;
  $("topName").textContent = name;
  $("sideRole").textContent = roleNames[currentUser.role];
  $("sideAvatar").textContent = first;
  $("topAvatar").textContent = first;

  $("adminNav").classList.toggle("hidden", currentUser.role !== "admin");
  $("welcome").textContent = `Xush kelibsiz, ${name}!`;

  buildDashboard();
  navigate("dashboard");
}

function navigate(page) {
  if (!currentUser) return;
  if (page === "admin" && currentUser.role !== "admin") return;

  document.querySelectorAll(".section").forEach(section => section.classList.add("hidden"));
  $(page).classList.remove("hidden");

  document.querySelectorAll(".nav-btn").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.page === page);
  });

  const titles = {
    dashboard:"Bosh sahifa",
    groups:"Guruhlar",
    timetable:"Dars jadvali",
    courses:"Kurslar va jadval",
    homework:"Uy vazifalari",
    submissions:"Topshiriqlar",
    grades:"Baholar va reyting",
    attendance:"Davomat",
    feedback:"Feedback",
    chat:"Shaxsiy chat",
    announcements:"E’lonlar",
    profile:"Mening profilim",
    admin:"Admin boshqaruvi"
  };

  $("pageTitle").textContent = titles[page] || "MARS SPACE";

  const renderers = {
    dashboard:buildDashboard,
    groups:renderGroups,
    timetable:renderTimetable,
    courses:renderCourses,
    homework:renderHomework,
    submissions:renderSubmissions,
    grades:renderGrades,
    attendance:renderAttendance,
    feedback:renderFeedback,
    chat:renderChat,
    announcements:renderAnnouncements,
    profile:renderProfile,
    admin:renderAdmin
  };

  renderers[page]?.();
}

function logout() {
  localStorage.removeItem(DB.session);
  currentUser = null;
  activeChat = null;
  location.reload();
}

/* =========================================
   COMMON HELPERS
   ========================================= */

function myChild() {
  if (currentUser?.role !== "parent") return null;
  return users.find(u => u.role === "student" && u.email === currentUser.childEmail) || null;
}

function myGroups() {
  if (currentUser.role === "admin") return groups;
  if (currentUser.role === "teacher") {
    return groups.filter(g => g.teacher === currentUser.email || g.id === currentUser.groupId);
  }
  if (currentUser.role === "parent") {
    const child = myChild();
    return child?.groupId ? groups.filter(g => g.id === child.groupId) : [];
  }
  return groups.filter(g => g.id === currentUser.groupId);
}

function myCourses() {
  if (currentUser.role === "admin") return courses;
  if (currentUser.role === "teacher") {
    const groupIds = myGroups().map(g => g.id);
    return courses.filter(c =>
      c.teacherEmail === currentUser.email ||
      !c.groupId ||
      groupIds.includes(c.groupId)
    );
  }
  if (currentUser.role === "parent") {
    const child = myChild();
    if (!child) return [];
    return courses.filter(c => !c.groupId || c.groupId === child.groupId);
  }
  return courses.filter(c => !c.groupId || c.groupId === currentUser.groupId);
}

function courseTotalHours(course) {
  return Number((Number(course.lessonCount || 0) * Number(course.hoursPerLesson || 0)).toFixed(1));
}

function courseProgressKey(courseId, email = currentUser?.email) {
  return `${courseId}__${email}`;
}

function solvedLessonsMap(courseId, email = currentUser?.email) {
  return courseProgress[courseProgressKey(courseId, email)] || {};
}

function studentsIn(groupId) {
  return users.filter(u => u.role === "student" && u.groupId === groupId);
}

function teacherOf(group) {
  return users.find(u => u.email === group.teacher);
}

function myHomework() {
  if (currentUser.role === "admin") return homework;
  if (currentUser.role === "teacher") {
    const ids = myGroups().map(g => g.id);
    return homework.filter(h => ids.includes(h.groupId));
  }
  if (currentUser.role === "parent") {
    const child = myChild();
    return child?.groupId ? homework.filter(h => h.groupId === child.groupId) : [];
  }
  return homework.filter(h => h.groupId === currentUser.groupId);
}

function statCard(icon, label, value, note="") {
  return `<div class="stat-card">
    <div class="flex justify-between items-center">
      <span class="text-slate-400 text-sm">${esc(label)}</span>
      <span class="text-2xl">${icon}</span>
    </div>
    <div class="text-3xl font-black mt-3">${esc(value)}</div>
    <p class="text-xs text-slate-500 mt-2">${esc(note)}</p>
  </div>`;
}

function emptyState(text) {
  return `<div class="panel rounded-2xl p-8 text-center text-slate-400">${esc(text)}</div>`;
}

/* =========================================
   DASHBOARD
   ========================================= */

function buildDashboard() {
  const studentCount = users.filter(u => u.role === "student").length;
  const teacherCount = users.filter(u => u.role === "teacher").length;
  const groupCount = groups.length;

  let stats = [];

  if (currentUser.role === "admin") {
    stats = [
      statCard("👨‍🎓","O‘quvchilar",studentCount,"Platformadagi jami o‘quvchilar"),
      statCard("👨‍🏫","Ustozlar",teacherCount,"Faol ustozlar"),
      statCard("👥","Guruhlar",groupCount,"Yaratilgan guruhlar"),
      statCard("📚","Vazifalar",homework.length,"Jami berilgan vazifalar")
    ];
  } else if (currentUser.role === "teacher") {
    const ids = myGroups().map(g => g.id);
    const count = studentsInGroups(ids).length;
    stats = [
      statCard("👨‍🎓","O‘quvchilar",count,"Sizning guruhlaringiz"),
      statCard("👥","Guruhlar",ids.length,"Biriktirilgan guruhlar"),
      statCard("📚","Vazifalar",myHomework().length,"Berilgan vazifalar"),
      statCard("📤","Topshiriqlar",submissions.filter(s => myHomework().some(h => h.id === s.homeworkId)).length,"Kelgan javoblar")
    ];
  } else if (currentUser.role === "parent") {
    const child = myChild();
    const childGrades = child ? grades.filter(g => g.studentEmail === child.email) : [];
    const average = childGrades.length
      ? (childGrades.reduce((sum,g) => sum + Number(g.score),0) / childGrades.length).toFixed(1)
      : "—";
    const childCourses = myCourses();
    const totalLessons = childCourses.reduce((sum,c) => sum + (Number(c.lessonCount) || 0), 0);
    const totalSolved = child
      ? childCourses.reduce((sum,c) => {
          const map = solvedLessonsMap(c.id, child.email);
          return sum + Object.keys(map).filter(k => Number(k) >= 1 && Number(k) <= Number(c.lessonCount || 0)).length;
        }, 0)
      : 0;
    const childGroupName = child?.groupId
      ? (groups.find(g => g.id === child.groupId)?.name || child.groupId)
      : "Guruhsiz";

    stats = [
      statCard("👨‍🎓","Farzandingiz",child ? child.name : "Biriktirilmagan",child ? childGroupName : "Admin biriktirishi kutilmoqda"),
      statCard("🏆","O‘rtacha baho",average,"100 ballik tizim"),
      statCard("📊","Davomat",child ? attendanceCount(child.email) : 0,"Qayd etilgan darslar"),
      statCard("🎓","Kurs yechish",`${totalSolved}/${totalLessons}`,"Bajarilgan darslar")
    ];
  } else {
    const mySubs = submissions.filter(s => s.studentEmail === currentUser.email);
    const myGrades = grades.filter(g => g.studentEmail === currentUser.email);
    const average = myGrades.length
      ? (myGrades.reduce((sum,g) => sum + Number(g.score),0) / myGrades.length).toFixed(1)
      : "—";

    stats = [
      statCard("📚","Vazifalar",myHomework().length,"Sizning guruhingiz vazifalari"),
      statCard("📤","Topshirilgan",mySubs.length,"Yuborgan topshiriqlaringiz"),
      statCard("🏆","O‘rtacha baho",average,"100 ballik tizim"),
      statCard("📊","Davomat",attendanceCount(currentUser.email),"Qayd etilgan darslar")
    ];
  }

  $("dashboardStats").innerHTML = stats.join("");

  const actions = currentUser.role === "admin"
    ? [
        ["⚙️","Admin boshqaruvi","admin"],
        ["🎓","Kurslar va jadval","courses"],
        ["📝","Feedbacklar","feedback"],
        ["💬","Shaxsiy chat","chat"]
      ]
    : currentUser.role === "parent"
      ? [
          ["🗓️","Dars jadvali","timetable"],
          ["🏆","Reyting va baholar","grades"],
          ["📚","Uyga vazifa","homework"],
          ["📊","Davomat","attendance"],
          ["📝","Teacher feedback","feedback"],
          ["💬","Ustoz bilan chat","chat"]
        ]
      : [
          ["🎓","Kurslar va jadval","courses"],
          ["🗓️","Dars jadvali","timetable"],
          ["📚","Vazifalar","homework"],
          ["📝","Feedback","feedback"]
        ];

  $("quickActions").innerHTML = actions.map(a => `
    <button onclick="navigate('${a[2]}')" class="bg-[#0b1322] hover:bg-slate-700 rounded-xl p-4 text-left transition">
      <span class="text-2xl">${a[0]}</span>
      <p class="font-semibold mt-2">${a[1]}</p>
    </button>
  `).join("");

  const visible = announcements.filter(a => canSeeAnnouncement(a)).slice(-3).reverse();

  $("dashboardAnnouncements").innerHTML = visible.length
    ? visible.map(a => `<div class="bg-[#0b1322] rounded-xl p-3">
        <b>${esc(a.title)}</b>
        <p class="text-sm text-slate-400 mt-1">${esc(a.text)}</p>
      </div>`).join("")
    : `<p class="text-slate-500 text-sm">Hozircha e’lonlar yo‘q.</p>`;
}

function studentsInGroups(groupIds) {
  return users.filter(u => u.role === "student" && groupIds.includes(u.groupId));
}

/* =========================================
   GROUPS AND TIMETABLE
   ========================================= */

function renderGroups() {
  const list = myGroups();

  $("groupsContent").innerHTML = list.length ? list.map(g => {
    const teacher = teacherOf(g);
    const members = studentsIn(g.id);

    return `<div class="panel rounded-2xl p-5">
      <div class="flex justify-between gap-3">
        <div><p class="text-xs text-orange-400 font-bold">${esc(g.id)}</p>
          <h3 class="text-xl font-black mt-1">${esc(g.name)}</h3></div>
        <span class="text-3xl">👥</span>
      </div>
      <div class="grid sm:grid-cols-2 gap-3 text-sm text-slate-400 mt-5">
        <p>👨‍🏫 ${esc(teacher?.name || "Ustoz belgilanmagan")}</p>
        <p>🕒 ${esc(g.time)}</p>
        <p>📅 ${esc(g.days)}</p>
        <p>📍 ${esc(g.room)}</p>
      </div>
      <div class="border-t border-slate-700 mt-5 pt-4">
        <p class="font-bold mb-3">O‘quvchilar (${members.length})</p>
        ${members.length ? members.map(u => `
          <div class="flex items-center gap-3 py-2 border-b border-slate-800 last:border-0">
            <div class="avatar">${esc(u.name[0])}</div>
            <div><p class="text-sm font-semibold">${esc(u.name)}</p><p class="text-xs text-slate-500">${esc(u.email)}</p></div>
          </div>`).join("") : `<p class="text-slate-500 text-sm">Hozircha o‘quvchi yo‘q.</p>`}
      </div>
    </div>`;
  }).join("") : emptyState("Sizga hali guruh biriktirilmagan.");
}

function renderTimetable() {
  const list = myGroups();
  const courseList = myCourses();

  const groupCards = list.map(g => `
    <div class="panel rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
      <div>
        <p class="text-orange-400 text-xs font-bold">${esc(g.id)}</p>
        <h3 class="text-xl font-black mt-1">${esc(g.name)}</h3>
        <p class="text-slate-400 text-sm mt-2">👨‍🏫 ${esc(teacherOf(g)?.name || "Ustoz belgilanmagan")}</p>
        <p class="text-slate-400 text-sm mt-1">📅 ${esc(g.days)} · 📍 ${esc(g.room)}</p>
      </div>
      <div class="bg-orange-500/10 border border-orange-500/30 rounded-2xl px-6 py-4 text-center">
        <p class="text-xs text-orange-300">DARS VAQTI</p>
        <p class="text-3xl font-black text-orange-400">${esc(g.time)}</p>
      </div>
    </div>`).join("");

  const courseCards = courseList.length ? `
    <div class="pt-4">
      <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
        <h3 class="font-bold text-lg">🎓 Kurs jadvallari</h3>
        <button type="button" onclick="navigate('courses')" class="btn-secondary text-sm">Kurslar bo‘limiga o‘tish →</button>
      </div>
      <div class="space-y-3">
        ${courseList.map(c => {
          const teacher = users.find(u => u.email === c.teacherEmail);
          const group = groups.find(g => g.id === c.groupId);
          return `
            <div class="panel rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p class="text-orange-400 text-xs font-bold">${esc(group ? `${group.name} (${group.id})` : "Barcha guruhlar")}</p>
                <h4 class="text-lg font-black mt-1">${esc(c.title)}</h4>
                <p class="text-slate-400 text-sm mt-1">👨‍🏫 ${esc(teacher?.name || "Ustoz belgilanmagan")} · 📅 ${esc(c.days)} · 📍 ${esc(c.room)}</p>
                <p class="text-xs text-slate-400 mt-2">📆 ${esc(c.months)} oy · 🗓️ ${esc(c.totalDays)} kunlik · 📚 ${esc(c.lessonCount)} ta dars · ⏱️ ${esc(courseTotalHours(c))} soat</p>
              </div>
              <div class="bg-orange-500/10 border border-orange-500/30 rounded-2xl px-5 py-3 text-center">
                <p class="text-xs text-orange-300">VAQT</p>
                <p class="text-2xl font-black text-orange-400">${esc(c.time)}</p>
              </div>
            </div>`;
        }).join("")}
      </div>
    </div>` : "";

  $("timetableContent").innerHTML = (groupCards || courseCards)
    ? groupCards + courseCards
    : emptyState("Dars jadvali hali belgilanmagan.");
}

/* =========================================
   COURSES, SCHEDULE AND SOLVING
   ========================================= */

function renderCourses() {
  const isStudent = currentUser.role === "student";
  const isTeacher = currentUser.role === "teacher";
  const isParent = currentUser.role === "parent";

  $("coursesTitle").textContent = isStudent
    ? "🎓 Kurslar jadvali va kurs yechish"
    : isParent
      ? "🎓 Farzandim kurslari va jadvali"
      : isTeacher
        ? "🎓 Kurs jadvali va oylik darslar rejasi"
        : "🎓 Barcha kurslar va darslar rejasi";

  $("coursesSubtitle").textContent = isStudent
    ? "Kurslaringiz necha kunlik ekani, jadvali, oylik rejasi va darslarni yechish."
    : isParent
      ? "Farzandingiz o‘qiyotgan kurs jadvali, muddati, oylik rejasi va dars yechish natijalari."
      : isTeacher
        ? "Siz biriktirilgan kurslar jadvali, dars soatlari, oylik reja va o‘quvchilar natijalari."
        : "Platformadagi barcha kurslar, muddatlari va oylik dars rejalari.";

  if (isParent && !myChild()) {
    $("coursesContent").innerHTML = emptyState("Sizga hali farzandingiz biriktirilmagan. Administrator biriktirgandan so‘ng kurslar ko‘rinadi.");
    return;
  }

  const list = [...myCourses()].reverse();
  if (!list.length) {
    $("coursesContent").innerHTML = emptyState("Hozircha sizga biriktirilgan kurslar mavjud emas.");
    return;
  }

  $("coursesContent").innerHTML = list.map(c => {
    const teacher = users.find(u => u.email === c.teacherEmail);
    const group = groups.find(g => g.id === c.groupId);
    const totalHours = courseTotalHours(c);
    const plan = Array.isArray(c.monthlyPlan) ? c.monthlyPlan : [];

    const planHtml = plan.length ? `
      <div class="bg-[#0b1322] border border-slate-800 rounded-xl p-4 mt-4">
        <p class="font-bold text-sm mb-3">📅 Oylik darslar rejasi</p>
        <div class="grid sm:grid-cols-2 gap-3">
          ${plan.map(p => `
            <div class="bg-[#111a2b] border border-slate-800 rounded-xl p-3">
              <div class="flex items-center justify-between gap-2">
                <span class="text-xs font-bold text-orange-400">${esc(p.month)}-oy</span>
                <span class="text-xs px-2 py-0.5 rounded-md bg-orange-500/15 text-orange-300">${esc(p.lessons)} ta dars</span>
              </div>
              <p class="text-sm text-slate-300 mt-1.5">${esc(p.topic || "Reja mavzulari")}</p>
            </div>`).join("")}
        </div>
      </div>` : "";

    let extraHtml = "";

    if (isStudent) {
      const solvedMap = solvedLessonsMap(c.id);
      const totalLessons = Number(c.lessonCount) || 0;
      const solvedCount = Object.keys(solvedMap).filter(k => Number(k) >= 1 && Number(k) <= totalLessons).length;
      const percent = totalLessons ? Math.round((solvedCount / totalLessons) * 100) : 0;
      const selectedLesson = activeCourseLesson[c.id] || findNextUnsolvedLesson(c, solvedMap);

      let lessonOffset = 0;
      const monthlyLessonsHtml = plan.length
        ? plan.map(p => {
            const count = Number(p.lessons) || 0;
            const start = lessonOffset + 1;
            const end = Math.min(totalLessons, lessonOffset + count);
            lessonOffset += count;
            if (start > totalLessons) return "";
            return renderLessonButtonsBlock(`${p.month}-oy (${start}–${end}-darslar): ${p.topic || ""}`, start, end, c.id, solvedMap, selectedLesson);
          }).join("") + (lessonOffset < totalLessons
            ? renderLessonButtonsBlock(`Qo‘shimcha darslar (${lessonOffset + 1}–${totalLessons})`, lessonOffset + 1, totalLessons, c.id, solvedMap, selectedLesson)
            : "")
        : renderLessonButtonsBlock(`Barcha darslar (1–${totalLessons})`, 1, totalLessons, c.id, solvedMap, selectedLesson);

      const selectedData = selectedLesson ? solvedMap[selectedLesson] : null;

      extraHtml = `
        <div class="border-t border-slate-700 mt-5 pt-5">
          <div class="flex flex-wrap items-center justify-between gap-3 mb-2">
            <h4 class="font-bold text-base">🧩 Kurs yechish</h4>
            <span class="text-sm font-bold text-orange-400">${solvedCount} / ${totalLessons} dars yechildi (${percent}%)</span>
          </div>
          <div class="w-full h-2.5 bg-[#0b1322] rounded-full overflow-hidden mb-4">
            <div class="h-full bg-orange-500 transition-all" style="width:${percent}%"></div>
          </div>
          <div class="space-y-4">${monthlyLessonsHtml}</div>
          ${selectedLesson ? `
            <div class="bg-[#0b1322] border border-orange-500/30 rounded-xl p-4 mt-4">
              <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
                <p class="font-bold text-sm text-orange-400">${selectedLesson}-darsni yechish</p>
                ${selectedData ? `<span class="text-xs text-green-400 font-semibold">✅ Yechildi · ${new Date(selectedData.solvedAt).toLocaleDateString("uz-UZ")}</span>` : `<span class="text-xs text-slate-400">Yechilmagan</span>`}
              </div>
              <form onsubmit="submitCourseLesson(event,'${esc(c.id)}',${selectedLesson})" class="space-y-3">
                <textarea id="solve-answer-${esc(c.id)}" rows="2" class="field text-sm" placeholder="${selectedLesson}-dars bo‘yicha yechimingiz, javobingiz yoki havolani yozing..." required>${esc(selectedData?.answer || "")}</textarea>
                <div class="flex flex-wrap gap-2">
                  <button class="btn text-sm">${selectedData ? "Yechimni yangilash ✓" : `${selectedLesson}-darsni yechish ✓`}</button>
                </div>
              </form>
            </div>` : ""}
        </div>`;
    } else if (isParent) {
      const child = myChild();
      const solvedMap = child ? solvedLessonsMap(c.id, child.email) : {};
      const totalLessons = Number(c.lessonCount) || 0;
      const solvedCount = Object.keys(solvedMap).filter(k => Number(k) >= 1 && Number(k) <= totalLessons).length;
      const percent = totalLessons ? Math.round((solvedCount / totalLessons) * 100) : 0;

      extraHtml = `
        <div class="border-t border-slate-700 mt-5 pt-4">
          <div class="flex flex-wrap items-center justify-between gap-3 mb-2">
            <p class="font-bold text-sm">👨‍🎓 ${esc(child?.name || "Farzand")} — kurs yechish natijasi</p>
            <span class="text-sm font-bold text-orange-400">${solvedCount} / ${totalLessons} dars yechildi (${percent}%)</span>
          </div>
          <div class="w-full h-2.5 bg-[#0b1322] rounded-full overflow-hidden">
            <div class="h-full bg-orange-500 transition-all" style="width:${percent}%"></div>
          </div>
        </div>`;
    } else {
      const targetStudents = c.groupId
        ? studentsIn(c.groupId)
        : users.filter(u => u.role === "student");
      const totalLessons = Number(c.lessonCount) || 0;

      extraHtml = `
        <div class="border-t border-slate-700 mt-5 pt-4">
          <p class="font-bold text-sm mb-3">📊 O‘quvchilarning kurs yechish holati (${targetStudents.length} nafar)</p>
          ${targetStudents.length ? `
            <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
              ${targetStudents.map(st => {
                const map = solvedLessonsMap(c.id, st.email);
                const done = Object.keys(map).filter(k => Number(k) >= 1 && Number(k) <= totalLessons).length;
                return `
                  <div class="bg-[#0b1322] rounded-xl px-3 py-2 flex items-center justify-between gap-2 text-sm">
                    <span class="truncate">${esc(st.name)}</span>
                    <span class="text-xs font-bold ${done > 0 ? "text-green-400" : "text-slate-500"}">${done}/${totalLessons} dars</span>
                  </div>`;
              }).join("")}
            </div>` : `<p class="text-slate-500 text-sm">Bu kursga hali o‘quvchi biriktirilmagan.</p>`}
        </div>`;
    }

    return `
      <div class="panel rounded-2xl p-6">
        <div class="flex flex-wrap justify-between items-start gap-4">
          <div>
            <span class="text-xs text-orange-400 font-bold">${esc(group ? `${group.name} (${group.id})` : "Barcha guruhlar")}</span>
            <h3 class="text-2xl font-black mt-1">${esc(c.title)}</h3>
            ${c.description ? `<p class="text-sm text-slate-400 mt-2">${esc(c.description)}</p>` : ""}
          </div>
          <div class="bg-orange-500/10 border border-orange-500/30 rounded-2xl px-5 py-3 text-center">
            <p class="text-[11px] text-orange-300 font-bold">KURS MUDDATI</p>
            <p class="text-xl font-black text-orange-400">${esc(c.totalDays)} kunlik</p>
            <p class="text-xs text-slate-400">${esc(c.months)} oy</p>
          </div>
        </div>

        <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-5">
          <div class="bg-[#0b1322] rounded-xl p-3">
            <p class="text-xs text-slate-400">📆 Davomiyligi</p>
            <p class="font-bold mt-1">${esc(c.months)} oy (${esc(c.totalDays)} kun)</p>
          </div>
          <div class="bg-[#0b1322] rounded-xl p-3">
            <p class="text-xs text-slate-400">📚 Darslar soni</p>
            <p class="font-bold mt-1">${esc(c.lessonCount)} marta dars</p>
          </div>
          <div class="bg-[#0b1322] rounded-xl p-3">
            <p class="text-xs text-slate-400">⏱️ Dars soati</p>
            <p class="font-bold mt-1">${esc(c.hoursPerLesson)} soat / Jami ${esc(totalHours)} soat</p>
          </div>
          <div class="bg-[#0b1322] rounded-xl p-3">
            <p class="text-xs text-slate-400">🗓️ Jadval</p>
            <p class="font-bold mt-1 text-sm">${esc(c.days)} · ${esc(c.time)}</p>
            <p class="text-xs text-slate-500 mt-0.5">👨‍🏫 ${esc(teacher?.name || "Ustoz belgilanmagan")} · 📍 ${esc(c.room)}</p>
          </div>
        </div>

        ${planHtml}
        ${extraHtml}
      </div>`;
  }).join("");
}

function findNextUnsolvedLesson(course, solvedMap) {
  const total = Number(course.lessonCount) || 0;
  for (let i = 1; i <= total; i++) {
    if (!solvedMap[i]) return i;
  }
  return total >= 1 ? 1 : null;
}

function renderLessonButtonsBlock(heading, start, end, courseId, solvedMap, selectedLesson) {
  const buttons = [];
  for (let num = start; num <= end; num++) {
    const isSolved = Boolean(solvedMap[num]);
    const isSelected = selectedLesson === num;
    const cls = isSelected
      ? "bg-orange-500 text-white border-orange-400"
      : isSolved
        ? "bg-green-500/15 text-green-400 border-green-500/30 hover:bg-green-500/25"
        : "bg-[#0b1322] text-slate-300 border-slate-700 hover:border-orange-500/50";
    buttons.push(`
      <button type="button" onclick="selectCourseLesson('${esc(courseId)}',${num})" class="border rounded-xl px-3 py-2 text-xs font-bold transition ${cls}">
        ${isSolved ? "✅" : "📝"} ${num}-dars
      </button>`);
  }

  return `
    <div>
      <p class="text-xs text-slate-400 font-semibold mb-2">${esc(heading)}</p>
      <div class="flex flex-wrap gap-2">${buttons.join("")}</div>
    </div>`;
}

function selectCourseLesson(courseId, lessonNum) {
  activeCourseLesson[courseId] = lessonNum;
  renderCourses();
}

function submitCourseLesson(e, courseId, lessonNum) {
  e.preventDefault();
  if (currentUser.role !== "student") return;

  const input = $(`solve-answer-${courseId}`);
  const answer = input ? input.value.trim() : "";
  if (!answer) {
    alert("Yechim yoki javobingizni kiriting!");
    return;
  }

  const key = courseProgressKey(courseId);
  if (!courseProgress[key]) courseProgress[key] = {};
  courseProgress[key][lessonNum] = {
    answer,
    solvedAt:new Date().toISOString()
  };

  save(DB.courseProgress, courseProgress);

  const course = courses.find(c => c.id === courseId);
  if (course) {
    activeCourseLesson[courseId] = findNextUnsolvedLesson(course, courseProgress[key]);
  }
  renderCourses();
}

/* =========================================
   HOMEWORK CREATION AND LIST
   ========================================= */

function renderHomework() {
  const isTeacher = ["teacher","admin"].includes(currentUser.role);
  $("homeworkCreate").classList.toggle("hidden", !isTeacher);

  if (isTeacher) {
    $("hwGroup").innerHTML = myGroups().map(g =>
      `<option value="${esc(g.id)}">${esc(g.name)} (${esc(g.id)})</option>`
    ).join("");
  }

  const list = [...myHomework()].reverse();

  $("homeworkList").innerHTML = list.length ? list.map(h => {
    const submitted = submissions.filter(s => s.homeworkId === h.id).length;
    const group = groups.find(g => g.id === h.groupId);

    return `<div class="panel rounded-2xl p-5">
      <div class="flex justify-between gap-3">
        <span class="text-xs text-orange-400 font-bold">${esc(group?.name || h.groupId)}</span>
        <span class="text-xs text-slate-500">Muddat: ${esc(h.deadline)}</span>
      </div>
      <h3 class="text-xl font-bold mt-3">${esc(h.title)}</h3>
      <p class="text-slate-400 text-sm mt-3 whitespace-pre-wrap">${esc(h.description)}</p>
      <div class="flex justify-between items-center mt-5 pt-4 border-t border-slate-700">
        <span class="text-xs text-slate-500">Ustoz: ${esc(h.teacherName)}</span>
        ${currentUser.role === "student"
          ? `<button class="btn" onclick="openSubmit('${h.id}')">Topshirish →</button>`
          : currentUser.role === "parent"
            ? (() => {
                const child = myChild();
                const sub = child ? submissions.find(s => s.homeworkId === h.id && s.studentEmail === child.email) : null;
                return sub
                  ? `<span class="text-xs font-bold ${sub.status === "checked" ? "text-green-400" : "text-yellow-300"}">${sub.status === "checked" ? `✅ Tekshirildi (${sub.score}/100)` : "⏳ Topshirilgan"}</span>`
                  : `<span class="text-xs text-slate-400">Topshirilmagan</span>`;
              })()
            : `<span class="text-sm text-slate-400">Topshirilgan: ${submitted}</span>`}
      </div>
    </div>`;
  }).join("") : emptyState("Hozircha uy vazifalari mavjud emas.");
}

$("homeworkForm").addEventListener("submit", e => {
  e.preventDefault();
  if (!["teacher","admin"].includes(currentUser.role)) return;

  const groupId = $("hwGroup").value;
  const allowed = myGroups().some(g => g.id === groupId);
  if (!allowed) return alert("Bu guruh sizga biriktirilmagan!");

  homework.push({
    id:id(),
    title:$("hwTitle").value.trim(),
    description:$("hwDescription").value.trim(),
    groupId,
    deadline:$("hwDeadline").value,
    teacherEmail:currentUser.email,
    teacherName:currentUser.name,
    createdAt:new Date().toISOString()
  });

  save(DB.homework, homework);
  $("homeworkForm").reset();
  renderHomework();
  alert("Uy vazifasi yaratildi!");
});

/* =========================================
   HOMEWORK SUBMISSION
   ========================================= */

function openSubmit(homeworkId) {
  const h = homework.find(x => x.id === homeworkId);
  if (!h) return;

  const answer = prompt(`"${h.title}" vazifasiga javobingizni yozing yoki havola yuboring:`);
  if (!answer || !answer.trim()) return;

  const existing = submissions.find(s =>
    s.homeworkId === homeworkId && s.studentEmail === currentUser.email
  );

  if (existing && existing.status === "checked") {
    alert("Bu topshiriq allaqachon tekshirilgan.");
    return;
  }

  if (existing) {
    existing.answer = answer.trim();
    existing.submittedAt = new Date().toISOString();
    existing.status = "pending";
  } else {
    submissions.push({
      id:id(),
      homeworkId,
      studentEmail:currentUser.email,
      studentName:currentUser.name,
      answer:answer.trim(),
      submittedAt:new Date().toISOString(),
      status:"pending",
      score:null,
      feedback:""
    });
  }

  save(DB.submissions, submissions);
  alert("Topshiriq yuborildi!");
}

function renderSubmissions() {
  let list = submissions;

  if (currentUser.role === "student") {
    list = submissions.filter(s => s.studentEmail === currentUser.email);
  } else if (currentUser.role === "parent") {
    const child = myChild();
    list = child ? submissions.filter(s => s.studentEmail === child.email) : [];
  } else if (currentUser.role === "teacher") {
    const homeworkIds = myHomework().map(h => h.id);
    list = submissions.filter(s => homeworkIds.includes(s.homeworkId));
  }

  $("submissionsContent").innerHTML = list.length ? [...list].reverse().map(s => {
    const h = homework.find(x => x.id === s.homeworkId);

    return `<div class="panel rounded-2xl p-5">
      <div class="flex flex-wrap justify-between gap-3">
        <div><p class="text-xs text-orange-400">${esc(h?.title || "Vazifa")}</p>
          <h3 class="font-bold mt-1">${esc(s.studentName)}</h3></div>
        <span class="text-xs rounded-full px-3 py-1 ${s.status === "checked" ? "bg-green-500/15 text-green-400" : "bg-yellow-500/15 text-yellow-300"}">${s.status === "checked" ? "Tekshirildi" : "Tekshirilmoqda"}</span>
      </div>
      <div class="bg-[#0b1322] p-4 rounded-xl mt-4 whitespace-pre-wrap break-words">${esc(s.answer)}</div>
      <p class="text-xs text-slate-500 mt-3">Yuborilgan: ${new Date(s.submittedAt).toLocaleString("uz-UZ")}</p>
      ${s.status === "checked" ? `<p class="mt-3 text-green-400 font-bold">Baho: ${esc(s.score)}/100</p><p class="text-sm text-slate-400 mt-1">${esc(s.feedback)}</p>` : ""}
      ${["teacher","admin"].includes(currentUser.role) && s.status !== "checked" ? `
        <div class="grid sm:grid-cols-[120px_1fr_auto] gap-2 mt-4">
          <input id="score-${s.id}" type="number" min="0" max="100" placeholder="Baho" class="field">
          <input id="feedback-${s.id}" placeholder="Ustoz izohi" class="field">
          <button class="btn" onclick="gradeSubmission('${s.id}')">Baholash</button>
        </div>` : ""}
    </div>`;
  }).join("") : emptyState("Hozircha topshiriqlar mavjud emas.");
}

function gradeSubmission(submissionId) {
  const s = submissions.find(x => x.id === submissionId);
  if (!s) return;

  const score = Number($(`score-${submissionId}`).value);
  const feedback = $(`feedback-${submissionId}`).value.trim();

  if (!Number.isFinite(score) || score < 0 || score > 100) {
    alert("Baho 0 dan 100 gacha bo‘lishi kerak.");
    return;
  }

  s.score = score;
  s.feedback = feedback;
  s.status = "checked";

  grades.push({
    id:id(),
    studentEmail:s.studentEmail,
    studentName:s.studentName,
    homeworkId:s.homeworkId,
    score,
    feedback,
    teacher:currentUser.name,
    date:today()
  });

  save(DB.submissions, submissions);
  save(DB.grades, grades);
  renderSubmissions();
  alert("Topshiriq baholandi!");
}

/* =========================================
   GRADES AND RANKING
   ========================================= */

function buildStudentRankingList(list) {
  return list.map(u => {
    const mine = grades.filter(g => g.studentEmail === u.email);
    const average = mine.length
      ? mine.reduce((sum,g) => sum + Number(g.score),0) / mine.length
      : 0;
    return { ...u, average, total:mine.length };
  }).sort((a,b) => b.average - a.average || b.total - a.total);
}

function renderGrades() {
  const allStudents = users.filter(u => u.role === "student");
  const ranked = buildStudentRankingList(allStudents);

  if (currentUser.role === "student" || currentUser.role === "parent") {
    const target = currentUser.role === "parent" ? myChild() : currentUser;
    if (!target) {
      $("gradesContent").innerHTML = emptyState("Sizga hali farzandingiz biriktirilmagan.");
      return;
    }

    const mine = grades.filter(g => g.studentEmail === target.email);
    const average = mine.length
      ? (mine.reduce((sum,g) => sum + Number(g.score),0) / mine.length).toFixed(1)
      : "—";
    const overallRank = ranked.findIndex(u => u.email === target.email) + 1;
    const groupRanked = target.groupId
      ? buildStudentRankingList(allStudents.filter(u => u.groupId === target.groupId))
      : [];
    const groupRank = groupRanked.findIndex(u => u.email === target.email) + 1;
    const childGroupName = groups.find(g => g.id === target.groupId)?.name || "Guruhsiz";

    $("gradesContent").innerHTML = `
      ${currentUser.role === "parent" ? `<p class="text-sm text-slate-400">👨‍🎓 Farzandingiz: <b class="text-white">${esc(target.name)}</b> · ${esc(childGroupName)}</p>` : ""}
      <div class="grid sm:grid-cols-3 gap-4">
        ${statCard("🏆","O‘rtacha baho",average,"100 ballik tizim")}
        ${statCard("🥇","Umumiy reyting",overallRank ? `#${overallRank}` : "—",`Jami ${ranked.length} o‘quvchi ichida`)}
        ${statCard("👥","Guruh reytingi",groupRank ? `#${groupRank}` : "—",target.groupId ? `${childGroupName} (${groupRanked.length} nafar)` : "Guruhsiz")}
      </div>
      <div class="panel rounded-2xl p-5 mt-4">
        <h3 class="font-bold text-lg mb-4">Baholar tarixi</h3>
        ${mine.length ? [...mine].reverse().map(g => `
          <div class="flex justify-between gap-3 py-3 border-b border-slate-800 last:border-0">
            <div>
              <b>${esc(homework.find(h => h.id === g.homeworkId)?.title || "Vazifa")}</b>
              <p class="text-xs text-slate-500 mt-1">${esc(g.date)} · ${esc(g.teacher)}</p>
              ${g.feedback ? `<p class="text-xs text-slate-300 mt-1">💬 ${esc(g.feedback)}</p>` : ""}
            </div>
            <b class="text-orange-400 text-xl shrink-0">${esc(g.score)}/100</b>
          </div>`).join("") : `<p class="text-slate-500">Hali baholar yo‘q.</p>`}
      </div>
      <div class="panel rounded-2xl p-5 mt-4">
        <h3 class="font-bold text-lg mb-4">🏆 ${currentUser.role === "parent" ? "Farzandingiz reytingdagi o‘rni" : "O‘quvchilar reytingi"}</h3>
        ${ranked.map((u,i) => {
          const isTarget = u.email === target.email;
          return `
            <div class="flex items-center gap-3 py-3 px-2 rounded-xl border-b border-slate-800 last:border-0 ${isTarget ? "bg-orange-500/10 border border-orange-500/30 my-1" : ""}">
              <div class="w-9 h-9 rounded-xl ${i===0 ? "bg-orange-500" : isTarget ? "bg-orange-500/40" : "bg-slate-700"} grid place-items-center font-black">${i+1}</div>
              <div class="flex-1 min-w-0">
                <div class="flex flex-wrap items-center gap-2">
                  <b>${esc(u.name)}</b>
                  ${isTarget ? `<span class="text-[11px] px-2 py-0.5 rounded-md bg-orange-500/20 text-orange-300 font-bold">${currentUser.role === "parent" ? "Farzandingiz" : "Siz"}</span>` : ""}
                </div>
                <p class="text-xs text-slate-500">${esc(groups.find(g => g.id === u.groupId)?.name || "Guruhsiz")}</p>
              </div>
              <div class="text-right"><b class="text-orange-400">${u.total ? u.average.toFixed(1) : "—"}</b><p class="text-xs text-slate-500">O‘rtacha ball</p></div>
            </div>`;
        }).join("")}
      </div>`;
    return;
  }

  $("gradesContent").innerHTML = `
    <div class="panel rounded-2xl p-5">
      <h3 class="font-bold text-lg mb-4">🏆 O‘quvchilar reytingi</h3>
      ${ranked.map((u,i) => `
        <div class="flex items-center gap-3 py-3 border-b border-slate-800">
          <div class="w-9 h-9 rounded-xl ${i===0 ? "bg-orange-500" : "bg-slate-700"} grid place-items-center font-black">${i+1}</div>
          <div class="flex-1 min-w-0"><b>${esc(u.name)}</b><p class="text-xs text-slate-500">${esc(groups.find(g => g.id === u.groupId)?.name || "Guruhsiz")}</p></div>
          <div class="text-right"><b class="text-orange-400">${u.total ? u.average.toFixed(1) : "—"}</b><p class="text-xs text-slate-500">O‘rtacha ball</p></div>
        </div>`).join("")}
    </div>`;
}

/* =========================================
   ATTENDANCE
   ========================================= */

function attendanceCount(email) {
  let count = 0;
  Object.values(attendance).forEach(day => {
    Object.values(day).forEach(group => {
      if (group[email]) count++;
    });
  });
  return count;
}

function renderAttendance() {
  const container = $("attendanceContent");

  if (currentUser.role === "student" || currentUser.role === "parent") {
    const target = currentUser.role === "parent" ? myChild() : currentUser;
    if (!target) {
      container.innerHTML = emptyState("Sizga hali farzandingiz biriktirilmagan.");
      return;
    }

    const records = [];

    Object.entries(attendance).forEach(([date, day]) => {
      Object.entries(day).forEach(([groupId, members]) => {
        if (members[target.email]) {
          records.push({ date, groupId, status:members[target.email] });
        }
      });
    });

    const count = status => records.filter(r => r.status === status).length;

    container.innerHTML = `
      ${currentUser.role === "parent" ? `<p class="text-sm text-slate-400">👨‍🎓 Farzandingiz: <b class="text-white">${esc(target.name)}</b></p>` : ""}
      <div class="grid sm:grid-cols-3 gap-4">
        ${statCard("✅","Keldi",count("Keldi"))}
        ${statCard("⏰","Kechikdi",count("Kechikdi"))}
        ${statCard("❌","Kelmadi",count("Kelmadi"))}
      </div>
      <div class="panel rounded-2xl p-5 mt-5">
        <h3 class="font-bold mb-4">Davomat tarixi</h3>
        ${records.length ? records.reverse().map(r => `
          <div class="flex justify-between py-3 border-b border-slate-800">
            <span>${esc(r.date)}</span><b>${esc(r.status)}</b>
          </div>`).join("") : `<p class="text-slate-500">Davomat hali kiritilmagan.</p>`}
      </div>`;
    return;
  }

  const list = myGroups();

  container.innerHTML = list.length ? list.map(g => `
    <div class="panel rounded-2xl p-5">
      <h3 class="font-bold text-lg">${esc(g.name)}</h3>
      <p class="text-xs text-slate-500 mt-1">Davomat sanasi: ${today()}</p>
      <div class="space-y-3 mt-4">
        ${studentsIn(g.id).map(u => {
          const current = attendance[today()]?.[g.id]?.[u.email] || "Keldi";
          return `<div class="flex flex-wrap items-center gap-3 justify-between bg-[#0b1322] p-3 rounded-xl">
            <b class="text-sm">${esc(u.name)}</b>
            <div class="flex gap-2">
              <select id="att-${g.id}-${encodeURIComponent(u.email)}" class="field !w-auto !py-2">
                ${["Keldi","Kechikdi","Kelmadi"].map(s => `<option ${s===current?"selected":""}>${s}</option>`).join("")}
              </select>
              <button class="btn" onclick="saveAttendance('${g.id}','${encodeURIComponent(u.email)}')">Saqlash</button>
            </div>
          </div>`;
        }).join("")}
      </div>
    </div>`).join("") : emptyState("Sizga guruh biriktirilmagan.");
}

function saveAttendance(groupId, encodedEmail) {
  if (currentUser.role !== "teacher" && currentUser.role !== "admin") return;

  const email = decodeURIComponent(encodedEmail);
  const select = $(`att-${groupId}-${encodedEmail}`);

  if (!attendance[today()]) attendance[today()] = {};
  if (!attendance[today()][groupId]) attendance[today()][groupId] = {};

  attendance[today()][groupId][email] = select.value;
  save(DB.attendance, attendance);
  alert("Davomat saqlandi!");
}

/* =========================================
   FEEDBACK SYSTEM
   ========================================= */

function starsText(rating) {
  const r = Math.max(1, Math.min(5, Number(rating) || 5));
  return "★".repeat(r) + "☆".repeat(5 - r);
}

function renderFeedbackCard(f, showDelete = false) {
  return `
    <div class="bg-[#0b1322] border border-slate-800 rounded-xl p-4">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div class="flex flex-wrap items-center gap-2">
          <span class="font-bold text-sm">${esc(f.fromName)}</span>
          <span class="text-xs text-slate-500">(${esc(roleNames[f.fromRole] || f.fromRole)})</span>
          <span class="text-xs text-slate-500">→</span>
          <span class="font-semibold text-sm text-orange-400">${esc(f.toName)}</span>
          <span class="text-xs text-slate-500">(${esc(roleNames[f.toRole] || f.toRole)})</span>
        </div>
        <div class="flex items-center gap-2">
          <span class="text-yellow-400 text-sm tracking-wider">${starsText(f.rating)}</span>
          ${showDelete ? `<button type="button" onclick="deleteFeedback('${esc(f.id)}')" class="bg-red-500/15 text-red-400 px-2.5 py-1 rounded-lg text-xs">O‘chirish</button>` : ""}
        </div>
      </div>
      <p class="text-sm text-slate-200 mt-2.5 whitespace-pre-wrap">${esc(f.text)}</p>
      <p class="text-[11px] text-slate-500 mt-2">📅 ${esc(f.date)}</p>
    </div>`;
}

function renderFeedbackForm(heading, targetLabel, targets, category, studentEmail = "") {
  return `
    <div class="panel rounded-2xl p-5">
      <h3 class="font-bold text-lg mb-4">${esc(heading)}</h3>
      ${targets.length ? `
        <form onsubmit="submitFeedback(event,'${esc(category)}','${esc(studentEmail)}')" class="space-y-3">
          <div class="grid sm:grid-cols-[1fr_170px] gap-3">
            <select id="fbTarget" class="field" required>
              <option value="">${esc(targetLabel)}</option>
              ${targets.map(t => `<option value="${esc(t.email)}">${esc(t.name)} (${esc(t.email)})</option>`).join("")}
            </select>
            <select id="fbRating" class="field" required>
              <option value="5">★★★★★ (5/5)</option>
              <option value="4">★★★★☆ (4/5)</option>
              <option value="3">★★★☆☆ (3/5)</option>
              <option value="2">★★☆☆☆ (2/5)</option>
              <option value="1">★☆☆☆☆ (1/5)</option>
            </select>
          </div>
          <textarea id="fbText" rows="3" class="field" placeholder="Fikr va mulohazangizni yozing..." required></textarea>
          <button class="btn">Feedback yuborish →</button>
        </form>
      ` : `<p class="text-slate-400 text-sm">Hozircha feedback yuborish uchun mos foydalanuvchi topilmadi.</p>`}
    </div>`;
}

function renderFeedback() {
  const role = currentUser.role;
  const container = $("feedbackContent");
  const teachers = users.filter(u => u.role === "teacher");
  const allStudents = users.filter(u => u.role === "student");

  if (role === "student") {
    $("feedbackTitle").textContent = "📝 Student Feedback";
    $("feedbackSubtitle").textContent = "Ustozingizga dars bo‘yicha fikr yuboring va ustozdan kelgan feedbacklarni ko‘ring.";

    const myGroupObj = groups.find(g => g.id === currentUser.groupId);
    const orderedTeachers = myGroupObj?.teacher
      ? [
          ...teachers.filter(t => t.email === myGroupObj.teacher),
          ...teachers.filter(t => t.email !== myGroupObj.teacher)
        ]
      : teachers;

    const received = feedbacks.filter(f => f.toEmail === currentUser.email).slice().reverse();
    const sent = feedbacks.filter(f => f.fromEmail === currentUser.email).slice().reverse();

    container.innerHTML = `
      ${renderFeedbackForm("✍️ O‘qituvchiga feedback qoldirish","O‘qituvchini tanlang",orderedTeachers,"student_to_teacher",currentUser.email)}
      <div class="grid xl:grid-cols-2 gap-5">
        <div class="panel rounded-2xl p-5">
          <h3 class="font-bold text-lg mb-4">👨‍🏫 Ustozlardan kelgan feedbacklar (${received.length})</h3>
          <div class="space-y-3">${received.length ? received.map(f => renderFeedbackCard(f)).join("") : `<p class="text-slate-500 text-sm">Hozircha ustozlardan feedback kelmagan.</p>`}</div>
        </div>
        <div class="panel rounded-2xl p-5">
          <h3 class="font-bold text-lg mb-4">📤 Yuborgan feedbacklarim (${sent.length})</h3>
          <div class="space-y-3">${sent.length ? sent.map(f => renderFeedbackCard(f)).join("") : `<p class="text-slate-500 text-sm">Hali feedback yubormagansiz.</p>`}</div>
        </div>
      </div>`;
    return;
  }

  if (role === "teacher") {
    $("feedbackTitle").textContent = "📝 Teacher Feedback";
    $("feedbackSubtitle").textContent = "O‘quvchilarga fikr-mulohaza yozing (ota-onalar ham ko‘radi) va sizga kelgan feedbacklarni o‘qing.";

    const myGroupIds = myGroups().map(g => g.id);
    const myStudents = studentsInGroups(myGroupIds);
    const studentTargets = myStudents.length ? myStudents : allStudents;

    const received = feedbacks.filter(f => f.toEmail === currentUser.email).slice().reverse();
    const sent = feedbacks.filter(f => f.fromEmail === currentUser.email).slice().reverse();

    container.innerHTML = `
      ${renderFeedbackForm("✍️ O‘quvchi haqida feedback yozish","O‘quvchini tanlang",studentTargets,"teacher_to_student")}
      <div class="grid xl:grid-cols-2 gap-5">
        <div class="panel rounded-2xl p-5">
          <h3 class="font-bold text-lg mb-4">📥 O‘quvchi va ota-onalardan kelgan feedbacklar (${received.length})</h3>
          <div class="space-y-3">${received.length ? received.map(f => renderFeedbackCard(f)).join("") : `<p class="text-slate-500 text-sm">Hozircha sizga feedback kelmagan.</p>`}</div>
        </div>
        <div class="panel rounded-2xl p-5">
          <h3 class="font-bold text-lg mb-4">📤 O‘quvchilarga yozgan feedbacklarim (${sent.length})</h3>
          <div class="space-y-3">${sent.length ? sent.map(f => renderFeedbackCard(f)).join("") : `<p class="text-slate-500 text-sm">Hali feedback yozmagansiz.</p>`}</div>
        </div>
      </div>`;
    return;
  }

  if (role === "parent") {
    const child = myChild();
    $("feedbackTitle").textContent = "📝 Teacher Feedback";
    $("feedbackSubtitle").textContent = "Ustozlarning farzandingiz haqidagi fikr-mulohazalari va baholash izohlari.";

    if (!child) {
      container.innerHTML = emptyState("Sizga hali farzandingiz biriktirilmagan.");
      return;
    }

    const teacherFeedbacks = feedbacks
      .filter(f => f.fromRole === "teacher" && (f.toEmail === child.email || f.studentEmail === child.email))
      .slice()
      .reverse();

    const homeworkFeedbacks = submissions
      .filter(s => s.studentEmail === child.email && s.status === "checked" && s.feedback)
      .slice()
      .reverse();

    const childGroup = groups.find(g => g.id === child.groupId);
    const orderedTeachers = childGroup?.teacher
      ? [
          ...teachers.filter(t => t.email === childGroup.teacher),
          ...teachers.filter(t => t.email !== childGroup.teacher)
        ]
      : teachers;

    const sentByParent = feedbacks.filter(f => f.fromEmail === currentUser.email).slice().reverse();

    container.innerHTML = `
      <p class="text-sm text-slate-400">👨‍🎓 Farzandingiz: <b class="text-white">${esc(child.name)}</b></p>
      <div class="grid xl:grid-cols-2 gap-5">
        <div class="panel rounded-2xl p-5">
          <h3 class="font-bold text-lg mb-4">👨‍🏫 Ustozdan farzandim haqida feedback (${teacherFeedbacks.length})</h3>
          <div class="space-y-3">${teacherFeedbacks.length ? teacherFeedbacks.map(f => renderFeedbackCard(f)).join("") : `<p class="text-slate-500 text-sm">Hozircha ustozdan umumiy feedback yo‘q.</p>`}</div>
        </div>
        <div class="panel rounded-2xl p-5">
          <h3 class="font-bold text-lg mb-4">📚 Uy vazifalari bo‘yicha ustoz izohlari (${homeworkFeedbacks.length})</h3>
          <div class="space-y-3">
            ${homeworkFeedbacks.length ? homeworkFeedbacks.map(s => {
              const h = homework.find(x => x.id === s.homeworkId);
              return `
                <div class="bg-[#0b1322] border border-slate-800 rounded-xl p-4">
                  <div class="flex justify-between gap-2">
                    <b class="text-sm text-orange-400">${esc(h?.title || "Uy vazifasi")}</b>
                    <span class="text-xs font-bold text-green-400">${esc(s.score)}/100</span>
                  </div>
                  <p class="text-sm text-slate-200 mt-2">${esc(s.feedback)}</p>
                  <p class="text-[11px] text-slate-500 mt-2">Ustoz: ${esc(h?.teacherName || "Ustoz")}</p>
                </div>`;
            }).join("") : `<p class="text-slate-500 text-sm">Hozircha uy vazifalari bo‘yicha izohlar yo‘q.</p>`}
          </div>
        </div>
      </div>
      ${renderFeedbackForm("✍️ Ustozga feedback yuborish","Ustozni tanlang",orderedTeachers,"parent_to_teacher",child.email)}
      ${sentByParent.length ? `
        <div class="panel rounded-2xl p-5">
          <h3 class="font-bold text-lg mb-4">📤 Ustozlarga yuborgan feedbacklarim (${sentByParent.length})</h3>
          <div class="space-y-3">${sentByParent.map(f => renderFeedbackCard(f)).join("")}</div>
        </div>` : ""}`;
    return;
  }

  // ADMIN VIEW: Teacher Feedback & Student Feedback
  $("feedbackTitle").textContent = "📝 Admin — Teacher & Student Feedback";
  $("feedbackSubtitle").textContent = "O‘qituvchilar va o‘quvchilar bo‘yicha barcha feedbacklar nazorati.";

  const teacherFeedbackList = feedbacks
    .filter(f => f.toRole === "teacher" || f.fromRole === "teacher")
    .slice()
    .reverse();

  const studentFeedbackList = feedbacks
    .filter(f => f.fromRole === "student" || f.toRole === "student")
    .slice()
    .reverse();

  const avgRating = list => list.length
    ? (list.reduce((sum,f) => sum + (Number(f.rating) || 0),0) / list.length).toFixed(1)
    : "—";

  container.innerHTML = `
    <div class="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
      ${statCard("👨‍🏫","Teacher feedback",teacherFeedbackList.length,`O‘rtacha: ${avgRating(teacherFeedbackList)}/5`)}
      ${statCard("👨‍🎓","Student feedback",studentFeedbackList.length,`O‘rtacha: ${avgRating(studentFeedbackList)}/5`)}
      ${statCard("⭐","Jami feedbacklar",feedbacks.length,"Barcha rollar bo‘yicha")}
      ${statCard("👪","Ota-ona fikrlari",feedbacks.filter(f => f.fromRole === "parent").length,"Ota-onalar yuborgan")}
    </div>
    <div class="grid xl:grid-cols-2 gap-5">
      <div class="panel rounded-2xl p-5">
        <div class="flex items-center justify-between gap-2 mb-4">
          <h3 class="font-bold text-lg">👨‍🏫 Teacher Feedback (${teacherFeedbackList.length})</h3>
          <span class="text-xs px-2.5 py-1 rounded-full bg-orange-500/15 text-orange-400 font-bold">O‘qituvchilar</span>
        </div>
        <div class="space-y-3">
          ${teacherFeedbackList.length ? teacherFeedbackList.map(f => renderFeedbackCard(f, true)).join("") : `<p class="text-slate-500 text-sm">Hozircha teacher feedbacklar yo‘q.</p>`}
        </div>
      </div>
      <div class="panel rounded-2xl p-5">
        <div class="flex items-center justify-between gap-2 mb-4">
          <h3 class="font-bold text-lg">👨‍🎓 Student Feedback (${studentFeedbackList.length})</h3>
          <span class="text-xs px-2.5 py-1 rounded-full bg-orange-500/15 text-orange-400 font-bold">O‘quvchilar</span>
        </div>
        <div class="space-y-3">
          ${studentFeedbackList.length ? studentFeedbackList.map(f => renderFeedbackCard(f, true)).join("") : `<p class="text-slate-500 text-sm">Hozircha student feedbacklar yo‘q.</p>`}
        </div>
      </div>
    </div>`;
}

function submitFeedback(e, category, fixedStudentEmail) {
  e.preventDefault();
  const targetEmail = $("fbTarget")?.value;
  const rating = Number($("fbRating")?.value || 5);
  const text = $("fbText")?.value.trim();

  if (!targetEmail || !text) {
    alert("Qabul qiluvchi va feedback matnini kiriting!");
    return;
  }

  const targetUser = users.find(u => u.email === targetEmail);
  if (!targetUser) return;

  const studentEmail = fixedStudentEmail || (targetUser.role === "student" ? targetUser.email : "");

  feedbacks.push({
    id:id(),
    category,
    fromEmail:currentUser.email,
    fromName:currentUser.name,
    fromRole:currentUser.role,
    toEmail:targetUser.email,
    toName:targetUser.name,
    toRole:targetUser.role,
    studentEmail,
    rating,
    text,
    date:today(),
    createdAt:new Date().toISOString()
  });

  save(DB.feedbacks, feedbacks);
  renderFeedback();
  alert("Feedback yuborildi!");
}

function deleteFeedback(feedbackId) {
  if (currentUser.role !== "admin") return;
  if (!confirm("Ushbu feedbackni o‘chirmoqchimisiz?")) return;

  feedbacks = feedbacks.filter(f => f.id !== feedbackId);
  save(DB.feedbacks, feedbacks);
  renderFeedback();
}

/* =========================================
   PRIVATE CHAT
   ========================================= */

function chatKey(emailA, emailB) {
  return [emailA,emailB].sort().join("__");
}

function renderChat() {
  const search = $("contactSearch");
  search.oninput = renderChatContacts;
  renderChatContacts();
}

function renderChatContacts() {
  const query = $("contactSearch").value.trim().toLowerCase();
  const allowedRoles = currentUser.role === "parent"
    ? ["teacher","admin"]
    : ["teacher","admin"].includes(currentUser.role)
      ? ["teacher","student","parent","admin"]
      : ["teacher","student"];

  const contacts = users.filter(u =>
    u.email !== currentUser.email &&
    allowedRoles.includes(u.role) &&
    (u.name.toLowerCase().includes(query) || u.email.toLowerCase().includes(query))
  );

  $("chatContacts").innerHTML = contacts.length ? contacts.map(u => `
    <button onclick="openChat('${encodeURIComponent(u.email)}')" class="w-full flex items-center gap-3 text-left p-3 rounded-xl hover:bg-slate-700 ${activeChat === u.email ? "bg-slate-700" : "bg-[#0b1322]"}">
      <div class="avatar">${esc(u.name[0])}</div>
      <div class="min-w-0"><p class="font-bold text-sm truncate">${esc(u.name)}</p>
      <p class="text-xs text-slate-500">${roleNames[u.role]}</p></div>
    </button>`).join("") : `<p class="text-slate-500 text-sm p-3">Foydalanuvchi topilmadi.</p>`;
}

function openChat(encodedEmail) {
  const email = decodeURIComponent(encodedEmail);
  const contact = users.find(u => u.email === email);
  if (!contact) return;

  activeChat = email;
  $("chatHeader").textContent = `🔒 ${contact.name} · ${roleNames[contact.role]}`;
  renderChatContacts();
  renderMessages();
}

function renderMessages() {
  const container = $("messages");

  if (!activeChat) return;

  const key = chatKey(currentUser.email, activeChat);
  const list = messages[key] || [];

  container.innerHTML = list.length ? list.map(m => `
    <div class="mb-3 flex ${m.email === currentUser.email ? "justify-end" : "justify-start"}">
      <div class="max-w-[85%] rounded-2xl p-3 ${m.email === currentUser.email ? "bg-orange-600" : "bg-slate-700"}">
        <p class="text-xs text-orange-100 font-bold mb-1">${esc(m.name)}</p>
        <p class="text-sm whitespace-pre-wrap break-words">${esc(m.text)}</p>
        <p class="text-[10px] text-white/60 text-right mt-2">${esc(m.time)}</p>
      </div>
    </div>`).join("") : `<p class="text-center text-slate-500 mt-24">Birinchi xabarni yuboring!</p>`;

  container.scrollTop = container.scrollHeight;
}

$("chatForm").addEventListener("submit", e => {
  e.preventDefault();

  if (!activeChat) return alert("Avval suhbatni tanlang!");

  const text = $("chatInput").value.trim();
  if (!text) return;

  const key = chatKey(currentUser.email, activeChat);
  if (!messages[key]) messages[key] = [];

  messages[key].push({
    email:currentUser.email,
    name:currentUser.name,
    text,
    time:new Date().toLocaleTimeString("uz-UZ",{hour:"2-digit",minute:"2-digit"})
  });

  save(DB.messages, messages);
  $("chatInput").value = "";
  renderMessages();
});

/* =========================================
   ANNOUNCEMENTS
   ========================================= */

function canSeeAnnouncement(a) {
  if (currentUser.role === "admin") return true;
  if (a.target === "all") return true;
  if (a.target === "students") return currentUser.role === "student";
  if (a.target === "teachers") return currentUser.role === "teacher";
  if (a.target === "parents") return currentUser.role === "parent";
  return false;
}

function renderAnnouncements() {
  $("announcementCreate").classList.toggle("hidden", !["admin","teacher"].includes(currentUser.role));

  const list = announcements.filter(canSeeAnnouncement).slice().reverse();

  $("announcementsList").innerHTML = list.length ? list.map(a => `
    <div class="panel rounded-2xl p-5">
      <div class="flex justify-between gap-3">
        <h3 class="font-bold text-lg">${esc(a.title)}</h3>
        <span class="text-xs text-slate-500">${esc(a.date)}</span>
      </div>
      <p class="text-slate-300 mt-3 whitespace-pre-wrap">${esc(a.text)}</p>
      <p class="text-xs text-orange-400 mt-4">Muallif: ${esc(a.author)}</p>
    </div>`).join("") : emptyState("Hozircha e’lonlar yo‘q.");
}

$("announcementForm").addEventListener("submit", e => {
  e.preventDefault();
  if (!["admin","teacher"].includes(currentUser.role)) return;

  announcements.push({
    id:id(),
    title:$("annTitle").value.trim(),
    text:$("annText").value.trim(),
    target:currentUser.role === "teacher" ? "students" : $("annTarget").value,
    author:currentUser.name,
    date:today()
  });

  save(DB.announcements, announcements);
  $("announcementForm").reset();
  renderAnnouncements();
  alert("E’lon yuborildi!");
});

/* =========================================
   PROFILE SETTINGS
   ========================================= */

function renderProfile() {
  $("profileName").textContent = currentUser.name;
  $("profileRole").textContent = roleNames[currentUser.role];
  $("profileAvatar").textContent = currentUser.name[0].toUpperCase();
  $("profileNameInput").value = currentUser.name;
  $("profileEmail").value = currentUser.email;
  $("profilePassword").value = "";
  $("profileMessage").textContent = "";
}

$("profileForm").addEventListener("submit", e => {
  e.preventDefault();

  const name = $("profileNameInput").value.trim();
  const password = $("profilePassword").value;

  if (password && password.length < 6) {
    $("profileMessage").textContent = "Parol kamida 6 ta belgidan iborat bo‘lishi kerak.";
    return;
  }

  const user = users.find(u => u.email === currentUser.email);
  user.name = name;
  if (password) user.password = password;

  currentUser = user;
  save(DB.users, users);
  save(DB.session, currentUser);

  $("profileMessage").textContent = "Profil muvaffaqiyatli yangilandi!";
  startApp();
  navigate("profile");
});

/* =========================================
   ADMIN MANAGEMENT
   ========================================= */

let lastCreatedUser = null;

function generateUserPassword() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789";
  let pass = "Mars";
  for (let i = 0; i < 4; i++) {
    pass += chars[Math.floor(Math.random() * chars.length)];
  }
  $("newUserPassword").value = pass;
}

function showCreatedCredentialsCard(user, titleText = "Yangi foydalanuvchi yaratildi!") {
  lastCreatedUser = user;
  const card = $("adminCreatedCard");
  if (!card || !user) return;

  const childObj = user.role === "parent"
    ? users.find(u => u.role === "student" && u.email === user.childEmail)
    : null;
  const groupName = groups.find(g => g.id === user.groupId)?.name;
  const metaText = user.role === "parent"
    ? `Farzandi: ${childObj ? childObj.name : "Biriktirilmagan"}`
    : user.groupId
      ? `${groupName || user.groupId} (${user.groupId})`
      : "Guruhsiz";

  card.classList.remove("hidden");
  card.innerHTML = `
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <p class="text-green-400 font-bold text-sm">✅ ${esc(titleText)}</p>
        <p class="font-bold text-lg mt-1">${esc(user.name)} <span class="text-xs font-normal text-slate-400">· ${esc(roleNames[user.role])} · ${esc(metaText)}</span></p>
        <div class="flex flex-wrap gap-3 mt-2 text-sm">
          <span class="bg-[#0b1322] border border-slate-700 px-3 py-1.5 rounded-lg">Login: <b class="text-orange-400">${esc(user.email)}</b></span>
          <span class="bg-[#0b1322] border border-slate-700 px-3 py-1.5 rounded-lg">Parol: <b class="text-orange-400">${esc(user.password)}</b></span>
        </div>
      </div>
      <div class="flex gap-2">
        <button type="button" onclick="copyLastCredentials()" class="btn text-sm">📋 Nusxa olish</button>
        <button type="button" onclick="hideCreatedCredentialsCard()" class="btn-secondary text-sm">Yopish</button>
      </div>
    </div>`;
}

function hideCreatedCredentialsCard() {
  lastCreatedUser = null;
  $("adminCreatedCard").classList.add("hidden");
}

function copyLastCredentials() {
  if (!lastCreatedUser) return;
  const text = `MARS SPACE\nRol: ${roleNames[lastCreatedUser.role]}\nLogin: ${lastCreatedUser.email}\nParol: ${lastCreatedUser.password}`;
  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(text).then(() => alert("Login va parol nusxalandi!"));
  } else {
    prompt("Nusxa oling:", text);
  }
}

function isUnassignedUser(u) {
  if (u.role === "admin") return false;
  if (u.role === "parent") return !u.childEmail;
  return !u.groupId;
}

function toggleNewUserRoleFields() {
  const isParent = $("newUserRole")?.value === "parent";
  $("newUserGroup")?.classList.toggle("hidden", isParent);
  $("newUserChild")?.classList.toggle("hidden", !isParent);
}

function renderAdmin() {
  if (currentUser.role !== "admin") return;

  const students = users.filter(u => u.role === "student");
  const teachers = users.filter(u => u.role === "teacher");
  const parents = users.filter(u => u.role === "parent");
  const pending = users.filter(isUnassignedUser);

  $("adminStats").innerHTML = [
    statCard("👨‍🎓","O‘quvchilar",students.length),
    statCard("👨‍🏫","O‘qituvchilar",teachers.length),
    statCard("👪","Ota-onalar",parents.length,`${groups.length} ta guruh`),
    statCard("🆕","Biriktirilmagan",pending.length,"Yangi kirganlar")
  ].join("");

  $("newUserGroup").innerHTML =
    `<option value="">Guruhsiz qoldirish</option>` +
    groups.map(g => `<option value="${esc(g.id)}">${esc(g.name)} (${esc(g.id)})</option>`).join("");

  $("newUserChild").innerHTML =
    `<option value="">Farzandini tanlang (o‘quvchi)</option>` +
    students.map(s => `<option value="${esc(s.email)}">${esc(s.name)} (${esc(s.email)})</option>`).join("");

  toggleNewUserRoleFields();

  $("newGroupTeacher").innerHTML =
    `<option value="">Ustoz tanlang</option>` +
    teachers.map(t => `<option value="${esc(t.email)}">${esc(t.name)} (${esc(t.email)})</option>`).join("");

  $("newCourseGroup").innerHTML =
    `<option value="">Barcha guruhlar uchun</option>` +
    groups.map(g => `<option value="${esc(g.id)}">${esc(g.name)} (${esc(g.id)})</option>`).join("");

  $("newCourseTeacher").innerHTML =
    `<option value="">Ustoz tanlang</option>` +
    teachers.map(t => `<option value="${esc(t.email)}">${esc(t.name)} (${esc(t.email)})</option>`).join("");

  updateCoursePlanBuilder();
  renderAdminCoursesList();
  renderPendingUsers();

  $("adminUserSearch").oninput = renderAdminUsersList;
  $("adminUserFilter").onchange = renderAdminUsersList;
  renderAdminUsersList();
}

function updateCoursePlanBuilder() {
  const months = Math.max(1, Math.min(24, Number($("newCourseMonths")?.value || 2)));
  const totalDays = Math.max(1, Number($("newCourseTotalDays")?.value || 60));
  const lessonCount = Math.max(1, Number($("newCourseLessons")?.value || 20));
  const hoursPerLesson = Math.max(0.5, Number($("newCourseHours")?.value || 2));
  const totalHours = Number((lessonCount * hoursPerLesson).toFixed(1));

  const summary = $("courseDurationSummary");
  if (summary) {
    summary.textContent = `${months} oy · ${totalDays} kunlik · ${lessonCount} ta dars · Jami ${totalHours} soat`;
  }

  const container = $("monthlyPlanContainer");
  if (!container) return;

  const existingTopics = {};
  container.querySelectorAll("[data-month-topic]").forEach(el => {
    existingTopics[el.dataset.monthTopic] = el.value;
  });

  const baseCount = Math.floor(lessonCount / months);
  let remainder = lessonCount % months;

  const rows = [];
  for (let m = 1; m <= months; m++) {
    const count = baseCount + (remainder > 0 ? 1 : 0);
    if (remainder > 0) remainder--;
    rows.push(`
      <div class="grid sm:grid-cols-[90px_120px_1fr] gap-2 items-center">
        <span class="text-xs font-bold text-orange-400">${m}-oy</span>
        <input id="plan-lessons-${m}" type="number" min="1" max="${lessonCount}" value="${count}" class="field !py-2 text-sm" title="Shu oydagi darslar soni" required>
        <input id="plan-topic-${m}" data-month-topic="${m}" value="${esc(existingTopics[m] || "")}" class="field !py-2 text-sm" placeholder="${m}-oy darslar rejasi / mavzulari">
      </div>`);
  }

  container.innerHTML = rows.join("");
}

function renderAdminCoursesList() {
  const container = $("adminCoursesList");
  if (!container) return;

  container.innerHTML = courses.length ? [...courses].reverse().map(c => {
    const group = groups.find(g => g.id === c.groupId);
    const teacher = users.find(u => u.email === c.teacherEmail);
    const planText = (c.monthlyPlan || [])
      .map(p => `${p.month}-oy: ${p.lessons} dars${p.topic ? ` (${p.topic})` : ""}`)
      .join(" · ");

    return `
      <div class="bg-[#0b1322] rounded-xl p-4 flex flex-wrap justify-between items-start gap-3">
        <div class="min-w-0 flex-1">
          <div class="flex flex-wrap items-center gap-2">
            <span class="font-bold text-sm">${esc(c.title)}</span>
            <span class="text-xs px-2 py-0.5 rounded-md bg-orange-500/15 text-orange-400">${esc(c.months)} oy · ${esc(c.totalDays)} kunlik</span>
            <span class="text-xs px-2 py-0.5 rounded-md bg-slate-800 text-slate-300">${esc(c.lessonCount)} dars · ${esc(courseTotalHours(c))} soat</span>
          </div>
          <p class="text-xs text-slate-400 mt-1">
            ${esc(group ? `${group.name} (${group.id})` : "Barcha guruhlar")} · 👨‍🏫 ${esc(teacher?.name || "Ustoz belgilanmagan")} · 📅 ${esc(c.days)} ${esc(c.time)} · 📍 ${esc(c.room)}
          </p>
          ${planText ? `<p class="text-xs text-slate-500 mt-1.5">${esc(planText)}</p>` : ""}
        </div>
        <button type="button" onclick="deleteCourse('${esc(c.id)}')" class="bg-red-500/15 text-red-400 px-3 py-2 rounded-lg text-sm shrink-0">O‘chirish</button>
      </div>`;
  }).join("") : `<p class="text-slate-500 text-sm">Hozircha kurslar yaratilmagan.</p>`;
}

function deleteCourse(courseId) {
  if (currentUser.role !== "admin") return;
  if (!confirm("Ushbu kursni o‘chirmoqchimisiz?")) return;

  courses = courses.filter(c => c.id !== courseId);
  save(DB.courses, courses);
  renderAdmin();
}

function encodeEmail(email) {
  return encodeURIComponent(email).replace(/'/g, "%27");
}

function renderPendingUsers() {
  const pending = users.filter(isUnassignedUser).slice().reverse();
  const students = users.filter(u => u.role === "student");
  $("pendingUsersCount").textContent = `${pending.length} ta`;

  $("pendingUsersList").innerHTML = pending.length ? pending.map((u, idx) => {
    const encoded = encodeEmail(u.email);
    const selectId = `pending-target-${idx}`;
    const isParent = u.role === "parent";
    return `
      <div class="flex flex-wrap items-center gap-3 justify-between bg-[#0b1322] p-3 rounded-xl border border-orange-500/20">
        <div class="flex items-center gap-3 min-w-0">
          <div class="avatar">${esc(u.name[0])}</div>
          <div class="min-w-0">
            <p class="font-bold text-sm">${esc(u.name)}</p>
            <p class="text-xs text-slate-400 break-all">${esc(u.email)} · ${esc(roleNames[u.role])}</p>
          </div>
        </div>
        <div class="flex flex-wrap gap-2 items-center">
          <select onchange="changeUserRole('${encoded}',this.value)" class="field !w-auto !py-2 text-sm">
            <option value="student" ${u.role==="student"?"selected":""}>O‘quvchi</option>
            <option value="teacher" ${u.role==="teacher"?"selected":""}>O‘qituvchi</option>
            <option value="parent" ${u.role==="parent"?"selected":""}>Ota-ona</option>
          </select>
          ${isParent ? `
            <select id="${selectId}" class="field !w-auto !py-2 text-sm">
              <option value="">Farzandni tanlang</option>
              ${students.map(s => `<option value="${esc(s.email)}">${esc(s.name)} (${esc(s.email)})</option>`).join("")}
            </select>
            <button type="button" onclick="assignPendingParentChild('${encoded}','${selectId}')" class="btn !py-2 text-sm">Farzandni biriktirish</button>
          ` : `
            <select id="${selectId}" class="field !w-auto !py-2 text-sm">
              <option value="">Guruh tanlang</option>
              ${groups.map(g => `<option value="${esc(g.id)}">${esc(g.name)} (${esc(g.id)})</option>`).join("")}
            </select>
            <button type="button" onclick="assignPendingUserGroup('${encoded}','${selectId}')" class="btn !py-2 text-sm">Guruhga qo‘shish</button>
          `}
        </div>
      </div>`;
  }).join("") : `<p class="text-slate-500 text-sm">Hozircha biriktirilmagan foydalanuvchi yo‘q.</p>`;
}

function renderAdminUsersList() {
  const query = ($("adminUserSearch")?.value || "").trim().toLowerCase();
  const filter = $("adminUserFilter")?.value || "all";
  const students = users.filter(u => u.role === "student");

  const filtered = users.filter(u => {
    const matchesQuery = !query || u.name.toLowerCase().includes(query) || u.email.toLowerCase().includes(query);
    if (!matchesQuery) return false;
    if (filter === "student") return u.role === "student";
    if (filter === "teacher") return u.role === "teacher";
    if (filter === "parent") return u.role === "parent";
    if (filter === "nogroup") return isUnassignedUser(u);
    return true;
  });

  $("adminUsers").innerHTML = filtered.length ? filtered.map(u => {
    const encoded = encodeEmail(u.email);
    const groupObj = groups.find(g => g.id === u.groupId);
    const childObj = u.role === "parent" ? students.find(s => s.email === u.childEmail) : null;

    const badge = u.role === "admin"
      ? ""
      : u.role === "parent"
        ? childObj
          ? `<span class="text-xs px-2 py-0.5 rounded-md bg-slate-800 text-slate-300">👨‍🎓 Farzandi: ${esc(childObj.name)}</span>`
          : `<span class="text-xs px-2 py-0.5 rounded-md bg-orange-500/15 text-orange-400">Farzandsiz</span>`
        : groupObj
          ? `<span class="text-xs px-2 py-0.5 rounded-md bg-slate-800 text-slate-300">${esc(groupObj.name)} (${esc(groupObj.id)})</span>`
          : `<span class="text-xs px-2 py-0.5 rounded-md bg-orange-500/15 text-orange-400">Guruhsiz</span>`;

    return `
      <div class="flex flex-wrap items-center gap-3 justify-between bg-[#0b1322] p-3 rounded-xl">
        <div class="flex items-center gap-3 min-w-0">
          <div class="avatar">${esc(u.name[0])}</div>
          <div class="min-w-0">
            <div class="flex flex-wrap items-center gap-2">
              <p class="font-bold text-sm">${esc(u.name)}</p>
              ${badge}
            </div>
            <p class="text-xs text-slate-500 break-all mt-0.5">Login: ${esc(u.email)} · ${esc(roleNames[u.role])}</p>
          </div>
        </div>
        <div class="flex flex-wrap gap-2 items-center">
          ${u.role !== "admin" ? `
            <select onchange="changeUserRole('${encoded}',this.value)" class="field !w-auto !py-2 text-sm">
              <option value="student" ${u.role==="student"?"selected":""}>O‘quvchi</option>
              <option value="teacher" ${u.role==="teacher"?"selected":""}>O‘qituvchi</option>
              <option value="parent" ${u.role==="parent"?"selected":""}>Ota-ona</option>
            </select>
            ${u.role === "parent" ? `
              <select onchange="changeParentChild('${encoded}',this.value)" class="field !w-auto !py-2 text-sm">
                <option value="">Farzandsiz</option>
                ${students.map(s => `<option value="${esc(s.email)}" ${u.childEmail===s.email?"selected":""}>${esc(s.name)} (${esc(s.email)})</option>`).join("")}
              </select>
            ` : `
              <select onchange="changeUserGroup('${encoded}',this.value)" class="field !w-auto !py-2 text-sm">
                <option value="">Guruhsiz</option>
                ${groups.map(g => `<option value="${esc(g.id)}" ${u.groupId===g.id?"selected":""}>${esc(g.name)} (${esc(g.id)})</option>`).join("")}
              </select>
            `}
            <button type="button" onclick="resetUserPassword('${encoded}')" class="btn-secondary !py-2 text-sm">🔑 Parol</button>
            <button type="button" onclick="deleteUser('${encoded}')" class="bg-red-500/15 text-red-400 px-3 py-2 rounded-lg text-sm">O‘chirish</button>
          ` : `<span class="text-xs text-orange-400 font-bold">ADMIN</span>`}
        </div>
      </div>`;
  }).join("") : `<p class="text-slate-500 text-sm">Mos foydalanuvchi topilmadi.</p>`;
}

$("userCreateForm").addEventListener("submit", e => {
  e.preventDefault();
  if (currentUser.role !== "admin") return;

  const name = $("newUserName").value.trim();
  const email = $("newUserEmail").value.trim().toLowerCase();
  const password = $("newUserPassword").value;
  const role = $("newUserRole").value;
  const childEmail = role === "parent" ? ($("newUserChild").value || "") : "";
  const child = childEmail ? users.find(u => u.role === "student" && u.email === childEmail) : null;
  const groupId = role === "parent" ? (child?.groupId || null) : ($("newUserGroup").value || null);

  if (!name) {
    alert("Ism va familiyani kiriting!");
    return;
  }

  if (!email || /\s/.test(email)) {
    alert("Loginda bo‘sh joy (probel) bo‘lmasligi kerak!");
    return;
  }

  if (password.length < 6) {
    alert("Parol kamida 6 ta belgidan iborat bo‘lishi kerak!");
    return;
  }

  if (users.some(u => u.email.toLowerCase() === email)) {
    alert("Bu login band! Boshqa login kiriting.");
    return;
  }

  const newUser = {
    name,
    email,
    password,
    role,
    groupId,
    ...(role === "parent" ? { childEmail } : {}),
    createdAt:new Date().toISOString()
  };

  users.push(newUser);

  if (role === "teacher" && groupId) {
    const group = groups.find(g => g.id === groupId);
    if (group && !group.teacher) {
      group.teacher = email;
      save(DB.groups, groups);
    }
  }

  save(DB.users, users);
  $("userCreateForm").reset();
  renderAdmin();
  showCreatedCredentialsCard(newUser, "Yangi foydalanuvchi qo‘shildi!");
});

$("newUserRole").addEventListener("change", toggleNewUserRoleFields);

$("newCourseGroup").addEventListener("change", () => {
  const g = groups.find(x => x.id === $("newCourseGroup").value);
  if (!g) return;
  if (g.teacher) $("newCourseTeacher").value = g.teacher;
  if (g.days) $("newCourseDays").value = g.days;
  if (g.time) $("newCourseTime").value = g.time;
  if (g.room) $("newCourseRoom").value = g.room;
});

["newCourseMonths","newCourseTotalDays","newCourseLessons","newCourseHours"].forEach(inputId => {
  $(inputId).addEventListener("input", updateCoursePlanBuilder);
});

$("courseCreateForm").addEventListener("submit", e => {
  e.preventDefault();
  if (currentUser.role !== "admin") return;

  const title = $("newCourseTitle").value.trim();
  const groupId = $("newCourseGroup").value;
  const teacherEmail = $("newCourseTeacher").value;
  const months = Number($("newCourseMonths").value);
  const totalDays = Number($("newCourseTotalDays").value);
  const lessonCount = Number($("newCourseLessons").value);
  const hoursPerLesson = Number($("newCourseHours").value);
  const days = $("newCourseDays").value.trim();
  const time = $("newCourseTime").value;
  const room = $("newCourseRoom").value.trim();
  const description = $("newCourseDescription").value.trim();

  if (!title || months < 1 || totalDays < 1 || lessonCount < 1 || hoursPerLesson < 0.5) {
    alert("Kurs ma’lumotlarini to‘g‘ri kiriting!");
    return;
  }

  const monthlyPlan = [];
  let sumLessons = 0;
  for (let m = 1; m <= months; m++) {
    const lCount = Number($(`plan-lessons-${m}`)?.value || 0);
    const topic = $(`plan-topic-${m}`)?.value.trim() || "";
    if (lCount < 1) {
      alert(`${m}-oy uchun kamida 1 ta dars kiriting!`);
      return;
    }
    sumLessons += lCount;
    monthlyPlan.push({ month:m, lessons:lCount, topic });
  }

  if (sumLessons !== lessonCount) {
    alert(`Oylik rejadagi darslar yig‘indisi (${sumLessons}) jami darslar soniga (${lessonCount}) teng bo‘lishi kerak!`);
    return;
  }

  courses.push({
    id:id(),
    title,
    groupId,
    teacherEmail,
    months,
    totalDays,
    lessonCount,
    hoursPerLesson,
    days,
    time,
    room,
    description,
    monthlyPlan,
    createdAt:new Date().toISOString()
  });

  save(DB.courses, courses);
  $("courseCreateForm").reset();
  $("newCourseMonths").value = 2;
  $("newCourseTotalDays").value = 60;
  $("newCourseLessons").value = 20;
  $("newCourseHours").value = 2;
  $("newCourseTime").value = "10:00";
  renderAdmin();
  alert("Yangi kurs va oylik darslar rejasi yaratildi!");
});

$("groupCreateForm").addEventListener("submit", e => {
  e.preventDefault();
  if (currentUser.role !== "admin") return;

  const groupId = $("newGroupId").value.trim().toUpperCase();

  if (groups.some(g => g.id === groupId)) {
    alert("Bu guruh ID mavjud!");
    return;
  }

  const teacherEmail = $("newGroupTeacher").value;

  groups.push({
    id:groupId,
    name:$("newGroupName").value.trim(),
    teacher:teacherEmail,
    days:$("newGroupDays").value.trim(),
    time:$("newGroupTime").value,
    room:$("newGroupRoom").value.trim()
  });

  const teacher = users.find(u => u.email === teacherEmail);
  if (teacher && !teacher.groupId) teacher.groupId = groupId;

  save(DB.groups, groups);
  save(DB.users, users);
  $("groupCreateForm").reset();
  renderAdmin();
  alert("Yangi guruh yaratildi!");
});

function assignPendingUserGroup(encodedEmail, selectId) {
  const select = $(selectId);
  if (!select || !select.value) {
    alert("Avval guruhni tanlang!");
    return;
  }
  changeUserGroup(encodedEmail, select.value);
}

function assignPendingParentChild(encodedEmail, selectId) {
  const select = $(selectId);
  if (!select || !select.value) {
    alert("Avval farzandini (o‘quvchini) tanlang!");
    return;
  }
  changeParentChild(encodedEmail, select.value);
}

function changeParentChild(encodedEmail, childEmail) {
  if (currentUser.role !== "admin") return;

  const email = decodeURIComponent(encodedEmail);
  const user = users.find(u => u.email === email);
  if (!user || user.role !== "parent") return;

  const child = childEmail ? users.find(u => u.role === "student" && u.email === childEmail) : null;
  user.childEmail = child ? child.email : "";
  user.groupId = child?.groupId || null;

  save(DB.users, users);
  renderAdmin();
}

function changeUserRole(encodedEmail, newRole) {
  if (currentUser.role !== "admin") return;
  if (!["student","teacher","parent"].includes(newRole)) return;

  const email = decodeURIComponent(encodedEmail);
  const user = users.find(u => u.email === email);
  if (!user || user.role === "admin") return;

  user.role = newRole;

  if (newRole !== "teacher") {
    groups.forEach(g => {
      if (g.teacher === email) g.teacher = "";
    });
    save(DB.groups, groups);
  } else if (user.groupId) {
    const group = groups.find(g => g.id === user.groupId);
    if (group && !group.teacher) {
      group.teacher = email;
      save(DB.groups, groups);
    }
  }

  if (newRole === "parent") {
    user.childEmail = user.childEmail || "";
    const child = users.find(u => u.role === "student" && u.email === user.childEmail);
    user.groupId = child?.groupId || null;
  } else {
    delete user.childEmail;
  }

  save(DB.users, users);
  renderAdmin();
}

function changeUserGroup(encodedEmail, groupId) {
  if (currentUser.role !== "admin") return;

  const email = decodeURIComponent(encodedEmail);
  const user = users.find(u => u.email === email);
  if (!user) return;

  user.groupId = groupId || null;

  if (user.role === "student") {
    users.forEach(p => {
      if (p.role === "parent" && p.childEmail === email) {
        p.groupId = user.groupId;
      }
    });
  }

  if (user.role === "teacher" && groupId) {
    const group = groups.find(g => g.id === groupId);
    if (group && !group.teacher) {
      group.teacher = email;
      save(DB.groups, groups);
    }
  }

  save(DB.users, users);
  renderAdmin();
}

function resetUserPassword(encodedEmail) {
  if (currentUser.role !== "admin") return;

  const email = decodeURIComponent(encodedEmail);
  const user = users.find(u => u.email === email);
  if (!user || user.role === "admin") return;

  const newPass = prompt(`${user.name} (${user.email}) uchun yangi parol kiriting (kamida 6 ta belgi):`);
  if (newPass === null) return;
  if (newPass.length < 6) {
    alert("Parol kamida 6 ta belgidan iborat bo‘lishi kerak!");
    return;
  }

  user.password = newPass;
  save(DB.users, users);
  renderAdmin();
  showCreatedCredentialsCard(user, "Parol yangilandi!");
}

function deleteUser(encodedEmail) {
  if (currentUser.role !== "admin") return;

  const email = decodeURIComponent(encodedEmail);
  if (email === ADMIN_EMAIL) return;

  if (!confirm("Ushbu foydalanuvchini o‘chirmoqchimisiz?")) return;

  groups.forEach(g => {
    if (g.teacher === email) g.teacher = "";
  });
  users.forEach(p => {
    if (p.role === "parent" && p.childEmail === email) {
      p.childEmail = "";
      p.groupId = null;
    }
  });
  users = users.filter(u => u.email !== email);
  save(DB.groups, groups);
  save(DB.users, users);
  renderAdmin();
}

/* =========================================
   INITIAL PAGE LOAD
   ========================================= */

if (currentUser) {
  startApp();
} else {
  showTab("login");
}
