/**
 * LangManager.js
 * Handles Internationalization (i18n), Language Switching, and RTL support.
 */
class LangManager {
    constructor() {
        this.currentLang = localStorage.getItem('unimaster_lang') || 'en'; // Default to EN for now
        this.translations = {
            'en': {
                'dashboard': 'Dashboard',
                'courses': 'Courses',
                'quiz': 'Quiz',
                'profile': 'Profile',
                'users': 'Users',
                'assignments': 'Assignments',
                'resources': 'Resources',
                'manage_courses': 'Manage Courses',
                'logout': 'Logout',
                'welcome': 'Welcome',
                'search': 'Search...',
                'gpa': 'Current GPA',
                'credits': 'Credits Earned',
                'active_courses': 'Active Courses',
                'achievements': 'Achievements',
                'student': 'Student',
                'professor': 'Professor',
                'admin': 'Admin',
                'direction': 'Direction',
                'login': 'Login',
                'email_address': 'Email Address',
                'password': 'Password',
                'remember_me': 'Remember me',
                'forgot_password': 'Forgot password?',
                'sign_in': 'Sign In',
                'create_account': 'Create Account',
                'first_name': 'First Name',
                'last_name': 'Last Name',
                'confirm_password': 'Confirm Password',
                'dont_have_account': "Don't have an account?",
                'already_have_account': "Already have an account?",
                'sign_up': 'Sign Up',
                'please_enter_details': 'Please enter your details to continue',
                'welcome_hero': 'Welcome to',
                'hero_subtitle': 'Revolutionizing education with AI-powered learning, smart course management, and personalized academic success tracking.',
                'explore_ai': 'Explore AI Assistant',
                'view_demo': 'View Demo',
                'quick_stats': 'Quick Stats',
                'upcoming_deadlines': 'Upcoming Deadlines',
                'recent_activity': 'Recent Activity',
                'powerful_features': 'Powerful Features',
                'ai_assistant': 'AI Teaching Assistant',
                'smart_quizzes': 'Smart Quizzes',
                'analytics_dashboard': 'Analytics Dashboard',
                'try_ai': 'Try AI Assistant',
                'start_quiz': 'Start Quiz',
                'view_analytics': 'View Analytics',
                'course_management': 'Course Management',
                'search_courses': 'Search courses or instructors...',
                'all_courses': 'All Courses',
                'current': 'Current',
                'upcoming': 'Upcoming',
                'completed': 'Completed',
                'course_description': 'Course Description',
                'current_grade': 'Current Grade',
                'course_progress': 'Course Progress',
                'course_materials': 'Course Materials',
                'recent_assignments': 'Recent Assignments',
                'course_statistics': 'Course Statistics',
                'total_materials': 'Total Materials',
                'study_time': 'Study Time',
                'last_accessed': 'Last Accessed',
                'quick_actions': 'Quick Actions',
                'continue_learning': 'Continue Learning',
                'download_materials': 'Download Materials',
                'join_discussion': 'Join Discussion',
                'contact_instructor': 'Contact Instructor',
                'back': 'Back',
                'submit': 'Submit',
                'cancel': 'Cancel',
                'save': 'Save',
                'edit': 'Edit',
                'delete': 'Delete',
                'language': 'Language',
                'theme': 'Theme',
                'settings': 'Settings',
                'manage_users': 'Manage Users',
                'add_user': 'Add User',
                'role': 'Role',
                'status': 'Status',
                'actions': 'Actions',

                // Resources
                'course_resources': 'Course Resources',
                'course_resources_desc': 'Manage course materials and resources',
                'search_resources_placeholder': 'Search resources...',
                'all_types': 'All Types',
                'video': 'Video',
                'link': 'Link',
                'add_resource': '+ Add Resource',
                'edit_resource': 'Edit Resource',
                'delete_resource_confirmation_msg': 'Delete this resource?',
                'title': 'Title',
                'type': 'Type',
                'size': 'Size',
                'download': 'Download',

                // Assignments
                'my_assignments': 'My Assignments',
                'assignments_desc': 'View and submit your assignments',
                'search_assignments_placeholder': 'Search assignments...',
                'all_status': 'All Status',
                'status_active': 'Active',
                'status_closed': 'Closed',
                'create_assignment': 'Create Assignment',
                'due_date': 'Due Date',
                'max_points': 'Max Points',
                'description': 'Description',
                'edit_assignment': 'Edit Assignment',
                'delete_assignment_confirmation_msg': 'Are you sure you want to delete this assignment?',

                // Courses Manage
                'manage_courses_desc': 'Create and manage your courses',
                'search_courses_placeholder': 'Search courses...',
                'status_inactive': 'Inactive',
                'create_course': '+ Create Course',
                'edit_course': 'Edit Course',
                'delete_course_confirmation_msg': 'Are you sure you want to delete this course? This action cannot be undone.',
                'course_code': 'Course Code',
                'course_name': 'Course Name',
                'semester': 'Semester',
                'department': 'Department',
                'capacity': 'Capacity',
                'enrolled': 'Enrolled',

                // Submissions
                'student_submissions': 'Student Submissions',
                'student_submissions_desc': 'Review and grade student work',
                'status_pending': 'Pending',
                'status_graded': 'Graded',
                'grade_submission': 'Grade Submission',
                'grade': 'Grade',
                'feedback': 'Feedback',
                'view_attachment': 'View Attachment',
                'no_attachment': 'No Attachment',

                // Students
                'my_students': 'My Students',
                'my_students_desc': 'Manage and track your students',
                'search_students_placeholder': 'Search students...',
                'students_list': 'Students List',
                'enrolled_date': 'Enrolled Date',
                'progress': 'Progress',

                // Logs
                'logs': 'System Logs',
                'logs_desc': 'View system activities and events',
                'search_logs_placeholder': 'Search logs...',
                'filter_level': 'Filter Level',
                'filter_action': 'Filter Action',
                'timestamp': 'Timestamp',
                'level': 'Level',
                'details': 'Details',
                'user_agent': 'User Agent',
                'info': 'Info',
                'warning': 'Warning',
                'error': 'Error',
                'critical': 'Critical',

                // Common
                'export': 'Export CSV',
                'confirm_delete': 'Confirm Delete',
                'course': 'Course',
            },
            'fr': {
                'dashboard': 'Tableau de bord',
                'courses': 'Cours',
                'quiz': 'Quiz',
                'profile': 'Profil',
                'users': 'Utilisateurs',
                'assignments': 'Devoirs',
                'resources': 'Ressources',
                'manage_courses': 'Gérer les cours',
                'logout': 'Déconnexion',
                'welcome': 'Bienvenue',
                'search': 'Rechercher...',
                'gpa': 'Moyenne GPA',
                'credits': 'Crédits',
                'active_courses': 'Cours Actifs',
                'achievements': 'Succès',
                'student': 'Étudiant',
                'professor': 'Professeur',
                'admin': 'Admin',
                'direction': 'Direction',
                'login': 'Connexion',
                'email_address': 'Adresse Email',
                'password': 'Mot de passe',
                'remember_me': 'Se souvenir de moi',
                'forgot_password': 'Mot de passe oublié ?',
                'sign_in': 'Se connecter',
                'create_account': 'Créer un compte',
                'first_name': 'Prénom',
                'last_name': 'Nom',
                'confirm_password': 'Confirmer le mot de passe',
                'dont_have_account': "Vous n'avez pas de compte ?",
                'already_have_account': "Vous avez déjà un compte ?",
                'sign_up': 'S\'inscrire',
                'please_enter_details': 'Veuillez entrer vos coordonnées pour continuer',
                'welcome_hero': 'Bienvenue sur',
                'hero_subtitle': 'Révolutionner l\'éducation avec l\'apprentissage assisté par IA, la gestion intelligente des cours et le suivi personnalisé de la réussite scolaire.',
                'explore_ai': 'Explorer l\'Assistant IA',
                'view_demo': 'Voir la démo',
                'quick_stats': 'Statistiques Rapides',
                'upcoming_deadlines': 'Échéances à venir',
                'recent_activity': 'Activité Récente',
                'powerful_features': 'Fonctionnalités Puissantes',
                'ai_assistant': 'Assistant Pédagogique IA',
                'smart_quizzes': 'Quiz Intelligents',
                'analytics_dashboard': 'Tableau de Bord Analytique',
                'try_ai': 'Essayer l\'IA',
                'start_quiz': 'Commencer le Quiz',
                'view_analytics': 'Voir les Analyses',
                'course_management': 'Gestion des Cours',
                'search_courses': 'Rechercher des cours ou des instructeurs...',
                'all_courses': 'Tous les Cours',
                'current': 'En cours',
                'upcoming': 'À venir',
                'completed': 'Terminé',
                'course_description': 'Description du Cours',
                'current_grade': 'Note Actuelle',
                'course_progress': 'Progression',
                'course_materials': 'Matériel de Cours',
                'recent_assignments': 'Devoirs Récents',
                'course_statistics': 'Statistiques du Cours',
                'total_materials': 'Total des Matériaux',
                'study_time': 'Temps d\'Étude',
                'last_accessed': 'Dernier Accès',
                'quick_actions': 'Actions Rapides',
                'continue_learning': 'Continuer l\'Apprentissage',
                'download_materials': 'Télécharger les Matériaux',
                'join_discussion': 'Rejoindre la Discussion',
                'contact_instructor': 'Contacter l\'Instructeur',
                'back': 'Retour',
                'submit': 'Soumettre',
                'cancel': 'Annuler',
                'save': 'Sauvegarder',
                'edit': 'Modifier',
                'delete': 'Supprimer',
                'language': 'Langue',
                'theme': 'Thème',
                'settings': 'Paramètres',
                'manage_users': 'Gérer les Utilisateurs',
                'add_user': 'Ajouter Utilisateur',
                'role': 'Rôle',
                'status': 'Statut',
                'actions': 'Actions',

                // Resources
                'course_resources': 'Ressources pédagogiques',
                'course_resources_desc': 'Gérer les supports de cours et les ressources',
                'search_resources_placeholder': 'Rechercher des ressources...',
                'all_types': 'Tous les types',
                'video': 'Vidéo',
                'link': 'Lien',
                'add_resource': '+ Ajouter une ressource',
                'edit_resource': 'Modifier la ressource',
                'delete_resource_confirmation_msg': 'Supprimer cette ressource ?',
                'title': 'Titre',
                'type': 'Type',
                'size': 'Taille',
                'download': 'Télécharger',

                // Assignments
                'my_assignments': 'Mes devoirs',
                'assignments_desc': 'Consulter et soumettre vos devoirs',
                'search_assignments_placeholder': 'Rechercher des devoirs...',
                'all_status': 'Tous les statuts',
                'status_active': 'Actif',
                'status_closed': 'Fermé',
                'create_assignment': 'Créer un devoir',
                'due_date': 'Date d\'échéance',
                'max_points': 'Points max',
                'description': 'Description',
                'edit_assignment': 'Modifier le devoir',
                'delete_assignment_confirmation_msg': 'Êtes-vous sûr de vouloir supprimer ce devoir ?',

                // Courses Manage
                'manage_courses_desc': 'Créer et gérer vos cours',
                'search_courses_placeholder': 'Rechercher des cours...',
                'status_inactive': 'Inactif',
                'create_course': '+ Créer un cours',
                'edit_course': 'Modifier le cours',
                'delete_course_confirmation_msg': 'Êtes-vous sûr de vouloir supprimer ce cours ? Cette action est irréversible.',
                'course_code': 'Code du cours',
                'course_name': 'Nom du cours',
                'semester': 'Semestre',
                'department': 'Département',
                'capacity': 'Capacité',
                'enrolled': 'Inscrits',

                // Submissions
                'student_submissions': 'Soumissions des étudiants',
                'student_submissions_desc': 'Examiner et noter le travail des étudiants',
                'status_pending': 'En attente',
                'status_graded': 'Noté',
                'grade_submission': 'Noter la soumission',
                'grade': 'Note',
                'feedback': 'Retour',
                'view_attachment': 'Voir la pièce jointe',
                'no_attachment': 'Aucune pièce jointe',

                // Students
                'my_students': 'Mes étudiants',
                'my_students_desc': 'Gérer et suivre vos étudiants',
                'search_students_placeholder': 'Rechercher des étudiants...',
                'students_list': 'Liste des étudiants',
                'enrolled_date': 'Date d\'inscription',
                'progress': 'Progression',

                // Logs
                'logs': 'Journaux système',
                'logs_desc': 'Voir les activités et événements système',
                'search_logs_placeholder': 'Rechercher dans les journaux...',
                'filter_level': 'Filtrer par niveau',
                'filter_action': 'Filtrer par action',
                'timestamp': 'Horodatage',
                'level': 'Niveau',
                'details': 'Détails',
                'user_agent': 'Agent utilisateur',
                'info': 'Info',
                'warning': 'Avertissement',
                'error': 'Erreur',
                'critical': 'Critique',

                // Common
                'export': 'Exporter CSV',
                'confirm_delete': 'Confirmer la suppression',
                'course': 'Cours',
            },
            'ar': {
                'dashboard': 'لوحة القيادة',
                'courses': 'الدورات',
                'quiz': 'اختبار',
                'profile': 'الملف الشخصي',
                'users': 'المستخدمين',
                'assignments': 'الواجبات',
                'resources': 'الموارد',
                'manage_courses': 'إدارة الدورات',
                'logout': 'تسجيل الخروج',
                'welcome': 'مرحبا',
                'search': 'بحث...',
                'gpa': 'المعدل التراكمي',
                'credits': 'الاعتمادات المكتسبة',
                'active_courses': 'الدورات النشطة',
                'achievements': 'الإنجازات',
                'student': 'طالب',
                'professor': 'أستاذ',
                'admin': 'مشرف',
                'direction': 'إدارة',
                'login': 'تسجيل الدخول',
                'email_address': 'البريد الإلكتروني',
                'password': 'كلمة المرور',
                'remember_me': 'تذكرني',
                'forgot_password': 'هل نسيت كلمة المرور؟',
                'sign_in': 'تسجيل الدخول',
                'create_account': 'إنشاء حساب',
                'first_name': 'الاسم الأول',
                'last_name': 'اسم العائلة',
                'confirm_password': 'تأكيد كلمة المرور',
                'dont_have_account': "ليس لديك حساب؟",
                'already_have_account': "هل لديك حساب بالفعل؟",
                'sign_up': 'اشتراك',
                'please_enter_details': 'الرجاء إدخال التفاصيل الخاصة بك للمتابعة',
                'welcome_hero': 'مرحبًا بك في',
                'hero_subtitle': 'إحداث ثورة في التعليم من خلال التعلم المدعوم بالذكاء الاصطناعي وإدارة الدورات الذكية وتتبع النجاح الأكاديمي المخصص.',
                'explore_ai': 'استكشف مساعد الذكاء الاصطناعي',
                'view_demo': 'مشاهدة العرض التجريبي',
                'quick_stats': 'إحصائيات سريعة',
                'upcoming_deadlines': 'المواعيد النهائية القادمة',
                'recent_activity': 'النشاط الأخير',
                'powerful_features': 'ميزات قوية',
                'ai_assistant': 'مساعد التدريس بالذكاء الاصطناعي',
                'smart_quizzes': 'اختبارات ذكية',
                'analytics_dashboard': 'لوحة تحليلات',
                'try_ai': 'جرب الذكاء الاصطناعي',
                'start_quiz': 'بدء الاختبار',
                'view_analytics': 'عرض التحليلات',
                'course_management': 'إدارة الدورة',
                'search_courses': 'البحث عن الدورات أو المدربين...',
                'all_courses': 'جميع الدورات',
                'current': 'الحالية',
                'upcoming': 'القادمة',
                'completed': 'المكتملة',
                'course_description': 'وصف الدورة',
                'current_grade': 'الدرجة الحالية',
                'course_progress': 'تقدم الدورة',
                'course_materials': 'مواد الدورة',
                'recent_assignments': 'الواجبات الأخيرة',
                'course_statistics': 'إحصائيات الدورة',
                'total_materials': 'إجمالي المواد',
                'study_time': 'وقت الدراسة',
                'last_accessed': 'آخر دخول',
                'quick_actions': 'إجراءات سريعة',
                'continue_learning': 'مواصلة التعلم',
                'download_materials': 'تحميل المواد',
                'join_discussion': 'انضم للمناقشة',
                'contact_instructor': 'اتصل بالمدرب',
                'back': 'رجوع',
                'submit': 'إرسال',
                'cancel': 'إلغاء',
                'save': 'حفظ',
                'edit': 'تعديل',
                'delete': 'حذف',
                'language': 'اللغة',
                'theme': 'السمة',
                'settings': 'الإعدادات',
                'manage_users': 'إدارة المستخدمين',
                'add_user': 'إضافة مستخدم',
                'role': 'الدور',
                'status': 'الحالة',
                'actions': 'الإجراءات',

                // Resources
                'course_resources': 'موارد الدورة',
                'course_resources_desc': 'إدارة مواد وموارد الدورة',
                'search_resources_placeholder': 'البحث عن الموارد...',
                'all_types': 'جميع الأنواع',
                'video': 'فيديو',
                'link': 'رابط',
                'add_resource': '+ إضافة مورد',
                'edit_resource': 'تعديل المورد',
                'delete_resource_confirmation_msg': 'حذف هذا المورد؟',
                'title': 'العنوان',
                'type': 'النوع',
                'size': 'الحجم',
                'download': 'تحميل',

                // Assignments
                'my_assignments': 'واجباتي',
                'assignments_desc': 'عرض وإرسال واجباتك',
                'search_assignments_placeholder': 'البحث عن الواجبات...',
                'all_status': 'كل الحالات',
                'status_active': 'نشط',
                'status_closed': 'مغلق',
                'create_assignment': 'إنشاء واجب',
                'due_date': 'تاريخ الاستحقاق',
                'max_points': 'أقصى نقاط',
                'description': 'الوصف',
                'edit_assignment': 'تعديل الواجب',
                'delete_assignment_confirmation_msg': 'هل أنت متأكد أنك تريد حذف هذا الواجب؟',

                // Courses Manage
                'manage_courses_desc': 'إنشاء وإدارة الدورات الخاصة بك',
                'search_courses_placeholder': 'البحث عن الدورات...',
                'status_inactive': 'غير نشط',
                'create_course': '+ إنشاء دورة',
                'edit_course': 'تعديل الدورة',
                'delete_course_confirmation_msg': 'هل أنت متأكد أنك تريد حذف هذه الدورة؟ لا يمكن التراجع عن هذا الإجراء.',
                'course_code': 'رمز الدورة',
                'course_name': 'اسم الدورة',
                'semester': 'الفصل الدراسي',
                'department': 'القسم',
                'capacity': 'السعة',
                'enrolled': 'المسجلين',

                // Submissions
                'student_submissions': 'تسليمات الطلاب',
                'student_submissions_desc': 'مراجعة وتقييم عمل الطلاب',
                'status_pending': 'قيد الانتظار',
                'status_graded': 'تم التقييم',
                'grade_submission': 'تقييم التسليم',
                'grade': 'الدرجة',
                'feedback': 'ملاحظات',
                'view_attachment': 'عرض المرفق',
                'no_attachment': 'لا يوجد مرفق',

                // Students
                'my_students': 'طلابي',
                'my_students_desc': 'إدارة وتتبع طلابك',
                'search_students_placeholder': 'البحث عن الطلاب...',
                'students_list': 'قائمة الطلاب',
                'enrolled_date': 'تاريخ التسجيل',
                'progress': 'التقدم',

                // Logs
                'logs': 'سجلات النظام',
                'logs_desc': 'عرض أنشطة وأحداث النظام',
                'search_logs_placeholder': 'البحث في السجلات...',
                'filter_level': 'تصفية حسب المستوى',
                'filter_action': 'تصفية حسب الإجراء',
                'timestamp': 'الطابع الزمني',
                'level': 'المستوى',
                'details': 'التفاصيل',
                'user_agent': 'وكيل المستخدم',
                'info': 'معلومات',
                'warning': 'تحذير',
                'error': 'خطأ',
                'critical': 'حرج',

                // Common
                'export': 'تصدير CSV',
                'confirm_delete': 'تأكيد الحذف',
                'course': 'دورة',
            }
        };
        this.applyLanguage(this.currentLang);
    }

