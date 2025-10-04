import { Router } from 'express';
import { CommunicationController } from '../controllers/communicationController';
import { AuthMiddleware } from '../middleware/auth';

const router = Router();
const communicationController = new CommunicationController();
const authMiddleware = new AuthMiddleware();

/**
 * @swagger
 * /api/communication/teams/{teamId}/messages:
 *   get:
 *     summary: Get team messages
 *     tags: [Communication]
 *     parameters:
 *       - in: path
 *         name: teamId
 *         required: true
 *         schema:
 *           type: string
 *         description: Team ID
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 50
 *         description: Maximum number of messages to return
 *     responses:
 *       200:
 *         description: List of team messages
 */
router.get('/teams/:teamId/messages', communicationController.getTeamMessages);

/**
 * @swagger
 * /api/communication/teams/{teamId}/messages:
 *   post:
 *     summary: Send a message to team
 *     tags: [Communication]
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
 *               - content
 *             properties:
 *               content:
 *                 type: string
 *               messageType:
 *                 type: string
 *                 enum: [text, image, video, announcement]
 *                 default: text
 *               attachmentUrl:
 *                 type: string
 *               isUrgent:
 *                 type: boolean
 *                 default: false
 *     responses:
 *       201:
 *         description: Message sent successfully
 *       401:
 *         description: Authentication required
 */
router.post('/teams/:teamId/messages', authMiddleware.authenticate, communicationController.sendMessage);

/**
 * @swagger
 * /api/communication/messages/{messageId}/read:
 *   post:
 *     summary: Mark message as read
 *     tags: [Communication]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: messageId
 *         required: true
 *         schema:
 *           type: string
 *         description: Message ID
 *     responses:
 *       200:
 *         description: Message marked as read
 *       401:
 *         description: Authentication required
 *       404:
 *         description: Message not found
 */
router.post('/messages/:messageId/read', authMiddleware.authenticate, communicationController.markMessageAsRead);

/**
 * @swagger
 * /api/communication/notifications:
 *   get:
 *     summary: Get user notifications
 *     tags: [Communication]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: unreadOnly
 *         schema:
 *           type: boolean
 *           default: false
 *         description: Return only unread notifications
 *     responses:
 *       200:
 *         description: List of user notifications
 *       401:
 *         description: Authentication required
 */
router.get('/notifications', authMiddleware.authenticate, communicationController.getUserNotifications);

/**
 * @swagger
 * /api/communication/notifications/{notificationId}/read:
 *   post:
 *     summary: Mark notification as read
 *     tags: [Communication]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: notificationId
 *         required: true
 *         schema:
 *           type: string
 *         description: Notification ID
 *     responses:
 *       200:
 *         description: Notification marked as read
 *       401:
 *         description: Authentication required
 *       404:
 *         description: Notification not found
 */
router.post('/notifications/:notificationId/read', authMiddleware.authenticate, communicationController.markNotificationAsRead);

/**
 * @swagger
 * /api/communication/teams/{teamId}/announcements:
 *   get:
 *     summary: Get team announcements
 *     tags: [Communication]
 *     parameters:
 *       - in: path
 *         name: teamId
 *         required: true
 *         schema:
 *           type: string
 *         description: Team ID
 *     responses:
 *       200:
 *         description: List of active team announcements
 */
router.get('/teams/:teamId/announcements', communicationController.getTeamAnnouncements);

/**
 * @swagger
 * /api/communication/teams/{teamId}/announcements:
 *   post:
 *     summary: Create team announcement
 *     tags: [Communication]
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
 *               - title
 *               - content
 *             properties:
 *               title:
 *                 type: string
 *               content:
 *                 type: string
 *               priority:
 *                 type: string
 *                 enum: [low, medium, high, urgent]
 *                 default: medium
 *               expiresAt:
 *                 type: string
 *                 format: date-time
 *     responses:
 *       201:
 *         description: Announcement created successfully
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Coach access required
 */
router.post('/teams/:teamId/announcements', authMiddleware.authenticate, authMiddleware.requireCoach, communicationController.createAnnouncement);

/**
 * @swagger
 * /api/communication/teams/{teamId}/practice-reminder:
 *   post:
 *     summary: Send practice reminder to team
 *     tags: [Communication]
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
 *               - practiceId
 *               - practiceTitle
 *               - scheduledTime
 *               - location
 *             properties:
 *               practiceId:
 *                 type: string
 *               practiceTitle:
 *                 type: string
 *               scheduledTime:
 *                 type: string
 *                 format: date-time
 *               location:
 *                 type: string
 *     responses:
 *       200:
 *         description: Practice reminder sent successfully
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Coach access required
 */
router.post('/teams/:teamId/practice-reminder', authMiddleware.authenticate, authMiddleware.requireCoach, communicationController.sendPracticeReminder);

/**
 * @swagger
 * /api/communication/teams/{teamId}/game-reminder:
 *   post:
 *     summary: Send game reminder to team
 *     tags: [Communication]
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
 *               - gameId
 *               - gameTitle
 *               - scheduledTime
 *               - location
 *               - opponent
 *             properties:
 *               gameId:
 *                 type: string
 *               gameTitle:
 *                 type: string
 *               scheduledTime:
 *                 type: string
 *                 format: date-time
 *               location:
 *                 type: string
 *               opponent:
 *                 type: string
 *     responses:
 *       200:
 *         description: Game reminder sent successfully
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Coach access required
 */
router.post('/teams/:teamId/game-reminder', authMiddleware.authenticate, authMiddleware.requireCoach, communicationController.sendGameReminder);

/**
 * @swagger
 * /api/communication/players/{playerId}/achievement:
 *   post:
 *     summary: Send achievement notification to player
 *     tags: [Communication]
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
 *               - playerName
 *               - badgeName
 *               - badgeId
 *             properties:
 *               playerName:
 *                 type: string
 *               badgeName:
 *                 type: string
 *               badgeId:
 *                 type: string
 *     responses:
 *       200:
 *         description: Achievement notification sent successfully
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Coach access required
 */
router.post('/players/:playerId/achievement', authMiddleware.authenticate, authMiddleware.requireCoach, communicationController.sendAchievementNotification);

/**
 * @swagger
 * /api/communication/unread-count:
 *   get:
 *     summary: Get unread messages and notifications count
 *     tags: [Communication]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Unread count for user
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 unreadCount:
 *                   type: object
 *                   properties:
 *                     messages:
 *                       type: integer
 *                     notifications:
 *                       type: integer
 *       401:
 *         description: Authentication required
 */
router.get('/unread-count', authMiddleware.authenticate, communicationController.getUnreadCount);

export default router;