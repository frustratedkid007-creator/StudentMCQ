'use client'

import {
  Box,
  Container,
  Grid,
  Heading,
  Text,
  Card,
  CardBody,
  CardHeader,
  VStack,
  HStack,
  Progress,
  Avatar,
  Badge,
  Button,
  Icon,
  SimpleGrid,
  StatArrow,
  Flex,
  useColorModeValue,
  Spinner,
  Alert,
  AlertIcon,
} from '@chakra-ui/react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import {
  FiBookOpen,
  FiTrendingUp,
  FiAward,
  FiTarget,
  FiClock,
  FiPlay,
  FiArrowRight,
  FiStar,
  FiZap,
  FiUsers,
} from 'react-icons/fi'
import { format } from 'date-fns'
import { useRequireAuth } from '@/hooks/useAuth'
import { 
  useUserAttempts, 
  useUserAnalytics, 
  useUserAchievements, 
  useFeaturedExams 
} from '@/hooks/useQuery'

const MotionBox = motion(Box)
const MotionCard = motion(Card)

// Animation variants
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

function StatCard({ 
  label, 
  value, 
  change, 
  icon, 
  color = 'blue' 
}: {
  label: string
  value: string | number
  change?: number
  icon: React.ElementType
  color?: string
}) {
  return (
    <MotionCard
      variants={fadeInUp}
      bg={useColorModeValue('white', 'gray.800')}
      shadow="card"
      _hover={{ shadow: 'cardHover', transform: 'translateY(-2px)' }}
    >
      <CardBody>
        <HStack justify="space-between">
          <VStack align="start" spacing={1}>
            <Text fontSize="sm" color="gray.500" fontWeight="medium">
              {label}
            </Text>
            <Text fontSize="3xl" fontWeight="bold" color={`${color}.500`}>
              {value}
            </Text>
            {change !== undefined && (
              <HStack spacing={1}>
                <StatArrow type={change >= 0 ? 'increase' : 'decrease'} />
                <Text fontSize="sm" color={change >= 0 ? 'green.500' : 'red.500'}>
                  {Math.abs(change)}%
                </Text>
              </HStack>
            )}
          </VStack>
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
        </HStack>
      </CardBody>
    </MotionCard>
  )
}

function RecentAttemptCard({ attempt }: { attempt: any }) {
  const statusColor = ({
    'completed': 'green',
    'in_progress': 'yellow',
    'abandoned': 'red',
    'timeout': 'orange',
  } as any)[attempt.status] || 'gray'

  return (
    <Card bg={useColorModeValue('white', 'gray.800')} shadow="sm">
      <CardBody p={4}>
        <HStack justify="space-between" align="start">
          <VStack align="start" spacing={2} flex={1}>
            <HStack>
              <Text fontWeight="medium" fontSize="sm">
                {attempt.exam?.name}
              </Text>
              <Badge colorScheme={statusColor} size="sm">
                {attempt.status.replace('_', ' ')}
              </Badge>
            </HStack>
            <Text fontSize="xs" color="gray.500">
              {format(new Date(attempt.started_at), 'MMM dd, yyyy • HH:mm')}
            </Text>
            <HStack spacing={4}>
              <Text fontSize="xs" color="gray.600">
                Score: <Text as="span" fontWeight="bold">{attempt.total_score || 0}</Text>
              </Text>
              <Text fontSize="xs" color="gray.600">
                Questions: {attempt.total_questions}
              </Text>
            </HStack>
          </VStack>
          <VStack align="end" spacing={1}>
            {attempt.percentage && (
              <Text fontSize="lg" fontWeight="bold" color="green.500">
                {attempt.percentage.toFixed(1)}%
              </Text>
            )}
            <Button
              as={Link}
              href={`/attempts/${attempt.id}`}
              size="sm"
              variant="ghost"
              rightIcon={<Icon as={FiArrowRight} />}
            >
              Review
            </Button>
          </VStack>
        </HStack>
      </CardBody>
    </Card>
  )
}

