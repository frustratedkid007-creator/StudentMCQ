'use client'
// @ts-nocheck

import {
  Box,
  Container,
  Heading,
  Text,
  Button,
  VStack,
  HStack,
  SimpleGrid,
  Card,
  CardBody,
  Badge,
  Icon,
  useColorModeValue,
  Progress,
  Flex,
  Spinner,
  Alert,
  AlertIcon,
  AlertTitle,
  AlertDescription,
} from '@chakra-ui/react'
import { useState, useEffect } from 'react'
import { createSupabaseClient } from '@/lib/supabase'
import {
  FiBookOpen,
  FiCheckCircle,
  FiXCircle,
  FiArrowLeft,
  FiArrowRight,
  FiRefreshCw,
  FiTarget,
  FiAward,
  FiTrendingUp,
  FiUsers,
} from 'react-icons/fi'
import { motion } from 'framer-motion'
import Link from 'next/link'

const MotionBox = motion(Box)
const MotionCard = motion(Card)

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

export default function DemoPage() {
  const [questions, setQuestions] = useState<Question[]>([])
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null)
  const [showAnswer, setShowAnswer] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [score, setScore] = useState({ correct: 0, total: 0 })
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
      setLoading(true)
      setError(null)
      const supabase = createSupabaseClient()
      
      // Try to fetch from our flat table first
      const { data, error } = await supabase
        .from('questions')
        .select('*')
        .limit(10)
      
      if (error) {
        throw error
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
      } else {
        setError('No questions found in the database. Please run the data migration first.')
      }
    } catch (err: any) {
      console.error('Error loading questions:', err)
      setError(`Failed to load questions: ${err.message}`)
    } finally {
      setLoading(false)
    }
  }

  const handleAnswerSelect = (answer: string) => {
    if (showAnswer) return
    
    setSelectedAnswer(answer)
    setShowAnswer(true)
    
    const currentQuestion = questions[currentQuestionIndex]
    const isCorrect = answer === currentQuestion.correct_answer
    
    setScore(prev => ({
      correct: prev.correct + (isCorrect ? 1 : 0),
      total: prev.total + 1
    }))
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

  const resetQuiz = () => {
    setCurrentQuestionIndex(0)
    setSelectedAnswer(null)
    setShowAnswer(false)
    setScore({ correct: 0, total: 0 })
  }

  if (loading) {
    return (
      <Container maxW="6xl" py={10}>
        <VStack spacing={8} align="center" minH="60vh" justify="center">
          <Spinner size="xl" color="blue.500" thickness="4px" />
          <VStack spacing={2} textAlign="center">
            <Heading size="md" color="gray.600">Loading Questions</Heading>
            <Text color="gray.500">Fetching data from Supabase...</Text>
          </VStack>
        </VStack>
      </Container>
    )
  }

  if (error) {
    return (
      <Container maxW="4xl" py={10}>
        <Alert
          status="error"
          variant="subtle"
          flexDirection="column"
          alignItems="center"
          justifyContent="center"
          textAlign="center"
          height="200px"
          borderRadius="lg"
        >
          <AlertIcon boxSize="40px" mr={0} />
          <AlertTitle mt={4} mb={1} fontSize="lg">
            Unable to Load Questions
          </AlertTitle>
          <AlertDescription maxWidth="sm">
            {error}
          </AlertDescription>
          <Button mt={4} colorScheme="blue" onClick={loadQuestions}>
            Try Again
          </Button>
        </Alert>
      </Container>
    )
  }

  if (questions.length === 0) {
    return (
      <Container maxW="4xl" py={10}>
        <Alert
          status="warning"
          variant="subtle"
          flexDirection="column"
          alignItems="center"
          justifyContent="center"
          textAlign="center"
          height="300px"
          borderRadius="lg"
        >
          <AlertIcon boxSize="40px" mr={0} />
          <AlertTitle mt={4} mb={1} fontSize="lg">
            No Questions Found
          </AlertTitle>
          <AlertDescription maxWidth="sm">
            The question database appears to be empty. Please ensure you've run the data migration script to populate questions.
          </AlertDescription>
          <VStack mt={6} spacing={3}>
            <Button colorScheme="blue" onClick={loadQuestions}>
              Refresh
            </Button>
            <Button as={Link} href="/" variant="ghost" size="sm">
              Go Back Home
            </Button>
          </VStack>
        </Alert>
      </Container>
    )
  }

  const currentQuestion = questions[currentQuestionIndex]
  const isCorrect = selectedAnswer === currentQuestion.correct_answer
  const progressPercentage = ((currentQuestionIndex + 1) / questions.length) * 100

  return (
    <Box bg={useColorModeValue('gray.50', 'gray.900')} minH="100vh">
      <Container maxW="6xl" py={10}>
        <VStack spacing={8}>
          {/* Header */}
          <VStack spacing={4} textAlign="center">
            <Badge colorScheme="blue" variant="subtle" fontSize="sm" px={4} py={2} borderRadius="full">
              🎯 Live Demo with Real Questions
            </Badge>
            <Heading size="xl" color={useColorModeValue('gray.800', 'white')}>
              StudentMCQ Question Demo
            </Heading>
            <Text color="gray.600" fontSize="lg" maxW="3xl">
              Experience real questions scraped from UPSC, SSC, and IBPS examinations. 
              This demo showcases the actual data integration with your website.
            </Text>
          </VStack>

          {/* Stats Cards */}
          <SimpleGrid columns={{ base: 2, md: 4 }} spacing={6} w="full">
            <MotionCard
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <CardBody textAlign="center" p={6}>
                <Icon as={FiBookOpen} boxSize={8} color="blue.500" mb={2} />
                <Text fontSize="2xl" fontWeight="bold" color="blue.500">
                  {stats.total}
                </Text>
                <Text color="gray.600" fontSize="sm">Questions Loaded</Text>
              </CardBody>
            </MotionCard>

            <MotionCard
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <CardBody textAlign="center" p={6}>
                <Icon as={FiTarget} boxSize={8} color="green.500" mb={2} />
                <Text fontSize="2xl" fontWeight="bold" color="green.500">
                  {stats.subjects}
                </Text>
                <Text color="gray.600" fontSize="sm">Subjects</Text>
              </CardBody>
            </MotionCard>

            <MotionCard
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <CardBody textAlign="center" p={6}>
                <Icon as={FiUsers} boxSize={8} color="purple.500" mb={2} />
                <Text fontSize="2xl" fontWeight="bold" color="purple.500">
                  {stats.boards}
                </Text>
                <Text color="gray.600" fontSize="sm">Exam Boards</Text>
              </CardBody>
            </MotionCard>

            <MotionCard
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <CardBody textAlign="center" p={6}>
                <Icon as={FiAward} boxSize={8} color="orange.500" mb={2} />
                <Text fontSize="2xl" fontWeight="bold" color="orange.500">
                  {stats.totalMarks}
                </Text>
                <Text color="gray.600" fontSize="sm">Total Marks</Text>
              </CardBody>
            </MotionCard>
          </SimpleGrid>

          {/* Progress and Score */}
          <Card w="full">
            <CardBody>
              <VStack spacing={4}>
                <HStack justify="space-between" w="full">
                  <VStack align="start" spacing={1}>
                    <Text fontSize="sm" color="gray.600">Progress</Text>
                    <Text fontWeight="bold">
                      Question {currentQuestionIndex + 1} of {questions.length}
                    </Text>
                  </VStack>
                  <VStack align="end" spacing={1}>
                    <Text fontSize="sm" color="gray.600">Score</Text>
                    <Text fontWeight="bold" color={score.total > 0 ? 
                      (score.correct / score.total >= 0.7 ? 'green.500' : 
                       score.correct / score.total >= 0.5 ? 'orange.500' : 'red.500') 
                      : 'gray.600'}>
                      {score.correct}/{score.total} 
                      {score.total > 0 && ` (${Math.round((score.correct / score.total) * 100)}%)`}
                    </Text>
                  </VStack>
                </HStack>
                <Progress
                  value={progressPercentage}
                  size="lg"
                  colorScheme="blue"
                  borderRadius="full"
                  w="full"
                />
              </VStack>
            </CardBody>
          </Card>

          {/* Question Card */}
          <MotionCard
            w="full"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            key={currentQuestionIndex}
          >
            <CardBody p={8}>
              <VStack spacing={6} align="stretch">
                {/* Question Header */}
                <HStack justify="space-between" flexWrap="wrap" gap={2}>
                  <VStack align="start" spacing={1}>
                    <Text fontWeight="bold" fontSize="lg">
                      Question {currentQuestionIndex + 1}
                    </Text>
                    <Text fontSize="sm" color="gray.600">
                      Topic: {currentQuestion.topic || 'General'}
                    </Text>
                  </VStack>
                  <HStack spacing={2} flexWrap="wrap">
                    <Badge colorScheme="blue" variant="subtle">
                      {currentQuestion.exam_board}
                    </Badge>
                    <Badge colorScheme="green" variant="subtle">
                      {currentQuestion.subject?.replace('_', ' ')}
                    </Badge>
                    <Badge colorScheme="purple" variant="subtle">
                      {currentQuestion.difficulty_level}
                    </Badge>
                    <Badge colorScheme="orange" variant="subtle">
                      {currentQuestion.marks} marks
                    </Badge>
                  </HStack>
                </HStack>

                {/* Question Text */}
                <Text fontSize="lg" lineHeight="tall" fontWeight="medium">
                  {currentQuestion.question_text}
                </Text>

                {/* Options */}
                <VStack spacing={3} align="stretch">
                  {['A', 'B', 'C', 'D', 'E'].map(option => {
                    const optionText = currentQuestion[`option_${option.toLowerCase()}` as keyof Question]
                    if (!optionText) return null

                    let bgColor = useColorModeValue('gray.50', 'gray.700')
                    let borderColor = useColorModeValue('gray.200', 'gray.600')
                    let textColor = useColorModeValue('gray.800', 'gray.100')

                    if (showAnswer) {
                      if (option === currentQuestion.correct_answer) {
                        bgColor = useColorModeValue('green.50', 'green.900')
                        borderColor = 'green.500'
                        textColor = useColorModeValue('green.800', 'green.100')
                      } else if (option === selectedAnswer && selectedAnswer !== currentQuestion.correct_answer) {
                        bgColor = useColorModeValue('red.50', 'red.900')
                        borderColor = 'red.500'
                        textColor = useColorModeValue('red.800', 'red.100')
                      }
                    } else if (selectedAnswer === option) {
                      bgColor = useColorModeValue('blue.50', 'blue.900')
                      borderColor = 'blue.500'
                      textColor = useColorModeValue('blue.800', 'blue.100')
                    }

                    return (
                      <MotionBox
                        key={option}
                        whileHover={{ scale: showAnswer ? 1 : 1.02 }}
                        whileTap={{ scale: showAnswer ? 1 : 0.98 }}
                      >
                        <Box
                          as="button"
                          w="full"
                          p={4}
                          bg={bgColor}
                          border="2px solid"
                          borderColor={borderColor}
                          borderRadius="lg"
                          textAlign="left"
                          onClick={() => handleAnswerSelect(option)}
                          cursor={showAnswer ? 'default' : 'pointer'}
                          transition="all 0.2s"
                          _hover={!showAnswer ? {
                            borderColor: 'blue.400',
                            bg: useColorModeValue('blue.50', 'blue.900')
                          } : {}}
                          disabled={showAnswer}
                        >
                          <HStack spacing={4}>
                            <Flex
                              w={8}
                              h={8}
                              borderRadius="full"
                              bg={useColorModeValue('white', 'gray.800')}
                              align="center"
                              justify="center"
                              border="2px solid"
                              borderColor={borderColor}
                              fontWeight="bold"
                              fontSize="sm"
                              color={textColor}
                            >
                              {option}
                            </Flex>
                            <Text color={textColor} flex={1}>
                              {optionText}
                            </Text>
                            {showAnswer && option === currentQuestion.correct_answer && (
                              <Icon as={FiCheckCircle} color="green.500" boxSize={5} />
                            )}
                            {showAnswer && option === selectedAnswer && selectedAnswer !== currentQuestion.correct_answer && (
                              <Icon as={FiXCircle} color="red.500" boxSize={5} />
                            )}
                          </HStack>
                        </Box>
                      </MotionBox>
                    )
                  })}
                </VStack>

                {/* Answer Feedback */}
                {showAnswer && (
                  <MotionBox
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    transition={{ duration: 0.3 }}
                  >
                    <Box
                      p={6}
                      borderRadius="lg"
                      bg={isCorrect ? 
                        useColorModeValue('green.50', 'green.900') : 
                        useColorModeValue('red.50', 'red.900')
                      }
                      border="2px solid"
                      borderColor={isCorrect ? 'green.200' : 'red.200'}
                    >
                      <HStack spacing={3} mb={4}>
                        <Icon
                          as={isCorrect ? FiCheckCircle : FiXCircle}
                          color={isCorrect ? 'green.500' : 'red.500'}
                          boxSize={6}
                        />
                        <Text
                          fontWeight="bold"
                          color={isCorrect ? 'green.700' : 'red.700'}
                        >
                          {isCorrect ? 'Correct!' : `Incorrect. The correct answer is ${currentQuestion.correct_answer}`}
                        </Text>
                      </HStack>
                      {currentQuestion.explanation && (
                        <Box>
                          <Text fontWeight="semibold" mb={2} color="gray.700">
                            Explanation:
                          </Text>
                          <Text color="gray.700" lineHeight="tall">
                            {currentQuestion.explanation}
                          </Text>
                        </Box>
                      )}
                    </Box>
                  </MotionBox>
                )}

                {/* Navigation */}
                <HStack justify="space-between" pt={4}>
                  <Button
                    leftIcon={<Icon as={FiArrowLeft} />}
                    onClick={previousQuestion}
                    disabled={currentQuestionIndex === 0}
                    variant="outline"
                    colorScheme="gray"
                  >
                    Previous
                  </Button>

                  <HStack spacing={2}>
                    <Button
                      leftIcon={<Icon as={FiRefreshCw} />}
                      onClick={resetQuiz}
                      variant="ghost"
                      size="sm"
                      colorScheme="gray"
                    >
                      Reset
                    </Button>
                    <Button
                      as={Link}
                      href="/"
                      variant="ghost"
                      size="sm"
                      colorScheme="blue"
                    >
                      Back to Home
                    </Button>
                  </HStack>

                  <Button
                    rightIcon={<Icon as={FiArrowRight} />}
                    onClick={nextQuestion}
                    disabled={currentQuestionIndex === questions.length - 1}
                    colorScheme="blue"
                  >
                    Next
                  </Button>
                </HStack>
              </VStack>
            </CardBody>
          </MotionCard>

          {/* Final Score */}
          {currentQuestionIndex === questions.length - 1 && showAnswer && (
            <MotionCard
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              bg={useColorModeValue('blue.50', 'blue.900')}
              border="2px solid"
              borderColor="blue.200"
            >
              <CardBody textAlign="center" p={8}>
                <VStack spacing={4}>
                  <Icon as={FiTrendingUp} boxSize={12} color="blue.500" />
                  <Heading size="lg" color="blue.600">
                    Demo Complete! 🎉
                  </Heading>
                  <Text fontSize="lg">
                    Final Score: <strong>{score.correct}/{score.total}</strong> 
                    ({Math.round((score.correct / score.total) * 100)}%)
                  </Text>
                  <Text color="gray.600">
                    You've successfully tested the question integration! 
                    Your website now has real competitive exam questions.
                  </Text>
                  <HStack spacing={4} pt={4}>
                    <Button colorScheme="blue" onClick={resetQuiz}>
                      Try Again
                    </Button>
                    <Button as={Link} href="/" variant="outline">
                      Back to Home
                    </Button>
                  </HStack>
                </VStack>
              </CardBody>
            </MotionCard>
          )}
        </VStack>
      </Container>
    </Box>
  )
}