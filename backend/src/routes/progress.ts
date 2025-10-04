import { Router } from 'express';
import { ProgressController } from '../controllers/progressController';
import { AuthMiddleware } from '../middleware/auth';

const router = Router();
const progressController = new ProgressController();
const authMiddleware = new AuthMiddleware();

/**
 * @swagger
 * /api/progress/players/{playerId}/assessments:
 *   post:
 *     summary: Record skill assessment for player
 *     tags: [Progress]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: playerId
 *         required: true
 *         schema:
 *           type: string
 *         description: Player ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - skillCategory
 *               - previousLevel
 *               - newLevel
 *             properties:
 *               skillCategory:
 *                 type: string
 *                 example: "passing"
 *               previousLevel:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 5
 *               newLevel:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 5
 *               notes:
 *                 type: string
 *               gameId:
 *                 type: string
 *               practiceId:
 *                 type: string
 *               improvementAreas:
 *                 type: array
 *                 items:
 *                   type: string
 *               strengths:
 *                 type: array
 *                 items:
 *                   type: string
 *               nextSteps:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       201:
 *         description: Skill assessment recorded successfully
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Coach access required
 */
router.post('/players/:playerId/assessments', authMiddleware.authenticate, authMiddleware.requireCoach, progressController.recordSkillAssessment);

/**
 * @swagger
 * /api/progress/players/{playerId}/assessments:
 *   get:
 *     summary: Get skill assessments for player
 *     tags: [Progress]
 *     parameters:
 *       - in: path
 *         name: playerId
 *         required: true
 *         schema:
 *           type: string
 *         description: Player ID
 *     responses:
 *       200:
 *         description: List of player skill assessments
 */
router.get('/players/:playerId/assessments', progressController.getPlayerAssessments);

/**
 * @swagger
 * /api/progress/players/{playerId}/report:
 *   get:
 *     summary: Generate progress report for player
 *     tags: [Progress]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: playerId
 *         required: true
 *         schema:
 *           type: string
 *         description: Player ID
 *       - in: query
 *         name: startDate
 *         required: true
 *         schema:
 *           type: string
 *           format: date
 *         description: Start date for the report period
 *       - in: query
 *         name: endDate
 *         required: true
 *         schema:
 *           type: string
 *           format: date
 *         description: End date for the report period
 *     responses:
 *       200:
 *         description: Player progress report
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Access denied
 */
router.get('/players/:playerId/report', authMiddleware.authenticate, progressController.generateProgressReport);

/**
 * @swagger
 * /api/progress/players/{playerId}/ai-recommendations:
 *   get:
 *     summary: Get AI recommendations for player
 *     tags: [Progress]
 *     parameters:
 *       - in: path
 *         name: playerId
 *         required: true
 *         schema:
 *           type: string
 *         description: Player ID
 *     responses:
 *       200:
 *         description: AI-powered recommendations for player improvement
 *       404:
 *         description: No recommendations found
 */
router.get('/players/:playerId/ai-recommendations', progressController.getAIRecommendations);

/**
 * @swagger
 * /api/progress/players/{playerId}/trends:
 *   get:
 *     summary: Get player progress trends
 *     tags: [Progress]
 *     parameters:
 *       - in: path
 *         name: playerId
 *         required: true
 *         schema:
 *           type: string
 *         description: Player ID
 *       - in: query
 *         name: days
 *         schema:
 *           type: integer
 *           default: 30
 *         description: Number of days to look back
 *     responses:
 *       200:
 *         description: Player progress trends over time
 */
router.get('/players/:playerId/trends', progressController.getPlayerProgressTrends);

/**
 * @swagger
 * /api/progress/players/{playerId}/team-comparison:
 *   get:
 *     summary: Compare player progress with team average
 *     tags: [Progress]
 *     parameters:
 *       - in: path
 *         name: playerId
 *         required: true
 *         schema:
 *           type: string
 *         description: Player ID
 *     responses:
 *       200:
 *         description: Player vs team average comparison
 */
router.get('/players/:playerId/team-comparison', progressController.compareWithTeamAverage);

export default router;