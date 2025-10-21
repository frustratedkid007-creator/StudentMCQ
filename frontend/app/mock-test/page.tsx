'use client'

import { useEffect, useMemo, useState } from 'react'
import {
  Box,
  Container,
  Heading,
  Text,
  VStack,
  HStack,
  Card,
  CardBody,
  RadioGroup,
  Radio,
  Stack,
  Button,
  Badge,
  Progress,
  Icon,
  Divider,
  useToast,
  useColorModeValue,
} from '@chakra-ui/react'
import { motion } from 'framer-motion'
import { createSupabaseClient } from '@/lib/supabase'
import { FiCheckCircle, FiXCircle } from 'react-icons/fi'

const MotionBox = motion(Box)

interface Choice {
  id: string
  text: string
  is_correct: boolean
}

interface QuizQuestion {
  id: string
  statement: string
  marks: number | null
  difficulty: string | null
  explanation?: string | null
  choices: Choice[]
}

export default function MockTestPage() {
  const [questions, setQuestions] = useState<QuizQuestion[]>([])
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(true)
  const [submitted, setSubmitted] = useState(false)
  const [score, setScore] = useState({ correct: 0, total: 0 })
  const toast = useToast()

  const cardBg = useColorModeValue('white', 'gray.800')

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true)
        const supabase = createSupabaseClient()
        const { data, error } = await supabase
          .from('questions')
          .select(`
            id, statement, explanation, difficulty, marks,
            question_choices(id, choice_text, is_correct, display_order, explanation)
          `)
          .eq('status', 'published')
          .limit(20)
        if (error) throw error

        const normalized: QuizQuestion[] = (data || []).map((q: any) => {
          const sorted = (q.question_choices || [])
            .sort((a: any, b: any) => (a.display_order ?? 0) - (b.display_order ?? 0))
            .slice(0, 4)
          return {
            id: q.id,
            statement: q.statement,
            marks: q.marks ?? null,
            difficulty: q.difficulty ?? null,
            explanation: q.explanation ?? null,
            choices: sorted.map((c: any) => ({ id: c.id, text: c.choice_text, is_correct: c.is_correct })),
          }
        }).filter((q: QuizQuestion) => q.choices.length >= 2)

        setQuestions(normalized)
      } catch (e: any) {
        toast({ title: 'Failed to load questions', description: e.message, status: 'error' })
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [toast])

  const summary = useMemo(() => {
    if (!submitted) return null
    const total = questions.length
    let correct = 0
    questions.forEach((q) => {
      const chosenId = answers[q.id]
      const correctChoice = q.choices.find((c) => c.is_correct)
      if (chosenId && correctChoice && chosenId === correctChoice.id) correct++
    })
    return { correct, total, percentage: total ? Math.round((correct / total) * 100) : 0 }
  }, [submitted, answers, questions])

  const handleSubmit = () => {
    if (questions.length === 0) return
    setSubmitted(true)
    const total = questions.length
    let correct = 0
    questions.forEach((q) => {
      const chosenId = answers[q.id]
      const correctChoice = q.choices.find((c) => c.is_correct)
      if (chosenId && correctChoice && chosenId === correctChoice.id) correct++
    })
    setScore({ correct, total })
    toast({ title: 'Test submitted', description: `Score: ${correct}/${total}`, status: 'success' })
  }

  const reset = () => {
    setSubmitted(false)
    setAnswers({})
    setScore({ correct: 0, total: 0 })
  }

  return (
    <Box bg={useColorModeValue('gray.50', 'gray.900')} minH="100vh" py={8}>
      <Container maxW="6xl">
        <VStack align="stretch" spacing={6}>
          <Heading size="lg">Sample Mock Test</Heading>

          {/* Header summary */}
          <Card bg={cardBg} shadow="card">
            <CardBody>
              <VStack align="stretch" spacing={3}>
                <HStack justify="space-between">
                  <Text color="gray.600">Questions loaded</Text>
                  <Badge colorScheme="blue">{questions.length}</Badge>
                </HStack>
                <Progress
                  value={Object.keys(answers).length && questions.length ? (Object.keys(answers).length / questions.length) * 100 : 0}
                  size="sm"
                  colorScheme="blue"
                  borderRadius="full"
                />
                {submitted && summary && (
                  <HStack justify="space-between">
                    <Text fontWeight="bold">Score</Text>
                    <Text fontWeight="bold" color={summary.percentage >= 60 ? 'green.500' : 'orange.500'}>
                      {score.correct}/{score.total} ({summary.percentage}%)
                    </Text>
                  </HStack>
                )}
                <HStack spacing={3} pt={2}>
                  {!submitted ? (
                    <Button colorScheme="green" onClick={handleSubmit} isDisabled={questions.length === 0 || loading}>
                      Submit Answers
                    </Button>
                  ) : (
                    <Button variant="outline" onClick={reset}>Reset</Button>
                  )}
                </HStack>
              </VStack>
            </CardBody>
          </Card>

          {/* Questions list */}
          <VStack align="stretch" spacing={4}>
            {loading && (
              <Card bg={cardBg}><CardBody><Text>Loading questions…</Text></CardBody></Card>
            )}
            {!loading && questions.length === 0 && (
              <Card bg={cardBg}><CardBody><Text>No questions found.</Text></CardBody></Card>
            )}

            {questions.map((q, qi) => {
              const selected = answers[q.id]
              const reveal = submitted
              return (
                <MotionBox
                  key={q.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2, delay: qi * 0.02 }}
                >
                  <Card bg={cardBg} shadow="card">
                    <CardBody>
                      <VStack align="stretch" spacing={4}>
                        <HStack justify="space-between">
                          <HStack>
                            <Badge colorScheme="blue" px={3} py={1}>Q{qi + 1}</Badge>
                            {q.difficulty && (
                              <Badge variant="outline" colorScheme="purple">{q.difficulty}</Badge>
                            )}
                          </HStack>
                          {typeof q.marks === 'number' && <Badge colorScheme="green" variant="subtle">+{q.marks} marks</Badge>}
                        </HStack>

                        <Text fontWeight="medium">{q.statement}</Text>

                        <RadioGroup
                          onChange={(val) => !submitted && setAnswers((p) => ({ ...p, [q.id]: val }))}
                          value={selected || ''}
                        >
                          <Stack spacing={3}>
                            {q.choices.map((c, idx) => {
                              const letter = String.fromCharCode(65 + idx)
                              const chosen = selected === c.id
                              const right = reveal && c.is_correct
                              const wrong = reveal && chosen && !c.is_correct
                              return (
                                <Box
                                  key={c.id}
                                  borderWidth="2px"
                                  borderRadius="lg"
                                  p={3}
                                  bg={right ? 'green.50' : wrong ? 'red.50' : chosen ? 'blue.50' : 'transparent'}
                                  borderColor={right ? 'green.400' : wrong ? 'red.400' : chosen ? 'blue.400' : 'gray.200'}
                                >
                                  <HStack justify="space-between">
                                    <Radio value={c.id} isDisabled={submitted} size="lg" colorScheme={right ? 'green' : wrong ? 'red' : 'blue'}>
                                      <Text ml={2}>{letter}. {c.text}</Text>
                                    </Radio>
                                    {right && <Icon as={FiCheckCircle} color="green.500" />}
                                    {wrong && <Icon as={FiXCircle} color="red.500" />}
                                  </HStack>
                                </Box>
                              )
                            })}
                          </Stack>
                        </RadioGroup>

                        {reveal && (
                          <Box borderWidth="1px" borderRadius="md" p={3} bg={useColorModeValue('gray.50','gray.700')}>
                            <Text fontWeight="semibold">Explanation</Text>
                            <Divider my={2} />
                            <Text>
                              {q.explanation || q.choices.find((c) => c.is_correct) ? 'The correct option is highlighted above.' : '—'}
                            </Text>
                          </Box>
                        )}
                      </VStack>
                    </CardBody>
                  </Card>
                </MotionBox>
              )
            })}
          </VStack>
        </VStack>
      </Container>
    </Box>
  )
}