function ExamCard({ exam }: { exam: any }) {
  return (
    <MotionCard
      variants={fadeInUp}
      bg={useColorModeValue('white', 'gray.800')}
      shadow="card"
      _hover={{ shadow: 'cardHover', transform: 'translateY(-4px)' }}
    >
      <CardBody p={6}>
        <VStack align="start" spacing={4}>
          <HStack justify="space-between" w="full">
            <Badge colorScheme="blue" variant="subtle">
              {exam.category.toUpperCase()}
            </Badge>
            <HStack spacing={1}>
              <Icon as={FiStar} color="yellow.400" />
              <Text fontSize="sm" color="gray.500">
                Featured
              </Text>
            </HStack>
          </HStack>
          
          <Heading size="md">{exam.name}</Heading>
          
          <Text color="gray.600" fontSize="sm" noOfLines={2}>
            {exam.description}
          </Text>
          
          <HStack justify="space-between" w="full">
            <Text fontSize="sm" color="gray.500">
              {exam.total_questions} Questions
            </Text>
            <Button
              as={Link}
              href={`/exams/${exam.slug}`}
              size="sm"
              colorScheme="blue"
              rightIcon={<Icon as={FiPlay} />}
            >
              Start
            </Button>
          </HStack>
        </VStack>
      </CardBody>
    </MotionCard>
  )
}

function AchievementBadge({ achievement }: { achievement: any }) {
  const rarityColor = ({
    'common': 'gray',
    'rare': 'blue',
    'epic': 'purple',
    'legendary': 'orange'
  } as any)[achievement.rarity] || 'gray'

  return (
    <VStack spacing={2} align="center" p={4}>
      <Box
        w={16}
        h={16}
        borderRadius="full"
        bg={`${rarityColor}.100`}
        display="flex"
        alignItems="center"
        justifyContent="center"
        fontSize="2xl"
      >
        🏆
      </Box>
      <VStack spacing={1} align="center">
        <Text fontSize="sm" fontWeight="bold" textAlign="center">
          {achievement.achievement.title}
        </Text>
        <Badge colorScheme={rarityColor} size="sm">
          {achievement.achievement.rarity}
        </Badge>
        <Text fontSize="xs" color="gray.500" textAlign="center">
          {format(new Date(achievement.earned_at), 'MMM dd')}
        </Text>
      </VStack>
    </VStack>
  )
}

