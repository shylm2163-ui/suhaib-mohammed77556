// بيانات التخصصات الديناميكية
const departments = {
    "الهندسة وتقنية المعلومات": ["تقنية معلومات (IT)", "علوم حاسوب (CS)", "هندسة برمجيات"],
    "العلوم الطبية": ["طب بشري", "مختبرات", "صيدلية"],
    "العلوم الإدارية": ["إدارة أعمال", "محاسبة", "نظم معلومات إدارية"]
};

const collegeSelect = document.getElementById('college');
const deptSelect = document.getElementById('department');

// تحديث قائمة التخصصات بناءً على اختيار الكلية
collegeSelect.addEventListener('change', function() {
    const selectedCollege = this.value;
    deptSelect.innerHTML = '<option value="">اختر التخصص...</option>';
    
    if(selectedCollege && departments[selectedCollege]) {
        deptSelect.disabled = false;
        departments[selectedCollege].forEach(dept => {
            const option = document.createElement('option');
            option.value = dept;
            option.textContent = dept;
            option.appendChild(option);
            deptSelect.appendChild(option);
        });
    } else {
        deptSelect.disabled = true;
    }
});

// معالجة و فحص الفورم
document.getElementById('registrationForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    let isValid = true;
    
    // 1. تنظيف البيانات والتحقق من الاسم لحماية من الـ XSS
    const nameInput = document.getElementById('studentName');
    const name = sanitizeInput(nameInput.value.trim());
    if(name.split(" ").filter(w => w.length > 0).length < 3) {
        document.getElementById('nameError').textContent = "يرجى إدخال الإسم الثلاثي أو الرباعي بشكل صحيح.";
        isValid = false;
    } else {
        document.getElementById('nameError').textContent = "";
    }

    // 2. التحقق من البريد الإلكتروني عبر Regular Expression صارم
    const emailInput = document.getElementById('studentEmail');
    const email = sanitizeInput(emailInput.value.trim());
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if(!emailRegex.test(email)) {
        document.getElementById('emailError').textContent = "صيغة البريد الإلكتروني غير صالحة.";
        isValid = false;
    } else {
        document.getElementById('emailError').textContent = "";
    }

    // 3. التحقق من الدفع (محاكاة التأكد من السند البنكي)
    const paymentInput = document.getElementById('paymentRef');
    const paymentRef = sanitizeInput(paymentInput.value.trim());
    if(paymentRef.length < 6 || isNaN(paymentRef)) {
        document.getElementById('paymentError').textContent = "فشل التحقق من الدفع! يجب إدخال رقم السند البنكي الصحيح (6 أرقام على الأقل) وإلا يعتبر التنسيق لاغياً.";
        isValid = false;
    } else {
        document.getElementById('paymentError').textContent = "";
    }

    // إذا كانت جميع البيانات صالحة وآمنة
    if(isValid) {
        const applicantData = {
            id: paymentRef, // رقم السند يعتبر معرّف فريد
            name: name,
            email: email,
            college: collegeSelect.value,
            department: deptSelect.value,
            status: "قيد المراجعة"
        };

        // حفظ البيانات في الذاكرة المحلية لمحاكاة السيرفر لقراءة لوحة الإدارة لها
        let applicants = JSON.parse(localStorage.getItem('applicants')) || [];
        // فحص لمنع تكرار نفس رقم السند البنكي
        if(applicants.some(app => app.id === applicantData.id)) {
            alert("رقم إشعار الدفع هذا مستخدم مسبقاً!");
            return;
        }
        
        applicants.push(applicantData);
        localStorage.setItem('applicants', JSON.stringify(applicants));

        alert("تم استلام طلب التنسيق الخاص بك بنجاح بعد التأكد من دفع الرسوم (3000 ريال). طلبك قيد المراجعة الآن من قبل الإدارة.");
        this.reset();
        deptSelect.disabled = true;
    }
});

// دالة تنظيف البيانات لحماية الحقول من ثغرات الحقن الخبيثة (XSS Mitigation)
function sanitizeInput(string) {
    const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#x27;', "/": '&#x2F;' };
    return string.replace(/[&<>"'/]/g, function(m) { return map[m]; });
}

