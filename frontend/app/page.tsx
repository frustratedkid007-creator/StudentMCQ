'use client'

import {
  Box,
  Container,
  Heading,
  Text,
  Button,
  VStack,
  HStack,
  Grid,
  Card,
  CardBody,
  Badge,
  Icon,
  Flex,
  useColorModeValue,
  SimpleGrid,
  Stat,
  StatLabel,
  StatNumber,
  StatHelpText,
  StatArrow,
  Avatar,
  AvatarGroup,
} from '@chakra-ui/react'
import { motion, useInView } from 'framer-motion'
import { useRef } from 'react'
import Link from 'next/link'
import HeroMCQDemo from './components/HeroMCQDemo'
import {
  FiBookOpen,
  FiTrendingUp,
  FiAward,
  FiUsers,
  FiZap,
  FiTarget,
  FiPlay,
  FiArrowRight,
  FiStar,
} from 'react-icons/fi'
import { useFeaturedExams } from '@/hooks/useQuery'
import { useAuth } from '@/hooks/useAuth'

const MotionBox = motion(Box)
const MotionCard = motion(Card)

// Animation variants
const fadeInUp = {
  initial: { opacity: 0, y: 60 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, ease: [0.6, -0.05, 0.01, 0.99] }
}

const fadeInLeft = {
  initial: { opacity: 0, x: -60 },
  animate: { opacity: 1, x: 0 },
  transition: { duration: 0.6, ease: [0.6, -0.05, 0.01, 0.99] }
}

const fadeInRight = {
  initial: { opacity: 0, x: 60 },
  animate: { opacity: 1, x: 0 },
  transition: { duration: 0.6, ease: [0.6, -0.05, 0.01, 0.99] }
}

const staggerContainer = {
  animate: {
    transition: {
      staggerChildren: 0.1
    }
  }
}

function AnimatedSection({ children, ...props }: { children: React.ReactNode } & any) {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: '-100px' })

  return (
    <MotionBox
      ref={ref}
      initial="initial"
      animate={isInView ? "animate" : "initial"}
      variants={staggerContainer}
      {...props}
    >
      {children}
    </MotionBox>
  )
}

function FeatureCard({ icon, title, description, color }: {
  icon: React.ElementType
  title: string
  description: string
  color: string
}) {
  return (
    <MotionCard
      variants={fadeInUp}
      whileHover={{ y: -8, transition: { duration: 0.3 } }}
      bg={useColorModeValue('white', 'gray.800')}
      shadow="card"
      borderRadius="xl"
      overflow="hidden"
      position="relative"
      _before={{
        content: '""',
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: '4px',
        bg: color,
      }}
    >
      <CardBody p={8}>
        <VStack align="start" spacing={4}>
          <Flex
            align="center"
            justify="center"
            w={12}
            h={12}
            borderRadius="lg"
            bg={`${color}.50`}
            color={`${color}.500`}
          >
            <Icon as={icon} boxSize={6} />
          </Flex>
          <Heading size="md" color={useColorModeValue('gray.800', 'white')}>
            {title}
          </Heading>
          <Text color={useColorModeValue('gray.600', 'gray.300')} lineHeight="tall">
            {description}
          </Text>
        </VStack>
      </CardBody>
    </MotionCard>
  )
}

function ExamCard({ exam }: { exam: any }) {
  return (
    <MotionCard
      variants={fadeInUp}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      bg={useColorModeValue('white', 'gray.800')}
      shadow="card"
      borderRadius="xl"
      overflow="hidden"
    >
      <CardBody p={6}>
        <VStack align="start" spacing={4}>
          <HStack justify="space-between" w="full">
            <Badge colorScheme="blue" variant="subtle" fontSize="xs" px={2} py={1}>
              {exam.category.toUpperCase()}
            </Badge>
            <Text fontSize="sm" color="gray.500">
              {exam.total_questions} Questions
            </Text>
          </HStack>
          <Heading size="md" color={useColorModeValue('gray.800', 'white')}>
            {exam.name}
          </Heading>
          <Text color={useColorModeValue('gray.600', 'gray.300')} fontSize="sm" noOfLines={2}>
            {exam.description}
          </Text>
          <Button
            as={Link}
            href={`/exams/${exam.slug}`}
            rightIcon={<Icon as={FiArrowRight} />}
            variant="ghost"
            colorScheme="blue"
            size="sm"
            alignSelf="start"
          >
            Start Practice
          </Button>
        </VStack>
      </CardBody>
    </MotionCard>
  )
}

