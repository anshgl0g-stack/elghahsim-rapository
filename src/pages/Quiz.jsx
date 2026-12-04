import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { api } from '../api';
import { useHearts } from '../context/HeartsContext';
import Loading from '../components/Loading';
import HeartDisplay from '../components/HeartDisplay';

function Quiz() {
  const { t, i18n } = useTranslation();
  const { lessonId } = useParams();
  const { hearts, consumeHeart } = useHearts();
  const navigate = useNavigate();
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    loadQuiz();
  }, [lessonId]);

  const loadQuiz = async () => {
    try {
      const res = await api.get('/api/quiz/' + lessonId);
      setQuestions(res.data.questions || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAnswer = (questionId, optionId) => {
    if (submitted) return;
    setAnswers(prev => ({ ...prev, [questionId]: optionId }));
  };

  const handleSubmit = async () => {
    if (Object.keys(answers).length < questions.length) return;
    setSubmitted(true);
    let correct = 0;
    questions.forEach(q => {
      if (answers[q.id] === q.correct_answer) correct++;
      else consumeHeart();
    });
    setScore(correct);
    setFinished(true);
    try {
      await api.post('/api/quiz/' + lessonId + '/submit', { answers, score: correct });
    } catch (err) {
      console.error('Failed to submit quiz:', err);
    }
  };

  const handleNext = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(prev => prev + 1);
      setSubmitted(false);
      setShowExplanation(false);
    } else {
      setShowExplanation(true);
    }
  };

  if (loading) return React.createElement(Loading, {size: 'lg'});
  if (error) return React.createElement('div', {className: 'container'}, React.createElement('div', {className: 'card text-center py-12'}, React.createElement('p', {className: 'text-[var(--error)]'}, error)));
  if (!questions.length) return React.createElement('div', {className: 'container'}, React.createElement('div', {className: 'card text-center py-12'}, React.createElement('p', {}, t('errors.notFound'))));

  const question = questions[currentQuestion];
  const userAnswer = answers[question?.id];
  const isCorrect = userAnswer === question?.correct_answer;
  const progress = ((currentQuestion + 1) / questions.length) * 100;

  return React.createElement('div', {className: 'container max-w-3xl'},
    React.createElement('header', {className: 'mb-6'},
      React.createElement('div', {className: 'flex items-center justify-between mb-2'},
        React.createElement(Link, {to: '/chapters', className: 'btn btn-ghost text-sm'}, t('common.back')),
        React.createElement(HeartDisplay, {hearts: hearts})
      ),
      React.createElement('div', {className: 'h-2 bg-[var(--bg-tertiary)] rounded-full overflow-hidden'},
        React.createElement('div', {className: 'h-full bg-[var(--accent)] transition-all duration-300', style: { width: progress + '%' }})
      ),
      React.createElement('p', {className: 'text-sm text-[var(--text-secondary)] mt-1'}, t('quiz.question') + ' ' + (currentQuestion + 1) + ' ' + t('quiz.of') + ' ' + questions.length)
    ),

    finished ? React.createElement('div', {className: 'card text-center py-8 animate-fadeIn'},
      React.createElement('div', {className: 'text-6xl font-bold mb-4 ' + (score === questions.length ? 'text-[var(--success)]' : score > questions.length / 2 ? 'text-[var(--accent)]' : 'text-[var(--error)]')},
        score + ' / ' + questions.length
      ),
      React.createElement('h2', {className: 'text-2xl font-bold mb-2'},
        score === questions.length ? t('quiz.perfectScore') : score > questions.length / 2 ? t('quiz.passed') : t('quiz.failed')
      ),
      React.createElement('p', {className: 'text-[var(--text-secondary)] mb-6'}, t('quiz.score') + ': ' + Math.round((score / questions.length) * 100) + '%'),
      React.createElement('div', {className: 'flex flex-col sm:flex-row gap-4 justify-center'},
        React.createElement('button', {onClick: () => { setAnswers({}); setSubmitted(false); setCurrentQuestion(0); setFinished(false); setScore(0); }, className: 'btn btn-secondary'}, t('quiz.retry')),
        React.createElement(Link, {to: '/chapters', className: 'btn btn-primary'}, t('common.continue'))
      )
    ) : question ? React.createElement('div', {className: 'card animate-slideUp'},
      React.createElement('div', {className: 'mb-6'},
        React.createElement('h2', {className: 'text-xl font-semibold mb-4'}, question.text[i18n.language] || question.text.ar || question.text.en),
        React.createElement('div', {className: 'space-y-3', role: 'radiogroup', 'aria-label': t('quiz.question')},
          question.options.map((opt, idx) => React.createElement('label', {key: opt.id, className: 'flex items-center gap-4 p-4 rounded-lg border-2 transition cursor-pointer ' + (submitted
            ? opt.id === question.correct_answer
              ? 'border-[var(--success)] bg-[var(--success-muted)]'
              : opt.id === userAnswer
              ? 'border-[var(--error)] bg-[var(--error-muted)]'
              : 'border-[var(--border)] opacity-50'
            : userAnswer === opt.id
            ? 'border-[var(--accent)] bg-[var(--accent-muted)]'
            : 'border-[var(--border)] hover:border-[var(--accent)] hover:bg-[var(--accent-muted)]'
          )},
            React.createElement('input', {type: 'radio', name: 'q-' + question.id, value: opt.id, checked: userAnswer === opt.id, onChange: () => handleAnswer(question.id, opt.id), disabled: submitted, className: 'w-5 h-5 accent-[var(--accent)]', 'aria-label': 'Option ' + (idx + 1)}),
            React.createElement('span', {className: 'flex-1'}, opt.text[i18n.language] || opt.text.ar || opt.text.en),
            submitted && opt.id === question.correct_answer && React.createElement('svg', {width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, className: 'text-[var(--success)]', 'aria-hidden': 'true'}, React.createElement('polyline', {points: '20 6 9 17 4 12'})),
            submitted && opt.id === userAnswer && opt.id !== question.correct_answer && React.createElement('svg', {width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, className: 'text-[var(--error)]', 'aria-hidden': 'true'}, React.createElement('line', {x1: 18, y1: 6, x2: 6, y2: 18}), React.createElement('line', {x1: 6, y1: 6, x2: 18, y2: 18}))
          ))
        )
      ),

      submitted && question.explanation && React.createElement('div', {className: 'mt-6 p-4 rounded-lg bg-[var(--accent-muted)] border border-[var(--accent)] animate-fadeIn', role: 'alert'},
        React.createElement('div', {className: 'flex items-start gap-3'},
          React.createElement('svg', {width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, className: 'text-[var(--accent)] flex-shrink-0 mt-0.5', 'aria-hidden': 'true'},
            React.createElement('circle', {cx: 12, cy: 12, r: 10}),
            React.createElement('path', {d: 'M12 16v-4'}),
            React.createElement('path', {d: 'M12 8h1'})
          ),
          React.createElement('div', {},
            React.createElement('h3', {className: 'font-semibold text-[var(--accent)]'}, t('quiz.explanation')),
            React.createElement('p', {className: 'text-[var(--text-secondary)] mt-1'}, question.explanation[i18n.language] || question.explanation.ar || question.explanation.en)
          )
        )
      ),

      React.createElement('div', {className: 'mt-6 flex justify-between'},
        React.createElement('button', {onClick: () => { if (currentQuestion > 0) { setCurrentQuestion(prev => prev - 1); setSubmitted(false); setShowExplanation(false); } }, disabled: currentQuestion === 0 || submitted, className: 'btn btn-secondary'},
          React.createElement('svg', {width: 18, height: 18, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, 'aria-hidden': 'true'}, React.createElement('polyline', {points: '15 18 9 12 15 6'})),
          t('quiz.previous')
        ),
        currentQuestion < questions.length - 1 ? (
          React.createElement('button', {onClick: handleNext, disabled: !submitted, className: 'btn btn-primary'},
            t('quiz.next'),
            React.createElement('svg', {width: 18, height: 18, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, 'aria-hidden': 'true'}, React.createElement('polyline', {points: '9 18 15 12 9 6'}))
          )
        ) : (
          React.createElement('button', {onClick: () => setShowExplanation(true), disabled: !submitted, className: 'btn btn-primary'},
            t('quiz.finish')
          )
        )
      )
    ) : null
  );
}

export default Quiz;