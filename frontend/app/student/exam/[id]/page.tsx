'use client'

import {
  Box,
  Container,
  Grid,
  VStack,
  HStack,
  Heading,
  Text,
  Button,
  Card,
  CardBody,
  Progress,
  Badge,
  Icon,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  useDisclosure,
  useToast,
  Spinner,
  Alert,
  AlertIcon,
  Flex,
  useColorModeValue,
  RadioGroup,
  Radio,
  Stack,
} from '@chakra-ui/react'
import { motion } from 'framer-motion'
import { useParams, useRouter } from 'next/navigation'
import { useState, useEffect, useCallback } from 'react'
import {
  FiFlag,
  FiSkipForward,
  FiSkipBack,
  FiSend,
  FiCheckCircle,
  FiXCircle,
} from 'react-icons/fi'
import { useAuth } from '@/hooks/useAuth'

const MotionBox = motion(Box)
const MotionCard = motion(Card)

interface Question {
  id: string
  statement: string
  marks: number
  negative_mark: number
  choices: {
    id: string
    text: string
  }[]
}

interface Attempt {
  id: string
  exam_id: string
  status: string
  started_at: string
  expires_at: string
  time_limit_minutes: number
  total_questions: number
  exam: {
    id: string
    name: string
    category: string
  }
  questions: Question[]
}

interface Answer {
  question_id: string
  selected_choice_id: string
}

