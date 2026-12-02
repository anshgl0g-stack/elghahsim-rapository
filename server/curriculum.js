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

const BANK = [
  { prompt:L("ما هو تعلّم الآلة؟","What is machine learning?"), options:{ar:["أنظمة تتعلم من البيانات","برمجة يدوية لكل حالة","قاعدة بيانات","تصميم واجهات"],en:["Systems that learn from data","Hand-coding every rule","A database","UI design"]}, answerIndex:0, explanation:L("التعلّم من البيانات بدل القواعد الصريحة.","Learning from data instead of explicit rules.") },
  { prompt:L("أي مما يلي تعلّم موجّه؟","Which is supervised learning?"), options:{ar:["تصنيف رسائل مزعجة","تجميع عملاء","تقليل أبعاد","توليد صور"],en:["Spam classification","Customer clustering","Dimension reduction","Image generation"]}, answerIndex:0, explanation:L("يستخدم وسوماً (labels).","Uses labels.") },
  { prompt:L("أي مما يلي تعلّم غير موجّه؟","Which is unsupervised?"), options:{ar:["K-Means","الانحدار الخطي","SVM","بايز"],en:["K-Means","Linear Regression","SVM","Bayes"]}, answerIndex:0, explanation:L("يكتشف أنماطاً دون وسوم.","Finds patterns without labels.") },
  { prompt:L("ما وظيفة دالة التنشيط؟","Role of activation function?"), options:{ar:["إدخال اللاخطية","جمع الأوزان","حذف البيانات","تقسيم التدريب"],en:["Add non-linearity","Sum weights","Delete data","Split training"]}, answerIndex:0, explanation:L("اللاخطية تسمح بتمثيلات معقدة.","Non-linearity enables complex representations.") },
  { prompt:L("أي مقياس للانحدار؟","Which is a regression metric?"), options:{ar:["MSE","F1","AUC","Recall"],en:["MSE","F1","AUC","Recall"]}, answerIndex:0, explanation:L("MSE يقيس مربع الخطأ.","MSE measures squared error.") },
  { prompt:L("ما هو الـ Overfitting؟","What is overfitting?"), options:{ar:["ممتاز على التدريب وضعيف على الجديد","ضعيف على الاثنين","سريع جداً","دقة 100%"],en:["Great on train, poor on new","Poor on both","Very fast","100% accuracy"]}, answerIndex:0, explanation:L("يحفظ بيانات التدريب.","Memorizes training data.") },
  { prompt:L("ما الذي يقلل الـ Overfitting؟","What reduces overfitting?"), options:{ar:["التنظيم وDropout","زيادة التعقيد","حذف كل البيانات","رفع معدل التعلم"],en:["Regularization & Dropout","More complexity","Delete all data","Raise learning rate"]}, answerIndex:0, explanation:L("التنظيم يقيّد التعقيد.","Regularization constrains complexity.") },
  { prompt:L("ما هو الـ Underfitting؟","What is underfitting?"), options:{ar:["نموذج أبسط من اللازم","نموذج معقد جداً","بيانات كثيرة","دقة عالية"],en:["Model too simple","Model too complex","Lots of data","High accuracy"]}, answerIndex:0, explanation:L("لا يتعلم النمط الكافي.","Fails to learn the pattern.") },
  { prompt:L("أي خوارزمية تصنيف؟","Which is a classifier?"), options:{ar:["الانحدار اللوجستي","الانحدار الخطي","K-Means","PCA"],en:["Logistic Regression","Linear Regression","K-Means","PCA"]}, answerIndex:0, explanation:L("اللوجستي يصنّف.","Logistic classifies.") },
  { prompt:L("أي خوارزمية تقليل أبعاد؟","Which reduces dimensions?"), options:{ar:["PCA","SVM","KNN","الغابات العشوائية"],en:["PCA","SVM","KNN","Random Forest"]}, answerIndex:0, explanation:L("PCA يحتفظ بأكبر تباين.","PCA keeps max variance.") },
  { prompt:L("ما هو الـ Learning Rate؟","What is learning rate?"), options:{ar:["حجم خطوة التدرج","حجم البيانات","عدد الأشجار","عدد الطبقات"],en:["Gradient step size","Dataset size","Tree count","Layer count"]}, answerIndex:0, explanation:L("يتحكم في سرعة التعلّم.","Controls learning speed.") },
  { prompt:L("ماذا تفعل الشبكة العصبية؟","What does a neural net do?"), options:{ar:["تتعلّم تمثيلات معقدة","تخزن البيانات فقط","تصمم الواجهات","تقلل الأبعاد فقط"],en:["Learns complex representations","Only stores data","Designs UIs","Only reduces dims"]}, answerIndex:0, explanation:L("طبقات مترابطة تتعلم أنماطاً.","Connected layers learn patterns.") },
  { prompt:L("ما هو الـ Recall؟","What is recall?"), options:{ar:["ملتقط/فعلي","صحيح/متوقع","الدقة الكلية","السرعة"],en:["Caught/actual","Correct/predicted","Overall accuracy","Speed"]}, answerIndex:0, explanation:L("نسبة الإيجابيات الملتقطة.","Fraction of positives caught.") },
  { prompt:L("ما هو الـ Precision؟","What is precision?"), options:{ar:["صحيح/متوقع","ملتقط/فعلي","الخطأ","السرعة"],en:["Correct/predicted","Caught/actual","Error","Speed"]}, answerIndex:0, explanation:L("نسبة التنبؤات الصحيحة.","Fraction of correct predictions.") },
  { prompt:L("ما هو F1 Score؟","What is F1 score?"), options:{ar:["المتوسط التوافقي للـ Precision والـ Recall","المتوسط الحسابي","الفرق","السرعة"],en:["Harmonic mean of precision & recall","Arithmetic mean","Difference","Speed"]}, answerIndex:0, explanation:L("يوازن بين الاثنين.","Balances both.") },
  { prompt:L("متى نستخدم التحقق المتقاطع؟","When to use cross-validation?"), options:{ar:["لتقييم موثوق","لحذف البيانات","لتوليد بيانات","لتصميم الواجهة"],en:["For reliable evaluation","To delete data","To generate data","For UI design"]}, answerIndex:0, explanation:L("K-Fold يقلل التذبذب.","K-Fold reduces variance.") },
  { prompt:L("ما هو الـ Bias-Variance Tradeoff؟","What is the bias-variance tradeoff?"), options:{ar:["التوازن بين البساطة والتعقيد","سرعة الحساب","نوع البيانات","حجم المخرج"],en:["Balance simplicity vs complexity","Compute speed","Data type","Output size"]}, answerIndex:0, explanation:L("بساطة مقابل تعقيد.","Simplicity vs complexity.") },
  { prompt:L("أي مما يلي تطبيق للـ NLP؟","Which is an NLP application?"), options:{ar:["ترجمة الآلات","تجميع الصور","ضغط الملفات","تصميم الشبكات"],en:["Machine translation","Image clustering","File compression","Network design"]}, answerIndex:0, explanation:L("معالجة اللغة الطبيعية.","Natural language processing.") },
  { prompt:L("ما هو الـ Tokenization؟","What is tokenization?"), options:{ar:["تقسيم النص لوحدات","تدريب الموديل","تقييم الدقة","تقليل الأبعاد"],en:["Splitting text into units","Training the model","Evaluating accuracy","Reducing dims"]}, answerIndex:0, explanation:L("تحويل النص إلى رموز.","Turns text into tokens.") },
  { prompt:L("ما هو الـ Embedding؟","What is an embedding?"), options:{ar:["تمثيل متجهي للكلمات","نوع شجرة","مقياس دقة","معدل تعلم"],en:["Vector representation of words","A tree type","An accuracy metric","A learning rate"]}, answerIndex:0, explanation:L("خرائط دلالية للكلمات.","Semantic maps of words.") },
  { prompt:L("ما هي الشبكة التلافيفية CNN؟","What is a CNN?"), options:{ar:["شبكة للصور","شبكة للنصوص فقط","خوارزمية تجميع","مقياس"],en:["A network for images","Text-only network","A clustering algorithm","A metric"]}, answerIndex:0, explanation:L("تستخدم ترشيحات للصور.","Uses filters for images.") },
  { prompt:L("ما هي RNN؟","What is an RNN?"), options:{ar:["شبكة للبيانات المتسلسلة","شبكة للصور","خوارزمية تقليل أبعاد","مقياس"],en:["A network for sequences","An image network","A dim-reduction method","A metric"]}, answerIndex:0, explanation:L("تعالج التسلسل.","Processes sequences.") },
  { prompt:L("ما هو الـ Attention؟","What is attention?"), options:{ar:["آلية تركيز على أجزاء مهمة","نوع تنشيط","معدل تعلم","مقياس"],en:["Focusing on important parts","An activation","A learning rate","A metric"]}, answerIndex:0, explanation:L("يزن أهمية الأجزاء.","Weights importance of parts.") },
  { prompt:L("ما هو الـ Transformer؟","What is a transformer?"), options:{ar:["معمارية تعتمد على الانتباه","خوارزمية تجميع","دالة تنشيط","مقياس"],en:["An attention-based architecture","A clustering method","An activation","A metric"]}, answerIndex:0, explanation:L("أساس النماذج اللغوية الحديثة.","Basis of modern language models.") },
  { prompt:L("ما هو الـ Transfer Learning؟","What is transfer learning?"), options:{ar:["إعادة استخدام نموذج مدرب","تدريب من الصفر","حذف البيانات","تقليل الأبعاد"],en:["Reusing a trained model","Training from scratch","Deleting data","Reducing dims"]}, answerIndex:0, explanation:L("ينقل المعرفة.","Transfers knowledge.") },
  { prompt:L("ما هو الـ GAN؟","What is a GAN?"), options:{ar:["مولّد ومميز يتنافسان","خوارزمية تصنيف","مقياس","معدل تعلم"],en:["Generator vs discriminator","A classifier","A metric","A learning rate"]}, answerIndex:0, explanation:L("توليد بيانات جديدة.","Generates new data.") },
  { prompt:L("ما هو الـ Autoencoder؟","What is an autoencoder?"), options:{ar:["يضغط ويعيد بناء البيانات","يصنف فقط","يجمع فقط","يقيس الدقة"],en:["Compresses and reconstructs","Only classifies","Only clusters","Measures accuracy"]}, answerIndex:0, explanation:L("تمثيل مضغوط ثم إعادة بناء.","Compressed representation then reconstruction.") },
  { prompt:L("ما هو التعلم المعزز؟","What is reinforcement learning?"), options:{ar:["التعلم بالمكافأة والعقاب","التعلم من الوسوم","التعلم دون وسوم","تقليل الأبعاد"],en:["Learning by reward/penalty","Learning from labels","Learning without labels","Dim reduction"]}, answerIndex:0, explanation:L("وكيل يتعلم بالمكافأة.","Agent learns via reward.") },
  { prompt:L("ما هي Q-Learning؟","What is Q-learning?"), options:{ar:["خوارزمية تعلم معزز","خوارزمية تجميع","دالة تنشيط","مقياس"],en:["A reinforcement algorithm","A clustering method","An activation","A metric"]}, answerIndex:0, explanation:L("تتعلم قيم الأفعال.","Learns action values.") },
  { prompt:L("ما هو الـ Elbow Method؟","What is the elbow method?"), options:{ar:["لاختيار K في K-Means","لاختيار معدل التعلم","لتقييم الدقة","لتوليد البيانات"],en:["To choose K in K-Means","To choose learning rate","To evaluate accuracy","To generate data"]}, answerIndex:0, explanation:L("يبحث عن نقطة الانحناء.","Looks for the bend point.") },
  { prompt:L("ما هو الـ Silhouette Score؟","What is silhouette score?"), options:{ar:["مقياس جودة التجميع","معدل تعلم","نوع مركز","وسم"],en:["Clustering quality metric","A learning rate","A center type","A label"]}, answerIndex:0, explanation:L("يقيس فصل العناقيد.","Measures cluster separation.") },
  { prompt:L("ما هي DBSCAN؟","What is DBSCAN?"), options:{ar:["خوارزمية تجميع بالكثافة","خوارزمية تصنيف","دالة تنشيط","مقياس"],en:["Density-based clustering","A classifier","An activation","A metric"]}, answerIndex:0, explanation:L("تجد العناقيد بالكثافة.","Finds clusters by density.") },
  { prompt:L("ما هو الـ Kernel في SVM؟","What is a kernel in SVM?"), options:{ar:["دالة إسقاط لفضاء أعلى","معدل تعلم","نوع شجرة","مقياس"],en:["A projection to higher space","A learning rate","A tree type","A metric"]}, answerIndex:0, explanation:L("يجعل الفصل ممكناً.","Makes separation possible.") },
  { prompt:L("ما هي SVM؟","What is SVM?"), options:{ar:["آلة متجهات داعمة","خوارزمية تجميع","دالة تنشيط","مقياس"],en:["Support vector machine","A clustering method","An activation","A metric"]}, answerIndex:0, explanation:L("تبحث عن فاصل أقصى هامش.","Finds max-margin separator.") },
  { prompt:L("ما هو KNN؟","What is KNN?"), options:{ar:["تصنيف بأقرب الجيران","تقليل أبعاد","تجميع هرمي","مقياس"],en:["Nearest-neighbor classification","Dim reduction","Hierarchical clustering","A metric"]}, answerIndex:0, explanation:L("يعتمد على أقرب الجيران.","Relies on nearest neighbors.") },
  { prompt:L("ما هي أشجار القرار؟","What are decision trees?"), options:{ar:["قرارات if/then متتالية","شبكة عصبية","خوارزمية تجميع","مقياس"],en:["Sequential if/then splits","A neural net","A clustering method","A metric"]}, answerIndex:0, explanation:L("تقسم البيانات بأسئلة.","Splits data by questions.") },
  { prompt:L("ما هي الغابات العشوائية؟","What are random forests?"), options:{ar:["تجميع أشجار قرار","شبكة عصبية","خوارزمية تقليل أبعاد","مقياس"],en:["An ensemble of trees","A neural net","A dim-reduction method","A metric"]}, answerIndex:0, explanation:L("تصويت عدة أشجار.","Votes across many trees.") },
  { prompt:L("ما هو الـ Boosting؟","What is boosting?"), options:{ar:["تجميع نماذج متسلسلة لتحسين الأداء","تقليل الأبعاد","تصنيف فقط","مقياس"],en:["Sequential ensembling to improve","Dim reduction","Classification only","A metric"]}, answerIndex:0, explanation:L("يحسن الضعيف تدريجياً.","Improves weak learners gradually.") },
  { prompt:L("ما هو الـ Bagging؟","What is bagging?"), options:{ar:["تجميع نماذج على عينات عشوائية","تقليل الأبعاد","معدل تعلم","مقياس"],en:["Ensembling on random samples","Dim reduction","A learning rate","A metric"]}, answerIndex:0, explanation:L("يقلل التباين.","Reduces variance.") },
  { prompt:L("ما هي XGBoost؟","What is XGBoost?"), options:{ar:["مكتبة تجميع ترفيع قوية","خوارزمية تجميع","دالة تنشيط","مقياس"],en:["A strong boosting library","A clustering method","An activation","A metric"]}, answerIndex:0, explanation:L("تستخدم ترفيع الأشجار.","Uses tree boosting.") },
  { prompt:L("ما هو الانحدار الخطي؟","What is linear regression?"), options:{ar:["خط y=wx+b","منحنى احتمالي","تجميع","تصنيف"],en:["A line y=wx+b","A probability curve","Clustering","Classification"]}, answerIndex:0, explanation:L("يناسب خطاً مستقيماً.","Fits a straight line.") },
  { prompt:L("ما هي دالة Sigmoid؟","What is sigmoid?"), options:{ar:["دالة احتمالية 0..1","دالة تجميع","مقياس","معدل تعلم"],en:["A 0..1 probability function","A clustering method","A metric","A learning rate"]}, answerIndex:0, explanation:L("تخرج احتمالاً.","Outputs a probability.") },
  { prompt:L("ما هو الـ Log Loss؟","What is log loss?"), options:{ar:["خسارة التصنيف الاحتمالي","خسارة الانحدار","مقياس تجميع","معدل تعلم"],en:["Probabilistic classification loss","Regression loss","A clustering metric","A learning rate"]}, answerIndex:0, explanation:L("يعاقب الواثق الخاطئ.","Punishes confident wrong.") },
  { prompt:L("ما هو الـ Confusion Matrix؟","What is a confusion matrix?"), options:{ar:["جدول TP/FP/TN/FN","معدل تعلم","نوع بيانات","سرعة"],en:["A TP/FP/TN/FN table","A learning rate","A data type","Speed"]}, answerIndex:0, explanation:L("يلخص نتائج التصنيف.","Summarizes classification results.") },
  { prompt:L("ما هي Specificity؟","What is specificity?"), options:{ar:["التعرف على السلبيات","التعرف على الإيجابيات","السرعة","الخطأ"],en:["Recognizing negatives","Recognizing positives","Speed","Error"]}, answerIndex:0, explanation:L("السلبيات الصحيحة/الفعلية.","True negatives/actual negatives.") },
  { prompt:L("ما هو الـ AUC؟","What is AUC?"), options:{ar:["مساحة تحت منحنى ROC","معدل تعلم","نوع شجرة","حجم بيانات"],en:["Area under ROC curve","A learning rate","A tree type","Data size"]}, answerIndex:0, explanation:L("0.5 عشوائي، 1 مثالي.","0.5 random, 1 perfect.") },
  { prompt:L("ما هو الـ Data Leakage؟","What is data leakage?"), options:{ar:["تسرب بيانات الاختبار للتدريب","تقسيم البيانات","تحجيم الخصائص","حذف الضوضاء"],en:["Test data leaking into training","Splitting data","Feature scaling","Removing noise"]}, answerIndex:0, explanation:L("يعطي تفاؤلاً زائفاً.","Gives over-optimism.") },
  { prompt:L("ما هو الـ Feature Scaling؟","What is feature scaling?"), options:{ar:["توحيد مقاييس الخصائص","حذف خصائص","توليد بيانات","تصنيف"],en:["Normalizing feature scales","Removing features","Generating data","Classification"]}, answerIndex:0, explanation:L("يمنع هيمنة متغير كبير.","Prevents large feature dominance.") },
  { prompt:L("ما هو الـ One-Hot Encoding؟","What is one-hot encoding?"), options:{ar:["تمثيل الفئات بمتجهات ثنائية","تقليل أبعاد","تجميع","معدل تعلم"],en:["Binary vectors for categories","Dim reduction","Clustering","A learning rate"]}, answerIndex:0, explanation:L("يحول الفئات لأرقام.","Turns categories into numbers.") },
  { prompt:L("ما هو الـ Outlier؟","What is an outlier?"), options:{ar:["قيمة شاذة بعيدة","قيمة طبيعية","وسم","معدل"],en:["An abnormal far value","A normal value","A label","A rate"]}, answerIndex:0, explanation:L("يؤثر على النموذج.","Affects the model.") },
  { prompt:L("ما هو الـ Grid Search؟","What is grid search?"), options:{ar:["بحث عن أفضل بارامترات","تقليل أبعاد","تجميع","توليد بيانات"],en:["Searching best hyperparameters","Dim reduction","Clustering","Generating data"]}, answerIndex:0, explanation:L("يجرب كل التوليفات.","Tries all combinations.") },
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
    const difficulty = ci < 24 ? L("مبتدئ", "Beginner") : ci < 49 ? L("متوسط", "Intermediate") : L("محترف", "Professional");
    lessons.push({
      id,
      chapterId: ch.id,
      title,
      category: ["foundations", "supervised", "unsupervised", "neural", "evaluation"][ci % 5],
      difficulty,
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

    const qs = [];
    for (let qi = 0; qi < 10; qi++) {
      const b = BANK[(ci * 7 + ai * 3 + qi) % BANK.length];
      qs.push({ id: `q${qi + 1}`, prompt: b.prompt, options: b.options, answerIndex: b.answerIndex, explanation: b.explanation });
    }
    quizzes[id] = qs;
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
