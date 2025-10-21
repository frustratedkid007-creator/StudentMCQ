'use client'

import {
  Box,
  Container,
  VStack,
  Heading,
  Text,
  FormControl,
  FormLabel,
  Input,
  Button,
  Link,
  Alert,
  AlertIcon,
  useColorModeValue,
  Icon,
} from '@chakra-ui/react'
import { motion } from 'framer-motion'
import NextLink from 'next/link'
import { useState } from 'react'
import { FiMail, FiArrowLeft } from 'react-icons/fi'
import { useAuth } from '@/hooks/useAuth'

const MotionBox = motion(Box)
const MotionVStack = motion(VStack)

const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5 }
}

const staggerContainer = {
  animate: {
    transition: {
      staggerChildren: 0.1
    }
  }
}

export default function ResetPasswordPage() {
  const { resetPassword } = useAuth()
  const [email, setEmail] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const bgColor = useColorModeValue('gray.50', 'gray.900')
  const cardBg = useColorModeValue('white', 'gray.800')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setError(null)
    setSuccess(null)

    if (!email.trim()) {
      setError('Email is required')
      setIsSubmitting(false)
      return
    }

    try {
      await resetPassword(email)
      setSuccess('Password reset instructions have been sent to your email.')
    } catch (error: any) {
      setError(error.message || 'Failed to send reset email')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Box bg={bgColor} minH="100vh" py={12}>
      <Container maxW="md">
        <MotionVStack
          spacing={8}
          initial="initial"
          animate="animate"
          variants={staggerContainer}
        >
          {/* Header */}
          <MotionBox variants={fadeInUp} textAlign="center">
            <Icon as={FiMail} boxSize={16} color="blue.500" mb={4} />
            <Heading size="xl" mb={2}>
              Reset Your Password
            </Heading>
            <Text color="gray.600" fontSize="lg">
              Enter your email and we'll send you instructions to reset your password
            </Text>
          </MotionBox>

          {/* Reset Form */}
          <MotionBox
            variants={fadeInUp}
            w="full"
            bg={cardBg}
            p={8}
            borderRadius="xl"
            shadow="card"
          >
            {error && (
              <Alert status="error" mb={6} borderRadius="lg">
                <AlertIcon />
                <Text fontSize="sm">{error}</Text>
              </Alert>
            )}

            {success && (
              <Alert status="success" mb={6} borderRadius="lg">
                <AlertIcon />
                <Text fontSize="sm">{success}</Text>
              </Alert>
            )}

            <VStack spacing={6}>
              <VStack as="form" spacing={5} w="full" onSubmit={handleSubmit}>
                <FormControl isRequired>
                  <FormLabel>Email Address</FormLabel>
                  <Input
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value)
                      setError(null)
                      setSuccess(null)
                    }}
                    placeholder="Enter your email address"
                    size="lg"
                    bg={useColorModeValue('gray.50', 'gray.700')}
                    border="none"
                    _focus={{ bg: useColorModeValue('white', 'gray.600') }}
                  />
                </FormControl>

                <Button
                  type="submit"
                  colorScheme="blue"
                  size="lg"
                  w="full"
                  isLoading={isSubmitting}
                  loadingText="Sending..."
                  _hover={{ transform: 'translateY(-1px)' }}
                  transition="all 0.2s"
                >
                  Send Reset Instructions
                </Button>
              </VStack>

              <Link
                as={NextLink}
                href="/auth/signin"
                color="blue.500"
                fontWeight="medium"
                _hover={{ textDecoration: 'underline' }}
                display="flex"
                alignItems="center"
                gap={2}
              >
                <Icon as={FiArrowLeft} />
                Back to Sign In
              </Link>
            </VStack>
          </MotionBox>

          {/* Help Text */}
          <MotionBox variants={fadeInUp} textAlign="center">
            <Text color="gray.500" fontSize="sm">
              Remember your password?{' '}
              <Link
                as={NextLink}
                href="/auth/signin"
                color="blue.500"
                fontWeight="medium"
                _hover={{ textDecoration: 'underline' }}
              >
                Sign in instead
              </Link>
            </Text>
          </MotionBox>
        </MotionVStack>
      </Container>
    </Box>
  )
}