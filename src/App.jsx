import React, { useState, useEffect } from "react";
import "./App.css";

export default function App() {
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [finished, setFinished] = useState(false);
  const [loading, setLoading] = useState(true);

  // Cargar el archivo JSON con las preguntas
  useEffect(() => {
    fetch("/Data.json")
      .then((res) => res.json())
      .then((data) => {
        // Normalizar el formato de las preguntas para que coincida con lo que espera el componente
        // Acepta tanto un arreglo directo como un objeto con la clave "exam"
        const sourceArray = Array.isArray(data) ? data : data?.exam ?? [];

        const normalized = sourceArray.map((item) => {
          // Opciones pueden venir como arreglo (options) o como objeto (choices: {A: "...", B: "..."})
          const options = Array.isArray(item?.options)
            ? item.options
            : item?.choices
            ? Object.values(item.choices)
            : [];

          // Respuesta correcta puede venir como texto (correctAnswer) o como letra (answer: "A|B|C|D")
          let correctAnswer = item?.correctAnswer ?? null;
          if (!correctAnswer && item?.answer) {
            // Si viene como letra y hay choices, mapea la letra al texto correspondiente
            if (item?.choices && typeof item.answer === "string") {
              correctAnswer = item.choices[item.answer] ?? null;
            } else if (Array.isArray(item?.options)) {
              // Si las options ya son arreglo y la respuesta es índice/letra no estándar, lo dejamos en null
              correctAnswer = null;
            }
          }

          return {
            id: item.id,
            question: item.question,
            options,
            correctAnswer,
          };
        });

        setQuestions(normalized);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error cargando JSON:", err);
        setLoading(false);
      });
  }, []);

  const handleAnswer = (option) => {
    const qid = questions[currentIndex].id;
    setAnswers({ ...answers, [qid]: option });
  };

  const nextQuestion = () => {
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex(currentIndex + 1);
    } else {
      setFinished(true);
    }
  };

  if (loading) return <p className="text-center mt-10">Cargando examen...</p>;

  // Sin preguntas disponibles
  if (!questions || questions.length === 0) {
    return (
      <div className="p-6 max-w-2xl mx-auto">
        <h1 className="text-2xl font-bold mb-4 text-center">
          Simulador UNAM Área 3
        </h1>
        <p className="text-center">
          No hay preguntas disponibles. Revisa el archivo Data.json.
        </p>
      </div>
    );
  }

  if (finished) {
    return (
      <div className="p-6 max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold mb-6 text-center">
          Resultados del Examen
        </h1>
        {questions.map((q) => {
          const userAnswer = answers[q.id];
          const correct = userAnswer === q.correctAnswer;
          return (
            <div
              key={q.id}
              className="mb-4 p-4 border rounded-xl shadow bg-white"
            >
              <p className="font-semibold mb-2">
                {q.id}. {q.question}
              </p>
              <p
                className={`${
                  correct ? "text-green-600" : "text-red-600"
                } font-medium`}
              >
                Tu respuesta: {userAnswer || "Sin responder"}
              </p>
              {!correct && (
                <p className="text-green-600">
                  Respuesta correcta: {q.correctAnswer}
                </p>
              )}
            </div>
          );
        })}
      </div>
    );
  }

  const q = questions[currentIndex];
  const userAnswer = answers[q?.id];

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6 text-center">
        Simulador UNAM Área 3
      </h1>

      <div className="p-4 border rounded-xl shadow bg-white">
        <p className="text-lg font-semibold mb-4">
          {q.id}. {q.question}
        </p>

        <div className="space-y-2">
          {q.options.map((option, i) => (
            <button
              key={i}
              onClick={() => handleAnswer(option)}
              className={`block w-full text-left border rounded-lg px-3 py-2 transition ${
                userAnswer === option
                  ? "bg-blue-100 border-blue-500"
                  : "hover:bg-gray-100"
              }`}
            >
              {option}
            </button>
          ))}
        </div>
      </div>

      <div className="flex justify-between items-center mt-4">
        <p>
          Pregunta {currentIndex + 1} de {questions.length}
        </p>
        <button
          onClick={nextQuestion}
          disabled={!userAnswer}
          className={`px-4 py-2 rounded-lg text-white ${
            userAnswer ? "bg-blue-600 hover:bg-blue-700" : "bg-gray-400"
          }`}
        >
          {currentIndex + 1 === questions.length ? "Finalizar" : "Siguiente"}
        </button>
      </div>
    </div>
  );
}
