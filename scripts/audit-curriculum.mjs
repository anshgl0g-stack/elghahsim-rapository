// scripts/audit-curriculum.mjs
// Copyright (c) 2026 elghashim. All rights reserved. See LICENSE.

import { fileURLToPath } from 'node:url';
import path from 'node:path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const curriculumPath = path.resolve(__dirname, '..', 'server', 'curriculum.js');

async function main() {
  const curriculum = await import(curriculumPath);
  const { lessons, quizzes, chapters, categories, totalLessons, totalQuestions } = curriculum;

  console.log('═══════════════════════════════════════════════════════════');
  console.log('           ML LEARN CURRICULUM AUDIT REPORT');
  console.log('═══════════════════════════════════════════════════════════\n');

  // 1. Basic stats
  console.log('📊 BASIC STATISTICS');
  console.log('──────────────────');
  console.log(`Total Lessons: ${totalLessons}`);
  console.log(`Total Questions: ${totalQuestions}`);
  console.log(`Average Questions/Lesson: ${(totalQuestions / totalLessons).toFixed(1)}`);
  console.log(`Chapters: ${chapters.length}`);
  console.log(`Categories: ${categories.length}\n`);

  // 2. Topic coverage analysis
  const standardTopics = {
    'Foundation': ['Python', 'NumPy', 'Pandas', 'Matplotlib', 'Linear Algebra', 'Calculus', 'Probability'],
    'Core ML': ['Regression', 'Classification', 'SVM', 'Decision Trees', 'Random Forest', 'Clustering', 'PCA', 'Ensemble Methods'],
    'Deep Learning': ['Neural Networks', 'CNN', 'RNN', 'LSTM', 'GRU', 'Transformers', 'GANs', 'Attention'],
    'Specialized': ['NLP', 'Computer Vision', 'Reinforcement Learning', 'Time Series', 'Recommendation Systems'],
    'Production': ['MLOps', 'Deployment', 'Monitoring', 'A/B Testing', 'Ethics', 'Bias', 'Fairness'],
    'Projects': ['Capstone', 'Real Dataset', 'End-to-End']
  };

  console.log('📚 TOPIC COVERAGE ANALYSIS');
  console.log('──────────────────────────');

  const lessonTitles = lessons.map(l => (l.title?.ar || '') + ' ' + (l.title?.en || '')).join(' ').toLowerCase();
  const allSections = lessons.flatMap(l => l.sections?.map(s => (s.heading?.ar || '') + ' ' + (s.body?.ar || '') + ' ' + (s.heading?.en || '') + ' ' + (s.body?.en || '')) || []).join(' ').toLowerCase();
  const allContent = lessonTitles + ' ' + allSections;

  for (const [category, topics] of Object.entries(standardTopics)) {
    console.log(`\n  ${category}:`);
    for (const topic of topics) {
      const regex = new RegExp(topic.toLowerCase().replace(/\s+/g, '\\s*'), 'i');
      const found = regex.test(allContent);
      console.log(`    ${found ? '✅' : '❌'} ${topic}`);
    }
  }

  // 3. Duplicate detection
  console.log('\n🔍 DUPLICATE DETECTION (similarity >80%)');
  console.log('────────────────────────────────────────');

  function similarity(str1, str2) {
    const a = str1.toLowerCase().split(/\s+/);
    const b = str2.toLowerCase().split(/\s+/);
    const setA = new Set(a);
    const setB = new Set(b);
    const intersection = [...setA].filter(x => setB.has(x)).length;
    const union = new Set([...a, ...b]).size;
    return union > 0 ? intersection / union : 0;
  }

  const duplicates = [];
  for (let i = 0; i < lessons.length; i++) {
    for (let j = i + 1; j < lessons.length; j++) {
      const sim = similarity(lessons[i].title?.ar + ' ' + lessons[i].title?.en, lessons[j].title?.ar + ' ' + lessons[j].title?.en);
      if (sim > 0.8) {
        duplicates.push({ a: lessons[i].id, b: lessons[j].id, sim: (sim * 100).toFixed(1) + '%' });
      }
    }
  }

  if (duplicates.length === 0) {
    console.log('  No duplicates found (threshold >80%)');
  } else {
    duplicates.forEach(d => console.log(`  ⚠️  ${d.a} ↔ ${d.b} (${d.sim} similar)`));
  }

  // 4. Questions without explanations
  console.log('\n❓ QUESTIONS WITHOUT EXPLANATIONS');
  console.log('──────────────────────────────────');

  let missingExplanation = 0;
  let totalQ = 0;
  for (const [lessonId, questions] of Object.entries(quizzes)) {
    for (const q of questions) {
      totalQ++;
      if (!q.explanation || !q.explanation.ar || !q.explanation.en) {
        missingExplanation++;
        console.log(`  ❌ ${lessonId} - q${q.id}: missing explanation`);
      }
    }
  }
  console.log(`  Total: ${missingExplanation}/${totalQ} questions missing explanations`);

  // 5. Answer index always 0 (cheating vulnerability)
  console.log('\n🎯 ANSWER INDEX DISTRIBUTION');
  console.log('────────────────────────────');

  const answerIndexCounts = { 0: 0, 1: 0, 2: 0, 3: 0 };
  for (const questions of Object.values(quizzes)) {
    for (const q of questions) {
      if (typeof q.answerIndex === 'number' && q.answerIndex >= 0 && q.answerIndex <= 3) {
        answerIndexCounts[q.answerIndex]++;
      }
    }
  }
  console.log(`  Index 0: ${answerIndexCounts[0]} (${((answerIndexCounts[0]/totalQ)*100).toFixed(1)}%)`);
  console.log(`  Index 1: ${answerIndexCounts[1]} (${((answerIndexCounts[1]/totalQ)*100).toFixed(1)}%)`);
  console.log(`  Index 2: ${answerIndexCounts[2]} (${((answerIndexCounts[2]/totalQ)*100).toFixed(1)}%)`);
  console.log(`  Index 3: ${answerIndexCounts[3]} (${((answerIndexCounts[3]/totalQ)*100).toFixed(1)}%)`);

  if (answerIndexCounts[0] / totalQ > 0.4) {
    console.log('  ⚠️  WARNING: Index 0 exceeds 40% - potential cheating vulnerability!');
  }

  // 6. Unused/empty categories
  console.log('\n📂 CATEGORY USAGE');
  console.log('─────────────────');

  const categoryUsage = {};
  for (const l of lessons) {
    categoryUsage[l.category] = (categoryUsage[l.category] || 0) + 1;
  }
  for (const cat of categories) {
    const count = categoryUsage[cat.id] || 0;
    console.log(`  ${cat.icon} ${cat.name.ar} (${cat.id}): ${count} lessons`);
    if (count === 0) console.log('    ⚠️  EMPTY CATEGORY');
  }

  // 7. Lessons without key terms
  console.log('\n🔑 LESSONS MISSING KEY TERMS');
  console.log('──────────────────────────────');
  let missingKeyTerms = 0;
  for (const l of lessons) {
    if (!l.keyTerms || (Array.isArray(l.keyTerms.ar) && l.keyTerms.ar.length === 0) || (Array.isArray(l.keyTerms.en) && l.keyTerms.en.length === 0)) {
      missingKeyTerms++;
      console.log(`  ❌ ${l.id}: ${l.title?.ar || l.title?.en}`);
    }
  }
  console.log(`  Total: ${missingKeyTerms}/${lessons.length} lessons missing key terms`);

  // 8. Sections count check
  console.log('\n📝 SECTIONS PER LESSON');
  console.log('────────────────────────');
  const sectionCounts = lessons.map(l => l.sections?.length || 0);
  const avgSections = sectionCounts.reduce((a, b) => a + b, 0) / lessons.length;
  const minSections = Math.min(...sectionCounts);
  const maxSections = Math.max(...sectionCounts);
  console.log(`  Average: ${avgSections.toFixed(1)}`);
  console.log(`  Min: ${minSections}, Max: ${maxSections}`);
  if (minSections < 3) {
    console.log(`  ⚠️  ${lessons.filter(l => (l.sections?.length || 0) < 3).length} lessons have <3 sections`);
  }

  // 9. Summary
  console.log('\n═══════════════════════════════════════════════════════════');
  console.log('                    SUMMARY');
  console.log('═══════════════════════════════════════════════════════════');
  console.log(`Total Lessons: ${totalLessons}`);
  console.log(`Total Questions: ${totalQuestions}`);
  console.log(`Missing Explanations: ${missingExplanation}`);
  console.log(`Duplicates (>80%): ${duplicates.length}`);
  console.log(`Answer Index 0 bias: ${((answerIndexCounts[0]/totalQ)*100).toFixed(1)}%`);
  console.log(`Empty Categories: ${categories.filter(c => !categoryUsage[c.id]).length}`);
  console.log(`Missing Key Terms: ${missingKeyTerms}`);
  console.log(`Lessons <3 sections: ${lessons.filter(l => (l.sections?.length || 0) < 3).length}`);
}

main().catch(console.error);