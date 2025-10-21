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
  Button,
  Icon,
  SimpleGrid,
  StatArrow,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Badge,
  Avatar,
  Progress,
  Flex,
  useColorModeValue,
  Spinner,
  Alert,
  AlertIcon,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
  IconButton,
} from '@chakra-ui/react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import {
  FiUsers,
  FiBookOpen,
  FiBarChart,
  FiSettings,
  FiEye,
  FiEdit,
  FiTrash2,
  FiMoreVertical,
  FiPlus,
  FiTrendingUp,
  FiActivity,
  FiShield,
  FiDatabase,
  FiCheck,
  FiX,
  FiClock,
} from 'react-icons/fi'
import { format } from 'date-fns'
import { useRequireRole } from '@/hooks/useAuth'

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
  color = 'blue',
  trend = 'up'
}: {
  label: string
  value: string | number
  change?: number
  icon: React.ElementType
  color?: string
  trend?: 'up' | 'down'
}) {
  return (
    <MotionCard
      variants={fadeInUp}
      bg={useColorModeValue('white', 'gray.800')}
      shadow="card"
      _hover={{ shadow: 'cardHover', transform: 'translateY(-2px)' }}
      style={{ transition: 'all 0.3s' }}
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
                <StatArrow type={trend === 'up' ? 'increase' : 'decrease'} />
                <Text fontSize="sm" color={trend === 'up' ? 'green.500' : 'red.500'}>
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

function RecentUserCard({ user }: { user: any }) {
  const roleColorMap: { [key: string]: string } = {
    'admin': 'red',
    'moderator': 'orange',
    'student': 'blue',
  }
  const roleColor = roleColorMap[user.role] || 'gray'

  return (
    <Tr>
      <Td>
        <HStack spacing={3}>
          <Avatar size="sm" name={user.full_name} src={user.avatar_url} />
          <VStack align="start" spacing={0}>
            <Text fontWeight="medium" fontSize="sm">{user.full_name}</Text>
            <Text fontSize="xs" color="gray.500">{user.email}</Text>
          </VStack>
        </HStack>
      </Td>
      <Td>
        <Badge colorScheme={roleColor} variant="subtle">
          {user.role}
        </Badge>
      </Td>
      <Td>
        <Text fontSize="sm" color={user.is_active ? 'green.500' : 'red.500'}>
          {user.is_active ? 'Active' : 'Inactive'}
        </Text>
      </Td>
      <Td>
        <Text fontSize="sm" color="gray.500">
          {format(new Date(user.created_at), 'MMM dd, yyyy')}
        </Text>
      </Td>
      <Td>
        <Menu>
          <MenuButton as={IconButton} icon={<Icon as={FiMoreVertical} />} variant="ghost" size="sm" />
          <MenuList>
            <MenuItem icon={<Icon as={FiEye} />}>View Details</MenuItem>
            <MenuItem icon={<Icon as={FiEdit} />}>Edit User</MenuItem>
            <MenuItem icon={<Icon as={FiShield} />}>Change Role</MenuItem>
            <MenuItem icon={<Icon as={FiTrash2} />} color="red.500">
              Deactivate
            </MenuItem>
          </MenuList>
        </Menu>
      </Td>
    </Tr>
  )
}

function RecentQuestionCard({ question }: { question: any }) {
  const statusColorMap: { [key: string]: string } = {
    'published': 'green',
    'draft': 'yellow',
    'reviewed': 'blue',
    'rejected': 'red',
    'archived': 'gray',
  }
  const statusColor = statusColorMap[question.status] || 'gray'

  return (
    <Tr>
      <Td>
        <VStack align="start" spacing={1}>
          <Text fontWeight="medium" fontSize="sm" noOfLines={2}>
            {question.statement}
          </Text>
          <HStack spacing={2}>
            <Badge size="xs" colorScheme="blue">{question.exam?.name}</Badge>
            {question.generated_by_ai && (
              <Badge size="xs" colorScheme="purple">AI</Badge>
            )}
          </HStack>
        </VStack>
      </Td>
      <Td>
        <Badge colorScheme={statusColor} variant="subtle">
          {question.status}
        </Badge>
      </Td>
      <Td>
        <Badge 
          colorScheme={question.difficulty === 'easy' ? 'green' : 
                     question.difficulty === 'medium' ? 'yellow' : 'red'}
          variant="outline"
          size="sm"
        >
          {question.difficulty}
        </Badge>
      </Td>
      <Td>
        <Text fontSize="sm" color="gray.500">
          {format(new Date(question.created_at), 'MMM dd')}
        </Text>
      </Td>
      <Td>
        <Menu>
          <MenuButton as={IconButton} icon={<Icon as={FiMoreVertical} />} variant="ghost" size="sm" />
          <MenuList>
            <MenuItem icon={<Icon as={FiEye} />}>View Question</MenuItem>
            <MenuItem icon={<Icon as={FiEdit} />}>Edit</MenuItem>
            {question.status === 'draft' && (
              <>
                <MenuItem icon={<Icon as={FiCheck} />} color="green.500">
                  Approve
                </MenuItem>
                <MenuItem icon={<Icon as={FiX} />} color="red.500">
                  Reject
                </MenuItem>
              </>
            )}
          </MenuList>
        </Menu>
      </Td>
    </Tr>
  )
}

export default function AdminDashboard() {
  const { loading, hasPermission } = useRequireRole(['admin', 'moderator'])

  // Mock data - replace with actual API calls
  const systemStats = {
    totalUsers: 10247,
    totalQuestions: 52341,
    totalAttempts: 85432,
    activeUsers: 3421,
  }

  const recentUsers = [
    {
      id: '1',
      full_name: 'John Doe',
      email: 'john@example.com',
      role: 'student',
      is_active: true,
      created_at: new Date().toISOString(),
    },
    {
      id: '2',
      full_name: 'Jane Smith',
      email: 'jane@example.com',
      role: 'student',
      is_active: true,
      created_at: new Date().toISOString(),
    },
  ]

  const recentQuestions = [
    {
      id: '1',
      statement: 'What is the capital of India?',
      status: 'published',
      difficulty: 'easy',
      exam: { name: 'SSC CGL' },
      generated_by_ai: false,
      created_at: new Date().toISOString(),
    },
    {
      id: '2',
      statement: 'Which of the following is a prime number?',
      status: 'draft',
      difficulty: 'medium',
      exam: { name: 'Banking' },
      generated_by_ai: true,
      created_at: new Date().toISOString(),
    },
  ]

  if (loading) {
    return (
      <Container maxW="7xl" py={8}>
        <Flex justify="center" align="center" minH="400px">
          <Spinner size="xl" color="blue.500" />
        </Flex>
      </Container>
    )
  }

  if (!hasPermission) {
    return (
      <Container maxW="md" py={16}>
        <Alert status="error" borderRadius="lg">
          <AlertIcon />
          <VStack align="start" spacing={1}>
            <Text fontWeight="medium">Access Denied</Text>
            <Text fontSize="sm">You don't have permission to access this area.</Text>
          </VStack>
        </Alert>
      </Container>
    )
  }

  return (
    <Container maxW="7xl" py={8}>
      <MotionBox
        initial="initial"
        animate="animate"
        variants={staggerContainer}
      >
        {/* Header */}
        <MotionBox variants={fadeInUp} mb={8}>
          <HStack justify="space-between" align="start">
            <VStack align="start" spacing={2}>
              <Heading size="xl">Admin Dashboard</Heading>
              <Text color="gray.600" fontSize="lg">
                Manage your platform and monitor system health
              </Text>
            </VStack>
            <HStack spacing={4}>
              <Button
                as={Link}
                href="/admin/questions/new"
                leftIcon={<Icon as={FiPlus} />}
                colorScheme="blue"
              >
                Add Question
              </Button>
              <Button
                as={Link}
                href="/admin/settings"
                leftIcon={<Icon as={FiSettings} />}
                variant="outline"
              >
                Settings
              </Button>
            </HStack>
          </HStack>
        </MotionBox>

        {/* Stats Cards */}
        <SimpleGrid columns={{ base: 1, md: 2, lg: 4 }} spacing={6} mb={8}>
          <StatCard
            label="Total Users"
            value={systemStats.totalUsers.toLocaleString()}
            change={12}
            icon={FiUsers}
            color="blue"
          />
          <StatCard
            label="Total Questions"
            value={systemStats.totalQuestions.toLocaleString()}
            change={8}
            icon={FiBookOpen}
            color="green"
          />
          <StatCard
            label="Total Attempts"
            value={systemStats.totalAttempts.toLocaleString()}
            change={15}
            icon={FiBarChart}
            color="purple"
          />
          <StatCard
            label="Active Users"
            value={systemStats.activeUsers.toLocaleString()}
            change={5}
            icon={FiActivity}
            color="orange"
          />
        </SimpleGrid>

        <Grid templateColumns={{ base: '1fr', lg: '1fr 1fr' }} gap={8}>
          {/* Main Content */}
          <VStack spacing={6} align="stretch">
            {/* Recent Users */}
            <MotionCard variants={fadeInUp} bg={useColorModeValue('white', 'gray.800')} shadow="card">
              <CardHeader>
                <HStack justify="space-between">
                  <HStack>
                    <Icon as={FiUsers} color="blue.500" />
                    <Heading size="md">Recent Users</Heading>
                  </HStack>
                  <Button
                    as={Link}
                    href="/admin/users"
                    variant="ghost"
                    size="sm"
                    rightIcon={<Icon as={FiTrendingUp} />}
                  >
                    View All
                  </Button>
                </HStack>
              </CardHeader>
              <CardBody>
                <Table variant="simple" size="sm">
                  <Thead>
                    <Tr>
                      <Th>User</Th>
                      <Th>Role</Th>
                      <Th>Status</Th>
                      <Th>Joined</Th>
                      <Th></Th>
                    </Tr>
                  </Thead>
                  <Tbody>
                    {recentUsers.map((user) => (
                      <RecentUserCard key={user.id} user={user} />
                    ))}
                  </Tbody>
                </Table>
              </CardBody>
            </MotionCard>

            {/* Content Review Queue */}
            <MotionCard variants={fadeInUp} bg={useColorModeValue('white', 'gray.800')} shadow="card">
              <CardHeader>
                <HStack justify="space-between">
                  <HStack>
                    <Icon as={FiClock} color="orange.500" />
                    <Heading size="md">Content Review Queue</Heading>
                    <Badge colorScheme="orange" variant="subtle">
                      {recentQuestions.filter(q => q.status === 'draft').length}
                    </Badge>
                  </HStack>
                  <Button
                    as={Link}
                    href="/admin/content/review"
                    variant="ghost"
                    size="sm"
                    rightIcon={<Icon as={FiTrendingUp} />}
                  >
                    Review All
                  </Button>
                </HStack>
              </CardHeader>
              <CardBody>
                <Table variant="simple" size="sm">
                  <Thead>
                    <Tr>
                      <Th>Question</Th>
                      <Th>Status</Th>
                      <Th>Difficulty</Th>
                      <Th>Created</Th>
                      <Th></Th>
                    </Tr>
                  </Thead>
                  <Tbody>
                    {recentQuestions.map((question) => (
                      <RecentQuestionCard key={question.id} question={question} />
                    ))}
                  </Tbody>
                </Table>
              </CardBody>
            </MotionCard>
          </VStack>

          {/* Sidebar */}
          <VStack spacing={6} align="stretch">
            {/* Quick Actions */}
            <MotionCard variants={fadeInUp} bg={useColorModeValue('white', 'gray.800')} shadow="card">
              <CardHeader>
                <Heading size="md">Quick Actions</Heading>
              </CardHeader>
              <CardBody>
                <VStack spacing={3}>
                  <Button
                    as={Link}
                    href="/admin/questions/bulk-import"
                    leftIcon={<Icon as={FiDatabase} />}
                    colorScheme="blue"
                    w="full"
                  >
                    Bulk Import Questions
                  </Button>
                  <Button
                    as={Link}
                    href="/admin/users/manage"
                    leftIcon={<Icon as={FiUsers} />}
                    variant="outline"
                    w="full"
                  >
                    Manage Users
                  </Button>
                  <Button
                    as={Link}
                    href="/admin/analytics"
                    leftIcon={<Icon as={FiBarChart} />}
                    variant="ghost"
                    w="full"
                  >
                    View Analytics
                  </Button>
                </VStack>
              </CardBody>
            </MotionCard>

            {/* System Health */}
            <MotionCard variants={fadeInUp} bg={useColorModeValue('white', 'gray.800')} shadow="card">
              <CardHeader>
                <HStack>
                  <Icon as={FiActivity} color="green.500" />
                  <Heading size="md">System Health</Heading>
                </HStack>
              </CardHeader>
              <CardBody>
                <VStack spacing={4} align="stretch">
                  <Box>
                    <HStack justify="space-between" mb={2}>
                      <Text fontSize="sm" fontWeight="medium">Database</Text>
                      <Badge colorScheme="green" variant="subtle">Healthy</Badge>
                    </HStack>
                    <Progress value={95} colorScheme="green" size="sm" borderRadius="full" />
                  </Box>

                  <Box>
                    <HStack justify="space-between" mb={2}>
                      <Text fontSize="sm" fontWeight="medium">API Response</Text>
                      <Badge colorScheme="green" variant="subtle">Good</Badge>
                    </HStack>
                    <Progress value={88} colorScheme="green" size="sm" borderRadius="full" />
                  </Box>

                  <Box>
                    <HStack justify="space-between" mb={2}>
                      <Text fontSize="sm" fontWeight="medium">Storage</Text>
                      <Badge colorScheme="yellow" variant="subtle">Warning</Badge>
                    </HStack>
                    <Progress value={75} colorScheme="yellow" size="sm" borderRadius="full" />
                  </Box>

                  <Box>
                    <HStack justify="space-between" mb={2}>
                      <Text fontSize="sm" fontWeight="medium">Cache Hit Rate</Text>
                      <Badge colorScheme="green" variant="subtle">Excellent</Badge>
                    </HStack>
                    <Progress value={98} colorScheme="green" size="sm" borderRadius="full" />
                  </Box>
                </VStack>
              </CardBody>
            </MotionCard>

            {/* Recent Activity */}
            <MotionCard variants={fadeInUp} bg={useColorModeValue('white', 'gray.800')} shadow="card">
              <CardHeader>
                <HStack>
                  <Icon as={FiActivity} color="purple.500" />
                  <Heading size="md">Recent Activity</Heading>
                </HStack>
              </CardHeader>
              <CardBody>
                <VStack spacing={4} align="stretch">
                  <HStack>
                    <Box w={2} h={2} bg="green.500" borderRadius="full" />
                    <VStack align="start" spacing={0} flex={1}>
                      <Text fontSize="sm" fontWeight="medium">
                        New user registered
                      </Text>
                      <Text fontSize="xs" color="gray.500">
                        2 minutes ago
                      </Text>
                    </VStack>
                  </HStack>

                  <HStack>
                    <Box w={2} h={2} bg="blue.500" borderRadius="full" />
                    <VStack align="start" spacing={0} flex={1}>
                      <Text fontSize="sm" fontWeight="medium">
                        Question approved for SSC CGL
                      </Text>
                      <Text fontSize="xs" color="gray.500">
                        5 minutes ago
                      </Text>
                    </VStack>
                  </HStack>

                  <HStack>
                    <Box w={2} h={2} bg="orange.500" borderRadius="full" />
                    <VStack align="start" spacing={0} flex={1}>
                      <Text fontSize="sm" fontWeight="medium">
                        Bulk import completed
                      </Text>
                      <Text fontSize="xs" color="gray.500">
                        15 minutes ago
                      </Text>
                    </VStack>
                  </HStack>

                  <HStack>
                    <Box w={2} h={2} bg="purple.500" borderRadius="full" />
                    <VStack align="start" spacing={0} flex={1}>
                      <Text fontSize="sm" fontWeight="medium">
                        AI generated 50 questions
                      </Text>
                      <Text fontSize="xs" color="gray.500">
                        1 hour ago
                      </Text>
                    </VStack>
                  </HStack>
                </VStack>
              </CardBody>
            </MotionCard>
          </VStack>
        </Grid>
      </MotionBox>
    </Container>
  )
}