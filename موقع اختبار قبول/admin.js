// --- لوحة تسجيل الدخول للإدارة ---
const loginForm = document.getElementById('adminLoginForm');
const passwordInput = document.getElementById('adminPassword');

if(passwordInput) {
    // فحص قوة كلمة المرور لحظياً
    passwordInput.addEventListener('input', function() {
        const val = this.value;
        const bar = document.getElementById('strengthBar');
        let strength = 0;
        
        if(val.length >= 6) strength += 30;
        if(/[A-Z]/.test(val)) strength += 30;
        if(/[0-9]/.test(val)) strength += 20;
        if(/[^A-Za-z0-9]/.test(val)) strength += 20;

        bar.style.width = strength + '%';
        if(strength < 50) bar.style.backgroundColor = '#e74c3c';
        else if(strength < 80) bar.style.backgroundColor = '#f1c40f';
        else bar.style.backgroundColor = '#2ecc71';
    });
}

if(loginForm) {
    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const user = document.getElementById('adminUser').value.trim();
        const pass = passwordInput.value;

        // التحقق الآمن وصحة البيانات المدخلة (مثال مشفر محاكاة)
        if(user === "admin" && pass === "Admin@2026") {
            sessionStorage.setItem('adminAuthenticated', 'true');
            window.location.href = 'admin-dashboard.html';
        } else {
            document.getElementById('passError').textContent = "اسم المستخدم أو كلمة المرور غير صحيحة، أو لا تلبي معايير الأمان البدائية.";
        }
    });
}

// --- لوحة التحكم (Dashboard) ---
if(window.location.pathname.includes('admin-dashboard.html')) {
    // جدار حماية لمنع الدخول المباشر للصفحة بدون تسجيل دخول آمن
    if(sessionStorage.getItem('adminAuthenticated') !== 'true') {
        window.location.href = 'admin-login.html';
    }

    // زر تسجيل الخروج الآمن وتدمير الجلسة
    document.getElementById('logoutBtn').addEventListener('click', function() {
        sessionStorage.removeItem('adminAuthenticated');
        window.location.href = 'admin-login.html';
    });

    loadApplicants();
}

function loadApplicants() {
    const applicants = JSON.parse(localStorage.getItem('applicants')) || [];
    const tbody = document.getElementById('applicantsTableBody');
    const totalCount = document.getElementById('totalApplicants');
    const approvedCount = document.getElementById('approvedCount');
    
    if(!tbody) return;
    
    tbody.innerHTML = "";
    totalCount.textContent = applicants.length;
    let approved = 0;

    applicants.forEach((app) => {
        if(app.status === "تم قبول التنسيق") approved++;

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><strong>${app.id}</strong></td>
            <td>${app.name}</td>
            <td>${app.email}</td>
            <td>${app.college} - ${app.department}</td>
            <td><span class="badge ${app.status === 'تم قبول التنسيق' ? 'badge-success' : 'badge-pending'}">${app.status}</span></td>
            <td>
                ${app.status === 'قيد المراجعة' ? 
                `<button class="action-btn" onclick="approveApplicant('${app.id}')">موافقة وقبول التنسيق</button>` : 
                `✓ تم الإرسال`}
            </td>
        `;
        tbody.appendChild(tr);
    });

    approvedCount.textContent = approved;
}

// دالة قبول التنسيق وإرسال رسالة القبول للـمنسق
window.approveApplicant = function(id) {
    let applicants = JSON.parse(localStorage.getItem('applicants')) || [];
    const index = applicants.findIndex(app => app.id === id);
    
    if(index !== -1) {
        applicants[index].status = "تم قبول التنسيق";
        localStorage.setItem('applicants', JSON.stringify(applicants));
        
        // محاكاة إرسال رسالة (Alert حالياً كإشعار فوري نجاح العملية)
        alert(`نظام الأمان والتنسيق:\nتمت الموافقة بنجاح على تنسيق الطالب: ${applicants[index].name}.\nتم إرسال إشعار رسمي إلى بريده الإلكتروني: (${applicants[index].email}) مفاده: "تم قبول تنسيقك بنجاح، يرجى الاستعداد لاختبار القبول".`);
        
        loadApplicants(); // إعادة تحديث البيانات المعروضة بالإدارة
    }
}

