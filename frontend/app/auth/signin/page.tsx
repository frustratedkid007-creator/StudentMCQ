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

export default function SignInPage() {
  const router = useRouter()
  const { signIn, signInWithProvider, user, loading } = useAuth()
  const [showPassword, setShowPassword] = useState(false)
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false,
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const bgColor = useColorModeValue('gray.50', 'gray.900')
  const cardBg = useColorModeValue('white', 'gray.800')

  // Redirect if already signed in
  useEffect(() => {
    if (user && !loading) {
      const redirectTo = new URLSearchParams(window.location.search).get('redirect') || '/student/dashboard'
      router.push(redirectTo)
    }
  }, [user, loading, router])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
    setError(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setError(null)

    try {
      await signIn(formData.email, formData.password)
      // Redirect will happen via useEffect when user state updates
    } catch (error: any) {
      setError(error.message || 'Failed to sign in')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleProviderSignIn = async (provider: 'google' | 'github') => {
    setError(null)
    try {
      await signInWithProvider(provider)
    } catch (error: any) {
      setError(error.message || `Failed to sign in with ${provider}`)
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
              Welcome Back
            </Heading>
            <Text color="gray.600" fontSize="lg">
              Sign in to continue your learning journey
            </Text>
          </MotionBox>

          {/* Sign In Form */}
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

            <VStack spacing={6}>
              {/* Social Sign In */}
              <VStack spacing={4} w="full">
                <Button
                  variant="outline"
                  size="lg"
                  w="full"
                  leftIcon={<FaGoogle />}
                  onClick={() => handleProviderSignIn('google')}
                  _hover={{ bg: 'gray.50' }}
                >
                  Continue with Google
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  w="full"
                  leftIcon={<FaGithub />}
                  onClick={() => handleProviderSignIn('github')}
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

              {/* Email/Password Form */}
              <VStack as="form" spacing={5} w="full" onSubmit={handleSubmit}>
                <FormControl isRequired>
                  <FormLabel>Email</FormLabel>
                  <InputGroup>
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
                  </InputGroup>
                </FormControl>

                <FormControl isRequired>
                  <FormLabel>Password</FormLabel>
                  <InputGroup>
                    <Input
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      value={formData.password}
                      onChange={handleInputChange}
                      placeholder="Enter your password"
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

                <HStack justify="space-between" w="full">
                  <Checkbox
                    name="rememberMe"
                    isChecked={formData.rememberMe}
                    onChange={handleInputChange}
                    colorScheme="blue"
                  >
                    Remember me
                  </Checkbox>
                  <Link
                    as={NextLink}
                    href="/auth/reset-password"
                    color="blue.500"
                    fontSize="sm"
                    _hover={{ textDecoration: 'underline' }}
                  >
                    Forgot password?
                  </Link>
                </HStack>

                <Button
                  type="submit"
                  colorScheme="blue"
                  size="lg"
                  w="full"
                  isLoading={isSubmitting}
                  loadingText="Signing in..."
                  _hover={{ transform: 'translateY(-1px)' }}
                  transition="all 0.2s"
                >
                  Sign In
                </Button>
              </VStack>

              <Text textAlign="center" color="gray.600">
                Don't have an account?{' '}
                <Link
                  as={NextLink}
                  href="/auth/signup"
                  color="blue.500"
                  fontWeight="medium"
                  _hover={{ textDecoration: 'underline' }}
                >
                  Sign up here
                </Link>
              </Text>
            </VStack>
          </MotionBox>
        </MotionVStack>
      </Container>
    </Box>
  )
}