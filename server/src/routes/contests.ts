import express from 'express';
import { dbManager } from '../models/dbManager';
import { verifyAuthToken } from '../index';

const router = express.Router();

// Get contests
router.get('/', async (req, res) => {
  try {
    const contests = await dbManager.getContests();
    res.json(contests);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Get mock assessments lists
router.get('/mocks', async (req, res) => {
  // Return premium pre-configured mock assessments
  const mockAssessments = [
    {
      id: 'google-sde-oa',
      title: 'Google SDE Intern OA Mock',
      company: 'Google',
      durationMinutes: 75,
      difficulty: 'Medium',
      problemsCount: 2,
      mcqCount: 5,
      aptitudeCount: 3,
      xpReward: 500,
      description: 'Simulates the actual Google Online Assessment. Contains 2 DSA coding problems and 8 multiple-choice questions on CS fundamentals and aptitude.',
      problems: ['two-sum', 'lru-cache'],
      questions: [
        {
          id: 'q1',
          type: 'mcq',
          subject: 'Operating Systems',
          question: 'What is thrashing in OS?',
          options: [
            'A process of deleting unwanted files',
            'High paging activity where the system spends more time servicing page faults than executing instructions',
            'Compacting memory to reduce fragmentation',
            'A security threat where memory leaks occur'
          ],
          correctOptionIndex: 1
        },
        {
          id: 'q2',
          type: 'mcq',
          subject: 'DBMS',
          question: 'Which normal form is concerned with multi-valued dependencies?',
          options: [
            'Second Normal Form (2NF)',
            'Third Normal Form (3NF)',
            'Boyce-Codd Normal Form (BCNF)',
            'Fourth Normal Form (4NF)'
          ],
          correctOptionIndex: 3
        },
        {
          id: 'q3',
          type: 'mcq',
          subject: 'Computer Networks',
          question: 'Which layer of the OSI model handles error checking and flow control across physical connections?',
          options: [
            'Network Layer',
            'Data Link Layer',
            'Transport Layer',
            'Application Layer'
          ],
          correctOptionIndex: 1
        },
        {
          id: 'q4',
          type: 'aptitude',
          question: 'A train 120m long passes a telegraph post in 6 seconds. What is the speed of the train in km/hr?',
          options: [
            '72 km/h',
            '60 km/h',
            '80 km/h',
            '90 km/h'
          ],
          correctOptionIndex: 0
        }
      ]
    },
    {
      id: 'amazon-sde-oa',
      title: 'Amazon SDE Placement OA Mock',
      company: 'Amazon',
      durationMinutes: 90,
      difficulty: 'Medium',
      problemsCount: 2,
      mcqCount: 5,
      aptitudeCount: 5,
      xpReward: 600,
      description: 'Amazon-specific coding round challenge. Features 2 coding questions on Array/HashMap and Stack/LinkedList, plus core CS fundamentals.',
      problems: ['two-sum', 'valid-parentheses'],
      questions: [
        {
          id: 'q1',
          type: 'mcq',
          subject: 'OOP',
          question: 'Which of the following is NOT a fundamental concept of Object-Oriented Programming?',
          options: [
            'Encapsulation',
            'Inheritance',
            'Compilation',
            'Polymorphism'
          ],
          correctOptionIndex: 2
        },
        {
          id: 'q2',
          type: 'mcq',
          subject: 'Operating Systems',
          question: 'What is a deadlock condition where one resource is held by a process while requesting another?',
          options: [
            'Mutual Exclusion',
            'Hold and Wait',
            'No Preemption',
            'Circular Wait'
          ],
          correctOptionIndex: 1
        }
      ]
    }
  ];

  res.json(mockAssessments);
});

export default router;
