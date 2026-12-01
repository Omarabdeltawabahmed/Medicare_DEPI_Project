      (function () {
        "use strict";
        var T = {
          en: {
            "nav.home": "Home",
            "nav.book": "Book Appointment",
            "nav.patient": "Patient Portal",
            "nav.doctor": "Doctor Portal",
            "nav.admin": "Admin Dashboard",
            "nav.booknow": "Book Now",
            menu: "Menu",
            "auth.open": "Log in / Sign up",
            hi: "Hello,",
            "role.patient": "Patient",
            "role.doctor": "Doctor",
            "role.admin": "Administrator",
            "bc.doctors": "Doctors",
            "bc.book": "Book Appointment",
            title: "Doctor Profile & Booking",
            "demo.badge": "",
            "p.rating": "Rating",
            "p.exp": "Experience",
            "p.yrs": "years",
            "p.days": "Working days",
            "p.hours": "Working hours",
            "p.fee": "Consultation fee",
            "p.approval": "Approval status",
            "p.appr": "Approved",
            "p.notappr": "Not approved",
            "p.about": "About the doctor",
            "p.slot": "Slot length",
            "p.min": "min",
            "p.limit": "Daily limit",
            "p.unl": "Unlimited",
            "p.pat": "patients",
            "p.na":
              "Booking is unavailable: this doctor has not been approved by the administrator yet. Please choose another doctor.",
            "p.back": "Browse other doctors",
            "f.h": "1. Your details",
            "f.name": "Patient full name",
            "f.email": "Email address",
            "f.phone": "Phone number",
            "f.reason": "Reason for visit",
            "f.rph": "Briefly describe the reason",
            "f.rhint":
              "Keep it short. Do not enter sensitive medical details or real personal data.",
            "v.name": "Enter your full name (at least 3 characters).",
            "v.email": "Enter a valid email address, e.g. name@example.com.",
            "v.phone": "Enter a valid phone number (8–15 digits, optional +).",
            "v.reason": "Enter a reason for the visit (at least 5 characters).",
            "v.date": "Select an available date.",
            "v.time": "Select a time slot.",
            "v.taken":
              "This slot was just taken or the day is full. Please choose another time.",
            "v.na": "This doctor cannot be booked.",
            "v.fix": "Please fix the highlighted fields.",
            "c.h": "2. Choose date and time",
            "c.l1": "Available",
            "c.l2": "Unavailable / not working / full",
            "c.l3": "Today",
            "c.slots": "Available time slots",
            "c.pick": "Select a date to see time slots.",
            "c.none": "No free slots on this date.",
            "c.full": "This day has reached the daily patient limit.",
            "c.left": "slot(s) free",
            "c.prev": "Previous month",
            "c.next": "Next month",
            "c.nosched": "No valid working schedule is saved for this doctor.",
            am: "AM",
            pm: "PM",
            "pay.h": "Payment summary",
            "pay.fee": "Consultation fee",
            "pay.dep": "Required deposit (25%)",
            "pay.bal": "Remaining balance (75%)",
            "pay.stripeTitle": "Pay with Stripe Checkout",
            "pay.striped": "Online payment with Stripe (25% deposit required to confirm).",
            "pay.status": "Payment status",
            "pay.demo": "Pay deposit with Stripe Checkout",
            "pay.demod": "Online payment with Stripe (25% deposit required to confirm).",
            "pay.later": "Pay deposit later at the clinic",
            "pay.laterd": "Deposit stays “Due”.",
            "pay.stripe": "Pay Deposit via Stripe",
            "pay.stripePay": "Pay {amount} EGP via Stripe",
            "pay.clinicConfirm": "Confirm Booking (Pay at Clinic)",
            "pay.note":
              "Secure online payment powered by Stripe Checkout. A 25% deposit is processed to confirm and hold your appointment slot.",
            "ps.Deposit Due": "Deposit due",
            "ps.DepositDue": "Due",
            "ps.PayAtClinic": "Pay at Clinic",
            "ps.DepositPaid": "Deposit Paid",
            "ps.Deposit Paid": "Deposit Paid",
            "ps.Demo Deposit Paid": "Deposit Paid",
            "pm.demo": "Stripe Checkout",
            "pm.none": "None",
            "sum.none": "Choose a date and time to see your booking summary.",
            "sum.on": "on",
            "sum.at": "at",
            "b.confirm": "Confirm booking",
            "b.proc": "Processing payment…",
            "b.reserving": "Reserving slot…",
            "modal.title": "Pay Appointment Deposit",
            "modal.sub": "Complete your 25% deposit payment to immediately confirm your visit.",
            "modal.doc": "Doctor",
            "modal.when": "Date & Time",
            "modal.dep": "25% Deposit",
            "modal.holder": "Cardholder Name",
            "modal.holderPh": "Full name on card",
            "modal.num": "Card Number",
            "modal.exp": "Expiry Date (MM/YY)",
            "modal.cvc": "CVC",
            "modal.payNow": "Pay {amount} EGP Now",
            "modal.paying": "Verifying balance & processing…",
            "modal.cancel": "Cancel",
            "modal.secNote": "Your payment details are verified securely via Stripe Checkout simulation.",
            "modal.errName": "Please enter the cardholder's full name.",
            "modal.errNum": "Card number must be 16 digits.",
            "modal.errExp": "Enter a valid future expiry date (MM/YY).",
            "modal.errCvc": "Enter a valid 3 or 4-digit CVC.",
            "ok.h": "Booking request saved",
            "ok.hConfirmed": "Booking & Deposit Confirmed",
            "ok.id": "Your booking ID",
            "ok.tx": "Transaction ID",
            "ok.note":
              "Status: Pending – the clinic must confirm it. Keep your booking ID.",
            "ok.noteDue":
              "Your booking is saved with Deposit Due at the clinic. Keep your booking ID for check-in.",
            "ok.noteConfirmed":
              "Your 25% deposit has been paid via Stripe Checkout and your appointment is Confirmed.",
            "ok.patient": "Patient",
            "ok.doctor": "Doctor",
            "ok.spec": "Specialty",
            "ok.date": "Date",
            "ok.time": "Time",
            "ok.fee": "Consultation fee",
            "ok.dep": "Deposit",
            "ok.status": "Appointment status",
            "ok.pay": "Payment status",
            "ok.home": "Return Home",
            "ok.portal": "Open Patient Portal",
            "ok.demo": "",
            "st.Pending": "Pending",
            "st.PendingPayment": "Pending",
            "st.Confirmed": "Confirmed",
            egp: "EGP",
            "how.h": "How booking works",
            "how.t1": "Enter your details",
            "how.d1": "Name, email, phone and a short reason for the visit.",
            "how.t2": "Pick a date and slot",
            "how.d2":
              "Only the doctor's working days and free slots can be selected.",
            "how.t3": "Review the deposit",
            "how.d3": "A 25% deposit is required to confirm the reservation.",
            "how.t4": "Get your booking ID",
            "how.d4":
              "Your request is saved as “Pending” until the clinic confirms it.",
            "priv.h": "Privacy notice:",
            "priv.p": "Your personal and clinical health records are secured by MediCare Electronic Health Record (EHR) systems.",
            "ft.tag": "Healthcare made simpler.",
            "ft.nav": "Navigation",
            "ft.contact": "Contact",
            "ft.priv": "Privacy notice",
            "ft.privp":
              "Data entered here stays in your browser's localStorage. It is not secure clinical storage. Do not enter real personal or medical information.",
            "ft.disc": "",
          },
          ar: {
            "nav.home": "الرئيسية",
            "nav.book": "حجز موعد",
            "nav.patient": "بوابة المريض",
            "nav.doctor": "بوابة الطبيب",
            "nav.admin": "لوحة الإدارة",
            "nav.booknow": "احجز الآن",
            menu: "القائمة",
            "auth.open": "تسجيل الدخول / إنشاء حساب",
            hi: "مرحبًا،",
            "role.patient": "مريض",
            "role.doctor": "طبيب",
            "role.admin": "مدير النظام",
            "bc.doctors": "الأطباء",
            "bc.book": "حجز موعد",
            title: "ملف الطبيب والحجز",
            "demo.badge": "",
            "p.rating": "التقييم",
            "p.exp": "الخبرة",
            "p.yrs": "سنة",
            "p.days": "أيام العمل",
            "p.hours": "ساعات العمل",
            "p.fee": "رسوم الكشف",
            "p.approval": "حالة الاعتماد",
            "p.appr": "معتمد",
            "p.notappr": "غير معتمد",
            "p.about": "نبذة عن الطبيب",
            "p.slot": "مدة الموعد",
            "p.min": "دقيقة",
            "p.limit": "الحد اليومي",
            "p.unl": "غير محدود",
            "p.pat": "مريض",
            "p.na":
              "الحجز غير متاح: لم يعتمد المسؤول هذا الطبيب بعد. يرجى اختيار طبيب آخر.",
            "p.back": "تصفّح أطباء آخرين",
            "f.h": "١. بياناتك",
            "f.name": "الاسم الكامل للمريض",
            "f.email": "البريد الإلكتروني",
            "f.phone": "رقم الهاتف",
            "f.reason": "سبب الزيارة",
            "f.rph": "صف السبب باختصار",
            "f.rhint":
              "اجعلها قصيرة. لا تُدخل تفاصيل طبية حساسة أو بيانات شخصية حقيقية.",
            "v.name": "أدخل اسمك الكامل (٣ أحرف على الأقل).",
            "v.email": "أدخل بريدًا إلكترونيًا صحيحًا مثل name@example.com.",
            "v.phone":
              "أدخل رقم هاتف صحيحًا (من 8 إلى 15 رقمًا، مع + اختيارية).",
            "v.reason": "أدخل سبب الزيارة (٥ أحرف على الأقل).",
            "v.date": "اختر تاريخًا متاحًا.",
            "v.time": "اختر موعدًا زمنيًا.",
            "v.taken":
              "تم حجز هذا الموعد للتو أو اكتمل اليوم. يرجى اختيار وقت آخر.",
            "v.na": "لا يمكن حجز هذا الطبيب.",
            "v.fix": "يرجى تصحيح الحقول المحددة.",
            "c.h": "٢. اختر التاريخ والوقت",
            "c.l1": "متاح",
            "c.l2": "غير متاح / لا يعمل / مكتمل",
            "c.l3": "اليوم",
            "c.slots": "المواعيد المتاحة",
            "c.pick": "اختر تاريخًا لعرض المواعيد.",
            "c.none": "لا توجد مواعيد شاغرة في هذا التاريخ.",
            "c.full": "بلغ هذا اليوم الحد اليومي للمرضى.",
            "c.left": "موعد شاغر",
            "c.prev": "الشهر السابق",
            "c.next": "الشهر التالي",
            "c.nosched": "لا يوجد جدول عمل صالح محفوظ لهذا الطبيب.",
            am: "ص",
            pm: "م",
            "pay.h": "ملخص الدفع",
            "pay.fee": "رسوم الكشف",
            "pay.dep": "العربون المطلوب (٢٥٪)",
            "pay.bal": "المتبقي (٧٥٪)",
            "pay.stripeTitle": "الدفع عبر Stripe",
            "pay.striped": "دفع إلكتروني آمن عبر Stripe (عربون ٢٥٪ لتأكيد الحجز).",
            "pay.status": "حالة الدفع",
            "pay.demo": "دفع العربون بواسطة Stripe Checkout",
            "pay.demod": "دفع إلكتروني آمن بواسطة Stripe (عربون ٢٥٪ لتأكيد الحجز).",
            "pay.later": "دفع العربون لاحقًا في العيادة",
            "pay.laterd": "يبقى العربون «مستحقًا».",
            "pay.stripe": "دفع العربون عبر Stripe",
            "pay.stripePay": "ادفع {amount} ج.م عبر Stripe",
            "pay.clinicConfirm": "تأكيد الحجز (الدفع في العيادة)",
            "pay.note":
              "دفع إلكتروني آمن بواسطة Stripe Checkout. يتم تحصيل عربون بنسبة ٢٥٪ لتأكيد حجز الموعد.",
            "ps.Deposit Due": "العربون مستحق",
            "ps.DepositDue": "مستحق",
            "ps.PayAtClinic": "الدفع في العيادة",
            "ps.DepositPaid": "تم دفع العربون",
            "ps.Deposit Paid": "تم دفع العربون",
            "ps.Demo Deposit Paid": "تم دفع العربون",
            "pm.demo": "بطاقة ائتمان (Stripe)",
            "pm.none": "لا يوجد",
            "sum.none": "اختر التاريخ والوقت لعرض ملخص الحجز.",
            "sum.on": "في",
            "sum.at": "الساعة",
            "b.confirm": "تأكيد الحجز",
            "b.proc": "جارٍ معالجة الدفع…",
            "b.reserving": "جارٍ حجز الموعد…",
            "modal.title": "دفع عربون الموعد",
            "modal.sub": "أكمل دفع عربون ٢٥٪ لتأكيد زيارتك فوراً.",
            "modal.doc": "الطبيب",
            "modal.when": "التاريخ والوقت",
            "modal.dep": "العربون (٢٥٪)",
            "modal.holder": "اسم حامل البطاقة",
            "modal.holderPh": "الاسم الكامل كما على البطاقة",
            "modal.num": "رقم البطاقة",
            "modal.exp": "تاريخ الانتهاء (MM/YY)",
            "modal.cvc": "رمز الأمان CVC",
            "modal.payNow": "ادفع {amount} ج.م الآن",
            "modal.paying": "جارٍ التحقق من الرصيد والدفع…",
            "modal.cancel": "إلغاء",
            "modal.secNote": "يتم التحقق من بيانات بطاقتك بأمان عبر محاكاة Stripe Checkout.",
            "modal.errName": "يرجى إدخال الاسم الكامل لحامل البطاقة.",
            "modal.errNum": "يجب أن يتكون رقم البطاقة من ١٦ رقمًا.",
            "modal.errExp": "أدخل تاريخ انتهاء صالحًا ومستقبليًا بصيغة MM/YY.",
            "modal.errCvc": "أدخل رمز أمان CVC صحيحًا من ٣ أو ٤ أرقام.",
            "ok.h": "تم حفظ طلب الحجز",
            "ok.hConfirmed": "تم تأكيد الحجز ودفع العربون",
            "ok.id": "رقم الحجز الخاص بك",
            "ok.tx": "رقم المعاملة",
            "ok.note":
              "الحالة: قيد الانتظار – احتفظ برقم الحجز الخاص بك.",
            "ok.noteDue":
              "تم حفظ حجزك مع استحقاق دفع العربون في العيادة. احتفظ برقم الحجز عند الحضور.",
            "ok.noteConfirmed":
              "تم دفع عربون ٢٥٪ بنجاح عبر Stripe وتأكيد موعدك.",
            "ok.patient": "المريض",
            "ok.doctor": "الطبيب",
            "ok.spec": "التخصص",
            "ok.date": "التاريخ",
            "ok.time": "الوقت",
            "ok.fee": "رسوم الكشف",
            "ok.dep": "العربون",
            "ok.status": "حالة الموعد",
            "ok.pay": "حالة الدفع",
            "ok.home": "العودة للرئيسية",
            "ok.portal": "فتح بوابة المريض",
            "ok.demo": "",
            "st.Pending": "قيد الانتظار",
            "st.PendingPayment": "قيد الانتظار",
            "st.Confirmed": "مؤكد",
            egp: "ج.م",
            "how.h": "كيف يعمل الحجز",
            "how.t1": "أدخل بياناتك",
            "how.d1": "الاسم والبريد والهاتف وسبب الزيارة باختصار.",
            "how.t2": "اختر التاريخ والموعد",
            "how.d2": "يمكن اختيار أيام عمل الطبيب والمواعيد الشاغرة فقط.",
            "how.t3": "راجع العربون",
            "how.d3": "يلزم دفع عربون ٢٥٪ لتأكيد حجز الموعد.",
            "how.t4": "احصل على رقم الحجز",
            "how.d4": "يُحفظ طلبك «قيد الانتظار» حتى تؤكده العيادة.",
            "priv.h": "إشعار الخصوصية:",
            "priv.p": "سجلاتك وبياناتك الصحية محمية وفق أعلى معايير أمان السجلات الطبية الإلكترونية.",
            "ft.tag": "رعاية صحية أسهل وأقرب إليك.",
            "ft.nav": "التنقل",
            "ft.contact": "معلومات الاتصال",
            "ft.priv": "إشعار الخصوصية",
            "ft.privp":
              "البيانات المدخلة هنا تبقى في التخزين المحلي لمتصفحك وهو ليس تخزينًا سريريًا آمنًا. لا تُدخل بيانات شخصية أو طبية حقيقية.",
            "ft.disc": "",
          },
        };
        var SPAR = {
          cardiology: "أمراض القلب",
          dermatology: "الأمراض الجلدية",
          pediatrics: "طب الأطفال",
          dentistry: "طب الأسنان",
          familymedicine: "طب الأسرة",
          orthopedics: "جراحة العظام",
        };
        var DOC_AR = {
          1: [
            "د. أمل سعيد",
            "استشارية أمراض القلب ومهتمة بالوقاية وصحة الضغط.",
          ],
          2: [
            "د. كريم النجار",
            "طبيب جلدية يعالج حب الشباب والأكزيما والحساسية.",
          ],
          3: ["د. ليلى منصور", "أخصائية أطفال تتابع نمو الرضّع والتطعيمات."],
          4: ["د. عمر فاروق", "طبيب أسنان للحشو والتنظيف وتقويم الأسنان."],
          5: ["د. نادين حسن", "طبيبة أسرة للرعاية الشاملة والأمراض المزمنة."],
          6: ["د. يوسف عادل", "جرّاح عظام لإصابات الركبة والكتف والرياضة."],
        };
        var DKEYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
        var SPECS = [
          "Cardiology",
          "Dermatology",
          "Pediatrics",
          "Dentistry",
          "Family Medicine",
          "Orthopedics",
        ];
        var SETTINGS = {
          clinicName: "MediCare",
          phone: "+20 2 5550 0100",
          email: "hello@medicare.example",
          address: "12 El Tahrir St, Cairo, Egypt",
          currency: "EGP",
          demo: false,
        };
        var FALLBACK = {
          id: 999,
          name: "Dr. Medical Specialist",
          specialty: "Family Medicine",
          rating: 4.8,
          experience: 10,
          fee: 300,
          bio: "Certified medical specialist committed to evidence-based healthcare and patient well-being.",
          avatar: "SD",
          workingDays: ["Sun", "Mon", "Tue", "Wed", "Thu"],
          workingHours: "09:00-15:00",
          slotDuration: 30,
          dailyPatientLimit: 10,
          approved: true,
          _fallback: true,
        };
        var NONOCC = ["cancelled", "canceled", "rejected", "completed"];
        var $ = function (s) {
          return document.querySelector(s);
        };
        function load(k, def) {
          try {
            var v = localStorage.getItem(k);
            if (v === null) return def;
            var p = JSON.parse(v);
            return p === null || p === undefined ? def : p;
          } catch (e) {
            return def;
          }
        }
        function save(k, v) {
          try {
            localStorage.setItem(k, JSON.stringify(v));
            return true;
          } catch (e) {
            return false;
          }
        }
        function exists(k) {
          try {
            return localStorage.getItem(k) !== null;
          } catch (e) {
            return true;
          }
        }
        if (!exists("medicareSpecialties"))
          save(
            "medicareSpecialties",
            SPECS.map(function (n, i) {
              return { id: i + 1, name: n };
            }),
          );
        if (!exists("medicareClinicSettings"))
          save("medicareClinicSettings", SETTINGS);
        if (!exists("medicareAppointments")) save("medicareAppointments", []);
        var lang = "en";
        try {
          lang = window.MediLang
            ? window.MediLang.get()
            : (localStorage.getItem("medicareLang") || localStorage.getItem("medicareLanguage") || "en");
        } catch (e) {}
        function t(k) {
          return (T[lang] && T[lang][k]) || T.en[k] || k;
        }
        function esc(s) {
          var d = document.createElement("div");
          d.textContent = s == null ? "" : String(s);
          return d.innerHTML;
        }
        function toast(m) {
          var e = $("#toast");
          e.textContent = m;
          e.hidden = false;
          clearTimeout(toast.h);
          toast.h = setTimeout(function () {
            e.hidden = true;
          }, 3500);
        }
        function key(s) {
          return String(s).replace(/\s/g, "").toLowerCase();
        }
        function spName(s) {
          return lang === "ar" ? SPAR[key(s)] || s : s;
        }
        function loc() {
          return lang === "ar" ? "ar-EG" : "en-US";
        }
        function money(n) {
          return (
            Number(n).toLocaleString(loc(), { maximumFractionDigits: 2 }) +
            " " +
            t("egp")
          );
        }
        /* ---- data ---- */
        function apps() {
          var a = load("medicareAppointments", []);
          return Array.isArray(a)
            ? a.filter(function (x) {
                return x && typeof x === "object";
              })
            : [];
        }
        function doctors() {
          var d = load("medicareDoctors", []);
          return Array.isArray(d)
            ? d.filter(function (x) {
                return x && typeof x === "object";
              })
            : [];
        }
        var qid = parseInt(
          new URLSearchParams(location.search).get("doctor"),
          10,
        );
        var doc = null;
        (function () {
          var f = doctors().filter(function (d) {
            return Number(d.id) === qid;
          })[0];
          doc = f || FALLBACK;
        })();

        var remoteSlotsCache = {};

        async function loadDoctorData() {
          try {
            if (window.apiFetch) {
              if (qid) {
                var apiDoc = await window.apiFetch("/api/doctors/" + qid);
                if (apiDoc && apiDoc.id) {
                  doc = Object.assign({}, FALLBACK, apiDoc);
                  if (apiDoc.fee) doc.fee = apiDoc.fee;
                  if (apiDoc.specialization) doc.specialty = apiDoc.specialization;
                  renderAll();
                  return;
                }
              }
              var allDocs = await window.apiFetch("/api/doctors");
              if (Array.isArray(allDocs) && allDocs.length > 0) {
                var match = qid ? allDocs.find(function(d) { return Number(d.id) === qid; }) : allDocs[0];
                doc = Object.assign({}, FALLBACK, match || allDocs[0]);
                if (doc.specialization) doc.specialty = doc.specialization;
                renderAll();
                return;
              }
            }
          } catch (e) {
            console.warn("Could not load doctor from API, using fallback", e);
          }
        }

        async function loadSlotsForDate(dateStr) {
          if (remoteSlotsCache[dateStr]) return remoteSlotsCache[dateStr];
          try {
            if (window.apiFetch) {
              var docs = await window.apiFetch("/api/booking/available-doctors?date=" + dateStr);
              if (Array.isArray(docs)) {
                var match = docs.find(function(d) { return Number(d.doctorId) === Number(doc.id); });
                if (match) {
                  var slots = (match.availableSlots || []).map(function(s) {
                    return { time: s, ok: true };
                  });
                  var res = {
                    slots: slots,
                    full: match.remainingCapacity <= 0,
                    remainingCapacity: match.remainingCapacity
                  };
                  remoteSlotsCache[dateStr] = res;
                  return res;
                } else {
                  var empty = { slots: [], full: true, remainingCapacity: 0 };
                  remoteSlotsCache[dateStr] = empty;
                  return empty;
                }
              }
            }
          } catch (e) {
            console.warn("Could not fetch available slots from API, fallback to local:", e);
          }
          return null;
        }
        function dName() {
          return lang === "ar" && DOC_AR[doc.id] && !doc._fallback
            ? DOC_AR[doc.id][0]
            : doc.name;
        }
        function dBio() {
          return lang === "ar" && DOC_AR[doc.id] && !doc._fallback
            ? DOC_AR[doc.id][1]
            : doc.bio;
        }
        /* ---- schedule ---- */
        function dayIdx(v) {
          var s = String(v).slice(0, 3).toLowerCase();
          return DKEYS.indexOf(s);
        }
        function workDays() {
          var a = Array.isArray(doc.workingDays) ? doc.workingDays : [];
          var r = a.map(dayIdx).filter(function (i) {
            return i > -1;
          });
          return r;
        }
        function toMin(s) {
          var m = /^(\d{1,2}):(\d{2})$/.exec(String(s).trim());
          if (!m) return null;
          var h = +m[1],
            mi = +m[2];
          return h > 23 || mi > 59 ? null : h * 60 + mi;
        }
        function ranges() {
          var w = doc.workingHours,
            parts = Array.isArray(w) ? w : String(w || "").split(/[,;]/),
            out = [];
          parts.forEach(function (p) {
            var x = String(p).split(/[-–—]|\sto\s/);
            if (x.length === 2) {
              var a = toMin(x[0]),
                b = toMin(x[1]);
              if (a !== null && b !== null && b > a) out.push([a, b]);
            }
          });
          if (!out.length && !doc._bad) out = [[540, 900]];
          return out;
        }
        function slotLen() {
          var d = Number(doc.slotDuration);
          return d >= 5 && d <= 240 ? d : 30;
        }
        function limit() {
          var l = doc.dailyPatientLimit;
          if (
            l === null ||
            l === undefined ||
            l === "" ||
            String(l).toLowerCase() === "unlimited"
          )
            return Infinity;
          l = Number(l);
          return l > 0 ? l : Infinity;
        }
        function pad(n) {
          return n < 10 ? "0" + n : "" + n;
        }
        function hm(m) {
          return pad(Math.floor(m / 60)) + ":" + pad(m % 60);
        }
        function dk(d) {
          return (
            d.getFullYear() +
            "-" +
            pad(d.getMonth() + 1) +
            "-" +
            pad(d.getDate())
          );
        }
        function fromKey(k) {
          var p = k.split("-");
          return new Date(+p[0], +p[1] - 1, +p[2]);
        }
        function fmtTime(s) {
          var m = toMin(s);
          if (m === null) return s;
          var h = Math.floor(m / 60),
            mm = pad(m % 60),
            suf = h < 12 ? t("am") : t("pm");
          h = h % 12 || 12;
          return h + ":" + mm + " " + suf;
        }
        function fmtDate(k) {
          return new Intl.DateTimeFormat(loc(), {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
          }).format(fromKey(k));
        }
        /* capacity rule: an appointment occupies capacity unless its status is Cancelled, Rejected or Completed. A slot is taken if an occupying appointment exists for same doctor+date+time; a day is full when occupying count >= dailyPatientLimit. */
        function occupying(list) {
          return list.filter(function (a) {
            return (
              Number(a.doctorId) === Number(doc.id) &&
              NONOCC.indexOf(String(a.status || "").toLowerCase()) < 0
            );
          });
        }
        function slotsFor(k) {
          var d = fromKey(k),
            out = [];
          if (workDays().indexOf(d.getDay()) < 0)
            return { slots: [], full: false };
          var occ = occupying(apps()).filter(function (a) {
              return a.date === k;
            }),
            full = occ.length >= limit(),
            taken = {};
          occ.forEach(function (a) {
            taken[a.time] = 1;
          });
          var now = new Date(),
            isToday = k === dk(now),
            nm = now.getHours() * 60 + now.getMinutes(),
            len = slotLen();
          ranges().forEach(function (r) {
            for (var m = r[0]; m + len <= r[1]; m += len) {
              var tm = hm(m);
              out.push({
                time: tm,
                ok: !full && !taken[tm] && !(isToday && m <= nm),
              });
            }
          });
          return { slots: out, full: full };
        }
        /* ---- state ---- */
        var view = new Date(),
          sel = null,
          selTime = null,
          busy = false;
        view.setDate(1);
        view.setHours(0, 0, 0, 0);
        var today = new Date();
        today.setHours(0, 0, 0, 0);
        function renderProfile() {
          var ok = doc.approved === true,
            days = workDays()
              .map(function (i) {
                return new Intl.DateTimeFormat(loc(), {
                  weekday: "short",
                }).format(new Date(2023, 0, 1 + i));
              })
              .join(lang === "ar" ? "، " : ", ");
          var lim =
            limit() === Infinity ? t("p.unl") : limit() + " " + t("p.pat");
          $("#profile").innerHTML =
            '<div class="dh"><div class="av" aria-hidden="true">' +
            esc(doc.avatar || "") +
            '</div><div><h2 style="font-size:1.6rem;margin:0 0 6px">' +
            esc(dName()) +
            '</h2><span class="tag">' +
            esc(spName(doc.specialty)) +
            '</span> <span class="tag ' +
            (ok ? "ok" : "no") +
            '">' +
            esc(ok ? t("p.appr") : t("p.notappr")) +
            "</span></div></div>" +
            '<p class="sub" style="margin-top:14px"><b>' +
            esc(t("p.about")) +
            ":</b> " +
            esc(dBio()) +
            "</p>" +
            '<div class="facts"><div class="fact"><small>' +
            esc(t("p.rating")) +
            "</small><b>★ " +
            esc(doc.rating) +
            '</b></div><div class="fact"><small>' +
            esc(t("p.exp")) +
            "</small><b>" +
            esc(doc.experience) +
            " " +
            esc(t("p.yrs")) +
            '</b></div><div class="fact"><small>' +
            esc(t("p.fee")) +
            "</small><b>" +
            esc(money(doc.fee)) +
            '</b></div><div class="fact"><small>' +
            esc(t("p.days")) +
            "</small><b>" +
            esc(days) +
            '</b></div><div class="fact"><small>' +
            esc(t("p.hours")) +
            '</small><b dir="ltr">' +
            esc(
              Array.isArray(doc.workingHours)
                ? doc.workingHours.join(" , ")
                : doc.workingHours,
            ) +
            '</b></div><div class="fact"><small>' +
            esc(t("p.slot")) +
            "</small><b>" +
            slotLen() +
            " " +
            esc(t("p.min")) +
            '</b></div><div class="fact"><small>' +
            esc(t("p.limit")) +
            "</small><b>" +
            esc(lim) +
            "</b></div></div>" +
            (ok
              ? ""
              : '<div class="notice bad" style="margin-top:14px" role="alert">' +
                esc(t("p.na")) +
                ' <a href="index.html#doctors" class="btn o sm" style="margin-top:8px">' +
                esc(t("p.back")) +
                "</a></div>");
          $("#bform").hidden = !ok;
          $("#sideCol").hidden = !ok;
          if (!ok) $("#mainLayout").style.gridTemplateColumns = "1fr";
        }
        function renderCal() {
          var y = view.getFullYear(),
            m = view.getMonth();
          $("#monthLbl").textContent = new Intl.DateTimeFormat(loc(), {
            month: "long",
            year: "numeric",
          }).format(view);
          $("#prevM").disabled =
            y === today.getFullYear() && m === today.getMonth();
          $("#prevM").setAttribute("aria-label", t("c.prev"));
          $("#nextM").setAttribute("aria-label", t("c.next"));
          var h = "";
          for (var i = 0; i < 7; i++)
            h +=
              '<div class="wd" role="columnheader">' +
              esc(
                new Intl.DateTimeFormat(loc(), { weekday: "short" }).format(
                  new Date(2023, 0, 1 + i),
                ),
              ) +
              "</div>";
          var first = new Date(y, m, 1).getDay(),
            n = new Date(y, m + 1, 0).getDate();
          for (i = 0; i < first; i++) h += '<div class="day blank"></div>';
          for (var d = 1; d <= n; d++) {
            var dt = new Date(y, m, d),
              k = dk(dt),
              past = dt < today,
              av = false;
            if (!past) {
              var s = slotsFor(k);
              av = s.slots.some(function (x) {
                return x.ok;
              });
            }
            h +=
              '<button type="button" class="day' +
              (k === sel ? " sel" : "") +
              (dt.getTime() === today.getTime() ? " today" : "") +
              '" data-k="' +
              k +
              '"' +
              (av ? "" : " disabled") +
              ' aria-pressed="' +
              (k === sel) +
              '" aria-label="' +
              esc(fmtDate(k)) +
              '">' +
              new Intl.NumberFormat(loc()).format(d) +
              "</button>";
          }
          $("#cal").innerHTML = h;
        }
        function renderSlots() {
          var box = $("#slots"),
            info = $("#slotInfo");
          box.innerHTML = "";
          if (!sel) {
            info.textContent = t("c.pick");
            return;
          }

          var s = remoteSlotsCache[sel] || slotsFor(sel);
          var free = s.slots.filter(function (x) {
            return x.ok;
          }).length;
          if (
            selTime &&
            !s.slots.some(function (x) {
              return x.time === selTime && x.ok;
            })
          )
            selTime = null;
          info.textContent = s.full
            ? t("c.full")
            : free
              ? fmtDate(sel) +
                " · " +
                new Intl.NumberFormat(loc()).format(free) +
                " " +
                t("c.left")
              : t("c.none");
          box.innerHTML = s.slots
            .map(function (x) {
              return (
                '<button type="button" class="slot' +
                (x.time === selTime ? " sel" : "") +
                '" data-t="' +
                x.time +
                '"' +
                (x.ok ? "" : " disabled") +
                ' aria-pressed="' +
                (x.time === selTime) +
                '">' +
                esc(fmtTime(x.time)) +
                "</button>"
              );
            })
            .join("");

          if (!remoteSlotsCache[sel] && window.apiFetch) {
            loadSlotsForDate(sel).then(function(remote) {
              if (remote) renderSlots();
            });
          }
        }
        function fees() {
          var f = Number(doc.fee) || 0,
            dep = Math.round(f * 25) / 100;
          return { fee: f, dep: dep, bal: Math.round((f - dep) * 100) / 100 };
        }
        function payMode() {
          var checked = document.querySelector("input[name=pm]:checked");
          return checked ? checked.value : "stripe";
        }
        function formatSubmitLabel() {
          var f = fees(),
            isStripe = payMode() === "stripe";
          return isStripe
            ? t("pay.stripePay").replace("{amount}", String(f.dep))
            : t("pay.clinicConfirm");
        }
        function renderPay() {
          var f = fees(),
            isStripe = payMode() === "stripe";
          $("#pFee").textContent = money(f.fee);
          $("#pDep").textContent = money(f.dep);
          $("#pBal").textContent = money(f.bal);
          $("#pStat").textContent = isStripe
            ? t("ps.Deposit Due")
            : t("ok.dep") + ": " + money(f.dep) + " " + t("ps.DepositDue");
          var submitBtn = $("#submitBtn");
          if (submitBtn) {
            submitBtn.textContent = formatSubmitLabel();
          }
          $("#sumBox").textContent =
            sel && selTime
              ? dName() +
                " · " +
                fmtDate(sel) +
                " " +
                t("sum.at") +
                " " +
                fmtTime(selTime)
              : t("sum.none");
        }
        function renderAll() {
          renderProfile();
          renderCal();
          renderSlots();
          renderPay();
          updateStripeModalTexts();
        }
        $("#cal").addEventListener("click", function (e) {
          var b = e.target.closest(".day[data-k]");
          if (!b || b.disabled) return;
          sel = b.getAttribute("data-k");
          selTime = null;
          $("#eDate").textContent = "";
          renderCal();
          renderSlots();
          renderPay();
        });
        $("#slots").addEventListener("click", function (e) {
          var b = e.target.closest(".slot");
          if (!b || b.disabled) return;
          selTime = b.getAttribute("data-t");
          $("#eTime").textContent = "";
          renderSlots();
          renderPay();
        });
        $("#prevM").addEventListener("click", function () {
          view = new Date(view.getFullYear(), view.getMonth() - 1, 1);
          renderCal();
        });
        $("#nextM").addEventListener("click", function () {
          view = new Date(view.getFullYear(), view.getMonth() + 1, 1);
          renderCal();
        });
        document.querySelectorAll("input[name=pm]").forEach(function (r) {
          r.addEventListener("change", renderPay);
        });
        /* ---- ids ---- */
        function newId() {
          var used = {};
          apps().forEach(function (a) {
            used[a.id] = 1;
          });
          var ch = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789",
            yr = new Date().getFullYear();
          for (var n = 0; n < 200; n++) {
            var s = "";
            var arr = new Uint32Array(6);
            (
              window.crypto || {
                getRandomValues: function (a) {
                  for (var i = 0; i < a.length; i++)
                    a[i] = Math.random() * 4294967296;
                },
              }
            ).getRandomValues(arr);
            for (var i = 0; i < 6; i++) s += ch[arr[i] % ch.length];
            var id = "MC-" + yr + "-" + s;
            if (!used[id]) return id;
          }
          return (
            "MC-" + yr + "-" + Date.now().toString(36).toUpperCase().slice(-6)
          );
        }
        /* ---- submit ---- */
        function setErr(id, msg, inp) {
          $("#" + id).textContent = msg || "";
          if (inp)
            $("#" + inp).setAttribute("aria-invalid", msg ? "true" : "false");
        }
        var pendingStripeBooking = null;
        var cardBusy = false;

        function detectCardBrand(digits) {
          if (/^4/.test(digits)) return "VISA";
          if (/^(5[1-5]|2[2-7])/.test(digits)) return "MASTERCARD";
          if (/^3[47]/.test(digits)) return "AMEX";
          if (/^6(?:011|5)/.test(digits)) return "DISCOVER";
          return "CARD";
        }
        function formatCardGroups(raw) {
          var digits = String(raw || "").replace(/\D/g, "").slice(0, 16);
          return digits.replace(/(.{4})/g, "$1 ").trim();
        }
        function formatExpiryInput(raw) {
          var d = String(raw || "").replace(/\D/g, "").slice(0, 4);
          if (d.length >= 3) return d.slice(0, 2) + "/" + d.slice(2);
          return d;
        }
        function clearCardFieldErrors() {
          setErr("eCardName", "", "cardName");
          setErr("eCardNumber", "", "cardNumber");
          setErr("eCardExpiry", "", "cardExpiry");
          setErr("eCardCvc", "", "cardCvc");
        }
        function isValidExpiry(exp) {
          var m = /^(0[1-9]|1[0-2])\/(\d{2})$/.exec(String(exp || "").trim());
          if (!m) return false;
          var month = parseInt(m[1], 10);
          var year = 2000 + parseInt(m[2], 10);
          var now = new Date();
          return year > now.getFullYear() || (year === now.getFullYear() && month >= now.getMonth() + 1);
        }
        function showModalError(msg) {
          var box = $("#cardModalError");
          if (!box) return;
          if (!msg) {
            box.hidden = true;
            box.textContent = "";
          } else {
            box.hidden = false;
            box.textContent = msg;
          }
        }
        function updateStripeModalTexts() {
          var payBtn = $("#stripeModalPayBtn");
          if (payBtn && !cardBusy) {
            var amt = pendingStripeBooking ? pendingStripeBooking.depositAmount : fees().dep;
            payBtn.textContent = t("modal.payNow").replace("{amount}", String(amt));
          }
          if (pendingStripeBooking) {
            if ($("#smDoctor")) $("#smDoctor").textContent = dName();
            if ($("#smDateTime")) $("#smDateTime").textContent = fmtDate(pendingStripeBooking.date) + " · " + fmtTime(pendingStripeBooking.time);
            if ($("#smDeposit")) $("#smDeposit").textContent = money(pendingStripeBooking.depositAmount);
          }
        }
        function openStripeModal(bookingData) {
          pendingStripeBooking = bookingData;
          showModalError("");
          clearCardFieldErrors();
          var holder = $("#cardName");
          if (holder && !holder.value.trim() && bookingData.patientName) {
            holder.value = bookingData.patientName;
          }
          updateStripeModalTexts();
          var bd = $("#stripeModalBackdrop");
          if (bd) {
            bd.hidden = false;
            setTimeout(function () {
              if ($("#cardNumber") && !$("#cardNumber").value) $("#cardNumber").focus();
              else if ($("#stripeModal")) $("#stripeModal").focus();
            }, 30);
          }
        }
        function closeStripeModal() {
          if (cardBusy) return;
          var bd = $("#stripeModalBackdrop");
          if (bd) bd.hidden = true;
          showModalError("");
          clearCardFieldErrors();
        }

        if ($("#cardName")) {
          $("#cardName").addEventListener("input", function (e) {
            if (e.target.value.trim().length >= 3) {
              setErr("eCardName", "", "cardName");
            }
          });
        }
        if ($("#cardNumber")) {
          $("#cardNumber").addEventListener("input", function (e) {
            var formatted = formatCardGroups(e.target.value);
            e.target.value = formatted;
            var digits = formatted.replace(/\D/g, "");
            var badge = $("#cardBrandBadge");
            if (badge) badge.textContent = detectCardBrand(digits);
            if (digits.length === 16) {
              setErr("eCardNumber", "", "cardNumber");
            }
          });
        }
        if ($("#cardExpiry")) {
          $("#cardExpiry").addEventListener("input", function (e) {
            e.target.value = formatExpiryInput(e.target.value);
            if (isValidExpiry(e.target.value)) {
              setErr("eCardExpiry", "", "cardExpiry");
            }
          });
        }
        if ($("#cardCvc")) {
          $("#cardCvc").addEventListener("input", function (e) {
            e.target.value = e.target.value.replace(/\D/g, "").slice(0, 4);
            if (e.target.value.length >= 3 && e.target.value.length <= 4) {
              setErr("eCardCvc", "", "cardCvc");
            }
          });
        }
        if ($("#stripeModalClose")) $("#stripeModalClose").addEventListener("click", closeStripeModal);
        if ($("#stripeModalCancel")) $("#stripeModalCancel").addEventListener("click", closeStripeModal);
        if ($("#stripeModalBackdrop")) {
          $("#stripeModalBackdrop").addEventListener("click", function (e) {
            if (e.target === $("#stripeModalBackdrop")) closeStripeModal();
          });
        }
        document.addEventListener("keydown", function (e) {
          var bd = $("#stripeModalBackdrop");
          if (e.key === "Escape" && bd && !bd.hidden) closeStripeModal();
        });

        if ($("#stripeCardForm")) {
          $("#stripeCardForm").addEventListener("submit", async function (e) {
            e.preventDefault();
            if (cardBusy || !pendingStripeBooking) return;

            var holder = ($("#cardName").value || "").trim();
            var digits = ($("#cardNumber").value || "").replace(/\D/g, "");
            var expiry = ($("#cardExpiry").value || "").trim();
            var cvc = ($("#cardCvc").value || "").replace(/\D/g, "");

            showModalError("");
            var cardOk = true;
            function chkCard(cond, errId, msg, inpId) {
              setErr(errId, cond ? "" : msg, inpId);
              if (!cond) cardOk = false;
            }

            chkCard(holder.length >= 3, "eCardName", t("modal.errName"), "cardName");
            chkCard(digits.length === 16, "eCardNumber", t("modal.errNum"), "cardNumber");
            chkCard(isValidExpiry(expiry), "eCardExpiry", t("modal.errExp"), "cardExpiry");
            chkCard(cvc.length >= 3 && cvc.length <= 4, "eCardCvc", t("modal.errCvc"), "cardCvc");

            if (!cardOk) {
              var firstBad = document.querySelector("#stripeCardForm [aria-invalid=true]");
              if (firstBad) firstBad.focus();
              return;
            }
            cardBusy = true;
            var payBtn = $("#stripeModalPayBtn");
            var cancelBtn = $("#stripeModalCancel");
            var closeBtn = $("#stripeModalClose");
            if (payBtn) {
              payBtn.disabled = true;
              payBtn.textContent = t("modal.paying");
            }
            if (cancelBtn) cancelBtn.disabled = true;
            if (closeBtn) closeBtn.disabled = true;

            try {
              var res = await window.apiFetch("/api/payments/process-deposit", {
                method: "POST",
                body: JSON.stringify({
                  appointmentId: Number(pendingStripeBooking.appointmentId),
                  cardholderName: holder,
                  cardNumber: digits,
                  expiryDate: expiry,
                  cvc: cvc
                })
              });

              var finalized = Object.assign({}, pendingStripeBooking, {
                status: (res && res.status) || "Confirmed",
                paymentStatus: (res && res.paymentStatus) || "DepositPaid",
                transactionId: (res && res.transactionId) || "",
                amountPaid: (res && res.amountPaid) || pendingStripeBooking.depositAmount
              });

              sessionStorage.setItem("lastBooking", JSON.stringify(finalized));
              lastRec = finalized;
              pendingStripeBooking = null;
              cardBusy = false;
              if (payBtn) payBtn.disabled = false;
              if (cancelBtn) cancelBtn.disabled = false;
              if (closeBtn) closeBtn.disabled = false;
              closeStripeModal();
              remoteSlotsCache = {};
              toast(t("ok.hConfirmed"));
              showDone();
            } catch (payErr) {
              cardBusy = false;
              if (payBtn) {
                payBtn.disabled = false;
                payBtn.textContent = t("modal.payNow").replace("{amount}", String(pendingStripeBooking.depositAmount));
              }
              if (cancelBtn) cancelBtn.disabled = false;
              if (closeBtn) closeBtn.disabled = false;
              var errMsg = (payErr && payErr.data && payErr.data.message) || (payErr && payErr.userMessage) || (payErr && payErr.message) || "Payment declined. Please check your card and try again.";
              showModalError(errMsg);
            }
          });
        }

        $("#bform").addEventListener("submit", async function (e) {
          e.preventDefault();
          if (busy) return;
          var name = $("#pName").value.trim(),
            em = $("#pEmail").value.trim(),
            ph = $("#pPhone").value.trim(),
            re = $("#pReason").value.trim(),
            ok = true;
          setErr("eForm", "");
          if (doc.approved !== true) {
            setErr("eForm", t("v.na"));
            return;
          }
          function chk(c, id, msg, inp) {
            setErr(id, c ? "" : msg, inp);
            if (!c) ok = false;
          }
          chk(name.length >= 3, "eName", t("v.name"), "pName");
          chk(
            /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em),
            "eEmail",
            t("v.email"),
            "pEmail",
          );
          chk(
            /^\+?\d{8,15}$/.test(ph.replace(/[\s\-().]/g, "")),
            "ePhone",
            t("v.phone"),
            "pPhone",
          );
          chk(re.length >= 5, "eReason", t("v.reason"), "pReason");
          chk(!!sel, "eDate", t("v.date"));
          chk(!!selTime, "eTime", t("v.time"));
          if (!ok) {
            setErr("eForm", t("v.fix"));
            var bad = document.querySelector("[aria-invalid=true]");
            if (bad) bad.focus();
            return;
          }

          var token = window.getToken ? window.getToken() : null;
          var user = getActiveUser();
          if (!token || !user) {
            setErr("eForm", "Please log in as a Patient to book an appointment.");
            toast("Please log in as a Patient first.");
            setTimeout(function() {
              window.location.href = "login.html?returnUrl=" + encodeURIComponent(window.location.pathname + window.location.search);
            }, 1200);
            return;
          }

          var mode = payMode();
          busy = true;
          var btn = $("#submitBtn");
          btn.disabled = true;
          btn.textContent = mode === "stripe" ? t("b.reserving") : t("b.proc");

          try {
            var bookingPayload = {
              doctorId: Number(doc.id),
              appointmentDate: sel,
              timeSlot: selTime,
              paymentMethod: mode
            };

            var bookingRes = null;
            if (window.apiFetch) {
              bookingRes = await window.apiFetch("/api/booking/initiate", {
                method: "POST",
                body: JSON.stringify(bookingPayload)
              });
            }

            var bInfo = (bookingRes && bookingRes.booking) ? bookingRes.booking : bookingRes;
            var apptId = bInfo ? (bInfo.appointmentId || bInfo.id) : null;
            var refCode = bInfo ? (bInfo.bookingReferenceCode || bInfo.referenceCode || ("MC-" + Date.now())) : ("MC-" + Date.now());

            if (!apptId) {
              throw new Error((bookingRes && bookingRes.message) || "Failed to initiate booking");
            }

            var f = fees();
            var bookingData = {
              id: refCode,
              appointmentId: apptId,
              bookingReferenceCode: refCode,
              doctorId: Number(doc.id),
              doctorName: dName(),
              specialty: doc.specialty,
              date: sel,
              appointmentDate: sel,
              time: selTime,
              timeSlot: selTime,
              fee: (bInfo && bInfo.totalFee) || f.fee,
              depositAmount: (bInfo && bInfo.depositAmount) || f.dep,
              balanceAmount: f.bal,
              patientName: name,
              email: em,
              phone: ph,
              reason: re,
              status: (bInfo && bInfo.status) || (mode === "stripe" ? "PendingPayment" : "Pending"),
              paymentStatus: (bInfo && bInfo.paymentStatus) || (mode === "stripe" ? "Pending" : "DepositDue")
            };

            sessionStorage.setItem("lastBooking", JSON.stringify(bookingData));

            busy = false;
            btn.disabled = false;
            btn.textContent = formatSubmitLabel();

            if (mode === "stripe") {
              openStripeModal(bookingData);
            } else {
              lastRec = bookingData;
              pendingStripeBooking = null;
              remoteSlotsCache = {};
              toast(t("ok.h"));
              showDone();
            }
          } catch (err) {
            console.error("Booking error:", err);
            busy = false;
            btn.disabled = false;
            btn.textContent = formatSubmitLabel();
            setErr("eForm", err.message || "An error occurred while booking. Please try another slot.");
          }
        });
        var lastRec = null;
        function showDone() {
          var r = lastRec;
          $("#mainLayout").hidden = true;
          $("#done").hidden = false;
          var isConfirmed = String(r.status || "").toLowerCase() === "confirmed";
          var isDue = String(r.paymentStatus || "").toLowerCase() === "depositdue";
          var depDisplay = money(r.depositAmount);
          var payDisplay = isDue
            ? t("ps.PayAtClinic")
            : (t("ps." + r.paymentStatus) || r.paymentStatus);
          var fields = [
            ["ok.patient", r.patientName],
            ["ok.doctor", dName()],
            ["ok.spec", spName(r.specialty)],
            ["ok.date", fmtDate(r.date)],
            ["ok.time", fmtTime(r.time)],
            ["ok.fee", money(r.fee)],
            ["ok.dep", depDisplay],
            ["ok.status", t("st." + r.status) || r.status],
            ["ok.pay", payDisplay],
          ];
          if (r.transactionId) {
            fields.push(["ok.tx", r.transactionId]);
          }
          var c =
            '<div class="card" role="status"><span class="tag ' +
            (isConfirmed ? "ok" : "warn") +
            '">✔ ' +
            esc(t("st." + r.status) || r.status) +
            '</span><h2 style="margin-top:10px">' +
            esc(isConfirmed ? t("ok.hConfirmed") : t("ok.h")) +
            '</h2><p class="sub">' +
            esc(t("ok.id")) +
            '</p><div class="bid">' +
            esc(r.bookingReferenceCode || r.id) +
            "</div>" +
            '<div class="sd">' +
            fields
              .map(function (x) {
                if (x[0] === "ok.tx") {
                  return (
                    '<div class="sd-wide"><small>' +
                    esc(t(x[0])) +
                    '</small><div class="sd-tx-row"><b class="sd-tx" id="txIdValue">' +
                    esc(x[1]) +
                    '</b><button type="button" class="btn o sm" id="copyTxBtn">' +
                    (lang === "ar" ? "نسخ" : "Copy") +
                    "</button></div></div>"
                  );
                }
                return (
                  "<div><small>" +
                  esc(t(x[0])) +
                  "</small><b>" +
                  esc(x[1]) +
                  "</b></div>"
                );
              })
              .join("") +
            "</div>" +
            '<div class="notice">' +
            esc(isConfirmed ? t("ok.noteConfirmed") : t("ok.noteDue")) +
            "</div>" +
            '<div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:18px"><a class="btn" href="index.html">' +
            esc(t("ok.home")) +
            '</a><a class="btn o" href="page3.html">' +
            esc(t("ok.portal")) +
            "</a></div></div>";
          $("#done").innerHTML = c;
          var copyBtn = $("#copyTxBtn");
          if (copyBtn && r.transactionId) {
            copyBtn.addEventListener("click", function () {
              if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(r.transactionId).then(function () {
                  copyBtn.textContent = lang === "ar" ? "تم النسخ ✓" : "Copied ✓";
                  setTimeout(function () {
                    copyBtn.textContent = lang === "ar" ? "نسخ" : "Copy";
                  }, 1800);
                }).catch(function () {});
              }
            });
          }
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
        /* ---- i18n ---- */
        function getActiveUser() {
          if (typeof window.getCurrentUser === "function") {
            var u = window.getCurrentUser();
            if (u) {
              return {
                name: u.fullName || u.email,
                email: u.email,
                role: (u.role || (Array.isArray(u.roles) && u.roles[0]) || "patient").toLowerCase()
              };
            }
          }
          try {
            var raw = localStorage.getItem("medicareCurrentUser");
            if (raw) {
              var parsed = JSON.parse(raw);
              return {
                name: parsed.fullName || parsed.email,
                email: parsed.email,
                role: (parsed.role || (Array.isArray(parsed.roles) && parsed.roles[0]) || "patient").toLowerCase()
              };
            }
          } catch(e) {}
          return load("medicareSession", null);
        }
        function renderUser() {
          var s = getActiveUser();
          $("#userBox").hidden = !s;
          $("#authBtn").hidden = !!s;
          if (s && s.name) {
            if (s.role === "admin") {
              $("#userName").textContent = (document.documentElement.getAttribute("lang") === "ar") ? "أهلاً، مدير ميديكير" : "Hello, MediCare Admin";
            } else {
              $("#userName").textContent =
                t("hi") + " " + s.name + " (" + t("role." + s.role) + ")";
            }
          }
        }
        function prefill() {
          var s = getActiveUser();
          if (s && (s.role === "patient" || s.role === "admin")) {
            if (!$("#pName").value) $("#pName").value = s.name || "";
            if (!$("#pEmail").value) $("#pEmail").value = s.email || "";
          }
        }
        function renderFooter() {
          var s = load("medicareClinicSettings", SETTINGS);
          if (!s || typeof s !== "object") s = SETTINGS;
          $("#fPhone").textContent = "☎ " + (s.phone || SETTINGS.phone);
          $("#fMail").textContent = "✉ " + (s.email || SETTINGS.email);
          $("#fAddr").textContent = "⌂ " + (s.address || SETTINGS.address);
        }
        function applyLang() {
          document.documentElement.lang = lang;
          document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
          document.querySelectorAll("[data-i18n]").forEach(function (e) {
            e.textContent = t(e.getAttribute("data-i18n"));
          });
          document.querySelectorAll("[data-i18n-ph]").forEach(function (e) {
            e.placeholder = t(e.getAttribute("data-i18n-ph"));
          });
          document.querySelectorAll("[data-i18n-al]").forEach(function (e) {
            e.setAttribute("aria-label", t(e.getAttribute("data-i18n-al")));
          });
          $("#langBtn").textContent = lang === "ar" ? "English" : "العربية";
          document.title =
            lang === "ar"
              ? "ميديكير – ملف الطبيب والحجز"
              : "MediCare – Doctor Profile & Booking";
          $("#submitBtn").textContent = formatSubmitLabel();
          [
            "eName",
            "eEmail",
            "ePhone",
            "eReason",
            "eDate",
            "eTime",
            "eForm",
          ].forEach(function (i) {
            $("#" + i).textContent = "";
          });
          renderAll();
          renderUser();
          renderFooter();
          if (lastRec) showDone();
        }
        window.addEventListener("medicarelangchange", function (e) {
          var nextLang = (e && e.detail && e.detail.lang) || (window.MediLang ? window.MediLang.get() : "en");
          lang = nextLang === "ar" ? "ar" : "en";
          applyLang();
        });
        window.addEventListener("storage", function (e) {
          if (e.key === "medicareLang" || e.key === "medicareLanguage") {
            var newL = e.newValue === "ar" ? "ar" : "en";
            if (newL !== lang) {
              lang = newL;
              applyLang();
            }
          }
        });
        $("#burger").addEventListener("click", function () {
          var o = $("#links").classList.toggle("open");
          this.setAttribute("aria-expanded", o);
        });
        applyLang();
        prefill();
        loadDoctorData();
      })();
