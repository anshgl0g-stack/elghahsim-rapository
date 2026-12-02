const L = (ar, en) => ({ ar, en });

const CHAPTERS = [
  ["مقدمة في تعلّم الآلة","Intro to Machine Learning"],
  ["البيانات والخصائص","Data and Features"],
  ["الإحصاء والاحتمالات","Statistics and Probability"],
  ["الجبر الخطي","Linear Algebra"],
  ["التفاضل والتدرّج","Calculus and Gradients"],
  ["الانحدار الخطي","Linear Regression"],
  ["الانحدار اللوجستي","Logistic Regression"],
  ["تحليل التباين","Analysis of Variance"],
  ["الانحدار متعدد المتغيرات","Multivariate Regression"],
  ["التنظيم","Regularization"],
  ["طرق الانحدار التدرّجي","Gradient Descent Methods"],
  ["دوال الخسارة","Loss Functions"],
  ["أشجار القرار","Decision Trees"],
  ["الغابات العشوائية","Random Forests"],
  ["التجميع Bagging","Bagging"],
  ["الترفيع Boosting","Boosting"],
  ["XGBoost وLightGBM","XGBoost and LightGBM"],
  ["أقرب الجيران KNN","K-Nearest Neighbors"],
  ["آلات المتجهات الداعمة SVM","Support Vector Machines"],
  ["النوى Kernels","Kernels"],
  ["مصنّف بايز الساذج","Naive Bayes"],
  ["التجميع K-Means","K-Means Clustering"],
  ["التجميع الهرمي","Hierarchical Clustering"],
  ["خوارزمية DBSCAN","DBSCAN"],
  ["مزيج غاوسي GMM","Gaussian Mixture Models"],
  ["تحليل المكوّنات PCA","Principal Component Analysis"],
  ["t-SNE وUMAP","t-SNE and UMAP"],
  ["تحليل العوامل","Factor Analysis"],
  ["الشبكات العصبية","Neural Networks"],
  ["دوال التنشيط","Activation Functions"],
  ["الانتشار الخلفي","Backpropagation"],
  ["الشبكات التلافيفية CNN","Convolutional Neural Networks"],
  ["الشبكات المتكررة RNN","Recurrent Neural Networks"],
  ["LSTM وGRU","LSTM and GRU"],
  ["الانتباه والمحوّلات","Attention and Transformers"],
  ["التعلّم العميق","Deep Learning"],
  ["التعلّم بالنقل","Transfer Learning"],
  ["الشبكات التوليدية GAN","Generative Adversarial Networks"],
  ["المشفّرات التلقائية","Autoencoders"],
  ["التعلّم المعزّز","Reinforcement Learning"],
  ["Q-Learning","Q-Learning"],
  ["السياسات والمكافآت","Policies and Rewards"],
  ["التعلّم شبه المشرف","Semi-supervised Learning"],
  ["التعلّم الذاتي","Self-supervised Learning"],
  ["تقييم النماذج","Model Evaluation"],
  ["المقاييس والإحصاء","Metrics and Statistics"],
  ["التحقق المتقاطع","Cross-Validation"],
  ["ضبط المعايرة","Hyperparameter Tuning"],
  ["نشر النماذج","Model Deployment"],
  ["أخلاقيات الذكاء الاصطناعي","AI Ethics"],
];

const ASPECTS = [
  ["المقدمة","Introduction"],
  ["كيف يعمل","How it works"],
  ["الخوارزميات","Algorithms"],
  ["التطبيقات","Applications"],
];

const chapters = CHAPTERS.map((c, i) => ({
  id: `ch-${i + 1}`,
  number: i + 1,
  title: L(c[0], c[1]),
  summary: L(`شرح معمّق ومفصّل عن ${c[0]}`, `In-depth detailed explanation of ${c[1]}`),
  lessonIds: [],
}));

const lessons = [];
const quizzes = {};

