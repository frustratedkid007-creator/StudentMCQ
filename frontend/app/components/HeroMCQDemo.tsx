"use client"

import React, { useEffect, useMemo, useState } from 'react'
import {
  Box,
  VStack,
  HStack,
  Text,
  Badge,
  Progress,
  Button,
  Icon,
  useColorModeValue,
  Card,
  CardBody,
  Flex,
} from '@chakra-ui/react'
import { motion } from 'framer-motion'
import { createSupabaseClient } from '@/lib/supabase'
import { FiCheckCircle, FiXCircle, FiArrowLeft, FiArrowRight } from 'react-icons/fi'

const MotionBox = motion(Box)

interface FlatQuestion {
  id: string
  exam_board: string
  subject: string
  question_text: string
  option_a: string
  option_b: string
  option_c: string
  option_d: string
  option_e?: string | null
  correct_answer: 'A' | 'B' | 'C' | 'D' | 'E'
  explanation?: string | null
  difficulty_level?: string | null
  marks?: number | null
  topic?: string | null
}

export default function HeroMCQDemo() {
  const [questions, setQuestions] = useState<FlatQuestion[]>([])
  const [idx, setIdx] = useState(0)
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState<string | null>(null)
  const [showFeedback, setShowFeedback] = useState(false)
  const [shakeKey, setShakeKey] = useState(0)

  const cardBg = useColorModeValue('white', 'gray.900')

  useEffect(() => {
    const load = async () => {
      try {
        const supabase = createSupabaseClient()
        const { data, error } = await supabase
          .from('questions')
          .select(
            'id, exam_board, subject, question_text, option_a, option_b, option_c, option_d, option_e, correct_answer, explanation, difficulty_level, marks, topic'
          )
          .limit(10)
        if (error) throw error
        const shuffled = (data || []).sort(() => Math.random() - 0.5)
        setQuestions(shuffled as FlatQuestion[])
      } catch (e) {
        // keep silent on homepage
        setQuestions([])
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  useEffect(() => {
    // reset selection on question change
    setSelected(null)
    setShowFeedback(false)
  }, [idx])

  const current = questions[idx]
  const options = useMemo(() => {
    if (!current) return [] as { key: string; text: string }[]
    const map: Record<string, string | null | undefined> = {
      A: current.option_a,
      B: current.option_b,
      C: current.option_c,
      D: current.option_d,
      E: current.option_e,
    }
    return (Object.entries(map)
      .filter(([, v]) => !!v)
      .map(([k, v]) => ({ key: k, text: v as string })))
  }, [current])

  const isCorrect = selected ? selected === current?.correct_answer : undefined
  const progress = questions.length ? ((idx + 1) / questions.length) * 100 : 0

  const handleSelect = (opt: string) => {
    if (showFeedback) return
    setSelected(opt)
    setShowFeedback(true)
    if (opt !== current?.correct_answer) {
      // trigger shake animation rerun
      setShakeKey((k) => k + 1)
    }
  }

  const next = () => {
    if (idx < questions.length - 1) setIdx((i) => i + 1)
  }
  const prev = () => {
    if (idx > 0) setIdx((i) => i - 1)
  }

  return (
    <Card bg={cardBg} shadow="xl" borderRadius="3xl" p={0}>
      <CardBody p={6}>
        <VStack spacing={5} align="stretch">
          <HStack justify="space-between">
            <Text fontWeight="bold">MCQ Practice Demo</Text>
            {current?.exam_board && (
              <Badge colorScheme="blue">{current.exam_board}</Badge>
            )}
          </HStack>

          {/* Progress */}
          <VStack spacing={1} align="stretch">
            <HStack justify="space-between">
              <Text fontSize="sm" color="gray.500">
                Question {Math.min(idx + 1, questions.length || 1)} of {questions.length || 1}
              </Text>
              {!!current?.marks && (
                <Text fontSize="sm" color="green.600" fontWeight="medium">
                  +{current.marks} Points
                </Text>
              )}
            </HStack>
            <Progress value={progress} size="sm" colorScheme="blue" borderRadius="full" />
          </VStack>

          {/* Question */}
          <Text fontSize="md" fontWeight="medium">
            {loading ? 'Loading question…' : current?.question_text || 'No questions found.'}
          </Text>

          {/* Options */}
          <VStack spacing={3} align="stretch">
            {options.map(({ key, text }) => {
              const selectedThis = selected === key
              const showAsRight = showFeedback && selectedThis && isCorrect
              const showAsWrong = showFeedback && selectedThis && isCorrect === false
              return (
                <MotionBox
                  key={`${key}-${shakeKey}-${idx}`}
                  initial={{ opacity: 0, x: -12 }}
                  animate={showAsWrong ? { x: [0, -10, 10, -6, 6, -3, 3, 0] } : { opacity: 1, x: 0, scale: showAsRight ? [1, 1.03, 1] : 1 }}
                  transition={{ duration: showAsWrong ? 0.5 : 0.25 }}
                >
                  <Box
                    as="button"
                    w="full"
                    textAlign="left"
                    p={3.5}
                    borderWidth="2px"
                    borderRadius="lg"
                    onClick={() => handleSelect(key)}
                    bg={showAsRight ? 'green.50' : showAsWrong ? 'red.50' : selectedThis ? 'blue.50' : useColorModeValue('white', 'gray.800')}
                    borderColor={showAsRight ? 'green.400' : showAsWrong ? 'red.400' : selectedThis ? 'blue.400' : useColorModeValue('gray.200', 'gray.700')}
                    _hover={!showFeedback ? { bg: useColorModeValue('blue.50', 'blue.900'), borderColor: 'blue.300' } : {}}
                    disabled={loading || !current}
                  >
                    <HStack>
                      <Flex
                        w={7}
                        h={7}
                        borderRadius="full"
                        align="center"
                        justify="center"
                        borderWidth="2px"
                        borderColor={showAsRight ? 'green.400' : showAsWrong ? 'red.400' : useColorModeValue('gray.200', 'gray.600')}
                        bg={useColorModeValue('white', 'gray.900')}
                        fontWeight="bold"
                        fontSize="sm"
                      >
                        {key}
                      </Flex>
                      <Text flex={1}>{text}</Text>
                      {showAsRight && <Icon as={FiCheckCircle} color="green.500" />}
                      {showAsWrong && <Icon as={FiXCircle} color="red.500" />}
                    </HStack>
                  </Box>
                </MotionBox>
              )
            })}
          </VStack>

          {/* Navigation */}
          <HStack justify="space-between" pt={2}>
            <Button
              leftIcon={<Icon as={FiArrowLeft} />}
              onClick={prev}
              isDisabled={idx === 0 || loading}
              variant="outline"
              size="sm"
            >
              Previous
            </Button>
            <Button
              rightIcon={<Icon as={FiArrowRight} />}
              onClick={next}
              isDisabled={idx >= questions.length - 1 || loading}
              colorScheme="blue"
              size="sm"
            >
              Next
            </Button>
          </HStack>
        </VStack>
      </CardBody>
    </Card>
  )
}