export default function ExamPage() {
  const params = useParams()
  const router = useRouter()
  const toast = useToast()
  const { user, loading: authLoading } = useAuth()
  const { isOpen: isSubmitOpen, onOpen: onSubmitOpen, onClose: onSubmitClose } = useDisclosure()
  
  const [attempt, setAttempt] = useState<Attempt | null>(null)
  const [loading, setLoading] = useState(true)
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [flaggedQuestions, setFlaggedQuestions] = useState<Set<string>>(new Set())
  const [timeRemaining, setTimeRemaining] = useState<number>(0)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [autoSaving, setAutoSaving] = useState(false)
  // answer feedback per question: shows transient right/wrong animation
  const [answerFeedback, setAnswerFeedback] = useState<Record<string, { choiceId: string; isCorrect: boolean }>>({})

  const bgColor = useColorModeValue('gray.50', 'gray.900')
  const cardBg = useColorModeValue('white', 'gray.800')
  const examId = params.id as string

  // Start or resume attempt
  const initializeAttempt = useCallback(async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/attempts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ exam_id: examId })
      })

      const data = await response.json()
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to start attempt')
      }

      setAttempt(data.attempt)
      
      // Calculate time remaining
      const now = new Date()
      const expiresAt = new Date(data.attempt.expires_at)
      const remaining = Math.max(0, Math.floor((expiresAt.getTime() - now.getTime()) / 1000))
      setTimeRemaining(remaining)

    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message,
        status: 'error',
        duration: 5000,
      })
      router.push('/student/dashboard')
    } finally {
      setLoading(false)
    }
  }, [examId, router, toast])

  // Auto-save answer
  const saveAnswer = useCallback(async (questionId: string, choiceId: string) => {
    if (!attempt) return { is_correct: undefined as boolean | undefined }

    try {
      setAutoSaving(true)
      const response = await fetch(`/api/attempts/${attempt.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question_id: questionId,
          selected_choice_id: choiceId
        })
      })

      const data = await response.json().catch(() => ({}))
      if (!response.ok) {
        throw new Error(data?.error || 'Failed to save answer')
      }

      return { is_correct: data?.is_correct as boolean | undefined }
    } catch (error) {
      console.error('Auto-save failed:', error)
      return { is_correct: undefined as boolean | undefined }
    } finally {
      setAutoSaving(false)
    }
  }, [attempt])

  // Handle answer selection
  const handleAnswerSelect = useCallback((questionId: string, choiceId: string) => {
    setAnswers(prev => ({ ...prev, [questionId]: choiceId }))

    // Save immediately and use server correctness to animate feedback without revealing the correct option
    ;(async () => {
      const res = await saveAnswer(questionId, choiceId)
      if (typeof res.is_correct === 'boolean') {
        setAnswerFeedback(prev => ({ ...prev, [questionId]: { choiceId, isCorrect: res.is_correct! } }))
        // Clear feedback after 1.2s
        setTimeout(() => {
          setAnswerFeedback(prev => {
            const { [questionId]: _, ...rest } = prev
            return rest
          })
        }, 1200)
      }
    })()
  }, [saveAnswer])

  // Submit attempt
  const submitAttempt = async (forceSubmit = false) => {
    if (!attempt) return

    try {
      setIsSubmitting(true)
      
      const answersArray: Answer[] = Object.entries(answers).map(([questionId, choiceId]) => ({
        question_id: questionId,
        selected_choice_id: choiceId
      }))

      const response = await fetch(`/api/attempts/${attempt.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          answers: answersArray,
          force_submit: forceSubmit
        })
      })

      const data = await response.json()
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to submit attempt')
      }

      toast({
        title: 'Success',
        description: 'Exam submitted successfully!',
        status: 'success',
        duration: 3000,
      })

      router.push(`/student/results/${attempt.id}`)

    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message,
        status: 'error',
        duration: 5000,
      })
    } finally {
      setIsSubmitting(false)
      onSubmitClose()
    }
  }

  // Timer effect
  useEffect(() => {
    if (timeRemaining <= 0) return

    const interval = setInterval(() => {
      setTimeRemaining(prev => {
        if (prev <= 1) {
          // Time's up - auto submit
          submitAttempt(true)
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(interval)
  }, [timeRemaining, submitAttempt])

  // Initialize attempt on mount
  useEffect(() => {
    if (!authLoading && user) {
      initializeAttempt()
    }
  }, [authLoading, user, initializeAttempt])

  // Format time display
  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  if (authLoading || loading) {
    return (
      <Container maxW="7xl" py={8}>
        <Flex justify="center" align="center" minH="400px">
          <Spinner size="xl" color="blue.500" />
        </Flex>
      </Container>
    )
  }

  if (!attempt) {
    return (
      <Container maxW="md" py={16}>
        <Alert status="error" borderRadius="lg">
          <AlertIcon />
          <VStack align="start" spacing={1}>
            <Text fontWeight="medium">Unable to load exam</Text>
            <Text fontSize="sm">Please try again or contact support.</Text>
          </VStack>
        </Alert>
      </Container>
    )
  }

  const currentQuestion = attempt.questions[currentQuestionIndex]
  const answeredCount = Object.keys(answers).length
  const progressPercentage = (answeredCount / attempt.total_questions) * 100
  const isTimeRunningOut = timeRemaining < 300 // 5 minutes

  return (
    <Box bg={bgColor} minH="100vh">
      <Container maxW="7xl" py={4}>
        {/* Header */}
        <MotionBox
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          mb={6}
        >
          <Flex justify="space-between" align="center" mb={4}>
            <VStack align="start" spacing={1}>
              <Heading size="lg">{attempt.exam.name}</Heading>
              <Badge colorScheme="blue" variant="outline">
                {attempt.exam.category}
              </Badge>
            </VStack>
            
            <HStack spacing={6}>
              <VStack spacing={0}>
                <Text fontSize="sm" color="gray.500">Time Remaining</Text>
                <Text 
                  fontSize="xl" 
                  fontWeight="bold"
                  color={isTimeRunningOut ? 'red.500' : 'blue.500'}
                >
                  {formatTime(timeRemaining)}
                </Text>
              </VStack>
              
              <VStack spacing={0}>
                <Text fontSize="sm" color="gray.500">Progress</Text>
                <Text fontSize="xl" fontWeight="bold">
                  {answeredCount}/{attempt.total_questions}
                </Text>
              </VStack>
            </HStack>
          </Flex>

          <Progress 
            value={progressPercentage} 
            colorScheme="blue" 
            size="lg" 
            borderRadius="full"
            bg="gray.200"
          />
        </MotionBox>

        <Grid templateColumns={{ base: '1fr', lg: '1fr 300px' }} gap={6}>
          {/* Main Content */}
          <MotionCard bg={cardBg} shadow="card">
            <CardBody p={8}>
              <VStack spacing={6} align="stretch">
                {/* Question Header */}
                <HStack justify="space-between">
                  <HStack>
                    <Badge colorScheme="blue" px={3} py={1}>
                      Q{currentQuestionIndex + 1}
                    </Badge>
                    <Text fontSize="sm" color="gray.500">
                      Marks: {currentQuestion?.marks || 0} | Negative: {currentQuestion?.negative_mark || 0}
                    </Text>
                    {autoSaving && (
                      <Badge colorScheme="green" variant="outline">
                        Saving...
                      </Badge>
                    )}
                  </HStack>
                  
                  {currentQuestion && (
                    <Button
                      size="sm"
                      variant="ghost"
                      leftIcon={<Icon as={FiFlag} />}
                      colorScheme={flaggedQuestions.has(currentQuestion.id) ? 'orange' : 'gray'}
                      onClick={() => {
                        setFlaggedQuestions(prev => {
                          const next = new Set(prev)
                          if (next.has(currentQuestion.id)) {
                            next.delete(currentQuestion.id)
                          } else {
                            next.add(currentQuestion.id)
                          }
                          return next
                        })
                      }}
                    >
                      {flaggedQuestions.has(currentQuestion.id) ? 'Flagged' : 'Flag'}
                    </Button>
                  )}
                </HStack>

                {/* Question Statement */}
                {currentQuestion && (
                  <Box>
                    <Text fontSize="lg" lineHeight="tall">
                      {currentQuestion.statement}
                    </Text>
                  </Box>
                )}

                {/* Answer Choices */}
                {currentQuestion && (
                  <RadioGroup
                    value={answers[currentQuestion.id] || ''}
                    onChange={(value) => handleAnswerSelect(currentQuestion.id, value)}
                  >
                    <Stack spacing={4}>
{currentQuestion.choices.map((choice, index) => {
                      const selected = answers[currentQuestion.id] === choice.id
                      const feedback = answerFeedback[currentQuestion.id]
                      const isThisSelectedWithFeedback = feedback && feedback.choiceId === choice.id
                      const isCorrectSel = !!(isThisSelectedWithFeedback && feedback?.isCorrect)
                      const isWrongSel = !!(isThisSelectedWithFeedback && feedback && !feedback.isCorrect)

                      return (
                        <MotionBox
                          key={choice.id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={isWrongSel ? { x: [0, -10, 10, -6, 6, -3, 3, 0] } : { opacity: 1, x: 0, scale: isCorrectSel ? [1, 1.03, 1] : 1 }}
                          transition={{ delay: index * 0.06, duration: isWrongSel ? 0.5 : 0.3 }}
                        >
                          <Radio
                            value={choice.id}
                            size="lg"
                            colorScheme={isCorrectSel ? 'green' : isWrongSel ? 'red' : 'blue'}
                            p={4}
                            border="2px"
                            borderColor={isCorrectSel ? 'green.400' : isWrongSel ? 'red.400' : selected ? 'blue.400' : 'gray.200'}
                            bg={isCorrectSel ? 'green.50' : isWrongSel ? 'red.50' : selected ? 'blue.50' : 'transparent'}
                            borderRadius="lg"
                            _checked={{
                              borderColor: isCorrectSel ? 'green.500' : isWrongSel ? 'red.500' : 'blue.500',
                              bg: isCorrectSel ? 'green.50' : isWrongSel ? 'red.50' : 'blue.50'
                            }}
                            w="full"
                          >
                            <HStack w="full" justify="space-between">
                              <Text fontSize="md" ml={3}>
                                {choice.text}
                              </Text>
                              {isCorrectSel && <Icon as={FiCheckCircle} color="green.500" />}
                              {isWrongSel && <Icon as={FiXCircle} color="red.500" />}
                            </HStack>
                          </Radio>
                        </MotionBox>
                      )
                    })}
                    </Stack>
                  </RadioGroup>
                )}

                {/* Navigation */}
                <HStack justify="space-between" pt={6}>
                  <Button
                    leftIcon={<Icon as={FiSkipBack} />}
                    variant="outline"
                    onClick={() => setCurrentQuestionIndex(prev => Math.max(0, prev - 1))}
                    isDisabled={currentQuestionIndex === 0}
                  >
                    Previous
                  </Button>
                  
                  <HStack spacing={4}>
                    <Button
                      rightIcon={<Icon as={FiSkipForward} />}
                      variant="outline"
                      onClick={() => setCurrentQuestionIndex(prev => Math.min(attempt.total_questions - 1, prev + 1))}
                      isDisabled={currentQuestionIndex === attempt.total_questions - 1}
                    >
                      Next
                    </Button>
                    
                    <Button
                      leftIcon={<Icon as={FiSend} />}
                      colorScheme="green"
                      onClick={onSubmitOpen}
                    >
                      Submit Exam
                    </Button>
                  </HStack>
                </HStack>
              </VStack>
            </CardBody>
          </MotionCard>

          {/* Sidebar - Question Navigator */}
          <MotionBox
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <Card bg={cardBg} shadow="card" position="sticky" top={4}>
              <CardBody>
                <VStack spacing={4} align="stretch">
                  <Heading size="md">Questions</Heading>
                  
                  <Grid templateColumns="repeat(5, 1fr)" gap={2}>
                    {attempt.questions.map((question, index) => {
                      const isAnswered = answers[question.id]
                      const isFlagged = flaggedQuestions.has(question.id)
                      const isCurrent = index === currentQuestionIndex
                      
                      return (
                        <Button
                          key={question.id}
                          size="sm"
                          variant={isCurrent ? 'solid' : 'outline'}
                          colorScheme={
                            isCurrent ? 'blue' :
                            isAnswered ? 'green' :
                            isFlagged ? 'orange' : 'gray'
                          }
                          onClick={() => setCurrentQuestionIndex(index)}
                          position="relative"
                        >
                          {index + 1}
                          {isFlagged && (
                            <Icon
                              as={FiFlag}
                              position="absolute"
                              top="-2px"
                              right="-2px"
                              fontSize="xs"
                              color="orange.500"
                            />
                          )}
                        </Button>
                      )
                    })}
                  </Grid>

                  <VStack spacing={2} align="stretch" fontSize="sm">
                    <HStack>
                      <Box w={4} h={4} bg="green.500" borderRadius="sm" />
                      <Text>Answered ({answeredCount})</Text>
                    </HStack>
                    <HStack>
                      <Box w={4} h={4} bg="orange.500" borderRadius="sm" />
                      <Text>Flagged ({flaggedQuestions.size})</Text>
                    </HStack>
                    <HStack>
                      <Box w={4} h={4} bg="gray.300" borderRadius="sm" />
                      <Text>Not Answered ({attempt.total_questions - answeredCount})</Text>
                    </HStack>
                  </VStack>
                </VStack>
              </CardBody>
            </Card>
          </MotionBox>
        </Grid>

        {/* Submit Confirmation Modal */}
        <Modal isOpen={isSubmitOpen} onClose={onSubmitClose} size="md">
          <ModalOverlay />
          <ModalContent>
            <ModalHeader>Submit Exam</ModalHeader>
            <ModalBody>
              <VStack spacing={4} align="stretch">
                <Alert status="warning" borderRadius="lg">
                  <AlertIcon />
                  <VStack align="start" spacing={1}>
                    <Text fontWeight="medium">Are you sure you want to submit?</Text>
                    <Text fontSize="sm">You won't be able to change your answers after submission.</Text>
                  </VStack>
                </Alert>
                
                <VStack spacing={2} align="stretch">
                  <HStack justify="space-between">
                    <Text>Total Questions:</Text>
                    <Text fontWeight="bold">{attempt.total_questions}</Text>
                  </HStack>
                  <HStack justify="space-between">
                    <Text>Answered:</Text>
                    <Text fontWeight="bold" color="green.500">{answeredCount}</Text>
                  </HStack>
                  <HStack justify="space-between">
                    <Text>Not Answered:</Text>
                    <Text fontWeight="bold" color="red.500">{attempt.total_questions - answeredCount}</Text>
                  </HStack>
                  <HStack justify="space-between">
                    <Text>Flagged:</Text>
                    <Text fontWeight="bold" color="orange.500">{flaggedQuestions.size}</Text>
                  </HStack>
                </VStack>
              </VStack>
            </ModalBody>
            <ModalFooter>
              <Button variant="ghost" mr={3} onClick={onSubmitClose}>
                Cancel
              </Button>
              <Button 
                colorScheme="green" 
                onClick={() => submitAttempt()}
                isLoading={isSubmitting}
                loadingText="Submitting..."
              >
                Submit Exam
              </Button>
            </ModalFooter>
          </ModalContent>
        </Modal>
      </Container>
    </Box>
  )
}