export default function HomePage() {
  const { user } = useAuth()
  const { data: featuredExams } = useFeaturedExams()
  
  const bgGradient = useColorModeValue(
    'linear(to-br, blue.50, purple.50, pink.50)',
    'linear(to-br, gray.900, blue.900, purple.900)'
  )

  return (
    <Box>
      {/* Hero Section */}
      <Box
        bgGradient={bgGradient}
        minH="100vh"
        position="relative"
        overflow="hidden"
      >
        {/* Background decoration */}
        <Box
          position="absolute"
          top="-50%"
          right="-20%"
          w="140%"
          h="140%"
          borderRadius="50%"
          bg="linear-gradient(135deg, rgba(66, 153, 225, 0.1), rgba(159, 122, 234, 0.1))"
          filter="blur(40px)"
        />
        
        <Container maxW="7xl" pt={20} pb={32}>
          <Grid templateColumns={{ base: '1fr', lg: '1fr 1fr' }} gap={12} alignItems="center">
            {/* Hero Content */}
            <MotionBox {...fadeInLeft}>
              <VStack align="start" spacing={8}>
                <Badge
                  colorScheme="blue"
                  variant="subtle"
                  fontSize="sm"
                  px={4}
                  py={2}
                  borderRadius="full"
                >
                  🚀 Now Live - Interactive MCQ Platform
                </Badge>
                
                <Heading
                  size="3xl"
                  lineHeight="shorter"
                  bgGradient="linear(to-r, blue.600, purple.600)"
                  bgClip="text"
                >
                  Master Competitive Exams with{' '}
                  <Text as="span" color="blue.500">
                    Interactive MCQs
                  </Text>
                </Heading>
                
                <Text fontSize="xl" color="gray.600" maxW="xl">
                  Experience the future of exam preparation with our AI-powered platform, 
                  real-time analytics, and engaging gamification features.
                </Text>

                <HStack spacing={4} flexWrap="wrap">
                  <Button
                    as={Link}
                    href={user ? '/student/dashboard' : '/auth/register'}
                    size="lg"
                    colorScheme="blue"
                    rightIcon={<Icon as={user ? FiTarget : FiPlay} />}
                    shadow="button"
                    _hover={{ shadow: 'buttonHover' }}
                  >
                    {user ? 'Go to Dashboard' : 'Start Learning'}
                  </Button>
                  
                  <Button
                    as={Link}
                    href="/exams"
                    size="lg"
                    variant="ghost"
                    colorScheme="blue"
                    rightIcon={<Icon as={FiBookOpen} />}
                  >
                    Browse Exams
                  </Button>

                  <Button
                    as={Link}
                    href="/mock-test"
                    size="lg"
                    variant="outline"
                    colorScheme="green"
                    rightIcon={<Icon as={FiPlay} />}
                  >
                    Start Mock Test
                  </Button>
                </HStack>

                {/* Social Proof */}
                <HStack spacing={6} pt={4}>
                  <VStack align="start" spacing={1}>
                    <AvatarGroup size="sm" max={4}>
                      <Avatar name="Student 1" />
                      <Avatar name="Student 2" />
                      <Avatar name="Student 3" />
                      <Avatar name="Student 4" />
                    </AvatarGroup>
                    <Text fontSize="sm" color="gray.500">
                      Join 10,000+ students
                    </Text>
                  </VStack>
                  
                  <HStack>
                    <HStack spacing={1}>
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Icon key={star} as={FiStar} color="yellow.400" fill="currentColor" />
                      ))}
                    </HStack>
                    <Text fontSize="sm" color="gray.500">4.9/5 rating</Text>
                  </HStack>
                </HStack>
              </VStack>
            </MotionBox>

            {/* Hero Image/Animation */}
            <MotionBox {...fadeInRight} position="relative">
              <Box
                bg="white"
                borderRadius="3xl"
                shadow="2xl"
                p={8}
                position="relative"
                _before={{
                  content: '""',
                  position: 'absolute',
                  top: '-10px',
                  left: '-10px',
                  right: '-10px',
                  bottom: '-10px',
                  bgGradient: 'linear(45deg, blue.400, purple.400, pink.400)',
                  borderRadius: '3xl',
                  zIndex: -1,
                  opacity: 0.1,
                }}
              >
                <HeroMCQDemo />
              </Box>
            </MotionBox>
          </Grid>
        </Container>
      </Box>

      {/* Stats Section */}
      <AnimatedSection py={20} bg={useColorModeValue('white', 'gray.900')}>
        <Container maxW="6xl">
          <SimpleGrid columns={{ base: 2, md: 4 }} spacing={8}>
            {[
              { label: 'Active Users', value: '10,000+', change: 12 },
              { label: 'Questions Bank', value: '50,000+', change: 8 },
              { label: 'Success Rate', value: '94%', change: 5 },
              { label: 'Exams Covered', value: '25+', change: 15 },
            ].map((stat, i) => (
              <MotionBox key={i} variants={fadeInUp}>
                <Stat textAlign="center">
                  <StatNumber fontSize="4xl" fontWeight="bold" color="blue.500">
                    {stat.value}
                  </StatNumber>
                  <StatLabel fontSize="md" color="gray.600">
                    {stat.label}
                  </StatLabel>
                  <StatHelpText>
                    <StatArrow type="increase" />
                    {stat.change}% this month
                  </StatHelpText>
                </Stat>
              </MotionBox>
            ))}
          </SimpleGrid>
        </Container>
      </AnimatedSection>

      {/* Features Section */}
      <AnimatedSection py={20} bg={useColorModeValue('gray.50', 'gray.800')}>
        <Container maxW="6xl">
          <VStack spacing={16}>
            <MotionBox variants={fadeInUp} textAlign="center">
              <Heading size="2xl" mb={4}>
                Why Choose StudentsMCQ?
              </Heading>
              <Text fontSize="xl" color="gray.600" maxW="3xl">
                Our platform combines cutting-edge technology with proven learning methodologies 
                to deliver an unparalleled exam preparation experience.
              </Text>
            </MotionBox>

            <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={8} w="full">
              <FeatureCard
                icon={FiZap}
                title="AI-Powered Learning"
                description="Adaptive algorithms analyze your performance and customize questions to target your weak areas and accelerate improvement."
                color="blue"
              />
              <FeatureCard
                icon={FiTrendingUp}
                title="Real-time Analytics"
                description="Track your progress with detailed insights, performance trends, and personalized recommendations for optimal study planning."
                color="green"
              />
              <FeatureCard
                icon={FiAward}
                title="Gamified Experience"
                description="Earn badges, compete on leaderboards, and maintain study streaks to stay motivated throughout your preparation journey."
                color="purple"
              />
              <FeatureCard
                icon={FiUsers}
                title="Community Learning"
                description="Connect with fellow aspirants, participate in group challenges, and learn from collective wisdom and experiences."
                color="orange"
              />
              <FeatureCard
                icon={FiTarget}
                title="Exam-Specific Prep"
                description="Tailored content for SSC, Banking, UPSC, and other competitive exams with authentic question patterns and difficulty levels."
                color="red"
              />
              <FeatureCard
                icon={FiBookOpen}
                title="Comprehensive Coverage"
                description="Extensive question bank covering all subjects and topics with detailed explanations and reference materials."
                color="cyan"
              />
            </SimpleGrid>

          </VStack>
        </Container>
      </AnimatedSection>

      {/* Featured Exams */}
      {featuredExams && featuredExams.length > 0 && (
        <AnimatedSection py={20} bg={useColorModeValue('white', 'gray.900')}>
          <Container maxW="6xl">
            <VStack spacing={12}>
              <MotionBox variants={fadeInUp} textAlign="center">
                <Heading size="2xl" mb={4}>
                  Popular Exam Categories
                </Heading>
                <Text fontSize="xl" color="gray.600">
                  Start practicing with our most popular exam categories
                </Text>
              </MotionBox>

              <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={6} w="full">
                {featuredExams.slice(0, 6).map((exam: any) => (
                  <ExamCard key={exam.id} exam={exam} />
                ))}
              </SimpleGrid>

              <MotionBox variants={fadeInUp}>
                <Button
                  as={Link}
                  href="/exams"
                  size="lg"
                  variant="outline"
                  colorScheme="blue"
                  rightIcon={<Icon as={FiArrowRight} />}
                >
                  View All Exams
                </Button>
              </MotionBox>
            </VStack>
          </Container>
        </AnimatedSection>
      )}

      {/* CTA Section */}
      <Box
        bgGradient="linear(135deg, blue.500, purple.600)"
        color="white"
        py={20}
        position="relative"
        overflow="hidden"
      >
        
        <Container maxW="4xl" textAlign="center">
          <MotionBox variants={fadeInUp}>
            <VStack spacing={8}>
              <Heading size="2xl">
                Ready to Ace Your Next Exam?
              </Heading>
              <Text fontSize="xl" opacity={0.9} maxW="2xl">
                Join thousands of successful candidates who have transformed their exam preparation 
                with our comprehensive platform. Start your journey today!
              </Text>
              <HStack spacing={4}>
                <Button
                  as={Link}
                  href={user ? '/student/dashboard' : '/auth/register'}
                  size="lg"
                  bg="white"
                  color="blue.600"
                  rightIcon={<Icon as={FiArrowRight} />}
                  _hover={{
                    bg: 'gray.100',
                    transform: 'translateY(-2px)',
                    shadow: 'xl',
                  }}
                  transition="all 0.2s"
                >
                  {user ? 'Continue Learning' : 'Get Started Free'}
                </Button>
                <Button
                  as={Link}
                  href="/about"
                  size="lg"
                  variant="ghost"
                  color="white"
                  borderColor="white"
                  _hover={{
                    bg: 'whiteAlpha.200',
                  }}
                >
                  Learn More
                </Button>
              </HStack>
            </VStack>
          </MotionBox>
        </Container>
      </Box>
    </Box>
  )
}