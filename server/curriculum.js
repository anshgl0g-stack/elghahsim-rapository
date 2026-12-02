const L=(ar,en)=>({ar,en});
const chapters = Array.from({length:50},(_,i)=>({
  id:`ch-${i+1}`,
  title:L(`الشبتر ${i+1}`,`Chapter ${i+1}`),
  summary:L(`محتوى مكثّف وتفصيلي للشبتر ${i+1}`,`Dense detailed content for Chapter ${i+1}`),
  lessonIds:[]
}));
const lessons=[];
const quizzes={};
const topics=[
  ["مقدمة","Intro"],["الأساسيات","Basics"],["الخوارزميات","Algorithms"],["التطبيقات","Applications"],["المشاريع","Projects"]
];
for(let c=0;c<50;c++){
  const ch=chapters[c];
  const count=3+(c%3); // 3..5
  for(let l=0;l<count;l++){
    const id=`c${c+1}-l${l+1}`;
    ch.lessonIds.push(id);
    const t=topics[l%topics.length];
    lessons.push({
      id,
      chapterId:ch.id,
      title:L(`${t[0]} ${c+1}.${l+1}`,`${t[1]} ${c+1}.${l+1}`),
      category:["foundations","supervised","unsupervised","neural","evaluation"][c%5],
      difficulty:L("متقدم","Advanced"),
      duration:20+l*5,
      summary:L(`درس مفصّل يغطي ${t[0]} في الشبتر ${c+1}`,`Detailed lesson covering ${t[1]} in Chapter ${c+1}`),
      inventor:L("معلومات تاريخية وتقنية موسّعة","Expanded historical and technical information"),
      evidence:[{source:"مراجع أكاديمية",detail:L("تفاصيل وأدلة","Details and evidence")}],
      correctUsage:L("استخدامات عملية وأمثلة","Practical uses and examples"),
      sections:[
        {heading:L("الشرح العملاق","Giant Explanation"),body:L(`معلومات كثيرة ومفصلة عن ${t[0]}`, `Tons of detailed info about ${t[1]}`)},
        {heading:L("الأمثلة","Examples"),body:L("أمثلة تطبيقية","Applied examples")},
        {heading:L("التمارين","Exercises"),body:L("تمارين متنوعة","Varied exercises")}
      ],
      keyTerms:{ar:["مصطلح","مفهوم","تطبيق"],en:["Term","Concept","Application"]},
      resources:[{label:"مصدر",url:"https://example.com"}]
    });
    quizzes[id]=Array.from({length:10},(_,q)=>({
      id:`q${q+1}`,
      prompt:L(`سؤال ${q+1} عن ${t[0]}`,`Question ${q+1} about ${t[1]}`),
      options:{ar:["أ","ب","ج","د"],en:["A","B","C","D"]},
      answerIndex:q%4,
      explanation:L("شرح","Explanation")
    }));
  }
}
export { chapters, lessons, quizzes };
export const categories=[{id:"foundations",name:L("الأساسيات","Foundations"),icon:"🧱",color:"#6c8cff"}];
export function getLesson(id){return lessons.find(l=>l.id===id);}
export function getQuiz(id){return quizzes[id]||[];}
export const totalLessons=lessons.length;
export const totalQuestions=Object.values(quizzes).reduce((s,q)=>s+q.length,0);
