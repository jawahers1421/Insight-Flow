export type LessonStep = {
  type: "text" | "code" | "quiz";
  titleEn?: string;
  titleAr?: string;
  contentEn?: string;
  contentAr?: string;
  code?: string;
  codeOutputEn?: string;
  codeOutputAr?: string;
  question?: { en: string; ar: string };
  options?: string[];
  correctAnswer?: string;
  explanationEn?: string;
  explanationAr?: string;
};

export type Lesson = {
  id: string;
  moduleId: string;
  pathId: "analyst" | "engineer";
  order: number;
  titleEn: string;
  titleAr: string;
  xpReward: number;
  steps: LessonStep[];
};

export const lessons: Lesson[] = [
  // ── Analyst › Module 1: Python Fundamentals ────────────────────────
  {
    id: "a1-l1", moduleId: "a1", pathId: "analyst", order: 1,
    titleEn: "Variables & Data Types", titleAr: "المتغيرات وأنواع البيانات",
    xpReward: 20,
    steps: [
      {
        type: "text",
        titleEn: "What is a Variable?",
        titleAr: "ما هو المتغير؟",
        contentEn: "A variable is like a box that stores a value. You can name it anything and put data inside it. Python figures out the type automatically.",
        contentAr: "المتغير مثل صندوق يخزن قيمة. يمكنك تسميته بأي اسم ووضع البيانات بداخله. Python يحدد النوع تلقائياً.",
      },
      {
        type: "code",
        titleEn: "Try it yourself",
        titleAr: "جربها بنفسك",
        code: `name = "Alice"      # str (text)\nage = 25            # int (whole number)\nsalary = 4500.50    # float (decimal)\nis_employed = True  # bool (yes/no)\n\nprint(name, age, salary, is_employed)\nprint(type(name))`,
        codeOutputEn: "Alice 25 4500.5 True\n<class 'str'>",
        codeOutputAr: "Alice 25 4500.5 True\n<class 'str'>",
      },
      {
        type: "quiz",
        question: { en: "Which type would you use for a temperature like 36.6?", ar: "أي نوع تستخدم لدرجة حرارة مثل 36.6؟" },
        options: ["int", "str", "float", "bool"],
        correctAnswer: "float",
        explanationEn: "Temperatures have decimal points, so float is the right choice.",
        explanationAr: "درجات الحرارة تحتوي على كسور عشرية، لذا float هو الاختيار الصحيح.",
      },
    ],
  },
  {
    id: "a1-l2", moduleId: "a1", pathId: "analyst", order: 2,
    titleEn: "Lists & Loops", titleAr: "القوائم والحلقات",
    xpReward: 20,
    steps: [
      {
        type: "text",
        titleEn: "Lists: Ordered Collections",
        titleAr: "القوائم: مجموعات مرتبة",
        contentEn: "A list stores multiple values in order. You can add, remove, and loop over items. Lists are one of the most used data structures in data analysis.",
        contentAr: "القائمة تخزن قيماً متعددة بترتيب. يمكنك إضافة وحذف وتكرار العناصر. القوائم من أكثر هياكل البيانات استخداماً في تحليل البيانات.",
      },
      {
        type: "code",
        titleEn: "Working with lists",
        titleAr: "التعامل مع القوائم",
        code: `scores = [88, 92, 78, 95, 70]\n\n# Loop and print\nfor score in scores:\n    print(score)\n\nprint("Total:", sum(scores))\nprint("Average:", sum(scores) / len(scores))`,
        codeOutputEn: "88\n92\n78\n95\n70\nTotal: 423\nAverage: 84.6",
        codeOutputAr: "88\n92\n78\n95\n70\nTotal: 423\nAverage: 84.6",
      },
      {
        type: "quiz",
        question: { en: "What does len([10, 20, 30]) return?", ar: "ماذا تُرجع len([10, 20, 30])؟" },
        options: ["2", "3", "30", "60"],
        correctAnswer: "3",
        explanationEn: "len() counts the number of elements. There are 3 elements in [10, 20, 30].",
        explanationAr: "len() تحسب عدد العناصر. يوجد 3 عناصر في [10, 20, 30].",
      },
    ],
  },
  {
    id: "a1-l3", moduleId: "a1", pathId: "analyst", order: 3,
    titleEn: "Functions", titleAr: "الدوال",
    xpReward: 20,
    steps: [
      {
        type: "text",
        titleEn: "Reusable Blocks of Code",
        titleAr: "كتل كود قابلة لإعادة الاستخدام",
        contentEn: "A function is a named block of code you can call whenever you need it. Functions help you avoid repeating code and make programs easier to read.",
        contentAr: "الدالة هي كتلة كود مسماة يمكنك استدعاؤها عند الحاجة. تساعدك الدوال على تجنب تكرار الكود وتجعل البرامج أسهل للقراءة.",
      },
      {
        type: "code",
        titleEn: "Define and call a function",
        titleAr: "تعريف الدوال واستدعاؤها",
        code: `def calculate_average(numbers):\n    return sum(numbers) / len(numbers)\n\ndef classify_score(score):\n    if score >= 90:\n        return "Excellent"\n    elif score >= 70:\n        return "Good"\n    else:\n        return "Needs Work"\n\nscores = [88, 92, 78, 95, 70]\navg = calculate_average(scores)\nprint("Average:", avg)\nprint("Grade:", classify_score(avg))`,
        codeOutputEn: "Average: 84.6\nGrade: Good",
        codeOutputAr: "Average: 84.6\nGrade: Good",
      },
      {
        type: "quiz",
        question: { en: "What keyword is used to define a function in Python?", ar: "ما الكلمة المفتاحية المستخدمة لتعريف دالة في Python؟" },
        options: ["func", "define", "def", "function"],
        correctAnswer: "def",
        explanationEn: "'def' is short for 'define' — it tells Python you're creating a function.",
        explanationAr: "'def' اختصار لـ 'define' — تخبر Python أنك تنشئ دالة.",
      },
    ],
  },

  // ── Analyst › Module 3: Pandas ─────────────────────────────────────
  {
    id: "a3-l1", moduleId: "a3", pathId: "analyst", order: 1,
    titleEn: "Introduction to Pandas", titleAr: "مقدمة في Pandas",
    xpReward: 25,
    steps: [
      {
        type: "text",
        titleEn: "What is Pandas?",
        titleAr: "ما هو Pandas؟",
        contentEn: "Pandas is Python's most popular library for data analysis. It gives you a powerful table-like structure called a DataFrame — think of it as a spreadsheet you can program.",
        contentAr: "Pandas هي مكتبة Python الأكثر شيوعاً لتحليل البيانات. تمنحك هيكلاً يشبه الجدول يسمى DataFrame — فكر فيه كجدول بيانات يمكنك برمجته.",
      },
      {
        type: "code",
        titleEn: "Create your first DataFrame",
        titleAr: "أنشئ أول DataFrame لك",
        code: `import pandas as pd\n\ndata = {\n    "Name": ["Ali", "Sara", "Omar"],\n    "Age":  [28,    24,    31],\n    "City": ["Riyadh", "Jeddah", "Dubai"]\n}\n\ndf = pd.DataFrame(data)\nprint(df)\nprint()\nprint("Shape:", df.shape)\nprint("Columns:", list(df.columns))`,
        codeOutputEn: "     Name  Age     City\n0     Ali   28   Riyadh\n1    Sara   24   Jeddah\n2    Omar   31    Dubai\n\nShape: (3, 3)\nColumns: ['Name', 'Age', 'City']",
        codeOutputAr: "     Name  Age     City\n0     Ali   28   Riyadh\n1    Sara   24   Jeddah\n2    Omar   31    Dubai\n\nShape: (3, 3)\nColumns: ['Name', 'Age', 'City']",
      },
      {
        type: "quiz",
        question: { en: "df.shape returns (100, 5). How many columns does the DataFrame have?", ar: "أعادت df.shape القيمة (100, 5). كم عدد أعمدة DataFrame؟" },
        options: ["100", "5", "500", "95"],
        correctAnswer: "5",
        explanationEn: "shape returns (rows, columns). The second number is the column count.",
        explanationAr: "تُرجع shape القيمة بصيغة (الصفوف، الأعمدة). الرقم الثاني هو عدد الأعمدة.",
      },
    ],
  },
  {
    id: "a3-l2", moduleId: "a3", pathId: "analyst", order: 2,
    titleEn: "Filtering & Selecting Data", titleAr: "تصفية البيانات واختيارها",
    xpReward: 25,
    steps: [
      {
        type: "text",
        titleEn: "Slicing Your Data",
        titleAr: "تقطيع بياناتك",
        contentEn: "One of the most powerful pandas features is filtering rows based on conditions — like finding all customers over 30, or all sales above $1000.",
        contentAr: "من أقوى ميزات pandas هي تصفية الصفوف بناءً على شروط — مثل إيجاد جميع العملاء فوق 30 عاماً، أو جميع المبيعات التي تتجاوز 1000 دولار.",
      },
      {
        type: "code",
        titleEn: "Filter rows with conditions",
        titleAr: "تصفية الصفوف بالشروط",
        code: `import pandas as pd\n\ndf = pd.DataFrame({\n    "Name":  ["Ali", "Sara", "Omar", "Lina"],\n    "Age":   [28, 24, 31, 22],\n    "Score": [85, 92, 78, 96]\n})\n\n# Filter: age > 25\nseniors = df[df["Age"] > 25]\nprint("Age > 25:")\nprint(seniors)\n\n# Filter: score >= 90\nprint()\nhigh = df[df["Score"] >= 90]\nprint("Score >= 90:")\nprint(high[["Name", "Score"]])`,
        codeOutputEn: "Age > 25:\n   Name  Age  Score\n0   Ali   28     85\n2  Omar   31     78\n\nScore >= 90:\n   Name  Score\n1  Sara     92\n3  Lina     96",
        codeOutputAr: "Age > 25:\n   Name  Age  Score\n0   Ali   28     85\n2  Omar   31     78\n\nScore >= 90:\n   Name  Score\n1  Sara     92\n3  Lina     96",
      },
      {
        type: "quiz",
        question: { en: "How do you select only the 'Name' column from a DataFrame df?", ar: "كيف تختار عمود 'Name' فقط من DataFrame df؟" },
        options: ["df.Name()", "df['Name']", "df.column('Name')", "df.select('Name')"],
        correctAnswer: "df['Name']",
        explanationEn: "Square bracket notation df['column'] is the standard way to select a single column.",
        explanationAr: "الأقواس المربعة df['column'] هي الطريقة القياسية لاختيار عمود واحد.",
      },
    ],
  },

  // ── Engineer › Module 1: SQL Fundamentals ──────────────────────────
  {
    id: "e1-l1", moduleId: "e1", pathId: "engineer", order: 1,
    titleEn: "What is SQL?", titleAr: "ما هو SQL؟",
    xpReward: 20,
    steps: [
      {
        type: "text",
        titleEn: "The Language of Databases",
        titleAr: "لغة قواعد البيانات",
        contentEn: "SQL (Structured Query Language) is the language you use to talk to relational databases. Every major company stores data in databases, and SQL is how you get that data out, filter it, and analyze it.",
        contentAr: "SQL هي اللغة التي تستخدمها للتحدث مع قواعد البيانات العلائقية. كل شركة كبرى تخزن بياناتها في قواعد بيانات، وSQL هي الطريقة للوصول إليها وتصفيتها وتحليلها.",
      },
      {
        type: "code",
        titleEn: "Basic SELECT query",
        titleAr: "استعلام SELECT الأساسي",
        code: `-- Get all columns from the 'employees' table\nSELECT * FROM employees;\n\n-- Get only name and salary\nSELECT name, salary FROM employees;\n\n-- Filter: salary above 5000\nSELECT name, salary\nFROM employees\nWHERE salary > 5000;\n\n-- Order by salary (highest first)\nSELECT name, salary\nFROM employees\nORDER BY salary DESC;`,
        codeOutputEn: "-- These are SQL statements.\n-- Run them against a real database to see results.",
        codeOutputAr: "-- هذه جمل SQL.\n-- شغّلها على قاعدة بيانات حقيقية لرؤية النتائج.",
      },
      {
        type: "quiz",
        question: { en: "Which SQL keyword is used to retrieve data from a table?", ar: "ما الكلمة المفتاحية SQL المستخدمة لاسترجاع البيانات من جدول؟" },
        options: ["GET", "FETCH", "SELECT", "READ"],
        correctAnswer: "SELECT",
        explanationEn: "SELECT is the fundamental SQL command for reading data from a table.",
        explanationAr: "SELECT هو الأمر الأساسي في SQL لقراءة البيانات من جدول.",
      },
    ],
  },
  {
    id: "e1-l2", moduleId: "e1", pathId: "engineer", order: 2,
    titleEn: "Filtering with WHERE", titleAr: "التصفية باستخدام WHERE",
    xpReward: 20,
    steps: [
      {
        type: "text",
        titleEn: "Narrowing Your Results",
        titleAr: "تضييق نطاق النتائج",
        contentEn: "WHERE lets you filter rows based on conditions. You can combine conditions using AND, OR, and NOT. This is how you answer questions like 'show me all orders from 2024 with a value over $500'.",
        contentAr: "WHERE يتيح لك تصفية الصفوف بناءً على شروط. يمكنك دمج الشروط باستخدام AND وOR وNOT. هكذا تجيب على أسئلة مثل 'أرني جميع طلبات 2024 بقيمة تتجاوز 500 دولار'.",
      },
      {
        type: "code",
        titleEn: "WHERE clause examples",
        titleAr: "أمثلة على جملة WHERE",
        code: `-- Single condition\nSELECT * FROM orders\nWHERE amount > 500;\n\n-- Multiple conditions (AND)\nSELECT * FROM orders\nWHERE amount > 500 AND year = 2024;\n\n-- OR condition\nSELECT * FROM customers\nWHERE city = 'Riyadh' OR city = 'Jeddah';\n\n-- Range with BETWEEN\nSELECT * FROM products\nWHERE price BETWEEN 100 AND 500;`,
        codeOutputEn: "-- These SQL queries filter results based on conditions.",
        codeOutputAr: "-- هذه الاستعلامات تُصفّي النتائج بناءً على شروط.",
      },
      {
        type: "quiz",
        question: { en: "Which SQL keyword combines two conditions where BOTH must be true?", ar: "ما الكلمة المفتاحية SQL التي تجمع شرطين يجب أن يكونا صحيحين معاً؟" },
        options: ["OR", "NOT", "AND", "BOTH"],
        correctAnswer: "AND",
        explanationEn: "AND requires all conditions to be true. OR requires at least one to be true.",
        explanationAr: "AND يتطلب أن تكون جميع الشروط صحيحة. OR يتطلب أن يكون شرط واحد على الأقل صحيحاً.",
      },
    ],
  },
];

export function getLessonsForModule(moduleId: string): Lesson[] {
  return lessons.filter((l) => l.moduleId === moduleId).sort((a, b) => a.order - b.order);
}
