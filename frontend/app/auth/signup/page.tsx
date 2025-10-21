'use client'

import {
  Box,
  Container,
  VStack,
  HStack,
  Heading,
  Text,
  FormControl,
  FormLabel,
  Input,
  Button,
  Link,
  Alert,
  AlertIcon,
  Divider,
  useColorModeValue,
  InputGroup,
  InputRightElement,
  IconButton,
  Select,
  Textarea,
  Checkbox,
} from '@chakra-ui/react'
import { motion } from 'framer-motion'
import NextLink from 'next/link'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { FiEye, FiEyeOff } from 'react-icons/fi'
import { FaGoogle, FaGithub } from 'react-icons/fa'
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

interface SignUpFormData {
  fullName: string
  email: string
  password: string
  confirmPassword: string
  role: 'student' | 'instructor' | ''
  bio: string
  agreeToTerms: boolean
  subscribeToNewsletter: boolean
}

export default function SignUpPage() {
  const router = useRouter()
  const { signUp, signInWithProvider, user, loading } = useAuth()
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [formData, setFormData] = useState<SignUpFormData>({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: '',
    bio: '',
    agreeToTerms: false,
    subscribeToNewsletter: true,
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const bgColor = useColorModeValue('gray.50', 'gray.900')
  const cardBg = useColorModeValue('white', 'gray.800')

  // Redirect if already signed in
  useEffect(() => {
    if (user && !loading) {
      router.push('/student/dashboard')
    }
  }, [user, loading, router])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target
    const checked = (e.target as HTMLInputElement).checked
    
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
    setError(null)
    setSuccess(null)
  }

  const validateForm = (): string | null => {
    if (!formData.fullName.trim()) return 'Full name is required'
    if (!formData.email.trim()) return 'Email is required'
    if (!formData.password) return 'Password is required'
    if (formData.password.length < 8) return 'Password must be at least 8 characters'
    if (formData.password !== formData.confirmPassword) return 'Passwords do not match'
    if (!formData.role) return 'Please select a role'
    if (!formData.agreeToTerms) return 'You must agree to the terms and conditions'
    return null
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setError(null)
    setSuccess(null)

    const validationError = validateForm()
    if (validationError) {
      setError(validationError)
      setIsSubmitting(false)
      return
    }

    try {
      await signUp(formData.email, formData.password, {
        full_name: formData.fullName,
        role: formData.role,
        bio: formData.bio || null,
        subscribe_to_newsletter: formData.subscribeToNewsletter,
      })
      
      setSuccess('Account created successfully! Please check your email for verification.')
      
      // Redirect after a short delay
      setTimeout(() => {
        router.push('/auth/verify-email')
      }, 2000)
      
    } catch (error: any) {
      setError(error.message || 'Failed to create account')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleProviderSignUp = async (provider: 'google' | 'github') => {
    setError(null)
    try {
      await signInWithProvider(provider)
    } catch (error: any) {
      setError(error.message || `Failed to sign up with ${provider}`)
    }
  }

  if (loading) {
    return null // Show nothing while checking auth state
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
            <Heading size="xl" mb={2}>
              Create Your Account
            </Heading>
            <Text color="gray.600" fontSize="lg">
              Join thousands of learners preparing for success
            </Text>
          </MotionBox>

          {/* Sign Up Form */}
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
              {/* Social Sign Up */}
              <VStack spacing={4} w="full">
                <Button
                  variant="outline"
                  size="lg"
                  w="full"
                  leftIcon={<FaGoogle />}
                  onClick={() => handleProviderSignUp('google')}
                  _hover={{ bg: 'gray.50' }}
                >
                  Continue with Google
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  w="full"
                  leftIcon={<FaGithub />}
                  onClick={() => handleProviderSignUp('github')}
                  _hover={{ bg: 'gray.50' }}
                >
                  Continue with GitHub
                </Button>
              </VStack>

              <HStack w="full">
                <Divider />
                <Text fontSize="sm" color="gray.500" px={3}>
                  OR
                </Text>
                <Divider />
              </HStack>

              {/* Registration Form */}
              <VStack as="form" spacing={5} w="full" onSubmit={handleSubmit}>
                <FormControl isRequired>
                  <FormLabel>Full Name</FormLabel>
                  <Input
                    name="fullName"
                    type="text"
                    value={formData.fullName}
                    onChange={handleInputChange}
                    placeholder="Enter your full name"
                    size="lg"
                    bg={useColorModeValue('gray.50', 'gray.700')}
                    border="none"
                    _focus={{ bg: useColorModeValue('white', 'gray.600') }}
                  />
                </FormControl>

                <FormControl isRequired>
                  <FormLabel>Email</FormLabel>
                  <Input
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    placeholder="Enter your email"
                    size="lg"
                    bg={useColorModeValue('gray.50', 'gray.700')}
                    border="none"
                    _focus={{ bg: useColorModeValue('white', 'gray.600') }}
                  />
                </FormControl>

                <FormControl isRequired>
                  <FormLabel>Role</FormLabel>
                  <Select
                    name="role"
                    value={formData.role}
                    onChange={handleInputChange}
                    placeholder="Select your role"
                    size="lg"
                    bg={useColorModeValue('gray.50', 'gray.700')}
                    border="none"
                    _focus={{ bg: useColorModeValue('white', 'gray.600') }}
                  >
                    <option value="student">Student - I want to take exams</option>
                    <option value="instructor">Instructor - I want to create content</option>
                  </Select>
                </FormControl>

                <FormControl>
                  <FormLabel>Bio (Optional)</FormLabel>
                  <Textarea
                    name="bio"
                    value={formData.bio}
                    onChange={handleInputChange}
                    placeholder="Tell us a little about yourself..."
                    size="lg"
                    bg={useColorModeValue('gray.50', 'gray.700')}
                    border="none"
                    _focus={{ bg: useColorModeValue('white', 'gray.600') }}
                    resize="none"
                    rows={3}
                  />
                </FormControl>

                <FormControl isRequired>
                  <FormLabel>Password</FormLabel>
                  <InputGroup>
                    <Input
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      value={formData.password}
                      onChange={handleInputChange}
                      placeholder="Create a strong password"
                      size="lg"
                      bg={useColorModeValue('gray.50', 'gray.700')}
                      border="none"
                      _focus={{ bg: useColorModeValue('white', 'gray.600') }}
                    />
                    <InputRightElement h="full">
                      <IconButton
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        icon={showPassword ? <FiEyeOff /> : <FiEye />}
                        variant="ghost"
                        onClick={() => setShowPassword(!showPassword)}
                      />
                    </InputRightElement>
                  </InputGroup>
                </FormControl>

                <FormControl isRequired>
                  <FormLabel>Confirm Password</FormLabel>
                  <InputGroup>
                    <Input
                      name="confirmPassword"
                      type={showConfirmPassword ? 'text' : 'password'}
                      value={formData.confirmPassword}
                      onChange={handleInputChange}
                      placeholder="Confirm your password"
                      size="lg"
                      bg={useColorModeValue('gray.50', 'gray.700')}
                      border="none"
                      _focus={{ bg: useColorModeValue('white', 'gray.600') }}
                    />
                    <InputRightElement h="full">
                      <IconButton
                        aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                        icon={showConfirmPassword ? <FiEyeOff /> : <FiEye />}
                        variant="ghost"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      />
                    </InputRightElement>
                  </InputGroup>
                </FormControl>

                <VStack spacing={3} align="stretch" w="full">
                  <Checkbox
                    name="agreeToTerms"
                    isChecked={formData.agreeToTerms}
                    onChange={handleInputChange}
                    colorScheme="blue"
                  >
                    <Text fontSize="sm">
                      I agree to the{' '}
                      <Link as={NextLink} href="/terms" color="blue.500" textDecoration="underline">
                        Terms of Service
                      </Link>{' '}
                      and{' '}
                      <Link as={NextLink} href="/privacy" color="blue.500" textDecoration="underline">
                        Privacy Policy
                      </Link>
                    </Text>
                  </Checkbox>

                  <Checkbox
                    name="subscribeToNewsletter"
                    isChecked={formData.subscribeToNewsletter}
                    onChange={handleInputChange}
                    colorScheme="blue"
                  >
                    <Text fontSize="sm" color="gray.600">
                      Subscribe to our newsletter for updates and study tips
                    </Text>
                  </Checkbox>
                </VStack>

                <Button
                  type="submit"
                  colorScheme="blue"
                  size="lg"
                  w="full"
                  isLoading={isSubmitting}
                  loadingText="Creating account..."
                  _hover={{ transform: 'translateY(-1px)' }}
                  transition="all 0.2s"
                >
                  Create Account
                </Button>
              </VStack>

              <Text textAlign="center" color="gray.600">
                Already have an account?{' '}
                <Link
                  as={NextLink}
                  href="/auth/signin"
                  color="blue.500"
                  fontWeight="medium"
                  _hover={{ textDecoration: 'underline' }}
                >
                  Sign in here
                </Link>
              </Text>
            </VStack>
          </MotionBox>
        </MotionVStack>
      </Container>
    </Box>
  )
}