    setLanguage(lang) {
        this.currentLang = lang;
        localStorage.setItem('unimaster_lang', lang);
        this.applyLanguage(lang);
        // Dispatch event for other components
        window.dispatchEvent(new CustomEvent('languageChanged', { detail: { language: lang } }));
        this.translatePage();
    }

    applyLanguage(lang) {
        // Set HTML dir for RTL
        document.documentElement.lang = lang;
        if (lang === 'ar') {
            document.documentElement.dir = 'rtl';
            document.body.classList.add('rtl');
        } else {
            document.documentElement.dir = 'ltr';
            document.body.classList.remove('rtl');
        }

        // Update font for Arabic
        if (lang === 'ar') {
            document.body.style.fontFamily = "'Tajawal', 'Inter', sans-serif";
            // Dynamically load Arabic font if needed, or assume it's there
            if (!document.getElementById('arabic-font')) {
                const link = document.createElement('link');
                link.id = 'arabic-font';
                link.href = 'https://fonts.googleapis.com/css2?family=Tajawal:wght@300;400;500;700&display=swap';
                link.rel = 'stylesheet';
                document.head.appendChild(link);
            }
        } else {
            document.body.style.fontFamily = "'Inter', sans-serif";
        }
    }

    t(key) {
        return this.translations[this.currentLang][key] || key;
    }

    // Translate all elements with data-i18n attribute
    translatePage() {
        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.getAttribute('data-i18n');
            const translation = this.translations[this.currentLang][key];
            if (translation) {
                if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
                    if (el.getAttribute('type') === 'submit' || el.getAttribute('type') === 'button') {
                        el.value = translation;
                    } else if (el.getAttribute('placeholder') && !el.hasAttribute('data-i18n-placeholder')) {
                        el.setAttribute('placeholder', translation);
                    }
                } else {
                    el.textContent = translation;
                }
            }
        });

        // Handle placeholders properly
        document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
            const key = el.getAttribute('data-i18n-placeholder');
            const translation = this.translations[this.currentLang][key];
            if (translation) {
                el.setAttribute('placeholder', translation);
            }
        });

        // Update specific elements that might require html updates or attributes
        this.updateDynamicContent();
    }

    updateDynamicContent() {
        // Example: Update select options if they need translation
    }
}
