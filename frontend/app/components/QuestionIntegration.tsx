// @ts-nocheck
'use client'

import React, { useState, useEffect } from 'react'
import { createSupabaseClient } from '@/lib/supabase'

interface Question {
  id: string
  exam_board: string
  subject: string
  question_text: string
  option_a: string
  option_b: string
  option_c: string
  option_d: string
  option_e?: string
  correct_answer: string
  explanation: string
  difficulty_level: string
  marks: number
  topic: string
}

export default function QuestionIntegration() {
  const [questions, setQuestions] = useState<Question[]>([])
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null)
  const [showAnswer, setShowAnswer] = useState(false)
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    total: 0,
    subjects: 0,
    boards: 0,
    totalMarks: 0
  })

  useEffect(() => {
    loadQuestions()
  }, [])

  const loadQuestions = async () => {
    try {
      const supabase = createSupabaseClient()
      
      // Fetch questions from our flat table
      const { data, error } = await supabase
        .from('questions')  // This is our flat table from the scraper
        .select('*')
        .limit(10) // Load 10 questions for demo
      
      if (error) {
        console.error('Error loading questions:', error)
        return
      }

      if (data && data.length > 0) {
        setQuestions(data)
        
        // Calculate stats
        const subjects = new Set(data.map(q => q.subject)).size
        const boards = new Set(data.map(q => q.exam_board)).size
        const totalMarks = data.reduce((sum, q) => sum + (q.marks || 0), 0)
        
        setStats({
          total: data.length,
          subjects,
          boards,
          totalMarks
        })
      }
    } catch (error) {
      console.error('Error:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleAnswerSelect = (answer: string) => {
    setSelectedAnswer(answer)
    setShowAnswer(true)
  }

  const nextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1)
      setSelectedAnswer(null)
      setShowAnswer(false)
    }
  }

  const previousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1)
      setSelectedAnswer(null)
      setShowAnswer(false)
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center p-8">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (questions.length === 0) {
    return (
      <div className="text-center p-8">
        <h3 className="text-lg font-semibold text-gray-700 mb-2">No Questions Found</h3>
        <p className="text-gray-500">Please run the migration script to populate questions.</p>
      </div>
    )
  }

  const currentQuestion = questions[currentQuestionIndex]
  const isCorrect = selectedAnswer === currentQuestion.correct_answer

  return (
    <div className="max-w-4xl mx-auto p-6">
      {/* Stats Section */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-blue-50 p-4 rounded-lg text-center">
          <div className="text-2xl font-bold text-blue-600">{stats.total}</div>
          <div className="text-sm text-gray-600">Questions</div>
        </div>
        <div className="bg-green-50 p-4 rounded-lg text-center">
          <div className="text-2xl font-bold text-green-600">{stats.subjects}</div>
          <div className="text-sm text-gray-600">Subjects</div>
        </div>
        <div className="bg-purple-50 p-4 rounded-lg text-center">
          <div className="text-2xl font-bold text-purple-600">{stats.boards}</div>
          <div className="text-sm text-gray-600">Exam Boards</div>
        </div>
        <div className="bg-orange-50 p-4 rounded-lg text-center">
          <div className="text-2xl font-bold text-orange-600">{stats.totalMarks}</div>
          <div className="text-sm text-gray-600">Total Marks</div>
        </div>
      </div>

      {/* Question Section */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        {/* Question Header */}
        <div className="flex justify-between items-start mb-6">
          <div>
            <h2 className="text-xl font-semibold mb-2">
              Question {currentQuestionIndex + 1} of {questions.length}
            </h2>
          </div>
          <div className="flex gap-2 text-sm">
            <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded">
              {currentQuestion.exam_board}
            </span>
            <span className="bg-green-100 text-green-800 px-2 py-1 rounded">
              {currentQuestion.subject?.replace('_', ' ')}
            </span>
            <span className="bg-purple-100 text-purple-800 px-2 py-1 rounded">
              {currentQuestion.difficulty_level}
            </span>
            <span className="bg-orange-100 text-orange-800 px-2 py-1 rounded">
              {currentQuestion.marks} marks
            </span>
          </div>
        </div>

        {/* Question Text */}
        <div className="mb-6">
          <p className="text-lg leading-relaxed">{currentQuestion.question_text}</p>
        </div>

        {/* Options */}
        <div className="space-y-3 mb-6">
          {['A', 'B', 'C', 'D', 'E'].map(option => {
            const optionText = currentQuestion[`option_${option.toLowerCase()}` as keyof Question]
            if (!optionText) return null

            let optionClass = 'border-2 border-gray-200 hover:border-blue-300 cursor-pointer'
            
            if (showAnswer) {
              if (option === currentQuestion.correct_answer) {
                optionClass = 'border-2 border-green-500 bg-green-50'
              } else if (option === selectedAnswer && selectedAnswer !== currentQuestion.correct_answer) {
                optionClass = 'border-2 border-red-500 bg-red-50'
              }
            } else if (selectedAnswer === option) {
              optionClass = 'border-2 border-blue-500 bg-blue-50'
            }

            return (
              <div
                key={option}
                className={`p-4 rounded-lg transition-all duration-200 ${optionClass}`}
                onClick={() => !showAnswer && handleAnswerSelect(option)}
              >
                <div className="flex items-center">
                  <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center mr-3 font-semibold">
                    {option}
                  </div>
                  <span>{optionText}</span>
                </div>
              </div>
            )
          })}
        </div>

        {/* Answer Feedback */}
        {showAnswer && (
          <div className={`p-4 rounded-lg mb-6 ${isCorrect ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'}`}>
            <div className="flex items-center mb-2">
              <div className={`w-6 h-6 rounded-full flex items-center justify-center mr-2 ${isCorrect ? 'bg-green-500' : 'bg-red-500'}`}>
                {isCorrect ? '✓' : '✗'}
              </div>
              <span className={`font-semibold ${isCorrect ? 'text-green-800' : 'text-red-800'}`}>
                {isCorrect ? 'Correct!' : `Incorrect. The correct answer is ${currentQuestion.correct_answer}`}
              </span>
            </div>
            {currentQuestion.explanation && (
              <div className="mt-3">
                <strong className="text-gray-700">Explanation:</strong>
                <p className="text-gray-700 mt-1">{currentQuestion.explanation}</p>
              </div>
            )}
          </div>
        )}

        {/* Navigation */}
        <div className="flex justify-between">
          <button
            onClick={previousQuestion}
            disabled={currentQuestionIndex === 0}
            className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Previous
          </button>
          
          <div className="text-sm text-gray-500 self-center">
            Topic: {currentQuestion.topic || 'General'}
          </div>
          
          <button
            onClick={nextQuestion}
            disabled={currentQuestionIndex === questions.length - 1}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  )
}