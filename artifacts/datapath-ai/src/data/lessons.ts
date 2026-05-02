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
  videoId?: string;
  videoTitleEn?: string;
  videoTitleAr?: string;
  steps: LessonStep[];
};

export const lessons: Lesson[] = [

  // ════════════════════════════════════════════════════════════
  // ANALYST › a1: Python Fundamentals
  // ════════════════════════════════════════════════════════════
  {
    id: "a1-l1", moduleId: "a1", pathId: "analyst", order: 1,
    titleEn: "Variables & Data Types", titleAr: "المتغيرات وأنواع البيانات", xpReward: 20,
    videoId: "kqtD5dpn9C8", videoTitleEn: "Python for Beginners – Mosh", videoTitleAr: "Python للمبتدئين – Mosh",
    steps: [
      {
        type: "text", titleEn: "What is a Variable?", titleAr: "ما هو المتغير؟",
        contentEn: "A variable is a named container that stores a value. Python automatically detects the type — you don't need to declare it. The four basic types are: str (text), int (whole number), float (decimal), bool (True/False).",
        contentAr: "المتغير هو حاوية مسماة تخزن قيمة. Python يحدد النوع تلقائياً — لا تحتاج للإعلان عنه. الأنواع الأربعة الأساسية: str (نص)، int (رقم صحيح)، float (رقم عشري)، bool (صح/خطأ).",
      },
      {
        type: "code", titleEn: "Try it yourself", titleAr: "جربها بنفسك",
        code: `name = "Alice"      # str\nage = 25            # int\nsalary = 4500.50    # float\nis_employed = True  # bool\n\nprint(name, age, salary, is_employed)\nprint(type(name))`,
        codeOutputEn: "Alice 25 4500.5 True\n<class 'str'>", codeOutputAr: "Alice 25 4500.5 True\n<class 'str'>",
      },
      {
        type: "quiz",
        question: { en: "Which type would you use for a temperature like 36.6?", ar: "أي نوع تستخدم لدرجة حرارة مثل 36.6؟" },
        options: ["int", "str", "float", "bool"], correctAnswer: "float",
        explanationEn: "Temperatures have decimal points, so float is the right choice.", explanationAr: "درجات الحرارة تحتوي على كسور عشرية، لذا float هو الاختيار الصحيح.",
      },
    ],
  },
  {
    id: "a1-l2", moduleId: "a1", pathId: "analyst", order: 2,
    titleEn: "Lists & Loops", titleAr: "القوائم والحلقات", xpReward: 20,
    videoId: "W8KRzm-HUcc", videoTitleEn: "Python Lists – Corey Schafer", videoTitleAr: "قوائم Python – Corey Schafer",
    steps: [
      {
        type: "text", titleEn: "Lists: Ordered Collections", titleAr: "القوائم: مجموعات مرتبة",
        contentEn: "A list stores multiple values in order. You can add, remove, and loop over items. Lists are one of the most used data structures in data analysis.",
        contentAr: "القائمة تخزن قيماً متعددة بترتيب. يمكنك إضافة وحذف وتكرار العناصر. القوائم من أكثر هياكل البيانات استخداماً في تحليل البيانات.",
      },
      {
        type: "code", titleEn: "Working with lists", titleAr: "التعامل مع القوائم",
        code: `scores = [88, 92, 78, 95, 70]\n\nfor score in scores:\n    print(score)\n\nprint("Total:", sum(scores))\nprint("Average:", sum(scores) / len(scores))`,
        codeOutputEn: "88\n92\n78\n95\n70\nTotal: 423\nAverage: 84.6", codeOutputAr: "88\n92\n78\n95\n70\nTotal: 423\nAverage: 84.6",
      },
      {
        type: "quiz",
        question: { en: "What does len([10, 20, 30]) return?", ar: "ماذا تُرجع len([10, 20, 30])؟" },
        options: ["2", "3", "30", "60"], correctAnswer: "3",
        explanationEn: "len() counts the number of elements. There are 3 elements in [10, 20, 30].", explanationAr: "len() تحسب عدد العناصر. يوجد 3 عناصر في [10, 20, 30].",
      },
    ],
  },
  {
    id: "a1-l3", moduleId: "a1", pathId: "analyst", order: 3,
    titleEn: "Functions", titleAr: "الدوال", xpReward: 20,
    videoId: "9Os0o3wzS_I", videoTitleEn: "Python Functions – Corey Schafer", videoTitleAr: "دوال Python – Corey Schafer",
    steps: [
      {
        type: "text", titleEn: "Reusable Blocks of Code", titleAr: "كتل كود قابلة لإعادة الاستخدام",
        contentEn: "A function is a named block of code you can call whenever you need it. Functions help you avoid repeating code and make programs easier to read.",
        contentAr: "الدالة هي كتلة كود مسماة يمكنك استدعاؤها عند الحاجة. تساعدك الدوال على تجنب تكرار الكود وتجعل البرامج أسهل للقراءة.",
      },
      {
        type: "code", titleEn: "Define and call a function", titleAr: "تعريف الدوال واستدعاؤها",
        code: `def calculate_average(numbers):\n    return sum(numbers) / len(numbers)\n\ndef classify_score(score):\n    if score >= 90:\n        return "Excellent"\n    elif score >= 70:\n        return "Good"\n    else:\n        return "Needs Work"\n\nscores = [88, 92, 78, 95, 70]\navg = calculate_average(scores)\nprint("Average:", avg)\nprint("Grade:", classify_score(avg))`,
        codeOutputEn: "Average: 84.6\nGrade: Good", codeOutputAr: "Average: 84.6\nGrade: Good",
      },
      {
        type: "quiz",
        question: { en: "What keyword is used to define a function in Python?", ar: "ما الكلمة المفتاحية المستخدمة لتعريف دالة في Python؟" },
        options: ["func", "define", "def", "function"], correctAnswer: "def",
        explanationEn: "'def' is short for 'define' — it tells Python you're creating a function.", explanationAr: "'def' اختصار لـ 'define' — تخبر Python أنك تنشئ دالة.",
      },
    ],
  },

  // ════════════════════════════════════════════════════════════
  // ANALYST › a2: Data Structures
  // ════════════════════════════════════════════════════════════
  {
    id: "a2-l1", moduleId: "a2", pathId: "analyst", order: 1,
    titleEn: "Dictionaries", titleAr: "القواميس", xpReward: 20,
    videoId: "daefaLgNkw0", videoTitleEn: "Python Dictionaries – Corey Schafer", videoTitleAr: "قواميس Python – Corey Schafer",
    steps: [
      {
        type: "text", titleEn: "Key-Value Storage", titleAr: "التخزين بالمفاتيح والقيم",
        contentEn: "A dictionary stores data as key-value pairs. Think of it like a real dictionary: you look up a word (key) and get its definition (value). Dictionaries are perfect for structured records like a customer profile.",
        contentAr: "القاموس يخزن البيانات كأزواج مفاتيح وقيم. فكر فيه كقاموس حقيقي: تبحث عن كلمة (المفتاح) وتحصل على تعريفها (القيمة). القواميس مثالية للسجلات المنظمة مثل ملف العميل.",
      },
      {
        type: "code", titleEn: "Dictionary basics", titleAr: "أساسيات القاموس",
        code: `customer = {\n    "name": "Sara",\n    "age": 28,\n    "city": "Riyadh",\n    "vip": True\n}\n\nprint(customer["name"])\nprint(customer["age"])\n\n# Add a new key\ncustomer["email"] = "sara@example.com"\nprint(customer)\n\n# Loop over keys\nfor key, value in customer.items():\n    print(f"{key}: {value}")`,
        codeOutputEn: "Sara\n28\n{'name': 'Sara', 'age': 28, 'city': 'Riyadh', 'vip': True, 'email': 'sara@example.com'}\nname: Sara\nage: 28\ncity: Riyadh\nvip: True\nemail: sara@example.com",
        codeOutputAr: "Sara\n28\n{'name': 'Sara', 'age': 28, 'city': 'Riyadh', 'vip': True, 'email': 'sara@example.com'}\nname: Sara\nage: 28\ncity: Riyadh\nvip: True\nemail: sara@example.com",
      },
      {
        type: "quiz",
        question: { en: "How do you access the value for key 'city' in dict d?", ar: "كيف تصل إلى قيمة المفتاح 'city' في القاموس d؟" },
        options: ["d.city", "d[city]", "d['city']", "d.get(city)"], correctAnswer: "d['city']",
        explanationEn: "Square bracket notation with a quoted key string is the standard way to access dictionary values.", explanationAr: "الأقواس المربعة مع المفتاح المُقتبَس هي الطريقة القياسية للوصول لقيم القاموس.",
      },
    ],
  },
  {
    id: "a2-l2", moduleId: "a2", pathId: "analyst", order: 2,
    titleEn: "Sets & Tuples", titleAr: "المجموعات والصفوف", xpReward: 20,
    videoId: "sBvaPopWOmQ", videoTitleEn: "Python Sets – Corey Schafer", videoTitleAr: "المجموعات في Python – Corey Schafer",
    steps: [
      {
        type: "text", titleEn: "Two More Data Structures", titleAr: "هيكلان آخران للبيانات",
        contentEn: "A tuple is like a list but immutable (can't be changed). A set stores unique values only — duplicates are automatically removed. Sets are great for finding unique items or checking membership quickly.",
        contentAr: "الصف مثل القائمة لكنه غير قابل للتعديل. المجموعة تخزن قيماً فريدة فقط — المكررات تُحذف تلقائياً. المجموعات رائعة لإيجاد العناصر الفريدة أو التحقق من العضوية بسرعة.",
      },
      {
        type: "code", titleEn: "Sets and Tuples in action", titleAr: "المجموعات والصفوف في العمل",
        code: `# Tuple — fixed coordinates\npoint = (10, 20)\nprint("Point:", point)\n\n# Set — unique visitors\nvisitors = {"Ali", "Sara", "Omar", "Ali", "Sara"}\nprint("Unique visitors:", visitors)\nprint("Count:", len(visitors))\n\n# Set operations\nweekdays = {"Mon", "Tue", "Wed", "Thu", "Fri"}\nworkdays = {"Mon", "Tue", "Wed", "Thu"}\nprint("Weekend:", weekdays - workdays)`,
        codeOutputEn: "Point: (10, 20)\nUnique visitors: {'Omar', 'Ali', 'Sara'}\nCount: 3\nWeekend: {'Fri'}",
        codeOutputAr: "Point: (10, 20)\nUnique visitors: {'Omar', 'Ali', 'Sara'}\nCount: 3\nWeekend: {'Fri'}",
      },
      {
        type: "quiz",
        question: { en: "What happens when you add a duplicate value to a set?", ar: "ماذا يحدث عند إضافة قيمة مكررة لمجموعة؟" },
        options: ["It raises an error", "It gets added twice", "It is ignored silently", "It overwrites the first"], correctAnswer: "It is ignored silently",
        explanationEn: "Sets only store unique values. Adding a duplicate has no effect — the set size stays the same.", explanationAr: "المجموعات تخزن قيماً فريدة فقط. إضافة مكرر لا يؤثر — حجم المجموعة يبقى كما هو.",
      },
    ],
  },
  {
    id: "a2-l3", moduleId: "a2", pathId: "analyst", order: 3,
    titleEn: "List Comprehensions", titleAr: "تعبيرات القوائم", xpReward: 25,
    videoId: "3dt4OGnU5sM", videoTitleEn: "List Comprehensions – Corey Schafer", videoTitleAr: "تعبيرات القوائم – Corey Schafer",
    steps: [
      {
        type: "text", titleEn: "Pythonic One-Liners", titleAr: "أسلوب Python في سطر واحد",
        contentEn: "List comprehensions let you build lists in a single, readable line. Instead of writing a for-loop, you write the expression and the condition together. Data scientists use them constantly to transform and filter data.",
        contentAr: "تعبيرات القوائم تتيح لك بناء قوائم في سطر واحد وسهل القراءة. بدلاً من كتابة حلقة for، تكتب التعبير والشرط معاً. علماء البيانات يستخدمونها باستمرار لتحويل البيانات وتصفيتها.",
      },
      {
        type: "code", titleEn: "List comprehension examples", titleAr: "أمثلة على تعبيرات القوائم",
        code: `# Regular loop\nsquares_loop = []\nfor x in range(1, 6):\n    squares_loop.append(x ** 2)\nprint("Loop:", squares_loop)\n\n# List comprehension (same result, cleaner)\nsquares = [x ** 2 for x in range(1, 6)]\nprint("Comprehension:", squares)\n\n# With condition: only even squares\neven_sq = [x ** 2 for x in range(1, 11) if x % 2 == 0]\nprint("Even squares:", even_sq)\n\n# Transform strings\nnames = ["alice", "bob", "carol"]\ncapitalized = [n.upper() for n in names]\nprint("Capitalized:", capitalized)`,
        codeOutputEn: "Loop: [1, 4, 9, 16, 25]\nComprehension: [1, 4, 9, 16, 25]\nEven squares: [4, 16, 36, 64, 100]\nCapitalized: ['ALICE', 'BOB', 'CAROL']",
        codeOutputAr: "Loop: [1, 4, 9, 16, 25]\nComprehension: [1, 4, 9, 16, 25]\nEven squares: [4, 16, 36, 64, 100]\nCapitalized: ['ALICE', 'BOB', 'CAROL']",
      },
      {
        type: "quiz",
        question: { en: "What does [x*2 for x in [1,2,3]] produce?", ar: "ماذا ينتج [x*2 for x in [1,2,3]]؟" },
        options: ["[1, 2, 3]", "[2, 4, 6]", "[1, 4, 9]", "[[2],[4],[6]]"], correctAnswer: "[2, 4, 6]",
        explanationEn: "Each element x is multiplied by 2: 1×2=2, 2×2=4, 3×2=6.", explanationAr: "كل عنصر x يُضرب في 2: 1×2=2، 2×2=4، 3×2=6.",
      },
    ],
  },

  // ════════════════════════════════════════════════════════════
  // ANALYST › a3: Pandas & DataFrames
  // ════════════════════════════════════════════════════════════
  {
    id: "a3-l1", moduleId: "a3", pathId: "analyst", order: 1,
    titleEn: "Introduction to Pandas", titleAr: "مقدمة في Pandas", xpReward: 25,
    videoId: "vmEHCJofslg", videoTitleEn: "Pandas Tutorial Part 1 – Corey Schafer", videoTitleAr: "شرح Pandas الجزء 1 – Corey Schafer",
    steps: [
      {
        type: "text", titleEn: "What is Pandas?", titleAr: "ما هو Pandas؟",
        contentEn: "Pandas is Python's most popular library for data analysis. It gives you a powerful table-like structure called a DataFrame — think of it as a spreadsheet you can program.",
        contentAr: "Pandas هي مكتبة Python الأكثر شيوعاً لتحليل البيانات. تمنحك هيكلاً يشبه الجدول يسمى DataFrame — فكر فيه كجدول بيانات يمكنك برمجته.",
      },
      {
        type: "code", titleEn: "Create your first DataFrame", titleAr: "أنشئ أول DataFrame لك",
        code: `import pandas as pd\n\ndata = {\n    "Name": ["Ali", "Sara", "Omar"],\n    "Age":  [28, 24, 31],\n    "City": ["Riyadh", "Jeddah", "Dubai"]\n}\n\ndf = pd.DataFrame(data)\nprint(df)\nprint()\nprint("Shape:", df.shape)\nprint("Columns:", list(df.columns))`,
        codeOutputEn: "   Name  Age    City\n0   Ali   28  Riyadh\n1  Sara   24  Jeddah\n2  Omar   31   Dubai\n\nShape: (3, 3)\nColumns: ['Name', 'Age', 'City']",
        codeOutputAr: "   Name  Age    City\n0   Ali   28  Riyadh\n1  Sara   24  Jeddah\n2  Omar   31   Dubai\n\nShape: (3, 3)\nColumns: ['Name', 'Age', 'City']",
      },
      {
        type: "quiz",
        question: { en: "df.shape returns (100, 5). How many columns does the DataFrame have?", ar: "أعادت df.shape القيمة (100, 5). كم عدد أعمدة DataFrame؟" },
        options: ["100", "5", "500", "95"], correctAnswer: "5",
        explanationEn: "shape returns (rows, columns). The second number is the column count.", explanationAr: "shape تُرجع (الصفوف، الأعمدة). الرقم الثاني هو عدد الأعمدة.",
      },
    ],
  },
  {
    id: "a3-l2", moduleId: "a3", pathId: "analyst", order: 2,
    titleEn: "Filtering & Selecting Data", titleAr: "تصفية البيانات واختيارها", xpReward: 25,
    videoId: "zmdjNSmRXF4", videoTitleEn: "Pandas Filtering – Corey Schafer", videoTitleAr: "التصفية في Pandas – Corey Schafer",
    steps: [
      {
        type: "text", titleEn: "Slicing Your Data", titleAr: "تقطيع بياناتك",
        contentEn: "One of the most powerful pandas features is filtering rows based on conditions — like finding all customers over 30, or all sales above $1000.",
        contentAr: "من أقوى ميزات pandas هي تصفية الصفوف بناءً على شروط — مثل إيجاد جميع العملاء فوق 30 عاماً، أو جميع المبيعات التي تتجاوز 1000 دولار.",
      },
      {
        type: "code", titleEn: "Filter rows with conditions", titleAr: "تصفية الصفوف بالشروط",
        code: `import pandas as pd\n\ndf = pd.DataFrame({\n    "Name":  ["Ali", "Sara", "Omar", "Lina"],\n    "Age":   [28, 24, 31, 22],\n    "Score": [85, 92, 78, 96]\n})\n\nseniors = df[df["Age"] > 25]\nprint("Age > 25:")\nprint(seniors)\n\nhigh = df[df["Score"] >= 90]\nprint()\nprint("Score >= 90:")\nprint(high[["Name", "Score"]])`,
        codeOutputEn: "Age > 25:\n   Name  Age  Score\n0   Ali   28     85\n2  Omar   31     78\n\nScore >= 90:\n   Name  Score\n1  Sara     92\n3  Lina     96",
        codeOutputAr: "Age > 25:\n   Name  Age  Score\n0   Ali   28     85\n2  Omar   31     78\n\nScore >= 90:\n   Name  Score\n1  Sara     92\n3  Lina     96",
      },
      {
        type: "quiz",
        question: { en: "How do you select only the 'Name' column from a DataFrame df?", ar: "كيف تختار عمود 'Name' فقط من DataFrame df؟" },
        options: ["df.Name()", "df['Name']", "df.column('Name')", "df.select('Name')"], correctAnswer: "df['Name']",
        explanationEn: "Square bracket notation df['column'] is the standard way to select a single column.", explanationAr: "الأقواس المربعة df['column'] هي الطريقة القياسية لاختيار عمود واحد.",
      },
    ],
  },
  {
    id: "a3-l3", moduleId: "a3", pathId: "analyst", order: 3,
    titleEn: "GroupBy & Aggregation", titleAr: "التجميع والإجماع", xpReward: 30,
    videoId: "txMdrV1Ut64", videoTitleEn: "Pandas GroupBy – Keith Galli", videoTitleAr: "GroupBy في Pandas – Keith Galli",
    steps: [
      {
        type: "text", titleEn: "Summarize Your Data", titleAr: "لخّص بياناتك",
        contentEn: "groupby() lets you split data into groups and compute statistics for each group — like 'average sales per region' or 'total orders per customer'. It's one of the most powerful data analysis operations.",
        contentAr: "groupby() يتيح لك تقسيم البيانات إلى مجموعات وحساب الإحصائيات لكل مجموعة — مثل 'متوسط المبيعات لكل منطقة' أو 'إجمالي الطلبات لكل عميل'. إنه أحد أقوى عمليات تحليل البيانات.",
      },
      {
        type: "code", titleEn: "GroupBy example", titleAr: "مثال على GroupBy",
        code: `import pandas as pd\n\nsales = pd.DataFrame({\n    "Region":  ["North","North","South","South","North"],\n    "Product": ["A","B","A","B","A"],\n    "Sales":   [120, 85, 200, 150, 95]\n})\n\n# Average sales per region\navg = sales.groupby("Region")["Sales"].mean()\nprint("Avg Sales by Region:")\nprint(avg)\n\n# Total sales per region + count\nprint()\nsummary = sales.groupby("Region")["Sales"].agg(["sum","count","mean"])\nprint(summary)`,
        codeOutputEn: "Avg Sales by Region:\nRegion\nNorth    100.0\nSouth    175.0\nName: Sales, dtype: float64\n\n         sum  count   mean\nRegion\nNorth    300      3  100.0\nSouth    350      2  175.0",
        codeOutputAr: "Avg Sales by Region:\nRegion\nNorth    100.0\nSouth    175.0\nName: Sales, dtype: float64\n\n         sum  count   mean\nRegion\nNorth    300      3  100.0\nSouth    350      2  175.0",
      },
      {
        type: "quiz",
        question: { en: "Which pandas method is used to group rows by a column value?", ar: "أي دالة pandas تُستخدم لتجميع الصفوف حسب قيمة عمود؟" },
        options: ["df.group()", "df.groupby()", "df.cluster()", "df.aggregate()"], correctAnswer: "df.groupby()",
        explanationEn: "groupby() is the standard pandas method for splitting data into groups before aggregating.", explanationAr: "groupby() هي الدالة القياسية في pandas لتقسيم البيانات إلى مجموعات قبل التجميع.",
      },
    ],
  },

  // ════════════════════════════════════════════════════════════
  // ANALYST › a4: Data Visualization
  // ════════════════════════════════════════════════════════════
  {
    id: "a4-l1", moduleId: "a4", pathId: "analyst", order: 1,
    titleEn: "Why Visualize Data?", titleAr: "لماذا نُصوّر البيانات؟", xpReward: 20,
    videoId: "a9UrKTVEeZA", videoTitleEn: "Matplotlib Tutorial – Corey Schafer", videoTitleAr: "شرح Matplotlib – Corey Schafer",
    steps: [
      {
        type: "text", titleEn: "A Picture is Worth 1000 Rows", titleAr: "صورة تساوي 1000 صف",
        contentEn: "Data visualization turns numbers into insights. A chart can instantly reveal patterns, trends, and outliers that would take hours to spot in a spreadsheet. The most common chart types are: bar, line, scatter, histogram, and pie charts.",
        contentAr: "تصوير البيانات يحوّل الأرقام إلى رؤى. يمكن للمخطط أن يكشف فوراً عن الأنماط والاتجاهات والشذوذات التي قد تستغرق ساعات للاكتشاف في جدول بيانات. أكثر أنواع المخططات شيوعاً: الشريطي، الخطي، التشتت، الرسم البياني التكراري، والدائري.",
      },
      {
        type: "code", titleEn: "Types of charts and when to use them", titleAr: "أنواع المخططات ومتى تستخدمها",
        code: `# Chart selection guide (no output — conceptual)\nchart_guide = {\n    "Bar Chart":    "Compare categories (e.g. sales per region)",\n    "Line Chart":   "Show trends over time (e.g. monthly revenue)",\n    "Scatter Plot": "Show relationship between 2 variables",\n    "Histogram":    "Show distribution of one variable",\n    "Pie Chart":    "Show proportions (use sparingly!)"\n}\n\nfor chart, use_case in chart_guide.items():\n    print(f"{chart}: {use_case}")`,
        codeOutputEn: "Bar Chart: Compare categories (e.g. sales per region)\nLine Chart: Show trends over time (e.g. monthly revenue)\nScatter Plot: Show relationship between 2 variables\nHistogram: Show distribution of one variable\nPie Chart: Show proportions (use sparingly!)",
        codeOutputAr: "Bar Chart: Compare categories (e.g. sales per region)\nLine Chart: Show trends over time (e.g. monthly revenue)\nScatter Plot: Show relationship between 2 variables\nHistogram: Show distribution of one variable\nPie Chart: Show proportions (use sparingly!)",
      },
      {
        type: "quiz",
        question: { en: "Which chart is best for showing revenue trends over 12 months?", ar: "أي مخطط الأفضل لإظهار اتجاهات الإيرادات على مدى 12 شهراً؟" },
        options: ["Pie Chart", "Bar Chart", "Line Chart", "Histogram"], correctAnswer: "Line Chart",
        explanationEn: "Line charts are ideal for showing how a value changes over time — perfect for trends.", explanationAr: "المخططات الخطية مثالية لإظهار كيفية تغير قيمة ما بمرور الوقت — مثالية للاتجاهات.",
      },
    ],
  },
  {
    id: "a4-l2", moduleId: "a4", pathId: "analyst", order: 2,
    titleEn: "Matplotlib Basics", titleAr: "أساسيات Matplotlib", xpReward: 25,
    videoId: "UO98trhGGVQ", videoTitleEn: "Matplotlib Crash Course – freeCodeCamp", videoTitleAr: "دورة Matplotlib المكثفة – freeCodeCamp",
    steps: [
      {
        type: "text", titleEn: "Python's Plotting Library", titleAr: "مكتبة الرسم في Python",
        contentEn: "Matplotlib is the foundation of data visualization in Python. Every chart starts with plt.figure(), draws with functions like plt.bar() or plt.plot(), and is shown with plt.show(). Seaborn builds on top of it for statistical charts.",
        contentAr: "Matplotlib هي أساس تصوير البيانات في Python. كل مخطط يبدأ بـ plt.figure()، ويرسم باستخدام دوال مثل plt.bar() أو plt.plot()، ويُعرض بـ plt.show(). Seaborn تبني فوقها للمخططات الإحصائية.",
      },
      {
        type: "code", titleEn: "Bar chart with data", titleAr: "مخطط شريطي بالبيانات",
        code: `# Note: matplotlib charts won't render in terminal output\n# but the code structure is correct for Jupyter/scripts\n\nimport pandas as pd\n\n# Simulate what a bar chart would show\ncities = ["Riyadh", "Jeddah", "Dammam", "Mecca"]\npopulation = [7.6, 4.7, 3.6, 2.0]  # millions\n\nfor city, pop in zip(cities, population):\n    bar = "#" * int(pop * 5)\n    print(f"{city:10} {bar} {pop}M")\n\nprint()\nprint("Max:", cities[population.index(max(population))])`,
        codeOutputEn: "Riyadh     #################################### 7.6M\nJeddah     ####################### 4.7M\nDammam     ################## 3.6M\nMecca      ########## 2.0M\n\nMax: Riyadh",
        codeOutputAr: "Riyadh     #################################### 7.6M\nJeddah     ####################### 4.7M\nDammam     ################## 3.6M\nMecca      ########## 2.0M\n\nMax: Riyadh",
      },
      {
        type: "quiz",
        question: { en: "Which function starts a new Matplotlib figure?", ar: "أي دالة تبدأ شكلاً جديداً في Matplotlib؟" },
        options: ["plt.start()", "plt.new()", "plt.figure()", "plt.init()"], correctAnswer: "plt.figure()",
        explanationEn: "plt.figure() creates a new figure container. You can set its size with plt.figure(figsize=(10, 6)).", explanationAr: "plt.figure() تنشئ حاوية شكل جديدة. يمكنك تعيين حجمها بـ plt.figure(figsize=(10, 6)).",
      },
    ],
  },

  // ════════════════════════════════════════════════════════════
  // ANALYST › a5: Statistics Basics
  // ════════════════════════════════════════════════════════════
  {
    id: "a5-l1", moduleId: "a5", pathId: "analyst", order: 1,
    titleEn: "Descriptive Statistics", titleAr: "الإحصاء الوصفي", xpReward: 25,
    videoId: "xxpc-HPKN28", videoTitleEn: "Statistics Fundamentals – StatQuest", videoTitleAr: "أساسيات الإحصاء – StatQuest",
    steps: [
      {
        type: "text", titleEn: "Summarizing Data with Numbers", titleAr: "تلخيص البيانات بالأرقام",
        contentEn: "Descriptive statistics summarize a dataset with a few key numbers: mean (average), median (middle value), mode (most frequent), standard deviation (spread). These are the foundation of every data analysis.",
        contentAr: "الإحصاء الوصفي يلخص مجموعة البيانات بعدد قليل من الأرقام الرئيسية: المتوسط، الوسيط (القيمة الوسطى)، المنوال (الأكثر تكراراً)، الانحراف المعياري (التشتت). هذه هي أساس كل تحليل للبيانات.",
      },
      {
        type: "code", titleEn: "Calculate key statistics", titleAr: "حساب الإحصاءات الرئيسية",
        code: `import pandas as pd\n\nscores = pd.Series([72, 85, 90, 88, 76, 92, 68, 85, 79, 95])\n\nprint("Count:  ", scores.count())\nprint("Mean:   ", scores.mean())\nprint("Median: ", scores.median())\nprint("Std Dev:", round(scores.std(), 2))\nprint("Min:    ", scores.min())\nprint("Max:    ", scores.max())\nprint()\nprint("Full summary:")\nprint(scores.describe().round(2))`,
        codeOutputEn: "Count:   10\nMean:    83.0\nMedian:  86.5\nStd Dev: 8.87\nMin:     68\nMax:     95\n\nFull summary:\ncount    10.00\nmean     83.00\nstd       8.87\nmin      68.00\n25%      76.75\n50%      86.50\n75%      90.50\nmax      95.00",
        codeOutputAr: "Count:   10\nMean:    83.0\nMedian:  86.5\nStd Dev: 8.87\nMin:     68\nMax:     95\n\nFull summary:\ncount    10.00\nmean     83.00\nstd       8.87\nmin      68.00\n25%      76.75\n50%      86.50\n75%      90.50\nmax      95.00",
      },
      {
        type: "quiz",
        question: { en: "In [2, 3, 3, 5, 7], what is the median?", ar: "في [2, 3, 3, 5, 7]، ما هو الوسيط؟" },
        options: ["2", "3", "5", "4"], correctAnswer: "3",
        explanationEn: "The median is the middle value when sorted: [2, 3, **3**, 5, 7] → 3.", explanationAr: "الوسيط هو القيمة الوسطى عند الترتيب: [2, 3, **3**, 5, 7] → 3.",
      },
    ],
  },
  {
    id: "a5-l2", moduleId: "a5", pathId: "analyst", order: 2,
    titleEn: "Correlation", titleAr: "الارتباط", xpReward: 25,
    videoId: "xZ_z8KWkhXE", videoTitleEn: "Correlation – StatQuest", videoTitleAr: "الارتباط – StatQuest",
    steps: [
      {
        type: "text", titleEn: "How Variables Relate", titleAr: "كيف ترتبط المتغيرات",
        contentEn: "Correlation measures how strongly two variables move together. Values range from -1 (perfectly opposite) to +1 (perfectly aligned). A value near 0 means no relationship. Example: height and weight usually have a positive correlation.",
        contentAr: "الارتباط يقيس مدى قوة تحرك متغيرين معاً. تتراوح القيم بين -1 (معاكس تماماً) و+1 (متوافق تماماً). القيمة قرب 0 تعني لا علاقة. مثال: الطول والوزن عادة لهما ارتباط إيجابي.",
      },
      {
        type: "code", titleEn: "Calculate correlation", titleAr: "حساب الارتباط",
        code: `import pandas as pd\n\ndf = pd.DataFrame({\n    "Study_Hours": [2, 4, 6, 8, 10, 3, 5, 7],\n    "Exam_Score":  [55, 65, 72, 88, 95, 58, 70, 82],\n    "Sleep_Hours": [8, 7, 7, 6, 5, 9, 7, 6]\n})\n\ncorr = df.corr().round(2)\nprint("Correlation matrix:")\nprint(corr)\n\nprint()\nprint("Study vs Score:", round(df["Study_Hours"].corr(df["Exam_Score"]), 3))`,
        codeOutputEn: "Correlation matrix:\n              Study_Hours  Exam_Score  Sleep_Hours\nStudy_Hours          1.00        0.99        -0.93\nExam_Score           0.99        1.00        -0.94\nSleep_Hours         -0.93       -0.94         1.00\n\nStudy vs Score: 0.987",
        codeOutputAr: "Correlation matrix:\n              Study_Hours  Exam_Score  Sleep_Hours\nStudy_Hours          1.00        0.99        -0.93\nExam_Score           0.99        1.00        -0.94\nSleep_Hours         -0.93       -0.94         1.00\n\nStudy vs Score: 0.987",
      },
      {
        type: "quiz",
        question: { en: "A correlation of 0.95 between hours studied and exam score means:", ar: "ارتباط 0.95 بين ساعات الدراسة ودرجة الامتحان يعني:" },
        options: ["No relationship", "Weak positive relationship", "Strong positive relationship", "Strong negative relationship"], correctAnswer: "Strong positive relationship",
        explanationEn: "Values close to +1 indicate a strong positive correlation — more study hours tend to mean higher scores.", explanationAr: "القيم القريبة من +1 تدل على ارتباط إيجابي قوي — ساعات دراسة أكثر تميل لدرجات أعلى.",
      },
    ],
  },

  // ════════════════════════════════════════════════════════════
  // ENGINEER › e1: SQL Fundamentals
  // ════════════════════════════════════════════════════════════
  {
    id: "e1-l1", moduleId: "e1", pathId: "engineer", order: 1,
    titleEn: "What is SQL?", titleAr: "ما هو SQL؟", xpReward: 20,
    videoId: "HXV3zeQKqGY", videoTitleEn: "SQL Full Course – freeCodeCamp", videoTitleAr: "دورة SQL الكاملة – freeCodeCamp",
    steps: [
      {
        type: "text", titleEn: "The Language of Databases", titleAr: "لغة قواعد البيانات",
        contentEn: "SQL (Structured Query Language) is the language you use to talk to relational databases. Every major company stores data in databases, and SQL is how you get that data out, filter it, and analyze it.",
        contentAr: "SQL هي اللغة التي تستخدمها للتحدث مع قواعد البيانات العلائقية. كل شركة كبرى تخزن بياناتها في قواعد بيانات، وSQL هي الطريقة للوصول إليها وتصفيتها وتحليلها.",
      },
      {
        type: "code", titleEn: "Basic SELECT query", titleAr: "استعلام SELECT الأساسي",
        code: `# SQL syntax reference (not executable Python)\n\nqueries = [\n    "SELECT * FROM employees;",\n    "SELECT name, salary FROM employees;",\n    "SELECT name, salary FROM employees WHERE salary > 5000;",\n    "SELECT name, salary FROM employees ORDER BY salary DESC;"\n]\n\nfor q in queries:\n    print(q)\n    print()`,
        codeOutputEn: "SELECT * FROM employees;\n\nSELECT name, salary FROM employees;\n\nSELECT name, salary FROM employees WHERE salary > 5000;\n\nSELECT name, salary FROM employees ORDER BY salary DESC;",
        codeOutputAr: "SELECT * FROM employees;\n\nSELECT name, salary FROM employees;\n\nSELECT name, salary FROM employees WHERE salary > 5000;\n\nSELECT name, salary FROM employees ORDER BY salary DESC;",
      },
      {
        type: "quiz",
        question: { en: "Which SQL keyword is used to retrieve data from a table?", ar: "ما الكلمة المفتاحية SQL المستخدمة لاسترجاع البيانات من جدول؟" },
        options: ["GET", "FETCH", "SELECT", "READ"], correctAnswer: "SELECT",
        explanationEn: "SELECT is the fundamental SQL command for reading data from a table.", explanationAr: "SELECT هو الأمر الأساسي في SQL لقراءة البيانات من جدول.",
      },
    ],
  },
  {
    id: "e1-l2", moduleId: "e1", pathId: "engineer", order: 2,
    titleEn: "Filtering with WHERE", titleAr: "التصفية باستخدام WHERE", xpReward: 20,
    videoId: "HXV3zeQKqGY", videoTitleEn: "SQL Full Course – freeCodeCamp", videoTitleAr: "دورة SQL الكاملة – freeCodeCamp",
    steps: [
      {
        type: "text", titleEn: "Narrowing Your Results", titleAr: "تضييق نطاق النتائج",
        contentEn: "WHERE lets you filter rows based on conditions. You can combine conditions using AND, OR, and NOT. This is how you answer questions like 'show me all orders from 2024 with a value over $500'.",
        contentAr: "WHERE يتيح لك تصفية الصفوف بناءً على شروط. يمكنك دمج الشروط باستخدام AND وOR وNOT. هكذا تجيب على أسئلة مثل 'أرني جميع طلبات 2024 بقيمة تتجاوز 500 دولار'.",
      },
      {
        type: "code", titleEn: "WHERE clause examples", titleAr: "أمثلة على جملة WHERE",
        code: `clauses = [\n    "SELECT * FROM orders WHERE amount > 500;",\n    "SELECT * FROM orders WHERE amount > 500 AND year = 2024;",\n    "SELECT * FROM customers WHERE city = 'Riyadh' OR city = 'Jeddah';",\n    "SELECT * FROM products WHERE price BETWEEN 100 AND 500;",\n    "SELECT * FROM users WHERE name LIKE 'A%';"\n]\n\nfor c in clauses:\n    print(c)`,
        codeOutputEn: "SELECT * FROM orders WHERE amount > 500;\nSELECT * FROM orders WHERE amount > 500 AND year = 2024;\nSELECT * FROM customers WHERE city = 'Riyadh' OR city = 'Jeddah';\nSELECT * FROM products WHERE price BETWEEN 100 AND 500;\nSELECT * FROM users WHERE name LIKE 'A%';",
        codeOutputAr: "SELECT * FROM orders WHERE amount > 500;\nSELECT * FROM orders WHERE amount > 500 AND year = 2024;\nSELECT * FROM customers WHERE city = 'Riyadh' OR city = 'Jeddah';\nSELECT * FROM products WHERE price BETWEEN 100 AND 500;\nSELECT * FROM users WHERE name LIKE 'A%';",
      },
      {
        type: "quiz",
        question: { en: "Which SQL keyword combines two conditions where BOTH must be true?", ar: "ما الكلمة المفتاحية SQL التي تجمع شرطين يجب أن يكونا صحيحين معاً؟" },
        options: ["OR", "NOT", "AND", "BOTH"], correctAnswer: "AND",
        explanationEn: "AND requires all conditions to be true. OR requires at least one to be true.", explanationAr: "AND يتطلب أن تكون جميع الشروط صحيحة. OR يتطلب أن يكون شرط واحد على الأقل صحيحاً.",
      },
    ],
  },
  {
    id: "e1-l3", moduleId: "e1", pathId: "engineer", order: 3,
    titleEn: "GROUP BY & Aggregates", titleAr: "GROUP BY والتجميع", xpReward: 25,
    videoId: "HXV3zeQKqGY", videoTitleEn: "SQL Full Course – freeCodeCamp", videoTitleAr: "دورة SQL الكاملة – freeCodeCamp",
    steps: [
      {
        type: "text", titleEn: "Summarizing with SQL", titleAr: "التلخيص بـ SQL",
        contentEn: "GROUP BY divides rows into groups and lets you run aggregate functions (COUNT, SUM, AVG, MIN, MAX) on each group. HAVING filters the results after grouping — like WHERE but for groups.",
        contentAr: "GROUP BY تقسم الصفوف إلى مجموعات وتتيح تشغيل دوال التجميع (COUNT، SUM، AVG، MIN، MAX) على كل مجموعة. HAVING تُصفّي النتائج بعد التجميع — مثل WHERE لكن للمجموعات.",
      },
      {
        type: "code", titleEn: "GROUP BY examples", titleAr: "أمثلة على GROUP BY",
        code: `examples = [\n    "-- Orders count per customer",\n    "SELECT customer_id, COUNT(*) as order_count",\n    "FROM orders GROUP BY customer_id;",\n    "",\n    "-- Total revenue per product",\n    "SELECT product, SUM(revenue) as total",\n    "FROM sales GROUP BY product ORDER BY total DESC;",\n    "",\n    "-- Only customers with 5+ orders (HAVING)",\n    "SELECT customer_id, COUNT(*) as cnt",\n    "FROM orders GROUP BY customer_id HAVING cnt >= 5;"\n]\n\nfor line in examples:\n    print(line)`,
        codeOutputEn: "-- Orders count per customer\nSELECT customer_id, COUNT(*) as order_count\nFROM orders GROUP BY customer_id;\n\n-- Total revenue per product\nSELECT product, SUM(revenue) as total\nFROM sales GROUP BY product ORDER BY total DESC;\n\n-- Only customers with 5+ orders (HAVING)\nSELECT customer_id, COUNT(*) as cnt\nFROM orders GROUP BY customer_id HAVING cnt >= 5;",
        codeOutputAr: "-- Orders count per customer\nSELECT customer_id, COUNT(*) as order_count\nFROM orders GROUP BY customer_id;\n\n-- Total revenue per product\nSELECT product, SUM(revenue) as total\nFROM sales GROUP BY product ORDER BY total DESC;\n\n-- Only customers with 5+ orders (HAVING)\nSELECT customer_id, COUNT(*) as cnt\nFROM orders GROUP BY customer_id HAVING cnt >= 5;",
      },
      {
        type: "quiz",
        question: { en: "Which clause filters groups AFTER a GROUP BY?", ar: "أي جملة تُصفّي المجموعات بعد GROUP BY؟" },
        options: ["WHERE", "FILTER", "HAVING", "LIMIT"], correctAnswer: "HAVING",
        explanationEn: "HAVING filters groups after aggregation. WHERE filters individual rows before grouping.", explanationAr: "HAVING تُصفّي المجموعات بعد التجميع. WHERE تُصفّي الصفوف الفردية قبل التجميع.",
      },
    ],
  },

  // ════════════════════════════════════════════════════════════
  // ENGINEER › e2: Database Design
  // ════════════════════════════════════════════════════════════
  {
    id: "e2-l1", moduleId: "e2", pathId: "engineer", order: 1,
    titleEn: "Tables & Relationships", titleAr: "الجداول والعلاقات", xpReward: 20,
    videoId: "ztHopE5Wnpc", videoTitleEn: "Database Design – Lucid Software", videoTitleAr: "تصميم قواعد البيانات – Lucid Software",
    steps: [
      {
        type: "text", titleEn: "How Databases Are Organized", titleAr: "كيف تُنظَّم قواعد البيانات",
        contentEn: "A relational database is made of tables. Each table has rows (records) and columns (fields). Tables connect to each other through keys: a Primary Key uniquely identifies each row, and a Foreign Key links to another table's primary key.",
        contentAr: "قاعدة البيانات العلائقية مكونة من جداول. كل جدول له صفوف (سجلات) وأعمدة (حقول). الجداول تتصل ببعضها عبر المفاتيح: المفتاح الأساسي يُعرّف كل صف بشكل فريد، والمفتاح الأجنبي يرتبط بالمفتاح الأساسي لجدول آخر.",
      },
      {
        type: "code", titleEn: "Database schema example", titleAr: "مثال على مخطط قاعدة البيانات",
        code: `schema = """\nCREATE TABLE customers (\n    id        INTEGER PRIMARY KEY,\n    name      TEXT NOT NULL,\n    email     TEXT UNIQUE,\n    city      TEXT\n);\n\nCREATE TABLE orders (\n    id          INTEGER PRIMARY KEY,\n    customer_id INTEGER REFERENCES customers(id),  -- FK\n    amount      DECIMAL(10,2),\n    order_date  DATE\n);\n"""\n\nprint("Schema:")\nprint(schema)\nprint("Relationship: orders.customer_id → customers.id")`,
        codeOutputEn: "Schema:\n\nCREATE TABLE customers (\n    id        INTEGER PRIMARY KEY,\n    name      TEXT NOT NULL,\n    email     TEXT UNIQUE,\n    city      TEXT\n);\n\nCREATE TABLE orders (\n    id          INTEGER PRIMARY KEY,\n    customer_id INTEGER REFERENCES customers(id),  -- FK\n    amount      DECIMAL(10,2),\n    order_date  DATE\n);\n\nRelationship: orders.customer_id → customers.id",
        codeOutputAr: "Schema:\n\nCREATE TABLE customers (\n    id        INTEGER PRIMARY KEY,\n    name      TEXT NOT NULL,\n    email     TEXT UNIQUE,\n    city      TEXT\n);\n\nCREATE TABLE orders (\n    id          INTEGER PRIMARY KEY,\n    customer_id INTEGER REFERENCES customers(id),\n    amount      DECIMAL(10,2),\n    order_date  DATE\n);\n\nRelationship: orders.customer_id → customers.id",
      },
      {
        type: "quiz",
        question: { en: "What is the purpose of a Primary Key?", ar: "ما هو الغرض من المفتاح الأساسي؟" },
        options: ["Speed up queries", "Link to another table", "Uniquely identify each row", "Store encrypted data"], correctAnswer: "Uniquely identify each row",
        explanationEn: "A Primary Key uniquely identifies every row in a table — no two rows can have the same primary key value.", explanationAr: "المفتاح الأساسي يُعرّف كل صف في الجدول بشكل فريد — لا يمكن لصفين أن يمتلكا نفس قيمة المفتاح الأساسي.",
      },
    ],
  },
  {
    id: "e2-l2", moduleId: "e2", pathId: "engineer", order: 2,
    titleEn: "JOINs", titleAr: "الربط (JOIN)", xpReward: 30,
    videoId: "Jh_pvk48jHA", videoTitleEn: "SQL Joins – Programming with Mosh", videoTitleAr: "روابط SQL – Programming with Mosh",
    steps: [
      {
        type: "text", titleEn: "Combining Tables", titleAr: "دمج الجداول",
        contentEn: "A JOIN combines rows from two tables based on a matching column. INNER JOIN returns only matching rows. LEFT JOIN returns all rows from the left table plus matches from the right. RIGHT JOIN is the reverse.",
        contentAr: "JOIN يجمع صفوف من جدولين بناءً على عمود مطابق. INNER JOIN يعيد الصفوف المطابقة فقط. LEFT JOIN يعيد جميع صفوف الجدول الأيسر مع المطابقات من الأيمن. RIGHT JOIN هو العكس.",
      },
      {
        type: "code", titleEn: "JOIN types", titleAr: "أنواع JOIN",
        code: `join_types = {\n    "INNER JOIN": "Only rows that match in BOTH tables",\n    "LEFT JOIN":  "All left rows + matching right rows (NULL if no match)",\n    "RIGHT JOIN": "All right rows + matching left rows (NULL if no match)",\n    "FULL JOIN":  "All rows from both tables"\n}\n\nfor jtype, desc in join_types.items():\n    print(f"{jtype:12}: {desc}")\n\nprint()\nprint("Example INNER JOIN:")\nprint("SELECT c.name, o.amount")\nprint("FROM customers c")\nprint("INNER JOIN orders o ON c.id = o.customer_id;")`,
        codeOutputEn: "INNER JOIN : Only rows that match in BOTH tables\nLEFT JOIN  : All left rows + matching right rows (NULL if no match)\nRIGHT JOIN : All right rows + matching left rows (NULL if no match)\nFULL JOIN  : All rows from both tables\n\nExample INNER JOIN:\nSELECT c.name, o.amount\nFROM customers c\nINNER JOIN orders o ON c.id = o.customer_id;",
        codeOutputAr: "INNER JOIN : Only rows that match in BOTH tables\nLEFT JOIN  : All left rows + matching right rows (NULL if no match)\nRIGHT JOIN : All right rows + matching left rows (NULL if no match)\nFULL JOIN  : All rows from both tables\n\nExample INNER JOIN:\nSELECT c.name, o.amount\nFROM customers c\nINNER JOIN orders o ON c.id = o.customer_id;",
      },
      {
        type: "quiz",
        question: { en: "Which JOIN returns customers even if they have no orders?", ar: "أي JOIN يُرجع العملاء حتى لو لم يكن لديهم طلبات؟" },
        options: ["INNER JOIN", "LEFT JOIN (customers on left)", "RIGHT JOIN", "CROSS JOIN"], correctAnswer: "LEFT JOIN (customers on left)",
        explanationEn: "LEFT JOIN returns all rows from the left table. Customers without orders get NULL for order columns.", explanationAr: "LEFT JOIN يُرجع جميع صفوف الجدول الأيسر. العملاء بدون طلبات يحصلون على NULL في أعمدة الطلبات.",
      },
    ],
  },

  // ════════════════════════════════════════════════════════════
  // ENGINEER › e3: Data Pipelines
  // ════════════════════════════════════════════════════════════
  {
    id: "e3-l1", moduleId: "e3", pathId: "engineer", order: 1,
    titleEn: "What is a Data Pipeline?", titleAr: "ما هو مسار البيانات؟", xpReward: 20,
    videoId: "VtzvF17ysbc", videoTitleEn: "Data Pipelines Explained – IBM Technology", videoTitleAr: "شرح مسارات البيانات – IBM Technology",
    steps: [
      {
        type: "text", titleEn: "Moving Data from A to B", titleAr: "نقل البيانات من أ إلى ب",
        contentEn: "A data pipeline is a series of automated steps that move and transform data from source to destination. Every modern company has pipelines: Extract data from sources, Transform it (clean, join, aggregate), Load it to a destination (ETL). Common destinations: data warehouses, dashboards, ML models.",
        contentAr: "مسار البيانات هو سلسلة من الخطوات الآلية التي تنقل البيانات وتحولها من المصدر إلى الوجهة. كل شركة حديثة لديها مسارات بيانات: استخراج البيانات من المصادر، تحويلها (تنظيف، ربط، تجميع)، تحميلها إلى وجهة (ETL). الوجهات الشائعة: مستودعات البيانات، لوحات المعلومات، نماذج ML.",
      },
      {
        type: "code", titleEn: "Simple ETL pipeline in Python", titleAr: "مسار ETL بسيط في Python",
        code: `import pandas as pd\n\n# EXTRACT — simulate reading from a source\nraw_data = [\n    {"name": "Ali",  "sales": "1200", "region": "north"},\n    {"name": "sara", "sales": "850",  "region": "SOUTH"},\n    {"name": "Omar", "sales": None,   "region": "north"},\n]\ndf = pd.DataFrame(raw_data)\nprint("Extracted:", df.shape, "rows")\n\n# TRANSFORM — clean and standardize\ndf["name"]   = df["name"].str.title()\ndf["region"] = df["region"].str.lower()\ndf["sales"]  = pd.to_numeric(df["sales"], errors="coerce").fillna(0)\nprint("Transformed:")\nprint(df)\n\n# LOAD — simulate writing to destination\nprint("\\nLoaded", len(df), "rows to data warehouse")`,
        codeOutputEn: "Extracted: (3, 3) rows\nTransformed:\n   name  sales region\n0   Ali  1200.0  north\n1  Sara   850.0  south\n2  Omar     0.0  north\n\nLoaded 3 rows to data warehouse",
        codeOutputAr: "Extracted: (3, 3) rows\nTransformed:\n   name  sales region\n0   Ali  1200.0  north\n1  Sara   850.0  south\n2  Omar     0.0  north\n\nLoaded 3 rows to data warehouse",
      },
      {
        type: "quiz",
        question: { en: "What does ETL stand for?", ar: "ماذا تعني ETL؟" },
        options: ["Export, Transfer, Load", "Extract, Transform, Load", "Execute, Test, Launch", "Encode, Transfer, Log"], correctAnswer: "Extract, Transform, Load",
        explanationEn: "ETL is the standard data pipeline pattern: Extract from source, Transform (clean/enrich), Load to destination.", explanationAr: "ETL هو النمط القياسي لمسار البيانات: استخراج من المصدر، تحويل (تنظيف/إثراء)، تحميل إلى الوجهة.",
      },
    ],
  },
  {
    id: "e3-l2", moduleId: "e3", pathId: "engineer", order: 2,
    titleEn: "Data Quality & Validation", titleAr: "جودة البيانات والتحقق منها", xpReward: 25,
    videoId: "WDPH4G2QlAg", videoTitleEn: "Data Quality Explained – IBM Technology", videoTitleAr: "شرح جودة البيانات – IBM Technology",
    steps: [
      {
        type: "text", titleEn: "Garbage In, Garbage Out", titleAr: "مهملات تدخل، مهملات تخرج",
        contentEn: "Bad data ruins analysis. A good pipeline always validates data: check for nulls, wrong types, out-of-range values, and duplicates. Fail fast — catch errors early before they pollute your data warehouse.",
        contentAr: "البيانات السيئة تدمر التحليل. المسار الجيد يتحقق دائماً من البيانات: يتحقق من القيم الفارغة، والأنواع الخاطئة، والقيم خارج النطاق، والمكررات. الفشل السريع — اكتشف الأخطاء مبكراً قبل أن تلوث مستودع البيانات.",
      },
      {
        type: "code", titleEn: "Data validation pipeline", titleAr: "مسار التحقق من البيانات",
        code: `import pandas as pd\n\ndf = pd.DataFrame({\n    "id":    [1, 2, 2, 3, 4],\n    "age":   [25, -5, 30, 150, 28],\n    "email": ["a@x.com", None, "b@x.com", "c@x.com", "a@x.com"]\n})\n\nerrors = []\n\n# Check duplicates\ndups = df["id"].duplicated().sum()\nif dups: errors.append(f"Duplicate IDs: {dups}")\n\n# Check age range\nbad_age = df[(df["age"] < 0) | (df["age"] > 120)]\nif len(bad_age): errors.append(f"Invalid ages: {len(bad_age)} rows")\n\n# Check nulls\nnulls = df.isnull().sum()\nfor col, cnt in nulls.items():\n    if cnt: errors.append(f"Nulls in '{col}': {cnt}")\n\nif errors:\n    print("VALIDATION FAILED:")\n    for e in errors: print(" -", e)\nelse:\n    print("All checks passed!")`,
        codeOutputEn: "VALIDATION FAILED:\n - Duplicate IDs: 1\n - Invalid ages: 2 rows\n - Nulls in 'email': 1",
        codeOutputAr: "VALIDATION FAILED:\n - Duplicate IDs: 1\n - Invalid ages: 2 rows\n - Nulls in 'email': 1",
      },
      {
        type: "quiz",
        question: { en: "What principle says pipelines should fail early when data is bad?", ar: "ما المبدأ الذي يقول بأن المسارات يجب أن تفشل مبكراً عند وجود بيانات سيئة؟" },
        options: ["Lazy loading", "Fail fast", "Schema drift", "Late binding"], correctAnswer: "Fail fast",
        explanationEn: "'Fail fast' means detect and report errors immediately so they don't silently corrupt downstream data.", explanationAr: "'الفشل السريع' يعني اكتشاف الأخطاء والإبلاغ عنها فوراً حتى لا تُلوّث البيانات اللاحقة بصمت.",
      },
    ],
  },

  // ════════════════════════════════════════════════════════════
  // ENGINEER › e4: Cloud Storage
  // ════════════════════════════════════════════════════════════
  {
    id: "e4-l1", moduleId: "e4", pathId: "engineer", order: 1,
    titleEn: "Object Storage Fundamentals", titleAr: "أساسيات التخزين الكائني", xpReward: 20,
    videoId: "_I14_sXHO8U", videoTitleEn: "AWS S3 Explained – Amazon Web Services", videoTitleAr: "شرح AWS S3 – Amazon Web Services",
    steps: [
      {
        type: "text", titleEn: "Files in the Cloud", titleAr: "الملفات في السحابة",
        contentEn: "Object storage (like AWS S3 or Azure Blob) stores files as 'objects' with a key (path) and metadata. Unlike a file system, it's infinitely scalable and accessible from anywhere. Data engineers use it as the foundation of the 'data lake' architecture.",
        contentAr: "التخزين الكائني (مثل AWS S3 أو Azure Blob) يخزن الملفات كـ'كائنات' بمفتاح (مسار) وبيانات وصفية. بخلاف نظام الملفات، فهو قابل للتوسع بلا حدود ويمكن الوصول إليه من أي مكان. مهندسو البيانات يستخدمونه كأساس لبنية 'بحيرة البيانات'.",
      },
      {
        type: "code", titleEn: "S3-style paths explained", titleAr: "شرح مسارات S3",
        code: `# S3 path structure\nbucket = "company-data-lake"\npaths = [\n    "raw/sales/2024/01/transactions.csv",\n    "raw/sales/2024/02/transactions.csv",\n    "processed/sales/monthly_summary.parquet",\n    "models/churn_predictor_v2.pkl"\n]\n\nprint(f"Bucket: s3://{bucket}/")\nprint()\nfor path in paths:\n    full = f"s3://{bucket}/{path}"\n    layer = path.split("/")[0]\n    print(f"[{layer.upper():10}] {full}")`,
        codeOutputEn: "Bucket: s3://company-data-lake/\n\n[RAW       ] s3://company-data-lake/raw/sales/2024/01/transactions.csv\n[RAW       ] s3://company-data-lake/raw/sales/2024/02/transactions.csv\n[PROCESSED ] s3://company-data-lake/processed/sales/monthly_summary.parquet\n[MODELS    ] s3://company-data-lake/models/churn_predictor_v2.pkl",
        codeOutputAr: "Bucket: s3://company-data-lake/\n\n[RAW       ] s3://company-data-lake/raw/sales/2024/01/transactions.csv\n[RAW       ] s3://company-data-lake/raw/sales/2024/02/transactions.csv\n[PROCESSED ] s3://company-data-lake/processed/sales/monthly_summary.parquet\n[MODELS    ] s3://company-data-lake/models/churn_predictor_v2.pkl",
      },
      {
        type: "quiz",
        question: { en: "What is AWS S3 primarily used for?", ar: "ما الاستخدام الأساسي لـ AWS S3؟" },
        options: ["Running virtual machines", "Storing files/objects at scale", "Running SQL databases", "Container orchestration"], correctAnswer: "Storing files/objects at scale",
        explanationEn: "S3 (Simple Storage Service) is AWS's object storage — designed to store any type of file at any scale.", explanationAr: "S3 (خدمة التخزين البسيطة) هي تخزين الكائنات في AWS — مصممة لتخزين أي نوع من الملفات بأي حجم.",
      },
    ],
  },

  // ════════════════════════════════════════════════════════════
  // ENGINEER › e5: Streaming & Kafka
  // ════════════════════════════════════════════════════════════
  {
    id: "e5-l1", moduleId: "e5", pathId: "engineer", order: 1,
    titleEn: "Batch vs Streaming", titleAr: "المعالجة الدفعية مقابل الآنية", xpReward: 20,
    videoId: "Ch5VhJzaoaI", videoTitleEn: "Apache Kafka Explained – IBM Technology", videoTitleAr: "شرح Apache Kafka – IBM Technology",
    steps: [
      {
        type: "text", titleEn: "Two Ways to Process Data", titleAr: "طريقتان لمعالجة البيانات",
        contentEn: "Batch processing collects data and processes it at scheduled intervals (e.g. nightly reports). Streaming processes data in real-time as it arrives (e.g. fraud detection, live dashboards). Streaming is harder but enables immediate insights and actions.",
        contentAr: "المعالجة الدفعية تجمع البيانات وتعالجها على فترات مجدولة (مثل التقارير الليلية). البث يعالج البيانات في الوقت الفعلي فور وصولها (مثل اكتشاف الاحتيال، لوحات المعلومات الحية). البث أصعب لكنه يتيح رؤى وإجراءات فورية.",
      },
      {
        type: "code", titleEn: "Batch vs Streaming comparison", titleAr: "مقارنة المعالجة الدفعية والبث",
        code: `comparison = {\n    "Batch": {\n        "latency": "Minutes to hours",\n        "use_cases": ["Payroll", "Nightly reports", "Monthly analytics"],\n        "tools": ["Apache Spark", "dbt", "Airflow"],\n        "cost": "Lower"\n    },\n    "Streaming": {\n        "latency": "Milliseconds to seconds",\n        "use_cases": ["Fraud detection", "Live dashboards", "IoT sensors"],\n        "tools": ["Apache Kafka", "Apache Flink", "Spark Streaming"],\n        "cost": "Higher"\n    }\n}\n\nfor mode, info in comparison.items():\n    print(f"--- {mode} Processing ---")\n    for k, v in info.items():\n        print(f"  {k}: {v}")\n    print()`,
        codeOutputEn: "--- Batch Processing ---\n  latency: Minutes to hours\n  use_cases: ['Payroll', 'Nightly reports', 'Monthly analytics']\n  tools: ['Apache Spark', 'dbt', 'Airflow']\n  cost: Lower\n\n--- Streaming Processing ---\n  latency: Milliseconds to seconds\n  use_cases: ['Fraud detection', 'Live dashboards', 'IoT sensors']\n  tools: ['Apache Kafka', 'Apache Flink', 'Spark Streaming']\n  cost: Higher",
        codeOutputAr: "--- Batch Processing ---\n  latency: Minutes to hours\n  use_cases: ['Payroll', 'Nightly reports', 'Monthly analytics']\n  tools: ['Apache Spark', 'dbt', 'Airflow']\n  cost: Lower\n\n--- Streaming Processing ---\n  latency: Milliseconds to seconds\n  use_cases: ['Fraud detection', 'Live dashboards', 'IoT sensors']\n  tools: ['Apache Kafka', 'Apache Flink', 'Spark Streaming']\n  cost: Higher",
      },
      {
        type: "quiz",
        question: { en: "Which system would you use for real-time fraud detection?", ar: "أي نظام تستخدم للكشف الفوري عن الاحتيال؟" },
        options: ["Batch processing (nightly)", "Streaming processing", "Manual review", "Cold storage"], correctAnswer: "Streaming processing",
        explanationEn: "Fraud detection requires immediate action — streaming lets you analyze each transaction the moment it happens.", explanationAr: "الكشف عن الاحتيال يتطلب إجراءً فورياً — البث يتيح تحليل كل معاملة لحظة حدوثها.",
      },
    ],
  },
];

export function getLessonsForModule(moduleId: string): Lesson[] {
  return lessons.filter((l) => l.moduleId === moduleId).sort((a, b) => a.order - b.order);
}
