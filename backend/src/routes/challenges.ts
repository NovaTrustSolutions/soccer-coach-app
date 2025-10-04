import { Router } from 'express';
import { ChallengeController } from '../controllers/challengeController';
import { AuthMiddleware } from '../middleware/auth';

const router = Router();
const challengeController = new ChallengeController();
const authMiddleware = new AuthMiddleware();

/**
 * @swagger
 * /api/challenges:
 *   get:
 *     summary: Get all challenges with optional filtering
 *     tags: [Challenges]
 *     parameters:
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *           enum: [individual, team, global]
 *         description: Filter by challenge type
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *           enum: [skills, fitness, team-based, seasonal]
 *         description: Filter by challenge category
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [draft, active, completed, cancelled]
 *         description: Filter by challenge status
 *       - in: query
 *         name: creatorId
 *         schema:
 *           type: string
 *         description: Filter by creator ID
 *       - in: query
 *         name: teamId
 *         schema:
 *           type: string
 *         description: Filter by team ID
 *       - in: query
 *         name: featured
 *         schema:
 *           type: boolean
 *         description: Filter for featured challenges only
 *       - in: query
 *         name: difficulty
 *         schema:
 *           type: string
 *           enum: [easy, medium, hard]
 *         description: Filter by difficulty level
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search in challenge title or description
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number for pagination
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *         description: Number of challenges per page
 *     responses:
 *       200:
 *         description: List of challenges with pagination
 */
router.get('/', challengeController.getChallenges);

/**
 * @swagger
 * /api/challenges/featured:
 *   get:
 *     summary: Get featured challenges
 *     tags: [Challenges]
 *     responses:
 *       200:
 *         description: List of featured challenges
 */
router.get('/featured', challengeController.getFeaturedChallenges);

/**
 * @swagger
 * /api/challenges/category/{category}:
 *   get:
 *     summary: Get challenges by category
 *     tags: [Challenges]
 *     parameters:
 *       - in: path
 *         name: category
 *         required: true
 *         schema:
 *           type: string
 *           enum: [skills, fitness, team-based, seasonal]
 *         description: Challenge category
 *     responses:
 *       200:
 *         description: List of challenges in the category
 */
router.get('/category/:category', challengeController.getChallengesByCategory);

/**
 * @swagger
 * /api/challenges/{id}:
 *   get:
 *     summary: Get challenge by ID with leaderboard
 *     tags: [Challenges]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Challenge ID
 *     responses:
 *       200:
 *         description: Challenge details with leaderboard
 *       404:
 *         description: Challenge not found
 */
router.get('/:id', challengeController.getChallengeById);

/**
 * @swagger
 * /api/challenges/{challengeId}/leaderboard:
 *   get:
 *     summary: Get challenge leaderboard
 *     tags: [Challenges]
 *     parameters:
 *       - in: path
 *         name: challengeId
 *         required: true
 *         schema:
 *           type: string
 *         description: Challenge ID
 *     responses:
 *       200:
 *         description: Challenge leaderboard
 */
router.get('/:challengeId/leaderboard', challengeController.getChallengeLeaderboard);

