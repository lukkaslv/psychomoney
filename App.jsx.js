import React, { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [stats, setStats] = useState(() => {
    const saved = localStorage.getItem('moneyMirrorStats');
    return saved ? JSON.parse(saved) : {
      completedExercises: 0,
      totalTimeSpent: 0,
      awareness: 0
    };
  });

  const exercises = [
    {
      id: 1,
      title: '💌 Письмо деньгам',
      description: 'Начни диалог с деньгами как с живым существом',
      culturalContext: 'Мы, грузины, часто молчим о деньгах. Но молчание создает пропасть.',
      steps: [
        'Возьми лист бумаги и напиши: "Дорогие деньги..."',
        'Опиши все чувства, которые у тебя к ним есть',
        'Задай им 3 вопроса, которые давно хотел(а) спросить',
        'Напиши ответ от лица денег'
      ],
      metaphor: 'Деньги как гость: приходят туда, где их ждут',
      duration: 10,
      difficulty: 'начальная'
    },
    {
      id: 2,
      title: '👂 Чьи это голоса?',
      description: 'Разберись, какие голоса звучат в твоей голове',
      culturalContext: 'В грузинских семьях установки передаются через поколения молча',
      steps: [
        'Вспомни 3 фразы о деньгах из детства',
        'Запиши, чьи это были голоса (мама, папа, бабушка)',
        'Как ты себя чувствовал(а), когда слышал(а) это?',
        'Какая из этих установок до сих пор с тобой?'
      ],
      metaphor: 'Старая пластинка, которая все еще играет',
      duration: 15,
      difficulty: 'средняя'
    },
    {
      id: 3,
      title: '🧘 Тело и деньги',
      description: 'Узнай, где деньги живут в твоем теле',
      culturalContext: 'Мы часто носим финансовые страхи в плечах и животе',
      steps: [
        'Закрой глаза и представь сумму, которая тебя пугает',
        'Отследи, где возникает напряжение в теле',
        'Положи руку на это место и дыши через него',
        'Представь, как страх превращается в энергию'
      ],
      metaphor: 'Невидимый якорь, который держит на месте',
      duration: 8,
      difficulty: 'начальная'
    }
  ];

  const [completedExercises, setCompletedExercises] = useState(() => {
    const saved = localStorage.getItem('completedExercises');
    return saved ? JSON.parse(saved) : [];
  });

  const [currentExercise, setCurrentExercise] = useState(0);
  const [stepCompletion, setStepCompletion] = useState({});

  // Сохраняем прогресс при изменении
  useEffect(() => {
    localStorage.setItem('moneyMirrorStats', JSON.stringify(stats));
    localStorage.setItem('completedExercises', JSON.stringify(completedExercises));
    localStorage.setItem('stepCompletion', JSON.stringify(stepCompletion));
  }, [stats, completedExercises, stepCompletion]);

  const handleStepToggle = (exerciseId, stepIndex) => {
    setStepCompletion(prev => ({
      ...prev,
      [`${exerciseId}-${stepIndex}`]: !prev[`${exerciseId}-${stepIndex}`]
    }));
  };

  const handleCompleteExercise = (exerciseId) => {
    if (completedExercises.includes(exerciseId)) return;

    const exercise = exercises.find(e => e.id === exerciseId);
    if (!exercise) return;

    // Проверяем, все ли шаги выполнены
    const allStepsDone = exercise.steps.every((_, index) => stepCompletion[`${exerciseId}-${index}`]);
    if (!allStepsDone) {
      alert('Сначала выполни все шаги упражнения!');
      return;
    }

    setCompletedExercises([...completedExercises, exerciseId]);
    setStats(prev => ({
      ...prev,
      completedExercises: prev.completedExercises + 1,
      totalTimeSpent: prev.totalTimeSpent + exercise.duration,
      awareness: Math.min(prev.awareness + 20, 100)
    }));
  };

  const handleNextExercise = () => {
    setCurrentExercise(prev => (prev + 1) % exercises.length);
  };

  const handleResetProgress = () => {
    if (window.confirm('Точно сбросить весь прогресс?')) {
      setStats({
        completedExercises: 0,
        totalTimeSpent: 0,
        awareness: 0
      });
      setCompletedExercises([]);
      setStepCompletion({});
      setCurrentExercise(0);
      localStorage.clear();
    }
  };

  const currentExerciseData = exercises[currentExercise];
  const progress = currentExerciseData.steps.filter((_, index) => 
    stepCompletion[`${currentExerciseData.id}-${index}`]
  ).length / currentExerciseData.steps.length * 100;

  return (
    <div className="app">
      {/* Шапка */}
      <header className="header">
        <h1>🔥 Денежное Зеркало</h1>
        <p className="subtitle">Терапевтический инструмент для грузинской аудитории</p>
        <p className="tagline">Распутываем денежные клубки, доставшиеся от культуры и семьи</p>
      </header>

      {/* Статистика */}
      <div className="stats">
        <div className="stat-card">
          <div className="stat-value">{stats.completedExercises}</div>
          <div className="stat-label">упражнений</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{stats.totalTimeSpent}</div>
          <div className="stat-label">минут</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{stats.awareness}%</div>
          <div className="stat-label">осознанности</div>
        </div>
      </div>

      {/* Основной контент */}
      <main className="main-content">
        {/* Навигация по упражнениям */}
        <div className="exercise-navigation">
          {exercises.map((exercise, index) => (
            <button
              key={exercise.id}
              className={`nav-btn ${currentExercise === index ? 'active' : ''} ${
                completedExercises.includes(exercise.id) ? 'completed' : ''
              }`}
              onClick={() => setCurrentExercise(index)}
            >
              {completedExercises.includes(exercise.id) ? '✅' : '○'} {exercise.title}
            </button>
          ))}
        </div>

        {/* Текущее упражнение */}
        <div className="exercise-card">
          <div className="exercise-header">
            <h2>{currentExerciseData.title}</h2>
            <div className="exercise-meta">
              <span className="duration">{currentExerciseData.duration} мин</span>
              <span className="difficulty">{currentExerciseData.difficulty}</span>
            </div>
          </div>

          <div className="exercise-description">
            {currentExerciseData.description}
          </div>

          <div className="cultural-context">
            <strong>Контекст:</strong> {currentExerciseData.culturalContext}
          </div>

          <div className="metaphor">
            <strong>Метафора:</strong> {currentExerciseData.metaphor}
          </div>

          {/* Шаги упражнения */}
          <div className="steps-container">
            <h3>Шаги:</h3>
            {currentExerciseData.steps.map((step, index) => (
              <div 
                key={index} 
                className={`step ${stepCompletion[`${currentExerciseData.id}-${index}`] ? 'completed' : ''}`}
              >
                <input
                  type="checkbox"
                  id={`step-${currentExerciseData.id}-${index}`}
                  checked={stepCompletion[`${currentExerciseData.id}-${index}`] || false}
                  onChange={() => handleStepToggle(currentExerciseData.id, index)}
                />
                <label htmlFor={`step-${currentExerciseData.id}-${index}`}>
                  {index + 1}. {step}
                </label>
              </div>
            ))}
          </div>

          {/* Прогресс */}
          <div className="progress-section">
            <div className="progress-bar">
              <div 
                className="progress-fill" 
                style={{ width: `${progress}%` }}
              />
            </div>
            <div className="progress-text">
              Прогресс: {Math.round(progress)}%
            </div>
          </div>

          {/* Кнопки управления */}
          <div className="exercise-controls">
            <button
              className="complete-btn"
              onClick={() => handleCompleteExercise(currentExerciseData.id)}
              disabled={completedExercises.includes(currentExerciseData.id) || progress < 100}
            >
              {completedExercises.includes(currentExerciseData.id) ? '✅ Выполнено' : 'Завершить упражнение'}
            </button>
            
            <button
              className="next-btn"
              onClick={handleNextExercise}
            >
              Следующее упражнение →
            </button>
          </div>
        </div>

        {/* Предложение консультации */}
        {stats.completedExercises >= 2 && (
          <div className="consultation-banner">
            <h3>🎯 Готовы к глубокой проработке?</h3>
            <p>Вы проделали большую работу! На индивидуальной консультации мы разберем ваши конкретные блоки.</p>
            <div className="price">150 лари / консультация</div>
            <button className="consultation-btn">
              Записаться на консультацию
            </button>
          </div>
        )}
      </main>

      {/* Футер */}
      <footer className="footer">
        <p>Money Mirror — терапевтический инструмент для проработки денежных установок</p>
        <p>Создано специально для грузинской аудитории</p>
        <button 
          className="reset-btn"
          onClick={handleResetProgress}
        >
          Сбросить прогресс
        </button>
      </footer>
    </div>
  );
}

export default App;