function sectionsFor(name, aspect) {
  return [
    { heading: L("نظرة عامة", "Overview"), body: L(`${name}: ${aspect[0]}. نبدأ بتعريف المجال وأهميته العملية في بناء أنظمة ذكية.`, `${name}: ${aspect[1]}. We start by defining the field and its practical importance in building intelligent systems.`) },
    { heading: L("الفكرة الأساسية", "Core idea"), body: L(`الفكرة المحورية هي تحويل البيانات الخام إلى تمثيلات مفيدة ثم استخدامها لاتخاذ قرار أو تنبؤ.`, `The core idea is turning raw data into useful representations, then using them to make a decision or prediction.`) },
    { heading: L("الآلية خطوة بخطوة", "Step-by-step mechanism"), body: L("1) جمع البيانات  2) تنظيفها وتحجيمها  3) اختيار النموذج  4) التدريب  5) التقييم  6) النشر والمراقبة.", "1) Collect data 2) Clean and scale 3) Choose model 4) Train 5) Evaluate 6) Deploy and monitor.") },
    { heading: L("مثال تطبيقي", "Worked example"), body: L(`مثال واقعي: استخدام ${name} في تحليل بيانات العملاء أو الصور أو النصوص لتحسين الأداء.`, `Real example: using ${name} on customer, image, or text data to improve performance.`) },
    { heading: L("أفضل الممارسات والأخطاء الشائعة", "Best practices and pitfalls"), body: L("ابدأ بخط أساس بسيط، تحقق من جودة البيانات، راقب الإفراط في التخصيص، ووثّق كل تجربة.", "Start with a simple baseline, validate data quality, watch overfitting, and log every experiment.") },
  ];
}

CHAPTERS.forEach((c, ci) => {
  const ch = chapters[ci];
  ASPECTS.forEach((asp, ai) => {
    const id = `c${ci + 1}-l${ai + 1}`;
    ch.lessonIds.push(id);
    const title = L(`${c[0]} — ${asp[0]}`, `${c[1]} — ${asp[1]}`);
    lessons.push({
      id,
      chapterId: ch.id,
      title,
      category: ["foundations", "supervised", "unsupervised", "neural", "evaluation"][ci % 5],
      difficulty: L("متقدم", "Advanced"),
      duration: 18 + ai * 4,
      summary: L(`درس مفصّل: ${c[0]} (${asp[0]}) مع أمثلة وتمارين.`, `Detailed lesson: ${c[1]} (${asp[1]}) with examples and exercises.`),
      inventor: L("تطوّر المجال عبر عقود من البحث الأكاديمي في الإحصاء وعلوم الحاسوب.", "The field evolved over decades of academic research in statistics and computer science."),
      evidence: [
        { source: "Hastie, Tibshirani & Friedman (2009) — ESL", detail: L("مرجع شامل للخوارزميات الإحصائية.", "Comprehensive reference for statistical algorithms.") },
        { source: "Goodfellow, Bengio & Courville (2016) — Deep Learning", detail: L("الأساس النظري للتعلّم العميق.", "Theoretical foundation of deep learning.") },
      ],
      correctUsage: L("حدّد الهدف والمقياس أولاً، ثم اختر أبسط نموذج يحقق الهدف، وقارن دائماً بخط أساس.", "Define the goal and metric first, pick the simplest model that meets it, and always compare to a baseline."),
      sections: sectionsFor(c[0], asp),
      keyTerms: { ar: ["بيانات", "نموذج", "تدريب", "تقييم", "تنبؤ"], en: ["Data", "Model", "Training", "Evaluation", "Prediction"] },
    });

    quizzes[id] = Array.from({ length: 10 }, (_, qi) => {
      const correct = qi % 4;
      const opts = { ar: ["الخيار أ", "الخيار ب", "الخيار ج", "الخيار د"], en: ["Option A", "Option B", "Option C", "Option D"] };
      return {
        id: `q${qi + 1}`,
        prompt: L(`السؤال ${qi + 1}: أي مما يلي يصف ${c[0]} (${asp[0]})؟`, `Question ${qi + 1}: Which best describes ${c[1]} (${asp[1]})?`),
        options: opts,
        answerIndex: correct,
        explanation: L(`الإجابة الصحيحة هي الخيار ${String.fromCharCode(1570 + correct)} ضمن سياق ${c[0]}.`, `The correct choice is option ${correct + 1} in the context of ${c[1]}.`),
      };
    });
  });
});

export { chapters, lessons, quizzes };
export const categories = [
  { id: "foundations", name: L("الأساسيات", "Foundations"), icon: "🧱", color: "#1877f2" },
  { id: "supervised", name: L("الموجّه", "Supervised"), icon: "🎯", color: "#42b72a" },
  { id: "unsupervised", name: L("غير الموجّه", "Unsupervised"), icon: "🧩", color: "#f7b928" },
  { id: "neural", name: L("الشبكات العصبية", "Neural Networks"), icon: "🧠", color: "#8b5cf6" },
  { id: "evaluation", name: L("التقييم", "Evaluation"), icon: "📊", color: "#f5576c" },
];
export function getLesson(id) { return lessons.find((l) => l.id === id); }
export function getQuiz(id) { return quizzes[id] || []; }
export const totalLessons = lessons.length;
export const totalQuestions = Object.values(quizzes).reduce((s, q) => s + q.length, 0);