/**
 * @swagger
 * /api/challenges:
 *   post:
 *     summary: Create a new challenge
 *     tags: [Challenges]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - description
 *               - type
 *               - category
 *               - rules
 *               - startDate
 *               - endDate
 *             properties:
 *               title:
 *                 type: string
 *                 maxLength: 100
 *               description:
 *                 type: string
 *               type:
 *                 type: string
 *                 enum: [individual, team, global]
 *               category:
 *                 type: string
 *                 enum: [skills, fitness, team-based, seasonal]
 *               rules:
 *                 type: object
 *                 properties:
 *                   targetValue:
 *                     type: number
 *                   metric:
 *                     type: string
 *                   timeframe:
 *                     type: number
 *                   maxParticipants:
 *                     type: number
 *               settings:
 *                 type: object
 *                 properties:
 *                   isPublic:
 *                     type: boolean
 *                   allowLateJoin:
 *                     type: boolean
 *                   autoComplete:
 *                     type: boolean
 *                   notifications:
 *                     type: boolean
 *               startDate:
 *                 type: string
 *                 format: date-time
 *               endDate:
 *                 type: string
 *                 format: date-time
 *               metadata:
 *                 type: object
 *                 properties:
 *                   difficulty:
 *                     type: string
 *                     enum: [easy, medium, hard]
 *                   estimatedDuration:
 *                     type: number
 *                   tags:
 *                     type: array
 *                     items:
 *                       type: string
 *                   iconUrl:
 *                     type: string
 *                   featured:
 *                     type: boolean
 *               rewards:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     type:
 *                       type: string
 *                       enum: [xp, badge, title, item, feature]
 *                     name:
 *                       type: string
 *                     description:
 *                       type: string
 *                     rewardData:
 *                       type: object
 *                     triggerCondition:
 *                       type: string
 *                       enum: [completion, milestone, participation, top_performer]
 *     responses:
 *       201:
 *         description: Challenge created successfully
 *       401:
 *         description: Authentication required
 */
router.post('/', authMiddleware.authenticate, challengeController.createChallenge);

/**
 * @swagger
 * /api/challenges/{challengeId}/join:
 *   post:
 *     summary: Join a challenge
 *     tags: [Challenges]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: challengeId
 *         required: true
 *         schema:
 *           type: string
 *         description: Challenge ID
 *     responses:
 *       200:
 *         description: Successfully joined challenge
 *       401:
 *         description: Authentication required
 *       404:
 *         description: Challenge not found
 */
router.post('/:challengeId/join', authMiddleware.authenticate, challengeController.joinChallenge);

/**
 * @swagger
 * /api/challenges/{challengeId}/progress:
 *   put:
 *     summary: Update challenge progress
 *     tags: [Challenges]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: challengeId
 *         required: true
 *         schema:
 *           type: string
 *         description: Challenge ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - currentValue
 *               - targetValue
 *             properties:
 *               currentValue:
 *                 type: number
 *                 minimum: 0
 *               targetValue:
 *                 type: number
 *                 minimum: 1
 *               status:
 *                 type: string
 *                 enum: [not_started, in_progress, completed, failed]
 *               progressData:
 *                 type: object
 *               startedAt:
 *                 type: string
 *                 format: date-time
 *               completedAt:
 *                 type: string
 *                 format: date-time
 *               metadata:
 *                 type: object
 *     responses:
 *       200:
 *         description: Challenge progress updated successfully
 *       401:
 *         description: Authentication required
 *       404:
 *         description: Challenge not found
 */
router.put('/:challengeId/progress', authMiddleware.authenticate, challengeController.updateChallengeProgress);

/**
 * @swagger
 * /api/challenges/user/active:
 *   get:
 *     summary: Get user's active challenges
 *     tags: [Challenges]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of user's active challenges
 *       401:
 *         description: Authentication required
 */
router.get('/user/active', authMiddleware.authenticate, challengeController.getUserActiveChallenges);

/**
 * @swagger
 * /api/challenges/{challengeId}/user/progress:
 *   get:
 *     summary: Get user's challenge progress for a specific challenge
 *     tags: [Challenges]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: challengeId
 *         required: true
 *         schema:
 *           type: string
 *         description: Challenge ID
 *     responses:
 *       200:
 *         description: User's challenge progress
 *       401:
 *         description: Authentication required
 *       404:
 *         description: Challenge progress not found
 */
router.get('/:challengeId/user/progress', authMiddleware.authenticate, challengeController.getUserChallengeProgress);

/**
 * @swagger
 * /api/challenges/{challengeId}/leave:
 *   post:
 *     summary: Leave a challenge
 *     tags: [Challenges]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: challengeId
 *         required: true
 *         schema:
 *           type: string
 *         description: Challenge ID
 *     responses:
 *       200:
 *         description: Successfully left challenge
 *       401:
 *         description: Authentication required
 *       404:
 *         description: Challenge participation not found
 */
router.post('/:challengeId/leave', authMiddleware.authenticate, challengeController.leaveChallenge);

export default router;