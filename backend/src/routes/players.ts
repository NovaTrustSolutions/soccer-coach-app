import { Router } from 'express';
import { PlayerController } from '../controllers/playerController';
import { AuthMiddleware } from '../middleware/auth';

const router = Router();
const playerController = new PlayerController();
const authMiddleware = new AuthMiddleware();

/**
 * @swagger
 * /api/players:
 *   get:
 *     summary: Get all players with optional filtering
 *     tags: [Players]
 *     parameters:
 *       - in: query
 *         name: teamId
 *         schema:
 *           type: string
 *         description: Filter by team ID
 *       - in: query
 *         name: skillLevel
 *         schema:
 *           type: string
 *           enum: [beginner, intermediate, advanced]
 *         description: Filter by skill level
 *       - in: query
 *         name: position
 *         schema:
 *           type: string
 *         description: Filter by position
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search in player name or email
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
 *         description: Number of players per page
 *     responses:
 *       200:
 *         description: List of players with pagination
 */
router.get('/', playerController.getPlayers);

/**
 * @swagger
 * /api/players/{id}:
 *   get:
 *     summary: Get player by ID with stats
 *     tags: [Players]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Player ID
 *     responses:
 *       200:
 *         description: Player details with statistics
 *       404:
 *         description: Player not found
 */
router.get('/:id', playerController.getPlayerById);

/**
 * @swagger
 * /api/players/{playerId}/stats:
 *   get:
 *     summary: Get player statistics
 *     tags: [Players]
 *     parameters:
 *       - in: path
 *         name: playerId
 *         required: true
 *         schema:
 *           type: string
 *         description: Player ID
 *     responses:
 *       200:
 *         description: Player statistics
 *       404:
 *         description: Player stats not found
 */
router.get('/:playerId/stats', playerController.getPlayerStats);

/**
 * @swagger
 * /api/players/team/{teamId}:
 *   get:
 *     summary: Get players by team
 *     tags: [Players]
 *     parameters:
 *       - in: path
 *         name: teamId
 *         required: true
 *         schema:
 *           type: string
 *         description: Team ID
 *     responses:
 *       200:
 *         description: List of players in the team
 */
router.get('/team/:teamId', playerController.getPlayersByTeam);

/**
 * @swagger
 * /api/players/skill-level/{skillLevel}:
 *   get:
 *     summary: Get players by skill level
 *     tags: [Players]
 *     parameters:
 *       - in: path
 *         name: skillLevel
 *         required: true
 *         schema:
 *           type: string
 *           enum: [beginner, intermediate, advanced]
 *         description: Skill level
 *     responses:
 *       200:
 *         description: List of players with the skill level
 */
router.get('/skill-level/:skillLevel', playerController.getPlayersBySkillLevel);

/**
 * @swagger
 * /api/players/team/{teamId}/stats:
 *   get:
 *     summary: Get team statistics summary
 *     tags: [Players]
 *     parameters:
 *       - in: path
 *         name: teamId
 *         required: true
 *         schema:
 *           type: string
 *         description: Team ID
 *     responses:
 *       200:
 *         description: Team statistics summary
 */
router.get('/team/:teamId/stats', playerController.getTeamStatsSummary);

/**
 * @swagger
 * /api/players/{playerId}/stats:
 *   put:
 *     summary: Update player stats after a game
 *     tags: [Players]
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
 *               - goals
 *               - assists
 *               - minutesPlayed
 *               - rating
 *             properties:
 *               goals:
 *                 type: integer
 *                 minimum: 0
 *               assists:
 *                 type: integer
 *                 minimum: 0
 *               minutesPlayed:
 *                 type: integer
 *                 minimum: 0
 *               rating:
 *                 type: number
 *                 minimum: 1
 *                 maximum: 10
 *     responses:
 *       200:
 *         description: Player stats updated successfully
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Coach access required
 *       404:
 *         description: Player not found
 */
router.put('/:playerId/stats', authMiddleware.authenticate, authMiddleware.requireCoach, playerController.updatePlayerStats);

/**
 * @swagger
 * /api/players/{playerId}/skills:
 *   put:
 *     summary: Update player skill progress
 *     tags: [Players]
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
 *               - newLevel
 *             properties:
 *               skillCategory:
 *                 type: string
 *                 example: "passing"
 *               newLevel:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 5
 *               notes:
 *                 type: string
 *     responses:
 *       200:
 *         description: Player skill progress updated successfully
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Coach access required
 *       404:
 *         description: Player not found
 */
router.put('/:playerId/skills', authMiddleware.authenticate, authMiddleware.requireCoach, playerController.updatePlayerSkillProgress);

/**
 * @swagger
 * /api/players/{playerId}/badges:
 *   post:
 *     summary: Award badge to player
 *     tags: [Players]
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
 *               - badgeId
 *               - badgeName
 *             properties:
 *               badgeId:
 *                 type: string
 *               badgeName:
 *                 type: string
 *     responses:
 *       200:
 *         description: Badge awarded successfully
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Coach access required
 *       404:
 *         description: Player not found
 */
router.post('/:playerId/badges', authMiddleware.authenticate, authMiddleware.requireCoach, playerController.awardBadge);

/**
 * @swagger
 * /api/players:
 *   post:
 *     summary: Create a new player
 *     tags: [Players]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - firstName
 *               - lastName
 *               - email
 *               - skillLevel
 *             properties:
 *               firstName:
 *                 type: string
 *               lastName:
 *                 type: string
 *               email:
 *                 type: string
 *                 format: email
 *               dateOfBirth:
 *                 type: string
 *                 format: date
 *               position:
 *                 type: string
 *               jerseyNumber:
 *                 type: integer
 *               skillLevel:
 *                 type: string
 *                 enum: [beginner, intermediate, advanced]
 *               teamId:
 *                 type: string
 *               parentId:
 *                 type: string
 *               avatarUrl:
 *                 type: string
 *               isActive:
 *                 type: boolean
 *                 default: true
 *     responses:
 *       201:
 *         description: Player created successfully
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Coach access required
 */
router.post('/', authMiddleware.authenticate, authMiddleware.requireCoach, playerController.createPlayer);

export default router;