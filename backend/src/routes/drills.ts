import { Router } from 'express';
import { DrillController } from '../controllers/drillController';
import { AuthMiddleware } from '../middleware/auth';

const router = Router();
const drillController = new DrillController();
const authMiddleware = new AuthMiddleware();

/**
 * @swagger
 * /api/drills:
 *   get:
 *     summary: Get all drills with optional filtering
 *     tags: [Drills]
 *     parameters:
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *         description: Filter by drill category
 *       - in: query
 *         name: skillLevel
 *         schema:
 *           type: string
 *           enum: [beginner, intermediate, advanced]
 *         description: Filter by skill level
 *       - in: query
 *         name: ageGroup
 *         schema:
 *           type: string
 *         description: Filter by age group
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search in drill name, description, or tags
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
 *         description: Number of drills per page
 *     responses:
 *       200:
 *         description: List of drills with pagination
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 drills:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Drill'
 *                 pagination:
 *                   type: object
 *                   properties:
 *                     currentPage:
 *                       type: integer
 *                     totalPages:
 *                       type: integer
 *                     totalDrills:
 *                       type: integer
 *                     hasNext:
 *                       type: boolean
 *                     hasPrev:
 *                       type: boolean
 */
router.get('/', drillController.getDrills);

/**
 * @swagger
 * /api/drills/{id}:
 *   get:
 *     summary: Get drill by ID
 *     tags: [Drills]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Drill ID
 *     responses:
 *       200:
 *         description: Drill details
 *       404:
 *         description: Drill not found
 */
router.get('/:id', drillController.getDrillById);

/**
 * @swagger
 * /api/drills/category/{category}:
 *   get:
 *     summary: Get drills by category
 *     tags: [Drills]
 *     parameters:
 *       - in: path
 *         name: category
 *         required: true
 *         schema:
 *           type: string
 *         description: Drill category
 *     responses:
 *       200:
 *         description: List of drills in category
 */
router.get('/category/:category', drillController.getDrillsByCategory);

/**
 * @swagger
 * /api/drills/skill-level/{skillLevel}:
 *   get:
 *     summary: Get drills by skill level
 *     tags: [Drills]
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
 *         description: List of drills for skill level
 */
router.get('/skill-level/:skillLevel', drillController.getDrillsBySkillLevel);

/**
 * @swagger
 * /api/drills/categories:
 *   get:
 *     summary: Get all available categories
 *     tags: [Drills]
 *     responses:
 *       200:
 *         description: List of drill categories
 */
router.get('/categories/all', drillController.getCategories);

/**
 * @swagger
 * /api/drills/tags:
 *   get:
 *     summary: Get all available tags
 *     tags: [Drills]
 *     responses:
 *       200:
 *         description: List of drill tags
 */
router.get('/tags/all', drillController.getTags);

/**
 * @swagger
 * /api/drills:
 *   post:
 *     summary: Create a new drill
 *     tags: [Drills]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - description
 *               - category
 *               - skillLevel
 *               - durationMinutes
 *               - minPlayers
 *             properties:
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *               instructions:
 *                 type: string
 *               category:
 *                 type: string
 *               skillLevel:
 *                 type: string
 *                 enum: [beginner, intermediate, advanced]
 *               ageGroup:
 *                 type: string
 *               durationMinutes:
 *                 type: integer
 *               minPlayers:
 *                 type: integer
 *               maxPlayers:
 *                 type: integer
 *               equipmentNeeded:
 *                 type: array
 *                 items:
 *                   type: string
 *               tags:
 *                 type: array
 *                 items:
 *                   type: string
 *               isPublic:
 *                 type: boolean
 *     responses:
 *       201:
 *         description: Drill created successfully
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Coach access required
 */
router.post('/', authMiddleware.authenticate, authMiddleware.requireCoach, drillController.createDrill);

/**
 * @swagger
 * /api/drills/{id}:
 *   put:
 *     summary: Update a drill
 *     tags: [Drills]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Drill ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *               instructions:
 *                 type: string
 *               category:
 *                 type: string
 *               skillLevel:
 *                 type: string
 *                 enum: [beginner, intermediate, advanced]
 *               ageGroup:
 *                 type: string
 *               durationMinutes:
 *                 type: integer
 *               minPlayers:
 *                 type: integer
 *               maxPlayers:
 *                 type: integer
 *               equipmentNeeded:
 *                 type: array
 *                 items:
 *                   type: string
 *               tags:
 *                 type: array
 *                 items:
 *                   type: string
 *               isPublic:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Drill updated successfully
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Coach access required
 *       404:
 *         description: Drill not found
 */
router.put('/:id', authMiddleware.authenticate, authMiddleware.requireCoach, drillController.updateDrill);

/**
 * @swagger
 * /api/drills/{id}:
 *   delete:
 *     summary: Delete a drill
 *     tags: [Drills]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Drill ID
 *     responses:
 *       200:
 *         description: Drill deleted successfully
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Coach access required
 *       404:
 *         description: Drill not found
 */
router.delete('/:id', authMiddleware.authenticate, authMiddleware.requireCoach, drillController.deleteDrill);

/**
 * @swagger
 * /api/drills/recommendations/{playerId}:
 *   get:
 *     summary: Get AI-recommended drills for a player
 *     tags: [Drills]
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
 *         name: skillGoals
 *         schema:
 *           type: array
 *           items:
 *             type: string
 *         description: Array of skill goals for the player
 *       - in: query
 *         name: currentSkillLevel
 *         schema:
 *           type: string
 *           enum: [beginner, intermediate, advanced]
 *           default: beginner
 *         description: Current skill level of the player
 *       - in: query
 *         name: availableTime
 *         schema:
 *           type: integer
 *           default: 60
 *         description: Available time in minutes
 *     responses:
 *       200:
 *         description: List of recommended drills
 *       401:
 *         description: Authentication required
 */
router.get('/recommendations/:playerId', authMiddleware.authenticate, drillController.getRecommendedDrills);

export default router;