export default function StudentDashboard() {
  const { user, loading } = useRequireAuth()
  const { data: attempts, isLoading: attemptsLoading } = useUserAttempts(user?.id || '', { limit: 5 })
  const { data: analytics } = useUserAnalytics(user?.id || '')
  const { data: achievements, isLoading: achievementsLoading } = useUserAchievements(user?.id || '')
  const { data: featuredExams } = useFeaturedExams()

  if (loading) {
    return (
      <Container maxW="7xl" py={8}>
        <Flex justify="center" align="center" minH="400px">
          <Spinner size="xl" color="blue.500" />
        </Flex>
      </Container>
    )
  }

  const userAnalytics = (analytics?.[0] || {}) as any
  const recentAchievements = achievements?.slice(0, 4) || []

  return (
    <Container maxW="7xl" py={8}>
      <MotionBox
        initial="initial"
        animate="animate"
        variants={staggerContainer}
      >
        {/* Header */}
        <MotionBox variants={fadeInUp} mb={8}>
          <HStack justify="space-between" align="start" mb={6}>
            <VStack align="start" spacing={2}>
              <Heading size="xl">
                Welcome back, {user?.user_metadata?.full_name || 'Student'}! 👋
              </Heading>
              <Text color="gray.600" fontSize="lg">
                Ready to continue your learning journey?
              </Text>
            </VStack>
            <Avatar
              size="lg"
              name={user?.user_metadata?.full_name}
              src={user?.user_metadata?.avatar_url}
            />
          </HStack>
        </MotionBox>

        {/* Stats Cards */}
        <SimpleGrid columns={{ base: 1, md: 2, lg: 4 }} spacing={6} mb={8}>
          <StatCard
            label="Total Attempts"
            value={userAnalytics?.total_attempts || 0}
            change={12}
            icon={FiTarget}
            color="blue"
          />
          <StatCard
            label="Average Score"
            value={userAnalytics?.average_score ? `${userAnalytics.average_score.toFixed(1)}%` : 'N/A'}
            change={5}
            icon={FiTrendingUp}
            color="green"
          />
          <StatCard
            label="Current Streak"
            value={userAnalytics?.current_streak || 0}
            change={8}
            icon={FiZap}
            color="orange"
          />
          <StatCard
            label="Achievements"
            value={achievements?.length || 0}
            change={15}
            icon={FiAward}
            color="purple"
          />
        </SimpleGrid>

        <Grid templateColumns={{ base: '1fr', lg: '2fr 1fr' }} gap={8}>
          {/* Main Content */}
          <VStack spacing={8} align="stretch">
            {/* Recent Attempts */}
            <MotionCard variants={fadeInUp} bg={useColorModeValue('white', 'gray.800')} shadow="card">
              <CardHeader>
                <HStack justify="space-between">
                  <HStack>
                    <Icon as={FiClock} color="blue.500" />
                    <Heading size="md">Recent Attempts</Heading>
                  </HStack>
                  <Button
                    as={Link}
                    href="/student/attempts"
                    variant="ghost"
                    size="sm"
                    rightIcon={<Icon as={FiArrowRight} />}
                  >
                    View All
                  </Button>
                </HStack>
              </CardHeader>
              <CardBody>
                {attemptsLoading ? (
                  <Flex justify="center" py={8}>
                    <Spinner color="blue.500" />
                  </Flex>
                ) : attempts && attempts.length > 0 ? (
                  <VStack spacing={4} align="stretch">
                    {attempts.map((attempt: any) => (
                      <RecentAttemptCard key={attempt.id} attempt={attempt} />
                    ))}
                  </VStack>
                ) : (
                  <Alert status="info" borderRadius="lg">
                    <AlertIcon />
                    <VStack align="start" spacing={1}>
                      <Text fontWeight="medium">No attempts yet</Text>
                      <Text fontSize="sm">Start your first practice test to see your progress here.</Text>
                    </VStack>
                  </Alert>
                )}
              </CardBody>
            </MotionCard>

            {/* Recommended Exams */}
            <MotionCard variants={fadeInUp} bg={useColorModeValue('white', 'gray.800')} shadow="card">
              <CardHeader>
                <HStack justify="space-between">
                  <HStack>
                    <Icon as={FiBookOpen} color="green.500" />
                    <Heading size="md">Recommended for You</Heading>
                  </HStack>
                  <Button
                    as={Link}
                    href="/exams"
                    variant="ghost"
                    size="sm"
                    rightIcon={<Icon as={FiArrowRight} />}
                  >
                    Browse All
                  </Button>
                </HStack>
              </CardHeader>
              <CardBody>
                <SimpleGrid columns={{ base: 1, md: 2 }} spacing={6}>
                  {featuredExams?.slice(0, 4).map((exam: any) => (
                    <ExamCard key={exam.id} exam={exam} />
                  ))}
                </SimpleGrid>
              </CardBody>
            </MotionCard>
          </VStack>

          {/* Sidebar */}
          <VStack spacing={6} align="stretch">
            {/* Progress Overview */}
            <MotionCard variants={fadeInUp} bg={useColorModeValue('white', 'gray.800')} shadow="card">
              <CardHeader>
                <HStack>
                  <Icon as={FiTrendingUp} color="purple.500" />
                  <Heading size="md">Progress Overview</Heading>
                </HStack>
              </CardHeader>
              <CardBody>
                <VStack spacing={4} align="stretch">
                  <Box>
                    <HStack justify="space-between" mb={2}>
                      <Text fontSize="sm" fontWeight="medium">Overall Performance</Text>
                      <Text fontSize="sm" color="gray.500">
                        {userAnalytics?.average_score ? `${userAnalytics.average_score.toFixed(1)}%` : 'N/A'}
                      </Text>
                    </HStack>
                    <Progress
                      value={userAnalytics?.average_score || 0}
                      colorScheme="blue"
                      size="sm"
                      borderRadius="full"
                    />
                  </Box>

                  <Box>
                    <HStack justify="space-between" mb={2}>
                      <Text fontSize="sm" fontWeight="medium">Easy Questions</Text>
                      <Text fontSize="sm" color="gray.500">
                        {userAnalytics?.easy_questions_accuracy ? `${userAnalytics.easy_questions_accuracy.toFixed(1)}%` : 'N/A'}
                      </Text>
                    </HStack>
                    <Progress
                      value={userAnalytics?.easy_questions_accuracy || 0}
                      colorScheme="green"
                      size="sm"
                      borderRadius="full"
                    />
                  </Box>

                  <Box>
                    <HStack justify="space-between" mb={2}>
                      <Text fontSize="sm" fontWeight="medium">Medium Questions</Text>
                      <Text fontSize="sm" color="gray.500">
                        {userAnalytics?.medium_questions_accuracy ? `${userAnalytics.medium_questions_accuracy.toFixed(1)}%` : 'N/A'}
                      </Text>
                    </HStack>
                    <Progress
                      value={userAnalytics?.medium_questions_accuracy || 0}
                      colorScheme="yellow"
                      size="sm"
                      borderRadius="full"
                    />
                  </Box>

                  <Box>
                    <HStack justify="space-between" mb={2}>
                      <Text fontSize="sm" fontWeight="medium">Hard Questions</Text>
                      <Text fontSize="sm" color="gray.500">
                        {userAnalytics?.hard_questions_accuracy ? `${userAnalytics.hard_questions_accuracy.toFixed(1)}%` : 'N/A'}
                      </Text>
                    </HStack>
                    <Progress
                      value={userAnalytics?.hard_questions_accuracy || 0}
                      colorScheme="red"
                      size="sm"
                      borderRadius="full"
                    />
                  </Box>
                </VStack>
              </CardBody>
            </MotionCard>

            {/* Recent Achievements */}
            <MotionCard variants={fadeInUp} bg={useColorModeValue('white', 'gray.800')} shadow="card">
              <CardHeader>
                <HStack justify="space-between">
                  <HStack>
                    <Icon as={FiAward} color="yellow.500" />
                    <Heading size="md">Achievements</Heading>
                  </HStack>
                  {achievements && achievements.length > 4 && (
                    <Button
                      as={Link}
                      href="/student/achievements"
                      variant="ghost"
                      size="sm"
                      rightIcon={<Icon as={FiArrowRight} />}
                    >
                      View All
                    </Button>
                  )}
                </HStack>
              </CardHeader>
              <CardBody>
                {achievementsLoading ? (
                  <Flex justify="center" py={4}>
                    <Spinner size="sm" color="blue.500" />
                  </Flex>
                ) : recentAchievements.length > 0 ? (
                  <SimpleGrid columns={2} spacing={2}>
                    {recentAchievements.map((achievement: any) => (
                      <AchievementBadge key={achievement.id} achievement={achievement} />
                    ))}
                  </SimpleGrid>
                ) : (
                  <Text fontSize="sm" color="gray.500" textAlign="center" py={4}>
                    Complete your first test to earn achievements!
                  </Text>
                )}
              </CardBody>
            </MotionCard>

            {/* Quick Actions */}
            <MotionCard variants={fadeInUp} bg={useColorModeValue('white', 'gray.800')} shadow="card">
              <CardHeader>
                <Heading size="md">Quick Actions</Heading>
              </CardHeader>
              <CardBody>
                <VStack spacing={3}>
                  <Button
                    as={Link}
                    href="/practice/random"
                    leftIcon={<Icon as={FiZap} />}
                    colorScheme="blue"
                    w="full"
                  >
                    Random Practice
                  </Button>
                  <Button
                    as={Link}
                    href="/exams"
                    leftIcon={<Icon as={FiBookOpen} />}
                    variant="outline"
                    w="full"
                  >
                    Browse Exams
                  </Button>
                  <Button
                    as={Link}
                    href="/student/profile"
                    leftIcon={<Icon as={FiUsers} />}
                    variant="ghost"
                    w="full"
                  >
                    My Profile
                  </Button>
                </VStack>
              </CardBody>
            </MotionCard>
          </VStack>
        </Grid>
      </MotionBox>
    </Container>
  )
}