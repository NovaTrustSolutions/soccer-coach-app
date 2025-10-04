import { Router } from 'express';
import { MatchdayController } from '../controllers/matchdayController';
import { AuthMiddleware } from '../middleware/auth';

const router = Router();
const matchdayController = new MatchdayController();
const authMiddleware = new AuthMiddleware();

/**
 * @swagger
 * /api/matchday/formations:
 *   get:
 *     summary: Get all formations
 *     tags: [Matchday]
 *     responses:
 *       200:
 *         description: List of all formations
 */
router.get('/formations', matchdayController.getFormations);

/**
 * @swagger
 * /api/matchday/formations/{id}:
 *   get:
 *     summary: Get formation by ID
 *     tags: [Matchday]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Formation ID
 *     responses:
 *       200:
 *         description: Formation details
 *       404:
 *         description: Formation not found
 */
router.get('/formations/:id', matchdayController.getFormationById);

/**
 * @swagger
 * /api/matchday/formations/style/{style}:
 *   get:
 *     summary: Get formations by style
 *     tags: [Matchday]
 *     parameters:
 *       - in: path
 *         name: style
 *         required: true
 *         schema:
 *           type: string
 *           enum: [attacking, balanced, defensive]
 *         description: Formation style
 *     responses:
 *       200:
 *         description: List of formations for the style
 */
router.get('/formations/style/:style', matchdayController.getFormationsByStyle);

/**
 * @swagger
 * /api/matchday/teams/{teamId}/tactical-board:
 *   get:
 *     summary: Get tactical board for team
 *     tags: [Matchday]
 *     parameters:
 *       - in: path
 *         name: teamId
 *         required: true
 *         schema:
 *           type: string
 *         description: Team ID
 *     responses:
 *       200:
 *         description: Team tactical board
 *       404:
 *         description: Tactical board not found
 */
router.get('/teams/:teamId/tactical-board', matchdayController.getTacticalBoard);

/**
 * @swagger
 * /api/matchday/teams/{teamId}/tactical-board:
 *   post:
 *     summary: Save tactical board for team
 *     tags: [Matchday]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: teamId
 *         required: true
 *         schema:
 *           type: string
 *         description: Team ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - formation
 *             properties:
 *               name:
 *                 type: string
 *               formation:
 *                 type: object
 *               playerPositions:
 *                 type: object
 *               tactics:
 *                 type: object
 *               isActive:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Tactical board saved successfully
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Coach access required
 */
router.post('/teams/:teamId/tactical-board', authMiddleware.authenticate, authMiddleware.requireCoach, matchdayController.saveTacticalBoard);

/**
 * @swagger
 * /api/matchday/games/{gameId}/lineup:
 *   get:
 *     summary: Get lineup for game
 *     tags: [Matchday]
 *     parameters:
 *       - in: path
 *         name: gameId
 *         required: true
 *         schema:
 *           type: string
 *         description: Game ID
 *     responses:
 *       200:
 *         description: Game lineup
 *       404:
 *         description: Lineup not found
 */
router.get('/games/:gameId/lineup', matchdayController.getLineup);

/**
 * @swagger
 * /api/matchday/games/{gameId}/lineup:
 *   post:
 *     summary: Save lineup for game
 *     tags: [Matchday]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: gameId
 *         required: true
 *         schema:
 *           type: string
 *         description: Game ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - teamId
 *               - formation
 *               - starters
 *             properties:
 *               teamId:
 *                 type: string
 *               formation:
 *                 type: object
 *               starters:
 *                 type: object
 *               substitutes:
 *                 type: array
 *                 items:
 *                   type: string
 *               captainId:
 *                 type: string
 *     responses:
 *       200:
 *         description: Lineup saved successfully
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Coach access required
 */
router.post('/games/:gameId/lineup', authMiddleware.authenticate, authMiddleware.requireCoach, matchdayController.saveLineup);

/**
 * @swagger
 * /api/matchday/games/{gameId}/events:
 *   get:
 *     summary: Get game events
 *     tags: [Matchday]
 *     parameters:
 *       - in: path
 *         name: gameId
 *         required: true
 *         schema:
 *           type: string
 *         description: Game ID
 *     responses:
 *       200:
 *         description: List of game events
 */
router.get('/games/:gameId/events', matchdayController.getGameEvents);

/**
 * @swagger
 * /api/matchday/games/{gameId}/events:
 *   post:
 *     summary: Record game event
 *     tags: [Matchday]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: gameId
 *         required: true
 *         schema:
 *           type: string
 *         description: Game ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - type
 *               - teamId
 *               - minute
 *             properties:
 *               type:
 *                 type: string
 *                 enum: [goal, assist, substitution, yellow_card, red_card, injury, timeout]
 *               playerId:
 *                 type: string
 *               playerInId:
 *                 type: string
 *               playerOutId:
 *                 type: string
 *               teamId:
 *                 type: string
 *               minute:
 *                 type: integer
 *               description:
 *                 type: string
 *               coordinates:
 *                 type: object
 *                 properties:
 *                   x:
 *                     type: number
 *                   y:
 *                     type: number
 *     responses:
 *       201:
 *         description: Game event recorded successfully
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Coach access required
 */
router.post('/games/:gameId/events', authMiddleware.authenticate, authMiddleware.requireCoach, matchdayController.recordGameEvent);

/**
 * @swagger
 * /api/matchday/games/{gameId}/stats:
 *   get:
 *     summary: Get game statistics
 *     tags: [Matchday]
 *     parameters:
 *       - in: path
 *         name: gameId
 *         required: true
 *         schema:
 *           type: string
 *         description: Game ID
 *     responses:
 *       200:
 *         description: Game statistics
 *       404:
 *         description: Game stats not found
 */
router.get('/games/:gameId/stats', matchdayController.getGameStats);

/**
 * @swagger
 * /api/matchday/games/{gameId}/substitution:
 *   post:
 *     summary: Make player substitution
 *     tags: [Matchday]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: gameId
 *         required: true
 *         schema:
 *           type: string
 *         description: Game ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - playerOutId
 *               - playerInId
 *               - position
 *               - minute
 *             properties:
 *               playerOutId:
 *                 type: string
 *               playerInId:
 *                 type: string
 *               position:
 *                 type: string
 *               minute:
 *                 type: integer
 *     responses:
 *       200:
 *         description: Substitution made successfully
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Coach access required
 */
router.post('/games/:gameId/substitution', authMiddleware.authenticate, authMiddleware.requireCoach, matchdayController.makeSubstitution);

/**
 * @swagger
 * /api/matchday/games/{gameId}/summary:
 *   get:
 *     summary: Get complete game summary
 *     tags: [Matchday]
 *     parameters:
 *       - in: path
 *         name: gameId
 *         required: true
 *         schema:
 *           type: string
 *         description: Game ID
 *     responses:
 *       200:
 *         description: Complete game summary including lineup, events, stats, and tactical board
 */
router.get('/games/:gameId/summary', matchdayController.getGameSummary);

export default router;